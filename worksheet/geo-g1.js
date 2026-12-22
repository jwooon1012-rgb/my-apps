/* 중1 도형 단원 4개: 기본 도형(basic), 작도와 합동(cong), 평면도형의 성질(plane), 입체도형의 성질(solid)
   - 문제 장면(scene)을 문제지(index.html)와 모의고사(exam-g1c.js)가 함께 써요.
     장면 = { pre: 앞 문장, what: 묻는 것("∠x의 크기"), fig: 그림(SVG), ans: 정답(수 또는 [분자, 분모]), u: 단위,
              pi: 정답이 π의 계수인지, errs: 학생들이 자주 하는 실수로 나오는 값(모의고사 오답 보기), s: 풀이,
              steps: 서술형 채점 단계(있을 때만) }
     답이 "(16 − 4π) cm²"처럼 글자인 장면은 { str: 1, ansS: 정답 글자, wrongS: [오답 글자] }.
   - 각은 실제 크기대로 그려요. 검산기가 그림 속 좌표로 각을 직접 재어 글자와 정답을 확인해요.
   - 교재 문제를 옮기지 않고, 같은 유형을 숫자와 모양을 바꿔 새로 만들어요. */
window.makeGeoG1 = function (H, G) {
  "use strict";
  var ri = H.ri, pick = H.pick, num = H.num, gcd = H.gcd, M = "−", D2R = Math.PI / 180;
  function Q(n, d) { if (d === undefined) d = 1; if (d < 0) { n = -n; d = -d; } var g = gcd(Math.abs(n), d); return [n / g, d / g]; }
  function FE(top, bot) { return '<span class="fr"><span>' + top + "</span><span>" + bot + "</span></span>"; }
  function F(q) { q = Array.isArray(q) ? Q(q[0], q[1]) : Q(q); return q[1] === 1 ? num(q[0]) : (q[0] < 0 ? M : "") + FE(Math.abs(q[0]), q[1]); }
  function retry(f) { for (var i = 0; i < 3000; i++) { var r = f(); if (r) return r; } throw new Error("문제를 만들지 못했어요"); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = ri(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  // 조사: 마지막 글자(숫자·기호 포함)의 받침을 보고 골라요
  function jo(w, t) {
    var s = String(w).replace(/<[^>]+>/g, "").replace(/[\s)]+$/, ""), ch = s.slice(-1), bat, rieul = false;
    if (/[0-9]/.test(ch)) { bat = [0, 1, 3, 6, 7, 8].indexOf(+ch) >= 0; rieul = [1, 7, 8].indexOf(+ch) >= 0; }
    else if (ch === "°" || ch === "²" || ch === "³" || ch === "π") bat = false; // 도, 제곱(미터), 세제곱(미터), 파이
    else if (/[a-zA-Z]/.test(ch)) { bat = /[lmnLMNR]/.test(ch); rieul = /[lL]/.test(ch); }
    else { var c = ch.charCodeAt(0) - 0xAC00; bat = c >= 0 && c < 11172 && c % 28 !== 0; rieul = c % 28 === 8; }
    if (t === "으로") return !bat || rieul ? "로" : "으로";
    var p = { "을": ["을", "를"], "이": ["이", "가"], "은": ["은", "는"], "과": ["과", "와"] }[t];
    return bat ? p[0] : p[1];
  }
  function sum(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
  // 일차식 글자: ex(2, 10) → "2x + 10". 그림 안(exf)에서는 띄어 쓰지 않아요.
  function ex(a, b, v) { v = v || "x"; return (a === 1 ? "" : a) + v + (b ? (b < 0 ? " " + M + " " + -b : " + " + b) : ""); }
  function exf(a, b) { return b ? "(" + ex(a, b).replace(/ /g, "") + ")°" : ex(a, 0) + "°"; }
  function exs(a, b) { return b ? "(" + ex(a, b) + ")°" : ex(a, 0) + "°"; } // 문장 안의 각: 2x°, (2x + 10)°
  // ax + b = cx + d 풀이 글: "x = 7" 또는 "3x = 21 → x = 7" (계수는 양수로 옮겨요)
  function lsolve(a, b, c, d) { var k = a - c, r = d - b; if (k < 0) { k = -k; r = -r; } return (k === 1 ? "" : ex(k, 0) + " = " + num(r) + " → ") + "x = " + num(r / k); }
  function piS(v, u) { v = Array.isArray(v) ? Q(v[0], v[1]) : Q(v); var c = v[1] === 1 ? (v[0] === 1 ? "" : num(v[0])) : (v[0] < 0 ? M : "") + FE(Math.abs(v[0]), v[1]); return c + "π" + (u || ""); }
  function show(sc, v) { v = v === undefined ? sc.ans : v; return sc.pi ? piS(v, sc.u) : F(v) + (sc.u || ""); }
  function figBox(svg) { return '<span class="gq">' + svg + "</span>"; }
  var KN = ["", "일", "이", "삼", "사", "오", "육", "칠", "팔", "구"];
  function kor(n) { var t = Math.floor(n / 10), o = n % 10; return (t ? (t > 1 ? KN[t] : "") + "십" : "") + (o ? KN[o] : ""); } // 1~99
  function gon(n) { return kor(n) + "각형"; }
  // 각의 크기(내각)로 볼록다각형 만들기: 변 길이는 무작위, 마지막 두 변으로 닫아요 (시계 반대 방향)
  function angPoly(angs, tight) {
    var n = angs.length, d = [0], i;
    for (i = 1; i < n; i++) d[i] = d[i - 1] + (180 - angs[i]);
    for (var tr = 0; tr < 80; tr++) {
      var L = [], sx = 0, sy = 0;
      for (i = 0; i < n - 2; i++) { L[i] = tight ? 0.9 + ri(0, 20) / 100 : 0.75 + ri(0, 50) / 100; sx += L[i] * Math.cos(d[i] * D2R); sy += L[i] * Math.sin(d[i] * D2R); }
      var a1 = G.dir(d[n - 2]), a2 = G.dir(d[n - 1]), det = a1[0] * a2[1] - a1[1] * a2[0];
      if (Math.abs(det) < 1e-9) return null;
      var l1 = (-sx * a2[1] + sy * a2[0]) / det, l2 = (-a1[0] * sy + a1[1] * sx) / det;
      if (l1 < (tight ? 0.8 : 0.6) || l2 < (tight ? 0.8 : 0.6) || l1 > (tight ? 1.25 : 1.7) || l2 > (tight ? 1.25 : 1.7)) continue;
      L[n - 2] = l1; L[n - 1] = l2;
      var P = [[0, 0]];
      for (i = 0; i < n - 1; i++) P.push(G.add(P[i], G.mul(G.dir(d[i]), L[i] * 30)));
      return P;
    }
    return null;
  }
  // 합이 (n − 2) × 180인 정수 내각 n개 (각각 lo~hi, step의 배수)
  function intAngles(n, lo, hi, step) {
    step = step || 5;
    for (var t = 0; t < 400; t++) {
      var a = [], s = 0;
      for (var i = 0; i < n - 1; i++) { a.push(ri(Math.ceil(lo / step), Math.floor(hi / step)) * step); s += a[i]; }
      var last = (n - 2) * 180 - s; if (last < lo || last > hi || last % step) continue;
      a.push(last); return shuffle(a);
    }
    return null;
  }

  /* =================================================================
     기본 도형
     ================================================================= */
  // 맞꼭지각: 식으로 쓴 두 각
  function b_vert() { return retry(function () {
    var x = ri(8, 35), a = ri(2, 5), c = ri(1, 4); if (a === c) return null;
    var th = ri(8, 28) * 5, b = th - a * x, d = th - c * x; if (Math.abs(b) > 50 || Math.abs(d) > 50 || !b || !d) return null;
    var r0 = ri(-25, 25), f = G.fig(), O = [0, 0], R = 30, p = [r0, r0 + th, r0 + 180, r0 + 180 + th].map(function (t) { return G.polar(O, R, t); });
    f.seg(p[0], p[2]).seg(p[1], p[3]).ang(p[0], O, p[1], exf(a, b)).ang(p[2], O, p[3], exf(c, d)).name(O, "O", { dir: r0 + th + (180 - th) / 2 });
    return { pre: "그림과 같이 두 직선이 점 O에서 만날 때, ", what: "x의 값", fig: f.render({ w: 78 }), ans: x, u: "", x: 1,
      errs: [Q(d - b, a + c), Q(180 - b - d, a + c), Q(180 - b + d, a - c), x + 5, th],
      s: "맞꼭지각의 크기는 같으므로 " + ex(a, b) + " = " + ex(c, d) + " → " + lsolve(a, b, c, d),
      steps: [["맞꼭지각의 크기가 같음을 이용해 식 세우기", exs(a, b) + jo("°", "과") + " " + exs(c, d) + "는 맞꼭지각이므로 " + ex(a, b) + " = " + ex(c, d)], ["x의 값 구하기", lsolve(a, b, c, d)]] };
  }); }
  // 세 직선이 한 점에서 만날 때 (평각 + 맞꼭지각)
  function b_three() { return retry(function () {
    var a = ri(5, 13) * 5, x = ri(5, 15) * 5, b = 180 - a - x; if (b < 30 || b > 90) return null;
    var r0 = ri(-15, 15), f = G.fig(), O = [0, 0], R = 30, P = [r0, r0 + a, r0 + a + x, r0 + 180, r0 + 180 + a, r0 + 180 + a + x].map(function (t) { return G.polar(O, R, t); });
    f.seg(P[0], P[3]).seg(P[1], P[4]).seg(P[2], P[5]).ang(P[0], O, P[1], a + "°").ang(P[1], O, P[2], "x").ang(P[5], O, P[0], b + "°");
    return { pre: "그림과 같이 세 직선이 한 점에서 만날 때, ", what: "∠x의 크기", fig: f.render({ w: 80 }), ans: x, u: "°",
      errs: [180 - a, 180 - b, a + b, 90 - a > 0 ? 90 - a : 90, Math.abs(a - b) || 15],
      s: b + "°의 맞꼭지각이 ∠x 옆에 있어요. 평각은 180°이므로 " + a + "° + ∠x + " + b + "° = 180° → ∠x = " + x + "°" };
  }); }
  // 한 직선 위의 세 각 (식)
  function b_line() { return retry(function () {
    var x = ri(10, 30), k = [ri(1, 3), ri(1, 4), ri(1, 3)], c = [ri(-15, 25), ri(-10, 20), 0];
    c[2] = 180 - k[0] * x - c[0] - k[1] * x - c[1] - k[2] * x;
    if (Math.abs(c[2]) > 40) return null;
    var angs = k.map(function (kk, i) { return kk * x + c[i]; }); if (angs.some(function (v) { return v < 30 || v > 110; })) return null;
    var f = G.fig(), O = [0, 0], R = 30, A = [-R, 0], B = [R, 0], P1 = G.polar(O, R * 0.9, 180 - angs[0]), P2 = G.polar(O, R * 0.9, 180 - angs[0] - angs[1]);
    f.seg(A, B).seg(O, P1).seg(O, P2).ang(A, O, P1, exf(k[0], c[0])).ang(P1, O, P2, exf(k[1], c[1])).ang(P2, O, B, exf(k[2], c[2]))
      .name(O, "O", { dir: 270 }).name(A, "A", { dir: 180 }).name(B, "B", { dir: 0 });
    var K = sum(k), C = sum(c);
    return { pre: "그림에서 세 점 A, O, B가 한 직선 위에 있을 때, ", what: "x의 값", fig: f.render({ w: 84 }), ans: x, u: "", x: 1,
      errs: [Q(360 - C, K), Q(90 - C, K), Q(180 + C, K), x + 5, x - 5],
      s: "평각은 180°이므로 " + exs(k[0], c[0]) + " + " + exs(k[1], c[1]) + " + " + exs(k[2], c[2]) + " = 180° → " + ex(K, C) + " = 180 → " + lsolve(K, C, 0, 180),
      steps: [["평각이 180°임을 이용해 식 세우기", exs(k[0], c[0]) + " + " + exs(k[1], c[1]) + " + " + exs(k[2], c[2]) + " = 180°"], ["식을 정리하여 x의 값 구하기", ex(K, C) + " = 180 → " + lsolve(K, C, 0, 180)]] };
  }); }
  // 평행선: 직선 l(위), m(아래)과 횡단선. 횡단선이 오른쪽과 이루는 각 th
  function parFig(th) {
    var f = G.fig(), A = [0, 24], B = [64, 24], C = [0, 0], D = [64, 0], mid = [32, 12], t1 = G.polar(mid, 26, th), t2 = G.polar(mid, -26, th);
    var P1 = G.inter(A, B, t1, t2), P2 = G.inter(C, D, t1, t2);
    f.seg(A, B, { ext: [3, 3], lab: "l" }).seg(C, D, { ext: [3, 3], lab: "m" }).seg(t2, t1, { ext: [4, 4] }).par(A, B, 1, 0.9).par(C, D, 1, 0.9);
    return { f: f, P1: P1, P2: P2, A: A, B: B, C: C, D: D, up: t1, dn: t2 };
  }
  function b_par() { return retry(function () {
    var th = ri(7, 29) * 5; if (th === 90) return null;
    var kind = pick(["동위각", "엇각", "같은 쪽"]), Z = parFig(th), f = Z.f, g = kind === "같은 쪽" ? 180 - th : th;
    if (kind === "동위각") f.ang(Z.B, Z.P1, Z.up, g + "°");
    else if (kind === "엇각") f.ang(Z.A, Z.P1, Z.P2, g + "°");
    else f.ang(Z.B, Z.P1, Z.P2, g + "°");
    f.ang(Z.D, Z.P2, Z.P1, "x");
    var why = kind === "동위각" ? "l ∥ m이면 동위각의 크기가 같으므로 ∠x = " + th + "°" : kind === "엇각" ? "l ∥ m이면 엇각의 크기가 같으므로 ∠x = " + th + "°"
      : "∠x의 엇각은 " + g + "°인 각과 평각을 이뤄요. ∠x = 180° − " + g + "° = " + th + "°";
    return { pre: "그림에서 l ∥ m일 때, ", what: "∠x의 크기", fig: f.render({ w: 86 }), ans: th, u: "°", errs: [180 - th, Math.abs(90 - th), th + 10, th - 10, th + 20], s: why };
  }); }
  // 평행선과 엇각 (식)
  function b_parx() { return retry(function () {
    var x = ri(10, 35), a = ri(2, 5), c = ri(1, 4); if (a === c) return null;
    var th = ri(9, 27) * 5, b = th - a * x, d = th - c * x; if (th === 90 || !b || !d || Math.abs(b) > 50 || Math.abs(d) > 50) return null;
    var Z = parFig(th), f = Z.f; f.ang(Z.A, Z.P1, Z.P2, exf(a, b)); f.ang(Z.D, Z.P2, Z.P1, exf(c, d));
    return { pre: "그림에서 l ∥ m일 때, ", what: "x의 값", fig: f.render({ w: 86 }), ans: x, u: "", x: 1, errs: [Q(180 - b - d, a + c), Q(d - b, a + c), x + 5, x - 5, th],
      s: "l ∥ m이면 엇각의 크기가 같아요. " + ex(a, b) + " = " + ex(c, d) + " → " + lsolve(a, b, c, d) };
  }); }
  // 평행선 사이에서 한 번 꺾인 선
  function zigFig(a, b) {
    var f = G.fig(), Hh = 30, P = [44, ri(10, 20)];
    var Qp = G.inter([0, Hh], [1, Hh], P, G.add(P, [-Math.cos(a * D2R), Math.sin(a * D2R)]));
    var Rp = G.inter([0, 0], [1, 0], P, G.add(P, [-Math.cos(b * D2R), -Math.sin(b * D2R)]));
    var L = Math.min(Qp[0], Rp[0]) - 14, Rt = P[0] + 14;
    f.seg([L, Hh], [Rt, Hh], { lab: "l" }).seg([L, 0], [Rt, 0], { lab: "m" }).par([L, Hh], [Rt, Hh], 1, 0.1).par([L, 0], [Rt, 0], 1, 0.1).seg(Qp, P).seg(P, Rp);
    return { f: f, P: P, Q: Qp, R: Rp, RQ: [Rt, Hh], RR: [Rt, 0] };
  }
  function b_zig() { return retry(function () {
    var a = ri(5, 14) * 5, b = ri(5, 14) * 5, x = a + b; if (x > 150) return null;
    var Z = zigFig(a, b), f = Z.f;
    if (pick([1, 0])) {
      f.ang(Z.RQ, Z.Q, Z.P, a + "°").ang(Z.RR, Z.R, Z.P, b + "°").ang(Z.Q, Z.P, Z.R, "x");
      return { pre: "그림에서 l ∥ m일 때, ", what: "∠x의 크기", fig: f.render({ w: 86 }), ans: x, u: "°", errs: [180 - x, Math.abs(a - b) || 15, 360 - x, x + 10, 90 + Math.abs(a - b)],
        s: "꺾인 점을 지나고 l에 평행한 직선을 그으면, 엇각의 크기가 같으므로 ∠x = " + a + "° + " + b + "° = " + x + "°",
        steps: [["꺾인 점을 지나고 l, m에 평행한 직선 긋기", "꺾인 점을 지나고 l에 평행한 직선 n을 그어요. (l ∥ n ∥ m)"], ["엇각을 이용하여 ∠x를 두 부분으로 나누기", "엇각의 크기가 같으므로 ∠x는 " + a + "°와 " + b + "°로 나뉘어요."], ["∠x의 크기 구하기", "∠x = " + a + "° + " + b + "° = " + x + "°"]] };
    }
    f.ang(Z.RQ, Z.Q, Z.P, "x").ang(Z.RR, Z.R, Z.P, b + "°").ang(Z.Q, Z.P, Z.R, x + "°");
    return { pre: "그림에서 l ∥ m일 때, ", what: "∠x의 크기", fig: f.render({ w: 86 }), ans: a, u: "°", errs: [180 - x, x + b, 180 - a, a + 10, b],
      s: "꺾인 점을 지나고 l에 평행한 직선을 그으면 " + x + "° = ∠x + " + b + "° → ∠x = " + a + "°" };
  }); }
  // 두 번 꺾인 선: 오른쪽으로 열린 각의 합 = 왼쪽으로 열린 각의 합
  function b_zig2() { return retry(function () {
    var a = ri(5, 11) * 5, c = ri(5, 12) * 5, g = ri(3, 10) * 5, y = g + c, x = a + g; if (y > 140 || x > 140) return null;
    var Hh = 44, Qp = [8, Hh], P1 = G.add(Qp, G.mul(G.dir(-a), 24));
    var P2 = G.add(P1, G.mul(G.dir(180 + g), 20)); if (P2[1] < 10 || P2[1] > P1[1] - 4) return null;
    var Rp = G.inter([0, 0], [1, 0], P2, G.add(P2, G.dir(-c))); if (!Rp || Rp[0] > P1[0] + 6) return null;
    var L = Math.min(Qp[0], P2[0]) - 12, Rt = Math.max(P1[0], Rp[0]) + 12, f = G.fig();
    f.seg([L, Hh], [Rt, Hh], { lab: "l" }).seg([L, 0], [Rt, 0], { lab: "m" }).par([L, Hh], [Rt, Hh], 1, 0.1).par([L, 0], [Rt, 0], 1, 0.1).seg(Qp, P1).seg(P1, P2).seg(P2, Rp);
    var mode = pick(["x", "y"]), ans = mode === "x" ? x : y;
    f.ang([Rt, Hh], Qp, P1, a + "°").ang(Qp, P1, P2, mode === "x" ? "x" : x + "°").ang(P1, P2, Rp, mode === "y" ? "x" : y + "°").ang([L, 0], Rp, P2, c + "°");
    var eq = mode === "x" ? a + "° + " + y + "° = ∠x + " + c + "°" : a + "° + ∠x = " + x + "° + " + c + "°";
    return { pre: "그림에서 l ∥ m일 때, ", what: "∠x의 크기", fig: f.render({ w: 90 }), ans: ans, u: "°",
      errs: mode === "x" ? [a + y + c < 180 ? a + y + c : a + 10, a + y, 180 - x, x + 10, x - 10] : [a + c + x < 180 ? a + c + x : y + 15, x + c, 180 - y, y - 10, y + 10],
      s: "꺾인 점마다 l에 평행한 직선을 그어 엇각을 옮기면, 오른쪽으로 열린 각의 합과 왼쪽으로 열린 각의 합이 같아요. " + eq + " → ∠x = " + ans + "°",
      steps: [["꺾인 점마다 l에 평행한 직선을 긋고 엇각 표시하기", "두 꺾인 점을 지나고 l에 평행한 직선을 각각 그으면 엇각의 크기가 같아요."], ["각 사이의 관계식 세우기", "오른쪽으로 열린 각의 합 = 왼쪽으로 열린 각의 합이므로 " + eq], ["∠x의 크기 구하기", "∠x = " + ans + "°"]] };
  }); }
  // 평행선 위의 삼각형: 꼭짓점이 l 위, 밑변이 m 위
  function b_partri() { return retry(function () {
    var a = ri(6, 14) * 5, b = ri(6, 14) * 5, x = 180 - a - b; if (x < 30 || x > 100) return null;
    var Hh = 28, A = [ri(25, 40), Hh], B = [A[0] - Hh / Math.tan(a * D2R), 0], C = [A[0] + Hh / Math.tan(b * D2R), 0];
    var L = Math.min(B[0], A[0]) - 12, R = Math.max(C[0], A[0]) + 12, f = G.fig();
    f.seg([L, Hh], [R, Hh], { lab: "l" }).seg([L, 0], [R, 0], { lab: "m" }).par([L, Hh], [R, Hh], 1, 0.08).par([L, 0], [R, 0], 1, 0.08).seg(A, B).seg(A, C).seg(B, C);
    if (pick([1, 0])) { f.ang([L, Hh], A, B, a + "°").ang([R, Hh], A, C, b + "°").ang(B, A, C, "x");
      return { pre: "그림에서 l ∥ m일 때, ", what: "∠x의 크기", fig: f.render({ w: 84 }), ans: x, u: "°", errs: [a + b, 180 - a, Math.abs(a - b) + 30, x + 10, 90],
        s: "엇각의 크기가 같으므로 삼각형의 두 밑각이 " + a + "°, " + b + "°예요. ∠x = 180° − (" + a + "° + " + b + "°) = " + x + "°" }; }
    f.ang([L, Hh], A, B, a + "°").ang(B, A, C, x + "°").ang(B, C, A, "x");
    return { pre: "그림에서 l ∥ m일 때, ", what: "∠x의 크기", fig: f.render({ w: 84 }), ans: b, u: "°", errs: [180 - b, a, b + 10, 180 - x, b - 10],
      s: "엇각의 크기가 같으므로 삼각형의 왼쪽 밑각은 " + a + "°예요. 삼각형의 세 각의 크기의 합은 180°이므로 ∠x = 180° − (" + a + "° + " + x + "°) = " + b + "°" };
  }); }
  // 각의 이등분: 직선 AB 위의 점 O, ∠AOC = ∠COD, ∠DOE = ∠EOB
  function b_bisect() { return retry(function () {
    var a = ri(4, 13) * 5, e = 90 - a; if (e < 20) return null;
    var O = [0, 0], R = 30, A = [-R, 0], B = [R, 0], C = G.polar(O, R, 180 - a), D = G.polar(O, R, 180 - 2 * a), E = G.polar(O, R, e), f = G.fig();
    f.seg(A, B).seg(O, C).seg(O, D).seg(O, E).name(A, "A", { dir: 180 }).name(B, "B", { dir: 0 }).name(O, "O", { dir: 270 }).name(C, "C").name(D, "D").name(E, "E");
    var mode = pick(["EOB", "COE"]);
    f.ang(A, O, C, a + "°", { n: 1 }).ang(C, O, D, "", { n: 1 }).ang(D, O, E, "", { n: 2 }).ang(E, O, B, mode === "EOB" ? "x" : "", { n: 2 });
    if (mode === "COE") f.ang(C, O, E, "x", { r: 19, col: "#a07c45" });
    var ans = mode === "EOB" ? e : 90;
    return { pre: "그림에서 세 점 A, O, B는 한 직선 위에 있고, ∠AOC = ∠COD, ∠DOE = ∠EOB일 때, ", what: "∠x의 크기", fig: f.render({ w: 84 }), ans: ans, u: "°",
      errs: mode === "EOB" ? [180 - 2 * a, 2 * e, a, e + 10, 90] : [180 - a, 2 * a, 90 + a, 180 - 2 * a, 120],
      s: "∠COD = ∠AOC = " + a + "°이므로 ∠DOB = 180° − " + 2 * a + "° = " + (180 - 2 * a) + "°, ∠DOE = ∠EOB = " + e + "°" + (mode === "COE" ? "<br>∠COE = ∠COD + ∠DOE = " + a + "° + " + e + "° = 90°" : "") };
  }); }
  // 비로 나뉜 평각
  function b_ratio() { return retry(function () {
    var p = ri(1, 5), q = ri(1, 5), r = ri(1, 5), s = p + q + r; if (180 % s || gcd(gcd(p, q), r) > 1) return null;
    var u = 180 / s, angs = [p * u, q * u, r * u]; if (angs.some(function (v) { return v < 25; })) return null;
    var O = [0, 0], R = 30, A = [-R, 0], B = [R, 0], C = G.polar(O, R, 180 - angs[0]), D = G.polar(O, R, 180 - angs[0] - angs[1]), f = G.fig();
    var ask = pick([0, 1, 2]), nm = ["∠AOC", "∠COD", "∠DOB"][ask], k = [p, q, r][ask];
    f.seg(A, B).seg(O, C).seg(O, D).name(A, "A", { dir: 180 }).name(B, "B", { dir: 0 }).name(O, "O", { dir: 270 }).name(C, "C").name(D, "D");
    return { pre: "그림에서 세 점 A, O, B는 한 직선 위에 있고 ∠AOC : ∠COD : ∠DOB = " + p + " : " + q + " : " + r + "일 때, ", what: nm + "의 크기", fig: f.render({ w: 80 }), ans: angs[ask], u: "°",
      errs: [360 * k / s, k * 10, angs[(ask + 1) % 3], angs[(ask + 2) % 3], 180 - angs[ask]].filter(function (v) { return v === Math.round(v) && v !== angs[ask]; }),
      s: "평각은 180°이므로 " + nm + " = 180° × " + F(Q(k, s)) + " = " + angs[ask] + "°" };
  }); }
  // 시계 바늘이 이루는 각
  function clockFig(h, m) {
    var f = G.fig(), O = [0, 0], R = 22;
    f.circle(O, R, { w: 1.2 });
    for (var k = 0; k < 12; k++) { var t = 90 - k * 30; f.seg(G.polar(O, R, t), G.polar(O, R - (k % 3 ? 1.6 : 2.8), t), { w: k % 3 ? 0.6 : 1 }); }
    [[12, 90], [3, 0], [6, 270], [9, 180]].forEach(function (z) { f.text(G.polar(O, R - 4.6, z[1]), String(z[0])); });
    f.seg(O, G.polar(O, 9.5, 90 - (30 * (h % 12) + m / 2)), { w: 2 }).seg(O, G.polar(O, 13.5, 90 - 6 * m), { w: 1.1 }).dot(O);
    return f.render({ w: 44, fs: 6.4 });
  }
  function b_clock() { return retry(function () {
    var h = ri(1, 11), m = ri(1, 29) * 2, raw = Math.abs(30 * h - 5.5 * m), ans = raw > 180 ? 360 - raw : raw; if (ans < 10 || ans === 180) return null;
    var w1 = Math.abs(30 * h - 6 * m); w1 = w1 > 180 ? 360 - w1 : w1;
    return { pre: h + "시 " + m + "분일 때, 시계의 시침과 분침이 이루는 각 중 작은 쪽의 ", what: "각의 크기", fig: clockFig(h, m), ans: ans, u: "°",
      errs: [w1, 360 - ans, ans + 30, ans - 30 > 0 ? ans - 30 : ans + 15],
      s: "분침은 1분에 6°, 시침은 1분에 0.5°씩 돌아요. 12를 가리킬 때부터 분침은 6° × " + m + " = " + 6 * m + "°, 시침은 30° × " + h + " + 0.5° × " + m + " = " + (30 * h + m / 2) + "°만큼 돌았으므로 두 바늘 사이의 각은 " + raw + "°" + (raw > 180 ? ", 작은 쪽은 360° − " + raw + "° = " + ans + "°" : "") };
  }); }
  // 선분의 중점
  function b_mid() { return retry(function () {
    var k = ri(3, 10) * 4, mode = pick(["AN", "MN", "AB"]), f = G.fig(), A = [0, 0], B = [60, 0], Mp = [30, 0], N = [45, 0];
    f.seg(A, B).dot(A).dot(B).dot(Mp).dot(N).name(A, "A", { dir: 270 }).name(B, "B", { dir: 270 }).name(Mp, "M", { dir: 270 }).name(N, "N", { dir: 270 });
    var pre = "그림에서 점 M은 선분 AB의 중점이고, 점 N은 선분 MB의 중점이다. ";
    if (mode === "AN") return { pre: pre + "AB = " + k + " cm일 때, ", what: "AN의 길이", fig: f.render({ w: 70 }), ans: 3 * k / 4, u: " cm", errs: [k / 2, k / 4, 3 * k / 8, k],
      s: "AM = MB = " + FE("1", "2") + "AB = " + k / 2 + " (cm), MN = " + FE("1", "2") + "MB = " + k / 4 + " (cm)이므로 AN = AM + MN = " + k / 2 + " + " + k / 4 + " = " + 3 * k / 4 + " (cm)" };
    if (mode === "MN") return { pre: pre + "AB = " + k + " cm일 때, ", what: "MN의 길이", fig: f.render({ w: 70 }), ans: k / 4, u: " cm", errs: [k / 2, 3 * k / 4, k / 8, k / 4 + 2],
      s: "MB = " + FE("1", "2") + "AB = " + k / 2 + " (cm), MN = " + FE("1", "2") + "MB = " + k / 4 + " (cm)" };
    var mn = k / 4;
    return { pre: pre + "MN = " + mn + " cm일 때, ", what: "AB의 길이", fig: f.render({ w: 70 }), ans: k, u: " cm", errs: [2 * mn, 3 * mn, 8 * mn, 6 * mn],
      s: "MB = 2MN = " + 2 * mn + " (cm), AB = 2MB = " + k + " (cm)" };
  }); }
  // 직선·반직선·선분의 개수
  function b_count() { return retry(function () {
    var n = ri(4, 6), names = "ABCDEF".slice(0, n).split("").join(", "), f = G.fig(), P = [];
    if (pick([1, 1, 0])) {
      for (var i = 0; i < n; i++) P.push(G.polar([0, 0], 22 + (i % 2) * 4, 90 + i * 360 / n + ri(-8, 8)));
      P.forEach(function (p, i) { f.dot(p).name(p, "ABCDEF"[i]); });
      var C2 = n * (n - 1) / 2, ask = pick(["직선", "반직선", "선분", "합"]);
      var pre = "그림과 같이 어느 세 점도 한 직선 위에 있지 않은 " + n + "개의 점 " + names + "가 있다. ";
      if (ask === "합") return { pre: pre + "이 중 두 점을 지나는 서로 다른 직선의 개수를 a, 반직선의 개수를 b라 할 때, ", what: "a + b의 값", fig: f.render({ w: 52 }), ans: 3 * C2, u: "",
        errs: [2 * C2, 4 * C2, C2 + n, n * n], s: "직선은 두 점마다 1개이므로 a = " + C2 + ", 반직선은 두 점마다 2개이므로 b = " + 2 * C2 + " → a + b = " + 3 * C2 };
      var v = ask === "반직선" ? 2 * C2 : C2;
      return { pre: pre + "이 중 두 점을 지나는 서로 다른 ", what: ask + "의 개수", fig: f.render({ w: 52 }), ans: v, u: "개",
        errs: ask === "반직선" ? [C2, n * n, 3 * C2] : [2 * C2, n * n, n * (n - 1) + 1], s: ask === "반직선" ? "두 점마다 방향이 다른 반직선이 2개씩 생겨요: " + C2 + " × 2 = " + v + "(개)" : "두 점마다 " + ask + "이 1개씩 생겨요: " + FE(n + " × " + (n - 1), 2) + " = " + v + "(개)" };
    }
    for (var j = 0; j < n; j++) P.push([j * 14, 0]);
    f.seg(P[0], P[n - 1], { ext: [6, 6] }); P.forEach(function (p, i) { f.dot(p).name(p, "ABCDEF"[i], { dir: 270 }); });
    var a = 1, b = 2 * (n - 1), c = n * (n - 1) / 2;
    return { pre: "그림과 같이 한 직선 위에 " + n + "개의 점 " + names + "가 있다. 두 점을 지나는 서로 다른 직선의 개수를 a, 반직선의 개수를 b, 선분의 개수를 c라 할 때, ", what: "a + b + c의 값", fig: f.render({ w: 70 }), ans: a + b + c, u: "",
      errs: [c + n * (n - 1) + c, 1 + n * (n - 1) + c, c + b + c, a + 2 * n + c], s: "직선은 모두 같은 직선이므로 a = 1, 반직선은 양 끝 점에서 1개씩, 나머지 점에서 2개씩이므로 b = " + b + ", 선분은 두 점마다 1개이므로 c = " + c + " → a + b + c = " + (a + b + c) };
  }); }
  // 공간도형의 위치 관계 (꼭짓점 3차원 좌표로 직접 세어요)
  var BOXV = { A: [0, 1, 0], B: [1, 1, 0], C: [1, 1, 1], D: [0, 1, 1], E: [0, 0, 0], F: [1, 0, 0], G: [1, 0, 1], H: [0, 0, 1] };
  var BOXE = ["AB", "BC", "CD", "DA", "EF", "FG", "GH", "HE", "AE", "BF", "CG", "DH"], BOXF = ["ABCD", "EFGH", "ABFE", "DCGH", "ADHE", "BCGF"];
  var TRIV = { A: [0, 1, 0], B: [2, 1, 0], C: [1.1, 1, 1.4], D: [0, 0, 0], E: [2, 0, 0], F: [1.1, 0, 1.4] };
  var TRIE = ["AB", "BC", "CA", "DE", "EF", "FD", "AD", "BE", "CF"], TRIF = ["ABC", "DEF", "ADEB", "BEFC", "CFDA"];
  function v3(a, b) { return [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; }
  function cr3(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function dt3(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function z3(a) { return Math.abs(a[0]) + Math.abs(a[1]) + Math.abs(a[2]) < 1e-9; }
  function relEE(V, e, g) { // 두 모서리(직선)의 위치 관계
    var d1 = v3(V[e[0]], V[e[1]]), d2 = v3(V[g[0]], V[g[1]]);
    if (z3(cr3(d1, d2))) return "평행";
    if (e[0] === g[0] || e[0] === g[1] || e[1] === g[0] || e[1] === g[1]) return Math.abs(dt3(d1, d2)) < 1e-9 ? "수직" : "만남";
    return Math.abs(dt3(cr3(d1, d2), v3(V[e[0]], V[g[0]]))) < 1e-9 ? "만남" : "꼬인";
  }
  function relFE(V, fc, e) { // 면과 모서리의 위치 관계
    var nrm = cr3(v3(V[fc[0]], V[fc[1]]), v3(V[fc[0]], V[fc[2]])), d = v3(V[e[0]], V[e[1]]);
    var on = function (p) { return Math.abs(dt3(nrm, v3(V[fc[0]], V[p]))) < 1e-9; };
    if (on(e[0]) && on(e[1])) return "포함";
    if (Math.abs(dt3(nrm, d)) < 1e-9) return "평행";
    return z3(cr3(nrm, d)) ? "수직" : "만남";
  }
  function triPrism(f) {
    var P = {}; Object.keys(TRIV).forEach(function (k) { var v = TRIV[k]; P[k] = G.ob(v[0] * 22, v[1] * 26, v[2] * 22); });
    ["AB", "BC", "CA", "AD", "BE", "DE"].forEach(function (e) { f.seg(P[e[0]], P[e[1]]); });
    ["DF", "EF", "CF"].forEach(function (e) { f.seg(P[e[0]], P[e[1]], { dash: 1 }); });
    var nd = { A: 150, B: 30, C: 90, D: 210, E: 330, F: 300 };
    Object.keys(P).forEach(function (k) { f.name(P[k], k, { dir: nd[k] }); });
  }
  function b_space() { return retry(function () {
    var box = pick([1, 1, 0]), V = box ? BOXV : TRIV, E = box ? BOXE : TRIE, FC = box ? BOXF : TRIF, f = G.fig();
    if (box) G.box(f, 40, 22, 26, { names: 1 }); else triPrism(f);
    var e = pick(E), kinds = box ? ["평행", "꼬인", "수직", "면평행", "면수직"] : ["평행", "꼬인", "만남", "면평행", "면수직"], k1 = pick(kinds), k2 = pick(kinds); if (k1 === k2) return null;
    var fc = pick(FC);
    function list(k) {
      return E.filter(function (g) {
        if (k === "면평행" || k === "면수직") return relFE(V, fc, g) === (k === "면평행" ? "평행" : "수직");
        if (g === e) return false; var r = relEE(V, e, g); return k === "만남" ? r === "만남" || r === "수직" : r === k;
      });
    }
    function nm(k) { var ee = "모서리 " + e + jo(e, "과"), ff = "면 " + fc + jo(fc, "과"); return { "평행": ee + " 평행한 모서리", "꼬인": ee + " 꼬인 위치에 있는 모서리", "수직": ee + " 수직으로 만나는 모서리", "만남": ee + " 만나는 모서리", "면평행": ff + " 평행한 모서리", "면수직": ff + " 수직인 모서리" }[k]; }
    var a = list(k1).length, b = list(k2).length; if (!a || !b) return null;
    return { pre: "그림의 " + (box ? "직육면체" : "삼각기둥") + "에서 " + nm(k1) + "의 개수를 a, " + nm(k2) + "의 개수를 b라 할 때, ", what: "a + b의 값", fig: f.render({ w: 70 }), ans: a + b, u: "",
      errs: [a + b + 1, a + b - 1, a + b + 2, a + b - 2, 2 * a + b],
      s: nm(k1) + ": " + list(k1).join(", ") + " → a = " + a + "<br>" + nm(k2) + ": " + list(k2).join(", ") + " → b = " + b + "<br>a + b = " + (a + b) };
  }); }
  // 동위각·엇각 찾기 (두 직선이 평행하지 않을 때)
  function cutFig(th1, th2, tt) { // 직선 l(위)과 m(아래)의 방향 th1, th2, 횡단선 n의 방향 tt
    var f = G.fig(), P1 = [30, 26], P2 = G.add(P1, G.mul(G.dir(tt + 180), 30 / Math.sin(tt * D2R)));
    var L1a = G.polar(P1, 26, 180 + th1), L1b = G.polar(P1, 26, th1), L2a = G.polar(P2, 26, 180 + th2), L2b = G.polar(P2, 26, th2), Ta = G.polar(P1, 16, tt), Tb = G.polar(P2, 16, tt + 180);
    f.seg(L1a, L1b, { lab: "l" }).seg(L2a, L2b, { lab: "m" }).seg(Tb, Ta, { lab: "n" });
    return { f: f, P1: P1, P2: P2, l: [L1b, L1a], m: [L2b, L2a], t: [Ta, Tb] };
  }
  function b_corr() { return retry(function () {
    var th1 = ri(-2, 3) * 5, th2 = ri(-3, 2) * 5, tt = ri(11, 14) * 5; if (th1 === th2) return null;
    var Z = cutFig(th1, th2, tt), f = Z.f, kind = pick(["동위각", "엇각"]);
    // ∠a: 위 교점에서 l의 한쪽(side) 반직선과 n의 위(up)/아래 반직선 사이의 각. 엇각은 두 직선 사이(아래쪽)의 각만.
    var side = pick([0, 1]), up = kind === "엇각" ? 0 : pick([0, 1]), lr = side ? Z.l[0] : Z.l[1], tu = up ? Z.t[0] : Z.P2;
    // 동위각: 아래 교점에서 같은 쪽 m 반직선, n의 같은 방향 / 엇각: 반대쪽 m 반직선, n의 위쪽(두 직선 사이)
    var mr = kind === "동위각" ? (side ? Z.m[0] : Z.m[1]) : (side ? Z.m[1] : Z.m[0]), tl = kind === "동위각" ? (up ? Z.P1 : Z.t[1]) : Z.P1;
    var target = G.angDeg(mr, Z.P2, tl), tgt = Math.round(target); if (Math.abs(target - tgt) > 1e-6) return null;
    var other = mr === Z.m[0] ? Z.m[1] : Z.m[0], giveSup = pick([0, 1]), aSize = Math.round(G.angDeg(lr, Z.P1, tu));
    f.ang(lr, Z.P1, tu, "a");
    if (giveSup) f.ang(other, Z.P2, tl, (180 - tgt) + "°"); else f.ang(mr, Z.P2, tl, tgt + "°");
    return { pre: "그림과 같이 두 직선 l, m이 직선 n과 만날 때, ", what: "∠a의 " + kind + "의 크기", fig: f.render({ w: 80 }), ans: tgt, u: "°",
      errs: [180 - tgt, aSize !== tgt ? aSize : tgt + 10, tgt + 10, tgt - 10, 90],
      s: "∠a의 " + kind + "은 " + (kind === "동위각" ? "같은 위치에 있는 각" : "두 직선 사이에서 엇갈린 위치에 있는 각") + "이에요." + (giveSup ? " 그 각은 " + (180 - tgt) + "°인 각과 평각을 이루므로 180° − " + (180 - tgt) + "° = " + tgt + "°" : " 그 크기는 " + tgt + "°") + " (l, m이 평행하지 않으므로 ∠a의 크기와는 달라요.)" };
  }); }
  var S = { b_vert: b_vert, b_three: b_three, b_line: b_line, b_par: b_par, b_parx: b_parx, b_zig: b_zig, b_zig2: b_zig2, b_partri: b_partri, b_bisect: b_bisect, b_ratio: b_ratio, b_clock: b_clock, b_mid: b_mid, b_count: b_count, b_space: b_space, b_corr: b_corr };

  /* =================================================================
     작도와 합동
     ================================================================= */
  // 삼각형의 세 변의 길이 사이의 관계
  function c_range() { return retry(function () {
    var mode = pick(["count", "count", "min"]);
    if (mode === "count") {
      var a = ri(3, 12), b = ri(2, 11); if (a === b && pick([0, 1])) return null;
      var lo = Math.abs(a - b), hi = a + b, n = hi - lo - 1, mn = Math.min(a, b);
      return { pre: "세 변의 길이가 " + a + " cm, " + b + " cm, x cm인 삼각형이 있다. ", what: "x의 값이 될 수 있는 자연수의 개수", fig: "", ans: n, u: "개",
        errs: [n + 2, n + 1, hi - 1, 2 * mn], s: "(가장 긴 변의 길이) &lt; (나머지 두 변의 길이의 합)이어야 하므로 " + lo + " &lt; x &lt; " + hi + ". 자연수 x는 " + (lo + 1) + ", …, " + (hi - 1) + jo(hi - 1, "으로") + " " + n + "개",
        steps: [["삼각형이 되는 조건으로 x의 범위의 한쪽 구하기", "x가 가장 긴 변이면 x &lt; " + a + " + " + b + " = " + hi], ["다른 쪽 범위 구하기", (a === b ? "x가 가장 긴 변이 아니어도 " + a + " &lt; " + b + " + x이므로 x &gt; 0" : Math.max(a, b) + jo(Math.max(a, b), "이") + " 가장 긴 변이면 " + Math.max(a, b) + " &lt; " + mn + " + x이므로 x &gt; " + lo)], ["자연수의 개수 구하기", lo + " &lt; x &lt; " + hi + "이므로 자연수 x는 " + n + "개"]] };
    }
    var p = ri(1, 6), q = ri(p + 1, p + 8), m = q - p + 1;
    return { pre: "세 변의 길이가 x cm, (x + " + p + ") cm, (x + " + q + ") cm인 삼각형이 있다. ", what: "x의 값이 될 수 있는 가장 작은 자연수", fig: "", ans: m, u: "",
      errs: [q - p, q + p + 1, m + 1, p + 1], s: "가장 긴 변이 x + " + q + "이므로 x + " + q + " &lt; x + (x + " + p + ") → x &gt; " + (q - p) + ". 가장 작은 자연수는 " + m };
  }); }
  // 막대 다섯 개 중 세 개로 만들 수 있는 삼각형의 개수
  function c_sticks() { return retry(function () {
    var L = [], k = ri(4, 5); while (L.length < k) { var v = ri(2, 12); if (L.indexOf(v) < 0) L.push(v); }
    L.sort(function (a, b) { return a - b; });
    var n = 0, eq = 0, tot = 0, ok = [];
    for (var i = 0; i < k; i++) for (var j = i + 1; j < k; j++) for (var t = j + 1; t < k; t++) { tot++; if (L[t] < L[i] + L[j]) { n++; ok.push("(" + L[i] + ", " + L[j] + ", " + L[t] + ")"); } else if (L[t] === L[i] + L[j]) eq++; }
    if (n < 2 || n === tot) return null;
    return { pre: "길이가 " + L.join(" cm, ") + " cm인 막대 " + k + "개 중에서 3개를 골라 삼각형을 만들려고 한다. ", what: "만들 수 있는 서로 다른 삼각형의 개수", fig: "", ans: n, u: "개",
      errs: [tot, n + eq + (eq ? 0 : 1), n - 1, n + 2], s: "가장 긴 막대가 나머지 두 막대의 합보다 짧아야 해요: " + ok.join(", ") + " → " + n + "개" };
  }); }
  // 합동인 두 사각형에서 대응변·대응각
  function c_corr() { return retry(function () {
    var angs = intAngles(4, 65, 135, 5); if (!angs) return null;
    var P = angPoly(angs); if (!P) return null;
    var cx = Math.max.apply(null, P.map(function (p) { return p[0]; })) + 26, flip = pick([0, 1]), rot0 = ri(-1, 1) * 25;
    // 두 번째: 돌리거나(필요하면 뒤집어서) 오른쪽에 놓아요
    var Q2 = P.map(function (p) { var q = flip ? [-p[0], p[1]] : p, r = rot0 * D2R; return [q[0] * Math.cos(r) - q[1] * Math.sin(r), q[0] * Math.sin(r) + q[1] * Math.cos(r)]; });
    var mnx = Math.min.apply(null, Q2.map(function (p) { return p[0]; })), mny = Math.min.apply(null, Q2.map(function (p) { return p[1]; }));
    Q2 = Q2.map(function (p) { return [p[0] - mnx + cx, p[1] - mny]; });
    var f = G.fig(), N1 = "ABCD", N2 = "EFGH", side = ri(0, 3), ang1 = [], hid = ri(0, 3), lenV = ri(4, 12);
    f.poly(P).poly(Q2);
    P.forEach(function (p, i) { f.name(p, N1[i], { from: G.centroid(P) }); });
    Q2.forEach(function (p, i) { f.name(p, N2[i], { from: G.centroid(Q2) }); });
    // 첫 사각형: 변 하나 길이, 각 두 개 / 둘째 사각형: 각 하나, 구할 변(x), 구할 각(y)
    var sideAsk = (side + 2) % 4, angGive = [0, 1, 2, 3].filter(function (i) { return i !== hid; }), g2 = angGive.splice(ri(0, 2), 1)[0];
    f.side(P[side], P[(side + 1) % 4], lenV + " cm", { away: G.centroid(P) });
    angGive.forEach(function (i) { f.ang(P[(i + 3) % 4], P[i], P[(i + 1) % 4], angs[i] + "°"); });
    f.ang(Q2[(g2 + 3) % 4], Q2[g2], Q2[(g2 + 1) % 4], angs[g2] + "°");
    f.ang(Q2[(hid + 3) % 4], Q2[hid], Q2[(hid + 1) % 4], "y°");
    // x: 첫 사각형에서 길이를 준 변에 대응하는 변
    f.side(Q2[side], Q2[(side + 1) % 4], "x cm", { away: G.centroid(Q2) });
    var e1 = N1[side] + N1[(side + 1) % 4], e2 = N2[side] + N2[(side + 1) % 4];
    return { pre: "그림에서 사각형 ABCD ≡ 사각형 EFGH일 때, ", what: "x + y의 값", fig: f.render({ w: 96 }), ans: lenV + angs[hid], u: "",
      errs: [angs[hid] + lenV + 10, 360 - angs[hid] + lenV - 180 > 0 ? 360 - angs[hid] - 180 + lenV : lenV + 90, angs[(hid + 2) % 4] + lenV, angs[hid] + lenV - 5],
      s: "대응변의 길이는 같으므로 x = " + e1 + " = " + lenV + "<br>∠" + N2[hid] + " = ∠" + N1[hid] + " = 360° − (" + angGive.concat([g2]).map(function (i) { return angs[i] + "°"; }).join(" + ") + ") = " + angs[hid] + "°이므로 y = " + angs[hid] + "<br>x + y = " + (lenV + angs[hid]) + " (" + e2 + "의 대응변은 " + e1 + ")" };
  }); }
  // 정사각형에서 합동 (BE = CF)
  function c_sq() { return retry(function () {
    var a = ri(4, 8) * 5, s = 40, e = s * Math.tan(a * D2R), A = [0, s], B = [0, 0], C = [s, 0], D = [s, s], E = [e, 0], Fp = [s, e];
    var f = G.fig(); f.poly([A, B, C, D]).seg(A, E).seg(B, Fp).tick(B, E, 1).tick(C, Fp, 1);
    [[A, "A", 135], [B, "B", 225], [C, "C", 315], [D, "D", 45], [E, "E", 270], [Fp, "F", 0]].forEach(function (z) { f.name(z[0], z[1], { dir: z[2] }); });
    f.ang(B, A, E, a + "°"); var mode = pick(["BFC", "FBC"]);
    if (mode === "BFC") f.ang(B, Fp, C, "x"); else f.ang(Fp, B, C, "x");
    var ans = mode === "BFC" ? 90 - a : a;
    return { pre: "그림과 같은 정사각형 ABCD에서 BE = CF이고 ∠BAE = " + a + "°일 때, ", what: "∠x의 크기", fig: f.render({ w: 56 }), ans: ans, u: "°",
      errs: mode === "BFC" ? [a, 90 + a > 150 ? 2 * a : 90 + a, 45, 180 - 2 * a] : [90 - a, 45, 2 * a, a + 10],
      s: "△ABE와 △BCF에서 AB = BC, ∠ABE = ∠BCF = 90°, BE = CF이므로 △ABE ≡ △BCF (SAS 합동)<br>" + (mode === "BFC" ? "∠AEB = 90° − " + a + "° = " + (90 - a) + "°이고, 대응각의 크기가 같으므로 ∠x = ∠BFC = ∠AEB = " + (90 - a) + "°" : "대응각의 크기가 같으므로 ∠x = ∠FBC = ∠EAB = " + a + "°"),
      steps: [["합동인 두 삼각형과 합동 조건 찾기", "△ABE와 △BCF에서 AB = BC, ∠ABE = ∠BCF = 90°, BE = CF → △ABE ≡ △BCF (SAS 합동)"], ["대응각을 이용해 ∠x 구하기", mode === "BFC" ? "∠BFC = ∠AEB = 180° − (90° + " + a + "°) = " + (90 - a) + "°" : "∠FBC = ∠EAB = " + a + "°"]] };
  }); }
  // 정삼각형 두 개 (B, C, D가 한 직선 위)
  function c_eqtri() { return retry(function () {
    var a = ri(3, 8) * 5, p = 36, t = Math.tan(a * D2R), q = p * t / (Math.sqrt(3) / 2 - t / 2); if (q < 12 || q > 50) return null;
    var B = [0, 0], C = [p, 0], D = [p + q, 0], A = [p / 2, p * Math.sqrt(3) / 2], E = [p + q / 2, q * Math.sqrt(3) / 2], f = G.fig();
    f.poly([A, B, C]).poly([E, C, D]).seg(A, D).seg(B, E);
    [[A, "A", 90], [B, "B", 225], [C, "C", 270], [D, "D", 315], [E, "E", 60]].forEach(function (z) { f.name(z[0], z[1], { dir: z[2] }); });
    f.ang(E, B, C, a + "°");
    var mode = pick(["CAD", "ADC"]);
    if (mode === "CAD") f.ang(C, A, D, "x"); else f.ang(A, D, C, "x");
    var ans = mode === "CAD" ? a : 60 - a;
    return { pre: "그림에서 △ABC와 △ECD는 정삼각형이고 세 점 B, C, D는 한 직선 위에 있다. ∠EBC = " + a + "°일 때, ", what: "∠x의 크기", fig: f.render({ w: 76 }), ans: ans, u: "°",
      errs: mode === "CAD" ? [60 - a, 2 * a, 60 + a, 120 - a] : [a, 60 + a, 120 - a, 30],
      s: "△ACD와 △BCE에서 AC = BC, CD = CE, ∠ACD = ∠BCE = 60° + ∠ACE = 120°이므로 △ACD ≡ △BCE (SAS 합동)<br>" + (mode === "CAD" ? "∠x = ∠CAD = ∠CBE = " + a + "°" : "∠BEC = 180° − (120° + " + a + "°) = " + (60 - a) + "°이므로 ∠x = ∠ADC = ∠BEC = " + (60 - a) + "°"),
      steps: [["합동인 두 삼각형 찾기", "△ACD와 △BCE에서 AC = BC, CD = CE"], ["끼인각이 같음을 보이고 합동 조건 쓰기", "∠ACD = 60° + ∠ACE = ∠BCE (= 120°) → △ACD ≡ △BCE (SAS 합동)"], ["∠x의 크기 구하기", mode === "CAD" ? "∠x = ∠CAD = ∠CBE = " + a + "°" : "∠x = ∠ADC = ∠BEC = 180° − (120° + " + a + "°) = " + (60 - a) + "°"]] };
  }); }
  // 합동 조건 이름 (문제지용 글자 답)
  function c_which() { return retry(function () {
    var k = pick(["SSS", "SAS", "ASA", "ASA2", "SSA", "AAA"]);
    var t = { SSS: "AB = DE, BC = EF, CA = FD", SAS: pick(["AB = DE, BC = EF, ∠B = ∠E", "AC = DF, AB = DE, ∠A = ∠D", "BC = EF, CA = FD, ∠C = ∠F"]), ASA: pick(["BC = EF, ∠B = ∠E, ∠C = ∠F", "AB = DE, ∠A = ∠D, ∠B = ∠E"]),
      ASA2: pick(["AB = DE, ∠A = ∠D, ∠C = ∠F", "BC = EF, ∠A = ∠D, ∠B = ∠E"]), SSA: pick(["AB = DE, BC = EF, ∠A = ∠D", "AC = DF, BC = EF, ∠A = ∠D"]), AAA: "∠A = ∠D, ∠B = ∠E, ∠C = ∠F" }[k];
    var ans = { SSS: "SSS 합동", SAS: "SAS 합동", ASA: "ASA 합동", ASA2: "ASA 합동", SSA: "합동이라고 할 수 없다", AAA: "합동이라고 할 수 없다" }[k];
    var why = { SSS: "세 쌍의 대응변의 길이가 각각 같아요.", SAS: "두 쌍의 대응변의 길이가 같고, 그 끼인각의 크기가 같아요.", ASA: "한 쌍의 대응변의 길이가 같고, 그 양 끝 각의 크기가 각각 같아요.",
      ASA2: "나머지 한 각도 같으므로(세 각의 합 180°) 한 변과 그 양 끝 각이 같아요.", SSA: "같은 각이 두 변의 끼인각이 아니라서 모양이 하나로 정해지지 않아요.", AAA: "세 각만 같으면 크기가 다를 수 있어요." }[k];
    return { str: 1, pre: "△ABC와 △DEF에서 " + t + "일 때, ", what: "두 삼각형의 합동 조건", fig: "", ansS: ans, ansW: ans === "합동이라고 할 수 없다" ? "×" : ans, s: why, k: k, cond: t,
      wq: "△ABC와 △DEF에서 " + t + "일 때, 두 삼각형이 합동이면 합동 조건을 쓰고, 합동이라고 할 수 없으면 ×를 쓰세요." };
  }); }
  // 세 변의 길이로 삼각형을 만들 수 있는지 (문제지용 글자 답)
  function c_can() { return retry(function () {
    var a = ri(2, 9), b = ri(a, 12), c = pick([ri(b, a + b - 1), a + b, a + b + ri(1, 3)]); if (c < b) return null;
    var ok = c < a + b;
    return { str: 1, wq: "세 변의 길이가 " + a + " cm, " + b + " cm, " + c + " cm인 삼각형을 만들 수 있으면 ○, 만들 수 없으면 ×를 쓰세요.", pre: "", what: "", fig: "", ansS: ok ? "○" : "×",
      s: "가장 긴 변 " + c + jo(c, "과") + " 나머지 두 변의 합 " + a + " + " + b + " = " + (a + b) + jo(a + b, "을") + " 비교해요: " + c + (ok ? " &lt; " : c === a + b ? " = " : " &gt; ") + (a + b) + (ok ? " → 만들 수 있어요." : " → 만들 수 없어요.") };
  }); }

  /* =================================================================
     평면도형의 성질
     ================================================================= */
  // 다각형의 대각선
  function p_diag() { return retry(function () {
    var n = ri(5, 13), D = n * (n - 3) / 2, mode = pick(["all", "one", "rev", "rev2"]);
    if (mode === "all") return { pre: "", what: gon(n) + "의 대각선의 개수", fig: "", ans: D, u: "개", errs: [n * (n - 3), n * (n - 1) / 2, D + n, n - 3],
      s: "한 꼭짓점에서 그을 수 있는 대각선은 " + (n - 3) + "개이고, 대각선 하나를 두 번씩 세었으므로 " + FE(n + " × " + (n - 3), 2) + " = " + D + "(개)" };
    if (mode === "one") return { pre: gon(n) + "의 한 꼭짓점에서 그을 수 있는 대각선의 개수를 a, 이때 생기는 삼각형의 개수를 b라 할 때, ", what: "a + b의 값", fig: "", ans: 2 * n - 5, u: "",
      errs: [2 * n - 4, 2 * n - 6, 2 * n - 3, n - 3 + n], s: "a = " + n + " − 3 = " + (n - 3) + ", b = " + n + " − 2 = " + (n - 2) + " → a + b = " + (2 * n - 5) };
    if (mode === "rev") return { str: 1, pre: "대각선의 개수가 " + D + "개인 다각형이 있다. ", what: "이 다각형의 이름", what2: "이 다각형은", fig: "", ansS: gon(n), wrongS: [gon(n + 1), gon(n - 1), gon(n + 2), gon(n + 3), gon(n - 2)].filter(function (_, i) { return n - 2 >= 3 || i !== 4; }),
      s: FE("n(n − 3)", 2) + " = " + D + " → n(n − 3) = " + 2 * D + " = " + n + " × " + (n - 3) + " → n = " + n + ", " + gon(n) };
    var k = n - 3;
    return { pre: "한 꼭짓점에서 그을 수 있는 대각선의 개수가 " + k + "개인 다각형이 있다. ", what: "이 다각형의 대각선의 개수", fig: "", ans: D, u: "개", errs: [k * (k + 3), (k + 3) * (k + 2) / 2, k * k, D + k],
      s: "n − 3 = " + k + "에서 n = " + n + "이므로 " + gon(n) + "의 대각선은 " + FE(n + " × " + k, 2) + " = " + D + "(개)" };
  }); }
  // 다각형의 내각과 외각
  function p_sum() { return retry(function () {
    var mode = pick(["sum", "reg", "ext", "revsum", "revext", "ratio"]), n = ri(5, 12);
    if (mode === "sum") return { pre: "", what: gon(n) + "의 내각의 크기의 합", fig: "", ans: 180 * (n - 2), u: "°", errs: [180 * n, 180 * (n - 3), 180 * (n - 1), 360 * (n - 2)],
      s: gon(n) + "은 한 꼭짓점에서 대각선을 그어 삼각형 " + (n - 2) + "개로 나눌 수 있으므로 180° × " + (n - 2) + " = " + 180 * (n - 2) + "°" };
    if (mode === "reg") { if (360 % n) return null; return { pre: "", what: "정" + gon(n) + "의 한 내각의 크기", fig: "", ans: 180 - 360 / n, u: "°", errs: [360 / n, 180 * (n - 2), 180 - 180 / n === Math.round(180 - 180 / n) ? 180 - 180 / n : 180 - 360 / n + 10, 180 * n / (n - 2) === Math.round(180 * n / (n - 2)) ? 180 * n / (n - 2) : 180 - 360 / n - 10],
      s: "내각의 크기의 합 180° × " + (n - 2) + " = " + 180 * (n - 2) + "°를 " + n + jo(n, "으로") + " 나누면 " + (180 - 360 / n) + "°" }; }
    if (mode === "ext") { if (360 % n) return null; return { pre: "", what: "정" + gon(n) + "의 한 외각의 크기", fig: "", ans: 360 / n, u: "°", errs: [180 - 360 / n, 180 / n === Math.round(180 / n) ? 180 / n : 360 / n + 10, 360 / (n - 2) === Math.round(360 / (n - 2)) ? 360 / (n - 2) : 360 / n + 5, 360 / n - 5],
      s: "외각의 크기의 합은 항상 360°이므로 360° ÷ " + n + " = " + 360 / n + "°" }; }
    if (mode === "revsum") return { str: 1, pre: "내각의 크기의 합이 " + 180 * (n - 2) + "°인 다각형이 있다. ", what: "이 다각형의 이름", fig: "", ansS: gon(n), wrongS: [gon(n - 2), gon(n - 1), gon(n + 1), gon(n + 2)],
      s: "180° × (n − 2) = " + 180 * (n - 2) + "° → n − 2 = " + (n - 2) + " → n = " + n };
    if (mode === "revext") { if (360 % n) return null; return { str: 1, pre: "한 외각의 크기가 " + 360 / n + "°인 정다각형이 있다. ", what: "이 정다각형의 이름", fig: "", ansS: "정" + gon(n), wrongS: ["정" + gon(n - 1), "정" + gon(n + 1), "정" + gon(n + 2), "정" + gon(n - 2)],
      s: "정다각형의 외각의 크기의 합은 360°이므로 360° ÷ " + 360 / n + "° = " + n + " → 정" + gon(n) }; }
    // 한 내각 : 한 외각 = p : q
    if (360 % n) return null; var inn = 180 - 360 / n, ext = 360 / n, g = gcd(inn, ext);
    return { str: 1, pre: "한 내각의 크기와 한 외각의 크기의 비가 " + inn / g + " : " + ext / g + "인 정다각형이 있다. ", what: "이 정다각형의 이름", fig: "", ansS: "정" + gon(n), wrongS: ["정" + gon(n - 1), "정" + gon(n + 1), "정" + gon(n + 2), "정" + gon(n - 2)],
      s: "한 외각의 크기는 180° × " + FE(ext / g, inn / g + ext / g) + " = " + ext + "°이므로 360° ÷ " + ext + "° = " + n + " → 정" + gon(n) };
  }); }
  // 삼각형의 세 내각 (식)
  function triFig(A, B, C, nm) { // 내각 A, B, C (도)로 삼각형: B 왼쪽 아래, C 오른쪽 아래, A 위
    var P = angPoly([B, C, A]); if (!P) return null;
    return { B: P[0], C: P[1], A: P[2] };
  }
  function p_tri() { return retry(function () {
    var x = ri(10, 40), k = [ri(1, 3), ri(1, 4), 1], c = [ri(-20, 30), ri(-20, 30), 0];
    if (pick([0, 1])) { k[2] = ri(1, 2); }
    c[2] = 180 - k[0] * x - c[0] - k[1] * x - c[1] - k[2] * x;
    var A = k[0] * x + c[0], B = k[1] * x + c[1], C = k[2] * x + c[2]; if ([A, B, C].some(function (v) { return v < 40 || v > 110; }) || Math.abs(c[2]) > 40) return null;
    var T = triFig(A, B, C); if (!T) return null;
    var f = G.fig(); f.poly([T.A, T.B, T.C]).name(T.A, "A").name(T.B, "B").name(T.C, "C");
    f.ang(T.B, T.A, T.C, exf(k[0], c[0])).ang(T.A, T.B, T.C, exf(k[1], c[1])).ang(T.A, T.C, T.B, exf(k[2], c[2]));
    var K = sum(k), Cs = sum(c);
    return { pre: "그림의 △ABC에서 ", what: "x의 값", fig: f.render({ w: 96 }), ans: x, u: "", x: 1, errs: [Q(360 - Cs, K), Q(90 - Cs, K), x + 5, x - 5, Q(180 + Cs, K)],
      s: "삼각형의 세 내각의 크기의 합은 180°이므로 " + exs(k[0], c[0]) + " + " + exs(k[1], c[1]) + " + " + exs(k[2], c[2]) + " = 180° → " + ex(K, Cs) + " = 180 → " + lsolve(K, Cs, 0, 180) };
  }); }
  // 삼각형의 외각
  function p_ext() { return retry(function () {
    var mode = pick(["num", "num", "expr"]);
    if (mode === "num") {
      var A = ri(7, 18) * 5, B = ri(7, 14) * 5, C = 180 - A - B; if (C < 30 || C > 110) return null;
      var T = triFig(A, B, C); if (!T) return null;
      var Dp = G.add(T.C, G.mul(G.unit(G.sub(T.C, T.B)), 18)), f = G.fig();
      f.poly([T.A, T.B, T.C]).seg(T.C, Dp).name(T.A, "A").name(T.B, "B").name(T.C, "C", { dir: 270 }).name(Dp, "D", { dir: 270 });
      var ask = pick(["ext", "in"]);
      if (ask === "ext") { f.ang(T.B, T.A, T.C, A + "°").ang(T.A, T.B, T.C, B + "°").ang(T.A, T.C, Dp, "x");
        return { pre: "그림의 △ABC에서 ", what: "∠x의 크기", fig: f.render({ w: 74 }), ans: A + B, u: "°", errs: [C, 180 - A, 180 - B, A + B + 10 < 180 ? A + B + 10 : A + B - 20],
          s: "삼각형의 한 외각의 크기는 이웃하지 않는 두 내각의 크기의 합과 같으므로 ∠x = " + A + "° + " + B + "° = " + (A + B) + "°" }; }
      f.ang(T.B, T.A, T.C, "x").ang(T.A, T.B, T.C, B + "°").ang(T.A, T.C, Dp, (A + B) + "°");
      return { pre: "그림의 △ABC에서 ", what: "∠x의 크기", fig: f.render({ w: 74 }), ans: A, u: "°", errs: [A + 2 * B < 180 ? A + 2 * B : C, 180 - A - B + 10, C, A + B + B < 180 ? A + B + B : A + 10],
        s: "(외각) = (이웃하지 않는 두 내각의 합)이므로 " + (A + B) + "° = ∠x + " + B + "° → ∠x = " + A + "°" };
    }
    var x = ri(10, 35), a = ri(1, 3), b = ri(-15, 25), c2 = ri(1, 3), d = ri(-15, 25), e1 = ri(2, 5);
    var Aa = a * x + b, Bb = c2 * x + d, ext = Aa + Bb, f2 = ext - e1 * x; if (Aa < 30 || Bb < 30 || ext > 160 || e1 === a + c2 || Math.abs(f2) > 50) return null;
    var T2 = triFig(Aa, Bb, 180 - ext); if (!T2) return null;
    var D2 = G.add(T2.C, G.mul(G.unit(G.sub(T2.C, T2.B)), 18)), g = G.fig();
    g.poly([T2.A, T2.B, T2.C]).seg(T2.C, D2).name(T2.A, "A").name(T2.B, "B").name(T2.C, "C", { dir: 270 }).name(D2, "D", { dir: 270 });
    g.ang(T2.B, T2.A, T2.C, exf(a, b)).ang(T2.A, T2.B, T2.C, exf(c2, d)).ang(T2.A, T2.C, D2, exf(e1, f2));
    return { pre: "그림의 △ABC에서 ", what: "x의 값", fig: g.render({ w: 74 }), ans: x, u: "", x: 1, errs: [Q(180 - b - d - f2, a + c2 + e1), Q(b + d - f2, e1 + a + c2), x + 5, x - 5],
      s: "(외각) = (이웃하지 않는 두 내각의 합): " + ex(e1, f2) + " = (" + ex(a, b) + ") + (" + ex(c2, d) + ") → " + lsolve(e1, f2, a + c2, b + d) };
  }); }
  // 다각형의 내각 (하나가 x)
  function p_poly() { return retry(function () {
    var n = ri(4, 6), lo = n === 4 ? 60 : n === 5 ? 80 : 95, hi = n === 4 ? 130 : n === 5 ? 140 : 150, angs = intAngles(n, lo, hi, 5); if (!angs) return null;
    var P = angPoly(angs); if (!P) return null;
    var hid = ri(0, n - 1), f = G.fig(), cen = G.centroid(P); f.poly(P);
    P.forEach(function (p, i) { f.ang(P[(i + n - 1) % n], p, P[(i + 1) % n], i === hid ? "x" : angs[i] + "°", { r: 7 }); });
    var tot = 180 * (n - 2), giv = angs.filter(function (_, i) { return i !== hid; });
    return { pre: "그림의 " + gon(n) + "에서 ", what: "∠x의 크기", fig: f.render({ w: 72 }), ans: angs[hid], u: "°", errs: [angs[hid] + 180 <= 179 ? angs[hid] + 180 : 360 - angs[hid], 360 - sum(giv) > 0 ? 360 - sum(giv) : angs[hid] + 10, angs[hid] + 10, angs[hid] - 10, 180 * (n - 1) - sum(giv) < 180 ? 180 * (n - 1) - sum(giv) : angs[hid] + 20],
      s: gon(n) + "의 내각의 크기의 합은 180° × " + (n - 2) + " = " + tot + "°이므로 ∠x = " + tot + "° − (" + giv.join("° + ") + "°) = " + angs[hid] + "°" };
  }); }
  // 다각형의 외각 (하나가 x, 한 꼭짓점은 내각으로 줄 수도 있어요)
  function p_extpoly() { return retry(function () {
    var n = ri(4, 5), angs = intAngles(n, n === 4 ? 65 : 85, n === 4 ? 125 : 140, 5); if (!angs) return null;
    var P = angPoly(angs); if (!P) return null;
    var hid = ri(0, n - 1), inner = pick([-1, -1, (hid + ri(1, n - 1)) % n]), f = G.fig(); f.poly(P);
    var ex_ = angs.map(function (a) { return 180 - a; });
    P.forEach(function (p, i) {
      var prev = P[(i + n - 1) % n], nx = P[(i + 1) % n], E = G.add(p, G.mul(G.unit(G.sub(p, prev)), 13));
      if (i === inner) { f.ang(prev, p, nx, angs[i] + "°", { r: 7 }); return; }
      f.seg(p, E).ang(E, p, nx, i === hid ? "x" : ex_[i] + "°", { r: 6 });
    });
    var giv = ex_.filter(function (_, i) { return i !== hid; });
    return { pre: "그림의 " + gon(n) + "에서 ", what: "∠x의 크기", fig: f.render({ w: 76 }), ans: ex_[hid], u: "°", errs: [angs[hid], 180 * (n - 2) - (sum(angs) - angs[hid]) === angs[hid] ? ex_[hid] + 10 : 0, ex_[hid] + 10, ex_[hid] - 5, inner >= 0 ? 360 - (sum(giv) - ex_[inner] + angs[inner]) : ex_[hid] + 20].filter(function (v) { return v > 0 && v < 180; }),
      s: "다각형의 외각의 크기의 합은 360°예요." + (inner >= 0 ? " 내각이 " + angs[inner] + "°인 꼭짓점의 외각은 180° − " + angs[inner] + "° = " + ex_[inner] + "°이므로" : "") + " ∠x = 360° − (" + giv.join("° + ") + "°) = " + ex_[hid] + "°" };
  }); }
  // 오목한 사각형(부메랑): ∠BDC = ∠A + ∠ABD + ∠ACD
  function p_dart() { return retry(function () {
    var a = ri(6, 14) * 5, B = ri(8, 16) * 5, C = 180 - a - B; if (C < 40) return null;
    var b = ri(3, B / 5 - 3) * 5, c = ri(3, C / 5 - 3) * 5; if (b < 15 || c < 15) return null;
    var T = triFig(a, B, C); if (!T) return null;
    // B에서 BA와 b만큼, C에서 CA와 c만큼 안쪽으로 그은 반직선의 교점 D
    var dB = G.heading(T.B, T.A) - b, dC = G.heading(T.C, T.A) + c, D = G.inter(T.B, G.add(T.B, G.dir(dB)), T.C, G.add(T.C, G.dir(dC)));
    if (!D || D[1] < 4) return null;
    var x = a + b + c, f = G.fig(), mode = pick(["x", "x", "b"]);
    f.seg(T.A, T.B).seg(T.A, T.C).seg(T.B, D).seg(D, T.C).name(T.A, "A").name(T.B, "B", { dir: 225 }).name(T.C, "C", { dir: 315 }).name(D, "D", { dir: G.heading(D, T.A) + 25 });
    if (mode === "x") { f.ang(T.B, T.A, T.C, a + "°").ang(T.A, T.B, D, b + "°").ang(T.A, T.C, D, c + "°").ang(T.B, D, T.C, "x");
      return { pre: "그림에서 ", what: "∠x의 크기", fig: f.render({ w: 84 }), ans: x, u: "°", errs: [180 - a, 360 - x, a + b + c - 20, 180 - b - c, b + c],
        s: "BC를 그으면 △DBC에서 ∠x = 180° − (∠DBC + ∠DCB), △ABC에서 ∠DBC + ∠DCB = 180° − " + a + "° − " + b + "° − " + c + "°이므로 ∠x = " + a + "° + " + b + "° + " + c + "° = " + x + "°",
        steps: [["보조선 BC를 긋고 △ABC의 내각의 합 이용하기", "∠DBC + ∠DCB = 180° − (" + a + "° + " + b + "° + " + c + "°) = " + (180 - x) + "°"], ["△DBC에서 ∠x 구하기", "∠x = 180° − " + (180 - x) + "° = " + x + "°"]] };
    }
    f.ang(T.B, T.A, T.C, a + "°").ang(T.A, T.B, D, "x").ang(T.A, T.C, D, c + "°").ang(T.B, D, T.C, x + "°");
    return { pre: "그림에서 ", what: "∠x의 크기", fig: f.render({ w: 84 }), ans: b, u: "°", errs: [x - a, x - c, 180 - x, b + 10, a + c - b > 0 && a + c - b < 180 ? a + c - b : b + 15],
      s: "∠BDC = ∠A + ∠ABD + ∠ACD이므로 " + x + "° = " + a + "° + ∠x + " + c + "° → ∠x = " + b + "°" };
  }); }
  // 별 모양: 다섯 꼭지각의 합은 180°
  function p_star() { return retry(function () {
    var q = intAngles(5, 100, 120, 5); if (!q) return null;
    for (var i = 0; i < 5; i++) if (q[i] + q[(i + 1) % 5] < 210) return null;
    var Pn = angPoly(q, 1); if (!Pn) return null;
    var L = function (i) { i = (i + 5) % 5; return [Pn[i], Pn[(i + 1) % 5]]; }, T = [];
    for (var j = 0; j < 5; j++) { var l1 = L(j - 1), l2 = L(j + 1); T.push(G.inter(l1[0], l1[1], l2[0], l2[1])); }
    var tip = q.map(function (_, j) { return q[j] + q[(j + 1) % 5] - 180; }), f = G.fig(), hid = ri(0, 4), mode = pick(["x", "x", "x", "sum"]);
    for (var k = 0; k < 5; k++) f.seg(T[(k + 4) % 5], T[(k + 1) % 5]);
    var nm = "abcde";
    for (var t = 0; t < 5; t++) f.ang(Pn[t], T[t], Pn[(t + 1) % 5], mode === "sum" ? nm[t] : t === hid ? "x" : tip[t] + "°", { r: 7, out: 1 });
    if (mode === "sum") return { pre: "그림에서 ", what: "∠a + ∠b + ∠c + ∠d + ∠e의 크기", fig: f.render({ w: 92 }), ans: 180, u: "°", errs: [360, 540, 270, 720],
      s: "별 모양의 다섯 꼭지각의 크기의 합은 삼각형의 외각의 성질을 이용하면 한 삼각형의 세 내각의 크기의 합과 같으므로 180°" };
    var giv = tip.filter(function (_, i) { return i !== hid; });
    return { pre: "그림에서 ", what: "∠x의 크기", fig: f.render({ w: 92 }), ans: tip[hid], u: "°", errs: [360 - sum(giv), 540 - sum(giv) < 180 ? 540 - sum(giv) : tip[hid] + 30, tip[hid] + 10, tip[hid] - 5].filter(function (v) { return v > 0 && v < 180; }),
      s: "별 모양의 다섯 꼭지각의 크기의 합은 180°이므로 ∠x = 180° − (" + giv.join("° + ") + "°) = " + tip[hid] + "°",
      steps: [["다섯 꼭지각의 크기의 합이 180°임을 설명하기", "삼각형의 외각의 성질로 네 꼭지각을 가운데 오각형 둘레의 한 삼각형으로 모으면, 다섯 꼭지각이 한 삼각형의 세 내각이 돼요. → 합은 180°"], ["∠x의 크기 구하기", "∠x = 180° − " + sum(giv) + "° = " + tip[hid] + "°"]] };
  }); }
  // 내각의 이등분선 (∠BIC = 90° + ∠A/2), 외각의 이등분선 (∠D = ∠A/2)
  function p_bis() { return retry(function () {
    var a = ri(10, 40) * 2, B = ri(15, 35) * 2, C = 180 - a - B; if (C < 30 || C % 2) return null;
    var T = triFig(a, B, C); if (!T) return null;
    var f = G.fig(), mode = pick(["in", "in", "out"]);
    f.poly([T.A, T.B, T.C]).name(T.A, "A").name(T.B, "B", { dir: 225 }).name(T.C, "C", { dir: 315 });
    var bisB = G.heading(T.B, T.C) + B / 2;
    if (mode === "in") {
      var I = G.inter(T.B, G.add(T.B, G.dir(bisB)), T.C, G.add(T.C, G.dir(G.heading(T.C, T.B) - C / 2)));
      f.seg(T.B, I).seg(T.C, I).name(I, "I", { dir: 90 }).ang(T.A, T.B, I, "", { n: 1, r: 9 }).ang(I, T.B, T.C, "", { n: 1, r: 9 }).ang(T.A, T.C, I, "", { n: 2, r: 8 }).ang(I, T.C, T.B, "", { n: 2, r: 8 });
      var askA = pick([0, 1]);
      f.ang(T.B, T.A, T.C, askA ? "x" : a + "°").ang(T.B, I, T.C, askA ? (90 + a / 2) + "°" : "x", { r: 6 });
      if (askA) return { pre: "그림의 △ABC에서 점 I는 ∠B와 ∠C의 이등분선의 교점이다. ", what: "∠x의 크기", fig: f.render({ w: 70 }), ans: a, u: "°", errs: [90 - a / 2 > 0 ? 180 - (90 + a / 2) : a + 10, a / 2, 2 * (90 + a / 2) - 180 + 20, a + 10],
        s: "∠IBC + ∠ICB = 180° − " + (90 + a / 2) + "° = " + (90 - a / 2) + "°이므로 ∠B + ∠C = 2 × " + (90 - a / 2) + "° = " + (180 - a) + "° → ∠x = 180° − " + (180 - a) + "° = " + a + "°" };
      return { pre: "그림의 △ABC에서 점 I는 ∠B와 ∠C의 이등분선의 교점이다. ", what: "∠x의 크기", fig: f.render({ w: 70 }), ans: 90 + a / 2, u: "°", errs: [180 - a, 90 + a < 180 ? 90 + a : 90 - a / 2, 180 - a / 2, 90 - a / 2],
        s: "∠B + ∠C = 180° − " + a + "° = " + (180 - a) + "°이므로 ∠IBC + ∠ICB = " + (90 - a / 2) + "°. ∠x = 180° − " + (90 - a / 2) + "° = " + (90 + a / 2) + "°",
        steps: [["∠IBC + ∠ICB 구하기", "∠B + ∠C = 180° − " + a + "° = " + (180 - a) + "°이므로 ∠IBC + ∠ICB = " + FE(1, 2) + " × " + (180 - a) + "° = " + (90 - a / 2) + "°"], ["△IBC에서 ∠x 구하기", "∠x = 180° − " + (90 - a / 2) + "° = " + (90 + a / 2) + "°"]] };
    }
    var E = G.add(T.C, G.mul(G.unit(G.sub(T.C, T.B)), 26)), extC = 180 - C, dC = G.heading(T.C, E) + extC / 2, Dp = G.inter(T.B, G.add(T.B, G.dir(bisB)), T.C, G.add(T.C, G.dir(dC)));
    if (!Dp || Dp[0] > E[0] + 30 || Dp[1] > 70) return null;
    f.seg(T.C, E).seg(T.B, Dp).seg(T.C, Dp).name(Dp, "D", { dir: 45 }).name(E, "E", { dir: 270 }).ang(T.A, T.B, Dp, "", { n: 1, r: 12 }).ang(Dp, T.B, T.C, "", { n: 1, r: 12 }).ang(T.A, T.C, Dp, "", { n: 2, r: 6 }).ang(Dp, T.C, E, "", { n: 2, r: 6 });
    f.ang(T.B, T.A, T.C, a + "°").ang(T.B, Dp, T.C, "x", { r: 9 });
    return { pre: "그림의 △ABC에서 ∠B의 이등분선과 ∠C의 외각의 이등분선의 교점을 D라 하자. ", what: "∠x의 크기", fig: f.render({ w: 80 }), ans: a / 2, u: "°", errs: [a, 90 - a / 2, 90 + a / 2, a / 2 + 10, 2 * a < 180 ? 2 * a : a + 5],
      s: "△ABC에서 ∠ACE = ∠A + ∠ABC이므로 ∠DCE = " + FE(1, 2) + "∠A + ∠DBC. △DBC에서 ∠DCE = ∠x + ∠DBC → ∠x = " + FE(1, 2) + "∠A = " + a / 2 + "°",
      steps: [["△ABC의 외각의 성질로 식 세우기", "∠ACE = ∠A + ∠ABC → 2∠DCE = " + a + "° + 2∠DBC → ∠DCE = " + a / 2 + "° + ∠DBC"], ["△DBC의 외각의 성질로 식 세우기", "∠DCE = ∠x + ∠DBC"], ["∠x의 크기 구하기", "∠x = " + a / 2 + "°"]] };
  }); }
  // 부채꼴: 중심각과 호의 길이·넓이의 비례
  function p_arc() { return retry(function () {
    var a1 = ri(4, 10) * 10, a2 = ri(4, 12) * 10; if (a1 === a2 || a1 + a2 > 260) return null;
    var l1 = ri(2, 12), l2q = Q(l1 * a2, a1); if (l2q[1] !== 1 || l2q[0] > 60) return null;
    var l2 = l2q[0], O = [0, 0], R = 26, s1 = ri(10, 40), s2 = s1 + a1 + ri(30, 360 - a1 - a2 - 30 > 30 ? 360 - a1 - a2 - 30 : 30);
    if (s2 + a2 > s1 + 330) return null;
    var A = G.polar(O, R, s1), B = G.polar(O, R, s1 + a1), C = G.polar(O, R, s2), D = G.polar(O, R, s2 + a2), f = G.fig();
    var kind = pick(["길이", "넓이"]), uu = kind === "길이" ? " cm" : " cm²", mode = pick(["len", "ang"]);
    f.circle(O, R).seg(O, A).seg(O, B).seg(O, C).seg(O, D).dot(O).name(O, "O", { dir: s1 + a1 / 2 + 180 }).name(A, "A", { from: O }).name(B, "B", { from: O }).name(C, "C", { from: O }).name(D, "D", { from: O });
    if (kind === "넓이") { f.sector(O, R, s1, s1 + a1, { fill: "#e8eef6", stroke: false }).sector(O, R, s2, s2 + a2, { fill: "#e8eef6", stroke: false }); }
    f.ang(A, O, B, a1 + "°", { r: 6 });
    // data-k: 어느 호(부채꼴)의 글자인지 (검산기가 읽어요)
    if (mode === "len") { f.ang(C, O, D, a2 + "°", { r: 6 }); f.text(G.polar(O, R + 6.5, s1 + a1 / 2), l1 + uu, { k: "AB" }); f.text(G.polar(O, R + 6.5, s2 + a2 / 2), "x" + uu, { k: "CD" }); }
    else { f.ang(C, O, D, "x°", { r: 6 }); f.text(G.polar(O, R + 6.5, s1 + a1 / 2), l1 + uu, { k: "AB" }); f.text(G.polar(O, R + 6.5, s2 + a2 / 2), l2 + uu, { k: "CD" }); }
    var what = kind === "길이" ? "호" : "부채꼴";
    var pre = kind === "길이" ? "그림의 원 O에서 " : "그림의 원 O에서 색칠한 두 부채꼴 AOB, COD의 넓이가 그림과 같을 때, ";
    if (mode === "len") return { pre: pre, what: "x의 값", fig: f.render({ w: 66 }), ans: l2, u: "", x: 1, errs: [Q(l1 * a1, a2), l2 + l1, a2 - a1 + l1 > 0 ? a2 - a1 + l1 : l2 + 2, l2 * 2],
      s: (kind === "길이" ? "호의 길이" : "부채꼴의 넓이") + "는 중심각의 크기에 정비례하므로 " + a1 + " : " + a2 + " = " + l1 + " : x → x = " + l2 };
    return { pre: pre, what: "x의 값", fig: f.render({ w: 66 }), ans: a2, u: "", x: 1, errs: [Q(a1 * l1, l2), a1 + l2 - l1, a2 + 10, a2 - 10, a1 * l2],
      s: (kind === "길이" ? "호의 길이" : "부채꼴의 넓이") + "는 중심각의 크기에 정비례하므로 " + a1 + " : x = " + l1 + " : " + l2 + " → x = " + a2 };
  }); }
  // 부채꼴의 호의 길이와 넓이 (π)
  function sectorFig(r, th, labR, labA) {
    var O = [0, 0], st = 90 - th / 2 + ri(-20, 20), A = G.polar(O, r, st), B = G.polar(O, r, st + th), f = G.fig();
    f.sector(O, r, st, st + th, { fill: "#e8eef6" }).dot(O);
    if (labA) f.ang(A, O, B, labA, { r: 6, big: th > 180 });
    if (labR) f.side(O, A, labR, { away: B });
    return f;
  }
  function p_sector() { return retry(function () {
    var r = ri(2, 12), th = pick([30, 40, 45, 60, 72, 90, 120, 135, 144, 150, 180, 210, 240, 270, 300]), mode = pick(["len", "area", "len", "area", "rl", "ang", "peri"]);
    var Lq = Q(2 * r * th, 360), Sq = Q(r * r * th, 360);
    if (mode === "len") { if (Lq[1] > 3) return null; var f = sectorFig(14, th, r + " cm", th + "°");
      return { pre: "그림과 같이 반지름의 길이가 " + r + " cm이고 중심각의 크기가 " + th + "°인 부채꼴의 ", what: "호의 길이", fig: f.render({ w: 44 }), ans: Lq, u: " cm", pi: 1, errs: [Sq, Q(r * th, 360), [2 * Lq[0], Lq[1]], Q(2 * r * (360 - th), 360)],
        s: "2π × " + r + " × " + FE(th, 360) + " = " + piS(Lq, " (cm)") }; }
    if (mode === "area") { if (Sq[1] > 3) return null; var g = sectorFig(14, th, r + " cm", th + "°");
      return { pre: "그림과 같이 반지름의 길이가 " + r + " cm이고 중심각의 크기가 " + th + "°인 부채꼴의 ", what: "넓이", fig: g.render({ w: 44 }), ans: Sq, u: " cm²", pi: 1, errs: [Lq, Q(2 * r * r * th, 360), Q(r * th, 360), Q(r * r * (360 - th), 360)],
        s: "π × " + r + "² × " + FE(th, 360) + " = " + piS(Sq, " (cm²)") }; }
    if (mode === "rl") { // 반지름과 호의 길이로 넓이: S = rl/2
      if (Lq[1] !== 1) return null; var S2 = Q(r * Lq[0], 2);
      return { pre: "반지름의 길이가 " + r + " cm, 호의 길이가 " + piS(Lq, " cm") + "인 부채꼴의 ", what: "넓이", fig: "", ans: S2, u: " cm²", pi: 1, errs: [r * Lq[0], [Lq[0] * r * r, 2], Q(r * r * Lq[0], 2 * r) === S2 ? r * Lq[0] + 1 : Q(r * Lq[0] * 2, 1), S2[0] + r],
        s: "(부채꼴의 넓이) = " + FE(1, 2) + " × (반지름) × (호의 길이) = " + FE(1, 2) + " × " + r + " × " + piS(Lq) + " = " + piS(S2, " (cm²)") }; }
    if (mode === "ang") { if (Lq[1] !== 1) return null;
      return { pre: "반지름의 길이가 " + r + " cm, 호의 길이가 " + piS(Lq, " cm") + "인 부채꼴의 ", what: "중심각의 크기", fig: "", ans: th, u: "°", errs: [360 - th, th / 2 === Math.round(th / 2) ? th / 2 : th + 15, 2 * th < 360 ? 2 * th : th - 20, Math.round(360 * Lq[0] / (r * r)) === 360 * Lq[0] / (r * r) && 360 * Lq[0] / (r * r) !== th ? 360 * Lq[0] / (r * r) : th + 30],
        s: "2π × " + r + " × " + FE("x", 360) + " = " + piS(Lq) + " → x = " + th + " → 중심각의 크기는 " + th + "°" }; }
    // 둘레 = 2r + 호 (글자 답)
    if (Lq[1] !== 1 || th === 180) return null; var h = sectorFig(14, th, r + " cm", th + "°"), Ls = piS(Lq);
    return { str: 1, pre: "그림과 같이 반지름의 길이가 " + r + " cm이고 중심각의 크기가 " + th + "°인 부채꼴의 ", what: "둘레의 길이", fig: h.render({ w: 44 }),
      ansS: "(" + 2 * r + " + " + Ls + ") cm", wrongS: ["(" + r + " + " + Ls + ") cm", Ls + " cm", "(" + 2 * r + " + " + piS([2 * Lq[0], 1]) + ") cm", "(" + 2 * r + " + " + piS(Sq) + ") cm"].filter(function (s) { return s.indexOf("fr") < 0; }),
      s: "(둘레) = (반지름) × 2 + (호의 길이) = " + 2 * r + " + " + Ls + " (cm)" };
  }); }
  // 색칠한 부분의 넓이·둘레 (π가 섞인 답)
  function pm(c, p, u) { // c + pπ 또는 c − pπ, pπ − c
    var ps = piS(p); if (!c) return ps + u;
    if (c > 0) return "(" + c + " + " + ps + ")" + u;
    return "(" + ps + " − " + -c + ")" + u;
  }
  function pmn(c, p, u) { return "(" + c + " − " + piS(p) + ")" + u; } // c − pπ
  function p_shade() { return retry(function () {
    var kind = pick(["sqq", "leaf", "ring", "semi"]), f = G.fig();
    if (kind === "sqq") { // 정사각형 − 사분원
      var a = ri(2, 6) * 2, s = 30, A = [0, s], B = [0, 0], C = [s, 0], D = [s, s];
      f.poly([A, B, C, D], { fill: "#dfe6f0" }).sector(B, s, 0, 90, { fill: "#fff" }).poly([A, B, C, D]).side(B, C, a + " cm", { away: A });
      var area = pick([1, 0]);
      if (area) return { str: 1, pre: "그림과 같이 한 변의 길이가 " + a + " cm인 정사각형에서 한 꼭짓점을 중심으로 하는 사분원을 그렸을 때, ", what: "색칠한 부분의 넓이", fig: f.render({ w: 40 }),
        ansS: pmn(a * a, Q(a * a, 4), " cm²"), wrongS: [pmn(a * a, Q(a * a, 2), " cm²"), pmn(a * a, Q(a, 1), " cm²"), pm(-a * a, Q(a * a, 4), " cm²"), pmn(4 * a, Q(a * a, 4), " cm²"), pmn(a * a, Q(a * a, 1), " cm²")],
        s: "(정사각형) − (사분원) = " + a + "² − π × " + a + "² × " + FE(1, 4) + " = " + a * a + " − " + piS(Q(a * a, 4)) + " (cm²)" };
      return { str: 1, pre: "그림과 같이 한 변의 길이가 " + a + " cm인 정사각형에서 한 꼭짓점을 중심으로 하는 사분원을 그렸을 때, ", what: "색칠한 부분의 둘레의 길이", fig: f.render({ w: 40 }),
        ansS: pm(2 * a, Q(a, 2), " cm"), wrongS: [pm(4 * a, Q(a, 2), " cm"), pm(2 * a, Q(a, 1), " cm"), pm(2 * a, Q(a * a, 4), " cm"), pm(a, Q(a, 2), " cm")],
        s: "정사각형의 두 변 " + a + " × 2 = " + 2 * a + " (cm)와 사분원의 호 2π × " + a + " × " + FE(1, 4) + " = " + piS(Q(a, 2)) + " (cm)의 합" };
    }
    if (kind === "leaf") { // 정사각형 안의 두 사분원이 겹친 잎 모양
      var b = ri(2, 6) * 2, t = 30, A2 = [0, t], B2 = [0, 0], C2 = [t, 0], D2 = [t, t];
      f.poly([A2, B2, C2, D2]).sector(B2, t, 0, 90, { fill: "#dfe6f0", stroke: false }).sector(D2, t, 180, 270, { fill: "#fff", stroke: false });
      // 겹친 부분만 칠해요: 두 사분원의 교집합 = 잎 (B 중심 사분원 안 ∩ D 중심 사분원 안)
      var leaf = []; for (var k = 0; k <= 16; k++) leaf.push(G.polar(B2, t, 90 * k / 16)); for (var k2 = 0; k2 <= 16; k2++) leaf.push(G.polar(D2, t, 270 - 90 * k2 / 16));
      f.poly([A2, B2, C2, D2], { fill: "#fff", stroke: false }).poly(leaf, { fill: "#dfe6f0", stroke: false }).arc(B2, t, 0, 90).arc(D2, t, 180, 270).poly([A2, B2, C2, D2]).side(B2, C2, b + " cm", { away: A2 });
      var area2 = pick([1, 0]);
      if (area2) return { str: 1, pre: "그림과 같이 한 변의 길이가 " + b + " cm인 정사각형에서 마주 보는 두 꼭짓점을 중심으로 하는 사분원을 각각 그렸을 때, ", what: "색칠한 부분의 넓이", fig: f.render({ w: 40 }),
        ansS: pm(-b * b, Q(b * b, 2), " cm²"), wrongS: [pmn(b * b, Q(b * b, 4), " cm²"), pm(-b * b, Q(b * b, 4), " cm²"), piS(Q(b * b, 2), " cm²"), pmn(2 * b * b, Q(b * b, 2), " cm²"), pm(-b * b, Q(b * b, 1), " cm²")],
        s: "(사분원 2개) − (정사각형) = 2 × " + piS(Q(b * b, 4)) + " − " + b * b + " = " + piS(Q(b * b, 2)) + " − " + b * b + " (cm²)" };
      return { str: 1, pre: "그림과 같이 한 변의 길이가 " + b + " cm인 정사각형에서 마주 보는 두 꼭짓점을 중심으로 하는 사분원을 각각 그렸을 때, ", what: "색칠한 부분의 둘레의 길이", fig: f.render({ w: 40 }),
        ansS: piS(b, " cm"), wrongS: [piS(Q(b, 2), " cm"), piS(2 * b, " cm"), pm(2 * b, Q(b, 1), " cm"), piS(Q(b * b, 2), " cm")],
        s: "사분원의 호 2개: 2 × (2π × " + b + " × " + FE(1, 4) + ") = " + piS(b) + " (cm)" };
    }
    if (kind === "ring") { // 부채꼴 띠
      var r1 = ri(2, 5), r2 = r1 + ri(2, 5), th = pick([60, 90, 120, 135, 150]), O = [0, 0], st = 90 - th / 2;
      var A3 = G.polar(O, 30, st), B3 = G.polar(O, 30, st + th), Cc = G.polar(O, 30 * r1 / r2, st), Dd = G.polar(O, 30 * r1 / r2, st + th);
      f.sector(O, 30, st, st + th, { fill: "#dfe6f0" }).sector(O, 30 * r1 / r2, st, st + th, { fill: "#fff" }).dot(O).ang(A3, O, B3, th + "°", { r: 5 }).side(O, Cc, r1 + " cm", { away: B3 }).side(Cc, A3, (r2 - r1) + " cm", { away: B3 });
      var Sring = Q((r2 * r2 - r1 * r1) * th, 360);
      if (Sring[1] > 2) return null;
      return { pre: "그림에서 색칠한 부분의 ", what: "넓이", fig: f.render({ w: 50 }), ans: Sring, u: " cm²", pi: 1, errs: [Q((r2 - r1) * (r2 - r1) * th, 360), Q(r2 * r2 * th, 360), Q((r2 * r2 - r1 * r1) * (360 - th), 360), Q(2 * (r2 - r1) * th, 360)],
        s: "(큰 부채꼴) − (작은 부채꼴) = π × " + r2 + "² × " + FE(th, 360) + " − π × " + r1 + "² × " + FE(th, 360) + " = " + piS(Sring, " (cm²)") };
    }
    // 반원 세 개: 큰 반원(지름 4r)에서 작은 반원 두 개(지름 2r)를 빼면 넓이 πr²... 둘레 4πr
    var r = ri(1, 6), s2 = 20, O2 = [0, 0];
    f.sector(O2, 2 * s2, 0, 180, { fill: "#dfe6f0" }).sector([-s2, 0], s2, 0, 180, { fill: "#fff" }).sector([s2, 0], s2, 0, 180, { fill: "#fff" }).arc(O2, 2 * s2, 0, 180).seg([-2 * s2, 0], [2 * s2, 0]).dot([-2 * s2, 0]).dot([0, 0]).dot([2 * s2, 0]).side([-2 * s2, 0], [0, 0], 2 * r + " cm", { away: [0, 30] }).side([0, 0], [2 * s2, 0], 2 * r + " cm", { away: [0, 30] });
    var ar = pick([1, 0]);
    if (ar) return { pre: "그림은 지름의 길이가 " + 4 * r + " cm인 반원 안에 지름의 길이가 " + 2 * r + " cm인 반원 두 개를 그린 것이다. ", what: "색칠한 부분의 넓이", fig: f.render({ w: 56 }), ans: r * r, u: " cm²", pi: 1, errs: [2 * r * r, Q(r * r, 2), 4 * r * r, 3 * r * r],
      s: "(큰 반원) − (작은 반원 2개) = " + FE(1, 2) + " × π × " + 2 * r + "² − 2 × " + FE(1, 2) + " × π × " + r + "² = " + piS(2 * r * r) + " − " + piS(r * r) + " = " + piS(r * r, " (cm²)") };
    return { pre: "그림은 지름의 길이가 " + 4 * r + " cm인 반원 안에 지름의 길이가 " + 2 * r + " cm인 반원 두 개를 그린 것이다. ", what: "색칠한 부분의 둘레의 길이", fig: f.render({ w: 56 }), ans: 4 * r, u: " cm", pi: 1, errs: [2 * r, 3 * r, 8 * r, 6 * r],
      s: "큰 반원의 호 " + FE(1, 2) + " × 2π × " + 2 * r + " = " + piS(2 * r) + "와 작은 반원의 호 2개 " + piS(2 * r) + "의 합 → " + piS(4 * r, " (cm)") };
  }); }

  /* =================================================================
     입체도형의 성질
     ================================================================= */
  function solidName(kind, n) { return kor(n) + "각" + kind; }
  function fev(kind, n) { return kind === "뿔" ? [n + 1, 2 * n, n + 1] : [n + 2, 3 * n, 2 * n]; } // 면, 모서리, 꼭짓점
  function s_count() { return retry(function () {
    var kind = pick(["기둥", "뿔", "뿔대"]), n = ri(3, 10), v = fev(kind, n), nm = solidName(kind, n), mode = pick(["sum", "sum", "revE", "revV"]);
    if (mode === "sum") {
      var form = pick([["a + b + c", v[0] + v[1] + v[2]], ["b − a", v[1] - v[0]], ["a + c − b", v[0] + v[2] - v[1]], ["b + c − a", v[1] + v[2] - v[0]]]);
      return { pre: nm + "의 면의 개수를 a, 모서리의 개수를 b, 꼭짓점의 개수를 c라 할 때, ", what: form[0] + "의 값", fig: "", ans: form[1], u: "",
        errs: [form[1] + 1, form[1] + 2, form[1] - 1, form[1] + n].filter(function (x) { return x !== form[1]; }), s: nm + "의 면은 " + v[0] + "개, 모서리는 " + v[1] + "개, 꼭짓점은 " + v[2] + "개이므로 " + form[0] + " = " + form[1] };
    }
    var fullK = kind === "기둥" ? "각기둥" : kind === "뿔" ? "각뿔" : "각뿔대";
    if (mode === "revE") return { pre: "모서리의 개수가 " + v[1] + "개인 " + fullK + "의 ", what: "면의 개수", fig: "", ans: v[0], u: "개",
      errs: [v[2], v[0] + 1, v[0] - 1, v[1] / 2], s: (kind === "뿔" ? "n각뿔의 모서리는 2n개이므로 n = " : "n" + fullK + "의 모서리는 3n개이므로 n = ") + n + ". " + nm + "의 면은 " + v[0] + "개" };
    return { pre: "꼭짓점의 개수가 " + v[2] + "개인 " + fullK + "의 ", what: "모서리의 개수", fig: "", ans: v[1], u: "개",
      errs: [v[0], v[1] + 2, 2 * v[2], v[1] - 2], s: (kind === "뿔" ? "n각뿔의 꼭짓점은 (n + 1)개이므로 n = " : "n" + fullK + "의 꼭짓점은 2n개이므로 n = ") + n + ". " + nm + "의 모서리는 " + v[1] + "개" };
  }); }
  var REG = { "정사면체": [4, 6, 4, 3, "정삼각형"], "정육면체": [6, 12, 8, 3, "정사각형"], "정팔면체": [8, 12, 6, 4, "정삼각형"], "정십이면체": [12, 30, 20, 3, "정오각형"], "정이십면체": [20, 30, 12, 5, "정삼각형"] };
  function s_reg() { return retry(function () {
    var names = Object.keys(REG), A = pick(names), B = pick(names); if (A === B) return null;
    var P = [["꼭짓점의 개수", 2], ["모서리의 개수", 1], ["면의 개수", 0], ["한 꼭짓점에 모인 면의 개수", 3]], p1 = pick(P), p2 = pick(P.slice(0, 3));
    var a = REG[A][p1[1]], b = REG[B][p2[1]];
    var sw = function (nm, k) { return REG[nm][k === 2 ? 0 : k === 0 ? 2 : 1]; }; // 면과 꼭짓점을 바꿔 생각한 실수
    return { pre: A + "의 " + p1[0] + "를 a, " + B + "의 " + p2[0] + "를 b라 할 때, ", what: "a + b의 값", fig: "", ans: a + b, u: "",
      errs: [sw(A, p1[1]) + b, a + sw(B, p2[1]), sw(A, p1[1]) + sw(B, p2[1]), a + b + 2], s: A + "의 " + p1[0] + "는 " + a + ", " + B + "의 " + p2[0] + "는 " + b + "이므로 a + b = " + (a + b) };
  }); }
  // 회전체: 회전축을 포함하는 평면으로 자른 단면의 넓이
  function axisFig(f, top) { f.seg([0, -5], [0, top + 6], { dash: 1, w: 0.8 }).text([0, top + 6], "l", { dy: -4 }); }
  function s_rotsec() { return retry(function () {
    var kind = pick(["rect", "tri", "trap", "semi"]), f = G.fig(), K = 4;
    if (kind === "rect") { var a = ri(2, 7), h = ri(3, 10); axisFig(f, h * K); f.poly([[0, 0], [a * K, 0], [a * K, h * K], [0, h * K]], { fill: "#eef2f7" }).side([0, 0], [a * K, 0], a + " cm", { away: [0, h * K], k: "w" }).side([a * K, 0], [a * K, h * K], h + " cm", { away: [0, 0], k: "h" });
      return { pre: "그림의 직사각형을 직선 l을 회전축으로 하여 1회전 시킬 때 생기는 입체도형을 회전축을 포함하는 평면으로 자른 ", what: "단면의 넓이", fig: f.render({ w: 34 }), ans: 2 * a * h, u: " cm²", errs: [a * h, 4 * a * h, 2 * a * h + 2 * a, a * a * h],
        s: "원기둥이 생기고, 단면은 가로 " + 2 * a + " cm, 세로 " + h + " cm인 직사각형이므로 넓이는 " + 2 * a + " × " + h + " = " + 2 * a * h + " (cm²)" }; }
    if (kind === "tri") { var b = ri(2, 8), h2 = ri(3, 10); axisFig(f, h2 * K); f.poly([[0, 0], [b * K, 0], [0, h2 * K]], { fill: "#eef2f7" }).side([0, 0], [b * K, 0], b + " cm", { away: [0, h2 * K], k: "w" }).ang([b * K, 0], [0, 0], [0, h2 * K], "", { right: 1 });
      f.text([0, h2 * K / 2], h2 + " cm", { dx: -3, anchor: "end", k: "h" });
      return { pre: "그림의 직각삼각형을 직선 l을 회전축으로 하여 1회전 시킬 때 생기는 입체도형을 회전축을 포함하는 평면으로 자른 ", what: "단면의 넓이", fig: f.render({ w: 34 }), ans: b * h2, u: " cm²", errs: [Q(b * h2, 2), 2 * b * h2, Q(b * b * h2, 3), b * h2 + b],
        s: "원뿔이 생기고, 단면은 밑변 " + 2 * b + " cm, 높이 " + h2 + " cm인 이등변삼각형이므로 넓이는 " + FE(1, 2) + " × " + 2 * b + " × " + h2 + " = " + b * h2 + " (cm²)" }; }
    if (kind === "trap") { var t = ri(2, 5), bb = t + ri(2, 5), h3 = ri(3, 8); axisFig(f, h3 * K); f.poly([[0, 0], [bb * K, 0], [t * K, h3 * K], [0, h3 * K]], { fill: "#eef2f7" }).side([0, 0], [bb * K, 0], bb + " cm", { away: [0, h3 * K], k: "w" }).side([0, h3 * K], [t * K, h3 * K], t + " cm", { away: [0, 0], k: "t" });
      f.text([0, h3 * K / 2], h3 + " cm", { dx: -3, anchor: "end", k: "h" });
      return { pre: "그림의 사다리꼴을 직선 l을 회전축으로 하여 1회전 시킬 때 생기는 입체도형을 회전축을 포함하는 평면으로 자른 ", what: "단면의 넓이", fig: f.render({ w: 38 }), ans: (t + bb) * h3, u: " cm²", errs: [Q((t + bb) * h3, 2), 2 * (t + bb) * h3, (bb - t) * h3, t * bb * h3 / gcd(t * bb * h3, 1)],
        s: "원뿔대가 생기고, 단면은 윗변 " + 2 * t + " cm, 아랫변 " + 2 * bb + " cm, 높이 " + h3 + " cm인 사다리꼴이므로 넓이는 " + FE(1, 2) + " × (" + 2 * t + " + " + 2 * bb + ") × " + h3 + " = " + (t + bb) * h3 + " (cm²)" }; }
    var r = ri(2, 9); axisFig(f, r * K); f.sector([0, 0], r * K, -90, 90, { fill: "#eef2f7" }).seg([0, -r * K], [0, r * K]).side([0, 0], [r * K, 0], r + " cm", { away: [0, r * K], k: "r" }).seg([0, 0], [r * K, 0]).dot([0, 0]);
    f.f = 0;
    return { pre: "그림의 반원을 지름을 품은 직선 l을 회전축으로 하여 1회전 시킬 때 생기는 입체도형을 회전축을 포함하는 평면으로 자른 ", what: "단면의 넓이", fig: f.render({ w: 30 }), ans: r * r, u: " cm²", pi: 1, errs: [Q(r * r, 2), 2 * r * r, 4 * r * r, 2 * r],
      s: "구가 생기고, 단면은 반지름의 길이가 " + r + " cm인 원이므로 넓이는 π × " + r + "² = " + piS(r * r, " (cm²)") };
  }); }
  // 겉넓이와 부피
  var TRIPLE = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 6, 10], [12, 5, 13], [12, 9, 15], [4, 3, 5]];
  function rightPrismFig(a, b, h, labs) { // 밑면이 직각삼각형(빗변 아닌 두 변 a, b)인 삼각기둥
    var f = G.fig(), K = 4, D = G.ob(0, 0, 0), E = G.ob(a * K, 0, 0), Fp = G.ob(0, 0, b * K), A = G.ob(0, h * K, 0), B = G.ob(a * K, h * K, 0), C = G.ob(0, h * K, b * K);
    f.seg(A, B).seg(B, C).seg(C, A).seg(A, D).seg(B, E).seg(D, E).seg(D, Fp, { dash: 1 }).seg(E, Fp, { dash: 1 }).seg(C, Fp);
    if (labs) { f.side(D, E, a + " cm", { away: A, k: "a" }).side(E, B, h + " cm", { away: D, k: "h" }).text(G.lerp(D, Fp, 0.5), b + " cm", { dx: -4, anchor: "end", k: "b" }); }
    return f;
  }
  function s_vol() { return retry(function () {
    var kind = pick(["cyl", "cone", "sph", "hemi", "box", "tri", "pyr"]), ask = pick(["V", "S"]), f = G.fig(), r, h, t;
    if (kind === "cyl") { r = ri(2, 7); h = ri(3, 12); G.cylinder(f, 12, 12 * h / r > 34 ? 34 : Math.max(14, 12 * h / r), { labs: { r: r + " cm", h: h + " cm" } });
      if (ask === "V") return { pre: "그림의 원기둥의 ", what: "부피", fig: f.render({ w: 38 }), ans: r * r * h, u: " cm³", pi: 1, errs: [2 * r * h, Q(r * r * h, 3), r * h, 2 * r * r * h], s: "(밑넓이) × (높이) = π × " + r + "² × " + h + " = " + piS(r * r * h, " (cm³)") };
      return { pre: "그림의 원기둥의 ", what: "겉넓이", fig: f.render({ w: 38 }), ans: 2 * r * r + 2 * r * h, u: " cm²", pi: 1, errs: [r * r + 2 * r * h, 2 * r * r + r * h, 2 * r * h, r * r * h], s: "(밑넓이) × 2 + (옆넓이) = π × " + r + "² × 2 + 2π × " + r + " × " + h + " = " + piS(2 * r * r) + " + " + piS(2 * r * h) + " = " + piS(2 * r * r + 2 * r * h, " (cm²)") }; }
    if (kind === "cone") { t = pick(TRIPLE); r = t[0]; h = t[1]; var l = t[2]; G.cone(f, 12, Math.max(14, Math.min(34, 12 * h / r)), { labs: ask === "V" ? { r: r + " cm", h: h + " cm" } : { r: r + " cm", l: l + " cm" } });
      if (ask === "V") return { pre: "그림의 원뿔의 ", what: "부피", fig: f.render({ w: 40 }), ans: Q(r * r * h, 3), u: " cm³", pi: 1, errs: [r * r * h, Q(r * r * l, 3), Q(r * r * h, 2), Q(2 * r * h, 3)], s: FE(1, 3) + " × (밑넓이) × (높이) = " + FE(1, 3) + " × π × " + r + "² × " + h + " = " + piS(Q(r * r * h, 3), " (cm³)") };
      return { pre: "그림의 원뿔의 ", what: "겉넓이", fig: f.render({ w: 40 }), ans: r * r + r * l, u: " cm²", pi: 1, errs: [r * l, r * r + 2 * r * l, r * r + r * h, 2 * r * r + r * l], s: "(밑넓이) + (옆넓이) = π × " + r + "² + π × " + r + " × " + l + " = " + piS(r * r + r * l, " (cm²)") + " (옆면은 반지름 " + l + ", 호의 길이 " + piS(2 * r) + "인 부채꼴)" }; }
    if (kind === "sph") { r = ri(1, 9) * (ask === "V" ? 3 : 1) / (ask === "V" ? 3 : 1); r = ri(1, 9); G.sphere(f, 14, { lab: r + " cm" });
      if (ask === "V") return { pre: "반지름의 길이가 " + r + " cm인 구의 ", what: "부피", fig: f.render({ w: 30 }), ans: Q(4 * r * r * r, 3), u: " cm³", pi: 1, errs: [4 * r * r * r, Q(4 * r * r, 3), Q(2 * r * r * r, 3), 4 * r * r], s: FE(4, 3) + "π × " + r + "³ = " + piS(Q(4 * r * r * r, 3), " (cm³)") };
      return { pre: "반지름의 길이가 " + r + " cm인 구의 ", what: "겉넓이", fig: f.render({ w: 30 }), ans: 4 * r * r, u: " cm²", pi: 1, errs: [2 * r * r, r * r, Q(4 * r * r * r, 3), 3 * r * r], s: "4π × " + r + "² = " + piS(4 * r * r, " (cm²)") }; }
    if (kind === "hemi") { r = ri(1, 9); G.hemi(f, 14, { lab: r + " cm" });
      if (ask === "V") return { pre: "반지름의 길이가 " + r + " cm인 반구의 ", what: "부피", fig: f.render({ w: 32 }), ans: Q(2 * r * r * r, 3), u: " cm³", pi: 1, errs: [Q(4 * r * r * r, 3), 2 * r * r * r, Q(r * r * r, 3), 2 * r * r], s: FE(1, 2) + " × " + FE(4, 3) + "π × " + r + "³ = " + piS(Q(2 * r * r * r, 3), " (cm³)") };
      return { pre: "반지름의 길이가 " + r + " cm인 반구의 ", what: "겉넓이", fig: f.render({ w: 32 }), ans: 3 * r * r, u: " cm²", pi: 1, errs: [2 * r * r, 4 * r * r, r * r, 5 * r * r], s: "(곡면) + (밑면) = " + FE(1, 2) + " × 4π × " + r + "² + π × " + r + "² = " + piS(2 * r * r) + " + " + piS(r * r) + " = " + piS(3 * r * r, " (cm²)") }; }
    if (kind === "box") { var a = ri(2, 9), b = ri(2, 9), c = ri(2, 9); G.box(f, a * 5, b * 3, c * 4, { labs: { a: a + " cm", b: b + " cm", c: c + " cm" } });
      if (ask === "V") return { pre: "그림의 직육면체의 ", what: "부피", fig: f.render({ w: 46 }), ans: a * b * c, u: " cm³", errs: [2 * (a * b + b * c + c * a), a * b * c / 2 === Math.round(a * b * c / 2) ? a * b * c / 2 : a * b + c, a * b + b * c + c * a, a + b + c], s: a + " × " + b + " × " + c + " = " + a * b * c + " (cm³)" };
      return { pre: "그림의 직육면체의 ", what: "겉넓이", fig: f.render({ w: 46 }), ans: 2 * (a * b + b * c + c * a), u: " cm²", errs: [a * b + b * c + c * a, a * b * c, 2 * a * b + b * c + c * a, 4 * (a * b + b * c + c * a)], s: "2 × (" + a + " × " + b + " + " + b + " × " + c + " + " + c + " × " + a + ") = " + 2 * (a * b + b * c + c * a) + " (cm²)" }; }
    if (kind === "tri") { t = pick(TRIPLE.slice(0, 4)); var p = t[0], q = t[1], hyp = t[2]; h = ri(3, 10); f = rightPrismFig(p, q, h, 1);
      if (ask === "V") return { pre: "그림과 같이 밑면이 직각삼각형인 삼각기둥의 ", what: "부피", fig: f.render({ w: 48 }), ans: p * q * h / 2, u: " cm³", errs: [p * q * h, p * q * h / 6, (p + q + hyp) * h, p * q / 2 + h], s: "(밑넓이) × (높이) = (" + FE(1, 2) + " × " + p + " × " + q + ") × " + h + " = " + p * q * h / 2 + " (cm³)" };
      return { pre: "그림과 같이 밑면이 직각삼각형인 삼각기둥의 ", what: "겉넓이", fig: f.render({ w: 48 }), ans: p * q + (p + q + hyp) * h, u: " cm²", errs: [p * q / 2 + (p + q + hyp) * h, p * q + (p + q) * h, 2 * p * q + (p + q + hyp) * h, (p + q + hyp) * h], s: "(밑넓이) × 2 + (옆넓이) = " + p * q / 2 + " × 2 + (" + p + " + " + q + " + " + hyp + ") × " + h + " = " + (p * q + (p + q + hyp) * h) + " (cm²) (빗변은 " + hyp + " cm)" + (h ? "" : "") }; }
    // 정사각뿔
    var aa = ri(2, 8) * 2, ss = ri(aa / 2 + 1, aa + 6), hh = ri(3, 12), P = G.pyramid(f, 4, 16, 26, { rot: -45 });
    if (ask === "V") { f.seg(P.apex, [0, 0], { dash: 1 }).dot([0, 0]).text([0, 13], hh + " cm", { dx: -3, anchor: "end" }).side(P.bot[0], P.bot[1], aa + " cm", { away: P.apex });
      return { pre: "그림과 같이 밑면은 한 변의 길이가 " + aa + " cm인 정사각형이고 높이가 " + hh + " cm인 사각뿔의 ", what: "부피", fig: f.render({ w: 40 }), ans: Q(aa * aa * hh, 3), u: " cm³", errs: [aa * aa * hh, Q(aa * hh, 3), Q(aa * aa * hh, 2), Q(4 * aa * hh, 3)], s: FE(1, 3) + " × " + aa + "² × " + hh + " = " + F(Q(aa * aa * hh, 3)) + " (cm³)" }; }
    var mid = G.lerp(P.bot[0], P.bot[1], 0.5); f.seg(P.apex, mid, { dash: 1 }).side(P.apex, mid, ss + " cm", { away: P.bot[1] }).side(P.bot[0], P.bot[1], aa + " cm", { away: P.apex });
    return { pre: "그림과 같이 밑면은 한 변의 길이가 " + aa + " cm인 정사각형이고, 옆면은 높이가 " + ss + " cm인 이등변삼각형 4개로 이루어진 사각뿔의 ", what: "겉넓이", fig: f.render({ w: 40 }), ans: aa * aa + 2 * aa * ss, u: " cm²", errs: [2 * aa * ss, aa * aa + 4 * aa * ss, aa * aa + aa * ss, 2 * aa * aa + 2 * aa * ss], s: "(밑넓이) + (옆넓이) = " + aa + "² + 4 × (" + FE(1, 2) + " × " + aa + " × " + ss + ") = " + aa * aa + " + " + 2 * aa * ss + " = " + (aa * aa + 2 * aa * ss) + " (cm²)" };
  }); }
  // 원뿔의 전개도
  function s_net() { return retry(function () {
    var l = pick([4, 5, 6, 8, 9, 10, 12, 15, 18, 20]), r = ri(1, l - 1), th = 360 * r / l; if (th !== Math.round(th) || th > 300 || th < 90) return null;
    var f = G.fig(), O = [0, 0], R = 26, st = 270 - th / 2, rr = R * r / l, mid = G.polar(O, R, 270), cc = G.polar(O, R + rr, 270);
    f.sector(O, R, st, st + th, { fill: "#eef2f7" }).circle(cc, rr, { fill: "#eef2f7" }).dot(O).side(O, G.polar(O, R, st), l + " cm", { away: cc, k: "l" });
    var mode = pick(["ang", "r", "S"]);
    if (mode === "ang") { f.ang(G.polar(O, R, st), O, G.polar(O, R, st + th), "x°", { r: 5, big: th > 180 }).side(cc, G.polar(cc, rr, 0), r + " cm", { away: G.polar(cc, rr, 270), k: "r" }).seg(cc, G.polar(cc, rr, 0)).dot(cc);
      return { pre: "그림과 같은 원뿔의 전개도에서 ", what: "x의 값", fig: f.render({ w: 44 }), ans: th, u: "", x: 1, errs: [360 - th, 360 * r / (2 * l) === Math.round(360 * r / (2 * l)) ? 180 * r / l : th + 20, Math.round(180 * l / r) === 180 * l / r && 180 * l / r < 360 ? 180 * l / r : th - 20, th + 30],
        s: "부채꼴의 호의 길이 = 밑면의 둘레이므로 2π × " + l + " × " + FE("x", 360) + " = 2π × " + r + " → x = " + th,
        steps: [["부채꼴의 호의 길이와 밑면의 둘레가 같음을 이용해 식 세우기", "2π × " + l + " × " + FE("x", 360) + " = 2π × " + r], ["x의 값 구하기", "x = 360 × " + FE(r, l) + " = " + th]] }; }
    f.ang(G.polar(O, R, st), O, G.polar(O, R, st + th), th + "°", { r: 5, big: th > 180 });
    if (mode === "r") return { pre: "그림과 같은 원뿔의 전개도에서 ", what: "밑면인 원의 반지름의 길이", fig: f.render({ w: 44 }), ans: r, u: " cm", errs: [2 * r, l - r, Q(r, 2), r + 1],
      s: "2π × " + l + " × " + FE(th, 360) + " = 2πr → r = " + r + " (cm)" };
    return { pre: "그림과 같은 원뿔의 전개도로 만든 원뿔의 ", what: "겉넓이", fig: f.render({ w: 44 }), ans: r * r + r * l, u: " cm²", pi: 1, errs: [r * l, r * r + 2 * r * l, l * l + r * r, 2 * r * r + r * l],
      s: "밑면의 반지름은 2π × " + l + " × " + FE(th, 360) + " = 2πr에서 r = " + r + ". 겉넓이 = π × " + r + "² + π × " + r + " × " + l + " = " + piS(r * r + r * l, " (cm²)") };
  }); }
  // 원기둥에 꼭 맞는 구와 원뿔: 부피의 비 1 : 2 : 3
  function s_ratio() { return retry(function () {
    var r = ri(1, 6), V = { 원뿔: Q(2 * r * r * r, 3), 구: Q(4 * r * r * r, 3), 원기둥: [2 * r * r * r, 1] }, kinds = ["원뿔", "구", "원기둥"], a = pick(kinds), b = pick(kinds); if (a === b) return null;
    var f = G.fig(), R = 14; f.poly([[-R, -R], [R, -R], [R, R], [-R, R]], { w: 0.6, col: "#999" });
    G.cylinder(f, R, 2 * R); f.circle([0, R], R, { dash: 0, col: "#1f3a5f" }); f.seg([-R, 0], [0, 2 * R], { col: "#a07c45" }).seg([R, 0], [0, 2 * R], { col: "#a07c45" });
    f = G.fig(); G.cylinder(f, R, 2 * R); f.circle([0, R], R, { col: "#1f3a5f" }).seg([-R, 0], [0, 2 * R], { col: "#a07c45" }).seg([R, 0], [0, 2 * R], { col: "#a07c45" });
    var k = { 원뿔: 1, 구: 2, 원기둥: 3 };
    return { pre: "그림과 같이 원기둥 안에 구와 원뿔이 꼭 맞게 들어 있다. " + a + "의 부피가 " + piS(V[a], " cm³") + "일 때, ", what: b + "의 부피", fig: f.render({ w: 30 }), ans: V[b], u: " cm³", pi: 1,
      errs: [Q(V[a][0] * k[a], V[a][1] * k[b]), V[a], Q(V[a][0] * 2, V[a][1]), Q(V[b][0] * 2, V[b][1])],
      s: "(원뿔) : (구) : (원기둥) = 1 : 2 : 3이므로 " + b + "의 부피는 " + piS(V[a]) + " × " + FE(k[b], k[a]) + " = " + piS(V[b], " (cm³)") };
  }); }
  // 직육면체에서 삼각뿔을 잘라 낸 입체
  function s_cut() { return retry(function () {
    var a = ri(4, 10), b = ri(4, 10), c = ri(4, 10), p = ri(2, a - 1), q = ri(2, b - 1), r = ri(2, c - 1); if ((p * q * r) % 6) return null;
    var f = G.fig(), K = [5, 3, 4], V = { E: G.ob(0, 0, 0), F: G.ob(a * K[0], 0, 0), G: G.ob(a * K[0], 0, b * K[1]), H: G.ob(0, 0, b * K[1]), A: G.ob(0, c * K[2], 0), B: G.ob(a * K[0], c * K[2], 0), C: G.ob(a * K[0], c * K[2], b * K[1]), D: G.ob(0, c * K[2], b * K[1]) };
    var P1 = G.ob((a - p) * K[0], c * K[2], 0), P2 = G.ob(a * K[0], c * K[2], q * K[1]), P3 = G.ob(a * K[0], (c - r) * K[2], 0);
    f.seg(V.A, P1).seg(P2, V.C).seg(V.C, V.D).seg(V.D, V.A).seg(V.A, V.E).seg(P3, V.F).seg(V.C, V.G).seg(V.E, V.F).seg(V.F, V.G).seg(V.H, V.E, { dash: 1 }).seg(V.H, V.G, { dash: 1 }).seg(V.H, V.D, { dash: 1 });
    f.poly([P1, P2, P3], { fill: "#eef2f7" }).seg(P1, V.B, { dash: 1, col: "#888" }).seg(P2, V.B, { dash: 1, col: "#888" }).seg(P3, V.B, { dash: 1, col: "#888" });
    f.side(V.E, V.F, a + " cm", { away: V.A, k: "a" }).side(V.F, V.G, b + " cm", { away: V.E, k: "b" }).side(V.A, V.E, c + " cm", { away: V.F, k: "c" });
    // 잘라 낸 세 모서리의 길이: 서로 다른 면 쪽에 써서 겹치지 않게
    f.side(P1, V.B, p + " cm", { away: V.D, off: 2.5, k: "p" }).side(V.B, P2, q + " cm", { away: V.F, off: 2.5, k: "q" }).side(V.B, P3, r + " cm", { away: V.A, off: 2.5, k: "r" });
    var vol = a * b * c - p * q * r / 6;
    return { pre: "그림은 직육면체에서 삼각뿔 하나를 잘라 낸 입체도형이다. 이 입체도형의 ", what: "부피", fig: f.render({ w: 66 }), ans: vol, u: " cm³", errs: [a * b * c - p * q * r / 2, a * b * c - p * q * r / 3, a * b * c - p * q * r, a * b * c],
      s: "(직육면체) − (삼각뿔) = " + a + " × " + b + " × " + c + " − " + FE(1, 3) + " × (" + FE(1, 2) + " × " + p + " × " + q + ") × " + r + " = " + a * b * c + " − " + p * q * r / 6 + " = " + vol + " (cm³)",
      steps: [["직육면체의 부피 구하기", a + " × " + b + " × " + c + " = " + a * b * c + " (cm³)"], ["잘라 낸 삼각뿔의 부피 구하기", FE(1, 3) + " × (" + FE(1, 2) + " × " + p + " × " + q + ") × " + r + " = " + p * q * r / 6 + " (cm³)"], ["남은 입체도형의 부피 구하기", a * b * c + " − " + p * q * r / 6 + " = " + vol + " (cm³)"]] };
  }); }
  // 구멍 뚫린 원기둥
  function s_hole() { return retry(function () {
    var R = ri(3, 8), r = ri(1, R - 1), h = ri(3, 10), f = G.fig(), S = 14, s2 = S * r / R, H = Math.max(16, Math.min(32, S * h / R));
    G.cylinder(f, S, H); f.ellipse([0, H], s2, s2 * 0.32).seg([-s2, H], [-s2, 0], { dash: 1 }).seg([s2, H], [s2, 0], { dash: 1 });
    // 반지름 글자는 윗면 밖에 쓰고 가는 선으로 이어요
    var ty = H + S * 0.32 + 5;
    f.seg([0, H], [S, H], { w: 0.6 }).seg([0, H], [-s2, H], { w: 0.6 }).dot([0, H]).side([S, 0], [S, H], h + " cm", { away: [0, H / 2], k: "h" })
      .seg([S * 0.62, H], [S * 0.8, ty - 1.5], { w: 0.4, col: "#777" }).text([S * 0.8, ty], R + " cm", { anchor: "start", k: "R" })
      .seg([-s2 * 0.5, H], [-S * 0.8, ty - 1.5], { w: 0.4, col: "#777" }).text([-S * 0.8, ty], r + " cm", { anchor: "end", k: "r" });
    var ask = pick(["V", "S"]);
    if (ask === "V") return { pre: "그림과 같이 가운데에 원기둥 모양의 구멍이 뚫린 입체도형의 ", what: "부피", fig: f.render({ w: 48 }), ans: (R * R - r * r) * h, u: " cm³", pi: 1, errs: [(R - r) * (R - r) * h, R * R * h, (R * R + r * r) * h, 2 * (R - r) * h],
      s: "(큰 원기둥) − (작은 원기둥) = π × " + R + "² × " + h + " − π × " + r + "² × " + h + " = " + piS((R * R - r * r) * h, " (cm³)") };
    var ans = 2 * (R * R - r * r) + 2 * R * h + 2 * r * h;
    return { pre: "그림과 같이 가운데에 원기둥 모양의 구멍이 뚫린 입체도형의 ", what: "겉넓이", fig: f.render({ w: 48 }), ans: ans, u: " cm²", pi: 1, errs: [2 * (R * R - r * r) + 2 * R * h, 2 * R * R + 2 * R * h + 2 * r * h, (R * R - r * r) + 2 * R * h + 2 * r * h, 2 * (R * R - r * r) + 2 * R * h - 2 * r * h],
      s: "(밑넓이) × 2 = (π × " + R + "² − π × " + r + "²) × 2 = " + piS(2 * (R * R - r * r)) + ", (바깥 옆넓이) = 2π × " + R + " × " + h + " = " + piS(2 * R * h) + ", (안쪽 옆넓이) = 2π × " + r + " × " + h + " = " + piS(2 * r * h) + " → 모두 더하면 " + piS(ans, " (cm²)"),
      steps: [["두 밑넓이의 합 구하기", "(π × " + R + "² − π × " + r + "²) × 2 = " + piS(2 * (R * R - r * r)) + " (cm²)"], ["바깥쪽과 안쪽 옆넓이 구하기", "2π × " + R + " × " + h + " + 2π × " + r + " × " + h + " = " + piS(2 * R * h + 2 * r * h) + " (cm²)"], ["겉넓이 구하기", piS(ans, " (cm²)")]] };
  }); }
  // 회전체의 부피
  function s_rotvol() { return retry(function () {
    var kind = pick(["L", "gap", "trap"]), f = G.fig(), K = 4;
    if (kind === "L") { var a = ri(3, 6), b = ri(1, a - 1), h1 = ri(2, 6), h2 = ri(2, 6); axisFig(f, (h1 + h2) * K);
      f.poly([[0, 0], [a * K, 0], [a * K, h1 * K], [b * K, h1 * K], [b * K, (h1 + h2) * K], [0, (h1 + h2) * K]], { fill: "#eef2f7" }).side([0, 0], [a * K, 0], a + " cm", { away: [0, 10], k: "a" }).side([a * K, 0], [a * K, h1 * K], h1 + " cm", { away: [0, 0], k: "h1" })
        .side([0, (h1 + h2) * K], [b * K, (h1 + h2) * K], b + " cm", { away: [0, 0], k: "b" }).side([b * K, h1 * K], [b * K, (h1 + h2) * K], h2 + " cm", { away: [0, 0], k: "h2" });
      var V = a * a * h1 + b * b * h2;
      return { pre: "그림의 도형을 직선 l을 회전축으로 하여 1회전 시킬 때 생기는 입체도형의 ", what: "부피", fig: f.render({ w: 36 }), ans: V, u: " cm³", pi: 1, errs: [a * a * (h1 + h2), a * h1 + b * h2, a * a * h1 + b * b * h1, 2 * V],
        s: "큰 원기둥(반지름 " + a + ", 높이 " + h1 + ")과 작은 원기둥(반지름 " + b + ", 높이 " + h2 + ")을 쌓은 모양: π × " + a + "² × " + h1 + " + π × " + b + "² × " + h2 + " = " + piS(V, " (cm³)") }; }
    if (kind === "gap") { var g = ri(1, 4), w = ri(2, 5), h = ri(2, 8); axisFig(f, h * K);
      f.poly([[g * K, 0], [(g + w) * K, 0], [(g + w) * K, h * K], [g * K, h * K]], { fill: "#eef2f7" }).seg([0, 0], [g * K, 0], { dash: 1, w: 0.6 }).side([0, 0], [g * K, 0], g + " cm", { away: [0, 10], k: "g" }).side([g * K, 0], [(g + w) * K, 0], w + " cm", { away: [0, 10], k: "w" }).side([(g + w) * K, 0], [(g + w) * K, h * K], h + " cm", { away: [0, 0], k: "h" });
      var V2 = ((g + w) * (g + w) - g * g) * h;
      return { pre: "그림의 직사각형을 직선 l을 회전축으로 하여 1회전 시킬 때 생기는 입체도형의 ", what: "부피", fig: f.render({ w: 38 }), ans: V2, u: " cm³", pi: 1, errs: [w * w * h, (g + w) * (g + w) * h, (w * w + g * g) * h, 2 * w * h],
        s: "가운데가 빈 원기둥: π × " + (g + w) + "² × " + h + " − π × " + g + "² × " + h + " = " + piS(V2, " (cm³)"),
        steps: [["생기는 입체도형 알기", "반지름 " + (g + w) + " cm인 원기둥에서 반지름 " + g + " cm인 원기둥을 뺀 모양"], ["부피 구하기", "π × " + (g + w) + "² × " + h + " − π × " + g + "² × " + h + " = " + piS(V2, " (cm³)")]] }; }
    // 직각사다리꼴 (윗변 r, 아랫변 2r) → 원뿔대
    var r = ri(1, 4), H2 = ri(2, 6) * 3 / 3, R = 2 * r; axisFig(f, H2 * K);
    f.poly([[0, 0], [R * K, 0], [r * K, H2 * K], [0, H2 * K]], { fill: "#eef2f7" }).side([0, 0], [R * K, 0], R + " cm", { away: [0, 10], k: "R" }).side([0, H2 * K], [r * K, H2 * K], r + " cm", { away: [0, 0], k: "r" });
    f.text([0, H2 * K / 2], H2 + " cm", { dx: -3, anchor: "end", k: "h" });
    var V3 = Q(7 * r * r * H2, 3);
    return { pre: "그림의 사다리꼴을 직선 l을 회전축으로 하여 1회전 시킬 때 생기는 입체도형의 ", what: "부피", fig: f.render({ w: 36 }), ans: V3, u: " cm³", pi: 1, errs: [Q(8 * r * r * H2, 3), Q(5 * r * r * H2, 3), 5 * r * r * H2 / 2 === Math.round(5 * r * r * H2 / 2) ? Q(5 * r * r * H2, 2) : 4 * r * r * H2, 7 * r * r * H2],
      s: "원뿔대 = (큰 원뿔) − (작은 원뿔). 옆선을 늘이면 높이가 " + 2 * H2 + " cm인 원뿔이 돼요: " + FE(1, 3) + " × π × " + R + "² × " + 2 * H2 + " − " + FE(1, 3) + " × π × " + r + "² × " + H2 + " = " + piS(V3, " (cm³)") };
  }); }

  Object.assign(S, { c_range: c_range, c_sticks: c_sticks, c_corr: c_corr, c_sq: c_sq, c_eqtri: c_eqtri, c_which: c_which, c_can: c_can,
    p_diag: p_diag, p_sum: p_sum, p_tri: p_tri, p_ext: p_ext, p_poly: p_poly, p_extpoly: p_extpoly, p_dart: p_dart, p_star: p_star, p_bis: p_bis, p_arc: p_arc, p_sector: p_sector, p_shade: p_shade,
    s_count: s_count, s_reg: s_reg, s_rotsec: s_rotsec, s_vol: s_vol, s_net: s_net, s_ratio: s_ratio, s_cut: s_cut, s_hole: s_hole, s_rotvol: s_rotvol });

  /* ---------- 문제지(index.html)용 단원 ---------- */
  function W(sc) {
    var q = sc.wq || sc.pre + sc.what + jo(sc.what, "을") + " " + (sc.verb || "구하세요.");
    var a = sc.str ? (sc.ansW || sc.ansS) : sc.x ? "x = " + show(sc) : show(sc);
    return { q: q + (sc.fig ? "<br>" + figBox(sc.fig) : ""), a: a, s: sc.s, fig: !!sc.fig, key: q + "|" + a }; // 같은 문제인지는 그림 말고 글과 답으로 봐요
  }
  function lv(list) { return list.map(function (g) { return function () { return W(g()); }; }); }
  var UNITS = [
    { id: "basic", name: "기본 도형", base: [b_three, b_par, b_vert, b_line, b_mid, b_count, b_ratio], pro: [[b_parx, b_zig, b_partri, b_bisect, b_space, b_corr, b_clock], [b_zig2, b_clock, b_space, b_bisect, b_corr, b_partri]] },
    { id: "cong", name: "작도와 합동", base: [c_can, c_range, c_which, c_corr], pro: [[c_range, c_sticks, c_corr, c_which, c_sq], [c_range, c_sticks, c_sq, c_eqtri, c_corr]] },
    { id: "plane", name: "평면도형의 성질", base: [p_diag, p_sum, p_tri, p_ext, p_sector], pro: [[p_poly, p_extpoly, p_dart, p_arc, p_sector, p_shade], [p_star, p_bis, p_shade, p_extpoly, p_dart, p_arc]] },
    { id: "solid", name: "입체도형의 성질", base: [s_count, s_reg, s_vol], pro: [[s_vol, s_rotsec, s_net, s_count, s_reg], [s_cut, s_hole, s_rotvol, s_ratio, s_net]] }
  ];
  // c_which·c_can은 문제지에서 글자로 답해요
  var units = UNITS.map(function (u) {
    var base = lv(u.base);
    return { id: u.id, grade: "중1", name: u.name, fig: true, gen: function (l) { return pick(base)(); }, pro: [lv(u.pro[0]), lv(u.pro[1])] };
  });
  return { S: S, units: units, show: show, piS: piS, figBox: figBox, jo: jo, gon: gon, kor: kor, REG: REG, fev: fev, solidName: solidName, ex: ex, exs: exs };
};
