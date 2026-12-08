/* Crystal Quarry — Year 7 maths and digital technologies skills.
   Questions are generated fresh each time (so they never run out) at three
   levels: 1 = warm-up (end of Year 6), 2 = Year 7 core, 3 = challenge.
   Stretch skills preview Year 8 (Australian Curriculum v9). */
(function(){
const T = window.Tutor, M = window.MathGen, R = T.rand, P = T.pick;
const S = [];
const add = (zone, id, name, gen, extra={}) => S.push({zone, id, name, gen, ...extra});

/* ======================= NUMBER FOREST ======================= */
add("forest","integers","Integers (negative numbers)", lvl=>{
  if(lvl===1){ const a=-R(2,12), b=R(3,15), s=a+b;
    return {type:"num", q:`${a} + ${b} = ?`, a:s,
      hints:[`Start at ${a} on a number line and move ${b} steps to the right.`, `Moving ${-a} steps gets you to 0. Then you still have ${b+a} steps to go${b+a<0?" (which is backwards)":""}.`],
      worked:`Start at ${a}, move ${b} to the right → ${s}.`}; }
  if(lvl===2){ if(Math.random()<.5){ const a=R(2,9), b=R(3,12); const s=a-(-b);
      return {type:"num", q:`${a} − (${-b}) = ?`, a:s, hints:["Subtracting a negative is the same as adding a positive.",`So ${a} − (${-b}) = ${a} + ${b}.`], worked:`${a} − (${-b}) = ${a} + ${b} = ${s}.`}; }
    const a=-R(2,12), b=R(2,12), s=a-b;
    return {type:"num", q:`${a} − ${b} = ?`, a:s, hints:[`You start below zero and take away more, so the answer gets more negative.`, `Move ${b} steps left from ${a}.`], worked:`${a} − ${b} = ${s}.`}; }
  const a=R(2,9), b=R(2,9);
  if(Math.random()<.5){ const x=-a, y=P([b,-b]); const p=x*y;
    return {type:"num", q:`(${x}) × (${y}) = ?`, a:p, hints:["Multiply the numbers first, then decide the sign.","Same signs give a positive answer; different signs give a negative answer."], worked:`${a} × ${b} = ${a*b}. Signs are ${y<0?"the same (both negative), so the answer is positive":"different, so the answer is negative"}: ${p}.`}; }
  const q=-a, d=P([b,-b]), n=q*d;
  return {type:"num", q:`(${n}) ÷ (${d}) = ?`, a:q, hints:["Divide the numbers first, then decide the sign.","Same signs → positive. Different signs → negative."], worked:`${Math.abs(n)} ÷ ${b} = ${a}. The signs are ${(n<0)===(d<0)?"the same, so positive":"different, so negative"}: ${q}.`};
});

add("forest","fractions","Fractions", lvl=>{
  if(lvl===1){ const d=P([4,5,6,8,9,10,12]); let n=R(1,d-1); while(T.gcd(n,d)!==1) n=R(1,d-1); const k=R(2,6);
    const right=M.frac(n,d); const mc=T.mc(right,[M.frac(n+1,d), M.frac(n,d+1), `${n*k}/${d}`, `${n}/${d*k}`]);
    return {type:"mc", q:`Write ${n*k}/${d*k} in its simplest form.`, ...mc, hints:[`Find a number that divides into both ${n*k} and ${d*k}.`,`Both can be divided by ${k}.`], worked:`${n*k} ÷ ${k} = ${n} and ${d*k} ÷ ${k} = ${d}, so the answer is ${right}.`}; }
  if(lvl===2){ const pairs=[[2,3],[2,5],[3,4],[2,7],[3,5],[4,5],[3,8],[4,6],[5,6]]; const [b,d]=P(pairs); const a=R(1,b-1), c=R(1,d-1);
    const L=b*d/T.gcd(b,d); const n=a*L/b + c*L/d; const right=M.frac(n,L);
    const mc=T.mc(right,[M.fracRaw(a+c,b+d), M.frac(a*d+c*b+1,b*d), M.frac(n-1,L), M.frac(a+c,L)]);
    return {type:"mc", q:`${a}/${b} + ${c}/${d} = ?`, ...mc, hints:["You can only add fractions when the denominators (bottom numbers) match.",`Change both to have a denominator of ${L}: ${a*L/b}/${L} + ${c*L/d}/${L}.`], worked:`${a}/${b} = ${a*L/b}/${L} and ${c}/${d} = ${c*L/d}/${L}. Add the tops: ${n}/${L}${right!==`${n}/${L}`?` = ${right}`:""}.`}; }
  if(Math.random()<.5){ const d=P([3,4,5,6,8]); const n=R(1,d-1); const q=d*R(3,12); const ans=n*q/d;
    return {type:"num", q:`What is ${n}/${d} of ${q}?`, a:ans, hints:[`First find 1/${d} of ${q} by dividing by ${d}.`,`1/${d} of ${q} is ${q/d}. Now multiply by ${n}.`], worked:`${q} ÷ ${d} = ${q/d}, then × ${n} = ${ans}.`}; }
  const [a,b]=[R(1,4),P([3,5,7])], [c,d]=[R(1,5),P([2,4,6])]; const right=M.frac(a*c,b*d);
  const mc=T.mc(right,[M.frac(a*d,b*c), M.fracRaw(a+c,b+d), M.frac(a*c,b+d), M.frac(a*c+1,b*d)]);
  return {type:"mc", q:`${a}/${b} × ${c}/${d} = ?`, ...mc, hints:["To multiply fractions, multiply the tops together and the bottoms together.",`Top: ${a} × ${c} = ${a*c}. Bottom: ${b} × ${d} = ${b*d}. Then simplify.`], worked:`${a}/${b} × ${c}/${d} = ${a*c}/${b*d}${right!==`${a*c}/${b*d}`?` = ${right}`:""}.`};
});

add("forest","percent","Decimals & percentages", lvl=>{
  if(lvl===1){ const p=P([10,25,50]), amt=P([20,40,60,80,120,200,360]);
    return {type:"num", unit:"", q:`What is ${p}% of ${amt}?`, a:amt*p/100, hints:[p===10?"10% means one tenth: divide by 10.":p===25?"25% is one quarter: divide by 4.":"50% is one half: divide by 2.", "Do that division now."], worked:`${p}% of ${amt} = ${amt} ÷ ${100/p} = ${amt*p/100}.`}; }
  if(lvl===2){ const p=P([5,15,20,30,75]), amt=P([40,60,80,120,160,240]); const a=amt*p/100;
    return {type:"num", q:`What is ${p}% of ${amt}?`, a, hints:["Find 10% first (divide by 10), then build up.", p===5?"5% is half of 10%.":p===15?"15% = 10% + 5%.":p===20?"20% = 10% × 2.":p===30?"30% = 10% × 3.":"75% = 50% + 25%."], worked:`10% of ${amt} = ${amt/10}. So ${p}% = ${a}.`}; }
  const price=P([40,60,80,120,150,240]), off=P([10,20,25,30]); const sale=price*(100-off)/100;
  return {type:"num", pre:"$", q:`A hoodie costs $${price}. It is ${off}% off in a sale. What is the sale price?`, a:sale, hints:[`First find ${off}% of $${price}: that's the discount.`,`The discount is $${price*off/100}. Take it away from $${price}.`], worked:`${off}% of $${price} = $${price*off/100}. Sale price = $${price} − $${price*off/100} = $${sale}.`};
});

add("forest","ratios","Ratios & rates", lvl=>{
  if(lvl===1){ const a=R(1,4), b=R(2,5), k=R(2,5); const things=P([["cups of flour","cups of water"],["red beads","blue beads"],["scoops of mango","scoops of yoghurt"]]);
    return {type:"num", q:`A recipe uses ${a} ${things[0]} for every ${b} ${things[1]}. How many ${things[1]} go with ${a*k} ${things[0]}?`, a:b*k, hints:[`How many times bigger is ${a*k} than ${a}?`,`${a*k} is ${k} times ${a}, so multiply ${b} by ${k} too.`], worked:`${a} : ${b} → multiply both by ${k} → ${a*k} : ${b*k}. Answer: ${b*k}.`}; }
  if(lvl===2){ const a=R(1,4); let b=R(2,5); if(b===a) b=a+1; const k=R(3,10); const total=(a+b)*k; const big=Math.max(a,b)*k;
    return {type:"num", pre:"$", q:`Two friends share $${total} in the ratio ${a} : ${b}. How much does the person with the larger share get?`, a:big, hints:[`Add the ratio parts: ${a} + ${b} = ${a+b} parts altogether.`,`One part is $${total} ÷ ${a+b} = $${k}.`], worked:`${a+b} parts → 1 part = $${k}. Larger share = ${Math.max(a,b)} × $${k} = $${big}.`}; }
  if(Math.random()<.5){ const kg=P([2,4,5]), per=P([2.5,3,3.5,4.2,6]); const cost=Math.round(kg*per*100)/100;
    return {type:"num", pre:"$", unit:"per kg", q:`${kg} kg of apples cost $${cost.toFixed(2)}. What is the price per kilogram?`, a:per, hints:["'Per kilogram' means for 1 kg.",`Divide the total cost by ${kg}.`], worked:`$${cost.toFixed(2)} ÷ ${kg} = $${per.toFixed(2)} per kg.`}; }
  const g=R(2,6), a=R(1,5), b=R(2,7); const [x,y]=M.simp(a,b); const right=`${x} : ${y}`;
  const mc=T.mc(right,[`${y} : ${x}`, `${x+1} : ${y}`, `${x} : ${y+1}`, `${x*2} : ${y*3}`]);
  return {type:"mc", q:`Simplify the ratio ${x*g} : ${y*g}`, ...mc, hints:["Divide both parts by the same number.",`Both parts divide by ${g}.`], worked:`${x*g} ÷ ${g} = ${x} and ${y*g} ÷ ${g} = ${y}, so ${right}.`};
});

/* Competition-style puzzles (stretch, handwritten) */
S.push({zone:"forest", id:"puzzles", name:"Competition puzzles", stretch:true, bank:[
  {id:"p1", type:"num", q:"What is the smallest whole number that leaves a remainder of 1 when divided by 2, 3, 4, 5 or 6 (other than 1)?", a:61, hints:["If n leaves remainder 1, then n − 1 divides exactly by 2, 3, 4, 5 and 6.","The lowest common multiple of 2, 3, 4, 5, 6 is 60."], worked:"n − 1 must be a multiple of 2, 3, 4, 5 and 6. The smallest such number is 60, so n = 61."},
  {id:"p2", type:"num", q:"The sum of three consecutive whole numbers is 72. What is the largest of them?", a:25, hints:["Call the middle number m. The three numbers are m − 1, m and m + 1.","Their sum is 3m = 72."], worked:"3m = 72 → m = 24, so the numbers are 23, 24, 25. The largest is 25."},
  {id:"p3", type:"num", q:"How many squares of any size are on a 3 by 3 grid?", a:14, hints:["Count 1×1 squares, then 2×2, then 3×3.","There are 9 small squares and 4 squares of size 2×2."], worked:"1×1: 9, 2×2: 4, 3×3: 1. Total = 14."},
  {id:"p4", type:"num", q:"A frog is at the bottom of a 10 m well. Each day it climbs 3 m, and each night it slides back 2 m. On which day does it reach the top?", a:8, hints:["Each full day-and-night it gains 1 m. But on the final day it doesn't slide back.","After 7 days and nights it is at 7 m. What happens on day 8?"], worked:"After 7 days and nights it is at 7 m. On day 8 it climbs 3 m to reach 10 m, the top, before it can slide. Answer: day 8."},
  {id:"p5", type:"num", q:"What is the last digit of 7 × 7 × 7 × 7 (that is, 7⁴)?", a:1, hints:["Only the last digit matters each time you multiply.","7 → 49 (last digit 9) → 9 × 7 = 63 (3) → 3 × 7 = 21."], worked:"Last digits: 7, 9, 3, 1. So 7⁴ = 2401 ends in 1."},
  {id:"p6", type:"num", q:"A rectangle has a perimeter of 30 cm. Its length is twice its width. What is its area?", a:50, unit:"cm²", hints:["Let the width be w. Then the length is 2w.","Perimeter = 2(w + 2w) = 6w = 30."], worked:"6w = 30 → w = 5 cm, length = 10 cm. Area = 5 × 10 = 50 cm²."},
  {id:"p7", type:"num", q:"In a class, every student shakes hands once with every other student. There are 6 students. How many handshakes are there?", a:15, hints:["The first student shakes 5 hands. The next has 4 new handshakes, and so on.","5 + 4 + 3 + 2 + 1."], worked:"5 + 4 + 3 + 2 + 1 = 15 handshakes."},
  {id:"p8", type:"num", q:"I think of a number, double it, add 6, then halve the result. I get 10. What was my number?", a:7, hints:["Work backwards and undo each step.","Before halving it was 20. Before adding 6 it was 14."], worked:"Undo: 10 × 2 = 20, 20 − 6 = 14, 14 ÷ 2 = 7."},
  {id:"p9", type:"mc", q:"Which of these numbers is a prime number?", opts:["51","57","59","63"], a:2, hints:["A prime has exactly two factors: 1 and itself.","Try dividing each by 3. 51 = 3 × 17, 57 = 3 × 19."], worked:"51 = 3 × 17, 57 = 3 × 19, 63 = 7 × 9. Only 59 has no factors other than 1 and 59."},
  {id:"p10", type:"num", q:"What is 1 + 2 + 3 + … + 20?", a:210, hints:["Pair the numbers: 1 + 20, 2 + 19, 3 + 18 …","Each pair adds to 21, and there are 10 pairs."], worked:"10 pairs × 21 = 210."},
]});

/* ======================= ALGEBRA MINES ======================= */
add("mines","patterns","Patterns & substitution", lvl=>{
  if(lvl===1){ const a=R(2,20), d=R(2,9); const seq=[0,1,2,3].map(i=>a+i*d);
    return {type:"num", q:`What comes next?   ${seq.join(", ")}, ___`, a:a+4*d, hints:["Look at how much the numbers go up each time.",`They go up by ${d} each time.`], worked:`The pattern adds ${d}: ${seq[3]} + ${d} = ${a+4*d}.`}; }
  if(lvl===2){ const a=R(1,9), d=R(2,6); const n=P([10,12,15,20]);
    return {type:"num", q:`A pattern starts ${a}, ${a+d}, ${a+2*d}, ${a+3*d}, …  What is the ${n}th number in the pattern?`, a:a+(n-1)*d, hints:[`To get to the ${n}th term from the 1st, you add ${d} a total of ${n-1} times.`,`${a} + ${n-1} × ${d}`], worked:`${a} + (${n} − 1) × ${d} = ${a} + ${(n-1)*d} = ${a+(n-1)*d}.`}; }
  const x=R(2,6), y=-R(1,5), p=R(2,5), r=R(2,4);
  return {type:"num", q:`If x = ${x} and y = ${y}, what is the value of ${p}x − ${r}y?`, a:p*x-r*y, hints:["Replace x and y with their values. Use brackets for the negative number.",`${p} × ${x} − ${r} × (${y})`], worked:`${p} × ${x} − ${r} × (${y}) = ${p*x} − (${r*y}) = ${p*x} + ${-r*y} = ${p*x-r*y}.`};
});

add("mines","equations","Solving equations", lvl=>{
  const x=R(2,12);
  if(lvl===1){ if(Math.random()<.5){ const b=R(3,20); return {type:"num", pre:"x =", q:`Solve:  x + ${b} = ${x+b}`, a:x, hints:[`Undo + ${b} by taking ${b} away from both sides.`,`x = ${x+b} − ${b}`], worked:`x = ${x+b} − ${b} = ${x}.`}; }
    const a=R(2,9); return {type:"num", pre:"x =", q:`Solve:  ${a}x = ${a*x}`, a:x, hints:[`${a}x means ${a} × x. Undo it by dividing.`,`x = ${a*x} ÷ ${a}`], worked:`x = ${a*x} ÷ ${a} = ${x}.`}; }
  if(lvl===2){ const a=R(2,7), b=R(1,15)*P([1,-1]); const c=a*x+b;
    return {type:"num", pre:"x =", q:`Solve:  ${a}x ${M.plusMinus(b)} = ${c}`, a:x, hints:[`First undo the ${b>0?"+ "+b:"− "+(-b)}.`,`${a}x = ${a*x}. Now divide by ${a}.`], worked:`${a}x ${M.plusMinus(b)} = ${c} → ${a}x = ${a*x} → x = ${x}. Check: ${a} × ${x} ${M.plusMinus(b)} = ${c} ✓`}; }
  if(Math.random()<.5){ const a=R(2,5), b=R(1,9); const c=x+b;
    return {type:"num", pre:"x =", q:`Solve:  ${a}(x + ${b}) = ${a*c}`, a:x, hints:[`Divide both sides by ${a} first.`,`x + ${b} = ${c}`], worked:`${a}(x + ${b}) = ${a*c} → x + ${b} = ${c} → x = ${x}.`}; }
  const a=P([2,3,4,5]), b=R(1,9); const xx=a*R(1,6); const c=xx/a+b;
  return {type:"num", pre:"x =", q:`Solve:  x/${a} + ${b} = ${c}`, a:xx, hints:[`Take ${b} from both sides first.`,`x/${a} = ${c-b}. Now multiply both sides by ${a}.`], worked:`x/${a} = ${c-b} → x = ${c-b} × ${a} = ${xx}.`};
});

add("mines","indexlaws","Index laws", lvl=>{
  const b=P([2,3,5,"a","x"]); const m=R(2,6), n=R(2,5);
  const kind = lvl===1?0: lvl===2?R(0,1):R(0,2);
  if(kind===0) return {type:"num", pre:`${b}${M.sup(m)} × ${b}${M.sup(n)} = ${b} to the power of`, q:`Simplify  ${b}${M.sup(m)} × ${b}${M.sup(n)}  as one power of ${b}. What is the power?`, a:m+n, hints:[`${b}${M.sup(m)} means ${m} lots of ${b} multiplied together.`,"When you multiply powers of the same base, you ADD the powers."], worked:`${b}${M.sup(m)} × ${b}${M.sup(n)} = ${b}${M.sup(m+n)} (because ${m} + ${n} = ${m+n}).`};
  if(kind===1){ const big=m+n; return {type:"num", pre:"power =", q:`Simplify  ${b}${M.sup(big)} ÷ ${b}${M.sup(n)}  as one power of ${b}. What is the power?`, a:m, hints:["Dividing cancels out some of the repeated multiplications.","When you divide powers of the same base, you SUBTRACT the powers."], worked:`${b}${M.sup(big)} ÷ ${b}${M.sup(n)} = ${b}${M.sup(m)} (because ${big} − ${n} = ${m}).`}; }
  const p=R(2,4); return {type:"num", pre:"power =", q:`Simplify  (${b}${M.sup(m)})${M.sup(p)}  as one power of ${b}. What is the power?`, a:m*p, hints:[`(${b}${M.sup(m)})${M.sup(p)} means ${b}${M.sup(m)} multiplied by itself ${p} times.`,"A power of a power: MULTIPLY the powers."], worked:`(${b}${M.sup(m)})${M.sup(p)} = ${b}${M.sup(m*p)} (because ${m} × ${p} = ${m*p}).`};
}, {stretch:true});

add("mines","linear","Equations with x on both sides", lvl=>{
  const x=R(1,9)*(lvl===3&&Math.random()<.4?-1:1); const c=R(1,4); const a=c+R(1,4); const b=R(-10,10)||3; const d=a*x+b-c*x;
  const cx = k => k===1 ? "x" : k+"x";
  return {type:"num", pre:"x =", q:`Solve:  ${cx(a)} ${M.plusMinus(b)} = ${cx(c)} ${M.plusMinus(d)}`, a:x, hints:[`Get the x's together: take ${cx(c)} from both sides.`,`${cx(a-c)} ${M.plusMinus(b)} = ${d}. Now undo the ${b>0?"+":"−"} ${Math.abs(b)}.`], worked:`${cx(a)} − ${cx(c)} = ${cx(a-c)}, so ${cx(a-c)} ${M.plusMinus(b)} = ${d} → ${cx(a-c)} = ${d-b} → x = ${x}. Check: both sides equal ${a*x+b} ✓`};
}, {stretch:true});

add("mines","expand","Expanding brackets", lvl=>{
  const a=R(2,6)*(lvl===3?P([1,-1]):1), b=R(1,9)*(lvl>=2?P([1,-1]):1);
  const t = (k,v)=> (k===1?"":k===-1?"−":(k<0?"−"+(-k):k))+v;
  const fmt=(p,q)=>`${t(p,"x")} ${q<0?"− "+(-q):"+ "+q}`;
  const right=fmt(a,a*b); const mc=T.mc(right,[fmt(a,b), fmt(1,a*b), fmt(a,-a*b), fmt(a,a+b)]);
  return {type:"mc", q:`Expand:  ${a<0?"−"+(-a):a}(x ${b<0?"− "+(-b):"+ "+b})`, ...mc, hints:["Multiply the number outside by EACH term inside the brackets.",`${a} × x and ${a} × ${M.signed(b)}`], worked:`${a} × x = ${t(a,"x")}, and ${a} × ${M.signed(b)} = ${a*b}. So the answer is ${right}.`};
}, {stretch:true});

/* ======================= GEOMETRY DESERT ======================= */
add("desert","angles","Angles", lvl=>{
  if(lvl===1){ const a=R(25,155); return {type:"num", unit:"°", q:`Two angles sit side by side on a straight line. One is ${a}°. What is the other?`, a:180-a, hints:["Angles on a straight line add up to a special number.","They add to 180°."], worked:`180° − ${a}° = ${180-a}°.`}; }
  if(lvl===2){ const a=R(30,90), b=R(20,150-a); return {type:"num", unit:"°", q:`A triangle has angles of ${a}° and ${b}°. What is the third angle?`, a:180-a-b, hints:["The angles inside any triangle add to the same total.","They add to 180°."], worked:`180° − ${a}° − ${b}° = ${180-a-b}°.`}; }
  if(Math.random()<.5){ const a=R(60,140), b=R(40,320-a-40); const c=360-a-b; if(c<20) return T.SKILLS7.find(s=>s.id==="angles").gen(2);
    return {type:"num", unit:"°", q:`Three angles meet at a point. Two of them are ${a}° and ${b}°. What is the third angle?`, a:c, hints:["Angles all the way around a point make a full turn.","A full turn is 360°."], worked:`360° − ${a}° − ${b}° = ${c}°.`}; }
  const apex=R(20,100)*1; const base=(180-apex)/2; if(base!==Math.floor(base)) return {type:"num", unit:"°", q:`An isosceles triangle has a top angle of ${apex+1}°. What is each of the two equal base angles?`, a:(179-apex)/2, hints:["The two base angles are equal and all three add to 180°.",`180° − ${apex+1}° = ${179-apex}°, shared equally between two angles.`], worked:`(180° − ${apex+1}°) ÷ 2 = ${(179-apex)/2}°.`};
  return {type:"num", unit:"°", q:`An isosceles triangle has a top angle of ${apex}°. What is each of the two equal base angles?`, a:base, hints:["The two base angles are equal and all three add to 180°.",`180° − ${apex}° = ${180-apex}°, shared equally between two angles.`], worked:`(180° − ${apex}°) ÷ 2 = ${base}°.`};
});

add("desert","area","Area", lvl=>{
  if(lvl===1){ const l=R(3,15), w=R(2,12); return {type:"num", unit:"cm²", q:`A rectangle is ${l} cm long and ${w} cm wide. What is its area?`, a:l*w, hints:["Area of a rectangle = length × width.",`${l} × ${w}`], worked:`${l} × ${w} = ${l*w} cm².`}; }
  if(lvl===2){ if(Math.random()<.5){ const b=R(2,10)*2, h=R(3,12); return {type:"num", unit:"cm²", q:`A triangle has a base of ${b} cm and a perpendicular height of ${h} cm. What is its area?`, a:b*h/2, hints:["A triangle is half of a rectangle with the same base and height.","Area = ½ × base × height."], worked:`½ × ${b} × ${h} = ${b*h/2} cm².`}; }
    const b=R(4,14), h=R(3,10); return {type:"num", unit:"cm²", q:`A parallelogram has a base of ${b} cm and a perpendicular height of ${h} cm. What is its area?`, a:b*h, hints:["Cut off the slanted triangle end and move it to the other side. What shape do you get?","Area of a parallelogram = base × perpendicular height."], worked:`${b} × ${h} = ${b*h} cm².`}; }
  const L=R(8,14), W=R(6,10), l=R(2,L-4), w=R(2,W-3);
  return {type:"num", unit:"m²", q:`An L-shaped garden is a ${L} m by ${W} m rectangle with a ${l} m by ${w} m rectangle cut out of one corner. What is its area?`, a:L*W-l*w, hints:["Find the area of the big rectangle, then take away the cut-out part.",`${L} × ${W} = ${L*W}, and the cut-out is ${l} × ${w} = ${l*w}.`], worked:`${L*W} − ${l*w} = ${L*W-l*w} m².`};
});

add("desert","volume","Volume", lvl=>{
  const l=R(2,10), w=R(2,8), h=R(2,6);
  if(lvl<=2) return {type:"num", unit:"cm³", q:`A rectangular box is ${l} cm long, ${w} cm wide and ${h} cm high. What is its volume?`, a:l*w*h, hints:["Volume = length × width × height.",`${l} × ${w} = ${l*w}, then × ${h}.`], worked:`${l} × ${w} × ${h} = ${l*w*h} cm³.`};
  return {type:"num", unit:"cm", q:`A fish tank has a volume of ${l*w*h} cm³. Its base is ${l} cm by ${w} cm. How tall is it?`, a:h, hints:["Volume = base area × height.",`Base area = ${l} × ${w} = ${l*w}. Divide the volume by this.`], worked:`${l*w*h} ÷ ${l*w} = ${h} cm.`};
});

add("desert","coords","Coordinates & transformations", lvl=>{
  const xx=R(lvl===1?0:-5,6), yy=R(lvl===1?0:-5,6); let x=xx, y=yy; const dx=R(1,6)*P([1,-1]), dy=R(1,6)*P([1,-1]);
  if(lvl===3 && Math.random()<.5){ const x=xx||3, y=yy||-2; const right=`(${-x}, ${y})`; const mc=T.mc(right,[`(${x}, ${-y})`,`(${-x}, ${-y})`,`(${y}, ${x})`, `(${x}, ${y})`]);
    return {type:"mc", q:`The point (${x}, ${y}) is reflected in the y-axis (the vertical axis). Where does it land?`, ...mc, hints:["Reflecting in the y-axis flips the point left ↔ right.","The x-coordinate changes sign; the y-coordinate stays the same."], worked:`(${x}, ${y}) → (${-x}, ${y}).`}; }
  const right=`(${x+dx}, ${y+dy})`; const mc=T.mc(right,[`(${x-dx}, ${y+dy})`,`(${x+dy}, ${y+dx})`,`(${x+dx}, ${y-dy})`,`(${x-dx}, ${y-dy})`]);
  const h = dx>0?`${dx} right`:`${-dx} left`, v = dy>0?`${dy} up`:`${-dy} down`;
  return {type:"mc", q:`A robot starts at (${x}, ${y}). It moves ${h} and ${v}. Where does it end up?`, ...mc, hints:["Left/right changes the first number (x). Up/down changes the second (y).",`x: ${x} ${dx>0?"+":"−"} ${Math.abs(dx)}. y: ${y} ${dy>0?"+":"−"} ${Math.abs(dy)}.`], worked:`x = ${x} ${dx>0?"+":"−"} ${Math.abs(dx)} = ${x+dx}, y = ${y} ${dy>0?"+":"−"} ${Math.abs(dy)} = ${y+dy}. Answer ${right}.`};
});

add("desert","pythagoras","Pythagoras' theorem", lvl=>{
  const [a,b,c]=P([[3,4,5],[6,8,10],[5,12,13],[9,12,15],[8,15,17],[12,16,20],[7,24,25]]);
  if(lvl<3) return {type:"num", unit:"m", q:`A ramp makes a right-angled triangle. The two shorter sides are ${a} m and ${b} m. How long is the longest side (the hypotenuse)?`, a:c, hints:["Pythagoras: a² + b² = c², where c is the longest side.",`${a}² + ${b}² = ${a*a} + ${b*b} = ${a*a+b*b}. What number squared makes that?`], worked:`c² = ${a*a} + ${b*b} = ${c*c}, so c = √${c*c} = ${c} m.`};
  return {type:"num", unit:"m", q:`A ${c} m ladder leans against a wall. Its foot is ${a} m from the wall. How high up the wall does it reach?`, a:b, hints:["The ladder is the hypotenuse (longest side).",`height² = ${c}² − ${a}² = ${c*c} − ${a*a}.`], worked:`height² = ${c*c} − ${a*a} = ${b*b}, so height = ${b} m.`};
}, {stretch:true});

add("desert","circles","Circles", lvl=>{
  if(lvl<3){ const d=R(2,20); const C=Math.round(3.14*d*100)/100; return {type:"num", unit:"cm", q:`A circle has a diameter of ${d} cm. Using π ≈ 3.14, what is its circumference?`, a:C, hints:["Circumference = π × diameter.",`3.14 × ${d}`], worked:`C = 3.14 × ${d} = ${C} cm.`}; }
  const r=R(2,10); const A=Math.round(3.14*r*r*100)/100; return {type:"num", unit:"cm²", q:`A circle has a radius of ${r} cm. Using π ≈ 3.14, what is its area?`, a:A, hints:["Area of a circle = π × r × r.",`3.14 × ${r} × ${r} = 3.14 × ${r*r}`], worked:`A = 3.14 × ${r*r} = ${A} cm².`};
}, {stretch:true});

/* ======================= CHANCE & DATA PEAKS ======================= */
add("peaks","probability","Probability", lvl=>{
  if(lvl===1){ const r=R(1,6), b=R(1,6), g=R(1,5); const tot=r+b+g; const right=M.frac(b,tot,false);
    const mc=T.mc(right,[M.frac(b,tot-b,false), M.frac(r,tot,false), `1/${tot}`, M.frac(b+1,tot,false)]);
    return {type:"mc", q:`A bag has ${r} red, ${b} blue and ${g} green counters. You pick one without looking. What is the probability it is blue?`, ...mc, hints:["Probability = number of blue ÷ total number of counters.",`Total = ${r} + ${b} + ${g} = ${tot}.`], worked:`${b} blue out of ${tot} = ${b}/${tot}${right!==`${b}/${tot}`?` = ${right}`:""}.`}; }
  if(lvl===2){ const k=R(1,5); const n=6-k; const right=M.frac(n,6,false); const mc=T.mc(right,[M.frac(n+1,6,false), M.frac(k,6,false), `${n}/${k}`, "1/6"]);
    return {type:"mc", q:`You roll a normal six-sided die. What is the probability of rolling a number greater than ${k}?`, ...mc, hints:["List the numbers on a die that are greater than "+k+".",`The numbers are ${[...Array(n)].map((_,i)=>k+1+i).join(", ")}.`], worked:`${n} numbers out of 6 → ${n}/6${right!==`${n}/6`?` = ${right}`:""}.`}; }
  const p=P([[1,5],[2,5],[3,10],[1,4],[3,8],[7,10]]); const [a,b]=p; const right=M.frac(b-a,b,false); const mc=T.mc(right,[`${a}/${b}`, M.frac(b-a+1,b,false), `${b}/${a}`, M.frac(1,b-a,false)]);
  return {type:"mc", q:`The probability that it rains tomorrow is ${a}/${b}. What is the probability that it does NOT rain?`, ...mc, hints:["Something either happens or it doesn't. The two probabilities add to 1.",`1 − ${a}/${b} = ${b}/${b} − ${a}/${b}`], worked:`1 − ${a}/${b} = ${b-a}/${b}${right!==`${b-a}/${b}`?` = ${right}`:""}.`};
});

add("peaks","stats","Mean, median, mode & range", lvl=>{
  if(lvl===1){ const n=5; let arr=[...Array(n)].map(()=>R(2,20)); const s=arr.reduce((a,b)=>a+b,0); const fix=(n - s%n)%n; arr[0]+=fix; const mean=(s+fix)/n;
    return {type:"num", q:`Find the mean of these scores:  ${arr.join(", ")}`, a:mean, hints:["Mean = add them all up, then divide by how many there are.",`The total is ${s+fix}. There are ${n} scores.`], worked:`${arr.join(" + ")} = ${s+fix}. ${s+fix} ÷ ${n} = ${mean}.`}; }
  if(lvl===2){ const arr=[...Array(P([5,7]))].map(()=>R(1,30)); const sorted=arr.slice().sort((a,b)=>a-b); const med=sorted[(sorted.length-1)/2];
    if(Math.random()<.5) return {type:"num", q:`Find the median of:  ${arr.join(", ")}`, a:med, hints:["First put the numbers in order from smallest to largest.",`In order: ${sorted.join(", ")}. The median is the middle one.`], worked:`In order: ${sorted.join(", ")}. The middle value is ${med}.`};
    return {type:"num", q:`Find the range of:  ${arr.join(", ")}`, a:sorted[sorted.length-1]-sorted[0], hints:["Range = largest − smallest.",`Largest is ${sorted[sorted.length-1]}, smallest is ${sorted[0]}.`], worked:`${sorted[sorted.length-1]} − ${sorted[0]} = ${sorted[sorted.length-1]-sorted[0]}.`}; }
  const m=R(10,20), known=[R(5,25),R(5,25),R(5,25)]; const need=4*m-known.reduce((a,b)=>a+b,0); if(need<0) return T.SKILLS7.find(s=>s.id==="stats").gen(2);
  return {type:"num", q:`The mean of four numbers is ${m}. Three of them are ${known.join(", ")}. What is the fourth number?`, a:need, hints:[`If the mean of 4 numbers is ${m}, their total must be 4 × ${m}.`,`Total = ${4*m}. The three you know add to ${known.reduce((a,b)=>a+b,0)}.`], worked:`4 × ${m} = ${4*m}. ${4*m} − ${known.reduce((a,b)=>a+b,0)} = ${need}.`};
});

add("peaks","twostep","Two-step chance", lvl=>{
  const t=R(0,2);
  if(t===0){ const k=R(1,5); const right=M.frac(k,12,false); const mc=T.mc(right,[M.frac(k,6,false), M.frac(k+1,12,false), "1/2", `${k}/8`]);
    return {type:"mc", q:`You flip a coin and roll a die. What is the probability of getting heads AND a number less than ${k+1}?`, ...mc, hints:["There are 2 × 6 = 12 equally likely outcomes altogether.",`Heads with ${[...Array(k)].map((_,i)=>i+1).join(", ")}: that's ${k} outcome${k>1?"s":""}.`], worked:`${k} good outcome${k>1?"s":""} out of 12 = ${k}/12${right!==`${k}/12`?` = ${right}`:""}. (Or ½ × ${k}/6.)`}; }
  if(t===1) return {type:"mc", q:"You roll two dice. What is the probability that both show a 6?", opts:["1/36","1/12","1/6","2/6"], a:0, hints:["There are 6 × 6 = 36 possible pairs.","Only one of them is (6, 6)."], worked:"1 outcome out of 36 = 1/36. (Or 1/6 × 1/6.)"};
  return {type:"mc", q:"You flip three coins. What is the probability that all three land on tails?", opts:["1/8","1/6","1/3","3/8"], a:0, hints:["Each coin has 2 outcomes, so three coins have 2 × 2 × 2 outcomes.","Only TTT works out of 8."], worked:"½ × ½ × ½ = 1/8."};
}, {stretch:true});

/* ======================= CIRCUIT CAVES (Digital tech + thinking skills) ======================= */
add("circuits","binary","Binary numbers", lvl=>{
  if(lvl<3 || Math.random()<.5){ const bits=lvl===1?4:lvl===2?5:6; const n=R(2**(bits-1), 2**bits-1); const b=n.toString(2);
    const places=[...Array(bits)].map((_,i)=>2**(bits-1-i));
    return {type:"num", q:`The machine shows the binary number ${b}. What is it in normal (decimal) numbers?`, a:n, hints:[`Binary place values from the right are ${places.slice().reverse().join(", ")}.`, `Add the place values wherever there is a 1: ${places.filter((p,i)=>b[i]==="1").join(" + ")}.`], worked:`${b} = ${places.map((p,i)=>`${b[i]}×${p}`).join(" + ")} = ${n}.`}; }
  const n=R(5,31); const right=n.toString(2); const mc=T.mc(right,[(n+1).toString(2),(n-1).toString(2),right.split("").reverse().join(""),(n^2).toString(2)]);
  return {type:"mc", q:`Which binary number equals ${n}?`, ...mc, hints:["Place values: 16, 8, 4, 2, 1. Use the biggest one that fits first.",`${n} = ${[16,8,4,2,1].filter(p=>n&p).join(" + ")}`], worked:`${n} = ${[16,8,4,2,1].filter(p=>n&p).join(" + ")} → ${right}.`};
});

add("circuits","logic","Logic gates", lvl=>{
  const A=R(0,1), B=R(0,1), C=R(0,1); const on=v=>v?"ON":"OFF";
  let rule, val, steps;
  if(lvl===1){ const and=Math.random()<.5; val= and? (A&&B):(A||B); rule=`switch A ${and?"AND":"OR"} switch B is on`; steps=`A is ${on(A)}, B is ${on(B)}. ${and?"AND needs both":"OR needs at least one"} → ${val?"ON":"OFF"}.`; }
  else if(lvl===2){ val=(A&&B)||C; rule=`(switch A AND switch B are both on) OR switch C is on`; steps=`A AND B is ${(A&&B)?"true":"false"}. C is ${on(C)}. ${(A&&B)?"true":"false"} OR ${C?"true":"false"} = ${val?"true":"false"}.`; }
  else { val=(A||B)&&!C; rule=`(switch A OR switch B is on) AND switch C is NOT on`; steps=`A OR B is ${(A||B)?"true":"false"}. NOT C is ${!C?"true":"false"} (C is ${on(C)}). Both must be true → ${val?"true":"false"}.`; }
  return {type:"mc", keepOrder:true, q:`A lamp turns on when ${rule}.\nRight now: A is ${on(A)}, B is ${on(B)}${lvl>1?`, C is ${on(C)}`:""}. Is the lamp on?`, opts:["Yes, the lamp is ON","No, the lamp is OFF"], a:val?0:1,
    hints:["Work out the part in brackets first.","AND needs both sides true. OR needs at least one. NOT flips on ↔ off."], worked:steps+` The lamp is ${val?"ON":"OFF"}.`};
});

add("circuits","algorithms","Algorithms", lvl=>{
  if(lvl===1){ const s=R(1,10), a=R(2,9), n=R(3,6); return {type:"num", q:`A helper robot runs this program:\n  set total to ${s}\n  repeat ${n} times: add ${a} to total\nWhat is total at the end?`, a:s+a*n, hints:[`Each loop adds ${a}. It loops ${n} times.`,`${s} + ${n} × ${a}`], worked:`${s} + ${n} × ${a} = ${s+a*n}.`}; }
  if(lvl===2){ const s=R(1,4), n=R(3,5); let v=s; const tr=[v]; for(let i=0;i<n;i++){ v=v*2-1; tr.push(v);} return {type:"num", q:`Program:\n  set n to ${s+0}\n  repeat ${n} times: set n to (n × 2) − 1\nWhat is n at the end?`, a:v, hints:["Trace it step by step and write down n after each loop.",`After loop 1: ${tr[1]}. After loop 2: ${tr[2]}.`], worked:`n goes ${tr.join(" → ")}. Final n = ${v}.`}; }
  const s=R(3,12); let n=s, steps=0; const tr=[n]; while(n!==1 && steps<20){ n = n%2===0 ? n/2 : 3*n+1; steps++; tr.push(n); }
  return {type:"num", q:`Program:\n  set n to ${s}\n  while n is not 1:\n    if n is even: n = n ÷ 2\n    otherwise: n = 3 × n + 1\n    add 1 to steps\nHow many steps does it take to reach 1?`, a:steps, hints:["Trace it carefully. Write each new value of n.",`It starts ${tr.slice(0,4).join(" → ")} …`], worked:`${tr.join(" → ")}. That's ${steps} steps.`};
});

add("circuits","thinking","Thinking skills (patterns)", lvl=>{
  if(lvl===1){ const a=R(1,5), d=R(1,3); const seq=[a]; for(let i=1;i<5;i++) seq.push(seq[i-1]+d*i);
    return {type:"num", q:`What comes next?   ${seq.join(", ")}, ___`, a:seq[4]+d*5, hints:["Look at the gaps between the numbers. Do the gaps follow a pattern?",`The gaps are ${[1,2,3,4].map(i=>d*i).join(", ")}…`], worked:`Gaps grow by ${d}: next gap is ${d*5}, so ${seq[4]} + ${d*5} = ${seq[4]+d*5}.`}; }
  if(lvl===2){ const a=R(1,4); const seq=[a]; for(let i=1;i<6;i++) seq.push(i%2? seq[i-1]*2 : seq[i-1]+3);
    return {type:"num", q:`What comes next?   ${seq.slice(0,5).join(", ")}, ___`, a:seq[5], hints:["Two different rules take turns.","The rules are: × 2, then + 3, then × 2, then + 3 …"], worked:`× 2, + 3 alternate: ${seq.slice(0,5).join(", ")} → ${seq[4]} × 2 = ${seq[5]}.`}; }
  const L="ABCDEFGHIJKLMNOPQRSTUVWXYZ"; const s=R(0,8), d=R(2,4); const seq=[0,1,2,3].map(i=>L[s+i*d]); const right=L[s+4*d];
  const mc=T.mc(right,[L[s+4*d+1], L[s+4*d-1], L[s+3*d+1]]);
  return {type:"mc", q:`Which letter comes next?   ${seq.join(", ")}, ___`, ...mc, hints:["Count how many letters are skipped each time.",`Each letter is ${d} places after the one before.`], worked:`Jump ${d} letters each time: ${seq.join(" → ")} → ${right}.`};
});

S.push({zone:"circuits", id:"python", name:"Python code", stretch:true, bank:[
  {id:"py1", type:"num", q:"What does this Python code print?\n\nx = 4\nx = x * 3\nprint(x + 2)", a:14, hints:["Run it one line at a time, keeping track of x.","After line 2, x is 12."], worked:"x = 4, then x = 12, then it prints 12 + 2 = 14."},
  {id:"py2", type:"num", q:"How many times does this loop print 'hi'?\n\nfor i in range(5):\n    print('hi')", a:5, hints:["range(5) gives the numbers 0, 1, 2, 3, 4.","Count them."], worked:"range(5) → 0, 1, 2, 3, 4, which is 5 numbers, so 'hi' prints 5 times."},
  {id:"py3", type:"num", q:"What does this print?\n\ntotal = 0\nfor n in range(1, 5):\n    total = total + n\nprint(total)", a:10, hints:["range(1, 5) gives 1, 2, 3, 4 (it stops before 5).","1 + 2 + 3 + 4"], worked:"total = 1 + 2 + 3 + 4 = 10."},
  {id:"py4", type:"mc", q:"What does this print?\n\nage = 12\nif age >= 13:\n    print('teen')\nelse:\n    print('not yet a teen')", opts:["teen","not yet a teen","12","Nothing"], a:1, keepOrder:true, hints:[">= means 'greater than or equal to'.","Is 12 greater than or equal to 13?"], worked:"12 >= 13 is False, so the else part runs: 'not yet a teen'."},
  {id:"py5", type:"mc", q:"What does this print?\n\nword = 'block'\nprint(word.upper())", opts:["block","BLOCK","Block","word"], a:1, keepOrder:true, hints:[".upper() changes letters.","It makes every letter a capital."], worked:".upper() turns every letter into a capital: BLOCK."},
  {id:"py6", type:"num", q:"What does this print?\n\nitems = ['pick', 'torch', 'map']\nprint(len(items))", a:3, hints:["len() counts how many things are in the list.","Count the items in the square brackets."], worked:"There are 3 items, so len(items) is 3."},
  {id:"py7", type:"mc", q:"Python counts list positions from 0. What does this print?\n\nitems = ['pick', 'torch', 'map']\nprint(items[1])", opts:["pick","torch","map","1"], a:1, keepOrder:true, hints:["Position 0 is the first item.","items[0] is 'pick', so items[1] is the next one."], worked:"items[0] = 'pick', items[1] = 'torch'."},
  {id:"py8", type:"num", q:"What does this print?\n\nn = 17\nprint(n % 5)", a:2, hints:["% gives the remainder after dividing.","17 ÷ 5 = 3 remainder ?"], worked:"17 = 3 × 5 + 2, so 17 % 5 = 2."},
]});

window.SKILLS7_MATHS = S;
})();
