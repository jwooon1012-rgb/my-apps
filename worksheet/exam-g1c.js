/* 중1 모의고사 도형 단원: 기본 도형, 작도와 합동, 평면도형의 성질, 입체도형의 성질
   문제 장면은 geo-g1.js(문제지와 같은 틀)에서 가져오고, 여기서는 객관식·서술형 모양으로 바꿔요.
   시험에만 나오는 옳은 것·옳지 않은 것 고르기 유형도 여기 있어요.
   객관식은 [만드는 함수, 난이도(1 쉬움 · 2 보통 · 3 어려움)], 서술형도 같은 모양이에요. */
window.makeG1c = function (K, G1) {
  "use strict";
  var ri = K.ri, pick = K.pick, retry = K.retry, shuffle = K.shuffle, jo = G1.jo;
  var mcNum = K.mcNum, mcStr = K.mcStr, mcList = K.mcList, mcTF = K.mcTF, sr = K.sr, OK = K.OK;
  var S = G1.S, show = G1.show, piS = G1.piS, figBox = G1.figBox, gon = G1.gon;

  // 검산기가 함수 이름으로 유형을 찾으므로 이름을 붙여요
  function nm(name, fn) { Object.defineProperty(fn, "name", { value: name }); return fn; }
  function stem(sc) { return sc.pre + sc.what + jo(sc.what, "은") + "?" + (sc.fig ? figBox(sc.fig) : ""); }
  function srStem(sc) { return sc.pre + sc.what + jo(sc.what, "을") + " 구하는 과정을 쓰고 답을 구하세요." + (sc.fig ? figBox(sc.fig) : ""); }
  function ansText(sc) { return sc.str ? sc.ansS : sc.x ? "x = " + show(sc) : show(sc); }
  // 각도는 5° 간격, 나머지는 1 간격으로 가까운 값을 오답 후보로 더해요
  function nearOf(sc) {
    return function (A) {
      var v = A[0] / A[1], st = A[1] === 1 && v % 5 === 0 && v >= 20 ? 5 : 1, out = [];
      for (var k = 1; k <= 4; k++) { out.push([A[0] - k * st * A[1], A[1]]); out.push([A[0] + k * st * A[1], A[1]]); }
      return out;
    };
  }
  function okOf(sc) {
    var deg = sc.u === "°", A = Array.isArray(sc.ans) ? sc.ans : [sc.ans, 1], whole = A[1] === 1 && A[0] === Math.round(A[0]);
    // 정답이 자연수면 보기도 자연수로 (분수 보기는 정답이 분수일 때만)
    var big = whole && A[0] >= 8; // 정답과 너무 동떨어진 보기(5배 넘게 차이)는 빼요
    return function (v) { if (v[0] <= 0) return false; if (whole && v[1] !== 1) return false; if (deg && v[0] / v[1] >= 360) return false; if (big && (v[0] > A[0] * 5 || v[0] * 5 < A[0])) return false; return true; };
  }
  function toMC(sc) {
    if (sc.str) return sc.wrongS ? mcStr(stem(sc), sc.ansS, sc.wrongS, sc.s) : null;
    return mcNum(stem(sc), sc.ans, sc.errs, sc.s, { u: sc.u || "", fmt: sc.pi ? function (v) { return piS(v); } : undefined, ok: okOf(sc), near: nearOf(sc) });
  }
  function MC(key) { return nm(key, function () { return retry(function () { return toMC(S[key]()); }); }); }
  function SR(key) {
    return nm("sr_" + key, function () { return retry(function () {
      var sc = S[key](); if (!sc.steps || sc.str) return null;
      var n = sc.steps.length, w = n === 2 ? 3 : n === 3 ? 2 : 2;
      return sr(srStem(sc), sc.steps.map(function (st) { return [st[0], st[1], w]; }), ansText(sc));
    }); });
  }
  function TF(q, mode, items, s0) {
    return mcTF(q + (mode === "옳은" ? " 옳은 것은?" : " 옳지 않은 것은?"), mode, items.filter(function (x) { return x.ok; }), items.filter(function (x) { return !x.ok; }), s0 || "");
  }
  function mode() { return pick(["옳은", "옳지 않은", "옳지 않은"]); }

  /* ---------- 기본 도형: 시험 전용 ---------- */
  var b_tf = nm("b_tf", function () { return retry(function () {
    var I = [
      { g: 1, ok: 1, t: "한 점을 지나는 직선은 무수히 많다.", w: "한 점을 지나는 직선은 무수히 많아요." },
      { g: 2, ok: 1, t: "서로 다른 두 점을 지나는 직선은 오직 하나뿐이다.", w: "두 점을 지나는 직선은 하나로 정해져요." },
      { g: 3, ok: 0, t: "반직선 AB와 반직선 BA는 같다.", w: "반직선은 시작점과 방향이 모두 같아야 같은 반직선이에요. 반직선 AB와 반직선 BA는 달라요." },
      { g: 3, ok: 1, t: "선분 AB와 선분 BA는 같다.", w: "선분 AB와 선분 BA는 같은 선분이에요." },
      { g: 4, ok: 1, t: "두 점 A, B 사이의 거리는 선분 AB의 길이이다.", w: "두 점 사이의 거리는 두 점을 잇는 선분의 길이예요." },
      { g: 5, ok: 0, t: "선과 선이 만나서 생기는 것은 교선이다.", w: "선과 선이 만나면 교점이 생겨요." },
      { g: 5, ok: 0, t: "면과 면이 만나서 생기는 것은 교점이다.", w: "면과 면이 만나면 교선이 생겨요." },
      { g: 6, ok: 0, t: "평각의 크기는 90°이다.", w: "평각의 크기는 180°예요." },
      { g: 6, ok: 1, t: "평각의 크기는 180°이다.", w: "평각의 크기는 180°예요." },
      { g: 7, ok: 1, t: "맞꼭지각의 크기는 서로 같다.", w: "맞꼭지각의 크기는 항상 같아요." },
      { g: 8, ok: 0, t: "공간에서 만나지 않는 두 직선은 항상 평행하다.", w: "공간에서 만나지 않는 두 직선은 평행하거나 꼬인 위치에 있어요." },
      { g: 9, ok: 0, t: "꼬인 위치에 있는 두 직선은 한 평면 위에 있다.", w: "꼬인 위치에 있는 두 직선은 한 평면 위에 있지 않아요." },
      { g: 10, ok: 0, t: "공간에서 한 직선에 수직인 서로 다른 두 직선은 항상 평행하다.", w: "공간에서는 한 직선에 수직인 두 직선이 만나거나 꼬인 위치에 있을 수도 있어요." },
      { g: 11, ok: 1, t: "공간에서 한 평면에 수직인 서로 다른 두 직선은 평행하다.", w: "한 평면에 수직인 두 직선은 평행해요." },
      { g: 12, ok: 1, t: "한 평면 위의 서로 다른 두 직선이 만나지 않으면 평행하다.", w: "한 평면 위에서 만나지 않는 두 직선은 평행해요." },
      { g: 13, ok: 0, t: "둔각은 크기가 90°보다 큰 각이다.", w: "둔각은 크기가 90°보다 크고 180°보다 작은 각이에요." },
      { g: 13, ok: 1, t: "예각은 크기가 0°보다 크고 90°보다 작은 각이다.", w: "예각의 뜻이에요." }
    ];
    var m = mode();
    return TF("다음 중", m, I);
  }); });
  // 각기둥·각뿔의 교점과 교선
  var b_meet = nm("b_meet", function () { return retry(function () {
    var n = ri(3, 8), kind = pick(["기둥", "뿔", "뿔대"]), nameS = G1.solidName(kind, n);
    var V = kind === "뿔" ? n + 1 : 2 * n, E = kind === "뿔" ? 2 * n : 3 * n, ask = pick(["a + b", "b − a"]);
    var ans = ask === "a + b" ? V + E : E - V;
    var errs = ask === "a + b" ? [V + (kind === "뿔" ? n + 1 : n + 2), 2 * V, n + E, V + E - 1] : [V - (kind === "뿔" ? n + 1 : n + 2), E - n, V, Math.abs(E - V - 1)];
    var q = nameS + "에서 교점의 개수를 a, 교선의 개수를 b라 할 때, " + ask + "의 값은?";
    return mcNum(q, ans, errs, "교점은 꼭짓점, 교선은 모서리예요. " + nameS + "의 꼭짓점은 " + V + "개, 모서리는 " + E + "개이므로 " + ask + " = " + ans, { ok: OK.pos });
  }); });

  /* ---------- 작도와 합동: 시험 전용 ---------- */
  var c_tool = nm("c_tool", function () { return retry(function () {
    var I = [
      { g: 1, ok: 1, t: "작도할 때는 눈금 없는 자와 컴퍼스만 사용한다.", w: "작도는 눈금 없는 자와 컴퍼스만 써요." },
      { g: 2, ok: 1, t: "선분의 길이를 다른 직선 위로 옮길 때는 컴퍼스를 사용한다.", w: "길이를 옮길 때는 컴퍼스를 써요." },
      { g: 2, ok: 0, t: "선분의 길이를 옮길 때는 자의 눈금을 사용한다.", w: "작도에서는 눈금을 쓰지 않아요. 컴퍼스로 길이를 옮겨요." },
      { g: 3, ok: 1, t: "두 점을 연결하는 선분을 그릴 때는 눈금 없는 자를 사용한다.", w: "선을 그을 때는 눈금 없는 자를 써요." },
      { g: 4, ok: 0, t: "크기가 같은 각을 작도할 때는 각도기를 사용한다.", w: "작도에서는 각도기를 쓰지 않아요." },
      { g: 5, ok: 1, t: "크기가 같은 각의 작도를 이용하면 평행선을 작도할 수 있다.", w: "동위각(또는 엇각)의 크기가 같도록 작도하면 평행선이 돼요." },
      { g: 6, ok: 1, t: "두 변의 길이와 그 끼인각의 크기가 주어지면 삼각형을 하나로 작도할 수 있다.", w: "두 변과 끼인각이 주어지면 삼각형이 하나로 정해져요." },
      { g: 6, ok: 0, t: "세 각의 크기가 주어지면 삼각형을 하나로 작도할 수 있다.", w: "세 각의 크기만으로는 모양만 정해지고 크기가 정해지지 않아요." },
      { g: 7, ok: 1, t: "한 변의 길이와 그 양 끝 각의 크기가 주어지면 삼각형을 하나로 작도할 수 있다.", w: "한 변과 양 끝 각이 주어지면 삼각형이 하나로 정해져요(두 각의 합이 180°보다 작을 때)." }
    ];
    return TF("다음 중 작도에 대한 설명으로", mode(), I);
  }); });
  // 삼각형이 하나로 정해지는지
  function triOk(a, b, c) { var m = Math.max(a, b, c); return m < a + b + c - m; }
  var c_det = nm("c_det", function () { return retry(function () {
    var a = ri(3, 9), b = ri(3, 9), c, A1 = ri(3, 10) * 10, A2 = ri(3, 10) * 10, items = [];
    // 세 변
    c = ri(2, 15); items.push({ ok: triOk(a, b, c), t: "AB = " + a + " cm, BC = " + b + " cm, CA = " + c + " cm", w: triOk(a, b, c) ? "세 변의 길이가 주어지고 가장 긴 변이 나머지 두 변의 합보다 짧아요. → 하나로 정해져요." : "가장 긴 변의 길이가 나머지 두 변의 길이의 합보다 짧지 않아서 삼각형이 만들어지지 않아요." });
    // 두 변과 끼인각
    items.push({ ok: 1, t: "AB = " + a + " cm, BC = " + b + " cm, ∠B = " + A1 + "°", w: "두 변과 그 끼인각이 주어졌어요. → 하나로 정해져요." });
    // 두 변과 끼인각이 아닌 각
    // 끼인각이 아닌 각: 실제로 삼각형이 두 개 생기는 값만 써요 (BC < AB, ∠A는 예각, AB × sin A < BC)
    var p2 = ri(6, 12), q2 = ri(3, p2 - 1), A3 = ri(2, 8) * 10;
    if (p2 * Math.sin(A3 * Math.PI / 180) >= q2 - 0.3) return null;
    items.push({ ok: 0, t: "AB = " + p2 + " cm, BC = " + q2 + " cm, ∠A = " + A3 + "°", w: "∠A는 두 변 AB, BC의 끼인각이 아니에요. 이 조건을 만족하는 삼각형이 두 개 생겨요. → 하나로 정해지지 않아요." });
    // 한 변과 양 끝 각
    var sOK = A1 + A2 < 180;
    items.push({ ok: sOK, t: "BC = " + b + " cm, ∠B = " + A1 + "°, ∠C = " + A2 + "°", w: sOK ? "한 변과 양 끝 각이 주어졌어요. → 하나로 정해져요." : "∠B + ∠C = " + (A1 + A2) + "°로 180° 이상이어서 삼각형이 만들어지지 않아요." });
    // 한 변과 두 각(끼인각이 아닌 것 포함): 나머지 한 각을 구할 수 있어요
    var B2 = ri(3, 8) * 10, C2 = ri(3, 8) * 10;
    if (B2 + C2 < 180) items.push({ ok: 1, t: "AB = " + a + " cm, ∠B = " + B2 + "°, ∠C = " + C2 + "°", w: "∠A = " + (180 - B2 - C2) + "°를 구할 수 있으므로 한 변과 양 끝 각이 주어진 것과 같아요. → 하나로 정해져요." });
    // 세 각
    var X1 = ri(4, 8) * 10, X2 = ri(3, 7) * 10; if (X1 + X2 < 170) items.push({ ok: 0, t: "∠A = " + X1 + "°, ∠B = " + X2 + "°, ∠C = " + (180 - X1 - X2) + "°", w: "세 각의 크기만으로는 크기가 정해지지 않아 삼각형이 무수히 많아요." });
    var m = pick(["하나로 정해지는", "하나로 정해지지 않는"]), T = items.filter(function (x) { return x.ok; }), Fs = items.filter(function (x) { return !x.ok; });
    var right, others;
    if (m === "하나로 정해지는") { if (!T.length || Fs.length < 4) return null; } else { if (!Fs.length || T.length < 4) return null; }
    return mcTF("다음 중 △ABC가 " + m + " 것은?", "옳은", m === "하나로 정해지는" ? T : Fs, m === "하나로 정해지는" ? Fs : T, "");
  }); });
  // 합동이 되기 위해 더 필요한 조건
  var SIDES = ["AB", "BC", "CA"], CS = { AB: "DE", BC: "EF", CA: "FD" }, ANG = ["A", "B", "C"], CA_ = { A: "D", B: "E", C: "F" };
  var INC = { "AB,BC": "B", "AB,CA": "A", "BC,CA": "C" };
  function congBy(conds) { // conds: ["s:AB", "a:B", ...] → 합동 조건 이름 또는 ""
    var s = conds.filter(function (c) { return c[0] === "s"; }).map(function (c) { return c.slice(2); }).sort(function (x, y) { return SIDES.indexOf(x) - SIDES.indexOf(y); });
    var a = conds.filter(function (c) { return c[0] === "a"; }).map(function (c) { return c.slice(2); });
    if (s.length === 3) return "SSS 합동";
    if (s.length === 2 && a.indexOf(INC[s.join(",")]) >= 0) return "SAS 합동";
    if (s.length >= 1 && a.length >= 2) return "ASA 합동";
    return "";
  }
  function condT(c) { var k = c.slice(2); return c[0] === "s" ? k + " = " + CS[k] : "∠" + k + " = ∠" + CA_[k]; }
  var c_add = nm("c_add", function () { return retry(function () {
    var all = SIDES.map(function (x) { return "s:" + x; }).concat(ANG.map(function (x) { return "a:" + x; }));
    var given = shuffle(all).slice(0, 2); if (congBy(given)) return null;
    var cand = all.filter(function (c) { return given.indexOf(c) < 0; });
    var items = cand.map(function (c) { var r = congBy(given.concat([c])); return { ok: !!r, t: condT(c), w: condT(c) + (r ? " → " + r : " → 합동이라고 할 수 없어요") }; });
    // 대응이 어긋난 조건(꼭짓점 순서가 다름)도 오답으로 써요
    [["AB = EF", "AB의 대응변은 DE예요."], ["BC = DF", "BC의 대응변은 EF예요."], ["CA = DE", "CA의 대응변은 FD예요."], ["∠A = ∠E", "∠A의 대응각은 ∠D예요."], ["∠C = ∠E", "∠C의 대응각은 ∠F예요."], ["∠B = ∠F", "∠B의 대응각은 ∠E예요."]]
      .forEach(function (bd) { items.push({ ok: 0, t: bd[0], w: bd[0] + ": " + bd[1] + " → 대응이 맞지 않아요" }); });
    var T = items.filter(function (x) { return x.ok; }), Fs = items.filter(function (x) { return !x.ok; });
    var q = "△ABC와 △DEF에서 " + given.map(condT).join(", ") + "일 때, △ABC ≡ △DEF가 되기 위해 더 필요한 나머지 한 조건은?";
    return mcTF(q, "옳은", T, Fs, "", { all: true });
  }); });
  // 합동 조건 고르기 (순서가 정해진 보기)
  var c_which = nm("c_which", function () { return retry(function () {
    var sc = S.c_which(), L = ["SSS 합동", "SAS 합동", "ASA 합동", "AAA 합동", "합동이라고 할 수 없다"];
    var q = "△ABC와 △DEF에서 " + sc.cond + "일 때, 두 삼각형의 관계로 알맞은 것은?";
    var ai = L.indexOf(sc.ansS); if (ai < 0) return null;
    return mcList(q, L, ai, sc.s + (ai === 4 ? " (세 각의 크기가 같은 'AAA 합동'이라는 조건은 없어요.)" : ""));
  }); });
  // 삼각형의 세 변이 될 수 있는 것
  var c_side = nm("c_side", function () { return retry(function () {
    var items = [];
    for (var i = 0; i < 12; i++) { var a = ri(2, 12), b = ri(2, 12), c = ri(2, 14); if (a > b || b > c) continue; var ok = c < a + b;
      items.push({ ok: ok, t: a + " cm, " + b + " cm, " + c + " cm", w: c + (ok ? " < " : c === a + b ? " = " : " > ") + a + " + " + b + (ok ? " → 만들 수 있어요" : " → 만들 수 없어요") }); }
    var m = pick(["있는", "없는"]), T = items.filter(function (x) { return x.ok; }), Fs = items.filter(function (x) { return !x.ok; });
    var q = "다음 중 삼각형의 세 변의 길이가 될 수 " + m + " 것은?";
    return m === "있는" ? mcTF(q, "옳은", T, Fs, "가장 긴 변의 길이가 나머지 두 변의 길이의 합보다 작아야 해요.", { all: true }) : mcTF(q, "옳은", Fs, T, "가장 긴 변의 길이가 나머지 두 변의 길이의 합보다 작아야 해요.", { all: true });
  }); });

  /* ---------- 평면도형: 시험 전용 ---------- */
  var p_tf = nm("p_tf", function () { return retry(function () {
    var n = ri(5, 12), d = n * (n - 3) / 2, wd = d + pick([-n, n, -3, 3]);
    var reg = pick([5, 6, 8, 9, 10, 12]), inA = 180 * (reg - 2) / reg, exA = 360 / reg;
    var I = [
      { g: 1, ok: 1, t: gon(n) + "의 대각선의 개수는 " + d + "개이다.", w: n + " × " + (n - 3) + " ÷ 2 = " + d + "(개)" },
      { g: 1, ok: 0, t: gon(n) + "의 대각선의 개수는 " + wd + "개이다.", w: gon(n) + "의 대각선의 개수는 " + n + " × " + (n - 3) + " ÷ 2 = " + d + "(개)예요." },
      { g: 2, ok: 1, t: "정" + gon(reg) + "의 한 내각의 크기는 " + inA + "°이다.", w: "180° × " + (reg - 2) + " ÷ " + reg + " = " + inA + "°" },
      { g: 2, ok: 0, t: "정" + gon(reg) + "의 한 외각의 크기는 " + inA + "°이다.", w: "정" + gon(reg) + "의 한 외각의 크기는 360° ÷ " + reg + " = " + exA + "°예요." },
      { g: 3, ok: 1, t: "다각형의 외각의 크기의 합은 항상 360°이다.", w: "외각의 크기의 합은 항상 360°예요." },
      { g: 4, ok: 0, t: "모든 변의 길이가 같은 다각형은 정다각형이다.", w: "변의 길이뿐 아니라 내각의 크기도 모두 같아야 정다각형이에요(예: 마름모)." },
      { g: 5, ok: 0, t: "한 원에서 현의 길이는 중심각의 크기에 정비례한다.", w: "현의 길이는 중심각의 크기에 정비례하지 않아요." },
      { g: 5, ok: 1, t: "한 원에서 호의 길이는 중심각의 크기에 정비례한다.", w: "호의 길이와 부채꼴의 넓이는 중심각의 크기에 정비례해요." },
      { g: 6, ok: 1, t: "한 원에서 가장 긴 현은 지름이다.", w: "지름이 가장 긴 현이에요." },
      { g: 7, ok: 1, t: "반원은 활꼴이면서 부채꼴이다.", w: "반원은 중심각이 180°인 부채꼴이고, 지름인 현과 호로 이루어진 활꼴이에요." },
      { g: 8, ok: 0, t: "삼각형의 한 외각의 크기는 그와 이웃한 내각의 크기와 같다.", w: "한 외각의 크기는 이웃하지 않는 두 내각의 크기의 합과 같아요." }
    ];
    return TF("다음 중", mode(), I);
  }); });

  /* ---------- 입체도형: 시험 전용 ---------- */
  var s_tf = nm("s_tf", function () { return retry(function () {
    var n = ri(3, 9), kd = pick(["기둥", "뿔", "뿔대"]), fv = G1.fev(kd, n), wrongF = fv[0] + pick([-1, 1, 2]);
    var I = [
      { g: 1, ok: 1, t: G1.solidName(kd, n) + "의 면의 개수는 " + fv[0] + "개이다.", w: G1.solidName(kd, n) + "의 면은 " + fv[0] + "개예요." },
      { g: 1, ok: 0, t: G1.solidName(kd, n) + "의 면의 개수는 " + wrongF + "개이다.", w: G1.solidName(kd, n) + "의 면은 " + fv[0] + "개예요." },
      { g: 2, ok: 0, t: "각뿔대의 옆면의 모양은 직사각형이다.", w: "각뿔대의 옆면은 사다리꼴이에요." },
      { g: 2, ok: 1, t: "각뿔대의 두 밑면은 서로 평행하다.", w: "각뿔대의 두 밑면은 평행해요." },
      { g: 3, ok: 1, t: "정다면체는 모두 다섯 가지뿐이다.", w: "정사면체, 정육면체, 정팔면체, 정십이면체, 정이십면체 다섯 가지예요." },
      { g: 4, ok: 0, t: "면의 모양이 정육각형인 정다면체가 있다.", w: "정다면체의 면의 모양은 정삼각형, 정사각형, 정오각형뿐이에요." },
      { g: 5, ok: 1, t: "구는 어느 방향의 평면으로 잘라도 단면이 원이다.", w: "구의 단면은 항상 원이에요." },
      { g: 6, ok: 0, t: "원기둥을 회전축을 포함하는 평면으로 자른 단면은 원이다.", w: "회전축을 포함하는 평면으로 자르면 직사각형이 생겨요." },
      { g: 6, ok: 1, t: "원뿔을 회전축에 수직인 평면으로 자른 단면은 원이다.", w: "회전축에 수직인 평면으로 자르면 단면은 항상 원이에요." },
      { g: 7, ok: 1, t: "회전체를 회전축을 포함하는 평면으로 자른 단면은 선대칭도형이다.", w: "회전축이 대칭축이 돼요." },
      { g: 8, ok: 0, t: "정팔면체의 한 꼭짓점에 모인 면의 개수는 3개이다.", w: "정팔면체는 한 꼭짓점에 4개의 면이 모여요." }
    ];
    return TF("다음 중", mode(), I);
  }); });

  var basic = { id: "basic", name: "기본 도형",
    mc: [[MC("b_three"), 1], [MC("b_vert"), 1], [MC("b_line"), 1], [MC("b_par"), 1], [MC("b_mid"), 1], [b_tf, 1], [b_meet, 1],
      [MC("b_count"), 2], [MC("b_ratio"), 2], [MC("b_parx"), 2], [MC("b_zig"), 2], [MC("b_partri"), 2], [MC("b_bisect"), 2], [MC("b_space"), 2], [MC("b_corr"), 2],
      [MC("b_clock"), 3], [MC("b_zig2"), 3]],
    sr: [[SR("b_vert"), 2], [SR("b_line"), 2], [SR("b_zig"), 2], [SR("b_zig2"), 3]] };
  var cong = { id: "cong", name: "작도와 합동",
    mc: [[c_tool, 1], [c_which, 1], [c_side, 1], [c_det, 2], [c_add, 2], [MC("c_range"), 2], [MC("c_sticks"), 2], [MC("c_corr"), 2], [MC("c_sq"), 3], [MC("c_eqtri"), 3]],
    sr: [[SR("c_range"), 2], [SR("c_sq"), 3], [SR("c_eqtri"), 3]] };
  var plane = { id: "plane", name: "평면도형의 성질",
    mc: [[MC("p_diag"), 1], [MC("p_sum"), 1], [MC("p_tri"), 1], [MC("p_ext"), 1], [MC("p_sector"), 1], [p_tf, 1],
      [MC("p_poly"), 2], [MC("p_extpoly"), 2], [MC("p_dart"), 2], [MC("p_arc"), 2], [MC("p_shade"), 3], [MC("p_star"), 3], [MC("p_bis"), 3]],
    sr: [[SR("p_dart"), 2], [SR("p_star"), 3], [SR("p_bis"), 3]] };
  var solid = { id: "solid", name: "입체도형의 성질",
    mc: [[MC("s_count"), 1], [MC("s_reg"), 1], [s_tf, 1], [MC("s_vol"), 2], [MC("s_rotsec"), 2], [MC("s_net"), 2], [MC("s_ratio"), 2],
      [MC("s_cut"), 3], [MC("s_hole"), 3], [MC("s_rotvol"), 3]],
    sr: [[SR("s_net"), 2], [SR("s_cut"), 3], [SR("s_hole"), 3], [SR("s_rotvol"), 3]] };
  return { basic: basic, cong: cong, plane: plane, solid: solid };
};
