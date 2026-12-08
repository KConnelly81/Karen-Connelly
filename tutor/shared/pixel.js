/* Original pixel art, drawn in code. Block textures are 16×16 and generated
   from a seeded pattern so they look hand-made but stay consistent. */
(function(){
const cache = {};
function rng(seed){ let s = seed>>>0 || 1; return ()=>{ s ^= s<<13; s ^= s>>>17; s ^= s<<5; return ((s>>>0)%10000)/10000; }; }
function hex(h){ let t=h.slice(1); if(t.length===3) t=t.split("").map(c=>c+c).join(""); const n=parseInt(t,16); return [n>>16&255, n>>8&255, n&255]; }
function shade(h, f){ const [r,g,b]=hex(h); const c=v=>Math.max(0,Math.min(255,Math.round(v*f))); return `rgb(${c(r)},${c(g)},${c(b)})`; }
function canvas(w,h){ const c=document.createElement("canvas"); c.width=w; c.height=h; const x=c.getContext("2d"); x.imageSmoothingEnabled=false; return [c,x]; }

/* base speckled fill */
function speckle(x, base, seed, amt=.35, spread=.18){
  const r=rng(seed);
  for(let i=0;i<16;i++) for(let j=0;j<16;j++){ const v=r(); x.fillStyle = shade(base, 1 + (v<amt ? (r()-.5)*spread*2 : 0) - (v>.92?.12:0)); x.fillRect(i,j,1,1); }
}
function bevel(x, base){
  x.fillStyle = shade(base,1.25); x.fillRect(0,0,16,1); x.fillRect(0,0,1,16);
  x.fillStyle = shade(base,.62); x.fillRect(0,15,16,1); x.fillRect(15,0,1,16);
}
function ore(x, col, seed, n=5){
  const r=rng(seed+99);
  for(let k=0;k<n;k++){ const cx=2+Math.floor(r()*11), cy=2+Math.floor(r()*11);
    x.fillStyle=shade(col,.7); x.fillRect(cx,cy,3,2); x.fillStyle=col; x.fillRect(cx,cy,2,2); x.fillStyle=shade(col,1.35); x.fillRect(cx,cy,1,1); }
}

const TEX = {
  grass(x,s){ speckle(x,"#7a5230",s,.5,.2); const r=rng(s); x.fillStyle="#5fbf3f"; x.fillRect(0,0,16,4); for(let i=0;i<16;i++){ const d=Math.floor(r()*3); x.fillStyle = r()<.5?"#4fa834":"#6fd24a"; x.fillRect(i,0,1,4+d); } x.fillStyle="#8ae35c"; for(let i=0;i<16;i+=3) x.fillRect(i,0,1,1); },
  dirt(x,s){ speckle(x,"#7a5230",s,.55,.22); },
  stone(x,s){ speckle(x,"#8b8b8b",s,.55,.2); const r=rng(s+5); x.fillStyle="#6e6e6e"; for(let k=0;k<4;k++){ const a=Math.floor(r()*14), b=Math.floor(r()*14); x.fillRect(a,b,3,1); } },
  num(x,s){ TEX.stone(x,s); ore(x,"#ff9b3d",s,5); },          // copper-orange "number ore"
  word(x,s){ speckle(x,"#3d63c9",s,.5,.2); x.fillStyle="#2a4aa0"; for(let j=3;j<16;j+=4){ x.fillRect(0,j,16,1); } for(let j=0;j<16;j+=4){ const off=(j/4)%2?4:0; for(let i=off;i<16;i+=8) x.fillRect(i,j,1,4); } x.fillStyle="#bcd2ff"; x.fillRect(5,5,6,1); x.fillRect(5,7,4,1); x.fillRect(5,9,5,1); }, // blue rune bricks
  sci(x,s){ speckle(x,"#4f8f5a",s,.55,.25); const r=rng(s+3); for(let k=0;k<7;k++){ x.fillStyle=r()<.5?"#7ed957":"#2f6b3a"; x.fillRect(Math.floor(r()*15),Math.floor(r()*15),2,1); } x.fillStyle="#d6ff8f"; x.fillRect(7,6,2,2); x.fillStyle="#9be35c"; x.fillRect(6,8,4,1); }, // mossy specimen stone
  cry(x,s){ speckle(x,"#3a2a52",s,.6,.25); const r=rng(s+7); for(let k=0;k<3;k++){ const cx=2+Math.floor(r()*10), cy=3+Math.floor(r()*9); x.fillStyle="#7b3fc4"; x.fillRect(cx,cy,3,4); x.fillStyle="#c88cff"; x.fillRect(cx+1,cy-1,1,4); x.fillStyle="#fff"; x.fillRect(cx+1,cy,1,1);} },
  locked(x,s){ speckle(x,"#231d2b",s,.6,.3); x.fillStyle="#3c3150"; for(let k=0;k<6;k++){ x.fillRect((k*5)%15,(k*7)%15,2,1);} },
  bedrock(x,s){ speckle(x,"#333",s,.7,.5); },
  planks(x,s){ speckle(x,"#b5834a",s,.4,.12); x.fillStyle="#8a5f30"; [3,7,11,15].forEach(j=>x.fillRect(0,j,16,1)); x.fillRect(5,0,1,4); x.fillRect(12,4,1,4); x.fillRect(3,8,1,4); x.fillRect(10,12,1,4); },
  log(x,s){ speckle(x,"#6b4423",s,.5,.2); x.fillStyle="#4d2f16"; [2,6,10,13].forEach(i=>x.fillRect(i,0,1,16)); },
  leaves(x,s){ speckle(x,"#3f9a35",s,.7,.35); const r=rng(s); x.fillStyle="#2b6e24"; for(let k=0;k<14;k++) x.fillRect(Math.floor(r()*16),Math.floor(r()*16),1,1); },
  brick(x,s){ speckle(x,"#b0503a",s,.4,.15); x.fillStyle="#d9cbb5"; for(let j=3;j<16;j+=4) x.fillRect(0,j,16,1); for(let j=0;j<16;j+=4){ const off=(j/4)%2?4:0; for(let i=off;i<16;i+=8) x.fillRect(i,j,1,3);} },
  glass(x,s){ x.fillStyle="rgba(200,235,255,.45)"; x.fillRect(0,0,16,16); x.fillStyle="#e9f7ff"; x.fillRect(0,0,16,1); x.fillRect(0,0,1,16); x.fillRect(0,15,16,1); x.fillRect(15,0,1,16); x.fillStyle="#fff"; x.fillRect(3,3,1,3); x.fillRect(4,3,2,1); },
  sand(x,s){ speckle(x,"#e3cf8c",s,.5,.12); },
  water(x,s){ x.fillStyle="#3a7fd9"; x.fillRect(0,0,16,16); const r=rng(s); x.fillStyle="#5c9cf0"; for(let k=0;k<6;k++) x.fillRect(Math.floor(r()*12),Math.floor(r()*16),4,1); },
  metal(x,s){ speckle(x,"#b8c2cc",s,.4,.1); x.fillStyle="#7d8893"; x.fillRect(2,2,1,1); x.fillRect(13,2,1,1); x.fillRect(2,13,1,1); x.fillRect(13,13,1,1); },
  lamp(x,s){ x.fillStyle="#ffde6b"; x.fillRect(0,0,16,16); x.fillStyle="#fff3b0"; x.fillRect(4,4,8,8); x.fillStyle="#c79a1a"; x.fillRect(0,0,16,1); x.fillRect(0,15,16,1); x.fillRect(0,0,1,16); x.fillRect(15,0,1,16); },
  wool(x,s){ speckle(x,"#e8e3da",s,.5,.1); },
  red(x,s){ speckle(x,"#c9473b",s,.4,.12); },
  flower(x,s){ x.clearRect(0,0,16,16); x.fillStyle="#3f9a35"; x.fillRect(7,8,2,8); x.fillRect(5,11,2,1); x.fillStyle="#ffcf4a"; x.fillRect(6,3,4,4); x.fillStyle="#ff6fa8"; x.fillRect(5,4,1,2); x.fillRect(10,4,1,2); x.fillRect(7,2,2,1); x.fillRect(7,7,2,1); },
  fire(x,s){ x.clearRect(0,0,16,16); x.fillStyle="#6b4423"; x.fillRect(2,13,12,3); x.fillStyle="#ff6a00"; x.fillRect(4,6,8,7); x.fillStyle="#ffb000"; x.fillRect(5,8,6,5); x.fillStyle="#fff2a8"; x.fillRect(7,10,2,3); x.fillStyle="#ff6a00"; x.fillRect(6,3,2,3); x.fillRect(9,4,2,2); },
  air(x){ x.clearRect(0,0,16,16); },
  spark(x,s){ speckle(x,"#4a4542",s,.55,.2); const r=rng(s+11); for(let k=0;k<6;k++){ const a=1+Math.floor(r()*13), b=1+Math.floor(r()*13); x.fillStyle="#b8860b"; x.fillRect(a,b,2,2); x.fillStyle="#ffe14a"; x.fillRect(a,b,1,1);} x.fillStyle="#ffe14a"; x.fillRect(3,8,10,1); x.fillRect(7,4,1,9); },
  moon(x,s){ speckle(x,"#1f2b4a",s,.6,.25); x.fillStyle="#9fd8ff"; x.fillRect(5,4,6,8); x.fillStyle="#dff3ff"; x.fillRect(6,5,2,3); x.fillStyle="#5aa7e0"; x.fillRect(9,9,2,3); },
  snow(x,s){ speckle(x,"#8b8b8b",s,.5,.2); const r=rng(s); x.fillStyle="#f4fbff"; x.fillRect(0,0,16,4); for(let i=0;i<16;i++){ x.fillRect(i,0,1,3+Math.floor(r()*3)); } },
  mossbrick(x,s){ TEX.brick(x,s); x.globalAlpha=.6; const r=rng(s+2); x.fillStyle="#4f8f3a"; for(let k=0;k<10;k++) x.fillRect(Math.floor(r()*15),Math.floor(r()*15),2,2); x.globalAlpha=1; },
};
TEX.cry.bevelless = true;

window.Pixel = {
  /* dataURL for a 16×16 block texture (scaled up crisp) */
  tex(kind, seed=1, scale=4){
    const k=`${kind}:${seed}:${scale}`; if(cache[k]) return cache[k];
    const [c,x]=canvas(16,16); (TEX[kind]||TEX.stone)(x, seed*7919+kind.length);
    if(!["glass","flower","fire","air","lamp"].includes(kind)) bevel(x, ({grass:"#7a5230",dirt:"#7a5230",stone:"#8b8b8b",num:"#8b8b8b",word:"#3d63c9",sci:"#4f8f5a",cry:"#3a2a52",locked:"#231d2b",planks:"#b5834a",log:"#6b4423",leaves:"#3f9a35",brick:"#b0503a",sand:"#e3cf8c",water:"#3a7fd9",metal:"#b8c2cc",bedrock:"#333",wool:"#e8e3da",red:"#c9473b",spark:"#4a4542",moon:"#1f2b4a",snow:"#8b8b8b",mossbrick:"#b0503a"})[kind]||"#888");
    const [c2,x2]=canvas(16*scale,16*scale); x2.drawImage(c,0,0,16*scale,16*scale);
    return cache[k]=c2.toDataURL();
  },
  /* raw 16×16 canvas for a block texture (synchronous, for drawing scenes) */
  texCanvas(kind, seed=1){
    const k=`c:${kind}:${seed}`; if(cache[k]) return cache[k];
    const [c,x]=canvas(16,16); (TEX[kind]||TEX.stone)(x, seed*7919+kind.length);
    if(!["glass","flower","fire","air","lamp"].includes(kind)) bevel(x, "#777");
    return cache[k]=c;
  },
  /* draw a structure (array of strings, one char per block) to a canvas, using block textures */
  structure(rows, legend, px=8){
    const h=rows.length, w=Math.max(...rows.map(r=>r.length));
    const [c,x]=canvas(w*px, h*px);
    rows.forEach((row,j)=>[...row].forEach((ch,i)=>{ const kind=legend[ch]; if(!kind) return; const [t,tx]=canvas(16,16); (TEX[kind]||TEX.stone)(tx, (i*31+j*17)+1);
      if(!["glass","flower","fire","air","lamp"].includes(kind)) bevel(tx, "#777");
      x.drawImage(t, i*px, j*px, px, px); }));
    return c;
  },
  /* simple sprite from a string grid and palette */
  sprite(rows, pal, scale=4){
    const h=rows.length, w=rows[0].length; const [c,x]=canvas(w*scale,h*scale);
    rows.forEach((row,j)=>[...row].forEach((ch,i)=>{ if(ch==="." || !pal[ch]) return; x.fillStyle=pal[ch]; x.fillRect(i*scale,j*scale,scale,scale); }));
    return c;
  },
  shade, canvas, rng,
};
})();
