// 다항식 전개기: 문자식을 펼쳐서 항별 계수(유리수)로 만든다. 중3 곱셈 공식·인수분해 재검산용.
// 표기: 3x²y, (x + 2)(x − 3), {분자|분모}, 위첨자 지수, ^(n)
const V = require('./v.js'), {Q, add, mul, div, eq} = V;
const SUPS = '⁰¹²³⁴⁵⁶⁷⁸⁹';
// 다항식 = Map(단항식 키 → 계수). 키: 문자와 지수 "x2y1" (상수항은 "")
const key = m => Object.keys(m).filter(v => m[v]).sort().map(v => v + m[v]).join('');
const unkey = k => { const m = {}; for (const [, v, e] of k.matchAll(/([a-z])(\d+)/g)) m[v] = +e; return m; };
const C = q => new Map(eq(q, Q(0)) ? [] : [['', q]]);
const Var = v => new Map([[v + '1', Q(1)]]);
function padd(A, B, s = 1) { const R = new Map(A); for (const [k, c] of B) { const v = add(R.get(k) || Q(0), s > 0 ? c : [-c[0], c[1]]); if (v[0]) R.set(k, v); else R.delete(k); } return R; }
function pmul(A, B) { let R = new Map(); for (const [k1, c1] of A) for (const [k2, c2] of B) { const m = unkey(k1), n = unkey(k2); for (const v in n) m[v] = (m[v] || 0) + n[v]; R = padd(R, new Map([[key(m), mul(c1, c2)]])); } return R; }
function ppow(A, n) { let R = C(Q(1)); for (let i = 0; i < n; i++) R = pmul(R, A); return R; }
const isConst = A => [...A.keys()].every(k => k === '');
const cval = A => A.get('') || Q(0);
function pe(s) {
  s = s.replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/').replace(/,(?=\d{3})/g, '')
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, m => '^(' + [...m].map(c => SUPS.indexOf(c)).join('') + ')')
    .replace(/\{/g, '((').replace(/\|/g, ')/(').replace(/\}/g, '))');
  let i = 0;
  const ws = () => { while (s[i] === ' ') i++; };
  const start = () => { ws(); return s[i] === '(' || /[a-z]/.test(s[i] || ''); };
  function E() { let v = Tm(); for (;;) { ws(); if (s[i] === '+') { i++; v = padd(v, Tm()); } else if (s[i] === '-') { i++; v = padd(v, Tm(), -1); } else return v; } }
  function Tm() { let v = U(); for (;;) { ws(); if (s[i] === '*') { i++; v = pmul(v, U()); } else if (s[i] === '/') { i++; const d = U(); if (!isConst(d)) throw new Error('문자식으로 나눔'); v = pmul(v, C(div(Q(1), cval(d)))); } else if (start()) v = pmul(v, Pw()); else return v; } }
  function U() { ws(); if (s[i] === '-') { i++; return pmul(C(Q(-1)), U()); } if (s[i] === '+') { i++; return U(); } return Pw(); }
  function Pw() { let v = A(); ws(); while (s[i] === '^') { i++; const e = A(); v = ppow(v, cval(e)[0]); ws(); } return v; }
  function A() {
    ws();
    if (s[i] === '(') { i++; const v = E(); ws(); if (s[i] !== ')') throw new Error('괄호: ' + s); i++; return v; }
    const m = s.slice(i).match(/^\d+(\.\d+)?/); if (m) { i += m[0].length; return C(V.rd(m[0])); }
    if (/[a-z]/.test(s[i] || '')) return Var(s[i++]);
    throw new Error('읽을 수 없음 @' + i + ': ' + s);
  }
  const v = E(); ws(); if (i < s.length) throw new Error('남음 @' + i + ': ' + s); return v;
}
const coef = (P, mono) => P.get(mono) || Q(0); // mono 예: "x1", "x1y1", "x2", ""
const peq = (A, B) => { const D = padd(A, B, -1); return D.size === 0; };
const same = (s1, s2) => peq(pe(s1), pe(s2));
const sumCoef = P => [...P.values()].reduce((a, c) => add(a, c), Q(0));
module.exports = { pe, coef, peq, same, padd, pmul, ppow, sumCoef, isConst, cval, C, Var, key, unkey };
