// 중1 일차방정식 재검산
const V = require('./v.js'), {Q, add, sub, mul, div, eq} = V;
const N = +process.argv[2] || 300;
const R_ = [], mc = (n, f) => R_.push(V.runMC('lineq', n, f, N)), sr = (n, f) => R_.push(V.runSR('lineq', n, f, N));
const neg = q => /옳지 않은|아닌 것/.test(q);
const J = '[을를이가와과은는]';
const E = (s, env = {}) => V.ev(s.replace(/÷/g, '/'), env);
function tf(q, truth) { const ng = neg(q); return {pred: c => ng ? !truth(c) : truth(c)}; }
// 등식 L = R에서 문자 v에 대한 일차식으로 보고 근 구하기
function solveFor(s, v = 'x', env = {}) {
  const [l, r] = s.split(' = '); const f = t => sub(E(l, {...env, [v]: t}), E(r, {...env, [v]: t}));
  const b = f(Q(0)), a = sub(f(Q(1)), b); if (a[0] === 0) throw new Error('일차 아님 ' + s); const k = div([-b[0], b[1]], a);
  if (!eq(f(Q(2)), add(b, mul(a, Q(2))))) throw new Error('일차식 아님 ' + s); return k;
}
const fx = (s, x) => { const [l, r] = s.split(' = '); return sub(E(l, {x}), E(r, {x})); };
const isIdent = s => [0, 1, 2, -3, 5].every(x => fx(s, Q(x))[0] === 0);
const isLinEq = s => { if (!/ = /.test(s) || /\|x\}/.test(s)) return false; const v = [0, 1, 2, 3].map(x => fx(s.replace(/²/g, '^(2)'), Q(x))); const d = sub(v[1], v[0]); return d[0] !== 0 && eq(sub(v[2], v[1]), d) && eq(sub(v[3], v[2]), d); };
mc('l_kind', ({q}) => { if (/등식이 아닌 것은/.test(q) && !/항상 참인/.test(q)) return {pred: c => !/ = /.test(c)}; return tf(q, c => / = /.test(c) && isIdent(c)); });
// 등식의 성질: 조건을 만족하는 a, b, c를 많이 넣어 보고 결론이 늘 맞는지
function propTruth(s) {
  const m = s.match(/^(.+?)이면 (.+)이다\.$/); const [p1, p2] = m[1].split(' = '), [c1, c2] = m[2].split(' = ');
  for (let a = -6; a <= 6; a++) for (let b = -6; b <= 6; b++) for (const c of [0, 1, 2, -3]) {
    const env = {a: Q(a), b: Q(b), c: Q(c)}; let ok; try { ok = eq(E(p1, env), E(p2, env)); } catch (e) { continue; } if (!ok) continue;
    try { if (!eq(E(c1, env), E(c2, env))) return false; } catch (e) { return false; } }
  return true;
}
mc('l_prop', ({q}) => tf(q, propTruth));
mc('l_islin', ({q}) => tf(q, isLinEq));
mc('l_trans', ({q}) => tf(q, c => { const [a, b] = c.split(' → '); return eq(solveFor(a), solveFor(b)); }));
const solveQ = ({q}) => ({val: solveFor(q.match(/^일차방정식 (.+?)의 해는/)[1])});
['l_solve', 'l_paren', 'l_frac', 'l_dec'].forEach(n => mc(n, solveQ));
mc('l_root', ({q}) => { const m = q.match(/일차방정식 (.+?)의 해가 x = (.+?)일 때, 상수 a의 값은/); return {val: solveFor(m[1], 'a', {x: E(m[2])})}; });
mc('l_same', ({q}) => { const m = q.match(/^두 일차방정식 (.+?), (.+?)의 해가 같을 때/); return {val: solveFor(m[2], 'a', {x: solveFor(m[1])})}; });
mc('l_ident', ({q}) => { const m = q.match(/^등식 ax − b = (.+?)[이가] x에 대한 항등식일 때, 상수 a, b에 대하여 (.+?)의 값은/); const c = E(m[1], {x: Q(0)}), a = sub(E(m[1], {x: Q(1)}), c), b = [-c[0], c[1]]; return {val: E(m[2], {a, b})}; });
mc('l_ratio', ({q}) => { const m = q.match(/^비례식 (.+?) : (\d+) = (.+?) : (\d+)[을를] 만족하는/); return {val: solveFor(m[4] + m[1] + ' = ' + m[2] + m[3])}; });
mc('l_none', ({q}) => { const m = q.match(/^x에 대한 방정식 ax (\+|−) (\d+) = (.*?)x \+ b의 해가 (무수히 많을|없을) 때/); const c = m[3] === '' ? 1 : m[3] === '−' ? -1 : +m[3].replace('−', '-');
  const p = (m[1] === '+' ? 1 : -1) * +m[2], f = n => n < 0 ? '−' + -n : String(n); return {pred: x => x === 'a = ' + f(c) + ', b ' + (m[4] === '없을' ? '≠' : '=') + ' ' + f(p)}; });
mc('l_natsol', ({q}) => { const s = q.match(/일차방정식 (.+?)의 해가 자연수가/)[1]; let c = 0;
  for (let a = 1; a <= 300; a++) { let x; try { x = solveFor(s, 'x', {a: Q(a)}); } catch (e) { continue; } if (x[1] === 1 && x[0] >= 1) c++; } return {val: Q(c)}; });
mc('l_misread', ({q}) => { const m = q.match(/^일차방정식 (.+?)에서 □ 안의 수를 .+? □ 안의 수가 (.+?)일 때/); return {val: solveFor(m[1].replace('□', '(' + m[2] + ')'))}; });
const n_ = s => +s.replace(/,/g, '');
mc('lw_consec', ({q}) => { const m = q.match(/^연속하는 (세|네) (자연수|짝수|홀수)의 합이 (\d+)일 때, 이 중에서 가장 (큰|작은) 수는/); const k = m[1] === '세' ? 3 : 4, st = m[2] === '자연수' ? 1 : 2;
  const x = (+m[3] - st * k * (k - 1) / 2) / k; if (st === 2 && (x % 2) !== (m[2] === '짝수' ? 0 : 1)) throw new Error('홀짝'); return {val: Q(m[4] === '큰' ? x + (k - 1) * st : x)}; });
mc('lw_age', ({q}) => { const m = q.match(/나이는 (\d+)살, .+?의 나이는 (\d+)살이다\. .+?의 (\d+)배가 되는 것은 몇 년 후/); const k = +m[3]; return {val: Q(+m[1] - k * m[2], k - 1)}; });
mc('lw_digit', ({q}) => { const m = q.match(/일의 자리의 숫자가 십의 자리의 숫자의 (\d+)배인 .* 처음 수보다 (\d+) 크다/); const h = []; for (let t = 1; t <= 9; t++) { const u = +m[1] * t; if (u <= 9 && (10 * u + t) - (10 * t + u) === +m[2]) h.push(10 * t + u); } if (h.length !== 1) throw new Error('개수 ' + h.length); return {val: Q(h[0])}; });
const share = q => { const m = q.match(/한 학생에게 (\d+)(.)씩 주면 (\d+)\2[이가] 남고, (\d+)\2씩 주면 (\d+)\2[이가] 부족하다/); const n = (+m[3] + +m[5]) / (m[4] - m[1]); return [n, +m[1] * n + +m[3], m[2]]; };
mc('lw_share', ({q}) => { const [n, t] = share(q); return {val: Q(/학생은 몇 명/.test(q) ? n : t)}; });
const hours = s => { const m = s.match(/^(?:(\d+)시간)? ?(?:(\d+)분)?$/); return Q((+m[1] || 0) * 60 + (+m[2] || 0), 60); };
const speed = q => { const m = q.match(/시속 (\d+) km로.*시속 (\d+) km로.* 모두 (.+?)[이가] 걸렸다/); return div(hours(m[3]), add(Q(1, +m[1]), Q(1, +m[2]))); };
mc('lw_speed', ({q}) => ({val: speed(q)}));
mc('lw_rect', ({q}) => { const m = q.match(/세로의 길이보다 (\d+) cm 더 긴 직사각형의 둘레의 길이가 (\d+) cm일 때, 이 직사각형의 (가로의 길이|넓이)는/); const w = (m[2] / 2 - m[1]) / 2, h = w + +m[1]; return {val: Q(m[3] === '넓이' ? w * h : h)}; });
mc('lw_salt', ({q}) => { let m = q.match(/^(\d+)%의 소금물 (\d+) g에 물을 더 넣어 (\d+)%의 소금물/); if (m) return {val: sub(Q(m[1] * m[2], +m[3]), Q(+m[2]))};
  m = q.match(/^(\d+)%의 소금물 (\d+) g에서 물을 증발시켜 (\d+)%의 소금물/); return {val: sub(Q(+m[2]), Q(m[1] * m[2], +m[3]))}; });
mc('lw_work', ({q}) => { const m = q.match(/혼자서는 (\d+)일, .+? 혼자서는 (\d+)일이 걸린다\. 이 일을 .+? 혼자서 (\d+)일 동안/); return {val: mul(Q(+m[2]), sub(Q(1), Q(+m[3], +m[1])))}; });
const chase = q => { const m = q.match(/분속 (\d+) m로 걸어간 지 (\d+)분 후에 .+? 분속 (\d+) m로/); const t = Q(m[1] * m[2], m[3] - m[1]); return [t, mul(t, Q(+m[3]))]; };
mc('lw_chase', ({q}) => ({val: chase(q)[0]}));
mc('lw_price', ({q}) => { const m = q.match(/원가에 (\d+)%의 이익을 붙여서 정가를 정하였다가 정가에서 ([\d,]+)원을 할인하여 팔았더니 ([\d,]+)원의 이익/); return {val: div(Q(n_(m[2]) + n_(m[3])), Q(+m[1], 100))}; });
// 서술형
const cmN = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
sr('ls_frac', ({q}) => ({val: solveFor(q.match(/^일차방정식 (.+?)의 해를/)[1])}));
sr('ls_same', ({q}) => { const m = q.match(/^두 일차방정식 (.+?), (.+?)의 해가 같을 때/); return {val: solveFor(m[2], 'a', {x: solveFor(m[1])})}; });
sr('ls_share', ({q}) => { const [n, t, u] = share(q); const it = q.match(/^학생들에게 ([가-힣]+?)[을를] 나누어/)[1]; return {same: a => a === '학생 ' + n + '명, ' + it + ' ' + t + u, show: n + ',' + t}; });
sr('ls_speed', ({q}) => ({val: speed(q)}));
sr('ls_salt', ({q}) => { const m = q.match(/^(\d+)%의 소금물 (\d+) g에 (\d+)%의 소금물을 섞어서 (\d+)%의 소금물/); return {val: Q(m[2] * (m[4] - m[1]), m[3] - m[4])}; });
sr('ls_chase', ({q}) => { const [t, d] = chase(q); return {same: a => a === t[0] + '분 후, ' + cmN(d[0]) + ' m', show: t[0] + ',' + d[0]}; });
sr('ls_price', ({q}) => { const m = q.match(/원가에 (\d+)%의 이익을 붙여서 .* 정가의 (\d+)%를 할인하여 팔았더니 ([\d,]+)원의 이익/); const r = sub(mul(Q(100 + +m[1], 100), Q(100 - m[2], 100)), Q(1)); return {val: div(Q(n_(m[3])), r)}; });
V.report(R_, 'lineq');
