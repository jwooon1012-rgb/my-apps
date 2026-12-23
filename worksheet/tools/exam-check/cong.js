// 중1 작도와 합동 재검산
const V = require('./v.js'), Gf = require('./gfig.js'), {Q} = V;
const N = +process.argv[2] || 300;
const R_ = [], mc = (n, f) => R_.push(V.runMC('cong', n, f, N)), sr = (n, f) => R_.push(V.runSR('cong', n, f, N));
const svg0 = raw => V.svgs(raw)[0] || '';
const pts = raw => { const o = {}; for (const m of svg0(raw).matchAll(/<text class="gn" data-p="([^"]+)"[^>]*>([A-Z])<\/text>/g)) o[m[2]] = m[1].split(',').map(Number); return o; };
const d2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const ang = (P, A, B, C) => { const a = [P[A][0] - P[B][0], P[A][1] - P[B][1]], c = [P[C][0] - P[B][0], P[C][1] - P[B][1]]; return Math.acos((a[0] * c[0] + a[1] * c[1]) / Math.hypot(...a) / Math.hypot(...c)) * 180 / Math.PI; };
// 삼각형이 하나로 정해지는지 (변·각을 직접 따져요)
function unique(s) {
  const S = {}, A = {};
  for (const m of s.matchAll(/([A-C]{2}) = (\d+) cm/g)) S[m[1].split('').sort().join('')] = +m[2];
  for (const m of s.matchAll(/∠([A-C]) = (\d+)°/g)) A[m[1]] = +m[2];
  const sk = Object.keys(S), ak = Object.keys(A);
  if (ak.length === 3) return false; // 세 각: 크기가 안 정해짐
  if (ak.length === 2) { const t = ak.reduce((x, k) => x + A[k], 0); return sk.length >= 1 && t < 180; }
  if (sk.length === 3) { const [a, b, c] = Object.values(S).sort((x, y) => x - y); return c < a + b; }
  if (sk.length === 2 && ak.length === 1) {
    const k = ak[0], inc = sk.every(e => e.includes(k)); if (inc) return A[k] < 180;
    // 끼인각이 아닌 각: 각의 맞은편 변(opp)과 이웃한 변(adj)로 따져요 (사인법칙)
    const opp = sk.find(e => !e.includes(k)), adj = sk.find(e => e.includes(k)), th = A[k] * Math.PI / 180;
    if (A[k] >= 90) return S[opp] > S[adj];
    if (S[opp] >= S[adj]) return true;
    return Math.abs(S[adj] * Math.sin(th) - S[opp]) < 1e-9; // 직각삼각형 하나뿐인 경우
  }
  throw new Error('조건 모양 모름 ' + s);
}
mc('c_det', ({q}) => { const want = !/정해지지 않는/.test(q); return {pred: c => unique(c) === want}; });
// 합동 조건: 대응변·대응각이 맞는지 보고 SSS, SAS, ASA(두 각과 한 변) 판단
const CS = {AB: 'DE', BC: 'EF', CA: 'FD', AC: 'DF'}, CA_ = {A: 'D', B: 'E', C: 'F'};
function parseConds(t) {
  const out = [];
  for (const m of t.matchAll(/([A-C]{2}) = ([D-F]{2})/g)) { const s = m[1].split('').sort().join(''), r = m[2].split('').sort().join(''); const ok = CS[m[1]] && CS[m[1]].split('').sort().join('') === r; out.push(ok ? 's' + s : 'bad'); }
  for (const m of t.matchAll(/∠([A-C]) = ∠([D-F])/g)) out.push(CA_[m[1]] === m[2] ? 'a' + m[1] : 'bad');
  return out;
}
function congName(cs) {
  if (cs.includes('bad')) return '';
  const s = [...new Set(cs.filter(c => c[0] === 's').map(c => c.slice(1)))], a = [...new Set(cs.filter(c => c[0] === 'a').map(c => c.slice(1)))];
  if (s.length === 3) return 'SSS 합동';
  if (s.length === 2) { const k = ['A', 'B', 'C'].find(v => s.every(e => e.includes(v))); if (a.includes(k)) return 'SAS 합동'; }
  if (s.length >= 1 && a.length >= 2) return 'ASA 합동';
  return '';
}
mc('c_which', ({q}) => { const t = q.match(/△DEF에서 (.+?)일 때/)[1]; const r = congName(parseConds(t)) || '합동이라고 할 수 없다'; return {pred: c => c === r}; });
mc('c_add', ({q}) => { const t = q.match(/△DEF에서 (.+?)일 때/)[1], g = parseConds(t); if (congName(g)) throw new Error('이미 합동');
  return {pred: c => !!congName(g.concat(parseConds(c)))}; });
// 세 변
const triOK = (a, b, c) => { const m = Math.max(a, b, c); return m < a + b + c - m; };
mc('c_side', ({q}) => { const can = /될 수 있는/.test(q); return {pred: c => { const [a, b, d] = c.match(/\d+/g).map(Number); return triOK(a, b, d) === can; }}; });
function range(q) {
  let m = q.match(/세 변의 길이가 (\d+) cm, (\d+) cm, x cm인 삼각형/);
  if (m) { const a = +m[1], b = +m[2]; let n = 0; for (let x = 1; x < 100; x++) if (triOK(a, b, x)) n++; return n; }
  m = q.match(/세 변의 길이가 (.+?)인 삼각형이 있다\. x의 값이 될 수 있는 (가장 작은 자연수|자연수의 개수)/);
  const ss = m[1].split(', ').map(s => s.replace(/ cm$/, '').replace(/^\((.*)\)$/, '$1'));
  const ok = x => { const v = ss.map(s => V.ev(s, {x: Q(x)})).map(q => q[0] / q[1]); return v.every(t => t > 0) && triOK(...v); };
  if (m[2] === '가장 작은 자연수') { for (let x = 1; x < 200; x++) if (ok(x)) return x; throw new Error('없음'); }
  let n = 0; for (let x = 1; x < 200; x++) if (ok(x)) n++; return n;
}
mc('c_range', ({q}) => ({val: Q(range(q))}));
sr('sr_c_range', ({q}) => ({val: Q(range(q))}));
mc('c_sticks', ({q}) => { const L = q.match(/길이가 (.+?)인 막대/)[1].match(/\d+/g).map(Number); let n = 0;
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) for (let k = j + 1; k < L.length; k++) if (triOK(L[i], L[j], L[k])) n++; return {val: Q(n)}; });
// 합동인 두 사각형: 이름의 순서로 대응을 찾고, 그림의 변 글자·각 표시를 읽어요
mc('c_corr', ({q, raw}) => {
  const m = q.match(/사각형 ([A-Z]{4}) ≡ 사각형 ([A-Z]{4})/), L = m[1], R = m[2], P = pts(raw);
  const near = p => Object.keys(P).find(k => d2(P[k], p) < 1e-3);
  const sides = [...svg0(raw).matchAll(/<text class="gsl" data-p="([^"]+)"[^>]*>(.*?)<\/text>/g)].map(s => { const pp = s[1].split(' ').map(t => t.split(',').map(Number)); return {e: [near(pp[0]), near(pp[1])], l: s[2].replace(/<[^>]+>/g, '')}; });
  const ms = Gf.marks(raw); Gf.checkNums(ms);
  const corr = c => L[R.indexOf(c)] || R[L.indexOf(c)];
  // x: 오른쪽 도형의 변 x cm ↔ 왼쪽 도형의 대응변의 길이
  const xs = sides.find(s => /^x/.test(s.l)); const ce = xs.e.map(corr); const src = sides.find(s => s.e.every(v => ce.includes(v)));
  if (!src) throw new Error('대응변 글자 없음'); const x = +src.l.match(/\d+/)[0];
  // y: 표시된 꼭짓점의 대응각 → 다른 도형에서 직접 표시된 각이거나, 360°에서 나머지를 빼서 구해요
  const ym = ms.find(t => /^y/.test(t.l)), yv = corr(near(ym.v)), side = L.includes(yv) ? L : R;
  const at = {}; ms.forEach(t => { const k = near(t.v); if (k && /^\d+°$/.test(t.l)) at[k] = +t.l.match(/\d+/)[0]; });
  // 대응하는 꼭짓점끼리 아는 각을 모아요
  const known = {}; for (const k in at) { known[k] = at[k]; known[corr(k)] = at[k]; }
  let y = known[yv]; if (y === undefined) { const others = side.split('').filter(v => v !== yv); if (others.some(v => known[v] === undefined)) throw new Error('각을 모름'); y = 360 - others.reduce((s, v) => s + known[v], 0); }
  return {val: Q(x + y)};
});
// 정사각형 / 정삼각형: 조건을 그림에서 확인하고 ∠x를 재요
function sqCheck(q, raw) { const P = pts(raw); const s = d2(P.A, P.B); ['BC', 'CD', 'DA'].forEach(e => { if (Math.abs(d2(P[e[0]], P[e[1]]) - s) > 1e-3) throw new Error('정사각형 아님'); });
  if (Math.abs(ang(P, 'A', 'B', 'C') - 90) > 1e-3) throw new Error('직각 아님'); if (Math.abs(d2(P.B, P.E) - d2(P.C, P.F)) > 1e-3) throw new Error('BE ≠ CF'); }
function eqCheck(q, raw) { const P = pts(raw); [['A', 'B', 'C'], ['E', 'C', 'D']].forEach(([a, b, c]) => { const s = d2(P[a], P[b]); if (Math.abs(d2(P[b], P[c]) - s) > 1e-3 || Math.abs(d2(P[c], P[a]) - s) > 1e-3) throw new Error('정삼각형 아님'); });
  if (Math.abs(ang(P, 'B', 'C', 'D') - 180) > 1e-3) throw new Error('B, C, D가 한 직선 위가 아님'); }
const figX = chk => ({q, raw}) => { chk(q, raw); return {val: Gf.QI(Gf.solveFig(q, raw))}; };
mc('c_sq', figX(sqCheck)); sr('sr_c_sq', figX(sqCheck)); mc('c_eqtri', figX(eqCheck)); sr('sr_c_eqtri', figX(eqCheck));
const TRUTH = {
  '작도할 때는 눈금 없는 자와 컴퍼스만 사용한다.': 1, '선분의 길이를 다른 직선 위로 옮길 때는 컴퍼스를 사용한다.': 1, '선분의 길이를 옮길 때는 자의 눈금을 사용한다.': 0,
  '두 점을 연결하는 선분을 그릴 때는 눈금 없는 자를 사용한다.': 1, '크기가 같은 각을 작도할 때는 각도기를 사용한다.': 0, '크기가 같은 각의 작도를 이용하면 평행선을 작도할 수 있다.': 1,
  '두 변의 길이와 그 끼인각의 크기가 주어지면 삼각형을 하나로 작도할 수 있다.': 1, '세 각의 크기가 주어지면 삼각형을 하나로 작도할 수 있다.': 0, '한 변의 길이와 그 양 끝 각의 크기가 주어지면 삼각형을 하나로 작도할 수 있다.': 1};
mc('c_tool', ({q}) => { const ng = /옳지 않은/.test(q); return {pred: c => { if (!(c in TRUTH)) throw new Error('모르는 문장 ' + c); return ng ? !TRUTH[c] : !!TRUTH[c]; }}; });
V.report(R_, 'cong');
