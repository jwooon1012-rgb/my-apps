/* 중2 확률 단원 2개: 경우의 수(case), 확률(prob) — 2022 개정 교육과정
   - 문제 장면(scene)은 문제지(index.html)와 모의고사(exam-g2d.js)가 함께 써요. 모양은 통계·도형 단원과 같아요:
     { pre: 앞 문장, what: 묻는 것, ans: 정답(수 또는 [분자, 분모]), u: 단위, errs: 자주 하는 실수로 나오는 값, s: 풀이,
       steps: 서술형 채점 단계, fig: 그림(색칠하기만) }
   - 생성기는 공식(곱의 법칙, n!, 조합 등)으로 답을 내고, 검산기(exam-check/case.js, prob.js)는 모든 경우를 하나하나 세어서 따로 확인해요.
   - 교재 문제를 옮기지 않고, 같은 유형을 숫자와 상황을 바꿔 새로 만들어요. */
window.makeProbG2 = function (H, G1) {
  "use strict";
  var ri = H.ri, pick = H.pick, num = H.num, gcd = H.gcd, M = "−";
  var jo = G1.jo, figBox = G1.figBox;
  function Q(n, d) { if (d === undefined) d = 1; if (d < 0) { n = -n; d = -d; } var g = gcd(Math.abs(n), d) || 1; return [n / g, d / g]; }
  function FE(t, b) { return '<span class="fr"><span>' + t + "</span><span>" + b + "</span></span>"; }
  function F(q) { q = Array.isArray(q) ? Q(q[0], q[1]) : Q(q); return q[1] === 1 ? num(q[0]) : (q[0] < 0 ? M : "") + FE(Math.abs(q[0]), q[1]); }
  function retry(f) { for (var i = 0; i < 3000; i++) { var r = f(); if (r) return r; } throw new Error("문제를 만들지 못했어요"); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = ri(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function FR(n, d) { var q = Q(n, d); return FE(n, d) + (q[1] !== d ? " = " + F(q) : ""); } // 약분 전 분수 = 약분한 분수
  function show(sc, v) { v = v === undefined ? sc.ans : v; return F(v) + (sc.u || ""); }
  function fact(n) { return n <= 1 ? 1 : n * fact(n - 1); }
  function P(n, r) { var p = 1; for (var i = 0; i < r; i++) p *= n - i; return p; }
  function C(n, r) { return P(n, r) / fact(r); }
  function chain(n, r) { var a = []; for (var i = 0; i < r; i++) a.push(n - i); return a.join(" × "); }
  function kn(n) { return ["", "한", "두", "세", "네", "다섯", "여섯", "일곱", "여덟", "아홉", "열"][n] || String(n); }
  function okq(q) { return q[0] > 0 && q[0] < q[1]; } // 0과 1 사이 확률 (오답 보기용)
  function uniq(a) { var s = {}, o = []; a.forEach(function (q) { var k = q[0] + "/" + q[1]; if (!s[k]) { s[k] = 1; o.push(q); } }); return o; }

  /* ---------- 사건 ---------- */
  // 주사위 한 개
  var D1 = [
    { t: "짝수의 눈", f: function (v) { return v % 2 === 0; } }, { t: "홀수의 눈", f: function (v) { return v % 2 === 1; } },
    { t: "소수의 눈", f: function (v) { return [2, 3, 5].indexOf(v) >= 0; } }, { t: "3의 배수의 눈", f: function (v) { return v % 3 === 0; } },
    { t: "6의 약수의 눈", f: function (v) { return 6 % v === 0; } }, { t: "4의 약수의 눈", f: function (v) { return 4 % v === 0; } },
    { t: "4 이상의 눈", f: function (v) { return v >= 4; } }, { t: "3 이하의 눈", f: function (v) { return v <= 3; } },
    { t: "5 미만의 눈", f: function (v) { return v < 5; } }, { t: "2 초과의 눈", f: function (v) { return v > 2; } }
  ];
  function d1list(e) { var o = []; for (var v = 1; v <= 6; v++) if (e.f(v)) o.push(v); return o; }
  // 서로 다른 두 주사위 (a: 첫째, b: 둘째)
  function D2() {
    var k = ri(3, 11), d = ri(1, 4), p = pick([4, 6, 12]), m = pick([3, 4, 5]), a = ri(3, 6), b = ri(a + 2, 11), le = ri(4, 6);
    return pick([
      { t: "두 눈의 수의 합이 " + k, f: function (x, y) { return x + y === k; }, w: "합이 " + k },
      { t: "두 눈의 수의 차가 " + d, f: function (x, y) { return Math.abs(x - y) === d; }, w: "차가 " + d },
      { t: "두 눈의 수의 곱이 " + p, f: function (x, y) { return x * y === p; }, w: "곱이 " + p },
      { t: "두 눈의 수가 같은", f: function (x, y) { return x === y; }, w: "두 눈의 수가 같은", noI: 1 },
      { t: "두 눈의 수의 합이 " + m + "의 배수", f: function (x, y) { return (x + y) % m === 0; }, w: "합이 " + m + "의 배수" },
      { t: "두 눈의 수의 합이 " + a + " 또는 " + b, f: function (x, y) { return x + y === a || x + y === b; }, w: "합이 " + a + " 또는 " + b },
      { t: "두 눈의 수의 합이 " + le + " 이하", f: function (x, y) { return x + y <= le; }, w: "합이 " + le + " 이하" },
      { t: "두 눈의 수의 곱이 홀수", f: function (x, y) { return x * y % 2 === 1; }, w: "곱이 홀수" }
    ]);
  }
  function d2list(e) { var o = []; for (var x = 1; x <= 6; x++) for (var y = 1; y <= 6; y++) if (e.f(x, y)) o.push("(" + x + ", " + y + ")"); return o; }
  var TWO = "서로 다른 두 개의 주사위를 동시에 던질 때, ";
  function evtWord(t) { return /같은$/.test(t) ? t : t + "인"; } // "합이 7인", "두 눈의 수가 같은"
  function evtWill(t) { return /같은$/.test(t) ? t.replace(/같은$/, "같을") : t + "일"; } // "합이 7일 확률", "두 눈의 수가 같을 확률"

  /* =============== 경우의 수 =============== */
  var S = {};
  function k_die1() { return retry(function () {
    var e = pick(D1), l = d1list(e); if (l.length < 2 || l.length > 4) return null;
    return { pre: "주사위 한 개를 던질 때, " + e.t + jo(e.t, "이") + " 나오는 ", what: "경우의 수", ans: Q(l.length), errs: [Q(6 - l.length), Q(l.length + 1), Q(l.length - 1), Q(6)],
      s: e.t + ": " + l.join(", ") + " → " + l.length + "가지" };
  }); }
  function k_two(lv) { return retry(function () {
    var e = D2(), l = d2list(e); if (l.length < 2 || l.length > 12) return null; if (!lv && /또는|배수|이하|홀수/.test(e.t)) return null;
    var half = d2list({ f: function (x, y) { return x <= y && e.f(x, y); } }).length;
    return { pre: TWO + evtWord(e.t) + " ", what: "경우의 수", ans: Q(l.length), errs: [Q(half), Q(l.length + 1), Q(l.length - 1), Q(2 * l.length), Q(36 - l.length)].filter(function (q) { return q[0] > 0; }),
      s: "(첫째 눈, 둘째 눈)으로 나타내면 " + l.join(", ") + " → " + l.length + "가지",
      steps: [["조건에 맞는 경우를 순서쌍으로 모두 쓰기", l.join(", ")], ["경우의 수 구하기", l.length + "가지"]] };
  }); }
  // 카드 한 장: a의 배수 (또는 b의 배수)
  function k_card(lv) { return retry(function () {
    var n = pick([10, 12, 15, 20, 25, 30]), a = ri(2, 7), b = ri(2, 9); if (b <= a || b % a === 0) return null;
    var ca = Math.floor(n / a), cb = Math.floor(n / b), l = a * b / gcd(a, b), cab = Math.floor(n / l), t = ca + cb - cab;
    var pre = "1부터 " + n + "까지의 자연수가 각각 하나씩 적힌 " + n + "장의 카드 중에서 한 장을 뽑을 때, ";
    if (!lv) { if (ca < 2) return null; return { pre: pre + a + "의 배수가 나오는 ", what: "경우의 수", ans: Q(ca), errs: [Q(ca + 1), Q(ca - 1), Q(n - ca), Q(a)], s: n + " ÷ " + a + "의 몫 → " + ca + "가지" }; }
    if (lv === 1 && cab) return null; if (lv === 2 && !cab) return null;
    return { pre: pre + a + "의 배수 또는 " + b + "의 배수가 나오는 ", what: "경우의 수", ans: Q(t), errs: [Q(ca + cb), Q(ca * cb), Q(t - 1), Q(t + 1), Q(cab ? ca + cb + cab : t + 2)],
      s: a + "의 배수 " + ca + "가지, " + b + "의 배수 " + cb + "가지" + (cab ? ", 두 번 센 " + l + "의 배수 " + cab + "가지 → " + ca + " + " + cb + " " + M + " " + cab + " = " + t : " → " + ca + " + " + cb + " = " + t) + "(가지)",
      steps: cab ? [[a + "의 배수, " + b + "의 배수의 개수 구하기", ca + "가지, " + cb + "가지"], ["두 번 센 경우 빼기", l + "의 배수 " + cab + "가지 → " + ca + " + " + cb + " " + M + " " + cab + " = " + t + "(가지)"]] : undefined };
  }); }
  // 합의 법칙·곱의 법칙
  var GO = [["버스", "지하철"], ["기차", "고속버스"], ["버스", "택시"]], WEAR = [["티셔츠", "바지"], ["모자", "신발"], ["윗옷", "치마"]], FOOD = [["김밥", "음료수"], ["빵", "우유"], ["햄버거", "주스"]];
  function k_rule(lv) { return retry(function () {
    var a = ri(2, 6), b = ri(2, 6), c = ri(1, 4), m = lv === 2 ? pick(["via", "round"]) : pick(["add", "mul", "road"]);
    if (m === "add") { var g = pick(GO); return { pre: "어느 도시로 가는 " + g[0] + " 노선이 " + a + "가지, " + g[1] + " 노선이 " + b + "가지 있을 때, " + g[0] + " 또는 " + g[1] + "로 이 도시에 가는 ", what: "경우의 수", ans: Q(a + b), errs: [Q(a * b), Q(a + b - 1), Q(a + b + 1), Q(Math.max(a, b))], s: "동시에 일어나지 않으므로 합의 법칙: " + a + " + " + b + " = " + (a + b) + "(가지)" }; }
    if (m === "mul") { var wv = pick(WEAR.concat(FOOD)), food = FOOD.indexOf(wv) >= 0, u1 = food ? "종류" : wv[0] === "모자" ? "개" : "벌", u2 = food ? "종류" : wv[1] === "신발" ? "켤레" : "벌";
      return { pre: (food ? "분식점에서 " : "") + wv[0] + " " + a + u1 + jo(u1, "과") + " " + wv[1] + " " + b + u2 + " 중에서 각각 " + (food ? "한 가지씩 골라 주문하는 " : "하나씩 골라 " + (wv[0] === "모자" ? "착용하는 " : "입는 ")), what: "경우의 수", ans: Q(a * b), errs: [Q(a + b), Q(a * b - 1), Q(a * b + 1), Q(a * b * 2)], s: "동시에 일어나므로 곱의 법칙: " + a + " × " + b + " = " + a * b + "(가지)" }; }
    if (m === "road") return { pre: "A 지점에서 B 지점으로 가는 길이 " + a + "가지, B 지점에서 C 지점으로 가는 길이 " + b + "가지 있다. A 지점에서 B 지점을 거쳐 C 지점으로 가는 ", what: "경우의 수", ans: Q(a * b), errs: [Q(a + b), Q(a * b - 1), Q(a * b + 1), Q(2 * a * b)], s: "곱의 법칙: " + a + " × " + b + " = " + a * b + "(가지)" };
    if (m === "via") return { pre: "A 지점에서 B 지점으로 가는 길이 " + a + "가지, B 지점에서 C 지점으로 가는 길이 " + b + "가지 있고, A 지점에서 B 지점을 거치지 않고 C 지점으로 바로 가는 길이 " + c + "가지 있다. A 지점에서 C 지점으로 가는 ", what: "경우의 수", ans: Q(a * b + c), errs: [Q(a + b + c), Q(a * b), Q(a * b * c), Q(a * b + c + 1)],
      s: "B를 거치는 경우 " + a + " × " + b + " = " + a * b + "(가지), 바로 가는 경우 " + c + "가지 → " + a * b + " + " + c + " = " + (a * b + c) + "(가지)",
      steps: [["B 지점을 거쳐 가는 경우의 수 구하기", a + " × " + b + " = " + a * b + "(가지)"], ["바로 가는 경우를 더하기", a * b + " + " + c + " = " + (a * b + c) + "(가지)"]] };
    return { pre: "A 지점에서 B 지점으로 가는 길이 " + a + "가지 있다. A 지점에서 B 지점으로 갔다가 다시 A 지점으로 돌아올 때, 갈 때와 다른 길로 돌아오는 ", what: "경우의 수", ans: Q(a * (a - 1)), errs: [Q(a * a), Q(2 * a), Q(a * (a - 1) / 2), Q(2 * a - 1)].filter(function (q) { return q[0] > 0 && q[1] === 1; }),
      s: "갈 때 " + a + "가지, 올 때는 갈 때 쓴 길을 빼고 " + (a - 1) + "가지 → " + a + " × " + (a - 1) + " = " + a * (a - 1) + "(가지)",
      steps: [["갈 때와 올 때의 경우의 수 구하기", "갈 때 " + a + "가지, 올 때 " + (a - 1) + "가지"], ["곱의 법칙으로 구하기", a + " × " + (a - 1) + " = " + a * (a - 1) + "(가지)"]] };
  }); }
  // 동전·주사위 여러 개
  function k_coin(lv) { return retry(function () {
    var m = lv ? pick(["mix", "heads"]) : pick(["coins", "mix"]);
    if (m === "coins") { var n = ri(2, 5); return { pre: "서로 다른 동전 " + n + "개를 동시에 던질 때, 일어나는 모든 ", what: "경우의 수", ans: Q(Math.pow(2, n)), errs: [Q(2 * n), Q(n + 1), Q(Math.pow(2, n) - 1), Q(Math.pow(2, n + 1))], s: "동전 한 개마다 앞면, 뒷면 2가지 → 2를 " + n + "번 곱해 " + Math.pow(2, n) + "(가지)" }; }
    if (m === "mix") { var a = ri(1, 3), b = ri(1, 2); if (a + b > 4) return null; var t = Math.pow(2, a) * Math.pow(6, b);
      return { pre: "서로 다른 동전 " + a + "개와 서로 다른 주사위 " + b + "개를 동시에 던질 때, 일어나는 모든 ", what: "경우의 수", ans: Q(t), errs: [Q(2 * a + 6 * b), Q(Math.pow(2, a) + Math.pow(6, b)), Q(2 * a * 6 * b), Q(t / 2)].filter(function (q) { return q[1] === 1 && q[0] !== t; }),
        s: Array(a + 1).join("2 × ") + Array(b + 1).join("6 × ").replace(/ × $/, "") + " = " + t + "(가지)" }; }
    var n2 = ri(3, 5), k = ri(1, n2 - 1); return { pre: "서로 다른 동전 " + n2 + "개를 동시에 던질 때, 앞면이 " + k + "개 나오는 ", what: "경우의 수", ans: Q(C(n2, k)), errs: [Q(k), Q(n2), Q(Math.pow(2, n2)), Q(P(n2, k)), Q(C(n2, k) + 1)].filter(function (q) { return q[0] !== C(n2, k); }),
      s: n2 + "개 중 앞면이 나올 " + k + "개를 고르는 경우와 같아요 → " + C(n2, k) + "가지",
      steps: [["앞면이 나올 동전을 고르는 것으로 생각하기", n2 + "개 중 " + k + "개 고르기"], ["경우의 수 구하기", C(n2, k) + "가지"]] };
  }); }
  // 한 줄로 세우기
  var NAMES = ["A", "B", "C", "D", "E", "F", "G"];
  function who(n) { return NAMES.slice(0, n).join(", "); }
  function k_line(lv) { return retry(function () {
    var n = ri(3, 6), m = lv === 2 ? pick(["adj", "ends", "notadj"]) : lv === 1 ? pick(["pr", "first", "adj"]) : pick(["all", "pr"]), r = ri(2, Math.min(3, n - 1));
    var pre = who(n) + " " + n + "명을 ";
    if (m === "all") return { pre: pre + "한 줄로 세우는 ", what: "경우의 수", ans: Q(fact(n)), errs: [Q(n), Q(n * (n - 1)), Q(fact(n) / 2), Q(fact(n - 1))].filter(function (q) { return q[1] === 1; }), s: chain(n, n) + " = " + fact(n) + "(가지)" };
    if (m === "pr") return { pre: n + "명의 학생 중에서 " + r + "명을 뽑아 한 줄로 세우는 ", what: "경우의 수", ans: Q(P(n, r)), errs: [Q(C(n, r)), Q(n * r), Q(Math.pow(n, r)), Q(fact(n))].filter(function (q) { return q[0] !== P(n, r); }), s: chain(n, r) + " = " + P(n, r) + "(가지)" };
    if (m === "first") return { pre: pre + "한 줄로 세울 때, A가 맨 앞에 서는 ", what: "경우의 수", ans: Q(fact(n - 1)), errs: [Q(fact(n)), Q(n - 1), Q(fact(n - 2)), Q(fact(n) - fact(n - 1))].filter(function (q) { return q[0] > 0; }), s: "A를 맨 앞에 고정하고 나머지 " + (n - 1) + "명을 세우면 " + (n > 2 ? chain(n - 1, n - 1) + " = " : "") + fact(n - 1) + "(가지)" };
    if (m === "adj") { var v = fact(n - 1) * 2; return { pre: pre + "한 줄로 세울 때, A와 B가 이웃하여 서는 ", what: "경우의 수", ans: Q(v), errs: [Q(fact(n - 1)), Q(fact(n)), Q(v * 2), Q(fact(n) - v)].filter(function (q) { return q[0] > 0 && q[0] !== v; }),
      s: "A, B를 한 묶음으로 보면 " + (n - 1) + "명을 세우는 경우 " + fact(n - 1) + "가지, 묶음 안에서 A, B가 자리를 바꾸는 경우 2가지 → " + fact(n - 1) + " × 2 = " + v + "(가지)",
      steps: [["A, B를 한 묶음으로 보고 세우기", (n - 1) + "명을 한 줄로 → " + fact(n - 1) + "가지"], ["묶음 안에서 자리 바꾸기", fact(n - 1) + " × 2 = " + v + "(가지)"]] }; }
    if (m === "notadj") { if (n < 4) return null; var v2 = fact(n) - fact(n - 1) * 2; return { pre: pre + "한 줄로 세울 때, A와 B가 이웃하지 않게 서는 ", what: "경우의 수", ans: Q(v2), errs: [Q(fact(n - 1) * 2), Q(fact(n)), Q(fact(n) - fact(n - 1)), Q(v2 / 2)].filter(function (q) { return q[1] === 1; }),
      s: "전체 " + fact(n) + "가지에서 A, B가 이웃하는 " + fact(n - 1) * 2 + "가지를 빼면 " + v2 + "(가지)",
      steps: [["전체 경우의 수 구하기", fact(n) + "가지"], ["A, B가 이웃하는 경우의 수 구하기", fact(n - 1) + " × 2 = " + fact(n - 1) * 2 + "(가지)"], ["이웃하지 않는 경우의 수 구하기", fact(n) + " " + M + " " + fact(n - 1) * 2 + " = " + v2 + "(가지)"]] }; }
    var v3 = 2 * fact(n - 2); if (n < 4) return null;
    return { pre: pre + "한 줄로 세울 때, A와 B가 양 끝에 서는 ", what: "경우의 수", ans: Q(v3), errs: [Q(fact(n - 2)), Q(fact(n - 1)), Q(2 * fact(n - 1)), Q(4 * fact(n - 2))], s: "A, B를 양 끝에 세우는 경우 2가지, 가운데 " + (n - 2) + "명을 세우는 경우 " + fact(n - 2) + "가지 → 2 × " + fact(n - 2) + " = " + v3 + "(가지)",
      steps: [["양 끝에 A, B를 세우는 경우의 수", "2가지"], ["가운데를 세우는 경우의 수와 곱하기", "2 × " + fact(n - 2) + " = " + v3 + "(가지)"]] };
  }); }
  // 대표 뽑기
  function k_pick(lv) { return retry(function () {
    var n = ri(4, 9), m = lv ? pick(["c3", "p3", "mf", "c2"]) : pick(["p2", "c2"]);
    if (m === "p2") return { pre: n + "명의 학생 중에서 회장 1명, 부회장 1명을 뽑는 ", what: "경우의 수", ans: Q(n * (n - 1)), errs: [Q(C(n, 2)), Q(n * n), Q(2 * n), Q(n * (n - 1) - 1)], s: n + " × " + (n - 1) + " = " + n * (n - 1) + "(가지)" };
    if (m === "c2") return { pre: n + "명의 학생 중에서 대표 2명을 뽑는 ", what: "경우의 수", ans: Q(C(n, 2)), errs: [Q(n * (n - 1)), Q(2 * n), Q(n), Q(C(n, 2) + 1)], s: "순서를 생각하지 않으므로 " + n + " × " + (n - 1) + " ÷ 2 = " + C(n, 2) + "(가지)",
      steps: [["순서를 생각하여 2명을 뽑는 경우 구하기", n + " × " + (n - 1) + " = " + n * (n - 1) + "(가지)"], ["같은 경우로 나누기", n * (n - 1) + " ÷ 2 = " + C(n, 2) + "(가지)"]] };
    if (m === "c3") return { pre: n + "명의 학생 중에서 대표 3명을 뽑는 ", what: "경우의 수", ans: Q(C(n, 3)), errs: [Q(P(n, 3)), Q(P(n, 3) / 2), Q(3 * n), Q(C(n, 2))], s: n + " × " + (n - 1) + " × " + (n - 2) + " ÷ 6 = " + C(n, 3) + "(가지)",
      steps: [["순서를 생각하여 3명을 뽑는 경우 구하기", chain(n, 3) + " = " + P(n, 3) + "(가지)"], ["같은 경우로 나누기", P(n, 3) + " ÷ 6 = " + C(n, 3) + "(가지)"]] };
    if (m === "p3") return { pre: n + "명의 학생 중에서 회장 1명, 부회장 1명, 총무 1명을 뽑는 ", what: "경우의 수", ans: Q(P(n, 3)), errs: [Q(C(n, 3)), Q(n * (n - 1)), Q(Math.pow(n, 3)), Q(3 * n)].filter(function (q) { return q[0] !== P(n, 3); }), s: chain(n, 3) + " = " + P(n, 3) + "(가지)" };
    var b = ri(2, 5), g = ri(2, 5); return { pre: "남학생 " + b + "명, 여학생 " + g + "명 중에서 남학생 대표 1명과 여학생 대표 1명을 뽑는 ", what: "경우의 수", ans: Q(b * g), errs: [Q(b + g), Q(C(b + g, 2)), Q((b + g) * (b + g - 1)), Q(b * g * 2)], s: b + " × " + g + " = " + b * g + "(가지)" };
  }); }
  // 카드로 자연수 만들기
  function k_num(lv) { return retry(function () {
    var zero = lv ? pick([0, 1]) : 0, n = ri(4, 6), digs = []; for (var i = zero ? 0 : 1; i <= (zero ? n - 1 : n); i++) digs.push(i);
    var three = lv === 2 && pick([0, 1]), L = three ? 3 : 2, all = [];
    (function go(cur, used) { if (cur.length === L) { all.push(+cur.join("")); return; } digs.forEach(function (d) { if (used.indexOf(d) >= 0 || (!cur.length && d === 0)) return; go(cur.concat([d]), used.concat([d])); }); })([], []);
    var cond = lv ? pick(["even", "odd", "ge"]) : pick(["all", "all", "even"]), ge = (three ? 100 : 10) * ri(2, n - 1), f = cond === "even" ? function (v) { return v % 2 === 0; } : cond === "odd" ? function (v) { return v % 2 === 1; } : cond === "ge" ? function (v) { return v >= ge; } : function () { return true; };
    var cnt = all.filter(f).length, word = (three ? "세" : "두") + " 자리 자연수", tail = { all: "", even: " 중 짝수의 개수", odd: " 중 홀수의 개수", ge: " 중 " + ge + " 이상인 수의 개수" }[cond];
    if (!cnt || cnt === all.length && cond !== "all") return null;
    var noZ = zero ? Math.pow(n - 1, 0) : 0;
    return { pre: digs.join(", ") + "의 숫자가 각각 하나씩 적힌 " + digs.length + "장의 카드 중에서 " + (three ? "3" : "2") + "장을 뽑아 만들 수 있는 " + word + tail.replace(/의 개수$/, "") + (cond === "all" ? "의 " : "의 "), what: "개수", u: "개", ans: Q(cnt),
      errs: [Q(cond === "all" ? (zero ? P(n, L) : cnt + 2) : all.length - cnt), Q(cnt + 1), Q(cnt - 1), Q(zero ? P(n, L) : P(n, L) / 2), Q(cnt * 2)].filter(function (q) { return q[0] > 0 && q[0] !== cnt && q[1] === 1; }),
      s: (zero ? "맨 앞자리에는 0이 올 수 없어요. " : "") + "조건에 맞는 수를 세면 " + cnt + "개" + (cnt <= 12 ? ": " + all.filter(f).join(", ") : ""),
      steps: cond === "all" ? undefined : [[(zero ? "0이 맨 앞에 오지 않도록 " : "") + "끝자리(또는 앞자리)부터 정하기", "조건에 맞게 자리마다 올 수 있는 숫자를 정해요"], ["개수 구하기", cnt + "개"]] };
  }); }
  // 선분·삼각형·경기 수
  function k_comb() { return retry(function () {
    var n = ri(4, 9), m = pick(["seg", "tri", "league", "hand"]);
    if (m === "seg") return { pre: "원 위에 서로 다른 " + n + "개의 점이 있다. 이 중 두 점을 이어 만들 수 있는 선분의 ", what: "개수", u: "개", ans: Q(C(n, 2)), errs: [Q(n * (n - 1)), Q(n), Q(C(n, 3)), Q(C(n, 2) - n)].filter(function (q) { return q[0] > 0; }), s: "순서를 생각하지 않고 2개를 고르는 경우: " + n + " × " + (n - 1) + " ÷ 2 = " + C(n, 2) + "(개)" };
    if (m === "tri") return { pre: "원 위에 서로 다른 " + n + "개의 점이 있다. 이 중 세 점을 이어 만들 수 있는 삼각형의 ", what: "개수", u: "개", ans: Q(C(n, 3)), errs: [Q(P(n, 3)), Q(C(n, 2)), Q(P(n, 3) / 2), Q(3 * n)], s: n + " × " + (n - 1) + " × " + (n - 2) + " ÷ 6 = " + C(n, 3) + "(개)" };
    if (m === "league") return { pre: n + "개의 팀이 서로 한 번씩 경기를 하는 리그전을 할 때, 치르는 경기의 ", what: "수", u: "경기", ans: Q(C(n, 2)), errs: [Q(n * (n - 1)), Q(n - 1), Q(2 * n), Q(C(n, 2) + 1)], s: n + " × " + (n - 1) + " ÷ 2 = " + C(n, 2) + "(경기)" };
    return { pre: n + "명의 학생이 서로 한 번씩 악수를 할 때, 악수를 한 전체 ", what: "횟수", u: "번", ans: Q(C(n, 2)), errs: [Q(n * (n - 1)), Q(n - 1), Q(n), Q(C(n, 2) + 1)], s: n + " × " + (n - 1) + " ÷ 2 = " + C(n, 2) + "(번)" };
  }); }
  // 돈 지불하기 (하나하나 세기)
  function k_pay() { return retry(function () {
    var c = [[500, 100], [100, 50], [100, 10], [50, 10]][ri(0, 3)], a = ri(1, 4), b = ri(2, 6), x = c[0] * ri(1, a) + c[1] * ri(1, b) + c[1] * ri(0, 2), ways = [];
    for (var i = 0; i <= a; i++) for (var j = 0; j <= b; j++) if (i * c[0] + j * c[1] === x) ways.push([i, j]);
    if (ways.length < 2) return null;
    return { pre: c[0] + "원짜리 동전 " + a + "개와 " + c[1] + "원짜리 동전 " + b + "개가 있다. 이 동전을 사용하여 " + num(x) + "원을 지불하는 방법의 ", what: "수", u: "가지", ans: Q(ways.length), errs: [Q(ways.length + 1), Q(ways.length - 1), Q(a * b), Q(a + b)].filter(function (q) { return q[0] > 0; }),
      s: ways.map(function (w) { return c[0] + "원 " + w[0] + "개, " + c[1] + "원 " + w[1] + "개"; }).join(" / ") + " → " + ways.length + "가지",
      steps: [["표나 순서쌍으로 지불하는 방법 찾기", ways.map(function (w) { return "(" + w[0] + ", " + w[1] + ")"; }).join(", ")], ["방법의 수 구하기", ways.length + "가지"]] };
  }); }
  // 지불할 수 있는 금액의 가짓수 (0원은 빼기)
  function k_amt() { return retry(function () {
    var c = [[500, 100], [100, 50], [100, 10], [50, 10], [1000, 500]][ri(0, 4)], k = c[0] / c[1], ov = pick([0, 1, 1]), a = ri(1, 3), b = ov ? ri(k, k + 3) : ri(1, k - 1), am = {}, i, j;
    if (b < 1) return null;
    for (i = 0; i <= a; i++) for (j = 0; j <= b; j++) if (i + j) am[i * c[0] + j * c[1]] = 1;
    var cnt = Object.keys(am).length, ways = (a + 1) * (b + 1) - 1, over = c[0] <= b * c[1];
    if (!over && cnt !== ways) return null; if (over && cnt !== b + a * k) return null;
    return { pre: num(c[0]) + "원짜리 동전 " + a + "개와 " + num(c[1]) + "원짜리 동전 " + b + "개의 일부 또는 전부를 사용하여 지불할 수 있는 금액의 ", what: "가짓수", u: "가지", ans: Q(cnt),
      errs: [Q(ways), Q(ways + 1), Q(a * b), Q(a + b), Q(cnt + 1), Q(cnt - 1)].filter(function (q) { return q[0] > 0; }),
      s: over ? num(c[0]) + "원 1개와 " + num(c[1]) + "원 " + (c[0] / c[1]) + "개의 금액이 같으므로 " + num(c[0]) + "원을 모두 " + num(c[1]) + "원으로 바꿔 생각해요. " + num(c[1]) + "원짜리 " + (b + a * c[0] / c[1]) + "개로 낼 수 있는 금액은 " + cnt + "가지"
        : "금액이 겹치지 않으므로 (" + (a + 1) + " × " + (b + 1) + ") " + M + " 1 = " + cnt + "(가지) (0원 제외)",
      steps: over ? [["금액이 겹치는 경우 찾기", num(c[0]) + "원 1개 = " + num(c[1]) + "원 " + (c[0] / c[1]) + "개"], ["작은 동전으로 바꿔 금액 세기", num(c[1]) + "원 1개부터 " + (b + a * c[0] / c[1]) + "개까지 → " + cnt + "가지"]]
        : [["동전마다 쓰는 개수의 가짓수 구하기", num(c[0]) + "원 " + (a + 1) + "가지, " + num(c[1]) + "원 " + (b + 1) + "가지"], ["0원인 경우 빼기", (a + 1) + " × " + (b + 1) + " " + M + " 1 = " + cnt + "(가지)"]] };
  }); }
  // 적어도 한 명은 여학생인 대표 뽑기
  function k_sel() { return retry(function () {
    var b = ri(2, 6), g = ri(2, 5), n = b + g, T = C(n, 2), v = T - C(b, 2);
    return { pre: "남학생 " + b + "명, 여학생 " + g + "명 중에서 대표 2명을 뽑을 때, 적어도 한 명은 여학생이 뽑히는 ", what: "경우의 수", ans: Q(v),
      errs: [Q(b * g), Q(C(g, 2)), Q(T), Q(n * (n - 1) - b * (b - 1)), Q(b * g + C(g, 2) + 1), Q(C(b, 2))],
      s: "전체 " + n + " × " + (n - 1) + " ÷ 2 = " + T + "(가지)에서 2명 모두 남학생인 " + b + " × " + (b - 1) + " ÷ 2 = " + C(b, 2) + "(가지)를 빼면 " + v + "(가지)",
      steps: [["대표 2명을 뽑는 모든 경우의 수 구하기", n + " × " + (n - 1) + " ÷ 2 = " + T + "(가지)"], ["2명 모두 남학생인 경우의 수 구하기", b + " × " + (b - 1) + " ÷ 2 = " + C(b, 2) + "(가지)"], ["적어도 한 명은 여학생인 경우의 수 구하기", T + " " + M + " " + C(b, 2) + " = " + v + "(가지)"]] };
  }); }
  // 색칠하기: 직사각형 칸들 (row: 일렬, tb: 위 칸 A가 아래 세 칸과 모두 이웃, lr: 왼쪽 칸 A가 오른쪽 세 칸과 모두 이웃)
  function cfig(R) {
    var mx = 0, my = 0; R.forEach(function (r) { mx = Math.max(mx, r[1] + r[3]); my = Math.max(my, r[2] + r[4]); });
    return '<svg class="cfig" viewBox="0 0 ' + (mx + 4) + " " + (my + 4) + '" style="width:' + Math.round((mx + 4) * 0.28) + 'mm">' + R.map(function (r) {
      return '<rect x="' + (r[1] + 2) + '" y="' + (r[2] + 2) + '" width="' + r[3] + '" height="' + r[4] + '" fill="#fff" stroke="#222" stroke-width="1" data-n="' + r[0] + '"/><text x="' + (r[1] + 2 + r[3] / 2) + '" y="' + (r[2] + 2 + r[4] / 2 + 4) + '" font-size="12" text-anchor="middle">' + r[0] + "</text>";
    }).join("") + "</svg>";
  }
  function k_color() { return retry(function () {
    var shape = pick(["row", "row3", "tb", "lr"]), n = ri(3, 5), R, v, how, why;
    if (shape === "row" || shape === "row3") { var k = shape === "row" ? 4 : 3; R = []; for (var i = 0; i < k; i++) R.push([NAMES[i], i * 40, 0, 40, 34]);
      v = n * Math.pow(n - 1, k - 1); how = n + Array(k).join(" × " + (n - 1)); why = "A " + n + "가지, 그다음 칸부터는 바로 앞 칸과 다른 색 " + (n - 1) + "가지씩"; }
    else { if (shape === "tb") R = [["A", 0, 0, 120, 32], ["B", 0, 32, 40, 32], ["C", 40, 32, 40, 32], ["D", 80, 32, 40, 32]];
      else R = [["A", 0, 0, 40, 96], ["B", 40, 0, 60, 32], ["C", 40, 32, 60, 32], ["D", 40, 64, 60, 32]];
      v = n * (n - 1) * Math.pow(n - 2, 2); how = n + " × " + (n - 1) + " × " + (n - 2) + " × " + (n - 2); why = "A " + n + "가지, B는 A와 다른 " + (n - 1) + "가지, C·D는 A와 바로 옆 칸을 뺀 " + (n - 2) + "가지씩"; }
    if (!v) return null; var L = R.map(function (r) { return r[0]; });
    return { pre: "다음 그림의 " + L.join(", ") + " " + kn(L.length) + " 부분을 서로 다른 " + n + "가지 색으로 칠하려고 한다. 같은 색을 여러 번 사용해도 좋으나 이웃한 부분은 서로 다른 색으로 칠할 때, 칠하는 방법의 ", what: "수", u: "가지", ans: Q(v), fig: cfig(R),
      errs: [Q(P(n, Math.min(L.length, n))), Q(Math.pow(n, L.length)), Q(n * Math.pow(n - 1, L.length - 1)), Q(n * (n - 1) * Math.pow(n - 2, L.length - 2)), Q(n * Math.pow(n - 1, 2) * (n - 2)), Q(v * 2)],
      s: L[0] + "부터 차례로 칠하면 " + how + " = " + v + "(가지)",
      steps: [["칠하는 순서를 정하고 각 부분에 칠할 수 있는 색의 수 구하기", why], ["곱의 법칙으로 구하기", how + " = " + v + "(가지)"]] };
  }); }
  // 방정식을 만족하는 두 눈
  function k_xy() { return retry(function () {
    var a = ri(1, 3), b = ri(1, 3), k = ri(5, 14); if (a === 1 && b === 1) return null; var l = [];
    for (var x = 1; x <= 6; x++) for (var y = 1; y <= 6; y++) if (a * x + b * y === k) l.push("(" + x + ", " + y + ")");
    if (l.length < 2) return null; var ex = (a === 1 ? "" : a) + "x + " + (b === 1 ? "" : b) + "y = " + k;
    return { pre: TWO + "첫째 주사위의 눈의 수를 x, 둘째 주사위의 눈의 수를 y라 하자. " + ex + jo(String(k), "이") + " 되는 ", what: "경우의 수", ans: Q(l.length), errs: [Q(l.length + 1), Q(l.length - 1), Q(l.length * 2), Q(Math.floor(k / (a + b)))].filter(function (q) { return q[0] > 0; }),
      s: ex + jo(String(k), "을") + " 만족하는 (x, y): " + l.join(", ") + " → " + l.length + "가지", steps: [["식을 만족하는 순서쌍 (x, y) 모두 찾기", l.join(", ")], ["경우의 수 구하기", l.length + "가지"]] };
  }); }
  Object.assign(S, { k_die1: k_die1, k_two: function () { return k_two(0); }, k_two1: function () { return k_two(1); }, k_card: function () { return k_card(0); }, k_card1: function () { return k_card(1); }, k_card2: function () { return k_card(2); },
    k_rule: function () { return k_rule(0); }, k_rule2: function () { return k_rule(2); }, k_coin: function () { return k_coin(0); }, k_coin1: function () { return k_coin(1); },
    k_line: function () { return k_line(0); }, k_line1: function () { return k_line(1); }, k_line2: function () { return k_line(2); }, k_pick: function () { return k_pick(0); }, k_pick1: function () { return k_pick(1); },
    k_num: function () { return k_num(0); }, k_num1: function () { return k_num(1); }, k_num2: function () { return k_num(2); }, k_comb: k_comb, k_pay: k_pay, k_amt: k_amt, k_sel: k_sel, k_color: k_color, k_xy: k_xy });

  /* =============== 확률 =============== */
  function pe(a, b, c) { return uniq(a.filter(function (q) { return q && okq(q) && !(q[0] * c[1] === c[0] * q[1]); })); } // 정답과 다른 0~1 사이 오답만
  function p_die1() { return retry(function () {
    var e = pick(D1), l = d1list(e), A = Q(l.length, 6); if (l.length < 2 || l.length > 4) return null;
    return { pre: "주사위 한 개를 던질 때, " + e.t + jo(e.t, "이") + " 나올 ", what: "확률", ans: A, den: 6, errs: pe([Q(6 - l.length, 6), Q(l.length + 1, 6), Q(l.length - 1, 6), Q(1, l.length), Q(l.length, 12)], 0, A),
      s: "모든 경우 6가지, " + e.t + " " + l.join(", ") + "의 " + l.length + "가지 → " + FR(l.length, 6) };
  }); }
  function p_two(lv) { return retry(function () {
    var e = D2(), l = d2list(e), A = Q(l.length, 36); if (l.length < 2 || l.length > 18) return null; if (!lv && /또는|배수|이하|홀수/.test(e.t)) return null;
    var half = d2list({ f: function (x, y) { return x <= y && e.f(x, y); } }).length, nt = /합이 (\d+) 이하/.exec(e.t);
    return { pre: TWO + evtWill(e.t) + " ", what: "확률", ans: A, den: 36, errs: pe([Q(half, 36), Q(36 - l.length, 36), Q(l.length, 6), Q(l.length + 1, 36), Q(l.length - 1, 36), Q(l.length, 12)], 0, A),
      s: "모든 경우 6 × 6 = 36(가지), " + e.w + (/같은$/.test(e.w) ? " 경우" : "인 경우") + " " + l.length + "가지 → " + FR(l.length, 36),
      steps: [["모든 경우의 수 구하기", "6 × 6 = 36(가지)"], ["조건에 맞는 경우의 수 구하기", l.join(", ") + " → " + l.length + "가지"], ["확률 구하기", FR(l.length, 36)]] };
  }); }
  function p_coin(lv) { return retry(function () {
    var n = ri(2, 4), m = lv ? pick(["least", "k", "least"]) : pick(["k", "same"]), T = Math.pow(2, n), k = ri(1, n - 1);
    if (m === "k") { var A = Q(C(n, k), T); return { pre: "서로 다른 동전 " + n + "개를 동시에 던질 때, 앞면이 " + k + "개 나올 ", what: "확률", ans: A, den: T, errs: pe([Q(1, T), Q(k, n), Q(k, T), Q(1, n + 1), Q(C(n, k), 2 * n)], 0, A), s: "모든 경우 " + T + "가지, 앞면이 " + k + "개인 경우 " + C(n, k) + "가지 → " + FR(C(n, k), T) }; }
    if (m === "same") { var A2 = Q(2, T); return { pre: "서로 다른 동전 " + n + "개를 동시에 던질 때, 모두 같은 면이 나올 ", what: "확률", ans: A2, den: T, errs: pe([Q(1, T), Q(1, 2), Q(1, n), Q(2, n), Q(3, T)], 0, A2), s: "모두 앞면 또는 모두 뒷면의 2가지 → " + FR(2, T) }; }
    var A3 = Q(T - 1, T); return { pre: "서로 다른 동전 " + n + "개를 동시에 던질 때, 적어도 한 개는 앞면이 나올 ", what: "확률", ans: A3, den: T, errs: pe([Q(1, T), Q(1, 2), Q(n, T), Q(T - 2, T), Q(n - 1, n)], 0, A3),
      s: "(적어도 한 개는 앞면) = 1 " + M + " (모두 뒷면) = 1 " + M + " " + F(Q(1, T)) + " = " + F(A3),
      steps: [["모두 뒷면이 나올 확률 구하기", F(Q(1, T))], ["어떤 사건이 일어나지 않을 확률 이용하기", "1 " + M + " " + F(Q(1, T)) + " = " + F(A3)]] };
  }); }
  var COL = ["빨간", "파란", "노란", "흰"];
  function p_bag(lv) { return retry(function () {
    var k = lv ? 3 : 2, c = [], i; for (i = 0; i < k; i++) c.push(ri(1, 7)); var N = c.reduce(function (s, x) { return s + x; }, 0), j = ri(0, k - 1);
    var desc = c.map(function (x, t) { return COL[t] + " 공 " + x + "개"; }).join(", "), not = lv && pick([0, 1]), num0 = not ? N - c[j] : c[j], A = Q(num0, N);
    if (!okq(A)) return null;
    return { pre: "주머니 속에 " + desc + "가 들어 있다. 이 주머니에서 공 한 개를 꺼낼 때, " + COL[j] + " 공" + (not ? "이 아닐 " : "일 "), what: "확률", ans: A, den: N,
      errs: pe([Q(N - num0, N), Q(num0, N - num0), Q(1, k), Q(num0 + 1, N), Q(num0, N + 1)], 0, A), s: "공은 모두 " + N + "개, " + COL[j] + " 공" + (not ? "이 아닌 공 " : " ") + num0 + "개 → " + FR(num0, N) };
  }); }
  function p_card(lv) { return retry(function () {
    var sc = S[["k_card", "k_card1", "k_card2"][lv]](), n = +sc.pre.match(/1부터 (\d+)까지/)[1], A = Q(sc.ans[0], n); if (!okq(A)) return null;
    return { pre: sc.pre.replace(/나오는 $/, "나올 "), what: "확률", ans: A, den: n, errs: pe(sc.errs.map(function (q) { return Q(q[0], n); }).concat([Q(n - sc.ans[0], n)]), 0, A), s: sc.s.replace(/\(가지\)$|가지$/, "") + " → " + FR(sc.ans[0], n), steps: sc.steps };
  }); }
  function p_line(lv) { return retry(function () {
    var n = ri(3, 6), m = lv ? pick(["adj", "ends"]) : "first", tot = fact(n), v = m === "first" ? fact(n - 1) : m === "adj" ? 2 * fact(n - 1) : 2 * fact(n - 2), A = Q(v, tot);
    if (m === "ends" && n < 4) return null;
    var t = m === "first" ? "A가 맨 앞에 설 " : m === "adj" ? "A와 B가 이웃하여 설 " : "A와 B가 양 끝에 설 ";
    return { pre: who(n) + " " + n + "명을 한 줄로 세울 때, " + t, what: "확률", ans: A, den: tot, errs: pe([Q(1, fact(n)), Q(1, n), Q(2, n), Q(1, n - 1), Q(n - 1, n), Q(tot - v, tot), Q(1, 2 * n)], 0, A),
      s: "모든 경우 " + tot + "가지, " + t.replace(/설 $/, "서는") + " 경우 " + v + "가지 → " + FR(v, tot),
      steps: [["모든 경우의 수 구하기", tot + "가지"], ["조건에 맞는 경우의 수 구하기", v + "가지"], ["확률 구하기", FR(v, tot)]] };
  }); }
  function p_rep(lv) { return retry(function () {
    var b = ri(2, 5), g = ri(2, 5), n = b + g, T = C(n, 2), m = pick(["gg", "bg", "bb", "inc"]), v, t;
    if (m === "gg") { v = C(g, 2); t = "2명 모두 여학생이 뽑힐 "; } else if (m === "bb") { v = C(b, 2); t = "2명 모두 남학생이 뽑힐 "; } else if (m === "bg") { v = b * g; t = "남학생과 여학생이 각각 1명씩 뽑힐 "; } else { v = n - 1; t = "특정한 학생 A가 뽑힐 "; }
    var A = Q(v, T); if (!okq(A)) return null;
    return { pre: "남학생 " + b + "명, 여학생 " + g + "명 중에서 대표 2명을 뽑을 때, " + t, what: "확률", ans: A, den: T,
      errs: pe([Q(v, n * (n - 1)), Q(2 * v, T), Q(g, n), Q(b, n), Q(T - v, T), Q(v, T + 1), Q(1, n)], 0, A),
      s: "모든 경우 " + n + " × " + (n - 1) + " ÷ 2 = " + T + "(가지), " + t.replace(/뽑힐 $/, "뽑히는") + " 경우 " + v + "가지 → " + FR(v, T),
      steps: [["대표 2명을 뽑는 모든 경우의 수 구하기", n + " × " + (n - 1) + " ÷ 2 = " + T + "(가지)"], ["조건에 맞는 경우의 수 구하기", v + "가지"], ["확률 구하기", FR(v, T)]] };
  }); }
  function p_num(lv) { return retry(function () {
    var sc = S[lv === 2 ? "k_num2" : "k_num1"](); if (!/ 중 /.test(sc.pre)) return null;
    var tot = +sc.pre.match(/(\d)장의 카드/)[1], zero = /^0, /.test(sc.pre), L = /세 자리/.test(sc.pre) ? 3 : 2, all = zero ? (tot - 1) * P(tot - 1, L - 1) : P(tot, L), A = Q(sc.ans[0], all); if (!okq(A)) return null;
    var pre = sc.pre.replace(/ 중 (짝수|홀수|\d+ 이상인 수)의 $/, ""), cond = sc.pre.match(/ 중 (짝수|홀수|\d+ 이상인 수)의 $/)[1];
    return { pre: pre.replace(/만들 수 있는 (두|세) 자리 자연수$/, "$1 자리 자연수를 만들 때, 그 수가 ") + cond.replace(/인 수$/, "") + "일 ", what: "확률", ans: A, den: all,
      errs: pe([Q(all - sc.ans[0], all), Q(sc.ans[0], tot * tot), Q(sc.ans[0], P(tot, L)), Q(1, 2), Q(sc.ans[0] + 1, all)], 0, A),
      s: (zero ? "0은 맨 앞에 올 수 없으므로 " : "") + "만들 수 있는 수는 모두 " + all + "개, 그중 " + cond + jo(cond, "은") + " " + sc.ans[0] + "개 → " + FR(sc.ans[0], all),
      steps: [["만들 수 있는 모든 수의 개수 구하기", all + "개"], [cond + "의 개수 구하기", sc.ans[0] + "개"], ["확률 구하기", FR(sc.ans[0], all)]] };
  }); }
  // 일어나지 않을 확률·적어도
  function p_comp(lv) { return retry(function () {
    var m = lv ? pick(["ox", "die2", "least2"]) : pick(["not", "ox"]);
    if (m === "not") { var d = pick([5, 8, 10, 20]), n = ri(1, d - 1), A0 = Q(n, d), A = Q(d - n, d); if (A0[1] !== d) return null;
      var ev = pick(["내일 비가 올 확률", "어떤 야구 선수가 안타를 칠 확률", "어떤 씨앗이 싹을 틔울 확률", "어떤 제품이 불량품일 확률"]), neg = { "내일 비가 올 확률": "내일 비가 오지 않을 ", "어떤 야구 선수가 안타를 칠 확률": "이 선수가 안타를 치지 못할 ", "어떤 씨앗이 싹을 틔울 확률": "이 씨앗이 싹을 틔우지 못할 ", "어떤 제품이 불량품일 확률": "이 제품이 불량품이 아닐 " }[ev];
      return { pre: ev + jo("률", "이") + " " + F(A0) + "일 때, " + neg, what: "확률", ans: A, den: d, errs: pe([A0, Q(1, d), Q(d - n - 1, d), Q(n, d - n), Q(d - n, 2 * d)], 0, A), s: "(일어나지 않을 확률) = 1 " + M + " " + F(A0) + " = " + F(A) }; }
    if (m === "ox") { var k = ri(3, 5), T = Math.pow(2, k), A2 = Q(T - 1, T); return { pre: "○, ×로 답하는 " + k + "개의 문제에 임의로 답할 때, 적어도 한 문제는 맞힐 ", what: "확률", ans: A2, den: T, errs: pe([Q(1, T), Q(1, 2), Q(k, T), Q(T - 2, T), Q(k - 1, k)], 0, A2),
      s: "1 " + M + " (모두 틀릴 확률) = 1 " + M + " " + F(Q(1, T)) + " = " + F(A2), steps: [["모두 틀릴 확률 구하기", F(Q(1, T))], ["적어도 한 문제는 맞힐 확률 구하기", "1 " + M + " " + F(Q(1, T)) + " = " + F(A2)]] }; }
    if (m === "die2") { var e = pick([{ t: "짝수", c: 3 }, { t: "3의 배수", c: 2 }, { t: "소수", c: 3 }, { t: "5 이상", c: 2 }]), nn = (6 - e.c) * (6 - e.c), A3 = Q(36 - nn, 36);
      return { pre: TWO + "적어도 한 개는 " + e.t + "의 눈이 나올 ", what: "확률", ans: A3, den: 36, errs: pe([Q(nn, 36), Q(e.c, 6), Q(2 * e.c, 6), Q(e.c * e.c, 36), Q(2 * e.c * 6, 36)], 0, A3),
        s: "두 개 모두 " + e.t + jo(e.t, "이") + " 아닌 눈이 나올 확률은 " + (6 - e.c) + "/6 × " + (6 - e.c) + "/6 = " + F(Q(nn, 36)) + " → 1 " + M + " " + F(Q(nn, 36)) + " = " + F(A3),
        steps: [["두 개 모두 " + e.t + jo(e.t, "이") + " 아닌 눈이 나올 확률 구하기", F(Q(6 - e.c, 6)) + " × " + F(Q(6 - e.c, 6)) + " = " + F(Q(nn, 36))], ["적어도 한 개 나올 확률 구하기", "1 " + M + " " + F(Q(nn, 36)) + " = " + F(A3)]] }; }
    var b = ri(2, 5), g = ri(2, 5), nT = C(b + g, 2), A4 = Q(nT - C(b, 2), nT); if (!okq(A4)) return null;
    return { pre: "남학생 " + b + "명, 여학생 " + g + "명 중에서 대표 2명을 뽑을 때, 적어도 한 명은 여학생이 뽑힐 ", what: "확률", ans: A4, den: nT, errs: pe([Q(C(b, 2), nT), Q(b * g, nT), Q(g, b + g), Q(C(g, 2), nT), Q(b * g + 1, nT)], 0, A4),
      s: "1 " + M + " (모두 남학생일 확률) = 1 " + M + " " + F(Q(C(b, 2), nT)) + " = " + F(A4),
      steps: [["2명 모두 남학생이 뽑힐 확률 구하기", FR(C(b, 2), nT)], ["적어도 한 명은 여학생일 확률 구하기", "1 " + M + " " + F(Q(C(b, 2), nT)) + " = " + F(A4)]] };
  }); }
  // 두 사건이 함께: 확률의 곱
  var IND = [["A", "B", "명중시킬", "명중시킬", "과녁을"], ["민서", "준호", "합격할", "합격할", "시험에"], ["첫째 날", "둘째 날", "비가 올", "비가 올", ""]];
  function p_ind(lv) { return retry(function () {
    var d1 = pick([2, 3, 4, 5]), d2 = pick([2, 3, 4, 5]), a = Q(ri(1, d1 - 1), d1), b = Q(ri(1, d2 - 1), d2), m = lv === 2 ? pick(["one", "least"]) : lv ? pick(["both", "least", "none"]) : "both", sit = pick(IND);
    var na = [a[1] - a[0], a[1]], nb = [b[1] - b[0], b[1]], mul = function (x, y) { return Q(x[0] * y[0], x[1] * y[1]); }, add = function (x, y) { return Q(x[0] * y[1] + y[0] * x[1], x[1] * y[1]); };
    var A = m === "both" ? mul(a, b) : m === "none" ? mul(na, nb) : m === "least" ? Q(a[1] * b[1] - na[0] * nb[0], a[1] * b[1]) : add(mul(a, nb), mul(na, b)); if (!okq(A)) return null;
    var head, t;
    if (sit[0] === "첫째 날") { head = "어느 지역에서 첫째 날 비가 올 확률은 " + F(a) + ", 둘째 날 비가 올 확률은 " + F(b) + "이다. (두 날의 날씨는 서로 영향을 주지 않는다.) ";
      t = { both: "이틀 모두 비가 올 ", none: "이틀 모두 비가 오지 않을 ", least: "적어도 하루는 비가 올 ", one: "이틀 중 하루만 비가 올 " }[m]; }
    else { head = sit[0] + jo(sit[0], "이") + " " + sit[4] + (sit[4] ? " " : "") + sit[2] + " 확률은 " + F(a) + ", " + sit[1] + jo(sit[1], "이") + " " + sit[4] + (sit[4] ? " " : "") + sit[3] + " 확률은 " + F(b) + "이다. ";
      var verb = sit[2] === "명중시킬" ? ["두 사람 모두 명중시킬 ", "두 사람 모두 명중시키지 못할 ", "적어도 한 사람은 명중시킬 ", "한 사람만 명중시킬 "] : ["두 사람 모두 합격할 ", "두 사람 모두 불합격할 ", "적어도 한 사람은 합격할 ", "한 사람만 합격할 "];
      t = { both: verb[0], none: verb[1], least: verb[2], one: verb[3] }[m]; head = head.replace("  ", " "); }
    var sAB = F(a) + " × " + F(b), sN = F(na) + " × " + F(nb);
    var pre0 = m === "both" ? "" : "일어나지 않을 확률은 각각 1 " + M + " " + F(a) + " = " + F(na) + ", 1 " + M + " " + F(b) + " = " + F(nb) + "이에요. ";
    var s = m === "both" ? sAB + " = " + F(A) : m === "none" ? sN + " = " + F(A) : m === "least" ? "1 " + M + " (둘 다 일어나지 않을 확률) = 1 " + M + " " + sN + " = " + F(A) : F(a) + " × " + F(nb) + " + " + F(na) + " × " + F(b) + " = " + F(A);
    return { pre: head + t, what: "확률", ans: A, den: a[1] * b[1], errs: pe([mul(a, b), add(a, b), mul(na, nb), Q(a[1] * b[1] - na[0] * nb[0], a[1] * b[1]), add(mul(a, nb), mul(na, b)), mul(a, nb), Q(1, 2)], 0, A), s: pre0 + s,
      steps: m === "least" ? [["둘 다 일어나지 않을 확률 구하기", sN + " = " + F(mul(na, nb))], ["적어도 하나 일어날 확률 구하기", "1 " + M + " " + F(mul(na, nb)) + " = " + F(A)]]
        : m === "one" ? [["첫째만 일어날 확률과 둘째만 일어날 확률 구하기", F(a) + " × " + F(nb) + " = " + F(mul(a, nb)) + ", " + F(na) + " × " + F(b) + " = " + F(mul(na, b))], ["두 확률을 더하기", F(mul(a, nb)) + " + " + F(mul(na, b)) + " = " + F(A)]] : undefined };
  }); }
  // 공을 두 번 꺼내기 (다시 넣을 때·넣지 않을 때)
  function p_draw(lv) { return retry(function () {
    var r = ri(2, 6), b = ri(2, 6), N = r + b, back = lv === 2 ? pick([0, 1]) : 1, m = pick(["rr", "rb", "same"]), A, t, s;
    var d = back ? N * N : N * (N - 1), rr = back ? r * r : r * (r - 1), bb = back ? b * b : b * (b - 1), rb = r * b;
    if (m === "rr") { A = Q(rr, d); t = "두 번 모두 빨간 공이 나올 "; } else if (m === "rb") { A = Q(rb, d); t = "첫 번째에는 빨간 공, 두 번째에는 파란 공이 나올 "; } else { A = Q(rr + bb, d); t = "두 공의 색이 같을 "; }
    var f1 = function (x, y) { return FE(x, y); };
    s = m === "rr" ? f1(r, N) + " × " + f1(back ? r : r - 1, back ? N : N - 1) + " = " + F(A) : m === "rb" ? f1(r, N) + " × " + f1(b, back ? N : N - 1) + " = " + F(A)
      : "(빨강, 빨강) " + f1(r, N) + " × " + f1(back ? r : r - 1, back ? N : N - 1) + " + (파랑, 파랑) " + f1(b, N) + " × " + f1(back ? b : b - 1, back ? N : N - 1) + " = " + F(A);
    var other = back ? (m === "rr" ? Q(r * (r - 1), N * (N - 1)) : m === "rb" ? Q(rb, N * (N - 1)) : Q(r * (r - 1) + b * (b - 1), N * (N - 1))) : (m === "rr" ? Q(r * r, N * N) : m === "rb" ? Q(rb, N * N) : Q(r * r + b * b, N * N));
    if (!okq(A)) return null;
    return { pre: "주머니 속에 빨간 공 " + r + "개, 파란 공 " + b + "개가 들어 있다. 이 주머니에서 공 한 개를 꺼내 색을 확인하고 " + (back ? "다시 넣은 후" : "다시 넣지 않고") + " 또 한 개를 꺼낼 때, " + t, what: "확률", ans: A, den: d,
      errs: pe([other, Q(r, N), Q(rr, N * N + 1), Q(2 * rb, d), Q(r + b - 1, d), Q(rr, d + N), m === "same" ? Q(rr, d) : Q(rr + bb, d)], 0, A), s: s,
      steps: [["첫 번째에 원하는 공이 나올 확률 구하기", "전체 " + N + "개에서 꺼내요"], ["두 번째에 원하는 공이 나올 확률 구하기 (" + (back ? "다시 넣었으므로 전체 " + N + "개" : "넣지 않았으므로 전체 " + (N - 1) + "개") + ")", "확률의 곱으로 계산"], ["확률 구하기", s]] };
  }); }
  // 주사위 두 번: 방정식 ax = b의 해가 정수
  function p_eq() { return retry(function () {
    var m = pick(["div", "lin", "pt"]), l = [], t, x, y;
    if (m === "div") { for (x = 1; x <= 6; x++) for (y = 1; y <= 6; y++) if (y % x === 0) l.push("(" + x + ", " + y + ")"); t = "x에 대한 일차방정식 ax " + M + " b = 0의 해가 정수일 "; }
    else if (m === "lin") { var k = ri(2, 3), c = ri(4, 10); for (x = 1; x <= 6; x++) for (y = 1; y <= 6; y++) if (k * x + y === c) l.push("(" + x + ", " + y + ")"); t = k + "a + b = " + c + "일 "; if (l.length < 2) return null; }
    else { var px = ri(1, 3), py = ri(4, 12); for (x = 1; x <= 6; x++) for (y = 1; y <= 6; y++) if (x * px + y === py || false) l.push("(" + x + ", " + y + ")"); t = "일차함수 y = ax + b의 그래프가 점 (" + px + ", " + py + ")" + jo(String(py), "을") + " 지날 "; if (l.length < 2) return null; }
    var A = Q(l.length, 36);
    return { pre: "주사위 한 개를 두 번 던져서 첫 번째에 나온 눈의 수를 a, 두 번째에 나온 눈의 수를 b라 할 때, " + t, what: "확률", ans: A, den: 36, errs: pe([Q(l.length + 1, 36), Q(l.length - 1, 36), Q(l.length, 6), Q(36 - l.length, 36), Q(l.length, 12)], 0, A),
      s: "조건을 만족하는 (a, b): " + l.join(", ") + " → " + FR(l.length, 36),
      steps: [["조건을 식으로 정리하고 순서쌍 (a, b) 찾기", l.join(", ") + " → " + l.length + "가지"], ["확률 구하기", FR(l.length, 36)]] };
  }); }
  Object.assign(S, { p_die1: p_die1, p_two: function () { return p_two(0); }, p_two1: function () { return p_two(1); }, p_coin: function () { return p_coin(0); }, p_coin1: function () { return p_coin(1); },
    p_bag: function () { return p_bag(0); }, p_bag1: function () { return p_bag(1); }, p_card: function () { return p_card(0); }, p_card1: function () { return p_card(1); }, p_card2: function () { return p_card(2); },
    p_line: function () { return p_line(0); }, p_line1: function () { return p_line(1); }, p_rep: function () { return p_rep(1); }, p_num: function () { return p_num(1); }, p_num2: function () { return p_num(2); },
    p_comp: function () { return p_comp(0); }, p_comp1: function () { return p_comp(1); }, p_ind: function () { return p_ind(0); }, p_ind1: function () { return p_ind(1); }, p_ind2: function () { return p_ind(2); },
    p_draw: function () { return p_draw(1); }, p_draw2: function () { return p_draw(2); }, p_eq: p_eq });

  // 오답 후보 정리: 정답과 같은 값·겹치는 값은 빼기
  Object.keys(S).forEach(function (k) { var g = S[k]; S[k] = function () { var sc = g(); if (sc.errs) { var a = sc.ans; sc.errs = uniq(sc.errs.filter(function (q) { return q && isFinite(q[0]) && q[0] * a[1] !== a[0] * q[1]; }).map(function (q) { return Q(q[0], q[1]); })); } return sc; }; });

  /* ---------- 문제지(index.html)용 단원 ---------- */
  function W(sc) {
    var q = sc.wq || sc.pre + sc.what + jo(sc.what, "을") + " 구하세요.";
    var a = sc.str ? (sc.ansW || sc.ansS) : show(sc);
    return { q: q + (sc.fig ? "<br>" + figBox(sc.fig) : ""), a: a, s: sc.s, fig: true, key: q + "|" + a };
  }
  function lv(list) { return list.map(function (g) { return function () { return W(g()); }; }); }
  var UNITS = [
    { id: "case", name: "경우의 수", base: [S.k_die1, S.k_two, S.k_card, S.k_rule, S.k_coin, S.k_line, S.k_pick, S.k_num],
      pro: [[S.k_two1, S.k_card1, S.k_coin1, S.k_line1, S.k_pick1, S.k_num1, S.k_comb, S.k_pay], [S.k_card2, S.k_rule2, S.k_line2, S.k_num2, S.k_color, S.k_xy, S.k_amt, S.k_sel, S.k_pick1, S.k_pay]] },
    { id: "prob", name: "확률", base: [S.p_die1, S.p_two, S.p_coin, S.p_bag, S.p_card, S.p_line, S.p_comp, S.p_ind],
      pro: [[S.p_two1, S.p_coin1, S.p_bag1, S.p_card1, S.p_line1, S.p_rep, S.p_num, S.p_comp1, S.p_ind1, S.p_draw], [S.p_ind2, S.p_draw2, S.p_comp1, S.p_num2, S.p_rep, S.p_eq, S.p_line1, S.p_two1, S.p_card2, S.p_coin1]] }
  ];
  var units = UNITS.map(function (u) {
    var base = lv(u.base);
    return { id: u.id, grade: "중2", name: u.name, fig: true, gen: function () { return pick(base)(); }, pro: [lv(u.pro[0]), lv(u.pro[1])] };
  });
  return { S: S, units: units, show: show, figBox: figBox, jo: jo, F: F, Q: Q };
};
