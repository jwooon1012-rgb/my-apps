// 중3 인수분해 재검산 — 보기를 직접 전개해 처음 식과 같은지(pol.js), 근호·절댓값 식은 소수로 계산
const V = require('./v.js'), {Q, add, sub, mul, div, eq, fev, feq} = V, P = require('./pol.js');
const N = +process.argv[2] || 300;
const R_ = [], mc = (n, f) => R_.push(V.runMC('factor', n, f, N)), sr = (n, f) => R_.push(V.runSR('factor', n, f, N));
const neg = q => /옳지 않은|아닌 것/.test(q);
const isInt = q => q[1] === 1;
// 한 문자(x) 다항식 → 계수 배열 [상수, x, x², ...]
const arr = (s) => { const p = P.pe(s), a = []; for (const [k, c] of p) { const m = P.unkey(k); if (Object.keys(m).some(v => v !== 'x')) throw new Error('x만'); a[m.x || 0] = c; } for (let i = 0; i < a.length; i++) a[i] = a[i] || Q(0); return a; };
const atX = (s, x) => fev(s, {x});
// 나눗셈 A ÷ B (한 문자) → 몫, 나머지가 0이어야 함
function pdiv(A, B) { A = A.slice(); const q = []; for (let i = A.length - B.length; i >= 0; i--) { const c = div(A[i + B.length - 1], B[B.length - 1]); q[i] = c; for (let j = 0; j < B.length; j++) A[i + j] = sub(A[i + j], mul(c, B[j])); }
  if (A.some(c => c[0])) throw new Error('나누어떨어지지 않음'); return q; }
const show = a => a.map((c, i) => '(' + V.fs(c).replace('/', '÷') + ')' + (i ? '*x^(' + i + ')' : '')).join(' + ');
// 인수인가: F를 보기로 나눈 몫이 정수 계수 다항식(지수도 0 이상)인지 — 단항식·이항식 인수 모두
function isFactor(F, f) {
  const m = f.match(/^([^(]*)(\((.+)\))?$/), mono = P.pe(m[1] || '1'), bin = m[3] ? P.pe(m[3]) : null;
  if (mono.size !== 1) throw new Error('앞부분이 단항식 아님 ' + f);
  const [[mk, mc_]] = [...mono]; const mm = P.unkey(mk); let Rr = new Map();
  for (const [k, c] of P.pe(F)) { const e = P.unkey(k); for (const v in mm) { e[v] = (e[v] || 0) - mm[v]; if (e[v] < 0) return false; } const cc = div(c, mc_); if (!isInt(cc)) return false; Rr.set(P.key(e), cc); }
  if (!bin) return true;
  const top = M => [...M].sort((a, b) => (P.unkey(b[0]).x || 0) - (P.unkey(a[0]).x || 0))[0];
  const [rk, rc] = top(Rr), [bk, bc] = top(bin), e = P.unkey(rk), be = P.unkey(bk);
  for (const v in be) { e[v] = (e[v] || 0) - be[v]; if (e[v] < 0) return false; }
  const k = div(rc, bc); if (!isInt(k)) return false;
  return P.peq(Rr, P.pmul(bin, new Map([[P.key(e), k]])));
}
mc('f_common', ({q}) => { const F = q.match(/^다음 중 (.+?)의 인수가 아닌 것은\?/)[1]; return {pred: c => !isFactor(F, c)}; });
// 완전제곱식: ax² + bx + c 에서 b² = 4ac (a > 0)
const perfect = s => { const a = arr(s); if (a.length !== 3) return false; return a[2][0] > 0 && eq(mul(a[1], a[1]), mul(Q(4), mul(a[2], a[0]))); };
mc('f_perfect', ({q}) => { const m = q.match(/^다음 식이 완전제곱식이 될 때, □ 안에 알맞은 (양수|수)는\?(.+)$/); return {pred: c => { const v = V.ev(c); return (m[1] !== '양수' || v[0] > 0) && perfect(m[2].replace('□', '(' + V.fs(v).replace('/', '÷') + ')')); }}; });
const factored = ({q}) => { const e = q.match(/^(.+?)[을를] 인수분해하면\?/)[1]; return {pred: c => P.same(c, e)}; };
mc('f_diff', factored); mc('f_quad2', factored); mc('f_sub', factored); mc('f_full', factored); mc('f_group', factored);
mc('f_quad', (o) => { const m = o.q.match(/^다음 중 (.+?)의 인수인 것은\?/); if (!m) return factored(o);
  return {pred: c => { const r = arr(c); if (r.length !== 2) return false; const x = -V.fs(div(r[0], r[1])).split('/').reduce((a, b) => a / b); return feq(atX(m[1], x), 0); }}; });
mc('f_tf', ({q}) => ({pred: c => { const [l, r] = c.split(' = '); return P.same(l, r) !== neg(q); }}));
mc('f_isSq', () => ({pred: perfect}));
mc('f_sumCoef', ({q}) => { const e = q.match(/^(.+?) = \(ax \+ b\)\(cx \+ d\)일 때/)[1], A = arr(e), sums = new Set();
  for (let a = 1; a <= 40; a++) for (let c = 1; c <= 40; c++) if (a * c === A[2][0]) for (let b = -100; b <= 100; b++) if (b && A[0][0] % b === 0) { const d = A[0][0] / b; if (a * d + b * c === A[1][0]) sums.add(a + b + c + d); }
  if (sums.size !== 1) throw new Error('a + b + c + d가 하나로 안 정해짐: ' + [...sums]); return {val: Q([...sums][0])}; });
// 정수 근
const iroots = s => { const out = []; for (let x = -60; x <= 60; x++) if (feq(atX(s, x), 0)) out.push(x); return out; };
mc('f_commonF', ({q}) => { const m = q.match(/^두 다항식 (.+?), (.+?)의 공통인 인수는\?/); const com = iroots(m[1]).filter(r => iroots(m[2]).includes(r)); if (com.length !== 1) throw new Error('공통근 ' + com);
  return {pred: c => P.same(c, 'x − (' + com[0] + ')')}; });
mc('f_num', ({q}) => ({val: V.ev(q.match(/^인수분해 공식을 이용하여 (.+?)[을를] 계산하면\?/)[1])}));
// a + b = s, a − b = d → a, b
const ab = cond => { const m = cond.match(/^a \+ b = (.+?), a − b = (.+)$/); const s = V.ev(m[1]), d = V.ev(m[2]); return {a: div(add(s, d), Q(2)), b: div(sub(s, d), Q(2))}; };
mc('f_value', ({q}) => { const m = q.match(/^(.+?)일 때, (.+?)의 값은\?/); if (/^x = /.test(m[1])) return {f: fev(m[2], {x: fev(m[1].slice(4))})};
  const v = ab(m[1]); return {val: V.ev(m[2], v)}; });
function rect(q) { const m = q.match(/^넓이가 (.+?)인 직사각형의 가로의 길이가 (.+?)일 때/); const h = pdiv(arr(m[1]), arr(m[2])); const H = show(h);
  return {H, L: '2*((' + m[2] + ') + (' + H + '))'}; }
mc('f_rect', ({q}) => { const r = rect(q); const e = /둘레/.test(q) ? r.L : r.H; return {pred: c => P.same(c, e)}; });
mc('f_k', ({q}) => { const A = arr(q.match(/^(.+?) \+ k가 완전제곱식/)[1]); return {val: sub(div(mul(A[1], A[1]), Q(4)), A[0])}; });
// x의 범위 안 여러 값에서 같은 값
function inRange(q, v = 'x') { const m = q.match(new RegExp('^(.+?) < ' + v + ' < (.+?)일 때, (.+?)[을를] 간단히')); const lo = fev(m[1]), hi = fev(m[2]);
  return c => [0.13, 0.5, 0.77].every(t => { const x = lo + (hi - lo) * t; return feq(fev(m[3], {[v]: x}), fev(c, {[v]: x})); }); }
mc('f_root', ({q}) => ({pred: inRange(q)}));
// 잘못 본 사람: x의 계수를 잘못 본 쪽은 상수항이 맞고, 상수항을 잘못 본 쪽은 x의 계수가 맞음
function wrongRead(q) { const m = q.match(/x의 계수를 잘못 보고 (\(.+?\)\(.+?\))[으로]+, .+?상수항을 잘못 보고 (\(.+?\)\(.+?\))[으로]+ 인수분해/); const c0 = arr(m[1])[0], b1 = arr(m[2])[1];
  return 'x² + (' + V.fs(b1) + ')x + (' + V.fs(c0) + ')'; }
mc('f_wrongRead', ({q}) => { const e = wrongRead(q); return {pred: c => P.same(c, e)}; });
mc('f_coefN', ({q}) => { const c = V.ev(q.match(/^x² \+ ax (.+?)[이가] \(x \+ p\)/)[1].replace(/ /g, ''))[0], ok = new Set();
  for (let p = -200; p <= 200; p++) if (p && c % p === 0) ok.add(p + c / p); return {pred: s => !ok.has(V.ev(s)[0])}; });
// 서술형
sr('fs_value', ({q}) => { const m = q.match(/^(.+?)일 때, (.+?)의 값을/); return {val: V.ev(m[2], ab(m[1]))}; });
sr('fs_num', ({q}) => { const m = q.match(/\(1\) (.+?) \(2\) (.+)$/); const a = V.ev(m[1]), b = V.ev(m[2]); const f = x => (x[0] < 0 ? '−' : '') + String(Math.abs(x[0])).replace(/\B(?=(\d{3})+$)/g, ',');
  return {same: s => s === '(1) ' + f(a) + ', (2) ' + f(b), show: f(a) + ' / ' + f(b)}; });
sr('fs_k', ({q}) => { const e = q.match(/^(.+?) \+ k가 완전제곱식/)[1], A = arr(e), k = sub(div(mul(A[1], A[1]), Q(4)), A[0]);
  return {same: s => { const m = s.match(/^k = (.+?), (.+)$/); return eq(V.ev(m[1]), k) && /(\)²|^x²)$/.test(m[2]) && P.same(m[2], '(' + e + ') + (' + V.fs(k).replace('/', '÷') + ')'); }, show: 'k = ' + V.fs(k)}; });
sr('fs_wrong', ({q}) => { const e = wrongRead(q); return {same: s => /^\(.+\)\(.+\)$/.test(s) && P.same(s, e), show: e}; });
sr('fs_rect', ({q}) => { const r = rect(q); return {same: s => { const m = s.match(/^세로 (.+?), 둘레 (.+)$/); return P.same(m[1], r.H) && P.same(m[2], r.L); }, show: r.H}; });
sr('fs_sub', ({q}) => { const e = q.match(/^(.+?)[을를] 인수분해하는 과정/)[1]; return {same: s => P.same(s, e) && (s.match(/\(/g) || []).length >= 3, show: e}; });
V.report(R_, 'factor');
