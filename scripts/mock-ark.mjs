// 本地假方舟服务：只用于联调流式渲染、停止、错误分支，不连真实模型。
// 用法：node scripts/mock-ark.mjs [port]
import { createServer } from 'node:http'

const port = Number(process.argv[2] || 8788)
const reply = [
  '光合作用可以拆成两步来看：',
  '',
  '1. **光反应**在类囊体薄膜上把水拆开，放出 O₂，同时把光能存进 ATP 和 NADPH。',
  '2. **暗反应**在基质里用这些“现金”把 CO₂ 变成糖，并再生 C₅。',
  '',
  '> 先想想：如果突然把灯关掉，C₃ 和 C₅ 会怎么变？',
  '',
  '```text\n光照 → 光反应 → ATP/NADPH → 暗反应 → 糖\n```',
  '',
  '你卡在哪一步？我们可以从那里往回推。',
].join('\n')

createServer((req, res) => {
  console.log('REQ', req.method, req.url)
  const cors = {
    'Access-Control-Allow-Origin': req.headers.origin || '*',
    'Access-Control-Allow-Headers': '*',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
  }
  if (req.method === 'OPTIONS') {
    res.writeHead(204, cors).end()
    return
  }
  if (req.url?.includes('/chat/completions')) {
    let body = ''
    req.on('data', (chunk) => (body += chunk))
    req.on('end', () => {
      if (/FAIL|ERROR/.test(body)) {
        res.writeHead(401, { ...cors, 'Content-Type': 'application/json' })
        res.end(JSON.stringify({ error: { message: 'API key 无效（mock 401）' } }))
        return
      }
      // 非流式请求（给"快捷问题"用）：一次性返回 JSON
      if (/"stream"\s*:\s*false/.test(body)) {
        const picked = /快捷问题|最想问/.test(body) ? '怎么区分光反应和暗反应？' : reply
        res.writeHead(200, { ...cors, 'Content-Type': 'application/json' })
        res.end(JSON.stringify({ choices: [{ message: { content: picked } }] }))
        return
      }
      res.writeHead(200, { ...cors, 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' })
      const chars = [...reply]
      let i = 0
      const timer = setInterval(() => {
        if (i >= chars.length) {
          clearInterval(timer)
          res.write('data: [DONE]\n\n')
          res.end()
          return
        }
        const chunk = chars.slice(i, i + 2).join('')
        i += 2
        res.write(`data: ${JSON.stringify({ choices: [{ delta: { content: chunk } }] })}\n\n`)
      }, 18)
      res.on('close', () => clearInterval(timer))
    })
    return
  }
  res.writeHead(404, cors).end('not found')
}).listen(port, '127.0.0.1', () => console.log(`mock ark on http://127.0.0.1:${port}/api/v3/chat/completions`))
