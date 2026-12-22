// 중1 입체도형의 성질 재검산 — 그림의 길이 글자(data-k로 반지름·높이 등을 구분)를 읽어 다시 계산해요
const V = require('./v.js'), Gf = require('./gfig.js'), {Q, add, sub, mul, div} = V;
const N = +process.argv[2] || 300;
const R_ = [], mc = (n, f) => R_.push(V.runMC('solid', n, f, N)), sr = (n, f) => R_.push(V.runSR('solid', n, f, N));
function labs(raw) { const o = {}; for (const m of (V.svgs(raw)[0] || '').matchAll(/<text class="(?:gsl|gt)"(?: data-p="[^"]*")? data-k="([^"]+)"[^>]*>(.*?)<\/text>/g)) o[m[1]] = +m[2].replace(/<[^>]+>/g, '').match(/\d+/)[0]; return o; }
const D1 = {일: 1, 이: 2, 삼: 3, 사: 4, 오: 5, 육: 6, 칠: 7, 팔: 8, 구: 9};
function kn(s) { const m = s.match(/^(.?)십(.?)$/); if (m) return (m[1] ? D1[m[1]] : 1) * 10 + (m[2] ? D1[m[2]] : 0); return D1[s]; }
// 각기둥·각뿔·각뿔대의 면, 모서리, 꼭짓점
const FEV = (kind, n) => kind === '뿔' ? {면: n + 1, 모서리: 2 * n, 꼭짓점: n + 1} : {면: n + 2, 모서리: 3 * n, 꼭짓점: 2 * n};
mc('s_count', ({q}) => { let m;
  if (m = q.match(/^(모서리|꼭짓점|면)의 개수가 (\d+)개인 각(기둥|뿔대|뿔)의 (모서리|꼭짓점|면)의 개수는/)) { for (let n = 3; n < 40; n++) if (FEV(m[3], n)[m[1]] === +m[2]) return {val: Q(FEV(m[3], n)[m[4]])}; throw new Error('n 없음'); }
  if (m = q.match(/^(.+?)각(기둥|뿔대|뿔)의 면의 개수를 a, 모서리의 개수를 b, 꼭짓점의 개수를 c라 할 때, (.+?)의 값은/)) { const f = FEV(m[2], kn(m[1])); return {val: V.ev(m[3], {a: Q(f.면), b: Q(f.모서리), c: Q(f.꼭짓점)})}; }
  throw new Error('모르는 모양'); });
// 정다면체: [면, 모서리, 꼭짓점, 한 꼭짓점에 모인 면]
const REG = {정사면체: [4, 6, 4, 3], 정육면체: [6, 12, 8, 3], 정팔면체: [8, 12, 6, 4], 정십이면체: [12, 30, 20, 3], 정이십면체: [20, 30, 12, 5]};
const regV = (nm, w) => REG[nm][{'면의 개수': 0, '모서리의 개수': 1, '꼭짓점의 개수': 2, '한 꼭짓점에 모인 면의 개수': 3}[w]];
mc('s_reg', ({q}) => { const m = q.match(/^(정.+?면체)의 (.+?)를 a, (정.+?면체)의 (.+?)를 b라 할 때, (.+?)의 값은/); return {val: V.ev(m[5], {a: Q(regV(m[1], m[2])), b: Q(regV(m[3], m[4]))})}; });
// 부피·겉넓이 (π가 있으면 π의 계수로)
const P = (a, b) => ({same: c => Gf.pieq(c, a, b)}), PI = b => P(Q(0), b), NUMv = v => ({val: v, same: c => V.eq(V.ev(c.replace(/\s*(cm³|cm²|cm)$/, '')), v)});
mc('s_vol', ({q, raw}) => { const L = labs(raw), vol = /부피는/.test(q); let m;
  if (/원기둥의/.test(q)) { const {r, h} = L; return PI(Q(vol ? r * r * h : 2 * r * r + 2 * r * h)); }
  if (/원뿔의/.test(q)) { const {r} = L; if (vol) return PI(Q(r * r * L.h, 3)); return PI(Q(r * r + r * L.l)); }
  if (m = q.match(/반지름의 길이가 (\d+) cm인 (구|반구)의/)) { const r = +m[1]; if (L.r !== r) throw new Error('그림 반지름 다름');
    if (m[2] === '구') return PI(vol ? Q(4 * r ** 3, 3) : Q(4 * r * r)); return PI(vol ? Q(2 * r ** 3, 3) : Q(3 * r * r)); }
  if (/직육면체의/.test(q)) { const {a, b, c} = L; return NUMv(Q(vol ? a * b * c : 2 * (a * b + b * c + c * a))); }
  if (/밑면이 직각삼각형인 삼각기둥/.test(q)) { const {a, b, h} = L, hy = Math.hypot(a, b); if (!Number.isInteger(hy)) throw new Error('빗변이 자연수 아님'); return NUMv(Q(vol ? a * b * h / 2 : a * b + (a + b + hy) * h)); }
  if (m = q.match(/한 변의 길이가 (\d+) cm인 정사각형이고 높이가 (\d+) cm인 사각뿔의 부피/)) return NUMv(Q(m[1] * m[1] * m[2], 3));
  if (m = q.match(/한 변의 길이가 (\d+) cm인 정사각형이고, 옆면은 높이가 (\d+) cm인 이등변삼각형 4개로 이루어진 사각뿔의 겉넓이/)) return NUMv(Q(m[1] * m[1] + 4 * m[1] * m[2] / 2));
  throw new Error('모르는 모양'); });
// 회전체의 단면 (회전축을 포함하는 평면): 도형을 축에 대해 대칭으로 붙인 모양
mc('s_rotsec', ({q, raw}) => { const L = labs(raw);
  if (/직사각형을/.test(q)) return NUMv(Q(2 * L.w * L.h));
  if (/직각삼각형을/.test(q)) return NUMv(Q(L.w * L.h));
  if (/사다리꼴을/.test(q)) return NUMv(Q((L.w + L.t) * L.h));
  if (/반원을/.test(q)) return PI(Q(L.r * L.r));
  throw new Error('모르는 모양'); });
// 원뿔의 전개도: 부채꼴의 호의 길이 = 밑면의 둘레
function net(q, raw) { const L = labs(raw), ms = Gf.marks(raw), am = ms[0], l = L.l;
  if (/x의 값/.test(q)) return {val: Q(360 * L.r, l)};
  const th = +am.l.match(/\d+/)[0], r = Q(l * th, 360);
  if (/반지름의 길이는/.test(q)) return {val: r};
  if (/겉넓이는/.test(q)) return PI(add(mul(r, r), mul(r, Q(l))));
  throw new Error('모르는 모양'); }
mc('s_net', ({q, raw}) => net(q, raw)); sr('sr_s_net', ({q, raw}) => net(q, raw));
// 원기둥 안의 구·원뿔: 부피의 비 1 : 2 : 3
mc('s_ratio', ({q}) => { const m = q.match(/(원기둥|구|원뿔)의 부피가 (.*?)π cm³일 때, (원기둥|구|원뿔)의 부피는/); const k = {원뿔: 1, 구: 2, 원기둥: 3}; const v = m[2] ? V.ev(m[2]) : Q(1);
  return PI(mul(v, Q(k[m[3]], k[m[1]]))); });
// 잘라 낸 삼각뿔: 세 모서리가 서로 수직이므로 부피는 1/6 × p × q × r
const cut = (q, raw) => { const L = labs(raw); return NUMv(Q(L.a * L.b * L.c * 6 - L.p * L.q * L.r, 6)); };
mc('s_cut', ({q, raw}) => cut(q, raw)); sr('sr_s_cut', ({q, raw}) => cut(q, raw));
// 구멍 뚫린 원기둥
const hole = (q, raw) => { const {R, r, h} = labs(raw); if (/부피/.test(q)) return PI(Q((R * R - r * r) * h)); return PI(Q(2 * (R * R - r * r) + 2 * R * h + 2 * r * h)); };
mc('s_hole', ({q, raw}) => hole(q, raw)); sr('sr_s_hole', ({q, raw}) => hole(q, raw));
// 회전체의 부피
function rotvol(q, raw) { const L = labs(raw);
  if (/직사각형을/.test(q)) { const o = L.g + L.w; return PI(Q((o * o - L.g * L.g) * L.h)); }
  if (/도형을/.test(q)) return PI(Q(L.a * L.a * L.h1 + L.b * L.b * L.h2));
  if (/사다리꼴을/.test(q)) { // 원뿔대 = 큰 원뿔 − 작은 원뿔 (옆선을 늘여 만나는 높이 H)
    const R = L.R, r = L.r, h = L.h, H = Q(h * R, R - r), Hs = sub(H, Q(h));
    return PI(sub(mul(Q(R * R, 3), H), mul(Q(r * r, 3), Hs))); }
  throw new Error('모르는 모양'); }
mc('s_rotvol', ({q, raw}) => rotvol(q, raw)); sr('sr_s_rotvol', ({q, raw}) => rotvol(q, raw));
// 옳은 문장
const TRUTH = {'각뿔대의 옆면의 모양은 직사각형이다.': 0, '각뿔대의 두 밑면은 서로 평행하다.': 1, '정다면체는 모두 다섯 가지뿐이다.': 1, '면의 모양이 정육각형인 정다면체가 있다.': 0,
  '구는 어느 방향의 평면으로 잘라도 단면이 원이다.': 1, '원기둥을 회전축을 포함하는 평면으로 자른 단면은 원이다.': 0, '원뿔을 회전축에 수직인 평면으로 자른 단면은 원이다.': 1,
  '회전체를 회전축을 포함하는 평면으로 자른 단면은 선대칭도형이다.': 1, '정팔면체의 한 꼭짓점에 모인 면의 개수는 3개이다.': 0};
function truth(c) { let m; if (c in TRUTH) return !!TRUTH[c];
  if (m = c.match(/^(.+?)각(기둥|뿔대|뿔)의 면의 개수는 (\d+)개이다\.$/)) return FEV(m[2], kn(m[1])).면 === +m[3];
  throw new Error('모르는 문장 ' + c); }
mc('s_tf', ({q}) => { const ng = /옳지 않은/.test(q); return {pred: c => ng ? !truth(c) : truth(c)}; });
V.report(R_, 'solid');
