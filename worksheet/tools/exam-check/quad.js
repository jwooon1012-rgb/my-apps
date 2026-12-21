// 중3 이차방정식 재검산 — 방정식을 직접 정리(pol.js)하고 근을 근의 공식으로 소수 계산해 비교
const V = require('./v.js'), {Q, add, sub, mul, div, eq, fev, feq} = V, P = require('./pol.js');
const N = +process.argv[2] || 300;
const R_ = [], mc = (n, f) => R_.push(V.runMC('quad', n, f, N)), sr = (n, f) => R_.push(V.runSR('quad', n, f, N));
const neg = q => /옳지 않은|아닌 것/.test(q);
// "L = R" → x에 대한 계수 [c, b, a] (유리수). env의 글자는 수로 바꿔 넣음
function co(e, env = {}) { for (const k in env) e = e.replace(new RegExp(k, 'g'), '(' + env[k] + ')'); const [l, r] = e.split(' = ');
  const p = P.padd(P.pe(l), P.pe(r), -1), a = [Q(0), Q(0), Q(0)]; for (const [k, c] of p) { const m = P.unkey(k); if (Object.keys(m).some(v => v !== 'x') || (m.x || 0) > 2) throw new Error('x의 이차식 아님 ' + e); a[m.x || 0] = c; } return a; }
const fl = q => q[0] / q[1];
const disc = a => sub(mul(a[1], a[1]), mul(Q(4), mul(a[2], a[0])));
function roots(a) { const A = fl(a[2]), B = fl(a[1]), C = fl(a[0]); if (!A) throw new Error('이차 아님'); const D = B * B - 4 * A * C; if (D < -1e-12) return []; const s = Math.sqrt(Math.max(0, D)); return [(-B - s) / (2 * A), (-B + s) / (2 * A)].sort((u, v) => u - v); }
// 보기의 해: "x = A 또는 x = B", "x = P ± Q", "x = {P ± Q|D}"
function solset(c) { c = c.replace(/^x = /, '').replace(/ \(중근\)$/, ''); let parts = c.split(' 또는 x = '); if (parts.length === 1 && /±/.test(c)) parts = [c.replace('±', '+'), c.replace('±', '−')]; return parts.map(fev).sort((u, v) => u - v); }
const sameSet = (A, B) => A.length === B.length && A.every((a, i) => feq(a, B[i]));
const eqOf = q => q.match(/이차방정식 (.+? = .+?)[을를이가의]+ /)[1];
// 이차방정식인가: 등호가 있고, 정리했을 때 x²의 계수가 0이 아님
mc('q_is', ({q}) => { const want = !/아닌 것/.test(q); return {pred: c => (/ = /.test(c) && co(c)[2][0] !== 0) === want}; });
mc('q_std', ({q}) => { let a = co(eqOf(q)); const L = a.reduce((m, x) => m * x[1] / V.gcd(m, x[1]), 1); let ints = a.map(x => x[0] * L / x[1]); const g = ints.reduce((m, x) => V.gcd(m, Math.abs(x)), 0); ints = ints.map(x => x / g); if (ints[2] < 0) ints = ints.map(x => -x);
  return {val: Q(ints[0] + ints[1] + ints[2])}; });
// 미지수(문자 하나)를 넣으면 일차식인 조건 f(t) = 0 풀기
const lin1 = f => { const f0 = f(0), f1 = f(1); if (feq(f1, f0)) throw new Error('일차 아님'); return -f0 / (f1 - f0); };
const atRoot = (e, x, t) => { const a = co(e, {a: t}); return fl(a[2]) * x * x + fl(a[1]) * x + fl(a[0]); };
mc('q_rootSub', ({q}) => { const m = q.match(/^이차방정식 (.+? = .+?)의 한 근이 x = (.+?)일 때, 상수 a의 값은\?/); const x = fev(m[2]); return {f: lin1(t => atRoot(m[1], x, t))}; });
mc('q_solveF', ({q}) => { const r = roots(co(eqOf(q))); return {f: /두 근의 차/.test(q) ? r[1] - r[0] : /작은 근/.test(q) ? r[0] : r[1]}; });
const sol = ({q}) => { const r = roots(co(eqOf(q))); return {pred: c => sameSet(solset(c), r.length === 2 && feq(r[0], r[1]) ? [r[0]] : r)}; };
mc('q_sol', sol); mc('q_sqrt', sol); mc('q_formula', sol);
// 정수 k를 대 보며 조건 맞추기
const scanK = (e, ok, lo = -300, hi = 300) => { const out = []; for (let k = lo; k <= hi; k++) { let a; try { a = co(e, {k}); } catch (er) { continue; } if (a[2][0] && ok(a, k)) out.push([k, a]); } return out; };
mc('q_double', ({q}) => { const m = q.match(/^이차방정식 (.+? = .+?)이 중근 x = p를 가질 때, k \+ p의 값은\? \(단, (k > (\d+)|k는 상수)\)/);
  const hits = scanK(m[1], (a, k) => !disc(a)[0] && (!m[3] || k > +m[3])); if (hits.length !== 1) throw new Error('k가 ' + hits.length + '개');
  const [k, a] = hits[0]; return {val: add(Q(k), div(sub(Q(0), a[1]), mul(Q(2), a[2])))}; });
mc('q_complete', ({q}) => { const a = co(eqOf(q)); if (!eq(a[2], Q(1))) throw new Error('x² 계수 1 아님'); const p = div(a[1], Q(2)); return {val: add(p, sub(mul(p, p), a[0]))}; });
mc('q_count', ({q}) => { const s = /중근/.test(q) ? 0 : /근을 갖지 않는/.test(q) ? -1 : 1; return {pred: c => Math.sign(disc(co(c))[0]) === s}; });
mc('q_kRange', ({q}) => { const m = q.match(/^이차방정식 (.+? = .+?)이 (근을 갖지 않도록|서로 다른 두 근을 갖도록|근을 갖도록) 하는 가장 (작은|큰) 정수 k의 값은\?/);
  const ok = a => { const d = disc(a)[0]; return m[2] === '근을 갖지 않도록' ? d < 0 : m[2] === '근을 갖도록' ? d >= 0 : d > 0; };
  const ks = scanK(m[1], ok).map(h => h[0]); if (!ks.length || ks[0] === -300 && m[3] === '작은' || ks[ks.length - 1] === 300 && m[3] === '큰') throw new Error('범위 끝'); return {val: Q(m[3] === '작은' ? ks[0] : ks[ks.length - 1])}; });
mc('q_make', ({q}) => { const m = q.match(/^두 근이 (.+?), (.+?)이고 x²의 계수가 (.+?)인 이차방정식은\?/); const e = '(' + m[3] + ')(x − (' + m[1] + '))(x − (' + m[2] + ')) = 0';
  return {pred: c => { const A = co(c), B = co(e); return A.every((x, i) => eq(x, B[i])); }}; });
function other(q) { const m = q.match(/^이차방정식 (.+? = .+?)의 한 근이 (.+?)일 때/); const x = fev(m[2]), a = lin1(t => atRoot(m[1], x, t)); const r = roots(co(m[1], {a: String(a).replace('-', '−')}));
  const o = r.filter(v => !feq(v, x)); return {a, o: o.length ? o[0] : x}; }
mc('q_other', ({q}) => ({f: other(q).o}));
mc('q_val', ({q}) => { const m = q.match(/^x = a가 이차방정식 (.+? = .+?)의 한 근일 때, (.+?)의 값은\?/); const vs = roots(co(m[1])).map(a => fev(m[2], {a})); if (!vs.length || !vs.every(v => feq(v, vs[0]))) throw new Error('값이 하나가 아님'); return {f: vs[0]}; });
mc('qw_consec', ({q}) => { let m;
  if (m = q.match(/^연속하는 두 짝수의 곱이 (\d+)일 때, 두 수 중 큰 수는\?/)) { for (let n = 2; n < 400; n += 2) if (n * (n + 2) === +m[1]) return {val: Q(n + 2)}; }
  else if (m = q.match(/^연속하는 두 자연수의 곱이 (\d+)일 때, 두 자연수의 합은\?/)) { for (let n = 1; n < 400; n++) if (n * (n + 1) === +m[1]) return {val: Q(2 * n + 1)}; }
  else if (m = q.match(/^어떤 자연수를 제곱한 수는 그 수의 (\d+)배보다 (\d+)만큼 크다고 한다/)) { const s = []; for (let n = 1; n < 400; n++) if (n * n === m[1] * n + +m[2]) s.push(n); if (s.length === 1) return {val: Q(s[0])}; }
  throw new Error('못 풂'); });
mc('qw_rect', ({q}) => { const m = q.match(/가로의 길이를 (\d+) cm 늘이고 세로의 길이를 (\d+) cm 줄였더니 넓이가 (\d+) cm²/); const s = []; for (let x = 1; x < 300; x++) if (x > +m[2] && (x + +m[1]) * (x - m[2]) === +m[3]) s.push(x); if (s.length !== 1) throw new Error('해 ' + s); return {val: Q(s[0])}; });
const ballR = (q, H) => { const m = q.match(/높이는 \((\d+)t − (\d+)t²\) m/); return roots([Q(-H), Q(+m[1]), Q(-m[2])]); };
mc('qw_ball', ({q}) => { let m;
  if (m = q.match(/공의 높이가 (\d+) m 이상인 시간은/)) { const r = ballR(q, +m[1]); return {f: r[1] - r[0]}; }
  if (m = q.match(/공의 높이가 처음으로 (\d+) m가 되는 것은/)) return {f: ballR(q, +m[1])[0]};
  return {f: ballR(q, 0)[1]}; });
mc('q_link', ({q}) => { const m = q.match(/^이차방정식 (.+? = .+?)의 두 근 중 (작은|큰) 근이 이차방정식 (.+? = .+?)의 한 근일 때, 상수 a의 값은\?/); const r = roots(co(m[1])), x = m[2] === '작은' ? r[0] : r[1]; return {f: lin1(t => atRoot(m[3], x, t))}; });
// 잘못 본 근: x의 계수를 잘못 본 사람의 두 근 곱 → 상수항, 상수항을 잘못 본 사람의 두 근 합 → x의 계수
function misread(q) { const m = q.match(/^x²의 계수가 (\d+)인 이차방정식을 푸는데, .+?는 x의 계수를 잘못 보고 풀어 두 근 (.+?), (.+?)[을를] 얻었고, .+?는 상수항을 잘못 보고 풀어 두 근 (.+?), (.+?)[을를] 얻었다/);
  const a = +m[1], c = a * fev(m[2]) * fev(m[3]), b = -a * (fev(m[4]) + fev(m[5])); return roots([Q(Math.round(c)), Q(Math.round(b)), Q(a)]); }
mc('q_misread', ({q}) => { const r = misread(q); return {f: /큰 근/.test(q) ? r[1] : r[0]}; });
mc('qw_poly', ({q}) => { let m; const s = [];
  if (m = q.match(/악수를 모두 (\d+)번 하였다/)) { for (let n = 2; n < 200; n++) if (n * (n - 1) / 2 === +m[1]) s.push(n); }
  else { m = q.match(/대각선의 개수가 (\d+)개인 다각형은/); for (let n = 3; n < 200; n++) if (n * (n - 3) / 2 === +m[1]) s.push(n); }
  if (s.length !== 1) throw new Error('해 ' + s); return {val: Q(s[0])}; });
const path = q => { const m = q.match(/가로의 길이가 (\d+) m, 세로의 길이가 (\d+) m인 .* 길을 뺀 땅의 넓이가 (\d+) m²/); const s = []; for (let x = 1; x < Math.min(+m[1], +m[2]); x++) if ((m[1] - x) * (m[2] - x) === +m[3]) s.push(x); if (s.length !== 1) throw new Error('해 ' + s); return s[0]; };
mc('qw_path', ({q}) => ({val: Q(path(q))}));
// 서술형
sr('qs_formula', ({q}) => { const r = roots(co(q.match(/이차방정식 (.+? = .+?)[을를] 푸는/)[1])); return {same: a => sameSet(solset(a), r), show: r.join(', ')}; });
sr('qs_other', ({q}) => { const o = other(q); return {same: s => { const m = s.match(/^a = (.+?), 다른 한 근 (.+)$/); return feq(fev(m[1]), o.a) && feq(fev(m[2]), o.o); }, show: 'a = ' + o.a + ', ' + o.o}; });
sr('qs_double', ({q}) => { const m = q.match(/^이차방정식 (.+? = .+?)이 중근을 가질 때, (양수|상수) k의 값/); const hits = scanK(m[1], (a, k) => !disc(a)[0] && (m[2] !== '양수' || k > 0));
  if (hits.length !== 1) throw new Error('k가 ' + hits.length + '개'); const [k, a] = hits[0], x = -fl(a[1]) / (2 * fl(a[2]));
  return {same: s => { const mm = s.match(/^k = (.+?), x = (.+)$/); return feq(fev(mm[1]), k) && feq(fev(mm[2]), x); }, show: 'k = ' + k + ', x = ' + x}; });
sr('qs_misread', ({q}) => { const r = misread(q); return {same: a => sameSet(solset(a), r), show: r.join(', ')}; });
sr('qs_path', ({q}) => ({val: Q(path(q))}));
sr('qs_ball', ({q}) => { const r = ballR(q, +q.match(/공의 높이가 (\d+) m가 되는 것은/)[1]); return {same: s => { const m = s.match(/^(.+?)초 후, (.+?)초 후$/); return sameSet([fev(m[1]), fev(m[2])].sort((u, v) => u - v), r); }, show: r.join(', ')}; });
V.report(R_, 'quad');
