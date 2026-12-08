/* Chiptune sound effects and a gentle music loop, made live with Web Audio.
   No sound files needed. Sound.sfx("coin") etc. Settings saved per game. */
(function(){
let ctx = null, master = null, musicGain = null, musicTimer = null;
const KEY = "tutor.sound";
const st = Object.assign({sfx:true, music:true, vol:0.6}, JSON.parse(localStorage.getItem(KEY)||"{}"));
const saveSt = ()=> localStorage.setItem(KEY, JSON.stringify(st));

function init(){
  if(ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext; if(!AC) return null;
  ctx = new AC(); master = ctx.createGain(); master.gain.value = st.vol; master.connect(ctx.destination);
  musicGain = ctx.createGain(); musicGain.gain.value = 0.18; musicGain.connect(master);
  return ctx;
}
function tone(freq, dur, {type="square", vol=0.25, when=0, slide=0, dest}={}){
  const c = init(); if(!c) return;
  const t = c.currentTime + when;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if(slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq*slide), t+dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t+0.01); g.gain.exponentialRampToValueAtTime(0.0001, t+dur);
  o.connect(g); g.connect(dest||master); o.start(t); o.stop(t+dur+0.02);
}
function noise(dur, {vol=0.2, when=0, hp=800}={}){
  const c = init(); if(!c) return;
  const t = c.currentTime + when; const len = Math.floor(c.sampleRate*dur);
  const buf = c.createBuffer(1, len, c.sampleRate); const d = buf.getChannelData(0);
  for(let i=0;i<len;i++) d[i] = (Math.random()*2-1) * (1 - i/len);
  const s = c.createBufferSource(); s.buffer = buf; const f = c.createBiquadFilter(); f.type="highpass"; f.frequency.value=hp;
  const g = c.createGain(); g.gain.value = vol; s.connect(f); f.connect(g); g.connect(master); s.start(t);
}
const N = n => 440*Math.pow(2,(n-69)/12); // MIDI note → Hz

const SFX = {
  tap:   ()=> tone(660, .05, {vol:.12}),
  dig:   ()=> { noise(.09,{vol:.25, hp:400}); tone(140,.08,{type:"triangle",vol:.3,slide:.6}); },
  break: ()=> { noise(.25,{vol:.35, hp:300}); tone(220,.18,{type:"square",vol:.15,slide:.4}); },
  coin:  ()=> { tone(N(83),.07,{vol:.18}); tone(N(88),.18,{vol:.18,when:.07}); },
  gem:   ()=> [76,79,83,88].forEach((n,i)=>tone(N(n),.12,{type:"triangle",vol:.22,when:i*.06})),
  right: ()=> [72,76,79].forEach((n,i)=>tone(N(n),.12,{vol:.16,when:i*.07})),
  notyet:()=> { tone(N(67),.12,{type:"triangle",vol:.18}); tone(N(64),.18,{type:"triangle",vol:.16,when:.1}); },
  jump:  ()=> tone(300,.18,{type:"square",vol:.14,slide:2.2}),
  land:  ()=> noise(.06,{vol:.18,hp:200}),
  gate:  ()=> { tone(N(60),.1,{type:"sawtooth",vol:.1}); tone(N(67),.1,{type:"sawtooth",vol:.1,when:.08}); tone(N(72),.25,{type:"sawtooth",vol:.1,when:.16}); },
  build: ()=> [0,1,2].forEach(i=>{ noise(.05,{vol:.2,hp:500,when:i*.12}); tone(180+i*40,.06,{type:"triangle",vol:.25,when:i*.12}); }),
  unlock:()=> [72,76,79,84,88,91].forEach((n,i)=>tone(N(n),.16,{type:"square",vol:.13,when:i*.08})),
  fanfare:()=> { [[72,0],[72,.12],[72,.24],[76,.36],[79,.6],[76,.78],[79,.9],[84,1.1]].forEach(([n,w])=>tone(N(n),.2,{vol:.15,when:w})); },
  pop:   ()=> tone(520,.08,{type:"sine",vol:.25,slide:1.8}),
  whoosh:()=> noise(.3,{vol:.12,hp:1500}),
  hatch: ()=> { noise(.15,{vol:.25,hp:600}); [79,84,88].forEach((n,i)=>tone(N(n),.15,{type:"triangle",vol:.2,when:.15+i*.08})); },
  munch: ()=> [0,.12,.24].forEach(w=>noise(.06,{vol:.2,hp:900,when:w})),
};

/* Two original looping tunes (simple chiptune, 8 bars). */
const TUNES = {
  calm: {bpm:96, lead:[64,0,67,69, 67,0,64,62, 60,0,62,64, 62,0,0,0, 64,0,67,69, 71,0,69,67, 64,0,62,60, 62,0,0,0], bass:[48,48,55,55, 45,45,52,52, 41,41,48,48, 43,43,50,50]},
  bouncy: {bpm:122, lead:[72,74,76,79, 76,74,72,0, 69,72,74,76, 74,0,0,0, 72,74,76,79, 81,79,76,74, 72,76,74,71, 72,0,0,0], bass:[48,55,48,55, 45,52,45,52, 41,48,41,48, 43,50,43,50]},
};
let curTune = "calm";
function startMusic(name){
  curTune = name || curTune; stopMusic();
  if(!st.music) return; const c = init(); if(!c) return;
  const tune = TUNES[curTune]; const step = 60/tune.bpm/2; let i = 0;
  const tick = ()=>{
    const n = tune.lead[i % tune.lead.length]; if(n) tone(N(n), step*0.9, {type:"square", vol:.5, dest:musicGain});
    if(i%2===0){ const b = tune.bass[(i/2) % tune.bass.length]; tone(N(b), step*1.8, {type:"triangle", vol:.7, dest:musicGain}); }
    i++;
  };
  tick(); musicTimer = setInterval(tick, step*1000);
}
function stopMusic(){ if(musicTimer){ clearInterval(musicTimer); musicTimer=null; } }
document.addEventListener("visibilitychange", ()=>{ if(document.hidden) stopMusic(); else if(st.music && ctx) startMusic(); });

window.Sound = {
  sfx: name => { if(!st.sfx) return; try{ const c=init(); if(c && c.state==="suspended") c.resume(); SFX[name] && SFX[name](); }catch(e){} },
  music: name => { try{ const c=init(); if(c && c.state==="suspended") c.resume(); startMusic(name); }catch(e){} },
  stop: stopMusic,
  get settings(){ return st; },
  toggle(which){ st[which] = !st[which]; saveSt(); if(which==="music"){ st.music ? startMusic() : stopMusic(); } return st[which]; },
  unlock(){ const c=init(); if(c && c.state==="suspended") c.resume(); },
};
})();
