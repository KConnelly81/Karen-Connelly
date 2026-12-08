/* Sky Dash — Year 5 skills. Maths questions are generated fresh each time
   at three levels (1 = end of Year 4, 2 = Year 5 core, 3 = challenge).
   English questions are original, matched to Australian Curriculum v9
   Year 4–5 content. Thinking-skills questions help with selective-style tests. */
(function(){
const T = window.Tutor, M = window.MathGen, R = T.rand, P = T.pick;
const S = [];
const add = (world, id, name, gen, extra={}) => S.push({zone:world, id, name, gen, ...extra});
const n = x => x.toLocaleString("en-AU");

/* little SVG helpers for picture questions */
function barSVG(parts, shaded){ const w=Math.min(36, Math.floor(300/parts)); let s=`<svg viewBox="0 0 ${parts*w+4} 44" width="${parts*w+4}" height="44" role="img" aria-label="A bar split into ${parts} equal parts with ${shaded} shaded">`; for(let i=0;i<parts;i++) s+=`<rect x="${2+i*w}" y="2" width="${w}" height="40" fill="${i<shaded?"#ff9f1c":"#fff"}" stroke="#000" stroke-width="3"/>`; return s+"</svg>"; }
function gridSVG(w,h){ const c=26; let s=`<svg viewBox="0 0 ${w*c+4} ${h*c+4}" width="${w*c+4}" height="${h*c+4}" role="img" aria-label="A rectangle made of squares">`; for(let i=0;i<w;i++) for(let j=0;j<h;j++) s+=`<rect x="${2+i*c}" y="${2+j*c}" width="${c}" height="${c}" fill="#7fd1ff" stroke="#1b5e8a" stroke-width="2"/>`; return s+"</svg>"; }

/* ======================= TIMES-TABLE VOLCANO ======================= */
add("volcano","times","Times tables", lvl=>{
  const set = lvl===1?[2,5,10]: lvl===2?[3,4,6,11]:[7,8,9,12];
  const a=P(set), b=R(2,12);
  return {type:"num", q:`${a} × ${b} = ?`, a:a*b, hints:[`Think of ${b} groups of ${a}.`, a===9?`Trick: ${b} × 10 = ${b*10}, then take away ${b}.`: a===12?`${b} × 10 = ${b*10}, plus ${b} × 2 = ${b*2}.`: a===8?`Double ${b} three times: ${b*2}, ${b*4}, ${b*8}.`: `Skip count by ${a}: ${[1,2,3].map(k=>a*k).join(", ")}…`], worked:`${a} × ${b} = ${a*b}.`};
});
add("volcano","division","Division facts", lvl=>{
  const set = lvl===1?[2,5,10]: lvl===2?[3,4,6]:[7,8,9];
  const d=P(set), q=R(2,12);
  if(lvl===3 && Math.random()<.4){ const r=R(1,d-1); const tot=d*q+r; return {type:"num", q:`${tot} ÷ ${d} = ${q} remainder ?`, a:r, hints:[`${d} × ${q} = ${d*q}.`,`How much is left over from ${tot} after taking ${d*q}?`], worked:`${d} × ${q} = ${d*q}, and ${tot} − ${d*q} = ${r}. So the remainder is ${r}.`}; }
  return {type:"num", q:`${d*q} ÷ ${d} = ?`, a:q, hints:[`Division is the opposite of times. What times ${d} makes ${d*q}?`,`? × ${d} = ${d*q}`], worked:`${q} × ${d} = ${d*q}, so ${d*q} ÷ ${d} = ${q}.`};
});
add("volcano","wordmult","Times-table stories", lvl=>{
  const things=[["packs","stickers"],["boxes","pencils"],["teams","players"],["rows","seats"],["bags","marbles"]]; const [g,t]=P(things);
  const a=R(2, lvl===1?5:lvl===2?9:12), b=R(3, lvl===3?12:10);
  if(Math.random()<.5) return {type:"num", q:`There are ${a} ${g} with ${b} ${t} in each. How many ${t} altogether?`, a:a*b, hints:["Equal groups means multiply.",`${a} × ${b}`], worked:`${a} groups of ${b} = ${a} × ${b} = ${a*b} ${t}.`};
  return {type:"num", q:`${a*b} ${t} are shared equally into ${a} ${g}. How many in each?`, a:b, hints:["Sharing equally means divide.",`${a*b} ÷ ${a}`], worked:`${a*b} ÷ ${a} = ${b} ${t} in each.`};
});

/* ======================= NUMBER CANYON ======================= */
add("canyon","placevalue","Place value & rounding", lvl=>{
  if(lvl===1){ const num=R(1000,9999); const ds=String(num); const i=R(0,3); const place=["thousands","hundreds","tens","ones"][i]; const val=+ds[i]*[1000,100,10,1][i];
    if(+ds[i]===0) return S.find(s=>s.id==="placevalue").gen(1);
    const mc=T.mc(n(val), [ds[i], n(+ds[i]*[1000,100,10,1][(i+1)%4]), n(+ds[i]*[1000,100,10,1][(i+3)%4])]);
    return {type:"mc", q:`What is the value of the ${ds[i]} in ${n(num)}?`, ...mc, hints:["Look at which column the digit is in: thousands, hundreds, tens or ones.",`The ${ds[i]} is in the ${place} column.`], worked:`The ${ds[i]} is in the ${place} place, so it is worth ${n(val)}.`}; }
  if(lvl===2){ const num=R(1000,9999); const to=P([10,100]); const r=Math.round(num/to)*to;
    return {type:"num", q:`Round ${n(num)} to the nearest ${to}.`, a:r, hints:[`Look at the digit to the right of the ${to===10?"tens":"hundreds"} place.`,"5 or more rounds up; 4 or less rounds down."], worked:`${n(num)} is between ${n(Math.floor(num/to)*to)} and ${n(Math.ceil(num/to)*to)}. It's closer to ${n(r)}.`}; }
  const num=R(10000,99999); const r=Math.round(num/1000)*1000;
  return {type:"num", q:`Round ${n(num)} to the nearest thousand.`, a:r, hints:["Look at the hundreds digit.","5 or more rounds up; 4 or less rounds down."], worked:`The hundreds digit is ${String(num).slice(-3)[0]}, so ${n(num)} rounds to ${n(r)}.`};
});
add("canyon","addsub","Adding & subtracting", lvl=>{
  const big = lvl===1?[10,99]: lvl===2?[100,999]:[1000,9999];
  const a=R(...big), b=R(big[0], a);
  if(Math.random()<.5) return {type:"num", q:`${n(a)} + ${n(b)} = ?`, a:a+b, hints:["Line the numbers up by place value and add the ones first.","Remember to carry if a column adds to 10 or more."], worked:`${n(a)} + ${n(b)} = ${n(a+b)}.`};
  return {type:"num", q:`${n(a)} − ${n(b)} = ?`, a:a-b, hints:["Line up the columns and subtract the ones first.","If the top digit is smaller, trade (borrow) from the next column."], worked:`${n(a)} − ${n(b)} = ${n(a-b)}. Check: ${n(a-b)} + ${n(b)} = ${n(a)} ✓`};
});
add("canyon","money","Money & change", lvl=>{
  const note = lvl===1?P([5,10]): lvl===2?P([10,20]):P([20,50]);
  const cents = lvl===1? P([0,50]) : P([0,5,10,20,25,40,45,55,60,75,80,95]);
  const price = Math.round((R(1, note-1) + cents/100)*100)/100; const change=Math.round((note-price)*100)/100;
  const item = P(["a book","a toy car","a pizza","some paint","a ball","a puzzle"]);
  return {type:"num", pre:"$", q:`You buy ${item} for ${T.money(price)} and pay with a $${note} note. How much change do you get?`, a:change, hints:[`Change = what you pay − the price.`, `Count up from ${T.money(price)} to $${note}.`], worked:`$${note}.00 − ${T.money(price)} = ${T.money(change)}.`};
});
add("canyon","patterns5","Number patterns", lvl=>{
  if(lvl<3){ const a=R(1,30), d=R(2, lvl===1?10:25)*(lvl===2&&Math.random()<.4?-1:1); const start = d<0? a+80 : a; const seq=[0,1,2,3].map(i=>start+i*d);
    return {type:"num", q:`What comes next?   ${seq.join(", ")}, ___`, a:start+4*d, hints:["How much does it change each time?", `It ${d>0?"goes up":"goes down"} by ${Math.abs(d)} each time.`], worked:`${d>0?"Add":"Take away"} ${Math.abs(d)}: ${seq[3]} ${d>0?"+":"−"} ${Math.abs(d)} = ${start+4*d}.`}; }
  const a=R(1,4); const seq=[a, a*2, a*4, a*8];
  return {type:"num", q:`What comes next?   ${seq.join(", ")}, ___`, a:a*16, hints:["It isn't adding the same amount. Try multiplying.","Each number is double the one before."], worked:`Each number doubles: ${a*8} × 2 = ${a*16}.`};
});

/* ======================= FRACTION FALLS ======================= */
add("falls","fractions5","Fractions", lvl=>{
  if(lvl===1){ const d=P([2,3,4,5,6,8]); const s=R(1,d-1); const right=`${s}/${d}`; const mc=T.mc(right,[`${d}/${s}`,`${s}/${d+1}`,`${d-s}/${d}`,`${s+1}/${d}`].filter(x=>x!==right));
    return {type:"mc", q:"What fraction of the bar is shaded?", svg:barSVG(d,s), ...mc, hints:["Count how many equal parts there are altogether: that's the bottom number.","Count the shaded parts: that's the top number."], worked:`${s} out of ${d} equal parts are shaded, so ${s}/${d}.`}; }
  if(lvl===2){ const [a,b]=P([[1,2],[1,3],[2,3],[1,4],[3,4],[1,5],[2,5]]); const k=R(2,5); const right=`${a*k}/${b*k}`;
    const mc=T.mc(right,[`${a+k}/${b+k}`,`${a*k}/${b+k}`,`${a}/${b*k}`,`${a*k+1}/${b*k}`]);
    return {type:"mc", q:`Which fraction is equal to ${a}/${b}?`, ...mc, hints:["Equivalent fractions: multiply the top and bottom by the SAME number.",`Try multiplying ${a}/${b} top and bottom by ${k}.`], worked:`${a} × ${k} = ${a*k} and ${b} × ${k} = ${b*k}, so ${a}/${b} = ${right}.`}; }
  const d=P([2,3,4,5,10]); const t=R(1,d-1); const tot=d*R(2,9);
  return {type:"num", q:`What is ${t}/${d} of ${tot}?`, a:tot/d*t, hints:[`First find 1/${d}: ${tot} ÷ ${d}.`,`1/${d} of ${tot} is ${tot/d}. Now multiply by ${t}.`], worked:`${tot} ÷ ${d} = ${tot/d}, × ${t} = ${tot/d*t}.`};
});
add("falls","decimals5","Decimals", lvl=>{
  if(lvl===1){ const t=R(1,9); const right=`${t}/10`; const mc=T.mc(right,[`${t}/100`,`1/${t}`,`${t}0/10`]);
    return {type:"mc", q:`Which fraction is the same as 0.${t}?`, ...mc, hints:["The first digit after the decimal point is tenths.",`0.${t} means ${t} tenths.`], worked:`0.${t} = ${t} tenths = ${t}/10.`}; }
  if(lvl===2){ let a=R(11,99)/10, b=R(11,99)/10; if(a===b) b+=0.1; b=Math.round(b*10)/10; const big=Math.max(a,b);
    return {type:"mc", keepOrder:true, q:`Which is larger: ${a} or ${b}?`, opts:[String(a), String(b)], a: a>b?0:1, hints:["Compare the whole numbers first.","If they're the same, compare the tenths."], worked:`${big} is larger.`}; }
  const nz=()=>{ let v=R(11,89); if(v%10===0) v++; return v/10; }; const a=nz(), b=nz(); const s=Math.round((a+b)*10)/10;
  return {type:"num", q:`${a} + ${b} = ?`, a:s, hints:["Line up the decimal points.","Add the tenths first, then the ones."], worked:`${a} + ${b} = ${s}.`};
});

/* ======================= SHAPE SUMMIT ======================= */
add("summit","measure","Perimeter & area", lvl=>{
  if(lvl===1){ const w=R(2,7), h=R(2,5); return {type:"num", unit:"squares", q:"How many squares make up this rectangle? (That's its area.)", svg:gridSVG(w,h), a:w*h, hints:["Count the squares in one row.",`There are ${h} rows of ${w}.`], worked:`${h} rows × ${w} squares = ${w*h} squares.`}; }
  const l=R(3,15), w=R(2,10);
  if(lvl===2) return {type:"num", unit:"cm", q:`A rectangle is ${l} cm long and ${w} cm wide. What is its perimeter (the distance all the way around)?`, a:2*(l+w), hints:["Perimeter means add up all four sides.",`${l} + ${w} + ${l} + ${w}`], worked:`${l} + ${w} + ${l} + ${w} = ${2*(l+w)} cm.`};
  return {type:"num", unit:"m²", q:`A garden bed is ${l} m long and ${w} m wide. What is its area?`, a:l*w, hints:["Area of a rectangle = length × width.",`${l} × ${w}`], worked:`${l} × ${w} = ${l*w} m².`};
});
add("summit","time","Time", lvl=>{
  if(lvl===1){ const h=R(2,5); return {type:"num", unit:"minutes", q:`How many minutes are in ${h} hours?`, a:h*60, hints:["There are 60 minutes in one hour.",`${h} × 60`], worked:`${h} × 60 = ${h*60} minutes.`}; }
  if(lvl===2){ const sh=R(8,14), sm=P([0,15,20,30,40,45]), dur=P([25,35,40,50,55,75]); let em=sm+dur, eh=sh; while(em>=60){ em-=60; eh++; }
    const f=(h,m)=>`${((h+11)%12)+1}:${String(m).padStart(2,"0")}`; const right=f(eh,em);
    const mc=T.mc(right,[f(eh+1,em), f(eh,(em+10)%60), f(sh, Math.min(59,sm+dur%60)), f(eh,(em+50)%60)]);
    return {type:"mc", q:`Swimming starts at ${f(sh,sm)} and lasts ${dur} minutes. What time does it finish?`, ...mc, hints:["Count on in jumps: first to the next o'clock.",`From ${f(sh,sm)}, ${60-sm} minutes gets you to ${f(sh+1,0)}.`], worked:`${f(sh,sm)} + ${dur} minutes = ${right}.`}; }
  const h=R(13,22), m=P([0,10,15,30,45]); const right=`${h-12}:${String(m).padStart(2,"0")} pm`;
  const mc=T.mc(right,[`${h-10}:${String(m).padStart(2,"0")} pm`,`${h}:${String(m).padStart(2,"0")} am`,`${h-12}:${String(m).padStart(2,"0")} am`]);
  return {type:"mc", q:`What is ${h}:${String(m).padStart(2,"0")} in 12-hour time?`, ...mc, hints:["24-hour times after 12:00 are in the afternoon or evening (pm).","Take away 12 from the hours."], worked:`${h} − 12 = ${h-12}, so it's ${right}.`};
});
S.push({zone:"summit", id:"shapes", name:"Shapes & angles", bank:[
  {id:"sh1", level:1, type:"num", q:"How many faces does a cube have?", a:6, hints:["Think of a dice.","Top, bottom, front, back, left, right."], worked:"A cube has 6 square faces."},
  {id:"sh2", level:1, type:"mc", q:"What do we call an angle that is exactly a quarter turn?", opts:["Right angle","Acute angle","Obtuse angle","Straight angle"], a:0, hints:["It's the corner of a square.","It measures 90°."], worked:"A quarter turn is 90°, a right angle."},
  {id:"sh3", level:2, type:"mc", q:"An angle smaller than a right angle is called…", opts:["Acute","Obtuse","Reflex","Straight"], a:0, hints:["'Acute' sounds like 'a cute little angle'.","It's less than 90°."], worked:"Angles less than 90° are acute."},
  {id:"sh4", level:2, type:"num", q:"How many lines of symmetry does a square have?", a:4, hints:["Try folding a square so the halves match exactly.","Fold it up-down, left-right, and along both diagonals."], worked:"A square has 4 lines of symmetry: vertical, horizontal and two diagonals."},
  {id:"sh5", level:2, type:"mc", q:"Which shape has 5 sides?", opts:["Pentagon","Hexagon","Octagon","Quadrilateral"], a:0, hints:["'Penta' means five.","A hexagon has 6 sides."], worked:"A pentagon has 5 sides."},
  {id:"sh6", level:3, type:"num", q:"A triangular prism has how many faces?", a:5, hints:["It has a triangle at each end.","Plus 3 rectangles joining them."], worked:"2 triangles + 3 rectangles = 5 faces."},
  {id:"sh7", level:3, type:"mc", q:"An angle between 90° and 180° is called…", opts:["Obtuse","Acute","Right","Reflex"], a:0, hints:["It's bigger than a right angle but smaller than a straight line.","Think 'obtuse' = 'open wide'."], worked:"Angles between 90° and 180° are obtuse."},
  {id:"sh8", level:3, type:"num", q:"How many edges does a cube have?", a:12, hints:["Edges are where two faces meet.","4 on top, 4 on the bottom, 4 going up the sides."], worked:"4 + 4 + 4 = 12 edges."},
]});

/* ======================= SPELLING SKY ISLAND ======================= */
// listen-and-type spelling: the app reads the word aloud (on laptops with speech), plus choose-the-spelling questions.
const SPELL = [
  ["because",1,"I stayed inside because it was raining."],["friend",1,"My friend lives next door."],["people",1,"Lots of people came to the show."],["thought",2,"I thought it was a great idea."],
  ["through",2,"We walked through the forest."],["believe",2,"I believe you can do it."],["beautiful",2,"The sunset was beautiful."],["different",2,"Every snowflake is different."],
  ["February",3,"My birthday is in February."],["library",2,"We borrowed books from the library."],["surprise",2,"The party was a big surprise."],["favourite",2,"Blue is my favourite colour."],
  ["separate",3,"Keep the paints separate."],["necessary",3,"Is it necessary to bring a hat?"],["remember",1,"Remember to feed the cat."],["answer",2,"Write your answer here."],
  ["difficult",2,"The puzzle was difficult."],["probably",3,"It will probably rain tomorrow."],["neighbour",3,"Our neighbour has a big dog."],["breathe",3,"Breathe in slowly."],
  ["island",2,"We sailed to a small island."],["knowledge",3,"Reading builds knowledge."],["weird",3,"That was a weird dream!"],["actually",3,"I actually liked the movie."],
];
const misspell = w => { const v=new Set(); const sw=(s,i)=>s.slice(0,i)+s[i+1]+s[i]+s.slice(i+2);
  v.add(w.replace(/ie/,"ei")); v.add(w.replace(/ei/,"ie")); v.add(w.replace(/(.)\1/,"$1")); v.add(w.replace(/([^aeiou])([aeiou])([^aeiou])/,"$1$2$3$3")); v.add(w.replace(/ough/,"ow")); v.add(w.replace(/ea/,"e")); v.add(w.replace(/c/,"k")); v.add(sw(w,2)); v.add(sw(w,w.length-3)); v.add(w.replace(/([aeiou])([^aeiou]+)([aeiou])/,"$1$2")); v.add(w.replace(/e$/,""));
  v.delete(w); const real=["throw","breath","though","thou"]; return [...v].filter(x=>x && x!==w && x.length>2 && !real.includes(x)); };
S.push({zone:"sky", id:"spelling5", name:"Spelling", bank:[
  ...SPELL.map(([w,l,sent],i)=>({id:"sl"+i, level:l, type:"text", listen:w, listenHint:"", q:`Listen, then type the word you hear.\n“${sent.replace(new RegExp(w,"i"),"_____")}”`, a:w, hints:[`It has ${w.length} letters and starts with “${w[0]}”.`, `It starts “${w.slice(0,Math.ceil(w.length/2))}…”`], worked:`It's spelled: ${w.split("").join(" - ")}  →  ${w}`})),
  ...SPELL.map(([w,l,sent],i)=>{ const wr=T.shuffle(misspell(w)).slice(0,3); return {id:"sm"+i, level:l, type:"mc", q:`Which spelling is correct?`, opts:[w,...wr], a:0, hints:[`Say it slowly in syllables.`, `It starts “${w.slice(0,3)}…”`], worked:`The correct spelling is “${w}”. Example: ${sent}`}; }),
]});
S.push({zone:"sky", id:"homophones", name:"Tricky word pairs", bank:[
  {id:"ho1", level:1, type:"mc", q:"Choose the right word: “We went ___ the park.”", opts:["to","too","two"], a:0, hints:["One means also, one is a number.","'to' shows direction."], worked:"'to' = towards a place. 'too' = also/very. 'two' = 2."},
  {id:"ho2", level:1, type:"mc", q:"Choose the right word: “I ate ___ many lollies!”", opts:["to","too","two"], a:1, hints:["Which one means 'very' or 'more than enough'?","It has an extra o, like 'too many o's'."], worked:"'too many' = more than enough."},
  {id:"ho3", level:2, type:"mc", q:"Choose the right word: “___ going to the beach today.”", opts:["Their","There","They're"], a:2, hints:["Can you say 'They are going…'?","The apostrophe replaces the 'a' in 'are'."], worked:"They're = they are."},
  {id:"ho4", level:2, type:"mc", q:"Choose the right word: “The dog wagged ___ tail.”", opts:["its","it's"], a:0, keepOrder:true, hints:["Can you say 'it is tail'?","'it's' always means 'it is' or 'it has'."], worked:"'its' shows belonging. 'it's' = it is."},
  {id:"ho5", level:2, type:"mc", q:"Choose the right word: “Can you ___ the birds singing?”", opts:["hear","here"], a:0, keepOrder:true, hints:["One has 'ear' in it.","You hear with your ear."], worked:"'hear' (with your ear). 'here' = this place."},
  {id:"ho6", level:3, type:"mc", q:"Choose the right word: “I don't know ___ to go left or right.”", opts:["weather","whether"], a:1, keepOrder:true, hints:["One is about rain and sunshine.","The other means 'if'."], worked:"'whether' = if. 'weather' = rain, sun, wind."},
  {id:"ho7", level:3, type:"mc", q:"Choose the right word: “She ___ the ball over the fence.”", opts:["threw","through"], a:0, keepOrder:true, hints:["One is the past tense of 'throw'.","The other means going in one side and out the other."], worked:"'threw' = past of throw. 'through' = in one side, out the other."},
]});

/* ======================= GRAMMAR GARDEN ======================= */
S.push({zone:"garden", id:"wordtypes", name:"Word types", bank:[
  {id:"wt1", level:1, type:"mc", q:"Which word is a noun?\n“The happy puppy ran fast.”", opts:["happy","puppy","ran","fast"], a:1, hints:["A noun is a person, place or thing.","Which word is a thing you could draw?"], worked:"'puppy' is a thing, so it's a noun."},
  {id:"wt2", level:1, type:"mc", q:"Which word is a verb (doing word)?\n“Mia jumped over the puddle.”", opts:["Mia","jumped","over","puddle"], a:1, hints:["What did Mia DO?","It's the action."], worked:"'jumped' is the action, so it's the verb."},
  {id:"wt3", level:1, type:"mc", q:"Which word is an adjective (describing word)?\n“A huge wave crashed on the sand.”", opts:["huge","wave","crashed","sand"], a:0, hints:["An adjective describes a noun.","What kind of wave was it?"], worked:"'huge' describes the wave, so it's an adjective."},
  {id:"wt4", level:2, type:"mc", q:"Which word is an adverb?\n“The turtle moved slowly across the road.”", opts:["turtle","moved","slowly","road"], a:2, hints:["An adverb tells HOW something is done.","Many adverbs end in -ly."], worked:"'slowly' tells how the turtle moved."},
  {id:"wt5", level:2, type:"mc", q:"Which word is a pronoun?\n“Sam lost his hat, so he looked everywhere.”", opts:["Sam","hat","he","everywhere"], a:2, hints:["A pronoun replaces a name.","Which word stands for Sam?"], worked:"'he' replaces 'Sam'. (So does 'his'.)"},
  {id:"wt6", level:3, type:"mc", q:"Which word is a preposition?\n“The cat hid under the bed.”", opts:["cat","hid","under","bed"], a:2, hints:["Prepositions show where or when.","WHERE did the cat hide?"], worked:"'under' shows position, so it's a preposition."},
  {id:"wt7", level:2, type:"mc", q:"Which is a proper noun (needs a capital letter)?", opts:["city","brisbane","river","school"], a:1, hints:["Proper nouns are names of particular people or places.","Which is the name of a real place?"], worked:"Brisbane is a particular place, so it's a proper noun: Brisbane."},
]});
S.push({zone:"garden", id:"punct5", name:"Punctuation", bank:[
  {id:"pn1", level:1, type:"mc", q:"Which sentence is correct?", opts:["my dog is called max.","My dog is called Max.","My dog is called max","my Dog is called Max."], a:1, hints:["Sentences start with a capital letter and end with a full stop.","Names need capital letters too."], worked:"'My' starts the sentence and 'Max' is a name, so both need capitals, plus a full stop."},
  {id:"pn2", level:1, type:"mc", q:"Which sentence needs a question mark?", opts:["Close the door","Where is my bag","I like pizza","The sun is hot"], a:1, hints:["Which one is asking something?","Questions often start with who, what, where, when, why, how."], worked:"'Where is my bag?' is a question."},
  {id:"pn3", level:2, type:"mc", q:"Where do the commas go?\n“I packed a hat a towel and some sunscreen.”", opts:["I packed a hat, a towel and some sunscreen.","I packed, a hat a towel and some sunscreen.","I packed a hat a towel, and, some sunscreen.","I, packed a hat a towel and some sunscreen."], a:0, hints:["Commas separate items in a list.","The last two items are joined by 'and'."], worked:"Commas separate list items: a hat, a towel and some sunscreen."},
  {id:"pn4", level:2, type:"mc", q:"What is the short form (contraction) of “do not”?", opts:["dont","don't","do'nt","dont'"], a:1, hints:["The apostrophe goes where letters are missing.","Which letter is missing from 'do not'?"], worked:"The 'o' in 'not' is missing, so the apostrophe goes there: don't."},
  {id:"pn5", level:3, type:"mc", q:"Which sentence uses speech marks correctly?", opts:["\"Let's go!\" shouted Ben.","\"Let's go! shouted Ben.\"","Let's go! \"shouted Ben.\"","\"Let's go\"! shouted Ben."], a:0, hints:["Speech marks go around the words that are spoken.","The ! is part of what Ben said."], worked:"Only Ben's words go inside: \"Let's go!\" shouted Ben."},
  {id:"pn6", level:3, type:"mc", q:"Which shows that the toy belongs to Lily?", opts:["Lilys toy","Lily's toy","Lilys' toy","Lily toy's"], a:1, hints:["Ownership uses an apostrophe.","For one owner, add 's."], worked:"Lily's toy: apostrophe + s shows it belongs to Lily."},
]});
S.push({zone:"garden", id:"sentences5", name:"Sentences & tense", bank:[
  {id:"se1", level:1, type:"mc", q:"Which sentence is in the past tense?", opts:["I play soccer.","I will play soccer.","I played soccer.","I am playing soccer."], a:2, hints:["Past tense = already happened.","Look for -ed."], worked:"'played' happened already, so it's past tense."},
  {id:"se2", level:1, type:"mc", q:"What is the plural of “baby”?", opts:["babys","babies","babyes","baby's"], a:1, hints:["When a word ends in consonant + y, change the y.","y → ies"], worked:"baby → babies."},
  {id:"se3", level:2, type:"mc", q:"Choose the best joining word:\n“I wore my raincoat ___ it was pouring.”", opts:["because","but","or","so"], a:0, hints:["The second part gives the REASON.","Which word gives a reason?"], worked:"'because' gives the reason: I wore my raincoat because it was pouring."},
  {id:"se4", level:2, type:"mc", q:"What is the past tense of “run”?", opts:["runned","ran","runed","running"], a:1, hints:["'run' is an irregular verb: it doesn't use -ed.","Yesterday I ___ to school."], worked:"run → ran."},
  {id:"se5", level:2, type:"mc", q:"What is the plural of “mouse”?", opts:["mouses","mice","meese","mousies"], a:1, hints:["It's an irregular plural.","Think of 'Three Blind ___'."], worked:"mouse → mice."},
  {id:"se6", level:3, type:"mc", q:"Which is a complete sentence?", opts:["Running down the hill.","The big red ball.","The kids laughed at the joke.","Because it was late."], a:2, hints:["A complete sentence has someone/something doing an action, and makes sense alone.","Which one tells us who did what?"], worked:"'The kids laughed at the joke.' has a subject (the kids) and a verb (laughed), and makes sense on its own."},
  {id:"se7", level:3, type:"mc", q:"Which word means the same as “enormous”?", opts:["tiny","huge","quiet","quick"], a:1, hints:["Think of an enormous elephant.","It means very big."], worked:"enormous = huge."},
  {id:"se8", level:3, type:"mc", q:"Which word is the opposite of “ancient”?", opts:["old","modern","huge","broken"], a:1, hints:["Ancient means very, very old.","What's the opposite of very old?"], worked:"The opposite of ancient (very old) is modern (new)."},
]});

/* ======================= READING JUNGLE (feeds your pet) ======================= */
const RP1 = {passageTitle:"The Lost Kite", passage:"Ruby's red kite tugged hard on the string. Suddenly, a strong gust snapped it free! The kite sailed over the fence, above the gum trees and out of sight. Ruby's shoulders slumped. Then she heard a shout from the next street. Her neighbour Mr Lee was waving something red above his head. Ruby grinned and ran to the gate."};
const RP2 = {passageTitle:"Amazing Octopuses", passage:"Octopuses are some of the cleverest animals in the ocean. They have eight arms covered in suckers, which they use to taste and grip things. An octopus can change colour in less than a second to hide from predators. Some octopuses even collect coconut shells and carry them around to use as a shelter. Scientists have watched octopuses solve puzzles and open jars to get food inside."};
const RP3 = {passageTitle:"The Class Garden", passage:"Year 5 wanted a vegetable garden. First, they chose a sunny spot near the library. Next, they mixed compost into the soil. Then they planted seedlings: lettuce, tomatoes and beans. Every morning, two students watered the garden. After six weeks, they picked their first lettuce and shared a salad with the whole school."};
const RP4 = {passageTitle:"Night Sounds", passage:"Jai lay awake in the tent. Something scratched at the canvas, then stopped. His heart thumped. He clicked on his torch, took a deep breath and slowly unzipped the flap. Two shiny eyes blinked back at him. It was only a possum, nibbling the apple core he had dropped. Jai laughed quietly and zipped the tent closed again."};
const rd = (P, arr) => arr.map(x=>Object.assign({}, P, x));
S.push({zone:"jungle", id:"reading5", name:"Reading", bank:[
  ...rd(RP1,[{id:"rp1a", level:1, type:"mc", q:"What colour was Ruby's kite?", opts:["Blue","Red","Yellow","Green"], a:1, hints:["Look at the first sentence.","It's the same colour as what Mr Lee was waving."], worked:"The first sentence says 'Ruby's red kite'."},
    {id:"rp1b", level:2, type:"mc", q:"How did Ruby feel when the kite flew away?", opts:["Excited","Disappointed","Angry","Sleepy"], a:1, hints:["Look at what her shoulders did.","'Her shoulders slumped' shows a feeling."], worked:"Slumped shoulders show she felt disappointed (sad)."},
    {id:"rp1c", level:3, type:"mc", q:"Why did Ruby grin at the end?", opts:["Mr Lee told a joke","She realised Mr Lee had found her kite","She saw a new kite in a shop","She was going home"], a:1, hints:["What was Mr Lee waving?","It was something red…"], worked:"Mr Lee was waving something red: her kite! So she was happy."}]),
  ...rd(RP2,[{id:"rp2a", level:1, type:"num", q:"How many arms does an octopus have?", a:8, hints:["Look at the second sentence.","'Octo' means eight."], worked:"The text says they have eight arms."},
    {id:"rp2b", level:2, type:"mc", q:"Why does an octopus change colour?", opts:["To look pretty","To hide from predators","Because it is cold","To find coconuts"], a:1, hints:["Find the sentence about changing colour.","Read to the end of that sentence."], worked:"'An octopus can change colour … to hide from predators.'"},
    {id:"rp2c", level:3, type:"mc", q:"What is the main idea of this text?", opts:["Octopuses live in coconuts","Octopuses are very clever animals","Octopuses eat jars","Octopuses are scary"], a:1, hints:["What does the first sentence tell you?","The other sentences give examples of what?"], worked:"The first sentence states the main idea: octopuses are clever. The rest gives examples."}]),
  ...rd(RP3,[{id:"rp3a", level:1, type:"mc", q:"What did the students do FIRST?", opts:["Planted seedlings","Chose a sunny spot","Watered the garden","Picked lettuce"], a:1, hints:["Look for the word 'First'.","It's at the start of the second sentence."], worked:"'First, they chose a sunny spot near the library.'"},
    {id:"rp3b", level:2, type:"num", q:"How many weeks until they picked the first lettuce?", a:6, hints:["Look near the end.","Find 'After … weeks'."], worked:"'After six weeks, they picked their first lettuce.'"},
    {id:"rp3c", level:3, type:"mc", q:"What kind of text is this mostly like?", opts:["A recount of what happened, in order","A scary story","A poem","A letter"], a:0, hints:["Notice the words First, Next, Then, After.","It tells events in time order."], worked:"Time words (First, Next, Then, After) show it's a recount of events in order."}]),
  ...rd(RP4,[{id:"rp4a", level:2, type:"mc", q:"What was scratching the tent?", opts:["A dog","A possum","The wind","Jai's brother"], a:1, hints:["Read the second-last sentence.","What had shiny eyes?"], worked:"'It was only a possum, nibbling the apple core.'"},
    {id:"rp4b", level:3, type:"mc", q:"Which words show that Jai was scared at first?", opts:["Jai laughed quietly","His heart thumped","Two shiny eyes","Zipped the tent"], a:1, hints:["What happens to your body when you're frightened?","Look at the third sentence."], worked:"'His heart thumped' shows fear."},
    {id:"rp4c", level:3, type:"mc", q:"What does “nibbling” mean in the story?", opts:["Taking small bites","Running away","Sleeping","Shouting"], a:0, hints:["The possum was doing it to the apple core.","Think of how a mouse eats cheese."], worked:"Nibbling means taking small bites."}]),
]});

/* ======================= PUZZLE PEAKS (thinking skills) ======================= */
add("peaks","logic5","Thinking puzzles", lvl=>{
  const t=R(0,2);
  if(t===0){ const names=T.shuffle(["Ava","Ben","Cal","Dee"]).slice(0,3); const h=T.shuffle([120,130,140]);
    const tall = names[h.indexOf(140)], short = names[h.indexOf(120)], mid = names[h.indexOf(130)];
    return {type:"mc", q:`${tall} is taller than ${mid}. ${mid} is taller than ${short}. Who is the shortest?`, opts:names, a:names.indexOf(short), hints:["Draw it! Put the tallest at the top.",`${tall} > ${mid} > ${short}`], worked:`Order from tallest: ${tall}, ${mid}, ${short}. So ${short} is shortest.`}; }
  if(t===1){ const sets=[["apple","banana","carrot","grape"],["dog","cat","sparrow","horse"],["square","triangle","circle","rectangle"],["Monday","Friday","July","Sunday"],["red","blue","green","tiger"]]; const odd=[2,2,2,2,3]; const k=R(0,sets.length-1);
    const why=["A carrot is a vegetable; the others are fruits.","A sparrow is a bird; the others are mammals.","A circle has no straight sides or corners.","July is a month; the others are days.","Tiger is an animal; the others are colours."][k];
    return {type:"mc", q:"Which one is the odd one out?", opts:sets[k], a:odd[k], hints:["Think about what group most of them belong to.","Three of them have something in common."], worked:why}; }
  const a=R(2,5), b=R(2,6); const seq=[a, a+b, a+2*b];
  return {type:"num", q:`A frog jumps ${b} lily pads at a time, starting on pad ${a}. It lands on ${seq.join(", ")}… Which pad does it land on after ${lvl+3} jumps altogether?`, a:a+b*(lvl+3), hints:[`Each jump adds ${b}.`,`${a} + ${lvl+3} × ${b}`], worked:`${a} + ${lvl+3} × ${b} = ${a+b*(lvl+3)}.`};
});
S.push({zone:"peaks", id:"analogies", name:"Word puzzles", bank:[
  {id:"an1", level:1, type:"mc", q:"Hot is to cold as up is to…", opts:["down","high","sky","warm"], a:0, hints:["Hot and cold are opposites.","What is the opposite of up?"], worked:"Hot ↔ cold are opposites, so up ↔ down."},
  {id:"an2", level:1, type:"mc", q:"Bird is to nest as bee is to…", opts:["flower","hive","honey","wing"], a:1, hints:["A nest is where a bird lives.","Where does a bee live?"], worked:"Birds live in nests; bees live in hives."},
  {id:"an3", level:2, type:"mc", q:"Puppy is to dog as kitten is to…", opts:["mouse","cat","baby","fur"], a:1, hints:["A puppy is a baby dog.","A kitten is a baby…?"], worked:"A kitten grows into a cat."},
  {id:"an4", level:2, type:"mc", q:"Author is to book as artist is to…", opts:["painting","brush","museum","colour"], a:0, hints:["An author creates a book.","What does an artist create?"], worked:"An author makes books; an artist makes paintings."},
  {id:"an5", level:3, type:"mc", q:"Finger is to hand as toe is to…", opts:["shoe","foot","leg","nail"], a:1, hints:["A finger is part of a hand.","A toe is part of a…?"], worked:"Fingers are part of hands; toes are part of feet."},
  {id:"an6", level:3, type:"mc", q:"If all bloops are blue, and Zig is a bloop, then Zig is…", opts:["red","blue","not a bloop","we can't tell"], a:1, hints:["Every bloop is blue.","Zig is one of the bloops."], worked:"All bloops are blue and Zig is a bloop, so Zig must be blue."},
  {id:"an7", level:3, type:"num", q:"I am a number. If you double me and add 4, you get 20. What number am I?", a:8, hints:["Work backwards: undo the +4 first.","20 − 4 = 16. Now undo the doubling."], worked:"20 − 4 = 16, and half of 16 is 8."},
]});

/* Speaking content for Year 5 */
window.SPEAK5 = {
  title:"🎤 Star Stage", intro:"Every star started small. Climb the stage steps one at a time. Your pet will cheer you on! Each step earns coins.",
  breatheIntro:"Feeling wobbly before talking is totally normal. Even pop stars feel it! Let's do some calm breathing first.",
  twisters:["Red lorry, yellow lorry.","She sells seashells by the seashore.","Six sticky sticks.","Fred fed Ted bread and Ted fed Fred bread.","A big black bug bit a big black bear.","Toy boat, toy boat, toy boat."],
  voiceLines:["Hello everyone, my name is… and I love games!","Good morning! Today I'm going to talk about my pet.","Did you know an octopus has three hearts?"],
  paceScripts:["Hello everyone. / Today / I'm going to tell you / about my favourite animal. / It is the octopus. / It has eight arms / and it can change colour!","My favourite game / is an obstacle course. / You jump, / you run, / and you dodge things. / It is so much fun!"],
  introTopics:["Say hello and tell us your name, your favourite food and one thing you are good at.","Tell us about your avatar: what it looks like and why you chose it.","Tell us about your pet in the game, or a real pet you'd love to have."],
  reflectGood:["I was loud enough","I spoke clearly","I didn't rush","I smiled","I had a good start"],
  reflectTry:["Go a bit slower","Be a bit louder","Take a breath between ideas","Look up more","Finish with a big ending"],
  talkTopics:["My favourite animal","The best day ever","If I had a superpower","My favourite game and why","Something I learned this week"],
  hookExample:"Have you ever wondered…",
};

window.SKILLS5 = S;
})();
