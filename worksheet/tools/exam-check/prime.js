// 중1 소인수분해 재검산
const V = require('./v.js'), {Q, ev, eq} = V;
const N = +process.argv[2] || 300;
const R_ = [], mc = (n, f) => R_.push(V.runMC('prime', n, f, N)), sr = (n, f) => R_.push(V.runSR('prime', n, f, N));
const neg = q => /옳지 않은|아닌 것/.test(q);
const n_ = s => +String(s).replace(/,/g, '').replace(/−/g, '-');
const v = s => Number(ev(s)[0]);
const gcd = (a, b) => { while (b) [a, b] = [b, a % b]; return Math.abs(a); }, lcm = (a, b) => a / gcd(a, b) * b;
const isP = n => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
const dcount = n => { let c = 0; for (let d = 1; d <= n; d++) if (n % d === 0) c++; return c; };
const pfs = n => { const o = []; for (let p = 2; p <= n; p++) if (n % p === 0 && isP(p)) o.push(p); return o; };
const fac = n => { const f = {}; for (let p = 2; p * p <= n; p++) while (n % p === 0) { f[p] = (f[p] || 0) + 1; n /= p; } if (n > 1) f[n] = (f[n] || 0) + 1; return f; };
const Qn = x => Q(x);
// 보기(ㄱ, ㄴ, …) 문제: 참인 것들의 이름 목록
function bogi(q, truth) { const lines = q.split('\n').filter(l => /^[ㄱㄴㄷㄹ]\. /.test(l)); const right = lines.filter(l => truth(l.slice(3))).map(l => l[0]).join(', '); return {pred: c => c === right}; }
function tf(q, truth) { if (/보기/.test(q)) return bogi(q, truth); const ng = neg(q); return {pred: c => ng ? !truth(c) : truth(c)}; }
function primeTruth(s) {
  let m;
  if (m = s.match(/^(\d+) 이하의 소수는 (\d+)개이다\.$/)) { let c = 0; for (let i = 2; i <= +m[1]; i++) if (isP(i)) c++; return c === +m[2]; }
  if (m = s.match(/^(\d+)[은는] 짝수이면서 소수이다\.$/)) return +m[1] % 2 === 0 && isP(+m[1]);
  if (m = s.match(/^(\d+)[은는] 소수도 합성수도 아니다\.$/)) return +m[1] === 1;
  if (m = s.match(/^(\d+)[은는] 소수이다\.$/)) return isP(+m[1]);
  if (m = s.match(/^(\d+)의 소인수는 ([\d, ]+)이다\.$/)) return pfs(+m[1]).join(',') === m[2].replace(/ /g, '');
  if (m = s.match(/^가장 작은 소수는 (\d+)이다\.$/)) return +m[1] === 2;
  if (m = s.match(/^가장 작은 합성수는 (\d+)이다\.$/)) return +m[1] === 4;
  if (m = s.match(/^소수의 약수는 (\d+)개이다\.$/)) return +m[1] === 2;
  if (m = s.match(/^합성수의 약수는 (\d+)개 이상이다\.$/)) return +m[1] === 3;
  const fixed = {'두 소수의 곱은 합성수이다.': true, '두 소수의 합은 항상 짝수이다.': false, '모든 소수는 홀수이다.': false, '자연수는 소수와 합성수로 이루어져 있다.': false, '합성수는 모두 짝수이다.': false};
  if (s in fixed) return fixed[s];
  throw new Error('모르는 문장: ' + s);
}
mc('p_tf', ({q}) => tf(q, primeTruth));
mc('p_count', ({q}) => ({val: Qn(q.split('\n')[1].split(', ').map(Number).filter(isP).length)}));
// 거듭제곱 표기: 값이 같은지 (덧셈을 곱셈처럼 쓴 것 등은 값이 달라짐)
mc('p_pow', ({q}) => tf(q, s => { const [l, r] = s.split(' = '); return eq(ev(l), ev(r)); }));
// 소인수분해: 값이 같고, 밑이 모두 서로 다른 소수이며 작은 것부터
const isFactorForm = (c, n) => { const parts = c.split(' × '); const bases = parts.map(p => +p.match(/^\d+/)[0]); return v(c) === n && bases.every(isP) && bases.every((b, i) => !i || b > bases[i - 1]) && parts.every(p => /^\d+[²³⁴⁵⁶⁷⁸⁹]?$/.test(p)); };
mc('p_factor', ({q}) => { const n = +q.match(/^(\d+)[을를] 소인수분해/)[1]; return {pred: c => isFactorForm(c, n)}; });
mc('p_pfs', ({q}) => { const n = +q.match(/^(\d+)의 소인수를/)[1]; return {pred: c => /^[\d, ]+$/.test(c) && c.replace(/ /g, '') === pfs(n).join(',')}; });
mc('p_gcdF', ({q}) => { const m = q.match(/^두 수 (.+?), (.+?)의 (최대공약수|최소공배수)는/); const a = v(m[1]), b = v(m[2]); const t = m[3] === '최대공약수' ? gcd(a, b) : lcm(a, b); return {pred: c => v(c) === t}; });
mc('p_isdiv', ({q}) => { const m = q.match(/^다음 중 (.+?)의 약수(인|가 아닌) 것은/); const n = v(m[1]); const want = m[2] === '인'; return {pred: c => (n % v(c) === 0) === want}; });
mc('p_dcount', ({q}) => ({val: Qn(dcount(v(q.match(/^(.+?)의 약수의 개수는/)[1])))}));
function minA(n, div) { const f = fac(n); let a = 1; for (const p in f) if (f[p] % 2) a *= +p; return a; }
mc('p_square', ({q}) => { const m = q.match(/^(\d+)(?:에|[을를]) 자연수 a(를 곱하여|로 나누어)/); return {val: Qn(minA(+m[1]))}; });
mc('p_gcdN', ({q}) => { const m = q.match(/^[두세] 수 ([\d, ]+)의 (최대공약수|최소공배수)는/); const ns = m[1].split(', ').map(Number); return {val: Qn(ns.reduce(m[2] === '최대공약수' ? gcd : lcm))}; });
mc('p_common', ({q}) => { let m = q.match(/^두 수 (.+?), (.+?)의 공약수의 개수는/); if (m) return {val: Qn(dcount(gcd(v(m[1]), v(m[2]))))};
  m = q.match(/^두 수 (\d+), (\d+)의 공배수 중 (\d+) 이하인 수의 개수는/); return {val: Qn(Math.floor(+m[3] / lcm(+m[1], +m[2])))}; });
mc('pw_share', ({q}) => { const it = [...q.matchAll(/([가-힣]+) (\d+)개/g)].map(m => [m[1], +m[2]]); const G = it.map(x => x[1]).reduce(gcd);
  if (/학생은 몇 명/.test(q)) return {val: Qn(G)}; const w = q.match(/한 학생이 받는 ([가-힣]+)[은는] 몇 개/)[1]; return {val: Qn(it.find(x => x[0] === w)[1] / G)}; });
mc('pw_gear', ({q}) => { const m = q.match(/각각 (\d+)개, (\d+)개인/); const L = lcm(+m[1], +m[2]); return {val: Qn(/톱니바퀴 A가 몇 바퀴/.test(q) ? L / +m[1] : L / +m[2])}; });
const toMin = s => { const m = s.match(/^(오전|오후) (\d+)시(?: (\d+)분)?$/); if (!m) throw new Error('시각 ' + s); let h = +m[2] % 12; if (m[1] === '오후') h += 12; return h * 60 + (+m[3] || 0); };
mc('pw_bus', ({q}) => { const m = q.match(/A 버스는 (\d+)분마다, B 버스는 (\d+)분마다 출발한다\. ((?:오전|오후) \d+시(?: \d+분)?)에/); const t = toMin(m[3]) + lcm(+m[1], +m[2]); return {pred: c => toMin(c) === t}; });
mc('p_dcountX', ({q}) => { const m = q.match(/^(\d+)\^\(a\) × (\d+)([²³⁴⁵]?)의 약수의 개수가 (\d+)개/); const k = m[3] ? '²³⁴⁵'.indexOf(m[3]) + 2 : 1; const a = +m[4] / (k + 1) - 1; if (a !== Math.round(a) || a < 1) throw new Error('a 없음'); return {val: Qn(a)}; });
mc('p_squareB', ({q}) => { const n = +q.match(/^(\d+) × a = b²/)[1]; const a = minA(n); return {val: Qn(a + Math.round(Math.sqrt(n * a)))}; });
mc('p_GL', ({q}) => { const m = q.match(/^두 자연수 (\d+), B의 최대공약수가 (\d+), 최소공배수가 (\d+)일 때/); const B = +m[2] * +m[3] / +m[1]; if (gcd(+m[1], B) !== +m[2] || lcm(+m[1], B) !== +m[3]) throw new Error('B 없음'); return {val: Qn(B)}; });
mc('p_expo', ({q}) => { const m = q.match(/^두 수 (.+?), (.+?)의 최대공약수가 (.+?), 최소공배수가 (.+?)일 때/); const G = v(m[3]), L = v(m[4]); const h = [];
  for (let a = 1; a <= 9; a++) for (let b = 1; b <= 9; b++) { const A = v(m[1].replace('^(a)', '^(' + a + ')')), B = v(m[2].replace('^(b)', '^(' + b + ')')); if (gcd(A, B) === G && lcm(A, B) === L) h.push(a + b); }
  if (h.length !== 1) throw new Error('a, b 개수 ' + h.length); return {val: Qn(h[0])}; });
mc('p_frac', ({q}) => { const m = q.match(/^두 분수 \{(\d+)\|(\d+)\}, \{(\d+)\|(\d+)\}의 어느 것에/); return {val: Q(lcm(+m[2], +m[4]), gcd(+m[1], +m[3]))}; });
const remFn = conds => { let best = 0; for (let n = 2; n <= 1000; n++) if (conds.every(([A, r, short]) => short ? (A + r) % n === 0 && r < n : A % n === r && r < n)) best = n; if (!best) throw new Error('없음'); return best; };
const remConds = q => [...q.matchAll(/(\d+)[을를] 나누면 (?:(\d+)[이가] (남|부족)|(나누어떨어))/g)].map(m => m[4] ? [+m[1], 0, false] : [+m[1], +m[2], m[3] === '부족']);
mc('p_rem', ({q}) => ({val: Qn(remFn(remConds(q)))}));
mc('pw_tile', ({q}) => { let m;
  if (m = q.match(/가로의 길이가 (\d+) cm, 세로의 길이가 (\d+) cm인 직사각형 모양의 벽에/)) { const G = gcd(+m[1], +m[2]); return {val: Qn(m[1] / G * (m[2] / G))}; }
  if (m = q.match(/가로의 길이가 (\d+) m, 세로의 길이가 (\d+) m인 직사각형 모양의 땅의 둘레에/)) { const G = gcd(+m[1], +m[2]); return {val: Qn(2 * (+m[1] + +m[2]) / G)}; }
  m = q.match(/각각 (\d+) cm, (\d+) cm, (\d+) cm인 직육면체 모양의 나무 토막/); const G = gcd(gcd(+m[1], +m[2]), +m[3]); return {val: Qn(m[1] / G * (m[2] / G) * (m[3] / G))}; });
const cube = q => { const m = q.match(/각각 (\d+) cm, (\d+) cm, (\d+) cm인 직육면체 모양의 벽돌/); const L = lcm(lcm(+m[1], +m[2]), +m[3]); return [L, L / m[1] * (L / m[2]) * (L / m[3])]; };
mc('pw_cube', ({q}) => ({val: Qn(cube(q)[1])}));
// 서술형
sr('ps_square', ({q}) => { const n = +q.match(/^(\d+)에 가장 작은/)[1]; const a = minA(n); return {same: s => s === 'a = ' + a + ', b = ' + Math.round(Math.sqrt(n * a)), show: a}; });
sr('ps_share', ({q}) => { const m = q.match(/연필 (\d+)자루, 공책 (\d+)권, 지우개 (\d+)개를 .*연필은 (\d+)자루가 남고, 공책은 (\d+)권이 부족/); const P = +m[1] - +m[4], Qq = +m[2] + +m[5], R = +m[3];
  let best = 0; for (let n = 1; n <= 500; n++) if (P % n === 0 && Qq % n === 0 && R % n === 0 && n > +m[4] && n > +m[5]) best = n; return {val: Qn(best)}; });
sr('ps_gear', ({q}) => { const m = q.match(/각각 (\d+)개, (\d+)개인/); const L = lcm(+m[1], +m[2]); return {same: s => s === 'A ' + L / m[1] + '바퀴, B ' + L / m[2] + '바퀴', show: L}; });
sr('ps_cube', ({q}) => { const [L, n] = cube(q); return {same: s => s === L + ' cm, ' + n + '개', show: L + ',' + n}; });
sr('ps_GL', ({q}) => { const m = q.match(/최대공약수가 (\d+)이고 최소공배수가 (\d+)일 때/); const h = []; for (let A = 10; A < 100; A++) for (let B = A + 1; B < 100; B++) if (gcd(A, B) === +m[1] && lcm(A, B) === +m[2]) h.push([A, B]);
  if (h.length !== 1) throw new Error('쌍 개수 ' + h.length); return {same: s => s === 'A = ' + h[0][0] + ', B = ' + h[0][1], show: h[0].join(',')}; });
sr('ps_rem', ({q}) => ({val: Qn(remFn(remConds(q)))}));
V.report(R_, 'prime');
