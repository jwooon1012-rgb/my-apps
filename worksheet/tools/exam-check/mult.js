// 중3 다항식의 곱셈 재검산 — 식을 직접 전개(pol.js)하거나, 근호가 있는 식은 소수로 계산
const V = require('./v.js'), {Q, add, sub, mul, div, eq, fev, feq} = V, P = require('./pol.js');
const N = +process.argv[2] || 300;
const R_ = [], mc = (n, f) => R_.push(V.runMC('mult', n, f, N)), sr = (n, f) => R_.push(V.runSR('mult', n, f, N));
const neg = q => /옳지 않은|아닌 것/.test(q);
const mono = name => { const k = [...P.pe(name).keys()]; if (k.length !== 1) throw new Error('단항식 아님 ' + name); return k[0]; };
const coefOf = (ex, name) => P.coef(P.pe(ex), mono(name));
// 미지수 두 개(first는 정수 후보를 대 보고, second는 일차식으로 풀기)로 항등식 맞추기
function fit(eqs, first, second, ok = () => true) {
  const [l, r] = eqs.split(' = '); const out = [];
  for (let a = -60; a <= 60; a++) { if (!ok(a)) continue;
    const sub_ = s => s.replace(new RegExp(first, 'g'), '(' + a + ')').replace(new RegExp(second, 'g'), 'z');
    const D = P.padd(P.pe(sub_(l)), P.pe(sub_(r)), -1);
    let zk = [...D.keys()].find(k => /z1/.test(k)); if (!zk) continue;
    const base = P.key((m => { delete m.z; return m; })(P.unkey(zk)));
    const z = div(sub(Q(0), D.get(base) || Q(0)), D.get(zk));
    const D2 = P.padd(P.pe(sub_(l).replace(/z/g, '(' + V.fs(z).replace('/', '÷') + ')')), P.pe(sub_(r).replace(/z/g, '(' + V.fs(z).replace('/', '÷') + ')')), -1);
    if (D2.size === 0) out.push([a, z]); }
  if (out.length !== 1) throw new Error('해가 ' + out.length + '개'); return out[0];
}
mc('m_expand', ({q}) => { const m = q.match(/^(.+?)[을를] 전개하였을 때, (.+?)의 계수는\?/); return {val: coefOf(m[1], m[2])}; });
mc('m_coef2', ({q}) => { const m = q.match(/^(.+?)[을를] 전개하였을 때, (.+?)의 계수는\?/); return {val: coefOf(m[1], m[2])}; });
const expanded = ({q}) => { const e = q.match(/^(.+?)[을를] (전개한 것은|간단히 하면)\?/)[1]; return {pred: c => P.same(c, e)}; };
mc('m_sq', expanded); mc('m_diff', expanded); mc('m_simplify', expanded);
mc('m_xab', ({q}) => { const e = P.pe(q.match(/^(.+?) = x² \+ Ax \+ B일 때/)[1]); return {val: add(P.coef(e, 'x1'), P.coef(e, ''))}; });
mc('m_box', ({q}) => { const m = q.match(/^(.+? = .+?)일 때, 상수 A, B에 대하여 A \+ B의 값은\? \(단, A > (\d+)\)/); const [a, b] = fit(m[1], 'A', 'B', a => a > +m[2]); return {val: add(Q(a), b)}; });
mc('m_find', ({q}) => { const m = q.match(/^(.+? = .+?)일 때, 상수 A, D에 대하여 A \+ D의 값은\?/); const [a, d] = fit(m[1], 'A', 'D'); return {val: add(Q(a), d)}; });
// 수의 계산에 알맞은 공식: N² → 50의 배수 ± k 꼴, p × q → 가운데 수가 딱 떨어지면 합차, 아니면 (x + a)(x + b)
mc('m_numF', ({q}) => { let m, want;
  if (m = q.match(/^(\d+)²[을를] 계산할 때/)) { const n = +m[1], r = Math.round(n / 50) * 50; want = n > r ? '(a + b)²' : '(a − b)²'; if (n === r) throw new Error('딱 떨어짐'); }
  else { m = q.match(/^(\d+) × (\d+)[을를] 계산할 때/); const a = +m[1], b = +m[2]; want = (a + b) % 100 === 0 && a !== b ? '(a + b)(a − b)' : '(x + a)(x + b)'; }
  return {pred: c => c.startsWith(want + ' = ')}; });
mc('m_wrongTF', ({q}) => ({pred: c => { const [l, r] = c.split(' = '); return P.same(l, r) !== neg(q); }}));
mc('m_numV', ({q}) => ({val: V.ev(q.match(/^(.+?)의 값은\?/)[1])}));
const calcF = ({q}) => ({f: fev(q.match(/^(.+?)[을를] 계산하면\?/)[1])});
mc('m_rootMul', calcF); mc('m_ratRoot', calcF);
// 두 문자 합·곱 조건: (합)² = S, 곱 = p 로 풀어 대칭식 값 구하기
function sym(conds, target) {
  const v = conds.match(/[a-z]/)[0], w_ = v === 'x' ? 'y' : 'b', E = []; // 각 조건: S·α + p·β = 값
  for (const c of conds.split(', ')) { const [l, r] = c.split(' = '); const val = V.ev(r);
    if (l === v + ' + ' + w_) E.push([1, 0, mul(val, val)]); else if (l === v + ' − ' + w_) E.push([1, -4, mul(val, val)]);
    else if (l === v + w_) E.push([0, 1, val]); else if (l === v + '² + ' + w_ + '²') E.push([1, -2, val]); else throw new Error('조건 ' + c); }
  const [[a1, b1, c1], [a2, b2, c2]] = E, det = a1 * b2 - a2 * b1; if (!det) throw new Error('못 풂');
  const S = div(sub(mul(c1, Q(b2)), mul(c2, Q(b1))), Q(det)), p = div(sub(mul(c2, Q(a1)), mul(c1, Q(a2))), Q(det));
  const T = P.pe(target), k2 = P.coef(T, v + '2'); if (!eq(k2, P.coef(T, w_ + '2')) || [...T.keys()].some(k => ![v + '2', w_ + '2', v + '1' + w_ + '1', ''].includes(k))) throw new Error('대칭식 아님 ' + target);
  return add(add(mul(k2, sub(S, mul(Q(2), p))), mul(P.coef(T, v + '1' + w_ + '1'), p)), P.coef(T, '')); }
mc('m_sum', ({q}) => { const m = q.match(/^(.+?)일 때, (.+?)의 값은\?/); return {val: sym(m[1], m[2])}; });
mc('m_area', ({q}) => { let m, e;
  if (m = q.match(/^가로의 길이가 (.+?), 세로의 길이가 (.+?)인 직사각형의 넓이/)) e = '(' + m[1] + ')(' + m[2] + ')';
  else { m = q.match(/^한 변의 길이가 x인 정사각형의 가로의 길이를 (\d+)만큼 (늘이|줄이)고, 세로의 길이를 (\d+)만큼 (늘|줄)여서/); e = '(x ' + (m[2] === '늘이' ? '+' : '−') + ' ' + m[1] + ')(x ' + (m[4] === '늘' ? '+' : '−') + ' ' + m[3] + ')'; }
  return {pred: c => P.same(c, e)}; });
mc('m_three', ({q}) => { const m = q.match(/^(.+?)[을를] 전개한 식에서 (.+?)의 계수를 p, (.+?)의 계수를 q라 할 때, p \+ q의 값은\?/); return {val: add(coefOf(m[1], m[2]), coefOf(m[1], m[3]))}; });
mc('m_sub4', ({q}) => { const m = q.match(/^(.+?)[을를] 전개한 식에서 (.+?)의 계수는\?/); return {val: coefOf(m[1], m[2])}; });
// x + {1|x} = s 꼴 조건: 실제 x 값을 구해서 대입
function xFrom(cond) { const [l, r] = cond.split(' = '); const f = x => fev(l, {x}) - fev(r, {x}); const out = [];
  for (let t = -4000; t < 4000; t++) { const a = t / 100 + 0.0037, b = a + 0.01; if (f(a) * f(b) <= 0) { let lo = a, hi = b; for (let k = 0; k < 80; k++) { const mid = (lo + hi) / 2; if (f(lo) * f(mid) <= 0) hi = mid; else lo = mid; } if (Math.abs(f(lo)) < 1e-7) out.push(lo); } } // 분모 0 근처(부호만 바뀌는 곳)는 빼요
  if (!out.length) throw new Error('실근 없음'); return out; }
function recip(q) { const m = q.match(/^(.+?)일 때, (.+?)의 값/); const vals = xFrom(m[1]).map(x => fev(m[2], {x})); if (!vals.every(v => feq(v, vals[0]))) throw new Error('값이 하나가 아님'); return vals[0]; }
mc('m_recip', ({q}) => ({f: recip(q)}));
// 서술형
sr('ms_simp', ({q}) => ({val: P.sumCoef(P.pe(q.match(/^(.+?)[을를] 간단히 하였을 때/)[1]))}));
sr('ms_num', ({q}) => { const m = q.match(/\(1\) (.+?) \(2\) (.+)$/); const a = V.ev(m[1]), b = V.ev(m[2]); const f = x => String(x[0]).replace(/\B(?=(\d{3})+$)/g, ',');
  return {same: s => s === '(1) ' + f(a) + ', (2) ' + f(b), show: f(a) + ' / ' + f(b)}; });
sr('ms_sum', ({q}) => { const m = q.match(/^(.+?)일 때, 다음 식의 값을 .*\(1\) (.+?) \(2\) (.+)$/s); const a = sym(m[1], m[2]), b = sym(m[1], m[3]);
  return {same: s => s.replace(/−/g, '-') === '(1) ' + V.fs(a) + ', (2) ' + V.fs(b), show: V.fs(a) + ' / ' + V.fs(b)}; });
sr('ms_root', ({q}) => { const m = q.match(/^(.+?)[을를] 계산하여 p \+ q√\((\d+)\) 꼴/); const v = fev(m[1]), r = Math.sqrt(+m[2]);
  for (let qq = -300; qq <= 300; qq++) { const p = v - qq * r; if (Math.abs(p - Math.round(p)) < 1e-7) return {val: Q(Math.round(p) + qq)}; } throw new Error('p, q 못 찾음'); });
sr('ms_recip', ({q}) => ({f: recip(q)}));
sr('ms_area', ({q}) => { const m = q.match(/^가로의 길이가 (.+?), 세로의 길이가 (.+?)인 직사각형 모양의 땅에 다음 그림과 같이 폭이 (\d+)로 일정한 길을 가로, 세로로 하나씩/);
  const e = '(' + m[1] + ' − ' + m[3] + ')(' + m[2] + ' − ' + m[3] + ')'; return {same: a => P.same(a, e), show: e}; });
V.report(R_, 'mult');
