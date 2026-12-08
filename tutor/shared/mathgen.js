/* Shared maths helpers for question generators. */
(function(){
const T = window.Tutor;
const M = {};
M.simp = (n,d) => { if(d<0){n=-n;d=-d;} const g=T.gcd(n,d)||1; return [n/g, d/g]; };
/* fraction as text, simplified; improper shown as mixed number, e.g. "1 1/6" */
M.frac = (n,d,mixed=true) => {
  [n,d] = M.simp(n,d);
  if(d===1) return String(n);
  if(mixed && Math.abs(n)>d){ const w=Math.trunc(n/d), r=Math.abs(n%d); return `${w} ${r}/${d}`; }
  return `${n}/${d}`;
};
M.fracRaw = (n,d) => `${n}/${d}`;
/* nice number formatting with thin non-breaking spaces avoided: 4,682 */
M.n = x => T.fmt(x);
M.sup = p => String(p).split("").map(c=>"⁰¹²³⁴⁵⁶⁷⁸⁹"[+c]||c).join("");
M.signed = x => x<0 ? `(${x})` : String(x);
M.plusMinus = x => x<0 ? `− ${-x}` : `+ ${x}`;
window.MathGen = M;
})();
