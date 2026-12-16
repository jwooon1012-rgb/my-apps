/* 중2 모의고사 단원 (2): 일차부등식, 연립방정식, 일차함수 (활용 포함)
   객관식은 [만드는 함수, 난이도(1 쉬움 · 2 보통 · 3 어려움)], 서술형도 같은 모양이에요. */
window.makeG2b = function (K) {
  "use strict";
  var ri = K.ri, nz = K.nz, pick = K.pick, num = K.num, poly = K.poly, gcd = K.gcd, M = K.M, LT = K.LT, GT = K.GT, Q = K.Q, qa = K.qa, qs = K.qs, qm = K.qm, qd = K.qd, qeq = K.qeq, qcmp = K.qcmp, isInt = K.isInt;
  var FE = K.FE, F = K.F, P = K.P, pi = K.pi, X = K.X, cm = K.cm, sc = K.sc, term = K.term, px = K.px, lin = K.lin, pq = K.pq, dec = K.dec, qdec = K.qdec, IH = K.IH, FLIP = K.FLIP;
  var jo = K.jo, joE = K.joE, joN = K.joN, retry = K.retry, shuffle = K.shuffle, lcm = K.lcm, hm = K.hm, norm = K.norm;
  var mcNum = K.mcNum, mcStr = K.mcStr, mcList = K.mcList, mcTF = K.mcTF, mcBogi = K.mcBogi, sr = K.sr, OK = K.OK, NUMS = K.NUMS, numLine = K.numLine, plane = K.plane;
  var NAMES = [["민준", "서연"], ["지호", "하은"], ["도윤", "수아"], ["예준", "지유"], ["시우", "채원"], ["주원", "윤서"]];
  function MODE() { return pick(["옳은", "옳지 않은"]); }
  function askTF(mode) { return mode === "옳은" ? "옳은 것은?" : "옳지 않은 것은?"; }
  function sysB(a, b) { return '<span class="sysb"><span>' + a + "</span><span>" + b + "</span></span>"; }
  function pt(x, y) { return "(" + num(x) + ", " + num(y) + ")"; }
  function ptq(x, y) { return "(" + F(x) + ", " + F(y) + ")"; }
  function tail(str) { return str.charAt(0) === M ? " " + M + " " + str.slice(1) : " + " + str; }
  function ineqS(a, b, s, c) { return poly([[a, "x"], [b, ""]]) + " " + IH(s) + " " + num(c); }
  function sol(s, k) { return "x " + IH(s) + " " + (Array.isArray(k) ? F(k) : num(k)); }
  var STRICT = { "<": "≤", "≤": "<", ">": "≥", "≥": ">" };

  /* =================================================================
     일차부등식
     ================================================================= */
  function n_prop() { return retry(function () {
    var mode = MODE(), r = pick(["<", ">", "≤", "≥"]), T = [], Fa = [];
    function lf(kind, k, c, t) {
      if (kind === "add") return t + sc(c);
      if (kind === "mul") return poly([[k, t]]);
      if (kind === "div") return (k < 0 ? M : "") + FE(t, Math.abs(k));
      if (kind === "neg") return num(c) + " " + M + " " + t;
      if (kind === "lin") return poly([[k, t], [c, ""]]);
      return (k < 0 ? M : "") + FE(t, Math.abs(k)) + sc(c);
    }
    ["add", "mul", "div", "neg", "lin", "dlin"].forEach(function (kind, i) {
      var k = kind === "add" ? 1 : kind === "neg" ? -1 : pick([-5, -4, -3, -2, 2, 3, 4, 5]), c = nz(-9, 9);
      if (kind === "mul" || kind === "div") c = 0;
      var rr = k > 0 ? r : FLIP[r], A = lf(kind, k, c, "a"), B = lf(kind, k, c, "b");
      T.push({ t: X(A + " " + IH(rr) + " " + B), w: "", g: i });
      Fa.push({ t: X(A + " " + IH(FLIP[rr]) + " " + B), w: X(A + " " + IH(rr) + " " + B) + (k < 0 ? " (음수를 곱하거나 음수로 나누면 방향이 바뀌어요)" : " (같은 수를 더하거나 양수를 곱해도 방향은 그대로예요)"), g: i });
    });
    return mcTF(X("a " + IH(r) + " b") + "일 때, 다음 중 " + askTF(mode), mode, T, Fa, "");
  }); }
  function n_write() { return retry(function () {
    var mode = MODE(), T = [], Fa = [];
    var L = [
      function () { var a = ri(2, 5), b = ri(1, 9), c = ri(10, 30); return [ "x의 " + a + "배에서 " + b + jo(b, "을") + " 뺀 수는 " + c + "보다 작지 않다.", poly([[a, "x"], [-b, ""]]) + " ≥ " + c, poly([[a, "x"], [-b, ""]]) + " " + pick([GT, "≤"]) + " " + c]; },
      function () { var a = ri(2, 9), b = ri(2, 5); return ["x에 " + a + jo(a, "을") + " 더한 수는 x의 " + b + "배 이하이다.", "x + " + a + " ≤ " + b + "x", "x + " + a + " " + pick([LT, "≥"]) + " " + b + "x"]; },
      function () { var p = 100 * ri(3, 9), q = 1000 * ri(3, 9); return ["한 개에 " + cm(p) + "원인 사탕 x개의 가격은 " + cm(q) + "원 미만이다.", cm(p) + "x " + LT + " " + cm(q), cm(p) + "x ≤ " + cm(q)]; },
      function () { var v = ri(3, 6), d = ri(10, 30); return ["시속 " + v + " km로 x시간 동안 걸은 거리는 " + d + " km 이상이다.", v + "x ≥ " + d, FE("x", v) + " ≥ " + d]; },
      function () { var w = 50 * ri(2, 8), u = 10 * ri(3, 9), n = ri(2, 5); return ["무게가 " + w + " g인 상자에 한 개에 " + u + " g인 물건 x개를 넣었더니 전체 무게가 " + n + " kg 이하였다.", w + " + " + u + "x ≤ " + cm(1000 * n), w + " + " + u + "x ≤ " + n]; },
      function () { var a = ri(1, 9), b = ri(5, 20); return ["x의 " + FE(1, 2) + "에 " + a + jo(a, "을") + " 더한 수는 " + b + "보다 크다.", FE("x", 2) + " + " + a + " " + GT + " " + b, FE("x + " + a, 2) + " " + GT + " " + b]; },
      function () { var a = ri(2, 5), b = ri(2, 9); return ["x를 " + a + jo(a, "으로") + " 나눈 수는 x에서 " + b + jo(b, "을") + " 뺀 수보다 크거나 같다.", FE("x", a) + " ≥ x " + M + " " + b, FE("x", a) + " ≤ x " + M + " " + b]; },
      function () { var p = ri(15, 40); return ["한 변의 길이가 x cm인 정삼각형의 둘레의 길이는 " + p + " cm 초과이다.", "3x " + GT + " " + p, "3x ≥ " + p]; },
      function () { var n = ri(2, 9), m = ri(12, 20); return ["현재 x세인 동생의 " + n + "년 후의 나이는 " + m + "세보다 적다.", "x + " + n + " " + LT + " " + m, "x + " + n + " ≤ " + m]; },
      function () { var p = 100 * ri(8, 15), q = 100 * ri(3, 9), r = 1000 * ri(5, 12); return [cm(p) + "원짜리 공책 x권과 " + cm(q) + "원짜리 펜 2자루의 값은 " + cm(r) + "원을 넘지 않는다.", cm(p) + "x + " + cm(2 * q) + " ≤ " + cm(r), cm(p) + "x + " + cm(2 * q) + " " + LT + " " + cm(r)]; },
      function () { var a = ri(1, 9), b = ri(10, 30); return ["x에서 " + a + jo(a, "을") + " 뺀 수의 3배는 " + b + "보다 크지 않다.", "3(x " + M + " " + a + ") ≤ " + b, "3x " + M + " " + a + " ≤ " + b]; }
    ];
    shuffle(L).slice(0, 8).forEach(function (f, i) {
      var r = f(); T.push({ t: r[0] + " → " + X(r[1]), w: "", g: i }); Fa.push({ t: r[0] + " → " + X(r[2]), w: X(r[1]), g: i });
    });
    return mcTF("다음 중 문장을 부등식으로 나타낸 것으로 " + askTF(mode), mode, T, Fa, "'이상·이하'는 ≥·≤, '초과·미만'은 " + GT + "·" + LT + ", '작지 않다'는 ≥, '크지 않다·넘지 않는다'는 ≤예요.", { wide: 1 });
  }); }
  function n_isineq() { return retry(function () {
    var yes = pick([1, 0]) === 1, Y = [], N = [], s = function () { return pick(["<", ">", "≤", "≥"]); };
    var a = nz(-5, 5), b = ri(-9, 9), c = ri(-9, 9), e, k, p;
    var sg = s(); Y.push({ t: X(ineqS(a, b, sg, c)), w: "일차부등식이에요." });
    k = nz(-5, 5); p = ri(-6, 6); e = nz(-6, 6); if (k !== 0) { var s2 = s(); Y.push({ t: X("x² " + (k < 0 ? M + " " + (Math.abs(k) === 1 ? "" : Math.abs(k)) : "+ " + (k === 1 ? "" : k)) + "x " + IH(s2) + " x²" + sc(e)), w: "정리하면 " + poly([[k, "x"], [-e, ""]]) + " " + IH(s2) + " 0 → 일차부등식이에요." }); }
    var m1 = ri(2, 4), m2 = ri(1, 5); if (m1 !== m2) { var s3 = s(), q = nz(-4, 4); Y.push({ t: X(m1 + "(x" + sc(q) + ") " + IH(s3) + " " + poly([[m2, "x"]])), w: "정리하면 " + poly([[m1 - m2, "x"], [m1 * q, ""]]) + " " + IH(s3) + " 0 → 일차부등식이에요." }); }
    var u = ri(1, 4), v = nz(-4, 4); if (u !== v) { var s4 = s(); Y.push({ t: X("x² + " + (u === 1 ? "" : u) + "x " + IH(s4) + " x(" + px(v) + ")"), w: "x(" + px(v) + ") = x²" + term(v, "x") + "이므로 정리하면 " + poly([[u - v, "x"]]) + " " + IH(s4) + " 0 → 일차부등식이에요." }); }
    N.push({ t: X(poly([[nz(-5, 5), "x"], [ri(-9, 9), ""]]) + " = " + num(ri(-9, 9))), w: "등식(방정식)이에요." });
    var g = nz(-5, 5), h1 = ri(-9, 9), h2 = ri(-9, 9); if (h1 !== h2) { var s5 = s(); N.push({ t: X(poly([[g, "x"], [h1, ""]]) + " " + IH(s5) + " " + poly([[g, "x"], [h2, ""]])), w: "정리하면 x가 없어져서 일차부등식이 아니에요." }); }
    N.push({ t: X("x² " + M + " " + ri(1, 9) + " " + IH(s()) + " 0"), w: "x²이 남아 일차부등식이 아니에요." });
    N.push({ t: X(poly([[nz(-5, 5), "x"], [nz(-9, 9), ""]])), w: "부등호가 없는 일차식이에요." });
    N.push({ t: X(FE(1, "x") + " " + IH(s()) + " " + ri(1, 5)), w: "분모에 x가 있어서 일차부등식이 아니에요." });
    var c1 = ri(1, 9), c2 = ri(1, 9); if (c1 !== c2) N.push({ t: X(c1 + " " + (c1 < c2 ? LT : GT) + " " + c2), w: "x가 없는 부등식이에요." });
    return mcTF("다음 중 일차부등식" + (yes ? "인 것은?" : "이 아닌 것은?"), yes ? "옳은" : "옳지 않은", Y, N, "모든 항을 좌변으로 옮겨 정리했을 때 (일차식) " + GT + " 0, (일차식) ≥ 0, … 꼴이면 일차부등식이에요.", { all: true });
  }); }
  function n_solve() { return retry(function () {
    var k = nz(-7, 7), a = nz(-6, 6), c = nz(-6, 6); if (a === c) return null;
    var b = ri(-12, 12), s = pick(["<", ">", "≤", "≥"]), d = (a - c) * k + b, res = a - c > 0 ? s : FLIP[s];
    var wrongK = (d + b) % (a - c) === 0 ? (d + b) / (a - c) : null;
    var ws = [sol(FLIP[res], k), sol(res, -k), sol(FLIP[res], -k), sol(STRICT[res], k), wrongK !== null ? sol(res, wrongK) : null, sol(STRICT[FLIP[res]], k)].map(function (z) { return z && X(z); });
    return mcStr("일차부등식 " + X(poly([[a, "x"], [b, ""]]) + " " + IH(s) + " " + poly([[c, "x"], [d, ""]])) + "의 해는?", X(sol(res, k)), ws,
      "x항은 좌변, 상수항은 우변으로 옮기면 " + poly([[a - c, "x"]]) + " " + IH(s) + " " + num(d - b) + (a - c < 0 ? " → 양변을 음수 " + num(a - c) + jo(a - c, "으로") + " 나누면 부등호의 방향이 바뀌어요" : "") + " → " + sol(res, k));
  }); }
  function solveFor(k, s) { // 해가 x s k인 부등식 하나
    return retry(function () {
      var a = nz(-4, 4), b = ri(-8, 8), rel = a > 0 ? s : FLIP[s];
      return { e: ineqS(a, b, rel, a * k + b), w: (a === 1 ? "" : poly([[a, "x"]]) + " " + IH(rel) + " " + num(a * k) + " → ") + sol(s, k) };
    });
  }
  function n_line() { return retry(function () {
    var k = pick([-2, -1, 1, 2]), s = pick(["<", ">", "≤", "≥"]), dir = s === ">" || s === "≥" ? ">" : "<", cl = s === "≤" || s === "≥";
    var e = solveFor(k, s), NL = function (kk, dd, cc) { return '<span class="nlw">' + numLine(kk, dd, cc, { lo: -3, hi: 3 }) + "</span>"; };
    var ws = [NL(k, dir, !cl), NL(k, dir === ">" ? "<" : ">", cl), NL(k, dir === ">" ? "<" : ">", !cl), NL(-k, dir, cl), NL(k + (k > 0 ? -1 : 1), dir, cl)];
    return mcStr("일차부등식 " + X(e.e) + "의 해를 수직선 위에 바르게 나타낸 것은?", NL(k, dir, cl), ws, e.w + " → " + num(k) + "에 " + (cl ? "●(포함)" : "○(포함하지 않음)") + ", " + (dir === ">" ? "오른쪽" : "왼쪽") + "으로 나타내요.");
  }); }
  function n_lineQ() { return retry(function () {
    var k = pick([-2, -1, 1, 2]), s = pick(["<", ">", "≤", "≥"]), dir = s === ">" || s === "≥" ? ">" : "<", cl = s === "≤" || s === "≥";
    var right = solveFor(k, s), others = [solveFor(k, FLIP[s]), solveFor(k, STRICT[s]), solveFor(-k, s), solveFor(k + (k > 0 ? -1 : 1), s), solveFor(k, FLIP[STRICT[s]])];
    return mcStr("다음 수직선 위에 나타낸 해를 갖는 일차부등식은?<br>" + '<span class="nlq">' + numLine(k, dir, cl, { lo: -3, hi: 3 }) + "</span>", X(right.e), others.map(function (o) { return X(o.e); }),
      "수직선의 해는 " + sol(s, k) + ". 정답 부등식을 풀면 " + right.w);
  }); }
  function n_frac() { return retry(function () {
    var t = pick([0, 1]);
    if (t === 0) {
      var p = pick([2, 3, 4, 5, 6]), q = pick([2, 3, 4, 5, 6]); if (p === q) return null;
      var a = ri(-5, 5), b = ri(-5, 5), c = ri(-4, 4), sg = pick(["<", ">", "≤", "≥"]);
      var L = lcm(p, q), k1 = L / p, k2 = L / q, k = k1 - k2, R = L * c + k1 * a - k2 * b, res = k < 0 ? FLIP[sg] : sg;
      var bd = Q(R, k), w1 = Q(c + k1 * a - k2 * b, k), w2 = Q(L * c + k1 * a + k2 * b, k);
      var ws = [sol(sg === res ? FLIP[res] : sg, bd), sol(res, w1), sol(res, w2), sol(STRICT[res], bd), sol(res, Q(-R, k))];
      return mcStr("일차부등식 " + X(FE(px(-a), p) + " " + M + " " + FE(px(-b), q) + " " + IH(sg) + " " + num(c)) + "의 해는?", X(sol(res, bd)), ws.map(X),
        "양변에 " + L + jo(L, "을") + " 곱하면 " + K.cp(k1, px(-a)) + " " + M + " " + K.cp(k2, px(-b)) + " " + IH(sg) + " " + num(L * c) + " (우변에도 곱해요) → " + poly([[k, "x"]]) + " " + IH(sg) + " " + num(R) + (k < 0 ? " → 음수로 나누면 방향이 바뀌어요" : "") + (k === 1 ? "" : " → " + sol(res, bd)));
    }
    var a1 = nz(-9, 9), b1 = ri(-30, 30), a2 = nz(-9, 9), x0 = nz(-8, 8); if (a1 === a2) return null;
    var sg2 = pick(["<", ">", "≤", "≥"]), b2 = (a1 - a2) * x0 + b1, res2 = a1 - a2 > 0 ? sg2 : FLIP[sg2];
    if (!(b1 % 10) && !(b2 % 10)) return null;
    var lhs = K.dec(a1) + "x" + (b1 < 0 ? " " + M + " " + dec(-b1) : b1 ? " + " + dec(b1) : ""), rhs = dec(a2) + "x" + (b2 < 0 ? " " + M + " " + dec(-b2) : b2 ? " + " + dec(b2) : "");
    var wb = Q(b2 - b1, 10 * (a1 - a2));
    var ws2 = [sol(FLIP[res2], x0), sol(res2, -x0), sol(res2, wb), sol(STRICT[res2], x0), sol(FLIP[res2], -x0)];
    return mcStr("일차부등식 " + X(lhs + " " + IH(sg2) + " " + rhs) + "의 해는?", X(sol(res2, x0)), ws2.map(X),
      "양변에 10을 곱하면 " + poly([[a1, "x"], [b1, ""]]) + " " + IH(sg2) + " " + poly([[a2, "x"], [b2, ""]]) + " → " + poly([[a1 - a2, "x"]]) + " " + IH(sg2) + " " + num(b2 - b1) + (a1 - a2 < 0 ? " → 음수로 나누면 방향이 바뀌어요" : "") + (a1 - a2 === 1 ? "" : " → " + sol(res2, x0)));
  }); }
  function n_nat() { return retry(function () {
    var s = pick(["<", "≤"]), B = Q(ri(3, 27), pick([1, 2, 3])), val = B[0] / B[1]; if (val < 1.5 || val > 9) return null;
    var e = B[1] * pick([1, 2, -1, -2]); if (Math.abs(e) > 6) return null;
    var a = nz(-6, 6), c = a - e, b = ri(-9, 9), d = b + e * B[0] / B[1], orig = e > 0 ? s : FLIP[s];
    var cnt = s === "<" ? Math.ceil(val) - 1 : Math.floor(val), cntQ = pick([1, 0]);
    var ws = cntQ ? [cnt + 1, cnt - 1, isInt(B) ? (s === "<" ? cnt + 1 : cnt - 1) : Math.ceil(val)] : [cnt + 1, cnt - 1, -cnt];
    return mcNum("일차부등식 " + X(poly([[a, "x"], [b, ""]]) + " " + IH(orig) + " " + poly([[c, "x"], [d, ""]])) + jo(d, "을") + " 만족하는 " + (cntQ ? "자연수 x의 개수는?" : "가장 큰 정수 x의 값은?"), cnt, ws,
      poly([[e, "x"]]) + " " + IH(orig) + " " + num(d - b) + (e < 0 ? " → 음수로 나누면 방향이 바뀌어요" : "") + " → x " + IH(s) + " " + F(B) + " → " + (cntQ ? "자연수 x는 1, …, " + cnt + jo(cnt, "으로") + " " + cnt + "개" : "가장 큰 정수는 " + cnt), { ok: cntQ ? OK.nat : OK.int, u: cntQ ? "개" : "" });
  }); }
  function n_given() {
    var a = nz(-5, -1), k = nz(-6, 6), b = ri(-9, 9), sg = pick([">", "≥", "<", "≤"]), c = a * k + b;
    return mcNum("x에 대한 일차부등식 " + X("ax" + sc(b) + " " + IH(sg) + " " + num(c)) + "의 해가 " + X("x " + IH(FLIP[sg]) + " " + num(k)) + "일 때, 상수 a의 값은?", a, [-a, (c + b) % k === 0 ? (c + b) / k : null, a - 1, a + 1].filter(function (z) { return z !== null; }),
      "ax " + IH(sg) + " " + num(c - b) + "에서 부등호의 방향이 바뀌었으므로 a " + LT + " 0 → x " + IH(FLIP[sg]) + " " + FE(num(c - b), "a") + " → " + FE(num(c - b), "a") + " = " + num(k) + " → a = " + num(a), { ok: OK.int });
  }
  function n_range() { return retry(function () {
    var p = ri(1, 5), q = ri(1, 6), i1 = pick([1, 0]), i2 = pick([1, 0]), a = nz(-4, 4), b = ri(-6, 6), v1 = -a * p + b, v2 = a * q + b;
    if (i1 === i2 && a > 0) return null;
    var lo = a > 0 ? [v1, i1] : [v2, i2], hi = a > 0 ? [v2, i2] : [v1, i1];
    var f = function (l, h) { return X(num(l[0]) + " " + (l[1] ? "≤" : LT) + " A " + (h[1] ? "≤" : LT) + " " + num(h[0])); };
    var ws = [f([lo[0], hi[1]], [hi[0], lo[1]]), f([lo[0], 1 - lo[1]], hi), f(lo, [hi[0], 1 - hi[1]]), f([a * p + b, lo[1]], [hi[0], hi[1]]), f([lo[0], 1 - lo[1]], [hi[0], 1 - hi[1]])];
    if (lo[0] >= hi[0]) return null;
    return mcStr(X(M + p + " " + (i1 ? "≤" : LT) + " x " + (i2 ? "≤" : LT) + " " + q) + "일 때, " + X("A = " + poly([[a, "x"], [b, ""]])) + "의 값의 범위는?", f(lo, hi), ws,
      "x = " + M + p + "일 때 A = " + num(v1) + ", x = " + q + "일 때 A = " + num(v2) + (a < 0 ? ". x의 계수가 음수이므로 각 변에 곱하면 부등호의 방향이 바뀌어요 (등호 포함 여부도 함께 따라가요)" : "") + " → " + f(lo, hi));
  }); }
  function n_same() { return retry(function () {
    var B = nz(-6, 6), e = ri(1, 4), p = nz(-5, 5), s2 = p - e, r = ri(-9, 9), t = r + e * B, sg = pick(["<", "≤"]);
    var f = ri(1, 3), v = nz(-4, 4), u = v + f, w = ri(-8, 8), a = f * B - w; if (!u) return null;
    return mcNum("다음 두 일차부등식의 해가 서로 같을 때, 상수 a의 값은?<br>" + X(poly([[p, "x"], [r, ""]]) + " " + IH(sg) + " " + poly([[s2, "x"], [t, ""]])) + ",&nbsp;&nbsp;" + X(poly([[u, "x"]]) + " " + M + " a " + IH(sg) + " " + poly([[v, "x"], [w, ""]])), a, [f * B + w, -a, B - w, a + f],
      "첫째 부등식: " + (e === 1 ? "" : poly([[e, "x"]]) + " " + IH(sg) + " " + num(e * B) + " → ") + "x " + IH(sg) + " " + num(B) + ". 둘째 부등식: " + (f === 1 ? "" : poly([[f, "x"]]) + " " + IH(sg) + " a" + sc(w) + " → ") + "x " + IH(sg) + " " + (f === 1 ? "a" + sc(w) : FE("a" + sc(w), f)) + " → " + (f === 1 ? "a" + sc(w) : FE("a" + sc(w), f)) + " = " + num(B) + " → a = " + num(a), { ok: OK.int });
  }); }
  function n_param() {
    var k = nz(-6, 6), m = nz(-5, 5), less = pick([1, 0]), s0 = pick(["<", ">", "≤", "≥"]), res = less ? FLIP[s0] : s0;
    var left = "ax" + sc(m * k), right = poly([[k, "x"]]) + term(m, "a");
    return mcStr(X("a " + (less ? LT : GT) + " " + num(k)) + "일 때, x에 대한 일차부등식 " + X(left + " " + IH(s0) + " " + right) + "의 해는?", X(sol(res, m)), [sol(FLIP[res], m), sol(res, -m), sol(FLIP[res], -m), sol(STRICT[res], m), sol(res, k)].map(X),
      "정리하면 (a" + sc(-k) + ")x " + IH(s0) + " " + (m === 1 ? "" : m === -1 ? M : num(m)) + "(a" + sc(-k) + "). a " + (less ? LT : GT) + " " + num(k) + "이므로 a" + sc(-k) + " " + (less ? LT + " 0 → 양변을 음수로 나누면 방향이 바뀌어요" : GT + " 0") + " → " + sol(res, m));
  }
  function n_count() { return retry(function () {
    var k = ri(1, 4), c = ri(-5, 9), n = ri(2, 4), le = pick([1, 0]), sg = le ? "≤" : "<";
    var lo = k * n - c, hi = k * (n + 1) - c;
    var f = function (l, h) { return X(num(lo + (l === "s" ? 0 : 0)) + " " + (l ? "≤" : LT) + " a " + (h ? "≤" : LT) + " " + num(hi)); };
    var right = f(le, !le), ws = [f(!le, le), f(1, 1), f(0, 0), X(num(lo - k) + " " + (le ? "≤" : LT) + " a " + (le ? LT : "≤") + " " + num(lo)), X(num(hi) + " " + (le ? "≤" : LT) + " a " + (le ? LT : "≤") + " " + num(hi + k))];
    var rhs = k === 1 ? "a" + sc(c) : FE("a" + sc(c), k);
    return mcStr("x에 대한 일차부등식 " + X((k === 1 ? "" : k) + "x " + M + " a " + IH(sg) + " " + num(c)) + jo(c, "을") + " 만족하는 자연수 x가 " + n + "개일 때, 상수 a의 값의 범위는?", right, ws,
      "x " + IH(sg) + " " + rhs + ". 자연수 해가 1, …, " + n + "의 " + n + "개가 되려면 " + n + " " + (le ? "≤" : LT) + " " + rhs + " " + (le ? LT : "≤") + " " + (n + 1) + " (끝값을 넣어 확인해요) → " + (le ? num(lo) + " ≤ a " + LT + " " + num(hi) : num(lo) + " " + LT + " a ≤ " + num(hi)));
  }); }
  // 활용
  function nw_max() { return retry(function () {
    var it = pick([["사과", "배", "개"], ["장미", "튤립", "송이"], ["공책", "연필", "권"]]), a = 100 * ri(8, 20), b = 100 * ri(4, a / 100 - 2), n = ri(8, 20), x0 = ri(2, n - 2);
    var Mx = a * x0 + b * (n - x0) + 100 * ri(1, (a - b) / 100 - 1);
    var bound = Q(Mx - b * n, a - b); if (isInt(bound)) return null;
    var nameA = it[0], nameB = it[1], unitA = it[0] === "공책" ? "권" : it[2], unitB = it[1] === "연필" ? "자루" : it[2];
    return mcNum("한 " + unitA + "에 " + cm(a) + "원인 " + joN(nameA, "과") + " 한 " + unitB + "에 " + cm(b) + "원인 " + joN(nameB, "을") + " 합하여 " + n + "개를 사려고 합니다. 전체 가격이 " + cm(Mx) + "원 이하가 되게 하려면 " + joN(nameA, "은") + " 최대 몇 " + unitA + "까지 살 수 있는가?", x0, [x0 + 1, n - x0, x0 - 1, Math.floor(Mx / a)],
      joN(nameA, "을") + " x" + unitA + " 산다고 하면 " + cm(a) + "x + " + cm(b) + "(" + n + " " + M + " x) ≤ " + cm(Mx) + " → " + cm(a - b) + "x ≤ " + cm(Mx - b * n) + " → x ≤ " + F(bound) + " → 최대 " + x0 + unitA, { ok: OK.nat, u: unitA });
  }); }
  function nw_better() { return retry(function () {
    var a = 100 * ri(8, 20), b = a - 100 * ri(1, 5), c = 100 * ri(10, 40), bound = Q(c, a - b), mn = Math.floor(c / (a - b)) + 1;
    return mcNum("동네 문구점에서 공책 한 권의 값은 " + cm(a) + "원인데, 할인 매장에서는 " + cm(b) + "원입니다. 할인 매장에 다녀오는 데 왕복 교통비가 " + cm(c) + "원 든다면, 공책을 몇 권 이상 살 때 할인 매장에서 사는 것이 유리한가?", mn, [mn - 1, mn + 1, Math.ceil(c / b), Math.floor(c / (a - b))],
      "x권을 산다고 하면 (할인 매장) " + LT + " (문구점): " + cm(b) + "x + " + cm(c) + " " + LT + " " + cm(a) + "x → " + cm(a - b) + "x " + GT + " " + cm(c) + " → x " + GT + " " + F(bound) + " → " + mn + "권 이상 (같은 값일 때는 유리하지 않아요)", { ok: OK.nat, u: "권" });
  }); }
  function nw_avg() { return retry(function () {
    var s1 = ri(70, 95), s2 = ri(70, 95), s3 = ri(70, 95), T = pick([85, 88, 90]), need = 4 * T - s1 - s2 - s3;
    if (need <= 60 || need > 100) return null;
    return mcNum("세 번의 수학 시험에서 " + s1 + "점, " + s2 + "점, " + s3 + "점을 받았습니다. 네 번의 시험 점수의 평균이 " + T + "점 이상이 되려면 네 번째 시험에서 몇 점 이상을 받아야 하는가?", need, [need + 1, need - 1, 3 * T - s1 - s2 - s3 + T > 100 ? null : need + 2, Math.round((s1 + s2 + s3) / 3)].filter(function (z) { return z !== null; }),
      "네 번째 점수를 x점이라 하면 " + FE(s1 + " + " + s2 + " + " + s3 + " + x", 4) + " ≥ " + T + " → " + (s1 + s2 + s3) + " + x ≥ " + 4 * T + " → x ≥ " + need, { ok: OK.nat, u: "점" });
  }); }
  function nw_trip() { return retry(function () {
    var a = pick([2, 3, 4]), b = pick([3, 4, 5, 6]), t = pick([2, 3, 4, 5]); if (b <= a) return null;
    var D = Q(t * a * b, a + b); if (10 % D[1]) return null;
    var w1 = Q(t * (a + b), 4), w2 = Q(t * a * b, 2 * (a + b)), w3 = Q(t * a, 2), w4 = Q(2 * t * a * b, a + b);
    return mcNum("등산을 하는데 올라갈 때는 시속 " + a + " km로, 내려올 때는 같은 길을 시속 " + b + " km로 걸어서 " + t + "시간 이내에 돌아오려고 합니다. 최대 몇 km 지점까지 올라갔다 내려올 수 있는가?", D, [w1, w2, w3, w4],
      "올라간 거리를 x km라 하면 (올라간 시간) + (내려온 시간) ≤ " + t + ": " + FE("x", a) + " + " + FE("x", b) + " ≤ " + t + " → 양변에 " + a * b + jo(a * b, "을") + " 곱하면 " + (a + b) + "x ≤ " + t * a * b + " → x ≤ " + qdec(D) + " → 최대 " + qdec(D) + " km", { dec: true, u: " km", ok: OK.pos });
  }); }
  function nw_plan() { return retry(function () {
    var b1 = 1000 * ri(5, 15), r1 = 10 * ri(10, 30), b2 = b1 + 1000 * ri(3, 15), r2 = r1 - 10 * ri(3, 12); if (r2 <= 0) return null;
    var bound = Q(b2 - b1, r1 - r2); if (isInt(bound) && pick([0, 1])) return null;
    var mn = Math.floor((b2 - b1) / (r1 - r2)) + 1;
    return mcNum("휴대 전화 요금제 A는 기본요금이 " + cm(b1) + "원이고 통화 1분마다 " + r1 + "원이 추가되며, 요금제 B는 기본요금이 " + cm(b2) + "원이고 통화 1분마다 " + r2 + "원이 추가됩니다. 한 달 통화 시간이 몇 분 이상일 때 요금제 B가 더 유리한가? (단, 통화 시간은 분 단위로 생각합니다.)", mn, [mn - 1, mn + 1, Math.ceil((b2 - b1) / r1), Math.ceil((b2 + b1) / (r1 + r2))],
      "통화 시간을 x분이라 하면 (B의 요금) " + LT + " (A의 요금): " + cm(b2) + " + " + r2 + "x " + LT + " " + cm(b1) + " + " + r1 + "x → " + (r1 - r2) + "x " + GT + " " + cm(b2 - b1) + " → x " + GT + " " + F(bound) + " → " + mn + "분 이상", { ok: OK.nat, u: "분" });
  }); }
  function nw_salt() { return retry(function () {
    var a = pick([8, 10, 12, 15, 20]), c = ri(2, a - 1), m = pick([100, 200, 300, 400, 500]), x = m * (a - c) / c;
    if (x !== Math.floor(x)) return null;
    return mcNum(a + "%의 소금물 " + m + " g에 물을 넣어 농도가 " + c + "% 이하가 되게 하려고 합니다. 물을 최소 몇 g 넣어야 하는가?", x, [m * a / c, m * (a - c) / a, x + m, x / 2],
      "물을 x g 넣으면 소금의 양은 그대로이므로 " + FE(a, 100) + " × " + m + " ≤ " + FE(c, 100) + " × (" + m + " + x) → " + a * m + " ≤ " + c * m + " + " + c + "x → x ≥ " + x, { ok: OK.nat, u: " g" });
  }); }
  function nw_group() { return retry(function () {
    var N = pick([20, 25, 30, 40, 50]), d = pick([10, 20, 25, 30]), p = 1000 * ri(2, 8), thr = N * (100 - d) / 100;
    var mn = Math.floor(thr) + 1;
    return mcNum("어느 박물관의 입장료는 한 사람당 " + cm(p) + "원이고, " + N + "명 이상의 단체는 입장료의 " + d + "%를 할인해 줍니다. " + N + "명 미만의 단체가 입장할 때, 몇 명 이상이면 " + N + "명의 단체 입장권을 사는 것이 유리한가?", mn, [mn - 1, mn + 1, Math.floor(N * d / 100) + 1, N - 1],
      "x명이 입장한다면 " + cm(p) + "x " + GT + " " + cm(p) + " × " + N + " × " + FE(100 - d, 100) + " → x " + GT + " " + K.qdec(Q(N * (100 - d), 100)) + " → " + mn + "명 이상", { ok: OK.nat, u: "명" });
  }); }
  function nw_shop() { return retry(function () {
    var v = pick([3, 4, 5, 6]), t = pick([30, 40, 45, 50, 60, 70, 80, 90]), s = pick([5, 10, 15, 20]); if (s >= t - 10) return null;
    var D = Q(v * (t - s), 120); if (100 % D[1]) return null;
    return mcNum("기차 출발 시각까지 " + t + "분의 여유가 있어서 역 근처 상점에서 물건을 사 오려고 합니다. 시속 " + v + " km로 걷고 물건을 사는 데 " + s + "분이 걸린다면, 역에서 몇 km 이내에 있는 상점까지 다녀올 수 있는가?", D, [Q(v * (t - s), 60), Q(v * t, 120), Q(v * (t - s), 240), Q(v * (t + s), 120)],
      "상점까지의 거리를 x km라 하면 (가는 시간) + (사는 시간) + (오는 시간) ≤ " + t + "분: " + FE("x", v) + " + " + FE(s, 60) + " + " + FE("x", v) + " ≤ " + FE(t, 60) + " → x ≤ " + qdec(D), { dec: true, u: " km", ok: OK.pos });
  }); }

  function nw_consec() { return retry(function () {
    var kind = pick([["자연수", 1], ["짝수", 2], ["홀수", 2]]), d = kind[1], S = ri(30, 150), le = pick([1, 0]);
    var bound = Q(S - 3 * d, 3), ok = function (x) { return x >= 1 && (kind[0] === "자연수" || (kind[0] === "짝수" ? x % 2 === 0 : x % 2 === 1)) && (le ? 3 * x + 3 * d <= S : 3 * x + 3 * d < S); };
    var x = Math.floor((S - 3 * d) / 3) + 2; while (x > 0 && !ok(x)) x--; if (x < 1) return null;
    var big = x + 2 * d, par = function (v) { return d === 1 || (v - big) % 2 === 0; }, errs = [x, x + d, big + d, big - d, Math.floor(S / 3) + d, Math.floor(S / 3) + 2 * d].filter(par);
    var ex = kind[0] === "자연수" ? "x, x + 1, x + 2" : "x, x + 2, x + 4";
    return mcNum("연속하는 세 " + kind[0] + "의 합이 " + S + (le ? " 이하일" : "보다 작을") + " 때, 이와 같은 세 " + kind[0] + " 중 가장 큰 수가 될 수 있는 가장 큰 값은?", big, errs,
      "세 " + kind[0] + "를 " + ex + "라 하면 " + (kind[0] === "자연수" ? "x + (x + 1) + (x + 2) = 3x + 3" : "x + (x + 2) + (x + 4) = 3x + 6") + " " + (le ? "≤" : LT) + " " + S + " → 3x " + (le ? "≤" : LT) + " " + (S - 3 * d) + " → x " + (le ? "≤" : LT) + " " + F(bound) +
      (kind[0] === "자연수" ? "" : " → x는 " + kind[0]) + " → x의 최댓값은 " + x + " → 가장 큰 수는 " + x + " + " + 2 * d + " = " + big, { ok: OK.nat, near: function () { return [-3, -2, -1, 1, 2, 3].map(function (k) { return big + k * d; }); } });
  }); }
  // 정가·원가·이익
  function profitData() {
    return retry(function () {
      var A = 1000 * ri(4, 30), p = pick([20, 25, 30, 40, 50]), q = 5 * ri(1, p / 5 - 1), x = A * (p - q) / 100;
      if (x % 100) return null;
      return { A: A, p: p, q: q, x: x, P: A * (100 + p) / 100 };
    });
  }
  function nw_profit() { return retry(function () {
    if (pick([0, 1])) {
      var D = profitData(), A = D.A, p = D.p, q = D.q, Pp = D.P;
      return mcNum("원가가 " + cm(A) + "원인 물건에 원가의 " + p + "%의 이익을 붙여 정가를 정했습니다. 이 물건을 정가에서 할인하여 팔아도 원가의 " + q + "% 이상의 이익을 얻으려면, 최대 얼마까지 할인할 수 있는가?", D.x,
        [A * q / 100, A * p / 100, Pp * (p - q) / 100, A * (p + q) / 100],
        "정가는 " + cm(A) + " × " + FE(100 + p, 100) + " = " + cm(Pp) + "원. x원 할인한다고 하면 (판 값) " + M + " (원가) ≥ (원가의 " + q + "%): (" + cm(Pp) + " " + M + " x) " + M + " " + cm(A) + " ≥ " + cm(A) + " × " + FE(q, 100) + " → " + cm(A * p / 100) + " " + M + " x ≥ " + cm(A * q / 100) + " → x ≤ " + cm(D.x) + " → 최대 " + cm(D.x) + "원", { ok: OK.nat, u: "원", fmt: function (v) { return cm(v[0]); }, near: function () { return [-3, -2, -1, 1, 2, 3].map(function (k) { return D.x + 100 * k; }); } });
    }
    var p2 = pick([20, 25, 30, 40, 50, 60, 80, 100]), q2 = ri(1, p2 - 1), r = Q(100 * (p2 - q2), 100 + p2); if (!isInt(r) || r[0] % 5 && r[0] > 10 || r[0] < 5) return null;
    var A2 = 1000 * ri(2, 20), P2 = A2 * (100 + p2) / 100, R2 = A2 * (100 + q2) / 100;
    return mcNum("원가가 " + cm(A2) + "원인 물건에 원가의 " + p2 + "%의 이익을 붙여 정가를 정했습니다. 이 물건을 정가의 몇 %까지 할인하여 팔아야 원가의 " + q2 + "% 이상의 이익을 얻을 수 있는가?", r, [p2 - q2, Q(100 * (p2 - q2), 100 + q2), Q(100 * (p2 + q2), 100 + p2)],
      "정가는 " + cm(A2) + " × " + FE(100 + p2, 100) + " = " + cm(P2) + "원. 정가의 x%를 할인하여 판 값이 원가의 " + (100 + q2) + "% 이상이어야 하므로 " + cm(P2) + " × (1 " + M + " " + FE("x", 100) + ") ≥ " + cm(A2) + " × " + FE(100 + q2, 100) + " → " + cm(P2) + " " + M + " " + F(Q(P2, 100)) + "x ≥ " + cm(R2) + " → " + F(Q(P2, 100)) + "x ≤ " + cm(P2 - R2) + " → x ≤ " + F(r) + " → 최대 " + F(r) + "%", { ok: OK.nat, u: "%", near: function () { return [-10, -5, 5, 10, 15].map(function (k) { return r[0] + k; }); } });
  }); }
  // 갈 때와 올 때 길이 다른 경우
  function nw_route() { return retry(function () {
    var a = pick([2, 3, 4, 5]), b = pick([3, 4, 5, 6]), k = pick([1, 2, 3]), T = pick([2, 3, 4]); if (a === b) return null;
    var D = Q(T * a * b - k * a, a + b); if (D[0] <= 0 || 10 % D[1]) return null;
    var w1 = Q(T * a * b, a + b), w2 = Q(T * a * b + k * a, a + b), w3 = qa(D, Q(k)), w4 = Q(T * a * b - k, a + b);
    var place = pick(["공원", "도서관", "전망대", "약수터"]);
    return mcNum("집에서 " + place + "까지 갈 때는 시속 " + a + " km로 걷고, 올 때는 갈 때보다 " + k + " km 더 먼 길을 시속 " + b + " km로 걸어서 전체 걸리는 시간이 " + T + "시간 이내가 되게 하려고 합니다. 갈 때 걷는 거리는 최대 몇 km인가?", D, [w1, w2, w3, w4],
      "갈 때 걷는 거리를 x km라 하면 올 때는 (x + " + k + ") km → " + FE("x", a) + " + " + FE("x + " + k, b) + " ≤ " + T + " → 양변에 " + a * b + jo(a * b, "을") + " 곱하면 " + b + "x + " + a + "(x + " + k + ") ≤ " + T * a * b + " → " + (a + b) + "x ≤ " + (T * a * b - k * a) + " → x ≤ " + qdec(D) + " → 최대 " + qdec(D) + " km", { dec: true, u: " km", ok: OK.pos });
  }); }
  // 서술형
  function ns_max() { return retry(function () {
    var a = 100 * ri(8, 20), b = 100 * ri(4, a / 100 - 2), n = ri(8, 20), x0 = ri(2, n - 2), Mx = a * x0 + b * (n - x0) + 100 * ri(1, (a - b) / 100 - 1);
    var bound = Q(Mx - b * n, a - b); if (isInt(bound)) return null;
    return sr("한 개에 " + cm(a) + "원인 빵과 한 개에 " + cm(b) + "원인 우유를 합하여 " + n + "개를 사려고 합니다. 전체 가격이 " + cm(Mx) + "원 이하가 되게 하려면 빵은 최대 몇 개까지 살 수 있는지 구하는 과정을 쓰고 답을 구하세요.", [
      ["미지수를 정하고 부등식을 세운 경우", "빵을 x개 산다고 하면 우유는 (" + n + " " + M + " x)개이므로 " + cm(a) + "x + " + cm(b) + "(" + n + " " + M + " x) ≤ " + cm(Mx), 3],
      ["부등식을 푼 경우", cm(a) + "x + " + cm(b * n) + " " + M + " " + cm(b) + "x ≤ " + cm(Mx) + " → " + cm(a - b) + "x ≤ " + cm(Mx - b * n) + " → x ≤ " + F(bound), 2],
      ["답을 구한 경우", "x는 자연수이므로 빵은 최대 " + x0 + "개까지 살 수 있어요.", 1]
    ], x0 + "개");
  }); }
  function ns_better() { return retry(function () {
    var N = pick([20, 25, 30, 40]), d = pick([10, 20, 25, 30]), p = 1000 * ri(2, 8), thr = N * (100 - d) / 100, mn = Math.floor(thr) + 1;
    return sr("어느 미술관의 입장료는 한 사람당 " + cm(p) + "원이고, " + N + "명 이상의 단체는 입장료의 " + d + "%를 할인해 줍니다. " + N + "명 미만의 단체가 입장할 때, 몇 명 이상이면 " + N + "명의 단체 입장권을 사는 것이 유리한지 구하는 과정을 쓰고 답을 구하세요.", [
      ["미지수를 정하고 부등식을 세운 경우", "x명이 입장한다고 하면 (x명의 입장료) " + GT + " (" + N + "명 단체 입장료): " + cm(p) + "x " + GT + " " + cm(p) + " × " + N + " × " + FE(100 - d, 100), 3],
      ["부등식을 푼 경우", "x " + GT + " " + N + " × " + FE(100 - d, 100) + " = " + K.qdec(Q(N * (100 - d), 100)), 2],
      ["답을 구한 경우", "x는 자연수이므로 " + mn + "명 이상이면 유리해요.", 1]
    ], mn + "명 이상");
  }); }
  function ns_trip() { return retry(function () {
    var a = pick([2, 3, 4]), b = pick([3, 4, 5, 6]), t = pick([2, 3, 4, 5]); if (b <= a) return null;
    var D = Q(t * a * b, a + b); if (10 % D[1]) return null;
    return sr("등산을 하는데 올라갈 때는 시속 " + a + " km로, 내려올 때는 같은 길을 시속 " + b + " km로 걸어서 " + t + "시간 이내에 돌아오려고 합니다. 최대 몇 km 지점까지 올라갔다 내려올 수 있는지 구하는 과정을 쓰고 답을 구하세요.", [
      ["미지수를 정하고 부등식을 세운 경우", "올라간 거리를 x km라 하면 " + FE("x", a) + " + " + FE("x", b) + " ≤ " + t, 3],
      ["부등식을 푼 경우", "양변에 " + a * b + jo(a * b, "을") + " 곱하면 " + b + "x + " + a + "x ≤ " + t * a * b + " → x ≤ " + qdec(D), 2],
      ["답을 구한 경우", "최대 " + qdec(D) + " km 지점까지 올라갔다 내려올 수 있어요.", 1]
    ], qdec(D) + " km");
  }); }
  function ns_count() { return retry(function () {
    var k = ri(2, 4), c = ri(-5, 9), n = ri(2, 4), le = pick([1, 0]), sg = le ? "≤" : "<", lo = k * n - c, hi = k * (n + 1) - c, rhs = FE("a" + sc(c), k);
    return sr("x에 대한 일차부등식 " + X(k + "x " + M + " a " + IH(sg) + " " + num(c)) + jo(c, "을") + " 만족하는 자연수 x가 " + n + "개일 때, 상수 a의 값의 범위를 구하는 과정을 쓰고 답을 구하세요.", [
      ["부등식의 해를 a를 사용하여 나타낸 경우", k + "x " + IH(sg) + " a" + sc(c) + " → x " + IH(sg) + " " + rhs, 2],
      ["자연수 해가 " + n + "개일 조건을 세운 경우", "자연수 해가 1, 2, …, " + n + "의 " + n + "개뿐이어야 하므로 " + n + " " + (le ? "≤" : LT) + " " + rhs + " " + (le ? LT : "≤") + " " + (n + 1), 3],
      ["a의 값의 범위를 구한 경우", (le ? num(lo) + " ≤ a " + LT + " " + num(hi) : num(lo) + " " + LT + " a ≤ " + num(hi)), 1]
    ], X(le ? num(lo) + " ≤ a " + LT + " " + num(hi) : num(lo) + " " + LT + " a ≤ " + num(hi)));
  }); }
  function ns_same() { return retry(function () {
    var B = nz(-6, 6), e = ri(1, 4), p = nz(-5, 5), s2 = p - e, r = ri(-9, 9), t = r + e * B, sg = pick(["<", "≤"]);
    var f = ri(2, 3), v = nz(-4, 4), u = v + f, w = ri(-8, 8), a = f * B - w; if (!u) return null;
    return sr("다음 두 일차부등식의 해가 서로 같을 때, 상수 a의 값을 구하는 과정을 쓰고 답을 구하세요.<br>" + X(poly([[p, "x"], [r, ""]]) + " " + IH(sg) + " " + poly([[s2, "x"], [t, ""]])) + ",&nbsp;&nbsp;" + X(poly([[u, "x"]]) + " " + M + " a " + IH(sg) + " " + poly([[v, "x"], [w, ""]])), [
      ["첫째 부등식을 푼 경우", poly([[e, "x"]]) + " " + IH(sg) + " " + num(e * B) + " → x " + IH(sg) + " " + num(B), 2],
      ["둘째 부등식의 해를 a를 사용하여 나타낸 경우", poly([[f, "x"]]) + " " + IH(sg) + " a" + sc(w) + " → x " + IH(sg) + " " + FE("a" + sc(w), f), 2],
      ["a의 값을 구한 경우", "두 해가 같으므로 " + FE("a" + sc(w), f) + " = " + num(B) + " → a = " + num(a), 2]
    ], "a = " + num(a));
  }); }
  function ns_salt() { return retry(function () {
    var a = pick([8, 10, 12, 15, 20]), c = ri(2, a - 1), m = pick([100, 200, 300, 400, 500]), x = m * (a - c) / c;
    if (x !== Math.floor(x)) return null;
    return sr(a + "%의 소금물 " + m + " g에 물을 넣어 농도가 " + c + "% 이하가 되게 하려고 합니다. 물을 최소 몇 g 넣어야 하는지 구하는 과정을 쓰고 답을 구하세요.", [
      ["미지수를 정하고 부등식을 세운 경우", "물을 x g 넣는다고 하면 소금의 양은 변하지 않으므로 " + FE(a, 100) + " × " + m + " ≤ " + FE(c, 100) + " × (" + m + " + x)", 3],
      ["부등식을 푼 경우", a * m + " ≤ " + c * m + " + " + c + "x → " + c + "x ≥ " + (a - c) * m + " → x ≥ " + x, 2],
      ["답을 구한 경우", "물을 최소 " + x + " g 넣어야 해요.", 1]
    ], x + " g");
  }); }

  function ns_profit() { return retry(function () {
    var D = profitData(), A = D.A, p = D.p, q = D.q, Pp = D.P;
    return sr("원가가 " + cm(A) + "원인 물건에 원가의 " + p + "%의 이익을 붙여 정가를 정했습니다. 이 물건을 정가에서 할인하여 팔아도 원가의 " + q + "% 이상의 이익을 얻으려면, 최대 얼마까지 할인할 수 있는지 구하는 과정을 쓰고 답을 구하세요.", [
      ["정가를 구한 경우", "(정가) = " + cm(A) + " × (1 + " + FE(p, 100) + ") = " + cm(Pp) + "(원)", 1],
      ["미지수를 정하고 부등식을 세운 경우", "x원 할인한다고 하면 (" + cm(Pp) + " " + M + " x) " + M + " " + cm(A) + " ≥ " + cm(A) + " × " + FE(q, 100), 3],
      ["부등식을 풀어 답을 구한 경우", cm(A * p / 100) + " " + M + " x ≥ " + cm(A * q / 100) + " → x ≤ " + cm(D.x) + " → 최대 " + cm(D.x) + "원까지 할인할 수 있어요.", 2]
    ], cm(D.x) + "원");
  }); }
  var ineq = { id: "ineq", name: "일차부등식",
    mc: [[n_prop, 1], [n_write, 1], [n_isineq, 1], [n_solve, 1], [n_line, 1], [n_lineQ, 1],
      [n_frac, 2], [n_nat, 2], [n_given, 2], [n_range, 2], [nw_max, 2], [nw_better, 2], [nw_avg, 2], [nw_trip, 2], [nw_plan, 2], [nw_consec, 2],
      [n_same, 3], [n_param, 3], [n_count, 3], [nw_salt, 3], [nw_group, 3], [nw_shop, 3], [nw_profit, 3], [nw_route, 3]],
    sr: [[ns_max, 2], [ns_better, 2], [ns_trip, 2], [ns_profit, 2], [ns_count, 3], [ns_same, 3], [ns_salt, 3]] };

  /* =================================================================
     연립방정식
     ================================================================= */
  function ans2(x, y) { return "x = " + num(x) + ", y = " + num(y); }
  function e2(a, b, c) { return poly([[a, "x"], [b, "y"]]) + " = " + num(c); }
  function s_is2() { return retry(function () {
    var yes = pick([1, 0]) === 1, Y = [], N = [];
    var a = nz(-5, 5), b = nz(-5, 5); Y.push({ t: X(e2(a, b, ri(-9, 9))), w: "미지수가 2개인 일차방정식이에요." });
    var k = nz(-4, 4), c = ri(-6, 6); Y.push({ t: X("x = " + poly([[k, "y"], [c, ""]])), w: "정리하면 " + poly([[1, "x"], [-k, "y"]]) + " = " + num(c) + " → 미지수가 2개인 일차방정식이에요." });
    var p = nz(-4, 4), q = ri(-6, 6); Y.push({ t: X("x² " + (p < 0 ? M + " " + (p === -1 ? "" : -p) : "+ " + (p === 1 ? "" : p)) + "x + y = x²" + sc(q)), w: "x²이 지워져 " + poly([[p, "x"], [1, "y"]]) + " = " + num(q) + " → 미지수가 2개인 일차방정식이에요." });
    var m = ri(2, 4), n2 = ri(1, 9); Y.push({ t: X(m + "(x " + M + " y) = x + " + n2), w: "정리하면 " + poly([[m - 1, "x"], [-m, "y"]]) + " = " + n2 + " → 미지수가 2개인 일차방정식이에요." });
    N.push({ t: X(poly([[nz(-5, 5), "x"], [nz(-5, 5), "y"], [nz(-9, 9), ""]])), w: "등식이 아니에요." });
    N.push({ t: X("x² + " + poly([[ri(1, 4), "y"]]) + " = " + ri(1, 9)), w: "x의 차수가 2예요." });
    N.push({ t: X("xy = " + ri(2, 9)), w: "xy의 차수가 2예요." });
    N.push({ t: X(poly([[nz(-5, 5), "x"], [nz(-9, 9), ""]]) + " = " + num(ri(-9, 9))), w: "미지수가 1개예요." });
    var r = ri(2, 4), s = ri(1, 9); N.push({ t: X(r + "(x + y) = " + r + "x + " + s), w: "정리하면 " + r + "y = " + s + " → 미지수가 1개예요." });
    N.push({ t: X("x + " + FE(1, "y") + " = " + ri(2, 7)), w: "분모에 미지수가 있어요." });
    return mcTF("다음 중 미지수가 2개인 일차방정식" + (yes ? "인 것은?" : "이 아닌 것은?"), yes ? "옳은" : "옳지 않은", Y, N, "", { all: true });
  }); }
  function s_natcount() { return retry(function () {
    var a = ri(1, 4), b = ri(1, 5), c = ri(8, 30), sols = [], with0 = 0;
    for (var x = 0; x <= c; x++) { var rem = c - a * x; if (rem < 0) break; if (rem % b === 0) { if (x > 0 && rem / b > 0) sols.push([x, rem / b]); else with0++; } }
    if (sols.length < 2 || sols.length > 7) return null;
    return mcNum("x, y가 자연수일 때, 일차방정식 " + X(e2(a, b, c)) + "의 해의 개수는?", sols.length, [sols.length + with0, sols.length + 1, sols.length - 1],
      "x = 1, 2, 3, …을 차례로 넣어 y도 자연수인 것을 찾으면 " + sols.map(function (s) { return pt(s[0], s[1]); }).join(", ") + " → " + sols.length + "개", { ok: OK.nat, u: "개" });
  }); }
  function s_issol() { return retry(function () {
    var b = pick([1, -1, 2, -2, 3]), m = nz(-3, 3), a = b * m, c = b * ri(-6, 6), yes = pick([1, 0]) === 1;
    var xs = shuffle([-3, -2, -1, 0, 1, 2, 3, 4]).slice(0, 6), Tr = [], Fa = [];
    xs.forEach(function (x, i) { var y = (c - a * x) / b; Tr.push({ t: X(pt(x, y)), w: "", g: i }); Fa.push({ t: X(pt(x, y + pick([1, -1]))), w: "x = " + num(x) + "일 때 y = " + num(y), g: i }); });
    return mcTF("다음 중 일차방정식 " + X(e2(a, b, c)) + "의 해" + (yes ? "인 것은?" : "가 아닌 것은?"), yes ? "옳은" : "옳지 않은", Tr, Fa, "x, y의 값을 대입하여 등식이 성립하는지 확인해요.");
  }); }
  function sysPair(lv) {
    return retry(function () {
      var x = nz(-6, 6), y = nz(-6, 6), a1 = nz(-5, 5), b1 = nz(-5, 5), a2 = nz(-5, 5), b2 = lv ? nz(-5, 5) : pick([b1, -b1, 2 * b1, nz(-5, 5)]);
      if (a1 * b2 - a2 * b1 === 0 || Math.abs(b2) > 6) return null;
      return { x: x, y: y, a1: a1, b1: b1, c1: a1 * x + b1 * y, a2: a2, b2: b2, c2: a2 * x + b2 * y };
    });
  }
  function elimSol(S) {
    var L = lcm(Math.abs(S.b1), Math.abs(S.b2)), k1 = L / Math.abs(S.b1), k2 = L / Math.abs(S.b2), same = (S.b1 > 0) === (S.b2 > 0);
    var xa = same ? S.a1 * k1 - S.a2 * k2 : S.a1 * k1 + S.a2 * k2, cc = same ? S.c1 * k1 - S.c2 * k2 : S.c1 * k1 + S.c2 * k2;
    return (k1 === 1 ? "①" : "① × " + k1) + " " + (same ? M : "+") + " " + (k2 === 1 ? "②로" : "② × " + k2 + jo(k2, "으로")) + " y를 없애면 " + poly([[xa, "x"]]) + " = " + num(cc) + " → x = " + num(S.x) + ", ①에 대입하면 y = " + num(S.y);
  }
  function s_solve() { return retry(function () {
    var S = sysPair(pick([0, 1])), x = S.x, y = S.y;
    var ws = [pt(y, x), pt(-x, -y), pt(x, -y), pt(-x, y), pt(x + 1, y), pt(x, y - 1)].map(X);
    return mcStr("연립방정식 " + sysB("① " + e2(S.a1, S.b1, S.c1), "② " + e2(S.a2, S.b2, S.c2)) + "의 해를 (x, y)라 할 때, (x, y)는?", X(pt(x, y)), ws, elimSol(S));
  }); }
  function s_given1() { return retry(function () {
    var a = nz(-5, 5), b = nz(-5, 5), x0 = nz(-4, 4), y0 = nz(-4, 4); if (x0 * x0 === y0 * y0) return null;
    var c1 = a * x0 + b * y0, c2 = b * x0 + a * y0, ask = pick(["a + b", "a " + M + " b", "ab"]), v = ask === "a + b" ? a + b : ask === "ab" ? a * b : a - b;
    var vb = function (A, B) { return ask === "a + b" ? A + B : ask === "ab" ? A * B : A - B; };
    return mcNum("연립방정식 " + sysB("ax + by = " + num(c1), "bx + ay = " + num(c2)) + "의 해가 x = " + num(x0) + ", y = " + num(y0) + "일 때, 상수 a, b에 대하여 " + ask + "의 값은?", v, [vb(b, a), vb(-a, -b), vb(a, -b), vb(-a, b)],
      "x = " + num(x0) + ", y = " + num(y0) + jo(y0, "을") + " 대입하면 " + poly([[x0, "a"], [y0, "b"]]) + " = " + num(c1) + ", " + poly([[y0, "a"], [x0, "b"]]) + " = " + num(c2) + " → 두 식을 연립하면 a = " + num(a) + ", b = " + num(b) + " → " + ask + " = " + num(v), { ok: OK.int });
  }); }
  function s_elim() { return retry(function () {
    var S = sysPair(1), varX = pick([1, 0]), c1 = varX ? S.a1 : S.b1, c2 = varX ? S.a2 : S.b2;
    var L = lcm(Math.abs(c1), Math.abs(c2)), k1 = L / Math.abs(c1), k2 = L / Math.abs(c2), same = (c1 > 0) === (c2 > 0);
    if (k1 === 1 && k2 === 1) return null;
    var f = function (p, op, q) { return X((p === 1 ? "①" : "① × " + p) + " " + op + " " + (q === 1 ? "②" : "② × " + q)); };
    var right = f(k1, same ? M : "+", k2), ws = [f(k1, same ? "+" : M, k2), f(k2, same ? M : "+", k1), f(k2, same ? "+" : M, k1)];
    var o1 = varX ? S.b1 : S.a1, o2 = varX ? S.b2 : S.a2, L2 = lcm(Math.abs(o1), Math.abs(o2)), same2 = (o1 > 0) === (o2 > 0);
    ws.push(f(L2 / Math.abs(o1), same2 ? M : "+", L2 / Math.abs(o2)));
    return mcStr("연립방정식 " + sysB("① " + e2(S.a1, S.b1, S.c1), "② " + e2(S.a2, S.b2, S.c2)) + "에서 " + (varX ? "x" : "y") + "를 없애려고 할 때, 필요한 식은?", right, ws,
      (varX ? "x" : "y") + "의 계수의 절댓값을 " + L + jo(L, "으로") + " 맞추려면 ①에 " + k1 + ", ②에 " + k2 + jo(k2, "을") + " 곱하고, 부호가 " + (same ? "같으므로 빼요" : "다르므로 더해요") + ".");
  }); }
  function s_coef() { return retry(function () {
    var a1 = nz(-9, 9), b1 = nz(-9, 9), p = pick([2, 3, 4, 6]), q = pick([2, 3, 4, 5, 6]); if (p === q) return null;
    var u = nz(-3, 3), w = nz(-3, 3), x = p * u, y = q * w, sY = pick([1, -1]), c2 = u + sY * w, c1 = a1 * x + b1 * y, L = lcm(p, q);
    if (a1 * sY * L / q - b1 * L / p === 0 || (a1 % 10 === 0 && b1 % 10 === 0)) return null;
    var d = function (n) { return dec(n); }, dp = function (a, b) { var s = (a < 0 ? M : "") + (Math.abs(a) === 10 ? "" : dec(Math.abs(a))) + "x" + (b < 0 ? " " + M + " " : " + ") + (Math.abs(b) === 10 ? "" : dec(Math.abs(b))) + "y"; return s; };
    var ask = pick(["x + y", "x " + M + " y", "xy"]), v = function (X_, Y_) { return ask === "x + y" ? X_ + Y_ : ask === "xy" ? X_ * Y_ : X_ - Y_; };
    return mcNum("연립방정식 " + sysB(dp(a1, b1) + " = " + d(c1), FE("x", p) + (sY > 0 ? " + " : " " + M + " ") + FE("y", q) + " = " + num(c2)) + "의 해가 x = a, y = b일 때, " + ask.replace(/x/g, "a").replace(/y/g, "b") + "의 값은?", v(x, y), [v(y, x), v(-x, y), v(x, -y), v(-x, -y)],
      "첫째 식 × 10: " + poly([[a1, "x"], [b1, "y"]]) + " = " + num(c1) + ", 둘째 식 × " + L + ": " + poly([[L / p, "x"], [sY * L / q, "y"]]) + " = " + num(L * c2) + " → 연립하여 풀면 x = " + num(x) + ", y = " + num(y) + " → " + num(v(x, y)), { ok: OK.int });
  }); }
  function s_abc() { return retry(function () {
    var x = nz(-5, 5), y = nz(-5, 5), p1 = nz(-4, 4), q1 = nz(-4, 4), p2 = nz(-4, 4), q2 = nz(-4, 4); if (p1 * q2 - p2 * q1 === 0) return null;
    var C = ri(-9, 9), r1 = C - p1 * x - q1 * y, r2 = C - p2 * x - q2 * y;
    var E1 = poly([[p1, "x"], [q1, "y"], [r1, ""]]), E2 = poly([[p2, "x"], [q2, "y"], [r2, ""]]);
    return mcStr("방정식 " + X(E1 + " = " + E2 + " = " + num(C)) + "의 해를 (x, y)라 할 때, (x, y)는?", X(pt(x, y)), [pt(y, x), pt(-x, -y), pt(x, -y), pt(-x, y), pt(x + 1, y + 1)].map(X),
      "A = B = C 꼴은 {A = C, B = C}로 바꾸어 풀어요: " + poly([[p1, "x"], [q1, "y"]]) + " = " + num(C - r1) + ", " + poly([[p2, "x"], [q2, "y"]]) + " = " + num(C - r2) + " → " + ans2(x, y));
  }); }
  function s_cond() { return retry(function () {
    var y0 = nz(-4, 4), t = pick([0, 1, 2]), x0, cond, cw;
    if (t === 0) { var k = pick([2, 3, 4]); x0 = k * y0; cond = "x의 값이 y의 값의 " + k + "배인"; cw = "x = " + poly([[k, "y"]]); }
    else if (t === 1) { x0 = nz(-5, 5); if (x0 + y0 === 0) return null; cond = "x의 값과 y의 값의 합이 " + num(x0 + y0) + "인"; cw = "x + y = " + num(x0 + y0); }
    else { var dd = nz(-5, 5); x0 = y0 + dd; if (!x0) return null; cond = "x의 값이 y의 값보다 " + Math.abs(dd) + "만큼 " + (dd > 0 ? "크다는" : "작다는"); cw = "x = y" + sc(dd); }
    if (!x0) return null;
    var p = nz(-4, 4), q = nz(-4, 4), r = p * x0 + q * y0, a = nz(-5, 5), s2 = nz(-4, 4), tt = a * x0 + s2 * y0;
    var cB = t === 0 ? -k : t === 1 ? 1 : -1; if (p * cB - q === 0) return null; // 조건식과 첫째 식이 평행(또는 같은 식)이면 해가 정해지지 않음
    var wa = (tt - s2 * x0) % y0 === 0 ? (tt - s2 * x0) / y0 : null;
    return mcNum("연립방정식 " + sysB(e2(p, q, r), "ax" + term(s2, "y") + " = " + num(tt)) + "의 해가 " + cond + " 조건을 만족할 때, 상수 a의 값은?", a, [-a, wa, a + 1, a - 1].filter(function (z) { return z !== null; }),
      "조건 " + cw + joE(cw, "과") + " " + e2(p, q, r) + joE(e2(p, q, r), "을") + " 연립하면 x = " + num(x0) + ", y = " + num(y0) + " → ax" + term(s2, "y") + " = " + num(tt) + "에 대입하면 " + poly([[x0, "a"], [s2 * y0, ""]]) + " = " + num(tt) + " → a = " + num(a), { ok: OK.int });
  }); }
  function s_none() { return retry(function () {
    var mode = pick(["none", "inf"]), sysS = function (a, b, c, d, e, f) { return sysB(e2(a, b, c), e2(d, e, f)); }, T = [], Fa = [];
    var mk = function (kind) {
      var a = nz(-4, 4), b = nz(-4, 4), c = ri(-8, 8), k = pick([2, 3, -2, -1]);
      if (kind === "inf") return { t: sysS(a, b, c, k * a, k * b, k * c), w: "둘째 식이 첫째 식의 " + num(k) + "배 → 해가 무수히 많아요" };
      if (kind === "none") { var c2; do { c2 = ri(-9, 9); } while (c2 === k * c); return { t: sysS(a, b, c, k * a, k * b, c2), w: "x, y의 계수의 비는 같고 상수항의 비가 달라요 → 해가 없어요" }; }
      var d, e; do { d = nz(-4, 4); e = nz(-4, 4); } while (a * e - b * d === 0); return { t: sysS(a, b, c, d, e, ri(-9, 9)), w: "x, y의 계수의 비가 달라요 → 해가 하나뿐이에요" };
    };
    var right = mk(mode), others = [mk(mode === "none" ? "inf" : "none"), mk("one"), mk("one"), mk("one"), mk("one")];
    return mcStr("다음 연립방정식 중 해가 " + (mode === "none" ? "없는" : "무수히 많은") + " 것은?", right.t, others.map(function (o) { return o.t; }),
      function (ch, t) { var all = [right].concat(others), mp = {}; all.forEach(function (o) { mp[norm(o.t)] = o.w; }); return ch.map(function (c, i) { return NUMS[i] + " " + mp[norm(c)]; }).join("<br>"); });
  }); }
  function s_inf() {
    var p = nz(-5, 5), q = nz(-5, 5), k = pick([2, 3, -2, -3]), r = nz(-6, 6);
    if (pick([0, 1])) return mcNum("연립방정식 " + sysB("ax" + term(k * q, "y") + " = " + num(k * r), e2(p, q, "b").replace(" = b", " = b")) + "의 해가 무수히 많을 때, 상수 a, b에 대하여 a + b의 값은?", k * p + r, [k * p + k * r, p + r, k * p - r, -(k * p + r)],
      "해가 무수히 많으려면 두 식이 같아야 해요. 둘째 식의 양변에 " + pi(k) + jo(k, "을") + " 곱하면 " + poly([[k * p, "x"], [k * q, "y"]]) + " = " + poly([[k, "b"]]) + " → 첫째 식과 비교하면 a = " + num(k * p) + ", " + poly([[k, "b"]]) + " = " + num(k * r) + " → b = " + num(r) + " → a + b = " + num(k * p + r), { ok: OK.int });
    var c1; do { c1 = nz(-12, 12); } while (c1 === k * r);
    return mcNum("연립방정식 " + sysB("ax" + term(k * q, "y") + " = " + num(c1), e2(p, q, r)) + "의 해가 없을 때, 상수 a의 값은?", k * p, [p, -k * p, k * q, k + p],
      "해가 없으려면 x, y의 계수의 비는 같고 상수항의 비는 달라야 해요: " + FE("a", num(p)) + " = " + FE(num(k * q), num(q)) + " ≠ " + FE(num(c1), num(r)) + " → a = " + num(k * p), { ok: OK.int });
  }
  function s_swap() { return retry(function () {
    var a = nz(-5, 5), b = nz(-5, 5), x1 = nz(-4, 4), y1 = nz(-4, 4);
    if (a * a === b * b || x1 * x1 === y1 * y1) return null;
    var c1 = b * x1 + a * y1, c2 = a * x1 + b * y1, det = a * a - b * b, x = (c1 * a - b * c2) / det, y = (a * c2 - b * c1) / det;
    if (x !== Math.floor(x) || y !== Math.floor(y) || Math.abs(x) > 12 || Math.abs(y) > 12 || (x === x1 && y === y1)) return null;
    return mcStr("연립방정식 " + sysB("ax + by = " + num(c1), "bx + ay = " + num(c2)) + "에서 a와 b를 서로 바꾸어 놓고 풀었더니 해가 x = " + num(x1) + ", y = " + num(y1) + ([0, 1, 3, 6, 7, 8].indexOf(Math.abs(y1) % 10) >= 0 ? "이었습니다." : "였습니다.") + " 처음 연립방정식의 해를 (x, y)라 할 때, (x, y)는?", X(pt(x, y)), [pt(x1, y1), pt(a, b), pt(b, a), pt(-x, -y), pt(x, -y), pt(-x, y)].map(X),
      "바꾼 연립방정식 bx + ay = " + num(c1) + ", ax + by = " + num(c2) + "에 x = " + num(x1) + ", y = " + num(y1) + jo(y1, "을") + " 대입하면 " + poly([[y1, "a"], [x1, "b"]]) + " = " + num(c1) + ", " + poly([[x1, "a"], [y1, "b"]]) + " = " + num(c2) + " → a = " + num(a) + ", b = " + num(b) + ". 처음 연립방정식 " + e2(a, b, c1) + ", " + e2(b, a, c2) + joE(e2(b, a, c2), "을") + " 풀면 " + ans2(x, y));
  }); }
  function s_samesol() { return retry(function () {
    var x = nz(-5, 5), y = nz(-5, 5), p1 = nz(-4, 4), q1 = nz(-4, 4), p3 = nz(-4, 4), q3 = nz(-4, 4); if (p1 * q3 - p3 * q1 === 0) return null;
    var a = nz(-4, 4), b = nz(-4, 4); if (a === b) return null;
    var E1 = e2(p1, q1, p1 * x + q1 * y), E3 = e2(p3, q3, p3 * x + q3 * y), c2 = a * x - b * y, c4 = b * x + a * y;
    return mcNum("다음 두 연립방정식의 해가 서로 같을 때, 상수 a, b에 대하여 a + b의 값은?<br>" + sysB(E1, "ax " + M + " by = " + num(c2)) + "&nbsp;&nbsp;&nbsp;" + sysB("bx + ay = " + num(c4), E3), a + b, [a - b, b - a, -(a + b), a * b],
      "a, b가 없는 두 식 " + E1 + ", " + E3 + joE(E3, "을") + " 연립하면 " + ans2(x, y) + " → 나머지 두 식에 대입하면 " + poly([[x, "a"], [-y, "b"]]) + " = " + num(c2) + ", " + poly([[y, "a"], [x, "b"]]) + " = " + num(c4) + " → a = " + num(a) + ", b = " + num(b) + " → a + b = " + num(a + b), { ok: OK.int });
  }); }
  function misread() { // 갑은 a를, 을은 b를 잘못 보고 풂
    return retry(function () {
      var a = nz(-4, 4), b = nz(-4, 4), x = nz(-4, 4), y = nz(-4, 4), p = nz(-3, 3), q = nz(-3, 3);
      // 처음 연립방정식: ax + p y = c1 ... (1),  q x − b y = c2 ... (2)
      var c1 = a * x + p * y, c2 = q * x - b * y;
      // 갑: a를 잘못 봄 → (2)는 맞음. 갑의 해 (x1, y1)는 (2) 위의 다른 점
      var x1 = nz(-5, 5); if ((c2 - q * x1) % (-b) !== 0) return null; var y1 = (c2 - q * x1) / (-b); if (x1 === x || Math.abs(y1) > 9) return null;
      // 을: b를 잘못 봄 → (1)은 맞음
      var x2 = nz(-5, 5); if ((c1 - a * x2) % p !== 0) return null; var y2 = (c1 - a * x2) / p; if (x2 === x || x2 === x1 || Math.abs(y2) > 9) return null;
      if (!x1 || !x2 || !y1 && !y2) return null;
      if (q * x1 - c2 === 0 || y1 === 0) return null;
      if (-a * b - p * q === 0) return null; // 처음 연립방정식의 해가 하나로 정해져야 함
      return { a: a, b: b, x: x, y: y, p: p, q: q, c1: c1, c2: c2, x1: x1, y1: y1, x2: x2, y2: y2 };
    });
  }
  function s_misread() {
    var S = misread(), nm = pick(NAMES);
    return mcNum("연립방정식 " + sysB("ax" + term(S.p, "y") + " = " + num(S.c1), poly([[S.q, "x"]]) + " " + M + " by = " + num(S.c2)) + jo(S.c2, "을") + " 푸는데 " + joN(nm[0], "은") + " a를 잘못 보고 풀어서 x = " + num(S.x1) + ", y = " + num(S.y1) + jo(S.y1, "을") + " 얻었고, " + joN(nm[1], "은") + " b를 잘못 보고 풀어서 x = " + num(S.x2) + ", y = " + num(S.y2) + jo(S.y2, "을") + " 얻었습니다. 상수 a, b에 대하여 a + b의 값은?", S.a + S.b, [S.a - S.b, S.b - S.a, -(S.a + S.b), S.a * S.b],
      joN(nm[0], "은") + " a를 잘못 보았으므로 둘째 식은 바르게 보았어요: " + poly([[S.q * S.x1, ""], [-S.y1, "b"]]) + " = " + num(S.c2) + " → b = " + num(S.b) + ". " + joN(nm[1], "은") + " b를 잘못 보았으므로 첫째 식은 바르게 보았어요: " + poly([[S.x2, "a"], [S.p * S.y2, ""]]) + " = " + num(S.c1) + " → a = " + num(S.a) + " → a + b = " + num(S.a + S.b), { ok: OK.int });
  }
  // 활용
  function sw_legs() {
    var an = pick([["닭", "토끼"], ["오리", "돼지"], ["타조", "얼룩말"]]), x = ri(3, 20), y = ri(3, 20), askB = pick([1, 0]);
    return mcNum("어느 농장에 " + joN(an[0], "과") + " " + joN(an[1], "이") + " 모두 " + (x + y) + "마리 있고, 다리 수의 합은 " + (2 * x + 4 * y) + "개입니다. " + joN(an[askB ? 1 : 0], "은") + " 몇 마리인가?", askB ? y : x, [askB ? x : y, (2 * x + 4 * y) / 4, x + y - (askB ? x : y) + 1, (askB ? y : x) + 2],
      an[0] + " x마리, " + an[1] + " y마리라 하면 x + y = " + (x + y) + ", 2x + 4y = " + (2 * x + 4 * y) + " → x = " + x + ", y = " + y, { ok: OK.nat, u: "마리" });
  }
  function sw_price() { return retry(function () {
    var a = 100 * ri(3, 9), b = 100 * ri(5, 15); if (a === b) return null;
    var x = ri(2, 12), y = ri(2, 12), askA = pick([1, 0]);
    return mcNum("한 자루에 " + cm(a) + "원인 연필과 한 자루에 " + cm(b) + "원인 볼펜을 합하여 " + (x + y) + "자루 사고 " + cm(a * x + b * y) + "원을 냈습니다. " + (askA ? "연필" : "볼펜") + "은 몇 자루 샀는가?", askA ? x : y, [askA ? y : x, (askA ? x : y) + 1, (askA ? x : y) - 1],
      "연필 x자루, 볼펜 y자루라 하면 x + y = " + (x + y) + ", " + cm(a) + "x + " + cm(b) + "y = " + cm(a * x + b * y) + " → x = " + x + ", y = " + y, { ok: OK.nat, u: "자루" });
  }); }
  function sw_digit() { return retry(function () {
    var t = ri(1, 9), u = ri(1, 9); if (u === t) return null;
    var d = 9 * (u - t), n0 = 10 * t + u;
    return mcNum("두 자리의 자연수가 있습니다. 각 자리의 숫자의 합은 " + (t + u) + "이고, 십의 자리 숫자와 일의 자리 숫자를 바꾼 수는 처음 수보다 " + Math.abs(d) + " " + (d > 0 ? "큽니다" : "작습니다") + ". 처음 수는?", n0, [10 * u + t, n0 + 9, n0 - 9, 10 * (t + 1) + (u - 1)],
      "처음 수의 십의 자리 숫자를 x, 일의 자리 숫자를 y라 하면 x + y = " + (t + u) + ", (10y + x) " + M + " (10x + y) = " + num(d) + " → y " + M + " x = " + num(u - t) + " → x = " + t + ", y = " + u + " → 처음 수는 " + n0, { ok: OK.nat });
  }); }
  function sw_rate() { return retry(function () {
    var m = 20 * ri(5, 25), w = 20 * ri(5, 25), p = pick([5, 10, 15, 20]), q = pick([5, 10, 15, 20]), dm = m * p / 100, dw = w * q / 100, D = dm - dw;
    if (!D) return null;
    var askM = pick([1, 0]);
    return mcNum("어느 학교의 작년 학생 수는 " + (m + w) + "명이었습니다. 올해는 작년에 비해 남학생은 " + p + "% 늘고, 여학생은 " + q + "% 줄어서 전체 학생 수가 " + Math.abs(D) + "명 " + (D > 0 ? "늘었습니다" : "줄었습니다") + ". 올해의 " + (askM ? "남학생" : "여학생") + " 수는?", askM ? m + dm : w - dw, [askM ? m : w, askM ? w - dw : m + dm, askM ? m - dm : w + dw, askM ? w : m],
      "작년 남학생을 x명, 여학생을 y명이라 하면 x + y = " + (m + w) + ", " + FE(p, 100) + "x " + M + " " + FE(q, 100) + "y = " + num(D) + " → x = " + m + ", y = " + w + " → 올해 " + (askM ? "남학생은 " + m + " + " + dm + " = " + (m + dm) : "여학생은 " + w + " " + M + " " + dw + " = " + (w - dw)) + "명 (작년 학생 수를 답하지 않도록 주의해요)", { ok: OK.nat, u: "명" });
  }); }
  function sw_walk() { return retry(function () {
    var a = pick([3, 4, 5]), b = pick([6, 8, 9, 10, 12]), x = ri(1, 8), y = ri(1, 10), t = 60 * x / a + 60 * y / b;
    if (t !== Math.floor(t) || x === y) return null;
    return mcNum("집에서 " + (x + y) + " km 떨어진 공원까지 가는데, 처음에는 시속 " + a + " km로 걷다가 도중에 시속 " + b + " km로 뛰어서 모두 " + hm(t) + "이 걸렸습니다. 걸어간 거리는?", x, [y, x + 1, (x + y) / 2, x - 1],
      "걸어간 거리를 x km, 뛰어간 거리를 y km라 하면 x + y = " + (x + y) + ", " + FE("x", a) + " + " + FE("y", b) + " = " + F(Q(t, 60)) + " → x = " + x + ", y = " + y, { ok: OK.pos, u: " km" });
  }); }
  function sw_age() { return retry(function () {
    var c = ri(8, 16), k = pick([2, 3]), n = ri(2, 12), mo_ = k * (c + n) - n; if (mo_ < 30 || mo_ > 55) return null;
    var who = pick([["어머니", "딸"], ["아버지", "아들"], ["이모", "조카"]]);
    return mcNum("현재 " + joN(who[0], "과") + " " + who[1] + "의 나이의 합은 " + (mo_ + c) + "세이고, " + n + "년 후에는 " + who[0] + "의 나이가 " + who[1] + "의 나이의 " + k + "배가 됩니다. 현재 " + who[1] + "의 나이는?", c, [c + n, mo_, c - 1, c + 1],
      "현재 " + who[0] + "의 나이를 x세, " + who[1] + "의 나이를 y세라 하면 x + y = " + (mo_ + c) + ", x + " + n + " = " + k + "(y + " + n + ") → x = " + mo_ + ", y = " + c, { ok: OK.nat, u: "세" });
  }); }
  function sw_conc() { return retry(function () {
    var a = pick([3, 4, 5, 6, 8]), b = pick([10, 12, 15, 20]), x = 50 * ri(1, 8), y = 50 * ri(1, 8), m = x + y, salt = a * x + b * y;
    if (salt % m || x === y) return null;
    var c = salt / m, askA = pick([1, 0]);
    return mcNum(a + "%의 소금물과 " + b + "%의 소금물을 섞어서 " + c + "%의 소금물 " + m + " g을 만들었습니다. 섞은 " + (askA ? a : b) + "%의 소금물의 양은?", askA ? x : y, [askA ? y : x, m / 2, (askA ? x : y) + 50, (askA ? x : y) - 50],
      a + "% 소금물을 x g, " + b + "% 소금물을 y g이라 하면 x + y = " + m + ", " + FE(a, 100) + "x + " + FE(b, 100) + "y = " + FE(c, 100) + " × " + m + " → x = " + x + ", y = " + y, { ok: OK.pos, u: " g" });
  }); }
  function sw_lake() { return retry(function () {
    var x = 10 * ri(5, 15), y = 10 * ri(3, 12); if (x <= y) return null;
    var t1 = ri(5, 20), L = (x + y) * t1, t2 = L / (x - y); if (t2 !== Math.floor(t2) || t2 > 120) return null;
    return mcNum("둘레의 길이가 " + cm(L) + " m인 호숫가를 A, B 두 사람이 같은 지점에서 동시에 출발하여 걷습니다. 서로 반대 방향으로 걸으면 " + t1 + "분 후에 처음 만나고, 같은 방향으로 걸으면 " + t2 + "분 후에 처음 만납니다. A가 B보다 빠를 때, A의 속력은 분속 몇 m인가?", x, [y, x + y, x - y, (x + y) / 2],
      "A는 분속 x m, B는 분속 y m라 하면 반대 방향: " + t1 + "(x + y) = " + cm(L) + ", 같은 방향: " + t2 + "(x " + M + " y) = " + cm(L) + " → x + y = " + (x + y) + ", x " + M + " y = " + (x - y) + " → x = " + x + ", y = " + y, { ok: OK.nat, pre: "분속 ", u: " m" });
  }); }
  function sw_tank() { return retry(function () {
    var TA = ri(4, 15), TB = ri(4, 20), pairs = [];
    for (var a = 1; a < TA; a++) { var b = TB * (TA - a) / TA; if (b === Math.floor(b) && b > 0) pairs.push([a, b]); }
    if (pairs.length < 2 || TA === TB) return null;
    pairs = shuffle(pairs); var A = pairs[0], B = pairs[1];
    return mcNum("물탱크에 A 호스로 " + A[0] + "시간, B 호스로 " + A[1] + "시간 동안 물을 넣으면 가득 차고, A 호스로 " + B[0] + "시간, B 호스로 " + B[1] + "시간 동안 물을 넣어도 가득 찹니다. A 호스만으로 물탱크를 가득 채우려면 몇 시간이 걸리는가?", TA, [TB, A[0] + A[1], B[0] + B[1], TA + 1],
      "물탱크 전체의 양을 1, 1시간에 A는 x, B는 y만큼 채운다고 하면 " + poly([[A[0], "x"], [A[1], "y"]]) + " = 1, " + poly([[B[0], "x"], [B[1], "y"]]) + " = 1 → x = " + F(Q(1, TA)) + ", y = " + F(Q(1, TB)) + " → A만으로 " + TA + "시간", { ok: OK.nat, u: "시간" });
  }); }
  function sw_train() { return retry(function () {
    var v = pick([10, 15, 20, 25, 30]), Lt = 10 * ri(10, 30), t1 = ri(20, 60), t2 = ri(20, 80); if (t1 === t2) return null;
    var L1 = v * t1 - Lt, L2 = v * t2 - Lt; if (L1 <= Lt || L2 <= Lt) return null;
    return mcNum("일정한 속력으로 달리는 기차가 길이 " + cm(L1) + " m인 다리를 완전히 건너는 데 " + t1 + "초, 길이 " + cm(L2) + " m인 터널을 완전히 통과하는 데 " + t2 + "초가 걸렸습니다. 이 기차의 길이는?", Lt, [v, Lt + v, Math.abs(L2 - L1), Lt / 2],
      "기차의 길이를 x m, 속력을 초속 y m라 하면 (다리의 길이) + (기차의 길이) = (달린 거리): " + cm(L1) + " + x = " + t1 + "y, " + cm(L2) + " + x = " + t2 + "y → y = " + v + ", x = " + Lt, { ok: OK.nat, u: " m" });
  }); }

  // 서술형
  function sw_sale() { return retry(function () {
    var it = pick([["티셔츠", "바지"], ["가방", "신발"], ["모자", "장갑"], ["필통", "가방"]]), x = 1000 * ri(5, 40), y = 1000 * ri(5, 40), N = x + y, askA = pick([1, 0]), money = function (v) { return cm(v[0]); };
    if (x === y) return null;
    var A = joN(it[0], "은"), B = joN(it[1], "은"), ans = askA ? x : y, oth = askA ? y : x, near = function () { return [-3, -2, -1, 1, 2, 3].map(function (k) { return ans + 1000 * k; }); };
    if (pick([0, 1])) {
      var p = pick([10, 20, 25, 30, 40]), q = pick([10, 15, 20, 30, 50]); if (p === q) return null;
      var Mm = x * (100 - p) / 100 + y * (100 - q) / 100;
      return mcNum(joN(it[0], "과") + " " + it[1] + "의 정가의 합은 " + cm(N) + "원입니다. " + A + " 정가의 " + p + "%, " + B + " 정가의 " + q + "%를 할인받아 사서 모두 " + cm(Mm) + "원을 냈습니다. " + it[askA ? 0 : 1] + "의 정가는?", ans,
        [oth, askA ? x * (100 - p) / 100 : y * (100 - q) / 100, N / 2],
        it[0] + "의 정가를 x원, " + it[1] + "의 정가를 y원이라 하면 x + y = " + cm(N) + ", " + FE(100 - p, 100) + "x + " + FE(100 - q, 100) + "y = " + cm(Mm) + " → 둘째 식에 100을 곱하면 " + (100 - p) + "x + " + (100 - q) + "y = " + cm(100 * Mm) + " → x = " + cm(x) + ", y = " + cm(y) + " → " + it[askA ? 0 : 1] + "의 정가는 " + cm(ans) + "원",
        { ok: OK.nat, u: "원", fmt: money, near: near });
    }
    var p2 = pick([10, 20, 25, 30]), q2 = pick([10, 15, 20, 40]); if (p2 === q2) return null;
    var E = x * p2 / 100 + y * q2 / 100;
    return mcNum(joN(it[0], "과") + " " + joN(it[1], "을") + " 합하여 " + cm(N) + "원에 사 와서 " + A + " 원가의 " + p2 + "%, " + B + " 원가의 " + q2 + "%의 이익을 붙여 모두 팔았더니 " + cm(E) + "원의 이익이 생겼습니다. " + it[askA ? 0 : 1] + "의 원가는?", ans,
      [oth, askA ? x * (100 + p2) / 100 : y * (100 + q2) / 100, N / 2],
      it[0] + "의 원가를 x원, " + it[1] + "의 원가를 y원이라 하면 x + y = " + cm(N) + ", " + FE(p2, 100) + "x + " + FE(q2, 100) + "y = " + cm(E) + " → 둘째 식에 100을 곱하면 " + p2 + "x + " + q2 + "y = " + cm(100 * E) + " → x = " + cm(x) + ", y = " + cm(y) + " → " + it[askA ? 0 : 1] + "의 원가는 " + cm(ans) + "원",
      { ok: OK.nat, u: "원", fmt: money, near: near });
  }); }
  // 먼저 출발한 사람을 뒤따라가 만나기
  function chaseData() {
    return retry(function () {
      var nm = pick([["동생", "형"], ["동생", "누나"], ["언니", "엄마"], ["민서", "아빠"]]), a = pick([40, 50, 60, 70, 80]), b = a + 10 * ri(2, 8), t = pick([5, 6, 8, 10, 12, 15, 20]), y = a * t / (b - a);
      if (y !== Math.floor(y) || y < 4 || y > 40) return null;
      return { nm: nm, a: a, b: b, t: t, y: y, x: y + t, d: b * y };
    });
  }
  function chaseQ(D, tail) {
    return joN(D.nm[0], "이") + " 집을 출발한 지 " + D.t + "분 후에 " + joN(D.nm[1], "이") + " 같은 길을 따라 출발하였습니다. " + joN(D.nm[0], "은") + " 분속 " + D.a + " m로, " + joN(D.nm[1], "은") + " 분속 " + D.b + " m로 걸을 때, " + tail;
  }
  function sw_chase() { return retry(function () {
    var D = chaseData(), askD = pick([0, 1]);
    var q = chaseQ(D, askD ? "두 사람이 만나는 곳은 집에서 몇 m 떨어진 곳인가?" : joN(D.nm[1], "이") + " 출발한 지 몇 분 후에 두 사람이 만나는가?");
    var sol = joN(D.nm[0], "이") + " 걸은 시간을 x분, " + joN(D.nm[1], "이") + " 걸은 시간을 y분이라 하면 x = y + " + D.t + ", " + D.a + "x = " + D.b + "y → " + D.a + "(y + " + D.t + ") = " + D.b + "y → " + (D.b - D.a) + "y = " + D.a * D.t + " → y = " + D.y + ", x = " + D.x;
    if (askD) return mcNum(q, D.d, [D.a * D.y, D.b * D.x, D.a * D.t, D.d + D.a * D.t / 2 | 0], sol + " → 만나는 곳까지의 거리는 " + D.b + " × " + D.y + " = " + cm(D.d) + " m", { ok: OK.nat, u: " m", fmt: function (v) { return cm(v[0]); }, near: function () { return [-2, -1, 1, 2].map(function (k) { return D.d + k * D.b; }); } });
    return mcNum(q, D.y, [D.x, D.b * D.t / (D.b - D.a), D.y + 1, D.y - 1].filter(function (v) { return v === Math.floor(v); }), sol + " → " + joN(D.nm[1], "이") + " 출발한 지 " + D.y + "분 후 (" + joN(D.nm[0], "이") + " 걸은 시간 " + D.x + "분과 헷갈리지 않도록 해요)", { ok: OK.nat, u: "분 후" });
  }); }
  // 가위바위보 계단 오르내리기
  function stairsData() {
    return retry(function () {
      var nm = pick(NAMES), p = pick([2, 3, 3, 4]), q = pick([1, 1, 2]), x = ri(3, 15), y = ri(2, 12); if (p <= q || x === y) return null;
      var u = p * x - q * y, v = p * y - q * x; if (u <= 0 || !v) return null;
      return { nm: nm, p: p, q: q, x: x, y: y, u: u, v: v };
    });
  }
  function stairsQ(D, tail) {
    var mv = function (k) { return k > 0 ? k + "계단 올라가" : -k + "계단 내려가"; };
    return joN(D.nm[0], "과") + " " + joN(D.nm[1], "이") + " 계단의 같은 칸에 서서 가위바위보를 하여 이긴 사람은 " + D.p + "계단씩 올라가고, 진 사람은 " + D.q + "계단씩 내려가기로 하였습니다. 얼마 후 " + joN(D.nm[0], "은") + " 처음 위치보다 " + mv(D.u) + " 있었고, " + joN(D.nm[1], "은") + " 처음 위치보다 " + mv(D.v) + " 있었습니다. " + tail;
  }
  function stairsSys(D) { return "(" + D.nm[0] + "의 위치) " + poly([[D.p, "x"], [-D.q, "y"]]) + " = " + num(D.u) + ", (" + D.nm[1] + "의 위치) " + poly([[-D.q, "x"], [D.p, "y"]]) + " = " + num(D.v); }
  function sw_stairs() { return retry(function () {
    var D = stairsData(), t = pick([0, 1, 2]), ans = [D.x, D.y, D.x + D.y][t];
    var q = stairsQ(D, ["(단, 비기는 경우는 없습니다.) " + joN(D.nm[0], "이") + " 이긴 횟수는?", "(단, 비기는 경우는 없습니다.) " + joN(D.nm[1], "이") + " 이긴 횟수는?", "(단, 비기는 경우는 없습니다.) 가위바위보를 모두 몇 번 하였는가?"][t]);
    var errs = [D.x, D.y, D.x + D.y, Math.round(D.u / D.p), Math.abs(D.u - D.v)].filter(function (v) { return v !== ans; });
    return mcNum(q, ans, errs, joN(D.nm[0], "이") + " 이긴 횟수를 x번, " + joN(D.nm[1], "이") + " 이긴 횟수를 y번이라 하면 " + joN(D.nm[0], "은") + " x번 이기고 y번 졌으므로 " + stairsSys(D) + " → 두 식을 연립하여 풀면 x = " + D.x + ", y = " + D.y + " → " + ["", "", "모두 " + D.x + " + " + D.y + " = "][t] + ans + "번", { ok: OK.nat, u: "번" });
  }); }
  function ss_misread() {
    var S = misread(), nm = pick(NAMES);
    return sr("연립방정식 " + sysB("ax" + term(S.p, "y") + " = " + num(S.c1), poly([[S.q, "x"]]) + " " + M + " by = " + num(S.c2)) + jo(S.c2, "을") + " 푸는데 " + joN(nm[0], "은") + " a를 잘못 보고 풀어서 x = " + num(S.x1) + ", y = " + num(S.y1) + jo(S.y1, "을") + " 얻었고, " + joN(nm[1], "은") + " b를 잘못 보고 풀어서 x = " + num(S.x2) + ", y = " + num(S.y2) + jo(S.y2, "을") + " 얻었습니다. 처음 연립방정식의 해를 구하는 과정을 쓰고 답을 구하세요.", [
      ["b의 값을 구한 경우", joN(nm[0], "은") + " 둘째 식을 바르게 보았으므로 x = " + num(S.x1) + ", y = " + num(S.y1) + jo(S.y1, "을") + " 대입하면 " + poly([[S.q * S.x1, ""], [-S.y1, "b"]]) + " = " + num(S.c2) + " → b = " + num(S.b), 2],
      ["a의 값을 구한 경우", joN(nm[1], "은") + " 첫째 식을 바르게 보았으므로 x = " + num(S.x2) + ", y = " + num(S.y2) + jo(S.y2, "을") + " 대입하면 " + poly([[S.x2, "a"], [S.p * S.y2, ""]]) + " = " + num(S.c1) + " → a = " + num(S.a), 2],
      ["처음 연립방정식의 해를 구한 경우", "처음 연립방정식은 " + e2(S.a, S.p, S.c1) + ", " + e2(S.q, -S.b, S.c2) + " → 풀면 " + ans2(S.x, S.y), 2]
    ], ans2(S.x, S.y));
  }
  function ss_samesol() { return retry(function () {
    var x = nz(-5, 5), y = nz(-5, 5), p1 = nz(-4, 4), q1 = nz(-4, 4), p3 = nz(-4, 4), q3 = nz(-4, 4); if (p1 * q3 - p3 * q1 === 0) return null;
    var a = nz(-4, 4), b = nz(-4, 4); if (a === b) return null;
    var E1 = e2(p1, q1, p1 * x + q1 * y), E3 = e2(p3, q3, p3 * x + q3 * y), c2 = a * x - b * y, c4 = b * x + a * y;
    return sr("다음 두 연립방정식의 해가 서로 같을 때, 상수 a, b의 값을 구하는 과정을 쓰고 답을 구하세요.<br>" + sysB(E1, "ax " + M + " by = " + num(c2)) + "&nbsp;&nbsp;&nbsp;" + sysB("bx + ay = " + num(c4), E3), [
      ["a, b가 없는 두 식으로 해를 구한 경우", E1 + ", " + E3 + joE(E3, "을") + " 연립하여 풀면 " + ans2(x, y), 3],
      ["a, b에 대한 연립방정식을 세운 경우", "x = " + num(x) + ", y = " + num(y) + jo(y, "을") + " 나머지 두 식에 대입하면 " + poly([[x, "a"], [-y, "b"]]) + " = " + num(c2) + ", " + poly([[y, "a"], [x, "b"]]) + " = " + num(c4), 2],
      ["a, b의 값을 구한 경우", "a = " + num(a) + ", b = " + num(b), 1]
    ], "a = " + num(a) + ", b = " + num(b));
  }); }
  function ss_rate() { return retry(function () {
    var m = 20 * ri(5, 25), w = 20 * ri(5, 25), p = pick([5, 10, 15, 20]), q = pick([5, 10, 15, 20]), dm = m * p / 100, dw = w * q / 100, D = dm - dw;
    if (!D) return null;
    return sr("어느 동아리의 작년 회원 수는 " + (m + w) + "명이었습니다. 올해는 작년에 비해 남자 회원은 " + p + "% 늘고, 여자 회원은 " + q + "% 줄어서 전체 회원 수가 " + Math.abs(D) + "명 " + (D > 0 ? "늘었습니다" : "줄었습니다") + ". 올해의 남자 회원 수를 구하는 과정을 쓰고 답을 구하세요.", [
      ["미지수를 정하고 연립방정식을 세운 경우", "작년 남자 회원을 x명, 여자 회원을 y명이라 하면 x + y = " + (m + w) + ", " + FE(p, 100) + "x " + M + " " + FE(q, 100) + "y = " + num(D), 3],
      ["연립방정식을 푼 경우", "둘째 식에 100을 곱하면 " + p + "x " + M + " " + q + "y = " + num(100 * D) + " → 연립하여 풀면 x = " + m + ", y = " + w, 2],
      ["올해의 남자 회원 수를 구한 경우", "올해 남자 회원은 " + m + " + " + FE(p, 100) + " × " + m + " = " + (m + dm) + "(명)", 1]
    ], (m + dm) + "명");
  }); }
  function ss_walk() { return retry(function () {
    var a = pick([3, 4, 5]), b = pick([6, 8, 9, 10, 12]), x = ri(1, 8), y = ri(1, 10), t = 60 * x / a + 60 * y / b;
    if (t !== Math.floor(t) || x === y) return null;
    return sr("집에서 " + (x + y) + " km 떨어진 공원까지 가는데, 처음에는 시속 " + a + " km로 걷다가 도중에 시속 " + b + " km로 뛰어서 모두 " + hm(t) + "이 걸렸습니다. 걸어간 거리와 뛰어간 거리를 각각 구하는 과정을 쓰고 답을 구하세요.", [
      ["미지수를 정하고 연립방정식을 세운 경우", "걸어간 거리를 x km, 뛰어간 거리를 y km라 하면 x + y = " + (x + y) + ", " + FE("x", a) + " + " + FE("y", b) + " = " + F(Q(t, 60)) + " (" + hm(t) + " = " + F(Q(t, 60)) + "시간)", 3],
      ["연립방정식을 푼 경우", "둘째 식에 " + lcm(lcm(a, b), Q(t, 60)[1]) + jo(lcm(lcm(a, b), Q(t, 60)[1]), "을") + " 곱해 정리하고 연립하면 x = " + x + ", y = " + y, 2],
      ["답을 구한 경우", "걸어간 거리 " + x + " km, 뛰어간 거리 " + y + " km", 1]
    ], "걸어간 거리 " + x + " km, 뛰어간 거리 " + y + " km");
  }); }
  function ss_conc() { return retry(function () {
    var a = pick([3, 4, 5, 6, 8]), b = pick([10, 12, 15, 20]), x = 50 * ri(1, 8), y = 50 * ri(1, 8), m = x + y, salt = a * x + b * y;
    if (salt % m || x === y) return null;
    var c = salt / m;
    return sr(a + "%의 소금물과 " + b + "%의 소금물을 섞어서 " + c + "%의 소금물 " + m + " g을 만들었습니다. 두 소금물을 각각 몇 g씩 섞었는지 구하는 과정을 쓰고 답을 구하세요.", [
      ["미지수를 정하고 연립방정식을 세운 경우", a + "%의 소금물을 x g, " + b + "%의 소금물을 y g이라 하면 x + y = " + m + ", " + FE(a, 100) + "x + " + FE(b, 100) + "y = " + FE(c, 100) + " × " + m, 3],
      ["연립방정식을 푼 경우", "둘째 식에 100을 곱하면 " + a + "x + " + b + "y = " + cm(salt) + " → 연립하여 풀면 x = " + x + ", y = " + y, 2],
      ["답을 구한 경우", a + "%의 소금물 " + x + " g, " + b + "%의 소금물 " + y + " g", 1]
    ], a + "% " + x + " g, " + b + "% " + y + " g");
  }); }
  function ss_train() { return retry(function () {
    var v = pick([10, 15, 20, 25, 30]), Lt = 10 * ri(10, 30), t1 = ri(20, 60), t2 = ri(20, 80); if (t1 === t2) return null;
    var L1 = v * t1 - Lt, L2 = v * t2 - Lt; if (L1 <= Lt || L2 <= Lt) return null;
    return sr("일정한 속력으로 달리는 기차가 길이 " + cm(L1) + " m인 다리를 완전히 건너는 데 " + t1 + "초, 길이 " + cm(L2) + " m인 터널을 완전히 통과하는 데 " + t2 + "초가 걸렸습니다. 이 기차의 길이와 속력을 구하는 과정을 쓰고 답을 구하세요.", [
      ["미지수를 정하고 연립방정식을 세운 경우", "기차의 길이를 x m, 속력을 초속 y m라 하면 기차가 달린 거리는 (다리 또는 터널의 길이) + (기차의 길이): " + cm(L1) + " + x = " + t1 + "y, " + cm(L2) + " + x = " + t2 + "y", 3],
      ["연립방정식을 푼 경우", "두 식을 빼면 " + Math.abs(L2 - L1) + " = " + poly([[Math.abs(t2 - t1), "y"]]) + " → y = " + v + ", x = " + t1 + " × " + v + " " + M + " " + cm(L1) + " = " + Lt, 2],
      ["답을 구한 경우", "기차의 길이 " + Lt + " m, 속력 초속 " + v + " m", 1]
    ], "길이 " + Lt + " m, 초속 " + v + " m");
  }); }

  function ss_chase() { return retry(function () {
    var D = chaseData();
    return sr(chaseQ(D, joN(D.nm[1], "이") + " 출발한 지 몇 분 후에 두 사람이 만나는지 연립방정식을 세워 구하는 과정을 쓰고 답을 구하세요."), [
      ["미지수를 정하고 연립방정식을 세운 경우", joN(D.nm[0], "이") + " 걸은 시간을 x분, " + joN(D.nm[1], "이") + " 걸은 시간을 y분이라 하면 x = y + " + D.t + ", " + D.a + "x = " + D.b + "y (두 사람이 걸은 거리가 같아요)", 3],
      ["연립방정식을 푼 경우", "첫째 식을 둘째 식에 대입하면 " + D.a + "(y + " + D.t + ") = " + D.b + "y → " + (D.b - D.a) + "y = " + D.a * D.t + " → y = " + D.y + ", x = " + D.x, 2],
      ["답을 구한 경우", joN(D.nm[1], "이") + " 출발한 지 " + D.y + "분 후에 만나요.", 1]
    ], D.y + "분 후");
  }); }
  function ss_stairs() { return retry(function () {
    var D = stairsData();
    return sr(stairsQ(D, "(단, 비기는 경우는 없습니다.) " + joN(D.nm[0], "이") + " 이긴 횟수와 " + joN(D.nm[1], "이") + " 이긴 횟수를 각각 구하는 과정을 쓰고 답을 구하세요."), [
      ["미지수를 정하고 연립방정식을 세운 경우", joN(D.nm[0], "이") + " 이긴 횟수를 x번, " + joN(D.nm[1], "이") + " 이긴 횟수를 y번이라 하면 " + joN(D.nm[0], "은") + " x번 이기고 y번 졌으므로 " + stairsSys(D), 3],
      ["연립방정식을 푼 경우", "첫째 식에 " + D.p + jo(D.p, "을") + " 곱하고 " + (D.q === 1 ? "둘째 식을" : "둘째 식에 " + D.q + jo(D.q, "을") + " 곱하여") + " 더하면 " + (D.p * D.p - D.q * D.q) + "x = " + (D.p * D.u + D.q * D.v) + " → x = " + D.x + ", y = " + D.y, 2],
      ["답을 구한 경우", joN(D.nm[0], "이") + " 이긴 횟수 " + D.x + "번, " + joN(D.nm[1], "이") + " 이긴 횟수 " + D.y + "번", 1]
    ], D.nm[0] + " " + D.x + "번, " + D.nm[1] + " " + D.y + "번");
  }); }
  var sys = { id: "sys", name: "연립방정식",
    mc: [[s_is2, 1], [s_natcount, 1], [s_issol, 1], [s_solve, 1], [s_given1, 2], [s_elim, 1], [sw_legs, 1],
      [s_coef, 2], [s_abc, 2], [s_cond, 2], [s_none, 2], [sw_price, 2], [sw_digit, 2], [sw_rate, 2], [sw_walk, 2], [sw_age, 2], [sw_sale, 2],
      [s_inf, 3], [s_swap, 3], [s_samesol, 3], [s_misread, 3], [sw_conc, 3], [sw_lake, 3], [sw_tank, 3], [sw_train, 3], [sw_chase, 3], [sw_stairs, 3]],
    sr: [[ss_rate, 2], [ss_walk, 2], [ss_conc, 2], [ss_chase, 2], [ss_misread, 3], [ss_samesol, 3], [ss_train, 3], [ss_stairs, 3]] };

  /* =================================================================
     일차함수 (일차함수와 일차방정식의 관계 포함)
     ================================================================= */
  function yEq(a, b) { return "y = " + pq([[a, "x"], [b, ""]]); }
  function f_isfunc() { return retry(function () {
    var yes = pick([1, 0]) === 1, Y = [], N = [];
    var a = nz(-5, 5), b = ri(-6, 6); Y.push({ t: X("y = " + poly([[a, "x"], [b, ""]])), w: "y = (x에 대한 일차식) 꼴이에요." });
    var k = pick([2, 3, 4, 5]); Y.push({ t: X("y = " + FE("x", k)), w: "y = " + FE(1, k) + "x → 일차함수예요." });
    var m = ri(2, 4), n = nz(-5, 5); Y.push({ t: X("y = x(x" + sc(n) + ") " + M + " x²"), w: "정리하면 y = " + poly([[n, "x"]]) + " → 일차함수예요." });
    var p = 100 * ri(3, 9); Y.push({ t: "한 개에 " + cm(p) + "원인 지우개 x개의 값 y원", w: "y = " + cm(p) + "x → 일차함수예요." });
    var L = 2 * ri(8, 20); Y.push({ t: "둘레의 길이가 " + L + " cm인 직사각형의 가로의 길이 x cm와 세로의 길이 y cm", w: "y = " + L / 2 + " " + M + " x → 일차함수예요." });
    var v = ri(40, 80); Y.push({ t: "시속 " + v + " km로 x시간 동안 달린 거리 y km", w: "y = " + v + "x → 일차함수예요." });
    var S = pick([12, 18, 20, 24, 36]); N.push({ t: "넓이가 " + S + " cm²인 직사각형의 가로의 길이 x cm와 세로의 길이 y cm", w: "y = " + FE(S, "x") + " → 일차함수가 아니에요 (반비례)." });
    N.push({ t: "한 변의 길이가 x cm인 정사각형의 넓이 y cm²", w: "y = x² → 일차함수가 아니에요." });
    N.push({ t: X("y = " + FE(ri(2, 9), "x")), w: "x가 분모에 있어서 일차함수가 아니에요." });
    N.push({ t: X("y = " + m + "(x + 1) " + M + " " + m + "x"), w: "정리하면 y = " + m + " → 일차함수가 아니에요." });
    N.push({ t: X("y = x²" + sc(ri(1, 9))), w: "x²이 있어서 일차함수가 아니에요." });
    N.push({ t: "자연수 x의 약수의 개수 y", w: "y를 x에 대한 일차식으로 나타낼 수 없어요." });
    return mcTF("다음 중 y가 x의 일차함수" + (yes ? "인 것은?" : "가 아닌 것은?"), yes ? "옳은" : "옳지 않은", Y, N, "", { all: true, wide: 1 });
  }); }
  function f_value() { return retry(function () {
    var a = nz(-5, 5), b = ri(-8, 8), p = nz(-4, 4), q = nz(-4, 4); if (p === q) return null;
    var f = function (x) { return a * x + b; }, v = f(p) + f(q), w1 = (a * p + b) + (-a * q + b), w2 = (a * p + b) - (a * q + b);
    return mcNum("일차함수 f(x) = " + X(poly([[a, "x"], [b, ""]])) + "에 대하여 f(" + num(p) + ") + f(" + num(q) + ")의 값은?", v, [w1, w2, -v, v + b],
      "f(" + num(p) + ") = " + num(a) + " × " + pi(p) + sc(b) + " = " + num(f(p)) + ", f(" + num(q) + ") = " + num(a) + " × " + pi(q) + sc(b) + " = " + num(f(q)) + " → " + num(f(p)) + " + " + pi(f(q)) + " = " + num(v), { ok: OK.int });
  }); }
  function f_fx() { return retry(function () {
    var a = nz(-4, 4), b = ri(-6, 6), x1 = ri(-3, 4), x2 = ri(-3, 4), x3 = ri(-5, 5); if (x1 === x2 || x3 === x1 || x3 === x2) return null;
    var y1 = a * x1 + b, y2 = a * x2 + b, v = a * x3 + b;
    return mcNum("일차함수 f(x) = ax + b에 대하여 f(" + num(x1) + ") = " + num(y1) + ", f(" + num(x2) + ") = " + num(y2) + "일 때, f(" + num(x3) + ")의 값은?", v, [-a * x3 + b, a * x3 - b, v + a, v - a],
      "기울기 a = " + FE(num(y2) + " " + M + " " + pi(y1), num(x2) + " " + M + " " + pi(x1)) + " = " + num(a) + ", f(" + num(x1) + ") = " + num(y1) + "에서 b = " + num(b) + " → f(x) = " + poly([[a, "x"], [b, ""]]) + " → f(" + num(x3) + ") = " + num(v), { ok: OK.int });
  }); }
  function f_intercept() { return retry(function () {
    var a = pick([Q(1), Q(2), Q(-1), Q(-3), Q(1, 2), Q(-1, 2), Q(3, 2), Q(-2, 3), Q(2, 3), Q(-3, 4)]), t = nz(-4, 4), b = a[0] * t, xi = -t * a[1];
    var ask = pick([0, 1, 2]), v = ask === 0 ? xi + b : ask === 1 ? xi * b : xi - b, f = function (X_, Y_) { return ask === 0 ? X_ + Y_ : ask === 1 ? X_ * Y_ : X_ - Y_; };
    var askT = ["m + n", "mn", "m " + M + " n"][ask];
    return mcNum("일차함수 " + X(yEq(a, Q(b))) + "의 그래프의 x절편을 m, y절편을 n이라 할 때, " + askT + "의 값은?", v, [f(-xi, b), f(b, xi), f(xi, -b), f(-xi, -b)],
      "x절편: y = 0을 대입하면 x = " + num(xi) + ", y절편: x = 0일 때 y = " + num(b) + " → " + askT + " = " + num(v), { ok: OK.int });
  }); }
  function f_shiftEq() { return retry(function () {
    var a = nz(-5, 5), b = ri(-6, 6), k = nz(-6, 6), f = function (s, i) { return X("y = " + poly([[s, "x"], [i, ""]])); };
    return mcStr("일차함수 " + X("y = " + poly([[a, "x"], [b, ""]])) + "의 그래프를 y축의 방향으로 " + num(k) + "만큼 평행이동한 그래프가 나타내는 일차함수의 식은?", f(a, b + k), [f(a, b - k), f(a + k, b), f(a, k), f(-a, b + k), f(k, b)],
      "y축의 방향으로 " + num(k) + "만큼 평행이동하면 y절편에 " + num(k) + jo(k, "을") + " 더해요: y = " + poly([[a, "x"], [b, ""]]) + sc(k) + " = " + poly([[a, "x"], [b + k, ""]]));
  }); }
  function f_shiftPt() {
    var a = nz(-4, 4), b = nz(-6, 6);
    if (pick([0, 1])) { var p = nz(-4, 4), q = a * p + b;
      return mcNum("일차함수 " + X("y = " + poly([[a, "x"]])) + "의 그래프를 y축의 방향으로 b만큼 평행이동한 그래프가 점 " + pt(p, q) + jo(q, "을") + " 지날 때, b의 값은?", b, [q + a * p, -b, q, b + 1],
        "평행이동한 그래프의 식은 y = " + poly([[a, "x"]]) + " + b. 점 " + pt(p, q) + jo(q, "을") + " 대입하면 " + num(q) + " = " + num(a * p) + " + b → b = " + num(b), { ok: OK.int }); }
    var k = nz(-6, 6), xi = Q(-(b + k), a);
    return mcNum("일차함수 " + X("y = " + poly([[a, "x"], [b, ""]])) + "의 그래프를 y축의 방향으로 " + num(k) + "만큼 평행이동한 그래프의 x절편은?", xi, [Q(b + k, a), Q(-(b - k), a), Q(-b, a), Q(b + k)],
      "평행이동한 식: y = " + poly([[a, "x"], [b + k, ""]]) + ". y = 0을 대입하면 x = " + F(xi));
  }
  function quadOf(a, b) { // y = ax + b가 지나는 사분면 (a, b ≠ 0)
    if (a > 0 && b > 0) return [1, 2, 3]; if (a > 0 && b < 0) return [1, 3, 4]; if (a < 0 && b > 0) return [1, 2, 4]; return [2, 3, 4];
  }
  function f_prop() { return retry(function () {
    var mode = MODE(), a = nz(-4, 4), b = nz(-6, 6), T = [], Fa = [], xi = Q(-b, a), p = nz(-3, 3), qd_ = quadOf(a, b), miss = [1, 2, 3, 4].filter(function (k) { return qd_.indexOf(k) < 0; })[0];
    if (a === b) return null; // 기울기와 y절편이 같으면 '기울기는 b', 'y절편은 a'가 참이 되어 버림
    T.push({ t: "기울기는 " + num(a) + "이다.", g: 1 }); Fa.push({ t: "기울기는 " + num(b) + "이다.", w: "기울기는 " + num(a) + "이에요.", g: 1 });
    T.push({ t: "y절편은 " + num(b) + "이다.", g: 2 }); Fa.push({ t: "y절편은 " + num(a) + "이다.", w: "y절편은 " + num(b) + "이에요.", g: 2 });
    T.push({ t: "x절편은 " + F(xi) + "이다.", g: 3 }); Fa.push({ t: "x절편은 " + F(Q(b, a)) + "이다.", w: "y = 0일 때 x = " + F(xi) + "이므로 x절편은 " + F(xi) + "이에요.", g: 3 });
    T.push({ t: "점 " + pt(p, a * p + b) + jo(a * p + b, "을") + " 지난다.", g: 4 }); Fa.push({ t: "점 " + pt(p, a * p + b + 1) + jo(a * p + b + 1, "을") + " 지난다.", w: "x = " + num(p) + "일 때 y = " + num(a * p + b) + "이에요.", g: 4 });
    T.push({ t: (a > 0 ? "오른쪽 위로" : "오른쪽 아래로") + " 향하는 직선이다.", g: 5 }); Fa.push({ t: (a > 0 ? "오른쪽 아래로" : "오른쪽 위로") + " 향하는 직선이다.", w: "기울기가 " + (a > 0 ? "양수이므로 오른쪽 위로" : "음수이므로 오른쪽 아래로") + " 향해요.", g: 5 });
    T.push({ t: "x의 값이 1만큼 증가할 때, y의 값은 " + Math.abs(a) + "만큼 " + (a > 0 ? "증가" : "감소") + "한다.", g: 6 }); Fa.push({ t: "x의 값이 1만큼 증가할 때, y의 값은 " + Math.abs(a) + "만큼 " + (a > 0 ? "감소" : "증가") + "한다.", w: "기울기가 " + num(a) + "이므로 y의 값은 " + Math.abs(a) + "만큼 " + (a > 0 ? "증가" : "감소") + "해요.", g: 6 });
    T.push({ t: "제" + miss + "사분면을 지나지 않는다.", g: 7 }); Fa.push({ t: "제" + qd_[ri(0, 2)] + "사분면을 지나지 않는다.", w: "제" + qd_.join(", ") + "사분면을 지나고, 제" + miss + "사분면은 지나지 않아요.", g: 7 });
    T.push({ t: "일차함수 " + X("y = " + poly([[a, "x"]])) + "의 그래프를 y축의 방향으로 " + num(b) + "만큼 평행이동한 것이다.", g: 8 }); Fa.push({ t: "일차함수 " + X("y = " + poly([[a, "x"]])) + "의 그래프를 y축의 방향으로 " + num(-b) + "만큼 평행이동한 것이다.", w: "y축의 방향으로 " + num(b) + "만큼 평행이동한 것이에요.", g: 8 });
    T.forEach(function (t) { t.w = ""; });
    return mcTF("일차함수 " + X("y = " + poly([[a, "x"], [b, ""]])) + "의 그래프에 대한 설명으로 " + askTF(mode), mode, T, Fa, "");
  }); }
  function f_col() {
    var s = nz(-3, 3), x1 = ri(-4, 0), x2 = x1 + ri(1, 3), x3 = x2 + ri(1, 4), y1 = ri(-6, 6), y2 = y1 + s * (x2 - x1), k = y1 + s * (x3 - x1);
    return mcNum("세 점 " + pt(x1, y1) + ", " + pt(x2, y2) + ", (" + num(x3) + ", k)가 한 직선 위에 있을 때, k의 값은?", k, [y1 - s * (x3 - x1), y2 + s * (x3 - x1), k + s, -k],
      "두 점 " + pt(x1, y1) + ", " + pt(x2, y2) + jo(y2, "을") + " 지나는 직선의 기울기는 " + FE(num(y2) + " " + M + " " + pi(y1), num(x2) + " " + M + " " + pi(x1)) + " = " + num(s) + ". 세 점이 한 직선 위에 있으려면 " + FE("k " + M + " " + pi(y2), num(x3) + " " + M + " " + pi(x2)) + " = " + num(s) + " → k = " + num(k), { ok: OK.int });
  }
  function f_lineEq() { return retry(function () {
    var t = pick([0, 1, 2]), f = function (s, i) { return X(yEq(s, i)); };
    if (t === 0) { var a = nz(-4, 4), b = ri(-6, 6), x1 = ri(-4, 2), x2 = x1 + ri(1, 4), y1 = a * x1 + b, y2 = a * x2 + b;
      return mcStr("두 점 " + pt(x1, y1) + ", " + pt(x2, y2) + jo(y2, "을") + " 지나는 직선을 그래프로 하는 일차함수의 식은?", f(Q(a), Q(b)), [f(Q(-a), Q(b)), f(Q(1, a), Q(b)), f(Q(a), Q(-b)), f(Q(a), Q(y1 + a * x1)), f(Q(-a), Q(-b))],
        "기울기 = " + FE(num(y2) + " " + M + " " + pi(y1), num(x2) + " " + M + " " + pi(x1)) + " = " + num(a) + " → y = " + poly([[a, "x"]]) + " + b에 " + pt(x1, y1) + jo(y1, "을") + " 대입하면 b = " + num(b) + " → " + yEq(Q(a), Q(b))); }
    if (t === 1) { var m = nz(-6, 6), n = nz(-6, 6), s = Q(-n, m);
      return mcStr("x절편이 " + num(m) + ", y절편이 " + num(n) + "인 직선을 그래프로 하는 일차함수의 식은?", f(s, Q(n)), [f(Q(n, m), Q(n)), f(Q(-m, n), Q(n)), f(s, Q(m)), f(Q(-n, m), Q(-n)), f(Q(m, n), Q(m))],
        "두 점 (" + num(m) + ", 0), (0, " + num(n) + ")" + jo(n, "을") + " 지나므로 기울기는 " + FE(num(n) + " " + M + " 0", "0 " + M + " " + pi(m)) + " = " + F(s) + ", y절편은 " + num(n) + " → " + yEq(s, Q(n))); }
    var dx = ri(2, 4), dy = nz(-8, 8), sl = Q(dy, dx), p = nz(-4, 4), q = ri(-6, 6), b2 = qs(Q(q), qm(sl, Q(p)));
    return mcStr("x의 값이 " + dx + "만큼 증가할 때 y의 값은 " + Math.abs(dy) + "만큼 " + (dy > 0 ? "증가" : "감소") + "하고, 점 " + pt(p, q) + jo(q, "을") + " 지나는 직선을 그래프로 하는 일차함수의 식은?", f(sl, b2), [f(Q(dx, dy), b2), f(Q(-dy, dx), b2), f(sl, qa(Q(q), qm(sl, Q(p)))), f(sl, Q(q)), f(Q(-dy, dx), qa(Q(q), qm(sl, Q(p))))],
      "기울기 = " + FE(num(dy), dx) + (sl[1] !== dx ? " = " + F(sl) : "") + " → y = " + pq([[sl, "x"]]) + " + b에 " + pt(p, q) + jo(q, "을") + " 대입하면 b = " + F(b2) + " → " + yEq(sl, b2));
  }); }
  function f_area() {
    var a = pick([Q(1), Q(2), Q(-1), Q(-3), Q(1, 2), Q(-1, 2), Q(3, 2), Q(-2, 3)]), t = nz(-4, 4), b = a[0] * t, xi = -t * a[1], area = Q(Math.abs(b * xi), 2);
    return mcNum("일차함수 " + X(yEq(a, Q(b))) + "의 그래프와 x축, y축으로 둘러싸인 도형의 넓이는?", area, [Math.abs(b * xi), Q(Math.abs(b) + Math.abs(xi), 2), Q(Math.abs(b * xi), 4), Q(b * b, 2)],
      "x절편은 " + num(xi) + ", y절편은 " + num(b) + " → 넓이 = " + FE(1, 2) + " × " + Math.abs(xi) + " × " + Math.abs(b) + " = " + F(area), { ok: OK.pos });
  }
  var QL = ["제1사분면", "제2사분면", "제3사분면", "제4사분면", "모든 사분면을 지난다"];
  function f_quad() {
    var sa = pick([1, -1]), sb = pick([1, -1]);
    var items = [{ t: "a", s: sa }, { t: M + "a", s: -sa }, { t: "b", s: sb }, { t: M + "b", s: -sb }, { t: "ab", s: sa * sb }, { t: M + "ab", s: -sa * sb }];
    var sl = pick(items), ic; do { ic = pick(items); } while (ic.t.replace(M, "") === sl.t.replace(M, ""));
    var qd_ = quadOf(sl.s, ic.s), ex = [1, 2, 3, 4].filter(function (k) { return qd_.indexOf(k) < 0; })[0];
    var icS = ic.t.charAt(0) === M ? " " + M + " " + ic.t.slice(1) : " + " + ic.t;
    return mcList("a " + (sa > 0 ? GT : LT) + " 0, b " + (sb > 0 ? GT : LT) + " 0일 때, 일차함수 " + X("y = " + sl.t + "x" + icS) + "의 그래프가 지나지 않는 사분면은?", QL, ex - 1,
      "기울기 " + sl.t + " " + (sl.s > 0 ? GT : LT) + " 0, y절편 " + ic.t + " " + (ic.s > 0 ? GT : LT) + " 0 → 그래프는 제" + qd_.join(", ") + "사분면을 지나요. → 제" + ex + "사분면을 지나지 않아요.");
  }
  function f_graphEq() { return retry(function () {
    var m = nz(-4, 4), n = nz(-4, 4), s = Q(-n, m), f = function (sl, i) { return X(yEq(sl, i)); };
    var fig = '<span class="plq">' + plane([{ a: -n / m, b: n }], { r: 5, marks: [["x", m, n > 0 === m > 0 ? "up" : "down"], ["y", n, m > 0 ? "left" : "right"]] }) + "</span>";
    return mcStr("다음 그림과 같은 직선을 그래프로 하는 일차함수의 식은?<br>" + fig, f(s, Q(n)), [f(Q(n, m), Q(n)), f(Q(-m, n), Q(n)), f(s, Q(m)), f(Q(n, m), Q(-n)), f(Q(m, n), Q(m))],
      "그래프가 두 점 (" + num(m) + ", 0), (0, " + num(n) + ")" + jo(n, "을") + " 지나므로 기울기는 " + FE(num(n) + " " + M + " 0", "0 " + M + " " + pi(m)) + " = " + F(s) + ", y절편은 " + num(n) + " → " + yEq(s, Q(n)));
  }); }
  function f_graphSign() {
    var sa = pick([1, -1]), sb = pick([1, -1]), A = sa * pick([0.6, 1, 1.5]), B = sb * pick([2, 3]);
    var fig = '<span class="plq">' + plane([{ a: A, b: B }], { r: 5 }) + "</span>";
    var t = pick([0, 1, 2]), sl, ic, form;
    if (t === 0) { sl = sb; ic = -sa; form = "y = bx " + M + " a"; }
    else if (t === 1) { sl = -sa; ic = sb; form = "y = " + M + "ax + b"; }
    else { sl = sa * sb; ic = sa; form = "y = abx + a"; }
    var qd_ = quadOf(sl, ic), ex = [1, 2, 3, 4].filter(function (k) { return qd_.indexOf(k) < 0; })[0];
    return mcList("일차함수 y = ax + b의 그래프가 다음 그림과 같을 때, 일차함수 " + X(form) + "의 그래프가 지나지 않는 사분면은?<br>" + fig, QL, ex - 1,
      "그래프가 오른쪽 " + (sa > 0 ? "위로" : "아래로") + " 향하므로 a " + (sa > 0 ? GT : LT) + " 0, y절편이 " + (sb > 0 ? "양수" : "음수") + "이므로 b " + (sb > 0 ? GT : LT) + " 0 → " + form + "의 기울기는 " + (sl > 0 ? "양수" : "음수") + ", y절편은 " + (ic > 0 ? "양수" : "음수") + " → 제" + qd_.join(", ") + "사분면을 지나고 제" + ex + "사분면은 지나지 않아요.");
  }
  function f_eqLine() { return retry(function () {
    var a = nz(-6, 6), b = nz(-5, 5), c = ri(-12, 12); if (Math.abs(b) === 1 && pick([0, 1])) return null;
    var s = Q(-a, b), i = Q(-c, b), f = function (S, I) { return "기울기 " + F(S) + ", y절편 " + F(I); };
    if (qeq(s, i)) return null;
    return mcStr("일차방정식 " + X(poly([[a, "x"], [b, "y"], [c, ""]]) + " = 0") + "의 그래프의 기울기와 y절편은?", f(s, i), [f(Q(a, b), i), f(s, Q(c, b)), f(Q(a, b), Q(c, b)), f(Q(-b, a), i), f(i, s)],
      "y에 관하여 풀면 " + poly([[b, "y"]]) + " = " + poly([[-a, "x"], [-c, ""]]) + " → " + yEq(s, i) + " → " + f(s, i));
  }); }
  function f_axis() { return retry(function () {
    var p = nz(-6, 6), q = nz(-6, 6); if (Math.abs(p) === Math.abs(q)) return null;
    var t = pick([0, 1, 2, 3]), txt = ["x축에 평행한", "y축에 평행한", "x축에 수직인", "y축에 수직인"][t], horiz = t === 0 || t === 3;
    var right = horiz ? "y = " + num(q) : "x = " + num(p), all = ["y = " + num(q), "x = " + num(p), "y = " + num(p), "x = " + num(q), "y = " + poly([[q, "x"]]), "y = " + poly([[p, "x"]])];
    return mcStr("점 " + pt(p, q) + jo(q, "을") + " 지나고 " + txt + " 직선의 방정식은?", X(right), all.filter(function (z) { return z !== right; }).map(X),
      txt + " 직선은 " + (horiz ? "y의 값이 일정해요 → y = " + num(q) : "x의 값이 일정해요 → x = " + num(p)) + (t >= 2 ? " (" + (t === 2 ? "x축에 수직 = y축에 평행" : "y축에 수직 = x축에 평행") + ")" : ""));
  }); }
  function f_cross() { return retry(function () {
    var S = sysPair(1), x = S.x, y = S.y;
    return mcStr("두 일차방정식 " + X(e2(S.a1, S.b1, S.c1)) + ", " + X(e2(S.a2, S.b2, S.c2)) + "의 그래프의 교점의 좌표는?", X(pt(x, y)), [pt(y, x), pt(-x, -y), pt(x, -y), pt(-x, y), pt(x + 1, y)].map(X),
      "두 그래프의 교점의 좌표는 연립방정식의 해와 같아요. " + elimSol(S).replace(/②로/g, "둘째 식으로").replace(/①/g, "첫째 식").replace(/②/g, "둘째 식") + " → 교점 " + pt(x, y));
  }); }
  function f_crossPar() { return retry(function () {
    var x0 = nz(-4, 4), y0 = nz(-4, 4), a = nz(-4, 4), b = nz(-4, 4), c1 = a * x0 + 2 * y0, c2 = x0 - b * y0;
    if (Math.abs(x0) === Math.abs(y0)) return null;
    return mcNum("두 일차방정식 " + X("ax + 2y = " + num(c1)) + ", " + X("x " + M + " by = " + num(c2)) + "의 그래프의 교점의 좌표가 " + pt(x0, y0) + "일 때, 상수 a, b에 대하여 a + b의 값은?", a + b, [a - b, -(a + b), b - a, (c1 - 2 * x0) % y0 === 0 ? (c1 - 2 * x0) / y0 + b : null].filter(function (z) { return z !== null; }),
      "교점 " + pt(x0, y0) + jo(y0, "은") + " 두 그래프 위의 점이므로 각각 대입하면 " + poly([[x0, "a"], [2 * y0, ""]]) + " = " + num(c1) + " → a = " + num(a) + ", " + poly([[x0, ""], [-y0, "b"]]) + " = " + num(c2) + " → b = " + num(b) + " → a + b = " + num(a + b), { ok: OK.int });
  }); }
  function f_parallel() { return retry(function () {
    var p = nz(-4, 4), q = nz(-4, 4), k = pick([2, 3, -2, -1, -3]), r = nz(-6, 6), t = pick(["par", "same"]);
    if (t === "same") return mcNum("두 일차방정식 " + X("ax" + term(k * q, "y") + " = " + num(k * r)) + ", " + X(poly([[p, "x"], [q, "y"]]) + " = b") + "의 그래프가 일치할 때, 상수 a, b에 대하여 a + b의 값은?", k * p + r, [k * p + k * r, p + r, k * p - r, -(k * p + r)],
      "두 그래프가 일치하려면 두 식이 같아야 해요. 둘째 식에 " + pi(k) + jo(k, "을") + " 곱하면 " + poly([[k * p, "x"], [k * q, "y"]]) + " = " + poly([[k, "b"]]) + " → a = " + num(k * p) + ", b = " + num(r) + " → a + b = " + num(k * p + r), { ok: OK.int });
    var c1; do { c1 = nz(-12, 12); } while (c1 === k * r);
    return mcNum("두 일차방정식 " + X("ax" + term(k * q, "y") + " = " + num(c1)) + ", " + X(e2(p, q, r)) + "의 그래프가 서로 평행할 때, 상수 a의 값은?", k * p, [p, -k * p, k * q, k + p],
      "평행하려면 기울기가 같고 y절편이 달라야 해요 (연립방정식의 해가 없어요): " + FE("a", num(p)) + " = " + FE(num(k * q), num(q)) + " ≠ " + FE(num(c1), num(r)) + " → a = " + num(k * p), { ok: OK.int });
  }); }
  function triData() {
    return retry(function () {
      var a1 = nz(-4, 4), a2 = nz(-4, 4); if (a1 === a2) return null;
      var xi = nz(-4, 4), b1 = ri(-6, 6), yi = a1 * xi + b1, b2 = yi - a2 * xi; if (b1 === b2 || Math.abs(b2) > 12) return null;
      return { a1: a1, a2: a2, b1: b1, b2: b2, xi: xi, yi: yi };
    });
  }
  function f_tri() { return retry(function () {
    var T = triData(), L1 = poly([[T.a1, "x"], [T.b1, ""]]), L2 = poly([[T.a2, "x"], [T.b2, ""]]);
    var area = Q(Math.abs(T.b1 - T.b2) * Math.abs(T.xi), 2);
    return mcNum("두 일차함수 " + X("y = " + L1) + ", " + X("y = " + L2) + "의 그래프와 y축으로 둘러싸인 삼각형의 넓이는?", area, [Math.abs(T.b1 - T.b2) * Math.abs(T.xi), Q(Math.abs(T.b1 - T.b2) * Math.abs(T.yi), 2), Q(Math.abs(T.b1 + T.b2) * Math.abs(T.xi), 2), qa(area, Q(1))],
      "두 그래프의 교점: " + L1 + " = " + L2 + " → x = " + num(T.xi) + ", y = " + num(T.yi) + ". y절편은 " + num(T.b1) + ", " + num(T.b2) + " → 밑변 " + Math.abs(T.b1 - T.b2) + ", 높이 " + Math.abs(T.xi) + " → 넓이 " + F(area), { ok: OK.pos });
  }); }
  function f_seg() { return retry(function () {
    var c = ri(-3, 3), x1 = ri(1, 5), x2 = ri(1, 5), y1 = ri(-4, 6), y2 = ri(-4, 6), s1 = Q(y1 - c, x1), s2 = Q(y2 - c, x2);
    if (qeq(s1, s2)) return null;
    var lo = qcmp(s1, s2) < 0 ? s1 : s2, hi = lo === s1 ? s2 : s1, f = function (l, h, a, b) { if (qcmp(l, h) === 0) return null; if (qcmp(l, h) > 0) { var t = l; l = h; h = t; } return X(F(l) + " " + (a ? "≤" : LT) + " a " + (b ? "≤" : LT) + " " + F(h)); }; // 오답 보기도 작은 수 ≤ a ≤ 큰 수 모양으로
    return mcStr("일차함수 " + X("y = ax" + sc(c)) + "의 그래프가 두 점 A" + pt(x1, y1) + ", B" + pt(x2, y2) + jo(y2, "을") + " 이은 선분 AB와 만나도록 하는 상수 a의 값의 범위는?", f(lo, hi, 1, 1),
      [f(lo, hi, 0, 0), f(Q(y1, x1), Q(y2, x2), 1, 1), f(Q(-hi[0], hi[1]), Q(-lo[0], lo[1]), 1, 1), f(Q(x1, y1 - c || 1), Q(x2, y2 - c || 1), 1, 1), f(lo, hi, 1, 0)],
      "그래프는 항상 점 (0, " + num(c) + ")" + jo(c, "을") + " 지나요. 점 A를 지날 때 a = " + F(s1) + ", 점 B를 지날 때 a = " + F(s2) + " → 그 사이에서 기울기가 움직이므로 " + F(lo) + " ≤ a ≤ " + F(hi));
  }); }
  function f_three() { return retry(function () {
    var x0 = nz(-4, 4), y0 = nz(-4, 4), p1 = nz(-3, 3), q1 = nz(-3, 3), p2 = nz(-3, 3), q2 = nz(-3, 3); if (p1 * q2 - p2 * q1 === 0) return null;
    var a = nz(-5, 5), s = nz(-3, 3), t = a * x0 + s * y0;
    var E1 = e2(p1, q1, p1 * x0 + q1 * y0), E2 = e2(p2, q2, p2 * x0 + q2 * y0);
    if (!x0) return null;
    return mcNum("세 일차방정식 " + X(E1) + ", " + X(E2) + ", " + X("ax" + term(s, "y") + " = " + num(t)) + "의 그래프가 한 점에서 만날 때, 상수 a의 값은?", a, [-a, (t - s * x0) % y0 === 0 ? (t - s * x0) / y0 : null, a + 1, a - 1].filter(function (z) { return z !== null; }),
      "세 직선이 한 점에서 만나려면 두 직선 " + E1 + ", " + E2 + "의 교점 " + pt(x0, y0) + jo(y0, "을") + " 셋째 직선도 지나야 해요. → " + poly([[x0, "a"], [s * y0, ""]]) + " = " + num(t) + " → a = " + num(a), { ok: OK.int });
  }); }
  function f_word() { return retry(function () {
    var t = pick([0, 1, 2, 3]);
    if (t === 0) { var L = ri(15, 30), k = pick([2, 3, 4, 5]), h = ri(2, L - 2);
      return mcNum("길이가 " + L + " cm인 양초에 불을 붙이면 " + k + "분마다 1 cm씩 짧아집니다. 양초의 길이가 " + h + " cm가 되는 것은 불을 붙인 지 몇 분 후인가?", (L - h) * k, [h * k, Q(L - h, k), (L - h) * k + k, L * k - h],
        "1분에 " + FE(1, k) + " cm씩 짧아지므로 x분 후의 길이를 y cm라 하면 y = " + L + " " + M + " " + FE(1, k) + "x. y = " + h + jo(h, "을") + " 대입하면 " + FE(1, k) + "x = " + (L - h) + " → x = " + (L - h) * k, { ok: OK.nat, u: "분 후" }); }
    if (t === 1) { var T = ri(15, 30), h2 = ri(1, 6), tt = T - 3 * h2;
      return mcNum("지면의 기온이 " + T + "°C이고, 지면으로부터 1 km 높아질 때마다 기온이 6°C씩 내려갑니다. 기온이 " + num(tt) + "°C인 곳은 지면으로부터 몇 km 높이인가?", Q(h2, 2), [Q(T + tt, 6), h2, Q(3 * h2, 2), Q(h2 + 2, 2)],
        "x km 높이의 기온을 y°C라 하면 y = " + T + " " + M + " 6x. y = " + num(tt) + jo(tt, "을") + " 대입하면 6x = " + 3 * h2 + " → x = " + qdec(Q(h2, 2)), { dec: true, u: " km", ok: OK.pos }); }
    if (t === 2) { var b = pick([2, 3, 4, 5]), T0 = ri(8, 40), a = b * T0, x1 = ri(2, T0 - 2);
      return mcNum("물이 " + a + " L 들어 있는 물통에서 1분에 " + b + " L씩 물이 빠져나갑니다. 물을 빼기 시작한 지 " + x1 + "분 후에 물통에 남아 있는 물의 양은?", a - b * x1, [b * x1, a - x1, a - b * (x1 + 1), a + b * x1],
        "x분 후 남은 물의 양을 y L라 하면 y = " + a + " " + M + " " + b + "x → x = " + x1 + "일 때 y = " + (a - b * x1), { ok: OK.nat, u: " L" }); }
    var L0 = ri(10, 25), r = pick([2, 3, 4, 5]), w = 5 * ri(2, 10), val = Q(L0 * 10 + r * w, 10);
    return mcNum("길이가 " + L0 + " cm인 용수철에 무게가 1 g인 물건을 매달 때마다 용수철의 길이가 " + dec(r) + " cm씩 늘어납니다. 무게가 " + w + " g인 물건을 매달았을 때 용수철의 길이는?", val, [Q(r * w, 10), Q(L0 * 10 - r * w, 10), qa(val, Q(r, 10)), Q(L0 + r * w)],
      "x g인 물건을 매달았을 때의 길이를 y cm라 하면 y = " + dec(r) + "x + " + L0 + " → x = " + w + "일 때 y = " + qdec(val), { dec: true, u: " cm", ok: OK.pos });
  }); }
  function f_move() { return retry(function () {
    var a = ri(6, 12), b = ri(4, 10), v = pick([1, 2]), k = Q(b * v, 2), x0 = ri(1, Math.floor(a / v)), S = qm(k, Q(x0));
    if (x0 * v === a) return null;
    return mcNum("AB = " + b + " cm, BC = " + a + " cm인 직사각형 ABCD에서 점 P가 점 B를 출발하여 변 BC를 따라 점 C까지 매초 " + v + " cm의 속력으로 움직입니다. 삼각형 ABP의 넓이가 " + F(S) + " cm²가 되는 것은 점 P가 출발한 지 몇 초 후인가?", x0, [x0 * v, 2 * x0, Q(x0, v), x0 + 1],
      "x초 후 BP = " + poly([[v, "x"]]) + " cm이므로 넓이를 y cm²라 하면 y = " + FE(1, 2) + " × " + b + " × " + poly([[v, "x"]]) + " = " + pq([[k, "x"]]) + ". y = " + F(S) + joE(F(S), "을") + " 대입하면 x = " + x0, { ok: OK.nat, u: "초 후" });
  }); }
  function f_rate() { return retry(function () {
    var dx = ri(2, 4), dy = nz(-8, 8), sl = Q(dy, dx), p = nz(-4, 4), q = ri(-6, 6), b = qs(Q(q), qm(sl, Q(p)));
    return mcNum("x의 값이 " + dx + "만큼 증가할 때 y의 값은 " + Math.abs(dy) + "만큼 " + (dy > 0 ? "증가" : "감소") + "하는 일차함수의 그래프가 점 " + pt(p, q) + jo(q, "을") + " 지날 때, 이 그래프의 y절편은?", b, [qa(Q(q), qm(sl, Q(p))), qs(Q(q), qm(Q(dx, dy), Q(p))), qs(Q(q), qm(Q(-dy, dx), Q(p))), Q(q)],
      "기울기 = " + (dy < 0 ? M : "") + FE(Math.abs(dy), dx) + (sl[1] !== dx ? " = " + F(sl) : "") + " → y = " + pq([[sl, "x"]]) + " + b에 " + pt(p, q) + jo(q, "을") + " 대입하면 " + num(q) + " = " + F(qm(sl, Q(p))) + " + b → b = " + F(b));
  }); }

  // 서술형
  // ax + by + c = 0에서 a, b, c의 부호로 사분면 판단
  function f_signLine() {
    var sa = pick([1, -1]), sb = pick([1, -1]), sc_ = pick([1, -1]), rel = function (s) { return s > 0 ? GT : LT; }, t = pick([0, 1]);
    var cond = t ? "a " + rel(sa) + " 0, b " + rel(sb) + " 0, c " + rel(sc_) + " 0" : "ab " + rel(sa * sb) + " 0, bc " + rel(sb * sc_) + " 0";
    var sl = -sa * sb, ic = -sb * sc_, qd_ = quadOf(sl, ic), ex = [1, 2, 3, 4].filter(function (k) { return qd_.indexOf(k) < 0; })[0];
    return mcList("상수 a, b, c에 대하여 " + cond + "일 때, 일차방정식 " + X("ax + by + c = 0") + "의 그래프가 지나지 않는 사분면은?", QL, ex - 1,
      "y에 관하여 풀면 y = " + M + FE("a", "b") + "x " + M + " " + FE("c", "b") + ". " + (t ? "a, b의 부호가 " + (sa * sb > 0 ? "같으므로" : "다르므로") + " " + FE("a", "b") + " " + rel(sa * sb) + " 0, b, c의 부호가 " + (sb * sc_ > 0 ? "같으므로" : "다르므로") + " " + FE("c", "b") + " " + rel(sb * sc_) + " 0" : "ab " + rel(sa * sb) + " 0이면 " + FE("a", "b") + " " + rel(sa * sb) + " 0, bc " + rel(sb * sc_) + " 0이면 " + FE("c", "b") + " " + rel(sb * sc_) + " 0") +
      " → 기울기 " + M + FE("a", "b") + " " + rel(sl) + " 0, y절편 " + M + FE("c", "b") + " " + rel(ic) + " 0 → 그래프는 제" + qd_.join(", ") + "사분면을 지나고 제" + ex + "사분면은 지나지 않아요.");
  }
  // 두 직선 x = p, y = q와 일차함수의 그래프로 둘러싸인 삼각형
  function boxData() {
    return retry(function () {
      var m = pick([Q(1), Q(2), Q(3), Q(-1), Q(-2), Q(-3), Q(1, 2), Q(-1, 2)]), w = nz(-5, 5) * m[1], p = nz(-4, 4), q = pick([0, 0, nz(-4, 4)]);
      if (Math.abs(w) < 2) return null;
      var H = qm(m, Q(w)), k = qs(qa(Q(q), H), qm(m, Q(p))), xq = p - w; // x = p와 만나는 점 (p, q + H), y = q와 만나는 점 (p − w, q)
      if (!isInt(k) || !isInt(H) || Math.abs(k[0]) > 12 || !k[0] && pick([0, 1])) return null;
      var area = qm(Q(Math.abs(w) * Math.abs(H[0]), 2), Q(1)), yp = qa(Q(q), H);
      return { m: m, k: k, p: p, q: q, w: w, H: H, xq: xq, yp: yp, area: area,
        q_: "일차함수 " + X(yEq(m, k)) + "의 그래프와 " + (q === 0 ? "x축 및 직선 x = " + num(p) + jo(p, "으로") : "두 직선 x = " + num(p) + ", y = " + num(q) + jo(q, "으로")) + " 둘러싸인 삼각형의 넓이" };
    });
  }
  function f_box() { return retry(function () {
    var D = boxData(), xi = qd(Q(-D.k[0], D.k[1]), D.m), wrongYP = qa(qm(D.m, Q(D.p)), D.k);
    return mcNum(D.q_ + "는?", D.area, [Math.abs(D.w * D.H[0]), Q(Math.abs(D.p) * Math.abs(wrongYP[0]), 2), Q(Math.abs(D.w) + Math.abs(D.H[0]), 1), Q(Math.abs(D.w * D.H[0]), 4)],
      "x = " + num(D.p) + "일 때 y = " + num(D.yp[0]) + " → 점 " + pt(D.p, D.yp[0]) + ", y = " + num(D.q) + "일 때 x = " + num(D.xq) + " → 점 " + pt(D.xq, D.q) + ". 세 꼭짓점이 " + pt(D.p, D.q) + ", " + pt(D.p, D.yp[0]) + ", " + pt(D.xq, D.q) + "이므로 직각을 낀 두 변의 길이는 " + Math.abs(D.w) + ", " + Math.abs(D.H[0]) + " → 넓이 = " + FE(1, 2) + " × " + Math.abs(D.w) + " × " + Math.abs(D.H[0]) + " = " + F(D.area), { ok: OK.pos });
  }); }
  // y = mx + b가 선분 AB와 만나도록 하는 b의 범위
  function f_bRange() { return retry(function () {
    var m = nz(-3, 3), x1 = ri(-4, 4), x2 = ri(-4, 4), y1 = ri(-5, 6), y2 = ri(-5, 6); if (x1 === x2) return null;
    var bA = y1 - m * x1, bB = y2 - m * x2; if (bA === bB) return null;
    var lo = Math.min(bA, bB), hi = Math.max(bA, bB), f = function (l, h, a, b) { if (l === h) return null; if (l > h) { var t = l; l = h; h = t; } return X(num(l) + " " + (a ? "≤" : LT) + " b " + (b ? "≤" : LT) + " " + num(h)); };
    return mcStr("일차함수 " + X("y = " + poly([[m, "x"]]) + " + b") + "의 그래프가 두 점 A" + pt(x1, y1) + ", B" + pt(x2, y2) + jo(y2, "을") + " 이은 선분 AB와 만나도록 하는 상수 b의 값의 범위는?", f(lo, hi, 1, 1),
      [f(lo, hi, 0, 0), f(y1 + m * x1, y2 + m * x2, 1, 1), f(-hi, -lo, 1, 1), f(y1, y2, 1, 1), f(lo, hi, 1, 0)],
      "기울기가 " + num(m) + jo(m, "으로") + " 정해져 있으므로 그래프는 b의 값에 따라 위아래로 평행이동해요. 점 A를 지날 때 " + num(y1) + " = " + num(m * x1) + " + b → b = " + num(bA) + ", 점 B를 지날 때 " + num(y2) + " = " + num(m * x2) + " + b → b = " + num(bB) + " → " + num(lo) + " ≤ b ≤ " + num(hi));
  }); }
  function fs_two() { return retry(function () {
    var a = nz(-4, 4), b = ri(-6, 6), x1 = ri(-4, 2), x2 = x1 + ri(1, 4), y1 = a * x1 + b, y2 = a * x2 + b, x3 = ri(-6, 6); if (x3 === x1 || x3 === x2) return null;
    var k = a * x3 + b;
    return sr("두 점 " + pt(x1, y1) + ", " + pt(x2, y2) + jo(y2, "을") + " 지나는 직선이 점 (" + num(x3) + ", k)를 지날 때, k의 값을 구하는 과정을 쓰고 답을 구하세요.", [
      ["기울기를 구한 경우", "(기울기) = " + FE(num(y2) + " " + M + " " + pi(y1), num(x2) + " " + M + " " + pi(x1)) + " = " + num(a), 2],
      ["직선의 식을 구한 경우", "y = " + poly([[a, "x"]]) + " + b에 " + pt(x1, y1) + jo(y1, "을") + " 대입하면 b = " + num(b) + " → y = " + poly([[a, "x"], [b, ""]]), 2],
      ["k의 값을 구한 경우", "x = " + num(x3) + jo(x3, "을") + " 대입하면 k = " + (a === 1 ? num(x3) : a === -1 ? M + pi(x3) : num(a) + " × " + pi(x3)) + sc(b) + " = " + num(k), 2]
    ], "k = " + num(k));
  }); }
  function fs_tri() { return retry(function () {
    var T = triData(); if (!T.yi) return null;
    var L1 = poly([[T.a1, "x"], [T.b1, ""]]), L2 = poly([[T.a2, "x"], [T.b2, ""]]), x1 = Q(-T.b1, T.a1), x2 = Q(-T.b2, T.a2), base = qs(x1, x2); base = [Math.abs(base[0]), base[1]];
    var area = qm(base, Q(Math.abs(T.yi), 2));
    return sr("두 일차함수 " + X("y = " + L1) + ", " + X("y = " + L2) + "의 그래프와 x축으로 둘러싸인 삼각형의 넓이를 구하는 과정을 쓰고 답을 구하세요.", [
      ["두 그래프의 교점을 구한 경우", L1 + " = " + L2 + " → x = " + num(T.xi) + ", y = " + num(T.yi) + " → 교점 " + pt(T.xi, T.yi), 2],
      ["두 그래프의 x절편을 구한 경우", "y = 0을 대입하면 x절편은 각각 " + F(x1) + ", " + F(x2), 2],
      ["삼각형의 넓이를 구한 경우", "밑변의 길이 " + F(base) + ", 높이 " + Math.abs(T.yi) + " → 넓이 = " + FE(1, 2) + " × " + F(base) + " × " + Math.abs(T.yi) + " = " + F(area), 2]
    ], F(area));
  }); }
  function fs_word() { return retry(function () {
    var L = ri(15, 30), k = pick([2, 3, 4, 5]), h = ri(2, L - 2);
    return sr("길이가 " + L + " cm인 양초에 불을 붙이면 " + k + "분마다 1 cm씩 짧아집니다. 불을 붙인 지 x분 후의 양초의 길이를 y cm라 할 때, y를 x의 식으로 나타내고, 양초의 길이가 " + h + " cm가 되는 것은 불을 붙인 지 몇 분 후인지 구하는 과정을 쓰고 답을 구하세요.", [
      ["y를 x의 식으로 나타낸 경우", "1분에 " + FE(1, k) + " cm씩 짧아지므로 y = " + L + " " + M + " " + FE(1, k) + "x", 3],
      ["y = " + h + "일 때 x의 값을 구한 경우", h + " = " + L + " " + M + " " + FE(1, k) + "x → " + FE(1, k) + "x = " + (L - h) + " → x = " + (L - h) * k, 2],
      ["답을 구한 경우", (L - h) * k + "분 후", 1]
    ], "y = " + L + " " + M + " " + FE(1, k) + "x, " + (L - h) * k + "분 후");
  }); }
  function fs_seg() { return retry(function () {
    var c = ri(-3, 3), x1 = ri(1, 5), x2 = ri(1, 5), y1 = ri(-4, 6), y2 = ri(-4, 6), s1 = Q(y1 - c, x1), s2 = Q(y2 - c, x2);
    if (qeq(s1, s2)) return null;
    var lo = qcmp(s1, s2) < 0 ? s1 : s2, hi = lo === s1 ? s2 : s1;
    return sr("일차함수 " + X("y = ax" + sc(c)) + "의 그래프가 두 점 A" + pt(x1, y1) + ", B" + pt(x2, y2) + jo(y2, "을") + " 이은 선분 AB와 만나도록 하는 상수 a의 값의 범위를 구하는 과정을 쓰고 답을 구하세요.", [
      ["그래프가 점 A를 지날 때 a의 값을 구한 경우", num(y1) + " = " + poly([[x1, "a"], [c, ""]]) + " → a = " + F(s1), 2],
      ["그래프가 점 B를 지날 때 a의 값을 구한 경우", num(y2) + " = " + poly([[x2, "a"], [c, ""]]) + " → a = " + F(s2), 2],
      ["a의 값의 범위를 구한 경우", "그래프는 항상 (0, " + num(c) + ")" + jo(c, "을") + " 지나므로 " + F(lo) + " ≤ a ≤ " + F(hi), 2]
    ], X(F(lo) + " ≤ a ≤ " + F(hi)));
  }); }
  function fs_cross() { return retry(function () {
    var x0 = nz(-4, 4), y0 = nz(-4, 4), a = nz(-4, 4), b = nz(-4, 4), c1 = a * x0 + 2 * y0, c2 = x0 - b * y0;
    if (Math.abs(x0) === Math.abs(y0)) return null;
    var k = nz(-3, 3), m = nz(-3, 3), r = k * x0 + m * y0;
    return sr("두 일차방정식 " + X("ax + 2y = " + num(c1)) + ", " + X("x " + M + " by = " + num(c2)) + "의 그래프의 교점이 직선 " + X(e2(k, m, r)) + " 위에 있고 교점의 x좌표가 " + num(x0) + "일 때, 상수 a, b의 값을 구하는 과정을 쓰고 답을 구하세요.", [
      ["교점의 좌표를 구한 경우", "x = " + num(x0) + jo(x0, "을") + " " + e2(k, m, r) + "에 대입하면 " + num(k * x0) + term(m, "y") + " = " + num(r) + " → y = " + num(y0) + " → 교점 " + pt(x0, y0), 2],
      ["a의 값을 구한 경우", pt(x0, y0) + jo(y0, "을") + " ax + 2y = " + num(c1) + "에 대입하면 " + poly([[x0, "a"], [2 * y0, ""]]) + " = " + num(c1) + " → a = " + num(a), 2],
      ["b의 값을 구한 경우", pt(x0, y0) + jo(y0, "을") + " x " + M + " by = " + num(c2) + "에 대입하면 " + poly([[x0, ""], [-y0, "b"]]) + " = " + num(c2) + " → b = " + num(b), 2]
    ], "a = " + num(a) + ", b = " + num(b));
  }); }
  function fs_three() { return retry(function () {
    var x0 = nz(-4, 4), y0 = nz(-4, 4), p1 = nz(-3, 3), q1 = nz(-3, 3), p2 = nz(-3, 3), q2 = nz(-3, 3); if (p1 * q2 - p2 * q1 === 0) return null;
    var a = nz(-5, 5), s = nz(-3, 3), t = a * x0 + s * y0, E1 = e2(p1, q1, p1 * x0 + q1 * y0), E2 = e2(p2, q2, p2 * x0 + q2 * y0);
    return sr("세 일차방정식 " + X(E1) + ", " + X(E2) + ", " + X("ax" + term(s, "y") + " = " + num(t)) + "의 그래프가 한 점에서 만날 때, 상수 a의 값을 구하는 과정을 쓰고 답을 구하세요.", [
      ["두 직선의 교점을 구한 경우", E1 + ", " + E2 + joE(E2, "을") + " 연립하여 풀면 x = " + num(x0) + ", y = " + num(y0) + " → 교점 " + pt(x0, y0), 3],
      ["a의 값을 구한 경우", "셋째 직선도 점 " + pt(x0, y0) + jo(y0, "을") + " 지나야 하므로 " + poly([[x0, "a"], [s * y0, ""]]) + " = " + num(t) + " → a = " + num(a), 3]
    ], "a = " + num(a));
  }); }

  function fs_box() { return retry(function () {
    var D = boxData();
    return sr(D.q_ + "를 구하는 과정을 쓰고 답을 구하세요.", [
      ["직선 x = " + num(D.p) + jo(D.p, "과") + " 만나는 점을 구한 경우", "x = " + num(D.p) + jo(D.p, "을") + " 대입하면 y = " + num(D.yp[0]) + " → " + pt(D.p, D.yp[0]), 2],
      [(D.q === 0 ? joN("x축", "과") : "직선 y = " + num(D.q) + jo(D.q, "과")) + " 만나는 점을 구한 경우", "y = " + num(D.q) + jo(D.q, "을") + " 대입하면 x = " + num(D.xq) + " → " + pt(D.xq, D.q), 2],
      ["넓이를 구한 경우", "세 꼭짓점이 " + pt(D.p, D.q) + ", " + pt(D.p, D.yp[0]) + ", " + pt(D.xq, D.q) + "이므로 직각을 낀 두 변의 길이가 " + Math.abs(D.w) + ", " + Math.abs(D.H[0]) + "이므로 넓이는 " + FE(1, 2) + " × " + Math.abs(D.w) + " × " + Math.abs(D.H[0]) + " = " + F(D.area), 2]
    ], F(D.area));
  }); }
  var func = { id: "func", name: "일차함수",
    mc: [[f_isfunc, 1], [f_value, 1], [f_intercept, 1], [f_shiftEq, 1], [f_axis, 1], [f_eqLine, 1], [f_graphEq, 1],
      [f_prop, 2], [f_fx, 2], [f_shiftPt, 2], [f_col, 2], [f_lineEq, 2], [f_area, 2], [f_quad, 2], [f_cross, 2], [f_crossPar, 2], [f_word, 2], [f_rate, 2], [f_box, 2], [f_bRange, 2],
      [f_graphSign, 3], [f_parallel, 3], [f_tri, 3], [f_seg, 3], [f_three, 3], [f_move, 3], [f_signLine, 3]],
    sr: [[fs_two, 2], [fs_word, 2], [fs_cross, 2], [fs_box, 2], [fs_tri, 3], [fs_seg, 3], [fs_three, 3]] };

  return { ineq: ineq, sys: sys, func: func };
};
