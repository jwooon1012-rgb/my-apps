/* 중3 모의고사 통계 단원: 산포도와 상자그림(disp), 산점도와 상관관계(corr)
   문제 장면은 stat-g3.js(문제지와 같은 틀)에서 가져오고, 여기서는 객관식·서술형 모양으로 바꿔요.
   시험에만 나오는 옳은 것·옳지 않은 것 고르기, 변량을 바꾼 자료의 평균·분산, 상관관계 고르기도 여기 있어요.
   표준편차처럼 근호가 있는 답의 보기는 값이 작은 것부터 차례로 놓아요(exam-g3c.js와 같은 방식).
   객관식은 [만드는 함수, 난이도(1 쉬움 · 2 보통 · 3 어려움)], 서술형도 같은 모양이에요. */
window.makeG3d = function (K, ST) {
  "use strict";
  var pick = K.pick, retry = K.retry, ri = K.ri, X = K.X, Q = ST.Q, jo = ST.jo, D = ST.D, finite = ST.finite;
  var mcNum = K.mcNum, mcStr = K.mcStr, mcTF = K.mcTF, sr = K.sr;
  var S = ST.S, show = ST.show, figBox = ST.figBox, RR = ST.R, R = RR.R, rV = RR.rV, rStr = RR.rStr, rU = RR.rU;

  // 검산기가 함수 이름으로 유형을 찾으므로 이름을 붙여요
  function nm(name, fn) { Object.defineProperty(fn, "name", { value: name }); return fn; }
  function tail(sc) { return (sc.tbl ? "<br>" + sc.tbl : "") + (sc.fig ? figBox(sc.fig) : ""); }
  function stem(sc) {
    if (sc.eq) return sc.eq + tail(sc);
    return sc.pre + sc.what + jo(sc.what, "은") + "?" + tail(sc);
  }
  function srStem(sc) {
    if (sc.wq && /(인지|하는지) 구하세요\.$/.test(sc.wq)) return sc.wq.replace(/ 구하세요\.$/, " 구하는 과정을 쓰고 답을 구하세요.") + tail(sc);
    if (sc.wq) return sc.wq.replace(/구하세요\.$/, "구하는 과정을 쓰고 답을 구하세요.") + tail(sc);
    return sc.pre + sc.what + jo(sc.what, "을") + " 구하는 과정을 쓰고 답을 구하세요." + tail(sc);
  }
  function ansText(sc) { return sc.str ? sc.ansS : sc.x ? "x = " + show(sc) : show(sc); }
  // 가까운 값 오답: 0.5 단위 답은 0.5 간격, %·상자그림 눈금처럼 5의 배수면 5 간격, 그 밖은 1 간격
  function nearOf(sc) {
    return function (A) {
      var v = A[0] / A[1], st, out = [];
      if (sc.st) st = sc.st; else if (A[1] === 2) st = 0.5; else if (A[1] === 4) st = 0.25; else if (A[1] === 1 && v % 5 === 0 && Math.abs(v) >= 20) st = 5; else st = 1;
      for (var k = 1; k <= 4; k++) { out.push(v - k * st); out.push(v + k * st); }
      return out.map(function (x) { return Math.round(x * 1000) / 1000; });
    };
  }
  function okOf(sc) {
    var A = sc.ans, av = A[0] / A[1], whole = A[1] === 1, big = Math.abs(av) >= 8;
    return function (v) {
      var x = v[0] / v[1]; if (!sc.sgn && (x < 0 || (x === 0 && !sc.x))) return false;
      if (!finite(v)) return false; if (whole && v[1] !== 1) return false;
      if (sc.u === "%" && x > 100) return false;
      if (big && av > 0 && (x > av * 5 || x * 5 < av)) return false; return true;
    };
  }
  // 근호 답(표준편차) 보기: 실수에서 나온 값 + √(분산 ± 1, 2, 3), 값이 작은 것부터
  function mcR(q, A, errs, s, u) {
    var Av = rV(A), pool = [], seen = {};
    seen[rStr(A)] = 1;
    function add(v, pri) {
      if (!v || !Object.keys(v).length) return; var t = rStr(v), x = rV(v);
      if (!isFinite(x) || x <= 1e-9 || seen[t] || Math.abs(x - Av) < 1e-9 || x > Av * 5 || x * 5 < Av) return;
      for (var i = 0; i < pool.length; i++) if (Math.abs(pool[i].x - x) < 1e-9) return;
      seen[t] = 1; pool.push({ v: v, x: x, pri: pri });
    }
    (errs || []).forEach(function (e) { add(e, 0); });
    var V2 = Math.round(Av * Av);
    [1, -1, 2, -2, 3, -3, 4, -4].forEach(function (d) { if (V2 + d > 0) add(R(1, V2 + d), 1); });
    if (pool.length < 4) return null;
    return { kind: "mc", q: q, fin: function (t) {
      var dist = function (p) { return Math.abs(p.x - Av); }, srt = function (a) { return a.sort(function (p, r) { return p.pri - r.pri || dist(p) - dist(r); }); };
      var less = srt(pool.filter(function (p) { return p.x < Av; })), more = srt(pool.filter(function (p) { return p.x > Av; }));
      var errN = Math.min(4, pool.filter(function (p) { return !p.pri; }).length), best = null;
      for (var k = 0; k <= 4; k++) {
        if (less.length < k || more.length < 4 - k) continue;
        var ch = less.slice(0, k).concat(more.slice(0, 4 - k)), dropped = errN - ch.filter(function (p) { return !p.pri; }).length, cost = Math.abs(k - t) + 0.7 * dropped;
        if (!best || cost < best.cost) best = { cost: cost, ch: ch };
      }
      if (!best) return null;
      var list = best.ch.concat([{ x: Av, A: 1 }]).sort(function (p, r) { return p.x - r.x; }), ai = -1;
      list.forEach(function (p, i) { if (p.A) ai = i; });
      return { ch: list.map(function (p) { return X(rU(p.A ? A : p.v, u)); }), ans: ai, s: s };
    } };
  }
  function toMC(sc) {
    if (sc.str) return sc.wrongS && sc.wrongS.length >= 4 ? mcStr(stem(sc), sc.ansS, sc.wrongS, sc.s) : null;
    if (sc.rans) return mcR(stem(sc), sc.rans, sc.rerrs, sc.s, sc.u || "");
    return mcNum(stem(sc), sc.ans, sc.errs, sc.s, { u: sc.u || "", fmt: function (v) { return D(v); }, ok: okOf(sc), near: nearOf(sc) });
  }
  function MC(key) { return nm(key, function () { return retry(function () { return toMC(S[key]()); }); }); }
  function SR(key) {
    return nm("sr_" + key, function () { return retry(function () {
      var sc = S[key](); if (!sc.steps) return null;
      var n = sc.steps.length, w = n === 2 ? 3 : 2;
      return sr(srStem(sc), sc.steps.map(function (st) { return [st[0], st[1], w]; }), ansText(sc));
    }); });
  }
  function TF(q, mode, items) {
    return mcTF(q + (mode === "옳은" ? " 옳은 것은?" : " 옳지 않은 것은?"), mode, items.filter(function (x) { return x.ok; }), items.filter(function (x) { return !x.ok; }), "");
  }
  function mode() { return pick(["옳은", "옳지 않은", "옳지 않은"]); }

  /* ---------- 산포도와 상자그림: 시험 전용 ---------- */
  var d_tf = nm("d_tf", function () { return retry(function () {
    var I = [
      { g: 1, ok: 1, t: "편차는 변량에서 평균을 뺀 값이다.", w: "편차의 뜻이에요." },
      { g: 1, ok: 0, t: "편차는 평균에서 변량을 뺀 값이다.", w: "(편차) = (변량) − (평균)이에요." },
      { g: 2, ok: 1, t: "편차의 총합은 항상 0이다.", w: "평균보다 큰 쪽과 작은 쪽의 편차가 서로 지워져요." },
      { g: 2, ok: 0, t: "편차의 총합은 변량의 개수와 같다.", w: "편차의 총합은 항상 0이에요." },
      { g: 3, ok: 1, t: "분산은 편차의 제곱의 평균이다.", w: "분산의 뜻이에요." },
      { g: 3, ok: 0, t: "분산은 편차의 평균이다.", w: "편차의 평균은 항상 0이라 편차를 제곱해서 평균을 내요." },
      { g: 4, ok: 1, t: "표준편차는 분산의 음이 아닌 제곱근이다.", w: "표준편차 = √(분산)이에요." },
      { g: 4, ok: 0, t: "표준편차는 분산을 2로 나눈 값이다.", w: "표준편차는 분산의 음이 아닌 제곱근이에요." },
      { g: 5, ok: 1, t: "표준편차가 작을수록 변량들이 평균 가까이에 모여 있다.", w: "흩어진 정도가 작다는 뜻이에요." },
      { g: 5, ok: 0, t: "표준편차가 클수록 자료가 고르게 분포되어 있다.", w: "표준편차가 작을수록 고르게 분포되어 있어요." },
      { g: 6, ok: 1, t: "모든 변량에 같은 수를 더해도 분산은 변하지 않는다.", w: "평균도 같은 수만큼 커져 편차가 그대로예요." },
      { g: 6, ok: 0, t: "평균이 큰 자료일수록 표준편차도 크다.", w: "평균과 표준편차는 서로 관계가 없어요." },
      { g: 7, ok: 1, t: "사분위수 범위는 제3사분위수에서 제1사분위수를 뺀 값이다.", w: "사분위수 범위 = Q₃ − Q₁이에요." },
      { g: 7, ok: 0, t: "사분위수 범위는 최댓값에서 최솟값을 뺀 값이다.", w: "그것은 범위예요. 사분위수 범위는 Q₃ − Q₁이에요." },
      { g: 8, ok: 1, t: "상자그림에서 상자 안에는 전체 자료의 약 50%가 들어 있다.", w: "Q₁부터 Q₃까지가 가운데 50%예요." },
      { g: 8, ok: 0, t: "상자그림에서 상자의 길이가 길수록 중앙값이 크다.", w: "상자의 길이는 사분위수 범위를 나타내요." },
      { g: 9, ok: 1, t: "제2사분위수는 중앙값과 같다.", w: "Q₂가 중앙값이에요." },
      { g: 9, ok: 0, t: "제1사분위수는 최솟값과 중앙값의 평균이다.", w: "제1사분위수는 중앙값보다 작은 쪽 자료의 중앙값이에요." }
    ];
    return TF("다음 중 산포도와 상자그림에 대한 설명으로", mode(), I);
  }); });
  // 모든 변량을 ax + b로 바꾼 자료의 평균·분산·표준편차
  var d_lin = nm("d_lin", function () { return retry(function () {
    var n = pick([4, 5]), vs = "abcde".slice(0, n).split(""), m = ri(3, 12), sd = ri(2, 5), a = pick([1, 2, 3, -2]), b = pick([1, 2, 3, 4, 5, -1, -2]);
    if (a === 1 && b < 0) return null;
    var nw = vs.map(function (v) { return (a === 1 ? "" : a === -2 ? "−2" : a) + v + (b < 0 ? " − " + -b : " + " + b); }).join(", ");
    var ask = pick(["평균", "분산", "표준편차"]), A, errs;
    var NUMW = { 4: "네", 5: "다섯" };
    var q = NUMW[n] + " 개의 변량 " + vs.join(", ") + "의 평균이 " + m + "이고 표준편차가 " + sd + "일 때, 변량 " + nw + "의 " + ask + jo(ask, "은") + "?";
    if (a === 1 && ask === "평균") return null;
    if (ask === "평균") { A = Q(a * m + b); errs = [Q(a * m), Q(m + b), Q(a * (m + b)), Q(a * a * m + b)]; }
    else if (ask === "분산") { A = Q(a * a * sd * sd); errs = [Q(a * sd * sd), Q(a * a * sd * sd + b), Q(sd * sd), Q(Math.abs(a) * sd), Q(a * a * sd), Q(a * sd * sd + b)]; }
    else { A = Q(Math.abs(a) * sd); errs = [Q(a * a * sd), Q(Math.abs(a) * sd + b), Q(sd), Q(sd + b), Q(a * a * sd * sd)]; }
    var s = "평균은 " + a + " × " + m + (b < 0 ? " − " + -b : " + " + b) + " = " + (a * m + b) + ", 더하거나 뺀 수는 흩어진 정도에 영향이 없고 " + Math.abs(a) + "배 하면 표준편차는 " + Math.abs(a) + "배, 분산은 " + a * a + "배가 돼요. 표준편차 " + Math.abs(a) * sd + ", 분산 " + a * a * sd * sd;
    return mcNum(q, A, errs, s.replace(/^평균은 1 × /, "평균은 "), { u: "", fmt: function (v) { return D(v); }, ok: function (v) { return v[1] === 1 && (ask === "평균" || v[0] > 0); } });
  }); });

  /* ---------- 산점도와 상관관계: 시험 전용 ---------- */
  var c_tf = nm("c_tf", function () { return retry(function () {
    var I = [
      { g: 1, ok: 1, t: "산점도는 두 변량의 순서쌍을 좌표평면 위에 점으로 나타낸 그림이다.", w: "산점도의 뜻이에요." },
      { g: 1, ok: 0, t: "산점도는 한 변량의 도수를 막대로 나타낸 그림이다.", w: "그것은 히스토그램이에요." },
      { g: 2, ok: 1, t: "한 변량이 커질 때 다른 변량도 대체로 커지면 양의 상관관계가 있다.", w: "양의 상관관계의 뜻이에요." },
      { g: 2, ok: 0, t: "한 변량이 커질 때 다른 변량은 대체로 작아지면 양의 상관관계가 있다.", w: "그것은 음의 상관관계예요." },
      { g: 3, ok: 1, t: "양의 상관관계가 있는 산점도에서 점들이 한 직선에 가까이 모여 있을수록 상관관계가 강하다.", w: "직선 가까이 모일수록 강한 상관관계예요." },
      { g: 3, ok: 0, t: "점들이 넓게 흩어져 있을수록 상관관계가 강하다.", w: "넓게 흩어질수록 상관관계가 약해요." },
      { g: 4, ok: 1, t: "산점도의 점들이 오른쪽 아래로 향하는 경향이 있으면 음의 상관관계가 있다.", w: "x가 커질 때 y가 작아지는 모양이에요." },
      { g: 4, ok: 0, t: "산점도의 점들이 오른쪽 위로 향하는 경향이 있으면 음의 상관관계가 있다.", w: "오른쪽 위로 향하면 양의 상관관계예요." },
      { g: 5, ok: 1, t: "키와 몸무게 사이에는 양의 상관관계가 있다.", w: "키가 클수록 대체로 몸무게도 커요." },
      { g: 5, ok: 0, t: "산의 높이와 기온 사이에는 양의 상관관계가 있다.", w: "높이 올라갈수록 기온은 대체로 낮아져 음의 상관관계예요." },
      { g: 6, ok: 1, t: "두 변량 사이에 상관관계가 있어도 한 변량이 다른 변량의 원인이라고 단정할 수는 없다.", w: "상관관계는 함께 변하는 경향일 뿐이에요." },
      { g: 6, ok: 0, t: "양의 상관관계가 있으면 한 변량이 커질 때 다른 변량도 반드시 커진다.", w: "'대체로' 커지는 경향일 뿐, 반드시 그런 것은 아니에요." }
    ];
    return TF("다음 중 산점도와 상관관계에 대한 설명으로", mode(), I);
  }); });
  // 실생활의 두 변량 고르기
  var c_pick = nm("c_pick", function () { return retry(function () {
    var want = pick(["pos", "neg", "none"]), yes = ST.REAL.filter(function (x) { return x[1] === want; }), no = ST.REAL.filter(function (x) { return x[1] !== want; });
    var right = pick(yes)[0], wr = []; while (wr.length < 6) { var w = pick(no)[0]; if (wr.indexOf(w) < 0) wr.push(w); }
    var q = "다음 중 두 변량 사이에 " + (want === "none" ? "상관관계가 없는 것은?" : (want === "pos" ? "양" : "음") + "의 상관관계가 있는 것은?");
    return mcStr(q, right, wr, right + ": " + ST.KIND[want] + (want === "none" ? "" : "가 있어요") + ".");
  }); });

  // 산점도 모양과 같은 상관관계를 가진 두 변량 고르기
  var c_match = nm("c_match", function () { return retry(function () {
    var sc = S.c_kind(), want = null; for (var k in ST.KIND) if (ST.KIND[k] === sc.ansS) want = k;
    var yes = ST.REAL.filter(function (x) { return x[1] === want; }), no = ST.REAL.filter(function (x) { return x[1] !== want; });
    var right = pick(yes)[0], wr = []; while (wr.length < 6) { var w = pick(no)[0]; if (wr.indexOf(w) < 0) wr.push(w); }
    return mcStr("다음 중 두 변량 x, y 사이의 상관관계를 나타낸 산점도가 아래와 같이 될 것으로 예상되는 것은?" + figBox(sc.fig), right, wr, "산점도는 " + ST.KIND[want] + (want === "none" ? "" : "를 나타내요") + ". " + right + ": " + ST.KIND[want] + (want === "none" ? "" : "가 있어요") + ".");
  }); });

  // 두 반의 상자그림 해석: 그림에서 읽은 값으로 참·거짓 문장을 만들어요
  var b2_tf = nm("b2_tf", function () { return retry(function () {
    var g = S.box2raw(), F = g.F, nmz = ["1반", "2반"], T = [], W = [];
    var v = function (q) { return q[0] / q[1]; }, f = function (x) { return D(Q(Math.round(x * 2), 2)); };
    var md = [v(F[0].q2), v(F[1].q2)], iq = [v(F[0].q3) - v(F[0].q1), v(F[1].q3) - v(F[1].q1)], rg = [F[0].max - F[0].min, F[1].max - F[1].min];
    if (md[0] === md[1] || iq[0] === iq[1] || rg[0] === rg[1]) return null;
    function cmpS(arr, word) { var big = arr[0] > arr[1] ? 0 : 1; T.push(nmz[big] + "의 " + word + jo(word, "이") + " " + nmz[1 - big] + "의 " + word + "보다 크다."); W.push(nmz[1 - big] + "의 " + word + jo(word, "이") + " " + nmz[big] + "의 " + word + "보다 크다."); }
    cmpS(md, "중앙값"); cmpS(iq, "사분위수 범위"); cmpS(rg, "범위");
    var i = pick([0, 1]), j = pick([0, 1]), k = pick([0, 1]);
    T.push(nmz[i] + "의 사분위수 범위는 " + f(iq[i]) + "점이다."); W.push(nmz[i] + "의 사분위수 범위는 " + f(rg[i]) + "점이다.");
    T.push(nmz[j] + "에서 " + f(v(F[j].q3)) + "점 이상인 학생은 " + nmz[j] + " 전체의 약 25%이다."); W.push(nmz[j] + "에서 " + f(v(F[j].q3)) + "점 이상인 학생은 " + nmz[j] + " 전체의 약 75%이다.");
    T.push(nmz[k] + "에서 " + f(v(F[k].q1)) + "점 이하인 학생은 " + nmz[k] + " 전체의 약 25%이다."); W.push(nmz[k] + "에서 " + f(md[k]) + "점 이하인 학생은 " + nmz[k] + " 전체의 약 25%이다.");
    T.push(nmz[1 - k] + "의 최고 점수는 " + F[1 - k].max + "점이다."); W.push(nmz[1 - k] + "의 최고 점수는 " + f(v(F[1 - k].q3)) + "점이다.");
    var it = mode(), q = "다음은 어느 중학교 1반과 2반 학생들의 수학 시험 점수를 조사하여 나타낸 상자그림이다. 이 상자그림에 대한 설명으로" + (it === "옳은" ? " 옳은 것은?" : " 옳지 않은 것은?") + figBox(g.fig);
    var why = ["중앙값은 상자 안의 세로선이에요.", "사분위수 범위는 상자의 길이(Q₃ − Q₁)예요.", "범위는 수염 양 끝 사이의 길이(최댓값 − 최솟값)예요.", "사분위수 범위는 Q₃ − Q₁ = " + f(iq[i]) + "점이에요.", "Q₃ 이상에는 약 25%가 있어요.", "Q₁ 이하에 약 25%, 중앙값 이하에 약 50%가 있어요.", "최고 점수는 오른쪽 수염 끝(최댓값)이에요."];
    var tr = T.map(function (t, n) { return { t: t, w: why[n], g: n }; }), fl = W.map(function (t, n) { return { t: t, w: why[n], g: n }; });
    return mcTF(q, it, tr, fl, "1반: 최솟값 " + F[0].min + ", Q₁ " + D(F[0].q1) + ", 중앙값 " + D(F[0].q2) + ", Q₃ " + D(F[0].q3) + ", 최댓값 " + F[0].max + " / 2반: 최솟값 " + F[1].min + ", Q₁ " + D(F[1].q1) + ", 중앙값 " + D(F[1].q2) + ", Q₃ " + D(F[1].q3) + ", 최댓값 " + F[1].max);
  }); });

  var disp = { id: "disp", name: "산포도와 상자그림",
    mc: [[MC("s_dev"), 1], [MC("s_var"), 1], [MC("s_quart"), 1], [MC("s_boxr"), 1], [MC("s_cmp"), 1], [d_tf, 1],
      [MC("s_dev1"), 2], [MC("s_dev2"), 2], [MC("s_var1"), 2], [MC("s_devv"), 2], [MC("s_ftbl"), 2], [MC("s_quart1"), 2], [MC("s_boxr1"), 2], [b2_tf, 2],
      [MC("s_var2"), 3], [MC("s_devv1"), 3], [MC("s_xy"), 3], [d_lin, 3]],
    sr: [[SR("s_dev2"), 2], [SR("s_var1"), 2], [SR("s_devv1"), 2], [SR("s_ftbl"), 3], [SR("s_quart1"), 2], [SR("s_xy"), 3]] };
  var corr = { id: "corr", name: "산점도와 상관관계",
    mc: [[MC("c_read"), 1], [MC("c_kind"), 1], [c_pick, 1], [c_tf, 1],
      [MC("c_read1"), 2], [MC("c_line"), 2], [c_match, 2],
      [MC("c_read1"), 3], [MC("c_line"), 3]],
    sr: [[SR("c_read1"), 2], [SR("c_line"), 2]] };
  return { disp: disp, corr: corr };
};
