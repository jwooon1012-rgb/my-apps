// 중1 기본 도형 재검산 — 각 문제는 그림(SVG) 속 각을 직접 재고, 글의 조건(같은 각, 숫자 각)이 그림과 맞는지도 봐요
const V = require('./v.js'), Gf = require('./gfig.js'), {Q} = V;
const N = +process.argv[2] || 300;
const R_ = [], mc = (n, f) => R_.push(V.runMC('basic', n, f, N)), sr = (n, f) => R_.push(V.runSR('basic', n, f, N));
const pts = raw => { const o = {}; for (const m of (V.svgs(raw)[0] || '').matchAll(/<text class="gn" data-p="([^"]+)"[^>]*>([A-Z])<\/text>/g)) o[m[2]] = m[1].split(',').map(Number); return o; };
const ang = (P, A, Bn, C) => { const a = [P[A][0] - P[Bn][0], P[A][1] - P[Bn][1]], c = [P[C][0] - P[Bn][0], P[C][1] - P[Bn][1]]; return Math.acos((a[0] * c[0] + a[1] * c[1]) / Math.hypot(...a) / Math.hypot(...c)) * 180 / Math.PI; };
// 글에 있는 "∠AOC = ∠COD" 같은 조건과 "세 점 A, O, B는 한 직선 위" 조건을 그림에서 확인
function conds(q, raw) {
  const P = pts(raw);
  for (const m of q.matchAll(/∠([A-Z]{3}) = ∠([A-Z]{3})/g)) { const a = ang(P, ...m[1]), b = ang(P, ...m[2]); if (Math.abs(a - b) > 0.02) throw new Error('그림에서 ∠' + m[1] + '≠∠' + m[2]); }
  const c = q.match(/세 점 ([A-Z]), ([A-Z]), ([A-Z])[가는] 한 직선 위/); if (c && Math.abs(ang(P, c[1], c[2], c[3]) - 180) > 0.02) throw new Error('세 점이 한 직선 위에 있지 않음');
  return P;
}
const fig = ({q, raw}) => { conds(q, raw); return {val: Gf.QI(Gf.solveFig(q, raw))}; };
['b_three', 'b_vert', 'b_line', 'b_par', 'b_parx', 'b_zig', 'b_zig2', 'b_partri', 'b_bisect'].forEach(n => mc(n, fig));
['sr_b_vert', 'sr_b_line', 'sr_b_zig', 'sr_b_zig2'].forEach(n => sr(n, fig));
// 비: 평각을 비로 나눠요 (그림의 각도 비와 같은지도 확인)
mc('b_ratio', ({q, raw}) => { const m = q.match(/∠AOC : ∠COD : ∠DOB = (\d+) : (\d+) : (\d+)일 때, ∠([A-Z]{3})의 크기/); const k = [+m[1], +m[2], +m[3]], s = k[0] + k[1] + k[2];
  const P = conds(q, raw), real = [ang(P, 'A', 'O', 'C'), ang(P, 'C', 'O', 'D'), ang(P, 'D', 'O', 'B')];
  real.forEach((r, i) => { if (Math.abs(r - 180 * k[i] / s) > 0.02) throw new Error('그림의 각이 비와 다름'); });
  return {val: Q(180 * k[['AOC', 'COD', 'DOB'].indexOf(m[4])], s)}; });
// 중점
mc('b_mid', ({q}) => { let m = q.match(/(AB|MN) = (\d+) cm일 때, (AB|AN|MN|AM|NB)의 길이/); let AB = m[1] === 'AB' ? +m[2] : +m[2] * 4;
  const L = {AB, AM: AB / 2, MN: AB / 4, NB: AB / 4, AN: AB * 3 / 4}; return {val: V.ev(String(L[m[3]]))}; });
// 점·직선·반직선·선분의 개수
mc('b_count', ({q}) => { const n = +q.match(/(\d+)개의 점/)[1], col = /한 직선 위에 \d+개의 점/.test(q), C2 = n * (n - 1) / 2;
  const cnt = {직선: col ? 1 : C2, 반직선: col ? 2 * (n - 1) : n * (n - 1), 선분: C2};
  if (/a \+ b/.test(q) || /b − a/.test(q)) { const env = {}; for (const m of q.matchAll(/(직선|반직선|선분)의 개수를 ([abc])/g)) env[m[2]] = Q(cnt[m[1]]); const e = q.match(/때, (.+?)의 값/)[1]; return {val: V.ev(e, env)}; }
  return {val: Q(cnt[q.match(/서로 다른 (직선|반직선|선분)의 개수/)[1]])}; });
// 공간에서의 위치 관계: 내 좌표 모델로 직접 세어요 (직육면체 3×4×5, 삼각기둥 밑면은 직각이 아닌 삼각형)
const BOX = {A: [0, 0, 5], B: [3, 0, 5], C: [3, 4, 5], D: [0, 4, 5], E: [0, 0, 0], F: [3, 0, 0], G: [3, 4, 0], H: [0, 4, 0]};
const BOXE = ['AB', 'BC', 'CD', 'DA', 'EF', 'FG', 'GH', 'HE', 'AE', 'BF', 'CG', 'DH'];
const TRI = {A: [0, 0, 4], B: [5, 0, 4], C: [2, 3, 4], D: [0, 0, 0], E: [5, 0, 0], F: [2, 3, 0]};
const TRIE = ['AB', 'BC', 'CA', 'DE', 'EF', 'FD', 'AD', 'BE', 'CF'];
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const crs3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], zero = a => a.every(v => Math.abs(v) < 1e-9);
const same = (e, g) => e.split('').sort().join() === g.split('').sort().join();
function rel(Vx, e, g) { const d1 = sub3(Vx[e[1]], Vx[e[0]]), d2 = sub3(Vx[g[1]], Vx[g[0]]); if (zero(crs3(d1, d2))) return '평행';
  const share = [...e].some(c => g.includes(c)); if (share) return Math.abs(dot3(d1, d2)) < 1e-9 ? '수직' : '만남';
  return Math.abs(dot3(crs3(d1, d2), sub3(Vx[g[0]], Vx[e[0]]))) < 1e-9 ? '만남' : '꼬인'; }
function relF(Vx, f, e) { const n = crs3(sub3(Vx[f[1]], Vx[f[0]]), sub3(Vx[f[2]], Vx[f[0]])); const on = p => Math.abs(dot3(n, sub3(Vx[p], Vx[f[0]]))) < 1e-9;
  if (on(e[0]) && on(e[1])) return '포함'; const d = sub3(Vx[e[1]], Vx[e[0]]); if (Math.abs(dot3(n, d)) < 1e-9) return '평행'; return zero(crs3(n, d)) ? '수직' : '비스듬'; }
mc('b_space', ({q}) => { const box = /직육면체/.test(q), Vx = box ? BOX : TRI, E = box ? BOXE : TRIE;
  const count = s => { let m;
    if (m = s.match(/^면 ([A-Z]+)[와과] (평행한|수직인) 모서리$/)) return E.filter(g => relF(Vx, m[1], g) === (m[2] === '평행한' ? '평행' : '수직')).length;
    if (m = s.match(/^모서리 ([A-Z]{2})[와과] (평행한|꼬인 위치에 있는|수직으로 만나는|만나는) 모서리$/)) { const e = m[1], want = {평행한: ['평행'], '꼬인 위치에 있는': ['꼬인'], '수직으로 만나는': ['수직'], 만나는: ['만남', '수직']}[m[2]];
      if (!E.some(g => same(g, e))) throw new Error('없는 모서리 ' + e); return E.filter(g => !same(g, e) && want.includes(rel(Vx, e, g))).length; }
    throw new Error('모르는 말: ' + s); };
  const m = q.match(/에서 (.+?)의 개수를 a, (.+?)의 개수를 b라 할 때, a \+ b의 값/); return {val: Q(count(m[1]) + count(m[2]))}; });
// 동위각·엇각 (평행하지 않은 두 직선): ∠a 표시의 두 반직선과 같은 방향을 다른 교점에서 찾아 재요
mc('b_corr', ({q, raw}) => { const ms = Gf.marks(raw); Gf.checkNums(ms); const a = ms.find(m => m.l === 'a'), o = ms.find(m => m !== a);
  // ∠a의 반직선 중 다른 교점 쪽(횡단선 n)을 찾고, 다른 교점의 두 반직선 중 횡단선이 아닌 것(직선 m)의 방향을 맞춰요
  const toO = [o.v[0] - a.v[0], o.v[1] - a.v[1]], L = Math.hypot(...toO), un = [toO[0] / L, toO[1] / L];
  const along = u => Math.abs(u[0] * un[0] + u[1] * un[1]) > 0.999;
  const aN = along(a.u1) ? a.u1 : a.u2, aL = along(a.u1) ? a.u2 : a.u1; if (!along(aN)) throw new Error('∠a가 횡단선 위에 없음');
  const oL = along(o.u1) ? o.u2 : o.u1, mDir = oL[0] * aL[0] + oL[1] * aL[1] > 0 ? oL : [-oL[0], -oL[1]];
  const deg = Math.acos(aN[0] * mDir[0] + aN[1] * mDir[1]) * 180 / Math.PI; // 동위각과 엇각은 맞꼭지각이라 크기가 같아요
  return {val: Gf.QI(Math.round(deg * 1000) / 1000)}; });
// 시계: 분침 6°/분, 시침 30°/시 + 0.5°/분
mc('b_clock', ({q}) => { const m = q.match(/(\d+)시 (\d+)분/); const h = +m[1], mi = +m[2]; let d = Math.abs((30 * (h % 12) + mi / 2) - 6 * mi) % 360; if (d > 180) d = 360 - d; return {val: V.ev(String(d))}; });
// 교점·교선의 개수
const KN = {삼: 3, 사: 4, 오: 5, 육: 6, 칠: 7, 팔: 8, 구: 9, 십: 10};
mc('b_meet', ({q}) => { const m = q.match(/^(.)각(기둥|뿔대|뿔)에서 교점의 개수를 a, 교선의 개수를 b라 할 때, (.+?)의 값/); const n = KN[m[1]];
  const v = m[2] === '뿔' ? n + 1 : 2 * n, e = m[2] === '뿔' ? 2 * n : 3 * n; return {val: V.ev(m[3], {a: Q(v), b: Q(e)})}; });
// 옳은 문장: 교과서 내용으로 하나씩 참·거짓을 적어 둬요
const TRUTH = {
  '한 점을 지나는 직선은 무수히 많다.': 1, '서로 다른 두 점을 지나는 직선은 오직 하나뿐이다.': 1, '반직선 AB와 반직선 BA는 같다.': 0, '선분 AB와 선분 BA는 같다.': 1,
  '두 점 A, B 사이의 거리는 선분 AB의 길이이다.': 1, '선과 선이 만나서 생기는 것은 교선이다.': 0, '면과 면이 만나서 생기는 것은 교점이다.': 0, '평각의 크기는 90°이다.': 0, '평각의 크기는 180°이다.': 1,
  '맞꼭지각의 크기는 서로 같다.': 1, '공간에서 만나지 않는 두 직선은 항상 평행하다.': 0, '꼬인 위치에 있는 두 직선은 한 평면 위에 있다.': 0, '공간에서 한 직선에 수직인 서로 다른 두 직선은 항상 평행하다.': 0,
  '공간에서 한 평면에 수직인 서로 다른 두 직선은 평행하다.': 1, '한 평면 위의 서로 다른 두 직선이 만나지 않으면 평행하다.': 1, '둔각은 크기가 90°보다 큰 각이다.': 0, '예각은 크기가 0°보다 크고 90°보다 작은 각이다.': 1};
mc('b_tf', ({q}) => { const ng = /옳지 않은/.test(q); return {pred: c => { if (!(c in TRUTH)) throw new Error('모르는 문장 ' + c); return ng ? !TRUTH[c] : !!TRUTH[c]; }}; });
V.report(R_, 'basic');
