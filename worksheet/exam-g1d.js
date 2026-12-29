/* 중1 모의고사 통계 단원: 대푯값(rep), 자료의 정리와 해석(freq)
   문제 장면은 stat-g1.js(문제지와 같은 틀)에서 가져오고, 여기서는 객관식·서술형 모양으로 바꿔요.
   시험에만 나오는 옳은 것·옳지 않은 것 고르기, 그래프 해석(보기 ㄱ~ㄷ)도 여기 있어요.
   객관식은 [만드는 함수, 난이도(1 쉬움 · 2 보통 · 3 어려움)], 서술형도 같은 모양이에요. */
window.makeG1d = function (K, ST) {
  "use strict";
  var pick = K.pick, retry = K.retry, X = K.X, Q = ST.Q, jo = ST.jo, D = ST.D, finite = ST.finite;
  var mcNum = K.mcNum, mcStr = K.mcStr, mcTF = K.mcTF, sr = K.sr;
  var S = ST.S, show = ST.show, figBox = ST.figBox;

  // 검산기가 함수 이름으로 유형을 찾으므로 이름을 붙여요
  function nm(name, fn) { Object.defineProperty(fn, "name", { value: name }); return fn; }
  function tail(sc) { return (sc.tbl ? "<br>" + sc.tbl : "") + (sc.fig ? figBox(sc.fig) : ""); }
  // 문제지 글("…몇 %인지 구하세요.")을 시험 글("…몇 %인가?")로 바꿔요
  function stem(sc) {
    if (sc.eq) return sc.eq + tail(sc);
    if (sc.wq && /(인지|하는지) 구하세요\.$/.test(sc.wq)) return sc.wq.replace(/인지 구하세요\.$/, "인가?").replace(/하는지 구하세요\.$/, "하는가?") + tail(sc);
    return sc.pre + sc.what + jo(sc.what, "은") + "?" + tail(sc);
  }
  function srStem(sc) {
    if (sc.wq && /(인지|하는지) 구하세요\.$/.test(sc.wq)) return sc.wq.replace(/ 구하세요\.$/, " 구하는 과정을 쓰고 답을 구하세요.") + tail(sc);
    if (sc.wq) return sc.wq.replace(/구하세요\.$/, "구하는 과정을 쓰고 답을 구하세요.") + tail(sc);
    return sc.pre + sc.what + jo(sc.what, "을") + " 구하는 과정을 쓰고 답을 구하세요." + tail(sc);
  }
  function ansText(sc) { return sc.str ? (sc.ansW || sc.ansS) : sc.x ? "x = " + show(sc) : show(sc); }
  // 가까운 값 오답: 상대도수는 0.02 간격, 0.5 단위 답은 0.5 간격, %는 5의 배수면 5 간격, 그 밖은 1 간격
  function nearOf(sc) {
    return function (A) {
      var v = A[0] / A[1], st, out = [];
      if (sc.st) st = sc.st; else if (sc.dec && v < 1) st = 0.02; else if (A[1] === 2) st = 0.5; else if (sc.u === "%" && v % 5 === 0) st = 5; else st = 1;
      for (var k = 1; k <= 4; k++) { out.push(v - k * st); out.push(v + k * st); }
      return out.map(function (x) { return Math.round(x * 1000) / 1000; });
    };
  }
  function okOf(sc) {
    var A = Array.isArray(sc.ans) ? sc.ans : [sc.ans, 1], av = A[0] / A[1], whole = A[1] === 1, big = av >= 8;
    return function (v) {
      var x = v[0] / v[1]; if (x < 0 || (x === 0 && !sc.x)) return false;
      if (!finite(v)) return false; if (whole && v[1] !== 1 && !sc.dec) return false;
      if (sc.u === "%" && x > 100) return false; if (sc.dec && av < 1 && x >= 1) return false;
      if (big && (x > av * 5 || x * 5 < av)) return false; return true;
    };
  }
  function toMC(sc) {
    if (sc.str) return sc.wrongS && sc.wrongS.length >= 4 ? mcStr(stem(sc), sc.ansS, sc.wrongS, sc.s) : null;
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

  /* ---------- 대푯값: 시험 전용 ---------- */
  var m_tf = nm("m_tf", function () { return retry(function () {
    var I = [
      { g: 1, ok: 1, t: "평균은 변량의 총합을 변량의 개수로 나눈 값이다.", w: "평균의 뜻이에요." },
      { g: 1, ok: 0, t: "평균은 항상 자료에 있는 값 중 하나이다.", w: "1, 2의 평균 1.5처럼 자료에 없는 값일 수 있어요." },
      { g: 2, ok: 1, t: "변량의 개수가 짝수이면 중앙값은 한가운데 있는 두 값의 평균이다.", w: "짝수 개일 때 중앙값을 구하는 방법이에요." },
      { g: 2, ok: 0, t: "중앙값은 자료를 주어진 순서대로 늘어놓았을 때 한가운데 있는 값이다.", w: "작은 값부터 크기순으로 늘어놓았을 때 한가운데 있는 값이에요." },
      { g: 3, ok: 1, t: "최빈값은 자료에 따라 두 개 이상일 수도 있다.", w: "가장 많이 나타나는 값이 여러 개면 모두 최빈값이에요." },
      { g: 3, ok: 0, t: "최빈값은 항상 하나뿐이다.", w: "가장 많이 나타나는 값이 여러 개이면 최빈값도 여러 개예요." },
      { g: 4, ok: 1, t: "자료에 매우 크거나 매우 작은 값이 있으면 평균보다 중앙값이 대푯값으로 더 적절하다.", w: "평균은 극단적인 값의 영향을 크게 받아요." },
      { g: 4, ok: 0, t: "자료에 매우 큰 값이 있어도 평균은 그 값의 영향을 받지 않는다.", w: "평균은 극단적인 값의 영향을 크게 받아요." },
      { g: 5, ok: 1, t: "선호하는 운동 종목처럼 수로 나타낼 수 없는 자료의 대푯값으로는 최빈값이 적절하다.", w: "수가 아닌 자료는 평균·중앙값을 구할 수 없어요." },
      { g: 5, ok: 0, t: "좋아하는 과일처럼 수로 나타낼 수 없는 자료의 대푯값으로는 평균이 적절하다.", w: "수가 아닌 자료는 평균을 구할 수 없어 최빈값이 적절해요." },
      { g: 6, ok: 1, t: "대푯값에는 평균, 중앙값, 최빈값 등이 있다.", w: "대푯값의 종류예요." },
      { g: 6, ok: 0, t: "평균, 중앙값, 최빈값은 항상 서로 같다.", w: "자료에 따라 서로 다를 수 있어요." }
    ];
    return TF("다음 중 대푯값에 대한 설명으로", mode(), I);
  }); });

  /* ---------- 자료의 정리와 해석: 시험 전용 ---------- */
  var f_tf = nm("f_tf", function () { return retry(function () {
    var I = [
      { g: 1, ok: 1, t: "계급의 크기는 변량을 나눈 구간의 너비이다.", w: "계급의 크기의 뜻이에요." },
      { g: 1, ok: 0, t: "계급의 개수가 많을수록 계급의 크기도 항상 크다.", w: "같은 자료에서 계급의 개수가 많으면 계급의 크기는 작아져요." },
      { g: 2, ok: 1, t: "도수는 각 계급에 속하는 변량의 개수이다.", w: "도수의 뜻이에요." },
      { g: 2, ok: 0, t: "도수분포표를 보면 각 변량의 정확한 값을 알 수 있다.", w: "도수분포표로는 각 계급에 몇 개가 있는지만 알 수 있어요." },
      { g: 3, ok: 1, t: "히스토그램에서 각 직사각형의 넓이는 각 계급의 도수에 정비례한다.", w: "가로(계급의 크기)가 모두 같으므로 넓이는 도수에 정비례해요." },
      { g: 3, ok: 0, t: "히스토그램에서 직사각형의 가로의 길이는 각 계급의 도수를 나타낸다.", w: "가로는 계급의 크기, 세로가 도수예요." },
      { g: 4, ok: 1, t: "도수분포다각형과 가로축으로 둘러싸인 부분의 넓이는 히스토그램의 각 직사각형의 넓이의 합과 같다.", w: "잘려 나간 삼각형과 더해진 삼각형의 넓이가 같아요." },
      { g: 4, ok: 0, t: "도수분포다각형과 가로축으로 둘러싸인 부분의 넓이는 히스토그램의 각 직사각형의 넓이의 합보다 크다.", w: "두 넓이는 같아요." },
      { g: 5, ok: 1, t: "상대도수의 총합은 항상 1이다.", w: "각 계급의 도수의 합이 도수의 총합이므로 상대도수의 합은 1이에요." },
      { g: 5, ok: 0, t: "상대도수는 1보다 클 수도 있다.", w: "상대도수는 0 이상 1 이하예요." },
      { g: 6, ok: 1, t: "도수의 총합이 다른 두 집단의 분포를 비교할 때는 상대도수를 이용하면 편리하다.", w: "전체에 대한 비율로 비교할 수 있어요." },
      { g: 6, ok: 0, t: "도수의 총합이 다른 두 집단에서 도수가 큰 계급은 상대도수도 항상 크다.", w: "도수의 총합이 다르면 도수가 커도 상대도수는 작을 수 있어요." },
      { g: 7, ok: 1, t: "상대도수는 그 계급의 도수에 정비례한다.", w: "한 자료 안에서는 도수의 총합이 같으므로 정비례해요." },
      { g: 7, ok: 0, t: "줄기와 잎 그림에서 줄기에는 중복되는 수를 모두 쓴다.", w: "줄기는 한 번씩만 쓰고, 잎에는 중복되는 수를 모두 써요." }
    ];
    return TF("다음 중 자료의 정리와 해석에 대한 설명으로", mode(), I);
  }); });
  // 두 반의 비율 비교: 보기는 "1반, 38%"처럼 반과 비율을 함께
  var f_cmp = nm("f_cmp", function () { return retry(function () {
    var sc = S.f_rel2(); if (!sc.cmp) return null;
    var c = sc.cmp.c, n = sc.cmp.n, w = sc.ansS === "1반" ? 0 : 1, l = 1 - w, nm2 = ["1반", "2반"];
    var pc = function (a, b) { var q = Q(a * 100, b); return finite(q) ? D(q) + "%" : null; };
    var opt = function (k, a, b) { var p = pc(a, b); return p ? nm2[k] + ", " + p : null; };
    // 실수: 다른 반을 고름(도수만 비교), 비율을 다른 반 것으로, 전체 학생 수를 바꿔 나눔
    var wr = [opt(l, c[l], n[l]), opt(w, c[l], n[l]), opt(l, c[w], n[w]), opt(w, c[w], n[l]), opt(l, c[l], n[w]), opt(w, c[w] + c[l], n[0] + n[1])];
    return mcStr(sc.eq + tail(sc), opt(w, c[w], n[w]), wr.filter(Boolean), sc.s);
  }); });

  var rep = { id: "rep", name: "대푯값",
    mc: [[MC("m_mean"), 1], [MC("m_med"), 1], [MC("m_mode"), 1], [m_tf, 1],
      [MC("m_unk"), 2], [MC("m_med1"), 2], [MC("m_tbl"), 2], [MC("m_fit"), 2], [MC("m_medx"), 2], [MC("m_add"), 2],
      [MC("m_three"), 3], [MC("m_two"), 3], [MC("m_addmed"), 3]],
    sr: [[SR("m_unk"), 2], [SR("m_medx"), 2], [SR("m_add"), 2], [SR("m_three"), 3], [SR("m_two"), 3], [SR("m_addmed"), 3]] };
  var freq = { id: "freq", name: "자료의 정리와 해석",
    mc: [[MC("f_stem"), 1], [MC("f_tbl"), 1], [MC("f_hist"), 1], [MC("f_poly"), 1], [MC("f_rel"), 1], [f_tf, 1],
      [MC("f_stem1"), 2], [MC("f_tbl1"), 2], [MC("f_hist1"), 2], [MC("f_poly1"), 2], [MC("f_rel1"), 2],
      [MC("f_stem2"), 3], [MC("f_tbl2"), 3], [MC("f_hist2"), 3], [f_cmp, 3]],
    sr: [[SR("f_stem2"), 2], [SR("f_tbl1"), 2], [SR("f_hist1"), 2], [SR("f_two"), 3], [SR("f_hist2"), 3], [SR("f_rel2"), 3]] };
  return { rep: rep, freq: freq };
};
