/* Crystal Quarry — Year 7. Original block-mining world.
   Answer questions to mine blocks, craft structures, build a base,
   discover secret crystal biomes (Year 8 preview), write in the journal,
   practise speaking, and take the optional weekly Night Raid test. */
(function(){
const T = Tutor, P = Pixel, SND = Sound;
const SKILLS = [...window.SKILLS7_MATHS, ...window.SKILLS7_WORDS];
T.SKILLS7 = SKILLS;
const KEY = "crystalQuarry.v2";

/* ------------------------------ world data ------------------------------ */
const ZONES = [
  {id:"forest",  name:"Number Forest",       res:"num",   tex:"num",  sky:["#7ec8f0","#c9ecff"], ground:"grass", blurb:"Integers, fractions, percentages, ratios"},
  {id:"mines",   name:"Algebra Mines",       res:"num",   tex:"num",  sky:["#3a3550","#6b5f86"], ground:"stone", blurb:"Patterns and equations"},
  {id:"desert",  name:"Geometry Desert",     res:"num",   tex:"num",  sky:["#ffb86b","#ffe2a8"], ground:"sand",  blurb:"Angles, area, volume, coordinates"},
  {id:"peaks",   name:"Chance & Data Peaks", res:"num",   tex:"num",  sky:["#9fc9ff","#e8f3ff"], ground:"snow",  blurb:"Probability and statistics"},
  {id:"cave",    name:"Grammar Cave",        res:"word",  tex:"word", sky:["#1d2340","#3b4a7a"], ground:"stone", blurb:"Punctuation, grammar, vocabulary, spelling"},
  {id:"ruins",   name:"Reading Ruins",       res:"word",  tex:"word", sky:["#8fd3a8","#e4f7df"], ground:"grass", blurb:"Inference, finding information, author's purpose"},
  {id:"lab",     name:"Science Lab",         res:"sci",   tex:"sci",  sky:["#a7e8d8","#effff9"], ground:"grass", blurb:"Mixtures, space, forces, living things, fair tests"},
  {id:"circuits",name:"Circuit Caves",       res:"spark", tex:"spark",sky:["#20242e","#3f4658"], ground:"stone", blurb:"Binary, logic, algorithms, thinking skills"},
];
const RES = {num:{name:"Number ore",tex:"num"}, word:{name:"Rune stone",tex:"word"}, sci:{name:"Specimen",tex:"sci"}, spark:{name:"Spark",tex:"spark"}, cry:{name:"Crystal",tex:"cry"}, moon:{name:"Moonstone",tex:"moon"}};
const SUBJ_CLASS = {num:"num", word:"word", sci:"sci", spark:"spark"};

const BUILDS = [
  {id:"camp",   name:"Campfire",        cost:{num:1,word:1},                         rows:[".F.","LLL"], legend:{F:"fire",L:"log"}},
  {id:"garden", name:"Flower garden",   cost:{sci:2,word:1},                         rows:["F.F.F","GGGGG"], legend:{F:"flower",G:"grass"}},
  {id:"cabin",  name:"Cosy cabin",      cost:{num:3,word:2,sci:1},                   rows:[".RRR.","RRRRR","PGPGP","PPLPP"], legend:{R:"red",P:"planks",G:"glass",L:"log"}},
  {id:"tree",   name:"Treehouse",       cost:{sci:3,num:2},                          rows:[".lll.","lllll",".PGP.","..T..","..T.."], legend:{l:"leaves",P:"planks",G:"glass",T:"log"}},
  {id:"bridge", name:"River bridge",    cost:{num:4,word:2},                         rows:["L...L","PPPPP","W~W~W"], legend:{L:"log",P:"planks",W:"water","~":"water"}},
  {id:"library",name:"Rune library",    cost:{word:5,num:2},                         rows:["BBBBB","BwBwB","BwBwB","BBLBB"], legend:{B:"brick",w:"word",L:"log"}},
  {id:"lab",    name:"Science lab",     cost:{sci:4,num:3},                          rows:["..S..","MMMMM","MGMGM","MMLMM"], legend:{S:"sci",M:"metal",G:"glass",L:"log"}},
  {id:"mill",   name:"Windmill",        cost:{spark:3,num:3,word:1},                 rows:["W...W",".W.W.","..P..",".WPW.","W.P.W","..P..",".PPP."], legend:{W:"wool",P:"planks"}},
  {id:"light",  name:"Lighthouse",      cost:{spark:3,num:4,word:3},                 rows:["..A..",".RRR.","..W..","..R..","..W..","..R..",".WWW."], legend:{A:"lamp",R:"red",W:"wool"}},
  {id:"robot",  name:"Helper robot",    cost:{cry:2,spark:4},                        rows:[".MM.",".ss.","MMMM",".MM.",".M.M"], legend:{M:"metal",s:"spark"}, expert:true},
  {id:"obs",    name:"Observatory",     cost:{cry:3,num:3,sci:2},                    rows:[".GGG.","GCCCG","SSSSS","SLSLS"], legend:{G:"glass",C:"cry",S:"stone",L:"log"}, expert:true},
  {id:"beacon", name:"Night beacon",    cost:{moon:1,spark:2,num:2},                 rows:["..A..",".mMm.","MMMMM"], legend:{A:"lamp",m:"moon",M:"metal"}, raid:true},
  {id:"castle", name:"Crystal castle",  cost:{cry:6,num:6,word:5,sci:4,spark:3},     rows:["C.C.C","CCCCC","CGCGC","CCLCC","CCLCC"], legend:{C:"cry",G:"glass",L:"log"}, expert:true},
];

/* cosmetics unlocked by explorer level */
const LOOKS = {
  skin:  ["#f5d0b0","#e8b58e","#c98e62","#8d5a3b","#5c3a24"],
  hair:  [["#2b1d14",1],["#6b3e1e",1],["#d9a441",1],["#b5442c",1],["#111",1],["#9b59d0",4],["#3ec1c9",6],["#ff7eb6",9]],
  style: [["Short",1],["Long",1],["Ponytail",2]],
  shirt: [["#3d8be0",1],["#45b35a",1],["#e05a5a",1],["#f2b01e",2],["#8e5ad6",3],["#222",5],["#ffffff",7],["#00c2a8",10]],
  pants: [["#3b4a7a",1],["#5a3d2b",1],["#2d2d2d",1],["#6b7d3a",3]],
  hat:   [["None",1],["Headband",1],["Explorer hat",3],["Goggles",5],["Miner's lamp",7],["Crystal crown",12]],
};
const PICKS = [["Wooden pick",1,"#9b6b3a"],["Stone pick",3,"#8b8b8b"],["Iron pick",5,"#d8dde3"],["Gold pick",8,"#ffcf4a"],["Crystal pick",12,"#c88cff"]];
const xpFor = lvl => 60 + lvl*40; // XP needed to go from lvl to lvl+1

/* ------------------------------ state ------------------------------ */
let S = T.load(KEY, {
  me:null, xp:0, lvl:1, res:{num:0,word:0,sci:0,spark:0,cry:0,moon:0}, built:[], zones:{}, expertOpen:[],
  quest:{date:null, step:0}, raids:[], journal:[], speak:{}, answeredToday:{d:null,n:0}, seenIntro:false,
});
const save = ()=> T.save(KEY, S);
const zs = id => S.zones[id] || (S.zones[id] = {layer:1, mined:[]});
const pickTier = ()=> PICKS.filter(p=>p[1]<=S.lvl).pop();

/* ------------------------------ helpers ------------------------------ */
const $ = s => document.querySelector(s);
const app = $("#app");
const icon = (k, sz=22) => `<img src="${P.tex(RES[k].tex,3,2)}" width="${sz}" height="${sz}" alt="${RES[k].name}">`;
let toastT; function toast(t, ms=3000){ const el=$("#toast"); el.innerHTML=t; el.classList.add("show"); clearTimeout(toastT); toastT=setTimeout(()=>el.classList.remove("show"), ms); }
function sheet(html){ $("#sheet").innerHTML = html; $("#veil").classList.add("show"); return $("#sheet"); }
function closeSheet(){ $("#veil").classList.remove("show"); $("#sheet").innerHTML=""; }
$("#veil").addEventListener("click", e=>{ if(e.target.id==="veil" && !document.querySelector("#sheet .qcard")) closeSheet(); });
document.addEventListener("keydown", e=>{ if(e.key==="Escape" && $("#veil").classList.contains("show") && !document.querySelector("#sheet .qcard")) closeSheet(); });
const zoneSkills = (zid, stretch) => SKILLS.filter(s=>s.zone===zid && !!s.stretch===!!stretch);
const weekKey = () => { const d=new Date(); const dow=(d.getDay()+6)%7; d.setDate(d.getDate()-dow); return d.toLocaleDateString("en-CA"); };

/* ------------------------------ the explorer sprite ------------------------------ */
function drawHero(me, scale=4, opts={}){
  me = me || {skin:0,hair:0,style:0,shirt:0,pants:0,hat:0};
  const W=14, H=20; const [c,x]=P.canvas(W*scale,H*scale);
  const px=(i,j,col,w=1,h=1)=>{ x.fillStyle=col; x.fillRect(i*scale,j*scale,w*scale,h*scale); };
  const skin=LOOKS.skin[me.skin]||LOOKS.skin[0], hair=(LOOKS.hair[me.hair]||LOOKS.hair[0])[0], shirt=(LOOKS.shirt[me.shirt]||LOOKS.shirt[0])[0], pants=(LOOKS.pants[me.pants]||LOOKS.pants[0])[0];
  const dark = col => P.shade(col,.75);
  const ox=2, oy=2; // head at x 2..9
  // hair back (long / ponytail)
  if(me.style===1){ px(ox+0,oy+2,hair,1,6); px(ox+7,oy+2,hair,1,6); }
  if(me.style===2){ px(ox+8,oy+2,hair,2,1); px(ox+9,oy+3,hair,1,4); }
  // head
  px(ox+0,oy+1,skin,8,6); px(ox+1,oy+0,hair,6,1); px(ox+0,oy+1,hair,8,1); px(ox+0,oy+2,hair,1,1); px(ox+7,oy+2,hair,1,1);
  // eyes & mouth
  px(ox+1,oy+3,"#fff",2,1); px(ox+5,oy+3,"#fff",2,1); px(ox+2,oy+3,"#2b4a9b"); px(ox+5,oy+3,"#2b4a9b");
  px(ox+3,oy+5,P.shade(skin,.7),2,1);
  // body
  px(ox+0,oy+7,shirt,8,5); px(ox+0,oy+11,dark(shirt),8,1);
  px(ox-1,oy+7,shirt,1,3); px(ox+8,oy+7,shirt,1,3); px(ox-1,oy+10,skin,1,2); px(ox+8,oy+10,skin,1,2);
  px(ox+3,oy+8,"rgba(255,255,255,.35)",2,1);
  // legs
  px(ox+1,oy+12,pants,3,4); px(ox+4,oy+12,pants,3,4); px(ox+4,oy+12,dark(pants),0.5,4);
  px(ox+1,oy+16,"#3a2618",3,2); px(ox+4,oy+16,"#3a2618",3,2);
  // hat / accessory
  const hat=(LOOKS.hat[me.hat]||LOOKS.hat[0])[0];
  if(hat==="Headband"){ px(ox+0,oy+1,"#e74c3c",8,1); }
  if(hat==="Explorer hat"){ px(ox-1,oy+0,"#8a6a3a",10,1); px(ox+1,oy-2,"#a7834a",6,2); px(ox+1,oy-1,"#5a3d1e",6,0.5); }
  if(hat==="Goggles"){ px(ox+0,oy+2,"#333",8,1); px(ox+1,oy+2,"#7fe0ff",2,1); px(ox+5,oy+2,"#7fe0ff",2,1); }
  if(hat==="Miner's lamp"){ px(ox+0,oy+0,"#f2b01e",8,1); px(ox+3,oy-1,"#fff6a8",2,1); }
  if(hat==="Crystal crown"){ px(ox+1,oy-1,"#c88cff",6,1); px(ox+1,oy-2,"#c88cff",1,1); px(ox+4,oy-2,"#fff",1,1); px(ox+6,oy-2,"#c88cff",1,1); }
  // pickaxe in right hand
  if(opts.pick!==false){ const pc=pickTier()[2]; px(ox+9,oy+6,"#6b4423",1,6); px(ox+8,oy+5,pc,4,1); px(ox+7,oy+6,pc,1,1); px(ox+11,oy+6,pc,1,1); }
  return c;
}
function villager(k){
  const r = P.rng(k*97+5); const me={skin:Math.floor(r()*5), hair:Math.floor(r()*5), style:Math.floor(r()*3), shirt:Math.floor(r()*8), pants:Math.floor(r()*4), hat:Math.floor(r()*3)};
  const c=drawHero(me,3,{pick:false}); return c;
}

/* ------------------------------ zone scenery ------------------------------ */
function drawScene(cv, z, w, h){
  const x=cv.getContext("2d"); cv.width=w; cv.height=h; x.imageSmoothingEnabled=false;
  const g=x.createLinearGradient(0,0,0,h); g.addColorStop(0,z.sky[0]); g.addColorStop(1,z.sky[1]); x.fillStyle=g; x.fillRect(0,0,w,h);
  const r=P.rng(z.id.length*13+7); const B=12;
  const blockImg = kind => { const im=new Image(); im.src=P.tex(kind, Math.floor(r()*50), 1); return im; };
  // background features
  const feat = {
    forest:()=>{ for(let i=0;i<w;i+=70){ const th=3+Math.floor(r()*3); tree(x,i+r()*30,h-B,th,B); } },
    mines:()=>{ x.fillStyle="#2a2538"; for(let i=0;i<w;i+=40){ x.fillRect(i,0,20,10+r()*30);} lantern(x,w*.3,30); lantern(x,w*.75,24); },
    desert:()=>{ sun(x,w-60,30); for(let i=20;i<w;i+=110){ cactus(x,i+r()*40,h-B,B);} x.fillStyle="#e7b56a"; x.beginPath(); x.moveTo(0,h-B); x.lineTo(w*.3,h-60); x.lineTo(w*.55,h-B); x.fill(); },
    peaks:()=>{ x.fillStyle="#b9cbe0"; for(let i=-40;i<w;i+=160){ x.beginPath(); x.moveTo(i,h-B); x.lineTo(i+80,h-90-r()*20); x.lineTo(i+160,h-B); x.fill(); x.fillStyle="#fff"; x.beginPath(); x.moveTo(i+60,h-75); x.lineTo(i+80,h-95); x.lineTo(i+100,h-75); x.fill(); x.fillStyle="#b9cbe0"; } },
    cave:()=>{ x.fillStyle="#141830"; for(let i=0;i<w;i+=30){ x.beginPath(); x.moveTo(i,0); x.lineTo(i+15,15+r()*30); x.lineTo(i+30,0); x.fill(); } for(let k=0;k<25;k++){ x.fillStyle=r()<.5?"#8fb3ff":"#fff"; x.fillRect(r()*w, r()*h*.7, 2, 2);} },
    ruins:()=>{ for(let i=30;i<w;i+=120){ const hh=2+Math.floor(r()*4); for(let j=0;j<hh;j++) block(x,"mossbrick",i,h-B*(j+2),B); block(x,"mossbrick",i+B,h-B*2,B);} },
    lab:()=>{ sun(x,60,28); for(let i=40;i<w;i+=140){ flask(x,i+r()*40,h-B); } },
    circuits:()=>{ x.strokeStyle="#ffd23f"; x.lineWidth=2; x.globalAlpha=.5; for(let k=0;k<6;k++){ x.beginPath(); let px=0, py=10+r()*(h-40); x.moveTo(px,py); while(px<w){ px+=30+r()*40; x.lineTo(px,py); py+= (r()<.5?-1:1)*12; x.lineTo(px,py);} x.stroke(); } x.globalAlpha=1; },
  };
  (feat[z.id]||(()=>{}))();
  for(let i=0;i<w;i+=B) block(x, z.ground, i, h-B, B);
}
const texCache = {};
function block(x, kind, px, py, B){ x.drawImage(P.texCanvas(kind, (kind.length*7)%40+1), px, py, B, B); }
function tree(x, px, base, th, B){ for(let j=0;j<th;j++) block(x,"log",px,base-B*(j+1),B); for(let i=-2;i<=2;i++) for(let j=0;j<2;j++) block(x,"leaves",px+i*B,base-B*(th+1+j),B); block(x,"leaves",px-B,base-B*(th+3),B); block(x,"leaves",px,base-B*(th+3),B); block(x,"leaves",px+B,base-B*(th+3),B); }
function cactus(x, px, base, B){ x.fillStyle="#3f9a35"; x.fillRect(px,base-B*3,B,B*3); x.fillRect(px-B*.8,base-B*2,B*.8,B*.5); x.fillRect(px-B*.8,base-B*2.6,B*.4,B*.6); x.fillRect(px+B,base-B*2.2,B*.8,B*.5); x.fillRect(px+B*1.4,base-B*2.8,B*.4,B*.6); }
function sun(x, px, py){ x.fillStyle="#ffe36b"; x.fillRect(px-16,py-16,32,32); x.fillStyle="rgba(255,227,107,.35)"; x.fillRect(px-22,py-22,44,44); }
function lantern(x, px, py){ x.fillStyle="#333"; x.fillRect(px,0,2,py); x.fillStyle="#ffcf4a"; x.fillRect(px-5,py,12,12); x.fillStyle="rgba(255,207,74,.25)"; x.fillRect(px-15,py-10,32,32); }
function flask(x, px, base){ x.fillStyle="#d8f5ff"; x.fillRect(px,base-30,10,14); x.fillRect(px-8,base-16,26,16); x.fillStyle="#6fd24a"; x.fillRect(px-6,base-10,22,10); x.fillStyle="#fff"; x.fillRect(px-4,base-14,3,3); }

/* ------------------------------ progress, XP, rewards ------------------------------ */
function gainXP(n){
  S.xp += n; let up=false;
  while(S.xp >= xpFor(S.lvl)){ S.xp -= xpFor(S.lvl); S.lvl++; up=true; }
  if(up){ SND.sfx("fanfare"); const d=document.createElement("div"); d.className="levelup"; d.innerHTML=`<div>LEVEL ${S.lvl}!</div>`; document.body.appendChild(d); setTimeout(()=>d.remove(),2300);
    const unlocks=[]; for(const k of ["hair","style","shirt","pants","hat"]) LOOKS[k].forEach(o=>{ if(o[1]===S.lvl) unlocks.push(k==="hat"?o[0]:k==="style"?o[0]+" hair":"a new "+k+" colour"); });
    PICKS.forEach(p=>{ if(p[1]===S.lvl) unlocks.push(p[0]); });
    if(unlocks.length) setTimeout(()=>toast(`🎁 Unlocked: ${unlocks.join(", ")}! Change your look from the menu.`,4500),1600);
  }
}
function countAnswer(){
  const d=T.today(); if(S.answeredToday.d!==d) S.answeredToday={d, n:0};
  S.answeredToday.n++; if(S.answeredToday.n>=5) T.markDay(S);
}
function flyTo(fromEl, kind, n){
  const tgt = document.querySelector(`.hud [data-res="${kind}"]`); if(!fromEl||!tgt) return;
  const a=fromEl.getBoundingClientRect(), b=tgt.getBoundingClientRect();
  for(let i=0;i<Math.min(n,4);i++){ const im=document.createElement("img"); im.className="fly"; im.src=P.tex(RES[kind].tex,3,2); im.style.left=(a.left+a.width/2-14)+"px"; im.style.top=(a.top+a.height/2-14)+"px"; document.body.appendChild(im);
    setTimeout(()=>{ im.style.left=(b.left+4)+"px"; im.style.top=(b.top+2)+"px"; im.style.transform="scale(.6)"; }, 30+i*90);
    setTimeout(()=>{ im.remove(); SND.sfx("coin"); const chip=tgt; chip.animate([{transform:"scale(1.25)"},{transform:"scale(1)"}],{duration:200}); }, 760+i*90); }
}
function burst(el, kind){
  if(!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const r=el.getBoundingClientRect(); const src=P.tex(kind, 9, 1);
  for(let i=0;i<16;i++){ const b=document.createElement("div"); b.className="bit"; b.style.backgroundImage=`url(${src})`; b.style.backgroundPosition=`${Math.random()*100}% ${Math.random()*100}%`; b.style.backgroundSize="400%";
    b.style.left=(r.left+r.width/2)+"px"; b.style.top=(r.top+r.height/2)+"px"; $("#fx").appendChild(b);
    const ang=Math.random()*Math.PI*2, dist=30+Math.random()*70;
    b.animate([{transform:"translate(0,0) rotate(0)",opacity:1},{transform:`translate(${Math.cos(ang)*dist}px,${Math.sin(ang)*dist+60}px) rotate(${Math.random()*360}deg)`,opacity:0}],{duration:700+Math.random()*300,easing:"cubic-bezier(.2,.7,.3,1)"}).onfinish=()=>b.remove(); }
}
function zoneStats(zid){
  const ids = SKILLS.filter(s=>s.zone===zid && !s.stretch).map(s=>s.id);
  const log = S.log.filter(l=>ids.includes(l.skill)).slice(-10);
  const acc = log.length ? log.reduce((a,l)=>a+(l.first?1:(l.tries<=2&&l.hints<=1?.5:0)),0)/log.length : 0;
  const mastery = ids.reduce((a,id)=>a+T.mastery(S,id),0)/ids.length;
  return {n:log.length, acc, mastery};
}
function checkExpert(zid){
  if(S.expertOpen.includes(zid)) return false;
  const st=zoneStats(zid); if(st.n>=8 && st.acc>=0.75){ S.expertOpen.push(zid); save(); return true; } return false;
}
/* reward for one answered question; returns {gain, xp} */
function rewardFor(q, r){
  const z = ZONES.find(z=>z.id===q.zone); const base = z.res; const gain={};
  if(q.stretch || q.expert){ gain.cry = 1; gain[base]=(gain[base]||0)+1; }
  else gain[base] = r.first ? 2 : 1;
  let xp = 10 + (r.first?6:0) + ((q.stretch||q.expert)?8:0) + (q.level||1)*2;
  return {gain, xp};
}
const gainText = g => Object.entries(g).map(([k,v])=>`+${v} ${icon(k,16)}`).join(" ");
function applyReward(rw, el){ for(const [k,v] of Object.entries(rw.gain)){ S.res[k]=(S.res[k]||0)+v; flyTo(el,k,v); } gainXP(rw.xp); }

/* Ask a question in the sheet. Resolves with result. */
function askQuestion(q, {head, kind, progress, test, doneLabel}={}){
  return new Promise(res=>{
    window.__curQ = q;
    const sh = sheet(`${progress||""}<div id="qmount"></div>`);
    const mount = sh.querySelector("#qmount");
    T.ask(q, {mount, head, kindClass:kind, state:S, test, doneLabel,
      rewardText: (first)=> gainText(rewardFor(q,{first}).gain),
      onDone: r=>{ res(r); }, onClose: ()=>{ closeSheet(); res(null); }});
    // sound hooks
    mount.addEventListener("click", e=>{ const b=e.target.closest(".qopt,.qcheck"); if(!b) return; setTimeout(()=>{ const m=mount.querySelector(".qmsg"); if(!m) return; if(m.classList.contains("yes")) SND.sfx("right"); else if(m.classList.contains("notyet")) SND.sfx("notyet"); },10); });
    mount.addEventListener("keydown", e=>{ if(e.key==="Enter" && e.target.classList.contains("qin")) setTimeout(()=>{ const m=mount.querySelector(".qmsg"); if(m&&m.classList.contains("yes")) SND.sfx("right"); else if(m&&m.classList.contains("notyet")) SND.sfx("notyet"); },10); });
  });
}

/* ------------------------------ HUD ------------------------------ */
function hud(back){
  const need=xpFor(S.lvl);
  return `<div class="hud">
    ${back?`<button class="btn ghost small" data-nav="${back}">← ${back==="hub"?"World map":"Back"}</button>`:""}
    <div class="me"><span id="hudHero"></span><div class="lvl">${T.esc(S.me&&S.me.name||"Explorer")} · Level ${S.lvl}<div class="bar"><i style="width:${Math.round(S.xp/need*100)}%"></i></div></div></div>
    ${Object.keys(RES).map(k=>`<span class="chip" data-res="${k}" title="${RES[k].name}">${icon(k)}${S.res[k]||0}</span>`).join("")}
    <span class="ring" title="Weekly goal: 3 days">${T.ring(T.weekCount(S),3,"#ffcf4a")}<span>Week<br>${Math.min(T.weekCount(S),7)}/3 days</span></span>
    <button class="iconbtn" data-menu title="Menu" aria-label="Menu">☰</button>
  </div>`;
}
function wireHud(){
  const h=$("#hudHero"); if(h){ h.appendChild(drawHero(S.me,2)); }
  document.querySelectorAll("[data-nav]").forEach(b=>b.onclick=()=>{ SND.sfx("tap"); go(b.dataset.nav); });
  const m=document.querySelector("[data-menu]"); if(m) m.onclick=menu;
}

/* ------------------------------ screens ------------------------------ */
let screen="title", screenArg=null;
function go(name, arg){ screen=name; screenArg=arg; Speaking.stopMic(); window.scrollTo(0,0); render(); }
function render(){ ({title, maker, hub, zone, base, journal, speak, raid}[screen]||hub)(screenArg); }

function title(){
  app.innerHTML = `<div class="title"><canvas class="bg" id="bg"></canvas>
    <h1 class="pixtitle floaty">Crystal<br><span>Quarry</span></h1>
    <div class="sub">Mine. Craft. Build. Discover what's hidden below.</div>
    <div class="row"><button class="btn big" id="play">▶ Play</button></div>
    <div class="row" style="margin-top:16px"><button class="btn ghost small" id="install" hidden>⬇ Install on this laptop</button></div>
  </div>`;
  const cv=$("#bg"); const w=innerWidth, h=innerHeight; cv.width=w; cv.height=h; const x=cv.getContext("2d"); x.imageSmoothingEnabled=false;
  const g=x.createLinearGradient(0,0,0,h); g.addColorStop(0,"#1d1530"); g.addColorStop(.6,"#3b2a5c"); g.addColorStop(1,"#5b3d7a"); x.fillStyle=g; x.fillRect(0,0,w,h);
  const r=P.rng(42); for(let k=0;k<80;k++){ x.fillStyle=r()<.3?"#c88cff":"#fff"; x.fillRect(r()*w, r()*h*.6, 2, 2); }
  const B=Math.max(32, Math.round(w/24));
  const kinds=["grass","dirt","stone","num","word","sci","spark","cry"];
  for(let i=0;i<w;i+=B){ const top=h-B*(3+Math.floor(r()*2)); for(let y=top, row=0; y<h; y+=B, row++){ block(x, row===0?"grass": (r()<.15? kinds[3+Math.floor(r()*5)] : row<2?"dirt":"stone"), i, y, B); } }
  $("#play").onclick=()=>{ SND.unlock(); SND.sfx("unlock"); SND.music("calm"); go(S.me?"hub":"maker"); };
  T.setupInstall($("#install"));
}

function maker(){
  const me = S.me ? {...S.me} : {name:"", skin:0, hair:0, style:0, shirt:0, pants:0, hat:0};
  const rowSw = (key, opts, isColor=true) => `<div class="opt-row"><b>${{skin:"Skin",hair:"Hair colour",style:"Hair style",shirt:"Top",pants:"Pants",hat:"Headgear"}[key]}</b><div class="swatches">${opts.map((o,i)=>{ const val=Array.isArray(o)?o:[o,1]; const locked=val[1]>S.lvl;
      return isColor ? `<button class="sw ${me[key]===i?"on":""} ${locked?"locked":""}" data-k="${key}" data-i="${i}" style="background:${val[0]}" title="${locked?"Unlocks at level "+val[1]:""}" ${locked?"disabled":""}></button>`
                     : `<button class="btn small ${me[key]===i?"":"ghost"}" data-k="${key}" data-i="${i}" ${locked?"disabled":""} title="${locked?"Unlocks at level "+val[1]:""}">${locked?"🔒 ":""}${val[0]}</button>`; }).join("")}</div></div>`;
  app.innerHTML = `<div class="wrap"><div class="panel" style="margin-top:20px"><h2 class="pixtitle" style="margin-top:0">Create your explorer</h2>
    <div class="maker"><div class="preview" id="pv"></div><div>
      <div class="opt-row"><b>Explorer name (a nickname is great)</b><input type="text" id="nm" maxlength="16" value="${T.esc(me.name||"")}" placeholder="e.g. Pixel"></div>
      ${rowSw("skin", LOOKS.skin)}${rowSw("hair", LOOKS.hair)}${rowSw("style", LOOKS.style, false)}${rowSw("shirt", LOOKS.shirt)}${rowSw("pants", LOOKS.pants)}${rowSw("hat", LOOKS.hat, false)}
      <p style="font-size:13px;opacity:.8">More colours, headgear and pickaxes unlock as you level up.</p>
      <button class="btn green big" id="done">${S.me?"Save look":"Start exploring →"}</button></div></div></div></div>`;
  const pv=()=>{ const p=$("#pv"); p.innerHTML=""; p.appendChild(drawHero(me,8)); };
  pv();
  app.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{ me[b.dataset.k]=+b.dataset.i; SND.sfx("pop"); app.querySelectorAll(`[data-k="${b.dataset.k}"]`).forEach(x=>{ x.classList.toggle("on", x===b); if(!x.classList.contains("sw")) x.classList.toggle("ghost", x!==b); }); pv(); });
  $("#done").onclick=()=>{ me.name=$("#nm").value.trim().slice(0,16); const first=!S.me; S.me=me; save(); SND.sfx("unlock"); if(first) intro(); else go("hub"); };
}
function intro(){
  go("hub");
  sheet(`<div class="plain"><h2 style="margin-top:0">Welcome to the quarry, ${T.esc(S.me.name||"explorer")}! ⛏</h2>
    <p><b>How it works:</b></p>
    <ul style="line-height:1.6"><li><b>Mine blocks by solving them.</b> Every zone is a different subject.</li>
    <li><b>Stuck? Use hints.</b> 💡 Nudge → 🔦 Bigger hint → 📘 Show me how. Hints still earn resources.</li>
    <li>A wrong answer just means <b>"not yet"</b>. You always get another go. No timers.</li>
    <li><b>Craft</b> structures for your <b>base</b> with what you mine.</li>
    <li>Do well in a zone and a <b>secret crystal biome</b> opens with Year 8 ideas. Totally optional.</li>
    <li>Aim for <b>3 days a week</b>. Missing a day costs nothing.</li></ul>
    <p>Start with <b>Today's quest</b>: it takes about 15 minutes.</p>
    <div style="text-align:right"><button class="btn" id="ok">Let's go!</button></div></div>`);
  $("#ok").onclick=()=>{ closeSheet(); SND.sfx("tap"); };
}

function hub(){
  const q=S.quest.date===T.today()? S.quest : {date:T.today(), step:0};
  const questDone = q.step>=3;
  const raidOpen = !S.raids.some(r=>r.week===weekKey());
  app.innerHTML = `<div class="wrap">${hud()}
    <div class="questbar"><div style="font-size:44px" class="floaty">${questDone?"🏆":"📜"}</div><div class="txt">
      <h2>${questDone?"Today's quest complete!":"Today's quest"}</h2>
      <p>${questDone?"Brilliant work. Keep mining for fun, build something, or try the Speaking Stage.":"Warm-up (5) → Learn a skill (5) → Free mining with bonus loot. About 15 minutes."}</p>
      <div class="steps"><span class="${q.step>=1?"on":""}"></span><span class="${q.step>=2?"on":""}"></span><span class="${q.step>=3?"on":""}"></span></div></div>
      ${questDone?"":`<button class="btn big green" id="quest">${q.step?"Continue":"Start"}</button>`}</div>
    <h3 class="section-title pixtitle">World map</h3>
    <div class="zones" id="zones"></div>
    <div class="places">
      <button class="place" data-go="base"><span class="ic">🏰</span><span><b>My base</b><small>${S.built.length} built · craft more</small></span></button>
      <button class="place" data-go="journal"><span class="ic">📓</span><span><b>Explorer's journal</b><small>Writing practice</small></span></button>
      <button class="place" data-go="speak"><span class="ic">🎤</span><span><b>Speaking Stage</b><small>${(S.speak.done||[]).length}/8 steps</small></span></button>
      <button class="place" data-go="raid"><span class="ic">🌙</span><span><b>Night Raid</b><small>${raidOpen?"Weekly test practice: ready!":"Done this week ✓ (practice anytime)"}</small></span></button>
    </div></div>`;
  wireHud();
  const zEl=$("#zones");
  ZONES.forEach(z=>{
    const st=zoneStats(z.id); const ex=S.expertOpen.includes(z.id);
    const b=document.createElement("button"); b.className="zone";
    b.innerHTML=`<div class="scene"></div><span class="badge res">${icon(z.res,16)} ${RES[z.res].name}</span>${ex?`<span class="badge">✨ Secret biome</span>`:""}<div class="info"><b>${z.name}</b><small>${z.blurb}</small><div class="bar"><i style="width:${Math.round(st.mastery*100)}%"></i></div></div>`;
    const cv=document.createElement("canvas"); b.querySelector(".scene").appendChild(cv); drawScene(cv, z, 260, 110); cv.style.width="100%"; cv.style.height="110px";
    b.onclick=()=>{ SND.sfx("dig"); go("zone", z.id); };
    zEl.appendChild(b);
  });
  app.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>{ SND.sfx("tap"); go(b.dataset.go); });
  const qb=$("#quest"); if(qb) qb.onclick=runQuest;
}

/* ------------------------------ daily quest ------------------------------ */
async function runQuest(){
  if(S.quest.date!==T.today()) S.quest={date:T.today(), step:0};
  const core = SKILLS.filter(s=>!s.stretch);
  const focus = S.quest.focus ? SKILLS.find(s=>s.id===S.quest.focus) : T.chooseFocus(S, core);
  S.quest.focus = focus.id; save();
  const prog = (i,n,label)=>`<div class="qcard" style="margin-bottom:8px;box-shadow:none"><div class="qhead" style="background:#24603a">${label}</div><div class="qprog">${[...Array(n)].map((_,k)=>`<span class="${k<i?"on":k===i?"cur":""}"></span>`).join("")}</div><div style="height:8px"></div></div>`;
  if(S.quest.step===0){
    const items = T.buildSession(S, core, focus, {warm:5, learn:0});
    for(let i=0;i<items.length;i++){
      const q=items[i].q; const z=ZONES.find(z=>z.id===q.zone);
      const r = await askQuestion(q, {head:`Warm-up ${i+1}/5 · ${q.skillName}`, kind:SUBJ_CLASS[z.res], progress:prog(i,5,"🔥 Warm-up: questions from earlier days"), doneLabel: i<4?"Next":"Finish warm-up"});
      if(!r){ save(); render(); return; }
      T.record(S,q,r); countAnswer(); applyReward(rewardFor(q,r), document.querySelector(".qactions")); save();
    }
    S.quest.step=1; save();
  }
  if(S.quest.step===1){
    // explicit teaching: a worked example first, then guided practice
    const ex = T.makeQuestion(S, focus, {level:1});
    const ok = await new Promise(res=>{ const sh=sheet(`<div class="plain"><h2 style="margin-top:0">📘 Today's skill: ${T.esc(focus.name)}</h2>
      <p>Watch how an expert solves one first:</p>
      ${ex.passage?`<div class="qpassage">${T.esc(ex.passage).replace(/\n/g,"<br>")}</div>`:""}
      <div class="qtext" style="font-size:17px">${T.esc(ex.q).replace(/\n/g,"<br>")}</div>
      ${ex.type==="mc"?`<p><b>Answer:</b> ${T.esc(ex.opts[ex.a])}</p>`:`<p><b>Answer:</b> ${T.esc(ex.pre||"")} ${T.esc(ex.a)} ${T.esc(ex.unit||"")}</p>`}
      <div class="qhint worked">📘 <b>How:</b> ${T.esc(ex.worked).replace(/\n/g,"<br>")}</div>
      <p>Now you try 5. Hints are there whenever you want them.</p>
      <div style="display:flex;justify-content:space-between"><button class="btn ghost" id="later">Later</button><button class="btn green" id="go">I'm ready</button></div></div>`);
      sh.querySelector("#go").onclick=()=>res(true); sh.querySelector("#later").onclick=()=>{ closeSheet(); res(false); }; });
    if(!ok){ save(); render(); return; }
    for(let i=0;i<5;i++){
      const q=T.makeQuestion(S, focus); const z=ZONES.find(z=>z.id===q.zone);
      const r = await askQuestion(q, {head:`${focus.name} ${i+1}/5`, kind:SUBJ_CLASS[z.res], progress:prog(i,5,"📘 Learn: guided practice"), doneLabel: i<4?"Next":"Finish"});
      if(!r){ save(); render(); return; }
      T.record(S,q,r); countAnswer(); applyReward(rewardFor(q,r), document.querySelector(".qactions")); save();
    }
    S.quest.step=2; S.sessions.push({d:T.today(), focus:focus.id}); T.markDay(S); save();
  }
  if(S.quest.step===2){
    const z = ZONES.find(z=>z.id===focus.zone);
    S.quest.bonusZone = z.id; S.quest.step=3; S.quest.bonusLeft = 5; save();
    SND.sfx("fanfare");
    const sh=sheet(`<div class="plain" style="text-align:center"><h2 style="margin-top:0">⛏ Game time!</h2><p>Quest learning done. Now the fun part: your next <b>5 blocks in ${z.name}</b> drop <b>double loot</b>.</p>
      <p style="font-size:14px;opacity:.8">Or build something at your base. Your choice!</p><button class="btn green big" id="go">Go mining</button> <button class="btn ghost" id="base">My base</button></div>`);
    sh.querySelector("#go").onclick=()=>{ closeSheet(); go("zone", z.id); };
    sh.querySelector("#base").onclick=()=>{ closeSheet(); go("base"); };
    return;
  }
  render();
}

/* ------------------------------ zone (mining) ------------------------------ */
function zone(zid){
  const z=ZONES.find(x=>x.id===zid); const st=zs(zid); const ex=S.expertOpen.includes(zid);
  const core=zoneSkills(zid,false), stretch=zoneSkills(zid,true);
  const COLS=7, CORE_ROWS=3;
  const bonus = S.quest.date===T.today() && S.quest.bonusZone===zid && S.quest.bonusLeft>0;
  const zstat = zoneStats(zid);
  app.innerHTML = `<div class="wrap">${hud("hub")}
    <div class="mine"><div class="sky"><canvas id="sky"></canvas><div class="hero" id="hero"></div></div>
      <div class="grid" id="grid"></div></div>
    <div class="mine-foot"><div><b>${z.name}</b> · Layer ${st.layer}${bonus?` · <span style="color:var(--gold)">Double loot: ${S.quest.bonusLeft} left</span>`:""}<br><small style="opacity:.8">${ex?"✨ The secret crystal biome is open. Purple blocks preview Year 8 ideas, optional bonus quests.":`Secret biome: ${zstat.n<8?`keep mining (${zstat.n}/8 answers)`:`aim for about 8 in 10 right (now ${Math.round(zstat.acc*10)} in 10)`}`}</small></div>
      <button class="btn ghost small" id="skills">Skills in this zone</button></div></div>`;
  wireHud();
  const sky=$("#sky"); drawScene(sky, z, Math.min(1040,innerWidth), 120); sky.style.width="100%";
  const hero=$("#hero"); const hc=drawHero(S.me,4); hc.style.width="56px"; hc.style.height="80px"; hero.appendChild(hc);
  const grid=$("#grid");
  const SHORT = {puzzles:"PUZZLES", indexlaws:"INDICES", linear:"EQUATIONS", expand:"BRACKETS", twostep:"CHANCE", python:"PYTHON", stats:"AVERAGES", inference:"INFERENCE", retrieval:"FINDING", purpose:"PURPOSE", space:"SPACE", living:"LIFE", inquiry:"FAIR TESTS", thinking:"PATTERNS", coords:"COORDS", percent:"PERCENT", integers:"INTEGERS"};
  const label = s => SHORT[s.id] || s.name.replace(/\s*\(.*\)/,"").split(/[ &:,]/)[0].toUpperCase().slice(0,10);
  grid.insertAdjacentHTML("beforeend", `<div class="row-label">⛏ Tap a block to mine it</div>`);
  for(let i=0;i<COLS*CORE_ROWS;i++){
    const s = core[(i + st.layer) % core.length]; const mined = st.mined.includes(i);
    const b=document.createElement("button"); b.className="blk"+(mined?" mined":""); b.disabled=mined;
    b.style.backgroundImage = mined?"":`url(${P.tex(z.tex, i+st.layer*31, 4)})`;
    b.innerHTML = `<span class="lbl">${label(s)}</span>`; b.setAttribute("aria-label", mined?"Mined":`${s.name} block`);
    b.onclick=()=>mineBlock(z, i, s, b, false);
    grid.appendChild(b);
  }
  // secret biome row
  grid.insertAdjacentHTML("beforeend", `<div class="row-label">${ex?"✨ Secret crystal biome (optional · bonus crystals)":"🔒 Something glitters down here…"}</div>`);
  for(let k=0;k<COLS;k++){
    const i=100+k; const mined=st.mined.includes(i);
    const s = stretch.length ? stretch[(k+st.layer)%stretch.length] : core[(k+st.layer)%core.length];
    const b=document.createElement("button"); b.className="blk"+(mined?" mined":"")+(ex&&!mined?" glow":"");
    if(!ex){ b.style.backgroundImage=`url(${P.tex("locked", k, 4)})`; b.innerHTML=`<span class="lbl">?</span>`; b.onclick=()=>{ SND.sfx("notyet"); toast("Keep mining this zone and get about 8 in 10 right. Then this area opens up!"); }; }
    else { b.disabled=mined; b.style.backgroundImage=mined?"":`url(${P.tex("cry", k+st.layer*7, 4)})`; b.innerHTML=`<span class="lbl">${stretch.length?label(s):"EXPERT"}</span>`; b.onclick=()=>mineBlock(z, i, s, b, true); }
    grid.appendChild(b);
  }
  grid.insertAdjacentHTML("beforeend", [...Array(COLS)].map((_,k)=>`<div class="blk" style="background-image:url(${P.tex("bedrock",k,4)});cursor:default" aria-hidden="true"></div>`).join(""));
  $("#skills").onclick=()=>{
    const rows=[...core, ...stretch].map(s=>{ const a=T.accuracy(S,s.id); const k=S.skills[s.id]; return `<tr><td>${s.name}${s.stretch?" ✨":""}</td><td>${k?["","Warm-up","Core","Challenge"][k.level]:"–"}</td><td>${T.label(a, k&&k.seen)}</td></tr>`; }).join("");
    const sh=sheet(`<div class="plain"><h2 style="margin-top:0">${z.name}: skills</h2><table class="rep"><tr><th>Skill</th><th>Level</th><th>How it's going</th></tr>${rows}</table><p style="font-size:13px">✨ = Year 8 preview. Levels go up after two first-try answers in a row and ease back if it gets tricky.</p><div style="text-align:right"><button class="btn" id="c">Close</button></div></div>`);
    sh.querySelector("#c").onclick=closeSheet;
  };
}
async function mineBlock(z, i, skill, el, expert){
  SND.sfx("tap");
  const hero=$("#hero"); const r=el.getBoundingClientRect(), mr=$(".mine").getBoundingClientRect(); hero.style.left = Math.max(30, Math.min(mr.width-30, r.left - mr.left + r.width/2))+"px";
  let q = T.makeQuestion(S, skill, (!skill.stretch && expert) ? {level:3} : {});
  if(expert && !skill.stretch) q.expert = true;
  const head = (expert?"✨ Expert crystal · ":"") + `${z.name} · ${q.skillName}`;
  const res = await askQuestion(q, {head, kind: expert?"cry":SUBJ_CLASS[z.res], doneLabel:"⛏ Mine it!"});
  if(!res){ return; }
  closeSheet();
  T.record(S,q,res); countAnswer();
  const rw = rewardFor(q,res);
  const bonus = S.quest.date===T.today() && S.quest.bonusZone===z.id && S.quest.bonusLeft>0;
  if(bonus){ for(const k in rw.gain) rw.gain[k]*=2; S.quest.bonusLeft--; }
  // dig animation: hero swings, block shakes and cracks, then breaks
  hero.classList.add("swing"); el.classList.add("shake"); SND.sfx("dig");
  setTimeout(()=>SND.sfx("dig"),250);
  setTimeout(()=>{
    hero.classList.remove("swing"); SND.sfx("break"); burst(el, expert?"cry":z.tex);
    const st=zs(z.id); st.mined.push(i);
    applyReward(rw, el);
    if(expert) SND.sfx("gem");
    el.classList.remove("shake"); el.classList.add("mined"); el.style.backgroundImage=""; el.disabled=true; el.classList.remove("glow");
    const opened = checkExpert(z.id);
    const coreDone = [...Array(21)].every((_,k)=>st.mined.includes(k));
    save();
    setTimeout(()=>{
      if(opened){ SND.sfx("unlock"); toast("✨ You discovered a SECRET CRYSTAL BIOME! Expert blueprints with Year 8 ideas are now open (optional).",5000); render(); return; }
      if(coreDone){ st.layer++; st.mined=[]; save(); SND.sfx("fanfare"); toast(`🎉 Layer cleared! You dig deeper to layer ${st.layer}.`); render(); return; }
      const can = BUILDS.find(b=>!S.built.includes(b.id) && affordable(b));
      if(can && !S._hinted){ S._hinted=true; toast(`🔨 You can build a <b>${can.name}</b> at your base!`); }
      refreshHud();
    }, 400);
  }, 650);
}
function refreshHud(){ const h=document.querySelector(".hud"); if(!h) return; const back=h.querySelector("[data-nav]"); const tmp=document.createElement("div"); tmp.innerHTML=hud(back?back.dataset.nav:null); h.replaceWith(tmp.firstElementChild); wireHud(); }

/* ------------------------------ base & crafting ------------------------------ */
const affordable = b => Object.entries(b.cost).every(([k,v])=>(S.res[k]||0)>=v);
function base(){
  app.innerHTML = `<div class="wrap">${hud("hub")}
    <h2 class="pixtitle" style="margin:6px 0 10px">My base</h2>
    <div class="basewrap"><canvas id="baseCv"></canvas></div>
    <h3 class="section-title">🔨 Crafting table</h3>
    <div class="recipes" id="recipes"></div></div>`;
  wireHud(); drawBase();
  const R=$("#recipes");
  BUILDS.forEach(b=>{
    const built=S.built.includes(b.id), can=affordable(b);
    const lockedReason = b.expert && !S.expertOpen.length ? "Needs crystals from a secret biome" : b.raid && !S.res.moon && !built ? "Needs a Moonstone from the Night Raid" : "";
    const d=document.createElement("div"); d.className="recipe"+(built?" built":"");
    const cv=P.structure(b.rows,b.legend,10);
    d.innerHTML=`<div class="r"><b>${b.name}${b.expert?" ✨":""}</b><div class="cost">${Object.entries(b.cost).map(([k,v])=>`<span class="${(S.res[k]||0)>=v?"":"short"}">${icon(k,16)}${v}</span>`).join("")}</div>${lockedReason&&!built?`<small style="opacity:.75">${lockedReason}</small>`:""}</div>${built?`<b style="color:#9be38c">Built ✓</b>`:`<button class="btn small" ${can?"":"disabled"}>Build</button>`}`;
    d.prepend(cv);
    const btn=d.querySelector("button"); if(btn) btn.onclick=()=>{ if(!affordable(b)) return; for(const [k,v] of Object.entries(b.cost)) S.res[k]-=v; S.built.push(b.id); gainXP(25); save(); SND.sfx("build"); setTimeout(()=>SND.sfx("fanfare"),400); toast(`🏗 ${b.name} added to your base!`); base(); };
    R.appendChild(d);
  });
}
function drawBase(){
  const px=16, gap=30; const items=S.built.map(id=>BUILDS.find(b=>b.id===id)).filter(Boolean);
  const widths=items.map(b=>Math.max(...b.rows.map(r=>r.length))*px);
  const W=Math.max(Math.min(1016,innerWidth-30), 60+widths.reduce((a,b)=>a+b+gap,0)+80), H=320, ground=H-40;
  const cv=$("#baseCv"); cv.width=W; cv.height=H; const x=cv.getContext("2d"); x.imageSmoothingEnabled=false;
  const g=x.createLinearGradient(0,0,0,H); g.addColorStop(0,"#7ec8f0"); g.addColorStop(1,"#d6f0ff"); x.fillStyle=g; x.fillRect(0,0,W,H);
  sun(x, W-60, 40);
  x.fillStyle="#9fd18a"; x.beginPath(); x.moveTo(0,ground); for(let i=0;i<=W;i+=40) x.lineTo(i, ground-20-Math.sin(i/90)*14); x.lineTo(W,ground); x.fill();
  for(let i=0;i<W;i+=20){ block(x,"grass",i,ground,20); block(x,"dirt",i,ground+20,20); }
  let cx=60;
  items.forEach((b,k)=>{ const c=P.structure(b.rows,b.legend,px); x.drawImage(c, cx, ground-c.height); cx+=widths[k]+gap; });
  // the explorer stands by the newest build
  const h=drawHero(S.me,3); x.drawImage(h, 16, ground-h.height+4);
  if(!items.length){ x.fillStyle="rgba(0,0,0,.55)"; x.font="bold 18px Trebuchet MS"; x.fillText("Your base is empty. Mine blocks, then build something below!", 70, 60); }
}

/* ------------------------------ journal ------------------------------ */
function journal(){
  S.jskip = S.jskip || [];
  const used = S.journal.map(e=>e.pid);
  let avail = window.JOURNAL7.filter(p=>!used.includes(p.id) && !S.jskip.includes(p.id));
  if(!avail.length){ S.jskip=[]; avail = window.JOURNAL7.filter(p=>!S.jskip.includes(p.id)); }
  const prompt = avail[0];
  app.innerHTML = `<div class="wrap">${hud("hub")}
    <div class="panel journal"><h2 class="pixtitle" style="margin-top:0">📓 Explorer's journal</h2>
      <p><b>${prompt.kind}:</b> ${T.esc(prompt.prompt)}</p>
      <ul style="font-size:14px;opacity:.9">${prompt.tips.map(t=>`<li>${T.esc(t)}</li>`).join("")}</ul>
      <textarea id="txt" placeholder="Start writing here… (aim for 150 words or more)"></textarea>
      <div class="meta"><span id="wc">0 words</span><span>Saved on this laptop only</span></div>
      <p><b>Before you finish, check your writing:</b></p>
      <div class="checks">${window.JOURNAL_CRITERIA.map((c,k)=>`<label><input type="checkbox" data-c="${k}"> ${T.esc(c)}</label>`).join("")}</div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;flex-wrap:wrap;gap:8px"><button class="btn ghost small" id="new">Different prompt</button><button class="btn green" id="save">Save entry</button></div>
    </div>
    ${S.journal.length?`<h3 class="section-title">Past entries</h3>${S.journal.slice().reverse().map(e=>`<div class="entry"><b>${e.d} · ${T.esc(e.kind)}</b> (${e.words} words)\n${T.esc(e.text)}</div>`).join("")}`:""}
  </div>`;
  wireHud();
  const txt=$("#txt"); const draftKey="cq.draft"; txt.value=localStorage.getItem(draftKey)||"";
  const wc=()=>{ const n=txt.value.trim().split(/\s+/).filter(Boolean).length; $("#wc").textContent=`${n} words${n>=150?" ✓":""}`; return n; }; wc();
  txt.oninput=()=>{ wc(); localStorage.setItem(draftKey, txt.value); };
  $("#new").onclick=()=>{ S.jskip.push(prompt.id); save(); journal(); };
  $("#save").onclick=()=>{ const n=wc(); if(n<40){ toast("Write a little more first: at least 40 words. You've got this!"); return; }
    const checks=app.querySelectorAll("[data-c]:checked").length;
    S.journal.push({pid:prompt.id, d:T.today(), kind:prompt.kind, text:txt.value.trim(), words:n, checks});
    const gain={word: n>=150?4:2}; if(checks>=5) gain.cry=1; applyReward({gain, xp:30+checks*3}, $("#save")); T.markDay(S); save(); localStorage.removeItem(draftKey);
    SND.sfx("fanfare"); toast(`📓 Entry saved! ${gainText(gain)}`); setTimeout(journal, 900); };
}

/* ------------------------------ speaking stage ------------------------------ */
const SPEAK7 = {
  title:"🎤 Speaking Stage", intro:"Great explorers share what they discover. Climb the ladder one small step at a time: by the top, you'll give a real talk. Every step earns loot.",
  breatheIntro:"Even famous speakers get nervous. Nerves just mean your body is getting ready. Let's calm them with box breathing.",
  twisters:["Red lorry, yellow lorry.","Six slippery snails slid slowly seaward.","Crisp crusts crackle crunchily.","Unique New York, unique New York.","Fresh fried fish, fish fresh fried.","Big black bugs bleed blue black blood.","Truly rural, truly rural."],
  voiceLines:["Welcome to my base: today I'll show you how I built it.","Good morning everyone. My talk is about something amazing.","Did you know a teaspoon of a neutron star would weigh billions of tonnes?"],
  paceScripts:["Today / I'm going to tell you / about the deepest mine on Earth. / It goes down / almost four kilometres. / At the bottom / the rock is hot enough / to burn your hand.","Bees are tiny, / but they are mighty. / One third of our food / depends on pollinators. / So next time you see a bee, / say thank you."],
  introTopics:["Introduce yourself: your name, one thing you love doing, and one thing you'd like to learn this year.","Describe your base: what you've built so far, and what you'll build next.","Tell us about your favourite subject and why you like it."],
  reflectGood:["I spoke loud enough","My words were clear","I didn't rush","I sounded like I meant it","I had a clear start and finish"],
  reflectTry:["Slow down a little","Speak a bit louder","Pause between ideas","Start with a hook","Finish with a strong last line"],
  talkTopics:["The coolest thing I've learned in science","Why everyone should try coding","If I could build anything, I'd build…","An animal everyone should know about","The best book or game story I know"],
  hookExample:"Imagine a robot that could…",
};
function speak(){
  app.innerHTML = `<div class="wrap">${hud("hub")}<div class="stage" id="stage"></div></div>`;
  wireHud();
  Speaking.open({mount:$("#stage"), content:SPEAK7, state:S.speak, save,
    reward:(i, first)=>{ const gain = first ? {word:2, spark:1, ...(i>=6?{cry:1}:{})} : {word:1}; applyReward({gain, xp: first?30:10}, $("#stage")); T.markDay(S); save(); return `Loot: ${gainText(gain)}`; },
    audience:k=>{ const c=villager(k+3); c.style.width="54px"; c.style.height="78px"; return c; },
    onBack:()=>go("hub")});
}

/* ------------------------------ night raid (weekly test practice) ------------------------------ */
function raid(){
  const done = S.raids.some(r=>r.week===weekKey());
  const last = S.raids.slice(-3).reverse();
  app.innerHTML = `<div class="wrap">${hud("hub")}
    <div class="panel" style="background:linear-gradient(#141a33,#2b1f3d)"><h2 class="pixtitle" style="margin-top:0">🌙 Night Raid</h2>
      <p>Once a week, defend your base with a mixed set of 10 questions, NAPLAN-style: <b>one try each, no hints</b>, so you get used to test conditions. Every question you answer fires a beam at the night creatures.</p>
      <p>${done?"You've done this week's raid. You can practise again for fun (no Moonstone).":"Finish it to earn a <b>Moonstone</b> (needed for the Night beacon). It doesn't matter how many you get: finishing earns the reward."}</p>
      <label style="display:flex;gap:8px;align-items:center;margin:10px 0"><input type="checkbox" id="timer" style="width:20px;height:20px"> Show a 15-minute clock (optional, like the real test)</label>
      <button class="btn purple big" id="go">${done?"Practice raid":"Start the raid"}</button>
      ${last.length?`<p style="margin-top:14px;font-size:14px"><b>Recent raids:</b> ${last.map(r=>`${r.d}: ${r.score}/10`).join(" · ")}</p>`:""}
    </div></div>`;
  wireHud();
  $("#go").onclick=()=>startRaid(done, $("#timer").checked);
}
async function startRaid(practice, timed){
  SND.music("bouncy");
  const seen = SKILLS.filter(s=>!s.stretch && S.skills[s.id] && S.skills[s.id].seen>0);
  const pool = seen.length>=4 ? seen : SKILLS.filter(s=>!s.stretch);
  const picks = T.shuffle(pool); const qs=[];
  for(let i=0;i<10;i++){ const s=picks[i%picks.length]; qs.push(T.makeQuestion(S, s, {level: Math.min(3,(S.skills[s.id]||{level:1}).level)})); }
  let score=0; const t0=Date.now();
  for(let i=0;i<qs.length;i++){
    const q=qs[i];
    const clock = timed ? ` · ⏱ ${Math.max(0,15-Math.floor((Date.now()-t0)/60000))} min left` : "";
    const r = await askQuestion(q, {head:`🌙 Night Raid ${i+1}/10${clock}`, kind:"raid", test:true, progress:`<div class="qprog" style="padding:0 0 8px">${qs.map((_,k)=>`<span class="${k<i?"on":k===i?"cur":""}"></span>`).join("")}</div>`, doneLabel: i<9?"Next wave →":"Finish"});
    if(!r){ SND.music("calm"); render(); return; }
    if(r.correct){ score++; SND.sfx("gem"); } else SND.sfx("whoosh");
    T.record(S,q,{first:r.correct, hints:0, tries:r.correct?1:3}); countAnswer();
  }
  closeSheet(); SND.music("calm");
  const gain = practice ? {num:2} : {moon:1, ...(score>=7?{cry:1}:{}), num:2};
  if(!practice) S.raids.push({week:weekKey(), d:T.today(), score});
  T.markDay(S); applyReward({gain, xp: 40+score*5}, document.querySelector(".hud")); save();
  SND.sfx("fanfare");
  const msg = score>=8 ? "The night creatures didn't stand a chance! 🌟" : score>=5 ? "Base defended! Solid work under test conditions." : "Base still standing! Test conditions are tricky, and that's why we practise. The questions you missed will come back in warm-ups.";
  const sh=sheet(`<div class="plain" style="text-align:center"><h2 style="margin-top:0">🌙 Raid complete</h2><p style="font-size:42px;margin:6px">${"⭐".repeat(Math.max(1,Math.round(score/2)))}</p><p><b>${score} out of 10</b> waves stopped.</p><p>${msg}</p><p>${gainText(gain)}</p><button class="btn" id="ok">Back to the map</button></div>`);
  sh.querySelector("#ok").onclick=()=>{ closeSheet(); go("hub"); };
}

/* ------------------------------ menu ------------------------------ */
function menu(){
  const st=Sound.settings;
  const sh=sheet(`<div class="plain"><h2 style="margin-top:0">Menu</h2>
    <div style="display:grid;gap:8px">
      <button class="btn" id="look">🎨 Change my look</button>
      <button class="btn ghost" style="color:#111;background:#eee" id="sfx">${st.sfx?"🔊 Sound effects: on":"🔇 Sound effects: off"}</button>
      <button class="btn ghost" style="color:#111;background:#eee" id="mus">${st.music?"🎵 Music: on":"🎵 Music: off"}</button>
      <a class="btn ghost" style="color:#111;background:#eee;text-align:center;text-decoration:none" href="../parent.html">👪 Grown-ups: progress report</a>
      <button class="btn ghost" style="color:#111;background:#eee" id="backup">💾 Backup / move to another laptop</button>
      <a class="btn ghost" style="color:#111;background:#eee;text-align:center;text-decoration:none" href="../">🏠 Home</a>
    </div><div style="text-align:right;margin-top:12px"><button class="btn" id="c">Close</button></div></div>`);
  sh.querySelector("#c").onclick=closeSheet;
  sh.querySelector("#look").onclick=()=>{ closeSheet(); go("maker"); };
  sh.querySelector("#sfx").onclick=()=>{ Sound.toggle("sfx"); menu(); };
  sh.querySelector("#mus").onclick=()=>{ Sound.toggle("music"); menu(); };
  sh.querySelector("#backup").onclick=()=>{
    save(); const code=T.backupCode(KEY);
    const s2=sheet(`<div class="plain"><h2 style="margin-top:0">💾 Backup</h2><p>Progress is saved on this laptop. To keep a copy (or move to another laptop), copy this code somewhere safe. To restore, paste a code and press Restore.</p>
      <textarea id="code" style="width:100%;height:120px;font-size:11px">${code}</textarea>
      <div style="display:flex;gap:8px;justify-content:space-between;margin-top:8px"><button class="btn ghost" style="color:#111;background:#eee" id="copy">Copy</button><button class="btn" id="restore">Restore from code</button><button class="btn ghost" style="color:#111;background:#eee" id="c">Close</button></div></div>`);
    s2.querySelector("#copy").onclick=()=>{ navigator.clipboard&&navigator.clipboard.writeText(code); toast("Copied!"); };
    s2.querySelector("#restore").onclick=()=>{ try{ T.restoreCode(KEY, s2.querySelector("#code").value); location.reload(); }catch(e){ toast("That code didn't work. Check it was copied fully."); } };
    s2.querySelector("#c").onclick=closeSheet;
  };
}

render();
})();
