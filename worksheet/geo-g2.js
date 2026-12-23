/* 중2 도형 단원 4개: 삼각형의 성질(tri), 사각형의 성질(para), 도형의 닮음(sim), 피타고라스 정리(pyth)
   - 장면(scene) 모양은 geo-g1.js와 같아요: { pre, what, fig, ans, u, errs, s, steps?, x?, str? }
   - 그림은 실제 크기 비율대로 그려요(길이 글자 = 그린 길이 × 한 가지 배율, 각 글자 = 그린 각). 검산기(exam-check/gm.js)가
     그림 속 좌표로 각·길이·넓이를 직접 재서 답을 확인해요. 그래서 길이 글자는 모두 선분 위(side, data-p)에 붙여요.
     직육면체(y_box)만 모양을 보기 좋게 그리고, 그 문제는 글의 수로 검산해요.
   - 아직 제곱근을 배우기 전이라(제곱근은 중3) 피타고라스 정리의 답은 모두 자연수나 분수로 나오게 해요.
   - 교재 문제를 옮기지 않고, 같은 유형을 숫자와 모양을 바꿔 새로 만들어요. */
window.makeGeoG2 = function (H, G, G1) {
  "use strict";
  var ri = H.ri, pick = H.pick, num = H.num, gcd = H.gcd, M = "−", D2R = Math.PI / 180;
  var jo = G1.jo, show = G1.show, figBox = G1.figBox, ex = G1.ex, exs = G1.exs, piS = G1.piS;
  function Q(n, d) { if (d === undefined) d = 1; if (d < 0) { n = -n; d = -d; } var g = gcd(Math.abs(n), d); return [n / g, d / g]; }
  function FE(top, bot) { return '<span class="fr"><span>' + top + "</span><span>" + bot + "</span></span>"; }
  function F(q) { q = Array.isArray(q) ? Q(q[0], q[1]) : Q(q); return q[1] === 1 ? num(q[0]) : (q[0] < 0 ? M : "") + FE(Math.abs(q[0]), q[1]); }
  function retry(f) { for (var i = 0; i < 3000; i++) { var r = f(); if (r) return r; } throw new Error("문제를 만들지 못했어요"); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = ri(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function isInt(q) { return Q(q[0], q[1])[1] === 1; }
  function exf(a, b) { return b ? "(" + ex(a, b).replace(/ /g, "") + ")°" : ex(a, 0) + "°"; } // 그림 속 각 글자
  function exl(a, b) { return b ? "(" + ex(a, b).replace(/ /g, "") + ") cm" : ex(a, 0) + " cm"; } // 그림 속 길이 글자
  // ax + b = cx + d 풀이 글
  function lsolve(a, b, c, d) { var k = a - c, r = d - b; if (k < 0) { k = -k; r = -r; } return (k === 1 ? "" : ex(k, 0) + " = " + num(r) + " → ") + "x = " + F(Q(r, k)); }
  function names(f, list) { list.forEach(function (z) { f.name(z[0], z[1], z[2] === undefined ? {} : typeof z[2] === "number" ? { dir: z[2] } : z[2]); }); return f; }
  function foot(P, A, B) { var d = G.sub(B, A), t = ((P[0] - A[0]) * d[0] + (P[1] - A[1]) * d[1]) / (d[0] * d[0] + d[1] * d[1]); return G.add(A, G.mul(d, t)); }
  // B = (0, 0), C = (L, 0), ∠B = b, ∠C = c인 삼각형의 꼭짓점 A
  function apex(b, c, L) { return G.inter([0, 0], G.dir(b), [L, 0], G.add([L, 0], G.dir(180 - c))); }
  // 세 변 BC = a, CA = b, AB = c로 그린 삼각형 (B 원점, C는 x축 위)
  function bySides(a, b, c, K) { K = K || 1; var x = (a * a + c * c - b * b) / (2 * a), y = Math.sqrt(c * c - x * x); return { A: [x * K, y * K], B: [0, 0], C: [a * K, 0] }; }
  function circum(A, B, C) {
    var d = 2 * (A[0] * (B[1] - C[1]) + B[0] * (C[1] - A[1]) + C[0] * (A[1] - B[1])), a2 = A[0] * A[0] + A[1] * A[1], b2 = B[0] * B[0] + B[1] * B[1], c2 = C[0] * C[0] + C[1] * C[1];
    return [(a2 * (B[1] - C[1]) + b2 * (C[1] - A[1]) + c2 * (A[1] - B[1])) / d, (a2 * (C[0] - B[0]) + b2 * (A[0] - C[0]) + c2 * (B[0] - A[0])) / d];
  }
  function incenter(A, B, C) {
    var a = G.dist(B, C), b = G.dist(C, A), c = G.dist(A, B), p = a + b + c;
    var I = [(a * A[0] + b * B[0] + c * C[0]) / p, (a * A[1] + b * B[1] + c * C[1]) / p];
    return { I: I, r: G.dist(I, foot(I, B, C)) };
  }
  function triOK(A, B, C, lo) { // 세 각이 모두 lo°보다 큰지 (너무 납작한 삼각형 막기)
    lo = lo || 25; return G.angDeg(B, A, C) > lo && G.angDeg(A, B, C) > lo && G.angDeg(A, C, B) > lo;
  }
  function areaOf(ps) { var s = 0; for (var i = 0; i < ps.length; i++) { var p = ps[i], q = ps[(i + 1) % ps.length]; s += p[0] * q[1] - q[0] * p[1]; } return Math.abs(s) / 2; }
  var S = {};

  /* ================= 삼각형의 성질 ================= */
  // 이등변삼각형의 밑각·꼭지각·외각
  function t_iso() { return retry(function () {
    var mode = pick(["A2B", "B2A", "ext"]), a, b, f = G.fig();
    if (mode === "B2A") { b = ri(7, 15) * 5; a = 180 - 2 * b; if (a < 20) return null; } else { a = ri(3, 12) * 10; b = (180 - a) / 2; }
    var B = [-20, 0], C = [20, 0], A = [0, 20 * Math.tan(b * D2R)], Dp = [38, 0];
    f.poly([A, B, C]).tick(A, B, 1).tick(A, C, 1);
    names(f, [[A, "A", 90], [B, "B", 225], [C, "C", 270]]);
    var ans, errs, s, pre = "그림과 같이 AB = AC인 이등변삼각형 ABC에서 ";
    if (mode === "A2B") { f.ang(B, A, C, a + "°").ang(C, B, A, "x"); ans = b; errs = [a, 180 - a, 90 + a / 2, 180 - 2 * a]; s = "AB = AC이므로 ∠B = ∠C예요. ∠x = (180° − " + a + "°) ÷ 2 = " + b + "°"; }
    else if (mode === "B2A") { f.ang(C, B, A, b + "°").ang(B, A, C, "x"); ans = a; errs = [b, 180 - b, 90 - b, 2 * b]; s = "AB = AC이므로 ∠C = ∠B = " + b + "°예요. ∠x = 180° − " + b + "° × 2 = " + a + "°"; }
    else { f.seg(C, Dp); names(f, [[Dp, "D", 270]]); f.ang(B, A, C, a + "°").ang(A, C, Dp, "x"); ans = 180 - b; pre = "그림과 같이 AB = AC인 이등변삼각형 ABC에서 BC의 연장선 위에 점 D를 잡았을 때, ";
      errs = [b, a + b, 2 * a > 180 ? a + 10 : 2 * a, 180 - a]; s = "∠ACB = ∠B = (180° − " + a + "°) ÷ 2 = " + b + "°이므로 ∠x = 180° − " + b + "° = " + (180 - b) + "°"; }
    return { pre: pre, what: "∠x의 크기", fig: f.render({ w: 56 }), ans: ans, u: "°", errs: errs, s: s };
  }); }
  // 이등변삼각형의 두 밑각이 일차식
  function t_isox() { return retry(function () {
    var b0 = ri(10, 15) * 5, x0 = ri(4, 25), p = ri(1, 5), r = ri(1, 5); if (p === r) return null;
    var mode = pick(["BC", "AB"]), f = G.fig();
    var B = [-20, 0], C = [20, 0], A = [0, 20 * Math.tan(b0 * D2R)];
    if (mode === "BC") { var q = b0 - p * x0, s2 = b0 - r * x0; if (Math.abs(q) > 60 || Math.abs(s2) > 60) return null;
      f.poly([A, B, C]).tick(A, B, 1).tick(A, C, 1); names(f, [[A, "A", 90], [B, "B", 225], [C, "C", 315]]);
      f.ang(C, B, A, exf(p, q)).ang(A, C, B, exf(r, s2));
      var wr = Q(180 - q - s2, p + r);
      return { pre: "그림과 같이 AB = AC인 이등변삼각형 ABC에서 ", what: "x의 값", fig: f.render({ w: 66 }), ans: x0, u: "", x: 1, errs: [wr, b0, x0 + 5, Math.abs(q - s2) || x0 + 2],
        s: "AB = AC이므로 ∠B = ∠C: " + ex(p, q) + " = " + ex(r, s2) + " → " + lsolve(p, q, r, s2),
        steps: [["이등변삼각형의 두 밑각의 크기가 같음을 이용해 식 세우기", "∠B = ∠C이므로 " + ex(p, q) + " = " + ex(r, s2)], ["x의 값 구하기", lsolve(p, q, r, s2)]] };
    }
    // 꼭지각과 밑각: pA x + qA = 180 − 2(r x + s)
    var a0 = 180 - 2 * b0; if (a0 < 30) return null;
    var qa = a0 - p * x0, sb = b0 - r * x0; if (Math.abs(qa) > 60 || Math.abs(sb) > 60) return null;
    f.poly([A, B, C]).tick(A, B, 1).tick(A, C, 1); names(f, [[A, "A", 90], [B, "B", 225], [C, "C", 315]]);
    f.ang(B, A, C, exf(p, qa)).ang(C, B, A, exf(r, sb));
    // (px + qa) + 2(rx + sb) = 180
    var k = p + 2 * r, rhs = 180 - qa - 2 * sb;
    return { pre: "그림과 같이 AB = AC인 이등변삼각형 ABC에서 ", what: "x의 값", fig: f.render({ w: 66 }), ans: x0, u: "", x: 1, errs: [Q(180 - qa - sb, p + r), x0 + 3, x0 - 3 > 0 ? x0 - 3 : x0 + 6, Q(90 - qa / 2 - sb, (p + 2 * r) / 2 === Math.round((p + 2 * r) / 2) ? (p + 2 * r) / 2 : p + r)],
      s: "∠C = ∠B = " + exs(r, sb) + "이므로 " + exs(p, qa) + " + 2 × " + exs(r, sb) + " = 180° → " + ex(k, 0) + " = " + rhs + " → x = " + x0,
      steps: [["∠C = ∠B임을 이용해 내각의 합으로 식 세우기", "(" + ex(p, qa) + ") + 2(" + ex(r, sb) + ") = 180"], ["x의 값 구하기", ex(k, 0) + " = " + rhs + " → x = " + x0]] };
  }); }
  // AB = BC = CD (두 반직선 사이를 오가는 이등변삼각형)
  function t_chain() { return retry(function () {
    var a = ri(3, 7) * 5, L = 24, c = Math.cos(a * D2R), A = [0, 0], B = G.mul(G.dir(a), L), C = [2 * L * c, 0], Dp = G.mul(G.dir(a), L * (4 * c * c - 1)), E = [2 * L * c + 16, 0];
    var mode = pick(["DCE", "DCE", "BDC", "rev"]), f = G.fig();
    f.seg(A, E).seg(A, G.mul(G.dir(a), L * (4 * c * c - 1) + 9)).seg(B, C).seg(C, Dp).tick(A, B, 1).tick(B, C, 1).tick(C, Dp, 1);
    names(f, [[A, "A", 225], [B, "B", a + 90], [C, "C", 270], [Dp, "D", a + 90], [E, "E", 270]]);
    var ans, errs, s = "AB = BC이므로 ∠BCA = ∠A = " + a + "°, ∠CBD = " + a + "° + " + a + "° = " + 2 * a + "° (삼각형의 외각)<br>CB = CD이므로 ∠CDB = ∠CBD = " + 2 * a + "°";
    if (mode === "DCE") { f.ang(C, A, B, a + "°").ang(Dp, C, E, "x"); ans = 3 * a; errs = [2 * a, 4 * a, 180 - 3 * a, 180 - 4 * a]; s += "<br>△ACD에서 ∠x = ∠A + ∠ADC = " + a + "° + " + 2 * a + "° = " + 3 * a + "°"; }
    else if (mode === "BDC") { f.ang(C, A, B, a + "°").ang(C, Dp, B, "x"); ans = 2 * a; errs = [a, 3 * a, 180 - 2 * a, 180 - 4 * a]; s += "<br>따라서 ∠x = " + 2 * a + "°"; }
    else { f.ang(Dp, C, E, 3 * a + "°").ang(C, A, B, "x"); ans = a; errs = [2 * a, Q(3 * a, 2), 3 * a - 60 > 0 ? 3 * a - 60 : a + 10, 60 - a]; s = "∠A = ∠x라 하면 AB = BC에서 ∠BCA = ∠x, ∠CBD = 2∠x, CB = CD에서 ∠CDB = 2∠x<br>△ACD에서 ∠DCE = ∠x + 2∠x = 3∠x = " + 3 * a + "° → ∠x = " + a + "°"; }
    return { pre: "그림에서 AB = BC = CD일 때, ", what: "∠x의 크기", fig: f.render({ w: 70 }), ans: ans, u: "°", errs: errs, s: s,
      steps: mode === "rev" ? [["∠A = ∠x로 놓고 이등변삼각형의 밑각 구하기", "∠BCA = ∠x, ∠CBD = 2∠x, ∠CDB = 2∠x"], ["외각의 성질로 식 세우기", "∠DCE = ∠x + 2∠x = 3∠x = " + 3 * a + "°"], ["∠x 구하기", "∠x = " + a + "°"]]
        : [["△ABC에서 ∠CBD 구하기", "AB = BC이므로 ∠BCA = " + a + "°, ∠CBD = " + a + "° + " + a + "° = " + 2 * a + "°"], ["△BCD에서 ∠CDB 구하기", "CB = CD이므로 ∠CDB = ∠CBD = " + 2 * a + "°"], ["∠x 구하기", mode === "DCE" ? "△ACD의 외각: ∠x = " + a + "° + " + 2 * a + "° = " + 3 * a + "°" : "∠x = ∠CDB = " + 2 * a + "°"]] };
  }); }
  // 직각이등변삼각형과 RHA 합동
  function t_rha() { return retry(function () {
    var p = ri(3, 12), q = ri(3, 12); if (p === q || Math.abs(p - q) < 2) return null;
    var mode = pick(["DE", "DE", "area", "BD"]); if (mode === "area" && (p + q) % 2) return null;
    var K = 3, A = [0, 0], D = [-q * K, 0], B = [-q * K, p * K], E = [p * K, 0], C = [p * K, q * K], f = G.fig();
    f.seg([D[0] - 9, 0], [E[0] + 9, 0]).poly([A, B, C]).seg(B, D).seg(C, E).tick(A, B, 1).tick(A, C, 1).ang(A, D, B, "", { right: 1 }).ang(C, E, A, "", { right: 1 }).ang(B, A, C, "", { right: 1 });
    f.text([E[0] + 12, 0], "l");
    names(f, [[A, "A", 270], [B, "B", 135], [C, "C", 45], [D, "D", 270], [E, "E", 270]]);
    var pre = "그림과 같이 ∠BAC = 90°이고 AB = AC인 직각이등변삼각형 ABC의 꼭짓점 A를 지나는 직선 l에 두 꼭짓점 B, C에서 내린 수선의 발을 각각 D, E라 하자. ";
    var cong = "△ABD와 △CAE에서 ∠ADB = ∠CEA = 90°, AB = CA, ∠BAD = 90° − ∠CAE = ∠ACE이므로 △ABD ≡ △CAE (RHA 합동)";
    if (mode === "BD") { f.side(C, E, q + " cm", { away: A, k: "CE" }).side(D, E, (p + q) + " cm", { away: B, k: "DE" });
      return { pre: pre + "CE = " + q + " cm, DE = " + (p + q) + " cm일 때, ", what: "BD의 길이", fig: f.render({ w: 70 }), ans: p, u: " cm", errs: [q, p + q, p + 2 * q, Math.abs(p - q)],
        s: cong + "<br>AD = CE = " + q + " cm이므로 BD = AE = DE − AD = " + (p + q) + " − " + q + " = " + p + " (cm)" }; }
    f.side(B, D, p + " cm", { away: C, k: "BD" }).side(C, E, q + " cm", { away: B, k: "CE" });
    if (mode === "DE") return { pre: pre + "BD = " + p + " cm, CE = " + q + " cm일 때, ", what: "DE의 길이", fig: f.render({ w: 70 }), ans: p + q, u: " cm", errs: [Math.abs(p - q), 2 * Math.max(p, q), p * q > 60 ? p + q + 2 : p * q, 2 * (p + q)],
      s: cong + "<br>AD = CE = " + q + " cm, AE = BD = " + p + " cm이므로 DE = " + q + " + " + p + " = " + (p + q) + " (cm)",
      steps: [["합동인 두 삼각형과 합동 조건 찾기", cong], ["DE의 길이 구하기", "AD = CE = " + q + ", AE = BD = " + p + "이므로 DE = AD + AE = " + (p + q) + " (cm)"]] };
    var ar = (p + q) * (p + q) / 2;
    return { pre: pre + "BD = " + p + " cm, CE = " + q + " cm일 때, ", what: "사각형 DBCE의 넓이", fig: f.render({ w: 70 }), ans: ar, u: " cm²", errs: [(p + q) * (p + q), p * q, ar - p * q, (p * p + q * q) / 2 === Math.round((p * p + q * q) / 2) ? (p * p + q * q) / 2 : ar + p],
      s: cong + "<br>DE = AD + AE = " + q + " + " + p + " = " + (p + q) + " (cm)이므로 사다리꼴 DBCE의 넓이는 " + FE(1, 2) + " × (" + p + " + " + q + ") × " + (p + q) + " = " + ar + " (cm²)",
      steps: [["합동을 이용해 DE의 길이 구하기", cong + ", DE = AD + AE = " + (p + q) + " (cm)"], ["사다리꼴의 넓이 구하기", FE(1, 2) + " × (" + p + " + " + q + ") × " + (p + q) + " = " + ar + " (cm²)"]] };
  }); }
  // 세 각을 정해 삼각형 그리기 (밑변 BC 길이 L)
  function triAngles(lo, hi, st) { return retry(function () { var a = ri(lo / st, hi / st) * st, b = ri(lo / st, hi / st) * st, c = 180 - a - b; if (c < lo || c > hi || c % st) return null; return [a, b, c]; }); }
  // 외심
  function t_circ() { return retry(function () {
    var ang = triAngles(45, 75, 5), A0 = ang[0], B0 = ang[1], C0 = ang[2], B = [0, 0], C = [60, 0], A = apex(B0, C0, 60), O = circum(A, B, C), R = G.dist(O, A);
    if (90 - C0 < 20 || 90 - A0 < 20 || 90 - B0 < 20) return null; // 작은 각 표시가 O 근처에 몰리지 않게
    var mode = pick(["three", "three", "BOC", "rev"]), f = G.fig();
    f.circle(O, R, { dash: 1, col: "#888" }).poly([A, B, C]).seg(O, A).seg(O, B).seg(O, C).dot(O);
    names(f, [[A, "A", 90], [B, "B", 210], [C, "C", 330], [O, "O", { from: A, off: 5 }]]);
    var pre = "그림에서 점 O는 △ABC의 외심이다. ", al = 90 - C0, be = 90 - A0;
    if (mode === "three") { f.ang(B, A, O, al + "°").ang(C, B, O, be + "°").ang(A, C, O, "x"); var ans = 90 - al - be;
      return { pre: pre, what: "∠x의 크기", fig: f.render({ w: 68 }), ans: ans, u: "°", errs: [al + be, 180 - al - be, 2 * ans, Math.abs(al - be) || ans + 10],
        s: "OA = OB = OC이므로 ∠OBA = " + al + "°, ∠OCB = " + be + "°, ∠OAC = ∠x예요. 2(" + al + "° + " + be + "° + ∠x) = 180°이므로 ∠x = 90° − (" + al + "° + " + be + "°) = " + ans + "°",
        steps: [["외심에서 세 꼭짓점까지의 거리가 같음을 이용하기", "OA = OB = OC이므로 △OAB, △OBC, △OCA는 이등변삼각형 → ∠OBA = " + al + "°, ∠OCB = " + be + "°, ∠OAC = ∠x"], ["삼각형의 내각의 합으로 ∠x 구하기", "2(" + al + "° + " + be + "° + ∠x) = 180° → ∠x = " + ans + "°"]] };
    }
    if (mode === "BOC") { f.ang(B, A, C, A0 + "°").ang(B, O, C, "x");
      return { pre: pre, what: "∠x의 크기", fig: f.render({ w: 60 }), ans: 2 * A0, u: "°", errs: [A0, 180 - A0, 90 + A0 / 2, 180 - 2 * A0 > 0 ? 180 - 2 * A0 : A0 + 30],
        s: "OA = OB = OC이므로 ∠OAB = ∠OBA, ∠OAC = ∠OCA예요. ∠BOC = 2(∠OAB + ∠OAC) = 2∠A = 2 × " + A0 + "° = " + 2 * A0 + "°" }; }
    f.ang(B, O, C, 2 * A0 + "°").ang(B, A, C, "x");
    return { pre: pre, what: "∠x의 크기", fig: f.render({ w: 60 }), ans: A0, u: "°", errs: [2 * A0, 180 - A0, 180 - 2 * A0 > 0 ? 180 - 2 * A0 : A0 + 20, A0 + 10],
      s: "외심 O에 대하여 ∠BOC = 2∠A이므로 ∠x = " + 2 * A0 + "° ÷ 2 = " + A0 + "°" };
  }); }
  // 내심
  function t_inc() { return retry(function () {
    var ang = triAngles(40, 80, 10), A0 = ang[0], B0 = ang[1], C0 = ang[2], B = [0, 0], C = [60, 0], A = apex(B0, C0, 60), ic = incenter(A, B, C), I = ic.I;
    var mode = pick(["BIC", "three", "three", "rev"]), f = G.fig();
    f.circle(I, ic.r, { col: "#888" }).poly([A, B, C]).seg(I, A).seg(I, B).seg(I, C).dot(I);
    names(f, [[A, "A", 90], [B, "B", 210], [C, "C", 330], [I, "I", { from: B, off: 5 }]]);
    var pre = "그림에서 점 I는 △ABC의 내심이다. ";
    if (mode === "BIC") { f.ang(B, A, C, A0 + "°").ang(B, I, C, "x"); var x = 90 + A0 / 2;
      return { pre: pre, what: "∠x의 크기", fig: f.render({ w: 60 }), ans: x, u: "°", errs: [2 * A0, 180 - A0, 90 + A0, 90 - A0 / 2],
        s: "∠IBC + ∠ICB = " + FE(1, 2) + "(∠B + ∠C) = " + FE(1, 2) + " × (180° − " + A0 + "°) = " + (90 - A0 / 2) + "°이므로 ∠x = 180° − " + (90 - A0 / 2) + "° = " + x + "°",
        steps: [["내심이 내각의 이등분선의 교점임을 이용하기", "∠IBC + ∠ICB = " + FE(1, 2) + "(∠B + ∠C) = " + FE(1, 2) + " × (180° − " + A0 + "°) = " + (90 - A0 / 2) + "°"], ["∠x 구하기", "∠x = 180° − " + (90 - A0 / 2) + "° = " + x + "°"]] };
    }
    if (mode === "rev") { var bic = 90 + A0 / 2; f.ang(B, I, C, bic + "°").ang(B, A, C, "x");
      return { pre: pre, what: "∠x의 크기", fig: f.render({ w: 60 }), ans: A0, u: "°", errs: [Q(bic, 2), bic - 90, 180 - bic, 2 * bic - 180 + 20],
        s: "∠BIC = 90° + " + FE(1, 2) + "∠A이므로 " + bic + "° = 90° + " + FE(1, 2) + "∠x → ∠x = " + A0 + "°" }; }
    var p = A0 / 2, q = B0 / 2, xx = 90 - p - q;
    f.ang(B, A, I, p + "°").ang(C, B, I, q + "°").ang(A, C, I, "x");
    return { pre: pre, what: "∠x의 크기", fig: f.render({ w: 60 }), ans: xx, u: "°", errs: [p + q, 180 - 2 * (p + q), 2 * xx, 180 - p - q],
      s: "내심은 세 내각의 이등분선의 교점이므로 ∠IAC = " + p + "°, ∠IBA = " + q + "°, ∠ICB = ∠x예요. 2(" + p + "° + " + q + "° + ∠x) = 180° → ∠x = " + xx + "°",
      steps: [["내각의 이등분선임을 이용해 같은 각 찾기", "∠IAC = ∠IAB = " + p + "°, ∠IBA = ∠IBC = " + q + "°, ∠ICB = ∠ICA = ∠x"], ["내각의 합으로 ∠x 구하기", "2(" + p + "° + " + q + "° + ∠x) = 180° → ∠x = " + xx + "°"]] };
  }); }
  // 직각삼각형의 외심 = 빗변의 중점
  function t_rtmid() { return retry(function () {
    var a = ri(4, 14) * 5, mode = pick(["BMC", "MCB", "len"]), Cp = [0, 0], A, B, f = G.fig();
    if (mode === "len") { var m = ri(3, 12), K = 4, ang = ri(25, 65); A = [0, 2 * m * K * Math.cos(ang * D2R)]; B = [2 * m * K * Math.sin(ang * D2R), 0]; var Mm = G.lerp(A, B, 0.5);
      f.poly([A, B, Cp]).seg(Cp, Mm).ang(B, Cp, A, "", { right: 1 }).tick(A, Mm, 1).tick(Mm, B, 1).side(A, B, 2 * m + " cm", { away: Cp, t: 0.25, k: "AB" });
      names(f, [[A, "A", 90], [B, "B", 0], [Cp, "C", 225], [Mm, "M", { from: Cp }]]);
      return { pre: "그림과 같이 ∠C = 90°인 직각삼각형 ABC에서 점 M은 빗변 AB의 중점이다. AB = " + 2 * m + " cm일 때, ", what: "CM의 길이", fig: f.render({ w: 52 }), ans: m, u: " cm", errs: [2 * m, Q(2 * m, 3), m + 2, 4 * m],
        s: "직각삼각형의 외심은 빗변의 중점이므로 MA = MB = MC예요. CM = " + FE(1, 2) + " × " + 2 * m + " = " + m + " (cm)" }; }
    if (a < 25 || a > 65) return null;
    A = [0, 40]; B = [40 * Math.tan(a * D2R), 0]; var M2 = G.lerp(A, B, 0.5);
    f.poly([A, B, Cp]).seg(Cp, M2).ang(B, Cp, A, "", { right: 1 }).tick(A, M2, 1).tick(M2, B, 1).ang(Cp, A, B, a + "°");
    names(f, [[A, "A", 90], [B, "B", 0], [Cp, "C", 225], [M2, "M", { from: Cp }]]);
    var pre = "그림과 같이 ∠C = 90°인 직각삼각형 ABC에서 점 M은 빗변 AB의 중점이다. ";
    if (mode === "BMC") { f.ang(B, M2, Cp, "x");
      return { pre: pre, what: "∠x의 크기", fig: f.render({ w: 52 }), ans: 2 * a, u: "°", errs: [a, 90 - a, 180 - 2 * a, 90 + a], s: "점 M은 △ABC의 외심이므로 MA = MC → ∠MCA = ∠A = " + a + "°. ∠x = ∠MAC + ∠MCA = " + 2 * a + "° (삼각형의 외각)" }; }
    f.ang(M2, Cp, B, "x");
    return { pre: pre, what: "∠x의 크기", fig: f.render({ w: 52 }), ans: 90 - a, u: "°", errs: [a, 2 * a, 180 - 2 * a, 45], s: "점 M은 외심이므로 MB = MC → ∠x = ∠B = 90° − " + a + "° = " + (90 - a) + "°" };
  }); }
  // 넓이가 자연수이고 내접원의 반지름도 자연수인 삼각형 (세 변 a, b, c)
  var HERON = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [13, 14, 15], [10, 10, 12], [11, 13, 20], [12, 16, 20], [15, 20, 25], [10, 24, 26], [7, 15, 20]];
  function heronArea(a, b, c) { var s = (a + b + c) / 2; return Math.round(Math.sqrt(s * (s - a) * (s - b) * (s - c))); }
  function t_incR() { return retry(function () {
    var t = shuffle(pick(HERON)), a = t[0], b = t[1], c = t[2], S0 = heronArea(a, b, c), P = a + b + c, r = 2 * S0 / P, K = 50 / Math.max(a, b, c);
    var T = bySides(a, b, c, K); if (!triOK(T.A, T.B, T.C, 22)) return null;
    var ic = incenter(T.A, T.B, T.C), f = G.fig(), mode = pick(["r", "S"]);
    f.poly([T.A, T.B, T.C]).circle(ic.I, ic.r, { col: "#888" }).dot(ic.I);
    names(f, [[T.A, "A", 90], [T.B, "B", 210], [T.C, "C", 330], [ic.I, "I", { from: T.A, off: 5 }]]);
    f.side(T.B, T.C, a + " cm", { k: "BC" }).side(T.C, T.A, b + " cm", { k: "CA" }).side(T.A, T.B, c + " cm", { k: "AB" });
    if (mode === "r") return { pre: "그림에서 점 I는 △ABC의 내심이고 △ABC의 넓이는 " + S0 + " cm²이다. ", what: "△ABC의 내접원의 반지름의 길이", fig: f.render({ w: 60 }), ans: r, u: " cm", errs: [Q(S0, P), Q(4 * S0, P), Q(S0 * 3, P), r + 1],
      s: "내접원의 반지름을 r이라 하면 " + FE(1, 2) + " × r × (" + a + " + " + b + " + " + c + ") = " + S0 + " → " + P / 2 + "r = " + S0 + " → r = " + F(Q(S0, P / 2)) + " (cm)",
      steps: [["넓이를 내접원의 반지름으로 나타내기", "△ABC = △IBC + △ICA + △IAB = " + FE(1, 2) + "r(" + a + " + " + b + " + " + c + ") = " + P / 2 + "r"], ["r 구하기", P / 2 + "r = " + S0 + " → r = " + F(Q(S0, P / 2)) + " (cm)"]] };
    var Fd = foot(ic.I, T.B, T.C); f.seg(ic.I, Fd).ang(T.C, Fd, ic.I, "", { right: 1 });
    return { pre: "그림에서 점 I는 △ABC의 내심이고 내접원의 반지름의 길이는 " + F(Q(2 * S0, P)) + " cm이다. ", what: "△ABC의 넓이", fig: f.render({ w: 60 }), ans: S0, u: " cm²", errs: [2 * S0, P * r === Math.round(P * r) ? P * r : S0 + 4, S0 / 2 === Math.round(S0 / 2) ? S0 / 2 : S0 + 2, S0 + P],
      s: "△ABC = " + FE(1, 2) + " × (내접원의 반지름) × (둘레) = " + FE(1, 2) + " × " + F(Q(2 * S0, P)) + " × " + P + " = " + S0 + " (cm²)" };
  }); }
  // 내접원과 접선의 길이
  function t_tangent() { return retry(function () {
    var a = ri(8, 16), b = ri(6, 15), c = ri(6, 15); if ((a + b + c) % 2 || a >= b + c || b >= a + c || c >= a + b) return null;
    var K = 52 / Math.max(a, b, c), T = bySides(a, b, c, K); if (!triOK(T.A, T.B, T.C, 32)) return null;
    var ic = incenter(T.A, T.B, T.C), Dd = foot(ic.I, T.B, T.C), Ee = foot(ic.I, T.C, T.A), Ff = foot(ic.I, T.A, T.B), f = G.fig();
    var s = (a + b + c) / 2, bd = s - b, mode = pick(["BD", "per"]);
    f.poly([T.A, T.B, T.C]).circle(ic.I, ic.r, { col: "#555" }).dot(Dd).dot(Ee).dot(Ff);
    names(f, [[T.A, "A", 90], [T.B, "B", 210], [T.C, "C", 330], [Dd, "D", 270], [Ee, "E", { from: T.B }], [Ff, "F", { from: T.C }]]);
    if (mode === "BD") { f.side(T.B, T.C, a + " cm", { off: 7, k: "BC" }).side(T.C, T.A, b + " cm", { k: "CA" }).side(T.A, T.B, c + " cm", { k: "AB" });
      return { pre: "그림에서 원은 △ABC의 내접원이고 세 점 D, E, F는 접점이다. ", what: "BD의 길이", fig: f.render({ w: 60 }), ans: bd, u: " cm", errs: [s - a, s - c, Q(a, 2), bd + 1],
        s: "BD = BF = x라 하면 CD = CE = " + a + " − x, AF = AE = " + c + " − x이고 AE + EC = " + b + "이므로 (" + c + " − x) + (" + a + " − x) = " + b + " → x = " + bd + " (cm)",
        steps: [["원 밖의 한 점에서 그은 두 접선의 길이가 같음을 이용하기", "BD = BF = x라 하면 CE = CD = " + a + " − x, AE = AF = " + c + " − x"], ["식을 세워 BD 구하기", "(" + c + " − x) + (" + a + " − x) = " + b + " → x = " + bd]] };
    }
    var p = s - a, q = s - b, r = s - c; // AF, BD, CE
    f.side(T.A, Ff, p + " cm", { k: "AF" }).side(T.B, Dd, q + " cm", { k: "BD" }).side(T.C, Ee, r + " cm", { k: "CE" });
    return { pre: "그림에서 원은 △ABC의 내접원이고 세 점 D, E, F는 접점이다. ", what: "△ABC의 둘레의 길이", fig: f.render({ w: 60 }), ans: a + b + c, u: " cm", errs: [p + q + r, 3 * (p + q + r), (p + q + r) * 2 + 2, 4 * (p + q + r)],
      s: "AE = AF = " + p + ", BF = BD = " + q + ", CD = CE = " + r + "이므로 둘레는 2 × (" + p + " + " + q + " + " + r + ") = " + (a + b + c) + " (cm)" };
  }); }
  // 내심을 지나고 밑변에 평행한 선분
  function t_incpar() { return retry(function () {
    var a = ri(9, 16), b = ri(6, 14), c = ri(6, 14); if (a >= b + c || b >= a + c || c >= a + b) return null;
    var K = 52 / Math.max(a, b, c), T = bySides(a, b, c, K); if (!triOK(T.A, T.B, T.C, 30)) return null;
    var I = incenter(T.A, T.B, T.C).I, Dd = G.inter(T.A, T.B, I, G.add(I, [1, 0])), Ee = G.inter(T.A, T.C, I, G.add(I, [1, 0])), f = G.fig();
    f.poly([T.A, T.B, T.C]).seg(Dd, Ee).seg(T.B, I).seg(T.C, I).dot(I).par(Dd, Ee, 1).par(T.B, T.C, 1);
    names(f, [[T.A, "A", 90], [T.B, "B", 210], [T.C, "C", 330], [Dd, "D", 180], [Ee, "E", 0], [I, "I", 270]]);
    f.side(T.A, T.B, c + " cm", { k: "AB" }).side(T.A, T.C, b + " cm", { k: "AC" });
    return { pre: "그림에서 점 I는 △ABC의 내심이고 DE ∥ BC이다. ", what: "△ADE의 둘레의 길이", fig: f.render({ w: 60 }), ans: b + c, u: " cm", errs: [a + b + c, Q(b + c, 2), b + c - 2, b + c + a / 2 === Math.round(a / 2) + b + c ? b + c + a / 2 : b + c + 3],
      s: "∠DBI = ∠IBC = ∠DIB (엇각)이므로 DI = DB, 같은 방법으로 EI = EC예요. (△ADE의 둘레) = AD + DB + EC + EA = AB + AC = " + c + " + " + b + " = " + (b + c) + " (cm)",
      steps: [["DI = DB, EI = EC임을 보이기", "∠DBI = ∠IBC (내심), ∠IBC = ∠DIB (엇각) → DI = DB. 같은 방법으로 EI = EC"], ["둘레 구하기", "AD + DE + EA = AD + DB + EC + EA = AB + AC = " + (b + c) + " (cm)"]] };
  }); }
  // 이등변삼각형의 외심과 내심 (글로만)
  function t_both() { return retry(function () {
    var a = ri(5, 20) * 4, mode = pick(["O2I", "I2O"]), boc = 2 * a, bic = 90 + a / 2; if (boc >= 180) return null;
    if (mode === "O2I") return { pre: "△ABC의 외심을 O, 내심을 I라 하자. ∠BOC = " + boc + "°일 때, ", what: "∠BIC의 크기", ans: bic, u: "°", errs: [90 + boc / 2, boc, 180 - a, 90 + a],
      s: "∠BOC = 2∠A이므로 ∠A = " + a + "°이고, ∠BIC = 90° + " + FE(1, 2) + "∠A = 90° + " + a / 2 + "° = " + bic + "°" };
    return { pre: "△ABC의 외심을 O, 내심을 I라 하자. ∠BIC = " + bic + "°일 때, ", what: "∠BOC의 크기", ans: boc, u: "°", errs: [a, 2 * bic - 180 > 0 ? 4 * a : a + 20, bic - 90 > 0 ? 2 * (bic - 90) : a + 10, 180 - a],
      s: "∠BIC = 90° + " + FE(1, 2) + "∠A이므로 " + bic + "° = 90° + " + FE(1, 2) + "∠A → ∠A = " + a + "°, ∠BOC = 2∠A = " + boc + "°" };
  }); }
  Object.assign(S, { t_iso: t_iso, t_isox: t_isox, t_chain: t_chain, t_rha: t_rha, t_circ: t_circ, t_inc: t_inc, t_rtmid: t_rtmid, t_incR: t_incR, t_tangent: t_tangent, t_incpar: t_incpar, t_both: t_both });

  /* ================= 사각형의 성질 ================= */
  // 평행사변형 ABCD: B 원점, BC = q, AB = p, ∠B = b (A, D는 위쪽)
  function pgram(p, q, b, K) { K = K || 1; var B = [0, 0], C = [q * K, 0], A = G.mul(G.dir(b), p * K); return { A: A, B: B, C: C, D: G.add(A, C) }; }
  function pgNames(f, P) { return names(f, [[P.A, "A", 120], [P.B, "B", 225], [P.C, "C", 315], [P.D, "D", 45]]); }
  var RATIO = [[2, 1], [3, 2], [5, 4], [7, 5], [3, 1], [7, 2], [4, 1], [11, 7], [13, 5]]; // ∠A : ∠B
  function q_para() { return retry(function () {
    var mode = pick(["C", "D", "ratio", "ratio"]), f = G.fig(), b, m, n;
    if (mode === "ratio") { var r = pick(RATIO); m = r[0]; n = r[1]; b = 180 * n / (m + n); if (b !== Math.round(b) || b < 30) return null; } else b = ri(8, 16) * 5;
    if (b >= 90) return null;
    var P = pgram(ri(5, 8), ri(8, 12), b, 4); f.poly([P.A, P.B, P.C, P.D]); pgNames(f, P);
    var pre = "그림과 같은 평행사변형 ABCD에서 ";
    if (mode === "C") { f.ang(P.C, P.B, P.A, b + "°").ang(P.D, P.C, P.B, "x"); return { pre: pre, what: "∠x의 크기", fig: f.render({ w: 60 }), ans: 180 - b, u: "°", errs: [b, 90 - b > 0 ? 90 + b : b + 20, 360 - 2 * b > 180 ? 2 * b : 360 - 2 * b, 180 - b / 2],
      s: "평행사변형에서 이웃하는 두 각의 크기의 합은 180°이므로 ∠x = 180° − " + b + "° = " + (180 - b) + "°" }; }
    if (mode === "D") { f.ang(P.C, P.B, P.A, b + "°").ang(P.A, P.D, P.C, "x"); return { pre: pre, what: "∠x의 크기", fig: f.render({ w: 60 }), ans: b, u: "°", errs: [180 - b, 90 - b > 0 ? 90 - b : b + 10, 2 * b, b + 10],
      s: "평행사변형에서 두 쌍의 대각의 크기는 각각 같으므로 ∠x = ∠B = " + b + "°" }; }
    f.ang(P.A, P.C, P.B, "x").ang(P.D, P.C, P.B, "");
    f = G.fig(); f.poly([P.A, P.B, P.C, P.D]); pgNames(f, P); f.ang(P.B, P.C, P.D, "x");
    var A0 = 180 - b;
    return { pre: pre + "∠A : ∠B = " + m + " : " + n + "일 때, ", what: "∠x의 크기", fig: f.render({ w: 60 }), ans: A0, u: "°", errs: [b, Q(360 * m, m + n), Q(180 * m, m + n + 1), Q(90 * m, m + n)],
      s: "∠A + ∠B = 180°이므로 ∠A = 180° × " + FE(m, m + n) + " = " + A0 + "°이고, ∠x = ∠C = ∠A = " + A0 + "°" };
  }); }
  // 평행사변형의 변·각이 일차식
  function q_parax() { return retry(function () {
    var mode = pick(["side", "side", "ang", "ang2"]), f = G.fig(), x0 = ri(2, 9), b = ri(12, 15) * 5;
    if (mode === "side") {
      var L = ri(7, 15), a1 = ri(1, 4), c1 = ri(1, 4); if (a1 === c1) return null; var q1 = L - a1 * x0, s1 = L - c1 * x0; if (Math.abs(q1) > 20 || Math.abs(s1) > 20 || q1 === 0 && s1 === 0) return null;
      var P = pgram(L, ri(L + 3, L + 8), b, 3); f.poly([P.A, P.B, P.C, P.D]); pgNames(f, P);
      f.side(P.A, P.B, exl(a1, q1), { k: "AB" }).side(P.D, P.C, exl(c1, s1), { k: "DC" });
      return { pre: "그림과 같은 평행사변형 ABCD에서 ", what: "x의 값", fig: f.render({ w: 64 }), ans: x0, u: "", x: 1, errs: [Q(Math.abs(s1 - q1) || 1, a1 + c1), L, x0 + 2, x0 + 1],
        s: "평행사변형의 두 쌍의 대변의 길이는 각각 같으므로 AB = DC: " + ex(a1, q1) + " = " + ex(c1, s1) + " → " + lsolve(a1, q1, c1, s1),
        steps: [["대변의 길이가 같음을 이용해 식 세우기", "AB = DC이므로 " + ex(a1, q1) + " = " + ex(c1, s1)], ["x의 값 구하기", lsolve(a1, q1, c1, s1)]] };
    }
    var P2 = pgram(ri(8, 9), ri(11, 13), b, 4); f.poly([P2.A, P2.B, P2.C, P2.D]); pgNames(f, P2);
    var A0 = 180 - b, p = ri(1, 4), r = ri(1, 4); if (p === r && mode === "ang2") return null;
    if (mode === "ang") { // ∠A + ∠B = 180
      var qa = A0 - p * x0 * 5, sb = b - r * x0 * 5; if (Math.abs(qa) > 70 || Math.abs(sb) > 70) return null; var X = x0 * 5;
      f.ang(P2.B, P2.A, P2.D, exf(p, qa)).ang(P2.C, P2.B, P2.A, exf(r, sb));
      return { pre: "그림과 같은 평행사변형 ABCD에서 ", what: "x의 값", fig: f.render({ w: 74 }), ans: X, u: "", x: 1, errs: [Q(Math.abs(sb - qa) || 10, Math.abs(p - r) || 1), Q(360 - qa - sb, p + r), X + 5, X - 5 > 0 ? X - 5 : X + 10],
        s: "이웃하는 두 각의 크기의 합은 180°이므로 (" + ex(p, qa) + ") + (" + ex(r, sb) + ") = 180 → " + ex(p + r, 0) + " = " + (180 - qa - sb) + " → x = " + X,
        steps: [["이웃하는 두 각의 크기의 합이 180°임을 이용해 식 세우기", "(" + ex(p, qa) + ") + (" + ex(r, sb) + ") = 180"], ["x의 값 구하기", ex(p + r, 0) + " = " + (180 - qa - sb) + " → x = " + X]] };
    }
    // ∠A = ∠C (대각)
    var X2 = x0 * 5, qa2 = A0 - p * X2, qc = A0 - r * X2; if (Math.abs(qa2) > 70 || Math.abs(qc) > 70) return null;
    f.ang(P2.B, P2.A, P2.D, exf(p, qa2)).ang(P2.D, P2.C, P2.B, exf(r, qc));
    return { pre: "그림과 같은 평행사변형 ABCD에서 ", what: "x의 값", fig: f.render({ w: 74 }), ans: X2, u: "", x: 1, errs: [Q(180 - qa2 - qc, p + r), X2 + 5, X2 - 5 > 0 ? X2 - 5 : X2 + 10, A0],
      s: "평행사변형의 대각의 크기는 같으므로 ∠A = ∠C: " + ex(p, qa2) + " = " + ex(r, qc) + " → " + lsolve(p, qa2, r, qc),
      steps: [["대각의 크기가 같음을 이용해 식 세우기", "∠A = ∠C이므로 " + ex(p, qa2) + " = " + ex(r, qc)], ["x의 값 구하기", lsolve(p, qa2, r, qc)]] };
  }); }
  // 평행사변형의 대각선
  function q_diag() { return retry(function () {
    var x0 = ri(2, 9), a1 = ri(1, 4), c1 = ri(1, 4); if (a1 === c1) return null; var L = ri(5, 12), q1 = L - a1 * x0, s1 = L - c1 * x0; if (Math.abs(q1) > 15 || Math.abs(s1) > 15) return null;
    var P = pgram(ri(6, 9), ri(10, 14), ri(10, 15) * 5, 4), O = G.lerp(P.A, P.C, 0.5); if (Math.abs(G.dist(P.A, O) - L * 3) > 999) return null;
    // AO의 실제 길이가 L이 되도록 그림 배율을 맞춰요
    var k = L / G.dist(P.A, O); ["A", "B", "C", "D"].forEach(function (z) { P[z] = G.mul(P[z], k * 3); }); O = G.lerp(P.A, P.C, 0.5);
    var f = G.fig(); f.poly([P.A, P.B, P.C, P.D]).seg(P.A, P.C).seg(P.B, P.D); pgNames(f, P); names(f, [[O, "O", 270]]);
    f.side(P.A, O, exl(a1, q1), { k: "AO" }).side(O, P.C, exl(c1, s1), { k: "OC" });
    return { pre: "그림과 같은 평행사변형 ABCD에서 두 대각선의 교점을 O라 할 때, ", what: "x의 값", fig: f.render({ w: 64 }), ans: x0, u: "", x: 1, errs: [Q(Math.abs(s1 - q1) || 2, a1 + c1), L, x0 + 1, 2 * x0],
      s: "평행사변형의 두 대각선은 서로 다른 것을 이등분하므로 AO = OC: " + ex(a1, q1) + " = " + ex(c1, s1) + " → " + lsolve(a1, q1, c1, s1) };
  }); }
  // 각의 이등분선과 평행사변형
  function q_bis() { return retry(function () {
    var p = ri(5, 11), q = ri(p + 3, p + 9), b = ri(10, 16) * 5, P = pgram(p, q, b, 3), E = [p * 3, 0], f = G.fig(), mode = pick(["EC", "EC", "BE"]);
    f.poly([P.A, P.B, P.C, P.D]).seg(P.A, E); pgNames(f, P); names(f, [[E, "E", 270]]);
    f.ang(P.B, P.A, E, "", { r: 7 }).ang(E, P.A, P.D, "", { r: 8, n: 2 });
    f.side(P.A, P.B, p + " cm", { k: "AB" }).side(P.A, P.D, q + " cm", { k: "AD" });
    var pre = "그림과 같은 평행사변형 ABCD에서 AE는 ∠A의 이등분선이다. ";
    var why = "∠BAE = ∠DAE = ∠AEB (엇각)이므로 △ABE는 BA = BE인 이등변삼각형이에요.";
    if (mode === "BE") return { pre: pre, what: "BE의 길이", fig: f.render({ w: 64 }), ans: p, u: " cm", errs: [q - p, q, Q(q, 2), p + 1], s: why + " BE = AB = " + p + " cm" };
    return { pre: pre, what: "EC의 길이", fig: f.render({ w: 64 }), ans: q - p, u: " cm", errs: [p, q, Q(q, 2), q - p + 1],
      s: why + " BE = AB = " + p + " cm이고 BC = AD = " + q + " cm이므로 EC = " + q + " − " + p + " = " + (q - p) + " (cm)",
      steps: [["△ABE가 이등변삼각형임을 보이기", "∠BAE = ∠DAE (이등분선), ∠DAE = ∠AEB (엇각) → BE = BA = " + p + " cm"], ["EC 구하기", "EC = BC − BE = " + q + " − " + p + " = " + (q - p) + " (cm)"]] };
  }); }
  function q_bisang() { return retry(function () {
    var b = ri(4, 8) * 10, p = 6, q = 13, P = pgram(p, q, b, 3), E = [p * 3, 0], f = G.fig(), mode = pick(["AEC", "AEB"]);
    f.poly([P.A, P.B, P.C, P.D]).seg(P.A, E); pgNames(f, P); names(f, [[E, "E", 270]]);
    f.ang(P.B, P.A, E, "", { r: 7 }).ang(E, P.A, P.D, "", { r: 8, n: 2 }).ang(P.C, P.B, P.A, b + "°");
    var h = (180 - b) / 2, ans = mode === "AEC" ? 180 - h : h;
    if (mode === "AEC") f.ang(P.A, E, P.C, "x"); else f.ang(P.B, E, P.A, "x");
    return { pre: "그림과 같은 평행사변형 ABCD에서 AE는 ∠A의 이등분선이다. ", what: "∠x의 크기", fig: f.render({ w: 64 }), ans: ans, u: "°", errs: mode === "AEC" ? [h, 180 - b, 180 - h + 10, b + h / 2 === Math.round(b + h / 2) ? b + h : b + 20] : [180 - h, 180 - b, b, h + 10],
      s: "∠A = 180° − " + b + "° = " + (180 - b) + "°이므로 ∠DAE = " + h + "°, ∠AEB = ∠DAE = " + h + "° (엇각)" + (mode === "AEC" ? "<br>∠x = 180° − " + h + "° = " + (180 - h) + "°" : "<br>∠x = " + h + "°") };
  }); }
  // ∠A, ∠D의 이등분선 두 개
  function q_bis2() { return retry(function () {
    var p = ri(4, 9), q = ri(p + 2, 2 * p + 8); if (q === 2 * p) return null;
    var b = ri(11, 16) * 5, P = pgram(p, q, b, 3), E = [p * 3, 0], Fp = [(q - p) * 3, 0], f = G.fig();
    f.poly([P.A, P.B, P.C, P.D]).seg(P.A, E).seg(P.D, Fp); pgNames(f, P); names(f, [[E, "E", 270], [Fp, "F", 270]]);
    f.ang(P.B, P.A, E, "", { r: 6 }).ang(E, P.A, P.D, "", { r: 7 }).ang(Fp, P.D, P.A, "", { r: 6, n: 2 }).ang(P.C, P.D, Fp, "", { r: 7, n: 2 });
    f.side(P.A, P.B, p + " cm", { k: "AB" }).side(P.A, P.D, q + " cm", { k: "AD" });
    var ans = Math.abs(q - 2 * p), cross = 2 * p > q;
    return { pre: "그림과 같은 평행사변형 ABCD에서 ∠A, ∠D의 이등분선이 BC와 만나는 점을 각각 E, F라 할 때, ", what: "EF의 길이", fig: f.render({ w: 66 }), ans: ans, u: " cm", errs: [q - p, p, 2 * p, ans + 1],
      s: "△ABE, △DFC는 이등변삼각형이므로 BE = AB = " + p + " cm, CF = DC = " + p + " cm<br>" + (cross ? "EF = BE + CF − BC = " + p + " + " + p + " − " + q + " = " + ans + " (cm)" : "EF = BC − BE − CF = " + q + " − " + p + " − " + p + " = " + ans + " (cm)"),
      steps: [["BE, CF의 길이 구하기", "엇각과 이등분선으로 △ABE, △DFC가 이등변삼각형 → BE = " + p + " cm, CF = " + p + " cm"], ["EF 구하기", cross ? "EF = BE + CF − BC = " + ans + " (cm)" : "EF = BC − BE − CF = " + ans + " (cm)"]] };
  }); }
  // 직사각형·마름모의 대각선과 각
  function q_rect() { return retry(function () {
    var kind = pick(["rect", "rhom"]), a = ri(4, 14) * 5; if (a === 45) return null; var f = G.fig(), O = [0, 0], A, B, C, D, mode = pick(["one", "two"]);
    if (kind === "rect") { var w = 24, h = 24 * Math.tan(a * D2R); if (h < 9 || h > 60) return null; B = [-w, -h / 2]; C = [w, -h / 2]; D = [w, h / 2]; A = [-w, h / 2];
      O = [0, 0]; // 대각선 교점 (원점이 되도록)
      B = [-w, -h]; C = [w, -h]; D = [w, h]; A = [-w, h]; var a2 = G.angDeg(O, B, C); if (Math.abs(a2 - a) > 1e-6) { B = [-w, -w * Math.tan(a * D2R)]; C = [w, B[1]]; D = [w, -B[1]]; A = [-w, -B[1]]; }
      f.poly([A, B, C, D]).seg(A, C).seg(B, D); names(f, [[A, "A", 135], [B, "B", 225], [C, "C", 315], [D, "D", 45], [O, "O", 90]]);
      f.ang(O, B, C, a + "°");
      if (mode === "one") { f.ang(A, O, B, "x"); return { pre: "그림과 같은 직사각형 ABCD에서 두 대각선의 교점을 O라 할 때, ", what: "∠x의 크기", fig: f.render({ w: 60 }), ans: 2 * a, u: "°", errs: [a, 90 - a, 180 - 2 * a, 90 + a],
        s: "직사각형의 두 대각선은 길이가 같고 서로 다른 것을 이등분하므로 OB = OC → ∠OCB = " + a + "°. ∠x = ∠OBC + ∠OCB = " + 2 * a + "° (삼각형의 외각)" }; }
      f.ang(B, A, O, "x"); return { pre: "그림과 같은 직사각형 ABCD에서 두 대각선의 교점을 O라 할 때, ", what: "∠x의 크기", fig: f.render({ w: 60 }), ans: 90 - a, u: "°", errs: [a, 2 * a, 180 - 2 * a, 45],
        s: "OA = OB이므로 ∠x = ∠OBA = 90° − " + a + "° = " + (90 - a) + "°" };
    }
    if (a < 25 || a > 65) return null;
    var w2 = 24, h2 = 24 * Math.tan(a * D2R); B = [-w2, 0]; D = [w2, 0]; A = [0, h2]; C = [0, -h2];
    f.poly([A, B, C, D]).seg(A, C).seg(B, D).ang(A, O, D, "", { right: 1 }); names(f, [[A, "A", 90], [B, "B", 180], [C, "C", 270], [D, "D", 0], [O, "O", 315]]);
    f.ang(D, B, A, a + "°");
    if (mode === "one") { f.ang(O, A, B, "x"); return { pre: "그림과 같은 마름모 ABCD에서 두 대각선의 교점을 O라 할 때, ", what: "∠x의 크기", fig: f.render({ w: 56 }), ans: 90 - a, u: "°", errs: [a, 2 * a, 180 - 2 * a, 90 + a],
      s: "마름모의 두 대각선은 서로 수직이므로 △ABO에서 ∠x = 180° − (90° + " + a + "°) = " + (90 - a) + "°" }; }
    f.ang(A, D, C, "x"); return { pre: "그림과 같은 마름모 ABCD에서 두 대각선의 교점을 O라 할 때, ", what: "∠x의 크기", fig: f.render({ w: 56 }), ans: 2 * a, u: "°", errs: [a, 90 - a, 180 - 2 * a, 90 + a],
      s: "△ABD는 AB = AD인 이등변삼각형이므로 ∠ADB = " + a + "°이고, 대각선 DB는 ∠D를 이등분하므로 ∠x = 2 × " + a + "° = " + 2 * a + "°" };
  }); }
  // 마름모의 넓이
  function q_rhom2() { return retry(function () {
    var u = ri(3, 10), v = ri(3, 10); if (u === v) return null; var K = 3, A = [0, u * K], C = [0, -u * K], B = [-v * K, 0], D = [v * K, 0], f = G.fig();
    f.poly([A, B, C, D]).seg(A, C, { dash: 1 }).seg(B, D, { dash: 1 }).tick(A, B, 1).tick(B, C, 1).tick(C, D, 1).tick(D, A, 1); names(f, [[A, "A", 90], [B, "B", 180], [C, "C", 270], [D, "D", 0]]);
    f.side(A, C, 2 * u + " cm", { t: 0.25, k: "AC" }).side(B, D, 2 * v + " cm", { t: 0.75, k: "BD" });
    return { pre: "그림과 같은 마름모 ABCD에서 AC = " + 2 * u + " cm, BD = " + 2 * v + " cm일 때, ", what: "마름모 ABCD의 넓이", fig: f.render({ w: 50 }), ans: 2 * u * v, u: " cm²", errs: [4 * u * v, u * v, 2 * (u + v), u * v * 8],
      s: "마름모의 두 대각선은 서로 수직이등분하므로 넓이는 " + FE(1, 2) + " × " + 2 * u + " × " + 2 * v + " = " + 2 * u * v + " (cm²)" };
  }); }
  // 등변사다리꼴
  function q_trap() { return retry(function () {
    var b = ri(5, 8) * 10, mode = pick(["D", "DBC", "BDC"]), s0 = 22, c = Math.cos(b * D2R), L = mode === "D" ? s0 * (1 + 2 * c) + ri(0, 12) : s0 * (1 + 2 * c);
    var B = [0, 0], C = [L, 0], A = G.mul(G.dir(b), s0), D = [L - s0 * c, s0 * Math.sin(b * D2R)], f = G.fig();
    f.poly([A, B, C, D]).tick(A, B, 1).tick(D, C, 1).par(A, D, 1).par(B, C, 1); names(f, [[A, "A", 120], [B, "B", 225], [C, "C", 315], [D, "D", 60]]);
    f.ang(C, B, A, b + "°");
    if (mode === "D") { f.ang(A, D, C, "x"); return { pre: "그림과 같이 AD ∥ BC인 등변사다리꼴 ABCD에서 ", what: "∠x의 크기", fig: f.render({ w: 62 }), ans: 180 - b, u: "°", errs: [b, 90 + b / 2, 2 * b > 180 ? b + 20 : 2 * b, 90 - b / 2],
      s: "등변사다리꼴은 아랫변의 양 끝 각의 크기가 같으므로 ∠C = " + b + "°, AD ∥ BC이므로 ∠x = 180° − " + b + "° = " + (180 - b) + "°" }; }
    f.seg(B, D).tick(A, D, 1);
    var h = b / 2;
    if (mode === "DBC") { f.ang(C, B, D, "x");
      return { pre: "그림과 같이 AD ∥ BC이고 AB = AD = DC인 등변사다리꼴 ABCD에서 ", what: "∠x의 크기", fig: f.render({ w: 62 }), ans: h, u: "°", errs: [b, 180 - b, 90 - h, (180 - b) / 2 === h ? h + 10 : (180 - b) / 2],
        s: "AB = AD이므로 ∠ABD = ∠ADB, AD ∥ BC이므로 ∠ADB = ∠DBC (엇각). 따라서 ∠x = " + b + "° ÷ 2 = " + h + "°",
        steps: [["이등변삼각형과 엇각으로 같은 각 찾기", "AB = AD → ∠ABD = ∠ADB, AD ∥ BC → ∠ADB = ∠DBC"], ["∠x 구하기", "∠ABC = 2∠x = " + b + "° → ∠x = " + h + "°"]] }; }
    f.ang(B, D, C, "x"); var x2 = 180 - b - h;
    return { pre: "그림과 같이 AD ∥ BC이고 AB = AD = DC인 등변사다리꼴 ABCD에서 ", what: "∠x의 크기", fig: f.render({ w: 62 }), ans: x2, u: "°", errs: [h, 180 - b, 180 - 2 * b > 0 ? 180 - 2 * b : b - h, 90],
      s: "∠DBC = ∠ADB = ∠ABD = " + h + "°이고 등변사다리꼴이므로 ∠C = " + b + "°. △DBC에서 ∠x = 180° − (" + h + "° + " + b + "°) = " + x2 + "°",
      steps: [["∠DBC 구하기", "AB = AD → ∠ABD = ∠ADB = ∠DBC (엇각) → ∠DBC = " + h + "°"], ["∠C와 △DBC로 ∠x 구하기", "∠C = ∠B = " + b + "° → ∠x = 180° − (" + h + "° + " + b + "°) = " + x2 + "°"]] };
  }); }
  // 사다리꼴의 대각선과 넓이 (평행선과 넓이)
  function trapFig(m, n) { // AD : BC = m : n
    var K = 44 / n, B = [0, 0], C = [n * K, 0], sh = ri(-6, 6), A = [(n - m) * K / 2 + sh, 26], D = [A[0] + m * K, 26], O = G.inter(A, C, B, D);
    var f = G.fig(); f.poly([A, B, C, D]).seg(A, C).seg(B, D).par(A, D, 1).par(B, C, 1); names(f, [[A, "A", 120], [B, "B", 225], [C, "C", 315], [D, "D", 60], [O, "O", { from: [O[0], 0], off: 6.5 }]]);
    return f;
  }
  function q_trapar() { return retry(function () {
    var mode = pick(["DOC", "DBC", "ABC"]), m = ri(2, 4), n = m + ri(1, 3), u = ri(2, 6), abo = m * n * u, obc = n * n * u, f = trapFig(m, n);
    var pre = "그림과 같이 AD ∥ BC인 사다리꼴 ABCD에서 두 대각선의 교점을 O라 하자. △ABO = " + abo + " cm², △OBC = " + obc + " cm²일 때, ";
    var why = "△ABC와 △DBC는 밑변 BC가 같고 높이가 같으므로 넓이가 같아요. △ABO = △ABC − △OBC = △DBC − △OBC = △DOC";
    if (mode === "DOC") return { pre: pre, what: "△DOC의 넓이", fig: f.render({ w: 56 }), ans: abo, u: " cm²", errs: [obc, obc - abo, abo + obc, Q(abo * abo, obc)], s: why + "이므로 △DOC = " + abo + " cm²" };
    return { pre: pre, what: mode === "DBC" ? "△DBC의 넓이" : "△ABC의 넓이", fig: f.render({ w: 56 }), ans: abo + obc, u: " cm²", errs: [obc, abo, obc - abo, 2 * abo + obc],
      s: mode === "DBC" ? why + "이므로 △DBC = △DOC + △OBC = " + abo + " + " + obc + " = " + (abo + obc) + " (cm²)" : "△ABC = △ABO + △OBC = " + abo + " + " + obc + " = " + (abo + obc) + " (cm²)" };
  }); }
  // 사다리꼴 네 조각의 넓이 (AD : BC로 넓이의 비)
  function q_trap2() { return retry(function () {
    var m = ri(2, 3), n = m + ri(1, 2), u = ri(1, 4); if (gcd(m, n) !== 1) return null; var aod = m * m * u, f = trapFig(m, n), tot = (m + n) * (m + n) * u, mode = pick(["tot", "OBC"]);
    var pre = "그림과 같이 AD ∥ BC인 사다리꼴 ABCD에서 두 대각선의 교점을 O라 하자. AD : BC = " + m + " : " + n + "이고 △AOD = " + aod + " cm²일 때, ";
    var s = "△AOD ∽ △COB (AA 닮음)이므로 AO : OC = DO : OB = " + m + " : " + n + "<br>△ABO = " + F(Q(n, m)) + " × △AOD = " + m * n * u + " (cm²), △DOC = △ABO = " + m * n * u + " (cm²), △OBC = " + F(Q(n, m)) + " × △ABO = " + n * n * u + " (cm²)";
    if (mode === "OBC") return { pre: pre, what: "△OBC의 넓이", fig: f.render({ w: 56 }), ans: n * n * u, u: " cm²", errs: [m * n * u, Q(n * aod, m), n * n * u * 2, (n - m) * (n - m) * u || n * u],
      s: s };
    return { pre: pre, what: "사다리꼴 ABCD의 넓이", fig: f.render({ w: 56 }), ans: tot, u: " cm²", errs: [(m * m + n * n) * u, (m + n) * (m + n) * u - m * n * u, Q(tot * 3, 2), (m * m + n * n + m * n) * u],
      s: s + "<br>사다리꼴 ABCD = " + aod + " + " + m * n * u + " + " + m * n * u + " + " + n * n * u + " = " + tot + " (cm²)",
      steps: [["AO : OC 구하기", "AD ∥ BC이므로 △AOD ∽ △COB (AA 닮음) → AO : OC = " + m + " : " + n], ["네 삼각형의 넓이 구하기", "△ABO = △DOC = " + m * n * u + " cm², △OBC = " + n * n * u + " cm²"], ["사다리꼴의 넓이 구하기", aod + " + " + 2 * m * n * u + " + " + n * n * u + " = " + tot + " (cm²)"]] };
  }); }
  // 평행사변형 내부의 한 점
  function q_pararea() { return retry(function () {
    var S0 = ri(5, 20) * 6, a = ri(Math.ceil(S0 / 10), Math.floor(S0 / 2) - 3), mode = pick(["PCD", "PBC"]), P = pgram(8, 13, ri(11, 15) * 5, 4);
    var Pt = G.add(G.lerp(P.B, P.D, 0.35 + ri(0, 25) / 100), [ri(-4, 4), ri(-3, 3)]), f = G.fig(); f.poly([P.A, P.B, P.C, P.D]); pgNames(f, P);
    f.seg(Pt, P.A).seg(Pt, P.B).seg(Pt, P.C).seg(Pt, P.D).dot(Pt); names(f, [[Pt, "P", 0]]);
    var other = mode === "PCD" ? ["△PAB", "△PCD"] : ["△PDA", "△PBC"];
    return { pre: "그림과 같이 넓이가 " + S0 + " cm²인 평행사변형 ABCD의 내부에 한 점 P가 있다. " + other[0] + " = " + a + " cm²일 때, ", what: other[1] + "의 넓이", fig: f.render({ w: 60 }), ans: S0 / 2 - a, u: " cm²", errs: [S0 - a, a, S0 / 4, S0 / 2],
      s: "평행사변형 내부의 한 점 P에 대하여 " + other[0] + " + " + other[1] + " = " + FE(1, 2) + " × (평행사변형의 넓이) = " + S0 / 2 + " (cm²)이므로 " + other[1] + " = " + S0 / 2 + " − " + a + " = " + (S0 / 2 - a) + " (cm²)" };
  }); }
  // 평행선과 넓이: AC ∥ DE
  function q_parl() { return retry(function () {
    var a = ri(8, 30), b = ri(6, 25), B = [0, 0], C = [30, 0], A = [ri(4, 12), 24], D = [ri(34, 44), ri(14, 26)];
    var E = G.inter(D, G.add(D, G.sub(C, A)), B, C); if (E[0] < 40 || E[0] > 80) return null;
    var f = G.fig(); f.poly([A, B, C, D]).seg(C, E).seg(A, C).seg(D, E).seg(A, E, { dash: 1 }).par(A, C, 1, 0.4).par(D, E, 1, 0.5);
    names(f, [[A, "A", 120], [B, "B", 225], [C, "C", 270], [D, "D", 45], [E, "E", 315]]);
    var mode = pick(["ABE", "ACE"]);
    return { pre: "그림과 같이 사각형 ABCD에서 AC ∥ DE이고 점 E는 BC의 연장선 위에 있다. △ABC = " + a + " cm², △ACD = " + b + " cm²일 때, ", what: mode === "ABE" ? "△ABE의 넓이" : "△ACE의 넓이", fig: f.render({ w: 64 }),
      ans: mode === "ABE" ? a + b : b, u: " cm²", errs: mode === "ABE" ? [a + 2 * b, Math.abs(a - b) || a + 1, 2 * a + b, a * 2] : [a, a + b, Math.abs(a - b) || b + 2, 2 * b],
      s: "AC ∥ DE이므로 △ACD와 △ACE는 밑변 AC가 같고 높이가 같아 넓이가 같아요: △ACE = △ACD = " + b + " cm²" + (mode === "ABE" ? "<br>△ABE = △ABC + △ACE = " + a + " + " + b + " = " + (a + b) + " (cm²)" : "") };
  }); }
  // 정사각형과 정삼각형
  function q_sqtri() { return retry(function () {
    var s = 36, A = [0, s], B = [0, 0], C = [s, 0], D = [s, s], inside = pick([1, 0]), E = inside ? [s / 2, s * Math.sqrt(3) / 2] : [s / 2, -s * Math.sqrt(3) / 2], f = G.fig();
    f.poly([A, B, C, D]).poly([E, B, C]).seg(A, E).seg(D, E); names(f, [[A, "A", 135], [B, "B", 225], [C, "C", 315], [D, "D", 45], [E, "E", inside ? 270 : 270]]);
    f.tick(E, B, 1).tick(E, C, 1).tick(B, C, 1).tick(A, B, 1).tick(C, D, 1).tick(A, D, 1);
    var asks = inside ? [["AED", 150], ["EAD", 15], ["BAE", 75]] : [["AED", 30], ["BAE", 15], ["EAD", 75]], k = pick(asks), P = { A: A, B: B, C: C, D: D, E: E };
    f.ang(P[k[0][0]], P[k[0][1]], P[k[0][2]], "x");
    var b0 = inside ? 30 : 150, h = (180 - b0) / 2, e0 = 90 - h, d0 = 180 - 2 * e0, ex0 = inside ? "90° − 60°" : "90° + 60°";
    var s1 = "∠ABE = " + ex0 + " = " + b0 + "°이고 BA = BE이므로 ∠BAE = ∠BEA = (180° − " + b0 + "°) ÷ 2 = " + h + "°";
    var s2 = k[0] === "BAE" ? "∠x = ∠BAE = " + h + "°" : k[0] === "EAD" ? "∠x = ∠EAD = 90° − " + h + "° = " + e0 + "°" : "∠EAD = 90° − " + h + "° = " + e0 + "°, 같은 방법으로 ∠EDA = " + e0 + "°이므로 ∠x = ∠AED = 180° − " + 2 * e0 + "° = " + d0 + "°";
    return { pre: "그림과 같이 정사각형 ABCD와 정삼각형 EBC가 있을 때, ", what: "∠x의 크기", fig: f.render({ w: 46 }), ans: k[1], u: "°", errs: [15, 30, 75, 150, 60, 45, 120].filter(function (v) { return v !== k[1]; }),
      s: s1 + "<br>" + s2,
      steps: k[0] === "BAE" ? null : [["△ABE가 이등변삼각형임을 이용하기", s1], ["∠x 구하기", s2]] };
  }); }
  Object.assign(S, { q_para: q_para, q_parax: q_parax, q_diag: q_diag, q_bis: q_bis, q_bisang: q_bisang, q_bis2: q_bis2, q_rect: q_rect, q_rhom2: q_rhom2, q_trap: q_trap, q_trapar: q_trapar, q_trap2: q_trap2, q_pararea: q_pararea, q_parl: q_parl, q_sqtri: q_sqtri });

  /* ================= 도형의 닮음 ================= */
  function tri3(T) { return [T.A, T.B, T.C]; }
  function triNames(f, T, nm, off) { nm = nm || "ABC"; return names(f, [[T.A, nm[0], 90], [T.B, nm[1], 225], [T.C, nm[2], 315]]); }
  function shift(T, dx) { return { A: G.add(T.A, [dx, 0]), B: G.add(T.B, [dx, 0]), C: G.add(T.C, [dx, 0]) }; }
  function scaleT(T, k) { return { A: G.mul(T.A, k), B: G.mul(T.B, k), C: G.mul(T.C, k) }; }
  var SIMR = [[1, 2], [2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [1, 3], [3, 2], [5, 3]];
  function validTri(a, b, c) { return a < b + c && b < a + c && c < a + b; }
  // 닮은 두 삼각형
  function d_ratio() { return retry(function () {
    var r = pick(SIMR), m = r[0], n = r[1], mode = pick(["len", "len", "ang"]), f = G.fig();
    if (mode === "ang") { var b = ri(8, 14) * 5, c = ri(8, 14) * 5; if (b + c > 150 || b + c < 90) return null;
      var A = apex(b, c, 1), T = { A: G.mul(A, 26), B: [0, 0], C: [26, 0] }, T2 = shift(scaleT(T, n / m), 26 + 14);
      f.poly(tri3(T)).poly(tri3(T2)); triNames(f, T); triNames(f, T2, "DEF");
      f.ang(T.C, T.B, T.A, b + "°").ang(T.A, T.C, T.B, c + "°").ang(T2.E || T2.B, T2.A, T2.C, "x");
      var ax = 180 - b - c;
      return { pre: "그림에서 △ABC ∽ △DEF일 때, ", what: "∠x의 크기", fig: f.render({ w: 70 }), ans: ax, u: "°", errs: [b, c, 180 - b, Q(ax * n, m)],
        s: "닮은 도형에서 대응각의 크기는 같으므로 ∠x = ∠D = ∠A = 180° − (" + b + "° + " + c + "°) = " + ax + "°" };
    }
    var a0 = ri(3, 8), b0 = ri(3, 8), c0 = ri(3, 8); if (!validTri(a0, b0, c0)) return null;
    var a = a0 * m, bb = b0 * m, c = c0 * m, K = 30 / Math.max(a, bb, c), T3 = bySides(a, bb, c, K); if (!triOK(T3.A, T3.B, T3.C, 30)) return null;
    var T4 = shift(scaleT(T3, n / m), 30 * Math.max(1, 1) + 14); f.poly(tri3(T3)).poly(tri3(T4)); triNames(f, T3); triNames(f, T4, "DEF");
    var ask = pick(["EF", "DF"]);
    f.side(T3.A, T3.B, c + " cm", { k: "AB" }).side(T4.A, T4.B, c0 * n + " cm", { k: "DE" });
    if (ask === "EF") { f.side(T3.B, T3.C, a + " cm", { k: "BC" }); }
    else { f.side(T3.C, T3.A, bb + " cm", { k: "CA" }); }
    var ans = ask === "EF" ? a0 * n : b0 * n, base = ask === "EF" ? a : bb;
    return { pre: "그림에서 △ABC ∽ △DEF일 때, ", what: ask + "의 길이", fig: f.render({ w: 74 }), ans: ans, u: " cm", errs: [Q(base * m, n), base + (c0 * n - c), Q(base * n * n, m * m), ans + n],
      s: "닮음비는 AB : DE = " + c + " : " + c0 * n + " = " + m + " : " + n + "이므로 " + (ask === "EF" ? "BC : EF" : "CA : FD") + " = " + m + " : " + n + "<br>" + base + " : " + ask + " = " + m + " : " + n + " → " + ask + " = " + ans + " (cm)",
      steps: [["닮음비 구하기", "AB : DE = " + c + " : " + c0 * n + " = " + m + " : " + n], [ask + "의 길이 구하기", base + " : " + ask + " = " + m + " : " + n + " → " + ask + " = " + ans + " (cm)"]] };
  }); }
  // 닮음비와 둘레·넓이·부피의 비 (글로만)
  function d_area() { return retry(function () {
    var r = pick(SIMR.filter(function (z) { return z[0] < z[1]; })), m = r[0], n = r[1], mode = pick(["area", "area", "per", "back", "vol"]), k = ri(1, 6);
    if (mode === "per") { var p = m * ri(4, 12); return { pre: "닮은 두 삼각형 ABC와 DEF의 닮음비가 " + m + " : " + n + "이고 △ABC의 둘레의 길이가 " + p + " cm일 때, ", what: "△DEF의 둘레의 길이", ans: p * n / m, u: " cm", errs: [Q(p * n * n, m * m), Q(p * m, n), p + n - m, Q(p * n * n * n, m * m * m)],
      s: "둘레의 길이의 비는 닮음비와 같으므로 " + m + " : " + n + " = " + p + " : (△DEF의 둘레) → " + F(Q(p * n, m)) + " cm" }; }
    if (mode === "area") { var s1 = m * m * k; return { pre: "닮은 두 삼각형 ABC와 DEF의 닮음비가 " + m + " : " + n + "이고 △ABC의 넓이가 " + s1 + " cm²일 때, ", what: "△DEF의 넓이", ans: n * n * k, u: " cm²", errs: [Q(s1 * n, m), n * n * n * k > 400 ? n * n * k + n : Q(s1 * n * n * n, m * m * m), s1 + n * n - m * m, Q(s1 * m, n)],
      s: "넓이의 비는 닮음비의 제곱과 같아요: " + m + "² : " + n + "² = " + m * m + " : " + n * n + "이므로 △DEF = " + s1 + " × " + F(Q(n * n, m * m)) + " = " + n * n * k + " (cm²)" }; }
    if (mode === "back") { var A1 = m * m * k, A2 = n * n * k; return { pre: "닮은 두 도형 P, Q의 넓이가 각각 " + A1 + " cm², " + A2 + " cm²이다. P의 한 변의 길이가 " + 2 * m + " cm일 때, 이에 대응하는 ", what: "Q의 변의 길이", ans: 2 * n, u: " cm", errs: [Q(2 * m * n * n, m * m), Q(2 * m * A2, A1), 2 * n + 1, 2 * m + 2 * (n - m) * 2],
      s: "넓이의 비가 " + A1 + " : " + A2 + " = " + m * m + " : " + n * n + "이므로 닮음비는 " + m + " : " + n + "<br>" + 2 * m + " : x = " + m + " : " + n + " → x = " + 2 * n + " (cm)" }; }
    var v1 = m * m * m * k; return { pre: "닮은 두 원기둥 A, B의 닮음비가 " + m + " : " + n + "이고 A의 부피가 " + v1 + "π cm³일 때, ", what: "B의 부피", ans: n * n * n * k, u: " cm³", pi: 1, errs: [Q(v1 * n * n, m * m), Q(v1 * n, m), Q(v1 * m, n), n * n * n * k + 2],
      s: "부피의 비는 닮음비의 세제곱과 같아요: " + m * m * m + " : " + n * n * n + "이므로 B의 부피는 " + v1 + "π × " + F(Q(n * n * n, m * m * m)) + " = " + piS(n * n * n * k, " (cm³)") };
  }); }
  // 삼각형에서 평행선과 선분의 길이의 비
  function d_par() { return retry(function () {
    var mode = pick(["EC", "BC", "AD"]), a0 = ri(1, 5), b0 = ri(1, 5), f = G.fig(); if (a0 === b0 || gcd(a0, b0) !== 1 || a0 / (a0 + b0) < 0.3) return null;
    // AD : DB = AE : EC = a0 : b0. 그림에 쓰는 길이는 AD = a0·p, DB = b0·p, AE = a0·r, EC = b0·r (p ≠ r, 둘 다 2 또는 3)
    var p = pick([2, 3]), r = 5 - p, a = a0 * p, b = b0 * p, c = a0 * r, e = b0 * r;
    if (mode !== "EC") { a = a0 * ri(1, 3); b = b0 * (a / a0); }
    var bc = ri(Math.abs(a + b - c - e) + 2, a + b + c + e - 2); // BC는 삼각형이 되게
    if (!validTri(bc, c + e, a + b)) return null;
    var T = bySides(bc, c + e, a + b, 50 / Math.max(bc, c + e, a + b)); if (!triOK(T.A, T.B, T.C, 30)) return null;
    var t = a / (a + b), D = G.lerp(T.A, T.B, t), E = G.lerp(T.A, T.C, t);
    f.poly(tri3(T)).seg(D, E).par(D, E, 1).par(T.B, T.C, 1); triNames(f, T); names(f, [[D, "D", 180], [E, "E", 0]]);
    var pre = "그림의 △ABC에서 DE ∥ BC일 때, ";
    if (mode === "EC") { f.side(T.A, D, a + " cm", { k: "AD" }).side(D, T.B, b + " cm", { k: "DB" }).side(T.A, E, c + " cm", { k: "AE" });
      return { pre: pre, what: "EC의 길이", fig: f.render({ w: 56 }), ans: e, u: " cm", errs: [Q(c * a, b), c + b - a > 0 ? c + b - a : e + 2, Q(c * (a + b), a), e + 1],
        s: "AD : DB = AE : EC이므로 " + a + " : " + b + " = " + c + " : EC → EC = " + e + " (cm)" }; }
    var de = a0 * ri(2, 5), BCv = de * (a + b) / a; if (BCv !== Math.round(BCv) || de === a) return null;
    // DE, BC의 실제 길이가 맞도록 다시 그려요: BC = BCv, AB = a + b, AC = c + e
    var ac = ri(Math.abs(BCv - a - b) + 2, BCv + a + b - 2); // AE, EC는 그림에 쓰지 않으니 AC는 삼각형이 되는 아무 길이
    if (!validTri(BCv, ac, a + b)) return null; T = bySides(BCv, ac, a + b, 50 / Math.max(BCv, ac, a + b)); if (!triOK(T.A, T.B, T.C, 28)) return null;
    D = G.lerp(T.A, T.B, t); E = G.lerp(T.A, T.C, t); f = G.fig(); f.poly(tri3(T)).seg(D, E).par(D, E, 1).par(T.B, T.C, 1); triNames(f, T); names(f, [[D, "D", 180], [E, "E", 0]]);
    if (mode === "BC") { f.side(T.A, D, a + " cm", { k: "AD" }).side(D, T.B, b + " cm", { k: "DB" }).side(D, E, de + " cm", { k: "DE", away: T.B });
      return { pre: pre, what: "BC의 길이", fig: f.render({ w: 56 }), ans: BCv, u: " cm", errs: [Q(de * b, a), de + b, Q(de * a, a + b), BCv + a],
        s: "AD : AB = DE : BC이므로 " + a + " : " + (a + b) + " = " + de + " : BC → BC = " + BCv + " (cm)",
        steps: [["AD : AB = DE : BC임을 쓰기", "DE ∥ BC이므로 △ADE ∽ △ABC (AA 닮음) → AD : AB = DE : BC"], ["BC 구하기", a + " : " + (a + b) + " = " + de + " : BC → BC = " + BCv + " (cm)"]] }; }
    f.side(D, T.B, b + " cm", { k: "DB" }).side(D, E, de + " cm", { k: "DE", away: T.B }).side(T.B, T.C, BCv + " cm", { k: "BC" });
    return { pre: pre, what: "AD의 길이", fig: f.render({ w: 56 }), ans: a, u: " cm", errs: [b, Q(b * de, BCv), Q(b * BCv, de), a + 1],
      s: "AD = x라 하면 x : (x + " + b + ") = " + de + " : " + BCv + " → " + BCv + "x = " + de + "x + " + de * b + " → x = " + a + " (cm)",
      steps: [["AD = x로 놓고 비례식 세우기", "x : (x + " + b + ") = " + de + " : " + BCv], ["x 구하기", BCv + "x = " + de + "(x + " + b + ") → x = " + a]] };
  }); }
  // 삼각형의 두 변의 중점을 연결한 선분
  function d_mid() { return retry(function () {
    var mode = pick(["MN", "BC", "per", "ang"]), a = ri(5, 14), b = ri(5, 14), c = ri(5, 14); if (!validTri(a, b, c)) return null;
    if (mode !== "per") a = 2 * ri(4, 10);
    if (!validTri(a, b, c)) return null;
    var T = bySides(a, b, c, 50 / Math.max(a, b, c)); if (!triOK(T.A, T.B, T.C, 30)) return null;
    var Mm = G.lerp(T.A, T.B, 0.5), Nn = G.lerp(T.A, T.C, 0.5), f = G.fig(); f.poly(tri3(T)); triNames(f, T);
    if (mode === "per") { if ((a + b + c) % 2) return null; var Lp = G.lerp(T.B, T.C, 0.5);
      f.poly([Mm, Lp, Nn]).tick(T.A, Mm, 1).tick(Mm, T.B, 1).tick(T.A, Nn, 2).tick(Nn, T.C, 2).tick(T.B, Lp, 3).tick(Lp, T.C, 3); names(f, [[Mm, "D", 180], [Lp, "E", 270], [Nn, "F", 0]]);
      f.side(T.A, T.B, c + " cm", { k: "AB" }).side(T.B, T.C, a + " cm", { k: "BC" }).side(T.C, T.A, b + " cm", { k: "CA" });
      return { pre: "그림과 같이 △ABC의 세 변 AB, BC, CA의 중점을 각각 D, E, F라 할 때, ", what: "△DEF의 둘레의 길이", fig: f.render({ w: 56 }), ans: (a + b + c) / 2, u: " cm", errs: [a + b + c, Q(a + b + c, 3), Q(a + b + c, 4), (a + b + c) / 2 + 2],
        s: "DE = " + FE(1, 2) + "AC, EF = " + FE(1, 2) + "AB, FD = " + FE(1, 2) + "BC이므로 △DEF의 둘레는 " + FE(1, 2) + " × (" + c + " + " + a + " + " + b + ") = " + (a + b + c) / 2 + " (cm)" }; }
    f.seg(Mm, Nn).tick(T.A, Mm, 1).tick(Mm, T.B, 1).tick(T.A, Nn, 2).tick(Nn, T.C, 2); names(f, [[Mm, "M", 180], [Nn, "N", 0]]);
    var pre = "그림과 같이 △ABC에서 두 변 AB, AC의 중점을 각각 M, N이라 할 때, ";
    if (mode === "MN") { f.side(T.B, T.C, a + " cm", { k: "BC" }); return { pre: pre, what: "MN의 길이", fig: f.render({ w: 56 }), ans: a / 2, u: " cm", errs: [a, 2 * a, Q(a, 3), a / 2 + 1], s: "삼각형의 두 변의 중점을 연결한 선분은 나머지 변과 평행하고 그 길이는 절반이므로 MN = " + FE(1, 2) + " × " + a + " = " + a / 2 + " (cm)" }; }
    if (mode === "BC") { f.side(Mm, Nn, a / 2 + " cm", { k: "MN", away: T.B }); return { pre: pre, what: "BC의 길이", fig: f.render({ w: 56 }), ans: a, u: " cm", errs: [a / 2, 3 * a / 2 === Math.round(3 * a / 2) ? 3 * a / 2 : a + 3, a + 2, 2 * a], s: "MN = " + FE(1, 2) + "BC이므로 BC = 2 × " + a / 2 + " = " + a + " (cm)" }; }
    // 각: ∠AMN = ∠B (동위각)
    var Bdeg = Math.round(G.angDeg(T.A, T.B, T.C)); // 각 글자는 정수로 쓰므로 정수 각으로 다시 그려요
    var bb = ri(9, 15) * 5, cc = ri(9, 15) * 5; if (bb + cc > 140) return null; var A2 = G.mul(apex(bb, cc, 1), 50), T2 = { A: A2, B: [0, 0], C: [50, 0] };
    f = G.fig(); f.poly(tri3(T2)); triNames(f, T2); Mm = G.lerp(T2.A, T2.B, 0.5); Nn = G.lerp(T2.A, T2.C, 0.5);
    f.seg(Mm, Nn).tick(T2.A, Mm, 1).tick(Mm, T2.B, 1).tick(T2.A, Nn, 2).tick(Nn, T2.C, 2); names(f, [[Mm, "M", 180], [Nn, "N", 0]]);
    f.ang(T2.C, T2.B, T2.A, bb + "°").ang(T2.B, T2.C, T2.A, cc + "°").ang(T2.A, Nn, Mm, "x");
    return { pre: pre, what: "∠x의 크기", fig: f.render({ w: 56 }), ans: cc, u: "°", errs: [bb, 180 - bb - cc, 180 - cc, 90 - cc / 2 === Math.round(90 - cc / 2) ? 90 - cc / 2 : cc + 10],
      s: "MN ∥ BC이므로 ∠x = ∠C = " + cc + "° (동위각)" };
  }); }
  // 사다리꼴의 두 변의 중점을 연결한 선분
  function d_trapmid() { return retry(function () {
    var p = ri(3, 10), q = ri(p + 2, p + 12); if ((p + q) % 2 || q % 2 || p % 2) return null;
    var K = 50 / q, h = ri(18, 26), sh = ri(-3, 3) + (q - p) * K / 2, B = [0, 0], C = [q * K, 0], A = [sh, h], D = [sh + p * K, h];
    var Mm = G.lerp(A, B, 0.5), Nn = G.lerp(D, C, 0.5), f = G.fig(), mode = pick(["MN", "MP", "PQ"]);
    f.poly([A, B, C, D]).seg(Mm, Nn).par(A, D, 1).par(B, C, 1).tick(A, Mm, 1).tick(Mm, B, 1).tick(D, Nn, 2).tick(Nn, C, 2);
    names(f, [[A, "A", 120], [B, "B", 225], [C, "C", 315], [D, "D", 60], [Mm, "M", 180], [Nn, "N", 0]]);
    f.side(A, D, p + " cm", { k: "AD" }).side(B, C, q + " cm", { k: "BC" });
    var pre = "그림과 같이 AD ∥ BC인 사다리꼴 ABCD에서 두 변 AB, DC의 중점을 각각 M, N이라 할 때, ";
    if (mode === "MN") return { pre: pre, what: "MN의 길이", fig: f.render({ w: 60 }), ans: (p + q) / 2, u: " cm", errs: [p + q, (q - p) / 2, Q(p + q, 3), q], s: "MN = " + FE(1, 2) + "(AD + BC) = " + FE(1, 2) + " × (" + p + " + " + q + ") = " + (p + q) / 2 + " (cm)",
      steps: [["대각선 AC를 그어 두 삼각형으로 나누기", "AC와 MN의 교점을 P라 하면 MP = " + FE(1, 2) + "BC = " + q / 2 + ", PN = " + FE(1, 2) + "AD = " + p / 2], ["MN 구하기", "MN = MP + PN = " + q / 2 + " + " + p / 2 + " = " + (p + q) / 2 + " (cm)"]] };
    var P = G.inter(A, C, Mm, Nn); f.seg(A, C); names(f, [[P, "P", 90]]);
    if (mode === "MP") return { pre: pre + "AC와 MN의 교점을 P라 하자. ", what: "MP의 길이", fig: f.render({ w: 60 }), ans: q / 2, u: " cm", errs: [p / 2, (p + q) / 2, q, (q - p) / 2 || q / 2 + 1], s: "△ABC에서 M은 AB의 중점이고 MP ∥ BC이므로 MP = " + FE(1, 2) + "BC = " + q / 2 + " (cm)" };
    var Qp = G.inter(B, D, Mm, Nn); f.seg(B, D); names(f, [[Qp, "Q", 90]]);
    return { pre: pre + "MN이 두 대각선 AC, BD와 만나는 점을 각각 P, Q라 하자. ", what: "PQ의 길이", fig: f.render({ w: 60 }), ans: (q - p) / 2, u: " cm", errs: [q - p, (p + q) / 2, p / 2, q / 2],
      s: "MQ = " + FE(1, 2) + "AD = " + p / 2 + " (△ABD), MP = " + FE(1, 2) + "BC = " + q / 2 + " (△ABC)이므로 PQ = MP − MQ = " + q / 2 + " − " + p / 2 + " = " + (q - p) / 2 + " (cm)",
      steps: [["MP, MQ의 길이 구하기", "△ABC에서 MP = " + FE(1, 2) + "BC = " + q / 2 + ", △ABD에서 MQ = " + FE(1, 2) + "AD = " + p / 2], ["PQ 구하기", "PQ = MP − MQ = " + (q - p) / 2 + " (cm)"]] };
  }); }
  // AA 닮음 (엇갈린 대응)
  var SQP = [[4, 9, 6], [2, 8, 4], [3, 12, 6], [4, 16, 8], [5, 20, 10], [9, 16, 12], [8, 18, 12], [1, 9, 3], [3, 27, 9], [6, 24, 12], [9, 25, 15], [4, 25, 10]];
  function d_aa() { return retry(function () {
    var mode = pick(["ADE", "ACD", "ACD"]), f = G.fig();
    if (mode === "ACD") { // ∠ACD = ∠B → AC² = AD × AB
      var t = pick(SQP), ad = t[0], ab = t[1], ac = t[2], th = ri(50, 80), K = 56 / ab, A = [0, 0], B = [ab * K, 0], D = [ad * K, 0], C = G.mul(G.dir(th), ac * K);
      if (!triOK(A, B, C, 22) || ad < 2) return null;
      f.poly([A, B, C]).seg(C, D); names(f, [[A, "A", 225], [B, "B", 315], [C, "C", 90], [D, "D", 270]]);
      f.ang(A, C, D, "", { r: 7 }).ang(C, B, A, "", { r: 7 });
      var ask = pick(["AC", "DB"]);
      if (ask === "AC") { f.side(A, D, ad + " cm", { k: "AD" }).side(D, B, (ab - ad) + " cm", { k: "DB" });
        return { pre: "그림의 △ABC에서 ∠ACD = ∠B일 때, ", what: "AC의 길이", fig: f.render({ w: 60 }), ans: ac, u: " cm", errs: [ab - ad, Q(ab, 2), ac + 1, ac - 1],
          s: "△ACD와 △ABC에서 ∠A는 공통, ∠ACD = ∠ABC이므로 △ACD ∽ △ABC (AA 닮음)<br>AC : AB = AD : AC → AC² = " + ad + " × " + ab + " = " + ac * ac + " → AC = " + ac + " (cm)",
          steps: [["닮은 두 삼각형 찾기", "∠A는 공통, ∠ACD = ∠B → △ACD ∽ △ABC (AA 닮음)"], ["비례식을 세워 AC 구하기", "AC : AB = AD : AC → AC × AC = " + ad + " × " + ab + " = " + ac * ac + " → AC = " + ac + " (cm)"]] }; }
      f.side(A, D, ad + " cm", { k: "AD" }).side(A, C, ac + " cm", { k: "AC" });
      return { pre: "그림의 △ABC에서 ∠ACD = ∠B일 때, ", what: "DB의 길이", fig: f.render({ w: 60 }), ans: ab - ad, u: " cm", errs: [ab, ac - ad, ac, ab - ad + 2],
        s: "△ACD ∽ △ABC (AA 닮음)이므로 AD : AC = AC : AB → " + ad + " : " + ac + " = " + ac + " : AB → AB = " + ab + " (cm), DB = " + ab + " − " + ad + " = " + (ab - ad) + " (cm)",
        steps: [["닮은 두 삼각형 찾기", "∠A는 공통, ∠ACD = ∠B → △ACD ∽ △ABC (AA 닮음)"], ["AB를 구해 DB 구하기", ad + " : " + ac + " = " + ac + " : AB → AB = " + ab + ", DB = " + (ab - ad) + " (cm)"]] };
    }
    // ∠ADE = ∠C → △ADE ∽ △ACB: AD × AB = AE × AC
    var ad2 = ri(3, 9), ab2 = ri(ad2 + 3, 18), ae = ri(2, 12), ac2 = ad2 * ab2 / ae; if (ac2 !== Math.round(ac2) || ac2 <= ae + 2 || ac2 > 20 || ae === ad2) return null;
    var bc = ri(Math.abs(ab2 - ac2) + 3, ab2 + ac2 - 3); if (!validTri(bc, ac2, ab2)) return null;
    var T = bySides(bc, ac2, ab2, 54 / Math.max(bc, ac2, ab2)); if (!triOK(T.A, T.B, T.C, 32)) return null;
    var D2 = G.lerp(T.A, T.B, ad2 / ab2), E2 = G.lerp(T.A, T.C, ae / ac2); f.poly(tri3(T)).seg(D2, E2); triNames(f, T); names(f, [[D2, "D", 180], [E2, "E", 0]]);
    f.ang(T.A, D2, E2, "", { r: 6 }).ang(T.A, T.C, T.B, "", { r: 6 });
    f.side(T.A, D2, ad2 + " cm", { k: "AD" }).side(D2, T.B, (ab2 - ad2) + " cm", { k: "DB" }).side(T.A, E2, ae + " cm", { k: "AE" });
    return { pre: "그림의 △ABC에서 ∠ADE = ∠C일 때, ", what: "EC의 길이", fig: f.render({ w: 58 }), ans: ac2 - ae, u: " cm", errs: [Q(ae * (ab2 - ad2), ad2), ab2 - ad2, ac2, Math.abs(ab2 - ae - ad2) || ac2 - ae + 1],
      s: "△ADE와 △ACB에서 ∠A는 공통, ∠ADE = ∠ACB이므로 △ADE ∽ △ACB (AA 닮음)<br>AD : AC = AE : AB → " + ad2 + " : AC = " + ae + " : " + ab2 + " → AC = " + ac2 + ", EC = " + ac2 + " − " + ae + " = " + (ac2 - ae) + " (cm)",
      steps: [["닮은 두 삼각형과 대응변 찾기", "∠A 공통, ∠ADE = ∠ACB → △ADE ∽ △ACB (AA 닮음), AD에 대응하는 변은 AC"], ["AC를 구해 EC 구하기", ad2 + " : AC = " + ae + " : " + ab2 + " → AC = " + ac2 + ", EC = " + (ac2 - ae) + " (cm)"]] };
  }); }
  // 직각삼각형의 닮음 (AH ⊥ BC)
  function d_right() { return retry(function () {
    var mode = pick(["AH", "AB", "CH"]), bh, n, B = [0, 0], f = G.fig(), K;
    if (mode === "AH") { var t = pick(SQP.filter(function (z) { return z[0] >= 2; })); bh = t[0]; n = t[0] + t[1]; }
    else if (mode === "AB") { var t2 = pick(SQP.filter(function (z) { return z[0] >= 2 && z[1] - z[0] >= 2; })); bh = t2[0]; n = t2[1]; }
    else { var t3 = pick(SQP.filter(function (z) { return z[0] >= 2; })); bh = t3[0]; n = t3[0] + t3[1]; }
    K = 58 / n; var Hh = [bh * K, 0], C = [n * K, 0], ah = Math.sqrt(bh * (n - bh)), A = [bh * K, ah * K];
    if (ah * K < 12 || ah * K > 40) return null;
    f.poly([A, B, C]).seg(A, Hh).ang(B, A, C, "", { right: 1 }).ang(A, Hh, C, "", { right: 1 }); names(f, [[A, "A", 90], [B, "B", 225], [C, "C", 315], [Hh, "H", 270]]);
    var pre = "그림과 같이 ∠A = 90°인 직각삼각형 ABC의 꼭짓점 A에서 BC에 내린 수선의 발을 H라 할 때, ";
    if (mode === "AH") { f.side(B, Hh, bh + " cm", { k: "BH" }).side(Hh, C, (n - bh) + " cm", { k: "HC" });
      return { pre: pre, what: "AH의 길이", fig: f.render({ w: 62 }), ans: ah, u: " cm", errs: [Q(n, 2), Q(bh * (n - bh), n), n - 2 * bh > 0 ? n - 2 * bh : ah + 2, ah + 1],
        s: "△HBA ∽ △HAC (AA 닮음)이므로 BH : AH = AH : CH → AH² = " + bh + " × " + (n - bh) + " = " + ah * ah + " → AH = " + ah + " (cm)",
        steps: [["닮은 두 삼각형 찾기", "∠BHA = ∠AHC = 90°, ∠HBA = 90° − ∠C = ∠HAC → △HBA ∽ △HAC (AA 닮음)"], ["AH 구하기", "BH : AH = AH : CH → AH² = " + bh * (n - bh) + " → AH = " + ah + " (cm)"]] }; }
    if (mode === "AB") { var ab = Math.sqrt(bh * n); f.side(B, Hh, bh + " cm", { k: "BH" }).side(Hh, C, (n - bh) + " cm", { k: "HC" });
      return { pre: pre, what: "AB의 길이", fig: f.render({ w: 62 }), ans: ab, u: " cm", errs: [ah === Math.round(ah) ? ah : ab + 2, Q(n, 2), ab + 1, n - ab > 0 ? n - ab : ab + 3],
        s: "△ABC ∽ △HBA (AA 닮음)이므로 AB : HB = BC : BA → AB² = BH × BC = " + bh + " × " + n + " = " + ab * ab + " → AB = " + ab + " (cm)",
        steps: [["닮은 두 삼각형 찾기", "∠B는 공통, ∠BAC = ∠BHA = 90° → △ABC ∽ △HBA (AA 닮음)"], ["AB 구하기", "AB² = BH × BC = " + bh + " × " + n + " = " + ab * ab + " → AB = " + ab + " (cm)"]] }; }
    if (ah !== Math.round(ah)) return null;
    f.side(B, Hh, bh + " cm", { k: "BH" }).side(A, Hh, ah + " cm", { k: "AH", away: B });
    return { pre: pre, what: "CH의 길이", fig: f.render({ w: 62 }), ans: n - bh, u: " cm", errs: [bh + ah, Q(bh * bh, ah), n - bh + 1, ah * 2],
      s: "AH² = BH × CH이므로 " + ah + "² = " + bh + " × CH → CH = " + (n - bh) + " (cm)" };
  }); }
  // 각의 이등분선과 선분의 비
  function d_bis() { return retry(function () {
    var u = ri(1, 5), v = ri(2, 6); if (u === v || gcd(u, v) !== 1) return null; var t = ri(2, 4), s = ri(1, t), ab = u * t, ac = v * t, bc = (u + v) * s;
    if (!validTri(bc, ac, ab) || Math.min(ab, ac) < 3) return null;
    var T = bySides(bc, ac, ab, 54 / Math.max(bc, ac, ab)); if (!triOK(T.A, T.B, T.C, 25)) return null;
    var D = G.lerp(T.B, T.C, u / (u + v)), f = G.fig(), mode = pick(["DC", "BD"]); f.poly(tri3(T)).seg(T.A, D); triNames(f, T); names(f, [[D, "D", 270]]);
    f.ang(T.B, T.A, D, "", { r: 7 }).ang(D, T.A, T.C, "", { r: 8 });
    f.side(T.A, T.B, ab + " cm", { k: "AB" }).side(T.A, T.C, ac + " cm", { k: "AC" });
    var pre = "그림의 △ABC에서 AD는 ∠A의 이등분선이다. ";
    if (mode === "DC") { f.side(T.B, D, u * s + " cm", { k: "BD" });
      return { pre: pre, what: "DC의 길이", fig: f.render({ w: 60 }), ans: v * s, u: " cm", errs: [Q(u * s * ab, ac), u * s + ac - ab, Q(u * s * (ab + ac), ab), v * s + 1],
        s: "AB : AC = BD : DC이므로 " + ab + " : " + ac + " = " + u * s + " : DC → DC = " + v * s + " (cm)" }; }
    f.side(T.B, T.C, bc + " cm", { k: "BC" });
    return { pre: pre, what: "BD의 길이", fig: f.render({ w: 60 }), ans: u * s, u: " cm", errs: [v * s, Q(bc, 2), Q(bc * ac, ab + ac), u * s + 1],
      s: "BD : DC = AB : AC = " + ab + " : " + ac + " = " + u + " : " + v + "이므로 BD = " + bc + " × " + FE(u, u + v) + " = " + u * s + " (cm)",
      steps: [["각의 이등분선의 성질 쓰기", "BD : DC = AB : AC = " + u + " : " + v], ["BD 구하기", "BD = " + bc + " × " + FE(u, u + v) + " = " + u * s + " (cm)"]] };
  }); }
  // 평행선 사이의 선분의 길이의 비
  function d_par3() { return retry(function () {
    var a = ri(2, 9), b = ri(2, 9), c = ri(2, 12), xv = b * c / a; if (xv !== Math.round(xv) || a === b || a === c || xv > 20 || Math.min(a, b) / (a + b) < 0.3) return null;
    var s1 = 0.8 + ri(0, 17) / 100, K = 52 / ((a + b) * s1), g1 = a * K * s1, s2 = g1 / (c * K); if (s2 > 0.97 || s2 < 0.7) return null;
    var c1 = Math.sqrt(1 - s1 * s1), c2 = Math.sqrt(1 - s2 * s2), P1 = [0, 0], P2 = [a * K * c1, -a * K * s1], P3 = [(a + b) * K * c1, -(a + b) * K * s1];
    var x0 = 30, Q1 = [x0, 0], Q2 = [x0 + c * K * c2, -c * K * s2], Q3 = [x0 + (c + xv) * K * c2, -(c + xv) * K * s2];
    if (Q3[0] - P3[0] < 14 || Q2[0] - P2[0] < 14) return null;
    var lo = -3, hi = Math.max(Q3[0], P3[0]) + 6, f = G.fig(), u1 = G.unit(G.sub(P3, P1)), u2 = G.unit(G.sub(Q3, Q1));
    [P1, P2, P3].forEach(function (p, i) { f.seg([lo, p[1]], [hi, p[1]]).text([hi + 3.5, p[1]], ["l", "m", "n"][i]); });
    f.seg(G.add(P1, G.mul(u1, -6)), G.add(P3, G.mul(u1, 6))).seg(G.add(Q1, G.mul(u2, -6)), G.add(Q3, G.mul(u2, 6)));
    names(f, [[P1, "A", 30], [P2, "B", 30], [P3, "C", 30], [Q1, "D", 30], [Q2, "E", 30], [Q3, "F", 30]]);
    f.side(P1, P2, a + " cm", { k: "AB", away: Q1 }).side(P2, P3, b + " cm", { k: "BC", away: Q1 }).side(Q1, Q2, c + " cm", { k: "DE", away: P1, t: 0.6 });
    return { pre: "그림에서 l ∥ m ∥ n일 때, ", what: "EF의 길이", fig: f.render({ w: 56 }), ans: xv, u: " cm", errs: [Q(a * c, b), b + c - a > 0 ? b + c - a : xv + 2, Q(a * b, c), xv + 1],
      s: "평행선 사이의 선분의 길이의 비는 같으므로 AB : BC = DE : EF → " + a + " : " + b + " = " + c + " : EF → EF = " + xv + " (cm)" };
  }); }
  // 사다리꼴에서 평행선 (AD ∥ EF ∥ BC)
  function d_trapline() { return retry(function () {
    var m = ri(1, 4), n = ri(1, 4), p = ri(3, 10), q = ri(p + 2, p + 14); if (m === n || gcd(m, n) !== 1) return null; var ef = (n * p + m * q) / (m + n); if (ef !== Math.round(ef)) return null;
    var K = 50 / q, h = 30, sh = ri(0, Math.round((q - p) * K)), B = [0, 0], C = [q * K, 0], A = [sh, h], D = [sh + p * K, h];
    var t = m / (m + n), E = G.lerp(A, B, t), Fp = G.lerp(D, C, t), f = G.fig(); f.poly([A, B, C, D]).seg(E, Fp).par(A, D, 1).par(E, Fp, 1).par(B, C, 1);
    names(f, [[A, "A", 120], [B, "B", 225], [C, "C", 315], [D, "D", 60], [E, "E", 180], [Fp, "F", 0]]);
    f.side(A, D, p + " cm", { k: "AD" }).side(B, C, q + " cm", { k: "BC" });
    return { pre: "그림과 같이 AD ∥ EF ∥ BC인 사다리꼴 ABCD에서 AE : EB = " + m + " : " + n + "일 때, ", what: "EF의 길이", fig: f.render({ w: 60 }), ans: ef, u: " cm", errs: [Q(p + q, 2), Q(m * p + n * q, m + n), p + Math.round((q - p) * n / (m + n)) === ef ? ef + 1 : p + Math.round((q - p) * n / (m + n)), q - 1],
      s: "점 A를 지나고 DC에 평행한 직선이 EF, BC와 만나는 점을 G, H라 하면 GF = HC = AD = " + p + ", BH = " + (q - p) + "이고 EG : BH = AE : AB = " + m + " : " + (m + n) + " → EG = " + F(Q((q - p) * m, m + n)) + "<br>EF = " + F(Q((q - p) * m, m + n)) + " + " + p + " = " + ef + " (cm)",
      steps: [["보조선을 그어 평행사변형과 삼각형으로 나누기", "A를 지나고 DC에 평행한 직선을 그어 GF = HC = " + p + ", BH = " + (q - p)], ["삼각형에서 평행선의 비로 EG 구하기", "EG : BH = " + m + " : " + (m + n) + " → EG = " + F(Q((q - p) * m, m + n))], ["EF 구하기", "EF = EG + GF = " + ef + " (cm)"]] };
  }); }
  // 삼각형의 무게중심
  function d_cent() { return retry(function () {
    var mode = pick(["AG", "AD", "rt"]), f = G.fig(), k = ri(2, 8);
    if (mode === "rt") { var ang = ri(30, 60), Cp = [0, 0], h = 6 * k, A = [0, h * Math.sin(ang * D2R)], B = [h * Math.cos(ang * D2R), 0]; var K = 54 / h; A = G.mul(A, K); B = G.mul(B, K);
      var Mm = G.lerp(A, B, 0.5), Gg = G.lerp(Cp, Mm, 2 / 3); f.poly([A, B, Cp]).seg(Cp, Mm).dot(Gg).ang(B, Cp, A, "", { right: 1 }).tick(A, Mm, 1).tick(Mm, B, 1);
      names(f, [[A, "A", 90], [B, "B", 0], [Cp, "C", 225], [Mm, "M", 45], [Gg, "G", 135]]); f.side(A, B, h + " cm", { k: "AB", t: 0.25 });
      return { pre: "그림과 같이 ∠C = 90°인 직각삼각형 ABC에서 점 G는 무게중심이고 점 M은 AB의 중점이다. AB = " + h + " cm일 때, ", what: "CG의 길이", fig: f.render({ w: 52 }), ans: 2 * k, u: " cm", errs: [3 * k, k, 4 * k, 6 * k],
        s: "직각삼각형의 외심은 빗변의 중점이므로 CM = AM = BM = " + FE(1, 2) + " × " + h + " = " + 3 * k + " (cm)<br>CG = " + FE(2, 3) + "CM = " + 2 * k + " (cm)",
        steps: [["CM의 길이 구하기", "점 M은 직각삼각형의 외심 → CM = " + FE(1, 2) + "AB = " + 3 * k + " (cm)"], ["무게중심의 성질로 CG 구하기", "CG : GM = 2 : 1 → CG = " + FE(2, 3) + " × " + 3 * k + " = " + 2 * k + " (cm)"]] }; }
    var a = ri(8, 14), b = ri(6, 12), c = ri(6, 12); if (!validTri(a, b, c)) return null; var T = bySides(a, b, c, 52 / Math.max(a, b, c)); if (!triOK(T.A, T.B, T.C, 32)) return null;
    var D = G.lerp(T.B, T.C, 0.5), Gg2 = G.lerp(T.A, D, 2 / 3); // 그림 속 AD의 실제 길이를 3k로 맞추려고 배율을 바꿔요
    var sc = 3 * k / G.dist(T.A, D); T = scaleT(T, sc * 4); D = G.lerp(T.B, T.C, 0.5); Gg2 = G.lerp(T.A, D, 2 / 3);
    f.poly(tri3(T)).seg(T.A, D).dot(Gg2).tick(T.B, D, 1).tick(D, T.C, 1); triNames(f, T); names(f, [[D, "D", 270], [Gg2, "G", 0]]);
    if (mode === "AG") { f.side(T.A, D, 3 * k + " cm", { k: "AD", away: T.C }); return { pre: "그림에서 점 G는 △ABC의 무게중심이고 AD는 중선이다. AD = " + 3 * k + " cm일 때, ", what: "AG의 길이", fig: f.render({ w: 52 }), ans: 2 * k, u: " cm", errs: [k, Q(3 * k, 2), 3 * k, 4 * k],
      s: "무게중심은 중선을 꼭짓점으로부터 2 : 1로 나누므로 AG = " + FE(2, 3) + " × " + 3 * k + " = " + 2 * k + " (cm)" }; }
    return { pre: "그림에서 점 G는 △ABC의 무게중심이고 AD는 중선이다. GD = " + k + " cm일 때, ", what: "AD의 길이", fig: f.render({ w: 52 }), ans: 3 * k, u: " cm", errs: [2 * k, 4 * k, Q(3 * k, 2), k + 2],
      s: "AG : GD = 2 : 1이므로 AG = 2 × " + k + " = " + 2 * k + ", AD = " + 2 * k + " + " + k + " = " + 3 * k + " (cm)" };
  }); }
  // 무게중심과 넓이
  function d_cent2() { return retry(function () {
    var S0 = ri(2, 15) * 6, mode = pick(["GBD", "GAB", "GDCE", "ABG"]), a = ri(8, 14), b = ri(6, 12), c = ri(6, 12); if (!validTri(a, b, c)) return null;
    var T = bySides(a, b, c, 52 / Math.max(a, b, c)); if (!triOK(T.A, T.B, T.C, 32)) return null;
    var D = G.lerp(T.B, T.C, 0.5), E = G.lerp(T.C, T.A, 0.5), Gg = G.lerp(T.A, D, 2 / 3), f = G.fig();
    f.poly(tri3(T)).seg(T.A, D).seg(T.B, E).dot(Gg).tick(T.B, D, 1).tick(D, T.C, 1).tick(T.C, E, 2).tick(E, T.A, 2); triNames(f, T); names(f, [[D, "D", 270], [E, "E", 30], [Gg, "G", { from: T.B, off: 5 }]]);
    var pre = "그림에서 점 G는 △ABC의 무게중심이고 △ABC의 넓이는 " + S0 + " cm²이다. ";
    var M = { GBD: ["△GBD의 넓이", S0 / 6, "△GBD = " + FE(1, 6) + "△ABC"], GAB: ["△GAB의 넓이", S0 / 3, "△GAB = " + FE(1, 3) + "△ABC"], GDCE: ["사각형 GDCE의 넓이", S0 / 3, "□GDCE = △GDC + △GCE = " + FE(1, 6) + "△ABC + " + FE(1, 6) + "△ABC = " + FE(1, 3) + "△ABC"], ABG: ["△ABD의 넓이", S0 / 2, "중선 AD는 넓이를 이등분하므로 △ABD = " + FE(1, 2) + "△ABC"] }[mode];
    return { pre: pre, what: M[0], fig: f.render({ w: 56 }), ans: M[1], u: " cm²", errs: [S0 / 6, S0 / 3, S0 / 2, S0 / 4, Q(S0 * 2, 3)].filter(function (v) { return Math.abs((Array.isArray(v) ? v[0] / v[1] : v) - M[1]) > 1e-9; }),
      s: "무게중심과 세 꼭짓점을 이으면 넓이가 같은 6개의 삼각형으로 나뉘어요. " + M[2] + " = " + M[1] + " (cm²)" };
  }); }
  // 그림자와 닮음 (활용)
  function d_shadow() { return retry(function () {
    var h = pick([1, 1.2, 1.5, 1.6, 2]), s = pick([0.8, 1, 1.2, 1.5, 2, 2.5, 3]), S2 = ri(3, 20), H2 = h * S2 / s; if (Math.abs(H2 - Math.round(H2)) > 1e-9 || H2 > 30 || H2 < 3 || h === s) return null;
    H2 = Math.round(H2);
    var f = G.fig(), K = 2.2, B1 = [0, 0], T1 = [0, h * 6], E1 = [s * 6, 0], B2 = [22, 0], T2 = [22, H2 * K], E2 = [22 + S2 * K, 0];
    // 막대와 나무는 같은 각도로 햇빛을 받아요 (그림은 모양만)
    return { pre: "같은 시각에 길이가 " + num(h) + " m인 막대의 그림자의 길이가 " + num(s) + " m이고, 어떤 나무의 그림자의 길이가 " + S2 + " m이었다. 이때 ", what: "나무의 높이", ans: H2, u: " m", errs: [Q(Math.round(s * S2 * 10), Math.round(h * 10)), Q(Math.round((S2 + h - s) * 10), 10), H2 + 1, H2 * 2],
      s: "막대와 그림자, 나무와 그림자가 만드는 두 직각삼각형은 닮음이에요. " + num(h) + " : " + num(s) + " = (나무의 높이) : " + S2 + " → 나무의 높이 = " + num(H2) + " m" };
  }); }
  Object.assign(S, { d_ratio: d_ratio, d_area: d_area, d_par: d_par, d_mid: d_mid, d_trapmid: d_trapmid, d_aa: d_aa, d_right: d_right, d_bis: d_bis, d_par3: d_par3, d_trapline: d_trapline, d_cent: d_cent, d_cent2: d_cent2, d_shadow: d_shadow });

  /* ================= 피타고라스 정리 ================= */
  var TRIP = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20], [7, 24, 25], [15, 20, 25], [10, 24, 26], [20, 21, 29], [9, 40, 41], [12, 35, 37], [15, 36, 39], [18, 24, 30]];
  function rtFig(a, b, K, rot) { // 직각 C, CB = a (가로), CA = b (세로)
    var C = [0, 0], B = [a * K, 0], A = [0, b * K]; if (rot) { B = [-a * K, 0]; }
    return { A: A, B: B, C: C };
  }
  function y_basic() { return retry(function () {
    var t = pick(TRIP), a = t[0], b = t[1], c = t[2], sw = pick([0, 1]); if (sw) { var z = a; a = b; b = z; }
    var mode = pick(["c", "c", "leg"]), K = 50 / Math.max(a, b), T = rtFig(a, b, K, pick([0, 1])), f = G.fig();
    if (b * K < 14 || a * K < 14) return null;
    f.poly(tri3(T)).ang(T.B, T.C, T.A, "", { right: 1 }); names(f, [[T.A, "A", 90], [T.B, "B", T.B[0] > 0 ? 315 : 225], [T.C, "C", T.B[0] > 0 ? 225 : 315]]);
    f.side(T.C, T.B, a + " cm", { k: "BC" });
    if (mode === "c") { f.side(T.C, T.A, b + " cm", { k: "CA" }).side(T.A, T.B, "x cm", { k: "AB" });
      return { pre: "그림과 같은 직각삼각형 ABC에서 ", what: "x의 값", fig: f.render({ w: 50 }), ans: c, u: "", x: 1, errs: [a + b, c + 1, Math.abs(b - a) || c - 1, c - 1],
        s: "x² = " + a + "² + " + b + "² = " + a * a + " + " + b * b + " = " + c * c + "이고 x > 0이므로 x = " + c }; }
    f.side(T.A, T.B, c + " cm", { k: "AB" }).side(T.C, T.A, "x cm", { k: "CA" });
    return { pre: "그림과 같은 직각삼각형 ABC에서 ", what: "x의 값", fig: f.render({ w: 50 }), ans: b, u: "", x: 1, errs: [c - a, b + 1, b - 1, c + a > 60 ? b + 2 : c + a],
      s: "x² = " + c + "² − " + a + "² = " + c * c + " − " + a * a + " = " + b * b + "이고 x > 0이므로 x = " + b };
  }); }
  // 세 정사각형의 넓이
  function y_sq() { return retry(function () {
    var t = pick(TRIP.slice(0, 9)), a = t[0], b = t[1], c = t[2], K = 3.6 / Math.max(1, c / 13), C = [0, 0], B = [a * K, 0], A = [0, b * K], f = G.fig(), mode = pick(["area", "area", "side"]);
    var sq = function (P, Qp, out) { var d = G.sub(Qp, P), n = [-d[1], d[0]]; var w = G.sub(out, G.lerp(P, Qp, 0.5)); if (n[0] * w[0] + n[1] * w[1] > 0) n = [d[1], -d[0]]; f.poly([P, Qp, G.add(Qp, n), G.add(P, n)]); return G.centroid([P, Qp, G.add(Qp, n), G.add(P, n)]); };
    f.poly([A, B, C]).ang(B, C, A, "", { right: 1 });
    var p1 = sq(C, B, A), p2 = sq(A, C, B), p3 = sq(B, A, C);
    if (mode === "area") { f.text(p1, "P").text(p2, "Q").text(p3, "R");
      return { pre: "그림은 ∠C = 90°인 직각삼각형 ABC의 세 변을 각각 한 변으로 하는 정사각형을 그린 것이다. 정사각형 P, Q의 넓이가 각각 " + a * a + " cm², " + b * b + " cm²일 때, ", what: "정사각형 R의 넓이", fig: f.render({ w: 46 }), ans: c * c, u: " cm²", errs: [b * b - a * a, (a + b) * (a + b), c * c + a, a * b],
        s: "피타고라스 정리에 의해 (R의 넓이) = (P의 넓이) + (Q의 넓이) = " + a * a + " + " + b * b + " = " + c * c + " (cm²)" }; }
    f.text(p1, a * a + " cm²", { k: "P" }).text(p3, c * c + " cm²", { k: "R" }).text(p2, "Q");
    return { pre: "그림은 ∠C = 90°인 직각삼각형 ABC의 세 변을 각각 한 변으로 하는 정사각형을 그린 것이다. 두 정사각형의 넓이가 각각 " + a * a + " cm², " + c * c + " cm²일 때, ", what: "AC의 길이", fig: f.render({ w: 46 }), ans: b, u: " cm", errs: [b * b, c - a, b + 1, Q(c * c - a * a, 2)],
      s: "정사각형 Q의 넓이는 " + c * c + " − " + a * a + " = " + b * b + " (cm²)이므로 AC = " + b + " cm (" + b + "² = " + b * b + ")" };
  }); }
  // 직각삼각형이 되는 것 / 예각·둔각 판별 (글로만)
  function y_judge() { return retry(function () {
    var pool = [];
    TRIP.slice(0, 10).forEach(function (t) { pool.push([t, 1]); });
    var fake = [[4, 5, 6], [5, 6, 8], [6, 7, 9], [2, 3, 4], [7, 8, 10], [5, 11, 13], [8, 12, 15], [6, 9, 11], [4, 6, 7], [9, 10, 14]];
    var ok = pick(TRIP.slice(0, 10)), wr = shuffle(fake.slice()).slice(0, 4);
    var items = shuffle([ok].concat(wr)), lab = function (t) { return t[0] + " cm, " + t[1] + " cm, " + t[2] + " cm"; };
    var CN = ["①", "②", "③", "④", "⑤"], at = items.indexOf(ok);
    return { pre: "세 변의 길이가 다음과 같은 삼각형 중에서 ", what: "직각삼각형인 것", str: 1, ansS: lab(ok), wrongS: wr.map(lab), ansW: CN[at] + " " + lab(ok),
      wq: "세 변의 길이가 다음과 같은 삼각형 중에서 직각삼각형인 것을 고르세요.<br>" + items.map(function (t, i) { return CN[i] + " " + lab(t); }).join("&nbsp;&nbsp; "),
      s: "가장 긴 변의 길이의 제곱이 나머지 두 변의 길이의 제곱의 합과 같아야 해요. " + ok[0] + "² + " + ok[1] + "² = " + (ok[0] * ok[0] + ok[1] * ok[1]) + " = " + ok[2] + "²" };
  }); }
  function y_kind() { return retry(function () {
    var a = ri(3, 12), b = ri(a, 14), c = ri(b, a + b - 1), d = a * a + b * b - c * c; if (c === b && pick([0, 1])) return null;
    var k = d === 0 ? "직각삼각형" : d > 0 ? "예각삼각형" : "둔각삼각형", rel = d === 0 ? "=" : d > 0 ? "<" : ">";
    return { pre: "세 변의 길이가 " + a + " cm, " + b + " cm, " + c + " cm인 삼각형을 각의 크기에 따라 분류할 때, ", what: "삼각형의 종류", wq: "세 변의 길이가 " + a + " cm, " + b + " cm, " + c + " cm인 삼각형은 예각삼각형, 직각삼각형, 둔각삼각형 중 어느 것인지 쓰세요.", str: 1, ansS: k, wrongS: ["예각삼각형", "직각삼각형", "둔각삼각형"].filter(function (z) { return z !== k; }),
      s: c + "² = " + c * c + ", " + a + "² + " + b + "² = " + (a * a + b * b) + "이므로 " + c + "² " + rel + " " + a + "² + " + b + "² → " + k };
  }); }
  // 직사각형의 대각선
  function y_rect() { return retry(function () {
    var t = pick(TRIP), a = t[0], b = t[1], c = t[2], mode = pick(["diag", "side"]), K = 56 / Math.max(a, b * 1.6), w = b * K, h = a * K; if (h < 14) return null;
    var A = [0, h], B = [0, 0], C = [w, 0], D = [w, h], f = G.fig(); f.poly([A, B, C, D]).seg(B, D); names(f, [[A, "A", 135], [B, "B", 225], [C, "C", 315], [D, "D", 45]]);
    f.side(A, B, a + " cm", { k: "AB" });
    if (mode === "diag") { f.side(B, C, b + " cm", { k: "BC" }); return { pre: "그림과 같은 직사각형 ABCD에서 ", what: "대각선 BD의 길이", fig: f.render({ w: 56 }), ans: c, u: " cm", errs: [a + b, c + 1, c - 1, Q(a + b + c, 2)],
      s: "△BCD는 ∠C = 90°인 직각삼각형이므로 BD² = " + b + "² + " + a + "² = " + c * c + " → BD = " + c + " (cm)" }; }
    f.side(B, D, c + " cm", { k: "BD", away: C }); return { pre: "그림과 같은 직사각형 ABCD에서 AB = " + a + " cm, BD = " + c + " cm일 때, ", what: "직사각형 ABCD의 넓이", fig: f.render({ w: 56 }), ans: a * b, u: " cm²", errs: [a * c, Q(a * b, 2), a * (c - a), 2 * (a + b)],
      s: "△ABD에서 AD² = " + c + "² − " + a + "² = " + b * b + " → AD = " + b + " cm이므로 넓이는 " + a + " × " + b + " = " + a * b + " (cm²)",
      steps: [["피타고라스 정리로 AD 구하기", "AD² = " + c + "² − " + a + "² = " + b * b + " → AD = " + b + " (cm)"], ["넓이 구하기", a + " × " + b + " = " + a * b + " (cm²)"]] };
  }); }
  // 한 변을 공유하는 두 직각삼각형
  function y_two() { return retry(function () {
    var t1 = pick(TRIP), t2 = pick(TRIP), h = t1[0]; // 공유하는 높이
    var o1 = t1[0] === h ? t1[1] : t1[0], c1 = t1[2], cand = TRIP.filter(function (z) { return (z[0] === h || z[1] === h) && z !== t1; }); if (!cand.length) return null;
    var tt = pick(cand), o2 = tt[0] === h ? tt[1] : tt[0], c2 = tt[2], mode = pick(["out", "in"]);
    var K = 46 / Math.max(h, o1 + o2), Hh = [0, 0], A = [0, h * K], B = [-o1 * K, 0], C = [o2 * K, 0], f = G.fig();
    if (h * K < 14 || o1 * K < 8 || o2 * K < 8) return null;
    f.poly([A, B, C]).seg(A, Hh).ang(A, Hh, C, "", { right: 1 }); names(f, [[A, "A", 90], [B, "B", 225], [C, "C", 315], [Hh, "D", 270]]);
    f.side(A, B, c1 + " cm", { k: "AB" }).side(B, Hh, o1 + " cm", { k: "BD" }).side(A, C, c2 + " cm", { k: "AC" });
    return { pre: "그림의 △ABC에서 AD ⊥ BC일 때, ", what: "DC의 길이", fig: f.render({ w: 56 }), ans: o2, u: " cm", errs: [c2 - h, o1, c2 - o1 > 0 ? c2 - o1 : o2 + 2, o2 + 1].filter(function (v) { return v !== o2; }),
      s: "△ABD에서 AD² = " + c1 + "² − " + o1 + "² = " + h * h + " → AD = " + h + "<br>△ADC에서 DC² = " + c2 + "² − " + h + "² = " + o2 * o2 + " → DC = " + o2 + " (cm)",
      steps: [["△ABD에서 AD 구하기", "AD² = " + c1 + "² − " + o1 + "² = " + h * h + " → AD = " + h + " (cm)"], ["△ADC에서 DC 구하기", "DC² = " + c2 + "² − " + h + "² = " + o2 * o2 + " → DC = " + o2 + " (cm)"]] };
  }); }
  // 직각사다리꼴
  function y_trap() { return retry(function () {
    var t = pick(TRIP), d = t[0], h = t[1], c = t[2]; if (pick([0, 1])) { d = t[1]; h = t[0]; }
    var top = ri(3, 12), bot = top + d, mode = pick(["CD", "h"]), K = 52 / Math.max(bot, h * 1.4), A = [0, h * K], B = [0, 0], C = [bot * K, 0], D = [top * K, h * K], f = G.fig();
    if (h * K < 14 || top * K < 8) return null;
    f.poly([A, B, C, D]).ang(C, B, A, "", { right: 1 }).ang(B, A, D, "", { right: 1 }); names(f, [[A, "A", 135], [B, "B", 225], [C, "C", 315], [D, "D", 45]]);
    f.side(A, D, top + " cm", { k: "AD" }).side(B, C, bot + " cm", { k: "BC" });
    if (mode === "CD") { f.side(A, B, h + " cm", { k: "AB" }); return { pre: "그림과 같이 AD ∥ BC, ∠B = 90°인 사다리꼴 ABCD에서 ", what: "CD의 길이", fig: f.render({ w: 56 }), ans: c, u: " cm", errs: [d + h, c + 1, c - 1, h + 1 === c ? c + 2 : h + 1],
      s: "점 D에서 BC에 내린 수선의 발을 H라 하면 DH = " + h + ", HC = " + bot + " − " + top + " = " + d + "<br>CD² = " + h + "² + " + d + "² = " + c * c + " → CD = " + c + " (cm)",
      steps: [["수선을 그어 직각삼각형 만들기", "D에서 BC에 수선 DH → DH = AB = " + h + ", HC = " + d], ["CD 구하기", "CD² = " + h + "² + " + d + "² = " + c * c + " → CD = " + c + " (cm)"]] }; }
    f.side(D, C, c + " cm", { k: "DC" }); return { pre: "그림과 같이 AD ∥ BC, ∠B = 90°인 사다리꼴 ABCD에서 ", what: "사다리꼴 ABCD의 넓이", fig: f.render({ w: 56 }), ans: (top + bot) * h / 2, u: " cm²", errs: [(top + bot) * h, (top + bot) * c / 2, bot * h, (top + bot) * h / 2 + h].map(function (v) { return v === Math.round(v) ? v : Q(v * 2, 2); }),
      s: "D에서 BC에 수선 DH를 그으면 HC = " + d + "이므로 DH² = " + c + "² − " + d + "² = " + h * h + " → 높이 " + h + " cm<br>넓이 = " + FE(1, 2) + " × (" + top + " + " + bot + ") × " + h + " = " + F(Q((top + bot) * h, 2)) + " (cm²)",
      steps: [["높이 구하기", "HC = " + d + ", DH² = " + c + "² − " + d + "² = " + h * h + " → DH = " + h + " (cm)"], ["넓이 구하기", FE(1, 2) + " × (" + top + " + " + bot + ") × " + h + " = " + F(Q((top + bot) * h, 2)) + " (cm²)"]] };
  }); }
  // 빗변에 내린 수선의 길이
  function y_alt() { return retry(function () {
    var t = pick(TRIP.slice(0, 10).filter(function (z) { return z[1] / z[0] < 2.5; })), a = t[0], b = t[1], c = t[2]; if (pick([0, 1])) { a = t[1]; b = t[0]; } var K = 54 / c, B = [0, 0], C = [c * K, 0], bh = a * a / c, A = [bh * K, a * b / c * K], Hh = [bh * K, 0], f = G.fig();
    f.poly([A, B, C]).seg(A, Hh).ang(B, A, C, "", { right: 1 }).ang(A, Hh, C, "", { right: 1 }); names(f, [[A, "A", 90], [B, "B", 225], [C, "C", 315], [Hh, "H", 270]]);
    f.side(A, B, a + " cm", { k: "AB" }).side(A, C, b + " cm", { k: "AC" });
    var ah = Q(a * b, c);
    return { pre: "그림과 같이 ∠A = 90°인 직각삼각형 ABC에서 AH ⊥ BC일 때, ", what: "AH의 길이", fig: f.render({ w: 58 }), ans: ah, u: " cm", errs: [Q(a * b, 2), Q(a * c, b), Q(b * c, a + c), Q(a + b, 2)],
      s: "BC² = " + a + "² + " + b + "² = " + c * c + " → BC = " + c + "<br>AB × AC = BC × AH이므로 " + a + " × " + b + " = " + c + " × AH → AH = " + F(ah) + " (cm)",
      steps: [["빗변 BC의 길이 구하기", "BC² = " + a + "² + " + b + "² = " + c * c + " → BC = " + c + " (cm)"], ["넓이를 두 가지로 나타내 AH 구하기", FE(1, 2) + " × " + a + " × " + b + " = " + FE(1, 2) + " × " + c + " × AH → AH = " + F(ah) + " (cm)"]] };
  }); }
  // 직사각형 접기 (꼭짓점 D가 BC 위의 점 E에 오도록 AF를 접는 선으로)
  var FOLD = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20]];
  function y_fold() { return retry(function () {
    // 직사각형 ABCD: AB = h(세로), AD = BC = c. A를 지나는 접는 선 AF(F는 CD 위)로 D를 BC 위 E로: AE = AD = c, BE = sqrt(c² − h²)
    var t = pick(FOLD), be = t[0], h = t[1], c = t[2]; if (pick([0, 1])) { be = t[1]; h = t[0]; }
    var ec = c - be, Fy = (ec * ec + 0) ; // CF = x, FE = FD = h − x, x² + ec² = (h − x)² → x = (h² − ec²) / (2h)
    var cf = Q(h * h - ec * ec, 2 * h); if (cf[0] <= 0) return null;
    var K = 54 / Math.max(c, h * 1.3), A = [0, h * K], B = [0, 0], C = [c * K, 0], D = [c * K, h * K], E = [be * K, 0], Fp = [c * K, cf[0] / cf[1] * K], f = G.fig();
    if (ec * K < 7) return null;
    f.poly([A, B, C, D]).seg(A, E).seg(E, Fp).seg(A, Fp, { dash: 1 }); names(f, [[A, "A", 135], [B, "B", 225], [C, "C", 315], [D, "D", 45], [E, "E", 270], [Fp, "F", 0]]);
    f.side(A, B, h + " cm", { k: "AB" }).side(A, D, c + " cm", { k: "AD" });
    var mode = pick(["BE", "CF"]);
    if (mode === "BE") return { pre: "그림과 같이 직사각형 ABCD를 AF를 접는 선으로 하여 꼭짓점 D가 BC 위의 점 E에 오도록 접었다. ", what: "BE의 길이", fig: f.render({ w: 60 }), ans: be, u: " cm", errs: [ec, c - h, be + 1, h],
      s: "AE = AD = " + c + " cm이므로 △ABE에서 BE² = " + c + "² − " + h + "² = " + be * be + " → BE = " + be + " (cm)" };
    return { pre: "그림과 같이 직사각형 ABCD를 AF를 접는 선으로 하여 꼭짓점 D가 BC 위의 점 E에 오도록 접었다. ", what: "CF의 길이", fig: f.render({ w: 60 }), ans: cf, u: " cm", errs: [Q(h, 2), ec, Q(h * h + ec * ec, 2 * h), Q(h - ec, 1)].filter(function (v) { return v[0] > 0; }),
      s: "AE = AD = " + c + "이므로 BE² = " + c + "² − " + h + "² = " + be * be + " → BE = " + be + ", EC = " + ec + "<br>CF = x라 하면 EF = DF = " + h + " − x이고 △EFC에서 x² + " + ec + "² = (" + h + " − x)² → x = " + F(cf) + " (cm)",
      steps: [["BE, EC 구하기", "AE = AD = " + c + " → BE² = " + c + "² − " + h + "² = " + be * be + ", BE = " + be + ", EC = " + ec], ["CF = x로 놓고 △EFC에 피타고라스 정리 쓰기", "EF = DF = " + h + " − x, x² + " + ec * ec + " = (" + h + " − x)²"], ["x 구하기", F(Q(2 * h, 1)) + "x = " + (h * h - ec * ec) + " → x = " + F(cf)]] };
  }); }
  // 직각삼각형의 세 반원 (히포크라테스의 초승달)
  function y_moon() { return retry(function () {
    var t = pick(TRIP.slice(0, 8).filter(function (z) { return z[1] / z[0] < 2.5; })), a = t[0], b = t[1], c = t[2], K = 44 / c, mode = pick(["moon", "semi"]);
    var B = [0, 0], C = [c * K, 0], bh = a * a / c, A = [bh * K, a * b / c * K], f = G.fig();
    f.poly([A, B, C]).ang(B, A, C, "", { right: 1 }); names(f, [[A, "A", 90], [B, "B", 225], [C, "C", 315]]);
    var semi = function (P, Qp, away, dash) { var m = G.lerp(P, Qp, 0.5), r = G.dist(P, Qp) / 2, h0 = G.heading(m, P), h1 = h0 + 180, mid = G.add(m, G.mul(G.dir(h0 + 90), r)); var st = G.dist(mid, away) < G.dist(m, away) ? h1 : h0; f.arc(m, r, st, st + 90).arc(m, r, st + 90, st + 180); };
    semi(A, B, C); semi(A, C, B); semi(B, C, [c * K / 2, -c * K], 0);
    if (mode === "moon") { f.side(A, B, a + " cm", { k: "AB", inside: 1 }).side(A, C, b + " cm", { k: "AC", inside: 1 });
      return { pre: "그림과 같이 ∠A = 90°인 직각삼각형 ABC의 세 변을 각각 지름으로 하는 반원을 그렸다. AB = " + a + " cm, AC = " + b + " cm일 때, ", what: "두 초승달 모양(AB, AC를 지름으로 하는 반원에서 BC를 지름으로 하는 반원의 바깥 부분)의 넓이의 합", fig: f.render({ w: 56 }), ans: a * b / 2, u: " cm²", errs: [a * b, Q(c * c, 8), a * b / 2 + a, Q(a * b, 4)],
        s: "(두 초승달의 넓이의 합) = (AB, AC 위의 반원) + △ABC − (BC 위의 반원)이고, 두 작은 반원의 넓이의 합은 큰 반원의 넓이와 같으므로 △ABC의 넓이와 같아요: " + FE(1, 2) + " × " + a + " × " + b + " = " + a * b / 2 + " (cm²)" }; }
    var S1 = a * a, S3 = c * c; // 반원 넓이 = π r² / 2 = π d²/8
    return { pre: "그림과 같이 ∠A = 90°인 직각삼각형 ABC의 세 변을 각각 지름으로 하는 반원을 그렸다. AB, BC를 지름으로 하는 반원의 넓이가 각각 " + F(Q(S1, 8)) + "π cm², " + F(Q(S3, 8)) + "π cm²일 때, ", what: "AC를 지름으로 하는 반원의 넓이", fig: f.render({ w: 56 }), ans: Q(b * b, 8), pi: 1, u: " cm²", errs: [Q(S1 + S3, 8), Q(b * b, 4), Q(b * b, 2), Q(S3 - S1 + 8, 8)],
      s: "AB, AC 위의 두 반원의 넓이의 합은 BC 위의 반원의 넓이와 같으므로 " + F(Q(S3, 8)) + "π − " + F(Q(S1, 8)) + "π = " + piS(Q(b * b, 8), " (cm²)") };
  }); }
  // 직육면체의 대각선 (정수가 되는 것만)
  var BOX = [[1, 2, 2, 3], [2, 3, 6, 7], [1, 4, 8, 9], [4, 4, 7, 9], [2, 6, 9, 11], [6, 6, 7, 11], [3, 4, 12, 13], [2, 10, 11, 15], [4, 8, 8, 12], [2, 4, 4, 6], [6, 6, 3, 9], [4, 5, 20, 21], [8, 9, 12, 17]];
  function y_box() { return retry(function () {
    var t = pick(BOX), a = t[0], b = t[1], c = t[2], d = t[3], o = shuffle([a, b, c]), f = G.fig();
    var K = 36 / Math.max(o[0], o[1], o[2]), L = o.map(function (v) { return Math.max(v * K, 9); });
    G.box(f, L[0], L[1], L[2], { names: 1, labs: { a: o[0] + " cm", b: o[1] + " cm", c: o[2] + " cm" } }); f.seg(G.ob(0, 0, 0), G.ob(L[0], L[2], L[1]), { dash: 1, col: "#c00" });
    return { pre: "그림과 같이 가로, 세로, 높이가 각각 " + o[0] + " cm, " + o[1] + " cm, " + o[2] + " cm인 직육면체의 ", what: "대각선 EC의 길이", fig: f.render({ w: 50 }), ans: d, u: " cm", errs: [o[0] + o[1] + o[2], d + 1, d - 1, d + 2],
      s: "직육면체의 대각선의 길이를 l이라 하면 l² = " + o[0] + "² + " + o[1] + "² + " + o[2] + "² = " + d * d + " → l = " + d + " (cm)" };
  }); }
  Object.assign(S, { y_basic: y_basic, y_sq: y_sq, y_judge: y_judge, y_kind: y_kind, y_rect: y_rect, y_two: y_two, y_trap: y_trap, y_alt: y_alt, y_fold: y_fold, y_moon: y_moon, y_box: y_box });


  /* ---------- 문제지(index.html)용 단원 ---------- */
  function W(sc) {
    var q = sc.wq || sc.pre + sc.what + jo(sc.what, "을") + " " + (sc.verb || "구하세요.");
    var a = sc.str ? (sc.ansW || sc.ansS) : sc.x ? "x = " + show(sc) : show(sc);
    return { q: q + (sc.fig ? "<br>" + figBox(sc.fig) : ""), a: a, s: sc.s, fig: !!sc.fig, key: q + "|" + a };
  }
  function lv(list) { return list.map(function (g) { return function () { return W(g()); }; }); }
  var UNITS = [
    { id: "tri", name: "삼각형의 성질", base: [t_iso, t_circ, t_inc, t_rtmid], pro: [[t_isox, t_chain, t_rha, t_circ, t_inc, t_incR], [t_chain, t_rha, t_incpar, t_tangent, t_incR, t_both]] }
    , { id: "para", name: "사각형의 성질", base: [q_para, q_rect, q_trap, q_pararea], pro: [[q_parax, q_diag, q_bis, q_bisang, q_rect, q_trap, q_trapar, q_parl], [q_bis2, q_sqtri, q_trap2, q_parl, q_bisang, q_trap]] }
    , { id: "sim", name: "도형의 닮음", base: [d_ratio, d_area, d_par, d_mid, d_cent], pro: [[d_aa, d_right, d_bis, d_par3, d_trapmid, d_cent, d_shadow, d_area], [d_aa, d_right, d_trapline, d_trapmid, d_cent2, d_bis, d_par]] }
    , { id: "pyth", name: "피타고라스 정리", base: [y_basic, y_sq, y_rect, y_kind], pro: [[y_two, y_trap, y_rect, y_alt, y_kind, y_box, y_sq], [y_fold, y_alt, y_moon, y_two, y_trap, y_box]] }

  ];
  var units = UNITS.map(function (u) {
    var base = lv(u.base);
    return { id: u.id, grade: "중2", name: u.name, fig: true, gen: function () { return pick(base)(); }, pro: [lv(u.pro[0]), lv(u.pro[1])] };
  });
  return { S: S, units: units, show: show, figBox: figBox, jo: jo, F: F, Q: Q, piS: piS };
};
