/* Sky Dash — Year 5. Original avatar obstacle-course world.
   Correct answers open gates on floating-island courses. Earn coins for
   outfits, hats, trails and wings. Reading questions feed and grow your pet.
   Weekly Boss Course for test practice; Star Stage for speaking. */
(function(){
const T = Tutor, P = Pixel, SND = Sound;
const SKILLS = window.SKILLS5; T.SKILLS5 = SKILLS;
const KEY = "skyDash.v1";

/* ------------------------------ worlds ------------------------------ */
const WORLDS = [
  {id:"volcano", name:"Times-Table Volcano", blurb:"Times tables and division", sky:["#ff9a6b","#ffd6a0"], plat:"#6b3a2a", top:"#3d2018", hazard:"lava", deco:"volcano"},
  {id:"canyon",  name:"Number Canyon",       blurb:"Place value, adding, money, patterns", sky:["#ffb34d","#ffe5b0"], plat:"#c46a2b", top:"#e8a04a", hazard:"rocks", deco:"mesa"},
  {id:"falls",   name:"Fraction Falls",      blurb:"Fractions and decimals", sky:["#5fc8ff","#cdf0ff"], plat:"#4a6b8a", top:"#3ddc84", hazard:"water", deco:"falls"},
  {id:"summit",  name:"Shape Summit",        blurb:"Shapes, area, perimeter, time", sky:["#9cc8ff","#eef6ff"], plat:"#7d8ea3", top:"#ffffff", hazard:"cloud", deco:"peaks"},
  {id:"sky",     name:"Spelling Sky Island", blurb:"Spelling and tricky words", sky:["#ff9ad5","#ffe0f2"], plat:"#b06ad6", top:"#ffd1f0", hazard:"cloud", deco:"clouds"},
  {id:"garden",  name:"Grammar Garden",      blurb:"Word types, punctuation, sentences", sky:["#8be0a4","#e6fff0"], plat:"#7a4d2b", top:"#3ddc84", hazard:"flowers", deco:"flowers"},
  {id:"jungle",  name:"Reading Jungle",      blurb:"Reading stories and facts (feeds your pet!)", sky:["#3fbf7f","#c8f5d8"], plat:"#5a3a1e", top:"#1e9e5a", hazard:"water", deco:"vines"},
  {id:"peaks",   name:"Puzzle Peaks",        blurb:"Thinking puzzles for tests", sky:["#a98bff","#e6dcff"], plat:"#5b3fa8", top:"#c4b1ff", hazard:"cloud", deco:"crystals"},
];

/* ------------------------------ wardrobe ------------------------------ */
const SKIN = ["#f6d2b4","#e9b48a","#c68a5c","#8d5a3b","#5c3a24","#ffd84a","#7fd6ff","#9be38c"];
const COLOURS = ["#ff5f5f","#ff9f1c","#ffd23f","#3ddc84","#2ec4ff","#5b6cff","#b05cff","#ff5fa2","#ffffff","#2b2d42","#8d6e63","#00c2a8"];
const HAIRCOL = ["#2b1d14","#6b3e1e","#e0b04a","#c4432b","#111111","#ff7eb6","#5b6cff","#3ddc84","#ffffff"];
const ITEMS = {
  face:   [["smile","Smile",0],["grin","Big grin",0],["wink","Wink",25],["shades","Cool shades",60],["stars","Star eyes",80],["focus","Focused",25]],
  hair:   [["short","Short",0],["spiky","Spiky",0],["long","Long",0],["none","None",0],["bun","Bun",30],["mohawk","Mohawk",60],["curly","Curly",30]],
  hat:    [["none","None",0],["cap","Cap",30],["headphones","Headphones",60],["ears","Bunny ears",80],["wizard","Wizard hat",120],["crown","Crown",200],["viking","Viking helmet",150]],
  pattern:[["plain","Plain",0],["stripes","Stripes",20],["star","Star",40],["bolt","Lightning",60],["heart","Heart",40],["galaxy","Galaxy",150]],
  back:   [["none","None",0],["backpack","Backpack",40],["cape","Hero cape",80],["jetpack","Jetpack",150],["wings","Angel wings",220]],
  trail:  [["none","None",0],["sparkles","Sparkles",50],["bubbles","Bubbles",60],["hearts","Hearts",80],["fire","Fire",120],["rainbow","Rainbow",180]],
};
const PETS = {
  pup:{name:"Pup", body:"#d9a066", dark:"#a86b3a"}, kitty:{name:"Kitty", body:"#9aa3b5", dark:"#5f6779"},
  dragon:{name:"Dragon", body:"#5fd38a", dark:"#2f8f55"}, bunny:{name:"Bunny", body:"#f4f4f4", dark:"#c9c9c9"}, axo:{name:"Axolotl", body:"#ff9ec7", dark:"#e2609a"},
};

/* ------------------------------ state ------------------------------ */
let S = T.load(KEY, {
  look:null, coins:0, owned:[], pet:{type:null, xp:0, name:""}, readingCount:0,
  worldStars:{}, today:{date:null, done:false}, bosses:[], speak:{}, settings:{autoRead:false}, answeredToday:{d:null,n:0},
});
const save = ()=> T.save(KEY, S);
const owns = (cat,id) => ITEMS[cat].find(i=>i[0]===id)[2]===0 || S.owned.includes(cat+":"+id);
const weekKey = () => { const d=new Date(); const dow=(d.getDay()+6)%7; d.setDate(d.getDate()-dow); return d.toLocaleDateString("en-CA"); };
const $ = s => document.querySelector(s);
const app = $("#app");
let toastT; function toast(t, ms=3000){ const el=$("#toast"); el.innerHTML=t; el.classList.add("show"); clearTimeout(toastT); toastT=setTimeout(()=>el.classList.remove("show"), ms); }
function sheet(html){ $("#sheet").innerHTML=html; $("#veil").classList.add("show"); return $("#sheet"); }
function closeSheet(){ $("#veil").classList.remove("show"); $("#sheet").innerHTML=""; }
$("#veil").addEventListener("click", e=>{ if(e.target.id==="veil") closeSheet(); });
function confetti(n=60){
  if(matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  for(let i=0;i<n;i++){ const c=document.createElement("div"); c.className="confetti"; c.style.background=T.pick(COLOURS); c.style.left=(Math.random()*100)+"vw"; c.style.top="-20px"; document.body.appendChild(c);
    c.animate([{transform:"translateY(0) rotate(0)"},{transform:`translateY(${innerHeight+40}px) rotate(${Math.random()*720}deg) translateX(${(Math.random()-.5)*200}px)`}],{duration:1600+Math.random()*1400,easing:"cubic-bezier(.3,.6,.5,1)"}).onfinish=()=>c.remove(); }
}
function celebrate(txt){ const d=document.createElement("div"); d.className="celebrate"; d.innerHTML=`<div class="bubble">${txt}</div>`; document.body.appendChild(d); setTimeout(()=>d.remove(),2300); }

/* ------------------------------ avatar drawing ------------------------------ */
const defaultLook = () => ({name:"", skin:0, face:"smile", hair:"spiky", hairCol:0, hat:"none", shirt:4, pattern:"plain", pants:9, shoes:0, back:"none", trail:"none"});
function drawAvatar(x, cx, by, L, o={}){
  const u = o.u || 4; const t = o.t || 0; const run = o.run, air = o.air;
  const R = (px,py,w,h,c)=>{ x.fillStyle=c; x.fillRect(Math.round(cx+px*u), Math.round(by+py*u), Math.ceil(w*u), Math.ceil(h*u)); };
  const skin=SKIN[L.skin]||SKIN[0], shirt=COLOURS[L.shirt]||COLOURS[4], pants=COLOURS[L.pants]||COLOURS[9], hairC=HAIRCOL[L.hairCol]||HAIRCOL[0];
  const sh = c => P.shade(c,.78);
  const swing = run ? Math.sin(t*14)*3 : air ? 2 : 0;
  // back items (behind body)
  if(L.back==="cape"){ R(-6,-21,12,14+(run?1:0),"#e63946"); R(-6,-21,12,2,"#b5202c"); }
  if(L.back==="wings"){ const f=Math.sin(t*6)*1.5; R(-13,-24-f,7,8,"#fff"); R(-15,-22-f,4,6,"#e8f4ff"); R(6,-24-f,7,8,"#fff"); R(11,-22-f,4,6,"#e8f4ff"); }
  if(L.back==="jetpack"){ R(-7,-21,3,9,"#9aa3b5"); R(4,-21,3,9,"#9aa3b5"); if(air||run){ R(-7,-12,3,3+Math.random()*2,"#ff9f1c"); R(4,-12,3,3+Math.random()*2,"#ff9f1c"); } }
  if(L.back==="backpack"){ R(-7,-20,3,8,"#ff9f1c"); }
  // legs
  R(-5,-10, 4.5,10+(-swing*.3), pants); R(0.5,-10, 4.5,10+(swing*.3), sh(pants));
  R(-5,-1+(-swing*.3), 4.5,1.5, "#2b2d42"); R(0.5,-1+(swing*.3), 4.5,1.5, "#2b2d42");
  // body
  R(-5,-21,10,11,shirt); R(-5,-11,10,1,sh(shirt));
  const pat=L.pattern;
  if(pat==="stripes"){ for(let k=0;k<3;k++) R(-5,-19+k*3,10,1.2,"rgba(255,255,255,.55)"); }
  if(pat==="star"){ R(-1,-18,2,5,"#ffd23f"); R(-2.5,-16.5,5,2,"#ffd23f"); }
  if(pat==="bolt"){ R(0,-20,2,3,"#ffd23f"); R(-1.5,-17,3,1.5,"#ffd23f"); R(-1.5,-15.5,2,3,"#ffd23f"); }
  if(pat==="heart"){ R(-2.5,-18,2,2,"#ff5fa2"); R(0.5,-18,2,2,"#ff5fa2"); R(-2.5,-16,5,1.5,"#ff5fa2"); R(-1.5,-14.5,3,1.2,"#ff5fa2"); }
  if(pat==="galaxy"){ R(-5,-21,10,11,"#2a1b5c"); for(let k=0;k<7;k++) R(-4+((k*37)%9), -20+((k*53)%9), .8,.8, k%2?"#fff":"#b05cff"); }
  if(L.back==="backpack"){ R(-4,-21,1.3,10,"#c46a00"); R(2.7,-21,1.3,10,"#c46a00"); }
  if(L.back==="cape"){ R(-5,-21,10,1.5,"#e63946"); }
  // arms
  R(-9,-21+(swing*.25),4,10,shirt); R(5,-21-(swing*.25),4,10,sh(shirt)); R(-9,-12+(swing*.25),4,2.5,skin); R(5,-12-(swing*.25),4,2.5,skin);
  // head
  R(-5,-32,10,10,skin); R(-5,-23,10,1,P.shade(skin,.85));
  // face
  const f=L.face; const blink = (Math.floor(t*10)%40===0);
  if(f==="shades"){ R(-4.5,-29,9,2.2,"#111"); R(-4,-28.8,3,1,"#4a5a7a"); R(1,-28.8,3,1,"#4a5a7a"); }
  else if(f==="stars"){ [-3,2].forEach(ex=>{ R(ex,-29,1.6,1.6,"#ffc83d"); R(ex-.6,-28.5,2.8,.6,"#ffc83d"); }); }
  else if(f==="wink"){ R(-3,-28.5,2,.8,"#16213a"); R(1.5,-29.5,1.6,2,"#16213a"); }
  else if(f==="focus"){ R(-3.5,-30,2.5,.7,"#16213a"); R(1,-30,2.5,.7,"#16213a"); R(-3,-29,1.5,1.6,"#16213a"); R(1.5,-29,1.5,1.6,"#16213a"); }
  else { if(!blink){ R(-3,-29.5,1.6,2,"#16213a"); R(1.5,-29.5,1.6,2,"#16213a"); R(-2.6,-29.3,.6,.6,"#fff"); R(1.9,-29.3,.6,.6,"#fff"); } else { R(-3,-28.5,1.6,.6,"#16213a"); R(1.5,-28.5,1.6,.6,"#16213a"); } }
  if(f==="grin"){ R(-2.5,-26,5,1.6,"#16213a"); R(-2,-26,4,.7,"#fff"); } else if(f==="focus"){ R(-1.5,-25.5,3,.7,"#16213a"); } else { R(-2,-25.8,4,.8,"#16213a"); R(-2.5,-26.4,.8,.8,"#16213a"); R(1.7,-26.4,.8,.8,"#16213a"); }
  R(-4,-27,1.2,.8,"rgba(255,120,120,.45)"); R(2.8,-27,1.2,.8,"rgba(255,120,120,.45)");
  // hair
  const h=L.hair;
  if(h==="short"){ R(-5.5,-33,11,3,hairC); R(-5.5,-31,1.5,3,hairC); R(4,-31,1.5,3,hairC); }
  if(h==="spiky"){ R(-5.5,-33,11,2.5,hairC); for(let k=0;k<4;k++) R(-5+k*3,-35,2,2.5,hairC); R(-5.5,-31,1.2,2,hairC); }
  if(h==="long"){ R(-5.5,-33,11,3,hairC); R(-6,-31,2,10,hairC); R(4,-31,2,10,hairC); }
  if(h==="bun"){ R(-5.5,-33,11,3,hairC); R(-2,-36,4,3.5,hairC); }
  if(h==="mohawk"){ R(-1.5,-37,3,5,hairC); R(-5.5,-32.5,11,1,hairC); }
  if(h==="curly"){ for(let k=0;k<6;k++) R(-6+k*2,-34+(k%2),2.6,2.6,hairC); R(-6.5,-31,2,4,hairC); R(4.5,-31,2,4,hairC); }
  // hats
  const hat=L.hat;
  if(hat==="cap"){ R(-5.5,-34,11,3,"#ff5f5f"); R(3,-32,5,1.2,"#c43b3b"); }
  if(hat==="headphones"){ R(-5.5,-35,11,1.3,"#2b2d42"); R(-7,-30,2.5,4,"#ff5fa2"); R(4.5,-30,2.5,4,"#ff5fa2"); }
  if(hat==="ears"){ R(-4,-40,2.5,7,"#fff"); R(1.5,-40,2.5,7,"#fff"); R(-3.4,-39,1.3,5,"#ffb3d1"); R(2.1,-39,1.3,5,"#ffb3d1"); }
  if(hat==="wizard"){ R(-6,-33,12,1.6,"#5b3fa8"); R(-4,-36,8,3,"#5b3fa8"); R(-2.5,-39,5,3,"#5b3fa8"); R(-1,-41.5,2.5,2.5,"#5b3fa8"); R(-1,-37,1.5,1.5,"#ffd23f"); }
  if(hat==="crown"){ R(-4.5,-35,9,2.5,"#ffc83d"); R(-4.5,-37,1.6,2,"#ffc83d"); R(-.8,-37.5,1.6,2.5,"#ffc83d"); R(2.9,-37,1.6,2,"#ffc83d"); R(-.4,-34.4,.9,.9,"#ff5fa2"); }
  if(hat==="viking"){ R(-5.5,-35,11,3.5,"#9aa3b5"); R(-8,-36,2.5,2,"#fff3d6"); R(-8.5,-38,1.5,2,"#fff3d6"); R(5.5,-36,2.5,2,"#fff3d6"); R(7,-38,1.5,2,"#fff3d6"); }
}
function avatarCanvas(L, u=4, w=26, h=46){ const [c,x]=P.canvas(w*u,h*u); drawAvatar(x, c.width/2, c.height-u, L||defaultLook(), {u}); return c; }

/* pets: tiny pixel animals drawn in code */
function drawPet(x, cx, by, type, lvl, t, u=3){
  if(!type){ // egg
    const wob=Math.sin(t*3)*.6; const R=(px,py,w,h,c)=>{ x.fillStyle=c; x.fillRect(Math.round(cx+(px+wob)*u), Math.round(by+py*u), Math.ceil(w*u), Math.ceil(h*u)); };
    R(-3,-9,6,9,"#fff6dc"); R(-4,-7,8,6,"#fff6dc"); R(-2,-10,4,1,"#fff6dc"); R(-3,-6,2,1.5,"#ff9ec7"); R(1,-4,2,1.5,"#7fd6ff"); return; }
  const p=PETS[type]; const bob=Math.abs(Math.sin(t*8))*1.2; const s=u*(1+Math.min(lvl,10)*0.04);
  const R=(px,py,w,h,c)=>{ x.fillStyle=c; x.fillRect(Math.round(cx+px*s), Math.round(by+(py-bob)*s), Math.ceil(w*s), Math.ceil(h*s)); };
  R(-4,-6,8,5,p.body); R(-5,-11,6,6,p.body); R(-4,-1,1.5,1.5,p.dark); R(2,-1,1.5,1.5,p.dark);
  R(-4,-9,1,1.2,"#16213a"); R(-1.5,-9,1,1.2,"#16213a"); R(-3,-7,1.5,.8,p.dark);
  if(type==="pup"){ R(-6,-11,1.5,3.5,p.dark); R(0.5,-11,1.5,3.5,p.dark); R(4,-6,2,1.2,p.body); }
  if(type==="kitty"){ R(-5,-13,1.5,2,p.body); R(-0.5,-13,1.5,2,p.body); R(4,-9,1.2,4,p.body); }
  if(type==="dragon"){ R(-4,-13,1,2,"#ffd23f"); R(-1,-13,1,2,"#ffd23f"); R(1,-8,3,3,"#a3f7c4"); R(4,-4,3,1.2,p.body); }
  if(type==="bunny"){ R(-4.5,-16,1.5,5,p.body); R(-2,-16,1.5,5,p.body); R(-4.2,-15,.8,3.5,"#ffb3d1"); R(4,-5,1.5,1.5,"#fff"); }
  if(type==="axo"){ R(-7,-11,2,1,"#e2609a"); R(-7,-9,2,1,"#e2609a"); R(1,-11,2,1,"#e2609a"); R(1,-9,2,1,"#e2609a"); R(4,-5,3,1.5,p.body); }
  if(lvl>=5){ R(-5,-12.5,6,1,"#ffc83d"); }
  if(lvl>=10){ R(-3,-14,2,1.5,"#ffc83d"); }
}
const petLevel = () => 1 + Math.floor((S.pet.xp||0)/5);

/* ------------------------------ course renderer ------------------------------ */
const SP = 330, PL = 210, GY = 250; // spacing, platform length, ground y
function Course(cv, world, nGates){
  const ctx = cv.getContext("2d"); let W=0, H=340;
  const st = {ax:60, ay:GY, cam:0, opened:0, anim:null, t:0, running:false, air:false, trail:[], coins:[], done:false, finishX:(nGates)*SP+120};
  for(let i=0;i<nGates;i++) st.coins.push({x:i*SP+PL+60, y:GY-110, got:false});
  const platY = i => GY + (i%3===1? -18 : i%3===2? 10 : 0);
  const gateX = i => i*SP + PL - 26;
  function resize(){ W = cv.clientWidth; cv.width = W; cv.height = H; ctx.imageSmoothingEnabled=false; }
  resize(); addEventListener("resize", resize);
  function bg(){
    const g=ctx.createLinearGradient(0,0,0,H); g.addColorStop(0,world.sky[0]); g.addColorStop(1,world.sky[1]); ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
    // far scenery (parallax)
    const off = -st.cam*0.25;
    ctx.fillStyle="rgba(255,255,255,.75)";
    for(let i=-1;i<8;i++){ const cx=((i*230+off)%(W+300)+W+300)%(W+300)-150, cy=40+((i*53)%50); ctx.fillRect(cx,cy,70,18); ctx.fillRect(cx+15,cy-10,40,12); }
    const off2=-st.cam*0.45; ctx.fillStyle="rgba(0,0,0,.08)";
    for(let i=-1;i<10;i++){ const bx=((i*180+off2)%(W+400)+W+400)%(W+400)-200; const d=world.deco;
      if(d==="volcano"){ ctx.beginPath(); ctx.moveTo(bx,H); ctx.lineTo(bx+90,150); ctx.lineTo(bx+130,150); ctx.lineTo(bx+220,H); ctx.fill(); ctx.fillStyle="rgba(255,90,61,.5)"; ctx.fillRect(bx+95,145,30,8); ctx.fillStyle="rgba(0,0,0,.08)"; }
      else if(d==="mesa"){ ctx.fillRect(bx,170,120,H); ctx.fillRect(bx+20,150,80,20); }
      else if(d==="peaks"||d==="crystals"){ ctx.beginPath(); ctx.moveTo(bx,H); ctx.lineTo(bx+80,130); ctx.lineTo(bx+160,H); ctx.fill(); }
      else if(d==="falls"){ ctx.fillRect(bx,150,60,H); ctx.fillStyle="rgba(255,255,255,.35)"; ctx.fillRect(bx+20,150,18,H); ctx.fillStyle="rgba(0,0,0,.08)"; }
      else if(d==="vines"){ ctx.fillStyle="rgba(20,90,40,.25)"; ctx.fillRect(bx+40,0,6,120+((i*37)%60)); ctx.beginPath(); ctx.arc(bx+43,0,60,0,Math.PI); ctx.fill(); ctx.fillStyle="rgba(0,0,0,.08)"; }
      else if(d==="flowers"){ ctx.beginPath(); ctx.arc(bx+60,H,110,Math.PI,0); ctx.fill(); }
      else { ctx.beginPath(); ctx.arc(bx+60,200,50,0,Math.PI*2); ctx.fill(); }
    }
    // hazard
    const hz=world.hazard; const hy=H-34;
    const col = hz==="lava"?"#ff5a3d": hz==="water"?"#2e9cff": hz==="rocks"?"#a0522d": hz==="flowers"?"#7ed957":"#ffffff";
    ctx.fillStyle=col; ctx.fillRect(0,hy,W,34);
    ctx.fillStyle = hz==="lava"?"#ffb03d": hz==="water"?"#8fd3ff":"rgba(255,255,255,.6)";
    for(let i=0;i<W;i+=24){ const yy=hy+Math.sin(st.t*3+i*.05+st.cam*.01)*3; ctx.fillRect(i,yy,14,4); }
  }
  function platform(i){
    const x0=i*SP-st.cam, y=platY(i), w=(i===nGates)?PL+160:PL;
    if(x0>W||x0+w<0) return;
    ctx.fillStyle=world.plat; ctx.fillRect(x0,y,w,H);
    ctx.fillStyle="rgba(0,0,0,.15)"; for(let k=0;k<w;k+=28) ctx.fillRect(x0+k,y+30+((k/28)%2)*20,14,8);
    ctx.fillStyle=world.top; ctx.fillRect(x0,y,w,14); ctx.fillStyle="rgba(255,255,255,.35)"; ctx.fillRect(x0,y,w,3);
    ctx.fillStyle="#16213a"; ctx.fillRect(x0,y,3,H); ctx.fillRect(x0+w-3,y,3,H); ctx.fillRect(x0,y,w,3);
    if(i===Math.floor(nGates/2)){ // checkpoint flag
      const fx=x0+40; ctx.fillStyle="#16213a"; ctx.fillRect(fx,y-60,4,60); ctx.fillStyle = st.opened>=i? "#3ddc84":"#ffffff"; ctx.fillRect(fx+4,y-60,26,16); }
  }
  function gate(i){
    const gx=gateX(i)-st.cam, y=platY(i); if(gx<-60||gx>W+60) return;
    ctx.fillStyle="#16213a"; ctx.fillRect(gx-4,y-96,14,96); ctx.fillRect(gx+42,y-96,14,96); ctx.fillRect(gx-6,y-104,64,10);
    ctx.fillStyle="#ffc83d"; ctx.fillRect(gx-2,y-94,10,92); ctx.fillRect(gx+44,y-94,10,92);
    const open = i<st.opened; const opening = st.anim && st.anim.type==="open" && st.anim.i===i;
    let a = open?0:1; if(opening) a = 1-st.anim.p;
    if(a>0){ ctx.globalAlpha=.75*a; const g=ctx.createLinearGradient(gx,0,gx+44,0); g.addColorStop(0,"#ff5fa2"); g.addColorStop(.5,"#8b5cf6"); g.addColorStop(1,"#2ec4ff"); ctx.fillStyle=g; ctx.fillRect(gx+8,y-94,36,94);
      ctx.globalAlpha=a*.9; ctx.fillStyle="#fff"; for(let k=0;k<5;k++){ const yy=y-94+((st.t*60+k*20)%94); ctx.fillRect(gx+10,yy,32,2); }
      ctx.globalAlpha=a; ctx.font="bold 30px Trebuchet MS"; ctx.textAlign="center"; ctx.fillStyle="#fff"; ctx.strokeStyle="#16213a"; ctx.lineWidth=5; ctx.strokeText(String(i+1),gx+26,y-40); ctx.fillText(String(i+1),gx+26,y-40); ctx.globalAlpha=1; }
  }
  function finish(){
    const fx=nGates*SP+120-st.cam, y=platY(nGates); if(fx>W+100) return;
    ctx.fillStyle="#16213a"; ctx.fillRect(fx,y-130,6,130);
    for(let r=0;r<4;r++) for(let c=0;c<6;c++){ ctx.fillStyle=(r+c)%2?"#fff":"#16213a"; ctx.fillRect(fx+6+c*9+Math.sin(st.t*4+c)*2,y-130+r*9,9,9); }
    ctx.font="34px serif"; ctx.textAlign="center"; ctx.fillText("🏆", fx+90, y-10);
  }
  function coins(){
    st.coins.forEach(c=>{ if(c.got) return; const cx=c.x-st.cam, cy=c.y+Math.sin(st.t*4+c.x)*4; if(cx<-20||cx>W+20) return;
      const w=Math.abs(Math.cos(st.t*3+c.x))*12+3; ctx.fillStyle="#9a6a00"; ctx.fillRect(cx-w/2-2,cy-10,w+4,20); ctx.fillStyle="#ffc83d"; ctx.fillRect(cx-w/2,cy-8,w,16); ctx.fillStyle="#fff6b0"; ctx.fillRect(cx-w/2+1,cy-6,Math.max(1,w/3),5); });
  }
  function trail(){
    const L=S.look; if(!L||L.trail==="none") return;
    if((st.running||st.air) && Math.random()<.7) st.trail.push({x:st.ax-8, y:st.ay-30+Math.random()*24, life:1, c: L.trail==="rainbow"? T.pick(["#ff5f5f","#ff9f1c","#ffd23f","#3ddc84","#2ec4ff","#b05cff"]) : L.trail==="fire"? T.pick(["#ff5a3d","#ff9f1c","#ffd23f"]) : L.trail==="hearts"? "#ff5fa2" : L.trail==="bubbles"? "#bfe9ff" : T.pick(["#fff","#ffd23f"])});
    st.trail.forEach(p=>{ p.life-=0.025; p.y-= (L.trail==="bubbles"?0.6:0.2); ctx.globalAlpha=Math.max(0,p.life); ctx.fillStyle=p.c; const s=L.trail==="bubbles"?6:L.trail==="rainbow"?7:5;
      if(L.trail==="hearts"){ ctx.font="12px serif"; ctx.fillText("♥", p.x-st.cam, p.y); } else ctx.fillRect(p.x-st.cam, p.y, s, s); });
    ctx.globalAlpha=1; st.trail = st.trail.filter(p=>p.life>0);
  }
  function frame(ts){
    st.t = ts/1000;
    if(st.anim){ const a=st.anim; a.p=Math.min(1,(ts-a.t0)/a.dur); a.step(a.p); if(a.p>=1){ st.anim=null; a.done&&a.done(); } }
    st.cam += ((st.ax - W*0.32) - st.cam)*0.12;
    bg(); for(let i=0;i<=nGates;i++) platform(i); for(let i=0;i<nGates;i++) gate(i); finish(); coins(); trail();
    // shadow
    ctx.fillStyle="rgba(0,0,0,.18)"; const ground=platY(Math.max(0,Math.floor((st.ax)/SP))); ctx.fillRect(st.ax-st.cam-14, ground-3, 28, 4);
    drawPet(ctx, st.ax-st.cam-46, st.ay, S.pet.type, petLevel(), st.t, 3);
    drawAvatar(ctx, st.ax-st.cam, st.ay, S.look||defaultLook(), {u:2.4, t:st.t, run:st.running, air:st.air});
    if(!st.stopped) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  function tween(dur, step, done){ st.anim={t0:performance.now(), dur, step, done, p:0}; }
  return {
    stop(){ st.stopped=true; removeEventListener("resize",resize); },
    /* open gate i and run to the next stop, then call done */
    advance(done){
      const i=st.opened; SND.sfx("gate");
      st.anim={type:"open", i, t0:performance.now(), dur:450, p:0, step:()=>{}, done:()=>{
        st.opened++;
        const fromX=st.ax, edge=gateX(i)+70, jumpTo=(i+1)*SP+30, stopX = (i+1<nGates)? gateX(i+1)-40 : st.finishX-20;
        st.running=true;
        tween(Math.max(250,(edge-fromX)*3), p=>{ st.ax=fromX+(edge-fromX)*p; st.ay=platY(i); }, ()=>{
          st.running=false; st.air=true; SND.sfx("jump"); const y0=platY(i), y1=platY(i+1);
          tween(520, p=>{ st.ax=edge+(jumpTo-edge)*p; st.ay=y0+(y1-y0)*p - Math.sin(p*Math.PI)*120;
            const c=st.coins[i]; if(c && !c.got && Math.abs(st.ax-c.x)<20){ c.got=true; SND.sfx("coin"); } }, ()=>{
            st.air=false; SND.sfx("land"); st.running=true;
            tween(Math.max(250,(stopX-jumpTo)*3), p=>{ st.ax=jumpTo+(stopX-jumpTo)*p; st.ay=y1; }, ()=>{ st.running=false; done&&done(); });
          });
        });
      }};
    },
    startPos(){ st.ax = gateX(0)-40; st.cam = st.ax - W*0.32; },
  };
}

/* ------------------------------ HUD ------------------------------ */
function hud(back){
  return `<div class="hud">${back?`<button class="btn small white" data-nav="${back}">← ${back==="hub"?"Map":"Back"}</button>`:""}
    <div class="me"><span id="hudAv"></span><b>${T.esc(S.look&&S.look.name||"Player")}</b></div>
    <span class="pill"><span class="coin"></span><span id="coinN">${S.coins}</span></span>
    <span class="pill" title="Weekly goal: 3 days">${T.ring(T.weekCount(S),3,"#3ddc84","#e1e8f0")} ${Math.min(T.weekCount(S),7)}/3 days</span>
    <button class="iconbtn" data-menu aria-label="Menu">☰</button></div>`;
}
function wireHud(){
  const h=$("#hudAv"); if(h){ const c=avatarCanvas(S.look,1.2,26,46); c.style.width="40px"; c.style.height="48px"; h.appendChild(c); }
  document.querySelectorAll("[data-nav]").forEach(b=>b.onclick=()=>{ SND.sfx("pop"); go(b.dataset.nav); });
  const m=document.querySelector("[data-menu]"); if(m) m.onclick=menu;
}
function addCoins(n, el){
  S.coins += n; const c=$("#coinN"); if(c){ c.textContent=S.coins; c.parentElement.animate([{transform:"scale(1.3)"},{transform:"scale(1)"}],{duration:250}); }
  SND.sfx("coin");
}

/* ------------------------------ screens ------------------------------ */
let screen="title", arg=null, activeCourse=null;
function go(s, a){ if(activeCourse){ activeCourse.stop(); activeCourse=null; } Speaking.stopMic(); screen=s; arg=a; scrollTo(0,0); render(); }
function render(){ ({title, maker, hub, wardrobe, pet, speak, boss}[screen] || hub)(arg); }

function title(){
  app.innerHTML = `<div class="title"><canvas class="bg" id="bg"></canvas>
    <h1 class="bubble bounce">SKY<br><span>DASH</span></h1>
    <div class="sub">Run. Jump. Answer. Unlock everything!</div>
    <button class="btn big pink" id="play">▶ PLAY</button>
    <div style="margin-top:16px"><button class="btn small white" id="install" hidden>⬇ Install on this laptop</button></div></div>`;
  const cv=$("#bg"); const c=cv.getContext("2d"); let t0=performance.now(); let alive=true;
  const L = S.look || {...defaultLook(), hat:"cap", back:"cape"};
  const loop=(ts)=>{ if(!alive||!document.body.contains(cv)) return; cv.width=innerWidth; cv.height=innerHeight; c.imageSmoothingEnabled=false; const t=(ts-t0)/1000;
    const g=c.createLinearGradient(0,0,0,cv.height); g.addColorStop(0,"#57b8ff"); g.addColorStop(1,"#d7f2ff"); c.fillStyle=g; c.fillRect(0,0,cv.width,cv.height);
    c.fillStyle="rgba(255,255,255,.85)"; for(let i=0;i<8;i++){ const x=((i*260+t*20)%(cv.width+300))-150, y=60+(i*71)%220; c.fillRect(x,y,90,24); c.fillRect(x+20,y-14,50,16); }
    for(let i=0;i<5;i++){ const ix=(i+.5)*cv.width/5, iy=cv.height-120-Math.sin(t*1.5+i)*10-(i%2)*40; c.fillStyle="#6b3a2a"; c.fillRect(ix-80,iy,160,40); c.fillStyle="#3ddc84"; c.fillRect(ix-80,iy,160,12); c.fillStyle="#16213a"; c.fillRect(ix-80,iy,160,3);}
    drawAvatar(c, cv.width*0.1, cv.height-120-Math.sin(t*1.5+0)*10-Math.abs(Math.sin(t*4))*40, L, {u:4, t, air:true});
    requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  $("#play").onclick=()=>{ alive=false; SND.unlock(); SND.sfx("fanfare"); SND.music("bouncy"); go(S.look?"hub":"maker"); };
  T.setupInstall($("#install"));
}

/* avatar maker (also used for free colour choices) */
function maker(){
  const L = S.look ? {...S.look} : defaultLook(); const first=!S.look;
  const colourRow=(key,list,label)=>`<div style="margin-bottom:10px"><b>${label}</b><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px">${list.map((c,i)=>`<button class="item ${L[key]===i?"on":""}" data-c="${key}" data-i="${i}" style="padding:3px;width:44px;height:44px"><div style="width:100%;height:100%;background:${c};border-radius:8px"></div></button>`).join("")}</div></div>`;
  app.innerHTML = `<div class="wrap"><div class="card" style="margin-top:16px"><h2 class="bubble" style="font-size:34px;margin:0 0 10px">${first?"Make your character!":"Change colours"}</h2>
    <div class="maker"><div class="preview" id="pv"></div><div>
      <div style="margin-bottom:10px"><b>Your player name (a nickname is great)</b><input type="text" id="nm" maxlength="14" value="${T.esc(L.name||"")}" placeholder="e.g. Zoom"></div>
      ${colourRow("skin",SKIN,"Skin")}${colourRow("hairCol",HAIRCOL,"Hair colour")}${colourRow("shirt",COLOURS,"Top colour")}${colourRow("pants",COLOURS,"Pants colour")}
      <p style="font-weight:700">Faces, hair styles, hats, wings, trails and more are in the <b>Wardrobe</b>. Earn coins by opening gates!</p>
      <button class="btn green big" id="done">${first?"Let's go! →":"Save"}</button></div></div></div></div>`;
  let t0=performance.now(); const pv=$("#pv"); const [c,x]=P.canvas(220,280); pv.appendChild(c);
  const loop=ts=>{ if(!document.body.contains(c)) return; x.clearRect(0,0,220,280); drawAvatar(x,110,270,L,{u:6,t:(ts-t0)/1000}); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  app.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{ L[b.dataset.c]=+b.dataset.i; SND.sfx("pop"); app.querySelectorAll(`[data-c="${b.dataset.c}"]`).forEach(z=>z.classList.toggle("on",z===b)); });
  $("#done").onclick=()=>{ L.name=$("#nm").value.trim().slice(0,14); S.look=L; save(); SND.sfx("unlock"); if(first){ go("hub"); welcome(); } else go("hub"); };
}
function welcome(){
  const sh=sheet(`<div class="card"><h2 style="margin-top:0">Welcome to Sky Dash, ${T.esc(S.look.name||"player")}! 🎉</h2>
    <ul style="font-size:17px;line-height:1.7;font-weight:600"><li>Each <b>gate</b> opens when you answer its question.</li>
    <li>Stuck? Press 💡 for a hint. Wrong answers just mean <b>"not yet"</b>: try again!</li>
    <li>Press 🔊 to hear any question read out loud.</li>
    <li>Earn <b>coins</b> to buy outfits, hats, wings and trails in the Wardrobe.</li>
    <li>You have a <b>mystery egg</b> 🥚! Read stories in the Reading Jungle to hatch it.</li>
    <li>Try to play <b>3 days a week</b>. Missing a day is totally fine.</li></ul>
    <div style="text-align:right"><button class="btn pink" id="ok">Got it!</button></div></div>`);
  sh.querySelector("#ok").onclick=()=>{ closeSheet(); SND.sfx("pop"); };
}

function hub(){
  const done = S.today.date===T.today() && S.today.done;
  const bossOpen = !S.bosses.some(b=>b.week===weekKey());
  app.innerHTML = `<div class="wrap">${hud()}
    <div class="today"><div style="font-size:52px" class="bounce">${done?"🏆":"🏁"}</div><div class="t"><h2>${done?"Today's run complete!":"Today's run"}</h2>
      <p>${done?"Amazing! Play any world for more coins, or visit the Wardrobe.":"Warm-up gates → learn a new trick → race the course. About 15 minutes."}</p></div>
      ${done?"":`<button class="btn big green" id="today">GO!</button>`}</div>
    <h3 class="sec bubble">Worlds</h3><div class="worlds" id="worlds"></div>
    <div class="places">
      <button class="place" data-go="wardrobe"><span class="ic">👕</span><span><b>Wardrobe</b><small>Outfits, hats, wings, trails</small></span></button>
      <button class="place" data-go="pet"><span id="petIc"></span><span><b>${S.pet.type?T.esc(S.pet.name||PETS[S.pet.type].name):"Mystery egg"}</b><small>${S.pet.type?"Level "+petLevel():`Read ${Math.max(0,3-S.readingCount)} more to hatch!`}</small></span></button>
      <button class="place" data-go="speak"><span class="ic">🎤</span><span><b>Star Stage</b><small>${(S.speak.done||[]).length}/8 steps</small></span></button>
      <button class="place" data-go="boss"><span class="ic">👾</span><span><b>Boss Course</b><small>${bossOpen?"Weekly challenge: ready!":"Done this week ✓"}</small></span></button>
    </div></div>`;
  wireHud();
  const pc=document.createElement("canvas"); pc.width=60; pc.height=50; pc.style.width="46px"; drawPet(pc.getContext("2d"),32,46,S.pet.type,petLevel(),0,2.4); $("#petIc").appendChild(pc);
  const W=$("#worlds");
  WORLDS.forEach(w=>{
    const b=document.createElement("button"); b.className="world"; const stars=S.worldStars[w.id]||0;
    const cv=document.createElement("canvas"); cv.width=300; cv.height=120; const x=cv.getContext("2d"); x.imageSmoothingEnabled=false;
    const g=x.createLinearGradient(0,0,0,120); g.addColorStop(0,w.sky[0]); g.addColorStop(1,w.sky[1]); x.fillStyle=g; x.fillRect(0,0,300,120);
    x.fillStyle="rgba(255,255,255,.8)"; x.fillRect(30,20,60,14); x.fillRect(200,34,50,12);
    [[20,86,110],[160,70,120]].forEach(([px,py,pw])=>{ x.fillStyle=w.plat; x.fillRect(px,py,pw,60); x.fillStyle=w.top; x.fillRect(px,py,pw,10); x.fillStyle="#16213a"; x.fillRect(px,py,pw,3); });
    x.fillStyle="#16213a"; x.fillRect(118,40,8,46); x.fillRect(150,40,8,46); x.fillStyle="rgba(139,92,246,.7)"; x.fillRect(126,44,24,42);
    drawAvatar(x, 70, 86, S.look||defaultLook(), {u:1.5});
    b.innerHTML=`<div class="info"><b>${w.name}</b><small>${w.blurb}</small><span class="stars">${"⭐".repeat(stars)}${"☆".repeat(3-stars)}</span></div>`;
    b.prepend(cv); b.onclick=()=>{ SND.sfx("whoosh"); startCourse({world:w}); };
    W.appendChild(b);
  });
  app.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>{ SND.sfx("pop"); go(b.dataset.go); });
  const tb=$("#today"); if(tb) tb.onclick=startToday;
}

/* ------------------------------ running a course ------------------------------ */
function countAnswer(){ const d=T.today(); if(S.answeredToday.d!==d) S.answeredToday={d,n:0}; S.answeredToday.n++; if(S.answeredToday.n>=5) T.markDay(S); }
function feedPet(q, r){
  if(q.zone!=="jungle") return null;
  S.readingCount++; const before=petLevel();
  if(!S.pet.type){ if(S.readingCount>=3) return "hatch"; return "egg"; }
  S.pet.xp += r.first?2:1; return petLevel()>before ? "levelup" : "fed";
}
function hatch(){
  return new Promise(res=>{
    SND.sfx("hatch"); confetti(80);
    const sh=sheet(`<div class="card" style="text-align:center"><h2 style="margin-top:0">🥚 Your egg is hatching!</h2><p style="font-weight:700">Choose your new pet:</p>
      <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">${Object.entries(PETS).map(([k,p])=>`<button class="item" data-p="${k}" style="width:110px"><canvas width="90" height="70"></canvas>${p.name}</button>`).join("")}</div>
      <p><b>Name your pet:</b> <input type="text" id="pn" maxlength="12" style="font:inherit;font-weight:800;padding:6px;border:3px solid #16213a;border-radius:10px" placeholder="e.g. Biscuit"></p>
      <button class="btn pink" id="ok" disabled>Hatch!</button></div>`);
    let pick=null;
    sh.querySelectorAll("[data-p]").forEach(b=>{ const cv=b.querySelector("canvas"); drawPet(cv.getContext("2d"),45,66,b.dataset.p,1,0,3.6); b.onclick=()=>{ pick=b.dataset.p; SND.sfx("pop"); sh.querySelectorAll("[data-p]").forEach(z=>z.classList.toggle("on",z===b)); sh.querySelector("#ok").disabled=false; }; });
    sh.querySelector("#ok").onclick=()=>{ S.pet.type=pick; S.pet.name=sh.querySelector("#pn").value.trim().slice(0,12)||PETS[pick].name; S.pet.xp=0; save(); SND.sfx("fanfare"); celebrate("🎉"); closeSheet(); res(); };
  });
}
/* opts: {world, items:[{q, phase}], title, test, mode, onFinish} */
async function startCourse(opts){
  const w = opts.world || WORLDS[0];
  let items = opts.items;
  if(!items){ const sk=SKILLS.filter(s=>s.zone===w.id); items=[]; for(let i=0;i<8;i++){ items.push({q:T.makeQuestion(S, sk[i%sk.length])}); } items=T.shuffle(items); }
  const n = items.length;
  app.innerHTML = `<div class="wrap">${hud("hub")}
    <div class="course"><canvas id="cv"></canvas><div class="top"><span class="pill" style="font-size:14px">${T.esc(opts.title||w.name)}</span><div class="gates" id="gates"></div></div></div>
    <div class="qzone" id="qz"></div></div>`;
  wireHud();
  const course = Course($("#cv"), w, n); activeCourse = course; course.startPos();
  const gates = ()=>{ $("#gates").innerHTML = [...Array(n)].map((_,k)=>`<span class="${k<idx?"on":k===idx?"cur":""}"></span>`).join(""); };
  let idx=0, firstTries=0, coinsEarned=0;
  const ask = () => new Promise(res=>{
    gates();
    const it=items[idx]; const q=it.q; window.__curQ=q;
    const qz=$("#qz"); if(!qz) return res(null);
    const head = (it.phase==="warm"?"🔥 Warm-up · ":it.phase==="learn"?"⭐ New trick · ":"") + `Gate ${idx+1} of ${n} · ${q.skillName}`;
    T.ask(q, {mount:qz, head, kindClass: opts.test?"boss":(q.zone||w.id), state:S, readAloud:true, autoRead:S.settings.autoRead, test:opts.test, close:false,
      rewardText:(first)=>`+${first?10:5} 🪙`, doneLabel: idx<n-1?"Open the gate! →":"Finish! 🏁", praiseIcon:"🎉",
      onDone:r=>res(r)});
    qz.querySelectorAll(".qopt,.qcheck").forEach(b=>b.addEventListener("click",()=>setTimeout(()=>{ const m=qz.querySelector(".qmsg"); if(m.classList.contains("yes")) SND.sfx("right"); else if(m.classList.contains("notyet")) SND.sfx("notyet"); },10)));
    setTimeout(()=>qz.scrollIntoView({behavior:"smooth", block:"nearest"}),50);
  });
  while(idx<n){
    const r = await ask(); if(!r || screen!=="hub" && !activeCourse) return;
    const q=items[idx].q;
    T.record(S,q,{first:r.first, hints:r.hints, tries:r.tries}); countAnswer();
    const ok = opts.test ? r.correct : true;
    if(r.first) firstTries++;
    const c = opts.test ? (r.correct?10:3) : (r.first?10:5); coinsEarned+=c; addCoins(c);
    const fed = feedPet(q, r); save();
    $("#qz").innerHTML = "";
    if(fed==="hatch"){ await hatch(); }
    else if(fed==="levelup"){ toast(`🍖 ${T.esc(S.pet.name)} grew to level ${petLevel()}!`); SND.sfx("unlock"); }
    else if(fed==="fed"){ toast(`🍎 You fed ${T.esc(S.pet.name)}! Yum!`, 1600); SND.sfx("munch"); }
    else if(fed==="egg"){ toast(`🥚 The egg wiggled! ${3-S.readingCount} more to hatch.`, 1800); }
    await new Promise(res=>course.advance(res));
    idx++;
  }
  gates();
  // finish!
  const stars = opts.test ? Math.max(1, Math.round(firstTries/n*3)) : 1 + (firstTries>=Math.ceil(n*0.6)?1:0) + (firstTries>=Math.ceil(n*0.85)?1:0);
  const bonus = opts.mode==="boss" ? 50 : 20; addCoins(bonus); coinsEarned+=bonus;
  if(opts.world && !opts.mode) S.worldStars[w.id] = Math.max(S.worldStars[w.id]||0, stars);
  T.markDay(S); opts.onFinish && opts.onFinish({stars, firstTries}); save();
  SND.sfx("fanfare"); confetti(); celebrate("⭐".repeat(stars));
  const msg = stars===3 ? "SUPERSTAR run!" : stars===2 ? "Awesome run!" : "You finished the course! Every run makes you stronger.";
  const sh=sheet(`<div class="card" style="text-align:center"><h2 style="margin-top:0;font-size:30px">🏁 Course complete!</h2><div style="font-size:48px">${"⭐".repeat(stars)}${"☆".repeat(3-stars)}</div>
    <p style="font-size:20px;font-weight:900">${msg}</p><p style="font-weight:700">${firstTries} of ${n} gates on the first try · +${coinsEarned} 🪙</p>
    <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><button class="btn white" id="map">Map</button><button class="btn pink" id="shop">Spend coins 👕</button>${opts.world&&!opts.mode?`<button class="btn green" id="again">Run again</button>`:""}</div></div>`);
  sh.querySelector("#map").onclick=()=>{ closeSheet(); go("hub"); };
  sh.querySelector("#shop").onclick=()=>{ closeSheet(); go("wardrobe"); };
  const ag=sh.querySelector("#again"); if(ag) ag.onclick=()=>{ closeSheet(); startCourse({world:w}); };
}

async function startToday(){
  const core = SKILLS;
  const focus = T.chooseFocus(S, core);
  const w = WORLDS.find(w=>w.id===focus.zone);
  const ex = T.makeQuestion(S, focus, {level:1});
  const go2 = await new Promise(res=>{
    const sh=sheet(`<div class="card"><h2 style="margin-top:0">⭐ Today's new trick: ${T.esc(focus.name)}</h2>
      <p style="font-weight:700">Watch how it's done:</p>
      ${ex.passage?`<div class="qpassage">${T.esc(ex.passage).replace(/\n/g,"<br>")}</div>`:""}
      ${ex.svg||""}<div class="qtext" style="font-size:19px">${T.esc(ex.q).replace(/\n/g,"<br>")}</div>
      <p style="font-size:18px"><b>Answer:</b> ${T.esc(ex.type==="mc"?ex.opts[ex.a]:(ex.pre||"")+ex.a+" "+(ex.unit||""))}</p>
      <div class="qhint worked">📘 ${T.esc(ex.worked).replace(/\n/g,"<br>")}</div>
      <p style="font-weight:700">Your run: 3 warm-up gates, then 5 gates with today's trick.</p>
      <div style="display:flex;justify-content:space-between"><button class="btn white" id="no">Later</button><button class="btn green big" id="yes">Start the run!</button></div></div>`);
    sh.querySelector("#yes").onclick=()=>{ closeSheet(); res(true); }; sh.querySelector("#no").onclick=()=>{ closeSheet(); res(false); };
    if(T.canSpeak) { const b=document.createElement("button"); b.className="qspeak"; b.textContent="🔊"; b.onclick=()=>T.speak(`Today's new trick: ${focus.name}. ${ex.q}. The answer is ${ex.type==="mc"?ex.opts[ex.a]:ex.a}. ${ex.worked}`); sh.querySelector("h2").prepend(b); }
  });
  if(!go2) return;
  const items = T.buildSession(S, SKILLS, focus, {warm:3, learn:5});
  S.sessions.push({d:T.today(), focus:focus.id}); save();
  startCourse({world:w, items, title:"Today's run", mode:"today", onFinish:()=>{ S.today={date:T.today(), done:true}; }});
}

/* ------------------------------ wardrobe / shop ------------------------------ */
function wardrobe(cat="face"){
  const L=S.look; const cats={face:"Faces",hair:"Hair",hat:"Hats",pattern:"Shirt designs",back:"Backs",trail:"Trails"};
  app.innerHTML = `<div class="wrap">${hud("hub")}<div class="card"><h2 class="bubble" style="font-size:32px;margin:0 0 10px">Wardrobe</h2>
    <div class="maker"><div class="preview" id="pv"></div><div>
      <div class="tabs">${Object.entries(cats).map(([k,v])=>`<button data-t="${k}" class="${k===cat?"on":""}">${v}</button>`).join("")}<button data-colours>🎨 Colours</button></div>
      <div class="items" id="items"></div>
      <p style="font-size:14px;font-weight:700;opacity:.75">Tap to try on. Items with a price need coins: open gates to earn them!</p></div></div></div></div>`;
  wireHud();
  let t0=performance.now(); const pv=$("#pv"); const [c,x]=P.canvas(220,280); pv.appendChild(c); let preview={...L};
  const loop=ts=>{ if(!document.body.contains(c)) return; x.clearRect(0,0,220,280); const tt=(ts-t0)/1000; drawPet(x,40,272,S.pet.type,petLevel(),tt,3);
    if(preview.trail!=="none"){ for(let k=0;k<8;k++){ x.globalAlpha=.6; x.fillStyle = preview.trail==="rainbow"?COLOURS[k%7]:preview.trail==="fire"?["#ff5a3d","#ff9f1c","#ffd23f"][k%3]:preview.trail==="hearts"?"#ff5fa2":preview.trail==="bubbles"?"#bfe9ff":"#ffd23f"; x.fillRect(60-k*6, 200+Math.sin(tt*4+k)*10, 6,6);} x.globalAlpha=1; }
    drawAvatar(x,120,270,preview,{u:6,t:tt}); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  const list=$("#items");
  ITEMS[cat].forEach(([id,name,price])=>{
    const own = owns(cat,id), on = L[cat]===id;
    const b=document.createElement("button"); b.className="item"+(on?" on":"")+(own?"":" locked");
    const mini={...L, [cat]:id}; const cv=avatarCanvas(mini,1.6,26,46);
    b.appendChild(cv); b.insertAdjacentHTML("beforeend", `<div>${name}</div><div class="price">${own?(on?"Wearing ✓":"Owned"):`<span class="coin"></span>${price}`}</div>`);
    b.onmouseenter=()=>{ preview={...L,[cat]:id}; };
    b.onclick=()=>{
      if(own){ L[cat]=id; S.look=L; save(); SND.sfx("pop"); wardrobe(cat); return; }
      preview={...L,[cat]:id};
      if(S.coins<price){ SND.sfx("notyet"); toast(`You need ${price-S.coins} more coins for ${name}. Open more gates! 🪙`); return; }
      const sh=sheet(`<div class="card" style="text-align:center"><h2 style="margin-top:0">Buy ${name}?</h2><p style="font-size:20px;font-weight:900">${price} 🪙</p><p>You have ${S.coins} coins.</p><button class="btn white" id="n">Not now</button> <button class="btn green" id="y">Buy it!</button></div>`);
      sh.querySelector("#n").onclick=closeSheet;
      sh.querySelector("#y").onclick=()=>{ S.coins-=price; S.owned.push(cat+":"+id); L[cat]=id; S.look=L; save(); closeSheet(); SND.sfx("unlock"); confetti(40); toast(`✨ ${name} unlocked!`); wardrobe(cat); };
    };
    list.appendChild(b);
  });
  app.querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>{ SND.sfx("pop"); wardrobe(b.dataset.t); });
  app.querySelector("[data-colours]").onclick=()=>go("maker");
}

/* ------------------------------ pet ------------------------------ */
function pet(){
  const has=!!S.pet.type; const lvl=petLevel(); const into=(S.pet.xp||0)%5;
  app.innerHTML = `<div class="wrap">${hud("hub")}<div class="card"><div class="petcard"><canvas id="pc" width="240" height="200"></canvas><div>
    <h2 style="margin:0">${has?T.esc(S.pet.name):"Mystery egg"}</h2>
    ${has?`<p style="font-weight:800">Level ${lvl} ${PETS[S.pet.type].name}${lvl>=5?" · 👑 wearing a crown!":""}</p><div class="petbar"><i style="width:${into/5*100}%"></i></div><p>Feed ${T.esc(S.pet.name)} by answering reading questions in the <b>Reading Jungle</b>. Every 5 snacks = level up! At level 5 your pet gets a crown.</p>`
         :`<p style="font-weight:700">Answer ${Math.max(0,3-S.readingCount)} more reading question${3-S.readingCount===1?"":"s"} in the Reading Jungle to hatch it!</p>`}
    <button class="btn green" id="jungle">Go to Reading Jungle 🌴</button></div></div></div></div>`;
  wireHud();
  const cv=$("#pc"); const x=cv.getContext("2d"); x.imageSmoothingEnabled=false; let t0=performance.now();
  const loop=ts=>{ if(!document.body.contains(cv)) return; x.clearRect(0,0,240,200); x.fillStyle="#bfe9ff"; x.fillRect(0,0,240,200); x.fillStyle="#3ddc84"; x.fillRect(0,170,240,30); drawPet(x,120,172,S.pet.type,lvl,(ts-t0)/1000,7); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  cv.onclick=()=>{ SND.sfx(has?"pop":"hatch"); };
  $("#jungle").onclick=()=>startCourse({world:WORLDS.find(w=>w.id==="jungle")});
}

/* ------------------------------ speaking ------------------------------ */
function speak(){
  app.innerHTML = `<div class="wrap">${hud("hub")}<div class="stagebox" id="stage"></div></div>`;
  wireHud();
  Speaking.open({mount:$("#stage"), content:window.SPEAK5, state:S.speak, save,
    reward:(i,first)=>{ const c=first?30:10; addCoins(c); T.markDay(S); save(); return `+${c} 🪙`; },
    audience:k=>{ const looks=[0,1,2,3,4].map(j=>({...defaultLook(), skin:(j*3+k)%6, shirt:(k*5+j)%12, hair:["short","spiky","long","bun","curly"][(k+j)%5], hairCol:(k*2)%8, face:["smile","grin","stars","smile","wink"][k%5]})); const c=avatarCanvas(looks[k%5],2,26,46); c.style.width="64px"; c.style.height="113px"; return c; },
    onBack:()=>go("hub")});
}

/* ------------------------------ boss course ------------------------------ */
function boss(){
  const done=S.bosses.some(b=>b.week===weekKey()); const last=S.bosses.slice(-3).reverse();
  app.innerHTML = `<div class="wrap">${hud("hub")}<div class="card" style="background:linear-gradient(#2b2d42,#5b3fa8);color:#fff">
    <h2 class="bubble" style="font-size:34px;margin:0">👾 Boss Course</h2>
    <p style="font-weight:700;font-size:17px">Once a week, take on the Boss Course: 10 gates mixing everything you've learned, <b>one try each</b>, like a real test. Finishing earns <b>50 bonus coins</b>${done?"":" and a special Boss Trophy"}! It doesn't matter how many you get right.</p>
    <label style="display:flex;gap:8px;align-items:center;font-weight:700"><input type="checkbox" id="tm" style="width:22px;height:22px"> Show a clock (optional, like the real NAPLAN test)</label>
    <p><button class="btn pink big" id="go">${done?"Practice run":"Fight the boss!"}</button></p>
    ${last.length?`<p style="font-weight:700">Recent: ${last.map(b=>`${b.d}: ${b.score}/10`).join(" · ")}</p>`:""}</div></div>`;
  wireHud();
  $("#go").onclick=()=>{
    const seen=SKILLS.filter(s=>S.skills[s.id]&&S.skills[s.id].seen>0); const pool=seen.length>=4?seen:SKILLS;
    const picks=T.shuffle(pool); const items=[]; for(let i=0;i<10;i++){ const s=picks[i%picks.length]; items.push({q:T.makeQuestion(S,s)}); }
    const t0=Date.now(); const timed=$("#tm").checked;
    if(timed){ const iv=setInterval(()=>{ const el=document.querySelector(".course .top .pill"); if(!el){ clearInterval(iv); return; } el.textContent=`👾 Boss · ⏱ ${Math.floor((Date.now()-t0)/60000)}:${String(Math.floor((Date.now()-t0)/1000)%60).padStart(2,"0")}`; },1000); }
    startCourse({world:WORLDS[7], items, title:"👾 Boss Course", test:true, mode:"boss", onFinish:({firstTries})=>{ if(!done){ S.bosses.push({week:weekKey(), d:T.today(), score:firstTries}); if(!S.owned.includes("hat:crown") && firstTries>=8){ S.owned.push("hat:crown"); setTimeout(()=>toast("👑 Boss reward: you unlocked the Crown!",4000),2500); } } else S.bosses.push({week:"practice", d:T.today(), score:firstTries}); }});
  };
}

/* ------------------------------ menu ------------------------------ */
function menu(){
  const st=Sound.settings;
  const sh=sheet(`<div class="card"><h2 style="margin-top:0">Menu</h2><div style="display:grid;gap:10px">
    <button class="btn" id="look">🎨 Change colours & name</button>
    <button class="btn white" id="read">${S.settings.autoRead?"🔊 Read questions aloud automatically: ON":"🔈 Read questions aloud automatically: OFF"}</button>
    <button class="btn white" id="sfx">${st.sfx?"🔊 Sound effects: on":"🔇 Sound effects: off"}</button>
    <button class="btn white" id="mus">${st.music?"🎵 Music: on":"🎵 Music: off"}</button>
    <a class="btn white" style="text-align:center;text-decoration:none" href="../parent.html">👪 Grown-ups: progress report</a>
    <button class="btn white" id="backup">💾 Backup / move to another laptop</button>
    <a class="btn white" style="text-align:center;text-decoration:none" href="../">🏠 Home</a></div>
    <div style="text-align:right;margin-top:12px"><button class="btn pink" id="c">Close</button></div></div>`);
  sh.querySelector("#c").onclick=closeSheet;
  sh.querySelector("#look").onclick=()=>{ closeSheet(); go("maker"); };
  sh.querySelector("#read").onclick=()=>{ S.settings.autoRead=!S.settings.autoRead; save(); menu(); };
  sh.querySelector("#sfx").onclick=()=>{ Sound.toggle("sfx"); menu(); };
  sh.querySelector("#mus").onclick=()=>{ Sound.toggle("music"); menu(); };
  sh.querySelector("#backup").onclick=()=>{ save(); const code=T.backupCode(KEY);
    const s2=sheet(`<div class="card"><h2 style="margin-top:0">💾 Backup</h2><p>Progress is saved on this laptop. Copy this code somewhere safe to keep a backup or move to another laptop.</p><textarea id="code" style="width:100%;height:120px;font-size:11px">${code}</textarea>
      <div style="display:flex;gap:8px;justify-content:space-between;margin-top:8px"><button class="btn white" id="copy">Copy</button><button class="btn" id="restore">Restore from code</button><button class="btn white" id="c">Close</button></div></div>`);
    s2.querySelector("#copy").onclick=()=>{ navigator.clipboard&&navigator.clipboard.writeText(code); toast("Copied!"); };
    s2.querySelector("#restore").onclick=()=>{ try{ T.restoreCode(KEY, s2.querySelector("#code").value); location.reload(); }catch(e){ toast("That code didn't work."); } };
    s2.querySelector("#c").onclick=closeSheet; };
}

render();
})();
