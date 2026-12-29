/* 중2 모의고사 확률 단원: 경우의 수(case), 확률(prob)
   문제 장면은 prob-g2.js(문제지와 같은 틀)에서 가져오고, 여기서는 객관식·서술형 모양으로 바꿔요.
   시험에만 나오는 옳은 것·옳지 않은 것 고르기, "경우의 수가 가장 큰 것은?"도 여기 있어요.
   객관식은 [만드는 함수, 난이도(1 쉬움 · 2 보통 · 3 어려움)], 서술형도 같은 모양이에요. */
window.makeG2d = function (K, PB) {
  "use strict";
  var pick = K.pick, retry = K.retry, jo = PB.jo, Q = PB.Q, F = PB.F;
  var mcNum = K.mcNum, mcStr = K.mcStr, mcTF = K.mcTF, sr = K.sr;
  var S = PB.S, show = PB.show, figBox = PB.figBox;

  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = K.ri(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function nm(name, fn) { Object.defineProperty(fn, "name", { value: name }); return fn; }
  function tail(sc) { return sc.fig ? "<br>" + figBox(sc.fig) : ""; }
  function stem(sc) { return sc.pre + sc.what + jo(sc.what, "은") + "?" + tail(sc); }
  function srStem(sc) { return sc.pre + sc.what + jo(sc.what, "을") + " 구하는 과정을 쓰고 답을 구하세요." + tail(sc); }
  // 확률 오답: 0과 1 사이, 분모가 너무 크게 달라지지 않게. 경우의 수 오답: 양의 정수
  function okOf(sc) {
    var A = sc.ans, pr = sc.what === "확률";
    return function (v) {
      if (pr) return v[0] > 0 && v[0] < v[1] && v[1] <= Math.max(A[1] * 3, 12) && (!sc.den || sc.den % v[1] === 0 || v[1] % A[1] === 0);
      var x = v[0] / v[1], a = A[0]; return v[1] === 1 && x > 0 && (a < 8 || (x <= a * 6 && x * 6 >= a));
    };
  }
  function nearOf(sc) {
    return function (A) {
      var out = [], k;
      if (sc.what === "확률") { // 같은 분모, 2배·3배 분모, 6·36처럼 자주 나오는 분모에서 정답 가까운 분수
        var v = A[0] / A[1], ds = (sc.den ? [A[1], sc.den] : [A[1], A[1] * 2, 6, 12, 36]).filter(function (d, i, a) { return a.indexOf(d) === i && d <= Math.max(A[1] * 3, 12, sc.den || 0); });
        ds.forEach(function (d) { var c = Math.round(v * d); for (k = -3; k <= 3; k++) if (k) out.push(Q(c + k, d)); });
        out.push(Q(A[1] - A[0], A[1])); return out; }
      var st = A[0] >= 60 ? 6 : A[0] >= 24 ? 2 : 1; for (k = 1; k <= 4; k++) { out.push(Q(A[0] - k * st)); out.push(Q(A[0] + k * st)); } return out;
    };
  }
  function toMC(sc) { return mcNum(stem(sc), sc.ans, sc.errs, sc.s, { u: sc.u || "", ok: okOf(sc), near: nearOf(sc) }); }
  function MC(key) { return nm(key, function () { return retry(function () { return toMC(S[key]()); }); }); }
  function SR(key) {
    return nm("sr_" + key, function () { return retry(function () {
      var sc = S[key](); if (!sc.steps) return null;
      var n = sc.steps.length, w = n === 2 ? 3 : 2;
      return sr(srStem(sc), sc.steps.map(function (st) { return [st[0], st[1], w]; }), show(sc));
    }); });
  }
  function TF(q, mode, items) {
    return mcTF(q + (mode === "옳은" ? " 옳은 것은?" : " 옳지 않은 것은?"), mode, items.filter(function (x) { return x.ok; }), items.filter(function (x) { return !x.ok; }), "");
  }
  function mode() { return pick(["옳은", "옳지 않은", "옳지 않은"]); }

  /* ---------- 경우의 수: 시험 전용 ---------- */
  // 경우의 수가 가장 큰(작은) 것 고르기: 보기는 서로 다른 상황 다섯 개, 값이 모두 다르게
  function cases() {
    var n = K.ri(3, 6), c = K.ri(2, 4), m = K.ri(4, 8), d = K.ri(2, 5), k = K.ri(3, 11), N = pick([10, 12, 15, 20]), a = K.ri(2, 5), b = K.ri(2, 5);
    var two = 0; for (var x = 1; x <= 6; x++) for (var y = 1; y <= 6; y++) if (x + y === k) two++;
    return [
      { t: "서로 다른 동전 " + c + "개를 동시에 던질 때, 일어나는 모든 경우의 수", v: Math.pow(2, c) },
      { t: n + "명을 한 줄로 세우는 경우의 수", v: [1, 1, 2, 6, 24, 120, 720][n] },
      { t: m + "명 중에서 대표 2명을 뽑는 경우의 수", v: m * (m - 1) / 2 },
      { t: m + "명 중에서 회장 1명, 부회장 1명을 뽑는 경우의 수", v: m * (m - 1) },
      { t: "서로 다른 두 개의 주사위를 동시에 던질 때, 두 눈의 수의 합이 " + k + "인 경우의 수", v: two },
      { t: "1부터 " + N + "까지의 자연수가 각각 하나씩 적힌 카드 중에서 한 장을 뽑을 때, " + d + "의 배수가 나오는 경우의 수", v: Math.floor(N / d) },
      { t: "티셔츠 " + a + "벌과 바지 " + b + "벌 중에서 각각 하나씩 골라 입는 경우의 수", v: a * b },
      { t: "주사위 한 개와 동전 한 개를 동시에 던질 때, 일어나는 모든 경우의 수", v: 12 }
    ];
  }
  var k_max = nm("k_max", function () { return retry(function () {
    var L = shuffle(cases()), seen = {}, ch = [];
    L.forEach(function (o) { if (ch.length < 5 && !seen[o.v] && o.v > 0 && !seen["t" + o.t.slice(0, 8)]) { seen[o.v] = 1; seen["t" + o.t.slice(0, 8)] = 1; ch.push(o); } });
    if (ch.length < 5) return null;
    var big = pick([1, 1, 0]), best = ch.slice().sort(function (p, q) { return big ? q.v - p.v : p.v - q.v; })[0];
    return mcStr("다음 중 경우의 수가 가장 " + (big ? "큰" : "작은") + " 것은?", best.t, ch.filter(function (o) { return o !== best; }).map(function (o) { return o.t; }),
      ch.map(function (o) { return o.t.replace(/의 경우의 수$|인 경우의 수$|의 수$/, "") + " → " + o.v; }).join("<br>"), { top: 4 });
  }); });
  var k_tf = nm("k_tf", function () { return retry(function () {
    var I = [
      { g: 1, ok: 1, t: "두 사건 A, B가 동시에 일어나지 않을 때, A 또는 B가 일어나는 경우의 수는 두 경우의 수의 합이다.", w: "합의 법칙이에요." },
      { g: 1, ok: 0, t: "두 사건 A, B가 동시에 일어나지 않을 때, A 또는 B가 일어나는 경우의 수는 두 경우의 수의 곱이다.", w: "두 경우의 수의 합이에요(합의 법칙)." },
      { g: 2, ok: 1, t: "서로 다른 동전 3개를 동시에 던질 때, 일어나는 모든 경우의 수는 8이다.", w: "2 × 2 × 2 = 8이에요." },
      { g: 2, ok: 0, t: "서로 다른 동전 3개를 동시에 던질 때, 일어나는 모든 경우의 수는 6이다.", w: "2 × 2 × 2 = 8이에요." },
      { g: 3, ok: 1, t: "4명을 한 줄로 세우는 경우의 수는 24이다.", w: "4 × 3 × 2 × 1 = 24예요." },
      { g: 3, ok: 0, t: "4명을 한 줄로 세우는 경우의 수는 16이다.", w: "4 × 3 × 2 × 1 = 24예요." },
      { g: 4, ok: 1, t: "5명 중에서 대표 2명을 뽑는 경우의 수는 10이다.", w: "5 × 4 ÷ 2 = 10이에요." },
      { g: 4, ok: 0, t: "5명 중에서 대표 2명을 뽑는 경우의 수는 20이다.", w: "순서를 생각하지 않으므로 5 × 4 ÷ 2 = 10이에요." },
      { g: 5, ok: 1, t: "0, 1, 2, 3의 숫자 카드 중 2장으로 만들 수 있는 두 자리 자연수는 9개이다.", w: "십의 자리 3가지(0 제외) × 일의 자리 3가지 = 9예요." },
      { g: 5, ok: 0, t: "0, 1, 2, 3의 숫자 카드 중 2장으로 만들 수 있는 두 자리 자연수는 12개이다.", w: "0은 십의 자리에 올 수 없어 3 × 3 = 9(개)예요." },
      { g: 6, ok: 1, t: "서로 다른 두 개의 주사위를 동시에 던질 때, 일어나는 모든 경우의 수는 36이다.", w: "6 × 6 = 36이에요." },
      { g: 6, ok: 0, t: "서로 다른 두 개의 주사위를 동시에 던질 때, 일어나는 모든 경우의 수는 12이다.", w: "6 × 6 = 36이에요." }
    ];
    return TF("다음 중 경우의 수에 대한 설명으로", mode(), I);
  }); });
  /* ---------- 확률: 시험 전용 ---------- */
  var p_tf = nm("p_tf", function () { return retry(function () {
    var I = [
      { g: 1, ok: 1, t: "어떤 사건이 일어날 확률을 p라 하면 0 ≤ p ≤ 1이다.", w: "확률은 0 이상 1 이하예요." },
      { g: 1, ok: 0, t: "어떤 사건이 일어날 확률은 1보다 클 수도 있다.", w: "확률은 0 이상 1 이하예요." },
      { g: 2, ok: 1, t: "반드시 일어나는 사건의 확률은 1이다.", w: "모든 경우가 그 사건이에요." },
      { g: 2, ok: 0, t: "절대로 일어나지 않는 사건의 확률은 1이다.", w: "절대로 일어나지 않는 사건의 확률은 0이에요." },
      { g: 3, ok: 1, t: "사건 A가 일어날 확률이 p이면 사건 A가 일어나지 않을 확률은 1 " + "−" + " p이다.", w: "어떤 사건이 일어나지 않을 확률이에요." },
      { g: 3, ok: 0, t: "사건 A가 일어날 확률이 p이면 사건 A가 일어나지 않을 확률은 p " + "−" + " 1이다.", w: "1 − p예요." },
      { g: 4, ok: 1, t: "주사위 한 개를 던질 때, 7의 눈이 나올 확률은 0이다.", w: "7의 눈은 없어요." },
      { g: 4, ok: 0, t: "주사위 한 개를 던질 때, 6 이하의 눈이 나올 확률은 " + F([5, 6]) + "이다.", w: "모든 눈이 6 이하라서 확률은 1이에요." },
      { g: 5, ok: 1, t: "서로 다른 동전 2개를 동시에 던질 때, 앞면과 뒷면이 하나씩 나올 확률은 " + F([1, 2]) + "이다.", w: "(앞, 뒤), (뒤, 앞)의 2가지 → 2/4 = 1/2이에요." },
      { g: 5, ok: 0, t: "서로 다른 동전 2개를 동시에 던질 때, 앞면과 뒷면이 하나씩 나올 확률은 " + F([1, 3]) + "이다.", w: "모든 경우는 4가지이고, (앞, 뒤), (뒤, 앞)의 2가지 → 1/2이에요." },
      { g: 6, ok: 1, t: "두 사건 A, B가 서로 영향을 끼치지 않을 때, A와 B가 동시에 일어날 확률은 두 확률의 곱이다.", w: "확률의 곱이에요." },
      { g: 6, ok: 0, t: "두 사건 A, B가 서로 영향을 끼치지 않을 때, A와 B가 동시에 일어날 확률은 두 확률의 합이다.", w: "두 확률의 곱이에요." }
    ];
    return TF("다음 중 확률에 대한 설명으로", mode(), I);
  }); });

  var cs = { id: "case", name: "경우의 수",
    mc: [[MC("k_die1"), 1], [MC("k_two"), 1], [MC("k_card"), 1], [MC("k_rule"), 1], [MC("k_coin"), 1], [MC("k_line"), 1], [MC("k_pick"), 1], [k_tf, 1],
      [MC("k_two1"), 2], [MC("k_card1"), 2], [MC("k_coin1"), 2], [MC("k_line1"), 2], [MC("k_pick1"), 2], [MC("k_num1"), 2], [MC("k_comb"), 2], [MC("k_pay"), 2], [k_max, 2],
      [MC("k_card2"), 3], [MC("k_rule2"), 3], [MC("k_line2"), 3], [MC("k_num2"), 3], [MC("k_color"), 3], [MC("k_xy"), 3], [MC("k_amt"), 3], [MC("k_sel"), 3]],
    sr: [[SR("k_card2"), 2], [SR("k_pay"), 2], [SR("k_xy"), 2], [SR("k_rule2"), 2], [SR("k_line2"), 3], [SR("k_pick1"), 3], [SR("k_color"), 3], [SR("k_amt"), 3], [SR("k_sel"), 3]] };
  var pb = { id: "prob", name: "확률",
    mc: [[MC("p_die1"), 1], [MC("p_two"), 1], [MC("p_coin"), 1], [MC("p_bag"), 1], [MC("p_card"), 1], [MC("p_comp"), 1], [MC("p_ind"), 1], [p_tf, 1],
      [MC("p_two1"), 2], [MC("p_coin1"), 2], [MC("p_bag1"), 2], [MC("p_card1"), 2], [MC("p_line"), 2], [MC("p_rep"), 2], [MC("p_num"), 2], [MC("p_draw"), 2],
      [MC("p_line1"), 3], [MC("p_comp1"), 3], [MC("p_ind1"), 3], [MC("p_ind2"), 3], [MC("p_draw2"), 3], [MC("p_num2"), 3], [MC("p_eq"), 3], [MC("p_card2"), 3]],
    sr: [[SR("p_two1"), 2], [SR("p_rep"), 2], [SR("p_coin1"), 2], [SR("p_line1"), 2], [SR("p_comp1"), 3], [SR("p_ind2"), 3], [SR("p_draw2"), 3], [SR("p_eq"), 3], [SR("p_num2"), 3]] };
  return { "case": cs, prob: pb };
};
