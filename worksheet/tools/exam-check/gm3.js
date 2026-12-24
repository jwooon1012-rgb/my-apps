// 중3 도형 재검산 도우미: 답에 근호(√)가 있어서 그림의 길이·넓이·각을 소수로 재고, 소수로 비교해요.
// - 점 이름 <text class="gn" data-p="x,y">A</text>, 길이 글자 <text class="gsl" data-p="x1,y1 x2,y2">12 cm</text> (gm.js와 같음)
// - 길이 글자("12 cm", "3√2 cm", "90 m")는 모두 같은 배율이어야 하고, 글에 있는 길이("AB = 14 cm")도 그 배율과 맞아야 해요.
const V = require('./v.js'), Gm = require('./gm.js'), Gf = require('./gfig.js');
const D = Math.PI / 180, TRIG = { sin: Math.sin, cos: Math.cos, tan: Math.tan };
const dist = Gm.dist;
// 그림 좌표는 소수 넷째 자리까지라서 재는 값에 작은 오차가 있어요: 상대 오차 2e-4까지 같다고 봐요
const close = (a, b, tol = 2e-4) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));
const near = v => ({ same: c => close(V.fval(c), v) });
function P(F, n) { if (!F.pts[n]) throw new Error('점 없음 ' + n); return F.pts[n]; }
function len(F, XY) { return dist(P(F, XY[0]), P(F, XY[1])); }
// 세 점으로 각 (도): ∠PVQ
function ang3(p, v, q) { const a = [p[0] - v[0], p[1] - v[1]], b = [q[0] - v[0], q[1] - v[1]]; return Math.acos(Math.max(-1, Math.min(1, (a[0] * b[0] + a[1] * b[1]) / Math.hypot(...a) / Math.hypot(...b)))) / D; }
function angN(F, s) { return ang3(P(F, s[0]), P(F, s[1]), P(F, s[2])); }
// 길이 글자 값: x·y가 든 글자는 빼요
function labVal(t) { const m = t.match(/^([\d√().]+) (cm|m)$/); return m ? V.fev(m[1]) : null; }
function scale(F) {
  let s = null;
  for (const L of F.labs) { const v = labVal(L.t); if (v === null) continue; const k = v / dist(L.p[0], L.p[1]); if (s === null) s = k; else if (!close(k, s, 3e-4)) throw new Error('길이 글자의 배율이 다름 ' + L.t); }
  return s;
}
// 글에 있는 "AB = 14 cm", "AC = 4 cm"도 그림의 배율과 맞아야 해요
function textScale(F, q, s0) {
  let s = s0;
  for (const m of q.matchAll(/(?:^|[^A-Z△])([A-Z]{2}) = ([\d√(){}|]+) (cm|m)(?!²)/g)) {
    if (!F.pts[m[1][0]] || !F.pts[m[1][1]]) continue;
    const k = V.fev(m[2]) / len(F, m[1]);
    if (s === null || s === undefined) s = k; else if (!close(k, s, 3e-4)) throw new Error('글의 길이와 그림이 맞지 않음 ' + m[0]);
  }
  return s;
}
// 글에 있는 "∠D = 45°", "∠ABC = 60°"를 그림에서 확인해요 (한 글자는 그 꼭짓점의 각 표시로)
function textAngles(F, q, ms) {
  for (const m of q.matchAll(/∠([A-Z]{1,3}) = (\d+)°/g)) {
    if (m[1].length === 3) { if (!F.pts[m[1][0]]) continue; if (Math.abs(angN(F, m[1]) - +m[2]) > 0.02) throw new Error('글의 각과 그림이 다름 ' + m[0]); continue; }
    const p = F.pts[m[1]]; if (!p) continue;
    const at = ms.filter(k => dist(k.v, p) < 1e-3);
    if (!at.length) throw new Error('그림에 각 표시 없음 ' + m[0]);
    if (!at.some(k => Math.abs(k.deg - +m[2]) < 0.02)) throw new Error('글의 각과 그림이 다름 ' + m[0]);
  }
}
// 다각형 넓이·둘레 (점 이름 순서대로)
function area(F, names) { return Gm.area(F, names); }
function perim(F, names) { let s = 0; for (let i = 0; i < names.length; i++) s += len(F, names[i] + names[(i + 1) % names.length]); return s; }
// 삼각비가 든 식 계산: "sin A + cos A", "2 tan 45° − √(3)", "sin (x − 20°)" → 각(도)은 angOf(글자)로
function num(v) { return Math.abs(v) < 1e-13 ? '0' : v.toFixed(15); }
function evalTrig(expr, angOf) {
  const s = expr.replace(/(sin|cos|tan) ?(\([^)]*\)|\d+°|[A-Za-z])/g, (m, f, a) => '(' + num(TRIG[f](angOf(a) * D)) + ')');
  return V.fev(s.replace(/°/g, ''));
}
// 원 위의 세 점으로 원의 중심
function circum(a, b, c) {
  const d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1]));
  const ux = ((a[0] ** 2 + a[1] ** 2) * (b[1] - c[1]) + (b[0] ** 2 + b[1] ** 2) * (c[1] - a[1]) + (c[0] ** 2 + c[1] ** 2) * (a[1] - b[1])) / d;
  const uy = ((a[0] ** 2 + a[1] ** 2) * (c[0] - b[0]) + (b[0] ** 2 + b[1] ** 2) * (a[0] - c[0]) + (c[0] ** 2 + c[1] ** 2) * (b[0] - a[0])) / d;
  return [ux, uy];
}
// 점에서 직선까지 거리
function lineDist(p, a, b) { return Math.abs((b[0] - a[0]) * (a[1] - p[1]) - (a[0] - p[0]) * (b[1] - a[1])) / dist(a, b); }
// 그림을 읽고 배율·각 표시를 확인해요
function read(q, raw) {
  const F = Gm.parse(raw), ms = Gf.marks(raw); Gf.checkNums(ms);
  const s = textScale(F, q, scale(F)); textAngles(F, q, ms);
  return { F, ms, s };
}
module.exports = { D, TRIG, close, near, P, len, ang3, angN, labVal, scale, textScale, textAngles, area, perim, evalTrig, circum, lineDist, read, dist, num };
