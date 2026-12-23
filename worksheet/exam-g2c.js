/* 중2 모의고사 도형 단원: 삼각형의 성질, 사각형의 성질, 도형의 닮음, 피타고라스 정리
   문제 장면은 geo-g2.js(문제지와 같은 틀)에서 가져오고, 여기서는 객관식·서술형 모양으로 바꿔요.
   시험에만 나오는 옳은 것·옳지 않은 것 고르기, 삼각형의 종류 고르기 유형도 여기 있어요.
   객관식은 [만드는 함수, 난이도(1 쉬움 · 2 보통 · 3 어려움)], 서술형도 같은 모양이에요. */
window.makeG2c = function (K, G2) {
  "use strict";
  var ri = K.ri, pick = K.pick, retry = K.retry, shuffle = K.shuffle, jo = G2.jo;
  var mcNum = K.mcNum, mcStr = K.mcStr, mcTF = K.mcTF, sr = K.sr;
  var S = G2.S, show = G2.show, figBox = G2.figBox, piS = G2.piS;

  // 검산기가 함수 이름으로 유형을 찾으므로 이름을 붙여요
  function nm(name, fn) { Object.defineProperty(fn, "name", { value: name }); return fn; }
  function stem(sc) { return sc.pre + sc.what + jo(sc.what, "은") + "?" + (sc.fig ? figBox(sc.fig) : ""); }
  function srStem(sc) { return sc.pre + sc.what + jo(sc.what, "을") + " 구하는 과정을 쓰고 답을 구하세요." + (sc.fig ? figBox(sc.fig) : ""); }
  function ansText(sc) { return sc.str ? sc.ansS : sc.x ? "x = " + show(sc) : show(sc); }
  // 각도는 5° 간격, 나머지는 1 간격으로 가까운 값을 오답 후보로 더해요
  function nearOf() {
    return function (A) {
      var v = A[0] / A[1], st = A[1] === 1 && v % 5 === 0 && v >= 20 ? 5 : 1, out = [];
      for (var k = 1; k <= 4; k++) { out.push([A[0] - k * st * A[1], A[1]]); out.push([A[0] + k * st * A[1], A[1]]); }
      return out;
    };
  }
  function okOf(sc) {
    var deg = sc.u === "°", A = Array.isArray(sc.ans) ? sc.ans : [sc.ans, 1], whole = A[1] === 1 && A[0] === Math.round(A[0]);
    var big = whole && A[0] >= 8; // 정답과 너무 동떨어진 보기(5배 넘게 차이)는 빼요
    return function (v) { if (v[0] <= 0) return false; if (whole && v[1] !== 1) return false; if (deg && v[0] / v[1] >= 180) return false; if (big && (v[0] > A[0] * 5 || v[0] * 5 < A[0])) return false; return true; };
  }
  function toMC(sc) {
    if (sc.str) return sc.wrongS ? mcStr(stem(sc), sc.ansS, sc.wrongS, sc.s) : null;
    return mcNum(stem(sc), sc.ans, sc.errs, sc.s, { u: sc.u || "", fmt: sc.pi ? function (v) { return piS(v); } : undefined, ok: okOf(sc), near: nearOf(sc) });
  }
  function MC(key) { return nm(key, function () { return retry(function () { return toMC(S[key]()); }); }); }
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
  // 해설: 고른 보기마다 왜 옳은지·옳지 않은지 (mcTF는 보기 글 t와 설명 w를 함께 써요)

  /* ---------- 삼각형의 성질: 시험 전용 ---------- */
  var t_tf = nm("t_tf", function () { return retry(function () {
    var I = [
      { g: 1, ok: 1, t: "이등변삼각형의 두 밑각의 크기는 같다.", w: "이등변삼각형의 두 밑각의 크기는 같아요." },
      { g: 1, ok: 0, t: "이등변삼각형의 꼭지각과 밑각의 크기는 항상 같다.", w: "꼭지각과 밑각의 크기는 정삼각형일 때만 같아요." },
      { g: 2, ok: 1, t: "이등변삼각형의 꼭지각의 이등분선은 밑변을 수직이등분한다.", w: "꼭지각의 이등분선은 밑변을 수직이등분해요." },
      { g: 2, ok: 0, t: "이등변삼각형의 밑각의 이등분선은 대변을 수직이등분한다.", w: "밑변을 수직이등분하는 것은 꼭지각의 이등분선이에요." },
      { g: 3, ok: 1, t: "삼각형의 외심은 세 변의 수직이등분선의 교점이다.", w: "외심은 세 변의 수직이등분선의 교점이에요." },
      { g: 3, ok: 0, t: "삼각형의 외심은 세 내각의 이등분선의 교점이다.", w: "세 내각의 이등분선의 교점은 내심이에요." },
      { g: 4, ok: 1, t: "삼각형의 내심에서 세 변에 이르는 거리는 같다.", w: "내심은 내접원의 중심이라 세 변까지의 거리가 같아요." },
      { g: 4, ok: 0, t: "삼각형의 내심에서 세 꼭짓점에 이르는 거리는 같다.", w: "세 꼭짓점까지의 거리가 같은 점은 외심이에요." },
      { g: 5, ok: 1, t: "직각삼각형의 외심은 빗변의 중점이다.", w: "직각삼각형의 외심은 빗변의 중점이에요." },
      { g: 5, ok: 0, t: "둔각삼각형의 외심은 삼각형의 내부에 있다.", w: "둔각삼각형의 외심은 삼각형의 외부에 있어요." },
      { g: 6, ok: 1, t: "정삼각형의 외심과 내심은 일치한다.", w: "정삼각형은 외심과 내심이 같은 점이에요." },
      { g: 6, ok: 0, t: "모든 삼각형의 외심과 내심은 일치한다.", w: "외심과 내심이 일치하는 것은 정삼각형일 때예요." },
      { g: 7, ok: 1, t: "빗변의 길이와 한 예각의 크기가 각각 같은 두 직각삼각형은 합동이다.", w: "RHA 합동이에요." },
      { g: 7, ok: 0, t: "한 예각의 크기가 같은 두 직각삼각형은 항상 합동이다.", w: "각만 같으면 크기가 다를 수 있어요. 빗변의 길이도 같아야 해요(RHA 합동)." },
      { g: 8, ok: 1, t: "두 내각의 크기가 같은 삼각형은 이등변삼각형이다.", w: "두 내각의 크기가 같으면 그 대변의 길이도 같아 이등변삼각형이에요." },
      { g: 8, ok: 0, t: "예각삼각형의 외심은 삼각형의 외부에 있다.", w: "예각삼각형의 외심은 삼각형의 내부에 있어요." }
    ];
    return TF("다음 중 삼각형의 외심, 내심과 이등변삼각형에 대한 설명으로", mode(), I);
  }); });

  /* ---------- 사각형의 성질: 시험 전용 ---------- */
  var q_tf = nm("q_tf", function () { return retry(function () {
    var I = [
      { g: 1, ok: 1, t: "두 쌍의 대변의 길이가 각각 같은 사각형은 평행사변형이다.", w: "평행사변형이 되는 조건이에요." },
      { g: 1, ok: 0, t: "한 쌍의 대변이 평행하고 다른 한 쌍의 대변의 길이가 같은 사각형은 평행사변형이다.", w: "등변사다리꼴처럼 평행사변형이 아닐 수 있어요. 한 쌍의 대변이 평행하고 그 길이가 같아야 해요." },
      { g: 2, ok: 1, t: "두 대각선이 서로 다른 것을 이등분하는 사각형은 평행사변형이다.", w: "평행사변형이 되는 조건이에요." },
      { g: 2, ok: 0, t: "두 대각선의 길이가 같은 사각형은 평행사변형이다.", w: "등변사다리꼴도 두 대각선의 길이가 같아요." },
      { g: 3, ok: 1, t: "직사각형의 두 대각선은 길이가 같고 서로 다른 것을 이등분한다.", w: "직사각형의 대각선의 성질이에요." },
      { g: 3, ok: 0, t: "마름모의 두 대각선의 길이는 항상 같다.", w: "마름모의 두 대각선은 서로 수직이등분하지만 길이가 항상 같지는 않아요." },
      { g: 4, ok: 1, t: "마름모의 두 대각선은 서로 수직이등분한다.", w: "마름모의 대각선의 성질이에요." },
      { g: 4, ok: 0, t: "직사각형의 두 대각선은 항상 서로 수직이다.", w: "직사각형의 두 대각선이 수직이면 정사각형이에요. 항상 수직은 아니에요." },
      { g: 5, ok: 1, t: "한 내각이 직각인 평행사변형은 직사각형이다.", w: "한 내각이 직각이면 네 내각이 모두 직각이 돼요." },
      { g: 5, ok: 0, t: "한 내각이 직각인 평행사변형은 정사각형이다.", w: "한 내각이 직각인 평행사변형은 직사각형이에요. 정사각형이 되려면 이웃하는 두 변의 길이도 같아야 해요." },
      { g: 6, ok: 1, t: "이웃하는 두 변의 길이가 같은 평행사변형은 마름모이다.", w: "이웃하는 두 변이 같으면 네 변이 모두 같아져요." },
      { g: 6, ok: 0, t: "두 대각선이 서로 수직인 평행사변형은 직사각형이다.", w: "두 대각선이 수직인 평행사변형은 마름모예요." },
      { g: 7, ok: 1, t: "등변사다리꼴의 두 대각선의 길이는 같다.", w: "등변사다리꼴의 성질이에요." },
      { g: 7, ok: 0, t: "사다리꼴은 평행사변형이다.", w: "사다리꼴은 한 쌍의 대변만 평행해도 돼요. 평행사변형이 사다리꼴인 거예요." },
      { g: 8, ok: 1, t: "정사각형은 직사각형이면서 마름모이다.", w: "정사각형은 네 각이 직각이고 네 변의 길이가 같아요." },
      { g: 8, ok: 0, t: "마름모는 직사각형이다.", w: "마름모의 네 각은 직각이 아닐 수 있어요." }
    ];
    return TF("다음 중 사각형에 대한 설명으로", mode(), I);
  }); });

  /* ---------- 도형의 닮음: 시험 전용 ---------- */
  var d_tf = nm("d_tf", function () { return retry(function () {
    var I = [
      { g: 1, ok: 1, t: "두 정삼각형은 항상 닮은 도형이다.", w: "정삼각형은 모양이 모두 같아 항상 닮음이에요." },
      { g: 1, ok: 0, t: "두 이등변삼각형은 항상 닮은 도형이다.", w: "꼭지각의 크기가 다르면 닮음이 아니에요." },
      { g: 2, ok: 1, t: "두 원은 항상 닮은 도형이다.", w: "원은 항상 닮음이에요." },
      { g: 2, ok: 0, t: "두 직사각형은 항상 닮은 도형이다.", w: "가로와 세로의 비가 다르면 닮음이 아니에요." },
      { g: 3, ok: 1, t: "두 구는 항상 닮은 도형이다.", w: "구는 항상 닮음이에요." },
      { g: 3, ok: 0, t: "두 원기둥은 항상 닮은 도형이다.", w: "밑면의 반지름과 높이의 비가 다르면 닮음이 아니에요." },
      { g: 4, ok: 1, t: "닮음비가 2 : 3인 두 평면도형의 넓이의 비는 4 : 9이다.", w: "넓이의 비는 닮음비의 제곱이에요." },
      { g: 4, ok: 0, t: "닮음비가 2 : 3인 두 입체도형의 부피의 비는 4 : 9이다.", w: "부피의 비는 닮음비의 세제곱인 8 : 27이에요." },
      { g: 5, ok: 1, t: "두 쌍의 대응각의 크기가 각각 같은 두 삼각형은 닮은 도형이다.", w: "AA 닮음이에요." },
      { g: 5, ok: 0, t: "닮은 두 도형에서 대응변의 길이는 항상 같다.", w: "대응변의 길이의 비가 일정한 것이에요. 길이가 같은 것은 합동일 때예요." },
      { g: 6, ok: 1, t: "두 정사각형은 항상 닮은 도형이다.", w: "정사각형은 항상 닮음이에요." },
      { g: 6, ok: 0, t: "두 마름모는 항상 닮은 도형이다.", w: "내각의 크기가 다르면 닮음이 아니에요." },
      { g: 7, ok: 1, t: "닮은 두 평면도형의 둘레의 길이의 비는 닮음비와 같다.", w: "둘레의 길이의 비는 닮음비와 같아요." },
      { g: 7, ok: 0, t: "닮은 두 평면도형에서 대응각의 크기의 비는 닮음비와 같다.", w: "대응각의 크기는 항상 같아요." },
      { g: 8, ok: 1, t: "삼각형의 무게중심은 세 중선의 교점이다.", w: "무게중심은 세 중선의 교점이에요." },
      { g: 8, ok: 0, t: "삼각형의 무게중심은 중선을 꼭짓점으로부터 1 : 2로 나눈다.", w: "무게중심은 중선을 꼭짓점으로부터 2 : 1로 나눠요." }
    ];
    return TF("다음 중 도형의 닮음에 대한 설명으로", mode(), I);
  }); });

  /* ---------- 피타고라스 정리: 시험 전용 ---------- */
  // 세 변의 길이로 삼각형의 종류(예각·직각·둔각) 고르기
  function kindOf(t) { var d = t[0] * t[0] + t[1] * t[1] - t[2] * t[2]; return d === 0 ? "직각삼각형" : d > 0 ? "예각삼각형" : "둔각삼각형"; }
  var y_kindmc = nm("y_kindmc", function () { return retry(function () {
    var want = pick(["예각삼각형", "둔각삼각형", "직각삼각형"]), seen = {}, right = null, wrong = [];
    for (var i = 0; i < 200 && (!right || wrong.length < 6); i++) {
      var a = ri(2, 12), b = ri(a, 13), c = ri(b, a + b - 1), key = a + "," + b + "," + c; if (seen[key] || c === a) continue; seen[key] = 1;
      var k = kindOf([a, b, c]);
      if (k === want) { if (!right) right = [a, b, c]; } else if (wrong.length < 6 && (k !== "직각삼각형" || pick([0, 1]))) wrong.push([a, b, c]);
    }
    if (!right || wrong.length < 4) return null;
    var lab = function (t) { return t[0] + " cm, " + t[1] + " cm, " + t[2] + " cm"; };
    var why = function (t) { return t[2] + "² = " + t[2] * t[2] + ", " + t[0] + "² + " + t[1] + "² = " + (t[0] * t[0] + t[1] * t[1]) + " → " + kindOf(t); };
    return mcStr("세 변의 길이가 다음과 같은 삼각형 중에서 " + want + jo(want, "은") + "?", lab(right), wrong.map(lab), function (ch) {
      return "가장 긴 변의 길이의 제곱과 나머지 두 변의 길이의 제곱의 합을 비교해요.<br>" + ch.map(function (h) { var t = h.match(/\d+/g).map(Number); return why(t); }).join("<br>");
    });
  }); });

  var tri = { id: "tri", name: "삼각형의 성질",
    mc: [[MC("t_iso"), 1], [MC("t_circ"), 1], [MC("t_inc"), 1], [MC("t_rtmid"), 1], [t_tf, 1],
      [MC("t_isox"), 2], [MC("t_rha"), 2], [MC("t_incR"), 2], [MC("t_tangent"), 2], [MC("t_chain"), 3], [MC("t_incpar"), 3], [MC("t_both"), 3]],
    sr: [[SR("t_isox"), 2], [SR("t_rha"), 2], [SR("t_inc"), 2], [SR("t_chain"), 3], [SR("t_tangent"), 3], [SR("t_incpar"), 3]] };
  var para = { id: "para", name: "사각형의 성질",
    mc: [[MC("q_para"), 1], [MC("q_rect"), 1], [MC("q_rhom2"), 1], [q_tf, 1],
      [MC("q_trap"), 2], [MC("q_parax"), 2], [MC("q_diag"), 2], [MC("q_bis"), 2], [MC("q_bisang"), 2], [MC("q_pararea"), 2], [MC("q_trapar"), 2],
      [MC("q_parl"), 3], [MC("q_bis2"), 3], [MC("q_sqtri"), 3], [MC("q_trap2"), 3]],
    sr: [[SR("q_parax"), 2], [SR("q_bis"), 2], [SR("q_trap"), 2], [SR("q_bis2"), 3], [SR("q_sqtri"), 3], [SR("q_trap2"), 3]] };
  var sim = { id: "sim", name: "도형의 닮음",
    mc: [[MC("d_ratio"), 1], [MC("d_area"), 1], [MC("d_mid"), 1], [MC("d_cent"), 1], [d_tf, 1],
      [MC("d_par"), 2], [MC("d_trapmid"), 2], [MC("d_aa"), 2], [MC("d_right"), 2], [MC("d_bis"), 2], [MC("d_par3"), 2], [MC("d_cent2"), 2], [MC("d_shadow"), 2],
      [MC("d_trapline"), 3]],
    sr: [[SR("d_ratio"), 2], [SR("d_par"), 2], [SR("d_bis"), 2], [SR("d_trapmid"), 2], [SR("d_aa"), 3], [SR("d_right"), 3], [SR("d_trapline"), 3], [SR("d_cent"), 3]] };
  var pyth = { id: "pyth", name: "피타고라스 정리",
    mc: [[MC("y_basic"), 1], [MC("y_sq"), 1], [MC("y_rect"), 1], [MC("y_judge"), 1],
      [y_kindmc, 2], [MC("y_two"), 2], [MC("y_trap"), 2], [MC("y_box"), 2], [MC("y_alt"), 3], [MC("y_fold"), 3], [MC("y_moon"), 3]],
    sr: [[SR("y_rect"), 2], [SR("y_two"), 2], [SR("y_trap"), 2], [SR("y_alt"), 3], [SR("y_fold"), 3]] };
  return { tri: tri, para: para, sim: sim, pyth: pyth };
};
