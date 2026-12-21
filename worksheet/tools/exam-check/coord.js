// 중1 좌표평면과 그래프(정비례·반비례) 재검산 — 그림 문제는 그림(SVG) 속 좌표를 직접 읽어요
const V = require('./v.js'), {Q, add, sub, mul, div, eq, cmp} = V;
const N = +process.argv[2] || 300;
const R_ = [], mc = (n, f) => R_.push(V.runMC('coord', n, f, N)), sr = (n, f) => R_.push(V.runSR('coord', n, f, N));
const neg = q => /옳지 않은|아닌 것/.test(q);
const E = (s, env = {}) => V.ev(s.replace(/÷/g, '/'), env);
const QN = ['제1사분면', '제2사분면', '제3사분면', '제4사분면', '어느 사분면에도 속하지 않는다'];
const quad = (x, y) => !x || !y ? 4 : x > 0 ? (y > 0 ? 0 : 3) : (y > 0 ? 1 : 2);
const sg = a => Math.sign(a[0]);
const fq = a => a[1] === 1 ? (a[0] < 0 ? '−' + -a[0] : String(a[0])) : (a[0] < 0 ? '−' : '') + '{' + Math.abs(a[0]) + '|' + a[1] + '}';
const pt = s => { const m = s.match(/^\((.+?), (.+)\)$/); return [E(m[1]), E(m[2])]; };
function tf(q, truth) { const ng = neg(q); return {pred: c => ng ? !truth(c) : truth(c)}; }
mc('c_quad', ({q}) => { const [x, y] = pt(q.match(/점 (\(.+?\))/)[1]); return {pred: c => c === QN[quad(sg(x), sg(y))]}; });
mc('c_quadTF', ({q}) => tf(q, s => { let m;
  if (m = s.match(/^점 (\(.+?\))[은는] (제\d사분면) 위의 점이다\.$/)) { const [x, y] = pt(m[1]); return QN[quad(sg(x), sg(y))] === m[2]; }
  if (m = s.match(/^점 (\(.+?\))[은는] 어느 사분면에도 속하지 않는다\.$/)) { const [x, y] = pt(m[1]); return quad(sg(x), sg(y)) === 4; }
  if (m = s.match(/^x축 위의 점은 ([xy])좌표가 0이다\.$/)) return m[1] === 'y';
  if (s === '원점은 어느 사분면에도 속하지 않는다.') return true;
  throw new Error('모르는 문장 ' + s); }));
mc('c_quadAB', ({q}) => { const m = q.match(/^점 \(a, b\)가 (제\d사분면) 위의 점일 때, 점 \((.+?), (.+?)\)는 어느/); const k = QN.indexOf(m[1]); const sa = k === 0 || k === 3 ? 1 : -1, sb = k < 2 ? 1 : -1; const got = new Set();
  for (const x of [1, 2, 3, 7, 0.5]) for (const y of [1, 2, 5, 0.25, 4]) { const env = {a: Q(sa * x * 4, 4), b: Q(sb * y * 4, 4)}; got.add(quad(sg(E(m[2], env)), sg(E(m[3], env)))); }
  if (got.size !== 1) throw new Error('사분면이 하나로 안 정해짐'); return {pred: c => c === QN[[...got][0]]}; });
mc('c_axis', ({q}) => { const m = q.match(/^([xy])축 위에 있고 \1좌표가 (.+?)인 점의 좌표는/); return {pred: c => c === (m[1] === 'x' ? '(' + m[2] + ', 0)' : '(0, ' + m[2] + ')')}; });
mc('c_sym', ({q}) => { const m = q.match(/^점 (\(.+?\))[과와] (x축|y축|원점)에 대하여 대칭인/); const [x, y] = pt(m[1]); const r = {x축: [x, [-y[0], y[1]]], y축: [[-x[0], x[1]], y], 원점: [[-x[0], x[1]], [-y[0], y[1]]]}[m[2]];
  return {pred: c => { const [a, b] = pt(c); return eq(a, r[0]) && eq(b, r[1]); }}; });
mc('c_symab', ({q}) => { const m = q.match(/^두 점 A\(a ([+−]) (\d+), (.+?)\), B\((.+?), b ([+−]) (\d+)\)가 (x축|y축|원점)에 대하여 대칭일 때, (.+?)의 값은/);
  const p = (m[1] === '+' ? 1 : -1) * m[2], Ay = E(m[3]), Bx = E(m[4]), qq = (m[5] === '+' ? 1 : -1) * m[6];
  const ax = m[7] === 'x축' ? Bx : [-Bx[0], Bx[1]], by = m[7] === 'y축' ? Ay : [-Ay[0], Ay[1]]; const a = sub(ax, Q(p)), b = sub(by, Q(qq)); return {val: E(m[8], {a, b})}; });
const tri = q => { const ps = [...q.matchAll(/[ABC]\((.+?), (.+?)\)/g)].map(m => [E(m[1]), E(m[2])]); const [A, B, C] = ps;
  const d = sub(mul(sub(B[0], A[0]), sub(C[1], A[1])), mul(sub(C[0], A[0]), sub(B[1], A[1]))); return div([Math.abs(d[0]), d[1]], Q(2)); };
mc('c_area', ({q}) => ({val: tri(q)})); mc('c_area3', ({q}) => ({val: tri(q)}));
// 시간-거리 그래프 그림 읽기
function readStory(svg) {
  const xt = [...svg.matchAll(/<text x="([\d.]+)" y="101" [^>]*text-anchor="middle"[^>]*>(\d+)<\/text>/g)].map(m => [+m[1], +m[2]]);
  const yt = [...svg.matchAll(/<text x="23" y="([\d.]+)" [^>]*text-anchor="end"[^>]*>(\d+)<\/text>/g)].map(m => [+m[1], +m[2]]);
  const sx = (xt[0][0] - 26) / xt[0][1], sy = (92 - (yt[0][0] - 3)) / yt[0][1];
  return svg.match(/<polyline points="([^"]+)"/)[1].split(' ').map(p => { const [a, b] = p.split(',').map(Number); return [Math.round((a - 26) / sx), Math.round((92 - b) / sy)]; });
}
mc('c_story', ({q, raw}) => { const P = readStory(V.svgs(raw)[0]); if (P.length !== 4 || P[1][1] !== P[2][1]) throw new Error('그래프 모양');
  if (/머문 시간/.test(q)) return {val: Q(P[2][0] - P[1][0])}; if (/돌아올 때의 속력/.test(q)) { const v = Q(P[2][1], P[3][0] - P[2][0]); return {same: c => c === '분속 ' + fq(v) + ' m', val: v}; } return {val: Q(P[3][0])}; });
// 정비례(y = kx)·반비례(y = k/x) 판단: 그 꼴의 k가 있는지 찾아봄
const KS = []; for (let n = -40; n <= 40; n++) for (let d = 1; d <= 6; d++) if (n && V.gcd(n, d) === 1) KS.push(Q(n, d));
const holds = (rel, x, y) => { const [l, r] = rel.split(' = '); try { return eq(E(l, {x, y}), E(r, {x, y})); } catch (e) { return false; } };
const kind = rel => { const xs = [1, 2, 3, -5, 7].map(v => Q(v)); const P = KS.some(k => xs.every(x => holds(rel, x, mul(k, x)))), I = KS.some(k => xs.every(x => holds(rel, x, div(k, x))));
  return P && !I ? '정비례' : I && !P ? '반비례' : '없음'; };
mc('c_prop', ({q}) => { const w = q.match(/y가 x에 (정비례|반비례)하는 것은/)[1]; return {pred: c => kind(c) === w}; });
mc('c_val', ({q}) => { const m = q.match(/^y가 x에 (정비례|반비례)하고, x = (.+?)일 때 y = (.+?)이다\. x = (.+?)일 때/); const x1 = E(m[2]), y1 = E(m[3]), x2 = E(m[4]);
  return {val: m[1] === '정비례' ? mul(div(y1, x1), x2) : div(mul(x1, y1), x2)}; });
const rhs = (s, x) => E(s.replace(/^y = /, ''), {x});
function propTruth(a) { return s => { let m;
  if (s === '원점을 지나는 직선이다.') return true; if (s === '원점을 지나지 않는다.') return false;
  if (m = s.match(/^점 (\(.+?\))[을를] 지난다\.$/)) { const [x, y] = pt(m[1]); return eq(y, mul(a, x)); }
  if (m = s.match(/^제(\d)사분면과 제(\d)사분면을 지난다\.$/)) return (m[1] + m[2]) === (a[0] > 0 ? '13' : '24');
  if (m = s.match(/^x의 값이 증가하면 y의 값은 (증가|감소)한다\.$/)) return (m[1] === '증가') === (a[0] > 0);
  if (m = s.match(/^(y = .+?)의 그래프보다 y축에 더 가깝다\.$/)) return cmp([Math.abs(a[0]), a[1]], (b => [Math.abs(b[0]), b[1]])(rhs(m[1], Q(1)))) > 0;
  if (m = s.match(/^(y = .+?)의 그래프보다 y축에서 더 멀다\.$/)) return cmp([Math.abs(a[0]), a[1]], (b => [Math.abs(b[0]), b[1]])(rhs(m[1], Q(1)))) < 0;
  throw new Error('모르는 문장 ' + s); }; }
mc('c_propG', ({q}) => tf(q, propTruth(rhs(q.match(/^정비례 관계 (y = .+?)의 그래프/)[1], Q(1)))));
function invTruth(k) { return s => { let m;
  const fixed = {'원점에 대하여 대칭인 한 쌍의 곡선이다.': true, '원점을 지나는 직선이다.': false, '좌표축과 만나지 않는다.': true, 'x축과 한 점에서 만난다.': false}; if (s in fixed) return fixed[s];
  if (m = s.match(/^점 (\(.+?\))[을를] 지난다\.$/)) { const [x, y] = pt(m[1]); return eq(mul(x, y), k); }
  if (m = s.match(/^제(\d)사분면과 제(\d)사분면을 지난다\.$/)) return (m[1] + m[2]) === (k[0] > 0 ? '13' : '24');
  if (m = s.match(/^x > 0일 때, x의 값이 증가하면 y의 값은 (증가|감소)한다\.$/)) return (m[1] === '감소') === (k[0] > 0);
  throw new Error('모르는 문장 ' + s); }; }
mc('c_invG', ({q}) => tf(q, invTruth(rhs(q.match(/^반비례 관계 (y = .+?)의 그래프/)[1], Q(1)))));
// 좌표평면 그림: 눈금으로 축척을 찾고, 찍힌 점과 직선/곡선을 읽음
function readPlane(svg) {
  const mk = [...svg.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)" r="1.4"[^>]*\/><text [^>]*>([−\d]+)<\/text>/g)].map(m => [+m[1], +m[2], +m[3].replace('−', '-')]);
  const xm = mk.find(m => m[1] === 60), ym = mk.find(m => m[0] === 60); const u = (xm[0] - 60) / xm[2], uy = (60 - ym[1]) / ym[2];
  const c = svg.match(/<circle cx="([\d.]+)" cy="([\d.]+)" r="1.8"/); const P = [Math.round((+c[1] - 60) / u), Math.round((60 - +c[2]) / uy)];
  const curve = /<path d="M[\d.]+ [\d.]+ L/.test(svg), line = /<line [^>]*stroke="#1f3a5f"/.test(svg); if (curve === line) throw new Error('그래프 종류');
  return {P, curve};
}
const sameFn = (c, f) => [1, 2, 3, -4].every(x => { try { return eq(rhs(c, Q(x)), f(Q(x))); } catch (e) { return false; } });
mc('c_fig', ({raw}) => { const {P, curve} = readPlane(V.svgs(raw)[0]); const X0 = Q(P[0]), Y0 = Q(P[1]);
  return {pred: c => /^y = /.test(c) && sameFn(c, curve ? x => div(mul(X0, Y0), x) : x => mul(div(Y0, X0), x))}; });
mc('c_word', ({q}) => { let m;
  if (m = q.match(/^들이가 (\d+) L인 빈 물통에 .* 매분 (\d+) L씩 물을 넣을 때/)) return {val: Q(+m[1], +m[2])};
  if (m = q.match(/^휘발유 1 L로 (\d+) km를 달리는 .* 휘발유 (\d+) L로 달릴 수 있는 거리는/)) return {val: Q(m[1] * m[2])};
  m = q.match(/각각 (\d+)개, (\d+)개인 두 톱니바퀴/); const k = Q(+m[1], +m[2]); return {pred: c => /^y = /.test(c) && sameFn(c, x => mul(k, x))}; });
mc('c_meet', ({q}) => { let m = q.match(/^정비례 관계 y = (.*?)x의 그래프와 반비례 관계 y = \{b\|x\}의 그래프가 점 \((.+?), k\)에서 만날 때, b \+ k/);
  if (m) { const c = m[1] === '' ? Q(1) : m[1] === '−' ? Q(-1) : E(m[1]), p = E(m[2]), k = mul(c, p); return {val: add(mul(p, k), k)}; }
  m = q.match(/^정비례 관계 y = ax의 그래프와 반비례 관계 (y = .+?)의 그래프가 점 \((.+?), k\)에서 만날 때, a \+ k/); const p = E(m[2]), k = rhs(m[1], p); return {val: add(div(k, p), k)}; });
const divisors = n => { const o = []; for (let i = 1; i <= n; i++) if (n % i === 0) o.push(i); return o; };
mc('c_lattice', ({q}) => { const m = q.match(/^반비례 관계 (y = .+?)의 그래프 위의 점 중에서 (x좌표가 자연수이고 )?x좌표와 y좌표가 모두 정수인 점의 개수는/); const k = Math.abs(rhs(m[1], Q(1))[0]); const d = divisors(k).length; return {val: Q(m[2] ? d : 2 * d)}; });
mc('c_rect', ({q}) => { const m = q.match(/그래프가 제(\d), (\d)사분면을 지난다\..* (직사각형|삼각형 OAP)의 넓이가 (\d+)일 때/); return {val: Q((m[1] === '1' ? 1 : -1) * m[4] * (m[3] === '직사각형' ? 1 : 2))}; });
mc('c_range', ({q}) => { const m = q.match(/두 점 A\((\d+), (\d+)\), B\((\d+), (\d+)\)를 이은 선분 AB와/); let s1 = Q(+m[2], +m[1]), s2 = Q(+m[4], +m[3]); if (cmp(s1, s2) > 0) [s1, s2] = [s2, s1]; return {pred: c => c === fq(s1) + ' ≤ a ≤ ' + fq(s2)}; });
// 서술형
sr('cs_area', ({q}) => ({val: tri(q)}));
sr('cs_prop', ({q}) => { const m = q.match(/^y가 x에 정비례하고, x = (.+?)일 때 y = (.+?)이다\. 이 그래프가 점 \((.+?), b\)를 지날 때/); return {val: mul(div(E(m[2]), E(m[1])), E(m[3]))}; });
sr('cs_inv', ({q}) => { const m = q.match(/^y가 x에 반비례하고, x = (.+?)일 때 y = (.+?)이다\. x = (.+?)일 때/); return {val: div(mul(E(m[1]), E(m[2])), E(m[3]))}; });
sr('cs_meet', ({q}) => { const m = q.match(/반비례 관계 (y = .+?)의 그래프가 점 \((.+?), k\)에서 만난다\. 반비례 관계의 그래프가 점 \((.+?), m\)을 지날 때/); const p = E(m[2]), k = rhs(m[1], p), mm = rhs(m[1], E(m[3]));
  return {val: add(add(div(k, p), k), mm)}; });
sr('cs_word', ({q}) => { const m = q.match(/각각 (\d+)개, (\d+)개인 두 톱니바퀴 .* A가 (\d+)번 회전할 때/); const k = Q(+m[1], +m[2]); const n = mul(k, Q(+m[3])); return {same: a => a === 'y = ' + (k[1] === 1 ? k[0] : '{' + k[0] + '|' + k[1] + '}') + 'x, ' + fq(n) + '번', show: fq(n)}; });
sr('cs_lattice', ({q}) => { const m = q.match(/그래프가 점 \((−?\d+), (−?\d+)\)[을를] 지난다\. 이 그래프 위의 점 중에서 (x좌표가 자연수이고 y좌표가 정수인 점|x좌표와 y좌표가 모두 정수인 점)의 개수/);
  const k = Math.abs(V.ev(m[1])[0] * V.ev(m[2])[0]), d = divisors(k).length; return {val: Q(m[3].includes('자연수') ? d : 2 * d)}; });
V.report(R_, 'coord');
