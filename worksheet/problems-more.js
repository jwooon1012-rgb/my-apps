/* 문제지 단원 7개 더 (문자와 식, 정비례와 반비례, 유리수와 순환소수, 지수법칙, 제곱근, 곱셈 공식, 이차함수의 그래프)
   - 기본: 계산 연습 (교재 A단계)
   - 실전: 교재 B단계 유형 (개념원리 확인 문제 · 라이트쎈 · 쎈 B 수준)
   - 도전: 교재 C단계 응용 (쎈 C · 중단원 마무리 수준)
   교재 문제를 옮기지 않고, 같은 유형을 숫자와 상황을 바꿔 새로 만들어요.
   정답에서 거꾸로 문제를 만들거나, 만든 뒤 컴퓨터가 다시 계산해서 정답이 항상 맞아요.
   각 문제: { q: 문제, a: 정답, s: 풀이 } */
window.makeMore = function (H) {
  "use strict";
  var ri = H.ri, nz = H.nz, pick = H.pick, num = H.num, poly = H.poly, gcd = H.gcd, M = "−", LT = "&lt;", GT = "&gt;";

  /* ---------- 공통 도우미 ---------- */
  function lcm(a, b) { return Math.abs(a * b) / gcd(Math.abs(a), Math.abs(b)); }
  function Q(n, d) { if (d === undefined) d = 1; if (d < 0) { n = -n; d = -d; } var g = gcd(Math.abs(n), d); return [n / g, d / g]; }
  function qa(a, b) { return Q(a[0] * b[1] + b[0] * a[1], a[1] * b[1]); }
  function qs(a, b) { return Q(a[0] * b[1] - b[0] * a[1], a[1] * b[1]); }
  function qm(a, b) { return Q(a[0] * b[0], a[1] * b[1]); }
  function qd(a, b) { return Q(a[0] * b[1], a[1] * b[0]); }
  function qeq(a, b) { return a[0] * b[1] === b[0] * a[1]; }
  function qcmp(a, b) { return a[0] * b[1] - b[0] * a[1]; }
  function isInt(q) { return q[1] === 1; }
  function FE(top, bot) { return '<span class="fr"><span>' + top + "</span><span>" + bot + "</span></span>"; }
  function F(q) { q = Q(q[0], q[1]); return q[1] === 1 ? num(q[0]) : (q[0] < 0 ? M : "") + FE(Math.abs(q[0]), q[1]); }
  function P(q) { return q[0] < 0 ? "(" + F(q) + ")" : F(q); }
  function pi(n) { return n < 0 ? "(" + num(n) + ")" : String(n); }
  function X(s) { return '<span class="mx">' + s + "</span>"; }
  function m(s) { return '<span class="m">' + s + "</span>"; }
  function sc(n) { return n ? (n < 0 ? " " + M + " " : " + ") + Math.abs(n) : ""; }
  function px(a) { return poly([[1, "x"], [a, ""]]); }
  function cp(k, inner) { return (k === 1 ? "" : k === -1 ? M : num(k)) + "(" + inner + ")"; }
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
  var SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
  function sup(n) { return String(n).split("").map(function (d) { return SUP[+d]; }).join(""); }
  function cm(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  // 숫자 뒤 조사: jo(3, "을") → "을", jo(2, "을") → "를"
  function jo(n, t) {
    var d = +String(n).replace(/[^0-9]/g, "").slice(-1), bat = [0, 1, 3, 6, 7, 8].indexOf(d) >= 0;
    if (t === "으로") return bat && [1, 7, 8].indexOf(d) < 0 ? "으로" : "로";
    var p = { "을": ["을", "를"], "이": ["이", "가"], "은": ["은", "는"], "과": ["과", "와"] }[t];
    return bat ? p[0] : p[1];
  }
  // 식 뒤 조사: 마지막 글자 읽는 소리로 정해요 (x → 엑스를, 2 → 이를, ² → 제곱을, ) 는 건너뜀)
  function joE(s, t) {
    var plain = String(s).replace(/<span class="fr"><span>([^<]*)<\/span><span>([^<]*)<\/span><\/span>/g, "$2분의 $1").replace(/<[^>]+>/g, "").replace(/[\s)\]}]+$/g, ""), ch = plain.slice(-1);
    if (/[0-9]/.test(ch)) return jo(ch, t);
    var bat = /[²³⁴⁵⁶⁷⁸⁹¹⁰lmnrLMNR]/.test(ch); // 제곱, 엘·엠·엔·알 → 받침 있음
    var hc = ch.charCodeAt(0) - 0xAC00; if (hc >= 0 && hc < 11172) bat = hc % 28 !== 0;
    if (t === "으로") return bat ? "으로" : "로";
    var p = { "을": ["을", "를"], "이": ["이", "가"], "은": ["은", "는"], "과": ["과", "와"] }[t];
    return bat ? p[0] : p[1];
  }
  // 이름 뒤 조사: 받침 있으면 은/이/과/을
  function joN(w, t) { var c = w.charCodeAt(w.length - 1) - 0xAC00, bat = c >= 0 && c % 28 !== 0;
    var p = { "을": ["을", "를"], "이": ["이", "가"], "은": ["은", "는"], "과": ["과", "와"] }[t]; return w + (bat ? p[0] : p[1]); }
  function ka(k, v) { return poly([[k, v]]); } // 계수 × 문자 (1a → a)
  function pow10(n) { return n ? "1" + Array(n + 1).join("0") : "1"; }
  function W(q, a, s) { return { q: q, a: a, s: s }; }
  function retry(f) { for (var i = 0; i < 600; i++) { var r = f(); if (r) return r; } throw new Error("문제를 만들지 못했어요"); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = ri(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function isSq(n) { var r = Math.round(Math.sqrt(n)); return n >= 0 && r * r === n; }
  function factorize(n) { var f = {}; for (var p = 2; p * p <= n; p++) while (n % p === 0) { f[p] = (f[p] || 0) + 1; n /= p; } if (n > 1) f[n] = (f[n] || 0) + 1; return f; }
  function factStr(n) { var f = factorize(n); return Object.keys(f).map(function (p) { return p + (f[p] > 1 ? sup(f[p]) : ""); }).join(" × "); }
  function divisors(n) { var d = []; for (var i = 1; i <= n; i++) if (n % i === 0) d.push(i); return d; }
  var CALC = "다음을 계산하세요.<br>", SIMP = "다음 식을 간단히 하세요.<br>";
  var NAMES = [["민준", "서연"], ["지호", "하은"], ["도윤", "수아"], ["예준", "지유"], ["시우", "채원"]];

  /* =================================================================
     문자와 식 (중1)
     ================================================================= */
  function lin(a, b) { return poly([[a, "x"], [b, ""]]); }
  var expr = { id: "expr", grade: "중1", name: "문자와 식", gen: function (lv) {
    if (lv) return x_frac();
    var t = pick(["dist", "dist", "val", "val2", "div", "like"]);
    if (t === "dist") return retry(function () {
      var k = nz(-5, 5), a = nz(-6, 6), b = nz(-9, 9), s = nz(-5, 5), c = nz(-6, 6), d = nz(-9, 9);
      if (k === 1 && s === 1) return null;
      var X1 = k * a + s * c, C1 = k * b + s * d;
      if (!X1) return null;
      return W(SIMP + m(cp(k, lin(a, b)) + (s < 0 ? " " + M + " " : " + ") + cp(Math.abs(s), lin(c, d))), m(lin(X1, C1)),
        "괄호를 풀면 " + poly([[k * a, "x"], [k * b, ""], [s * c, "x"], [s * d, ""]]) + " → 동류항끼리 모으면 " + lin(X1, C1));
    });
    if (t === "val") return retry(function () {
      var v = nz(-4, 4), a = nz(-4, 4), b = nz(-6, 6), c = ri(-9, 9), r = a * v * v + b * v + c;
      return W("x = " + num(v) + "일 때, 다음 식의 값을 구하세요.<br>" + m(poly([[a, "x²"], [b, "x"], [c, ""]])), num(r),
        (a === 1 ? "" : a === -1 ? M : num(a) + " × ") + pi(v) + "² " + (b < 0 ? M : "+") + " " + (Math.abs(b) === 1 ? "" : Math.abs(b) + " × ") + pi(v) + sc(c) + " = " + poly([[a * v * v, ""]]) + sc(b * v) + sc(c) + " = " + num(r) + " (음수는 괄호를 씌워 대입)");
    });
    if (t === "val2") return retry(function () {
      var A = nz(-5, 5), B = nz(-5, 5), forms = [
        [["a"], ["b"]], [["a²"], ["b"]], [["ab"], ["a"]], [["a"], ["b²"]], [["ab"], ["b²"]]
      ], f = pick(forms), c1 = nz(-4, 4), c2 = nz(-4, 4);
      function val(v) { return { "a": A, "b": B, "a²": A * A, "b²": B * B, "ab": A * B }[v]; }
      function sub(v) { return { "a": pi(A), "b": pi(B), "a²": pi(A) + "²", "b²": pi(B) + "²", "ab": pi(A) + " × " + pi(B) }[v]; }
      var r = c1 * val(f[0][0]) + c2 * val(f[1][0]);
      function part(c, v, first) { var s = (first ? (c < 0 ? M : "") : (c < 0 ? " " + M + " " : " + ")) + (Math.abs(c) === 1 ? "" : Math.abs(c) + " × ") + sub(v); return s; }
      return W("a = " + num(A) + ", b = " + num(B) + "일 때, 다음 식의 값을 구하세요.<br>" + m(poly([[c1, f[0][0]], [c2, f[1][0]]])), num(r),
        part(c1, f[0][0], true) + part(c2, f[1][0], false) + " = " + num(c1 * val(f[0][0])) + sc(c2 * val(f[1][0])) + " = " + num(r));
    });
    if (t === "div") return retry(function () {
      var a = nz(-6, 6), b = nz(-9, 9), k = pick([-4, -3, -2, 2, 3, 4, 5]);
      if (pick([0, 1])) return W(SIMP + m("(" + lin(a * k, b * k) + ") ÷ " + pi(k)), m(lin(a, b)), "각 항을 " + pi(k) + jo(k, "으로") + " 나누면 " + lin(a, b));
      var f = pick([2, 3, 4]), a2 = nz(-3, 3) * f, b2 = nz(-3, 3) * f; // (a2 x + b2) ÷ (1/f)... 대신 × 분수
      return W(SIMP + m("(" + lin(a2, b2) + ") × " + FE(1, f)), m(lin(a2 / f, b2 / f)), "각 항에 " + FE(1, f) + jo(1, "을") + " 곱하면 " + lin(a2 / f, b2 / f));
    });
    return retry(function () {
      var cs = [nz(-7, 7), nz(-9, 9), nz(-7, 7), nz(-9, 9), nz(-5, 5)], X1 = cs[0] + cs[2] + cs[4], C1 = cs[1] + cs[3];
      if (!X1) return null;
      return W(SIMP + m(poly([[cs[0], "x"], [cs[1], ""], [cs[2], "x"], [cs[3], ""], [cs[4], "x"]])), m(lin(X1, C1)),
        "x항끼리: " + poly([[cs[0], "x"], [cs[2], "x"], [cs[4], "x"]]) + " = " + poly([[X1, "x"]]) + ", 상수항끼리: " + num(cs[1]) + sc(cs[3]) + " = " + num(C1));
    });
  } };
  function linQ(a, b) { return pq([[a, "x"], [b, ""]]); }
  function x_frac() { return retry(function () {
    var p = pick([2, 3, 4, 5, 6]), q = pick([2, 3, 4, 6]); if (p === q) return null;
    var a = nz(-4, 4), b = nz(-7, 7), c = nz(-4, 4), d = nz(-7, 7), s = pick([1, -1]);
    if (gcd(gcd(Math.abs(a), Math.abs(b)), p) > 1 || gcd(gcd(Math.abs(c), Math.abs(d)), q) > 1) return null;
    var L = lcm(p, q), k1 = L / p, k2 = L / q, A = k1 * a + s * k2 * c, B = k1 * b + s * k2 * d;
    if (!A || !B) return null;
    var g = gcd(gcd(Math.abs(A), Math.abs(B)), L), ans = L / g === 1 ? lin(A / g, B / g) : FE(lin(A / g, B / g), L / g);
    if (A / g < 0 && L / g > 1) ans = M + FE(lin(-A / g, -B / g), L / g);
    return W(SIMP + X(FE(lin(a, b), p) + (s > 0 ? " + " : " " + M + " ") + FE(lin(c, d), q)), X(ans),
      "분모를 " + L + jo(L, "으로") + " 통분하면 " + FE(cp(k1, lin(a, b)).replace(/^\((.*)\)$/, "$1") + (s > 0 ? " + " : " " + M + " ") + cp(k2, lin(c, d)), L) + " = " + FE(lin(A, B), L) + (g > 1 ? " = " + ans : ""));
  }); }
  function x_val() { return retry(function () {
    var xs = [Q(1, 2), Q(-1, 2), Q(1, 3), Q(-1, 3), Q(2, 3), Q(-2, 3), Q(3, 2), Q(-3, 2)], x = pick(xs), y = pick(xs);
    var c1 = nz(-6, 6) * x[1] * x[1], c2 = nz(-4, 4) * y[1], c3 = ri(-5, 5);
    if (Math.abs(c1) > 18) return null;
    var t1 = qm(Q(c1), qm(x, x)), t2 = qm(Q(c2), y), r = qa(qa(t1, t2), Q(c3));
    return W("x = " + F(x) + ", y = " + F(y) + "일 때, 다음 식의 값을 구하세요.<br>" + X(poly([[c1, "x²"], [c2, "y"], [c3, ""]])), F(r),
      (c1 === 1 ? "" : c1 === -1 ? M : num(c1) + " × ") + "(" + F(x) + ")² " + (c2 < 0 ? M : "+") + " " + (Math.abs(c2) === 1 ? "" : Math.abs(c2) + " × ") + P(y) + sc(c3) + " = " + F(t1) + (t2[0] < 0 ? " " + M + " " + F([-t2[0], t2[1]]) : " + " + F(t2)) + sc(c3) + " = " + F(r));
  }); }
  function x_word() {
    return pick([
      function () { var a = pick([3, 4, 5]), b = pick([2, 3]), pay = pick([10000, 20000]);
        return W("한 권에 a원인 공책 " + a + "권과 한 자루에 b원인 볼펜 " + b + "자루를 사고 " + cm(pay) + "원을 냈을 때, 거스름돈을 a, b를 사용한 식으로 나타내세요.", "(" + cm(pay) + " " + M + " " + a + "a " + M + " " + b + "b)원",
          "물건값은 " + a + " × a + " + b + " × b = " + a + "a + " + b + "b (원) → 거스름돈은 " + cm(pay) + " " + M + " (" + a + "a + " + b + "b) = " + cm(pay) + " " + M + " " + a + "a " + M + " " + b + "b (원)"); },
      function () { var v = pick([3, 4, 5, 6]), w = pick([2, 3]);
        return W("집에서 x km 떨어진 도서관까지 시속 " + v + " km로 걸어갔다가 시속 " + (v - 1 > 1 ? v - 1 : w) + " km로 돌아왔습니다. 걸린 시간의 합을 x를 사용한 식으로 나타내세요.",
          (function () { var u = v - 1 > 1 ? v - 1 : w, r = qa(Q(1, v), Q(1, u)); return pq([[r, "x"]]) + "시간"; })(),
          (function () { var u = v - 1 > 1 ? v - 1 : w, r = qa(Q(1, v), Q(1, u)); return "(시간) = (거리) ÷ (속력) → " + FE("x", v) + " + " + FE("x", u) + " = " + pq([[r, "x"]]) + " (시간)"; })()); },
      function () { var p = pick([10, 20, 25, 30, 40]), r = Q(100 - p, 100);
        return W("정가가 x원인 물건을 " + p + "% 할인하여 판매할 때, 판매 가격을 x를 사용한 식으로 나타내세요.", pq([[r, "x"]]) + "원",
          p + "% 할인하면 정가의 " + (100 - p) + "%를 받아요 → x × " + FE(100 - p, 100) + " = " + pq([[r, "x"]]) + " (원)"); },
      function () { var g = pick([200, 300, 400, 500]);
        return W("농도가 a%인 소금물 " + g + " g에 들어 있는 소금의 양을 a를 사용한 식으로 나타내세요.", (g / 100) + "a g",
          "(소금의 양) = (농도)/100 × (소금물의 양) = " + FE("a", 100) + " × " + g + " = " + (g / 100) + "a (g)"); },
      function () { return pick([
        W("백의 자리의 숫자가 a, 십의 자리의 숫자가 b, 일의 자리의 숫자가 c인 세 자리 자연수를 식으로 나타내세요.", "100a + 10b + c", "백의 자리는 100배, 십의 자리는 10배 → 100 × a + 10 × b + c = 100a + 10b + c"),
        W("십의 자리의 숫자가 a, 일의 자리의 숫자가 b인 두 자리 자연수에서 십의 자리와 일의 자리 숫자를 바꾼 수를 식으로 나타내세요.", "10b + a", "바꾼 수는 십의 자리가 b, 일의 자리가 a → 10 × b + a = 10b + a")
      ]); },
      function () { var n = pick([3, 4, 5]), k = ri(2, 9) * 5;
        return W("한 개에 x원인 사탕 " + n + "개를 산 뒤, 한 개에 " + k + "원씩 더 비싼 초콜릿 2개를 샀습니다. 전체 금액을 x를 사용한 식으로 나타내세요.", "(" + (n + 2) + "x + " + 2 * k + ")원",
          "사탕 " + n + "x원, 초콜릿 2(x + " + k + ") = 2x + " + 2 * k + " (원) → " + n + "x + 2x + " + 2 * k + " = " + (n + 2) + "x + " + 2 * k + " (원)"); }
    ])();
  }
  function x_AB() { return retry(function () {
    var a = nz(-5, 5), b = nz(-7, 7), c = nz(-5, 5), d = nz(-7, 7);
    var T = pick([["2A " + M + " 3B", 2, -3], ["3A " + M + " (A " + M + " 2B)", 2, 2], ["A " + M + " 2(A " + M + " B)", -1, 2], ["4A " + M + " {B " + M + " (A " + M + " B)}", 5, -2], ["2(A + B) " + M + " 3B", 2, -1], ["A + B " + M + " 3(A " + M + " B)", -2, 4]]);
    var X1 = T[1] * a + T[2] * c, C1 = T[1] * b + T[2] * d;
    if (!X1) return null;
    return W("A = " + lin(a, b) + ", B = " + lin(c, d) + "일 때, 다음 식을 x에 대한 식으로 나타내세요.<br>" + X(T[0]), X(lin(X1, C1)),
      "먼저 A, B에 대해 간단히 하면 " + poly([[T[1], "A"], [T[2], "B"]]) + " → " + cp(T[1], lin(a, b)).replace(/^\(/, "(") + (T[2] < 0 ? " " + M + " " : " + ") + cp(Math.abs(T[2]), lin(c, d)) + " = " + lin(X1, C1));
  }); }
  function x_wrong(k) { return retry(function () {
    var c = nz(-5, 5), d = nz(-8, 8), r1 = nz(-6, 6), r2 = ri(-9, 9), K = k || 1, add = pick([0, 1]);
    var Qx = K * c, Qc = K * d, qs_ = K === 1 ? "(" + lin(c, d) + ")" : cp(K, lin(c, d)), qv = "(" + lin(Qx, Qc) + ")";
    // add: 더해야 할 것을 뺐다 → P − Q = R → 바른 값 P + Q = R + 2Q
    var X1 = add ? r1 + 2 * Qx : r1 - 2 * Qx, C1 = add ? r2 + 2 * Qc : r2 - 2 * Qc, Px = add ? r1 + Qx : r1 - Qx, Pc = add ? r2 + Qc : r2 - Qc;
    if (!X1 || !Px) return null;
    return W("어떤 식에 " + X(qs_) + joE(qs_, "을") + " " + (add ? "더해야 할 것을 잘못하여 뺐더니" : "빼야 할 것을 잘못하여 더했더니") + " " + X(lin(r1, r2)) + joE(lin(r1, r2), "이") + " 되었습니다. 바르게 계산한 식을 구하세요.", X(lin(X1, C1)),
      (K === 1 ? "" : qs_ + " = " + lin(Qx, Qc) + ". ") + "어떤 식을 P라 하면 P " + (add ? M : "+") + " " + qv + " = " + lin(r1, r2) + " → P = " + lin(Px, Pc) + ". 바른 계산: (" + lin(Px, Pc) + ") " + (add ? "+" : M) + " " + qv + " = " + lin(X1, C1));
  }); }
  function x_coef() { return retry(function () {
    var a = nz(-6, 6), p = nz(-8, 8), k = pick([-4, -3, -2, 2, 3, 4]), b = nz(-5, 5), A = a - k, B = p + k * b;
    if (!A || !B) return null;
    return W("식 " + X("(ax" + sc(p) + ") " + (k > 0 ? M + " " + k : "+ " + (-k)) + "(x " + M + " b)") + "를 간단히 하였더니 x의 계수가 " + num(A) + ", 상수항이 " + num(B) + jo(B, "이") + " 되었습니다. 상수 a, b의 값을 구하세요.", "a = " + num(a) + ", b = " + num(b),
      "괄호를 풀면 ax" + sc(p) + (k > 0 ? " " + M + " " + k + "x + " + k + "b" : " + " + (-k) + "x " + M + " " + (-k) + "b") + " = " + poly([[1, "(a" + (k > 0 ? " " + M + " " + k : " + " + (-k)) + ")x"]]) + " + (" + num(p) + (k > 0 ? " + " + k + "b" : " " + M + " " + (-k) + "b") + ") → a" + (k > 0 ? " " + M + " " + k : " + " + (-k)) + " = " + num(A) + " → a = " + num(a) + ", " + num(p) + (k > 0 ? " + " + k + "b" : " " + M + " " + (-k) + "b") + " = " + num(B) + " → b = " + num(b));
  }); }
  function x_nest() { return retry(function () {
    var a = nz(-6, 6), b = nz(-9, 9), c = nz(-5, 5), d = nz(-5, 5), e = nz(-9, 9);
    var inn = [c - d, -e], br = [-(c - d), b + e], X1 = a + c - d, C1 = -b - e; // { } = (c−d)x − e, [ ] = b − { }
    if (!X1 || c === d || !C1) return null;
    var expr_ = poly([[a, "x"]]) + " " + M + " [" + num(b) + " " + M + " {" + poly([[c, "x"]]) + " " + M + " (" + lin(d, e) + ")}]";
    return W(SIMP + X(expr_), X(lin(X1, C1)),
      "안쪽 괄호부터: { } = " + poly([[c, "x"], [-d, "x"], [-e, ""]]) + " = " + lin(inn[0], inn[1]) + ", [ ] = " + num(b) + " " + M + " (" + lin(inn[0], inn[1]) + ") = " + lin(br[0], br[1]) + " → " + poly([[a, "x"]]) + " " + M + " (" + lin(br[0], br[1]) + ") = " + lin(X1, C1));
  }); }
  // 도전
  function x_pattern() {
    var P = pick([
      { q: "성냥개비로 정사각형을 한 줄로 이어 붙여 만들려고 합니다. 정사각형 n개를 만들 때 필요한 성냥개비의 개수", a: 3, b: 1, why: "정사각형 1개에 성냥개비 4개, 정사각형이 하나 늘 때마다 3개씩 늘어요" },
      { q: "성냥개비로 정삼각형을 위아래로 번갈아 한 줄로 이어 붙여 만들려고 합니다. 정삼각형 n개를 만들 때 필요한 성냥개비의 개수", a: 2, b: 1, why: "정삼각형 1개에 성냥개비 3개, 정삼각형이 하나 늘 때마다 2개씩 늘어요" },
      { q: "성냥개비로 정육각형을 한 줄로 이어 붙여 만들려고 합니다. 정육각형 n개를 만들 때 필요한 성냥개비의 개수", a: 5, b: 1, why: "정육각형 1개에 성냥개비 6개, 정육각형이 하나 늘 때마다 5개씩 늘어요" },
      { q: "정사각형 모양의 탁자를 한 줄로 붙여 놓고 탁자의 한 변에 의자를 1개씩 놓으려고 합니다. 탁자 n개를 붙였을 때 놓을 수 있는 의자의 개수", a: 2, b: 2, why: "탁자 1개에 의자 4개, 탁자가 하나 늘 때마다 2개씩 늘어요" }
    ]), k = ri(12, 40), v = P.a * k + P.b;
    return W(P.q + "를 n을 사용한 식으로 나타내고, n = " + k + "일 때의 개수를 구하세요.", "(" + P.a + "n + " + P.b + ")개, " + v + "개",
      P.why + " → " + (P.a + P.b) + " + " + P.a + "(n " + M + " 1) = " + P.a + "n + " + P.b + ", n = " + k + "이면 " + P.a + " × " + k + " + " + P.b + " = " + v);
  }
  function x_fracAB() { return retry(function () {
    var p = pick([2, 3, 4]), q = pick([2, 3, 5, 6]); if (p === q) return null;
    var a = nz(-3, 3), b = nz(-5, 5), c = nz(-3, 3), d = nz(-5, 5), k1 = pick([2, 3, 4, 6]), k2 = pick([-6, -3, -2, 2, 3, 6]);
    var cx = qa(qm(Q(k1), Q(a, p)), qm(Q(k2), Q(c, q))), cc = qa(qm(Q(k1), Q(b, p)), qm(Q(k2), Q(d, q)));
    if (!cx[0] || cx[1] > 6 || cc[1] > 6) return null;
    var e = (k1 === 1 ? "" : k1) + "A" + (k2 < 0 ? " " + M + " " : " + ") + (Math.abs(k2) === 1 ? "" : Math.abs(k2)) + "B";
    return W("A = " + X(FE(lin(a, b), p)) + ", B = " + X(FE(lin(c, d), q)) + "일 때, " + X(e) + joE(e, "을") + " x에 대한 식으로 간단히 나타내세요.", X(pq([[cx, "x"], [cc, ""]])),
      k1 + "A = " + pq([[qm(Q(k1), Q(a, p)), "x"], [qm(Q(k1), Q(b, p)), ""]]) + ", " + num(k2) + "B = " + pq([[qm(Q(k2), Q(c, q)), "x"], [qm(Q(k2), Q(d, q)), ""]]) + " → 더하면 " + pq([[cx, "x"], [cc, ""]]));
  }); }
  function x_valdiv() { return retry(function () {
    var p = pick([2, 3, 4, 5]), q = pick([2, 3, 4, 5]), sx = pick([1, -1]), sy = pick([1, -1]), a = nz(-4, 4), b = nz(-4, 4), c = ri(-6, 6);
    var x = Q(sx, p), y = Q(sy, q), ix = sx * p, iy = sy * q, r = a * ix + b * iy + c; // 1/x = ix
    return W("x = " + F(x) + ", y = " + F(y) + "일 때, 다음 식의 값을 구하세요.<br>" + X((a < 0 ? M : "") + FE(Math.abs(a), "x") + (b < 0 ? " " + M + " " : " + ") + FE(Math.abs(b), "y") + sc(c)), num(r),
      FE(1, "x") + " = " + num(ix) + ", " + FE(1, "y") + " = " + num(iy) + " (역수) → " + (a === 1 ? num(ix) : a === -1 ? M + pi(ix) : num(a) + " × " + pi(ix)) + (b < 0 ? " " + M + " " : " + ") + (Math.abs(b) === 1 ? pi(iy) : Math.abs(b) + " × " + pi(iy)) + sc(c) + " = " + num(r));
  }); }
  function x_rect() {
    return pick([
      function () { var a = ri(2, 5), b = ri(1, 9), c = ri(1, 6); var A = 4 * a, B = 4 * b - 2 * c;
        return W("가로의 길이가 (" + lin(a, b) + ") cm이고, 세로의 길이는 가로의 길이보다 " + c + " cm 짧은 직사각형의 둘레의 길이를 x를 사용한 식으로 나타내세요.", "(" + lin(A, B) + ") cm",
          "세로 = " + lin(a, b - c) + " → 둘레 = 2{(" + lin(a, b) + ") + (" + lin(a, b - c) + ")} = 2(" + lin(2 * a, 2 * b - c) + ") = " + lin(A, B) + " (cm)"); },
      function () { var a = ri(1, 3), b = ri(1, 6), c = ri(2, 4), d = nz(-3, 5), h = pick([2, 4, 6]); var S = Q(h, 2);
        if (a + c === 0) a = 1;
        return W("윗변의 길이가 (" + lin(a, b) + ") cm, 아랫변의 길이가 (" + lin(c, d) + ") cm, 높이가 " + h + " cm인 사다리꼴의 넓이를 x를 사용한 식으로 나타내세요.", "(" + lin((a + c) * h / 2, (b + d) * h / 2) + ") cm²",
          "(넓이) = " + FE(1, 2) + " × {(윗변) + (아랫변)} × (높이) = " + FE(1, 2) + " × (" + lin(a + c, b + d) + ") × " + h + " = " + lin((a + c) * h / 2, (b + d) * h / 2) + " (cm²)"); },
      function () { var n = pick([3, 4, 5, 6]), a = ri(2, 4), b = ri(1, 5);
        return W("한 변의 길이가 (" + lin(a, b) + ") cm인 정사각형 " + n + "개를 겹치지 않게 한 줄로 이어 붙여 만든 직사각형의 둘레의 길이를 x를 사용한 식으로 나타내세요.", "(" + lin(a * (2 * n + 2), b * (2 * n + 2)) + ") cm",
          "가로 " + n + "(" + lin(a, b) + "), 세로 (" + lin(a, b) + ") → 둘레 = 2 × " + (n + 1) + " × (" + lin(a, b) + ") = " + lin(a * (2 * n + 2), b * (2 * n + 2)) + " (cm)"); }
    ])();
  }
  function x_profit() {
    var a = pick([10, 20, 25, 30, 40, 50]), b = pick([100, 200, 300, 500, 1000]), r = Q(a, 100);
    return W("원가가 x원인 물건에 원가의 " + a + "%의 이익을 붙여 정가를 정했다가, 정가에서 " + cm(b) + "원을 할인하여 팔았습니다. 이때 얻은 이익을 x를 사용한 식으로 나타내세요.", "(" + pq([[r, "x"], [[-b, 1], ""]]) + ")원",
      "정가 = x + " + FE(a, 100) + "x = " + pq([[Q(100 + a, 100), "x"]]) + ", 판매 가격 = " + pq([[Q(100 + a, 100), "x"], [[-b, 1], ""]]) + " → 이익 = (판매 가격) " + M + " (원가) = " + pq([[r, "x"], [[-b, 1], ""]]) + " (원)");
  }

  /* =================================================================
     정비례와 반비례 (중1)
     ================================================================= */
  function dirS(a) { return "y = " + pq([[a, "x"]]); }
  function invS(a) { return "y = " + (a < 0 ? M : "") + FE(Math.abs(a), "x"); }
  function pt(x, y) { return "(" + num(x) + ", " + num(y) + ")"; }
  function ptQ(x, y) { return "(" + F(x) + ", " + F(y) + ")"; }
  var AS = [Q(2), Q(3), Q(-2), Q(-3), Q(4), Q(-4), Q(1, 2), Q(-1, 2), Q(2, 3), Q(-2, 3), Q(3, 2), Q(-3, 4), Q(5), Q(-5)];
  var prop = { id: "prop", grade: "중1", name: "정비례와 반비례", gen: function (lv) {
    if (lv) return retry(function () {
      if (pick([0, 1])) { var a = pick([-24, -18, -12, -8, -6, 6, 8, 12, 18, 24]), dv = divisors(Math.abs(a)), p = pick(dv) * pick([1, -1]), t = pick(dv) * pick([1, -1]); if (p === t) return null;
        return W("y가 x에 반비례하고 x = " + num(p) + "일 때 y = " + num(a / p) + "입니다. x = " + num(t) + "일 때 y의 값을 구하세요.", "y = " + num(a / t), "y = " + FE("a", "x") + "에 대입하면 a = " + num(p) + " × " + pi(a / p) + " = " + num(a) + " → " + invS(a) + "에 x = " + num(t) + " → y = " + num(a / t)); }
      var A = pick(AS), p2 = A[1] * nz(-4, 4), t2 = A[1] * nz(-5, 5); if (p2 === t2) return null;
      return W("y가 x에 정비례하고 x = " + num(p2) + "일 때 y = " + num(A[0] * p2 / A[1]) + "입니다. x = " + num(t2) + "일 때 y의 값을 구하세요.", "y = " + num(A[0] * t2 / A[1]), "y = ax에 대입하면 " + num(A[0] * p2 / A[1]) + " = " + ka(p2, "a") + " → a = " + F(A) + " → " + dirS(A) + "에 x = " + num(t2) + " → y = " + num(A[0] * t2 / A[1]));
    });
    var t = pick(["dir", "inv", "dval", "ival"]);
    if (t === "dir") { var A = pick(AS), p = A[1] * nz(-4, 4), q = A[0] * p / A[1];
      return W("y가 x에 정비례하고 x = " + num(p) + "일 때 y = " + num(q) + "입니다. x와 y 사이의 관계식을 구하세요.", m(dirS(A)), "y = ax에 x = " + num(p) + ", y = " + num(q) + jo(q, "을") + " 대입하면 " + num(q) + " = " + ka(p, "a") + " → a = " + F(A)); }
    if (t === "inv") { var p3 = nz(-6, 6), q3 = nz(-8, 8), a3 = p3 * q3;
      return W("y가 x에 반비례하고 x = " + num(p3) + "일 때 y = " + num(q3) + "입니다. x와 y 사이의 관계식을 구하세요.", m(invS(a3)), "y = " + FE("a", "x") + "에서 a = xy = " + num(p3) + " × " + pi(q3) + " = " + num(a3)); }
    if (t === "dval") { var A2 = pick(AS), x2 = A2[1] * nz(-5, 5);
      return W("관계식 " + m(dirS(A2)) + "에서 x = " + num(x2) + "일 때 y의 값을 구하세요.", "y = " + num(A2[0] * x2 / A2[1]), "y = " + F(A2) + " × " + pi(x2) + " = " + num(A2[0] * x2 / A2[1])); }
    var a4 = pick([-36, -24, -18, -12, -8, 8, 12, 18, 24, 36]), dv4 = divisors(Math.abs(a4)), y4 = pick(dv4) * pick([1, -1]);
    return W("관계식 " + m(invS(a4)) + "에서 y = " + num(y4) + "일 때 x의 값을 구하세요.", "x = " + num(a4 / y4), num(y4) + " = " + (a4 < 0 ? M : "") + FE(Math.abs(a4), "x") + " → x = " + num(a4) + " ÷ " + pi(y4) + " = " + num(a4 / y4));
  } };
  function pr_on() { return retry(function () {
    if (pick([0, 1])) {
      var A = pick(AS), p = A[1] * nz(-3, 3), q = A[0] * p / A[1], qk = A[0] * nz(-4, 4), k = qk * A[1] / A[0];
      if (p === k || !isInt(Q(k))) return null;
      return W("정비례 관계 y = ax의 그래프가 점 " + pt(p, q) + jo(q, "을") + " 지납니다. 이 그래프 위의 점 (k, " + num(qk) + ")에서 k의 값을 구하세요.", "k = " + num(k),
        num(q) + " = a × " + pi(p) + " → a = " + F(A) + ". " + num(qk) + " = " + F(A) + " × k → k = " + num(k));
    }
    var a = pick([-24, -20, -18, -12, -10, -8, -6, 6, 8, 10, 12, 18, 20, 24]), dv = divisors(Math.abs(a)), p2 = pick(dv) * pick([1, -1]), k2 = pick(dv) * pick([1, -1]);
    if (p2 === k2) return null;
    return W("반비례 관계 y = " + FE("a", "x") + "의 그래프가 점 " + pt(p2, a / p2) + jo(a / p2, "을") + " 지날 때, 이 그래프 위의 점 (" + num(k2) + ", k)에서 k의 값을 구하세요.", "k = " + num(a / k2),
      "a = xy = " + num(p2) + " × " + pi(a / p2) + " = " + num(a) + " → k = " + num(a) + " ÷ " + pi(k2) + " = " + num(a / k2));
  }); }
  function pr_meet() { return retry(function () {
    var p = nz(-4, 4), A = pick([Q(1), Q(2), Q(3), Q(-1), Q(-2), Q(-3), Q(1, 2), Q(-1, 2), Q(4), Q(-4)]);
    if (!isInt(qm(A, Q(p)))) return null;
    var b = A[0] * p / A[1], c = p * b;
    if (!c) return null;
    return W("정비례 관계 y = ax의 그래프와 반비례 관계 " + X(invS(c)) + "의 그래프가 점 (" + num(p) + ", b)에서 만날 때, 상수 a, b의 값을 구하세요.", "a = " + F(A) + ", b = " + num(b),
      "점 (" + num(p) + ", b)는 " + invS(c) + " 위의 점 → b = " + num(c) + " ÷ " + pi(p) + " = " + num(b) + ". y = ax에 (" + num(p) + ", " + num(b) + ") 대입 → " + num(b) + " = " + ka(p, "a") + " → a = " + F(A));
  }); }
  function pr_word() {
    return pick([
      function () { var A = pick([24, 30, 36, 40, 48, 60]), r = pick([2, 3, 4, 5]), T = A * r, xs = divisors(T).filter(function (d) { return d >= 12 && d <= 80 && d !== A && T / d >= 1; }), x = pick(xs);
        return W("맞물려 돌아가는 두 톱니바퀴 A, B가 있습니다. 톱니가 " + A + "개인 A가 1분에 " + r + "바퀴 돌 때, 톱니가 x개인 B는 1분에 y바퀴 돕니다. x와 y 사이의 관계식을 구하고, x = " + x + "일 때 y의 값을 구하세요.", X(invS(T)) + ", y = " + T / x,
          "맞물린 톱니 수는 같아요: " + A + " × " + r + " = x × y → xy = " + T + " → " + invS(T) + ", x = " + x + "이면 y = " + T / x); },
      function () { var n = pick([4, 6, 8, 10, 12]), d = pick([6, 9, 10, 12, 15]), T = n * d, xs = divisors(T).filter(function (v) { return v !== n && v >= 2 && v <= 40 && T / v >= 2; }), x = pick(xs);
        return W("어떤 일을 " + n + "명이 함께 하면 " + d + "일이 걸립니다. 같은 빠르기로 x명이 함께 하면 y일이 걸린다고 할 때, x와 y 사이의 관계식을 구하고, " + x + "명이 하면 며칠이 걸리는지 구하세요.", X(invS(T)) + ", " + T / x + "일",
          "전체 일의 양은 " + n + " × " + d + " = " + T + "(명·일)로 일정 → xy = " + T + " → " + invS(T) + ", x = " + x + "이면 y = " + T / x); },
      function () { var r = pick([3, 4, 5, 6, 8]), tgt = r * ri(6, 25);
        return W("빈 물통에 1분에 " + r + " L씩 물을 넣습니다. x분 동안 넣은 물의 양을 y L라 할 때, x와 y 사이의 관계식을 구하고, " + tgt + " L를 넣는 데 걸리는 시간을 구하세요.", X("y = " + r + "x") + ", " + tgt / r + "분",
          "1분에 " + r + " L → y = " + r + "x. y = " + tgt + "이면 " + r + "x = " + tgt + " → x = " + tgt / r); },
      function () { var e = pick([12, 14, 15, 16, 18]), L = pick([5, 8, 10, 15, 20, 25, 30, 35]);
        return W("휘발유 1 L로 " + e + " km를 가는 자동차가 있습니다. 휘발유 x L로 가는 거리를 y km라 할 때, x와 y 사이의 관계식을 구하고, " + e * L + " km를 가는 데 필요한 휘발유의 양을 구하세요.", X("y = " + e + "x") + ", " + L + " L",
          "y = " + e + "x에 y = " + e * L + " → x = " + e * L + " ÷ " + e + " = " + L); },
      function () { var D = pick([60, 120, 180, 240]), xs = divisors(D).filter(function (v) { return v >= 20 && v <= 120; }), v = pick(xs);
        return W("거리가 " + D + " km인 두 지점 사이를 시속 x km로 갈 때 걸리는 시간을 y시간이라 합니다. x와 y 사이의 관계식을 구하고, 시속 " + v + " km로 갈 때 걸리는 시간을 구하세요.", X(invS(D)) + ", " + F(Q(D, v)) + "시간",
          "(시간) = (거리) ÷ (속력) → y = " + FE(D, "x") + ". x = " + v + "이면 y = " + FE(D, v) + " = " + F(Q(D, v))); }
    ])();
  }
  function pr_tri() { return retry(function () {
    var A = pick([Q(1), Q(2), Q(3), Q(1, 2), Q(3, 2), Q(2, 3), Q(-1), Q(-2), Q(-1, 2), Q(-3, 2)]), p = A[1] * ri(1, 4) * pick([1, 1, 2]), y = A[0] * p / A[1], S = Q(Math.abs(p * y), 2);
    if (pick([0, 1])) return W("정비례 관계 " + X(dirS(A)) + "의 그래프 위의 점 P의 x좌표가 " + p + "입니다. 점 P에서 x축에 내린 수선의 발을 Q라 할 때, 삼각형 POQ의 넓이를 구하세요. (단, O는 원점)", F(S),
      "P(" + p + ", " + num(y) + "), Q(" + p + ", 0) → 넓이 = " + FE(1, 2) + " × " + p + " × " + Math.abs(y) + " = " + F(S));
    var a2 = ri(1, 4), p2 = pick([2, 4, 6]), S2 = a2 * p2 * p2 / 2;
    return W("정비례 관계 y = ax (a > 0)의 그래프 위의 점 P의 x좌표가 " + p2 + "이고, 점 P에서 x축에 내린 수선의 발을 Q라 할 때 삼각형 POQ의 넓이가 " + S2 + "입니다. 상수 a의 값을 구하세요. (단, O는 원점)", "a = " + a2,
      "P(" + p2 + ", " + p2 + "a) → " + FE(1, 2) + " × " + p2 + " × " + p2 + "a = " + S2 + " → " + (p2 * p2 / 2) + "a = " + S2 + " → a = " + a2);
  }); }
  function pr_rect() {
    var a = pick([4, 6, 8, 10, 12, 15, 16, 18]), quad = pick([1, 2, 3, 4]), neg = quad === 2 || quad === 4, A = neg ? -a : a;
    return W("반비례 관계 y = " + FE("a", "x") + "의 그래프가 제" + quad + "사분면을 지나고, 그래프 위의 한 점에서 x축, y축에 각각 수선을 그어 만든 직사각형의 넓이가 " + a + "일 때, 상수 a의 값을 구하세요.", "a = " + num(A),
      "그래프 위의 점 (p, q)에서 직사각형의 넓이 = |p| × |q| = |a| = " + a + ". 제" + quad + "사분면을 지나므로 a " + (neg ? LT : GT) + " 0 → a = " + num(A));
  }
  function pr_lattice() {
    var a = pick([6, 8, 10, 12, 16, 18, 20, 24, 30, 36]) * pick([1, -1]), n = divisors(Math.abs(a)).length;
    return W("반비례 관계 " + X(invS(a)) + "의 그래프 위의 점 중에서 x좌표와 y좌표가 모두 정수인 점의 개수를 구하세요.", 2 * n + "개",
      "x는 " + Math.abs(a) + "의 약수이거나 약수에 " + M + "를 붙인 수 → " + Math.abs(a) + "의 약수 " + divisors(Math.abs(a)).join(", ") + " (" + n + "개) → 양수와 음수를 모두 세면 " + 2 * n + "개");
  }
  // 도전
  function pr_meetarea() { return retry(function () {
    var k = ri(1, 4), p = ri(1, 4), y = k * p, a = p * y, S = Q(p * y, 2);
    return W("정비례 관계 y = " + ka(k, "x") + "의 그래프와 반비례 관계 y = " + FE("a", "x") + "의 그래프가 x좌표가 " + p + "인 점 P에서 만납니다. 점 P에서 x축에 내린 수선의 발을 H라 할 때, 상수 a의 값과 삼각형 POH의 넓이를 구하세요. (단, O는 원점)",
      "a = " + a + ", 넓이 " + F(S), "P는 y = " + ka(k, "x") + " 위의 점 → P(" + p + ", " + y + "). y = " + FE("a", "x") + " 위에도 있으므로 a = " + p + " × " + y + " = " + a + ". 넓이 = " + FE(1, 2) + " × " + p + " × " + y + " = " + F(S));
  }); }
  function pr_two() { return retry(function () {
    var A = pick([Q(1), Q(2), Q(3), Q(1, 2), Q(3, 2)]), B = pick([Q(-1), Q(-2), Q(-1, 2), Q(-1, 3), Q(-3, 2)]), k = lcm(A[1], B[1]) * ri(1, 3);
    var ya = A[0] * k / A[1], yb = B[0] * k / B[1], S = Q((ya - yb) * k, 2);
    return W("두 정비례 관계 " + X(dirS(A)) + ", " + X(dirS(B)) + "의 그래프와 직선 x = " + k + jo(k, "이") + " 만나는 점을 각각 A, B라 할 때, 삼각형 AOB의 넓이를 구하세요. (단, O는 원점)", F(S),
      "A(" + k + ", " + num(ya) + "), B(" + k + ", " + num(yb) + ") → AB = " + num(ya) + " " + M + " " + pi(yb) + " = " + (ya - yb) + ", 높이(원점에서 직선 x = " + k + "까지) = " + k + " → 넓이 = " + FE(1, 2) + " × " + (ya - yb) + " × " + k + " = " + F(S));
  }); }
  function pr_chain() { return retry(function () {
    if (pick([0, 1])) { // y는 x에 반비례, z는 y에 정비례
      var a = pick([12, 18, 24, 36]), dv = divisors(a), x1 = pick(dv.slice(1, -1)), b = ri(2, 5), x2 = pick(dv), y2 = a / x2;
      if (x1 === x2) return null;
      var yy = pick(dv);
      return W("y는 x에 반비례하고, z는 y에 정비례합니다. x = " + x1 + "일 때 y = " + a / x1 + "이고, y = " + yy + "일 때 z = " + b * yy + "입니다. x = " + x2 + "일 때 z의 값을 구하세요.", "z = " + b * y2,
        "y = " + FE("a", "x") + " → a = " + x1 + " × " + a / x1 + " = " + a + ", z = by → " + b * yy + " = " + ka(yy, "b") + " → b = " + b + ". x = " + x2 + "이면 y = " + y2 + ", z = " + b + " × " + y2 + " = " + b * y2);
    }
    var c = pick([2, 3, 4]), d = pick([12, 24, 36, 48]), dv2 = divisors(d), xa = ri(1, 4), ya = c * xa; // y = cx, z = d/y
    if (d % ya) return null;
    var x2b = ri(1, 4); if (x2b === xa || d % (c * x2b)) return null;
    return W("y는 x에 정비례하고, z는 y에 반비례합니다. x = " + xa + "일 때 y = " + ya + "이고, y = " + ya + "일 때 z = " + d / ya + "입니다. x = " + x2b + "일 때 z의 값을 구하세요.", "z = " + d / (c * x2b),
      "y = ax → a = " + ya + " ÷ " + xa + " = " + c + ", z = " + FE("b", "y") + " → b = " + ya + " × " + d / ya + " = " + d + ". x = " + x2b + "이면 y = " + c * x2b + ", z = " + d + " ÷ " + c * x2b + " = " + d / (c * x2b));
  }); }
  function pr_chase() {
    var a = pick([50, 60, 70, 80]), b = a + pick([10, 20, 30]), d = b - a, t = pick([5, 10, 12, 15, 20]), D = d * t, n = pick(NAMES);
    return W(joN(n[0], "과") + " " + joN(n[1], "이") + " 같은 지점에서 동시에 출발하여 같은 방향으로 각각 분속 " + a + " m, 분속 " + b + " m로 걷습니다. 출발한 지 x분 후 두 사람 사이의 거리를 y m라 할 때, x와 y 사이의 관계식을 구하고, 두 사람 사이의 거리가 " + cm(D) + " m가 되는 것은 출발한 지 몇 분 후인지 구하세요.",
      X("y = " + d + "x") + ", " + t + "분 후", "x분 후 " + joN(n[1], "은") + " " + b + "x m, " + joN(n[0], "은") + " " + a + "x m → y = " + b + "x " + M + " " + a + "x = " + d + "x. " + d + "x = " + D + " → x = " + t);
  }
  function pr_mincount() {
    var T = pick([[2, 2], [3, 4], [4, 6], [6, 12], [5, 16]]);
    return W("반비례 관계 y = " + FE("a", "x") + " (a " + GT + " 0)의 그래프 위의 점 중에서 x좌표와 y좌표가 모두 자연수인 점이 " + T[0] + "개일 때, 가장 작은 자연수 a의 값을 구하세요.", "a = " + T[1],
      "x좌표가 자연수인 점의 개수 = a의 약수의 개수 → 약수가 " + T[0] + "개인 가장 작은 자연수는 " + T[1] + " (약수: " + divisors(T[1]).join(", ") + ")");
  }
  function pr_seg() { return retry(function () {
    var p = ri(1, 4), q = ri(3, 9), r = ri(p + 1, 8), s = ri(1, q - 1), hi = Q(q, p), lo = Q(s, r);
    if (qcmp(hi, lo) <= 0) return null;
    return W("정비례 관계 y = ax의 그래프가 두 점 A" + pt(p, q) + ", B" + pt(r, s) + jo(s, "을") + " 이은 선분 AB와 만날 때, 상수 a의 값의 범위를 구하세요.", F(lo) + " ≤ a ≤ " + F(hi),
      "점 A를 지날 때 a = " + FE(q, p) + (isInt(hi) || hi[1] !== p ? " = " + F(hi) : "") + " (가장 가파름), 점 B를 지날 때 a = " + FE(s, r) + (lo[1] !== r ? " = " + F(lo) : "") + " (가장 완만함) → " + F(lo) + " ≤ a ≤ " + F(hi));
  }); }

  /* =================================================================
     유리수와 순환소수 (중2)
     ================================================================= */
  // n/d (양수)를 소수로: { ip: 정수 부분, pre: 순환하지 않는 부분, cyc: 순환마디 }
  function expand(n, d) {
    var ip = Math.floor(n / d), r = n % d, seen = {}, digs = "";
    while (r && seen[r] === undefined) { seen[r] = digs.length; r *= 10; digs += Math.floor(r / d); r %= d; }
    if (!r) return { ip: ip, pre: digs, cyc: "" };
    return { ip: ip, pre: digs.slice(0, seen[r]), cyc: digs.slice(seen[r]) };
  }
  function dot(c) { return '<span class="rd">' + c + "</span>"; }
  function decH(o) { // 점 찍은 순환소수 HTML
    if (!o.pre && !o.cyc) return String(o.ip);
    var c = o.cyc, cs = "";
    if (c.length === 1) cs = dot(c);
    else if (c) cs = dot(c[0]) + c.slice(1, -1) + dot(c[c.length - 1]);
    return o.ip + "." + o.pre + cs;
  }
  function decLong(o, reps) { // 0.4545… 처럼 풀어 쓴 모양
    if (!o.cyc) return decH(o);
    var s = o.ip + "." + o.pre, k = 0; while ((s.length < 7 || k < 2) && k < (reps || 3)) { s += o.cyc; k++; }
    return s + "…";
  }
  function fracOfDec(ip, pre, cyc) { // 순환소수 → 분수
    var all = String(ip) + pre + cyc, front = String(ip) + pre, n = +all - +front, d = +(Array(cyc.length + 1).join("9") + Array(pre.length + 1).join("0"));
    return { q: Q(n, d), n: n, d: d, all: all, front: front };
  }
  function only25(d) { while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5; return d; }
  function randRep(maxCyc) { // 규칙에 맞는 순환소수 하나
    return retry(function () {
      var ip = pick([0, 0, 0, 1, 2, 3]), pl = pick([0, 0, 1]), cl = ri(1, maxCyc || 2), pre = "", cyc = "";
      for (var i = 0; i < pl; i++) pre += ri(0, 9);
      for (var j = 0; j < cl; j++) cyc += ri(0, 9);
      if (/^0+$/.test(cyc) || /^9+$/.test(cyc)) return null;
      if (cl === 2 && cyc[0] === cyc[1]) return null;
      if (pl && pre[pre.length - 1] === cyc[cyc.length - 1]) return null;
      if (!ip && !pl && cl === 1 && pick([0, 1])) { /* 0.ȧ 꼴도 가끔 */ }
      var o = { ip: ip, pre: pre, cyc: cyc }, f = fracOfDec(ip, pre, cyc), ch = expand(f.q[0], f.q[1]);
      if (ch.ip !== ip || ch.pre !== pre || ch.cyc !== cyc) return null; // 표준 모양인지 다시 확인
      return { o: o, f: f };
    });
  }
  function dec2frac_sol(r) {
    var f = r.f, o = r.o, k = o.pre.length, L = o.cyc.length, A = +f.all, B = +f.front;
    return "x = " + decLong(o) + "라 하면 " + pow10(k + L) + "x " + M + " " + (k ? pow10(k) + "x" : "x") + " = " + (B ? A + " " + M + " " + B + " = " : "") + f.n + " (소수점 아래가 같아져서 사라져요) → " +
      f.d + "x = " + f.n + " → x = " + FE(f.n, f.d) + (f.q[1] !== f.d ? " = " + F(f.q) : "");
  }
  var decimal = { id: "decimal", grade: "중2", name: "유리수와 순환소수", gen: function (lv) {
    if (lv) return dc_calc();
    var t = pick(["toRep", "toFrac", "toFrac", "finite", "cycle"]);
    if (t === "toRep") return retry(function () {
      var d = pick([3, 6, 7, 9, 11, 12, 15, 18, 22, 27, 30, 33, 37, 44, 45, 55, 74, 90, 99]), n = ri(1, 2 * d);
      if (gcd(n, d) !== 1 || n % d === 0) return null;
      var o = expand(n, d); if (!o.cyc || o.cyc.length > 6) return null;
      return W("다음 분수를 순환소수로 나타내고, 점을 찍어 간단히 나타내세요.<br>" + X(FE(n, d)), X(decLong(o) + " = " + decH(o)),
        n + " ÷ " + d + " = " + decLong(o) + " → 순환마디 " + o.cyc + " → " + decH(o));
    });
    if (t === "toFrac") { var r = randRep(2);
      return W("다음 순환소수를 기약분수로 나타내세요.<br>" + X(decH(r.o)), X(F(r.f.q)), dec2frac_sol(r)); }
    if (t === "finite") return retry(function () {
      var d = pick([2, 4, 5, 8, 10, 20, 25, 40, 50]) * pick([1, 1, 3, 7, 9, 11, 3]), n = ri(1, d - 1);
      if (d > 300) return null;
      var g = gcd(n, d), dd = d / g, ok = only25(dd) === 1;
      if (pick([0, 1]) && !ok && g === 1) return null;
      return W("분수 " + X(FE(n, d)) + jo(n, "을") + " 유한소수로 나타낼 수 있는지 판별하세요.", ok ? "있다" : "없다",
        (g > 1 ? "기약분수로 고치면 " + F(Q(n, d)) + ", " : "기약분수이고 ") + "분모 " + dd + (dd > 1 ? " = " + factStr(dd) : "") + " → 분모의 소인수가 " + (ok ? "2나 5뿐이므로 유한소수로 나타낼 수 있어요" : "2나 5 이외의 수(" + only25(dd) + "의 소인수)를 가지므로 유한소수로 나타낼 수 없어요"));
    });
    var r2 = randRep(3);
    return W("다음 순환소수의 순환마디를 구하세요.<br>" + X(decLong(r2.o, 3)), r2.o.cyc, "소수점 아래에서 처음으로 되풀이되는 부분: " + r2.o.cyc + " → " + decH(r2.o));
  } };
  function dc_calc() { return retry(function () {
    var a = randRep(2), b = randRep(2), op = pick(["+", M]), r = op === "+" ? qa(a.f.q, b.f.q) : qs(a.f.q, b.f.q);
    if (r[0] <= 0 || r[1] > 300) return null;
    return W("다음을 계산하여 기약분수로 나타내세요.<br>" + X(decH(a.o) + " " + op + " " + decH(b.o)), X(F(r)),
      decH(a.o) + " = " + F(a.f.q) + ", " + decH(b.o) + " = " + F(b.f.q) + " → " + F(a.f.q) + " " + op + " " + F(b.f.q) + " = " + F(r));
  }); }
  function dc_min() { return retry(function () {
    var k = pick([3, 7, 9, 11, 13, 21, 33]), two = pick([1, 2, 4, 5, 8, 10, 20, 25]), d = two * k, n = ri(1, d - 1);
    var g = gcd(n, d), dd = d / g, need = only25(dd);
    if (need === 1 || d > 400) return null;
    return W("분수 " + X(FE(n, d)) + "에 어떤 자연수 a를 곱하면 유한소수로 나타낼 수 있을 때, 가장 작은 자연수 a의 값을 구하세요.", "a = " + need,
      (g > 1 ? "기약분수로 고치면 " + F(Q(n, d)) + ", " : "") + "분모 " + dd + " = " + factStr(dd) + " → 2, 5가 아닌 소인수를 없애야 하므로 a는 " + need + "의 배수 → 가장 작은 a = " + need);
  }); }
  function dc_count() { return retry(function () {
    var k = pick([3, 7, 9, 11, 13, 21]), two = pick([2, 4, 5, 8, 10, 20, 40]), d = two * k;
    if (d > 300) return null;
    var lo = 10, hi = 99, cnt = Math.floor(hi / k) - Math.floor((lo - 1) / k);
    return W("분수 " + X(FE("x", d)) + "를 유한소수로 나타낼 수 있도록 하는 두 자리 자연수 x의 개수를 구하세요.", cnt + "개",
      d + " = " + factStr(d) + " → x가 " + k + "의 배수이면 분모의 " + k + jo(k, "이") + " 약분돼요 → 두 자리 자연수 중 " + k + "의 배수: " + k * Math.ceil(lo / k) + ", …, " + k * Math.floor(hi / k) + " → " + cnt + "개");
  }); }
  function dc_nth() { return retry(function () {
    var d = pick([7, 11, 13, 27, 37, 33, 41]), n = ri(1, d - 1); if (gcd(n, d) !== 1) return null;
    var o = expand(n, d); if (o.pre || !o.cyc) return null;
    var N = ri(20, 99), L = o.cyc.length, r = (N - 1) % L, dg = o.cyc[r];
    return W("분수 " + X(FE(n, d)) + jo(n, "을") + " 소수로 나타낼 때, 소수점 아래 " + N + "번째 자리의 숫자를 구하세요.", dg,
      FE(n, d) + " = " + decH(o) + " (순환마디 " + o.cyc + ", " + L + "개) → " + N + " = " + L + " × " + Math.floor((N - 1) / L) + " + " + (r + 1) + " → 순환마디의 " + (r + 1) + "번째 숫자 " + dg);
  }); }
  function dc_wrong() { return retry(function () {
    var b = pick([9, 11, 33, 45, 90, 99, 15, 22]), a = ri(1, b - 1); if (gcd(a, b) !== 1) return null;
    var d = pick([9, 11, 33, 45, 90, 99, 15, 22, 3, 6, 18, 27]); if (d === b || gcd(a, d) !== 1) return null;
    var e = ri(1, b - 1); if (e === a || gcd(e, b) !== 1) return null;
    var oX = expand(a, d), oY = expand(e, b), oA = expand(a, b);
    if (!oX.cyc || !oY.cyc || !oA.cyc || oX.cyc.length > 4 || oY.cyc.length > 4 || oA.cyc.length > 4) return null;
    var n = pick(NAMES);
    return W("어떤 기약분수를 소수로 나타내는데 " + joN(n[0], "은") + " 분모를 잘못 보아서 " + X(decH(oX)) + joE(decH(oX), "으로") + " 나타내었고, " + joN(n[1], "은") + " 분자를 잘못 보아서 " + X(decH(oY)) + joE(decH(oY), "으로") + " 나타내었습니다. 처음 기약분수를 순환소수로 나타내세요.", X(decH(oA)),
      n[0] + ": " + decH(oX) + " = " + F(Q(a, d)) + " → 분자는 " + a + ", " + n[1] + ": " + decH(oY) + " = " + F(Q(e, b)) + " → 분모는 " + b + " → 처음 분수 " + FE(a, b) + " = " + decH(oA));
  }); }
  function dc_eq() { return retry(function () {
    var A = randRep(1), B = randRep(1), x = nz(-6, 6), C = qa(qm(A.f.q, Q(x)), B.f.q);
    if (C[0] <= 0 || A.o.ip > 1 || B.o.ip > 2) return null;
    var oC = expand(C[0], C[1]); if (oC.cyc.length > 3) return null;
    return W("다음 방정식을 푸세요.<br>" + X(decH(A.o) + "x + " + decH(B.o) + " = " + decH(oC)), "x = " + num(x),
      "분수로 고치면 " + F(A.f.q) + "x + " + F(B.f.q) + " = " + F(C) + " → " + F(A.f.q) + "x = " + F(qs(C, B.f.q)) + " → x = " + num(x));
  }); }
  function dc_mulnat() {
    var r = randRep(2);
    return W("순환소수 " + X(decH(r.o)) + "에 자연수 a를 곱하여 자연수가 되게 할 때, 가장 작은 a의 값을 구하세요.", "a = " + r.f.q[1],
      decH(r.o) + " = " + F(r.f.q) + " → 자연수가 되려면 a는 " + r.f.q[1] + "의 배수 → 가장 작은 a = " + r.f.q[1]);
  }
  // 도전
  function dc_two() { return retry(function () {
    var k = pick([3, 7, 9, 11, 21]), two = pick([2, 4, 5, 8, 10, 20, 25, 50]), D = two * k;
    if (D > 400) return null;
    var c = pick([1, 3, 7, 9, 11, 13]), sols = [];
    for (var a = 10; a <= 99; a++) if (a % k === 0) { var q = Q(a, D); if (q[0] === c) sols.push([a, q[1]]); }
    if (sols.length !== 1) return null;
    return W("분수 " + X(FE("a", D)) + "는 유한소수로 나타낼 수 있고, 기약분수로 나타내면 " + X(FE(c, "b")) + "입니다. a가 두 자리 자연수일 때, a + b의 값을 구하세요.", String(sols[0][0] + sols[0][1]),
      D + " = " + factStr(D) + " → a는 " + k + "의 배수. 약분했을 때 분자가 " + c + jo(c, "이") + " 되는 두 자리 수는 a = " + sols[0][0] + " → " + FE(sols[0][0], D) + " = " + FE(c, sols[0][1]) + " → a + b = " + (sols[0][0] + sols[0][1]));
  }); }
  function dc_both() { return retry(function () {
    var A = pick([30, 42, 60, 66, 70, 84, 90, 105, 110, 126, 132, 140, 150, 210]), B = pick([30, 42, 60, 66, 70, 84, 90, 105, 110, 126, 132, 140, 150, 210]);
    if (A === B) return null;
    var ka = only25(A), kb = only25(B), L = lcm(ka, kb), N = pick([100, 150, 200]);
    if (ka === 1 || kb === 1 || L === ka && L === kb || N / L < 2) return null;
    var cnt = Math.floor(N / L);
    return W("두 분수 " + X(FE("x", A)) + ", " + X(FE("x", B)) + "를 모두 유한소수로 나타낼 수 있도록 하는 " + N + " 이하의 자연수 x의 개수를 구하세요.", cnt + "개",
      A + " = " + factStr(A) + " → x는 " + ka + "의 배수, " + B + " = " + factStr(B) + " → x는 " + kb + "의 배수 → x는 " + L + "의 배수 → " + N + " 이하에 " + cnt + "개");
  }); }
  function dc_sum() { return retry(function () {
    var d = pick([7, 11, 13, 27, 37, 33]), n = ri(1, d - 1); if (gcd(n, d) !== 1) return null;
    var o = expand(n, d); if (o.pre || !o.cyc || o.cyc.length < 2) return null;
    var N = ri(15, 60), L = o.cyc.length, full = Math.floor(N / L), rest = N % L, cs = o.cyc.split("").reduce(function (s, c) { return s + +c; }, 0), part = o.cyc.slice(0, rest).split("").reduce(function (s, c) { return s + +c; }, 0), tot = cs * full + part;
    return W("분수 " + X(FE(n, d)) + jo(n, "을") + " 소수로 나타낼 때, 소수점 아래 첫째 자리부터 " + N + "번째 자리까지의 숫자의 합을 구하세요.", String(tot),
      FE(n, d) + " = " + decH(o) + ", 순환마디 " + o.cyc + "의 숫자 합 " + cs + ". " + N + " = " + L + " × " + full + (rest ? " + " + rest : "") + " → " + cs + " × " + full + (rest ? " + (" + o.cyc.slice(0, rest).split("").join(" + ") + ")" : "") + " = " + tot);
  }); }
  function dc_range() { return retry(function () {
    var L = pick([Q(1, 4), Q(1, 3), Q(1, 5), Q(2, 5), Q(1, 6), Q(1, 2)]), U = pick([Q(2, 3), Q(3, 4), Q(5, 6), Q(4, 5), Q(7, 9)]);
    if (qcmp(L, U) >= 0) return null;
    var lo = pick(["<", "≤"]), hi = pick(["<", "≤"]), xs = [];
    for (var x = 1; x <= 9; x++) { var v = Q(x, 9), c1 = qcmp(L, v), c2 = qcmp(v, U); if ((lo === "<" ? c1 < 0 : c1 <= 0) && (hi === "<" ? c2 < 0 : c2 <= 0)) xs.push(x); }
    if (xs.length < 2 || xs.length > 5) return null;
    var H_ = { "<": LT, "≤": "≤" };
    return W("다음을 만족하는 한 자리 자연수 x의 값을 모두 구하세요.<br>" + X(F(L) + " " + H_[lo] + " 0." + dot("x") + " " + H_[hi] + " " + F(U)), xs.join(", "),
      "0." + dot("x") + " = " + FE("x", 9) + " → " + F(L) + " " + H_[lo] + " " + FE("x", 9) + " " + H_[hi] + " " + F(U) + " → 분모를 통분해 비교하면 x = " + xs.join(", "));
  }); }
  function dc_mistake() { return retry(function () {
    var k = ri(1, 8), n = pick([9, 10, 12, 15, 18, 20, 27, 30, 36, 45]), D = Q(k * n, 90);
    var oD = expand(D[0], D[1]); if (oD.cyc.length > 2) return null;
    return W("어떤 자연수에 0." + dot(k) + jo(k, "을") + " 곱해야 할 것을 잘못하여 0." + k + jo(k, "을") + " 곱했더니 바르게 계산한 값보다 " + X(decH(oD)) + "만큼 작아졌습니다. 어떤 자연수를 구하세요.", String(n),
      "어떤 자연수를 x라 하면 0." + dot(k) + "x " + M + " 0." + k + "x = " + decH(oD) + " → " + FE(k, 9) + "x " + M + " " + FE(k, 10) + "x = " + FE(k, 90) + "x = " + F(D) + " → x = " + n);
  }); }
  function dc_list() { return retry(function () {
    var D = pick([24, 30, 42, 60, 66, 70, 84, 110, 120, 150]), k = only25(D);
    if (k === 1) return null;
    var cnt = Math.floor((D - 1) / k);
    return W("분수 " + X(FE(1, D) + ", " + FE(2, D) + ", " + FE(3, D) + ", …, " + FE(D - 1, D)) + " 중에서 유한소수로 나타낼 수 있는 것의 개수를 구하세요.", cnt + "개",
      D + " = " + factStr(D) + " → 분자가 " + k + "의 배수이면 유한소수 → 1부터 " + (D - 1) + "까지 " + k + "의 배수는 " + cnt + "개");
  }); }

  /* =================================================================
     지수법칙과 단항식의 계산 (중2)
     ================================================================= */
  // 단항식 {c: [분자, 분모], e: {a: 2, b: 1}}
  function mo(c, e) { return { c: Array.isArray(c) ? Q(c[0], c[1]) : Q(c), e: e || {} }; }
  function mmul(A, B) { var e = {}; [A.e, B.e].forEach(function (E) { for (var k in E) e[k] = (e[k] || 0) + E[k]; }); return mo(qm(A.c, B.c), clean(e)); }
  function mdiv(A, B) { var e = {}; for (var k in A.e) e[k] = A.e[k]; for (var j in B.e) e[j] = (e[j] || 0) - B.e[j]; return mo(qd(A.c, B.c), clean(e)); }
  function mpow(A, n) { var e = {}, c = Q(1); for (var k in A.e) e[k] = A.e[k] * n; for (var i = 0; i < n; i++) c = qm(c, A.c); return mo(c, e); }
  function clean(e) { var o = {}; for (var k in e) if (e[k]) o[k] = e[k]; return o; }
  function letters(e, neg) { return Object.keys(e).sort().filter(function (k) { return neg ? e[k] < 0 : e[k] > 0; }).map(function (k) { var n = Math.abs(e[k]); return k + (n > 1 ? sup(n) : ""); }).join(""); }
  function mS(A) { // 단항식 글자로
    var pos = letters(A.e), neg = letters(A.e, true), c = A.c, s = c[0] < 0 ? M : "", ab = [Math.abs(c[0]), c[1]];
    if (!neg) {
      if (ab[1] === 1) return s + (ab[0] === 1 && pos ? "" : ab[0]) + pos;
      return s + FE(ab[0], ab[1]) + pos;
    }
    return s + FE((ab[0] === 1 && pos ? "" : ab[0]) + pos, (ab[1] === 1 ? "" : ab[1]) + neg);
  }
  function mP(A) { return A.c[0] < 0 || A.c[1] > 1 ? "(" + mS(A) + ")" : mS(A); }
  function rmono(vars, cr, er) { var e = {}; vars.forEach(function (v) { var n = ri(er[0], er[1]); if (n) e[v] = n; }); return mo(nz(-cr, cr), e); }
  var expo = { id: "expo", grade: "중2", name: "지수법칙과 단항식의 계산", gen: function (lv) {
    if (lv) return ex_mix();
    var t = pick(["law", "law", "mul", "div", "pow"]), v = pick([["x", "y"], ["a", "b"]]);
    if (t === "law") {
      var k = pick(["mul", "pow", "div", "div2", "frac"]), x = v[0], y = v[1], a = ri(2, 7), b = ri(2, 7);
      if (k === "mul") return W(SIMP + m(x + sup(a) + " × " + x + sup(b)), m(x + sup(a + b)), "곱하면 지수끼리 더해요: " + a + " + " + b + " = " + (a + b));
      if (k === "pow") return W(SIMP + m("(" + x + sup(a) + ")" + sup(b)), m(x + sup(a * b)), "거듭제곱의 거듭제곱은 지수끼리 곱해요: " + a + " × " + b + " = " + a * b);
      if (k === "div") { var big = a + b; return W(SIMP + m(x + sup(big) + " ÷ " + x + sup(a)), m(x + sup(b)), "나누면 지수끼리 빼요: " + big + " " + M + " " + a + " = " + b); }
      if (k === "div2") { var big2 = a + b; return W(SIMP + m(x + sup(a) + " ÷ " + x + sup(big2)), m(FE(1, x + sup(b))), "나누는 쪽 지수가 더 크면 " + FE(1, x + "의 (" + big2 + " " + M + " " + a + ")제곱") + " = " + FE(1, x + sup(b))); }
      var c = ri(2, 4); return W(SIMP + m("(" + FE(x + sup(a), y) + ")" + sup(c)), m(FE(x + sup(a * c), y + sup(c))), "분자, 분모를 각각 " + c + "제곱해요: " + FE(x + sup(a * c), y + sup(c)));
    }
    if (t === "mul") return retry(function () {
      var A = rmono(v, 5, [0, 3]), B = rmono(v, 5, [0, 3]); if (!letters(A.e) || !letters(B.e)) return null;
      var R = mmul(A, B);
      return W(CALC + m(mP(A) + " × " + mP(B)), m(mS(R)), "계수끼리: " + F(A.c) + " × " + P(B.c) + " = " + F(R.c) + ", 같은 문자끼리 지수를 더하면 " + mS(R));
    });
    if (t === "div") return retry(function () {
      var B = rmono(v, 4, [0, 2]), R = rmono(v, 5, [0, 3]); if (!letters(B.e) || !letters(R.e)) return null;
      var A = mmul(R, B);
      return W(CALC + m(mS(A) + " ÷ " + mP(B)), m(mS(R)), "계수끼리: " + F(A.c) + " ÷ " + P(B.c) + " = " + F(R.c) + ", 같은 문자끼리 지수를 빼면 " + mS(R));
    });
    return retry(function () {
      var A = mo(pick([-3, -2, -1, 2, 3]), (function () { var e = {}; e[v[0]] = ri(1, 3); if (pick([0, 1])) e[v[1]] = ri(1, 3); return e; })()), n = pick([2, 3]);
      var R = mpow(A, n);
      return W(CALC + m("(" + mS(A) + ")" + sup(n)), m(mS(R)), "계수 " + pi(A.c[0]) + sup(n) + " = " + num(R.c[0]) + ", 각 문자의 지수에 " + n + jo(n, "을") + " 곱하면 " + mS(R));
    });
  } };
  function ex_mix() { return retry(function () {
    var v = pick([["x", "y"], ["a", "b"]]), e0 = {}; e0[v[0]] = ri(1, 2); e0[v[1]] = ri(0, 2);
    var A = mo(pick([-2, -1, 2, 3, -3]), clean(e0)), n = pick([2, 3]);
    var B = rmono(v, 4, [0, 2]), C = rmono(v, 6, [0, 3]); if (!letters(C.e) || !letters(B.e)) return null;
    var A2 = mpow(A, n), R = mmul(mdiv(A2, C), B);
    if (!isInt(R.c) || Math.abs(R.c[0]) > 60 || letters(R.e, true) || !letters(R.e)) return null;
    return W(CALC + X("(" + mS(A) + ")" + sup(n) + " ÷ " + mP(C) + " × " + mP(B)), X(mS(R)),
      "거듭제곱 먼저: (" + mS(A) + ")" + sup(n) + " = " + mS(A2) + " → 앞에서부터 " + mS(A2) + " ÷ " + mP(C) + " = " + mS(mdiv(A2, C)) + ", × " + mP(B) + " = " + mS(R));
  }); }
  function bx(s) { return "<sup>" + s + "</sup>"; }
  function ex_box() { return retry(function () {
    var t = pick([0, 1, 2]);
    if (t === 0) {
      var a = ri(2, 4), b = pick([2, 3]), c = ri(2, 4), base = pick([-3, -2, 2, 3]), big = Math.pow(base, b), C = c * b;
      if (base < 0 && b % 2 === 0) return null; // 부호로 b가 정해지게
      return W("다음 등식을 만족하는 자연수 a, b, c에 대하여 a + b + c의 값을 구하세요.<br>" + X("(" + num(base) + "x" + bx("a") + "y" + sup(c) + ")" + bx("b") + " = " + num(big) + "x" + sup(a * b) + "y" + bx("c")), String(a + b + C),
        "계수: " + (base < 0 ? "(" + num(base) + ")" : base) + bx("b") + " = " + num(big) + " → b = " + b + ", x의 지수: a × " + b + " = " + a * b + " → a = " + a + ", y의 지수: " + c + " × " + b + " = c → c = " + C + " → a + b + c = " + (a + b + C));
    }
    if (t === 1) {
      var p = ri(2, 6), q = ri(2, 6), r = ri(2, 8), box = r - p + q;
      if (box < 1) return null;
      return W("다음 □ 안에 알맞은 자연수를 구하세요.<br>" + X("x" + bx("□") + " × x" + sup(p) + " ÷ x" + sup(q) + " = x" + sup(r)), String(box),
        "지수끼리 계산하면 □ + " + p + " " + M + " " + q + " = " + r + " → □ = " + box);
    }
    var a2 = ri(2, 5), n = ri(2, 4), b2 = ri(1, 4);
    return W("다음 등식을 만족하는 자연수 m, n의 값을 구하세요.<br>" + X("(a" + sup(a2) + "b" + bx("n") + ")" + sup(n) + " = a" + bx("m") + "b" + sup(b2 * n)).replace(bx("n") + ")" + sup(n), bx("n") + ")" + sup(n)), "m = " + a2 * n + ", n = " + b2,
      "a의 지수: " + a2 + " × " + n + " = m → m = " + a2 * n + ", b의 지수: n × " + n + " = " + b2 * n + " → n = " + b2);
  }); }
  function ex_sum() {
    return pick([
      function () { var k = pick([2, 4, 8]), n = ri(4, 12), e = k === 2 ? 1 : k === 4 ? 2 : 3, terms = []; for (var i = 0; i < k; i++) terms.push("2" + bx("x"));
        return W("다음 등식을 만족하는 자연수 x의 값을 구하세요.<br>" + X(terms.join(" + ") + " = 2" + sup(n + e)), "x = " + n,
          "2" + bx("x") + "를 " + k + "번 더하면 " + k + " × 2" + bx("x") + " = 2" + sup(e) + " × 2" + bx("x") + " = 2" + bx("x + " + e) + " → x + " + e + " = " + (n + e) + " → x = " + n); },
      function () { var n = ri(3, 10), terms = ["3" + bx("x"), "3" + bx("x"), "3" + bx("x")];
        return W("다음 등식을 만족하는 자연수 x의 값을 구하세요.<br>" + X(terms.join(" + ") + " = 3" + sup(n + 1)), "x = " + n,
          "3" + bx("x") + " + 3" + bx("x") + " + 3" + bx("x") + " = 3 × 3" + bx("x") + " = 3" + bx("x + 1") + " → x + 1 = " + (n + 1) + " → x = " + n); },
      function () { var p = ri(2, 5), r = 2 * (p + 1);
        return W("다음 등식을 만족하는 자연수 x의 값을 구하세요.<br>" + X("4" + sup(p) + " + 4" + sup(p) + " + 4" + sup(p) + " + 4" + sup(p) + " = 2" + bx("x")), "x = " + r,
          "4" + sup(p) + " × 4 = 4" + sup(p + 1) + " = (2²)" + sup(p + 1) + " = 2" + sup(r) + " → x = " + r); },
      function () { var p = ri(2, 6), r = p + 1;
        return W("다음 식을 간단히 하여 2의 거듭제곱으로 나타내세요.<br>" + X("2" + sup(p) + " + 2" + sup(p)), X("2" + sup(r)), "2" + sup(p) + " + 2" + sup(p) + " = 2 × 2" + sup(p) + " = 2" + sup(r)); }
    ])();
  }
  function digits(big) { return String(big).length; }
  function ex_digits() { return retry(function () {
    var b = ri(5, 15), a = b + ri(0, 4), t = pick([1, 1, 3, 7]);
    var rest = Math.pow(2, a - b) * t, val = BigInt(rest) * (10n ** BigInt(b)), D = digits(val);
    if (rest === 1 && t === 1 && a === b) { /* 10의 거듭제곱 */ }
    var left = (a > b ? "2" + (a - b > 1 ? sup(a - b) : "") + " × " : "") + (t > 1 ? t + " × " : "") + "(2 × 5)" + sup(b);
    return W("다음 수는 몇 자리의 자연수인지 구하세요.<br>" + X("2" + sup(a) + (t > 1 ? " × " + t : "") + " × 5" + sup(b)), D + "자리",
      "2와 5를 짝지어 10을 만들어요: " + left + " = " + rest + " × 10" + sup(b) + " → " + rest + " 뒤에 0이 " + b + "개 → " + D + "자리");
  }); }
  function ex_sub() {
    var T = pick([
      ["4" + bx("x + 1"), "4A²", "4" + bx("x + 1") + " = 4 × 4" + bx("x") + " = 4 × (2²)" + bx("x") + " = 4 × (2" + bx("x") + ")² = 4A²"],
      ["8" + bx("x"), "A³", "8" + bx("x") + " = (2³)" + bx("x") + " = (2" + bx("x") + ")³ = A³"],
      ["2" + bx("x + 3"), "8A", "2" + bx("x + 3") + " = 2" + bx("x") + " × 2³ = 8A"],
      ["2" + bx("2x + 1"), "2A²", "2" + bx("2x + 1") + " = 2 × (2" + bx("x") + ")² = 2A²"],
      ["16" + bx("x"), "A⁴", "16" + bx("x") + " = (2⁴)" + bx("x") + " = (2" + bx("x") + ")⁴ = A⁴"],
      ["4" + bx("x") + " × 2" + bx("x"), "A³", "4" + bx("x") + " × 2" + bx("x") + " = A² × A = A³"]
    ]);
    return W("2" + bx("x") + " = A일 때, " + X(T[0]) + joE(T[0], "을") + " A를 사용한 식으로 나타내세요.", X(T[1]), T[2]);
  }
  function ex_mono() { return retry(function () {
    var v = pick([["x", "y"], ["a", "b"]]), R = rmono(v, 5, [1, 3]), B = rmono(v, 4, [0, 2]); if (!letters(B.e)) return null;
    if (pick([0, 1])) { var A = mmul(R, B);
      return W("다음 □ 안에 알맞은 식을 구하세요.<br>" + X("□ × " + mP(B) + " = " + mS(A)), X(mS(R)), "□ = " + mS(A) + " ÷ " + mP(B) + " = " + mS(R)); }
    var C = rmono(v, 3, [0, 2]), Dd = mmul(mdiv(R, B), C); // R ÷ B × C = D → B = R × C ÷ D
    if (!letters(C.e) || letters(Dd.e, true) || !isInt(Dd.c)) return null;
    return W("다음 □ 안에 알맞은 식을 구하세요.<br>" + X(mS(R) + " ÷ □ × " + mP(C) + " = " + mS(Dd)), X(mS(B)), "□ = " + mS(R) + " × " + mP(C) + " ÷ " + mP(Dd) + " = " + mS(B));
  }); }
  function ex_eq() { return retry(function () {
    var T = pick([[2, 4, 2], [2, 8, 3], [3, 9, 2], [2, 16, 4], [3, 27, 3]]), x = ri(2, 7), p = ri(1, 5), k = T[2];
    // T0^(x+p) = T1^(x−q)  →  x + p = k(x − q)  →  q = (k x − x − p)/k
    var num_ = k * x - x - p; if (num_ % k !== 0) return null; var q = num_ / k; if (q <= 0 || q >= x) return null;
    return W("다음 등식을 만족하는 자연수 x의 값을 구하세요.<br>" + X(T[0] + bx("x + " + p) + " = " + T[1] + bx("x " + M + " " + q)), "x = " + x,
      T[1] + " = " + T[0] + sup(k) + "이므로 우변 = " + T[0] + bx(k + "(x " + M + " " + q + ")") + " → 밑이 같으면 지수가 같아요: x + " + p + " = " + k + "x " + M + " " + k * q + (k - 1 > 1 ? " → " + (k - 1) + "x = " + (p + k * q) : "") + " → x = " + x);
  }); }
  // 도전
  function ex_vol() { return retry(function () {
    var v = ["a", "b"], A = mo(ri(2, 4), { a: ri(1, 2), b: ri(0, 1) }), B = mo(ri(2, 3), { a: ri(0, 1), b: ri(1, 2) }), H_ = mo(ri(2, 5), { a: ri(0, 2), b: ri(1, 2) });
    var V = mmul(mmul(A, B), H_);
    if (pick([0, 1])) return W("밑면의 가로의 길이가 " + X(mS(A)) + ", 세로의 길이가 " + X(mS(B)) + "인 직육면체의 부피가 " + X(mS(V)) + "일 때, 이 직육면체의 높이를 구하세요.", X(mS(H_)),
      "(높이) = (부피) ÷ (밑넓이) = " + mS(V) + " ÷ (" + mS(A) + " × " + mS(B) + ") = " + mS(V) + " ÷ " + mS(mmul(A, B)) + " = " + mS(H_));
    var base = mo(2 * ri(1, 3), { a: ri(1, 3) }), h = mo(ri(1, 4), { a: ri(0, 1), b: ri(1, 2) }), S = mmul(mmul(base, h), mo([1, 2]));
    if (!isInt(S.c)) return null;
    return W("밑변의 길이가 " + X(mS(base)) + "인 삼각형의 넓이가 " + X(mS(S)) + "일 때, 이 삼각형의 높이를 구하세요.", X(mS(h)),
      FE(1, 2) + " × " + mS(base) + " × (높이) = " + mS(S) + " → (높이) = " + mS(S) + " × 2 ÷ " + mS(base) + " = " + mS(h));
  }); }
  function ex_digits2() { return retry(function () {
    var t = pick([0, 1]);
    if (t === 0) { var p = ri(4, 8), q = 2 * p + ri(1, 4), rest = Math.pow(5, q - 2 * p), val = BigInt(rest) * (10n ** BigInt(2 * p)), D = digits(val), ds = String(rest).split("").reduce(function (s, c) { return s + +c; }, 0);
      return W(X("4" + sup(p) + " × 5" + sup(q)) + "은 n자리의 자연수이고, 각 자리의 숫자의 합은 k입니다. n + k의 값을 구하세요.", String(D + ds),
        "4" + sup(p) + " = 2" + sup(2 * p) + " → 2" + sup(2 * p) + " × 5" + sup(q) + " = 5" + sup(q - 2 * p).replace(/^¹$/, "") + " × 10" + sup(2 * p) + " = " + rest + " × 10" + sup(2 * p) + " → n = " + D + ", k = " + ds + " → n + k = " + (D + ds)); }
    var a = ri(8, 14), b = a - ri(1, 3), c = pick([2, 3]), rest2 = Math.pow(2, a - b) * Math.pow(3, c), val2 = BigInt(rest2) * (10n ** BigInt(b)), D2 = digits(val2), ds2 = String(rest2).split("").reduce(function (s, ch) { return s + +ch; }, 0);
    return W(X("2" + sup(a) + " × 3" + sup(c) + " × 5" + sup(b)) + "은 n자리의 자연수이고, 각 자리의 숫자의 합은 k입니다. n + k의 값을 구하세요.", String(D2 + ds2),
      "2" + sup(a) + " × 3" + sup(c) + " × 5" + sup(b) + " = 2" + sup(a - b).replace(/^¹$/, "") + " × 3" + sup(c) + " × 10" + sup(b) + " = " + rest2 + " × 10" + sup(b) + " → n = " + D2 + ", k = " + ds2 + " → n + k = " + (D2 + ds2));
  }); }
  function ex_parity() {
    // 항: [부호, 밑(−1 또는 1), 지수 글자, 지수가 짝수인가(o: n이 홀수)]
    var odd = pick([0, 1]), EV = function (k) { return function (o) { return k === "even" ? true : k === "odd" ? false : k === "n" ? !o : !!o; }; };
    var forms = [
      [[1, -1, "n", EV("n")], [1, -1, "n + 1", EV("n+1")]],
      [[1, -1, "n", EV("n")], [-1, -1, "n + 1", EV("n+1")], [1, -1, "2n", EV("even")]],
      [[1, -1, "n + 2", EV("n")], [-1, -1, "2n + 1", EV("odd")], [-1, 1, "n", EV("even")]],
      [[1, -1, "n + 1", EV("n+1")], [1, -1, "2n", EV("even")], [-1, -1, "3n", EV("n")]]
    ], f = pick(forms), v = 0, expr = "", vals = [];
    f.forEach(function (t, i) {
      var pw = (t[1] < 0 ? "(" + M + "1)" : "1") + bx(t[2]), even = t[3](odd), val = t[1] < 0 ? (even ? 1 : -1) : 1;
      expr += (i ? (t[0] > 0 ? " + " : " " + M + " ") : "") + pw; v += t[0] * val;
      vals.push(t[1] < 0 ? pw + " = " + num(val) + " (" + t[2] + joE(t[2], "은") + " " + (even ? "짝수" : "홀수") + ")" : pw + " = 1");
    });
    var chain = f.map(function (t, i) { var even = t[3](odd), val = t[1] < 0 ? (even ? 1 : -1) : 1; return (i ? (t[0] > 0 ? " + " : " " + M + " ") : "") + (i && val < 0 ? "(" + num(val) + ")" : num(val)); }).join("");
    return W("n이 " + (odd ? "홀수" : "짝수") + "일 때, 다음 식의 값을 구하세요.<br>" + X(expr), num(v),
      vals.join(", ") + " → " + chain + " = " + num(v));
  }
  function ex_box2() { return retry(function () {
    var a = ri(2, 5), p = ri(2, 4), q = ri(1, 3), b = ri(1, 4), r = ri(2, 3), s = ri(2, 3); // (x^a y^p)^r ÷ (x^q y^b)^s
    var xe = a * r - q * s, ye = p * r - b * s;
    if (xe <= 0 || ye <= 0) return null;
    return W("다음 등식을 만족하는 자연수 a, b에 대하여 a + b의 값을 구하세요.<br>" + X("(x" + bx("a") + "y" + sup(p) + ")" + sup(r) + " ÷ (x" + (q > 1 ? sup(q) : "") + "y" + bx("b") + ")" + sup(s) + " = x" + sup(xe) + "y" + sup(ye)), String(a + b),
      "x의 지수: " + r + "a " + M + " " + q * s + " = " + xe + " → a = " + a + ", y의 지수: " + p * r + " " + M + " " + s + "b = " + ye + " → b = " + b + " → a + b = " + (a + b));
  }); }
  function ex_prime() { return retry(function () {
    var base = pick([12, 18, 24, 36, 48, 54, 72, 96, 108]), n = ri(2, 4), f = factorize(base), a = (f[2] || 0) * n, b = (f[3] || 0) * n;
    var ask = pick(["a + b", "a × b"]), v = ask === "a + b" ? a + b : a * b;
    return W(X(base + sup(n) + " = 2" + bx("a") + " × 3" + bx("b")) + "일 때, 자연수 a, b에 대하여 " + ask + "의 값을 구하세요.", String(v),
      base + " = " + factStr(base) + " → " + base + sup(n) + " = 2" + sup(a) + " × 3" + sup(b) + " → a = " + a + ", b = " + b + " → " + ask + " = " + v);
  }); }

  /* =================================================================
     제곱근과 근호의 계산 (중3)
     ================================================================= */
  function SQ(inner) { return '<span class="sq"><i>√</i><span>' + inner + "</span></span>"; }
  function simp(n) { var k = 1, r = n; for (var f = 2; f * f <= r; f++) while (r % (f * f) === 0) { r /= f * f; k *= f; } return [k, r]; }
  function RT(k, r) { // k√r (k 정수 또는 유리수 [n, d])
    var q = Array.isArray(k) ? Q(k[0], k[1]) : Q(k);
    if (r === 1) return F(q);
    if (q[1] === 1) return (q[0] === 1 ? "" : q[0] === -1 ? M : num(q[0])) + SQ(r);
    return (q[0] < 0 ? M : "") + FE((Math.abs(q[0]) === 1 ? "" : Math.abs(q[0])) + SQ(r), q[1]);
  }
  // 무리수 합: {r: 계수[분자,분모]}  (r=1은 유리수 부분)
  function rsum(map) {
    var keys = Object.keys(map).map(Number).sort(function (a, b) { return a - b; }), out = "";
    keys.forEach(function (r) { var c = map[r]; if (!c[0]) return; var body = RT([Math.abs(c[0]), c[1]], r); out += out ? (c[0] < 0 ? " " + M + " " : " + ") + body : (c[0] < 0 ? M : "") + body; });
    return out || "0";
  }
  function radd(map, r, c) { map[r] = map[r] ? qa(map[r], c) : c; }
  var sqrt = { id: "sqrt", grade: "중3", name: "제곱근과 근호의 계산", gen: function (lv) {
    if (lv) return sq_addsub();
    var t = pick(["root", "prop", "simp", "simp", "muldiv"]);
    if (t === "root") return pick([
      function () { var a = ri(2, 15); return W("다음을 구하세요.<br>" + m(a * a + "의 제곱근"), "±" + a, a + "² = " + a * a + ", (" + M + a + ")² = " + a * a + " → 제곱근은 " + a + "과(와) " + M + a + " → ±" + a); },
      function () { var a = ri(2, 15); return W("다음을 구하세요.<br>" + m("제곱근 " + a * a), String(a), "‘제곱근 a’는 " + SQ("a") + " (양의 제곱근만) → " + SQ(a * a) + " = " + a); },
      function () { var a = ri(1, 9), b = ri(2, 9); if (gcd(a, b) !== 1 || a === b) { a = 1; } return W("다음을 구하세요.<br>" + m(FE(a * a, b * b) + "의 제곱근"), "±" + FE(a, b), "(" + FE(a, b) + ")² = " + FE(a * a, b * b) + " → ±" + FE(a, b)); },
      function () { var a = pick([2, 3, 4, 5, 6, 7, 8, 9]); return W("다음을 구하세요.<br>" + m(SQ(a * a * a * a) + "의 제곱근"), "±" + a, SQ(a * a * a * a) + " = " + a * a + " → " + a * a + "의 제곱근은 ±" + a + " (먼저 " + SQ(a * a * a * a) + "의 값을 구해요)"); },
      function () { var a = pick([1, 2, 3, 4, 5, 6, 7, 8, 9]); return W("다음을 구하세요.<br>" + m("0." + String(a * a).padStart(2, "0") + "의 제곱근"), "±0." + a, "(0." + a + ")² = 0." + String(a * a).padStart(2, "0") + " → ±0." + a); }
    ])();
    if (t === "prop") return retry(function () {
      var a = ri(2, 9), b = ri(2, 9), c = ri(2, 9), s1 = pick([1, -1]), o1 = pick([1, -1]), o2 = pick([1, -1]);
      // (±√a)² = a,  √((−b)²) = b,  √(c²) = c
      var parts = [["(" + (s1 < 0 ? M : "") + SQ(a) + ")²", a], [SQ("(" + M + b + ")²"), b], [SQ(c * c), c]];
      var v = a + o1 * b + o2 * c;
      return W(CALC + m(parts[0][0] + (o1 > 0 ? " + " : " " + M + " ") + parts[1][0] + (o2 > 0 ? " + " : " " + M + " ") + parts[2][0]), num(v),
        "(" + (s1 < 0 ? M : "") + SQ(a) + ")² = " + a + ", " + SQ("(" + M + b + ")²") + " = " + SQ(b * b) + " = " + b + ", " + SQ(c * c) + " = " + c + " → " + a + (o1 > 0 ? " + " : " " + M + " ") + b + (o2 > 0 ? " + " : " " + M + " ") + c + " = " + num(v));
    });
    if (t === "simp") { var s = simp(pick([8, 12, 18, 20, 24, 27, 28, 32, 45, 48, 50, 54, 63, 72, 75, 80, 98, 108, 125, 147, 200]));
      var n = s[0] * s[0] * s[1];
      return W("다음 수를 a" + SQ("b") + " 꼴로 나타내세요. (단, b는 가장 작은 자연수)<br>" + m(SQ(n)), m(RT(s[0], s[1])), SQ(n) + " = " + SQ(s[0] * s[0] + " × " + s[1]) + " = " + RT(s[0], s[1])); }
    return retry(function () {
      if (pick([0, 1])) { var a = ri(1, 4), b = pick([2, 3, 5, 6, 7, 10]), c = ri(1, 4), d = pick([2, 3, 5, 6, 7, 10, 15]); if (b === d) return null;
        var s2 = simp(b * d), k = a * c * s2[0];
        return W(CALC + m(RT(a, b) + " × " + RT(c, d)), m(RT(k, s2[1])), (a === 1 ? (c === 1 ? "" : c) : c === 1 ? a : "(" + a + " × " + c + ")") + SQ(b + " × " + d) + " = " + RT(a * c, b * d) + (s2[0] > 1 ? " = " + RT(k, s2[1]) : "")); }
      var r = pick([2, 3, 5, 6]), q = ri(2, 6), A = pick([2, 3, 5]), k2 = ri(1, 3);
      return W(CALC + m(RT(k2 * q, A * r) + " ÷ " + RT(q, r)), m(RT(k2, A)), "계수끼리 " + k2 * q + " ÷ " + q + " = " + k2 + ", 근호끼리 " + SQ(A * r) + " ÷ " + SQ(r) + " = " + SQ(A) + " → " + RT(k2, A));
    });
  } };
  function sq_addsub() { return retry(function () {
    var r = pick([2, 3, 5, 6, 7]), ks = [ri(1, 4), ri(1, 4), ri(1, 4)], sg = [1, pick([1, -1]), pick([1, -1])], tot = 0, shown = [], expl = [];
    ks.forEach(function (k, i) { var n = k * k * r; shown.push((i ? (sg[i] > 0 ? " + " : " " + M + " ") : "") + SQ(n)); if (k > 1) expl.push(SQ(n) + " = " + RT(k, r)); tot += sg[i] * k; });
    if (!tot || ks[0] === ks[1] || ks[1] === ks[2] || ks[0] === ks[2]) return null;
    if (pick([0, 0, 1])) { // 분모 유리화 항 추가
      var c = r * ri(1, 3) * pick([1, 2]); if (c % r) return null; var add = c / r; tot += add;
      return W(CALC + m(shown.join("") + " + " + FE(c, SQ(r))), m(RT(tot, r)), expl.join(", ") + ", " + FE(c, SQ(r)) + " = " + FE(c + SQ(r), r) + " = " + RT(add, r) + " → " + RT(tot, r));
    }
    return W(CALC + m(shown.join("")), m(RT(tot, r)), expl.join(", ") + " → " + shown.join("").replace(/<span class="sq"><i>√<\/i><span>(\d+)<\/span><\/span>/g, function (m0, n0) { var kk = Math.round(Math.sqrt(n0 / r)); return RT(kk, r); }) + " = " + RT(tot, r));
  }); }
  function sq_abs() { return retry(function () {
    if (pick([0, 1])) {
      var neg = pick([0, 1]), k1 = ri(1, 3), k2 = pick([-4, -3, -2, 2, 3, 4]), c2 = pick([1, -1]);
      var coef = k1 + c2 * Math.abs(k2), res = neg ? -coef : coef; // √((k1 a)²) ± √((k2 a)²) = (k1 + c2|k2|)|a|
      if (!coef) return null;
      var t1 = SQ(k1 === 1 ? "a²" : "(" + k1 + "a)²"), t2 = SQ("(" + num(k2) + "a)²");
      return W("a " + (neg ? LT : GT) + " 0일 때, 다음 식을 간단히 하세요.<br>" + X(t1 + (c2 > 0 ? " + " : " " + M + " ") + t2), X(poly([[res, "a"]])),
        SQ("A²") + " = |A| → " + (k1 === 1 ? "" : k1) + "a " + (neg ? LT : GT) + " 0, " + num(k2) + "a " + ((neg ? k2 > 0 : k2 < 0) ? LT : GT) + " 0 → " + (neg ? poly([[-k1, "a"]]) : poly([[k1, "a"]])) + (c2 > 0 ? " + " : " " + M + " ") + "(" + poly([[(neg ? -1 : 1) * Math.abs(k2), "a"]]) + ") = " + poly([[res, "a"]]));
    }
    var p = nz(-4, 2), q = ri(Math.max(p + 2, 1), 6), ap = "a + " + (-p), am = "a " + M + " " + p;
    var tp = p < 0 ? ap : am;
    return W(num(p) + " " + LT + " a " + LT + " " + q + "일 때, 다음 식을 간단히 하세요.<br>" + X(SQ("(a " + M + " " + q + ")²") + " + " + SQ("(" + tp + ")²")), String(q - p),
      "a " + M + " " + q + " " + LT + " 0 → " + SQ("(a " + M + " " + q + ")²") + " = " + M + "(a " + M + " " + q + ") = " + q + " " + M + " a, " + tp + " " + GT + " 0 → " + SQ("(" + tp + ")²") + " = " + tp + " → 더하면 (" + q + " " + M + " a) + (" + tp + ") = " + (q - p));
  }); }
  function sq_nat() {
    return pick([
      function () { var r = pick([2, 3, 5, 6, 7, 10, 15]), k = ri(1, 6), n = k * k * r; return W(X(SQ(n + "x")) + "가 자연수가 되도록 하는 가장 작은 자연수 x의 값을 구하세요.", "x = " + r, n + " = " + factStr(n) + " → 지수가 모두 짝수가 되려면 x = " + r + " (" + SQ(n * r) + " = " + k * r + ")"); },
      function () { var r = pick([2, 3, 5, 6, 10]), k = pick([2, 3, 4, 6]), n = k * k * r, xs = divisors(n).filter(function (d) { return isSq(n / d); });
        return W(X(SQ(FE(n, "x"))) + jo(n, "이") + " 자연수가 되도록 하는 자연수 x의 개수를 구하세요.", xs.length + "개", FE(n, "x") + jo(n, "이") + " 제곱수가 되어야 해요 → x = " + xs.join(", ") + " → " + xs.length + "개"); },
      function () { var N = ri(20, 60), xs = []; for (var s = 1; s * s < N; s++) xs.push(N - s * s);
        return W(X(SQ(N + " " + M + " x")) + "가 자연수가 되도록 하는 자연수 x의 개수를 구하세요.", xs.length + "개", N + " " + M + " x가 " + N + "보다 작은 제곱수 1, 4, 9, …, " + Math.pow(Math.floor(Math.sqrt(N - 1)), 2) + "이어야 해요 → " + xs.length + "개"); },
      function () { var r = pick([2, 3, 5, 6, 7]), k = ri(1, 3), n = k * k * r, s = Math.ceil(Math.sqrt(n * r)) ; var t = 1; while ((n + 0) && !isSq(n + t)) t++;
        return W(X(SQ(n + " + x")) + "가 자연수가 되도록 하는 가장 작은 자연수 x의 값을 구하세요.", "x = " + t, n + "보다 큰 제곱수 중 가장 작은 수는 " + (n + t) + " → x = " + (n + t) + " " + M + " " + n + " = " + t); }
    ])();
  }
  function sq_part() { return retry(function () {
    var n = pick([2, 3, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 17, 18, 19, 20, 21, 22, 23, 24, 26, 27, 28, 29, 30, 31, 32, 33, 35, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48]), k = Math.floor(Math.sqrt(n));
    if (isSq(n)) return null;
    if (pick([0, 1])) { var ask = pick(["a + b", "a " + M + " b"]);
      return W(X(SQ(n)) + "의 정수 부분을 a, 소수 부분을 b라 할 때, " + ask + "의 값을 구하세요.", X(ask === "a + b" ? SQ(n) : rsum((function () { var o = {}; o[1] = Q(2 * k); o[n] = Q(-1); return o; })())),
        k + "² = " + k * k + " " + LT + " " + n + " " + LT + " " + (k + 1) * (k + 1) + " = " + (k + 1) + "² → a = " + k + ", b = " + SQ(n) + " " + M + " " + k + " → " + ask + " = " + (ask === "a + b" ? SQ(n) : k + " " + M + " (" + SQ(n) + " " + M + " " + k + ") = " + (2 * k) + " " + M + " " + SQ(n))); }
    var c = ri(k + 1, k + 6), v = c - Math.sqrt(n), ip = Math.floor(v), fr = {}; fr[1] = Q(c - ip); fr[n] = Q(-1);
    return W(X(c + " " + M + " " + SQ(n)) + "의 소수 부분을 구하세요.", X(rsum(fr)),
      k + " " + LT + " " + SQ(n) + " " + LT + " " + (k + 1) + " → " + (c - k - 1) + " " + LT + " " + c + " " + M + " " + SQ(n) + " " + LT + " " + (c - k) + " → 정수 부분 " + ip + ", 소수 부분 = " + (ip ? c + " " + M + " " + SQ(n) + " " + M + " " + ip + " = " + rsum(fr) : rsum(fr)));
  }); }
  function sq_count() { return retry(function () {
    var a = ri(1, 4), b = ri(a + 1, 7), lo = pick(["<", "≤"]), hi = pick(["<", "≤"]), L = a * a, U = b * b, cnt = 0;
    for (var x = 1; x <= U; x++) { var ok1 = lo === "<" ? x > L : x >= L, ok2 = hi === "<" ? x < U : x <= U; if (ok1 && ok2) cnt++; }
    var H_ = { "<": LT, "≤": "≤" };
    return W("다음을 만족하는 자연수 x의 개수를 구하세요.<br>" + X(a + " " + H_[lo] + " " + SQ("x") + " " + H_[hi] + " " + b), cnt + "개",
      "각 변을 제곱하면 " + L + " " + H_[lo] + " x " + H_[hi] + " " + U + " → x = " + (lo === "<" ? L + 1 : L) + ", …, " + (hi === "<" ? U - 1 : U) + " → " + cnt + "개");
  }); }
  function sq_rat() { return retry(function () {
    var r = pick([2, 3, 5, 6]), terms = [], mp = {}, expl = [];
    var a = ri(2, 6), A = a * a * r; terms.push(SQ(A)); radd(mp, r, Q(a)); expl.push(SQ(A) + " = " + RT(a, r));
    var c = r * ri(1, 4), cd = pick([1, -1]); terms.push((cd > 0 ? " + " : " " + M + " ") + FE(c, SQ(r))); radd(mp, r, Q(cd * c / r)); expl.push(FE(c, SQ(r)) + " = " + RT(c / r, r));
    var b = ri(1, 3), B = b * b * r, cb = pick([1, -1]); terms.push((cb > 0 ? " + " : " " + M + " ") + SQ(B)); radd(mp, r, Q(cb * b)); expl.push(SQ(B) + " = " + RT(b, r));
    if (!mp[r][0]) return null;
    return W(CALC + X(terms.join("")), X(rsum(mp)), expl.join(", ") + " → " + rsum(mp));
  }); }
  function sq_dist() { return retry(function () {
    var r1 = pick([2, 3, 5]), r2 = pick([3, 6, 2, 10]), a = ri(1, 3), b = nz(-3, 3); if (r1 === r2) return null;
    // √r1 (a√r1 + b√r2) + c√(k²·r1r2)
    var prod = simp(r1 * r2), mp = {}; radd(mp, 1, Q(a * r1)); radd(mp, prod[1], Q(b * prod[0]));
    var k = ri(1, 3), cc = pick([1, -1]), extra = k * k * prod[1]; radd(mp, prod[1], Q(cc * k));
    if (!mp[prod[1]][0] || prod[1] === 1) return null;
    return W(CALC + X(SQ(r1) + "(" + RT(a, r1) + (b < 0 ? " " + M + " " : " + ") + RT(Math.abs(b), r2) + ")" + (cc > 0 ? " + " : " " + M + " ") + SQ(extra)), X(rsum(mp)),
      "분배법칙: " + SQ(r1) + " × " + RT(a, r1) + " = " + a * r1 + ", " + SQ(r1) + " × " + (b < 0 ? "(" + RT(b, r2) + ")" : RT(b, r2)) + " = " + RT(b, r1 * r2) + (prod[0] > 1 ? " = " + RT(b * prod[0], prod[1]) : "") + (k > 1 ? ", " + SQ(extra) + " = " + RT(k, prod[1]) : "") + " → " + rsum(mp));
  }); }
  function sq_ab() { return retry(function () {
    var s = ri(1, 4), i = pick([0, 1]), j = pick([0, 1]); if (!i && !j) return null;
    var core = Math.pow(2, i) * Math.pow(3, j), ab = (i ? "a" : "") + (j ? "b" : ""), rts = (i ? SQ(2) : "") + (j ? SQ(3) : "");
    if (pick([0, 1])) { // √(core·s²·100) = 10s√core
      var n2 = core * s * s * 100, k = 10 * s;
      return W(X(SQ(2) + " = a, " + SQ(3) + " = b") + "일 때, " + X(SQ(n2)) + jo(n2, "을") + " a, b를 사용한 식으로 나타내세요.", X(k + ab),
        SQ(n2) + " = " + SQ(k * k + " × " + core) + " = " + k + SQ(core) + (core === 6 ? " = " + k + rts : "") + " = " + k + ab);
    }
    var n = core * s * s; if (s === 1 && core !== 6) return null;
    return W(X(SQ(2) + " = a, " + SQ(3) + " = b") + "일 때, " + X(SQ(n)) + jo(n, "을") + " a, b를 사용한 식으로 나타내세요.", X((s > 1 ? s : "") + ab),
      SQ(n) + " = " + (s > 1 ? SQ(s * s + " × " + core) + " = " : "") + (s > 1 ? s : "") + (core === 6 || s === 1 ? rts : SQ(core)) + " = " + (s > 1 ? s : "") + ab);
  }); }
  // 도전
  function sq_fracval() { return retry(function () {
    var n = pick([2, 3, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 17, 18, 19, 20, 22, 23, 24]), k = Math.floor(Math.sqrt(n)); if (isSq(n)) return null;
    var t = pick([0, 1]);
    if (t === 0) return W(X(SQ(n)) + "의 소수 부분을 a라 할 때, " + X("a(a + " + 2 * k + ")") + "의 값을 구하세요.", String(n - k * k),
      "a = " + SQ(n) + " " + M + " " + k + " → a + " + 2 * k + " = " + SQ(n) + " + " + k + " → (" + SQ(n) + " " + M + " " + k + ")(" + SQ(n) + " + " + k + ") = " + n + " " + M + " " + k * k + " = " + (n - k * k));
    return W(X(SQ(n)) + "의 소수 부분을 a라 할 때, " + X("(a + " + k + ")²") + "의 값을 구하세요.", String(n), "a = " + SQ(n) + " " + M + " " + k + " → a + " + k + " = " + SQ(n) + " → (" + SQ(n) + ")² = " + n);
  }); }
  function sq_int() { return retry(function () {
    var N = ri(40, 150), sqs = []; for (var s = 0; s * s <= N - 1; s++) sqs.push(s * s); // N − x = s² ≥ 0, x ≥ 1 → s² ≤ N−1
    var maxX = N - 0, minX = N - sqs[sqs.length - 1];
    return W(X(SQ(N + " " + M + " x")) + "가 정수가 되도록 하는 자연수 x 중에서 가장 큰 수와 가장 작은 수의 합을 구하세요.", String(maxX + minX),
      N + " " + M + " x는 0 또는 제곱수(0도 정수!) → x가 가장 클 때 " + N + " " + M + " x = 0 → x = " + maxX + ", 가장 작을 때 " + N + " " + M + " x = " + sqs[sqs.length - 1] + " → x = " + minX + " → 합 " + (maxX + minX));
  }); }
  function sq_order() { return retry(function () {
    var items = shuffle([0, 1, 2]).map(function () { return null; }), vals = [];
    var cands = [];
    for (var t = 0; t < 3; t++) { var k = ri(1, 4), r = pick([2, 3, 5, 6, 7]), form = pick(["kr", "plain"]); var v = form === "kr" ? k * k * r : ri(5, 50); cands.push({ s: form === "kr" ? RT(k, r) : SQ(v), sq: v }); }
    var sqv = cands.map(function (c) { return c.sq; }); if (new Set(sqv).size < 3 || cands.some(function (c) { return isSq(c.sq); })) return null;
    var names = ["A", "B", "C"], ord = [0, 1, 2].sort(function (a, b) { return cands[b].sq - cands[a].sq; });
    return W("세 수 " + X(names.map(function (n, i) { return n + " = " + cands[i].s; }).join(", ")) + "의 크기를 비교하여 큰 수부터 차례로 쓰세요.", ord.map(function (i) { return names[i]; }).join(" " + GT + " "),
      "모두 근호 안으로 넣으면 " + names.map(function (n, i) { return n + " = " + SQ(cands[i].sq); }).join(", ") + " → " + ord.map(function (i) { return names[i]; }).join(" " + GT + " "));
  }); }
  function sq_absab() { return retry(function () {
    var sa = pick([1, -1]), sb = -sa, C = [[1, 0], [0, 1], [1, -1], [-1, 1], [2, 0], [0, 3], [3, 0], [0, 2], [2, -1], [1, -2], [-1, 2]];
    var L = shuffle(C).slice(0, 3), sg = [1, pick([1, -1]), pick([1, -1])], ca = 0, cb = 0, shown = "", ex = [], comb = "";
    var lin2 = function (x, y) { return poly([[x, "a"], [y, "b"]]); };
    L.forEach(function (t, i) {
      var sgn = Math.sign(t[0] * sa + t[1] * sb) || Math.sign(t[0] * sa) || Math.sign(t[1] * sb); // 부호가 확실한 것만 후보
      var mono = !t[0] || !t[1], k = Math.abs(t[0] || t[1]), lt = mono ? (t[0] ? "a" : "b") : "";
      var rad = mono ? SQ((k === 1 ? "" : k * k) + lt + "²") : SQ("(" + lin2(t[0], t[1]) + ")²");
      var v = [sgn * t[0], sgn * t[1]], vs = lin2(v[0], v[1]);
      shown += (i ? (sg[i] > 0 ? " + " : " " + M + " ") : "") + rad;
      ex.push(rad + " = " + (mono ? "|" + (k === 1 ? "" : k) + lt + "|" : "|" + lin2(t[0], t[1]) + "|") + " = " + vs);
      comb += (i ? (sg[i] > 0 ? " + " : " " + M + " ") : "") + (i && (v[0] < 0 || (!v[0] && v[1] < 0) || (v[0] && v[1])) ? "(" + vs + ")" : vs);
      ca += sg[i] * v[0]; cb += sg[i] * v[1];
    });
    if (!ca && !cb) return null;
    var cond = "a " + (sa > 0 ? GT : LT) + " 0, b " + (sb > 0 ? GT : LT) + " 0";
    return W(cond + "일 때, 다음 식을 간단히 하세요.<br>" + X(shown), X(lin2(ca, cb)),
      cond + "이므로 " + ex.join(", ") + " → " + comb + " = " + lin2(ca, cb));
  }); }
  function sq_ratcond() { return retry(function () {
    var r = pick([2, 3, 5, 6, 7]), c = ri(1, 4), d = ri(1, 3), s = ri(1, 3), sgn = pick([1, -1]);
    // √r(c√r − a) + sgn·d·√(s² r)·… : 결과 = c r − a√r + sgn·d·s√r → 유리수 ⇔ a = sgn·d·s
    var a = sgn * d * s, rat = c * r;
    var extra = d * s * s * r; // (d/s)·... 대신 6/√3 꼴: d·s·r / √r = d·s√r
    var term2 = (sgn > 0 ? " + " : " " + M + " ") + FE(d * s * r, SQ(r));
    return W("다음 식을 계산한 결과가 유리수가 되도록 하는 유리수 a의 값을 구하세요.<br>" + X(SQ(r) + "(" + RT(c, r) + " " + M + " a)" + term2), "a = " + num(a),
      SQ(r) + "(" + RT(c, r) + " " + M + " a) = " + rat + " " + M + " a" + SQ(r) + ", " + FE(d * s * r, SQ(r)) + " = " + RT(d * s, r) + " → " + rat + " + (" + num(sgn * d * s) + " " + M + " a)" + SQ(r) + " → 유리수가 되려면 " + num(sgn * d * s) + " " + M + " a = 0 → a = " + num(a));
  }); }
  function sq_irr() {
    var N = pick([20, 30, 40, 50, 60, 80, 100]), k = Math.floor(Math.sqrt(N));
    return W(X(SQ(1) + ", " + SQ(2) + ", " + SQ(3) + ", …, " + SQ(N)) + " 중에서 무리수의 개수를 구하세요.", (N - k) + "개",
      "근호 안이 제곱수 1, 4, 9, …, " + k * k + "인 " + k + "개는 유리수(자연수) → " + N + " " + M + " " + k + " = " + (N - k) + "개");
  }

  /* =================================================================
     곱셈 공식 (중3)
     ================================================================= */
  // 다항식: {"i,j": 계수} (x^i y^j)
  function pm(terms) { var o = {}; terms.forEach(function (t) { var k = t[1] + "," + t[2]; o[k] = (o[k] || 0) + t[0]; }); return o; }
  function pmul(A, B) { var o = {}; for (var a in A) for (var b in B) { var ia = a.split(",").map(Number), ib = b.split(",").map(Number), k = (ia[0] + ib[0]) + "," + (ia[1] + ib[1]); o[k] = (o[k] || 0) + A[a] * B[b]; } return o; }
  function padd(A, B, s) { var o = {}, k; for (k in A) o[k] = A[k]; for (k in B) o[k] = (o[k] || 0) + (s || 1) * B[k]; return o; }
  function pS(A, vx, vy) {
    vx = vx || "x"; vy = vy || "y";
    var ks = Object.keys(A).filter(function (k) { return A[k]; }).sort(function (a, b) { var p = a.split(",").map(Number), q = b.split(",").map(Number); return (q[0] + q[1]) - (p[0] + p[1]) || q[0] - p[0]; });
    return poly(ks.map(function (k) { var e = k.split(",").map(Number), v = (e[0] ? vx + (e[0] > 1 ? sup(e[0]) : "") : "") + (e[1] ? vy + (e[1] > 1 ? sup(e[1]) : "") : ""); return [A[k], v]; }));
  }
  function L1(a, b, c) { return pm([[a, 1, 0], [b, 0, 1], [c || 0, 0, 0]]); } // ax + by + c
  function LS(a, b, c) { return pS(L1(a, b, c)); }
  var mult = { id: "mult", grade: "중3", name: "곱셈 공식", gen: function (lv) {
    if (lv) return mu_two();
    var t = pick(["xab", "ax", "sq", "sq2", "diff"]);
    var EXP = "다음 식을 전개하세요.<br>";
    if (t === "xab") { var a = nz(-9, 9), b = nz(-9, 9), R = pmul(L1(1, 0, a), L1(1, 0, b));
      return W(EXP + m("(" + LS(1, 0, a) + ")(" + LS(1, 0, b) + ")"), m(pS(R)), "(x + a)(x + b) = x² + (a + b)x + ab → a + b = " + num(a + b) + ", ab = " + num(a * b)); }
    if (t === "ax") return retry(function () { var a = nz(-5, 5), b = nz(-7, 7), c = nz(-5, 5), d = nz(-7, 7); if (Math.abs(a) === 1 && Math.abs(c) === 1) return null; var R = pmul(L1(a, 0, b), L1(c, 0, d));
      return W(EXP + m("(" + LS(a, 0, b) + ")(" + LS(c, 0, d) + ")"), m(pS(R)), "(ax + b)(cx + d) = acx² + (ad + bc)x + bd → " + num(a * c) + "x² + (" + num(a * d) + sc(b * c) + ")x" + sc(b * d) + " = " + pS(R)); });
    if (t === "sq") { var a2 = nz(-9, 9), R2 = pmul(L1(1, 0, a2), L1(1, 0, a2));
      return W(EXP + m("(" + LS(1, 0, a2) + ")²"), m(pS(R2)), "(x ± a)² = x² ± 2ax + a² → 2 × " + pi(a2) + " = " + num(2 * a2) + ", " + pi(a2) + "² = " + a2 * a2); }
    if (t === "sq2") return retry(function () { var a = nz(-4, 4), b = nz(-5, 5); if (Math.abs(a) === 1 && Math.abs(b) === 1) return null; var R = pmul(L1(a, b), L1(a, b));
      return W(EXP + m("(" + LS(a, b) + ")²"), m(pS(R)), "(a + b)² = a² + 2ab + b² → " + (a === 1 ? "x²" : "(" + poly([[a, "x"]]) + ")²") + " + 2 × " + poly([[a, "x"]]).replace(/^(−.*)$/, "($1)") + " × " + poly([[b, "y"]]).replace(/^(−.*)$/, "($1)") + " + " + (Math.abs(b) === 1 ? "y²" : "(" + poly([[b, "y"]]) + ")²") + " = " + pS(R)); });
    return retry(function () { var a = ri(1, 5), b = ri(1, 9), y = pick([0, 1]);
      var A1 = y ? L1(a, b) : L1(a, 0, b), A2 = y ? L1(a, -b) : L1(a, 0, -b), R = pmul(A1, A2);
      return W(EXP + m("(" + pS(A1) + ")(" + pS(A2) + ")"), m(pS(R)), "(a + b)(a − b) = a² − b² → " + (a === 1 ? "x²" : "(" + poly([[a, "x"]]) + ")²") + " " + M + " " + (y ? "(" + poly([[b, "y"]]) + ")²" : b + "²") + " = " + pS(R)); });
  } };
  function mu_two() { return retry(function () {
    var a = nz(-5, 5), b = nz(-5, 5), c = nz(-5, 5), k = pick([1, 2, 3, -1, -2]);
    var A = pmul(L1(1, 0, a), L1(1, 0, a)), B = pmul(L1(1, 0, b), L1(1, 0, c)), R = padd(A, B, -k);
    if (!R["1,0"] && !R["0,0"] && !R["2,0"]) return null;
    var kk = k === 1 ? "" : k === -1 ? "" : num(Math.abs(k));
    return W(SIMP + X("(" + LS(1, 0, a) + ")² " + (k > 0 ? M : "+") + " " + kk + "(" + LS(1, 0, b) + ")(" + LS(1, 0, c) + ")"), X(pS(R)),
      "(" + LS(1, 0, a) + ")² = " + pS(A) + ", (" + LS(1, 0, b) + ")(" + LS(1, 0, c) + ") = " + pS(B) + " → " + pS(A) + " " + (k > 0 ? M : "+") + " " + kk + "(" + pS(B) + ") = " + pS(R));
  }); }
  function mu_coef() { return retry(function () {
    if (pick([0, 1])) {
      var a = nz(-7, 7), p = nz(-7, 7), b = a + p, c = a * p; if (!b) return null;
      return W("다음 등식을 만족하는 상수 a, b의 값을 구하세요.<br>" + X("(x + a)(" + px(p) + ") = x² + bx" + sc(c)), "a = " + num(a) + ", b = " + num(b),
        "좌변을 전개하면 x² + (a" + sc(p) + ")x" + (p < 0 ? " " + M + " " + ka(-p, "a") : " + " + ka(p, "a")) + " → 상수항: " + ka(p, "a") + " = " + num(c) + (p === 1 ? "" : " → a = " + num(a)) + ", x의 계수: b = " + num(a) + sc(p) + " = " + num(b));
    }
    var A = pick([2, 3]), C = pick([1, 2, 3]), b = nz(-5, 5), d = nz(-5, 5); // (Ax + b)(Cx + d)
    var x2 = A * C, x1 = A * d + b * C, x0 = b * d; if (!x1) return null;
    return W("다음 등식을 만족하는 상수 a, b, c에 대하여 a + b + c의 값을 구하세요.<br>" + X("(" + A + "x + a)(bx" + sc(d) + ") = " + x2 + "x² + cx" + sc(x0)), num(b + C + x1),
      "x²의 계수: " + A + "b = " + x2 + " → b = " + C + ", 상수항: " + ka(d, "a") + " = " + num(x0) + (d === 1 ? "" : " → a = " + num(b)) + ", x의 계수: c = " + A + " × " + pi(d) + " + " + pi(b) + " × " + C + " = " + num(x1) + " → a + b + c = " + num(b + C + x1));
  }); }
  function mu_num() {
    return pick([
      function () { var n = pick([98, 99, 101, 102, 103, 97, 198, 201, 49, 51, 999, 1002]), base = Math.round(n / 50) * 50; if (base === 0) base = 50; var d = n - base;
        return W("곱셈 공식을 이용하여 다음을 계산하세요.<br>" + m(n + "²"), cm(n * n), n + "² = (" + base + (d < 0 ? " " + M + " " + -d : " + " + d) + ")² = " + cm(base * base) + (d < 0 ? " " + M + " " : " + ") + cm(Math.abs(2 * base * d)) + " + " + d * d + " = " + cm(n * n)); },
      function () { var base = pick([50, 100, 200, 1000, 30, 40, 70]), d = ri(1, 4);
        return W("곱셈 공식을 이용하여 다음을 계산하세요.<br>" + m((base + d) + " × " + (base - d)), cm((base + d) * (base - d)), "(" + base + " + " + d + ")(" + base + " " + M + " " + d + ") = " + base + "² " + M + " " + d + "² = " + cm(base * base) + " " + M + " " + d * d + " = " + cm((base + d) * (base - d))); },
      function () { var base = pick([100, 50, 200]), a = ri(1, 5), b = ri(1, 5); if (a === b) b = a + 1;
        return W("곱셈 공식을 이용하여 다음을 계산하세요.<br>" + m((base + a) + " × " + (base + b)), cm((base + a) * (base + b)), "(" + base + " + " + a + ")(" + base + " + " + b + ") = " + base + "² + (" + a + " + " + b + ") × " + base + " + " + a * b + " = " + cm((base + a) * (base + b))); }
    ])();
  }
  function mu_val() { return retry(function () {
    var x = nz(-6, 8), y = nz(-6, 8); if (x === y) return null;
    var s = x + y, p = x * y, t = pick([0, 1, 2]);
    if (t === 0) return W("x + y = " + num(s) + ", xy = " + num(p) + "일 때, " + X("x² + y²") + "의 값을 구하세요.", String(x * x + y * y), "x² + y² = (x + y)² " + M + " 2xy = " + pi(s) + "² " + M + " 2 × " + pi(p) + " = " + (x * x + y * y));
    if (t === 1) return W("x + y = " + num(s) + ", xy = " + num(p) + "일 때, " + X("(x " + M + " y)²") + "의 값을 구하세요.", String((x - y) * (x - y)), "(x " + M + " y)² = (x + y)² " + M + " 4xy = " + pi(s) + "² " + M + " 4 × " + pi(p) + " = " + (x - y) * (x - y));
    return W("x " + M + " y = " + num(x - y) + ", xy = " + num(p) + "일 때, " + X("x² + y²") + "의 값을 구하세요.", String(x * x + y * y), "x² + y² = (x " + M + " y)² + 2xy = " + pi(x - y) + "² + 2 × " + pi(p) + " = " + (x * x + y * y));
  }); }
  function mu_inv() {
    var k = ri(2, 7), t = pick([0, 1, 2]);
    if (t === 0) return W("x + " + FE(1, "x") + " = " + k + "일 때, " + X("x² + " + FE(1, "x²")) + "의 값을 구하세요.", String(k * k - 2), "x² + " + FE(1, "x²") + " = (x + " + FE(1, "x") + ")² " + M + " 2 = " + k + "² " + M + " 2 = " + (k * k - 2));
    if (t === 1) return W("x " + M + " " + FE(1, "x") + " = " + k + "일 때, " + X("x² + " + FE(1, "x²")) + "의 값을 구하세요.", String(k * k + 2), "x² + " + FE(1, "x²") + " = (x " + M + " " + FE(1, "x") + ")² + 2 = " + k + "² + 2 = " + (k * k + 2));
    return W("x + " + FE(1, "x") + " = " + k + "일 때, " + X("(x " + M + " " + FE(1, "x") + ")²") + "의 값을 구하세요.", String(k * k - 4), "(x " + M + " " + FE(1, "x") + ")² = (x + " + FE(1, "x") + ")² " + M + " 4 = " + k + "² " + M + " 4 = " + (k * k - 4));
  }
  function mu_term() { return retry(function () {
    var p = nz(-3, 3), q = nz(-4, 4), c = nz(-3, 3), d = nz(-3, 3), e = nz(-4, 4);
    if (c === 1 && d === p && e === q) return null;
    var A = L1(1, p, q), B = L1(c, d, e), R = pmul(A, B), ask = pick([["xy", "1,1"], ["x", "1,0"], ["y", "0,1"]]), v = R[ask[1]] || 0;
    if (!v) return null;
    var tA = [[1, "x"], [p, "y"], [q, ""]], tB = [[c, "x"], [d, "y"], [e, ""]], pairs = { xy: [[0, 1], [1, 0]], x: [[0, 2], [2, 0]], y: [[1, 2], [2, 1]] }[ask[0]];
    var wr = function (t) { var s2 = ka(t[0], t[1]); return t[0] < 0 ? "(" + s2 + ")" : s2; };
    var prods = pairs.map(function (ij) { return wr(tA[ij[0]]) + " × " + wr(tB[ij[1]]); }).join(" + ");
    var terms = pairs.map(function (ij) { return [tA[ij[0]][0] * tB[ij[1]][0], ask[0]]; });
    return W("다음 식을 전개한 식에서 " + ask[0] + "의 계수를 구하세요.<br>" + X("(" + pS(A) + ")(" + pS(B) + ")"), num(v),
      ask[0] + "항이 나오는 곱만 모으면 " + prods + " = " + poly(terms) + " = " + ka(v, ask[0]) + " → " + ask[0] + "의 계수 " + num(v));
  }); }
  function mu_area() {
    return pick([
      function () { var a = ri(2, 4), b = ri(1, 5), c = ri(1, 3), d = -ri(1, 3), R = pmul(L1(a, 0, b), L1(c, 0, d));
        return W("가로의 길이가 (" + LS(a, 0, b) + "), 세로의 길이가 (" + LS(c, 0, d) + ")인 직사각형의 넓이를 식으로 나타내세요.", X(pS(R)), "(" + LS(a, 0, b) + ")(" + LS(c, 0, d) + ") = " + pS(R)); },
      function () { var a = ri(2, 4), b = ri(2, 6), p = ri(1, 4), q = ri(1, 3), R = pmul(L1(a, 0, b + p), L1(a, 0, b - q));
        return W("한 변의 길이가 (" + LS(a, 0, b) + ")인 정사각형의 가로의 길이를 " + p + "만큼 늘이고, 세로의 길이를 " + q + "만큼 줄여서 만든 직사각형의 넓이를 식으로 나타내세요.", X(pS(R)), "가로 " + LS(a, 0, b + p) + ", 세로 " + LS(a, 0, b - q) + " → (" + LS(a, 0, b + p) + ")(" + LS(a, 0, b - q) + ") = " + pS(R)); }
    ])();
  }
  function mu_root() { return retry(function () {
    var t = pick([0, 1, 2]);
    if (t === 0) { var a = pick([2, 3, 5, 6, 7, 10]), b = ri(1, 3); if (b * b === a) return null;
      return W(CALC + X("(" + SQ(a) + " + " + b + ")(" + SQ(a) + " " + M + " " + b + ")"), num(a - b * b), "(a + b)(a − b) = a² − b² → (" + SQ(a) + ")² " + M + " " + b + "² = " + a + " " + M + " " + b * b + " = " + num(a - b * b)); }
    if (t === 1) { var k = ri(1, 3), r = pick([2, 3, 5]), c = ri(1, 3), s = pick([1, -1]); var mp = {}; radd(mp, 1, Q(k * k * r + c * c)); radd(mp, r, Q(2 * k * c * s));
      return W(CALC + X("(" + RT(k, r) + (s > 0 ? " + " : " " + M + " ") + c + ")²"), X(rsum(mp)), "(" + RT(k, r) + ")² " + (s > 0 ? "+" : M) + " 2 × " + RT(k, r) + " × " + c + " + " + c + "² = " + k * k * r + (s > 0 ? " + " : " " + M + " ") + RT(2 * k * c, r) + " + " + c * c + " = " + rsum(mp)); }
    var a2 = pick([3, 5, 6, 7, 10, 11]), b2 = pick([2, 3, 5, 6]); if (a2 <= b2) return null; var dd = a2 - b2, mp2 = {}; radd(mp2, a2, Q(1, dd)); radd(mp2, b2, Q(1, dd));
    return W("다음 수의 분모를 유리화하세요.<br>" + X(FE(1, SQ(a2) + " " + M + " " + SQ(b2))), X(dd === 1 ? SQ(a2) + " + " + SQ(b2) : FE(SQ(a2) + " + " + SQ(b2), dd)),
      "분모, 분자에 " + SQ(a2) + " + " + SQ(b2) + jo(b2, "을") + " 곱하면 분모 = (" + SQ(a2) + ")² " + M + " (" + SQ(b2) + ")² = " + dd + " → " + (dd === 1 ? SQ(a2) + " + " + SQ(b2) : FE(SQ(a2) + " + " + SQ(b2), dd)));
  }); }
  // 도전
  function mu_four() { return retry(function () {
    var s = nz(-4, 5), a = ri(-4, 4), b = s - a, c = ri(-4, 4), d = s - c; // (x+a)(x+b)(x+c)(x+d), a+b = c+d = s
    if (!a || !b || !c || !d || new Set([a, b, c, d]).size < 4 || a > b || c > d || a > c) return null;
    var R = pmul(pmul(L1(1, 0, a), L1(1, 0, b)), pmul(L1(1, 0, c), L1(1, 0, d))), ask = pick([["x²", "2,0"], ["x", "1,0"], ["x³", "3,0"]]), v = R[ask[1]] || 0;
    if (!v) return null;
    var ab = a * b, cd = c * d;
    return W("다음 식을 전개한 식에서 " + ask[0] + "의 계수를 구하세요.<br>" + X("(" + px(a) + ")(" + px(b) + ")(" + px(c) + ")(" + px(d) + ")").replace(/\(x\)/g, "x"), num(v),
      "합이 같은 것끼리 묶으면 (" + pS(pmul(L1(1, 0, a), L1(1, 0, b))) + ")(" + pS(pmul(L1(1, 0, c), L1(1, 0, d))) + "), " + poly([[1, "x²"], [s, "x"]]) + " = A로 놓으면 (A" + sc(ab) + ")(A" + sc(cd) + ") → 전개하면 " + pS(R) + " → " + ask[0] + "의 계수 " + num(v));
  }); }
  function mu_three() { return retry(function () {
    var a = nz(-3, 3), b = nz(-3, 3), c = nz(-5, 5); if (Math.abs(a) === 1 && Math.abs(b) === 1 && pick([0, 1])) return null;
    var A = L1(a, b, c), R = pmul(A, A);
    return W("다음 식을 전개하세요.<br>" + X("(" + pS(A) + ")²"), X(pS(R)), "(a + b + c)² = a² + b² + c² + 2ab + 2bc + 2ca 또는 " + pS(L1(a, b)) + " = A로 놓고 (A" + sc(c) + ")² = A²" + sc(2 * c) + "A + " + c * c + " → " + pS(R));
  }); }
  function mu_quad() {
    var k = ri(3, 8), t = pick([0, 1, 2]), eq = "x² " + M + " " + k + "x + 1 = 0";
    if (t === 0) return W("x² " + M + " " + k + "x + 1 = 0일 때, " + X("x² + " + FE(1, "x²")) + "의 값을 구하세요.", String(k * k - 2), "x ≠ 0이므로 양변을 x로 나누면 x " + M + " " + k + " + " + FE(1, "x") + " = 0 → x + " + FE(1, "x") + " = " + k + " → x² + " + FE(1, "x²") + " = " + k + "² " + M + " 2 = " + (k * k - 2));
    if (t === 1) return W(eq + "일 때, " + X("(x " + M + " " + FE(1, "x") + ")²") + "의 값을 구하세요.", String(k * k - 4), "양변을 x로 나누면 x + " + FE(1, "x") + " = " + k + " → (x " + M + " " + FE(1, "x") + ")² = " + k + "² " + M + " 4 = " + (k * k - 4));
    return W(eq + "일 때, " + X("x² + " + FE(1, "x²") + " + 2x + " + FE(2, "x")) + "의 값을 구하세요.", String(k * k - 2 + 2 * k), "x + " + FE(1, "x") + " = " + k + " → x² + " + FE(1, "x²") + " = " + (k * k - 2) + ", 2(x + " + FE(1, "x") + ") = " + 2 * k + " → " + (k * k - 2 + 2 * k));
  }
  function mu_pow2() {
    var n = ri(3, 5), fs = [], e = 1; for (var i = 0; i < n; i++) { fs.push("(2" + (e > 1 ? sup(e) : "") + " + 1)"); e *= 2; }
    return W("다음 식을 2" + bx("a") + " " + M + " 1 꼴로 나타낼 때, 자연수 a의 값을 구하세요.<br>" + X(fs.join("")), "a = " + e,
      "앞에 (2 " + M + " 1) = 1을 곱해도 값은 같아요 → (2 " + M + " 1)(2 + 1) = 2² " + M + " 1, (2² " + M + " 1)(2² + 1) = 2⁴ " + M + " 1, … → 2" + sup(e) + " " + M + " 1 → a = " + e);
  }
  function mu_xy() { return retry(function () {
    var x = nz(-5, 9), y = nz(-5, 9); if (x === y) return null;
    if (pick([0, 1])) return W("x + y = " + num(x + y) + ", x " + M + " y = " + num(x - y) + "일 때, xy의 값을 구하세요.", num(x * y), "4xy = (x + y)² " + M + " (x " + M + " y)² = " + (x + y) * (x + y) + " " + M + " " + (x - y) * (x - y) + " = " + num(4 * x * y) + " → xy = " + num(x * y));
    return W("x² + y² = " + (x * x + y * y) + ", x + y = " + num(x + y) + "일 때, " + X("(x " + M + " y)²") + "의 값을 구하세요.", String((x - y) * (x - y)), "2xy = (x + y)² " + M + " (x² + y²) = " + (x + y) * (x + y) + " " + M + " " + (x * x + y * y) + " = " + num(2 * x * y) + " → (x " + M + " y)² = x² + y² " + M + " 2xy = " + (x * x + y * y) + " " + M + " " + pi(2 * x * y) + " = " + (x - y) * (x - y));
  }); }
  function mu_subst() { return retry(function () {
    var p = nz(-4, 4), q = pick([2, 3, 5, 6, 7]), c = ri(-6, 6), v = q - p * p + c;
    return W("x = " + (p ? num(p) + " + " : "") + SQ(q) + "일 때, " + X(poly([[1, "x²"], [-2 * p, "x"], [c, ""]])) + "의 값을 구하세요.", num(v),
      px(-p) + " = " + SQ(q) + " → 양변을 제곱하면 " + poly([[1, "x²"], [-2 * p, "x"], [p * p, ""]]) + " = " + q + " → " + poly([[1, "x²"], [-2 * p, "x"]]) + " = " + num(q - p * p) + " → 식의 값 = " + num(q - p * p) + sc(c) + " = " + num(v));
  }); }
  function mu_ratfrac() { return retry(function () {
    var a = pick([2, 3, 5, 6, 7, 10, 11]), b = pick([1, 2, 3, 5, 6]); if (a <= b) return null;
    var dd = a - b, s = simp(a * b), ra = Q(a + b, dd), rb = Q(2 * s[0], dd), mp = {}; radd(mp, 1, ra); radd(mp, s[1], rb);
    if (s[1] === 1 || ra[1] > 1 || rb[1] > 1) return null;
    var A = SQ(a), B = b === 1 ? "1" : SQ(b);
    return W("다음 수의 분모를 유리화하세요.<br>" + X(FE(A + " + " + B, A + " " + M + " " + B)), X(rsum(mp)),
      "분모, 분자에 " + A + " + " + B + jo(b, "을") + " 곱하면 분자 (" + A + " + " + B + ")² = " + (a + b) + " + " + RT(2, a * b) + (s[0] > 1 ? " = " + (a + b) + " + " + RT(2 * s[0], s[1]) : "") + ", 분모 " + a + " " + M + " " + b + " = " + dd + " → " + rsum(mp));
  }); }

  /* =================================================================
     이차함수의 그래프 (중3)
     ================================================================= */
  function vF(a, p, q) { // y = a(x − p)² + q
    var A = Array.isArray(a) ? Q(a[0], a[1]) : Q(a), cs = A[1] === 1 ? (A[0] === 1 ? "" : A[0] === -1 ? M : num(A[0])) : (A[0] < 0 ? M : "") + FE(Math.abs(A[0]), A[1]);
    return "y = " + cs + (p ? "(" + px(-p) + ")²" : "x²") + sc(q);
  }
  function gF(a, b, c) { return "y = " + pq([[Array.isArray(a) ? a : [a, 1], "x²"], [Array.isArray(b) ? b : [b, 1], "x"], [Array.isArray(c) ? c : [c, 1], ""]]); }
  var parab = { id: "parab", grade: "중3", name: "이차함수의 그래프", gen: function (lv) {
    if (lv) return pa_std();
    var t = pick(["vtx", "move", "fval", "pass", "fval2"]);
    if (t === "vtx") { var a = nz(-4, 4), p = nz(-6, 6), q = ri(-9, 9);
      return W("다음 이차함수의 그래프의 꼭짓점의 좌표와 축의 방정식을 구하세요.<br>" + m(vF(a, p, q)), "꼭짓점 " + pt(p, q) + ", 축 x = " + num(p), "y = a(x − p)² + q의 꼭짓점은 (p, q), 축은 x = p"); }
    if (t === "move") { var a2 = nz(-4, 4), p2 = nz(-5, 5), q2 = nz(-7, 7);
      return W("이차함수 " + m("y = " + (a2 === 1 ? "" : a2 === -1 ? M : num(a2)) + "x²") + "의 그래프를 x축의 방향으로 " + num(p2) + "만큼, y축의 방향으로 " + num(q2) + "만큼 평행이동한 그래프의 식을 구하세요.", m(vF(a2, p2, q2)), "x 대신 x " + M + " " + pi(p2) + ", 뒤에 " + pi(q2) + jo(q2, "을") + " 더해요 → " + vF(a2, p2, q2)); }
    if (t === "fval") { var a3 = nz(-3, 3), b3 = nz(-6, 6), c3 = ri(-9, 9), k = nz(-4, 4), v = a3 * k * k + b3 * k + c3;
      return W("이차함수 " + m("f(x) = " + pq([[[a3, 1], "x²"], [[b3, 1], "x"], [[c3, 1], ""]])) + "에 대하여 f(" + num(k) + ")의 값을 구하세요.", num(v), "x = " + num(k) + jo(k, "을") + " 대입: " + num(a3 * k * k) + sc(b3 * k) + sc(c3) + " = " + num(v)); }
    if (t === "pass") { var a4 = nz(-4, 4), p4 = nz(-3, 3);
      return W("이차함수 y = ax²의 그래프가 점 " + pt(p4, a4 * p4 * p4) + jo(a4 * p4 * p4, "을") + " 지날 때, 상수 a의 값을 구하세요.", "a = " + num(a4), num(a4 * p4 * p4) + " = a × " + pi(p4) + "²" + (p4 * p4 === 1 ? "" : " = " + p4 * p4 + "a") + " → a = " + num(a4)); }
    var a5 = nz(-3, 3), k5 = nz(-3, 3), c5 = ri(-6, 6), b5 = nz(-5, 5), val = a5 * k5 * k5 + b5 * k5 + c5;
    return W("이차함수 " + m("f(x) = " + poly([[a5, "x²"], [1, "ax"], [c5, ""]]).replace("+ 1ax", "+ ax")) + "에서 f(" + num(k5) + ") = " + num(val) + "일 때, 상수 a의 값을 구하세요.", "a = " + num(b5),
      num(a5 * k5 * k5) + sc(c5) + (k5 < 0 ? " " + M + " " + ka(-k5, "a") : " + " + ka(k5, "a")) + " = " + num(val) + " → " + ka(k5, "a") + " = " + num(val - a5 * k5 * k5 - c5) + (k5 === 1 ? "" : " → a = " + num(b5)));
  } };
  function pa_std() { return retry(function () {
    var a = pick([Q(1), Q(1), Q(-1), Q(2), Q(-2), Q(3), Q(-3), Q(1, 2), Q(-1, 2)]), p = nz(-4, 4), q = ri(-8, 8);
    var b = qm(qm(Q(-2), a), Q(p)), c = qa(qm(a, Q(p * p)), Q(q));
    if (!isInt(b) || !isInt(c)) return null;
    return W("다음 이차함수의 그래프의 꼭짓점의 좌표를 구하세요.<br>" + X(gF(a, b, c)), pt(p, q),
      (qeq(a, Q(1)) ? "" : F(a) + jo(a[0], "으로") + " 묶고 ") + "완전제곱식으로 고치면 " + vF(a, p, q) + " → 꼭짓점 " + pt(p, q));
  }); }
  function pa_movept() { return retry(function () {
    var a = nz(-3, 3), p = nz(-4, 4), q = nz(-6, 6), x0 = ri(-3, 4); if (x0 === p) return null;
    var y0 = a * (x0 - p) * (x0 - p) + q, p2 = 2 * x0 - p; // 다른 해
    var condS = p > x0 ? "p " + GT + " " + num(x0) : "p " + LT + " " + num(x0);
    return W("이차함수 " + X("y = " + (a === 1 ? "" : a === -1 ? M : num(a)) + "x²") + "의 그래프를 x축의 방향으로 p만큼, y축의 방향으로 " + num(q) + "만큼 평행이동한 그래프가 점 " + pt(x0, y0) + jo(y0, "을") + " 지날 때, 상수 p의 값을 구하세요. (단, " + condS + ")", "p = " + num(p),
      "평행이동한 식 y = " + (a === 1 ? "" : a === -1 ? M : num(a)) + "(x " + M + " p)²" + sc(q) + "에 대입 → " + num(y0) + " = " + (a === 1 ? "" : a === -1 ? M : num(a)) + "(" + num(x0) + " " + M + " p)²" + sc(q) + " → (" + num(x0) + " " + M + " p)² = " + (x0 - p) * (x0 - p) + " → p = " + num(Math.min(p, p2)) + " 또는 " + num(Math.max(p, p2)) + " → " + condS + "이므로 p = " + num(p));
  }); }
  function pa_find() { return retry(function () {
    var a = nz(-3, 3), p = nz(-3, 3), q = ri(-6, 6), x0 = pick([0, p + nz(-2, 2)]); if (x0 === p) return null;
    var y0 = a * (x0 - p) * (x0 - p) + q, b = -2 * a * p, c = a * p * p + q;
    return W("꼭짓점의 좌표가 " + pt(p, q) + "이고 점 " + pt(x0, y0) + jo(y0, "을") + " 지나는 포물선을 그래프로 하는 이차함수의 식을 y = ax² + bx + c 꼴로 나타내세요.", X(gF(a, b, c)),
      "y = a(" + px(-p) + ")²" + sc(q) + "에 " + pt(x0, y0) + " 대입 → " + num(y0) + " = " + ka((x0 - p) * (x0 - p), "a") + sc(q) + " → a = " + num(a) + " → " + vF(a, p, q) + " = " + gF(a, b, c).slice(4));
  }); }
  function pa_axis() { return retry(function () {
    var a = nz(-3, 3), p = nz(-3, 3), q = ri(-6, 8), x1 = ri(-3, 3), x2 = ri(-3, 3); if (x1 === x2 || (x1 - p) * (x1 - p) === (x2 - p) * (x2 - p)) return null;
    var y1 = a * (x1 - p) * (x1 - p) + q, y2 = a * (x2 - p) * (x2 - p) + q, b = -2 * a * p, c = a * p * p + q;
    var d1 = (x1 - p) * (x1 - p), d2 = (x2 - p) * (x2 - p);
    return W("축의 방정식이 x = " + num(p) + "이고 두 점 " + pt(x1, y1) + ", " + pt(x2, y2) + jo(y2, "을") + " 지나는 포물선을 그래프로 하는 이차함수의 식을 y = ax² + bx + c 꼴로 나타내세요.", X(gF(a, b, c)),
      "y = a(" + px(-p) + ")² + q에 대입 → " + (d1 ? ka(d1, "a") + " + q" : "q") + " = " + num(y1) + ", " + (d2 ? ka(d2, "a") + " + q" : "q") + " = " + num(y2) + " → a = " + num(a) + ", q = " + num(q) + " → " + vF(a, p, q) + " = " + gF(a, b, c).slice(4));
  }); }
  function pa_xint() { return retry(function () {
    var r1 = ri(-6, 6), r2 = ri(-6, 6), a = pick([1, 1, -1, 2]); if (r1 >= r2) return null;
    var b = -a * (r1 + r2), c = a * r1 * r2;
    return W("이차함수 " + X(gF(a, b, c)) + "의 그래프가 x축과 만나는 두 점을 A, B라 할 때, 선분 AB의 길이를 구하세요.", String(r2 - r1),
      "y = 0일 때 " + pq([[[a, 1], "x²"], [[b, 1], "x"], [[c, 1], ""]]) + " = 0 → " + (a === 1 ? "" : a === -1 ? M : num(a)) + [r1, r2].map(function (r) { return r === 0 ? "x" : "(" + px(-r) + ")"; }).join("") + " = 0 → x = " + num(r1) + " 또는 " + num(r2) + " → AB = " + (r2 - r1));
  }); }
  function pa_inc() {
    var a = nz(-3, 3), p = nz(-5, 5), q = ri(-6, 6), inc = pick([1, 0]);
    var right = (a > 0) === !!inc; // a>0: 오른쪽(x>p)에서 증가
    return W("이차함수 " + X(vF(a, p, q)) + "의 그래프에서 x의 값이 증가할 때 y의 값" + (inc ? "도 증가" : "은 감소") + "하는 x의 값의 범위를 구하세요.", "x " + (right ? GT : LT) + " " + num(p),
      "a " + (a > 0 ? GT : LT) + " 0 → " + (a > 0 ? "아래로 볼록" : "위로 볼록") + ", 축 x = " + num(p) + " → 축의 " + (a > 0 ? "오른쪽에서 증가, 왼쪽에서 감소" : "왼쪽에서 증가, 오른쪽에서 감소") + " → x " + (right ? GT : LT) + " " + num(p));
  }
  function pa_vline() { return retry(function () {
    var p = nz(-4, 4), m_ = nz(-3, 3), n = ri(-5, 5), qv = m_ * p + n, k = qv + p * p; // y = x² − 2px + k → 꼭짓점 (p, k − p²)
    return W("이차함수 " + X(poly([[1, "y"]]) + " = " + poly([[1, "x²"], [-2 * p, "x"]]) + " + k") + "의 그래프의 꼭짓점이 직선 " + X("y = " + poly([[m_, "x"], [n, ""]])) + " 위에 있을 때, 상수 k의 값을 구하세요.", "k = " + num(k),
      "y = (" + px(-p) + ")² + k " + M + " " + p * p + " → 꼭짓점 (" + num(p) + ", k " + M + " " + p * p + ") → k " + M + " " + p * p + " = " + num(m_) + " × " + pi(p) + sc(n) + " = " + num(qv) + " → k = " + num(k));
  }); }
  // 도전
  function pa_three() { return retry(function () {
    var a = nz(-3, 3), b = ri(-6, 6), c = ri(-6, 6), xs = pick([[0, 1, -1], [0, 1, 2], [0, -1, 2], [0, 2, -2]]);
    var pts = xs.map(function (x) { return [x, a * x * x + b * x + c]; });
    var eqs = pts.slice(1).map(function (p) { return poly([[p[0] * p[0], "a"], [p[0], "b"]]) + " = " + num(p[1] - c); });
    return W("세 점 " + pts.map(function (p) { return pt(p[0], p[1]); }).join(", ") + jo(pts[2][1], "을") + " 지나는 포물선을 그래프로 하는 이차함수의 식을 y = ax² + bx + c 꼴로 나타내세요.", X(gF(a, b, c)),
      "(0, " + num(c) + ")" + jo(c, "을") + " 대입하면 c = " + num(c) + ". 나머지 두 점을 대입하면 " + eqs.join(", ") + " → 연립하여 풀면 a = " + num(a) + ", b = " + num(b));
  }); }
  function pa_tri() { return retry(function () {
    var r1 = ri(-5, 3), r2 = ri(r1 + 2, 6), a = pick([1, -1]), b = -a * (r1 + r2), c = a * r1 * r2;
    if ((r1 + r2) % 2) return null;
    var p = (r1 + r2) / 2, q = a * (p - r1) * (p - r2), base = r2 - r1;
    if (pick([0, 1])) return W("이차함수 " + X(gF(a, b, c)) + "의 그래프가 x축과 만나는 두 점을 A, B, 꼭짓점을 C라 할 때, 삼각형 ABC의 넓이를 구하세요.", F(Q(base * Math.abs(q), 2)),
      "x축과 만나는 점: x = " + num(r1) + ", " + num(r2) + " → AB = " + base + ". 꼭짓점 C" + pt(p, q) + " → 높이 " + Math.abs(q) + " → 넓이 = " + FE(1, 2) + " × " + base + " × " + Math.abs(q) + " = " + F(Q(base * Math.abs(q), 2)));
    if (!c) return null;
    return W("이차함수 " + X(gF(a, b, c)) + "의 그래프가 x축과 만나는 두 점을 A, B, y축과 만나는 점을 C라 할 때, 삼각형 ABC의 넓이를 구하세요.", F(Q(base * Math.abs(c), 2)),
      "x축과 만나는 점: x = " + num(r1) + ", " + num(r2) + " → AB = " + base + ". y축과 만나는 점 C(0, " + num(c) + ") → 높이 " + Math.abs(c) + " → 넓이 = " + FE(1, 2) + " × " + base + " × " + Math.abs(c) + " = " + F(Q(base * Math.abs(c), 2)));
  }); }
  function pa_nomeet() { return retry(function () {
    var a = pick([1, 2, 3, -1, -2]), p = nz(-3, 3), b = -2 * a * p, base = a * p * p, kb = poly([[1, "k"], [-base, ""]]); // y = ax² + bx + k → 꼭짓점 (p, k − a p²)
    return W("이차함수 " + X(gF(a, b, 0).replace(/ ?$/, "") + " + k") + "의 그래프가 x축과 만나지 않도록 하는 상수 k의 값의 범위를 구하세요.", "k " + (a > 0 ? GT : LT) + " " + num(base),
      "y = " + (a === 1 ? "" : a === -1 ? M : num(a)) + "(" + px(-p) + ")² + " + kb + " → 꼭짓점의 y좌표 " + kb + ". " + (a > 0 ? "아래로 볼록하므로 꼭짓점이 x축보다 위 → " + kb + " " + GT + " 0" : "위로 볼록하므로 꼭짓점이 x축보다 아래 → " + kb + " " + LT + " 0") + " → k " + (a > 0 ? GT : LT) + " " + num(base));
  }); }
  function pa_sym() { return retry(function () {
    var p = nz(-3, 4), d = ri(1, 4), x1 = p - d, x2 = p + d, b = -2 * p, k = ri(-6, 8), c = k - x1 * x1 - b * x1, q = c - p * p;
    return W("이차함수 " + X("y = x² + bx + c") + "의 그래프가 두 점 " + pt(x1, k) + ", " + pt(x2, k) + jo(k, "을") + " 지날 때, 이 그래프의 꼭짓점의 좌표를 구하세요.", pt(p, q),
      "y좌표가 같은 두 점은 축에 대칭 → 축 x = " + FE(num(x1) + " + " + pi(x2), 2) + " = " + num(p) + " → b = " + num(b) + ". " + pt(x1, k) + " 대입 → c = " + num(c) + " → y = " + poly([[1, "x²"], [b, "x"], [c, ""]]) + " = (" + px(-p) + ")²" + sc(q) + " → 꼭짓점 " + pt(p, q));
  }); }
  function pa_mn() { return retry(function () {
    var a = pick([1, 2, 3, -1, -2]), m_ = nz(-4, 4), n = nz(-7, 7), b = -2 * a * m_, c = a * m_ * m_ + n;
    return W("이차함수 " + X("y = " + (a === 1 ? "" : a === -1 ? M : num(a)) + "x²") + "의 그래프를 x축의 방향으로 m만큼, y축의 방향으로 n만큼 평행이동하였더니 " + X(gF(a, b, c)) + "의 그래프와 일치하였습니다. m + n의 값을 구하세요.", num(m_ + n),
      gF(a, b, c) + " = " + vF(a, m_, n).slice(4) + " → 꼭짓점 " + pt(m_, n) + " → m = " + num(m_) + ", n = " + num(n) + " → m + n = " + num(m_ + n));
  }); }
  function pa_vy() { return retry(function () {
    var p = nz(-3, 3), d = ri(1, 3), x1 = p - d, x2 = p + d, a = nz(-3, 3), q = ri(-6, 8), k = a * d * d + q, b = -2 * a * p, c = a * p * p + q;
    return W("이차함수 y = ax² + bx + c의 그래프가 두 점 " + pt(x1, k) + ", " + pt(x2, k) + jo(k, "을") + " 지나고, 꼭짓점의 y좌표가 " + num(q) + "일 때, a + b + c의 값을 구하세요.", num(a + b + c),
      "축 x = " + num(p) + " → y = a(" + px(-p) + ")²" + sc(q) + ", " + pt(x2, k) + " 대입 → " + num(k) + " = " + ka(d * d, "a") + sc(q) + " → a = " + num(a) + " → " + gF(a, b, c) + " → a + b + c = " + num(a) + sc(b) + sc(c) + " = " + num(a + b + c));
  }); }

  /* ---------- 내보내기 ---------- */
  return {
    units: [expr, prop, decimal, expo, sqrt, mult, parab],
    pro: {
      expr: [[x_val, x_word, x_AB, x_wrong, x_coef, x_nest], [x_pattern, x_fracAB, x_valdiv, x_rect, x_profit, function () { return x_wrong(pick([2, 3, -2])); }]],
      prop: [[pr_on, pr_meet, pr_word, pr_tri, pr_rect, pr_lattice], [pr_meetarea, pr_two, pr_chain, pr_chase, pr_mincount, pr_seg]],
      decimal: [[dc_min, dc_count, dc_nth, dc_wrong, dc_eq, dc_mulnat], [dc_two, dc_both, dc_sum, dc_range, dc_mistake, dc_list]],
      expo: [[ex_box, ex_sum, ex_digits, ex_sub, ex_mono, ex_eq], [ex_vol, ex_digits2, ex_parity, ex_box2, ex_prime, function () { return ex_mono(); }]],
      sqrt: [[sq_abs, sq_nat, sq_part, sq_count, sq_rat, sq_dist, sq_ab], [sq_fracval, sq_int, sq_order, sq_absab, sq_ratcond, sq_irr]],
      mult: [[mu_coef, mu_num, mu_val, mu_inv, mu_term, mu_area, mu_root], [mu_four, mu_three, mu_quad, mu_pow2, mu_xy, mu_subst, mu_ratfrac]],
      parab: [[pa_movept, pa_find, pa_axis, pa_xint, pa_inc, pa_vline], [pa_three, pa_tri, pa_nomeet, pa_sym, pa_mn, pa_vy]]
    }
  };
};
