// 중1 자료의 정리와 해석 재검산: 줄기와 잎 그림·도수분포표·상대도수표는 표 칸을, 히스토그램·도수분포다각형은
// 그림 속 막대·점 높이를 직접 읽고, 빈칸(A, B, C)은 조건식으로 따로 풀어서 답을 구해요.
const V = require('./v.js'), H = require('./sth.js'), {Q, add, sub, mul, div, eq} = V, {R, sum, num} = H;
const N_ = +process.argv[2] || 300;
const R_ = [], mc = (n, f) => R_.push(V.runMC('freq', n, f, N_)), sr = (n, f) => R_.push(V.runSR('freq', n, f, N_));
const clsS = (r, u) => r[0] + u + ' 이상 ' + r[1] + u + ' 미만';
const UNIT = /(점|cm|분|m|kg|회|초|시간)/;
// "큰 쪽에서"인지: 높은·큰·무거운·긴·좋은·느린 → 큰 값 쪽
const bigSide = h => /(높은|큰|무거운|긴|좋은|느린) 쪽에서/.test(h) ? true : /(낮은|작은|가벼운|짧은|빠른) 쪽에서/.test(h) ? false : (() => { throw new Error('방향 모름'); })();

// 표의 빈칸을 조건으로 풀어요: f(도수), r(상대도수), N(합계). 글자 칸은 모름.
function solveTable(T, h) {
  const k = T.cls.length, f = T.cols[0].slice(), lab = {};
  const relCol = T.head.indexOf('상대도수') - 1, hasF = T.head[1] && /수\(명\)/.test(T.head[1]);
  let F = hasF ? f.map(s => /^\d+$/.test(s) ? Q(+s) : (lab[s] = {t: 'f', i: f.indexOf(s)}, null)) : new Array(k).fill(null);
  let Rl = relCol >= 0 ? T.cols[relCol].map(s => /^[\d.]+$/.test(s) ? R(s) : (lab[s] = {t: 'r', i: T.cols[relCol].indexOf(s)}, null)) : new Array(k).fill(null);
  let tot = hasF ? T.tot[0] : null, Nn = tot && /^\d+$/.test(tot) ? Q(+tot) : null; if (tot && !Nn) lab[tot] = {t: 'N'};
  if (relCol >= 0 && T.tot[relCol] !== '1') { if (/^[A-C]$/.test(T.tot[relCol])) lab[T.tot[relCol]] = {t: 'one'}; else throw new Error('상대도수 합계가 1이 아님'); }
  if (!hasF && (m0 = h.match(/학생 (\d+)명/))) Nn = Q(+m0[1]); var m0;
  // 조건: "b u 이상인 학생이 전체의 p%"
  const pc = h.match(/(\d+)\D{1,3} 이상인 학생이 전체의 ([\d.]+)%/);
  for (let it = 0; it < 20; it++) {
    if (!Nn) for (let i = 0; i < k; i++) if (F[i] && Rl[i]) { Nn = div(F[i], Rl[i]); break; }
    if (Nn) {
      for (let i = 0; i < k; i++) { if (!F[i] && Rl[i] && hasF) F[i] = mul(Nn, Rl[i]); if (!Rl[i] && F[i] && relCol >= 0) Rl[i] = div(F[i], Nn); }
      if (hasF) { const un = F.map((x, i) => x ? -1 : i).filter(i => i >= 0); if (un.length === 1) F[un[0]] = sub(Nn, sum(F.filter(Boolean))); }
      if (pc && hasF) {
        const b = +pc[1], want = mul(Nn, R(pc[2] + '')), idx = T.cls.map((r, i) => r[0] >= b ? i : -1).filter(i => i >= 0);
        if (!T.cls.some(r => r[0] === b)) throw new Error('조건의 경계가 계급 경계가 아님');
        const un = idx.filter(i => !F[i]); want[1] = want[1]; if (un.length === 1) F[un[0]] = sub(div(want, [100, 1]), sum(idx.filter(i => F[i]).map(i => F[i])));
      }
    }
  }
  if (hasF && Nn && !eq(sum(F.map(x => x || [0, 1])), Nn) && F.every(Boolean)) throw new Error('도수의 합이 합계와 다름');
  if (hasF && F.every(Boolean) && Rl.every(Boolean) && relCol >= 0) F.forEach((x, i) => { if (!eq(div(x, Nn), Rl[i])) throw new Error('상대도수가 맞지 않음'); });
  const get = L => { const o = lab[L]; if (!o) throw new Error(L + ' 없음'); const v = o.t === 'one' ? (Rl.every(Boolean) ? sum(Rl) : null) : o.t === 'f' ? F[o.i] : o.t === 'r' ? Rl[o.i] : Nn; if (!v) throw new Error(L + '를 못 구함'); if (o.t === 'f' && (v[1] !== 1 || v[0] < 0)) throw new Error('도수가 자연수 아님'); return v; };
  return { F, Rl, N: Nn, get };
}
// 계급·도수를 가진 자료에서 묻는 것에 답하기
function answerDist(h, cls, F, Nn, u) {
  let m;
  if (/전체 학생 수(는|를)/.test(h)) return {val: sum(F)};
  if (/계급의 크기(는|를)/.test(h)) { const w = cls[0][1] - cls[0][0]; return {val: Q(w), pred: c => +c.replace(/[^\d.]/g, '') === w, same: a => +a.replace(/[^\d.]/g, '') === w}; }
  if (/도수가 가장 큰 계급/.test(h)) { const mx = Math.max(...F.map(num)), ids = F.map((x, i) => num(x) === mx ? i : -1).filter(i => i >= 0); if (ids.length !== 1) throw new Error('가장 큰 계급 여러 개'); return {pred: c => c === clsS(cls[ids[0]], u)}; }
  if ((m = h.match(/쪽에서 (\d+)번째인 학생이 속하는 계급/))) {
    const r = +m[1], ord = cls.map((_, i) => i); if (bigSide(h)) ord.reverse(); let acc = 0, at = -1;
    for (const i of ord) { if (at < 0 && acc + num(F[i]) >= r) at = i; acc += num(F[i]); } return {pred: c => c === clsS(cls[at], u)};
  }
  if ((m = h.match(/(\d+)\D{1,3} (이상|미만)인 학생(은 전체의 몇 %| 수)/))) {
    const b = +m[1]; if (!cls.some(r => r[0] === b)) throw new Error('경계 아님');
    const c = sum(cls.map((r, i) => (m[2] === '이상' ? r[0] >= b : r[1] <= b) ? F[i] : [0, 1]));
    return {val: /몇 %/.test(m[3]) ? div(mul(c, [100, 1]), Nn) : c};
  }
  if (/(직사각형의 넓이의 합|둘러싸인 부분의 넓이)(은|는|을)/.test(h)) return {val: mul(Q(cls[0][1] - cls[0][0]), sum(F))};
  if ((m = h.match(/(\d+)\D{1,3} 이상 (\d+)\D{1,3} 미만인 계급의 직사각형의 넓이는 (\d+)\D{1,3} 이상 (\d+)\D{1,3} 미만인 계급의 직사각형의 넓이의 몇 배/))) {
    const i = cls.findIndex(r => r[0] === +m[1] && r[1] === +m[2]), j = cls.findIndex(r => r[0] === +m[3] && r[1] === +m[4]); return {val: div(F[i], F[j])};
  }
  throw new Error('묻는 것을 모름: ' + h.slice(-60));
}
function solve({q, raw}) {
  const h = H.head(raw); let m;
  // 줄기와 잎 그림
  if (/줄기와 잎 그림/.test(h)) {
    const {vals: a, unit} = H.stemleaf(raw), s = a.slice().sort((x, y) => x - y), n = s.length;
    if (/전체 학생 수/.test(h)) return {val: Q(n)};
    if (/잎이 가장 많은 줄기/.test(h)) { const c = {}; s.forEach(v => { const t = Math.floor(v / 10); c[t] = (c[t] || 0) + 1; }); const mx = Math.max(...Object.values(c)), ks = Object.keys(c).filter(t => c[t] === mx); if (ks.length !== 1) throw new Error('여러 줄기'); return {val: Q(+ks[0])}; }
    if (/가장 큰 값과 가장 작은 값의 차/.test(h)) return {val: Q(s[n - 1] - s[0])};
    if ((m = h.match(/(\d+)\D{1,3} 이상인 학생 수/))) return {val: Q(s.filter(v => v >= +m[1]).length)};
    if ((m = h.match(/쪽에서 (\d+)번째인 학생의/))) { if (!bigSide(h)) throw new Error('방향'); const r = +m[1], v = s[n - r]; if (s[n - r - 1] === v || s[n - r + 1] === v) throw new Error('같은 값이 있어 순위가 애매'); return {val: Q(v)}; }
    if (/중앙값/.test(h)) return {val: H.median(a.map(v => Q(v)))};
    if ((m = h.match(/줄기가 (\d+)인 학생은 전체의 몇 %/))) return {val: Q(s.filter(v => Math.floor(v / 10) === +m[1]).length * 100, n)};
    if ((m = h.match(/상위 (\d+)% 이내에 들려면 최소/))) { const r = n * +m[1] / 100; if (r !== Math.round(r)) throw new Error('인원 정수 아님'); if (s[n - r - 1] === s[n - r]) throw new Error('경계에 같은 값'); return {val: Q(s[n - r])}; }
    throw new Error('줄기와 잎: 묻는 것을 모름');
  }
  // 두 반 비교
  if (/1반과 2반/.test(h)) {
    const T = H.ftable(raw), b = +h.match(/(\d+)\D{1,3} 이상인 학생의 비율/)[1], idx = T.cls.map((r, i) => r[0] >= b ? i : -1).filter(i => i >= 0);
    const c1 = idx.reduce((s, i) => s + +T.cols[0][i], 0), c2 = idx.reduce((s, i) => s + +T.cols[1][i], 0), n1 = +T.tot[0], n2 = +T.tot[1];
    [0, 1].forEach(j => { if (T.cols[j].reduce((s, x) => s + +x, 0) !== +T.tot[j]) throw new Error('합계 다름'); });
    const p1 = c1 * 100 / n1, p2 = c2 * 100 / n2; if (p1 === p2) throw new Error('같음'); const win = p1 > p2 ? '1반' : '2반', pw = Math.max(p1, p2);
    return {same: a => a.startsWith(win + ' '), pred: c => c === win + ', ' + pw + '%'};
  }
  // 상대도수 한 계급 (표 없음)
  if (!/<table|<svg/.test(raw)) {
    if ((m = h.match(/학생 (\d+)명 중 .+ (\d+)\D{1,3} 이상 (\d+)\D{1,3} 미만인 학생이 (\d+)명일 때, 이 계급의 상대도수/))) return {val: Q(+m[4], +m[1])};
    if ((m = h.match(/학생 (\d+)명의 .+ 상대도수가 ([\d.]+)(이었|였)다\. 이 계급의 도수/))) return {val: mul(Q(+m[1]), R(m[2]))};
    if ((m = h.match(/도수가 (\d+)명이고 상대도수가 ([\d.]+)(이었|였)다\. 이 반의 전체 학생 수/))) return {val: div(Q(+m[1]), R(m[2]))};
    if ((m = h.match(/도수는 (\d+)명이고 상대도수는 ([\d.]+)(이었|였)다\. 이때 .+ 상대도수가 ([\d.]+)이면 이 계급의 도수/))) return {val: mul(div(Q(+m[1]), R(m[2])), R(m[4]))};
    throw new Error('상대도수: 묻는 것을 모름');
  }
  // 그래프
  if (/<svg class="sg"/.test(raw)) {
    const g = H.chartFreq(raw), u = (h.match(/(\d+)(점|cm|분|m|kg|회|초|시간) (이상|미만)/) || [0, 0, ''])[2] || '';
    if (/일부가 찢어져/.test(h)) {
      m = h.match(/학생 (\d+)명의 .+ (\d+)\D{1,3} 이상인 학생이 전체의 (\d+)%일 때, (\d+)\D{1,3} 이상 (\d+)\D{1,3} 미만인 계급의 도수/);
      const Nn = +m[1], b = +m[2], over = Nn * +m[3] / 100, lo = +m[4];
      if (g.cls.some(r => r[0] === lo)) throw new Error('찢어진 계급이 보임');
      const seen = g.cls.reduce((s, r, i) => s + (r[0] >= b ? g.f[i] : 0), 0), x = over - seen;
      const allSeen = g.f.reduce((s, v) => s + v, 0); if (allSeen + x !== Nn) throw new Error('전체 학생 수와 맞지 않음');
      return {val: Q(x)};
    }
    const unit = (h.match(/(\d+)(cm|kg|m|점|분|회|초|시간)/) || [])[2] || '';
    return answerDist(h, g.cls, g.f.map(v => Q(v)), sum(g.f.map(v => Q(v))), unit || unitOf(raw));
  }
  // 표 (도수분포표·상대도수표)
  const T = H.ftable(raw), S = solveTable(T, h), u = (T.head[0].match(/\(([^)]+)\)/) || [])[1];
  if ((m = h.match(/([A-C])의 값/))) return {val: S.get(m[1])};
  if (/몇 %/.test(h) && !S.F.every(Boolean)) { // 상대도수만 있는 표
    m = h.match(/(\d+)\D{1,3} (이상|미만)인 학생은 전체의 몇 %/); const b = +m[1];
    return {val: mul(sum(T.cls.map((r, i) => (m[2] === '이상' ? r[0] >= b : r[1] <= b) ? S.Rl[i] : [0, 1])), [100, 1])};
  }
  return answerDist(h, T.cls, S.F, S.N, u);
}
function unitOf(raw) { const s = V.svgs(raw).find(x => /class="sg"/.test(x)); const m = s.match(/>\(([^)]+)\)<\/text>/g); return m ? m[m.length - 1].replace(/^>\(|\)<\/text>$/g, '') : ''; }
['f_stem', 'f_tbl', 'f_hist', 'f_poly', 'f_rel', 'f_stem1', 'f_tbl1', 'f_hist1', 'f_poly1', 'f_rel1', 'f_stem2', 'f_tbl2', 'f_hist2', 'f_cmp'].forEach(n => mc(n, solve));
['sr_f_stem2', 'sr_f_tbl1', 'sr_f_hist1', 'sr_f_two', 'sr_f_hist2', 'sr_f_rel2'].forEach(n => sr(n, solve));
const TRUTH = {
  '계급의 크기는 변량을 나눈 구간의 너비이다.': 1, '계급의 개수가 많을수록 계급의 크기도 항상 크다.': 0,
  '도수는 각 계급에 속하는 변량의 개수이다.': 1, '도수분포표를 보면 각 변량의 정확한 값을 알 수 있다.': 0,
  '히스토그램에서 각 직사각형의 넓이는 각 계급의 도수에 정비례한다.': 1, '히스토그램에서 직사각형의 가로의 길이는 각 계급의 도수를 나타낸다.': 0,
  '도수분포다각형과 가로축으로 둘러싸인 부분의 넓이는 히스토그램의 각 직사각형의 넓이의 합과 같다.': 1, '도수분포다각형과 가로축으로 둘러싸인 부분의 넓이는 히스토그램의 각 직사각형의 넓이의 합보다 크다.': 0,
  '상대도수의 총합은 항상 1이다.': 1, '상대도수는 1보다 클 수도 있다.': 0,
  '도수의 총합이 다른 두 집단의 분포를 비교할 때는 상대도수를 이용하면 편리하다.': 1, '도수의 총합이 다른 두 집단에서 도수가 큰 계급은 상대도수도 항상 크다.': 0,
  '상대도수는 그 계급의 도수에 정비례한다.': 1, '줄기와 잎 그림에서 줄기에는 중복되는 수를 모두 쓴다.': 0 };
const truth = c => { if (!(c in TRUTH)) throw new Error('모르는 문장 ' + c); return !!TRUTH[c]; };
mc('f_tf', ({q}) => { const ng = /옳지 않은/.test(q); return {pred: c => ng ? !truth(c) : truth(c)}; });
V.report(R_, 'freq');
