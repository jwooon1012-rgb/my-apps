// 중2 삼각형의 성질 재검산: 그림의 각·길이를 직접 재서 답을 따로 구해요 (gm.js)
const V = require('./v.js'), Gm = require('./gm.js'), {Q} = V;
const N = +process.argv[2] || 300;
const R_ = [], mc = (n, f) => R_.push(V.runMC('tri', n, f, N)), sr = (n, f) => R_.push(V.runSR('tri', n, f, N));
const fig = ({q, raw}) => ({val: Gm.measure(q, raw)});
['t_iso', 't_circ', 't_inc', 't_rtmid', 't_isox', 't_rha', 't_tangent', 't_chain', 't_incpar'].forEach(n => mc(n, fig));
['sr_t_isox', 'sr_t_rha', 'sr_t_inc', 'sr_t_chain', 'sr_t_tangent', 'sr_t_incpar'].forEach(n => sr(n, fig));
// 내접원의 반지름: 그림의 세 변(배율)으로 넓이와 둘레를 재서 r = 2S ÷ (둘레)
mc('t_incR', ({q, raw}) => {
  if (!/내접원의 반지름의 길이는\?/.test(q)) return fig({q, raw});
  const F = Gm.parse(raw), s = Gm.scale(F), S = Gm.area(F, 'ABC') * s * s, Pm = Gm.perim(F, 'ABC') * s;
  const t = q.match(/△ABC의 넓이는 (\d+) cm²/); if (!t || Math.abs(+t[1] - S) > 1e-3 * S) throw new Error('글의 넓이와 그림이 다름');
  return {val: Gm.rat(2 * S / Pm)};
});
// 외심·내심 (글만): ∠BOC = 2∠A, ∠BIC = 90° + ½∠A
mc('t_both', ({q}) => { let m;
  if (m = q.match(/∠BIC = (\d+)°일 때, ∠BOC의 크기는/)) return {val: Q(4 * (+m[1] - 90))};
  if (m = q.match(/∠BOC = (\d+)°일 때, ∠BIC의 크기는/)) return {val: Q(180 + +m[1] / 2, 2)};
  throw new Error('모르는 모양'); });
const TRUTH = {
  '이등변삼각형의 두 밑각의 크기는 같다.': 1, '이등변삼각형의 꼭지각과 밑각의 크기는 항상 같다.': 0,
  '이등변삼각형의 꼭지각의 이등분선은 밑변을 수직이등분한다.': 1, '이등변삼각형의 밑각의 이등분선은 대변을 수직이등분한다.': 0,
  '삼각형의 외심은 세 변의 수직이등분선의 교점이다.': 1, '삼각형의 외심은 세 내각의 이등분선의 교점이다.': 0,
  '삼각형의 내심에서 세 변에 이르는 거리는 같다.': 1, '삼각형의 내심에서 세 꼭짓점에 이르는 거리는 같다.': 0,
  '직각삼각형의 외심은 빗변의 중점이다.': 1, '둔각삼각형의 외심은 삼각형의 내부에 있다.': 0,
  '정삼각형의 외심과 내심은 일치한다.': 1, '모든 삼각형의 외심과 내심은 일치한다.': 0,
  '빗변의 길이와 한 예각의 크기가 각각 같은 두 직각삼각형은 합동이다.': 1, '한 예각의 크기가 같은 두 직각삼각형은 항상 합동이다.': 0,
  '두 내각의 크기가 같은 삼각형은 이등변삼각형이다.': 1, '예각삼각형의 외심은 삼각형의 외부에 있다.': 0 };
const truth = c => { if (!(c in TRUTH)) throw new Error('모르는 문장 ' + c); return !!TRUTH[c]; };
mc('t_tf', ({q}) => { const ng = /옳지 않은/.test(q); return {pred: c => ng ? !truth(c) : truth(c)}; });
V.report(R_, 'tri');
