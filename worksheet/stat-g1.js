/* 중1 통계 단원 2개: 대푯값(rep), 자료의 정리와 해석(freq) — 2022 개정 교육과정 순서
   - 문제 장면(scene)을 문제지(index.html)와 모의고사(exam-g1d.js)가 함께 써요. 모양은 도형 단원과 같아요:
     { pre: 앞 문장, what: 묻는 것, tbl: 표(HTML), fig: 그래프(SVG), ans: 정답(수 또는 [분자, 분모]), u: 단위,
       dec: 정답을 소수로 쓰는지, errs: 학생들이 자주 하는 실수로 나오는 값, s: 풀이, steps: 서술형 채점 단계 }
     답이 글자인 장면은 { str: 1, ansS: 정답 글자, wrongS: [오답 글자] }.
   - 그래프(히스토그램·도수분포다각형)는 실제 도수대로 그려요. 검산기(exam-check/stat.js)가 그림 속 막대 높이를
     눈금으로 재서 도수를 다시 읽고 답을 확인해요.
   - 교재 문제를 옮기지 않고, 같은 유형을 숫자와 상황을 바꿔 새로 만들어요. */
window.makeStatG1 = function (H, G1) {
  "use strict";
  var ri = H.ri, pick = H.pick, num = H.num, gcd = H.gcd, M = "−";
  var jo = G1.jo, figBox = G1.figBox;
  function Q(n, d) { if (d === undefined) d = 1; if (d < 0) { n = -n; d = -d; } var g = gcd(Math.abs(n), d) || 1; return [n / g, d / g]; }
  function retry(f) { for (var i = 0; i < 3000; i++) { var r = f(); if (r) return r; } throw new Error("문제를 만들지 못했어요"); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = ri(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function sum(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
  function srt(a) { return a.slice().sort(function (x, y) { return x - y; }); }
  // 유한소수인 유리수를 소수 글자로 (77.5, 0.15)
  function D(q) {
    q = Array.isArray(q) ? Q(q[0], q[1]) : Q(q); var n = q[0], d = q[1], k = 0;
    if (!finite(q)) return (n < 0 ? M : "") + '<span class="fr"><span>' + Math.abs(n) + "</span><span>" + d + "</span></span>"; // 유한소수가 아니면 분수로
    while (k < 6 && (n * Math.pow(10, k)) % d !== 0) k++;
    var v = n * Math.pow(10, k) / d, neg = v < 0; v = Math.abs(v);
    var s = String(v); if (k) { while (s.length <= k) s = "0" + s; s = s.slice(0, s.length - k) + "." + s.slice(s.length - k); }
    var ip = s.split(".")[0], fp = s.split(".")[1];
    return (neg ? M : "") + num(+ip) + (fp ? "." + fp : "");
  }
  function finite(q) { var d = Q(q[0], q[1])[1]; if (!d || !isFinite(d)) return false; while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5; return d === 1; }
  function show(sc, v) { v = v === undefined ? sc.ans : v; return D(v) + (sc.u || ""); }
  function med(a) { var s = srt(a), n = s.length; return n % 2 ? Q(s[(n - 1) / 2]) : Q(s[n / 2 - 1] + s[n / 2], 2); }
  function freqOf(a) { var f = {}; a.forEach(function (v) { f[v] = (f[v] || 0) + 1; }); return f; }
  function modes(a) { var f = freqOf(a), mx = 0, k; for (k in f) mx = Math.max(mx, f[k]); return Object.keys(f).filter(function (k) { return f[k] === mx; }).map(Number).sort(function (x, y) { return x - y; }); }
  function list(a) { return a.map(function (v) { return num(v); }).join(", "); }
  function was(w) { return jo(w, "이") === "이" ? "이었다" : "였다"; } // 82회였다, 0.12였다, 7명이었다
  function dataBox(a) { return '<br><span class="sdat">' + list(a) + "</span>"; }

  /* ---------- 자료의 상황 (무엇을 · 단위 · 범위) ---------- */
  var CTX = [
    { t: "수학 수행평가 점수", h: "점수", u: "점", lo: 4, hi: 10, who: "학생" },
    { t: "일주일 동안 운동한 시간", h: "운동 시간", u: "시간", lo: 1, hi: 12, who: "학생" },
    { t: "턱걸이 기록", h: "기록", u: "회", lo: 2, hi: 15, who: "학생" },
    { t: "제기차기 기록", h: "기록", u: "개", lo: 3, hi: 20, who: "학생" },
    { t: "한 달 동안 읽은 책의 수", h: "책의 수", u: "권", lo: 1, hi: 9, who: "학생" },
    { t: "하루 동안 마신 물의 양", h: "물의 양", u: "컵", lo: 2, hi: 9, who: "학생" },
    { t: "윗몸 일으키기 기록", h: "기록", u: "회", lo: 15, hi: 45, who: "학생" },
    { t: "줄넘기 기록", h: "기록", u: "회", lo: 40, hi: 90, who: "학생" },
    { t: "수학 시험 점수", h: "점수", u: "점", lo: 55, hi: 100, who: "학생" },
    { t: "한 달 동안 도서관을 방문한 횟수", h: "방문 횟수", u: "회", lo: 0, hi: 12, who: "학생" }
  ];
  function headJ(c, n, extra) { return "다음은 어느 반 " + c.who + " " + n + "명의 " + c.t + jo(c.t, "을") + " 조사하여 나타낸 것이다. " + (extra || ""); }
  function data(c, n, opt) { opt = opt || {}; var a = []; for (var i = 0; i < n; i++) a.push(ri(c.lo, c.hi)); return a; }
  function U(c) { return "(단위: " + c.u + ")"; }

  /* =============== 대푯값 =============== */
  var S = {};
  // 평균
  function m_mean(lv) { return retry(function () {
    var c = pick(CTX), n = ri(5, lv ? 9 : 8), a = data(c, n), s = sum(a), A = Q(s, n);
    if (!finite(A) || (lv ? A[1] > 2 : A[1] !== 1)) return null;
    if (new Set(a).size < 3) return null;
    var md = med(a);
    return { pre: headJ(c, n, U(c)) + dataBox(a) + "<br>이 자료의 ", what: "평균", ans: A, u: c.u,
      errs: [Q(s), Q(s, n - 1), Q(s, n + 1), md, Q(A[0] + A[1], A[1]), Q(A[0] - A[1], A[1])],
      s: "(평균) = (변량의 총합) ÷ (변량의 개수) = " + num(s) + " ÷ " + n + " = " + D(A) + "(" + c.u + ")",
      steps: [["변량의 총합 구하기", list(a).replace(/, /g, " + ") + " = " + num(s)], ["평균 구하기", num(s) + " ÷ " + n + " = " + D(A) + "(" + c.u + ")"]] };
  }); }
  // 중앙값
  function m_med(lv) { return retry(function () {
    var c = pick(CTX), n = lv ? pick([6, 8, 10, 7, 9]) : pick([5, 7, 9, 6, 8]), a = data(c, n), s = srt(a), A = med(a);
    if (new Set(a).size < n - 1) return null;
    var raw = n % 2 ? a[(n - 1) / 2] : null, mid = n % 2 ? null : Q(a[n / 2 - 1] + a[n / 2], 2); // 크기순으로 늘어놓지 않고 가운데를 고른 실수
    if (raw !== null && raw === s[(n - 1) / 2]) return null; if (mid && mid[0] * A[1] === A[0] * mid[1]) return null;
    var e = [n % 2 ? Q(raw) : mid, n % 2 ? Q(s[(n - 1) / 2 - 1]) : Q(s[n / 2 - 1]), n % 2 ? Q(s[(n + 1) / 2]) : Q(s[n / 2])];
    var mean = Q(sum(a), n); if (finite(mean) && mean[1] <= 2) e.push(mean);
    var how = n % 2 ? "변량이 " + n + "개(홀수)이므로 " + ((n + 1) / 2) + "번째 값인 " + D(A)
      : "변량이 " + n + "개(짝수)이므로 " + (n / 2) + "번째와 " + (n / 2 + 1) + "번째 값의 평균인 (" + s[n / 2 - 1] + " + " + s[n / 2] + ") ÷ 2 = " + D(A);
    return { pre: headJ(c, n, U(c)) + dataBox(a) + "<br>이 자료의 ", what: "중앙값", ans: A, u: c.u, errs: e,
      s: "작은 값부터 크기순으로 나열하면 " + list(s) + "<br>" + how + "(" + c.u + ")",
      steps: [["작은 값부터 크기순으로 나열하기", list(s)], ["중앙값 구하기", how + "(" + c.u + ")"]] };
  }); }
  // 최빈값 (하나)
  function m_mode() { return retry(function () {
    var c = pick(CTX.filter(function (x) { return x.hi - x.lo <= 15; })), n = ri(7, 11), a = data(c, n), f = freqOf(a), mo = modes(a);
    if (mo.length !== 1) return null; var mf = f[mo[0]]; if (mf < 2 || mf === n) return null;
    var others = Object.keys(f).map(Number).filter(function (k) { return k !== mo[0]; }).sort(function (x, y) { return f[y] - f[x]; });
    var e = [med(a), Q(mf), Q(others[0]), Q(srt(a)[n - 1])]; var mean = Q(sum(a), n); if (mean[1] === 1) e.push(mean);
    return { pre: headJ(c, n, U(c)) + dataBox(a) + "<br>이 자료의 ", what: "최빈값", ans: Q(mo[0]), u: c.u, errs: e,
      s: "가장 많이 나타나는 값이 최빈값이에요. " + mo[0] + c.u + jo(c.u, "이") + " " + mf + "번으로 가장 많아요. → 최빈값: " + mo[0] + c.u };
  }); }
  // 평균이 주어질 때 x
  function m_unk() { return retry(function () {
    var c = pick(CTX), n = ri(4, 7), a = data(c, n - 1), m = ri(c.lo + 1, c.hi - 1), x = m * n - sum(a);
    if (x < c.lo || x > c.hi || a.indexOf(x) >= 0 && pick([0, 1])) return null;
    var at = ri(0, n - 1), b = a.slice(0, at).concat(["x"], a.slice(at));
    return { pre: "다음은 " + c.who + " " + n + "명의 " + c.t + jo(c.t, "을") + " 조사하여 나타낸 것이다. " + U(c) + "<br>" + '<span class="sdat">' + b.join(", ") + "</span><br>이 자료의 평균이 " + m + c.u + "일 때, ", what: "x의 값", ans: Q(x), x: 1,
      errs: [Q(m * (n - 1) - sum(a)), Q(m * n - sum(a) + m), Q(m), Q(sum(a) - m * (n - 2)), Q(x + 1), Q(x - 1)].filter(function (q) { return q[0] >= 0 && q[0] !== x; }),
      s: "(" + b.join(" + ") + ") ÷ " + n + " = " + m + "이므로 " + num(sum(a)) + " + x = " + num(m * n) + " → x = " + x,
      steps: [["평균으로 식 세우기", "(" + num(sum(a)) + " + x) ÷ " + n + " = " + m], ["x의 값 구하기", num(sum(a)) + " + x = " + num(m * n) + " → x = " + x]] };
  }); }
  // 크기순 자료에서 중앙값이 주어질 때 x (짝수 개)
  function m_medx() { return retry(function () {
    var c = pick(CTX.filter(function (x) { return x.hi - x.lo >= 8; })), n = pick([6, 8]), a = srt(data(c, n)), k = n / 2;
    var x = a[k], o = a[k - 1]; if (x === o || x === a[k + 1]) return null; if (new Set(a).size < n - 1) return null;
    var Mm = Q(o + x, 2), b = a.map(function (v, i) { return i === k ? "x" : num(v); });
    return { pre: "다음은 " + c.who + " " + n + "명의 " + c.t + jo(c.t, "을") + " 작은 값부터 크기순으로 나열한 것이다. " + U(c) + '<br><span class="sdat">' + b.join(", ") + "</span><br>이 자료의 중앙값이 " + D(Mm) + c.u + "일 때, ", what: "x의 값", ans: Q(x), x: 1,
      errs: [Mm, Q(2 * Mm[0] / Mm[1]), Q(Math.round(Mm[0] / Mm[1] * 2 + o)), Q(2 * Mm[0] / Mm[1] - a[k + 1])],
      s: "변량이 " + n + "개이므로 중앙값은 " + k + "번째와 " + (k + 1) + "번째 값의 평균이에요. (" + o + " + x) ÷ 2 = " + D(Mm) + " → x = " + x,
      steps: [["중앙값이 되는 두 값 찾기", k + "번째 값 " + o + ", " + (k + 1) + "번째 값 x"], ["x의 값 구하기", "(" + o + " + x) ÷ 2 = " + D(Mm) + " → x = " + x]] };
  }); }
  // 평균·중앙값·최빈값을 모두 구해서 더하기
  function m_three() { return retry(function () {
    var c = pick(CTX.filter(function (x) { return x.hi - x.lo <= 15; })), n = pick([5, 6, 7, 8]), a = data(c, n), mo = modes(a), A = Q(sum(a), n), md = med(a);
    if (mo.length !== 1 || freqOf(a)[mo[0]] < 2 || A[1] !== 1 || md[1] !== 1) return null;
    var t = A[0] + md[0] + mo[0]; if (A[0] === md[0] && md[0] === mo[0]) return null;
    return { pre: headJ(c, n, U(c)) + dataBox(a) + "<br>이 자료의 평균을 a" + c.u + ", 중앙값을 b" + c.u + ", 최빈값을 c" + c.u + (jo(c.u, "이") === "이" ? "이라" : "라") + " 할 때, ", what: "a + b + c의 값", ans: Q(t),
      errs: [Q(t - md[0] + srt(a)[Math.floor(n / 2)] + (n % 2 ? 0 : 1)), Q(t - mo[0] + freqOf(a)[mo[0]]), Q(t + 1), Q(t - 1), Q(A[0] * 3)],
      s: "a = " + num(sum(a)) + " ÷ " + n + " = " + A[0] + ", 크기순: " + list(srt(a)) + " → b = " + D(md) + ", c = " + mo[0] + "<br>a + b + c = " + t,
      steps: [["평균 a 구하기", num(sum(a)) + " ÷ " + n + " = " + A[0]], ["중앙값 b, 최빈값 c 구하기", "크기순: " + list(srt(a)) + " → b = " + D(md) + ", c = " + mo[0]], ["a + b + c 구하기", A[0] + " + " + D(md) + " + " + mo[0] + " = " + t]] };
  }); }
  // 점수별 학생 수 표로 평균·중앙값·최빈값
  function vtbl(c, vs, fs) { return '<table class="ttbl"><tr><th>' + c.h + "(" + c.u + ")</th>" + vs.map(function (v) { return "<td>" + v + "</td>"; }).join("") + "</tr><tr><th>" + c.who + " 수(명)</th>" + fs.map(function (v) { return "<td>" + v + "</td>"; }).join("") + "</tr></table>"; }
  function m_tbl() { return retry(function () {
    var c = pick(CTX.filter(function (x) { return x.u === "점" && x.hi <= 10 || x.u === "권" || x.u === "컵"; })), k = ri(4, 5), v0 = ri(c.lo, c.hi - k + 1), vs = [], fs = [], i;
    for (i = 0; i < k; i++) { vs.push(v0 + i); fs.push(ri(1, 7)); }
    var a = []; vs.forEach(function (v, j) { for (var t = 0; t < fs[j]; t++) a.push(v); });
    var n = a.length, what = pick(["평균", "중앙값", "최빈값"]), A, e, s;
    var mo = modes(a); if (mo.length !== 1) return null;
    if (what === "평균") { A = Q(sum(a), n); if (!finite(A) || A[1] > 2) return null; e = [Q(sum(vs), k), Q(sum(a)), med(a), Q(mo[0])];
      s = "(평균) = (" + vs.map(function (v, j) { return v + " × " + fs[j]; }).join(" + ") + ") ÷ " + n + " = " + num(sum(a)) + " ÷ " + n + " = " + D(A) + "(" + c.u + ")"; }
    else if (what === "중앙값") { A = med(a); e = [Q(vs[Math.floor(k / 2)]), Q(mo[0]), Q(sum(a), n), Q(fs[Math.floor(k / 2)])];
      s = "전체 " + n + "명이므로 " + (n % 2 ? (n + 1) / 2 + "번째" : n / 2 + "번째와 " + (n / 2 + 1) + "번째") + " 값을 찾으면 중앙값은 " + D(A) + c.u; if (!finite(A)) return null; }
    else { A = Q(mo[0]); e = [Q(Math.max.apply(null, fs)), Q(vs[k - 1]), med(a), Q(vs[Math.floor(k / 2)])];
      s = c.who + " 수가 " + Math.max.apply(null, fs) + "명으로 가장 많은 값은 " + mo[0] + c.u + "이므로 최빈값은 " + mo[0] + c.u; }
    if (e.every(function (x) { return x[0] * A[1] === A[0] * x[1]; })) return null;
    return { pre: "다음 표는 어느 반 " + c.who + " " + n + "명의 " + c.t + jo(c.t, "을") + " 조사하여 나타낸 것이다. 이 자료의 ", tbl: vtbl(c, vs, fs), what: what, ans: A, u: c.u, errs: e, s: s };
  }); }
  // 한 명이 더해진 뒤의 평균에서 그 사람의 기록 구하기
  function m_add() { return retry(function () {
    var c = pick(CTX.filter(function (x) { return x.hi >= 15; })), n = ri(5, 12), m = ri(c.lo + 2, c.hi - 2), d = pick([1, 2, -1, -2]), m2 = m + d, x = m2 * (n + 1) - m * n;
    if (x < c.lo || x > c.hi + 5 || x < 0) return null;
    return { pre: c.who + " " + n + "명의 " + c.t + "의 평균이 " + m + c.u + was(c.u) + ". 여기에 " + c.who + " 한 명이 더 들어와 " + (n + 1) + "명의 평균이 " + m2 + c.u + "가 되었다. 새로 들어온 " + c.who + "의 ", what: c.t, ans: Q(x), u: c.u,
      errs: [Q(m2), Q(m2 * n - m * n), Q(m2 * (n + 1) - m * (n + 1)), Q(x + d), Q(m + 2 * d), Q(x - d)].filter(function (q) { return q[0] >= 0; }),
      s: "처음 총합: " + m + " × " + n + " = " + m * n + ", 나중 총합: " + m2 + " × " + (n + 1) + " = " + m2 * (n + 1) + "<br>새로 들어온 " + c.who + ": " + m2 * (n + 1) + " " + M + " " + m * n + " = " + x + "(" + c.u + ")",
      steps: [["처음과 나중의 총합 구하기", m + " × " + n + " = " + m * n + ", " + m2 + " × " + (n + 1) + " = " + m2 * (n + 1)], ["새로 들어온 " + c.who + "의 기록 구하기", m2 * (n + 1) + " " + M + " " + m * n + " = " + x + "(" + c.u + ")"]] };
  }); }
  // 두 모둠을 합친 전체 평균
  function m_two() { return retry(function () {
    var c = pick(CTX.filter(function (x) { return x.hi >= 15; })), a = ri(4, 20), b = ri(4, 20), p = ri(c.lo + 1, c.hi - 1), q = ri(c.lo + 1, c.hi - 1);
    if (p === q || a === b) return null; var A = Q(a * p + b * q, a + b); if (!finite(A) || A[1] > 5) return null;
    return { pre: "어느 반의 남학생 " + a + "명의 " + c.t + "의 평균은 " + p + c.u + "이고, 여학생 " + b + "명의 " + c.t + "의 평균은 " + q + c.u + "이다. 이 반 전체 학생의 ", what: c.t + "의 평균", ans: A, u: c.u,
      errs: [Q(p + q, 2), Q(a * p + b * q), Q(a * q + b * p, a + b), Q(a * p + b * q, a + b + 1)].filter(finite),
      s: "전체 총합: " + p + " × " + a + " + " + q + " × " + b + " = " + (a * p + b * q) + "<br>전체 평균: " + (a * p + b * q) + " ÷ " + (a + b) + " = " + D(A) + "(" + c.u + ")",
      steps: [["두 모둠의 총합 구하기", p + " × " + a + " + " + q + " × " + b + " = " + (a * p + b * q)], ["전체 평균 구하기", (a * p + b * q) + " ÷ " + (a + b) + " = " + D(A) + "(" + c.u + ")"]] };
  }); }
  // 하나를 더했을 때 중앙값이 주어지면 x
  function m_addmed() { return retry(function () {
    var c = pick(CTX.filter(function (x) { return x.hi - x.lo >= 10; })), o = srt(data(c, 5)), x = ri(o[1] + 1, o[3] - 1);
    if (new Set(o).size < 5 || x === o[2]) return null;
    var Mm = Q(x + o[2], 2);
    return { pre: "다음 " + c.t + " 자료에 변량 x를 하나 더 추가하였더니 중앙값이 " + D(Mm) + c.u + "가 되었다. " + U(c) + '<br><span class="sdat">' + list(shuffle(o)) + "</span><br>이때 ", what: "x의 값", ans: Q(x), x: 1,
      errs: [Mm, Q(o[2]), Q(2 * Mm[0] / Mm[1] - o[1]), Q(2 * Mm[0] / Mm[1] - o[3])].filter(function (q) { return q[1] === 1 || finite(q); }),
      s: "처음 자료를 크기순으로 나열하면 " + list(o) + "<br>6개가 되면 중앙값은 3번째와 4번째 값의 평균이에요. 중앙값 " + D(Mm) + jo(D(Mm), "은") + " " + o[1] + "과 " + o[3] + " 사이에 있으므로 x도 3번째나 4번째 값이 돼요.<br>(" + o[2] + " + x) ÷ 2 = " + D(Mm) + " → x = " + x,
      steps: [["처음 자료를 크기순으로 나열하기", list(o)], ["x가 들어갈 자리 정하기", "중앙값 " + D(Mm) + jo(D(Mm), "은") + " " + o[1] + "과 " + o[3] + " 사이 → x와 " + o[2] + jo(o[2], "이") + " 3, 4번째 값"], ["x의 값 구하기", "(" + o[2] + " + x) ÷ 2 = " + D(Mm) + " → x = " + x]] };
  }); }
  // 극단적인 값이 있을 때 알맞은 대푯값
  function m_fit() { return retry(function () {
    var c = pick(CTX.filter(function (x) { return x.hi >= 15; })), n = ri(6, 8), a = data(c, n - 1), big = c.hi * pick([4, 5, 6]);
    a.push(big); a = shuffle(a); var mean = Q(sum(a), n), md = med(a); if (new Set(a).size < n) return null;
    if (!finite(mean) || mean[1] > 2 || mean[0] / mean[1] - md[0] / md[1] < (c.hi - c.lo) / 2) return null;
    return { pre: headJ(c, n, U(c)) + dataBox(a) + "<br>이 자료의 평균은 " + D(mean) + c.u + ", 중앙값은 " + D(md) + c.u + "이다. 이 자료의 ", what: "대푯값으로 가장 알맞은 것", str: 1,
      wq: headJ(c, n, U(c)) + dataBox(a) + "<br>이 자료의 평균은 " + D(mean) + c.u + ", 중앙값은 " + D(md) + c.u + "이다. 평균과 중앙값 중에서 이 자료의 대푯값으로 더 알맞은 것을 고르고, 그 까닭을 쓰세요.",
      ansS: "중앙값", ansW: "중앙값 (" + big + c.u + "처럼 매우 큰 값이 있어 평균이 커지므로)", wrongS: ["평균", "최빈값", "가장 큰 값", "가장 작은 값"],
      s: big + c.u + "처럼 다른 값들과 매우 동떨어진 값이 있으면 평균은 그 값의 영향을 크게 받아요. 이럴 때는 중앙값이 대푯값으로 더 알맞아요." };
  }); }
  Object.assign(S, { m_mean: function () { return m_mean(0); }, m_mean1: function () { return m_mean(1); }, m_med: function () { return m_med(0); }, m_med1: function () { return m_med(1); },
    m_mode: m_mode, m_unk: m_unk, m_medx: m_medx, m_three: m_three, m_tbl: m_tbl, m_add: m_add, m_two: m_two, m_addmed: m_addmed, m_fit: m_fit });

  /* =============== 자료의 정리와 해석 =============== */
  var FCTX = [
    { t: "수학 점수", u: "점", w: [10], s0: [40, 50], who: "학생", n: "점수" },
    { t: "키", u: "cm", w: [5], s0: [140, 145], who: "학생", n: "키" },
    { t: "통학 시간", u: "분", w: [5, 10], s0: [0, 5, 10], who: "학생", n: "통학 시간" },
    { t: "공 던지기 기록", u: "m", w: [5], s0: [10, 15], who: "학생", n: "기록" },
    { t: "몸무게", u: "kg", w: [5], s0: [35, 40], who: "학생", n: "몸무게" },
    { t: "줄넘기 기록", u: "회", w: [10], s0: [40, 50, 60], who: "학생", n: "기록" },
    { t: "100 m 달리기 기록", u: "초", w: [1], s0: [13, 14], who: "학생", n: "기록" },
    { t: "한 달 동안의 독서 시간", u: "시간", w: [2, 4], s0: [0, 2], who: "학생", n: "독서 시간" }
  ];
  // 전체 도수 N을 k개 계급에 나누기 (각 1 이상, 봉우리 모양 비슷하게)
  function split(N, k, lo) {
    lo = lo || 1; if (N < k * lo) return null;
    for (var t = 0; t < 200; t++) {
      var wts = [], i; for (i = 0; i < k; i++) wts.push(ri(0, 80) / 100 + 0.4 + Math.min(i, k - 1 - i) * 0.6);
      var tw = sum(wts), f = wts.map(function (x) { return Math.max(lo, Math.round(x / tw * N)); }), d = N - sum(f);
      while (d !== 0) { var j = ri(0, k - 1); if (d > 0) { f[j]++; d--; } else if (f[j] > lo) { f[j]--; d++; } }
      return f;
    }
    return null;
  }
  function mkF(opt) {
    opt = opt || {}; var c = pick(opt.ctx || FCTX), w = pick(c.w), s0 = pick(c.s0), k = opt.k || ri(5, 6), N = opt.N || pick([20, 24, 25, 30, 32, 35, 40]);
    var f = split(N, k, opt.lo || 1); if (!f) return null;
    var cls = []; for (var i = 0; i < k; i++) cls.push([s0 + w * i, s0 + w * (i + 1)]);
    return { c: c, w: w, k: k, N: N, f: f, cls: cls };
  }
  function cl(c, r) { return r[0] + c.u + " 이상 " + r[1] + c.u + " 미만"; }
  function clT(r) { return r[0] + "<small>이상</small> ~ " + r[1] + "<small>미만</small>"; }
  // 도수분포표: cells = 각 계급 도수 글자(빈칸은 "A" 등), total = 합계 글자, rel = 상대도수 열(있으면)
  function ftbl(d, cells, total, rel, relTot) {
    var h = '<table class="ttbl fdt"><tr><th>' + d.c.n + "(" + d.c.u + ")</th><th>" + d.c.who + " 수(명)</th>" + (rel ? "<th>상대도수</th>" : "") + "</tr>";
    d.cls.forEach(function (r, i) { h += "<tr><td>" + clT(r) + "</td><td>" + cells[i] + "</td>" + (rel ? "<td>" + rel[i] + "</td>" : "") + "</tr>"; });
    return h + "<tr><th>합계</th><td>" + total + "</td>" + (rel ? "<td>" + (relTot === undefined ? 1 : relTot) + "</td>" : "") + "</tr></table>";
  }
  // 히스토그램 · 도수분포다각형 (SVG). opt: { bars, poly, hide: 가린 계급 번호 }
  function chart(d, opt) {
    opt = opt || {}; var k = d.k, mx = Math.max.apply(null, d.f), step = mx > 6 ? 2 : 1, top = Math.ceil((mx + 1) / step) * step;
    var L = 26, B = 104, cw = 30, ph = 72, uy = ph / top, Wd = L + cw * (k + (opt.poly ? 2 : 0)) + 22, out = [], i;
    var x0 = L + (opt.poly ? cw : 0);
    function X(i) { return x0 + cw * i; } function Y(v) { return B - v * uy; }
    for (var v = step; v <= top; v += step) out.push('<line x1="' + L + '" y1="' + Y(v) + '" x2="' + (Wd - 14) + '" y2="' + Y(v) + '" stroke="#ccc" stroke-width=".5"/>');
    if (opt.bars !== false) d.f.forEach(function (f, i) { if (i === opt.hide) return; out.push('<rect class="hb" x="' + X(i) + '" y="' + Y(f) + '" width="' + cw + '" height="' + (f * uy) + '" fill="#e8eef7" stroke="#333" stroke-width=".8"/>'); });
    if (opt.hide !== undefined) { // 일부가 찢어진 그래프
      var hx = X(opt.hide) - 4, hw = cw + 8;
      out.push('<path d="M' + hx + " " + (Y(top) - 2) + " l" + hw / 4 + " 8 l" + hw / 4 + " -6 l" + hw / 4 + " 9 l" + hw / 4 + " -7 V" + (B - 6) + " l" + (-hw / 4) + " -7 l" + (-hw / 4) + " 9 l" + (-hw / 4) + " -6 l" + (-hw / 4) + ' 8 Z" fill="#fff" stroke="#999" stroke-width=".6" stroke-dasharray="2 1.5"/>');
    }
    if (opt.poly) {
      var pts = [[X(-1) + cw / 2, B]].concat(d.f.map(function (f, i) { return [X(i) + cw / 2, Y(f)]; })).concat([[X(k) + cw / 2, B]]);
      out.push('<polyline class="fp" points="' + pts.map(function (p) { return p[0] + "," + p[1]; }).join(" ") + '" fill="none" stroke="#c0392b" stroke-width="1.3"/>');
      pts.forEach(function (p) { out.push('<circle cx="' + p[0] + '" cy="' + p[1] + '" r="1.6" fill="#c0392b"/>'); });
    }
    out.push('<line x1="' + L + '" y1="' + B + '" x2="' + (Wd - 10) + '" y2="' + B + '" stroke="#222" stroke-width=".9"/><line x1="' + L + '" y1="' + B + '" x2="' + L + '" y2="' + (Y(top) - 8) + '" stroke="#222" stroke-width=".9"/>');
    out.push('<text x="' + (L - 4) + '" y="' + (B + 3) + '" font-size="9" text-anchor="end">0</text>');
    for (v = step; v <= top; v += step) out.push('<text class="yt" x="' + (L - 4) + '" y="' + (Y(v) + 2.6) + '" font-size="9" text-anchor="end">' + v + "</text>");
    var xs = []; for (i = opt.poly ? -1 : 0; i <= k + (opt.poly ? 1 : 0); i++) xs.push(i);
    xs.forEach(function (i) { var val = d.cls[0][0] + d.w * i; if (val < 0) return; out.push('<text class="xt" x="' + X(i) + '" y="' + (B + 10) + '" font-size="9" text-anchor="middle">' + val + "</text>"); });
    out.push('<text x="' + (L - 2) + '" y="' + (Y(top) - 11) + '" font-size="9" text-anchor="middle">(명)</text><text x="' + (Wd - 6) + '" y="' + (B + 10) + '" font-size="9" text-anchor="start">(' + d.c.u + ")</text>");
    return '<svg class="sg" viewBox="0 ' + (Y(top) - 20) + " " + (Wd + 14) + " " + (B - Y(top) + 34) + '" style="width:' + Math.round((Wd + 14) * 0.42) + 'mm">' + out.join("") + "</svg>";
  }
  function pct(a, N) { return Q(a * 100, N); }
  function under(d, b) { var s = 0; d.cls.forEach(function (r, i) { if (r[1] <= b) s += d.f[i]; }); return s; }
  function over(d, b) { var s = 0; d.cls.forEach(function (r, i) { if (r[0] >= b) s += d.f[i]; }); return s; }
  function maxIdx(f) { var m = Math.max.apply(null, f), ids = []; f.forEach(function (v, i) { if (v === m) ids.push(i); }); return ids.length === 1 ? ids[0] : -1; }
  function intro(d, kind) { var w = kind === "tbl" ? "도수분포표" : kind === "hist" ? "히스토그램" : kind === "both" ? "히스토그램과 도수분포다각형" : "도수분포다각형"; return "다음 " + w + jo(w, "은") + " 어느 반 학생들의 " + d.c.t + jo(d.c.t, "을") + " 조사하여 나타낸 것이다. "; }

  // 줄기와 잎 그림
  function stemLeaf(a, u, unitNote) {
    var s = srt(a), rows = {}, i; s.forEach(function (v) { var st = Math.floor(v / 10); (rows[st] = rows[st] || []).push(v % 10); });
    var st0 = Math.floor(s[0] / 10), st1 = Math.floor(s[s.length - 1] / 10), h = '<table class="ttbl slf"><tr><th>줄기</th><th>잎</th></tr>';
    for (i = st0; i <= st1; i++) h += "<tr><td>" + i + '</td><td class="lf">' + (rows[i] || []).join(" ") + "</td></tr>";
    return '<span class="slcap">(' + unitNote + ")</span>" + h + "</table>";
  }
  function f_stem(lv) { return retry(function () {
    var c = pick([{ t: "윗몸 일으키기 기록", u: "회", lo: 12, hi: 49 }, { t: "수학 점수", u: "점", lo: 52, hi: 98 }, { t: "줄넘기 기록", u: "회", lo: 31, hi: 79 }, { t: "키", u: "cm", lo: 141, hi: 172 }, { t: "앉은키", u: "cm", lo: 71, hi: 94 }, { t: "제자리멀리뛰기 기록", u: "cm", lo: 121, hi: 168 }]);
    var n = ri(14, 22), a = [], i; for (i = 0; i < n; i++) a.push(ri(c.lo, c.hi));
    var s = srt(a), st = {}; s.forEach(function (v) { var t = Math.floor(v / 10); st[t] = (st[t] || 0) + 1; });
    var stems = Object.keys(st).map(Number), first = s[0], sn = String(first);
    var note = Math.floor(first / 10) + "|" + (first % 10) + "는 " + first + c.u;
    var pre = "다음은 어느 반 학생들의 " + c.t + jo(c.t, "을") + " 조사하여 나타낸 줄기와 잎 그림이다. ", tbl = stemLeaf(a, c.u, note);
    var mode = lv === 2 ? pick(["top", "med", "gap"]) : lv === 1 ? pick(["over", "kth", "gap", "med", "leaf"]) : pick(["n", "leaf", "over", "max"]);
    var o = { pre: pre, tbl: tbl };
    if (mode === "n") { o.what = "전체 학생 수"; o.ans = Q(n); o.u = "명"; o.errs = [Q(stems.length), Q(n + 1), Q(n - 1), Q(Math.max.apply(null, stems.map(function (t) { return st[t]; })))]; o.s = "잎의 개수가 전체 학생 수예요. → " + n + "명"; }
    else if (mode === "leaf") { var mx = Math.max.apply(null, stems.map(function (t) { return st[t]; })), ms = stems.filter(function (t) { return st[t] === mx; }); if (ms.length !== 1) return null;
      o.what = "잎이 가장 많은 줄기"; o.ans = Q(ms[0]); o.errs = stems.filter(function (t) { return t !== ms[0]; }).map(function (t) { return Q(t); }).concat([Q(mx)]); o.s = "줄기 " + ms[0] + "의 잎이 " + mx + "개로 가장 많아요."; }
    else if (mode === "over") { var b = pick(s.slice(Math.floor(n / 3), n - 2)); if (s.indexOf(b) < 0) return null; var cnt = s.filter(function (v) { return v >= b; }).length;
      o.what = c.t.replace(/ 기록$/, "") + "이 " + b + c.u + " 이상인 학생 수"; if (!/기록$/.test(c.t)) o.what = c.t + jo(c.t, "이") + " " + b + c.u + " 이상인 학생 수"; else o.what = "기록이 " + b + c.u + " 이상인 학생 수";
      o.ans = Q(cnt); o.u = "명"; o.errs = [Q(cnt - s.filter(function (v) { return v === b; }).length), Q(cnt + 1), Q(n - cnt), Q(cnt - 1)]; o.s = b + c.u + " 이상인 값: " + list(s.filter(function (v) { return v >= b; })) + " → " + cnt + "명"; }
    else if (mode === "max") { o.what = "가장 큰 값과 가장 작은 값의 차"; o.ans = Q(s[n - 1] - s[0]); o.u = c.u; o.errs = [Q(s[n - 1]), Q(s[n - 1] - s[1]), Q(s[n - 2] - s[0]), Q(Math.floor(s[n - 1] / 10) - Math.floor(s[0] / 10))]; o.s = "가장 큰 값 " + s[n - 1] + ", 가장 작은 값 " + s[0] + " → " + (s[n - 1] - s[0]) + c.u; }
    else if (mode === "kth") { var kk = ri(2, 5), v = s[n - kk]; if (s[n - kk + 1] === v || s[n - kk - 1] === v) return null;
      o.what = c.t + jo(c.t, "이") + " 높은 쪽에서 " + kk + "번째인 학생의 " + c.t; if (/기록$/.test(c.t)) o.what = "기록이 좋은 쪽에서 " + kk + "번째인 학생의 기록";
      if (c.t === "키" || c.t === "앉은키") o.what = c.t + jo(c.t, "이") + " 큰 쪽에서 " + kk + "번째인 학생의 " + c.t; if (c.t === "수학 점수") o.what = "점수가 높은 쪽에서 " + kk + "번째인 학생의 점수";
      o.ans = Q(v); o.u = c.u; o.errs = [Q(s[n - kk + 1]), Q(s[n - kk - 1]), Q(s[kk - 1]), Q(s[n - 1])]; o.s = "큰 값부터: " + list(s.slice().reverse().slice(0, kk + 1)) + " … → " + kk + "번째는 " + v + c.u; }
    else if (mode === "med") { var md = med(a); if (!finite(md)) return null; o.what = "중앙값"; o.ans = md; o.u = c.u;
      o.errs = [Q(s[Math.floor(n / 2) + 1]), Q(s[Math.floor(n / 2) - 1]), Q(Math.round(sum(a) / n)), Q(s[Math.floor(n / 2) - 2] || s[0])];
      o.s = "학생 수가 " + n + "명이므로 " + (n % 2 ? (n + 1) / 2 + "번째 값" : n / 2 + "번째와 " + (n / 2 + 1) + "번째 값의 평균") + " → 중앙값 " + D(md) + c.u; }
    else if (mode === "gap") { var ss = stems.slice().sort(function (x, y) { return x - y; }); var lo = ss[0], hi = ss[ss.length - 1]; if (st[lo] < 1 || st[hi] < 1) return null;
      var pc = pct(st[hi], n); if (!finite(pc) || pc[1] > 2) return null;
      o.what = c.t + "의 줄기가 " + hi + "인 학생은 전체의 몇 %인지"; o.wq = pre + "줄기가 " + hi + "인 학생은 전체의 몇 %인지 구하세요."; o.ans = pc; o.u = "%";
      o.errs = [Q(st[hi]), Q(st[hi] * 10), pct(st[hi], n + 1), pct(n - st[hi], n)].filter(finite); o.s = "줄기가 " + hi + "인 학생: " + st[hi] + "명 → " + st[hi] + " ÷ " + n + " × 100 = " + D(pc) + "(%)"; o.dec = 1; }
    else if (mode === "top") { var p = pick([10, 20, 25]); if ((n * p) % 100) return null; var r = n * p / 100; var v2 = s[n - r]; if (s[n - r - 1] === v2) return null;
      o.what = c.t + jo(c.t, "이") + " 상위 " + p + "% 이내에 들려면 최소 몇 " + c.u + (jo(c.u, "이") === "이" ? "이어야" : "여야") + " 하는지"; o.wq = pre + o.what + " 구하세요.";
      o.what = "상위 " + p + "% 이내에 들기 위한 최소 " + (c.t === "수학 점수" ? "점수" : c.t === "키" || c.t === "앉은키" ? c.t : "기록"); o.ans = Q(v2); o.u = c.u; o.errs = [Q(s[n - r - 1]), Q(s[n - r + 1]), Q(s[r - 1]), Q(s[n - 1])];
      o.s = "상위 " + p + "%는 " + n + " × " + (p / 100) + " = " + r + "(명)이에요. 큰 값부터 " + r + "번째 값은 " + v2 + c.u + "이므로 최소 " + v2 + c.u;
      o.steps = [["상위 " + p + "%인 학생 수 구하기", n + " × " + p + "/100 = " + r + "(명)"], ["큰 쪽에서 " + r + "번째 값 찾기", "큰 값부터: " + list(s.slice().reverse().slice(0, r)) + " → " + v2 + c.u]]; }
    return o;
  }); }
  // 도수분포표
  function f_tbl(lv) { return retry(function () {
    var d = mkF({ N: pick([20, 25, 40, 50, 30, 32]) }); if (!d) return null; var c = d.c;
    var mode = lv === 3 ? "two" : lv === 2 ? pick(["two", "rank", "pc"]) : lv === 1 ? pick(["blank", "top", "pc", "rank"]) : pick(["width", "blank", "top", "under"]);
    var cells = d.f.map(String), o = { pre: intro(d, "tbl") };
    if (mode === "width") { o.what = "계급의 크기"; o.ans = Q(d.w); o.u = c.u; o.errs = [Q(d.k), Q(d.cls[0][1]), Q(d.w * 2), Q(d.w / 2)].filter(function (q) { return q[1] === 1; }); o.s = "계급의 크기는 변량을 나눈 구간의 너비예요. " + d.cls[0][1] + " " + M + " " + d.cls[0][0] + " = " + d.w + "(" + c.u + ")"; }
    else if (mode === "blank") { var i = ri(0, d.k - 1); cells[i] = "A"; o.what = "A의 값"; o.ans = Q(d.f[i]); o.errs = [Q(d.N - sum(d.f) + d.f[i] + 1), Q(d.f[i] + 1), Q(d.f[i] - 1), Q(d.N - d.f[i])]; o.s = "A = " + d.N + " " + M + " (" + d.f.filter(function (_, j) { return j !== i; }).join(" + ") + ") = " + d.f[i]; }
    else if (mode === "top") { var mi = maxIdx(d.f); if (mi < 0) return null; o.what = "도수가 가장 큰 계급"; o.str = 1; o.ansS = cl(c, d.cls[mi]);
      o.wrongS = d.cls.filter(function (_, j) { return j !== mi; }).map(function (r) { return cl(c, r); }); o.s = "도수가 " + d.f[mi] + "명으로 가장 큰 계급은 " + cl(c, d.cls[mi]) + "이에요."; }
    else if (mode === "under" || mode === "pc") { var b = d.cls[ri(1, d.k - 1)][0], up = pick([0, 1]), cnt = up ? over(d, b) : under(d, b), what = c.n + jo(c.n, "이") + " " + b + c.u + (up ? " 이상" : " 미만") + "인 학생";
      if (mode === "under") { o.what = what + " 수"; o.ans = Q(cnt); o.u = "명"; o.errs = [Q(d.N - cnt), Q(cnt + d.f[d.cls.findIndex(function (r) { return r[0] === b; }) - (up ? 1 : 0)] || cnt + 2), Q(cnt - 1), Q(cnt + 1)]; o.s = what + ": " + cnt + "명"; }
      else { var pc = pct(cnt, d.N); if (!finite(pc) || pc[1] > 1) return null; o.what = what + "은 전체의 몇 %인지"; o.wq = o.pre + o.what + " 구하세요."; o.what = what + "의 비율(%)"; o.ans = pc; o.u = "%";
        o.errs = [Q(cnt), pct(d.N - cnt, d.N), pct(cnt, 100), Q(pc[0] + 5), Q(pc[0] - 5)].filter(function (q) { return q[1] === 1 && q[0] > 0; });
        o.s = what + ": " + cnt + "명 → " + cnt + " ÷ " + d.N + " × 100 = " + D(pc) + "(%)"; o.steps = [[what + " 수 구하기", cnt + "명"], ["전체에 대한 비율 구하기", cnt + " ÷ " + d.N + " × 100 = " + D(pc) + "(%)"]]; } }
    else if (mode === "rank") { var hi = pick([0, 1]), r = ri(2, Math.floor(d.N / 2)), acc = 0, at = -1, ord = hi ? d.f.map(function (_, j) { return d.k - 1 - j; }) : d.f.map(function (_, j) { return j; });
      ord.forEach(function (j) { if (at < 0 && acc + d.f[j] >= r) at = j; acc += d.f[j]; });
      var ac2 = 0; for (var t = 0; t < ord.length && ord[t] !== at; t++) ac2 += d.f[ord[t]]; if (r === ac2 + 1 || r === ac2 + d.f[at]) { if (pick([0, 1])) return null; }
      var lab = c.n === "점수" ? (hi ? "점수가 높은" : "점수가 낮은") : c.n === "키" ? (hi ? "키가 큰" : "키가 작은") : c.n === "몸무게" ? (hi ? "몸무게가 무거운" : "몸무게가 가벼운") : c.n === "통학 시간" || c.n === "독서 시간" ? (hi ? c.n + jo(c.n, "이") + " 긴" : c.n + jo(c.n, "이") + " 짧은") : c.t === "100 m 달리기 기록" ? (hi ? "기록이 느린" : "기록이 빠른") : (hi ? "기록이 좋은" : "기록이 낮은");
      o.what = lab + " 쪽에서 " + r + "번째인 학생이 속하는 계급"; o.str = 1; o.ansS = cl(c, d.cls[at]);
      o.wrongS = d.cls.filter(function (_, j) { return j !== at; }).map(function (r2) { return cl(c, r2); });
      o.s = (hi ? "큰 값의 계급부터" : "작은 값의 계급부터") + " 도수를 더해 가면 " + r + "번째 학생은 " + cl(c, d.cls[at]) + "에 속해요."; }
    else if (mode === "two") { // 빈칸 두 개와 비율 조건
      var i1 = ri(0, d.k - 4), i2 = ri(i1 + 2, d.k - 2), b2 = d.cls[i2][0], ov = over(d, b2), pc2 = pct(ov, d.N); if (!finite(pc2) || pc2[1] !== 1) return null;
      cells[i1] = "A"; cells[i2] = "B"; var ask = lv === 3 ? "A" : pick(["A", "B"]), rest = d.N - d.f[i1] - d.f[i2];
      o.pre += c.n + jo(c.n, "이") + " " + b2 + c.u + " 이상인 학생이 전체의 " + D(pc2) + "%일 때, ";
      o.what = ask + "의 값"; o.ans = Q(ask === "A" ? d.f[i1] : d.f[i2]); o.errs = [Q(ask === "A" ? d.f[i2] : d.f[i1]), Q(d.N - rest), Q(ov), Q(o.ans[0] + 1), Q(o.ans[0] - 1)];
      var oth = over(d, b2) - d.f[i2];
      if (!oth) return null;
      o.s = b2 + c.u + " 이상인 학생: " + d.N + " × " + D(pc2) + "/100 = " + ov + "(명) → B = " + ov + " " + M + " " + oth + " = " + d.f[i2] + "<br>A = " + d.N + " " + M + " (나머지 도수의 합 " + (d.N - d.f[i1]) + ") = " + d.f[i1];
      o.steps = [[b2 + c.u + " 이상인 학생 수 구하기", d.N + " × " + D(pc2) + "/100 = " + ov + "(명)"], ["B의 값 구하기", "B = " + ov + " " + M + " " + oth + " = " + d.f[i2]], ["A의 값 구하기", "A = " + d.N + " " + M + " " + (d.N - d.f[i1]) + " = " + d.f[i1]]];
    }
    o.tbl = ftbl(d, cells, d.N);
    return o;
  }); }
  // 히스토그램 · 도수분포다각형
  function f_hist(lv, poly) { return retry(function () {
    var d = mkF({ N: pick([20, 24, 25, 30, 32, 35, 40]), k: ri(5, 6) }); if (!d || Math.max.apply(null, d.f) > 12) return null; var c = d.c;
    var mode = lv === 2 ? pick(["hide", "ratio", "area"]) : lv === 1 ? pick(["area", "pc", "ratio", "under"]) : pick(["n", "top", "under", "area"]);
    var opt = { bars: !poly || pick([0, 1]) ? true : false, poly: !!poly }, o = { pre: intro(d, poly ? (opt.bars ? "both" : "poly") : "hist") };
    if (mode === "n") { o.what = "전체 학생 수"; o.ans = Q(d.N); o.u = "명"; o.errs = [Q(d.k), Q(d.N + d.f[0]), Q(d.N - d.f[d.k - 1]), Q(Math.max.apply(null, d.f) * 2)]; o.s = d.f.join(" + ") + " = " + d.N + "(명)"; }
    else if (mode === "top") { var mi = maxIdx(d.f); if (mi < 0) return null; o.what = "도수가 가장 큰 계급"; o.str = 1; o.ansS = cl(c, d.cls[mi]); o.wrongS = d.cls.filter(function (_, j) { return j !== mi; }).map(function (r) { return cl(c, r); }); o.s = "가장 높은 막대(점)의 계급: " + cl(c, d.cls[mi]) + " (" + d.f[mi] + "명)"; }
    else if (mode === "under" || mode === "pc") { var b = d.cls[ri(1, d.k - 1)][0], up = pick([0, 1]), cnt = up ? over(d, b) : under(d, b), what = c.n + jo(c.n, "이") + " " + b + c.u + (up ? " 이상" : " 미만") + "인 학생";
      if (mode === "under") { o.what = what + " 수"; o.ans = Q(cnt); o.u = "명"; o.errs = [Q(d.N - cnt), Q(cnt + 1), Q(cnt - 1), Q(cnt + 2)]; o.s = what + ": " + cnt + "명"; }
      else { var pc = pct(cnt, d.N); if (!finite(pc) || pc[1] !== 1) return null; o.what = what + "의 비율(%)"; o.wq = o.pre + what + "은 전체의 몇 %인지 구하세요."; o.ans = pc; o.u = "%";
        o.errs = [Q(cnt), pct(d.N - cnt, d.N), Q(pc[0] + 5), Q(pc[0] - 5), Q(pc[0] + 10)].filter(function (q) { return q[1] === 1 && q[0] > 0 && q[0] < 100; }); o.s = what + ": " + cnt + "명 → " + cnt + " ÷ " + d.N + " × 100 = " + pc[0] + "(%)";
        o.steps = [[what + " 수 구하기", cnt + "명"], ["비율 구하기", cnt + " ÷ " + d.N + " × 100 = " + pc[0] + "(%)"]]; } }
    else if (mode === "area") { o.what = poly ? "도수분포다각형과 가로축으로 둘러싸인 부분의 넓이" : "히스토그램의 각 직사각형의 넓이의 합"; o.ans = Q(d.w * d.N);
      o.errs = [Q(d.N), Q(d.w * d.N / 2), Q(d.w * (d.N + 1)), Q(d.w * (d.N - 1)), Q(d.k * d.N)]; o.st = d.w; o.s = (poly ? "도수분포다각형과 가로축으로 둘러싸인 부분의 넓이는 히스토그램의 직사각형의 넓이의 합과 같아요.<br>" : "") + "(계급의 크기) × (도수의 총합) = " + d.w + " × " + d.N + " = " + d.w * d.N;
      o.steps = [["도수의 총합 구하기", d.f.join(" + ") + " = " + d.N], ["넓이 구하기", d.w + " × " + d.N + " = " + d.w * d.N]]; }
    else if (mode === "ratio") { var ii = ri(0, d.k - 1), jj = ri(0, d.k - 1); if (ii === jj || d.f[ii] % d.f[jj] || d.f[ii] === d.f[jj]) return null;
      o.what = cl(c, d.cls[ii]) + "인 계급의 직사각형의 넓이는 " + cl(c, d.cls[jj]) + "인 계급의 직사각형의 넓이의 몇 배인지"; o.wq = o.pre + o.what + " 구하세요."; opt.bars = true; opt.poly = false; o.pre = intro(d, "hist");
      o.wq = o.pre + o.what + " 구하세요."; o.what = "두 직사각형의 넓이의 비(몇 배)"; o.ans = Q(d.f[ii] / d.f[jj]); o.u = "배";
      o.errs = [Q(d.f[ii] - d.f[jj]), Q(d.f[ii]), Q(d.f[ii] / d.f[jj] + 1), Q(d.w)]; o.s = "직사각형의 넓이는 도수에 정비례해요. " + d.f[ii] + " ÷ " + d.f[jj] + " = " + d.f[ii] / d.f[jj] + "(배)"; }
    else if (mode === "hide") { var h = ri(1, d.k - 2), b3 = d.cls[h][0], ov = over(d, b3), pc3 = pct(ov, d.N); if (!finite(pc3) || pc3[1] !== 1) return null; opt.hide = h; opt.bars = true; opt.poly = false;
      o.pre = "다음은 어느 반 학생 " + d.N + "명의 " + c.t + jo(c.t, "을") + " 조사하여 나타낸 히스토그램인데 일부가 찢어져 보이지 않는다. " + c.n + jo(c.n, "이") + " " + b3 + c.u + " 이상인 학생이 전체의 " + pc3[0] + "%일 때, ";
      o.what = cl(c, d.cls[h]) + "인 계급의 도수"; o.ans = Q(d.f[h]); o.u = "명"; var oth = ov - d.f[h];
      o.errs = [Q(ov), Q(d.N - sum(d.f) + d.f[h] + 1), Q(d.f[h] + 1), Q(d.f[h] - 1), Q(oth)];
      o.s = b3 + c.u + " 이상인 학생: " + d.N + " × " + pc3[0] + "/100 = " + ov + "(명)<br>보이는 " + b3 + c.u + " 이상 계급의 도수의 합이 " + oth + "명이므로 " + ov + " " + M + " " + oth + " = " + d.f[h] + "(명)";
      o.steps = [[b3 + c.u + " 이상인 학생 수 구하기", d.N + " × " + pc3[0] + "/100 = " + ov + "(명)"], ["보이지 않는 계급의 도수 구하기", ov + " " + M + " " + oth + " = " + d.f[h] + "(명)"]]; }
    o.fig = chart(d, opt);
    return o;
  }); }
  // 상대도수
  function rel(f, N) { return Q(f, N); }
  function f_rel(lv) { return retry(function () {
    var d = mkF({ N: pick([20, 25, 40, 50]), k: ri(4, 5) }); if (!d) return null; var c = d.c, N = d.N;
    var mode = lv === 2 ? pick(["cmp", "total2", "blank2"]) : lv === 1 ? pick(["total", "freq", "blank", "pc"]) : pick(["rel", "freq", "sum", "blank"]);
    var o = {}, rels = d.f.map(function (f) { return D(rel(f, N)); }), cells = d.f.map(String);
    if (mode === "rel") { var i = ri(0, d.k - 1); o.pre = "어느 반 학생 " + N + "명 중 " + c.t + jo(c.t, "이") + " " + cl(c, d.cls[i]) + "인 학생이 " + d.f[i] + "명일 때, 이 계급의 "; o.what = "상대도수"; o.ans = rel(d.f[i], N); o.dec = 1;
      o.errs = [Q(d.f[i], 10), Q(d.f[i], 100), Q(N - d.f[i], N), Q(d.f[i] * 2, N)].filter(finite); o.s = "(상대도수) = (그 계급의 도수) ÷ (도수의 총합) = " + d.f[i] + " ÷ " + N + " = " + D(o.ans); return o; }
    if (mode === "sum") { o.pre = "다음은 어느 반 학생들의 " + c.t + "에 대한 상대도수의 분포표이다.<br>"; var rr = rels.slice(); o.tbl = '<table class="ttbl fdt"><tr><th>' + c.n + "(" + c.u + ")</th><th>상대도수</th></tr>" + d.cls.map(function (r, j) { return "<tr><td>" + clT(r) + "</td><td>" + rr[j] + "</td></tr>"; }).join("") + "<tr><th>합계</th><td>A</td></tr></table>";
      o.what = "A의 값"; o.ans = Q(1); o.errs = [Q(N), Q(100), Q(1, 2), Q(d.k)]; o.s = "상대도수의 총합은 항상 1이에요."; return o; }
    if (mode === "freq") { var j2 = ri(0, d.k - 1); o.pre = "어느 반 학생 " + N + "명의 " + c.t + jo(c.t, "을") + " 조사하였더니 " + cl(c, d.cls[j2]) + "인 계급의 상대도수가 " + rels[j2] + was(rels[j2]) + ". 이 계급의 "; o.what = "도수"; o.ans = Q(d.f[j2]); o.u = "명";
      o.errs = [Q(Math.round(N / d.f[j2] * 10) / 10 === Math.round(N / d.f[j2]) ? Math.round(N / d.f[j2]) : d.f[j2] + 2), Q(d.f[j2] * 10), Q(d.f[j2] + 1), Q(d.f[j2] - 1)].filter(function (q) { return q[0] > 0; });
      o.s = "(도수) = (도수의 총합) × (상대도수) = " + N + " × " + rels[j2] + " = " + d.f[j2] + "(명)"; return o; }
    if (mode === "total") { var j3 = ri(0, d.k - 1); o.pre = "어느 반의 " + c.t + jo(c.t, "을") + " 조사하였더니 " + cl(c, d.cls[j3]) + "인 계급의 도수가 " + d.f[j3] + "명이고 상대도수가 " + rels[j3] + was(rels[j3]) + ". 이 반의 "; o.what = "전체 학생 수"; o.ans = Q(N); o.u = "명";
      o.errs = [Q(d.f[j3] * 10), Q(Math.round(d.f[j3] * rel(d.f[j3], N)[0] / rel(d.f[j3], N)[1]) || N + 5), Q(N + 5), Q(N - 5), Q(N * 2)].filter(function (q) { return q[0] > 0; });
      o.s = "(도수의 총합) = (그 계급의 도수) ÷ (상대도수) = " + d.f[j3] + " ÷ " + rels[j3] + " = " + N + "(명)"; return o; }
    if (mode === "blank" || mode === "pc" || mode === "blank2") {
      var a = ri(0, d.k - 1), b = (a + ri(1, d.k - 1)) % d.k, rl = rels.slice(), fc = cells.slice();
      if (mode === "blank2") { fc[a] = "A"; rl[b] = "B"; var askB = pick(["A", "B"]); var tot = "C"; o.pre = "다음은 어느 반 학생들의 " + c.t + "에 대한 상대도수의 분포표이다.<br>";
        o.tbl = ftbl(d, fc, tot, rl);
        // C = 전체: 계급 b의 도수와 상대도수로? b의 상대도수가 B(빈칸)라 다른 계급으로 전체를 구함
        var known = (a + 1) % d.k === b ? (b + 1) % d.k : (a + 1) % d.k; if (known === a || known === b) return null;
        o.what = askB + "의 값"; o.ans = askB === "A" ? Q(d.f[a]) : rel(d.f[b], N); if (askB === "B") o.dec = 1;
        o.errs = askB === "A" ? [Q(N - sum(d.f) + d.f[a] + 1), Q(d.f[a] + 1), Q(Math.round(N * 0.1)), Q(d.f[a] * 2)] : [Q(d.f[b], 10), Q(d.f[b], 100), rel(d.f[b] + 1, N), rel(d.f[b], N + 10)].filter(finite);
        o.s = "전체 학생 수: " + d.f[known] + " ÷ " + rels[known] + " = " + N + "(명)<br>" + (askB === "A" ? "A = " + N + " × " + rels[a] + " = " + d.f[a] : "B = " + d.f[b] + " ÷ " + N + " = " + D(o.ans));
        o.steps = [["전체 학생 수 구하기", d.f[known] + " ÷ " + rels[known] + " = " + N + "(명)"], [askB + "의 값 구하기", askB === "A" ? N + " × " + rels[a] + " = " + d.f[a] : d.f[b] + " ÷ " + N + " = " + D(o.ans)]];
        return o; }
      if (mode === "pc") { var lo = ri(1, d.k - 1), up = pick([0, 1]), b4 = d.cls[lo][0], rs = up ? d.f.slice(lo) : d.f.slice(0, lo), sr = Q(sum(rs), N), pc = Q(sum(rs) * 100, N); if (!finite(pc)) return null;
        o.pre = "다음은 어느 반 학생들의 " + c.t + "에 대한 상대도수의 분포표이다.<br>"; o.tbl = '<table class="ttbl fdt"><tr><th>' + c.n + "(" + c.u + ")</th><th>상대도수</th></tr>" + d.cls.map(function (r, j) { return "<tr><td>" + clT(r) + "</td><td>" + rels[j] + "</td></tr>"; }).join("") + "<tr><th>합계</th><td>1</td></tr></table>";
        o.what = c.n + jo(c.n, "이") + " " + b4 + c.u + (up ? " 이상" : " 미만") + "인 학생의 비율(%)"; o.wq = o.pre.replace("<br>", " ") + c.n + jo(c.n, "이") + " " + b4 + c.u + (up ? " 이상" : " 미만") + "인 학생은 전체의 몇 %인지 구하세요."; o.ans = pc; o.u = "%"; o.dec = 1;
        o.errs = [Q(100 * N - sum(rs) * 100, N), sr, Q(sum(rs)), Q(pc[0] + 5 * pc[1], pc[1])].filter(function (q) { return finite(q) && q[0] > 0; });
        o.s = "상대도수의 합: " + rs.map(function (f) { return D(rel(f, N)); }).join(" + ") + " = " + D(sr) + " → " + D(sr) + " × 100 = " + D(pc) + "(%)"; return o; }
      fc[a] = "A"; rl[b] = "B"; var ask = pick(["A", "B"]);
      o.pre = "다음은 어느 반 학생 " + N + "명의 " + c.t + "에 대한 상대도수의 분포표이다.<br>"; o.tbl = ftbl(d, fc, N, rl);
      o.what = ask + "의 값"; o.ans = ask === "A" ? Q(d.f[a]) : rel(d.f[b], N); if (ask === "B") o.dec = 1;
      o.errs = ask === "A" ? [Q(Math.round(N * rel(d.f[a], N)[0] / rel(d.f[a], N)[1] * 10)), Q(d.f[a] + 1), Q(d.f[a] - 1), Q(N - d.f[a])].filter(function (q) { return q[0] > 0; }) : [Q(d.f[b], 10), Q(d.f[b], 100), rel(N - d.f[b], N), rel(d.f[b] + 1, N)].filter(finite);
      o.s = ask === "A" ? "A = (도수의 총합) × (상대도수) = " + N + " × " + rels[a] + " = " + d.f[a] : "B = (도수) ÷ (도수의 총합) = " + d.f[b] + " ÷ " + N + " = " + D(o.ans);
      return o;
    }
    if (mode === "total2") { var j4 = ri(0, d.k - 1), j5 = (j4 + ri(1, d.k - 1)) % d.k; o.pre = "어느 반의 " + c.t + jo(c.t, "을") + " 조사하였더니 " + cl(c, d.cls[j4]) + "인 계급의 도수는 " + d.f[j4] + "명이고 상대도수는 " + rels[j4] + was(rels[j4]) + ". 이때 " + cl(c, d.cls[j5]) + "인 계급의 상대도수가 " + rels[j5] + "이면 이 계급의 ";
      o.what = "도수"; o.ans = Q(d.f[j5]); o.u = "명"; o.errs = [Q(d.f[j4]), Q(N), Q(d.f[j5] + 1), Q(d.f[j5] - 1), Q(Math.round(d.f[j4] * rel(d.f[j5], N)[0] / rel(d.f[j5], N)[1] / rel(d.f[j4], N)[0] * rel(d.f[j4], N)[1]) + 3)].filter(function (q) { return q[0] > 0; });
      o.s = "전체 학생 수: " + d.f[j4] + " ÷ " + rels[j4] + " = " + N + "(명)<br>구하는 도수: " + N + " × " + rels[j5] + " = " + d.f[j5] + "(명)";
      o.steps = [["전체 학생 수 구하기", d.f[j4] + " ÷ " + rels[j4] + " = " + N + "(명)"], ["도수 구하기", N + " × " + rels[j5] + " = " + d.f[j5] + "(명)"]]; return o; }
    if (mode === "cmp") { // 두 반의 도수분포표 → 비율 비교
      var N2 = pick([20, 25, 40, 50].filter(function (x) { return x !== N; })), f2 = split(N2, d.k); if (!f2) return null;
      var bi = ri(1, d.k - 1), b5 = d.cls[bi][0], o1 = over(d, b5), o2 = sum(f2.slice(bi)), r1 = Q(o1, N), r2 = Q(o2, N2); if (r1[0] * r2[1] === r2[0] * r1[1]) return null;
      if ((o1 > o2) === (r1[0] * r2[1] > r2[0] * r1[1])) return null; // 도수만 보면 틀리게 되는 경우만
      var tb = '<table class="ttbl fdt"><tr><th>' + c.n + "(" + c.u + ")</th><th>1반(명)</th><th>2반(명)</th></tr>" + d.cls.map(function (r, j) { return "<tr><td>" + clT(r) + "</td><td>" + d.f[j] + "</td><td>" + f2[j] + "</td></tr>"; }).join("") + "<tr><th>합계</th><td>" + N + "</td><td>" + N2 + "</td></tr></table>";
      var win = r1[0] * r2[1] > r2[0] * r1[1] ? "1반" : "2반";
      o.pre = "다음은 1반과 2반 학생들의 " + c.t + jo(c.t, "을") + " 조사하여 나타낸 도수분포표이다. ";
      o.eq = o.pre + c.n + jo(c.n, "이") + " " + b5 + c.u + " 이상인 학생의 비율이 더 높은 반과 그 반의 비율을 바르게 짝지은 것은?";
      o.wq = "다음은 1반과 2반 학생들의 " + c.t + jo(c.t, "을") + " 조사하여 나타낸 도수분포표이다. " + c.n + jo(c.n, "이") + " " + b5 + c.u + " 이상인 학생의 비율은 어느 반이 더 높은지 구하세요."; o.tbl = tb;
      o.what = c.n + " " + b5 + c.u + " 이상인 학생의 비율이 더 높은 반"; o.str = 1; o.ansS = win; o.ansW = win + " (1반 " + D(Q(o1 * 100, N)) + "%, 2반 " + D(Q(o2 * 100, N2)) + "%)";
      o.wrongS = [win === "1반" ? "2반" : "1반", "두 반이 같다"]; o.cmp = { c: [o1, o2], n: [N, N2] }; o.s = "학생 수가 다르므로 상대도수로 비교해요. 1반: " + o1 + " ÷ " + N + " = " + D(r1) + ", 2반: " + o2 + " ÷ " + N2 + " = " + D(r2) + " → " + win + jo(win, "이") + " 더 높아요.";
      o.steps = [["1반의 상대도수 구하기", o1 + " ÷ " + N + " = " + D(r1)], ["2반의 상대도수 구하기", o2 + " ÷ " + N2 + " = " + D(r2)], ["비교하기", win + jo(win, "이") + " 더 높아요."]]; return o; }
    return null;
  }); }
  Object.assign(S, { f_stem: function () { return f_stem(0); }, f_stem1: function () { return f_stem(1); }, f_stem2: function () { return f_stem(2); },
    f_tbl: function () { return f_tbl(0); }, f_two: function () { return f_tbl(3); }, f_tbl1: function () { return f_tbl(1); }, f_tbl2: function () { return f_tbl(2); },
    f_hist: function () { return f_hist(0); }, f_hist1: function () { return f_hist(1); }, f_hist2: function () { return f_hist(2); },
    f_poly: function () { return f_hist(0, 1); }, f_poly1: function () { return f_hist(1, 1); },
    f_rel: function () { return f_rel(0); }, f_rel1: function () { return f_rel(1); }, f_rel2: function () { return f_rel(2); } });

  /* ---------- 문제지(index.html)용 단원 ---------- */
  function W(sc) {
    var q = sc.wq || sc.pre + sc.what + jo(sc.what, "을") + " " + (sc.verb || "구하세요.") + (sc.note || "");
    var a = sc.str ? (sc.ansW || sc.ansS) : sc.x ? "x = " + show(sc) : show(sc);
    return { q: q + (sc.tbl ? "<br>" + sc.tbl : "") + (sc.fig ? "<br>" + figBox(sc.fig) : ""), a: a, s: sc.s, fig: true, key: q + "|" + a };
  }
  function lv(list) { return list.map(function (g) { return function () { return W(g()); }; }); }
  var UNITS = [
    { id: "rep", name: "대푯값", base: [S.m_mean, S.m_med, S.m_mode, S.m_unk], pro: [[S.m_mean1, S.m_med1, S.m_unk, S.m_medx, S.m_three, S.m_tbl, S.m_add], [S.m_medx, S.m_three, S.m_add, S.m_two, S.m_addmed, S.m_fit, S.m_tbl]] },
    { id: "freq", name: "자료의 정리와 해석", base: [S.f_stem, S.f_tbl, S.f_hist, S.f_poly, S.f_rel], pro: [[S.f_stem1, S.f_tbl1, S.f_hist1, S.f_poly1, S.f_rel1], [S.f_stem2, S.f_tbl2, S.f_hist2, S.f_rel2, S.f_poly1]] }
  ];
  var units = UNITS.map(function (u) {
    var base = lv(u.base);
    return { id: u.id, grade: "중1", name: u.name, fig: true, gen: function () { return pick(base)(); }, pro: [lv(u.pro[0]), lv(u.pro[1])] };
  });
  return { S: S, units: units, show: show, figBox: figBox, jo: jo, D: D, Q: Q, finite: finite };
};
