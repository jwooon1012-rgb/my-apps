const V = require('./v.js'), {Q, ev, val, eq, cmp, add, sub, mul, div} = V;
const N = +process.argv[2] || 300;
const neg = q => /옳지 않은|아닌 것/.test(q);
const Z = Q(0), O = Q(1), n = s => +String(s).replace(/,/g, '');
// "L = R" → [A, B, C]: Ax + By = C
function lin(e, env = {}) {
  const [l, r] = e.split(' = '); if (r === undefined) throw new Error('등식 아님 ' + e);
  const g = (x, y) => sub(ev(l.replace(/^[①②] /, ''), {...env, x, y}), ev(r, {...env, x, y}));
  const c = g(Z, Z); return [sub(g(O, Z), c), sub(g(Z, O), c), Q(-c[0], c[1])];
}
const sysOf = s => { const m = s.match(/⟨(.+?) ; (.+?)⟩/); return [m[1], m[2]]; };
function solve2(E1, E2) { // [A,B,C] 두 개 → {x,y} | 'none' | 'inf'
  const [a, b, c] = E1, [d, e, f] = E2; const D = sub(mul(a, e), mul(b, d));
  if (D[0] === 0) { const r1 = sub(mul(a, f), mul(c, d)), r2 = sub(mul(b, f), mul(c, e)); return r1[0] === 0 && r2[0] === 0 ? 'inf' : 'none'; }
  return {x: div(sub(mul(c, e), mul(b, f)), D), y: div(sub(mul(a, f), mul(c, d)), D)};
}
const solveSys = (s, env) => { const [e1, e2] = sysOf(s); return solve2(lin(e1, env), lin(e2, env)); };
const pt = c => { const m = c.match(/^\((\S+), (\S+)\)$/) || c.match(/^x = (\S+), y = (\S+)$/); return m ? {x: ev(m[1]), y: ev(m[2])} : null; };
const samePt = (a, b) => a && b && eq(a.x, b.x) && eq(a.y, b.y);
const given = s => { const m = s.match(/x = (\S+?), y = (\S+?)(?:일|이었|였|를|을|$)/); return {x: ev(m[1]), y: ev(m[2])}; };
const askExpr = (q, vars) => ev(q.match(/에 대하여 (.+?)의 값/)[1], vars);
// a, b를 미지수로 하는 두 일차식 조건 → 풀기 (a, b에 대해 일차라고 가정하고 수치로 계수 구함)
function solveAB(f1, f2) { // f(a,b) = 0 꼴 함수 두 개
  const L = f => { const c = f(Z, Z); return [sub(f(O, Z), c), sub(f(Z, O), c), Q(-c[0], c[1])]; };
  const r = solve2(L(f1), L(f2)); if (typeof r === 'string') throw new Error('a,b ' + r); return {a: r.x, b: r.y};
}
function resid(e, env) { const [l, r] = e.split(' = '); return sub(ev(l, env), ev(r, env)); }
const LEGS = {닭: 2, 오리: 2, 타조: 2, 토끼: 4, 돼지: 4, 얼룩말: 4, 염소: 4, 양: 4, 소: 4};
const hours = s => ev(s.replace(/(\d+)시간 (\d+)분/, '($1+$2/60)').replace(/(\d+)시간/, '$1').replace(/(\d+)분/, '($1/60)'));
const walk = q => { const m = q.match(/(\d+) km 떨어진 .*시속 (\d+) km로 걷다가 도중에 시속 (\d+) km로 뛰어서 모두 (.+?)이 걸렸/); const D = Q(+m[1]), v1 = Q(+m[2]), v2 = Q(+m[3]), T = hours(m[4]);
  // x/v1 + (D−x)/v2 = T
  const x = div(sub(T, div(D, v2)), sub(div(O, v1), div(O, v2))); return {walk: x, run: sub(D, x)}; };
const conc = q => { const m = q.match(/(\d+)%의 소금물과 (\d+)%의 소금물을 섞어서 (\d+)%의 소금물 (\d+) g/); const [p1, p2, p3, W] = m.slice(1).map(Number); const x = Q((p2 - p3) * W, p2 - p1); return {[p1]: x, [p2]: sub(Q(W), x)}; };
const rate = q => { const m = q.match(/작년 \S+ 수는 ([\d,]+)명이었습니다\. 올해는 작년에 비해 (\S+) \S*?은? ?(\d+)% 늘고, (\S+?) ?\S*?은 (\d+)% 줄어서 전체 \S+ 수가 (\d+)명 (늘|줄)었/);
  const T = n(m[1]), p = +m[3], r = +m[5], d = (m[7] === '늘' ? 1 : -1) * +m[6]; // p x − r(T−x) = 100 d
  const x = Q(100 * d + r * T, p + r); return {m0: x, f0: sub(Q(T), x), m1: mul(x, Q(100 + p, 100)), f1: mul(sub(Q(T), x), Q(100 - r, 100))}; };
const train = q => { const m = q.match(/길이 ([\d,]+) m인 다리를 완전히 건너는 데 (\d+)초, 길이 ([\d,]+) m인 터널을 완전히 통과하는 데 (\d+)초/); const [L1, t1, L2, t2] = m.slice(1).map(n); const v = Q(L2 - L1, t2 - t1); return {len: sub(mul(v, Q(t1)), Q(L1)), v}; };

// 기울기가 같을 때(행렬식 0) 두 식이 일치하게 하는 b (b는 일차로 나타남)
function solveB(e1, e2, a) { const D = (() => { const [p, q] = [lin(e1, {a, b: Q(0)}), lin(e2, {a, b: Q(0)})]; return sub(mul(p[0], q[1]), mul(p[1], q[0])); })(); if (D[0] !== 0) return null;
  const r = b => { const p = lin(e1, {a, b}), q = lin(e2, {a, b}); return [sub(mul(p[0], q[2]), mul(p[2], q[0])), sub(mul(p[1], q[2]), mul(p[2], q[1]))]; };
  for (const k of [0, 1]) { const f = b => r(b)[k]; const c0 = f(Q(0)), c1 = sub(f(Q(1)), c0); if (c1[0] !== 0) return div(Q(-c0[0], c0[1]), c1); } return null; }
const R = [], mc = (nm, fn) => R.push(V.runMC('sys', nm, fn, N)), sr = (nm, fn) => R.push(V.runSR('sys', nm, fn, N));
mc('s_is2', ({q}) => ({pred: c => { let ok;
  if (!/=/.test(c) || /\|[^}]*[xy]/.test(c)) ok = false; else { const [l, r] = c.split(' = '); const g = (x, y) => sub(ev(l, {x: Q(x), y: Q(y)}), ev(r, {x: Q(x), y: Q(y)}));
    const aff = [[2, 0], [0, 2], [1, 1], [3, 5], [-2, 7]].every(([x, y]) => eq(g(x, y), add(add(mul(Q(x), sub(g(1, 0), g(0, 0))), mul(Q(y), sub(g(0, 1), g(0, 0)))), g(0, 0))));
    ok = aff && sub(g(1, 0), g(0, 0))[0] !== 0 && sub(g(0, 1), g(0, 0))[0] !== 0; }
  return neg(q) ? !ok : ok; }}));
mc('s_natcount', ({q}) => { const E = lin(q.match(/일차방정식 (.+?)의 해의 개수/)[1]); let k = 0; for (let x = 1; x < 300; x++) for (let y = 1; y < 300; y++) if (eq(add(mul(E[0], Q(x)), mul(E[1], Q(y))), E[2])) k++; return {val: Q(k)}; });
mc('s_issol', ({q}) => { const E = lin(q.match(/일차방정식 (.+?)의 해/)[1]); return {pred: c => { const p = pt(c); const ok = eq(add(mul(E[0], p.x), mul(E[1], p.y)), E[2]); return neg(q) ? !ok : ok; }}; });
mc('s_solve', ({q}) => { const s = solveSys(q); return {pred: c => samePt(pt(c), s)}; });
mc('s_given1', ({q}) => { const [e1, e2] = sysOf(q), P = given(q.split('⟩')[1]); const r = solveAB((a, b) => resid(e1, {...P, a, b}), (a, b) => resid(e2, {...P, a, b})); return {val: askExpr(q, r)}; });
mc('s_elim', ({q}) => { const [e1, e2] = sysOf(q), E1 = lin(e1), E2 = lin(e2), k = /x를 없애/.test(q) ? 0 : 1;
  return {pred: c => { const m = c.match(/^①(?: × (\d+))? ([+−]) ②(?: × (\d+))?$/); if (!m) return false; const s = m[2] === '+' ? 1 : -1; return add(mul(E1[k], Q(+(m[1] || 1))), mul(E2[k], Q(s * +(m[3] || 1))))[0] === 0; }}; });
mc('sw_legs', ({q}) => { const m = q.match(/(\S+?)[와과] (\S+?)[가이] 모두 (\d+)마리 있고, 다리 수의 합은 (\d+)개입니다\. (\S+?)[는은] 몇/); const [A, B, T, L, ask] = [m[1], m[2], +m[3], +m[4], m[5]];
  const la = LEGS[A], lb = LEGS[B]; const a = (L - lb * T) / (la - lb); return {val: Q(ask === A ? a : T - a)}; });
mc('s_coef', ({q}) => { const s = solveSys(q); return {val: ev(q.match(/일 때, (.+?)의 값/)[1], {a: s.x, b: s.y})}; });
mc('s_abc', ({q}) => { const p = q.match(/방정식 (.+?) = (.+?) = (.+?)의 해를/); const s = solve2(lin(p[1] + ' = ' + p[3]), lin(p[2] + ' = ' + p[3])); return {pred: c => samePt(pt(c), s)}; });
mc('s_cond', ({q}) => { const [e1, e2] = sysOf(q); const t = q.split('⟩')[1]; let cond, m;
  if (m = t.match(/x의 값이 y의 값의 (\d+)배인/)) cond = `x = ${m[1]}y`;
  else if (m = t.match(/x의 값이 y의 값보다 (\d+)만큼 작다/)) cond = `x = y - ${m[1]}`;
  else if (m = t.match(/x의 값이 y의 값보다 (\d+)만큼 크다/)) cond = `x = y + ${m[1]}`;
  else if (m = t.match(/x의 값과 y의 값의 합이 (\S+?)인/)) cond = `x + y = ${m[1]}`;
  else throw new Error('조건? ' + t);
  const [free, par] = /a/.test(e1) ? [e2, e1] : [e1, e2]; const s = solve2(lin(free), lin(cond)); // a는 x의 계수 (일차)
  const f = a => resid(par, {x: s.x, y: s.y, a}); const c0 = f(Z), c1 = sub(f(O), c0); return {val: div(Q(-c0[0], c0[1]), c1)}; });
mc('s_none', ({q}) => { const want = /없는/.test(q) ? 'none' : 'inf'; return {pred: c => solveSys(c) === want}; });
mc('sw_price', ({q}) => { const m = q.match(/한 자루에 ([\d,]+)원인 (\S+?)[과와] 한 자루에 ([\d,]+)원인 (\S+?)[을를] 합하여 (\d+)자루 사고 ([\d,]+)원을 냈습니다\. (\S+?)[은는] 몇/);
  const [p1, p2, T, M] = [n(m[1]), n(m[3]), +m[5], n(m[6])]; const a = (M - p2 * T) / (p1 - p2); return {val: Q(m[7] === m[2] ? a : T - a)}; });
mc('sw_digit', ({q}) => { const m = q.match(/합은 (\d+)이고, .*처음 수보다 (\d+) (큽|작습)니다/); const h = []; for (let t = 1; t <= 9; t++) for (let u = 0; u <= 9; u++) if (t + u === +m[1] && (10 * u + t) - (10 * t + u) === (m[3] === '큽' ? 1 : -1) * +m[2]) h.push(10 * t + u); if (h.length !== 1) throw new Error('수 ' + h); return {val: Q(h[0])}; });
mc('sw_rate', ({q}) => { const r = rate(q); return {val: /올해의 (남|남자)/.test(q) ? r.m1 : /올해의 (여|여자)/.test(q) ? r.f1 : null}; });
mc('sw_walk', ({q}) => { const r = walk(q); return {val: /걸어간 거리는/.test(q) ? r.walk : r.run}; });
mc('sw_age', ({q}) => { const m = q.match(/현재 (\S+?)[와과] (\S+?)의 나이의 합은 (\d+)세이고, (\d+)년 후에는 \S+ 나이가 \S+ 나이의 (\d+)배가 됩니다\. 현재 (\S+?)의 나이는/);
  const [S, k, t] = [+m[3], +m[4], +m[5]]; const son = (S + 2 * k - t * k) / (t + 1) ; // P + s = S, P + k = t(s + k) → S − s + k = t s + t k
  const s = (S + k - t * k) / (t + 1); return {val: Q(m[6] === m[2] ? s : S - s)}; });
mc('s_inf', ({q}) => { const [e1, e2] = sysOf(q); const many = /무수히/.test(q); const hasB = /b/.test(e1 + e2); const hits = [];
  for (let ai = -240; ai <= 240; ai++) { const a = Q(ai, 4);
    if (!hasB) { if (solve2(lin(e1, {a}), lin(e2, {a})) === (many ? 'inf' : 'none')) hits.push(a); continue; }
    // b는 상수항에만: 해가 무수히 많아지는 b를 일차식으로 구함
    let b; try { b = solveB(e1, e2, a); } catch (e) { continue; } if (b && solve2(lin(e1, {a, b}), lin(e2, {a, b})) === 'inf') hits.push(askExpr(q, {a, b})); }
  if (hits.length !== 1) throw new Error('해 개수 ' + hits.length); return {val: hits[0]}; });
mc('s_swap', ({q}) => { const [e1, e2] = sysOf(q); const P = given(q.split('⟩')[1]); const sw = e => e.replace(/a/g, '§').replace(/b/g, 'a').replace(/§/g, 'b');
  const r = solveAB((a, b) => resid(sw(e1), {...P, a, b}), (a, b) => resid(sw(e2), {...P, a, b})); const s = solveSys(q, r); return {pred: c => samePt(pt(c), s)}; });
const samesol = q => { const ss = [...q.matchAll(/⟨(.+?) ; (.+?)⟩/g)].flatMap(m => [m[1], m[2]]); const free = ss.filter(e => !/[ab]/.test(e)), par = ss.filter(e => /[ab]/.test(e));
  const s = solve2(lin(free[0]), lin(free[1])); return solveAB((a, b) => resid(par[0], {...s, a, b}), (a, b) => resid(par[1], {...s, a, b})); };
mc('s_samesol', ({q}) => ({val: askExpr(q, samesol(q))}));
const misread = q => { const [e1, e2] = sysOf(q); const m = q.match(/(\S+?)[는은] ([ab])를 잘못 보고 풀어서 (x = \S+, y = \S+?)[을를] 얻었고, (\S+?)[는은] ([ab])를 잘못 보고 풀어서 (x = \S+, y = \S+?)[을를] 얻었/);
  const P1 = given(m[3] + '일'), P2 = given(m[6] + '일'); // m[2]를 잘못 봄 → 다른 문자가 있는 식만 맞음
  const res = {}; for (const [wrong, P] of [[m[2], P1], [m[5], P2]]) { const good = wrong === 'a' ? 'b' : 'a'; const e = [e1, e2].find(t => t.includes(good) && !t.includes(wrong)); if (!e) throw new Error('식 구분 불가');
    const f = v => resid(e, {...P, [good]: v}); const c0 = f(Z); res[good] = div(Q(-c0[0], c0[1]), sub(f(O), c0)); } return res; };
mc('s_misread', ({q}) => ({val: askExpr(q, misread(q))}));
mc('sw_conc', ({q}) => { const r = conc(q); return {val: r[+q.match(/섞은 (\d+)%의 소금물의 양/)[1]]}; });
mc('sw_lake', ({q}) => { const m = q.match(/둘레의 길이가 ([\d,]+) m인 .*반대 방향으로 걸으면 (\d+)분 후에 .*같은 방향으로 걸으면 (\d+)분 후에/); const L = n(m[1]); const s1 = Q(L, +m[2]), s2 = Q(L, +m[3]); const A = div(add(s1, s2), Q(2)), B = div(sub(s1, s2), Q(2));
  return {same: c => eq(val(c.replace(/^분속 /, '').replace(/ m$/, '')), /A의 속력/.test(q) ? A : B)}; });
mc('sw_tank', ({q}) => { const m = q.match(/A 호스로 (\d+)시간, B 호스로 (\d+)시간 동안 .*A 호스로 (\d+)시간, B 호스로 (\d+)시간 동안/); const r = solve2([Q(+m[1]), Q(+m[2]), O], [Q(+m[3]), Q(+m[4]), O]); return {val: /A 호스만/.test(q) ? div(O, r.x) : div(O, r.y)}; });
mc('sw_train', ({q}) => { const t = train(q); return /길이는/.test(q) ? {val: t.len} : {same: c => eq(val(c.replace(/^초속 /, '')), t.v)}; });
const nm = (a, key) => { const m = a.match(new RegExp(key + ' ([−\\d,./{}|]+)')); return m ? ev(m[1].replace(/,$/, '')) : null; };
sr('ss_rate', ({q}) => { const r = rate(q); return {val: /올해의 (남|남자)/.test(q) ? r.m1 : r.f1}; });
sr('ss_walk', ({q}) => { const r = walk(q); return {same: a => eq(nm(a, '걸어간 거리'), r.walk) && eq(nm(a, '뛰어간 거리'), r.run), show: V.fs(r.walk) + ',' + V.fs(r.run)}; });
sr('ss_conc', ({q}) => { const r = conc(q); return {same: a => Object.keys(r).every(k => eq(nm(a, k + '%'), r[k])), show: JSON.stringify(r)}; });
sr('ss_misread', ({q}) => { const s = solveSys(q, misread(q)); return {same: a => samePt(pt(a), s), show: V.fs(s.x) + ',' + V.fs(s.y)}; });
sr('ss_samesol', ({q}) => { const r = samesol(q); return {same: a => eq(nm(a, 'a ='), r.a) && eq(nm(a, 'b ='), r.b), show: V.fs(r.a) + ',' + V.fs(r.b)}; });
sr('ss_train', ({q}) => { const t = train(q); return {same: a => eq(nm(a, '길이'), t.len) && eq(nm(a, '초속'), t.v), show: V.fs(t.len) + ',' + V.fs(t.v)}; });
// 새 유형: 정가·할인·이익, 뒤따라가 만나기, 가위바위보 계단
const nn = s => +s.replace(/,/g, '');
const two = (A1, B1, C1, A2, B2, C2) => { const D = sub(mul(A1, B2), mul(B1, A2)); return {x: div(sub(mul(C1, B2), mul(B1, C2)), D), y: div(sub(mul(A1, C2), mul(C1, A2)), D)}; };
mc('sw_sale', ({q}) => { let m = q.match(/^(\S+?)[과와] (\S+?)의 정가의 합은 ([\d,]+)원입니다\. \S+ 정가의 (\d+)%, \S+ 정가의 (\d+)%를 할인받아 사서 모두 ([\d,]+)원을 냈습니다\. (\S+?)의 정가는/), r;
  if (m) r = two(Q(1), Q(1), Q(nn(m[3])), Q(100 - m[4], 100), Q(100 - m[5], 100), Q(nn(m[6])));
  else { m = q.match(/^(\S+?)[과와] (\S+?)[을를] 합하여 ([\d,]+)원에 사 와서 \S+ 원가의 (\d+)%, \S+ 원가의 (\d+)%의 이익을 붙여 모두 팔았더니 ([\d,]+)원의 이익이 생겼습니다\. (\S+?)의 원가는/);
    r = two(Q(1), Q(1), Q(nn(m[3])), Q(+m[4], 100), Q(+m[5], 100), Q(nn(m[6]))); }
  if (m[7] !== m[1] && m[7] !== m[2]) throw new Error('물건 이름'); return {val: m[7] === m[1] ? r.x : r.y}; });
const chase = q => { const m = q.match(/(\S+?)[이가] 집을 출발한 지 (\d+)분 후에 (\S+?)[이가] 같은 길을 따라 출발하였습니다\. \S+ 분속 (\d+) m로, \S+ 분속 (\d+) m로 걸을 때/); const t = +m[2], a = +m[4], b = +m[5];
  for (let y = 1; y <= 300; y++) if (a * (y + t) === b * y) return {y, d: b * y}; throw new Error('못 만남'); };
mc('sw_chase', ({q}) => { const c = chase(q); return {val: Q(/몇 m 떨어진/.test(q) ? c.d : c.y)}; });
sr('ss_chase', ({q}) => ({val: Q(chase(q).y)}));
const stairs = q => { const m = q.match(/이긴 사람은 (\d+)계단씩 올라가고, 진 사람은 (\d+)계단씩 내려가기로 하였습니다\. 얼마 후 (\S+?)[은는] 처음 위치보다 (\d+)계단 (올라|내려)가 있었고, (\S+?)[은는] 처음 위치보다 (\d+)계단 (올라|내려)가 있었습니다/);
  const p = +m[1], qq = +m[2], u = (m[5] === '올라' ? 1 : -1) * m[4], v = (m[8] === '올라' ? 1 : -1) * m[7], h = [];
  for (let x = 0; x <= 60; x++) for (let y = 0; y <= 60; y++) if (p * x - qq * y === u && p * y - qq * x === v) h.push({x, y});
  if (h.length !== 1) throw new Error('해 ' + h.length); return {A: m[3], B: m[6], ...h[0]}; };
mc('sw_stairs', ({q}) => { const s = stairs(q); if (/모두 몇 번/.test(q)) return {val: Q(s.x + s.y)}; const who = q.match(/(\S+)[이가] 이긴 횟수는\?/)[1];
  const nm = [s.A, s.B].find(n => who === n || who === n + '이' || who.slice(0, -1) === n); if (!nm) throw new Error('이름 ' + who); return {val: Q(nm === s.A ? s.x : s.y)}; });
sr('ss_stairs', ({q}) => { const s = stairs(q); return {same: a => { const m = a.match(/^(\S+) (\d+)번, (\S+) (\d+)번$/); return m && m[1] === s.A && +m[2] === s.x && m[3] === s.B && +m[4] === s.y; }, show: s.A + ' ' + s.x + ', ' + s.B + ' ' + s.y}; });
V.report(R, 'sys');
