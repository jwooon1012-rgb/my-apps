// 중2 피타고라스 정리 재검산: 그림의 길이·넓이를 직접 재서 답을 따로 구해요 (gm.js)
const V = require('./v.js'), Gm = require('./gm.js'), Gf = require('./gfig.js'), {Q} = V;
const N = +process.argv[2] || 300;
const R_ = [], mc = (n, f) => R_.push(V.runMC('pyth', n, f, N)), sr = (n, f) => R_.push(V.runSR('pyth', n, f, N));
const fig = ({q, raw}) => ({val: Gm.measure(q, raw)});
['y_basic', 'y_rect', 'y_two', 'y_trap', 'y_alt', 'y_fold'].forEach(n => mc(n, fig));
['sr_y_rect', 'sr_y_two', 'sr_y_trap', 'sr_y_alt', 'sr_y_fold'].forEach(n => sr(n, fig));
const isq = n => { const r = Math.round(Math.sqrt(n)); if (r * r !== n) throw new Error('제곱수 아님 ' + n); return r; };
mc('y_sq', ({q}) => { let m;
  if (m = q.match(/정사각형 P, Q의 넓이가 각각 (\d+) cm², (\d+) cm²일 때, 정사각형 R의 넓이는/)) return {val: Q(+m[1] + +m[2])};
  if (m = q.match(/두 정사각형의 넓이가 각각 (\d+) cm², (\d+) cm²일 때, AC의 길이는/)) return {val: Q(isq(+m[2] - +m[1]))};
  throw new Error('모르는 모양'); });
mc('y_box', ({q}) => { const m = q.match(/가로, 세로, 높이가 각각 (\d+) cm, (\d+) cm, (\d+) cm인 직육면체의 대각선 EC의 길이는/); return {val: Q(isq(m[1] ** 2 + m[2] ** 2 + m[3] ** 2))}; });
// 초승달: 두 작은 반원 + △ABC − 큰 반원 = △ABC (그림의 직각도 확인)
mc('y_moon', ({q, raw}) => { let m; const ms = Gf.marks(raw);
  if (!ms.some(k => Math.abs(k.deg - 90) < 0.02)) throw new Error('직각 표시 없음');
  if (m = q.match(/AB = (\d+) cm, AC = (\d+) cm일 때, 두 초승달 모양/)) return {val: Q(+m[1] * +m[2], 2)};
  if (m = q.match(/AB, BC를 지름으로 하는 반원의 넓이가 각각 (.+?)π cm², (.+?)π cm²일 때, AC를 지름으로 하는 반원의 넓이는/)) return {same: c => Gf.pieq(c, Q(0), V.sub(V.ev(m[2]), V.ev(m[1])))};
  throw new Error('모르는 모양'); });
const kind = t => { const [a, b, c] = t.slice().sort((x, y) => x - y), d = a * a + b * b - c * c; return d === 0 ? '직각삼각형' : d > 0 ? '예각삼각형' : '둔각삼각형'; };
const tri = c => { const n = V.nums(c); if (n.length !== 3) throw new Error('세 변 아님 ' + c); if (Math.max(...n) * 2 >= n[0] + n[1] + n[2]) throw new Error('삼각형이 안 됨 ' + c); return n; };
mc('y_judge', () => ({pred: c => kind(tri(c)) === '직각삼각형'}));
mc('y_kindmc', ({q}) => { const want = q.match(/(예각|직각|둔각)삼각형/)[0]; return {pred: c => kind(tri(c)) === want}; });
V.report(R_, 'pyth');
