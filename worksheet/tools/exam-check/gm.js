// 중2 도형 재검산 도우미: 그림 속 좌표로 길이·넓이를 직접 재요.
// - 점 이름 <text class="gn" data-p="x,y">A</text> (수학 좌표)
// - 길이 글자 <text class="gsl" data-p="x1,y1 x2,y2" data-k="AB">12 cm</text> (선분의 두 끝점)
// 숫자 길이 글자(“12 cm”)는 모두 같은 배율(글자 값 ÷ 그린 길이)이어야 해요. 그 배율로 묻는 선분·넓이를 재요.
const V = require('./v.js'), Gf = require('./gfig.js');
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
function parse(raw) {
  const svg = V.svgs(raw)[0] || '', pts = {};
  for (const m of svg.matchAll(/<text class="gn" data-p="([^"]+)"[^>]*>([A-Z])<\/text>/g)) pts[m[2]] = m[1].split(',').map(Number);
  const labs = [...svg.matchAll(/<text class="gsl" data-p="([^"]+)"(?: data-k="([^"]*)")?[^>]*>(.*?)<\/text>/g)]
    .map(m => ({ p: m[1].split(' ').map(u => u.split(',').map(Number)), k: m[2] || '', t: m[3].replace(/<[^>]+>/g, '').replace(/−/g, '-') }));
  return { svg, pts, labs };
}
function P(F, n) { if (!F.pts[n]) throw new Error('점 없음 ' + n); return F.pts[n]; }
function len(F, XY) { return dist(P(F, XY[0]), P(F, XY[1])); }
function area(F, names) {
  const Ps = names.split('').map(n => P(F, n)); let a = 0;
  for (let i = 0; i < Ps.length; i++) { const p = Ps[i], q = Ps[(i + 1) % Ps.length]; a += p[0] * q[1] - q[0] * p[1]; }
  return Math.abs(a) / 2;
}
function perim(F, names) { let s = 0; for (let i = 0; i < names.length; i++) s += len(F, names[i] + names[(i + 1) % names.length]); return s; }
// 숫자 길이 글자들로 배율을 구해요 (글자마다 배율이 같아야 그림이 정확한 거예요)
function scale(F) {
  let s = null;
  for (const L of F.labs) {
    const m = L.t.match(/^(\d+) cm$/); if (!m) continue;
    const v = +m[1] / dist(L.p[0], L.p[1]);
    if (s === null) s = v; else if (Math.abs(v - s) > 1e-4 * s) throw new Error('길이 글자의 배율이 다름 ' + L.t);
  }
  return s;
}
// 글에 주어진 길이("GD = 5 cm")나 넓이("△ABO = 16 cm²", "넓이가 60 cm²인 평행사변형 ABCD")로도 배율을 구해요.
// 그림 속 길이 글자의 배율과도 같아야 해요 (글과 그림이 맞는지 확인).
function textScale(F, q, s0) {
  let s = s0 || null;
  const add = v => { if (s === null) s = v; else if (Math.abs(v - s) > 1e-4 * s) throw new Error('글의 값과 그림의 크기가 맞지 않음'); };
  for (const m of q.matchAll(/(?:^|[^A-Z△□])([A-Z]{2}) = (\d+) cm(?!²)/g)) if (F.pts[m[1][0]] && F.pts[m[1][1]]) add(+m[2] / len(F, m[1]));
  for (const m of q.matchAll(/△([A-Z]{3})(?: = |의 넓이는 )(\d+) cm²/g)) add(Math.sqrt(+m[2] / area(F, m[1])));
  for (const m of q.matchAll(/넓이가 (\d+) cm²인 (?:평행사변형|사다리꼴|사각형) ([A-Z]{4})/g)) add(Math.sqrt(+m[1] / area(F, m[2])));
  return s;
}
// 잰 값(소수)을 분모 30 이하의 분수로 (오차는 상대 3e-5까지: 좌표가 소수 넷째 자리라서)
function rat(v) {
  const tol = 3e-5 * Math.max(1, Math.abs(v));
  for (let d = 1; d <= 30; d++) { const n = Math.round(v * d); if (Math.abs(v - n / d) < tol) return V.Q(n, d); }
  throw new Error('분수로 안 나옴 ' + v);
}
// x가 든 길이 글자 "x cm", "(2x+8) cm" → [a, b]
function linLab(t) { const m = t.match(/^(.*) cm$/); return m && /x/.test(m[1]) ? Gf.lin(m[1]) : null; }
// 묻는 것을 그림에서 재요
function measure(q, raw, o = {}) {
  const F = parse(raw), ms = Gf.marks(raw); Gf.checkNums(ms);
  if (/∠x의 크기/.test(q) || (/x의 값/.test(q) && ms.some(m => Gf.lin(m.l)))) return Gf.QI(Gf.solveFig(q, raw));
  let s = o.s !== undefined ? o.s : textScale(F, q, scale(F)), m;
  if (/x의 값/.test(q)) {
    const xl = F.labs.map(L => ({ L, f: linLab(L.t) })).filter(z => z.f);
    if (!xl.length) throw new Error('x 글자 없음');
    if (s) { const xs = xl.map(z => (dist(z.L.p[0], z.L.p[1]) * s - z.f[1]) / z.f[0]); if (xs.some(v => Math.abs(v - xs[0]) > 1e-3)) throw new Error('x가 글자마다 다름'); return rat(xs[0]); }
    // 숫자 글자가 없으면 x가 든 두 글자의 비로: (a1x+b1)/l1 = (a2x+b2)/l2
    if (xl.length < 2) throw new Error('배율을 모름');
    const [z1, z2] = xl, l1 = dist(z1.L.p[0], z1.L.p[1]), l2 = dist(z2.L.p[0], z2.L.p[1]);
    return rat((z2.f[1] * l1 - z1.f[1] * l2) / (z1.f[0] * l2 - z2.f[0] * l1));
  }
  if (!s) throw new Error('배율을 모름');
  // 묻는 것은 문장 끝(“…은?”, “…을 구하는 과정”) 바로 앞이에요
  const ask = q.replace(/\s*\[그림\]\s*$/, '').replace(/(은|는)\?$|(을|를) 구하는 과정을 쓰고 답을 구하세요\.$/, '');
  if (m = ask.match(/(?:△|사각형 |사다리꼴 |마름모 |직사각형 |평행사변형 )([A-Z]{3,4})의 넓이$/)) return rat(area(F, m[1]) * s * s);
  if (m = ask.match(/(?:△|사각형 )([A-Z]{3,4})의 둘레의 길이$/)) return rat(perim(F, m[1]) * s);
  if (m = ask.match(/(?:^|[^A-Z])([A-Z]{2})의 길이$/)) return rat(len(F, m[1]) * s);
  throw new Error('묻는 것을 모름');
}
module.exports = { textScale, parse, len, area, perim, scale, rat, measure, dist, linLab };
