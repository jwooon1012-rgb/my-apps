// 문자식 계산기: 문자에 수를 넣어 값을 계산 (BigInt 유리수). 학교 표기: 3x²y, ÷ x²y(단항식은 한 덩어리), {분자|분모}, 위첨자 지수.
const SUPS = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const ab = a => a < 0n ? -a : a;
const g = (a, b) => { a = ab(a); b = ab(b); while (b) [a, b] = [b, a % b]; return a; };
function R(n, d = 1n) { n = BigInt(n); d = BigInt(d); if (d === 0n) throw new Error('0으로 나눔'); if (d < 0n) { n = -n; d = -d; } const k = g(n, d) || 1n; return [n / k, d / k]; }
const add = (a, b) => R(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
const sub = (a, b) => R(a[0] * b[1] - b[0] * a[1], a[1] * b[1]);
const mul = (a, b) => R(a[0] * b[0], a[1] * b[1]);
const div = (a, b) => R(a[0] * b[1], a[1] * b[0]);
const eq = (a, b) => a[0] * b[1] === b[0] * a[1];
function pw(a, e) { if (e[1] !== 1n) throw new Error('분수 지수'); let n = e[0], r = [1n, 1n]; const neg = n < 0n; if (neg) n = -n; if (n > 400n) throw new Error('지수 너무 큼'); for (let i = 0n; i < n; i++) r = mul(r, a); return neg ? div([1n, 1n], r) : r; }
function prep(s) {
  return s.replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/').replace(/,(?=\d{3})/g, '')
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, m => '^(' + [...m].map(c => SUPS.indexOf(c)).join('') + ')');
}
function ev(s, env = {}) {
  s = prep(s); let i = 0;
  const ws = () => { while (s[i] === ' ') i++; };
  const atomStart = () => { ws(); const c = s[i]; return c !== undefined && (/[A-Za-z□(\[{]/.test(c)); };
  function E() { let v = Tm(); for (;;) { ws(); if (s[i] === '+') { i++; v = add(v, Tm()); } else if (s[i] === '-') { i++; v = sub(v, Tm()); } else return v; } }
  function Tm() { let v = G(); for (;;) { ws(); if (s[i] === '*') { i++; v = mul(v, G()); } else if (s[i] === '/') { i++; v = div(v, G()); } else return v; } }
  function G() { ws(); if (s[i] === '-') { i++; const v = G(); return [-v[0], v[1]]; } let v = P(); while (atomStart() || /\d/.test(s[i] || '') && /[)\]}]/.test(s[i - 1] || '')) v = mul(v, P()); return v; }
  function P() { let v = A(); for (;;) { ws(); if (s[i] === '^') { i++; v = pw(v, A()); } else return v; } }
  function A() {
    ws(); const c = s[i];
    if (c === '(' || c === '[') { i++; const v = E(); ws(); if (s[i] !== (c === '(' ? ')' : ']')) throw new Error('괄호 @' + i + ' ' + s); i++; return v; }
    if (c === '{') { i++; const v = E(); ws(); if (s[i] === '|') { i++; const d = E(); ws(); if (s[i] !== '}') throw new Error('분수'); i++; return div(v, d); } if (s[i] !== '}') throw new Error('중괄호 @' + i + ' ' + s); i++; return v; }
    const m = s.slice(i).match(/^\d+(\.\d+)?/);
    if (m) { i += m[0].length; const [a, b = ''] = m[0].split('.'); return R(BigInt(a + b), 10n ** BigInt(b.length)); }
    if (/[A-Za-z□]/.test(c || '')) { i++; if (!(c in env)) throw new Error('값 없는 문자 ' + c + ' in ' + s); return env[c]; }
    throw new Error('읽을 수 없음 @' + i + ': ' + s);
  }
  const v = E(); ws(); if (i < s.length) throw new Error('남음 @' + i + ': ' + s); return v;
}
// 여러 점에서 같은 값이면 같은 식
const PTS = [[2, 3], [3, -2], [-5, 7], [7, 11], [-3, -4], [5, 1]].map(([a, b], k) => ({
  x: R(a), y: R(b), a: R(b * 2 + 1, 3), b: R(a, 5), A: R(a * 3 + b), B: R(b - 2 * a), h: R(k + 2), l: R(13 + k), S: R(17 - k), n: R(k + 1), c: R(a + 11, 7)}));
function same(s1, s2, extra = {}, pts = PTS) {
  for (const p of pts) { const env = {...p, ...extra}; let v1, v2; try { v1 = ev(s1, env); } catch (e) { if (/0으로/.test(e.message)) continue; throw e; } try { v2 = ev(s2, env); } catch (e) { if (/0으로/.test(e.message)) continue; throw e; } if (!eq(v1, v2)) return false; }
  return true;
}
const toQ = r => [Number(r[0]), Number(r[1])];
module.exports = { R, add, sub, mul, div, eq, pw, ev, same, PTS, toQ };
