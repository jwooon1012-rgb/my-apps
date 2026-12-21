// 중3 제곱근과 실수 재검산 — 근호가 있는 수는 소수로 계산해 비교 (그림 문제는 SVG 좌표를 직접 읽어요)
const V = require('./v.js'), {Q, fev, feq} = V;
const N = +process.argv[2] || 300;
const R_ = [], mc = (n, f) => R_.push(V.runMC('sqrt', n, f, N)), sr = (n, f) => R_.push(V.runSR('sqrt', n, f, N));
const neg = q => /옳지 않은|아닌 것/.test(q);
const tf = (q, truth) => ({pred: c => neg(q) ? !truth(c) : truth(c)});
// 유리수인지: 분모 5000 이하 분수와 1e-9 안쪽으로 같으면 유리수 (√2 같은 무리수는 이 범위에서 그렇게 가깝지 않음)
const isRat = v => { for (let d = 1; d <= 5000; d++) if (Math.abs(v * d - Math.round(v * d)) < 1e-10 * d) return true; return false; };
const isSq = n => n >= 0 && Number.isInteger(n) && Math.round(Math.sqrt(n)) ** 2 === n;
// "±X" → [X, −X], 그 밖 → [X]
const set = s => s.startsWith('±') ? [fev(s.slice(1)), -fev(s.slice(1))] : [fev(s)];
const sameSet = (A, B) => A.length === B.length && A.every(a => B.some(b => feq(a, b))) && B.every(b => A.some(a => feq(a, b)));
const roots = v => v > 0 ? [Math.sqrt(v), -Math.sqrt(v)] : v === 0 ? [0] : [];
const ineq = s => { const m = s.match(/^(.+?) ([<>]) (.+)$/); const a = fev(m[1]), b = fev(m[3]); if (feq(a, b)) return false; return m[2] === '<' ? a < b : a > b; };

mc('r_def', ({q}) => tf(q, s => { let m;
  if (s === '음수의 제곱근은 없다.') return true;
  if (m = s.match(/^(.+?)의 제곱근은 없다\.$/)) return fev(m[1]) < 0;
  if (m = s.match(/^(.+?)의 제곱근은 (.+?) 하나뿐이다\.$/)) return sameSet(roots(fev(m[1])), [fev(m[2])]);
  if (m = s.match(/^(.+?)의 제곱근은 (.+?)이다\.$/)) return sameSet(roots(fev(m[1])), set(m[2]));
  if (m = s.match(/^제곱근 (.+?)[은는] (.+?)이다\.$/)) return sameSet([Math.sqrt(fev(m[1]))], set(m[2]));
  if (m = s.match(/^x² = (.+?)이면 x = (.+?)이다\.$/)) return sameSet(roots(fev(m[1])), set(m[2]));
  if (m = s.match(/^(.+?) = (.+?)이다\.$/)) return feq(fev(m[1]), fev(m[2]));
  throw new Error('모르는 문장 ' + s); }));
mc('r_root', ({q}) => { let m, want;
  if (m = q.match(/^다음 중 제곱근 (.+?)의 값은\?/)) want = [Math.sqrt(fev(m[1]))];
  else if (m = q.match(/^다음 중 (.+?)의 음의 제곱근은\?/)) want = [-Math.sqrt(fev(m[1]))];
  else if (m = q.match(/^다음 중 (.+?)의 제곱근은\?/)) want = roots(fev(m[1]));
  return {pred: c => sameSet(set(c), want)}; });
const calc = ({q}) => ({f: fev(q.match(/^(.+?)[을를] 계산하면\?/)[1])});
mc('r_prop', calc); mc('r_mul', calc); mc('r_add', calc); mc('r_mix', calc);
mc('r_cmp', ({q}) => tf(q, ineq)); mc('r_cmp2', ({q}) => tf(q, ineq));
mc('r_irr', ({q}) => { const want = /무리수인 것/.test(q); return {pred: c => !isRat(fev(c)) === want}; });
mc('r_simp', ({q}) => { const n = +q.match(/^√\((\d+)\) = a√\(b\)/)[1]; let a = 1; for (let k = 2; k * k <= n; k++) if (n % (k * k) === 0) a = k; return {val: Q(a + n / (a * a))}; });
mc('r_into', ({q}) => { const m = q.match(/^(.+?) = (−?)√\(c\)일 때/); const v = fev(m[1]); if ((v < 0) !== !!m[2]) throw new Error('부호'); return {f: v * v}; });
mc('r_irrCnt', ({q}) => ({val: Q(q.split('?')[1].split(', ').filter(s => !isRat(fev(s))).length)}));
mc('r_ratDen', ({q}) => ({f: fev(q.match(/^(.+?)의 분모를 유리화하면\?/)[1])}));
mc('r_approx', ({q}) => { const m = q.match(/^√\((.+?)\) = (.+?), √\((.+?)\) = (.+?)일 때, √\((.+?)\)의 값은\?/); const T = fev(m[5]);
  for (const [b, v] of [[fev(m[1]), +m[2]], [fev(m[3]), +m[4]]]) for (let k = -3; k <= 3; k++) if (feq(T, b * Math.pow(100, k))) return {f: v * Math.pow(10, k)};
  throw new Error('주어진 값으로 못 구함'); });
mc('r_intpart', ({q}) => { const m = q.match(/^(.+?)의 (정수|소수) 부분은\?/); const v = fev(m[1]), ip = Math.floor(v + 1e-12); return {f: m[2] === '정수' ? ip : v - ip}; });
mc('r_nat', ({q}) => { let m, n = 0;
  if (m = q.match(/^√\((\d+) − n\)이 자연수/)) { for (let k = 1; k < +m[1]; k++) if (isSq(m[1] - k) && m[1] - k > 0) n++; }
  else { m = q.match(/^√\(\{(\d+)\|n\}\)이 자연수/); for (let k = 1; k <= +m[1]; k++) if (m[1] % k === 0 && isSq(m[1] / k) && m[1] / k > 0) n++; }
  return {val: Q(n)}; });
// 부등식 A < x < B (정수 x) 또는 A < √(kx) < B / ≤ (자연수 x) 개수
function countIneq(s) { const m = s.match(/^(.+?) (<|≤) (x|√\((\d*)x\)) (<|≤) (.+?)을?를?$/); const lo = fev(m[1]), hi = fev(m[6]);
  const okL = v => m[2] === '<' ? v > lo + 1e-12 : v >= lo - 1e-12, okH = v => m[5] === '<' ? v < hi - 1e-12 : v <= hi + 1e-12; let n = 0;
  if (m[3] === 'x') { for (let x = -200; x <= 200; x++) if (okL(x) && okH(x)) n++; }
  else { const k = +(m[4] || 1); for (let x = 1; x <= 5000; x++) { const v = Math.sqrt(k * x); if (okL(v) && okH(v)) n++; } }
  return n; }
mc('r_count', ({q}) => ({val: Q(countIneq(q.match(/^(.+?)[을를] 만족하는/)[1]))}));
// 그림: 눈금 글자로 축척, 다각형 꼭짓점(A, B, C, D 차례 — 글자 B·D가 가까운지 확인), 점 P
mc('r_line', ({q, raw}) => { const svg = V.svgs(raw)[0];
  const tk = [...svg.matchAll(/<text x="([\d.]+)" y="[\d.]+" font-size="9" text-anchor="middle" fill="#222">([−\d]+)<\/text>/g)].map(m => [+m[1], +m[2].replace('−', '-')]);
  const u = (tk[1][0] - tk[0][0]) / (tk[1][1] - tk[0][1]), num = x => tk[0][1] + (x - tk[0][0]) / u;
  const P = svg.match(/<polygon points="([^"]+)"/)[1].split(' ').map(p => p.split(',').map(Number));
  const lab = n => { const m = svg.match(new RegExp('<text x="([\\d.]+)" y="([\\d.]+)"[^>]*>' + n + '</text>')); return [+m[1], +m[2]]; };
  const near = (L) => P.map((p, i) => [Math.hypot(p[0] - L[0], p[1] - L[1]), i]).sort((a, b) => a[0] - b[0])[0][1];
  if (near(lab('B')) !== 1 || near(lab('D')) !== 3) throw new Error('꼭짓점 차례');
  const A = P[0], Bq = /AB = AP/.test(q) ? P[1] : P[3], L2 = Math.round(((Bq[0] - A[0]) ** 2 + (Bq[1] - A[1]) ** 2) / (u * u));
  const px = +svg.match(/<circle class="pt" cx="([\d.]+)"/)[1];
  return {f: num(A[0]) + Math.sign(px - A[0]) * Math.sqrt(L2)}; });
// a의 범위 안 여러 값에서 같은 값이면 같은 식
function inRange(q) { const m = q.match(/^(.+?) < a < (.+?)일 때, (.+?)[을를] 간단히/); const lo = fev(m[1]), hi = fev(m[2]); const as = [0.13, 0.5, 0.77].map(t => lo + (hi - lo) * t);
  return {e: m[3], as, same: c => as.every(a => feq(fev(m[3], {a}), fev(c, {a})))}; }
mc('r_abs', ({q}) => { const r = inRange(q); return {pred: r.same}; });
mc('r_order', ({q, ch}) => { const m = q.match(/(작은|큰) 수부터 차례로 나열할 때, (\d)번째/); const s = ch.slice().sort((a, b) => fev(a) - fev(b)); if (m[1] === '큰') s.reverse(); return {pred: c => c === s[+m[2] - 1]}; });
mc('r_xy', ({q}) => { const m = q.match(/^x = (.+?), y = (.+?)일 때, (.+?)의 값은\?/); return {f: fev(m[3], {x: fev(m[1]), y: fev(m[2])})}; });
// 서술형
sr('rs_calc', ({q}) => ({f: fev(q.match(/^(.+?)[을를] 계산하는 과정/)[1])}));
sr('rs_count', ({q}) => ({val: Q(countIneq(q.match(/^(.+?)[을를] 만족하는/)[1]))}));
sr('rs_nat', ({q}) => { const k = +q.match(/^√\((\d+)n\)이 자연수/)[1]; let n = 1; while (!isSq(k * n)) n++; return {same: a => a === 'n = ' + n + ', √(' + k + 'n) = ' + Math.sqrt(k * n), show: n}; });
sr('rs_intpart', ({q}) => { const m = q.match(/^√\((\d+)\)의 정수 부분을 a, 소수 부분을 b라 할 때, (.+?)의 값을/); const v = Math.sqrt(+m[1]), a = Math.floor(v); return {f: fev(m[2], {a, b: v - a})}; });
sr('rs_abs', ({q}) => { const r = inRange(q); return {same: r.same, show: r.e}; });
sr('rs_xy', ({q}) => { const m = q.match(/^x = (.+?)일 때, (.+?)의 값을/); return {f: fev(m[2], {x: fev(m[1])})}; });
V.report(R_, 'sqrt');
