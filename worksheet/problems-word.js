/* 문장제(활용) 단원 5개: 일차방정식·연립방정식·일차부등식·일차함수·이차방정식의 활용
   - 기본: 식 세우기 연습 (교재 A단계 활용)
   - 실전: 교재 B단계 활용 유형 (개념원리 · 라이트쎈 · 쎈 B 수준)
   - 도전: 교재 C단계 활용 (쎈 C · 중단원 마무리 수준)
   교재 문제를 옮기지 않고, 같은 유형을 숫자와 상황을 바꿔 새로 만들어요.
   답에서 거꾸로 문제를 만들어서 답이 항상 깔끔한 수가 되고, 풀이도 컴퓨터가 계산해요.
   각 문제: { q: 문제, a: 정답, s: 풀이 } */
window.makeWord = function (H) {
  "use strict";
  var ri = H.ri, pick = H.pick, num = H.num, poly = H.poly, gcd = H.gcd, M = "−", LT = "&lt;", GT = "&gt;";

  /* ---------- 공통 도우미 ---------- */
  function lcm(a, b) { return Math.abs(a * b) / gcd(Math.abs(a), Math.abs(b)); }
  function Q(n, d) { if (d === undefined) d = 1; if (d < 0) { n = -n; d = -d; } var g = gcd(Math.abs(n), d); return [n / g, d / g]; }
  function FE(top, bot) { return '<span class="fr"><span>' + top + "</span><span>" + bot + "</span></span>"; }
  function F(q) { q = Q(q[0], q[1]); return q[1] === 1 ? num(q[0]) : (q[0] < 0 ? M : "") + FE(Math.abs(q[0]), q[1]); }
  function X(s) { return '<span class="mx">' + s + "</span>"; }
  function sc(n) { return n ? (n < 0 ? " " + M + " " : " + ") + cm(Math.abs(n)) : ""; }
  function cm(n) { return n < 0 ? M + cm(-n) : String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  function lin(a, b, v) { v = v || "x"; if (!a) return cm(b); return (a < 0 ? M : "") + (Math.abs(a) === 1 ? "" : cm(Math.abs(a))) + v + sc(b); } // 쉼표 있는 ax + b
  function ka(k, v) { return poly([[k, v || "x"]]); }
  function pq(terms) { // 유리수 계수: [[[분자, 분모], "x"], ...]
    var out = "";
    terms.forEach(function (t) {
      var c = Q(t[0][0], t[0][1]), v = t[1];
      if (!c[0]) return;
      var ab = [Math.abs(c[0]), c[1]], body = v ? (ab[0] === 1 && ab[1] === 1 ? "" : F(ab)) + v : F(ab);
      out += out ? (c[0] < 0 ? " " + M + " " : " + ") + body : (c[0] < 0 ? M : "") + body;
    });
    return out || "0";
  }
  // 소수: dec(130, 2) → "1.3"
  function dec(n, k) { k = k || 1; var s = (Math.abs(n) / Math.pow(10, k)).toFixed(k).replace(/0+$/, "").replace(/\.$/, ""); return (n < 0 ? M : "") + s; }
  function dx(n, k, v) { var d = dec(n, k); return (d === "1" ? "" : d === M + "1" ? M : d) + (v || "x"); } // 0.3x (1x는 x)
  function hm(min) { var h = Math.floor(min / 60), m = min % 60; return (h ? h + "시간" : "") + (h && m ? " " : "") + (m ? m + "분" : ""); }
  // 숫자 뒤 조사
  function jo(n, t) {
    var d = +String(n).replace(/[^0-9]/g, "").slice(-1), bat = [0, 1, 3, 6, 7, 8].indexOf(d) >= 0;
    if (t === "으로") return bat && [1, 7, 8].indexOf(d) < 0 ? "으로" : "로";
    var p = { "을": ["을", "를"], "이": ["이", "가"], "은": ["은", "는"], "과": ["과", "와"] }[t];
    return bat ? p[0] : p[1];
  }
  // 낱말 뒤 조사 (받침으로 정해요)
  function joN(w, t) { var c = w.charCodeAt(w.length - 1) - 0xAC00, bat = c >= 0 && c % 28 !== 0;
    var p = { "을": ["을", "를"], "이": ["이", "가"], "은": ["은", "는"], "과": ["과", "와"] }[t]; return w + (bat ? p[0] : p[1]); }
  // kx = r → x = 답 (k가 1이면 바로 답)
  function lx(k, r, ans, v) { v = v || "x"; return (k === 1 ? "" : cm(k) + v + " = " + cm(r) + " → ") + v + " = " + cm(ans); }
  // (x − p)(x − q) 꼴
  function fac(p, q, v) { v = v || "x"; return [p, q].map(function (r) { return r ? "(" + poly([[1, v], [-r, ""]]) + ")" : v; }).sort(function (a, b) { return a === v ? -1 : b === v ? 1 : 0; }).join(""); }
  function W(q, a, s) { return { q: q, a: a, s: s }; }
  function retry(f) { for (var i = 0; i < 800; i++) { var r = f(); if (r) return r; } throw new Error("문제를 만들지 못했어요"); }
  function isInt(v) { return v === Math.floor(v); }
  var NAMES = [["민준", "서연"], ["지호", "하은"], ["도윤", "수아"], ["예준", "지유"], ["시우", "채원"]];
  var KOR = ["", "한", "두", "세", "네", "다섯"];

  /* =================================================================
     일차방정식의 활용 (중1)
     ================================================================= */
  function addTxt(b) { return b > 0 ? "에 " + b + jo(b, "을") + " 더한 수" : "에서 " + (-b) + jo(-b, "을") + " 뺀 수"; }
  function a_some() { return retry(function () {
    var x = ri(2, 25), a = ri(2, 6), c = ri(1, a - 1);
    if (pick([0, 1])) {
      var b = ri(-15, 15), d = (a - c) * x + b;
      if (!b || !d || Math.abs(d) > 40) return null;
      return W("어떤 수의 " + a + "배" + addTxt(b) + "는 " + (c === 1 ? "어떤 수" : "어떤 수의 " + c + "배") + addTxt(d) + "와 같습니다. 어떤 수를 구하세요.", String(x),
        "어떤 수를 x라 하면 " + lin(a, b) + " = " + lin(c, d) + " → " + lx(a - c, d - b, x));
    }
    var b2 = ri(1, 9), e = (a - c) * x + a * b2; if (e > 90) return null;
    return W("어떤 수에 " + b2 + jo(b2, "을") + " 더한 뒤 " + a + "배 한 수는 " + (c === 1 ? "어떤 수" : "어떤 수의 " + c + "배") + "보다 " + e + "만큼 큽니다. 어떤 수를 구하세요.", String(x),
      "어떤 수를 x라 하면 " + a + "(x + " + b2 + ") = " + lin(c, e) + " → " + lin(a, a * b2) + " = " + lin(c, e) + " → " + lx(a - c, e - a * b2, x));
  }); }
  function a_consec() {
    var kind = pick([["자연수", 1], ["짝수", 2], ["홀수", 2]]), k = kind[1], n = pick([2, 3, 3, 4]), f;
    do { f = ri(3, 40); } while (kind[0] === "짝수" ? f % 2 : kind[0] === "홀수" ? f % 2 === 0 : false);
    var S = 0, cst = 0, terms = [];
    for (var i = 0; i < n; i++) { S += f + k * i; cst += k * i; terms.push(i ? "(x + " + k * i + ")" : "x"); }
    var big = pick([1, 0]), L = f + k * (n - 1);
    return W("연속하는 " + KOR[n] + " " + kind[0] + "의 합이 " + S + "일 때, " + (big ? "가장 큰 수" : "가장 작은 수") + "를 구하세요.", String(big ? L : f),
      "가장 작은 수를 x라 하면 " + terms.join(" + ") + " = " + S + " → " + n + "x + " + cst + " = " + S + " → " + n + "x = " + (S - cst) + " → x = " + f + (big ? " → 가장 큰 수는 " + L : ""));
  }
  function a_age() { return retry(function () {
    var who = pick([["어머니", "딸"], ["아버지", "아들"]]), c = ri(5, 16), n = ri(2, 10), k = pick([2, 3, 4]), after = pick([1, 0]), p;
    if (after) p = k * (c + n) - n; else { if (c - n < 1) return null; p = k * (c - n) + n; }
    if (p - c < 22 || p - c > 40 || p > 60) return null;
    var S = p + c, g = after ? n : -n;
    return W("현재 " + who[0] + "와 " + who[1] + "의 나이의 합은 " + S + "세이고, " + n + "년 " + (after ? "후" : "전") + "에는 " + who[0] + "의 나이가 " + who[1] + "의 나이의 " + k + "배" + (after ? "가 됩니다" : "였습니다") + ". 현재 " + who[1] + "의 나이를 구하세요.", c + "세",
      "현재 " + who[1] + "의 나이를 x세라 하면 " + who[0] + "는 (" + S + " " + M + " x)세 → (" + S + " " + M + " x)" + sc(g) + " = " + k + "(x" + sc(g) + ") → " + poly([[S + g, ""], [-1, "x"]]) + " = " + lin(k, k * g) +
      " → " + lx(k + 1, S + g - k * g, c));
  }); }
  var BUY = [["초콜릿", "사탕", "개"], ["장미", "카네이션", "송이"], ["공책", "스케치북", "권"], ["김밥", "주먹밥", "개"]];
  function a_buy() { return retry(function () {
    if (pick([0, 1])) {
      var it = pick(BUY), a = 100 * ri(6, 20), b = 100 * ri(3, 15), n = ri(6, 20), x = ri(1, n - 1);
      if (a <= b) return null;
      var T = a * x + b * (n - x);
      return W("한 " + it[2] + "에 " + cm(a) + "원인 " + joN(it[0], "과") + " 한 " + it[2] + "에 " + cm(b) + "원인 " + joN(it[1], "을") + " 합하여 " + n + it[2] + " 사고 " + cm(T) + "원을 냈습니다. " + joN(it[0], "은") + " 몇 " + it[2] + " 샀나요?", x + it[2],
        joN(it[0], "을") + " x" + it[2] + " 산다면 " + joN(it[1], "은") + " (" + n + " " + M + " x)" + it[2] + " → " + cm(a) + "x + " + cm(b) + "(" + n + " " + M + " x) = " + cm(T) + " → " + cm(a - b) + "x + " + cm(b * n) + " = " + cm(T) + " → " + lx(a - b, T - b * n, x));
    }
    var a2 = 100 * ri(5, 25), b2 = 100 * ri(10, 40), P = pick([10000, 20000, 30000]), x2 = ri(2, 12), c = P - a2 * x2 - b2;
    if (c < 100) return null;
    return W("한 권에 " + cm(a2) + "원인 공책 몇 권과 " + cm(b2) + "원인 필통 한 개를 사고 " + cm(P) + "원을 냈더니 거스름돈으로 " + cm(c) + "원을 받았습니다. 공책을 몇 권 샀나요?", x2 + "권",
      "공책을 x권 샀다면 " + cm(P) + " " + M + " (" + cm(a2) + "x + " + cm(b2) + ") = " + cm(c) + " → " + cm(a2) + "x = " + cm(P) + " " + M + " " + cm(b2) + " " + M + " " + cm(c) + " → " + lx(a2, a2 * x2, x2));
  }); }
  function a_rect() { return retry(function () {
    var h = ri(3, 20), w, P, s;
    if (pick([0, 1])) {
      var d = ri(1, 10); w = h + d; P = 2 * (w + h);
      s = "세로를 x cm라 하면 가로는 (x + " + d + ") cm → 2{x + (x + " + d + ")} = " + P + " → 4x + " + 2 * d + " = " + P + " → 4x = " + (P - 2 * d) + " → x = " + h;
      return W("가로의 길이가 세로의 길이보다 " + d + " cm 더 긴 직사각형의 둘레의 길이가 " + P + " cm일 때, 이 직사각형의 넓이를 구하세요.", w * h + " cm²", s + " → 가로 " + w + " cm, 세로 " + h + " cm → 넓이 " + w + " × " + h + " = " + w * h + " cm²");
    }
    var k = pick([2, 3]), r = ri(-4, 4); w = k * h + r; if (w <= h || !r) return null; P = 2 * (w + h);
    s = "세로를 x cm라 하면 가로는 (" + lin(k, r) + ") cm → 2{(" + lin(k, r) + ") + x} = " + P + " → " + lin(2 * k + 2, 2 * r) + " = " + P + " → " + lx(2 * k + 2, P - 2 * r, h);
    return W("가로의 길이가 세로의 길이의 " + k + "배보다 " + Math.abs(r) + " cm " + (r > 0 ? "더 긴" : "더 짧은") + " 직사각형의 둘레의 길이가 " + P + " cm일 때, 이 직사각형의 넓이를 구하세요.", w * h + " cm²", s + " → 가로 " + w + " cm, 세로 " + h + " cm → 넓이 " + w * h + " cm²");
  }); }
  function a_save() { return retry(function () {
    var x = ri(2, 12), a = 1000 * ri(1, 8), b = 1000 * ri(1, 5), B = 1000 * ri(2, 20), A = 2 * (B + b * x) - a * x;
    if (A <= 0 || a === 2 * b || A > 80000) return null;
    var k = a - 2 * b, r = 2 * B - A; if (k < 0) { k = -k; r = -r; }
    return W("현재 형은 " + cm(A) + "원, 동생은 " + cm(B) + "원을 저금하였습니다. 다음 달부터 매달 형은 " + cm(a) + "원씩, 동생은 " + cm(b) + "원씩 저금한다면, 형의 저금액이 동생의 저금액의 2배가 되는 것은 몇 개월 후인가요?", x + "개월 후",
      "x개월 후라 하면 " + cm(A) + " + " + cm(a) + "x = 2(" + cm(B) + " + " + cm(b) + "x) → " + cm(A) + " + " + cm(a) + "x = " + cm(2 * B) + " + " + cm(2 * b) + "x → " + lx(k, r, x));
  }); }
  // 실전
  function r_catch() { return retry(function () {
    var a = 10 * ri(4, 8), b = 10 * ri(a / 10 + 2, 25), k = ri(4, 20), x = a * k / (b - a);
    if (!isInt(x) || x < 2 || x > 30) return null;
    var bike = b >= 120;
    return W("동생이 집에서 출발하여 분속 " + a + " m로 걸어서 도서관에 가고 있습니다. 동생이 출발한 지 " + k + "분 후에 형이 같은 길을 따라 분속 " + b + " m로 " + (bike ? "자전거를 타고" : "뛰어서") + " 출발하였다면, 형은 출발한 지 몇 분 후에 동생을 만나나요?", x + "분 후",
      "형이 출발한 지 x분 후에 만난다고 하면 (동생이 간 거리) = (형이 간 거리)이므로 " + a + "(x + " + k + ") = " + b + "x → " + a + "x + " + cm(a * k) + " = " + b + "x → " + lx(b - a, a * k, x));
  }); }
  function r_meet() { return retry(function () {
    var nm = pick(NAMES), a = 10 * ri(4, 9), b = 10 * ri(4, 9), x = ri(5, 30), k = pick([0, ri(3, 10)]), D = a * (x + k) + b * x;
    if (D > 4000) return null;
    if (!k) return W(cm(D) + " m 떨어진 두 지점에서 " + joN(nm[0], "은") + " 분속 " + a + " m로, " + joN(nm[1], "은") + " 분속 " + b + " m로 동시에 서로를 향하여 출발하였습니다. 두 사람은 출발한 지 몇 분 후에 만나나요?", x + "분 후",
      "x분 후에 만난다고 하면 두 사람이 걸은 거리의 합이 " + cm(D) + " m이므로 " + a + "x + " + b + "x = " + cm(D) + " → " + lx(a + b, D, x));
    return W(cm(D) + " m 떨어진 두 지점에서 " + joN(nm[0], "이") + " 먼저 분속 " + a + " m로 출발하고, " + k + "분 후에 " + joN(nm[1], "이") + " 분속 " + b + " m로 " + joN(nm[0], "을") + " 향하여 출발하였습니다. 두 사람은 " + joN(nm[1], "이") + " 출발한 지 몇 분 후에 만나나요?", x + "분 후",
      joN(nm[1], "이") + " 출발한 지 x분 후에 만난다고 하면 " + joN(nm[0], "은") + " (x + " + k + ")분 동안 걸었으므로 " + a + "(x + " + k + ") + " + b + "x = " + cm(D) + " → " + (a + b) + "x + " + cm(a * k) + " = " + cm(D) + " → " + lx(a + b, D - a * k, x));
  }); }
  function r_salt() { return retry(function () {
    var m = 100 * ri(1, 6), a, b, x;
    if (pick([0, 1])) {
      a = pick([4, 5, 6, 8, 10, 12]); b = ri(a + 1, Math.min(3 * a, 30)); x = m * (b - a) / b;
      if (!isInt(x)) return null;
      return W(a + "%의 소금물 " + m + " g에서 물을 증발시켜 " + b + "%의 소금물을 만들려고 합니다. 물을 몇 g 증발시켜야 하나요?", x + " g",
        "증발시킬 물을 x g이라 하면 소금의 양은 그대로이므로 " + FE(a, 100) + " × " + m + " = " + FE(b, 100) + " × (" + m + " " + M + " x) → 양변에 100을 곱하면 " + cm(a * m) + " = " + b + "(" + m + " " + M + " x) → " + lx(b, b * m - a * m, x));
    }
    a = pick([4, 5, 6, 8, 10]); b = ri(a + 2, 25); x = m * (b - a) / (100 - b);
    if (!isInt(x)) return null;
    return W(a + "%의 소금물 " + m + " g에 소금을 더 넣어 " + b + "%의 소금물을 만들려고 합니다. 소금을 몇 g 더 넣어야 하나요?", x + " g",
      "더 넣을 소금을 x g이라 하면 (소금의 양) = (소금물의 양) × (농도)이므로 " + FE(a, 100) + " × " + m + " + x = " + FE(b, 100) + " × (" + m + " + x) → 양변에 100을 곱하면 " + cm(a * m) + " + 100x = " + b + "(" + m + " + x) → " + lx(100 - b, (b - a) * m, x));
  }); }
  function r_price() { return retry(function () {
    var p = pick([20, 25, 30, 40, 50]), q = pick([10, 20, 25, 30]), K = (100 + p) * (100 - q) - 10000; if (K <= 0) return null;
    var x = 100 * ri(20, 300), r = x * K / 10000; if (!isInt(r) || r % 10) return null;
    var P1 = dec(100 + p, 2), P2 = dec((100 + p) * (100 - q), 4);
    return W("어떤 상품에 원가의 " + p + "%의 이익을 붙여 정가를 정하였다가, 정가의 " + q + "%를 할인하여 팔았더니 " + cm(r) + "원의 이익이 생겼습니다. 이 상품의 원가를 구하세요.", cm(x) + "원",
      "원가를 x원이라 하면 정가는 " + P1 + "x원, 판매가는 " + P1 + "x × " + dec(100 - q, 2) + " = " + P2 + "x원 → (판매가) " + M + " (원가) = (이익)이므로 " + P2 + "x " + M + " x = " + cm(r) + " → " + dx(K, 4) + " = " + cm(r) + " → x = " + cm(x));
  }); }
  function r_work() { return retry(function () {
    var a = ri(3, 30), b = ri(3, 30); if (a === b) return null;
    var L = lcm(a, b);
    if (pick([0, 1])) {
      var k = ri(1, a - 1), x = (a - k) * b / (a + b); if (!isInt(x) || x < 1) return null;
      return W("어떤 일을 끝내는 데 A는 혼자서 " + a + "일, B는 혼자서 " + b + "일이 걸립니다. 이 일을 A가 혼자서 " + k + "일 동안 한 후, 나머지를 A와 B가 함께 하여 끝냈습니다. A와 B가 함께 일한 날은 며칠인가요?", x + "일",
        "전체 일의 양을 1이라 하면 하루에 A는 " + FE(1, a) + ", B는 " + FE(1, b) + "만큼 해요. 함께 일한 날을 x일이라 하면 " + FE(k, a) + " + (" + FE(1, a) + " + " + FE(1, b) + ")x = 1 → 양변에 " + L + jo(L, "을") + " 곱하면 " + (L * k / a) + " + " + ka(L / a + L / b) + " = " + L + " → " + lx(L / a + L / b, L - L * k / a, x));
    }
    var t = a * b / (a + b); if (!isInt(t)) return null;
    return W("빈 물탱크에 물을 가득 채우는 데 A 호스로는 " + a + "시간, B 호스로는 " + b + "시간이 걸립니다. A, B 두 호스로 동시에 물을 넣으면 물탱크를 가득 채우는 데 몇 시간이 걸리나요?", t + "시간",
      "물탱크의 들이를 1이라 하면 1시간에 A는 " + FE(1, a) + ", B는 " + FE(1, b) + "만큼 채워요. x시간이 걸린다고 하면 (" + FE(1, a) + " + " + FE(1, b) + ")x = 1 → 양변에 " + L + jo(L, "을") + " 곱하면 " + lx(L / a + L / b, L, t));
  }); }
  function r_seat() { return retry(function () {
    var x = ri(5, 20), p = ri(3, 6), q = p + ri(1, 2), r = ri(1, 3), N = q * (x - r), s = N - p * x;
    if (s < 1 || s > 20) return null;
    return W("학생들이 긴 의자에 앉으려고 합니다. 한 의자에 " + p + "명씩 앉으면 " + s + "명이 앉지 못하고, " + q + "명씩 앉으면 의자가 " + r + "개 남습니다. 의자의 개수와 학생 수를 구하세요. (단, 남는 의자 외에는 모두 " + q + "명씩 앉아요.)", "의자 " + x + "개, 학생 " + N + "명",
      "의자를 x개라 하면 학생 수는 " + p + "x + " + s + " = " + q + "(x " + M + " " + r + ") → " + p + "x + " + s + " = " + q + "x " + M + " " + q * r + " → " + lx(q - p, s + q * r, x) + " → 학생은 " + p + " × " + x + " + " + s + " = " + N + "명");
  }); }
  function r_digit() { return retry(function () {
    var t = ri(1, 9), u = ri(1, 9); if (t === u) return null;
    var S = t + u, d = 9 * (u - t), bigger = d > 0;
    var s = "십의 자리 숫자를 x라 하면 일의 자리 숫자는 (" + S + " " + M + " x) → 처음 수는 10x + (" + S + " " + M + " x) = 9x + " + S + ", 바꾼 수는 10(" + S + " " + M + " x) + x = " + (10 * S) + " " + M + " 9x → ";
    s += bigger ? "(" + (10 * S) + " " + M + " 9x) " + M + " (9x + " + S + ") = " + d + " → " + (9 * S) + " " + M + " 18x = " + d + " → 18x = " + (9 * S - d)
      : "(9x + " + S + ") " + M + " (" + (10 * S) + " " + M + " 9x) = " + (-d) + " → 18x " + M + " " + (9 * S) + " = " + (-d) + " → 18x = " + (9 * S - d);
    return W("각 자리의 숫자의 합이 " + S + "인 두 자리의 자연수가 있습니다. 이 수의 십의 자리 숫자와 일의 자리 숫자를 바꾼 수는 처음 수보다 " + Math.abs(d) + " " + (bigger ? "큽니다" : "작습니다") + ". 처음 수를 구하세요.", String(10 * t + u),
      s + " → x = " + t + " → 처음 수는 " + (10 * t + u));
  }); }
  function r_hike() { return retry(function () {
    var a = pick([2, 3, 4]), b = pick([3, 4, 5, 6]), e = ri(1, 4), x = ri(2, 10); if (a === b) return null;
    var T = 60 * x / a + 60 * (x + e) / b; if (!isInt(T)) return null;
    var L = lcm(a, b), R = Q(T * L, 60);
    var mid = R[1] === 1 ? " → 양변에 " + L + jo(L, "을") + " 곱하면 " + (L === a ? "x" : (L / a) + "x") + " + " + (L / b === 1 ? "" : L / b) + "(x + " + e + ") = " + R[0] + " → " + lx(L / a + L / b, R[0] - L / b * e, x) : " → x = " + x;
    return W("등산을 하는데 올라갈 때는 시속 " + a + " km로 걷고, 내려올 때는 올라갈 때보다 " + e + " km 더 먼 길을 시속 " + b + " km로 걸어서 모두 " + hm(T) + "이 걸렸습니다. 올라간 거리를 구하세요.", x + " km",
      "올라간 거리를 x km라 하면 (시간) = (거리) ÷ (속력)이므로 " + FE("x", a) + " + " + FE("x + " + e, b) + " = " + F(Q(T, 60)) + mid);
  }); }
  // 도전
  function c_train() { return retry(function () {
    var L = 10 * ri(10, 30), v = ri(15, 40), t1 = ri(10, 60), t2 = ri(5, 60), a = v * t1 - L, b = v * t2 + L;
    if (a < 150 || a <= L || b < 300 || b > 3000) return null;
    return W("일정한 속력으로 달리는 기차가 길이 " + cm(a) + " m인 다리를 완전히 건너는 데 " + t1 + "초가 걸렸고, 길이 " + cm(b) + " m인 터널을 지날 때는 " + t2 + "초 동안 기차가 터널 안에 완전히 가려져 보이지 않았습니다. 이 기차의 길이와 속력을 구하세요.", "길이 " + L + " m, 초속 " + v + " m",
      "기차의 길이를 x m라 하면 다리를 완전히 건너는 동안 달린 거리는 (" + cm(a) + " + x) m, 터널에 완전히 가려져 있는 동안 달린 거리는 (" + cm(b) + " " + M + " x) m → 속력이 같으므로 " + FE(cm(a) + " + x", t1) + " = " + FE(cm(b) + " " + M + " x", t2) +
      " → " + t2 + "(" + cm(a) + " + x) = " + t1 + "(" + cm(b) + " " + M + " x) → " + lx(t1 + t2, t1 * b - t2 * a, L) + " → 속력은 초속 " + FE(cm(a) + " + " + L, t1) + " = " + v + " (m)");
  }); }
  function c_lake() { return retry(function () {
    var nm = pick(NAMES), a = 10 * ri(5, 12), b = 10 * ri(5, 12), x, L;
    if (pick([0, 1])) {
      var k = ri(2, 10); x = ri(3, 25); L = a * (x + k) + b * x; if (L > 3000) return null;
      return W("둘레의 길이가 " + cm(L) + " m인 호수의 둘레를 " + joN(nm[0], "은") + " 분속 " + a + " m로, " + joN(nm[1], "은") + " 분속 " + b + " m로 걷습니다. 같은 지점에서 " + joN(nm[0], "이") + " 먼저 출발하고, " + k + "분 후에 " + joN(nm[1], "이") + " 반대 방향으로 출발하였습니다. 두 사람이 처음으로 만나는 것은 " + joN(nm[1], "이") + " 출발한 지 몇 분 후인가요?", x + "분 후",
        joN(nm[1], "이") + " 출발한 지 x분 후에 만난다고 하면 반대 방향으로 걸으므로 두 사람이 걸은 거리의 합이 호수의 둘레와 같아요 → " + a + "(x + " + k + ") + " + b + "x = " + cm(L) + " → " + (a + b) + "x + " + cm(a * k) + " = " + cm(L) + " → " + lx(a + b, L - a * k, x));
    }
    if (a <= b) return null;
    x = ri(10, 60); L = (a - b) * x; if (L < 600 || L > 3000) return null;
    return W("둘레의 길이가 " + cm(L) + " m인 호수의 둘레를 " + joN(nm[0], "은") + " 분속 " + a + " m로, " + joN(nm[1], "은") + " 분속 " + b + " m로 걷습니다. 두 사람이 같은 지점에서 동시에 같은 방향으로 출발하였을 때, " + joN(nm[0], "이") + " " + joN(nm[1], "을") + " 처음으로 다시 만나는 것은 출발한 지 몇 분 후인가요?", x + "분 후",
      "x분 후에 만난다고 하면 같은 방향으로 걸으므로 " + joN(nm[0], "이") + " 호수 한 바퀴(" + cm(L) + " m)를 더 걸었을 때 만나요 → " + a + "x " + M + " " + b + "x = " + cm(L) + " → " + lx(a - b, L, x));
  }); }
  function c_profit() { return retry(function () {
    var b = pick([10, 20, 25, 30, 40]), x = 5 * ri(2, 16), P = (100 + x) * (100 - b); if (P % 100) return null;
    var c = P / 100 - 100; if (c <= 0) return null;
    return W("어떤 상품에 원가의 x%의 이익을 붙여 정가를 정하였는데, 잘 팔리지 않아 정가의 " + b + "%를 할인하여 팔았더니 원가의 " + c + "%의 이익이 생겼습니다. x의 값을 구하세요.", String(x),
      "원가를 a원이라 하면 정가는 a(1 + " + FE("x", 100) + ")원, 판매가는 a(1 + " + FE("x", 100) + ") × " + dec(100 - b, 2) + "원이고 이것이 원가의 " + (100 + c) + "%인 " + dec(100 + c, 2) + "a원과 같아요 → (1 + " + FE("x", 100) + ") × " + dec(100 - b, 2) + " = " + dec(100 + c, 2) +
      " → 1 + " + FE("x", 100) + " = " + dec(100 + x, 2) + " → " + FE("x", 100) + " = " + dec(x, 2) + " → x = " + x);
  }); }
  function c_scoop() { return retry(function () {
    var a = pick([8, 10, 12, 15, 20]), b = ri(3, a - 1), m = 100 * ri(1, 6), x;
    if (pick([0, 1])) {
      x = m * (a - b) / a; if (!isInt(x)) return null;
      return W(a + "%의 소금물 " + m + " g에서 소금물을 몇 g 퍼내고, 퍼낸 양만큼 물을 넣었더니 " + b + "%의 소금물이 되었습니다. 퍼낸 소금물은 몇 g인가요?", x + " g",
        "퍼낸 소금물을 x g이라 하면 남은 소금의 양은 " + FE(a, 100) + " × (" + m + " " + M + " x) g이고, 물을 넣어도 전체 양은 " + m + " g이에요 → " + FE(a, 100) + " × (" + m + " " + M + " x) = " + FE(b, 100) + " × " + m + " → " + a + "(" + m + " " + M + " x) = " + cm(b * m) + " → " + lx(a, (a - b) * m, x));
    }
    var c = ri(1, b - 1); x = m * (a - b) / (a - c); if (!isInt(x) || c === b) return null;
    return W(a + "%의 소금물 " + m + " g에서 소금물을 몇 g 퍼내고, 퍼낸 양만큼 " + c + "%의 소금물을 넣었더니 " + b + "%의 소금물이 되었습니다. 퍼낸 소금물은 몇 g인가요?", x + " g",
      "퍼낸 소금물을 x g이라 하면 소금의 양은 " + FE(a, 100) + " × (" + m + " " + M + " x) + " + FE(c, 100) + "x = " + FE(b, 100) + " × " + m + " → 양변에 100을 곱하면 " + a + "(" + m + " " + M + " x) + " + ka(c) + " = " + cm(b * m) + " → " + lx(a - c, (a - b) * m, x));
  }); }
  function c_clock() {
    var t = pick([0, 0, 1]), h, x;
    if (!t) {
      h = ri(1, 10); x = Q(60 * h, 11);
      return W(h + "시와 " + (h + 1) + "시 사이에 시계의 시침과 분침이 겹치는 시각을 구하세요.", h + "시 " + F(x) + "분",
        "분침은 1분에 6°, 시침은 1분에 0.5°씩 움직여요. " + h + "시 x분에 시침은 12시 방향에서 (" + 30 * h + " + 0.5x)°, 분침은 6x° 돌아가 있으므로 6x = " + 30 * h + " + 0.5x → 5.5x = " + 30 * h + " → x = " + F(x));
    }
    h = pick([1, 2, 3, 4, 7, 8, 9, 10, 11]);
    if (h < 5) { x = Q(60 * h + 360, 11);
      return W(h + "시와 " + (h + 1) + "시 사이에 시계의 시침과 분침이 일직선이 되는(서로 반대 방향을 가리키는) 시각을 구하세요.", h + "시 " + F(x) + "분",
        "분침은 1분에 6°, 시침은 1분에 0.5°씩 움직여요. " + h + "시 x분에 시침은 (" + 30 * h + " + 0.5x)°, 분침은 6x° → 분침이 시침보다 180° 더 돌아가 있으므로 6x " + M + " (" + 30 * h + " + 0.5x) = 180 → 5.5x = " + (30 * h + 180) + " → x = " + F(x)); }
    x = Q(60 * h - 360, 11);
    return W(h + "시와 " + (h + 1 === 12 ? 12 : h + 1) + "시 사이에 시계의 시침과 분침이 일직선이 되는(서로 반대 방향을 가리키는) 시각을 구하세요.", h + "시 " + F(x) + "분",
      "분침은 1분에 6°, 시침은 1분에 0.5°씩 움직여요. " + h + "시 x분에 시침은 (" + 30 * h + " + 0.5x)°, 분침은 6x° → 시침이 분침보다 180° 더 돌아가 있으므로 (" + 30 * h + " + 0.5x) " + M + " 6x = 180 → 5.5x = " + (30 * h - 180) + " → x = " + F(x));
  }
  function c_pump() { return retry(function () {
    var a = ri(2, 12), b = ri(a + 1, 24), L = lcm(a, b);
    if (pick([0, 1])) {
      var x = a * b / (b - a); if (!isInt(x) || x > 40) return null;
      return W("물탱크에 물을 가득 채우는 데 A 관으로는 " + a + "시간이 걸리고, 가득 찬 물을 B 관으로 모두 빼내는 데는 " + b + "시간이 걸립니다. 빈 물탱크에 A 관으로 물을 넣으면서 동시에 B 관으로 물을 빼면, 물탱크가 가득 차는 데 몇 시간이 걸리나요?", x + "시간",
        "물탱크의 들이를 1이라 하면 1시간에 A 관은 " + FE(1, a) + "만큼 채우고 B 관은 " + FE(1, b) + "만큼 빼요. x시간이 걸린다고 하면 (" + FE(1, a) + " " + M + " " + FE(1, b) + ")x = 1 → 양변에 " + L + jo(L, "을") + " 곱하면 " + lx(L / a - L / b, L, x));
    }
    var k = ri(1, a - 1), y = (a - k) * b / (b - a); if (!isInt(y) || y > 40) return null;
    return W("물탱크에 물을 가득 채우는 데 A 관으로는 " + a + "시간이 걸리고, 가득 찬 물을 B 관으로 모두 빼내는 데는 " + b + "시간이 걸립니다. 빈 물탱크에 처음 " + k + "시간 동안은 A 관으로 물을 넣기만 하다가, 그 후에는 B 관도 함께 열어 두었습니다. B 관을 연 지 몇 시간 후에 물탱크가 가득 차나요?", y + "시간 후",
      "물탱크의 들이를 1이라 하면 1시간에 A 관은 " + FE(1, a) + "만큼 채우고 B 관은 " + FE(1, b) + "만큼 빼요. B 관을 연 지 x시간 후라 하면 " + FE(k, a) + " + (" + FE(1, a) + " " + M + " " + FE(1, b) + ")x = 1 → 양변에 " + L + jo(L, "을") + " 곱하면 " + (L * k / a) + " + " + ka(L / a - L / b) + " = " + L + " → " + lx(L / a - L / b, L - L * k / a, y));
  }); }
  var lineqw = { word: 1, id: "lineqw", grade: "중1", name: "일차방정식의 활용", gen: function (lv) {
    return lv ? pick([a_rect, a_save])() : pick([a_some, a_consec, a_age, a_buy, a_rect, a_save])();
  } };

  /* =================================================================
     연립방정식의 활용 (중2)
     ================================================================= */
  function ans2(n1, v1, n2, v2) { return n1 + " " + v1 + ", " + n2 + " " + v2; }
  function s_two() { return retry(function () {
    var y = ri(3, 30), k = ri(2, 4), r = ri(-9, 9), x = k * y + r; if (!r || x <= y) return null;
    var S = x + y;
    return W("두 수의 합은 " + S + "이고, 큰 수는 작은 수의 " + k + "배보다 " + Math.abs(r) + "만큼 " + (r > 0 ? "큽니다" : "작습니다") + ". 두 수를 구하세요.", "큰 수 " + x + ", 작은 수 " + y,
      "큰 수를 x, 작은 수를 y라 하면 x + y = " + S + ", x = " + lin(k, r, "y") + " → 둘째 식을 첫째 식에 대입하면 (" + lin(k, r, "y") + ") + y = " + S + " → " + lx(k + 1, S - r, y, "y") + ", x = " + x);
  }); }
  function s_count() { return retry(function () {
    var c = pick([0, 1, 2]), a, b, x, y, A, B, u, intro;
    if (c === 0) { a = 1000 * ri(3, 8); b = 500 * ri(2, a / 500 - 1); x = ri(2, 15); y = ri(2, 20); A = "어른"; B = "어린이"; u = "명";
      intro = "어느 박물관의 입장료는 어른이 " + cm(a) + "원, 어린이가 " + cm(b) + "원입니다. 어른과 어린이를 합하여 " + (x + y) + "명이 입장하고 입장료로 모두 " + cm(a * x + b * y) + "원을 냈습니다. 입장한 어른과 어린이는 각각 몇 명인가요?"; }
    else if (c === 1) { a = 100; b = 500; x = ri(2, 25); y = ri(2, 25); A = "100원짜리"; B = "500원짜리"; u = "개";
      intro = "저금통에 100원짜리 동전과 500원짜리 동전이 합하여 " + (x + y) + "개 들어 있고, 금액은 모두 " + cm(a * x + b * y) + "원입니다. 100원짜리 동전과 500원짜리 동전은 각각 몇 개인가요?"; }
    else { a = 2; b = 3; x = ri(3, 20); y = ri(2, 12); A = "2점 슛"; B = "3점 슛"; u = "개";
      intro = "어느 농구 선수가 한 경기에서 2점 슛과 3점 슛만으로 " + (x + y) + "개의 골을 넣어 " + (2 * x + 3 * y) + "점을 얻었습니다. 2점 슛과 3점 슛은 각각 몇 개 넣었나요?"; }
    var n = x + y, T = a * x + b * y;
    return W(intro, ans2(A, x + u, B, y + u),
      A + " x" + u + ", " + B + " y" + u + (joN(u, "이").slice(-1) === "이" ? "이라" : "라") + " 하면 x + y = " + n + ", " + lin(a, 0) + " + " + lin(b, 0, "y") + " = " + cm(T) + " → " +
      (b > a ? "첫째 식의 양변에 " + cm(a) + jo(a, "을") + " 곱하여 둘째 식에서 빼면 " + lx(b - a, T - a * n, y, "y") + ", x = " + x
        : "첫째 식의 양변에 " + cm(b) + jo(b, "을") + " 곱하여 둘째 식에서 빼면 " + lx(a - b, T - b * n, x) + ", y = " + y));
  }); }
  function s_wheel() {
    var x = ri(2, 20), y = ri(2, 20), n = x + y, Wh = 2 * x + 3 * y;
    return W("자전거 가게에 두발자전거와 세발자전거가 모두 " + n + "대 있고, 바퀴 수의 합은 " + Wh + "개입니다. 두발자전거와 세발자전거는 각각 몇 대인가요?", ans2("두발자전거", x + "대", "세발자전거", y + "대"),
      "두발자전거 x대, 세발자전거 y대라 하면 x + y = " + n + ", 2x + 3y = " + Wh + " → 첫째 식 × 2를 둘째 식에서 빼면 y = " + y + ", x = " + x);
  }
  function s_age() { return retry(function () {
    var c = ri(5, 16), n = ri(2, 10), k = pick([2, 3, 4]), after = pick([1, 0]), p;
    if (after) p = k * (c + n) - n; else { if (c - n < 1) return null; p = k * (c - n) + n; }
    if (p - c < 22 || p - c > 40 || p > 60) return null;
    var S = p + c, g = after ? n : -n, R = (k - 1) * g; // x − ky = (k−1)g
    return W("현재 아버지와 아들의 나이의 합은 " + S + "세입니다. " + n + "년 " + (after ? "후에는" : "전에는") + " 아버지의 나이가 아들의 나이의 " + k + "배" + (after ? "가 됩니다" : "였습니다") + ". 현재 아버지와 아들의 나이를 각각 구하세요.", ans2("아버지", p + "세", "아들", c + "세"),
      "현재 아버지를 x세, 아들을 y세라 하면 x + y = " + S + ", x" + sc(g) + " = " + k + "(y" + sc(g) + ") → x " + M + " " + k + "y = " + num(R) + " → 첫째 식에서 둘째 식을 빼면 " + lx(k + 1, S - R, c, "y") + ", x = " + p);
  }); }
  var COMBO = [[["사과", "개", "한 개"], ["배", "개", "한 개"]], [["볼펜", "자루", "한 자루"], ["공책", "권", "한 권"]], [["김밥", "줄", "한 줄"], ["어묵", "개", "한 개"]]];
  function s_combo() { return retry(function () {
    var it = pick(COMBO), x = 100 * ri(5, 30), y = 100 * ri(5, 30), m1 = ri(1, 5), n1 = ri(1, 5), m2 = ri(1, 5), n2 = ri(1, 5);
    if (x === y || m1 * n2 === m2 * n1) return null;
    var P1 = m1 * x + n1 * y, P2 = m2 * x + n2 * y, A = it[0], B = it[1];
    return W(A[0] + " " + joN(m1 + A[1], "과") + " " + B[0] + " " + n1 + B[1] + "의 값은 " + cm(P1) + "원이고, " + A[0] + " " + joN(m2 + A[1], "과") + " " + B[0] + " " + n2 + B[1] + "의 값은 " + cm(P2) + "원입니다. " + A[0] + " " + joN(A[2], "과") + " " + B[0] + " " + B[2] + "의 값을 각각 구하세요.", ans2(A[0] + " " + A[2], cm(x) + "원", B[0] + " " + B[2], cm(y) + "원"),
      A[0] + " " + joN(A[2], "을") + " x원, " + B[0] + " " + joN(B[2], "을") + " y원이라 하면 " + ka(m1) + " + " + ka(n1, "y") + " = " + cm(P1) + ", " + ka(m2) + " + " + ka(n2, "y") + " = " + cm(P2) + " → x = " + cm(x) + ", y = " + cm(y));
  }); }
  // 실전
  function t_updown() { return retry(function () {
    var a = pick([2, 3, 4]), b = pick([4, 5, 6]), x = ri(1, 8), y = ri(1, 8); if (a >= b || x === y) return null;
    var t1 = 60 * x / a + 60 * y / b, t2 = 60 * y / a + 60 * x / b; if (!isInt(t1) || !isInt(t2)) return null;
    return W("A 지점에서 B 지점으로 가는 길은 오르막길과 내리막길로 되어 있습니다. 오르막길은 시속 " + a + " km, 내리막길은 시속 " + b + " km로 걸었더니 A에서 B로 갈 때는 " + hm(t1) + ", 같은 길로 B에서 A로 돌아올 때는 " + hm(t2) + "이 걸렸습니다. A에서 B로 갈 때의 오르막길과 내리막길의 거리를 각각 구하세요.", ans2("오르막길", x + " km", "내리막길", y + " km"),
      "갈 때의 오르막길을 x km, 내리막길을 y km라 하면 돌아올 때는 y km가 오르막, x km가 내리막이에요 → " + FE("x", a) + " + " + FE("y", b) + " = " + F(Q(t1, 60)) + ", " + FE("y", a) + " + " + FE("x", b) + " = " + F(Q(t2, 60)) + " → x = " + x + ", y = " + y);
  }); }
  function t_prod() { return retry(function () {
    var A = 10 * ri(10, 50), B = 10 * ri(10, 50), p = pick([5, 10, 15, 20, 25, 30]), q = pick([5, 10, 15, 20]), dA = A * p / 100, dB = B * q / 100, D = dA - dB;
    if (!isInt(dA) || !isInt(dB) || !D) return null;
    return W("어느 공장에서 지난달에 두 제품 A, B를 합하여 " + (A + B) + "개 생산하였습니다. 이번 달에는 지난달에 비하여 A 제품은 " + p + "% 늘고, B 제품은 " + q + "% 줄어서 전체 생산량이 " + Math.abs(D) + "개 " + (D > 0 ? "늘었습니다" : "줄었습니다") + ". 이번 달 A 제품과 B 제품의 생산량을 각각 구하세요.", ans2("A", (A + dA) + "개", "B", (B - dB) + "개"),
      "지난달 A를 x개, B를 y개라 하면 x + y = " + (A + B) + ", " + FE(p, 100) + "x " + M + " " + FE(q, 100) + "y = " + num(D) + " → 둘째 식의 양변에 100을 곱하면 " + ka(p) + " " + M + " " + ka(q, "y") + " = " + cm(100 * D) + " → x = " + A + ", y = " + B +
      " → 이번 달 A는 " + A + " + " + dA + " = " + (A + dA) + "개, B는 " + B + " " + M + " " + dB + " = " + (B - dB) + "개");
  }); }
  function t_digit() { return retry(function () {
    var t = ri(1, 9), u = ri(1, 9); if (t === u) return null;
    var N = 10 * t + u, k = N / (t + u); if (!isInt(k)) return null;
    var d = 9 * (u - t);
    return W("두 자리의 자연수가 있습니다. 이 수는 각 자리의 숫자의 합의 " + k + "배이고, 십의 자리 숫자와 일의 자리 숫자를 바꾼 수는 처음 수보다 " + Math.abs(d) + " " + (d > 0 ? "큽니다" : "작습니다") + ". 처음 수를 구하세요.", String(N),
      "십의 자리 숫자를 x, 일의 자리 숫자를 y라 하면 10x + y = " + k + "(x + y), (10y + x) " + M + " (10x + y) = " + num(d) + " → " + poly([[10 - k, "x"], [-(k - 1), "y"]]) + " = 0, " + (d > 0 ? "y " + M + " x = " + d / 9 : "x " + M + " y = " + (-d / 9)) + " → x = " + t + ", y = " + u + " → " + N);
  }); }
  function t_rps() { return retry(function () {
    var nm = pick(NAMES), a = ri(2, 4), b = ri(1, a - 1), x = ri(3, 15), y = ri(3, 15); if (x === y) return null;
    var p = a * x - b * y, q = a * y - b * x; if (!p || !q) return null;
    function pos(v) { return v > 0 ? v + "계단 위" : (-v) + "계단 아래"; }
    return W(joN(nm[0], "과") + " " + joN(nm[1], "이") + " 계단의 같은 칸에서 가위바위보를 하여 이긴 사람은 " + a + "계단 올라가고, 진 사람은 " + b + "계단 내려가기로 하였습니다. 얼마 후 " + joN(nm[0], "은") + " 처음 위치보다 " + pos(p) + ", " + joN(nm[1], "은") + " 처음 위치보다 " + pos(q) + "에 있었습니다. " + joN(nm[0], "이") + " 이긴 횟수와 진 횟수를 구하세요. (단, 비기는 경우는 없어요.)", "이긴 횟수 " + x + "번, 진 횟수 " + y + "번",
      joN(nm[0], "이") + " 이긴 횟수를 x번, 진 횟수를 y번이라 하면 " + joN(nm[1], "은") + " y번 이기고 x번 졌어요 → " + ka(a) + " " + M + " " + ka(b, "y") + " = " + num(p) + ", " + ka(a, "y") + " " + M + " " + ka(b) + " = " + num(q) + " → 두 식을 더하면 " + (a - b === 1 ? "" : (a - b) + "(x + y) = " + (p + q) + " → ") + "x + y = " + (x + y) + " → x = " + x + ", y = " + y);
  }); }
  var DISC = [["티셔츠", "바지"], ["가방", "신발"], ["모자", "장갑"]];
  function t_disc() { return retry(function () {
    var it = pick(DISC), X0 = 1000 * ri(10, 60), Y0 = 1000 * ri(10, 60), p = pick([10, 20, 25, 30, 40]), q = pick([10, 20, 25, 30, 40]);
    if (p === q || X0 === Y0) return null;
    var P = X0 * (100 - p) / 100 + Y0 * (100 - q) / 100;
    return W("정가의 합이 " + cm(X0 + Y0) + "원인 " + joN(it[0], "과") + " " + joN(it[1], "을") + " " + joN(it[0], "은") + " 정가의 " + p + "%, " + joN(it[1], "은") + " 정가의 " + q + "%를 할인받아 모두 " + cm(P) + "원에 샀습니다. " + joN(it[0], "과") + " " + it[1] + "의 정가를 각각 구하세요.", ans2(it[0], cm(X0) + "원", it[1], cm(Y0) + "원"),
      it[0] + "의 정가를 x원, " + it[1] + "의 정가를 y원이라 하면 x + y = " + cm(X0 + Y0) + ", " + dx(100 - p, 2) + " + " + dx(100 - q, 2, "y") + " = " + cm(P) + " → x = " + cm(X0) + ", y = " + cm(Y0));
  }); }
  function t_frac() { return retry(function () {
    var a = pick([2, 3, 4, 5, 6]), b = pick([2, 3, 4, 5, 6]); if (a === b) return null;
    var x = a * ri(2, 6), y = b * ri(2, 6), k = x / a + y / b, L = lcm(a, b);
    var ctx = pick([["안경을 써서, 안경을 쓴 학생은", "안경을 쓴"], ["운동부에 들어 있어서, 운동부 학생은", "운동부인"]]);
    return W("어느 반의 학생 " + (x + y) + "명 중에서 남학생의 " + FE(1, a) + "과 여학생의 " + FE(1, b) + "이 " + ctx[0] + " 모두 " + k + "명입니다. 이 반의 남학생 수와 여학생 수를 구하세요.", ans2("남학생", x + "명", "여학생", y + "명"),
      "남학생을 x명, 여학생을 y명이라 하면 x + y = " + (x + y) + ", " + FE("1", a) + "x + " + FE("1", b) + "y = " + k + " → 둘째 식의 양변에 " + L + jo(L, "을") + " 곱하면 " + ka(L / a) + " + " + ka(L / b, "y") + " = " + L * k + " → x = " + x + ", y = " + y);
  }); }
  // 도전
  function u_train() { return retry(function () {
    var L = 10 * ri(10, 25), v = ri(15, 35), t2 = ri(10, 60), a = L + v * t2, t1 = t2 + 2 * L / v; if (!isInt(t1) || a > 3000) return null;
    return W("일정한 속력으로 달리는 기차가 길이 " + cm(a) + " m인 다리를 완전히 건너는 데 " + t1 + "초가 걸렸고, 기차 전체가 다리 위에 있었던 시간은 " + t2 + "초였습니다. 이 기차의 길이와 속력을 구하세요.", "길이 " + L + " m, 초속 " + v + " m",
      "기차의 길이를 x m, 속력을 초속 y m라 하면 다리를 완전히 건널 때 달린 거리는 (" + cm(a) + " + x) m, 기차 전체가 다리 위에 있는 동안 달린 거리는 (" + cm(a) + " " + M + " x) m → " + cm(a) + " + x = " + ka(t1, "y") + ", " + cm(a) + " " + M + " x = " + ka(t2, "y") +
      " → 두 식을 더하면 " + cm(2 * a) + " = " + ka(t1 + t2, "y") + " → y = " + v + ", x = " + L);
  }); }
  function u_boat() { return retry(function () {
    var x = ri(8, 25), y = ri(1, 6), D = ri(6, 60); if (x <= y + 2) return null;
    var tu = 60 * D / (x - y), td = 60 * D / (x + y); if (!isInt(tu) || !isInt(td)) return null;
    function tt(t) { var q = Q(t, 60); return q[1] === 1 ? (q[0] === 1 ? "(" : q[0] + "(") : F(q) + "("; }
    return W("배를 타고 강을 따라 " + D + " km 떨어진 두 지점을 왕복하는데, 강을 거슬러 올라갈 때는 " + hm(tu) + ", 강을 따라 내려올 때는 " + hm(td) + "이 걸렸습니다. 정지한 물에서의 배의 속력과 강물의 속력은 각각 시속 몇 km인가요? (단, 배와 강물의 속력은 일정해요.)", ans2("배", "시속 " + x + " km", "강물", "시속 " + y + " km"),
      "정지한 물에서 배의 속력을 시속 x km, 강물의 속력을 시속 y km라 하면 올라갈 때는 시속 (x " + M + " y) km, 내려올 때는 시속 (x + y) km → " + tt(tu) + "x " + M + " y) = " + D + ", " + tt(td) + "x + y) = " + D + " → x " + M + " y = " + (x - y) + ", x + y = " + (x + y) + " → x = " + x + ", y = " + y);
  }); }
  function u_mix() { return retry(function () {
    var a = ri(2, 20), b = ri(2, 20), m1 = ri(1, 5), n1 = ri(1, 5), m2 = ri(1, 5), n2 = ri(1, 5);
    if (a === b || m1 * n2 === m2 * n1) return null;
    var c1 = (a * m1 + b * n1) / (m1 + n1), c2 = (a * m2 + b * n2) / (m2 + n2); if (!isInt(c1) || !isInt(c2)) return null;
    return W("농도가 다른 두 소금물 A, B가 있습니다. A를 " + 100 * m1 + " g, B를 " + 100 * n1 + " g 섞으면 " + c1 + "%의 소금물이 되고, A를 " + 100 * m2 + " g, B를 " + 100 * n2 + " g 섞으면 " + c2 + "%의 소금물이 됩니다. 두 소금물 A, B의 농도를 각각 구하세요.", ans2("A", a + "%", "B", b + "%"),
      "A의 농도를 x%, B의 농도를 y%라 하면 섞기 전과 후의 소금의 양이 같으므로 " + FE("x", 100) + " × " + 100 * m1 + " + " + FE("y", 100) + " × " + 100 * n1 + " = " + FE(c1, 100) + " × " + 100 * (m1 + n1) + ", " + FE("x", 100) + " × " + 100 * m2 + " + " + FE("y", 100) + " × " + 100 * n2 + " = " + FE(c2, 100) + " × " + 100 * (m2 + n2) +
      " → 간단히 하면 " + ka(m1) + " + " + ka(n1, "y") + " = " + c1 * (m1 + n1) + ", " + ka(m2) + " + " + ka(n2, "y") + " = " + c2 * (m2 + n2) + " → x = " + a + ", y = " + b);
  }); }
  function u_profit() { return retry(function () {
    var A = 1000 * ri(5, 50), B = 1000 * ri(5, 50), p = pick([10, 20, 25, 30, 40]), q = pick([10, 20, 25, 30, 40]);
    if (A === B || p === q) return null;
    var P = A * p / 100 + B * q / 100;
    return W("두 상품 A, B의 원가의 합은 " + cm(A + B) + "원입니다. A는 원가의 " + p + "%, B는 원가의 " + q + "%의 이익을 붙여 정가를 정하고 두 상품을 모두 정가에 팔았더니 이익이 모두 " + cm(P) + "원이었습니다. 두 상품 A, B의 원가를 각각 구하세요.", ans2("A", cm(A) + "원", "B", cm(B) + "원"),
      "A의 원가를 x원, B의 원가를 y원이라 하면 x + y = " + cm(A + B) + ", " + FE(p, 100) + "x + " + FE(q, 100) + "y = " + cm(P) + " → 둘째 식의 양변에 100을 곱하면 " + ka(p) + " + " + ka(q, "y") + " = " + cm(100 * P) + " → x = " + cm(A) + ", y = " + cm(B));
  }); }
  function u_work() { return retry(function () {
    var TA = ri(3, 30), TB = ri(3, 30); if (TA === TB) return null;
    var k = TA * TB / (TA + TB); if (!isInt(k)) return null;
    var p = ri(1, TA - 1), q = TB * (TA - p) / TA; if (p === k || !isInt(q) || q < 1) return null;
    return W("어떤 일을 A, B 두 사람이 함께 하면 " + k + "일 만에 끝낼 수 있습니다. 이 일을 A가 혼자 " + p + "일 동안 한 후, 나머지를 B가 혼자 " + q + "일 동안 하여 끝냈습니다. 이 일을 A가 혼자 하면 며칠이 걸리나요?", TA + "일",
      "전체 일의 양을 1, A와 B가 하루에 하는 일의 양을 각각 x, y라 하면 " + ka(k) + " + " + ka(k, "y") + " = 1, " + ka(p) + " + " + ka(q, "y") + " = 1 → x = " + FE(1, TA) + ", y = " + FE(1, TB) + " → A가 혼자 하면 " + TA + "일");
  }); }
  function u_pass() { return retry(function () {
    var c = ri(1, 5), d = ri(1, 5), e = ri(1, 5), f = ri(1, 5), k = ri(2, 12), t = ri(2, 20);
    if (c * f === d * e || gcd(c, d) !== 1 || gcd(e, f) !== 1) return null;
    var Mn = c * k + e * t, Wn = d * k + f * t, g = gcd(Mn, Wn), a = Mn / g, b = Wn / g;
    if (a > 9 || b > 9 || a * d === b * c || a * f === b * e) return null;
    var n = (c + d) * k, x = e * t, y = f * t;
    return W("어느 회사의 입사 시험에서 지원자의 남녀의 비는 " + a + " : " + b + ", 합격자의 남녀의 비는 " + c + " : " + d + ", 불합격자의 남녀의 비는 " + e + " : " + f + "입니다. 합격자가 " + n + "명일 때, 지원자는 모두 몇 명인가요?", (n + x + y) + "명",
      "합격자는 남자 " + c * k + "명, 여자 " + d * k + "명이에요. 불합격자를 남자 x명, 여자 y명이라 하면 x : y = " + e + " : " + f + " → " + poly([[f, "x"], [-e, "y"]]) + " = 0, (" + c * k + " + x) : (" + d * k + " + y) = " + a + " : " + b + " → " + poly([[b, "x"], [-a, "y"]]) + " = " + num(a * d * k - b * c * k) +
      " → x = " + x + ", y = " + y + " → 지원자는 " + n + " + " + x + " + " + y + " = " + (n + x + y) + "명");
  }); }
  var sysw = { word: 1, id: "sysw", grade: "중2", name: "연립방정식의 활용", gen: function (lv) {
    return lv ? pick([s_combo, s_age])() : pick([s_two, s_count, s_wheel, s_age, s_combo])();
  } };

  /* =================================================================
     일차부등식의 활용 (중2)
     ================================================================= */
  function n_nat() { return retry(function () {
    if (pick([0, 1])) {
      var a = ri(2, 6), b = ri(1, 15), c = ri(5, 60), le = pick([0, 1]), B = b + c, ans = le ? Math.floor(B / a) : Math.ceil(B / a) - 1;
      if (ans < 2) return null;
      return W("어떤 자연수의 " + a + "배에서 " + b + jo(b, "을") + " 뺀 수는 " + c + (le ? " 이하입니다" : "보다 작습니다") + ". 이러한 자연수 중에서 가장 큰 수를 구하세요.", String(ans),
        "어떤 자연수를 x라 하면 " + a + "x " + M + " " + b + " " + (le ? "≤" : LT) + " " + c + " → " + a + "x " + (le ? "≤" : LT) + " " + B + " → x " + (le ? "≤" : LT) + " " + F(Q(B, a)) + " → 가장 큰 자연수는 " + ans);
    }
    var p = ri(1, 4), q = ri(p + 1, 7), d = ri(1, 12), e = ri(1, 15), R = Q(d + e, q - p), mn = Math.floor(R[0] / R[1]) + 1;
    return W("어떤 자연수의 " + q + "배에서 " + e + jo(e, "을") + " 뺀 수는 그 수의 " + p + "배에 " + d + jo(d, "을") + " 더한 수보다 큽니다. 이러한 자연수 중에서 가장 작은 수를 구하세요.", String(mn),
      "어떤 자연수를 x라 하면 " + q + "x " + M + " " + e + " " + GT + " " + lin(p, d) + " → " + ka(q - p) + " " + GT + " " + (d + e) + " → x " + GT + " " + F(R) + " → 가장 작은 자연수는 " + mn);
  }); }
  function n_consec() { return retry(function () {
    var kind = pick([["자연수", 1], ["짝수", 2], ["홀수", 2]]), k = kind[1], S = ri(20, 150), le = pick([0, 1]), x = le ? Math.floor(S / 3) : Math.ceil(S / 3) - 1;
    while (k === 2 && (kind[0] === "짝수" ? x % 2 : x % 2 === 0)) x--;
    if (x - k < 1) return null;
    return W("연속하는 세 " + kind[0] + "의 합이 " + S + (le ? " 이하일" : "보다 작을") + " 때, 이러한 세 " + kind[0] + " 중에서 가장 큰 세 수를 구하세요.", (x - k) + ", " + x + ", " + (x + k),
      "가운데 수를 x라 하면 (x " + M + " " + k + ") + x + (x + " + k + ") " + (le ? "≤" : LT) + " " + S + " → 3x " + (le ? "≤" : LT) + " " + S + " → x " + (le ? "≤" : LT) + " " + F(Q(S, 3)) + " → 가장 큰 " + kind[0] + " x = " + x + " → 세 수는 " + (x - k) + ", " + x + ", " + (x + k));
  }); }
  var PACK = [["아이스크림", "개", "상자"], ["장미", "송이", "포장지"], ["빵", "개", "바구니"]];
  function n_budget() { return retry(function () {
    var it = pick(PACK), a = 100 * ri(5, 25), b = 100 * ri(5, 30), T = 1000 * ri(5, 30), R = Q(T - b, a), mx = Math.floor(R[0] / R[1]);
    if (mx < 3 || R[1] === 1) return null;
    return W("한 " + it[1] + "에 " + cm(a) + "원인 " + joN(it[0], "을") + " 사서 " + cm(b) + "원짜리 " + it[2] + "에 담아 전체 가격이 " + cm(T) + "원 이하가 되게 하려고 합니다. " + joN(it[0], "은") + " 최대 몇 " + it[1] + "까지 살 수 있나요?", mx + it[1],
      joN(it[0], "을") + " x" + it[1] + " 산다면 " + cm(a) + "x + " + cm(b) + " ≤ " + cm(T) + " → " + cm(a) + "x ≤ " + cm(T - b) + " → x ≤ " + F(R) + " → 최대 " + mx + it[1]);
  }); }
  function n_elev() { return retry(function () {
    var Wm = 50 * ri(8, 20), m = ri(50, 90), c = ri(12, 40), R = Q(Wm - m, c), mx = Math.floor(R[0] / R[1]); if (R[1] === 1 || mx < 5) return null;
    return W("최대 " + Wm + " kg까지 실을 수 있는 엘리베이터에 몸무게가 " + m + " kg인 사람이 한 개에 " + c + " kg인 상자를 실어 운반하려고 합니다. 한 번에 상자를 최대 몇 개까지 실을 수 있나요?", mx + "개",
      "상자를 x개 싣는다면 " + m + " + " + c + "x ≤ " + Wm + " → " + c + "x ≤ " + (Wm - m) + " → x ≤ " + F(R) + " → 최대 " + mx + "개");
  }); }
  function n_save() { return retry(function () {
    var A = 1000 * ri(5, 40), a = 1000 * ri(2, 9), T = 10000 * ri(5, 15), R = Q(T - A, a); if (T <= A) return null;
    var mn = Math.floor(R[0] / R[1]) + 1;
    return W("현재 통장에 " + cm(A) + "원이 들어 있고, 다음 달부터 매달 " + cm(a) + "원씩 예금하려고 합니다. 예금액이 처음으로 " + cm(T) + "원보다 많아지는 것은 몇 개월 후인가요?", mn + "개월 후",
      "x개월 후의 예금액은 (" + cm(A) + " + " + cm(a) + "x)원 → " + cm(A) + " + " + cm(a) + "x " + GT + " " + cm(T) + " → " + cm(a) + "x " + GT + " " + cm(T - A) + " → x " + GT + " " + F(R) + " → " + mn + "개월 후");
  }); }
  var MIXB = [["장미", "안개꽃", "송이"], ["볼펜", "연필", "자루"], ["초콜릿", "사탕", "개"]];
  function n_mixbuy() { return retry(function () {
    var it = pick(MIXB), a = 100 * ri(8, 25), b = 100 * ri(3, a / 100 - 2), n = ri(8, 20), x0 = ri(2, n - 2), T = a * x0 + b * (n - x0) + 100 * ri(0, (a - b) / 100 - 1);
    var R = Q(T - b * n, a - b);
    return W("한 " + it[2] + "에 " + cm(a) + "원인 " + joN(it[0], "과") + " 한 " + it[2] + "에 " + cm(b) + "원인 " + joN(it[1], "을") + " 합하여 " + n + it[2] + " 사려고 합니다. 전체 가격이 " + cm(T) + "원 이하가 되게 하려면 " + joN(it[0], "은") + " 최대 몇 " + it[2] + "까지 살 수 있나요?", x0 + it[2],
      joN(it[0], "을") + " x" + it[2] + " 사면 " + joN(it[1], "은") + " (" + n + " " + M + " x)" + it[2] + " → " + cm(a) + "x + " + cm(b) + "(" + n + " " + M + " x) ≤ " + cm(T) + " → " + cm(a - b) + "x ≤ " + cm(T - b * n) + " → x ≤ " + F(R) + " → 최대 " + x0 + it[2]);
  }); }
  // 실전
  function p_online() { return retry(function () {
    var it = pick([["음료수", "병"], ["휴지", "묶음"], ["라면", "봉지"]]), a = 100 * ri(8, 30), b = a - 100 * ri(1, 6), c = 500 * ri(4, 8), R = Q(c, a - b);
    if (b < 300) return null;
    var mn = Math.floor(R[0] / R[1]) + 1;
    return W("동네 가게에서는 " + it[0] + " 한 " + it[1] + "에 " + cm(a) + "원이고, 인터넷 쇼핑몰에서는 한 " + it[1] + "에 " + cm(b) + "원이지만 배송비가 " + cm(c) + "원 듭니다. " + joN(it[0], "을") + " 몇 " + it[1] + " 이상 사야 인터넷 쇼핑몰에서 사는 것이 유리한가요?", mn + it[1] + " 이상",
      it[0] + " x" + joN(it[1], "을") + " 산다면 (인터넷 쇼핑몰 가격) " + LT + " (동네 가게 가격)이어야 하므로 " + cm(b) + "x + " + cm(c) + " " + LT + " " + cm(a) + "x → " + cm(a - b) + "x " + GT + " " + cm(c) + " → x " + GT + " " + F(R) + " → " + mn + it[1] + " 이상");
  }); }
  function p_plan() { return retry(function () {
    var a = 1000 * ri(5, 20), b = a + 1000 * ri(2, 15), p = 10 * ri(10, 30), q = p - 10 * ri(2, 10); if (q < 50) return null;
    var R = Q(b - a, p - q), mn = Math.floor(R[0] / R[1]) + 1;
    return W("휴대 전화 요금제 A는 한 달 기본요금이 " + cm(a) + "원이고 통화 1분당 " + p + "원, 요금제 B는 한 달 기본요금이 " + cm(b) + "원이고 통화 1분당 " + q + "원입니다. 한 달에 통화를 몇 분 이상 해야 요금제 B가 A보다 유리한가요? (단, 통화 시간은 분 단위로 계산해요.)", mn + "분 이상",
      "한 달 통화 시간을 x분이라 하면 (B의 요금) " + LT + " (A의 요금)이어야 하므로 " + cm(b) + " + " + q + "x " + LT + " " + cm(a) + " + " + p + "x → " + (p - q) + "x " + GT + " " + cm(b - a) + " → x " + GT + " " + F(R) + " → " + mn + "분 이상");
  }); }
  function p_photo() { return retry(function () {
    var n = pick([5, 6, 8, 10]), p = 10 * ri(5, 20), q = p + 10 * ri(2, 15), c = 100 * ri(10, 60);
    if (c <= q * n) return null;
    var R = Q(c - p * n, q - p), mn = Math.ceil(R[0] / R[1]); if (mn <= n || mn > 80) return null;
    return W("사진을 인화하는 데 " + n + "장까지는 " + cm(c) + "원이고, " + n + "장을 넘으면 한 장에 " + p + "원씩 추가됩니다. 사진 한 장의 평균 가격이 " + q + "원 이하가 되려면 사진을 최소 몇 장 인화해야 하나요?", mn + "장",
      "x장(x " + GT + " " + n + ")을 인화한다면 전체 가격은 " + cm(c) + " + " + p + "(x " + M + " " + n + ")원 → " + cm(c) + " + " + p + "(x " + M + " " + n + ") ≤ " + q + "x → " + cm(c - p * n) + " + " + p + "x ≤ " + q + "x → " + (q - p) + "x ≥ " + cm(c - p * n) + " → x ≥ " + F(R) + " → 최소 " + mn + "장");
  }); }
  function p_save() { return retry(function () {
    var A = 1000 * ri(20, 60), B = 1000 * ri(2, 19), a = 1000 * ri(1, 4), b = a + 1000 * ri(1, 4); if (A <= B) return null;
    var R = Q(A - B, b - a), mn = Math.floor(R[0] / R[1]) + 1;
    return W("현재 형의 예금액은 " + cm(A) + "원, 동생의 예금액은 " + cm(B) + "원입니다. 다음 달부터 매달 형은 " + cm(a) + "원씩, 동생은 " + cm(b) + "원씩 예금한다면, 동생의 예금액이 형의 예금액보다 많아지는 것은 몇 개월 후부터인가요?", mn + "개월 후",
      "x개월 후라 하면 " + cm(B) + " + " + cm(b) + "x " + GT + " " + cm(A) + " + " + cm(a) + "x → " + cm(b - a) + "x " + GT + " " + cm(A - B) + " → x " + GT + " " + F(R) + " → " + mn + "개월 후부터");
  }); }
  function p_walkrun() { return retry(function () {
    var a = pick([3, 4, 5, 6]), b = pick([6, 10, 12, 15]), D = ri(2, 12), T = 5 * ri(4, 30); if (b <= a) return null;
    var ka1 = 60 / a, kb = 60 / b, R = Q(T - kb * D, ka1 - kb); // x ≤ R
    if (R[0] <= 0 || R[0] >= D * R[1] || 10 % R[1]) return null;
    var ans = dec(R[0] * 10 / R[1]);
    return W("집에서 " + D + " km 떨어진 역까지 가는데, 처음에는 시속 " + a + " km로 걷다가 도중에 시속 " + b + " km로 뛰어서 " + hm(T) + " 이내에 도착하려고 합니다. 걸어간 거리는 최대 몇 km인가요?", ans + " km",
      "걸어간 거리를 x km라 하면 뛰어간 거리는 (" + D + " " + M + " x) km → " + FE("x", a) + " + " + FE(D + " " + M + " x", b) + " ≤ " + F(Q(T, 60)) + " → 양변에 60을 곱하면 " + ka(ka1) + " + " + kb + "(" + D + " " + M + " x) ≤ " + T + " → " + ka(ka1 - kb) + " ≤ " + (T - kb * D) + " → x ≤ " + F(R) + (R[1] === 1 ? "" : " = " + ans) + " → 최대 " + ans + " km");
  }); }
  // 도전
  function d_evap() { return retry(function () {
    var m = 100 * ri(1, 6), a = pick([4, 5, 6, 8, 10]), b, x;
    if (pick([0, 1])) {
      b = ri(a + 1, Math.min(3 * a, 30)); x = m * (b - a) / b; if (!isInt(x)) return null;
      return W(a + "%의 소금물 " + m + " g에서 물을 증발시켜 농도가 " + b + "% 이상인 소금물을 만들려고 합니다. 물을 최소 몇 g 증발시켜야 하나요?", x + " g",
        "증발시킬 물을 x g이라 하면 소금의 양은 그대로이므로 " + FE(a, 100) + " × " + m + " ≥ " + FE(b, 100) + " × (" + m + " " + M + " x) → 양변에 100을 곱하면 " + cm(a * m) + " ≥ " + cm(b * m) + " " + M + " " + b + "x → " + b + "x ≥ " + cm((b - a) * m) + " → x ≥ " + x + " → 최소 " + x + " g");
    }
    b = ri(a + 2, 25); x = m * (b - a) / (100 - b); if (!isInt(x)) return null;
    return W(a + "%의 소금물 " + m + " g에 소금을 더 넣어 농도가 " + b + "% 이상인 소금물을 만들려고 합니다. 소금을 최소 몇 g 넣어야 하나요?", x + " g",
      "넣을 소금을 x g이라 하면 " + FE(a, 100) + " × " + m + " + x ≥ " + FE(b, 100) + " × (" + m + " + x) → 양변에 100을 곱하면 " + cm(a * m) + " + 100x ≥ " + cm(b * m) + " + " + b + "x → " + (100 - b) + "x ≥ " + cm((b - a) * m) + " → x ≥ " + x + " → 최소 " + x + " g");
  }); }
  function d_mix() { return retry(function () {
    var a = ri(2, 20), b = ri(2, 20), c = ri(2, 20), m = 100 * ri(1, 6);
    if (!((a < c && c < b) || (a > c && c > b))) return null;
    var x = m * (c - a) / (b - c); if (!isInt(x) || x > 1500) return null;
    var up = a < c, sg = up ? "≥" : "≤";
    return W(a + "%의 소금물 " + m + " g에 " + b + "%의 소금물을 섞어서 농도가 " + c + "% " + (up ? "이상" : "이하") + "인 소금물을 만들려고 합니다. " + b + "%의 소금물을 최소 몇 g 섞어야 하나요?", x + " g",
      b + "%의 소금물을 x g 섞는다면 " + FE(a, 100) + " × " + m + " + " + FE(b, 100) + "x " + sg + " " + FE(c, 100) + " × (" + m + " + x) → 양변에 100을 곱하면 " + cm(a * m) + " + " + ka(b) + " " + sg + " " + cm(c * m) + " + " + ka(c) + " → " +
      (up ? ka(b - c) + " ≥ " + cm((c - a) * m) : ka(c - b) + " ≥ " + cm((a - c) * m)) + " → x ≥ " + x + " → 최소 " + x + " g");
  }); }
  function d_disc() { return retry(function () {
    var p = pick([20, 25, 30, 40, 50, 60]), q = pick([4, 5, 8, 10, 12, 15, 20]), C = 1000 * ri(5, 50); if (q >= p) return null;
    var r = 100 * (100 + q) / (100 + p); if (!isInt(r)) return null;
    var d = 100 - r, P = C * (100 + p) / 100;
    return W("원가가 " + cm(C) + "원인 상품에 원가의 " + p + "%의 이익을 붙여 정가를 정하였습니다. 이 상품을 할인하여 팔아도 원가의 " + q + "% 이상의 이익을 얻으려면 정가의 최대 몇 %까지 할인할 수 있나요?", d + "%",
      "정가는 " + cm(C) + " × " + dec(100 + p, 2) + " = " + cm(P) + "원. 정가의 x%를 할인하면 판매가는 " + cm(P) + "(1 " + M + " " + FE("x", 100) + ")원 → " + cm(P) + "(1 " + M + " " + FE("x", 100) + ") " + M + " " + cm(C) + " ≥ " + cm(C) + " × " + FE(q, 100) + " → " +
      cm(P) + " " + M + " " + dx(P, 2) + " ≥ " + cm(C * (100 + q) / 100) + " → " + dx(P, 2) + " ≤ " + cm(P - C * (100 + q) / 100) + " → x ≤ " + d + " → 최대 " + d + "%");
  }); }
  function d_park() { return retry(function () {
    var base = pick([30, 60]), a = 500 * ri(2, 6), b = pick([50, 100]), T = 1000 * ri(3, 15), R = Q(T - a, b); if (T <= a) return null;
    var mx = base + Math.floor(R[0] / R[1]); if (mx - base < 10) return null;
    return W("어느 주차장의 주차 요금은 처음 " + base + "분까지는 " + cm(a) + "원이고, " + base + "분이 지나면 1분마다 " + b + "원씩 추가됩니다. 주차 요금이 " + cm(T) + "원 이하가 되게 하려면 최대 몇 분 동안 주차할 수 있나요?", mx + "분",
      "x분(x " + GT + " " + base + ") 동안 주차한다면 " + cm(a) + " + " + b + "(x " + M + " " + base + ") ≤ " + cm(T) + " → " + b + "(x " + M + " " + base + ") ≤ " + cm(T - a) + " → x " + M + " " + base + " ≤ " + F(R) + " → x ≤ " + F(Q(R[0] + base * R[1], R[1])) + " → 최대 " + mx + "분");
  }); }
  function d_digit() { return retry(function () {
    var d = ri(1, 6), k = ri(2, 7), up = pick([1, 0]), list = [];
    for (var t = 1; t + d <= 9; t++) { var u = t + d, N = 10 * t + u; if (up ? N < k * (t + u) : N > k * (t + u)) list.push(N); }
    var all = 9 - d; if (!list.length || list.length === all) return null;
    // 10t + (t + d) < k(2t + d) → (11 − 2k)t < (k − 1)d
    var A = 11 - 2 * k, B = (k - 1) * d, sg = up ? LT : GT;
    if (!A) return null;
    var flip = A < 0, sg2 = flip ? (up ? GT : LT) : sg, R = Q(B, A);
    return W("일의 자리 숫자가 십의 자리 숫자보다 " + d + " 큰 두 자리의 자연수가 있습니다. 이 수가 각 자리의 숫자의 합의 " + k + "배보다 " + (up ? "작을" : "클") + " 때, 이러한 두 자리의 자연수를 모두 구하세요.", list.join(", "),
      "십의 자리 숫자를 x라 하면 일의 자리 숫자는 x + " + d + " → 10x + (x + " + d + ") " + sg + " " + k + "{x + (x + " + d + ")} → " + lin(11, d) + " " + sg + " " + lin(2 * k, k * d) + " → " + ka(A) + " " + sg + " " + B +
      (flip ? " → 음수로 나누면 부등호 방향이 바뀌어요" : "") + " → x " + sg2 + " " + F(R) + " → x는 1부터 " + (9 - d) + "까지의 자연수이므로 x = " + list.map(function (N) { return Math.floor(N / 10); }).join(", ") + " → " + list.join(", "));
  }); }
  var ineqw = { word: 1, id: "ineqw", grade: "중2", name: "일차부등식의 활용", gen: function (lv) {
    return lv ? n_mixbuy() : pick([n_nat, n_consec, n_budget, n_elev, n_save])();
  } };

  /* =================================================================
     일차함수의 활용 (중2)
     ================================================================= */
  function f_fill() { return retry(function () {
    var a = ri(2, 30), b = ri(2, 8), n = ri(4, 30), C = a + b * n; if (C > 300) return null;
    return W("물이 " + a + " L 들어 있는 물통에 1분에 " + b + " L씩 물을 넣습니다. x분 후 물통에 들어 있는 물의 양을 y L라 할 때, y를 x의 식으로 나타내고, 물통의 들이가 " + C + " L이면 물통이 가득 차는 것은 몇 분 후인지 구하세요.", "y = " + lin(b, a) + ", " + n + "분 후",
      "1분에 " + b + " L씩 늘어나므로 y = " + lin(b, a) + ". y = " + C + jo(C, "을") + " 대입하면 " + C + " = " + lin(b, a) + " → " + lx(b, C - a, n));
  }); }
  function f_boil() { return retry(function () {
    var T0 = ri(10, 30), d = ri(3, 12), Tt = pick([100, 100, 80, 90, 70]), n = (Tt - T0) / d; if (!isInt(n)) return null;
    return W("온도가 " + T0 + "°C인 물을 데우면 1분마다 온도가 " + d + "°C씩 올라갑니다. 데우기 시작한 지 x분 후 물의 온도를 y°C라 할 때, y를 x의 식으로 나타내고, 물의 온도가 " + Tt + "°C가 되는 것은 몇 분 후인지 구하세요.", "y = " + lin(d, T0) + ", " + n + "분 후",
      "1분마다 " + d + "°C씩 올라가므로 y = " + lin(d, T0) + ". y = " + Tt + jo(Tt, "을") + " 대입하면 " + Tt + " = " + lin(d, T0) + " → " + lx(d, Tt - T0, n));
  }); }
  function f_sound() {
    var y = "y = 0.6x + 331", head = "기온이 0°C일 때 공기 중에서 소리의 속력은 초속 331 m이고, 기온이 1°C 오를 때마다 초속 0.6 m씩 빨라집니다. 기온이 x°C일 때 소리의 속력을 초속 y m라 할 때, y를 x의 식으로 나타내고, ";
    if (pick([0, 1])) { var t = ri(2, 35), v = dec(3310 + 6 * t);
      return W(head + "기온이 " + t + "°C일 때 소리의 속력을 구하세요.", y + ", 초속 " + v + " m", y + ". x = " + t + jo(t, "을") + " 대입하면 y = 0.6 × " + t + " + 331 = " + v); }
    var t2 = 5 * ri(1, 7), v2 = dec(3310 + 6 * t2);
    return W(head + "소리의 속력이 초속 " + v2 + " m일 때의 기온을 구하세요.", y + ", " + t2 + "°C", y + ". y = " + v2 + jo(v2, "을") + " 대입하면 " + v2 + " = 0.6x + 331 → 0.6x = " + dec(6 * t2) + " → x = " + t2);
  }
  function f_fuel() { return retry(function () {
    var k = pick([8, 10, 12, 15, 16, 20]), a = ri(30, 60), r = ri(5, a - 10), x = k * (a - r);
    return W("휘발유가 " + a + " L 들어 있는 자동차가 1 L로 " + k + " km를 달립니다. x km를 달린 후 남은 휘발유의 양을 y L라 할 때, y를 x의 식으로 나타내고, 남은 휘발유가 " + r + " L일 때 달린 거리를 구하세요.", "y = " + pq([[[-1, k], "x"], [[a, 1], ""]]) + ", " + x + " km",
      "1 km를 달리는 데 " + FE(1, k) + " L가 들므로 y = " + pq([[[-1, k], "x"], [[a, 1], ""]]) + ". y = " + r + jo(r, "을") + " 대입하면 " + FE("x", k) + " = " + (a - r) + " → x = " + x);
  }); }
  function f_fee() { return retry(function () {
    var a = 1000 * ri(5, 20), b = 10 * ri(5, 30), n = 10 * ri(3, 30), T = a + b * n;
    return W("어느 휴대 전화 요금제는 한 달 기본요금이 " + cm(a) + "원이고, 통화 1분마다 " + b + "원씩 추가됩니다. 한 달 통화 시간이 x분일 때 요금을 y원이라 하면, y를 x의 식으로 나타내고, 한 달 요금이 " + cm(T) + "원일 때 통화 시간을 구하세요.", "y = " + b + "x + " + cm(a) + ", " + n + "분",
      "y = " + b + "x + " + cm(a) + ". y = " + cm(T) + jo(T, "을") + " 대입하면 " + b + "x = " + cm(T - a) + " → x = " + n);
  }); }
  function g_candle() { return retry(function () {
    var s = pick([[1, 2], [1, 1], [2, 1], [1, 3], [3, 2]]), L0 = ri(15, 40), t1 = ri(2, 12), t2 = t1 + ri(3, 16);
    var y1 = L0 - s[0] * t1 / s[1], y2 = L0 - s[0] * t2 / s[1]; if (!isInt(y1) || !isInt(y2) || y2 < 3) return null;
    var T = L0 * s[1] / s[0]; if (!isInt(T)) return null;
    var sl = Q(-s[0], s[1]), eq = "y = " + pq([[sl, "x"], [[L0, 1], ""]]);
    return W("일정한 빠르기로 길이가 줄어드는 양초에 불을 붙이고 " + t1 + "분 후에 길이를 재었더니 " + y1 + " cm였고, " + t2 + "분 후에는 " + y2 + " cm였습니다. 불을 붙이기 전 양초의 길이와, 양초가 다 타는 것은 불을 붙인 지 몇 분 후인지 구하세요.", L0 + " cm, " + T + "분 후",
      "x분 후 양초의 길이를 y cm라 하면 y = ax + b. 기울기 a = " + FE(y2 + " " + M + " " + y1, t2 + " " + M + " " + t1) + " = " + F(sl) + " → y = " + pq([[sl, "x"]]) + " + b에 x = " + t1 + ", y = " + y1 + jo(y1, "을") + " 대입하면 b = " + L0 + " → " + eq + " → 처음 길이 " + L0 + " cm, y = 0일 때 x = " + T);
  }); }
  function g_spring() { return retry(function () {
    var r = pick([[1, 10], [1, 5], [3, 10], [2, 5], [1, 2]]), L0 = ri(8, 25), w1 = 10 * ri(1, 5), w2 = w1 + 10 * ri(1, 6);
    var l1 = L0 + r[0] * w1 / r[1], l2 = L0 + r[0] * w2 / r[1]; if (!isInt(l1) || !isInt(l2)) return null;
    var Lt = l2 + ri(2, 10), wt = (Lt - L0) * r[1] / r[0]; if (!isInt(wt)) return null;
    var sl = Q(r[0], r[1]);
    return W("어떤 용수철에 무게가 " + w1 + " g인 추를 매달았더니 길이가 " + l1 + " cm, " + w2 + " g인 추를 매달았더니 " + l2 + " cm가 되었습니다. 용수철의 길이는 추의 무게에 대한 일차함수일 때, 추를 매달지 않았을 때의 용수철의 길이와, 용수철의 길이가 " + Lt + " cm가 되는 추의 무게를 구하세요.", L0 + " cm, " + wt + " g",
      "무게가 x g인 추를 매달았을 때 길이를 y cm라 하면 기울기 = " + FE(l2 + " " + M + " " + l1, w2 + " " + M + " " + w1) + " = " + F(sl) + " → y = " + pq([[sl, "x"]]) + " + b에 x = " + w1 + ", y = " + l1 + jo(l1, "을") + " 대입하면 b = " + L0 + " → y = " + pq([[sl, "x"], [[L0, 1], ""]]) +
      " → 처음 길이 " + L0 + " cm, y = " + Lt + "일 때 " + pq([[sl, "x"]]) + " = " + (Lt - L0) + " → x = " + wt);
  }); }
  function g_tanks() { return retry(function () {
    var a = ri(5, 40), p = ri(1, 6), q = ri(1, 6), x = ri(3, 20), b = a + (p + q) * x; if (b > 200) return null;
    var y = a + p * x;
    return W("물이 " + a + " L 들어 있는 물통 A에는 1분에 " + p + " L씩 물을 넣고, 물이 " + b + " L 들어 있는 물통 B에서는 1분에 " + q + " L씩 물을 빼냅니다. 두 물통에 들어 있는 물의 양이 같아지는 것은 몇 분 후이고, 그때 각 물통의 물의 양은 몇 L인가요?", x + "분 후, " + y + " L",
      "x분 후 물의 양을 y L라 하면 A는 y = " + lin(p, a) + ", B는 y = " + lin(-q, b) + " → " + lin(p, a) + " = " + lin(-q, b) + " → " + lx(p + q, b - a, x) + " → y = " + p + " × " + x + " + " + a + " = " + y);
  }); }
  function g_rectP() { return retry(function () {
    var h = ri(4, 12), w = ri(6, 16), v = pick([1, 2]), x0 = ri(1, Math.floor(w / v) - 1), k = Q(-v * h, 2), S = Q(2 * w * h - v * h * x0, 2);
    if (x0 < 1) return null;
    return W("AB = " + h + " cm, BC = " + w + " cm인 직사각형 ABCD에서 점 P가 점 B를 출발하여 변 BC를 따라 점 C까지 매초 " + v + " cm의 속력으로 움직입니다. x초 후 사각형 APCD의 넓이를 y cm²라 할 때, y를 x의 식으로 나타내고, 사각형 APCD의 넓이가 " + F(S) + " cm²가 되는 것은 몇 초 후인지 구하세요.", "y = " + pq([[k, "x"], [[w * h, 1], ""]]) + ", " + x0 + "초 후",
      "x초 후 BP = " + ka(v) + " cm이므로 PC = (" + w + " " + M + " " + ka(v) + ") cm. 사각형 APCD는 AD ∥ PC인 사다리꼴이므로 y = " + FE(1, 2) + " × {(" + w + " " + M + " " + ka(v) + ") + " + w + "} × " + h + " = " + pq([[k, "x"], [[w * h, 1], ""]]) + " → y = " + F(S) + "일 때 " + pq([[k, "x"], [[w * h, 1], ""]]) + " = " + F(S) + " → " + pq([[Q(v * h, 2), "x"]]) + " = " + F(Q(2 * w * h - S[0] * 2 / S[1], 2)) + " → x = " + x0);
  }); }
  function g_drive() { return retry(function () {
    var v = pick([40, 50, 60, 70, 80, 90]), D = 10 * ri(10, 40), r = 10 * ri(1, D / 10 - 3), m = 60 * (D - r) / v; if (!isInt(m) || m < 60 || m % 60 === 0) return null;
    return W("집에서 " + D + " km 떨어진 할머니 댁까지 자동차를 타고 시속 " + v + " km로 일정하게 갑니다. 출발한 지 x시간 후 할머니 댁까지 남은 거리를 y km라 할 때, y를 x의 식으로 나타내고, 남은 거리가 " + r + " km가 되는 것은 출발한 지 몇 시간 몇 분 후인지 구하세요.", "y = " + lin(-v, D) + ", " + hm(m) + " 후",
      "x시간 동안 " + v + "x km를 가므로 y = " + lin(-v, D) + ". y = " + r + jo(r, "을") + " 대입하면 " + v + "x = " + (D - r) + " → x = " + F(Q(D - r, v)) + " → " + F(Q(D - r, v)) + "시간 = " + hm(m));
  }); }
  function h_meet() { return retry(function () {
    var a = 10 * ri(4, 8), b = 10 * ri(10, 25), k = ri(3, 15), x = b * k / (b - a); if (!isInt(x)) return null;
    return W("형은 집에서 출발하여 분속 " + a + " m로 걸어가고, 동생은 형이 출발한 지 " + k + "분 후에 같은 곳에서 출발하여 같은 길을 분속 " + b + " m로 자전거를 타고 갑니다. 형이 출발한 지 x분 후 형과 동생이 집에서 떨어진 거리를 각각 y m라 할 때, 두 사람에 대한 식을 각각 나타내고(동생은 x ≥ " + k + "), 동생이 형을 따라잡는 것은 형이 출발한 지 몇 분 후인지 구하세요.", "형 y = " + a + "x, 동생 y = " + lin(b, -b * k) + ", " + x + "분 후",
      "형: y = " + a + "x, 동생은 (x " + M + " " + k + ")분 동안 갔으므로 y = " + b + "(x " + M + " " + k + ") = " + lin(b, -b * k) + " → 따라잡으면 거리가 같으므로 " + a + "x = " + lin(b, -b * k) + " → " + lx(b - a, b * k, x));
  }); }
  function h_taxi() { return retry(function () {
    var a = 100 * ri(38, 52), b = pick([100, 120, 150]), k = ri(5, 60), T = a + b * k, c = a - 20 * b;
    return W("어느 도시의 택시 요금은 처음 2 km까지는 " + cm(a) + "원이고, 2 km를 넘으면 100 m마다 " + b + "원씩 추가됩니다. 2 km보다 멀리 갈 때, 이동 거리가 x km일 때의 택시 요금을 y원이라 하면 y를 x의 식으로 나타내고, 요금이 " + cm(T) + "원일 때 이동 거리를 구하세요. (단, x km에서 2 km를 넘은 거리는 100 m 단위로 나누어떨어져요.)", "y = " + cm(10 * b) + "x" + sc(c) + ", " + dec(20 + k) + " km",
      "2 km를 넘은 거리 (x " + M + " 2) km 안에 100 m가 10(x " + M + " 2)번 들어 있으므로 y = " + cm(a) + " + " + b + " × 10(x " + M + " 2) = " + cm(10 * b) + "x" + sc(c) + ". y = " + cm(T) + jo(T, "을") + " 대입하면 " + cm(10 * b) + "x = " + cm(T - c) + " → x = " + dec(20 + k));
  }); }
  function h_thunder() { return retry(function () {
    var t = 5 * ri(1, 7), v = (3310 + 6 * t) / 10, s = ri(2, 9), D = v * s;
    if (pick([0, 1])) return W("기온이 x°C일 때 소리의 속력은 초속 (0.6x + 331) m입니다. 기온이 " + t + "°C인 날 번개가 보인 지 " + s + "초 후에 천둥소리를 들었다면, 번개가 친 곳까지의 거리는 몇 m인가요? (단, 번개의 빛은 보는 순간 바로 도착해요.)", cm(D) + " m",
      "기온이 " + t + "°C일 때 소리의 속력은 0.6 × " + t + " + 331 = " + v + " → 초속 " + v + " m. (거리) = (속력) × (시간) = " + v + " × " + s + " = " + cm(D) + " m");
    return W("기온이 x°C일 때 소리의 속력은 초속 (0.6x + 331) m입니다. 어느 날 " + cm(D) + " m 떨어진 곳에서 친 번개를 본 지 " + s + "초 후에 천둥소리를 들었다면, 이날의 기온은 몇 °C인가요? (단, 번개의 빛은 보는 순간 바로 도착해요.)", t + "°C",
      "소리의 속력은 " + cm(D) + " ÷ " + s + " = " + v + " → 초속 " + v + " m. 0.6x + 331 = " + v + " → 0.6x = " + dec(6 * t) + " → x = " + t);
  }); }
  function h_delay() { return retry(function () {
    var a = 10 * ri(4, 15), p = ri(2, 8), q = ri(2, 8), k = ri(2, 10), x = (a + q * k) / (p + q);
    if (!isInt(x) || x <= k || a - p * x < 0) return null;
    var y = a - p * x;
    return W("물이 " + a + " L 들어 있는 물통 A에서 1분에 " + p + " L씩 물을 빼기 시작했습니다. 빈 물통 B에는 A에서 물을 빼기 시작한 지 " + k + "분 후부터 1분에 " + q + " L씩 물을 넣습니다. 두 물통의 물의 양이 같아지는 것은 A에서 물을 빼기 시작한 지 몇 분 후이고, 그때 물의 양은 몇 L인가요?", x + "분 후, " + y + " L",
      "A에서 물을 빼기 시작한 지 x분 후 물의 양을 y L라 하면 A는 y = " + lin(-p, a) + ", B는 (x " + M + " " + k + ")분 동안 넣었으므로 y = " + q + "(x " + M + " " + k + ") = " + lin(q, -q * k) + " → " + lin(-p, a) + " = " + lin(q, -q * k) + " → " + lx(p + q, a + q * k, x) + " → y = " + y);
  }); }
  function h_trap() { return retry(function () {
    var h = ri(4, 12), p = ri(3, 10), q = p + ri(3, 12), v = pick([1, 2]), x0 = ri(1, Math.floor(q / v)), k = Q(v * h, 2), c = Q(p * h, 2), S = Q((p + v * x0) * h, 2);
    if (v * x0 >= q) return null;
    return W("AD ∥ BC이고 ∠B = 90°인 사다리꼴 ABCD에서 AB = " + h + " cm, AD = " + p + " cm, BC = " + q + " cm입니다. 점 P가 점 B를 출발하여 변 BC를 따라 점 C까지 매초 " + v + " cm의 속력으로 움직일 때, x초 후 사각형 ABPD의 넓이를 y cm²라 합니다. y를 x의 식으로 나타내고, 사각형 ABPD의 넓이가 " + F(S) + " cm²가 되는 것은 몇 초 후인지 구하세요.", "y = " + pq([[k, "x"], [c, ""]]) + ", " + x0 + "초 후",
      "x초 후 BP = " + ka(v) + " cm. 사각형 ABPD는 AD ∥ BP, 높이 AB인 사다리꼴이므로 y = " + FE(1, 2) + " × (" + p + " + " + ka(v) + ") × " + h + " = " + pq([[k, "x"], [c, ""]]) + " → y = " + F(S) + " → " + pq([[k, "x"]]) + " = " + F(Q(S[0] * c[1] - c[0] * S[1], S[1] * c[1])) + " → x = " + x0);
  }); }
  var slopew = { word: 1, id: "slopew", grade: "중2", name: "일차함수의 활용", gen: function (lv) {
    return lv ? pick([g_candle, f_sound])() : pick([f_fill, f_boil, f_sound, f_fuel, f_fee])();
  } };

  /* =================================================================
     이차방정식의 활용 (중3)
     ================================================================= */
  function quadEq(b, c, v) { return poly([[1, (v || "x") + "²"], [b, v || "x"]]) + sc(c) + " = 0"; } // x² + bx + c = 0
  function q_pair() {
    var kind = pick([["짝수", 2], ["홀수", 2], ["자연수", 1]]), k = kind[1], x;
    do { x = ri(3, 24); } while (kind[0] === "짝수" ? x % 2 : kind[0] === "홀수" ? x % 2 === 0 : false);
    var P = x * (x + k);
    return W("연속하는 두 " + kind[0] + "의 곱이 " + P + "일 때, 두 " + kind[0] + "를 구하세요." + (k === 2 ? " (단, 두 수는 자연수예요.)" : ""), x + ", " + (x + k),
      "작은 수를 x라 하면 x(x + " + k + ") = " + P + " → " + quadEq(k, -P) + " → " + fac(x, -(x + k)) + " = 0 → x는 자연수이므로 x = " + x + " → 두 수는 " + x + ", " + (x + k));
  }
  function q_three() {
    var x = ri(5, 20), r = x * x - 4 * x;
    return W("연속하는 세 자연수가 있습니다. 가장 큰 수의 제곱은 나머지 두 수의 제곱의 합보다 " + r + "만큼 작습니다. 세 자연수를 구하세요.", (x - 1) + ", " + x + ", " + (x + 1),
      "가운데 수를 x라 하면 (x + 1)² + " + r + " = (x " + M + " 1)² + x² → x² + 2x + 1 + " + r + " = 2x² " + M + " 2x + 1 → " + quadEq(-4, -r) + " → " + fac(x, 4 - x) + " = 0 → x는 2 이상의 자연수이므로 x = " + x + " → " + (x - 1) + ", " + x + ", " + (x + 1));
  }
  function q_square() { return retry(function () {
    var x = ri(4, 20), a = ri(1, 6), b = ri(1, 6); if (b >= x) return null;
    var S = (x + a) * (x - b), r2 = b - a - x; if (!r2) return null;
    return W("어떤 정사각형의 가로의 길이를 " + a + " cm 늘이고, 세로의 길이를 " + b + " cm 줄였더니 넓이가 " + S + " cm²인 직사각형이 되었습니다. 처음 정사각형의 한 변의 길이를 구하세요.", x + " cm",
      "처음 정사각형의 한 변을 x cm라 하면 (x + " + a + ")(x " + M + " " + b + ") = " + S + " → " + quadEq(a - b, -a * b - S) + " → " + fac(x, r2) + " = 0 → x " + GT + " " + b + "이므로 x = " + x);
  }); }
  function q_league() {
    var n = ri(5, 20), G = n * (n - 1) / 2, hs = pick([0, 1]);
    return W(hs ? "모임에 온 사람들이 서로 한 번씩 빠짐없이 악수를 하였더니 악수를 모두 " + G + "번 하였습니다. 모임에 온 사람은 몇 명인가요?" : "어느 리그에 참가한 팀들이 서로 한 번씩 빠짐없이 경기를 하였더니 경기가 모두 " + G + "번 열렸습니다. 이 리그에 참가한 팀은 몇 팀인가요?", n + (hs ? "명" : "팀"),
      (hs ? "사람 수를 n이라 하면 한 사람이 (n " + M + " 1)명과 악수하고, 두 사람 사이의 악수는 한 번이므로 " : "팀 수를 n이라 하면 한 팀이 (n " + M + " 1)번씩 경기하고, 두 팀 사이의 경기는 한 번이므로 ") + FE("n(n " + M + " 1)", 2) + " = " + G + " → " + quadEq(-1, -2 * G, "n") + " → " + fac(n, 1 - n, "n") + " = 0 → n은 자연수이므로 n = " + n);
  }
  function q_candy() { return retry(function () {
    var x = ri(5, 25), d = ri(1, 8), less = pick([1, 0]); if (less && x <= d) return null;
    var c = less ? x - d : x + d, N = x * c, r2 = less ? d - x : -x - d;
    return W("사탕 " + N + "개를 학생들에게 남김없이 똑같이 나누어 주었더니, 한 학생이 받은 사탕의 수가 학생 수보다 " + d + "개 " + (less ? "적었습니다" : "많았습니다") + ". 학생은 몇 명인가요?", x + "명",
      "학생 수를 x명이라 하면 한 학생이 받은 사탕은 (" + lin(1, less ? -d : d) + ")개 → x(" + lin(1, less ? -d : d) + ") = " + N + " → " + quadEq(less ? -d : d, -N) + " → " + fac(x, r2) + " = 0 → x " + GT + " " + (less ? d : 0) + "이므로 x = " + x);
  }); }
  function q_cal() {
    var x = ri(1, 24), P = x * (x + 7);
    return W("달력에서 위아래로 이웃한 두 날짜의 곱이 " + P + "일 때, 두 날짜를 구하세요.", x + "일, " + (x + 7) + "일",
      "위의 날짜를 x일이라 하면 아래 날짜는 (x + 7)일 → x(x + 7) = " + P + " → " + quadEq(7, -P) + " → " + fac(x, -x - 7) + " = 0 → x " + GT + " 0이므로 x = " + x + " → " + x + "일, " + (x + 7) + "일");
  }
  // 실전
  function r_roof() { return retry(function () {
    if (pick([0, 1])) {
      var T = ri(2, 8), s = ri(1, T - 1), v = 5 * (T - s), h0 = 5 * T * s;
      return W("높이가 " + h0 + " m인 건물의 옥상에서 초속 " + v + " m로 똑바로 위로 던져 올린 공의 t초 후의 지면으로부터의 높이는 (" + h0 + " + " + v + "t " + M + " 5t²) m입니다. 이 공이 지면에 떨어지는 것은 던져 올린 지 몇 초 후인가요?", T + "초 후",
        "지면에 떨어지면 높이가 0이므로 " + h0 + " + " + v + "t " + M + " 5t² = 0 → 양변을 " + M + "5로 나누면 " + quadEq(-(T - s), -T * s, "t") + " → " + fac(T, -s, "t") + " = 0 → t " + GT + " 0이므로 t = " + T);
    }
    var t1 = ri(1, 4), t2 = t1 + ri(1, 4), v2 = 5 * (t1 + t2), H = 5 * t1 * t2;
    return W("지면에서 초속 " + v2 + " m로 똑바로 위로 쏘아 올린 물체의 t초 후의 높이는 (" + v2 + "t " + M + " 5t²) m입니다. 이 물체의 높이가 처음으로 " + H + " m가 되는 것은 쏘아 올린 지 몇 초 후인가요?", t1 + "초 후",
      v2 + "t " + M + " 5t² = " + H + " → 양변을 " + M + "5로 나누고 정리하면 " + quadEq(-(t1 + t2), t1 * t2, "t") + " → " + fac(t1, t2, "t") + " = 0 → t = " + t1 + " 또는 t = " + t2 + " → 올라가면서 처음으로 " + H + " m가 되는 것은 " + t1 + "초 후 (" + t2 + "초 후는 내려오면서)");
  }); }
  function r_frame() { return retry(function () {
    var a = ri(8, 30), b = ri(6, 25), x0 = ri(1, 5), c = a + b + 2 * x0, S = (a + 2 * x0) * (b + 2 * x0), K = (S - a * b) / 2;
    return W("가로의 길이가 " + a + " cm, 세로의 길이가 " + b + " cm인 직사각형 모양의 사진 둘레에 폭이 일정한 테두리를 둘렀더니 테두리를 포함한 전체 넓이가 " + S + " cm²가 되었습니다. 테두리의 폭은 몇 cm인가요?", x0 + " cm",
      "테두리의 폭을 x cm라 하면 전체의 가로는 (" + a + " + 2x) cm, 세로는 (" + b + " + 2x) cm → (" + a + " + 2x)(" + b + " + 2x) = " + S + " → 4x² + " + 2 * (a + b) + "x " + M + " " + (S - a * b) + " = 0 → 양변을 2로 나누면 2x² + " + (a + b) + "x " + M + " " + K + " = 0 → (x " + M + " " + x0 + ")(2x + " + c + ") = 0 → x " + GT + " 0이므로 x = " + x0);
  }); }
  function r_box() { return retry(function () {
    var c = ri(1, 5), k = ri(2, 12), x = k + 2 * c, V = c * k * k;
    return W("정사각형 모양의 종이의 네 귀퉁이에서 한 변의 길이가 " + c + " cm인 정사각형을 잘라 내고, 나머지로 뚜껑이 없는 상자를 만들었더니 상자의 부피가 " + V + " cm³였습니다. 처음 종이의 한 변의 길이를 구하세요.", x + " cm",
      "처음 종이의 한 변을 x cm라 하면 상자의 밑면은 한 변이 (x " + M + " " + 2 * c + ") cm인 정사각형이고 높이는 " + c + " cm → " + (c === 1 ? "" : c) + "(x " + M + " " + 2 * c + ")² = " + V + (c === 1 ? "" : " → (x " + M + " " + 2 * c + ")² = " + k * k) + " → x " + M + " " + 2 * c + " = ±" + k + " → x " + GT + " " + 2 * c + "이므로 x " + M + " " + 2 * c + " = " + k + " → x = " + x);
  }); }
  function r_road() { return retry(function () {
    var a = ri(10, 30), b = ri(10, 30), x0 = ri(1, 4); if (b - 2 * x0 < 3 || a - x0 < 3) return null;
    var S = (a - x0) * (b - 2 * x0), c = 2 * a + b - 2 * x0;
    return W("가로의 길이가 " + a + " m, 세로의 길이가 " + b + " m인 직사각형 모양의 땅에 폭이 일정한 길을 가로 방향으로 2개, 세로 방향으로 1개 내었더니, 길을 뺀 나머지 땅의 넓이가 " + S + " m²가 되었습니다. 길의 폭은 몇 m인가요?", x0 + " m",
      "길의 폭을 x m라 하면 길을 땅의 가장자리로 모아도 남은 넓이는 같으므로 (" + a + " " + M + " x)(" + b + " " + M + " 2x) = " + S + " → 2x² " + M + " " + (2 * a + b) + "x + " + (a * b - S) + " = 0 → (x " + M + " " + x0 + ")(2x " + M + " " + c + ") = 0 → x = " + x0 + " 또는 x = " + F(Q(c, 2)) + " → 0 " + LT + " x " + LT + " " + F(Q(b, 2)) + "이므로 x = " + x0);
  }); }
  function r_perim() { return retry(function () {
    var w = ri(4, 25), h = ri(3, w - 1), P = 2 * (w + h), S = w * h;
    return W("둘레의 길이가 " + P + " cm이고 넓이가 " + S + " cm²인 직사각형이 있습니다. 가로의 길이가 세로의 길이보다 길 때, 가로의 길이를 구하세요.", w + " cm",
      "가로를 x cm라 하면 세로는 (" + P / 2 + " " + M + " x) cm → x(" + P / 2 + " " + M + " x) = " + S + " → " + quadEq(-P / 2, S) + " → " + fac(h, w) + " = 0 → x = " + h + " 또는 x = " + w + " → 가로가 세로보다 길므로 x = " + w + " (세로 " + h + " cm)");
  }); }
  function r_sqsum() {
    var odd = pick([1, 0]), x; do { x = ri(3, 21); } while (odd ? x % 2 === 0 : x % 2);
    var S = x * x + (x + 2) * (x + 2), K = (S - 4) / 2, w = odd ? "홀수" : "짝수";
    return W("연속하는 두 " + w + "의 제곱의 합이 " + S + "일 때, 두 " + w + "를 구하세요. (단, 두 수는 자연수예요.)", x + ", " + (x + 2),
      "작은 수를 x라 하면 x² + (x + 2)² = " + S + " → 2x² + 4x + 4 = " + S + " → 양변을 2로 나누고 정리하면 " + quadEq(2, -K) + " → " + fac(x, -x - 2) + " = 0 → x는 자연수이므로 x = " + x + " → " + x + ", " + (x + 2));
  }
  // 도전
  function u_price() { return retry(function () {
    var a = 100 * ri(10, 30), k = ri(2, 10), x0 = ri(1, 6), x1 = ri(x0 + 1, 12), n = k * (a / 100 + x0 + x1);
    if (n - k * x1 <= 0 || n > 300) return null;
    var R = (a + 100 * x0) * (n - k * x0);
    return W("어느 빵집에서 한 개에 " + cm(a) + "원인 빵을 팔면 하루에 " + n + "개가 팔립니다. 빵 한 개의 가격을 100원씩 올릴 때마다 하루 판매량은 " + k + "개씩 줄어든다고 합니다. 하루 판매액이 " + cm(R) + "원이 되게 하려면 빵 한 개의 가격을 얼마로 정해야 하나요? (가능한 가격을 모두 구하세요.)", cm(a + 100 * x0) + "원 또는 " + cm(a + 100 * x1) + "원",
      "가격을 100x원 올린다고 하면 가격은 (" + cm(a) + " + 100x)원, 판매량은 (" + n + " " + M + " " + ka(k) + ")개 → (" + cm(a) + " + 100x)(" + n + " " + M + " " + ka(k) + ") = " + cm(R) + " → 전개하여 정리하면 " + quadEq(-(x0 + x1), x0 * x1) + " → " + fac(x0, x1) + " = 0 → x = " + x0 + " 또는 x = " + x1 +
      " → 가격은 " + cm(a + 100 * x0) + "원 또는 " + cm(a + 100 * x1) + "원");
  }); }
  function u_PQ() { return retry(function () {
    var v2 = pick([1, 2, 3]), t1 = ri(1, 6), t2 = ri(t1 + 1, 12), a = t1 + t2, S2 = v2 * t1 * t2; // 2S = v2 t1 t2
    var b = v2 * t2 + ri(0, 6); if (a > 16) return null;
    var S = Q(S2, 2);
    return W("∠B = 90°인 직각삼각형 ABC에서 AB = " + a + " cm, BC = " + b + " cm입니다. 점 P는 점 A를 출발하여 변 AB를 따라 점 B까지 매초 1 cm의 속력으로, 점 Q는 점 P와 동시에 점 B를 출발하여 변 BC를 따라 점 C까지 매초 " + v2 + " cm의 속력으로 움직입니다. 삼각형 PBQ의 넓이가 처음으로 " + F(S) + " cm²가 되는 것은 출발한 지 몇 초 후인가요?", t1 + "초 후",
      "x초 후 PB = (" + a + " " + M + " x) cm, BQ = " + ka(v2) + " cm → " + FE(1, 2) + " × (" + a + " " + M + " x) × " + ka(v2) + " = " + F(S) + " → 정리하면 " + quadEq(-a, t1 * t2) + " → " + fac(t1, t2) + " = 0 → x = " + t1 + " 또는 x = " + t2 + " → 처음으로 되는 것은 " + t1 + "초 후");
  }); }
  function u_digit() { return retry(function () {
    var d = ri(1, 7), up = pick([1, 0]), t = ri(1, 9), u = up ? t + d : t - d; if (u < 1 || u > 9) return null;
    var N = 10 * t + u, r = N - t * u; if (r <= 0) return null;
    // 10x + (x ± d) − x(x ± d) = r → x² + (±d − 11)x + (r ∓ d) = 0
    var sd = up ? d : -d, B = sd - 11, C = r - sd, disc = B * B - 4 * C, sq = Math.round(Math.sqrt(disc));
    if (sq * sq !== disc) return null;
    var other = (-B - (2 * t + B)) / 2; // 두 근의 합 = −B
    var ok = function (x) { var uu = x + sd; return isInt(x) && x >= 1 && x <= 9 && uu >= 0 && uu <= 9; };
    if (other === t || ok(other)) return null;
    return W("일의 자리 숫자가 십의 자리 숫자보다 " + d + " " + (up ? "큰" : "작은") + " 두 자리의 자연수가 있습니다. 이 수는 각 자리의 숫자의 곱보다 " + r + "만큼 큽니다. 이 두 자리의 자연수를 구하세요.", String(N),
      "십의 자리 숫자를 x라 하면 일의 자리 숫자는 " + lin(1, sd) + " → 10x + (" + lin(1, sd) + ") = x(" + lin(1, sd) + ") + " + r + " → " + quadEq(B, C) + " → " + fac(t, other) + " = 0 → x = " + t + " 또는 x = " + num(other) + " → x는 1부터 9까지의 자연수이고 일의 자리 숫자도 0부터 9까지이므로 x = " + t + " → " + N);
  }); }
  function u_pct() {
    if (pick([0, 1])) {
      var x = 10 * ri(1, 5), c = x * x / 100;
      return W("어떤 상품의 가격을 x% 올렸다가 다시 x% 내렸더니 처음 가격보다 " + c + "% 싸졌습니다. x의 값을 구하세요.", String(x),
        "처음 가격을 a원이라 하면 a(1 + " + FE("x", 100) + ")(1 " + M + " " + FE("x", 100) + ") = a(1 " + M + " " + FE(c, 100) + ") → 1 " + M + " " + FE("x²", "10000") + " = 1 " + M + " " + FE(c, 100) + " → x² = " + cm(100 * c) + " → x " + GT + " 0이므로 x = " + x);
    }
    var m = 2, x2 = 10 * ri(1, 3), c2 = (m * x2 * x2 + 100 * (m - 1) * x2) / 100;
    var B = 100 * (m - 1) / m, C = -100 * c2 / m, oth = -B - x2;
    return W("어떤 상품의 가격을 x% 올렸더니 판매량이 " + m + "x% 줄어서, 전체 판매액이 " + c2 + "% 줄었습니다. x의 값을 구하세요.", String(x2),
      "처음 가격을 a원, 판매량을 b개라 하면 a(1 + " + FE("x", 100) + ") × b(1 " + M + " " + FE(m + "x", 100) + ") = ab(1 " + M + " " + FE(c2, 100) + ") → 양변을 ab로 나누고 10,000을 곱하면 (100 + x)(100 " + M + " " + m + "x) = " + cm(10000 - 100 * c2) +
      " → " + m + "x² + " + 100 * (m - 1) + "x " + M + " " + cm(100 * c2) + " = 0 → 양변을 " + m + "로 나누면 " + quadEq(B, C) + " → " + fac(x2, oth) + " = 0 → x " + GT + " 0이므로 x = " + x2);
  }
  function u_garden() { return retry(function () {
    var a = ri(8, 30), b = ri(8, 30), x0 = ri(1, 4); if (a - 2 * x0 < 3 || b - 2 * x0 < 3) return null;
    var S = (a - 2 * x0) * (b - 2 * x0), c = a + b - 2 * x0, half = 2 * S === a * b;
    return W("가로의 길이가 " + a + " m, 세로의 길이가 " + b + " m인 직사각형 모양의 정원 가장자리에 폭이 일정한 꽃밭을 만들고, 안쪽에는 잔디를 심었더니 잔디밭의 넓이가 " + (half ? "정원 전체 넓이의 " + FE(1, 2) + "인 " : "") + S + " m²였습니다. 꽃밭의 폭은 몇 m인가요?", x0 + " m",
      "꽃밭의 폭을 x m라 하면 잔디밭의 가로는 (" + a + " " + M + " 2x) m, 세로는 (" + b + " " + M + " 2x) m → (" + a + " " + M + " 2x)(" + b + " " + M + " 2x) = " + S + " → 4x² " + M + " " + 2 * (a + b) + "x + " + (a * b - S) + " = 0 → 양변을 2로 나누면 2x² " + M + " " + (a + b) + "x + " + (a * b - S) / 2 + " = 0 → (x " + M + " " + x0 + ")(2x " + M + " " + c + ") = 0 → x = " + x0 + " 또는 x = " + F(Q(c, 2)) +
      " → 0 " + LT + " x " + LT + " " + F(Q(Math.min(a, b), 2)) + "이므로 x = " + x0);
  }); }
  function u_odd3() { return retry(function () {
    var x0 = 2 * ri(2, 12) + 1, k = ri(1, 12), r = x0 * x0 - k * x0 - 4; if (r <= 0) return null;
    var x1 = k - x0; if (x1 >= 3 && x1 % 2 && x1 !== x0) return null;
    return W("연속하는 세 홀수에서 가장 작은 수와 가장 큰 수의 곱은 가운데 수의 " + k + "배보다 " + r + "만큼 큽니다. 세 홀수를 구하세요. (단, 세 수는 자연수예요.)", (x0 - 2) + ", " + x0 + ", " + (x0 + 2),
      "가운데 수를 x라 하면 (x " + M + " 2)(x + 2) = " + ka(k) + " + " + r + " → x² " + M + " 4 = " + ka(k) + " + " + r + " → " + quadEq(-k, -(4 + r)) + " → " + fac(x0, x1) + " = 0 → x = " + x0 + " 또는 x = " + num(x1) + " → x는 3 이상의 홀수이므로 x = " + x0 + " → " + (x0 - 2) + ", " + x0 + ", " + (x0 + 2));
  }); }
  var quadw = { word: 1, id: "quadw", grade: "중3", name: "이차방정식의 활용", gen: function (lv) {
    return lv ? pick([r_perim, r_sqsum])() : pick([q_pair, q_three, q_square, q_league, q_candy, q_cal])();
  } };

  return {
    units: [lineqw, sysw, ineqw, slopew, quadw],
    pro: {
      lineqw: [[r_catch, r_meet, r_salt, r_price, r_work, r_seat, r_digit, r_hike], [c_train, c_lake, c_profit, c_scoop, c_clock, c_pump]],
      sysw: [[t_updown, t_prod, t_digit, t_rps, t_disc, t_frac], [u_train, u_boat, u_mix, u_profit, u_work, u_pass]],
      ineqw: [[p_online, p_plan, p_photo, p_save, p_walkrun], [d_evap, d_mix, d_disc, d_park, d_digit]],
      slopew: [[g_candle, g_spring, g_tanks, g_rectP, g_drive], [h_meet, h_taxi, h_thunder, h_delay, h_trap]],
      quadw: [[r_roof, r_frame, r_box, r_road, r_perim, r_sqsum], [u_price, u_PQ, u_digit, u_pct, u_garden, u_odd3]]
    }
  };
};
