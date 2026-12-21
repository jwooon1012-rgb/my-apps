/* 중3 모의고사 단원 (1): 제곱근과 실수, 다항식의 곱셈
   객관식은 [만드는 함수, 난이도(1 쉬움 · 2 보통 · 3 어려움)], 서술형도 같은 모양이에요.
   교재 문제를 옮기지 않고, 학교 시험에 자주 나오는 유형을 숫자와 상황을 바꿔 새로 만들어요.
   근호(√)는 √<span class="rt">…</span>로 써서 숫자 위에 가로줄이 이어지게 해요. */
window.makeG3a = function (K) {
  "use strict";
  // 제곱·곱 쓰기: x, 5 같은 한 글자·자연수는 괄호 없이 (x² , 2 × x × 5), 음수·여러 글자는 괄호
  function SQ(t) { return /^([a-z]|\d+)$/.test(t) ? t + "²" : "(" + t + ")²"; }
  function PR(t) { return /^−/.test(t) ? "(" + t + ")" : t; }
  var ri = K.ri, nz = K.nz, pick = K.pick, num = K.num, poly = K.poly, gcd = K.gcd, M = K.M, Q = K.Q, qa = K.qa, qs = K.qs, qm = K.qm, qd = K.qd, qeq = K.qeq, isInt = K.isInt, qv = K.qv;
  var FE = K.FE, F = K.F, X = K.X, cm = K.cm, sc = K.sc, lin = K.lin, px = K.px, dec = K.dec, LT = K.LT, GT = K.GT;
  var jo = K.jo, joE = K.joE, retry = K.retry, shuffle = K.shuffle, lcm = K.lcm, factorize = K.factorize, factStr = K.factStr, NUMS = K.NUMS;
  var mcNum = K.mcNum, mcStr = K.mcStr, mcList = K.mcList, mcTF = K.mcTF, sr = K.sr, OK = K.OK;
  function MODE() { return pick(["옳은", "옳지 않은"]); }
  function askTF(mode) { return mode === "옳은" ? "옳은 것은?" : "옳지 않은 것은?"; }
  function uniq(a) { var seen = {}; return a.filter(function (x) { if (x == null || seen[x]) return false; seen[x] = 1; return true; }); }

  /* =================================================================
     근호가 있는 수: {근호 안의 수(제곱인수 없음): 유리수 계수}  예) 3 − 2√5 → {1: [3, 1], 5: [−2, 1]}
     ================================================================= */
  function rt(n) { return '√<span class="rt">' + n + "</span>"; }
  function sqf(n) { var a = 1, b = n; for (var p = 2; p * p <= b; p++) while (b % (p * p) === 0) { b /= p * p; a *= p; } return [a, b]; }
  function isSq(n) { var r = Math.round(Math.sqrt(n)); return r * r === n; }
  function S(c, r) { // c√r (c: 정수 또는 [분자, 분모])
    c = Array.isArray(c) ? Q(c[0], c[1]) : Q(c); r = r === undefined ? 1 : r;
    var o = {}; if (!c[0] || !r) return o; var f = sqf(r); o[f[1]] = qm(c, Q(f[0])); return o;
  }
  function sA(x, y) { var o = {}, k; for (k in x) o[k] = x[k]; for (k in y) o[k] = o[k] ? qa(o[k], y[k]) : y[k]; for (k in o) if (!o[k][0]) delete o[k]; return o; }
  function sN(x) { var o = {}; for (var k in x) o[k] = Q(-x[k][0], x[k][1]); return o; }
  function sS(x, y) { return sA(x, sN(y)); }
  function sM(x, y) { var o = {}; for (var i in x) for (var j in y) o = sA(o, S(qm(x[i], y[j]), i * j)); return o; }
  function sK(x, k) { return sM(x, S(k)); }
  function sV(x) { var v = 0; for (var k in x) v += qv(x[k]) * Math.sqrt(+k); return v; }
  function sRat(x) { var ks = Object.keys(x); return !ks.length ? Q(0) : ks.length === 1 && ks[0] === "1" ? x[1] : null; }
  function sInv(x) { // 1/x (항이 한두 개일 때, 켤레로 유리화)
    var ks = Object.keys(x);
    if (ks.length === 1) { var k = +ks[0]; return S(qd(Q(1), qm(x[k], Q(k))), k); }
    if (ks.length !== 2) return null;
    var p = S(x[ks[0]], +ks[0]), q = S(x[ks[1]], +ks[1]), d = sRat(sS(sM(p, p), sM(q, q)));
    if (!d || !d[0]) return null; return sK(sS(p, q), qd(Q(1), d));
  }
  function sTerm(c, k) { return k === 1 ? String(c) : (c === 1 ? "" : c) + rt(k); }
  function sStr(x) {
    var ks = Object.keys(x).map(Number).sort(function (a, b) { return a - b; }); if (!ks.length) return "0";
    var L = 1; ks.forEach(function (k) { L = lcm(L, x[k][1]); });
    var ts = ks.map(function (k) { return [x[k][0] * L / x[k][1], k]; });
    // 유리수 부분이 음수이고 양수인 근호 항이 있으면 근호 항을 앞에 (√5 − 1)
    if (ts[0][1] === 1 && ts[0][0] < 0) { var pi = -1; ts.forEach(function (t, i) { if (pi < 0 && t[1] !== 1 && t[0] > 0) pi = i; }); if (pi > 0) { var t0 = ts.splice(pi, 1)[0]; ts.unshift(t0); } }
    var neg = L > 1 && ts.every(function (t) { return t[0] < 0; });
    if (neg) ts = ts.map(function (t) { return [-t[0], t[1]]; });
    var s = "";
    ts.forEach(function (t, i) { var c = t[0], body = sTerm(Math.abs(c), t[1]); s += i ? (c < 0 ? " " + M + " " : " + ") + body : (c < 0 ? M : "") + body; });
    if (L > 1) s = FE(s, L);
    return (neg ? M : "") + s;
  }
  function raw(c, r) { return (c === 1 ? "" : c === -1 ? M : num(c)) + rt(r); } // 정리하지 않은 그대로 c√r
  function sP(x) { var s = sStr(x); return Object.keys(x).length > 1 || s.charAt(0) === M ? "(" + s + ")" : s; }
  function ap(v) { return (Math.round(v * 100) / 100).toFixed(2).replace(/0$/, "").replace(/\.0$/, "").replace("-", M); }
  function rNear(A) { return [sA(A, S(1)), sA(A, S(-1)), sN(A), sK(A, 2), sK(A, Q(1, 2)), sA(A, S(2)), sA(A, S(-2)), sA(A, S(3)), sA(A, S(-3))]; }
  // 근호가 있는 수 보기: 값이 작은 것부터 차례로 놓고, 정답이 t번째 근처에 오게 골라요.
  function mcR(q, A, errs, s, o) {
    o = o || {};
    var show = o.fmt || sStr, Av = sV(A), seen = {}, pool = [];
    seen[show(A)] = 1;
    function add(v, pri) {
      if (!v) return; var t = show(v), x = sV(v);
      if (!isFinite(x) || seen[t] || Math.abs(x - Av) < 1e-9) return;
      if (o.ok && !o.ok(v)) return;
      for (var i = 0; i < pool.length; i++) if (Math.abs(pool[i].x - x) < 1e-9) return;
      seen[t] = 1; pool.push({ v: v, x: x, t: t, pri: pri });
    }
    (errs || []).forEach(function (e) { add(e, 0); });
    (o.near ? o.near(A) : rNear(A)).forEach(function (e) { add(e, 1); });
    if (pool.length < 4) return null;
    return { kind: "mc", q: q, fin: function (t) {
      var dist = function (p) { return Math.abs(p.x - Av); }, srt = function (a) { return a.sort(function (p, r) { return p.pri - r.pri || dist(p) - dist(r); }); };
      var less = srt(pool.filter(function (p) { return p.x < Av; })), more = srt(pool.filter(function (p) { return p.x > Av; }));
      var errN = Math.min(4, pool.filter(function (p) { return !p.pri; }).length), best = null;
      for (var k = 0; k <= 4; k++) {
        if (less.length < k || more.length < 4 - k) continue;
        var ch = less.slice(0, k).concat(more.slice(0, 4 - k)), dropped = errN - ch.filter(function (p) { return !p.pri; }).length, cost = Math.abs(k - t) + 0.7 * dropped;
        if (!best || cost < best.cost) best = { cost: cost, ch: ch };
      }
      if (!best) return null;
      var list = best.ch.concat([{ x: Av, t: show(A), A: 1 }]).sort(function (p, r) { return p.x - r.x; }), ai = -1;
      list.forEach(function (p, i) { if (p.A) ai = i; });
      var chs = list.map(function (p) { return X((o.pre || "") + p.t + (o.u || "")); });
      return { ch: chs, ans: ai, s: typeof s === "function" ? s(chs, ai) : s };
    } };
  }
  var NSQ = [2, 3, 5, 6, 7, 10, 11, 13, 14, 15]; // 제곱인수가 없는 수

  /* =================================================================
     제곱근과 실수
     ================================================================= */
  function r_def() { return retry(function () {
    var mode = MODE(), k = ri(2, 12), m = k * k, n = pick(NSQ), Tr = [], Fa = [];
    function it(g, t, f, wt, wf) { Tr.push({ t: t, w: wt, g: g }); Fa.push({ t: f, w: wf, g: g }); }
    var mk = X("±" + k), sk = sStr(S(1, k));
    it(1, m + "의 제곱근은 " + mk + "이다.", m + "의 제곱근은 " + k + "이다.", k + "² = " + m + ", (" + M + k + ")² = " + m, "제곱하여 " + m + jo(m, "이") + " 되는 수는 " + k + "와 " + M + k + " → " + m + "의 제곱근은 ±" + k);
    it(2, "제곱근 " + m + jo(m, "은") + " " + k + "이다.", "제곱근 " + m + jo(m, "은") + " " + mk + "이다.", "제곱근 " + m + " = " + rt(m) + " = " + k, "제곱근 " + m + jo(m, "은") + " " + rt(m) + " = " + k + " (양수 하나)");
    it(3, "음수의 제곱근은 없다.", X(M + m) + "의 제곱근은 " + mk + "이다.", "제곱하여 음수가 되는 수는 없어요", "제곱하여 음수가 되는 수는 없으므로 " + M + m + "의 제곱근은 없어요");
    it(4, "0의 제곱근은 0 하나뿐이다.", "0의 제곱근은 없다.", "0² = 0", "0² = 0이므로 0의 제곱근은 0");
    it(5, n + "의 제곱근은 " + X("±" + rt(n)) + "이다.", n + "의 제곱근은 " + X(rt(n)) + "이다.", "양수의 제곱근은 양수와 음수 두 개", "양수의 제곱근은 두 개 → " + n + "의 제곱근은 ±" + rt(n));
    if (!isSq(k)) it(6, X(rt(m)) + "의 제곱근은 " + X("±" + sk) + "이다.", X(rt(m)) + "의 제곱근은 " + mk + "이다.", rt(m) + " = " + k + "이므로 " + k + "의 제곱근 ±" + sk, rt(m) + " = " + k + "이므로 " + rt(m) + "의 제곱근은 " + k + "의 제곱근 ±" + sk);
    it(7, X("(" + M + k + ")²") + "의 제곱근은 " + mk + "이다.", X("(" + M + k + ")²") + "의 제곱근은 " + X(M + k) + "이다.", "(" + M + k + ")² = " + m + "의 제곱근은 ±" + k, "(" + M + k + ")² = " + m + "의 제곱근은 ±" + k);
    it(8, X(rt("(" + M + k + ")²") + " = " + k) + "이다.", X(rt("(" + M + k + ")²") + " = " + M + k) + "이다.", rt("(" + M + k + ")²") + " = " + rt(m) + " = " + k, rt("(" + M + k + ")²") + " = " + rt(m) + " = " + k + " (근호를 벗기면 항상 0 이상)");
    it(9, X("x² = " + n) + "이면 " + X("x = ±" + rt(n)) + "이다.", X("x² = " + n) + "이면 " + X("x = " + rt(n)) + "이다.", "제곱하여 " + n + jo(n, "이") + " 되는 수는 ±" + rt(n), "x는 " + n + "의 제곱근이므로 x = ±" + rt(n));
    return mcTF("제곱근에 대한 설명으로 " + askTF(mode), mode, Tr, Fa, "");
  }); }
  function r_root() { return retry(function () {
    var kind = ri(0, 3), k, m, q, right, wr, s;
    if (kind === 0) {
      k = ri(2, 15); m = k * k;
      q = "다음 중 " + X("(" + M + k + ")²") + "의 제곱근은?"; right = "±" + k;
      wr = [String(k), M + k, "±" + sStr(S(1, k)), "±" + m, String(m), M + m];
      s = "(" + M + k + ")² = " + m + "이고, 제곱하여 " + m + jo(m, "이") + " 되는 수는 ±" + k;
    } else if (kind === 1) {
      k = pick([2, 3, 5, 6, 7, 8, 10, 11, 12]); m = k * k;
      q = "다음 중 " + X(rt(m)) + "의 제곱근은?"; right = "±" + sStr(S(1, k));
      wr = ["±" + k, String(k), sStr(S(1, k)), M + sStr(S(1, k)), "±" + m];
      s = rt(m) + " = " + k + "이므로 " + rt(m) + "의 제곱근은 " + k + "의 제곱근 ±" + sStr(S(1, k));
    } else if (kind === 2) {
      k = ri(2, 15); m = k * k;
      q = "다음 중 제곱근 " + m + "의 값은?"; right = String(k);
      wr = ["±" + k, M + k, sStr(S(1, k)), "±" + sStr(S(1, k)), String(m)];
      s = "제곱근 " + m + jo(m, "은") + " " + rt(m) + "이므로 " + rt(m) + " = " + k + " (양수 하나)";
    } else {
      var a = ri(1, 9), b = ri(2, 9); if (gcd(a, b) !== 1) return null;
      q = "다음 중 " + X(FE(a * a, b * b)) + "의 음의 제곱근은?"; right = M + FE(a, b);
      wr = [FE(a, b), "±" + FE(a, b), M + FE(a * a, b * b), M + FE(a, b * b), M + FE(a * a, b)];
      s = "(" + FE(a, b) + ")² = " + FE(a * a, b * b) + "이므로 " + FE(a * a, b * b) + "의 제곱근은 ±" + FE(a, b) + " → 음의 제곱근은 " + M + FE(a, b);
    }
    return mcStr(q, X(right), uniq(wr).filter(function (w) { return w !== right; }).map(X), s);
  }); }
  function r_prop() { return retry(function () {
    function T(kind) {
      var a = ri(2, 13), b = ri(2, 12);
      if (kind === 0) return { s: "(" + rt(a) + ")²", v: a, e: null, w: "(" + rt(a) + ")² = " + a };
      if (kind === 1) return { s: "(" + M + rt(a) + ")²", v: a, e: -a, w: "(" + M + rt(a) + ")² = " + a };
      if (kind === 2) return { s: rt(b * b), v: b, e: null, w: rt(b * b) + " = " + b };
      if (kind === 3) return { s: rt("(" + M + b + ")²"), v: b, e: -b, w: rt("(" + M + b + ")²") + " = " + b };
      return { s: M + rt("(" + M + b + ")²"), v: -b, e: b, w: M + rt("(" + M + b + ")²") + " = " + M + b };
    }
    var kinds = shuffle([0, 1, 2, 3, 4]).slice(0, 3); if (kinds.indexOf(1) < 0 && kinds.indexOf(3) < 0) return null;
    var ts = kinds.map(T), ops = [pick(["+", M]), pick(["+", M])];
    if (ts[1].s.charAt(0) === M || ts[2].s.charAt(0) === M) return null;
    function val(vs) { var v = vs[0]; for (var i = 0; i < 2; i++) v = ops[i] === "+" ? v + vs[i + 1] : v - vs[i + 1]; return v; }
    var V = ts.map(function (t) { return t.v; }), ans = val(V), errs = [];
    ts.forEach(function (t, i) { if (t.e !== null) { var W = V.slice(); W[i] = t.e; errs.push(val(W)); } });
    errs.push(val(ts.map(function (t) { return t.e !== null ? t.e : t.v; })));
    errs.push(val(ts.map(function (t) { return -t.v; })));
    var ex = ts[0].s + " " + ops[0] + " " + ts[1].s + " " + ops[1] + " " + ts[2].s;
    return mcNum(X(ex) + joE(ex, "을") + " 계산하면?", ans, errs,
      ts.map(function (t) { return t.w; }).join(", ") + " → " + num(V[0]) + " " + ops[0] + " " + num(V[1]) + " " + ops[1] + " " + num(V[2]) + " = " + num(ans), { ok: OK.int });
  }); }
  function r_cmp() { return retry(function () {
    var mode = MODE(), Tr = [], Fa = [], used = {};
    for (var g = 0; g < 7; g++) {
      var kind = ri(0, 4), L, R, lv, rv, why;
      if (kind === 0 || kind === 1) {
        var k = ri(2, 6), a = k * k + nz(-3, 3); if (a < 2 || isSq(a)) { g--; continue; }
        if (kind === 0) { L = rt(a); R = String(k); lv = Math.sqrt(a); rv = k; why = k + " = " + rt(k * k); }
        else { L = M + rt(a); R = M + k; lv = -Math.sqrt(a); rv = -k; why = k + " = " + rt(k * k) + "이고, 음수는 절댓값이 큰 쪽이 작아요"; }
      } else if (kind === 2) {
        var p = ri(2, 20), q = ri(2, 20); if (p === q) { g--; continue; }
        L = rt(p); R = rt(q); lv = Math.sqrt(p); rv = Math.sqrt(q); why = "근호 안의 수가 클수록 커요";
      } else if (kind === 3) {
        var e = ri(1, 8); L = rt("0." + e); R = "0." + e; lv = Math.sqrt(e / 10); rv = e / 10; why = "0." + e + " = " + rt(dec(e * e, 2)) + "이고 0." + e + " &gt; " + dec(e * e, 2);
      } else {
        var u = ri(2, 5), v = pick([2, 3, 5, 6, 7]), w = u * u * v, z = w + nz(-6, 6); if (z < 2 || z === w) { g--; continue; }
        L = u + rt(v); R = rt(z); lv = u * Math.sqrt(v); rv = Math.sqrt(z); why = u + rt(v) + " = " + rt(w);
      }
      if (Math.abs(lv - rv) < 1e-9 || used[L + R]) { g--; continue; } used[L + R] = 1;
      var rel = lv < rv ? LT : GT, bad = lv < rv ? GT : LT;
      Tr.push({ t: X(L + " " + rel + " " + R), w: why, g: g });
      Fa.push({ t: X(L + " " + bad + " " + R), w: why + " → " + L + " " + rel + " " + R, g: g });
    }
    return mcTF("다음 중 두 수의 대소 관계가 " + askTF(mode), mode, Tr, Fa, "");
  }); }
  // 유리수·무리수 판단용 수 만들기
  function irrItem() {
    var k = ri(0, 6), n = pick(NSQ);
    if (k === 0) return { t: rt(n), w: rt(n) + jo(n, "은") + " 순환하지 않는 무한소수" };
    if (k === 1) return { t: M + rt(n * pick([1, 4])), w: "근호 안이 제곱수가 아니에요" };
    if (k === 2) return { t: "π", w: "π는 순환하지 않는 무한소수" };
    if (k === 3) { var a = ri(1, 5); return { t: a + " + " + rt(n), w: "(유리수) + (무리수)는 무리수" }; }
    if (k === 4) { var e = pick([2, 3, 5, 6, 7, 8]); return { t: rt("0." + e), w: rt("0." + e) + " = " + rt(FE(e, 10)) + " (근호 안이 제곱수가 아님)" }; }
    if (k === 5) { var b = pick([2, 3, 5, 6, 7]), c = pick([3, 5, 7]); if (b === c) return irrItem(); return { t: rt(FE(b, c * c)), w: rt(FE(b, c * c)) + " = " + FE(rt(b), c) }; }
    return { t: rt(FE(n, 4)), w: rt(FE(n, 4)) + " = " + FE(rt(n), 2) };
  }
  function ratItem() {
    var k = ri(0, 6), a = ri(2, 12);
    if (k === 0) return { t: rt(a * a), w: rt(a * a) + " = " + a };
    if (k === 1) { var b = ri(1, 9), c = ri(2, 9); if (gcd(b, c) !== 1) return ratItem(); return { t: M + rt(FE(b * b, c * c)), w: M + rt(FE(b * b, c * c)) + " = " + M + FE(b, c) }; }
    if (k === 2) { var d = ri(1, 9), sq = d * d; return { t: rt("0." + (sq < 10 ? "0" + sq : sq)), w: rt("0." + (sq < 10 ? "0" + sq : sq)) + " = 0." + d }; }
    if (k === 3) { var e = ri(1, 9); return { t: "0." + '<span class="rd">' + e + "</span>", w: "순환소수는 유리수 (= " + FE(e, 9) + ")" }; }
    if (k === 4) { var n = pick(NSQ); return { t: "(" + rt(n) + ")²", w: "(" + rt(n) + ")² = " + n }; }
    if (k === 5) { var m = ri(2, 3), p = ri(2, 3); return { t: rt(FE(m * m * p, p)), w: rt(FE(m * m * p, p)) + " = " + rt(m * m) + " = " + m }; }
    var f = ri(2, 9); return { t: rt(f * f) + " " + M + " 1", w: rt(f * f) + " " + M + " 1 = " + (f - 1) };
  }
  function r_irr() { return retry(function () {
    var want = pick(["무리수", "유리수"]), right = want === "무리수" ? irrItem() : ratItem(), others = [], note = {};
    for (var i = 0; i < 12; i++) others.push(want === "무리수" ? ratItem() : irrItem());
    note[X(right.t)] = right.w + " → " + want;
    var ws = [];
    others.forEach(function (o) { var t = X(o.t); if (!note[t]) { note[t] = o.w + " → " + (want === "무리수" ? "유리수" : "무리수"); ws.push(t); } });
    if (ws.length < 4) return null;
    return mcStr("다음 중 " + want + "인 것은?", X(right.t), ws, function (ch) { return ch.map(function (c, i) { return NUMS[i] + " " + c + ": " + note[c]; }).join("<br>"); });
  }); }
  function r_irrCnt() { return retry(function () {
    var nI = ri(2, 4), list = [], seen = {};
    while (list.length < 7) {
      var irr = list.filter(function (x) { return x.irr; }).length < nI ? (list.length - list.filter(function (x) { return x.irr; }).length >= 7 - nI ? 1 : pick([0, 1])) : 0;
      var it = irr ? irrItem() : ratItem(); if (seen[it.t]) continue; seen[it.t] = 1; it.irr = irr; list.push(it);
    }
    list = shuffle(list);
    var c = list.filter(function (x) { return x.irr; }).length, withR = list.filter(function (x) { return x.t.indexOf("√") >= 0; }).length;
    return mcNum("다음 수 중 무리수의 개수는?" + '<div class="bogi">' + list.map(function (x) { return X(x.t); }).join(",&nbsp;&nbsp; ") + "</div>", c, [withR, 7 - c, c - 1, c + 1],
      list.map(function (x) { return x.t + ": " + x.w + (x.irr ? " (무리수)" : " (유리수)"); }).join("<br>") + "<br>무리수는 " + c + "개", { u: "개", ok: OK.nonneg });
  }); }
  function r_simp() { return retry(function () {
    var a = ri(2, 7), b = pick([2, 3, 5, 6, 7, 10, 11]), n = a * a * b; if (n > 300) return null;
    var errs = [a * a + b, a * b, a + n / a];
    for (var d = 2; d < a; d++) if (a % d === 0) errs.push(d + n / (d * d));
    return mcNum(X(rt(n) + " = a" + rt("b")) + "일 때, 자연수 a, b에 대하여 a + b의 값은? (단, b는 가장 작은 자연수)", a + b, errs,
      n + " = " + a + "² × " + b + "이므로 " + rt(n) + " = " + rt(a + "² × " + b) + " = " + a + rt(b) + " → a = " + a + ", b = " + b + " → a + b = " + (a + b), { ok: OK.nat });
  }); }
  function r_into() { return retry(function () {
    var a = ri(2, 7), b = pick([2, 3, 5, 6, 7, 10, 11]), c = a * a * b, neg = pick([0, 1]);
    return mcNum(X((neg ? M : "") + a + rt(b) + " = " + (neg ? M : "") + rt("c")) + "일 때, 자연수 c의 값은?", c, [a * b, a * a + b, a * b * b, 2 * a * b],
      (neg ? M : "") + a + rt(b) + " = " + (neg ? M : "") + rt(a + "² × " + b) + " = " + (neg ? M : "") + rt(c) + " → c = " + c, { ok: OK.nat });
  }); }
  function r_mul() { return retry(function () {
    var a = ri(1, 5), b = ri(1, 5), p = pick(NSQ), q = pick(NSQ); if (a * b === 1 || p === q) return null;
    var f = sqf(p * q); if (f[0] === 1) return null;
    var A = sM(S(a, p), S(b, q));
    var errs = [S(a + b, p * q), S(a * b, p + q), S(a * b * f[0] * f[0], f[1]), S(a * b, f[1]), S(a * b + f[0], f[1])];
    var ex = raw(a, p) + " × " + raw(b, q);
    return mcR(X(ex) + joE(ex, "을") + " 계산하면?", A, errs,
      ex + " = " + (a * b === 1 ? "" : a * b) + rt(p * q) + " = " + (a * b === 1 ? "" : a * b) + rt(f[0] * f[0] + " × " + f[1]) + " = " + sStr(A));
  }); }
  function r_ratDen() { return retry(function () {
    var kind = ri(0, 2), A, errs, top, bot, s;
    if (kind < 2) {
      var b = pick([2, 3, 5, 6, 7, 10]), c = kind ? ri(2, 4) : 1, a = pick([1, 2, 3, 4, 5, 6, 8, 9, 10, 12, 14, 15]); if (a === c) return null;
      A = S(Q(a, c * b), b); top = String(a); bot = raw(c, b);
      errs = [S(Q(a, c), b), S(Q(a, c * b * b), b), S(Q(a, c * b)), S(Q(a, c)), S(Q(a * b, c))];
      s = FE(a, bot) + " = " + FE(a + " × " + rt(b), bot + " × " + rt(b)) + " = " + FE((a === 1 ? "" : a) + rt(b), c * b) + " = " + sStr(A);
    } else {
      var p = pick([2, 3, 5, 6, 7]), r = pick([2, 3, 5, 7, 10]); if (p === r || sqf(p * r)[0] > 1) return null;
      A = S(Q(1, r), p * r); top = rt(p); bot = rt(r);
      errs = [S(1, p * r), S(Q(1, p), p * r), S(Q(1, r), p), S(Q(1, p * r), p * r), S(Q(p, r))];
      s = FE(rt(p), rt(r)) + " = " + FE(rt(p) + " × " + rt(r), rt(r) + " × " + rt(r)) + " = " + sStr(A);
    }
    return mcR(X(FE(top, bot)) + "의 분모를 유리화하면?", A, errs, s);
  }); }
  function r_add() { return retry(function () {
    var r = pick([2, 3, 5, 6, 7]), ks = [ri(1, 5), ri(1, 5), ri(1, 5)], sg = [1, pick([1, -1]), pick([1, -1])], form = [pick([0, 1]), pick([0, 1]), pick([0, 1])];
    if (form[0] + form[1] + form[2] < 2) return null;
    var co = ks.reduce(function (s, k, i) { return s + sg[i] * k; }, 0); if (!co || r * ks[0] * ks[0] > 200) return null;
    var show = ks.map(function (k, i) { return form[i] ? rt(k * k * r) : raw(k, r); });
    var ex = show[0] + (sg[1] > 0 ? " + " : " " + M + " ") + show[1] + (sg[2] > 0 ? " + " : " " + M + " ") + show[2];
    var errs = [S(co - 2 * sg[2] * ks[2], r), S(ks[0] + ks[1] + ks[2], r)];
    ks.forEach(function (k, i) { if (form[i] && k > 1) errs.push(S(co - sg[i] * k + sg[i] * k * k, r)); });
    if (form[0] + form[1] + form[2] === 3) errs.push(S(ks.reduce(function (s, k, i) { return s + sg[i] * k * k; }, 0), r));
    return mcR(X(ex) + joE(ex, "을") + " 계산하면?", S(co, r), errs,
      ks.map(function (k, i) { return form[i] ? rt(k * k * r) + " = " + raw(k, r) : null; }).filter(Boolean).join(", ") + " → " +
      ks.map(function (k, i) { return (i ? (sg[i] > 0 ? " + " : " " + M + " ") : "") + raw(k, r); }).join("") + " = " + sStr(S(co, r)));
  }); }
  function r_mix() { return retry(function () {
    var r = pick([2, 3, 5, 6, 7]), k1 = ri(1, 3), k2 = nz(-5, 5), j = ri(1, 4), m = j * r, t = ri(2, 4), sg2 = pick([1, -1]), sg3 = pick([1, -1]);
    var P1 = sM(S(1, r), sA(S(k1, r), S(k2))), P2 = S(j, r), P3 = S(t, r);
    var A = sA(sA(P1, sK(P2, -sg2)), sK(P3, sg3));
    var ex = rt(r) + "(" + raw(k1, r) + sc(k2) + ") " + (sg2 > 0 ? M : "+") + " " + FE(m, rt(r)) + (sg3 > 0 ? " + " : " " + M + " ") + rt(t * t * r);
    if (!Object.keys(A).length) return null;
    var rest = sA(sK(P2, -sg2), sK(P3, sg3));
    var errs = [sA(S(k1 * r + k2), rest), sA(sA(S(k1, r), S(k2, r)), rest), sA(sA(P1, sK(S(m, r), -sg2)), sK(P3, sg3)), sA(sA(P1, sK(P2, sg2)), sK(P3, sg3)), sA(sA(P1, sK(P2, -sg2)), sK(S(t * t, r), sg3))];
    return mcR(X(ex) + joE(ex, "을") + " 계산하면?", A, errs,
      rt(r) + "(" + raw(k1, r) + sc(k2) + ") = " + sStr(P1) + ", " + FE(m, rt(r)) + " = " + FE(m + rt(r), r) + " = " + sStr(P2) + ", " + rt(t * t * r) + " = " + sStr(P3) + " → " + sStr(A));
  }); }
  var TAB = { 2: [1414, 4472], 3: [1732, 5477], 5: [2236, 7071], 6: [2449, 7746], 7: [2646, 8367] };
  function r_approx() { return retry(function () {
    var a = pick([2, 3, 5, 6, 7]), T = TAB[a], e = pick([2, 3, 4, -1, -2, -3]);
    function nstr(e) { if (e >= 0) return String(a * Math.pow(10, e)); return "0." + Array(-e).join("0") + a; }
    // √(a × 10^e): e 짝수 → √a × 10^(e/2), e 홀수 → √(10a) × 10^((e−1)/2)
    function v(base, p) { var q = Q(T[base], 1000); return p >= 0 ? qm(q, Q(Math.pow(10, p))) : qd(q, Q(Math.pow(10, -p))); }
    var base = ((e % 2) + 2) % 2, pw = (e - base) / 2, ans = v(base, pw), errs = [];
    [0, 1].forEach(function (b) { for (var p = -3; p <= 2; p++) if (!(b === base && p === pw)) errs.push(v(b, p)); });
    errs = errs.filter(function (x) { return Math.abs(Math.log10(qv(x) / qv(ans))) < 1.6; });
    var radStr = nstr(e), split = base ? (e >= 0 ? rt(10 * a + " × " + Math.pow(10, e - 1)) : rt(FE(10 * a, Math.pow(10, 1 - e)))) : (e >= 0 ? rt(a + " × " + Math.pow(10, e)) : rt(FE(a, Math.pow(10, -e))));
    var outer = pw > 0 ? Math.pow(10, pw) + rt(base ? 10 * a : a) : pw < 0 ? FE(rt(base ? 10 * a : a), Math.pow(10, -pw)) : rt(base ? 10 * a : a);
    return mcNum(X(rt(a) + " = " + dec(T[0], 3)) + ", " + X(rt(10 * a) + " = " + dec(T[1], 3)) + "일 때, " + X(rt(radStr)) + "의 값은?", ans, errs,
      rt(radStr) + " = " + split + " = " + outer + " = " + (pw > 0 ? Math.pow(10, pw) + " × " : "") + dec(T[base], 3) + (pw < 0 ? " ÷ " + Math.pow(10, -pw) : "") + " = " + K.qdec(ans), { dec: true, noNear: true });
  }); }
  function r_intpart() { return retry(function () {
    var n = ri(2, 99); if (isSq(n)) return null;
    var f = Math.floor(Math.sqrt(n)), k = ri(1, 9), kind = ri(0, 2);
    var bnd = f + "² " + LT + " " + n + " " + LT + " " + (f + 1) + "²이므로 " + f + " " + LT + " " + rt(n) + " " + LT + " " + (f + 1);
    if (kind === 0) { // k + √n의 소수 부분
      var A = sA(S(1, n), S(-f));
      return mcR(X(k + " + " + rt(n)) + "의 소수 부분은?", A, [sA(S(1, n), S(k - f)), sA(S(1, n), S(-f - 1)), sA(S(1, n), S(-f - k - 1)), S(1, n)],
        bnd + " → " + (k + f) + " " + LT + " " + k + " + " + rt(n) + " " + LT + " " + (k + f + 1) + " → 정수 부분 " + (k + f) + ", 소수 부분 (" + k + " + " + rt(n) + ") " + M + " " + (k + f) + " = " + sStr(A));
    }
    if (k <= f) return null;
    if (kind === 1) { // k − √n의 정수 부분
      return mcNum(X(k + " " + M + " " + rt(n)) + "의 정수 부분은?", k - f - 1, [k - f, k - f + 1, f + 1 - k, f - k],
        bnd + " → " + M + (f + 1) + " " + LT + " " + M + rt(n) + " " + LT + " " + M + f + " → " + (k - f - 1) + " " + LT + " " + k + " " + M + " " + rt(n) + " " + LT + " " + (k - f) + " → 정수 부분 " + (k - f - 1), { ok: OK.int });
    }
    var B = sA(S(f + 1), S(-1, n)); // k − √n의 소수 부분
    return mcR(X(k + " " + M + " " + rt(n)) + "의 소수 부분은?", B, [sA(S(f), S(-1, n)), sA(S(1, n), S(-f)), sA(S(k - f), S(-1, n)), sA(S(1, n), S(-f - 1))],
      bnd + " → " + (k - f - 1) + " " + LT + " " + k + " " + M + " " + rt(n) + " " + LT + " " + (k - f) + " → 소수 부분 (" + k + " " + M + " " + rt(n) + ") " + M + " " + (k - f - 1) + " = " + sStr(B));
  }); }
  function r_nat() { return retry(function () {
    if (pick([0, 1])) {
      var m = ri(15, 99), c = Math.floor(Math.sqrt(m - 1)), ss = []; for (var s = 1; s <= c; s++) ss.push(s * s);
      var ex = rt(m + " " + M + " n");
      return mcNum(X(ex) + joE(ex, "이") + " 자연수가 되도록 하는 자연수 n의 개수는?", c, [c + 1, c - 1, c + 2, Math.floor(Math.sqrt(m))],
        m + " " + M + " n" + jo(1, "이") + " " + m + "보다 작은 제곱수 " + ss.join(", ") + " 중 하나 → n = " + ss.map(function (x) { return m - x; }).join(", ") + " → " + c + "개 (" + m + " " + M + " n = 0이면 " + rt(0) + " = 0은 자연수가 아님)", { u: "개", ok: OK.nat });
    }
    var m = pick([48, 72, 108, 180, 200, 288, 300, 360, 450, 98, 150, 252]), sqs = [];
    for (var t = 1; t * t <= m; t++) if (m % (t * t) === 0) sqs.push(t);
    var dv = 0; for (var d = 1; d <= m; d++) if (m % d === 0) dv++;
    var ex2 = rt(FE(m, "n"));
    return mcNum(X(ex2) + joE("n", "이") + " 자연수가 되도록 하는 자연수 n의 개수는?", sqs.length, [sqs.length - 1, sqs.length + 1, dv, sqs.length + 2],
      m + " = " + factStr(m) + " → " + FE(m, "n") + jo(1, "이") + " 제곱수 " + sqs.map(function (t) { return t * t; }).join(", ") + " 중 하나 → n = " + sqs.map(function (t) { return m / (t * t); }).join(", ") + " → " + sqs.length + "개", { u: "개", ok: OK.nat });
  }); }
  function r_count() { return retry(function () {
    var kind = ri(0, 2);
    if (kind === 0) {
      var a = ri(1, 6), b = ri(a + 1, 9), c = b * b - a * a - 1; if (c > 60) return null;
      var ex = a + " " + LT + " " + rt("x") + " " + LT + " " + b;
      return mcNum(X(ex) + jo(b, "을") + " 만족하는 자연수 x의 개수는?", c, [c + 1, c + 2, b - a - 1, b * b - a * a + 1],
        "각 변을 제곱하면 " + a * a + " " + LT + " x " + LT + " " + b * b + " → x = " + (a * a + 1) + ", …, " + (b * b - 1) + " → " + c + "개", { u: "개", ok: OK.nat });
    }
    var p = ri(2, 60), q = ri(p + 3, 99); if (isSq(p) || isSq(q)) return null;
    var fp = Math.floor(Math.sqrt(p)), fq = Math.floor(Math.sqrt(q));
    if (kind === 1) {
      var c1 = fq - fp; if (c1 < 1) return null;
      var ex1 = rt(p) + " " + LT + " x " + LT + " " + rt(q);
      return mcNum(X(ex1) + joE(ex1, "을") + " 만족하는 정수 x의 개수는?", c1, [c1 + 1, c1 - 1, q - p - 1, c1 + 2],
        fp + " " + LT + " " + rt(p) + " " + LT + " " + (fp + 1) + ", " + fq + " " + LT + " " + rt(q) + " " + LT + " " + (fq + 1) + " → x = " + (fp + 1) + (c1 > 1 ? ", …, " + fq : "") + " → " + c1 + "개", { u: "개", ok: OK.nonneg });
    }
    var p2 = ri(2, 40); if (isSq(p2)) return null; var fp2 = Math.floor(Math.sqrt(p2)), c2 = fp2 + fq + 1;
    var ex3 = M + rt(p2) + " " + LT + " x " + LT + " " + rt(q);
    return mcNum(X(ex3) + joE(ex3, "을") + " 만족하는 정수 x의 개수는?", c2, [c2 - 1, fq - fp2, c2 + 1, fq + fp2 + 2],
      M + (fp2 + 1) + " " + LT + " " + M + rt(p2) + " " + LT + " " + M + fp2 + ", " + fq + " " + LT + " " + rt(q) + " " + LT + " " + (fq + 1) + " → x = " + M + fp2 + ", …, 0, …, " + fq + " → " + c2 + "개 (0도 정수)", { u: "개", ok: OK.nat });
  }); }
  function r_abs() { return retry(function () {
    var p = nz(-5, 4), q = nz(p + 2, 6); if (q > 6 || !q) return null;
    var f1 = pick([0, 1]), f2 = pick([0, 1]), sg = pick([1, -1]);
    // 첫째: (a − p)² 또는 (p − a)², 둘째: (a − q)² 또는 (q − a)²
    var in1 = f1 ? poly([[p, ""], [-1, "a"]]) : lin(1, -p, "a"), in2 = f2 ? poly([[q, ""], [-1, "a"]]) : lin(1, -q, "a");
    // p < a < q: |a − p| = a − p, |a − q| = q − a
    var A1 = [1, -p], A2 = [-1, q], co = A1[0] + sg * A2[0], cn = A1[1] + sg * A2[1];
    var inV1 = f1 ? [-1, p] : [1, -p], inV2 = f2 ? [-1, q] : [1, -q];
    var L = function (c) { return X(lin(c[0], c[1], "a")); };
    var wr = [[inV1[0] + sg * inV2[0], inV1[1] + sg * inV2[1]], [-A1[0] + sg * A2[0], -A1[1] + sg * A2[1]], [A1[0] - sg * A2[0], A1[1] - sg * A2[1]], [-A1[0] - sg * A2[0], -A1[1] - sg * A2[1]], [co, -cn], [co + 1, cn]];
    var ex = rt("(" + in1 + ")²") + (sg > 0 ? " + " : " " + M + " ") + rt("(" + in2 + ")²");
    return mcStr(X(num(p) + " " + LT + " a " + LT + " " + num(q)) + "일 때, " + X(ex) + joE(ex, "을") + " 간단히 하면?", L([co, cn]), uniq(wr.map(L)).filter(function (w) { return w !== L([co, cn]); }),
      in1 + (f1 ? " " + LT + " 0" : " " + GT + " 0") + ", " + in2 + (f2 ? " " + GT + " 0" : " " + LT + " 0") + " → " + rt("(" + in1 + ")²") + " = " + lin(1, -p, "a") + ", " + rt("(" + in2 + ")²") + " = " + poly([[q, ""], [-1, "a"]]) +
      " → (" + lin(1, -p, "a") + ")" + (sg > 0 ? " + " : " " + M + " ") + "(" + poly([[q, ""], [-1, "a"]]) + ") = " + lin(co, cn, "a"));
  }); }
  // 수직선 위 모눈과 정사각형 그림 (한 칸 = 1)
  function lineSvg(b, p, q, right) {
    var u = 18, lo = b - 3, hi = b + 3, top = p + q, W = (hi - lo) * u + 24, H = top * u + 34, ox = 12, oy = 12;
    var X_ = function (x) { return (ox + (x - lo) * u).toFixed(1); }, Y_ = function (y) { return (oy + (top - y) * u).toFixed(1); };
    var s = '<svg class="nl2" viewBox="0 0 ' + W + " " + H + '" aria-hidden="true">';
    for (var x = lo; x <= hi; x++) s += '<line x1="' + X_(x) + '" y1="' + Y_(0) + '" x2="' + X_(x) + '" y2="' + Y_(top) + '" stroke="#ccc" stroke-width="0.6"/>';
    for (var y = 1; y <= top; y++) s += '<line x1="' + X_(lo) + '" y1="' + Y_(y) + '" x2="' + X_(hi) + '" y2="' + Y_(y) + '" stroke="#ccc" stroke-width="0.6"/>';
    s += '<line x1="2" y1="' + Y_(0) + '" x2="' + (W - 2) + '" y2="' + Y_(0) + '" stroke="#222" stroke-width="1"/>';
    for (x = lo; x <= hi; x++) s += '<text x="' + X_(x) + '" y="' + (+Y_(0) + 12) + '" font-size="9" text-anchor="middle" fill="#222">' + (x < 0 ? "−" + -x : x) + "</text>";
    var V = [[b, 0], [b + p, q], [b + p - q, q + p], [b - q, p]], nm = ["A", "B", "C", "D"], off = [[-3, 10], [4, 3], [-3, -4], [-9, 3]];
    s += '<polygon points="' + V.map(function (v) { return X_(v[0]) + "," + Y_(v[1]); }).join(" ") + '" fill="none" stroke="#1f3a5f" stroke-width="1.4"/>';
    V.forEach(function (v, i) { if (i) s += '<text x="' + (+X_(v[0]) + off[i][0]) + '" y="' + (+Y_(v[1]) + off[i][1]) + '" font-size="8.5" fill="#222">' + nm[i] + "</text>"; });
    s += '<text x="' + (+X_(b) + 3 * (p / q - q / p)).toFixed(1) + '" y="' + (+Y_(0) - 4) + '" font-size="8.5" text-anchor="middle" fill="#222">A</text>'; // A는 두 변 사이(정사각형 안쪽)에
    var rad = Math.sqrt(p * p + q * q), P = right ? b + rad : b - rad, from = right ? V[1] : V[3], R = (rad * u).toFixed(1);
    s += '<path d="M' + X_(from[0]) + " " + Y_(from[1]) + " A" + R + " " + R + " 0 0 " + (right ? 1 : 0) + " " + X_(P) + " " + Y_(0) + '" fill="none" stroke="#a07c45" stroke-width="1" stroke-dasharray="3 2"/>';
    s += '<circle class="pt" cx="' + X_(P) + '" cy="' + Y_(0) + '" r="2.2" fill="#222"/><text x="' + (+X_(P) + (right ? 3 : -9)) + '" y="' + (+Y_(0) - 4) + '" font-size="9" fill="#222">P</text>'; // P는 호의 바깥쪽에
    return s + "</svg>";
  }
  function r_line() { return retry(function () {
    var b = ri(-3, 3), pq = pick([[1, 1], [1, 2], [2, 1]]), p = pq[0], q = pq[1], r = p * p + q * q, right = pick([0, 1]);
    var sgn = right ? 1 : -1, A = sA(S(b), S(sgn, r));
    var errs = [sA(S(b), S(-sgn, r)), sA(S(-b), S(sgn, r)), sA(S(-b), S(-sgn, r)), sA(S(b + sgn), S(sgn, r)), sA(S(b - sgn), S(sgn, r)), sA(S(b), S(sgn, p + q))];
    return mcR("다음 그림은 한 칸의 한 변의 길이가 1인 모눈종이 위에 수직선과 정사각형 ABCD를 그린 것이다. " + (right ? "AB" : "AD") + " = AP일 때, 점 P에 대응하는 수는?" + '<span class="plq">' + lineSvg(b, p, q, right) + "</span>", A, errs,
      (right ? "AB" : "AD") + " = " + rt(p + "² + " + q + "²") + " = " + rt(r) + " → 점 P는 점 A(" + num(b) + ")에서 " + (right ? "오른쪽" : "왼쪽") + "으로 " + rt(r) + "만큼 → " + sStr(A));
  }); }
  function ordItem() {
    var k = ri(0, 5), n = pick([2, 3, 5, 6, 7, 8, 10, 11, 12, 13, 15]), a = ri(1, 4);
    if (k === 0) return S(nz(-3, 5));
    if (k === 1) return S(1, n);
    if (k === 2) return S(-1, n);
    if (k === 3) return sA(S(a), S(1, n));
    if (k === 4) return sA(S(a), S(-1, n));
    return sA(S(1, n), S(-a));
  }
  function r_order() { return retry(function () {
    var L = [], vs = [];
    while (L.length < 5) { var x = ordItem(), v = sV(x); if (vs.some(function (w) { return Math.abs(w - v) < 0.15; }) || Math.abs(v) > 6) continue; L.push(x); vs.push(v); }
    if (L.filter(function (x) { return Object.keys(x).length === 1 && x[1]; }).length > 1) return null;
    var srt = L.slice().sort(function (a, b) { return sV(a) - sV(b); }), k = ri(2, 4), asc = pick([0, 1]), target = asc ? srt[k - 1] : srt[5 - k], ai = L.indexOf(target);
    var appr = function (x) { return sRat(x) ? sStr(x) : sStr(x) + " (≈ " + ap(sV(x)) + ")"; };
    return mcList("다음 수를 " + (asc ? "작은" : "큰") + " 수부터 차례로 나열할 때, " + k + "번째에 오는 수는?", L.map(function (x) { return X(sStr(x)); }), ai,
      (asc ? srt : srt.slice().reverse()).map(appr).join(asc ? " &lt; " : " &gt; ") + " → " + k + "번째 수는 " + sStr(target));
  }); }
  function r_cmp2() { return retry(function () {
    var mode = MODE(), Tr = [], Fa = [], used = {};
    for (var g = 0; g < 7; g++) {
      var kind = ri(0, 3), Lx, Rx, why;
      var n = pick([2, 3, 5, 6, 7, 8, 10, 11, 12, 13, 15]), sn = Math.sqrt(n);
      if (kind === 0) { var a = ri(2, 5), c = Math.round(a - sn) + pick([0, 1]); Lx = sA(S(a), S(-1, n)); Rx = S(c); if (c < 0) { g--; continue; }
        why = "(" + sStr(Lx) + ") " + M + " " + c + " = " + (a - c) + " " + M + " " + rt(n) + " = " + rt((a - c) * (a - c)) + " " + M + " " + rt(n); }
      else if (kind === 1) { var b = ri(1, 4), d = Math.round(b + sn) + pick([-1, 0]); Lx = sA(S(1, n), S(b)); Rx = S(d); why = "(" + sStr(Lx) + ") " + M + " " + d + " = " + rt(n) + " " + M + " " + (d - b) + " = " + rt(n) + " " + M + " " + rt((d - b) * (d - b)); }
      else if (kind === 2) { var u = ri(2, 4), v = pick([2, 3, 5]), w = ri(2, 4), z = pick([2, 3, 5]); if (v === z || u === w || u * u * v === w * w * z) { g--; continue; } Lx = S(u, v); Rx = S(w, z); why = sStr(Lx) + " = " + rt(u * u * v) + ", " + sStr(Rx) + " = " + rt(w * w * z); }
      else { var e = ri(1, 4), f = ri(1, 4), m2 = pick([2, 3, 5, 6, 7]), n2 = pick([2, 3, 5, 6, 7]); if (m2 === n2 || e === f) { g--; continue; } Lx = sA(S(e), S(1, m2)); Rx = sA(S(f), S(1, n2)); why = "(" + sStr(Lx) + ") " + M + " (" + sStr(Rx) + ") = " + sStr(sS(Lx, Rx)) + " ≈ " + ap(sV(sS(Lx, Rx))); }
      var lv = sV(Lx), rv = sV(Rx), key = sStr(Lx) + "|" + sStr(Rx);
      if (Math.abs(lv - rv) < 0.03 || used[key]) { g--; continue; } used[key] = 1;
      var rel = lv < rv ? LT : GT, bad = lv < rv ? GT : LT;
      Tr.push({ t: X(sStr(Lx) + " " + rel + " " + sStr(Rx)), w: why + " → " + sStr(Lx) + " " + rel + " " + sStr(Rx), g: g });
      Fa.push({ t: X(sStr(Lx) + " " + bad + " " + sStr(Rx)), w: why + " → " + sStr(Lx) + " " + rel + " " + sStr(Rx), g: g });
    }
    return mcTF("다음 중 두 수의 대소 관계가 " + askTF(mode), mode, Tr, Fa, "");
  }); }
  function r_xy() { return retry(function () {
    var n = pick([2, 3, 5, 6, 7, 10, 11, 13]), k = ri(1, 3); if (n === k * k) return null;
    var x = sStr(sA(S(1, n), S(k))), y = sStr(sA(S(1, n), S(-k))), kind = ri(0, 2), xy = n - k * k, s2 = 2 * (n + k * k);
    var head = "x = " + X(x) + ", y = " + X(y) + "일 때, ", base = "x + y = " + 2 + rt(n) + ", xy = (" + x + ")(" + y + ") = " + n + " " + M + " " + k * k + " = " + num(xy);
    if (kind === 0) return mcNum(head + X("x² + y²") + "의 값은?", s2, [2 * n, 4 * n, 2 * n + 2 * k, 2 * (n - k * k), 2 * n + k * k],
      base + " → x² + y² = (x + y)² " + M + " 2xy = " + 4 * n + " " + M + " " + (2 * xy < 0 ? "(" + num(2 * xy) + ")" : 2 * xy) + " = " + s2, { ok: OK.int });
    if (kind === 1) return mcNum(head + X("x² " + M + " xy + y²") + "의 값은?", s2 - xy, [s2 + xy, s2, 4 * n - xy, 4 * n - 3 * xy],
      base + " → x² " + M + " xy + y² = (x + y)² " + M + " 3xy = " + 4 * n + " " + M + " " + (3 * xy < 0 ? "(" + num(3 * xy) + ")" : 3 * xy) + " = " + (s2 - xy), { ok: OK.int });
    return mcNum(head + X(FE("y", "x") + " + " + FE("x", "y")) + "의 값은?", Q(s2, xy), [Q(xy, s2), Q(2 * n, xy), Q(4 * n, xy), Q(s2, -xy)],
      base + " → " + FE("y", "x") + " + " + FE("x", "y") + " = " + FE("x² + y²", "xy") + " = " + FE("(x + y)² " + M + " 2xy", "xy") + " = " + s2 + " ÷ " + (xy < 0 ? "(" + num(xy) + ")" : xy) + " = " + F(Q(s2, xy)));
  }); }

  /* ---------- 제곱근 서술형 ---------- */
  function rs_calc() { return retry(function () {
    var r = pick([2, 3, 5, 6, 7]), k1 = ri(2, 5), j = ri(1, 4), m = j * r, k3 = ri(2, 4), sg = pick([1, -1]);
    if (k1 === k3 || k1 * k1 * r > 200 || k3 * k3 * r > 200) return null;
    var co = k1 - j + sg * k3; if (!co) return null;
    var ex = rt(k1 * k1 * r) + " " + M + " " + FE(m, rt(r)) + (sg > 0 ? " + " : " " + M + " ") + rt(k3 * k3 * r);
    return sr(X(ex) + joE(ex, "을") + " 계산하는 과정을 쓰고 답을 구하세요.", [
      ["근호 안의 제곱인수를 밖으로 꺼낸 경우", rt(k1 * k1 * r) + " = " + raw(k1, r) + ", " + rt(k3 * k3 * r) + " = " + raw(k3, r), 2],
      ["분모를 유리화한 경우", FE(m, rt(r)) + " = " + FE(m + " × " + rt(r), rt(r) + " × " + rt(r)) + " = " + FE(m + rt(r), r) + " = " + sStr(S(j, r)), 2],
      ["답을 구한 경우", raw(k1, r) + " " + M + " " + sStr(S(j, r)) + (sg > 0 ? " + " : " " + M + " ") + raw(k3, r) + " = " + sStr(S(co, r)), 2]
    ], X(sStr(S(co, r))));
  }); }
  function rs_count() { return retry(function () {
    var c = pick([1, 1, 2, 3]), a = ri(1, 6), b = ri(a + 1, 8), lo = a * a, hi = b * b;
    // a < √(cx) ≤ b → a² < cx ≤ b²
    var xs = []; for (var x = 1; c * x <= hi; x++) if (c * x > lo) xs.push(x);
    if (xs.length < 3 || xs.length > 40) return null;
    var inner = c === 1 ? "x" : c + "x", ex = a + " " + LT + " " + rt(inner) + " ≤ " + b;
    return sr(X(ex) + jo(b, "을") + " 만족하는 자연수 x의 개수를 구하는 과정을 쓰고 답을 구하세요.", [
      ["각 변을 제곱한 경우", "각 변이 양수이므로 제곱하면 " + lo + " " + LT + " " + inner + " ≤ " + hi, 2],
      ["x의 범위를 구한 경우", (c === 1 ? lo + " " + LT + " x ≤ " + hi : FE(lo, c) + " " + LT + " x ≤ " + FE(hi, c)) + " → 자연수 x는 " + xs[0] + ", …, " + xs[xs.length - 1], 2],
      ["개수를 구한 경우", xs[xs.length - 1] + " " + M + " " + xs[0] + " + 1 = " + xs.length + " → " + xs.length + "개", 2]
    ], xs.length + "개");
  }); }
  function rs_nat() { return retry(function () {
    var m = ri(12, 400), f = factorize(m), ps = Object.keys(f).map(Number), odd = ps.filter(function (p) { return f[p] % 2; });
    if (ps.length < 2 || !odd.length || odd.length === ps.length && ps.length < 2) return null;
    var n = odd.reduce(function (s, p) { return s * p; }, 1), v = Math.round(Math.sqrt(m * n)); if (v * v !== m * n || n === m) return null;
    return sr(X(rt(m + "n")) + joE("n", "이") + " 자연수가 되도록 하는 가장 작은 자연수 n의 값과, 그때의 " + X(rt(m + "n")) + "의 값을 구하는 과정을 쓰고 답을 구하세요.", [
      [m + jo(m, "을") + " 소인수분해 한 경우", m + " = " + factStr(m), 2],
      ["n의 값을 구한 경우", "근호 안의 수가 제곱수가 되려면 모든 소인수의 지수가 짝수여야 하므로 n = " + odd.join(" × ") + " = " + n, 2],
      [rt(m + "n") + "의 값을 구한 경우", rt(m + " × " + n) + " = " + rt(m * n) + " = " + v, 2]
    ], "n = " + n + ", " + rt(m + "n") + " = " + v);
  }); }
  function rs_intpart() { return retry(function () {
    var n = ri(5, 99); if (isSq(n)) return null;
    var a = Math.floor(Math.sqrt(n)), kind = pick([0, 1]), want = n - a * a;
    var ex = kind ? "b(b + 2a)" : "b² + 2ab";
    return sr(X(rt(n)) + "의 정수 부분을 a, 소수 부분을 b라 할 때, " + X(ex) + "의 값을 구하는 과정을 쓰고 답을 구하세요.", [
      ["a의 값을 구한 경우", a + "² " + LT + " " + n + " " + LT + " " + (a + 1) + "²이므로 " + a + " " + LT + " " + rt(n) + " " + LT + " " + (a + 1) + " → a = " + a, 2],
      ["b를 식으로 나타낸 경우", "b = " + rt(n) + " " + M + " " + a, 2],
      ["식의 값을 구한 경우", (kind ? "" : ex + " = ") + "b(b + 2a) = (" + rt(n) + " " + M + " " + a + ")(" + rt(n) + " + " + a + ") = " + n + " " + M + " " + a * a + " = " + want, 2]
    ], String(want));
  }); }
  function rs_abs() { return retry(function () {
    var p = nz(-5, 3), q = ri(p + 2, 6); if (!q) return null;
    var sg = pick([1, -1]), in1 = lin(1, -p, "a"), in2 = poly([[q, ""], [-1, "a"]]);
    var co = 1 - sg, cn = -p + sg * q;
    var ex = rt("(" + in1 + ")²") + (sg > 0 ? " + " : " " + M + " ") + rt("(" + in2 + ")²"), sw = pick([0, 1]);
    if (sw) { in2 = lin(1, -q, "a"); ex = rt("(" + in1 + ")²") + (sg > 0 ? " + " : " " + M + " ") + rt("(" + in2 + ")²"); }
    return sr(X(num(p) + " " + LT + " a " + LT + " " + num(q)) + "일 때, " + X(ex) + joE(ex, "을") + " 간단히 하는 과정을 쓰고 답을 구하세요.", [
      ["근호 안의 식의 부호를 판단한 경우", in1 + " " + GT + " 0, " + in2 + (sw ? " " + LT : " " + GT) + " 0", 2],
      ["근호를 없앤 경우", rt("(" + in1 + ")²") + " = " + in1 + ", " + rt("(" + in2 + ")²") + " = " + (sw ? M + "(" + in2 + ") = " : "") + poly([[q, ""], [-1, "a"]]), 3],
      ["간단히 한 경우", "(" + in1 + ")" + (sg > 0 ? " + " : " " + M + " ") + "(" + poly([[q, ""], [-1, "a"]]) + ") = " + lin(co, cn, "a"), 1]
    ], X(lin(co, cn, "a")));
  }); }
  function rs_xy() { return retry(function () {
    var n = pick([2, 3, 5, 6, 7, 10, 11, 13]), k = ri(1, 3), m = n - k * k; if (m < 1) return null;
    var c = nz(-6, 6), want = m + c;
    var xs = FE(m === 1 ? 1 : m, rt(n) + " " + M + " " + k), ex = "x² " + M + " " + (2 * k) + "x" + sc(c);
    return sr("x = " + X(xs) + "일 때, " + X(ex) + "의 값을 구하는 과정을 쓰고 답을 구하세요.", [
      ["x의 분모를 유리화한 경우", "x = " + FE((m === 1 ? "" : m) + "(" + rt(n) + " + " + k + ")", "(" + rt(n) + " " + M + " " + k + ")(" + rt(n) + " + " + k + ")") + (m === 1 ? "" : " = " + FE(m + "(" + rt(n) + " + " + k + ")", m)) + " = " + rt(n) + " + " + k, 2],
      ["x² " + M + " " + 2 * k + "x의 값을 구한 경우", "x " + M + " " + k + " = " + rt(n) + "의 양변을 제곱하면 x² " + M + " " + 2 * k + "x + " + k * k + " = " + n + " → x² " + M + " " + 2 * k + "x = " + m, 3],
      ["식의 값을 구한 경우", ex + " = " + m + sc(c) + " = " + num(want), 1]
    ], num(want));
  }); }

  var sqrt = { id: "sqrt", name: "제곱근과 실수",
    mc: [[r_def, 1], [r_root, 1], [r_prop, 1], [r_cmp, 1], [r_irr, 1], [r_simp, 1], [r_into, 1], [r_mul, 1], [r_add, 1],
      [r_irrCnt, 2], [r_ratDen, 2], [r_mix, 2], [r_approx, 2], [r_intpart, 2], [r_nat, 2], [r_count, 2], [r_line, 2],
      [r_abs, 3], [r_order, 3], [r_cmp2, 3], [r_xy, 3]],
    sr: [[rs_calc, 2], [rs_count, 2], [rs_nat, 2], [rs_intpart, 3], [rs_abs, 3], [rs_xy, 3]] };

  /* =================================================================
     다항식의 곱셈
     ================================================================= */
  function PX(c) { return poly([[c[0], "x²"], [c[1], "x"], [c[2], ""]]); } // [x², x, 상수]
  function PY(c, v) { return poly([[c[0], "x²"], [c[1], "x" + v], [c[2], v + "²"]]); }
  function L2(a, b, v) { return v ? poly([[a, "x"], [b, v]]) : lin(a, b); }
  function mul2(a, b, c, d) { return [a * c, a * d + b * c, b * d]; } // (ax + b)(cx + d)
  function pAdd(p, q, k) { return [p[0] + k * q[0], p[1] + k * q[1], p[2] + k * q[2]]; }
  function m_expand() { return retry(function () {
    var a = nz(-4, 4), b = nz(-7, 7), c = nz(-4, 4), d = nz(-7, 7), co = a * d + b * c; if (!co || a * d === b * c) return null;
    var ex = "(" + lin(a, b) + ")(" + lin(c, d) + ")";
    return mcNum(X(ex) + joE(ex, "을") + " 전개하였을 때, x의 계수는?", co, [a * d, b * c, a * d - b * c, b * c - a * d, a * c + b * d],
      ex + " = " + PX(mul2(a, b, c, d)) + " → x의 계수는 " + num(a) + " × " + (d < 0 ? "(" + num(d) + ")" : d) + " + " + (b < 0 ? "(" + num(b) + ")" : b) + " × " + (c < 0 ? "(" + num(c) + ")" : c) + " = " + num(co), { ok: OK.int });
  }); }
  function m_sq() { return retry(function () {
    var a = ri(1, 4), b = ri(1, 6), sg = pick([1, -1]), v = pick(["", "y"]), neg = pick([0, 0, 1]);
    if (a === b && !v) return null;
    var c = neg ? [-a, sg * b] : [a, sg * b], ex = "(" + L2(c[0], c[1], v) + ")²";
    var f = function (x2, x1, x0) { return X(v ? PY([x2, x1, x0], "y") : PX([x2, x1, x0])); }, mid = 2 * c[0] * c[1];
    var right = f(a * a, mid, b * b), cv = (v && c[1] === 1 ? "" : v && c[1] === -1 ? M : num(c[1])) + v; // 둘째 항 (1y → y)
    var wr = [f(a * a, 0, b * b), f(a * a, mid / 2, b * b), f(a * a, -mid, b * b), f(a * a, mid, -b * b), a > 1 ? f(a, mid, b * b) : f(a * a, 2 * mid, b * b), f(a * a, mid / 2, -b * b)];
    return mcStr(X(ex) + joE(ex, "을") + " 전개한 것은?", right, uniq(wr).filter(function (w) { return w !== right; }),
      ex + " = " + SQ(lin(c[0], 0)) + " + 2 × " + PR(lin(c[0], 0)) + " × " + PR(cv) + " + " + SQ(cv) + " = " + (v ? PY([a * a, mid, b * b], "y") : PX([a * a, mid, b * b])));
  }); }
  function m_diff() { return retry(function () {
    var a = ri(1, 5), b = ri(1, 7), kind = ri(0, 2), v = kind === 0 ? pick(["", "y"]) : "", ex, R;
    if (kind === 0) { ex = "(" + L2(a, b, v) + ")(" + L2(a, -b, v) + ")"; R = [a * a, 0, -b * b]; }
    else if (kind === 1) { ex = "(" + L2(-a, b, v) + ")(" + L2(-a, -b, v) + ")"; R = [a * a, 0, -b * b]; }
    else { ex = "(" + L2(-a, b, v) + ")(" + L2(a, b, v) + ")"; R = [-a * a, 0, b * b]; }
    var f = function (p) { return X(v ? PY(p, "y") : PX(p)); }, right = f(R);
    var wr = [f([-R[0], 0, -R[2]]), f([R[0], 0, -R[2]]), f([-R[0], 0, R[2]]), f([R[0], -2 * a * b, R[2]]), f([R[0] / Math.abs(R[0]) * a, 0, R[2] / Math.abs(R[2]) * b]), f([R[0], 2 * a * b, R[2]])];
    return mcStr(X(ex) + joE(ex, "을") + " 전개한 것은?", right, uniq(wr).filter(function (w) { return w !== right; }),
      kind === 2 ? ex + " = (" + b + " " + M + " " + (a === 1 ? "" : a) + "x)(" + b + " + " + (a === 1 ? "" : a) + "x) = " + b * b + " " + M + " " + (a * a === 1 ? "" : a * a) + "x² = " + PX(R)
        : ex + " = " + SQ(lin(kind ? -a : a, 0)) + " " + M + " " + SQ(b + v) + " = " + (v ? PY(R, "y") : PX(R)));
  }); }
  function m_xab() { return retry(function () {
    var a = nz(-9, 9), b = nz(-9, 9); if (a === -b) return null;
    var A = a + b, B = a * b, ex = "(" + px(a) + ")(" + px(b) + ")";
    return mcNum(X(ex + " = x² + Ax + B") + "일 때, 상수 A, B에 대하여 A + B의 값은?", A + B, [A - B, -A + B, -A - B, A, B],
      ex + " = x² + {" + num(a) + " + " + (b < 0 ? "(" + num(b) + ")" : b) + "}x + " + (a < 0 ? "(" + num(a) + ")" : a) + " × " + (b < 0 ? "(" + num(b) + ")" : b) + " = " + PX([1, A, B]) + " → A = " + num(A) + ", B = " + num(B) + " → A + B = " + num(A + B), { ok: OK.int });
  }); }
  function m_box() { return retry(function () {
    var p = ri(1, 4), A = ri(2, 9), sg = pick([1, -1]), B = 2 * p * A;
    var lhs = "(" + (p === 1 ? "" : p) + "x " + (sg > 0 ? "+" : M) + " A)²", rhs = (p * p === 1 ? "" : p * p) + "x² " + (sg > 0 ? "+" : M) + " Bx + " + A * A;
    return mcNum(X(lhs + " = " + rhs) + "일 때, 상수 A, B에 대하여 A + B의 값은? (단, A " + GT + " 0)", A + B, [A + p * A, A + 2 * A, A * A + B, A + A * A, A + B / 2 + A],
      lhs + " = " + (p * p === 1 ? "" : p * p) + "x² " + (sg > 0 ? "+" : M) + " " + 2 * p + "Ax + A²" + " → A² = " + A * A + ", A " + GT + " 0이므로 A = " + A + " → B = " + 2 * p + " × " + A + " = " + B + " → A + B = " + (A + B), { ok: OK.nat });
  }); }
  function m_numF() { return retry(function () {
    var FS = ["(a + b)² = a² + 2ab + b²", "(a − b)² = a² − 2ab + b²", "(a + b)(a − b) = a² − b²", "(x + a)(x + b) = x² + (a + b)x + ab", "(ax + b)(cx + d) = acx² + (ad + bc)x + bd"].map(X);
    var N = pick([100, 100, 1000, 50, 200]), k = ri(1, N === 50 ? 4 : 9), kind = ri(0, 3), ex, s;
    if (kind === 0) { ex = (N + k) + "²"; s = ex + " = (" + N + " + " + k + ")² = " + N + "² + 2 × " + N + " × " + k + " + " + k + "² = " + cm((N + k) * (N + k)); }
    else if (kind === 1) { ex = (N - k) + "²"; s = ex + " = (" + N + " " + M + " " + k + ")² = " + N + "² " + M + " 2 × " + N + " × " + k + " + " + k + "² = " + cm((N - k) * (N - k)); }
    else if (kind === 2) { ex = (N + k) + " × " + (N - k); s = ex + " = (" + N + " + " + k + ")(" + N + " " + M + " " + k + ") = " + N + "² " + M + " " + k + "² = " + cm(N * N - k * k); }
    else { var j = nz(-9, 9); if (j === k || j === -k) return null; ex = (N + k) + " × " + (N + j); s = ex + " = (" + N + " + " + k + ")(" + N + sc(j) + ") = " + N + "² + (" + k + sc(j) + ") × " + N + " + " + k + " × " + (j < 0 ? "(" + num(j) + ")" : j) + " = " + cm((N + k) * (N + j)); }
    return mcList(X(ex) + joE(ex, "을") + " 계산할 때, 다음 중 이용하면 가장 편리한 곱셈 공식은? (단, a " + GT + " 0, b " + GT + " 0)", FS, kind, s);
  }); }
  function m_coef2() { return retry(function () {
    var a = nz(-5, 5), b = nz(-5, 5), c = nz(-5, 5), d = nz(-5, 5), v = pick(["y", "y"]), co = a * d + b * c; if (!co || a * d === b * c) return null;
    var ex = "(" + L2(a, b, v) + ")(" + L2(c, d, v) + ")";
    return mcNum(X(ex) + joE(ex, "을") + " 전개하였을 때, xy의 계수는?", co, [a * d, b * c, a * d - b * c, b * c - a * d, a * c + b * d],
      ex + " = " + PY(mul2(a, b, c, d), "y") + " → xy의 계수 " + num(co), { ok: OK.int });
  }); }
  function m_find() { return retry(function () {
    var B = ri(2, 5), C = nz(-7, 7), A = nz(-7, 7), D = C + A * B, E = A * C; if (!D || Math.abs(E) < 2) return null;
    var ex = "(x + A)(" + lin(B, C) + ")", rhs = B + "x² + Dx" + sc(E);
    return mcNum(X(ex + " = " + rhs) + "일 때, 상수 A, D에 대하여 A + D의 값은?", A + D, [-A + C - A * B, A + C + A, A + A * B - C, A * B, 2 * A + C],
      ex + " = " + B + "x² + (" + num(C) + " + " + B + "A)x " + (C < 0 ? M + " " + (C === -1 ? "" : -C) : "+ " + (C === 1 ? "" : C)) + "A → " + num(C) + "A = " + num(E) + "에서 A = " + num(A) + " → D = " + num(C) + " + " + B + " × " + (A < 0 ? "(" + num(A) + ")" : A) + " = " + num(D) + " → A + D = " + num(A + D), { ok: OK.int });
  }); }
  function m_wrongTF() { return retry(function () {
    var mode = MODE(), Tr = [], Fa = [];
    function it(g, lhs, R, W) { var r = PX(R), w = PX(W); if (r === w) return; Tr.push({ t: X(lhs + " = " + r), w: lhs + " = " + r, g: g }); Fa.push({ t: X(lhs + " = " + w), w: "바르게 고치면 " + lhs + " = " + r, g: g }); }
    function itY(g, lhs, R, W) { var r = PY(R, "y"), w = PY(W, "y"); if (r === w) return; Tr.push({ t: X(lhs + " = " + r), w: lhs + " = " + r, g: g }); Fa.push({ t: X(lhs + " = " + w), w: "바르게 고치면 " + lhs + " = " + r, g: g }); }
    var a = ri(1, 6), b = ri(1, 6), c = ri(2, 4), d = ri(1, 5), e = ri(2, 3);
    it(0, "(x + " + a + ")²", [1, 2 * a, a * a], [1, 0, a * a]);
    it(1, "(" + px(-a) + ")(" + px(b) + ")", [1, b - a, -a * b], pick([[1, a - b, -a * b], [1, b - a, a * b]]));
    it(2, "(" + c + "x " + M + " " + d + ")²", [c * c, -2 * c * d, d * d], pick([[c * c, -c * d, d * d], [c * c, -2 * c * d, -d * d]]));
    it(3, "(" + M + "x + " + a + ")(" + M + "x " + M + " " + a + ")", [1, 0, -a * a], [-1, 0, a * a]);
    it(4, "(" + lin(c, b) + ")(" + lin(e, -d) + ")", mul2(c, b, e, -d), [c * e, b * e + c * d, -b * d]);
    itY(5, "(x + " + (a === 1 ? "" : a) + "y)(x " + M + " " + (a === 1 ? "" : a) + "y)", [1, 0, -a * a], [1, 0, -a]);
    if (a === 1) return null;
    return mcTF("다음 중 " + askTF(mode), mode, Tr, Fa, "");
  }); }
  function m_numV() { return retry(function () {
    var N = 100, p = ri(1, 9), q = ri(1, 9), s = pick([1, -1]); if (p === q) return null;
    var ans = 2 * s * p * N + p * p + q * q, ex = (N + s * p) + "² " + M + " " + (N - q) + " × " + (N + q);
    return mcNum(X(ex) + "의 값은?", ans, [2 * s * p * N + p * p - q * q, 2 * s * p * N - p * p + q * q, 2 * s * p * N + q * q, 2 * s * p * N + p * p, -2 * s * p * N + p * p + q * q],
      (N + s * p) + "² = (" + N + (s > 0 ? " + " : " " + M + " ") + p + ")² = " + N + "² " + (s > 0 ? "+" : M) + " " + 2 * p * N + " + " + p * p + ", " + (N - q) + " × " + (N + q) + " = " + N + "² " + M + " " + q * q +
      " → (" + N + "² " + (s > 0 ? "+" : M) + " " + 2 * p * N + " + " + p * p + ") " + M + " (" + N + "² " + M + " " + q * q + ") = " + num(ans), { ok: OK.int });
  }); }
  function m_rootMul() { return retry(function () {
    var kind = ri(0, 2), n = pick([2, 3, 5, 6, 7]), A, ex, errs, sol;
    if (kind === 0) {
      var c = ri(1, 3), b = nz(-5, 5), u = S(c, n), v = S(b);
      A = sM(sA(u, v), sA(u, v)); ex = "(" + raw(c, n) + sc(b) + ")²";
      errs = [sA(sM(u, u), sM(v, v)), sA(sA(sM(u, u), sM(v, v)), sM(u, v)), sA(sA(sM(u, u), sM(v, v)), sK(sM(u, v), -2)), sA(sA(S(c * c * n), sM(v, v)), S(2 * b, n))];
      sol = ex + " = (" + raw(c, n) + ")² + 2 × " + raw(c, n) + " × " + (b < 0 ? "(" + num(b) + ")" : b) + " + " + (b < 0 ? "(" + num(b) + ")" : b) + "² = " + c * c * n + sc(2 * b * c).replace(/(\d+)$/, "$1" + rt(n)) + " + " + b * b + " = " + sStr(A);
    } else if (kind === 1) {
      var m = pick([2, 3, 5, 6, 7, 10, 11]), p = ri(1, 3), q = ri(1, 3); if (m === n) return null;
      var U = S(p, m), V = S(q, n); A = sS(sM(U, U), sM(V, V)); ex = "(" + raw(p, m) + " + " + raw(q, n) + ")(" + raw(p, m) + " " + M + " " + raw(q, n) + ")";
      errs = [sA(sM(U, U), sM(V, V)), sS(sM(V, V), sM(U, U)), S(p * p * m - q * q * n - 1), sS(S(p * m), S(q * n))];
      sol = ex + " = (" + raw(p, m) + ")² " + M + " (" + raw(q, n) + ")² = " + p * p * m + " " + M + " " + q * q * n + " = " + sStr(A);
    } else {
      var a1 = ri(1, 3), b1 = nz(-4, 4), a2 = ri(1, 3), b2 = nz(-4, 4);
      var X1 = sA(S(a1, n), S(b1)), X2 = sA(S(a2, n), S(b2)); A = sM(X1, X2); ex = "(" + raw(a1, n) + sc(b1) + ")(" + raw(a2, n) + sc(b2) + ")";
      errs = [sA(S(a1 * a2 * n), S(b1 * b2)), sA(S(a1 * a2, n), sA(S(b1 * b2), S(a1 * b2 + a2 * b1, n))), sA(S(a1 * a2 * n + b1 * b2), S(a1 * b2 - a2 * b1, n)), sA(S(a1 * a2 * n - b1 * b2), S(a1 * b2 + a2 * b1, n))];
      if (Object.keys(A).length < 2) return null;
      sol = ex + " = " + a1 * a2 * n + sc(a1 * b2).replace(/(\d+)$/, "$1" + rt(n)) + sc(a2 * b1).replace(/(\d+)$/, "$1" + rt(n)) + sc(b1 * b2) + " = " + sStr(A);
    }
    return mcR(X(ex) + joE(ex, "을") + " 계산하면?", A, errs, sol.replace(/ 1√/g, " √"));
  }); }
  function m_ratRoot() { return retry(function () {
    var kind = ri(0, 2), A, ex, errs, sol;
    if (kind === 0) {
      var a = pick([3, 5, 6, 7, 10, 11]), b = pick([2, 3, 5, 6, 7]); if (a <= b || sqf(a)[0] > 1 || sqf(b)[0] > 1) return null;
      var d = a - b, j = ri(1, 3), k = d * j, P = sA(S(1, a), S(1, b)), Mn = sA(S(1, a), S(-1, b));
      A = sK(P, j); ex = FE(k, rt(a) + " " + M + " " + rt(b));
      errs = [sK(Mn, j), sK(P, Q(k, a + b)), sK(P, k), sK(sN(Mn), j)];
      var kk = k === 1 ? "" : k; sol = ex + " = " + FE(kk + "(" + rt(a) + " + " + rt(b) + ")", "(" + rt(a) + " " + M + " " + rt(b) + ")(" + rt(a) + " + " + rt(b) + ")") + (d === 1 ? "" : " = " + FE(k + "(" + rt(a) + " + " + rt(b) + ")", d)) + " = " + sStr(A);
    } else if (kind === 1) {
      var a2 = pick([3, 5, 6, 7]), b2 = pick([2, 3, 5]); if (a2 <= b2) return null;
      var P2 = sA(S(1, a2), S(1, b2)), M2 = sA(S(1, a2), S(-1, b2)), d2 = a2 - b2;
      A = sM(P2, sInv(M2)); ex = FE(rt(a2) + " + " + rt(b2), rt(a2) + " " + M + " " + rt(b2));
      errs = [S(Q(a2 + b2, d2)), sK(sA(S(a2 + b2), S(1, a2 * b2)), Q(1, d2)), sK(sA(S(a2 + b2), S(2, a2 * b2)), Q(1, a2 + b2)), sK(sA(S(a2 - b2), S(2, a2 * b2)), Q(1, d2))];
      sol = ex + " = " + FE("(" + rt(a2) + " + " + rt(b2) + ")²", "(" + rt(a2) + " " + M + " " + rt(b2) + ")(" + rt(a2) + " + " + rt(b2) + ")") + " = " + FE(a2 + b2 + " + 2" + rt(a2 * b2), d2) + " = " + sStr(A);
    } else {
      var n = pick([2, 3, 5, 6, 7, 10, 11]), k3 = ri(1, 3), dd = n - k3 * k3; if (dd < 1) return null;
      var m3 = Math.abs(dd) * ri(1, 2), base = sA(S(1, n), S(k3));
      A = sK(sA(S(1, n), S(-k3)), Q(m3, dd)); ex = FE(m3, rt(n) + " + " + k3);
      errs = [sK(base, Q(m3, dd)), sK(sA(S(1, n), S(-k3)), Q(m3, n + k3 * k3)), sK(sA(S(1, n), S(-k3)), m3), sK(sA(S(1, n), S(-k3)), Q(-m3, dd))];
      var mm = m3 === 1 ? "" : m3; sol = ex + " = " + FE(mm + "(" + rt(n) + " " + M + " " + k3 + ")", "(" + rt(n) + " + " + k3 + ")(" + rt(n) + " " + M + " " + k3 + ")") + (dd === 1 ? "" : " = " + FE(mm + "(" + rt(n) + " " + M + " " + k3 + ")", dd)) + " = " + sStr(A);
    }
    return mcR(X(ex) + joE(ex, "을") + " 계산하면?", A, errs, sol);
  }); }
  function m_sum() { return retry(function () {
    var kind = ri(0, 4), s = nz(-8, 8), p = nz(-9, 9), v = pick([["a", "b"], ["x", "y"]]), a = v[0], b = v[1], head, ans, errs, sol;
    if (kind <= 1) {
      head = X(a + " + " + b + " = " + num(s)) + ", " + X(a + b + " = " + num(p)) + "일 때, ";
      if (kind === 0) { ans = s * s - 2 * p; errs = [s * s + 2 * p, s * s - p, s * s - 4 * p, s * s]; sol = a + "² + " + b + "² = (" + a + " + " + b + ")² " + M + " 2" + a + b + " = " + (s < 0 ? "(" + num(s) + ")" : s) + "² " + M + " 2 × " + (p < 0 ? "(" + num(p) + ")" : p) + " = " + num(ans); head += X(a + "² + " + b + "²"); }
      else { ans = s * s - 4 * p; errs = [s * s + 4 * p, s * s - 2 * p, s * s, s * s - p]; sol = "(" + a + " " + M + " " + b + ")² = (" + a + " + " + b + ")² " + M + " 4" + a + b + " = " + (s < 0 ? "(" + num(s) + ")" : s) + "² " + M + " 4 × " + (p < 0 ? "(" + num(p) + ")" : p) + " = " + num(ans); head += X("(" + a + " " + M + " " + b + ")²"); if (ans < 0) return null; }
    } else if (kind <= 3) {
      head = X(a + " " + M + " " + b + " = " + num(s)) + ", " + X(a + b + " = " + num(p)) + "일 때, ";
      if (kind === 2) { ans = s * s + 2 * p; errs = [s * s - 2 * p, s * s + p, s * s + 4 * p, s * s]; sol = a + "² + " + b + "² = (" + a + " " + M + " " + b + ")² + 2" + a + b + " = " + (s < 0 ? "(" + num(s) + ")" : s) + "² + 2 × " + (p < 0 ? "(" + num(p) + ")" : p) + " = " + num(ans); head += X(a + "² + " + b + "²"); if (ans < 0) return null; }
      else { ans = s * s + 4 * p; errs = [s * s - 4 * p, s * s + 2 * p, s * s, s * s + p]; sol = "(" + a + " + " + b + ")² = (" + a + " " + M + " " + b + ")² + 4" + a + b + " = " + (s < 0 ? "(" + num(s) + ")" : s) + "² + 4 × " + (p < 0 ? "(" + num(p) + ")" : p) + " = " + num(ans); head += X("(" + a + " + " + b + ")²"); if (ans < 0) return null; }
    } else {
      var t = s * s - 2 * p; if (t <= 0) return null;
      head = X(a + " + " + b + " = " + num(s)) + ", " + X(a + "² + " + b + "² = " + t) + "일 때, " + X(a + b); ans = p; errs = [s * s - t, (t - s * s), Q(t - s * s, 2), t - s];
      sol = "(" + a + " + " + b + ")² = " + a + "² + " + b + "² + 2" + a + b + "에서 " + s * s + " = " + t + " + 2" + a + b + " → " + a + b + " = " + num(p);
    }
    return mcNum(head + "의 값은?", ans, errs, sol, { ok: OK.int });
  }); }
  function m_recip() { return retry(function () {
    var k = ri(3, 7), kind = ri(0, 3), ans, errs, head, sol, x1 = FE(1, "x"), x2 = FE(1, "x²");
    if (kind === 0) { head = X("x + " + x1 + " = " + k) + "일 때, " + X("x² + " + x2); ans = k * k - 2; errs = [k * k, k * k + 2, k * k - 1, 2 * k]; sol = "x² + " + x2 + " = (x + " + x1 + ")² " + M + " 2 = " + k + "² " + M + " 2 = " + ans; }
    else if (kind === 1) { head = X("x " + M + " " + x1 + " = " + k) + "일 때, " + X("x² + " + x2); ans = k * k + 2; errs = [k * k, k * k - 2, k * k + 1, 2 * k]; sol = "x² + " + x2 + " = (x " + M + " " + x1 + ")² + 2 = " + k + "² + 2 = " + ans; }
    else if (kind === 2) { head = X("x² " + M + " " + k + "x + 1 = 0") + "일 때, " + X("x² + " + x2); ans = k * k - 2; errs = [k * k + 2, k * k, k * k - 1, k * k - 4]; sol = "x ≠ 0이므로 양변을 x로 나누면 x " + M + " " + k + " + " + x1 + " = 0 → x + " + x1 + " = " + k + " → x² + " + x2 + " = " + k + "² " + M + " 2 = " + ans; }
    else { head = X("x + " + x1 + " = " + k) + "일 때, " + X("(x " + M + " " + x1 + ")²"); ans = k * k - 4; errs = [k * k - 2, k * k, k * k + 4, k * k - 1]; sol = "(x " + M + " " + x1 + ")² = (x + " + x1 + ")² " + M + " 4 = " + k + "² " + M + " 4 = " + ans; }
    return mcNum(head + "의 값은?", ans, errs, sol, { ok: OK.int });
  }); }
  function m_three() { return retry(function () {
    var a = nz(-4, 4), b = nz(-5, 5); if (Math.abs(a) === 1 && pick([0, 1])) return null;
    var co = { xy: 2 * a, y: 2 * a * b, x: 2 * b, "y²": a * a }, keys = shuffle(["xy", "y", "x"]).slice(0, 2), ans = co[keys[0]] + co[keys[1]];
    var ex = "(" + poly([[1, "x"], [a, "y"], [b, ""]]) + ")²", half = co[keys[0]] / 2 + co[keys[1]] / 2;
    return mcNum(X(ex) + joE(ex, "을") + " 전개한 식에서 " + keys[0] + "의 계수를 p, " + keys[1] + "의 계수를 q라 할 때, p + q의 값은?", ans, [half, co[keys[0]] - co[keys[1]], -ans, co[keys[0]] / 2 + co[keys[1]], co[keys[0]] + co[keys[1]] / 2],
      ex + " = x² + " + SQ(poly([[a, "y"]])) + " + " + K.pi(b) + "² + 2 × x × " + PR(poly([[a, "y"]])) + " + 2 × " + PR(poly([[a, "y"]])) + " × " + K.pi(b) + " + 2 × " + K.pi(b) + " × x = " + poly([[1, "x²"], [a * a, "y²"], [2 * a, "xy"], [2 * a * b, "y"], [2 * b, "x"], [b * b, ""]]) + " → p = " + num(co[keys[0]]) + ", q = " + num(co[keys[1]]) + " → p + q = " + num(ans), { ok: OK.int });
  }); }
  function m_sub4() { return retry(function () {
    var t = nz(-6, 6), p = nz(-6, 6), q = nz(-6, 6), s = t - p, r = t - q;
    var all = [p, q, r, s]; if (!s || !r || new Set(all).size < 4) return null;
    var ps = p * s, qr = q * r, kind = pick(["x²", "x"]), ans = kind === "x²" ? t * t + ps + qr : t * (ps + qr); if (!ans) return null;
    var order = shuffle(all), ex = order.map(function (z) { return "(" + px(z) + ")"; }).join("");
    var errs = kind === "x²" ? [ps + qr, t * t - ps - qr, 2 * t + ps + qr, t * t + ps * qr, t * t] : [ps + qr, 2 * t * (ps + qr), t * ps * qr, t * (ps - qr), -t * (ps + qr)];
    var A = poly([[1, "x²"], [t, "x"]]);
    return mcNum(X(ex) + joE(ex, "을") + " 전개한 식에서 " + kind + "의 계수는?", ans, errs,
      "(" + px(p) + ")(" + px(s) + ") = " + A + sc(ps) + ", (" + px(q) + ")(" + px(r) + ") = " + A + sc(qr) + " → " + A + " = X로 놓으면 (X" + sc(ps) + ")(X" + sc(qr) + ") = X² + " + (ps + qr < 0 ? "(" + num(ps + qr) + ")" : ps + qr) + "X" + sc(ps * qr) +
      " → X² = " + poly([[1, "x⁴"], [2 * t, "x³"], [t * t, "x²"]]) + ", " + (ps + qr < 0 ? "(" + num(ps + qr) + ")" : ps + qr) + "X = " + poly([[ps + qr, "x²"], [t * (ps + qr), "x"]]) + " → " + kind + "의 계수 " + num(ans), { ok: OK.int });
  }); }
  function m_area() { return retry(function () {
    var kind = pick([0, 1]), right, wr, q, sol;
    if (kind === 0) {
      var a = ri(2, 9), b = ri(1, 9); if (a === b) return null;
      var R = [1, a - b, -a * b];
      q = "한 변의 길이가 x인 정사각형의 가로의 길이를 " + a + "만큼 늘이고, 세로의 길이를 " + b + "만큼 줄여서 만든 직사각형의 넓이를 x에 대한 식으로 나타내면? (단, x " + GT + " " + b + ")";
      right = X(PX(R)); wr = [PX([1, a + b, -a * b]), PX([1, a - b, a * b]), PX([1, b - a, -a * b]), PX([1, 0, -a * b]), PX([1, -a - b, a * b])].map(X);
      sol = "가로 x + " + a + ", 세로 x " + M + " " + b + " → (x + " + a + ")(x " + M + " " + b + ") = " + PX(R);
    } else {
      var c = ri(2, 4), d = ri(1, 5), e = ri(1, 3), f = ri(1, 6), R2 = mul2(c, d, e, -f);
      q = "가로의 길이가 " + X(lin(c, d)) + ", 세로의 길이가 " + X(lin(e, -f)) + "인 직사각형의 넓이를 x에 대한 식으로 나타내면? (단, x " + GT + " " + F(Q(f, e)) + ")";
      right = X(PX(R2)); wr = [PX([c * e, c * f - d * e, -d * f]), PX([c * e, d * e - c * f, d * f]), PX([c * e, 0, -d * f]), PX([c + e, d * e - c * f, -d * f]), PX([c * e, c * f + d * e, -d * f])].map(X);
      sol = "(" + lin(c, d) + ")(" + lin(e, -f) + ") = " + PX(R2);
    }
    return mcStr(q, right, uniq(wr).filter(function (w) { return w !== right; }), sol);
  }); }
  function m_simplify() { return retry(function () {
    function part() {
      if (pick([0, 1])) { var p = ri(1, 3), a = nz(-6, 6); return { s: "(" + lin(p, a) + ")²", v: [p * p, 2 * p * a, a * a], bad: [p * p, 0, a * a] }; }
      var p2 = ri(1, 3), a2 = nz(-6, 6), q2 = ri(1, 3), b2 = nz(-6, 6), v = mul2(p2, a2, q2, b2);
      return { s: "(" + lin(p2, a2) + ")(" + lin(q2, b2) + ")", v: v, bad: [v[0], -v[1], v[2]] };
    }
    var A = part(), B = part(), sg = pick([1, -1]); if (A.s === B.s) return null;
    var R = pAdd(A.v, B.v, sg); if (!R[1] || R[0] === 0 && !R[2]) return null;
    var f = function (p) { return X(PX(p)); }, right = f(R);
    var wr = [f([A.v[0] + sg * B.v[0], A.v[1] - sg * B.v[1], A.v[2] - sg * B.v[2]]), f(pAdd(A.bad, B.v, sg)), f(pAdd(A.v, B.bad, sg)), f(pAdd(A.v, B.v, -sg)), f([R[0], R[1], -R[2]]), f([R[0], -R[1], R[2]])];
    var ex = A.s + (sg > 0 ? " + " : " " + M + " ") + B.s;
    return mcStr(X(ex) + joE(ex, "을") + " 간단히 하면?", right, uniq(wr).filter(function (w) { return w !== right; }),
      A.s + " = " + PX(A.v) + ", " + B.s + " = " + PX(B.v) + " → (" + PX(A.v) + ")" + (sg > 0 ? " + " : " " + M + " ") + "(" + PX(B.v) + ") = " + PX(R));
  }); }

  /* ---------- 다항식의 곱셈 서술형 ---------- */
  function ms_simp() { return retry(function () {
    var p = ri(1, 3), a = nz(-6, 6), q = ri(1, 3), b = ri(1, 6), c = nz(-6, 6), d = nz(-6, 6);
    var A = [p * p, 2 * p * a, a * a], B = mul2(1, c, q, d), R = pAdd(A, B, -1); if (!R[0] || !R[1]) return null;
    var ex = "(" + lin(p, a) + ")² " + M + " (" + px(c) + ")(" + lin(q, d) + ")";
    var co = R[0] + R[1] + R[2];
    return sr(X(ex) + joE(ex, "을") + " 간단히 하였을 때, 모든 계수와 상수항의 합을 구하는 과정을 쓰고 답을 구하세요.", [
      ["(" + lin(p, a) + ")²을 전개한 경우", "(" + lin(p, a) + ")² = " + PX(A), 2],
      ["(" + px(c) + ")(" + lin(q, d) + ")를 전개한 경우", "(" + px(c) + ")(" + lin(q, d) + ") = " + PX(B), 2],
      ["간단히 하고 합을 구한 경우", "(" + PX(A) + ") " + M + " (" + PX(B) + ") = " + PX(R) + " → " + [R[0], R[1], R[2]].map(function (z, i) { return i && z < 0 ? "(" + num(z) + ")" : num(z); }).join(" + ") + " = " + num(co), 2]
    ], num(co));
  }); }
  function ms_num() { return retry(function () {
    var N = pick([100, 1000]), k = ri(2, 9), j = ri(1, 9), s = pick([1, -1]);
    var v1 = N * N - k * k, v2 = (N + s * j) * (N + s * j);
    return sr("곱셈 공식을 이용하여 다음을 계산하는 과정을 쓰고 답을 구하세요.<br>(1) " + X((N + k) + " × " + (N - k)) + "&nbsp;&nbsp;&nbsp;(2) " + X((N + s * j) + "²"), [
      ["(1)에 알맞은 곱셈 공식을 이용한 경우", (N + k) + " × " + (N - k) + " = (" + N + " + " + k + ")(" + N + " " + M + " " + k + ") = " + N + "² " + M + " " + k + "²", 2],
      ["(1)의 값을 구한 경우", "= " + cm(N * N) + " " + M + " " + k * k + " = " + cm(v1), 1],
      ["(2)에 알맞은 곱셈 공식을 이용한 경우", (N + s * j) + "² = (" + N + (s > 0 ? " + " : " " + M + " ") + j + ")² = " + N + "² " + (s > 0 ? "+" : M) + " 2 × " + N + " × " + j + " + " + j + "²", 2],
      ["(2)의 값을 구한 경우", "= " + cm(N * N) + " " + (s > 0 ? "+" : M) + " " + cm(2 * N * j) + " + " + j * j + " = " + cm(v2), 1]
    ], "(1) " + cm(v1) + ", (2) " + cm(v2));
  }); }
  function ms_sum() { return retry(function () {
    var s = nz(-8, 8), p = nz(-9, 9), A = s * s - 2 * p, B = s * s - 4 * p; if (A < 0 || B < 0) return null;
    var sp = s < 0 ? "(" + num(s) + ")" : s, pp = p < 0 ? "(" + num(p) + ")" : p;
    return sr(X("a + b = " + num(s)) + ", " + X("ab = " + num(p)) + "일 때, 다음 식의 값을 구하는 과정을 쓰고 답을 구하세요.<br>(1) " + X("a² + b²") + "&nbsp;&nbsp;&nbsp;(2) " + X("(a " + M + " b)²"), [
      ["(1)을 a + b, ab로 나타낸 경우", "a² + b² = (a + b)² " + M + " 2ab", 2],
      ["(1)의 값을 구한 경우", "= " + sp + "² " + M + " 2 × " + pp + " = " + A, 1],
      ["(2)를 a + b, ab로 나타낸 경우", "(a " + M + " b)² = (a + b)² " + M + " 4ab", 2],
      ["(2)의 값을 구한 경우", "= " + sp + "² " + M + " 4 × " + pp + " = " + B, 1]
    ], "(1) " + A + ", (2) " + B);
  }); }
  function ms_root() { return retry(function () {
    var n = pick([2, 3, 5, 6, 7]), b = nz(-4, 4), c = ri(1, 3);
    var A = sA(S(1, n), S(b)), first = sM(A, A), second = sS(S(n), S(c * c)), R = sS(first, second);
    var pq = R[1] || Q(0), qq = R[n] || Q(0); if (!qq[0]) return null;
    var ans = qa(pq, qq), ex = "(" + rt(n) + sc(b) + ")² " + M + " (" + rt(n) + " + " + c + ")(" + rt(n) + " " + M + " " + c + ")";
    return sr(X(ex) + joE(ex, "을") + " 계산하여 " + X("p + q" + rt(n)) + " 꼴로 나타낼 때, 유리수 p, q에 대하여 p + q의 값을 구하는 과정을 쓰고 답을 구하세요.", [
      ["(" + rt(n) + sc(b) + ")²을 계산한 경우", "(" + rt(n) + sc(b) + ")² = " + n + sc(2 * b) + rt(n) + " + " + b * b + " = " + sStr(first), 2],
      ["(" + rt(n) + " + " + c + ")(" + rt(n) + " " + M + " " + c + ")를 계산한 경우", "= (" + rt(n) + ")² " + M + " " + c + "² = " + n + " " + M + " " + c * c + " = " + num(n - c * c), 2],
      ["p + q의 값을 구한 경우", "(" + sStr(first) + ") " + M + " " + (n - c * c < 0 ? "(" + num(n - c * c) + ")" : n - c * c) + " = " + sStr(R) + " → p = " + F(pq) + ", q = " + F(qq) + " → p + q = " + F(ans), 2]
    ], X(F(ans)));
  }); }
  function ms_recip() { return retry(function () {
    // neg = 0: x² − kx + 1 = 0 → x + 1/x = k → x² + 1/x² = k² − 2
    // neg = 1: x² − kx − 1 = 0 → x − 1/x = k → x² + 1/x² = k² + 2
    var neg = pick([0, 1]), k = neg ? ri(2, 7) : ri(3, 7), x1 = FE(1, "x"), x2 = FE(1, "x²"), kind = pick([0, 1]);
    var op = neg ? M : "+", pm = neg ? "+" : M, A = neg ? k * k + 2 : k * k - 2, B = A * A - 2;
    return sr(X("x² " + M + " " + k + "x " + (neg ? M : "+") + " 1 = 0") + "일 때, " + (kind ? X("x⁴ + " + FE(1, "x⁴")) : X("x² + " + x2)) + "의 값을 구하는 과정을 쓰고 답을 구하세요.", [
      ["x " + op + " " + x1 + "의 값을 구한 경우", "x = 0이면 " + (neg ? M : "") + "1 = 0이 되어 성립하지 않으므로 x ≠ 0 → 양변을 x로 나누면 x " + M + " " + k + " " + (neg ? M : "+") + " " + x1 + " = 0 → x " + op + " " + x1 + " = " + k, 2],
      ["x² + " + x2 + "의 값을 구한 경우", "x² + " + x2 + " = (x " + op + " " + x1 + ")² " + pm + " 2 = " + k * k + " " + pm + " 2 = " + A, kind ? 2 : 4]
    ].concat(kind ? [["x⁴ + " + FE(1, "x⁴") + "의 값을 구한 경우", "x⁴ + " + FE(1, "x⁴") + " = (x² + " + x2 + ")² " + M + " 2 = " + A + "² " + M + " 2 = " + B, 2]] : []), String(kind ? B : A));
  }); }
  function ms_area() { return retry(function () {
    var c = ri(2, 4), d = ri(2, 6), e = ri(1, 3), f = ri(2, 6), w = ri(1, 2); if (c === e && d === f) return null;
    var R = mul2(c, d - w, e, f - w);
    var svg = '<svg class="pl" viewBox="0 0 130 90" aria-hidden="true"><rect x="10" y="10" width="110" height="70" fill="#eef2f7" stroke="#1f3a5f" stroke-width="1.2"/>' +
      '<rect x="58" y="10" width="' + (8 * w) + '" height="70" fill="#fff" stroke="#1f3a5f" stroke-width="0.8"/><rect x="10" y="40" width="110" height="' + (8 * w) + '" fill="#fff" stroke="#1f3a5f" stroke-width="0.8"/>' +
      '<text x="65" y="89" font-size="8" text-anchor="middle" fill="#222">' + lin(c, d, "a").replace("−", "−") + '</text><text x="123" y="47" font-size="8" fill="#222" transform="rotate(90 123 47)">' + lin(e, f, "a") + "</text></svg>";
    return sr("가로의 길이가 " + X(lin(c, d, "a")) + ", 세로의 길이가 " + X(lin(e, f, "a")) + "인 직사각형 모양의 땅에 다음 그림과 같이 폭이 " + w + "로 일정한 길을 가로, 세로로 하나씩 냈다. 길을 뺀 나머지 땅의 넓이를 a에 대한 식으로 나타내는 과정을 쓰고 답을 구하세요." + '<span class="plq">' + svg + "</span>", [
      ["길을 옮겨 붙여 남은 땅의 가로, 세로를 구한 경우", "길을 땅의 끝으로 옮기면 남은 땅은 가로 " + lin(c, d - w, "a") + ", 세로 " + lin(e, f - w, "a") + "인 직사각형", 3],
      ["넓이를 식으로 나타낸 경우", "(" + lin(c, d - w, "a") + ")(" + lin(e, f - w, "a") + ")", 1],
      ["전개하여 답을 구한 경우", "= " + poly([[R[0], "a²"], [R[1], "a"], [R[2], ""]]), 2]
    ], X(poly([[R[0], "a²"], [R[1], "a"], [R[2], ""]])));
  }); }

  var mult = { id: "mult", name: "다항식의 곱셈",
    mc: [[m_expand, 1], [m_sq, 1], [m_diff, 1], [m_xab, 1], [m_box, 1], [m_numF, 1],
      [m_coef2, 2], [m_find, 2], [m_wrongTF, 2], [m_numV, 2], [m_rootMul, 2], [m_sum, 2], [m_area, 2], [m_simplify, 2],
      [m_ratRoot, 3], [m_recip, 3], [m_three, 3], [m_sub4, 3]],
    sr: [[ms_simp, 2], [ms_num, 2], [ms_sum, 2], [ms_root, 3], [ms_recip, 3], [ms_area, 3]] };

  return { sqrt: sqrt, mult: mult, _h: { rt: rt, S: S, sA: sA, sN: sN, sS: sS, sM: sM, sK: sK, sV: sV, sRat: sRat, sInv: sInv, sStr: sStr, sP: sP, raw: raw, mcR: mcR, sqf: sqf, isSq: isSq, MODE: MODE, askTF: askTF, uniq: uniq, ap: ap } };
};
