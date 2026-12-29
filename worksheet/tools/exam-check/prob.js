// 중2 확률 재검산: 문제 글만 읽고 표본(일어날 수 있는 모든 경우)을 하나하나 늘어놓아 확률을 구해요 (pb.js).
const V = require('./v.js'), {solveProb, solveCount} = require('./pb.js'), {Q} = V;
const N = +process.argv[2] || 300;
const R_ = [], mc = (n, f) => R_.push(V.runMC('prob', n, f, N)), sr = (n, f) => R_.push(V.runSR('prob', n, f, N));
const solve = ({q, raw}) => ({val: solveProb(q.replace(/^\s+/, ''), raw)});
['p_die1', 'p_two', 'p_coin', 'p_bag', 'p_card', 'p_comp', 'p_ind', 'p_two1', 'p_coin1', 'p_bag1', 'p_card1', 'p_line', 'p_rep', 'p_num', 'p_draw',
  'p_line1', 'p_comp1', 'p_ind1', 'p_ind2', 'p_draw2', 'p_num2', 'p_eq', 'p_card2'].forEach(n => mc(n, solve));
['sr_p_two1', 'sr_p_rep', 'sr_p_coin1', 'sr_p_line1', 'sr_p_comp1', 'sr_p_ind2', 'sr_p_draw2', 'sr_p_eq', 'sr_p_num2'].forEach(n => sr(n, solve));
// 옳은 것 고르기: 주사위·동전 문장은 직접 세고, 성질 문장은 표로
const RULE = { '어떤 사건이 일어날 확률을 p라 하면 0 ≤ p ≤ 1이다.': 1, '어떤 사건이 일어날 확률은 1보다 클 수도 있다.': 0, '반드시 일어나는 사건의 확률은 1이다.': 1,
  '절대로 일어나지 않는 사건의 확률은 1이다.': 0, '사건 A가 일어날 확률이 p이면 사건 A가 일어나지 않을 확률은 1 − p이다.': 1, '사건 A가 일어날 확률이 p이면 사건 A가 일어나지 않을 확률은 p − 1이다.': 0,
  '두 사건 A, B가 서로 영향을 끼치지 않을 때, A와 B가 동시에 일어날 확률은 두 확률의 곱이다.': 1, '두 사건 A, B가 서로 영향을 끼치지 않을 때, A와 B가 동시에 일어날 확률은 두 확률의 합이다.': 0 };
function truth(c) {
  if (c in RULE) return !!RULE[c]; let m;
  if ((m = c.match(/^주사위 한 개를 던질 때, (\d+)의 눈이 나올 확률은 (0|\{\d+\|\d+\})이다\.$/))) { const v = +m[1], n = v >= 1 && v <= 6 ? 1 : 0; return V.eq(Q(n, 6), V.val(m[2])); }
  if ((m = c.match(/^(주사위 한 개를 던질 때, .+?(이|가) 나올 확률)은 (\{\d+\|\d+\})이다\.$/))) return V.eq(solveProb(m[1], ''), V.val(m[3]));
  if ((m = c.match(/^서로 다른 동전 (\d+)개를 동시에 던질 때, 앞면과 뒷면이 하나씩 나올 확률은 (\{\d+\|\d+\})이다\.$/)) && m[1] === '2') return V.eq(solveProb('서로 다른 동전 2개를 동시에 던질 때, 앞면이 1개 나올 확률', ''), V.val(m[2]));
  throw new Error('모르는 문장 ' + c);
}
mc('p_tf', ({q}) => { const ng = /옳지 않은/.test(q); return {pred: c => ng ? !truth(c) : truth(c)}; });
V.report(R_, 'prob');
