// 중2 경우의 수 재검산: 문제 글만 읽고 모든 경우를 하나하나 늘어놓아 세요 (pb.js).
const V = require('./v.js'), {solveCount} = require('./pb.js'), {Q} = V;
const N = +process.argv[2] || 300;
const R_ = [], mc = (n, f) => R_.push(V.runMC('case', n, f, N)), sr = (n, f) => R_.push(V.runSR('case', n, f, N));
const solve = ({q, raw}) => ({val: Q(solveCount(q.replace(/^\s+/, ''), raw))});
['k_die1', 'k_two', 'k_card', 'k_rule', 'k_coin', 'k_line', 'k_pick', 'k_two1', 'k_card1', 'k_coin1', 'k_line1', 'k_pick1', 'k_num1', 'k_comb', 'k_pay',
  'k_card2', 'k_rule2', 'k_line2', 'k_num2', 'k_color', 'k_xy', 'k_amt', 'k_sel'].forEach(n => mc(n, solve));
['sr_k_card2', 'sr_k_pay', 'sr_k_xy', 'sr_k_rule2', 'sr_k_line2', 'sr_k_pick1', 'sr_k_color', 'sr_k_amt', 'sr_k_sel'].forEach(n => sr(n, solve));
// 가장 큰(작은) 것: 보기마다 직접 세어 비교
mc('k_max', ({q, ch}) => {
  const big = /가장 큰/.test(q), v = ch.map(c => solveCount(c.replace(/^[①-⑤]\s*/, ''), ''));
  if (new Set(v).size !== 5) throw new Error('값이 겹침 ' + v); const best = big ? Math.max(...v) : Math.min(...v); return {idx: v.indexOf(best)};
});
// 옳은 것 고르기: "…경우의 수는 8이다." 꼴은 직접 세고, 법칙 문장은 표로
const RULE = { '두 사건 A, B가 동시에 일어나지 않을 때, A 또는 B가 일어나는 경우의 수는 두 경우의 수의 합이다.': 1, '두 사건 A, B가 동시에 일어나지 않을 때, A 또는 B가 일어나는 경우의 수는 두 경우의 수의 곱이다.': 0 };
function truth(c) {
  if (c in RULE) return !!RULE[c]; let m;
  if ((m = c.match(/^(.+경우의 수)는 (\d+)이다\.$/))) return solveCount(m[1], '') === +m[2];
  if ((m = c.match(/^([\d, ]+)의 숫자 카드 중 (\d)장으로 만들 수 있는 두 자리 자연수는 (\d+)개이다\.$/))) {
    const d = m[1].split(', ').map(Number); return solveCount(d.join(', ') + '의 숫자가 각각 하나씩 적힌 ' + d.length + '장의 카드 중에서 ' + m[2] + '장을 뽑아 만들 수 있는 두 자리 자연수의 개수', '') === +m[3];
  }
  throw new Error('모르는 문장 ' + c);
}
mc('k_tf', ({q}) => { const ng = /옳지 않은/.test(q); return {pred: c => ng ? !truth(c) : truth(c)}; });
V.report(R_, 'case');
