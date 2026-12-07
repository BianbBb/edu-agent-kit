var EduAgentKit=(function(J){"use strict";const Ae="edu-agent:config:v1",ce="edu-agent:keys:v1",Ce="edu-agent:chat:v1",Ie="doubao-seed-2-1-pro-260915",Te="https://ark.cn-beijing.volces.com/api/v3",Le="zh_female_tianmeitaozi_mars_bigtts";function D(i){const{mode:e,workerUrl:t}=i.voice;return e==="off"||e==="browser"?"browser":e==="volc"?t.trim()?"volc":"browser":i.llm.apiKey.trim()?"ark":t.trim()?"volc":"browser"}function B(){return{llm:{provider:"ark",baseUrl:Te,model:Ie,apiKey:"",temperature:.7,thinking:!1},voice:{mode:"auto",workerUrl:"",appId:"",apiKey:"",voiceType:Le,autoRead:!1,speed:1},persona:{name:"助教",avatar:"",greeting:"问我这节课的任何问题。",placeholder:"输入问题，或按住麦克风说话"},behavior:{socratic:!0,gradeLevel:"初中",subject:"",courseContext:"",contextSelector:"",allowGeneral:!1},appearance:{accent:"",position:"right",theme:"warm",layout:"floating",density:"auto"},quickPrompts:[],quickCount:3}}const Fe=["floating","sidebar","inline"],qe=["warm","ink","lab"],Me=["auto","compact","comfortable"],Ke=["auto","browser","volc","off"];function N(i,e,t){return typeof i=="string"&&e.includes(i)?i:t}function C(i,e){return typeof i=="string"?i:e}function te(i,e,t,a){return typeof i=="number"&&Number.isFinite(i)?Math.min(a,Math.max(t,i)):e}function Q(i,e){return typeof i=="boolean"?i:e}function K(i){return i&&typeof i=="object"&&!Array.isArray(i)?i:{}}function Y(i,e){const t=K(i),a=K(t.llm),r=K(t.voice),o=K(t.persona),n=K(t.behavior),s=K(t.appearance);return{llm:{provider:N(a.provider,["ark","deepseek"],e.llm.provider),baseUrl:C(a.baseUrl,e.llm.baseUrl).replace(/\/+$/,""),model:C(a.model,e.llm.model),apiKey:C(a.apiKey,e.llm.apiKey),temperature:te(a.temperature,e.llm.temperature,0,2),thinking:Q(a.thinking,e.llm.thinking),maxTokens:typeof a.maxTokens=="number"&&a.maxTokens>0?Math.floor(a.maxTokens):e.llm.maxTokens},voice:{mode:N(r.mode,Ke,e.voice.mode),workerUrl:C(r.workerUrl,e.voice.workerUrl).replace(/\/+$/,""),appId:C(r.appId,e.voice.appId),apiKey:C(r.apiKey,e.voice.apiKey),voiceType:C(r.voiceType,e.voice.voiceType),autoRead:Q(r.autoRead,e.voice.autoRead),speed:te(r.speed,e.voice.speed,.5,2)},persona:{name:C(o.name,e.persona.name),avatar:C(o.avatar,e.persona.avatar),greeting:C(o.greeting,e.persona.greeting),placeholder:C(o.placeholder,e.persona.placeholder)},behavior:{socratic:Q(n.socratic,e.behavior.socratic),gradeLevel:C(n.gradeLevel,e.behavior.gradeLevel),subject:C(n.subject,e.behavior.subject),courseContext:C(n.courseContext,e.behavior.courseContext),contextSelector:C(n.contextSelector,e.behavior.contextSelector),allowGeneral:Q(n.allowGeneral,e.behavior.allowGeneral)},appearance:{accent:C(s.accent,e.appearance.accent),position:s.position==="left"?"left":"right",theme:N(s.theme,qe,e.appearance.theme),layout:N(s.layout,Fe,e.appearance.layout),density:N(s.density,Me,e.appearance.density)},quickPrompts:Array.isArray(t.quickPrompts)?t.quickPrompts.filter(c=>typeof c=="string"&&c.trim().length>0).slice(0,6):e.quickPrompts,quickCount:Math.round(te(t.quickCount,e.quickCount,0,4))}}function _(i,e){const t=K(e),a={...i};for(const r of Object.keys(t)){const o=t[r];r==="quickPrompts"||r==="quickCount"?a[r]=o:o&&typeof o=="object"&&(a[r]={...K(i[r]),...K(o)})}return Y(a,i)}function le(){let i="/";try{i=location.pathname||"/"}catch{}return Ae+":"+i}function je(){try{const i=localStorage.getItem(le());if(!i)return null;const e=JSON.parse(i);return e&&typeof e=="object"?e:null}catch{return null}}function Be(){try{const i=localStorage.getItem(ce);if(!i)return null;const e=JSON.parse(i);return e&&typeof e=="object"?e:null}catch{return null}}function ze(i){try{const e={llm:{...B().llm,...i.llm},voice:{...B().voice,...i.voice}};localStorage.setItem(ce,JSON.stringify(e)),localStorage.setItem(le(),JSON.stringify(i))}catch{}}function de(i){return{...i,llm:{...i.llm,apiKey:""},voice:{...i.voice,apiKey:"",appId:""}}}const Pe="ark.cn-beijing.volces.com",Ue="api.deepseek.com",pe=i=>i.includes(Pe)||i.includes(Ue);class E extends Error{constructor(e,t){super(t),this.name="AgentError",this.code=e}}function ae(i,e){const t=e.trim().slice(0,300);return i===401?new E("auth","API Key 无效，去控制台确认没有复制错。"):i===402?new E("balance","账户余额不够了，去控制台充一点再试。"):i===403?new E("auth","这个 Key 没有该模型的权限，检查项目是否一致。"):i===404?new E("model","模型还没开通或 ID 写错了：去控制台的「开通管理」开通它。"):i===429?new E("rate","请求太频繁或免费额度用完了，等一会儿再试。"):i===400?new E("request",`请求被拒绝：${t||"参数不合法"}`):i>=500?new E("server","模型服务暂时不可用，稍后重试。"):new E("http",`请求失败（${i}）${t?"："+t:""}`)}function Re(i){var r,o,n;const e=i,t=(r=e==null?void 0:e.choices)==null?void 0:r[0],a=(n=(o=t==null?void 0:t.delta)==null?void 0:o.content)!=null?n:t==null?void 0:t.text;return typeof a=="string"?a:Array.isArray(a)?a.map(s=>{var c;return(c=s==null?void 0:s.text)!=null?c:""}).join(""):""}async function Oe(i,e,t,a){var x,m;if(!i.llm.apiKey)throw new E("auth","还没有填 API Key。");const r=`${i.llm.baseUrl.replace(/\/+$/,"")}/chat/completions`,o={model:i.llm.model,messages:e,stream:!0,temperature:i.llm.temperature};i.llm.maxTokens&&(o.max_tokens=i.llm.maxTokens),pe(r)&&(o.thinking={type:i.llm.thinking?"enabled":"disabled"});let n;try{n=await fetch(r,{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${i.llm.apiKey}`},body:JSON.stringify(o),signal:a})}catch(u){throw(u==null?void 0:u.name)==="AbortError"?u:new E("network","连不上模型服务。检查网络，或确认这个域名允许跨域调用。")}if(!n.ok){let u="";try{const y=await n.text();try{u=(m=(x=JSON.parse(y).error)==null?void 0:x.message)!=null?m:y}catch{u=y}}catch{}throw ae(n.status,u)}if(!n.body)throw new E("stream","浏览器不支持流式响应。");const s=n.body.getReader(),c=new TextDecoder;let l="",h="";const w=u=>{var v;const y=u.split(/\r?\n/).filter(k=>k.startsWith("data:")).map(k=>k.slice(5).trimStart()).join(`
`);if(!y)return!1;if(y==="[DONE]")return!0;try{const k=JSON.parse(y);if((v=k==null?void 0:k.error)!=null&&v.message)throw new E("stream",String(k.error.message));const R=Re(k);R&&(h+=R,t(R))}catch(k){if(k instanceof E)throw k}return!1};try{for(;;){const{done:u,value:y}=await s.read();if(u)break;l+=c.decode(y,{stream:!0});let v=l.indexOf(`

`);for(;v>=0;){const k=l.slice(0,v);if(l=l.slice(v+2),w(k))return h;v=l.indexOf(`

`)}}l.trim()&&w(l)}finally{s.releaseLock()}if(!h)throw new E("empty","模型没有返回内容。换个问法，或检查模型是否可用。");return h}async function De(i){var a,r;if(!i.llm.apiKey)throw new E("auth","还没有填 API Key。");const e=`${i.llm.baseUrl.replace(/\/+$/,"")}/chat/completions`;let t;try{t=await fetch(e,{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${i.llm.apiKey}`},body:JSON.stringify({model:i.llm.model,messages:[{role:"user",content:"hi"}],max_tokens:1})})}catch{throw new E("network","连不上模型服务，检查网络或跨域设置。")}if(!t.ok){let o="";try{const n=await t.text();o=(r=(a=JSON.parse(n).error)==null?void 0:a.message)!=null?r:n}catch{}throw ae(t.status,o)}await t.arrayBuffer()}async function Ne(i,e,t){var s,c,l,h,w;if(!i.llm.apiKey)throw new E("auth","还没有填 API Key。");const a=`${i.llm.baseUrl.replace(/\/+$/,"")}/chat/completions`;let r;try{r=await fetch(a,{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${i.llm.apiKey}`},body:JSON.stringify({model:i.llm.model,messages:e,temperature:.6,max_tokens:200,stream:!1,...pe(a)?{thinking:{type:"disabled"}}:{}}),signal:t})}catch(x){throw(x==null?void 0:x.name)==="AbortError"?x:new E("network","连不上模型服务。")}if(!r.ok){let x="";try{const m=await r.text();x=(c=(s=JSON.parse(m).error)==null?void 0:s.message)!=null?c:m}catch{}throw ae(r.status,x)}const o=await r.json(),n=(w=(h=(l=o==null?void 0:o.choices)==null?void 0:l[0])==null?void 0:h.message)==null?void 0:w.content;if(typeof n!="string"||!n.trim())throw new E("empty","模型没有返回内容。");return n.trim()}const he=8e3;function ie(i,e){var a,r;const t=i.behavior.contextSelector.trim();if(!t)return"";try{const o=e.querySelector(t);return((r=(a=o==null?void 0:o.textContent)==null?void 0:a.replace(/\s+/g," ").trim())!=null?r:"").slice(0,4e3)}catch{return""}}function _e(i,e){const{persona:t,behavior:a}=i,r=[`你叫「${t.name}」，是这节${a.subject||""}课的助教，面对的是${a.gradeLevel}学生。`];return a.courseContext.trim()&&r.push(`【本课内容】${a.courseContext.trim().slice(0,3e3)}`),e&&r.push(`【学生正在看的页面】${e}`),r.push("","【怎么回答】",a.socratic?"- 学生提问时，先用一句话点出关键，再给一个能自己往下想的提示；不要一上来就把完整答案和全部步骤倒出来。学生追问两次以上还卡着，再给完整解法。":"- 直接讲清楚，先给结论，再给理由和步骤。","- 每次 2–5 句，短句，口语。需要分步时用 1. 2. 3.，不要用大标题。","- 用这个年龄能懂的话解释术语，配一个生活里的例子。","- 数学式子用纯文本写清楚（如 x²+2x+1=(x+1)²），不要用 LaTeX。","- 不确定的地方直说「这个我不确定」，不要编。","- 学生说「不会」时，别重复同一句话，换个角度或退一步问。"),a.allowGeneral||r.push("- 只聊本课相关的内容；学生跑题时，用一句话把话题拉回来。"),r.push("- 不评价学生本人，只针对回答内容。"),r.join(`
`)}function He(i,e,t){const a=[{role:"system",content:_e(i,t)}],r=e.filter(o=>o.content.trim().length>0).slice(-20);for(const o of r)a.push({role:o.role,content:o.content.length>he?o.content.slice(0,he)+"…":o.content});return a}function Ve(i){const e=i.replace(/\s+/g," ").split(/(?<=[。！？!?；;\n])/).map(a=>a.trim()).filter(Boolean),t=[];for(const a of e){if(a.length<=80){t.push(a);continue}for(let r=0;r<a.length;r+=60)t.push(a.slice(r,r+60))}return t}const Je={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};function F(i){return i.replace(/[&<>"']/g,e=>Je[e])}function G(i){return i.split(/(`[^`\n]+`)/g).map((t,a)=>{if(a%2===1)return`<code>${t.slice(1,-1)}</code>`;let r=t;return r=r.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,'<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>'),r=r.replace(/\*\*([^*\n]+)\*\*/g,"<strong>$1</strong>"),r=r.replace(/(^|[\s，。；：、])\*([^*\n]+)\*(?=$|[\s，。；：、,.!?])/g,"$1<em>$2</em>"),r}).join("")}function re(i){return i.match(/^\s*(?:[-*+]|\d+[.)])\s+(.*)$/)}function ue(i){const e=i.replace(/\r\n?/g,`
`).split(`
`),t=[];let a=0;for(;a<e.length;){const r=e[a];if(/^\s*```/.test(r)){const c=r.replace(/^\s*```/,"").trim().slice(0,24),l=[];for(a++;a<e.length&&!/^\s*```/.test(e[a]);)l.push(e[a++]);a<e.length&&a++;const h=c&&!/^(text|txt|plain)$/i.test(c)?`<span class="md-lang">${F(c)}</span>`:"";t.push(`<pre class="md-pre">${h}<code>${F(l.join(`
`))}</code></pre>`);continue}if(/^\s*$/.test(r)){a++;continue}const o=r.match(/^\s*(#{1,4})\s+(.*)$/);if(o){t.push(`<p class="md-h">${G(F(o[2]))}</p>`),a++;continue}if(/^\s*>\s?/.test(r)){const c=[];for(;a<e.length&&/^\s*>\s?/.test(e[a]);)c.push(e[a++].replace(/^\s*>\s?/,""));t.push(`<blockquote>${G(F(c.join(`
`)))}</blockquote>`);continue}if(re(r)){const c=/^\s*\d/.test(r),l=[];for(;a<e.length;){const h=re(e[a]);if(!h||/^\s*\d/.test(e[a])!==c)break;l.push(`<li>${G(F(h[1]))}</li>`),a++}t.push(c?`<ol>${l.join("")}</ol>`:`<ul>${l.join("")}</ul>`);continue}const s=[r];for(a++;a<e.length;){const c=e[a];if(/^\s*$/.test(c)||/^\s*```/.test(c)||/^\s*(#{1,4})\s+/.test(c)||/^\s*>\s?/.test(c)||re(c))break;s.push(c),a++}t.push(`<p>${s.map(c=>G(F(c))).join("<br>")}</p>`)}return t.join("")}function Qe(i){return i.replace(/```[\s\S]*?```/g,"（这里有一段代码，略过）").replace(/`([^`]*)`/g,"$1").replace(/\[([^\]]+)\]\([^)]+\)/g,"$1").replace(/[#>*_~]/g,"").replace(/\n{2,}/g,"。").replace(/\s+/g," ").trim()}const Ye=`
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
`,T=(i,e="")=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" ${e}>${i}</svg>`,I={chat:T('<path d="M20 14.5a3 3 0 0 1-3 3H8l-4 3.5v-14a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3z"/>'),close:T('<path d="M6 6l12 12M18 6L6 18"/>'),gear:T('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),send:T('<path d="M12 19V5M6 11l6-6 6 6"/>'),stop:T('<rect x="7" y="7" width="10" height="10" rx="1.6" fill="currentColor" stroke="none"/>'),mic:T('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'),speaker:T('<path d="M11 5L6 9H3v6h3l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>'),copy:T('<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>'),refresh:T('<path d="M20 11a8 8 0 1 0-2.3 5.7M20 5v6h-6"/>'),check:T('<path d="M5 12.5l4.5 4.5L19 7"/>'),back:T('<path d="M15 19l-7-7 7-7"/>'),trash:T('<path d="M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13"/>'),download:T('<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>'),upload:T('<path d="M12 20V9M7 13l5-5 5 5M5 4h14"/>'),key:T('<circle cx="8" cy="14" r="4"/><path d="M11 11l9-9M17 5l2 2M19 7l2 2"/>')},fe=`data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="#B4613C"/><path d="M20 8l2.9 8.1 8.1 2.9-8.1 2.9L20 31l-2.9-8.1L9 20l8.1-2.9z" fill="#FBF6EE"/></svg>')}`,Ge="doubao-seed-audio-1-5-261128",Xe="doubao-seed-2-1-lite-260915";function me(i,e){return i===401||i===403?"方舟的 Key 无效，或者没有这个语音模型的权限。":/ModelNotOpen|not open/i.test(e)?"这个语音模型还没开通：去方舟控制台「开通管理」把 Doubao-Seed-Audio-1.5 打开。":i===429?"调用太频繁了，等一下再试。":/InvalidEndpointOrModel|NotFound/i.test(e)?"语音模型不可用（可能已经下线），换一个再用。":`语音服务返回 ${i}`}async function ge(i,e,t,a){const r=await fetch(i,{method:"POST",headers:{"content-type":"application/json",authorization:`Bearer ${e}`},body:JSON.stringify(t),signal:a}),o=await r.text();if(!r.ok)throw new Error(me(r.status,o));try{return JSON.parse(o)}catch{throw new Error("语音服务返回的不是 JSON")}}async function be(i,e,t){var n,s,c;const a=Math.round((i.voice.speed-1)*100),r=await ge(`${i.llm.baseUrl}/contents/generations`,i.llm.apiKey,{model:Ge,content:[{type:"text",text:e}],output_format:"mp3",audio_config:{speech_rate:Math.max(-50,Math.min(100,a))}},t),o=(c=(s=(n=r==null?void 0:r.content)==null?void 0:n.audios)==null?void 0:s[0])==null?void 0:c.url;if(!o)throw new Error("没有拿到音频地址");return o}function We(i,e=16e3){const t=i.length*2,a=new ArrayBuffer(44+t),r=new DataView(a),o=(n,s)=>{for(let c=0;c<s.length;c+=1)r.setUint8(n+c,s.charCodeAt(c))};return o(0,"RIFF"),r.setUint32(4,36+t,!0),o(8,"WAVE"),o(12,"fmt "),r.setUint32(16,16,!0),r.setUint16(20,1,!0),r.setUint16(22,1,!0),r.setUint32(24,e,!0),r.setUint32(28,e*2,!0),r.setUint16(32,2,!0),r.setUint16(34,16,!0),o(36,"data"),r.setUint32(40,t,!0),new Int16Array(a,44).set(i),new Blob([a],{type:"audio/wav"})}async function Ze(i,e,t){const a=new FormData;a.append("purpose","user_data"),a.append("file",We(e),"speech.wav");const r=await fetch(`${i.llm.baseUrl}/files`,{method:"POST",headers:{authorization:`Bearer ${i.llm.apiKey}`},body:a,signal:t}),o=await r.text();if(!r.ok)throw new Error(me(r.status,o));let n="";try{n=JSON.parse(o).id||""}catch{}if(!n)throw new Error("录音上传失败");const s=await ge(`${i.llm.baseUrl}/responses`,i.llm.apiKey,{model:Xe,input:[{role:"user",content:[{type:"input_audio",file_id:n},{type:"input_text",text:"把这段录音转成文字，只输出转写结果，不要解释。"}]}]},t),c=et(s);if(!c)throw new Error("没听出内容，再说一次");return c.trim()}function et(i){const e=Array.isArray(i==null?void 0:i.output)?i.output:[];for(const t of e){if((t==null?void 0:t.type)!=="message")continue;const r=(Array.isArray(t.content)?t.content:[]).filter(o=>(o==null?void 0:o.type)==="output_text"&&typeof o.text=="string").map(o=>o.text).join("");if(r)return r}return typeof(i==null?void 0:i.output_text)=="string"?i.output_text:""}const ve=i=>new Promise(e=>setTimeout(e,i));class tt{constructor(e){this.cancelled=!1,this.state="idle",this.audio=null,this.urls=new Set,this.voicePick=null,this.waitVoices=null,this.interrupted=!1,this.abort=null,this.runId=0,this.getCfg=e}get speaking(){return this.state==="speaking"}stop(){var e;this.cancelled=!0,this.runId+=1,this.interrupted=this.state==="speaking";try{(e=window.speechSynthesis)==null||e.cancel()}catch{}if(this.audio)try{this.audio.pause(),this.audio.removeAttribute("src")}catch{}this.audio=null,this.releaseUrls(),this.setState("idle")}async speak(e){var n,s,c;this.stop(),this.cancelled=!1;const t=this.getCfg();if(t.voice.mode==="off")return;if(t.voice.mode==="volc"&&!t.voice.workerUrl){(n=this.onerror)==null||n.call(this,"还没填语音服务地址：设置里填一下，或换成浏览器自带");return}const a=Qe(e);if(!a)return;const r=Ve(a);if(!r.length)return;const o=++this.runId;this.setState("speaking"),(s=this.abort)==null||s.abort(),this.abort=new AbortController;try{const l=D(t);l==="ark"?await this.speakArk(t,r,o):l==="volc"?await this.speakVolc(t,r,o):await this.speakBrowser(r,t.voice.speed,o)}catch(l){this.cancelled||(c=this.onerror)==null||c.call(this,l.message||"朗读失败")}finally{this.audio=null,this.abort=null,this.releaseUrls(),this.setState("idle")}}setState(e){var t;this.state!==e&&(this.state=e,(t=this.onstate)==null||t.call(this,e))}releaseUrls(){for(const e of this.urls)URL.revokeObjectURL(e);this.urls.clear()}pickVoice(){var t,a,r,o;if(this.voicePick)return this.voicePick;const e=(a=(t=window.speechSynthesis)==null?void 0:t.getVoices())!=null?a:[];return this.voicePick=(o=(r=e.find(n=>/^zh[-_]CN/i.test(n.lang)&&/female|女|xiaoxiao|ting|hui/i.test(n.name)))!=null?r:e.find(n=>/^zh/i.test(n.lang)))!=null?o:null,this.voicePick}voicesReady(){var e;return(e=window.speechSynthesis)!=null&&e.getVoices().length?Promise.resolve():this.waitVoices?this.waitVoices:(this.waitVoices=new Promise(t=>{const a=window.speechSynthesis;if(!a){t();return}let r=!1;const o=()=>{r||(r=!0,a.removeEventListener("voiceschanged",o),t())};a.addEventListener("voiceschanged",o),setTimeout(o,1200)}).then(()=>{this.waitVoices=null}),this.waitVoices)}utterChunk(e,t,a,r=!1){return new Promise((o,n)=>{const s=window.speechSynthesis;if(!s){n(new Error("这个浏览器不支持语音朗读。"));return}const c=new SpeechSynthesisUtterance(e);c.lang="zh-CN",c.rate=Math.min(2,Math.max(.5,t));const l=this.pickVoice();l&&(c.voice=l);let h=!1,w=!1;const x=[],m=()=>{for(const v of x)window.clearTimeout(v)},u=v=>{h||(h=!0,m(),v?n(v):o())},y=window.setTimeout(()=>{if(!(h||w)){try{s.cancel()}catch{}if(!r){this.utterChunk(e,t,a,!0).then(o,n),h=!0,m();return}u(new Error("这台电脑的朗读引擎没有出声：先在系统里装中文语音包，或改用火山语音。"))}},1200);x.push(y),x.push(window.setTimeout(()=>{try{s.cancel()}catch{}u()},Math.max(5e3,e.length*420))),c.onstart=()=>{w=!0},c.onend=()=>u(),c.onerror=v=>{const k=v.error||"synthesis-failed";if(k==="interrupted"||k==="canceled"||this.cancelled||a!==this.runId){u();return}if(!r){this.utterChunk(e,t,a,!0).then(o,n),h=!0,m();return}u(k==="not-allowed"?new Error("浏览器拦截了自动朗读，先在页面上点一下，再点喇叭。"):new Error("朗读没有出声：换一个音色，或改用火山语音。"))};try{s.speak(c)}catch(v){u(v)}})}async speakBrowser(e,t,a){if(!window.speechSynthesis)throw new Error("这个浏览器不支持语音朗读。");if(await this.voicesReady(),this.interrupted){await ve(80);try{window.speechSynthesis.resume()}catch{}this.interrupted=!1}if(!window.speechSynthesis.getVoices().length)throw new Error("这台电脑没有中文朗读音色：换 Edge 打开这一页，或在系统里装一个中文语音包。");for(const r of e){if(this.cancelled||a!==this.runId||(await this.utterChunk(r,t,a),this.cancelled||a!==this.runId))return;await ve(60)}}async fetchTts(e,t){const a={"Content-Type":"application/json"};e.voice.apiKey&&(a["x-tt-voice-key"]=e.voice.apiKey),e.voice.appId&&(a["x-tt-appid"]=e.voice.appId);const r=await fetch(`${e.voice.workerUrl.replace(/\/+$/,"")}/tts`,{method:"POST",headers:a,body:JSON.stringify({text:t,voiceType:e.voice.voiceType,speed:e.voice.speed,appid:e.voice.appId||void 0})});if(!r.ok){const s=await r.json().catch(()=>({}));throw new Error(s.error||`朗读服务返回 ${r.status}`)}const o=await r.blob(),n=URL.createObjectURL(o);return this.urls.add(n),n}async playUrl(e){const t=new Audio(e);this.audio=t,await new Promise(a=>{t.onended=()=>a(),t.onerror=()=>a(),t.play().catch(()=>a())}),this.audio===t&&(this.audio=null)}async speakArk(e,t,a){var n;const r=(n=this.abort)==null?void 0:n.signal;let o=null;for(let s=0;s<t.length;s++){if(this.cancelled||a!==this.runId)return;const c=o!=null?o:be(e,t[s],r);o=s+1<t.length?be(e,t[s+1],r):null,o==null||o.catch(()=>{});const l=await c;if(this.cancelled||a!==this.runId)return;await this.playUrl(l)}}async speakVolc(e,t,a){let r=null;for(let o=0;o<t.length;o++){if(this.cancelled||a!==this.runId)return;const n=r!=null?r:this.fetchTts(e,t[o]);r=o+1<t.length?this.fetchTts(e,t[o+1]):null,r==null||r.catch(()=>{});const s=await n;if(this.cancelled||a!==this.runId)return;await this.playUrl(s),URL.revokeObjectURL(s),this.urls.delete(s)}}}async function at(i){const e=i.replace(/\/+$/,"");if(!e)throw new Error("还没有填语音服务地址。");let t;try{t=await fetch(`${e}/health`)}catch{throw new Error("连不上这个地址，确认 Worker 已部署且域名没写错。")}if(!t.ok)throw new Error(`服务返回 ${t.status}`);return await t.json()}function it(i){const e=i.ownerDocument;if(i.id)return`#${CSS.escape(i.id)}`;const t=[];let a=i;for(;a&&a.nodeType===1&&a!==e.body&&t.length<4;){let r=a.tagName.toLowerCase();const o=[...a.classList].filter(c=>!/^ea-/.test(c)).slice(0,2);o.length&&(r+=`.${o.map(c=>CSS.escape(c)).join(".")}`);const n=a.parentElement;if(n){const c=[...n.children].filter(l=>l.tagName===a.tagName);c.length>1&&(r+=`:nth-of-type(${c.indexOf(a)+1})`)}t.unshift(r);const s=t.join(" > ");try{if(e.querySelectorAll(s).length===1)return s}catch{}a=n}return t.join(" > ")||"body"}function xe(i){var r;const e=(i.textContent||"").replace(/\s+/g," ").trim(),t=i.tagName.toLowerCase(),a=(((r=i.querySelector("h1,h2,h3"))==null?void 0:r.textContent)||e).replace(/\s+/g," ").trim();return`${a.slice(0,18)||t}${a.length>18?"…":""}`}function rt(){return new Promise(i=>{const e=document.createElement("div");e.setAttribute("data-ea-picker",""),Object.assign(e.style,{position:"fixed",zIndex:"2147483600",pointerEvents:"none",border:"2px solid #C96F4A",borderRadius:"6px",background:"rgba(201,111,74,.10)",transition:"all .06s linear",display:"none"});const t=document.createElement("div");Object.assign(t.style,{position:"fixed",zIndex:"2147483601",pointerEvents:"none",padding:"3px 8px",borderRadius:"999px",background:"#2B211C",color:"#fff",fontSize:"12px",fontFamily:"system-ui, sans-serif",lineHeight:"1.4",whiteSpace:"nowrap",display:"none"});const a=()=>{window.removeEventListener("pointermove",n,!0),window.removeEventListener("click",s,!0),window.removeEventListener("keydown",c,!0),e.remove(),t.remove()},r=l=>{a(),i(l)},o=l=>{if(!l){e.style.display="none",t.style.display="none";return}const h=l.getBoundingClientRect();Object.assign(e.style,{display:"block",left:`${h.left-2}px`,top:`${h.top-2}px`,width:`${h.width+4}px`,height:`${h.height+4}px`}),t.textContent=`<${l.tagName.toLowerCase()}> ${xe(l)}`;const w=h.top>44;Object.assign(t.style,{display:"block",left:`${Math.max(6,h.left)}px`,top:`${w?h.top-30:h.bottom+6}px`})};function n(l){const h=document.elementFromPoint(l.clientX,l.clientY);!h||!h.tagName||h.hasAttribute("data-ea-picker")||h.closest("edu-agent")||o(h)}function s(l){const h=document.elementFromPoint(l.clientX,l.clientY);if(l.preventDefault(),l.stopPropagation(),!h||h.closest("edu-agent")||h.hasAttribute("data-ea-picker")||h===document.body){r(null);return}r({selector:it(h),label:xe(h)})}function c(l){l.key==="Escape"&&(l.preventDefault(),r(null))}document.body.append(e,t),window.addEventListener("pointermove",n,!0),window.addEventListener("click",s,!0),window.addEventListener("keydown",c,!0)})}const z=(i,e,t)=>Math.min(t,Math.max(e,i));function oe(i){const e=i.trim().replace(/^#/,"");return/^[0-9a-f]{3}$/i.test(e)?`#${e.split("").map(t=>t+t).join("")}`.toLowerCase():/^[0-9a-f]{6}$/i.test(e)?`#${e.toLowerCase()}`:null}function ot(i){var t;const e=(t=oe(i))!=null?t:"#000000";return[parseInt(e.slice(1,3),16),parseInt(e.slice(3,5),16),parseInt(e.slice(5,7),16)]}const nt=(i,e,t)=>`#${[i,e,t].map(a=>Math.round(z(a,0,255)).toString(16).padStart(2,"0")).join("")}`;function ye(i){const[e,t,a]=ot(i),r=e/255,o=t/255,n=a/255,s=Math.max(r,o,n),c=Math.min(r,o,n),l=s-c;let h=0;return l&&(s===r?h=(o-n)/l%6:s===o?h=(n-r)/l+2:h=(r-o)/l+4,h=(h*60+360)%360),{h,s:s?l/s:0,v:s}}function st({h:i,s:e,v:t}){const a=t*e,r=a*(1-Math.abs(i/60%2-1)),o=t-a,n=[[a,r,0],[r,a,0],[0,a,r],[0,r,a],[r,0,a],[a,0,r]],[s,c,l]=n[Math.floor(i%360/60)];return nt((s+o)*255,(c+o)*255,(l+o)*255)}function ct(i){const e=document.createElement("div");e.className="cp",e.innerHTML=`
    <div class="cp-sv" tabindex="0" role="slider" aria-label="明暗与浓淡" aria-valuemin="0" aria-valuemax="100">
      <i class="cp-dot"></i>
    </div>
    <div class="cp-hue" tabindex="0" role="slider" aria-label="色相" aria-valuemin="0" aria-valuemax="359">
      <i class="cp-knob"></i>
    </div>
    <label class="cp-row"><span>#</span><input class="cp-hex" maxlength="7" spellcheck="false" autocomplete="off" aria-label="十六进制颜色"></label>
  `;const t=e.querySelector(".cp-sv"),a=e.querySelector(".cp-dot"),r=e.querySelector(".cp-hue"),o=e.querySelector(".cp-knob"),n=e.querySelector(".cp-hex");let s={h:16,s:.6,v:.8},c=!1;function l(m=!1){const u=st(s);t.style.background=`hsl(${s.h} 100% 50%)`,a.style.left=`${s.s*100}%`,a.style.top=`${(1-s.v)*100}%`,a.style.background=u,o.style.left=`${s.h/360*100}%`,o.style.background=`hsl(${s.h} 100% 50%)`,t.setAttribute("aria-valuetext",`明度 ${Math.round(s.v*100)}，饱和 ${Math.round(s.s*100)}`),r.setAttribute("aria-valuenow",String(Math.round(s.h))),c||(n.value=u.slice(1)),i(u,m)}function h(m,u,y){const v=u.getBoundingClientRect();y?s.h=z((m.clientX-v.left)/v.width*360,0,359.9):(s.s=z((m.clientX-v.left)/v.width,0,1),s.v=z(1-(m.clientY-v.top)/v.height,0,1))}function w(m,u){m.addEventListener("pointerdown",y=>{y.preventDefault(),m.setPointerCapture(y.pointerId),h(y,m,u),l();const v=R=>{h(R,m,u),l()},k=()=>{m.removeEventListener("pointermove",v),m.removeEventListener("pointerup",k),m.removeEventListener("pointercancel",k),l(!0)};m.addEventListener("pointermove",v),m.addEventListener("pointerup",k),m.addEventListener("pointercancel",k)})}w(t,!1),w(r,!0);const x=m=>u=>{const y=u.shiftKey?8:2;if(m){(u.key==="ArrowLeft"||u.key==="ArrowRight")&&(u.preventDefault(),s.h=(s.h+(u.key==="ArrowRight"?y:-y)+360)%360,l());return}if(u.key==="ArrowLeft")s.s=z(s.s-y/100,0,1);else if(u.key==="ArrowRight")s.s=z(s.s+y/100,0,1);else if(u.key==="ArrowUp")s.v=z(s.v+y/100,0,1);else if(u.key==="ArrowDown")s.v=z(s.v-y/100,0,1);else return;u.preventDefault(),l()};return t.addEventListener("keydown",x(!1)),r.addEventListener("keydown",x(!0)),n.addEventListener("input",()=>{c=!0}),n.addEventListener("change",()=>{c=!1;const m=oe(n.value);m&&(s=ye(m)),l(!0)}),{el:e,setValue(m){s=ye(m),l(!1)}}}const X=[{id:"ark",name:"火山方舟",baseUrl:"https://ark.cn-beijing.volces.com/api/v3",keyPlace:"火山方舟",keyPlaceholder:"粘贴火山方舟的 API Key",models:[{id:"doubao-seed-2-1-pro-260915",name:"深度版",desc:"复杂题、长解释，回答最细"},{id:"doubao-seed-2-1-lite-260915",name:"均衡版",desc:"日常答疑够用，速度与质量平衡"},{id:"doubao-seed-2-1-turbo-260628",name:"极速版",desc:"最快最省，适合全班轮流提问"}]},{id:"deepseek",name:"DeepSeek",baseUrl:"https://api.deepseek.com/v1",keyPlace:"DeepSeek 开放平台",keyPlaceholder:"粘贴 DeepSeek 的 sk-… Key",models:[{id:"deepseek-flash",name:"极速对话",desc:"快、便宜，适合日常答疑"},{id:"deepseek-v4-pro",name:"深度推理",desc:"先推理再答，难题更准，慢一些"}]}],we=i=>{var e;return(e=X.find(t=>t.id===i))!=null?e:X[0]},lt=[{id:"warm",name:"米黄",colors:["#FBF7EF","#C96F4A"]},{id:"ink",name:"宣纸墨绿",colors:["#F5F1E6","#2F6B4F"]},{id:"lab",name:"深蓝青",colors:["#101A2B","#4CC9F0"]}],dt=[{id:"floating",name:"悬浮球"},{id:"sidebar",name:"右侧栏"},{id:"inline",name:"嵌在页面里"}],pt=[{id:"auto",name:"自动"},{id:"compact",name:"紧凑"},{id:"comfortable",name:"投屏"}],ht=[{id:"right",name:"右下"},{id:"left",name:"左下"}],ut=["#C96F4A","#2F6B4F","#3A6EA5","#7A4FB5","#B23A48","#D08A2A","#2B2B2B","#4CC9F0"],ft=["小学","初中","高中","大学"],mt=["语文","数学","英语","物理","化学","生物","历史","地理","政治","科学","信息技术","音乐","美术"],ke=i=>JSON.parse(JSON.stringify(i)),q=F,P=(i,e,t="")=>`<div class="field"><label>${i}</label>${e}${t?`<div class="hint">${t}</div>`:""}</div>`,U=(i,e,t="",a="text")=>`<input name="${i}" type="${a}" value="${q(e)}" placeholder="${q(t)}" spellcheck="false" autocomplete="off">`,W=(i,e,t,a)=>`<div class="switch"><span>${e}${t?`<small>${t}</small>`:""}</span><button class="toggle" data-toggle="${i}" aria-checked="${a}" role="switch"></button></div>`,H=(i,e,t,a="")=>`<div class="seg" data-seg="${i}" ${a}>${e.map(r=>{const o=r.colors&&r.colors.length===2?`<span class="dots"><i style="background:${r.colors[0]};box-shadow:inset 0 0 0 1px rgba(0,0,0,.12)"></i><i style="background:${r.colors[1]}"></i></span>`:"";return`<button type="button" data-seg-val="${r.id}" aria-pressed="${t===r.id}">${o}${r.name}</button>`}).join("")}</div>`,$e=(i,e,t,a,r,o,n)=>`<div class="range"><span>${o}</span><input name="${i}" type="range" min="${t}" max="${a}" step="${r}" value="${e}"><span>${n}</span></div>`;function gt(i){const{sheet:e}=i;let t="model",a=B(),r=null,o=null;function n(){const p=S=>e.querySelector(`[name="${S}"]`),d=(S,L)=>{const A=p(S);return A&&"value"in A?A.value:L},f=(S,L)=>{const A=Number(d(S,""));return Number.isFinite(A)&&d(S,"")!==""?A:L},g=(S,L)=>{const A=e.querySelector(`[data-toggle="${S}"]`);return A?A.getAttribute("aria-checked")==="true":L},b=a;a=Y({llm:{provider:b.llm.provider,apiKey:d("llm.apiKey",b.llm.apiKey),model:d("llm.model",b.llm.model),baseUrl:d("llm.baseUrl",b.llm.baseUrl),temperature:f("llm.temperature",b.llm.temperature),thinking:g("llm.thinking",b.llm.thinking)},voice:{mode:d("voice.mode",b.voice.mode),workerUrl:d("voice.workerUrl",b.voice.workerUrl),apiKey:d("voice.apiKey",b.voice.apiKey),appId:d("voice.appId",b.voice.appId),voiceType:d("voice.voiceType",b.voice.voiceType),speed:f("voice.speed",b.voice.speed),autoRead:g("voice.autoRead",b.voice.autoRead)},persona:{name:d("persona.name",b.persona.name),avatar:b.persona.avatar,greeting:d("persona.greeting",b.persona.greeting)},behavior:{gradeLevel:d("behavior.gradeLevel",b.behavior.gradeLevel),subject:d("behavior.subject",b.behavior.subject),courseContext:d("behavior.courseContext",b.behavior.courseContext),contextSelector:d("behavior.contextSelector",b.behavior.contextSelector),socratic:g("behavior.socratic",b.behavior.socratic),allowGeneral:g("behavior.allowGeneral",b.behavior.allowGeneral)},appearance:{theme:b.appearance.theme,layout:b.appearance.layout,density:b.appearance.density,position:b.appearance.position,accent:b.appearance.accent},quickPrompts:b.quickPrompts,quickCount:f("quickCount",b.quickCount)},b)}function s(){return`<div class="tabs" role="tablist">${[["model","模型"],["voice","语音"],["persona","角色"],["look","外观"]].map(([d,f])=>`<button class="tab" role="tab" data-tab="${d}" aria-selected="${t===d}">${f}</button>`).join("")}</div>`}function c(){const p=a,d=we(p.llm.provider),f=d.models.map(g=>{const b=p.llm.model===g.id;return`<button type="button" class="card" role="radio" data-model="${g.id}" aria-checked="${b}">
        <span><b>${g.name}</b><small>${g.desc}</small></span>
        <span class="tick">${I.check}</span>
      </button>`}).join("");return`<section data-panel="model" ${t==="model"?"":"hidden"}>
      <div class="field">
        <label>用哪家的模型</label>
        <div class="seg" data-provider-group>
          ${X.map(g=>`<button type="button" data-provider="${g.id}" aria-pressed="${g.id===d.id}">${g.name}</button>`).join("")}
        </div>
      </div>
      ${P("API Key",U("llm.apiKey",p.llm.apiKey,d.keyPlaceholder,"password"))}
      <div class="testline"><button class="btn" data-test="llm">测试连接</button><span class="result"></span></div>
      <details class="fold">
        <summary>还没有 Key？${d.id==="deepseek"?"两步":"三步"}拿到</summary>
        ${d.id==="deepseek"?`<ol>
          <li>手机号登录 <a href="https://platform.deepseek.com/" target="_blank" rel="noreferrer">DeepSeek 开放平台</a>，在「充值」里充一点余额（按量扣，几块钱能问很多次）。</li>
          <li>左侧「API keys」→「创建 API key」，复制那串 <code>sk-…</code>，粘到上面。</li>
        </ol>
        <p class="hint">DeepSeek 不用实名认证、不用开通模型，这是它比方舟省事的地方；Key 只存在这台电脑的浏览器里。</p>`:`<ol>
          <li>手机号登录 <a href="https://www.volcengine.com/" target="_blank" rel="noreferrer">火山引擎</a>，先在右上角「认证享权益」完成实名认证——不认证开不了模型。</li>
          <li>进 <a href="https://console.volcengine.com/ark" target="_blank" rel="noreferrer">火山方舟控制台</a>，左侧「API Key 管理」→「创建 API Key」，复制那串字符（一个账号最多 50 个）。</li>
          <li>左侧「开通管理」里开通要用的豆包模型（新账号有免费额度），回到这里粘贴。</li>
        </ol>
        <p class="hint">Key 属于当前项目，换项目要重新建；只存在这台电脑的浏览器里，同域名下的其它课件不用再填。</p>`}
      </details>
      <div class="field">
        <label>用哪个模型</label>
        <div class="cards" role="radiogroup">${f}</div>
      </div>
      <details class="fold">
        <summary>高级设置</summary>
        <div class="field">
          <label>模型 ID</label>
          <input name="llm.model" value="${q(p.llm.model)}" list="ea-models" spellcheck="false" autocomplete="off">
          <datalist id="ea-models">${X.flatMap(g=>g.models).map(g=>`<option value="${g.id}">${g.name}</option>`).join("")}</datalist>
          <div class="hint">模型的准确名字，形如 ${d.id==="deepseek"?"deepseek-flash":"doubao-seed-…"}</div>
        </div>
        ${P("接口地址",U("llm.baseUrl",p.llm.baseUrl,d.baseUrl))}
        <div class="field">
          <label>回答风格</label>
          ${$e("llm.temperature",p.llm.temperature,0,1,.1,"稳妥","发散")}
          <div class="hint">偏左更稳、更像标准答案；偏右更活泼。教学答疑建议偏左。</div>
        </div>
        ${W("llm.thinking","先想再答","回答前先推理一遍，复杂题更稳，但要多等十几秒",p.llm.thinking)}
      </details>
    </section>`}function l(){const p=a,d=p.voice.mode,f=!!p.voice.workerUrl.trim(),g={auto:f?"用方舟的语音模型（和文字对话同一个 Key）；服务不通时退回火山 Worker。":"用方舟的语音模型，和文字对话同一个 Key，不用另配服务；没填 Key 时先用浏览器自带。",volc:"走自建的 Worker，用豆包语音 3.0 的音色和流式识别；要先部署 server/worker。",browser:"用浏览器自带的识别与朗读。没声音就换 Edge 打开，或在系统里装中文语音包。",off:"语音输入与朗读都已关闭，只保留文字对话。"},b=`<details class="fold"${d==="volc"&&!f?" open":""}>
      <summary>火山语音服务（可选）</summary>
      ${P("服务地址",U("voice.workerUrl",p.voice.workerUrl,"https://xxx.workers.dev"),"只有选了「火山语音」才需要。做这个网页的人部署一次 server/worker，把地址填在这里，学生和任课老师都不用管。")}
      ${P("语音 Key",U("voice.apiKey",p.voice.apiKey,"豆包语音的 API Key","password"))}
      ${P("AppID",U("voice.appId",p.voice.appId,"旧版控制台的 appid，可留空"))}
      ${P("音色",U("voice.voiceType",p.voice.voiceType,"zh_female_tianmeitaozi_mars_bigtts"))}
      <div class="testline"><button class="btn" data-test="voice">测试连接</button><span class="result"></span></div>
    </details>`;return`<section data-panel="voice" ${t==="voice"?"":"hidden"}>
      <div class="field"><label>语音方式</label>${H("voice.mode",[{id:"auto",name:"自动"},{id:"volc",name:"火山语音"},{id:"browser",name:"浏览器自带"},{id:"off",name:"关闭"}],d)}
        <div class="hint">${g[d]||g.auto}</div>
      </div>
      ${b}
      <div class="testline" style="margin-top:14px"><button class="btn" data-act="speak-test">试听一句</button><span class="result">听一听这台电脑读得清不清楚</span></div>
      ${W("voice.autoRead","自动朗读回复","回答完就念出来，教室里不用盯屏幕",p.voice.autoRead)}
      <div class="field" style="margin-top:12px">
        <label>语速</label>
        ${$e("voice.speed",p.voice.speed,.5,2,.1,"慢","快")}
      </div>
    </section>`}function h(){const p=a,d=!!p.persona.avatar;return`<section data-panel="persona" ${t==="persona"?"":"hidden"}>
      <div class="field">
        <label>头像</label>
        <button type="button" class="avatar-pick" data-act="avatar" data-img="${d}"
          style="background-image:url(&quot;${q(d?p.persona.avatar:fe)}&quot;)"
          aria-label="更换头像"></button>
      </div>
      ${P("名字",U("persona.name",p.persona.name,"小语老师"))}
      <div class="field">
        <label>开场白</label>
        <textarea name="persona.greeting" rows="4" placeholder="第一句话说什么">${q(p.persona.greeting)}</textarea>
      </div>
      <div class="field">
        <label>学段与学科</label>
        <div class="row">
          <input name="behavior.gradeLevel" value="${q(p.behavior.gradeLevel)}" list="ea-grades" placeholder="学段" spellcheck="false">
          <input name="behavior.subject" value="${q(p.behavior.subject)}" list="ea-subjects" placeholder="学科" spellcheck="false">
        </div>
        <datalist id="ea-grades">${ft.map(f=>`<option value="${f}">`).join("")}</datalist>
        <datalist id="ea-subjects">${mt.map(f=>`<option value="${f}">`).join("")}</datalist>
      </div>
      <div class="field">
        <label>本课要点</label>
        <textarea name="behavior.courseContext" placeholder="贴课文、知识点或这一课要讲清的内容，助教会照着讲">${q(p.behavior.courseContext)}</textarea>
      </div>
      <div class="field">
        <label>读页面上的哪一块</label>
        <div class="picked">
          <button class="btn" data-act="pick">在页面上点选</button>
          <input name="behavior.contextSelector" value="${q(p.behavior.contextSelector)}" placeholder="不限（读整页）" spellcheck="false" style="flex:1;min-width:0">
        </div>
        <div class="hint">点一下按钮，再在页面上点你想让我读的那块。</div>
      </div>
      ${W("behavior.socratic","苏格拉底式","先给提示，不直接报答案",p.behavior.socratic)}
      ${W("behavior.allowGeneral","允许聊课外话题","关掉后跑题会被拉回本课",p.behavior.allowGeneral)}
    </section>`}function w(){const p=a,d=ut.map(f=>`<button type="button" class="swatch" data-swatch="${f}" aria-pressed="${p.appearance.accent.toLowerCase()===f.toLowerCase()}" style="background:${f}" aria-label="主色 ${f}"></button>`).join("");return`<section data-panel="look" ${t==="look"?"":"hidden"}>
      <div class="field"><label>主题</label>${H("appearance.theme",lt,p.appearance.theme)}</div>
      <div class="field"><label>怎么出现</label>${H("appearance.layout",dt,p.appearance.layout)}</div>
      <div class="field"><label>大小</label>${H("appearance.density",pt,p.appearance.density)}</div>
      <div class="field"><label>位置</label>${H("appearance.position",ht,p.appearance.position,p.appearance.layout==="inline"?'data-disabled="true"':"")}</div>
      <div class="field">
        <label>主色</label>
        <div class="cpwrap">
          <div class="swatches">
            ${d}
            <button type="button" class="swatch custom" data-act="pickcolor" aria-label="自定义主色" style="${p.appearance.accent?`background:${q(p.appearance.accent)}`:""}"></button>
          </div>
        </div>
        <div class="hint">点亮一个色块就换主色；彩色圈可以自己调，改完点旁边关闭。</div>
      </div>
      <div class="field">
        <label>快捷问题</label>
        <select name="quickCount">
          ${[0,1,2,3,4].map(f=>`<option value="${f}" ${p.quickCount===f?"selected":""}>${f?`${f} 条`:"不显示"}</option>`).join("")}
        </select>
        <div class="hint">显示在对话框上沿的右侧，内容由模型按本课内容自动拟。</div>
      </div>
      <div class="switch"><span>清空这一页的对话<small>只删本机记录</small></span><button class="btn ghost" data-act="clear">清空</button></div>
    </section>`}function x(){return`
      <div class="sheet-head">
        <button class="icon" data-act="close" aria-label="返回">${I.back}</button>
        <b>设置</b>
        <span style="flex:1"></span>
        <button class="icon" data-act="export" title="导出配置">${I.download}</button>
        <button class="icon" data-act="import" title="导入配置">${I.upload}</button>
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
    `}function m(){ee(),e.innerHTML=x()}function u(){i.onPreview(a)}function y(p,d){const[f,g]=p.split(".");a[f][g]=d,a=Y(a,a),m(),u()}function v(){const p=de(a),d=new Blob([JSON.stringify(p,null,2)],{type:"application/json"}),f=URL.createObjectURL(d),g=document.createElement("a");g.href=f,g.download="edu-agent-config.json",g.click(),setTimeout(()=>URL.revokeObjectURL(f),1e3),i.onToast("已导出（不含密钥）")}function k(){const p=e.querySelector('[data-act="file"]');p&&(p.value="",p.click(),p.onchange=async()=>{var f;const d=(f=p.files)==null?void 0:f[0];if(d)try{const g=JSON.parse(await d.text());a=Y(g,a),m(),u(),i.onToast("配置已读入，点保存生效")}catch{i.onToast("这个文件不是有效的配置")}})}async function R(p){const d=URL.createObjectURL(p);try{const f=await new Promise((O,$)=>{const M=new Image;M.onload=()=>O(M),M.onerror=()=>$(new Error("这张图片读不出来")),M.src=d}),g=128,b=document.createElement("canvas");b.width=g,b.height=g;const S=b.getContext("2d");if(!S)throw new Error("这个浏览器不支持图片处理");const L=Math.max(g/f.width,g/f.height),A=f.width*L,j=f.height*L;return S.drawImage(f,(g-A)/2,(g-j)/2,A,j),b.toDataURL("image/webp",.85)}finally{URL.revokeObjectURL(d)}}e.addEventListener("keydown",p=>{p.key==="Escape"&&e.querySelector(".cp")&&(p.stopPropagation(),ee())});function At(){const p=e.querySelector('[data-act="avatar-file"]');p&&(p.value="",p.click(),p.onchange=async()=>{var f;const d=(f=p.files)==null?void 0:f[0];if(d)try{a.persona.avatar=await R(d),m(),u()}catch(g){i.onToast(g.message)}})}async function Ct(p){var b;const d=(b=e.querySelector(`[data-test="${p}"]`))==null?void 0:b.parentElement,f=d==null?void 0:d.querySelector(".result"),g=d==null?void 0:d.querySelector("button");if(!(!f||!g)){n(),f.className="result",f.textContent="检查中…",g.disabled=!0;try{if(p==="llm")await De(a),f.classList.add("ok"),f.innerHTML=I.check;else{const S=await at(a.voice.workerUrl);f.classList.add("ok"),f.textContent=S.voice?"服务在线":"在线，但语音未配置"}}catch(S){f.classList.add("bad"),f.textContent=S.message}finally{g.disabled=!1}}}e.addEventListener("input",p=>{const d=p.target;d.closest("[data-cp]")||(n(),(t==="persona"||t==="look"||d.matches('[name^="llm."]'))&&u())}),e.addEventListener("change",()=>{n(),u()}),e.addEventListener("click",p=>{var O;const d=p.target.closest("[data-act],[data-tab],[data-test],[data-toggle],[data-seg-val],[data-model],[data-swatch],[data-provider]");if(!d)return;const f=d.dataset.tab;if(f){n(),t=f,m();return}if(d.dataset.toggle){const $=d.getAttribute("aria-checked")!=="true";d.setAttribute("aria-checked",String($)),n(),u();return}const b=d.dataset.segVal;if(b){const $=(O=d.parentElement)==null?void 0:O.dataset.seg;if(!$||$==="appearance.position"&&a.appearance.layout==="inline")return;y($,b);return}const S=d.dataset.provider;if(S==="ark"||S==="deepseek"){n();const $=we(S);a.llm.provider=$.id,a.llm.baseUrl=$.baseUrl,$.models.some(M=>M.id===a.llm.model)||(a.llm.model=$.models[0].id),m(),u();return}const L=d.dataset.model;if(L){n(),a.llm.model=L,m(),u();return}const A=d.dataset.swatch;if(A){a.appearance.accent=A,n(),m(),u();return}const j=d.dataset.test;if(j==="llm"||j==="voice"){Ct(j);return}switch(d.dataset.act){case"close":Ee();break;case"save":{ee(),n(),i.onSave(a),e.hidden=!0,i.onToast("已保存");break}case"reset":{const $=B(),M={...a.llm,...a.voice};a={...$,llm:{...$.llm,apiKey:M.apiKey},voice:{...$.voice,apiKey:M.apiKey,appId:M.appId},persona:{...$.persona,avatar:a.persona.avatar}},m(),u(),i.onToast("已恢复默认，点保存生效");break}case"clear":i.onClearChat(),i.onToast("对话已清空");break;case"export":v();break;case"import":k();break;case"avatar":At();break;case"speak-test":i.onSpeak("同学们好，我是这节课的助教，有不懂的地方可以直接问我。");break;case"pickcolor":{It();break}case"pick":{i.onToast("把鼠标移到页面上，点一下要读的那块；Esc 取消"),rt().then($=>{$&&(a.behavior.contextSelector=$.selector,m(),u(),i.onToast(`已选中：${$.label}`))});break}}});function ee(){e.querySelectorAll(".cp").forEach(p=>p.remove())}function It(){var L;const p=e.querySelector('[data-act="pickcolor"]');if(!p)return;if(e.querySelector(".cp")){ee();return}if(!o){let A=0;o=ct((j,O)=>{if(a.appearance.accent=j,p.style.background=j,e.querySelectorAll(".swatch").forEach($=>{$.classList.contains("custom")||$.setAttribute("aria-pressed","false")}),O){u();return}A||(A=requestAnimationFrame(()=>{A=0,u()}))})}const d=e,f=p.getBoundingClientRect(),g=d.getBoundingClientRect();o.el.style.position="absolute";const b=o.el.getBoundingClientRect().width||234,S=Math.min(Math.max(8,f.left-g.left-130),Math.max(8,g.width-b-10));o.el.style.left=`${S}px`,o.el.style.top=`${f.bottom-g.top+8}px`,d.append(o.el),o.setValue((L=oe(a.appearance.accent))!=null?L:"#C96F4A")}function Ee(){r&&i.onRestore(r),e.hidden=!0}function Tt(){a=ke(i.getConfig()),r=ke(a),m(),e.hidden=!1}function Lt(){Ee()}function Ft(){return!e.hidden}return{open:Tt,close:Lt,isOpen:Ft}}const bt=16e3,vt=60;class xt{constructor(){this.ctx=null,this.stream=null,this.source=null,this.node=null,this.chunks=[],this.startedAt=0,this.timer=0,this.limitHit=!1,this.recording=!1}get isRecording(){return this.recording}get seconds(){return this.recording?(performance.now()-this.startedAt)/1e3:0}async start(){var n;if(this.recording)return;if(!((n=navigator.mediaDevices)!=null&&n.getUserMedia))throw new Error("这个浏览器不支持录音。");let e;try{e=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:!0,noiseSuppression:!0}})}catch{throw new Error("没有拿到麦克风权限，检查浏览器地址栏的授权。")}const t=window.AudioContext||window.webkitAudioContext,a=new t,r=a.createMediaStreamSource(e),o=a.createScriptProcessor(4096,1,1);this.chunks=[],this.limitHit=!1,this.stream=e,this.ctx=a,this.source=r,this.node=o,o.onaudioprocess=s=>{if(!this.recording)return;const c=s.inputBuffer.getChannelData(0);if(this.chunks.push(new Float32Array(c)),this.onlevel){let l=0;for(let h=0;h<c.length;h+=4)l+=c[h]*c[h];this.onlevel(Math.sqrt(l/(c.length/4)))}},r.connect(o),o.connect(a.destination),await a.resume(),this.recording=!0,this.startedAt=performance.now(),this.timer=window.setTimeout(()=>{var s;this.limitHit=!0,(s=this.onlimit)==null||s.call(this)},vt*1e3)}stop(){var t,a;const e=(a=(t=this.ctx)==null?void 0:t.sampleRate)!=null?a:48e3;return this.teardown(),yt(this.chunks,e,bt)}cancel(){this.teardown(),this.chunks=[]}get hitLimit(){return this.limitHit}teardown(){var e,t,a,r;this.recording=!1,window.clearTimeout(this.timer);try{(e=this.node)==null||e.disconnect(),(t=this.source)==null||t.disconnect()}catch{}(a=this.stream)==null||a.getTracks().forEach(o=>o.stop()),(r=this.ctx)==null||r.close().catch(()=>{}),this.node=null,this.source=null,this.stream=null,this.ctx=null}}function yt(i,e,t){const a=i.reduce((c,l)=>c+l.length,0);if(!a)return new Int16Array(0);const r=new Float32Array(a);let o=0;for(const c of i)r.set(c,o),o+=c.length;const n=e/t,s=new Int16Array(Math.floor(a/n));for(let c=0;c<s.length;c++){const l=Math.floor(c*n),h=Math.min(a,Math.floor((c+1)*n));let w=0;for(let u=l;u<h;u++)w+=r[u];const x=w/Math.max(1,h-l),m=Math.max(-1,Math.min(1,x));s[c]=m<0?m*32768:m*32767}return s}function Se(){var e,t;const i=window;return(t=(e=i.SpeechRecognition)!=null?e:i.webkitSpeechRecognition)!=null?t:null}function wt(){return Se()!==null}class kt{constructor(){this.rec=null}start(e){const t=Se();if(!t)return e.onError("这个浏览器不支持语音识别，请在设置里改用火山语音。"),!1;this.stop();const a=new t;this.rec=a,a.lang="zh-CN",a.interimResults=!0,a.continuous=!1,a.maxAlternatives=1;let r="";a.onresult=o=>{var s,c;let n="";for(let l=o.resultIndex;l<o.results.length;l++){const h=o.results[l],w=(c=(s=h[0])==null?void 0:s.transcript)!=null?c:"";h.isFinal?r+=w:n+=w}e.onInterim((r+n).trim())},a.onerror=o=>{var s;const n=(s=o.error)!=null?s:"";n==="not-allowed"||n==="service-not-allowed"?e.onError("麦克风被拒绝，检查浏览器授权。"):n==="network"?e.onError("浏览器识别连不上服务（国内常见），请在设置里改用火山语音。"):n==="no-speech"?e.onError("没听清，再说一次。"):n&&n!=="aborted"&&e.onError(`语音识别失败：${n}`)},a.onend=()=>{this.rec=null,r.trim()&&e.onFinal(r.trim())};try{a.start()}catch{return e.onError("识别器启动失败，稍后再试。"),!1}return!0}stop(){var e;try{(e=this.rec)==null||e.stop()}catch{}this.rec=null}}async function $t(i,e){var s;const t=i.voice.workerUrl.replace(/\/+$/,"");if(!t)throw new Error("还没有填语音服务地址。");if(!i.voice.apiKey)throw new Error("还没有填语音 API Key。");const a={"Content-Type":"application/octet-stream","x-tt-voice-key":i.voice.apiKey};i.voice.appId&&(a["x-tt-appid"]=i.voice.appId);let r;try{r=await fetch(`${t}/asr?rate=16000&format=pcm&channels=1`,{method:"POST",headers:a,body:e.buffer.slice(e.byteOffset,e.byteOffset+e.byteLength)})}catch{throw new Error("连不上语音服务，检查 Worker 地址是否可访问。")}const o=await r.json().catch(()=>({}));if(!r.ok)throw new Error(o.error||o.detail||`语音识别失败（${r.status}）`);const n=((s=o.text)!=null?s:"").trim();if(!n)throw new Error("没有识别到内容，靠近麦克风再说一次。");return n}const ne=()=>typeof crypto!="undefined"&&"randomUUID"in crypto?crypto.randomUUID():`${Date.now().toString(36)}-${Math.random().toString(36).slice(2,8)}`,St=`
<div class="wrap" data-theme="warm" data-mode="float" data-pos="right" data-density="compact" data-open="false">
  <button class="launcher" data-act="launcher" aria-label="打开助教">
    ${I.chat}
    <span class="badge" hidden></span>
  </button>
  <section class="panel" role="dialog" aria-label="助教">
    <header class="head">
      <div class="avatar"></div>
      <div class="who">
        <b></b>
        <span class="state" data-busy="false"><i class="dot"></i><span class="state-text"></span></span>
      </div>
      <button class="icon" data-act="settings" aria-label="设置">${I.gear}</button>
      <button class="icon" data-act="close" aria-label="收起">${I.close}</button>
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
        <button class="icon mic" data-act="mic" aria-label="语音输入">${I.mic}</button>
        <button class="icon send" data-act="send" aria-label="发送">${I.send}</button>
      </div>
      <div class="foot" hidden></div>
    </div>
    <div class="toast" role="status"></div>
    <div class="sheet" hidden></div>
  </section>
</div>`;class Z extends HTMLElement{constructor(){super(...arguments),this.cfg=B(),this.messages=[],this.controller=null,this.streamingId=null,this.recorder=new xt,this.asr=new kt,this.recState="idle",this.recTimer=0,this.rafId=0,this.nearBottom=!0,this.mounted=!1,this.speakingId=null,this.toastTimer=0,this.quickItems=[],this.quickToken=0}static get observedAttributes(){return["layout","theme","density","position","accent","provider","name","greeting","context-selector","worker-url","config","open"]}connectedCallback(){if(this.mounted)return;this.mounted=!0;const e=this.attachShadow({mode:"open"});e.innerHTML=`<style>${Ye}</style>${St}`,this.wrap=e.querySelector(".wrap"),this.panel=e.querySelector(".panel"),this.log=e.querySelector(".log"),this.input=e.querySelector("textarea"),this.sendBtn=e.querySelector('[data-act="send"]'),this.micBtn=e.querySelector('[data-act="mic"]'),this.jumpBtn=e.querySelector(".jump"),this.recbar=e.querySelector(".recbar"),this.recTime=e.querySelector(".rec-time"),this.wave=e.querySelector(".wave"),this.toastEl=e.querySelector(".toast"),this.foot=e.querySelector(".foot"),this.state=e.querySelector(".state"),this.stateText=e.querySelector(".state-text"),this.nameEl=e.querySelector(".who b"),this.avatarEl=e.querySelector(".avatar"),this.quickEl=e.querySelector(".quickbar");for(let t=0;t<14;t++)this.wave.append(document.createElement("i"));this.speaker=new tt(()=>this.cfg),this.speaker.onstate=()=>this.updateStatus(),this.speaker.onerror=t=>this.toast(t),this.settings=gt({sheet:e.querySelector(".sheet"),getConfig:()=>this.cfg,onSave:t=>{this.cfg=t,ze(t),this.updateChrome(),this.renderLog(),this.resetQuick()},onPreview:t=>{this.cfg=t,this.updateChrome(),this.renderQuick()},onRestore:t=>{this.cfg=t,this.updateChrome(),this.renderLog()},onToast:t=>this.toast(t),onClearChat:()=>this.clearAll(),onSpeak:t=>{this.speaker.speak(t)}}),e.addEventListener("click",t=>this.onClick(t)),this.input.addEventListener("input",()=>this.resizeInput()),this.input.addEventListener("keydown",t=>this.onKeydown(t)),this.log.addEventListener("scroll",()=>this.onScroll()),this.panel.addEventListener("click",t=>{t.target===this.panel&&t.stopPropagation()}),this.recorder.onlevel=t=>this.paintWave(t),this.recorder.onlimit=()=>this.stopRecording(),window.addEventListener("resize",()=>{this.updateChrome()}),this.initConfig(),this.restoreChat(),this.updateChrome(),this.renderLog(),this.resetQuick(),(this.cfg.appearance.layout==="inline"||this.hasAttribute("open"))&&this.open()}disconnectedCallback(){var e,t;(e=this.controller)==null||e.abort(),(t=this.speaker)==null||t.stop(),this.recorder.cancel(),this.asr.stop(),window.clearInterval(this.recTimer)}attributeChangedCallback(e,t,a){if(this.mounted){if(e==="config"){this.loadConfigFile();return}if(e==="open"){a===null?this.close():this.open();return}this.applyAttributes(),this.updateChrome()}}open(){this.wrap.dataset.open="true",this.scrollToBottom(),setTimeout(()=>this.input.focus({preventScroll:!0}),80)}close(){this.wrap.dataset.open="false",this.speaker.stop(),this.speakingId=null}async send(e){const t=(e!=null?e:this.input.value).trim();if(!t||this.streamingId)return;if(!this.cfg.llm.apiKey){this.toast("先在设置里填模型 API Key"),this.settings.open();return}this.speaker.stop(),this.speakingId=null;const a={id:ne(),role:"user",content:t,status:"done",at:Date.now()},r={id:ne(),role:"assistant",content:"",status:"streaming",at:Date.now()};this.messages.push(a,r),this.input.value="",this.resizeInput(),this.renderLog(),this.scrollToBottom(),await this.run(r)}clear(){this.clearAll()}configure(e){this.cfg=_(this.cfg,e),this.updateChrome(),this.renderLog()}exportConfig(){return JSON.stringify(de(this.cfg),null,2)}selfTest(){const e=this.shadowRoot;return{registered:customElements.get("edu-agent")===Z,mounted:this.isConnected,launcher:!!(e!=null&&e.querySelector(".launcher")),panel:!!(e!=null&&e.querySelector(".panel")),composer:!!(e!=null&&e.querySelector("textarea")),provider:this.cfg.llm.provider,model:this.cfg.llm.model,hasKey:!!this.cfg.llm.apiKey,voice:D(this.cfg)}}initConfig(){this.cfg=B(),this.applyAttributes(),this.cfg=this.withLocal(this.cfg),this.loadConfigFile()}withLocal(e){let t=e;const a=Be();a&&(t=_(t,a));const r=je();return r&&(t=_(t,r)),t}async loadConfigFile(){const e=this.getAttribute("config");if(e)try{const t=await fetch(e);if(!t.ok)return;const a=await t.json();a!=null&&a.llm&&delete a.llm.apiKey,a!=null&&a.voice&&delete a.voice.apiKey;const r=B(),o={layout:this.getAttribute("layout"),theme:this.getAttribute("theme")},n=_(r,a);o.layout&&(n.appearance.layout=o.layout),o.theme&&(n.appearance.theme=o.theme),this.cfg=this.withLocal(n),this.applyAttributes(),this.updateChrome(),this.renderLog()}catch{}}applyAttributes(){const e={layout:this.getAttribute("layout"),theme:this.getAttribute("theme"),density:this.getAttribute("density"),position:this.getAttribute("position"),accent:this.getAttribute("accent"),name:this.getAttribute("name")},t={};e.layout&&(t.layout=e.layout),e.theme&&(t.theme=e.theme),e.density&&(t.density=e.density),e.position&&(t.position=e.position),e.accent!==null&&(t.accent=e.accent),e.name&&(this.cfg.persona.name=e.name);const a=this.getAttribute("greeting");a&&(this.cfg.persona.greeting=a);const r=this.getAttribute("context-selector");r!==null&&(this.cfg.behavior.contextSelector=r);const o=this.getAttribute("provider");if(o==="ark"||o==="deepseek"){const s=this.cfg.llm.model.startsWith(o==="deepseek"?"deepseek-":"doubao-");this.cfg.llm.provider=o,this.cfg.llm.baseUrl=o==="deepseek"?"https://api.deepseek.com/v1":"https://ark.cn-beijing.volces.com/api/v3",s||(this.cfg.llm.model=o==="deepseek"?"deepseek-flash":"doubao-seed-2-1-lite-260915")}const n=this.getAttribute("worker-url");n&&(this.cfg.voice.workerUrl=n.replace(/\/+$/,"")),Object.keys(t).length&&(this.cfg=_(this.cfg,{appearance:t}))}updateChrome(){const e=this.cfg.appearance;this.wrap.dataset.theme=e.theme,this.wrap.dataset.mode=e.layout==="floating"?"float":e.layout==="sidebar"?"side":"inline",this.setAttribute("data-mode",e.layout==="floating"?"float":e.layout==="sidebar"?"side":"inline"),this.wrap.dataset.pos=e.position,this.wrap.dataset.density=this.effectiveDensity(),e.accent&&/^#[0-9a-f]{3,8}$/i.test(e.accent)?this.wrap.style.setProperty("--ea-accent",e.accent):this.wrap.style.removeProperty("--ea-accent"),e.layout==="inline"&&(this.wrap.dataset.open="true"),this.nameEl.textContent=this.cfg.persona.name||"助教",this.avatarEl.textContent="",this.avatarEl.style.backgroundImage=`url("${this.cfg.persona.avatar||fe}")`,this.input.placeholder=this.cfg.persona.placeholder,this.foot.hidden=!!this.cfg.llm.apiKey,this.foot.textContent="未配置模型密钥 · 点右上角设置",this.updateStatus()}effectiveDensity(){return this.cfg.appearance.density!=="auto"?this.cfg.appearance.density:window.innerWidth>=1440?"comfortable":"compact"}chatKey(){return`${Ce}:${location.pathname}`}restoreChat(){try{const e=localStorage.getItem(this.chatKey());if(!e)return;const t=JSON.parse(e);if(!Array.isArray(t))return;this.messages=t.filter(a=>a&&(a.role==="user"||a.role==="assistant")&&typeof a.content=="string").map(a=>({...a,status:a.status==="error"||a.status==="streaming"?"done":a.status}))}catch{}}persist(){try{const e=this.messages.filter(t=>t.status!=="streaming").slice(-40);localStorage.setItem(this.chatKey(),JSON.stringify(e))}catch{}}async run(e){const t=new AbortController;this.controller=t,this.streamingId=e.id,this.setBusy(!0),this.renderQuick();const a=this.messages.filter(o=>o.id!==e.id&&o.status!=="error"),r=He(this.cfg,a,ie(this.cfg,document));try{await Oe(this.cfg,r,o=>{e.content+=o,this.schedulePaint(e.id)},t.signal),e.status="done"}catch(o){(o==null?void 0:o.name)==="AbortError"?e.status="stopped":(e.status="error",e.error=(o==null?void 0:o.message)||"出错了",e.content||(e.content=""))}finally{this.controller=null,this.streamingId=null,this.renderLog(),this.persist(),this.setBusy(!1),(e.status==="done"||e.status==="stopped")&&this.refreshQuick(),e.status==="done"&&this.cfg.voice.autoRead&&this.cfg.voice.mode!=="off"&&this.speakMessage(e)}}schedulePaint(e){this.rafId||(this.rafId=requestAnimationFrame(()=>{this.rafId=0,this.paint(e)}))}paint(e){const t=this.messages.find(r=>r.id===e),a=this.log.querySelector(`[data-id="${e}"] .bubble`);!t||!a||(t.status==="error"?a.innerHTML=`<p>${F(t.error||"出错了")}</p>`:!t.content&&t.status==="streaming"?a.innerHTML='<span class="cursor"></span>':a.innerHTML=ue(t.content)+(t.status==="streaming"?'<span class="cursor"></span>':""),this.nearBottom&&this.scrollToBottom())}renderLog(){if(!this.messages.length){this.log.innerHTML=`<div class="empty"><p>${F(this.cfg.persona.greeting)}</p></div>`,this.nearBottom=!0,this.renderQuick();return}const e=this.messages.map((t,a)=>{const r=a===this.messages.length-1,o=t.role==="assistant"&&(r||t.status==="error"),n=this.speakingId===t.id,s=t.role==="assistant"?`<div class="acts">
              <button data-act="copy" data-id="${t.id}">${I.copy}复制</button>
              <button data-act="speak" data-id="${t.id}">${n?I.stop:I.speaker}${n?"停止":"朗读"}</button>
              ${o?`<button data-act="retry" data-id="${t.id}">${I.refresh}重试</button>`:""}
            </div>`:"",c=t.status==="streaming"&&!t.content,l=t.status==="error"?`<p>${F(t.error||"出错了")}</p>`:c?'<span class="thinking">正在想…</span>':ue(t.content)+(t.status==="streaming"?'<span class="cursor"></span>':"");return`<div class="msg ${t.role==="user"?"user":"bot"}${t.status==="error"?" error":""}" data-id="${t.id}"><div class="bubble">${l}</div>${s}</div>`});this.log.innerHTML=e.join(""),this.renderQuick(),this.nearBottom?this.scrollToBottom():this.updateJump(!0)}quickCacheKey(){const e=[this.cfg.behavior.courseContext,this.cfg.persona.greeting,this.cfg.behavior.gradeLevel,this.cfg.behavior.subject,this.cfg.quickCount,ie(this.cfg,document).slice(0,240)].join("|");let t=5381;for(let a=0;a<e.length;a++)t=(t<<5)+t+e.charCodeAt(a)|0;return`edu-agent:quick:v1:${location.pathname}:${Math.abs(t).toString(36)}`}readQuickCache(){try{const e=localStorage.getItem(this.quickCacheKey()),t=e?JSON.parse(e):null;return Array.isArray(t)?t.filter(a=>typeof a=="string").slice(0,4):null}catch{return null}}writeQuickCache(e){try{localStorage.setItem(this.quickCacheKey(),JSON.stringify(e))}catch{}}fallbackQuick(e){return["这一步没听懂","举个例子","用更简单的话说","出两道题练练"].slice(0,e)}renderQuick(){const e=!this.streamingId&&this.quickItems.length>0;this.quickEl.hidden=!e,this.quickEl.innerHTML=e?this.quickItems.map(t=>`<button class="chip" data-quick="${F(t)}">${F(t)}</button>`).join(""):""}resetQuick(){const e=this.cfg.quickPrompts.slice(0,4),t=Math.round(this.cfg.quickCount);if(e.length){this.quickItems=e,this.renderQuick();return}if(!t){this.quickItems=[],this.renderQuick();return}const a=this.readQuickCache();if(a!=null&&a.length){this.quickItems=a,this.renderQuick();return}this.quickItems=this.fallbackQuick(t),this.renderQuick(),this.cfg.llm.apiKey&&this.generateQuick(t,!1)}async refreshQuick(){const e=Math.round(this.cfg.quickCount);if(!e){this.quickItems=[],this.renderQuick();return}if(!this.cfg.llm.apiKey){this.quickItems.length||(this.quickItems=this.cfg.quickPrompts.length?this.cfg.quickPrompts.slice(0,e):this.fallbackQuick(e)),this.renderQuick();return}await this.generateQuick(e,!0)}async generateQuick(e,t){const a=++this.quickToken,r=[...this.messages].reverse().find(n=>n.role==="user"),o=[...this.messages].reverse().find(n=>n.role==="assistant"&&n.content);try{const n=ie(this.cfg,document).slice(0,t?800:1200),s=t?`学生刚问：${((r==null?void 0:r.content)||"").slice(0,120)}
助教刚答：${((o==null?void 0:o.content)||"").replace(/[#*>`]/g,"").slice(0,400)}`:"",l=(await Ne(this.cfg,[{role:"system",content:'你在给一节课堂网页拟"学生接下来最可能点的问题"。只输出问题本身：每行一条，不要编号、不要引号、不要解释，每条不超过 14 个字。'},{role:"user",content:`学段：${this.cfg.behavior.gradeLevel}；学科：${this.cfg.behavior.subject||"未填"}；本课要点：${this.cfg.behavior.courseContext||"未填"}；页面文字：${n}
${s?`
${s}
`:""}
请给出 ${e} 条${t?"这名学生接下来会追问":"学生看完这一页最想问"}的问题。`}])).split(/\r?\n/).map(x=>x.replace(/^[\s\d.、)）\-*>#]+/,"").replace(/^["'“”]|["'“”]$/g,"").trim()).filter(Boolean),h=l.filter(x=>/[？?]$/.test(x)),w=(h.length?h:l.filter(x=>x.length<=20)).slice(0,e);if(a!==this.quickToken||!w.length)return;this.quickItems=w,t||this.writeQuickCache(w),this.renderQuick()}catch{}}scrollToBottom(){this.log.scrollTop=this.log.scrollHeight,this.updateJump(!1)}updateJump(e){this.jumpBtn.hidden=!e,this.jumpBtn.dataset.show=String(e)}onScroll(){const e=this.log.scrollHeight-this.log.scrollTop-this.log.clientHeight;this.nearBottom=e<56,this.updateJump(!this.nearBottom&&this.messages.length>0)}onKeydown(e){e.key==="Enter"&&!e.shiftKey&&!e.isComposing&&(e.preventDefault(),this.send())}resizeInput(){this.input.style.height="auto",this.input.style.height=`${Math.min(132,this.input.scrollHeight)}px`}setBusy(e){this.sendBtn.innerHTML=e?I.stop:I.send,this.sendBtn.dataset.busy=String(e),this.sendBtn.title=e?"停止":"发送",this.state.dataset.busy=String(e),this.updateStatus()}updateStatus(){var a;const e=this.state.dataset.busy==="true",t=(a=this.speaker)==null?void 0:a.speaking;this.stateText.textContent=e?"正在回答":t?"朗读中":"",this.state.style.display=e||t?"inline-flex":"none"}async retry(e){const t=this.messages.findIndex(r=>r.id===e);if(t<0||this.streamingId)return;this.messages=this.messages.slice(0,t);const a={id:ne(),role:"assistant",content:"",status:"streaming",at:Date.now()};this.messages.push(a),this.renderLog(),await this.run(a)}clearAll(){var e;(e=this.controller)==null||e.abort(),this.messages=[],this.streamingId=null;try{localStorage.removeItem(this.chatKey())}catch{}this.renderLog(),this.toast("对话已清空")}async speakMessage(e){if(this.speakingId===e.id&&this.speaker.speaking){this.speaker.stop(),this.speakingId=null,this.renderLog();return}this.speakingId=e.id,this.renderLog(),await this.speaker.speak(e.content),this.speakingId=null,this.renderLog()}async startRecording(){if(this.recState==="idle"){if(this.cfg.voice.mode==="off"){this.toast("语音已关闭，去设置里打开");return}if(this.speaker.stop(),this.speakingId=null,D(this.cfg)==="browser"){if(!wt()){this.toast("这个浏览器不支持语音识别，请在设置里改用火山语音");return}this.setState("recording"),this.input.placeholder="正在听…说完再点一次麦克风",this.asr.start({onInterim:t=>{this.input.value=t,this.resizeInput()},onFinal:t=>{this.input.value=t,this.resizeInput(),this.setState("idle"),this.input.placeholder=this.cfg.persona.placeholder,this.input.focus()},onError:t=>{this.toast(t),this.setState("idle"),this.input.placeholder=this.cfg.persona.placeholder}})||this.setState("idle");return}if(!this.cfg.voice.workerUrl){this.toast("先在设置里填语音服务地址"),this.settings.open();return}try{await this.recorder.start()}catch(e){this.toast(e.message);return}this.setState("recording"),this.recbar.hidden=!1,this.recTime.textContent="0.0s",window.clearInterval(this.recTimer),this.recTimer=window.setInterval(()=>{this.recTime.textContent=`${this.recorder.seconds.toFixed(1)}s`},100)}}stopRecording(){if(this.recState!=="recording")return;if(D(this.cfg)==="browser"){this.asr.stop(),this.setState("idle");return}window.clearInterval(this.recTimer);const e=this.recorder.seconds,t=this.recorder.stop();if(this.recbar.hidden=!0,this.setState("idle"),e<.4||t.length<6400){this.toast("太短了，再说一次");return}this.transcribe(t)}async transcribe(e){this.setState("transcribing"),this.toast("转写中…");try{const t=D(this.cfg)==="ark"?await Ze(this.cfg,e):await $t(this.cfg,e),a=this.input.value.trim();this.input.value=a?`${a} ${t}`:t,this.resizeInput(),this.input.focus()}catch(t){this.toast(t.message)}finally{this.setState("idle")}}cancelRecording(){window.clearInterval(this.recTimer),this.recorder.cancel(),this.asr.stop(),this.recbar.hidden=!0,this.setState("idle")}setState(e){this.recState=e,this.micBtn.dataset.recording=String(e==="recording"),this.micBtn.disabled=e==="transcribing",this.micBtn.title=e==="recording"?"停止录音":"语音输入"}paintWave(e){const t=this.wave.children,a=Math.min(1,e*6);for(let r=0;r<t.length;r++){const o=.35+Math.random()*.65;t[r].style.height=`${Math.max(12,a*o*100)}%`}}onClick(e){var o;const t=e.target.closest("[data-act],[data-quick]");if(!t)return;const a=t.dataset.quick;if(a){this.send(a);return}const r=t.dataset.id;switch(t.dataset.act){case"launcher":this.wrap.dataset.open==="true"?this.close():this.open();break;case"close":this.close();break;case"settings":this.settings.isOpen()?this.settings.close():this.settings.open();break;case"jump":this.scrollToBottom();break;case"send":this.streamingId?(o=this.controller)==null||o.abort():this.send();break;case"mic":this.recState==="recording"?this.stopRecording():this.startRecording();break;case"rec-stop":this.stopRecording();break;case"rec-cancel":this.cancelRecording();break;case"copy":{const n=this.messages.find(s=>s.id===r);n&&this.copy(n.content);break}case"speak":{const n=this.messages.find(s=>s.id===r);n&&this.speakMessage(n);break}case"retry":r&&this.retry(r);break}}async copy(e){try{await navigator.clipboard.writeText(e),this.toast("已复制")}catch{const t=document.createElement("textarea");t.value=e,t.style.position="fixed",t.style.opacity="0",document.body.append(t),t.select();try{document.execCommand("copy"),this.toast("已复制")}catch{this.toast("复制失败")}t.remove()}}toast(e){this.toastEl.textContent=e,this.toastEl.dataset.show="true",window.clearTimeout(this.toastTimer),this.toastTimer=window.setTimeout(()=>{this.toastEl.dataset.show="false"},2600)}}const se="edu-agent";customElements.get(se)||customElements.define(se,Z);const V=i=>i instanceof Element?i:typeof i=="string"?document.querySelector(i):document.querySelector(se),Et={version:"0.1.0",get:V,ask:(i,e)=>{var t,a;return(a=(t=V(e))==null?void 0:t.send(i))!=null?a:Promise.resolve()},open:i=>{var e;return(e=V(i))==null?void 0:e.open()},close:i=>{var e;return(e=V(i))==null?void 0:e.close()},configure:(i,e)=>{var t;return(t=V(e))==null?void 0:t.configure(i)}};return window.EduAgent=Et,J.EduAgentElement=Z,J.defaultConfig=B,Object.defineProperty(J,Symbol.toStringTag,{value:"Module"}),J})({});
