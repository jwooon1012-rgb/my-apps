const V = require('./v.js'), {Q, ev, val, rd, todot, digits, eq, cmp, gcd} = V;
const N = +process.argv[2] || 300;
const finite = q => { let d = Q(q[0], q[1])[1]; while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5; return d === 1; };
const neg = q => /옳지 않은|아닌 것|없는 것/.test(q);
const fr = s => [...s.matchAll(/\{([^|}]*)\|([^}]*)\}/g)].map(m => [m[1], m[2]]);
// 소수 전개 글자에서 순환마디 추론
function inferRep(L) {
  const fp = L.split('.')[1].replace('…', '');
  for (let p = 0; p < fp.length; p++) for (let k = 1; p + 2 * k <= fp.length; k++) {
    const t = fp.slice(p); let ok = true; for (let i = k; i < t.length; i++) if (t[i] !== t[i - k]) ok = false;
    if (ok) return {pre: fp.slice(0, p), rep: fp.slice(p, p + k)};
  }
  return null;
}
function dotParts(s) { // "2.2[6][0]" → pre, rep
  const fp = (s.split('.')[1] || ''); const a = fp.indexOf('['), b = fp.lastIndexOf(']');
  return {pre: fp.slice(0, a), rep: fp.slice(a, b + 1).replace(/[\[\]]/g, '')};
}
const truth = s => {
  if (/^\d+\.\[\d\]는 유한소수이다/.test(s)) return false;
  const m = s.match(/기약분수의 분모에 (\d+)이 있으면 유한소수/); if (m) return false;
  const m2 = s.match(/기약분수의 분모의 소인수가 (\d+)나 (\d+)뿐이면/); if (m2) return [m2[1], m2[2]].sort().join() === '2,5';
  const T = {'모든 순환소수는 유리수이다.': true, '모든 유리수는 유한소수 또는 순환소수로 나타낼 수 있다.': true, '무한소수는 모두 순환소수이다.': false,
    '분모에 2나 5 이외의 소인수가 있는 분수는 유한소수로 나타낼 수 없다.': false, '분수로 나타낼 수 있는 수는 모두 유리수이다.': true, '(정수)/(0이 아닌 정수) 꼴로 나타낼 수 있는 수는 모두 유리수이다.': true,
    '순환소수 중에는 유리수가 아닌 것도 있다.': false, '순환소수는 무한소수이다.': true, '유한소수 중에는 분수로 나타낼 수 없는 것도 있다.': false,
    '유한소수는 모두 유리수이다.': true, '정수가 아닌 유리수는 모두 유한소수로 나타낼 수 있다.': false};
  if (s in T) return T[s]; throw new Error('모르는 문장: ' + s);
};
function bogi(q, truthFn) { // 보기 ㄱㄴㄷ 문제: 정답 글자 묶음
  const items = q.split('\n').slice(1).map(l => l.match(/^([ㄱ-ㅎ])\. (.*)$/)).filter(Boolean);
  return items.filter(m => truthFn(m[2])).map(m => m[1]).join(', ');
}
function range(q) { // "50 이하의 자연수" "두 자리 자연수" "100 이하"
  if (/두 자리/.test(q)) return [10, 99]; const m0 = q.match(/(\d+)보다 작은 자연수/); if (m0) return [1, +m0[1] - 1]; const m = q.match(/(\d+) 이하의/); if (m) return [1, +m[1]]; throw new Error('범위?');
}
function linSolve(s) { const [l, r] = s.split('='); const f = x => V.sub(ev(l, {x}), ev(r, {x})); const a = V.sub(f([1, 1]), f([0, 1])), b = f([0, 1]); return V.div([-b[0], b[1]], a); }
function mistake(q) {
  const m = q.match(/자연수에 (\S+?)[을를] 곱해야 할 것을 잘못하여 (\S+?)[을를] 곱했더니 바르게 계산한 값보다 (\S+?)만큼 (작아|커)/);
  const R = rd(m[1]), S = rd(m[2]), D = rd(m[3]); const diff = m[4] === '작아' ? V.sub(R, S) : V.sub(S, R); return V.div(D, diff);
}
function two(q) {
  const [[a, D], [n, b]] = fr(q); const den = +D, nn = +n; const hits = [];
  for (let x = 10; x <= 99; x++) { const r = Q(x, den); if (finite(r) && r[0] === nn) hits.push(x + r[1]); }
  if (hits.length !== 1) throw new Error('a가 하나로 안 정해짐: ' + hits); return Q(hits[0]);
}
function both(q) { const [[, d1], [, d2]] = fr(q); const [lo, hi] = range(q); let c = 0; for (let x = lo; x <= hi; x++) if (finite(Q(x, +d1)) && finite(Q(x, +d2))) c++; return Q(c); }
const R = [], mc = (n, f) => R.push(V.runMC('dec', n, f, N)), sr = (n, f) => R.push(V.runSR('dec', n, f, N));
mc('d_notation', ({q}) => ({pred: c => { const [L, Rr] = c.split(' = '); const v = rd(Rr); const ok = todot(v) === Rr && (L.replace('…', '')).split('.')[1] === digits(v, L.replace('…', '').split('.')[1].length) && L.split('.')[0] === Rr.split('.')[0]; return neg(q) ? !ok : ok; }}));
mc('d_cycle', ({q}) => ({pred: c => { const m = c.match(/^(\S+) → 순환마디 (\d+)$/); const r = inferRep(m[1]); const ok = r.rep === m[2]; return neg(q) ? !ok : ok; }}));
mc('d_finite', ({q}) => ({pred: c => { const f = finite(ev(c)); return neg(q) ? !f : f; }}));
mc('d_power', ({q}) => { const s = q.match(/순환소수 (\S+?)을|순환소수 (\S+?)를/); const x = s[1] || s[2]; if (todot(rd(x)) !== x) throw new Error('표기'); const {pre, rep} = dotParts(x); const want = (pre.length + rep.length) + ',' + pre.length;
  return {pred: c => { const m = c.match(/^(\d+)x − (\d*)x$/); return m && (Math.log10(+m[1]) + ',' + Math.log10(+(m[2] || 1))) === want; }}; });
mc('d_tofrac', ({q}) => ({val: rd(q.match(/순환소수 (\S+?)[을를] 기약분수/)[1])}));
mc('d_props', ({q}) => /보기|ㄱ\./.test(q) ? {pred: c => c === bogi(q, truth)} : {pred: c => truth(c) !== neg(q)});
mc('d_fracform', ({q}) => ({pred: c => { const [L, Rr] = c.split(' = '); const ok = eq(rd(L), ev(Rr)); return neg(q) ? !ok : ok; }}));
mc('d_min', ({q}) => { const f = ev(fr(q)[0].map(s => '(' + s + ')').join('/')); let d = f[1]; while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5; return {val: Q(d)}; });
mc('d_canbe', ({q}) => { const den = ev(fr(q)[0][1]); return {pred: c => finite(V.div(ev(c), den)) !== neg(q)}; });
mc('d_count', ({q}) => { const den = ev(fr(q)[0][1]); const [lo, hi] = range(q); let k = 0; for (let x = lo; x <= hi; x++) if (finite(Q(x * den[1], den[0]))) k++; return {val: Q(k)}; });
mc('d_nth', ({q}) => { const f = ev('{' + fr(q)[0].join('|') + '}'); const n = +q.match(/(\d+)번째/)[1]; return {val: Q(+digits(f, n)[n - 1])}; });
mc('d_compare', ({q}) => ({pred: c => { const m = c.match(/^(.+?) (>|<|=|≥|≤) (.+)$/); const d = cmp(ev(m[1]), ev(m[3])); const ok = {'>': d > 0, '<': d < 0, '=': d === 0, '≥': d >= 0, '≤': d <= 0}[m[2]]; return neg(q) ? !ok : ok; }}));
mc('d_calc', ({q}) => ({val: ev(q.split('을 계산')[0].split('를 계산')[0])}));
mc('d_eq', ({q}) => ({val: linSolve(q.match(/방정식 (.+)의 해/)[1])}));
mc('d_mulnat', ({q}) => ({val: Q(rd(q.match(/순환소수 (\S+?)에/)[1])[1])}));
mc('d_two', ({q}) => ({val: two(q)}));
mc('d_mistake', ({q}) => ({val: mistake(q)}));
mc('d_range', ({q}) => { const m = q.split('\n')[1].match(/^(\S+) (<|≤) 0\.\[x\] (<|≤) (\S+)$/); let k = 0; for (let x = 1; x <= 9; x++) { const v = Q(x, 9); const a = cmp(ev(m[1]), v), b = cmp(v, ev(m[4])); if ((m[2] === '<' ? a < 0 : a <= 0) && (m[3] === '<' ? b < 0 : b <= 0)) k++; } return {val: Q(k)}; });
mc('d_both', ({q}) => ({val: both(q)}));
mc('d_sum', ({q}) => { const f = ev('{' + fr(q)[0].join('|') + '}'); const n = +q.match(/(\d+)번째 자리까지/)[1]; return {val: Q([...digits(f, n)].reduce((s, d) => s + +d, 0))}; });
mc('d_list', ({q}) => { const D = +fr(q)[0][1]; let k = 0; for (let x = 1; x < D; x++) if (finite(Q(x, D))) k++; return {val: Q(k)}; });
sr('ds_conv', ({q}) => ({val: rd(q.match(/순환소수 (\S+?)[을를] x라/)[1])}));
sr('ds_wrong', ({q}) => { const a = rd(q.match(/분모를 잘못 보아서 (\S+?)[으로]+ 나타내/)[1]), b = rd(q.match(/분자를 잘못 보아서 (\S+?)[으로]+ 나타내/)[1]); if (gcd(a[0], b[1]) !== 1) return {show: '기약분수 아님'}; const t = todot(Q(a[0], b[1])); return {same: s => s.replace(/ /g, '') === t, show: t}; });
sr('ds_eq', ({q}) => ({val: linSolve(q.split('\n')[1])}));
sr('ds_two', ({q}) => ({val: two(q)}));
sr('ds_mistake', ({q}) => ({val: mistake(q)}));
sr('ds_both', ({q}) => ({val: both(q)}));
// 새 유형: 0.ȧḃ + 0.ḃȧ, 분모에 미지수
mc('d_digitsum', ({q}) => { const m = q.match(/0\.\[a\]\[b\] \+ 0\.\[b\]\[a\] = (\S+?)이고 a − b = (\d+)일 때, ab의 값/); const S = rd(m[1]), k = +m[2], h = [];
  for (let a = 1; a <= 9; a++) for (let b = 1; b <= 9; b++) if (a !== b && a - b === k && eq(V.add(Q(10 * a + b, 99), Q(10 * b + a, 99)), S)) h.push(a * b);
  if (h.length !== 1) throw new Error('해 ' + h); return {val: Q(h[0])}; });
mc('d_denom', ({q}) => { const [[n, d]] = fr(q); if (!/한 자리 자연수 a/.test(q)) throw new Error('범위'); const xs = [];
  for (let a = 1; a <= 9; a++) { const D = ev(d, {a: Q(a)}); if (finite(Q(+n * D[1], D[0]))) xs.push(a); }
  return {val: Q(/더하면/.test(q) ? xs.reduce((s, x) => s + x, 0) : xs.length)}; });
V.report(R, 'dec');
