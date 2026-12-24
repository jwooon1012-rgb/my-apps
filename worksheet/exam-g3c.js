/* 중3 모의고사 도형 단원: 삼각비, 원의 성질
   문제 장면은 geo-g3.js(문제지와 같은 틀)에서 가져오고, 여기서는 객관식·서술형 모양으로 바꿔요.
   시험에만 나오는 옳은 것·옳지 않은 것 고르기 유형도 여기 있어요.
   객관식은 [만드는 함수, 난이도(1 쉬움 · 2 보통 · 3 어려움)], 서술형도 같은 모양이에요. */
window.makeG3c = function (K, G3) {
  "use strict";
  var pick = K.pick, retry = K.retry, FE = K.FE, X = K.X, Q = K.Q, jo = G3.jo;
  var mcNum = K.mcNum, mcStr = K.mcStr, mcTF = K.mcTF, sr = K.sr;
  var S = G3.S, show = G3.show, figBox = G3.figBox, RR = G3.R;
  var R = RR.R, rA = RR.rA, rN = RR.rN, rK = RR.rK, rM = RR.rM, rV = RR.rV, rStr = RR.rStr, rRat = RR.rRat, rU = RR.rU;
  function rt(n) { return '√<span class="rt">' + n + "</span>"; }

  // 검산기가 함수 이름으로 유형을 찾으므로 이름을 붙여요
  function nm(name, fn) { Object.defineProperty(fn, "name", { value: name }); return fn; }
  function tail(sc) { return (sc.note || "") + (sc.tbl ? "<br>" + sc.tbl : "") + (sc.fig ? figBox(sc.fig) : ""); }
  function stem(sc) { return sc.pre + sc.what + jo(sc.what, "은") + "?" + tail(sc); }
  function srStem(sc) { return sc.pre + sc.what + jo(sc.what, "을") + " 구하는 과정을 쓰고 답을 구하세요." + tail(sc); }
  function ansText(sc) { return sc.str ? sc.ansS : sc.x ? "x = " + show(sc) : show(sc); }
  // 각도는 5° 간격, 나머지는 1 간격으로 가까운 값을 오답 후보로 더해요
  function nearOf(A) {
    var v = A[0] / A[1], st = A[1] === 1 && v % 5 === 0 && v >= 20 ? 5 : 1, out = [];
    for (var k = 1; k <= 4; k++) { out.push([A[0] - k * st * A[1], A[1]]); out.push([A[0] + k * st * A[1], A[1]]); }
    return out;
  }
  function okOf(sc, A) {
    var deg = sc.u === "°", whole = A[1] === 1, big = whole && A[0] >= 8; // 정답과 너무 동떨어진 보기(5배 넘게 차이)는 빼요
    return function (v) { if (v[0] <= 0) return false; if (whole && v[1] !== 1) return false; if (deg && v[0] / v[1] >= 180) return false; if (big && (v[0] > A[0] * 5 || v[0] * 5 < A[0])) return false; return true; };
  }
  // 근호가 있는 수 보기: 값이 작은 것부터 차례로 놓고, 정답이 t번째 근처에 오게 골라요 (exam-g3a.js와 같은 방식)
  function mcR(q, A, errs, s, o) {
    o = o || {};
    var Av = rV(A), seen = {}, pool = [], showR = function (v) { return rStr(v); };
    seen[showR(A)] = 1;
    function add(v, pri) {
      if (!v) return; var t = showR(v), x = rV(v);
      if (!isFinite(x) || seen[t] || Math.abs(x - Av) < 1e-9) return;
      if (o.pos && x <= 1e-9) return;
      if (o.pos && (x > Av * 5 || x * 5 < Av)) return;
      for (var i = 0; i < pool.length; i++) if (Math.abs(pool[i].x - x) < 1e-9) return;
      seen[t] = 1; pool.push({ v: v, x: x, t: t, pri: pri });
    }
    (errs || []).forEach(function (e) { add(e, 0); });
    rNear(A).forEach(function (e) { add(e, 1); });
    [rA(A, R(1)), rA(A, R(-1)), rA(A, R(2)), rA(A, R(-2))].forEach(function (e) { add(e, 2); }); // 그래도 모자랄 때만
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
      var list = best.ch.concat([{ x: Av, t: showR(A), A: 1 }]).sort(function (p, r) { return p.x - r.x; }), ai = -1;
      list.forEach(function (p, i) { if (p.A) ai = i; });
      return { ch: list.map(function (p) { return X(p.A ? rU(A, o.u) : rU(p.v, o.u)); }), ans: ai, s: s };
    } };
  }
  // 그럴듯한 실수: 두 배·절반, 근호 안의 수를 다른 특수각 값으로, 근호를 빼거나 곱하기, 항의 부호·계수 바꾸기, 한 항만 쓰기
  function rNear(A) {
    var ks = Object.keys(A), out = [rK(A, 2), rK(A, Q(1, 2))];
    if (ks.length === 1) {
      var k = +ks[0], c = A[k];
      if (c[1] === 1 || [1, 2, 3, 6].indexOf(k) >= 0) [1, 2, 3, 6].forEach(function (k2) { if (k2 !== k) out.push(R(c, k2)); }); // 특수각 값끼리 헷갈린 경우
      if (k > 1) { out.push(rM(A, R(1, k))); out.push(R(qd2(c, k), k)); }
    } else {
      ks.forEach(function (k, i) {
        var only = {}; only[k] = A[k]; out.push(only);
        var neg = {}; ks.forEach(function (j) { neg[j] = j === k ? Q(-A[j][0], A[j][1]) : A[j]; }); out.push(neg);
        var dbl = {}; ks.forEach(function (j) { dbl[j] = j === k ? Q(2 * A[j][0], A[j][1]) : A[j]; }); out.push(dbl);
      });
      if (ks.length === 2) { var sw = {}; sw[ks[0]] = A[ks[1]]; sw[ks[1]] = A[ks[0]]; out.push(sw); }
    }
    return out;
  }
  function qd2(c, k) { return Q(c[0], c[1] * k); }
  // 분수 답(삼각비의 값 등)의 그럴듯한 실수: 두 배·절반, 뒤집기(분모·분자 바꾸기), 1에서 빼기, 1 더하기·빼기
  function qNear(A) { var n = A[0], d = A[1], out = [Q(2 * n, d), Q(n, 2 * d)]; if (n) out.push(Q(d, n)); out.push(Q(d - n, d), Q(n + d, d), Q(n - d, d), Q(3 * n, 2 * d), Q(2 * n, 3 * d)); return out; }
  function toMC(sc, key) {
    if (sc.str) return sc.wrongS ? mcStr(stem(sc), sc.ansS, sc.wrongS, sc.s) : null;
    // 길이·넓이·그림의 x처럼 양수인 답은 보기도 양수로 (특수각 식의 값은 음수도 될 수 있어요)
    var pos = sc.rad ? rV(sc.ans) > 0 && !/^r_sp\d?$/.test(key) : false;
    if (sc.rad) {
      var q = rRat(sc.ans);
      if (q) { // 근호가 없는 답은 보통 수 보기로
        var errQ = (sc.errs || []).filter(function (e) { return e; }).map(rRat).filter(function (e) { return e; });
        if (pos && q[1] === 1) return mcNum(stem(sc), q, errQ, sc.s, { u: sc.u || "", ok: okOf(sc, q), near: nearOf });
        return mcNum(stem(sc), q, errQ, sc.s, { u: sc.u || "", near: qNear, ok: pos ? function (v) { return v[0] > 0; } : undefined });
      }
      return mcR(stem(sc), sc.ans, sc.errs, sc.s, { u: sc.u || "", pos: pos });
    }
    var A = Array.isArray(sc.ans) ? sc.ans : [sc.ans, 1];
    if (sc.dec) return mcNum(stem(sc), A, sc.errs, sc.s, { u: sc.u || "", dec: 1, ok: function (v) { return v[0] > 0; } });
    return mcNum(stem(sc), A, sc.errs, sc.s, { u: sc.u || "", ok: okOf(sc, A), near: nearOf });
  }
  function MC(key) { return nm(key, function () { return retry(function () { return toMC(S[key](), key); }); }); }
  function SR(key) {
    return nm("sr_" + key, function () { return retry(function () {
      var sc = S[key](); if (!sc.steps || sc.str) return null;
      var n = sc.steps.length, w = n === 2 ? 3 : 2;
      return sr(srStem(sc), sc.steps.map(function (st) { return [st[0], st[1], w]; }), ansText(sc));
    }); });
  }
  function TF(q, mode, items) {
    return mcTF(q + (mode === "옳은" ? " 옳은 것은?" : " 옳지 않은 것은?"), mode, items.filter(function (x) { return x.ok; }), items.filter(function (x) { return !x.ok; }), "");
  }
  function mode() { return pick(["옳은", "옳지 않은", "옳지 않은"]); }

  /* ---------- 삼각비: 시험 전용 ---------- */
  var h2 = FE(rt(2), 2), h3 = FE(rt(3), 2), half = FE(1, 2);
  var r_tf = nm("r_tf", function () { return retry(function () {
    var I = [
      { g: 1, ok: 1, t: "0° ≤ A ≤ 90°일 때, A의 크기가 커지면 sin A의 값도 커진다.", w: "sin A는 0에서 1까지 커져요." },
      { g: 1, ok: 0, t: "0° ≤ A ≤ 90°일 때, A의 크기가 커지면 cos A의 값도 커진다.", w: "cos A는 1에서 0까지 작아져요." },
      { g: 2, ok: 1, t: "sin 30° = cos 60°", w: "sin 30° = cos 60° = " + half + "이에요." },
      { g: 2, ok: 0, t: "sin 30° = cos 30°", w: "sin 30° = " + half + ", cos 30° = " + h3 + "로 달라요." },
      { g: 3, ok: 1, t: "tan 45° = 1", w: "tan 45° = 1이에요." },
      { g: 3, ok: 0, t: "sin 45° = 1", w: "sin 45° = " + h2 + "예요. 값이 1인 것은 sin 90°예요." },
      { g: 4, ok: 1, t: "tan 60° = " + rt(3), w: "tan 60° = " + rt(3) + "이에요." },
      { g: 4, ok: 0, t: "tan 30° = " + rt(3), w: "tan 30° = " + FE(rt(3), 3) + "이고, " + rt(3) + "은 tan 60°예요." },
      { g: 5, ok: 1, t: "cos 0° = sin 90°", w: "cos 0° = sin 90° = 1이에요." },
      { g: 5, ok: 0, t: "sin 0° = cos 0°", w: "sin 0° = 0, cos 0° = 1로 달라요." },
      { g: 6, ok: 1, t: "∠C = 90°인 직각삼각형 ABC에서 sin A = cos B이다.", w: "sin A와 cos B는 모두 " + FE("BC", "AB") + "예요." },
      { g: 6, ok: 0, t: "∠C = 90°인 직각삼각형 ABC에서 항상 sin A = sin B이다.", w: "sin A = " + FE("BC", "AB") + ", sin B = " + FE("AC", "AB") + "라서 BC = AC일 때만 같아요." },
      { g: 7, ok: 1, t: "0° < A < 90°일 때, sin A < tan A이다.", w: "tan A = " + FE("sin A", "cos A") + "이고 0 < cos A < 1이라서 tan A가 더 커요." },
      { g: 7, ok: 0, t: "0° < A < 90°일 때, tan A의 값은 항상 1보다 작다.", w: "tan 60° = " + rt(3) + "처럼 1보다 큰 값도 있어요." },
      { g: 8, ok: 1, t: "45° < A < 90°일 때, cos A < sin A이다.", w: "45°에서 두 값이 같고, 그보다 크면 sin A가 더 커요." },
      { g: 8, ok: 0, t: "0° < A < 45°일 때, cos A < sin A이다.", w: "45°보다 작으면 cos A가 sin A보다 커요(예: cos 30° > sin 30°)." }
    ];
    return TF("다음 중 삼각비에 대한 설명으로", mode(), I);
  }); });

  /* ---------- 원의 성질: 시험 전용 ---------- */
  var c_tf = nm("c_tf", function () { return retry(function () {
    var I = [
      { g: 1, ok: 1, t: "원의 중심에서 현에 내린 수선은 그 현을 이등분한다.", w: "원의 중심에서 현에 내린 수선은 현을 수직이등분해요." },
      { g: 1, ok: 0, t: "한 원에서 길이가 같은 두 현은 원의 중심으로부터의 거리가 다를 수 있다.", w: "길이가 같은 두 현은 원의 중심으로부터 같은 거리에 있어요." },
      { g: 2, ok: 1, t: "원 밖의 한 점에서 그 원에 그은 두 접선의 길이는 같다.", w: "두 접선의 길이는 같아요." },
      { g: 2, ok: 0, t: "원의 접선은 그 접점을 지나는 반지름과 평행하다.", w: "원의 접선은 접점을 지나는 반지름과 수직이에요." },
      { g: 3, ok: 1, t: "한 호에 대한 원주각의 크기는 그 호에 대한 중심각의 크기의 " + half + "이다.", w: "(원주각) = " + half + " × (중심각)이에요." },
      { g: 3, ok: 0, t: "한 호에 대한 원주각의 크기는 그 호에 대한 중심각의 크기의 2배이다.", w: "2배인 것은 중심각이에요. (원주각) = " + half + " × (중심각)" },
      { g: 4, ok: 1, t: "반원에 대한 원주각의 크기는 90°이다.", w: "지름에 대한 원주각은 90°예요." },
      { g: 4, ok: 0, t: "한 호에 대한 원주각의 크기는 원주각의 꼭짓점의 위치에 따라 달라진다.", w: "한 호에 대한 원주각의 크기는 모두 같아요." },
      { g: 5, ok: 1, t: "원에 내접하는 사각형에서 한 쌍의 대각의 크기의 합은 180°이다.", w: "대각의 크기의 합은 180°예요." },
      { g: 5, ok: 0, t: "원에 내접하는 사각형에서 이웃한 두 내각의 크기의 합은 항상 180°이다.", w: "합이 180°인 것은 마주 보는 두 각(대각)이에요." },
      { g: 6, ok: 1, t: "원에 내접하는 사각형에서 한 외각의 크기는 그 내대각의 크기와 같다.", w: "한 외각의 크기는 그 내대각의 크기와 같아요." },
      { g: 6, ok: 0, t: "모든 평행사변형은 원에 내접한다.", w: "대각의 크기의 합이 180°여야 하므로, 평행사변형 중에서는 직사각형만 원에 내접해요." },
      { g: 7, ok: 1, t: "한 원에서 길이가 같은 호에 대한 원주각의 크기는 같다.", w: "길이가 같은 호에 대한 원주각의 크기는 같아요." },
      { g: 7, ok: 0, t: "한 원에서 호의 길이는 그 호에 대한 현의 길이에 정비례한다.", w: "호의 길이는 원주각(중심각)의 크기에 정비례해요. 현의 길이에는 정비례하지 않아요." },
      { g: 8, ok: 1, t: "원의 접선과 그 접점을 지나는 현이 이루는 각의 크기는 그 각의 내부에 있는 호에 대한 원주각의 크기와 같다.", w: "접선과 현이 이루는 각의 성질이에요." },
      { g: 8, ok: 0, t: "원의 접선과 그 접점을 지나는 현이 이루는 각의 크기는 그 각의 내부에 있는 호에 대한 중심각의 크기와 같다.", w: "중심각이 아니라 원주각의 크기와 같아요." },
      { g: 9, ok: 1, t: "원에 외접하는 사각형에서 두 쌍의 대변의 길이의 합은 서로 같다.", w: "AB + CD = AD + BC예요." },
      { g: 9, ok: 0, t: "원에 외접하는 사각형에서 두 쌍의 대각의 크기의 합은 항상 서로 같다.", w: "대각의 크기의 합이 180°인 것은 원에 내접하는 사각형이에요." }
    ];
    return TF("다음 중 원의 성질에 대한 설명으로", mode(), I);
  }); });

  var trig = { id: "trig", name: "삼각비",
    mc: [[MC("r_def"), 1], [MC("r_one"), 1], [MC("r_sp"), 1], [MC("r_spx"), 1], [r_tf, 1],
      [MC("r_area"), 2], [MC("r_one1"), 2], [MC("r_sp1"), 2], [MC("r_spang"), 2], [MC("r_table"), 2], [MC("r_unit"), 2], [MC("r_height"), 2], [MC("r_line"), 2], [MC("r_spx1"), 2],
      [MC("r_two"), 3], [MC("r_side"), 3], [MC("r_sim"), 3], [MC("r_area1"), 3], [MC("r_sp2"), 3]],
    sr: [[SR("r_def1"), 2], [SR("r_one1"), 2], [SR("r_spx1"), 2], [SR("r_two"), 3], [SR("r_side"), 3], [SR("r_sim"), 3], [SR("r_area1"), 3]] };
  var circ = { id: "circ", name: "원의 성질",
    mc: [[MC("c_chord"), 1], [MC("c_eq"), 1], [MC("c_tan"), 1], [MC("c_insc"), 1], [MC("c_quad"), 1], [MC("c_tc"), 1], [c_tf, 1],
      [MC("c_chord1"), 2], [MC("c_eq1"), 2], [MC("c_tan1"), 2], [MC("c_inc"), 2], [MC("c_insc1"), 2], [MC("c_arc"), 2], [MC("c_quad1"), 2],
      [MC("c_tc1"), 3], [MC("c_inc1"), 3], [MC("c_arc1"), 3], [MC("c_mix"), 3]],
    sr: [[SR("c_chord1"), 2], [SR("c_eq1"), 2], [SR("c_arc"), 2], [SR("c_quad1"), 2], [SR("c_inc1"), 3], [SR("c_tan1"), 3], [SR("c_tc1"), 3], [SR("c_mix"), 3]] };
  return { trig: trig, circ: circ };
};
