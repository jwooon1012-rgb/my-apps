/* 실전·도전 문제 만들기
   - 실전: 교재의 B단계(유형 연습) 수준. 분수·소수 계수, 미지수가 있는 조건, 활용 문제
   - 도전: 교재의 C단계(응용·중단원 마무리) 수준. 조건이 여러 개 이어지는 문제, 어려운 활용
   교재 문제를 옮기지 않고, 같은 유형을 숫자와 상황을 바꿔 새로 만들어요.
   문제는 정답에서 거꾸로 만들어서 정답이 항상 맞아요. 각 문제: { q: 문제, a: 정답, s: 풀이 } */
window.makePro = function (H) {
  "use strict";
  var ri = H.ri, nz = H.nz, pick = H.pick, num = H.num, poly = H.poly, gcd = H.gcd, M = "−", LT = "&lt;", GT = "&gt;";

  /* ---------- 도우미 ---------- */
  function lcm(a, b) { return Math.abs(a * b) / gcd(Math.abs(a), Math.abs(b)); }
  function Q(n, d) { if (d === undefined) d = 1; if (d < 0) { n = -n; d = -d; } var g = gcd(Math.abs(n), d); return [n / g, d / g]; }
  function qa(a, b) { return Q(a[0] * b[1] + b[0] * a[1], a[1] * b[1]); }
  function qs(a, b) { return Q(a[0] * b[1] - b[0] * a[1], a[1] * b[1]); }
  function qm(a, b) { return Q(a[0] * b[0], a[1] * b[1]); }
  function qd(a, b) { return Q(a[0] * b[1], a[1] * b[0]); }
  function isInt(q) { return q[1] === 1; }
  function FE(top, bot) { return '<span class="fr"><span>' + top + "</span><span>" + bot + "</span></span>"; } // 분수 (식도 가능)
  function F(q) { q = Q(q[0], q[1]); return q[1] === 1 ? num(q[0]) : (q[0] < 0 ? M : "") + FE(Math.abs(q[0]), q[1]); }
  function P(q) { return q[0] < 0 ? "(" + F(q) + ")" : F(q); }          // 음수면 괄호
  function pi(n) { return n < 0 ? "(" + num(n) + ")" : String(n); }      // 음의 정수면 괄호
  function X(s) { return '<span class="mx">' + s + "</span>"; }          // 수식 (줄바꿈 가능)
  function sc(n) { return n ? (n < 0 ? " " + M + " " : " + ") + Math.abs(n) : ""; } // 뒤에 붙는 상수항
  function term(c, v) { return c ? (c < 0 ? " " + M + " " : " + ") + (Math.abs(c) === 1 ? "" : Math.abs(c)) + v : ""; } // 뒤에 붙는 문자항
  function px(a) { return poly([[1, "x"], [a, ""]]); }                    // x + a
  function par(s) { return /\s/.test(s) ? "(" + s + ")" : s; }
  function cp(k, inner) { if (!/\s/.test(inner) && inner !== "x" && k === 1) return inner; return (/\s/.test(inner) || inner !== "x") ? (k === 1 ? "" : k === -1 ? M : num(k)) + "(" + inner + ")" : poly([[k, inner]]); } // k(식)
  function fac(r, s) { return r === s ? "(" + px(r) + ")²" : [r, s].map(function (t) { return t ? "(" + px(t) + ")" : "x"; }).sort(function (a, b) { return a === "x" ? -1 : b === "x" ? 1 : 0; }).join(""); }
  // 유리수 계수 다항식 [[[분자, 분모], "x"], ...]
  function pq(terms) {
    var out = "";
    terms.forEach(function (t) {
      var c = Q(t[0][0], t[0][1]), v = t[1];
      if (!c[0]) return;
      var ab = [Math.abs(c[0]), c[1]], body = v ? (ab[0] === 1 && ab[1] === 1 ? "" : F(ab)) + v : F(ab);
      out += out ? (c[0] < 0 ? " " + M + " " : " + ") + body : (c[0] < 0 ? M : "") + body;
    });
    return out || "0";
  }
  function dec(n, k) { k = k || 1; var s = (Math.abs(n) / Math.pow(10, k)).toFixed(k).replace(/0+$/, "").replace(/\.$/, ""); return (n < 0 ? M : "") + s; } // n/10^k
  function dp(terms) { // 계수가 0.1 단위인 다항식
    var out = "";
    terms.forEach(function (t) {
      var c = t[0], v = t[1]; if (!c) return;
      var body = v ? (Math.abs(c) === 10 ? "" : dec(Math.abs(c))) + v : dec(Math.abs(c));
      out += out ? (c < 0 ? " " + M + " " : " + ") + body : (c < 0 ? M : "") + body;
    });
    return out || "0";
  }
  function qdec(q) { return dec(Math.round(q[0] / q[1] * 100), 2); } // 유리수를 소수로
  function rt(k, m) { return (k === 1 ? "" : k) + "√" + m; }
  function sqs(n) { var k = 1, m = n; for (var f = 2; f * f <= m; f++) while (m % (f * f) === 0) { m /= f * f; k *= f; } return [k, m]; }
  var SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
  function sup(n) { return String(n).split("").map(function (d) { return SUP[+d]; }).join(""); }
  var IHT = { "<": LT, ">": GT, "≤": "≤", "≥": "≥" }, FLIP = { "<": ">", ">": "<", "≤": "≥", "≥": "≤" };
  function IH(s) { return IHT[s]; }
  function cm(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  function hm(min) { var h = Math.floor(min / 60), m = min % 60; return (h ? h + "시간" : "") + (h && m ? " " : "") + (m ? m + "분" : ""); }
  // 숫자 뒤 조사: jo(3, "을") → "을", jo(2, "을") → "를"
  function jo(n, t) {
    var d = +String(n).replace(/[^0-9]/g, "").slice(-1), bat = [0, 1, 3, 6, 7, 8].indexOf(d) >= 0;
    if (t === "으로") return bat && [1, 7, 8].indexOf(d) < 0 ? "으로" : "로";
    var p = { "을": ["을", "를"], "이": ["이", "가"], "은": ["은", "는"], "과": ["과", "와"] }[t];
    return bat ? p[0] : p[1];
  }
  function lx(k, r, x) { return (k === 1 ? "" : poly([[k, "x"]]) + " = " + num(r) + " → ") + "x = " + num(x); } // kx = r → x
  function W(q, a, s) { return { q: q, a: a, s: s }; }
  function retry(f) { for (var i = 0; i < 400; i++) { var r = f(); if (r) return r; } throw new Error("문제를 만들지 못했어요"); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = ri(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var CALC = "다음을 계산하세요.<br>";

  /* =================== 정수와 유리수 =================== */
  function i_mix() { return retry(function () {
    var a = pick([-2, -3, 2, 3]), e = Math.abs(a) === 3 ? 2 : pick([2, 3]), p = Math.pow(a, e);
    var b = nz(-5, 5), d = nz(-5, 5), c = d * nz(-4, 4), f = nz(-6, 6), g = nz(-3, 3), inner = c / d + f, v = p * b - inner * g;
    if (!inner) return null;
    var base = a < 0 ? "(" + num(a) + ")" : String(a);
    return W(CALC + X(base + sup(e) + " × " + pi(b) + " " + M + " {" + pi(c) + " ÷ " + pi(d) + " + " + pi(f) + "} × " + pi(g)), num(v),
      base + sup(e) + " = " + num(p) + ", { } 안은 " + num(c / d) + " + " + pi(f) + " = " + num(inner) + " → " + num(p * b) + " " + M + " " + pi(inner * g) + " = " + num(v));
  }); }
  function i_pow() {
    var a = ri(2, 4), b = ri(1, 3), b3 = b * b * b, divs = [];
    for (var k = 1; k <= b3; k++) if (b3 % k === 0) divs.push(k, -k);
    var c = pick(divs), n = ri(3, 12), t3 = -b3 / c, t4 = n % 2 ? -1 : 1, v = -a * a + t3 - t4;
    return W(CALC + X(M + a + "² + (" + num(-b) + ")³ ÷ " + pi(c) + " " + M + " (" + M + "1)" + sup(n)), num(v),
      M + a + "² = " + num(-a * a) + " (제곱은 " + a + "에만), (" + num(-b) + ")³ ÷ " + pi(c) + " = " + num(t3) + ", (" + M + "1)" + sup(n) + " = " + num(t4) + " (지수가 " + (n % 2 ? "홀수" : "짝수") + ") → " + num(-a * a) + " + " + pi(t3) + " " + M + " " + pi(t4) + " = " + num(v));
  }
  function i_frac() {
    function rq() { var d = pick([2, 3, 4, 5, 6]), n; do { n = nz(-9, 9); } while (n % d === 0); return Q(n, d); }
    var a, b, c, d, t1, t2, v;
    do { a = rq(); b = rq(); c = rq(); d = rq(); t1 = qd(a, b); t2 = qm(c, d); v = qa(t1, t2); } while (Math.abs(v[1]) > 12 || Math.abs(t1[1]) > 15 || Math.abs(t2[1]) > 15);
    return W(CALC + X(P(a) + " ÷ " + P(b) + " + " + P(c) + " × " + P(d)), F(v),
      "나눗셈은 역수의 곱셈으로: " + P(a) + " × " + P(Q(b[1], b[0])) + " = " + F(t1) + ", " + P(c) + " × " + P(d) + " = " + F(t2) + " → " + F(t1) + " + " + P(t2) + " = " + F(v));
  }
  function i_abs() {
    var p = ri(1, 9), q; do { q = ri(1, 9); } while (q === p);
    var set = {}; [p + q, p - q, q - p, -p - q].forEach(function (v) { set[v] = 1; });
    var vals = Object.keys(set).map(Number).sort(function (x, y) { return x - y; });
    return W("|a| = " + p + ", |b| = " + q + "인 두 정수 a, b에 대하여 a + b의 값이 될 수 있는 수를 모두 구하세요.", vals.map(num).join(", "),
      "a = " + p + " 또는 " + M + p + ", b = " + q + " 또는 " + M + q + " → a + b는 " + vals.map(num).join(", "));
  }
  function i_count() {
    var d1 = pick([2, 3, 4, 5]), n1; do { n1 = ri(3, 20); } while (n1 % d1 === 0);
    var d2 = pick([2, 3, 4, 5]), n2; do { n2 = ri(1, 18); } while (n2 % d2 === 0);
    var lo = Q(-n1, d1), hi = Q(n2, d2), a = Math.floor(-n1 / d1) + 1, b = Math.ceil(n2 / d2) - 1, cnt = b - a + 1;
    return W("두 수 " + X(F(lo)) + ", " + X(F(hi)) + " 사이에 있는 정수는 모두 몇 개인가요?", cnt + "개",
      F(lo) + "보다 크고 " + F(hi) + "보다 작은 정수: " + num(a) + ", " + num(a + 1) + ", …, " + num(b) + " → " + cnt + "개");
  }
  function i_wrong() {
    if (pick([0, 1])) {
      var b = nz(-9, 9), x = nz(-15, 15), r = x + b;
      return W("어떤 수에서 " + pi(b) + jo(b, "을") + " 빼야 할 것을 잘못하여 더했더니 " + num(r) + jo(r, "이") + " 되었습니다. 바르게 계산한 값을 구하세요.", num(x - b),
        "어떤 수를 □라 하면 □ + " + pi(b) + " = " + num(r) + " → □ = " + num(x) + ", 바른 계산: " + num(x) + " " + M + " " + pi(b) + " = " + num(x - b));
    }
    var c = pick([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]), k = nz(-6, 6), y = c * k, r2 = y * c;
    return W("어떤 수를 " + pi(c) + jo(c, "으로") + " 나누어야 할 것을 잘못하여 곱했더니 " + num(r2) + jo(r2, "이") + " 되었습니다. 바르게 계산한 값을 구하세요.", num(k),
      "□ × " + pi(c) + " = " + num(r2) + " → □ = " + num(y) + ", 바른 계산: " + num(y) + " ÷ " + pi(c) + " = " + num(k));
  }
  function i_mid() {
    var a = Q(-ri(1, 12), pick([2, 3, 4])), b = Q(ri(1, 12), pick([2, 3, 4, 6])), mid = qd(qa(a, b), Q(2));
    return W("수직선 위의 두 점 A(" + F(a) + "), B(" + F(b) + ")로부터 같은 거리에 있는 점이 나타내는 수를 구하세요.", F(mid),
      "두 점의 한가운데: {" + F(a) + " + " + F(b) + "} ÷ 2 = " + F(qa(a, b)) + " ÷ 2 = " + F(mid));
  }
  // 도전
  function i_hard() {
    var base = pick([-2, 2, -3]), b3 = Math.pow(base, 3), A = pick([Q(4, 3), Q(2, 3), Q(3, 2), Q(9, 4), Q(8, 3), Q(6, 5)]);
    var C = nz(-5, 5), B = Q(pick([1, -1]), pick([2, 3])), k = pick([2, 4, 6]);
    var t1 = qd(Q(b3), A), inner = qa(t1, Q(C)), B2 = qm(B, B), v = qs(Q(-1), qm(inner, B2));
    var bs = base < 0 ? "(" + num(base) + ")" : String(base);
    return W(CALC + X(M + "1" + sup(k) + " " + M + " {" + bs + "³ ÷ " + F(A) + " + " + pi(C) + "} × (" + F(B) + ")²"), F(v),
      M + "1" + sup(k) + " = " + M + "1 (1의 " + k + "제곱에 " + M + "를 붙인 것), { } 안: " + num(b3) + " × " + F(Q(A[1], A[0])) + " + " + pi(C) + " = " + F(inner) + ", (" + F(B) + ")² = " + F(B2) + " → " + M + "1 " + M + " " + P(inner) + " × " + F(B2) + " = " + F(v));
  }
  function i_op() { return retry(function () {
    var o = pick([
      { d: "a ★ b = a × b " + M + " a " + M + " b", f: function (a, b) { return a * b - a - b; } },
      { d: "a ★ b = 2a " + M + " 3b", f: function (a, b) { return 2 * a - 3 * b; } },
      { d: "a ★ b = (a " + M + " b) × b", f: function (a, b) { return (a - b) * b; } },
      { d: "a ★ b = a² " + M + " a × b", f: function (a, b) { return a * a - a * b; } }
    ]), x = nz(-4, 4), y = nz(-4, 4), z = nz(-4, 4), in1 = o.f(y, z), v = o.f(x, in1);
    if (Math.abs(v) > 150) return null;
    return W("두 수 a, b에 대하여 " + X(o.d) + "라 할 때, 다음 값을 구하세요.<br>" + X(pi(x) + " ★ {" + pi(y) + " ★ " + pi(z) + "}"), num(v),
      "{ } 안부터: " + pi(y) + " ★ " + pi(z) + " = " + num(in1) + " → " + pi(x) + " ★ " + pi(in1) + " = " + num(v));
  }); }
  function i_absc() {
    if (pick([0, 1])) {
      var n = ri(2, 6);
      return W("|x| + |y| = " + n + jo(n, "을") + " 만족하는 정수 x, y의 순서쌍 (x, y)는 모두 몇 개인가요?", 4 * n + "개",
        "x = 0이면 y = ±" + n + " (2개), |x| = " + n + "이면 y = 0 (2개), " + (n === 2 ? "|x| = 1이면" : "|x|가 1부터 " + (n - 1) + "까지이면") + " x, y의 부호가 각각 2가지라 4개씩 → 2 + 2 + 4 × " + (n - 1) + " = " + 4 * n + "개");
    }
    var d = pick([2, 3, 4]), m; do { m = ri(5, 20); } while (m % d === 0);
    var f = Math.floor(m / d);
    return W("|x| " + LT + " " + F(Q(m, d)) + "를 만족하는 정수 x는 모두 몇 개인가요?", 2 * f + 1 + "개",
      M + F(Q(m, d)) + " " + LT + " x " + LT + " " + F(Q(m, d)) + " → x = " + M + f + ", …, 0, …, " + f + " → " + (2 * f + 1) + "개");
  }
  function i_sign() {
    var L = shuffle(["a", "b", "c"]), u = L[0], v = L[1], w = L[2], su = pick([1, -1]), sv = -su, sw = pick([1, -1]), S = {};
    S[u] = su; S[v] = sv; S[w] = sw;
    var conds = [u + " × " + v + " " + LT + " 0", u + " " + M + " " + v + " " + (su > 0 ? GT : LT) + " 0", v + " ÷ " + w + " " + (sv * sw > 0 ? GT : LT) + " 0"];
    function s(x) { return x + (S[x] > 0 ? " " + GT + " 0" : " " + LT + " 0"); }
    return W("세 수 a, b, c에 대하여 " + X(conds.join(", ")) + "일 때, a, b, c의 부호를 각각 구하세요.", ["a", "b", "c"].map(s).join(", "),
      u + " × " + v + " " + LT + " 0 → 부호가 달라요. " + u + " " + M + " " + v + (su > 0 ? " " + GT : " " + LT) + " 0 → " + u + (su > 0 ? "가 더 크므로 " : "가 더 작으므로 ") + s(u) + ", " + s(v) + ". " + v + " ÷ " + w + (sv * sw > 0 ? " " + GT + " 0 → 같은 부호" : " " + LT + " 0 → 다른 부호") + " → " + s(w));
  }
  function i_dist() {
    if (pick([0, 1])) {
      var N = pick([12, 24, 36, 60]) * pick([1, -1]), dens = [2, 3, 4, 6, 12].filter(function (d) { return Math.abs(N) % d === 0; });
      var fs = [0, 1, 2].map(function () { var d = pick(dens), n; do { n = nz(-7, 7); } while (n % d === 0); return Q(n, d); });
      var ts = fs.map(function (f) { return f[0] * N / f[1]; }), v = ts[0] + ts[1] + ts[2];
      var e = F(fs[0]) + fs.slice(1).map(function (f) { return (f[0] < 0 ? " " + M + " " : " + ") + F([Math.abs(f[0]), f[1]]); }).join("");
      return W(CALC + X("(" + e + ") × " + pi(N)), num(v),
        "분배법칙으로 각각 " + pi(N) + jo(N, "을") + " 곱하면 " + num(ts[0]) + ts.slice(1).map(function (t) { return (t < 0 ? " " + M + " " : " + ") + Math.abs(t); }).join("") + " = " + num(v));
    }
    var c = pick([[-25, 2], [15, 1], [-4, 1], [75, 2], [-12, 1], [35, 1]]), A = ri(12, 88), B = 100 - A, cs = dec(c[0], c[1]), v2 = c[0] * 100 / Math.pow(10, c[1]);
    var cc = c[0] < 0 ? "(" + cs + ")" : cs;
    return W(CALC + X(cc + " × " + A + " + " + cc + " × " + B), num(v2), "분배법칙: " + cc + " × (" + A + " + " + B + ") = " + cc + " × 100 = " + num(v2));
  }
  function i_alt() {
    var t = pick([0, 1, 2]);
    if (t === 0) {
      var n = ri(30, 101), v = n % 2 ? -1 : 0;
      return W(CALC + X("(" + M + "1) + (" + M + "1)² + (" + M + "1)³ + … + (" + M + "1)" + sup(n)), num(v),
        "앞에서부터 두 개씩 묶으면 (" + M + "1) + 1 = 0이 " + Math.floor(n / 2) + "번" + (n % 2 ? ", 마지막 (" + M + "1)" + sup(n) + " = " + M + "1이 남아요" : "") + " → " + num(v));
    }
    var k = ri(10, 50);
    if (t === 1) return W(CALC + X("1 " + M + " 2 + 3 " + M + " 4 + … + " + (2 * k - 1) + " " + M + " " + 2 * k), num(-k),
      "(1 " + M + " 2) + (3 " + M + " 4) + … 처럼 두 개씩 묶으면 " + M + "1이 " + k + "번 → " + num(-k));
    return W(CALC + X("1 " + M + " 2 + 3 " + M + " 4 + … " + M + " " + 2 * k + " + " + (2 * k + 1)), num(k + 1),
      "앞에서부터 두 개씩 묶으면 " + M + "1이 " + k + "번, 마지막 " + (2 * k + 1) + "이 남아요 → " + M + k + " + " + (2 * k + 1) + " = " + (k + 1));
  }

  /* =================== 일차방정식 =================== */
  var SOLVE = "다음 방정식을 푸세요.<br>";
  function l_frac() { return retry(function () {
    var p = pick([2, 3, 4, 5, 6]), q = pick([2, 3, 4, 5, 6]); if (p === q) return null;
    var x = nz(-9, 9), a = ri(-5, 5), b = ri(-5, 5), c = qs(Q(x - a, p), Q(x + b, q));
    if (!isInt(c)) return null;
    var L = lcm(p, q), k1 = L / p, k2 = L / q, cc = c[0];
    return W(SOLVE + X(FE(px(-a), p) + " " + M + " " + FE(px(b), q) + " = " + num(cc)), "x = " + num(x),
      "양변에 " + L + jo(L, "을") + " 곱하면 " + cp(k1, px(-a)) + " " + M + " " + cp(k2, px(b)) + " = " + num(L * cc) + " → " + lx(k1 - k2, L * cc + k1 * a + k2 * b, x));
  }); }
  function l_dec() {
    var x = nz(-9, 9), a, c; do { a = nz(-9, 9); c = nz(-9, 9); } while (a === c);
    var b = ri(-30, 30), d = (a - c) * x + b;
    return W(SOLVE + X(dp([[a, "x"], [b, ""]]) + " = " + dp([[c, "x"], [d, ""]])), "x = " + num(x),
      "양변에 10을 곱하면 " + poly([[a, "x"], [b, ""]]) + " = " + poly([[c, "x"], [d, ""]]) + " → " + lx(a - c, d - b, x));
  }
  function eqA(x0) { // x = x0 일 때 상수 a 구하기: ax + b = cx + ea
    return retry(function () {
      var a = nz(-5, 5), e = pick([1, 2, -1, 3, -2]), c = nz(-5, 5);
      if (a === c || x0 === e) return null;
      var b = c * x0 + e * a - a * x0;
      return { a: a, txt: "ax" + sc(b) + " = " + poly([[c, "x"]]) + term(e, "a"),
        sol: "x = " + num(x0) + jo(x0, "을") + " 대입하면 " + poly([[x0, "a"], [b, ""]]) + " = " + poly([[c * x0, ""], [e, "a"]]) + " → " + poly([[x0 - e, "a"]]) + " = " + num(c * x0 - b) + " → a = " + num(a) };
    });
  }
  function l_given() {
    var x0 = nz(-5, 5), e = eqA(x0);
    return W("x에 대한 일차방정식 " + X(e.txt) + "의 해가 x = " + num(x0) + "일 때, 상수 a의 값을 구하세요.", "a = " + num(e.a), e.sol);
  }
  function l_same() { return retry(function () {
    var p = nz(-6, 6), s = nz(-6, 6); if (p === s) return null;
    var x0 = nz(-6, 6), r = ri(-9, 9), t = (p - s) * x0 + r, e = eqA(x0);
    return W("다음 두 일차방정식의 해가 같을 때, 상수 a의 값을 구하세요.<br>" + X(poly([[p, "x"], [r, ""]]) + " = " + poly([[s, "x"], [t, ""]])) + "<br>" + X(e.txt), "a = " + num(e.a),
      "첫째 식: " + poly([[p - s, "x"]]) + " = " + num(t - r) + " → x = " + num(x0) + ". 둘째 식에 " + e.sol);
  }); }
  function l_cond() {
    var c = nz(-5, 5), p = nz(-9, 9), t = pick([0, 1, 2]);
    if (t === 0) return W("x에 대한 방정식 " + X("ax" + sc(p) + " = " + poly([[c, "x"]]) + " " + M + " b") + "의 해가 무수히 많을 때, 상수 a, b의 값을 구하세요.", "a = " + num(c) + ", b = " + num(-p),
      "해가 무수히 많으려면 양변의 x의 계수와 상수항이 각각 같아야 해요 → a = " + num(c) + ", " + num(p) + " = " + M + "b → b = " + num(-p));
    if (t === 1) { var r; do { r = ri(-9, 9); } while (r === p);
      return W("x에 대한 방정식 " + X("ax" + sc(p) + " = " + poly([[c, "x"], [r, ""]])) + "의 해가 없을 때, 상수 a의 값을 구하세요.", "a = " + num(c),
        "해가 없으려면 x의 계수는 같고 상수항은 달라야 해요 → a = " + num(c) + " (상수항 " + num(p) + " ≠ " + num(r) + ")"); }
    return W("x에 대한 방정식 " + X("a(" + px(p) + ") = " + poly([[c, "x"]]) + " + b") + "의 해가 무수히 많을 때, 상수 a, b의 값을 구하세요.", "a = " + num(c) + ", b = " + num(c * p),
      "괄호를 풀면 ax" + term(p, "a") + " = " + poly([[c, "x"]]) + " + b → x의 계수: a = " + num(c) + ", 상수항: b = " + num(p) + "a = " + num(c * p));
  }
  function l_word() {
    return pick([lw_consec, lw_age, lw_share, lw_trip, lw_water])();
  }
  function lw_consec() {
    var kind = pick([["정수", 1], ["짝수", 2], ["홀수", 2]]), k = kind[1], mid;
    do { mid = ri(5, 60); } while (kind[0] === "짝수" ? mid % 2 : kind[0] === "홀수" ? mid % 2 === 0 : false);
    var S = 3 * mid, big = pick([1, 0]), ans = big ? mid + k : mid - k;
    return W("연속하는 세 " + kind[0] + "의 합이 " + S + "일 때, 세 수 중 " + (big ? "가장 큰 수" : "가장 작은 수") + "를 구하세요.", String(ans),
      "가운데 수를 x라 하면 (x " + M + " " + k + ") + x + (x + " + k + ") = " + S + " → 3x = " + S + " → x = " + mid + " → 세 수는 " + (mid - k) + ", " + mid + ", " + (mid + k));
  }
  function lw_age() { return retry(function () {
    var B = ri(8, 14), n = ri(2, 15), k = pick([2, 3]), A = k * (B + n) - n;
    if (A < 30 || A > 55) return null;
    return W("현재 아버지의 나이는 " + A + "세, 아들의 나이는 " + B + "세입니다. 아버지의 나이가 아들의 나이의 " + k + "배가 되는 것은 몇 년 후인가요?", n + "년 후",
      "x년 후라 하면 " + A + " + x = " + k + "(" + B + " + x) → " + A + " + x = " + k * B + " + " + k + "x → x = " + n);
  }); }
  function lw_share() { return retry(function () {
    var x = ri(5, 30), p = ri(2, 6), q = p + ri(1, 3), r1 = ri(1, 9), r2 = (q - p) * x - r1;
    if (r2 < 1) return null;
    return W("학생들에게 사탕을 한 사람에게 " + p + "개씩 나누어 주면 " + r1 + "개가 남고, " + q + "개씩 나누어 주면 " + r2 + "개가 모자랍니다. 학생 수와 사탕의 개수를 구하세요.", "학생 " + x + "명, 사탕 " + (p * x + r1) + "개",
      "학생 수를 x라 하면 " + p + "x + " + r1 + " = " + q + "x " + M + " " + r2 + " → x = " + x + ", 사탕은 " + p + " × " + x + " + " + r1 + " = " + (p * x + r1) + "개");
  }); }
  function lw_trip() { return retry(function () {
    var a = pick([2, 3, 4, 5, 6]), b = pick([2, 3, 4, 5, 6]), d = ri(2, 12); if (a === b) return null;
    var t = 60 * d * (a + b) / (a * b); if (t !== Math.floor(t)) return null;
    return W("집에서 도서관까지 갈 때는 시속 " + a + " km로, 올 때는 같은 길을 시속 " + b + " km로 걸어서 모두 " + hm(t) + "이 걸렸습니다. 집에서 도서관까지의 거리를 구하세요.", d + " km",
      "거리를 x km라 하면 " + FE("x", a) + " + " + FE("x", b) + " = " + F(Q(t, 60)) + " (시간) → x = " + d);
  }); }
  function lw_water() { return retry(function () {
    var a = pick([6, 8, 10, 12, 15, 20]), b = ri(2, a - 1), m = pick([100, 200, 300, 400, 500]), x = m * (a - b) / b;
    if (x !== Math.floor(x)) return null;
    return W(a + "%의 소금물 " + m + " g에 물을 몇 g 넣으면 " + b + "%의 소금물이 되나요?", x + " g",
      "넣는 물을 x g이라 하면 소금의 양은 그대로이므로 " + FE(a, 100) + " × " + m + " = " + FE(b, 100) + " × (" + m + " + x) → x = " + x);
  }); }
  // 도전
  function l_nat() {
    var k = ri(2, 5), c = ri(1, 6), N = pick([10, 15, 20, 30]), list = [];
    for (var a = 1; a <= N; a++) if ((a + c) % k === 0) list.push(a);
    return W("x에 대한 일차방정식 " + X(poly([[k, "x"], [-c, ""]]) + " = a") + "의 해가 자연수가 되도록 하는 자연수 a 중에서 " + N + " 이하인 것은 모두 몇 개인가요?", list.length + "개",
      "x = " + FE("a + " + c, k) + "가 자연수이려면 a + " + c + jo(c, "이") + " " + k + "의 배수여야 해요 → a = " + list.join(", ") + " → " + list.length + "개");
  }
  function l_mixed() { return retry(function () {
    var dd = pick([2, 4, 5, 6, 8]), q = pick([2, 3, 4, 5, 6]), x = nz(-9, 9), a = ri(-5, 5), b = ri(-5, 5), D = Q(dd, 10);
    var c = qs(qm(D, Q(x - a)), Q(x + b, q)); if (!isInt(c)) return null;
    var L = lcm(D[1], q), k1 = L * D[0] / D[1], k2 = L / q; if (k1 === k2) return null;
    return W(SOLVE + X(dec(dd) + par(px(-a)) + " " + M + " " + FE(px(b), q) + " = " + num(c[0])), "x = " + num(x),
      dec(dd) + " = " + F(D) + "이므로 양변에 " + L + jo(L, "을") + " 곱하면 " + cp(k1, px(-a)) + " " + M + " " + cp(k2, px(b)) + " = " + num(L * c[0]) + " → " + lx(k1 - k2, L * c[0] + k1 * a + k2 * b, x));
  }); }
  function l_ratio() { return retry(function () {
    var x = nz(-8, 8), a = ri(-6, 6), b = pick([2, 3, 4, 5]), d = pick([2, 3, 4, 5, 6]), k = pick([1, 2, 3]);
    if (d - b * k === 0 || (d * (x + a)) % b) return null;
    var c = k * x - d * (x + a) / b; if (c === 0) return null;
    return W("다음 비례식을 만족하는 x의 값을 구하세요.<br>" + X(par(px(a)) + " : " + b + " = " + par(poly([[k, "x"], [-c, ""]])) + " : " + d), "x = " + num(x),
      "외항의 곱과 내항의 곱이 같으므로 " + cp(d, px(a)) + " = " + cp(b, poly([[k, "x"], [-c, ""]])) + " → " + lx(d - b * k, -b * c - d * a, x));
  }); }
  function l_work() { return retry(function () {
    var a = ri(6, 20), b = ri(6, 30), k = ri(1, a - 1); if (a === b || (k * a) % b) return null;
    var x = a - k - k * a / b; if (x < 1) return null;
    return W("어떤 일을 완성하는 데 A는 " + a + "일, B는 " + b + "일이 걸립니다. 이 일을 A와 B가 함께 " + k + "일 동안 하다가 나머지를 A 혼자서 끝냈습니다. A 혼자 일한 날은 며칠인가요?", x + "일",
      "전체 일의 양을 1이라 하면 하루에 A는 " + F(Q(1, a)) + ", B는 " + F(Q(1, b)) + "만큼 해요 → (" + F(Q(1, a)) + " + " + F(Q(1, b)) + ") × " + k + " + " + FE("x", a) + " = 1 → x = " + x);
  }); }
  function l_cost() { return retry(function () {
    var x = 100 * ri(20, 150), p = pick([10, 20, 25, 30, 40, 50]), d = 100 * ri(1, 30), c = x * p / 100 - d;
    if (c < 100) return null;
    return W("어떤 상품에 원가의 " + p + "%의 이익을 붙여 정가를 정했다가, 정가에서 " + cm(d) + "원을 할인하여 팔았더니 " + cm(c) + "원의 이익이 생겼습니다. 이 상품의 원가를 구하세요.", cm(x) + "원",
      "원가를 x원이라 하면 정가는 " + dec(100 + p, 2) + "x원 → (" + dec(100 + p, 2) + "x " + M + " " + cm(d) + ") " + M + " x = " + cm(c) + " → " + dec(p, 2) + "x = " + cm(c + d) + " → x = " + cm(x));
  }); }
  function l_train() { return retry(function () {
    var v = ri(10, 30), L = 10 * ri(10, 30), t1 = ri(10, 40), t2 = ri(10, 40); if (t1 === t2) return null;
    var a = v * t1 - L, b = v * t2 - L; if (a < 100 || b < 100) return null;
    return W("일정한 속력으로 달리는 기차가 길이가 " + a + " m인 터널을 완전히 통과하는 데 " + t1 + "초, 길이가 " + b + " m인 다리를 완전히 통과하는 데 " + t2 + "초가 걸렸습니다. 이 기차의 길이를 구하세요.", L + " m",
      "기차의 길이를 x m라 하면 속력이 같으므로 " + FE("x + " + a, t1) + " = " + FE("x + " + b, t2) + " → " + t2 + "(x + " + a + ") = " + t1 + "(x + " + b + ") → x = " + L);
  }); }
  function l_mixsalt() { return retry(function () {
    var a = pick([10, 12, 15, 20]), b = pick([2, 3, 4, 5, 6]), c = ri(b + 1, a - 1), m = pick([100, 200, 300, 400]), x = m * (a - c) / (c - b);
    if (x !== Math.floor(x) || x > 1000) return null;
    return W(a + "%의 소금물 " + m + " g에 " + b + "%의 소금물을 섞어서 " + c + "%의 소금물을 만들려고 합니다. " + b + "%의 소금물을 몇 g 섞어야 하나요?", x + " g",
      b + "%의 소금물을 x g 섞는다고 하면 소금의 양: " + FE(a, 100) + " × " + m + " + " + FE(b, 100) + " × x = " + FE(c, 100) + " × (" + m + " + x) → x = " + x);
  }); }

  /* =================== 일차부등식 =================== */
  function n_frac() { return retry(function () {
    var p = pick([2, 3, 4, 5, 6]), q = pick([2, 3, 4, 5, 6]); if (p === q) return null;
    var a = ri(-5, 5), b = ri(-5, 5), c = ri(-4, 4), sg = pick(["<", ">", "≤", "≥"]);
    var L = lcm(p, q), k1 = L / p, k2 = L / q, k = k1 - k2, R = L * c + k1 * a - k2 * b, bd = Q(R, k), res = k < 0 ? FLIP[sg] : sg;
    if (!isInt(bd) && pick([0, 1, 1])) return null;
    return W("다음 부등식을 푸세요.<br>" + X(FE(px(-a), p) + " " + M + " " + FE(px(-b), q) + " " + IH(sg) + " " + num(c)), "x " + IH(res) + " " + F(bd),
      "양변에 " + L + jo(L, "을") + " 곱하면 " + cp(k1, px(-a)) + " " + M + " " + cp(k2, px(-b)) + " " + IH(sg) + " " + num(L * c) + " → " + poly([[k, "x"]]) + " " + IH(sg) + " " + num(R) + (k < 0 ? " → 음수로 나누면 부등호의 방향이 바뀌어요" : "") + (k === 1 ? "" : " → x " + IH(res) + " " + F(bd)));
  }); }
  function n_nat() { return retry(function () {
    var s = pick(["<", "≤"]), B = Q(ri(3, 27), pick([1, 2, 3])), val = B[0] / B[1];
    if (val < 1.5 || val > 9) return null;
    var e = B[1] * pick([1, 2, -1, -2]); if (Math.abs(e) > 6) return null;
    var a = nz(-6, 6), c = a - e, b = ri(-9, 9), d = b + e * B[0] / B[1], orig = e > 0 ? s : FLIP[s];
    var cnt = s === "<" ? Math.ceil(val) - 1 : Math.floor(val), cntQ = pick([1, 0]);
    return W("다음 부등식을 만족하는 " + (cntQ ? "자연수 x의 개수" : "가장 큰 정수 x") + "를 구하세요.<br>" + X(poly([[a, "x"], [b, ""]]) + " " + IH(orig) + " " + poly([[c, "x"], [d, ""]])),
      cntQ ? cnt + "개" : num(cnt),
      poly([[e, "x"]]) + " " + IH(orig) + " " + num(d - b) + (e < 0 ? " → 음수로 나누면 방향이 바뀌어요" : "") + " → x " + IH(s) + " " + F(B) + " → " + (cntQ ? "자연수 x는 1, …, " + cnt + " → " + cnt + "개" : "가장 큰 정수는 " + cnt));
  }); }
  function n_given() {
    var a = nz(-5, -1), k = nz(-6, 6), b = ri(-9, 9), sg = pick([">", "≥", "<", "≤"]), c = a * k + b;
    return W("x에 대한 일차부등식 " + X("ax" + sc(b) + " " + IH(sg) + " " + num(c)) + "의 해가 " + X("x " + IH(FLIP[sg]) + " " + num(k)) + "일 때, 상수 a의 값을 구하세요.", "a = " + num(a),
      "ax " + IH(sg) + " " + num(c - b) + "인데 부등호의 방향이 바뀌었으므로 a " + LT + " 0 → x " + IH(FLIP[sg]) + " " + FE(num(c - b), "a") + " → " + FE(num(c - b), "a") + " = " + num(k) + " → a = " + num(a));
  }
  function n_range() {
    var p = ri(1, 5), q = ri(1, 6), i1 = pick([1, 0]), i2 = pick([1, 0]), a = nz(-4, 4), b = ri(-6, 6), v1 = -a * p + b, v2 = a * q + b;
    var lo = a > 0 ? [v1, i1] : [v2, i2], hi = a > 0 ? [v2, i2] : [v1, i1];
    var ans = num(lo[0]) + " " + (lo[1] ? "≤" : LT) + " A " + (hi[1] ? "≤" : LT) + " " + num(hi[0]);
    return W(X(M + p + " " + (i1 ? "≤" : LT) + " x " + (i2 ? "≤" : LT) + " " + q) + "일 때, " + X("A = " + poly([[a, "x"], [b, ""]])) + "의 값의 범위를 구하세요.", ans,
      "x = " + M + p + "이면 A = " + num(v1) + ", x = " + q + "이면 A = " + num(v2) + (a < 0 ? ". x의 계수가 음수라서 크기의 순서와 부등호의 방향이 바뀌어요" : "") + " → " + ans);
  }
  function n_cmp() {
    function one() {
      var k = pick([Q(nz(-5, 5)), Q(pick([1, -1, 3, -3]), pick([2, 4]))]), c = ri(-6, 6);
      return { e: function (v) { return pq([[k, v], [[c, 1], ""]]); }, r: k[0] > 0 ? LT : GT };
    }
    var A = one(), B = one();
    return W("a " + LT + " b일 때, □ 안에 알맞은 부등호를 써넣으세요.<br>(1) " + X(A.e("a") + " □ " + A.e("b")) + "<br>(2) " + X(B.e("a") + " □ " + B.e("b")), "(1) " + A.r + "  (2) " + B.r,
      "양변에 양수를 곱하면 방향이 그대로, 음수를 곱하면 방향이 바뀌어요. 같은 수를 더해도 방향은 그대로예요.");
  }
  function n_word() { return pick([nw_fruit, nw_mart, nw_hike, nw_score])(); }
  function nw_fruit() { return retry(function () {
    var a = 100 * ri(8, 20), b = 100 * ri(4, a / 100 - 2), n = ri(8, 20), x0 = ri(2, n - 2), M2 = a * x0 + b * (n - x0) + 100 * ri(0, (a - b) / 100 - 1);
    return W("한 개에 " + cm(a) + "원인 사과와 한 개에 " + cm(b) + "원인 배를 합하여 " + n + "개를 사려고 합니다. 전체 가격이 " + cm(M2) + "원 이하가 되게 하려면 사과는 최대 몇 개까지 살 수 있나요?", x0 + "개",
      "사과를 x개 사면 " + cm(a) + "x + " + cm(b) + "(" + n + " " + M + " x) ≤ " + cm(M2) + " → " + cm(a - b) + "x ≤ " + cm(M2 - b * n) + " → x ≤ " + F(Q(M2 - b * n, a - b)) + " → 최대 " + x0 + "개");
  }); }
  function nw_mart() {
    var a = 100 * ri(8, 20), b = a - 100 * ri(1, 5), c = 100 * ri(10, 40), mn = Math.floor(c / (a - b)) + 1;
    return W("동네 문구점에서 공책 한 권의 값은 " + cm(a) + "원인데, 할인 매장에서는 " + cm(b) + "원입니다. 할인 매장에 다녀오는 데 왕복 교통비가 " + cm(c) + "원 든다면, 공책을 몇 권 이상 살 때 할인 매장에서 사는 것이 유리한가요?", mn + "권 이상",
      "x권을 산다면 " + cm(b) + "x + " + cm(c) + " " + LT + " " + cm(a) + "x → " + cm(a - b) + "x " + GT + " " + cm(c) + " → x " + GT + " " + F(Q(c, a - b)) + " → " + mn + "권 이상");
  }
  function nw_hike() { return retry(function () {
    var a = pick([2, 3, 4]), b = pick([3, 4, 5, 6]), t = pick([2, 3, 4, 5]); if (b <= a) return null;
    var D = Q(t * a * b, a + b); if (10 % D[1]) return null;
    return W("등산을 하는데 올라갈 때는 시속 " + a + " km로, 내려올 때는 같은 길을 시속 " + b + " km로 걸어서 " + t + "시간 이내에 돌아오려고 합니다. 최대 몇 km 지점까지 올라갔다 올 수 있나요?", qdec(D) + " km",
      "올라간 거리를 x km라 하면 " + FE("x", a) + " + " + FE("x", b) + " ≤ " + t + " → x ≤ " + F(D) + " → 최대 " + qdec(D) + " km");
  }); }
  function nw_score() { return retry(function () {
    var s1 = ri(70, 95), s2 = ri(70, 95), s3 = ri(70, 95), T = pick([85, 88, 90]), need = 4 * T - s1 - s2 - s3;
    if (need <= 60 || need > 100) return null;
    return W("세 번의 수학 시험에서 " + s1 + "점, " + s2 + "점, " + s3 + "점을 받았습니다. 네 번의 시험 점수의 평균이 " + T + "점 이상이 되려면 네 번째 시험에서 몇 점 이상을 받아야 하나요?", need + "점 이상",
      "네 번째 점수를 x점이라 하면 " + FE(s1 + " + " + s2 + " + " + s3 + " + x", 4) + " ≥ " + T + " → x ≥ " + need);
  }); }
  // 도전
  function n_count() {
    var k = ri(1, 4), c = ri(-5, 9), n = ri(2, 4), le = pick([1, 0]), sg = le ? "≤" : "<";
    var lo = k * n - c, hi = k * (n + 1) - c, ans = le ? num(lo) + " ≤ a " + LT + " " + num(hi) : num(lo) + " " + LT + " a ≤ " + num(hi);
    var rhs = k === 1 ? "a" + sc(c) : FE("a" + sc(c), k);
    return W("x에 대한 부등식 " + X((k === 1 ? "" : k) + "x " + M + " a " + IH(sg) + " " + num(c)) + jo(c, "을") + " 만족하는 자연수 x가 " + n + "개일 때, 상수 a의 값의 범위를 구하세요.", ans,
      "x " + IH(sg) + " " + rhs + " → 자연수 해가 1, …, " + n + "이 되려면 " + n + " " + (le ? "≤" : LT) + " " + rhs + " " + (le ? LT : "≤") + " " + (n + 1) + " → " + ans);
  }
  function n_same() { return retry(function () {
    var B = nz(-6, 6), e = ri(1, 4), p = nz(-5, 5), s = p - e, r = ri(-9, 9), t = r + e * B, sg = pick(["<", "≤"]);
    var f = ri(1, 3), v = nz(-4, 4), u = v + f, w = ri(-8, 8), a = f * B - w; if (!u) return null;
    return W("다음 두 일차부등식의 해가 서로 같을 때, 상수 a의 값을 구하세요.<br>" + X(poly([[p, "x"], [r, ""]]) + " " + IH(sg) + " " + poly([[s, "x"], [t, ""]])) + "<br>" + X(poly([[u, "x"]]) + " " + M + " a " + IH(sg) + " " + poly([[v, "x"], [w, ""]])), "a = " + num(a),
      "첫째: " + poly([[e, "x"]]) + " " + IH(sg) + " " + num(e * B) + " → x " + IH(sg) + " " + num(B) + ". 둘째: " + poly([[f, "x"]]) + " " + IH(sg) + " a" + sc(w) + " → x " + IH(sg) + " " + (f === 1 ? "a" + sc(w) : FE("a" + sc(w), f)) + ". 두 해가 같으므로 " + (f === 1 ? "a" + sc(w) : FE("a" + sc(w), f)) + " = " + num(B) + " → a = " + num(a));
  }); }
  function n_param() {
    var k = nz(-6, 6), m = nz(-5, 5), less = pick([1, 0]), s0 = pick(["<", ">", "≤", "≥"]), res = less ? FLIP[s0] : s0;
    var left = "ax" + sc(m * k), right = poly([[k, "x"]]) + term(m, "a"), ak = "(a" + sc(-k) + ")";
    return W(X("a " + (less ? LT : GT) + " " + num(k)) + "일 때, x에 대한 부등식 " + X(left + " " + IH(s0) + " " + right) + "를 푸세요.", "x " + IH(res) + " " + num(m),
      "정리하면 " + ak + "x " + IH(s0) + " " + cp(m, "a" + sc(-k)) + ". a " + (less ? LT : GT) + " " + num(k) + "이므로 a" + sc(-k) + " " + (less ? LT + " 0 → 양변을 음수로 나누면 방향이 바뀌어요" : GT + " 0") + " → x " + IH(res) + " " + num(m));
  }
  function n_group() {
    var N = pick([20, 25, 30, 40, 50]), d = pick([10, 20, 25, 30]), p = 1000 * ri(2, 8), thr = N * (100 - d) / 100, mn = Math.floor(thr) + 1;
    return W("어느 박물관의 입장료는 한 사람당 " + cm(p) + "원이고, " + N + "명 이상의 단체는 입장료의 " + d + "%를 할인해 줍니다. " + N + "명 미만의 단체가 입장할 때, 몇 명 이상이면 " + N + "명의 단체 입장권을 사는 것이 유리한가요?", mn + "명 이상",
      "x명이 입장한다면 " + cm(p) + "x " + GT + " " + cm(p) + " × " + N + " × " + dec(100 - d, 2) + " → x " + GT + " " + dec(Math.round(thr * 10)) + " → " + mn + "명 이상");
  }
  function n_salt() { return retry(function () {
    var a = pick([8, 10, 12, 15, 20]), c = ri(2, a - 1), m = pick([100, 200, 300, 400, 500]), x = m * (a - c) / c;
    if (x !== Math.floor(x)) return null;
    return W(a + "%의 소금물 " + m + " g에 물을 넣어 농도가 " + c + "% 이하가 되게 하려고 합니다. 물을 최소 몇 g 넣어야 하나요?", x + " g",
      "물을 x g 넣으면 소금의 양은 그대로: " + FE(a, 100) + " × " + m + " ≤ " + FE(c, 100) + " × (" + m + " + x) → x ≥ " + x + " → 최소 " + x + " g");
  }); }
  function n_shop() { return retry(function () {
    var v = pick([3, 4, 5, 6]), t = pick([30, 40, 45, 50, 60, 70, 80, 90]), s = pick([5, 10, 15, 20]); if (s >= t - 10) return null;
    var D = Q(v * (t - s), 120); if (100 % D[1]) return null;
    return W("기차 출발 시각까지 " + t + "분의 여유가 있어서 역 근처 상점에서 물건을 사 오려고 합니다. 시속 " + v + " km로 걷고 물건을 사는 데 " + s + "분이 걸린다면, 역에서 몇 km 이내에 있는 상점까지 다녀올 수 있나요?", qdec(D) + " km 이내",
      "상점까지의 거리를 x km라 하면 (가는 시간) + (사는 시간) + (오는 시간) ≤ " + t + "분: " + FE("x", v) + " + " + FE(s, 60) + " + " + FE("x", v) + " ≤ " + FE(t, 60) + " → x ≤ " + F(D) + " = " + qdec(D));
  }); }

  /* =================== 연립방정식 =================== */
  var SYS = "다음 연립방정식을 푸세요.<br>";
  function ans2(x, y) { return "x = " + num(x) + ", y = " + num(y); }
  function s_coef() { return retry(function () {
    var a1 = nz(-9, 9), b1 = nz(-9, 9), p = pick([2, 3, 4, 6]), q = pick([2, 3, 4, 5, 6]); if (p === q) return null;
    var u = nz(-3, 3), w = nz(-3, 3), x = p * u, y = q * w, sY = pick([1, -1]), c2 = u + sY * w, c1 = a1 * x + b1 * y, L = lcm(p, q);
    if (a1 * sY * L / q - b1 * L / p === 0) return null;
    return W(SYS + X("① " + dp([[a1, "x"], [b1, "y"]]) + " = " + dec(c1)) + "<br>" + X("② " + FE("x", p) + (sY > 0 ? " + " : " " + M + " ") + FE("y", q) + " = " + num(c2)), ans2(x, y),
      "①×10: " + poly([[a1, "x"], [b1, "y"]]) + " = " + num(c1) + ", ②×" + L + ": " + poly([[L / p, "x"], [sY * L / q, "y"]]) + " = " + num(L * c2) + " → 두 식을 연립하여 풀면 " + ans2(x, y));
  }); }
  function s_given() { return retry(function () {
    var a = nz(-5, 5), b = nz(-5, 5), x0 = nz(-4, 4), y0 = nz(-4, 4); if (x0 * x0 === y0 * y0) return null;
    var c1 = a * x0 + b * y0, c2 = b * x0 + a * y0;
    return W("다음 연립방정식의 해가 x = " + num(x0) + ", y = " + num(y0) + "일 때, 상수 a, b의 값을 구하세요.<br>" + X("ax + by = " + num(c1)) + "<br>" + X("bx + ay = " + num(c2)), "a = " + num(a) + ", b = " + num(b),
      "x, y의 값을 대입하면 " + poly([[x0, "a"], [y0, "b"]]) + " = " + num(c1) + ", " + poly([[y0, "a"], [x0, "b"]]) + " = " + num(c2) + " → a, b에 대한 연립방정식을 풀면 a = " + num(a) + ", b = " + num(b));
  }); }
  function s_abc() { return retry(function () {
    var x = nz(-5, 5), y = nz(-5, 5), p1 = nz(-4, 4), q1 = nz(-4, 4), p2 = nz(-4, 4), q2 = nz(-4, 4); if (p1 * q2 - p2 * q1 === 0) return null;
    var C = ri(-9, 9), r1 = C - p1 * x - q1 * y, r2 = C - p2 * x - q2 * y;
    var E1 = poly([[p1, "x"], [q1, "y"], [r1, ""]]), E2 = poly([[p2, "x"], [q2, "y"], [r2, ""]]);
    return W("다음 방정식을 푸세요.<br>" + X(E1 + " = " + E2 + " = " + num(C)), ans2(x, y),
      "A = B = C 꼴은 A = C, B = C로 나누어요: " + poly([[p1, "x"], [q1, "y"]]) + " = " + num(C - r1) + ", " + poly([[p2, "x"], [q2, "y"]]) + " = " + num(C - r2) + " → " + ans2(x, y));
  }); }
  function s_paren() { return retry(function () {
    var x = nz(-5, 5), y = nz(-5, 5), p = nz(-4, 4), q = nz(-3, 3), r = nz(-4, 4), s = nz(-5, 5), t = nz(-4, 4), u = nz(-3, 3);
    var A1 = p, B1 = p * q + r, A2 = s - t, B2 = t * u; if (!B1 || !A2 || A1 * B2 - A2 * B1 === 0) return null;
    var c1 = A1 * x + B1 * y, c2 = A2 * x + B2 * y;
    var e1 = cp(p, poly([[1, "x"], [q, "y"]])) + term(r, "y"), e2 = poly([[s, "x"]]) + (t > 0 ? " " + M + " " : " + ") + (Math.abs(t) === 1 ? "" : Math.abs(t)) + "(" + poly([[1, "x"], [-u, "y"]]) + ")";
    return W(SYS + X("① " + e1 + " = " + num(c1)) + "<br>" + X("② " + e2 + " = " + num(c2)), ans2(x, y),
      "괄호를 풀어 정리하면 ① " + poly([[A1, "x"], [B1, "y"]]) + " = " + num(c1) + ", ② " + poly([[A2, "x"], [B2, "y"]]) + " = " + num(c2) + " → " + ans2(x, y));
  }); }
  function s_word() { return pick([sw_legs, sw_price, sw_digit, sw_rate, sw_walk])(); }
  function sw_legs() {
    var an = pick([["닭과 토끼", "닭", "토끼"], ["오리와 돼지", "오리", "돼지"]]), x = ri(3, 20), y = ri(3, 20);
    return W("어느 농장에 " + an[0] + "가 모두 " + (x + y) + "마리 있고, 다리 수의 합은 " + (2 * x + 4 * y) + "개입니다. " + an[0] + "는 각각 몇 마리인가요?", an[1] + " " + x + "마리, " + an[2] + " " + y + "마리",
      an[1] + " x마리, " + an[2] + " y마리라 하면 x + y = " + (x + y) + ", 2x + 4y = " + (2 * x + 4 * y) + " → x = " + x + ", y = " + y);
  }
  function sw_price() {
    var a = 100 * ri(3, 9), b; do { b = 100 * ri(5, 15); } while (b === a);
    var x = ri(2, 12), y = ri(2, 12);
    return W("한 자루에 " + cm(a) + "원인 연필과 한 자루에 " + cm(b) + "원인 볼펜을 합하여 " + (x + y) + "자루 사고 " + cm(a * x + b * y) + "원을 냈습니다. 연필과 볼펜을 각각 몇 자루 샀나요?", "연필 " + x + "자루, 볼펜 " + y + "자루",
      "연필 x자루, 볼펜 y자루라 하면 x + y = " + (x + y) + ", " + cm(a) + "x + " + cm(b) + "y = " + cm(a * x + b * y) + " → x = " + x + ", y = " + y);
  }
  function sw_digit() {
    var t = ri(1, 9), u; do { u = ri(1, 9); } while (u === t);
    var d = 9 * (u - t);
    return W("두 자리의 자연수가 있습니다. 각 자리의 숫자의 합은 " + (t + u) + "이고, 십의 자리 숫자와 일의 자리 숫자를 바꾼 수는 처음 수보다 " + Math.abs(d) + " " + (d > 0 ? "큽니다" : "작습니다") + ". 처음 수를 구하세요.", String(10 * t + u),
      "십의 자리 숫자를 x, 일의 자리 숫자를 y라 하면 x + y = " + (t + u) + ", (10y + x) " + M + " (10x + y) = " + num(d) + " → 9(y " + M + " x) = " + num(d) + " → x = " + t + ", y = " + u + " → " + (10 * t + u));
  }
  function sw_rate() { return retry(function () {
    var m = 20 * ri(5, 25), w = 20 * ri(5, 25), p = pick([5, 10, 15, 20]), q = pick([5, 10, 15, 20]), dm = m * p / 100, dw = w * q / 100, D = dm - dw;
    if (!D) return null;
    return W("어느 학교의 작년 학생 수는 " + (m + w) + "명이었습니다. 올해는 작년에 비해 남학생은 " + p + "% 늘고, 여학생은 " + q + "% 줄어서 전체 학생 수가 " + Math.abs(D) + "명 " + (D > 0 ? "늘었습니다" : "줄었습니다") + ". 올해의 남학생 수와 여학생 수를 구하세요.", "남학생 " + (m + dm) + "명, 여학생 " + (w - dw) + "명",
      "작년 남학생 x명, 여학생 y명이라 하면 x + y = " + (m + w) + ", " + FE(p, 100) + "x " + M + " " + FE(q, 100) + "y = " + num(D) + " → x = " + m + ", y = " + w + " → 올해 남학생 " + m + " + " + dm + " = " + (m + dm) + "명, 여학생 " + w + " " + M + " " + dw + " = " + (w - dw) + "명");
  }); }
  function sw_walk() { return retry(function () {
    var a = pick([3, 4, 5]), b = pick([6, 8, 9, 10, 12]), x = ri(1, 8), y = ri(1, 10), t = 60 * x / a + 60 * y / b;
    if (t !== Math.floor(t)) return null;
    return W("집에서 " + (x + y) + " km 떨어진 공원까지 가는데, 처음에는 시속 " + a + " km로 걷다가 도중에 시속 " + b + " km로 뛰어서 모두 " + hm(t) + "이 걸렸습니다. 걸어간 거리와 뛰어간 거리를 각각 구하세요.", "걸어간 거리 " + x + " km, 뛰어간 거리 " + y + " km",
      "걸어간 거리 x km, 뛰어간 거리 y km라 하면 x + y = " + (x + y) + ", " + FE("x", a) + " + " + FE("y", b) + " = " + F(Q(t, 60)) + " → x = " + x + ", y = " + y);
  }); }
  // 도전
  function s_swap() { return retry(function () {
    var a = nz(-5, 5), b = nz(-5, 5), x1 = nz(-4, 4), y1 = nz(-4, 4);
    if (a * a === b * b || x1 * x1 === y1 * y1) return null;
    var c1 = b * x1 + a * y1, c2 = a * x1 + b * y1, det = a * a - b * b, x = (c1 * a - b * c2) / det, y = (a * c2 - b * c1) / det;
    if (x !== Math.floor(x) || y !== Math.floor(y) || Math.abs(x) > 12 || Math.abs(y) > 12) return null;
    return W("연립방정식 " + X("ax + by = " + num(c1) + ", bx + ay = " + num(c2)) + "에서 a와 b를 서로 바꾸어 놓고 풀었더니 해가 x = " + num(x1) + ", y = " + num(y1) + "이었습니다. 처음 연립방정식의 해를 구하세요.", ans2(x, y),
      "바꾼 연립방정식 bx + ay = " + num(c1) + ", ax + by = " + num(c2) + "에 대입하면 " + poly([[y1, "a"], [x1, "b"]]) + " = " + num(c1) + ", " + poly([[x1, "a"], [y1, "b"]]) + " = " + num(c2) + " → a = " + num(a) + ", b = " + num(b) +
      ". 처음 연립방정식 " + poly([[a, "x"], [b, "y"]]) + " = " + num(c1) + ", " + poly([[b, "x"], [a, "y"]]) + " = " + num(c2) + " → " + ans2(x, y));
  }); }
  function s_inf() {
    var p = nz(-5, 5), q = nz(-5, 5), k = pick([2, 3, -2, -3]), r = nz(-6, 6);
    var e1 = "ax" + term(k * q, "y");
    if (pick([0, 1])) return W("연립방정식 " + X(e1 + " = " + num(k * r) + ", " + poly([[p, "x"], [q, "y"]]) + " = b") + "의 해가 무수히 많을 때, 상수 a, b의 값을 구하세요.", "a = " + num(k * p) + ", b = " + num(r),
      "해가 무수히 많으려면 두 식이 같아야 해요. 둘째 식 × " + pi(k) + ": " + poly([[k * p, "x"], [k * q, "y"]]) + " = " + num(k) + "b → 첫째 식과 비교하면 a = " + num(k * p) + ", " + num(k) + "b = " + num(k * r) + " → b = " + num(r));
    var c1; do { c1 = nz(-12, 12); } while (c1 === k * r);
    return W("연립방정식 " + X(e1 + " = " + num(c1) + ", " + poly([[p, "x"], [q, "y"], [-r, ""]]) + " = 0") + "의 해가 없을 때, 상수 a의 값을 구하세요.", "a = " + num(k * p),
      "둘째 식은 " + poly([[p, "x"], [q, "y"]]) + " = " + num(r) + ". 해가 없으려면 x, y의 계수의 비는 같고 상수항의 비는 달라야 해요: " + FE("a", num(p)) + " = " + FE(num(k * q), num(q)) + " ≠ " + FE(num(c1), num(r)) + " → a = " + num(k * p));
  }
  function s_samesol() { return retry(function () {
    var x = nz(-5, 5), y = nz(-5, 5), p1 = nz(-4, 4), q1 = nz(-4, 4), p3 = nz(-4, 4), q3 = nz(-4, 4); if (p1 * q3 - p3 * q1 === 0) return null;
    var a = nz(-4, 4), b = nz(-4, 4), e1 = poly([[p1, "x"], [q1, "y"]]) + " = " + num(p1 * x + q1 * y), e3 = poly([[p3, "x"], [q3, "y"]]) + " = " + num(p3 * x + q3 * y);
    var c2 = a * x - b * y, c4 = b * x + a * y;
    return W("다음 두 연립방정식의 해가 서로 같을 때, 상수 a, b의 값을 구하세요.<br>" + X("[가] " + e1 + ",  ax " + M + " by = " + num(c2)) + "<br>" + X("[나] " + e3 + ",  bx + ay = " + num(c4)), "a = " + num(a) + ", b = " + num(b),
      "a, b가 없는 두 식 " + e1 + ", " + e3 + "를 연립하면 " + ans2(x, y) + ". 나머지 두 식에 대입하면 " + poly([[x, "a"], [-y, "b"]]) + " = " + num(c2) + ", " + poly([[y, "a"], [x, "b"]]) + " = " + num(c4) + " → a = " + num(a) + ", b = " + num(b));
  }); }
  function s_conc() { return retry(function () {
    var a = pick([3, 4, 5, 6, 8]), b = pick([10, 12, 15, 20]), x = 50 * ri(1, 8), y = 50 * ri(1, 8), m = x + y, salt = a * x + b * y;
    if (salt % m) return null;
    var c = salt / m;
    return W(a + "%의 소금물과 " + b + "%의 소금물을 섞어서 " + c + "%의 소금물 " + m + " g을 만들었습니다. 두 소금물을 각각 몇 g씩 섞었나요?", a + "% 소금물 " + x + " g, " + b + "% 소금물 " + y + " g",
      a + "% 소금물 x g, " + b + "% 소금물 y g이라 하면 x + y = " + m + ", " + FE(a, 100) + "x + " + FE(b, 100) + "y = " + FE(c, 100) + " × " + m + " → x = " + x + ", y = " + y);
  }); }
  function s_lake() { return retry(function () {
    var x = 10 * ri(5, 15), y = 10 * ri(3, 12); if (x <= y) return null;
    var t1 = ri(5, 20), L = (x + y) * t1, t2 = L / (x - y); if (t2 !== Math.floor(t2) || t2 > 120) return null;
    return W("둘레의 길이가 " + cm(L) + " m인 호숫가를 A, B 두 사람이 같은 지점에서 동시에 출발하여 걷습니다. 서로 반대 방향으로 걸으면 " + t1 + "분 후에 처음 만나고, 같은 방향으로 걸으면 " + t2 + "분 후에 처음 만납니다. A가 B보다 빠를 때, 두 사람의 속력은 각각 분속 몇 m인가요?", "A 분속 " + x + " m, B 분속 " + y + " m",
      "A 분속 x m, B 분속 y m라 하면 반대 방향: " + t1 + "(x + y) = " + cm(L) + ", 같은 방향: " + t2 + "(x " + M + " y) = " + cm(L) + " → x + y = " + (x + y) + ", x " + M + " y = " + (x - y) + " → x = " + x + ", y = " + y);
  }); }
  function s_tank() { return retry(function () {
    var TA = ri(4, 15), TB = ri(4, 20), pairs = [];
    for (var a = 1; a < TA; a++) { var b = TB * (TA - a) / TA; if (b === Math.floor(b) && b > 0) pairs.push([a, b]); }
    if (pairs.length < 2) return null;
    pairs = shuffle(pairs);
    var A = pairs[0], B = pairs[1];
    return W("물탱크에 A 호스로 " + A[0] + "시간, B 호스로 " + A[1] + "시간 동안 물을 넣으면 가득 차고, A 호스로 " + B[0] + "시간, B 호스로 " + B[1] + "시간 동안 물을 넣어도 가득 찹니다. A 호스만으로 물탱크를 가득 채우려면 몇 시간이 걸리나요?", TA + "시간",
      "1시간에 A는 x, B는 y만큼 채운다고 하면 " + poly([[A[0], "x"], [A[1], "y"]]) + " = 1, " + poly([[B[0], "x"], [B[1], "y"]]) + " = 1 → x = " + F(Q(1, TA)) + ", y = " + F(Q(1, TB)) + " → A만으로 " + TA + "시간");
  }); }

  /* =================== 일차함수 =================== */
  function pt(x, y) { return "(" + num(x) + ", " + num(y) + ")"; }
  function p_pt() {
    var x1 = ri(-5, 4), x2; do { x2 = ri(-5, 5); } while (x2 === x1);
    var s = nz(-4, 4), y2 = ri(-8, 8), a = y2 - s * (x2 - x1);
    return W("두 점 (" + num(x1) + ", a), " + pt(x2, y2) + jo(y2, "을") + " 지나는 직선의 기울기가 " + num(s) + "일 때, a의 값을 구하세요.", "a = " + num(a),
      "(기울기) = " + FE(num(y2) + " " + M + " a", num(x2) + " " + M + " " + pi(x1)) + " = " + num(s) + " → " + num(y2) + " " + M + " a = " + num(s * (x2 - x1)) + " → a = " + num(a));
  }
  function p_col() {
    var s = nz(-3, 3), x1 = ri(-4, 0), x2 = x1 + ri(1, 3), x3 = x2 + ri(1, 4), y1 = ri(-6, 6), y2 = y1 + s * (x2 - x1), k = y1 + s * (x3 - x1);
    return W("세 점 " + pt(x1, y1) + ", " + pt(x2, y2) + ", (" + num(x3) + ", k)가 한 직선 위에 있을 때, k의 값을 구하세요.", "k = " + num(k),
      "앞의 두 점을 지나는 직선의 기울기: " + FE(num(y2) + " " + M + " " + pi(y1), num(x2) + " " + M + " " + pi(x1)) + " = " + num(s) + ". 같은 기울기여야 하므로 " + FE("k " + M + " " + pi(y2), num(x3) + " " + M + " " + pi(x2)) + " = " + num(s) + " → k = " + num(k));
  }
  function p_area() {
    var a = pick([Q(1), Q(2), Q(-1), Q(-3), Q(1, 2), Q(-1, 2), Q(3, 2), Q(-2, 3)]), t = nz(-4, 4), b = a[0] * t, xi = -t * a[1], area = Q(Math.abs(b * xi), 2);
    return W("일차함수 " + X("y = " + pq([[a, "x"], [[b, 1], ""]])) + "의 그래프와 x축, y축으로 둘러싸인 삼각형의 넓이를 구하세요.", F(area),
      "x절편: y = 0일 때 x = " + num(xi) + ", y절편: " + num(b) + " → 넓이 = " + F(Q(1, 2)) + " × " + Math.abs(xi) + " × " + Math.abs(b) + " = " + F(area));
  }
  function p_shift() {
    var a = nz(-4, 4), b = nz(-6, 6);
    if (pick([0, 1])) {
      var p = nz(-4, 4), q = a * p + b;
      return W("일차함수 " + X("y = " + poly([[a, "x"]])) + "의 그래프를 y축의 방향으로 b만큼 평행이동한 그래프가 점 " + pt(p, q) + jo(q, "을") + " 지날 때, b의 값을 구하세요.", "b = " + num(b),
        "평행이동한 그래프의 식은 y = " + poly([[a, "x"]]) + " + b. 점을 대입하면 " + num(q) + " = " + num(a * p) + " + b → b = " + num(b));
    }
    var k = nz(-6, 6);
    return W("일차함수 " + X("y = " + poly([[a, "x"], [b, ""]])) + "의 그래프를 y축의 방향으로 " + num(k) + "만큼 평행이동한 그래프의 x절편을 구하세요.", F(Q(-(b + k), a)),
      "평행이동한 식: y = " + poly([[a, "x"], [b + k, ""]]) + ". y = 0을 대입하면 x = " + F(Q(-(b + k), a)));
  }
  function p_line() {
    if (pick([0, 1])) {
      var a = nz(-4, 4), c = ri(-5, 5), p = nz(-4, 4), q; do { q = ri(-8, 8); } while (q - a * p === c);
      return W("일차함수 " + X("y = " + poly([[a, "x"], [c, ""]])) + "의 그래프와 평행하고 점 " + pt(p, q) + jo(q, "을") + " 지나는 직선을 그래프로 하는 일차함수의 식을 구하세요.", "y = " + poly([[a, "x"], [q - a * p, ""]]),
        "평행하면 기울기가 같아요 → y = " + poly([[a, "x"]]) + " + b에 " + pt(p, q) + jo(q, "을") + " 대입하면 b = " + num(q - a * p));
    }
    var m = nz(-6, 6), n = nz(-6, 6), s = Q(-n, m);
    return W("x절편이 " + num(m) + ", y절편이 " + num(n) + "인 직선을 그래프로 하는 일차함수의 식을 구하세요.", "y = " + pq([[s, "x"], [[n, 1], ""]]),
      "두 점 (" + num(m) + ", 0), (0, " + num(n) + ")" + jo(n, "을") + " 지나므로 기울기는 " + FE(num(n) + " " + M + " 0", "0 " + M + " " + pi(m)) + " = " + F(s) + " → y = " + pq([[s, "x"], [[n, 1], ""]]));
  }
  function p_word() { return pick([pw_candle, pw_temp, pw_tank, pw_spring])(); }
  function pw_candle() {
    var L = ri(15, 30), k = pick([2, 3, 4, 5]), h = ri(2, L - 2), y = "y = " + pq([[[-1, k], "x"], [[L, 1], ""]]);
    return W("길이가 " + L + " cm인 양초에 불을 붙이면 " + k + "분마다 1 cm씩 짧아집니다. 불을 붙인 지 x분 후 양초의 길이를 y cm라 할 때, y를 x의 식으로 나타내고, 양초의 길이가 " + h + " cm가 되는 것은 불을 붙인 지 몇 분 후인지 구하세요.", y + ", " + (L - h) * k + "분 후",
      "1분에 " + F(Q(1, k)) + " cm씩 짧아지므로 " + y + ". y = " + h + jo(h, "을") + " 대입하면 x = " + (L - h) * k);
  }
  function pw_temp() {
    var T = ri(15, 30), h2 = ri(1, 6), t = T - 3 * h2, hs = dec(h2 * 5);
    return W("지면의 기온이 " + T + "°C이고, 지면으로부터 1 km 높아질 때마다 기온이 6°C씩 내려갑니다. 지면으로부터 x km 높이의 기온을 y°C라 할 때, y를 x의 식으로 나타내고, 기온이 " + num(t) + "°C인 곳의 높이를 구하세요.", "y = " + M + "6x + " + T + ", " + hs + " km",
      "y = " + M + "6x + " + T + ". y = " + num(t) + jo(t, "을") + " 대입하면 6x = " + 3 * h2 + " → x = " + hs);
  }
  function pw_tank() {
    var b = pick([2, 3, 4, 5]), T0 = ri(8, 40), a = b * T0;
    return W("물이 " + a + " L 들어 있는 물통에서 1분에 " + b + " L씩 물이 빠져나갑니다. x분 후 물통에 남아 있는 물의 양을 y L라 할 때, y를 x의 식으로 나타내고, 물통이 비는 것은 몇 분 후인지 구하세요.", "y = " + poly([[-b, "x"], [a, ""]]) + ", " + T0 + "분 후",
      "y = " + a + " " + M + " " + b + "x. 물통이 비면 y = 0 → x = " + T0);
  }
  function pw_spring() {
    var L = ri(10, 25), r = pick([2, 3, 4, 5]), w = 5 * ri(2, 10), val = dec(L * 10 + r * w);
    return W("길이가 " + L + " cm인 용수철에 무게가 1 g인 물건을 매달 때마다 용수철의 길이가 " + dec(r) + " cm씩 늘어납니다. 무게가 x g인 물건을 매달았을 때 용수철의 길이를 y cm라 할 때, y를 x의 식으로 나타내고, " + w + " g인 물건을 매달았을 때의 길이를 구하세요.", "y = " + dec(r) + "x + " + L + ", " + val + " cm",
      "y = " + dec(r) + "x + " + L + ". x = " + w + jo(w, "을") + " 대입하면 y = " + val);
  }
  function p_fx() {
    var a = nz(-4, 4), b = ri(-6, 6), x1 = ri(-3, 4), x2, x3;
    do { x2 = ri(-3, 4); } while (x2 === x1);
    do { x3 = ri(-5, 5); } while (x3 === x1 || x3 === x2);
    var y1 = a * x1 + b, y2 = a * x2 + b;
    return W("일차함수 f(x) = ax + b에서 f(" + num(x1) + ") = " + num(y1) + ", f(" + num(x2) + ") = " + num(y2) + "일 때, f(" + num(x3) + ")의 값을 구하세요.", num(a * x3 + b),
      "기울기 a = " + FE(num(y2) + " " + M + " " + pi(y1), num(x2) + " " + M + " " + pi(x1)) + " = " + num(a) + ", f(" + num(x1) + ") = " + num(y1) + "에서 b = " + num(b) + " → f(x) = " + poly([[a, "x"], [b, ""]]) + " → f(" + num(x3) + ") = " + num(a * x3 + b));
  }
  // 도전
  function p_quad() {
    var sa = pick([1, -1]), sb = pick([1, -1]);
    var items = [{ t: "a", s: sa }, { t: M + "a", s: -sa }, { t: "b", s: sb }, { t: M + "b", s: -sb }, { t: "ab", s: sa * sb }, { t: M + "ab", s: -sa * sb }];
    var sl = pick(items), ic; do { ic = pick(items); } while (ic.t.replace(M, "") === sl.t.replace(M, ""));
    var ex = sl.s > 0 ? (ic.s > 0 ? 4 : 2) : (ic.s > 0 ? 3 : 1), pass = [1, 2, 3, 4].filter(function (k) { return k !== ex; });
    var icS = ic.t.charAt(0) === M ? " " + M + " " + ic.t.slice(1) : " + " + ic.t;
    return W("a " + (sa > 0 ? GT : LT) + " 0, b " + (sb > 0 ? GT : LT) + " 0일 때, 일차함수 " + X("y = " + sl.t + "x" + icS) + "의 그래프가 지나지 않는 사분면을 구하세요.", "제" + ex + "사분면",
      "기울기 " + sl.t + (sl.s > 0 ? " " + GT : " " + LT) + " 0, y절편 " + ic.t + (ic.s > 0 ? " " + GT : " " + LT) + " 0 → 그래프는 제" + pass.join(", ") + "사분면을 지나요 → 제" + ex + "사분면을 지나지 않아요");
  }
  function p_tri() { return retry(function () {
    var a1 = nz(-4, 4), a2 = nz(-4, 4); if (a1 === a2) return null;
    var xi = nz(-4, 4), b1 = ri(-6, 6), yi = a1 * xi + b1, b2 = yi - a2 * xi, L1 = poly([[a1, "x"], [b1, ""]]), L2 = poly([[a2, "x"], [b2, ""]]);
    var head = "두 일차함수 " + X("y = " + L1) + ", " + X("y = " + L2) + "의 그래프와 ";
    var cross = "두 그래프의 교점: " + L1 + " = " + L2 + " → x = " + num(xi) + ", y = " + num(yi);
    if (pick([0, 1])) {
      var area = Q(Math.abs(b1 - b2) * Math.abs(xi), 2);
      return W(head + "y축으로 둘러싸인 삼각형의 넓이를 구하세요.", F(area), cross + ". y절편은 " + num(b1) + ", " + num(b2) + " → 밑변 " + Math.abs(b1 - b2) + ", 높이 " + Math.abs(xi) + " → 넓이 " + F(area));
    }
    if (!yi) return null;
    var x1 = Q(-b1, a1), x2 = Q(-b2, a2), base = qs(x1, x2); base = [Math.abs(base[0]), base[1]];
    var area2 = qm(base, Q(Math.abs(yi), 2));
    return W(head + "x축으로 둘러싸인 삼각형의 넓이를 구하세요.", F(area2), cross + ". x절편은 " + F(x1) + ", " + F(x2) + " → 밑변 " + F(base) + ", 높이 " + Math.abs(yi) + " → 넓이 " + F(area2));
  }); }
  function p_seg() { return retry(function () {
    var c = ri(-3, 3), x1 = ri(1, 5), x2 = ri(1, 5), y1 = ri(-4, 6), y2 = ri(-4, 6), s1 = Q(y1 - c, x1), s2 = Q(y2 - c, x2);
    if (s1[0] * s2[1] === s2[0] * s1[1]) return null;
    var lo = s1[0] / s1[1] < s2[0] / s2[1] ? s1 : s2, hi = lo === s1 ? s2 : s1;
    return W("일차함수 " + X("y = ax" + sc(c)) + "의 그래프가 두 점 A" + pt(x1, y1) + ", B" + pt(x2, y2) + jo(y2, "을") + " 이은 선분 AB와 만나도록 하는 상수 a의 값의 범위를 구하세요.", F(lo) + " ≤ a ≤ " + F(hi),
      "그래프는 항상 점 (0, " + num(c) + ")" + jo(c, "을") + " 지나요. 점 A를 지날 때 a = " + F(s1) + ", 점 B를 지날 때 a = " + F(s2) + " → 그 사이에서 기울기가 움직여요 → " + F(lo) + " ≤ a ≤ " + F(hi));
  }); }
  function p_par() {
    var m = nz(-4, 4), n = ri(-6, 6), k1; do { k1 = ri(-6, 6); } while (k1 === n);
    var p = nz(-4, 4), b = m * p + k1;
    return W("일차함수 " + X("y = ax" + sc(k1)) + "의 그래프가 일차함수 " + X("y = " + poly([[m, "x"], [n, ""]])) + "의 그래프와 평행하고 점 (" + num(p) + ", b)를 지날 때, 상수 a, b의 값을 구하세요.", "a = " + num(m) + ", b = " + num(b),
      "평행하므로 기울기가 같아요 → a = " + num(m) + " → y = " + poly([[m, "x"], [k1, ""]]) + "에 x = " + num(p) + jo(p, "을") + " 대입하면 b = " + num(b));
  }
  function p_move() { return retry(function () {
    var a = ri(6, 12), b = ri(4, 10), v = pick([1, 2]), k = Q(b * v, 2), x0 = ri(1, Math.floor(a / v)), S = qm(k, Q(x0));
    return W("AB = " + b + " cm, BC = " + a + " cm인 직사각형 ABCD에서 점 P가 점 B를 출발하여 변 BC를 따라 점 C까지 매초 " + v + " cm의 속력으로 움직입니다. x초 후 삼각형 ABP의 넓이를 y cm²라 할 때, y를 x의 식으로 나타내고, 넓이가 " + F(S) + " cm²가 되는 것은 몇 초 후인지 구하세요.", "y = " + pq([[k, "x"]]) + ", " + x0 + "초 후",
      "x초 후 BP = " + poly([[v, "x"]]) + " cm → y = " + F(Q(1, 2)) + " × " + b + " × " + poly([[v, "x"]]) + " = " + pq([[k, "x"]]) + ". y = " + F(S) + "을 대입하면 x = " + x0);
  }); }
  function p_fpt() {
    var s = nz(-3, 3), m = nz(-5, 5), p; do { p = ri(-5, 5); } while (p === m);
    var q = s * (p - m);
    return W("x절편이 " + num(m) + "이고 점 " + pt(p, q) + jo(q, "을") + " 지나는 직선의 y절편을 구하세요.", num(-s * m),
      "두 점 (" + num(m) + ", 0), " + pt(p, q) + "를 지나므로 기울기 " + FE(num(q) + " " + M + " 0", num(p) + " " + M + " " + pi(m)) + " = " + num(s) + " → y = " + poly([[s, "x"]]) + " + b에 (" + num(m) + ", 0)을 대입하면 b = " + num(-s * m));
  }

  /* =================== 인수분해 =================== */
  var FACT = "다음 식을 인수분해하세요.<br>";
  function f_common() {
    var t = pick([0, 1, 2]);
    if (t === 0) { var k = ri(2, 5), n = ri(1, 6);
      return W(FACT + X(poly([[k, "x²"], [-k * n * n, ""]])), k + "(x + " + n + ")(x " + M + " " + n + ")", "공통인수 " + k + jo(k, "으로") + " 묶으면 " + k + "(x² " + M + " " + n * n + ") → " + k + "(x + " + n + ")(x " + M + " " + n + ")"); }
    if (t === 1) { var k2 = ri(1, 4), r = nz(-5, 5), K = k2 === 1 ? "" : String(k2);
      return W(FACT + X(poly([[k2, "x²y"], [2 * k2 * r, "xy"], [k2 * r * r, "y"]])), K + "y(" + px(r) + ")²", "공통인수 " + K + "y로 묶으면 " + K + "y(" + poly([[1, "x²"], [2 * r, "x"], [r * r, ""]]) + ") → " + K + "y(" + px(r) + ")²"); }
    var k3 = ri(2, 4), p = nz(-6, 6), q = nz(-6, 6);
    return W(FACT + X(poly([[k3, "x²"], [k3 * (p + q), "x"], [k3 * p * q, ""]])), k3 + fac(p, q), "공통인수 " + k3 + jo(k3, "으로") + " 묶으면 " + k3 + "(" + poly([[1, "x²"], [p + q, "x"], [p * q, ""]]) + ") → " + k3 + fac(p, q));
  }
  function f_two() {
    if (pick([0, 1])) {
      var p = nz(-6, 6), q = nz(-6, 6), f1 = poly([[1, "x"], [p, "y"]]), f2 = poly([[1, "x"], [q, "y"]]);
      return W(FACT + X(poly([[1, "x²"], [p + q, "xy"], [p * q, "y²"]])), p === q ? "(" + f1 + ")²" : "(" + f1 + ")(" + f2 + ")",
        "곱해서 " + num(p * q) + ", 더해서 " + num(p + q) + "인 두 수 " + num(p) + ", " + num(q) + jo(q, "을") + " 이용해요");
    }
    var a, b; do { a = ri(1, 5); b = ri(1, 5); } while (gcd(a, b) !== 1 || a * b === 1);
    return W(FACT + X(poly([[a * a, "x²"], [-b * b, "y²"]])), "(" + poly([[a, "x"], [b, "y"]]) + ")(" + poly([[a, "x"], [-b, "y"]]) + ")",
      "(" + poly([[a, "x"]]) + ")² " + M + " (" + poly([[b, "y"]]) + ")² 꼴 → A² " + M + " B² = (A + B)(A " + M + " B)");
  }
  function lin(p, r) { return poly([[p, "x"], [r, ""]]); }
  function f_gen() { return retry(function () {
    var p = ri(1, 4), q = ri(1, 4), r = nz(-7, 7), s = nz(-7, 7);
    if (p * q < 2 || gcd(p, Math.abs(r)) !== 1 || gcd(q, Math.abs(s)) !== 1) return null;
    var B = p * s + q * r; if (!B) return null;
    var A1 = lin(p, r), A2 = lin(q, s);
    return W(FACT + X(poly([[p * q, "x²"], [B, "x"], [r * s, ""]])), A1 === A2 ? "(" + A1 + ")²" : "(" + A1 + ")(" + A2 + ")",
      "x²의 계수 " + p * q + " = " + p + " × " + q + ", 상수항 " + num(r * s) + " = " + num(r) + " × " + pi(s) + "로 놓으면 x의 계수가 " + p + " × " + pi(s) + " + " + q + " × " + pi(r) + " = " + num(B) + "이 돼요");
  }); }
  function f_sq() {
    var t = pick([0, 1, 2]), Q0 = "다음 식이 완전제곱식이 되도록 □ 안에 알맞은 수를 구하세요.<br>";
    if (t === 0) { var k = nz(-9, 9);
      return W(Q0 + X(poly([[1, "x²"], [2 * k, "x"]]) + " + □"), String(k * k), "x² + 2ax + a² 꼴: a = " + num(k) + " → □ = (" + num(k) + ")² = " + k * k + " → (" + px(k) + ")²"); }
    if (t === 1) { var c = ri(1, 9);
      return W(Q0 + X("x² + □x + " + c * c) + " (단, □ " + GT + " 0)", String(2 * c), c * c + " = " + c + "² 이므로 □ = 2 × " + c + " = " + 2 * c + " → (x + " + c + ")²"); }
    var a, k2; do { a = ri(2, 5); k2 = ri(1, 7); } while (gcd(a, k2) !== 1);
    return W(Q0 + X(poly([[a * a, "x²"], [-2 * a * k2, "x"]]) + " + □"), String(k2 * k2),
      "(" + a + "x)² " + M + " 2 × " + a + "x × " + k2 + " + " + k2 + "² 꼴 → □ = " + k2 * k2 + " → (" + lin(a, -k2) + ")²");
  }
  function f_given() {
    if (pick([0, 1])) {
      var p = nz(-6, 6), q = nz(-6, 6), C = p * q;
      return W("다항식 " + X("x² + ax" + sc(C)) + jo(C, "이") + " " + X(px(p)) + jo(p, "을") + " 인수로 가질 때, 상수 a의 값을 구하세요.", "a = " + num(p + q),
        "상수항 " + num(C) + " = " + num(p) + " × " + pi(q) + "이므로 다른 인수는 " + px(q) + " → " + fac(p, q) + " = " + poly([[1, "x²"], [p + q, "x"], [C, ""]]) + " → a = " + num(p + q));
    }
    var k = ri(2, 3), p2 = nz(-5, 5), q2; do { q2 = nz(-6, 6); } while (gcd(k, Math.abs(q2)) !== 1);
    var C2 = p2 * q2, a = q2 + k * p2;
    return W("다항식 " + X(k + "x² + ax" + sc(C2)) + jo(C2, "이") + " " + X(px(p2)) + jo(p2, "을") + " 인수로 가질 때, 상수 a의 값을 구하세요.", "a = " + num(a),
      "(" + px(p2) + ")(" + k + "x + □) 꼴에서 상수항: " + num(p2) + " × □ = " + num(C2) + " → □ = " + num(q2) + " → x의 계수 a = " + num(q2) + " + " + k + " × " + pi(p2) + " = " + num(a));
  }
  function f_num() {
    var t = pick([0, 1, 2, 3]), Q0 = "인수분해 공식을 이용하여 다음을 계산하세요.<br>";
    if (t === 0) { var A = ri(51, 89), B = 100 - A;
      return W(Q0 + X(A + "² " + M + " " + B + "²"), String(100 * (A - B)), "(" + A + " + " + B + ")(" + A + " " + M + " " + B + ") = 100 × " + (A - B) + " = " + 100 * (A - B)); }
    if (t === 1) { var k = ri(1, 9);
      return W(Q0 + X((100 - k) + " × " + (100 + k)), String(10000 - k * k), "(100 " + M + " " + k + ")(100 + " + k + ") = 100² " + M + " " + k + "² = 10000 " + M + " " + k * k + " = " + (10000 - k * k)); }
    if (t === 2) { var a = ri(6, 9), A2 = a + 0.5, B2 = 10 - A2;
      return W(Q0 + X(A2 + "² " + M + " " + B2 + "²"), String(10 * (A2 - B2)), "(" + A2 + " + " + B2 + ")(" + A2 + " " + M + " " + B2 + ") = 10 × " + (A2 - B2) + " = " + 10 * (A2 - B2)); }
    var k2 = nz(-4, 4), N = 100 + k2;
    return W(Q0 + X(N + "²"), String(N * N), "(100 " + (k2 < 0 ? M + " " + -k2 : "+ " + k2) + ")² = 10000 " + (k2 < 0 ? M : "+") + " " + 200 * Math.abs(k2) + " + " + k2 * k2 + " = " + N * N);
  }
  // 도전
  function f_sub() { return retry(function () {
    var a = nz(-4, 4), r = nz(-6, 6), s = nz(-6, 6); if (r === s) return null;
    var A = "(" + px(a) + ")";
    var e = A + "²" + term(r + s, A) + sc(r * s);
    return W(FACT + X(e), fac(a + r, a + s),
      "A = " + px(a) + "로 놓으면 " + poly([[1, "A²"], [r + s, "A"], [r * s, ""]]) + " = (" + poly([[1, "A"], [r, ""]]) + ")(" + poly([[1, "A"], [s, ""]]) + ") → A에 다시 넣으면 " + fac(a + r, a + s));
  }); }
  function f_four() {
    var t = pick([0, 1, 2, 3]);
    if (t === 0) { var k = ri(1, 5);
      return W(FACT + X(poly([[1, "x²"], [-1, "y²"], [2 * k, "y"], [-k * k, ""]])), "(x + y " + M + " " + k + ")(x " + M + " y + " + k + ")",
        "x² " + M + " (y² " + M + " " + 2 * k + "y + " + k * k + ") = x² " + M + " (y " + M + " " + k + ")² → (x + y " + M + " " + k + ")(x " + M + " y + " + k + ")"); }
    if (t === 1) { var p = nz(-6, 6), q = nz(-6, 6), Y = poly([[1, "y"], [p, ""]]);
      return W(FACT + X(poly([[1, "xy"], [p, "x"], [q, "y"], [p * q, ""]])), "(" + px(q) + ")(" + Y + ")",
        "x(" + Y + ")" + term(q, "(" + Y + ")") + " = (" + Y + ")(" + px(q) + ")"); }
    if (t === 2) { var k2 = ri(1, 6);
      return W(FACT + X(poly([[1, "x²"], [-2 * k2, "x"], [k2 * k2, ""], [-1, "y²"]])), "(x + y " + M + " " + k2 + ")(x " + M + " y " + M + " " + k2 + ")",
        "(x " + M + " " + k2 + ")² " + M + " y² → (x " + M + " " + k2 + " + y)(x " + M + " " + k2 + " " + M + " y)"); }
    var k3 = nz(-6, 6);
    return W(FACT + X(poly([[1, "x²"], [1, "xy"], [-k3, "x"], [-k3, "y"]])), "(x + y)(" + px(-k3) + ")",
      "x(x + y)" + term(-k3, "(x + y)") + " = (x + y)(" + px(-k3) + ")");
  }
  function f_val() {
    var t = pick([0, 1, 2]);
    if (t === 0) { var s = nz(-9, 9), d = nz(-9, 9);
      return W("x + y = " + num(s) + ", x " + M + " y = " + num(d) + "일 때, " + X("x² " + M + " y²") + "의 값을 구하세요.", num(s * d), "x² " + M + " y² = (x + y)(x " + M + " y) = " + num(s) + " × " + pi(d) + " = " + num(s * d)); }
    if (t === 1) { var s2 = nz(-8, 8), p = nz(-12, 12);
      return W("a + b = " + num(s2) + ", ab = " + num(p) + "일 때, " + X("a²b + ab²") + "의 값을 구하세요.", num(s2 * p), "a²b + ab² = ab(a + b) = " + num(p) + " × " + pi(s2) + " = " + num(s2 * p)); }
    var N = pick([100, 50, 20]), m = nz(-5, 5), x0 = N - m;
    return W("x = " + x0 + "일 때, " + X(poly([[1, "x²"], [2 * m, "x"], [m * m, ""]])) + "의 값을 구하세요.", String(N * N), "(" + px(m) + ")²에 x = " + x0 + jo(x0, "을") + " 넣으면 " + N + "² = " + N * N);
  }
  function f_wrong() { return retry(function () {
    var p = nz(-7, 7), q = nz(-7, 7), d = nz(-4, 4), r = p + d, s = q - d, C = p * q;
    if (!r || !s || r * s === C) return null;
    var opts = [];
    for (var t = -Math.abs(C); t <= Math.abs(C); t++) if (t && C % t === 0 && t + C / t !== p + q) opts.push(t);
    if (!opts.length) return null;
    var t1 = pick(opts), u = C / t1;
    return W("x²의 계수가 1인 어떤 이차식을 인수분해하는데, 민수는 상수항을 잘못 보아서 " + X(fac(r, s)) + "로, 지우는 x의 계수를 잘못 보아서 " + X(fac(t1, u)) + "로 인수분해했습니다. 처음 이차식을 바르게 인수분해하세요.", fac(p, q),
      "민수는 x의 계수를 바르게 봤으므로 x의 계수는 " + num(r) + " + " + pi(s) + " = " + num(p + q) + ", 지우는 상수항을 바르게 봤으므로 상수항은 " + num(t1) + " × " + pi(u) + " = " + num(C) + " → " + poly([[1, "x²"], [p + q, "x"], [C, ""]]) + " = " + fac(p, q));
  }); }
  function f_rect() {
    var k = pick([1, 2, 3]), p = ri(1, 7), q = ri(1, 7);
    return W("넓이가 " + X(poly([[k, "x²"], [k * q + p, "x"], [p * q, ""]])) + "인 직사각형의 세로의 길이가 " + X(px(q)) + "일 때, 이 직사각형의 둘레의 길이를 구하세요.", poly([[2 * (k + 1), "x"], [2 * (p + q), ""]]),
      "넓이를 인수분해하면 (" + lin(k, p) + ")(" + px(q) + ") → 가로의 길이는 " + lin(k, p) + " → 둘레 = 2{(" + lin(k, p) + ") + (" + px(q) + ")} = " + poly([[2 * (k + 1), "x"], [2 * (p + q), ""]]));
  }
  function f_cf() { return retry(function () {
    var r = nz(-6, 6), p = nz(-6, 6), q = nz(-6, 6); if (p === q || p === r || q === r) return null;
    var e1 = poly([[1, "x²"], [r + p, "x"], [r * p, ""]]), e2 = poly([[1, "x²"], [r + q, "x"], [r * q, ""]]);
    return W("다음 두 다항식의 공통인수를 구하세요.<br>" + X(e1) + ",  " + X(e2), px(r),
      e1 + " = " + fac(r, p) + ", " + e2 + " = " + fac(r, q) + " → 공통인수 " + px(r));
  }); }

  /* =================== 이차방정식 =================== */
  function roots2(a, b) { // 두 근(유리수)을 작은 것부터
    var va = a[0] / a[1], vb = b[0] / b[1];
    if (va === vb) return "x = " + F(a) + " (중근)";
    var lo = va < vb ? a : b, hi = va < vb ? b : a;
    return "x = " + F(lo) + " 또는 x = " + F(hi);
  }
  function q_fac() { return retry(function () {
    var p = ri(1, 4), q = ri(1, 4), r = nz(-7, 7), s = nz(-7, 7);
    if (p * q < 2 || gcd(p, Math.abs(r)) !== 1 || gcd(q, Math.abs(s)) !== 1) return null;
    var B = p * s + q * r, A1 = lin(p, r), A2 = lin(q, s), move = pick([0, 1]);
    var eq = move ? poly([[p * q, "x²"], [B, "x"]]) + " = " + num(-r * s) : poly([[p * q, "x²"], [B, "x"], [r * s, ""]]) + " = 0";
    return W("다음 이차방정식을 푸세요.<br>" + X(eq), roots2(Q(-r, p), Q(-s, q)),
      (move ? "한쪽으로 모으면 " + poly([[p * q, "x²"], [B, "x"], [r * s, ""]]) + " = 0, " : "") + "인수분해하면 " + (A1 === A2 ? "(" + A1 + ")²" : "(" + A1 + ")(" + A2 + ")") + " = 0 → " + roots2(Q(-r, p), Q(-s, q)));
  }); }
  function pmRoot(a, k) { // x = -a ± √k
    var sq = sqs(k), c = sq[0], m = sq[1];
    if (m === 1) return roots2(Q(-a - c), Q(-a + c));
    return "x = " + (a ? num(-a) + " ± " : "±") + rt(c, m);
  }
  function q_sqrt() {
    var a = ri(-6, 6), k = ri(2, 30), X0 = a ? "(" + px(a) + ")²" : "x²";
    var sq = sqs(k), rr = sq[1] === 1 ? String(sq[0]) : rt(sq[0], sq[1]);
    if (pick([0, 1])) return W("다음 이차방정식을 푸세요.<br>" + X(X0 + " = " + k), pmRoot(a, k), px(a) + " = ±√" + k + " = ±" + rr + " → " + pmRoot(a, k));
    var c = ri(2, 4);
    return W("다음 이차방정식을 푸세요.<br>" + X(c + X0 + " " + M + " " + c * k + " = 0"), pmRoot(a, k), X0 + " = " + k + " → " + px(a) + " = ±" + rr + " → " + pmRoot(a, k));
  }
  function q_formula() { return retry(function () {
    var a = ri(1, 3), b = nz(-7, 7), c = nz(-7, 7), D = b * b - 4 * a * c;
    if (D <= 0) return null;
    var sq = sqs(D); if (sq[1] === 1) return null;
    var g = gcd(gcd(Math.abs(b), sq[0]), 2 * a), top = num(-b / g) + " ± " + rt(sq[0] / g, sq[1]), den = 2 * a / g;
    var ans = "x = " + (den === 1 ? top : FE(top, den));
    return W("근의 공식을 이용하여 다음 이차방정식을 푸세요.<br>" + X(poly([[a, "x²"], [b, "x"], [c, ""]]) + " = 0"), ans,
      "x = " + FE(M + "b ± √(b² " + M + " 4ac)", "2a") + " = " + FE(num(-b) + " ± √" + D, 2 * a) + (g > 1 || sq[0] > 1 ? " → 정리하면 " + ans : ""));
  }); }
  function q_root() {
    var r1 = nz(-6, 6), r2; do { r2 = nz(-6, 6); } while (r2 === r1);
    if (pick([0, 1])) {
      var C = r1 * r2, a = -(r1 + r2);
      return W("이차방정식 " + X("x² + ax" + sc(C) + " = 0") + "의 한 근이 " + num(r1) + "일 때, 상수 a의 값과 다른 한 근을 구하세요.", "a = " + num(a) + ", 다른 한 근 x = " + num(r2),
        "x = " + num(r1) + jo(r1, "을") + " 대입하면 " + poly([[r1 * r1, ""], [r1, "a"], [C, ""]]) + " = 0 → a = " + num(a) + " → " + poly([[1, "x²"], [a, "x"], [C, ""]]) + " = 0 → " + fac(-r1, -r2) + " = 0 → 다른 한 근 x = " + num(r2));
    }
    var B = -(r1 + r2); if (!B) { r2 = r2 + 1; if (r2 === r1 || !r2) r2 = r1 + 2; B = -(r1 + r2); }
    var a2 = r1 * r2;
    return W("이차방정식 " + X(poly([[1, "x²"], [B, "x"]]) + " + a = 0") + "의 한 근이 " + num(r1) + "일 때, 상수 a의 값과 다른 한 근을 구하세요.", "a = " + num(a2) + ", 다른 한 근 x = " + num(r2),
      "x = " + num(r1) + jo(r1, "을") + " 대입하면 " + num(r1 * r1) + sc(B * r1) + " + a = 0 → a = " + num(a2) + " → " + poly([[1, "x²"], [B, "x"], [a2, ""]]) + " = 0 → " + fac(-r1, -r2) + " = 0 → 다른 한 근 x = " + num(r2));
  }
  function q_double() {
    if (pick([0, 1])) {
      var h = nz(-7, 7);
      return W("이차방정식 " + X(poly([[1, "x²"], [2 * h, "x"]]) + " + k = 0") + "이 중근을 가질 때, 상수 k의 값과 그 중근을 구하세요.", "k = " + h * h + ", x = " + num(-h),
        "완전제곱식이 되어야 하므로 k = (" + F(Q(2 * h, 2)) + ")² = " + h * h + " → (" + px(h) + ")² = 0 → x = " + num(-h));
    }
    var c = ri(1, 8);
    return W("이차방정식 " + X("x² + kx + " + c * c + " = 0") + "이 중근을 가질 때, 상수 k의 값을 모두 구하세요.", "k = " + M + 2 * c + " 또는 k = " + 2 * c,
      "중근을 가지려면 k² " + M + " 4 × 1 × " + c * c + " = 0 → k² = " + 4 * c * c + " → k = ±" + 2 * c);
  }
  function q_word() {
    return pick([
      function () { var n = ri(4, 20);
        if (pick([0, 1])) return W("연속하는 두 자연수의 곱이 " + n * (n + 1) + "일 때, 두 자연수를 구하세요.", n + ", " + (n + 1),
          "작은 수를 x라 하면 x(x + 1) = " + n * (n + 1) + " → x² + x " + M + " " + n * (n + 1) + " = 0 → (x " + M + " " + n + ")(x + " + (n + 1) + ") = 0 → x는 자연수이므로 x = " + n);
        var S = n * n + (n + 1) * (n + 1);
        return W("연속하는 두 자연수의 제곱의 합이 " + S + "일 때, 두 자연수 중 큰 수를 구하세요.", String(n + 1),
          "작은 수를 x라 하면 x² + (x + 1)² = " + S + " → x² + x " + M + " " + n * (n + 1) + " = 0 → (x " + M + " " + n + ")(x + " + (n + 1) + ") = 0 → x = " + n + " → 큰 수 " + (n + 1)); },
      function () { var x = ri(3, 15), d = ri(1, 6), S = x * (x + d);
        return W("가로의 길이가 세로의 길이보다 " + d + " cm 더 긴 직사각형의 넓이가 " + S + " cm²일 때, 세로의 길이를 구하세요.", x + " cm",
          "세로를 x cm라 하면 x(x + " + d + ") = " + S + " → " + poly([[1, "x²"], [d, "x"], [-S, ""]]) + " = 0 → (x " + M + " " + x + ")(x + " + (x + d) + ") = 0 → x " + GT + " 0이므로 x = " + x); },
      function () { var t1 = ri(1, 3), t2 = ri(t1 + 1, 6), v = 5 * (t1 + t2), H2 = 5 * t1 * t2;
        return W("지면에서 초속 " + v + " m로 똑바로 위로 쏘아 올린 물체의 t초 후의 높이는 (" + v + "t " + M + " 5t²) m입니다. 이 물체의 높이가 " + H2 + " m가 되는 것은 쏘아 올린 지 몇 초 후인지 모두 구하세요.", t1 + "초 후, " + t2 + "초 후",
          v + "t " + M + " 5t² = " + H2 + " → t² " + M + " " + (t1 + t2) + "t + " + t1 * t2 + " = 0 → (t " + M + " " + t1 + ")(t " + M + " " + t2 + ") = 0 → 올라갈 때 " + t1 + "초 후, 내려올 때 " + t2 + "초 후"); },
      function () { var n = ri(8, 25), S = n * (n + 1) / 2;
        return W("1부터 n까지의 자연수의 합은 " + FE("n(n + 1)", 2) + "입니다. 합이 " + S + jo(S, "이") + " 되려면 1부터 얼마까지 더해야 하나요?", String(n),
          FE("n(n + 1)", 2) + " = " + S + " → n² + n " + M + " " + 2 * S + " = 0 → (n " + M + " " + n + ")(n + " + (n + 1) + ") = 0 → n = " + n); }
    ])();
  }
  // 도전
  function q_disc() {
    var p = nz(-5, 5), r = ri(-5, 5), t = pick([0, 1, 2]), K = p * p - r;
    var kinds = [["서로 다른 두 근을 갖도록", GT, "k " + LT + " " + num(K)], ["근을 갖지 않도록", LT, "k " + GT + " " + num(K)], ["근을 갖도록", "≥", "k ≤ " + num(K)]][t];
    return W("이차방정식 " + X(poly([[1, "x²"], [2 * p, "x"]]) + " + k" + sc(r) + " = 0") + "이 " + kinds[0] + " 하는 상수 k의 값의 범위를 구하세요.", kinds[2],
      "b² " + M + " 4ac = (" + num(2 * p) + ")² " + M + " 4(k" + sc(r) + ") = " + num(4 * p * p - 4 * r) + " " + M + " 4k " + kinds[1] + " 0 → " + kinds[2]);
  }
  function q_make() {
    var r1 = nz(-6, 6), r2; do { r2 = nz(-6, 6); } while (r2 === r1);
    var a = ri(1, 3), B = -a * (r1 + r2), C = a * r1 * r2, eq = poly([[a, "x²"], [B, "x"], [C, ""]]) + " = 0";
    var sol = (a === 1 ? "" : a) + fac(-r1, -r2) + " = 0을 전개하면 " + eq;
    if (pick([0, 1])) return W("두 근이 " + num(r1) + ", " + num(r2) + "이고 x²의 계수가 " + a + "인 이차방정식을 ax² + bx + c = 0 꼴로 나타내세요.", eq, sol);
    return W("이차방정식 " + X((a === 1 ? "" : a) + "x² + bx + c = 0") + "의 두 근이 " + num(r1) + ", " + num(r2) + "일 때, 상수 b, c에 대하여 b + c의 값을 구하세요.", num(B + C), sol + " → b = " + num(B) + ", c = " + num(C) + " → b + c = " + num(B + C));
  }
  function q_common() { return retry(function () {
    var r = nz(-5, 5), r2 = nz(-6, 6); if (r === r2) return null;
    var C1 = r * r2, a = -(r + r2), B2 = nz(-6, 6), b = -r2 * r2 - B2 * r2;
    return W("이차방정식 " + X("x² + ax" + sc(C1) + " = 0") + "의 한 근이 " + num(r) + "이고, 다른 한 근이 이차방정식 " + X(poly([[1, "x²"], [B2, "x"]]) + " + b = 0") + "의 근일 때, 상수 a, b의 값을 구하세요.", "a = " + num(a) + ", b = " + num(b),
      "x = " + num(r) + jo(r, "을") + " 대입하면 a = " + num(a) + " → " + poly([[1, "x²"], [a, "x"], [C1, ""]]) + " = 0 → " + fac(-r, -r2) + " = 0 → 다른 한 근 x = " + num(r2) + " → 둘째 식에 대입하면 " + num(r2 * r2) + sc(B2 * r2) + " + b = 0 → b = " + num(b));
  }); }
  function q_sub() { return retry(function () {
    var a = nz(-4, 4), r1 = nz(-6, 6), r2 = nz(-6, 6); if (r1 === r2) return null;
    var A = "(" + px(a) + ")", e = A + "²" + term(-(r1 + r2), A) + sc(r1 * r2) + " = 0";
    return W("다음 이차방정식을 푸세요.<br>" + X(e), roots2(Q(r1 - a), Q(r2 - a)),
      "A = " + px(a) + "로 놓으면 " + poly([[1, "A²"], [-(r1 + r2), "A"], [r1 * r2, ""]]) + " = 0 → (" + poly([[1, "A"], [-r1, ""]]) + ")(" + poly([[1, "A"], [-r2, ""]]) + ") = 0 → A = " + num(r1) + " 또는 " + num(r2) + " → " + roots2(Q(r1 - a), Q(r2 - a)));
  }); }
  function q_word2() {
    return pick([
      function () { var n = ri(5, 20), D = n * (n - 3) / 2;
        return W("n각형의 대각선의 개수는 " + FE("n(n " + M + " 3)", 2) + "입니다. 대각선의 개수가 " + D + "인 다각형은 몇 각형인가요?", n + "각형",
          FE("n(n " + M + " 3)", 2) + " = " + D + " → n² " + M + " 3n " + M + " " + 2 * D + " = 0 → (n " + M + " " + n + ")(n + " + (n - 3) + ") = 0 → n = " + n); },
      function () { var a = ri(10, 30), b = ri(8, 25), x = ri(1, 4), S = (a - x) * (b - x);
        return W("가로 " + a + " m, 세로 " + b + " m인 직사각형 모양의 땅에 폭이 일정한 길을 가로, 세로로 하나씩 내었더니 길을 뺀 땅의 넓이가 " + S + " m²가 되었습니다. 길의 폭을 구하세요.", x + " m",
          "길의 폭을 x m라 하면 길을 한쪽으로 모아도 넓이는 같으므로 (" + a + " " + M + " x)(" + b + " " + M + " x) = " + S + " → x² " + M + " " + (a + b) + "x + " + (a * b - S) + " = 0 → (x " + M + " " + x + ")(x " + M + " " + (a + b - x) + ") = 0 → 0 " + LT + " x " + LT + " " + Math.min(a, b) + "이므로 x = " + x); },
      function () { var k = ri(2, 6), n = ri(k + 2, 15), d = n * n - k * n;
        return W("어떤 자연수를 제곱해야 할 것을 잘못하여 " + k + "배 하였더니 처음 구하려던 값보다 " + d + "만큼 작아졌습니다. 어떤 자연수를 구하세요.", String(n),
          "어떤 자연수를 x라 하면 x² " + M + " " + k + "x = " + d + " → (x " + M + " " + n + ")(x + " + (n - k) + ") = 0 → x는 자연수이므로 x = " + n); }
    ])();
  }
  function q_val() { return retry(function () {
    var p = nz(-7, 7), t = pick([0, 1, 2]), q = t === 2 ? 1 : nz(-6, 6);
    if (p * p - 4 * q < 0) return null;
    var eq = poly([[1, "x²"], [p, "x"], [q, ""]]) + " = 0", head = "이차방정식 " + X(eq) + "의 한 근을 a라 할 때, ", base = "x = a를 대입하면 " + poly([[1, "a²"], [p, "a"], [q, ""]]) + " = 0 → " + poly([[1, "a²"], [p, "a"]]) + " = " + num(-q);
    if (t === 0) { var r = ri(-9, 9);
      return W(head + X(poly([[1, "a²"], [p, "a"], [r, ""]])) + "의 값을 구하세요.", num(r - q), base + " → " + num(-q) + sc(r) + " = " + num(r - q)); }
    if (t === 1) { var m = ri(2, 3), r2 = ri(-9, 9);
      return W(head + X(poly([[m, "a²"], [m * p, "a"], [r2, ""]])) + "의 값을 구하세요.", num(-m * q + r2), base + " → " + m + "(" + poly([[1, "a²"], [p, "a"]]) + ")" + sc(r2) + " = " + m + " × " + pi(-q) + sc(r2) + " = " + num(-m * q + r2)); }
    return W(head + X("a + " + FE(1, "a")) + "의 값을 구하세요.", num(-p), "a = 0은 근이 아니므로 a ≠ 0. 양변을 a로 나누면 " + poly([[1, "a"], [p, ""]]) + " + " + FE(1, "a") + " = 0 → a + " + FE(1, "a") + " = " + num(-p));
  }); }

  return {
    int: [[i_mix, i_pow, i_frac, i_abs, i_count, i_wrong, i_mid], [i_hard, i_op, i_absc, i_sign, i_dist, i_alt]],
    lineq: [[l_frac, l_dec, l_given, l_same, l_cond, l_word], [l_nat, l_mixed, l_ratio, l_work, l_cost, l_train, l_mixsalt]],
    ineq: [[n_frac, n_nat, n_given, n_range, n_cmp, n_word], [n_count, n_same, n_param, n_group, n_salt, n_shop]],
    sys: [[s_coef, s_given, s_abc, s_paren, s_word], [s_swap, s_inf, s_samesol, s_conc, s_lake, s_tank]],
    slope: [[p_pt, p_col, p_area, p_shift, p_line, p_word, p_fx], [p_quad, p_tri, p_seg, p_par, p_move, p_fpt]],
    factor: [[f_common, f_two, f_gen, f_sq, f_given, f_num], [f_sub, f_four, f_val, f_wrong, f_rect, f_cf]],
    quad: [[q_fac, q_sqrt, q_formula, q_root, q_double, q_word], [q_disc, q_make, q_common, q_sub, q_word2, q_val]]
  };
};
