/* =========================================================================
   Tutor engine — shared by Crystal Quarry (Year 7) and Sky Dash (Year 5).
   Handles: saving progress on this device, adaptive difficulty, spaced
   review, building the daily session, checking answers, the hint ladder,
   the weekly goal ring and read-aloud. Each game supplies its own look.
   ========================================================================= */
(function(){
const T = {};

/* ---------- small helpers ---------- */
T.rand = (a,b)=> a + Math.floor(Math.random()*(b-a+1));
T.pick = arr => arr[Math.floor(Math.random()*arr.length)];
T.shuffle = arr => { const a=arr.slice(); for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]];} return a; };
T.gcd = (a,b)=>{ a=Math.abs(a); b=Math.abs(b); while(b){[a,b]=[b,a%b];} return a; };
T.today = ()=> new Date().toLocaleDateString("en-CA");
T.daysBetween = (a,b)=> Math.round((new Date(b+"T00:00:00") - new Date(a+"T00:00:00"))/86400000);
T.esc = s => String(s).replace(/[&<>"]/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
T.fmt = n => { const r = Math.round(n*1000)/1000; return r.toLocaleString("en-AU", {maximumFractionDigits:3}); };
T.money = n => "$" + (Math.round(n*100)/100).toFixed(2);

/* Multiple-choice builder: give the right answer and some wrong ones; returns {opts, a}. */
T.mc = (right, wrongs) => {
  const seen = new Set([String(right)]); const w = [];
  for(const x of wrongs){ const s=String(x); if(!seen.has(s)){ seen.add(s); w.push(x); } if(w.length===3) break; }
  const opts = T.shuffle([right, ...w]);
  return {opts: opts.map(String), a: opts.findIndex(o=>String(o)===String(right))};
};

/* ---------- saved state ---------- */
T.load = (key, extra) => {
  const base = { skills:{}, log:[], days:[], sessions:[], ...extra };
  try { const raw = JSON.parse(localStorage.getItem(key)||"null"); if(raw) return Object.assign(base, raw); } catch(e){}
  return base;
};
T.save = (key, S) => { try{ localStorage.setItem(key, JSON.stringify(S)); }catch(e){} };
T.markDay = S => { const d=T.today(); if(!S.days.includes(d)) S.days.push(d); };
T.weekCount = S => {
  const now=new Date(); const dow=(now.getDay()+6)%7; const mon=new Date(now); mon.setDate(now.getDate()-dow); mon.setHours(0,0,0,0);
  return S.days.filter(d=> new Date(d+"T00:00:00") >= mon).length;
};
T.backupCode = key => btoa(unescape(encodeURIComponent(localStorage.getItem(key)||"{}")));
T.restoreCode = (key, code) => { const json = decodeURIComponent(escape(atob(code.trim()))); JSON.parse(json); localStorage.setItem(key, json); };

/* ---------- skills, levels and spaced review ----------
   Each skill keeps: level (1 easy, 2 core, 3 challenge), recent results,
   and a review "box". Box n means "bring it back after GAPS[n] days". */
const GAPS = [0,1,2,4,7,14,30];
T.skillState = (S, id) => S.skills[id] || (S.skills[id] = {level:1, hist:[], box:0, last:null, seen:0, rightRow:0, wrongRow:0, tough:0, used:[]});
T.mastery = (S, id) => { const k=S.skills[id]; if(!k||!k.hist.length) return 0; const m=k.hist.reduce((a,b)=>a+b,0)/k.hist.length; return m*Math.min(1,k.hist.length/5)*(0.75+0.125*k.level); };
T.accuracy = (S, id) => { const k=S.skills[id]; if(!k||!k.hist.length) return null; return k.hist.reduce((a,b)=>a+b,0)/k.hist.length; };
T.label = (m, seen) => m===null ? "Not started" : (seen!==undefined && seen<3) ? "Just started" : m>=0.85 ? "Exceeding" : m>=0.65 ? "Strong" : m>=0.4 ? "Developing" : "Needs a little help";
T.isDue = (S,id) => { const k=S.skills[id]; if(!k||!k.last) return false; return T.daysBetween(k.last, T.today()) >= GAPS[Math.min(k.box,GAPS.length-1)]; };

/* Record an answer. first = right first time with no hints. */
T.record = (S, q, r) => {
  const k = T.skillState(S, q.skill);
  const ok = r.first ? 1 : (r.tries<=2 && r.hints<=1 ? 0.5 : 0);
  k.hist.push(ok); if(k.hist.length>8) k.hist.shift();
  k.seen++; k.last = T.today();
  if(q.bankId){ k.used.push(q.bankId); if(k.used.length>40) k.used.shift(); }
  if(r.first){ k.rightRow++; k.wrongRow=0; k.box=Math.min(k.box+1,GAPS.length-1); k.tough=0; }
  else { k.wrongRow++; k.rightRow=0; k.box=Math.max(1,k.box-1); if(r.hints>=3||r.tries>=3) k.tough++; }
  // step up after success, step back after errors (like NAPLAN's adaptive test)
  if(k.rightRow>=2 && k.level<3){ k.level++; k.rightRow=0; }
  if(k.wrongRow>=2 && k.level>1){ k.level--; k.wrongRow=0; }
  S.log.push({skill:q.skill, first:r.first, hints:r.hints, tries:r.tries, d:T.today(), lvl:q.level||1});
  if(S.log.length>800) S.log.splice(0, S.log.length-800);
};
T.recentAccuracy = S => { const l=S.log.slice(-6); if(l.length<3) return 1; return l.filter(x=>x.first).length/l.length; };

/* Make a question for a skill. A skill has either gen(level) or bank:[...]. */
T.makeQuestion = (S, skill, opts={}) => {
  const k = T.skillState(S, skill.id);
  let level = opts.level || k.level;
  if(T.recentAccuracy(S) < 0.7) level = Math.max(1, level-1); // ease off quietly
  let q;
  T._recent = T._recent || [];
  if(skill.gen){
    for(let tries=0; tries<6; tries++){ q = skill.gen(level); if(!T._recent.includes(q.q)) break; }
    T._recent.push(q.q);
  } else {
    const bank = skill.bank.filter(b=>!T._recent.includes(b.id)).length ? skill.bank.filter(b=>!T._recent.includes(b.id)) : skill.bank;
    let pool = bank.filter(b=>(b.level||1)<=level && !k.used.includes(b.id));
    if(!pool.length) pool = bank.filter(b=>!k.used.slice(-Math.floor(bank.length/2)).includes(b.id));
    if(!pool.length) pool = bank;
    // prefer items at the current level
    const atLevel = pool.filter(b=>(b.level||1)===level);
    q = Object.assign({}, T.pick(atLevel.length?atLevel:pool));
    q.bankId = q.id; T._recent.push(q.id);
    if(q.type==="mc" && !q.keepOrder){ const right=q.opts[q.a]; const o=T.shuffle(q.opts); q.opts=o; q.a=o.indexOf(right); }
  }
  if(T._recent.length>30) T._recent.splice(0, T._recent.length-30);
  q.skill = skill.id; q.skillName = skill.name; q.zone = skill.zone; q.stretch = !!skill.stretch; q.level = q.level || level;
  return q;
};

/* Build today's routine: warm-up (spaced review), learn (worked example +
   guided questions on a focus skill), then the game takes over. */
T.buildSession = (S, skills, focus, n={warm:5, learn:5}) => {
  const seen = skills.filter(s=>S.skills[s.id] && S.skills[s.id].seen>0 && s.id!==focus.id);
  const due = T.shuffle(seen.filter(s=>T.isDue(S,s.id)));
  const others = T.shuffle(seen.filter(s=>!due.includes(s)));
  let warmSkills = [...due, ...others].slice(0, n.warm);
  // brand-new player: warm up on gentle level-1 questions from a few skills
  if(warmSkills.length < n.warm){ const fill = T.shuffle(skills.filter(s=>!s.stretch && s.id!==focus.id && !warmSkills.includes(s))); warmSkills = warmSkills.concat(fill.slice(0, n.warm-warmSkills.length)); }
  const warm = warmSkills.map(s=>({phase:"warm", q:T.makeQuestion(S, s, S.skills[s.id]&&S.skills[s.id].seen?{}:{level:1})}));
  const learn = []; for(let i=0;i<n.learn;i++) learn.push({phase:"learn", q:T.makeQuestion(S, focus)});
  return [...warm, ...learn];
};

/* Pick the skill to focus on today: the least-mastered unlocked skill, rotating. */
T.chooseFocus = (S, skills) => {
  const pool = skills.filter(s=>!s.stretch);
  const scored = pool.map(s=>({s, m:T.mastery(S,s.id), seen:(S.skills[s.id]||{}).seen||0, last:(S.skills[s.id]||{}).last||"0"}));
  // not-yet-started skills first (in curriculum order), then lowest mastery not practised most recently
  const fresh = scored.filter(x=>x.seen===0);
  if(fresh.length) return fresh[0].s;
  scored.sort((a,b)=> (a.m - b.m) || (a.last < b.last ? -1 : 1));
  const recent = S.sessions.slice(-2).map(x=>x.focus);
  return (scored.find(x=>!recent.includes(x.s.id)) || scored[0]).s;
};

/* ---------- answer checking ---------- */
T.check = (q, input) => {
  if(q.type==="mc") return input===q.a;
  if(q.type==="text"){ const norm = s=>String(s).trim().toLowerCase().replace(/[.!?'"’]+$/,"").replace(/\s+/g," "); const ok=[].concat(q.a).map(norm); return ok.includes(norm(input)); }
  const s = String(input).replace(/[−–—]/g,"-").replace(/[$,\s]/g,"").replace(/[a-z²³°%]+$/i,"");
  let v;
  if(/^-?\d+\/\d+$/.test(s)){ const [x,y]=s.split("/").map(Number); v=x/y; }
  else v = parseFloat(s.replace(/[^\d.\-]/g,""));
  return !isNaN(v) && Math.abs(v - Number(q.a)) < 1e-6;
};

/* ---------- read-aloud (great for Year 5) ---------- */
T.canSpeak = "speechSynthesis" in window;
T.speak = text => {
  if(!T.canSpeak) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(String(text).replace(/_{2,}/g," blank ").replace(/[→]/g," then "));
  const v = speechSynthesis.getVoices(); u.voice = v.find(x=>/en-AU/i.test(x.lang)) || v.find(x=>/en-GB/i.test(x.lang)) || v.find(x=>/^en/i.test(x.lang)) || null;
  u.rate = 0.92; speechSynthesis.speak(u);
};
if(T.canSpeak) speechSynthesis.getVoices();

/* ---------- weekly goal ring ---------- */
T.ring = (n, goal, color, track) => {
  const C = 2*Math.PI*13, f = Math.min(n,goal)/goal;
  return `<svg width="36" height="36" viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="17" r="13" fill="none" stroke="${track||"#555"}" stroke-width="5"/><circle cx="17" cy="17" r="13" fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round" stroke-dasharray="${C*f} ${C}" transform="rotate(-90 17 17)"/>${n>=goal?`<text x="17" y="22" text-anchor="middle" font-size="14">★</text>`:""}</svg>`;
};

/* ---------- the question card (hint ladder, "not yet", retry) ----------
   T.ask(q, {mount, onDone, readAloud, head, kindClass, praise})
   onDone({first, hints, tries}) is called once the learner has got it. */
const NOT_YET = ["Not yet! Try this step:", "Nearly there. Have another go with this tip:", "Not yet, and that's how learning works. Try this:"];
T.ask = (q, o) => {
  const st = {tries:0, hints:0, done:false};
  const m = o.mount;
  const say = o.readAloud && T.canSpeak;
  let html = `<div class="qcard ${o.kindClass||""}">`;
  html += `<div class="qhead"><span>${o.head||""}</span>${o.close!==false?`<button class="qx" aria-label="Close">✕</button>`:""}</div><div class="qbody">`;
  if(q.passage) html += `<div class="qpassage">${say?`<button class="qspeak" data-say="passage" aria-label="Read the passage aloud">🔊</button>`:""}${q.passageTitle?`<b>${T.esc(q.passageTitle)}</b><br>`:""}${T.esc(q.passage).replace(/\n/g,"<br>")}</div>`;
  if(q.listen) html += `<div class="qlisten"><button class="qbtn" data-say="listen">🔊 Hear the word</button> <span>${T.esc(q.listenHint||"")}</span></div>`;
  html += `<div class="qtext">${say?`<button class="qspeak" data-say="q" aria-label="Read the question aloud">🔊</button>`:""}${T.esc(q.q).replace(/\n/g,"<br>")}</div>`;
  if(q.svg) html += `<div class="qsvg">${q.svg}</div>`;
  if(q.type==="mc") html += `<div class="qopts">${q.opts.map((x,i)=>`<button class="qopt" data-i="${i}">${T.esc(x)}</button>`).join("")}</div>`;
  else html += `<div class="qnum">${q.pre?`<span>${T.esc(q.pre)}</span>`:""}<input class="qin" ${q.type==="text"?'autocapitalize="off" spellcheck="false"':'inputmode="decimal"'} autocomplete="off" aria-label="Your answer">${q.unit?`<span>${T.esc(q.unit)}</span>`:""}<button class="qbtn qcheck">Check</button></div>`;
  if(o.sure!==false && !o.test) html += `<div class="qsure">How sure are you? <button data-s="1">Guessing</button><button data-s="2">Think so</button><button data-s="3">Sure!</button></div>`;
  if(!o.test) html += `<div class="qladder"><button class="qbtn qh" data-h="1">💡 Nudge</button><button class="qbtn qh" data-h="2">🔦 Bigger hint</button><button class="qbtn qh" data-h="3">📘 Show me how</button></div>`;
  html += `<div class="qhints"></div><div class="qmsg" role="status" aria-live="polite"></div><div class="qactions"></div></div></div>`;
  m.innerHTML = html;
  const $ = s=>m.querySelector(s);
  let sure = 0;

  const showHint = (lvl, auto) => {
    const box = $(".qhints");
    for(let l=1;l<=lvl;l++){
      if(box.querySelector(`[data-h="${l}"]`)) continue;
      const d=document.createElement("div"); d.className="qhint"+(l===3?" worked":""); d.dataset.h=l;
      const txt = l<3 ? (q.hints && q.hints[l-1]) || q.worked : q.worked;
      d.innerHTML = (l===1?(auto?"💡 A tip to start: ":"💡 "):l===2?"🔦 ":"📘 <b>How to solve it:</b> ") + T.esc(txt).replace(/\n/g,"<br>");
      if(say) { const b=document.createElement("button"); b.className="qspeak"; b.textContent="🔊"; b.setAttribute("aria-label","Read hint aloud"); b.onclick=()=>T.speak(txt); d.prepend(b); }
      box.appendChild(d);
      if(!auto) st.hints = Math.max(st.hints, l);
      const hb = m.querySelector(`.qh[data-h="${l}"]`); if(hb) hb.disabled = true;
    }
  };
  const finish = (btn) => {
    st.done = true; if(btn) btn.classList.add("right");
    m.querySelectorAll(".qopt").forEach(b=>b.disabled=true);
    const inp=$(".qin"); if(inp) inp.disabled=true;
    const first = st.tries===1 && st.hints===0;
    const praise = first ? (sure===3 ? "Spot on, and you knew it!" : sure===1 ? "Yes! Your guess was right. Read why below so next time you'll be sure." : "Yes! First try.") :
                   st.hints>=3 ? "You got there by following the method. That's exactly how experts learn." : "Yes! You worked it out.";
    const msg=$(".qmsg"); msg.className="qmsg yes";
    msg.innerHTML = `${o.praiseIcon||"✅"} ${praise}${o.rewardText?` <span class="qreward">${o.rewardText(first, st)}</span>`:""}<div class="qwhy"><b>Why:</b> ${T.esc(q.worked).replace(/\n/g,"<br>")}</div>`;
    $(".qactions").innerHTML = `<button class="qbtn qgo">${o.doneLabel||"Continue"}</button>`;
    const go=$(".qgo"); go.focus();
    go.onclick = ()=> o.onDone({first, hints:st.hints, tries:st.tries, sure});
  };
  const answer = (input, btn) => {
    if(st.done) return;
    if(q.type!=="mc" && String(input).trim()===""){ $(".qin").focus(); return; }
    st.tries++;
    if(o.test){ // test mode: one go, then show the answer kindly
      const ok = T.check(q, input); st.done = true;
      m.querySelectorAll(".qopt").forEach(b=>b.disabled=true); const inp=$(".qin"); if(inp) inp.disabled=true;
      if(btn) btn.classList.add(ok?"right":"tried");
      if(!ok && q.type==="mc"){ const rb=m.querySelector(`.qopt[data-i="${q.a}"]`); rb&&rb.classList.add("right"); }
      const msg=$(".qmsg"); msg.className = "qmsg " + (ok?"yes":"notyet");
      msg.innerHTML = (ok? "✅ Correct!" : `Not this time. The answer is <b>${T.esc(q.type==="mc"?q.opts[q.a]:q.a)}</b>.`) + `<div class="qwhy"><b>Why:</b> ${T.esc(q.worked).replace(/\n/g,"<br>")}</div>`;
      $(".qactions").innerHTML = `<button class="qbtn qgo">${o.doneLabel||"Next"}</button>`; const go=$(".qgo"); go.focus();
      go.onclick = ()=> o.onDone({first:ok, hints:0, tries:1, correct:ok});
      return;
    }
    if(T.check(q, input)) return finish(btn);
    if(btn){ btn.classList.add("tried"); btn.disabled=true; }
    const inp=$(".qin"); if(inp) inp.select();
    showHint(Math.min(st.tries,3));
    const msg=$(".qmsg"); msg.className="qmsg notyet";
    msg.textContent = st.tries>=3 ? "Let's look at the method together. Read the steps, then try again." : NOT_YET[(st.tries-1)%NOT_YET.length] + " (the tip is just above)";
    // multiple choice: after the worked solution, if only one option is left, it is still the learner's tap that finishes
  };

  m.querySelectorAll(".qopt").forEach(b=>b.onclick=()=>answer(+b.dataset.i, b));
  if(q.type!=="mc"){ const inp=$(".qin"); $(".qcheck").onclick=()=>answer(inp.value); inp.onkeydown=e=>{ if(e.key==="Enter") answer(inp.value); }; setTimeout(()=>inp.focus(),30); }
  else setTimeout(()=>{ const f=m.querySelector(".qopt"); f&&f.focus(); },30);
  m.querySelectorAll(".qh").forEach(b=>b.onclick=()=>showHint(+b.dataset.h));
  m.querySelectorAll(".qsure button").forEach(b=>b.onclick=()=>{ sure=+b.dataset.s; m.querySelectorAll(".qsure button").forEach(x=>x.classList.toggle("on",x===b)); });
  m.querySelectorAll("[data-say]").forEach(b=>b.onclick=()=>{ const w=b.dataset.say; T.speak(w==="passage"?q.passage: w==="listen"? (q.listen) : q.q + (q.type==="mc" ? ". " + q.opts.map((x,i)=>"Option "+(i+1)+": "+x).join(". ") : "")); });
  const x=$(".qx"); if(x) x.onclick = ()=> o.onClose && o.onClose();
  if(q.listen && T.canSpeak) setTimeout(()=>T.speak(q.listen), 300);
  if(!q.listen && !q.passage && say && o.autoRead) setTimeout(()=>T.speak(q.q), 250);
  if(!o.test && T.recentAccuracy(o.state||{log:[]}) < 0.7) showHint(1, true);
  return st;
};

/* ---------- install as an app ---------- */
T.setupInstall = (btn) => {
  let deferred = null;
  if("serviceWorker" in navigator){ navigator.serviceWorker.register(btn && btn.dataset.sw || "../sw.js").catch(()=>{}); }
  if(!btn) return;
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  if(standalone){ btn.remove(); return; }
  window.addEventListener("beforeinstallprompt", e=>{ e.preventDefault(); deferred=e; btn.hidden=false; });
  btn.onclick = async ()=>{
    if(deferred){ deferred.prompt(); await deferred.userChoice; deferred=null; btn.hidden=true; }
  };
};

window.Tutor = T;
})();
