/* Speaking Stage — a gentle public-speaking ladder shared by both games.
   Small steps: breathe → warm up → clear voice → pace → record & reflect →
   plan a talk → virtual audience → real audience (a family member).
   Microphone is optional. Recordings stay in this browser tab only: they are
   never uploaded or saved, and disappear when the page is closed. */
(function(){
const T = window.Tutor;
let stream = null, actx = null, analyser = null, rafId = null;

async function getMic(){
  if(stream) return stream;
  if(!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error("no mic");
  stream = await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true, noiseSuppression:true}});
  const AC = window.AudioContext||window.webkitAudioContext; actx = new AC();
  const src = actx.createMediaStreamSource(stream); analyser = actx.createAnalyser(); analyser.fftSize = 1024; src.connect(analyser);
  return stream;
}
function stopMic(){ if(rafId) cancelAnimationFrame(rafId); rafId=null; if(stream){ stream.getTracks().forEach(t=>t.stop()); stream=null; } if(actx){ actx.close(); actx=null; } }
function level(){ if(!analyser) return 0; const d=new Uint8Array(analyser.fftSize); analyser.getByteTimeDomainData(d); let s=0; for(const v of d){ const x=(v-128)/128; s+=x*x; } return Math.sqrt(s/d.length); }

/* voice meter: calls cb(zone, value) each frame. zones: quiet / good / loud */
function meter(el, onFrame){
  const bar = el.querySelector(".spk-meter-fill"), lab = el.querySelector(".spk-meter-label");
  const loop = ()=>{ const v = Math.min(1, level()*6); bar.style.width = (v*100)+"%";
    const z = v<0.12 ? "quiet" : v<0.75 ? "good" : "loud"; el.dataset.zone = z;
    lab.textContent = z==="quiet" ? "Speak up a little…" : z==="good" ? "Great audience voice!" : "Wow, big voice! A little softer is fine.";
    onFrame && onFrame(z, v); rafId = requestAnimationFrame(loop); };
  loop();
}

const css = `
.spk{font-size:16px;line-height:1.45}
.spk h3{margin:0 0 6px;font-size:20px}
.spk .spk-ladder{display:grid;gap:8px}
.spk .spk-step{display:flex;align-items:center;gap:10px;padding:10px 12px;border:3px solid #000;border-radius:8px;background:#fff;color:#222;text-align:left;font:inherit;cursor:pointer;box-shadow:0 3px 0 #000}
.spk .spk-step[disabled]{opacity:.5;cursor:not-allowed}
.spk .spk-step .n{width:34px;height:34px;flex:none;border:3px solid #000;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:900;background:#ffe9a8}
.spk .spk-step.done .n{background:#7ed957}
.spk .spk-step b{display:block}
.spk .spk-step small{opacity:.75}
.spk .spk-box{background:#fff;color:#222;border:3px solid #000;border-radius:10px;padding:14px;margin:10px 0}
.spk .spk-script{font-size:20px;line-height:1.7;background:#fffbe8;border:2px dashed #c79a1a;border-radius:8px;padding:12px 14px;margin:8px 0}
.spk .spk-script .pause{color:#c0392b;font-weight:900;padding:0 4px}
.spk .spk-meter{height:26px;border:3px solid #000;border-radius:14px;background:linear-gradient(90deg,#ddd 0 12%,#c8f2bd 12% 75%,#ffd6a8 75%);position:relative;overflow:hidden;margin:8px 0 2px}
.spk .spk-meter-fill{position:absolute;left:0;top:0;bottom:0;background:rgba(40,120,255,.55);width:0;transition:width .06s}
.spk .spk-meter-label{font-weight:800;font-size:14px;min-height:20px}
.spk .spk-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:10px}
.spk .spk-btn{font:inherit;font-weight:900;border:3px solid #000;border-radius:8px;padding:9px 14px;background:#ffcf4a;color:#111;cursor:pointer;box-shadow:0 3px 0 #000}
.spk .spk-btn.alt{background:#eee}
.spk .spk-btn.rec{background:#ff6b6b;color:#fff}
.spk .spk-btn:disabled{opacity:.5;cursor:not-allowed}
.spk .spk-breath{width:150px;height:150px;margin:14px auto;border-radius:50%;background:radial-gradient(#bfe6fb,#4f9fe0);border:4px solid #000;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:20px;color:#08325a;transition:transform 4s ease-in-out}
.spk .spk-checks label{display:flex;gap:8px;align-items:flex-start;padding:5px 0;cursor:pointer}
.spk .spk-checks input{width:20px;height:20px;flex:none;margin-top:2px}
.spk .spk-aud{display:flex;justify-content:center;gap:10px;margin:12px 0;flex-wrap:wrap}
.spk .spk-aud canvas{image-rendering:pixelated;transition:transform .2s}
.spk .spk-aud canvas.look{outline:4px solid #ffcf4a;border-radius:6px}
.spk .spk-aud canvas.cheer{transform:translateY(-10px)}
.spk .spk-stars button{font-size:28px;background:none;border:none;cursor:pointer;filter:grayscale(1);opacity:.5}
.spk .spk-stars button.on{filter:none;opacity:1}
.spk .spk-note{font-size:13px;opacity:.75}
.spk textarea,.spk input[type=text]{width:100%;font:inherit;border:3px solid #000;border-radius:8px;padding:8px;margin:4px 0}
.spk .spk-timer{font-size:28px;font-weight:900;text-align:center}
@media (prefers-reduced-motion:reduce){.spk .spk-breath{transition:none}}
`;

const words = s => s.replace(/\//g," ").trim().split(/\s+/).filter(Boolean).length;
const scriptHTML = s => T.esc(s).replace(/\//g,'<span class="pause" title="pause">/</span>');

/* Speaking.open(opts)
   opts: {mount, content:{...}, state (object to store progress), save(), reward(missionIndex) -> text, audience(i) -> canvas, onBack()} */
function open(o){
  if(!document.getElementById("spk-css")){ const s=document.createElement("style"); s.id="spk-css"; s.textContent=css; document.head.appendChild(s); }
  const S = o.state; S.done = S.done || []; S.talks = S.talks || 0;
  const C = o.content;
  const M = [
    {t:"Calm & ready", d:"Breathing that settles nerves", run:breathe},
    {t:"Warm-up", d:"Tongue twisters to wake up your voice", run:twisters},
    {t:"Audience voice", d:"Find a voice the back row can hear", run:voice},
    {t:"Pace & pauses", d:"Not too fast: let words land", run:pace},
    {t:"Record & reflect", d:"Hear yourself like the audience does", run:recordReflect},
    {t:"Plan a talk", d:"Hook, three points, strong finish", run:plan},
    {t:"Practice crowd", d:"Speak to a friendly virtual audience", run:crowd},
    {t:"Real audience", d:"Present to someone at home", run:real},
  ];
  const root = o.mount;
  function list(){
    stopMic();
    const next = M.findIndex((_,i)=>!S.done.includes(i));
    root.innerHTML = `<div class="spk"><h3>${C.title}</h3><p>${C.intro}</p>
      <div class="spk-ladder">${M.map((m,i)=>{ const locked = i>0 && !S.done.includes(i-1) && !S.done.includes(i);
        return `<button class="spk-step ${S.done.includes(i)?"done":""}" data-i="${i}" ${locked?"disabled":""}><span class="n">${S.done.includes(i)?"✓":i+1}</span><span><b>${m.t}</b><small>${locked?"Unlocks after step "+i:m.d}</small></span></button>`; }).join("")}</div>
      <p class="spk-note">You can repeat any step as often as you like. Each one is short. Microphone is optional, and recordings never leave this laptop: they vanish when you close the page.</p>
      <div class="spk-row"><button class="spk-btn alt" data-back>← Back</button>${next>=0?`<button class="spk-btn" data-go="${next}">Start step ${next+1}</button>`:""}</div></div>`;
    root.querySelectorAll(".spk-step").forEach(b=>b.onclick=()=>M[+b.dataset.i].run(+b.dataset.i));
    const g=root.querySelector("[data-go]"); if(g) g.onclick=()=>M[+g.dataset.go].run(+g.dataset.go);
    root.querySelector("[data-back]").onclick=()=>{ stopMic(); o.onBack&&o.onBack(); };
  }
  function shell(i, body){
    root.innerHTML = `<div class="spk"><h3>Step ${i+1}: ${M[i].t}</h3>${body}<div class="spk-row spk-foot"><button class="spk-btn alt" data-list>← All steps</button></div></div>`;
    root.querySelector("[data-list]").onclick = list;
    return s=>root.querySelector(s);
  }
  function complete(i, msg){
    const first = !S.done.includes(i); if(first) S.done.push(i); if(i>=5) S.talks++;
    o.save && o.save();
    const rewardTxt = o.reward ? o.reward(i, first) : "";
    window.Sound && Sound.sfx(first?"unlock":"right");
    const foot = root.querySelector(".spk-foot");
    const box = document.createElement("div"); box.className="spk-box"; box.style.background="#d9f7d0";
    box.innerHTML = `<b>${msg||"Brilliant. Step complete!"}</b> ${rewardTxt?`<div>${rewardTxt}</div>`:""}`;
    foot.before(box);
    foot.innerHTML = `<button class="spk-btn alt" data-list>← All steps</button>${i<M.length-1?`<button class="spk-btn" data-next>Next step →</button>`:""}`;
    foot.querySelector("[data-list]").onclick = list;
    const n=foot.querySelector("[data-next]"); if(n) n.onclick=()=>M[i+1].run(i+1);
  }
  async function micBlock($, onFrame){
    const wrap = $(".spk-micwrap"); if(!wrap) return false;
    try{ await getMic(); wrap.innerHTML = `<div class="spk-meter"><div class="spk-meter-fill"></div></div><div class="spk-meter-label"></div>`; meter(wrap, onFrame); return true; }
    catch(e){ wrap.innerHTML = `<p class="spk-note">No microphone? No problem: just say it out loud and tap the button when you're done.</p>`; return false; }
  }

  /* 1 */ function breathe(i){
    const $ = shell(i, `<div class="spk-box"><p>${C.breatheIntro}</p><div class="spk-breath" id="spkB">Ready?</div><p style="text-align:center" id="spkBc">Box breathing: in 4, hold 4, out 4, hold 4. Three rounds.</p>
      <div class="spk-row" style="justify-content:center"><button class="spk-btn" id="spkStart">Start breathing</button></div>
      <p class="spk-note">Tip: stand tall, shoulders relaxed, feet flat. Speakers do this backstage too.</p></div>`);
    $("#spkStart").onclick = ()=>{ $("#spkStart").disabled=true; let k=0; const ph=["Breathe in…","Hold…","Breathe out…","Hold…"], b=$("#spkB");
      const step=()=>{ if(!root.contains(b)) return; if(k>=12){ b.textContent="Calm 😌"; b.style.transform="scale(1)"; complete(i,"Nice and calm. You can use this before any talk."); return; }
        const p=k%4; b.textContent=ph[p]; b.style.transform = p===0?"scale(1.35)": p===2?"scale(1)": b.style.transform; $("#spkBc").textContent=`Round ${Math.floor(k/4)+1} of 3`; k++; setTimeout(step,4000); };
      step(); };
  }
  /* 2 */ function twisters(i){
    let k=0; const list=T.shuffle(C.twisters).slice(0,3);
    const $ = shell(i, `<div class="spk-box"><p>Say each one <b>slowly</b> first, then a bit faster. Big mouth movements! Getting tongue-tied is part of the fun.</p>
      <div class="spk-script" id="spkTw"></div><div class="spk-micwrap"></div>
      <div class="spk-row"><button class="spk-btn alt" id="spkHear">🔊 Hear it</button><button class="spk-btn" id="spkNext">I said it! Next</button></div></div>`);
    const show=()=>{ $("#spkTw").textContent = `${k+1}/3:  ${list[k]}`; }; show();
    micBlock($);
    $("#spkHear").onclick=()=>T.speak(list[k]);
    $("#spkNext").onclick=()=>{ k++; window.Sound&&Sound.sfx("pop"); if(k<3) show(); else { stopMic(); $("#spkNext").disabled=true; complete(i,"Voice warmed up! Your mouth is ready to make clear sounds."); } };
  }
  /* 3 */ function voice(i){
    const line=T.pick(C.voiceLines); let goodMs=0, last=performance.now(), done=false;
    const $ = shell(i, `<div class="spk-box"><p>Imagine someone sitting at the back of the room. Read this line so <b>they</b> can hear it, without shouting. Try to keep the blue bar in the <b style="color:#2d8a2d">green zone</b> for 3 seconds.</p>
      <div class="spk-script">${T.esc(line)}</div><div class="spk-micwrap"></div><p id="spkProg" class="spk-note"></p>
      <div class="spk-row"><button class="spk-btn" id="spkDone">I did it</button></div>
      <p class="spk-note">Secret: a clear voice comes from your belly, not your throat. Breathe in low first.</p></div>`);
    micBlock($, (z)=>{ const now=performance.now(); if(z==="good") goodMs += now-last; last=now; const p=$("#spkProg"); if(p) p.textContent=`Green zone: ${(Math.min(goodMs,3000)/1000).toFixed(1)} / 3 seconds`; if(goodMs>=3000 && !done){ done=true; stopMic(); complete(i,"That's your audience voice. Clear and confident!"); } });
    $("#spkDone").onclick=()=>{ if(done) return; done=true; stopMic(); complete(i,"Great. Remember that feeling: that's your audience voice."); };
  }
  /* 4 */ function pace(i){
    const script=T.pick(C.paceScripts); const w=words(script); let t0=0;
    const $ = shell(i, `<div class="spk-box"><p>Read this out loud. At every <span style="color:#c0392b;font-weight:900">/</span> take a small pause and breathe. Tap <b>Start</b> when you begin and <b>Stop</b> when you finish.</p>
      <div class="spk-script">${scriptHTML(script)}</div><div class="spk-timer" id="spkT">0.0 s</div>
      <div class="spk-row"><button class="spk-btn" id="spkGo">▶ Start</button><button class="spk-btn alt" id="spkHear">🔊 Hear an example</button></div><div id="spkRes"></div></div>`);
    let iv=null;
    $("#spkHear").onclick=()=>T.speak(script.replace(/\//g,","));
    $("#spkGo").onclick=()=>{
      if(!t0){ t0=performance.now(); $("#spkGo").textContent="■ Stop"; iv=setInterval(()=>{ $("#spkT").textContent=((performance.now()-t0)/1000).toFixed(1)+" s"; },100); return; }
      clearInterval(iv); const sec=(performance.now()-t0)/1000; t0=0; $("#spkGo").textContent="▶ Try again";
      const wpm=Math.round(w/(sec/60));
      const msg = wpm<90 ? `About ${wpm} words a minute: lovely and clear. You could go a touch quicker, so it flows.` :
                  wpm<=160 ? `About ${wpm} words a minute: a perfect speaking pace! 🎯` :
                  `About ${wpm} words a minute: a bit speedy. Try pausing longer at each / mark. Audiences love a pause.`;
      $("#spkRes").innerHTML = `<div class="spk-box" style="margin-bottom:0">${msg}</div>`;
      if(wpm>=70 && wpm<=175 && !root.querySelector(".spk-foot [data-next]")) complete(i,"You found a clear speaking pace.");
      else if(!root.querySelector(".spk-foot [data-next]")){ const b=document.createElement("button"); b.className="spk-btn alt"; b.textContent="That's fine, mark it done"; b.onclick=()=>{b.remove(); complete(i,"Practice done. Pace gets easier every time.");}; $("#spkRes").appendChild(b); }
    };
  }
  /* 5 */ function recordReflect(i){
    const topic=T.pick(C.introTopics);
    const $ = shell(i, `<div class="spk-box"><p>Record a short intro (about 20 seconds). Then listen back like a friendly audience member. Everyone feels strange hearing their own voice at first. That's normal!</p>
      <div class="spk-script">${T.esc(topic)}</div><div class="spk-micwrap"></div>
      <div class="spk-row"><button class="spk-btn rec" id="spkRec">● Record</button><audio id="spkAud" controls hidden></audio></div>
      <div id="spkRef" hidden><p><b>Tick two things you did well:</b></p><div class="spk-checks">${C.reflectGood.map((g,k)=>`<label><input type="checkbox" data-g="${k}"> ${T.esc(g)}</label>`).join("")}</div>
      <p><b>Pick one thing to try next time:</b></p><div class="spk-checks">${C.reflectTry.map((g,k)=>`<label><input type="radio" name="spkTry" value="${k}"> ${T.esc(g)}</label>`).join("")}</div>
      <div class="spk-row"><button class="spk-btn" id="spkSave">Done</button></div></div>
      <div class="spk-row"><button class="spk-btn alt" id="spkNoMic">I can't record. I'll just say it out loud</button></div></div>`);
    let rec=null, chunks=[];
    micBlock($).then(ok=>{ if(!ok){ $("#spkRec").disabled=true; } });
    $("#spkRec").onclick=()=>{
      if(rec && rec.state==="recording"){ rec.stop(); return; }
      if(!stream || !window.MediaRecorder){ return; }
      chunks=[]; rec=new MediaRecorder(stream); rec.ondataavailable=e=>chunks.push(e.data);
      rec.onstop=()=>{ const url=URL.createObjectURL(new Blob(chunks,{type:rec.mimeType})); const a=$("#spkAud"); a.src=url; a.hidden=false; $("#spkRec").textContent="● Record again"; $("#spkRef").hidden=false; };
      rec.start(); $("#spkRec").textContent="■ Stop recording";
    };
    $("#spkNoMic").onclick=()=>{ $("#spkRef").hidden=false; $("#spkNoMic").remove(); };
    $("#spkSave").onclick=()=>{ const g=root.querySelectorAll("[data-g]:checked").length; if(g<1){ $("#spkSave").textContent="Tick at least one thing you did well 🙂"; return; }
      const t=root.querySelector("[name=spkTry]:checked"); S.goal = t ? C.reflectTry[+t.value] : S.goal; stopMic(); complete(i, `Well reflected!${S.goal?` Your next-time goal: “${S.goal}”`:""}`); };
  }
  /* 6 */ function plan(i){
    const topic=T.pick(C.talkTopics);
    const $ = shell(i, `<div class="spk-box"><p>Great talks have a simple shape. Plan a <b>30-second talk</b> on this topic (or change it to anything you like):</p>
      <input type="text" id="spkTopic" value="${T.esc(topic)}">
      <p><b>1. Hook</b>: a question, surprising fact or "Imagine…"</p><input type="text" id="spkH" placeholder="${T.esc(C.hookExample)}">
      <p><b>2. Three points</b> (a few words each)</p><input type="text" id="spkP1" placeholder="First…"><input type="text" id="spkP2" placeholder="Second…"><input type="text" id="spkP3" placeholder="Finally…">
      <p><b>3. Strong finish</b>: sum up or leave them with a thought</p><input type="text" id="spkF" placeholder="So next time you…">
      <div class="spk-row"><button class="spk-btn" id="spkSave">Save my talk plan</button></div>
      <p class="spk-note">Keep it to keywords, not full sentences. Speakers glance at notes; they don't read them.</p></div>`);
    $("#spkSave").onclick=()=>{ const v=id=>$(id).value.trim(); if(!v("#spkH")||!v("#spkP1")){ $("#spkSave").textContent="Add at least a hook and one point"; return; }
      S.plan={topic:v("#spkTopic"), hook:v("#spkH"), p:[v("#spkP1"),v("#spkP2"),v("#spkP3")].filter(Boolean), fin:v("#spkF")}; complete(i,"Talk planned! Next you'll give it to a practice crowd."); };
  }
  /* 7 */ function crowd(i){
    const p=S.plan || {topic:T.pick(C.talkTopics), hook:C.hookExample, p:["…","…","…"], fin:"…"};
    const $ = shell(i, `<div class="spk-box"><p>Give your talk to this friendly crowd. Look at the person with the <b>gold outline</b>: it moves around like real eye contact. Keep your voice in the green and they'll cheer!</p>
      <div class="spk-aud" id="spkAud"></div><div class="spk-micwrap"></div>
      <div class="spk-script" style="font-size:16px"><b>${T.esc(p.topic)}</b><br>🎣 ${T.esc(p.hook)}<br>${p.p.map((x,k)=>`${k+1}. ${T.esc(x)}`).join("<br>")}<br>🏁 ${T.esc(p.fin||"")}</div>
      <div class="spk-timer" id="spkT">0 s</div>
      <div class="spk-row"><button class="spk-btn" id="spkGo">▶ Start my talk</button></div></div>`);
    const aud=$("#spkAud"); const people=[0,1,2,3,4].map(k=>{ const c=o.audience(k); aud.appendChild(c); return c; });
    let t0=0, iv=null, look=0, goodT=0;
    micBlock($, (z)=>{ if(!t0) return; if(z==="good"){ goodT++; if(goodT%25===0){ const c=T.pick(people); c.classList.add("cheer"); setTimeout(()=>c.classList.remove("cheer"),300); } } });
    $("#spkGo").onclick=()=>{
      if(!t0){ t0=performance.now(); $("#spkGo").textContent="■ Finish"; iv=setInterval(()=>{ const s=Math.round((performance.now()-t0)/1000); $("#spkT").textContent=s+" s"; if(s%3===0){ people.forEach(c=>c.classList.remove("look")); look=(look+1+Math.floor(Math.random()*3))%5; people[look].classList.add("look"); } },1000); people[0].classList.add("look"); return; }
      clearInterval(iv); const s=Math.round((performance.now()-t0)/1000); stopMic();
      people.forEach((c,k)=>setTimeout(()=>{ c.classList.add("cheer"); window.Sound&&Sound.sfx("pop"); },k*120));
      complete(i, s>=15 ? `${s} seconds of talking to a crowd. The crowd loved it! 👏` : `Short and sweet (${s} s)! Next time try to stretch it to about 30 seconds.`);
    };
  }
  /* 8 */ function real(i){
    const $ = shell(i, `<div class="spk-box"><p>The big one, and you're ready! Ask someone at home (a parent, sibling, even a pet counts the first time 🐶) to listen to your talk. Afterwards, hand them the laptop to give you stars.</p>
      <div class="spk-checks"><label><input type="checkbox"> I did my calm breathing first</label><label><input type="checkbox"> I stood up tall</label><label><input type="checkbox"> I gave my talk!</label></div>
      <div id="spkStars" class="spk-box" style="background:#fffbe8"><p><b>For the listener:</b> give a star for each one you noticed.</p>
      ${["Easy to hear","Clear words, good pace","Looked at the audience","Interesting talk"].map((c,k)=>`<div class="spk-stars" data-k="${k}">${c}: <button aria-label="star">⭐</button></div>`).join("")}
      <p class="spk-note">Listener: please say one thing they did really well, out loud. That matters more than stars!</p></div>
      <div class="spk-row"><button class="spk-btn" id="spkSave">Finish</button></div></div>`);
    root.querySelectorAll(".spk-stars button").forEach(b=>b.onclick=()=>{ b.classList.toggle("on"); window.Sound&&Sound.sfx("coin"); });
    $("#spkSave").onclick=()=>{ const stars=root.querySelectorAll(".spk-stars button.on").length; S.realTalks=(S.realTalks||0)+1; S.lastStars=stars; complete(i, `You spoke to a real audience: that takes courage! ${stars?`${stars} star${stars>1?"s":""} from your listener.`:""} Keep doing a talk every week and it gets easier each time.`); };
  }
  list();
  return {close: stopMic};
}
window.Speaking = {open, stopMic};
})();
