// 중3 산포도와 상자그림 재검산: 자료 상자·편차 표·도수 표·상자그림을 직접 읽어 편차·분산·표준편차·사분위수를 따로 구해요.
const V = require('./v.js'), H = require('./s3.js'), { same } = H;
const N = +process.argv[2] || 300;
const R_ = [], mc = (n, f) => R_.push(V.runMC('disp', n, f, N)), sr = (n, f) => R_.push(V.runSR('disp', n, f, N));
const near = (a, b) => Math.abs(a - b) < 1e-9;
// 편차 표: 학생 이름 줄과 편차 줄 (x는 편차의 합이 0이 되게)
function devs(raw) {
  const t = H.table(raw); if (!/^편차/.test(t[1][0])) throw new Error('편차 표 아님');
  const names = t[0].slice(1), d = t[1].slice(1).map(s => s === 'x' ? null : +s);
  const xi = d.indexOf(null); if (xi >= 0) d[xi] = -d.reduce((s, v) => s + (v || 0), 0);
  if (d.some(v => !Number.isFinite(v))) throw new Error('편차 읽기');
  return { names, d, xi };
}
function solve({ q, raw }) {
  let m;
  const head = q.split('\n').join(' ');
  if (/편차를 나타낸 것이다/.test(head) && !/평균과 표준편차/.test(head)) {
    const { names, d, xi } = devs(raw);
    if (/x의 값/.test(head)) { if (xi < 0) throw new Error('x 없음'); return { val: V.Q(d[xi]) }; }
    if ((m = head.match(/평균이 (\d+)\D+일 때, 학생 ([A-F])의/))) { const i = names.indexOf(m[2]); return { val: V.Q(+m[1] + d[i]) }; }
    if (/표준편차/.test(head)) return same(Math.sqrt(d.reduce((s, v) => s + v * v, 0) / d.length));
    throw new Error('편차 표: 묻는 것을 모름');
  }
  if ((m = head.match(/(\d)개의 변량 ([\d, ]+), x, y의 평균이 (\d+)이고 분산이 (\d+)일 때, (x² \+ y²|xy)의 값/))) {
    const n = +m[1], a = m[2].split(',').map(Number), M = +m[3], Vv = +m[4];
    const sols = new Set();
    for (let x = -50; x <= 80; x++) for (let y = x; y <= 80; y++) { const all = a.concat([x, y]); if (all.length === n && near(H.mean(all), M) && near(H.vari(all), Vv)) sols.add(m[5] === 'xy' ? x * y : x * x + y * y); }
    if (sols.size !== 1) throw new Error('x, y 답이 하나가 아님 ' + [...sols]);
    return { val: V.Q([...sols][0]) };
  }
  if ((m = head.match(/(네|다섯) 개의 변량 ([a-e, ]+)의 평균이 (\d+)이고 표준편차가 (\d+)일 때, 변량 (.+?)의 (평균|분산|표준편차)/))) {
    const vs = m[2].split(', '), M = +m[3], s = +m[4], tr = m[5].split(', ');
    if (tr.length !== vs.length) throw new Error('변량 수');
    const t = tr[0].replace(/−/g, '-').match(/^(-?\d*)a ([+-]) (\d+)$/); if (!t) throw new Error('변환 모양 ' + tr[0]);
    const a = t[1] === '' ? 1 : t[1] === '-' ? -1 : +t[1], b = (t[2] === '-' ? -1 : 1) * +t[3];
    tr.forEach((x, i) => { if (x.replace(/−/g, '-') !== (t[1] + vs[i] + ' ' + t[2] + ' ' + t[3])) throw new Error('변환이 다름'); });
    // 실제로 평균 M·표준편차 s인 자료를 하나 만들어 바꿔 보고 계산
    const base = vs.length === 4 ? [M - s, M - s, M + s, M + s] : null;
    const ex = base || [M - s, M - s, M + s, M + s, M]; // 다섯 개면 분산이 달라지므로 아래에서 다시 확인
    let dat = ex; if (!base) { const k = Math.sqrt(5 / 4) * s; dat = [M - k, M - k, M + k, M + k, M]; }
    if (!near(H.mean(dat), M) || Math.abs(Math.sqrt(H.vari(dat)) - s) > 1e-9) throw new Error('예시 자료');
    const nd = dat.map(x => a * x + b), r = m[6] === '평균' ? H.mean(nd) : m[6] === '분산' ? H.vari(nd) : Math.sqrt(H.vari(nd));
    return same(r);
  }
  if (/평균과 표준편차를 나타낸 것이다/.test(head)) {
    const t = H.table(raw), cls = t[0].slice(1), sd = t[2].slice(1).map(Number);
    if (!/^표준편차/.test(t[2][0])) throw new Error('표준편차 줄');
    const goal = /고르지 않은/.test(head) ? Math.max(...sd) : Math.min(...sd);
    if (sd.filter(v => v === goal).length !== 1) throw new Error('같은 표준편차');
    return { pred: c => c === cls[sd.indexOf(goal)] };
  }
  if (/상자그림/.test(head)) {
    const B = H.boxes(raw);
    if (/옳은 것은\?|옳지 않은 것은\?/.test(head)) {
      if (B.length !== 2) throw new Error('두 반 아님'); const by = {}; B.forEach(b => by[b.name] = b);
      const iq = b => b.q3 - b.q1, rg = b => b.max - b.min;
      const truth = c => {
        let k;
        if ((k = c.match(/^(\d)반의 (중앙값|사분위수 범위|범위)(이|가) (\d)반의 \2보다 크다\.$/))) { const f = { 중앙값: b => b.q2, '사분위수 범위': iq, 범위: rg }[k[2]]; return f(by[k[1] + '반']) > f(by[k[4] + '반']); }
        if ((k = c.match(/^(\d)반의 사분위수 범위는 ([\d.]+)점이다\.$/))) return near(iq(by[k[1] + '반']), +k[2]);
        if ((k = c.match(/^(\d)반에서 ([\d.]+)점 (이상|이하)인 학생은 \1반 전체의 약 (\d+)%이다\.$/))) {
          const b = by[k[1] + '반'], v = +k[2], p = +k[4];
          const pts = k[3] === '이상' ? [[b.min, 100], [b.q1, 75], [b.q2, 50], [b.q3, 25]] : [[b.q1, 25], [b.q2, 50], [b.q3, 75], [b.max, 100]];
          const hit = pts.find(x => near(x[0], v)); return !!hit && hit[1] === p;
        }
        if ((k = c.match(/^(\d)반의 최고 점수는 ([\d.]+)점이다\.$/))) return near(by[k[1] + '반'].max, +k[2]);
        throw new Error('모르는 문장 ' + c);
      };
      const ng = /옳지 않은/.test(head); return { pred: c => ng ? !truth(c) : truth(c) };
    }
    if (B.length !== 1) throw new Error('상자 수'); const b = B[0];
    if (/높은 쪽에서 25%/.test(head)) return same(b.q3);
    if ((m = head.match(/학생 (\d+)명의.*제1사분위수 이상 제3사분위수 이하인 학생은 약 몇 명/))) return same(+m[1] / 2);
    return ask(head, b);
  }
  if (/학생 수\(명\)/.test(raw)) { // 값·도수 표
    const t = H.table(raw), vs = t[0].slice(1).map(Number), fs = t[1].slice(1).map(Number), a = [];
    vs.forEach((v, i) => { for (let k = 0; k < fs[i]; k++) a.push(v); });
    if ((m = head.match(/학생 (\d+)명/)) && +m[1] !== a.length) throw new Error('학생 수가 표와 다름');
    if (/분산/.test(head)) return same(H.vari(a)); throw new Error('도수 표: 묻는 것');
  }
  const a = H.data(raw);
  if ((m = head.match(/(\d+)명의/)) && +m[1] !== a.length) throw new Error('자료 수가 글과 다름');
  if ((m = head.match(/평균이 (\d+)\D+일 때, 변량 (\d+)의 편차/))) { if (!near(H.mean(a), +m[1])) throw new Error('평균이 틀림'); if (!a.includes(+m[2])) throw new Error('변량 없음'); return { val: V.Q(+m[2] - +m[1]) }; }
  if (/분산은\?|분산을 구하/.test(head)) return same(H.vari(a));
  if (/표준편차는\?|표준편차를 구하/.test(head)) return same(Math.sqrt(H.vari(a)));
  return ask(head, H.quart(a));
}
function ask(head, b) {
  if (/제1사분위수(는|을)/.test(head)) return same(b.q1);
  if (/제3사분위수(는|을)/.test(head)) return same(b.q3);
  if (/사분위수 범위(는|를)/.test(head)) return same(b.q3 - b.q1);
  if (/중앙값(은|을)/.test(head)) return same(b.q2);
  if (/범위(는|를)/.test(head)) return same(b.max - b.min);
  throw new Error('묻는 것을 모름: ' + head.slice(-40));
}
['s_dev', 's_var', 's_quart', 's_boxr', 's_cmp', 's_dev1', 's_dev2', 's_var1', 's_devv', 's_ftbl', 's_quart1', 's_boxr1', 'b2_tf', 's_var2', 's_devv1', 's_xy', 'd_lin'].forEach(n => mc(n, solve));
['sr_s_dev2', 'sr_s_var1', 'sr_s_devv1', 'sr_s_ftbl', 'sr_s_quart1', 'sr_s_xy'].forEach(n => sr(n, solve));
// 옳은 것·옳지 않은 것: 문장마다 참·거짓 (교과서의 뜻으로 따로 정함)
const TRUTH = {
  '편차는 변량에서 평균을 뺀 값이다.': 1, '편차는 평균에서 변량을 뺀 값이다.': 0, '편차의 총합은 항상 0이다.': 1, '편차의 총합은 변량의 개수와 같다.': 0,
  '분산은 편차의 제곱의 평균이다.': 1, '분산은 편차의 평균이다.': 0, '표준편차는 분산의 음이 아닌 제곱근이다.': 1, '표준편차는 분산을 2로 나눈 값이다.': 0,
  '표준편차가 작을수록 변량들이 평균 가까이에 모여 있다.': 1, '표준편차가 클수록 자료가 고르게 분포되어 있다.': 0,
  '모든 변량에 같은 수를 더해도 분산은 변하지 않는다.': 1, '평균이 큰 자료일수록 표준편차도 크다.': 0,
  '사분위수 범위는 제3사분위수에서 제1사분위수를 뺀 값이다.': 1, '사분위수 범위는 최댓값에서 최솟값을 뺀 값이다.': 0,
  '상자그림에서 상자 안에는 전체 자료의 약 50%가 들어 있다.': 1, '상자그림에서 상자의 길이가 길수록 중앙값이 크다.': 0,
  '제2사분위수는 중앙값과 같다.': 1, '제1사분위수는 최솟값과 중앙값의 평균이다.': 0 };
const truth = c => { if (!(c in TRUTH)) throw new Error('모르는 문장 ' + c); return !!TRUTH[c]; };
mc('d_tf', ({ q }) => { const ng = /옳지 않은/.test(q); return { pred: c => ng ? !truth(c) : truth(c) }; });
V.report(R_, 'disp');
