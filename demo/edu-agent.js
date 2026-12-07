var EduAgentKit=(function(_){"use strict";const Ee="edu-agent:config:v1",ne="edu-agent:keys:v1",Ae="edu-agent:chat:v1",Ce="doubao-seed-2-1-pro-260915",Te="https://ark.cn-beijing.volces.com/api/v3",Ie="zh_female_tianmeitaozi_mars_bigtts";function H(r){const{mode:e,workerUrl:t}=r.voice;return e==="off"||e==="browser"?"browser":e==="volc"?t.trim()?"volc":"browser":r.llm.apiKey.trim()?"ark":t.trim()?"volc":"browser"}function j(){return{llm:{baseUrl:Te,model:Ce,apiKey:"",temperature:.7,thinking:!1},voice:{mode:"auto",workerUrl:"",appId:"",apiKey:"",voiceType:Ie,autoRead:!1,speed:1},persona:{name:"助教",avatar:"",greeting:"问我这节课的任何问题。",placeholder:"输入问题，或按住麦克风说话"},behavior:{socratic:!0,gradeLevel:"初中",subject:"",courseContext:"",contextSelector:"",allowGeneral:!1},appearance:{accent:"",position:"right",theme:"warm",layout:"floating",density:"auto"},quickPrompts:[],quickCount:3}}const Le=["floating","sidebar","inline"],Fe=["warm","ink","lab"],Me=["auto","compact","comfortable"],qe=["auto","browser","volc","off"];function V(r,e,t){return typeof r=="string"&&e.includes(r)?r:t}function C(r,e){return typeof r=="string"?r:e}function Z(r,e,t,a){return typeof r=="number"&&Number.isFinite(r)?Math.min(a,Math.max(t,r)):e}function J(r,e){return typeof r=="boolean"?r:e}function q(r){return r&&typeof r=="object"&&!Array.isArray(r)?r:{}}function Q(r,e){const t=q(r),a=q(t.llm),i=q(t.voice),o=q(t.persona),n=q(t.behavior),s=q(t.appearance);return{llm:{baseUrl:C(a.baseUrl,e.llm.baseUrl).replace(/\/+$/,""),model:C(a.model,e.llm.model),apiKey:C(a.apiKey,e.llm.apiKey),temperature:Z(a.temperature,e.llm.temperature,0,2),thinking:J(a.thinking,e.llm.thinking),maxTokens:typeof a.maxTokens=="number"&&a.maxTokens>0?Math.floor(a.maxTokens):e.llm.maxTokens},voice:{mode:V(i.mode,qe,e.voice.mode),workerUrl:C(i.workerUrl,e.voice.workerUrl).replace(/\/+$/,""),appId:C(i.appId,e.voice.appId),apiKey:C(i.apiKey,e.voice.apiKey),voiceType:C(i.voiceType,e.voice.voiceType),autoRead:J(i.autoRead,e.voice.autoRead),speed:Z(i.speed,e.voice.speed,.5,2)},persona:{name:C(o.name,e.persona.name),avatar:C(o.avatar,e.persona.avatar),greeting:C(o.greeting,e.persona.greeting),placeholder:C(o.placeholder,e.persona.placeholder)},behavior:{socratic:J(n.socratic,e.behavior.socratic),gradeLevel:C(n.gradeLevel,e.behavior.gradeLevel),subject:C(n.subject,e.behavior.subject),courseContext:C(n.courseContext,e.behavior.courseContext),contextSelector:C(n.contextSelector,e.behavior.contextSelector),allowGeneral:J(n.allowGeneral,e.behavior.allowGeneral)},appearance:{accent:C(s.accent,e.appearance.accent),position:s.position==="left"?"left":"right",theme:V(s.theme,Fe,e.appearance.theme),layout:V(s.layout,Le,e.appearance.layout),density:V(s.density,Me,e.appearance.density)},quickPrompts:Array.isArray(t.quickPrompts)?t.quickPrompts.filter(c=>typeof c=="string"&&c.trim().length>0).slice(0,6):e.quickPrompts,quickCount:Math.round(Z(t.quickCount,e.quickCount,0,4))}}function P(r,e){const t=q(e),a={...r};for(const i of Object.keys(t)){const o=t[i];i==="quickPrompts"||i==="quickCount"?a[i]=o:o&&typeof o=="object"&&(a[i]={...q(r[i]),...q(o)})}return Q(a,r)}function se(){let r="/";try{r=location.pathname||"/"}catch{}return Ee+":"+r}function je(){try{const r=localStorage.getItem(se());if(!r)return null;const e=JSON.parse(r);return e&&typeof e=="object"?e:null}catch{return null}}function Ke(){try{const r=localStorage.getItem(ne);if(!r)return null;const e=JSON.parse(r);return e&&typeof e=="object"?e:null}catch{return null}}function ze(r){try{const e={llm:{...j().llm,...r.llm},voice:{...j().voice,...r.voice}};localStorage.setItem(ne,JSON.stringify(e)),localStorage.setItem(se(),JSON.stringify(r))}catch{}}function ce(r){return{...r,llm:{...r.llm,apiKey:""},voice:{...r.voice,apiKey:"",appId:""}}}const le="ark.cn-beijing.volces.com";class E extends Error{constructor(e,t){super(t),this.name="AgentError",this.code=e}}function ee(r,e){const t=e.trim().slice(0,300);return r===401?new E("auth","API Key 无效，去控制台确认没有复制错。"):r===403?new E("auth","这个 Key 没有该模型的权限，检查项目是否一致。"):r===404?new E("model","模型还没开通或 ID 写错了：去控制台的「开通管理」开通它。"):r===429?new E("rate","请求太频繁或免费额度用完了，等一会儿再试。"):r===400?new E("request",`请求被拒绝：${t||"参数不合法"}`):r>=500?new E("server","模型服务暂时不可用，稍后重试。"):new E("http",`请求失败（${r}）${t?"："+t:""}`)}function Be(r){var i,o,n;const e=r,t=(i=e==null?void 0:e.choices)==null?void 0:i[0],a=(n=(o=t==null?void 0:t.delta)==null?void 0:o.content)!=null?n:t==null?void 0:t.text;return typeof a=="string"?a:Array.isArray(a)?a.map(s=>{var c;return(c=s==null?void 0:s.text)!=null?c:""}).join(""):""}async function Ue(r,e,t,a){var k,g;if(!r.llm.apiKey)throw new E("auth","还没有填 API Key。");const i=`${r.llm.baseUrl.replace(/\/+$/,"")}/chat/completions`,o={model:r.llm.model,messages:e,stream:!0,temperature:r.llm.temperature};r.llm.maxTokens&&(o.max_tokens=r.llm.maxTokens),i.includes(le)&&(o.thinking={type:r.llm.thinking?"enabled":"disabled"});let n;try{n=await fetch(i,{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${r.llm.apiKey}`},body:JSON.stringify(o),signal:a})}catch(f){throw(f==null?void 0:f.name)==="AbortError"?f:new E("network","连不上模型服务。检查网络，或确认这个域名允许跨域调用。")}if(!n.ok){let f="";try{const v=await n.text();try{f=(g=(k=JSON.parse(v).error)==null?void 0:k.message)!=null?g:v}catch{f=v}}catch{}throw ee(n.status,f)}if(!n.body)throw new E("stream","浏览器不支持流式响应。");const s=n.body.getReader(),c=new TextDecoder;let l="",h="";const w=f=>{var x;const v=f.split(/\r?\n/).filter(y=>y.startsWith("data:")).map(y=>y.slice(5).trimStart()).join(`
`);if(!v)return!1;if(v==="[DONE]")return!0;try{const y=JSON.parse(v);if((x=y==null?void 0:y.error)!=null&&x.message)throw new E("stream",String(y.error.message));const O=Be(y);O&&(h+=O,t(O))}catch(y){if(y instanceof E)throw y}return!1};try{for(;;){const{done:f,value:v}=await s.read();if(f)break;l+=c.decode(v,{stream:!0});let x=l.indexOf(`

`);for(;x>=0;){const y=l.slice(0,x);if(l=l.slice(x+2),w(y))return h;x=l.indexOf(`

`)}}l.trim()&&w(l)}finally{s.releaseLock()}if(!h)throw new E("empty","模型没有返回内容。换个问法，或检查模型是否可用。");return h}async function Re(r){var a,i;if(!r.llm.apiKey)throw new E("auth","还没有填 API Key。");const e=`${r.llm.baseUrl.replace(/\/+$/,"")}/chat/completions`;let t;try{t=await fetch(e,{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${r.llm.apiKey}`},body:JSON.stringify({model:r.llm.model,messages:[{role:"user",content:"hi"}],max_tokens:1})})}catch{throw new E("network","连不上模型服务，检查网络或跨域设置。")}if(!t.ok){let o="";try{const n=await t.text();o=(i=(a=JSON.parse(n).error)==null?void 0:a.message)!=null?i:n}catch{}throw ee(t.status,o)}await t.arrayBuffer()}async function Oe(r,e,t){var s,c,l,h,w;if(!r.llm.apiKey)throw new E("auth","还没有填 API Key。");const a=`${r.llm.baseUrl.replace(/\/+$/,"")}/chat/completions`;let i;try{i=await fetch(a,{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${r.llm.apiKey}`},body:JSON.stringify({model:r.llm.model,messages:e,temperature:.6,max_tokens:200,stream:!1,...a.includes(le)?{thinking:{type:"disabled"}}:{}}),signal:t})}catch(k){throw(k==null?void 0:k.name)==="AbortError"?k:new E("network","连不上模型服务。")}if(!i.ok){let k="";try{const g=await i.text();k=(c=(s=JSON.parse(g).error)==null?void 0:s.message)!=null?c:g}catch{}throw ee(i.status,k)}const o=await i.json(),n=(w=(h=(l=o==null?void 0:o.choices)==null?void 0:l[0])==null?void 0:h.message)==null?void 0:w.content;if(typeof n!="string"||!n.trim())throw new E("empty","模型没有返回内容。");return n.trim()}const de=8e3;function te(r,e){var a,i;const t=r.behavior.contextSelector.trim();if(!t)return"";try{const o=e.querySelector(t);return((i=(a=o==null?void 0:o.textContent)==null?void 0:a.replace(/\s+/g," ").trim())!=null?i:"").slice(0,4e3)}catch{return""}}function Pe(r,e){const{persona:t,behavior:a}=r,i=[`你叫「${t.name}」，是这节${a.subject||""}课的助教，面对的是${a.gradeLevel}学生。`];return a.courseContext.trim()&&i.push(`【本课内容】${a.courseContext.trim().slice(0,3e3)}`),e&&i.push(`【学生正在看的页面】${e}`),i.push("","【怎么回答】",a.socratic?"- 学生提问时，先用一句话点出关键，再给一个能自己往下想的提示；不要一上来就把完整答案和全部步骤倒出来。学生追问两次以上还卡着，再给完整解法。":"- 直接讲清楚，先给结论，再给理由和步骤。","- 每次 2–5 句，短句，口语。需要分步时用 1. 2. 3.，不要用大标题。","- 用这个年龄能懂的话解释术语，配一个生活里的例子。","- 数学式子用纯文本写清楚（如 x²+2x+1=(x+1)²），不要用 LaTeX。","- 不确定的地方直说「这个我不确定」，不要编。","- 学生说「不会」时，别重复同一句话，换个角度或退一步问。"),a.allowGeneral||i.push("- 只聊本课相关的内容；学生跑题时，用一句话把话题拉回来。"),i.push("- 不评价学生本人，只针对回答内容。"),i.join(`
`)}function De(r,e,t){const a=[{role:"system",content:Pe(r,t)}],i=e.filter(o=>o.content.trim().length>0).slice(-20);for(const o of i)a.push({role:o.role,content:o.content.length>de?o.content.slice(0,de)+"…":o.content});return a}function Ne(r){const e=r.replace(/\s+/g," ").split(/(?<=[。！？!?；;\n])/).map(a=>a.trim()).filter(Boolean),t=[];for(const a of e){if(a.length<=80){t.push(a);continue}for(let i=0;i<a.length;i+=60)t.push(a.slice(i,i+60))}return t}const _e={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};function F(r){return r.replace(/[&<>"']/g,e=>_e[e])}function Y(r){return r.split(/(`[^`\n]+`)/g).map((t,a)=>{if(a%2===1)return`<code>${t.slice(1,-1)}</code>`;let i=t;return i=i.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,'<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>'),i=i.replace(/\*\*([^*\n]+)\*\*/g,"<strong>$1</strong>"),i=i.replace(/(^|[\s，。；：、])\*([^*\n]+)\*(?=$|[\s，。；：、,.!?])/g,"$1<em>$2</em>"),i}).join("")}function ae(r){return r.match(/^\s*(?:[-*+]|\d+[.)])\s+(.*)$/)}function pe(r){const e=r.replace(/\r\n?/g,`
`).split(`
`),t=[];let a=0;for(;a<e.length;){const i=e[a];if(/^\s*```/.test(i)){const c=i.replace(/^\s*```/,"").trim().slice(0,24),l=[];for(a++;a<e.length&&!/^\s*```/.test(e[a]);)l.push(e[a++]);a<e.length&&a++;const h=c&&!/^(text|txt|plain)$/i.test(c)?`<span class="md-lang">${F(c)}</span>`:"";t.push(`<pre class="md-pre">${h}<code>${F(l.join(`
`))}</code></pre>`);continue}if(/^\s*$/.test(i)){a++;continue}const o=i.match(/^\s*(#{1,4})\s+(.*)$/);if(o){t.push(`<p class="md-h">${Y(F(o[2]))}</p>`),a++;continue}if(/^\s*>\s?/.test(i)){const c=[];for(;a<e.length&&/^\s*>\s?/.test(e[a]);)c.push(e[a++].replace(/^\s*>\s?/,""));t.push(`<blockquote>${Y(F(c.join(`
`)))}</blockquote>`);continue}if(ae(i)){const c=/^\s*\d/.test(i),l=[];for(;a<e.length;){const h=ae(e[a]);if(!h||/^\s*\d/.test(e[a])!==c)break;l.push(`<li>${Y(F(h[1]))}</li>`),a++}t.push(c?`<ol>${l.join("")}</ol>`:`<ul>${l.join("")}</ul>`);continue}const s=[i];for(a++;a<e.length;){const c=e[a];if(/^\s*$/.test(c)||/^\s*```/.test(c)||/^\s*(#{1,4})\s+/.test(c)||/^\s*>\s?/.test(c)||ae(c))break;s.push(c),a++}t.push(`<p>${s.map(c=>Y(F(c))).join("<br>")}</p>`)}return t.join("")}function He(r){return r.replace(/```[\s\S]*?```/g,"（这里有一段代码，略过）").replace(/`([^`]*)`/g,"$1").replace(/\[([^\]]+)\]\([^)]+\)/g,"$1").replace(/[#>*_~]/g,"").replace(/\n{2,}/g,"。").replace(/\s+/g," ").trim()}const Ve=`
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
.thinking { color: var(--ea-muted); animation: ea-pulse 1.4s ease-in-out infinite; }
@keyframes ea-pulse { 0%, 100% { opacity: .45; } 50% { opacity: 1; } }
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
.hint { font-size: 11.5px; color: var(--ea-muted); line-height: 1.55; margin-top: 7px; }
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
.testline { display: flex; align-items: center; gap: 8px; margin-top: 4px; margin-bottom: 14px; }
.testline .result.ok svg { width: 16px; height: 16px; display: block; }
.testline .result { font-size: 12px; color: var(--ea-muted); }
.testline .result.ok { color: #2E7D57; }
.testline .result.bad { color: #C0402A; }
.testline .btn { flex: 0 0 auto; height: 30px; padding: 0 10px; font-size: 12.5px; }

/* 快捷问题：贴着对话框上沿的右侧，由模型按本课内容生成 */
.quickbar {
  display: flex; flex-wrap: wrap; gap: 6px; justify-content: flex-end;
  padding: 8px 14px 6px; flex: 0 0 auto; border-top: 1px solid transparent;
}
.quickbar[hidden] { display: none; }
.quickbar .chip { font-size: 12.5px; padding: 5px 10px; }

/* 设置里的分段控件、模型卡片、折叠块、色块 */
.seg { display: flex; gap: 6px; flex-wrap: wrap; }
.seg button {
  flex: 1 1 auto; min-width: 0; height: 34px; padding: 0 10px; border-radius: 9px;
  border: 1px solid var(--ea-line); background: var(--ea-bg); color: var(--ea-text);
  font: inherit; font-size: 12.5px; cursor: pointer;
  display: inline-flex; align-items: center; justify-content: center; gap: 6px;
}
.seg button[aria-pressed="true"] { border-color: var(--ea-accent); background: var(--ea-accent-soft); font-weight: 600; }
.seg button:disabled { opacity: .45; cursor: default; }
.seg .dots { display: inline-flex; gap: 2px; }
.seg .dots i { width: 8px; height: 8px; border-radius: 3px; }

.cards { display: grid; gap: 8px; }
.card {
  display: flex; gap: 10px; align-items: flex-start; text-align: left; padding: 10px 12px;
  border: 1px solid var(--ea-line); border-radius: 11px; background: var(--ea-bg); cursor: pointer; font: inherit;
}
.card[aria-checked="true"] { border-color: var(--ea-accent); background: var(--ea-accent-soft); }
.card b { display: block; font-size: 13px; font-weight: 620; }
.card small { display: block; color: var(--ea-muted); font-size: 11.5px; margin-top: 2px; line-height: 1.45; }
.card .tick { margin-left: auto; color: var(--ea-accent); opacity: 0; flex: 0 0 auto; }
.card[aria-checked="true"] .tick { opacity: 1; }

.fold { margin-top: 12px; border: 1px solid var(--ea-line); border-radius: 10px; padding: 0 12px; margin-bottom: 15px; }
.fold > summary { cursor: pointer; font-size: 12.5px; color: var(--ea-muted); padding: 10px 0; list-style: none; }
.fold > summary::-webkit-details-marker { display: none; }
.fold > summary::after { content: "＋"; float: right; }
.fold[open] > summary::after { content: "－"; }
.fold ol { margin: 0 0 10px; padding-left: 18px; font-size: 12.5px; line-height: 1.75; color: var(--ea-text); }
.fold p { margin: 0 0 10px; }
.fold a { color: var(--ea-accent); }
.fold .field:last-child { margin-bottom: 12px; }

.swatches { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
.swatch {
  width: 26px; height: 26px; border-radius: 8px; border: 1px solid rgba(0,0,0,.12);
  cursor: pointer; padding: 0; position: relative;
}
.swatch[aria-pressed="true"] { box-shadow: 0 0 0 2px var(--ea-bg), 0 0 0 4px var(--ea-accent); }
.swatch.custom { background: conic-gradient(from 90deg, #E0483D, #F0A020, #7FBF3F, #2FBFA8, #3A6EA5, #7A4FB5, #E0483D); }
.swatch.custom input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; border: 0; padding: 0; cursor: pointer; }

.avatar-pick {
  width: 52px; height: 52px; border-radius: 16px; flex: 0 0 auto; border: 0; padding: 0;
  background: var(--ea-bg); cursor: pointer; background-size: cover; background-position: center;
  box-shadow: 0 0 0 1px var(--ea-line); transition: box-shadow .15s;
}
.avatar-pick:hover, .avatar-pick:focus-visible { box-shadow: 0 0 0 2px var(--ea-accent); outline: none; }

.range { display: flex; align-items: center; gap: 10px; font-size: 12px; color: var(--ea-muted); }
.range input[type="range"] {
  flex: 1; -webkit-appearance: none; appearance: none; height: 4px; border-radius: 3px;
  background: var(--ea-line); outline: none; margin: 0;
}
.range input[type="range"]::-webkit-slider-thumb {
  -webkit-appearance: none; appearance: none; width: 16px; height: 16px; border-radius: 50%;
  background: var(--ea-accent); border: 2px solid var(--ea-panel); cursor: pointer;
}
.range input[type="range"]::-moz-range-thumb {
  width: 14px; height: 14px; border-radius: 50%; background: var(--ea-accent); border: 0; cursor: pointer;
}
.seg[data-disabled="true"] { opacity: .4; pointer-events: none; }

/* 自定义取色面板 */
.cpwrap { position: relative; }
.cpwrap-pop { position: absolute; top: 36px; left: 0; z-index: 30; }
.cp {
  z-index: 60; width: 212px; padding: 10px; border-radius: 12px;
  background: var(--ea-panel); border: 1px solid var(--ea-line); box-shadow: var(--ea-shadow);
}
.cp-sv {
  position: relative; height: 108px; border-radius: 8px; cursor: crosshair; touch-action: none; overflow: hidden;
}
.cp-sv::after {
  content: ""; position: absolute; inset: 0; border-radius: 8px;
  background: linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent);
}
.cp-dot {
  position: absolute; width: 12px; height: 12px; border-radius: 50%; z-index: 1;
  border: 2px solid #fff; box-shadow: 0 0 0 1px rgba(0,0,0,.4); transform: translate(-50%, -50%);
  pointer-events: none;
}
.cp-hue {
  position: relative; height: 12px; margin-top: 10px; border-radius: 6px; cursor: pointer; touch-action: none;
  background: linear-gradient(90deg, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00);
}
.cp-knob {
  position: absolute; top: 50%; width: 14px; height: 14px; border-radius: 50%;
  border: 2px solid #fff; box-shadow: 0 0 0 1px rgba(0,0,0,.35); transform: translate(-50%, -50%);
}
.cp-row { display: flex; align-items: center; gap: 6px; margin-top: 10px; font-size: 12px; color: var(--ea-muted); }
.cp-hex {
  flex: 1; height: 28px; border-radius: 7px; border: 1px solid var(--ea-line);
  background: var(--ea-bg); color: var(--ea-text); padding: 0 8px; font: inherit; font-size: 12px;
}

.picked { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: 12px; color: var(--ea-muted); }
.picked code { background: var(--ea-accent-soft); color: var(--ea-text); border-radius: 6px; padding: 2px 6px; font-size: 11.5px; }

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
`,I=(r,e="")=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" ${e}>${r}</svg>`,T={chat:I('<path d="M20 14.5a3 3 0 0 1-3 3H8l-4 3.5v-14a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3z"/>'),close:I('<path d="M6 6l12 12M18 6L6 18"/>'),gear:I('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),send:I('<path d="M12 19V5M6 11l6-6 6 6"/>'),stop:I('<rect x="7" y="7" width="10" height="10" rx="1.6" fill="currentColor" stroke="none"/>'),mic:I('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'),speaker:I('<path d="M11 5L6 9H3v6h3l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>'),copy:I('<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>'),refresh:I('<path d="M20 11a8 8 0 1 0-2.3 5.7M20 5v6h-6"/>'),check:I('<path d="M5 12.5l4.5 4.5L19 7"/>'),back:I('<path d="M15 19l-7-7 7-7"/>'),trash:I('<path d="M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13"/>'),download:I('<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>'),upload:I('<path d="M12 20V9M7 13l5-5 5 5M5 4h14"/>'),key:I('<circle cx="8" cy="14" r="4"/><path d="M11 11l9-9M17 5l2 2M19 7l2 2"/>')},he=`data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="#B4613C"/><path d="M20 8l2.9 8.1 8.1 2.9-8.1 2.9L20 31l-2.9-8.1L9 20l8.1-2.9z" fill="#FBF6EE"/></svg>')}`,Je="doubao-seed-audio-1-5-261128",Qe="doubao-seed-2-1-lite-260915";function ue(r,e){return r===401||r===403?"方舟的 Key 无效，或者没有这个语音模型的权限。":/ModelNotOpen|not open/i.test(e)?"这个语音模型还没开通：去方舟控制台「开通管理」把 Doubao-Seed-Audio-1.5 打开。":r===429?"调用太频繁了，等一下再试。":/InvalidEndpointOrModel|NotFound/i.test(e)?"语音模型不可用（可能已经下线），换一个再用。":`语音服务返回 ${r}`}async function fe(r,e,t,a){const i=await fetch(r,{method:"POST",headers:{"content-type":"application/json",authorization:`Bearer ${e}`},body:JSON.stringify(t),signal:a}),o=await i.text();if(!i.ok)throw new Error(ue(i.status,o));try{return JSON.parse(o)}catch{throw new Error("语音服务返回的不是 JSON")}}async function ge(r,e,t){var n,s,c;const a=Math.round((r.voice.speed-1)*100),i=await fe(`${r.llm.baseUrl}/contents/generations`,r.llm.apiKey,{model:Je,content:[{type:"text",text:e}],output_format:"mp3",audio_config:{speech_rate:Math.max(-50,Math.min(100,a))}},t),o=(c=(s=(n=i==null?void 0:i.content)==null?void 0:n.audios)==null?void 0:s[0])==null?void 0:c.url;if(!o)throw new Error("没有拿到音频地址");return o}function Ye(r,e=16e3){const t=r.length*2,a=new ArrayBuffer(44+t),i=new DataView(a),o=(n,s)=>{for(let c=0;c<s.length;c+=1)i.setUint8(n+c,s.charCodeAt(c))};return o(0,"RIFF"),i.setUint32(4,36+t,!0),o(8,"WAVE"),o(12,"fmt "),i.setUint32(16,16,!0),i.setUint16(20,1,!0),i.setUint16(22,1,!0),i.setUint32(24,e,!0),i.setUint32(28,e*2,!0),i.setUint16(32,2,!0),i.setUint16(34,16,!0),o(36,"data"),i.setUint32(40,t,!0),new Int16Array(a,44).set(r),new Blob([a],{type:"audio/wav"})}async function Ge(r,e,t){const a=new FormData;a.append("purpose","user_data"),a.append("file",Ye(e),"speech.wav");const i=await fetch(`${r.llm.baseUrl}/files`,{method:"POST",headers:{authorization:`Bearer ${r.llm.apiKey}`},body:a,signal:t}),o=await i.text();if(!i.ok)throw new Error(ue(i.status,o));let n="";try{n=JSON.parse(o).id||""}catch{}if(!n)throw new Error("录音上传失败");const s=await fe(`${r.llm.baseUrl}/responses`,r.llm.apiKey,{model:Qe,input:[{role:"user",content:[{type:"input_audio",file_id:n},{type:"input_text",text:"把这段录音转成文字，只输出转写结果，不要解释。"}]}]},t),c=Xe(s);if(!c)throw new Error("没听出内容，再说一次");return c.trim()}function Xe(r){const e=Array.isArray(r==null?void 0:r.output)?r.output:[];for(const t of e){if((t==null?void 0:t.type)!=="message")continue;const i=(Array.isArray(t.content)?t.content:[]).filter(o=>(o==null?void 0:o.type)==="output_text"&&typeof o.text=="string").map(o=>o.text).join("");if(i)return i}return typeof(r==null?void 0:r.output_text)=="string"?r.output_text:""}const me=r=>new Promise(e=>setTimeout(e,r));class We{constructor(e){this.cancelled=!1,this.state="idle",this.audio=null,this.urls=new Set,this.voicePick=null,this.waitVoices=null,this.interrupted=!1,this.abort=null,this.runId=0,this.getCfg=e}get speaking(){return this.state==="speaking"}stop(){var e;this.cancelled=!0,this.runId+=1,this.interrupted=this.state==="speaking";try{(e=window.speechSynthesis)==null||e.cancel()}catch{}if(this.audio)try{this.audio.pause(),this.audio.removeAttribute("src")}catch{}this.audio=null,this.releaseUrls(),this.setState("idle")}async speak(e){var n,s,c;this.stop(),this.cancelled=!1;const t=this.getCfg();if(t.voice.mode==="off")return;if(t.voice.mode==="volc"&&!t.voice.workerUrl){(n=this.onerror)==null||n.call(this,"还没填语音服务地址：设置里填一下，或换成浏览器自带");return}const a=He(e);if(!a)return;const i=Ne(a);if(!i.length)return;const o=++this.runId;this.setState("speaking"),(s=this.abort)==null||s.abort(),this.abort=new AbortController;try{const l=H(t);l==="ark"?await this.speakArk(t,i,o):l==="volc"?await this.speakVolc(t,i,o):await this.speakBrowser(i,t.voice.speed,o)}catch(l){this.cancelled||(c=this.onerror)==null||c.call(this,l.message||"朗读失败")}finally{this.audio=null,this.abort=null,this.releaseUrls(),this.setState("idle")}}setState(e){var t;this.state!==e&&(this.state=e,(t=this.onstate)==null||t.call(this,e))}releaseUrls(){for(const e of this.urls)URL.revokeObjectURL(e);this.urls.clear()}pickVoice(){var t,a,i,o;if(this.voicePick)return this.voicePick;const e=(a=(t=window.speechSynthesis)==null?void 0:t.getVoices())!=null?a:[];return this.voicePick=(o=(i=e.find(n=>/^zh[-_]CN/i.test(n.lang)&&/female|女|xiaoxiao|ting|hui/i.test(n.name)))!=null?i:e.find(n=>/^zh/i.test(n.lang)))!=null?o:null,this.voicePick}voicesReady(){var e;return(e=window.speechSynthesis)!=null&&e.getVoices().length?Promise.resolve():this.waitVoices?this.waitVoices:(this.waitVoices=new Promise(t=>{const a=window.speechSynthesis;if(!a){t();return}let i=!1;const o=()=>{i||(i=!0,a.removeEventListener("voiceschanged",o),t())};a.addEventListener("voiceschanged",o),setTimeout(o,1200)}).then(()=>{this.waitVoices=null}),this.waitVoices)}utterChunk(e,t,a,i=!1){return new Promise((o,n)=>{const s=window.speechSynthesis;if(!s){n(new Error("这个浏览器不支持语音朗读。"));return}const c=new SpeechSynthesisUtterance(e);c.lang="zh-CN",c.rate=Math.min(2,Math.max(.5,t));const l=this.pickVoice();l&&(c.voice=l);let h=!1,w=!1;const k=[],g=()=>{for(const x of k)window.clearTimeout(x)},f=x=>{h||(h=!0,g(),x?n(x):o())},v=window.setTimeout(()=>{if(!(h||w)){try{s.cancel()}catch{}if(!i){this.utterChunk(e,t,a,!0).then(o,n),h=!0,g();return}f(new Error("这台电脑的朗读引擎没有出声：先在系统里装中文语音包，或改用火山语音。"))}},1200);k.push(v),k.push(window.setTimeout(()=>{try{s.cancel()}catch{}f()},Math.max(5e3,e.length*420))),c.onstart=()=>{w=!0},c.onend=()=>f(),c.onerror=x=>{const y=x.error||"synthesis-failed";if(y==="interrupted"||y==="canceled"||this.cancelled||a!==this.runId){f();return}if(!i){this.utterChunk(e,t,a,!0).then(o,n),h=!0,g();return}f(y==="not-allowed"?new Error("浏览器拦截了自动朗读，先在页面上点一下，再点喇叭。"):new Error("朗读没有出声：换一个音色，或改用火山语音。"))};try{s.speak(c)}catch(x){f(x)}})}async speakBrowser(e,t,a){if(!window.speechSynthesis)throw new Error("这个浏览器不支持语音朗读。");if(await this.voicesReady(),this.interrupted){await me(80);try{window.speechSynthesis.resume()}catch{}this.interrupted=!1}if(!window.speechSynthesis.getVoices().length)throw new Error("这台电脑没有找到语音朗读引擎，先在系统里安装中文语音包。");for(const i of e){if(this.cancelled||a!==this.runId||(await this.utterChunk(i,t,a),this.cancelled||a!==this.runId))return;await me(60)}}async fetchTts(e,t){const a={"Content-Type":"application/json"};e.voice.apiKey&&(a["x-tt-voice-key"]=e.voice.apiKey),e.voice.appId&&(a["x-tt-appid"]=e.voice.appId);const i=await fetch(`${e.voice.workerUrl.replace(/\/+$/,"")}/tts`,{method:"POST",headers:a,body:JSON.stringify({text:t,voiceType:e.voice.voiceType,speed:e.voice.speed,appid:e.voice.appId||void 0})});if(!i.ok){const s=await i.json().catch(()=>({}));throw new Error(s.error||`朗读服务返回 ${i.status}`)}const o=await i.blob(),n=URL.createObjectURL(o);return this.urls.add(n),n}async playUrl(e){const t=new Audio(e);this.audio=t,await new Promise(a=>{t.onended=()=>a(),t.onerror=()=>a(),t.play().catch(()=>a())}),this.audio===t&&(this.audio=null)}async speakArk(e,t,a){var n;const i=(n=this.abort)==null?void 0:n.signal;let o=null;for(let s=0;s<t.length;s++){if(this.cancelled||a!==this.runId)return;const c=o!=null?o:ge(e,t[s],i);o=s+1<t.length?ge(e,t[s+1],i):null,o==null||o.catch(()=>{});const l=await c;if(this.cancelled||a!==this.runId)return;await this.playUrl(l)}}async speakVolc(e,t,a){let i=null;for(let o=0;o<t.length;o++){if(this.cancelled||a!==this.runId)return;const n=i!=null?i:this.fetchTts(e,t[o]);i=o+1<t.length?this.fetchTts(e,t[o+1]):null,i==null||i.catch(()=>{});const s=await n;if(this.cancelled||a!==this.runId)return;await this.playUrl(s),URL.revokeObjectURL(s),this.urls.delete(s)}}}async function Ze(r){const e=r.replace(/\/+$/,"");if(!e)throw new Error("还没有填语音服务地址。");let t;try{t=await fetch(`${e}/health`)}catch{throw new Error("连不上这个地址，确认 Worker 已部署且域名没写错。")}if(!t.ok)throw new Error(`服务返回 ${t.status}`);return await t.json()}function et(r){const e=r.ownerDocument;if(r.id)return`#${CSS.escape(r.id)}`;const t=[];let a=r;for(;a&&a.nodeType===1&&a!==e.body&&t.length<4;){let i=a.tagName.toLowerCase();const o=[...a.classList].filter(c=>!/^ea-/.test(c)).slice(0,2);o.length&&(i+=`.${o.map(c=>CSS.escape(c)).join(".")}`);const n=a.parentElement;if(n){const c=[...n.children].filter(l=>l.tagName===a.tagName);c.length>1&&(i+=`:nth-of-type(${c.indexOf(a)+1})`)}t.unshift(i);const s=t.join(" > ");try{if(e.querySelectorAll(s).length===1)return s}catch{}a=n}return t.join(" > ")||"body"}function be(r){var i;const e=(r.textContent||"").replace(/\s+/g," ").trim(),t=r.tagName.toLowerCase(),a=(((i=r.querySelector("h1,h2,h3"))==null?void 0:i.textContent)||e).replace(/\s+/g," ").trim();return`${a.slice(0,18)||t}${a.length>18?"…":""}`}function tt(){return new Promise(r=>{const e=document.createElement("div");e.setAttribute("data-ea-picker",""),Object.assign(e.style,{position:"fixed",zIndex:"2147483600",pointerEvents:"none",border:"2px solid #C96F4A",borderRadius:"6px",background:"rgba(201,111,74,.10)",transition:"all .06s linear",display:"none"});const t=document.createElement("div");Object.assign(t.style,{position:"fixed",zIndex:"2147483601",pointerEvents:"none",padding:"3px 8px",borderRadius:"999px",background:"#2B211C",color:"#fff",fontSize:"12px",fontFamily:"system-ui, sans-serif",lineHeight:"1.4",whiteSpace:"nowrap",display:"none"});const a=()=>{window.removeEventListener("pointermove",n,!0),window.removeEventListener("click",s,!0),window.removeEventListener("keydown",c,!0),e.remove(),t.remove()},i=l=>{a(),r(l)},o=l=>{if(!l){e.style.display="none",t.style.display="none";return}const h=l.getBoundingClientRect();Object.assign(e.style,{display:"block",left:`${h.left-2}px`,top:`${h.top-2}px`,width:`${h.width+4}px`,height:`${h.height+4}px`}),t.textContent=`<${l.tagName.toLowerCase()}> ${be(l)}`;const w=h.top>44;Object.assign(t.style,{display:"block",left:`${Math.max(6,h.left)}px`,top:`${w?h.top-30:h.bottom+6}px`})};function n(l){const h=document.elementFromPoint(l.clientX,l.clientY);!h||!h.tagName||h.hasAttribute("data-ea-picker")||h.closest("edu-agent")||o(h)}function s(l){const h=document.elementFromPoint(l.clientX,l.clientY);if(l.preventDefault(),l.stopPropagation(),!h||h.closest("edu-agent")||h.hasAttribute("data-ea-picker")||h===document.body){i(null);return}i({selector:et(h),label:be(h)})}function c(l){l.key==="Escape"&&(l.preventDefault(),i(null))}document.body.append(e,t),window.addEventListener("pointermove",n,!0),window.addEventListener("click",s,!0),window.addEventListener("keydown",c,!0)})}const K=(r,e,t)=>Math.min(t,Math.max(e,r));function ie(r){const e=r.trim().replace(/^#/,"");return/^[0-9a-f]{3}$/i.test(e)?`#${e.split("").map(t=>t+t).join("")}`.toLowerCase():/^[0-9a-f]{6}$/i.test(e)?`#${e.toLowerCase()}`:null}function at(r){var t;const e=(t=ie(r))!=null?t:"#000000";return[parseInt(e.slice(1,3),16),parseInt(e.slice(3,5),16),parseInt(e.slice(5,7),16)]}const it=(r,e,t)=>`#${[r,e,t].map(a=>Math.round(K(a,0,255)).toString(16).padStart(2,"0")).join("")}`;function xe(r){const[e,t,a]=at(r),i=e/255,o=t/255,n=a/255,s=Math.max(i,o,n),c=Math.min(i,o,n),l=s-c;let h=0;return l&&(s===i?h=(o-n)/l%6:s===o?h=(n-i)/l+2:h=(i-o)/l+4,h=(h*60+360)%360),{h,s:s?l/s:0,v:s}}function rt({h:r,s:e,v:t}){const a=t*e,i=a*(1-Math.abs(r/60%2-1)),o=t-a,n=[[a,i,0],[i,a,0],[0,a,i],[0,i,a],[i,0,a],[a,0,i]],[s,c,l]=n[Math.floor(r%360/60)];return it((s+o)*255,(c+o)*255,(l+o)*255)}function ot(r){const e=document.createElement("div");e.className="cp",e.innerHTML=`
    <div class="cp-sv" tabindex="0" role="slider" aria-label="明暗与浓淡" aria-valuemin="0" aria-valuemax="100">
      <i class="cp-dot"></i>
    </div>
    <div class="cp-hue" tabindex="0" role="slider" aria-label="色相" aria-valuemin="0" aria-valuemax="359">
      <i class="cp-knob"></i>
    </div>
    <label class="cp-row"><span>#</span><input class="cp-hex" maxlength="7" spellcheck="false" autocomplete="off" aria-label="十六进制颜色"></label>
  `;const t=e.querySelector(".cp-sv"),a=e.querySelector(".cp-dot"),i=e.querySelector(".cp-hue"),o=e.querySelector(".cp-knob"),n=e.querySelector(".cp-hex");let s={h:16,s:.6,v:.8},c=!1;function l(g=!1){const f=rt(s);t.style.background=`hsl(${s.h} 100% 50%)`,a.style.left=`${s.s*100}%`,a.style.top=`${(1-s.v)*100}%`,a.style.background=f,o.style.left=`${s.h/360*100}%`,o.style.background=`hsl(${s.h} 100% 50%)`,t.setAttribute("aria-valuetext",`明度 ${Math.round(s.v*100)}，饱和 ${Math.round(s.s*100)}`),i.setAttribute("aria-valuenow",String(Math.round(s.h))),c||(n.value=f.slice(1)),r(f,g)}function h(g,f,v){const x=f.getBoundingClientRect();v?s.h=K((g.clientX-x.left)/x.width*360,0,359.9):(s.s=K((g.clientX-x.left)/x.width,0,1),s.v=K(1-(g.clientY-x.top)/x.height,0,1))}function w(g,f){g.addEventListener("pointerdown",v=>{v.preventDefault(),g.setPointerCapture(v.pointerId),h(v,g,f),l();const x=O=>{h(O,g,f),l()},y=()=>{g.removeEventListener("pointermove",x),g.removeEventListener("pointerup",y),g.removeEventListener("pointercancel",y),l(!0)};g.addEventListener("pointermove",x),g.addEventListener("pointerup",y),g.addEventListener("pointercancel",y)})}w(t,!1),w(i,!0);const k=g=>f=>{const v=f.shiftKey?8:2;if(g){(f.key==="ArrowLeft"||f.key==="ArrowRight")&&(f.preventDefault(),s.h=(s.h+(f.key==="ArrowRight"?v:-v)+360)%360,l());return}if(f.key==="ArrowLeft")s.s=K(s.s-v/100,0,1);else if(f.key==="ArrowRight")s.s=K(s.s+v/100,0,1);else if(f.key==="ArrowUp")s.v=K(s.v+v/100,0,1);else if(f.key==="ArrowDown")s.v=K(s.v-v/100,0,1);else return;f.preventDefault(),l()};return t.addEventListener("keydown",k(!1)),i.addEventListener("keydown",k(!0)),n.addEventListener("input",()=>{c=!0}),n.addEventListener("change",()=>{c=!1;const g=ie(n.value);g&&(s=xe(g)),l(!0)}),{el:e,setValue(g){s=xe(g),l(!1)}}}const ve=[{id:"doubao-seed-2-1-pro-260915",name:"深度版",desc:"复杂题、长解释，回答最细"},{id:"doubao-seed-2-1-lite-260915",name:"均衡版",desc:"日常答疑够用，速度与质量平衡"},{id:"doubao-seed-2-1-turbo-260628",name:"极速版",desc:"最快最省，适合全班轮流提问"}],nt=[{id:"warm",name:"米黄",colors:["#FBF7EF","#C96F4A"]},{id:"ink",name:"宣纸墨绿",colors:["#F5F1E6","#2F6B4F"]},{id:"lab",name:"深蓝青",colors:["#101A2B","#4CC9F0"]}],st=[{id:"floating",name:"悬浮球"},{id:"sidebar",name:"右侧栏"},{id:"inline",name:"嵌在页面里"}],ct=[{id:"auto",name:"自动"},{id:"compact",name:"紧凑"},{id:"comfortable",name:"投屏"}],lt=[{id:"right",name:"右下"},{id:"left",name:"左下"}],dt=["#C96F4A","#2F6B4F","#3A6EA5","#7A4FB5","#B23A48","#D08A2A","#2B2B2B","#4CC9F0"],pt=["小学","初中","高中","大学"],ht=["语文","数学","英语","物理","化学","生物","历史","地理","政治","科学","信息技术","音乐","美术"],ye=r=>JSON.parse(JSON.stringify(r)),M=F,U=(r,e,t="")=>`<div class="field"><label>${r}</label>${e}${t?`<div class="hint">${t}</div>`:""}</div>`,R=(r,e,t="",a="text")=>`<input name="${r}" type="${a}" value="${M(e)}" placeholder="${M(t)}" spellcheck="false" autocomplete="off">`,G=(r,e,t,a)=>`<div class="switch"><span>${e}${t?`<small>${t}</small>`:""}</span><button class="toggle" data-toggle="${r}" aria-checked="${a}" role="switch"></button></div>`,D=(r,e,t,a="")=>`<div class="seg" data-seg="${r}" ${a}>${e.map(i=>{const o=i.colors&&i.colors.length===2?`<span class="dots"><i style="background:${i.colors[0]};box-shadow:inset 0 0 0 1px rgba(0,0,0,.12)"></i><i style="background:${i.colors[1]}"></i></span>`:"";return`<button type="button" data-seg-val="${i.id}" aria-pressed="${t===i.id}">${o}${i.name}</button>`}).join("")}</div>`,we=(r,e,t,a,i,o,n)=>`<div class="range"><span>${o}</span><input name="${r}" type="range" min="${t}" max="${a}" step="${i}" value="${e}"><span>${n}</span></div>`;function ut(r){const{sheet:e}=r;let t="model",a=j(),i=null,o=null;function n(){const d=$=>e.querySelector(`[name="${$}"]`),p=($,L)=>{const S=d($);return S&&"value"in S?S.value:L},u=($,L)=>{const S=Number(p($,""));return Number.isFinite(S)&&p($,"")!==""?S:L},b=($,L)=>{const S=e.querySelector(`[data-toggle="${$}"]`);return S?S.getAttribute("aria-checked")==="true":L},m=a;a=Q({llm:{apiKey:p("llm.apiKey",m.llm.apiKey),model:p("llm.model",m.llm.model),baseUrl:p("llm.baseUrl",m.llm.baseUrl),temperature:u("llm.temperature",m.llm.temperature),thinking:b("llm.thinking",m.llm.thinking)},voice:{mode:p("voice.mode",m.voice.mode),workerUrl:p("voice.workerUrl",m.voice.workerUrl),apiKey:p("voice.apiKey",m.voice.apiKey),appId:p("voice.appId",m.voice.appId),voiceType:p("voice.voiceType",m.voice.voiceType),speed:u("voice.speed",m.voice.speed),autoRead:b("voice.autoRead",m.voice.autoRead)},persona:{name:p("persona.name",m.persona.name),avatar:m.persona.avatar,greeting:p("persona.greeting",m.persona.greeting)},behavior:{gradeLevel:p("behavior.gradeLevel",m.behavior.gradeLevel),subject:p("behavior.subject",m.behavior.subject),courseContext:p("behavior.courseContext",m.behavior.courseContext),contextSelector:p("behavior.contextSelector",m.behavior.contextSelector),socratic:b("behavior.socratic",m.behavior.socratic),allowGeneral:b("behavior.allowGeneral",m.behavior.allowGeneral)},appearance:{theme:m.appearance.theme,layout:m.appearance.layout,density:m.appearance.density,position:m.appearance.position,accent:m.appearance.accent},quickPrompts:m.quickPrompts,quickCount:u("quickCount",m.quickCount)},m)}function s(){return`<div class="tabs" role="tablist">${[["model","模型"],["voice","语音"],["persona","角色"],["look","外观"]].map(([p,u])=>`<button class="tab" role="tab" data-tab="${p}" aria-selected="${t===p}">${u}</button>`).join("")}</div>`}function c(){const d=a,p=ve.map(u=>{const b=d.llm.model===u.id;return`<button type="button" class="card" role="radio" data-model="${u.id}" aria-checked="${b}">
        <span><b>${u.name}</b><small>${u.desc}</small></span>
        <span class="tick">${T.check}</span>
      </button>`}).join("");return`<section data-panel="model" ${t==="model"?"":"hidden"}>
      ${U("API Key",R("llm.apiKey",d.llm.apiKey,"粘贴火山方舟的 API Key","password"))}
      <details class="fold">
        <summary>还没有 Key？三步拿到</summary>
        <ol>
          <li>手机号登录 <a href="https://www.volcengine.com/" target="_blank" rel="noreferrer">火山引擎</a>，先在右上角「认证享权益」完成实名认证——不认证开不了模型。</li>
          <li>进 <a href="https://console.volcengine.com/ark" target="_blank" rel="noreferrer">火山方舟控制台</a>，左侧「API Key 管理」→「创建 API Key」，复制那串字符（一个账号最多 50 个）。</li>
          <li>左侧「开通管理」里开通要用的豆包模型（新账号有免费额度），回到这里粘贴。</li>
        </ol>
        <p class="hint">Key 属于当前项目，换项目要重新建；只存在这台电脑的浏览器里，同域名下的其它课件不用再填。</p>
      </details>
      <div class="field">
        <label>用哪个模型</label>
        <div class="cards" role="radiogroup">${p}</div>
      </div>
      <details class="fold">
        <summary>高级设置</summary>
        <div class="field">
          <label>模型 ID</label>
          <input name="llm.model" value="${M(d.llm.model)}" list="ea-models" spellcheck="false" autocomplete="off">
          <datalist id="ea-models">${ve.map(u=>`<option value="${u.id}">${u.name}</option>`).join("")}</datalist>
          <div class="hint">控制台里模型名称右边那串，形如 doubao-seed-…</div>
        </div>
        ${U("接口地址",R("llm.baseUrl",d.llm.baseUrl,"https://ark.cn-beijing.volces.com/api/v3"))}
        <div class="field">
          <label>回答风格</label>
          ${we("llm.temperature",d.llm.temperature,0,1,.1,"稳妥","发散")}
          <div class="hint">偏左更稳、更像标准答案；偏右更活泼。教学答疑建议偏左。</div>
        </div>
        ${G("llm.thinking","先想再答","回答前先推理一遍，复杂题更稳，但要多等十几秒",d.llm.thinking)}
      </details>
      <div class="testline"><button class="btn" data-test="llm">测试连接</button><span class="result"></span></div>
    </section>`}function l(){const d=a,p=d.voice.mode,u=!!d.voice.workerUrl.trim(),b={auto:u?"用方舟的语音模型（和文字对话同一个 Key）；服务不通时退回火山 Worker。":"用方舟的语音模型，和文字对话同一个 Key，不用另配服务；没填 Key 时先用浏览器自带。",volc:"走自建的 Worker，用豆包语音 3.0 的音色和流式识别；要先部署 server/worker。",browser:"用浏览器自带的识别与朗读，音色取决于这台电脑装的中文语音包。",off:"语音输入与朗读都已关闭，只保留文字对话。"},m=`<details class="fold"${p==="volc"&&!u?" open":""}>
      <summary>火山语音服务（可选）</summary>
      ${U("服务地址",R("voice.workerUrl",d.voice.workerUrl,"https://xxx.workers.dev"),"只有选了「火山语音」才需要。做这个网页的人部署一次 server/worker，把地址填在这里，学生和任课老师都不用管。")}
      ${U("语音 Key",R("voice.apiKey",d.voice.apiKey,"豆包语音的 API Key","password"))}
      ${U("AppID",R("voice.appId",d.voice.appId,"旧版控制台的 appid，可留空"))}
      ${U("音色",R("voice.voiceType",d.voice.voiceType,"zh_female_tianmeitaozi_mars_bigtts"))}
      <div class="testline"><button class="btn" data-test="voice">测试连接</button><span class="result"></span></div>
    </details>`;return`<section data-panel="voice" ${t==="voice"?"":"hidden"}>
      <div class="field"><label>语音方式</label>${D("voice.mode",[{id:"auto",name:"自动"},{id:"volc",name:"火山语音"},{id:"browser",name:"浏览器自带"},{id:"off",name:"关闭"}],p)}
        <div class="hint">${b[p]||b.auto}</div>
      </div>
      ${m}
      <div class="testline" style="margin-top:14px"><button class="btn" data-act="speak-test">试听一句</button><span class="result">听一听这台电脑读得清不清楚</span></div>
      ${G("voice.autoRead","自动朗读回复","回答完就念出来，教室里不用盯屏幕",d.voice.autoRead)}
      <div class="field" style="margin-top:12px">
        <label>语速</label>
        ${we("voice.speed",d.voice.speed,.5,2,.1,"慢","快")}
      </div>
    </section>`}function h(){const d=a,p=!!d.persona.avatar;return`<section data-panel="persona" ${t==="persona"?"":"hidden"}>
      <div class="field">
        <label>头像</label>
        <button type="button" class="avatar-pick" data-act="avatar" data-img="${p}"
          style="background-image:url(&quot;${M(p?d.persona.avatar:he)}&quot;)"
          aria-label="更换头像"></button>
      </div>
      ${U("名字",R("persona.name",d.persona.name,"小语老师"))}
      <div class="field">
        <label>开场白</label>
        <textarea name="persona.greeting" rows="4" placeholder="第一句话说什么">${M(d.persona.greeting)}</textarea>
      </div>
      <div class="field">
        <label>学段与学科</label>
        <div class="row">
          <input name="behavior.gradeLevel" value="${M(d.behavior.gradeLevel)}" list="ea-grades" placeholder="学段" spellcheck="false">
          <input name="behavior.subject" value="${M(d.behavior.subject)}" list="ea-subjects" placeholder="学科" spellcheck="false">
        </div>
        <datalist id="ea-grades">${pt.map(u=>`<option value="${u}">`).join("")}</datalist>
        <datalist id="ea-subjects">${ht.map(u=>`<option value="${u}">`).join("")}</datalist>
      </div>
      <div class="field">
        <label>本课要点</label>
        <textarea name="behavior.courseContext" placeholder="贴课文、知识点或这一课要讲清的内容，助教会照着讲">${M(d.behavior.courseContext)}</textarea>
      </div>
      <div class="field">
        <label>读页面上的哪一块</label>
        <div class="picked">
          <button class="btn" data-act="pick">在页面上点选</button>
          <input name="behavior.contextSelector" value="${M(d.behavior.contextSelector)}" placeholder="不限（读整页）" spellcheck="false" style="flex:1;min-width:0">
        </div>
        <div class="hint">点一下按钮，再在页面上点你想让我读的那块。</div>
      </div>
      ${G("behavior.socratic","苏格拉底式","先给提示，不直接报答案",d.behavior.socratic)}
      ${G("behavior.allowGeneral","允许聊课外话题","关掉后跑题会被拉回本课",d.behavior.allowGeneral)}
    </section>`}function w(){const d=a,p=dt.map(u=>`<button type="button" class="swatch" data-swatch="${u}" aria-pressed="${d.appearance.accent.toLowerCase()===u.toLowerCase()}" style="background:${u}" aria-label="主色 ${u}"></button>`).join("");return`<section data-panel="look" ${t==="look"?"":"hidden"}>
      <div class="field"><label>主题</label>${D("appearance.theme",nt,d.appearance.theme)}</div>
      <div class="field"><label>怎么出现</label>${D("appearance.layout",st,d.appearance.layout)}</div>
      <div class="field"><label>大小</label>${D("appearance.density",ct,d.appearance.density)}</div>
      <div class="field"><label>位置</label>${D("appearance.position",lt,d.appearance.position,d.appearance.layout==="inline"?'data-disabled="true"':"")}</div>
      <div class="field">
        <label>主色</label>
        <div class="cpwrap">
          <div class="swatches">
            ${p}
            <button type="button" class="swatch custom" data-act="pickcolor" aria-label="自定义主色" style="${d.appearance.accent?`background:${M(d.appearance.accent)}`:""}"></button>
          </div>
        </div>
        <div class="hint">点亮一个色块就换主色；彩色圈可以自己调，改完点旁边关闭。</div>
      </div>
      <div class="field">
        <label>快捷问题</label>
        <select name="quickCount">
          ${[0,1,2,3,4].map(u=>`<option value="${u}" ${d.quickCount===u?"selected":""}>${u?`${u} 条`:"不显示"}</option>`).join("")}
        </select>
        <div class="hint">显示在对话框上沿的右侧，内容由模型按本课内容自动拟。</div>
      </div>
      <div class="switch"><span>清空这一页的对话<small>只删本机记录</small></span><button class="btn ghost" data-act="clear">清空</button></div>
    </section>`}function k(){return`
      <div class="sheet-head">
        <button class="icon" data-act="close" aria-label="返回">${T.back}</button>
        <b>设置</b>
        <span style="flex:1"></span>
        <button class="icon" data-act="export" title="导出配置">${T.download}</button>
        <button class="icon" data-act="import" title="导入配置">${T.upload}</button>
      </div>
      ${s()}
      <div class="sheet-body">
        ${c()}
        ${l()}
        ${h()}
        ${w()}
      </div>
      <div class="sheet-foot">
        <button class="btn ghost" data-act="reset">恢复默认</button>
        <button class="btn primary" data-act="save">保存</button>
      </div>
      <input type="file" accept="application/json,.json" hidden data-act="file">
      <input type="file" accept="image/*" hidden data-act="avatar-file">
    `}function g(){X(),e.innerHTML=k()}function f(){r.onPreview(a)}function v(d,p){const[u,b]=d.split(".");a[u][b]=p,a=Q(a,a),g(),f()}function x(){const d=ce(a),p=new Blob([JSON.stringify(d,null,2)],{type:"application/json"}),u=URL.createObjectURL(p),b=document.createElement("a");b.href=u,b.download="edu-agent-config.json",b.click(),setTimeout(()=>URL.revokeObjectURL(u),1e3),r.onToast("已导出（不含密钥）")}function y(){const d=e.querySelector('[data-act="file"]');d&&(d.value="",d.click(),d.onchange=async()=>{var u;const p=(u=d.files)==null?void 0:u[0];if(p)try{const b=JSON.parse(await p.text());a=Q(b,a),g(),f(),r.onToast("配置已读入，点保存生效")}catch{r.onToast("这个文件不是有效的配置")}})}async function O(d){const p=URL.createObjectURL(d);try{const u=await new Promise((A,B)=>{const W=new Image;W.onload=()=>A(W),W.onerror=()=>B(new Error("这张图片读不出来")),W.src=p}),b=128,m=document.createElement("canvas");m.width=b,m.height=b;const $=m.getContext("2d");if(!$)throw new Error("这个浏览器不支持图片处理");const L=Math.max(b/u.width,b/u.height),S=u.width*L,z=u.height*L;return $.drawImage(u,(b-S)/2,(b-z)/2,S,z),m.toDataURL("image/webp",.85)}finally{URL.revokeObjectURL(p)}}e.addEventListener("keydown",d=>{d.key==="Escape"&&e.querySelector(".cp")&&(d.stopPropagation(),X())});function $t(){const d=e.querySelector('[data-act="avatar-file"]');d&&(d.value="",d.click(),d.onchange=async()=>{var u;const p=(u=d.files)==null?void 0:u[0];if(p)try{a.persona.avatar=await O(p),g(),f()}catch(b){r.onToast(b.message)}})}async function St(d){var m;const p=(m=e.querySelector(`[data-test="${d}"]`))==null?void 0:m.parentElement,u=p==null?void 0:p.querySelector(".result"),b=p==null?void 0:p.querySelector("button");if(!(!u||!b)){n(),u.className="result",u.textContent="检查中…",b.disabled=!0;try{if(d==="llm")await Re(a),u.classList.add("ok"),u.innerHTML=T.check;else{const $=await Ze(a.voice.workerUrl);u.classList.add("ok"),u.textContent=$.voice?"服务在线":"在线，但语音未配置"}}catch($){u.classList.add("bad"),u.textContent=$.message}finally{b.disabled=!1}}}e.addEventListener("input",d=>{const p=d.target;p.closest("[data-cp]")||(n(),(t==="persona"||t==="look"||p.matches('[name^="llm."]'))&&f())}),e.addEventListener("change",()=>{n(),f()}),e.addEventListener("click",d=>{var z;const p=d.target.closest("[data-act],[data-tab],[data-test],[data-toggle],[data-seg-val],[data-model],[data-swatch]");if(!p)return;const u=p.dataset.tab;if(u){n(),t=u,g();return}if(p.dataset.toggle){const A=p.getAttribute("aria-checked")!=="true";p.setAttribute("aria-checked",String(A)),n(),f();return}const m=p.dataset.segVal;if(m){const A=(z=p.parentElement)==null?void 0:z.dataset.seg;if(!A||A==="appearance.position"&&a.appearance.layout==="inline")return;v(A,m);return}const $=p.dataset.model;if($){n(),a.llm.model=$,g(),f();return}const L=p.dataset.swatch;if(L){a.appearance.accent=L,n(),g(),f();return}const S=p.dataset.test;if(S==="llm"||S==="voice"){St(S);return}switch(p.dataset.act){case"close":Se();break;case"save":{X(),n(),r.onSave(a),e.hidden=!0,r.onToast("已保存");break}case"reset":{const A=j(),B={...a.llm,...a.voice};a={...A,llm:{...A.llm,apiKey:B.apiKey},voice:{...A.voice,apiKey:B.apiKey,appId:B.appId},persona:{...A.persona,avatar:a.persona.avatar}},g(),f(),r.onToast("已恢复默认，点保存生效");break}case"clear":r.onClearChat(),r.onToast("对话已清空");break;case"export":x();break;case"import":y();break;case"avatar":$t();break;case"speak-test":r.onSpeak("同学们好，我是这节课的助教，有不懂的地方可以直接问我。");break;case"pickcolor":{Et();break}case"pick":{r.onToast("把鼠标移到页面上，点一下要读的那块；Esc 取消"),tt().then(A=>{A&&(a.behavior.contextSelector=A.selector,g(),f(),r.onToast(`已选中：${A.label}`))});break}}});function X(){e.querySelectorAll(".cp").forEach(d=>d.remove())}function Et(){var L;const d=e.querySelector('[data-act="pickcolor"]');if(!d)return;if(e.querySelector(".cp")){X();return}if(!o){let S=0;o=ot((z,A)=>{if(a.appearance.accent=z,d.style.background=z,e.querySelectorAll(".swatch").forEach(B=>{B.classList.contains("custom")||B.setAttribute("aria-pressed","false")}),A){f();return}S||(S=requestAnimationFrame(()=>{S=0,f()}))})}const p=e,u=d.getBoundingClientRect(),b=p.getBoundingClientRect();o.el.style.position="absolute";const m=o.el.getBoundingClientRect().width||234,$=Math.min(Math.max(8,u.left-b.left-130),Math.max(8,b.width-m-10));o.el.style.left=`${$}px`,o.el.style.top=`${u.bottom-b.top+8}px`,p.append(o.el),o.setValue((L=ie(a.appearance.accent))!=null?L:"#C96F4A")}function Se(){i&&r.onRestore(i),e.hidden=!0}function At(){a=ye(r.getConfig()),i=ye(a),g(),e.hidden=!1}function Ct(){Se()}function Tt(){return!e.hidden}return{open:At,close:Ct,isOpen:Tt}}const ft=16e3,gt=60;class mt{constructor(){this.ctx=null,this.stream=null,this.source=null,this.node=null,this.chunks=[],this.startedAt=0,this.timer=0,this.limitHit=!1,this.recording=!1}get isRecording(){return this.recording}get seconds(){return this.recording?(performance.now()-this.startedAt)/1e3:0}async start(){var n;if(this.recording)return;if(!((n=navigator.mediaDevices)!=null&&n.getUserMedia))throw new Error("这个浏览器不支持录音。");let e;try{e=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:!0,noiseSuppression:!0}})}catch{throw new Error("没有拿到麦克风权限，检查浏览器地址栏的授权。")}const t=window.AudioContext||window.webkitAudioContext,a=new t,i=a.createMediaStreamSource(e),o=a.createScriptProcessor(4096,1,1);this.chunks=[],this.limitHit=!1,this.stream=e,this.ctx=a,this.source=i,this.node=o,o.onaudioprocess=s=>{if(!this.recording)return;const c=s.inputBuffer.getChannelData(0);if(this.chunks.push(new Float32Array(c)),this.onlevel){let l=0;for(let h=0;h<c.length;h+=4)l+=c[h]*c[h];this.onlevel(Math.sqrt(l/(c.length/4)))}},i.connect(o),o.connect(a.destination),await a.resume(),this.recording=!0,this.startedAt=performance.now(),this.timer=window.setTimeout(()=>{var s;this.limitHit=!0,(s=this.onlimit)==null||s.call(this)},gt*1e3)}stop(){var t,a;const e=(a=(t=this.ctx)==null?void 0:t.sampleRate)!=null?a:48e3;return this.teardown(),bt(this.chunks,e,ft)}cancel(){this.teardown(),this.chunks=[]}get hitLimit(){return this.limitHit}teardown(){var e,t,a,i;this.recording=!1,window.clearTimeout(this.timer);try{(e=this.node)==null||e.disconnect(),(t=this.source)==null||t.disconnect()}catch{}(a=this.stream)==null||a.getTracks().forEach(o=>o.stop()),(i=this.ctx)==null||i.close().catch(()=>{}),this.node=null,this.source=null,this.stream=null,this.ctx=null}}function bt(r,e,t){const a=r.reduce((c,l)=>c+l.length,0);if(!a)return new Int16Array(0);const i=new Float32Array(a);let o=0;for(const c of r)i.set(c,o),o+=c.length;const n=e/t,s=new Int16Array(Math.floor(a/n));for(let c=0;c<s.length;c++){const l=Math.floor(c*n),h=Math.min(a,Math.floor((c+1)*n));let w=0;for(let f=l;f<h;f++)w+=i[f];const k=w/Math.max(1,h-l),g=Math.max(-1,Math.min(1,k));s[c]=g<0?g*32768:g*32767}return s}function ke(){var e,t;const r=window;return(t=(e=r.SpeechRecognition)!=null?e:r.webkitSpeechRecognition)!=null?t:null}function xt(){return ke()!==null}class vt{constructor(){this.rec=null}start(e){const t=ke();if(!t)return e.onError("这个浏览器不支持语音识别，请在设置里改用火山语音。"),!1;this.stop();const a=new t;this.rec=a,a.lang="zh-CN",a.interimResults=!0,a.continuous=!1,a.maxAlternatives=1;let i="";a.onresult=o=>{var s,c;let n="";for(let l=o.resultIndex;l<o.results.length;l++){const h=o.results[l],w=(c=(s=h[0])==null?void 0:s.transcript)!=null?c:"";h.isFinal?i+=w:n+=w}e.onInterim((i+n).trim())},a.onerror=o=>{var s;const n=(s=o.error)!=null?s:"";n==="not-allowed"||n==="service-not-allowed"?e.onError("麦克风被拒绝，检查浏览器授权。"):n==="network"?e.onError("浏览器识别连不上服务（国内常见），请在设置里改用火山语音。"):n==="no-speech"?e.onError("没听清，再说一次。"):n&&n!=="aborted"&&e.onError(`语音识别失败：${n}`)},a.onend=()=>{this.rec=null,i.trim()&&e.onFinal(i.trim())};try{a.start()}catch{return e.onError("识别器启动失败，稍后再试。"),!1}return!0}stop(){var e;try{(e=this.rec)==null||e.stop()}catch{}this.rec=null}}async function yt(r,e){var s;const t=r.voice.workerUrl.replace(/\/+$/,"");if(!t)throw new Error("还没有填语音服务地址。");if(!r.voice.apiKey)throw new Error("还没有填语音 API Key。");const a={"Content-Type":"application/octet-stream","x-tt-voice-key":r.voice.apiKey};r.voice.appId&&(a["x-tt-appid"]=r.voice.appId);let i;try{i=await fetch(`${t}/asr?rate=16000&format=pcm&channels=1`,{method:"POST",headers:a,body:e.buffer.slice(e.byteOffset,e.byteOffset+e.byteLength)})}catch{throw new Error("连不上语音服务，检查 Worker 地址是否可访问。")}const o=await i.json().catch(()=>({}));if(!i.ok)throw new Error(o.error||o.detail||`语音识别失败（${i.status}）`);const n=((s=o.text)!=null?s:"").trim();if(!n)throw new Error("没有识别到内容，靠近麦克风再说一次。");return n}const re=()=>typeof crypto!="undefined"&&"randomUUID"in crypto?crypto.randomUUID():`${Date.now().toString(36)}-${Math.random().toString(36).slice(2,8)}`,wt=`
<div class="wrap" data-theme="warm" data-mode="float" data-pos="right" data-density="compact" data-open="false">
  <button class="launcher" data-act="launcher" aria-label="打开助教">
    ${T.chat}
    <span class="badge" hidden></span>
  </button>
  <section class="panel" role="dialog" aria-label="助教">
    <header class="head">
      <div class="avatar"></div>
      <div class="who">
        <b></b>
        <span class="state" data-busy="false"><i class="dot"></i><span class="state-text"></span></span>
      </div>
      <button class="icon" data-act="settings" aria-label="设置">${T.gear}</button>
      <button class="icon" data-act="close" aria-label="收起">${T.close}</button>
    </header>
    <div class="log" role="log" aria-live="polite"></div>
    <button class="jump" data-act="jump" hidden>回到底部</button>
    <div class="quickbar" hidden></div>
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
        <button class="icon mic" data-act="mic" aria-label="语音输入">${T.mic}</button>
        <button class="icon send" data-act="send" aria-label="发送">${T.send}</button>
      </div>
      <div class="foot" hidden></div>
    </div>
    <div class="toast" role="status"></div>
    <div class="sheet" hidden></div>
  </section>
</div>`;class $e extends HTMLElement{constructor(){super(...arguments),this.cfg=j(),this.messages=[],this.controller=null,this.streamingId=null,this.recorder=new mt,this.asr=new vt,this.recState="idle",this.recTimer=0,this.rafId=0,this.nearBottom=!0,this.mounted=!1,this.speakingId=null,this.toastTimer=0,this.quickItems=[],this.quickToken=0}static get observedAttributes(){return["layout","theme","density","position","accent","name","greeting","context-selector","worker-url","config","open"]}connectedCallback(){if(this.mounted)return;this.mounted=!0;const e=this.attachShadow({mode:"open"});e.innerHTML=`<style>${Ve}</style>${wt}`,this.wrap=e.querySelector(".wrap"),this.panel=e.querySelector(".panel"),this.log=e.querySelector(".log"),this.input=e.querySelector("textarea"),this.sendBtn=e.querySelector('[data-act="send"]'),this.micBtn=e.querySelector('[data-act="mic"]'),this.jumpBtn=e.querySelector(".jump"),this.recbar=e.querySelector(".recbar"),this.recTime=e.querySelector(".rec-time"),this.wave=e.querySelector(".wave"),this.toastEl=e.querySelector(".toast"),this.foot=e.querySelector(".foot"),this.state=e.querySelector(".state"),this.stateText=e.querySelector(".state-text"),this.nameEl=e.querySelector(".who b"),this.avatarEl=e.querySelector(".avatar"),this.quickEl=e.querySelector(".quickbar");for(let t=0;t<14;t++)this.wave.append(document.createElement("i"));this.speaker=new We(()=>this.cfg),this.speaker.onstate=()=>this.updateStatus(),this.speaker.onerror=t=>this.toast(t),this.settings=ut({sheet:e.querySelector(".sheet"),getConfig:()=>this.cfg,onSave:t=>{this.cfg=t,ze(t),this.updateChrome(),this.renderLog(),this.resetQuick()},onPreview:t=>{this.cfg=t,this.updateChrome(),this.renderQuick()},onRestore:t=>{this.cfg=t,this.updateChrome(),this.renderLog()},onToast:t=>this.toast(t),onClearChat:()=>this.clearAll(),onSpeak:t=>{this.speaker.speak(t)}}),e.addEventListener("click",t=>this.onClick(t)),this.input.addEventListener("input",()=>this.resizeInput()),this.input.addEventListener("keydown",t=>this.onKeydown(t)),this.log.addEventListener("scroll",()=>this.onScroll()),this.panel.addEventListener("click",t=>{t.target===this.panel&&t.stopPropagation()}),this.recorder.onlevel=t=>this.paintWave(t),this.recorder.onlimit=()=>this.stopRecording(),window.addEventListener("resize",()=>{this.updateChrome()}),this.initConfig(),this.restoreChat(),this.updateChrome(),this.renderLog(),this.resetQuick(),(this.cfg.appearance.layout==="inline"||this.hasAttribute("open"))&&this.open()}disconnectedCallback(){var e,t;(e=this.controller)==null||e.abort(),(t=this.speaker)==null||t.stop(),this.recorder.cancel(),this.asr.stop(),window.clearInterval(this.recTimer)}attributeChangedCallback(e,t,a){if(this.mounted){if(e==="config"){this.loadConfigFile();return}if(e==="open"){a===null?this.close():this.open();return}this.applyAttributes(),this.updateChrome()}}open(){this.wrap.dataset.open="true",this.scrollToBottom(),setTimeout(()=>this.input.focus({preventScroll:!0}),80)}close(){this.wrap.dataset.open="false",this.speaker.stop(),this.speakingId=null}async send(e){const t=(e!=null?e:this.input.value).trim();if(!t||this.streamingId)return;if(!this.cfg.llm.apiKey){this.toast("先在设置里填模型 API Key"),this.settings.open();return}this.speaker.stop(),this.speakingId=null;const a={id:re(),role:"user",content:t,status:"done",at:Date.now()},i={id:re(),role:"assistant",content:"",status:"streaming",at:Date.now()};this.messages.push(a,i),this.input.value="",this.resizeInput(),this.renderLog(),this.scrollToBottom(),await this.run(i)}clear(){this.clearAll()}configure(e){this.cfg=P(this.cfg,e),this.updateChrome(),this.renderLog()}exportConfig(){return JSON.stringify(ce(this.cfg),null,2)}initConfig(){this.cfg=j(),this.applyAttributes(),this.cfg=this.withLocal(this.cfg),this.loadConfigFile()}withLocal(e){let t=e;const a=Ke();a&&(t=P(t,a));const i=je();return i&&(t=P(t,i)),t}async loadConfigFile(){const e=this.getAttribute("config");if(e)try{const t=await fetch(e);if(!t.ok)return;const a=await t.json();a!=null&&a.llm&&delete a.llm.apiKey,a!=null&&a.voice&&delete a.voice.apiKey;const i=j(),o={layout:this.getAttribute("layout"),theme:this.getAttribute("theme")},n=P(i,a);o.layout&&(n.appearance.layout=o.layout),o.theme&&(n.appearance.theme=o.theme),this.cfg=this.withLocal(n),this.applyAttributes(),this.updateChrome(),this.renderLog()}catch{}}applyAttributes(){const e={layout:this.getAttribute("layout"),theme:this.getAttribute("theme"),density:this.getAttribute("density"),position:this.getAttribute("position"),accent:this.getAttribute("accent"),name:this.getAttribute("name")},t={};e.layout&&(t.layout=e.layout),e.theme&&(t.theme=e.theme),e.density&&(t.density=e.density),e.position&&(t.position=e.position),e.accent!==null&&(t.accent=e.accent),e.name&&(this.cfg.persona.name=e.name);const a=this.getAttribute("greeting");a&&(this.cfg.persona.greeting=a);const i=this.getAttribute("context-selector");i!==null&&(this.cfg.behavior.contextSelector=i);const o=this.getAttribute("worker-url");o&&(this.cfg.voice.workerUrl=o.replace(/\/+$/,"")),Object.keys(t).length&&(this.cfg=P(this.cfg,{appearance:t}))}updateChrome(){const e=this.cfg.appearance;this.wrap.dataset.theme=e.theme,this.wrap.dataset.mode=e.layout==="floating"?"float":e.layout==="sidebar"?"side":"inline",this.setAttribute("data-mode",e.layout==="floating"?"float":e.layout==="sidebar"?"side":"inline"),this.wrap.dataset.pos=e.position,this.wrap.dataset.density=this.effectiveDensity(),e.accent&&/^#[0-9a-f]{3,8}$/i.test(e.accent)?this.wrap.style.setProperty("--ea-accent",e.accent):this.wrap.style.removeProperty("--ea-accent"),e.layout==="inline"&&(this.wrap.dataset.open="true"),this.nameEl.textContent=this.cfg.persona.name||"助教",this.avatarEl.textContent="",this.avatarEl.style.backgroundImage=`url("${this.cfg.persona.avatar||he}")`,this.input.placeholder=this.cfg.persona.placeholder,this.foot.hidden=!!this.cfg.llm.apiKey,this.foot.textContent="未配置模型密钥 · 点右上角设置",this.updateStatus()}effectiveDensity(){return this.cfg.appearance.density!=="auto"?this.cfg.appearance.density:window.innerWidth>=1440?"comfortable":"compact"}chatKey(){return`${Ae}:${location.pathname}`}restoreChat(){try{const e=localStorage.getItem(this.chatKey());if(!e)return;const t=JSON.parse(e);if(!Array.isArray(t))return;this.messages=t.filter(a=>a&&(a.role==="user"||a.role==="assistant")&&typeof a.content=="string").map(a=>({...a,status:a.status==="error"||a.status==="streaming"?"done":a.status}))}catch{}}persist(){try{const e=this.messages.filter(t=>t.status!=="streaming").slice(-40);localStorage.setItem(this.chatKey(),JSON.stringify(e))}catch{}}async run(e){const t=new AbortController;this.controller=t,this.streamingId=e.id,this.setBusy(!0);const a=this.messages.filter(o=>o.id!==e.id&&o.status!=="error"),i=De(this.cfg,a,te(this.cfg,document));try{await Ue(this.cfg,i,o=>{e.content+=o,this.schedulePaint(e.id)},t.signal),e.status="done"}catch(o){(o==null?void 0:o.name)==="AbortError"?e.status="stopped":(e.status="error",e.error=(o==null?void 0:o.message)||"出错了",e.content||(e.content=""))}finally{this.controller=null,this.streamingId=null,this.renderLog(),this.persist(),this.setBusy(!1),e.status==="done"&&this.cfg.voice.autoRead&&this.cfg.voice.mode!=="off"&&this.speakMessage(e)}}schedulePaint(e){this.rafId||(this.rafId=requestAnimationFrame(()=>{this.rafId=0,this.paint(e)}))}paint(e){const t=this.messages.find(i=>i.id===e),a=this.log.querySelector(`[data-id="${e}"] .bubble`);!t||!a||(t.status==="error"?a.innerHTML=`<p>${F(t.error||"出错了")}</p>`:!t.content&&t.status==="streaming"?a.innerHTML='<span class="cursor"></span>':a.innerHTML=pe(t.content)+(t.status==="streaming"?'<span class="cursor"></span>':""),this.nearBottom&&this.scrollToBottom())}renderLog(){if(!this.messages.length){this.log.innerHTML=`<div class="empty"><p>${F(this.cfg.persona.greeting)}</p></div>`,this.nearBottom=!0,this.renderQuick();return}const e=this.messages.map((t,a)=>{const i=a===this.messages.length-1,o=t.role==="assistant"&&(i||t.status==="error"),n=this.speakingId===t.id,s=t.role==="assistant"?`<div class="acts">
              <button data-act="copy" data-id="${t.id}">${T.copy}复制</button>
              <button data-act="speak" data-id="${t.id}">${n?T.stop:T.speaker}${n?"停止":"朗读"}</button>
              ${o?`<button data-act="retry" data-id="${t.id}">${T.refresh}重试</button>`:""}
            </div>`:"",c=t.status==="streaming"&&!t.content,l=t.status==="error"?`<p>${F(t.error||"出错了")}</p>`:c?'<span class="thinking">正在想…</span>':pe(t.content)+(t.status==="streaming"?'<span class="cursor"></span>':"");return`<div class="msg ${t.role==="user"?"user":"bot"}${t.status==="error"?" error":""}" data-id="${t.id}"><div class="bubble">${l}</div>${s}</div>`});this.log.innerHTML=e.join(""),this.renderQuick(),this.nearBottom?this.scrollToBottom():this.updateJump(!0)}quickCacheKey(){const e=[this.cfg.behavior.courseContext,this.cfg.persona.greeting,this.cfg.behavior.gradeLevel,this.cfg.behavior.subject,this.cfg.quickCount,te(this.cfg,document).slice(0,240)].join("|");let t=5381;for(let a=0;a<e.length;a++)t=(t<<5)+t+e.charCodeAt(a)|0;return`edu-agent:quick:v1:${location.pathname}:${Math.abs(t).toString(36)}`}readQuickCache(){try{const e=localStorage.getItem(this.quickCacheKey()),t=e?JSON.parse(e):null;return Array.isArray(t)?t.filter(a=>typeof a=="string").slice(0,4):null}catch{return null}}writeQuickCache(e){try{localStorage.setItem(this.quickCacheKey(),JSON.stringify(e))}catch{}}fallbackQuick(e){return["这一步没听懂","举个例子","用更简单的话说","出两道题练练"].slice(0,e)}renderQuick(){const t=!this.messages.some(a=>a.role==="user")&&this.quickItems.length>0;this.quickEl.hidden=!t,this.quickEl.innerHTML=t?this.quickItems.map(a=>`<button class="chip" data-quick="${F(a)}">${F(a)}</button>`).join(""):""}resetQuick(){const e=this.cfg.quickPrompts.slice(0,4),t=Math.round(this.cfg.quickCount);if(e.length){this.quickItems=e,this.renderQuick();return}if(!t){this.quickItems=[],this.renderQuick();return}const a=this.readQuickCache();if(a!=null&&a.length){this.quickItems=a,this.renderQuick();return}this.quickItems=this.fallbackQuick(t),this.renderQuick(),this.cfg.llm.apiKey&&this.generateQuick(t)}async generateQuick(e){const t=++this.quickToken;try{const a=te(this.cfg,document).slice(0,1200),o=(await Oe(this.cfg,[{role:"system",content:'你在给一节课堂网页拟"学生最可能点的问题"。只输出问题本身：每行一条，不要编号、不要引号、不要解释，每条不超过 14 个字。'},{role:"user",content:`学段：${this.cfg.behavior.gradeLevel}；学科：${this.cfg.behavior.subject||"未填"}；本课要点：${this.cfg.behavior.courseContext||"未填"}；页面文字：${a}

请给出 ${e} 条学生看完这一页最想问的问题。`}])).split(/\r?\n/).map(n=>n.replace(/^[\s\d.、)）\-*]+/,"").replace(/^["'“”]|["'“”]$/g,"").trim()).filter(Boolean).slice(0,e);if(t!==this.quickToken||!o.length)return;this.quickItems=o,this.writeQuickCache(o),this.renderQuick()}catch{}}scrollToBottom(){this.log.scrollTop=this.log.scrollHeight,this.updateJump(!1)}updateJump(e){this.jumpBtn.hidden=!e,this.jumpBtn.dataset.show=String(e)}onScroll(){const e=this.log.scrollHeight-this.log.scrollTop-this.log.clientHeight;this.nearBottom=e<56,this.updateJump(!this.nearBottom&&this.messages.length>0)}onKeydown(e){e.key==="Enter"&&!e.shiftKey&&!e.isComposing&&(e.preventDefault(),this.send())}resizeInput(){this.input.style.height="auto",this.input.style.height=`${Math.min(132,this.input.scrollHeight)}px`}setBusy(e){this.sendBtn.innerHTML=e?T.stop:T.send,this.sendBtn.dataset.busy=String(e),this.sendBtn.title=e?"停止":"发送",this.state.dataset.busy=String(e),this.updateStatus()}updateStatus(){var a;const e=this.state.dataset.busy==="true",t=(a=this.speaker)==null?void 0:a.speaking;this.stateText.textContent=e?"正在回答":t?"朗读中":"",this.state.style.display=e||t?"inline-flex":"none"}async retry(e){const t=this.messages.findIndex(i=>i.id===e);if(t<0||this.streamingId)return;this.messages=this.messages.slice(0,t);const a={id:re(),role:"assistant",content:"",status:"streaming",at:Date.now()};this.messages.push(a),this.renderLog(),await this.run(a)}clearAll(){var e;(e=this.controller)==null||e.abort(),this.messages=[],this.streamingId=null;try{localStorage.removeItem(this.chatKey())}catch{}this.renderLog(),this.toast("对话已清空")}async speakMessage(e){if(this.speakingId===e.id&&this.speaker.speaking){this.speaker.stop(),this.speakingId=null,this.renderLog();return}this.speakingId=e.id,this.renderLog(),await this.speaker.speak(e.content),this.speakingId=null,this.renderLog()}async startRecording(){if(this.recState==="idle"){if(this.cfg.voice.mode==="off"){this.toast("语音已关闭，去设置里打开");return}if(this.speaker.stop(),this.speakingId=null,H(this.cfg)==="browser"){if(!xt()){this.toast("这个浏览器不支持语音识别，请在设置里改用火山语音");return}this.setState("recording"),this.input.placeholder="正在听…说完再点一次麦克风",this.asr.start({onInterim:t=>{this.input.value=t,this.resizeInput()},onFinal:t=>{this.input.value=t,this.resizeInput(),this.setState("idle"),this.input.placeholder=this.cfg.persona.placeholder,this.input.focus()},onError:t=>{this.toast(t),this.setState("idle"),this.input.placeholder=this.cfg.persona.placeholder}})||this.setState("idle");return}if(!this.cfg.voice.workerUrl){this.toast("先在设置里填语音服务地址"),this.settings.open();return}try{await this.recorder.start()}catch(e){this.toast(e.message);return}this.setState("recording"),this.recbar.hidden=!1,this.recTime.textContent="0.0s",window.clearInterval(this.recTimer),this.recTimer=window.setInterval(()=>{this.recTime.textContent=`${this.recorder.seconds.toFixed(1)}s`},100)}}stopRecording(){if(this.recState!=="recording")return;if(H(this.cfg)==="browser"){this.asr.stop(),this.setState("idle");return}window.clearInterval(this.recTimer);const e=this.recorder.seconds,t=this.recorder.stop();if(this.recbar.hidden=!0,this.setState("idle"),e<.4||t.length<6400){this.toast("太短了，再说一次");return}this.transcribe(t)}async transcribe(e){this.setState("transcribing"),this.toast("转写中…");try{const t=H(this.cfg)==="ark"?await Ge(this.cfg,e):await yt(this.cfg,e),a=this.input.value.trim();this.input.value=a?`${a} ${t}`:t,this.resizeInput(),this.input.focus()}catch(t){this.toast(t.message)}finally{this.setState("idle")}}cancelRecording(){window.clearInterval(this.recTimer),this.recorder.cancel(),this.asr.stop(),this.recbar.hidden=!0,this.setState("idle")}setState(e){this.recState=e,this.micBtn.dataset.recording=String(e==="recording"),this.micBtn.disabled=e==="transcribing",this.micBtn.title=e==="recording"?"停止录音":"语音输入"}paintWave(e){const t=this.wave.children,a=Math.min(1,e*6);for(let i=0;i<t.length;i++){const o=.35+Math.random()*.65;t[i].style.height=`${Math.max(12,a*o*100)}%`}}onClick(e){var o;const t=e.target.closest("[data-act],[data-quick]");if(!t)return;const a=t.dataset.quick;if(a){this.send(a);return}const i=t.dataset.id;switch(t.dataset.act){case"launcher":this.wrap.dataset.open==="true"?this.close():this.open();break;case"close":this.close();break;case"settings":this.settings.isOpen()?this.settings.close():this.settings.open();break;case"jump":this.scrollToBottom();break;case"send":this.streamingId?(o=this.controller)==null||o.abort():this.send();break;case"mic":this.recState==="recording"?this.stopRecording():this.startRecording();break;case"rec-stop":this.stopRecording();break;case"rec-cancel":this.cancelRecording();break;case"copy":{const n=this.messages.find(s=>s.id===i);n&&this.copy(n.content);break}case"speak":{const n=this.messages.find(s=>s.id===i);n&&this.speakMessage(n);break}case"retry":i&&this.retry(i);break}}async copy(e){try{await navigator.clipboard.writeText(e),this.toast("已复制")}catch{const t=document.createElement("textarea");t.value=e,t.style.position="fixed",t.style.opacity="0",document.body.append(t),t.select();try{document.execCommand("copy"),this.toast("已复制")}catch{this.toast("复制失败")}t.remove()}}toast(e){this.toastEl.textContent=e,this.toastEl.dataset.show="true",window.clearTimeout(this.toastTimer),this.toastTimer=window.setTimeout(()=>{this.toastEl.dataset.show="false"},2600)}}const oe="edu-agent";customElements.get(oe)||customElements.define(oe,$e);const N=r=>r instanceof Element?r:typeof r=="string"?document.querySelector(r):document.querySelector(oe),kt={version:"0.1.0",get:N,ask:(r,e)=>{var t,a;return(a=(t=N(e))==null?void 0:t.send(r))!=null?a:Promise.resolve()},open:r=>{var e;return(e=N(r))==null?void 0:e.open()},close:r=>{var e;return(e=N(r))==null?void 0:e.close()},configure:(r,e)=>{var t;return(t=N(e))==null?void 0:t.configure(r)}};return window.EduAgent=kt,_.EduAgentElement=$e,_.defaultConfig=j,Object.defineProperty(_,Symbol.toStringTag,{value:"Module"}),_})({});
