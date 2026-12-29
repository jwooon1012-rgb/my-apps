// 통계 재검산 도우미: 문제 HTML에서 자료(상자 안 수), 표(도수분포표·상대도수표·줄기와 잎 그림), 그래프(히스토그램·도수분포다각형)를
// 직접 읽어요. 그래프는 SVG의 눈금 글자 위치로 축척을 구해서 막대 높이·점 높이를 도수로 바꿔요.
const V = require('./v.js'), {Q, add, sub, mul, div, eq, rd} = V;
const R = s => rd(String(s).trim()); // "0.325" → [13, 40]
const sum = a => a.reduce((x, y) => add(x, y), [0, 1]);
const num = q => q[0] / q[1];
// 질문 글: 표·그림 앞까지 (자료 상자는 글 안에 있어요)
function head(raw) {
  let cut = raw.length;
  for (const k of ['<br><span class="slcap">', '<br><table', '<span class="gq">']) { const i = raw.indexOf(k); if (i >= 0 && i < cut) cut = i; }
  return V.txt(raw.slice(0, cut)).replace(/\s+/g, ' ').trim();
}
function data(raw) { const m = raw.match(/<span class="sdat">([^<]*)<\/span>/); if (!m) throw new Error('자료 없음'); return m[1].split(',').map(s => s.trim()); }
const cells = tr => [...tr.matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/g)].map(m => m[1]);
const plain = h => h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
// 도수분포표 · 상대도수표 · 두 반 비교표: { cls: [[lo, hi]], cols: [[칸 글자…]], tot: [합계 칸…], head: [머리글…] }
function ftable(raw) {
  const m = raw.match(/<table class="ttbl fdt">([\s\S]*?)<\/table>/); if (!m) throw new Error('도수분포표 없음');
  const rows = [...m[1].matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map(r => cells(r[1]));
  const hd = rows[0].map(plain), body = rows.slice(1, -1), tot = rows[rows.length - 1].slice(1).map(plain);
  if (plain(rows[rows.length - 1][0]) !== '합계') throw new Error('합계 줄 없음');
  const cls = body.map(r => { const t = plain(r[0]).match(/^(\d+) 이상 ~ (\d+) 미만$/); if (!t) throw new Error('계급 모양 ' + plain(r[0])); return [+t[1], +t[2]]; });
  for (let i = 1; i < cls.length; i++) if (cls[i][0] !== cls[i - 1][1] || cls[i][1] - cls[i][0] !== cls[0][1] - cls[0][0]) throw new Error('계급이 이어지지 않음');
  const cols = hd.slice(1).map((_, j) => body.map(r => plain(r[j + 1])));
  return { cls, cols, tot, head: hd };
}
// 줄기와 잎 그림 → 변량 목록 (설명 "(14|2는 142cm)"로 읽는 법을 확인)
function stemleaf(raw) {
  const cap = raw.match(/<span class="slcap">\((\d+)\|(\d)는 (\d+)([^)]*)\)<\/span>/); if (!cap) throw new Error('줄기와 잎 설명 없음');
  if (+cap[1] * 10 + +cap[2] !== +cap[3]) throw new Error('설명이 맞지 않음');
  const m = raw.match(/<table class="ttbl slf">([\s\S]*?)<\/table>/), out = [];
  for (const r of [...m[1].matchAll(/<tr>([\s\S]*?)<\/tr>/g)].slice(1)) {
    const c = cells(r[1]).map(plain), st = +c[0], lv = c[1] ? c[1].split(' ').map(Number) : [];
    for (let i = 1; i < lv.length; i++) if (lv[i] < lv[i - 1]) throw new Error('잎이 크기순이 아님');
    lv.forEach(l => out.push(st * 10 + l));
  }
  if (!out.includes(+cap[3])) throw new Error('설명의 값이 그림에 없음');
  return { vals: out, unit: cap[4] };
}
// 히스토그램·도수분포다각형: 눈금 글자로 축척을 잡고 막대(class hb)·점(circle)을 도수로 읽어요
function chart(raw) {
  const s = V.svgs(raw).find(x => /class="sg"/.test(x)); if (!s) throw new Error('그래프 없음');
  const yt = [...s.matchAll(/<text class="yt" x="[\d.]+" y="([\d.]+)"[^>]*>(\d+)<\/text>/g)].map(m => [+m[1], +m[2]]);
  const xt = [...s.matchAll(/<text class="xt" x="([\d.]+)" y="[\d.]+"[^>]*>(\d+)<\/text>/g)].map(m => [+m[1], +m[2]]);
  if (yt.length < 2 || xt.length < 3) throw new Error('눈금 부족');
  const uy = (yt[0][0] - yt[1][0]) / (yt[1][1] - yt[0][1]), y0 = yt[0][0] + yt[0][1] * uy; // 도수 0의 글자 높이
  const fr = y => (y0 - y) / uy; // 글자 높이(y + 2.6) 기준이라 아래에서 보정
  const ux = (xt[1][0] - xt[0][0]) / (xt[1][1] - xt[0][1]), xv = x => xt[0][1] + (x - xt[0][0]) / ux;
  const w = xt[1][1] - xt[0][1];
  const bars = [...s.matchAll(/<rect class="hb" x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"/g)].map(m => {
    const lo = xv(+m[1]), hi = xv(+m[1] + +m[3]), f = +m[4] / uy;
    return { lo: Math.round(lo * 1e6) / 1e6, hi: Math.round(hi * 1e6) / 1e6, f: Math.round(f * 1e6) / 1e6 };
  });
  const pts = [...s.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)"/g)].map(m => ({ x: Math.round(xv(+m[1]) * 1e6) / 1e6, f: Math.round(fr(+m[2] + 2.6) * 1e6) / 1e6 }));
  bars.forEach(b => { if (Math.abs(b.f - Math.round(b.f)) > 1e-6 || Math.abs(b.hi - b.lo - w) > 1e-6) throw new Error('막대가 눈금에 맞지 않음'); b.f = Math.round(b.f); });
  pts.forEach(p => { if (Math.abs(p.f - Math.round(p.f)) > 1e-6) throw new Error('점이 눈금에 맞지 않음 ' + p.f); p.f = Math.round(p.f); });
  return { bars, pts, w, hidden: /stroke-dasharray="2 1.5"/.test(s) };
}
// 그래프에서 계급·도수: 막대가 있으면 막대, 없으면 다각형의 점(양 끝 0인 점 제외)
function chartFreq(raw) {
  const c = chart(raw);
  if (c.bars.length) {
    if (c.pts.length) { // 둘 다 있으면 서로 맞는지 확인
      const inner = c.pts.slice(1, -1); if (inner.length !== c.bars.length) throw new Error('점과 막대 개수가 다름');
      inner.forEach((p, i) => { if (p.f !== c.bars[i].f || Math.abs(p.x - (c.bars[i].lo + c.bars[i].hi) / 2) > 1e-6) throw new Error('점이 막대 가운데가 아님'); });
      if (c.pts[0].f || c.pts[c.pts.length - 1].f) throw new Error('양 끝 점이 0이 아님');
    }
    return { cls: c.bars.map(b => [b.lo, b.hi]), f: c.bars.map(b => b.f), w: c.w, hidden: c.hidden };
  }
  const inner = c.pts.slice(1, -1); if (c.pts[0].f || c.pts[c.pts.length - 1].f) throw new Error('양 끝 점이 0이 아님');
  return { cls: inner.map(p => [p.x - c.w / 2, p.x + c.w / 2]), f: inner.map(p => p.f), w: c.w, hidden: false };
}
function median(a) { const s = a.slice().sort((x, y) => num(x) - num(y)), n = s.length; return n % 2 ? s[(n - 1) / 2] : div(add(s[n / 2 - 1], s[n / 2]), [2, 1]); }
function modes(a) { const f = new Map(); a.forEach(v => { const k = V.fs(v); f.set(k, (f.get(k) || 0) + 1); }); const mx = Math.max(...f.values()); return [...f].filter(e => e[1] === mx).map(e => R(e[0].includes('/') ? '0' : e[0])); }
module.exports = { R, sum, num, head, data, ftable, stemleaf, chart, chartFreq, median, modes, plain };
