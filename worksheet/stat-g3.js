/* 중3 통계 단원 2개: 산포도와 상자그림(disp), 산점도와 상관관계(corr) — 2022 개정 교육과정
   - 문제 장면(scene)은 문제지(index.html)와 모의고사(exam-g3d.js)가 함께 써요. 모양은 통계·도형 단원과 같아요:
     { pre, what, tbl: 표, fig: 그림(SVG), ans: 정답(유리수 [분자, 분모]) 또는 rans: 근호 답(geo-g3.js의 R 꼴), u: 단위,
       errs: 자주 하는 실수로 나오는 값, s: 풀이, steps: 서술형 채점 단계 }. 글자 답은 { str: 1, ansS, wrongS }.
   - 상자그림·산점도는 실제 값대로 그려요(눈금 글자 xt·yt, 상자 bx, 수염 wk, 중앙값 md, 점 sp).
     검산기(exam-check/s3.js)가 그림을 눈금으로 재서 값을 다시 읽고 답을 확인해요.
   - 사분위수: 자료를 크기순으로 늘어놓고 중앙값을 기준으로 아래쪽·위쪽 절반의 중앙값 (헷갈리지 않게 자료 수는 짝수만). */
window.makeStatG3 = function (H, G1, G3) {
  "use strict";
  var ri = H.ri, pick = H.pick, num = H.num, gcd = H.gcd, M = "−";
  var jo = G1.jo, figBox = G1.figBox, RR = G3.R, R = RR.R, rStr = RR.rStr;
  function Q(n, d) { if (d === undefined) d = 1; if (d < 0) { n = -n; d = -d; } var g = gcd(Math.abs(n), d) || 1; return [n / g, d / g]; }
  function retry(f) { for (var i = 0; i < 3000; i++) { var r = f(); if (r) return r; } throw new Error("문제를 만들지 못했어요"); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = ri(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function sum(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
  function srt(a) { return a.slice().sort(function (x, y) { return x - y; }); }
  function finite(q) { var d = Q(q[0], q[1])[1]; if (!d) return false; while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5; return d === 1; }
  function D(q) { // 유한소수는 소수로, 아니면 분수로
    q = Array.isArray(q) ? Q(q[0], q[1]) : Q(q); var n = q[0], d = q[1], k = 0;
    if (!finite(q)) return (n < 0 ? M : "") + '<span class="fr"><span>' + Math.abs(n) + "</span><span>" + d + "</span></span>";
    while (k < 6 && (n * Math.pow(10, k)) % d !== 0) k++;
    var v = Math.abs(n * Math.pow(10, k) / d), s = String(v); if (k) { while (s.length <= k) s = "0" + s; s = s.slice(0, s.length - k) + "." + s.slice(s.length - k); }
    return (n < 0 ? M : "") + num(+s.split(".")[0]) + (s.indexOf(".") >= 0 ? "." + s.split(".")[1] : "");
  }
  function sg(v) { return v < 0 ? M + Math.abs(v) : String(v); } // 음수 편차 글자
  function pp(v) { return v < 0 ? "(" + sg(v) + ")" : String(v); } // 식 안에서 음수만 괄호
  function show(sc, v) { if (sc.rans && v === undefined) return rStr(sc.rans) + (sc.u || ""); v = v === undefined ? sc.ans : v; return D(v) + (sc.u || ""); }
  function list(a) { return a.map(function (v) { return num(v); }).join(", "); }
  function dataBox(a) { return '<br><span class="sdat">' + list(a) + "</span>"; }
  function med(s) { var n = s.length; return n % 2 ? Q(s[(n - 1) / 2]) : Q(s[n / 2 - 1] + s[n / 2], 2); }
  function quart(a) { var s = srt(a), n = s.length, h = n / 2; return { min: s[0], max: s[n - 1], q1: med(s.slice(0, h)), q2: med(s), q3: med(s.slice(h)) }; }
  function qs(q) { return q[0] / q[1]; }
  function sd(v) { return R(1, v); } // √v (v는 자연수)

  var CTX = [
    { t: "수학 수행평가 점수", h: "점수", u: "점", lo: 2, hi: 10, who: "학생" },
    { t: "턱걸이 기록", h: "기록", u: "회", lo: 1, hi: 14, who: "학생" },
    { t: "일주일 동안 운동한 시간", h: "운동 시간", u: "시간", lo: 1, hi: 12, who: "학생" },
    { t: "한 달 동안 읽은 책의 수", h: "책의 수", u: "권", lo: 1, hi: 10, who: "학생" },
    { t: "윗몸 일으키기 기록", h: "기록", u: "회", lo: 18, hi: 40, who: "학생" },
    { t: "수학 시험 점수", h: "점수", u: "점", lo: 60, hi: 98, who: "학생" },
    { t: "하루 최고 기온", h: "기온", u: "°C", lo: 12, hi: 30, who: "날", day: 1 }
  ];
  function head(c, n) { return c.day ? "다음은 어느 지역의 " + c.t + jo(c.t, "을") + " " + n + "일 동안 조사하여 나타낸 것이다." : "다음은 " + c.who + " " + n + "명의 " + c.t + jo(c.t, "을") + " 조사하여 나타낸 것이다."; }
  function U(c) { return " (단위: " + c.u + ")"; }
  // 평균이 자연수이고 분산이 유한소수(sd이면 자연수)인 자료
  function mkData(c, n, needInt) {
    for (var t = 0; t < 400; t++) {
      var a = []; for (var i = 0; i < n; i++) a.push(ri(c.lo, c.hi));
      var s = sum(a); if (s % n) continue; var m = s / n, ss = sum(a.map(function (v) { return (v - m) * (v - m); }));
      if (!ss || new Set(a).size < 3) continue; var V = Q(ss, n);
      if (!finite(V)) continue; if (needInt && V[1] !== 1) continue;
      return { a: a, m: m, ss: ss, V: V };
    }
    return null;
  }
  var S = {};

  /* =============== 산포도: 편차 =============== */
  function s_dev(lv) { return retry(function () {
    var c = pick(CTX.slice(0, 6)), n = ri(4, 6), d = mkData(c, n); if (!d) return null;
    var names = "ABCDEF".slice(0, n).split(""), dev = d.a.map(function (v) { return v - d.m; }), k = ri(0, n - 1);
    if (!lv) { // 변량의 편차
      var i = ri(0, n - 1); if (!dev[i]) return null;
      return { pre: head(c, n) + U(c) + dataBox(d.a) + "<br>이 자료의 평균이 " + d.m + c.u + "일 때, 변량 " + d.a[i] + "의 ", what: "편차", u: c.u, ans: Q(dev[i]), sgn: 1,
        errs: [Q(-dev[i]), Q(d.a[i]), Q(d.m), Q(dev[i] + 1), Q(dev[i] - 1)], s: "(편차) = (변량) " + M + " (평균) = " + d.a[i] + " " + M + " " + d.m + " = " + sg(dev[i]) + "(" + c.u + ")" };
    }
    // 편차의 합은 0 → 모르는 편차, 그 학생의 변량
    if (dev[k] === 0) return null;
    var tbl = '<table class="ttbl"><tr><th>학생</th>' + names.map(function (x) { return "<td>" + x + "</td>"; }).join("") + "</tr><tr><th>편차(" + c.u + ")</th>" + dev.map(function (v, i) { return "<td>" + (i === k ? "x" : sg(v)) + "</td>"; }).join("") + "</tr></table>";
    var oth = sum(dev) - dev[k];
    if (lv === 1) return { pre: "다음 표는 " + c.who + " " + n + "명의 " + c.t + "의 편차를 나타낸 것이다. ", what: "x의 값", tbl: tbl, ans: Q(dev[k]), x: 1, sgn: 1,
      errs: [Q(-dev[k]), Q(dev[k] + 1), Q(dev[k] - 1), Q(oth), Q(0)], s: "편차의 합은 0이므로 " + dev.map(function (v, i) { return i === k ? "x" : pp(v); }).join(" + ") + " = 0 → x = " + sg(dev[k]),
      steps: [["편차의 합이 0임을 이용하여 식 세우기", dev.map(function (v, i) { return i === k ? "x" : pp(v); }).join(" + ") + " = 0"], ["x의 값 구하기", "x = " + sg(dev[k])]] };
    return { pre: "다음 표는 " + c.who + " " + n + "명의 " + c.t + "의 편차를 나타낸 것이다. 이 자료의 평균이 " + d.m + c.u + "일 때, 학생 " + names[k] + "의 ", what: c.h, u: c.u, tbl: tbl, ans: Q(d.a[k]),
      errs: [Q(d.m - dev[k]), Q(dev[k]), Q(d.m), Q(d.a[k] + 1), Q(d.a[k] - 1)],
      s: "편차의 합은 0이므로 x = " + sg(dev[k]) + ". " + names[k] + "의 " + c.h + " = " + d.m + " + (" + sg(dev[k]) + ") = " + d.a[k] + "(" + c.u + ")",
      steps: [["편차의 합이 0임을 이용하여 x 구하기", "x = " + sg(dev[k])], ["(변량) = (평균) + (편차)로 구하기", d.m + " + (" + sg(dev[k]) + ") = " + d.a[k] + "(" + c.u + ")"]] };
  }); }
  /* =============== 분산·표준편차 =============== */
  function sqList(dev) { return dev.map(function (v) { return v < 0 ? "(" + sg(v) + ")²" : v + "²"; }).join(" + "); }
  function s_var(lv) { return retry(function () {
    var c = pick(CTX), n = ri(4, lv === 2 ? 6 : 5), wantSd = lv >= 1 && pick([0, 1, 1]), d = mkData(c, n, wantSd); if (!d) return null;
    var dev = d.a.map(function (v) { return v - d.m; }), V = d.V, steps = [["평균 구하기", "(" + d.a.join(" + ") + ") ÷ " + n + " = " + d.m + "(" + c.u + ")"], ["분산 구하기", "{" + sqList(dev) + "} ÷ " + n + " = " + D(V)]];
    var o = { pre: head(c, n) + U(c) + dataBox(d.a) + "<br>이 자료의 ", s: "평균 " + d.m + c.u + ", 편차 " + dev.map(sg).join(", ") + " → 분산 = " + d.ss + " ÷ " + n + " = " + D(V) };
    if (!wantSd) { o.what = "분산"; o.ans = V; o.errs = [Q(d.ss), Q(d.ss, n - 1), Q(sum(dev.map(Math.abs)), n), Q(V[0] + V[1], V[1]), Q(V[0] - V[1], V[1])].filter(function (q) { return finite(q); }); o.steps = steps; return o; }
    if (V[1] !== 1 || V[0] < 2) return null;
    o.what = "표준편차"; o.u = c.u; o.rans = sd(V[0]); o.rerrs = [R(V[0]), sd(d.ss), R(1, V[0] + 1), R(1, V[0] - 1), R([1, 2], V[0])];
    o.s += ", 표준편차 = √" + V[0] + (rStr(o.rans, 1) !== "√" + V[0] ? " = " + rStr(o.rans, 1) : "") + "(" + c.u + ")"; o.steps = steps.concat([["표준편차 구하기", rStr(o.rans) + "(" + c.u + ")"]]); return o;
  }); }
  // 편차 표 → 분산·표준편차
  function s_devv(lv) { return retry(function () {
    var c = pick(CTX.slice(0, 6)), n = ri(5, 6), d = mkData(c, n, 1); if (!d || d.V[0] < 2) return null;
    var dev = d.a.map(function (v) { return v - d.m; }), k = ri(0, n - 1), names = "ABCDEF".slice(0, n).split(""); if (!dev[k]) return null;
    var tbl = '<table class="ttbl"><tr><th>학생</th>' + names.map(function (x) { return "<td>" + x + "</td>"; }).join("") + "</tr><tr><th>편차(" + c.u + ")</th>" + dev.map(function (v, i) { return "<td>" + (lv && i === k ? "x" : sg(v)) + "</td>"; }).join("") + "</tr></table>";
    var o = { pre: "다음 표는 " + c.who + " " + n + "명의 " + c.t + "의 편차를 나타낸 것이다. " + "이 자료의 ", tbl: tbl, what: "표준편차", u: c.u, rans: sd(d.V[0]),
      rerrs: [R(d.V[0]), sd(d.ss), R(1, d.V[0] + 1), R(1, d.V[0] - 1), R([1, 2], d.V[0])],
      s: (lv ? "편차의 합은 0이므로 x = " + sg(dev[k]) + ". " : "") + "분산 = {" + sqList(dev) + "} ÷ " + n + " = " + d.V[0] + " → 표준편차 = √" + d.V[0] + (rStr(sd(d.V[0]), 1) !== "√" + d.V[0] ? " = " + rStr(sd(d.V[0]), 1) : "") + "(" + c.u + ")" };
    o.steps = (lv ? [["편차의 합이 0임을 이용하여 x 구하기", "x = " + sg(dev[k])]] : []).concat([["분산 구하기", "{" + sqList(dev) + "} ÷ " + n + " = " + d.V[0]], ["표준편차 구하기", rStr(sd(d.V[0])) + "(" + c.u + ")"]]);
    return o;
  }); }
  // 값·도수 표 → 분산
  function s_ftbl() { return retry(function () {
    var c = pick(CTX.slice(0, 4)), k = ri(4, 5), v0 = ri(c.lo, c.hi - k + 1), st = 1, vs = [], fs = [];
    for (var i = 0; i < k; i++) { vs.push(v0 + i * st); fs.push(ri(1, 5)); }
    var N = sum(fs), sx = sum(vs.map(function (v, i) { return v * fs[i]; })); if (sx % N) return null; var m = sx / N;
    var ss = sum(vs.map(function (v, i) { return (v - m) * (v - m) * fs[i]; })), V = Q(ss, N); if (!finite(V) || !ss) return null;
    var tbl = '<table class="ttbl"><tr><th>' + c.h + "(" + c.u + ")</th>" + vs.map(function (v) { return "<td>" + v + "</td>"; }).join("") + "</tr><tr><th>학생 수(명)</th>" + fs.map(function (v) { return "<td>" + v + "</td>"; }).join("") + "</tr></table>";
    return { pre: "다음 표는 학생 " + N + "명의 " + c.t + jo(c.t, "을") + " 조사하여 나타낸 것이다. 이 자료의 ", tbl: tbl, what: "분산", ans: V,
      errs: [Q(ss), Q(sum(vs.map(function (v) { return (v - m) * (v - m); })), k), Q(ss, k), Q(V[0] + V[1], V[1]), Q(ss, N - 1)].filter(finite),
      s: "평균 = " + sx + " ÷ " + N + " = " + m + ", 분산 = {" + vs.map(function (v, i) { return (v - m < 0 ? "(" + sg(v - m) + ")²" : (v - m) + "²") + " × " + fs[i]; }).join(" + ") + "} ÷ " + N + " = " + D(V),
      steps: [["평균 구하기", sx + " ÷ " + N + " = " + m + "(" + c.u + ")"], ["(편차)² × (도수)의 합 구하기", String(ss)], ["분산 구하기", ss + " ÷ " + N + " = " + D(V)]] };
  }); }
  // 평균·분산이 주어진 자료의 미지수 (x² + y², xy)
  function s_xy() { return retry(function () {
    var n = ri(4, 5), m = ri(4, 9), a = []; for (var i = 0; i < n - 2; i++) a.push(m + ri(-4, 4));
    var x = m + ri(-4, 4), y = m + ri(-4, 4); if (x === y) return null; var all = a.concat([x, y]);
    if (sum(all) !== n * m) return null; var ss = sum(all.map(function (v) { return (v - m) * (v - m); })); if (ss % n) return null; var V = ss / n;
    var ask = pick(["sq", "xy"]), sxy = x + y, sq = x * x + y * y, ans = ask === "sq" ? sq : x * y;
    var dl = a.concat(["x", "y"]);
    var restSq = sum(a.map(function (v) { return (v - m) * (v - m); }));
    return { pre: n + "개의 변량 " + dl.join(", ") + "의 평균이 " + m + "이고 분산이 " + V + "일 때, ", what: ask === "sq" ? "x² + y²의 값" : "xy의 값", ans: Q(ans),
      errs: ask === "sq" ? [Q(sq - 2 * m * sxy), Q(V * n), Q(x * y), Q(sq + 1), Q(sxy * sxy)] : [Q(sq), Q((sxy * sxy - sq)), Q(x * y + 1), Q(x * y - 1), Q(sxy)],
      s: "평균에서 x + y = " + m + " × " + n + " " + M + " " + sum(a) + " = " + sxy + ". 분산에서 (x " + M + " " + m + ")² + (y " + M + " " + m + ")² = " + V + " × " + n + " " + M + " " + restSq + " = " + (ss - restSq) +
        " → x² + y² " + M + " " + 2 * m + "(x + y) + " + 2 * m * m + " = " + (ss - restSq) + " → x² + y² = " + sq + (ask === "xy" ? ". (x + y)² = x² + y² + 2xy에서 xy = (" + sxy * sxy + " " + M + " " + sq + ") ÷ 2 = " + x * y : ""),
      steps: [["평균을 이용하여 x + y 구하기", "x + y = " + sxy], ["분산을 이용하여 x² + y² 구하기", "x² + y² = " + sq]].concat(ask === "xy" ? [["xy 구하기", "(x + y)² = x² + y² + 2xy → xy = " + x * y]] : []) };
  }); }
  // 평균과 표준편차 표 → 가장 고른 반 (글자 답)
  function s_cmp() { return retry(function () {
    var k = 5, nm = ["1반", "2반", "3반", "4반", "5반"], mean = [], sv = [], used = {};
    for (var i = 0; i < k; i++) { mean.push(ri(64, 80)); var v; do { v = ri(2, 12); } while (used[v]); used[v] = 1; sv.push(v); }
    var lo = sv.indexOf(Math.min.apply(null, sv)), hi = sv.indexOf(Math.max.apply(null, sv)), mhi = mean.indexOf(Math.max.apply(null, mean)), mlo = mean.indexOf(Math.min.apply(null, mean));
    if (mean.filter(function (v) { return v === mean[mhi]; }).length > 1 || mhi === lo) return null;
    var tbl = '<table class="ttbl"><tr><th>반</th>' + nm.map(function (x) { return "<td>" + x + "</td>"; }).join("") + "</tr><tr><th>평균(점)</th>" + mean.map(function (v) { return "<td>" + v + "</td>"; }).join("") + "</tr><tr><th>표준편차(점)</th>" + sv.map(function (v) { return "<td>" + v + "</td>"; }).join("") + "</tr></table>";
    var flip = pick([0, 1]), right = flip ? nm[hi] : nm[lo];
    return { str: 1, pre: "다음 표는 어느 중학교 3학년 5개 반의 수학 점수의 평균과 표준편차를 나타낸 것이다. ", tbl: tbl,
      what: flip ? "점수가 가장 고르지 않은 반" : "점수가 가장 고르게 분포된 반", ansS: right,
      wrongS: [flip ? nm[lo] : nm[hi], nm[mhi], nm[mlo]].concat(nm).filter(function (x, i, a) { return x !== right && a.indexOf(x) === i; }),
      s: "표준편차가 " + (flip ? "클" : "작을") + "수록 점수가 " + (flip ? "넓게 흩어져 있어요" : "평균 가까이 모여 있어요") + ". 표준편차가 가장 " + (flip ? "큰" : "작은") + " 반은 " + right + "이에요. (평균은 상관없어요)" };
  }); }
  /* =============== 상자그림 =============== */
  // 다섯 수치 요약을 상자그림 SVG로 (눈금 xt, 상자 bx, 수염 wk, 중앙값 md)
  function boxSvg(f, lo, hi, step, rows) {
    rows = rows || [{ f: f }]; var L = 22, W = 220, px = function (v) { return L + (v - lo) / (hi - lo) * W; }, h = 30 * rows.length + 26, s = "";
    s += '<line x1="' + L + '" y1="' + (h - 16) + '" x2="' + (L + W) + '" y2="' + (h - 16) + '" stroke="#222" stroke-width="0.8"/>';
    for (var v = lo; v <= hi + 1e-9; v += step) s += '<line x1="' + px(v) + '" y1="' + (h - 18) + '" x2="' + px(v) + '" y2="' + (h - 14) + '" stroke="#222" stroke-width="0.8"/><text class="xt" x="' + px(v) + '" y="' + (h - 4) + '" font-size="9" text-anchor="middle">' + v + "</text>";
    rows.forEach(function (r, i) {
      var y = 8 + i * 30, F = r.f, x0 = px(qs(F.q1)), x1 = px(qs(F.q3));
      if (r.name) s += '<text x="2" y="' + (y + 13) + '" font-size="9">' + r.name + "</text>";
      s += '<line class="wk" x1="' + px(F.min) + '" y1="' + (y + 9) + '" x2="' + x0 + '" y2="' + (y + 9) + '" stroke="#222" stroke-width="1"/>' +
        '<line class="wk" x1="' + x1 + '" y1="' + (y + 9) + '" x2="' + px(F.max) + '" y2="' + (y + 9) + '" stroke="#222" stroke-width="1"/>' +
        '<line x1="' + px(F.min) + '" y1="' + (y + 4) + '" x2="' + px(F.min) + '" y2="' + (y + 14) + '" stroke="#222" stroke-width="1"/>' +
        '<line x1="' + px(F.max) + '" y1="' + (y + 4) + '" x2="' + px(F.max) + '" y2="' + (y + 14) + '" stroke="#222" stroke-width="1"/>' +
        '<rect class="bx" x="' + x0 + '" y="' + y + '" width="' + (x1 - x0) + '" height="18" fill="#eef3fb" stroke="#222" stroke-width="1"' + (r.name ? ' data-n="' + r.name + '"' : "") + "/>" +
        '<line class="md" x1="' + px(qs(F.q2)) + '" y1="' + y + '" x2="' + px(qs(F.q2)) + '" y2="' + (y + 18) + '" stroke="#222" stroke-width="1.6"/>';
    });
    return '<svg class="sg bp" viewBox="0 0 ' + (L + W + 14) + " " + h + '" style="width:' + (rows.length > 1 ? 70 : 64) + 'mm">' + s + "</svg>";
  }
  function boxData(c, n) { // 사분위수가 모두 자연수 또는 .5인 자료
    var a = []; for (var i = 0; i < n; i++) a.push(ri(c.lo, c.hi)); var F = quart(a); if (F.max - F.min < 6) return null; return { a: srt(a), F: F };
  }
  var BQ = { q1: "제1사분위수", q2: "중앙값", q3: "제3사분위수", iqr: "사분위수 범위", rng: "범위" };
  function bVal(F, k) { return k === "q1" ? F.q1 : k === "q2" ? F.q2 : k === "q3" ? F.q3 : k === "iqr" ? Q(F.q3[0] * F.q1[1] - F.q1[0] * F.q3[1], F.q3[1] * F.q1[1]) : Q(F.max - F.min); }
  function s_quart(lv) { return retry(function () {
    var c = pick(CTX.slice(0, 6)), n = pick(lv ? [10, 12] : [8, 10]), b = boxData(c, n); if (!b) return null; var F = b.F, k = lv ? pick(["iqr", "iqr", "q3"]) : pick(["q1", "q3", "q2", "rng"]);
    var A = bVal(F, k), h = n / 2;
    var wrong = [F.q1, F.q3, F.q2, Q(F.max - F.min), Q(b.a[h / 2 | 0]), Q(b.a[h + (h / 2 | 0)]), Q(F.max), Q(F.min)];
    if (k === "iqr") wrong = wrong.concat([Q(b.a[n - 1 - (h / 2 | 0)] - b.a[h / 2 | 0]), Q(qs(F.q3) - F.min), Q(F.max - qs(F.q1))]);
    return { pre: head(c, n) + U(c) + dataBox(b.a) + "<br>이 자료의 ", what: BQ[k], u: c.u, ans: A, errs: wrong,
      s: "크기순 자료에서 아래쪽 " + h + "개의 중앙값 Q₁ = " + D(F.q1) + ", 중앙값 " + D(F.q2) + ", 위쪽 " + h + "개의 중앙값 Q₃ = " + D(F.q3) + (k === "iqr" ? " → Q₃ " + M + " Q₁ = " + D(A) : k === "rng" ? " / 범위 = " + F.max + " " + M + " " + F.min + " = " + D(A) : ""),
      steps: k === "iqr" ? [["제1사분위수 구하기", "아래쪽 " + h + "개의 중앙값 " + D(F.q1)], ["제3사분위수 구하기", "위쪽 " + h + "개의 중앙값 " + D(F.q3)], ["사분위수 범위 구하기", D(F.q3) + " " + M + " " + D(F.q1) + " = " + D(A) + "(" + c.u + ")"]] : undefined };
  }); }
  function axis(F) { var lo = Math.floor(F.min / 5) * 5, hi = Math.ceil(F.max / 5) * 5; if (hi === lo) hi += 5; var st = hi - lo > 30 ? 10 : 5; lo = Math.floor(lo / st) * st; hi = Math.ceil(hi / st) * st; return [lo, hi, st]; }
  // 상자그림 읽기: 다섯 수치를 눈금에 맞게(정수) 그림
  function nice(c) { // 눈금 위(또는 눈금 사이 한가운데)에 오는 다섯 수치
    var score = c.u === "점", st = score ? 10 : 5, lo = score ? 40 : Math.floor(c.lo / st) * st, k = score ? 6 : Math.round((Math.ceil(c.hi / st) * st - lo) / st), p = [];
    var i0 = ri(0, 1), i4 = ri(k - 1, k); if (i4 - i0 < 4) return null;
    var i1 = ri(i0 + 1, i4 - 3), i2 = ri(i1 + 1, i4 - 2), i3 = ri(i2 + 1, i4 - 1);
    [i0, i1, i2, i3, i4].forEach(function (j) { p.push(lo + j * st); });
    if (pick([0, 0, 1])) p[2] += st / 2;
    return { F: { min: p[0], q1: Q(p[1]), q2: Q(p[2] * 2, 2), q3: Q(p[3]), max: p[4] }, lo: lo, hi: lo + k * st, st: st };
  }
  function s_boxr(lv) { return retry(function () {
    var c = pick(CTX.slice(4, 6)), g = nice(c); if (!g) return null; var F = g.F, n = pick([20, 24, 28, 32, 40]);
    var fig = boxSvg(F, g.lo, g.hi, g.st), k = lv ? pick(["top", "iqr", "rng", "between"]) : pick(["q1", "q3", "q2", "iqr", "rng"]), pre = "다음은 어느 반 학생 " + n + "명의 " + c.t + jo(c.t, "을") + " 조사하여 나타낸 상자그림이다. ";
    if (k === "top") { var top = qs(F.q3); return { pre: pre + "이 반에서 " + c.h + jo(c.h, "이") + " 높은 쪽에서 25% 안에 드는 학생은 적어도 몇 " + c.u + " 이상인지 구하세요.", wq: pre + "이 반에서 " + c.h + jo(c.h, "이") + " 높은 쪽에서 25% 안에 드는 학생은 적어도 몇 " + c.u + " 이상인지 구하세요.", eq: pre + "이 반에서 " + c.h + jo(c.h, "이") + " 높은 쪽에서 25% 안에 드는 학생의 " + c.h + jo(c.h, "은") + " 적어도 몇 " + c.u + " 이상인가?", what: c.h, u: c.u, ans: F.q3, fig: fig,
      errs: [F.q2, F.q1, Q(F.max), Q(top + g.st), Q(top - g.st)], s: "높은 쪽 25%는 제3사분위수 이상이에요 → " + D(F.q3) + c.u + " 이상" }; }
    if (k === "between") { return { pre: pre + "제1사분위수 이상 제3사분위수 이하인 학생은 약 몇 명인지 구하세요.", wq: pre + "제1사분위수 이상 제3사분위수 이하인 학생은 약 몇 명인지 구하세요.", eq: pre + "제1사분위수 이상 제3사분위수 이하인 학생은 약 몇 명인가?", what: "학생 수", u: "명", ans: Q(n / 2), fig: fig,
      errs: [Q(n / 4), Q(n * 3 / 4), Q(n), Q(n / 2 + 2), Q(n / 2 - 2)], s: "상자 부분(Q₁ ~ Q₃)에는 전체의 약 50%가 있어요 → " + n + " × 0.5 = " + n / 2 + "(명)" }; }
    var A = bVal(F, k);
    return { pre: pre + "이 자료의 ", what: BQ[k], u: c.u, ans: A, fig: fig, errs: [F.q1, F.q3, F.q2, Q(F.max - F.min), Q(F.max), Q(F.min), bVal(F, "iqr")],
      s: "최솟값 " + F.min + ", 제1사분위수 " + D(F.q1) + ", 중앙값 " + D(F.q2) + ", 제3사분위수 " + D(F.q3) + ", 최댓값 " + F.max + (k === "iqr" ? " → " + D(F.q3) + " " + M + " " + D(F.q1) + " = " + D(A) : k === "rng" ? " → " + F.max + " " + M + " " + F.min + " = " + D(A) : "") };
  }); }
  // 두 반 상자그림 비교 (글자 답)
  function s_box2() { return retry(function () {
    var c = CTX[5], A = nice(c), B = nice(c); if (!A || !B) return null; var lo = Math.min(A.lo, B.lo), hi = Math.max(A.hi, B.hi);
    var I = [qs(bVal(A.F, "iqr")), qs(bVal(B.F, "iqr"))], Rg = [A.F.max - A.F.min, B.F.max - B.F.min], Md = [qs(A.F.q2), qs(B.F.q2)];
    if (I[0] === I[1] || Rg[0] === Rg[1] || Md[0] === Md[1]) return null;
    var fig = boxSvg(null, lo, hi, A.st, [{ name: "1반", f: A.F }, { name: "2반", f: B.F }]);
    var ask = pick(["iqr", "rng", "med"]), v = { iqr: I, rng: Rg, med: Md }[ask], big = v[0] > v[1] ? "1반" : "2반", w = { iqr: "사분위수 범위가 더 큰 반", rng: "범위가 더 큰 반", med: "중앙값이 더 큰 반" }[ask];
    return { str: 1, pre: "다음은 어느 중학교 1반과 2반 학생들의 " + c.t + jo(c.t, "을") + " 조사하여 나타낸 상자그림이다. ", fig: fig, what: w, ansS: big,
      wrongS: [big === "1반" ? "2반" : "1반", "두 반이 같다", "알 수 없다", "1반과 2반 모두"],
      s: "1반: " + { iqr: "Q₃ " + M + " Q₁ = " + I[0], rng: "최댓값 " + M + " 최솟값 = " + Rg[0], med: "중앙값 " + Md[0] }[ask] + ", 2반: " + { iqr: "Q₃ " + M + " Q₁ = " + I[1], rng: "최댓값 " + M + " 최솟값 = " + Rg[1], med: "중앙값 " + Md[1] }[ask] + " → " + big };
  }); }
  // 시험용: 두 반 상자그림의 다섯 수치와 그림
  S.box2raw = function () { return retry(function () {
    var c = CTX[5], A = nice(c), B = nice(c); if (!A || !B) return null;
    var lo = Math.min(A.lo, B.lo), hi = Math.max(A.hi, B.hi);
    return { F: [A.F, B.F], fig: boxSvg(null, lo, hi, A.st, [{ name: "1반", f: A.F }, { name: "2반", f: B.F }]), c: c };
  }); };
  Object.assign(S, { s_dev: function () { return s_dev(0); }, s_dev1: function () { return s_dev(1); }, s_dev2: function () { return s_dev(2); },
    s_var: function () { return s_var(0); }, s_var1: function () { return s_var(1); }, s_var2: function () { return s_var(2); }, s_devv: function () { return s_devv(0); }, s_devv1: function () { return s_devv(1); },
    s_ftbl: s_ftbl, s_xy: s_xy, s_cmp: s_cmp, s_quart: function () { return s_quart(0); }, s_quart1: function () { return s_quart(1); },
    s_boxr: function () { return s_boxr(0); }, s_boxr1: function () { return s_boxr(1); }, s_box2: s_box2 });

  /* =============== 산점도와 상관관계 =============== */
  var PAIRS = [["수학 점수", "과학 점수", "점"], ["1차 점수", "2차 점수", "점"], ["국어 점수", "영어 점수", "점"], ["중간고사 점수", "기말고사 점수", "점"]];
  // 산점도 SVG: 점 sp, 눈금 xt·yt (값 그대로)
  function scatter(P, lo, hi, st, lab) {
    var L = 28, B = 164, W = 150, px = function (v) { return L + (v - lo) / (hi - lo) * W; }, py = function (v) { return B - (v - lo) / (hi - lo) * W; }, s = "";
    for (var v = lo; v <= hi + 1e-9; v += st) {
      s += '<line x1="' + px(v) + '" y1="' + B + '" x2="' + px(v) + '" y2="' + (B - W) + '" stroke="#ccc" stroke-width="0.5" stroke-dasharray="2 1.5"/><line x1="' + L + '" y1="' + py(v) + '" x2="' + (L + W) + '" y2="' + py(v) + '" stroke="#ccc" stroke-width="0.5" stroke-dasharray="2 1.5"/>';
      s += '<text class="xt" x="' + px(v) + '" y="' + (B + 11) + '" font-size="9" text-anchor="middle">' + v + '</text><text class="yt" x="' + (L - 3) + '" y="' + py(v) + '" font-size="9" text-anchor="end" dominant-baseline="central">' + v + "</text>";
    }
    s += '<line x1="' + L + '" y1="' + B + '" x2="' + (L + W + 6) + '" y2="' + B + '" stroke="#222" stroke-width="0.9"/><line x1="' + L + '" y1="' + B + '" x2="' + L + '" y2="' + (B - W - 6) + '" stroke="#222" stroke-width="0.9"/>';
    s += '<text x="' + (L + W + 4) + '" y="' + (B + 20) + '" font-size="9" text-anchor="end">' + lab[0] + "(" + lab[2] + ')</text><text x="' + 2 + '" y="' + (B - W - 6) + '" font-size="9">' + lab[1] + "(" + lab[2] + ")</text>";
    P.forEach(function (p) { s += '<circle class="sp" cx="' + px(p[0]) + '" cy="' + py(p[1]) + '" r="2.6" fill="#222"/>'; });
    return '<svg class="sg sc" viewBox="0 0 ' + (L + W + 14) + " " + (B + 24) + '" style="width:58mm">' + s + "</svg>";
  }
  function pts(n, lo, hi, st, kind) { // 눈금 칸의 꼭짓점 위에 서로 다른 점
    var k = (hi - lo) / st, P = [], seen = {}, tries = 0;
    while (P.length < n && tries++ < 2000) {
      var x = ri(1, k), y = kind === "pos" ? x + ri(-1, 1) : kind === "neg" ? k + 1 - x + ri(-1, 1) : ri(1, k);
      if (y < 1 || y > k || seen[x + "," + y]) continue; // 축 위(0칸)에는 점을 두지 않아요
      seen[x + "," + y] = 1; P.push([lo + x * st, lo + y * st]);
    }
    return P.length === n ? P : null;
  }
  function c_read(lv) { return retry(function () {
    var lab = pick(PAIRS), lo = 50, hi = 100, st = 10, n = pick([8, 9, 10, 10, 11, 12]), P = pts(n, lo, hi, st, pick(["pos", "pos", "free"])); if (!P) return null;
    var fig = scatter(P, lo, hi, st, lab), pre = "다음 산점도는 어느 반 학생 " + n + "명의 " + lab[0] + "와 " + lab[1] + "를 조사하여 나타낸 것이다. ", k = pick([70, 80, 90]), c;
    var a0 = lab[0].replace(/ 점수$/, ""), a1 = lab[1].replace(/ 점수$/, "");
    var Qs = [
      { t: a0 + " 점수가 " + a1 + " 점수보다 높은 학생 수", f: function (p) { return p[0] > p[1]; } },
      { t: a0 + " 점수와 " + a1 + " 점수가 같은 학생 수", f: function (p) { return p[0] === p[1]; } },
      { t: "두 점수가 모두 " + k + "점 이상인 학생 수", f: function (p) { return p[0] >= k && p[1] >= k; } },
      { t: a0 + " 점수가 " + k + "점 이상인 학생 수", f: function (p) { return p[0] >= k; } },
      { t: "두 점수의 합이 " + (2 * k) + "점 이상인 학생 수", f: function (p) { return p[0] + p[1] >= 2 * k; } },
      { t: "두 점수 중 적어도 하나가 " + k + "점 미만인 학생 수", f: function (p) { return p[0] < k || p[1] < k; } }
    ];
    if (lv) {
      var mode = pick(["pct", "avg", "diff"]);
      if (mode === "pct") { var q = pick(Qs.slice(0, 3)), cnt = P.filter(q.f).length, A = Q(cnt * 100, n); if (!finite(A) || !cnt) return null;
        return { pre: pre + q.t.replace(/인 학생 수$/, "인 학생은 전체의 몇 %인지 구하세요.").replace(/높은 학생 수$/, "높은 학생은 전체의 몇 %인지 구하세요.").replace(/같은 학생 수$/, "같은 학생은 전체의 몇 %인지 구하세요."), what: "비율", u: "%", ans: A, fig: fig, pct: 1, st: 100 / n,
          wq: pre + q.t.replace(/학생 수$/, "학생은 전체의 몇 %인지 구하세요."), eq: pre + q.t.replace(/학생 수$/, "학생은 전체의 몇 %인가?"),
          errs: [Q(cnt), Q((cnt + 1) * 100, n), Q((cnt - 1) * 100, n), Q((n - cnt) * 100, n)], s: "조건에 맞는 점 " + cnt + "개 → " + cnt + " ÷ " + n + " × 100 = " + D(A) + "(%)" }; }
      if (mode === "avg") { var sel = P.filter(function (p) { return p[0] >= 90; }); if (sel.length < 2) return null; var A2 = Q(sum(sel.map(function (p) { return p[1]; })), sel.length); if (!finite(A2)) return null;
        var t = a0 + " 점수가 90점 이상인 학생들의 " + a1 + " 점수의 평균";
        return { pre: pre + t + "을 구하세요.", wq: pre + t + "을 구하세요.", eq: pre + t + "은?", what: "평균", u: "점", ans: A2, fig: fig, st: 5,
          errs: [Q(sum(sel.map(function (p) { return p[0]; })), sel.length), Q(sum(sel.map(function (p) { return p[1]; })), n), Q(A2[0] + 5 * A2[1], A2[1]), Q(A2[0] - 5 * A2[1], A2[1])], s: "해당 학생 " + sel.length + "명의 " + a1 + " 점수: " + sel.map(function (p) { return p[1]; }).join(", ") + " → 평균 " + D(A2) + "점",
          steps: [["조건에 맞는 학생 찾기", sel.length + "명: " + sel.map(function (p) { return "(" + p[0] + ", " + p[1] + ")"; }).join(", ")], ["평균 구하기", "(" + sel.map(function (p) { return p[1]; }).join(" + ") + ") ÷ " + sel.length + " = " + D(A2) + "(점)"]] }; }
      var mx = Math.max.apply(null, P.map(function (p) { return Math.abs(p[0] - p[1]); })); if (!mx) return null; var w = P.filter(function (p) { return Math.abs(p[0] - p[1]) === mx; }).length;
      return { pre: pre + "두 점수의 차가 가장 큰 학생의 두 점수의 차는 몇 점인지 구하세요.", wq: pre + "두 점수의 차가 가장 큰 학생의 두 점수의 차는 몇 점인지 구하세요.", eq: pre + "두 점수의 차가 가장 큰 학생의 두 점수의 차는?", what: "차", u: "점", ans: Q(mx), fig: fig, st: 10,
        errs: [Q(mx - 10), Q(mx + 10), Q(mx - 20), Q(50)], s: "대각선(두 점수가 같은 선)에서 가장 멀리 떨어진 점 → 차 " + mx + "점" };
    }
    c = pick(Qs); var cnt0 = P.filter(c.f).length; if (!cnt0) return null;
    return { pre: pre + c.t.replace(/ 수$/, "") + "의 ", what: "수", u: "명", ans: Q(cnt0), fig: fig, errs: [Q(cnt0 + 1), Q(cnt0 - 1), Q(n - cnt0), Q(cnt0 + 2)].filter(function (q) { return q[0] > 0; }),
      s: "산점도에서 조건에 맞는 점을 세면 " + cnt0 + "명" };
  }); }
  // 상관관계 판단 (산점도 모양 → 글자 답)
  var KIND = { pos: "양의 상관관계", neg: "음의 상관관계", none: "상관관계가 없다" };
  function c_kind() { return retry(function () {
    var kind = pick(["pos", "neg", "none"]), P = pts(ri(12, 16), 0, 10, 1, kind === "none" ? "free" : kind); if (!P) return null;
    var xs = P.map(function (p) { return p[0]; }), ys = P.map(function (p) { return p[1]; }), mx = sum(xs) / P.length, my = sum(ys) / P.length;
    var sxy = sum(P.map(function (p) { return (p[0] - mx) * (p[1] - my); })), sxx = sum(xs.map(function (v) { return (v - mx) * (v - mx); })), syy = sum(ys.map(function (v) { return (v - my) * (v - my); })), r = sxy / Math.sqrt(sxx * syy);
    if (kind === "pos" && r < 0.75 || kind === "neg" && r > -0.75 || kind === "none" && Math.abs(r) > 0.2) return null;
    var fig = scatter(P, 0, 10, 2, ["x", "y", "단위 생략"]).replace(/\(단위 생략\)/g, "");
    return { str: 1, pre: "다음 산점도에서 두 변량 x, y 사이의 ", what: "상관관계", fig: fig, ansS: KIND[kind], wrongS: ["양의 상관관계", "음의 상관관계", "상관관계가 없다", "x가 커지면 y도 항상 커진다", "x가 커지면 y는 항상 작아진다"].filter(function (x) { return x !== KIND[kind]; }),
      s: kind === "pos" ? "x가 커질수록 y도 대체로 커지므로 양의 상관관계예요." : kind === "neg" ? "x가 커질수록 y는 대체로 작아지므로 음의 상관관계예요." : "x가 커질 때 y가 커지는지 작아지는지 분명하지 않으므로 상관관계가 없어요." };
  }); }
  // 실생활 두 변량
  var REAL = [
    ["키와 몸무게", "pos"], ["여름철 기온과 아이스크림 판매량", "pos"], ["공부 시간과 시험 성적", "pos"], ["자동차의 주행 거리와 소모된 연료의 양", "pos"], ["도시의 인구수와 교통량", "pos"], ["통화 시간과 통화 요금", "pos"],
    ["산의 높이와 기온", "neg"], ["자동차의 속력과 목적지까지 걸리는 시간", "neg"], ["물건의 가격과 판매량", "neg"], ["겨울철 기온과 난방비", "neg"], ["운동량과 체지방률", "neg"], ["컴퓨터 게임 시간과 수면 시간", "neg"],
    ["키와 수학 성적", "none"], ["발의 크기와 지능 지수", "none"], ["몸무게와 시력", "none"], ["머리카락의 길이와 키", "none"], ["가방의 무게와 국어 성적", "none"]
  ];
  function c_real() { return retry(function () {
    var it = pick(REAL);
    return { str: 1, pre: it[0] + " 사이에 어떤 상관관계가 있는지 쓰세요.", wq: "두 변량 " + it[0] + " 사이에는 어떤 상관관계가 있는지 쓰세요.", what: "상관관계", ansS: KIND[it[1]], wrongS: [KIND.pos, KIND.neg, KIND.none].filter(function (x) { return x !== KIND[it[1]]; }), s: it[0] + ": " + KIND[it[1]] + (it[1] === "none" ? "" : "가 있어요") + "." };
  }); }
  // 산점도 해석: 대각선 위·아래 비교, 그룹 비교 (lv2)
  function c_line() { return retry(function () {
    var lab = pick(PAIRS), n = pick([8, 10, 10]), P = pts(n, 50, 100, 10, "pos"); if (!P) return null;
    var up = P.filter(function (p) { return p[1] > p[0]; }).length, dn = P.filter(function (p) { return p[1] < p[0]; }).length, eqn = n - up - dn; if (!up || !dn) return null;
    var a0 = lab[0].replace(/ 점수$/, ""), a1 = lab[1].replace(/ 점수$/, ""), fig = scatter(P, 50, 100, 10, lab), A = Q(up * 100, n); if (!finite(A)) return null;
    var t = "다음 산점도는 어느 반 학생 " + n + "명의 " + lab[0] + "와 " + lab[1] + "를 조사하여 나타낸 것이다. " + a1 + " 점수가 " + a0 + " 점수보다 높은 학생은 전체의 몇 %인지 구하세요.";
    return { pre: t, wq: t, eq: t.replace("인지 구하세요.", "인가?"), what: "비율", u: "%", ans: A, fig: fig, pct: 1, st: 100 / n,
      errs: [Q(dn * 100, n), Q((up + eqn) * 100, n), Q(up), Q((up + 1) * 100, n), Q((up - 1) * 100, n)],
      s: "두 점수가 같은 점을 이은 대각선보다 위쪽에 있는 점 " + up + "개 → " + up + " ÷ " + n + " × 100 = " + D(A) + "(%)",
      steps: [["대각선(두 점수가 같은 선)보다 위쪽의 점 세기", up + "명"], ["백분율 구하기", up + " ÷ " + n + " × 100 = " + D(A) + "(%)"]] };
  }); }
  Object.assign(S, { c_read: function () { return c_read(0); }, c_read1: function () { return c_read(1); }, c_kind: c_kind, c_real: c_real, c_line: c_line });

  /* ---------- 문제지(index.html)용 단원 ---------- */
  function W(sc) {
    var q = sc.wq || sc.pre + sc.what + jo(sc.what, "을") + " 구하세요.";
    if (sc.str && !sc.wq) q = sc.pre + sc.what + jo(sc.what, "을") + " 쓰세요.";
    if (sc.str && /쓰세요\.$/.test(sc.pre)) q = sc.wq || sc.pre;
    var a = sc.str ? sc.ansS : sc.x ? "x = " + show(sc) : show(sc);
    return { q: q + (sc.tbl ? "<br>" + sc.tbl : "") + (sc.fig ? "<br>" + figBox(sc.fig) : ""), a: a, s: sc.s, fig: true, key: q + "|" + a };
  }
  function lv(list) { return list.map(function (g) { return function () { return W(g()); }; }); }
  var UNITS = [
    { id: "disp", name: "산포도와 상자그림", base: [S.s_dev, S.s_var, S.s_devv, S.s_quart, S.s_boxr, S.s_cmp],
      pro: [[S.s_dev1, S.s_var1, S.s_devv, S.s_ftbl, S.s_quart1, S.s_boxr, S.s_cmp, S.s_box2], [S.s_dev2, S.s_var2, S.s_devv1, S.s_xy, S.s_ftbl, S.s_quart1, S.s_boxr1, S.s_box2, S.s_xy, S.s_var2]] },
    { id: "corr", name: "산점도와 상관관계", base: [S.c_read, S.c_kind, S.c_real],
      pro: [[S.c_read, S.c_read1, S.c_kind, S.c_real, S.c_line], [S.c_read1, S.c_line, S.c_kind, S.c_read1, S.c_real]] }
  ];
  var units = UNITS.map(function (u) {
    var base = lv(u.base);
    return { id: u.id, grade: "중3", name: u.name, fig: true, gen: function () { return pick(base)(); }, pro: [lv(u.pro[0]), lv(u.pro[1])] };
  });
  return { S: S, units: units, show: show, figBox: figBox, jo: jo, D: D, Q: Q, finite: finite, R: RR, REAL: REAL, KIND: KIND };
};
