const V = require('./v.js'), {Q, ev, val, eq, cmp, add, sub, mul, div} = V;
const N = +process.argv[2] || 300;
const neg = q => /옳지 않은|아닌 것/.test(q);
const Z = Q(0), O = Q(1), n = s => +String(s).replace(/,/g, '');
// "y = …" → {m, k}
const fn = e => { const r = e.replace(/^y = /, ''); const k = ev(r, {x: Z}); return {m: sub(ev(r, {x: O}), k), k}; };
const sameLine = (A, B) => A && B && eq(A.m, B.m) && eq(A.k, B.k);
// ax + by = c 꼴 (등식) → [A, B, C]
function lin(e, env = {}) { const [l, r] = e.split(' = '); const g = (x, y) => sub(ev(l, {...env, x, y}), ev(r, {...env, x, y})); const c = g(Z, Z); return [sub(g(O, Z), c), sub(g(Z, O), c), Q(-c[0], c[1])]; }
function solve2(E1, E2) { const [a, b, c] = E1, [d, e, f] = E2; const D = sub(mul(a, e), mul(b, d)); if (D[0] === 0) { const r1 = sub(mul(a, f), mul(c, d)), r2 = sub(mul(b, f), mul(c, e)); return r1[0] === 0 && r2[0] === 0 ? 'inf' : 'none'; } return {x: div(sub(mul(c, e), mul(b, f)), D), y: div(sub(mul(a, f), mul(c, d)), D)}; }
const resid = (e, env) => { const [l, r] = e.split(' = '); return sub(ev(l, env), ev(r, env)); };
const pt = c => { const m = c.match(/\((\S+), (\S+)\)/); return m ? {x: ev(m[1]), y: ev(m[2])} : null; };
const samePt = (a, b) => a && b && eq(a.x, b.x) && eq(a.y, b.y);
const solveLinear = f => { const c0 = f(Z); return div(Q(-c0[0], c0[1]), sub(f(O), c0)); }; // f(t) 일차, f(t)=0의 해
// 지나지 않는 사분면 (기울기 m, y절편 k의 부호로)
function notQuad(m, k) { const sm = Math.sign(m[0]), sk = Math.sign(k[0]); if (sm === 0 || sk === 0) return null; return sm > 0 ? (sk > 0 ? 4 : 2) : (sk > 0 ? 3 : 1); }
const quadOf = c => { const m = c.match(/^제(\d)사분면$/); return m ? +m[1] : c.includes('모든') ? 0 : -1; };
function passes(m, k, qd) { // 직선 y = mx + k가 사분면 qd를 지나는지
  const xs = [-1000, -1, -0.001, 0.001, 1, 1000]; const sg = {1: [1, 1], 2: [-1, 1], 3: [-1, -1], 4: [1, -1]}[qd];
  // 사분면 안 x 범위에서 y 부호 확인: x 부호가 sg[0]인 구간에서 y가 sg[1] 부호를 갖는 점이 있는가
  const mv = m[0] / m[1], kv = k[0] / k[1]; for (let t = 1e-6; t < 1e7; t *= 1.5) { const x = sg[0] * t, y = mv * x + kv; if (Math.sign(y) === sg[1]) return true; } return false;
}
function readPlane(svg) {
  const lines = [...svg.matchAll(/<line x1="([-\d.]+)" y1="([-\d.]+)" x2="([-\d.]+)" y2="([-\d.]+)" stroke="#1f3a5f"/g)].map(m => m.slice(1, 5).map(Number));
  const marks = [...svg.matchAll(/<circle cx="([-\d.]+)" cy="([-\d.]+)" r="1.4"[^>]*\/><text[^>]*>([−\d]+)<\/text>/g)].map(m => ({cx: +m[1], cy: +m[2], v: +m[3].replace('−', '-')}));
  let u = null; for (const k of marks) { if (k.cy === 60 && k.v) u = (k.cx - 60) / k.v; else if (k.cx === 60 && k.v) u = (60 - k.cy) / k.v; }
  return {lines: lines.map(([x1, y1, x2, y2]) => { const s = -(y2 - y1) / (x2 - x1); const kpx = (60 - y1) - s * (x1 - 60); return {slope: s, kpx, toLine: () => { const m = s, k = kpx / u; const r = v => { for (let d = 1; d <= 12; d++) { const nn = Math.round(v * d); if (Math.abs(nn - v * d) < 1e-6) return Q(nn, d); } throw new Error('분수 아님 ' + v); }; return {m: r(m), k: r(k)}; }}; }), u};
}
const xint = L => div(Q(-L.k[0], L.k[1]), L.m);
function propTruth(L, s) {
  let m;
  if (m = s.match(/^x의 값이 (\d+)만큼 증가할 때, y의 값은 (\d+)만큼 (증가|감소)한다\.$/)) return eq(mul(L.m, Q(+m[1])), Q((m[3] === '증가' ? 1 : -1) * +m[2]));
  if (m = s.match(/^x절편은 (.+)이다\.$/)) return eq(xint(L), ev(m[1]));
  if (m = s.match(/^y절편은 (.+)이다\.$/)) return eq(L.k, ev(m[1]));
  if (m = s.match(/^기울기는 (.+)이다\.$/)) return eq(L.m, ev(m[1]));
  if (s === '오른쪽 아래로 향하는 직선이다.') return L.m[0] < 0;
  if (s === '오른쪽 위로 향하는 직선이다.') return L.m[0] > 0;
  if (m = s.match(/^일차함수 (y = .+)의 그래프를 y축의 방향으로 (\S+)만큼 평행이동한 것이다\.$/)) { const B = fn(m[1]); return eq(B.m, L.m) && eq(add(B.k, ev(m[2])), L.k); }
  if (m = s.match(/^점 \((\S+), (\S+)\)[을를] 지난다\.$/)) return eq(add(mul(L.m, ev(m[1])), L.k), ev(m[2]));
  if (m = s.match(/^제(\d)사분면을 지나지 않는다\.$/)) return !passes(L.m, L.k, +m[1]);
  throw new Error('모르는 문장 ' + s);
}
function isFunc(s) {
  let m;
  if (m = s.match(/^y = (.+)$/)) { if (/\|x\}/.test(m[1])) return false; const g = x => ev(m[1], {x: Q(x)}); const v = [0, 1, 2, 3].map(g); const d1 = sub(v[1], v[0]), d2 = sub(sub(v[2], v[1]), d1); return d2[0] === 0 && d1[0] !== 0 && eq(sub(v[3], v[2]), d1); }
  if (/넓이가 \d+ cm²인 직사각형/.test(s)) return false;
  if (/둘레의 길이가 \d+ cm인 직사각형/.test(s)) return true;
  if (/^시속 \d+ km로 x시간 동안 달린 거리/.test(s)) return true;
  if (/약수의 개수/.test(s)) return false;
  if (/^한 개에 [\d,]+원인 지우개 x개의 값 y원$/.test(s)) return true;
  if (/정사각형의 넓이/.test(s)) return false;
  throw new Error('모르는 문장 ' + s);
}
const AS = []; for (let i = -480; i <= 480; i++) AS.push(Q(i, 24));
function rangeFn(s, v) { const m = s.match(new RegExp('^(\\S+) (<|≤) ' + v + ' (<|≤) (\\S+)$')); if (!m) return null; const lo = ev(m[1]), hi = ev(m[4]); return a => (m[2] === '<' ? cmp(lo, a) < 0 : cmp(lo, a) <= 0) && (m[3] === '<' ? cmp(a, hi) < 0 : cmp(a, hi) <= 0); }
function segTest(q) { const m = q.match(/일차함수 y = (.+?)의 그래프가 두 점 A\((\S+), (\S+)\), B\((\S+), (\S+)\)[을를] 이은 선분 AB와 만나도록/); const A = {x: ev(m[2]), y: ev(m[3])}, B = {x: ev(m[4]), y: ev(m[5])};
  const s = (P, a) => Math.sign(sub(P.y, ev(m[1], {a, x: P.x}))[0]); const T = a => s(A, a) * s(B, a) <= 0;
  // 끝값 포함 확인용: 정답 끝값이 격자에 없을 수 있으니 끝값 a = (y−b)/x 도 추가
  const extra = [A, B].map(P => solveLinear(a => sub(P.y, ev(m[1], {a, x: P.x})))); return {T, extra}; }
const tri = (q, axis) => { const m = q.match(/두 일차함수 (y = .+?), (y = .+?)의 그래프와/); const L1 = fn(m[1]), L2 = fn(m[2]); const xi = div(sub(L2.k, L1.k), sub(L1.m, L2.m)), yi = add(mul(L1.m, xi), L1.k);
  if (axis === 'y') { const base = sub(L1.k, L2.k); return mul(Q(Math.abs(base[0]), base[1]), Q(Math.abs(xi[0]), 2 * xi[1])); }
  const base = sub(xint(L1), xint(L2)); return mul(Q(Math.abs(base[0]), base[1]), Q(Math.abs(yi[0]), 2 * yi[1])); };
const three = q => { const m = q.match(/세 일차방정식 (.+?), (.+?), (.+?)의 그래프가 한 점에서/); const e = [m[1], m[2], m[3]]; const fr = e.filter(t => !/a/.test(t)), pa = e.find(t => /a/.test(t)); const P = solve2(lin(fr[0]), lin(fr[1])); return solveLinear(a => resid(pa, {...P, a})); };
const twoPt = q => { const m = q.match(/두 점 \((\S+), (\S+)\), \((\S+), (\S+)\)[을를] 지나는 직선이 점 \((\S+), k\)/); const [x1, y1, x2, y2, x3] = m.slice(1, 6).map(t => ev(t)); const s = div(sub(y2, y1), sub(x2, x1)); return add(y1, mul(s, sub(x3, x1))); };

// 기울기가 같을 때(행렬식 0) 두 식이 일치하게 하는 b (b는 일차로 나타남)
function solveB(e1, e2, a) { const D = (() => { const [p, q] = [lin(e1, {a, b: Q(0)}), lin(e2, {a, b: Q(0)})]; return sub(mul(p[0], q[1]), mul(p[1], q[0])); })(); if (D[0] !== 0) return null;
  const r = b => { const p = lin(e1, {a, b}), q = lin(e2, {a, b}); return [sub(mul(p[0], q[2]), mul(p[2], q[0])), sub(mul(p[1], q[2]), mul(p[2], q[1]))]; };
  for (const k of [0, 1]) { const f = b => r(b)[k]; const c0 = f(Q(0)), c1 = sub(f(Q(1)), c0); if (c1[0] !== 0) return div(Q(-c0[0], c0[1]), c1); } return null; }
const R = [], mc = (nm, f) => R.push(V.runMC('func', nm, f, N)), sr = (nm, f) => R.push(V.runSR('func', nm, f, N));
mc('f_isfunc', ({q}) => ({pred: c => isFunc(c) !== neg(q)}));
mc('f_value', ({q}) => { const m = q.match(/f\(x\) = (.+?)에 대하여 (.+?)의 값/); return {val: ev(m[2].replace(/f\(([^()]+)\)/g, (_, t) => '(' + V.fs(ev(m[1], {x: ev(t)})).replace('/', ')/(') + ')'))}; });
mc('f_intercept', ({q}) => { const m = q.match(/일차함수 (y = .+?)의 그래프의 x절편을 m, y절편을 n이라 할 때, (.+?)의 값/); const L = fn(m[1]); return {val: ev(m[2], {m: xint(L), n: L.k})}; });
mc('f_shiftEq', ({q}) => { const m = q.match(/일차함수 (y = .+?)의 그래프를 y축의 방향으로 (\S+)만큼 평행이동한 그래프가 나타내는/); const L = fn(m[1]); const T = {m: L.m, k: add(L.k, ev(m[2]))}; return {pred: c => sameLine(fn(c), T)}; });
mc('f_axis', ({q}) => { const m = q.match(/점 \((\S+), (\S+)\)[을를] 지나고 ([xy])축에 (평행|수직)한? ?인? ?직선/) || q.match(/점 \((\S+), (\S+)\)[을를] 지나고 ([xy])축에 (평행|수직)/); const p = {x: ev(m[1]), y: ev(m[2])};
  const horiz = (m[3] === 'x') === (m[4] === '평행'); const want = horiz ? 'y = ' + V.fs(p.y) : 'x = ' + V.fs(p.x); return {pred: c => { const k = c.match(/^([xy]) = (\S+)$/); if (!k || /[a-z]/.test(k[2])) return false; return k[1] === (horiz ? 'y' : 'x') && eq(ev(k[2]), horiz ? p.y : p.x); }}; });
mc('f_eqLine', ({q}) => { const E = lin(q.match(/일차방정식 (.+?)의 그래프의/)[1]); const m = div(Q(-E[0][0], E[0][1]), E[1]), k = div(E[2], E[1]); return {pred: c => { const t = c.match(/^기울기 (.+?), y절편 (.+)$/); return eq(ev(t[1]), m) && eq(ev(t[2]), k); }}; });
mc('f_graphEq', ({raw}) => { const P = readPlane(V.svgs(raw)[0]); const L = P.lines[0].toLine(); return {pred: c => sameLine(fn(c), L)}; });
mc('f_prop', ({q}) => { const L = fn(q.match(/일차함수 (y = .+?)의 그래프에 대한/)[1]); return {pred: c => propTruth(L, c) !== neg(q)}; });
mc('f_fx', ({q}) => { const m = q.match(/f\((\S+?)\) = (\S+?), f\((\S+?)\) = (\S+?)일 때, f\((\S+?)\)의 값/); const [x1, y1, x2, y2, x3] = m.slice(1, 6).map(t => ev(t)); const s = div(sub(y2, y1), sub(x2, x1)); return {val: add(y1, mul(s, sub(x3, x1)))}; });
mc('f_shiftPt', ({q}) => { let m;
  if (m = q.match(/일차함수 (y = .+?)의 그래프를 y축의 방향으로 b만큼 평행이동한 그래프가 점 \((\S+), (\S+)\)[을를] 지날 때, b의 값/)) { const L = fn(m[1]); return {val: sub(sub(ev(m[3]), mul(L.m, ev(m[2]))), L.k)}; }
  m = q.match(/일차함수 (y = .+?)의 그래프를 y축의 방향으로 (\S+)만큼 평행이동한 그래프의 ([xy])절편/); const L = fn(m[1]); const T = {m: L.m, k: add(L.k, ev(m[2]))}; return {val: m[3] === 'x' ? xint(T) : T.k}; });
mc('f_col', ({q}) => { const m = q.match(/세 점 \((\S+), (\S+)\), \((\S+), (\S+)\), \((\S+), k\)/); const [x1, y1, x2, y2, x3] = m.slice(1, 6).map(t => ev(t)); return {val: add(y1, mul(div(sub(y2, y1), sub(x2, x1)), sub(x3, x1)))}; });
const incLine = q => { const m = q.match(/x의 값이 (\d+)만큼 증가할 때 y의 값은 (\d+)만큼 (증가|감소)하(?:고|는).*?점 \((\S+), (\S+)\)/); const s = Q((m[3] === '증가' ? 1 : -1) * +m[2], +m[1]); const x = ev(m[4]), y = ev(m[5]); return {m: s, k: sub(y, mul(s, x))}; };
mc('f_lineEq', ({q}) => { let m, T; if (m = q.match(/두 점 \((\S+), (\S+)\), \((\S+), (\S+)\)[을를] 지나는 직선/)) { const [x1, y1, x2, y2] = m.slice(1, 5).map(t => ev(t)); const s = div(sub(y2, y1), sub(x2, x1)); T = {m: s, k: sub(y1, mul(s, x1))}; } else if (m = q.match(/x절편이 (\S+), y절편이 (\S+)인 직선/)) { const a = ev(m[1]), b = ev(m[2]); T = {m: div(Q(-b[0], b[1]), a), k: b}; } else T = incLine(q); return {pred: c => sameLine(fn(c), T)}; });
mc('f_area', ({q}) => { const L = fn(q.match(/일차함수 (y = .+?)의 그래프와 x축, y축/)[1]); const a = mul(xint(L), L.k); return {val: Q(Math.abs(a[0]), 2 * a[1])}; });
mc('f_quad', ({q}) => { const m = q.match(/^a (<|>) 0, b (<|>) 0일 때, 일차함수 y = (.+?)의 그래프가 지나지 않는/); const a = Q(m[1] === '<' ? -2 : 2), b = Q(m[2] === '<' ? -3 : 3); const L = fn(ev(m[3], {a, b, x: Z}) && m[3].replace(/a/g, '(' + V.fs(a) + ')').replace(/b/g, '(' + V.fs(b) + ')'));
  const t = notQuad(L.m, L.k); return {pred: c => quadOf(c) === t}; });
mc('f_cross', ({q}) => { const m = q.match(/두 일차방정식 (.+?), (.+?)의 그래프의 교점/); const P = solve2(lin(m[1]), lin(m[2])); return {pred: c => samePt(pt(c), P)}; });
const crossPar = q => { const m = q.match(/두 일차방정식 (.+?), (.+?)의 그래프의 교점/); const P = pt(q.match(/교점의 좌표가 (\(\S+, \S+\))/)[1]); const f1 = (a, b) => resid(m[1], {...P, a, b}), f2 = (a, b) => resid(m[2], {...P, a, b});
  const L = f => { const c = f(Z, Z); return [sub(f(O, Z), c), sub(f(Z, O), c), Q(-c[0], c[1])]; }; const r = solve2(L(f1), L(f2)); return {a: r.x, b: r.y}; };
mc('f_crossPar', ({q}) => ({val: ev(q.match(/에 대하여 (.+?)의 값/)[1], crossPar(q))}));
mc('f_word', ({q}) => { let m;
  if (m = q.match(/길이가 (\d+) cm인 양초에 불을 붙이면 (\d+)분마다 (\S+) cm씩 짧아집니다\. 양초의 길이가 (\d+) cm가/)) return {val: div(mul(Q(+m[1] - +m[4]), Q(+m[2])), ev(m[3]))};
  if (m = q.match(/물이 (\d+) L 들어 있는 물통에서 (\d+)분에 (\S+) L씩 물이 빠져나갑니다\. 물을 빼기 시작한 지 (\d+)분 후/)) return {val: sub(Q(+m[1]), mul(div(ev(m[3]), Q(+m[2])), Q(+m[4])))};
  if (m = q.match(/길이가 (\d+) cm인 용수철에 무게가 (\d+) g인 물건을 매달 때마다 용수철의 길이가 (\S+) cm씩 늘어납니다\. 무게가 (\d+) g인/)) return {val: add(Q(+m[1]), mul(div(ev(m[3]), Q(+m[2])), Q(+m[4])))};
  if (m = q.match(/지면의 기온이 (\S+)°C이고, 지면으로부터 (\S+) km 높아질 때마다 기온이 (\S+)°C씩 내려갑니다\. 기온이 (\S+)°C인 곳/)) return {val: mul(div(sub(ev(m[1]), ev(m[4])), ev(m[3])), ev(m[2]))};
  throw new Error('모르는 문장제'); });
mc('f_rate', ({q}) => ({val: incLine(q).k}));
mc('f_graphSign', ({q, raw}) => { const P = readPlane(V.svgs(raw)[0]); const l = P.lines[0]; const a = Q(Math.sign(l.slope)), b = Q(Math.sign(Math.round(l.kpx * 1000))); if (!a[0] || !b[0]) throw new Error('부호 0');
  const e = q.match(/.*y = (.+?)의 그래프가 지나지 않는/)[1]; const g = x => ev(e, {a, b, x}); const L = {m: sub(g(O), g(Z)), k: g(Z)}; const t = notQuad(L.m, L.k); return {pred: c => quadOf(c) === t}; });
mc('f_parallel', ({q}) => { const m = q.match(/두 일차방정식 (.+?), (.+?)의 그래프가 (서로 평행|일치)할 때/); const par = m[3] !== '일치'; const hits = [];
  for (let ai = -240; ai <= 240; ai++) { const a = Q(ai, 4); if (par) { if (solve2(lin(m[1], {a}), lin(m[2], {a})) === 'none') hits.push(a); continue; }
    let b; try { b = solveB(m[1], m[2], a); } catch (e) { continue; } if (b && solve2(lin(m[1], {a, b}), lin(m[2], {a, b})) === 'inf') hits.push(ev(q.match(/에 대하여 (.+?)의 값/)[1], {a, b})); }
  if (hits.length !== 1) throw new Error('해 개수 ' + hits.length); return {val: hits[0]}; });
mc('f_tri', ({q}) => ({val: tri(q, /y축으로 둘러싸인/.test(q) ? 'y' : 'x')}));
mc('f_seg', ({q}) => { const {T, extra} = segTest(q); const as = AS.concat(extra); return {pred: c => { const F = rangeFn(c, 'a'); return F && as.every(a => F(a) === T(a)); }}; });
mc('f_three', ({q}) => ({val: three(q)}));
mc('f_move', ({q}) => { const m = q.match(/AB = (\d+) cm, BC = (\d+) cm인 직사각형 .*매초 (\d+) cm의 속력.*넓이가 (\S+) cm²가/); const t = div(div(mul(ev(m[4]), Q(2)), Q(+m[1])), Q(+m[3])); if (cmp(mul(t, Q(+m[3])), Q(+m[2])) > 0) throw new Error('BC를 넘음'); return {val: t}; });
sr('fs_two', ({q}) => ({val: twoPt(q)}));
sr('fs_word', ({q}) => { const m = q.match(/길이가 (\d+) cm인 양초에 불을 붙이면 (\d+)분마다 (\S+) cm씩 짧아집니다\..*양초의 길이가 (\d+) cm가/); const r = div(ev(m[3]), Q(+m[2])); const t = div(Q(+m[1] - +m[4]), r);
  return {same: a => { const [e, tt] = a.split(', '); const L = fn(e); return eq(L.m, Q(-r[0], r[1])) && eq(L.k, Q(+m[1])) && eq(val(tt.replace(' 후', '')), t); }, show: V.fs(t)}; });
sr('fs_cross', ({q}) => { const m = q.match(/두 일차방정식 (.+?), (.+?)의 그래프의 교점이 직선 (.+?) 위에 있고 교점의 x좌표가 (\S+)일 때/); const x = ev(m[4]); const y = solveLinear(y => resid(m[3], {x, y})); const P = {x, y};
  const f1 = (a, b) => resid(m[1], {...P, a, b}), f2 = (a, b) => resid(m[2], {...P, a, b}); const L = f => { const c = f(Z, Z); return [sub(f(O, Z), c), sub(f(Z, O), c), Q(-c[0], c[1])]; }; const r = solve2(L(f1), L(f2));
  return {same: s => { const k = s.match(/a = (\S+), b = (\S+)/); return eq(ev(k[1].replace(/,$/, '')), r.x) && eq(ev(k[2]), r.y); }, show: V.fs(r.x) + ',' + V.fs(r.y)}; });
sr('fs_tri', ({q}) => ({val: tri(q, /y축으로 둘러싸인/.test(q) ? 'y' : 'x')}));
sr('fs_seg', ({q}) => { const {T, extra} = segTest(q); const as = AS.concat(extra); return {same: c => { const F = rangeFn(c, 'a'); return F && as.every(a => F(a) === T(a)); }}; });
sr('fs_three', ({q}) => ({val: three(q)}));
// 새 유형: ax + by + c = 0의 부호, x = p·y = q와 둘러싸인 넓이, y절편의 범위
mc('f_signLine', ({q}) => { let m = q.match(/ab (<|>) 0, bc (<|>) 0일 때/), a, b, c;
  if (m) { b = 1; a = m[1] === '<' ? -2 : 2; c = m[2] === '<' ? -3 : 3; } else { m = q.match(/a (<|>) 0, b (<|>) 0, c (<|>) 0일 때/); a = m[1] === '<' ? -2 : 2; b = m[2] === '<' ? -1 : 1; c = m[3] === '<' ? -3 : 3; }
  const mm = Q(-a, b), k = Q(-c, b), miss = [1, 2, 3, 4].filter(d => !passes(mm, k, d)); if (miss.length !== 1) throw new Error('사분면 ' + miss); return {pred: ch => quadOf(ch) === miss[0]}; });
const boxArea = q => { const m = q.match(/일차함수 y = (.+?)의 그래프와 (?:x축 및 직선 x = (\S+?)(?:으로|로)|두 직선 x = (\S+?), y = (\S+?)(?:으로|로)) 둘러싸인 삼각형의 넓이/);
  const L = fn('y = ' + m[1]), p = ev(m[2] || m[3]), qq = m[4] ? ev(m[4]) : Z;
  const P = [[p, qq], [p, add(mul(L.m, p), L.k)], [div(sub(qq, L.k), L.m), qq]];
  const cr = sub(mul(sub(P[1][0], P[0][0]), sub(P[2][1], P[0][1])), mul(sub(P[2][0], P[0][0]), sub(P[1][1], P[0][1]))); return Q(Math.abs(cr[0]), cr[1] * 2); };
mc('f_box', ({q}) => ({val: boxArea(q)}));
sr('fs_box', ({q}) => ({val: boxArea(q)}));
mc('f_bRange', ({q}) => { const m = q.match(/일차함수 y = (.+?) \+ b의 그래프가 두 점 A\((\S+), (\S+)\), B\((\S+), (\S+)\)[을를] 이은 선분 AB와 만나도록/); const sl = ev(m[1], {x: O});
  const bs = [[m[2], m[3]], [m[4], m[5]]].map(([x, y]) => sub(ev(y), mul(sl, ev(x)))), lo = cmp(bs[0], bs[1]) < 0 ? bs[0] : bs[1], hi = lo === bs[0] ? bs[1] : bs[0];
  return {pred: c => { const r = c.match(/^(\S+) (≤|<) b (≤|<) (\S+)$/); return !!r && r[2] === '≤' && r[3] === '≤' && eq(ev(r[1]), lo) && eq(ev(r[4]), hi); }}; });
V.report(R, 'func');
