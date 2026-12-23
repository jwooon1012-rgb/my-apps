// 중2 사각형의 성질 재검산: 그림의 각·길이·넓이를 직접 재서 답을 따로 구해요 (gm.js)
const V = require('./v.js'), Gm = require('./gm.js'), {Q} = V;
const N = +process.argv[2] || 300;
const R_ = [], mc = (n, f) => R_.push(V.runMC('para', n, f, N)), sr = (n, f) => R_.push(V.runSR('para', n, f, N));
const fig = ({q, raw}) => ({val: Gm.measure(q, raw)});
['q_para', 'q_rect', 'q_rhom2', 'q_trap', 'q_parax', 'q_diag', 'q_bis', 'q_bisang', 'q_trapar', 'q_bis2', 'q_sqtri'].forEach(n => mc(n, fig));
['sr_q_parax', 'sr_q_bis', 'sr_q_trap', 'sr_q_bis2', 'sr_q_sqtri'].forEach(n => sr(n, fig));
// AD : BC가 글과 그림에서 같은지 보고 잰 넓이로
const trap2 = ({q, raw}) => { const F = Gm.parse(raw), m = q.match(/AD : BC = (\d+) : (\d+)/);
  if (Math.abs(Gm.len(F, 'AD') / Gm.len(F, 'BC') - +m[1] / +m[2]) > 1e-4) throw new Error('AD : BC가 그림과 다름'); return fig({q, raw}); };
mc('q_trap2', trap2); sr('sr_q_trap2', trap2);
const cross = (a, b) => a[0] * b[1] - a[1] * b[0], sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
// 평행사변형 안의 점 P: 마주 보는 두 삼각형의 넓이의 합 = 평행사변형의 절반 (P가 안에 있는지 그림으로 확인)
mc('q_pararea', ({q, raw}) => { const F = Gm.parse(raw), p = F.pts.P, A = F.pts.A, B = F.pts.B, C = F.pts.C, D = F.pts.D;
  const sg = [cross(sub(B, A), sub(p, A)), cross(sub(C, B), sub(p, B)), cross(sub(D, C), sub(p, C)), cross(sub(A, D), sub(p, D))];
  if (!(sg.every(v => v > 0) || sg.every(v => v < 0))) throw new Error('P가 안에 없음');
  const m = q.match(/넓이가 (\d+) cm²인 평행사변형 ABCD.*?(△P[A-D]{2}) = (\d+) cm²일 때, (△P[A-D]{2})의 넓이는/);
  const pair = {'△PAB': '△PCD', '△PCD': '△PAB', '△PDA': '△PBC', '△PBC': '△PDA'}; if (pair[m[2]] !== m[4]) throw new Error('마주 보는 삼각형이 아님');
  return {val: Q(+m[1] - 2 * +m[3], 2)}; });
// AC ∥ DE (그림으로 확인): △ACE = △ACD (밑변 AC, 높이 같음)
mc('q_parl', ({q, raw}) => { const F = Gm.parse(raw), P = F.pts;
  if (Math.abs(cross(sub(P.C, P.A), sub(P.E, P.D))) > 1e-2) throw new Error('AC ∥ DE가 아님');
  if (Math.abs(cross(sub(P.C, P.B), sub(P.E, P.B))) > 1e-2) throw new Error('E가 BC의 연장선 위가 아님');
  const m = q.match(/△ABC = (\d+) cm², △ACD = (\d+) cm²일 때, (△AB?C?E)의 넓이는/);
  return {val: Q(m[3] === '△ABE' ? +m[1] + +m[2] : +m[2])}; });
const TRUTH = {
  '두 쌍의 대변의 길이가 각각 같은 사각형은 평행사변형이다.': 1, '한 쌍의 대변이 평행하고 다른 한 쌍의 대변의 길이가 같은 사각형은 평행사변형이다.': 0,
  '두 대각선이 서로 다른 것을 이등분하는 사각형은 평행사변형이다.': 1, '두 대각선의 길이가 같은 사각형은 평행사변형이다.': 0,
  '직사각형의 두 대각선은 길이가 같고 서로 다른 것을 이등분한다.': 1, '마름모의 두 대각선의 길이는 항상 같다.': 0,
  '마름모의 두 대각선은 서로 수직이등분한다.': 1, '직사각형의 두 대각선은 항상 서로 수직이다.': 0,
  '한 내각이 직각인 평행사변형은 직사각형이다.': 1, '한 내각이 직각인 평행사변형은 정사각형이다.': 0,
  '이웃하는 두 변의 길이가 같은 평행사변형은 마름모이다.': 1, '두 대각선이 서로 수직인 평행사변형은 직사각형이다.': 0,
  '등변사다리꼴의 두 대각선의 길이는 같다.': 1, '사다리꼴은 평행사변형이다.': 0,
  '정사각형은 직사각형이면서 마름모이다.': 1, '마름모는 직사각형이다.': 0 };
const truth = c => { if (!(c in TRUTH)) throw new Error('모르는 문장 ' + c); return !!TRUTH[c]; };
mc('q_tf', ({q}) => { const ng = /옳지 않은/.test(q); return {pred: c => ng ? !truth(c) : truth(c)}; });
V.report(R_, 'para');
