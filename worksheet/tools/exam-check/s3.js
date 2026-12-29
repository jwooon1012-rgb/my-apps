// 중3 통계 재검산 도우미: 문제 HTML에서 자료 상자·표, 상자그림(상자 bx·수염 wk·중앙값 md), 산점도(점 sp)를 직접 읽어요.
// 그림은 눈금 글자(xt·yt)의 위치로 축척을 잡아서 SVG 좌표를 값으로 바꿔요.
const V = require('./v.js');
const nums = s => s.split(',').map(x => +x.trim());
function data(raw) { const m = raw.match(/<span class="sdat">([^<]*)<\/span>/); if (!m) throw new Error('자료 없음'); return nums(m[1].replace(/,(?=\d{3})/g, '')); }
const plain = h => h.replace(/<[^>]+>/g, ' ').replace(/−/g, '-').replace(/\s+/g, ' ').trim();
// 표 → 줄마다 [머리 칸, 값 칸들]
function table(raw) {
  const m = raw.match(/<table class="ttbl">([\s\S]*?)<\/table>/); if (!m) throw new Error('표 없음');
  return [...m[1].matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map(r => [...r[1].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/g)].map(c => plain(c[1])));
}
const attr = (el, a) => { const m = el.match(new RegExp('\\b' + a + '="([^"]*)"')); return m ? +m[1] : NaN; };
// 눈금 글자: [[위치, 값]] → 위치를 값으로 바꾸는 함수 (일정한 간격인지 확인)
function scale(svg, cls, pos) {
  const t = [...svg.matchAll(new RegExp('<text class="' + cls + '"([^>]*)>([^<]*)</text>', 'g'))].map(m => [attr(m[1], pos), +m[2]]);
  if (t.length < 3) throw new Error('눈금 부족');
  const k = (t[1][1] - t[0][1]) / (t[1][0] - t[0][0]);
  for (const [p, v] of t) if (Math.abs(t[0][1] + (p - t[0][0]) * k - v) > 1e-6) throw new Error('눈금 간격이 고르지 않음');
  return p => { const v = t[0][1] + (p - t[0][0]) * k; return Math.round(v * 1000) / 1000; };
}
// 상자그림 → 줄마다 {name, min, q1, q2, q3, max}
function boxes(raw) {
  const svg = V.svgs(raw).find(s => /class="sg bp"/.test(s)); if (!svg) throw new Error('상자그림 없음');
  const X = scale(svg, 'xt', 'x');
  const rects = [...svg.matchAll(/<rect class="bx"([^>]*)\/>/g)].map(m => m[1]);
  const md = [...svg.matchAll(/<line class="md"([^>]*)\/>/g)].map(m => m[1]);
  const wk = [...svg.matchAll(/<line class="wk"([^>]*)\/>/g)].map(m => m[1]);
  return rects.map((r, i) => {
    const y = attr(r, 'y'), x0 = attr(r, 'x'), x1 = x0 + attr(r, 'width');
    const m = md.find(l => Math.abs(attr(l, 'y1') - y) < 1e-6), ws = wk.filter(l => Math.abs(attr(l, 'y1') - (y + 9)) < 1e-6);
    if (!m || ws.length !== 2) throw new Error('상자그림 모양');
    const xs = ws.flatMap(l => [attr(l, 'x1'), attr(l, 'x2')]);
    const nm = (r.match(/data-n="([^"]*)"/) || [])[1];
    // 수염은 상자 양 끝에 붙어 있어야 해요
    if (!xs.some(x => Math.abs(x - x0) < 1e-6) || !xs.some(x => Math.abs(x - x1) < 1e-6)) throw new Error('수염이 상자에 붙지 않음');
    return { name: nm, min: X(Math.min(...xs)), q1: X(x0), q2: X(attr(m, 'x1')), q3: X(x1), max: X(Math.max(...xs)) };
  });
}
// 산점도 → {P: [[x, y]], xl, yl} (축 이름은 눈금이 아닌 글자 두 개: 앞이 가로축, 뒤가 세로축)
function scatter(raw) {
  const svg = V.svgs(raw).find(s => /class="sg sc"/.test(s)); if (!svg) throw new Error('산점도 없음');
  const X = scale(svg, 'xt', 'x'), Y = scale(svg, 'yt', 'y');
  const P = [...svg.matchAll(/<circle class="sp"([^>]*)\/>/g)].map(m => [X(attr(m[1], 'cx')), Y(attr(m[1], 'cy'))]);
  const lab = [...svg.matchAll(/<text (?!class)[^>]*>([^<]*)<\/text>/g)].map(m => m[1].replace(/\(.*\)$/, ''));
  const seen = new Set(P.map(p => p.join(','))); if (seen.size !== P.length) throw new Error('겹친 점');
  return { P, xl: lab[0], yl: lab[1] };
}
function corr(P) {
  const n = P.length, mx = P.reduce((s, p) => s + p[0], 0) / n, my = P.reduce((s, p) => s + p[1], 0) / n;
  let sxy = 0, sxx = 0, syy = 0; for (const [x, y] of P) { sxy += (x - mx) * (y - my); sxx += (x - mx) ** 2; syy += (y - my) ** 2; }
  return sxy / Math.sqrt(sxx * syy);
}
// 사분위수(교과서 방식: 중앙값을 기준으로 아래·위 절반의 중앙값), 짝수 개만
function quart(a) {
  const s = a.slice().sort((x, y) => x - y), n = s.length; if (n % 2) throw new Error('홀수 개');
  const med = b => b.length % 2 ? b[(b.length - 1) / 2] : (b[b.length / 2 - 1] + b[b.length / 2]) / 2;
  return { min: s[0], max: s[n - 1], q1: med(s.slice(0, n / 2)), q2: med(s), q3: med(s.slice(n / 2)) };
}
const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
const vari = a => { const m = mean(a); return a.reduce((s, x) => s + (x - m) ** 2, 0) / a.length; };
// 보기·답의 단위를 떼고 √도 계산 (√<span class="rt">5</span> → √(5))
const unit = c => c.replace(/^[a-z]\s*=\s*/, '').replace(/\s*(회|점|권|시간|°C|명|%)$/, '').trim();
const fnum = c => V.fev(unit(c));
const same = f => ({ same: c => V.feq(fnum(c), f), show: String(f) });
module.exports = { data, table, boxes, scatter, corr, quart, mean, vari, unit, fnum, same, plain };
