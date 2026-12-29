// 중1 대푯값 재검산: 문제의 자료 상자·표만 읽고 평균·중앙값·최빈값과 x를 따로 구해요.
const V = require('./v.js'), H = require('./sth.js'), {Q, add, sub, mul, div, eq} = V, {R, sum, num} = H;
const N = +process.argv[2] || 300;
const R_ = [], mc = (n, f) => R_.push(V.runMC('rep', n, f, N)), sr = (n, f) => R_.push(V.runSR('rep', n, f, N));
const mean = a => div(sum(a), [a.length, 1]);
// 점수별 학생 수 표 → 자료
function vtable(raw) {
  const m = raw.match(/<table class="ttbl">([\s\S]*?)<\/table>/); if (!m) throw new Error('표 없음');
  const rows = [...m[1].matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map(r => [...r[1].matchAll(/<td>([^<]*)<\/td>/g)].map(x => +x[1]));
  const out = []; rows[0].forEach((v, i) => { for (let k = 0; k < rows[1][i]; k++) out.push(Q(v)); }); return out;
}
// 조건에 맞는 x를 0~500에서 모두 찾아 하나뿐인지 확인
function only(f) { const s = []; for (let x = 0; x <= 500; x++) if (f(Q(x))) s.push(x); if (s.length !== 1) throw new Error('x가 하나로 정해지지 않음: ' + s.slice(0, 5)); return Q(s[0]); }
function solve({q, raw}) {
  const h = H.head(raw); let m;
  if (/추가하였더니 중앙값이 ([\d.]+)/.test(h)) { const M = R(h.match(/중앙값이 ([\d.]+)/)[1]), a = H.data(raw).map(R); return {val: only(x => eq(H.median(a.concat([x])), M))}; }
  if (/크기순으로 나열한 것이다/.test(h) && (m = h.match(/중앙값이 ([\d.]+)/))) {
    const M = R(m[1]), d = H.data(raw);
    return {val: only(x => { const a = d.map(s => s === 'x' ? x : R(s)); for (let i = 1; i < a.length; i++) if (num(a[i]) < num(a[i - 1])) return false; return eq(H.median(a), M); })};
  }
  if ((m = h.match(/평균이 ([\d.]+)\D+일 때, x의 값/))) { const M = R(m[1]), d = H.data(raw); return {val: only(x => eq(mean(d.map(s => s === 'x' ? x : R(s))), M))}; }
  if ((m = h.match(/학생 (\d+)명의 (.+)의 평균이 (\d+)\D+(이었|였)다\. 여기에 학생 한 명이 더 들어와 (\d+)명의 평균이 (\d+)/))) {
    const n = +m[1], n2 = +m[5]; if (n2 !== n + 1) throw new Error('인원'); return {val: Q(+m[6] * n2 - +m[3] * n)};
  }
  if ((m = h.match(/남학생 (\d+)명의 .+?평균은 (\d+)\D+이고, 여학생 (\d+)명의 .+?평균은 (\d+)/))) return {val: Q(+m[1] * +m[2] + +m[3] * +m[4], +m[1] + +m[3])};
  const a = /<table class="ttbl">/.test(raw) ? vtable(raw) : H.data(raw).map(R);
  if (/a \+ b \+ c의 값/.test(h)) { const mo = H.modes(a); if (mo.length !== 1) throw new Error('최빈값 여러 개'); return {val: add(add(mean(a), H.median(a)), mo[0])}; }
  if (/대푯값으로 가장 알맞은 것/.test(h)) {
    const mn = mean(a), md = H.median(a), s = a.map(num).sort((x, y) => x - y);
    if (!h.includes('평균은 ' + V.todot(mn).replace(/\[|\]/g, '')) || !h.includes('중앙값은 ' + V.todot(md))) throw new Error('글의 평균·중앙값이 틀림');
    if (!(s[s.length - 1] > 3 * s[s.length - 2])) throw new Error('극단값 없음'); if (new Set(s).size !== s.length) throw new Error('최빈값 있음');
    return {pred: c => c === '중앙값'};
  }
  if (/평균은\?$|평균을 구하/.test(h)) return {val: mean(a)};
  if (/중앙값은\?$|중앙값을 구하/.test(h)) return {val: H.median(a)};
  if (/최빈값은\?$|최빈값을 구하/.test(h)) { const mo = H.modes(a); if (mo.length !== 1) throw new Error('최빈값 여러 개'); return {val: mo[0]}; }
  throw new Error('묻는 것을 모름');
}
['m_mean', 'm_med', 'm_mode', 'm_unk', 'm_med1', 'm_tbl', 'm_fit', 'm_medx', 'm_add', 'm_three', 'm_two', 'm_addmed'].forEach(n => mc(n, solve));
['sr_m_unk', 'sr_m_medx', 'sr_m_add', 'sr_m_three', 'sr_m_two', 'sr_m_addmed'].forEach(n => sr(n, solve));
// 옳은 것·옳지 않은 것: 문장마다 참·거짓 (교과서의 뜻으로 따로 정함)
const TRUTH = {
  '평균은 변량의 총합을 변량의 개수로 나눈 값이다.': 1, '평균은 항상 자료에 있는 값 중 하나이다.': 0,
  '변량의 개수가 짝수이면 중앙값은 한가운데 있는 두 값의 평균이다.': 1, '중앙값은 자료를 주어진 순서대로 늘어놓았을 때 한가운데 있는 값이다.': 0,
  '최빈값은 자료에 따라 두 개 이상일 수도 있다.': 1, '최빈값은 항상 하나뿐이다.': 0,
  '자료에 매우 크거나 매우 작은 값이 있으면 평균보다 중앙값이 대푯값으로 더 적절하다.': 1, '자료에 매우 큰 값이 있어도 평균은 그 값의 영향을 받지 않는다.': 0,
  '선호하는 운동 종목처럼 수로 나타낼 수 없는 자료의 대푯값으로는 최빈값이 적절하다.': 1, '좋아하는 과일처럼 수로 나타낼 수 없는 자료의 대푯값으로는 평균이 적절하다.': 0,
  '대푯값에는 평균, 중앙값, 최빈값 등이 있다.': 1, '평균, 중앙값, 최빈값은 항상 서로 같다.': 0 };
const truth = c => { if (!(c in TRUTH)) throw new Error('모르는 문장 ' + c); return !!TRUTH[c]; };
mc('m_tf', ({q}) => { const ng = /옳지 않은/.test(q); return {pred: c => ng ? !truth(c) : truth(c)}; });
V.report(R_, 'rep');
