// 중1 정수와 유리수 재검산
const V = require('./v.js'), {Q, add, sub, mul, div, eq, cmp} = V;
const N = +process.argv[2] || 300;
const R_ = [], mc = (n, f) => R_.push(V.runMC('intq', n, f, N)), sr = (n, f) => R_.push(V.runSR('intq', n, f, N));
const neg = q => /옳지 않은|아닌 것/.test(q);
const J = '[을를이가와과은는]';
const abs = a => [Math.abs(a[0]), a[1]];
// 절댓값 기호 |…|와 분수 {a|b}를 함께 읽는 계산기
function E(s, vars) {
  s = s.replace(/\{([^{}|]+)\|([^{}|]+)\}/g, '(($1)/($2))');
  s = s.replace(/\|([^|]+)\|/g, (m, x) => { const v = E(x, vars); return '(' + Math.abs(v[0]) + '/' + v[1] + ')'; });
  return V.ev(s.replace(/÷/g, '/'), vars);
}
const isInt = a => a[1] === 1;
function bogi(q, truth) { const lines = q.split('\n').filter(l => /^[ㄱㄴㄷㄹ]\. /.test(l)); const right = lines.filter(l => truth(l.slice(3))).map(l => l[0]).join(', '); return {pred: c => c === right}; }
function tf(q, truth) { if (/보기/.test(q)) return bogi(q, truth); const ng = neg(q); return {pred: c => ng ? !truth(c) : truth(c)}; }
mc('i_class', ({q}) => { const xs = q.split('\n')[1].split(', ').map(t => E(t)); const k = q.match(/다음 수 중 (.+?)의 개수는/)[1];
  const f = {'음의 정수': x => isInt(x) && x[0] < 0, '자연수': x => isInt(x) && x[0] > 0, '정수가 아닌 유리수': x => !isInt(x), '정수': isInt}[k]; return {val: Q(xs.filter(f).length)}; });
function intTruth(s) {
  let m;
  if (m = s.match(/^(.+?)[은는] 양수도 음수도 아니다\.$/)) return E(m[1])[0] === 0;
  if (m = s.match(/^(.+?)[은는] 유리수가 아니다\.$/)) { E(m[1]); return false; }
  if (m = s.match(/^음의 정수 중 가장 큰 수는 (.+)이다\.$/)) return eq(E(m[1]), Q(-1));
  if (m = s.match(/^절댓값이 가장 작은 정수는 (.+)이다\.$/)) return E(m[1])[0] === 0;
  if (m = s.match(/^절댓값이 같은 수는 항상 (\d+)개이다\.$/)) return false; // 0은 하나뿐
  if (m = s.match(/^정수 중 가장 작은 수는 (.+)이다\.$/)) return false;
  const fixed = {'두 수의 곱이 음수이면 두 수의 합도 항상 음수이다.': false, '모든 유리수는 정수이다.': false, '모든 정수는 유리수이다.': true, '서로 다른 두 유리수 사이에는 무수히 많은 유리수가 있다.': true,
    '서로 다른 두 정수 사이에는 항상 정수가 있다.': false, '수직선에서 오른쪽에 있는 수가 왼쪽에 있는 수보다 크다.': true, '수직선에서 원점으로부터 멀리 떨어질수록 큰 수이다.': false,
    '양수에 양수를 곱하면 항상 양수이다.': true, '음수는 절댓값이 클수록 작다.': true, '음수는 절댓값이 클수록 크다.': false, '정수는 양의 정수와 음의 정수로 이루어져 있다.': false};
  if (s in fixed) return fixed[s];
  throw new Error('모르는 문장: ' + s);
}
mc('i_tf', ({q}) => tf(q, intTruth));
mc('i_abs', ({q}) => { const m = q.match(/^절댓값이 (.+?) (미만|이하)인 (정수|자연수)의 개수는/); const L = E(m[1]); let c = 0;
  for (let x = -60; x <= 60; x++) { const a = Q(Math.abs(x)); const d = cmp(a, L); if ((m[2] === '미만' ? d < 0 : d <= 0) && (m[3] === '정수' || x > 0)) c++; } return {val: Q(c)}; });
const pickIdx = (vals, best) => { const t = vals.reduce((a, b) => best(cmp(a, b)) ? a : b); const h = vals.map((x, i) => eq(x, t) ? i : -1).filter(i => i >= 0); return h.length === 1 ? {idx: h[0]} : {pred: () => false}; };
mc('i_absmax', ({q, ch}) => { const m = q.match(/^다음 수 중 (절댓값이 )?가장 (작은|큰) 수는/); const vals = ch.map(c => m[1] ? abs(E(c)) : E(c)); return pickIdx(vals, d => m[2] === '작은' ? d < 0 : d > 0); });
const OPS = {'<': d => d < 0, '>': d => d > 0, '≤': d => d <= 0, '≥': d => d >= 0};
mc('i_cmp', ({q}) => tf(q, c => { const m = c.match(/^(.+?) (<|>|≤|≥) (.+)$/); return OPS[m[2]](cmp(E(m[1]), E(m[3]))); }));
mc('i_ineq', ({q}) => { const s = q.split('\n')[1];
  const m = s.match(/^x는 (.+?)(?: (초과|이상)이고|보다 (크고|크거나 같고|작지 않고)) (.+?)(?: (미만|이하)이다|보다 (작다|작거나 같다|크지 않다))$/); if (!m) throw new Error('문장 ' + s);
  const o1 = (m[2] === '초과' || m[3] === '크고') ? '<' : '≤', o2 = (m[5] === '미만' || m[6] === '작다') ? '<' : '≤'; return {pred: c => c === m[1] + ' ' + o1 + ' x ' + o2 + ' ' + m[4]}; });
function calcExpr(e) {
  const m = e.match(/^\((.+?)\) \+ \(\1\)² \+ \(\1\)³ \+ … \+ \(\1\)([⁰¹²³⁴⁵⁶⁷⁸⁹]+)$/);
  if (m) { const b = E(m[1]), n = +[...m[2]].map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)).join(''); let s = Q(0), p = Q(1); for (let i = 1; i <= n; i++) { p = mul(p, b); s = add(s, p); } return s; }
  return E(e);
}
const calcQ = ({q}) => ({val: calcExpr(q.match(new RegExp('^(.+?)' + J + ' 계산하면'))[1])});
['i_addsub', 'i_muldiv', 'i_pow', 'i_mixed', 'i_dist'].forEach(n => mc(n, calcQ));
mc('i_recip', ({q}) => { const m = q.match(/^(.+?)의 역수를 A, (.+?)의 역수를 B라 할 때, A (\+|−|×|÷) B의 값은/); const A = div(Q(1), E(m[1])), B = div(Q(1), E(m[2]));
  return {val: {'+': add, '−': sub, '×': mul, '÷': div}[m[3]](A, B)}; });
mc('i_order', ({q, ch}) => { const m = q.match(/^다음 수를 (작은|큰) 수부터 차례로 나열할 때, (\d+)번째/); const vals = ch.map(c => E(c)); const ord = vals.map((v, i) => i).sort((a, b) => cmp(vals[a], vals[b]) * (m[1] === '작은' ? 1 : -1)); return {idx: ord[+m[2] - 1]}; });
const between = (a, b) => { const lo = cmp(a, b) < 0 ? a : b, hi = cmp(a, b) < 0 ? b : a; const o = []; for (let x = -200; x <= 200; x++) if (cmp(Q(x), lo) > 0 && cmp(Q(x), hi) < 0) o.push(x); return o; };
mc('i_btw', ({q}) => { const m = q.match(new RegExp('^두 유리수 (.+?)' + J + ' (.+?) 사이에 있는 (정수의 개수|모든 정수의 합)[은는]')); const xs = between(E(m[1]), E(m[2])); return {val: Q(m[3] === '정수의 개수' ? xs.length : xs.reduce((a, b) => a + b, 0))}; });
mc('i_mid', ({q}) => { const m = q.match(new RegExp('^수직선 위에서 (.+?)' + J + ' (.+?)' + J + ' 나타내는 두 점(으로부터 같은 거리에 있는 점이 나타내는 수| 사이의 거리)는')); const a = E(m[1]), b = E(m[2]);
  return {val: /같은 거리/.test(m[3]) ? div(add(a, b), Q(2)) : abs(sub(a, b))}; });
mc('i_laws', ({q}) => { const L = q.split('\n');
  if (/분배법칙을 이용하여/.test(q)) { const v = E(L[1].replace(/^= /, '')); const v2 = E(L[2].replace(/^= /, '')); if (!eq(v, v2)) throw new Error('식 바꾸기 틀림'); return {pred: c => c === '결과 ' + (v[0] < 0 ? '−' + -v[0] : v[0]) + ', 분배법칙'}; }
  const ga = L.find(l => /← ㄱ/.test(l)), na = L.find(l => /← ㄴ/.test(l)); const op = /×/.test(ga) ? '곱셈' : '덧셈';
  const tok = s => s.replace(/^= /, '').replace(/ ← .$/, '').replace(/[{}]/g, ''); const lawG = tok(ga) !== tok(L[1]) && !/\{/.test(ga) ? '교환' : '결합', lawN = /\{/.test(na) && tok(na) === tok(ga) ? '결합' : '교환';
  return {pred: c => c === 'ㄱ: ' + op + '의 ' + lawG + '법칙, ㄴ: ' + op + '의 ' + lawN + '법칙'}; });
mc('i_absCond', ({q}) => { const m = q.match(/\|a\| = (\d+), \|b\| = (\d+)(?:이고 a (<|>) b)?일 때, a (\+|−) b의 값 중 가장 (작은|큰) 값은/); const vs = [];
  for (const sa of [1, -1]) for (const sb of [1, -1]) { const a = sa * m[1], b = sb * m[2]; if (m[3] === '<' && !(a < b)) continue; if (m[3] === '>' && !(a > b)) continue; vs.push(m[4] === '+' ? a + b : a - b); }
  return {val: Q(m[5] === '작은' ? Math.min(...vs) : Math.max(...vs))}; });
mc('i_signs', ({q}) => { const m = q.match(/a (<|>) 0, b (<|>) 0(?:이고 \|a\| (<|>) \|b\|)?일 때, 다음 중 항상 (양수|음수)인 것은/); const S = [];
  for (const x of [1, 2, 3, 5, 0.5, 7, 4]) for (const y of [1, 2, 3, 5, 0.5, 6, 4]) { const a = (m[1] === '>' ? 1 : -1) * x, b = (m[2] === '>' ? 1 : -1) * y; if (m[3] === '<' && !(x < y)) continue; if (m[3] === '>' && !(x > y)) continue; S.push({a: Q(a * 2, 2), b: Q(b * 2, 2)}); }
  return {pred: c => S.every(e => { const v = E(c, e)[0]; return m[4] === '양수' ? v > 0 : v < 0; })}; });
const wrong = q => { let m = q.match(new RegExp('^어떤 수에서 (.+?)' + J + ' 빼야 할 것을 잘못하여 더했더니 (.+?)' + J + ' 되었다'));
  if (m) { const X = E(m[1]), o = sub(E(m[2]), X); return sub(o, X); }
  m = q.match(new RegExp('^어떤 수에 (.+?)' + J + ' 더해야 할 것을 잘못하여 뺐더니 (.+?)' + J + ' 되었다')); const X = E(m[1]), o = add(E(m[2]), X); return add(o, X); };
mc('i_wrong', ({q}) => ({val: wrong(q)}));
const prods = q => { const xs = q.match(/^네 수 (.+?) 중에서/)[1].split(', ').map(t => E(t)); const o = []; for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) for (let k = j + 1; k < 4; k++) o.push(mul(mul(xs[i], xs[j]), xs[k])); o.sort(cmp); return o; };
mc('i_maxprod', ({q}) => { const o = prods(q); return {val: /가장 큰 값은/.test(q) ? o[o.length - 1] : o[0]}; });
mc('i_evalx', ({q, ch}) => { const m = q.match(/^a = (.+?)일 때, 다음 중 가장 (큰|작은) 수는/); const a = E(m[1]); return pickIdx(ch.map(c => E(c, {a})), d => m[2] === '작은' ? d < 0 : d > 0); });
sr('is_calc', ({q}) => ({val: E(q.split('\n')[1])}));
sr('is_wrong', ({q}) => ({val: wrong(q)}));
sr('is_btw', ({q}) => { const m = q.match(/^두 유리수 (.+?), (.+?) 사이에 있는/); const xs = between(E(m[1]), E(m[2])); return {val: Q(xs.length + xs.reduce((a, b) => a + b, 0))}; });
sr('is_abs', ({q}) => { const m = q.match(/거리가 (\d+)(?:이었|였)다\. 두 수 중 큰 수를 나타내는 점에서 왼쪽으로 (\d+)만큼/); return {val: sub(Q(+m[1], 2), Q(+m[2]))}; });
sr('is_maxprod', ({q}) => { const o = prods(q); return {val: sub(o[o.length - 1], o[0])}; });
sr('is_split', ({q}) => { const m = q.match(new RegExp('두 수 (.+?), (.+?)' + J + ' 나타내는 두 점 사이를 삼등분하는 두 점 중 (.+?)에 가까운')); const a = E(m[1]), b = E(m[2]), n = E(m[3]); const o = eq(n, a) ? b : a;
  return {val: add(n, div(sub(o, n), Q(3)))}; });
V.report(R_, 'intq');
