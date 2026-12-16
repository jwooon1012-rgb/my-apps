const V = require('./v.js'), {Q, ev, val, eq, cmp, add, sub, mul, div} = V;
const N = +process.argv[2] || 300;
const neg = q => /옳지 않은|아닌 것/.test(q);
const OPS = ['≤', '≥', '<', '>'];
const flip = o => ({'<': '>', '>': '<', '≤': '≥', '≥': '≤'}[o]);
const test = (o, d) => ({'<': d < 0, '>': d > 0, '≤': d <= 0, '≥': d >= 0, '=': d === 0}[o]);
function splitIneq(s) { const m = s.match(/^(.+?) (≤|≥|<|>|=) (.+)$/); if (!m) return null; return {l: m[1], op: m[2], r: m[3]}; }
const f = (e, x, env = {}) => ev(e, {...env, x});
// 일차부등식 풀기 → {op, k} (x op k)
function solve(s, env = {}) {
  const t = splitIneq(s); const g = x => sub(f(t.l, x, env), f(t.r, x, env));
  const b = g([0, 1]), a = sub(g([1, 1]), b); if (a[0] === 0) throw new Error('일차 아님 ' + s);
  const k = div([-b[0], b[1]], a); return {op: a[0] > 0 ? t.op : flip(t.op), k};
}
const sol = s => { const m = s.match(/^x (≤|≥|<|>) (.+)$/); return m ? {op: m[1], k: ev(m[2])} : null; };
const sameSol = (a, b) => a && b && a.op === b.op && eq(a.k, b.k);
// 수직선 그림 읽기
function readNL(svg) {
  const ticks = [...svg.matchAll(/<text x="([\d.]+)"[^>]*>([−\d]+)<\/text>/g)].map(m => [+m[1], +m[2].replace('−', '-')]);
  const c = svg.match(/<circle cx="([\d.]+)"[^>]*fill="([^"]+)"/); const cx = +c[1];
  const [p0, p1] = [ticks[0], ticks[ticks.length - 1]]; const k = p0[1] + (cx - p0[0]) * (p1[1] - p0[1]) / (p1[0] - p0[0]);
  const right = /l-6 -3\.5/.test(svg); const closed = c[2] !== '#fff';
  return {op: right ? (closed ? '≥' : '>') : (closed ? '≤' : '<'), k: Q(Math.round(k * 1000), 1000)};
}
// 문장 → 바른 부등식 (x에 대한 참/거짓 함수)
const n = s => +s.replace(/,/g, '');
function sentence(s) {
  let m;
  if (m = s.match(/^([\d,]+)원짜리 공책 x권과 ([\d,]+)원짜리 펜 (\d+)자루의 값은 ([\d,]+)원을 넘지 않는다\.$/)) return `${n(m[1])}x + ${n(m[2]) * +m[3]} ≤ ${n(m[4])}`;
  if (m = s.match(/^x를 (\d+)[으로]+ 나눈 수는 x에서 (\d+)[을를] 뺀 수보다 크거나 같다\.$/)) return `x/${m[1]} ≥ x - ${m[2]}`;
  if (m = s.match(/^x에 (\d+)[을를] 더한 수는 x의 (\d+)배 이하이다\.$/)) return `x + ${m[1]} ≤ ${m[2]}x`;
  if (m = s.match(/^x에서 (\d+)[을를] 뺀 수의 (\d+)배는 (\d+)보다 크지 않다\.$/)) return `${m[2]}(x - ${m[1]}) ≤ ${m[3]}`;
  if (m = s.match(/^x의 (\d+)배에서 (\d+)[을를] 뺀 수는 (\d+)보다 작지 않다\.$/)) return `${m[1]}x - ${m[2]} ≥ ${m[3]}`;
  if (m = s.match(/^x의 \{(\d+)\|(\d+)\}에 (\d+)[을를] 더한 수는 (\d+)보다 크다\.$/)) return `${m[1]}x/${m[2]} + ${m[3]} > ${m[4]}`;
  if (m = s.match(/^무게가 (\d+) g인 상자에 한 개에 (\d+) g인 물건 x개를 넣었더니 전체 무게가 (\d+) kg 이하였다\.$/)) return `${m[1]} + ${m[2]}x ≤ ${+m[3] * 1000}`;
  if (m = s.match(/^시속 (\d+) km로 x시간 동안 걸은 거리는 (\d+) km 이상이다\.$/)) return `${m[1]}x ≥ ${m[2]}`;
  if (m = s.match(/^한 개에 ([\d,]+)원인 사탕 x개의 가격은 ([\d,]+)원 미만이다\.$/)) return `${n(m[1])}x < ${n(m[2])}`;
  if (m = s.match(/^한 변의 길이가 x cm인 정삼각형의 둘레의 길이는 (\d+) cm 초과이다\.$/)) return `3x > ${m[1]}`;
  if (m = s.match(/^현재 x세인 동생의 (\d+)년 후의 나이는 (\d+)세보다 적다\.$/)) return `x + ${m[1]} < ${m[2]}`;
  throw new Error('모르는 문장: ' + s);
}
const XS = []; for (let i = -400; i <= 4000; i++) XS.push(i / 4); XS.push(...[1 / 3, 2 / 3, 10 / 3, 1000 / 3]);
function ineqFn(s) { const t = splitIneq(s); return x => { const d = cmp(f(t.l, Q(Math.round(x * 12), 12)), f(t.r, Q(Math.round(x * 12), 12))); return test(t.op, d); }; }
const equiv = (A, B) => XS.every(x => A(x) === B(x));
function isLinIneq(s) {
  const t = splitIneq(s); if (!t || t.op === '=') return false; if (/\|x\}/.test(s)) return false;
  const g = x => sub(f(t.l, Q(x)), f(t.r, Q(x))); const v = [0, 1, 2, 3].map(g);
  const d2 = sub(sub(v[2], v[1]), sub(v[1], v[0])); if (d2[0] !== 0) return false; return sub(v[1], v[0])[0] !== 0;
}
// 정수 해 a 찾기
function findA(test, lo = -60, hi = 60, step = 1) { const h = []; for (let a = lo; a <= hi; a += step) { try { if (test(Q(Math.round(a * 4), 4))) h.push(Q(Math.round(a * 4), 4)); } catch (e) {} } if (h.length !== 1) throw new Error('a 개수 ' + h.length); return h[0]; }
// 자연수 개수 조건 → a 범위 (a에 대한 참/거짓)
function countRange(q) {
  const m = q.match(/일차부등식 (.+?)[을를] 만족하는 자연수 x가 (\d+)개일 때/); const e = m[1], c = +m[2];
  return a => { let k = 0; for (let x = 1; x <= 200; x++) { const t = splitIneq(e); if (test(t.op, cmp(f(t.l, Q(x), {a}), f(t.r, Q(x), {a})))) k++; else break; } return k === c; };
}
function rangeFn(s, v) { // "0 < a ≤ 3" → 함수
  const m = s.match(new RegExp('^(\\S+) (<|≤) ' + v + ' (<|≤) (\\S+)$')); if (!m) return null; const lo = ev(m[1]), hi = ev(m[4]);
  return a => (m[2] === '<' ? cmp(lo, a) < 0 : cmp(lo, a) <= 0) && (m[3] === '<' ? cmp(a, hi) < 0 : cmp(a, hi) <= 0);
}
const AS = []; for (let i = -240; i <= 240; i++) AS.push(Q(i, 8));
const R = [], mc = (nm, fn) => R.push(V.runMC('ineq', nm, fn, N)), sr = (nm, fn) => R.push(V.runSR('ineq', nm, fn, N));
mc('n_prop', ({q}) => { const rel = q.match(/^a (≤|≥|<|>) b일 때/)[1]; const ds = [-1, 0, 1].filter(d => test(rel, d));
  return {pred: c => { const t = splitIneq(c); const L = x => ev(t.l, {a: x}), Rr = x => ev(t.r, {b: x});
    [Q(0), Q(3), Q(-2)].forEach(z => { if (!eq(L(z), Rr(z))) throw new Error('양변 모양 다름 ' + c); });
    const k = sub(L(Q(1)), L(Q(0))); const ok = ds.every(d => test(t.op, Math.sign(k[0] * d))); return neg(q) ? !ok : ok; }}; });
mc('n_write', ({q}) => ({pred: c => { const [s, e] = c.split(' → '); const ok = sameSol(solve(sentence(s)), solve(e)); return neg(q) ? !ok : ok; }}));
mc('n_isineq', ({q}) => ({pred: c => isLinIneq(c) !== neg(q)}));
mc('n_solve', ({q}) => { const S = solve(q.match(/일차부등식 (.+?)의 해는/)[1]); return {pred: c => sameSol(sol(c), S)}; });
mc('n_frac', ({q}) => { const S = solve(q.match(/일차부등식 (.+?)의 해는/)[1]); return {pred: c => sameSol(sol(c), S)}; });
mc('n_line', ({q, rawch}) => { const S = solve(q.match(/일차부등식 (.+?)의 해를/)[1]); return {pred: (c, i) => sameSol(readNL(rawch[i]), S)}; });
mc('n_lineQ', ({raw}) => { const S = readNL(V.svgs(raw)[0]); return {pred: c => sameSol(solve(c), S)}; });
mc('n_nat', ({q}) => { const t = splitIneq(q.match(/일차부등식 (.+?)[을를] 만족하는/)[1]); let k = 0; for (let x = 1; x <= 500; x++) if (test(t.op, cmp(f(t.l, Q(x)), f(t.r, Q(x))))) k++; if (k > 400) throw new Error('무한'); return {val: Q(k)}; });
mc('n_given', ({q}) => { const m = q.match(/일차부등식 (.+?)의 해가 (x .+?)일 때/); const S = sol(m[2]); return {val: findA(a => sameSol(solve(m[1], {a}), S))}; });
mc('n_range', ({q}) => { const m = q.match(/^(\S+) (<|≤) x (<|≤) (\S+)일 때, A = (.+?)의 값의 범위/); const lo = ev(m[1]), hi = ev(m[4]);
  let e1 = [f(m[5], lo), m[2]], e2 = [f(m[5], hi), m[3]]; if (cmp(e1[0], e2[0]) > 0) [e1, e2] = [e2, e1];
  return {pred: c => { const k = c.match(/^(\S+) (<|≤) A (<|≤) (\S+)$/); return k && eq(ev(k[1]), e1[0]) && k[2] === e1[1] && eq(ev(k[4]), e2[0]) && k[3] === e2[1]; }}; });
const better = q => { const m = q.match(/값은 ([\d,]+)원인데, 할인 매장에서는 ([\d,]+)원입니다\. .*교통비가 ([\d,]+)원/); const [p, d, t] = [n(m[1]), n(m[2]), n(m[3])]; for (let k = 1; k < 1000; k++) if (d * k + t < p * k) return Q(k); };
const group = q => { const m = q.match(/한 사람당 ([\d,]+)원이고, (\d+)명 이상의 단체는 입장료의 (\d+)%를 할인/); const [p, G, d] = [n(m[1]), +m[2], +m[3]]; for (let k = 1; k < G; k++) if (k * p * 100 > G * p * (100 - d)) return Q(k); };
const buy = q => { const m = q.match(/에 ([\d,]+)원인 (\S+?)[와과] 한 \S+에 ([\d,]+)원인 \S+? 합하여 (\d+)개를 사려고 합니다\. 전체 가격이 ([\d,]+)원 이하/); const [a, b, c, M] = [n(m[1]), n(m[3]), +m[4], n(m[5])]; let best = -1; for (let k = 0; k <= c; k++) if (a * k + b * (c - k) <= M) best = k; return Q(best); };
const trip = q => { const m = q.match(/시속 (\d+) km로, 내려올 때는 같은 길을 시속 (\d+) km로 걸어서 (.+?) 이내에/); const T = ev(m[3].replace(/(\d+)시간 (\d+)분/, '($1+$2/60)').replace(/(\d+)시간/, '$1')); return div(T, add(Q(1, +m[1]), Q(1, +m[2]))); };
const salt = q => { const m = q.match(/(\d+)%의 소금물 (\d+) g에 물을 넣어 농도가 (\d+)% 이하/); const [c1, W, c2] = [+m[1], +m[2], +m[3]]; return sub(Q(c1 * W, c2), Q(W)); };
const kmval = c => val(c.replace(/ km$| g$|명 이상$|명$|개$|권$/, ''));
mc('nw_max', ({q}) => ({val: buy(q)}));
mc('nw_better', ({q}) => ({val: better(q)}));
mc('nw_avg', ({q}) => { const s = V.nums(q.match(/에서 (.+?)을 받았습니다/)[1]); const m = q.match(/(\S+) 번의 시험 점수의 평균이 (\d+)점/); return {val: Q(+m[2] * (s.length + 1) - s.reduce((a, b) => a + b, 0))}; });
mc('nw_trip', ({q}) => ({val: trip(q)}));
mc('nw_plan', ({q}) => { const m = q.match(/A는 기본요금이 ([\d,]+)원이고 통화 (\d+)분마다 ([\d,]+)원이 추가되며, 요금제 B는 기본요금이 ([\d,]+)원이고 통화 (\d+)분마다 ([\d,]+)원/);
  const A = t => n(m[1]) + Math.floor(t / +m[2]) * n(m[3]), B = t => n(m[4]) + Math.floor(t / +m[5]) * n(m[6]); let k = 0; while (!(B(k) < A(k))) k++; for (let t = k; t < k + 500; t++) if (!(B(t) < A(t))) throw new Error('이후에 다시 불리'); return {val: Q(k)}; });
mc('n_same', ({q}) => { const [a1, a2] = q.split('\n')[1].split(', '); const S = solve(a1); return {val: findA(a => sameSol(solve(a2, {a}), S))}; });
mc('n_param', ({q}) => { const m = q.match(/^a (<|>) (\S+)일 때, x에 대한 일차부등식 (.+?)의 해는/); const b = ev(m[2]); const as = [Q(1, 2), Q(1), Q(3), Q(7, 3), Q(10)].map(d => m[1] === '<' ? sub(b, d) : add(b, d));
  const ss = as.map(a => solve(m[3], {a})); if (!ss.every(s => sameSol(s, ss[0]))) throw new Error('a에 따라 해가 다름'); return {pred: c => sameSol(sol(c), ss[0])}; });
mc('n_count', ({q}) => { const T = countRange(q); return {pred: c => { const F = rangeFn(c, 'a'); return F && AS.every(a => F(a) === T(a)); }}; });
mc('nw_salt', ({q}) => ({val: salt(q)}));
mc('nw_group', ({q}) => ({val: group(q)}));
mc('nw_shop', ({q}) => { const m = q.match(/시각까지 (\d+)분의 여유가 .*시속 (\d+) km로 걷고 물건을 사는 데 (\d+)분/); return {val: Q((+m[1] - +m[3]) * +m[2], 120)}; });
sr('ns_max', ({q}) => ({val: buy(q)}));
sr('ns_better', ({q}) => ({val: group(q)}));
sr('ns_trip', ({q}) => ({val: trip(q)}));
sr('ns_count', ({q}) => { const T = countRange(q); return {same: a => { const F = rangeFn(a, 'a'); return F && AS.every(x => F(x) === T(x)); }}; });
sr('ns_same', ({q}) => { const [a1, a2] = q.split('\n')[1].split(', '); const S = solve(a1); return {val: findA(a => sameSol(solve(a2, {a}), S))}; });
sr('ns_salt', ({q}) => ({val: salt(q)}));
// 새 유형: 연속하는 수, 정가·원가·이익, 갈 때와 올 때 길이 다름
const nn = s => +s.replace(/,/g, '');
mc('nw_consec', ({q}) => { const m = q.match(/연속하는 세 (자연수|짝수|홀수)의 합이 (\d+)( 이하일|보다 작을) 때, 이와 같은 세 \S+ 중 가장 큰 수가 될 수 있는 가장 큰 값/); const S = +m[2], le = m[3] === ' 이하일';
  let best = null; for (let x = 1; x < 300; x++) { const s = m[1] === '자연수' ? [x, x + 1, x + 2] : [x, x + 2, x + 4]; if (m[1] === '짝수' && x % 2 || m[1] === '홀수' && x % 2 === 0) continue; const t = s[0] + s[1] + s[2]; if (le ? t <= S : t < S) best = s[2]; }
  return {val: Q(best)}; });
const profitWon = q => { const m = q.match(/원가가 ([\d,]+)원인 물건에 원가의 (\d+)%의 이익을 붙여 정가를 정했습니다\. 이 물건을 정가에서 할인하여 팔아도 원가의 (\d+)% 이상의 이익을 얻으려면, 최대 얼마까지/); if (!m) return null;
  const A = Q(nn(m[1])), P = mul(A, Q(100 + +m[2], 100)); return sub(sub(P, A), mul(A, Q(+m[3], 100))); };
mc('nw_profit', ({q}) => { const w = profitWon(q); if (w) return {val: w};
  const m = q.match(/원가가 ([\d,]+)원인 물건에 원가의 (\d+)%의 이익을 붙여 정가를 정했습니다\. 이 물건을 정가의 몇 %까지 할인하여 팔아야 원가의 (\d+)% 이상의 이익/); const A = Q(nn(m[1])), P = mul(A, Q(100 + +m[2], 100)), need = mul(A, Q(100 + +m[3], 100));
  return {val: mul(Q(100), div(sub(P, need), P))}; });
sr('ns_profit', ({q}) => ({val: profitWon(q)}));
mc('nw_route', ({q}) => { const m = q.match(/갈 때는 시속 (\d+) km로 걷고, 올 때는 갈 때보다 (\d+) km 더 먼 길을 시속 (\d+) km로 걸어서 전체 걸리는 시간이 (\d+)시간 이내/); const [a, k, b, T] = m.slice(1, 5).map(z => Q(+z));
  return {val: div(sub(T, div(k, b)), add(div(Q(1), a), div(Q(1), b)))}; });
V.report(R, 'ineq');
