/* 중1 모의고사 단원 (2): 일차방정식(활용 포함), 좌표평면과 그래프
   객관식은 [만드는 함수, 난이도(1 쉬움 · 2 보통 · 3 어려움)], 서술형도 같은 모양이에요. */
window.makeG1b = function (K) {
  "use strict";
  var ri = K.ri, nz = K.nz, pick = K.pick, num = K.num, poly = K.poly, gcd = K.gcd, M = K.M, Q = K.Q, qa = K.qa, qs = K.qs, qm = K.qm, qd = K.qd, qeq = K.qeq, qcmp = K.qcmp, isInt = K.isInt, qv = K.qv;
  var FE = K.FE, F = K.F, P = K.P, X = K.X, cm = K.cm, sc = K.sc, lin = K.lin, pq = K.pq, dec = K.dec, sup = K.sup, LT = K.LT, GT = K.GT, term = K.term;
  var jo = K.jo, joE = K.joE, joN = K.joN, retry = K.retry, shuffle = K.shuffle, lcm = K.lcm, hm = K.hm, factorize = K.factorize;
  var mcNum = K.mcNum, mcStr = K.mcStr, mcList = K.mcList, mcTF = K.mcTF, mcBogi = K.mcBogi, sr = K.sr, OK = K.OK, plane = K.plane;
  var NAMES = [["민준", "서연"], ["지호", "하은"], ["도윤", "수아"], ["예준", "지유"], ["시우", "채원"], ["주원", "윤서"]];
  function MODE() { return pick(["옳은", "옳지 않은"]); }
  function askTF(mode) { return mode === "옳은" ? "옳은 것은?" : "옳지 않은 것은?"; }
  function TF(q, items, mode, s0, o) { return mcTF(q + askTF(mode), mode, items.filter(function (x) { return x.ok; }), items.filter(function (x) { return !x.ok; }), s0 || "", o); }
  function ye(t) { return t + (joE(t, "이") === "이" ? "이에요" : "예요"); }
  function fin(co, rhs, x, v) { v = v || "x"; return (co === 1 ? "" : poly([[co, v]]) + " = " + num(rhs) + " → ") + v + " = " + num(x); }
  function pi(n) { return n < 0 ? "(" + num(n) + ")" : String(n); }
  function cp(k, inner) { return (k === 1 ? "" : k === -1 ? M : num(k)) + "(" + inner + ")"; }
  function neg(q) { return [-q[0], q[1]]; }
  function pt(x, y) { return "(" + num(x) + ", " + num(y) + ")"; }
  function ptq(x, y) { return "(" + F(x) + ", " + F(y) + ")"; }
  function invS(k) { return "y = " + (k < 0 ? M : "") + FE(Math.abs(k), "x"); }
  function ca(k, v) { return poly([[k, v]]); }
  function divS(a, b) { return num(a) + " ÷ " + pi(b); }

  /* =================================================================
     일차방정식
     ================================================================= */
  function eqs(a, b, c, d) { return lin(a, b) + " = " + lin(c, d); }
  function l_kind() { return retry(function () {
    var a = ri(2, 5), b = ri(1, 9), c = ri(2, 6), d = ri(1, 9), kind = pick(["항등식", "등식이 아닌 것"]), mode = pick(["옳은", "옳은", "옳지 않은"]);
    var I = [{ t: X(a + "(x " + M + " " + b + ") = " + lin(a, -a * b)), w: "좌변을 정리하면 우변과 같아요. → 항등식" }, { t: X("x + " + b + " = " + b + " + x"), w: "항등식" },
      { t: X(c + "x " + M + " x = " + poly([[c - 1, "x"]])), w: "항등식" }, { t: X(M + "(x " + M + " " + d + ") = " + d + " " + M + " x"), w: "항등식" }];
    var E = [{ t: X(lin(a, -b) + " = " + d), w: "x = " + F(Q(d + b, a)) + "일 때만 참인 방정식" }, { t: X("x + " + c + " = " + a + "x"), w: "x의 값에 따라 참, 거짓이 달라지는 방정식" },
      { t: X(c + "(x " + M + " 1) = x + " + d), w: "방정식" }];
    var N = [{ t: X(lin(a, -b)), w: "등호가 없어 등식이 아니에요." }, { t: X("x + " + d + " " + GT + " " + c), w: "부등호를 쓴 식이라 등식이 아니에요." }, { t: X(c + "x " + M + " " + b), w: "등호가 없어 등식이 아니에요." }];
    if (kind === "항등식") {
      return mcTF("다음 중 x의 값에 관계없이 항상 참인 등식" + (mode === "옳은" ? "은?" : "이 아닌 것은?"), mode, I, E.concat(N.slice(0, 1)), "좌변과 우변을 정리했을 때 같아지면 항등식이에요.", { all: true });
    }
    return mcTF("다음 중 등식이 아닌 것은?", "옳은", N, I.concat(E), "등호(=)를 사용하여 나타낸 식이 등식이에요.", { all: true });
  }); }
  function l_prop() { return retry(function () {
    var k = ri(2, 5), m = ri(2, 6), c = ri(2, 6), mode = MODE(); if (k === m) return null;
    var items = [
      { t: "a = b이면 a + " + c + " = b + " + c + "이다.", ok: 1, w: "", g: 1 }, { t: "a = b이면 a " + M + " " + c + " = b + " + c + "이다.", ok: 0, w: "a " + M + " " + c + " = b " + M + " " + c, g: 1 },
      { t: "a = b이면 " + c + "a = " + c + "b이다.", ok: 1, w: "", g: 2 }, { t: "ac = bc이면 a = b이다.", ok: 0, w: "c = 0이면 a ≠ b일 수도 있어요. (예: 1 × 0 = 2 × 0)", g: 2 },
      { t: "a = b이면 " + FE("a", "c") + " = " + FE("b", "c") + "이다.", ok: 0, w: "c = 0이면 나눌 수 없어요. (c ≠ 0일 때만 성립)", g: 3 }, { t: "a = b이면 " + FE("a", c) + " = " + FE("b", c) + "이다.", ok: 1, w: "", g: 3 },
      { t: FE("a", k) + " = " + FE("b", m) + "이면 " + m + "a = " + k + "b이다.", ok: 1, w: "", g: 4 }, { t: FE("a", k) + " = " + FE("b", m) + "이면 " + k + "a = " + m + "b이다.", ok: 0, w: "양변에 " + k * m + jo(k * m, "을") + " 곱하면 " + m + "a = " + k + "b", g: 4 },
      { t: "a = " + k + "b이면 a " + M + " " + k + " = " + k + "(b " + M + " 1)이다.", ok: 1, w: "", g: 5 }, { t: "a = " + k + "b이면 a + 1 = " + k + "(b + 1)이다.", ok: 0, w: "a + 1 = " + k + "b + 1이므로 " + k + "(b + 1) = " + k + "b + " + k + "와 달라요.", g: 5 },
      { t: "a + " + c + " = b + " + c + "이면 a = b이다.", ok: 1, w: "", g: 6 }, { t: M + "a = " + M + "b이면 a = b이다.", ok: 1, w: "", g: 7 }
    ];
    return TF("다음 중 등식의 성질에 대한 설명으로 ", items, mode, "", { wide: 1 });
  }); }
  function l_islin() { return retry(function () {
    var a = ri(2, 6), b = ri(1, 9), c = ri(2, 5), yes = pick([1, 0]), Y = [], N = [];
    Y.push({ t: X(lin(a, -b) + " = x"), w: "정리하면 " + lin(a - 1, -b) + " = 0 → 일차방정식" });
    Y.push({ t: X("x² + " + a + "x = x² " + M + " " + b), w: "정리하면 " + lin(a, b) + " = 0 → 일차방정식" });
    Y.push({ t: X(FE("x", c) + " = " + b), w: "정리하면 " + FE(1, c) + "x " + M + " " + b + " = 0 → 일차방정식" });
    Y.push({ t: X(a + "(x " + M + " 1) = x"), w: "정리하면 " + lin(a - 1, -a) + " = 0 → 일차방정식" });
    N.push({ t: X(lin(a, -b) + " = " + a + "x"), w: "정리하면 " + M + b + " = 0 → 일차방정식이 아니에요." });
    N.push({ t: X("x + " + b + " = " + b + " + x"), w: "항등식이에요." });
    N.push({ t: X(FE(1, "x") + " = " + c), w: "분모에 미지수가 있어요." });
    N.push({ t: X("x² = " + a * a), w: "이차방정식이에요." });
    N.push({ t: X(lin(a, -b)), w: "등식이 아니에요." });
    N.push({ t: X(c + "(x " + M + " 1) = " + lin(c, -c)), w: "항등식이에요." });
    return mcTF("다음 중 x에 대한 일차방정식" + (yes ? "인 것은?" : "이 아닌 것은?"), yes ? "옳은" : "옳지 않은", Y, N, "모든 항을 좌변으로 옮겨 정리했을 때 (일차식) = 0 꼴이면 일차방정식이에요.", { all: true });
  }); }
  function l_trans() { return retry(function () {
    var a = ri(2, 9), b = ri(2, 9), c = ri(2, 9), d = ri(2, 9), mode = MODE(); if (a === b || c === d || a === d || b === c) return null;
    var items = [
      { t: X("x " + M + " " + a + " = " + b + " → x = " + b + " + " + a), ok: 1, w: "", g: 1 }, { t: X("x " + M + " " + a + " = " + b + " → x = " + b + " " + M + " " + a), ok: 0, w: X("x = " + b + " + " + a), g: 1 },
      { t: X(c + "x = x + " + d + " → " + c + "x " + M + " x = " + d), ok: 1, w: "", g: 2 }, { t: X(c + "x = " + d + " " + M + " x → " + c + "x " + M + " x = " + d), ok: 0, w: X(c + "x + x = " + d), g: 2 },
      { t: X(lin(a, b) + " = " + (b + c) + " → " + a + "x = " + (b + c) + " " + M + " " + b), ok: 1, w: "", g: 3 }, { t: X(lin(a, b) + " = " + (b + c) + " → " + a + "x = " + (b + c) + " + " + b), ok: 0, w: X(a + "x = " + (b + c) + " " + M + " " + b), g: 3 },
      { t: X(d + " " + M + " x = " + a + " → " + M + "x = " + a + " " + M + " " + d), ok: 1, w: "", g: 4 }, { t: X(d + " " + M + " x = " + a + " → x = " + a + " " + M + " " + d), ok: 0, w: X(M + "x = " + a + " " + M + " " + d), g: 4 },
      { t: X(c + "x = " + b + "x " + M + " " + d + " → " + c + "x " + M + " " + b + "x = " + M + d), ok: 1, w: "", g: 5 }, { t: X(c + "x = " + b + "x " + M + " " + d + " → " + c + "x + " + b + "x = " + M + d), ok: 0, w: X(c + "x " + M + " " + b + "x = " + M + d), g: 5 }
    ];
    return TF("다음 중 이항을 바르게 한 것으로 ", items, mode, "이항하면 부호가 바뀌어요.");
  }); }
  function solveLin(a, b, c, d) { return Q(d - b, a - c); } // ax + b = cx + d
  function l_solve() { return retry(function () {
    var x = nz(-8, 8), a = nz(-7, 7), c = nz(-7, 7), b = nz(-12, 12); if (a === c) return null; var d = (a - c) * x + b; if (Math.abs(d) > 40) return null;
    var e1 = Q(d + b, a - c), e2 = Q(d - b, a + c), e3 = Q(b - d, a - c);
    return mcNum("일차방정식 " + X(eqs(a, b, c, d)) + "의 해는?", Q(x), [e1, e2, e3].filter(function (q) { return q; }),
      "이항하면 " + poly([[a, "x"], [-c, "x"]]) + " = " + num(d) + " " + M + " " + pi(b) + " → " + fin(a - c, d - b, x), { pre: "x = ", ok: OK.int });
  }); }
  function l_paren() { return retry(function () {
    var x = nz(-6, 6), p = nz(-4, 4), q = nz(-6, 6), r = nz(-4, 4), s = nz(-6, 6); if (Math.abs(p) === 1 || Math.abs(r) === 1 || p === r) return null;
    var t = p * (x - q) - r * (x + s); // p(x − q) = r(x + s) + t
    var lhs = cp(p, lin(1, -q)), rhs = cp(r, lin(1, s)) + sc(t);
    var e1 = Q(t + r * s - p * q, p - r), e2 = Q(t + r * s + p * q, p - r), e3 = Q(t + s + p * q, p - r);
    return mcNum("일차방정식 " + X(lhs + " = " + rhs) + "의 해는?", Q(x), [e1, e2, e3, Q(-x)],
      "괄호를 풀면 " + lin(p, -p * q) + " = " + lin(r, r * s + t) + " → " + fin(p - r, r * s + t + p * q, x), { pre: "x = ", ok: OK.int });
  }); }
  function fracEq() {
    return retry(function () {
      var p = pick([2, 3, 4, 5, 6]), q = pick([2, 3, 4, 6]), x = nz(-9, 9), a = nz(-6, 6), b = nz(-6, 6), op = pick(["+", M]); if (p === q) return null;
      var v = qa(Q(x - a, p), Q((op === "+" ? 1 : -1) * (x + b), q)); if (!isInt(v)) return null;
      var L = lcm(p, q);
      return { p: p, q: q, x: x, a: a, b: b, op: op, c: v[0], L: L, t: FE(lin(1, -a), p) + " " + op + " " + FE(lin(1, b), q) + " = " + num(v[0]) };
    });
  }
  function l_frac() { return retry(function () {
    var D = fracEq(), s = D.op === "+" ? 1 : -1, P_ = D.L / D.p, Q_ = D.L / D.q;
    // 바른 식: P(x − a) ± Q(x + b) = L·c
    var co = P_ + s * Q_, cst = -P_ * D.a + s * Q_ * D.b; if (!co) return null;
    var e1 = Q(D.c - cst, co), e2 = s < 0 ? Q(D.L * D.c - (-P_ * D.a + Q_ * D.b), co) : Q(D.L * D.c + D.a - D.b, co), e3 = Q(D.L * D.c + P_ * D.a - s * D.b, P_ + s);
    return mcNum("일차방정식 " + X(D.t) + "의 해는?", Q(D.x), [e1, e2, e3, Q(-D.x)].filter(function (q) { return q && q[1]; }),
      "양변에 " + D.L + jo(D.L, "을") + " 곱하면 " + (P_ === 1 ? "(" + lin(1, -D.a) + ")" : cp(P_, lin(1, -D.a))) + " " + D.op + " " + (Q_ === 1 ? "(" + lin(1, D.b) + ")" : cp(Q_, lin(1, D.b))) + " = " + num(D.L * D.c) + " → " + lin(co, cst) + " = " + num(D.L * D.c) + " → x = " + num(D.x), { pre: "x = ", ok: OK.int });
  }); }
  function l_dec() { return retry(function () {
    var x = nz(-8, 8), a = nz(-9, 9), b = nz(-9, 9), c = nz(-9, 9); if (a === c || a % 10 === 0) return null;
    var d = (a - c) * x + b; if (Math.abs(d) > 60) return null;
    // 0.a x + 0.b = 0.c x + 0.d → (10배) ax + b = cx + d
    var D = function (n) { return (n < 0 ? M : "") + dec(Math.abs(n), 1); }, show = function (k, m) { return (k < 0 ? M : "") + (Math.abs(k) === 10 ? "" : dec(Math.abs(k), 1)) + "x" + (m < 0 ? " " + M + " " : " + ") + dec(Math.abs(m), 1); };
    var e1 = Q(10 * d - b, a - c), e2 = Q(d - 10 * b, a - c), e3 = Q(d + b, a - c);
    return mcNum("일차방정식 " + X(show(a, b) + " = " + show(c, d)) + "의 해는?", Q(x), [e1, e2, e3], "양변에 10을 곱하면 " + eqs(a, b, c, d) + " → " + fin(a - c, d - b, x), { pre: "x = ", ok: OK.int });
  }); }
  function l_root() { return retry(function () {
    var x0 = nz(-5, 5), a = nz(-6, 6), p = nz(-4, 4), q = nz(-5, 5), r = nz(-4, 4); // p x + a q = r x − a  → a(q + 1) = (r − p)x
    if (q + 1 === 0) return null;
    var aa = (r - p) * x0 / (q + 1); if (aa !== Math.round(aa) || !aa) return null;
    var lhs = lin(p, 0) + " + " + (q === 1 ? "" : q === -1 ? M : q) + "a", rhs = lin(r, 0) + " " + M + " a";
    if (q < 0) lhs = lin(p, 0) + " " + M + " " + (q === -1 ? "" : -q) + "a";
    var e1 = (r - p) * x0 / (q - 1), e2 = -aa, e3 = (p - r) * x0 / (q + 1) === -aa ? aa + 1 : (r + p) * x0 / (q + 1);
    return mcNum("x에 대한 일차방정식 " + X(lhs + " = " + rhs) + "의 해가 x = " + num(x0) + "일 때, 상수 a의 값은?", aa, [e1, e2, e3].filter(function (z) { return z === Math.round(z); }),
      "x = " + num(x0) + jo(x0, "을") + " 대입하면 " + num(p * x0) + (q < 0 ? " " + M + " " + (q === -1 ? "" : -q) : " + " + (q === 1 ? "" : q)) + "a = " + num(r * x0) + " " + M + " a → " + (q + 1 === 1 ? "" : q + 1 === -1 ? M : num(q + 1)) + "a = " + num((r - p) * x0) + " → a = " + num(aa), { ok: OK.int });
  }); }
  function l_same() { return retry(function () {
    var x0 = nz(-6, 6), a1 = nz(-5, 5), c1 = nz(-5, 5), b1 = nz(-9, 9); if (a1 === c1) return null; var d1 = (a1 - c1) * x0 + b1; if (Math.abs(d1) > 30) return null;
    var k = nz(-4, 4), m = nz(-9, 9), A = (m - k * x0) / x0; // kx + A x = m 꼴: (k + a)x = m → 아래처럼 a x + k = m 으로
    var a = nz(-6, 6), r = a * x0 + k; // a x + k = r  에서 a 찾기
    if (Math.abs(r) > 40) return null;
    return mcNum("두 일차방정식 " + X(eqs(a1, b1, c1, d1)) + ", " + X("ax" + sc(k) + " = " + num(r)) + "의 해가 같을 때, 상수 a의 값은?", a, [-a, (r + k) / x0, (k - r) / x0, a + 1].filter(function (z) { return z === Math.round(z); }),
      "첫째 방정식을 풀면 " + fin(a1 - c1, d1 - b1, x0) + " → 둘째 방정식에 대입하면 " + poly([[x0, "a"], [k, ""]]) + " = " + num(r) + " → a = " + num(a), { ok: OK.int });
  }); }
  function l_ident() { return retry(function () {
    var a = nz(-6, 6), b = nz(-9, 9), p = nz(-4, 4), q = nz(-6, 6), r = ri(2, 4); if (Math.abs(p) === 1) return null;
    // r(ax − q) ... 항등식: p(x + q) + (a − p)x... 단순: ax + r b = p(x + q)·? → ax − b = p(rx + q)
    var A = p * r, B = -p * q; // ax − b = p(rx + q) → a = pr, −b = pq → b = −pq
    var ask = pick(["a + b", "ab", "a " + M + " b"]), v = function (x, y) { return ask === "a + b" ? x + y : ask === "ab" ? x * y : x - y; };
    return mcNum("등식 " + X("ax " + M + " b = " + cp(p, lin(r, q))) + "가 x에 대한 항등식일 때, 상수 a, b에 대하여 " + ask + "의 값은?", v(A, B), [v(A, -B), v(-A, B), v(p + r, B), v(A, p * q)],
      "우변을 정리하면 " + lin(p * r, p * q) + "이므로 a = " + num(A) + ", " + M + "b = " + num(p * q) + " → b = " + num(B) + " → " + ask + " = " + num(v(A, B)), { ok: OK.int });
  }); }
  function l_ratio() { return retry(function () {
    var x = nz(-6, 9), p = ri(2, 7), q = ri(2, 7), a = nz(-6, 6), b = ri(1, 4); if (p === q || q === p * b) return null;
    // (x + a) : p = (bx + c) : q → q(x + a) = p(bx + c)
    var cnum = q * (x + a) - p * b * x; if (cnum % p) return null; var c = cnum / p; if (!c) return null;
    var e1 = Q(p * c - q * a, q - p * b), e2 = Q(q * c - p * a, p - q * b);
    return mcNum("비례식 " + X("(" + lin(1, a) + ") : " + p + " = (" + lin(b, c) + ") : " + q) + jo(q, "을") + " 만족하는 x의 값은?", Q(x), [e1, e2, Q(-x)].filter(function (z) { return z[1]; }),
      "(외항의 곱) = (내항의 곱)이므로 " + q + "(" + lin(1, a) + ") = " + p + "(" + lin(b, c) + ") → " + lin(q, q * a) + " = " + lin(p * b, p * c) + " → x = " + num(x), { ok: OK.int, pre: "x = " });
  }); }
  function l_none() { return retry(function () {
    var c = nz(-5, 5), d = nz(-9, 9), b = nz(-9, 9); // ax + d = cx + b  → 해가 없으려면 a = c, d ≠ b / 무수히 많으려면 a = c, d = b
    var many = pick([0, 1]);
    var right = many ? "a = " + num(c) + ", b = " + num(d) : "a = " + num(c) + ", b ≠ " + num(d);
    var ws = many ? ["a = " + num(c) + ", b ≠ " + num(d), "a = " + num(-c) + ", b = " + num(d), "a = " + num(c) + ", b = " + num(-d), "a ≠ " + num(c) + ", b = " + num(d), "a = " + num(-c) + ", b = " + num(-d)]
      : ["a = " + num(c) + ", b = " + num(d), "a ≠ " + num(c) + ", b ≠ " + num(d), "a = " + num(-c) + ", b ≠ " + num(d), "a ≠ " + num(c) + ", b = " + num(d), "a = " + num(c) + ", b ≠ " + num(-d)];
    return mcStr("x에 대한 방정식 " + X("ax" + sc(d) + " = " + lin(c, 0) + " + b") + "의 해가 " + (many ? "무수히 많을" : "없을") + " 때, 상수 a, b의 조건은?", right, ws,
      "정리하면 (a " + M + " " + pi(c) + ")x = b " + M + " " + pi(d) + " → " + (many ? "0 × x = 0 꼴이 되어야 하므로 a = " + num(c) + ", b = " + num(d) : "0 × x = (0이 아닌 수) 꼴이 되어야 하므로 a = " + num(c) + ", b ≠ " + num(d)));
  }); }
  function divs(n) { var o = []; for (var i = 1; i <= n; i++) if (n % i === 0) o.push(i); return o; }
  function l_natsol() { return retry(function () {
    var m = ri(1, 4), N = pick([6, 8, 10, 12, 15, 16, 18, 20, 24]), p = nz(-9, 9), q = N + p; // ax + p = m x + q → (a − m)x = N
    var ds = divs(N), list = ds.map(function (d) { return d + m; });
    return mcNum("x에 대한 일차방정식 " + X("ax" + sc(p) + " = " + lin(m, q)) + "의 해가 자연수가 되도록 하는 자연수 a의 개수는?", ds.length, [ds.length + 1, ds.length - 1, ds.length * 2, Math.floor(N / 2)],
      "정리하면 (a " + M + " " + m + ")x = " + N + " → x = " + FE(N, "a " + M + " " + m) + "가 자연수이려면 a " + M + " " + m + joE(String(m), "은") + " " + N + "의 약수 " + ds.join(", ") + " → a = " + list.join(", ") + " → " + ds.length + "개", { ok: OK.nat, u: "개" });
  }); }
  function l_misread() { return retry(function () {
    var a = nz(-6, 6), wa = a + nz(-3, 3), b = nz(-9, 9), c = nz(-5, 5); if (wa === a) return null;
    // 2(x − ?) 꼴: c x + a = b 에서 a를 wa로 잘못 봄 → x1 = (b − wa)/c, 원래 해 x0 = (b − a)/c
    var x1 = (b - wa) / c, x0 = (b - a) / c; if (x1 !== Math.round(x1) || x0 !== Math.round(x0) || !x0) return null;
    return mcNum("일차방정식 " + X(lin(c, 0) + " + □ = " + num(b)) + "에서 □ 안의 수를 " + num(wa) + jo(wa, "으로") + " 잘못 보고 풀었더니 해가 x = " + num(x1) + (jo(x1, "이") === "이" ? "이었다" : "였다") + ". □ 안의 수가 " + num(a) + "일 때, 이 방정식의 바른 해는?", Q(x0), [Q(x1), Q(-x0), Q((b + a) / c === Math.round((b + a) / c) ? (b + a) / c : x0 + 1)],
      "바른 방정식은 " + lin(c, a) + " = " + num(b) + " → " + lin(c, 0) + " = " + num(b - a) + " → x = " + num(x0), { pre: "x = ", ok: OK.int });
  }); }
  // 활용
  function lw_consec() { return retry(function () {
    var kind = pick(["자연수", "짝수", "홀수"]), step = kind === "자연수" ? 1 : 2, n = ri(3, 4), x = ri(5, 40); if (kind === "짝수" && x % 2) x++; if (kind === "홀수" && !(x % 2)) x++;
    var s = 0; for (var i = 0; i < n; i++) s += x + i * step; var big = x + (n - 1) * step, askBig = pick([0, 1]);
    return mcNum("연속하는 " + (n === 3 ? "세" : "네") + " " + kind + "의 합이 " + s + "일 때, 이 중에서 가장 " + (askBig ? "큰" : "작은") + " 수는?", askBig ? big : x, askBig ? [x, big - step, big + step, Math.round(s / n)] : [big, x + step, x - step, Math.round(s / n)],
      "가장 작은 수를 x라 하면 " + Array.apply(null, Array(n)).map(function (z, i) { return i ? "(x + " + i * step + ")" : "x"; }).join(" + ") + " = " + s + " → " + n + "x + " + (n * (n - 1) / 2 * step) + " = " + s + " → x = " + x + (askBig ? " → 가장 큰 수 " + big : ""), { ok: OK.nat });
  }); }
  function lw_age() { return retry(function () {
    var c = ri(8, 15), k = pick([2, 3]), t = ri(3, 20), p = k * (c + t) - t; if (p - c < 20 || p > 55) return null;
    var nm = pick([["아버지", "아들"], ["어머니", "딸"], ["삼촌", "조카"]]);
    return mcNum("현재 " + nm[0] + "의 나이는 " + p + "살, " + nm[1] + "의 나이는 " + c + "살이다. " + nm[0] + "의 나이가 " + nm[1] + "의 나이의 " + k + "배가 되는 것은 몇 년 후인가?", t, [t + 1, t - 1, (p - k * c) / k === Math.round((p - k * c) / k) ? (p - k * c) / k : t + 2, p - k * c],
      "x년 후라 하면 " + p + " + x = " + k + "(" + c + " + x) → " + p + " + x = " + (k * c) + " + " + k + "x → x = " + t, { ok: OK.nat, u: "년 후" });
  }); }
  function lw_digit() { return retry(function () {
    var t = ri(1, 4), k = pick([2, 3]), u = k * t; if (u > 9) return null; var d = 9 * (u - t), n = 10 * t + u;
    return mcNum("일의 자리의 숫자가 십의 자리의 숫자의 " + k + "배인 두 자리 자연수가 있다. 이 수의 십의 자리의 숫자와 일의 자리의 숫자를 바꾼 수는 처음 수보다 " + d + " 크다. 처음 수는?", n, [10 * u + t, n + 9, 10 * (t + 1) + k * (t + 1) <= 99 && k * (t + 1) <= 9 ? 10 * (t + 1) + k * (t + 1) : n - 9, n + d],
      "십의 자리의 숫자를 x라 하면 처음 수는 10x + " + k + "x = " + (10 + k) + "x, 바꾼 수는 " + (10 * k) + "x + x = " + (10 * k + 1) + "x → " + (10 * k + 1) + "x = " + (10 + k) + "x + " + d + " → x = " + t + " → 처음 수 " + n, { ok: OK.nat });
  }); }
  function lw_share() { return retry(function () {
    var n = ri(5, 30), a = ri(3, 6), b = a + ri(1, 3), r1 = ri(1, 9), short = (b - a) * n - r1; if (short <= 0 || short > 20) return null;
    var tot = a * n + r1, askN = pick([0, 1]);
    return mcNum("학생들에게 공책을 나누어 주는데 한 학생에게 " + a + "권씩 주면 " + r1 + "권이 남고, " + b + "권씩 주면 " + short + "권이 부족하다. " + (askN ? "학생은 몇 명인가?" : "공책은 모두 몇 권인가?"), askN ? n : tot,
      askN ? [n + 1, n - 1, (r1 + short), Math.round((short - r1) / (b - a)) || n + 2] : [b * n + short, a * n - r1, tot + a, tot - a],
      "학생 수를 x라 하면 " + a + "x + " + r1 + " = " + b + "x " + M + " " + short + " → x = " + n + (askN ? "" : " → 공책은 " + a + " × " + n + " + " + r1 + " = " + tot + "(권)"), { ok: OK.nat, u: askN ? "명" : "권" });
  }); }
  function lw_speed() { return retry(function () {
    var a = pick([2, 3, 4, 5, 6]), b = pick([3, 4, 5, 6, 8, 10, 12]); if (a >= b) return null;
    var D = lcm(a, b) * ri(1, 3), T = D / a + D / b; if (D > 30) return null;
    var tt = hm(T * 60);
    return mcNum("두 지점 A, B 사이를 왕복하는데 갈 때는 시속 " + a + " km로 걷고, 올 때는 같은 길을 시속 " + b + " km로 뛰었더니 모두 " + tt + "이 걸렸다. 두 지점 A, B 사이의 거리는?", D, [D * 2, Math.round(T * (a + b) / 2), D + lcm(a, b), Math.round(T * a)],
      "거리를 x km라 하면 " + FE("x", a) + " + " + FE("x", b) + " = " + T + " → 양변에 " + lcm(a, b) + jo(lcm(a, b), "을") + " 곱하면 " + poly([[lcm(a, b) / a + lcm(a, b) / b, "x"]]) + " = " + T * lcm(a, b) + " → x = " + D, { ok: OK.nat, u: " km" });
  }); }
  function lw_salt() { return retry(function () {
    var kind = pick(["물", "증발"]), a = pick([4, 5, 6, 8, 10, 12, 15, 20]), m = 100 * ri(1, 6), salt = a * m / 100;
    if (kind === "물") { var w = 50 * ri(1, 8), b = salt * 100 / (m + w); if (b !== Math.round(b)) return null;
      return mcNum(a + "%의 소금물 " + m + " g에 물을 더 넣어 " + b + "%의 소금물을 만들려고 한다. 더 넣어야 하는 물의 양은?", w, [w + 50, w - 50 || w + 100, m * (a - b) / 100, Math.round(m * a / b)],
        "소금의 양은 그대로 " + salt + " g → " + FE(b, 100) + " × (" + m + " + x) = " + salt + " → " + m + " + x = " + salt * 100 / b + " → x = " + w, { ok: OK.nat, u: " g" }); }
    var e = 10 * ri(2, Math.floor(m / 20)), b2 = salt * 100 / (m - e); if (b2 !== Math.round(b2) || e >= m) return null;
    return mcNum(a + "%의 소금물 " + m + " g에서 물을 증발시켜 " + b2 + "%의 소금물을 만들려고 한다. 증발시켜야 하는 물의 양은?", e, [e + 10, e - 10 || e + 20, m - e, Math.round(m * (b2 - a) / b2) === e ? e + 30 : Math.round(m * (b2 - a) / 100)],
      "소금의 양은 그대로 " + salt + " g → " + FE(b2, 100) + " × (" + m + " " + M + " x) = " + salt + " → " + m + " " + M + " x = " + salt * 100 / b2 + " → x = " + e, { ok: OK.nat, u: " g" });
  }); }
  function lw_work() { return retry(function () {
    var a = ri(4, 15), b = ri(4, 20), t = ri(1, a - 1); if (a === b) return null;
    // A가 a일, B가 b일. A가 t일 하고 나머지를 B가 → B: b(1 − t/a)
    var y = Q(b * (a - t), a); if (!isInt(y)) return null;
    var nm = pick([["형", "동생"], ["A", "B"], ["민수", "지영"]]);
    return mcNum("어떤 일을 완성하는 데 " + nm[0] + " 혼자서는 " + a + "일, " + nm[1] + " 혼자서는 " + b + "일이 걸린다. 이 일을 " + joN(nm[0], "이") + " 혼자서 " + t + "일 동안 한 후, 나머지를 " + joN(nm[1], "이") + " 혼자서 완성하였다. " + joN(nm[1], "이") + " 일한 날은 며칠인가?", y, [Q(b - t), Q(a - t), Q(b * t, a), qa(y, Q(1))],
      "전체 일의 양을 1이라 하면 하루에 " + joN(nm[0], "은") + " " + FE(1, a) + ", " + joN(nm[1], "은") + " " + FE(1, b) + "만큼 해요. " + FE(t, a) + " + " + FE("x", b) + " = 1 → x = " + F(y), { ok: OK.nat, u: "일" });
  }); }
  function lw_chase() { return retry(function () {
    var a = pick([40, 50, 60, 70, 80]), b = pick([100, 120, 150, 160, 200, 240]), k = ri(4, 20), t = a * k / (b - a); if (b <= a || t !== Math.round(t)) return null;
    var nm = pick(NAMES);
    return mcNum(joN(nm[1], "이") + " 집에서 출발하여 분속 " + a + " m로 걸어간 지 " + k + "분 후에 " + joN(nm[0], "이") + " 같은 길을 따라 분속 " + b + " m로 자전거를 타고 출발하였다. " + joN(nm[0], "은") + " 출발한 지 몇 분 후에 " + joN(nm[1], "을") + " 만나는가?", t, [t + k, a * k / b === Math.round(a * k / b) ? a * k / b : t + 1, t + 2, t - 1 || t + 3],
      joN(nm[0], "이") + " 출발한 지 x분 후에 만난다고 하면 두 사람이 간 거리가 같아요. → " + a + "(x + " + k + ") = " + b + "x → x = " + t, { ok: OK.nat, u: "분 후" });
  }); }
  function lw_price() { return retry(function () {
    var cost = 1000 * ri(2, 20), up = pick([20, 30, 40, 50]), off = 100 * ri(1, 30), list = cost * (100 + up) / 100, gain = list - off - cost; if (gain <= 0 || list % 100) return null;
    return mcNum("어떤 상품의 원가에 " + up + "%의 이익을 붙여서 정가를 정하였다가 정가에서 " + cm(off) + "원을 할인하여 팔았더니 " + cm(gain) + "원의 이익을 얻었다. 이 상품의 원가는?", cost, [list, cost + off, Math.round((gain + off) / up * 100 / 100) * 100 === cost ? cost + 1000 : Math.round((gain + off) * 100 / up / 100) * 100, cost - 1000, cost + 2000],
      "원가를 x원이라 하면 정가는 " + FE(100 + up, 100) + "x원 → (판매 가격) " + M + " (원가) = (이익): " + FE(100 + up, 100) + "x " + M + " " + cm(off) + " " + M + " x = " + cm(gain) + " → " + FE(up, 100) + "x = " + cm(gain + off) + " → x = " + cm(cost), { ok: OK.nat, u: "원", fmt: function (v) { return cm(v[0]); }, near: function (A) { return [Q(A[0] + 1000), Q(A[0] - 1000), Q(A[0] + 2000)]; } });
  }); }
  function lw_rect() { return retry(function () {
    var w = ri(4, 20), k = ri(2, 9), h = w + k, per = 2 * (w + h), ask = pick(["넓이", "가로"]);
    return mcNum("가로의 길이가 세로의 길이보다 " + k + " cm 더 긴 직사각형의 둘레의 길이가 " + per + " cm일 때, 이 직사각형의 " + (ask === "넓이" ? "넓이는?" : "가로의 길이는?"), ask === "넓이" ? w * h : h,
      ask === "넓이" ? [w * (w + 2 * k), (w + 1) * (h + 1), per * k / 2, w * h + k] : [w, h + k, per / 2 - k / 2 === Math.round(per / 2 - k / 2) ? per / 2 - k / 2 : h + 1, per / 4],
      "세로의 길이를 x cm라 하면 2{x + (x + " + k + ")} = " + per + " → 4x + " + 2 * k + " = " + per + " → x = " + w + " → 가로 " + h + " cm" + (ask === "넓이" ? ", 넓이 " + w + " × " + h + " = " + w * h + "(cm²)" : ""), { ok: OK.nat, u: ask === "넓이" ? " cm²" : " cm" });
  }); }
  // 서술형
  function ls_frac() { return retry(function () {
    var D = fracEq(), s = D.op === "+" ? 1 : -1, P_ = D.L / D.p, Q_ = D.L / D.q, co = P_ + s * Q_, cst = -P_ * D.a + s * Q_ * D.b; if (!co) return null;
    return sr("일차방정식 " + X(D.t) + "의 해를 구하는 과정을 쓰고 답을 구하세요.", [
      ["양변에 분모의 최소공배수를 곱한 경우", "양변에 " + D.L + jo(D.L, "을") + " 곱하면 " + (P_ === 1 ? "(" + lin(1, -D.a) + ")" : cp(P_, lin(1, -D.a))) + " " + D.op + " " + (Q_ === 1 ? "(" + lin(1, D.b) + ")" : cp(Q_, lin(1, D.b))) + " = " + num(D.L * D.c), 2],
      ["괄호를 풀어 정리한 경우", lin(co, cst) + " = " + num(D.L * D.c) + " → " + poly([[co, "x"]]) + " = " + num(D.L * D.c - cst), 2],
      ["해를 구한 경우", "x = " + num(D.x), 2]
    ], "x = " + num(D.x));
  }); }
  function ls_same() { return retry(function () {
    var x0 = nz(-6, 6), a1 = nz(-5, 5), c1 = nz(-5, 5), b1 = nz(-9, 9); if (a1 === c1) return null; var d1 = (a1 - c1) * x0 + b1; if (Math.abs(d1) > 30) return null;
    var p = ri(2, 4), q = nz(-5, 5), a = nz(-6, 6), r = p * (x0 - q) + a * x0; // p(x − q) + ax = r
    if (Math.abs(r) > 50) return null;
    return sr("두 일차방정식 " + X(eqs(a1, b1, c1, d1)) + ", " + X(cp(p, lin(1, -q)) + " + ax = " + num(r)) + "의 해가 같을 때, 상수 a의 값을 구하는 과정을 쓰고 답을 구하세요.", [
      ["첫째 방정식의 해를 구한 경우", "이항하여 정리하면 " + fin(a1 - c1, d1 - b1, x0), 3],
      ["해를 둘째 방정식에 대입한 경우", p + "(" + num(x0) + sc(-q) + ") + " + (x0 === 1 ? "a" : pi(x0) + "a") + " = " + num(r) + " → " + poly([[p * (x0 - q), ""], [x0, "a"]]) + " = " + num(r), 2],
      ["a의 값을 구한 경우", "a = " + num(a), 1]
    ], "a = " + num(a));
  }); }
  function ls_share() { return retry(function () {
    var n = ri(6, 30), a = ri(3, 7), b = a + ri(1, 3), r1 = ri(1, 9), short = (b - a) * n - r1; if (short <= 0 || short > 25) return null;
    var tot = a * n + r1, it = pick([["사탕", "개"], ["공책", "권"], ["색종이", "장"]]);
    return sr("학생들에게 " + joN(it[0], "을") + " 나누어 주는데 한 학생에게 " + a + it[1] + "씩 주면 " + r1 + joN(it[1], "이") + " 남고, " + b + it[1] + "씩 주면 " + short + joN(it[1], "이") + " 부족하다. 학생 수와 " + it[0] + "의 개수를 각각 구하는 과정을 쓰고 답을 구하세요.", [
      ["방정식을 세운 경우", "학생 수를 x명이라 하면 " + a + "x + " + r1 + " = " + b + "x " + M + " " + short, 3],
      ["학생 수를 구한 경우", poly([[a - b, "x"]]) + " = " + num(-short - r1) + " → x = " + n, 2],
      [it[0] + "의 개수를 구한 경우", a + " × " + n + " + " + r1 + " = " + tot + "(" + it[1] + ")", 1]
    ], "학생 " + n + "명, " + it[0] + " " + tot + it[1]);
  }); }
  function ls_speed() { return retry(function () {
    var a = pick([3, 4, 5, 6]), b = pick([4, 6, 8, 10, 12, 15]); if (a >= b) return null;
    var D = lcm(a, b) * ri(1, 2), T = D / a + D / b; if (D > 30) return null;
    return sr("두 지점 A, B 사이를 왕복하는데 갈 때는 시속 " + a + " km로, 올 때는 같은 길을 시속 " + b + " km로 이동하였더니 모두 " + hm(T * 60) + "이 걸렸다. 두 지점 A, B 사이의 거리를 구하는 과정을 쓰고 답을 구하세요.", [
      ["방정식을 세운 경우", "거리를 x km라 하면 (갈 때 걸린 시간) + (올 때 걸린 시간) = " + T + "이므로 " + FE("x", a) + " + " + FE("x", b) + " = " + T, 3],
      ["방정식을 푼 경우", "양변에 " + lcm(a, b) + jo(lcm(a, b), "을") + " 곱하면 " + poly([[lcm(a, b) / a + lcm(a, b) / b, "x"]]) + " = " + T * lcm(a, b) + " → x = " + D, 2],
      ["답을 구한 경우", D + " km", 1]
    ], D + " km");
  }); }
  function ls_salt() { return retry(function () {
    var a = pick([4, 5, 6, 8, 10]), b = pick([12, 15, 20, 25]), x = 50 * ri(1, 8), y = 50 * ri(1, 8), c = (a * x + b * y) / (x + y); if (c !== Math.round(c) || x === y) return null;
    return sr(a + "%의 소금물 " + x + " g에 " + b + "%의 소금물을 섞어서 " + c + "%의 소금물을 만들려고 한다. " + b + "%의 소금물을 몇 g 섞어야 하는지 구하는 과정을 쓰고 답을 구하세요.", [
      ["방정식을 세운 경우", b + "%의 소금물을 x g 섞는다고 하면 소금의 양은 섞기 전과 후가 같으므로 " + FE(a, 100) + " × " + x + " + " + FE(b, 100) + "x = " + FE(c, 100) + "(" + x + " + x)", 3],
      ["방정식을 푼 경우", "양변에 100을 곱하면 " + (a * x) + " + " + b + "x = " + (c * x) + " + " + c + "x → " + poly([[b - c, "x"]]) + " = " + (c - a) * x + " → x = " + y, 2],
      ["답을 구한 경우", y + " g", 1]
    ], y + " g");
  }); }
  function ls_chase() { return retry(function () {
    var a = pick([50, 60, 70, 80]), b = pick([120, 150, 160, 200, 240]), k = ri(5, 20), t = a * k / (b - a); if (t !== Math.round(t)) return null;
    var nm = pick(NAMES), dist = b * t;
    return sr(joN(nm[1], "이") + " 집에서 출발하여 분속 " + a + " m로 걸어간 지 " + k + "분 후에 " + joN(nm[0], "이") + " 같은 길을 따라 분속 " + b + " m로 자전거를 타고 출발하였다. 두 사람이 만나는 것은 " + joN(nm[0], "이") + " 출발한 지 몇 분 후이고, 만나는 곳은 집에서 몇 m 떨어진 곳인지 구하는 과정을 쓰고 답을 구하세요.", [
      ["방정식을 세운 경우", joN(nm[0], "이") + " 출발한 지 x분 후에 만난다고 하면 (" + joN(nm[1], "이") + " 간 거리) = (" + joN(nm[0], "이") + " 간 거리)이므로 " + a + "(x + " + k + ") = " + b + "x", 3],
      ["걸린 시간을 구한 경우", a + "x + " + a * k + " = " + b + "x → " + (b - a) + "x = " + a * k + " → x = " + t + " → " + t + "분 후", 2],
      ["만나는 곳까지의 거리를 구한 경우", b + " × " + t + " = " + cm(dist) + "(m)", 1]
    ], t + "분 후, " + cm(dist) + " m");
  }); }
  function ls_price() { return retry(function () {
    var cost = 1000 * ri(2, 15), up = pick([20, 30, 40, 50]), dc = pick([10, 20]), list = cost * (100 + up) / 100, sell = list * (100 - dc) / 100, gain = sell - cost; if (gain <= 0 || sell % 10) return null;
    return sr("어떤 상품의 원가에 " + up + "%의 이익을 붙여서 정가를 정하였는데 잘 팔리지 않아 정가의 " + dc + "%를 할인하여 팔았더니 " + cm(gain) + "원의 이익을 얻었다. 이 상품의 원가를 구하는 과정을 쓰고 답을 구하세요.", [
      ["정가와 판매 가격을 식으로 나타낸 경우", "원가를 x원이라 하면 정가는 " + pq([[[100 + up, 100], "x"]]) + "원, 판매 가격은 " + pq([[[100 + up, 100], "x"]]) + " × " + FE(100 - dc, 100) + " = " + pq([[[(100 + up) * (100 - dc), 10000], "x"]]) + "(원)", 2],
      ["방정식을 세운 경우", pq([[[(100 + up) * (100 - dc), 10000], "x"]]) + " " + M + " x = " + cm(gain), 2],
      ["원가를 구한 경우", pq([[[(100 + up) * (100 - dc) - 10000, 10000], "x"]]) + " = " + cm(gain) + " → x = " + cm(cost) + " → " + cm(cost) + "원", 2]
    ], cm(cost) + "원");
  }); }
  var lineq = { id: "lineq", name: "일차방정식",
    mc: [[l_kind, 1], [l_prop, 1], [l_islin, 1], [l_trans, 1], [l_solve, 1], [l_paren, 1], [lw_consec, 1], [l_frac, 2], [l_dec, 2], [l_root, 2], [l_same, 2], [l_ident, 2], [l_ratio, 2],
      [lw_age, 2], [lw_digit, 2], [lw_share, 2], [lw_speed, 2], [lw_rect, 2], [l_none, 3], [l_natsol, 3], [l_misread, 3], [lw_salt, 3], [lw_work, 3], [lw_chase, 3], [lw_price, 3]],
    sr: [[ls_frac, 2], [ls_same, 2], [ls_share, 2], [ls_speed, 3], [ls_salt, 3], [ls_chase, 3], [ls_price, 3]] };

  /* =================================================================
     좌표평면과 그래프 (정비례와 반비례)
     ================================================================= */
  var QN = ["제1사분면", "제2사분면", "제3사분면", "제4사분면", "어느 사분면에도 속하지 않는다"];
  function quad(x, y) { if (!x || !y) return 4; return x > 0 ? (y > 0 ? 0 : 3) : (y > 0 ? 1 : 2); }
  function c_quad() { return retry(function () {
    var x = pick([nz(-9, 9), nz(-9, 9), nz(-9, 9), 0]), y = pick([nz(-9, 9), nz(-9, 9), nz(-9, 9), 0]); if (!x && !y) return null;
    var q = quad(x, y);
    return mcList("다음 중 점 " + X(pt(x, y)) + joE(pt(x, y), "이") + " 속하는 사분면은?", QN, q, "x좌표의 부호 " + (x > 0 ? "+" : x < 0 ? M : "0") + ", y좌표의 부호 " + (y > 0 ? "+" : y < 0 ? M : "0") + " → " + (q === 4 ? "좌표축 위의 점은 어느 사분면에도 속하지 않아요." : QN[q]));
  }); }
  function c_quadTF() { return retry(function () {
    var mode = MODE(), Tr = [], Fa = [], used = {};
    for (var g = 0; g < 6; g++) {
      var x = pick([nz(-9, 9), nz(-9, 9), 0]), y = pick([nz(-9, 9), nz(-9, 9), 0]); if ((!x && !y) || used[x + "," + y]) { g--; continue; } used[x + "," + y] = 1;
      var q = quad(x, y), wq = q === 4 ? pick([0, 1, 2, 3]) : pick([0, 1, 2, 3].filter(function (k) { return k !== q; }));
      var say = function (k) { return k === 4 ? "어느 사분면에도 속하지 않는다." : QN[k] + " 위의 점이다."; };
      Tr.push({ t: "점 " + X(pt(x, y)) + joE(pt(x, y), "은") + " " + say(q), w: "", g: g });
      Fa.push({ t: "점 " + X(pt(x, y)) + joE(pt(x, y), "은") + " " + say(wq), w: "점 " + pt(x, y) + ": " + (q === 4 ? "좌표축 위의 점이라 어느 사분면에도 속하지 않아요." : QN[q]), g: g });
    }
    Tr.push({ t: "x축 위의 점은 y좌표가 0이다.", w: "", g: 9 }); Fa.push({ t: "x축 위의 점은 x좌표가 0이다.", w: "x축 위의 점은 y좌표가 0이에요.", g: 9 });
    Tr.push({ t: "원점은 어느 사분면에도 속하지 않는다.", w: "", g: 10 });
    return mcTF("다음 중 옳은 것은?".replace("옳은 것은?", askTF(mode)), mode, Tr, Fa, "");
  }); }
  var QX = [
    ["ab", function (a, b) { return a * b; }], ["a + b", null], ["a " + M + " b", function (a, b) { return a - b; }], ["b " + M + " a", function (a, b) { return b - a; }], [M + "a", function (a) { return -a; }], [M + "b", function (a, b) { return -b; }],
    ["a²", function (a) { return a * a; }], ["b²", function (a, b) { return b * b; }], [FE("a", "b"), function (a, b) { return a / b; }], ["ab²", function (a, b) { return a * b * b; }]
  ];
  function c_quadAB() { return retry(function () {
    var q0 = ri(0, 3), sa = q0 === 0 || q0 === 3 ? 1 : -1, sb = q0 < 2 ? 1 : -1;
    var ex = shuffle(QX.filter(function (e) { return e[1]; })), samples = [];
    for (var k = 0; k < 30; k++) samples.push([sa * ri(1, 9), sb * ri(1, 9)]);
    var sgn = function (f) { var s = samples.map(function (p) { return Math.sign(f(p[0], p[1])); }); return s.every(function (z) { return z === s[0] && z; }) ? s[0] : 0; };
    var cand = ex.filter(function (e) { return sgn(e[1]); }); if (cand.length < 2) return null;
    var X1 = cand[0], Y1 = cand[1], sx = sgn(X1[1]), sy = sgn(Y1[1]), q = quad(sx, sy);
    return mcList("점 (a, b)가 " + QN[q0] + " 위의 점일 때, 점 " + X("(" + X1[0] + ", " + Y1[0] + ")") + "는 어느 사분면 위의 점인가?", QN, q,
      "a " + (sa > 0 ? GT : LT) + " 0, b " + (sb > 0 ? GT : LT) + " 0이므로 " + X1[0] + " " + (sx > 0 ? GT : LT) + " 0, " + Y1[0] + " " + (sy > 0 ? GT : LT) + " 0 → " + QN[q]);
  }); }
  function c_axis() { return retry(function () {
    var k = nz(-9, 9), onX = pick([0, 1]);
    var right = onX ? pt(k, 0) : pt(0, k), ws = onX ? [pt(0, k), pt(k, k), pt(-k, 0), pt(0, -k), pt(k, 1)] : [pt(k, 0), pt(k, k), pt(0, -k), pt(-k, 0), pt(1, k)];
    return mcStr((onX ? "x축 위에 있고 x좌표가 " : "y축 위에 있고 y좌표가 ") + num(k) + "인 점의 좌표는?", X(right), ws.map(X), onX ? "x축 위의 점은 y좌표가 0이에요. → " + right : "y축 위의 점은 x좌표가 0이에요. → " + right);
  }); }
  function c_sym() { return retry(function () {
    var x = nz(-9, 9), y = nz(-9, 9), kind = ri(0, 2); if (Math.abs(x) === Math.abs(y)) return null;
    var names = ["x축", "y축", "원점"], R = [pt(x, -y), pt(-x, y), pt(-x, -y)][kind], ws = [pt(x, -y), pt(-x, y), pt(-x, -y), pt(y, x), pt(-y, -x)].filter(function (p) { return p !== R; });
    return mcStr("점 " + X(pt(x, y)) + jo(y, "과") + " " + names[kind] + "에 대하여 대칭인 점의 좌표는?", X(R), ws.map(X), [names[kind] + "에 대하여 대칭이면 y좌표의 부호만 바뀌어요.", "y축에 대하여 대칭이면 x좌표의 부호만 바뀌어요.", "원점에 대하여 대칭이면 x좌표, y좌표의 부호가 모두 바뀌어요."][kind] + " → " + R);
  }); }
  function c_symab() { return retry(function () {
    var kind = ri(0, 2), x = nz(-8, 8), y = nz(-8, 8), p = nz(-5, 5), q = nz(-5, 5);
    // 점 A(a + p, y), 점 B(x', b + q) 대칭
    var Bx = [x, -x, -x][kind], By = [-y, y, -y][kind]; // A(x, y)의 대칭점
    var a = x - p, b = By - q; var ask = pick(["a + b", "ab"]), v = ask === "a + b" ? a + b : a * b;
    var names = ["x축", "y축", "원점"];
    var A = "(a" + sc(p) + ", " + num(y) + ")", B = "(" + num(Bx) + ", b" + sc(q) + ")";
    var wb = function (bb) { return ask === "a + b" ? a + bb : a * bb; };
    return mcNum("두 점 " + X("A" + A) + ", " + X("B" + B) + "가 " + names[kind] + "에 대하여 대칭일 때, " + ask + "의 값은?", v, [wb(y - q), ask === "a + b" ? (Bx - p) + b : (Bx - p) * b, wb(-b), -v].filter(function (z) { return z !== v; }),
      names[kind] + "에 대하여 대칭이면 " + ["x좌표는 같고 y좌표의 부호가 반대예요.", "x좌표의 부호가 반대이고 y좌표는 같아요.", "x좌표, y좌표의 부호가 모두 반대예요."][kind] + " → a" + sc(p) + " = " + num(kind ? -Bx : Bx) + ", b" + sc(q) + " = " + num(kind === 1 ? y : -y) + " → a = " + num(a) + ", b = " + num(b) + " → " + ask + " = " + num(v), { ok: OK.int });
  }); }
  function triPts() {
    return retry(function () {
      var hor = pick([0, 1]), a = nz(-6, 6), b = nz(-6, 6), c = nz(-6, 6), d = nz(-6, 6), e = nz(-6, 6); if (a === b) return null;
      // 밑변: 같은 y(또는 x) 위의 두 점, 꼭짓점 하나
      var P1 = hor ? [a, c] : [c, a], P2 = hor ? [b, c] : [c, b], P3 = hor ? [d, e] : [e, d]; if (Math.abs(e - c) < 2 || Math.abs(a - b) < 3) return null;
      var base = Math.abs(a - b), h = Math.abs(e - c), area = Q(base * h, 2);
      return { pts: [P1, P2, P3], base: base, h: h, area: area, hor: hor };
    });
  }
  function c_area() { return retry(function () {
    var T = triPts(), nm = ["A", "B", "C"], P_ = shuffle(T.pts);
    return mcNum("세 점 " + P_.map(function (p, i) { return X(nm[i] + pt(p[0], p[1])); }).join(", ") + "를 꼭짓점으로 하는 삼각형 ABC의 넓이는?", T.area, [Q(T.base * T.h), Q(T.base + T.h), Q(T.base * (T.h + 1), 2), Q((T.base + 1) * T.h, 2)],
      "좌표평면에 나타내면 밑변의 길이 " + T.base + ", 높이 " + T.h + " → 넓이 = " + FE(1, 2) + " × " + T.base + " × " + T.h + " = " + F(T.area), { ok: OK.pos });
  }); }
  function c_area3() { return retry(function () { // 축에 평행한 변이 없는 삼각형: 직사각형에서 빼기
    var A = [nz(-5, 5), nz(-5, 5)], B = [nz(-5, 5), nz(-5, 5)], C = [nz(-5, 5), nz(-5, 5)];
    var xs = [A[0], B[0], C[0]], ys = [A[1], B[1], C[1]];
    if (new Set(xs).size < 3 || new Set(ys).size < 3) return null;
    var area2 = Math.abs((B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1])); if (!area2) return null;
    var W = Math.max.apply(null, xs) - Math.min.apply(null, xs), H = Math.max.apply(null, ys) - Math.min.apply(null, ys), ar = Q(area2, 2);
    return mcNum("세 점 " + X("A" + pt(A[0], A[1])) + ", " + X("B" + pt(B[0], B[1])) + ", " + X("C" + pt(C[0], C[1])) + "를 꼭짓점으로 하는 삼각형 ABC의 넓이는?", ar, [Q(W * H), Q(W * H, 2), qa(ar, Q(1)), qs(ar, Q(1))].filter(function (z) { return z[0] > 0; }),
      "세 점을 둘러싼 가로 " + W + ", 세로 " + H + "인 직사각형의 넓이 " + W * H + "에서 바깥쪽 직각삼각형 3개의 넓이를 빼면 " + F(ar), { ok: OK.pos });
  }); }
  function storySvg(seg, tmax, dmax, unitT, unitD) {
    var W = 170, H = 110, x0 = 26, y0 = 92, sx = (W - x0 - 10) / tmax, sy = (y0 - 10) / dmax, s = '<svg class="pl" viewBox="0 0 ' + W + " " + H + '" aria-hidden="true">';
    var tk = [], dk = [], t = 0; seg.forEach(function (p) { if (tk.indexOf(p[0]) < 0) tk.push(p[0]); if (dk.indexOf(p[1]) < 0 && p[1]) dk.push(p[1]); });
    tk.forEach(function (v) { if (v) s += '<line x1="' + (x0 + v * sx) + '" y1="' + y0 + '" x2="' + (x0 + v * sx) + '" y2="10" stroke="#ccc" stroke-width="0.5" stroke-dasharray="2 2"/><text x="' + (x0 + v * sx) + '" y="' + (y0 + 9) + '" font-size="7.5" text-anchor="middle" fill="#222">' + v + "</text>"; });
    dk.forEach(function (v) { s += '<line x1="' + x0 + '" y1="' + (y0 - v * sy) + '" x2="' + (W - 6) + '" y2="' + (y0 - v * sy) + '" stroke="#ccc" stroke-width="0.5" stroke-dasharray="2 2"/><text x="' + (x0 - 3) + '" y="' + (y0 - v * sy + 3) + '" font-size="7.5" text-anchor="end" fill="#222">' + v + "</text>"; });
    s += '<line x1="' + x0 + '" y1="' + y0 + '" x2="' + (W - 4) + '" y2="' + y0 + '" stroke="#222" stroke-width="0.9"/><line x1="' + x0 + '" y1="' + y0 + '" x2="' + x0 + '" y2="4" stroke="#222" stroke-width="0.9"/>';
    s += '<text x="' + (x0 - 4) + '" y="' + (y0 + 9) + '" font-size="7.5" fill="#222">O</text><text x="' + (W - 4) + '" y="' + (y0 + 17) + '" font-size="7" text-anchor="end" fill="#222">' + unitT + '</text><text x="' + (x0 + 3) + '" y="8" font-size="7" fill="#222">' + unitD + "</text>";
    s += '<polyline points="' + seg.map(function (p) { return (x0 + p[0] * sx).toFixed(1) + "," + (y0 - p[1] * sy).toFixed(1); }).join(" ") + '" fill="none" stroke="#1f3a5f" stroke-width="1.6"/>';
    return s + "</svg>";
  }
  function c_story() { return retry(function () {
    var t1 = ri(2, 6) * 5, stay = ri(1, 4) * 5, t3 = ri(2, 6) * 5, D = 100 * ri(4, 15); if (t1 === t3) return null;
    var seg = [[0, 0], [t1, D], [t1 + stay, D], [t1 + stay + t3, 0]], tot = t1 + stay + t3, nm = pick(NAMES)[pick([0, 1])], place = pick(["도서관", "공원", "편의점", "서점"]);
    var ask = ri(0, 2), qs_ = ["머문 시간은 몇 분인가?", "집으로 돌아올 때의 속력은 분속 몇 m인가?", "집을 출발하여 다시 집에 돌아올 때까지 걸린 시간은 몇 분인가?"][ask];
    var ans = [stay, D / t3, tot][ask]; if (ask === 1 && D % t3) return null;
    var errs = [[t1 + stay, t1, stay + 5, tot], [D / t1 === Math.round(D / t1) ? D / t1 : ans + 10, D / tot === Math.round(D / tot) ? D / tot : ans - 10, ans + 20, ans * 2], [tot - stay, t1 + stay, tot + 5, tot - 5]][ask];
    return mcNum(joN(nm, "은") + " 집에서 출발하여 " + place + "에 다녀왔다. 다음 그래프는 " + joN(nm, "이") + " 집을 출발한 지 x분 후 집으로부터 떨어진 거리를 y m라 할 때, x와 y 사이의 관계를 나타낸 것이다. " + joN(nm, "이") + " " + (ask === 0 ? place + "에 " : "") + qs_ + '<span class="plq wide">' + storySvg(seg, tot, D, "x(분)", "y(m)") + "</span>",
      ans, errs, ["그래프가 수평인 구간(" + t1 + "분 ~ " + (t1 + stay) + "분)이 머문 시간 → " + stay + "분", "돌아올 때 " + t3 + "분 동안 " + D + " m를 이동 → 분속 " + D / t3 + " m", "y = 0이 다시 되는 때가 " + tot + "분"][ask], { ok: OK.nat, u: ask === 1 ? " m" : "분", pre: ask === 1 ? "분속 " : "", near: function (A) { var st = ask === 1 ? 10 : 5; return [Q(A[0] + st), Q(A[0] - st), Q(A[0] + 2 * st), Q(A[0] + 3 * st)]; } });
  }); }
  function c_prop() { return retry(function () {
    var k = ri(2, 9), j = ri(2, 6), want = pick(["정비례", "반비례"]), PR = [], IN = [], OT = [];
    PR.push({ t: X("y = " + k + "x"), w: "y = ax 꼴 → 정비례" }); PR.push({ t: X("y = " + FE("x", j)), w: "y = " + FE(1, j) + "x → 정비례" }); PR.push({ t: X(FE("y", "x") + " = " + M + k), w: "y = " + M + k + "x → 정비례" }); PR.push({ t: X("y = " + M + "x"), w: "y = ax 꼴 → 정비례" });
    IN.push({ t: X("xy = " + k), w: "y = " + FE(k, "x") + " → 반비례" }); IN.push({ t: X("y = " + FE(k, "x")), w: "y = " + FE("a", "x") + " 꼴 → 반비례" }); IN.push({ t: X("y = " + M + FE(j, "x")), w: "반비례" }); IN.push({ t: X(FE("x", j) + " = " + FE(1, "y")), w: "xy = " + j + " → 반비례" });
    OT.push({ t: X("y = x + " + k), w: "y = ax 또는 y = " + FE("a", "x") + " 꼴이 아니에요." }); OT.push({ t: X("y = " + k + "x " + M + " " + j), w: "정비례도 반비례도 아니에요." }); OT.push({ t: X("x + y = " + k), w: "y = " + M + "x + " + k + " → 정비례도 반비례도 아니에요." }); OT.push({ t: X("y = " + FE(k, "x") + " + 1"), w: "정비례도 반비례도 아니에요." });
    var Y = want === "정비례" ? PR : IN, N = (want === "정비례" ? IN : PR).slice(0, 2).concat(OT);
    return mcTF("다음 중 y가 x에 " + want + "하는 것은?", "옳은", Y, N, want === "정비례" ? "y = ax (a ≠ 0) 꼴이면 정비례해요." : "y = " + FE("a", "x") + " (a ≠ 0) 또는 xy = a 꼴이면 반비례해요.", { all: true });
  }); }
  function c_val() { return retry(function () {
    var inv = pick([0, 1]), a = Q(nz(-12, 12), pick([1, 1, 2, 3])), x1 = nz(-6, 6), x2 = nz(-9, 9); if (x1 === x2 || (inv && a[1] !== 1) || qeq(a, Q(1)) || qeq(a, Q(-1))) return null;
    var y1 = inv ? qd(a, Q(x1)) : qm(a, Q(x1)), y2 = inv ? qd(a, Q(x2)) : qm(a, Q(x2)); if (!isInt(y1) || y2[1] > 6) return null;
    var e1 = inv ? qm(qd(y1, Q(x1)), Q(x2)) : qd(qm(y1, Q(x1)), Q(x2)), e2 = neg(y2), e3 = inv ? qd(Q(x1 * y1[0]), Q(-x2)) : qm(Q(y1[0]), Q(x2 - x1));
    return mcNum("y가 x에 " + (inv ? "반비례" : "정비례") + "하고, x = " + num(x1) + "일 때 y = " + num(y1[0]) + "이다. x = " + num(x2) + "일 때, y의 값은?", y2, [e1, e2, e3],
      (inv ? "y = " + FE("a", "x") + "에 대입하면 a = " + num(x1) + " × " + pi(y1[0]) + " = " + F(a) + " → " + invS(a[0]) : "y = ax에 대입하면 " + num(y1[0]) + " = " + ca(x1, "a") + " → a = " + F(a) + " → y = " + pq([[a, "x"]])) + " → x = " + num(x2) + "일 때 y = " + F(y2));
  }); }
  function c_propG() { return retry(function () {
    var a = pick([Q(nz(-5, 5)), Q(nz(-5, 5), pick([2, 3]))]), mode = MODE(), k = nz(-4, 4); if (isInt(a) && Math.abs(a[0]) === 1) return null;
    var y = qm(a, Q(k)), pos = a[0] > 0;
    var items = [
      { t: "원점을 지나는 직선이다.", ok: 1, w: "", g: 1 }, { t: "원점을 지나지 않는다.", ok: 0, w: "y = ax의 그래프는 원점을 지나요.", g: 1 },
      { t: "점 " + X(ptq(Q(k), y)) + joE(ptq(Q(k), y), "을") + " 지난다.", ok: 1, w: "", g: 2 }, { t: "점 " + X(ptq(Q(k), neg(y))) + joE(ptq(Q(k), neg(y)), "을") + " 지난다.", ok: 0, w: "x = " + num(k) + "일 때 y = " + F(y), g: 2 },
      { t: (pos ? "제1사분면과 제3사분면" : "제2사분면과 제4사분면") + "을 지난다.", ok: 1, w: "", g: 3 }, { t: (pos ? "제2사분면과 제4사분면" : "제1사분면과 제3사분면") + "을 지난다.", ok: 0, w: "a " + (pos ? GT : LT) + " 0이므로 " + (pos ? "제1, 3사분면" : "제2, 4사분면") + "을 지나요.", g: 3 },
      { t: "x의 값이 증가하면 y의 값은 " + (pos ? "증가" : "감소") + "한다.", ok: 1, w: "", g: 4 }, { t: "x의 값이 증가하면 y의 값은 " + (pos ? "감소" : "증가") + "한다.", ok: 0, w: "a " + (pos ? GT : LT) + " 0이므로 y의 값은 " + (pos ? "증가" : "감소") + "해요.", g: 4 },
      { t: X("y = " + pq([[qm(a, Q(2)), "x"]])) + "의 그래프보다 y축에서 더 멀다.", ok: 1, w: "", g: 5 }, { t: X("y = " + pq([[qm(a, Q(2)), "x"]])) + "의 그래프보다 y축에 더 가깝다.", ok: 0, w: "|a|가 클수록 y축에 가까워요. |" + F(a) + "| " + LT + " |" + F(qm(a, Q(2))) + "|", g: 5 }
    ];
    return TF("정비례 관계 " + X("y = " + pq([[a, "x"]])) + "의 그래프에 대한 설명으로 ", items, mode, "");
  }); }
  function c_invG() { return retry(function () {
    var a = nz(-12, 12), mode = MODE(), k = nz(-6, 6); if (Math.abs(a) < 2 || a % k) return null;
    var pos = a > 0, y = a / k;
    var items = [
      { t: "원점에 대하여 대칭인 한 쌍의 곡선이다.", ok: 1, w: "", g: 1 }, { t: "원점을 지나는 직선이다.", ok: 0, w: "y = " + FE("a", "x") + "의 그래프는 한 쌍의 곡선이고 원점을 지나지 않아요.", g: 1 },
      { t: "좌표축과 만나지 않는다.", ok: 1, w: "", g: 2 }, { t: "x축과 한 점에서 만난다.", ok: 0, w: "x축, y축과 만나지 않아요.", g: 2 },
      { t: "점 " + X(pt(k, y)) + joE(pt(k, y), "을") + " 지난다.", ok: 1, w: "", g: 3 }, { t: "점 " + X(pt(k, -y)) + joE(pt(k, -y), "을") + " 지난다.", ok: 0, w: "x = " + num(k) + "일 때 y = " + num(y), g: 3 },
      { t: (pos ? "제1사분면과 제3사분면" : "제2사분면과 제4사분면") + "을 지난다.", ok: 1, w: "", g: 4 }, { t: (pos ? "제2사분면과 제4사분면" : "제1사분면과 제3사분면") + "을 지난다.", ok: 0, w: "a " + (pos ? GT : LT) + " 0이므로 " + (pos ? "제1, 3사분면" : "제2, 4사분면") + "을 지나요.", g: 4 },
      { t: "x " + GT + " 0일 때, x의 값이 증가하면 y의 값은 " + (pos ? "감소" : "증가") + "한다.", ok: 1, w: "", g: 5 }, { t: "x " + GT + " 0일 때, x의 값이 증가하면 y의 값은 " + (pos ? "증가" : "감소") + "한다.", ok: 0, w: "a " + (pos ? GT : LT) + " 0이므로 각 사분면에서 y의 값은 " + (pos ? "감소" : "증가") + "해요.", g: 5 }
    ];
    return TF("반비례 관계 " + X("y = " + (a < 0 ? M : "") + FE(Math.abs(a), "x")) + "의 그래프에 대한 설명으로 ", items, mode, "");
  }); }
  function guide(svg, x, y, r) { // 점에서 두 축으로 점선
    var c = 60, u = 50 / r, X_ = c + x * u, Y_ = c - y * u;
    return svg.replace("</svg>", '<line x1="' + X_ + '" y1="' + Y_ + '" x2="' + X_ + '" y2="' + c + '" stroke="#888" stroke-width="0.6" stroke-dasharray="2 2"/><line x1="' + X_ + '" y1="' + Y_ + '" x2="' + c + '" y2="' + Y_ + '" stroke="#888" stroke-width="0.6" stroke-dasharray="2 2"/></svg>');
  }
  // 좌표평면 그림에 반비례 곡선 넣기 (plane과 같은 좌표 계산)
  function planeInv(a, r, o) {
    o = o || {};
    var svg = plane(o.lines || [], { r: r, pts: o.pts, marks: o.marks }), S = 120, c = S / 2, u = (S / 2 - 10) / r, lim = r + 0.6, path = "";
    [1, -1].forEach(function (sg) {
      var d = "", started = false;
      for (var i = 0; i <= 120; i++) {
        var x = sg * (0.05 + i * (lim - 0.05) / 120), y = a / x;
        if (Math.abs(y) > lim) { started = false; continue; }
        d += (started ? " L" : " M") + (c + x * u).toFixed(1) + " " + (c - y * u).toFixed(1); started = true;
      }
      path += '<path d="' + d.trim() + '" fill="none" stroke="#1f3a5f" stroke-width="1.6"/>';
    });
    return svg.replace("</svg>", path + "</svg>");
  }
  function c_fig() { return retry(function () {
    var inv = pick([0, 1]);
    if (!inv) { var p = nz(-4, 4), q = nz(-4, 4); if (Math.abs(p) === Math.abs(q)) return null; var a = Q(q, p);
      var fig = '<span class="plq">' + guide(plane([{ a: qv(a), b: 0 }], { r: 5, pts: [[p, q, ""]], marks: [["x", p, q > 0 ? "down" : "up"], ["y", q, p > 0 ? "left" : "right"]] }), p, q, 5) + "</span>";
      var show = function (z) { return X("y = " + pq([[z, "x"]])); };
      return mcStr("다음 그림과 같은 그래프가 나타내는 식은?" + fig, show(a), [show(qd(Q(1), a)), show(neg(a)), show(neg(qd(Q(1), a))), X(invS(p * q)), show(Q(p * q))].filter(function (z, i, arr) { return arr.indexOf(z) === i && z !== show(a); }), "원점을 지나는 직선이므로 y = ax에 점 " + pt(p, q) + joE(pt(p, q), "을") + " 대입하면 " + num(q) + " = " + ca(p, "a") + " → a = " + F(a)); }
    var x0 = pick([1, 2, 3]), y0 = nz(-4, 4), k = x0 * y0; if (Math.abs(k) < 2 || Math.abs(y0) === x0) return null;
    var X0 = pick([1, -1]) * x0, Y0 = k / X0;
    var fig2 = '<span class="plq">' + guide(planeInv(k, 5, { pts: [[X0, Y0, ""]], marks: [["x", X0, Y0 > 0 ? "down" : "up"], ["y", Y0, X0 > 0 ? "left" : "right"]] }), X0, Y0, 5) + "</span>";
    var sh = function (z) { return X("y = " + (z < 0 ? M : "") + FE(Math.abs(z), "x")); };
    return mcStr("다음 그림과 같은 그래프가 나타내는 식은?" + fig2, sh(k), [sh(-k), X("y = " + pq([[Q(k), "x"]])), X("y = " + pq([[Q(Y0, X0), "x"]])), X0 + Y0 ? sh(X0 + Y0) : sh(2 * k), sh(2 * k), sh(k + (k > 0 ? 1 : -1))].filter(function (z, i, arr) { return arr.indexOf(z) === i && z !== sh(k); }),
      "한 쌍의 곡선이므로 y = " + FE("a", "x") + "에 점 " + pt(X0, Y0) + joE(pt(X0, Y0), "을") + " 대입하면 a = " + num(X0) + " × " + pi(Y0) + " = " + num(k));
  }); }
  function c_meet() { return retry(function () {
    var p = nz(-4, 4), a = nz(-4, 4), q = a * p, b = p * q; if (Math.abs(b) < 2) return null;
    var kind = pick([0, 1]);
    if (kind === 0) return mcNum("정비례 관계 " + X("y = " + lin(a, 0)) + "의 그래프와 반비례 관계 " + X("y = " + FE("b", "x")) + "의 그래프가 점 " + X("(" + num(p) + ", k)") + "에서 만날 때, b + k의 값은? (단, b는 상수)", b + q, [b - q, -b + q, p * a + p, b * q > 60 ? b + q + 1 : b * q],
      "점 (" + num(p) + ", k)는 y = " + lin(a, 0) + " 위의 점이므로 k = " + num(a) + " × " + pi(p) + " = " + num(q) + " → 점 " + pt(p, q) + joE(pt(p, q), "은") + " y = " + FE("b", "x") + " 위의 점이므로 b = " + num(p) + " × " + pi(q) + " = " + num(b) + " → b + k = " + num(b + q), { ok: OK.int });
    return mcNum("정비례 관계 " + X("y = ax") + "의 그래프와 반비례 관계 " + X(invS(b)) + "의 그래프가 점 " + X("(" + num(p) + ", k)") + "에서 만날 때, a + k의 값은? (단, a는 상수)", a + q, [a - q, q - a, a + p, b / p === q ? a + q + 1 : b / p],
      "점 (" + num(p) + ", k)는 " + invS(b) + " 위의 점이므로 k = " + divS(b, p) + " = " + num(q) + " → " + num(q) + " = " + ca(p, "a") + " → a = " + num(a) + " → a + k = " + num(a + q), { ok: OK.int });
  }); }
  function c_lattice() { return retry(function () {
    var k = pick([6, 8, 10, 12, 15, 16, 18, 20, 24, 28, 30, 36]) * pick([1, -1]), ds = divs(Math.abs(k)), quadOnly = pick([0, 1]);
    var ans = quadOnly ? ds.length : 2 * ds.length;
    return mcNum("반비례 관계 " + X("y = " + (k < 0 ? M : "") + FE(Math.abs(k), "x")) + "의 그래프 위의 점 중에서 " + (quadOnly ? "x좌표가 자연수이고 " : "") + "x좌표와 y좌표가 모두 정수인 점의 개수는?", ans, quadOnly ? [ans * 2, ans - 1, ans + 1] : [ans / 2, ans - 2, ans + 2, ans - 1],
      "x가 " + Math.abs(k) + "의 약수" + (quadOnly ? "" : " 또는 그 음수") + "일 때 y가 정수예요. " + Math.abs(k) + "의 약수는 " + ds.join(", ") + "의 " + ds.length + "개" + (quadOnly ? "" : " → " + ds.length + " × 2 = " + ans + "(개)"), { ok: OK.nat, u: "개" });
  }); }
  function c_word() { return retry(function () {
    var kind = ri(0, 2);
    if (kind === 0) { var a = ri(12, 40), b = ri(12, 40); if (a === b) return null; var g = gcd(a, b);
      var A = Q(a, b), show = function (z) { return X("y = " + pq([[z, "x"]])); };
      return mcStr("톱니의 수가 각각 " + a + "개, " + b + "개인 두 톱니바퀴 A, B가 서로 맞물려 돌고 있다. A가 x번 회전할 때 B는 y번 회전한다고 할 때, x와 y 사이의 관계식은?", show(A), [show(qd(Q(1), A)), X("y = " + FE(a * b, "x")), X("y = " + FE(b, a * 1) + "x").replace(/.*/, show(Q(b, a))), show(Q(a * b)), X("y = " + FE(a, "x"))].filter(function (z, i, arr) { return arr.indexOf(z) === i && z !== show(A); }),
        "맞물린 톱니의 수는 같으므로 " + a + " × x = " + b + " × y → y = " + pq([[A, "x"]])); }
    if (kind === 1) { var V = pick([60, 72, 90, 120, 180, 240]), x = pick(divs(V).filter(function (d) { return d > 2 && d < V / 2; })); if (!x) return null;
      return mcNum("들이가 " + V + " L인 빈 물통에 매분 x L씩 물을 넣으면 가득 채우는 데 y분이 걸린다. 매분 " + x + " L씩 물을 넣을 때, 물통을 가득 채우는 데 걸리는 시간은?", V / x, [V * x > 999 ? V / x + 1 : V * x, V - x, V / x + 2, V / x - 1 || V / x + 3],
        "xy = " + V + " → y = " + FE(V, "x") + " → x = " + x + "일 때 y = " + V / x, { ok: OK.nat, u: "분" }); }
    var per = pick([12, 14, 15, 16, 18]), L = pick([5, 10, 15, 20, 25]);
    return mcNum("휘발유 1 L로 " + per + " km를 달리는 자동차가 있다. 휘발유 x L로 달릴 수 있는 거리를 y km라 할 때, 이 자동차가 휘발유 " + L + " L로 달릴 수 있는 거리는?", per * L, [per + L, per * (L + 1), per * L / 2, per * L + per * 2],
      "y = " + per + "x → x = " + L + "일 때 y = " + per * L, { ok: OK.nat, u: " km" });
  }); }
  function c_rect() { return retry(function () {
    // tri = 0: 점 P에서 두 축에 수선 → 직사각형 넓이 = |a|, tri = 1: 원점 O, 수선의 발 A → 삼각형 OAP 넓이 = |a| ÷ 2
    var tri = pick([0, 1]), S = tri ? ri(2, 12) : ri(3, 20), sg = pick([1, -1]), a = sg * (tri ? 2 * S : S);
    var Q13 = a > 0 ? "제1, 3사분면" : "제2, 4사분면";
    var head = "반비례 관계 " + X("y = " + FE("a", "x")) + "의 그래프가 " + Q13 + "을 지난다. ";
    var q = tri ? head + "이 그래프 위의 한 점 P에서 x축에 수선을 그어 x축과 만나는 점을 A라 하자. 삼각형 OAP의 넓이가 " + S + "일 때, 상수 a의 값은? (단, O는 원점)"
      : head + "이 그래프 위의 한 점 P에서 x축, y축에 각각 수선을 그어 만든 직사각형의 넓이가 " + S + "일 때, 상수 a의 값은?";
    var errs = tri ? [-a, sg * S, sg * S / 2, sg * 4 * S] : [-a, sg * S / 2, sg * 2 * S, sg * (S + 1)];
    var sol = "점 P(p, " + FE("a", "p") + ")라 하면 " + (tri ? "삼각형 OAP의 넓이는 " + FE(1, 2) + " × |p| × |" + FE("a", "p") + "| = " + FE("|a|", 2) + " = " + S + " → |a| = " + (2 * S)
      : "직사각형의 넓이는 |p| × |" + FE("a", "p") + "| = |a| = " + S) + " → 그래프가 " + Q13 + "을 지나므로 a = " + num(a);
    return mcNum(q, a, errs.filter(function (e) { return e === Math.round(e); }), sol, { ok: OK.int });
  }); }
  function c_range() { return retry(function () {
    var A = [ri(1, 4), ri(5, 9)], B = [ri(5, 9), ri(1, 4)]; if (A[0] === B[0]) return null;
    var lo = Q(B[1], B[0]), hi = Q(A[1], A[0]); if (qcmp(lo, hi) >= 0) return null;
    var r = function (l, h, s1, s2) { return X(F(l) + " " + s1 + " a " + s2 + " " + F(h)); };
    return mcStr("정비례 관계 " + X("y = ax") + "의 그래프가 두 점 " + X("A" + pt(A[0], A[1])) + ", " + X("B" + pt(B[0], B[1])) + "를 이은 선분 AB와 만나도록 하는 상수 a의 값의 범위는?", r(lo, hi, "≤", "≤"),
      [r(lo, hi, LT, LT), r(Q(B[0], B[1]), Q(A[0], A[1]), "≤", "≤").replace(/.*/, qcmp(Q(A[0], A[1]), Q(B[0], B[1])) < 0 ? r(Q(A[0], A[1]), Q(B[0], B[1]), "≤", "≤") : r(Q(B[0], B[1]), Q(A[0], A[1]), "≤", "≤")), r(Q(B[1]), Q(A[1]), "≤", "≤"), r(lo, hi, "≤", LT), X("a ≤ " + F(lo) + " 또는 a ≥ " + F(hi))],
      "점 A를 지날 때 a = " + F(hi) + ", 점 B를 지날 때 a = " + F(lo) + " → 그 사이의 값이면 선분과 만나요. → " + F(lo) + " ≤ a ≤ " + F(hi));
  }); }
  // 서술형
  function cs_area() { return retry(function () {
    var T = triPts(), nm = ["A", "B", "C"], P_ = shuffle(T.pts);
    return sr("세 점 " + P_.map(function (p, i) { return X(nm[i] + pt(p[0], p[1])); }).join(", ") + "를 꼭짓점으로 하는 삼각형 ABC의 넓이를 구하는 과정을 쓰고 답을 구하세요.", [
      ["밑변의 길이를 구한 경우", (T.hor ? "y좌표가 같은 두 점" : "x좌표가 같은 두 점") + "을 이은 변을 밑변으로 하면 밑변의 길이는 " + T.base, 2],
      ["높이를 구한 경우", "나머지 한 점과 밑변 사이의 거리는 " + T.h, 2],
      ["넓이를 구한 경우", FE(1, 2) + " × " + T.base + " × " + T.h + " = " + F(T.area), 2]
    ], X(F(T.area)));
  }); }
  function cs_prop() { return retry(function () {
    var a = Q(nz(-6, 6), pick([1, 2, 3])), x1 = nz(-6, 6), y1 = qm(a, Q(x1)), k = nz(-8, 8), b = qm(a, Q(k)); if (!isInt(y1) || x1 === k || qeq(a, Q(1))) return null;
    return sr("y가 x에 정비례하고, x = " + num(x1) + "일 때 y = " + num(y1[0]) + "이다. 이 그래프가 점 " + X("(" + num(k) + ", b)") + joE("(" + num(k) + ", b)", "을") + " 지날 때, b의 값을 구하는 과정을 쓰고 답을 구하세요.", [
      ["관계식을 구한 경우", "y = ax에 x = " + num(x1) + ", y = " + num(y1[0]) + jo(y1[0], "을") + " 대입하면 a = " + F(a) + " → y = " + pq([[a, "x"]]), 3],
      ["b의 값을 구한 경우", "x = " + num(k) + jo(k, "을") + " 대입하면 b = " + F(a) + " × " + pi(k) + " = " + F(b), 3]
    ], "b = " + F(b));
  }); }
  function cs_inv() { return retry(function () {
    var a = nz(-24, 24), x1 = nz(-6, 6), x2 = nz(-8, 8); if (a % x1 || Math.abs(a) < 4 || x1 === x2) return null;
    var y1 = a / x1, y2 = Q(a, x2); if (y2[1] > 4) return null;
    return sr("y가 x에 반비례하고, x = " + num(x1) + "일 때 y = " + num(y1) + "이다. x = " + num(x2) + "일 때 y의 값을 구하는 과정을 쓰고 답을 구하세요.", [
      ["관계식을 구한 경우", "y = " + FE("a", "x") + "에 대입하면 a = " + num(x1) + " × " + pi(y1) + " = " + num(a) + " → y = " + (a < 0 ? M : "") + FE(Math.abs(a), "x"), 3],
      ["y의 값을 구한 경우", "x = " + num(x2) + "일 때 y = " + divS(a, x2) + " = " + F(y2), 3]
    ], "y = " + F(y2));
  }); }
  function cs_meet() { return retry(function () {
    var p = nz(-4, 4), a = nz(-4, 4), q = a * p, b = p * q, r = nz(-6, 6); if (Math.abs(b) < 2 || Math.abs(b) > 40 || b % r || r === p) return null;
    var s = b / r;
    return sr("정비례 관계 " + X("y = ax") + "의 그래프와 반비례 관계 " + X(invS(b)) + "의 그래프가 점 " + X("(" + num(p) + ", k)") + "에서 만난다. 반비례 관계의 그래프가 점 " + X("(" + num(r) + ", m)") + jo(1, "을") + " 지날 때, a + k + m의 값을 구하는 과정을 쓰고 답을 구하세요. (단, a는 상수)", [
      ["k의 값을 구한 경우", "x = " + num(p) + jo(p, "을") + " " + invS(b) + "에 대입하면 k = " + divS(b, p) + " = " + num(q), 2],
      ["a의 값을 구한 경우", "점 " + pt(p, q) + joE(pt(p, q), "은") + " y = ax 위의 점이므로 " + num(q) + " = " + ca(p, "a") + " → a = " + num(a), 2],
      ["m의 값을 구하고 답을 구한 경우", "x = " + num(r) + jo(r, "을") + " 대입하면 m = " + divS(b, r) + " = " + num(s) + " → a + k + m = " + num(a) + " + " + pi(q) + " + " + pi(s) + " = " + num(a + q + s), 2]
    ], num(a + q + s));
  }); }
  function cs_word() { return retry(function () {
    var a = ri(12, 45), b = ri(12, 45); if (a === b || gcd(a, b) === 1) return null; var A = Q(a, b), n = b / gcd(a, b) * ri(1, 4), m = a * n / b;
    return sr("톱니의 수가 각각 " + a + "개, " + b + "개인 두 톱니바퀴 A, B가 서로 맞물려 돌고 있다. A가 x번 회전할 때 B는 y번 회전한다고 할 때, x와 y 사이의 관계식을 구하고, A가 " + n + "번 회전할 때 B는 몇 번 회전하는지 구하는 과정을 쓰고 답을 구하세요.", [
      ["관계식을 구한 경우", "맞물린 톱니의 수가 같으므로 " + a + "x = " + b + "y → y = " + pq([[A, "x"]]), 3],
      ["B의 회전 수를 구한 경우", "x = " + n + "일 때 y = " + F(A) + " × " + n + " = " + m + " → " + m + "번", 3]
    ], "y = " + pq([[A, "x"]]) + ", " + m + "번");
  }); }
  function cs_lattice() { return retry(function () {
    // 점의 부호를 바꿔 a가 음수인 경우도 내고, "x좌표가 자연수인 점"만 세는 경우도 내요
    var x0 = ri(2, 8), y0 = ri(2, 8), sg = pick([[1, 1], [-1, -1], [-1, 1], [1, -1]]), nat = pick([0, 0, 1]);
    var a = x0 * y0; if (a < 8 || a > 48 || divs(a).length < 4) return null;
    var px = sg[0] * x0, py = sg[1] * y0, A = px * py, ds = divs(a), cnt = nat ? ds.length : ds.length * 2;
    var what = nat ? "x좌표가 자연수이고 y좌표가 정수인 점" : "x좌표와 y좌표가 모두 정수인 점";
    return sr("반비례 관계 " + X("y = " + FE("a", "x")) + "의 그래프가 점 " + X(pt(px, py)) + joE(pt(px, py), "을") + " 지난다. 이 그래프 위의 점 중에서 " + what + "의 개수를 구하는 과정을 쓰고 답을 구하세요. (단, a는 상수)", [
      ["a의 값을 구한 경우", "a = " + (px < 0 ? "(" + num(px) + ")" : px) + " × " + (py < 0 ? "(" + num(py) + ")" : py) + " = " + num(A) + " → y = " + (A < 0 ? "−" + FE(-A, "x") : FE(A, "x")), 2],
      ["x좌표가 될 수 있는 수를 구한 경우", nat ? "y가 정수이려면 자연수 x는 " + a + "의 약수예요. " + a + "의 약수: " + ds.join(", ")
        : "y가 정수이려면 x는 " + a + "의 약수 또는 그 약수에 −를 붙인 수예요. " + a + "의 약수: " + ds.join(", "), 2],
      ["점의 개수를 구한 경우", nat ? "약수 " + ds.length + "개마다 점이 하나씩 → " + cnt + "개" : ds.length + " × 2 = " + cnt + "(개)", 2]
    ], cnt + "개");
  }); }
  var coord = { id: "coord", name: "좌표평면과 그래프",
    mc: [[c_quad, 1], [c_quadTF, 1], [c_axis, 1], [c_sym, 1], [c_prop, 1], [c_val, 1], [c_quadAB, 2], [c_symab, 2], [c_area, 2], [c_story, 2], [c_propG, 2], [c_invG, 2], [c_fig, 2], [c_word, 2],
      [c_area3, 3], [c_meet, 3], [c_lattice, 3], [c_rect, 3], [c_range, 3]],
    sr: [[cs_area, 2], [cs_prop, 2], [cs_inv, 2], [cs_meet, 3], [cs_word, 3], [cs_lattice, 3]] };

  return { lineq: lineq, coord: coord };
};
