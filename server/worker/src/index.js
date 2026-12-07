// Cloudflare Worker：火山引擎豆包语音 TTS / ASR 代理，以及可选的方舟 LLM 透传。
// 单文件 ESM，零运行时依赖。部署：wrangler deploy
//
// 路由：GET /health，POST /tts，POST /asr，POST /chat，OPTIONS *
// 设计约束：密钥只从请求头或 env 读取，不打日志、不写进错误信息。

const TTS_URL = 'https://openspeech.bytedance.com/api/v1/tts';
const ARK_URL = 'https://ark.cn-beijing.volces.com/api/v3/chat/completions';
// Workers 的 fetch 不接受 wss://；用 https:// + Upgrade: websocket 完成握手。
const ASR_FETCH_BASE = 'https://openspeech.bytedance.com/api/v3/sauc/';
const DEFAULT_VOICE = 'zh_female_tianmeitaozi_mars_bigtts';
const DEFAULT_CLUSTER = 'volcano_tts';
const DEFAULT_ASR_RESOURCE = 'volc.bigasr.sauc.duration';
const ASR_ENDPOINTS = new Set(['bigmodel', 'bigmodel_nostream', 'bigmodel_async']);

const MAX_TTS_CHARS = 200;
const MAX_TTS_BODY = 64 * 1024;
const MAX_ASR_BYTES = 30 * 1024 * 1024;
const MAX_CHAT_BODY = 2 * 1024 * 1024;
const ASR_CHUNK_BYTES = 6400; // 200ms @ 16000Hz / 16bit / 单声道
const MAX_WS_PENDING = 32 * 1024 * 1024;

class HttpError extends Error {
  constructor(status, error, detail) {
    super(error);
    this.status = status;
    this.error = error;
    this.detail = detail || '';
  }
}

function redact(value, secrets) {
  let out = String(value == null ? '' : value);
  for (const secret of secrets) {
    if (typeof secret === 'string' && secret.length >= 6) {
      out = out.split(secret).join('[redacted]');
    }
  }
  return out;
}

function corsHeaders(request, env) {
  const headers = new Headers();
  headers.set('access-control-allow-methods', 'GET,POST,OPTIONS');
  headers.set(
    'access-control-allow-headers',
    'content-type, x-tt-ark-key, x-tt-voice-key, x-tt-appid, authorization',
  );
  headers.set('access-control-max-age', '86400');

  const configured = String((env && env.ALLOWED_ORIGINS) || '*')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
  const origins = configured.length ? configured : ['*'];
  const requestOrigin = request.headers.get('origin') || '';

  if (origins.includes('*')) {
    headers.set('access-control-allow-origin', '*');
  } else if (requestOrigin && origins.includes(requestOrigin)) {
    headers.set('access-control-allow-origin', requestOrigin);
    headers.set('vary', 'Origin');
  } else if (!requestOrigin) {
    // curl 之类的非浏览器请求没有 Origin，仍给出一个允许值方便自测。
    headers.set('access-control-allow-origin', origins[0]);
  } else {
    headers.set('vary', 'Origin');
  }
  return headers;
}

function jsonResponse(payload, status, cors) {
  const headers = new Headers(cors);
  headers.set('content-type', 'application/json; charset=utf-8');
  headers.set('cache-control', 'no-store');
  return new Response(JSON.stringify(payload), { status, headers });
}

function audioResponse(bytes, cors) {
  const headers = new Headers(cors);
  headers.set('content-type', 'audio/mpeg');
  headers.set('cache-control', 'no-store');
  return new Response(bytes, { status: 200, headers });
}

function base64ToBytes(input) {
  const binary = atob(input);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) out[i] = binary.charCodeAt(i);
  return out;
}

async function gzipBytes(bytes) {
  const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream('gzip'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

async function gunzipBytes(bytes) {
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

// 火山二进制帧：4 字节头 + [4 字节大端 sequence] + 4 字节大端 payload 长度 + payload。
// 头字节：version<<4|headerSize, messageType<<4|flags, serialization<<4|compression, 0
function buildFrame(messageType, flags, serialization, compression, payload, sequence) {
  const hasSequence = flags === 1 || flags === 3;
  const header = new Uint8Array([
    0x11,
    ((messageType & 0x0f) << 4) | (flags & 0x0f),
    ((serialization & 0x0f) << 4) | (compression & 0x0f),
    0x00,
  ]);
  const frame = new Uint8Array(4 + (hasSequence ? 4 : 0) + 4 + payload.length);
  frame.set(header, 0);
  let offset = 4;
  if (hasSequence) {
    new DataView(frame.buffer).setInt32(offset, sequence | 0, false);
    offset += 4;
  }
  new DataView(frame.buffer).setUint32(offset, payload.length, false);
  offset += 4;
  frame.set(payload, offset);
  return frame;
}

function joinUtterances(list) {
  if (!Array.isArray(list) || !list.length) return '';
  const items = list
    .map((item, index) => ({
      text: item && typeof item.text === 'string' ? item.text : '',
      start: item && Number.isFinite(Number(item.start_time)) ? Number(item.start_time) : index,
    }))
    .filter((item) => item.text);
  items.sort((a, b) => a.start - b.start);
  const merged = [];
  for (const item of items) {
    if (merged.length && merged[merged.length - 1] === item.text) continue;
    merged.push(item.text);
  }
  return merged.join('');
}

function applyAsrPayload(payload, isFinal, state) {
  const result = payload && typeof payload.result === 'object' && payload.result !== null
    ? payload.result
    : payload;
  if (!result || typeof result !== 'object') return;
  if (typeof result.text === 'string' && (isFinal || result.text.length > 0)) {
    state.latestText = result.text;
  }
  if (Array.isArray(result.utterances) && result.utterances.length) {
    state.utterances = result.utterances;
  }
}

async function handleAsrFrame(messageType, flags, serialization, compression, payload, sequence, state, finish) {
  let bytes = payload;
  if ((compression & 0x01) && bytes.length) bytes = await gunzipBytes(bytes);

  if (messageType === 0x0f) {
    let detail = 'upstream reported an error';
    if (bytes.length >= 8) {
      const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
      const code = view.getUint32(0, false);
      const messageSize = view.getUint32(4, false);
      const message = new TextDecoder().decode(
        bytes.subarray(8, Math.min(bytes.length, 8 + messageSize)),
      );
      detail = `code=${code}${message ? ` ${message}` : ''}`;
    }
    throw new HttpError(502, '语音识别上游返回错误', detail);
  }

  if (messageType !== 0x09) return;

  const isFinal = (flags & 0x02) !== 0 || (typeof sequence === 'number' && sequence < 0);
  if (!bytes.length) {
    if (isFinal) finish();
    return;
  }

  let parsed;
  try {
    parsed = JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return;
  }
  applyAsrPayload(parsed, isFinal, state);
  if (isFinal) finish();
}

async function handleAsrSocketData(data, state, finish) {
  if (state.settled) return;

  if (typeof data === 'string') {
    try {
      applyAsrPayload(JSON.parse(data), true, state);
      finish();
    } catch {
      // 非 JSON 文本帧直接忽略。
    }
    return;
  }

  let chunk;
  if (data instanceof ArrayBuffer) {
    chunk = new Uint8Array(data);
  } else if (ArrayBuffer.isView(data)) {
    chunk = new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
  } else if (typeof Blob !== 'undefined' && data instanceof Blob) {
    chunk = new Uint8Array(await data.arrayBuffer());
  } else {
    return;
  }
  if (!chunk.length) return;

  if (state.rx.length + chunk.length > MAX_WS_PENDING) {
    throw new HttpError(502, '语音识别响应过大', 'incoming buffer exceeded limit');
  }
  const merged = new Uint8Array(state.rx.length + chunk.length);
  merged.set(state.rx, 0);
  merged.set(chunk, state.rx.length);
  state.rx = merged;

  let offset = 0;
  while (offset + 8 <= state.rx.length) {
    const first = state.rx[offset];
    const second = state.rx[offset + 1];
    const third = state.rx[offset + 2];
    const headerSize = (first & 0x0f) * 4;
    if (headerSize < 4 || offset + headerSize > state.rx.length) break;

    const messageType = second >> 4;
    const flags = second & 0x0f;
    const serialization = third >> 4;
    const compression = third & 0x0f;

    let cursor = offset + headerSize;
    let sequence = null;
    if (flags === 1 || flags === 3) {
      if (cursor + 4 > state.rx.length) break;
      sequence = new DataView(state.rx.buffer, state.rx.byteOffset + cursor, 4).getInt32(0, false);
      cursor += 4;
    }
    if (cursor + 4 > state.rx.length) break;

    const payloadSize = new DataView(
      state.rx.buffer,
      state.rx.byteOffset + cursor,
      4,
    ).getUint32(0, false);
    cursor += 4;

    if (cursor + payloadSize > state.rx.length) break;

    const payload = state.rx.subarray(cursor, cursor + payloadSize);
    const frameEnd = cursor + payloadSize;
    await handleAsrFrame(
      messageType,
      flags,
      serialization,
      compression,
      payload,
      sequence,
      state,
      finish,
    );
    offset = frameEnd;
    if (state.settled) {
      state.rx = new Uint8Array(0);
      return;
    }
  }
  state.rx = state.rx.subarray(offset);
}

async function openAsrSocket({ wsUrl, token, appid, resourceId, authMode }) {
  const candidates = [];
  if (authMode !== 'apikey' && appid) candidates.push('legacy');
  if (authMode !== 'legacy') candidates.push('apikey');
  if (!candidates.length) {
    throw new HttpError(401, '缺少语音识别凭证', 'ASR 需要 X-Api-Key，或旧版 AppID + AccessToken');
  }

  const failures = [];
  for (const mode of candidates) {
    const headers = {
      Upgrade: 'websocket',
      'X-Api-Resource-Id': resourceId,
      'X-Api-Request-Id': crypto.randomUUID(),
      'X-Api-Connect-Id': crypto.randomUUID(),
      'X-Api-Sequence': '-1',
    };
    if (mode === 'legacy') {
      headers['X-Api-App-Key'] = appid;
      headers['X-Api-Access-Key'] = token;
    } else {
      headers['X-Api-Key'] = token;
    }

    const controller = new AbortController();
    const handshakeTimer = setTimeout(() => controller.abort(), 15000);
    try {
      // 只给握手加超时；拿到 101 后立刻清掉定时器，避免 abort 波及已建立的 WS。
      const response = await fetch(wsUrl, {
        headers,
        signal: controller.signal,
      });
      const logid = response.headers.get('x-tt-logid') || '';
      if (response.webSocket) {
        return { webSocket: response.webSocket, mode };
      }
      failures.push(`${mode}: HTTP ${response.status}${logid ? ` logid=${logid}` : ''}`);
      try {
        await response.body?.cancel();
      } catch {
        // 忽略取消失败。
      }
    } catch (error) {
      failures.push(`${mode}: ${error && error.name === 'AbortError' ? 'handshake timeout' : 'handshake failed'}`);
    } finally {
      clearTimeout(handshakeTimer);
    }
  }

  throw new HttpError(
    502,
    '语音识别连接失败',
    redact(failures.join('; '), [token]),
  );
}

async function transcribePcm(pcm, options) {
  const session = await openAsrSocket(options);
  const ws = session.webSocket;
  ws.accept();

  return new Promise((resolve, reject) => {
    const state = {
      settled: false,
      latestText: '',
      utterances: [],
      timer: null,
      chain: Promise.resolve(),
      rx: new Uint8Array(0),
    };

    const settle = (fn, value) => {
      if (state.settled) return;
      state.settled = true;
      if (state.timer) clearTimeout(state.timer);
      try {
        ws.close(1000, 'done');
      } catch {
        // 已关闭时忽略。
      }
      fn(value);
    };
    const finish = () => {
      settle(resolve, { text: state.latestText || joinUtterances(state.utterances) });
    };
    const fail = (error) => {
      const wrapped = error instanceof HttpError
        ? error
        : new HttpError(502, '语音识别失败', redact(String(error && error.message ? error.message : error), [options.token]));
      settle(reject, wrapped);
    };

    const timeoutMs = Math.min(300000, 60000 + Math.round(pcm.length / 32));
    state.timer = setTimeout(() => {
      fail(new HttpError(504, '语音识别超时', `no final result within ${timeoutMs}ms`));
    }, timeoutMs);

    ws.addEventListener('message', (event) => {
      state.chain = state.chain
        .then(() => handleAsrSocketData(event.data, state, finish))
        .catch(fail);
    });
    ws.addEventListener('error', () => {
      fail(new HttpError(502, '语音识别连接错误', 'WebSocket error before final result'));
    });
    ws.addEventListener('close', () => {
      // 最后一帧和 close 事件可能先后到达；先排空已收到的帧再判断。
      state.chain = state.chain
        .then(() => {
          if (state.settled) return;
          if (state.latestText || state.utterances.length) finish();
          else fail(new HttpError(502, '语音识别连接中断', 'connection closed before any result'));
        })
        .catch(fail);
    });

    (async () => {
      const requestPayload = {
        user: { uid: crypto.randomUUID() },
        audio: {
          format: 'pcm',
          codec: 'raw',
          rate: options.rate,
          bits: 16,
          channel: 1,
        },
        request: {
          model_name: 'bigmodel',
          enable_itn: true,
          enable_punc: true,
          enable_ddc: true,
          show_utterances: true,
          result_type: 'full',
          end_window_size: 800,
        },
      };
      const requestBytes = new TextEncoder().encode(JSON.stringify(requestPayload));
      // UNVERIFIED: 全量请求包 flags=0（不带 sequence），与 Glosc 网关文档的 flags=1 不一致。
      ws.send(buildFrame(1, 0, 1, 1, await gzipBytes(requestBytes)));

      let sequence = 0;
      for (let offset = 0; offset < pcm.length; offset += ASR_CHUNK_BYTES) {
        if (state.settled) return;
        const chunk = pcm.subarray(offset, Math.min(offset + ASR_CHUNK_BYTES, pcm.length));
        sequence += 1;
        // UNVERIFIED: 音频包使用 serialization=0（raw PCM）+ gzip；部分网关文档写作 JSON 序列化。
        ws.send(buildFrame(2, 1, 0, 1, await gzipBytes(chunk), sequence));
        if (sequence % 20 === 0) {
          await new Promise((r) => setTimeout(r, 0));
        }
      }

      if (state.settled) return;
      // 结束包：flags=3（负 sequence），payload 为空（gzip 后仍为空）。
      ws.send(buildFrame(2, 3, 0, 1, await gzipBytes(new Uint8Array(0)), -(sequence + 1)));
    })().catch(fail);
  });
}

async function handleHealth(request, env, cors) {
  if (request.method !== 'GET') {
    throw new HttpError(405, '方法不允许', '/health 只接受 GET');
  }
  const headerKey = (request.headers.get('x-tt-voice-key') || '').trim();
  const envKey = String((env && env.VOICE_API_KEY) || '').trim();
  const envAppid = String((env && env.VOICE_APPID) || '').trim();
  const voice = Boolean(headerKey || (envKey && envAppid));
  return jsonResponse({ ok: true, voice, chat: true }, 200, cors);
}

async function handleTts(request, env, cors) {
  if (request.method !== 'POST') {
    throw new HttpError(405, '方法不允许', '/tts 只接受 POST');
  }
  const declaredLength = Number(request.headers.get('content-length') || 0);
  if (declaredLength > MAX_TTS_BODY) {
    throw new HttpError(413, '请求体过大', `max ${MAX_TTS_BODY} bytes`);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    throw new HttpError(400, '请求格式错误', 'body 必须是 JSON');
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new HttpError(400, '请求格式错误', 'body 必须是 JSON 对象');
  }

  const text = typeof body.text === 'string' ? body.text : '';
  if (!text.trim()) {
    throw new HttpError(400, '缺少文本', 'text 不能为空');
  }
  const characters = Array.from(text).length;
  if (characters > MAX_TTS_CHARS) {
    throw new HttpError(
      400,
      '文本过长',
      `text 为 ${characters} 字，超过 ${MAX_TTS_CHARS} 字；请按句拆分后逐段调用`,
    );
  }

  const token = String(
    request.headers.get('x-tt-voice-key') || body.token || (env && env.VOICE_API_KEY) || '',
  ).trim();
  const appid = String(
    request.headers.get('x-tt-appid') || body.appid || (env && env.VOICE_APPID) || '',
  ).trim();
  if (!token || !appid) {
    throw new HttpError(
      401,
      '缺少语音合成凭证',
      '需要 x-tt-voice-key 与 x-tt-appid，或配置 VOICE_API_KEY / VOICE_APPID',
    );
  }

  const voiceType = String(
    body.voiceType || (env && env.VOICE_TYPE) || DEFAULT_VOICE,
  ).trim() || DEFAULT_VOICE;
  const cluster = String(
    body.cluster || (env && env.VOICE_CLUSTER) || DEFAULT_CLUSTER,
  ).trim() || DEFAULT_CLUSTER;

  let speed = 1;
  if (typeof body.speed === 'number' && Number.isFinite(body.speed)) {
    speed = Math.min(3, Math.max(0.2, body.speed));
  }

  const upstreamBody = {
    app: { appid, token, cluster },
    user: { uid: `edu-agent-${crypto.randomUUID().slice(0, 8)}` },
    audio: {
      voice_type: voiceType,
      encoding: 'mp3',
      speed_ratio: speed,
    },
    request: {
      reqid: crypto.randomUUID(),
      text,
      operation: 'query',
    },
  };

  let response;
  try {
    response = await fetch(TTS_URL, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer;${token}`,
      },
      body: JSON.stringify(upstreamBody),
      signal: AbortSignal.timeout(30000),
    });
  } catch (error) {
    throw new HttpError(
      502,
      '语音合成服务不可达',
      error && error.name === 'TimeoutError' ? 'upstream timeout' : 'upstream network error',
    );
  }

  const raw = await response.text();
  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    throw new HttpError(502, '语音合成上游返回异常', `HTTP ${response.status}, non-JSON response`);
  }

  const code = Number(payload && payload.code);
  if (code !== 3000 || typeof payload.data !== 'string' || !payload.data) {
    const message = payload && typeof payload.message === 'string' ? payload.message : '';
    throw new HttpError(
      502,
      '语音合成上游失败',
      redact(`HTTP ${response.status}, code=${payload && payload.code}${message ? `, ${message}` : ''}`, [token]),
    );
  }

  let bytes;
  try {
    bytes = base64ToBytes(payload.data);
  } catch {
    throw new HttpError(502, '语音合成上游返回异常', 'data 不是合法的 base64');
  }
  if (!bytes.length) {
    throw new HttpError(502, '语音合成上游返回空音频', 'base64 data decoded to 0 bytes');
  }
  return audioResponse(bytes, cors);
}

async function handleAsr(request, env, cors) {
  if (request.method !== 'POST') {
    throw new HttpError(405, '方法不允许', '/asr 只接受 POST');
  }
  const declaredLength = Number(request.headers.get('content-length') || 0);
  if (declaredLength > MAX_ASR_BYTES) {
    throw new HttpError(413, '音频过大', `max ${MAX_ASR_BYTES} bytes`);
  }

  const url = new URL(request.url);
  const rate = Number(url.searchParams.get('rate') || 16000);
  const channel = Number(url.searchParams.get('channels') || 1);
  const format = String(url.searchParams.get('format') || 'pcm').toLowerCase();

  if (!Number.isFinite(rate) || rate !== 16000) {
    throw new HttpError(400, '不支持的采样率', '火山大模型流式 ASR 只支持 16000Hz');
  }
  if (!Number.isFinite(channel) || channel !== 1) {
    throw new HttpError(400, '不支持的声道数', '只支持单声道');
  }
  if (!['pcm', 'raw', 's16le'].includes(format)) {
    throw new HttpError(400, '不支持的音频格式', '只支持 pcm/raw/s16le（16bit little-endian）');
  }

  const input = new Uint8Array(await request.arrayBuffer());
  if (!input.length) {
    throw new HttpError(400, '缺少音频', 'body 必须是原始 PCM 字节');
  }
  if (input.length > MAX_ASR_BYTES) {
    throw new HttpError(413, '音频过大', `max ${MAX_ASR_BYTES} bytes`);
  }
  // 16bit 采样按字节发送，奇数长度截掉最后一个不完整采样。
  const pcm = input.length % 2 === 0 ? input : input.subarray(0, input.length - 1);

  const token = String(
    request.headers.get('x-tt-voice-key') || (env && env.VOICE_API_KEY) || '',
  ).trim();
  const appid = String(
    request.headers.get('x-tt-appid') || (env && env.VOICE_APPID) || '',
  ).trim();
  if (!token) {
    throw new HttpError(401, '缺少语音识别凭证', '需要 x-tt-voice-key，或配置 VOICE_API_KEY');
  }

  const endpoint = String((env && env.ASR_ENDPOINT) || 'bigmodel').trim();
  if (!ASR_ENDPOINTS.has(endpoint)) {
    throw new HttpError(500, 'Worker 配置错误', 'ASR_ENDPOINT 必须是 bigmodel / bigmodel_nostream / bigmodel_async');
  }
  const resourceId = String((env && env.ASR_RESOURCE_ID) || DEFAULT_ASR_RESOURCE).trim();
  const authMode = String((env && env.ASR_AUTH_MODE) || 'auto').trim().toLowerCase();
  if (!['auto', 'apikey', 'legacy'].includes(authMode)) {
    throw new HttpError(500, 'Worker 配置错误', 'ASR_AUTH_MODE 必须是 auto / apikey / legacy');
  }

  const result = await transcribePcm(pcm, {
    wsUrl: `${ASR_FETCH_BASE}${endpoint}`,
    token,
    appid,
    resourceId,
    authMode,
    rate,
  });
  return jsonResponse({ text: result.text || '' }, 200, cors);
}

async function handleChat(request, env, cors) {
  if (request.method !== 'POST') {
    throw new HttpError(405, '方法不允许', '/chat 只接受 POST');
  }
  const declaredLength = Number(request.headers.get('content-length') || 0);
  if (declaredLength > MAX_CHAT_BODY) {
    throw new HttpError(413, '请求体过大', `max ${MAX_CHAT_BODY} bytes`);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    throw new HttpError(400, '请求格式错误', 'body 必须是 JSON');
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new HttpError(400, '请求格式错误', 'body 必须是 OpenAI 兼容的 JSON 对象');
  }

  const key = String(
    request.headers.get('x-tt-ark-key') || (env && env.ARK_API_KEY) || '',
  ).trim();
  if (!key) {
    throw new HttpError(401, '缺少方舟 API Key', '需要 x-tt-ark-key，或配置 ARK_API_KEY');
  }

  let response;
  try {
    response = await fetch(ARK_URL, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        accept: 'text/event-stream',
        authorization: `Bearer ${key}`,
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(300000),
    });
  } catch (error) {
    throw new HttpError(
      502,
      '方舟服务不可达',
      error && error.name === 'TimeoutError' ? 'upstream timeout' : 'upstream network error',
    );
  }

  if (!response.ok) {
    let detail = '';
    try {
      detail = redact((await response.text()).slice(0, 1000), [key]);
    } catch {
      detail = '';
    }
    throw new HttpError(
      response.status || 502,
      '方舟上游返回错误',
      detail || `HTTP ${response.status}`,
    );
  }

  if (!response.body) {
    throw new HttpError(502, '方舟上游返回空响应', 'missing response body');
  }

  const headers = new Headers(cors);
  headers.set('content-type', response.headers.get('content-type') || 'text/event-stream; charset=utf-8');
  headers.set('cache-control', 'no-store');
  headers.set('x-accel-buffering', 'no');
  return new Response(response.body, { status: response.status, headers });
}

export default {
  async fetch(request, env) {
    const cors = corsHeaders(request, env || {});

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: cors });
    }

    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, '') || '/';

    try {
      if (path === '/health') return await handleHealth(request, env || {}, cors);
      if (path === '/tts') return await handleTts(request, env || {}, cors);
      if (path === '/asr') return await handleAsr(request, env || {}, cors);
      if (path === '/chat') return await handleChat(request, env || {}, cors);

      return jsonResponse(
        { error: '接口不存在', detail: `${request.method} ${path}` },
        404,
        cors,
      );
    } catch (error) {
      if (error instanceof HttpError) {
        return jsonResponse({ error: error.error, detail: error.detail }, error.status, cors);
      }
      return jsonResponse(
        { error: 'Worker 内部错误', detail: 'unexpected worker error' },
        500,
        cors,
      );
    }
  },
};
