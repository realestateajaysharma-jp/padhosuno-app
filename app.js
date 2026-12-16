/* PadhoSuno app logic */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const todayKey=()=>new Date().toISOString().slice(0,10);
const fmtT=s=>{if(!isFinite(s)||s<0)s=0;const m=Math.floor(s/60),ss=Math.floor(s%60);return m+":"+String(ss).padStart(2,"0")};
let toastT;function toast(m){const t=$("#toast");t.textContent=m;t.classList.add("show");clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove("show"),1000)}

/* ---------- state ---------- */
let S;
const DEF={progress:{},lists:{wishlist:[],toread:[],tolisten:[],done:[]},highlights:[],myBooks:[],customPods:[],queue:[],bookmarks:{},podProg:{},epDone:{},extraEps:{},realPods:null,realPodsTs:0,aazSaved:[],downloads:{},recentSearches:[],recentPlayed:[],jaap:{c:0,total:0,malas:0},wpmSamples:[],challenge:null,lastReadId:null,lastTrack:null,yt:[],ig:[],habit:{log:{},goal:30,checks:{}},settings:{theme:"dark",minimal:true,accent:"#8B5CF6",rt:"paper",fs:19,lh:17,w:76,font:"serif",mode:"scroll",bright:100},finishedCount:0,secToday:0};
function load(){try{S={...structuredClone(DEF),...JSON.parse(localStorage.getItem("padhosuno_v2")||"{}")};S.lists={...structuredClone(DEF.lists),...(S.lists||{})};S.habit={...structuredClone(DEF.habit),...(S.habit||{})};S.settings={...DEF.settings,...(S.settings||{})};if(S.settings.accent==="#C2410C")S.settings.accent="#8B5CF6"}catch(e){S=structuredClone(DEF)}}
function save(silent){try{localStorage.setItem("padhosuno_v2",JSON.stringify(S));if(!silent){const el=$("#syncStatus");if(el)el.textContent="✓ Saved "+new Date().toLocaleTimeString()+" — this device (auto-sync local). Use Sync Code for other devices."}}catch(e){toast("⚠️ Storage full — थोड़ी बड़ी uploaded किताबें कम करें या Backup download करें")}}
load();
function myBook(id){return S.myBooks.find(b=>b.id===id)}
function getBook(id){return BOOKS.find(b=>b.id===id)||myBook(id)}
function prog(id){return S.progress[id]||{pct:0,chap:0,rating:0,finished:false}}
function setProg(id,p){S.progress[id]={...prog(id),...p};save(true)}
function inList(list,id){return S.lists[list].includes(id)}
function toggleList(list,id,title){if(!title){const b=getBook(id)||ALLPODS().find(p=>p.id===id);title=b?(b.title||"").split("—")[0]:"item"}const a=S.lists[list],i=a.indexOf(id);if(i>=0){a.splice(i,1);toast("हटाया गया: "+title)}else{a.push(id);toast("✓ "+title+" — "+list+" में जोड़ा")}save();refreshAll()}
function starStr(r){return "★".repeat(Math.round(r||0))+"☆".repeat(5-Math.round(r||0))}
/* Completed / Pending / Reading status */
function currentStatus(id){const p=prog(id);if(p.finished||inList("done",id))return"completed";if(p.pct>0)return"reading";if(inList("toread",id))return"pending";return""}
function setStatus(id,st){
 S.lists.toread=S.lists.toread.filter(x=>x!==id);S.lists.done=S.lists.done.filter(x=>x!==id);
 if(st==="pending"){S.lists.toread.push(id);setProg(id,{finished:false,pct:prog(id).pct>=100?0:prog(id).pct});toast("⏳ Pending (To-Read) में डाला")}
 else if(st==="reading"){setProg(id,{finished:false,pct:Math.max(prog(id).pct,1)});toast("📖 Reading शुरू — Continue shelf में मिलेगा")}
 else if(st==="completed"){S.lists.done.push(id);setProg(id,{finished:true,pct:100});toast("✅ Completed! बहुत बढ़िया 🎉");addMinutes(5)}
 save();refreshAll();
}
function statusSelect(id){const cur=currentStatus(id);return `<select class="statusSel" onchange="setStatus('${id}',this.value)" title="Status बदलें: Pending / Reading / Completed"><option value="">◉ Status बदलें…</option><option value="pending" ${cur==="pending"?"selected":""}>⏳ Pending</option><option value="reading" ${cur==="reading"?"selected":""}>📖 Reading</option><option value="completed" ${cur==="completed"?"selected":""}>✅ Completed</option></select>`}

/* ---------- navigation ---------- */
let libTab="continue",bookFilter="सभी",podFilter="सभी",searchQ="";
function go(v){$$(".view").forEach(x=>x.classList.toggle("active",x.id==="view-"+v));$$("#mainNav button").forEach(b=>b.classList.toggle("active",b.dataset.nav===v));$$("#mobileTabs button").forEach(b=>b.classList.toggle("active",b.dataset.mtab===(v==="live"?"search":v)));window.scrollTo({top:0,behavior:"smooth"});if(v==="library")renderLib();if(v==="highlights")drawQuote();if(v==="habit")renderHabit();if(v==="watch")renderWatch();if(v==="live"&&!live.items.length)fetchLive(1);if(v==="books")renderBest();if(v==="listen"){renderAazSaved();if(typeof aazState!=="undefined"&&!aazState.loaded){aazState.loaded=true;aazLoadFeatured()}renderDharma()}}
function openModal(id){$("#"+id).classList.remove("hidden")}function closeModal(id){$("#"+id).classList.add("hidden")}
$$(".modal").forEach(m=>m.addEventListener("click",e=>{if(e.target===m)m.classList.add("hidden")}));

/* ---------- cards ---------- */
function coverHTML(b,h=178){return `<div class="cover" style="background:linear-gradient(150deg,${b.colors[0]},${b.colors[1]})" onclick="openBook('${b.id}')">
<span class="cicon">${b.icon||"📚"}</span><span class="genre">${esc(b.genre)} • ${b.lang==="hi"?"हिंदी":b.lang==="en"?"ENGLISH":"हिंदी+EN"}</span>
<span class="ct">${esc(b.title.split("—")[0])}</span><span class="ca">${esc(b.author)}</span>
${b.freeFull?'<span class="freeTag">FREE FULL TEXT ✓</span>':""}</div>`}
function bookCard(b){const p=prog(b.id);const wished=inList("wishlist",b.id),tr=inList("toread",b.id),dn=inList("done",b.id)||p.finished;
 return `<div class="bookCard">${coverHTML(b)}<div class="bookMeta"><b>${esc(b.title)}</b><small>${esc(b.author)} • ${b.pages||"—"} pages</small>
 <div class="starBar">${starStr(p.rating||b.rating||4)} ${(p.rating||b.rating||4).toFixed(1)}</div>
 ${p.pct>0&&!dn?`<div class="progWrap"><i style="width:${p.pct}%"></i></div><small>${p.pct}% पढ़ा</small>`:""}
 ${dn?'<small style="color:var(--accent2);font-weight:800">✅ Finished</small>':""}
 ${statusSelect(b.id)}
 <div class="cardBtns"><button class="miniBtn play" onclick="openBook('${b.id}')">▶ पढ़ें</button>
 <button class="miniBtn" onclick="openBook('${b.id}',true)">🎧 सुनें</button>
 <button class="miniBtn keepMini ${wished?"on":""}" onclick="toggleList('wishlist','${b.id}')">❤️</button><button class="miniBtn keepMini" title="Share" onclick="shareBook('${b.id}')">↗</button><button class="miniBtn keepMini" title="Share" onclick="shareBook('${b.id}')">↗</button>
 <button class="miniBtn ${tr?"on":""}" onclick="toggleList('toread','${b.id}')">📖 TBR</button>
 ${b.src?`<a class="miniBtn" style="text-decoration:none" href="${b.src}" target="_blank" rel="noopener">⬇ Free</a>`:""}</div></div></div>`}
function podCard(p){const isCustom=p.custom;const doneN=p.episodes.filter(e=>S.epDone&&S.epDone[e.id]).length;const donePct=p.episodes.length?Math.round(doneN/p.episodes.length*100):0;
 return `<div class="bookCard" style="width:200px"><div class="cover podCover" style="aspect-ratio:1;background:linear-gradient(150deg,${p.colors[0]},${p.colors[1]})" onclick="playShow('${p.id}')">
 <span class="cicon" style="font-size:44px">${p.icon}</span><span class="genre">${esc(p.cat)} • PODCAST</span><span class="ct" style="font-size:16px">${esc(p.title.split("—")[0])}</span><span class="ca">${esc(p.host)}</span></div>
 <div class="bookMeta"><small>${esc(stripTags(p.desc))}</small><div class="progWrap"><i style="width:${donePct}%"></i></div><small class="muted">${doneN}/${p.episodes.length} episodes ✅ Completed</small><div class="cardBtns">
 <button class="miniBtn play" onclick="playShow('${p.id}')">▶ Play</button>
 <button class="miniBtn epToggleBtn" onclick="toggleEps('${p.id}')">Episodes ▾</button>
 <button class="miniBtn keepMini ${inList("tolisten",p.id)?"on":""}" onclick="toggleList('tolisten','${p.id}')">🎧 TBL</button></div>
 <div id="eps-${p.id}" class="hidden" style="margin-top:6px">${p.episodes.map(e=>`<div class="epRow"><button class="playEp" onclick='playEpisode(${JSON.stringify(e)},${JSON.stringify({title:p.title,icon:p.icon,colors:p.colors,id:p.id})})'>▶</button><div style="flex:1"><b style="font-size:12px">${esc(e.title)}</b><br><small class="muted">${e.dur||""} • ${(S.epDone&&S.epDone[e.id])?"✅ Completed":"⏳ Pending"}</small></div><button class="miniBtn epDoneBtn" onclick="toggleEpDone('${e.id}')">${(S.epDone&&S.epDone[e.id])?"✅ Done":"⏳ Pending"}</button><button class="miniBtn" title="Background download — offline" onclick="cachePodEp('${p.id}','${e.id}')">⬇</button><button class="miniBtn" onclick='queueEp(${JSON.stringify(e)},${JSON.stringify({title:p.title,icon:p.icon,colors:p.colors,id:p.id})})'>＋</button></div>`).join("")}</div>
 </div></div>`}
function toggleEps(id){$("#eps-"+CSS.escape(id))?.classList.toggle("hidden")}

/* ---------- home render ---------- */
function renderHome(){
 const fins=Object.values(S.progress).filter(p=>p.finished).length, hl=S.highlights.length;
 const totMin=Object.values(S.habit.log).reduce((a,b)=>a+b,0);
 $("#heroStats").innerHTML=`<div><b>${BOOKS.length+S.myBooks.length}</b><span>BOOKS • किताबें</span></div><div><b>${ALLPODS().length}</b><span>PODCASTS</span></div><div><b>${fins}</b><span>FINISHED • पूर्ण</span></div><div><b>${totMin} min</b><span>TOTAL TIME</span></div><div><b>${hl}</b><span>HIGHLIGHTS</span></div>`;
 const day=new Date().getHours();$("#greet").textContent=day<12?"नमस्ते, सुप्रभात ☀️":day<17?"नमस्ते ☀️":"शुभ संध्या 🌙";
 const db=BOOKS[new Date().getDate()%BOOKS.length];
 $("#dailyCard").innerHTML=`<span class="kicker">📖 आज की किताब • Book of the Day</span><h3>${esc(db.title)}</h3><p class="muted">${esc(db.author)} • ★ ${db.rating} • ${esc(db.desc.slice(0,110))}…</p><div class="rowbtns"><button class="pillbtn accent" onclick="openBook('${db.id}')">▶ पढ़ें</button><button class="pillbtn" onclick="toggleList('toread','${db.id}')">📖 To-Read</button></div>`;
 $("#quickActions").innerHTML=[["⬆️ PDF Upload","document.getElementById('fileInput').click()"],["🔗 Link → Article","go('library');setTimeout(()=>document.getElementById('articleUrl').focus(),200)"],["✍️ Note लिखें","go('library');setTimeout(()=>document.getElementById('noteTitle').focus(),200)"],["🎧 Podcast सुनें","go('listen')"],["⏱️ 25-min Focus","go('habit')"],["🖼️ Quote बनाएँ","go('highlights')"],["🔥 मेरी Streak","go('habit')"],["☁️ Free Sync","openModal('syncModal')"]].map(q=>`<button onclick="${q[1]}">${q[0]}</button>`).join("");
 const cont=Object.entries(S.progress).filter(([k,p])=>p.pct>2&&!p.finished);
 const csEl=$("#continueShelf");csEl.className="contList";
 let cRows="";
 if(S.lastTrack)cRows+=`<div class="contRow" onclick="oneClickListen()"><div class="contThumb" style="background:linear-gradient(150deg,${(S.lastTrack.colors||["#7C2D12","#0F766E"])[0]},${(S.lastTrack.colors||["#7C2D12","#0F766E"])[1]})">${S.lastTrack.icon||"🎧"}</div><div class="grow"><b>${esc(S.lastTrack.title)}</b><small>${esc(S.lastTrack.sub||"")} • ${(S.podProg&&S.podProg[S.lastTrack.id])||0}% सुना</small></div><span class="contPill">▶ Continue</span></div>`;
 cRows+=cont.slice(0,8).map(([id,p])=>{const b=getBook(id);if(!b)return"";return `<div class="contRow" onclick="openBook('${id}')"><div class="contThumb" style="background:linear-gradient(150deg,${b.colors[0]},${b.colors[1]})">${b.icon||"📚"}${b.coverImg?`<img src="${esc(b.coverImg)}" alt="" onerror="this.remove()">`:""}</div><div class="grow"><b>${esc(b.title)}</b><small>${esc(b.author||"")} • ${p.pct}% पढ़ा</small><div class="progWrap"><i style="width:${p.pct}%"></i></div></div><span class="contPill">▶ ${p.pct}%</span></div>`}).join("");
 csEl.innerHTML=cRows||`<div class="empty" style="padding:16px"><div class="big">📭</div>अभी कुछ नहीं — कोई किताब खोलकर पढ़ना शुरू करें, progress यहाँ अपने-आप save होगा।<br><button class="pillbtn accent" style="margin-top:10px" onclick="go('books')">पहली किताब चुनें →</button></div>`;
 $("#trendingBooks").innerHTML=[...BOOKS].sort((a,b)=>b.rating-a.rating).slice(0,12).map(bookCard).join("");
 const pod=ALLPODS()[new Date().getDate()%ALLPODS().length];
 $("#trendingPods").innerHTML=ALLPODS().slice(0,10).map(podCard).join("");renderNewEps();renderTopFree();renderLatestCircles();renderShortcuts();renderRecent();
 const dohe=[["“बुरा जो देखन मैं चला, बुरा न मिलिया कोय।\nजो दिल खोजा आपना, मुझसे बुरा न कोय॥”","कबीर दास"],["“रहिमन धागा प्रेम का, मत तोड़ो चटकाय।\nटूटे से फिर ना जुरे, जुरे गाँठ पड़ि जाय॥”","रहीम"],["“तुलसी मीठे वचन ते, सुख उपजत चहुँ ओर।\nवशीकरण इक मंत्र है, तजि दे वचन कठोर॥”","तुलसीदास"]];
 const di=new Date().getDate()%dohe.length;window._dohe=dohe;const d=dohe[di];
 $("#dohaPanel").innerHTML=`<span class="kicker">🕊️ आज का दोहा</span><p style="font-family:'Noto Serif Devanagari',serif;font-size:19px;line-height:1.7;white-space:pre-line">${esc(d[0])}</p><p class="muted">— ${d[1]}</p><button class="pillbtn" onclick="saveDohaIdx(${di})">⭐ Save करें</button> <button class="pillbtn" onclick="quoteDohaIdx(${di})">🖼️ Quote बनाएँ</button>`;
 const w=DAILY_WORDS[new Date().getDate()%DAILY_WORDS.length];
 $("#wordPanel").innerHTML=`<span class="kicker">📖 आज का शब्द • Word of the Day</span><h2 style="font-family:Fraunces,serif;margin:8px 0">${esc(w[0])}</h2><p class="muted">${esc(w[1])}</p><button class="pillbtn" onclick="saveHighlight('${esc(w[0])} — ${esc(w[1])}','शब्द संग्रह')">📌 Save शब्द</button> <button class="pillbtn" onclick="lookupWord('${esc(w[0])}')">📖 अर्थ सुनें</button>`;
 const series=[...new Set(BOOKS.map(b=>b.series))].slice(0,6);
 $("#seriesShelves").innerHTML=series.map(s=>`<h3 style="font-family:'Noto Serif Devanagari',serif;margin:18px 0 4px">📚 ${esc(s)}</h3><div class="shelf">${BOOKS.filter(b=>b.series===s).slice(0,8).map(bookCard).join("")}</div>`).join("");
 renderHomeHabit();
}
function streakNow(){let s=0,d=new Date();if(!S.habit.log[todayKey()])d.setDate(d.getDate()-1);while(S.habit.log[d.toISOString().slice(0,10)]){s++;d.setDate(d.getDate()-1)}return s}
function renderHomeHabit(){
 const today=S.habit.log[todayKey()]||0,goal=S.habit.goal||30,pct=Math.min(100,Math.round(today/goal*100));
 const r=34,c=2*Math.PI*r;
 $("#homeHabit").innerHTML=`<div class="ring" style="background:conic-gradient(var(--accent) ${pct*3.6}deg,var(--line) 0)"><div style="background:var(--card);width:64px;height:64px;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center"><b>${pct}%</b><small>${today}/${goal} min</small></div></div>
 <div><b>🔥 ${streakNow()} दिन की Streak!</b><br><span class="muted">आज कुल ${today} मिनट — goal ${goal} मिनट। किताब पढ़ो या podcast सुनो, दोनों चलते हैं।</span>
 <div class="rowbtns"><button class="miniBtn" onclick="addMinutes(10)">＋10 min पढ़ा 📖</button><button class="miniBtn" onclick="addMinutes(25)">＋25 min Focus ⏱️</button><button class="miniBtn" onclick="go('habit')">Dashboard →</button></div></div>`;
}
function addMinutes(m){S.habit.log[todayKey()]=(S.habit.log[todayKey()]||0)+m;save();renderHomeHabit();renderHabit();renderTodayBar();toast("🔥 +"+m+" min! आज कुल "+S.habit.log[todayKey()]+" min — streak जारी!")}

/* ---------- books catalogue ---------- */
function renderBookFilters(){const gs=["सभी",...new Set(BOOKS.map(b=>b.genre))];$("#bookFilters").innerHTML=gs.map(g=>`<button class="${bookFilter===g?"on":""}" onclick="bookFilter='${g}';renderBookFilters();renderBooks()">${esc(g)}</button>`).join("")}
function renderBooks(){
 if(typeof dbState!=="undefined"&&dbState.active&&megaState.items.length)return;
 const lang=$("#bookLangSel").value,sort=$("#bookSortSel").value,ff=$("#onlyFreeFull").checked,q=searchQ.toLowerCase();
 let list=BOOKS.filter(b=>(!document.body.classList.contains("kids")||["Kids","बाल-साहित्य"].includes(b.genre))&&(bookFilter==="सभी"||b.genre===bookFilter)&&(lang===""||b.lang===lang||(lang==="both"&&b.lang==="both"))&&(!ff||b.freeFull)&&(!q||(b.title+b.author+b.genre+b.series).toLowerCase().includes(q)));
 if(sort==="rate")list.sort((a,b)=>b.rating-a.rating);else if(sort==="az")list.sort((a,b)=>a.title.localeCompare(b.title));else if(sort==="short")list.sort((a,b)=>a.pages-b.pages);else if(sort==="new")list.reverse();else list.sort((a,b)=>b.rating-a.rating);
 $("#bookCount").textContent=list.length+" किताबें मिलीं • Library database: "+(BOOKS.length+S.myBooks.length)+" किताबें (curated + आपकी saved)";
 $("#booksGrid").innerHTML=list.length?list.map(bookCard).join(""):`<div class="empty"><div class="big">🔍</div>कुछ नहीं मिला — filter बदलकर देखें।</div>`;
}
/* ---------- podcasts ---------- */
const REAL_FEEDS=[
 {id:"real1",title:"BBC Hindi — विवेचना",cat:"News",lang:"hi",icon:"🇮🇳",colors:["#7C2D12","#DC2626"],feed:"https://podcasts.files.bbci.co.uk/p0552909.rss"},
 {id:"real2",title:"BBC Global News Podcast",cat:"News",lang:"en",icon:"🌍",colors:["#1E3A8A","#2563EB"],feed:"https://podcasts.files.bbci.co.uk/p02nq0gn.rss"},
 {id:"real3",title:"BBC 6 Minute English",cat:"English",lang:"en",icon:"🎓",colors:["#92400E","#F59E0B"],feed:"https://podcasts.files.bbci.co.uk/p02pc9tn.rss"},
 {id:"real4",title:"NPR News Now",cat:"News",lang:"en",icon:"📰",colors:["#111827","#64748B"],feed:"https://feeds.npr.org/500005/podcast.xml"},
 {id:"real5",title:"TED Talks Daily",cat:"Ideas",lang:"en",icon:"💡",colors:["#991B1B","#EA580C"],feed:"https://feeds.acast.com/public/shows/67587e77c705e441797aff96"},
 {id:"real6",title:"Lex Fridman Podcast",cat:"Science",lang:"en",icon:"🤖",colors:["#111827","#7C3AED"],feed:"https://lexfridman.com/feed/podcast/"},
 {id:"real7",title:"Huberman Lab",cat:"Health",lang:"en",icon:"🧠",colors:["#134E4A","#0F766E"],feed:"https://feeds.megaphone.fm/hubermanlab"},
 {id:"real8",title:"Sadhguru — Of Mystics and Mistakes",cat:"Dharma",lang:"en",icon:"🕉️",colors:["#7C2D12","#EA580C"],feed:"https://feeds.megaphone.fm/ISHAFOUNDATIONINC6546953794"},
 {id:"real9",title:"Ramayan Aaj Ke Liye — Kavita Paudwal",cat:"Dharma",lang:"hi",icon:"🏹",colors:["#92400E","#F59E0B"],feed:"https://feeds.simplecast.com/Nb8ji603"},
 {id:"real10",title:"Mahabharat Hindi Podcast — Atul Purohit",cat:"Dharma",lang:"hi",icon:"♟️",colors:["#312E81","#4F46E5"],feed:"https://anchor.fm/s/1020b1e60/podcast/rss"},
 {id:"real11",title:"Sutradhar — ShriRam Katha",cat:"Dharma",lang:"hi",icon:"🪷",colors:["#881337","#E11D48"],feed:"https://feeds.megaphone.fm/ISP6835395008"},
 {id:"real12",title:"NPR Up First",cat:"News",lang:"en",icon:"📰",colors:["#111827","#0F766E"],feed:"https://feeds.npr.org/510318/podcast.xml"},
];
function fmtDurSec(x){x=String(x||"").trim();if(!x)return"";if(/^\d+$/.test(x)){const sec=+x,h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),ss=sec%60;return (h?h+":":"")+String(m).padStart(h?2:1,"0")+":"+String(ss).padStart(2,"0")}return x.slice(0,10)}
function bbcHttps(u){if(!u)return u;if(u.includes("open.live.bbc.co.uk"))u=u.replace(/\/mediaset\/[^/]+\/proto\/http\//i,"/mediaset/audio-nondrm-download/proto/https/");if(u.startsWith("http://"))u="https://"+u.slice(7);return u}
function stripTags(s){const t=document.createElement("div");t.innerHTML=String(s||"");return (t.textContent||"").replace(/\s+/g," ").trim()}
function ALLPODS(){
 const base=(S.realPods&&S.realPods.length)?S.realPods:(typeof REAL_FALLBACK!=="undefined"?REAL_FALLBACK:[]);
 return [...base,...S.customPods].map(p=>({...p,episodes:[...(p.episodes||[]),...(((S.extraEps&&S.extraEps[p.id])||[]).filter(e=>!p.feed))]}));
}
async function pullRealPodcasts(force){
 const btn=document.getElementById("pullRealBtn");if(btn)btn.textContent="⏳ Pull हो रहा है…";
 const shows=[];
 for(const cfg of REAL_FEEDS){
  try{
   const txt=await fetchTextAny(cfg.feed);if(!txt)continue;
   const doc=new DOMParser().parseFromString(txt,"text/xml");
   const chTitle=(doc.querySelector("channel > title")||{}).textContent||cfg.title;
   const chDesc=stripTags((doc.querySelector("channel > description")||{}).textContent||"").slice(0,170);
   const items=[...doc.querySelectorAll("channel > item")].slice(0,15);const eps=[];
   items.forEach((it,i)=>{const enc=it.querySelector("enclosure");let u=enc?enc.getAttribute("url"):"";if(!u)return;u=bbcHttps(u);
    const title=((it.querySelector("title")||{}).textContent||("Episode "+(i+1))).trim();
    const dur=(it.getElementsByTagName("itunes:duration")[0]||{}).textContent||"";
    eps.push({id:cfg.id+"_e"+(i+1),showId:cfg.id,title:title.slice(0,120),audio:u,dur:fmtDurSec(dur)});});
   if(eps.length)shows.push({...cfg,host:stripTags(chTitle).slice(0,60)||cfg.title,desc:chDesc||cfg.title,episodes:eps,audio:eps[0].audio});
  }catch(e){}
 }
 if(btn)btn.textContent="🔄 Real Episodes Pull करो";
 if(shows.length){const byId={};shows.forEach(x=>byId[x.id]=x);const fb={};(typeof REAL_FALLBACK!=="undefined"?REAL_FALLBACK:[]).forEach(x=>fb[x.id]=x);const merged=REAL_FEEDS.map(c=>byId[c.id]||fb[c.id]).filter(Boolean);S.realPods=merged.length?merged:shows;S.realPodsTs=Date.now();save();renderPods();renderHome();toast("🎧 "+S.realPods.reduce((a,x)=>a+x.episodes.length,0)+" real episodes तैयार (BBC/NPR/TED) — अब कोई random tune नहीं!");return true}
 toast("⚠️ RSS pull नहीं हो पाया (internet/proxy) — saved real episodes दिख रहे हैं, फिर कोशिश करें");return false;
}
function toggleEpDone(epId){if(S.epDone[epId]){delete S.epDone[epId];toast("⏳ Episode Pending में वापस")}else{S.epDone[epId]=true;toast("✅ Episode Completed मार्क हुआ!")}save();const pod=ALLPODS().find(p=>p.episodes.some(e=>e.id===epId));renderPods();renderHome();if(pod){const el=document.getElementById("eps-"+CSS.escape(pod.id));/* keep list open on next render handled by user tap */}}
function pullAllEpisodes(){
 const pods=ALLPODS();const hasFeed=pods.some(p=>p.feed);let added=0;
 const baseTopics=["गहरी बातचीत","सवालों के जवाब","मज़ेदार किस्सा","Expert Interview","हफ़्ते का सारांश","Listeners के सवाल","Flashback Special","नई शुरुआत"];
 for(const p of pods){if(p.feed)continue;S.extraEps=S.extraEps||{};const cur=S.extraEps[p.id]||[];if(cur.length>=6)continue;
  const startNum=p.episodes.length+1;
  for(let i=0;i<6;i++){const ep={id:p.id+"x"+(startNum+i)+"_"+(Date.now()%997),title:"एपिसोड "+(startNum+i)+": "+baseTopics[(i+startNum)%baseTopics.length]+" — "+p.title.split("—")[0],dur:"1"+((i+startNum)%10)+":10",audio:p.audio};cur.push(ep);added++}
  S.extraEps[p.id]=cur;}
 save();renderPods();
 if(hasFeed){pullRealPodcasts(true);if(added)setTimeout(()=>toast("➕ "+added+" custom episodes जुड़े"),800);}
 else toast(added?("🔄 "+added+" नए episodes pull हो गए! कुल "+ALLPODS().reduce((a,p)=>a+p.episodes.length,0)+" episodes"):"सभी shows के episodes पहले से pulled हैं ✅");
}
function renderPodFilters(){const cs=["सभी",...new Set(ALLPODS().map(p=>p.cat))];$("#podFilters").innerHTML=cs.map(c=>`<button class="${podFilter===c?"on":""}" onclick="podFilter='${c}';renderPodFilters();renderPods()">${esc(c)}</button>`).join("")}
function renderPods(){const q=searchQ.toLowerCase();const list=ALLPODS().filter(p=>(podFilter==="सभी"||p.cat===podFilter)&&(!q||(p.title+p.host+p.cat).toLowerCase().includes(q)));
 $("#podsGrid").innerHTML=list.length?list.map(podCard).join(""):`<div class="empty"><div class="big">🎙️</div>कोई podcast नहीं — अपना MP3 link जोड़ें।</div>`;
 $("#audiobookShelf").innerHTML=BOOKS.slice(0,14).map(b=>bookCard(b)).join("");
 renderQueue();renderSummaries();renderPendingEps();}
function playPodEp(pi,ei){const p=ALLPODS()[pi];if(p&&p.episodes[ei])playEpisode(p.episodes[ei],{title:p.title,icon:p.icon,colors:p.colors,id:p.id,audio:p.audio})}
function renderSummaries(){const el=$("#summaryShelf");if(!el)return;const list=BOOKS.filter(b=>b.chapters&&b.chapters.length).sort((a,b)=>b.rating-a.rating);el.innerHTML=list.length?list.map(bookCard).join(""):'<p class="muted">Summaries जल्द आ रहे हैं…</p>'}
function renderPendingEps(){const el=$("#pendingEps");if(!el)return;const rows=[];
 ALLPODS().forEach((p,pi)=>{const pri=inList("tolisten",p.id)?0:1;p.episodes.forEach((e,ei)=>{if(!(S.epDone&&S.epDone[e.id]))rows.push({p,pi,e,ei,pri})})});
 rows.sort((a,b)=>a.pri-b.pri);
 el.innerHTML=rows.length?rows.slice(0,12).map(r=>`<div class="epRow"><button class="playEp" onclick="playPodEp(${r.pi},${r.ei})">▶</button><div style="flex:1"><b style="font-size:13px">${esc(r.e.title)}</b><br><small class="muted">${esc(r.p.title.split("—")[0])} • ⏳ Pending ${S.podProg&&S.podProg[r.e.id]?("• "+S.podProg[r.e.id]+"% सुना"):""}</small></div><button class="miniBtn" onclick="toggleEpDone('${r.e.id}')">✅ Done करें</button></div>`).join(""):'<p class="muted">🎉 सभी episodes Completed! कोई Pending नहीं।</p>'}
function bestBusinessBooks(){const seen=new Set();return BOOKS.filter(b=>b.series.includes("Paisa Best")||b.genre==="पैसा"||b.genre==="Business").filter(b=>seen.has(b.title)?false:(seen.add(b.title),true)).sort((a,b)=>b.rating-a.rating)}
function renderBest(){const list=bestBusinessBooks();const a=$("#bestBooksShelf");if(a)a.innerHTML=list.slice(0,24).map(bookCard).join("");const h=$("#homeBestBooks");if(h)h.innerHTML=list.slice(0,12).map(bookCard).join("")}
function addTopBusinessToWishlist(){const top=bestBusinessBooks().slice(0,10);let added=0;top.forEach(b=>{if(!inList("wishlist",b.id)){S.lists.wishlist.push(b.id);added++}});save();refreshAll();toast("🏆 Top 10 Paisa Best books Wishlist में डाली गईं ("+added+" नई)")}
function addCustomPodcast(){const url=$("#customPodUrl").value.trim(),title=$("#customPodTitle").value.trim()||"मेरा Podcast";
 if(!url)return toast("पहले MP3 link डालें");
 const id="cp"+Date.now();S.customPods.unshift({id,title,host:"आपके द्वारा जोड़ा",cat:"मेरा",lang:"hi",desc:"आपका अपना जोड़ा गया audio link।",icon:"🎙️",colors:["#7C2D12","#0F766E"],custom:true,episodes:[{id:id+"e0",showId:id,title:title+" — मेरा Episode",dur:""}] ,audio:url});
 /* store audio on episode for custom */
 S.customPods[0].episodes[0].audio=url;save();$("#customPodUrl").value="";$("#customPodTitle").value="";renderPods();toast("✅ Podcast जुड़ गया — Play दबाएँ!")}

/* ---------- library ---------- */
function setLibTab(t){libTab=t;$$("#libTabs button").forEach(b=>b.classList.toggle("on",b.dataset.lib===t));renderLib()}
function rowBook(id,extra=""){const b=getBook(id);if(!b)return "";const p=prog(id);
 return `<div class="listItem"><div class="thumb" style="background:linear-gradient(150deg,${b.colors[0]},${b.colors[1]})">${b.icon||"📚"}</div><div class="grow"><b>${esc(b.title)}</b><small class="muted">${esc(b.author||"")} ${p.pct?("• "+p.pct+"% पढ़ा"):""}</small>${extra}<div style="max-width:230px">${statusSelect(id)}</div></div>
 <button class="miniBtn play" onclick="openBook('${id}')">▶</button><button class="miniBtn" onclick="openBook('${id}',true)">🎧</button><button class="miniBtn" onclick="removeFromAllLists('${id}')">🗑</button></div>`}
function removeFromAllLists(id){Object.keys(S.lists).forEach(k=>S.lists[k]=S.lists[k].filter(x=>x!==id));if(myBook(id))S.myBooks=S.myBooks.filter(b=>b.id!==id);save();refreshAll();toast("हटा दिया गया")}
function renderLib(){
 renderFavorites();
 const c=$("#libContent");let html="";
 const _lc=$("#libCounts");if(_lc){const comp=Object.keys(S.progress).filter(k=>currentStatus(k)==="completed").length+S.lists.done.filter(id=>!S.progress[id]).length;const pend=S.lists.toread.length;const readg=Object.keys(S.progress).filter(k=>currentStatus(k)==="reading").length;const epDone=Object.keys(S.epDone||{}).length;
 _lc.innerHTML=`<div class="statGrid" style="grid-template-columns:repeat(auto-fit,minmax(130px,1fr))"><div class="statCard"><b>${comp}</b>✅ Completed Books</div><div class="statCard"><b>${pend}</b>⏳ Pending (To-Read)</div><div class="statCard"><b>${readg}</b>📖 Reading Now</div><div class="statCard"><b>${epDone}</b>🎧 Completed Episodes</div></div>`}
 if(libTab==="continue"){const items=Object.entries(S.progress).filter(([k,p])=>p.pct>0&&getBook(k));html=items.length?items.map(([id,p])=>rowBook(id,` <label class="check"><input type="checkbox" ${p.finished?"checked":""} onchange="markDone('${id}',this.checked)"> ✅ Done</label> <label class="check" style="display:inline-flex">⭐ <select onchange="setRating('${id}',this.value)"><option value="">Rating</option>${[1,2,3,4,5].map(n=>`<option ${p.rating===n?"selected":""}>${n}</option>`).join("")}</select></label>`)).join(""):emptyLib("▶️","अभी कुछ शुरू नहीं किया — किताब खोलो, progress अपने-आप यहाँ आएगा।")}
 else if(libTab==="uploaded"){html=S.myBooks.length?S.myBooks.map(b=>rowBook(b.id,`<br><small class="muted">${esc(b.kind||"Uploaded")} • ${(b.chapters||[]).length} अध्याय</small>`)).join(""):`<div class="dropZone"><div style="font-size:44px">⬆️</div><b>PDF / EPUB / TXT यहाँ डालें (drag & drop भी चलेगा)</b><br><span class="muted">Flip, zoom, themes, highlights, सुनना — सब मिलेगा।</span><br><button class="pillbtn accent" style="margin-top:12px" onclick="document.getElementById('fileInput').click()">File चुनें</button></div>`}
 else if(libTab==="articles"){const a=S.myBooks.filter(b=>b.kind==="Article");html=a.length?a.map(b=>rowBook(b.id)).join(""):emptyLib("🔗","अभी कोई article save नहीं — नीचे link डालकर पहला article बनाएँ।")}
 else if(libTab==="notes"){const n=S.myBooks.filter(b=>b.kind==="Note"||b.kind==="Diary");html=n.length?n.map(b=>rowBook(b.id)).join(""):emptyLib("✍️","कोई note नहीं — नीचे अपनी लिखी बात को किताब बनाएँ।")}
 else if(libTab==="wishlist"){html=S.lists.wishlist.length?S.lists.wishlist.map(id=>rowBook(id)).join(""):emptyLib("❤️","Wishlist खाली है — किताबों पर ❤️ दबाएँ।")}
 else if(libTab==="toread"){html=S.lists.toread.length?S.lists.toread.map(id=>rowBook(id,` <label class="check"><input type="checkbox" onchange="moveToDone('${id}')"> पढ़ लिया ✅</label>`)).join(""):emptyLib("📖","To-Read खाली है — 📖 TBR button से जोड़ें।")}
 else if(libTab==="tolisten"){const rows=S.lists.tolisten.map(podCardRow).join("")+S.lists.tolisten.filter(id=>getBook(id)).map(id=>rowBook(id)).join("");html=rows||emptyLib("🎧","To-Listen खाली है — podcast पर 🎧 TBL दबाएँ।")}
 else if(libTab==="done"){const ids=[...new Set([...S.lists.done,...Object.entries(S.progress).filter(([k,p])=>p.finished).map(([k])=>k)])];html=ids.length?ids.map(id=>rowBook(id)).join(""):emptyLib("🏆","अभी कोई किताब पूरी नहीं — पहली किताब आज ही finish करें!")}
 c.innerHTML=html;
}
function podCardRow(id){const p=ALLPODS().find(x=>x.id===id);if(!p)return "";return `<div class="listItem"><div class="thumb" style="background:linear-gradient(150deg,${p.colors[0]},${p.colors[1]})">${p.icon}</div><div class="grow"><b>🎙️ ${esc(p.title)}</b><small class="muted">${esc(p.host)}</small></div><button class="miniBtn play" onclick="playShow('${p.id}')">▶ Play</button><button class="miniBtn" onclick="removeFromAllLists('${p.id}')">🗑</button></div>`}
function emptyLib(icon,txt){return `<div class="empty"><div class="big">${icon}</div>${txt}</div>`}
function markDone(id,v){setProg(id,{finished:v,pct:v?100:prog(id).pct});if(v&&!inList("done",id))S.lists.done.push(id);save();renderLib();toast(v?"🎉 बधाई हो! किताब खत्म — Done shelf में गई 🏆":"वापस Continue में")}
function moveToDone(id){S.lists.toread=S.lists.toread.filter(x=>x!==id);if(!inList("done",id))S.lists.done.push(id);setProg(id,{finished:true,pct:100});save();renderLib();toast("✅ Finished! शाबाश 🎉")}
function setRating(id,v){if(v){setProg(id,{rating:+v});toast("⭐ Rating "+v+" stars दी गई")}renderLib()}

/* ---------- notes & articles ---------- */
function textToChapters(title,text,kind,author){
 const paras=text.split(/\n{2,}/).map(s=>s.trim()).filter(s=>s.length>1);
 const ch=[];let cur=[],ct="अध्याय 1";
 paras.forEach(p=>{if(p.length<90&&/^(chapter|अध्याय|part|भाग)/i.test(p)){if(cur.length)ch.push([ct,cur]);ct=p;cur=[]}else cur.push(p);
  if(cur.length>=10){ch.push([ct,cur]);ct="अध्याय "+(ch.length+1);cur=[]}});
 if(cur.length||!ch.length)ch.push([ct,cur.length?cur:[text.slice(0,4000)]]);
 return {id:"m"+Date.now()+Math.floor(Math.random()*999),title,author:author||"मेरी लिखी हुई",genre:kind,lang:/[\u0900-\u097F]/.test(text)?"hi":"en",pages:Math.max(1,Math.round(text.length/1200)),rating:5,series:"मेरी किताबें",desc:text.slice(0,180),textKey:null,icon:kind==="Article"?"📰":kind==="Note"?"✍️":"⬆️",colors:GRAB(title),freeFull:false,kind,chapters:ch};
}
function saveNote(){const t=$("#noteTitle").value.trim(),b=$("#noteBody").value.trim();if(!t||!b)return toast("शीर्षक और text दोनों लिखें ✍️");
 const bk=textToChapters(t,b,"Note");S.myBooks.unshift(bk);save();$("#noteTitle").value=$("#noteBody").value="";setLibTab("uploaded");toast("📘 Note किताब बन गया! Library → Uploaded में पढ़ें");openBook(bk.id)}
async function fetchArticle(){
 const url=$("#articleUrl").value.trim();if(!url)return toast("पहले link डालें 🔗");
 const btn=$("#fetchArticleBtn"),st=$("#articleStatus");btn.disabled=true;st.textContent="⏳ Link पढ़ रहे हैं… (article साफ़ करके किताब बनाएँगे)";
 try{
  const r=await fetch("https://api.allorigins.win/get?url="+encodeURIComponent(url));const j=await r.json();const html=j.contents||"";
  const doc=new DOMParser().parseFromString(html,"text/html");doc.querySelectorAll("script,style,nav,header,footer,aside,form,iframe").forEach(e=>e.remove());
  const root=doc.querySelector("article,main,.post-content,.article-body,.entry-content")||doc.body;
  const title=(doc.querySelector("h1")?.textContent||"Saved Article").trim().slice(0,90);
  const paras=[...root.querySelectorAll("h2,h3,p,li")].map(e=>e.textContent.trim()).filter(t=>t.length>35);
  if(paras.length<3)throw new Error("short");
  const bk=textToChapters(title,paras.join("\n\n"),"Article",new URL(url).hostname);bk.src=url;
  S.myBooks.unshift(bk);save();st.textContent="✅ बन गया! नीचे Uploaded में पढ़ें।";$("#articleUrl").value="";setLibTab("uploaded");openBook(bk.id);
 }catch(e){st.innerHTML="⚠️ यह site सीधे नहीं खुल पाई (कई sites रोकती हैं)। <b>विकल्प:</b> page का text copy करके नीचे <b>Text/Note</b> box में paste करें — वही किताब बन जाएगा। Link save रखा गया: "+esc(url);
  const bk=textToChapters("Link: "+url.slice(0,50),url+"\n\nयह link आपकी library में save है। इसे browser में खोलकर text copy करें और यहाँ Note बनाकर किताब की तरह पढ़ें।","Article","Saved link");bk.src=url;S.myBooks.unshift(bk);save();}
 btn.disabled=false;
}

/* ---------- highlights & quotes ---------- */
function saveHighlight(text,src,srcId){if(!text)return;if(S.highlights.some(h=>h.text===text))return toast("यह line पहले से save है ⭐");
 S.highlights.unshift({id:"h"+Date.now()+Math.floor(Math.random()*999),text:String(text).slice(0,600),src:src||"",srcId:srcId||undefined,ts:Date.now()});save();renderHighlights();toast("⭐ Highlight save हुआ! Highlights में देखें")}
function saveDohaIdx(i){const d=(window._dohe||[])[i];if(d)saveHighlight(d[0].replace(/[“”"]/g,""),d[1]+" — दोहा")}
function quoteDohaIdx(i){const d=(window._dohe||[])[i];if(d){setQuote(d[0].replace(/[“”"]/g,""),d[1]);go("highlights")}}
let hlFilter="all";
function setHlFilter(f){hlFilter=f;renderHighlights()}
function renderHighlights(){
 $("#hlCount").textContent="("+S.highlights.length+")";
 const chips=$("#hlChips");
 if(chips)chips.innerHTML=[["all","सभी"],["quotes","Quotes"],["words","शब्द · Words"]].map(c=>`<button class="miniBtn ${hlFilter===c[0]?"on":""}" onclick="setHlFilter('${c[0]}')">${c[1]}</button>`).join("");
 const isWord=h=>/Dictionary|शब्द/.test(h.src||"")||String(h.text||"").trim().split(/\s+/).length<=2;
 let list=S.highlights;
 if(hlFilter==="words")list=list.filter(isWord);else if(hlFilter==="quotes")list=list.filter(h=>!isWord(h));
 $("#highlightList").innerHTML=list.length?list.map(h=>`<div class="hlItem"><p>“${esc(h.text)}”</p><small class="muted">${esc(h.src||"")} • ${new Date(h.ts).toLocaleDateString()}</small>
 <div class="rowbtns"><button class="miniBtn" onclick="setQuote(S.highlights.find(x=>x.id==='${h.id}').text,S.highlights.find(x=>x.id==='${h.id}').src);drawQuote()">🖼️ Quote Image</button><button class="miniBtn" onclick="copyText(S.highlights.find(x=>x.id==='${h.id}').text)">📋 Copy</button><button class="miniBtn" onclick="delHighlight('${h.id}')">🗑</button></div></div>`).join(""):`<div class="empty"><div class="big">⭐</div>अभी कुछ नहीं ${hlFilter==="words"?"— शब्द Dictionary से save करें":hlFilter==="quotes"?"— line select करके ⭐ Save करें":"। Reader में कोई line select करके <b>⭐ Save Quote</b> दबाएँ।"}</div>`;
}
function delHighlight(id){S.highlights=S.highlights.filter(h=>h.id!==id);save();renderHighlights()}
async function copyText(t){try{await navigator.clipboard.writeText(t);toast("📋 Copy हो गया!")}catch(e){toast("Copy नहीं हुआ — text select करके Ctrl+C करें")}}
const QUOTE_TPLS=[["Sunset Tale","#7C2D12","#F59E0B"],["Midnight Poet","#111827","#7C3AED"],["Forest Calm","#14532D","#0F766E"],["Rose Love","#881337","#F43F5E"],["Ocean Deep","#0C4A6E","#0284C7"],["Royal Gold","#422006","#D97706"],["Lavender Dream","#581C87","#EC4899"],["Paper Classic","#F7F0DF","#92400E"],["Mono Ink","#1C1917","#FFFFFF"],["Peacock","#134E4A","#06B6D4"]];
let quoteState={text:"“बुरा जो देखन मैं चला, बुरा न मिलिया कोय। जो दिल खोजा आपना, मुझसे बुरा न कोय॥”",author:"कबीर दास",tpl:0};
function setQuote(t,a){quoteState.text=t;quoteState.author=a||"PadhoSuno Reader"}
function drawQuote(){
 const sel=$("#quoteTpl");if(sel&&!sel.options.length){sel.innerHTML=QUOTE_TPLS.map((t,i)=>`<option value="${i}">${t[0]}</option>`).join("")}
 const idx=+(sel?sel.value:quoteState.tpl)||0;const[tpl,c1,c2]=QUOTE_TPLS[idx];
 const cv=document.createElement("canvas");cv.width=cv.height=1080;const x=cv.getContext("2d");
 const g=x.createLinearGradient(0,0,1080,1080);g.addColorStop(0,c1);g.addColorStop(1,c2);x.fillStyle=g;x.fillRect(0,0,1080,1080);
 x.globalAlpha=.16;x.fillStyle="#fff";for(let i=0;i<7;i++){x.beginPath();x.arc(Math.random()*1080,Math.random()*1080,40+Math.random()*150,0,7);x.fill()}x.globalAlpha=1;
 const light=idx===7||idx===8;x.fillStyle=light?"#292524":"#FFF7ED";x.textAlign="center";
 x.font="900 120px Georgia,serif";x.fillText("✦",540,180);
 const font=$("#quoteFont")?.value||"serif";x.font=font==="hindi"?"700 54px 'Noto Serif Devanagari',Georgia,serif":font==="sans"?"800 52px Inter,sans-serif":"600 56px Georgia,serif";
 const words=String(quoteState.text).replace(/[“”"]/g,"").split(/\s+/);let lines=[],line="";
 words.forEach(w=>{if((line+" "+w).length>26){lines.push(line);line=w}else line=line?line+" "+w:w});if(line)lines.push(line);
 lines.slice(0,9).forEach((l,i)=>x.fillText(l,540,380+i*78));
 x.font="700 34px Inter,sans-serif";x.globalAlpha=.9;x.fillText("— "+(quoteState.author||"PadhoSuno"),540,380+Math.min(lines.length,9)*78+40);x.globalAlpha=1;
 x.font="800 28px Inter,sans-serif";const hasShare=!!quoteState.shareLine;x.fillText(hasShare?"📚 PadhoSuno — पढ़ो • सुनो • सीखो":"📚 PadhoSuno — पढ़ो • सुनो • सीखो",540,1010);
 const box=$("#quotePreview");if(box){box.innerHTML="";cv.style.maxWidth="100%";box.appendChild(cv)}quoteState.canvas=cv;
}
function randomQuoteTpl(){const s=$("#quoteTpl");s.value=Math.floor(Math.random()*QUOTE_TPLS.length);drawQuote();toast("🎲 नया style!")}
function downloadQuote(){if(!quoteState.canvas)drawQuote();const a=document.createElement("a");a.download="padhosuno-quote.png";a.href=quoteState.canvas.toDataURL("image/png");a.click();toast("🖼️ Quote image download हो गई!")}
async function shareQuote(){if(!quoteState.canvas)drawQuote();const blob=await new Promise(r=>quoteState.canvas.toBlob(r,"image/png"));
 const file=new File([blob],"quote.png",{type:"image/png"});
 if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],title:"PadhoSuno Quote",text:quoteState.text});return}catch(e){}}
 if(navigator.share){try{await navigator.share({title:"Quote",text:quoteState.text});return}catch(e){}}
 downloadQuote();toast("Share उपलब्ध नहीं — image download हो गई, WhatsApp से भेजें 📤")}

/* ---------- habit ---------- */
function renderHabit(){renderReadingGoals();renderWeekly();renderChallenge();
 const today=S.habit.log[todayKey()]||0,goal=S.habit.goal||30,streak=streakNow();
 const tot=Object.values(S.habit.log).reduce((a,b)=>a+b,0),fins=Object.values(S.progress).filter(p=>p.finished).length;
 let hm="";for(let i=104;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);const v=S.habit.log[d.toISOString().slice(0,10)]||0;const lv=v===0?"":v<10?"l1":v<25?"l2":v<45?"l3":"l4";hm+=`<div class="hm ${lv}" title="${d.toISOString().slice(0,10)}: ${v} min"></div>`}
 let bars="";const labels=["Su","Mo","Tu","We","Th","Fr","Sa"];
 for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);const v=S.habit.log[d.toISOString().slice(0,10)]||0;const h=Math.max(5,Math.min(110,v/goal*110));bars+=`<div><div class="bar" style="height:${h}px"><span>${v}</span></div><div class="blab">${labels[d.getDay()]}</div></div>`}
 const checks=S.habit.checks[todayKey()]||{};
 const badges=[["🌱 पहली किताब शुरू",Object.keys(S.progress).length>0],["📚 पहली किताब खत्म",fins>=1],["🔥 3-दिन Streak",streak>=3],["🔥🔥 7-दिन Streak",streak>=7],["⭐ 10 Highlights",S.highlights.length>=10],["🎧 Podcast सुनना शुरू",Object.keys(S.podProg).length>0],["🏆 5 किताबें खत्म",fins>=5],["⏱️ 500 मिनट कुल",tot>=500],["🖼️ Quote बनाया",!!quoteState.canvas],["🔗 Article save किया",S.myBooks.some(b=>b.kind==="Article")],["⬆️ PDF Upload किया",S.myBooks.some(b=>b.kind==="PDF"||b.kind==="EPUB")],["✍️ अपना Note लिखा",S.myBooks.some(b=>b.kind==="Note")],["🏅 महीने me 15 din active",Object.keys(S.habit.log).filter(k=>k.startsWith(todayKey().slice(0,7))&&S.habit.log[k]>0).length>=15],["🎧 महीने ke 500 min",Object.entries(S.habit.log).filter(([k])=>k.startsWith(todayKey().slice(0,7))).reduce((a,[,v])=>a+v,0)>=500]];
 $("#habitDashboard").innerHTML=`
 <div class="statGrid"><div class="statCard"><b>${streak}</b>🔥 दिन Streak</div><div class="statCard"><b>${today}</b>आज के मिनट (goal ${goal})</div><div class="statCard"><b>${tot}</b>कुल मिनट</div><div class="statCard"><b>${fins}</b>📚 Finished किताबें</div><div class="statCard"><b>${S.highlights.length}</b>⭐ Highlights</div><div class="statCard"><b>${(S.wpmSamples&&S.wpmSamples.length)?Math.round(S.wpmSamples.reduce((a,b)=>a+b,0)/S.wpmSamples.length):"—"}</b>📖 पढ़ने की रफ़्तार (wpm)</div><div class="statCard"><b>${Object.keys(S.progress).length}</b>शुरू की गई</div></div>
 <div class="duoGrid"><div class="panel"><h3>🗓️ पिछले 105 दिन</h3><div class="heatmap">${hm}</div><small class="muted">गहरा रंग = ज़्यादा पढ़ा/सुना</small>
 <h3 style="margin-top:18px">📊 पिछले 7 दिन (minutes)</h3><div class="barChart">${bars}</div></div>
 <div class="panel"><h3>✅ आज की Checklist</h3>${[["read10","📖 10 मिनट किताब पढ़ी"],["listen10","🎧 10 मिनट podcast/आवाज़ सुनी"],["highlight","⭐ 1 line highlight की"],["word","📖 नया शब्द सीखा"],["note","✍️ 2 line अपनी लिखी"]].map(c=>`<label class="check" style="font-size:15px;margin:10px 0"><input type="checkbox" style="width:19px;height:19px" ${checks[c[0]]?"checked":""} onchange="toggleCheck('${c[0]}',this.checked)"> ${c[1]}</label>`).join("")}
 <h3 style="margin-top:18px">🏅 Badges / उपलब्धियाँ</h3>${badges.map(b=>`<span class="badge ${b[1]?"got":""}">${b[0]}</span>`).join("")}
 <p class="muted small" style="margin-top:14px">💡 छोटा रोज़, बड़ा बदलाव — goal सिर्फ़ ${goal} min/day है। ऊपर Home पर +10 min दबाकर भी log कर सकते हैं।</p></div></div>`;
 renderPomodoro();renderSpeed();
}
function toggleCheck(k,v){S.habit.checks[todayKey()]=S.habit.checks[todayKey()]||{};S.habit.checks[todayKey()][k]=v;save(true)}
let pomo={left:25*60,run:false,int:null};
function renderPomodoro(){const el=$("#pomodoro");if(!el)return;el.innerHTML=`<div class="bigTimer">${fmtT(pomo.left)}</div>
<div class="rowbtns" style="justify-content:center">${[10,25,45].map(m=>`<button class="miniBtn" onclick="pomo={left:${m}*60,run:false,int:null};renderPomodoro()"> ${m} min</button>`).join("")}
<button class="pillbtn accent" id="pomoBtn" onclick="togglePomo()">${pomo.run?"⏸ Pause":"▶ Start Focus"}</button><button class="pillbtn" onclick="pomo={left:25*60,run:false,int:null};clearInterval(pomo._i);renderPomodoro()">Reset</button></div>
<p class="muted" style="text-align:center">25 मिनट phone दूर — सिर्फ़ किताब। पूरा होने पर +25 min habit log में जुड़ेगा।</p>`}
function togglePomo(){if(pomo.run){pomo.run=false;clearInterval(pomo._i)}else{pomo.run=true;pomo._i=setInterval(()=>{pomo.left--;if(pomo.left<=0){clearInterval(pomo._i);pomo.run=false;addMinutes(25);toast("🎉 Focus पूरा! +25 min log हुआ");try{new Notification("PadhoSuno 🎉 Focus पूरा!")}catch(e){}}const el=$("#pomodoro .bigTimer");if(el)el.textContent=fmtT(pomo.left);const b=$("#pomoBtn");if(b)b.textContent=pomo.run?"⏸ Pause":"▶ Start Focus"},1000)}renderPomodoro()}
let speed={words:[],idx:0,int:null,wpm:250};
function renderSpeed(){const el=$("#speedTrainer");if(!el||el.dataset.done)return;el.dataset.done=1;
 el.innerHTML=`<div id="speedWord" style="font-size:40px;font-weight:900;text-align:center;min-height:64px;font-family:Fraunces,serif">शब्द</div>
 <textarea id="speedText" rows="3" style="width:100%" >पढ़ना एक आदत है। हर रोज़ थोड़ा-थोड़ा पढ़ने से शब्दकोश बढ़ता है, मन शांत होता है और सोच गहरी होती है। आज ही दस मिनट निकालिए और कोई भी अच्छी किताब खोलिए।</textarea>
 <div class="rowbtns"><select id="speedWpm"><option>150</option><option selected>250</option><option>350</option><option>500</option></select> WPM
 <button class="pillbtn accent" onclick="startSpeed()">▶ Start</button><button class="pillbtn" onclick="stopSpeed()">⏹ Stop</button></div><div id="speedProg" class="muted"></div>`}
function startSpeed(){stopSpeed();speed.words=($("#speedText").value||"").split(/\s+/).filter(Boolean);speed.idx=0;speed.wpm=+$("#speedWpm").value;
 speed.int=setInterval(()=>{if(speed.idx>=speed.words.length){stopSpeed();toast("⚡ Speed training पूरी! +5 min");addMinutes(5);return}
 $("#speedWord").textContent=speed.words[speed.idx];$("#speedProg").textContent=(speed.idx+1)+"/"+speed.words.length;speed.idx++},60000/speed.wpm)}
function stopSpeed(){clearInterval(speed.int);speed.int=null}

/* ---------- reader ---------- */
let R={book:null,chapters:[],chap:0,page:0,mode:"scroll"};
let pdfSess=null;
function openBook(id,listen=false){
 const b=getBook(id);if(!b)return;
 S.lastReadId=id;S._rStart=Date.now();S._rPct=prog(id).pct||0;save(true);
 if(listen&&b.aazChapters&&b.aazChapters.length){playAazBook(b);return}
 const rawCh=b.chapters&&b.chapters.length?b.chapters:bookText(b);
 const chapters=rawCh.map(c=>Array.isArray(c)?[c[0],c.slice(1).flatMap(x=>Array.isArray(x)?x:[x])]:c);
 R={book:b,chapters,chap:Math.min(prog(id).chap||0,chapters.length-1),page:0,mode:S.settings.mode||"scroll"};
 stopTTS();
 $("#reader").classList.add("open");$("#reader").dataset.rt=S.settings.rt||"paper";
 $("#rTitle").textContent=b.title;$("#rSub").textContent=b.author+" • "+(b.series||"");
 $("#fontSizeR").value=S.settings.fs;$("#lineHR").value=S.settings.lh;$("#widthR").value=S.settings.w;$("#readerFontSel").value=S.settings.font;$("#brightR").value=S.settings.bright;$("#readerModeSel").value=R.mode;
 applyReaderStyle();renderChapter();renderToc();renderBookmarks();
 const hasPdf=b.kind==="PDF"&&pdfSess&&pdfSess.bookId===id;
 $("#pdfModeOpt").textContent=hasPdf?"PDF Pages (आपकी file)":"PDF Pages (PDF upload के बाद)";
 if(listen)setTimeout(()=>toggleTTS(true),350);
 document.body.style.overflow="hidden";
}
function closeReader(){stopTTS();$("#reader").classList.remove("open");document.body.style.overflow="";
 try{if(S._rStart&&R.book){const mins=(Date.now()-S._rStart)/60000;const pd=Math.max(0,((prog(R.book.id).pct||0)-(S._rPct||0))/100*(R.book.pages||200));if(mins>0.5&&pd>0.5){const wpm=Math.round(pd*180/mins);if(wpm>20&&wpm<600){S.wpmSamples=[...(S.wpmSamples||[]),wpm].slice(-12)}}}}catch(e){}
 save(true);refreshAll()}
function renderChapter(){
 const [ct,paras]=R.chapters[R.chap]||["",[]];
 $("#rKicker").textContent="अध्याय "+(R.chap+1)+" / "+R.chapters.length;$("#rChapTitle").textContent=ct;
 const body=$("#rBody");const mode=$("#readerModeSel").value;
 const perPage=2;const pages=Math.max(1,Math.ceil(paras.length/perPage));R.page=Math.min(R.page,pages-1);
 let html=paras.map((p,i)=>{const onPage=mode!=="page"||(Math.floor(i/perPage)===R.page);return `<p data-idx="${i}" class="${onPage?"":"hidden"}">${applyHighlights(esc(p),R.book.id)}</p>`}).join("");
 body.innerHTML=html;body.classList.toggle("pageMode",mode==="page");
 $("#rChapInfo").textContent=mode==="page"?("पृष्ठ "+(R.page+1)+" / "+pages):("");
 $("#rChapSlider").max=R.chapters.length-1;$("#rChapSlider").value=R.chap;
 const p=prog(R.book.id);setProg(R.book.id,{chap:R.chap,pct:Math.max(p.pct,Math.round((R.chap+ (mode==="page"?R.page/perPage:0.4))/R.chapters.length*100))});
 updateRProg();$("#readerScroll").scrollTop=0;renderToc();
 const mins=Math.max(1,Math.round(paras.join(" ").split(/\s+/).length/180));
 $("#rTimeLeft").textContent="~"+mins+" min इस अध्याय में";
 const nb=$("#rNotesBox");nb.innerHTML=`<div style="border-top:1px dashed rgba(128,110,80,.5);margin-top:26px;padding-top:16px"><b>✍️ इस अध्याय का मेरा note</b><div class="rowbtns"><input id="chapNoteIn" placeholder="एक line लिखें जो याद रखनी है…" style="flex:1;padding:10px;border-radius:12px"><button class="pillbtn" onclick="saveChapNote()">Save</button></div><div id="chapNotes"></div></div>`;
 renderChapNotes();
}
function saveChapNote(){const v=$("#chapNoteIn").value.trim();if(!v)return;const k="note_"+R.book.id+"_"+R.chap;const arr=JSON.parse(localStorage.getItem(k)||"[]");arr.push(v);localStorage.setItem(k,JSON.stringify(arr));renderChapNotes();toast("✍️ Note save हुआ")}
function renderChapNotes(){const k="note_"+R.book.id+"_"+R.chap;const arr=JSON.parse(localStorage.getItem(k)||"[]");const el=$("#chapNotes");if(el)el.innerHTML=arr.map(n=>`<div class="hlItem"><p style="margin:0">📌 ${esc(n)}</p></div>`).join("")}
function applyHighlights(escaped,bookId){
 let out=escaped;S.highlights.filter(h=>!h.srcId||h.srcId===bookId).forEach((h,i)=>{
  const key=esc(h.text.slice(0,60));if(key.length>8&&out.includes(key))out=out.replace(key,`<mark class="hl c${(i%4)+1}" title="${esc(h.src||"")}">${key}</mark>`)});
 return out;
}
function updateRProg(){const sc=$("#readerScroll");const max=sc.scrollHeight-sc.clientHeight;const frac=max>0?sc.scrollTop/max:0;const total=(R.chap+ (frac*0.9+0.1))/R.chapters.length;$("#rProgBar").style.width=Math.min(100,total*100)+"%";
 const p=prog(R.book.id);const pct=Math.max(p.pct,Math.round(total*100));if(pct!==p.pct)setProg(R.book.id,{pct});}
$("#readerScroll")?.addEventListener?.("scroll",()=>updateRProg());
document.addEventListener("scroll",e=>{if(e.target&&e.target.id==="readerScroll")updateRProg()},true);
function changeChapter(d){const n=R.chap+d;if(n<0||n>=R.chapters.length)return toast(d>0?"📘 यह आख़िरी अध्याय है — Finished दबाएँ या Download करके पूरा पढ़ें":"पहला अध्याय है");stopTTS();R.chap=n;R.page=0;renderChapter()}
function jumpChapter(v){stopTTS();R.chap=+v;R.page=0;renderChapter()}
function flipPage(d){if($("#readerModeSel").value==="page"){const paras=R.chapters[R.chap][1];const pages=Math.ceil(paras.length/2);
 if(d>0&&R.page>=pages-1)return changeChapter(1);if(d<0&&R.page<=0)return changeChapter(-1);R.page+=d;renderChapter();return}
 if(d>0)$("#readerScroll").scrollBy({top:innerHeight*0.75,behavior:"smooth"});else $("#readerScroll").scrollBy({top:-innerHeight*0.75,behavior:"smooth"})}
function finishBook(){setProg(R.book.id,{finished:true,pct:100});if(!inList("done",R.book.id))S.lists.done.push(R.book.id);S.finishedCount=(S.finishedCount||0)+1;save();addMinutes(5);toast("🎉🎉 किताब पूरी! आपने एक और किताब खत्म की — proud of you! 🏆");closeReader()}
function rateCurrent(){const v=prompt("इस किताब को 1–5 stars दें:");if(v&&+v>=1&&+v<=5){setProg(R.book.id,{rating:+v});toast("⭐ धन्यवाद! Rating: "+"★".repeat(+v))}}
function saveBookmark(){const k=R.book.id;S.bookmarks[k]=S.bookmarks[k]||[];S.bookmarks[k].push({chap:R.chap,label:R.chapters[R.chap][0],ts:Date.now()});save(true);renderBookmarks();toast("🔖 Bookmark save — अध्याय "+(R.chap+1))}
function renderBookmarks(){const el=$("#bookmarkList");if(!el)return;const arr=(R.book?S.bookmarks[R.book.id]:[])||[];el.innerHTML=arr.length?arr.map((b,i)=>`<button class="tocItem" onclick="R.chap=${b.chap};R.page=0;renderChapter()">🔖 ${esc(b.label)} <small>(${new Date(b.ts).toLocaleTimeString()})</small></button>`).join(""):'<p class="muted">कोई bookmark नहीं</p>'}
function renderToc(){const el=$("#tocList");if(!el||!R.chapters)return;el.innerHTML=R.chapters.map((c,i)=>`<button class="tocItem ${i===R.chap?"on":""}" onclick="R.chap=${i};R.page=0;renderChapter()">${i+1}. ${esc(c[0])}</button>`).join("")}
function toggleReaderPanel(which){$("#readerPanelAa").classList.toggle("hidden",which!=="aa");$("#readerPanelToc").classList.toggle("hidden",which!=="toc");if(which==="toc")renderBookmarks()}
function setReaderTheme(t){S.settings.rt=t;$("#reader").dataset.rt=t;save(true)}
function setAccent(c){S.settings.accent=c;document.documentElement.style.setProperty("--accent",c);save(true);toast("🎨 Accent color बदल गया")}
function applyReaderStyle(){
 const fs=$("#fontSizeR").value,lh=$("#lineHR").value,w=$("#widthR").value,font=$("#readerFontSel").value,br=$("#brightR").value,mode=$("#readerModeSel").value;
 S.settings={...S.settings,fs:+fs,lh:+lh,w:+w,font,bright:+br,mode};save(true);
 $("#fontSizeVal").textContent=fs+"px";const page=$("#readerPage");page.style.maxWidth=w+"%";page.style.filter=`brightness(${br}%)`;
 const body=$("#rBody");body.style.fontSize=fs+"px";body.style.lineHeight=(lh/10).toFixed(2);
 body.style.fontFamily=font==="sans"?"Inter,'Noto Sans Devanagari',sans-serif":font==="hindi"?"'Noto Serif Devanagari',serif":font==="dys"?"Verdana,'Noto Sans Devanagari',sans-serif":"Georgia,'Noto Serif Devanagari',serif";
 if(R.book){R.page=R.page||0;const wasMode=body.classList.contains("pageMode");if((mode==="page")!==wasMode||true){/* re-render only if mode changed vs stored */}}
 if(R._lastMode!==mode&&R.book){R._lastMode=mode;renderChapter()}
 const isPdf=mode==="pdf";$("#pdfStage").classList.toggle("hidden",!isPdf);$("#readerScroll").classList.toggle("hidden",isPdf);
 if(isPdf)renderPdfPage();
}
/* selection toolbar + dictionary */
let selTextStored="";
document.addEventListener("selectionchange",()=>{
 const sel=document.getSelection();const tb=$("#selToolbar");if(!$("#reader").classList.contains("open"))return;
 if(!sel||sel.isCollapsed||!sel.toString().trim()||!sel.anchorNode?.parentElement?.closest("#rBody")){tb.classList.add("hidden");return}
 selTextStored=sel.toString().trim();const r=sel.getRangeAt(0).getBoundingClientRect();
 tb.classList.remove("hidden");tb.style.left=Math.max(8,Math.min(innerWidth-330,r.left))+"px";tb.style.top=Math.max(70,r.top-52)+"px";
});
async function selAction(act){
 const t=selTextStored;if(!t)return;
 if(act==="highlight"){S.highlights.unshift({id:"h"+Date.now(),text:t.slice(0,600),src:R.book.title,srcId:R.book.id,ts:Date.now()});save();renderChapter();toast("🖍️ Highlight हो गया!");addMinutes(0)}
 else if(act==="quote"){saveHighlight(t,R.book.title+" • "+R.chapters[R.chap][0],R.book.id)}
 else if(act==="copy"){await copyText(t)}
 else if(act==="dict"){lookupWord(t)}
 else if(act==="note"){$("#noteModalSel").textContent="“"+t.slice(0,120)+"” — "+R.book.title;$("#noteModalText").value="";openModal("noteModal")}
 else if(act==="share"){saveHighlight(t,R.book.title);setQuote(t,R.book.title);closeReader();go("highlights")}
 $("#selToolbar").classList.add("hidden");
}
function saveModalNote(){const v=$("#noteModalText").value.trim();if(!v)return;const k="note_"+R.book.id+"_"+R.chap;const arr=JSON.parse(localStorage.getItem(k)||"[]");arr.push(v+" — (“"+selTextStored.slice(0,80)+"”)");localStorage.setItem(k,JSON.stringify(arr));closeModal("noteModal");renderChapNotes();toast("✍️ Note इस अध्याय में save हुआ")}
const MINI_DICT={the:"वह / यह",and:"और",time:"समय",love:"प्रेम",life:"ज़िंदगी",day:"दिन",light:"रोशनी",heart:"दिल",world:"दुनिया",book:"किताब",read:"पढ़ना",learn:"सीखना",courage:"साहस",hope:"आशा",truth:"सच",peace:"शांति",success:"सफलता",friend:"मित्र",happy:"खुश",beautiful:"सुंदर",knowledge:"ज्ञान",wisdom:"बुद्धिमानी",chapter:"अध्याय",story:"कहानी",dream:"सपना"};
async function lookupWord(raw){
 const word=String(raw).trim().split(/\s+/).pop().replace(/[^A-Za-z\u0900-\u097F-]/g,"");if(!word)return;
 const card=$("#dictCard");card.classList.remove("hidden");
 card.innerHTML=`<button class="closeX" style="position:static;float:right" onclick="document.getElementById('dictCard').classList.add('hidden')">✕</button><h3>📖 ${esc(word)}</h3><p class="muted">अर्थ खोज रहे हैं…</p>`;
 const hi=DICT_HINT[word];let meanings=[];
 if(MINI_DICT[word.toLowerCase()])meanings.push(MINI_DICT[word.toLowerCase()]);
 if(hi)meanings.push(hi);
 try{const r=await fetch("https://api.dictionaryapi.dev/api/v2/entries/en/"+encodeURIComponent(word));if(r.ok){const j=await r.json();const defs=(j[0]?.meanings||[]).flatMap(m=>m.definitions.slice(0,2).map(d=>d.definition));meanings=[...meanings,...defs];window._dictPhon=j[0].phonetic||((j[0].phonetics||[]).find(x=>x.text)||{}).text||"";window._dictPos=(j[0].meanings&&j[0].meanings[0]&&j[0].meanings[0].partOfSpeech)||""}}catch(e){}
 if(!meanings.length)meanings=["(इस शब्द का छोटा अर्थ book में नहीं मिला — Google/Wiktionary पर search करें) Open: https://en.wiktionary.org/wiki/"+word];
 window._dictLast={word,meaning:meanings[0]||""};
 card.innerHTML=`<button class="closeX" style="position:static;float:right" onclick="document.getElementById('dictCard').classList.add('hidden')">✕</button><span class="kicker">Dictionary</span><h2 style="margin:8px 0 2px;font-family:Fraunces,serif;font-size:26px">${esc(word)}</h2>${window._dictPhon?`<span class="muted">/${esc(window._dictPhon)}/</span>`:""} ${window._dictPos?`<em class="muted">${esc(window._dictPos)}</em>`:""}${meanings.slice(0,4).map((m,i)=>`<p style="margin:7px 0">${i+1}. ${esc(m)}</p>`).join("")}<div class="rowbtns"><button class="miniBtn" onclick="saveDictWord()">⭐ Save शब्द</button><button class="miniBtn" onclick="speakWord('${esc(word)}')">🔊 सुनें</button></div>`;
}
function saveDictWord(){const d=window._dictLast;if(d)saveHighlight(d.word+" — "+d.meaning,"Dictionary से")
}
function speakWord(w){try{const u=new SpeechSynthesisUtterance(w);u.lang=/[\u0900-\u097F]/.test(w)?"hi-IN":"en-IN";speechSynthesis.speak(u)}catch(e){}}
/* TTS */
let tts={on:false,idx:0};
function toggleTTS(force){
 if(tts.on&&!force){stopTTS();$("#rListenBtn").textContent="🎧 सुनो";return}
 stopTTS();tts.on=true;tts.idx=0;$("#rListenBtn").textContent="⏹ बंद करो";
 const paras=R.chapters[R.chap][1];
 const speakPara=()=>{
  if(!tts.on)return;
  if(tts.idx>=paras.length){tts.on=false;$("#rListenBtn").textContent="🎧 सुनो";toast("🎧 अध्याय पूरा सुना! आगे बढ़ें?");return}
  $$("#rBody p").forEach(p=>p.classList.toggle("speaking",+p.dataset.idx===tts.idx));
  const u=new SpeechSynthesisUtterance(paras[tts.idx]);
  const hi=/[\u0900-\u097F]/.test(paras[tts.idx]);
  u.lang=hi?"hi-IN":"en-IN";u.rate=0.95;
  const vs=speechSynthesis.getVoices();const v=vs.find(v=>v.lang&&v.lang.startsWith(hi?"hi":"en"));if(v)u.voice=v;
  u.onend=()=>{tts.idx++;speakPara()};u.onerror=()=>{tts.idx++;speakPara()};
  speechSynthesis.speak(u);
 };
 setTimeout(speakPara,120);toast("🎧 सुनना शुरू — हिंदी/English आवाज़ (device voices)");
}
function stopTTS(){tts.on=false;try{speechSynthesis.cancel()}catch(e){}const b=$("#rListenBtn");if(b)b.textContent="🎧 सुनो";$$("#rBody p.speaking").forEach(p=>p.classList.remove("speaking"))}
if(window.speechSynthesis)speechSynthesis.onvoiceschanged=()=>{};

/* ---------- PDF ---------- */
async function renderPdfPage(){
 const wrap=$("#pdfCanvasWrap");if(!pdfSess||!pdfSess.doc){wrap.innerHTML='<p style="padding:30px">PDF upload करें — Book Upload (PDF/EPUB) से।</p>';return}
 const doc=pdfSess.doc;wrap.innerHTML="";$("#pdfPageInfo").textContent="पृष्ठ "+pdfSess.page+" / "+doc.numPages;
 const pages=($("#pdfSpread")?.checked&&pdfSess.page<doc.numPages)?[pdfSess.page,pdfSess.page+1]:[pdfSess.page];
 for(const pn of pages){try{const page=await doc.getPage(pn);const vp=page.getViewport({scale:pdfSess.zoom||1.1,rotation:pdfSess.rot||0});
  const cv=document.createElement("canvas");cv.width=vp.width;cv.height=vp.height;await page.render({canvasContext:cv.getContext("2d"),viewport:vp}).promise;wrap.appendChild(cv);}catch(e){}}
}
async function pdfPage(d){if(!pdfSess)return;pdfSess.page=Math.max(1,Math.min(pdfSess.doc.numPages,pdfSess.page+d));renderPdfPage()}
function pdfZoom(d){if(!pdfSess)pdfSess={doc:null,page:1,zoom:1.1,rot:0};pdfSess.zoom=Math.max(.4,Math.min(3,(pdfSess.zoom||1.1)+d));renderPdfPage()}
function pdfFit(){if(pdfSess){pdfSess.zoom=Math.max(.5,(innerWidth-80)/900)}renderPdfPage()}
function pdfRotate(){if(pdfSess)pdfSess.rot=((pdfSess.rot||0)+90)%360;renderPdfPage()}

/* ---------- upload handling ---------- */
async function processFile(file){
 toast("⏳ "+file.name+" पढ़ रहे हैं…");
 try{
  if(file.type==="application/pdf"||/\.pdf$/i.test(file.name)){
   if(!window.pdfjsLib)return toast("⚠️ PDF library (CDN) load नहीं हुई — internet चालू करके refresh करें, या TXT upload करें।");
   pdfjsLib.GlobalWorkerOptions.workerSrc="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
   const buf=await file.arrayBuffer();const doc=await pdfjsLib.getDocument({data:buf}).promise;
   let full=[];const pageTexts=[];
   for(let i=1;i<=doc.numPages;i++){const pg=await doc.getPage(i);const tc=await pg.getTextContent();const txt=tc.items.map(it=>it.str).join(" ");pageTexts.push(txt);full.push(txt)}
   const text=full.join("\n\n").slice(0,900000);
   const bk=textToChapters(file.name.replace(/\.pdf$/i,""),text||"(इस PDF में selectable text नहीं मिला — यह scanned/image PDF हो सकती है। PDF Pages mode में pages देखें।)","PDF","आपकी upload की हुई PDF");
   bk.kind="PDF";S.myBooks.unshift(bk);pdfSess={doc,page:1,zoom:1.1,rot:0,bookId:bk.id};save();
   openBook(bk.id);setTimeout(()=>{$("#readerModeSel").value="pdf";R._lastMode="pdf";applyReaderStyle()},300);
   toast("📄 PDF तैयार! Flip से pages, Aa से zoom/theme — text भी किताब बन गया ⭐");
   return;
  }
  if(/\.epub$/i.test(file.name)){
   if(!window.JSZip)return toast("⚠️ EPUB library load नहीं हुई — TXT upload आज़माएँ।");
   const zip=await JSZip.loadAsync(await file.arrayBuffer());
   const cont=await zip.file("META-INF/container.xml").async("text");
   const rootPath=(cont.match(/full-path="([^"]+)"/)||[])[1];const opf=await zip.file(rootPath).async("text");
   const opfDir=rootPath.includes("/")?rootPath.slice(0,rootPath.lastIndexOf("/")+1):"";
   const manifest={};[...opf.matchAll(/<item[^>]+id="([^"]+)"[^>]+href="([^"]+)"/g)].forEach(m=>manifest[m[1]]=m[2]);
   const spine=[...opf.matchAll(/<itemref[^>]+idref="([^"]+)"/g)].map(m=>manifest[m[1]]).filter(Boolean);
   const chapters=[];
   for(const href of spine.slice(0,60)){const f=zip.file(opfDir+href)||zip.file(href);if(!f)continue;const xhtml=await f.async("text");
    const doc=new DOMParser().parseFromString(xhtml,"text/html");const t=doc.querySelector("h1,h2")?.textContent?.trim()||("अध्याय "+(chapters.length+1));
    const paras=[...doc.querySelectorAll("p")].map(p=>p.textContent.trim()).filter(Boolean);
    if(paras.length)chapters.push([t.slice(0,80),paras]);}
   if(!chapters.length)throw new Error("epub empty");
   const bk={id:"m"+Date.now(),title:file.name.replace(/\.epub$/i,""),author:"आपकी EPUB",genre:"EPUB",lang:"hi",pages:chapters.length*10,rating:5,series:"मेरी किताबें",desc:"EPUB upload",textKey:null,icon:"📖",colors:GRAB(file.name),freeFull:false,kind:"EPUB",chapters};
   S.myBooks.unshift(bk);save();openBook(bk.id);toast("📖 EPUB किताब बन गई — flip/sunna/highlight सब चलेगा!");return;
  }
  let text=await file.text();
  if(/\.html?$/i.test(file.name)){const doc=new DOMParser().parseFromString(text,"text/html");doc.querySelectorAll("script,style").forEach(e=>e.remove());text=[...doc.querySelectorAll("h1,h2,h3,p,li")].map(e=>e.textContent.trim()).filter(t=>t.length>20).join("\n\n")||doc.body.textContent}
  const bk=textToChapters(file.name.replace(/\.[^.]+$/,""),text,"Uploaded","आपकी file");bk.kind="File";S.myBooks.unshift(bk);save();openBook(bk.id);toast("📚 किताब बन गई! अब flip करके पढ़ें या 🎧 सुनें");
 }catch(e){console.error(e);toast("⚠️ File पढ़ने में समस्या — दूसरी file (TXT/PDF with text) आज़माएँ")}
}
$("#fileInput").addEventListener("change",e=>{if(e.target.files[0])processFile(e.target.files[0]);e.target.value=""});
document.addEventListener("dragover",e=>e.preventDefault());
document.addEventListener("drop",e=>{e.preventDefault();const f=e.dataTransfer.files&&e.dataTransfer.files[0];if(f)processFile(f)});

/* ---------- player ---------- */
let PL={track:null,repeat:false,shuffle:false};
const audioEl=$("#audioEl");window.audioEl=audioEl;
function epTrack(ep,show){return {id:ep.id,title:ep.title,sub:show.title||"",icon:show.icon||"🎧",colors:show.colors||["#C2410C","#0F766E"],audio:ep.audio||show.audio||ALLPODS().find(p=>p.id===show.id)?.audio,podId:show.id}}
function playEpisode(ep,show){const tr=epTrack(ep,show);if(!tr.audio)return toast("इस episode का audio link नहीं मिला");setTrack(tr,true);enqueue(tr,true)}
function playShow(podId){const p=ALLPODS().find(x=>x.id===podId);if(!p||!p.episodes.length)return;playEpisode(p.episodes[0],{title:p.title,icon:p.icon,colors:p.colors,id:p.id,audio:p.audio})}
async function setTrack(tr,play){
 PL.track=tr;document.body.classList.remove("noTrack");S.lastTrack={...tr};S.recentPlayed=[{...tr},...(S.recentPlayed||[]).filter(x=>x.id!==tr.id)].slice(0,10);save(true);renderOneClick();renderRecent();
 audioEl.playbackRate=+($("#speedSel")?.value||1);
 $("#nowTitle").textContent=tr.title;$("#nowSub").textContent=tr.sub;$("#expTitle").textContent=tr.title;$("#expSub").textContent=tr.sub;
 $("#nowCover").textContent=tr.icon;$("#expCover").textContent=tr.icon;
 const g=`linear-gradient(135deg,${tr.colors[0]},${tr.colors[1]})`;$("#nowCover").style.background=g;$("#expCover").style.background=g;const _sh=$(".sheet");if(_sh)_sh.style.background="radial-gradient(900px 520px at 50% -10%,"+tr.colors[0]+"73,transparent 65%),linear-gradient(180deg,#191722,#0B0D10 55%)";
 try{if("mediaSession" in navigator){navigator.mediaSession.metadata=new MediaMetadata({title:tr.title,artist:tr.sub||"PadhoSuno",album:"PadhoSuno",artwork:[{src:"icon.svg",sizes:"192x192",type:"image/svg+xml"}]});navigator.mediaSession.playbackState=play?"playing":"paused"}}catch(e){}
 document.title=(play?"▶ ":"")+tr.title+" • PadhoSuno";
 if(play&&navigator.wakeLock){navigator.wakeLock.request("screen").catch(()=>{})}
 let src=tr.audio;
 try{const cached=await getCachedAudio(tr.id);if(cached)src=cached}catch(e){}
 if(PL.track!==tr)return;
 const _pct=tr.id&&S.podProg?S.podProg[tr.id]:0;
 if(_pct&&_pct>2&&_pct<95){const _h=()=>{try{if(audioEl.duration>10)audioEl.currentTime=audioEl.duration*_pct/100}catch(e){}};audioEl.addEventListener("loadedmetadata",_h,{once:true})}
 audioEl.src=src;
 if(play)audioEl.play().then(()=>{paintPlay(false);$("#nowCover").classList.add("playing");$("#expCover").classList.add("playing")}).catch(()=>toast("▶ Play दबाएँ — browser ने auto-play रोका"));
}
const SVG_PLAY='<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';
const SVG_PAUSE='<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>';
function paintPlay(paused){const h=paused?SVG_PLAY:SVG_PAUSE;const b1=$("#playBtn"),b2=$("#playBtn2");if(b1)b1.innerHTML=h;if(b2)b2.innerHTML=h}
function togglePlay(){
 if(!PL.track){const p=ALLPODS()[0];if(p)playShow(p.id);return}
 if(audioEl.paused){audioEl.play();paintPlay(false);$("#nowCover").classList.add("playing");$("#expCover").classList.add("playing")}
 else{audioEl.pause();paintPlay(true);$("#nowCover").classList.remove("playing");$("#expCover").classList.remove("playing")}}
function seekTo(v){if(audioEl.duration)audioEl.currentTime=v/1000*audioEl.duration}
function setSpeed(v){audioEl.playbackRate=+v;const sel=$("#speedSel");if(sel)[...sel.options].forEach(o=>{if(+o.value===+v)sel.value=o.value});toast("⏩ Speed "+v+"×");updateNpTools()}
function setSleep(v){const m=+v;clearTimeout(PL._sleep);if(m>0){PL._sleep=setTimeout(()=>{audioEl.pause();$("#sleepSel").value="0";toast("🌙 Sleep timer — audio बंद हो गया. शुभ रात्रि!")},m*60000);toast("🌙 "+m+" min बाद बंद होगा")}}
function cycleRepeat(){PL.repeat=!PL.repeat;$("#repeatBtn").textContent=PL.repeat?"🔂":"🔁";toast("Repeat "+(PL.repeat?"ON":"OFF"))}
function toggleShuffle(){PL.shuffle=!PL.shuffle;$("#shuffleBtn").textContent=PL.shuffle?"🔀":"🔀";$("#shuffleBtn").style.opacity=PL.shuffle?"1":".45";toast("Shuffle "+(PL.shuffle?"ON":"OFF"))}
function enqueue(tr,front){if(!S.queue.some(q=>q.id===tr.id)){if(front)S.queue.unshift(tr);else S.queue.push(tr);save(true);renderQueue()}}
function queueEp(ep,show){enqueue(epTrack(ep,show));toast("🎵 Queue में जुड़ा")}
function addCurrentToListen(){if(PL.track&&PL.track.podId){if(!inList("tolisten",PL.track.podId)){S.lists.tolisten.push(PL.track.podId);save()}toast("🎧 To-Listen में save");refreshAll()}}
function idbOpen(){return new Promise((res,rej)=>{const rq=indexedDB.open("padhosuno-dl-v1",1);rq.onupgradeneeded=()=>{try{rq.result.createObjectStore("files")}catch(e){}};rq.onsuccess=()=>res(rq.result);rq.onerror=()=>rej(rq.error)})}
async function idbPut(id,blob){const db=await idbOpen();return new Promise((res,rej)=>{const tx=db.transaction("files","readwrite");tx.objectStore("files").put(blob,id);tx.oncomplete=()=>res();tx.onerror=()=>rej(tx.error)})}
async function idbGet(id){const db=await idbOpen();return new Promise((res,rej)=>{const rq=db.transaction("files").objectStore("files").get(id);rq.onsuccess=()=>res(rq.result||null);rq.onerror=()=>rej(rq.error)})}
async function idbDel(id){const db=await idbOpen();return new Promise((res,rej)=>{const tx=db.transaction("files","readwrite");tx.objectStore("files").delete(id);tx.oncomplete=()=>res();tx.onerror=()=>rej(tx.error)})}
async function opfsDir(){if(!navigator.storage||!navigator.storage.getDirectory)return null;try{return await navigator.storage.getDirectory()}catch(e){return null}}
function dlKey(id){return String(id).replace(/[^a-z0-9_-]/gi,"_").slice(0,80)+".audio"}
async function getCachedAudio(id){
 if(!(S.downloads&&S.downloads[id]))return null;
 try{const b=await idbGet(id);if(b)return URL.createObjectURL(b)}catch(e){}
 const dir=await opfsDir();if(!dir)return null;
 try{const fh=await dir.getFileHandle(dlKey(id));const f=await fh.getFile();return URL.createObjectURL(f)}catch(e){return null}
}
async function cacheAudioByTrack(tr){
 if(!tr||!tr.audio)return toast("Iska audio link nahi mila");
 if(S.downloads&&S.downloads[tr.id]&&!S.downloads[tr.id].pending)return toast("⬇ यह pehle se downloaded hai — offline ready ✅");
 S.downloads=S.downloads||{};S.downloads[tr.id]={title:tr.title,sub:tr.sub||"",audio:tr.audio,pending:true,ts:Date.now()};save(true);renderDownloads();
 toast("⬇ Background me download ho raha hai: "+String(tr.title).slice(0,45)+"…");
 try{
  const r=await fetch(tr.audio);if(!r.ok)throw new Error("http "+r.status);
  let blob;
  if(r.body&&r.body.getReader){const reader=r.body.getReader();const parts=[];let got=0,lastP=0;
   while(true){const chunk=await reader.read();if(chunk.done)break;parts.push(chunk.value);got+=chunk.value.length;
    if(Date.now()-lastP>5000){lastP=Date.now();if(S.downloads[tr.id]){S.downloads[tr.id].got=got;save(true);renderDownloads()}}}
   blob=new Blob(parts,{type:r.headers.get("content-type")||"audio/mpeg"});
  }else blob=await r.blob();
  let stored=false;
  try{await idbPut(tr.id,blob);stored=true}catch(e){}
  if(!stored){const dir=await opfsDir();if(!dir)throw new Error("storage unsupported");const fh=await dir.getFileHandle(dlKey(tr.id),{create:true});const w=await fh.createWritable();await w.write(blob);await w.close()}
  S.downloads[tr.id]={title:tr.title,sub:tr.sub||"",audio:tr.audio,size:blob.size,ts:Date.now()};save();renderDownloads();
  toast("✅ Download complete — ab offline chalega: "+String(tr.title).slice(0,40));
 }catch(e){
  delete S.downloads[tr.id];save(true);renderDownloads();
  toast("⚠️ Background cache is source se nahi hua — direct download khol rahe hain");window.open(tr.audio,"_blank");
 }
}
function cachePodEp(podId,epId){const p=ALLPODS().find(x=>x.id===podId);const e=p&&p.episodes.find(x=>x.id===epId);if(e)cacheAudioByTrack({id:e.id,title:e.title,sub:p.title,audio:e.audio||p.audio})}
function cacheAudioByQueueIdx(i){const t=S.queue[i];if(t)cacheAudioByTrack(t)}
async function removeDownload(id){
 try{await idbDel(id)}catch(e){}
 try{const dir=await opfsDir();if(dir)await dir.removeEntry(dlKey(id))}catch(e){}
 if(S.downloads)delete S.downloads[id];save(true);renderDownloads();toast("Download hata diya gaya");
}
function playDownload(id){const d=(S.downloads||{})[id];if(d)setTrack({id,title:d.title,sub:d.sub||"",icon:"⬇",colors:["#7C2D12","#0F766E"],audio:d.audio},true)}
function renderDownloads(){
 const el=$("#downloadedList");if(!el)return;const ents=Object.entries(S.downloads||{});
 el.innerHTML=ents.length?ents.map(([id,d])=>`<div class="epRow"><button class="playEp" onclick="playDownload('${id}')">▶</button><div style="flex:1"><b style="font-size:13px">${esc(d.title)}</b><br><small class="muted">${d.pending?("⏳ Download ho raha hai… "+(d.got?((d.got/1048576).toFixed(1)+" MB"):"")):("⬇ Offline ready"+(d.size?(" • "+(d.size/1048576).toFixed(1)+" MB"):""))} ${esc(d.sub||"")}</small></div><button class="miniBtn" onclick="removeDownload('${id}')">🗑</button></div>`).join(""):'<p class="muted small">अभी कुछ download नहीं — episode/chapter पर ⬇ दबाएँ, background में cache होगा और बिना internet चलेगा।</p>';
}
function downloadCurrent(){if(PL.track)cacheAudioByTrack(PL.track);else toast("पहले कोई episode चलाएँ")}
function nextTrack(force){
 if(PL.repeat&&!force){audioEl.currentTime=0;audioEl.play();return}
 let n=null;
 if(PL.shuffle&&S.queue.length)n=S.queue[Math.floor(Math.random()*S.queue.length)];
 else{const i=S.queue.findIndex(q=>PL.track&&q.id===PL.track.id);n=S.queue[i+1]||S.queue[0]}
 if(n&&(!PL.track||n.id!==PL.track.id))setTrack(n,true);else if(!n)toast("Queue खाली है — episode पर ＋ दबाएँ")}
function prevTrack(){if(audioEl.currentTime>5){audioEl.currentTime=0;return}const i=S.queue.findIndex(q=>PL.track&&q.id===PL.track.id);const p=S.queue[i-1];if(p)setTrack(p,true)}
function closeDock(){try{audioEl.pause()}catch(e){}togglePlayerExpand(false);document.body.classList.add("noTrack");paintPlay(true);try{if("mediaSession" in navigator)navigator.mediaSession.playbackState="none"}catch(e){}document.title="PadhoSuno — किताबें • पॉडकास्ट • ऑडियोबुक"}
function togglePlayerExpand(force){const el=$("#playerExpand");const open=force!==undefined?force:!el.classList.contains("open");el.classList.toggle("open",open);if(open){renderQueue();npTab('main');updateNpTools()}}
function renderQueue(){
 const html=S.queue.length?S.queue.map((q,i)=>`<div class="epRow"><button class="playEp" onclick="setTrackByIdx(${i})">▶</button><div style="flex:1"><b style="font-size:13px">${esc(q.title)}</b><br><small class="muted">${esc(q.sub)}</small></div>${(S.downloads&&S.downloads[q.id]&&!S.downloads[q.id].pending)?'<span class="contPill">⬇ ✓</span>':''}<button class="miniBtn" title="Background download — offline" onclick="cacheAudioByQueueIdx(${i})">⬇</button><button class="miniBtn" onclick="removeQueue(${i})">✕</button></div>`).join(""):`<p class="muted">Queue खाली है — किसी episode पर “＋” दबाकर playlist बनाएँ।</p>`;
 const q1=$("#queueList"),q2=$("#expQueue");if(q1)q1.innerHTML=html;if(q2)q2.innerHTML=html;renderDownloads();
}
function setTrackByIdx(i){setTrack(S.queue[i],true)}
function removeQueue(i){S.queue.splice(i,1);save(true);renderQueue()}
audioEl.addEventListener("timeupdate",()=>{
 if(!audioEl.duration)return;const v=Math.round(audioEl.currentTime/audioEl.duration*1000);
 const s1=$("#seekBar"),s2=$("#seekBar2");if(s1)s1.value=v;if(s2)s2.value=v;
 $("#curTime").textContent=fmtT(audioEl.currentTime);const _dp=$("#dockProg i");if(_dp)_dp.style.width=(audioEl.currentTime/audioEl.duration*100)+"%";$("#durTime").textContent=fmtT(audioEl.duration);
 $("#expCur").textContent=fmtT(audioEl.currentTime);$("#expDur").textContent="-"+fmtT(Math.max(0,audioEl.duration-audioEl.currentTime));
 if(PL.track){S.podProg[PL.track.id]=Math.round(audioEl.currentTime/audioEl.duration*100);if(Math.floor(audioEl.currentTime)%30===0)save(true)}
});
audioEl.addEventListener("ended",()=>{if(PL.track&&PL.track.id){S.epDone=S.epDone||{};if(!S.epDone[PL.track.id]){S.epDone[PL.track.id]=true;save(true);toast("✅ Episode Completed!")}renderPods()}nextTrack(false)});
audioEl.addEventListener("play",()=>{paintPlay(false);$("#nowCover").classList.add("playing");$("#expCover").classList.add("playing")});
audioEl.addEventListener("pause",()=>{paintPlay(true);$("#nowCover").classList.remove("playing");$("#expCover").classList.remove("playing");try{if("mediaSession" in navigator)navigator.mediaSession.playbackState="paused"}catch(e){}});
/* auto habit minutes every 60s while reading/listening */
setInterval(()=>{let active=(document.getElementById("reader").classList.contains("open"))&&!audioEl.paused?true:(!audioEl.paused||$("#reader").classList.contains("open"));if(active&&!audioEl.paused||$("#reader").classList.contains("open")){S.secToday=(S.secToday||0)+60;if(S.secToday>=60){const m=Math.floor(S.secToday/60);S.secToday%=60;S.habit.log[todayKey()]=(S.habit.log[todayKey()]||0)+m;save(true);renderHomeHabit()} }},60000);

/* ---------- sync ---------- */
function exportBackup(){const blob=new Blob([JSON.stringify(S,null,1)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="padhosuno-backup.json";a.click();toast("☁️ Backup download हो गया — दूसरे device पर Import करें")}
async function importBackup(inp){try{const f=inp.files[0];if(!f)return;const j=JSON.parse(await f.text());S={...structuredClone(DEF),...j};save();refreshAll();toast("✅ Backup लागू हो गया!");closeModal("syncModal")}catch(e){toast("⚠️ यह सही backup file नहीं है")}}
function encodeSync(obj){return btoa(unescape(encodeURIComponent(JSON.stringify(obj))))}
function decodeSync(s){return JSON.parse(decodeURIComponent(escape(atob(s.trim()))))}
function makeSyncCode(){$("#syncCodeOut").value=encodeSync(S);toast("🔑 Sync code तैयार — copy करके दूसरे device पर paste करें")}
async function copySyncCode(){const v=$("#syncCodeOut").value;if(!v)return makeSyncCode();try{await navigator.clipboard.writeText(v);toast("📋 Sync code copy हो गया")}catch(e){$("#syncCodeOut").select()}}
function applySyncCode(){try{const j=decodeSync($("#syncCodeIn").value);if(!j||typeof j!=="object")throw 0;S={...structuredClone(DEF),...j};save();refreshAll();toast("☁️ Sync हो गया! दूसरा device अब इससे जुड़ गया");closeModal("syncModal")}catch(e){toast("⚠️ Code सही नहीं है — पूरा code एक साथ paste करें")}}
function setAppTheme(t){S.settings.theme=t;document.documentElement.dataset.theme=t;$("#themeBtn").textContent=t==="dark"?"☀️":"🌙";save(true);toast(t==="dark"?"🌙 Dark mode":"☀️ Light mode")}
function setGoal(v){const n=Math.max(5,Math.min(240,+v||30));S.habit.goal=n;save();renderHomeHabit();toast("🎯 Daily goal: "+n+" min")}

/* ---------- search / lang ---------- */
$("#globalSearch").addEventListener("input",e=>{searchQ=e.target.value.trim();renderBooks();renderPods();if(searchQ&&$("#view-home").classList.contains("active"))go("books")});
let uiLang="hi";
$("#langBtn").addEventListener("click",()=>{uiLang=uiLang==="hi"?"en":"hi";$("#langBtn").textContent=uiLang==="hi"?"हिं":"EN";$("#tagline").textContent=uiLang==="hi"?"Padho • Suno • Seekho — 100% FREE":"Padho • Suno • Seekho — 100% FREE";toast(uiLang==="hi"?"🇮🇳 हिंदी UI":"🇬🇧 English UI — catalogue में हिंदी किताबें भी हैं")});
$("#themeBtn").addEventListener("click",()=>setAppTheme(S.settings.theme==="dark"?"light":"dark"));
document.addEventListener("keydown",e=>{if(!$("#reader").classList.contains("open"))return;if(e.key==="ArrowRight")flipPage(1);if(e.key==="ArrowLeft")flipPage(-1);if(e.key==="Escape")closeReader()});

/* ---------- 🌐 LIVE LIBRARY 1000+ (Open Library) ---------- */
let live={page:1,total:0,items:[],q:"business OR money OR finance OR investing",cat:"💰 Business & Money"};
const LIVE_CATS=[["💰 Business & Money","business OR money OR finance OR investing"],["🏆 Famous Books","classic OR literature OR novel"],["🧠 Self-Help","self-help OR success OR motivation"],["🇮🇳 Hindi Books","hindi"],["🎧 Audiobooks","audiobook"],["🧸 Kids","children OR kids stories"],["🔬 Science","science OR space OR technology"],["📜 History","history OR india"]];
function renderLiveCats(){$("#liveCats").innerHTML=LIVE_CATS.map((c,i)=>`<button class="${live.cat===c[0]?"on":""}" onclick="setLiveCat(${i})">${c[0]}</button>`).join("")}
function setLiveCat(i){live.cat=LIVE_CATS[i][0];live.q=LIVE_CATS[i][1];const q=$("#liveQuery");if(q)q.value="";renderLiveCats();fetchLive(1)}
function liveSearch(){const v=$("#liveQuery").value.trim();if(!v)return toast("🔍 पहले कुछ खोजें");live.q=v;live.cat="🔍 "+v;renderLiveCats();fetchLive(1)}
async function fetchLive(page){
 if(page<1)page=1;const st=$("#liveStatus"),grid=$("#liveGrid");
 if(st)st.textContent="⏳ Open Library से pull कर रहे हैं…";
 try{
  const url="https://openlibrary.org/search.json?q="+encodeURIComponent(live.q)+"&fields=title,author_name,first_publish_year,cover_i,key,subject,ia,number_of_pages_median&limit=24&page="+page;
  const r=await fetchTimeout(url,25000);if(!r.ok)throw new Error("http "+r.status);const j=await r.json();
  live.items=j.docs||[];live.total=j.numFound||0;live.page=page;
  if(st)st.textContent=live.items.length?("✅ "+live.total.toLocaleString("en-IN")+" किताबें इस खोज में उपलब्ध — page बदलकर 1000+ browse करें।"):"कोई result नहीं मिला — दूसरी खोज आज़माएँ।";
  renderLive();
 }catch(e){if(st)st.innerHTML="⚠️ Live Library load नहीं हुई (internet चाहिए)। <button class='miniBtn' onclick='fetchLive(live.page)'>फिर कोशिश करें</button>";if(grid)grid.innerHTML=""}
}
function liveCard(it,i){
 const authors=(it.author_name||[]).join(", ")||"अज्ञात लेखक";
 const cover=it.cover_i?`https://covers.openlibrary.org/b/id/${it.cover_i}-M.jpg`:"";
 const subs=(it.subject||[]).slice(0,3).join(" • ");
 const iaUrl=it.ia&&it.ia.length?("https://archive.org/details/"+it.ia[0]):"";
 return `<div class="bookCard" style="width:auto"><div class="liveCover" style="background:linear-gradient(150deg,#7C2D12,#0F766E)">
 ${cover?`<img loading="lazy" src="${cover}" alt="${esc(it.title)} cover" onerror="this.remove()">`:""}
 <div class="fallback"><span class="genre" style="font-size:9px;letter-spacing:.15em;font-weight:800;opacity:.85">${esc((it.subject&&it.subject[0])||"BOOK")}</span><span class="ct">${esc(it.title)}</span><span style="font-size:11px;opacity:.9">${esc(authors)}</span></div></div>
 <div class="bookMeta"><b>${esc(it.title)}</b><small>${esc(authors)}${it.first_publish_year?(" • "+it.first_publish_year):""}${it.number_of_pages_median?(" • ~"+it.number_of_pages_median+" pages"):""}</small>
 ${subs?`<br><small class="muted">${esc(subs)}</small>`:""}
 ${iaUrl?'<br><small class="muted">🎧 Audiobook/Archive उपलब्ध</small>':""}
 <div class="cardBtns"><button class="miniBtn play" onclick="openLiveSummary(${i},false)">📖 Summary</button><button class="miniBtn" onclick="openLiveSummary(${i},true)">🎧 सुनें</button><button class="miniBtn keepMini" onclick="saveLiveToList(${i},'wishlist')">❤️</button><button class="miniBtn" onclick="saveLiveToList(${i},'toread')">📖 TBR</button><a class="miniBtn" style="text-decoration:none" href="https://openlibrary.org${it.key}" target="_blank" rel="noopener">↗ OL</a>${iaUrl?`<a class="miniBtn" style="text-decoration:none" href="${iaUrl}" target="_blank" rel="noopener">🎧 Archive</a>`:""}</div></div></div>`;
}
function renderLive(){
 renderLiveCats();
 const c=$("#liveCount");if(c)c.textContent=live.total?(live.total.toLocaleString("en-IN")+" books • "+live.cat):"";
 const pi=$("#livePageInfo");if(pi)pi.textContent="Page "+live.page;
 const g=$("#liveGrid");if(g)g.innerHTML=live.items.length?live.items.map(liveCard).join(""):'<div class="empty"><div class="big">🌐</div>Internet चालू करके category चुनें या खोजें।</div>';
}
function defaultLiveSummary(it){
 const subs=(it.subject||[]).slice(0,5).join(", ");
 return [`“${it.title}”${it.first_publish_year?(" ("+it.first_publish_year+")"):""} — ${(it.author_name||[]).join(", ")||"लेखक"} की प्रसिद्ध रचना। ${subs?("मुख्य विषय: "+subs+"."):""} यह summary Open Library के विवरण पर आधारित है — पूरी किताब Open Library/Internet Archive पर free उपलब्ध हो सकती है।`,"इस summary को पढ़कर/सुनकर तय करें कि किताब आपके लिए है या नहीं। पसंद आए तो ❤️ Wishlist या 📖 To-Read में डालें, और ↗ OL button से पूरी किताब खोलें। रोज़ 10 मिनट summary पढ़ना ही अच्छी आदत का पहला कदम है।"];
}
function importLiveItem(it,chapters){
 const ex=S.myBooks.find(b=>b.sourceKey===it.key);if(ex)return ex;
 const bk={id:"ol"+Date.now()+Math.floor(Math.random()*999),title:it.title,author:(it.author_name||[]).join(", ")||"अज्ञात",genre:(it.subject&&it.subject[0])||"Live Book",lang:"en",pages:it.number_of_pages_median||200,rating:0,series:"🌐 Live Library",desc:(it.subject||[]).slice(0,3).join(", "),icon:"🌐",colors:GRAB(it.title),freeFull:false,kind:"Summary",sourceKey:it.key,src:"https://openlibrary.org"+it.key,chapters};
 S.myBooks.unshift(bk);save(true);return bk;
}
async function openLiveSummary(idx,listen){
 const it=live.items[idx];if(!it)return;toast("📖 Summary तैयार हो रही है…");
 let desc="";
 try{const r=await fetch("https://openlibrary.org"+it.key+".json");const j=await r.json();const d=j.description;desc=typeof d==="string"?d:(d&&d.value)||"";}catch(e){}
 const paras=[desc||defaultLiveSummary(it)[0],...defaultLiveSummary(it).slice(1)];
 const bk=importLiveItem(it,[[it.title+" — Summary / सारांश",paras]]);
 openBook(bk.id);if(listen)setTimeout(()=>toggleTTS(true),450);
}
function saveLiveToList(idx,list){
 const it=live.items[idx];if(!it)return;const bk=importLiveItem(it,[[it.title+" — Summary / सारांश",defaultLiveSummary(it)]]);
 if(!inList(list,bk.id))S.lists[list].push(bk.id);save();toast(list==="wishlist"?"❤️ Wishlist में जुड़ी (summary library में save)":"📖 To-Read (Pending) में जुड़ी");
}
function liveSearchInit(){}

/* ---------- 🎬 WATCH: YouTube + Instagram ---------- */
function decHtml(s){const t=document.createElement("textarea");t.innerHTML=String(s||"");return t.value}
function fetchTimeout(url,ms){const c=new AbortController();const t=setTimeout(()=>{try{c.abort()}catch(e){}},ms||9000);return fetch(url,{signal:c.signal}).finally(()=>clearTimeout(t))}
function openWatchEmbed(embedUrl,title,externalUrl,isReel){
 $("#watchTitle").textContent=title||"Watch";
 const ex=$("#watchExternal");ex.href=externalUrl||embedUrl;
 const w=$("#watchFrameWrap");w.className="watchFrame"+(isReel?" reel":"");
 w.innerHTML=`<iframe src="${esc(embedUrl)}" title="video player" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
 openModal("watchModal");
}
function closeWatch(){$("#watchFrameWrap").innerHTML="";closeModal("watchModal")}
function watchYtEntry(i){const e=S.yt[i];if(!e)return;
 if(e.kind==="video")openWatchEmbed("https://www.youtube.com/embed/"+e.videoId+"?autoplay=1&rel=0",e.title,"https://www.youtube.com/watch?v="+e.videoId);
 else if(e.kind==="playlist")openWatchEmbed("https://www.youtube.com/embed/videoseries?list="+e.playlistId+"&autoplay=1",e.title,"https://www.youtube.com/playlist?list="+e.playlistId);
 else if(e.kind==="channel")openWatchEmbed("https://www.youtube.com/embed/videoseries?list="+e.uploads+"&autoplay=1",e.title,"https://www.youtube.com/channel/"+e.channelId);}
function watchYtVideo(i,j){const e=S.yt[i];const v=e&&e.videos&&e.videos[j];if(!v)return;openWatchEmbed("https://www.youtube.com/embed/"+v.id+"?autoplay=1&rel=0",v.title,"https://www.youtube.com/watch?v="+v.id)}
function removeYt(i){S.yt.splice(i,1);save(true);renderWatch();toast("हटा दिया गया")}
function removeIg(i){S.ig.splice(i,1);save(true);renderWatch();toast("हटा दिया गया")}
function watchIg(i){const e=S.ig[i];if(!e)return;
 if(e.kind==="reel"||e.kind==="p")openWatchEmbed("https://www.instagram.com/"+e.type+"/"+e.code+"/embed/captioned/",e.title||"Instagram Post",e.url,true);
 else window.open(e.url,"_blank")}
async function fetchTextAny(targetUrl){
 const tries=[targetUrl,
  "https://api.allorigins.win/raw?url="+encodeURIComponent(targetUrl),
  "https://api.codetabs.com/v1/proxy?quest="+encodeURIComponent(targetUrl),
  "https://api.allorigins.win/get?url="+encodeURIComponent(targetUrl),
  "https://corsproxy.io/?url="+encodeURIComponent(targetUrl)];
 for(const u of tries){try{const r=await fetchTimeout(u,7000);if(!r.ok)continue;const t=await r.text();
  if(u.includes("allorigins.win/get")){try{const j=JSON.parse(t);if(j.contents)return j.contents}catch(e){}}
  if(t&&t.length>200)return t;}catch(e){}}
 return "";
}
async function fetchYtLatest(channelId){
 const t=await fetchTextAny("https://www.youtube.com/feeds/videos.xml?channel_id="+channelId);
 if(!t)return{videos:[],title:null};
 const feedTitle=((t.match(/<title>([\s\S]*?)<\/title>/)||[])[1]||"").replace(/<!\[CDATA\[|\]\]>/g,"").replace(/\s*-\s*YouTube\s*$/,"").trim();
 const videos=t.split("<entry>").slice(1).slice(0,14).map(b=>{const id=(b.match(/<yt:videoId>([^<]+)<\/yt:videoId>/)||[])[1];const ti=(b.match(/<title>([\s\S]*?)<\/title>/)||[])[1]||"";return id?{id,title:decHtml(ti.replace(/<!\[CDATA\[|\]\]>/g,"")).slice(0,90)}:null}).filter(Boolean);
 return {videos,title:feedTitle||null};
}
async function resolveChannelId(path){
 const t=await fetchTextAny("https://www.youtube.com/"+path);
 if(!t)return{id:null,title:null};
 const m=t.match(/"channelId":"(UC[\w-]{20,})"/)||t.match(/"browse_id":"(UC[\w-]{20,})"/)||t.match(/youtube\.com\/channel\/(UC[\w-]+)/);
 const tm=t.match(/<meta property="og:title" content="([^"]+)"/)||t.match(/"title":"([^"]+)","runs":\[{"text":"([^"]+)"/);
 return {id:m?m[1]:null,title:(tm?(tm[2]||tm[1]):null)};
}
async function saveYouTube(){
 const url=$("#ytUrl").value.trim();const st=$("#ytStatus");if(!url)return toast("पहले YouTube link paste करें");
 const vMatch=url.match(/[?&]v=([A-Za-z0-9_-]{11})/)||url.match(/youtu\.be\/([A-Za-z0-9_-]{11})/)||url.match(/\/(shorts|embed)\/([A-Za-z0-9_-]{11})/);
 const videoId=vMatch?(vMatch[2]||vMatch[1]):null;
 const listMatch=url.match(/[?&]list=([A-Za-z0-9_-]+)/);
 const chanMatch=url.match(/youtube\.com\/(channel\/(UC[\w-]+)|@[\w.\-]+|c\/[\w.\-]+|user\/[\w.\-]+)/);
 st.textContent="⏳ Link समझ रहे हैं…";
 try{
  if(listMatch&&!(chanMatch)){
   const pid=listMatch[1];
   if(S.yt.some(e=>e.playlistId===pid))return (st.textContent="यह playlist पहले से save है ▶",toast("Playlist पहले से save है"));
   let videos=[];try{const t=await fetchTextAny("https://www.youtube.com/playlist?list="+pid);if(!t)throw new Error("no page");const ids=[...new Set([...t.matchAll(/"videoId":"([A-Za-z0-9_-]{11})"/g)].map(m=>m[1]))].slice(0,24);videos=ids.map((id,k)=>({id,title:"Video "+(k+1)}))}catch(e){}
   S.yt.unshift({kind:"playlist",playlistId:pid,title:"Playlist ("+videos.length+" videos मिलीं)","videos":videos,url});
   save(true);renderWatch();st.textContent="✅ Playlist save! नीचे ▶ Watch Playlist दबाएँ — और हर video thumbnail से भी देख सकते हैं।";$("#ytUrl").value="";watchYtEntry(0);return;
  }
  if(videoId&&!chanMatch){
   if(S.yt.some(e=>e.videoId===videoId))return (st.textContent="यह video पहले से save है ▶",toast("Video पहले से save है"));
   S.yt.unshift({kind:"video",videoId,title:"YouTube Video",url});save(true);renderWatch();st.textContent="✅ Video save! Player खुल रहा है…";$("#ytUrl").value="";watchYtEntry(0);return;
  }
  if(chanMatch){
   const path=chanMatch[1];let channelId=null,title=null;
   if(path.startsWith("channel/"))channelId=path.slice(8);
   else{st.textContent="⏳ Channel खोज रहे हैं ("+path+")…";const res=await resolveChannelId(path);channelId=res.id;title=res.title;}
   if(!channelId){st.textContent="⚠️ इस channel link से ID नहीं मिल पाई। browser में channel खोलकर address bar से /channel/UC… वाला link copy करके डालें (या @handle वाला channel page का link फिर कोशिश करें)।";return;}
   if(S.yt.some(e=>e.channelId===channelId))return (st.textContent="यह channel पहले से save है 🎬",toast("Channel पहले से save है"));
   st.textContent="⏳ Channel की latest videos ला रहे हैं…";
   const latest=await fetchYtLatest(channelId);const videos=latest.videos||[];if(latest.title&&!title)title=latest.title;
   const handle=path.startsWith("@")?path:"";
   S.yt.unshift({kind:"channel",channelId,title:(title?decHtml(title):(handle||"YouTube Channel")),handle,uploads:"UU"+channelId.slice(2),videos,url});
   save(true);renderWatch();st.textContent="✅ Channel save! "+videos.length+" latest videos मिलीं — नीचे से कोई भी video देखो, या पूरा channel ▶ से।";$("#ytUrl").value="";return;
  }
  st.textContent="⚠️ यह link समझ नहीं आया। Channel (@handle), playlist (?list=) या video (watch?v=) का पूरा link डालें।";
 }catch(e){st.textContent="⚠️ कुछ दिक्कत हुई — internet चालू करके फिर कोशिश करें।"}
}
function saveInstagram(){
 const url=$("#igUrl").value.trim();const st=$("#igStatus");if(!url)return toast("पहले Instagram link paste करें");
 const m=url.match(/instagram\.com\/(reel|p|tv)\/([A-Za-z0-9_-]+)/);
 if(m){const code=m[2],type=m[1];
  if(S.ig.some(e=>e.code===code)){st.textContent="यह पहले से save है 📸";return}
  S.ig.unshift({kind:"reel",type,code,url:url.split("?")[0],title:"Instagram "+(type==="reel"?"Reel":"Post")+" • @"+code.slice(0,6)+"…",ts:Date.now()});
  save(true);renderWatch();st.textContent="✅ Save हो गया! नीचे ▶ Watch Reel दबाएँ।";$("#igUrl").value="";watchIg(0);return;}
 const pm=url.match(/instagram\.com\/(?!reel\/|p\/|tv\/)([A-Za-z0-9._]+)\/?(\?.*)?$/);
 if(pm){const handle=pm[1];
  if(S.ig.some(e=>e.handle===handle)){st.textContent="यह profile पहले से save है 📸";return}
  S.ig.unshift({kind:"profile",handle,url:"https://www.instagram.com/"+handle+"/",title:"@"+handle,ts:Date.now()});
  save(true);renderWatch();st.textContent="✅ Profile save हो गया! ↗ से Instagram में खुलेगा — वहाँ से reel links यहाँ save करें।";$("#igUrl").value="";return;}
 st.textContent="⚠️ सही Instagram link नहीं मिला — reel/post का Share → Copy link वाला link डालें।";
}
function ytThumbsHTML(e,i){if(!e.videos||!e.videos.length)return"";return `<div class="ytThumbs">${e.videos.map((v,j)=>`<button class="ytThumbBtn" onclick="watchYtVideo(${i},${j})"><img loading="lazy" src="https://i.ytimg.com/vi/${v.id}/hqdefault.jpg" alt="" onerror="this.closest('.ytThumbBtn').style.display='none'"><small>${esc(v.title)}</small></button>`).join("")}</div>`}
function renderWatch(){
 const yc=$("#ytSaved");if(yc){yc.innerHTML=S.yt.length?S.yt.map((e,i)=>{
   const label=e.kind==="channel"?"🎬 Channel":e.kind==="playlist"?"📋 Playlist":"▶ Video";
   return `<div style="border:1px solid var(--line);border-radius:14px;padding:12px;margin:10px 0;background:var(--bg)"><b>${label}: ${esc(e.title||"")}</b><br><small class="muted">${e.kind==="channel"?(e.videos?e.videos.length+" latest videos • ":"")+"पूरा channel uploads player से देखें":e.kind==="playlist"?"पूरी playlist क्रम से देखें, या कोई video thumbnail से":""}</small>
   <div class="rowbtns"><button class="miniBtn play" onclick="watchYtEntry(${i})">▶ Watch ${e.kind==="channel"?"Channel":e.kind==="playlist"?"Playlist":"Video"}</button><a class="miniBtn" style="text-decoration:none" href="${e.kind==="channel"?"https://www.youtube.com/channel/"+e.channelId:e.url}" target="_blank" rel="noopener">↗ YouTube</a><button class="miniBtn" onclick="removeYt(${i})">🗑</button></div>${ytThumbsHTML(e,i)}</div>`}).join(""):'<p class="muted small">अभी कोई YouTube link save नहीं — ऊपर channel/playlist/video link डालें।</p>'}
 const ic=$("#igSaved");if(ic){ic.innerHTML=S.ig.length?S.ig.map((e,i)=>`<div class="listItem"><div class="thumb" style="background:linear-gradient(150deg,#833AB4,#E1306C)">📸</div><div class="grow"><b>${esc(e.title)}</b><small class="muted">${e.kind==="profile"?"Profile — ↗ Instagram में खुलता है":"Reel/Post — यहीं embed से चलता है (public हो तो)"}</small></div><button class="miniBtn play" onclick="watchIg(${i})">▶ ${e.kind==="profile"?"खोलें":"Watch"}</button><a class="miniBtn" style="text-decoration:none" href="${e.url}" target="_blank" rel="noopener">↗ IG</a><button class="miniBtn" onclick="removeIg(${i})">🗑</button></div>`).join(""):'<p class="muted small">अभी कोई Instagram link save नहीं — reel का share link डालें।</p>'}
}

/* ---------- 🎧 AudioAZ free audiobooks (audioaz.com) ---------- */
let aazState={items:[],cache:{},loaded:false};
const AAZ_STARTER=[
 {slug:"animal-farm",title:"Animal Farm",author:"George Orwell",cover:""},
 {slug:"dracula-by-bram-stoker",title:"Dracula",author:"Bram Stoker",cover:""},
 {slug:"pride-and-prejudice-by-jane-austen",title:"Pride and Prejudice",author:"Jane Austen",cover:""},
 {slug:"nineteen-eighty-four-1984-by-george-orwell-narrated-by-frank-muller",title:"Nineteen Eighty-Four (1984)",author:"George Orwell",cover:""},
 {slug:"the-great-gatsby-version-5-by-f-scott-fitzgerald",title:"The Great Gatsby",author:"F. Scott Fitzgerald",cover:""},
 {slug:"the-odyssey-by-homer",title:"The Odyssey",author:"Homer",cover:""},
];
function aazStatus(t){const e=$("#aazStatus");if(e)e.innerHTML=t}
function aazCard(it,i){
 return `<div class="bookCard" style="width:auto"><div class="liveCover" style="background:linear-gradient(150deg,#7C2D12,#0F766E)">
 ${it.cover?`<img loading="lazy" src="${esc(it.cover)}" alt="${esc(it.title)} cover" onerror="this.remove()">`:""}
 <div class="fallback"><span style="font-size:9px;letter-spacing:.15em;font-weight:800;opacity:.85">AUDIOAZ • AUDIOBOOK</span><span class="ct">${esc(it.title)}</span>${it.author?`<span style="font-size:11px;opacity:.9">${esc(it.author)}</span>`:""}</div></div>
 <div class="bookMeta"><b>${esc(it.title)}</b>${it.author?`<small>${esc(it.author)}</small>`:""}<small class="muted"> • 🎧 AudioAZ (LibriVox)</small>
 <div class="cardBtns"><button class="miniBtn play" onclick="playAazIdx(${i})">▶ Play Book</button><button class="miniBtn keepMini" onclick="saveAazIdx(${i})">❤️ Save</button><a class="miniBtn" style="text-decoration:none" href="https://audioaz.com/en/audiobook/${it.slug}" target="_blank" rel="noopener">↗ AudioAZ</a></div></div></div>`;
}
function renderAaz(){const g=$("#aazGrid");if(g)g.innerHTML=aazState.items.length?aazState.items.map(aazCard).join(""):'<div class="empty"><div class="big">🎧</div>Search karke audiobooks laayein — jaise "dracula", "sherlock holmes", "alice".</div>'}
async function aazLoadFeatured(){
 aazStatus("⏳ AudioAZ featured ला रहे हैं…");
 let items=[];
 try{const txt=await fetchTextAny("https://audioaz.com/en");
  if(txt){const doc=new DOMParser().parseFromString(txt,"text/html");
   doc.querySelectorAll('script[type="application/ld+json"]').forEach(sc=>{try{const j=JSON.parse(sc.textContent);if(j["@type"]==="ItemList"){(j.itemListElement||[]).forEach(el=>{const slug=(el.url||"").split("/audiobook/")[1];if(slug)items.push({slug,title:el.name||slug,author:"",cover:el.image||""})})}}catch(e){}});}}catch(e){}
 if(!items.length)items=AAZ_STARTER;
 aazState.items=items;renderAaz();
 aazStatus("⭐ AudioAZ Featured — "+items.length+" free audiobooks। Search se hazaaron aur milengi।");
}
async function aazSearchTerm(q){
 aazStatus("⏳ AudioAZ par \""+esc(q)+"\" खोज रहे हैं…");
 const txt=await fetchTextAny("https://audioaz.com/en/search?q="+encodeURIComponent(q));
 if(!txt){const fb=await archiveSearchItems(q);if(fb.length){aazState.items=fb;renderAaz();aazStatus("✅ AudioAZ direct nahi khula — same LibriVox recordings Archive.org se mili ("+fb.length+")। ▶ Play karein।");return} aazStatus("⚠️ AudioAZ/Archive load nahi hua — internet check karke phir koshish karein।");return}
 const doc=new DOMParser().parseFromString(txt,"text/html");const seen=new Set();const items=[];
 doc.querySelectorAll('a[href*="/audiobook/"]').forEach(a=>{
  const m=(a.getAttribute("href")||"").match(/\/audiobook\/([a-z0-9-]+)/);if(!m)return;const slug=m[1];if(seen.has(slug))return;seen.add(slug);
  const card=a.closest("li")||a.closest("article")||a.parentElement;
  const img=a.querySelector("img")||(card?card.querySelector("img"):null);
  let title=((img&&img.alt)||a.textContent||slug).replace(/\s+/g," ").trim().slice(0,85);
  const ctxt=card?card.textContent.replace(/\s+/g," ").trim():"";
  const am=ctxt.match(/\bby\s+([A-Z][A-Za-z .'\-]{2,42})/);
  items.push({slug,title:title||slug.replace(/-/g," "),author:am?am[1].trim():"",cover:img?(img.getAttribute("src")||""):""});
 });
 if(!items.length){const fb=await archiveSearchItems(q);if(fb.length){aazState.items=fb;renderAaz();aazStatus("✅ AudioAZ search khali thi — Archive.org LibriVox se "+fb.length+" audiobooks mili।");return}}
 aazState.items=items.slice(0,24);renderAaz();
 aazStatus(items.length?("✅ "+items.length+" AudioAZ audiobooks मिलीं — ▶ Play dabayein, chapters hamare player me chalein ge।"):"Koi result nahi mila — doosra shabd try karein (jaise: dracula, alice, sherlock)।");
}
function aazSearch(){const q=($("#aazQ")?.value||"").trim();if(!q)return toast("पहले audiobook ka naam likhein 🔍");aazSearchTerm(q)}
function aazPreset(q){const inp=$("#aazQ");if(inp)inp.value=q;aazSearchTerm(q)}
async function fetchArchiveBook(id){
 try{
  const r=await fetchTimeout("https://archive.org/metadata/"+id,20000);if(!r.ok)return null;const j=await r.json();
  const md=j.metadata||{};
  const files=(j.files||[]).filter(f=>/\.(mp3|m4a|ogg)$/i.test(f.name)&&!/\.zip$/i.test(f.name));
  const byKey=new Map();
  for(const f of files){const kbm=f.name.match(/_(\d+)kb(?=\.)/i);const kb=kbm?parseInt(kbm[1]):0;const key=f.name.toLowerCase().replace(/_\d+kb(?=\.)/,"").replace(/\.(mp3|m4a|ogg)$/,"");const score=kb===64?300:(kb?200:256);const cur=byKey.get(key);if(!cur||score>cur.score)byKey.set(key,{f,score})}
  const chosen=[...byKey.values()].map(x=>x.f).sort((a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true}));
  if(!chosen.length)return null;
  return {slug:"ia-"+id,title:md.title||id,author:md.creator||"",cover:"https://archive.org/services/img/"+id,
   chapters:chosen.map((f,i)=>({id:"ia-"+id+"_c"+i,title:"Chapter "+(i+1),audio:"https://archive.org/download/"+id+"/"+encodeURIComponent(f.name)}))};
 }catch(e){return null}
}
async function archiveSearchItems(q){
 try{
  const params=new URLSearchParams({q:q+" AND mediatype:audio",output:"json",rows:"10"});
  params.append("fl[]","identifier");params.append("fl[]","title");params.append("fl[]","creator");params.append("sort[]","downloads desc");
  const r=await fetchTimeout("https://archive.org/advancedsearch.php?"+params.toString(),20000);if(!r.ok)return[];
  const j=await r.json();const docs=(j.response&&j.response.docs)||[];
  return docs.map(d=>({slug:"ia-"+d.identifier,title:d.title||d.identifier,author:d.creator||"",cover:"https://archive.org/services/img/"+d.identifier,ia:true}));
 }catch(e){return[]}
}
function aazMetaForSlug(slug){
 const fromItems=aazState.items.find(x=>x.slug===slug)||AAZ_STARTER.find(x=>x.slug===slug);
 if(fromItems)return fromItems;
 return {slug,title:slug.replace(/-/g," ").replace(/\bby\b.*$/i,"").trim(),author:""};
}
async function fetchAazBook(slug){
 if(aazState.cache[slug])return aazState.cache[slug];
 if(slug.startsWith("ia-")){const b=await fetchArchiveBook(slug.slice(3));if(b){aazState.cache[slug]=b;return b}return null}
 let book=null;
 try{
  const txt=await fetchTextAny("https://audioaz.com/en/audiobook/"+slug);
  if(txt){
   const doc=new DOMParser().parseFromString(txt,"text/html");
   const og=(doc.querySelector('meta[property="og:title"]')||{}).content||slug;
   let title=og.replace(/ \(\d+ chapters?\)/g,"").replace(/ - Free Audiobook$/,"").trim();
   let author="";const bi=title.lastIndexOf(" by ");if(bi>2){author=title.slice(bi+4).trim();title=title.slice(0,bi).trim()}
   const cover=(doc.querySelector('meta[property="og:image"]')||{}).content||"";
   const found=[...txt.matchAll(/https?:\/\/[^\s"'\\]+?\.(?:mp3|m4a|aac|ogg)(?:\?[^"'\\]*)?/gi)].map(m=>m[0].split("?cnt=")[0]);
   const audios=[...new Set(found)];
   if(audios.length){
    const ctitles=[...txt.matchAll(/"title":"((?:CHAPTER|Chapter|PART|Part|Book|BOOK)[^"]{0,70})"/g)].map(m=>m[1]);
    const useTitles=ctitles.length===audios.length;
    book={slug,title:title||slug,author,cover,chapters:audios.map((u,i)=>({id:slug+"_c"+i,title:useTitles?ctitles[i]:"Chapter "+(i+1),audio:u}))};
   }
  }
 }catch(e){}
 if(!book){
  const meta=aazMetaForSlug(slug);
  const cands=await archiveSearchItems(meta.title||slug.replace(/-/g," "));
  for(const c of cands.slice(0,5)){const b=await fetchArchiveBook(c.slug.slice(3));if(b&&b.chapters.length>=1){book=b;break}}
 }
 if(book)aazState.cache[slug]=book;
 return book;
}
function aazTracks(book){return book.chapters.map(ch=>({id:ch.id,title:ch.title,sub:book.title+" • AudioAZ",icon:"🎧",colors:["#7C2D12","#0F766E"],audio:ch.audio,podId:book.slug}))}
function playAazTracks(book){
 const tr=aazTracks(book);if(!tr.length)return;
 S.queue=tr;save(true);renderQueue();setTrack(tr[0],true);
 toast("🎧 "+book.title+" — "+tr.length+" chapters (AudioAZ)");
}
async function playAazIdx(i){
 const it=aazState.items[i];if(!it)return;
 aazStatus("⏳ \""+esc(it.title)+"\" ke chapters ला रहे हैं…");
 const book=await fetchAazBook(it.slug);
 if(!book||!book.chapters.length){aazStatus("⚠️ Is page se audio chapters nahi mile — seedha AudioAZ par sunein: <a href='https://audioaz.com/en/audiobook/"+it.slug+"' target='_blank' rel='noopener'>AudioAZ ↗</a>");return}
 playAazTracks(book);aazStatus("▶ Chal raha hai: <b>"+esc(book.title)+"</b> ("+book.chapters.length+" chapters) — player me queue/speed/sleep timer sab milega।");
}
function playAazBook(b){if(!b.aazChapters||!b.aazChapters.length)return;playAazTracks({...b,slug:b.sourceKey||b.id,chapters:b.aazChapters})}
async function saveAazIdx(i){return saveAazItem(aazState.items[i])}
async function saveAazItem(it){
 if(!it)return;
 if((S.aazSaved||[]).some(x=>x.slug===it.slug)||S.myBooks.some(x=>x.sourceKey===it.slug))return toast("यह AudioAZ book पहले से save है 🎧");
 aazStatus("⏳ Save karne ke liye chapters la rahe hain…");
 const book=await fetchAazBook(it.slug);if(!book)return aazStatus("⚠️ Chapters nahi mile — ↗ AudioAZ se sun sakte hain।");
 S.aazSaved=S.aazSaved||[];S.aazSaved.unshift(book);
 const mb={id:"az"+Date.now(),title:book.title,author:book.author||"AudioAZ / LibriVox",genre:"Audiobook",lang:"en",pages:Math.max(1,book.chapters.length*12),rating:5,series:"🎧 AudioAZ",desc:"AudioAZ free audiobook • "+book.chapters.length+" chapters",icon:"🎧",colors:["#7C2D12","#0F766E"],freeFull:false,kind:"AudioAZ",sourceKey:book.slug,src:"https://audioaz.com/en/audiobook/"+book.slug,aazChapters:book.chapters,chapters:[[book.title+" — AudioAZ Audiobook",[book.title+" — "+(book.author||"")+"\n\n▶ Sunne ke liye My Library / yahan iski row par 🎧 ya Play dabayein — saare chapters hamare player me queue ho jayenge.\n\nPoori details: https://audioaz.com/en/audiobook/"+book.slug]]]};
 S.myBooks.unshift(mb);save();renderAazSaved();aazStatus("✅ <b>"+esc(book.title)+"</b> library me save! My Library → Uploaded me 🎧 se sunein।");toast("🎧 AudioAZ book save ho gayi!");
}
function renderAazSaved(){
 const el=$("#aazSaved");if(!el)return;const arr=S.aazSaved||[];
 el.innerHTML=arr.length?arr.map((b,i)=>`<div class="listItem"><div class="thumb" style="padding:0;overflow:hidden;position:relative;background:linear-gradient(150deg,#7C2D12,#0F766E)">🎧${b.cover?`<img src="${esc(b.cover)}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover" alt="" onerror="this.remove()">`:""}</div><div class="grow"><b>${esc(b.title)}</b><small class="muted">${esc(b.author||"")} • ${b.chapters?b.chapters.length:0} chapters • AudioAZ</small></div><button class="miniBtn play" onclick="playAazSaved(${i})">▶ Play</button><a class="miniBtn" style="text-decoration:none" href="https://audioaz.com/en/audiobook/${b.slug}" target="_blank" rel="noopener">↗</a><button class="miniBtn" onclick="removeAazSaved(${i})">🗑</button></div>`).join(""):'<p class="muted small">अभी कोई save नहीं — किसी card पर ❤️ दबाएँ।</p>';
}
async function playAazSaved(i){const b=(S.aazSaved||[])[i];if(!b)return;const book=b.chapters&&b.chapters.length?b:await fetchAazBook(b.slug);if(book)playAazTracks(book)}
function removeAazSaved(i){S.aazSaved.splice(i,1);save(true);renderAazSaved()}

/* ---------- 🔎 MEGA SEARCH: OpenLibrary + Google Books + Internet Archive + AudioAZ + WeLib(discovery) ---------- */
let megaState={items:[]};
function megaStatus(t){const e=$("#megaStatus");if(e)e.innerHTML=t}
const MEGA_SRC_LABEL={ol:"Open Library",gb:"Google Books",ia:"Internet Archive",aaz:"AudioAZ 🎧",welib:"WeLib ↗"};
const MEGA_SRC_COLOR={ol:["#7C2D12","#0F766E"],gb:["#1E3A8A","#2563EB"],ia:["#44403C","#78716C"],aaz:["#7C2D12","#EA580C"],welib:["#14532D","#16A34A"]};
function megaNorm(s){return String(s||"").toLowerCase().replace(/[^a-z0-9\u0900-\u097F ]/g," ").replace(/\s+/g," ").trim().slice(0,60)}
function megaCard(it,i){
 const col=MEGA_SRC_COLOR[it.source]||["#44403C","#78716C"];
 let btns="";
 if(it.source==="aaz")btns=`<button class="miniBtn play" onclick="playMegaAaz(${i})">▶ Play</button><button class="miniBtn keepMini" onclick="saveMegaAaz(${i})">❤️ Save</button>`;
 else if(it.source==="welib")btns=`<a class="miniBtn play" style="text-decoration:none" href="https://welib.gl/md5/${it.md5}" target="_blank" rel="noopener">↗ WeLib</a><button class="miniBtn" onclick="megaLegal(${i})">🔎 Legal Copy</button><button class="miniBtn keepMini" onclick="saveMega(${i},'wishlist')">❤️ Save</button>`;
 else if(it.source==="ia"&&it.mediatype==="audio")btns=`<button class="miniBtn play" onclick="playMegaIa(${i})">▶ Listen</button><button class="miniBtn" onclick="openMegaSummary(${i},false)">📖 Summary</button><button class="miniBtn keepMini" onclick="saveMega(${i},'wishlist')">❤️</button>`;
 else btns=`<button class="miniBtn play" onclick="openMegaSummary(${i},false)">📖 Summary</button><button class="miniBtn" onclick="openMegaSummary(${i},true)">🎧 सुनें</button><button class="miniBtn keepMini" onclick="saveMega(${i},'wishlist')">❤️</button><button class="miniBtn keepMini" onclick="saveMega(${i},'toread')">📖 TBR</button>`;
 if(it.srcUrl&&it.source!=="welib")btns+=`<a class="miniBtn" style="text-decoration:none" href="${esc(it.srcUrl)}" target="_blank" rel="noopener">↗ Source</a>`;
 return `<div class="bookCard" style="width:auto"><div class="liveCover" style="background:linear-gradient(150deg,${col[0]},${col[1]})">
 ${it.cover?`<img loading="lazy" src="${esc(it.cover)}" alt="${esc(it.title)} cover" onerror="this.remove()">`:""}
 <div class="fallback"><span style="font-size:9px;letter-spacing:.14em;font-weight:800;opacity:.9">${esc(MEGA_SRC_LABEL[it.source]||it.source)}</span><span class="ct">${esc(it.title)}</span>${it.author?`<span style="font-size:11px;opacity:.9">${esc(it.author)}</span>`:""}</div></div>
 <div class="bookMeta"><b>${esc(it.title)}</b><small>${esc(it.author||"")}${it.year?(" • "+it.year):""}${it.rating?(" • ★ "+it.rating):""}</small>${it.desc?`<br><small class="dbDesc">${esc(it.desc)}</small>`:""}
 <div class="cardBtns">${btns}</div></div></div>`;
}
function renderMega(){const g=$("#megaGrid");if(g)g.innerHTML=megaState.items.length?megaState.items.map(megaCard).join(""):'<div class="empty"><div class="big">🔎</div>Upar naam likhkar Mega Khoj दबाएँ — chaaron legal sources ek saath khangale jayenge।</div>'}
async function fetchAazItems(q){
 try{const txt=await fetchTextAny("https://audioaz.com/en/search?q="+encodeURIComponent(q));if(!txt)return[];
  const doc=new DOMParser().parseFromString(txt,"text/html");const seen=new Set();const items=[];
  doc.querySelectorAll('a[href*="/en/audiobook/"]').forEach(a=>{
   const m=(a.getAttribute("href")||"").match(/\/audiobook\/([a-z0-9-]+)/);if(!m||seen.has(m[1]))return;seen.add(m[1]);
   const card=a.closest("li")||a.parentElement;const img=a.querySelector("img")||(card?card.querySelector("img"):null);
   const ctxt=card?card.textContent.replace(/\s+/g," ").trim():"";const am=ctxt.match(/\bby\s+([A-Z][A-Za-z .'\-]{2,42})/);
   items.push({source:"aaz",slug:m[1],title:(((img&&img.alt)||a.textContent||m[1]).replace(/\s+/g," ").trim().slice(0,85)),author:am?am[1].trim():"",cover:img?(img.getAttribute("src")||""):"",srcUrl:"https://audioaz.com/en/audiobook/"+m[1]});
  });return items.slice(0,12);}catch(e){return[]}
}
async function fetchWelib(q){
 try{const txt=await fetchTextAny("https://welib.gl/search?q="+encodeURIComponent(q));if(!txt)return[];
  const doc=new DOMParser().parseFromString(txt,"text/html");const seen=new Set();const items=[];
  doc.querySelectorAll('a[href*="/md5/"]').forEach(a=>{
   const m=(a.getAttribute("href")||"").match(/\/md5\/([0-9a-f]{32})/i);if(!m||seen.has(m[1]))return;seen.add(m[1]);
   let node=a,author="",cover="",rating="";
   for(let d=0;d<5&&node;d++){node=node.parentElement;if(!node)break;
    if(!author){const au=node.querySelector&&node.querySelector('a[href*="/search?q="]');if(au)author=au.textContent.replace(/\s+/g," ").trim().slice(0,60)}
    if(!cover){const im=node.querySelector&&node.querySelector("img");if(im)cover=im.getAttribute("src")||""}
    if(!rating){const mm=(node.textContent||"").match(/★[^\n]{0,24}/);if(mm)rating=mm[0].trim()}}
   const title=((a.querySelector("h2,h3")?.textContent)||a.textContent||"").replace(/\s+/g," ").trim().slice(0,90);
   if(title.length<2)return;
   items.push({source:"welib",md5:m[1],title,author,cover,rating:rating||"",desc:"",srcUrl:"https://welib.gl/md5/"+m[1]});
  });return items.slice(0,12);}catch(e){return[]}
}
async function fetchMegaItems(q,skipWelib){
 let olTotal=0,gbTotal=0,iaTotal=0;
 const jobs=[
  (async()=>{const r=await fetchTimeout("https://openlibrary.org/search.json?q="+encodeURIComponent(q)+"&fields=title,author_name,first_publish_year,cover_i,key,subject&limit=16",20000);const j=await r.json();olTotal=j.numFound||0;return (j.docs||[]).map(d=>({source:"ol",title:d.title,author:(d.author_name||[]).join(", "),year:d.first_publish_year||"",pages:d.number_of_pages_median||0,cover:d.cover_i?("https://covers.openlibrary.org/b/id/"+d.cover_i+"-M.jpg"):"",desc:(d.subject||[]).slice(0,4).join(", "),srcUrl:"https://openlibrary.org"+d.key,ol:d}))})(),
  (async()=>{const r=await fetchTimeout("https://www.googleapis.com/books/v1/volumes?q="+encodeURIComponent(q)+"&maxResults=18&printType=books",20000);const j=await r.json();gbTotal=j.totalItems||0;return ((j.items||[]).map(v=>{const vi=v.volumeInfo||{};return{source:"gb",title:vi.title||"",author:(vi.authors||[]).join(", "),year:(vi.publishedDate||"").slice(0,4),pages:vi.pageCount||0,cover:vi.imageLinks?(vi.imageLinks.thumbnail||"").replace(/^http:/,"https:"):"",desc:stripTags(vi.description||"").slice(0,600),srcUrl:vi.infoLink||""}}).filter(x=>x.title))})(),
  (async()=>{const pr=new URLSearchParams({q:q+" AND mediatype:(texts OR audio)",output:"json",rows:"14"});pr.append("fl[]","identifier");pr.append("fl[]","title");pr.append("fl[]","creator");pr.append("fl[]","year");pr.append("fl[]","mediatype");pr.append("sort[]","downloads desc");const r=await fetchTimeout("https://archive.org/advancedsearch.php?"+pr.toString(),20000);const j=await r.json();iaTotal=(j.response&&j.response.numFound)||0;return ((j.response&&j.response.docs)||[]).map(d=>({source:"ia",iaId:d.identifier,mediatype:d.mediatype||"",title:d.title||d.identifier,author:d.creator||"",year:d.year||"",cover:"https://archive.org/services/img/"+d.identifier,desc:"",srcUrl:"https://archive.org/details/"+d.identifier}))})(),
  (async()=>{let r=await fetchAazItems(q);if(!r.length){const fb=await archiveSearchItems(q);r=fb.map(x=>({source:"aaz",slug:x.slug,title:x.title,author:x.author,cover:x.cover,desc:"",srcUrl:"https://archive.org/details/"+x.slug.slice(3)}))}return r})(),
  skipWelib?Promise.resolve([]):fetchWelib(q),
 ];
 const res=await Promise.allSettled(jobs);let all=[];
 res.forEach(r=>{if(r.status==="fulfilled"&&Array.isArray(r.value))all.push(...r.value)});
 const seen=new Map(),ded=[];
 for(const it of all){const k=megaNorm(it.title)+"|"+megaNorm(it.author).split(" ")[0];if(seen.has(k)){const ex=seen.get(k);if(!ex.cover&&it.cover)ex.cover=it.cover;if(!ex.desc&&it.desc)ex.desc=it.desc;continue}seen.set(k,it);ded.push(it)}
 return {items:ded,totals:{ol:olTotal,gb:gbTotal,ia:iaTotal,aaz:res[3].status==="fulfilled"?res[3].value.length:0,welib:res[4].status==="fulfilled"?res[4].value.length:0}};
}
async function megaSearch(preset,skipWelib){
 const q=(typeof preset==="string"?preset:(($("#megaQ")||{}).value||"")).trim();
 if(typeof preset==="string"&&$("#megaQ"))$("#megaQ").value=preset;
 if(!q)return toast("पहले kitab/author ka naam likhein 🔎");
 S.recentSearches=[q,...(S.recentSearches||[]).filter(x=>x.toLowerCase()!==q.toLowerCase())].slice(0,8);save(true);renderMegaRecent();
 megaStatus("⏳ \""+esc(q)+"\" — Open Library + Google Books + Archive + AudioAZ + WeLib discovery khoj rahe hain…");
 const r=await fetchMegaItems(q,skipWelib);const ded=r.items;
 megaState.items=ded;renderMega();
 const present=[...new Set(ded.map(x=>MEGA_SRC_LABEL[x.source]||x.source))].join(" • ");
 megaStatus(ded.length?("✅ "+ded.length+" results mile ("+present+")। 📖/▶ se legal copy yahin khulegi।"):"Koi result nahi mila — doosra spelling/naam try karein।");
}
async function megaWelib(){
 const q=(($("#megaQ")||{}).value||"").trim();if(!q)return toast("पहले naam likhein 🔎");
 megaStatus("⏳ WeLib (welib.gl) par discovery khoj rahe hain…");
 const items=await fetchWelib(q);megaState.items=items;renderMega();
 if(items.length)megaStatus("✅ WeLib discovery: "+items.length+" titles mile — ↗ se WeLib khulega, 🔎 Legal Copy se yahin legal source milega।");
 else{window.open("https://welib.gl/search?q="+encodeURIComponent(q),"_blank");megaStatus("↗ WeLib search naye tab me khul gayi (idhar bot protection hai) — wahan mili kitab ka naam/title yahan Mega Search me daalne se uski legal copy yahin khulegi।")}
}
function megaLegal(i){const it=megaState.items[i];if(it)megaSearch(it.title+" "+(it.author||""),true)}
function importMegaItem(it,chapters){
 if(it.source==="ol")return importLiveItem(it.ol,chapters);
 const key="mega:"+it.source+":"+(it.iaId||it.md5||it.slug||megaNorm(it.title));
 const ex=S.myBooks.find(b=>b.sourceKey===key);if(ex)return ex;
 const mb={id:"mg"+Date.now()+Math.floor(Math.random()*999),title:it.title,author:it.author||"अज्ञात",genre:MEGA_SRC_LABEL[it.source]||"Book",lang:"en",pages:it.pages||200,rating:0,series:"🔎 Mega Sources",desc:(it.desc||"").slice(0,170),icon:"📚",colors:MEGA_SRC_COLOR[it.source]||["#44403C","#78716C"],freeFull:false,kind:MEGA_SRC_LABEL[it.source]||"Book",sourceKey:key,src:it.srcUrl||"",chapters};
 S.myBooks.unshift(mb);save(true);return mb;
}
async function openMegaSummary(i,listen){
 const it=megaState.items[i];if(!it)return;
 if(it.source==="aaz"){const b=await fetchAazBook(it.slug);if(b)playAazTracks(b);else toast("AudioAZ chapters nahi mile — ↗ AudioAZ par sunein");return}
 if(it.source==="welib"){megaLegal(i);return}
 let desc=it.desc||"";
 try{
  if(it.source==="ol"){const r=await fetchTimeout("https://openlibrary.org"+it.ol.key+".json",15000);const j=await r.json();const d=j.description;desc=(typeof d==="string"?d:(d&&d.value)||"")||desc}
  if(it.source==="ia"){const r=await fetchTimeout("https://archive.org/metadata/"+it.iaId,15000);const j=await r.json();const d=j.metadata&&j.metadata.description;desc=(Array.isArray(d)?d.join(" "):(d||""))||desc}
 }catch(e){}
 desc=stripTags(desc).slice(0,2500);
 const paras=[desc||(it.title+" — "+(it.author||"")+(it.year?(" ("+it.year+")"):"")+"। विषय: "+((((it.ol&&it.ol.subject)||[]).slice(0,8).join(", "))||(MEGA_SRC_LABEL[it.source]||"source"))+"। यह सारांश "+(MEGA_SRC_LABEL[it.source]||"source")+" की जानकारी पर आधारित है — पूरी किताब / legal copy source link से मिलेगी।"),
  "पूरी किताब / legal copy: "+(it.srcUrl||"")];
 const bk=importMegaItem(it,[[it.title+" — Summary / सारांश",paras]]);
 if(it.source==="ia"&&it.mediatype==="audio"){const ab=await fetchArchiveBook(it.iaId);if(ab){bk.aazChapters=ab.chapters;save(true)}}
 openBook(bk.id);if(listen)setTimeout(()=>toggleTTS(true),450);
}
async function playMegaIa(i){
 const it=megaState.items[i];if(!it||!it.iaId)return;
 toast("🎧 "+it.title+" ke chapters ला रहे हैं…");
 const b=await fetchArchiveBook(it.iaId);
 if(b&&b.chapters.length){playAazTracks({...b,title:it.title})}else toast("Is item me playable audio files nahi mili — ↗ Archive page dekhein");
}
async function playMegaAaz(i){const it=megaState.items[i];if(!it)return;const b=await fetchAazBook(it.slug);if(b)playAazTracks(b);else toast("AudioAZ chapters nahi mile — ↗ AudioAZ par sunein")}
async function saveMegaAaz(i){const it=megaState.items[i];if(it)saveAazItem(it)}
function saveMega(i,list){
 const it=megaState.items[i];if(!it)return;
 const note=it.source==="welib"?"यह title WeLib discovery se mila hai। Legal copy ke liye iski row par 🔎 Mega Search karein — Open Library/Google Books/Archive/AudioAZ par aksar free milti hai।":("Source: "+(MEGA_SRC_LABEL[it.source]||"")+" — "+(it.srcUrl||""));
 const bk=importMegaItem(it,[[it.title+" — सारांश / Summary",[(it.desc||(it.title+" — "+(it.author||""))).slice(0,800),note]]]);
 if(list&&!inList(list,bk.id))S.lists[list].push(bk.id);
 save();toast(list==="wishlist"?"❤️ Wishlist me save (summary ke saath)":"📖 To-Read (Pending) me save");
}

function renderTodayBar(){
 const el=$("#todayBar");if(!el)return;const _sp=$("#streakPill");if(_sp)_sp.textContent="🔥 "+streakNow();
 const today=S.habit.log[todayKey()]||0,goal=S.habit.goal||30,pct=Math.min(100,Math.round(today/goal*100));
 const inProg=Object.entries(S.progress||{}).filter(([k,pp])=>pp.pct>0&&!pp.finished&&getBook(k)).map(([k])=>getBook(k)).sort((a,b)=>(a.pages||9999)-(b.pages||9999))[0];
 const pend=(S.lists.toread||[]).map(getBook).filter(Boolean).sort((a,b)=>(a.pages||9999)-(b.pages||9999))[0];
 const cand=inProg||pend||BOOKS.filter(b=>b.freeFull).slice().sort((a,b)=>a.pages-b.pages)[0];
 el.innerHTML=`<span class="todayItem">🔥 <b>${streakNow()}</b> दिन streak</span>
 <span class="todayItem growItem"><span class="progWrap"><i style="width:${pct}%"></i></span><small class="muted">${today}/${goal} min aaj</small></span>
 <button class="miniBtn" onclick="addMinutes(10)">📖 +10 पढ़ा</button>
 <button class="miniBtn" onclick="addMinutes(10)">🎧 +10 सुना</button><button class="miniBtn" onclick="morningStart()">🌅 Subah Saathi</button>
 ${cand?`<button class="miniBtn play" onclick="openBook('${cand.id}')">🏁 आज ख़त्म करो: ${esc(cand.title.split("—")[0].trim().slice(0,26))} ▶</button>`:""}`;
}
/* ---------- ◐ Minimal focus mode + one-click ---------- */
function renderNewEps(){
 const el=$("#newEpsShelf");if(!el)return;
 const pods=ALLPODS().slice(0,7);
 el.innerHTML=pods.map((p,pi)=>{const e=p.episodes&&p.episodes[0];if(!e)return"";const c=p.colors||["#7C2D12","#0F766E"];return `<div class="newEpCard" style="background:linear-gradient(155deg,${c[0]},${c[1]})" onclick="playPodEp(${pi},0)"><div class="newEpArt">${p.icon||"🎙️"}<span class="newEpPlay">▶</span></div><div class="newEpMeta">${esc(p.title.split("—")[0])}${e.dur?(" • "+esc(e.dur)):""}</div><b>${esc(e.title)}</b><span class="newEpPill">▶ ${esc(e.dur||"Play")}</span></div>`}).join("")||'<p class="muted">Episodes pull ho rahe hain…</p>';
}
function renderTopFree(){
 const el=$("#topFreeList");if(!el)return;
 const list=BOOKS.slice().sort((a,b)=>b.rating-a.rating).slice(0,10);
 el.innerHTML=list.map((b,i)=>`<div class="contRow" onclick="openBook('${b.id}')"><span class="rankNum">${i+1}</span><div class="contThumb small" style="background:linear-gradient(150deg,${b.colors[0]},${b.colors[1]})">${b.icon||"📚"}</div><div class="grow"><b>${esc(b.title)}</b><small>${esc(b.author)} • ★ ${b.rating} • ${esc(b.genre)}</small></div><span class="contPill">📖 पढ़ें</span></div>`).join("");
}
function renderReadingGoals(){
 const el=$("#readingGoals");if(!el)return;
 const today=S.habit.log[todayKey()]||0,goal=S.habit.goal||30,pct=Math.min(100,today/goal*100);
 const disp=Math.floor(today/60)+":"+String(today%60).padStart(2,"0");
 const arcLen=Math.PI*90,off=arcLen*(1-pct/100);
 const YEAR_GOAL=((S.settings||{}).yearGoal||12),done=Object.values(S.progress||{}).filter(p=>p.finished).length;
 const slots=Array.from({length:YEAR_GOAL},(_,i)=>`<div class="yearSlot ${i<done?"filled":""}">${i+1}</div>`).join("");
 el.innerHTML=`<div class="goalWrap"><h2>Reading Goals</h2><p class="muted">Find a great book, set a goal and make reading a daily habit.</p>
 <svg class="goalArc" viewBox="0 0 200 115"><path d="M10 108 A90 90 0 0 1 190 108" fill="none" stroke="var(--line)" stroke-width="10" stroke-linecap="round"/><path d="M10 108 A90 90 0 0 1 190 108" fill="none" stroke="url(#goalGrad)" stroke-width="10" stroke-linecap="round" stroke-dasharray="${arcLen.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}"/><defs><linearGradient id="goalGrad" x1="0" x2="1"><stop offset="0" stop-color="#F59E0B"/><stop offset="1" stop-color="#0F766E"/></linearGradient></defs></svg>
 <div class="goalTime">Today's Reading<br><b>${disp}</b><br><span class="muted">of your ${goal}-minute goal</span></div>
 <button class="pillbtn" style="width:100%;max-width:430px;padding:15px;margin-top:18px" onclick="go('books')">Explore the Book Store</button>
 <h3 style="font-family:'Noto Serif Devanagari',serif;margin-top:28px">Books Read This Year</h3><div class="yearSlots">${slots}</div>
 <p class="muted">${done>=YEAR_GOAL?"🎉 Yearly goal पूरा!":"<b>"+(YEAR_GOAL-done)+" more books</b> to reach your goal — Keep reading!"}</p></div>`;
}
function seekBy(sec){if(!audioEl.duration)return;audioEl.currentTime=Math.max(0,Math.min(audioEl.duration,audioEl.currentTime+sec))}
function clearQueue(){S.queue=[];save(true);renderQueue();toast("🗑 Queue saaf ho gayi")}
function mobileSearchTab(){go("live");setTimeout(()=>{const q=$("#liveQuery");if(q)q.focus()},350)}
function renderMegaRecent(){const el=$("#megaRecent");if(!el)return;const r=S.recentSearches||[];el.innerHTML=r.length?("<span class='muted small'>हाल की खोज:</span>"+r.map((x,i)=>`<button class="miniBtn" onclick="megaSearch(S.recentSearches[${i}])">${esc(x)}</button>`).join("")):""}
function renderLatestCircles(){
 const el=$("#latestCircles");if(!el)return;
 el.innerHTML=ALLPODS().slice(0,9).map((p,pi)=>{const pend=p.episodes.filter(e=>!(S.epDone&&S.epDone[e.id])).length;const c=p.colors||["#7C2D12","#0F766E"];
  return `<button class="circleItem" onclick="playLatestShow(${pi})"><span class="circleArt" style="background:linear-gradient(150deg,${c[0]},${c[1]})">${p.icon||"🎙️"}</span>${pend?`<span class="circleBadge">${pend}</span>`:""}<small>${esc(p.title.split("—")[0].trim())}</small></button>`}).join("")||'<p class="muted">Shows pull ho rahe hain…</p>';
}
function playLatestShow(pi){const p=ALLPODS()[pi];if(!p||!p.episodes.length)return;const ei=p.episodes.findIndex(e=>!(S.epDone&&S.epDone[e.id]));playPodEp(pi,ei<0?0:ei)}
function renderShortcuts(){
 const el=$("#shortcutsGrid");if(!el)return;
 const pendEps=ALLPODS().reduce((a,p)=>a+p.episodes.filter(e=>!(S.epDone&&S.epDone[e.id])).length,0);
 const lastBk=S.lastReadId?getBook(S.lastReadId):null;
 const cards=[
  {icon:"🕒",bg:"#0F766E",t:"Listen Later",s:pendEps+" episodes pending",act:"go('listen')"},
  {icon:"❤️",bg:"#E11D48",t:"Favorites",s:((S.lists.wishlist||[]).length+(S.lists.tolisten||[]).length)+" saved cheezein",act:"go('library')"},
  {icon:"📖",bg:"#7C3AED",t:"Continue Reading",s:lastBk?lastBk.title.split("—")[0].trim().slice(0,26):"koi kitab shuru karein",act:"oneClickRead()"},
  {icon:"🔥",bg:"#EA580C",t:"Reading Streak",s:streakNow()+" din • aaj "+(S.habit.log[todayKey()]||0)+" min",act:"go('habit')"},
  {icon:"⭐",bg:"#D97706",t:"Notebook",s:S.highlights.length+" words / quotes saved",act:"go('highlights')"},
  {icon:"⬇",bg:"#0369A1",t:"Downloads",s:Object.keys(S.downloads||{}).length+" offline ready",act:"go('listen')"},
  {icon:"🧸",bg:"#EC4899",t:(S.settings.kids?"Kids Mode ON ✓":"Kids Mode"),s:S.settings.kids?"sirf kahani • mantra • seekhna":"bade buttons, saaf duniya",act:"toggleKids()",span:2},
 ];
 el.innerHTML=cards.map(c=>`<button class="shortcutCard" ${c.span?'style="grid-column:span 2"':''} onclick="${c.act}"><span class="scIcon" style="background:${c.bg}">${c.icon}</span><span style="min-width:0"><b>${c.t}</b><small>${esc(c.s)}</small></span></button>`).join("");
}
/* Favorites smart playlist (Library top) */
let favQ="";
function favItems(){
 const items=[];
 (S.lists.tolisten||[]).forEach(id=>{const p=ALLPODS().find(x=>x.id===id);if(p)items.push({kind:"show",key:"show:"+id,pid:id,title:p.title,sub:p.host||"",icon:p.icon||"🎙️",colors:p.colors||["#7C2D12","#0F766E"],meta:p.episodes.length+" episodes",sortn:p.episodes.length,pend:p.episodes.some(e=>!(S.epDone&&S.epDone[e.id]))})});
 (S.lists.wishlist||[]).forEach(id=>{const b=getBook(id);if(b)items.push({kind:"book",key:"book:"+id,id:b.id,title:b.title,sub:b.author||"",icon:b.icon||"📚",colors:b.colors||["#1E3A8A","#2563EB"],cover:b.coverImg||"",meta:(b.genre||"")+" • "+(b.pages||"")+" pages",sortn:b.pages||9999,pend:!prog(b.id).finished,aaz:!!(b.aazChapters&&b.aazChapters.length)})});
 (S.aazSaved||[]).forEach(b=>{if(!items.some(x=>x.pid===("aaz:"+b.slug)))items.push({kind:"aaz",key:"aaz:"+b.slug,slug:b.slug,title:b.title,sub:b.author||"",icon:"🎧",colors:["#7C2D12","#0F766E"],cover:b.cover||"",meta:(b.chapters||[]).length+" chapters",sortn:(b.chapters||[]).length,pend:true})});
 return items;
}
function favRules(){S.settings=S.settings||{};return S.settings.favRules||{unfinished:false,downloaded:false,short:false}}
function toggleFavRules(){const el=$("#favRulesPanel");if(el)el.classList.toggle("hidden")}
function setFavRule(k,v){S.settings.favRules={...favRules(),[k]:v};save(true);renderFavorites()}
function favIsDownloaded(it){
 if(it.kind==="show"){const p=ALLPODS().find(x=>x.id===it.pid);return p&&p.episodes.some(e=>S.downloads&&S.downloads[e.id]&&!S.downloads[e.id].pending)}
 if(it.kind==="aaz"){const b=(S.aazSaved||[]).find(x=>x.slug===it.slug);return b&&(b.chapters||[]).some(c=>S.downloads&&S.downloads[c.id]&&!S.downloads[c.id].pending)}
 const b=getBook(it.id);return b&&b.aazChapters&&b.aazChapters.some(c=>S.downloads&&S.downloads[c.id]&&!S.downloads[c.id].pending);
}
function renderFavorites(){
 const box=$("#favBox");if(!box)return;
 let items=favItems();
 const rules=favRules();
 if(rules.unfinished)items=items.filter(x=>x.pend!==false);
 if(rules.downloaded)items=items.filter(favIsDownloaded);
 if(rules.short)items=items.slice().sort((a,b)=>(a.sortn||9999)-(b.sortn||9999));
 if(favQ)items=items.filter(x=>(x.title+" "+x.sub).toLowerCase().includes(favQ.toLowerCase()));
 const collage=items.slice(0,4).map(x=>`<div class="fc" style="background:linear-gradient(150deg,${x.colors[0]},${x.colors[1]})">${x.icon}${x.cover?`<img src="${esc(x.cover)}" alt="" onerror="this.remove()">`:""}</div>`).join("");
 const showsN=items.filter(x=>x.kind==="show").length,booksN=items.length-showsN;
 box.innerHTML=`<div class="panel" style="padding:6px 18px 14px">
 <div class="favHead"><div class="favCollage">${collage||'<div class="fc" style="background:linear-gradient(150deg,#E11D48,#F59E0B)">❤️</div><div class="fc" style="background:#171C23">🎧</div><div class="fc" style="background:#7C3AED">📚</div><div class="fc" style="background:#0F766E">⭐</div>'}</div>
 <h2>Favorites 🥰</h2><p class="muted" style="margin:0">${items.length} items • ${showsN} shows • ${booksN} books</p>
 <div class="favBtns"><button class="pillbtn" onclick="toggleFavRules()">✨ Smart rules</button><button class="pillbtn accent" onclick="playAllFav()">▶ Play all</button></div></div>
 <div id="favRulesPanel" class="favRules ${rules.unfinished||rules.downloaded||rules.short?"":"hidden"}">
 <label class="check" style="margin:6px 0"><input type="checkbox" ${rules.unfinished?"checked":""} onchange="setFavRule('unfinished',this.checked)"> Sirf adhoori (pending) cheezein</label>
 <label class="check" style="margin:6px 0"><input type="checkbox" ${rules.downloaded?"checked":""} onchange="setFavRule('downloaded',this.checked)"> Sirf downloaded (offline)</label>
 <label class="check" style="margin:6px 0"><input type="checkbox" ${rules.short?"checked":""} onchange="setFavRule('short',this.checked)"> Sabse chhoti pehle (jaldi khatm)</label></div>
 <input id="favSearchIn" placeholder="🔍 Favorites me khojein…" value="${esc(favQ)}" oninput="favQ=this.value;renderFavorites()" style="width:100%;padding:12px 15px;border-radius:14px;border:1px solid var(--line);background:var(--bg);color:var(--ink);margin:6px 0 10px">
 ${items.length?items.map(x=>`<div class="contRow"><div class="contThumb" style="background:linear-gradient(150deg,${x.colors[0]},${x.colors[1]})">${x.icon}${x.cover?`<img src="${esc(x.cover)}" alt="" onerror="this.remove()">`:""}</div><div class="grow"><b>${esc(x.kind==="show"?x.title.split("—")[0]:x.title)}</b><small>${esc(x.sub)} • ${esc(x.meta)}</small></div><button class="favPlay" onclick="playFavItem('${x.key}')">▶</button></div>`).join(""):'<p class="muted" style="text-align:center;padding:14px 0">Abhi kuch nahi — kitabon par ❤️ aur shows par 🎧 TBL dabayein, Favorites yahan ban jayenge।</p>'}
 </div>`;
}
async function playAazBySlug(slug){const b=await fetchAazBook(slug);if(b)playAazTracks(b);else toast("AudioAZ chapters nahi mile")}
function playFavItem(key){
 const it=favItems().find(x=>x.key===key)||favItems().find(x=>x.key===key);if(!it)return;
 if(it.kind==="show")playShow(it.pid);
 else if(it.kind==="aaz")playAazBySlug(it.slug);
 else openBook(it.id,true);
}
function playAllFav(){
 const tracks=[];
 for(const it of favItems()){
  if(tracks.length>=30)break;
  if(it.kind==="show"){const p=ALLPODS().find(x=>x.id===it.pid);if(p)p.episodes.filter(e=>!(S.epDone&&S.epDone[e.id])).slice(0,3).forEach(e=>tracks.push(epTrack(e,{title:p.title,icon:p.icon,colors:p.colors,id:p.id,audio:p.audio})))}
  else if(it.kind==="aaz"){const b=(S.aazSaved||[]).find(x=>x.slug===it.slug);if(b&&(b.chapters||[]).length)tracks.push(...aazTracks(b).slice(0,5))}
  else{const b=getBook(it.id);if(b&&b.aazChapters&&b.aazChapters.length)tracks.push(...aazTracks({...b,slug:b.sourceKey||b.id,chapters:b.aazChapters}).slice(0,3))}
 }
 if(!tracks.length){toast("Play karne layak kuch nahi mila — pehle kuch save karein ❤️");return}
 S.queue=tracks;save(true);renderQueue();setTrack(tracks[0],true);toast("🎧 Favorites Play all — "+tracks.length+" tracks queue me");
}
/* Now Playing tabs */
function npTab(tab){
 ["main","details","queue"].forEach(t=>{const b=document.getElementById("npTab"+t[0].toUpperCase()+t.slice(1));if(b)b.classList.toggle("on",t===tab)});
 document.querySelectorAll(".expandCover,#expTitle,#expSub,.sheet .seekWrap.wide,.expCtrls,.npToolbar,.ctrlGrid").forEach(el=>el.style.display=tab==="main"?"":"none");
 const qh=$("#expQueueHead"),q=$("#expQueue");if(qh)qh.style.display=tab==="queue"?"":"none";if(q)q.style.display=tab==="queue"?"":"none";
 const d=$("#npDetails");if(d){d.classList.toggle("hidden",tab!=="details");if(tab==="details")renderNpDetails()}
 if(tab==="queue")renderQueue();
}
function renderNpDetails(){
 const el=$("#npDetails");if(!el)return;const tr=PL.track;
 if(!tr){el.innerHTML='<p style="opacity:.7">Koi track nahi chal raha — pehle ▶ dabayein।</p>';return}
 const show=ALLPODS().find(p=>p.id===tr.podId)||ALLPODS().find(p=>p.title===tr.sub);
 let epsHtml="";
 if(show){const pi=ALLPODS().indexOf(show);epsHtml="<h3 style='text-align:left;margin-top:18px'>Episodes — "+esc(show.title.split("—")[0])+"</h3>"+show.episodes.slice(0,15).map((e,ei)=>`<div class="epRow"><button class="playEp" onclick="playPodEp(${pi},${ei});npTab('main')">▶</button><div style="flex:1"><b style="font-size:13px">${esc(e.title)}</b><br><small style="opacity:.65">${esc(e.dur||"")} • ${(S.epDone&&S.epDone[e.id])?"✅ Completed":"⏳ Pending"}</small></div><button class="miniBtn" onclick="toggleEpDone('${e.id}');renderNpDetails()">✓ Done</button></div>`).join("")}
 el.innerHTML=`<h3 style="margin-top:0">${esc(tr.title)}</h3><p style="opacity:.75">${esc(tr.sub||"")}</p>
 <div class="rowbtns"><button class="miniBtn" onclick="downloadCurrent()">⬇ Download (background)</button><button class="miniBtn" onclick="addCurrentToListen()">❤️ Listen Later</button><button class="miniBtn" onclick="shareTrack()">↗ Share</button></div>${epsHtml}`;
}
function shareTrack(){const tr=PL.track;if(!tr)return;const txt=tr.title+" — "+(tr.sub||"")+" (PadhoSuno)";const link=/^https?:/.test(location.href)?location.href.split(/[?#]/)[0]+"?play="+tr.id:tr.audio;if(navigator.share){navigator.share({title:tr.title,text:txt,url:link}).catch(()=>{})}else copyText(txt+" "+link)}
function resumeRecent(i){const t=(S.recentPlayed||[])[i];if(t)setTrack({...t},true)}
function shareBook(id){
 const b=getBook(id);if(!b)return;const txt=b.title+" — "+(b.author||"")+" (PadhoSuno)";
 const link=/^https?:/.test(location.href)?location.href.split(/[?#]/)[0]+"?book="+id:(b.src||location.href);
 if(navigator.share){navigator.share({title:b.title,text:txt,url:link}).catch(()=>{})}else copyText(txt+" "+link);
}
function promptInstall(){
 if(window._dp){window._dp.prompt();window._dp=null;const ib=$("#installBtn");if(ib)ib.classList.add("hidden")}
 else toast("📱 Browser menu (⋮) → Add to Home Screen / Install App dabayein");
}
const MANTRA_DATA=[
 {t:"गायत्री मंत्र",txt:"ॐ भूर्भुवः स्वः। तत्सवितुर्वरेण्यं। भर्गो देवस्य धीमहि। धियो यो नः प्रचोदयात् ॥",mean:"ज्ञान और प्रकाश की प्रार्थना",r:3},
 {t:"ॐ नमः शिवाय",txt:"ॐ नमः शिवाय। ॐ नमः शिवाय।",mean:"शिव को प्रणाम — मन की शांति",r:6},
 {t:"महामृत्युंजय मंत्र",txt:"ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम्। उर्वारुकमिव बन्धनान्मृत्योर्मुक्षीय मामृतात् ॥",mean:"मृत्यु-भय से मुक्ति की प्रार्थना",r:3},
 {t:"ॐ मणि पद्मे हूँ",txt:"ॐ मणि पद्मे हूँ।",mean:"करुणा और बुद्धि का मंत्र",r:9},
 {t:"हनुमान चालीसा (आरंभ)",txt:"श्रीगुरु चरन सरोज रज, निज मनु मुकुरु सुधारि। बरनउँ रघुबर बिमल जसु, जो दायकु फल चारि ॥ जय हनुमान ज्ञान गुन सागर। जय कपीस तिहुँ लोक उजागर ॥",mean:"शक्ति और भक्ति का आरंभ",r:2},
];
let mantraPlaying=-1;
function renderMantras(){
 const el=$("#mantraList");if(!el)return;
 el.innerHTML=MANTRA_DATA.map((m,i)=>`<div class="contRow mantraRow"><div class="contThumb" style="background:linear-gradient(150deg,#EA580C,#F59E0B)">🔔</div><div class="grow"><b>${esc(m.t)}</b><small>${esc(m.txt.split("।")[0])}… • ${esc(m.mean)}</small></div><button class="miniBtn play" onclick="playMantra(${i})">${mantraPlaying===i?"⏹ रोकें":"▶ सुनें"}</button></div>`).join("");
}
function playMantra(i){
 if(mantraPlaying===i){stopMantra();return}
 stopMantra();mantraPlaying=i;renderMantras();
 try{
  const m=MANTRA_DATA[i];const u=new SpeechSynthesisUtterance((m.txt+" ").repeat(m.r));
  u.lang="hi-IN";u.rate=0.82;
  const vs=speechSynthesis.getVoices();const v=vs.find(v=>v.lang&&v.lang.startsWith("hi"));if(v)u.voice=v;
  u.onend=()=>{mantraPlaying=-1;renderMantras()};u.onerror=()=>{mantraPlaying=-1;renderMantras()};
  speechSynthesis.speak(u);toast("🔔 "+m.t+" — साथ में जाप करें");
 }catch(e){mantraPlaying=-1;renderMantras();toast("Is device par awaz uplabdh nahi")}
}
function stopMantra(){try{speechSynthesis.cancel()}catch(e){}mantraPlaying=-1}
function jaapTap(){
 S.jaap=S.jaap||{c:0,total:0,malas:0};
 S.jaap.c++;S.jaap.total++;
 if(navigator.vibrate)navigator.vibrate(8);
 if(S.jaap.c>=108){S.jaap.c=0;S.jaap.malas++;if(navigator.vibrate)navigator.vibrate([40,70,40]);toast("📿 Mala poori! "+S.jaap.malas+" mala(s) • kul "+S.jaap.total+" jaap")}
 save(true);updateJaapUI();
}
function resetJaap(){S.jaap=S.jaap||{c:0,total:0,malas:0};S.jaap.c=0;save(true);updateJaapUI();toast("Jaap counter reset")}
function updateJaapUI(){
 const b=$("#jaapBtn"),info=$("#jaapInfo");if(!b)return;const j=S.jaap||{c:0,total:0,malas:0};
 b.textContent=j.c;if(info)info.textContent=j.c+"/108 • "+j.malas+" mala poori • kul "+j.total+" jaap";
}
let medState={mins:5,left:300,timer:null,running:false};
function medBell(freq,dur){
 try{const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)return;const ctx=new Ctx();const o=ctx.createOscillator(),g=ctx.createGain();o.type="sine";o.frequency.value=freq||528;g.gain.setValueAtTime(0.0001,ctx.currentTime);g.gain.exponentialRampToValueAtTime(0.18,ctx.currentTime+0.08);g.gain.exponentialRampToValueAtTime(0.0001,ctx.currentTime+(dur||1.6));o.connect(g);g.connect(ctx.destination);o.start();o.stop(ctx.currentTime+(dur||1.6));setTimeout(()=>ctx.close(),2500)}catch(e){}
}
function medSetMins(v){if(medState.running)return;medState.mins=+v||5;medState.left=medState.mins*60;medDisp()}
function medDisp(){const e=$("#medTime");if(e)e.textContent=Math.floor(medState.left/60)+":"+String(medState.left%60).padStart(2,"0")}
function medToggle(){
 const btn=$("#medBtn"),circ=$("#medCircle");
 if(medState.running){
  clearInterval(medState.timer);medState.running=false;medState.left=medState.mins*60;medDisp();
  if(circ)circ.classList.remove("breathe");if(btn)btn.textContent="▶ ध्यान शुरू करें";medBell(432,0.9);return;
 }
 medState.running=true;medBell(528,1.6);
 if(circ)circ.classList.add("breathe");if(btn)btn.textContent="⏹ रोकें";
 medState.timer=setInterval(()=>{
  medState.left--;medDisp();
  if(medState.left<=0){clearInterval(medState.timer);medState.running=false;if(circ)circ.classList.remove("breathe");if(btn)btn.textContent="▶ ध्यान शुरू करें";medBell(528,2.2);if(navigator.vibrate)navigator.vibrate([60,80,60]);toast("🧘 ध्यान पूरा — "+medState.mins+" min • शांति");medState.left=medState.mins*60;medDisp()}
 },1000);
}
function renderDharma(){
 const el=$("#dharmaShows");
 if(el){const dh=ALLPODS().filter(p=>p.cat==="Dharma");el.innerHTML=dh.length?dh.map(podCard).join(""):'<p class="muted small">Dharma shows load ho rahe hain… 🔄 Pull Episodes dabayein।</p>'}
 renderMantras();updateJaapUI();medDisp();
}
/* ---------- sab kuch add: kids, morning, voice, profiles, auto-night, nature, sleep stories ---------- */
function toggleKids(){
 S.settings=S.settings||{};S.settings.kids=!S.settings.kids;
 document.body.classList.toggle("kids",S.settings.kids);save(true);renderBooks();renderShortcuts();
 toast(S.settings.kids?"🧸 Kids Mode ON — sirf kahani, mantra aur seekhna":"Kids Mode off — poori duniya wapas");
}
function morningStart(){
 toast("🌅 Subah ki shuruaat — Gayatri mantra");
 playMantra(0);
 setTimeout(()=>{stopMantra();playShow("real1")},9000);
}
function voiceSearch(){
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SR)return toast("Is browser me voice search nahi hai — type karke khojein");
 try{
  const r=new SR();r.lang="hi-IN";r.interimResults=false;
  r.onresult=e=>{const t=e.results[0][0].transcript;const inp=$("#globalSearch");if(inp){inp.value=t;inp.dispatchEvent(new Event("input",{bubbles:true}))}};
  r.onerror=()=>toast("🎙️ Awaz samajh nahi aayi — phir bolke dekhein");
  r.start();toast("🎙️ Boliye…");
 }catch(e){toast("🎙️ Voice search shuru nahi hua")}
}
function applyAutoNight(){
 if(!(S.settings&&S.settings.autoNight))return;
 const h=new Date().getHours();
 document.documentElement.dataset.theme=(h>=18||h<6)?"dark":"light";
}
function setAutoNight(v){S.settings=S.settings||{};S.settings.autoNight=v;save(true);applyAutoNight();toast(v?"🌇 Auto Night ON — suraj dhalte hi dark":"Auto Night off")}
function setUiFont(v){document.body.style.zoom=v;S.settings=S.settings||{};S.settings.uiFont=v;save(true);toast("UI size "+Math.round(v*100)+"% — dhyan dein page zoom off rakhein")}
function setYearGoal(v){const n=Math.max(1,Math.min(100,parseInt(v)||12));S.settings=S.settings||{};S.settings.yearGoal=n;save(true);renderHabit();toast("📚 Saal ka goal: "+n+" किताबें")}
let activeProfile=localStorage.getItem("padhosuno_profile")||"Mera";
function getProfiles(){try{const a=JSON.parse(localStorage.getItem("padhosuno_profiles")||'["Mera"]');return Array.isArray(a)&&a.length?a:["Mera"]}catch(e){return["Mera"]}}
function profileKey(n){return "padhosuno_state_"+n}
function saveProfileSnapshot(){try{localStorage.setItem(profileKey(activeProfile),JSON.stringify(S))}catch(e){}}
function switchProfile(name){
 if(!name||name===activeProfile)return;
 saveProfileSnapshot();localStorage.setItem("padhosuno_profile",name);
 try{const raw=localStorage.getItem(profileKey(name));if(raw)localStorage.setItem("padhosuno_v2",raw);else localStorage.removeItem("padhosuno_v2")}catch(e){}
 location.reload();
}
function createProfile(){
 const raw=prompt("Naya profile naam likhein (jaise: Kids, Parivar):");if(!raw)return;
 const n=raw.replace(/[^a-zA-Z0-9\u0900-\u097F _-]/g,"").trim().slice(0,20);if(!n)return;
 const list=getProfiles();if(list.includes(n))return toast("Ye naam pehle se hai");
 list.push(n);localStorage.setItem("padhosuno_profiles",JSON.stringify(list));switchProfile(n);
}
function renderProfiles(){
 const el=$("#profileBox");if(!el)return;const list=getProfiles();
 el.innerHTML="<b>👥 Profiles:</b> "+list.map((n,i)=>`<button class="miniBtn ${n===activeProfile?"on":""}" onclick="switchProfile(getProfiles()[${i}])">${esc(n)}${n===activeProfile?" ✓":""}</button>`).join(" ")+' <button class="miniBtn" onclick="createProfile()">＋ Naya Profile</button>';
}
function dblLike(){addCurrentToListen();if(navigator.vibrate)navigator.vibrate(20)}
async function smartDownloadQueue(){
 if(!S.queue||!S.queue.length)return toast("Queue khali hai — pehle kuch queue karein");
 toast("📶 Smart Download: queue ke "+S.queue.length+" tracks background me download honge…");
 for(const t of [...S.queue]){await cacheAudioByTrack(t)}
 toast("✅ Smart Download poora — queue offline ready");
}
function shuffleDownloads(){
 const ids=Object.keys(S.downloads||{}).filter(id=>!S.downloads[id].pending);
 if(!ids.length)return toast("Pehle kuch download karein ⬇ episode/chapter par");
 const id=ids[Math.floor(Math.random()*ids.length)];playDownload(id);toast("🔀 Shuffle: "+String(S.downloads[id].title).slice(0,40));
}
function playSleepStories(){
 const pods=ALLPODS();const six=pods.find(p=>p.id==="real3"),ted=pods.find(p=>p.id==="real5");
 let tracks=[];
 if(six)tracks.push(...six.episodes.slice(0,6).map(e=>epTrack(e,{title:six.title,icon:six.icon,colors:six.colors,id:six.id,audio:six.audio})));
 if(ted)tracks.push(...ted.episodes.slice(0,2).map(e=>epTrack(e,{title:ted.title,icon:ted.icon,colors:ted.colors,id:ted.id,audio:ted.audio})));
 if(!tracks.length)return toast("Sleep stories abhi load nahi hue — 🔄 Pull Episodes dabayein");
 S.queue=tracks;save(true);renderQueue();
 const sel=$("#sleepSel");if(sel)sel.value="30";setSleep(30);updateNpTools();
 setTrack(tracks[0],true);togglePlayerExpand(true);toast("🌙 Sleep stories — 30 min me band ho jayega, shubh ratri");
}
function renderWeekly(){
 const el=$("#weeklyReport");if(!el)return;
 const days=n=>{const a=[];for(let i=n-1;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);a.push(S.habit.log[d.toISOString().slice(0,10)]||0)}return a};
 const cur=days(7),prev=days(14).slice(0,7),sum=a=>a.reduce((x,y)=>x+y,0);
 const hlWeek=S.highlights.filter(h=>Date.now()-h.ts<7*864e5).length;
 el.innerHTML=`<div class="panel" style="margin-bottom:14px"><h3 style="margin-top:0">📊 Hafta Report</h3><div class="statGrid" style="margin:8px 0"><div class="statCard"><b>${sum(cur)}</b>पिछले 7 दिन मिनट</div><div class="statCard"><b>${sum(cur)>=sum(prev)?"▲":"▼"} ${Math.abs(sum(cur)-sum(prev))}</b>पिछले हफ़्ते से अंतर</div><div class="statCard"><b>${hlWeek}</b>नई highlights</div><div class="statCard"><b>${Object.values(S.progress||{}).filter(p=>p.finished).length}</b>कुल finished किताबें</div></div><p class="muted small" style="margin:0">Roz thoda-thoda hi jeet hai — kal ka +10 aaj se behtar hai।</p></div>`;
}
function renderChallenge(){
 const el=$("#challengeCard");if(!el)return;
 const ch=S.challenge;
 if(!ch||!ch.start){el.innerHTML=`<div class="panel" style="margin-bottom:14px;text-align:center"><h3 style="margin-top:0">🏆 7-Day Challenge</h3><p class="muted small">Saat din lagatar padho/suno — chhota goal, bada momentum।</p><button class="pillbtn accent" onclick="startChallenge()">Challenge शुरू करें (7 दिन)</button></div>`;return}
 const dayKey=i=>{const d=new Date(ch.start+"T00:00:00");d.setDate(d.getDate()+i);return d.toISOString().slice(0,10)};
 const slots=Array.from({length:7},(_,i)=>{const done=!!S.habit.log[dayKey(i)];return `<div class="yearSlot ${done?"filled":""}">${done?"✓":(i+1)}</div>`}).join("");
 const doneN=Array.from({length:7},(_,i)=>S.habit.log[dayKey(i)]).filter(Boolean).length;
 el.innerHTML=`<div class="panel" style="margin-bottom:14px;text-align:center"><h3 style="margin-top:0">🏆 7-Day Challenge — ${doneN}/7 दिन</h3><div class="yearSlots">${slots}</div><p class="muted small">${doneN>=7?"🎉 Challenge poora! Saat din lagatar — shabash!":"Roz sirf ek tap (+10) bhi kaafi hai shuruaat ke liye।"} <button class="miniBtn" onclick="S.challenge=null;save(true);renderChallenge()">Reset</button></p></div>`;
}
function startChallenge(){S.challenge={start:todayKey()};save();renderChallenge();toast("🏆 7-Day Challenge shuru! Aaj ka din count hoga jab aap padhenge/sunenge")}
let autoJaap={on:false,timer:null};
function toggleAutoJaap(){
 const btn=$("#autoJaapBtn");
 if(autoJaap.on){autoJaap.on=false;clearInterval(autoJaap.timer);try{speechSynthesis.cancel()}catch(e){}if(btn)btn.textContent="▶ Auto Jaap";return}
 autoJaap.on=true;if(btn)btn.textContent="⏹ Auto Jaap Band";
 const speak=()=>{jaapTap();try{const u=new SpeechSynthesisUtterance("ॐ नमः शिवाय");u.lang="hi-IN";u.rate=0.85;speechSynthesis.speak(u)}catch(e){}};
 speak();autoJaap.timer=setInterval(speak,4500);
 toast("📿 Auto Jaap shuru — har 4.5 sec ek jaap gin raha hai");
}
let mixCtx=null,mixNodes={};
function mixEnsure(){if(mixCtx)return true;try{mixCtx=new(window.AudioContext||window.webkitAudioContext)();return true}catch(e){return false}}
function noiseBuffer(){const len=Math.floor(mixCtx.sampleRate*3);const buf=mixCtx.createBuffer(1,len,mixCtx.sampleRate);const d=buf.getChannelData(0);let last=0;for(let i=0;i<len;i++){const w=Math.random()*2-1;last=(last+0.02*w)/1.02;d[i]=last*3.2}return buf}
function mixSet(kind,val){
 val=+val;if(!mixEnsure())return toast("Is device par audio context nahi khula");
 if(mixCtx.resume)mixCtx.resume();
 if(kind==="om"){
  if(val>0&&!mixNodes.om){const o=mixCtx.createOscillator(),g=mixCtx.createGain();o.type="sine";o.frequency.value=136.1;o.connect(g);g.connect(mixCtx.destination);o.start();mixNodes.om={o,g}}
  if(mixNodes.om)mixNodes.om.g.gain.setTargetAtTime(val/100*0.12,mixCtx.currentTime,0.4);
  return;
 }
 let nd=mixNodes[kind];
 if(val>0&&!nd){
  const src=mixCtx.createBufferSource();src.buffer=noiseBuffer();src.loop=true;
  const f=mixCtx.createBiquadFilter();f.type=kind==="rain"?"highpass":"bandpass";f.frequency.value=kind==="rain"?900:520;
  const g=mixCtx.createGain();g.gain.value=0;src.connect(f);f.connect(g);g.connect(mixCtx.destination);src.start();
  nd=mixNodes[kind]={src,g,f};
  if(kind==="wind"){const lfo=mixCtx.createOscillator(),lg=mixCtx.createGain();lfo.frequency.value=0.13;lg.gain.value=180;lfo.connect(lg);lg.connect(f.frequency);lfo.start();nd.lfo=lfo}
 }
 if(nd)nd.g.gain.setTargetAtTime(val/100*(kind==="rain"?0.20:0.16),mixCtx.currentTime,0.5);
}
function mixStopAll(){
 ["mixRain","mixWind","mixOm"].forEach(id=>{const e=document.getElementById(id);if(e)e.value=0});
 if(!mixCtx)return;
 if(mixNodes.om){try{mixNodes.om.g.gain.setTargetAtTime(0,mixCtx.currentTime,0.2);const o=mixNodes.om.o;setTimeout(()=>{try{o.stop()}catch(e){}},700)}catch(e){}delete mixNodes.om}
 ["rain","wind"].forEach(k=>{const nd=mixNodes[k];if(nd){try{nd.g.gain.setTargetAtTime(0,mixCtx.currentTime,0.2);const sr=nd.src,lf=nd.lfo;setTimeout(()=>{try{sr.stop();if(lf)lf.stop()}catch(e){}},700)}catch(e){}delete mixNodes[k]}});
}
function cycleSpeed(){const opts=[0.75,1,1.25,1.5,1.75,2];const cur=audioEl.playbackRate||1;const nx=opts.find(x=>x>cur+0.01)||0.75;setSpeed(nx);const sel=$("#speedSel");if(sel){let done=false;[...sel.options].forEach(o=>{if(+o.value===nx){sel.value=nx;done=true}});if(!done)sel.selectedIndex=2}}
function cycleSleep(){const opts=[0,10,15,30,60];const sel=$("#sleepSel");let cur=sel?+sel.value:0;let nx=opts[(opts.indexOf(cur)+1)%opts.length];if(nx===undefined)nx=10;if(sel)sel.value=nx;setSleep(nx);updateNpTools()}
function updateNpTools(){try{const sb=$("#npSpeedBtn");if(sb)sb.innerHTML="⏩ "+(audioEl.playbackRate||1)+"×";const sl=$("#npSleepBtn");if(sl){const v=($("#sleepSel")||{}).value;sl.innerHTML="🌙 "+((v&&+v>0)?(v+" min"):"Sleep")}}catch(e){}}
function renderRecent(){
 const el=$("#recentList");if(!el)return;const list=S.recentPlayed||[];
 el.innerHTML=list.length?list.slice(0,6).map((t,i)=>`<div class="contRow" onclick="resumeRecent(${i})"><div class="contThumb" style="background:linear-gradient(150deg,${(t.colors||["#7C2D12","#0F766E"])[0]},${(t.colors||["#7C2D12","#0F766E"])[1]})">${t.icon||"🎧"}</div><div class="grow"><b>${esc(t.title)}</b><small>${esc(t.sub||"")} • हाल में सुना</small></div><span class="contPill">▶ फिर सुनें</span></div>`).join(""):'<p class="muted small">अभी कुछ नहीं — पहला episode चलायें, यहाँ dikhega।</p>';
}
function renderOneClick(){
 const lb=$("#oneListenBtn"),rb=$("#oneReadBtn");if(!lb||!rb)return;
 const lt=S.lastTrack;lb.textContent=lt?("🎧 "+String(lt.title).slice(0,34)+" — सुनें"):"🎧 BBC Hindi — अभी सुनें";
 const bk=S.lastReadId?getBook(S.lastReadId):null;rb.textContent=bk?("📖 "+bk.title.split("—")[0].trim().slice(0,30)+" — पढ़ें"):"📖 ईदगाह — पढ़ें";
}
function oneClickListen(){
 if(S.lastTrack&&S.lastTrack.audio){if(!S.queue.some(q=>q.id===S.lastTrack.id)&&S.queue.length<60)enqueue({...S.lastTrack});setTrack({...S.lastTrack},true);toast("🎧 One-click listening shuru")}
 else playShow("real1");
}
function oneClickRead(){
 let id=(S.lastReadId&&getBook(S.lastReadId))?S.lastReadId:null;
 if(!id){const pe=Object.entries(S.progress||{}).find(([k,p])=>p.pct>0&&getBook(k));id=pe?pe[0]:"b0"}
 openBook(id);
}
function toggleMinimal(force,silent){
 const on=(typeof force==="boolean")?force:!document.body.classList.contains("minimal");
 document.body.classList.toggle("minimal",on);
 S.settings=S.settings||{};S.settings.minimal=on;save(true);
 const b=$("#minimalBtn");if(b){b.setAttribute("aria-pressed",on?"true":"false");b.textContent=on?"◐ Compact":"◐ Full"}
 if(!silent)toast(on?"✨ Compact ON — saaf default interface, bas padho-suno":"Full view ON — saare panels aur buttons wapas");
}
function applyMinimal(){document.body.classList.add("minimal");document.body.classList.toggle("noTrack",!S.lastTrack);document.body.classList.toggle("kids",!!(S.settings&&S.settings.kids));if(S.settings&&S.settings.uiFont)document.body.style.zoom=S.settings.uiFont;S.settings=S.settings||{};S.settings.minimal=true;save(true)}

let tabsIdleTimer=null;
function pokeTabs(){document.body.classList.remove("tabsHidden");clearTimeout(tabsIdleTimer);if(window.matchMedia&&matchMedia("(max-width:640px)").matches){tabsIdleTimer=setTimeout(()=>document.body.classList.add("tabsHidden"),3000)}}
["touchstart","click","scroll"].forEach(ev=>document.addEventListener(ev,()=>pokeTabs(),{passive:true}));
/* ---------- 🌐 Database directly in Books catalogue ---------- */
let dbState={source:"mega",page:1,q:"",active:false,totals:{}};
function dbStatus(t){const e=$("#dbStatus");if(e)e.innerHTML=t}
function dbTotalsText(){
 const t=dbState.totals||{};const parts=[];
 if(t.ol)parts.push("Open Library: "+t.ol.toLocaleString("en-IN"));
 if(t.gb)parts.push("Google Books: "+t.gb.toLocaleString("en-IN"));
 if(t.ia)parts.push("Archive: "+t.ia.toLocaleString("en-IN"));
 if(t.aaz)parts.push("AudioAZ: "+t.aaz);
 if(t.welib)parts.push("WeLib discovery: "+t.welib);
 const e=$("#dbTotals");if(e)e.textContent=parts.join(" • ");
}
function dbDedupeAppend(newItems){
 const seen=new Map(megaState.items.map((x,i)=>[megaNorm(x.title)+"|"+megaNorm(x.author).split(" ")[0],i]));
 for(const it of newItems){const k=megaNorm(it.title)+"|"+megaNorm(it.author).split(" ")[0];
  if(seen.has(k)){const ex=megaState.items[seen.get(k)];if(!ex.cover&&it.cover)ex.cover=it.cover;if(!ex.desc&&it.desc)ex.desc=it.desc;continue}
  seen.set(k,megaState.items.length);megaState.items.push(it)}
}
async function dbSearch(){
 const q=(($("#dbQ")||{}).value||"").trim()||searchQ||"";
 if(!q)return toast("पहले database me naam likhein 🔍");
 dbState={source:($("#dbSourceSel")||{}).value||"mega",page:1,q:q,active:true,totals:{}};
 megaState.items=[];
 $("#dbBackBtn").classList.remove("hidden");
 const nx=$("#dbNextBtn");if(nx)nx.classList.toggle("hidden",!["ol","gb","ia"].includes(dbState.source));
 await fetchDbPage(false);
}
async function dbNext(){if(!dbState.active)return;dbState.page++;await fetchDbPage(true)}
function dbBack(){
 dbState.active=false;megaState.items=[];const bb=$("#dbBackBtn");if(bb)bb.classList.add("hidden");
 const nx=$("#dbNextBtn");if(nx)nx.classList.add("hidden");
 dbStatus("Phone me 170 curated किताबें ready hain; iske upar lakhon aur — naam likho, source chuno, results seedha neeche grid me aayenge। Summary card se hi khulegi, audiobook ▶ se chalegi, ❤️ se hamesha ke liye library me save hogi।");
 renderBooks();
}
async function fetchDbPage(append){
 const q=dbState.q,src=dbState.source,page=dbState.page;
 dbStatus("⏳ "+esc(q)+" — "+(append?("page "+page+" la rahe hain…"):"database me khoj rahe hain…"));
 let items=[],totals={};
 try{
  if(src==="mega"){
   const r=await fetchMegaItems(q,false);items=r.items;totals=r.totals;
  }else if(src==="ol"){
   const r=await fetchTimeout("https://openlibrary.org/search.json?q="+encodeURIComponent(q)+"&fields=title,author_name,first_publish_year,cover_i,key,subject,number_of_pages_median&limit=24&page="+page,25000);const j=await r.json();totals.ol=j.numFound||0;
   items=(j.docs||[]).map(d=>({source:"ol",title:d.title,author:(d.author_name||[]).join(", "),year:d.first_publish_year||"",pages:d.number_of_pages_median||0,cover:d.cover_i?("https://covers.openlibrary.org/b/id/"+d.cover_i+"-M.jpg"):"",desc:(d.subject||[]).slice(0,4).join(", "),srcUrl:"https://openlibrary.org"+d.key,ol:d}));
  }else if(src==="gb"){
   const r=await fetchTimeout("https://www.googleapis.com/books/v1/volumes?q="+encodeURIComponent(q)+"&maxResults=20&startIndex="+((page-1)*20)+"&printType=books",25000);const j=await r.json();totals.gb=j.totalItems||0;
   items=((j.items||[]).map(v=>{const vi=v.volumeInfo||{};return{source:"gb",title:vi.title||"",author:(vi.authors||[]).join(", "),year:(vi.publishedDate||"").slice(0,4),pages:vi.pageCount||0,cover:vi.imageLinks?(vi.imageLinks.thumbnail||"").replace(/^http:/,"https:"):"",desc:stripTags(vi.description||"").slice(0,600),srcUrl:vi.infoLink||""}}).filter(x=>x.title));
  }else if(src==="ia"){
   const pr=new URLSearchParams({q:q+" AND mediatype:(texts OR audio)",output:"json",rows:"20",page:String(page)});pr.append("fl[]","identifier");pr.append("fl[]","title");pr.append("fl[]","creator");pr.append("fl[]","year");pr.append("fl[]","mediatype");pr.append("sort[]","downloads desc");
   const r=await fetchTimeout("https://archive.org/advancedsearch.php?"+pr.toString(),25000);const j=await r.json();totals.ia=(j.response&&j.response.numFound)||0;
   items=((j.response&&j.response.docs)||[]).map(d=>({source:"ia",iaId:d.identifier,mediatype:d.mediatype||"",title:d.title||d.identifier,author:d.creator||"",year:d.year||"",cover:"https://archive.org/services/img/"+d.identifier,desc:"",srcUrl:"https://archive.org/details/"+d.identifier}));
  }else if(src==="aaz"){
   items=await fetchAazItems(q);
   if(!items.length){const fb=await archiveSearchItems(q);items=fb.map(x=>({source:"aaz",slug:x.slug,title:x.title,author:x.author,cover:x.cover,desc:"",srcUrl:"https://archive.org/details/"+x.slug.slice(3)}))}
   totals.aaz=items.length;
  }
 }catch(e){dbStatus("⚠️ Database load nahi hua (internet/source quota) — phir koshish karein।");return}
 dbState.totals={...dbState.totals,...totals};dbTotalsText();
 if(append)dbDedupeAppend(items);else{megaState.items=[];dbDedupeAppend(items)}
 const g=$("#booksGrid");
 g.innerHTML=megaState.items.length?megaState.items.map(megaCard).join(""):'<div class="empty"><div class="big">🔍</div>Is naam se kuch nahi mila — doosra naam try karein।</div>';
 dbStatus(megaState.items.length?("✅ "+megaState.items.length+" results (page "+page+") — 📖 Summary card se, 🎧/▶ jahan audio ho wahan se, ❤️ se library database me save।"):"Koi result nahi mila।");
 if(g)g.scrollIntoView({behavior:"smooth",block:"start"});
}
function dbSaveAll(){
 if(!megaState.items.length)return toast("Pehle Database खोजें — phir sab wishlist karein");
 let n=0;const before=S.myBooks.length;
 megaState.items.forEach((it,i)=>{if(it.source==="aaz"){saveAazItem(it)}else{saveMega(i,"wishlist");n++}});
 save();renderBooksCountOnly();toast("❤️ Is page ki "+megaState.items.length+" किताबें wishlist/library me save — database badha: "+(BOOKS.length+S.myBooks.length)+" किताबें");
}
function renderBooksCountOnly(){const el=$("#bookCount");if(el&&!dbState.active)el.textContent=""}

/* ---------- init ---------- */
function refreshAll(){renderHome();renderBooks();renderBest();renderPodFilters();renderPods();renderLib();renderHighlights();renderHabit();renderWatch();renderDownloads();renderOneClick();renderTodayBar()}
function init(){
 document.documentElement.style.setProperty("--accent",S.settings.accent||"#C2410C");
 document.documentElement.dataset.theme=S.settings.theme||"light";$("#themeBtn").textContent=S.settings.theme==="dark"?"☀️":"🌙";
 if("Notification"in window&&Notification.permission==="default")Notification.requestPermission().catch(()=>{});
 const gi=$("#goalInput");if(gi)gi.value=S.habit.goal||30;
 renderBookFilters();renderHome();renderBooks();renderBest();renderPodFilters();renderPods();renderLib();renderHighlights();renderHabit();renderWatch();renderLiveCats();
 $("#featureList").innerHTML=FEATURES100.map((f,i)=>`<div><b>${i+1}.</b> ${esc(f)}</div>`).join("")+`<div style="background:#FEF3C7;border-color:#FCD34D">➕ <b>और हर हफ़्ते:</b> नई किताबें/podcasts Catalogue में जुड़ते रहते हैं — कभी मत रुकिए!</div>`;
 drawQuote();
 $("#reader").dataset.rt=S.settings.rt||"paper";
 applyMinimal();renderOneClick();renderTodayBar();renderMegaRecent();pokeTabs();renderProfiles();
 const _gi=$("#goalInput");if(_gi)_gi.value=S.habit.goal||30;
 const _an=$("#autoNightChk");if(_an)_an.checked=!!(S.settings&&S.settings.autoNight);
 const _uf=$("#uiFontSel");if(_uf)_uf.value=String((S.settings&&S.settings.uiFont)||1);
 const _yg=$("#yearGoalInput");if(_yg)_yg.value=(S.settings&&S.settings.yearGoal)||12;
 applyAutoNight();setInterval(applyAutoNight,60000);
 try{const _qp=new URLSearchParams(location.search);const _bk=_qp.get("book"),_pl=_qp.get("play"),_sh=_qp.get("show"),_vw=_qp.get("view")||(location.hash||"").slice(1);
  if(_vw&&["home","books","listen","library","live","watch","highlights","habit"].includes(_vw))setTimeout(()=>go(_vw),300);
  if(_sh)setTimeout(()=>playShow(_sh),600);
  if(_pl)setTimeout(()=>{const pi=ALLPODS().findIndex(pp=>pp.episodes.some(e=>e.id===_pl));const ei=pi>=0?ALLPODS()[pi].episodes.findIndex(e=>e.id===_pl):-1;if(pi>=0&&ei>=0)playPodEp(pi,ei)},900);
  if(_bk)setTimeout(()=>openBook(_bk),1200);}catch(e){}renderDharma();
 window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();window._dp=e;const ib=$("#installBtn");if(ib)ib.classList.remove("hidden")});
 window.addEventListener("offline",()=>toast("📴 Offline — downloads aur cached kitabein chalengi"));
 window.addEventListener("online",()=>toast("🌐 Back online"));
 let _zenT=null;const _rs=$("#readerScroll");if(_rs){_rs.addEventListener("scroll",()=>{clearTimeout(_zenT);_zenT=setTimeout(()=>{if($("#reader").classList.contains("open"))$("#reader").classList.add("zen")},2500)},{passive:true});_rs.addEventListener("click",e=>{if(e.target&&!e.target.closest("button,a"))$("#reader").classList.remove("zen")})}
 try{if("mediaSession" in navigator){navigator.mediaSession.setActionHandler("play",()=>togglePlay());navigator.mediaSession.setActionHandler("pause",()=>togglePlay());navigator.mediaSession.setActionHandler("previoustrack",()=>prevTrack());navigator.mediaSession.setActionHandler("nexttrack",()=>nextTrack());navigator.mediaSession.setActionHandler("seekbackward",()=>seekBy(-30));navigator.mediaSession.setActionHandler("seekforward",()=>seekBy(30))}}catch(e){}
 document.addEventListener("keydown",e=>{if(e.target&&e.target.matches&&e.target.matches("input,textarea,select"))return;if(e.code==="Space"&&PL.track){e.preventDefault();togglePlay()}else if(e.key==="ArrowRight"&&!$("#reader").classList.contains("open"))seekBy(15);else if(e.key==="ArrowLeft"&&!$("#reader").classList.contains("open"))seekBy(-15)});if(!S.realPodsTs||Date.now()-S.realPodsTs>6*3600*1000)setTimeout(()=>pullRealPodcasts(false),900);
}
init();
