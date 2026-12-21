// 중1 문자와 식 재검산
const V = require('./v.js'), S = require('./sym.js'), {R, ev, same} = S;
const N = +process.argv[2] || 300;
const R_ = [], mc = (n, f) => R_.push(V.runMC('expr', n, f, N)), sr = (n, f) => R_.push(V.runSR('expr', n, f, N));
const neg = q => /옳지 않은|아닌 것/.test(q);
const J = '[을를이가와과은는]';
const num = r => S.toQ(r);
const sm = (a, b) => { try { return same(a, b); } catch (e) { return false; } };
function bogi(q, truth) { const lines = q.split('\n').filter(l => /^[ㄱㄴㄷㄹ]\. /.test(l)); const right = lines.filter(l => truth(l.slice(3))).map(l => l[0]).join(', '); return {pred: c => c === right}; }
function tf(q, truth) { if (/보기/.test(q)) return bogi(q, truth); const ng = neg(q); return {pred: c => ng ? !truth(c) : truth(c)}; }
const X = v => ({x: R(v)});
// x에 대한 일차식의 (계수, 상수항)
function linCo(e) { const c = ev(e, X(0)), a = S.sub(ev(e, X(1)), c); if (!S.eq(S.sub(ev(e, X(2)), c), S.mul(a, R(2)))) throw new Error('일차식 아님 ' + e); return [a, c]; }
const qv = s => V.ev(s);
// 곱셈·나눗셈 기호 생략: 값이 같고 오른쪽에 ×, ÷가 없어야 함
mc('e_omit', ({q}) => tf(q, c => { const [l, r] = c.split(' = '); return !/[×÷]/.test(r) && !/(^|[^\d.])1[a-z]/.test(r) && sm(l, r); }));
function writeTruth(s) {
  let m; const coefOf = (t, v) => { const e = t.replace(/원$|분$|시간$| g$| cm$/, ''); return ev(e, {[v]: R(1), b: R(0)}); };
  if (m = s.match(/^a시간 b분은 \((.+)\)분이다\.$/)) return sm(m[1], '60a + b');
  if (m = s.match(/^a원의 (\d+)%는 (.+)원이다\.$/)) return sm(m[2], '{' + m[1] + '|100}a');
  if (m = s.match(/^x km의 거리를 시속 (\d+) km로 갈 때 걸리는 시간은 (.+)시간이다\.$/)) return sm(m[2], '{x|' + m[1] + '}');
  if (m = s.match(/^x의 (\d+)배보다 (\d+)만큼 작은 수는 (.+)이다\.$/)) return sm(m[3], m[1] + 'x - ' + m[2]);
  if (m = s.match(/^농도가 a%인 소금물 (\d+) g에 들어 있는 소금의 양은 (.+) g이다\.$/)) return sm(m[2], '{' + m[1] + '|100}a');
  if (m = s.match(/^십의 자리의 숫자가 a, 일의 자리의 숫자가 b인 두 자리 자연수는 (.+)이다\.$/)) return sm(m[1], '10a + b');
  if (m = s.match(/^정가가 x원인 물건을 (\d+)% 할인한 가격은 (.+)원이다\.$/)) return sm(m[2], 'x - {' + m[1] + '|100}x');
  if (m = s.match(/^한 개에 a원인 과자 (\d+)개의 가격은 (.+)원이다\.$/)) return sm(m[2], m[1] + 'a');
  if (m = s.match(/^한 변의 길이가 a cm인 정사각형의 둘레의 길이는 (.+) cm이다\.$/)) return sm(m[1], '4a');
  throw new Error('모르는 문장: ' + s);
}
mc('e_write', ({q}) => tf(q, writeTruth));
const valQ = ({q}) => { const m = q.match(/^([xa]) = (.+?), ([yb]) = (.+?)일 때, (.+?)의 값/); return {val: num(ev(m[5], {[m[1]]: ev(m[2]), [m[3]]: ev(m[4])}))}; };
mc('e_val', valQ); mc('e_valFrac', valQ);
function termsTruth(P) {
  const f = (x, y) => ev(P, {x: R(x), y: R(y)}); const c = f(0, 0), cy = S.sub(f(0, 1), c), f1 = f(1, 0), fm = f(-1, 0);
  const a2 = S.sub(S.div(S.add(f1, fm), R(2)), c), a1 = S.div(S.sub(f1, fm), R(2));
  const deg = a2[0] !== 0n ? 2 : 1, cnt = [a2, a1, cy, c].filter(z => z[0] !== 0n).length;
  return s => { let m;
    if (m = s.match(/^x²의 계수는 (.+)이다\.$/)) return S.eq(ev(m[1]), a2);
    if (m = s.match(/^x의 계수는 (.+)이다\.$/)) return S.eq(ev(m[1]), a1);
    if (m = s.match(/^y의 계수는 (.+)이다\.$/)) return S.eq(ev(m[1]), cy);
    if (m = s.match(/^상수항은 (.+)이다\.$/)) return S.eq(ev(m[1]), c);
    if (m = s.match(/^다항식의 차수는 (\d+)이다\.$/)) return +m[1] === deg;
    if (m = s.match(/^항은 (\d+)개이다\.$/)) return +m[1] === cnt;
    if (s === 'x에 대한 이차식이다.') return deg === 2;
    if (s === '일차식이다.') return deg === 1;
    if (s === '일차식이 아니다.') return deg !== 1;
    throw new Error('모르는 문장: ' + s); }; }
mc('e_terms', ({q}) => tf(q, termsTruth(q.match(/^다항식 (.+?)에 대한 설명/)[1])));
const isLin = e => { if (/\|x\}/.test(e)) return false; const v = [0, 1, 2, 3].map(k => ev(e, X(k))); const d1 = S.sub(v[1], v[0]); return d1[0] !== 0n && S.eq(S.sub(v[2], v[1]), d1) && S.eq(S.sub(v[3], v[2]), d1); };
mc('e_islin', ({q}) => tf(q.replace('일차식인 것은', '일차식인 것은'), isLin));
// 동류항: 두 항의 비가 어디서나 같음
const like = c => { const [A, B] = c.split(', '); let r0 = null; for (const p of S.PTS) { const r = S.div(ev(A, p), ev(B, p)); if (r0 && !S.eq(r, r0)) return false; r0 = r; } return true; };
mc('e_like', ({q}) => tf(q, like));
const simp = ({q}) => { const e = q.match(new RegExp('^(.+?)' + J + ' 간단히 하면'))[1]; return {same: c => sm(c, e)}; };
['e_simp', 'e_frac', 'e_div'].forEach(n => mc(n, simp));
mc('e_coef', ({q}) => { const m = q.match(new RegExp('^(.+?)' + J + ' 간단히 하였을 때, x의 계수를 a, 상수항을 b라 하자\\. (.+?)의 값은')); const [a, b] = linCo(m[1]); return {val: num(ev(m[2], {a, b}))}; });
const subAB = q => { const m = q.match(/^A = (.+?), B = (.+?)일 때, (.+?)[을를] x에 대한 식으로/); return m[3].replace(/A/g, '(' + m[1] + ')').replace(/B/g, '(' + m[2] + ')'); };
mc('e_AB', ({q}) => { const e = subAB(q); return {same: c => sm(c, e)}; });
mc('e_box', ({q}) => { const [l, r] = q.split('\n')[1].split(' = '); return {pred: c => sm(l.replace('□', '(' + c + ')'), r)}; });
mc('e_formula', ({q}) => { let m;
  if (m = q.match(/길이가 (\d+) cm인 용수철에 .*길이가 ([\d.]+) cm씩 늘어난다\..*추를 (\d+)개 달았을 때/)) return {val: V.add(V.Q(+m[1]), V.mul(qv(m[2]), V.Q(+m[3])))};
  if (m = q.match(/기본요금 ([\d,]+)원에 (\d+)분마다 ([\d,]+)원씩 더해진다\..*, ([\d,]+)분 동안 주차했을 때/)) return {val: V.add(qv(m[1]), V.mul(V.div(qv(m[4]), qv(m[2])), qv(m[3])))};
  m = q.match(/지면의 기온이 (\d+)°C이고, 지면에서 ([\d,]+) m 높아질 때마다 기온이 ([\d.]+)°C씩 내려간다\..*높이가 ([\d,]+) m인 곳의 기온은/); return {val: V.sub(qv(m[1]), V.mul(V.div(qv(m[4]), qv(m[2])), qv(m[3])))}; });
mc('e_shape', ({q}) => { if (/사다리꼴/.test(q)) return {pred: c => c === '{(a + b)h|2} cm²'}; const k = +q.match(/가로의 길이보다 (\d+) cm 더 긴/)[1]; return {pred: c => c === '(4x + ' + 2 * k + ') cm'}; });
const wrong = q => { const m = q.match(new RegExp('^어떤 다항식에 (.+?)' + J + ' (빼야|더해야) 할 것을 잘못하여 (더했|뺐)더니 (.+?)' + J + ' 되었다')); return m[2] === '빼야' ? '(' + m[4] + ') - 2(' + m[1] + ')' : '(' + m[4] + ') + 2(' + m[1] + ')'; };
mc('e_wrong', ({q}) => { const e = wrong(q); return {same: c => sm(c, e)}; });
// 성냥개비: 정삼각형 2n + 1, 정사각형 3n + 1, 정육각형 5n + 1
const PAT = {'정삼각형': 2, '정사각형': 3, '정육각형': 5};
mc('e_pattern', ({q}) => { const k = PAT[q.match(/(정[가-힣]+형) 모양/)[1]]; const m = q.match(/(정[가-힣]+형) (\d+)개를 만드는 데 필요한 성냥개비는 몇 개/);
  if (m) return {val: V.Q(k * +m[2] + 1)}; return {same: c => sm(c, k + 'n + 1')}; });
mc('e_cond', ({q}) => { const m = q.match(/^(.+?)[을를] 간단히 하였더니 (.+?)[이가] 되었다\. 상수 a, b에 대하여 (.+?)의 값은/); const h = [];
  for (let a = -40; a <= 40; a++) for (let b = -60; b <= 60; b++) { const env = {a: R(a), b: R(b)}; if ([0, 1].every(x => S.eq(ev(m[1], {...env, x: R(x)}), ev(m[2], {x: R(x)})))) h.push(env); }
  if (h.length !== 1) throw new Error('a, b 개수 ' + h.length); return {val: num(ev(m[3], h[0]))}; });
// 서술형
sr('es_frac', ({q}) => { const e = q.split('\n')[1]; return {same: a => sm(a, e), show: e}; });
sr('es_wrong', ({q}) => { const e = wrong(q); return {same: a => sm(a, e), show: e}; });
sr('es_AB', ({q}) => { const e = subAB(q); return {same: a => sm(a, e), show: e}; });
sr('es_val', valQ);
sr('es_pattern', ({q}) => { const k = PAT[q.match(/(정[가-힣]+형) 모양/)[1]], n = +q.match(/성냥개비 (\d+)개를 모두/)[1]; return {val: V.Q((n - 1) / k)}; });
sr('es_cond', ({q}) => { const [a, b] = linCo(q.match(new RegExp('^(.+?)' + J + ' 간단히 하였을 때'))[1]); return {val: num(S.add(a, b))}; });
V.report(R_, 'expr');
