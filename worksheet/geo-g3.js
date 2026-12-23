/* 중3 도형 단원 2개: 삼각비(trig), 원의 성질(circ)
   - 장면(scene) 모양은 geo-g1·geo-g2와 같아요: { pre, what, fig, ans, u, errs, s, steps?, x?, str? }
     중3이라 답에 근호가 나와요. 근호가 든 답은 rad: 1, ans는 근호 수 {근호 안의 수: [분자, 분모]} (예: 2√3 → {3: [2, 1]}).
     표의 값으로 계산하는 답(소수)은 dec: 1.
   - 그림은 실제 크기 비율대로 그려요(길이 글자 = 그린 길이 × 한 가지 배율, 각 글자 = 그린 각).
     검산기(exam-check/g3.js)가 그림 속 좌표로 각·길이·넓이를 직접 재서 답을 확인해요.
   - 교재 문제를 옮기지 않고, 같은 유형을 숫자와 모양을 바꿔 새로 만들어요. */
window.makeGeoG3 = function (H, G, G1) {
  "use strict";
  var ri = H.ri, pick = H.pick, num = H.num, gcd = H.gcd, M = "−", D2R = Math.PI / 180;
  var jo = G1.jo, figBox = G1.figBox;
  function Q(n, d) { if (d === undefined) d = 1; if (d < 0) { n = -n; d = -d; } var g = gcd(Math.abs(n), d) || 1; return [n / g, d / g]; }
  function FE(top, bot) { return '<span class="fr"><span>' + top + "</span><span>" + bot + "</span></span>"; }
  function F(q) { q = Array.isArray(q) ? Q(q[0], q[1]) : Q(q); return q[1] === 1 ? num(q[0]) : (q[0] < 0 ? M : "") + FE(Math.abs(q[0]), q[1]); }
  function retry(f) { for (var i = 0; i < 3000; i++) { var r = f(); if (r) return r; } throw new Error("문제를 만들지 못했어요"); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = ri(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function lcm(a, b) { return a / gcd(a, b) * b; }
  function names(f, list) { list.forEach(function (z) { f.name(z[0], z[1], z[2] === undefined ? {} : typeof z[2] === "number" ? { dir: z[2] } : z[2]); }); return f; }
  function foot(P, A, B) { var d = G.sub(B, A), t = ((P[0] - A[0]) * d[0] + (P[1] - A[1]) * d[1]) / (d[0] * d[0] + d[1] * d[1]); return G.add(A, G.mul(d, t)); }
  function areaOf(ps) { var s = 0; for (var i = 0; i < ps.length; i++) { var p = ps[i], q = ps[(i + 1) % ps.length]; s += p[0] * q[1] - q[0] * p[1]; } return Math.abs(s) / 2; }
  function triOK(A, B, C, lo) { lo = lo || 25; return G.angDeg(B, A, C) > lo && G.angDeg(A, B, C) > lo && G.angDeg(A, C, B) > lo; }
  function dg(v) { return v + "°"; }

  /* ---------- 근호가 있는 수 {근호 안의 수(제곱인수 없음): 유리수 계수} ---------- */
  function qa(a, b) { return Q(a[0] * b[1] + b[0] * a[1], a[1] * b[1]); }
  function qm(a, b) { return Q(a[0] * b[0], a[1] * b[1]); }
  function qd(a, b) { return Q(a[0] * b[1], a[1] * b[0]); }
  function qv(a) { return a[0] / a[1]; }
  function rt(n) { return '√<span class="rt">' + n + "</span>"; }
  function sqf(n) { var a = 1, b = n; for (var p = 2; p * p <= b; p++) while (b % (p * p) === 0) { b /= p * p; a *= p; } return [a, b]; }
  function isSq(n) { var r = Math.round(Math.sqrt(n)); return r * r === n; }
  function R(c, r) { // c√r
    c = Array.isArray(c) ? Q(c[0], c[1]) : Q(c); r = r === undefined ? 1 : r;
    var o = {}; if (!c[0] || !r) return o; var f = sqf(r); o[f[1]] = qm(c, Q(f[0])); return o;
  }
  function rA(x, y) { var o = {}, k; for (k in x) o[k] = x[k]; for (k in y) o[k] = o[k] ? qa(o[k], y[k]) : y[k]; for (k in o) if (!o[k][0]) delete o[k]; return o; }
  function rN(x) { var o = {}; for (var k in x) o[k] = Q(-x[k][0], x[k][1]); return o; }
  function rS(x, y) { return rA(x, rN(y)); }
  function rM(x, y) { var o = {}; for (var i in x) for (var j in y) o = rA(o, R(qm(x[i], y[j]), i * j)); return o; }
  function rK(x, k) { return rM(x, R(k)); }
  function rV(x) { var v = 0; for (var k in x) v += qv(x[k]) * Math.sqrt(+k); return v; }
  function rInv(x) { // 1 ÷ x (항이 한두 개일 때, 켤레로 유리화)
    var ks = Object.keys(x);
    if (ks.length === 1) { var k = +ks[0]; return R(qd(Q(1), qm(x[k], Q(k))), k); }
    if (ks.length !== 2) return null;
    var p = R(x[ks[0]], +ks[0]), q = R(x[ks[1]], +ks[1]), d = rRat(rS(rM(p, p), rM(q, q)));
    if (!d || !d[0]) return null; return rK(rS(p, q), qd(Q(1), d));
  }
  function rDiv(x, y) { var i = rInv(y); return i ? rM(x, i) : null; }
  function rRat(x) { var ks = Object.keys(x); return !ks.length ? Q(0) : ks.length === 1 && ks[0] === "1" ? x[1] : null; }
  function rSqrt(n2) { return n2[1] === 1 ? R(1, n2[0]) : R([1, n2[1]], n2[0] * n2[1]); } // √(유리수)
  function rIntC(x) { for (var k in x) if (x[k][1] !== 1) return false; return true; } // 계수가 모두 정수
  function rStr(x, plain) {
    var sq = plain ? function (n) { return "√" + n; } : rt;
    var ks = Object.keys(x).map(Number).sort(function (a, b) { return a - b; }); if (!ks.length) return "0";
    var L = 1; ks.forEach(function (k) { L = lcm(L, x[k][1]); });
    var ts = ks.map(function (k) { return [x[k][0] * L / x[k][1], k]; });
    if (ts[0][1] === 1 && ts[0][0] < 0) { var pi = -1; ts.forEach(function (t, i) { if (pi < 0 && t[1] !== 1 && t[0] > 0) pi = i; }); if (pi > 0) { var t0 = ts.splice(pi, 1)[0]; ts.unshift(t0); } }
    var neg = L > 1 && ts.every(function (t) { return t[0] < 0; });
    if (neg) ts = ts.map(function (t) { return [-t[0], t[1]]; });
    var s = "";
    ts.forEach(function (t, i) { var c = Math.abs(t[0]), body = t[1] === 1 ? num(c) : (c === 1 ? "" : num(c)) + sq(t[1]); s += i ? (t[0] < 0 ? " " + M + " " : " + ") + body : (t[0] < 0 ? M : "") + body; });
    if (L > 1) s = plain ? "(" + s + ")/" + L : FE(s, L);
    return (neg ? M : "") + s;
  }
  function rP(x) { var s = rStr(x); return Object.keys(x).length > 1 ? "(" + s + ")" : s; } // 곱할 때 괄호
  function rEq(x, y) { return Math.abs(rV(x) - rV(y)) < 1e-9; }
  // 특수각의 삼각비
  var TV = {
    sin: { 0: R(0), 30: R([1, 2]), 45: R([1, 2], 2), 60: R([1, 2], 3), 90: R(1) },
    cos: { 0: R(1), 30: R([1, 2], 3), 45: R([1, 2], 2), 60: R([1, 2]), 90: R(0) },
    tan: { 0: R(0), 30: R([1, 3], 3), 45: R(1), 60: R(1, 3) }
  };
  function tv(fn, a) { return TV[fn][a]; }
  function cot(a) { return rInv(TV.tan[a]); }

  // 근호가 있는 수 + 단위: 항이 둘 이상이고 분모가 없으면 괄호로 묶어요 (예: (27 + 9√3) cm)
  function rU(v, u) { var ks = Object.keys(v), t = rStr(v); if (u && u !== "°" && ks.length > 1 && ks.every(function (k) { return v[k][1] === 1; })) t = "(" + t + ")"; return t + (u || ""); }
  function show(sc, v) {
    v = v === undefined ? sc.ans : v;
    if (sc.rad) return rU(v, sc.u);
    if (sc.dec) return dec(v) + (sc.u || "");
    return G1.show(sc, v);
  }
  // 소수(유한소수인 유리수) 쓰기
  function dec(v) { v = Array.isArray(v) ? v : Q(v); var x = v[0] / v[1], s = (Math.round(x * 1e6) / 1e6).toString(); return s.replace("-", M); }
  var S = {};

  /* ================= 삼각비 ================= */
  var TRIP = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [12, 16, 20], [7, 24, 25], [20, 21, 29], [15, 20, 25]];
  // ∠C = 90°인 직각삼각형의 세 변 (BC = a, CA = b, AB = c)의 제곱. 그림에 쓸 두 변은 정수
  function rtSides(kind) {
    var a, b, c;
    if (kind === "trip") { var t = pick(TRIP); if (ri(0, 1)) { a = t[0]; b = t[1]; } else { a = t[1]; b = t[0]; } c = t[2]; return { a2: a * a, b2: b * b, c2: c * c, a: a, b: b, c: c, given: pick([["a", "b"], ["a", "c"], ["b", "c"]]) }; }
    if (kind === "legs") { a = ri(1, 8); b = ri(1, 8); if (a === b || isSq(a * a + b * b)) return null; return { a2: a * a, b2: b * b, c2: a * a + b * b, a: a, b: b, given: ["a", "b"] }; }
    c = ri(3, 9); a = ri(1, c - 1); if (isSq(c * c - a * a)) return null;
    if (ri(0, 1)) return { a2: a * a, b2: c * c - a * a, c2: c * c, a: a, c: c, given: ["a", "c"] };
    return { a2: c * c - a * a, b2: a * a, c2: c * c, b: a, c: c, given: ["b", "c"] };
  }
  function ratio(n1, n2) { return rSqrt(Q(n1, n2)); } // √(n1 ÷ n2): 길이의 제곱으로 길이의 비
  function rtFig(T, o) {
    o = o || {}; var a = Math.sqrt(T.a2), b = Math.sqrt(T.b2), K = 46 / Math.max(a, b);
    var B = [0, 0], C = [a * K, 0], A = [a * K, b * K], f = G.fig();
    f.poly([A, B, C]).ang(A, C, B, "", { right: 1 });
    names(f, [[A, "A", 60], [B, "B", 210], [C, "C", 315]]);
    var lab = function (k, P1, P2, away) { if (T.given.indexOf(k) >= 0) f.side(P1, P2, T[k] + " cm", { k: { a: "BC", b: "CA", c: "AB" }[k], away: away }); };
    lab("a", B, C, A); lab("b", C, A, B); lab("c", A, B, C);
    return { f: f, A: A, B: B, C: C };
  }
  // 직각삼각형의 여섯 삼각비 (그림의 변으로)
  function six(T) { return { "sin A": ratio(T.a2, T.c2), "cos A": ratio(T.b2, T.c2), "tan A": ratio(T.a2, T.b2), "sin B": ratio(T.b2, T.c2), "cos B": ratio(T.a2, T.c2), "tan B": ratio(T.b2, T.a2) }; }
  function lenS(n2) { return rSqrt(Q(n2)); }
  // 삼각비의 뜻: 직각삼각형의 두 변으로 삼각비 구하기
  function r_def(lvl) { return retry(function () {
    var T = rtSides(pick(["trip", "trip", "legs", "hyp"])); if (!T) return null;
    if (Math.max(T.a2, T.b2) / Math.min(T.a2, T.b2) > 7) return null;
    var V = six(T), keys = Object.keys(V), fg = rtFig(T), ask, ans, errs = [];
    var third = T.given.indexOf("a") < 0 ? "BC" : T.given.indexOf("b") < 0 ? "CA" : "AB", thirdV = third === "BC" ? T.a2 : third === "CA" ? T.b2 : T.c2;
    var sAB = isSq(T.c2) ? Math.sqrt(T.c2) + "" : rStr(lenS(T.c2)), sBC = isSq(T.a2) ? Math.sqrt(T.a2) + "" : rStr(lenS(T.a2)), sCA = isSq(T.b2) ? Math.sqrt(T.b2) + "" : rStr(lenS(T.b2));
    var head = third + " = √(" + (third === "AB" ? sBC + "² + " + sCA + "²" : third === "BC" ? sAB + "² " + M + " " + sCA + "²" : sAB + "² " + M + " " + sBC + "²") + ") = " + rStr(lenS(thirdV)) + "이므로 ";
    var mode = lvl ? pick(["sum", "prod", "one"]) : "one";
    if (mode === "one") {
      ask = pick(keys); ans = V[ask];
      keys.forEach(function (k) { if (k !== ask) errs.push(V[k]); }); errs.push(rInv(ans));
      var frac = { "sin A": ["BC", "AB"], "cos A": ["CA", "AB"], "tan A": ["BC", "CA"], "sin B": ["CA", "AB"], "cos B": ["BC", "AB"], "tan B": ["CA", "BC"] }[ask];
      var sv = { AB: sAB, BC: sBC, CA: sCA };
      return { pre: "그림과 같이 ∠C = 90°인 직각삼각형 ABC에서 ", what: ask + "의 값", fig: fg.f.render({ w: 56 }), ans: ans, rad: 1, u: "", errs: errs,
        s: head + ask + " = " + FE(frac[0], frac[1]) + " = " + FE(sv[frac[0]], sv[frac[1]]) + (rStr(ans) === FE(sv[frac[0]], sv[frac[1]]) ? "" : " = " + rStr(ans)) };
    }
    var X = pick(["A", "B"]), sn = V["sin " + X], cs = V["cos " + X];
    if (mode === "sum") { ask = "sin " + X + " + cos " + X; ans = rA(sn, cs); errs = [rA(sn, V["tan " + X]), rA(cs, V["tan " + X]), rS(sn, cs), rA(rInv(sn), rInv(cs)), rM(sn, cs)]; }
    else { ask = "sin " + X + " × cos " + X; ans = rM(sn, cs); errs = [rA(sn, cs), rM(sn, V["tan " + X]), rM(cs, V["tan " + X]), rM(sn, sn), rM(cs, cs)]; }
    return { pre: "그림과 같이 ∠C = 90°인 직각삼각형 ABC에서 ", what: ask + "의 값", fig: fg.f.render({ w: 56 }), ans: ans, rad: 1, u: "", errs: errs,
      s: head + "sin " + X + " = " + rStr(sn) + ", cos " + X + " = " + rStr(cs) + "<br>" + ask + " = " + rP(sn) + (mode === "sum" ? " + " : " × ") + rP(cs) + " = " + rStr(ans),
      steps: [["빠진 변의 길이 구하기", third + " = " + rStr(lenS(thirdV))], ["sin " + X + ", cos " + X + "의 값 구하기", "sin " + X + " = " + rStr(sn) + ", cos " + X + " = " + rStr(cs)], [ask + "의 값 구하기", ask + " = " + rStr(ans)]] };
  }); }
  // 한 삼각비의 값을 알 때 다른 삼각비
  function r_one(lvl) { return retry(function () {
    var T = rtSides(pick(["trip", "trip", "legs", "hyp"])); if (!T) return null;
    var V = six(T), g = pick(["sin A", "cos A", "tan A"]);
    if ((g === "tan A" ? !isSq(T.b2) : !isSq(T.c2))) return null; // 주어진 값의 분모가 자연수인 꼴만 (예: √5/3)
    if (g !== "tan A" && !isSq(T.a2) && !isSq(T.b2)) return null;
    if (T.a && T.b && T.c && gcd(gcd(T.a, T.b), T.c) > 1) return null; // 6, 8, 10 대신 3, 4, 5로 풀어요
    var rest = ["sin A", "cos A", "tan A"].filter(function (k) { return k !== g; });
    var mode = lvl ? pick(["one", "sum", "prod"]) : "one", ask, ans, errs = [];
    if (mode !== "one" && !(T.a && T.b && T.c)) return null; // 합·곱은 세 변이 모두 자연수일 때만 (답이 너무 복잡해지지 않게)
    if (mode === "one") { ask = pick(rest); ans = V[ask]; errs = [V[g], rInv(V[g]), rInv(ans), V[rest[0] === ask ? rest[1] : rest[0]], rS(R(1), V[g])]; }
    else if (mode === "sum") { ask = rest[0] + " + " + rest[1]; ans = rA(V[rest[0]], V[rest[1]]); errs = [rA(V[g], V[rest[0]]), rA(V[g], V[rest[1]]), rM(V[rest[0]], V[rest[1]]), rS(V[rest[0]], V[rest[1]]), rA(rInv(V[rest[0]]), V[rest[1]])]; }
    else { ask = rest[0] + " × " + rest[1]; ans = rM(V[rest[0]], V[rest[1]]); errs = [rA(V[rest[0]], V[rest[1]]), rM(V[g], V[rest[0]]), rM(V[g], V[rest[1]]), V[g], rInv(rM(V[rest[0]], V[rest[1]]))]; }
    if (rEq(ans, V[g]) && mode !== "one") return null;
    // 풀이: 직각삼각형을 그려 변의 길이 정하기
    var top = { "sin A": [T.a2, T.c2], "cos A": [T.b2, T.c2], "tan A": [T.a2, T.b2] }[g], nm = { "sin A": ["BC", "AB"], "cos A": ["AC", "AB"], "tan A": ["BC", "AC"] }[g];
    var Ls = { BC: rStr(lenS(T.a2)), AC: rStr(lenS(T.b2)), AB: rStr(lenS(T.c2)) };
    return { pre: "∠C = 90°인 직각삼각형 ABC에서 " + g + " = " + rStr(V[g]) + "일 때, ", what: ask + "의 값", fig: "", ans: ans, rad: 1, u: "", errs: errs,
      s: g + " = " + rStr(V[g]) + "이므로 " + nm[0] + " = " + Ls[nm[0]] + ", " + nm[1] + " = " + Ls[nm[1]] + "인 직각삼각형을 생각하면 나머지 변은 " + ["BC", "AC", "AB"].filter(function (k) { return nm.indexOf(k) < 0; })[0] + " = " + Ls[["BC", "AC", "AB"].filter(function (k) { return nm.indexOf(k) < 0; })[0]] +
        "<br>" + rest.map(function (k) { return k + " = " + rStr(V[k]); }).join(", ") + (mode === "one" ? "" : "<br>" + ask + " = " + rStr(ans)),
      steps: mode === "one" ? null : [["직각삼각형의 세 변의 길이 정하기", nm[0] + " = " + Ls[nm[0]] + ", " + nm[1] + " = " + Ls[nm[1]] + " → 나머지 변 구하기"], [rest.join(", ") + "의 값 구하기", rest.map(function (k) { return k + " = " + rStr(V[k]); }).join(", ")], [ask + "의 값 구하기", ask + " = " + rStr(ans)]] };
  }); }
  // 특수각의 삼각비 값 계산
  var ALT = { sin: { 30: ["cos", 30], 45: ["sin", 60], 60: ["cos", 60] }, cos: { 30: ["sin", 30], 45: ["cos", 60], 60: ["sin", 60] }, tan: { 30: ["tan", 60], 45: ["sin", 45], 60: ["tan", 30] } };
  function r_sp(lvl) { return retry(function () {
    var ANG = [30, 45, 60], FN = ["sin", "cos", "tan"];
    function term() { var fn = pick(FN), a = pick(ANG); if (lvl === 2 && !ri(0, 4)) { fn = pick(["sin", "cos"]); a = pick([0, 90]); } var c = pick([1, 1, 1, 2, "r2", "r3"]); if (c === "r2" && !(fn !== "tan" && a === 45)) c = 1; if (c === "r3" && !(a === 30 || a === 60)) c = 1; return { fn: fn, a: a, c: c }; }
    function cv(t) { return t.c === "r2" ? R(1, 2) : t.c === "r3" ? R(1, 3) : R(t.c); }
    function val(t, wrong) { var v = tv(t.fn, t.a); if (wrong && ALT[t.fn][t.a]) v = tv(ALT[t.fn][t.a][0], ALT[t.fn][t.a][1]); return rM(cv(t), v); }
    function txt(t) { return (t.c === "r2" ? rt(2) + " " : t.c === "r3" ? rt(3) + " " : t.c === 1 ? "" : t.c + " ") + t.fn + " " + t.a + "°"; }
    var n = lvl ? 3 : 2, ts = [], i; for (i = 0; i < n; i++) ts.push(term());
    var ops = []; for (i = 1; i < n; i++) ops.push(pick(lvl ? ["+", "−", "×", "÷"] : ["+", "−", "×"]));
    for (i = 0; i < ops.length; i++) if (ops[i] === "×" || ops[i] === "÷") ts[i + 1].c = 1; // "÷ 2 tan 30°"처럼 헷갈리는 꼴은 쓰지 않아요
    // 계산: × ÷ 먼저
    function calc(wi) {
      var vs = ts.map(function (t, j) { return val(t, j === wi); }), os = ops.slice(), k;
      for (k = 0; k < os.length;) { if (os[k] === "×" || os[k] === "÷") { var v = os[k] === "×" ? rM(vs[k], vs[k + 1]) : rDiv(vs[k], vs[k + 1]); if (!v) return null; vs.splice(k, 2, v); os.splice(k, 1); } else k++; }
      var r = vs[0]; for (k = 0; k < os.length; k++) r = os[k] === "+" ? rA(r, vs[k + 1]) : rS(r, vs[k + 1]);
      return r;
    }
    for (i = 0; i < ops.length; i++) if (ops[i] === "÷" && !Object.keys(val(ts[i + 1])).length) return null;
    var ans = calc(-1); if (!ans || Object.keys(ans).length > 2) return null;
    if (ts.some(function (t, j) { return ts.some(function (u, k) { return k > j && u.fn === t.fn && u.a === t.a; }); })) return null;
    var expr = ts.map(txt).reduce(function (s, t, j) { return s + " " + ops[j - 1] + " " + t; });
    var errs = []; ts.forEach(function (t, j) { var e = calc(j); if (e) errs.push(e); });
    // 앞에서부터 차례로 계산하는 실수
    if (ops.some(function (o) { return o === "×" || o === "÷"; }) && n === 3) { var vs = ts.map(function (t) { return val(t); }), r = vs[0]; for (i = 0; i < ops.length; i++) r = ops[i] === "+" ? rA(r, vs[i + 1]) : ops[i] === "−" ? rS(r, vs[i + 1]) : ops[i] === "×" ? rM(r, vs[i + 1]) : rDiv(r, vs[i + 1]) || r; errs.unshift(r); }
    var parts = ts.map(function (t) { return t.fn + " " + t.a + "° = " + rStr(tv(t.fn, t.a)); }).filter(function (s, j, arr) { return arr.indexOf(s) === j; });
    var sub = ts.map(function (t) { var c = t.c === "r2" ? rt(2) + " × " : t.c === "r3" ? rt(3) + " × " : t.c === 1 ? "" : t.c + " × "; return c + rP(tv(t.fn, t.a)); }).reduce(function (s, t, j) { return s + " " + ops[j - 1] + " " + t; });
    return { pre: "", what: expr + "의 값", wq: expr + "의 값을 구하세요.", fig: "", ans: ans, rad: 1, u: "", errs: errs,
      s: parts.join(", ") + "이므로<br>(주어진 식) = " + sub + " = " + rStr(ans) };
  }); }
  // 특수각이 있는 직각삼각형에서 변의 길이
  function r_spx(lvl) { return retry(function () {
    var th = pick([30, 45, 60]), giv = pick(["hyp", "adj", "opp"]), n = ri(2, 12), mode = lvl ? pick(["one", "sum"]) : "one";
    // ∠C = 90°, ∠B = th. BC = 이웃변, CA = 마주보는 변, AB = 빗변
    var L = {}; // 근호 수
    if (giv === "hyp") { L.c = R(n); L.a = rM(R(n), tv("cos", th)); L.b = rM(R(n), tv("sin", th)); }
    else if (giv === "adj") { L.a = R(n); L.b = rM(R(n), tv("tan", th)); L.c = rDiv(R(n), tv("cos", th)); }
    else { L.b = R(n); L.a = rDiv(R(n), tv("tan", th)); L.c = rDiv(R(n), tv("sin", th)); }
    var keys = ["a", "b", "c"], gk = { hyp: "c", adj: "a", opp: "b" }[giv], others = keys.filter(function (k) { return k !== gk; });
    if (others.some(function (k) { return !rIntC(L[k]); })) return null; // 계수가 정수일 때만 (교과서처럼)
    var xk = pick(others), yk = others[0] === xk ? others[1] : others[0];
    var a = rV(L.a), b = rV(L.b), K = 46 / Math.max(a, b), B = [0, 0], C = [a * K, 0], A = [a * K, b * K], f = G.fig();
    f.poly([A, B, C]).ang(A, C, B, "", { right: 1 }).ang(A, B, C, dg(th));
    names(f, [[A, "A", 60], [B, "B", 210], [C, "C", 315]]);
    var PT = { a: [B, C, A, "BC"], b: [C, A, B, "CA"], c: [A, B, C, "AB"] };
    var lab = function (k, t) { var p = PT[k]; f.side(p[0], p[1], t, { k: p[3], away: p[2] }); };
    lab(gk, n + " cm"); lab(xk, "x cm"); if (mode === "sum") lab(yk, "y cm");
    var fnOf = function (k) { // 주어진 변과 구할 변의 관계
      if (gk === "c") return k === "a" ? ["cos", "×"] : ["sin", "×"];
      if (gk === "a") return k === "b" ? ["tan", "×"] : ["cos", "÷"];
      return k === "a" ? ["tan", "÷"] : ["sin", "÷"];
    };
    var line = function (k, v) { var r = fnOf(k), nm = { a: "BC", b: "CA", c: "AB" }; return r[1] === "×" ? v + " = " + n + " × " + r[0] + " " + th + "° = " + n + " × " + rP(tv(r[0], th)) + " = " + rStr(L[k]) : r[0] + " " + th + "° = " + FE(r[0] === "tan" ? nm.b : nm[k] === "AB" ? nm[gk] : nm[gk], nm[k]) + "이므로 " + v + " = " + n + " ÷ " + rP(tv(r[0], th)) + " = " + rStr(L[k]); };
    // 잘못 고른 삼각비로 계산한 값
    var errs = []; ["sin", "cos", "tan"].forEach(function (fn) { errs.push(rM(R(n), tv(fn, th))); var d = rDiv(R(n), tv(fn, th)); if (d) errs.push(d); });
    if (mode === "one") return { pre: "그림과 같은 직각삼각형 ABC에서 ", what: "x의 값", fig: f.render({ w: 56 }), ans: L[xk], rad: 1, u: "", x: 1, errs: errs, s: line(xk, "x") };
    var ans = rA(L[xk], L[yk]); errs = [rA(L[gk], L[xk]), rA(L[gk], L[yk]), rA(L[xk], L[xk]), rA(L[yk], L[yk])].concat(errs.map(function (e) { return rA(e, L[yk]); }));
    return { pre: "그림과 같은 직각삼각형 ABC에서 ", what: "x + y의 값", fig: f.render({ w: 56 }), ans: ans, rad: 1, u: "", errs: errs,
      s: line(xk, "x") + "<br>" + line(yk, "y") + "<br>x + y = " + rStr(ans),
      steps: [["x의 값 구하기", line(xk, "x")], ["y의 값 구하기", line(yk, "y")], ["x + y의 값 구하기", "x + y = " + rStr(L[xk]) + " + " + rStr(L[yk]) + " = " + rStr(ans)]] };
  }); }
  // 삼각비의 값으로 각의 크기 구하기
  function r_spang() { return retry(function () {
    var fn = pick(["sin", "cos", "tan"]), th = pick([30, 45, 60]), mode = pick(["shift", "coef"]), v = tv(fn, th), q, lo = 0, hi = 90, x, c = 0, s;
    if (mode === "shift") {
      c = pick([-20, -15, -10, -5, 5, 10, 15, 20]); x = th - c; if (x <= 0) return null;
      lo = Math.max(0, -c); hi = 90 - Math.max(0, c);
      var inner = "x " + (c > 0 ? "+ " + c : M + " " + -c) + "°";
      q = fn + " (" + inner + ") = " + rStr(v);
      s = fn + " " + th + "° = " + rStr(v) + "이므로 " + inner + " = " + th + "° → x = " + x + "°";
    } else {
      // k × (삼각비) = 정리된 값의 k배 (예: 2 sin x = √3, √3 tan x = 1)
      var k = fn === "tan" ? (th === 30 ? "r3" : th === 60 ? 1 : 1) : 2; if (fn === "tan" && th === 60) k = pick([1, 2]);
      var kv = k === "r3" ? R(1, 3) : R(k), rhs = rM(kv, v); x = th;
      var ks = k === "r3" ? rt(3) + " " : k === 1 ? "" : k + " ";
      if (k === 1 && fn !== "tan") return null;
      var cc = pick([0, 0, 1]); // 2 sin x − 1 = 0 꼴
      q = cc ? ks + fn + " x " + M + " " + rStr(rhs) + " = 0" : ks + fn + " x = " + rStr(rhs);
      s = (cc ? ks + fn + " x = " + rStr(rhs) + ", " : "") + fn + " x = " + rStr(v) + "이므로 x = " + th + "°";
    }
    var errs = [90 - x, x + 15, Math.abs(x - 15), 2 * x > 90 ? x + 30 : 2 * x, mode === "shift" ? th : 90 - th];
    return { pre: q + "일 때, ", what: "x의 크기", wq: q + "일 때, x의 크기를 구하세요. (단, " + lo + "° < x < " + hi + "°)", note: " (단, " + lo + "° < x < " + hi + "°)", fig: "", ans: x, u: "°", errs: errs, s: s };
  }); }
  // 삼각비의 표
  function tbl(a0) {
    var rows = [a0, a0 + 1, a0 + 2].map(function (a) { var r = a * D2R; return [a, Math.sin(r).toFixed(4), Math.cos(r).toFixed(4), Math.tan(r).toFixed(4)]; });
    return { rows: rows, html: '<table class="ttbl"><tr><th>각도</th><th>사인(sin)</th><th>코사인(cos)</th><th>탄젠트(tan)</th></tr>' + rows.map(function (r) { return "<tr><td>" + r[0] + "°</td><td>" + r[1] + "</td><td>" + r[2] + "</td><td>" + r[3] + "</td></tr>"; }).join("") + "</table>" };
  }
  function d4(s) { return Q(Math.round(+s * 10000), 10000); }
  function r_table() { return retry(function () {
    var a0 = ri(20, 66), T = tbl(a0), i = ri(0, 2), row = T.rows[i], th = row[0], mode = pick(["fig", "fig", "ang"]);
    if (th === 30 || th === 45 || th === 60) return null; // 특수각은 표 없이 구하는 각이라 묻지 않아요
    var V = { sin: d4(row[1]), cos: d4(row[2]), tan: d4(row[3]) };
    if (mode === "ang") {
      var fn = pick(["sin", "cos", "tan"]);
      return { pre: "아래 삼각비의 표를 이용하여 " + fn + " x = " + row[{ sin: 1, cos: 2, tan: 3 }[fn]] + jo(row[{ sin: 1, cos: 2, tan: 3 }[fn]], "을") + " 만족하는 ", what: "x의 크기", fig: "", tbl: T.html, ans: th, u: "°", errs: T.rows.filter(function (r) { return r[0] !== th; }).map(function (r) { return r[0]; }).concat([90 - th, th + 3, th - 3]),
        s: "표에서 " + fn + " " + th + "° = " + row[{ sin: 1, cos: 2, tan: 3 }[fn]] + "이므로 x = " + th + "°" };
    }
    var giv = pick(["hyp", "adj"]), n = pick([10, 10, 100]), xk;
    // ∠B = th, ∠C = 90°
    var r = th * D2R, a, b, c, ans, fn2;
    if (giv === "hyp") { c = n; a = n * Math.cos(r); b = n * Math.sin(r); xk = pick(["a", "b"]); fn2 = xk === "a" ? "cos" : "sin"; }
    else { a = n; b = n * Math.tan(r); c = n / Math.cos(r); xk = "b"; fn2 = "tan"; }
    if (Math.max(a, b) / Math.min(a, b) > 3.2) return null;
    ans = qm(Q(n), V[fn2]);
    var K = 46 / Math.max(a, b), B = [0, 0], C = [a * K, 0], A = [a * K, b * K], f = G.fig();
    f.poly([A, B, C]).ang(A, C, B, "", { right: 1 }).ang(A, B, C, dg(th));
    names(f, [[A, "A", 60], [B, "B", 210], [C, "C", 315]]);
    var PT = { a: [B, C, A, "BC"], b: [C, A, B, "CA"], c: [A, B, C, "AB"] }, lab = function (k, t) { var p = PT[k]; f.side(p[0], p[1], t, { k: p[3], away: p[2] }); };
    lab(giv === "hyp" ? "c" : "a", n + " cm"); lab(xk, "x cm");
    var errs = ["sin", "cos", "tan"].filter(function (z) { return z !== fn2; }).map(function (z) { return qm(Q(n), V[z]); });
    T.rows.forEach(function (rr) { if (rr[0] !== th) errs.push(qm(Q(n), d4(rr[{ sin: 1, cos: 2, tan: 3 }[fn2]]))); });
    return { pre: "아래 삼각비의 표를 이용하여 그림의 직각삼각형 ABC에서 ", what: "x의 값", fig: f.render({ w: 56 }), tbl: T.html, ans: ans, dec: 1, u: "", x: 1, errs: errs,
      s: fn2 + " " + th + "° = " + FE("x", n) + "이므로 x = " + n + " × " + fn2 + " " + th + "° = " + n + " × " + row[{ sin: 1, cos: 2, tan: 3 }[fn2]] + " = " + dec(ans) };
  }); }
  // 반지름이 1인 사분원에서 삼각비를 나타내는 선분
  function r_unit() { return retry(function () {
    var x = ri(32, 58), K = 50, O = [0, 0], Dp = [K, 0], A = G.polar(O, K, x), Bp = [A[0], 0], E = [K, K * Math.tan(x * D2R)], f = G.fig();
    f.arc(O, K, 0, 90).seg(O, [0, K + 4]).seg(O, [K + 6, 0]).seg(O, E).seg(A, Bp).seg(Dp, E);
    f.ang(A, Bp, O, "", { right: 1 }).ang(E, Dp, O, "", { right: 1 }).ang(Bp, O, A, "x").ang(O, A, Bp, "y");
    names(f, [[O, "O", 225], [A, "A", x + 100], [Bp, "B", 270], [Dp, "D", 270], [E, "E", 0]]);
    f.side(O, [0, K], "1", { k: "r", away: Dp });
    var segs = { AB: G.dist(A, Bp), OB: G.dist(O, Bp), DE: G.dist(Dp, E), OA: K, OE: G.dist(O, E), BD: G.dist(Bp, Dp), AE: G.dist(A, E) };
    var asks = [["sin x", "AB"], ["cos x", "OB"], ["tan x", "DE"], ["sin y", "OB"], ["cos y", "AB"]], pk = pick(asks);
    // 정답 선분과 길이가 비슷한(8% 안쪽) 선분은 오답 보기로 쓰지 않아요 (그림만 보고 헷갈리지 않게)
    var wrong = ["AB", "OB", "DE", "OA", "OE", "BD", "AE"].filter(function (z) { return z !== pk[1] && Math.abs(segs[z] - segs[pk[1]]) > 0.08 * segs[pk[1]]; });
    var why = { "sin x": "sin x = " + FE("AB", "OA") + " = " + FE("AB", "1") + " = AB", "cos x": "cos x = " + FE("OB", "OA") + " = " + FE("OB", "1") + " = OB", "tan x": "tan x = " + FE("DE", "OD") + " = " + FE("DE", "1") + " = DE",
      "sin y": "△AOB에서 sin y = " + FE("OB", "OA") + " = OB", "cos y": "△AOB에서 cos y = " + FE("AB", "OA") + " = AB" }[pk[0]];
    return { pre: "그림과 같이 반지름의 길이가 1인 사분원에서 ", what: pk[0] + "의 값과 같은 선분", fig: f.render({ w: 56 }), str: 1, ansS: pk[1], wrongS: wrong, ans: 0, u: "",
      wq: "그림과 같이 반지름의 길이가 1인 사분원에서 " + pk[0] + "의 값과 길이가 같은 선분을 찾아 쓰세요.", s: why };
  }); }
  // 실생활: 높이 구하기
  function r_height() { return retry(function () {
    var mode = pick(["sp", "sp", "val", "kite"]), obj = pick(["나무", "건물", "탑", "깃대"]), f = G.fig(), th, d, ans, s, errs, pre, given = "", u = " m";
    if (mode === "kite") {
      th = pick([30, 45, 60]); d = ri(2, 10) * 10; ans = rM(R(d), tv("sin", th));
      if (!rIntC(ans)) return null;
      var A0 = [0, 0], P = G.polar(A0, 46, th), H0 = [P[0], 0];
      f.seg([-6, 0], [P[0] + 10, 0]).seg(A0, P).seg(P, H0, { dash: 1 }).ang(P, H0, A0, "", { right: 1 }).ang(P, A0, H0, dg(th)).dot(P);
      f.side(A0, P, d + " m", { away: H0 }); f.text(P, "연", { dy: -9 });
      pre = "그림과 같이 연줄의 길이가 " + d + " m이고 연줄이 지면과 이루는 각의 크기가 " + th + "°일 때, ";
      errs = [rM(R(d), tv("cos", th)), rM(R(d), tv("tan", th)), R(d / 2), R(d)];
      return { pre: pre, what: "지면으로부터 연까지의 높이", fig: f.render({ w: 56 }), ans: ans, rad: 1, u: u, errs: errs,
        s: "(높이) = " + d + " × sin " + th + "° = " + d + " × " + rP(tv("sin", th)) + " = " + rStr(ans) + " (m)" };
    }
    var e = pick([0, 0, 1.5, 1.6]);
    if (mode === "sp") { th = pick([30, 45, 60]); d = ri(2, 12) * pick([3, 5, 10]); if (d > 60) return null; ans = rM(R(d), tv("tan", th)); if (!rIntC(ans)) return null; e = 0; }
    else { th = ri(25, 55); if (th === 30 || th === 45) return null; d = ri(2, 6) * 10; var tval = Q(Math.round(Math.tan(th * D2R) * 100), 100); given = " (단, tan " + th + "° = " + dec(tval) + jo(dec(tval), "으로") + " 계산한다.)"; ans = qa(qm(Q(d), tval), Q(Math.round(e * 10), 10)); }
    var hgt = d * Math.tan(th * D2R), K = 46 / Math.max(d, hgt + e), C = [0, e * K], Bp = [d * K, e * K], A = [d * K, (hgt + e) * K], G0 = [d * K, 0];
    f.seg([-6, 0], [d * K + 10, 0]).seg(G0, A, { w: 1.6 }).seg(C, A).seg(C, Bp, { dash: 1 }).ang(A, Bp, C, "", { right: 1 }).ang(A, C, Bp, dg(th));
    if (e) { f.seg([0, 0], C, { w: 1.4 }); f.text([-2, e * K / 2], e + " m", { dx: -12 }); }
    names(f, [[A, "A", 0], [C, "C", 180], [Bp, e ? "B" : "B", 315]]);
    f.side(C, Bp, d + " m", { away: A });
    pre = "그림과 같이 " + obj + "에서 " + d + " m 떨어진 지점 C에서 " + obj + "의 꼭대기 A를 올려다본 각의 크기가 " + th + "°였다." + (e ? " 눈의 높이가 " + e + " m일 때," : "") + given + " ";
    if (mode === "sp") { errs = [rM(R(d), tv("sin", th)), rM(R(d), tv("cos", th)), rDiv(R(d), tv("tan", th)), rM(R(d), tv("tan", 90 - th))];
      return { pre: pre, what: obj + "의 높이", wq: pre + obj + "의 높이를 구하세요.", fig: f.render({ w: 56 }), ans: ans, rad: 1, u: u, errs: errs,
        s: "△ABC에서 AB = " + d + " × tan " + th + "° = " + d + " × " + rP(tv("tan", th)) + " = " + rStr(ans) + " (m)" }; }
    var base = qm(Q(d), Q(Math.round(Math.tan(th * D2R) * 100), 100));
    errs = [base, qa(base, Q(2 * Math.round(e * 10), 10)), qm(Q(d), Q(Math.round(Math.sin(th * D2R) * 100), 100)), qa(qm(Q(d), Q(Math.round(Math.sin(th * D2R) * 100), 100)), Q(Math.round(e * 10), 10)), qa(ans, Q(1))];
    return { pre: pre, what: obj + "의 높이", wq: pre + obj + "의 높이를 구하세요.", fig: f.render({ w: 56 }), ans: ans, dec: 1, u: u, errs: errs,
      s: "AB = " + d + " × tan " + th + "° = " + d + " × " + dec(Q(Math.round(Math.tan(th * D2R) * 100), 100)) + " = " + dec(base) + " (m)" + (e ? "이므로 (" + obj + "의 높이) = " + dec(base) + " + " + e + " = " + dec(ans) + " (m)" : "") };
  }); }
  // 두 각을 알 때 높이 (안쪽 수선, 바깥쪽 두 지점)
  function r_two() { return retry(function () {
    var mode = pick(["in", "out"]), f = G.fig(), b, c, n, h, s, errs, pre;
    if (mode === "in") {
      var pr = pick([[45, 60], [60, 45], [30, 45], [45, 30], [30, 60], [60, 30], [45, 45]]); b = pr[0]; c = pr[1]; n = ri(2, 12) * pick([1, 2]);
      h = rDiv(R(n), rA(cot(b), cot(c))); if (!h || !rIntC(h) || Object.keys(h).length > 2) return null;
      var hv = rV(h), Bx = hv * rV(cot(b)), K = 50 / n, B = [0, 0], Cp = [n * K, 0], Hp = [Bx * K, 0], A = [Bx * K, hv * K];
      f.poly([A, B, Cp]).seg(A, Hp, { dash: 1 }).ang(A, Hp, Cp, "", { right: 1 }).ang(A, B, Cp, dg(b)).ang(A, Cp, B, dg(c));
      names(f, [[A, "A", 90], [B, "B", 210], [Cp, "C", 330], [Hp, "H", 270]]); f.side(B, Cp, n + " cm", { away: A, k: "BC" });
      errs = [R(Q(n, 2)), rM(R(n), rA(tv("tan", b), tv("tan", c))), Object.keys(rS(cot(b), cot(c))).length ? rDiv(R(n), rS(cot(b), cot(c))) : null, rDiv(R(n), rA(tv("tan", b), tv("tan", c))), rM(R(n), tv("tan", b))];
      var sL = "AH = h라 하면 BH = " + (b === 45 ? "h" : FE("h", "tan " + b + "°") + " = " + rStr(cot(b)).replace(/^1$/, "") + "h") + ", CH = " + (c === 45 ? "h" : FE("h", "tan " + c + "°") + " = " + rStr(cot(c)) + "h");
      return { pre: "그림과 같은 △ABC에서 AH ⊥ BC이고 BC = " + n + " cm, ∠B = " + b + "°, ∠C = " + c + "°일 때, ", what: "AH의 길이", fig: f.render({ w: 60 }), ans: h, rad: 1, u: " cm", errs: errs,
        s: sL + "<br>BH + CH = " + n + "이므로 " + rP(rA(cot(b), cot(c))) + "h = " + n + " → h = " + rStr(h) + " (cm)",
        steps: [["AH = h로 놓고 BH, CH를 h로 나타내기", sL.replace(/<br>/g, "")], ["식을 세워 h 구하기", rP(rA(cot(b), cot(c))) + "h = " + n + " → h = " + rStr(h) + " (cm)"]] };
    }
    var pr2 = pick([[30, 60], [30, 45], [45, 60]]); var dd = pr2[0], bb = pr2[1]; n = ri(2, 12) * pick([1, 2]);
    h = rDiv(R(n), rS(cot(dd), cot(bb))); if (!h || !rIntC(h)) return null;
    var hv2 = rV(h), Cx = 0, Bx2 = -hv2 * rV(cot(bb)), Dx = -hv2 * rV(cot(dd)), K2 = 56 / Math.max(-Dx, hv2);
    var Ap = [0, hv2 * K2], C2 = [0, 0], B2 = [Bx2 * K2, 0], D2 = [Dx * K2, 0];
    f.seg(D2, C2).seg(Ap, C2).seg(Ap, D2).seg(Ap, B2).ang(Ap, C2, B2, "", { right: 1 }).ang(Ap, D2, C2, dg(dd)).ang(Ap, B2, C2, dg(bb));
    names(f, [[Ap, "A", 90], [C2, "C", 315], [B2, "B", 270], [D2, "D", 210]]); f.side(D2, B2, n + " cm", { away: Ap, k: "DB" });
    errs = [rDiv(R(n), rA(cot(dd), cot(bb))), rM(R(n), tv("tan", bb)), rM(R(n), tv("tan", dd)), rM(R(n), rS(tv("tan", bb), tv("tan", dd)))];
    var sL2 = "AC = h라 하면 DC = " + rStr(cot(dd)).replace(/^1$/, "") + "h, BC = " + rStr(cot(bb)).replace(/^1$/, "") + "h";
    return { pre: "그림과 같이 ∠C = 90°인 △ABC의 변 CB의 연장선 위에 점 D를 잡았다. DB = " + n + " cm, ∠D = " + dd + "°, ∠ABC = " + bb + "°일 때, ", what: "AC의 길이", fig: f.render({ w: 62 }), ans: h, rad: 1, u: " cm", errs: errs,
      s: sL2 + "<br>DC − BC = " + n + "이므로 " + rP(rS(cot(dd), cot(bb))) + "h = " + n + " → h = " + rStr(h) + " (cm)",
      steps: [["AC = h로 놓고 DC, BC를 h로 나타내기", sL2], ["식을 세워 h 구하기", rP(rS(cot(dd), cot(bb))) + "h = " + n + " → h = " + rStr(h) + " (cm)"]] };
  }); }
  // 일반 삼각형의 변의 길이 (수선을 그어 직각삼각형으로)
  function r_side() { return retry(function () {
    var mode = pick(["s60", "s120", "s45", "a3045", "a4560"]), f = G.fig(), A, B = [0, 0], C, ask, ans, s, steps, errs, pre, K;
    if (mode === "s60" || mode === "s120") {
      var cc = ri(2, 10), aa = ri(3, 12), big = mode === "s120", Bang = big ? 120 : 60; if (cc === aa || (!big && Math.abs(cc - aa) < 2)) return null;
      var a2 = aa * aa + cc * cc + (big ? cc * aa : -cc * aa); ans = rSqrt(Q(a2));
      var hh = rM(R(cc), tv("sin", 60)), bh = Q(cc, 2), ch = big ? qa(Q(aa), bh) : qa(Q(aa), Q(-cc, 2));
      K = 50 / Math.max(aa + (big ? cc / 2 : 0), cc); C = [aa * K, 0]; A = G.polar(B, cc * K, Bang);
      var Hp = [A[0], 0]; f.poly([A, B, C]).seg(A, Hp, { dash: 1 }).ang(A, Hp, C, "", { right: 1 }).ang(A, B, C, dg(Bang)); if (big) f.seg(Hp, B, { dash: 1 });
      names(f, [[A, "A", 90], [B, "B", big ? 300 : 210], [C, "C", 330], [Hp, "H", 270]]); f.side(A, B, cc + " cm", { k: "AB", away: C }).side(B, C, aa + " cm", { k: "BC", away: A });
      pre = "그림과 같은 △ABC에서 AB = " + cc + " cm, BC = " + aa + " cm, ∠B = " + Bang + "°이다. 꼭짓점 A에서 " + (big ? "BC의 연장선" : "BC") + "에 내린 수선의 발을 H라 할 때, ";
      var sH = "AH = " + cc + " × sin " + (big ? "60" : "60") + "° = " + rStr(hh) + ", BH = " + cc + " × cos 60° = " + F(bh) + (big ? "<br>(∠ABH = 180° − 120° = 60°)" : "");
      var sC = "CH = " + (big ? aa + " + " + F(bh) : aa + " " + M + " " + F(bh)) + " = " + F(ch);
      s = sH + "<br>" + sC + "<br>AC = √((" + rStr(hh) + ")² + (" + F(ch) + ")²) = " + rStr(ans) + " (cm)";
      steps = [["AH, BH의 길이 구하기", sH.replace("<br>", " ")], ["CH의 길이 구하기", sC], ["AC의 길이 구하기", "AC = √(AH² + CH²) = " + rStr(ans) + " (cm)"]];
      errs = [rSqrt(Q(aa * aa + cc * cc)), rSqrt(Q(aa * aa + cc * cc + (big ? -cc * aa : cc * aa))), R(aa - cc > 0 ? aa - cc : aa + 1), rSqrt(Q(Math.abs(aa * aa - cc * cc) || 2))];
      return { pre: pre, what: "AC의 길이", fig: f.render({ w: 60 }), ans: ans, rad: 1, u: " cm", errs: errs, s: s, steps: steps };
    }
    if (mode === "s45") {
      var k = ri(2, 8), a1 = ri(k + 2, k + 9); ans = rSqrt(Q(k * k + (a1 - k) * (a1 - k)));
      K = 50 / a1; C = [a1 * K, 0]; A = [k * K, k * K]; var H1 = [k * K, 0];
      f.poly([A, B, C]).seg(A, H1, { dash: 1 }).ang(A, H1, C, "", { right: 1 }).ang(A, B, C, "45°");
      names(f, [[A, "A", 90], [B, "B", 210], [C, "C", 330], [H1, "H", 270]]); f.side(A, B, k + "√2 cm", { k: "AB", away: C }).side(B, C, a1 + " cm", { k: "BC", away: A });
      var sh = "AH = " + k + rt(2) + " × sin 45° = " + k + ", BH = " + k + rt(2) + " × cos 45° = " + k;
      s = sh + "<br>CH = " + a1 + " " + M + " " + k + " = " + (a1 - k) + "<br>AC = √(" + k + "² + " + (a1 - k) + "²) = " + rStr(ans) + " (cm)";
      return { pre: "그림과 같은 △ABC에서 AB = " + k + rt(2) + " cm, BC = " + a1 + " cm, ∠B = 45°이고 AH ⊥ BC일 때, ", what: "AC의 길이", fig: f.render({ w: 60 }), ans: ans, rad: 1, u: " cm",
        errs: [rSqrt(Q(2 * k * k + a1 * a1)), R(a1 - k), rSqrt(Q(k * k + a1 * a1)), rSqrt(Q(2 * k * k + (a1 - k) * (a1 - k)))], s: s,
        steps: [["AH, BH의 길이 구하기", sh], ["CH의 길이 구하기", "CH = " + a1 + " " + M + " " + k + " = " + (a1 - k)], ["AC의 길이 구하기", "AC = √(" + k + "² + " + (a1 - k) + "²) = " + rStr(ans) + " (cm)"]] };
    }
    var kk = ri(2, 8), b0, c0, hS, bhS, chS;
    if (mode === "a3045") { b0 = 30; c0 = 45; hS = R(kk); bhS = R(kk, 3); chS = R(kk); pre = "그림과 같은 △ABC에서 AB = " + 2 * kk + " cm, ∠B = 30°, ∠C = 45°일 때, "; }
    else { b0 = 45; c0 = 60; hS = R(kk, 3); bhS = R(kk, 3); chS = R(kk); pre = "그림과 같은 △ABC에서 AC = " + 2 * kk + " cm, ∠B = 45°, ∠C = 60°일 때, "; }
    var bc = rA(bhS, chS), hv = rV(hS); K = 50 / rV(bc); C = [rV(bc) * K, 0]; A = [rV(bhS) * K, hv * K]; var H2 = [A[0], 0];
    f.poly([A, B, C]).seg(A, H2, { dash: 1 }).ang(A, H2, C, "", { right: 1 }).ang(A, B, C, dg(b0)).ang(A, C, B, dg(c0));
    names(f, [[A, "A", 90], [B, "B", 210], [C, "C", 330], [H2, "H", 270]]);
    if (mode === "a3045") f.side(A, B, 2 * kk + " cm", { k: "AB", away: C }); else f.side(A, C, 2 * kk + " cm", { k: "CA", away: B });
    ask = pick(["BC", "other"]);
    var gS = mode === "a3045" ? "AB" : "AC", oS = mode === "a3045" ? "AC" : "AB", other = mode === "a3045" ? R(kk, 2) : R(kk, 6);
    var s1 = mode === "a3045" ? "꼭짓점 A에서 BC에 수선 AH를 그으면 AH = " + 2 * kk + " × sin 30° = " + kk + ", BH = " + 2 * kk + " × cos 30° = " + rStr(bhS) + ", CH = AH = " + kk
      : "꼭짓점 A에서 BC에 수선 AH를 그으면 AH = " + 2 * kk + " × sin 60° = " + rStr(hS) + ", CH = " + 2 * kk + " × cos 60° = " + kk + ", BH = AH = " + rStr(hS);
    if (ask === "BC") { ans = bc; s = s1 + "<br>BC = BH + CH = " + rStr(bc) + " (cm)"; errs = [R(3 * kk), rA(bhS, bhS), rA(chS, chS), rA(other, chS), rA(hS, hS)]; }
    else { ans = other; s = s1 + "<br>" + oS + " = " + (mode === "a3045" ? FE("AH", "sin 45°") + " = " + kk + rt(2) : FE("AH", "sin 45°") + " = " + rStr(hS) + " ÷ " + rP(tv("sin", 45)) + " = " + rStr(other)) + " (cm)"; errs = [R(2 * kk), rM(hS, R(1)), R(kk, 3), R(kk), rA(bhS, chS)]; ask = oS; }
    return { pre: pre, what: ask + "의 길이", fig: f.render({ w: 60 }), ans: ans, rad: 1, u: " cm", errs: errs, s: s,
      steps: [["수선 AH를 긋고 AH, BH, CH 구하기", s1.replace("꼭짓점 A에서 BC에 수선 AH를 그으면 ", "")], [ask + "의 길이 구하기", s.split("<br>")[1]]] };
  }); }
  // 삼각형·평행사변형의 넓이
  function r_area(lvl) { return retry(function () {
    var mode = lvl ? pick(["tri", "para", "rev", "quad", "tri"]) : pick(["tri", "tri", "para"]), th = lvl ? pick([30, 45, 60, 120, 135, 150]) : pick([30, 45, 60, 120, 150]), f = G.fig();
    var sv = th > 90 ? tv("sin", 180 - th) : tv("sin", th), sNote = th > 90 ? "sin (180° " + M + " " + th + "°) = sin " + (180 - th) + "°" : "sin " + th + "°";
    var a = ri(3, 12), b = ri(3, 12), ans, s, errs, pre, K;
    if (mode === "quad") {
      var p = ri(4, 12), q = ri(4, 12), t = 0.4 + Math.random() * 0.2, u2 = 0.35 + Math.random() * 0.3; K = 50 / Math.max(p, q);
      var Ac = [0, 0], Cc = [p * K, 0], Pp = [p * K * t, 0], Bq = G.add(Pp, G.mul(G.dir(180 + th), q * K * u2)), Dq = G.add(Pp, G.mul(G.dir(th), q * K * (1 - u2)));
      f.poly([Ac, Bq, Cc, Dq]).seg(Ac, Cc).seg(Bq, Dq).ang(Cc, Pp, Dq, dg(th));
      names(f, [[Ac, "A", 180], [Bq, "B", 270], [Cc, "C", 0], [Dq, "D", 90]]);
      if (!triOK(Ac, Bq, Cc, 12) || !triOK(Ac, Dq, Cc, 12)) return null;
      ans = rM(R(Q(p * q, 2)), sv);
      return { pre: "그림과 같은 사각형 ABCD에서 두 대각선의 길이가 AC = " + p + " cm, BD = " + q + " cm이고 두 대각선이 이루는 각의 크기가 " + th + "°일 때, ", what: "사각형 ABCD의 넓이", fig: f.render({ w: 56 }), ans: ans, rad: 1, u: " cm²",
        errs: [rM(R(p * q), sv), rM(R(Q(p * q, 2)), th > 90 ? tv("cos", 180 - th) : tv("cos", th)), R(Q(p * q, 2)), rM(R(Q(p * q, 4)), sv)],
        s: "(사각형 ABCD의 넓이) = " + FE(1, 2) + " × " + p + " × " + q + " × " + sNote + " = " + FE(1, 2) + " × " + p + " × " + q + " × " + rP(sv) + " = " + rStr(ans) + " (cm²)" };
    }
    K = 50 / Math.max(a + b * 0.8, b);
    var Bv = [0, 0], Cv = [a * K, 0], Av = G.polar(Bv, b * K, th);
    if (mode === "para") {
      var Dv = G.add(Av, [a * K, 0]); f.poly([Av, Bv, Cv, Dv]).ang(Av, Bv, Cv, dg(th)); names(f, [[Av, "A", 135], [Bv, "B", 225], [Cv, "C", 315], [Dv, "D", 45]]);
      f.side(Av, Bv, b + " cm", { k: "AB", away: Cv }).side(Bv, Cv, a + " cm", { k: "BC", away: Av });
      ans = rM(R(a * b), sv);
      return { pre: "그림과 같은 평행사변형 ABCD에서 ", what: "평행사변형 ABCD의 넓이", fig: f.render({ w: 60 }), ans: ans, rad: 1, u: " cm²",
        errs: [rM(R(Q(a * b, 2)), sv), R(a * b), rM(R(a * b), th > 90 ? tv("cos", 180 - th) : tv("cos", th)), rM(R(2 * a * b), sv)],
        s: "(넓이) = " + a + " × " + b + " × " + sNote + " = " + a + " × " + b + " × " + rP(sv) + " = " + rStr(ans) + " (cm²)" };
    }
    f.poly([Av, Bv, Cv]).ang(Av, Bv, Cv, dg(th)); names(f, [[Av, "A", 90], [Bv, "B", 225], [Cv, "C", 315]]);
    if (!triOK(Av, Bv, Cv, 12)) return null;
    ans = rM(R(Q(a * b, 2)), sv);
    if (mode === "rev") {
      if (!rIntC(ans) && Object.keys(ans)[0] !== "1") return null;
      f.side(Av, Bv, "x cm", { k: "AB", away: Cv }).side(Bv, Cv, a + " cm", { k: "BC", away: Av });
      return { pre: "그림과 같은 △ABC의 넓이가 " + rStr(ans) + " cm²일 때, ", what: "x의 값", fig: f.render({ w: 60 }), ans: R(b), rad: 1, u: "", x: 1,
        errs: [R(2 * b), R(Q(b, 2)), rM(R(b), sv), R(b + 1), R(b - 1 > 0 ? b - 1 : b + 2)],
        s: FE(1, 2) + " × " + a + " × x × " + sNote + " = " + rStr(ans) + " → " + FE(1, 2) + " × " + a + " × x × " + rP(sv) + " = " + rStr(ans) + " → x = " + b,
        steps: [["넓이를 x로 나타내 식 세우기", FE(1, 2) + " × " + a + " × x × " + sNote + " = " + rStr(ans)], ["x의 값 구하기", (rStr(rM(R(Q(a, 2)), sv)) === "1" ? "" : rP(rM(R(Q(a, 2)), sv))) + "x = " + rStr(ans) + " → x = " + b]] };
    }
    f.side(Av, Bv, b + " cm", { k: "AB", away: Cv }).side(Bv, Cv, a + " cm", { k: "BC", away: Av });
    return { pre: "그림과 같은 △ABC에서 ", what: "△ABC의 넓이", fig: f.render({ w: 60 }), ans: ans, rad: 1, u: " cm²",
      errs: [rM(R(a * b), sv), R(Q(a * b, 2)), rM(R(Q(a * b, 2)), th > 90 ? tv("cos", 180 - th) : tv("cos", th)), rM(R(Q(a * b, 4)), sv)],
      s: "(△ABC의 넓이) = " + FE(1, 2) + " × " + b + " × " + a + " × " + sNote + " = " + FE(1, 2) + " × " + b + " × " + a + " × " + rP(sv) + " = " + rStr(ans) + " (cm²)" };
  }); }
  // 직선이 x축의 양의 방향과 이루는 각과 기울기
  function eqStr(m, b) { // y = mx + b (m: 근호 수, b: 정수 또는 근호 수)
    var ms = rStr(m), bs = Object.keys(b).length ? rStr(b) : "", neg = bs.charAt(0) === M;
    var mx = ms === "1" ? "x" : ms + "x";
    return "y = " + mx + (bs ? (neg ? " " + M + " " + bs.slice(1) : " + " + bs) : "");
  }
  function r_line() { return retry(function () {
    var th = pick([30, 45, 60]), m = tv("tan", th), mode = pick(["yint", "xint"]), b, s, pre, k;
    if (mode === "yint") { k = pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]); b = R(k); pre = "y절편이 " + num(k) + "이고 x축의 양의 방향과 이루는 각의 크기가 " + th + "°인 "; s = "기울기는 tan " + th + "° = " + rStr(m) + ", y절편은 " + num(k) + "이므로 " + eqStr(m, b); }
    else { k = pick([-6, -4, -3, -2, 2, 3, 4, 6]); b = rM(rN(m), R(k)); pre = "x절편이 " + num(k) + "이고 x축의 양의 방향과 이루는 각의 크기가 " + th + "°인 "; s = "기울기는 tan " + th + "° = " + rStr(m) + "이므로 y = " + (rStr(m) === "1" ? "" : rStr(m)) + "x + b에 점 (" + num(k) + ", 0)을 대입하면 b = " + rStr(b) + "<br>따라서 " + eqStr(m, b); }
    var right = eqStr(m, b), wr = [];
    [30, 45, 60].forEach(function (t) { if (t !== th) wr.push(eqStr(tv("tan", t), mode === "yint" ? b : rM(rN(tv("tan", t)), R(k)))); });
    wr.push(eqStr(m, rN(b))); wr.push(eqStr(tv("sin", th), b)); wr.push(eqStr(tv("cos", th), b));
    if (mode === "xint") wr.push(eqStr(m, R(k))); else wr.push(eqStr(m, rM(rN(m), R(k))));
    return { pre: pre, what: "직선의 방정식", wq: pre + "직선의 방정식을 y = ax + b 꼴로 쓰세요.", fig: "", str: 1, ansS: right, wrongS: wr, ans: 0, u: "", s: s };
  }); }
  // 닮음을 이용한 삼각비 (∠A = 90°, AH ⊥ BC)
  function r_sim() { return retry(function () {
    var T = rtSides(pick(["trip", "trip", "legs"])); if (!T) return null;
    // ∠A = 90°: 두 변 AB = p, AC = q (빗변 BC)
    var p2 = T.a2, q2 = T.b2, bc2 = T.c2; if (Math.max(p2, q2) / Math.min(p2, q2) > 5) return null;
    var p = Math.sqrt(p2), q = Math.sqrt(q2), bc = Math.sqrt(bc2), K = 56 / bc;
    var B = [0, 0], C = [bc * K, 0], Hx = p2 / bc, A = [Hx * K, p * q / bc * K], Hp = [Hx * K, 0], f = G.fig();
    f.poly([A, B, C]).seg(A, Hp).ang(B, A, C, "", { right: 1 }).ang(A, Hp, C, "", { right: 1 }).ang(B, A, Hp, "x");
    names(f, [[A, "A", 90], [B, "B", 210], [C, "C", 330], [Hp, "H", 270]]);
    var giv = T.given, LAB = { a: ["AB", B, A, C], b: ["AC", A, C, B], c: ["BC", B, C, A] };
    giv.forEach(function (k) { var L = LAB[k]; f.side(L[1], L[2], (k === "a" ? p : k === "b" ? q : bc) + " cm", { k: L[0], away: L[3] }); });
    var fn = pick(["sin", "cos", "tan"]), ans = fn === "sin" ? ratio(p2, bc2) : fn === "cos" ? ratio(q2, bc2) : ratio(p2, q2);
    var errs = [ratio(q2, bc2), ratio(p2, bc2), ratio(p2, q2), ratio(q2, p2), ratio(bc2, p2)];
    var miss = giv.indexOf("c") < 0 ? "BC = √(" + p + "² + " + q + "²) = " + rStr(lenS(bc2)) : giv.indexOf("a") < 0 ? "AB = √(" + bc + "² " + M + " " + q + "²) = " + rStr(lenS(p2)) : "AC = √(" + bc + "² " + M + " " + p + "²) = " + rStr(lenS(q2));
    var fr = fn === "sin" ? FE("AB", "BC") : fn === "cos" ? FE("AC", "BC") : FE("AB", "AC");
    return { pre: "그림과 같이 ∠A = 90°인 직각삼각형 ABC의 꼭짓점 A에서 BC에 내린 수선의 발을 H라 하고 ∠BAH = x라 할 때, ", what: fn + " x의 값", fig: f.render({ w: 60 }), ans: ans, rad: 1, u: "", errs: errs,
      s: "△ABC ∽ △HBA (AA 닮음)이므로 ∠x = ∠BAH = ∠C<br>" + miss + "이므로 " + fn + " x = " + fn + " C = " + fr + " = " + rStr(ans),
      steps: [["∠x와 크기가 같은 각 찾기", "∠B는 공통, ∠BHA = ∠BAC = 90°이므로 △ABC ∽ △HBA → ∠x = ∠C"], ["빠진 변의 길이 구하기", miss], [fn + " x의 값 구하기", fn + " x = " + fn + " C = " + fr + " = " + rStr(ans)]] };
  }); }
  Object.assign(S, { r_def: r_def, r_def1: function () { return r_def(1); }, r_one: r_one, r_one1: function () { return r_one(1); }, r_sp: r_sp, r_sp1: function () { return r_sp(1); }, r_sp2: function () { return r_sp(2); },
    r_spx: r_spx, r_spx1: function () { return r_spx(1); }, r_spang: r_spang, r_table: r_table, r_unit: r_unit, r_height: r_height, r_two: r_two, r_side: r_side,
    r_area: r_area, r_area1: function () { return r_area(1); }, r_line: r_line, r_sim: r_sim });

  /* ================= 원의 성질 ================= */
  var CT = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [12, 16, 20], [7, 24, 25]];
  function circ(f, O, r, noO, od) { f.circle(O, r); if (!noO) { f.dot(O); f.name(O, "O", { dir: od === undefined ? 90 : od, off: 5 }); } return f; }
  function thin(d) { return d < 32 ? { out: 1 } : {}; } // 좁은 각은 글자를 꼭짓점 바깥에
  function onC(O, r, d) { return G.polar(O, r, d); }
  function lenR(v2) { return isSq(v2) ? R(Math.sqrt(v2)) : lenS(v2); }
  // 현의 수직이등분선
  function c_chord(lvl) { return retry(function () {
    var mode = lvl ? pick(["ch", "r", "sag", "sag"]) : pick(["ch", "ch", "r"]), f = G.fig(), O = [0, 0], r, d, h, ans, s, errs, steps;
    if (mode === "sag") {
      var hh = ri(3, 12), t = ri(2, 8); if (t >= hh || t * 2 < hh) return null; var rq = Q(hh * hh + t * t, 2 * t); r = qv(rq); if (rq[1] > 4 || r > 3 * hh) return null;
      var K = 36 / r, A = [-hh * K, -(r - t) * K], B = [hh * K, A[1]], Mp = [0, A[1]], C = [0, -r * K];
      // 깨진 접시: 원의 일부(호)만 실선, 나머지는 점선
      var ha = G.heading(O, A), hb = G.heading(O, B);
      if (hb < ha) hb += 360; f.arc(O, r * K, ha, hb).seg(A, B).seg(C, Mp).ang(C, Mp, B, "", { right: 1 });
      f.arc(O, r * K, hb, ha + 360, { dash: 1, col: "#999" });
      names(f, [[A, "A", 180], [B, "B", 0], [C, "C", 270], [Mp, "M", 45]]);
      f.side(A, Mp, hh + " cm", { k: "AM", away: C }).side(C, Mp, t + " cm", { k: "CM", away: A });
      ans = rq;
      return { pre: "그림은 원 모양의 접시의 일부분이다. 현 AB의 중점 M에 대하여 CM ⊥ AB이고 AM = " + hh + " cm, CM = " + t + " cm일 때, ", what: "이 접시의 반지름의 길이", fig: f.render({ w: 56 }), ans: ans, u: " cm",
        errs: [Q(hh * hh, t), Q(hh + t, 1), Q(hh * hh + t * t, t), Q(hh * hh - t * t > 0 ? hh * hh - t * t : hh, 2 * t), Q(hh, 1)],
        s: "CM의 연장선은 원의 중심 O를 지나요. 반지름을 r cm라 하면 OM = r " + M + " " + t + "이고 △AOM에서 r² = " + hh + "² + (r " + M + " " + t + ")² → " + 2 * t + "r = " + (hh * hh + t * t) + " → r = " + F(rq) + " (cm)",
        steps: [["원의 중심을 지나는 직선과 직각삼각형 찾기", "현의 수직이등분선은 원의 중심 O를 지나므로 반지름을 r라 하면 OA = r, OM = r " + M + " " + t], ["피타고라스 정리로 식 세우기", "r² = " + hh + "² + (r " + M + " " + t + ")²"], ["r 구하기", 2 * t + "r = " + (hh * hh + t * t) + " → r = " + F(rq) + " (cm)"]] };
    }
    var tr = pick(CT), useT = !lvl || ri(0, 1); r = useT ? tr[2] : ri(4, 11); d = useT ? tr[ri(0, 1)] : ri(1, r - 1);
    var h2 = r * r - d * d; h = Math.sqrt(h2); if (d / r > 0.65 || d / r < 0.25) return null; // 현 아래에 길이 글자가 들어갈 자리
    var K = 36 / r, A = [-h * K, -d * K], B = [h * K, -d * K], Mp = [0, -d * K];
    circ(f, O, r * K); f.seg(A, B).seg(O, A).seg(O, Mp).ang(O, Mp, B, "", { right: 1 });
    names(f, [[A, "A", 200], [B, "B", 340], [Mp, "M", 270]]);
    if (mode === "ch") {
      f.side(O, A, r + " cm", { k: "OA", away: B }).side(O, Mp, d + " cm", { k: "OM", away: A });
      ans = rM(R(2), lenR(h2));
      return { pre: "그림과 같이 반지름의 길이가 " + r + " cm인 원 O에서 OM ⊥ AB이고 OM = " + d + " cm일 때, ", what: "AB의 길이", fig: f.render({ w: 50 }), ans: ans, rad: 1, u: " cm",
        errs: [lenR(h2), rM(R(2), lenR(r * r + d * d)), lenR(r * r + d * d), R(2 * (r - d)), R(r + d)],
        s: "△OAM에서 AM = √(" + r + "² " + M + " " + d + "²) = " + rStr(lenR(h2)) + "이고, 원의 중심에서 현에 내린 수선은 현을 이등분하므로 AB = 2AM = " + rStr(ans) + " (cm)",
        steps: [["AM의 길이 구하기", "AM = √(" + r + "² " + M + " " + d + "²) = " + rStr(lenR(h2))], ["AB의 길이 구하기", "OM ⊥ AB이면 AM = BM이므로 AB = 2AM = " + rStr(ans) + " (cm)"]] };
    }
    if (!isSq(h2)) return null;
    f.side(A, B, 2 * h + " cm", { k: "AB", away: O }).side(O, Mp, d + " cm", { k: "OM", away: A });
    ans = R(r);
    return { pre: "그림과 같이 원 O에서 OM ⊥ AB이고 AB = " + 2 * h + " cm, OM = " + d + " cm일 때, ", what: "원 O의 반지름의 길이", fig: f.render({ w: 50 }), ans: ans, rad: 1, u: " cm",
      errs: [lenR(4 * h2 + d * d), R(h + d), lenR(h2 - d * d > 0 ? h2 - d * d : h2 + 1), R(2 * h), lenR(h2 + d * d + 1)],
      s: "원의 중심에서 현에 내린 수선은 현을 이등분하므로 AM = " + h + " cm<br>△OAM에서 OA = √(" + h + "² + " + d + "²) = " + r + " (cm)",
      steps: [["AM의 길이 구하기", "OM ⊥ AB이므로 AM = " + FE(1, 2) + "AB = " + h], ["반지름 OA 구하기", "OA = √(" + h + "² + " + d + "²) = " + r + " (cm)"]] };
  }); }
  // 중심에서 같은 거리에 있는 두 현
  function c_eq(lvl) { return retry(function () {
    var mode = lvl ? pick(["ang", "ang", "len2"]) : pick(["len", "ang"]), f = G.fig(), O = [0, 0], Rr = 36;
    if (mode === "ang") {
      var b = ri(10, 14) * 5, a = 180 - 2 * b;
      // 꼭지각 A가 위, 원 위의 세 점 (중심각 2∠C, 2∠B, 2∠A)
      var A = onC(O, Rr, 90), B = onC(O, Rr, 90 + 2 * b), C = onC(O, Rr, 90 - 2 * b), Mp = G.lerp(A, B, 0.5), Np = G.lerp(A, C, 0.5);
      circ(f, O, Rr, 0, 270); f.poly([A, B, C]).seg(O, Mp).seg(O, Np).ang(O, Mp, A, "", { right: 1 }).ang(O, Np, A, "", { right: 1 }).tick(O, Mp, 1).tick(O, Np, 1);
      names(f, [[A, "A", 90], [B, "B", 220], [C, "C", 320], [Mp, "M", 160], [Np, "N", 20]]);
      var ask = pick(["A", "B"]), ans, errs, s;
      if (ask === "A") { f.ang(A, B, C, dg(b)).ang(B, A, C, "x"); ans = a; errs = [b, 180 - b, 90 - b, 2 * b > 180 ? b - 10 : 2 * b]; s = "OM = ON이므로 AB = AC, 즉 △ABC는 이등변삼각형이에요.<br>∠C = ∠B = " + b + "°이므로 ∠x = 180° " + M + " 2 × " + b + "° = " + a + "°"; }
      else { f.ang(B, A, C, dg(a)).ang(A, B, C, "x"); ans = b; errs = [a, 180 - a, 90 - a, 2 * a < 180 ? 2 * a : a + 10]; s = "OM = ON이므로 AB = AC, 즉 △ABC는 이등변삼각형이에요.<br>∠x = (180° " + M + " " + a + "°) ÷ 2 = " + b + "°"; }
      return { pre: "그림과 같이 원 O에 내접하는 △ABC에서 OM ⊥ AB, ON ⊥ AC이고 OM = ON일 때, ", what: "∠x의 크기", fig: f.render({ w: 52 }), ans: ans, u: "°", errs: errs, s: s,
        steps: [["△ABC가 어떤 삼각형인지 알기", "원의 중심에서 같은 거리에 있는 두 현의 길이는 같으므로 AB = AC"], ["∠x의 크기 구하기", s.split("<br>")[1]]] };
    }
    var tr = pick(CT), r = tr[2], d = tr[0], h = tr[1], K = Rr / r, t1 = ri(160, 200), t2 = ri(-25, 25);
    // 중심에서 거리 d인 두 현: 수선의 방향이 t1, t2
    function chord(t) { var Mq = G.polar(O, d * K, t), u = G.dir(t + 90); return [G.add(Mq, G.mul(u, h * K)), G.add(Mq, G.mul(u, -h * K)), Mq]; }
    var c1 = chord(t1), c2 = chord(t2); circ(f, O, Rr);
    f.seg(c1[0], c1[1]).seg(c2[0], c2[1]).seg(O, c1[2]).seg(O, c2[2]).ang(O, c1[2], c1[0], "", { right: 1 }).ang(O, c2[2], c2[0], "", { right: 1 }).tick(O, c1[2], 1).tick(O, c2[2], 1);
    names(f, [[c1[0], "A", { from: O }], [c1[1], "B", { from: O }], [c2[0], "C", { from: O }], [c2[1], "D", { from: O }], [c1[2], "M", t1 + 90], [c2[2], "N", t2 + 90]]);
    if (mode === "len") {
      f.side(c1[0], c1[2], h + " cm", { k: "AM", away: O });
      return { pre: "그림과 같이 원 O의 중심에서 두 현 AB, CD에 내린 수선의 발을 각각 M, N이라 하자. OM = ON이고 AM = " + h + " cm일 때, ", what: "CD의 길이", fig: f.render({ w: 50 }), ans: R(2 * h), rad: 1, u: " cm", errs: [R(h), R(4 * h), R(h + d), R(2 * d), R(r)],
        s: "OM ⊥ AB이므로 AB = 2AM = " + 2 * h + " cm이고, 원의 중심에서 같은 거리에 있는 두 현의 길이는 같으므로 CD = AB = " + 2 * h + " (cm)" };
    }
    f.side(O, c1[0], r + " cm", { k: "OA", away: c2[0] }).side(O, c1[2], d + " cm", { k: "OM", away: c1[0] });
    return { pre: "그림과 같이 원 O의 중심에서 두 현 AB, CD에 내린 수선의 발을 각각 M, N이라 하자. OM = ON = " + d + " cm이고 OA = " + r + " cm일 때, ", what: "CD의 길이", fig: f.render({ w: 50 }), ans: R(2 * h), rad: 1, u: " cm", errs: [R(h), R(r + d), R(2 * r), R(2 * d), lenR(r * r + d * d)],
      s: "△OAM에서 AM = √(" + r + "² " + M + " " + d + "²) = " + h + "이므로 AB = 2AM = " + 2 * h + "<br>OM = ON이므로 CD = AB = " + 2 * h + " (cm)",
      steps: [["AM의 길이 구하기", "AM = √(" + r + "² " + M + " " + d + "²) = " + h], ["CD의 길이 구하기", "AB = 2AM = " + 2 * h + ", OM = ON이므로 CD = AB = " + 2 * h + " (cm)"]] };
  }); }
  // 원의 접선 (접선의 길이)
  function c_tan(lvl) { return retry(function () {
    var mode = lvl ? pick(["aob", "pab", "len", "per", "per"]) : pick(["aob", "pab", "len"]), f = G.fig(), O = [0, 0];
    var p = mode === "len" ? 0 : mode === "pab" ? ri(3, 8) * 10 : ri(6, 14) * 5, Rr = 22, PO = Rr / Math.sin((p || 50) / 2 * D2R), r, d, t, K;
    if (mode === "len") { var tr = pick(CT); r = tr[ri(0, 1)]; t = r === tr[0] ? tr[1] : tr[0]; d = tr[2]; if (t / r > 3 || r / t > 2.5) return null; K = Rr / r; PO = d * K; }
    var P = [PO, 0], half = Math.acos(Rr / PO) / D2R, A = onC(O, Rr, half), B = onC(O, Rr, -half);
    circ(f, O, Rr, 0, 180); f.seg(P, A).seg(P, B); // 직각 표시는 반지름을 그린 그림에만
    names(f, [[A, "A", 100], [B, "B", 260], [P, "P", 0]]);
    if (mode === "len") {
      f.seg(O, A).seg(O, P).ang(O, A, P, "", { right: 1 }).side(O, A, r + " cm", { k: "OA", away: P }).side(O, P, d + " cm", { k: "OP", away: B });
      return { pre: "그림에서 PA, PB는 원 O의 접선이고 두 점 A, B는 접점이다. OA = " + r + " cm, OP = " + d + " cm일 때, ", what: "PB의 길이", fig: f.render({ w: 60 }), ans: R(t), rad: 1, u: " cm", errs: [R(d - r), R(d + r), lenR(d * d + r * r), R(r), R(2 * t)],
        s: "∠OAP = 90°이므로 PA = √(" + d + "² " + M + " " + r + "²) = " + t + "이고, 원 밖의 한 점에서 그은 두 접선의 길이는 같으므로 PB = PA = " + t + " (cm)" };
    }
    if (mode === "per") {
      var k = ri(5, 14), tl = Math.sqrt(PO * PO - Rr * Rr), Cang = ri(-25, 25), C = onC(O, Rr, Cang), u = G.dir(Cang + 90), D = G.inter(C, G.add(C, u), P, A), E = G.inter(C, G.add(C, u), P, B);
      f.seg(D, E); names(f, [[C, "C", Cang], [D, "D", 90], [E, "E", 270]]);
      // 그림 배율: PA = k cm
      f.side(P, A, k + " cm", { k: "PA", away: O, t: 0.25 });
      return { pre: "그림에서 PA, PB, DE는 원 O의 접선이고 세 점 A, B, C는 접점이다. PA = " + k + " cm일 때, ", what: "△PDE의 둘레의 길이", fig: f.render({ w: 60 }), ans: R(2 * k), rad: 1, u: " cm", errs: [R(k), R(3 * k), R(Math.round(1.5 * k)), R(4 * k), R(2 * k + 2)],
        s: "DA = DC, EB = EC이므로 (△PDE의 둘레) = PD + DC + CE + EP = PD + DA + BE + EP = PA + PB = 2 × " + k + " = " + 2 * k + " (cm)",
        steps: [["접선의 길이가 같은 것 찾기", "DA = DC, EB = EC, PA = PB"], ["둘레의 길이 구하기", "PD + DE + EP = PA + PB = " + 2 * k + " (cm)"]] };
    }
    f.ang(A, P, B, dg(p));
    if (mode === "aob") { f.seg(O, A).seg(O, B).ang(O, A, P, "", { right: 1 }).ang(O, B, P, "", { right: 1 }).ang(A, O, B, "x");
      return { pre: "그림에서 PA, PB는 원 O의 접선이고 두 점 A, B는 접점이다. ∠APB = " + p + "°일 때, ", what: "∠x의 크기", fig: f.render({ w: 60 }), ans: 180 - p, u: "°", errs: [p, 2 * p < 180 ? 2 * p : p + 10, 90 - p / 2, 360 - 2 * p > 0 && 360 - 2 * p < 180 ? 360 - 2 * p : 90 + p / 2],
        s: "∠OAP = ∠OBP = 90°이므로 사각형 AOBP에서 ∠x = 360° " + M + " (90° + 90° + " + p + "°) = " + (180 - p) + "°" }; }
    f.seg(A, B).ang(B, A, P, "x");
    return { pre: "그림에서 PA, PB는 원 O의 접선이고 두 점 A, B는 접점이다. ∠APB = " + p + "°일 때, ", what: "∠x의 크기", fig: f.render({ w: 60 }), ans: 90 - p / 2, u: "°", errs: [p, 180 - p, p / 2, 90 - p > 0 ? 90 - p : p + 10],
      s: "PA = PB이므로 △PAB는 이등변삼각형이에요. ∠x = (180° " + M + " " + p + "°) ÷ 2 = " + (90 - p / 2) + "°" };
  }); }
  // 삼각형·사각형의 내접원과 접선의 길이
  function c_inc(lvl) { return retry(function () {
    var mode = lvl ? pick(["tri", "quad", "rt", "per"]) : pick(["tri", "quad"]), f = G.fig();
    if (mode === "tri" || mode === "rt") {
      var a, b, c, tr;
      if (mode === "rt") { tr = pick(CT); a = tr[0]; b = tr[1]; c = tr[2]; } else { a = ri(5, 14); b = ri(5, 14); c = ri(5, 14); if (a + b <= c || b + c <= a || a + c <= b || (a + b + c) % 2) return null; }
      var K = 52 / Math.max(a, b, c), x0 = (a * a + c * c - b * b) / (2 * a), y0 = Math.sqrt(c * c - x0 * x0), A = [x0 * K, y0 * K], B = [0, 0], C = [a * K, 0];
      if (mode === "rt") { B = [0, 0]; C = [a * K, 0]; A = [a * K, b * K]; c = tr[2]; }
      if (!triOK(A, B, C, mode === "rt" ? 20 : 28)) return null;
      var la = G.dist(B, C), lb = G.dist(C, A), lc = G.dist(A, B), pp = la + lb + lc, I = [(la * A[0] + lb * B[0] + lc * C[0]) / pp, (la * A[1] + lb * B[1] + lc * C[1]) / pp];
      var D = foot(I, A, B), E = foot(I, B, C), Fp = foot(I, C, A), rr = G.dist(I, E);
      f.poly([A, B, C]).circle(I, rr).dot(I); f.name(I, "O", { dir: 250, off: 5 });
      names(f, [[A, "A", 90], [B, "B", 210], [C, "C", 330], [D, "D", { from: I }], [E, "E", 270], [Fp, "F", { from: I }]]);
      var s2 = (a + b + c) / 2;
      if (mode === "rt") {
        f.ang(A, C, B, "", { right: 1 }).side(B, C, a + " cm", { k: "BC", away: A }).side(C, A, b + " cm", { k: "CA", away: B }).side(A, B, c + " cm", { k: "AB", away: C });
        var rr2 = (a + b - c) / 2;
        return { pre: "그림과 같이 ∠C = 90°인 직각삼각형 ABC에 내접하는 원 O가 세 변과 만나는 점을 각각 D, E, F라 할 때, ", what: "원 O의 반지름의 길이", fig: f.render({ w: 56 }), ans: R(rr2), rad: 1, u: " cm",
          errs: [R(Q(a * b, a + b + c)), R(Q(c, 2)), R(a + b - c), R(rr2 + 1), R(Q(a * b, 2 * c))],
          s: "반지름을 r cm라 하면 사각형 OECF는 정사각형이므로 CE = CF = r<br>BD = BE = " + a + " " + M + " r, AD = AF = " + b + " " + M + " r이고 AB = AD + DB이므로 " + c + " = (" + b + " " + M + " r) + (" + a + " " + M + " r) → r = " + rr2 + " (cm)",
          steps: [["접선의 길이로 AD, BD를 r로 나타내기", "CE = CF = r → BD = BE = " + a + " " + M + " r, AD = AF = " + b + " " + M + " r"], ["식을 세워 r 구하기", c + " = (" + b + " " + M + " r) + (" + a + " " + M + " r) → r = " + rr2 + " (cm)"]] };
      }
      f.side(B, C, a + " cm", { k: "BC", away: A }).side(C, A, b + " cm", { k: "CA", away: B }).side(A, B, c + " cm", { k: "AB", away: C });
      var ask = pick(["AD", "BE", "CF"]), val = { AD: s2 - a, BE: s2 - b, CF: s2 - c }[ask];
      var sol = "AD = AF = x라 하면 BD = BE = " + c + " " + M + " x, CF = CE = " + b + " " + M + " x이고 BE + EC = " + a + "이므로 (" + c + " " + M + " x) + (" + b + " " + M + " x) = " + a + " → x = " + (s2 - a);
      if (ask !== "AD") sol += "<br>따라서 " + (ask === "BE" ? "BE = " + c + " " + M + " " + (s2 - a) : "CF = " + b + " " + M + " " + (s2 - a)) + " = " + val;
      return { pre: "그림과 같이 △ABC의 내접원 O가 세 변 AB, BC, CA와 만나는 점을 각각 D, E, F라 할 때, ", what: ask + "의 길이", fig: f.render({ w: 56 }), ans: R(val), rad: 1, u: " cm",
        errs: [R(s2 - a === val ? s2 - b : s2 - a), R(s2 - c === val ? s2 - b : s2 - c), R(Q(a, 2)), R(Q(b, 2)), R(val + 1)],
        s: sol + " (cm)", steps: [["접선의 길이가 같음을 이용해 식 세우기", "AD = AF = x → BD = BE = " + c + " " + M + " x, CF = CE = " + b + " " + M + " x"], [ask + "의 길이 구하기", sol.replace("AD = AF = x라 하면 BD = BE = " + c + " " + M + " x, CF = CE = " + b + " " + M + " x이고 ", "") + " (cm)"]] };
    }
    // 원에 외접하는 사각형: AB + CD = AD + BC (네 변을 정하고 모양을 맞춰 그려요)
    var aB = ri(6, 14), bC = ri(6, 14), cD = ri(5, 13), dA = aB + cD - bC; if (dA < 4 || dA > 16) return null;
    var beta = ri(65, 110), K2 = 4, B2 = [0, 0], C2 = [bC * K2, 0], A2 = G.polar(B2, aB * K2, beta);
    // D: |C D| = cD, |D A| = dA (위쪽 교점)
    var dAC = G.dist(A2, C2), aa = (cD * cD * K2 * K2 - dA * dA * K2 * K2 + dAC * dAC) / (2 * dAC), hh2 = cD * cD * K2 * K2 - aa * aa; if (hh2 <= 0) return null;
    var ux = G.unit(G.sub(A2, C2)), Pm = G.add(C2, G.mul(ux, aa)), nv = [-ux[1], ux[0]], D1 = G.add(Pm, G.mul(nv, Math.sqrt(hh2))), D2 = G.sub(Pm, G.mul(nv, Math.sqrt(hh2)));
    var D3 = G.dist(D1, B2) > G.dist(D2, B2) ? D1 : D2;
    // 볼록한지, 각이 너무 작지 않은지
    var Ps = [A2, B2, C2, D3], ok = true;
    for (var i = 0; i < 4; i++) { var an = G.angDeg(Ps[(i + 3) % 4], Ps[i], Ps[(i + 1) % 4]); if (an < 50 || an > 140) ok = false; }
    var cr = function (o, a1, b1) { return (a1[0] - o[0]) * (b1[1] - o[1]) - (a1[1] - o[1]) * (b1[0] - o[0]); };
    for (i = 0; i < 4; i++) if (cr(Ps[i], Ps[(i + 1) % 4], Ps[(i + 2) % 4]) * cr(Ps[0], Ps[1], Ps[2]) <= 0) ok = false;
    if (!ok) return null;
    // 내접원의 중심: ∠B, ∠C의 이등분선의 교점
    var bis = function (V, P1, P2) { return G.add(V, G.add(G.unit(G.sub(P1, V)), G.unit(G.sub(P2, V)))); };
    var Ic = G.inter(B2, bis(B2, A2, C2), C2, bis(C2, B2, D3)), r2 = Ic[1];
    var dl = function (P1, P2) { var Fq = foot(Ic, P1, P2); return G.dist(Ic, Fq); };
    if (Math.abs(dl(A2, D3) - r2) > 1e-6 || Math.abs(dl(C2, D3) - r2) > 1e-6) return null;
    f.poly(Ps).circle(Ic, r2).dot(Ic); f.name(Ic, "O", { dir: 250, off: 5 });
    names(f, [[A2, "A", { from: Ic }], [B2, "B", { from: Ic }], [C2, "C", { from: Ic }], [D3, "D", { from: Ic }]]);
    f.side(A2, B2, aB + " cm", { k: "AB", away: Ic }).side(B2, C2, bC + " cm", { k: "BC", away: Ic }).side(C2, D3, cD + " cm", { k: "CD", away: Ic });
    if (mode === "per") {
      f = G.fig(); f.poly(Ps).circle(Ic, r2).dot(Ic); f.name(Ic, "O", { dir: 250, off: 5 }); names(f, [[A2, "A", { from: Ic }], [B2, "B", { from: Ic }], [C2, "C", { from: Ic }], [D3, "D", { from: Ic }]]);
      f.side(A2, B2, aB + " cm", { k: "AB", away: Ic }).side(C2, D3, cD + " cm", { k: "CD", away: Ic });
      return { pre: "그림과 같이 원 O에 외접하는 사각형 ABCD에서 AB = " + aB + " cm, CD = " + cD + " cm일 때, ", what: "사각형 ABCD의 둘레의 길이", fig: f.render({ w: 56 }), ans: R(2 * (aB + cD)), rad: 1, u: " cm",
        errs: [R(aB + cD), R(4 * aB), R(4 * cD), R(2 * (aB + cD) + 2), R(3 * (aB + cD))],
        s: "원에 외접하는 사각형에서 AB + CD = AD + BC이므로 (둘레) = 2(AB + CD) = 2 × " + (aB + cD) + " = " + 2 * (aB + cD) + " (cm)" };
    }
    return { pre: "그림과 같이 사각형 ABCD가 원 O에 외접할 때, ", what: "AD의 길이", fig: f.render({ w: 56 }), ans: R(dA), rad: 1, u: " cm",
      errs: [R(aB + bC - cD > 0 ? aB + bC - cD : dA + 2), R(bC + cD - aB > 0 ? bC + cD - aB : dA + 3), R(dA + 1), R(dA - 1 > 0 ? dA - 1 : dA + 4), R(aB + cD)],
      s: "원에 외접하는 사각형의 두 쌍의 대변의 길이의 합은 같으므로 AB + CD = AD + BC<br>" + aB + " + " + cD + " = AD + " + bC + " → AD = " + dA + " (cm)" };
  }); }
  // 원주각과 중심각
  function c_insc(lvl) { return retry(function () {
    var mode = lvl ? pick(["obt", "obc", "same", "diam", "c2i"]) : pick(["c2i", "i2c", "same", "diam"]), f = G.fig(), O = [0, 0], Rr = 36, a = ri(5, 16) * 5;
    var tB = 270 - a, tC = 270 + a, B = onC(O, Rr, tB), C = onC(O, Rr, tC); // ∠BOC = 2a (아래쪽 호 BC)
    if (a > 75) return null;
    var tA = ri(60, 120), A = onC(O, Rr, tA), ans, errs, s, pre = "그림과 같이 원 O에서 ";
    circ(f, O, Rr);
    if (mode === "c2i" || mode === "i2c") {
      f.seg(A, B).seg(A, C).seg(O, B).seg(O, C); names(f, [[A, "A", tA], [B, "B", tB], [C, "C", tC]]);
      if (mode === "c2i") { f.ang(B, O, C, dg(2 * a)).ang(B, A, C, "x"); ans = a; errs = [2 * a, 180 - a, 90 - a, 180 - 2 * a]; s = "(원주각) = " + FE(1, 2) + " × (중심각)이므로 ∠x = " + FE(1, 2) + " × " + 2 * a + "° = " + a + "°"; }
      else { f.ang(B, A, C, dg(a)).ang(B, O, C, "x"); ans = 2 * a; errs = [a, 180 - a, a / 2, 180 - 2 * a]; s = "(중심각) = 2 × (원주각)이므로 ∠x = 2 × " + a + "° = " + 2 * a + "°"; }
      return { pre: pre, what: "∠x의 크기", fig: f.render({ w: 50 }), ans: ans, u: "°", errs: errs, s: s };
    }
    if (mode === "obt") { // A가 작은 호 BC 위: ∠BAC = 180° − a
      if (a < 35) return null; var tA2 = 270 + ri(-a + 20, a - 20), A2 = onC(O, Rr, tA2);
      f.seg(A2, B).seg(A2, C).seg(O, B).seg(O, C).ang(B, O, C, dg(2 * a)).ang(B, A2, C, "x"); names(f, [[A2, "A", tA2], [B, "B", tB], [C, "C", tC]]);
      return { pre: pre + "점 A가 호 BC 위에 있을 때, ", what: "∠x의 크기", fig: f.render({ w: 50 }), ans: 180 - a, u: "°", errs: [a, 2 * a, 360 - 2 * a < 180 ? 360 - 2 * a : 90 + a, 90 - a > 0 ? 180 - 2 * a > 0 && 180 - 2 * a !== 180 - a ? 180 - 2 * a : 90 - a : a + 10],
        s: "∠BOC = " + 2 * a + "°이므로 점 A를 포함하지 않는 호 BC에 대한 중심각은 360° " + M + " " + 2 * a + "° = " + (360 - 2 * a) + "°<br>∠x = " + FE(1, 2) + " × " + (360 - 2 * a) + "° = " + (180 - a) + "°" };
    }
    if (mode === "obc") {
      f.seg(A, B).seg(A, C).seg(O, B).seg(O, C).seg(B, C).ang(O, B, C, dg(90 - a)).ang(B, A, C, "x"); names(f, [[A, "A", tA], [B, "B", tB], [C, "C", tC]]);
      return { pre: pre, what: "∠x의 크기", fig: f.render({ w: 50 }), ans: a, u: "°", errs: [90 - a, 2 * a, 180 - 2 * a > 0 ? 180 - 2 * a : a + 10, 2 * (90 - a)],
        s: "OB = OC이므로 ∠OCB = ∠OBC = " + (90 - a) + "°, ∠BOC = 180° " + M + " 2 × " + (90 - a) + "° = " + 2 * a + "°<br>∠x = " + FE(1, 2) + " × " + 2 * a + "° = " + a + "°" };
    }
    if (mode === "same") {
      var tD = tA + pick([-1, 1]) * ri(45, 70); if (tD < 25 || tD > 155) return null; var Dp = onC(O, Rr, tD);
      f.seg(A, B).seg(A, C).seg(Dp, B).seg(Dp, C).ang(B, A, C, dg(a)).ang(B, Dp, C, "x"); names(f, [[A, "A", tA], [B, "B", tB], [C, "C", tC], [Dp, "D", tD]]);
      return { pre: pre, what: "∠x의 크기", fig: f.render({ w: 50 }), ans: a, u: "°", errs: [2 * a, 180 - a, 90 - a, a / 2],
        s: "한 호에 대한 원주각의 크기는 모두 같으므로 ∠x = ∠BAC = " + a + "°" };
    }
    // diam: BC가 지름, A는 원 위
    var tb = 180, tc = 0, B3 = onC(O, Rr, tb), C3 = onC(O, Rr, tc), tA3 = ri(40, 140); if (Math.abs(tA3 - 90) < 8) return null; var A3 = onC(O, Rr, tA3), b = (180 - tA3) / 2;
    if (b !== Math.round(b)) return null;
    f.seg(B3, C3).seg(A3, B3).seg(A3, C3).ang(A3, B3, C3, dg(tA3 / 2)).ang(A3, C3, B3, "x"); names(f, [[A3, "A", tA3], [B3, "B", 180], [C3, "C", 0]]);
    return { pre: "그림과 같이 BC가 원 O의 지름일 때, ", what: "∠x의 크기", fig: f.render({ w: 50 }), ans: 90 - tA3 / 2, u: "°", errs: [tA3 / 2, 180 - tA3 / 2, 90, tA3 > 90 ? tA3 / 2 - 10 : 90 + tA3 / 2],
      s: "지름에 대한 원주각은 90°이므로 ∠BAC = 90°<br>∠x = 180° " + M + " (90° + " + tA3 / 2 + "°) = " + (90 - tA3 / 2) + "°" };
  }); }
  // 원주각의 크기와 호의 길이
  function c_arc(lvl) { return retry(function () {
    var mode = lvl ? pick(["ratio", "len", "len"]) : pick(["ratio", "len"]), f = G.fig(), O = [0, 0], Rr = 36;
    if (mode === "ratio") {
      var p = ri(1, 6), q = ri(1, 6), r = ri(1, 6), sm = p + q + r; if (gcd(gcd(p, q), r) !== 1 || (p === q && q === r)) return null;
      var ask = pick(["A", "B", "C"]), opp = { A: q, B: r, C: p }[ask]; // ∠A는 호 BC(q), ∠B는 호 CA(r), ∠C는 호 AB(p)
      if ((180 * opp) % sm) return null; var ans = 180 * opp / sm; if (ans < 25 || 180 * p / sm < 20 || 180 * q / sm < 20 || 180 * r / sm < 20) return null;
      var t0 = ri(80, 130), tA = t0, tB = t0 + 360 * p / sm, tC = tB + 360 * q / sm, A = onC(O, Rr, tA), B = onC(O, Rr, tB), C = onC(O, Rr, tC);
      circ(f, O, Rr, 1); f.poly([A, B, C]); names(f, [[A, "A", tA], [B, "B", tB], [C, "C", tC]]);
      var P3 = { A: [B, A, C], B: [A, B, C], C: [A, C, B] }[ask]; f.ang(P3[0], P3[1], P3[2], "x");
      var arcN = { A: "호 BC", B: "호 CA", C: "호 AB" }[ask];
      return { pre: "그림과 같이 △ABC가 원에 내접하고 호 AB : 호 BC : 호 CA = " + p + " : " + q + " : " + r + "일 때, ", what: "∠x의 크기", fig: f.render({ w: 50 }), ans: ans, u: "°",
        errs: [360 * opp / sm, 180 * p / sm, 180 * q / sm, 180 * r / sm, 90 * opp / sm].filter(function (v) { return v === Math.round(v); }),
        s: "한 원에서 호의 길이는 그 호에 대한 원주각의 크기에 정비례하고, 세 원주각의 합은 180°예요.<br>∠x는 " + arcN + "에 대한 원주각이므로 ∠x = 180° × " + FE(opp, sm) + " = " + ans + "°" };
    }
    // 두 현 AC, BD가 만나는 그림: 호 AD에 대한 원주각 ∠ABD, 호 BC에 대한 원주각 ∠BDC
    var a = ri(3, 8) * 5, k = pick([2, 3, 4]), L1 = ri(2, 6), x = a * k; if (2 * a + 2 * x > 300 || x > 80) return null;
    // 호 AD는 위쪽, 호 BC는 아래쪽 (두 현 AC, BD가 만나도록 A, B, C, D 순서)
    var sh = ri(-15, 15), tD = 90 - a + sh, tA = 90 + a + sh, tB = 270 - x - sh, tC = 270 + x - sh;
    var A = onC(O, Rr, tA), D = onC(O, Rr, tD), B = onC(O, Rr, tB), C = onC(O, Rr, tC);
    circ(f, O, Rr, 1); f.seg(A, C).seg(B, D).seg(A, B).seg(C, D);
    names(f, [[A, "A", tA], [B, "B", tB], [C, "C", tC], [D, "D", tD]]);
    f.ang(A, B, D, dg(a), thin(a)).ang(B, D, C, "x", thin(x));
    return { pre: "그림과 같이 원 위의 네 점 A, B, C, D에 대하여 호 AD의 길이가 " + L1 + " cm, 호 BC의 길이가 " + L1 * k + " cm일 때, ", what: "∠x의 크기", fig: f.render({ w: 50 }), ans: x, u: "°",
      errs: [a, a + k * 10, x + a, Math.round(x / 2), 180 - x],
      s: "∠ABD는 호 AD에 대한 원주각, ∠BDC는 호 BC에 대한 원주각이에요. 원주각의 크기는 호의 길이에 정비례하므로<br>" + a + "° : ∠x = " + L1 + " : " + L1 * k + " → ∠x = " + x + "°",
      steps: [["두 각이 어떤 호에 대한 원주각인지 찾기", "∠ABD는 호 AD, ∠x = ∠BDC는 호 BC에 대한 원주각"], ["비례식으로 ∠x 구하기", a + "° : ∠x = " + L1 + " : " + L1 * k + " → ∠x = " + x + "°"]] };
  }); }
  // 원에 내접하는 사각형
  function c_quad(lvl) { return retry(function () {
    var mode = lvl ? pick(["cen", "lin", "two", "ext"]) : pick(["opp", "ext", "cen"]), f = G.fig(), O = [0, 0], Rr = 36;
    var tA = ri(95, 140), tB = ri(190, 215), tC = ri(275, 320), tD = ri(15, 60);
    var A = onC(O, Rr, tA), B = onC(O, Rr, tB), C = onC(O, Rr, tC), D = onC(O, Rr, tD), Ps = [A, B, C, D];
    var angA = (tD - tB + 360) / 2; // 호 BCD (A를 포함하지 않는)의 절반
    angA = ((tD + 360) - tB) / 2; if (angA !== Math.round(angA)) return null; var angC = 180 - angA;
    if (angA < 50 || angA > 130) return null;
    circ(f, O, Rr, mode !== "cen"); f.poly(Ps); names(f, [[A, "A", tA], [B, "B", tB], [C, "C", tC], [D, "D", tD]]);
    var pre = "그림과 같이 사각형 ABCD가 원에 내접할 때, ";
    if (mode === "opp") { f.ang(B, A, D, dg(angA)).ang(B, C, D, "x");
      return { pre: pre, what: "∠x의 크기", fig: f.render({ w: 50 }), ans: angC, u: "°", errs: [angA, 360 - 2 * angA > 0 && 360 - 2 * angA < 180 ? 360 - 2 * angA : 90 - angA / 2, 90 + angA / 2 < 180 ? 90 + angA / 2 : angC + 10, angC + 10, angC - 10],
        s: "원에 내접하는 사각형의 한 쌍의 대각의 크기의 합은 180°이므로 ∠x = 180° " + M + " " + angA + "° = " + angC + "°" }; }
    if (mode === "ext") { var E = G.add(C, G.mul(G.unit(G.sub(C, B)), 16)); f.seg(C, E); names(f, [[E, "E", G.heading(C, E)]]);
      f.ang(B, A, D, dg(angA)).ang(D, C, E, "x");
      return { pre: pre + "BC의 연장선 위에 점 E를 잡았다. ", what: "∠x의 크기", fig: f.render({ w: 56 }), ans: angA, u: "°", errs: [angC, 90 - angA / 2 > 0 ? 90 + angA / 2 : angA + 10, angA + 10, angA - 10, 2 * angA < 180 ? 2 * angA : angA / 2],
        s: "원에 내접하는 사각형에서 한 외각의 크기는 그 내대각의 크기와 같으므로 ∠x = ∠A = " + angA + "°" }; }
    if (mode === "cen") { // ∠A가 예각일 때 ∠BOD(점 C 쪽) = 2∠A
      if (angA > 80) return null;
      f.seg(O, B).seg(O, D).ang(B, O, D, dg(2 * angA)).ang(B, C, D, "x"); f.dot(O); f.name(O, "O", { dir: 90, off: 5 });
      return { pre: "그림과 같이 사각형 ABCD가 원 O에 내접할 때, ", what: "∠x의 크기", fig: f.render({ w: 50 }), ans: angC, u: "°", errs: [angA, 2 * angA < 180 ? 180 - 2 * angA : angA + 10, 2 * angA, 90 + angA / 2 < 180 ? 90 + angA / 2 : angC - 10],
        s: "∠BAD는 호 BCD에 대한 원주각이므로 ∠BAD = " + FE(1, 2) + " × " + 2 * angA + "° = " + angA + "°<br>원에 내접하는 사각형의 대각의 크기의 합은 180°이므로 ∠x = 180° " + M + " " + angA + "° = " + angC + "°",
        steps: [["∠A의 크기 구하기", "∠BAD = " + FE(1, 2) + " × ∠BOD = " + angA + "°"], ["∠x의 크기 구하기", "∠A + ∠C = 180°이므로 ∠x = " + angC + "°"]] }; }
    if (mode === "lin") {
      var p = ri(1, 3), q = ri(1, 3), xv = ri(15, 40); var bA = angA - p * xv, bC = angC - q * xv; if (Math.abs(bA) > 50 || Math.abs(bC) > 50 || p === q && bA === bC) return null;
      var lab = function (c, b0) { return b0 ? "(" + (c === 1 ? "" : c) + "x" + (b0 < 0 ? M + -b0 : "+" + b0) + ")°" : (c === 1 ? "" : c) + "x°"; };
      f.ang(B, A, D, lab(p, bA)).ang(B, C, D, lab(q, bC));
      return { pre: pre, what: "x의 값", fig: f.render({ w: 50 }), ans: xv, u: "", x: 1, errs: [xv + 5, xv - 5, Q(180 - bA + bC, p + q) , Q(180, p + q), xv + 10].filter(function (v) { return !Array.isArray(v) || v[1] === 1; }),
        s: "∠A + ∠C = 180°이므로 (" + lab(p, bA).replace(/°$/, "") + ") + (" + lab(q, bC).replace(/°$/, "") + ") = 180 → " + (p + q) + "x = " + (180 - bA - bC) + " → x = " + xv,
        steps: [["대각의 크기의 합으로 식 세우기", "∠A + ∠C = 180°이므로 " + lab(p, bA).replace(/°$/, "").replace(/^\(|\)$/g, "") + " + " + lab(q, bC).replace(/°$/, "").replace(/^\(|\)$/g, "") + " = 180"], ["x의 값 구하기", (p + q) + "x = " + (180 - bA - bC) + " → x = " + xv]] };
    }
    // two: 대각선 AC, ∠BAC, ∠CAD → ∠BCD
    var bac = (tC - tB) / 2, cad = (tD + 360 - tC) / 2; if (bac !== Math.round(bac) || cad !== Math.round(cad) || bac < 20 || cad < 20) return null;
    f.seg(A, C).ang(B, A, C, dg(bac)).ang(C, A, D, dg(cad)).ang(B, C, D, "x");
    return { pre: pre, what: "∠x의 크기", fig: f.render({ w: 50 }), ans: angC, u: "°", errs: [bac + cad, 180 - bac, 180 - cad, Math.abs(bac - cad) > 10 ? Math.abs(bac - cad) : angC + 10, 2 * (bac + cad) < 180 ? 2 * (bac + cad) : angC - 10],
      s: "∠BAD = " + bac + "° + " + cad + "° = " + angA + "°이고, 원에 내접하는 사각형의 대각의 크기의 합은 180°이므로 ∠x = 180° " + M + " " + angA + "° = " + angC + "°" };
  }); }
  // 접선과 현이 이루는 각
  function c_tc(lvl) { return retry(function () {
    var mode = lvl ? pick(["rev", "tri", "sec", "sec"]) : pick(["basic", "rev", "tri"]), f = G.fig(), O = [0, 0], Rr = 34;
    var A = onC(O, Rr, 270), T1 = [-48, -Rr], T2 = [48, -Rr];
    if (mode === "sec") {
      var p = ri(8, 25) * 2, xv = (90 - p) / 2; if (xv !== Math.round(xv) || xv < 15) return null;
      // 접점 A, 지름 BC의 연장선 위의 점 P: ∠APO = p
      var PO = Rr / Math.sin(p * D2R), P = [-PO, 0], tAa = 180 - (90 - p), A2 = onC(O, Rr, 90 + p + 0); A2 = onC(O, Rr, 180 - (90 - p));
      var Bc = onC(O, Rr, 180), Cc = onC(O, Rr, 0);
      circ(f, O, Rr); f.seg(P, Cc).seg(P, A2).seg(A2, Bc).seg(A2, Cc).ang(A2, P, Cc, dg(p), thin(p)).ang(A2, Cc, Bc, "x", thin(xv));
      names(f, [[P, "P", 180], [A2, "A", 100], [Bc, "B", 240], [Cc, "C", 0]]);
      return { pre: "그림에서 PA는 원 O의 접선이고 점 A는 접점이다. 선분 BC는 원 O의 지름이고 점 P는 CB의 연장선 위에 있다. ∠APB = " + p + "°일 때, ", what: "∠x의 크기", fig: f.render({ w: 60 }), ans: xv, u: "°",
        errs: [90 - p, p, 45 - p / 4 === Math.round(45 - p / 4) ? 45 - p / 4 : xv + 5, 90 - xv, xv + 10],
        s: "∠PAB = ∠ACB = ∠x (접선과 현이 이루는 각), ∠BAC = 90° (지름에 대한 원주각)<br>△APC에서 " + p + "° + ∠x + (90° + ∠x) = 180° → ∠x = " + xv + "°",
        steps: [["∠x와 크기가 같은 각 찾기", "접선과 현이 이루는 각의 성질로 ∠PAB = ∠ACB = ∠x, 지름 BC에 대한 원주각 ∠BAC = 90°"], ["△APC의 세 각으로 식 세우기", p + "° + ∠x + (90° + ∠x) = 180° → ∠x = " + xv + "°"]] };
    }
    var a = ri(6, 15) * 5, b = ri(6, 15) * 5; if (a + b > 160) return null;
    // ∠BAT2 = a → 호 AB(C 반대쪽)의 중심각 2a: B = 270 + 2a, ∠CAT1 = b → C = 270 − 2b
    var B = onC(O, Rr, 270 + 2 * a), C = onC(O, Rr, 270 - 2 * b);
    circ(f, O, Rr, 1); f.seg(T1, T2).poly([A, B, C]); names(f, [[A, "A", 270], [B, "B", 270 + 2 * a], [C, "C", 270 - 2 * b], [T1, "T", 270], [T2, "T'", 270]]);
    var pre = "그림에서 직선 TT'은 원의 접선이고 점 A는 접점이다. ";
    if (mode === "basic") { f.ang(B, A, T2, dg(a)).ang(A, C, B, "x");
      return { pre: pre, what: "∠x의 크기", fig: f.render({ w: 60 }), ans: a, u: "°", errs: [90 - a, 180 - a, 2 * a < 180 ? 2 * a : a + 10, b],
        s: "접선과 현이 이루는 각의 크기는 그 각의 내부에 있는 호에 대한 원주각의 크기와 같으므로 ∠x = ∠BAT' = " + a + "°" }; }
    if (mode === "rev") { f.ang(A, C, B, dg(a)).ang(B, A, T2, "x");
      return { pre: pre, what: "∠x의 크기", fig: f.render({ w: 60 }), ans: a, u: "°", errs: [90 - a, 180 - a, 2 * a < 180 ? 2 * a : a + 10, a / 2 === Math.round(a / 2) ? a / 2 : a + 5],
        s: "접선과 현이 이루는 각의 성질에 따라 ∠x = ∠ACB = " + a + "°" }; }
    f.ang(B, A, T2, dg(a)).ang(C, A, T1, dg(b)).ang(B, A, C, "x");
    return { pre: pre, what: "∠x의 크기", fig: f.render({ w: 60 }), ans: 180 - a - b, u: "°", errs: [a + b, 180 - a, 180 - b, Math.abs(a - b) || a + 5, 90 - Math.round((a + b) / 2)],
      s: "직선 TT'은 평각이므로 ∠x = 180° " + M + " (" + b + "° + " + a + "°) = " + (180 - a - b) + "°<br>(또는 ∠ACB = " + a + "°, ∠ABC = " + b + "°이므로 △ABC에서 구해도 돼요.)" };
  }); }
  // 두 현·두 할선이 만드는 각 (원주각 활용)
  function c_mix() { return retry(function () {
    var mode = pick(["in", "out"]), f = G.fig(), O = [0, 0], Rr = 36;
    if (mode === "in") {
      // 호 AB = 2a(중심각), 호 CD = 2b. 점 순서: A, B, C, D (시계 반대)
      var a = ri(4, 13) * 5, b = ri(4, 13) * 5; if (a + b > 120) return null;
      var tA = ri(160, 200), tB = tA + 2 * a, gap1 = ri(25, 50), tC = tB + gap1, tD = tC + 2 * b; if (tD + 25 > tA + 360) return null;
      var A = onC(O, Rr, tA), B = onC(O, Rr, tB), C = onC(O, Rr, tC), D = onC(O, Rr, tD), P = G.inter(A, C, B, D);
      if (G.dist(P, O) > 0.6 * Rr) return null;
      circ(f, O, Rr, 1); f.seg(A, C).seg(B, D).seg(A, D); names(f, [[A, "A", tA], [B, "B", tB], [C, "C", tC], [D, "D", tD], [P, "P", G.heading(P, G.lerp(C, D, 0.5))]]);
      f.ang(A, D, B, dg(a), thin(a)).ang(D, A, C, dg(b), thin(b)).ang(A, P, B, "x");
      return { pre: "그림과 같이 원 위의 네 점 A, B, C, D에 대하여 두 현 AC, BD의 교점을 P라 할 때, ", what: "∠x의 크기", fig: f.render({ w: 52 }), ans: a + b, u: "°", errs: [180 - a - b, Math.abs(a - b) || a + 10, 2 * (a + b) < 180 ? 2 * (a + b) : a + b + 10, Math.round((a + b) / 2)],
        s: "△APD에서 ∠x는 ∠APD의 외각이므로 ∠x = ∠PAD + ∠PDA = " + b + "° + " + a + "° = " + (a + b) + "°",
        steps: [["∠x가 어떤 삼각형의 외각인지 찾기", "∠x = ∠APB는 △APD의 한 외각"], ["∠x의 크기 구하기", "∠x = ∠DAC + ∠ADB = " + b + "° + " + a + "° = " + (a + b) + "°"]] };
    }
    // 원 밖의 점 P에서 두 할선 PAB, PDC: ∠ABD = α(호 AD), ∠BDC = β(호 BC) → ∠P = β − α
    var al = ri(3, 8) * 5, be = al + ri(4, 10) * 5; if (be > 85) return null;
    var tB = 90 - be + ri(-10, 10), tC = tB - 2 * be, mid = 180 + (tB + tC) / 2 - 180; // 호 BC(점 A, D 쪽 아닌)
    // A, D는 반대쪽 호에: 호 AD = 2α (중심각)
    var cen = (tB + tC) / 2 + 180, tA = cen - al, tD = cen + al;
    var A = onC(O, Rr, tA), B = onC(O, Rr, tB), C = onC(O, Rr, tC), D = onC(O, Rr, tD), P = G.inter(A, B, D, C);
    if (!P || G.dist(P, O) > 3.2 * Rr || G.dist(P, O) < Rr * 1.15) return null;
    circ(f, O, Rr, 1); f.seg(P, B).seg(P, C).seg(B, D); names(f, [[A, "A", { from: O }], [B, "B", { from: O }], [C, "C", { from: O }], [D, "D", { from: O }], [P, "P", { from: O }]]);
    f.ang(A, B, D, dg(al), thin(al)).ang(B, D, C, dg(be)).ang(B, P, C, "x");
    return { pre: "그림과 같이 원 밖의 한 점 P에서 그은 두 직선이 원과 만나는 점을 각각 A, B와 D, C라 할 때, ", what: "∠x의 크기", fig: f.render({ w: 60 }), ans: be - al, u: "°", errs: [be + al, 180 - be, Math.round((be - al) / 2), 180 - be - al],
      s: "△PBD에서 ∠BDC는 ∠PDB의 외각이므로 ∠BDC = ∠P + ∠PBD → " + be + "° = ∠x + " + al + "° → ∠x = " + (be - al) + "°",
      steps: [["외각의 성질로 식 세우기", "△PBD에서 ∠BDC = ∠x + ∠ABD"], ["∠x의 크기 구하기", be + "° = ∠x + " + al + "° → ∠x = " + (be - al) + "°"]] };
  }); }
  Object.assign(S, { c_chord: c_chord, c_chord1: function () { return c_chord(1); }, c_eq: c_eq, c_eq1: function () { return c_eq(1); }, c_tan: c_tan, c_tan1: function () { return c_tan(1); },
    c_inc: c_inc, c_inc1: function () { return c_inc(1); }, c_insc: c_insc, c_insc1: function () { return c_insc(1); }, c_arc: c_arc, c_arc1: function () { return c_arc(1); },
    c_quad: c_quad, c_quad1: function () { return c_quad(1); }, c_tc: c_tc, c_tc1: function () { return c_tc(1); }, c_mix: c_mix });

  /* ---------- 문제지(index.html)용 단원 ---------- */
  function W(sc) {
    var q = sc.wq || sc.pre + sc.what + jo(sc.what, "을") + " " + (sc.verb || "구하세요.") + (sc.note || "");
    var a = sc.str ? (sc.ansW || sc.ansS) : sc.x ? "x = " + show(sc) : show(sc);
    return { q: q + (sc.tbl ? "<br>" + sc.tbl : "") + (sc.fig ? "<br>" + figBox(sc.fig) : ""), a: a, s: sc.s, fig: !!(sc.fig || sc.tbl), key: q + "|" + a };
  }
  function lv(list) { return list.map(function (g) { return function () { return W(g()); }; }); }
  var UNITS = [
    { id: "trig", name: "삼각비", base: [S.r_def, S.r_one, S.r_sp, S.r_spx, S.r_area], pro: [[S.r_def1, S.r_one1, S.r_sp1, S.r_spx1, S.r_spang, S.r_table, S.r_unit, S.r_height, S.r_area, S.r_line], [S.r_sim, S.r_two, S.r_side, S.r_area1, S.r_sp2, S.r_spx1, S.r_height, S.r_one1]] }
    , { id: "circ", name: "원의 성질", base: [S.c_chord, S.c_eq, S.c_tan, S.c_insc, S.c_quad, S.c_tc], pro: [[S.c_chord1, S.c_eq1, S.c_tan1, S.c_inc, S.c_insc1, S.c_arc, S.c_quad1, S.c_tc1], [S.c_chord1, S.c_tan1, S.c_inc1, S.c_arc1, S.c_quad1, S.c_tc1, S.c_mix, S.c_insc1]] }
  ];
  var units = UNITS.map(function (u) {
    var base = lv(u.base);
    return { id: u.id, grade: "중3", name: u.name, fig: true, gen: function () { return pick(base)(); }, pro: [lv(u.pro[0]), lv(u.pro[1])] };
  });
  return { S: S, units: units, show: show, figBox: figBox, jo: jo, F: F, Q: Q, R: { R: R, rA: rA, rS: rS, rM: rM, rN: rN, rK: rK, rV: rV, rInv: rInv, rStr: rStr, rEq: rEq, rIntC: rIntC, rRat: rRat, rU: rU }, dec: dec };
};
