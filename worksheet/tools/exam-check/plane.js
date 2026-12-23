// 중1 평면도형의 성질 재검산
const V = require('./v.js'), Gf = require('./gfig.js'), {Q} = V;
const N = +process.argv[2] || 300;
const R_ = [], mc = (n, f) => R_.push(V.runMC('plane', n, f, N)), sr = (n, f) => R_.push(V.runSR('plane', n, f, N));
// "십이각형" → 12
const D1 = {일: 1, 이: 2, 삼: 3, 사: 4, 오: 5, 육: 6, 칠: 7, 팔: 8, 구: 9};
function kn(s) { let m = s.match(/^(.?)십(.?)$/); if (m) return (m[1] ? D1[m[1]] : 1) * 10 + (m[2] ? D1[m[2]] : 0); if (D1[s]) return D1[s]; throw new Error('수 이름 ' + s); }
const gonN = s => kn(s.replace(/^정/, '').replace(/각형$/, ''));
const diag = n => n * (n - 3) / 2, inSum = n => 180 * (n - 2);
// 다각형 이름 보기에서 n 찾기
const nameIs = (c, n, reg) => (reg ? /^정/.test(c) : !/^정/.test(c)) && gonN(c) === n;
mc('p_diag', ({q}) => { let m;
  if (m = q.match(/^대각선의 개수가 (\d+)개인 다각형이 있다\. 이 다각형의 이름은/)) { const n = [...Array(60).keys()].find(n => n >= 3 && diag(n) === +m[1]); return {pred: c => nameIs(c, n)}; }
  if (m = q.match(/^한 꼭짓점에서 그을 수 있는 대각선의 개수가 (\d+)개인 다각형이 있다\. 이 다각형의 대각선의 개수는/)) return {val: Q(diag(+m[1] + 3))};
  if (m = q.match(/^(.+?각형)의 한 꼭짓점에서 그을 수 있는 대각선의 개수를 a, 이때 생기는 삼각형의 개수를 b라 할 때, (.+?)의 값은/)) { const n = gonN(m[1]); return {val: V.ev(m[2], {a: Q(n - 3), b: Q(n - 2)})}; }
  if (m = q.match(/^(.+?각형)의 대각선의 개수는/)) return {val: Q(diag(gonN(m[1])))};
  throw new Error('모르는 모양'); });
mc('p_sum', ({q}) => { let m;
  if (m = q.match(/^한 내각의 크기와 한 외각의 크기의 비가 (\d+) : (\d+)인 정다각형/)) { const ex = 180 * +m[2] / (+m[1] + +m[2]); return {pred: c => nameIs(c, 360 / ex, 1)}; }
  if (m = q.match(/^한 외각의 크기가 (\d+)°인 정다각형/)) return {pred: c => nameIs(c, 360 / +m[1], 1)};
  if (m = q.match(/^한 내각의 크기가 (\d+)°인 정다각형/)) return {pred: c => nameIs(c, 360 / (180 - +m[1]), 1)};
  if (m = q.match(/^내각의 크기의 합이 (\d+)°인 다각형/)) return {pred: c => nameIs(c, +m[1] / 180 + 2)};
  if (m = q.match(/^(정.+?각형)의 한 (외각|내각)의 크기는/)) { const n = gonN(m[1]); return {val: m[2] === '외각' ? Q(360, n) : Q(inSum(n), n)}; }
  if (m = q.match(/^(.+?각형)의 (내각|외각)의 크기의 합은/)) return {val: Q(m[2] === '내각' ? inSum(gonN(m[1])) : 360)};
  throw new Error('모르는 모양'); });
// 그림 문제: 각을 직접 재요
const fig = ({q, raw}) => ({val: Gf.QI(Gf.solveFig(q, raw))});
['p_tri', 'p_ext', 'p_poly', 'p_extpoly', 'p_dart', 'p_bis'].forEach(n => mc(n, fig));
['sr_p_dart', 'sr_p_bis'].forEach(n => sr(n, fig));
const star = ({q, raw}) => { if (/∠a \+ ∠b/.test(q)) { const ms = Gf.marks(raw); return {val: Gf.QI(Math.round(ms.filter(m => /^[a-e]$/.test(m.l)).reduce((s, m) => s + m.deg, 0) * 1000) / 1000)}; } return fig({q, raw}); };
mc('p_star', star); sr('sr_p_star', star);
// 원과 부채꼴: 호의 길이·넓이는 중심각에 정비례 (그림의 글자를 읽어요)
mc('p_arc', ({raw}) => { const ms = Gf.marks(raw); Gf.checkNums(ms); const svg = V.svgs(raw)[0];
  const lab = k => svg.match(new RegExp('data-k="' + k + '"[^>]*>(.*?)</text>'))[1].replace(/<[^>]+>/g, '').replace(/\s*cm²?$/, '');
  const pts = {}; for (const m of svg.matchAll(/<text class="gn" data-p="([^"]+)"[^>]*>([A-Z])<\/text>/g)) pts[m[2]] = m[1].split(',').map(Number);
  const at = k => ms.find(m => Math.hypot(m.p[0][0] - pts[k[0]][0], m.p[0][1] - pts[k[0]][1]) < 1e-3 || Math.hypot(m.p[2][0] - pts[k[0]][0], m.p[2][1] - pts[k[0]][1]) < 1e-3);
  const aAB = at('AB'), aCD = at('CD'), LAB = lab('AB'), LCD = lab('CD');
  const deg = m => m.l === 'x°' ? null : +m.l.match(/\d+/)[0];
  if (LCD === 'x') return {val: Q(+LAB * deg(aCD), deg(aAB))};
  if (aCD.l === 'x°') return {val: Q(deg(aAB) * +LCD, +LAB)};
  throw new Error('x 없음'); });
// 부채꼴 (π 계수로 비교)
mc('p_sector', ({q}) => { let m;
  if (m = q.match(/반지름의 길이가 (\d+) cm이고 중심각의 크기가 (\d+)°인 부채꼴의 (호의 길이|넓이|둘레의 길이)는/)) { const r = +m[1], t = +m[2];
    const arc = Q(2 * r * t, 360); if (m[3] === '호의 길이') return {same: c => Gf.pieq(c, Q(0), arc)}; if (m[3] === '넓이') return {same: c => Gf.pieq(c, Q(0), Q(r * r * t, 360))}; return {same: c => Gf.pieq(c, Q(2 * r), arc)}; }
  if (m = q.match(/반지름의 길이가 (\d+) cm, 호의 길이가 (.*?)π cm인 부채꼴의 (넓이|중심각의 크기)는/)) { const r = +m[1], L = m[2] ? V.ev(m[2]) : Q(1);
    if (m[3] === '넓이') return {same: c => Gf.pieq(c, Q(0), V.mul(Q(r, 2), L))}; return {val: V.div(V.mul(Q(360), L), Q(2 * r))}; }
  throw new Error('모르는 모양'); });
// 색칠한 부분
mc('p_shade', ({q, raw}) => { let m; const P = (a, b) => ({same: c => Gf.pieq(c, a, b)});
  if (m = q.match(/지름의 길이가 (\d+) cm인 반원 안에 지름의 길이가 (\d+) cm인 반원 두 개.*?(넓이|둘레의 길이)는/)) { const R = +m[1] / 2, r = +m[2] / 2; if (2 * r !== R) throw new Error('작은 반원 크기');
    return m[3] === '넓이' ? P(Q(0), Q(R * R - 2 * r * r, 2)) : P(Q(0), Q(R + 2 * r)); }
  if (m = q.match(/한 변의 길이가 (\d+) cm인 정사각형에서 한 꼭짓점을 중심으로 하는 사분원을 그렸을 때, 색칠한 부분의 (넓이|둘레의 길이)는/)) { const a = +m[1];
    return m[2] === '넓이' ? P(Q(a * a), Q(-a * a, 4)) : P(Q(2 * a), Q(a, 2)); }
  if (m = q.match(/한 변의 길이가 (\d+) cm인 정사각형에서 마주 보는 두 꼭짓점을 중심으로 하는 사분원을 각각 그렸을 때, 색칠한 부분의 (넓이|둘레의 길이)는/)) { const a = +m[1];
    return m[2] === '넓이' ? P(Q(-a * a), Q(a * a, 2)) : P(Q(0), Q(a)); }
  if (/^그림에서 색칠한 부분의 넓이는/.test(q)) { // 부채꼴 띠: 그림의 반지름 글자와 중심각
    const svg = V.svgs(raw)[0], ms = Gf.marks(raw), t = +ms[0].l.match(/\d+/)[0];
    const sides = [...svg.matchAll(/<text class="gsl" data-p="([^"]+)"[^>]*>(\d+) cm<\/text>/g)].map(s => ({p: s[1].split(' ').map(u => u.split(',').map(Number)), v: +s[2]}));
    const atO = sides.find(s => s.p.some(p => Math.hypot(...p) < 1e-6)), other = sides.find(s => s !== atO), r1 = atO.v, r2 = r1 + other.v;
    return P(Q(0), Q((r2 * r2 - r1 * r1) * t, 360)); }
  throw new Error('모르는 모양'); });
const TRUTH = {'다각형의 외각의 크기의 합은 항상 360°이다.': 1, '모든 변의 길이가 같은 다각형은 정다각형이다.': 0, '한 원에서 현의 길이는 중심각의 크기에 정비례한다.': 0, '한 원에서 호의 길이는 중심각의 크기에 정비례한다.': 1,
  '한 원에서 가장 긴 현은 지름이다.': 1, '반원은 활꼴이면서 부채꼴이다.': 1, '삼각형의 한 외각의 크기는 그와 이웃한 내각의 크기와 같다.': 0};
function truth(c) { let m;
  if (c in TRUTH) return !!TRUTH[c];
  if (m = c.match(/^(.+?각형)의 대각선의 개수는 (\d+)개이다\.$/)) return diag(gonN(m[1])) === +m[2];
  if (m = c.match(/^(정.+?각형)의 한 (내각|외각)의 크기는 (\d+)°이다\.$/)) { const n = gonN(m[1]); return (m[2] === '외각' ? 360 / n : inSum(n) / n) === +m[3]; }
  throw new Error('모르는 문장 ' + c); }
mc('p_tf', ({q}) => { const ng = /옳지 않은/.test(q); return {pred: c => ng ? !truth(c) : truth(c)}; });
V.report(R_, 'plane');
