// 도형 그림(SVG) 읽기 도우미: 그림 속 각 표시를 직접 재서 답을 따로 구해요.
// 각 표시는 <g class="ga" data-p="x1,y1 x2,y2 x3,y3" data-l="글자"> (가운데 점이 꼭짓점, 수학 좌표)
const V = require('./v.js');
function marks(raw) {
  const svg = V.svgs(raw)[0] || '';
  return [...svg.matchAll(/<g class="ga" data-p="([^"]+)" data-l="([^"]*)"( data-big="1")?/g)].map(m => {
    const p = m[1].split(' ').map(t => t.split(',').map(Number));
    const a = [p[0][0] - p[1][0], p[0][1] - p[1][1]], b = [p[2][0] - p[1][0], p[2][1] - p[1][1]];
    let d = Math.acos(Math.max(-1, Math.min(1, (a[0] * b[0] + a[1] * b[1]) / Math.hypot(...a) / Math.hypot(...b)))) * 180 / Math.PI;
    if (m[3]) d = 360 - d;
    return { p, l: m[2].replace(/&amp;/g, '&'), deg: d, v: p[1], u1: unit(a), u2: unit(b) };
  });
}
function unit(a) { const l = Math.hypot(...a); return [a[0] / l, a[1] / l]; }
// 숫자 글자("40°")는 잰 각과 같아야 해요 (그림이 정확한지 확인)
function checkNums(ms) {
  for (const m of ms) { const k = m.l.match(/^(\d+)°$/); if (k && Math.abs(+k[1] - m.deg) > 0.02) throw new Error('그림 각 ' + m.l + ' ≠ 잰 값 ' + m.deg.toFixed(2)); }
}
// 일차식 글자 "(2x+10)°", "3x°", "(x−5)°" → [a, b] (ax + b)
function lin(l) {
  const s = l.replace(/°$/, '').replace(/^\((.*)\)$/, '$1').replace(/−/g, '-').replace(/\s/g, '');
  const m = s.match(/^(-?\d*)x([+-]\d+)?$/); if (!m) return null;
  const a = m[1] === '' ? 1 : m[1] === '-' ? -1 : +m[1];
  return [a, m[2] ? +m[2] : 0];
}
// 그림만으로 답 구하기: ∠x 표시를 재거나, 식 글자의 각을 재서 x를 구해요
function solveFig(q, raw) {
  const ms = marks(raw); checkNums(ms);
  if (/∠x의 크기/.test(q)) {
    const x = ms.find(m => m.l === 'x'); if (!x) throw new Error('x 표시 없음');
    return Math.round(x.deg * 1000) / 1000;
  }
  if (/x의 값/.test(q)) {
    let xs = [];
    for (const m of ms) { const L = lin(m.l); if (L) xs.push((m.deg - L[1]) / L[0]); }
    if (!xs.length) throw new Error('x가 든 각 없음');
    // 식이 여러 개면 모두 같은 x를 줘야 해요
    if (xs.some(v => Math.abs(v - xs[0]) > 0.01)) throw new Error('식마다 x가 다름 ' + xs.map(v => v.toFixed(2)).join(','));
    return Math.round(xs[0] * 1000) / 1000;
  }
  throw new Error('그림 문제 모양 모름');
}
const isInt = v => Math.abs(v - Math.round(v)) < 0.02; // 그림 좌표는 소수 넷째 자리까지라 재는 값에 0.01° 정도 오차가 있어요
const QI = v => { if (!isInt(v)) throw new Error('정수가 아님 ' + v); return V.Q(Math.round(v)); };
// 보기 "(16 + 4π) cm", "{2|3}π cm²", "8π cm" → [수, π의 계수]
function piv(c) {
  c = c.replace(/\s*(cm³|cm²|cm)$/, '').replace(/^\((.*)\)$/, '$1').replace(/\s/g, '').replace(/−/g, '-');
  let a = V.Q(0), b = V.Q(0);
  for (const t of c.match(/[+-]?[^+-]+/g)) {
    const neg = t[0] === '-', body = t.replace(/^[+-]/, '');
    if (body.endsWith('π')) { const k = body.slice(0, -1); const v = k === '' ? V.Q(1) : V.ev(k); b = neg ? V.sub(b, v) : V.add(b, v); }
    else { const v = V.ev(body); a = neg ? V.sub(a, v) : V.add(a, v); }
  }
  return [a, b];
}
const pieq = (c, a, b) => { const [x, y] = piv(c); return V.eq(x, a) && V.eq(y, b); };
module.exports = { marks, checkNums, lin, solveFig, QI, isInt, piv, pieq };
