// 중3 원의 성질 재검산: 그림이 글의 조건(원 위의 점, 접선, 지름, 같은 거리, 호의 비)을 정말 만족하는지 확인하고,
// 그림 속 각·길이를 직접 재서 답을 따로 구해요 (gm3.js, gm.js, gfig.js).
const V = require('./v.js'), H = require('./gm3.js'), Gm = require('./gm.js'), Gf = require('./gfig.js');
const N = +process.argv[2] || 300;
const R_ = [], mc = (n, f) => R_.push(V.runMC('circ', n, f, N)), sr = (n, f) => R_.push(V.runSR('circ', n, f, N));
const ask = q => q.replace(/\s*\[그림\]\s*$/, '').replace(/(은|는)\?$|(을|를) 구하는 과정을 쓰고 답을 구하세요\.$/, '');
const eqL = (a, b, what) => { if (!H.close(a, b, 3e-4)) throw new Error(what + ' 아님'); };
const perp = (F, a, b, c, d, what) => { const p = H.P(F, a), q = H.P(F, b), r = H.P(F, c), s = H.P(F, d); const u = [q[0] - p[0], q[1] - p[1]], v = [s[0] - r[0], s[1] - r[1]]; if (Math.abs(u[0] * v[0] + u[1] * v[1]) > 1e-3 * Math.hypot(...u) * Math.hypot(...v)) throw new Error(what + ' 수직 아님'); };
const coll = (F, a, b, c, what) => { const p = H.P(F, a), q = H.P(F, b), r = H.P(F, c); if (Math.abs((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])) > 1e-3 * H.dist(p, q) * H.dist(p, r)) throw new Error(what + ' 한 직선 위가 아님'); };
// 여러 점이 한 원 위에 있는지 (중심 O가 있으면 O에서 같은 거리, 없으면 앞의 세 점으로 정한 원)
function onCircle(F, names) {
  const ps = names.split('').map(n => H.P(F, n)), c = F.pts.O && !/O/.test(names) ? F.pts.O : H.circum(ps[0], ps[1], ps[2]), r = H.dist(c, ps[0]);
  for (const p of ps) eqL(H.dist(c, p), r, names + ' 원 위');
  return { c, r };
}
// 원의 중심에서 본 호의 중심각 (p에서 q로, 점 z를 지나지 않는 쪽)
function arcDeg(c, p, q, z) {
  const t = a => Math.atan2(a[1] - c[1], a[0] - c[0]);
  const ccw = (a, b) => ((t(b) - t(a)) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
  const d = ccw(p, q), dz = ccw(p, z);
  return (dz < d ? 2 * Math.PI - d : d) * 180 / Math.PI;
}
// 글에 있는 조건을 그림에서 확인
function conditions(q, F) {
  let m;
  if (/원 O에서 OM ⊥ AB/.test(q)) { onCircle(F, 'AB'); perp(F, 'O', 'M', 'A', 'B', 'OM ⊥ AB'); }
  if (/OM ⊥ AB, ON ⊥ AC이고 OM = ON/.test(q)) { onCircle(F, 'ABC'); perp(F, 'O', 'M', 'A', 'B', 'OM ⊥ AB'); perp(F, 'O', 'N', 'A', 'C', 'ON ⊥ AC'); eqL(H.len(F, 'OM'), H.len(F, 'ON'), 'OM = ON'); }
  if (/두 현 AB, CD에 내린 수선의 발을 각각 M, N/.test(q)) { onCircle(F, 'ABCD'); perp(F, 'O', 'M', 'A', 'B', 'OM ⊥ AB'); perp(F, 'O', 'N', 'C', 'D', 'ON ⊥ CD'); eqL(H.len(F, 'OM'), H.len(F, 'ON'), 'OM = ON'); }
  if (/CM ⊥ AB/.test(q)) { onCircle(F, 'ABC'); eqL(H.len(F, 'AM'), H.len(F, 'BM'), 'M이 중점'); perp(F, 'C', 'M', 'A', 'B', 'CM ⊥ AB'); }
  if (/PA, PB(, DE)?는 원 O의 접선/.test(q)) { onCircle(F, 'AB'); perp(F, 'O', 'A', 'P', 'A', '접선 PA'); perp(F, 'O', 'B', 'P', 'B', '접선 PB'); }
  if (/DE는 원 O의 접선/.test(q)) { onCircle(F, 'ABC'); perp(F, 'O', 'C', 'D', 'E', '접선 DE'); coll(F, 'P', 'D', 'A', 'PDA'); coll(F, 'P', 'E', 'B', 'PEB'); }
  if (/내접원 O|내접하는 원 O/.test(q)) { const r = H.lineDist(H.P(F, 'O'), H.P(F, 'B'), H.P(F, 'C')); eqL(H.lineDist(H.P(F, 'O'), H.P(F, 'A'), H.P(F, 'B')), r, '내접원'); eqL(H.lineDist(H.P(F, 'O'), H.P(F, 'C'), H.P(F, 'A')), r, '내접원'); }
  if (/원 O에 외접/.test(q)) { const O = H.P(F, 'O'), r = H.lineDist(O, H.P(F, 'A'), H.P(F, 'B')); ['BC', 'CD', 'DA'].forEach(e => eqL(H.lineDist(O, H.P(F, e[0]), H.P(F, e[1])), r, '외접 사각형')); }
  if (/BC가 원 O의 지름/.test(q)) { onCircle(F, 'ABC'); eqL(H.len(F, 'OB'), H.len(F, 'OC'), 'O가 BC의 중점'); coll(F, 'B', 'O', 'C', '지름'); }
  if (/사각형 ABCD가 (원 O|원)에 내접/.test(q)) onCircle(F, 'ABCD');
  if (/△ABC가 원에 내접|원 O에서 /.test(q) && F.pts.A && F.pts.B && F.pts.C && !/OM|CM|지름/.test(q)) onCircle(F, 'ABC');
  if (/원 위의 네 점 A, B, C, D/.test(q)) onCircle(F, 'ABCD');
  if (/직선 TT'은 원의 접선이고 점 A는 접점/.test(q)) { const {c} = onCircle(F, 'ABC'); const A = H.P(F, 'A'), T = H.P(F, 'T'); if (Math.abs((T[0] - A[0]) * (c[0] - A[0]) + (T[1] - A[1]) * (c[1] - A[1])) > 1e-3 * H.dist(T, A) * H.dist(c, A)) throw new Error('접선 TT\' 아님'); }
  if (/PA는 원 O의 접선이고 점 A는 접점이다\. 선분 BC는 원 O의 지름/.test(q)) { onCircle(F, 'ABC'); perp(F, 'O', 'A', 'P', 'A', '접선 PA'); coll(F, 'P', 'B', 'C', 'PBC'); coll(F, 'B', 'O', 'C', '지름'); }
  if (/원 밖의 한 점 P에서 그은 두 직선/.test(q)) { onCircle(F, 'ABCD'); coll(F, 'P', 'A', 'B', 'PAB'); coll(F, 'P', 'D', 'C', 'PDC'); }
  if (/두 현 AC, BD의 교점을 P/.test(q)) { onCircle(F, 'ABCD'); coll(F, 'A', 'P', 'C', 'APC'); coll(F, 'B', 'P', 'D', 'BPD'); }
  if (m = q.match(/호 AB : 호 BC : 호 CA = (\d+) : (\d+) : (\d+)/)) { // 호의 비 = 중심각의 비
    const {c} = onCircle(F, 'ABC'), [A, B, C] = ['A', 'B', 'C'].map(n => H.P(F, n));
    const a = [arcDeg(c, A, B, C), arcDeg(c, B, C, A), arcDeg(c, C, A, B)], k = a[0] / +m[1];
    [1, 2, 3].forEach(i => eqL(a[i - 1], k * +m[i], '호의 비'));
  }
  if (m = q.match(/호 AD의 길이가 (\d+) cm, 호 BC의 길이가 (\d+) cm/)) {
    const {c} = onCircle(F, 'ABCD'), [A, B, C, D] = ['A', 'B', 'C', 'D'].map(n => H.P(F, n));
    eqL(arcDeg(c, A, D, B) / arcDeg(c, B, C, A), +m[1] / +m[2], '호의 길이의 비');
  }
}
// 묻는 것을 그림에서 재요
const fig = ({q, raw}) => {
  const {F, s} = H.read(q, raw); conditions(q, F);
  if (/∠x의 크기/.test(q) || /x의 값/.test(q)) return {val: Gm.measure(q, raw)};
  if (!s) throw new Error('배율 없음');
  const a = ask(q); let m;
  if (/이 접시의 반지름의 길이$/.test(a)) { const {r} = onCircle(F, 'ABC'); return H.near(r * s); }
  if (/원 O의 반지름의 길이$/.test(a)) return H.near((/내접/.test(q) ? H.lineDist(H.P(F, 'O'), H.P(F, 'B'), H.P(F, 'C')) : H.len(F, 'OA')) * s);
  if (m = a.match(/(?:△|사각형 )([A-Z]{3,4})의 둘레의 길이$/)) return H.near(H.perim(F, m[1]) * s);
  if (m = a.match(/(?:^|[^A-Z])([A-Z]{2})의 길이$/)) return H.near(H.len(F, m[1]) * s);
  throw new Error('묻는 것을 모름');
};
['c_chord', 'c_eq', 'c_tan', 'c_insc', 'c_quad', 'c_tc', 'c_chord1', 'c_eq1', 'c_tan1', 'c_inc', 'c_insc1', 'c_arc', 'c_quad1', 'c_tc1', 'c_inc1', 'c_arc1', 'c_mix'].forEach(n => mc(n, fig));
['sr_c_chord1', 'sr_c_eq1', 'sr_c_arc', 'sr_c_quad1', 'sr_c_inc1', 'sr_c_tan1', 'sr_c_tc1', 'sr_c_mix'].forEach(n => sr(n, fig));
// 옳은 것·옳지 않은 것: 문장마다 참·거짓 (교과서의 원의 성질로 따로 정함)
const TRUTH = {
  '원의 중심에서 현에 내린 수선은 그 현을 이등분한다.': 1, '한 원에서 길이가 같은 두 현은 원의 중심으로부터의 거리가 다를 수 있다.': 0,
  '원 밖의 한 점에서 그 원에 그은 두 접선의 길이는 같다.': 1, '원의 접선은 그 접점을 지나는 반지름과 평행하다.': 0,
  '한 호에 대한 원주각의 크기는 그 호에 대한 중심각의 크기의 {1|2}이다.': 1, '한 호에 대한 원주각의 크기는 그 호에 대한 중심각의 크기의 2배이다.': 0,
  '반원에 대한 원주각의 크기는 90°이다.': 1, '한 호에 대한 원주각의 크기는 원주각의 꼭짓점의 위치에 따라 달라진다.': 0,
  '원에 내접하는 사각형에서 한 쌍의 대각의 크기의 합은 180°이다.': 1, '원에 내접하는 사각형에서 이웃한 두 내각의 크기의 합은 항상 180°이다.': 0,
  '원에 내접하는 사각형에서 한 외각의 크기는 그 내대각의 크기와 같다.': 1, '모든 평행사변형은 원에 내접한다.': 0,
  '한 원에서 길이가 같은 호에 대한 원주각의 크기는 같다.': 1, '한 원에서 호의 길이는 그 호에 대한 현의 길이에 정비례한다.': 0,
  '원의 접선과 그 접점을 지나는 현이 이루는 각의 크기는 그 각의 내부에 있는 호에 대한 원주각의 크기와 같다.': 1,
  '원의 접선과 그 접점을 지나는 현이 이루는 각의 크기는 그 각의 내부에 있는 호에 대한 중심각의 크기와 같다.': 0,
  '원에 외접하는 사각형에서 두 쌍의 대변의 길이의 합은 서로 같다.': 1, '원에 외접하는 사각형에서 두 쌍의 대각의 크기의 합은 항상 서로 같다.': 0 };
const truth = c => { if (!(c in TRUTH)) throw new Error('모르는 문장 ' + c); return !!TRUTH[c]; };
mc('c_tf', ({q}) => { const ng = /옳지 않은/.test(q); return {pred: c => ng ? !truth(c) : truth(c)}; });
V.report(R_, 'circ');
