// 중3 삼각비 재검산: 그림의 각·길이를 직접 재거나(gm3.js), 글의 값으로 삼각비를 소수로 계산해 답을 따로 구해요.
const V = require('./v.js'), H = require('./gm3.js'), Gf = require('./gfig.js');
const N = +process.argv[2] || 300;
const R_ = [], mc = (n, f) => R_.push(V.runMC('trig', n, f, N)), sr = (n, f) => R_.push(V.runSR('trig', n, f, N));
const D = H.D;
// 묻는 것: 문장 끝("…의 값은?", "…을 구하는 과정을 쓰고 답을 구하세요.") 바로 앞
const ask = q => q.replace(/\s*\[그림\]\s*$/, '').replace(/\s*\(단,[^)]*\)\s*$/, '').replace(/(은|는)\?$|(을|를) 구하는 과정을 쓰고 답을 구하세요\.$/, '');
const exprOf = q => { const a = ask(q), m = a.match(/(?:에서|때,) ([^,]+?)의 값$/) || a.match(/^([^,]+?)의 값$/); if (!m) throw new Error('식을 못 찾음'); return m[1]; };

// 직각삼각형 그림에서 sin A, cos B …: 각은 그림의 세 점으로 재요
const triAng = F => a => { const o = { A: 'BAC', B: 'ABC', C: 'ACB' }[a]; if (!o) throw new Error('각 ' + a); return H.angN(F, o); };
const defFig = ({q, raw}) => { const {F, s} = H.read(q, raw); if (!s) throw new Error('배율 없음'); return H.near(H.evalTrig(exprOf(q), triAng(F))); };
mc('r_def', defFig); sr('sr_r_def1', defFig);
// 한 삼각비의 값이 주어질 때: 그 값으로 A를 구해 묻는 식을 계산
const one = ({q}) => {
  const m = q.match(/(sin|cos|tan) A = (.+?)일 때, (.+?)의 값/); if (!m) throw new Error('모양');
  const v = V.fev(m[2]), A = m[1] === 'sin' ? Math.asin(v) : m[1] === 'cos' ? Math.acos(v) : Math.atan(v);
  if (!(A > 0 && A < Math.PI / 2)) throw new Error('예각이 아님');
  return {f: H.evalTrig(m[3], () => A / D)};
};
mc('r_one', one); mc('r_one1', one); sr('sr_r_one1', one);
// 특수각의 삼각비 식
const sp = ({q}) => ({f: H.evalTrig(exprOf(q), a => { const m = a.match(/^(\d+)°$/); if (!m) throw new Error('각 ' + a); return +m[1]; })});
['r_sp', 'r_sp1', 'r_sp2'].forEach(n => mc(n, sp));
// 그림의 x, y 길이: 숫자 길이 글자의 배율로 재요
const xy = ({q, raw}) => {
  const {F, s} = H.read(q, raw); if (!s) throw new Error('배율 없음');
  const vars = {}; for (const L of F.labs) { const m = L.t.match(/^([xy]) (cm|m)$/); if (m) vars[m[1]] = H.dist(L.p[0], L.p[1]) * s; }
  const e = exprOf(q); return H.near(V.fev(e, vars));
};
mc('r_spx', xy); mc('r_spx1', xy); sr('sr_r_spx1', xy);
// 삼각비의 값으로 각 구하기: 범위 안의 정수 각을 모두 넣어 봐요 (꼭 하나만 맞아야 해요)
mc('r_spang', ({q}) => {
  const m = q.match(/^(.+?) = (.+?)일 때, x의 크기는\? \(단, (\d+)° < x < (\d+)°\)/); if (!m) throw new Error('모양');
  const rhs = V.fev(m[2]), hit = [];
  for (let x = +m[3] + 1; x < +m[4]; x++) {
    const lhs = H.evalTrig(m[1], a => V.fev(a.replace(/[()°]/g, ' ').replace(/x/g, '(' + x + ')')));
    if (Math.abs(lhs - rhs) < 1e-9) hit.push(x);
  }
  if (hit.length !== 1) throw new Error('답이 ' + hit.length + '개');
  return {val: V.Q(hit[0])};
});
// 삼각비의 표: 표의 값이 실제 삼각비(넷째 자리 반올림)와 맞는지 확인하고, 표로 답을 구해요
mc('r_table', ({q, raw}) => {
  const rows = [...raw.matchAll(/<tr><td>(\d+)°<\/td><td>([\d.]+)<\/td><td>([\d.]+)<\/td><td>([\d.]+)<\/td><\/tr>/g)].map(m => ({a: +m[1], sin: m[2], cos: m[3], tan: m[4]}));
  if (rows.length !== 3) throw new Error('표 없음');
  for (const r of rows) for (const f of ['sin', 'cos', 'tan']) if (Math.abs(+r[f] - H.TRIG[f](r.a * D)) > 5.01e-5) throw new Error('표의 값이 틀림 ' + f + ' ' + r.a);
  let m = q.match(/(sin|cos|tan) x = ([\d.]+)(?:을|를) 만족하는 x의 크기/);
  if (m) { const r = rows.filter(r => r[m[1]] === m[2]); if (r.length !== 1) throw new Error('표에서 못 찾음'); return {val: V.Q(r[0].a)}; }
  if (!/x의 값/.test(q)) throw new Error('모양');
  const {F, ms, s} = H.read(q, raw);
  const xl = F.labs.find(L => /^x (cm|m)$/.test(L.t)), nl = F.labs.find(L => H.labVal(L.t) !== null);
  const mk = ms.find(k => /^\d+°$/.test(k.l)); if (!xl || !nl || !mk) throw new Error('그림 글자 없음');
  const a = Math.round(mk.deg), row = rows.find(r => r.a === a); if (!row) throw new Error('표에 없는 각 ' + a);
  // 잰 비 (x ÷ 주어진 길이)가 표의 어느 삼각비와 같은지 찾아, 표의 값(네 자리 소수)으로 답을 정확히 계산
  const ratio = H.dist(xl.p[0], xl.p[1]) / H.dist(nl.p[0], nl.p[1]), n = H.labVal(nl.t);
  const fs = ['sin', 'cos', 'tan'].filter(f => H.close(ratio, H.TRIG[f](a * D), 1e-3));
  if (fs.length !== 1) throw new Error('어느 삼각비인지 모름 ' + ratio);
  return {val: V.mul(V.Q(n), V.rd(row[fs[0]]))};
});
// 반지름이 1인 사분원: 각 x(중심)·y(점 A)를 그림에서 재고, 묻는 삼각비와 길이가 같은 선분을 찾아요
mc('r_unit', ({q, raw}) => {
  const {F, ms} = H.read(q, raw), m = q.match(/(sin|cos|tan) ([xy])의 값과 같은 선분/); if (!m) throw new Error('모양');
  const k = ms.find(t => t.l === m[2]); if (!k) throw new Error('각 표시 없음');
  const r = H.len(F, 'OD'); if (!H.close(H.len(F, 'OA'), r, 1e-3)) throw new Error('A가 원 위에 없음');
  const v = H.TRIG[m[1]](k.deg * D);
  return {pred: c => { if (!/^[A-Z]{2}$/.test(c)) throw new Error('선분 아님 ' + c); return H.close(H.len(F, c) / r, v, 1e-3); }};
});
// 높이 구하기: 글의 값으로 따로 계산 (tan 값이 주어지면 그 값으로)
mc('r_height', ({q, raw}) => {
  H.read(q, raw); let m;
  if (m = q.match(/연줄의 길이가 (\d+) m이고 연줄이 지면과 이루는 각의 크기가 (\d+)°일 때, 지면으로부터 연까지의 높이/)) return H.near(+m[1] * Math.sin(+m[2] * D));
  m = q.match(/에서 (\d+) m 떨어진 지점 C에서 .+?의 꼭대기 A를 올려다본 각의 크기가 (\d+)°였다\.(?: 눈의 높이가 ([\d.]+) m일 때,)?(?: \(단, tan (\d+)° = ([\d.]+)(?:으로|로) 계산한다\.\))? .+?의 높이/);
  if (!m) throw new Error('모양');
  const d = +m[1], th = +m[2], e = m[3] ? V.rd(m[3]) : V.Q(0);
  if (m[5]) { if (+m[4] !== th || Math.abs(+m[5] - Math.tan(th * D)) > 0.0051) throw new Error('주어진 tan 값이 틀림'); return {val: V.add(V.mul(V.Q(d), V.rd(m[5])), e)}; }
  return H.near(d * Math.tan(th * D) + e[0] / e[1]);
});
// 그림에서 길이·넓이를 직접 재요
const figLen = ({q, raw}) => {
  const {F, s} = H.read(q, raw); if (!s) throw new Error('배율 없음');
  const a = ask(q); let m;
  if (m = a.match(/(?:△|평행사변형 |사각형 )([A-Z]{3,4})의 넓이$/)) return H.near(H.area(F, m[1]) * s * s);
  if (m = a.match(/(?:^|[^A-Z])([A-Z]{2})의 길이$/)) return H.near(H.len(F, m[1]) * s);
  if (/x의 값$/.test(a)) { // 넓이가 주어지고 변의 길이 x를 구해요: 주어진 넓이도 그림과 맞아야 해요
    const g = q.match(/(△|평행사변형 )([A-Z]{3,4})의 넓이가 (.+?) cm²일 때/); if (!g) throw new Error('모양');
    if (!H.close(H.area(F, g[2]) * s * s, V.fev(g[3]))) throw new Error('넓이가 그림과 다름');
    const xl = F.labs.find(L => /^x cm$/.test(L.t)); return H.near(H.dist(xl.p[0], xl.p[1]) * s);
  }
  throw new Error('묻는 것을 모름');
};
['r_area', 'r_two', 'r_side', 'r_area1'].forEach(n => mc(n, figLen));
['sr_r_two', 'sr_r_side', 'sr_r_area1'].forEach(n => sr(n, figLen));
// ∠BAH = x: 그림에서 그 각을 재서 삼각비 계산
const simX = ({q, raw}) => { const {F} = H.read(q, raw); const m = q.match(/∠([A-Z]{3}) = x라 할 때/); const x = H.angN(F, m[1]); return H.near(H.evalTrig(exprOf(q), a => { if (a !== 'x') throw new Error('각 ' + a); return x; })); };
mc('r_sim', simX); sr('sr_r_sim', simX);
// 직선의 방정식: 기울기 = tan(각), x절편을 지나요
mc('r_line', ({q}) => {
  const m = q.match(/([xy])절편이 (−?\d+)이고 x축의 양의 방향과 이루는 각의 크기가 (\d+)°인 직선의 방정식/); if (!m) throw new Error('모양');
  const a = +m[2].replace('−', '-'), t = Math.tan(+m[3] * D), b = m[1] === 'x' ? -t * a : a; // y절편 b
  return {pred: c => { const r = c.match(/^y = (.+)$/); if (!r) throw new Error('식 아님 ' + c); const f0 = V.fev(r[1], {x: 0}), f1 = V.fev(r[1], {x: 1}); return H.close(f1 - f0, t, 1e-9) && H.close(f0, b, 1e-9); }};
});
// 옳은 것·옳지 않은 것: 보기의 등식·부등식을 소수로 계산해 참·거짓을 정해요 (말로 된 성질은 따로 판단)
const sp1 = s => H.evalTrig(s, a => { const m = a.match(/^(\d+)°$/); if (!m) throw new Error('각 ' + a); return +m[1]; });
const RANGE = (lo, hi) => { const a = []; for (let x = lo; x <= hi; x += 0.5) a.push(x); return a; };
function tfTrue(c) {
  let m;
  if (m = c.match(/^([^<>=]+?) = ([^<>=]+)$/)) return Math.abs(sp1(m[1]) - sp1(m[2])) < 1e-9;
  if (m = c.match(/^(\d+)° (<|≤) A (<|≤) (\d+)°일 때, (.+)$/)) {
    const lo = +m[1] + (m[2] === '<' ? 0.5 : 0), hi = +m[4] - (m[3] === '<' ? 0.5 : 0), body = m[5], xs = RANGE(lo, hi);
    const val = (f, x) => H.TRIG[f](x * D);
    if (m = body.match(/^A의 크기가 커지면 (sin|cos|tan) A의 값도 커진다\.$/)) return xs.every((x, i) => !i || val(m[1], x) > val(m[1], xs[i - 1]));
    if (m = body.match(/^(sin|cos|tan) A < (sin|cos|tan) A이다\.$/)) return xs.every(x => val(m[1], x) < val(m[2], x));
    if (m = body.match(/^(sin|cos|tan) A의 값은 항상 1보다 작다\.$/)) return xs.every(x => val(m[1], x) < 1);
    throw new Error('모르는 보기 ' + c);
  }
  // 직각삼각형에서: 한 예로 세 변 3, 4, 5인 삼각형(∠C = 90°)과 1, 1, √2인 삼각형으로 확인
  if (m = c.match(/^∠C = 90°인 직각삼각형 ABC에서 (항상 )?(sin|cos|tan) A = (sin|cos|tan) B이다\.$/)) {
    return [[3, 4], [4, 3], [1, 1], [5, 12]].every(([a, b]) => { const A = Math.atan2(a, b), B = Math.PI / 2 - A; return Math.abs(H.TRIG[m[2]](A) - H.TRIG[m[3]](B)) < 1e-9; });
  }
  throw new Error('모르는 보기 ' + c);
}
mc('r_tf', ({q}) => { const want = /옳은 것은/.test(q); return {pred: c => tfTrue(c) === want}; });
V.report(R_, 'trig');
