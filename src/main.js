import "./style.css";
const $ = (s, root=document) => root.querySelector(s);
const state = {
  lang: localStorage.getItem("jarvis_lang") || "fa",
  page: "home",
  messages: [],
  busy: false,
  listening: false,
  speaking: false,
  config: { baseUrl: "", model: "", key: "" }
};
const tr = {
  fa: {
    home:"خانه", chat:"گفت‌وگو", voice:"صوتی", tools:"ابزارها", settings:"تنظیمات",
    greeting:"عصر بخیر", subtitle:"همه‌چیز برای شروع آماده است.", online:"آماده به کار",
    core:"هسته هوشمند JARVIS", quick:"دسترسی سریع", ask:"گفت‌وگو با JARVIS",
    voiceMode:"حالت صوتی", newTask:"کار جدید", overview:"نمای کلی امروز",
    tasks:"کارهای فعال", connection:"وضعیت اتصال", chatTitle:"گفت‌وگوی هوشمند",
    chatSub:"هر چیزی می‌خواهی بپرس؛ من آماده‌ام.", placeholder:"پیامت را بنویس…",
    send:"ارسال", voiceTitle:"رابط صوتی", voiceSub:"طبیعی صحبت کن؛ JARVIS پاسخ می‌دهد.",
    start:"شروع مکالمه", stop:"پایان مکالمه", listening:"در حال گوش دادن…",
    voiceHint:"برای شروع، دکمه میکروفون را لمس کن.", settingsTitle:"تنظیمات",
    settingsSub:"اتصال سرویس هوش مصنوعی خودت را مدیریت کن.",
    provider:"اتصال API", base:"آدرس پایه API", key:"کلید API", model:"شناسه مدل",
    save:"ذخیره تنظیمات", test:"آزمایش اتصال", language:"زبان رابط",
    appearance:"ظاهر", dark:"تیره", light:"روشن", security:"امنیت",
    keyHint:"کلید در حافظه همین نشست نگه‌داری می‌شود و در مرورگر ذخیره نمی‌شود.",
    apiHint:"سرور محلی باید اجرا باشد؛ برای استفاده عمومی، سرور را با HTTPS منتشر کن.",
    toolsTitle:"ابزارها", notes:"یادداشت‌ها", reminders:"یادآورها", calendar:"تقویم",
    coming:"این بخش در نسخه بعدی کامل می‌شود.", ready:"آماده", error:"خطا",
    connected:"اتصال موفق بود.", failed:"اتصال ناموفق بود.", noConfig:"ابتدا تنظیمات API را کامل کن.",
    thinking:"JARVIS در حال فکر کردن است…", micUnsupported:"مرورگر از تشخیص گفتار پشتیبانی نمی‌کند.",
    permission:"برای استفاده صوتی، اجازه میکروفون را فعال کن.", clear:"گفت‌وگوی جدید",
    welcome:"سلام! من JARVIS هستم. چطور می‌توانم کمک کنم؟"
  },
  en: {
    home:"Home", chat:"Chat", voice:"Voice", tools:"Tools", settings:"Settings",
    greeting:"Good evening", subtitle:"Everything is ready to go.", online:"SYSTEM READY",
    core:"JARVIS INTELLIGENCE CORE", quick:"QUICK ACCESS", ask:"Ask JARVIS",
    voiceMode:"Voice mode", newTask:"New task", overview:"TODAY OVERVIEW",
    tasks:"Active tasks", connection:"Connection", chatTitle:"AI Conversation",
    chatSub:"Ask anything. I am ready.", placeholder:"Message JARVIS…",
    send:"Send", voiceTitle:"Voice interface", voiceSub:"Speak naturally; JARVIS will respond.",
    start:"Start conversation", stop:"End conversation", listening:"Listening…",
    voiceHint:"Tap the microphone button to begin.", settingsTitle:"Settings",
    settingsSub:"Connect and configure your AI provider.",
    provider:"API CONNECTION", base:"API BASE URL", key:"API KEY", model:"MODEL ID",
    save:"Save settings", test:"Test connection", language:"Interface language",
    appearance:"Appearance", dark:"Dark", light:"Light", security:"Security",
    keyHint:"Your key stays in this session's memory and is not saved in browser storage.",
    apiHint:"Run the local server. For public use, deploy it over HTTPS.",
    toolsTitle:"Tools", notes:"Notes", reminders:"Reminders", calendar:"Calendar",
    coming:"This area will be expanded in a future version.", ready:"Ready", error:"Error",
    connected:"Connection successful.", failed:"Connection failed.", noConfig:"Configure your API first.",
    thinking:"JARVIS is thinking…", micUnsupported:"Speech recognition is not supported by this browser.",
    permission:"Allow microphone access to use voice features.", clear:"New conversation",
    welcome:"Hello! I'm JARVIS. How can I help you?"
  }
};
const t = k => tr[state.lang][k] || k;
const escapeHtml = s => String(s).replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
function setPage(page){ state.page=page; render(); }
function shell(content){
  const en = state.lang==="en";
  return `<div class="app-shell ${en?"ltr":""}">
    <aside class="sidebar">
      <div class="brand"><div class="brand-mark">J</div><div><b>JARVIS</b><small>PERSONAL INTELLIGENCE</small></div></div>
      <div class="system-pill"><i></i>${t("online")}</div>
      <nav>
        ${navItem("home","⌂",t("home"))}${navItem("chat","✧",t("chat"))}
        ${navItem("voice","◉",t("voice"))}${navItem("tools","▦",t("tools"))}
        ${navItem("settings","⚙",t("settings"))}
      </nav>
      <div class="sidebar-foot"><span class="pulse"></span> JARVIS CORE <small>v1.0.0</small></div>
    </aside>
    <main class="main">${content}</main>
    <nav class="mobile-nav">
      ${navItem("home","⌂",t("home"))}${navItem("chat","✧",t("chat"))}
      ${navItem("voice","◉",t("voice"))}${navItem("tools","▦",t("tools"))}
      ${navItem("settings","⚙",t("settings"))}
    </nav>
  </div>`;
}
function navItem(id,icon,label){ return `<button class="nav-item ${state.page===id?"active":""}" data-page="${id}"><span>${icon}</span><small>${label}</small></button>`; }
function header(title,sub){return `<header class="page-head"><div><div class="eyebrow">JARVIS / ${state.page.toUpperCase()}</div><h1>${title}</h1><p>${sub}</p></div><button class="lang-btn" id="langToggle">${state.lang==="fa"?"EN":"فا"}</button></header>`;}
function homePage(){return `${header(`${t("greeting")}، محمد`,t("subtitle"))}
<section class="hero-card">
  <div class="hero-copy"><span class="eyebrow">${t("core")}</span><h2>At your service<span>.</span></h2><p>Intelligence that works with you.</p><div class="hero-status"><i></i>${t("ready")}</div></div>
  <div class="reactor"><div class="reactor-ring ring-a"></div><div class="reactor-ring ring-b"></div><div class="reactor-core">J</div></div>
</section>
<div class="section-title">${t("quick")} <span>03</span></div>
<section class="quick-grid">
  <button class="quick-card" data-page="chat"><b>✧</b><strong>${t("ask")}</strong><small>AI conversation</small></button>
  <button class="quick-card" data-page="voice"><b>◉</b><strong>${t("voiceMode")}</strong><small>Speech interface</small></button>
  <button class="quick-card" data-page="tools"><b>＋</b><strong>${t("newTask")}</strong><small>Personal workspace</small></button>
</section>
<div class="section-title">${t("overview")}</div>
<section class="stats-grid"><div class="stat-card"><span>${t("tasks")}</span><b>03</b><small>Keep your day moving</small></div><div class="stat-card"><span>${t("connection")}</span><b class="stat-cyan">${state.config.baseUrl?"●":"—"}</b><small>${state.config.baseUrl?"API configured":"API not configured"}</small></div></section>`;}
function chatPage(){return `${header(t("chatTitle"),t("chatSub"))}
<section class="chat-panel"><div class="chat-top"><span class="system-dot"></span> JARVIS <small>AI ASSISTANT</small><button id="clearChat">${t("clear")}</button></div>
<div class="messages" id="messages">${state.messages.length?state.messages.map(m=>messageHtml(m)).join(""):`<div class="welcome"><div class="welcome-orb">J</div><h3>${t("welcome")}</h3><p>OpenAI-compatible API · Private session</p></div>`}</div>
<form id="chatForm" class="composer"><textarea id="prompt" rows="1" placeholder="${t("placeholder")}" required></textarea><button class="send-btn" type="submit" aria-label="${t("send")}">↑</button></form>
<div class="chat-note">JARVIS AI · Verify important information independently.</div></section>`;}
function messageHtml(m){return `<article class="message ${m.role==="user"?"user":"assistant"}"><div class="message-avatar">${m.role==="user"?"You":"J"}</div><div class="message-body"><small>${m.role==="user"?"YOU":"JARVIS"}</small><p>${escapeHtml(m.content).replace(/\n/g,"<br>")}</p></div></article>`;}
function voicePage(){return `${header(t("voiceTitle"),t("voiceSub"))}
<section class="voice-panel"><div class="voice-state" id="voiceState">${state.listening?t("listening"):t("voiceHint")}</div><div class="voice-visual ${state.listening?"listening":""}" id="voiceVisual"><div class="voice-ring r1"></div><div class="voice-ring r2"></div><div class="voice-core">◉</div><div class="wave"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div>
<button class="mic-button ${state.listening?"recording":""}" id="micButton">${state.listening?"■":"🎙"} <span>${state.listening?t("stop"):t("start")}</span></button>
<p class="voice-caption">Speech recognition and speech synthesis depend on browser and device support.</p>
<div class="voice-options"><label>Response voice<select id="voiceSelect"><option value="">System default</option></select></label><label>Auto speak <input id="autoSpeak" type="checkbox" checked></label></div></section>`;}
function settingsPage(){return `${header(t("settingsTitle"),t("settingsSub"))}
<section class="settings-grid"><div class="settings-card"><div class="card-heading"><span>◈</span><div><h3>${t("provider")}</h3><p>OpenAI-compatible endpoint</p></div><b class="config-indicator">${state.config.baseUrl?"● CONNECTED":"○ NOT SET"}</b></div>
<form id="settingsForm" class="settings-form">
<label>${t("base")}<input id="baseUrl" type="url" placeholder="https://api.example.com/v1" value="${escapeHtml(state.config.baseUrl)}" required></label>
<label>${t("key")}<input id="apiKey" type="password" placeholder="${state.config.key?"•••••••• (set for this session)":"sk-..."}" autocomplete="off"></label>
<label>${t("model")}<input id="model" type="text" placeholder="gpt-4.1-mini" value="${escapeHtml(state.config.model)}" required></label>
<p class="hint">${t("keyHint")}</p><p class="hint">${t("apiHint")}</p>
<div class="form-actions"><button type="button" class="outline-btn" id="testApi">${t("test")}</button><button type="submit" class="primary-btn">${t("save")}</button></div><div id="apiStatus" class="api-status" role="status"></div>
</form></div>
<div class="settings-card"><div class="card-heading"><span>⚙</span><div><h3>${t("settings")}</h3><p>Personalize your workspace</p></div></div>
<div class="preference-row"><span>${t("language")}</span><select id="languageSelect"><option value="fa" ${state.lang==="fa"?"selected":""}>فارسی</option><option value="en" ${state.lang==="en"?"selected":""}>English</option></select></div>
<div class="preference-row"><span>${t("appearance")}</span><select id="themeSelect"><option value="dark">${t("dark")}</option><option value="light">${t("light")}</option></select></div>
<div class="preference-row"><span>Voice responses</span><label class="switch"><input id="autoSpeakSetting" type="checkbox" checked><i></i></label></div>
<div class="security-note"><b>🔒 ${t("security")}</b><p>Never paste your API key into a public repository or share it with anyone. For production deployment, use an authenticated HTTPS backend and server-side secret storage.</p></div>
</div></section>`;}
function toolsPage(){return `${header(t("toolsTitle"),"Your personal workspace")}
<section class="tools-grid">${[["▤",t("notes")],["◷",t("reminders")],["▦",t("calendar")],["⌘","System status"]].map(x=>`<button class="tool-card"><b>${x[0]}</b><strong>${x[1]}</strong><small>${t("coming")}</small></button>`).join("")}</section>`;}
function render(){
  document.documentElement.lang=state.lang; document.documentElement.dir=state.lang==="fa"?"rtl":"ltr";
  const pages={home:homePage,chat:chatPage,voice:voicePage,settings:settingsPage,tools:toolsPage};
  $("#app").innerHTML=shell(pages[state.page]());
  document.querySelectorAll("[data-page]").forEach(b=>b.addEventListener("click",()=>setPage(b.dataset.page)));
  $("#langToggle")?.addEventListener("click",()=>{state.lang=state.lang==="fa"?"en":"fa";localStorage.setItem("jarvis_lang",state.lang);render();});
  $("#chatForm")?.addEventListener("submit",sendMessage);
  $("#clearChat")?.addEventListener("click",()=>{state.messages=[];render();});
  $("#settingsForm")?.addEventListener("submit",saveSettings);
  $("#testApi")?.addEventListener("click",testApi);
  $("#languageSelect")?.addEventListener("change",e=>{state.lang=e.target.value;localStorage.setItem("jarvis_lang",state.lang);render();});
  $("#themeSelect")?.addEventListener("change",e=>{document.documentElement.dataset.theme=e.target.value;});
  $("#micButton")?.addEventListener("click",toggleVoice);
  populateVoices();
}
async function saveSettings(e){
  e.preventDefault();
  const baseUrl=$("#baseUrl").value.trim().replace(/\/+$/,"");
  const model=$("#model").value.trim();
  const key=$("#apiKey").value.trim() || state.config.key;
  state.config={baseUrl,model,key};
  const status=$("#apiStatus"); status.textContent="Settings saved for this session."; status.className="api-status success";
  render();
}
async function apiRequest(messages){
  if(!state.config.baseUrl||!state.config.model||!state.config.key) throw new Error(t("noConfig"));
  const res=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({
    baseUrl:state.config.baseUrl,model:state.config.model,apiKey:state.config.key,messages
  })});
  const data=await res.json();
  if(!res.ok) throw new Error(data.error||`HTTP ${res.status}`);
  return data.content;
}
async function testApi(){
  const baseUrl=$("#baseUrl").value.trim().replace(/\/+$/,"");
  const model=$("#model").value.trim();
  const key=$("#apiKey").value.trim()||state.config.key;
  const status=$("#apiStatus"); status.textContent="Testing…"; status.className="api-status";
  try{
    const res=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({baseUrl,model,apiKey:key,messages:[{role:"user",content:"Reply with the single word OK."}]})});
    const data=await res.json(); if(!res.ok) throw new Error(data.error||"Connection failed");
    status.textContent=t("connected")+" "+String(data.content).slice(0,90); status.className="api-status success";
  }catch(err){status.textContent=t("failed")+" "+err.message;status.className="api-status error";}
}
async function sendMessage(e){
  e.preventDefault(); if(state.busy)return;
  const input=$("#prompt"), content=input.value.trim(); if(!content)return;
  state.messages.push({role:"user",content}); state.busy=true; render();
  state.messages.push({role:"assistant",content:t("thinking")}); render();
  try{
    const history=state.messages.slice(0,-1).map(m=>({role:m.role,content:m.content}));
    const answer=await apiRequest(history);
    state.messages[state.messages.length-1].content=answer;
    if($("#autoSpeak")?.checked) speak(answer);
  }catch(err){state.messages[state.messages.length-1].content=`${t("error")}: ${err.message}`;}
  state.busy=false; render(); $("#messages")?.scrollTo({top:999999,behavior:"smooth"});
}
let recognition=null;
function toggleVoice(){
  if(state.listening){recognition?.stop();state.listening=false;render();return;}
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){alert(t("micUnsupported"));return;}
  recognition=new SR(); recognition.lang=state.lang==="fa"?"fa-IR":"en-US"; recognition.interimResults=true; recognition.continuous=false;
  recognition.onstart=()=>{state.listening=true;render();};
  recognition.onresult=async e=>{
    const transcript=Array.from(e.results).map(r=>r[0].transcript).join("");
    if(e.results[e.results.length-1].isFinal){state.listening=false;state.messages.push({role:"user",content:transcript});render();state.messages.push({role:"assistant",content:t("thinking")});render();
      try{const answer=await apiRequest(state.messages.slice(0,-1).map(m=>({role:m.role,content:m.content})));state.messages[state.messages.length-1].content=answer;speak(answer);}
      catch(err){state.messages[state.messages.length-1].content=`${t("error")}: ${err.message}`;}
      render();
    }
  };
  recognition.onerror=()=>{state.listening=false;render();alert(t("permission"));};
  recognition.onend=()=>{state.listening=false;render();};
  try{recognition.start();}catch(e){state.listening=false;render();}
}
function populateVoices(){
  const select=$("#voiceSelect"); if(!select||!window.speechSynthesis)return;
  const voices=speechSynthesis.getVoices(); select.innerHTML='<option value="">System default</option>'+voices.map((v,i)=>`<option value="${i}">${escapeHtml(v.name)} (${escapeHtml(v.lang)})</option>`).join("");
}
function speak(text){
  if(!window.speechSynthesis)return;
  speechSynthesis.cancel(); const utter=new SpeechSynthesisUtterance(text);
  utter.lang=state.lang==="fa"?"fa-IR":"en-US"; utter.rate=1; utter.pitch=1;
  const chosen=$("#voiceSelect")?.value; const voices=speechSynthesis.getVoices(); if(chosen!==undefined&&chosen!=="")utter.voice=voices[Number(chosen)]||null;
  speechSynthesis.speak(utter);
}
if("serviceWorker" in navigator && location.protocol!=="file:") window.addEventListener("load",()=>navigator.serviceWorker.register("/sw.js").catch(()=>{}));
render();
