/* 중3 모의고사 단원 (2): 인수분해, 이차방정식, 이차함수
   객관식은 [만드는 함수, 난이도(1 쉬움 · 2 보통 · 3 어려움)], 서술형도 같은 모양이에요.
   교재 문제를 옮기지 않고, 학교 시험에 자주 나오는 유형을 숫자와 상황을 바꿔 새로 만들어요.
   근호 쓰기 도우미는 exam-g3a.js의 것을 함께 써요. */
window.makeG3b = function (K) {
  "use strict";
  var ri = K.ri, nz = K.nz, pick = K.pick, num = K.num, poly = K.poly, gcd = K.gcd, M = K.M, Q = K.Q, qa = K.qa, qs = K.qs, qm = K.qm, qd = K.qd, qeq = K.qeq, isInt = K.isInt, qv = K.qv;
  var FE = K.FE, F = K.F, P = K.P, X = K.X, cm = K.cm, sc = K.sc, lin = K.lin, px = K.px, pi = K.pi, LT = K.LT, GT = K.GT;
  var jo = K.jo, joE = K.joE, retry = K.retry, shuffle = K.shuffle, lcm = K.lcm, NUMS = K.NUMS;
  var mcNum = K.mcNum, mcStr = K.mcStr, mcList = K.mcList, mcTF = K.mcTF, sr = K.sr, OK = K.OK, plane = K.plane;
  var H = window.makeG3a(K)._h, rt = H.rt, S = H.S, sA = H.sA, sStr = H.sStr, sqf = H.sqf, isSq = H.isSq, MODE = H.MODE, askTF = H.askTF, uniq = H.uniq;
  function PX(c) { return poly([[c[0], "x²"], [c[1], "x"], [c[2], ""]]); }
  function mul2(a, b, c, d) { return [a * c, a * d + b * c, b * d]; }
  function pp(n) { return n < 0 ? "(" + num(n) + ")" : String(n); }

  /* =================================================================
     인수분해: 인수분해한 식 {k: 수, m: x의 차수, f: [{t: [[계수, 문자]], e: 지수}]}
     ================================================================= */
  function fo(k, m, fs) { return { k: k, m: m || 0, f: fs || [] }; }
  function fa(t, e) { return { t: t, e: e || 1 }; }
  function L(a, b) { return fa([[a, "x"], [b, ""]]); } // ax + b
  function fS(o) {
    // 한 항뿐인 인수(예: x)는 괄호 없이 앞으로: (x − 2)(x) → x(x − 2)
    var k = o.k, m = o.m, fs = [];
    o.f.forEach(function (f) { var nz_ = f.t.filter(function (t) { return t[0]; });
      if (nz_.length === 1 && (nz_[0][1] === "x" || nz_[0][1] === "")) { k *= Math.pow(nz_[0][0], f.e); if (nz_[0][1] === "x") m += f.e; } else fs.push(f); });
    var head = (k === 1 ? "" : k === -1 ? M : num(k)) + (m ? "x" + (m > 1 ? (m === 2 ? "²" : "³") : "") : "");
    var body = fs.map(function (f) { return "(" + poly(f.t) + ")" + (f.e === 2 ? "²" : ""); }).join("");
    return head + body || "1";
  }
  function fV(o, x, y) {
    var v = o.k * Math.pow(x, o.m);
    o.f.forEach(function (f) { var s = 0; f.t.forEach(function (t) { var u = t[1] === "x²" ? x * x : t[1] === "x" ? x : t[1] === "y" ? y : t[1] === "xy" ? x * y : t[1] === "y²" ? y * y : 1; s += t[0] * u; }); v *= Math.pow(s, f.e); });
    return v;
  }
  var PTS = [[2, 3], [-3, 5], [5, -2], [7, 11]];
  function fEq(a, b) { return PTS.every(function (p) { return Math.abs(fV(a, p[0], p[1]) - fV(b, p[0], p[1])) < 1e-6; }); }
  // 인수분해 보기: 정답과 값이 같은 오답은 빼요
  function mcF(q, right, wrongs, s) {
    var ws = [], seen = {}, kept = [right]; seen[fS(right)] = 1;
    wrongs.forEach(function (w) { if (!w) return; var t = fS(w); if (seen[t] || kept.some(function (k) { return fEq(w, k); })) return; seen[t] = 1; kept.push(w); ws.push(X(t)); });
    return mcStr(q, X(fS(right)), ws, s);
  }
  function f_common() { return retry(function () {
    var G = ri(2, 6), p = ri(1, 3), q = nz(-4, 4); if (gcd(p, Math.abs(q)) !== 1 || p === Math.abs(q)) return null;
    var ex = poly([[G * p, "x²y"], [G * q, "xy²"]]), inner = poly([[p, "x"], [q, "y"]]);
    var factors = [String(G), "x", "y", "xy", G + "x", G + "y", G + "xy", "(" + inner + ")", "x(" + inner + ")", "y(" + inner + ")"].map(X);
    var nots = ["x²", "y²", "(" + poly([[p, "x"], [-q, "y"]]) + ")", 2 * G + "xy", "x²y", "(" + poly([[q, "x"], [p, "y"]]) + ")"].map(X);
    var right = pick(nots);
    return mcStr("다음 중 " + X(ex) + "의 인수가 아닌 것은?", right, shuffle(factors), ex + " = " + G + "xy(" + inner + ") → 인수는 1, " + G + ", x, y, xy, " + inner + "와 이들을 곱한 꼴이에요. " + right.replace(/<[^>]+>/g, "") + joE(right, "은") + " 인수가 아니에요.");
  }); }
  function f_perfect() { return retry(function () {
    var a = ri(1, 3), b = nz(-9, 9), kind = ri(0, 3); if (Math.abs(b) < 2 && kind < 2) return null;
    var A2 = a * a, mid = 2 * a * b, c = b * b, tri = function (s0, s1, s2) { return (s0 === null ? "□" : (s0 === 1 ? "" : s0)) + "x² " + (s1 === null ? "+ □" : (s1 < 0 ? M + " " + (s1 === -1 ? "" : -s1) : "+ " + (s1 === 1 ? "" : s1))) + "x " + (s2 === null ? "+ □" : (s2 < 0 ? M + " " + -s2 : "+ " + s2)); };
    var sol = "(" + lin(a, b) + ")² = " + PX([A2, mid, c]);
    if (kind === 0 || kind === 1) {
      return mcNum("다음 식이 완전제곱식이 될 때, □ 안에 알맞은 수는?" + '<div class="bogi">' + X(tri(A2, mid, null)) + "</div>", c, [Math.abs(b), Math.abs(mid), mid * mid, c * 2, Math.abs(mid) / 2],
        "□ = (" + FE("x의 계수", 2 + (a > 1 ? " × " + a : "")) + ")² 꼴 → " + sol, { ok: OK.nat });
    }
    if (kind === 2) {
      return mcNum("다음 식이 완전제곱식이 될 때, □ 안에 알맞은 양수는?" + '<div class="bogi">' + X(tri(A2, null, c)) + "</div>", Math.abs(mid), [Math.abs(b), a * Math.abs(b), c, 4 * a * Math.abs(b), c / 2],
        X(PX([A2, Math.abs(mid), c]) + " = (" + lin(a, Math.abs(b)) + ")²") + " → □ = 2 × " + a + " × " + Math.abs(b) + " = " + Math.abs(mid), { ok: OK.nat });
    }
    if (a === 1) return null;
    return mcNum("다음 식이 완전제곱식이 될 때, □ 안에 알맞은 양수는?" + '<div class="bogi">' + X(tri(null, mid, c)) + "</div>", A2, [a, 2 * a, mid * mid / c, Math.abs(mid), A2 * 2],
      "상수항 " + c + " = " + Math.abs(b) + "²이므로 (kx " + (b < 0 ? M : "+") + " " + Math.abs(b) + ")² (k " + GT + " 0) 꼴 → 2 × k × " + Math.abs(b) + " = " + Math.abs(mid) + "에서 k = " + a + " → " + sol + " → □ = " + A2, { ok: OK.nat });
  }); }
  function f_diff() { return retry(function () {
    var a = ri(1, 5), b = ri(1, 9), kind = ri(0, 2); if (a === b) return null;
    var right, wr, ex, sol;
    if (kind === 0) {
      ex = PX([a * a, 0, -b * b]); right = fo(1, 0, [L(a, b), L(a, -b)]);
      wr = [fo(1, 0, [L(a, -b)], 0), fo(1, 0, [fa([[a, "x"], [-b, ""]], 2)]), fo(1, 0, [fa([[a, "x"], [b, ""]], 2)]), fo(1, 0, [L(a * a, b), L(1, -b)]), fo(1, 0, [L(a, b * b), L(a, -1)]), fo(1, 0, [L(b, a), L(b, -a)])];
      sol = ex + " = " + (a === 1 ? "x²" : "(" + a + "x)²") + " " + M + " " + b + "² = " + fS(right);
    } else if (kind === 1) {
      ex = poly([[a * a, "x²"], [-b * b, "y²"]]); right = fo(1, 0, [fa([[a, "x"], [b, "y"]]), fa([[a, "x"], [-b, "y"]])]);
      wr = [fo(1, 0, [fa([[a, "x"], [-b, "y"]], 2)]), fo(1, 0, [fa([[a, "x"], [b, "y"]], 2)]), fo(1, 0, [fa([[a * a, "x"], [b, "y"]]), fa([[1, "x"], [-b, "y"]])]), fo(1, 0, [fa([[b, "x"], [a, "y"]]), fa([[b, "x"], [-a, "y"]])]), fo(1, 0, [fa([[a, "x"], [b * b, "y"]]), fa([[a, "x"], [-1, "y"]])])];
      sol = ex + " = " + (a === 1 ? "x²" : "(" + a + "x)²") + " " + M + " " + (b === 1 ? "y²" : "(" + b + "y)²") + " = " + fS(right);
    } else {
      var k = ri(2, 5); a = 1; ex = PX([k, 0, -k * b * b]); right = fo(k, 0, [L(1, b), L(1, -b)]);
      wr = [fo(k, 0, [fa([[1, "x"], [-b, ""]], 2)]), fo(k, 0, [L(1, b * b), L(1, -b * b)]), fo(1, 0, [L(k, b), L(1, -b)]), fo(k, 0, [L(1, k * b), L(1, -k * b)]), fo(1, 0, [L(k, b), L(k, -b)])];
      sol = ex + " = " + k + "(x² " + M + " " + b * b + ") = " + fS(right);
    }
    return mcF(X(ex) + joE(ex, "을") + " 인수분해하면?", right, wr, sol);
  }); }
  function f_quad() { return retry(function () {
    var a = nz(-9, 9), b = nz(-9, 9); if (a === b || a === -b) return null;
    var c = [1, a + b, a * b], ex = PX(c);
    if (pick([0, 1])) {
      var right = fo(1, 0, [L(1, a), L(1, b)]), wr = [fo(1, 0, [L(1, -a), L(1, -b)]), fo(1, 0, [L(1, a), L(1, -b)]), fo(1, 0, [L(1, -a), L(1, b)])];
      for (var d = 1; d <= 12; d++) if ((a * b) % d === 0) { var e = a * b / d; wr.push(fo(1, 0, [L(1, d), L(1, e)])); wr.push(fo(1, 0, [L(1, -d), L(1, -e)])); }
      return mcF(X(ex) + joE(ex, "을") + " 인수분해하면?", right, shuffle(wr.slice(3)).slice(0, 3).concat(wr.slice(0, 3)),
        "곱이 " + num(a * b) + ", 합이 " + num(a + b) + "인 두 정수는 " + num(a) + ", " + num(b) + " → " + ex + " = " + fS(right));
    }
    var pickR = pick([a, b]), rightF = X(px(pickR)), ws = uniq([px(-a), px(-b), px(a + b), px(a * b), px(-a * b), px(a - b)].filter(function (z) { return z !== px(a) && z !== px(b); })).map(X);
    return mcStr("다음 중 " + X(ex) + "의 인수인 것은?", rightF, ws, ex + " = (" + px(a) + ")(" + px(b) + ")");
  }); }
  function f_isSq() { return retry(function () {
    var a0 = ri(1, 4), b0 = nz(-7, 7), right = PX([a0 * a0, 2 * a0 * b0, b0 * b0]), ws = [];
    for (var t = 0; t < 30 && ws.length < 6; t++) {
      var a = ri(1, 4), b = nz(-7, 7), kind = ri(0, 2), c;
      if (kind === 0) c = [a * a, a * b, b * b]; else if (kind === 1) c = [a * a, 2 * a * b, -b * b]; else c = [a * a, 2 * a * b + pick([1, -1]) * 2, b * b];
      if (c[1] * c[1] === 4 * c[0] * c[2] || !c[1]) continue;
      ws.push(PX(c));
    }
    return mcStr("다음 중 완전제곱식으로 인수분해되는 것은?", X(right), uniq(ws).filter(function (w) { return w !== right; }).map(X),
      right + " = (" + lin(a0, b0) + ")² (x²의 계수와 상수항이 제곱수이고, x의 계수가 2 × " + a0 + " × " + pp(b0) + ")");
  }); }
  function f_quad2() { return retry(function () {
    var p = ri(1, 4), q = nz(-7, 7), r = ri(1, 4), s = nz(-7, 7); if (p * r === 1 || gcd(p, Math.abs(q)) !== 1 || gcd(r, Math.abs(s)) !== 1 || p === r && q === s) return null;
    var c = mul2(p, q, r, s); if (!c[1]) return null;
    var ex = PX(c), right = fo(1, 0, [L(p, q), L(r, s)]);
    var wr = [fo(1, 0, [L(p, s), L(r, q)]), fo(1, 0, [L(p, -q), L(r, -s)]), fo(1, 0, [L(p, q), L(r, -s)]), fo(1, 0, [L(p, -q), L(r, s)]), fo(1, 0, [L(p, -s), L(r, -q)]), fo(1, 0, [L(p * r, q), L(1, s)])];
    return mcF(X(ex) + joE(ex, "을") + " 인수분해하면?", right, wr,
      "x²의 계수 " + c[0] + " = " + p + " × " + r + ", 상수항 " + num(c[2]) + " = " + pp(q) + " × " + pp(s) + joE(pp(s), "으로") + " 놓고 엇갈려 곱한 합이 " + p + " × " + pp(s) + " + " + r + " × " + pp(q) + " = " + num(c[1]) + " → " + fS(right));
  }); }
  function f_sumCoef() { return retry(function () {
    var a = ri(1, 4), b = nz(-7, 7), c = ri(1, 4), d = nz(-7, 7); if (a * c === 1 || gcd(a, Math.abs(b)) !== 1 || gcd(c, Math.abs(d)) !== 1) return null;
    var co = mul2(a, b, c, d); if (!co[1] || a === c && b === d) return null;
    var ans = a + b + c + d;
    return mcNum(X(PX(co) + " = (ax + b)(cx + d)") + "일 때, 정수 a, b, c, d에 대하여 a + b + c + d의 값은? (단, a, c는 자연수)", ans, [a + c - b - d, a + c + Math.abs(b) + Math.abs(d), a * c + b + d, a + c, b + d],
      PX(co) + " = (" + lin(a, b) + ")(" + lin(c, d) + ") → a + b + c + d = " + a + " + " + pp(b) + " + " + c + " + " + pp(d) + " = " + num(ans), { ok: OK.int });
  }); }
  function f_commonF() { return retry(function () {
    var r = nz(-6, 6), s1 = nz(-6, 6), s2 = nz(-6, 6); if (new Set([r, s1, s2]).size < 3) return null;
    var P1 = mul2(1, r, 1, s1), P2 = mul2(1, r, 1, s2);
    var right = X(px(r)), ws = uniq([px(-r), px(s1), px(s2), px(-s1), px(-s2), px(r + s1)].filter(function (z) { return z !== px(r); })).map(X);
    return mcStr("두 다항식 " + X(PX(P1)) + ", " + X(PX(P2)) + "의 공통인 인수는?", right, ws,
      PX(P1) + " = (" + px(r) + ")(" + px(s1) + "), " + PX(P2) + " = (" + px(r) + ")(" + px(s2) + ") → 공통인 인수 " + px(r));
  }); }
  function f_k() { return retry(function () {
    var a = nz(-8, 8), b = nz(-8, 8); if ((a - b) % 2 || a === b) return null;
    var m = (a + b) / 2, k = m * m - a * b, ex = "(" + px(a) + ")(" + px(b) + ") + k";
    return mcNum(X(ex) + joE("k", "이") + " 완전제곱식이 되도록 하는 상수 k의 값은?", k, [m * m, a * b, m * m + a * b, -k, (a + b) * (a + b) - a * b],
      ex + " = x²" + sc(a + b).replace(/(\d+)$/, "$1x").replace(/ 1x$/, " x") + sc(a * b) + " + k → 완전제곱식이 되려면 " + (a * b < 0 ? "(" + num(a * b) + ")" : a * b) + " + k = (x의 계수의 절반)² = " + pp(m) + "² = " + m * m + " → k = " + num(k), { ok: OK.int });
  }); }
  function f_tf() { return retry(function () {
    var mode = MODE(), Tr = [], Fa = [], a = ri(2, 6), b = ri(1, 5), c = ri(2, 4), d = ri(1, 5);
    function it(g, ex, R, W, why) { var r = fS(R), w = fS(W); if (r === w || fEq(R, W)) return; Tr.push({ t: X(ex + " = " + r), w: why || ex + " = " + r, g: g }); Fa.push({ t: X(ex + " = " + w), w: "바르게 고치면 " + ex + " = " + r, g: g }); }
    it(0, PX([1, 0, -a * a]), fo(1, 0, [L(1, a), L(1, -a)]), fo(1, 0, [fa([[1, "x"], [-a, ""]], 2)]));
    it(1, PX([1, 2 * a, a * a]), fo(1, 0, [fa([[1, "x"], [a, ""]], 2)]), fo(1, 0, [L(1, a), L(1, -a)]));
    if (a !== b) it(2, PX([1, a - b, -a * b]), fo(1, 0, [L(1, a), L(1, -b)]), fo(1, 0, [L(1, -a), L(1, b)]));
    it(3, PX([c, 0, -c * d * d]), fo(c, 0, [L(1, d), L(1, -d)]), fo(c, 0, [fa([[1, "x"], [-d, ""]], 2)]));
    it(4, PX(mul2(c, 1, 1, b)), fo(1, 0, [L(c, 1), L(1, b)]), fo(1, 0, [L(c, b), L(1, 1)]));
    it(5, poly([[a * a, "x²"], [-b * b, "y²"]]), fo(1, 0, [fa([[a, "x"], [b, "y"]]), fa([[a, "x"], [-b, "y"]])]), fo(1, 0, [fa([[a * a, "x"], [b * b, "y"]]), fa([[a * a, "x"], [-b * b, "y"]])]));
    it(6, poly([[1, "x²"], [-2 * b, "xy"], [b * b, "y²"]]), fo(1, 0, [fa([[1, "x"], [-b, "y"]], 2)]), fo(1, 0, [fa([[1, "x"], [b, "y"]], 2)]));
    return mcTF("다음 중 인수분해가 " + askTF(mode), mode, Tr, Fa, "");
  }); }
  function f_sub() { return retry(function () {
    var a = nz(-6, 6), b = nz(-6, 6), kind = pick([0, 1]); if (a === b) return null;
    var c2 = a + b, c0 = a * b;
    if (kind === 0) {
      var A = "(x + y)", ex = A + "²" + sc(c2).replace(/(\d+)$/, "$1" + A).replace(/ 1\(/, " (") + sc(c0);
      var mk = function (u, v) { return fo(1, 0, [fa([[1, "x"], [1, "y"], [u, ""]]), fa([[1, "x"], [1, "y"], [v, ""]])]); };
      return mcF(X(ex) + joE(ex, "을") + " 인수분해하면?", mk(a, b), [mk(-a, -b), mk(a, -b), mk(-a, b), fo(1, 0, [fa([[1, "x"], [1, "y"], [a * b, ""]]), fa([[1, "x"], [1, "y"], [1, ""]])]), fo(1, 0, [fa([[1, "x"], [a, "y"]]), fa([[1, "x"], [b, "y"]])])],
        "x + y = A로 놓으면 A²" + sc(c2).replace(/(\d+)$/, "$1A").replace(/ 1A/, " A") + sc(c0) + " = (A" + sc(a) + ")(A" + sc(b) + ") = " + fS(mk(a, b)));
    }
    var h = nz(-4, 4), B = "(" + px(h) + ")", ex2 = B + "²" + sc(c2).replace(/(\d+)$/, "$1" + B).replace(/ 1\(/, " (") + sc(c0);
    var r1 = h + a, r2 = h + b; if (!r1 || !r2) return null;
    var right = fo(1, 0, [L(1, r1), L(1, r2)]);
    return mcF(X(ex2) + joE(ex2, "을") + " 인수분해하면?", right, [fo(1, 0, [L(1, a), L(1, b)]), fo(1, 0, [L(1, h - a), L(1, h - b)]), fo(1, 0, [L(1, -r1), L(1, -r2)]), fo(1, 0, [L(1, r1), L(1, -r2)]), fo(1, 0, [L(1, h + a * b), L(1, h + 1)])],
      px(h) + " = A로 놓으면 A²" + sc(c2).replace(/(\d+)$/, "$1A").replace(/ 1A/, " A") + sc(c0) + " = (A" + sc(a) + ")(A" + sc(b) + ") = (" + px(h) + sc(a) + ")(" + px(h) + sc(b) + ") = " + fS(right));
  }); }
  function f_group() { return retry(function () {
    var kind = ri(0, 2), a = nz(-6, 6), b = nz(-6, 6), ex, right, wr, sol;
    if (kind === 0) {
      ex = poly([[1, "xy"], [a, "x"], [b, "y"], [a * b, ""]]);
      right = fo(1, 0, [fa([[1, "x"], [b, ""]]), fa([[1, "y"], [a, ""]])]);
      wr = [fo(1, 0, [fa([[1, "x"], [a, ""]]), fa([[1, "y"], [b, ""]])]), fo(1, 0, [fa([[1, "x"], [-b, ""]]), fa([[1, "y"], [-a, ""]])]), fo(1, 0, [fa([[1, "x"], [b, ""]]), fa([[1, "y"], [-a, ""]])]), fo(1, 0, [fa([[1, "x"], [-b, ""]]), fa([[1, "y"], [a, ""]])]), fo(1, 0, [fa([[1, "x"], [a * b, ""]]), fa([[1, "y"], [1, ""]])])];
      sol = ex + " = x(y" + sc(a) + ")" + sc(b).replace(/(\d+)$/, "$1(y" + sc(a) + ")").replace(/ 1\(/, " (") + " = " + fS(right);
    } else {
      b = ri(1, 6);
      if (kind === 1) { // x² − y² + 2by − b² = x² − (y − b)²
        ex = poly([[1, "x²"], [-1, "y²"], [2 * b, "y"], [-b * b, ""]]);
        right = fo(1, 0, [fa([[1, "x"], [1, "y"], [-b, ""]]), fa([[1, "x"], [-1, "y"], [b, ""]])]);
        wr = [fo(1, 0, [fa([[1, "x"], [1, "y"], [-b, ""]]), fa([[1, "x"], [-1, "y"], [-b, ""]])]), fo(1, 0, [fa([[1, "x"], [1, "y"], [b, ""]]), fa([[1, "x"], [-1, "y"], [-b, ""]])]), fo(1, 0, [fa([[1, "x"], [-1, "y"], [b, ""]], 2)]), fo(1, 0, [fa([[1, "x"], [1, "y"], [b, ""]]), fa([[1, "x"], [-1, "y"], [b, ""]])])];
        sol = ex + " = x² " + M + " (y² " + M + " " + 2 * b + "y + " + b * b + ") = x² " + M + " (y " + M + " " + b + ")² = " + fS(right);
      } else { // x² + 2bx + b² − y² = (x + b)² − y²
        var sg = pick([1, -1]), bb = sg * b;
        ex = poly([[1, "x²"], [2 * bb, "x"], [b * b, ""], [-1, "y²"]]);
        right = fo(1, 0, [fa([[1, "x"], [1, "y"], [bb, ""]]), fa([[1, "x"], [-1, "y"], [bb, ""]])]);
        wr = [fo(1, 0, [fa([[1, "x"], [1, "y"], [-bb, ""]]), fa([[1, "x"], [-1, "y"], [-bb, ""]])]), fo(1, 0, [fa([[1, "x"], [1, "y"], [bb, ""]]), fa([[1, "x"], [-1, "y"], [-bb, ""]])]), fo(1, 0, [fa([[1, "x"], [bb, ""], [1, "y"]], 2)]), fo(1, 0, [fa([[1, "x"], [1, "y"], [bb, ""]]), fa([[1, "x"], [1, "y"], [-bb, ""]])])];
        sol = ex + " = (" + px(bb) + ")² " + M + " y² = " + fS(right);
      }
    }
    return mcF(X(ex) + joE(ex, "을") + " 인수분해하면?", right, wr, sol);
  }); }
  function f_num() { return retry(function () {
    var kind = ri(0, 3), ex, ans, sol, errs;
    if (kind === 0) { var s = pick([100, 100, 200, 50]), d = ri(2, 30) * 2; if (d >= s) return null; var a = (s + d) / 2, b = (s - d) / 2; ex = a + "² " + M + " " + b + "²"; ans = s * d; errs = [d * d, s * d / 2, 2 * s * d, s * s - d]; sol = "(" + a + " + " + b + ")(" + a + " " + M + " " + b + ") = " + s + " × " + d + " = " + cm(ans); }
    else if (kind === 1) { var N = pick([50, 100, 60, 40, 80]), k = ri(1, 4), A = N - k; ex = A + "² + 2 × " + A + " × " + k + " + " + k + "²"; ans = N * N; errs = [(A - k) * (A - k), N * N + k * k, N * N - 2 * k, A * A]; sol = "(" + A + " + " + k + ")² = " + N + "² = " + cm(ans); }
    else if (kind === 2) { var N2 = pick([100, 50, 20, 30]), k2 = ri(1, 4), A2 = N2 + k2; ex = A2 + "² " + M + " " + 2 * k2 + " × " + A2 + " + " + k2 * k2; ans = N2 * N2; errs = [(A2 + k2) * (A2 + k2), A2 * A2 - k2 * k2, N2 * N2 + k2 * k2, (N2 + 2 * k2) * (N2 + 2 * k2)]; sol = "(" + A2 + " " + M + " " + k2 + ")² = " + N2 + "² = " + cm(ans); }
    else { var m = ri(2, 5), s3 = pick([100, 10, 20]), d3 = ri(1, 9) * 2; if (d3 >= s3) return null; var a3 = (s3 + d3) / 2, b3 = (s3 - d3) / 2; ex = m + " × " + a3 + "² " + M + " " + m + " × " + b3 + "²"; ans = m * s3 * d3; errs = [s3 * d3, m * d3 * d3, m * m * s3 * d3, m * s3 * d3 / 2]; sol = m + "(" + a3 + "² " + M + " " + b3 + "²) = " + m + "(" + a3 + " + " + b3 + ")(" + a3 + " " + M + " " + b3 + ") = " + m + " × " + s3 + " × " + d3 + " = " + cm(ans); }
    return mcNum("인수분해 공식을 이용하여 " + X(ex) + joE(ex, "을") + " 계산하면?", ans, errs, ex + " = " + sol, { ok: OK.nat, fmt: function (v) { return cm(v[0]); } });
  }); }
  function f_value() { return retry(function () {
    var kind = ri(0, 2);
    if (kind === 0) {
      var k = nz(-5, 5), n = pick([2, 3, 5, 6, 7, 10]), x = sStr(sA(S(k), S(1, n))), ex = PX([1, -2 * k, k * k]);
      return mcNum("x = " + X(x) + "일 때, " + X(ex) + "의 값은?", n, [n * n, 2 * n, n + k * k, n - k * k],
        ex + " = (" + px(-k) + ")²이고 x " + (k > 0 ? M + " " + k : "+ " + -k) + " = " + rt(n) + " → (" + rt(n) + ")² = " + n, { ok: OK.int });
    }
    if (kind === 1) {
      var s = nz(-9, 9), d = nz(-9, 9);
      return mcNum(X("a + b = " + num(s)) + ", " + X("a " + M + " b = " + num(d)) + "일 때, " + X("a² " + M + " b²") + "의 값은?", s * d, [s * s - d * d, s + d, -s * d, s * s + d * d],
        "a² " + M + " b² = (a + b)(a " + M + " b) = " + pp(s) + " × " + pp(d) + " = " + num(s * d), { ok: OK.int });
    }
    var N = pick([98, 99, 101, 102, 97, 103]), h = pick([1, 2, 3]), c = 100 - N + 0, ex2 = PX([1, 2 * (100 - N), (100 - N) * (100 - N)]);
    if (!c) return null;
    return mcNum("x = " + N + "일 때, " + X(ex2) + "의 값은?", 10000, [N * N, 10000 + c * c, 10000 - c * c, (N - c) * (N - c)],
      ex2 + " = (" + px(c) + ")² = (" + N + sc(c) + ")² = 100² = 10,000", { ok: OK.nat, fmt: function (v) { return cm(v[0]); } });
  }); }
  function f_rect() { return retry(function () {
    var a = ri(1, 7), b = ri(1, 7), p = pick([1, 1, 2, 3]); if (a === b && p === 1) return null;
    var c = mul2(p, a, 1, b), wid = lin(p, a), hei = px(b), kind = pick([0, 1]);
    var q = "넓이가 " + X(PX(c)) + "인 직사각형의 가로의 길이가 " + X(wid) + "일 때, ";
    if (kind === 0) return mcStr(q + "세로의 길이는?", X(hei), uniq([px(-b), px(a), lin(p, b), px(b + 1), px(a * b), lin(1, a + b)].filter(function (z) { return z !== hei; })).map(X),
      PX(c) + " = (" + wid + ")(" + hei + ") → 세로의 길이는 " + hei);
    var per = lin(2 * p + 2, 2 * (a + b)), wr = [lin(p + 1, a + b), lin(2 * p + 2, a + b), lin(2 * p + 2, 2 * (a - b)), lin(4 * p, 2 * (a + b)), lin(2 * p + 2, 2 * a * b)];
    return mcStr(q + "이 직사각형의 둘레의 길이는?", X(per), uniq(wr.filter(function (z) { return z !== per; })).map(X),
      PX(c) + " = (" + wid + ")(" + hei + ") → 세로 " + hei + " → 둘레 2{(" + wid + ") + (" + hei + ")} = " + per);
  }); }
  function f_root() { return retry(function () {
    var a = ri(-3, 5), b = ri(a + 2, 8); // a < x < b
    var ex = rt(PX([1, -2 * a, a * a])) + " " + M + " " + rt(PX([1, -2 * b, b * b]));
    var co = 2, cn = -a - b; // (x − a) − (b − x)
    var Ls = function (c, d) { return X(lin(c, d)); }, right = Ls(co, cn);
    var wr = uniq([Ls(0, b - a).replace(/^/, ""), Ls(0, a - b), Ls(-2, a + b), Ls(2, a + b), Ls(0, -a - b), Ls(2, a - b)]).filter(function (z) { return z !== right; });
    return mcStr(X(num(a) + " " + LT + " x " + LT + " " + num(b)) + "일 때, " + X(ex) + joE(ex, "을") + " 간단히 하면?", right, wr,
      rt(PX([1, -2 * a, a * a])) + " = " + rt(a ? "(" + px(-a) + ")²" : "x²") + ", " + rt(PX([1, -2 * b, b * b])) + " = " + rt(b ? "(" + px(-b) + ")²" : "x²") + " → " + px(-a) + " " + GT + " 0, " + px(-b) + " " + LT + " 0 → " + (a ? "(" + px(-a) + ")" : "x") + " " + M + " {" + M + (b ? "(" + px(-b) + ")" : "x") + "} = " + lin(co, cn));
  }); }
  function f_wrongRead() { return retry(function () {
    var u = nz(-7, 7), v = nz(-7, 7); if (u === v || !(u + v)) return null;
    var c = u * v, b = u + v, r1, r2, s1, s2, ok = false;
    for (var t = 0; t < 40 && !ok; t++) { r1 = nz(-9, 9); if (c % r1) continue; r2 = c / r1; if (r1 + r2 !== b && Math.abs(r2) <= 12) ok = true; }
    if (!ok) return null; ok = false;
    for (t = 0; t < 40 && !ok; t++) { s1 = nz(-9, 9); s2 = b - s1; if (s2 && s1 * s2 !== c && Math.abs(s2) <= 12) ok = true; }
    if (!ok) return null;
    var right = fo(1, 0, [L(1, u), L(1, v)]);
    return mcF("x²의 계수가 1인 어떤 이차식을 인수분해하는데, 준수는 x의 계수를 잘못 보고 " + X("(" + px(r1) + ")(" + px(r2) + ")") + joE(px(r2), "으로") + ", 민지는 상수항을 잘못 보고 " + X("(" + px(s1) + ")(" + px(s2) + ")") + joE(px(s2), "으로") + " 인수분해하였다. 처음 이차식을 바르게 인수분해한 것은?", right,
      [fo(1, 0, [L(1, -u), L(1, -v)]), fo(1, 0, [L(1, r1), L(1, r2)]), fo(1, 0, [L(1, s1), L(1, s2)]), fo(1, 0, [L(1, u), L(1, -v)]), fo(1, 0, [L(1, -u), L(1, v)])],
      "준수: 상수항은 맞게 봄 → " + pp(r1) + " × " + pp(r2) + " = " + num(c) + ", 민지: x의 계수는 맞게 봄 → " + num(s1) + " + " + pp(s2) + " = " + num(b) + " → " + PX([1, b, c]) + " = " + fS(right));
  }); }
  function f_full() { return retry(function () {
    var kind = ri(0, 2), k = ri(1, 4), a = ri(1, 5), ex, right, wr, sol;
    if (kind === 0) {
      if (k === 1 && pick([0, 1])) k = 2;
      ex = poly([[1, "x⁴"], [-Math.pow(k, 4), ""]]);
      right = fo(1, 0, [fa([[1, "x²"], [k * k, ""]]), L(1, k), L(1, -k)]);
      wr = [fo(1, 0, [fa([[1, "x²"], [k * k, ""]]), fa([[1, "x"], [k, ""]], 2)]), fo(1, 0, [fa([[1, "x²"], [-k * k, ""]]), L(1, k), L(1, -k)]), fo(1, 0, [fa([[1, "x"], [-k, ""]], 2), fa([[1, "x"], [k, ""]], 2)]), fo(1, 0, [fa([[1, "x²"], [k * k, ""]]), fa([[1, "x"], [-k, ""]], 2)]), fo(1, 0, [fa([[1, "x²"], [k, ""]]), L(1, k), L(1, -k)])];
      sol = ex + " = (x² + " + k * k + ")(x² " + M + " " + k * k + ") = " + fS(right);
    } else if (kind === 1) {
      if (a === 1) a = 2;
      ex = poly([[a, "x³"], [-a * k * k, "x"]]);
      right = fo(a, 1, [L(1, k), L(1, -k)]);
      wr = [fo(a, 1, [fa([[1, "x"], [-k, ""]], 2)]), fo(a, 0, [L(1, k), L(1, -k)]), fo(1, 1, [L(a, k), L(1, -k)]), fo(a, 1, [L(1, k * k), L(1, -k * k)]), fo(a, 1, [fa([[1, "x"], [k, ""]], 2)])];
      sol = ex + " = " + a + "x(x² " + M + " " + k * k + ") = " + fS(right);
    } else {
      var h = nz(-5, 5); if (h === k || h === -k) return null;
      ex = "x²(" + px(-h) + ") " + M + " " + (k === 1 ? "" : k * k) + "(" + px(-h) + ")";
      right = fo(1, 0, [L(1, -h), L(1, k), L(1, -k)]);
      wr = [fo(1, 0, [L(1, h), L(1, k), L(1, -k)]), fo(1, 0, [L(1, -h), fa([[1, "x"], [-k, ""]], 2)]), fo(1, 0, [L(1, -h), L(1, k * k), L(1, -k * k)]), fo(1, 0, [L(1, -h), fa([[1, "x"], [k, ""]], 2)]), fo(1, 0, [L(1, h), fa([[1, "x"], [k, ""]], 2)])];
      sol = ex + " = (" + px(-h) + ")(x² " + M + " " + k * k + ") = " + fS(right);
    }
    return mcF(X(ex) + joE(ex, "을") + " 인수분해하면?", right, wr, sol);
  }); }
  function f_coefN() { return retry(function () {
    var c = pick([12, 18, 20, 24, -12, -18, -20, 30, 16, -16]), sums = {};
    for (var d = 1; d <= Math.abs(c); d++) if (Math.abs(c) % d === 0) { var e = c / d; sums[d + e] = [d, e]; sums[-d - e] = [-d, -e]; }
    var ok = Object.keys(sums).map(Number).sort(function (a, b) { return a - b; }); if (ok.length < 4) return null;
    var bad; for (var t = 0; t < 50; t++) { var z = ri(-15, 15); if (sums[z] === undefined && z) { bad = z; break; } }
    if (bad === undefined) return null;
    var list = shuffle(ok).slice(0, 4).concat([bad]).sort(function (a, b) { return a - b; }), ai = list.indexOf(bad);
    return mcList(X("x² + ax" + sc(c)) + joE("x² + ax" + sc(c), "이") + " " + X("(x + p)(x + q)") + " (p, q는 정수)로 인수분해될 때, 상수 a의 값이 될 수 <b>없는</b> 것은?", list.map(function (v) { return num(v); }), ai,
      "곱이 " + num(c) + "인 두 정수의 쌍과 합: " + ok.filter(function (v) { return v >= 0 || true; }).map(function (v) { return "(" + num(sums[v][0]) + ", " + num(sums[v][1]) + ") → " + num(v); }).join(", ") + " → " + num(bad) + jo(bad, "은") + " 될 수 없어요");
  }); }

  /* ---------- 인수분해 서술형 ---------- */
  function fs_value() { return retry(function () {
    var s = nz(-9, 9), d = nz(-9, 9), k = nz(-6, 6), ans = s * (d + k);
    var ex = "a² " + M + " b²" + sc(k).replace(/(\d+)$/, "$1a").replace(/ 1a$/, " a") + sc(k).replace(/(\d+)$/, "$1b").replace(/ 1b$/, " b");
    return sr(X("a + b = " + num(s)) + ", " + X("a " + M + " b = " + num(d)) + "일 때, " + X(ex) + "의 값을 구하는 과정을 쓰고 답을 구하세요.", [
      ["식을 인수분해한 경우", ex + " = (a + b)(a " + M + " b)" + (k === 1 ? " + " : k === -1 ? " " + M + " " : sc(k)) + "(a + b) = (a + b)(a " + M + " b" + sc(k) + ")", 3],
      ["값을 대입하여 답을 구한 경우", pp(s) + " × (" + num(d) + sc(k) + ") = " + num(ans), 3]
    ], num(ans));
  }); }
  function fs_num() { return retry(function () {
    var s = pick([100, 100, 200]), d = ri(2, 20) * 2, a = (s + d) / 2, b = (s - d) / 2, N = pick([100, 50, 60]), k = ri(1, 4), A = N - k;
    return sr("인수분해 공식을 이용하여 다음을 계산하는 과정을 쓰고 답을 구하세요.<br>(1) " + X(a + "² " + M + " " + b + "²") + "&nbsp;&nbsp;&nbsp;(2) " + X(A + "² + " + 2 * k + " × " + A + " + " + k * k), [
      ["(1)에 알맞은 인수분해 공식을 이용한 경우", a + "² " + M + " " + b + "² = (" + a + " + " + b + ")(" + a + " " + M + " " + b + ")", 2],
      ["(1)의 값을 구한 경우", "= " + s + " × " + d + " = " + cm(s * d), 1],
      ["(2)에 알맞은 인수분해 공식을 이용한 경우", A + "² + 2 × " + A + " × " + k + " + " + k + "² = (" + A + " + " + k + ")²", 2],
      ["(2)의 값을 구한 경우", "= " + N + "² = " + cm(N * N), 1]
    ], "(1) " + cm(s * d) + ", (2) " + cm(N * N));
  }); }
  function fs_k() { return retry(function () {
    var a = nz(-9, 9), b = nz(-9, 9); if ((a - b) % 2 || a === b) return null;
    var m = (a + b) / 2, k = m * m - a * b, ex = "(" + px(a) + ")(" + px(b) + ") + k";
    return sr(X(ex) + joE("k", "이") + " 완전제곱식이 되도록 하는 상수 k의 값을 구하고, 그 완전제곱식을 구하는 과정을 쓰고 답을 구하세요.", [
      ["식을 전개한 경우", ex + " = " + poly([[1, "x²"], [a + b, "x"]]) + sc(a * b) + " + k", 2],
      ["k의 값을 구한 경우", "상수항이 (x의 계수의 절반)² = " + pp(m) + "² = " + m * m + "이어야 하므로 " + pp(a * b) + " + k = " + m * m + " → k = " + num(k), 2],
      ["완전제곱식을 구한 경우", PX([1, a + b, m * m]) + " = " + (m ? "(" + px(m) + ")²" : "x²"), 2]
    ], "k = " + num(k) + ", " + (m ? "(" + px(m) + ")²" : "x²"));
  }); }
  function fs_wrong() { return retry(function () {
    var u = nz(-7, 7), v = nz(-7, 7); if (u === v || !(u + v)) return null;
    var c = u * v, b = u + v, r1, r2, s1, s2, ok = false;
    for (var t = 0; t < 40 && !ok; t++) { r1 = nz(-9, 9); if (c % r1) continue; r2 = c / r1; if (r1 + r2 !== b && Math.abs(r2) <= 12) ok = true; }
    if (!ok) return null; ok = false;
    for (t = 0; t < 40 && !ok; t++) { s1 = nz(-9, 9); s2 = b - s1; if (s2 && s1 * s2 !== c && Math.abs(s2) <= 12) ok = true; }
    if (!ok) return null;
    return sr("x²의 계수가 1인 어떤 이차식을 인수분해하는데, 수아는 x의 계수를 잘못 보고 " + X("(" + px(r1) + ")(" + px(r2) + ")") + joE(px(r2), "으로") + ", 도윤이는 상수항을 잘못 보고 " + X("(" + px(s1) + ")(" + px(s2) + ")") + joE(px(s2), "으로") + " 인수분해하였다. 처음 이차식을 바르게 인수분해하는 과정을 쓰고 답을 구하세요.", [
      ["상수항을 구한 경우", "수아는 상수항을 바르게 보았으므로 (" + px(r1) + ")(" + px(r2) + ") = " + PX([1, r1 + r2, c]) + " → 상수항 " + num(c), 2],
      ["x의 계수를 구한 경우", "도윤이는 x의 계수를 바르게 보았으므로 (" + px(s1) + ")(" + px(s2) + ") = " + PX([1, b, s1 * s2]) + " → x의 계수 " + num(b), 2],
      ["바르게 인수분해한 경우", PX([1, b, c]) + " = (" + px(u) + ")(" + px(v) + ")", 2]
    ], X("(" + px(u) + ")(" + px(v) + ")"));
  }); }
  function fs_rect() { return retry(function () {
    var p = ri(2, 4), a = ri(1, 6), b = ri(1, 7); if (gcd(p, a) !== 1) return null;
    var c = mul2(p, a, 1, b), wid = lin(p, a), hei = px(b), per = lin(2 * p + 2, 2 * (a + b));
    return sr("넓이가 " + X(PX(c)) + "인 직사각형의 가로의 길이가 " + X(wid) + "일 때, 세로의 길이와 둘레의 길이를 구하는 과정을 쓰고 답을 구하세요.", [
      ["넓이를 나타내는 식을 인수분해한 경우", PX(c) + " = (" + wid + ")(" + hei + ")", 3],
      ["세로의 길이를 구한 경우", "가로가 " + wid + "이므로 세로는 " + hei, 1],
      ["둘레의 길이를 구한 경우", "2{(" + wid + ") + (" + hei + ")} = 2(" + lin(p + 1, a + b) + ") = " + per, 2]
    ], "세로 " + X(hei) + ", 둘레 " + X(per));
  }); }
  function fs_sub() { return retry(function () {
    var p = pick([2, -2, 4, -4, 3, -3]), r1 = nz(-6, 6), r2 = p - r1, r3 = nz(-6, 6), r4 = p - r3; if (!r2 || !r4 || r1 * r2 === r3 * r4 || r3 === r1 || r3 === r2) return null;
    var u = r1 * r2, v = r3 * r4, A = "(" + poly([[1, "x²"], [p, "x"]]) + ")", ex = A + "²" + (u + v ? sc(u + v).replace(/(\d+)$/, "$1" + A).replace(/ 1\(/, " (") : "") + sc(u * v);
    if (Math.abs(u * v) > 150) return null;
    var fs = [r1, r2, r3, r4].sort(function (a, b) { return a - b; }), cnt = {}; fs.forEach(function (z) { cnt[z] = (cnt[z] || 0) + 1; });
    var ans = Object.keys(cnt).map(Number).sort(function (a, b) { return a - b; }).map(function (z) { return "(" + px(z) + ")" + (cnt[z] === 2 ? "²" : ""); }).join("");
    return sr(X(ex) + joE(ex, "을") + " 인수분해하는 과정을 쓰고 답을 구하세요.", [
      ["치환하여 인수분해한 경우", poly([[1, "x²"], [p, "x"]]) + " = A로 놓으면 A²" + (u + v ? sc(u + v).replace(/(\d+)$/, "$1A").replace(/ 1A/, " A") : "") + sc(u * v) + " = (A" + sc(u) + ")(A" + sc(v) + ")", 2],
      ["A에 원래 식을 대입한 경우", "= (" + PX([1, p, u]) + ")(" + PX([1, p, v]) + ")", 1],
      ["끝까지 인수분해한 경우", "= (" + px(r1) + ")(" + px(r2) + ")(" + px(r3) + ")(" + px(r4) + ") = " + ans, 3]
    ], X(ans));
  }); }

  var factor = { id: "factor", name: "인수분해",
    mc: [[f_common, 1], [f_perfect, 1], [f_diff, 1], [f_quad, 1], [f_tf, 1], [f_isSq, 1],
      [f_quad2, 2], [f_sumCoef, 2], [f_commonF, 2], [f_sub, 2], [f_num, 2], [f_value, 2], [f_rect, 2], [f_full, 2],
      [f_k, 3], [f_group, 3], [f_root, 3], [f_wrongRead, 3], [f_coefN, 3]],
    sr: [[fs_value, 2], [fs_num, 2], [fs_k, 2], [fs_wrong, 3], [fs_rect, 3], [fs_sub, 3]] };

  /* =================================================================
     이차방정식
     ================================================================= */
  function EQ(c) { return PX(c) + " = 0"; }
  function rootsS(a, b) { a = Array.isArray(a) ? a : Q(a); b = Array.isArray(b) ? b : Q(b); if (qeq(a, b)) return "x = " + F(a) + " (중근)"; if (qv(a) > qv(b)) { var t = a; a = b; b = t; } return "x = " + F(a) + " 또는 x = " + F(b); }
  // x = (P ± F√G) / D 꼴로 정리해서 쓰기
  function pmS(P, Fc, G, Dn) {
    var f = sqf(G); Fc *= f[0]; G = f[1];
    if (Dn < 0) { P = -P; Dn = -Dn; }
    var g = gcd(gcd(Math.abs(P), Fc), Dn); P /= g; Fc /= g; Dn /= g;
    var rad = (Fc === 1 ? "" : Fc) + rt(G);
    if (Dn === 1) return "x = " + (P ? num(P) + " ± " : "±") + rad;
    return "x = " + (P ? FE(num(P) + " ± " + rad, Dn) : "±" + FE(rad, Dn));
  }
  function q_is() { return retry(function () {
    var want = pick(["이차방정식인", "이차방정식이 아닌"]), a = ri(2, 5), p = nz(-6, 6), q = nz(-9, 9), r = ri(1, 4);
    var yes = [X("x(" + px(p) + ") = " + num(q)), X("(" + px(p) + ")² = " + lin(2 * p === q ? q + 1 : q, 0)), X(a + "x² " + M + " " + r + " = " + (a - 1 === 1 ? "" : a - 1) + "x²"), X(PX([1, 0, -r]) + " = 0"), X("x² = " + lin(r, 0)), X("(" + px(p) + ")(" + lin(a, q) + ") = x")];
    var no = [X("x² + " + lin(r, 0) + " = x²" + sc(q)), X("x(" + px(p) + ") = x²" + sc(q)), X("(" + px(p) + ")² = x² + " + lin(r, 0)), X(PX([1, p, q])), X(lin(a, q) + " = 0"), X("(" + px(r) + ")(" + px(-r) + ") = x²" + sc(q))];
    var right = want === "이차방정식인" ? pick(yes) : pick(no), ws = shuffle(want === "이차방정식인" ? no : yes);
    var note = "모든 항을 좌변으로 옮겨 정리했을 때 (x에 대한 이차식) = 0 꼴이면 이차방정식이에요. " + (want === "이차방정식인" ? "나머지는 x²항이 없어지거나 등식이 아니에요." : "나머지는 정리해도 x²항이 남아요.");
    return mcStr("다음 중 x에 대한 " + want + " 것은?", right, ws, note);
  }); }
  function q_std() { return retry(function () {
    var a = ri(2, 4), b = nz(-6, 6), c = nz(-8, 8), p = nz(-5, 5), d = nz(-9, 9);
    // a x² + b x + c = x(x + p) + d → (a − 1)x² + (b − p)x + (c − d) = 0
    var A = a - 1, B = b - p, C = c - d, ex = PX([a, b, c]) + " = x(" + px(p) + ")" + sc(d);
    if (!B || !C || gcd(gcd(A, Math.abs(B)), Math.abs(C)) !== 1) return null;
    var ans = A + B + C;
    return mcNum("이차방정식 " + X(ex) + joE(String(d), "을") + " " + X("ax² + bx + c = 0") + " 꼴로 나타낼 때, a + b + c의 값은? (단, a, b, c는 서로소인 정수이고 a " + GT + " 0)", ans, [a + b + c, A + B - C, A - B + C, A + b + c - d, A + B + C + 2 * d],
      ex + " → " + PX([a, b, c]) + " " + M + " (" + PX([1, p, d]) + ") = 0 → " + EQ([A, B, C]) + " → a + b + c = " + num(ans), { ok: OK.int });
  }); }
  function q_rootSub() { return retry(function () {
    var k = nz(-5, 5), c = nz(-12, 12); if ((k * k + c) % k) return null;
    var a = -(k * k + c) / k, ex = "x² + ax" + sc(c) + " = 0"; if (!a) return null;
    return mcNum("이차방정식 " + X(ex) + "의 한 근이 " + X("x = " + num(k)) + "일 때, 상수 a의 값은?", a, [-a, (k * k - c) / k, -(k * k - c) / k, k + c, -(k + c)],
      "x = " + num(k) + jo(k, "을") + " 대입하면 " + pp(k) + "² + " + (k === 1 ? "" : pp(k)) + "a" + sc(c) + " = 0 → " + (k === 1 ? "" : k === -1 ? M : num(k)) + "a = " + num(-(k * k + c)) + " → a = " + num(a), { ok: OK.int });
  }); }
  function q_solveF() { return retry(function () {
    var r = nz(-9, 9), s = nz(-9, 9); if (r === s || r === -s) return null;
    var c = [1, -(r + s), r * s], kind = ri(0, 2), ask = ["큰 근", "작은 근", "두 근의 차"][kind], hi = Math.max(r, s), lo = Math.min(r, s);
    var ans = kind === 0 ? hi : kind === 1 ? lo : hi - lo, errs = kind === 2 ? [r + s, Math.abs(r + s), -(r + s), hi - lo + 1, Math.abs(r * s)] : [-hi, -lo, kind ? hi : lo, r + s, r * s];
    return mcNum("이차방정식 " + X(EQ(c)) + "의 " + ask + (kind === 2 ? "는? (단, (큰 근) " + M + " (작은 근)으로 구한다.)" : "은?"), ans, errs,
      EQ(c) + " → (" + px(-r) + ")(" + px(-s) + ") = 0 → " + rootsS(r, s) + " → " + ask + " " + num(ans), { ok: OK.int });
  }); }
  function q_sol() { return retry(function () {
    var a = ri(1, 4), b = nz(-7, 7), c = ri(1, 4), d = nz(-7, 7); if (gcd(a, Math.abs(b)) !== 1 || gcd(c, Math.abs(d)) !== 1) return null;
    var r1 = Q(-b, a), r2 = Q(-d, c); if (qeq(r1, r2)) return null;
    var ex = "(" + lin(a, b) + ")(" + lin(c, d) + ") = 0", right = X(rootsS(r1, r2));
    var wr = [rootsS(Q(b, a), Q(d, c)), rootsS(Q(-b, a), Q(d, c)), rootsS(Q(b, a), Q(-d, c)), rootsS(Q(-a, b), Q(-c, d)), rootsS(Q(-b), Q(-d))].map(X);
    return mcStr("이차방정식 " + X(ex) + "의 해는?", right, uniq(wr).filter(function (w) { return w !== right; }),
      lin(a, b) + " = 0 또는 " + lin(c, d) + " = 0 → " + rootsS(r1, r2));
  }); }
  function q_sqrt() { return retry(function () {
    var p = nz(-6, 6), qn = pick([2, 3, 5, 6, 7, 10, 11, 13]), k = pick([1, 1, 2, 3]), extra = k > 1 ? nz(-9, 9) : 0;
    var rhs = k * qn + extra, ex = (k === 1 ? "" : k) + "(" + px(p) + ")²" + sc(extra) + " = " + num(rhs);
    if (k === 1) ex = "(" + px(p) + ")² = " + qn;
    var right = pmS(-p, 1, qn, 1), ws = [pmS(p, 1, qn, 1), "x = " + num(-p) + " ± " + qn, "x = " + num(p) + " ± " + qn, "x = " + num(-p) + " + " + rt(qn), "x = ±" + rt(qn + p * p)];
    if (k > 1) ws.push(pmS(-p, 1, k * qn, 1));
    return mcStr("이차방정식 " + X(ex) + "의 해는?", X(right), uniq(ws).filter(function (w) { return w !== right; }).map(X),
      (k > 1 ? ex + " → " + k + "(" + px(p) + ")² = " + k * qn + " → " : "") + "(" + px(p) + ")² = " + qn + " → " + px(p) + " = ±" + rt(qn) + " → " + right);
  }); }
  function q_double() { return retry(function () {
    var m = nz(-7, 7), kind = pick([0, 1]);
    if (kind === 0) { // x² + 2m x + k = 0 → k = m², 중근 −m
      var k = m * m, ex = "x²" + sc(2 * m).replace(/(\d+)$/, "$1x") + " + k = 0";
      return mcNum("이차방정식 " + X(ex) + joE("0", "이") + " 중근 " + X("x = p") + "를 가질 때, k + p의 값은? (단, k는 상수)", k - m, [k + m, 2 * m - m, 4 * m * m - m, k, -k - m],
        "중근을 가지려면 k = (x의 계수의 절반)² = " + pp(m) + "² = " + k + " → " + PX([1, 2 * m, k]) + " = (" + px(m) + ")² = 0 → p = " + num(-m) + " → k + p = " + num(k - m), { ok: OK.int });
    }
    var k2 = 2 * Math.abs(m), c = m * m, ex2 = "x² " + M + " kx + " + c + " = 0";
    return mcNum("이차방정식 " + X(ex2) + joE("0", "이") + " 중근 " + X("x = p") + "를 가질 때, k + p의 값은? (단, k " + GT + " 0)", k2 + Math.abs(m), [k2 - Math.abs(m), Math.abs(m) + Math.abs(m), c + Math.abs(m), k2, -k2 - Math.abs(m)],
      "중근을 가지려면 " + c + " = (" + FE("k", 2) + ")², k " + GT + " 0 → k = " + k2 + " → (" + px(-Math.abs(m)) + ")² = 0 → p = " + Math.abs(m) + " → k + p = " + (k2 + Math.abs(m)), { ok: OK.nat });
  }); }
  function q_formula() { return retry(function () {
    var a = ri(1, 3), b = nz(-7, 7), c = nz(-6, 6), D = b * b - 4 * a * c; if (D <= 0 || isSq(D)) return null;
    var right = pmS(-b, 1, D, 2 * a), ws = [pmS(b, 1, D, 2 * a), pmS(-b, 1, D, a)];
    var D2 = b * b + 4 * a * c; if (D2 > 0 && !isSq(D2)) ws.push(pmS(-b, 1, D2, 2 * a));
    if (a > 1) ws.push(pmS(-b, 1, D, 2));
    ws.push(pmS(-b, 2, D, 2 * a)); ws.push(pmS(b, 1, D, a));
    return mcStr("이차방정식 " + X(EQ([a, b, c])) + "의 해는?", X(right), uniq(ws).filter(function (w) { return w !== right; }).map(X),
      "근의 공식에 a = " + a + ", b = " + num(b) + ", c = " + num(c) + jo(c, "을") + " 대입하면 x = " + FE(num(-b) + " ± " + rt(pp(b) + "² " + M + " 4 × " + a + " × " + pp(c)), "2 × " + a) + " = " + FE(num(-b) + " ± " + rt(D), 2 * a) + " → " + right);
  }); }
  function q_complete() { return retry(function () {
    var h = nz(-6, 6), c = nz(-9, 9), k = h * h - c; if (k <= 0) return null;
    var ex = EQ([1, 2 * h, c]);
    return mcNum("이차방정식 " + X(ex) + joE("0", "을") + " " + X("(x + p)² = q") + " 꼴로 나타낼 때, 상수 p, q에 대하여 p + q의 값은?", h + k, [h + h * h + c, -h + k, h * 2 + k, h - k, h + h * h],
      ex + " → x²" + sc(2 * h).replace(/(\d+)$/, "$1x") + " = " + num(-c) + " → 양변에 (x의 계수의 절반)² = " + pp(h) + "² = " + h * h + jo(h * h, "을") + " 더하면 (" + px(h) + ")² = " + k + " → p = " + num(h) + ", q = " + k + " → p + q = " + num(h + k), { ok: OK.int });
  }); }
  function q_count() { return retry(function () {
    var want = ri(0, 2), lab = ["서로 다른 두 근을 갖는", "중근을 갖는", "근을 갖지 않는"][want], co = {};
    function gen(type) { for (var t = 0; t < 80; t++) { var a = ri(1, 3), b = nz(-8, 8), c = nz(-9, 9); if (type === 1) { if (b % 2) continue; var h = b / 2; if ((h * h) % a) continue; c = h * h / a; } var D = b * b - 4 * a * c, ty = D > 0 ? 0 : D === 0 ? 1 : 2; if (ty === type) return [a, b, c]; } return null; }
    var right = gen(want); if (!right) return null; co[X(EQ(right))] = right;
    var ws = []; for (var i = 0; i < 6; i++) { var o = gen((want + 1 + i % 2) % 3); if (o && !co[X(EQ(o))]) { co[X(EQ(o))] = o; ws.push(X(EQ(o))); } }
    var dd = function (c) { var D = c[1] * c[1] - 4 * c[0] * c[2]; return "b² " + M + " 4ac = " + pp(c[1]) + "² " + M + " 4 × " + c[0] + " × " + pp(c[2]) + " = " + num(D) + (D > 0 ? " " + GT + " 0 → 서로 다른 두 근" : D === 0 ? " → 중근" : " " + LT + " 0 → 근이 없음"); };
    return mcStr("다음 이차방정식 중 " + lab + " 것은?", X(EQ(right)), ws, function (ch) {
      return ch.map(function (h, i) { return NUMS[i] + " " + dd(co[h]); }).join("<br>");
    });
  }); }
  function q_kRange() { return retry(function () {
    var b = nz(-9, 9), kind = ri(0, 2), lim = Q(b * b, 4), ex = "x²" + sc(b).replace(/(\d+)$/, "$1x").replace(/ 1x$/, " x") + " + k = 0";
    var fl = Math.floor(qv(lim)), cl = Math.ceil(qv(lim)), ans, ask, cond;
    if (kind === 0) { ans = isInt(lim) ? lim[0] - 1 : fl; ask = "가장 큰 정수 k"; cond = "서로 다른 두 근을 갖도록"; }
    else if (kind === 1) { ans = isInt(lim) ? lim[0] + 1 : cl; ask = "가장 작은 정수 k"; cond = "근을 갖지 않도록"; }
    else { ans = fl; ask = "가장 큰 정수 k"; cond = "근을 갖도록"; }
    return mcNum("이차방정식 " + X(ex) + joE("0", "이") + " " + cond + " 하는 " + ask + "의 값은?", ans, [ans + 1, ans - 1, -ans, b * b, ans + 2],
      "b² " + M + " 4ac = " + pp(b) + "² " + M + " 4k = " + b * b + " " + M + " 4k " + (kind === 0 ? GT + " 0" : kind === 1 ? LT + " 0" : "≥ 0") + " → k " + (kind === 0 ? LT : kind === 1 ? GT : "≤") + " " + F(lim) + " → " + ask + "는 " + num(ans), { ok: OK.int });
  }); }
  function q_make() { return retry(function () {
    var r = nz(-6, 6), s = nz(-6, 6), a = pick([1, 2, 3, -1, 2]); if (r === s) return null;
    var c = [a, -a * (r + s), a * r * s]; if (!c[1]) return null;
    var right = X(EQ(c)), wr = [EQ([a, a * (r + s), a * r * s]), EQ([a, -a * (r + s), -a * r * s]), EQ([a, a * (r + s), -a * r * s]), EQ([a, -(r + s), r * s]), EQ([1, -(r + s), r * s])].map(X);
    return mcStr("두 근이 " + num(r) + ", " + num(s) + "이고 x²의 계수가 " + num(a) + "인 이차방정식은?", right, uniq(wr).filter(function (w) { return w !== right; }),
      (a === 1 ? "" : a === -1 ? M : num(a)) + "(" + px(-r) + ")(" + px(-s) + ") = 0 → " + EQ(c));
  }); }
  function q_other() { return retry(function () {
    var k = nz(-6, 6), o = nz(-8, 8), c = k * o, a = -(k + o); if (k === o || !a) return null;
    var ex = "x² + ax" + sc(c) + " = 0";
    return mcNum("이차방정식 " + X(ex) + "의 한 근이 " + num(k) + "일 때, 다른 한 근은? (단, a는 상수)", o, [-o, a, -a, c, k + o],
      "x = " + num(k) + " 대입: " + pp(k) + "² + " + (k === 1 ? "" : pp(k)) + "a" + sc(c) + " = 0 → a = " + num(a) + " → " + EQ([1, a, c]) + " → (" + px(-k) + ")(" + px(-o) + ") = 0 → 다른 한 근 " + num(o), { ok: OK.int });
  }); }
  function q_val() { return retry(function () {
    var p = nz(-6, 6), q = nz(-5, 5), kind = ri(0, 2), ex, ans, errs, sol, eq = PX([1, p, q]) + " = 0";
    if (kind === 0) { var d = nz(-9, 9); ex = "a²" + sc(p).replace(/(\d+)$/, "$1a").replace(/ 1a$/, " a") + sc(d); ans = d - q; errs = [d + q, -q, d, q - d]; sol = poly([[1, "a²"], [p, "a"], [q, ""]]) + " = 0 → a²" + sc(p).replace(/(\d+)$/, "$1a").replace(/ 1a$/, " a") + " = " + num(-q) + " → " + ex + " = " + num(-q) + sc(d) + " = " + num(ans); }
    else if (kind === 1) { var m = ri(2, 3), d2 = nz(-9, 9); ex = m + "a²" + sc(m * p).replace(/(\d+)$/, "$1a") + sc(d2); ans = -m * q + d2; errs = [m * q + d2, -q + d2, -m * q - d2, d2]; sol = "a²" + sc(p).replace(/(\d+)$/, "$1a").replace(/ 1a$/, " a") + " = " + num(-q) + " → " + ex + " = " + m + "(a²" + sc(p).replace(/(\d+)$/, "$1a").replace(/ 1a$/, " a") + ")" + sc(d2) + " = " + m + " × " + pp(-q) + sc(d2) + " = " + num(ans); }
    else { q = 1; eq = PX([1, p, 1]) + " = 0"; ex = "a + " + FE(1, "a"); ans = -p; errs = [p, -p + 1, p * p - 2, -p - 1]; sol = "a ≠ 0이므로 양변을 a로 나누면 a" + sc(p) + " + " + FE(1, "a") + " = 0 → a + " + FE(1, "a") + " = " + num(-p); }
    if (p * p - 4 * q < 0) return null; // 실근이 없으면 "한 근 a"가 없어요
    return mcNum(X("x = a") + joE("a", "이") + " 이차방정식 " + X(eq) + "의 한 근일 때, " + X(ex) + "의 값은?", ans, errs, sol, { ok: OK.int });
  }); }
  function q_link() { return retry(function () {
    var r = nz(-7, 7), s = nz(-7, 7); if (r === s) return null;
    var big = Math.max(r, s), small = Math.min(r, s), useBig = pick([1, 0]), t = useBig ? big : small, c = nz(-12, 12); if (!t || (t * t + c) % t) return null;
    var a = -(t * t + c) / t; if (!a) return null;
    var e1 = EQ([1, -(r + s), r * s]), e2 = "x² + ax" + sc(c) + " = 0", other = useBig ? small : big, a2 = other ? -(other * other + c) / other : 0;
    return mcNum("이차방정식 " + X(e1) + "의 두 근 중 " + (useBig ? "큰" : "작은") + " 근이 이차방정식 " + X(e2) + "의 한 근일 때, 상수 a의 값은?", a, [a2, -a, -a2, (t * t - c) / t].filter(function (v) { return isFinite(v); }),
      e1 + " → (" + px(-r) + ")(" + px(-s) + ") = 0 → " + rootsS(r, s) + " → " + (useBig ? "큰" : "작은") + " 근 " + num(t) + " → " + pp(t) + "² + " + (t === 1 ? "" : pp(t)) + "a" + sc(c) + " = 0 → a = " + num(a), { ok: OK.int });
  }); }
  function q_misread() { return retry(function () {
    var u = nz(-7, 7), v = nz(-7, 7); if (u === v || !(u + v)) return null;
    var c = u * v, b = -(u + v), r1, r2, s1, s2, ok = false;
    for (var t = 0; t < 40 && !ok; t++) { r1 = nz(-9, 9); if (c % r1) continue; r2 = c / r1; if (r1 + r2 !== u + v && Math.abs(r2) <= 12 && r1 !== r2) ok = true; }
    if (!ok) return null; ok = false;
    for (t = 0; t < 40 && !ok; t++) { s1 = nz(-9, 9); s2 = u + v - s1; if (s2 && s1 * s2 !== c && s1 !== s2 && Math.abs(s2) <= 12) ok = true; }
    if (!ok) return null;
    var big = Math.max(u, v);
    return mcNum("x²의 계수가 1인 이차방정식을 푸는데, 서준이는 x의 계수를 잘못 보고 풀어 두 근 " + num(r1) + ", " + num(r2) + jo(r2, "을") + " 얻었고, 하은이는 상수항을 잘못 보고 풀어 두 근 " + num(s1) + ", " + num(s2) + jo(s2, "을") + " 얻었다. 처음 이차방정식의 두 근 중 큰 근은?", big, [Math.min(u, v), -big, Math.max(r1, r2), Math.max(s1, s2), -Math.min(u, v)],
      "서준: 상수항은 바름 → " + pp(r1) + " × " + pp(r2) + " = " + num(c) + ", 하은: x의 계수는 바름 → " + num(s1) + " + " + pp(s2) + " = " + num(u + v) + "이므로 x의 계수 " + num(b) + " → " + EQ([1, b, c]) + " → (" + px(-u) + ")(" + px(-v) + ") = 0 → 큰 근 " + num(big), { ok: OK.int });
  }); }
  function qw_consec() { return retry(function () {
    var kind = ri(0, 2), n = ri(4, 20), ans, q, errs, sol;
    if (kind === 0) { var N = n * (n + 1); q = "연속하는 두 자연수의 곱이 " + N + "일 때, 두 자연수의 합은?"; ans = 2 * n + 1; errs = [n, n + 1, 2 * n, 2 * n + 2]; sol = "작은 수를 x라 하면 x(x + 1) = " + N + " → x² + x " + M + " " + N + " = 0 → (x + " + (n + 1) + ")(x " + M + " " + n + ") = 0 → x = " + n + " (자연수) → " + n + " + " + (n + 1) + " = " + ans; }
    else if (kind === 1) { var e = 2 * ri(2, 10), N2 = e * (e + 2); q = "연속하는 두 짝수의 곱이 " + N2 + "일 때, 두 수 중 큰 수는?"; ans = e + 2; errs = [e, e + 4, e + 1, 2 * e + 2]; sol = "작은 수를 x라 하면 x(x + 2) = " + N2 + " → x² + 2x " + M + " " + N2 + " = 0 → (x + " + (e + 2) + ")(x " + M + " " + e + ") = 0 → x = " + e + " → 큰 수 " + (e + 2); }
    else { var k = ri(2, 9), m = n * (n - k); if (m <= 0 || n - k <= 0) return null; q = "어떤 자연수를 제곱한 수는 그 수의 " + k + "배보다 " + m + "만큼 크다고 한다. 이 자연수는?"; ans = n; errs = [n - k, k, n + 1, n - 1]; sol = "x² = " + k + "x + " + m + " → x² " + M + " " + k + "x " + M + " " + m + " = 0 → (x " + M + " " + n + ")(x + " + (n - k) + ") = 0 → x = " + n + " (자연수)"; }
    return mcNum(q, ans, errs, sol, { ok: OK.nat });
  }); }
  function qw_rect() { return retry(function () {
    var x = ri(5, 15), a = ri(1, 6), b = ri(1, 4); if (x <= b || a === b) return null;
    var S0 = (x + a) * (x - b), other = -a + b - x; // (x + a)(x − b) = S → x² + (a − b)x − ab − S = 0, 두 근 x와 −(a − b) − x
    return mcNum("정사각형의 가로의 길이를 " + a + " cm 늘이고 세로의 길이를 " + b + " cm 줄였더니 넓이가 " + S0 + " cm²인 직사각형이 되었다. 처음 정사각형의 한 변의 길이는?", x, [x + a, x - b, Math.abs(other), x + 1],
      "한 변을 x cm라 하면 (x + " + a + ")(x " + M + " " + b + ") = " + S0 + " → " + EQ([1, a - b, -a * b - S0]) + " → (x " + M + " " + x + ")(x" + sc(-other) + ") = 0 → x " + GT + " " + b + "이므로 x = " + x, { u: " cm", ok: OK.nat });
  }); }
  function qw_ball() { return retry(function () {
    var t1 = ri(1, 4), t2 = ri(t1 + 1, 8), v = 5 * (t1 + t2), H0 = 5 * t1 * t2, kind = ri(0, 2), q, ans, errs, sol;
    var head = "지면에서 초속 " + v + " m로 똑바로 위로 던진 공의 t초 후의 높이는 " + X("(" + v + "t " + M + " 5t²) m") + "이다. ";
    var solve = v + "t " + M + " 5t² = " + H0 + " → 5t² " + M + " " + v + "t + " + H0 + " = 0 → t² " + M + " " + (t1 + t2) + "t + " + t1 * t2 + " = 0 → (t " + M + " " + t1 + ")(t " + M + " " + t2 + ") = 0 → t = " + t1 + " 또는 t = " + t2;
    if (kind === 0) { q = head + "공의 높이가 처음으로 " + H0 + " m가 되는 것은 공을 던진 지 몇 초 후인가?"; ans = t1; errs = [t2, t2 - t1, t1 + t2, v / 5]; sol = solve + " → 처음은 " + t1 + "초 후"; }
    else if (kind === 1) { q = head + "공의 높이가 " + H0 + " m 이상인 시간은 몇 초 동안인가?"; ans = t2 - t1; errs = [t1, t2, t1 + t2, t2 - t1 + 1]; sol = solve + " → " + t1 + "초부터 " + t2 + "초까지 → " + (t2 - t1) + "초 동안"; }
    else { q = head + "공이 다시 지면에 떨어지는 것은 공을 던진 지 몇 초 후인가?"; ans = v / 5; errs = [v / 10, t2, t1, v / 5 + 1]; sol = v + "t " + M + " 5t² = 0 → 5t(" + (v / 5) + " " + M + " t) = 0 → t = 0 또는 t = " + v / 5 + " → " + v / 5 + "초 후"; }
    return mcNum(q, ans, errs, sol, { u: "초", ok: OK.nat });
  }); }
  function qw_poly() { return retry(function () {
    var kind = pick([0, 1]), n = ri(5, 15), ans = n, q, errs, sol;
    if (kind === 0) { var D = n * (n - 3) / 2; q = "n각형의 대각선의 개수는 " + X(FE("n(n " + M + " 3)", 2)) + "개이다. 대각선의 개수가 " + D + "개인 다각형은 몇 각형인가?"; errs = [n - 1, n + 1, n - 3, n + 3]; sol = FE("n(n " + M + " 3)", 2) + " = " + D + " → n² " + M + " 3n " + M + " " + 2 * D + " = 0 → (n " + M + " " + n + ")(n + " + (n - 3) + ") = 0 → n = " + n + " → " + n + "각형"; return mcNum(q, ans, errs, sol, { u: "각형", ok: OK.nat }); }
    var T = n * (n - 1) / 2; q = "어느 모임에서 모든 사람이 서로 한 번씩 악수를 하였더니 악수를 모두 " + T + "번 하였다. 모임에 참석한 사람은 몇 명인가?"; errs = [n - 1, n + 1, n + 2, n - 2];
    sol = "사람 수를 x라 하면 " + FE("x(x " + M + " 1)", 2) + " = " + T + " → x² " + M + " x " + M + " " + 2 * T + " = 0 → (x " + M + " " + n + ")(x + " + (n - 1) + ") = 0 → x = " + n;
    return mcNum(q, ans, errs, sol, { u: "명", ok: OK.nat });
  }); }
  function qw_path() { return retry(function () {
    var w = ri(1, 4), A = ri(6, 16), B = ri(5, 14); if (B > A || w >= B) return null;
    var S0 = (A - w) * (B - w), other = A + B - w;
    return mcNum("가로의 길이가 " + A + " m, 세로의 길이가 " + B + " m인 직사각형 모양의 땅에 폭이 일정한 길을 가로, 세로로 하나씩 내었더니 길을 뺀 땅의 넓이가 " + S0 + " m²가 되었다. 길의 폭은?", w, [other, w + 1, (A - B) || w + 2, A * B - S0 > 0 ? Math.round((A * B - S0) / (A + B)) : w + 3],
      "길의 폭을 x m라 하면 (" + A + " " + M + " x)(" + B + " " + M + " x) = " + S0 + " → " + EQ([1, -(A + B), A * B - S0]) + " → (x " + M + " " + w + ")(x " + M + " " + other + ") = 0 → 0 " + LT + " x " + LT + " " + B + "이므로 x = " + w, { u: " m", ok: OK.nat });
  }); }

  /* ---------- 이차방정식 서술형 ---------- */
  function qs_formula() { return retry(function () {
    var a = ri(1, 4), b = nz(-7, 7), c = nz(-6, 6), D = b * b - 4 * a * c; if (D <= 0 || isSq(D) || a === 1 && b % 2 === 0) return null;
    var ans = pmS(-b, 1, D, 2 * a);
    return sr("근의 공식을 이용하여 이차방정식 " + X(EQ([a, b, c])) + joE("0", "을") + " 푸는 과정을 쓰고 답을 구하세요.", [
      ["a, b, c의 값을 바르게 찾은 경우", "a = " + a + ", b = " + num(b) + ", c = " + num(c), 1],
      ["근의 공식에 대입한 경우", "x = " + FE(M + "b ± " + rt("b² " + M + " 4ac"), "2a") + " = " + FE(num(-b) + " ± " + rt(pp(b) + "² " + M + " 4 × " + a + " × " + pp(c)), "2 × " + a) + " = " + FE(num(-b) + " ± " + rt(D), 2 * a), 3],
      ["해를 바르게 정리한 경우", ans, 2]
    ], X(ans));
  }); }
  function qs_other() { return retry(function () {
    var k = nz(-6, 6), o = nz(-8, 8), c = k * o, a = -(k + o); if (k === o || !a) return null;
    return sr("이차방정식 " + X("x² + ax" + sc(c) + " = 0") + "의 한 근이 " + num(k) + "일 때, 상수 a의 값과 다른 한 근을 구하는 과정을 쓰고 답을 구하세요.", [
      ["a의 값을 구한 경우", "x = " + num(k) + jo(k, "을") + " 대입하면 " + pp(k) + "² + " + (k === 1 ? "" : pp(k)) + "a" + sc(c) + " = 0 → a = " + num(a), 3],
      ["다른 한 근을 구한 경우", EQ([1, a, c]) + " → (" + px(-k) + ")(" + px(-o) + ") = 0 → 다른 한 근 " + num(o), 3]
    ], "a = " + num(a) + ", 다른 한 근 " + num(o));
  }); }
  function qs_double() { return retry(function () {
    var a = ri(1, 3), m = nz(-6, 6), c = a * m * m, kind = pick([0, 1]);
    if (kind === 0) { // a x² + k x + c = 0 중근, k > 0
      var k = 2 * a * Math.abs(m), root = -Math.abs(m);
      return sr("이차방정식 " + X((a === 1 ? "" : a) + "x² + kx + " + c + " = 0") + joE("0", "이") + " 중근을 가질 때, 양수 k의 값과 그 중근을 구하는 과정을 쓰고 답을 구하세요.", [
        ["중근을 가질 조건을 세운 경우", "b² " + M + " 4ac = k² " + M + " 4 × " + a + " × " + c + " = 0", 2],
        ["k의 값을 구한 경우", "k² = " + 4 * a * c + ", k " + GT + " 0 → k = " + k, 2],
        ["중근을 구한 경우", EQ([a, k, c]) + " → " + (a === 1 ? "" : a) + "(" + px(Math.abs(m)) + ")² = 0 → x = " + num(root), 2]
      ], "k = " + k + ", x = " + num(root));
    }
    var k2 = m * m - 1, ex = "x²" + sc(2 * m).replace(/(\d+)$/, "$1x").replace(/ 1x$/, " x") + " + k + 1 = 0";
    return sr("이차방정식 " + X(ex) + joE("0", "이") + " 중근을 가질 때, 상수 k의 값과 그 중근을 구하는 과정을 쓰고 답을 구하세요.", [
      ["중근을 가질 조건을 세운 경우", "(x의 계수의 절반)² = (상수항) → " + pp(m) + "² = k + 1", 2],
      ["k의 값을 구한 경우", "k = " + m * m + " " + M + " 1 = " + num(k2), 2],
      ["중근을 구한 경우", "(" + px(m) + ")² = 0 → x = " + num(-m), 2]
    ], "k = " + num(k2) + ", x = " + num(-m));
  }); }
  function qs_misread() { return retry(function () {
    var u = nz(-7, 7), v = nz(-7, 7); if (u === v || !(u + v)) return null;
    var c = u * v, b = -(u + v), r1, r2, s1, s2, ok = false;
    for (var t = 0; t < 40 && !ok; t++) { r1 = nz(-9, 9); if (c % r1) continue; r2 = c / r1; if (r1 + r2 !== u + v && Math.abs(r2) <= 12 && r1 !== r2) ok = true; }
    if (!ok) return null; ok = false;
    for (t = 0; t < 40 && !ok; t++) { s1 = nz(-9, 9); s2 = u + v - s1; if (s2 && s1 * s2 !== c && s1 !== s2 && Math.abs(s2) <= 12) ok = true; }
    if (!ok) return null;
    return sr("x²의 계수가 1인 이차방정식을 푸는데, 지호는 x의 계수를 잘못 보고 풀어 두 근 " + num(r1) + ", " + num(r2) + jo(r2, "을") + " 얻었고, 서연이는 상수항을 잘못 보고 풀어 두 근 " + num(s1) + ", " + num(s2) + jo(s2, "을") + " 얻었다. 처음 이차방정식의 해를 구하는 과정을 쓰고 답을 구하세요.", [
      ["상수항을 구한 경우", "지호: (" + px(-r1) + ")(" + px(-r2) + ") = 0 → " + EQ([1, -(r1 + r2), c]) + " → 상수항 " + num(c), 2],
      ["x의 계수를 구한 경우", "서연: (" + px(-s1) + ")(" + px(-s2) + ") = 0 → " + EQ([1, b, s1 * s2]) + " → x의 계수 " + num(b), 2],
      ["처음 이차방정식의 해를 구한 경우", EQ([1, b, c]) + " → (" + px(-u) + ")(" + px(-v) + ") = 0 → " + rootsS(u, v), 2]
    ], rootsS(u, v));
  }); }
  function qs_path() { return retry(function () {
    var w = ri(1, 4), A = ri(8, 20), B = ri(6, 16); if (B > A || w >= B) return null;
    var S0 = (A - w) * (B - w), other = A + B - w;
    return sr("가로의 길이가 " + A + " m, 세로의 길이가 " + B + " m인 직사각형 모양의 땅에 폭이 일정한 길을 가로, 세로로 하나씩 내었더니 길을 뺀 땅의 넓이가 " + S0 + " m²가 되었다. 길의 폭을 구하는 과정을 쓰고 답을 구하세요.", [
      ["이차방정식을 세운 경우", "길의 폭을 x m라 하면 길을 옮겨 붙인 남은 땅은 가로 (" + A + " " + M + " x) m, 세로 (" + B + " " + M + " x) m → (" + A + " " + M + " x)(" + B + " " + M + " x) = " + S0, 3],
      ["이차방정식을 푼 경우", EQ([1, -(A + B), A * B - S0]) + " → (x " + M + " " + w + ")(x " + M + " " + other + ") = 0 → x = " + w + " 또는 x = " + other, 2],
      ["조건에 맞는 답을 고른 경우", "0 " + LT + " x " + LT + " " + B + "이므로 x = " + w, 1]
    ], w + " m");
  }); }
  function qs_ball() { return retry(function () {
    var t1 = ri(1, 4), t2 = ri(t1 + 1, 8), v = 5 * (t1 + t2), H0 = 5 * t1 * t2;
    return sr("지면에서 초속 " + v + " m로 똑바로 위로 던진 공의 t초 후의 높이는 " + X("(" + v + "t " + M + " 5t²) m") + "이다. 공의 높이가 " + H0 + " m가 되는 것은 공을 던진 지 몇 초 후인지 모두 구하는 과정을 쓰고 답을 구하세요.", [
      ["이차방정식을 세운 경우", v + "t " + M + " 5t² = " + H0, 2],
      ["이차방정식을 푼 경우", "5t² " + M + " " + v + "t + " + H0 + " = 0 → t² " + M + " " + (t1 + t2) + "t + " + t1 * t2 + " = 0 → (t " + M + " " + t1 + ")(t " + M + " " + t2 + ") = 0", 3],
      ["답을 구한 경우", "t = " + t1 + " 또는 t = " + t2 + " → " + t1 + "초 후, " + t2 + "초 후", 1]
    ], t1 + "초 후, " + t2 + "초 후");
  }); }

  var quad = { id: "quad", name: "이차방정식",
    mc: [[q_is, 1], [q_std, 1], [q_rootSub, 1], [q_solveF, 1], [q_sol, 1], [q_sqrt, 1],
      [q_double, 2], [q_formula, 2], [q_complete, 2], [q_count, 2], [q_kRange, 2], [q_make, 2], [q_other, 2], [q_val, 2], [qw_consec, 2], [qw_rect, 2], [qw_ball, 2],
      [q_link, 3], [q_misread, 3], [qw_poly, 3], [qw_path, 3]],
    sr: [[qs_formula, 2], [qs_other, 2], [qs_double, 2], [qs_misread, 3], [qs_path, 3], [qs_ball, 3]] };

  /* =================================================================
     이차함수의 그래프
     ================================================================= */
  function cA(a) { a = Array.isArray(a) ? a : Q(a); return qeq(a, Q(1)) ? "" : qeq(a, Q(-1)) ? M : F(a); }
  function VF(a, p, q) { return "y = " + cA(a) + (p ? "(" + px(-p) + ")²" : "x²") + (q ? sc(q) : ""); }
  function VR(a, p, q) { return VF(a, p, q).slice(4); }
  function GF(c) { return "y = " + PX(c); }
  function vt(p, q) { return "(" + num(p) + ", " + num(q) + ")"; }
  function guide(svg, x, y, r) {
    var c = 60, u = 50 / r, X_ = c + x * u, Y_ = c - y * u;
    return svg.replace("</svg>", '<line x1="' + X_ + '" y1="' + Y_ + '" x2="' + X_ + '" y2="' + c + '" stroke="#888" stroke-width="0.6" stroke-dasharray="2 2"/><line x1="' + X_ + '" y1="' + Y_ + '" x2="' + c + '" y2="' + Y_ + '" stroke="#888" stroke-width="0.6" stroke-dasharray="2 2"/></svg>');
  }
  function parabSvg(f, r, o) { // 좌표평면(plane과 같은 좌표)에 포물선 y = f(x)
    o = o || {};
    var svg = plane([], { r: r, pts: o.pts, marks: o.marks }), c = 60, u = 50 / r, lim = r + 0.6, d = "", on = false;
    for (var i = 0; i <= 200; i++) { var x = -lim + 2 * lim * i / 200, y = f(x); if (Math.abs(y) > lim) { on = false; continue; } d += (on ? " L" : " M") + (c + x * u).toFixed(2) + " " + (c - y * u).toFixed(2); on = true; }
    return svg.replace("</svg>", '<path class="pb" d="' + d.trim() + '" fill="none" stroke="#1f3a5f" stroke-width="1.6"/></svg>');
  }
  var AQ = [Q(1), Q(-1), Q(2), Q(-2), Q(3), Q(-3), Q(1, 2), Q(-1, 2)];
  function g_is() { return retry(function () {
    var want = pick(["이차함수인", "이차함수가 아닌"]), a = ri(2, 5), p = nz(-6, 6), k = ri(1, 9);
    var yes = ["y = " + a + "x² " + M + " (" + px(1) + ")²", "y = (" + px(-1) + ")(" + px(p) + ")", "y = " + k + " " + M + " x²", "y = x(" + px(p) + ") " + M + " " + k, "y = " + FE("x²", a) + sc(p).replace(/(\d+)$/, "$1x").replace(/ 1x$/, " x")];
    var no = ["y = x(" + px(p) + ") " + M + " x²", "y = (" + px(k) + ")² " + M + " x²", "y = " + FE(a, "x²"), "y = x³ " + M + " x(x² " + M + " " + k + ")", "y = " + lin(a, p)];
    var right = want === "이차함수인" ? pick(yes) : pick(no), ws = shuffle(want === "이차함수인" ? no : yes);
    return mcStr("다음 중 y가 x에 대한 " + want + " 것은?", X(right), ws.map(X), "식을 정리하여 y = ax² + bx + c (a ≠ 0) 꼴이면 이차함수예요. " + (want === "이차함수인" ? "나머지는 정리하면 x²항이 없어지거나 분모에 x가 있어요." : "나머지는 정리해도 x²항이 남는 이차함수예요."));
  }); }
  function g_val() { return retry(function () {
    var a = nz(-3, 3), b = nz(-5, 5), c = nz(-6, 6), p = nz(-3, 3), q = nz(-3, 3); if (p === q) return null;
    var f = function (x) { return a * x * x + b * x + c; }, fe = function (x) { return a * (x < 0 ? -x * x : x * x) + b * x + c; };
    var ans = f(p) + f(q), ex = "f(x) = " + PX([a, b, c]);
    return mcNum("이차함수 " + X(ex) + "에 대하여 " + X("f(" + num(p) + ") + f(" + num(q) + ")") + "의 값은?", ans, [fe(p) + fe(q), f(p) - f(q), f(-p) + f(-q), f(p) + f(q) - 2 * c, ans + 2 * c],
      "f(" + num(p) + ") = " + pp(a) + " × " + pp(p) + "² + " + pp(b) + " × " + pp(p) + sc(c) + " = " + num(f(p)) + ", f(" + num(q) + ") = " + num(f(q)) + " → " + num(f(p)) + " + " + pp(f(q)) + " = " + num(ans), { ok: OK.int });
  }); }
  function g_vertex() { return retry(function () {
    var a = pick(AQ), p = nz(-6, 6), q = nz(-9, 9); if (Math.abs(p) === Math.abs(q)) return null;
    var right = X(vt(p, q)), ws = [vt(-p, q), vt(p, -q), vt(-p, -q), vt(q, p), vt(-q, p)].map(X);
    return mcStr("이차함수 " + X(VF(a, p, q)) + "의 그래프의 꼭짓점의 좌표는?", right, ws, VF(a, p, q) + " → y = a(x " + M + " p)² + q 꼴에서 p = " + num(p) + ", q = " + num(q) + " → 꼭짓점 " + vt(p, q));
  }); }
  function g_axis() { return retry(function () {
    var a = pick(AQ), p = nz(-6, 6), q = nz(-9, 9); if (Math.abs(p) === Math.abs(q)) return null;
    var right = X("x = " + num(p)), ws = ["x = " + num(-p), "y = " + num(q), "x = " + num(q), "y = " + num(p), "x = " + num(-q)].map(X);
    return mcStr("이차함수 " + X(VF(a, p, q)) + "의 그래프의 축의 방정식은?", right, uniq(ws).filter(function (w) { return w !== right; }), "꼭짓점 " + vt(p, q) + "을 지나고 y축에 평행한 직선 → x = " + num(p));
  }); }
  function g_tf() { return retry(function () {
    var mode = MODE(), a = pick([Q(2), Q(-2), Q(3), Q(-3), Q(1, 2), Q(-1, 2), Q(4), Q(-4)]), up = a[0] > 0, Tr = [], Fa = [], ex = "y = " + cA(a) + "x²";
    function it(g, t, f, w) { Tr.push({ t: t, w: w, g: g }); Fa.push({ t: f, w: "바르게 고치면 " + t.replace(/<[^>]+>/g, "") + " → " + w, g: g }); }
    var b = qm(a, Q(3, 2)), sm = qm(a, Q(1, 2));
    it(0, "꼭짓점의 좌표는 (0, 0)이다.", "꼭짓점의 좌표는 (0, " + F(a) + ")이다.", "y = ax²의 꼭짓점은 원점");
    it(1, (up ? "아래로" : "위로") + " 볼록한 포물선이다.", (up ? "위로" : "아래로") + " 볼록한 포물선이다.", "x²의 계수가 " + (up ? "양수" : "음수"));
    it(2, "축의 방정식은 x = 0이다.", "축의 방정식은 y = 0이다.", "축은 y축 (x = 0)");
    it(3, X("y = " + cA(Q(-a[0], a[1])) + "x²") + "의 그래프와 x축에 대하여 대칭이다.", X("y = " + cA(Q(-a[0], a[1])) + "x²") + "의 그래프와 y축에 대하여 대칭이다.", "x²의 계수의 부호만 다르면 x축에 대하여 대칭");
    it(4, "x " + GT + " 0일 때, x의 값이 증가하면 y의 값은 " + (up ? "증가" : "감소") + "한다.", "x " + GT + " 0일 때, x의 값이 증가하면 y의 값은 " + (up ? "감소" : "증가") + "한다.", (up ? "아래로" : "위로") + " 볼록이므로 축의 오른쪽에서 " + (up ? "증가" : "감소"));
    it(5, "점 " + X("(2, " + F(qm(a, Q(4))) + ")") + "을 지난다.", "점 " + X("(2, " + F(qm(a, Q(2))) + ")") + "을 지난다.", "x = 2를 대입하면 y = " + F(a) + " × 4 = " + F(qm(a, Q(4))));
    it(6, X("y = " + cA(sm) + "x²") + "의 그래프보다 폭이 좁다.", X("y = " + cA(b) + "x²") + "의 그래프보다 폭이 좁다.", "x²의 계수의 절댓값이 클수록 폭이 좁아요");
    return mcTF("이차함수 " + X(ex) + "의 그래프에 대한 설명으로 " + askTF(mode), mode, Tr, Fa, "", { wide: true });
  }); }
  function g_overlap() { return retry(function () {
    var a = pick([2, 3, -2, -3, 4, -4]), p = nz(-5, 5), q = nz(-6, 6);
    var right = pick([X(VF(Q(a), p, q)), X(GF([a, -2 * a * p, a * p * p + q]))]);
    var ws = [VF(Q(-a), p, q), VF(Q(1, a), p, q), VF(Q(2 * a), p, q), GF([-a, 2 * a * p, q]), VF(Q(a + 1), p, q), "y = " + lin(a, 0)].map(X);
    return mcStr("다음 중 이차함수 " + X("y = " + cA(Q(a)) + "x²") + "의 그래프를 평행이동하여 완전히 포갤 수 있는 그래프의 식은?", right, uniq(ws), "평행이동하면 x²의 계수(그래프의 모양과 폭)는 변하지 않아요 → x²의 계수가 " + num(a) + "인 것을 찾아요.");
  }); }
  function g_width() { return retry(function () {
    var want = pick(["좁은", "넓은"]), pool = shuffle([Q(1), Q(-2), Q(3), Q(1, 2), Q(-1, 3), Q(-4), Q(5, 2), Q(-3, 2), Q(2, 3), Q(5)]).slice(0, 5);
    var abs = function (q) { return Math.abs(qv(q)); }, best = pool.slice().sort(function (x, y) { return want === "좁은" ? abs(y) - abs(x) : abs(x) - abs(y); })[0];
    if (pool.filter(function (z) { return abs(z) === abs(best); }).length > 1) return null;
    var show = function (z) { var p = nz(-3, 3) * pick([0, 1]), q = nz(-4, 4) * pick([0, 1]); return X(VF(z, p, q)); }, txt = {};
    pool.forEach(function (z) { txt[F(z)] = show(z); });
    return mcStr("다음 이차함수의 그래프 중 폭이 가장 " + want + " 것은?", txt[F(best)], pool.filter(function (z) { return z !== best; }).map(function (z) { return txt[F(z)]; }),
      "x²의 계수의 절댓값이 " + (want === "좁은" ? "클수록 폭이 좁아요" : "작을수록 폭이 넓어요") + " → 절댓값이 가장 " + (want === "좁은" ? "큰" : "작은") + " " + F(best) + " (평행이동은 폭에 영향을 주지 않아요)");
  }); }
  function g_shift() { return retry(function () {
    var a = pick([1, 2, -1, -2, 3, -3]), p = nz(-4, 4), s = nz(-4, 4), t = nz(-9, 9); if (s === p) return null;
    var k = t - a * (s - p) * (s - p);
    return mcNum("이차함수 " + X("y = " + cA(Q(a)) + "x²") + "의 그래프를 x축의 방향으로 " + num(p) + "만큼, y축의 방향으로 k만큼 평행이동한 그래프가 점 " + X(vt(s, t)) + "을 지날 때, k의 값은?", k, [t - a * (s + p) * (s + p), t + a * (s - p) * (s - p), t - a * (s - p), -k, t - a * s * s],
      "평행이동한 식: " + VF(Q(a), p, 0).replace(/$/, " + k") + " → " + num(t) + " = " + (a === 1 ? "" : a === -1 ? M : num(a)) + "(" + num(s) + " " + M + " " + pp(p) + ")² + k = " + num(a * (s - p) * (s - p)) + " + k → k = " + num(k), { ok: OK.int });
  }); }
  function g_std() { return retry(function () {
    var a = pick([1, 2, 3, -1, -2, -3]), p = nz(-5, 5), q = nz(-9, 9), c = [a, -2 * a * p, a * p * p + q];
    var right = X(vt(p, q)), ws = [vt(-p, q), vt(p, c[2]), vt(p, -q), vt(-p, -q), vt(p, q + a * p * p)].map(X);
    return mcStr("이차함수 " + X(GF(c)) + "의 그래프의 꼭짓점의 좌표는?", right, uniq(ws).filter(function (w) { return w !== right; }),
      GF(c) + " = " + (a === 1 ? "" : a === -1 ? M : num(a)) + "(x² " + (p > 0 ? M : "+") + " " + Math.abs(2 * p) + "x + " + p * p + " " + M + " " + p * p + ")" + sc(c[2]) + " = " + VR(Q(a), p, q) + " → 꼭짓점 " + vt(p, q));
  }); }
  function g_pass() { return retry(function () {
    var a = nz(-3, 3), c = nz(-8, 8), p = nz(-3, 3), k = nz(-6, 6), t = a * p * p + k * p + c;
    return mcNum("이차함수 " + X("y = " + poly([[a, "x²"]]) + " + kx" + sc(c)) + "의 그래프가 점 " + X(vt(p, t)) + "을 지날 때, 상수 k의 값은?", k, [-k, (t + a * p * p - c) / p, (t - a * p * p + c) / p, (t - c) / p, k + p],
      "x = " + num(p) + ", y = " + num(t) + jo(t, "을") + " 대입하면 " + num(t) + " = " + (a === 1 ? "" : pp(a) + " × ") + pp(p) + "² + " + (p === 1 ? "" : pp(p)) + "k" + sc(c) + " → " + (p === 1 ? "" : p === -1 ? M : num(p)) + "k = " + num(k * p) + " → k = " + num(k), { ok: OK.int });
  }); }
  function g_vertexPt() { return retry(function () {
    var a = pick(AQ), p = nz(-4, 4), q = nz(-8, 8), d = pick([1, -1, 2, -2]), r = p + d, s = qa(Q(q), qm(a, Q(d * d))); if (!isInt(s) || !r) return null;
    var yi = qa(qm(a, Q(p * p)), Q(q)), kind = pick([0, 1]);
    if (kind === 0) return mcNum("꼭짓점의 좌표가 " + X(vt(p, q)) + "이고 점 " + X(vt(r, s[0])) + "을 지나는 포물선을 그래프로 하는 이차함수의 식이 " + X("y = a(x " + M + " p)² + q") + "일 때, 상수 a의 값은?", a, [Q(-a[0], a[1]), qd(qs(s, Q(q)), Q(d)), qd(qa(s, Q(q)), Q(d * d)), qd(qs(s, Q(q)), Q(r * r))],
      "y = a(" + px(-p) + ")²" + sc(q) + "에 x = " + num(r) + ", y = " + num(s[0]) + jo(s[0], "을") + " 대입 → " + num(s[0]) + " = a × " + pp(d) + "²" + sc(q) + " → a = " + F(a));
    if (!isInt(yi)) return null;
    return mcNum("꼭짓점의 좌표가 " + X(vt(p, q)) + "이고 점 " + X(vt(r, s[0])) + "을 지나는 포물선이 y축과 만나는 점의 y좌표는?", yi, [qs(Q(q), qm(a, Q(p * p))), Q(q), qa(qm(a, Q(-p * p)), Q(-q)), qa(qm(a, Q(p)), Q(q))],
      "y = a(" + px(-p) + ")²" + sc(q) + "에 점 " + vt(r, s[0]) + " 대입 → a = " + F(a) + " → x = 0을 대입하면 y = " + F(a) + " × " + pp(-p) + "²" + sc(q) + " = " + F(yi), { ok: OK.int });
  }); }
  function g_inter() { return retry(function () {
    var a = pick([1, -1, 2, -2]), r = nz(-6, 5), s = ri(r + 1, 7); if (!s) return null;
    var c = [a, -a * (r + s), a * r * s], kind = pick([0, 1]);
    if (kind === 0) return mcNum("이차함수 " + X(GF(c)) + "의 그래프가 x축과 만나는 두 점을 A, B라 할 때, " + X("AB") + "의 길이는?", s - r, [r + s, Math.abs(r + s) + 1, Math.abs(r) + Math.abs(s) === s - r ? s - r + 2 : Math.abs(r) + Math.abs(s), s - r + 1, Math.abs(a * r * s)],
      "y = 0을 대입하면 " + PX(c) + " = 0 → " + (a === 1 ? "" : a === -1 ? M : num(a)) + (r === 0 ? "x(" + px(-s) + ")" : s === 0 ? "x(" + px(-r) + ")" : "(" + px(-r) + ")(" + px(-s) + ")") + " = 0 → x = " + num(r) + " 또는 x = " + num(s) + " → AB = " + num(s) + " " + M + " " + pp(r) + " = " + (s - r), { ok: OK.nat });
    return mcNum("이차함수 " + X(GF(c)) + "의 그래프가 x축과 만나는 두 점의 x좌표를 p, q라 할 때, p + q의 값은?", r + s, [-(r + s), r * s, -r * s, s - r],
      PX(c) + " = 0 → (" + px(-r) + ")(" + px(-s) + ") = 0 → x = " + num(r) + ", " + num(s) + " → p + q = " + num(r + s), { ok: OK.int });
  }); }
  // 그림의 글자(O, 눈금 숫자)끼리 또는 점선과 겹치면 다른 수로 다시 만들어요 (plane과 같은 좌표·글자 크기로 어림)
  function figClash(p, q, cv, r, f) {
    var c = 60, u = 50 / r, X_ = function (x) { return c + x * u; }, Y_ = function (y) { return c - y * u; }, wd = function (v) { return (String(Math.abs(v)).length + (v < 0 ? 1 : 0)) * 5; };
    if (Math.abs(p) * u < 12 || Math.abs(cv - q) * u < 10 || Math.abs(q) * u < 8 || Math.abs(cv) * u < 8) return true; // 너무 붙어 있으면 읽기 어려워요
    var bx = [[c - 9.5, c + 3, c - 2.5, c + 10.5]], xp = X_(p), yq = Y_(q);
    var xl = q > 0 ? [c + 3.5, c + 11.5] : [c - 11, c - 3]; bx.push([xp - wd(p) / 2 - .5, xl[0], xp + wd(p) / 2 + .5, xl[1]]);
    [[q, p > 0 ? "left" : "right"], [cv, p > 0 ? "right" : "left"]].forEach(function (m) { var y = Y_(m[0]); bx.push(m[1] === "left" ? [c - 4.5 - wd(m[0]), y - 4, c - 3.5, y + 3.5] : [c + 3.5, y - 4, c + 4.5 + wd(m[0]), y + 3.5]); });
    var ov = function (A, B) { return A[0] < B[2] && B[0] < A[2] && A[1] < B[3] && B[1] < A[3]; };
    for (var i = 0; i < bx.length; i++) for (var j = i + 1; j < bx.length; j++) if (ov(bx[i], bx[j])) return true;
    var gl = [[xp - .6, Math.min(yq, c), xp + .6, Math.max(yq, c)], [Math.min(xp, c), yq - .6, Math.max(xp, c), yq + .6]]; // 점선
    for (i = 0; i < bx.length; i++) if (i !== 1 && (ov(bx[i], gl[0]) || ov(bx[i], gl[1]))) return true;
    bx.push([110, c + 2, 118, c + 12], [c + 3, 2, c + 11, 13]); // 축 이름 x, y
    for (var k = 0; k <= 400; k++) { var px_ = 4 + 112 * k / 400, py = Y_(f((px_ - c) / u)); for (i = 0; i < bx.length; i++) if (px_ > bx[i][0] && px_ < bx[i][2] && py > bx[i][1] - 2 && py < bx[i][3] + 2) return true; }
    return false;
  }
  function g_figure() { return retry(function () {
    var a = pick(AQ.slice(0, 4).concat([Q(1, 2), Q(-1, 2)])), p = nz(-3, 3), q = nz(-4, 4), c = qa(qm(a, Q(p * p)), Q(q)); if (!isInt(c) || !c[0] || c[0] === q) return null;
    var cv = c[0], r = Math.max(Math.abs(p), Math.abs(q), Math.abs(cv)) + 1; if (r > 7) return null;
    var f = function (x) { return qv(a) * (x - p) * (x - p) + q; };
    if (figClash(p, q, cv, r, f)) return null;
    var svg = guide(parabSvg(f, r, { pts: [[p, q, ""], [0, cv, ""]], marks: [["x", p, q > 0 ? "down" : "up"], ["y", q, p > 0 ? "left" : "right"], ["y", cv, p > 0 ? "right" : "left"]] }), p, q, r);
    var right = X(VF(a, p, q)), aw = qd(Q(cv - q), Q(p)), ws = [VF(a, -p, q), VF(Q(-a[0], a[1]), p, q), VF(a, p, -q), isInt(aw) && !qeq(aw, a) ? VF(aw, p, q) : VF(qm(a, Q(2)), p, q), VF(a, q, p)].map(X);
    return mcStr("이차함수의 그래프가 다음 그림과 같을 때, 이 이차함수의 식은?" + '<span class="plq">' + svg + "</span>", right, uniq(ws).filter(function (w) { return w !== right; }),
      "꼭짓점 " + vt(p, q) + "이므로 y = a(" + px(-p) + ")²" + sc(q) + " → 점 (0, " + num(cv) + ")을 지나므로 " + num(cv) + " = a × " + pp(-p) + "²" + sc(q) + " → a = " + F(a) + " → " + VF(a, p, q));
  }); }
  function g_sym() { return retry(function () {
    var a = pick(AQ), p = nz(-5, 5), q = nz(-6, 6), ax = pick(["x축", "y축"]), na = Q(-a[0], a[1]);
    var right = ax === "x축" ? VF(na, p, -q) : VF(a, -p, q), ws = [VF(na, p, q), VF(a, p, -q), VF(na, -p, -q), VF(a, -p, -q), VF(na, -p, q), VF(a, -p, q), VF(na, p, -q)].map(X);
    return mcStr("이차함수 " + X(VF(a, p, q)) + "의 그래프를 " + ax + "에 대하여 대칭이동한 그래프의 식은?", X(right), uniq(ws).filter(function (w) { return w !== X(right); }),
      ax === "x축" ? "x축에 대하여 대칭이동하면 y 대신 " + M + "y → " + M + "y = " + cA(a) + "(" + px(-p) + ")²" + sc(q) + " → " + right : "y축에 대하여 대칭이동하면 x 대신 " + M + "x → y = " + cA(a) + "(" + M + "x" + sc(-p) + ")²" + sc(q) + " → " + right);
  }); }
  function g_inc() { return retry(function () {
    var a = pick(AQ), p = nz(-6, 6), q = nz(-6, 6), up = a[0] > 0, form = pick([0, 1]);
    if (form && !isInt(a)) return null;
    var ex = form ? GF([a[0], -2 * a[0] * p, a[0] * p * p + q]) : VF(a, p, q);
    var right = X("x " + (up ? GT : LT) + " " + num(p)), ws = ["x " + (up ? LT : GT) + " " + num(p), "x " + GT + " " + num(-p), "x " + LT + " " + num(-p), "x " + GT + " " + num(q), "x " + LT + " " + num(q)].map(X);
    return mcStr("이차함수 " + X(ex) + "의 그래프에서 x의 값이 증가할 때 y의 값도 증가하는 x의 값의 범위는?", right, uniq(ws).filter(function (w) { return w !== right; }),
      (form ? ex + " = " + VR(a, p, q) + " → " : "") + "축 x = " + num(p) + ", " + (up ? "아래로" : "위로") + " 볼록 → 축의 " + (up ? "오른쪽" : "왼쪽") + "에서 증가 → x " + (up ? GT : LT) + " " + num(p));
  }); }
  var QN = ["제1사분면", "제2사분면", "제3사분면", "제4사분면", "모든 사분면을 지난다."];
  function g_quadrant() { return retry(function () {
    var a = pick([1, -1, 2, -2, Q(1, 2), Q(-1, 2)]); a = Array.isArray(a) ? a : Q(a);
    var p = nz(-5, 5), q = nz(-8, 8), av = qv(a), hit = [0, 0, 0, 0];
    for (var i = -400; i <= 400; i++) { var x = i / 8; if (!x) continue; var y = av * (x - p) * (x - p) + q; if (Math.abs(y) < 1e-9) continue; hit[x > 0 ? (y > 0 ? 0 : 3) : (y > 0 ? 1 : 2)] = 1; }
    var miss = [0, 1, 2, 3].filter(function (k) { return !hit[k]; }); if (miss.length > 1) return null;
    var c = qa(qm(a, Q(p * p)), Q(q)); if (!c[0]) return null;
    var form = pick([0, 1]) && isInt(a), ex = form ? GF([a[0], -2 * a[0] * p, c[0]]) : VF(a, p, q), ai = miss.length ? miss[0] : 4;
    return mcList("이차함수 " + X(ex) + "의 그래프가 지나지 않는 사분면은?", QN, ai,
      (form ? ex + " = " + VR(a, p, q) + " → " : "") + "꼭짓점 " + vt(p, q) + ", " + (av > 0 ? "아래로" : "위로") + " 볼록, y축과 만나는 점 (0, " + F(c) + ") → " + (ai === 4 ? "모든 사분면을 지나요" : QN[ai] + "을 지나지 않아요"));
  }); }
  function g_signs() { return retry(function () {
    var mode = MODE(), a = pick([1, -1, 2, -2, 0.5, -0.5]), p = pick([-3, -2, -1, 1, 2, 3]), q = pick([-3, -2, -1, 1, 2, 3]), b = -2 * a * p, c = a * p * p + q;
    if (Math.abs(c) < 0.5 || Math.abs(c) > 4.5) return null;
    var f = function (x) { return a * x * x + b * x + c; }, svg = parabSvg(f, 5, {}), sg = function (v) { return v > 0 ? GT + " 0" : LT + " 0"; }, bad = function (v) { return v > 0 ? LT + " 0" : GT + " 0"; };
    var E = [["a", a, (a > 0 ? "아래로" : "위로") + " 볼록이므로"], ["b", b, "축이 y축의 " + (p > 0 ? "오른쪽" : "왼쪽") + "에 있으므로 a와 b의 부호가 " + (p > 0 ? "달라요" : "같아요") + " →"], ["c", c, "y축과 만나는 점이 x축보다 " + (c > 0 ? "위쪽" : "아래쪽") + "이므로"],
      ["ab", a * b, "a, b의 부호로"], ["ac", a * c, "a, c의 부호로"], ["bc", b * c, "b, c의 부호로"], ["abc", a * b * c, "a, b, c의 부호로"], ["b² " + M + " 4ac", b * b - 4 * a * c, "x축과 " + (b * b - 4 * a * c > 0 ? "두 점에서 만나므로" : "만나지 않으므로")]];
    var Tr = [], Fa = [];
    E.forEach(function (e, g) { Tr.push({ t: X(e[0] + " " + sg(e[1])), w: e[2] + " " + e[0] + " " + sg(e[1]), g: g }); Fa.push({ t: X(e[0] + " " + bad(e[1])), w: e[2] + " " + e[0] + " " + sg(e[1]), g: g }); });
    return mcTF("이차함수 " + X("y = ax² + bx + c") + "의 그래프가 다음 그림과 같을 때, 다음 중 " + askTF(mode) + " (단, a, b, c는 상수)" + '<span class="plq">' + svg + "</span>", mode, Tr, Fa, "");
  }); }
  function g_area() { return retry(function () {
    var a = pick([1, -1, 2, -2]), h = ri(1, 4), p = nz(-4, 4), r = p - h, s = p + h, q = -a * h * h, c = [a, -2 * a * p, a * p * p + q];
    var base = s - r, area = base * Math.abs(q) / 2; if (!isInt(Q(base * Math.abs(q), 2))) return null;
    return mcNum("이차함수 " + X(GF(c)) + "의 그래프가 x축과 만나는 두 점을 A, B, 꼭짓점을 C라 할 때, 삼각형 ABC의 넓이는?", area, [base * Math.abs(q), base * Math.abs(c[2]) / 2, h * Math.abs(q) / 2, base * Math.abs(a) / 2 * h, area + base],
      PX(c) + " = 0 → x = " + num(r) + ", " + num(s) + " → AB = " + base + ", " + GF(c) + " = " + VR(Q(a), p, q) + " → C" + vt(p, q) + " → 넓이 " + FE(1, 2) + " × " + base + " × " + Math.abs(q) + " = " + area, { ok: OK.nat });
  }); }
  function g_moveFind() { return retry(function () {
    var a = pick([1, 2, -1, -2, 3]), p1 = nz(-4, 4), q1 = nz(-6, 6), m = nz(-4, 4), n = nz(-6, 6), p2 = p1 + m, q2 = q1 + n;
    var c1 = [a, -2 * a * p1, a * p1 * p1 + q1], c2 = [a, -2 * a * p2, a * p2 * p2 + q2]; if (!c2[1] || !c1[1]) return null;
    return mcNum("이차함수 " + X(GF(c1)) + "의 그래프를 x축의 방향으로 m만큼, y축의 방향으로 n만큼 평행이동하였더니 이차함수 " + X(GF(c2)) + "의 그래프와 일치하였다. m + n의 값은?", m + n, [-m - n, m - n, n - m, p2 + q2, (c2[2] - c1[2]) + m],
      GF(c1) + " = " + VR(Q(a), p1, q1) + " → 꼭짓점 " + vt(p1, q1) + ", " + GF(c2) + " = " + VR(Q(a), p2, q2) + " → 꼭짓점 " + vt(p2, q2) + " → m = " + num(p2) + " " + M + " " + pp(p1) + " = " + num(m) + ", n = " + num(q2) + " " + M + " " + pp(q1) + " = " + num(n) + " → m + n = " + num(m + n), { ok: OK.int });
  }); }

  /* ---------- 이차함수 서술형 ---------- */
  function gs_std() { return retry(function () {
    var a = pick([1, 2, 3, -1, -2, -3]), p = nz(-5, 5), q = nz(-9, 9), c = [a, -2 * a * p, a * p * p + q];
    var A = a === 1 ? "" : a === -1 ? M : num(a);
    return sr("이차함수 " + X(GF(c)) + "의 그래프의 꼭짓점의 좌표와 축의 방정식을 구하는 과정을 쓰고 답을 구하세요.", [
      ["y = a(x " + M + " p)² + q 꼴로 고친 경우", GF(c) + (a === 1 ? "" : " = " + A + "(x² " + (p > 0 ? M : "+") + " " + Math.abs(2 * p) + "x)" + sc(c[2])) + " = " + A + "(x² " + (p > 0 ? M : "+") + " " + Math.abs(2 * p) + "x + " + p * p + ")" + sc(-a * p * p) + sc(c[2]) + " = " + VR(Q(a), p, q), 3],
      ["꼭짓점의 좌표를 구한 경우", "꼭짓점 " + vt(p, q), 2],
      ["축의 방정식을 구한 경우", "x = " + num(p), 1]
    ], "꼭짓점 " + vt(p, q) + ", 축 x = " + num(p));
  }); }
  function gs_shift() { return retry(function () {
    var a = pick([1, 2, -1, -2, 3]), p = nz(-4, 4), s = nz(-4, 4), t = nz(-9, 9); if (s === p) return null;
    var k = t - a * (s - p) * (s - p), A = a === 1 ? "" : a === -1 ? M : num(a);
    return sr("이차함수 " + X("y = " + A + "x²") + "의 그래프를 x축의 방향으로 " + num(p) + "만큼, y축의 방향으로 k만큼 평행이동한 그래프가 점 " + X(vt(s, t)) + "을 지난다. 상수 k의 값과 이 그래프의 꼭짓점의 좌표를 구하는 과정을 쓰고 답을 구하세요.", [
      ["평행이동한 그래프의 식을 세운 경우", "y = " + A + "(" + px(-p) + ")² + k", 2],
      ["k의 값을 구한 경우", "점 " + vt(s, t) + " 대입: " + num(t) + " = " + A + (A === "" ? "" : " × ") + pp(s - p) + "² + k → k = " + num(k), 2],
      ["꼭짓점의 좌표를 구한 경우", "y = " + A + "(" + px(-p) + ")²" + sc(k) + " → 꼭짓점 " + vt(p, k), 2]
    ], "k = " + num(k) + ", 꼭짓점 " + vt(p, k));
  }); }
  function gs_vertexPt() { return retry(function () {
    var a = pick([1, -1, 2, -2, 3, -3]), p = nz(-4, 4), q = nz(-8, 8), d = pick([1, -1, 2, -2, 3]), r = p + d, s = q + a * d * d; if (!r) return null;
    var c = [a, -2 * a * p, a * p * p + q];
    return sr("꼭짓점의 좌표가 " + X(vt(p, q)) + "이고 점 " + X(vt(r, s)) + "을 지나는 포물선을 그래프로 하는 이차함수의 식을 " + X("y = ax² + bx + c") + " 꼴로 나타내는 과정을 쓰고 답을 구하세요.", [
      ["꼭짓점을 이용해 식을 세운 경우", "y = a(" + px(-p) + ")²" + sc(q), 2],
      ["a의 값을 구한 경우", "점 " + vt(r, s) + " 대입: " + num(s) + " = a × " + pp(d) + "²" + sc(q) + " → a = " + num(a), 2],
      ["일반형으로 나타낸 경우", VF(Q(a), p, q) + " = " + PX(c).replace(/^/, "") + " → " + GF(c), 2]
    ], X(GF(c)));
  }); }
  function gs_area() { return retry(function () {
    var a = pick([1, -1, 2, -2]), h = ri(1, 4), p = nz(-4, 4), r = p - h, s = p + h, q = -a * h * h, c = [a, -2 * a * p, a * p * p + q], base = 2 * h, area = base * Math.abs(q) / 2;
    return sr("이차함수 " + X(GF(c)) + "의 그래프가 x축과 만나는 두 점을 A, B, 꼭짓점을 C라 할 때, 삼각형 ABC의 넓이를 구하는 과정을 쓰고 답을 구하세요.", [
      ["두 점 A, B의 좌표를 구한 경우", PX(c) + " = 0 → " + (a === 1 ? "" : a === -1 ? M : num(a)) + (r === 0 ? "x(" + px(-s) + ")" : s === 0 ? "x(" + px(-r) + ")" : "(" + px(-r) + ")(" + px(-s) + ")") + " = 0 → x = " + num(r) + " 또는 x = " + num(s) + " → AB = " + base, 2],
      ["꼭짓점 C의 좌표를 구한 경우", GF(c) + " = " + VR(Q(a), p, q) + " → C" + vt(p, q), 2],
      ["넓이를 구한 경우", FE(1, 2) + " × " + base + " × " + Math.abs(q) + " = " + area, 2]
    ], String(area));
  }); }
  function gs_move() { return retry(function () {
    var a = pick([1, 2, -1, -2, 3]), p1 = nz(-4, 4), q1 = nz(-6, 6), m = nz(-4, 4), n = nz(-6, 6), p2 = p1 + m, q2 = q1 + n;
    var c1 = [a, -2 * a * p1, a * p1 * p1 + q1], c2 = [a, -2 * a * p2, a * p2 * p2 + q2]; if (!c2[1] || !c1[1]) return null;
    return sr("이차함수 " + X(GF(c1)) + "의 그래프를 x축의 방향으로 m만큼, y축의 방향으로 n만큼 평행이동하였더니 이차함수 " + X(GF(c2)) + "의 그래프와 일치하였다. m + n의 값을 구하는 과정을 쓰고 답을 구하세요.", [
      ["처음 그래프의 꼭짓점을 구한 경우", GF(c1) + " = " + VR(Q(a), p1, q1) + " → 꼭짓점 " + vt(p1, q1), 2],
      ["옮긴 그래프의 꼭짓점을 구한 경우", GF(c2) + " = " + VR(Q(a), p2, q2) + " → 꼭짓점 " + vt(p2, q2), 2],
      ["m + n의 값을 구한 경우", "m = " + num(p2) + " " + M + " " + pp(p1) + " = " + num(m) + ", n = " + num(q2) + " " + M + " " + pp(q1) + " = " + num(n) + " → m + n = " + num(m + n), 2]
    ], num(m + n));
  }); }
  function gs_three() { return retry(function () {
    var a = nz(-3, 3), b = nz(-6, 6), c = nz(-8, 8), x1 = pick([1, -1]), x2 = pick([2, -2, 3]);
    var y1 = a * x1 * x1 + b * x1 + c, y2 = a * x2 * x2 + b * x2 + c;
    var e1 = num(y1) + " = " + (x1 === 1 ? "a + b" : "a " + M + " b") + sc(c), e2 = num(y2) + " = " + x2 * x2 + "a" + sc(x2).replace(/(\d+)$/, "$1b") + sc(c);
    return sr("세 점 " + X(vt(0, c)) + ", " + X(vt(x1, y1)) + ", " + X(vt(x2, y2)) + "을 지나는 포물선을 그래프로 하는 이차함수의 식을 " + X("y = ax² + bx + c") + " 꼴로 나타내는 과정을 쓰고 답을 구하세요.", [
      ["c의 값을 구한 경우", "점 (0, " + num(c) + ")을 지나므로 c = " + num(c), 1],
      ["a, b에 대한 식을 세운 경우", e1 + ", " + e2, 2],
      ["a, b의 값을 구한 경우", "연립하여 풀면 a = " + num(a) + ", b = " + num(b), 2],
      ["식을 구한 경우", GF([a, b, c]), 1]
    ], X(GF([a, b, c])));
  }); }

  var parab = { id: "parab", name: "이차함수",
    mc: [[g_is, 1], [g_val, 1], [g_vertex, 1], [g_axis, 1], [g_tf, 1], [g_overlap, 1],
      [g_width, 2], [g_shift, 2], [g_std, 2], [g_pass, 2], [g_vertexPt, 2], [g_inter, 2], [g_figure, 2], [g_sym, 2], [g_inc, 2],
      [g_quadrant, 3], [g_signs, 3], [g_area, 3], [g_moveFind, 3]],
    sr: [[gs_std, 2], [gs_shift, 2], [gs_vertexPt, 2], [gs_area, 3], [gs_move, 3], [gs_three, 3]] };

  return { factor: factor, quad: quad, parab: parab };
};
