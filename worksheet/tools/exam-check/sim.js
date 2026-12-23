// 중2 도형의 닮음 재검산: 그림의 길이·넓이를 직접 재서 답을 따로 구해요 (gm.js)
const V = require('./v.js'), Gm = require('./gm.js'), Gf = require('./gfig.js'), {Q} = V;
const N = +process.argv[2] || 300;
const R_ = [], mc = (n, f) => R_.push(V.runMC('sim', n, f, N)), sr = (n, f) => R_.push(V.runSR('sim', n, f, N));
const fig = ({q, raw}) => ({val: Gm.measure(q, raw)});
['d_ratio', 'd_mid', 'd_cent', 'd_par', 'd_trapmid', 'd_aa', 'd_right', 'd_bis', 'd_par3', 'd_cent2', 'd_trapline'].forEach(n => mc(n, fig));
['sr_d_ratio', 'sr_d_par', 'sr_d_bis', 'sr_d_trapmid', 'sr_d_aa', 'sr_d_right', 'sr_d_trapline', 'sr_d_cent'].forEach(n => sr(n, fig));
// 유리수의 제곱근 (넓이의 비 → 닮음비)
const isq = n => { const r = Math.round(Math.sqrt(n)); if (r * r !== n) throw new Error('제곱수 아님 ' + n); return r; };
mc('d_area', ({q}) => { let m;
  if (m = q.match(/닮음비가 (\d+) : (\d+)이고 △ABC의 둘레의 길이가 (\d+) cm일 때, △DEF의 둘레의 길이는/)) return {val: Q(+m[3] * +m[2], +m[1])};
  if (m = q.match(/닮음비가 (\d+) : (\d+)이고 △ABC의 넓이가 (\d+) cm²일 때, △DEF의 넓이는/)) return {val: Q(+m[3] * m[2] * m[2], m[1] * m[1])};
  if (m = q.match(/넓이가 각각 (\d+) cm², (\d+) cm²이다\. P의 한 변의 길이가 (\d+) cm일 때, 이에 대응하는 Q의 변의 길이는/)) {
    const a = +m[1], b = +m[2], g = V.gcd(a, b); return {val: Q(+m[3] * isq(b / g), isq(a / g))}; }
  if (m = q.match(/닮음비가 (\d+) : (\d+)이고 A의 부피가 (\d+)π cm³일 때, B의 부피는/)) { const k = Q(+m[3] * m[2] ** 3, m[1] ** 3); return {same: c => Gf.pieq(c, Q(0), k)}; }
  throw new Error('모르는 모양'); });
// 그림자: (막대) : (막대의 그림자) = (나무) : (나무의 그림자)
mc('d_shadow', ({q}) => { const m = q.match(/길이가 ([\d.]+) m인 막대의 그림자의 길이가 ([\d.]+) m이고, 어떤 나무의 그림자의 길이가 (\d+) m/);
  const d10 = s => Q(Math.round(+s * 10), 10); return {val: V.div(V.mul(d10(m[1]), Q(+m[3])), d10(m[2]))}; });
const TRUTH = {
  '두 정삼각형은 항상 닮은 도형이다.': 1, '두 이등변삼각형은 항상 닮은 도형이다.': 0, '두 원은 항상 닮은 도형이다.': 1, '두 직사각형은 항상 닮은 도형이다.': 0,
  '두 구는 항상 닮은 도형이다.': 1, '두 원기둥은 항상 닮은 도형이다.': 0, '닮음비가 2 : 3인 두 평면도형의 넓이의 비는 4 : 9이다.': 1, '닮음비가 2 : 3인 두 입체도형의 부피의 비는 4 : 9이다.': 0,
  '두 쌍의 대응각의 크기가 각각 같은 두 삼각형은 닮은 도형이다.': 1, '닮은 두 도형에서 대응변의 길이는 항상 같다.': 0, '두 정사각형은 항상 닮은 도형이다.': 1, '두 마름모는 항상 닮은 도형이다.': 0,
  '닮은 두 평면도형의 둘레의 길이의 비는 닮음비와 같다.': 1, '닮은 두 평면도형에서 대응각의 크기의 비는 닮음비와 같다.': 0,
  '삼각형의 무게중심은 세 중선의 교점이다.': 1, '삼각형의 무게중심은 중선을 꼭짓점으로부터 1 : 2로 나눈다.': 0 };
const truth = c => { if (!(c in TRUTH)) throw new Error('모르는 문장 ' + c); return !!TRUTH[c]; };
mc('d_tf', ({q}) => { const ng = /옳지 않은/.test(q); return {pred: c => ng ? !truth(c) : truth(c)}; });
V.report(R_, 'sim');
