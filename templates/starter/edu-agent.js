var EduAgentKit=(function(M){"use strict";const X="edu-agent:config:v1",O="edu-agent:keys:v1",W="edu-agent:chat:v1",Q="doubao-seed-2-1-pro-260915",Z="https://ark.cn-beijing.volces.com/api/v3",ee="zh_female_tianmeitaozi_mars_bigtts";function T(){return{llm:{baseUrl:Z,model:Q,apiKey:"",temperature:.7},voice:{mode:"browser",workerUrl:"",appId:"",apiKey:"",voiceType:ee,autoRead:!1,speed:1},persona:{name:"助教",avatar:"",greeting:"问我这节课的任何问题。",placeholder:"输入问题，或按住麦克风说话"},behavior:{socratic:!0,gradeLevel:"初中",subject:"",courseContext:"",contextSelector:"",allowGeneral:!1},appearance:{accent:"",position:"right",theme:"warm",layout:"floating",density:"auto"},quickPrompts:["这个知识点怎么理解？","举个例子","我卡在这一步了","出两道题练练"]}}const te=["floating","sidebar","inline"],ae=["warm","ink","lab"],ie=["auto","compact","comfortable"],oe=["browser","volc","off"];function j(i,e,t){return typeof i=="string"&&e.includes(i)?i:t}function b(i,e){return typeof i=="string"?i:e}function D(i,e,t,a){return typeof i=="number"&&Number.isFinite(i)?Math.min(a,Math.max(t,i)):e}function z(i,e){return typeof i=="boolean"?i:e}function E(i){return i&&typeof i=="object"&&!Array.isArray(i)?i:{}}function B(i,e){const t=E(i),a=E(t.llm),o=E(t.voice),r=E(t.persona),s=E(t.behavior),l=E(t.appearance);return{llm:{baseUrl:b(a.baseUrl,e.llm.baseUrl).replace(/\/+$/,""),model:b(a.model,e.llm.model),apiKey:b(a.apiKey,e.llm.apiKey),temperature:D(a.temperature,e.llm.temperature,0,2),maxTokens:typeof a.maxTokens=="number"&&a.maxTokens>0?Math.floor(a.maxTokens):e.llm.maxTokens},voice:{mode:j(o.mode,oe,e.voice.mode),workerUrl:b(o.workerUrl,e.voice.workerUrl).replace(/\/+$/,""),appId:b(o.appId,e.voice.appId),apiKey:b(o.apiKey,e.voice.apiKey),voiceType:b(o.voiceType,e.voice.voiceType),autoRead:z(o.autoRead,e.voice.autoRead),speed:D(o.speed,e.voice.speed,.5,2)},persona:{name:b(r.name,e.persona.name),avatar:b(r.avatar,e.persona.avatar),greeting:b(r.greeting,e.persona.greeting),placeholder:b(r.placeholder,e.persona.placeholder)},behavior:{socratic:z(s.socratic,e.behavior.socratic),gradeLevel:b(s.gradeLevel,e.behavior.gradeLevel),subject:b(s.subject,e.behavior.subject),courseContext:b(s.courseContext,e.behavior.courseContext),contextSelector:b(s.contextSelector,e.behavior.contextSelector),allowGeneral:z(s.allowGeneral,e.behavior.allowGeneral)},appearance:{accent:b(l.accent,e.appearance.accent),position:l.position==="left"?"left":"right",theme:j(l.theme,ae,e.appearance.theme),layout:j(l.layout,te,e.appearance.layout),density:j(l.density,ie,e.appearance.density)},quickPrompts:Array.isArray(t.quickPrompts)?t.quickPrompts.filter(c=>typeof c=="string"&&c.trim().length>0).slice(0,6):e.quickPrompts}}function F(i,e){const t=E(e),a={...i};for(const o of Object.keys(t)){const r=t[o];o==="quickPrompts"?a[o]=r:r&&typeof r=="object"&&(a[o]={...E(i[o]),...E(r)})}return B(a,i)}function H(){let i="/";try{i=location.pathname||"/"}catch{}return X+":"+i}function re(){try{const i=localStorage.getItem(H());if(!i)return null;const e=JSON.parse(i);return e&&typeof e=="object"?e:null}catch{return null}}function se(){try{const i=localStorage.getItem(O);if(!i)return null;const e=JSON.parse(i);return e&&typeof e=="object"?e:null}catch{return null}}function ne(i){try{const e={llm:{...T().llm,...i.llm},voice:{...T().voice,...i.voice}};localStorage.setItem(O,JSON.stringify(e)),localStorage.setItem(H(),JSON.stringify(i))}catch{}}function N(i){return{...i,llm:{...i.llm,apiKey:""},voice:{...i.voice,apiKey:"",appId:""}}}class x extends Error{constructor(e,t){super(t),this.name="AgentError",this.code=e}}function _(i,e){const t=e.trim().slice(0,300);return i===401||i===403?new x("auth","API Key 无效或没有该模型的权限。"):i===404?new x("model","模型 ID 不存在，检查设置里的模型名。"):i===429?new x("rate","请求太频繁或额度用完了，等一会儿再试。"):i===400?new x("request",`请求被拒绝：${t||"参数不合法"}`):i>=500?new x("server","模型服务暂时不可用，稍后重试。"):new x("http",`请求失败（${i}）${t?"："+t:""}`)}function ce(i){var o,r,s;const e=i,t=(o=e==null?void 0:e.choices)==null?void 0:o[0],a=(s=(r=t==null?void 0:t.delta)==null?void 0:r.content)!=null?s:t==null?void 0:t.text;return typeof a=="string"?a:Array.isArray(a)?a.map(l=>{var c;return(c=l==null?void 0:l.text)!=null?c:""}).join(""):""}async function le(i,e,t,a){var C,A;if(!i.llm.apiKey)throw new x("auth","还没有填 API Key。");const o=`${i.llm.baseUrl.replace(/\/+$/,"")}/chat/completions`,r={model:i.llm.model,messages:e,stream:!0,temperature:i.llm.temperature};i.llm.maxTokens&&(r.max_tokens=i.llm.maxTokens);let s;try{s=await fetch(o,{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${i.llm.apiKey}`},body:JSON.stringify(r),signal:a})}catch(n){throw(n==null?void 0:n.name)==="AbortError"?n:new x("network","连不上模型服务。检查网络，或确认这个域名允许跨域调用。")}if(!s.ok){let n="";try{const p=await s.text();try{n=(A=(C=JSON.parse(p).error)==null?void 0:C.message)!=null?A:p}catch{n=p}}catch{}throw _(s.status,n)}if(!s.body)throw new x("stream","浏览器不支持流式响应。");const l=s.body.getReader(),c=new TextDecoder;let h="",m="";const $=n=>{var d;const p=n.split(/\r?\n/).filter(u=>u.startsWith("data:")).map(u=>u.slice(5).trimStart()).join(`
`);if(!p)return!1;if(p==="[DONE]")return!0;try{const u=JSON.parse(p);if((d=u==null?void 0:u.error)!=null&&d.message)throw new x("stream",String(u.error.message));const w=ce(u);w&&(m+=w,t(w))}catch(u){if(u instanceof x)throw u}return!1};try{for(;;){const{done:n,value:p}=await l.read();if(n)break;h+=c.decode(p,{stream:!0});let d=h.indexOf(`

`);for(;d>=0;){const u=h.slice(0,d);if(h=h.slice(d+2),$(u))return m;d=h.indexOf(`

`)}}h.trim()&&$(h)}finally{l.releaseLock()}if(!m)throw new x("empty","模型没有返回内容。换个问法，或检查模型是否可用。");return m}async function pe(i){var a,o;if(!i.llm.apiKey)throw new x("auth","还没有填 API Key。");const e=`${i.llm.baseUrl.replace(/\/+$/,"")}/chat/completions`;let t;try{t=await fetch(e,{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${i.llm.apiKey}`},body:JSON.stringify({model:i.llm.model,messages:[{role:"user",content:"hi"}],max_tokens:1})})}catch{throw new x("network","连不上模型服务，检查网络或跨域设置。")}if(!t.ok){let r="";try{const s=await t.text();r=(o=(a=JSON.parse(s).error)==null?void 0:a.message)!=null?o:s}catch{}throw _(t.status,r)}await t.arrayBuffer()}const J=8e3;function de(i,e){var a,o;const t=i.behavior.contextSelector.trim();if(!t)return"";try{const r=e.querySelector(t);return((o=(a=r==null?void 0:r.textContent)==null?void 0:a.replace(/\s+/g," ").trim())!=null?o:"").slice(0,4e3)}catch{return""}}function he(i,e){const{persona:t,behavior:a}=i,o=[`你叫「${t.name}」，是这节${a.subject||""}课的助教，面对的是${a.gradeLevel}学生。`];return a.courseContext.trim()&&o.push(`【本课内容】${a.courseContext.trim().slice(0,3e3)}`),e&&o.push(`【学生正在看的页面】${e}`),o.push("","【怎么回答】",a.socratic?"- 学生提问时，先用一句话点出关键，再给一个能自己往下想的提示；不要一上来就把完整答案和全部步骤倒出来。学生追问两次以上还卡着，再给完整解法。":"- 直接讲清楚，先给结论，再给理由和步骤。","- 每次 2–5 句，短句，口语。需要分步时用 1. 2. 3.，不要用大标题。","- 用这个年龄能懂的话解释术语，配一个生活里的例子。","- 数学式子用纯文本写清楚（如 x²+2x+1=(x+1)²），不要用 LaTeX。","- 不确定的地方直说「这个我不确定」，不要编。","- 学生说「不会」时，别重复同一句话，换个角度或退一步问。"),a.allowGeneral||o.push("- 只聊本课相关的内容；学生跑题时，用一句话把话题拉回来。"),o.push("- 不评价学生本人，只针对回答内容。"),o.join(`
`)}function ue(i,e,t){const a=[{role:"system",content:he(i,t)}],o=e.filter(r=>r.content.trim().length>0).slice(-20);for(const r of o)a.push({role:r.role,content:r.content.length>J?r.content.slice(0,J)+"…":r.content});return a}function me(i){const e=i.replace(/\s+/g," ").split(/(?<=[。！？!?；;\n])/).map(a=>a.trim()).filter(Boolean),t=[];for(const a of e){if(a.length<=80){t.push(a);continue}for(let o=0;o<a.length;o+=60)t.push(a.slice(o,o+60))}return t}const ge={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};function f(i){return i.replace(/[&<>"']/g,e=>ge[e])}function K(i){return i.split(/(`[^`\n]+`)/g).map((t,a)=>{if(a%2===1)return`<code>${t.slice(1,-1)}</code>`;let o=t;return o=o.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,'<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>'),o=o.replace(/\*\*([^*\n]+)\*\*/g,"<strong>$1</strong>"),o=o.replace(/(^|[\s，。；：、])\*([^*\n]+)\*(?=$|[\s，。；：、,.!?])/g,"$1<em>$2</em>"),o}).join("")}function q(i){return i.match(/^\s*(?:[-*+]|\d+[.)])\s+(.*)$/)}function V(i){const e=i.replace(/\r\n?/g,`
`).split(`
`),t=[];let a=0;for(;a<e.length;){const o=e[a];if(/^\s*```/.test(o)){const c=o.replace(/^\s*```/,"").trim().slice(0,24),h=[];for(a++;a<e.length&&!/^\s*```/.test(e[a]);)h.push(e[a++]);a<e.length&&a++;const m=c&&!/^(text|txt|plain)$/i.test(c)?`<span class="md-lang">${f(c)}</span>`:"";t.push(`<pre class="md-pre">${m}<code>${f(h.join(`
`))}</code></pre>`);continue}if(/^\s*$/.test(o)){a++;continue}const r=o.match(/^\s*(#{1,4})\s+(.*)$/);if(r){t.push(`<p class="md-h">${K(f(r[2]))}</p>`),a++;continue}if(/^\s*>\s?/.test(o)){const c=[];for(;a<e.length&&/^\s*>\s?/.test(e[a]);)c.push(e[a++].replace(/^\s*>\s?/,""));t.push(`<blockquote>${K(f(c.join(`
`)))}</blockquote>`);continue}if(q(o)){const c=/^\s*\d/.test(o),h=[];for(;a<e.length;){const m=q(e[a]);if(!m||/^\s*\d/.test(e[a])!==c)break;h.push(`<li>${K(f(m[1]))}</li>`),a++}t.push(c?`<ol>${h.join("")}</ol>`:`<ul>${h.join("")}</ul>`);continue}const l=[o];for(a++;a<e.length;){const c=e[a];if(/^\s*$/.test(c)||/^\s*```/.test(c)||/^\s*(#{1,4})\s+/.test(c)||/^\s*>\s?/.test(c)||q(c))break;l.push(c),a++}t.push(`<p>${l.map(c=>K(f(c))).join("<br>")}</p>`)}return t.join("")}function fe(i){return i.replace(/```[\s\S]*?```/g,"（这里有一段代码，略过）").replace(/`([^`]*)`/g,"$1").replace(/\[([^\]]+)\]\([^)]+\)/g,"$1").replace(/[#>*_~]/g,"").replace(/\n{2,}/g,"。").replace(/\s+/g," ").trim()}const be=`
:host { all: initial; }
:host([data-mode="float"]) .wrap,
:host([data-mode="side"]) .wrap {
  position: fixed; inset: 0; z-index: 2147483000; pointer-events: none;
}
:host([data-mode="inline"]) .wrap {
  position: relative; display: block; width: 100%; max-width: 760px; margin: 32px auto; padding: 0 24px;
}

.wrap {
  --ea-bg: #FBF7EF;
  --ea-surface: #FFFFFF;
  --ea-input: #FFFFFF;
  --ea-text: #2B241C;
  --ea-muted: #8A7E6E;
  --ea-line: #E8DECB;
  --ea-hover: rgba(43, 36, 28, 0.06);
  --ea-accent: #C96F4A;
  --ea-accent-ink: #FFFFFF;
  --ea-accent-soft: #F7E7DD;
  --ea-user: #F3E4D8;
  --ea-user-text: #33271E;
  --ea-radius: 18px;
  --ea-panel-w: 380px;
  --ea-panel-h: 560px;
  --ea-font: -apple-system, BlinkMacSystemFont, "PingFang SC", "Noto Sans SC", "Microsoft YaHei", sans-serif;
  --ea-shadow: 0 18px 48px -12px rgba(60, 44, 24, 0.28), 0 2px 6px rgba(60, 44, 24, 0.08);
  font-family: var(--ea-font);
  color: var(--ea-text);
  -webkit-font-smoothing: antialiased;
}
.wrap[data-theme="ink"] {
  --ea-bg: #F7F5EC; --ea-surface: #FFFFFF; --ea-input: #FFFFFF;
  --ea-text: #1E2A23; --ea-muted: #6F7A6F; --ea-line: #DDDBCB;
  --ea-hover: rgba(30, 42, 35, 0.06); --ea-accent: #2F6B4F; --ea-accent-soft: #E3EDE5;
  --ea-user: #E6EDE6; --ea-user-text: #1D2A22;
  --ea-shadow: 0 18px 48px -12px rgba(30, 50, 38, 0.24), 0 2px 6px rgba(30, 50, 38, 0.06);
}
.wrap[data-theme="lab"] {
  --ea-bg: #101A2B; --ea-surface: #16223A; --ea-input: #131E31;
  --ea-text: #E7EEF9; --ea-muted: #8FA0BA; --ea-line: #24334D;
  --ea-hover: rgba(231, 238, 249, 0.07); --ea-accent: #4CC9F0; --ea-accent-ink: #062033;
  --ea-accent-soft: #16324A; --ea-user: #1B3A55; --ea-user-text: #EAF4FF;
  --ea-shadow: 0 18px 48px -12px rgba(0, 0, 0, 0.55), 0 2px 6px rgba(0, 0, 0, 0.3);
}
.wrap[data-density="comfortable"] { --ea-panel-w: 420px; --ea-panel-h: 640px; }
.wrap[data-density="compact"] { --ea-panel-w: 360px; --ea-panel-h: 520px; }

.launcher {
  position: absolute; bottom: 22px; right: 22px; width: 54px; height: 54px;
  border-radius: 18px; border: 0; cursor: pointer; pointer-events: auto;
  background: var(--ea-accent); color: var(--ea-accent-ink);
  display: grid; place-items: center;
  box-shadow: var(--ea-shadow);
  transition: transform .18s ease, box-shadow .18s ease;
}
.wrap[data-pos="left"] .launcher { right: auto; left: 22px; }
.launcher:hover { transform: translateY(-2px); }
.launcher:active { transform: translateY(0) scale(.96); }
.launcher svg { width: 26px; height: 26px; }
.launcher .badge {
  position: absolute; top: -3px; right: -3px; width: 11px; height: 11px; border-radius: 50%;
  background: #E0483D; border: 2px solid var(--ea-bg);
}

.panel {
  position: absolute; pointer-events: auto; display: flex; flex-direction: column;
  background: var(--ea-bg); border: 1px solid var(--ea-line);
  border-radius: var(--ea-radius); box-shadow: var(--ea-shadow);
  width: var(--ea-panel-w); height: var(--ea-panel-h); max-height: calc(100dvh - 110px);
  overflow: hidden; opacity: 0; visibility: hidden;
  transform: translateY(10px) scale(.98); transform-origin: bottom right;
  transition: opacity .18s ease, transform .18s ease, visibility .18s;
}
.wrap[data-open="true"] .panel { opacity: 1; visibility: visible; transform: none; }
.wrap[data-mode="float"][data-open="true"] .launcher,
.wrap[data-mode="side"][data-open="true"] .launcher { opacity: 0; pointer-events: none; }
.wrap[data-mode="float"] .panel { bottom: 88px; right: 22px; }
.wrap[data-pos="left"][data-mode="float"] .panel { right: auto; left: 22px; transform-origin: bottom left; }
.wrap[data-mode="inline"] .panel {
  position: relative; opacity: 1; visibility: visible; transform: none;
  width: 100%; height: var(--ea-panel-h); max-width: 100%;
}

/* sidebar：贴右侧，收起时只留一条窄标签 */
.wrap[data-mode="side"] .launcher {
  top: 50%; bottom: auto; right: 0; width: 40px; height: 92px;
  border-radius: 14px 0 0 14px; transform: translateY(-50%);
}
.wrap[data-pos="left"][data-mode="side"] .launcher {
  right: auto; left: 0; border-radius: 0 14px 14px 0;
}
.wrap[data-mode="side"] .launcher:hover { transform: translateY(-50%) translateX(-2px); }
.wrap[data-mode="side"] .panel {
  top: 0; right: 0; bottom: 0; height: 100%; border-radius: 16px 0 0 16px;
  transform: translateX(12px); transform-origin: right center; border-right: 0;
}
.wrap[data-pos="left"][data-mode="side"] .panel {
  right: auto; left: 0; border-radius: 0 16px 16px 0; border-left: 0;
  transform: translateX(-12px); transform-origin: left center;
}
.wrap[data-mode="side"] .panel { max-height: 100%; }

/* 内嵌：没有悬浮球，面板就是页面里的一个块 */
.wrap[data-mode="inline"] .launcher { display: none; }
.wrap[data-mode="inline"] .panel { box-shadow: none; }

.head {
  display: flex; align-items: center; gap: 10px;
  padding: 12px 10px 12px 14px; border-bottom: 1px solid var(--ea-line);
  flex: 0 0 auto; background: var(--ea-bg);
}
.avatar {
  width: 32px; height: 32px; border-radius: 11px; flex: 0 0 auto;
  display: grid; place-items: center; background: var(--ea-accent); color: var(--ea-accent-ink);
  font-size: 15px; font-weight: 650; background-size: cover; background-position: center;
}
.who { flex: 1; min-width: 0; }
.who b { display: block; font-size: 14.5px; font-weight: 650; letter-spacing: .01em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.state { display: inline-flex; align-items: center; gap: 5px; font-size: 11.5px; color: var(--ea-muted); margin-top: 2px; }
.dot { width: 5px; height: 5px; border-radius: 50%; background: var(--ea-muted); }
.state[data-busy="true"] .dot { background: var(--ea-accent); animation: ea-pulse 1.1s ease-in-out infinite; }
.icon {
  width: 34px; height: 34px; border-radius: 10px; border: 0; background: transparent;
  color: var(--ea-muted); display: grid; place-items: center; cursor: pointer; flex: 0 0 auto;
  transition: background .15s, color .15s;
}
.icon:hover { background: var(--ea-hover); color: var(--ea-text); }
.icon svg { width: 18px; height: 18px; }

.log {
  flex: 1 1 auto; overflow-y: auto; overscroll-behavior: contain;
  padding: 18px 16px 6px; scrollbar-width: thin;
}
.log::-webkit-scrollbar { width: 6px; }
.log::-webkit-scrollbar-thumb { background: var(--ea-line); border-radius: 3px; }

.empty { padding: 6px 2px; }
.empty p { margin: 0; font-size: 15px; line-height: 1.6; color: var(--ea-text); }
.chips { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 16px; }
.chip {
  border: 1px solid var(--ea-line); background: var(--ea-surface); color: var(--ea-text);
  border-radius: 999px; padding: 7px 12px; font-size: 13px; cursor: pointer; font-family: inherit;
  transition: border-color .15s, background .15s;
}
.chip:hover { border-color: var(--ea-accent); background: var(--ea-accent-soft); }

.msg { display: flex; flex-direction: column; margin-bottom: 18px; }
.msg.user { align-items: flex-end; }
.msg .bubble { max-width: 88%; font-size: 15px; line-height: 1.66; word-break: break-word; }
.msg.user .bubble {
  background: var(--ea-user); color: var(--ea-user-text);
  padding: 9px 13px; border-radius: 16px 16px 4px 16px; white-space: pre-wrap; line-height: 1.55;
}
.msg.bot .bubble { max-width: 100%; padding-left: 1px; }
.msg.bot .bubble > :first-child { margin-top: 0; }
.msg.bot .bubble > :last-child { margin-bottom: 0; }
.bubble p { margin: 0 0 10px; }
.bubble ul, .bubble ol { margin: 0 0 10px; padding-left: 21px; }
.bubble li { margin: 3px 0; }
.bubble .md-h { font-weight: 650; margin: 14px 0 6px; }
.bubble blockquote {
  margin: 0 0 10px; padding: 2px 0 2px 12px; color: var(--ea-muted);
  border-left: 2px solid var(--ea-line);
}
.bubble code {
  font-family: "SF Mono", ui-monospace, Menlo, monospace; font-size: .88em;
  background: var(--ea-hover); padding: 1.5px 5px; border-radius: 5px;
}
.bubble .md-pre {
  position: relative; margin: 0 0 10px; padding: 12px 12px; overflow-x: auto;
  background: var(--ea-surface); border: 1px solid var(--ea-line); border-radius: 10px;
  font-size: 12.5px; line-height: 1.55;
}
.bubble .md-pre code { background: transparent; padding: 0; font-size: inherit; }
.md-lang { position: absolute; top: 6px; right: 10px; font-size: 10.5px; color: var(--ea-muted); }
.bubble a { color: var(--ea-accent); text-underline-offset: 2px; }
.bubble strong { font-weight: 650; }
.cursor {
  display: inline-block; width: 7px; height: 15px; margin-left: 2px;
  background: var(--ea-accent); vertical-align: -2px; border-radius: 1px;
  animation: ea-blink 1s steps(1, end) infinite;
}
.acts { display: flex; gap: 2px; margin-top: 3px; opacity: 0; transition: opacity .15s; }
.msg:hover .acts, .msg:focus-within .acts { opacity: 1; }
@media (hover: none) { .acts { opacity: .7; } }
.acts button {
  height: 26px; padding: 0 7px; border-radius: 7px; border: 0; background: transparent;
  color: var(--ea-muted); font-size: 12px; cursor: pointer; display: inline-flex; align-items: center; gap: 4px;
  font-family: inherit;
}
.acts button:hover { background: var(--ea-hover); color: var(--ea-text); }
.acts svg { width: 14px; height: 14px; }
.msg.error .bubble { color: #C0402A; }
.msg[data-stopped="true"] .acts .retry { display: inline-flex; }

.jump {
  position: absolute; left: 50%; transform: translateX(-50%); bottom: 96px;
  border: 1px solid var(--ea-line); background: var(--ea-surface); color: var(--ea-text);
  border-radius: 999px; height: 30px; padding: 0 12px; font-size: 12px; cursor: pointer;
  box-shadow: 0 4px 12px rgba(0,0,0,.12); display: none; align-items: center; gap: 4px; z-index: 3;
}
.jump[data-show="true"] { display: inline-flex; }

.composer { flex: 0 0 auto; padding: 10px 12px 12px; border-top: 1px solid var(--ea-line); background: var(--ea-bg); }
.recbar {
  display: flex; align-items: center; gap: 10px; margin-bottom: 8px;
  background: var(--ea-accent-soft); border-radius: 12px; padding: 8px 10px;
}
.recbar[hidden] { display: none; }
.wave { display: flex; align-items: center; gap: 2px; height: 18px; flex: 1; }
.wave i { width: 3px; border-radius: 2px; background: var(--ea-accent); height: 20%; transition: height .08s linear; }
.rec-time { font-size: 12px; color: var(--ea-text); font-variant-numeric: tabular-nums; min-width: 36px; }
.rec-hint { font-size: 12px; color: var(--ea-muted); }

.box {
  display: flex; align-items: flex-end; gap: 4px;
  background: var(--ea-input); border: 1px solid var(--ea-line); border-radius: 18px;
  padding: 5px 5px 5px 12px; transition: border-color .15s;
}
.box:focus-within { border-color: var(--ea-accent); }
textarea {
  flex: 1 1 auto; border: 0; outline: 0; background: transparent; resize: none; color: inherit;
  font: inherit; font-size: 15px; line-height: 1.45; padding: 6px 0; max-height: 132px; min-height: 22px;
}
textarea::placeholder { color: var(--ea-muted); }
.send { background: var(--ea-accent); color: var(--ea-accent-ink); border-radius: 13px; width: 36px; height: 36px; }
.send:hover { background: var(--ea-accent); filter: brightness(1.05); color: var(--ea-accent-ink); }
.send[disabled] { opacity: .38; cursor: default; }
.send svg { width: 18px; height: 18px; }
.mic[data-recording="true"] { color: #E0483D; background: rgba(224, 72, 61, .12); }
.mic[disabled] { opacity: .35; }

.foot { text-align: center; font-size: 11px; color: var(--ea-muted); padding-top: 8px; opacity: .85; }
.foot[hidden] { display: none; }

.toast {
  position: absolute; left: 50%; bottom: 92px; transform: translateX(-50%) translateY(6px);
  background: #221F1A; color: #FFF; font-size: 12.5px; line-height: 1.45;
  padding: 8px 13px; border-radius: 10px; max-width: 84%; text-align: center;
  opacity: 0; pointer-events: none; transition: opacity .18s, transform .18s; z-index: 9;
}
.toast[data-show="true"] { opacity: 1; transform: translateX(-50%) translateY(0); }

.sheet {
  position: absolute; inset: 0; background: var(--ea-bg); z-index: 5;
  display: flex; flex-direction: column;
}
.sheet[hidden] { display: none; }
.sheet-head {
  display: flex; align-items: center; gap: 6px; padding: 10px 10px 10px 6px;
  border-bottom: 1px solid var(--ea-line); flex: 0 0 auto;
}
.sheet-head b { font-size: 14.5px; font-weight: 650; }
.sheet-body { flex: 1; overflow-y: auto; padding: 14px 16px 20px; }
.sheet-foot { padding: 10px 14px 14px; border-top: 1px solid var(--ea-line); display: flex; gap: 8px; }
.btn {
  flex: 1; height: 38px; border-radius: 11px; border: 1px solid var(--ea-line);
  background: var(--ea-surface); color: var(--ea-text); font-size: 14px; font-family: inherit; cursor: pointer;
}
.btn:hover { border-color: var(--ea-accent); }
.btn.primary { background: var(--ea-accent); border-color: var(--ea-accent); color: var(--ea-accent-ink); font-weight: 600; }
.btn.ghost { flex: 0 0 auto; padding: 0 12px; color: var(--ea-muted); }
.tabs { display: flex; gap: 2px; padding: 0 16px; border-bottom: 1px solid var(--ea-line); flex: 0 0 auto; }
.tab {
  padding: 11px 8px 9px; font-size: 13.5px; color: var(--ea-muted); background: none; border: 0;
  border-bottom: 2px solid transparent; cursor: pointer; font-family: inherit; margin-bottom: -1px;
}
.tab[aria-selected="true"] { color: var(--ea-text); border-bottom-color: var(--ea-accent); font-weight: 600; }
.field { margin-bottom: 15px; }
.field > label { display: block; font-size: 12px; color: var(--ea-muted); margin-bottom: 5px; letter-spacing: .02em; }
.field input, .field select, .field textarea {
  width: 100%; box-sizing: border-box; background: var(--ea-input); color: var(--ea-text);
  border: 1px solid var(--ea-line); border-radius: 10px; font-family: inherit; font-size: 14px;
  height: 38px; padding: 0 10px; outline: 0;
}
.field textarea { height: auto; min-height: 76px; padding: 8px 10px; line-height: 1.55; resize: vertical; }
.field input:focus, .field select:focus, .field textarea:focus { border-color: var(--ea-accent); }
.field .row { display: flex; gap: 8px; }
.field .row > * { flex: 1; min-width: 0; }
.hint { font-size: 11.5px; color: var(--ea-muted); line-height: 1.5; margin-top: 5px; }
.hint.warn { color: #B4732A; }
.switch { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 9px 0; }
.switch span { font-size: 13.5px; }
.switch small { display: block; color: var(--ea-muted); font-size: 11.5px; margin-top: 2px; }
.toggle {
  flex: 0 0 auto; width: 40px; height: 24px; border-radius: 999px; background: var(--ea-line);
  border: 0; position: relative; cursor: pointer; transition: background .15s;
}
.toggle::after {
  content: ""; position: absolute; top: 3px; left: 3px; width: 18px; height: 18px; border-radius: 50%;
  background: #FFF; transition: transform .15s;
}
.toggle[aria-checked="true"] { background: var(--ea-accent); }
.toggle[aria-checked="true"]::after { transform: translateX(16px); }
.testline { display: flex; align-items: center; gap: 8px; margin-top: -6px; margin-bottom: 12px; }
.testline .result { font-size: 12px; color: var(--ea-muted); }
.testline .result.ok { color: #2E7D57; }
.testline .result.bad { color: #C0402A; }
.testline .btn { flex: 0 0 auto; height: 30px; padding: 0 10px; font-size: 12.5px; }

@media (max-width: 767px) {
  .wrap { --ea-panel-w: 100vw; --ea-panel-h: 100dvh; }
  .wrap[data-mode="float"] .panel,
  .wrap[data-mode="side"] .panel {
    inset: 0; width: 100vw; height: 100dvh; border-radius: 0; border: 0;
    bottom: 0; right: 0; transform: translateY(14px);
  }
  .wrap[data-mode="inline"] .panel { height: 70vh; min-height: 420px; }
  .launcher { bottom: 16px; right: 16px; }
  .msg .bubble { font-size: 15.5px; }
  .acts { opacity: .55; }
  .log { padding: 16px 14px 4px; }
}
@media (prefers-reduced-motion: reduce) {
  .wrap * { transition: none !important; animation: none !important; }
}
@keyframes ea-blink { 0%, 49% { opacity: 1 } 50%, 100% { opacity: 0 } }
@keyframes ea-pulse { 0%, 100% { opacity: .35 } 50% { opacity: 1 } }
`,y=(i,e="")=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" ${e}>${i}</svg>`,v={chat:y('<path d="M20 14.5a3 3 0 0 1-3 3H8l-4 3.5v-14a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3z"/>'),close:y('<path d="M6 6l12 12M18 6L6 18"/>'),gear:y('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),send:y('<path d="M12 19V5M6 11l6-6 6 6"/>'),stop:y('<rect x="7" y="7" width="10" height="10" rx="1.6" fill="currentColor" stroke="none"/>'),mic:y('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'),speaker:y('<path d="M11 5L6 9H3v6h3l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>'),copy:y('<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>'),refresh:y('<path d="M20 11a8 8 0 1 0-2.3 5.7M20 5v6h-6"/>'),back:y('<path d="M15 19l-7-7 7-7"/>'),download:y('<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>'),upload:y('<path d="M12 20V9M7 13l5-5 5 5M5 4h14"/>')};class xe{constructor(e){this.cancelled=!1,this.state="idle",this.audio=null,this.urls=new Set,this.voicePick=null,this.getCfg=e}get speaking(){return this.state==="speaking"}stop(){var e;this.cancelled=!0;try{(e=window.speechSynthesis)==null||e.cancel()}catch{}if(this.audio)try{this.audio.pause(),this.audio.removeAttribute("src")}catch{}this.audio=null,this.releaseUrls(),this.setState("idle")}async speak(e){var r;this.stop(),this.cancelled=!1;const t=this.getCfg();if(t.voice.mode==="off")return;const a=fe(e);if(!a)return;const o=me(a);if(o.length){this.setState("speaking");try{t.voice.mode==="volc"&&t.voice.workerUrl?await this.speakVolc(t,o):await this.speakBrowser(o,t.voice.speed)}catch(s){this.cancelled||(r=this.onerror)==null||r.call(this,s.message||"朗读失败")}finally{this.audio=null,this.releaseUrls(),this.setState("idle")}}}setState(e){var t;this.state!==e&&(this.state=e,(t=this.onstate)==null||t.call(this,e))}releaseUrls(){for(const e of this.urls)URL.revokeObjectURL(e);this.urls.clear()}pickVoice(){var t,a,o,r;if(this.voicePick)return this.voicePick;const e=(a=(t=window.speechSynthesis)==null?void 0:t.getVoices())!=null?a:[];return this.voicePick=(r=(o=e.find(s=>/^zh[-_]CN/i.test(s.lang)&&/female|女|xiaoxiao|ting|hui/i.test(s.name)))!=null?o:e.find(s=>/^zh/i.test(s.lang)))!=null?r:null,this.voicePick}utter(e,t){return new Promise(a=>{if(!window.speechSynthesis){a();return}const o=new SpeechSynthesisUtterance(e);o.lang="zh-CN",o.rate=Math.min(2,Math.max(.5,t));const r=this.pickVoice();r&&(o.voice=r),o.onend=()=>a(),o.onerror=()=>a(),window.speechSynthesis.speak(o)})}async speakBrowser(e,t){if(!window.speechSynthesis)throw new Error("这个浏览器不支持语音朗读。");for(const a of e){if(this.cancelled)return;await this.utter(a,t)}}async fetchTts(e,t){const a={"Content-Type":"application/json"};e.voice.apiKey&&(a["x-tt-voice-key"]=e.voice.apiKey),e.voice.appId&&(a["x-tt-appid"]=e.voice.appId);const o=await fetch(`${e.voice.workerUrl.replace(/\/+$/,"")}/tts`,{method:"POST",headers:a,body:JSON.stringify({text:t,voiceType:e.voice.voiceType,speed:e.voice.speed,appid:e.voice.appId||void 0})});if(!o.ok){const l=await o.json().catch(()=>({}));throw new Error(l.error||`朗读服务返回 ${o.status}`)}const r=await o.blob(),s=URL.createObjectURL(r);return this.urls.add(s),s}async playUrl(e){const t=new Audio(e);this.audio=t,await new Promise(a=>{t.onended=()=>a(),t.onerror=()=>a(),t.play().catch(()=>a())}),this.audio===t&&(this.audio=null)}async speakVolc(e,t){let a=null;for(let o=0;o<t.length;o++){if(this.cancelled)return;const r=a!=null?a:this.fetchTts(e,t[o]);a=o+1<t.length?this.fetchTts(e,t[o+1]):null,a==null||a.catch(()=>{});const s=await r;if(this.cancelled)return;await this.playUrl(s),URL.revokeObjectURL(s),this.urls.delete(s)}}}async function ve(i){const e=i.replace(/\/+$/,"");if(!e)throw new Error("还没有填语音服务地址。");let t;try{t=await fetch(`${e}/health`)}catch{throw new Error("连不上这个地址，确认 Worker 已部署且域名没写错。")}if(!t.ok)throw new Error(`服务返回 ${t.status}`);return await t.json()}const ye=["doubao-seed-2-1-pro-260915","doubao-seed-2-1-lite-260915","doubao-seed-2-1-turbo-260628"],g=(i,e,t="")=>`<div class="field"><label>${i}</label>${e}${t?`<div class="hint">${t}</div>`:""}</div>`,k=(i,e,t="",a="text")=>`<input name="${i}" type="${a}" value="${f(e)}" placeholder="${f(t)}" spellcheck="false" autocomplete="off">`,U=(i,e,t,a)=>`<div class="switch"><span>${e}${t?`<small>${t}</small>`:""}</span><button class="toggle" data-toggle="${i}" aria-checked="${a}" role="switch"></button></div>`;function we(i){const{sheet:e}=i;let t="model";function a(){const n=i.getConfig(),p=[["model","模型"],["voice","语音"],["persona","角色"],["look","外观"]].map(([d,u])=>`<button class="tab" role="tab" data-tab="${d}" aria-selected="${t===d}">${u}</button>`).join("");return`
      <div class="sheet-head">
        <button class="icon" data-act="close" aria-label="返回">${v.back}</button>
        <b>设置</b>
        <span style="flex:1"></span>
        <button class="icon" data-act="export" title="导出配置">${v.download}</button>
        <button class="icon" data-act="import" title="导入配置">${v.upload}</button>
      </div>
      <div class="tabs" role="tablist">${p}</div>
      <div class="sheet-body">
        <section data-panel="model" ${t==="model"?"":"hidden"}>
          ${g("API Key",k("llm.apiKey",n.llm.apiKey,"火山方舟的 API Key","password"))}
          <div class="hint">只保存在这台电脑的浏览器里，不会写进页面源码。</div>
          ${g("模型 ID",`<input name="llm.model" value="${f(n.llm.model)}" list="ea-models" spellcheck="false" autocomplete="off"><datalist id="ea-models">${ye.map(d=>`<option value="${d}">`).join("")}</datalist>`)}
          ${g("接口地址",k("llm.baseUrl",n.llm.baseUrl,"https://ark.cn-beijing.volces.com/api/v3"))}
          ${g("温度",`<input name="llm.temperature" type="number" min="0" max="2" step="0.1" value="${n.llm.temperature}">`,"0 更稳，1 更发散。教学答疑建议 0.3–0.7。")}
          <div class="testline"><button class="btn" data-test="llm">测试连接</button><span class="result"></span></div>
        </section>

        <section data-panel="voice" ${t==="voice"?"":"hidden"}>
          ${g("语音方式",`<select name="voice.mode">
              <option value="browser" ${n.voice.mode==="browser"?"selected":""}>浏览器自带（免部署，质量一般）</option>
              <option value="volc" ${n.voice.mode==="volc"?"selected":""}>火山语音（需先部署服务）</option>
              <option value="off" ${n.voice.mode==="off"?"selected":""}>关闭语音</option>
            </select>`)}
          ${g("服务地址",k("voice.workerUrl",n.voice.workerUrl,"https://你的worker.workers.dev"),"部署 server/worker 后把地址填这里。")}
          <div class="testline"><button class="btn" data-test="voice">测试连接</button><span class="result"></span></div>
          ${g("语音 Key",k("voice.apiKey",n.voice.apiKey,"豆包语音的 API Key","password"))}
          ${g("AppID",k("voice.appId",n.voice.appId,"旧版控制台的 appid，可留空"))}
          ${g("音色",k("voice.voiceType",n.voice.voiceType,"zh_female_tianmeitaozi_mars_bigtts"))}
          ${g("语速",`<input name="voice.speed" type="number" min="0.5" max="2" step="0.1" value="${n.voice.speed}">`)}
          ${U("voice.autoRead","自动朗读回复","回答完就念出来",n.voice.autoRead)}
        </section>

        <section data-panel="persona" ${t==="persona"?"":"hidden"}>
          ${g("名字",k("persona.name",n.persona.name,"小语老师"))}
          ${g("头像地址",k("persona.avatar",n.persona.avatar,"可留空，用首字"))}
          ${g("开场白",k("persona.greeting",n.persona.greeting))}
          <div class="field"><label>学段</label><input name="behavior.gradeLevel" value="${f(n.behavior.gradeLevel)}"></div>
          <div class="field"><label>学科</label><input name="behavior.subject" value="${f(n.behavior.subject)}" placeholder="语文 / 数学 / 英语"></div>
          <div class="field"><label>本课内容</label><textarea name="behavior.courseContext" placeholder="贴课文、知识点或本课要点，助教会照着讲">${f(n.behavior.courseContext)}</textarea></div>
          ${g("页面内容选择器",k("behavior.contextSelector",n.behavior.contextSelector,"#lesson"),"填一个 CSS 选择器，页面里对应区块的文字会作为上下文。")}
          ${U("behavior.socratic","苏格拉底式","先给提示，不直接给答案",n.behavior.socratic)}
          ${U("behavior.allowGeneral","允许聊课外话题","关掉后跑题会被拉回",n.behavior.allowGeneral)}
        </section>

        <section data-panel="look" ${t==="look"?"":"hidden"}>
          ${g("主题",`<select name="appearance.theme">
              <option value="warm" ${n.appearance.theme==="warm"?"selected":""}>米黄暖橙</option>
              <option value="ink" ${n.appearance.theme==="ink"?"selected":""}>宣纸墨绿</option>
              <option value="lab" ${n.appearance.theme==="lab"?"selected":""}>深蓝青</option>
            </select>`)}
          ${g("布局",`<select name="appearance.layout">
              <option value="floating" ${n.appearance.layout==="floating"?"selected":""}>悬浮球</option>
              <option value="sidebar" ${n.appearance.layout==="sidebar"?"selected":""}>右侧栏</option>
              <option value="inline" ${n.appearance.layout==="inline"?"selected":""}>嵌在页面里</option>
            </select>`)}
          ${g("尺寸",`<select name="appearance.density">
              <option value="auto" ${n.appearance.density==="auto"?"selected":""}>自动</option>
              <option value="compact" ${n.appearance.density==="compact"?"selected":""}>紧凑</option>
              <option value="comfortable" ${n.appearance.density==="comfortable"?"selected":""}>投屏大字</option>
            </select>`)}
          ${g("位置",`<select name="appearance.position">
              <option value="right" ${n.appearance.position==="right"?"selected":""}>右侧</option>
              <option value="left" ${n.appearance.position==="left"?"selected":""}>左侧</option>
            </select>`)}
          ${g("主色",k("appearance.accent",n.appearance.accent,"#C96F4A，留空用主题色"))}
          <div class="field"><label>快捷问题</label><textarea name="quickPrompts" placeholder="一行一个">${f(n.quickPrompts.join(`
`))}</textarea></div>
          <div class="switch"><span>清空这个页面的对话<small>只删本机记录</small></span><button class="btn ghost" data-act="clear">清空</button></div>
        </section>
      </div>
      <div class="sheet-foot">
        <button class="btn ghost" data-act="reset">恢复默认</button>
        <button class="btn primary" data-act="save">保存</button>
      </div>
      <input type="file" accept="application/json,.json" hidden data-act="file">
    `}function o(){e.innerHTML=a()}function r(n){const p=e.querySelector(`[name="${n}"]`);return p?p.value:""}function s(n){var p;return((p=e.querySelector(`[data-toggle="${n}"]`))==null?void 0:p.getAttribute("aria-checked"))==="true"}function l(){const n=i.getConfig();return B({llm:{apiKey:r("llm.apiKey"),model:r("llm.model"),baseUrl:r("llm.baseUrl"),temperature:Number(r("llm.temperature"))},voice:{mode:r("voice.mode"),workerUrl:r("voice.workerUrl"),apiKey:r("voice.apiKey"),appId:r("voice.appId"),voiceType:r("voice.voiceType"),speed:Number(r("voice.speed")),autoRead:s("voice.autoRead")},persona:{name:r("persona.name"),avatar:r("persona.avatar"),greeting:r("persona.greeting")},behavior:{gradeLevel:r("behavior.gradeLevel"),subject:r("behavior.subject"),courseContext:r("behavior.courseContext"),contextSelector:r("behavior.contextSelector"),socratic:s("behavior.socratic"),allowGeneral:s("behavior.allowGeneral")},appearance:{theme:r("appearance.theme"),layout:r("appearance.layout"),density:r("appearance.density"),position:r("appearance.position"),accent:r("appearance.accent")},quickPrompts:r("quickPrompts").split(`
`).map(p=>p.trim()).filter(Boolean)},n)}async function c(n){var S;const p=(S=e.querySelector(`[data-test="${n}"]`))==null?void 0:S.parentElement,d=p==null?void 0:p.querySelector(".result"),u=p==null?void 0:p.querySelector("button");if(!d||!u)return;d.className="result",d.textContent="检查中…",u.disabled=!0;const w=l();try{if(n==="llm")await pe(w),d.classList.add("ok"),d.textContent="通了";else{const I=await ve(w.voice.workerUrl);d.classList.add("ok"),d.textContent=I.voice?"服务在线":"在线，但语音未配置"}}catch(I){d.classList.add("bad"),d.textContent=I.message}finally{u.disabled=!1}}function h(){const n=N(i.getConfig()),p=new Blob([JSON.stringify(n,null,2)],{type:"application/json"}),d=URL.createObjectURL(p),u=document.createElement("a");u.href=d,u.download="edu-agent-config.json",u.click(),setTimeout(()=>URL.revokeObjectURL(d),1e3),i.onToast("已导出（不含密钥）")}function m(){const n=e.querySelector('[data-act="file"]');n&&(n.value="",n.click(),n.onchange=async()=>{var d;const p=(d=n.files)==null?void 0:d[0];if(p)try{const u=JSON.parse(await p.text()),w=B(u,i.getConfig());i.onSave(w),o(),i.onToast("配置已导入")}catch{i.onToast("这个文件不是有效的配置")}})}e.addEventListener("click",n=>{const p=n.target.closest("[data-act],[data-tab],[data-test],[data-toggle]");if(!p)return;const d=p.dataset.tab;if(d){t=d,o();return}if(p.dataset.toggle){const S=p.getAttribute("aria-checked")!=="true";p.setAttribute("aria-checked",String(S));return}const w=p.dataset.test;if(w==="llm"||w==="voice"){c(w);return}switch(p.dataset.act){case"close":C();break;case"save":{const S=l();i.onSave(S),C(),i.onToast("已保存");break}case"reset":{const S=T(),I=i.getConfig();i.onSave({...S,llm:{...S.llm,apiKey:I.llm.apiKey},voice:{...S.voice,apiKey:I.voice.apiKey,appId:I.voice.appId}}),o(),i.onToast("已恢复默认");break}case"clear":i.onClearChat(),i.onToast("对话已清空");break;case"export":h();break;case"import":m();break}});function $(){o(),e.hidden=!1}function C(){e.hidden=!0}function A(){return!e.hidden}return{open:$,close:C,isOpen:A}}const ke=16e3,$e=60;class Se{constructor(){this.ctx=null,this.stream=null,this.source=null,this.node=null,this.chunks=[],this.startedAt=0,this.timer=0,this.limitHit=!1,this.recording=!1}get isRecording(){return this.recording}get seconds(){return this.recording?(performance.now()-this.startedAt)/1e3:0}async start(){var s;if(this.recording)return;if(!((s=navigator.mediaDevices)!=null&&s.getUserMedia))throw new Error("这个浏览器不支持录音。");let e;try{e=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:!0,noiseSuppression:!0}})}catch{throw new Error("没有拿到麦克风权限，检查浏览器地址栏的授权。")}const t=window.AudioContext||window.webkitAudioContext,a=new t,o=a.createMediaStreamSource(e),r=a.createScriptProcessor(4096,1,1);this.chunks=[],this.limitHit=!1,this.stream=e,this.ctx=a,this.source=o,this.node=r,r.onaudioprocess=l=>{if(!this.recording)return;const c=l.inputBuffer.getChannelData(0);if(this.chunks.push(new Float32Array(c)),this.onlevel){let h=0;for(let m=0;m<c.length;m+=4)h+=c[m]*c[m];this.onlevel(Math.sqrt(h/(c.length/4)))}},o.connect(r),r.connect(a.destination),await a.resume(),this.recording=!0,this.startedAt=performance.now(),this.timer=window.setTimeout(()=>{var l;this.limitHit=!0,(l=this.onlimit)==null||l.call(this)},$e*1e3)}stop(){var t,a;const e=(a=(t=this.ctx)==null?void 0:t.sampleRate)!=null?a:48e3;return this.teardown(),Ee(this.chunks,e,ke)}cancel(){this.teardown(),this.chunks=[]}get hitLimit(){return this.limitHit}teardown(){var e,t,a,o;this.recording=!1,window.clearTimeout(this.timer);try{(e=this.node)==null||e.disconnect(),(t=this.source)==null||t.disconnect()}catch{}(a=this.stream)==null||a.getTracks().forEach(r=>r.stop()),(o=this.ctx)==null||o.close().catch(()=>{}),this.node=null,this.source=null,this.stream=null,this.ctx=null}}function Ee(i,e,t){const a=i.reduce((c,h)=>c+h.length,0);if(!a)return new Int16Array(0);const o=new Float32Array(a);let r=0;for(const c of i)o.set(c,r),r+=c.length;const s=e/t,l=new Int16Array(Math.floor(a/s));for(let c=0;c<l.length;c++){const h=Math.floor(c*s),m=Math.min(a,Math.floor((c+1)*s));let $=0;for(let n=h;n<m;n++)$+=o[n];const C=$/Math.max(1,m-h),A=Math.max(-1,Math.min(1,C));l[c]=A<0?A*32768:A*32767}return l}function Y(){var e,t;const i=window;return(t=(e=i.SpeechRecognition)!=null?e:i.webkitSpeechRecognition)!=null?t:null}function Ce(){return Y()!==null}class Ae{constructor(){this.rec=null}start(e){const t=Y();if(!t)return e.onError("这个浏览器不支持语音识别，请在设置里改用火山语音。"),!1;this.stop();const a=new t;this.rec=a,a.lang="zh-CN",a.interimResults=!0,a.continuous=!1,a.maxAlternatives=1;let o="";a.onresult=r=>{var l,c;let s="";for(let h=r.resultIndex;h<r.results.length;h++){const m=r.results[h],$=(c=(l=m[0])==null?void 0:l.transcript)!=null?c:"";m.isFinal?o+=$:s+=$}e.onInterim((o+s).trim())},a.onerror=r=>{var l;const s=(l=r.error)!=null?l:"";s==="not-allowed"||s==="service-not-allowed"?e.onError("麦克风被拒绝，检查浏览器授权。"):s==="network"?e.onError("浏览器识别连不上服务（国内常见），请在设置里改用火山语音。"):s==="no-speech"?e.onError("没听清，再说一次。"):s&&s!=="aborted"&&e.onError(`语音识别失败：${s}`)},a.onend=()=>{this.rec=null,o.trim()&&e.onFinal(o.trim())};try{a.start()}catch{return e.onError("识别器启动失败，稍后再试。"),!1}return!0}stop(){var e;try{(e=this.rec)==null||e.stop()}catch{}this.rec=null}}async function Te(i,e){var l;const t=i.voice.workerUrl.replace(/\/+$/,"");if(!t)throw new Error("还没有填语音服务地址。");if(!i.voice.apiKey)throw new Error("还没有填语音 API Key。");const a={"Content-Type":"application/octet-stream","x-tt-voice-key":i.voice.apiKey};i.voice.appId&&(a["x-tt-appid"]=i.voice.appId);let o;try{o=await fetch(`${t}/asr?rate=16000&format=pcm&channels=1`,{method:"POST",headers:a,body:e.buffer.slice(e.byteOffset,e.byteOffset+e.byteLength)})}catch{throw new Error("连不上语音服务，检查 Worker 地址是否可访问。")}const r=await o.json().catch(()=>({}));if(!o.ok)throw new Error(r.error||r.detail||`语音识别失败（${o.status}）`);const s=((l=r.text)!=null?l:"").trim();if(!s)throw new Error("没有识别到内容，靠近麦克风再说一次。");return s}const P=()=>typeof crypto!="undefined"&&"randomUUID"in crypto?crypto.randomUUID():`${Date.now().toString(36)}-${Math.random().toString(36).slice(2,8)}`,Ie=`
<div class="wrap" data-theme="warm" data-mode="float" data-pos="right" data-density="compact" data-open="false">
  <button class="launcher" data-act="launcher" aria-label="打开助教">
    ${v.chat}
    <span class="badge" hidden></span>
  </button>
  <section class="panel" role="dialog" aria-label="助教">
    <header class="head">
      <div class="avatar"></div>
      <div class="who">
        <b></b>
        <span class="state" data-busy="false"><i class="dot"></i><span class="state-text"></span></span>
      </div>
      <button class="icon" data-act="settings" aria-label="设置">${v.gear}</button>
      <button class="icon" data-act="close" aria-label="收起">${v.close}</button>
    </header>
    <div class="log" role="log" aria-live="polite"></div>
    <button class="jump" data-act="jump" hidden>回到底部</button>
    <div class="composer">
      <div class="recbar" hidden>
        <span class="rec-time">0.0s</span>
        <div class="wave"></div>
        <span class="rec-hint">点完成转文字</span>
        <button class="btn ghost" data-act="rec-cancel">取消</button>
        <button class="btn" data-act="rec-stop">完成</button>
      </div>
      <div class="box">
        <textarea rows="1" placeholder="" aria-label="输入问题"></textarea>
        <button class="icon mic" data-act="mic" aria-label="语音输入">${v.mic}</button>
        <button class="icon send" data-act="send" aria-label="发送">${v.send}</button>
      </div>
      <div class="foot" hidden></div>
    </div>
    <div class="toast" role="status"></div>
    <div class="sheet" hidden></div>
  </section>
</div>`;class G extends HTMLElement{constructor(){super(...arguments),this.cfg=T(),this.messages=[],this.controller=null,this.streamingId=null,this.recorder=new Se,this.asr=new Ae,this.recState="idle",this.recTimer=0,this.rafId=0,this.nearBottom=!0,this.mounted=!1,this.speakingId=null,this.toastTimer=0}static get observedAttributes(){return["layout","theme","density","position","accent","name","greeting","context-selector","config","open"]}connectedCallback(){if(this.mounted)return;this.mounted=!0;const e=this.attachShadow({mode:"open"});e.innerHTML=`<style>${be}</style>${Ie}`,this.wrap=e.querySelector(".wrap"),this.panel=e.querySelector(".panel"),this.log=e.querySelector(".log"),this.input=e.querySelector("textarea"),this.sendBtn=e.querySelector('[data-act="send"]'),this.micBtn=e.querySelector('[data-act="mic"]'),this.jumpBtn=e.querySelector(".jump"),this.recbar=e.querySelector(".recbar"),this.recTime=e.querySelector(".rec-time"),this.wave=e.querySelector(".wave"),this.toastEl=e.querySelector(".toast"),this.foot=e.querySelector(".foot"),this.state=e.querySelector(".state"),this.stateText=e.querySelector(".state-text"),this.nameEl=e.querySelector(".who b"),this.avatarEl=e.querySelector(".avatar");for(let t=0;t<14;t++)this.wave.append(document.createElement("i"));this.speaker=new xe(()=>this.cfg),this.speaker.onstate=()=>this.updateStatus(),this.speaker.onerror=t=>this.toast(t),this.settings=we({sheet:e.querySelector(".sheet"),getConfig:()=>this.cfg,onSave:t=>{this.cfg=t,ne(t),this.updateChrome(),this.renderLog()},onToast:t=>this.toast(t),onClearChat:()=>this.clearAll()}),e.addEventListener("click",t=>this.onClick(t)),this.input.addEventListener("input",()=>this.resizeInput()),this.input.addEventListener("keydown",t=>this.onKeydown(t)),this.log.addEventListener("scroll",()=>this.onScroll()),this.panel.addEventListener("click",t=>{t.target===this.panel&&t.stopPropagation()}),this.recorder.onlevel=t=>this.paintWave(t),this.recorder.onlimit=()=>this.stopRecording(),window.addEventListener("resize",()=>{this.updateChrome()}),this.initConfig(),this.restoreChat(),this.updateChrome(),this.renderLog(),(this.cfg.appearance.layout==="inline"||this.hasAttribute("open"))&&this.open()}disconnectedCallback(){var e,t;(e=this.controller)==null||e.abort(),(t=this.speaker)==null||t.stop(),this.recorder.cancel(),this.asr.stop(),window.clearInterval(this.recTimer)}attributeChangedCallback(e,t,a){if(this.mounted){if(e==="config"){this.loadConfigFile();return}if(e==="open"){a===null?this.close():this.open();return}this.applyAttributes(),this.updateChrome()}}open(){this.wrap.dataset.open="true",this.scrollToBottom(),setTimeout(()=>this.input.focus({preventScroll:!0}),80)}close(){this.wrap.dataset.open="false",this.speaker.stop(),this.speakingId=null}async send(e){const t=(e!=null?e:this.input.value).trim();if(!t||this.streamingId)return;if(!this.cfg.llm.apiKey){this.toast("先在设置里填模型 API Key"),this.settings.open();return}this.speaker.stop(),this.speakingId=null;const a={id:P(),role:"user",content:t,status:"done",at:Date.now()},o={id:P(),role:"assistant",content:"",status:"streaming",at:Date.now()};this.messages.push(a,o),this.input.value="",this.resizeInput(),this.renderLog(),this.scrollToBottom(),await this.run(o)}clear(){this.clearAll()}configure(e){this.cfg=F(this.cfg,e),this.updateChrome(),this.renderLog()}exportConfig(){return JSON.stringify(N(this.cfg),null,2)}initConfig(){this.cfg=T(),this.applyAttributes(),this.cfg=this.withLocal(this.cfg),this.loadConfigFile()}withLocal(e){let t=e;const a=se();a&&(t=F(t,a));const o=re();return o&&(t=F(t,o)),t}async loadConfigFile(){const e=this.getAttribute("config");if(e)try{const t=await fetch(e);if(!t.ok)return;const a=await t.json();a!=null&&a.llm&&delete a.llm.apiKey,a!=null&&a.voice&&delete a.voice.apiKey;const o=T(),r={layout:this.getAttribute("layout"),theme:this.getAttribute("theme")},s=F(o,a);r.layout&&(s.appearance.layout=r.layout),r.theme&&(s.appearance.theme=r.theme),this.cfg=this.withLocal(s),this.applyAttributes(),this.updateChrome(),this.renderLog()}catch{}}applyAttributes(){const e={layout:this.getAttribute("layout"),theme:this.getAttribute("theme"),density:this.getAttribute("density"),position:this.getAttribute("position"),accent:this.getAttribute("accent"),name:this.getAttribute("name")},t={};e.layout&&(t.layout=e.layout),e.theme&&(t.theme=e.theme),e.density&&(t.density=e.density),e.position&&(t.position=e.position),e.accent!==null&&(t.accent=e.accent),e.name&&(this.cfg.persona.name=e.name);const a=this.getAttribute("greeting");a&&(this.cfg.persona.greeting=a);const o=this.getAttribute("context-selector");o!==null&&(this.cfg.behavior.contextSelector=o),Object.keys(t).length&&(this.cfg=F(this.cfg,{appearance:t}))}updateChrome(){const e=this.cfg.appearance;this.wrap.dataset.theme=e.theme,this.wrap.dataset.mode=e.layout==="floating"?"float":e.layout==="sidebar"?"side":"inline",this.setAttribute("data-mode",e.layout==="floating"?"float":e.layout==="sidebar"?"side":"inline"),this.wrap.dataset.pos=e.position,this.wrap.dataset.density=this.effectiveDensity(),e.accent&&/^#[0-9a-f]{3,8}$/i.test(e.accent)?this.wrap.style.setProperty("--ea-accent",e.accent):this.wrap.style.removeProperty("--ea-accent"),e.layout==="inline"&&(this.wrap.dataset.open="true"),this.nameEl.textContent=this.cfg.persona.name||"助教",this.avatarEl.textContent=this.cfg.persona.avatar?"":(this.cfg.persona.name||"助").slice(0,1),this.avatarEl.style.backgroundImage=this.cfg.persona.avatar?`url("${this.cfg.persona.avatar}")`:"",this.input.placeholder=this.cfg.persona.placeholder,this.foot.hidden=!!this.cfg.llm.apiKey,this.foot.textContent="未配置模型密钥 · 点右上角设置",this.updateStatus()}effectiveDensity(){return this.cfg.appearance.density!=="auto"?this.cfg.appearance.density:window.innerWidth>=1440?"comfortable":"compact"}chatKey(){return`${W}:${location.pathname}`}restoreChat(){try{const e=localStorage.getItem(this.chatKey());if(!e)return;const t=JSON.parse(e);if(!Array.isArray(t))return;this.messages=t.filter(a=>a&&(a.role==="user"||a.role==="assistant")&&typeof a.content=="string").map(a=>({...a,status:a.status==="error"||a.status==="streaming"?"done":a.status}))}catch{}}persist(){try{const e=this.messages.filter(t=>t.status!=="streaming").slice(-40);localStorage.setItem(this.chatKey(),JSON.stringify(e))}catch{}}async run(e){const t=new AbortController;this.controller=t,this.streamingId=e.id,this.setBusy(!0);const a=this.messages.filter(r=>r.id!==e.id&&r.status!=="error"),o=ue(this.cfg,a,de(this.cfg,document));try{await le(this.cfg,o,r=>{e.content+=r,this.schedulePaint(e.id)},t.signal),e.status="done"}catch(r){(r==null?void 0:r.name)==="AbortError"?e.status="stopped":(e.status="error",e.error=(r==null?void 0:r.message)||"出错了",e.content||(e.content=""))}finally{this.controller=null,this.streamingId=null,this.renderLog(),this.persist(),this.setBusy(!1),e.status==="done"&&this.cfg.voice.autoRead&&this.cfg.voice.mode!=="off"&&this.speakMessage(e)}}schedulePaint(e){this.rafId||(this.rafId=requestAnimationFrame(()=>{this.rafId=0,this.paint(e)}))}paint(e){const t=this.messages.find(o=>o.id===e),a=this.log.querySelector(`[data-id="${e}"] .bubble`);!t||!a||(t.status==="error"?a.innerHTML=`<p>${f(t.error||"出错了")}</p>`:!t.content&&t.status==="streaming"?a.innerHTML='<span class="cursor"></span>':a.innerHTML=V(t.content)+(t.status==="streaming"?'<span class="cursor"></span>':""),this.nearBottom&&this.scrollToBottom())}renderLog(){if(!this.messages.length){const t=this.cfg.quickPrompts.map(a=>`<button class="chip" data-quick="${f(a)}">${f(a)}</button>`).join("");this.log.innerHTML=`<div class="empty"><p>${f(this.cfg.persona.greeting)}</p><div class="chips">${t}</div></div>`,this.nearBottom=!0;return}const e=this.messages.map((t,a)=>{const o=a===this.messages.length-1,r=t.role==="assistant"&&(o||t.status==="error"),s=this.speakingId===t.id,l=t.role==="assistant"?`<div class="acts">
              <button data-act="copy" data-id="${t.id}">${v.copy}复制</button>
              <button data-act="speak" data-id="${t.id}">${s?v.stop:v.speaker}${s?"停止":"朗读"}</button>
              ${r?`<button data-act="retry" data-id="${t.id}">${v.refresh}重试</button>`:""}
            </div>`:"",c=t.status==="error"?`<p>${f(t.error||"出错了")}</p>`:V(t.content)+(t.status==="streaming"?'<span class="cursor"></span>':"");return`<div class="msg ${t.role==="user"?"user":"bot"}${t.status==="error"?" error":""}" data-id="${t.id}"><div class="bubble">${c}</div>${l}</div>`});this.log.innerHTML=e.join(""),this.nearBottom?this.scrollToBottom():this.updateJump(!0)}scrollToBottom(){this.log.scrollTop=this.log.scrollHeight,this.updateJump(!1)}updateJump(e){this.jumpBtn.hidden=!e,this.jumpBtn.dataset.show=String(e)}onScroll(){const e=this.log.scrollHeight-this.log.scrollTop-this.log.clientHeight;this.nearBottom=e<56,this.updateJump(!this.nearBottom&&this.messages.length>0)}onKeydown(e){e.key==="Enter"&&!e.shiftKey&&!e.isComposing&&(e.preventDefault(),this.send())}resizeInput(){this.input.style.height="auto",this.input.style.height=`${Math.min(132,this.input.scrollHeight)}px`}setBusy(e){this.sendBtn.innerHTML=e?v.stop:v.send,this.sendBtn.dataset.busy=String(e),this.sendBtn.title=e?"停止":"发送",this.state.dataset.busy=String(e),this.updateStatus()}updateStatus(){var a;const e=this.state.dataset.busy==="true",t=(a=this.speaker)==null?void 0:a.speaking;this.stateText.textContent=e?"正在回答":t?"朗读中":"",this.state.style.display=e||t?"inline-flex":"none"}async retry(e){const t=this.messages.findIndex(o=>o.id===e);if(t<0||this.streamingId)return;this.messages=this.messages.slice(0,t);const a={id:P(),role:"assistant",content:"",status:"streaming",at:Date.now()};this.messages.push(a),this.renderLog(),await this.run(a)}clearAll(){var e;(e=this.controller)==null||e.abort(),this.messages=[],this.streamingId=null;try{localStorage.removeItem(this.chatKey())}catch{}this.renderLog(),this.toast("对话已清空")}async speakMessage(e){if(this.speakingId===e.id&&this.speaker.speaking){this.speaker.stop(),this.speakingId=null,this.renderLog();return}this.speakingId=e.id,this.renderLog(),await this.speaker.speak(e.content),this.speakingId=null,this.renderLog()}async startRecording(){if(this.recState==="idle"){if(this.cfg.voice.mode==="off"){this.toast("语音已关闭，去设置里打开");return}if(this.speaker.stop(),this.speakingId=null,this.cfg.voice.mode==="browser"){if(!Ce()){this.toast("这个浏览器不支持语音识别，请在设置里改用火山语音");return}this.setState("recording"),this.input.placeholder="正在听…说完再点一次麦克风",this.asr.start({onInterim:t=>{this.input.value=t,this.resizeInput()},onFinal:t=>{this.input.value=t,this.resizeInput(),this.setState("idle"),this.input.placeholder=this.cfg.persona.placeholder,this.input.focus()},onError:t=>{this.toast(t),this.setState("idle"),this.input.placeholder=this.cfg.persona.placeholder}})||this.setState("idle");return}if(!this.cfg.voice.workerUrl){this.toast("先在设置里填语音服务地址"),this.settings.open();return}try{await this.recorder.start()}catch(e){this.toast(e.message);return}this.setState("recording"),this.recbar.hidden=!1,this.recTime.textContent="0.0s",window.clearInterval(this.recTimer),this.recTimer=window.setInterval(()=>{this.recTime.textContent=`${this.recorder.seconds.toFixed(1)}s`},100)}}stopRecording(){if(this.recState!=="recording")return;if(this.cfg.voice.mode==="browser"){this.asr.stop(),this.setState("idle");return}window.clearInterval(this.recTimer);const e=this.recorder.seconds,t=this.recorder.stop();if(this.recbar.hidden=!0,this.setState("idle"),e<.4||t.length<6400){this.toast("太短了，再说一次");return}this.transcribe(t)}async transcribe(e){this.setState("transcribing"),this.toast("转写中…");try{const t=await Te(this.cfg,e),a=this.input.value.trim();this.input.value=a?`${a} ${t}`:t,this.resizeInput(),this.input.focus()}catch(t){this.toast(t.message)}finally{this.setState("idle")}}cancelRecording(){window.clearInterval(this.recTimer),this.recorder.cancel(),this.asr.stop(),this.recbar.hidden=!0,this.setState("idle")}setState(e){this.recState=e,this.micBtn.dataset.recording=String(e==="recording"),this.micBtn.disabled=e==="transcribing",this.micBtn.title=e==="recording"?"停止录音":"语音输入"}paintWave(e){const t=this.wave.children,a=Math.min(1,e*6);for(let o=0;o<t.length;o++){const r=.35+Math.random()*.65;t[o].style.height=`${Math.max(12,a*r*100)}%`}}onClick(e){var r;const t=e.target.closest("[data-act],[data-quick]");if(!t)return;const a=t.dataset.quick;if(a){this.send(a);return}const o=t.dataset.id;switch(t.dataset.act){case"launcher":this.wrap.dataset.open==="true"?this.close():this.open();break;case"close":this.close();break;case"settings":this.settings.isOpen()?this.settings.close():this.settings.open();break;case"jump":this.scrollToBottom();break;case"send":this.streamingId?(r=this.controller)==null||r.abort():this.send();break;case"mic":this.recState==="recording"?this.stopRecording():this.startRecording();break;case"rec-stop":this.stopRecording();break;case"rec-cancel":this.cancelRecording();break;case"copy":{const s=this.messages.find(l=>l.id===o);s&&this.copy(s.content);break}case"speak":{const s=this.messages.find(l=>l.id===o);s&&this.speakMessage(s);break}case"retry":o&&this.retry(o);break}}async copy(e){try{await navigator.clipboard.writeText(e),this.toast("已复制")}catch{const t=document.createElement("textarea");t.value=e,t.style.position="fixed",t.style.opacity="0",document.body.append(t),t.select();try{document.execCommand("copy"),this.toast("已复制")}catch{this.toast("复制失败")}t.remove()}}toast(e){this.toastEl.textContent=e,this.toastEl.dataset.show="true",window.clearTimeout(this.toastTimer),this.toastTimer=window.setTimeout(()=>{this.toastEl.dataset.show="false"},2600)}}const R="edu-agent";customElements.get(R)||customElements.define(R,G);const L=i=>i instanceof Element?i:typeof i=="string"?document.querySelector(i):document.querySelector(R),Fe={version:"0.1.0",get:L,ask:(i,e)=>{var t,a;return(a=(t=L(e))==null?void 0:t.send(i))!=null?a:Promise.resolve()},open:i=>{var e;return(e=L(i))==null?void 0:e.open()},close:i=>{var e;return(e=L(i))==null?void 0:e.close()},configure:(i,e)=>{var t;return(t=L(e))==null?void 0:t.configure(i)}};return window.EduAgent=Fe,M.EduAgentElement=G,M.defaultConfig=T,Object.defineProperty(M,Symbol.toStringTag,{value:"Module"}),M})({});
