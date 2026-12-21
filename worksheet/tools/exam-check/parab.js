// 중3 이차함수 재검산 — 식에서 계수를 직접 꺼내 꼭짓점·근을 계산, 그림 문제는 SVG 좌표를 직접 읽어요
const V = require('./v.js'), {Q, add, sub, mul, div, eq, cmp, fev, feq} = V, P = require('./pol.js');
const N = +process.argv[2] || 300;
const R_ = [], mc = (n, f) => R_.push(V.runMC('parab', n, f, N)), sr = (n, f) => R_.push(V.runSR('parab', n, f, N));
const neg = q => /옳지 않은|아닌 것/.test(q);
const tf = (q, truth) => ({pred: c => neg(q) ? !truth(c) : truth(c)});
// "y = 식" → [c, b, a] (유리수)
function cf(s) { s = s.replace(/^[yf]\(?x?\)? = /, ''); const p = P.pe(s), a = [Q(0), Q(0), Q(0)]; for (const [k, c] of p) { const m = P.unkey(k); if (Object.keys(m).some(v => v !== 'x') || (m.x || 0) > 2) throw new Error('이차식 아님 ' + s); a[m.x || 0] = c; } return a; }
const fx = (a, x) => add(add(mul(a[2], mul(x, x)), mul(a[1], x)), a[0]);
const vtx = a => { const p = div(sub(Q(0), a[1]), mul(Q(2), a[2])); return [p, fx(a, p)]; };
const sameF = (s, a) => { try { const b = cf(s); return b.every((x, i) => eq(x, a[i])); } catch (e) { return false; } };
const pt = s => { const m = s.match(/^\((.+?), (.+)\)$/); return [V.ev(m[1]), V.ev(m[2])]; };
const isPt = (s, v) => { const [x, y] = pt(s); return eq(x, v[0]) && eq(y, v[1]); };
const fnOf = q => q.match(/^이차함수 (y = .+?)의 그래프/)[1];
const roots = a => { const A = a[2][0] / a[2][1], B = a[1][0] / a[1][1], C = a[0][0] / a[0][1], D = B * B - 4 * A * C; if (D < 0) throw new Error('x축과 안 만남'); return [(-B - Math.sqrt(D)) / (2 * A), (-B + Math.sqrt(D)) / (2 * A)].sort((u, v) => u - v); };
const absQ = x => [Math.abs(x[0]), x[1]];

mc('g_is', ({q}) => { const want = !/아닌 것/.test(q); return {pred: c => { let ok; try { ok = cf(c)[2][0] !== 0; } catch (e) { ok = false; } return ok === want; }}; });
mc('g_val', ({q}) => { const m = q.match(/^이차함수 (f\(x\) = .+?)에 대하여 (.+?)의 값은\?/); const a = cf(m[1]); return {val: V.ev(m[2].replace(/f\((.+?)\)/g, (_, v) => '(' + V.fs(fx(a, V.ev(v))).replace('/', '÷') + ')').replace(/÷/g, '/'))}; });
mc('g_vertex', ({q}) => { const v = vtx(cf(fnOf(q))); return {pred: c => isPt(c, v)}; });
mc('g_std', ({q}) => { const v = vtx(cf(fnOf(q))); return {pred: c => isPt(c, v)}; });
mc('g_axis', ({q}) => { const v = vtx(cf(fnOf(q))); return {pred: c => /^x = /.test(c) && eq(V.ev(c.slice(4)), v[0])}; });
// y = ax² 의 성질
mc('g_tf', ({q}) => { const a = cf(fnOf(q))[2]; return tf(q, s => { let m;
  if (m = s.match(/^x > 0일 때, x의 값이 증가하면 y의 값은 (증가|감소)한다\.$/)) return (m[1] === '증가') === (a[0] > 0);
  if (m = s.match(/^(y = .+?)의 그래프보다 폭이 좁다\.$/)) return cmp(absQ(a), absQ(cf(m[1])[2])) > 0;
  if (m = s.match(/^(y = .+?)의 그래프와 x축에 대하여 대칭이다\.$/)) return eq(cf(m[1])[2], [-a[0], a[1]]);
  if (m = s.match(/^(y = .+?)의 그래프와 y축에 대하여 대칭이다\.$/)) return eq(cf(m[1])[2], a);
  if (m = s.match(/^꼭짓점의 좌표는 (\(.+?\))이다\.$/)) return isPt(m[1], [Q(0), Q(0)]);
  if (m = s.match(/^(아래|위)로 볼록한 포물선이다\.$/)) return (m[1] === '아래') === (a[0] > 0);
  if (m = s.match(/^점 (\(.+?\))을 지난다\.$/)) { const [x, y] = pt(m[1]); return eq(y, mul(a, mul(x, x))); }
  if (m = s.match(/^축의 방정식은 ([xy]) = 0이다\.$/)) return m[1] === 'x';
  throw new Error('모르는 문장 ' + s); }); });
mc('g_overlap', ({q}) => { const a = cf(q.match(/이차함수 (y = .+?)의 그래프를 평행이동/)[1])[2]; return {pred: c => { try { return eq(cf(c)[2], a); } catch (e) { return false; } }}; });
mc('g_width', ({q, ch}) => { const ws = ch.map(c => absQ(cf(c)[2])); const best = ws.slice().sort((x, y) => /좁은/.test(q) ? cmp(y, x) : cmp(x, y))[0]; return {pred: c => eq(absQ(cf(c)[2]), best)}; });
mc('g_shift', ({q}) => { const m = q.match(/^이차함수 (y = .+?)의 그래프를 x축의 방향으로 (.+?)만큼, y축의 방향으로 k만큼 평행이동한 그래프가 점 (\(.+?\))을 지날 때/); const a = cf(m[1])[2], s = V.ev(m[2]), [x, y] = pt(m[3]);
  return {val: sub(y, mul(a, mul(sub(x, s), sub(x, s))))}; });
mc('g_pass', ({q}) => { const m = q.match(/^이차함수 (y = .+?)의 그래프가 점 (\(.+?\))을 지날 때, 상수 k의 값은\?/); const [x, y] = pt(m[2]); const g = k => V.ev(m[1].slice(4).replace(/k/g, '(' + k + ')'), {x});
  const f0 = g(0), f1 = g(1); return {val: div(sub(y, f0), sub(f1, f0))}; });
mc('g_vertexPt', ({q}) => { const m = q.match(/^꼭짓점의 좌표가 (\(.+?\))이고 점 (\(.+?\))을 지나는 포물선/); const [p, qq] = pt(m[1]), [x, y] = pt(m[2]); const a = div(sub(y, qq), mul(sub(x, p), sub(x, p)));
  return {val: /y축과 만나는 점의 y좌표/.test(q) ? add(mul(a, mul(p, p)), qq) : a}; });
mc('g_inter', ({q}) => { const r = roots(cf(fnOf(q))); return {f: /p \+ q/.test(q) ? r[0] + r[1] : r[1] - r[0]}; });
// 그림: 눈금 숫자(r=1.4 점 + 글자)로 축척, 찍힌 점(r=1.8) 두 개 = 꼭짓점과 y절편
function readFig(svg) {
  const mk = [...svg.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)" r="1.4"[^>]*\/><text [^>]*>([−\d]+)<\/text>/g)].map(m => [+m[1], +m[2], +m[3].replace('−', '-')]);
  const xm = mk.find(m => m[1] === 60 && m[0] !== 60); const u = (xm[0] - 60) / xm[2];
  const ps = [...svg.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)" r="1.8"/g)].map(m => [Math.round((+m[1] - 60) / u), Math.round((60 - +m[2]) / u)]);
  const ymk = mk.filter(m => m[0] === 60).map(m => m[2]); ps.forEach(p => { if (!ymk.includes(p[1])) throw new Error('점의 y값 눈금 없음'); });
  return ps; }
mc('g_figure', ({raw}) => { const ps = readFig(V.svgs(raw)[0]); const v = ps.find(p => p[0] !== 0), yi = ps.find(p => p[0] === 0); const a = Q(yi[1] - v[1], v[0] * v[0]);
  const want = [add(mul(a, Q(v[0] * v[0])), Q(v[1])), mul(a, Q(-2 * v[0])), a]; return {pred: c => sameF(c, want)}; });
mc('g_sym', ({q}) => { const m = q.match(/^이차함수 (y = .+?)의 그래프를 ([xy])축에 대하여 대칭이동/); const a = cf(m[1]); const want = m[2] === 'x' ? a.map(t => [-t[0], t[1]]) : [a[0], [-a[1][0], a[1][1]], a[2]];
  return {pred: c => sameF(c, want)}; });
mc('g_inc', ({q}) => { const a = cf(fnOf(q)), p = vtx(a)[0]; const s = a[2][0] > 0 ? '>' : '<'; return {pred: c => { const m = c.match(/^x ([<>]) (.+)$/); return m[1] === s && eq(V.ev(m[2]), p); }}; });
const QN = ['제1사분면', '제2사분면', '제3사분면', '제4사분면'];
mc('g_quadrant', ({q}) => { const a = cf(fnOf(q)).map(t => t[0] / t[1]), hit = [0, 0, 0, 0];
  for (let i = -60000; i <= 60000; i++) { const x = i / 1000; if (!x) continue; const y = a[2] * x * x + a[1] * x + a[0]; if (Math.abs(y) < 1e-12) continue; hit[x > 0 ? (y > 0 ? 0 : 3) : (y > 0 ? 1 : 2)] = 1; }
  const miss = [0, 1, 2, 3].filter(k => !hit[k]); if (miss.length > 1) throw new Error('두 사분면 이상'); return {pred: c => miss.length ? c === QN[miss[0]] : c === '모든 사분면을 지난다.'}; });
// 그림의 곡선(path.pb) 위 세 점으로 a, b, c의 부호 구하기 (가로·세로 축척이 같으면 부호는 그대로)
mc('g_signs', ({q, raw}) => { const d = V.svgs(raw)[0].match(/<path class="pb" d="([^"]+)"/)[1]; const pts = [...d.matchAll(/[ML]([\d.]+) ([\d.]+)/g)].map(m => [+m[1] - 60, 60 - +m[2]]);
  const [p1, p2, p3] = [pts[0], pts[Math.floor(pts.length / 2)], pts[pts.length - 1]];
  const den = (p1[0] - p2[0]) * (p1[0] - p3[0]) * (p2[0] - p3[0]);
  const A = (p3[0] * (p2[1] - p1[1]) + p2[0] * (p1[1] - p3[1]) + p1[0] * (p3[1] - p2[1])) / den;
  const B = (p3[0] * p3[0] * (p1[1] - p2[1]) + p2[0] * p2[0] * (p3[1] - p1[1]) + p1[0] * p1[0] * (p2[1] - p3[1])) / den;
  const C = (p2[0] * p3[0] * (p2[0] - p3[0]) * p1[1] + p3[0] * p1[0] * (p3[0] - p1[0]) * p2[1] + p1[0] * p2[0] * (p1[0] - p2[0]) * p3[1]) / den;
  // 다른 점들도 이 포물선 위에 있는지 확인
  if (!pts.every(p => Math.abs(A * p[0] * p[0] + B * p[0] + C - p[1]) < 0.1)) throw new Error('포물선 맞추기 실패');
  return tf(q, s => { const m = s.match(/^(.+?) ([<>]) 0$/); const v = fev(m[1], {a: A, b: B, c: C}); if (Math.abs(v) < 1e-6) throw new Error('0에 가까움'); return m[2] === '<' ? v < 0 : v > 0; }); });
const area = s => { const a = cf(s), r = roots(a), v = vtx(a); return (r[1] - r[0]) * Math.abs(v[1][0] / v[1][1]) / 2; };
mc('g_area', ({q}) => ({f: area(fnOf(q))}));
const move = q => { const m = q.match(/^이차함수 (y = .+?)의 그래프를 x축의 방향으로 m만큼, y축의 방향으로 n만큼 평행이동하였더니 이차함수 (y = .+?)의 그래프와 일치/); const a = cf(m[1]), b = cf(m[2]);
  if (!eq(a[2], b[2])) throw new Error('모양이 다름'); const v1 = vtx(a), v2 = vtx(b); return add(sub(v2[0], v1[0]), sub(v2[1], v1[1])); };
mc('g_moveFind', ({q}) => ({val: move(q)}));
// 서술형
const vs = v => '(' + V.fs(v[0]) + ', ' + V.fs(v[1]) + ')';
sr('gs_std', ({q}) => { const v = vtx(cf(fnOf(q))); return {same: s => { const m = s.match(/^꼭짓점 (\(.+?\)), 축 x = (.+)$/); return isPt(m[1], v) && eq(V.ev(m[2]), v[0]); }, show: vs(v)}; });
sr('gs_shift', ({q}) => { const m = q.match(/^이차함수 (y = .+?)의 그래프를 x축의 방향으로 (.+?)만큼, y축의 방향으로 k만큼 평행이동한 그래프가 점 (\(.+?\))을 지난다/); const a = cf(m[1])[2], s0 = V.ev(m[2]), [x, y] = pt(m[3]);
  const k = sub(y, mul(a, mul(sub(x, s0), sub(x, s0)))); return {same: s => { const mm = s.match(/^k = (.+?), 꼭짓점 (\(.+?\))$/); return eq(V.ev(mm[1]), k) && isPt(mm[2], [s0, k]); }, show: 'k = ' + V.fs(k)}; });
sr('gs_vertexPt', ({q}) => { const m = q.match(/^꼭짓점의 좌표가 (\(.+?\))이고 점 (\(.+?\))을 지나는 포물선/); const [p, qq] = pt(m[1]), [x, y] = pt(m[2]); const a = div(sub(y, qq), mul(sub(x, p), sub(x, p)));
  const want = [add(mul(a, mul(p, p)), qq), mul(a, mul(Q(-2), p)), a]; return {same: s => sameF(s, want), show: want.map(V.fs).join(',')}; });
sr('gs_area', ({q}) => ({f: area(fnOf(q))}));
sr('gs_move', ({q}) => ({val: move(q)}));
sr('gs_three', ({q}) => { const ps = [...q.matchAll(/\((−?\d+), (−?\d+)\)/g)].map(m => [V.ev(m[1]), V.ev(m[2])]);
  // 크라메르 공식으로 a, b, c
  const M3 = ps.map(([x]) => [mul(x, x), x, Q(1)]), Y = ps.map(p => p[1]);
  const det = m => sub(add(add(mul(m[0][0], sub(mul(m[1][1], m[2][2]), mul(m[1][2], m[2][1]))), mul(m[0][2], sub(mul(m[1][0], m[2][1]), mul(m[1][1], m[2][0])))), Q(0)), mul(m[0][1], sub(mul(m[1][0], m[2][2]), mul(m[1][2], m[2][0]))));
  const D = det(M3), col = j => det(M3.map((r, i) => r.map((v, k) => k === j ? Y[i] : v)));
  const want = [div(col(2), D), div(col(1), D), div(col(0), D)]; return {same: s => sameF(s, want), show: want.map(V.fs).join(',')}; });
V.report(R_, 'parab');
