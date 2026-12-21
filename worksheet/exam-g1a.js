/* 중1 모의고사 단원 (1): 소인수분해, 정수와 유리수, 문자와 식
   객관식은 [만드는 함수, 난이도(1 쉬움 · 2 보통 · 3 어려움)], 서술형도 같은 모양이에요.
   교재 문제를 옮기지 않고, 학교 시험에 자주 나오는 유형을 숫자와 상황을 바꿔 새로 만들어요. */
window.makeG1a = function (K) {
  "use strict";
  var ri = K.ri, nz = K.nz, pick = K.pick, num = K.num, poly = K.poly, gcd = K.gcd, M = K.M, Q = K.Q, qa = K.qa, qs = K.qs, qm = K.qm, qd = K.qd, qeq = K.qeq, qcmp = K.qcmp, isInt = K.isInt, qv = K.qv;
  var FE = K.FE, F = K.F, P = K.P, X = K.X, cm = K.cm, sc = K.sc, lin = K.lin, pq = K.pq, dec = K.dec, qdec = K.qdec, sup = K.sup, LT = K.LT, GT = K.GT;
  var jo = K.jo, joE = K.joE, joN = K.joN, retry = K.retry, shuffle = K.shuffle, lcm = K.lcm, factorize = K.factorize, hm = K.hm;
  var mcNum = K.mcNum, mcStr = K.mcStr, mcList = K.mcList, mcTF = K.mcTF, mcBogi = K.mcBogi, sr = K.sr, OK = K.OK, NUMS = K.NUMS, GA = K.GA;
  function ye(t) { return t + (joE(t, "이") === "이" ? "이에요" : "예요"); }
  function MODE() { return pick(["옳은", "옳지 않은"]); }
  function askTF(mode) { return mode === "옳은" ? "옳은 것은?" : "옳지 않은 것은?"; }
  function TF(q, items, mode, s0, o) { // 문장 목록 [{t, ok, w, g}] → 옳은/옳지 않은 것 고르기
    var Tr = items.filter(function (x) { return x.ok; }), Fa = items.filter(function (x) { return !x.ok; });
    return mcTF(q + askTF(mode), mode, Tr, Fa, s0 || "", o);
  }

  /* =================================================================
     소인수분해
     ================================================================= */
  function clone(f) { var g = {}; for (var k in f) g[k] = f[k]; return g; }
  function fps(f) { return Object.keys(f).map(Number).filter(function (p) { return f[p] > 0; }).sort(function (a, b) { return a - b; }); }
  function fpow(f) { return fps(f).map(function (p) { return p + (f[p] > 1 ? sup(f[p]) : ""); }).join(" × "); }
  function fval(f) { var v = 1; fps(f).forEach(function (p) { v *= Math.pow(p, f[p]); }); return v; }
  function dcount(n) { var f = factorize(n), c = 1; for (var p in f) c *= f[p] + 1; return c; }
  function dcf(f) { var c = 1; fps(f).forEach(function (p) { c *= f[p] + 1; }); return c; }
  function isPrime(n) { if (n < 2) return false; for (var p = 2; p * p <= n; p++) if (n % p === 0) return false; return true; }
  function primesOf(n) { return Object.keys(factorize(n)).map(Number); }
  // 소수 np개(2, 3, 5, 7 중), 지수 1~maxE, 값 ≤ maxV
  function randF(np, maxE, maxV, pool) {
    return retry(function () {
      var ps = shuffle(pool || [2, 3, 5, 7]).slice(0, np), f = {};
      ps.forEach(function (p) { f[p] = ri(1, maxE); });
      var v = fval(f); return v <= maxV ? f : null;
    });
  }
  function divLadder(n) { // 소수로 차례로 나누는 과정
    var out = [], m = n;
    for (var p = 2; m > 1; p++) while (m % p === 0) { out.push(m + " ÷ " + p); m /= p; }
    return out.join(", ");
  }
  function minE(f, g) { var h = {}; fps(f).forEach(function (p) { if (g[p]) h[p] = Math.min(f[p], g[p]); }); return h; }
  function maxE(f, g) { var h = clone(f); fps(g).forEach(function (p) { h[p] = Math.max(h[p] || 0, g[p]); }); return h; }

  var PRIME_TF = [
    { t: "1은 소수도 합성수도 아니다.", ok: 1, w: "1의 약수는 1개뿐이라 소수도 합성수도 아니에요.", g: "one" },
    { t: "1은 소수이다.", ok: 0, w: "1은 소수도 합성수도 아니에요.", g: "one" },
    { t: "2는 짝수이면서 소수이다.", ok: 1, w: "2의 약수는 1, 2의 2개예요.", g: "two" },
    { t: "모든 소수는 홀수이다.", ok: 0, w: "2는 짝수인 소수예요.", g: "two" },
    { t: "가장 작은 소수는 2이다.", ok: 1, w: "1은 소수가 아니므로 가장 작은 소수는 2예요.", g: "small" },
    { t: "가장 작은 소수는 1이다.", ok: 0, w: "1은 소수가 아니에요. 가장 작은 소수는 2예요.", g: "small" },
    { t: "가장 작은 합성수는 4이다.", ok: 1, w: "4의 약수는 1, 2, 4의 3개예요.", g: "comp" },
    { t: "합성수는 모두 짝수이다.", ok: 0, w: "9, 15처럼 홀수인 합성수도 있어요.", g: "comp" },
    { t: "소수의 약수는 2개이다.", ok: 1, w: "소수의 약수는 1과 자기 자신뿐이에요.", g: "div" },
    { t: "합성수의 약수는 3개 이상이다.", ok: 1, w: "합성수는 1과 자기 자신 말고도 약수가 있어요.", g: "div2" },
    { t: "자연수는 소수와 합성수로 이루어져 있다.", ok: 0, w: "1은 소수도 합성수도 아니므로 자연수는 1, 소수, 합성수로 이루어져 있어요.", g: "nat" },
    { t: "두 소수의 곱은 합성수이다.", ok: 1, w: "두 소수 p, q의 곱은 1, p, q, pq를 약수로 가지므로 합성수예요.", g: "prod" },
    { t: "두 소수의 합은 항상 짝수이다.", ok: 0, w: "2 + 3 = 5처럼 홀수가 될 수도 있어요.", g: "sum" },
    { t: "10 이하의 소수는 4개이다.", ok: 1, w: "10 이하의 소수는 2, 3, 5, 7의 4개예요.", g: "cnt" },
    { t: "20 이하의 소수는 7개이다.", ok: 0, w: "20 이하의 소수는 2, 3, 5, 7, 11, 13, 17, 19의 8개예요.", g: "cnt" }
  ];
  function p_tf() { return retry(function () {
    if (pick([0, 1])) {
      var items = shuffle(PRIME_TF).slice(0, pick([3, 4])), seen = {};
      for (var i = 0; i < items.length; i++) { if (seen[items[i].g]) return null; seen[items[i].g] = 1; }
      var t = items.filter(function (x) { return x.ok; }).length; if (!t || t === items.length) return null;
      return mcBogi("소수와 합성수에 대한 설명으로 옳은 것을 <보기>에서 모두 고른 것은?", items, "");
    }
    var mode = MODE(), num_ = randF(pick([2, 3]), 2, 300), n = fval(num_), p = fps(num_);
    var extra = [{ t: n + "의 소인수는 " + p.join(", ") + "이다.", ok: 1, w: n + " = " + fpow(num_) + "이므로 소인수는 " + ye(p.join(", ")) + ".", g: "pf" },
      { t: n + "의 소인수는 " + p.concat([pick([2, 3, 5, 7, 11].filter(function (x) { return p.indexOf(x) < 0; }))]).sort(function (a, b) { return a - b; }).join(", ") + "이다.", ok: 0, w: n + " = " + fpow(num_) + "이므로 소인수는 " + ye(p.join(", ")) + ".", g: "pf" }];
    return TF("다음 중 소수와 합성수에 대한 설명으로 ", PRIME_TF.concat(extra), mode, "", { wide: 1 });
  }); }
  function p_count() { return retry(function () {
    var pool = [1, 2, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23, 25, 27, 29, 31, 33, 37, 39, 41, 43, 47, 49, 51, 53, 57, 59, 61, 63, 67, 69, 71, 73, 77, 79, 83, 87, 89, 91, 93, 97];
    var list = shuffle(pool).slice(0, 8);
    if (pick([0, 1]) && list.indexOf(1) < 0) list[0] = 1;
    if (pick([0, 1]) && list.indexOf(2) < 0) list[1] = 2;
    list.sort(function (a, b) { return a - b; });
    var pr = list.filter(isPrime), odd = list.filter(function (x) { return x % 2 && x > 1; }).length, c = pr.length;
    if (c < 2 || c > 6) return null;
    var tricky = list.filter(function (x) { return !isPrime(x) && x % 2 && x > 1; });
    if (tricky.length < 2) return null;
    return mcNum("다음 수 중 소수의 개수는?<br>" + X(list.join(", ")), c, [c + (list.indexOf(1) >= 0 ? 1 : 2), odd, c - 1, c + tricky.length],
      "소수는 " + pr.join(", ") + "의 " + c + "개예요. " + tricky.map(function (x) { return x + " = " + K.factStr(x); }).join(", ") + joE(String(tricky[tricky.length - 1]), "은") + " 합성수" + (list.indexOf(1) >= 0 ? ", 1은 소수가 아니에요." : "예요."), { ok: OK.nat, u: "개" });
  }); }
  function p_pow() { return retry(function () {
    var mode = MODE(), a = pick([2, 3, 5, 7]), b = pick([2, 3, 5, 7].filter(function (x) { return x !== a; })), m = ri(2, 4), n = ri(2, 3), k = ri(3, 5), c = pick([2, 3, 5]);
    var rep = function (x, t) { return Array(t + 1).join(x + " × ").slice(0, -3); };
    var items = [
      { t: X(rep(a, m) + " × " + rep(b, n) + " = " + a + sup(m) + " × " + b + sup(n)), ok: 1, w: "", g: 1 },
      { t: X(rep(c, k) + " = " + c + sup(k)), ok: 1, w: "", g: 2 },
      { t: X(rep(FE(1, a), n) + " = (" + FE(1, a) + ")" + sup(n)), ok: 1, w: "", g: 3 },
      { t: X(Array(k + 1).join(c + " + ").slice(0, -3) + " = " + c + sup(k)), ok: 0, w: X(Array(k + 1).join(c + " + ").slice(0, -3) + " = " + c + " × " + k), g: 4 },
      { t: X(c + sup(k) + " = " + c * k), ok: 0, w: X(c + sup(k) + " = " + Math.pow(c, k)), g: 5 },
      { t: X(rep(a, m) + " = " + m + sup(a)), ok: 0, w: X(rep(a, m) + " = " + a + sup(m)), g: 6 },
      { t: X(rep(a, m) + " × " + rep(b, n) + " = " + a + sup(m) + " + " + b + sup(n)), ok: 0, w: X(rep(a, m) + " × " + rep(b, n) + " = " + a + sup(m) + " × " + b + sup(n)), g: 7 },
      { t: X(rep(FE(1, a), n) + " = " + FE(n, a)), ok: 0, w: X(rep(FE(1, a), n) + " = (" + FE(1, a) + ")" + sup(n) + " = " + FE(1, Math.pow(a, n))), g: 8 },
      { t: X(rep(b, n) + " = " + b + sup(n)), ok: 1, w: "", g: 9 }
    ];
    if (m === a || Math.pow(m, a) === Math.pow(a, m) || c * k === Math.pow(c, k) || n === 1) return null;
    return TF("다음 중 거듭제곱을 사용하여 나타낸 것으로 ", items, mode, "같은 수를 여러 번 곱한 것만 거듭제곱으로 나타내요.");
  }); }
  function stoppedEarly(f) { // 소인수분해를 끝까지 하지 않은 모양 (값은 같아요)
    var ps = fps(f), ones = ps.filter(function (p) { return f[p] === 1; });
    if (ones.length >= 2) { var p = ones[ones.length - 1], q = ones[ones.length - 2], g = clone(f); delete g[p]; delete g[q]; var r = fpow(g); return (r ? r + " × " : "") + p * q; }
    var big = ps.filter(function (p) { return f[p] >= 2; }); if (!big.length) return null;
    var pp = big[big.length - 1], h = clone(f); h[pp] -= 2; var r2 = fpow(h); return (r2 ? r2 + " × " : "") + pp * pp;
  }
  function p_factor() { return retry(function () {
    var f = randF(pick([2, 3, 3]), 3, 900), n = fval(f), ps = fps(f); if (n < 40 || ps.every(function (p) { return f[p] === 1; })) return null;
    var ws = [];
    ps.forEach(function (p) { var g = clone(f); g[p]++; ws.push(fpow(g)); if (f[p] > 1) { g = clone(f); g[p]--; ws.push(fpow(g)); } });
    var se = stoppedEarly(f); if (se) ws.unshift(se);
    if (ps.length >= 2 && f[ps[0]] !== f[ps[1]]) { var sw = clone(f); sw[ps[0]] = f[ps[1]]; sw[ps[1]] = f[ps[0]]; ws.splice(1, 0, fpow(sw)); }
    return mcStr(n + joE(String(n), "을") + " 소인수분해 하면?", X(fpow(f)), ws.map(X), divLadder(n) + " → " + n + " = " + fpow(f));
  }); }
  function p_pfs() { return retry(function () {
    var f = randF(pick([2, 3, 3]), 3, 900), n = fval(f), ps = fps(f); if (n < 30 || ps.every(function (p) { return f[p] === 1; })) return null;
    var other = pick([2, 3, 5, 7, 11].filter(function (x) { return ps.indexOf(x) < 0; }));
    var ws = ["1, " + ps.join(", "), fps(f).map(function (p) { return p + (f[p] > 1 ? sup(f[p]) : ""); }).join(", "), ps.slice(0, -1).join(", ") || String(n), ps.concat([other]).sort(function (a, b) { return a - b; }).join(", ")];
    if (ps.length >= 2) ws.push(ps.slice(0, -2).concat([ps[ps.length - 2] * ps[ps.length - 1]]).join(", "));
    return mcStr(n + "의 소인수를 모두 구하면?", ps.join(", "), ws, n + " = " + fpow(f) + "이므로 소인수는 " + ye(ps.join(", ")) + ". (소인수는 소수인 인수예요. 1과 거듭제곱은 쓰지 않아요.)");
  }); }
  function p_isdiv() { return retry(function () {
    var f = randF(3, 3, 3000), ps = fps(f), mode = MODE(), Tr = [], Fa = [], seen = {};
    if (ps.some(function (p) { return f[p] < 1; })) return null;
    for (var k = 0; k < 30 && (Tr.length < 6 || Fa.length < 6); k++) {
      var g = {}; ps.forEach(function (p) { g[p] = ri(0, f[p]); });
      var ok = pick([0, 1]);
      if (!ok) { var p = pick(ps); if (pick([0, 1])) g[p] = f[p] + 1; else { var o = pick([7, 11, 13].filter(function (x) { return ps.indexOf(x) < 0; })); g[o] = 1; } }
      if (!fps(g).length) continue;
      var v = fval(g), key = v; if (seen[key]) continue; seen[key] = 1;
      var show = pick([0, 1]) && v < 400 ? String(v) : fpow(g), isD = fval(f) % v === 0;
      (isD ? Tr : Fa).push({ t: X(show), w: X(show) + (show === String(v) && fpow(g) !== show ? " = " + fpow(g) : "") + (isD ? " → 약수예요." : " → 약수가 아니에요.") });
    }
    if (Tr.length < 4 || Fa.length < 4) return null;
    return mcTF("다음 중 " + X(fpow(f)) + "의 약수" + (mode === "옳은" ? "인 것은?" : "가 아닌 것은?"), mode, Tr, Fa, "약수는 소인수의 지수가 " + X(fpow(f)) + "의 지수보다 크지 않고, 다른 소인수가 없어야 해요.", { all: true });
  }); }
  function p_dcount() { return retry(function () {
    var numeric = pick([0, 1]), f = randF(pick([2, 3]), numeric ? 3 : 4, numeric ? 600 : 100000, numeric ? [2, 3, 5, 7] : [2, 3, 5, 7, 11]), n = fval(f), ps = fps(f);
    var ans = dcf(f), prodE = ps.reduce(function (a, p) { return a * f[p]; }, 1), sumE = ps.reduce(function (a, p) { return a + f[p]; }, 0);
    if (numeric && n < 60) return null;
    return mcNum((numeric ? n : X(fpow(f))) + "의 약수의 개수는?", ans, [prodE, sumE + 1, sumE + ps.length, ans - 1, ans + 1],
      (numeric ? n + " = " + fpow(f) + "이므로 " : "") + "약수의 개수는 " + ps.map(function (p) { return "(" + f[p] + " + 1)"; }).join(" × ") + " = " + ans + "(개)", { ok: OK.nat, u: "개" });
  }); }
  function p_dcountX() { return retry(function () {
    var f = randF(2, 3, 100000), ps = fps(f), p = pick(ps), q = ps[0] === p ? ps[1] : ps[0], a = f[p], b = f[q], n = (a + 1) * (b + 1);
    var w1 = n / (b + 1), w2 = n % b === 0 ? n / b - 1 : null, w3 = n % b === 0 ? n / b : null;
    return mcNum(X(p + "<sup>a</sup> × " + q + (b > 1 ? sup(b) : "")) + "의 약수의 개수가 " + n + "개일 때, 자연수 a의 값은?", a, [w1, w2, w3, a + 2].filter(function (z) { return z; }),
      "약수의 개수는 (a + 1) × " + (b + 1) + " = " + n + " → a + 1 = " + (n / (b + 1)) + " → a = " + a, { ok: OK.nat });
  }); }
  function p_square() { return retry(function () {
    var f = randF(3, 4, 2000), ps = fps(f), odd = ps.filter(function (p) { return f[p] % 2; }), n = fval(f);
    if (!odd.length || odd.length === ps.length && pick([0, 1])) return null;
    var a = odd.reduce(function (x, p) { return x * p; }, 1), div = pick([0, 1]);
    if (a === n) return null;
    var errs = [ps.reduce(function (x, p) { return x * p; }, 1), odd[0], a * 4, odd.length > 1 ? odd[odd.length - 1] : a * 9, n / a];
    return mcNum((div ? n + jo(n, "을") + " 자연수 a로 나누어" : n + "에 자연수 a를 곱하여") + " 어떤 자연수의 제곱이 되게 하려고 한다. 이때 가장 작은 a의 값은?", a, errs,
      n + " = " + fpow(f) + "에서 지수가 홀수인 소인수 " + odd.join(", ") + jo(odd[odd.length - 1], "을") + " 한 번씩 " + (div ? "나누면" : "곱하면") + " 모든 지수가 짝수가 돼요. → a = " + odd.join(" × ") + (odd.length > 1 ? " = " + a : ""), { ok: OK.nat });
  }); }
  function p_squareB() { return retry(function () {
    var f = randF(pick([2, 3]), 3, 600), ps = fps(f), odd = ps.filter(function (p) { return f[p] % 2; }), n = fval(f);
    if (!odd.length) return null;
    var a = odd.reduce(function (x, p) { return x * p; }, 1), b = Math.round(Math.sqrt(n * a));
    if (b * b !== n * a) return null;
    return mcNum(n + " × a = b² 을 만족하는 가장 작은 자연수 a와 그때의 자연수 b에 대하여 a + b의 값은?", a + b, [a + n * a, a + b * 2, b, a * b > 500 ? b + 1 : a * b, a + b - 1],
      n + " = " + fpow(f) + "이므로 a = " + a + ", " + n + " × " + a + " = " + n * a + " = " + b + "² → b = " + b + " → a + b = " + (a + b), { ok: OK.nat });
  }); }
  function gcdPair() {
    return retry(function () {
      var ps = shuffle([2, 3, 5, 7]).slice(0, 3), f = {}, g = {};
      ps.forEach(function (p, i) { f[p] = ri(i === 2 ? 0 : 1, 3); g[p] = ri(i === 2 ? 0 : 1, 3); });
      if (fval(f) > 3000 || fval(g) > 3000 || fval(f) === fval(g)) return null;
      var m = minE(f, g), x = maxE(f, g); if (!fps(m).length || fpow(m) === fpow(f) || fpow(m) === fpow(g)) return null;
      if (fps(f).length < 2 || fps(g).length < 2) return null;
      return { f: f, g: g, m: m, x: x };
    });
  }
  function p_gcdF() { return retry(function () {
    var D = gcdPair(), isG = pick([0, 1]), right = isG ? D.m : D.x, ws = [isG ? D.x : D.m];
    // 흔한 실수: 공통이 아닌 소인수까지 넣기, 지수를 거꾸로 고르기
    var all = clone(D.m); fps(D.x).forEach(function (p) { if (!all[p]) all[p] = Math.min(D.f[p] || 9, D.g[p] || 9); }); ws.push(all);
    var cm_ = {}; fps(D.m).forEach(function (p) { cm_[p] = D.x[p]; }); ws.push(cm_);
    var w4 = clone(right); var p0 = fps(right)[0]; w4[p0] = right[p0] + 1; ws.push(w4);
    var w5 = clone(right); var p1 = fps(right).slice(-1)[0]; if (w5[p1] > 1) w5[p1]--; else w5[p1]++; ws.push(w5);
    return mcStr("두 수 " + X(fpow(D.f)) + ", " + X(fpow(D.g)) + "의 " + (isG ? "최대공약수" : "최소공배수") + "는?", X(fpow(right)), ws.map(function (h) { return X(fpow(h)); }),
      isG ? "공통인 소인수 " + fps(D.m).join(", ") + "에서 지수가 작은 것을 골라 곱해요. → " + fpow(D.m) : "모든 소인수에서 지수가 큰 것을 골라 곱해요. → " + fpow(D.x));
  }); }
  function gcd3(a, b, c) { return gcd(gcd(a, b), c); }
  function p_gcdN() { return retry(function () {
    var three = pick([0, 1]), G = pick([2, 3, 4, 6, 6, 12]), us = shuffle([2, 3, 5, 7, 4, 9]).slice(0, three ? 3 : 2), isG = pick([0, 1]);
    var nums = us.map(function (u) { return G * u; }); if (gcd3(nums[0], nums[1], nums[2] || 0) !== G) return null;
    var L = nums.reduce(function (a, b) { return lcm(a, b); }), ans = isG ? G : L;
    if (L > 2000) return null;
    var errs = isG ? [L, G * 2, G / 2, nums.length === 3 ? gcd(nums[0], nums[1]) : G * 3] : [G, L * 2, L / 2, nums.length === 3 ? lcm(nums[0], nums[1]) : nums[0] * nums[1]];
    return mcNum((three ? "세" : "두") + " 수 " + nums.join(", ") + "의 " + (isG ? "최대공약수" : "최소공배수") + "는?", ans, errs,
      nums.map(function (n) { return n + " = " + K.factStr(n); }).join(", ") + " → " + (isG ? "최대공약수" : "최소공배수") + " " + (ans > 1 ? K.factStr(ans) + " = " : "") + ans, { ok: OK.nat });
  }); }
  function p_common() { return retry(function () {
    var D = gcdPair(), a = fval(D.f), b = fval(D.g), G = fval(D.m), L = fval(D.x), kind = pick([0, 1]);
    if (kind === 0) {
      var c = dcf(D.m);
      return mcNum("두 수 " + X(fpow(D.f)) + ", " + X(fpow(D.g)) + "의 공약수의 개수는?", c, [c - 1, c + 1, fps(D.m).length, dcf(D.x), Math.min(dcf(D.f), dcf(D.g))],
        "공약수는 최대공약수 " + fpow(D.m) + "의 약수이므로 " + fps(D.m).map(function (p) { return "(" + D.m[p] + " + 1)"; }).join(" × ") + " = " + c + "(개)", { ok: OK.nat, u: "개" });
    }
    var lim = pick([500, 1000, 2000]); if (L > lim / 2) return null;
    var c2 = Math.floor(lim / L);
    return mcNum("두 수 " + a + ", " + b + "의 공배수 중 " + lim + " 이하인 수의 개수는?", c2, [Math.floor(lim / G), Math.floor(lim / (a * b)) || c2 + 2, c2 + 1, c2 - 1],
      "공배수는 최소공배수 " + L + "의 배수예요. " + lim + " ÷ " + L + " = " + Math.floor(lim / L) + " … " + lim % L + " → " + c2 + "개", { ok: OK.nat, u: "개" });
  }); }
  function p_GL() { return retry(function () {
    var G = ri(2, 15), m = ri(1, 9), n = ri(2, 11); if (gcd(m, n) !== 1 || m === n) return null;
    var A = G * m, B = G * n, L = G * m * n; if (A === B || L > 600) return null;
    return mcNum("두 자연수 " + A + ", B의 최대공약수가 " + G + ", 최소공배수가 " + L + "일 때, B의 값은?", B, [L / G, L - A, G * L / B === A ? L / A : B + G, B * 2, B + G],
      "(두 수의 곱) = (최대공약수) × (최소공배수)이므로 " + A + " × B = " + G + " × " + L + " → B = " + B, { ok: OK.nat });
  }); }
  function p_expo() { return retry(function () {
    var a1 = ri(1, 4), a2 = ri(1, 4), b1 = ri(1, 3), b2 = ri(1, 3), c = ri(1, 2); if (a1 === a2 || b1 === b2) return null;
    // A = 2^a × 3^b1 × 5^c, B = 2^a2 × 3^b × 7 → 최대공약수, 최소공배수에서 a, b 찾기 (a = a1, b = b2)
    var gT = "2" + (Math.min(a1, a2) > 1 ? sup(Math.min(a1, a2)) : "") + " × 3" + (Math.min(b1, b2) > 1 ? sup(Math.min(b1, b2)) : "");
    var lT = "2" + (Math.max(a1, a2) > 1 ? sup(Math.max(a1, a2)) : "") + " × 3" + (Math.max(b1, b2) > 1 ? sup(Math.max(b1, b2)) : "") + " × 5" + (c > 1 ? sup(c) : "") + " × 7";
    // a는 최대공약수와 최소공배수 중 a2가 아닌 쪽에서 정해져요
    var a = a1, b = b2, ans = a + b;
    return mcNum("두 수 " + X("2<sup>a</sup> × 3" + (b1 > 1 ? sup(b1) : "") + " × 5" + (c > 1 ? sup(c) : "")) + ", " + X("2" + (a2 > 1 ? sup(a2) : "") + " × 3<sup>b</sup> × 7") + "의 최대공약수가 " + X(gT) + ", 최소공배수가 " + X(lT) + "일 때, 자연수 a, b에 대하여 a + b의 값은?", ans,
      [a2 + b1, Math.min(a1, a2) + Math.min(b1, b2), Math.max(a1, a2) + Math.max(b1, b2), ans + 1, ans - 1],
      "2의 지수: 최대공약수 " + Math.min(a1, a2) + ", 최소공배수 " + Math.max(a1, a2) + "이고 다른 수의 지수가 " + a2 + "이므로 a = " + a + ". 3의 지수: 최대공약수 " + Math.min(b1, b2) + ", 최소공배수 " + Math.max(b1, b2) + "이고 다른 수의 지수가 " + b1 + "이므로 b = " + b + " → a + b = " + ans, { ok: OK.nat });
  }); }
  function p_frac() { return retry(function () {
    var d1 = ri(4, 18), d2 = ri(4, 18), n1 = ri(5, 40), n2 = ri(5, 40);
    if (gcd(n1, d1) !== 1 || gcd(n2, d2) !== 1 || d1 === d2 || n1 === n2) return null;
    var A = Q(lcm(d1, d2), gcd(n1, n2)); if (gcd(n1, n2) === 1 || lcm(d1, d2) > 150) return null;
    var errs = [Q(gcd(d1, d2), lcm(n1, n2)), Q(lcm(d1, d2), lcm(n1, n2)), Q(gcd(d1, d2), gcd(n1, n2)), Q(d1 * d2, gcd(n1, n2)), Q(lcm(d1, d2), 1)];
    return mcNum("두 분수 " + X(FE(n1, d1)) + ", " + X(FE(n2, d2)) + "의 어느 것에 곱하여도 그 결과가 자연수가 되는 분수 중 가장 작은 기약분수는?", A, errs,
      "곱하는 분수의 분자는 " + d1 + ", " + d2 + "의 공배수, 분모는 " + n1 + ", " + n2 + "의 공약수여야 해요. 가장 작으려면 분자는 최소공배수 " + lcm(d1, d2) + ", 분모는 최대공약수 " + gcd(n1, n2) + " → " + F(A), { ok: OK.pos, noNear: true });
  }); }
  function p_rem() { return retry(function () {
    var G = ri(6, 30), r1 = ri(1, G - 1), r2 = ri(0, G - 1), u = ri(2, 9), v = ri(2, 9); if (gcd(u, v) !== 1 || u === v) return null;
    var A = G * u + r1, B = G * v + r2; if (A > 300 || B > 300 || r1 === r2) return null;
    var errs = [gcd(A, B), gcd(A + r1, B + r2), Math.floor(G / 2), G + Math.max(r1, r2), gcd(A - r2, B - r1)].filter(function (z) { return z > 1 && z !== G; });
    return mcNum("어떤 자연수로 " + A + jo(A, "을") + " 나누면 " + r1 + jo(r1, "이") + " 남고, " + B + jo(B, "을") + " 나누면 " + (r2 ? r2 + jo(r2, "이") + " 남는다" : "나누어떨어진다") + ". 이러한 자연수 중 가장 큰 수는?", G, errs,
      "구하는 수는 " + A + " " + M + " " + r1 + " = " + (A - r1) + ", " + B + (r2 ? " " + M + " " + r2 + " = " + (B - r2) : "") + "의 공약수 중 " + Math.max(r1, r2) + "보다 큰 수예요. 최대공약수는 " + G, { ok: OK.nat });
  }); }
  function pw_share() { return retry(function () {
    var G = ri(4, 18), u = ri(2, 7), v = ri(2, 7), w = pick([0, ri(2, 7)]); if (gcd(gcd(u, v), w || u) !== 1 || u === v || w === u || w === v) return null;
    var items = [["사과", "개", u], ["귤", "개", v]]; if (w) items.push(["사탕", "개", w]);
    var ask = pick([-1, 0, 1]), ans = ask < 0 ? G : items[ask][2], unit = ask < 0 ? "명" : "개";
    var txt = items.map(function (it) { return it[0] + " " + G * it[2] + it[1]; }).join(", ");
    var errs = ask < 0 ? [G / gcd(G, 2) === G ? G * 2 : G / 2, G * 2, items[0][2], items[1][2], lcm(G * u, G * v) > 300 ? G + 1 : lcm(G * u, G * v)] : [G, ans + 1, ans - 1, items[1 - ask][2], ans * 2];
    return mcNum(txt + joE(items[items.length - 1][1], "을") + " 될 수 있는 대로 많은 학생에게 남김없이 똑같이 나누어 주려고 한다. " + (ask < 0 ? "나누어 줄 수 있는 학생은 몇 명인가?" : "한 학생이 받는 " + joN(items[ask][0], "은") + " 몇 개인가?"), ans, errs,
      "학생 수는 " + items.map(function (it) { return G * it[2]; }).join(", ") + "의 최대공약수인 " + G + "명" + (ask < 0 ? "" : " → 한 학생이 받는 " + joN(items[ask][0], "은") + " " + G * items[ask][2] + " ÷ " + G + " = " + ans + "개"), { ok: OK.nat, u: unit });
  }); }
  function pw_tile() { return retry(function () {
    var G = pick([6, 8, 9, 10, 12, 15, 16, 18, 20, 24, 30]), u = ri(2, 7), v = ri(2, 7); if (gcd(u, v) !== 1 || u === v) return null;
    var a = G * u, b = G * v, kind = pick([0, 1, 2]);
    if (kind === 0) return mcNum("가로의 길이가 " + a + " cm, 세로의 길이가 " + b + " cm인 직사각형 모양의 벽에 크기가 같은 정사각형 모양의 타일을 빈틈없이 붙이려고 한다. 타일을 가능한 한 크게 할 때, 필요한 타일은 몇 장인가?", u * v, [u + v, G, (u + 1) * (v + 1), u * v * 2, 2 * (u + v)],
      "타일의 한 변의 길이는 " + a + ", " + b + "의 최대공약수인 " + G + " cm → 가로 " + u + "장, 세로 " + v + "장 → " + u + " × " + v + " = " + u * v + "(장)", { ok: OK.nat, u: "장" });
    if (kind === 1) { var n = 2 * (u + v); return mcNum("가로의 길이가 " + a + " m, 세로의 길이가 " + b + " m인 직사각형 모양의 땅의 둘레에 같은 간격으로 나무를 심으려고 한다. 네 모퉁이에는 반드시 나무를 심고, 나무 사이의 간격은 가능한 한 넓게 할 때, 필요한 나무는 몇 그루인가?", n, [n + 4, n - 4 > 0 ? n - 4 : n + 2, u + v, n + 1, u * v],
      "간격은 " + a + ", " + b + "의 최대공약수인 " + G + " m → 둘레 " + 2 * (a + b) + " m를 " + G + " m 간격으로 나누면 " + 2 * (a + b) + " ÷ " + G + " = " + n + "(그루) (둘레를 한 바퀴 돌면 처음 나무로 돌아오므로 간격의 수와 나무의 수가 같아요.)", { ok: OK.nat, u: "그루" }); }
    var w = ri(2, 6); if (gcd(gcd(u, v), w) !== 1 || w === u || w === v) return null;
    return mcNum("가로, 세로, 높이가 각각 " + a + " cm, " + b + " cm, " + G * w + " cm인 직육면체 모양의 나무 토막을 남는 부분 없이 크기가 같은 가장 큰 정육면체 모양으로 자르려고 한다. 정육면체는 모두 몇 개인가?", u * v * w, [u + v + w, G, u * v * w * 2, (u * v + v * w + w * u) * 2],
      "정육면체의 한 모서리의 길이는 " + a + ", " + b + ", " + G * w + "의 최대공약수인 " + G + " cm → " + u + " × " + v + " × " + w + " = " + u * v * w + "(개)", { ok: OK.nat, u: "개" });
  }); }
  function timeOf(min) { var h = Math.floor(min / 60), m = min % 60; return (h < 12 ? "오전 " + h : "오후 " + (h === 12 ? 12 : h - 12)) + "시" + (m ? " " + m + "분" : ""); }
  function pw_bus() { return retry(function () {
    var a = ri(6, 25), b = ri(6, 25); if (a === b) return null; var L = lcm(a, b); if (L < 30 || L > 150) return null;
    var st = 60 * pick([6, 7, 8, 9]) + pick([0, 0, 30]);
    var errs = [st + a * b, st + gcd(a, b), st + a + b, st + 2 * L, st + L / gcd(a, b) * (gcd(a, b) > 1 ? 1 : 2)].filter(function (z) { return z !== st + L && z < 60 * 22; });
    return mcNum("어느 버스 정류장에서 A 버스는 " + a + "분마다, B 버스는 " + b + "분마다 출발한다. " + timeOf(st) + "에 두 버스가 동시에 출발하였을 때, 처음으로 다시 두 버스가 동시에 출발하는 시각은?", st + L, errs,
      a + ", " + b + "의 최소공배수는 " + L + "이므로 " + L + "분(" + hm(L) + ") 후 → " + timeOf(st + L), { ok: OK.nat, fmt: function (v) { return timeOf(v[0]); }, near: function (A) { return [Q(A[0] + 5), Q(A[0] - 5), Q(A[0] + 10), Q(A[0] - 10)]; } });
  }); }
  function pw_gear() { return retry(function () {
    var a = ri(12, 48), b = ri(12, 48); if (a === b || a % b === 0 || b % a === 0) return null; var L = lcm(a, b); if (L === a * b || L > 400) return null;
    var askA = pick([0, 1]), ans = askA ? L / a : L / b;
    return mcNum("톱니의 수가 각각 " + a + "개, " + b + "개인 두 톱니바퀴 A, B가 서로 맞물려 돌고 있다. 처음 맞물렸던 톱니가 다시 처음으로 맞물리는 것은 톱니바퀴 " + (askA ? "A" : "B") + "가 몇 바퀴 회전한 후인가?", ans, [askA ? L / b : L / a, gcd(a, b), L / gcd(a, b) > 50 ? ans + 1 : L / gcd(a, b), ans * 2, ans + 1],
      "맞물린 톱니의 수는 " + a + ", " + b + "의 최소공배수인 " + L + "개 → " + (askA ? "A" : "B") + ": " + L + " ÷ " + (askA ? a : b) + " = " + ans + "(바퀴)", { ok: OK.nat, u: "바퀴" });
  }); }
  function pw_cube() { return retry(function () {
    var a = pick([4, 6, 8, 9, 10, 12, 15]), b = pick([4, 6, 8, 9, 10, 12, 15]), c = pick([2, 3, 4, 5, 6]); if (a === b || b === c || a === c) return null;
    var L = lcm(lcm(a, b), c); if (L > 60) return null; var n = (L / a) * (L / b) * (L / c);
    return mcNum("가로, 세로, 높이가 각각 " + a + " cm, " + b + " cm, " + c + " cm인 직육면체 모양의 벽돌을 같은 방향으로 빈틈없이 쌓아서 가장 작은 정육면체를 만들려고 한다. 필요한 벽돌은 몇 개인가?", n, [L, L / a + L / b + L / c, n * 2, n / 2 === Math.floor(n / 2) ? n / 2 : n + 1],
      "정육면체의 한 모서리의 길이는 " + a + ", " + b + ", " + c + "의 최소공배수인 " + L + " cm → " + (L / a) + " × " + (L / b) + " × " + (L / c) + " = " + n + "(개)", { ok: OK.nat, u: "개" });
  }); }
  // 서술형
  function ps_square() { return retry(function () {
    var f = randF(3, 4, 3000), ps = fps(f), odd = ps.filter(function (p) { return f[p] % 2; }), n = fval(f);
    if (!odd.length || odd.length === ps.length || n < 100) return null;
    var a = odd.reduce(function (x, p) { return x * p; }, 1), b = Math.round(Math.sqrt(n * a)); if (b * b !== n * a) return null;
    return sr(n + "에 가장 작은 자연수 a를 곱하여 어떤 자연수 b의 제곱이 되게 하려고 한다. a, b의 값을 각각 구하는 과정을 쓰고 답을 구하세요.", [
      [n + jo(n, "을") + " 소인수분해 한 경우", divLadder(n) + " → " + n + " = " + fpow(f), 2],
      ["a의 값을 구한 경우", "모든 소인수의 지수가 짝수가 되도록 지수가 홀수인 " + odd.join(", ") + jo(odd[odd.length - 1], "을") + " 곱해야 하므로 a = " + a, 2],
      ["b의 값을 구한 경우", n + " × " + a + " = " + n * a + " = " + b + "²이므로 b = " + b, 2]
    ], "a = " + a + ", b = " + b);
  }); }
  function ps_share() { return retry(function () {
    var G = ri(4, 16), u = ri(2, 7), v = ri(2, 7), w = ri(2, 7); if (gcd(gcd(u, v), w) !== 1 || u === v || v === w || u === w) return null;
    var r = [ri(1, 3), ri(1, 3), 0];
    return sr("연필 " + (G * u + r[0]) + "자루, 공책 " + (G * v - r[1]) + "권, 지우개 " + G * w + "개를 될 수 있는 대로 많은 학생에게 똑같이 나누어 주려고 하였더니 연필은 " + r[0] + "자루가 남고, 공책은 " + r[1] + "권이 부족하였으며, 지우개는 남김없이 나누어 줄 수 있었다. 학생 수를 구하는 과정을 쓰고 답을 구하세요.", [
      ["나누어 준 개수를 구한 경우", "연필은 " + (G * u + r[0]) + " " + M + " " + r[0] + " = " + G * u + "(자루), 공책은 " + (G * v - r[1]) + " + " + r[1] + " = " + G * v + "(권), 지우개는 " + G * w + "개를 똑같이 나누어 줄 수 있어요.", 2],
      ["최대공약수를 이용해야 함을 안 경우", "학생 수는 " + G * u + ", " + G * v + ", " + G * w + "의 공약수 중 가장 큰 수(최대공약수)예요.", 2],
      ["학생 수를 구한 경우", G * u + " = " + K.factStr(G * u) + ", " + G * v + " = " + K.factStr(G * v) + ", " + G * w + " = " + K.factStr(G * w) + " → 최대공약수 " + G + " → " + G + "명", 2]
    ], G + "명");
  }); }
  function ps_gear() { return retry(function () {
    var a = ri(14, 45), b = ri(14, 45); if (a === b) return null; var L = lcm(a, b); if (L === a * b || L > 360) return null;
    return sr("톱니의 수가 각각 " + a + "개, " + b + "개인 두 톱니바퀴 A, B가 서로 맞물려 돌고 있다. 처음 맞물렸던 톱니가 다시 처음으로 맞물리는 것은 두 톱니바퀴 A, B가 각각 몇 바퀴 회전한 후인지 구하는 과정을 쓰고 답을 구하세요.", [
      ["최소공배수를 이용해야 함을 안 경우", "다시 처음 톱니끼리 맞물릴 때까지 맞물린 톱니의 수는 " + a + "의 배수이면서 " + b + "의 배수인 수 중 가장 작은 수(최소공배수)예요.", 2],
      ["최소공배수를 구한 경우", a + " = " + K.factStr(a) + ", " + b + " = " + K.factStr(b) + " → 최소공배수 " + L, 2],
      ["각각의 회전 수를 구한 경우", "A: " + L + " ÷ " + a + " = " + L / a + "(바퀴), B: " + L + " ÷ " + b + " = " + L / b + "(바퀴)", 2]
    ], "A " + L / a + "바퀴, B " + L / b + "바퀴");
  }); }
  function ps_GL() { return retry(function () {
    var G = ri(3, 15), L0 = null, pairs = [];
    var mn = ri(6, 30); // m × n
    for (var m = 1; m <= mn; m++) if (mn % m === 0) { var n = mn / m; if (m < n && gcd(m, n) === 1 && G * m >= 10 && G * n <= 99) pairs.push([m, n]); }
    if (pairs.length !== 1) return null;
    var m_ = pairs[0][0], n_ = pairs[0][1], A = G * m_, B = G * n_, L = G * mn;
    return sr("두 자리 자연수 A, B (A < B)의 최대공약수가 " + G + "이고 최소공배수가 " + L + "일 때, A, B의 값을 각각 구하는 과정을 쓰고 답을 구하세요.", [
      ["A, B를 최대공약수를 이용해 나타낸 경우", "A = " + G + " × a, B = " + G + " × b (a, b는 서로소, a < b)라 하면 최소공배수는 " + G + " × a × b = " + L + " → a × b = " + mn, 2],
      ["조건에 맞는 a, b를 찾은 경우", "a × b = " + mn + "이고 서로소이며 A, B가 두 자리 수가 되는 경우는 a = " + m_ + ", b = " + n_ + "뿐이에요.", 3],
      ["A, B를 구한 경우", "A = " + G + " × " + m_ + " = " + A + ", B = " + G + " × " + n_ + " = " + B, 1]
    ], "A = " + A + ", B = " + B);
  }); }
  function ps_rem() { return retry(function () {
    var G = ri(6, 24), r1 = ri(1, 5), r2 = ri(1, 5), r3 = ri(0, 5), u = ri(2, 9), v = ri(2, 9), w = ri(2, 9);
    if (gcd(gcd(u, v), w) !== 1 || Math.max(r1, r2, r3) >= G || u === v || v === w) return null;
    var A = G * u + r1, B = G * v - r2, C = G * w + r3; if (Math.max(A, B, C) > 300) return null;
    return sr("어떤 자연수로 " + A + jo(A, "을") + " 나누면 " + r1 + jo(r1, "이") + " 남고, " + B + jo(B, "을") + " 나누면 " + r2 + jo(r2, "이") + " 부족하며, " + C + jo(C, "을") + " 나누면 " + (r3 ? r3 + jo(r3, "이") + " 남는다" : "나누어떨어진다") + ". 이러한 자연수 중 가장 큰 수를 구하는 과정을 쓰고 답을 구하세요.", [
      ["나누어떨어지는 세 수를 구한 경우", A + " " + M + " " + r1 + " = " + (A - r1) + ", " + B + " + " + r2 + " = " + (B + r2) + ", " + C + (r3 ? " " + M + " " + r3 + " = " + (C - r3) : "") + jo(C - r3, "은") + " 모두 구하는 수로 나누어떨어져요.", 2],
      ["최대공약수를 구한 경우", (A - r1) + " = " + K.factStr(A - r1) + ", " + (B + r2) + " = " + K.factStr(B + r2) + ", " + (C - r3) + " = " + K.factStr(C - r3) + " → 최대공약수 " + G, 3],
      ["답을 구한 경우", "나머지 " + Math.max(r1, r3) + "보다 크므로 조건에 맞아요. → " + G, 1]
    ], String(G));
  }); }
  function ps_cube() { return retry(function () {
    var a = pick([4, 6, 8, 9, 10, 12, 15]), b = pick([4, 6, 8, 9, 10, 12, 15]), c = pick([2, 3, 4, 5, 6]); if (a === b || b === c || a === c) return null;
    var L = lcm(lcm(a, b), c); if (L > 60) return null; var n = (L / a) * (L / b) * (L / c);
    return sr("가로, 세로, 높이가 각각 " + a + " cm, " + b + " cm, " + c + " cm인 직육면체 모양의 벽돌을 같은 방향으로 빈틈없이 쌓아서 가장 작은 정육면체를 만들려고 한다. 정육면체의 한 모서리의 길이와 필요한 벽돌의 개수를 구하는 과정을 쓰고 답을 구하세요.", [
      ["최소공배수를 이용해야 함을 안 경우", "정육면체의 한 모서리의 길이는 " + a + ", " + b + ", " + c + "의 공배수 중 가장 작은 수예요.", 2],
      ["한 모서리의 길이를 구한 경우", a + ", " + b + ", " + c + "의 최소공배수는 " + L + " → " + L + " cm", 2],
      ["벽돌의 개수를 구한 경우", "가로 " + L / a + "개, 세로 " + L / b + "개, 높이 " + L / c + "개 → " + L / a + " × " + L / b + " × " + L / c + " = " + n + "(개)", 2]
    ], L + " cm, " + n + "개");
  }); }
  var prime = { id: "prime", name: "소인수분해",
    mc: [[p_tf, 1], [p_count, 1], [p_pow, 1], [p_factor, 1], [p_pfs, 1], [p_gcdF, 1], [p_isdiv, 2], [p_dcount, 2], [p_square, 2], [p_gcdN, 2], [p_common, 2],
      [pw_share, 2], [pw_gear, 2], [pw_bus, 2], [p_dcountX, 2], [p_squareB, 3], [p_GL, 3], [p_expo, 3], [p_frac, 3], [p_rem, 3], [pw_tile, 3], [pw_cube, 3]],
    sr: [[ps_square, 2], [ps_share, 2], [ps_gear, 2], [ps_cube, 2], [ps_GL, 3], [ps_rem, 3]] };

  /* =================================================================
     정수와 유리수
     ================================================================= */
  function SG(q) { q = Array.isArray(q) ? Q(q[0], q[1]) : Q(q); return "(" + (q[0] < 0 ? M : "+") + F([Math.abs(q[0]), q[1]]) + ")"; } // (+3), (−3/4)
  function rq(maxD, maxN) { return retry(function () { var d = ri(2, maxD || 6), n = nz(-(maxN || 9), maxN || 9); if (gcd(Math.abs(n), d) !== 1) return null; return Q(n, d); }); }
  function rint(lo, hi) { return Q(nz(lo, hi)); }
  function sgn(q) { return q[0] > 0 ? 1 : q[0] < 0 ? -1 : 0; }
  function qabs(q) { return [Math.abs(q[0]), q[1]]; }
  function neg(q) { return [-q[0], q[1]]; }
  // 수 보기: 다양한 모양으로 쓴 유리수 {t: 글자, v: 값, kind}
  function shapeNum() {
    var k = ri(0, 7);
    if (k === 0) { var n = ri(1, 9); return { t: "+" + n, v: Q(n) }; }
    if (k === 1) { var m = ri(1, 9); return { t: M + m, v: Q(-m) }; }
    if (k === 2) return { t: "0", v: Q(0) };
    if (k === 3) { var d = ri(2, 4), a = ri(2, 4) * d, s = pick([1, -1]); return { t: (s < 0 ? M : "+") + FE(a, d), v: Q(s * a, d), trap: 1 }; } // 정수인 분수
    if (k === 4) { var q = rq(7, 9); return { t: (q[0] < 0 ? M : "+") + FE(Math.abs(q[0]), q[1]), v: q }; }
    if (k === 5) { var t = ri(1, 49), s2 = pick([1, -1]); if (t % 10 === 0) t++; return { t: (s2 < 0 ? M : "") + dec(t, 1), v: Q(s2 * t, 10) }; }
    if (k === 6) { var n2 = ri(2, 12); return { t: String(n2), v: Q(n2) }; }
    var d2 = ri(2, 5); return { t: M + FE(d2 * ri(2, 3), d2), v: null, trapNeg: 1 };
  }
  function numList(n) {
    return retry(function () {
      var out = [], seen = {};
      while (out.length < n) { var s = shapeNum(); if (!s.v) { var m = s.t.match(/<span>(\d+)<\/span><span>(\d+)<\/span>/); s.v = Q(-(+m[1]), +m[2]); s.trap = 1; } if (seen[s.t]) continue; seen[s.t] = 1; out.push(s); }
      return out.some(function (x) { return x.trap; }) && out.some(function (x) { return !isInt(x.v); }) ? out : null;
    });
  }
  function i_class() { return retry(function () {
    var L = numList(8), kinds = [["정수가 아닌 유리수", function (v) { return !isInt(v); }], ["음의 정수", function (v) { return isInt(v) && v[0] < 0; }], ["자연수", function (v) { return isInt(v) && v[0] > 0; }], ["정수", function (v) { return isInt(v); }], ["음의 유리수", function (v) { return v[0] < 0; }]];
    var kd = pick(kinds), c = L.filter(function (x) { return kd[1](x.v); }).length;
    // 흔한 실수: 약분하면 정수가 되는 분수를 정수가 아닌 수로 셈
    var looks = function (x) { return x.trap ? [x.v[0] * 2 + (x.v[0] < 0 ? -1 : 1), 2] : x.v; };
    var e1 = L.filter(function (x) { return kd[1](looks(x)); }).length, e2 = c + (L.some(function (x) { return x.t === "0"; }) && /자연수|음의/.test(kd[0]) ? 1 : 0);
    if (c < 1 || c > 6 || e1 === c) return null;
    var hits = L.filter(function (x) { return kd[1](x.v); });
    return mcNum("다음 수 중 " + kd[0] + "의 개수는?<br>" + X(L.map(function (x) { return x.t; }).join(", ")), c, [e1, e2, c - 1, c + 1, c + 2],
      kd[0] + ": " + hits.map(function (x) { return x.t + (x.trap ? " (= " + num(x.v[0] / x.v[1]) + ")" : ""); }).join(", ") + " → " + c + "개 (분수 모양이어도 약분하여 정수가 되면 정수예요.)", { ok: OK.nonneg, u: "개" });
  }); }
  var INT_TF = [
    { t: "0은 양수도 음수도 아니다.", ok: 1, w: "0은 양수도 음수도 아니에요.", g: "zero" },
    { t: "0은 유리수가 아니다.", ok: 0, w: "0 = 0/1이므로 0은 유리수예요.", g: "zero2" },
    { t: "모든 정수는 유리수이다.", ok: 1, w: "정수 n은 n/1로 나타낼 수 있어요.", g: "int" },
    { t: "모든 유리수는 정수이다.", ok: 0, w: "1/2처럼 정수가 아닌 유리수도 있어요.", g: "int" },
    { t: "음의 정수 중 가장 큰 수는 " + M + "1이다.", ok: 1, w: "음의 정수 중 0에 가장 가까운 수가 가장 커요.", g: "neg1" },
    { t: "정수 중 가장 작은 수는 " + M + "1이다.", ok: 0, w: "정수는 한없이 작아지므로 가장 작은 정수는 없어요.", g: "neg1" },
    { t: "서로 다른 두 유리수 사이에는 무수히 많은 유리수가 있다.", ok: 1, w: "두 유리수의 한가운데 수를 계속 찾을 수 있어요.", g: "dense" },
    { t: "서로 다른 두 정수 사이에는 항상 정수가 있다.", ok: 0, w: "1과 2 사이에는 정수가 없어요.", g: "dense" },
    { t: "정수는 양의 정수와 음의 정수로 이루어져 있다.", ok: 0, w: "정수는 양의 정수, 0, 음의 정수로 이루어져 있어요.", g: "comp" },
    { t: "절댓값이 가장 작은 정수는 0이다.", ok: 1, w: "|0| = 0이 가장 작아요.", g: "abs0" },
    { t: "절댓값이 같은 수는 항상 2개이다.", ok: 0, w: "절댓값이 0인 수는 0 하나뿐이에요.", g: "abs0" },
    { t: "음수는 절댓값이 클수록 작다.", ok: 1, w: "음수는 원점에서 멀수록(절댓값이 클수록) 작아요.", g: "negabs" },
    { t: "음수는 절댓값이 클수록 크다.", ok: 0, w: "음수는 절댓값이 클수록 작아요.", g: "negabs" },
    { t: "수직선에서 오른쪽에 있는 수가 왼쪽에 있는 수보다 크다.", ok: 1, w: "수직선에서는 오른쪽으로 갈수록 커요.", g: "line" },
    { t: "수직선에서 원점으로부터 멀리 떨어질수록 큰 수이다.", ok: 0, w: "원점의 왼쪽(음수)은 멀어질수록 작아져요.", g: "line" },
    { t: "양수에 양수를 곱하면 항상 양수이다.", ok: 1, w: "같은 부호의 곱은 양수예요.", g: "mul" },
    { t: "두 수의 곱이 음수이면 두 수의 합도 항상 음수이다.", ok: 0, w: "3 × (" + M + "1) = " + M + "3이지만 3 + (" + M + "1) = 2예요.", g: "mul2" }
  ];
  function i_tf() { return retry(function () {
    if (pick([0, 1, 1])) return TF("다음 중 정수와 유리수에 대한 설명으로 ", INT_TF, MODE(), "", { wide: 1 });
    var items = shuffle(INT_TF).slice(0, pick([3, 4])), seen = {};
    for (var i = 0; i < items.length; i++) { if (seen[items[i].g]) return null; seen[items[i].g] = 1; }
    var t = items.filter(function (x) { return x.ok; }).length; if (!t || t === items.length) return null;
    return mcBogi("정수와 유리수에 대한 설명으로 옳은 것을 <보기>에서 모두 고른 것은?", items, "");
  }); }
  function i_abs() { return retry(function () {
    var n = ri(2, 6), half = pick([0, 1]), k = pick(["이하", "미만"]), lim = half ? Q(2 * n + 1, 2) : Q(n), kind = pick(["정수", "정수", "자연수"]), list = [];
    for (var x = -9; x <= 9; x++) { var a = Math.abs(x), ok = k === "이하" ? a * lim[1] <= lim[0] : a * lim[1] < lim[0]; if (ok && (kind === "정수" || x > 0)) list.push(x); }
    var cnt = list.length;
    return mcNum("절댓값이 " + X(F(lim)) + " " + k + "인 " + kind + "의 개수는?", cnt, kind === "정수" ? [cnt - 1, cnt + 1, cnt + 2, (cnt - 1) / 2, cnt - 2] : [cnt + 1, cnt * 2 + 1, cnt - 1, cnt * 2],
      "절댓값이 " + F(lim) + " " + k + "인 " + kind + "는 " + list.map(num).join(", ") + " → " + cnt + "개", { ok: OK.nonneg, u: "개" });
  }); }
  function i_absmax() { return retry(function () {
    var L = [], seen = {}; while (L.length < 5) { var s = shapeNum(); if (!s.v || s.t === "0" || seen[qv(s.v)] !== undefined) continue; seen[qv(s.v)] = 1; L.push(s); }
    var big = pick([0, 1]), kind = pick(["abs", "val"]), vals = L.map(function (x) { return kind === "abs" ? Math.abs(qv(x.v)) : qv(x.v); });
    var t = big ? Math.max.apply(null, vals) : Math.min.apply(null, vals); if (vals.filter(function (v) { return v === t; }).length !== 1) return null;
    if (kind === "abs") { var absv = vals.slice().sort(function (a, b) { return a - b; }); if (absv[0] === absv[1] || absv[3] === absv[4]) return null; }
    var ai = vals.indexOf(t);
    return mcList("다음 수 중 " + (kind === "abs" ? "절댓값이 가장 " + (big ? "큰" : "작은") : "가장 " + (big ? "큰" : "작은")) + " 수는?", L.map(function (x) { return X(x.t); }), ai,
      L.map(function (x) { return (kind === "abs" ? "|" + x.t + "| = " + F(qabs(x.v)) : x.t + (x.trap ? " = " + num(x.v[0] / x.v[1]) : "")); }).join(", ") + " → " + L[ai].t);
  }); }
  function i_order() { return retry(function () {
    var L = [], seen = {}; while (L.length < 5) { var s = shapeNum(); if (!s.v || seen[qv(s.v)] !== undefined) continue; seen[qv(s.v)] = 1; L.push(s); }
    var srt = L.slice().sort(function (a, b) { return qcmp(a.v, b.v); }), k = ri(2, 4), asc = pick([0, 1]), target = asc ? srt[k - 1] : srt[5 - k], ai = L.indexOf(target);
    return mcList("다음 수를 " + (asc ? "작은" : "큰") + " 수부터 차례로 나열할 때, " + k + "번째에 오는 수는?", L.map(function (x) { return X(x.t); }), ai,
      (asc ? srt : srt.slice().reverse()).map(function (x) { return x.t; }).join(asc ? " &lt; " : " &gt; ") + " → " + k + "번째 수는 " + target.t);
  }); }
  function i_cmp() { return retry(function () {
    var mode = MODE(), Tr = [], Fa = [];
    for (var g = 0; g < 7; g++) {
      var a = pick([rq(6, 9), rint(-9, 9), Q(nz(-29, 29), 10)]), b = pick([rq(6, 9), rint(-9, 9), Q(nz(-29, 29), 10)]), useAbs = pick([0, 0, 1]);
      if (qeq(a, b)) { g--; continue; }
      var sh = function (q, absd) { var s = q[1] === 10 ? (q[0] < 0 ? M : "") + dec(Math.abs(q[0]), 1) : F(q); return absd ? "|" + s + "|" : s; };
      var va = useAbs ? qabs(a) : a, vb = b, c = qcmp(va, vb); if (!c) { g--; continue; }
      var right = sh(a, useAbs) + " " + (c < 0 ? LT : GT) + " " + sh(b), wrong = sh(a, useAbs) + " " + (c < 0 ? GT : LT) + " " + sh(b);
      Tr.push({ t: X(right), w: "", g: g }); Fa.push({ t: X(wrong), w: X(right), g: g });
    }
    return mcTF("다음 중 두 수의 대소 관계가 " + (mode === "옳은" ? "옳은 것은?" : "옳지 않은 것은?"), mode, Tr, Fa, "분수와 소수는 통분하거나 소수로 바꾸어 비교하고, 음수는 절댓값이 클수록 작아요.");
  }); }
  var IQW = [
    { lo: "≥", t: ["크거나 같고", "이상이고", "작지 않고"] }, { lo: ">", t: ["크고", "초과이고"] }
  ], IQW2 = [{ hi: "≤", t: ["작거나 같다", "이하이다", "크지 않다"] }, { hi: "<", t: ["작다", "미만이다"] }];
  function i_ineq() { return retry(function () {
    var a = pick([rint(-9, 0), rq(4, 9)]), b = pick([rint(1, 9), rq(4, 9)]); if (qcmp(a, b) >= 0) return null;
    var L = pick(IQW), H = pick(IQW2), lw = pick(L.t), hw = pick(H.t);
    var phr = "x는 " + X(F(a)) + (/이상|초과/.test(lw) ? " " : "보다 ") + lw + " " + X(F(b)) + (/이하|미만/.test(hw) ? " " : "보다 ") + hw;
    var sym = function (s) { return s === "<" ? LT : s === "≤" ? "≤" : s === ">" ? GT : "≥"; };
    var lsym = L.lo === "≥" ? "≤" : "<", hsym = H.hi;
    var mk = function (l, h) { return X(F(a) + " " + sym(l) + " x " + sym(h) + " " + F(b)); };
    var right = mk(lsym, hsym), ws = [mk(lsym === "<" ? "≤" : "<", hsym), mk(lsym, hsym === "<" ? "≤" : "<"), mk(lsym === "<" ? "≤" : "<", hsym === "<" ? "≤" : "<"), X(F(b) + " " + sym(hsym) + " x " + sym(lsym) + " " + F(a)), X("x " + sym(lsym) + " " + F(a) + ", x " + sym(hsym) + " " + F(b))];
    return mcStr("다음 문장을 부등호를 사용하여 나타낸 것으로 옳은 것은?<br>" + phr, right, ws, "‘이상, 이하, 크지 않다, 작지 않다’는 등호가 들어간 ≤, ≥를, ‘초과, 미만, 크다, 작다’는 &lt;, &gt;를 써요. → " + right);
  }); }

  function i_btw() { return retry(function () {
    var a = rq(5, 29), b = rq(5, 29); if (qcmp(a, b) >= 0 || qv(b) - qv(a) < 2.5) return null;
    var lo = Math.floor(qv(a)) + 1, hi = Math.ceil(qv(b)) - 1, cnt = hi - lo + 1, list = [];
    for (var x = lo; x <= hi; x++) list.push(num(x));
    var kind = pick(["개수", "합"]), mid = function (q) { var f = Math.floor(qv(q)); return num(f) + " &lt; " + F(q) + " &lt; " + num(f + 1); };
    var qtxt = "두 유리수 " + X(F(a)) + joE(F(a), "과") + " " + X(F(b)) + " 사이에 있는 " + (kind === "합" ? "모든 정수의 합은?" : "정수의 개수는?");
    var sol = mid(a) + ", " + mid(b) + "이므로 사이에 있는 정수는 " + list.join(", ");
    if (kind === "합") { var s = 0; for (var y = lo; y <= hi; y++) s += y; return mcNum(qtxt, s, [s + lo - 1, s + hi + 1, s - lo, s - hi, -s], sol + " → 합 " + num(s), { ok: OK.int }); }
    return mcNum(qtxt, cnt, [cnt + 1, cnt + 2, cnt - 1], sol + " → " + cnt + "개", { ok: OK.nat, u: "개" });
  }); }
  function i_mid() { return retry(function () {
    var a = pick([rint(-9, -1), rq(4, 9)]), b = pick([rint(1, 12), rq(4, 9)]); if (qcmp(a, b) >= 0) return null;
    var d = qs(b, a), m = qa(a, Q(d[0], 2 * d[1])), kind = pick([0, 1]), head = "수직선 위에서 " + X(F(a)) + joE(F(a), "과") + " " + X(F(b)) + joE(F(b), "을") + " 나타내는 두 점";
    if (kind) return mcNum(head + " 사이의 거리는?", d, [qs(qabs(b), qabs(a)), qa(qabs(a), qabs(b)), qa(d, Q(1)), qs(d, Q(1)), qa(b, a)].filter(function (z) { return z[0] > 0; }), F(b) + " " + M + " " + P(a) + " = " + F(d), { ok: OK.pos });
    return mcNum(head + "으로부터 같은 거리에 있는 점이 나타내는 수는?", m, [Q(d[0], 2 * d[1]), qa(a, b), neg(m), qs(b, Q(d[0], 2 * d[1])) === m ? d : d],
      "두 점 사이의 거리는 " + F(d) + "이므로 한가운데 점은 " + F(a) + " + " + F(Q(d[0], 2 * d[1])) + " = " + F(m));
  }); }
  function expTxt(terms) { // [[연산, 값]] → "(+3) − (−5) + (+1/2)"
    return terms.map(function (t, i) { return (i ? " " + t[0] + " " : "") + SG(t[1]); }).join("");
  }
  function i_addsub() { return retry(function () {
    var n = pick([3, 4]), useF = pick([0, 1]), terms = [];
    for (var i = 0; i < n; i++) terms.push([i ? pick(["+", M]) : "", useF && i < 3 ? (pick([0, 1]) ? rq(6, 7) : rint(-9, 9)) : rint(-12, 12)]);
    if (!terms.some(function (t) { return t[0] === M && t[1][0] < 0; })) return null;
    if (useF && terms.every(function (t) { return isInt(t[1]); })) return null;
    var val = function (flipSubNeg) { return terms.reduce(function (s, t, i) { if (!i) return t[1]; var v = t[1]; if (t[0] === M) return flipSubNeg && v[0] < 0 ? qa(s, v) : qs(s, v); return qa(s, v); }, null); };
    var ans = val(false), e1 = val(true), e2 = terms.reduce(function (s, t, i) { return i ? qa(s, t[1]) : t[1]; }, null), e3 = neg(ans);
    var den = terms.reduce(function (d, t) { return lcm(d, t[1][1]); }, 1); if (den > 30) return null;
    return mcNum(X(expTxt(terms)) + joE(")", "을") + " 계산하면?", ans, [e1, e2, e3, qa(ans, Q(1)), qs(ans, Q(1))],
      "뺄셈은 빼는 수의 부호를 바꾸어 덧셈으로 고쳐요. → " + terms.map(function (t, i) { return (i ? " + " : "") + SG(t[0] === M ? neg(t[1]) : t[1]); }).join("") + " = " + F(ans));
  }); }
  function i_muldiv() { return retry(function () {
    var a = pick([rq(5, 9), rint(-9, 9)]), b = pick([rq(5, 9), rint(-9, 9)]), c = pick([rq(5, 9), rint(-6, 6)]), ops = [pick(["×", "÷"]), pick(["×", "÷"])];
    if (ops[0] === ops[1] && ops[0] === "×") return null;
    if ([a, b, c].some(function (q) { return qeq(qabs(q), Q(1)); })) return null;
    var f = function (x, op, y) { return op === "×" ? qm(x, y) : qd(x, y); }, ans = f(f(a, ops[0], b), ops[1], c);
    if (ans[1] > 30 || Math.abs(ans[0]) > 200) return null;
    var e1 = neg(ans), e2 = f(f(a, ops[0] === "×" ? "÷" : "×", b), ops[1], c), e3 = f(a, ops[0], f(b, ops[1] === "×" ? "×" : "÷", c)), e4 = f(f(a, ops[0], b), ops[1] === "÷" ? "×" : "÷", c);
    var txt = SG(a) + " " + ops[0] + " " + SG(b) + " " + ops[1] + " " + SG(c);
    var negs = [a, b, c].filter(function (q) { return q[0] < 0; }).length;
    return mcNum(X(txt) + joE(")", "을") + " 계산하면?", ans, [e1, e2, e3, e4],
      "나눗셈은 역수의 곱셈으로 바꾸고, 음수가 " + negs + "개이므로 부호는 " + (negs % 2 ? M : "+") + " → " + SG(a) + " × " + (ops[0] === "÷" ? SG(qd(Q(1), b)) : SG(b)) + " × " + (ops[1] === "÷" ? SG(qd(Q(1), c)) : SG(c)) + " = " + F(ans));
  }); }
  function i_pow() { return retry(function () {
    var a = ri(2, 4), b = ri(2, 3), m = ri(2, 3), n = ri(2, 4), k = ri(5, 30);
    var kind = pick([0, 1]);
    if (kind === 0) { // −a^m + (−b)^n − (−1)^k
      var v1 = -Math.pow(a, m), v2 = Math.pow(-b, n), v3 = Math.pow(-1, k), ans = v1 + v2 - v3;
      var e1 = Math.pow(-a, m) + v2 - v3, e2 = v1 - Math.pow(b, n) - v3, e3 = v1 + v2 + v3, e4 = -v1 + v2 - v3;
      return mcNum(X(M + a + sup(m) + " + (" + M + b + ")" + sup(n) + " " + M + " (" + M + "1)" + sup(k)) + joE(sup(k), "을") + " 계산하면?", ans, [e1, e2, e3, e4],
        M + a + sup(m) + " = " + num(v1) + ", (" + M + b + ")" + sup(n) + " = " + num(v2) + ", (" + M + "1)" + sup(k) + " = " + num(v3) + " → " + num(v1) + " + " + pi(v2) + " " + M + " " + pi(v3) + " = " + num(ans), { ok: OK.int });
    }
    var N = ri(5, 40), s = 0; for (var i = 1; i <= N; i++) s += Math.pow(-1, i);
    var ans2 = s;
    return mcNum(X("(" + M + "1) + (" + M + "1)² + (" + M + "1)³ + … + (" + M + "1)" + bxs(N)) + joE(bxs(N), "을") + " 계산하면?", ans2, [-ans2 || 1, N, -N, ans2 === 0 ? 2 : 0, N % 2 ? 1 : -1],
      "(" + M + "1)의 지수가 홀수이면 " + M + "1, 짝수이면 1이므로 두 개씩 짝지으면 0 → " + (N % 2 ? "마지막 (" + M + "1)" + bxs(N) + " = " + M + "1만 남아요." : "모두 0이 돼요.") + " → " + num(ans2), { ok: OK.int });
  }); }
  function bxs(n) { return sup(n); }
  function pi(n) { return n < 0 ? "(" + num(n) + ")" : String(n); }
  function i_mixed() { return retry(function () {
    var a = ri(-9, 9), b = nz(-6, 6), c = nz(-6, 6), d = nz(-5, 5), e = nz(-4, 4);
    // a − {b + (c − d) × e} ÷ f  (정수가 되도록 f를 고름)
    var inner = b + (c - d) * e; if (!inner) return null;
    var fs_ = [1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6].filter(function (f) { return inner % f === 0 && Math.abs(f) > 1; }); if (!fs_.length) return null;
    var f = pick(fs_), ans = a - inner / f;
    var e1 = a - (b + (c - d)) * e / f, e2 = (a - b + (c - d) * e) / f, e3 = a + inner / f, e4 = a - (b + (c + d) * e) / f;
    var txt = num(a) + " " + M + " {" + pi(b) + " + (" + num(c) + " " + M + " " + pi(d) + ") × " + pi(e) + "} ÷ " + pi(f);
    return mcNum(X(txt) + joE(")", "을") + " 계산하면?", ans, [e1, e2, e3, e4].filter(function (z) { return z === Math.floor(z); }),
      "소괄호 → 중괄호 순서로, 곱셈·나눗셈을 덧셈·뺄셈보다 먼저 해요. → (" + num(c) + " " + M + " " + pi(d) + ") = " + num(c - d) + ", " + num(c - d) + " × " + pi(e) + " = " + num((c - d) * e) + ", {" + pi(b) + " + " + pi((c - d) * e) + "} = " + num(inner) + ", " + num(inner) + " ÷ " + pi(f) + " = " + num(inner / f) + " → " + num(a) + " " + M + " " + pi(inner / f) + " = " + num(ans), { ok: OK.int });
  }); }
  function i_recip() { return retry(function () {
    var a = rq(7, 9), b = pick([rint(-9, 9), Q(nz(-19, 19), 10)]); if (isInt(a) || qeq(qabs(a), Q(1)) || qeq(qabs(b), Q(1))) return null;
    var ra = qd(Q(1), a), rb = qd(Q(1), b), op = pick(["곱", "합"]), ans = op === "곱" ? qm(ra, rb) : qa(ra, rb);
    var bs = b[1] === 10 ? (b[0] < 0 ? M : "") + dec(Math.abs(b[0]), 1) : F(b);
    var errs = op === "곱" ? [neg(ans), qm(a, b), qm(neg(ra), rb), qm(ra, neg(rb))] : [qa(neg(ra), rb), qa(ra, neg(rb)), neg(ans), qa(a, b)];
    return mcNum(X(F(a)) + "의 역수를 A, " + X(bs) + "의 역수를 B라 할 때, A " + (op === "곱" ? "× B" : "+ B") + "의 값은?", ans, errs,
      "역수는 곱해서 1이 되는 수로, 부호는 그대로예요. A = " + F(ra) + ", " + (b[1] === 10 ? bs + " = " + F(b) + "이므로 " : "") + "B = " + F(rb) + " → " + F(ans));
  }); }
  function i_laws() { return retry(function () {
    var add = pick([0, 1]), a = nz(-9, 9), b = nz(-9, 9), c = nz(-9, 9);
    if (a === b || b === c || a === c || a + c === 0) return null;
    if (add) {
      var s1 = SG(Q(a)) + " + " + SG(Q(b)) + " + " + SG(Q(c)), s2 = SG(Q(a)) + " + " + SG(Q(c)) + " + " + SG(Q(b)), s3 = "{" + SG(Q(a)) + " + " + SG(Q(c)) + "} + " + SG(Q(b));
      var proc = X(s1) + "<br>= " + X(s2) + " ← ㄱ<br>= " + X(s3) + " ← ㄴ<br>= " + X(SG(Q(a + c)) + " + " + SG(Q(b))) + "<br>= " + X(SG(Q(a + b + c)));
      var L = ["ㄱ: 덧셈의 교환법칙, ㄴ: 덧셈의 결합법칙", "ㄱ: 덧셈의 결합법칙, ㄴ: 덧셈의 교환법칙", "ㄱ: 덧셈의 교환법칙, ㄴ: 덧셈의 교환법칙", "ㄱ: 덧셈의 결합법칙, ㄴ: 덧셈의 결합법칙", "ㄱ: 곱셈의 교환법칙, ㄴ: 분배법칙"];
      return mcStr("다음 계산 과정에서 ㄱ, ㄴ에 이용된 계산 법칙을 바르게 짝 지은 것은?<br>" + proc, L[0], L.slice(1), "ㄱ은 두 수의 순서를 바꾸었으므로 교환법칙, ㄴ은 먼저 계산할 두 수를 묶었으므로 결합법칙이에요.");
    }
    var k = pick([99, 101, 98, 102, 999, 1001]), x = nz(-25, 25), base = k > 500 ? 1000 : 100, dlt = k - base;
    if (Math.abs(x) < 11 || x % 10 === 0) return null;
    var proc2 = X(pi(x) + " × " + k) + "<br>= " + X(pi(x) + " × (" + base + " " + (dlt < 0 ? M : "+") + " " + Math.abs(dlt) + ")") + "<br>= " + X(pi(x) + " × " + base + " " + (dlt < 0 ? M : "+") + " " + pi(x) + " × " + Math.abs(dlt)) + " ← ㄱ<br>= " + X(num(x * base) + " " + (dlt < 0 ? M : "+") + " " + pi(x * Math.abs(dlt))) + "<br>= (      )";
    var L2 = ["분배법칙", "덧셈의 교환법칙", "곱셈의 교환법칙", "곱셈의 결합법칙", "덧셈의 결합법칙"];
    return mcStr("다음은 분배법칙을 이용하여 계산하는 과정이다. (   ) 안에 알맞은 계산 결과와 ㄱ에 이용된 계산 법칙을 바르게 짝 지은 것은?<br>" + proc2, "결과 " + num(x * k) + ", 분배법칙", ["결과 " + num(x * k) + ", 곱셈의 결합법칙", "결과 " + num(-x * k) + ", 분배법칙", "결과 " + num(x * (base - dlt)) + ", 분배법칙", "결과 " + num(x * k) + ", 곱셈의 교환법칙", "결과 " + num(x * base + dlt) + ", 분배법칙"],
      "a × (b + c) = a × b + a × c (분배법칙) → " + num(x * k));
  }); }
  function i_absCond() { return retry(function () {
    var p = ri(1, 9), q = ri(1, 9), ask = pick(["a + b", "a " + M + " b"]); if (p === q) return null;
    var vals = []; [p, -p].forEach(function (a) { [q, -q].forEach(function (b) { vals.push(ask === "a + b" ? a + b : a - b); }); });
    var big = pick([0, 1]), cond = pick(["", "a &gt; b", "a &lt; b"]), cands = [];
    [p, -p].forEach(function (a) { [q, -q].forEach(function (b) { if (cond === "a &gt; b" && !(a > b)) return; if (cond === "a &lt; b" && !(a < b)) return; cands.push(ask === "a + b" ? a + b : a - b); }); });
    if (!cands.length) return null;
    var ans = big ? Math.max.apply(null, cands) : Math.min.apply(null, cands), errs = vals.filter(function (v) { return v !== ans; }).concat([p + q, p - q, -(p + q)]);
    return mcNum("두 정수 a, b에 대하여 " + X("|a| = " + p + ", |b| = " + q) + (cond ? "이고 " + X(cond) + "일" : "일") + " 때, " + X(ask) + "의 값 중 가장 " + (big ? "큰" : "작은") + " 값은?", ans, errs,
      "a = " + p + " 또는 " + M + p + ", b = " + q + " 또는 " + M + q + (cond ? "이고 " + cond + "인 경우만 생각하면" : "") + " → " + ask + "의 값은 " + cands.map(num).join(", ") + " → 가장 " + (big ? "큰" : "작은") + " 값 " + num(ans), { ok: OK.int, near: function (A) { return [Q(A[0] + 1), Q(A[0] - 1), Q(A[0] + 2), Q(A[0] - 2)]; } });
  }); }
  var SIGN_EX = [
    ["a + b", function (a, b) { return qa(a, b); }], ["a " + M + " b", function (a, b) { return qs(a, b); }], ["b " + M + " a", function (a, b) { return qs(b, a); }],
    ["a × b", function (a, b) { return qm(a, b); }], ["a ÷ b", function (a, b) { return qd(a, b); }], [M + "a", function (a) { return neg(a); }], [M + "b", function (a, b) { return neg(b); }],
    ["a²", function (a) { return qm(a, a); }], ["b³", function (a, b) { return qm(qm(b, b), b); }], ["a × b²", function (a, b) { return qm(a, qm(b, b)); }], [M + "a × b", function (a, b) { return neg(qm(a, b)); }], ["a² × b", function (a, b) { return qm(qm(a, a), b); }]
  ];
  function i_signs() { return retry(function () {
    var sa = pick([1, -1]), sb = -sa, rel = pick(["", "|a| &gt; |b|", "|a| &lt; |b|"]), samples = [];
    for (var k = 0; k < 40; k++) { var a = Q(sa * ri(1, 9), ri(1, 3)), b = Q(sb * ri(1, 9), ri(1, 3)); if (rel === "|a| &gt; |b|" && !(Math.abs(qv(a)) > Math.abs(qv(b)))) continue; if (rel === "|a| &lt; |b|" && !(Math.abs(qv(a)) < Math.abs(qv(b)))) continue; samples.push([a, b]); }
    if (samples.length < 8) return null;
    var want = pick([1, -1]), Tr = [], Fa = [];
    SIGN_EX.forEach(function (ex) { var sg = samples.map(function (s) { return sgn(ex[1](s[0], s[1])); }); if (sg.some(function (z) { return z !== sg[0] || !z; })) return; (sg[0] === want ? Tr : Fa).push({ t: X(ex[0]), w: X(ex[0]) + (sg[0] > 0 ? " &gt; 0" : " &lt; 0") }); });
    if (Tr.length < 1 || Fa.length < 4) return null;
    return mcTF("두 수 a, b에 대하여 " + X("a " + (sa > 0 ? "&gt;" : "&lt;") + " 0, b " + (sb > 0 ? "&gt;" : "&lt;") + " 0") + (rel ? "이고 " + X(rel) : "") + "일 때, 다음 중 항상 " + (want > 0 ? "양수" : "음수") + "인 것은?", "옳은", Tr, Fa, "a, b의 부호(와 절댓값의 크기)로 각 식의 부호를 정해요.", { all: true });
  }); }
  function i_wrong() { return retry(function () {
    var a = rq(6, 9), r = pick([rq(6, 9), rint(-9, 9)]), op = pick(["더해야", "빼야"]), x = op === "더해야" ? qa(r, a) : qs(r, a), ans = op === "더해야" ? qa(x, a) : qs(x, a);
    if (ans[1] > 36) return null;
    return mcNum("어떤 수" + (op === "빼야" ? "에서 " : "에 ") + X(F(a)) + joE(F(a), "을") + " " + op + " 할 것을 잘못하여 " + (op === "더해야" ? "뺐더니" : "더했더니") + " " + X(F(r)) + joE(F(r), "이") + " 되었다. 바르게 계산한 값은?", ans, [x, r, op === "더해야" ? qs(r, a) : qa(r, a), neg(ans)],
      "어떤 수 = " + F(r) + (op === "더해야" ? " + " : " " + M + " ") + P(a) + " = " + F(x) + " → 바르게 계산하면 " + F(x) + (op === "더해야" ? " + " : " " + M + " ") + P(a) + " = " + F(ans));
  }); }
  function i_maxprod() { return retry(function () {
    var L = [], seen = {}; while (L.length < 4) { var q = pick([rq(4, 9), rint(-6, 6)]); if (seen[qv(q)] || !q[0]) continue; seen[qv(q)] = 1; L.push(q); }
    var nn = L.filter(function (q) { return q[0] < 0; }).length; if (nn < 2 || nn > 3) return null;
    var prods = [], big = pick([0, 1]);
    for (var i = 0; i < 4; i++) for (var j = i + 1; j < 4; j++) for (var k = j + 1; k < 4; k++) prods.push({ v: qm(qm(L[i], L[j]), L[k]), t: [L[i], L[j], L[k]] });
    var vals = prods.map(function (p) { return qv(p.v); }), t = big ? Math.max.apply(null, vals) : Math.min.apply(null, vals);
    if (vals.filter(function (v) { return v === t; }).length !== 1) return null;
    var best = prods[vals.indexOf(t)], ans = best.v;
    var top3 = L.slice().sort(qcmp).slice(-3), errs = [qm(qm(top3[0], top3[1]), top3[2]), neg(ans)].concat(prods.map(function (p) { return p.v; }).filter(function (p) { return !qeq(p, ans); }));
    return mcNum("네 수 " + X(L.map(F).join(", ")) + " 중에서 서로 다른 세 수를 뽑아 곱한 값 중 가장 " + (big ? "큰" : "작은") + " 값은?", ans, errs,
      "가장 " + (big ? "크려면 곱이 양수(음수 2개)" : "작으려면 곱이 음수") + "이면서 절댓값이 커야 해요. → " + best.t.map(P).join(" × ") + " = " + F(ans), { noNear: true });
  }); }
  var XE = [["a", function (a) { return a; }], [M + "a", function (a) { return neg(a); }], ["a²", function (a) { return qm(a, a); }], [M + "a²", function (a) { return neg(qm(a, a)); }],
    [FE(1, "a"), function (a) { return qd(Q(1), a); }], [M + FE(1, "a"), function (a) { return neg(qd(Q(1), a)); }], ["a³", function (a) { return qm(qm(a, a), a); }], [FE(1, "a²"), function (a) { return qd(Q(1), qm(a, a)); }]];
  function i_evalx() { return retry(function () {
    var a = pick([Q(-1, ri(2, 5)), Q(1, ri(2, 5)), Q(-ri(2, 3))]), big = pick([0, 1]), ch = shuffle(XE).slice(0, 5), vals = ch.map(function (e) { return qv(e[1](a)); });
    var t = big ? Math.max.apply(null, vals) : Math.min.apply(null, vals); if (vals.filter(function (v) { return Math.abs(v - t) < 1e-12; }).length !== 1) return null;
    var ai = vals.indexOf(t);
    return mcList("a = " + X(F(a)) + "일 때, 다음 중 가장 " + (big ? "큰" : "작은") + " 수는?", ch.map(function (e) { return X(e[0]); }), ai,
      ch.map(function (e) { return e[0] + " = " + F(e[1](a)); }).join(", ") + " → " + ch[ai][0]);
  }); }
  function i_dist() { return retry(function () {
    var x = nz(-30, 30), b = pick([47, 53, 38, 62, 74, 26, 81, 19]), c = 100 - b; if (Math.abs(x) < 11) return null;
    return mcNum(X(pi(x) + " × " + b + " + " + pi(x) + " × " + c) + joE(String(c), "을") + " 계산하면?", x * 100, [-x * 100, x * (b - c), x * 10, x + 100],
      "분배법칙: " + pi(x) + " × (" + b + " + " + c + ") = " + pi(x) + " × 100 = " + num(x * 100), { ok: OK.int });
  }); }
  // 서술형
  function is_calc() { return retry(function () {
    var a = rq(4, 6), b = rint(-3, 3), c = rq(4, 6), d = pick([2, 3]), e = pick([rq(3, 5), rint(-4, 4)]);
    if (qeq(qabs(b), Q(1))) return null;
    // a − b^d × c ÷ e
    var bp = Q(Math.pow(b[0], d)), t1 = qm(bp, c), t2 = qd(t1, e), ans = qs(a, t2);
    if (ans[1] > 30 || Math.abs(ans[0]) > 300 || t2[1] > 30) return null;
    var txt = F(a) + " " + M + " (" + num(b[0]) + ")" + sup(d) + " × " + P(c) + " ÷ " + P(e);
    return sr("다음을 계산하는 과정을 쓰고 답을 구하세요.<br>" + X(txt), [
      ["거듭제곱을 계산한 경우", "(" + num(b[0]) + ")" + sup(d) + " = " + num(bp[0]), 2],
      ["곱셈과 나눗셈을 계산한 경우", num(bp[0]) + " × " + P(c) + " ÷ " + P(e) + " = " + num(bp[0]) + " × " + P(c) + " × " + P(qd(Q(1), e)) + " = " + F(t2), 2],
      ["답을 구한 경우", F(a) + " " + M + " " + P(t2) + " = " + F(ans), 2]
    ], X(F(ans)));
  }); }
  function is_wrong() { return retry(function () {
    var a = rq(6, 8), r = rq(6, 8), sub = pick([0, 1]); // sub: 빼야 할 것을 더함
    var x = sub ? qs(r, a) : qa(r, a), ans = sub ? qs(x, a) : qa(x, a);
    if (ans[1] > 24 || x[1] > 24) return null;
    return sr((sub ? "어떤 수에서 " + X(F(a)) + joE(F(a), "을") + " 빼야 할 것을 잘못하여 더했더니 " : "어떤 수에 " + X(F(a)) + joE(F(a), "을") + " 더해야 할 것을 잘못하여 뺐더니 ") + X(F(r)) + joE(F(r), "이") + " 되었다. 바르게 계산한 값을 구하는 과정을 쓰고 답을 구하세요.", [
      ["잘못 계산한 식을 세운 경우", "어떤 수를 □라 하면 □ " + (sub ? "+ " : M + " ") + P(a) + " = " + F(r), 2],
      ["어떤 수를 구한 경우", "□ = " + F(r) + (sub ? " " + M + " " : " + ") + P(a) + " = " + F(x), 2],
      ["바르게 계산한 값을 구한 경우", F(x) + (sub ? " " + M + " " : " + ") + P(a) + " = " + F(ans), 2]
    ], X(F(ans)));
  }); }
  function is_btw() { return retry(function () {
    var a = rq(5, 23), b = rq(5, 23); if (qcmp(a, b) >= 0 || qv(b) - qv(a) < 2.5) return null;
    var lo = Math.floor(qv(a)) + 1, hi = Math.ceil(qv(b)) - 1, list = [], s = 0; for (var x = lo; x <= hi; x++) { list.push(num(x)); s += x; }
    var mid = function (q) { var f = Math.floor(qv(q)); return num(f) + " &lt; " + F(q) + " &lt; " + num(f + 1); };
    return sr("두 유리수 " + X(F(a)) + ", " + X(F(b)) + " 사이에 있는 정수의 개수를 a, 그 정수들의 합을 b라 할 때, a + b의 값을 구하는 과정을 쓰고 답을 구하세요.", [
      ["두 유리수의 위치를 정수 사이로 나타낸 경우", mid(a) + ", " + mid(b), 2],
      ["사이에 있는 정수를 모두 구한 경우", list.join(", ") + " → a = " + list.length, 2],
      ["a + b의 값을 구한 경우", "b = " + num(s) + " → a + b = " + num(list.length + s), 2]
    ], num(list.length + s));
  }); }
  function is_abs() { return retry(function () {
    var d = ri(3, 14), ab = pick([0, 1]), shift = ri(1, 6);
    // 절댓값이 같고 부호가 반대인 두 수 사이 거리 d → 두 수 ±d/2. 큰 수에서 shift만큼 왼쪽으로
    var half = Q(d, 2), big = half, small = neg(half), res = qs(big, Q(shift));
    return sr("절댓값이 같고 부호가 반대인 두 수를 수직선 위에 나타내었더니 두 수를 나타내는 두 점 사이의 거리가 " + d + (jo(d, "이") === "이" ? "이었다" : "였다") + ". 두 수 중 큰 수를 나타내는 점에서 왼쪽으로 " + shift + "만큼 이동한 점이 나타내는 수를 구하는 과정을 쓰고 답을 구하세요.", [
      ["두 수가 원점으로부터 떨어진 거리를 구한 경우", "두 점은 원점으로부터 같은 거리에 있으므로 " + d + " ÷ 2 = " + F(half), 2],
      ["두 수를 구한 경우", "두 수는 " + F(small) + ", " + F(big), 2],
      ["이동한 점이 나타내는 수를 구한 경우", F(big) + " " + M + " " + shift + " = " + F(res), 2]
    ], X(F(res)));
  }); }
  function is_maxprod() { return retry(function () {
    var L = [], seen = {}; while (L.length < 4) { var q = pick([rq(4, 7), rint(-6, 6)]); if (seen[qv(q)] || !q[0]) continue; seen[qv(q)] = 1; L.push(q); }
    if (L.filter(function (q) { return q[0] < 0; }).length !== 2) return null;
    var prods = []; for (var i = 0; i < 4; i++) for (var j = i + 1; j < 4; j++) for (var k = j + 1; k < 4; k++) prods.push(qm(qm(L[i], L[j]), L[k]));
    var vals = prods.map(qv), mx = prods[vals.indexOf(Math.max.apply(null, vals))], mn = prods[vals.indexOf(Math.min.apply(null, vals))], ans = qs(mx, mn);
    if (ans[1] > 40) return null;
    return sr("네 수 " + X(L.map(F).join(", ")) + " 중에서 서로 다른 세 수를 뽑아 곱한 값 중 가장 큰 값을 A, 가장 작은 값을 B라 할 때, A " + M + " B의 값을 구하는 과정을 쓰고 답을 구하세요.", [
      ["A를 구한 경우", "곱이 양수이려면 음수 2개와 양수 1개를 곱해야 하고, 절댓값이 가장 크게 고르면 A = " + F(mx), 2],
      ["B를 구한 경우", "곱이 음수이려면 음수 1개와 양수 2개를 곱해야 하고, 절댓값이 가장 크게 고르면 B = " + F(mn), 2],
      ["A " + M + " B의 값을 구한 경우", F(mx) + " " + M + " " + P(mn) + " = " + F(ans), 2]
    ], X(F(ans)));
  }); }
  function is_split() { return retry(function () {
    var a = rq(4, 6), b = rq(4, 6); if (qcmp(a, b) >= 0) return null; var n = 3, d = qs(b, a), step = qd(d, Q(n)), p1 = qa(a, step), p2 = qa(p1, step);
    if (p1[1] > 36) return null;
    return sr("수직선 위에서 두 수 " + X(F(a)) + ", " + X(F(b)) + joE(F(b), "을") + " 나타내는 두 점 사이를 삼등분하는 두 점 중 " + X(F(a)) + "에 가까운 점이 나타내는 수를 구하는 과정을 쓰고 답을 구하세요.", [
      ["두 점 사이의 거리를 구한 경우", F(b) + " " + M + " " + P(a) + " = " + F(d), 2],
      ["삼등분한 한 칸의 길이를 구한 경우", F(d) + " ÷ 3 = " + F(step), 2],
      ["점이 나타내는 수를 구한 경우", F(a) + " + " + F(step) + " = " + F(p1), 2]
    ], X(F(p1)));
  }); }
  var intq = { id: "intq", name: "정수와 유리수",
    mc: [[i_class, 1], [i_tf, 1], [i_abs, 1], [i_absmax, 1], [i_cmp, 1], [i_ineq, 1], [i_addsub, 1], [i_recip, 1], [i_order, 2], [i_btw, 2], [i_mid, 2], [i_muldiv, 2],
      [i_pow, 2], [i_mixed, 2], [i_laws, 2], [i_dist, 2], [i_absCond, 3], [i_signs, 3], [i_wrong, 3], [i_maxprod, 3], [i_evalx, 3]],
    sr: [[is_calc, 2], [is_wrong, 2], [is_btw, 2], [is_abs, 3], [is_maxprod, 3], [is_split, 3]] };

  /* =================================================================
     문자와 식
     ================================================================= */
  function sfe(c, v) { return (c < 0 ? M : "") + FE(Math.abs(c), v); } // −(3/x) 꼴
  function linQ(c, d, v) { return pq([[c, v || "x"], [d, ""]]); } // 유리수 계수 일차식
  function mono(c, pa, pb, la, lb) { // 계수 c, a^pa b^pb
    var body = (pa ? la + (pa > 1 ? sup(pa) : "") : "") + (pb ? lb + (pb > 1 ? sup(pb) : "") : "");
    if (!body) return num(c);
    return (c < 0 ? M : "") + (Math.abs(c) === 1 ? "" : Math.abs(c)) + body;
  }
  function monoSum(terms, la, lb) { var out = ""; terms.forEach(function (t) { var m = mono(t[0], t[1], t[2], la, lb); out += out ? (t[0] < 0 ? " " + M + " " + m.slice(1) : " + " + m) : m; }); return out; }
  function monoVal(terms, a, b, wrongSq) {
    return terms.reduce(function (s, t) {
      var pa = Math.pow(Math.abs(a), t[1]) * (wrongSq ? (a < 0 && t[1] ? -1 : 1) : Math.pow(a < 0 ? -1 : 1, t[1]));
      var pb = Math.pow(Math.abs(b), t[2]) * (wrongSq ? (b < 0 && t[2] ? -1 : 1) : Math.pow(b < 0 ? -1 : 1, t[2]));
      return s + t[0] * pa * pb;
    }, 0);
  }
  function e_omit() { return retry(function () {
    var L = pick([["a", "b"], ["x", "y"]]), a = L[0], b = L[1], c = ri(2, 9), d = ri(2, 9), mode = MODE();
    var items = [
      { t: X(a + " × (" + M + c + ") × " + b + " = " + M + c + a + b), ok: 1, w: "", g: 1 },
      { t: X(b + " × " + a + " × " + b + " × (" + M + "1) = " + M + a + b + "²"), ok: 1, w: "", g: 2 },
      { t: X("(" + a + " + " + b + ") ÷ " + c + " = " + FE(a + " + " + b, c)), ok: 1, w: "", g: 4 },
      { t: X(a + " × 0.1 × " + a + " = 0.1" + a + "²"), ok: 1, w: "", g: 5 }, { t: X(a + " × 0.1 × " + a + " = 0." + a + "²"), ok: 0, w: X(a + " × 0.1 × " + a + " = 0.1" + a + "²"), g: 5 },
      { t: X(a + " ÷ " + b + " × " + c + " = " + FE(c + a, b)), ok: 1, w: "", g: 6 }, { t: X(a + " ÷ " + b + " × " + c + " = " + FE(a, c + b)), ok: 0, w: X(a + " ÷ " + b + " × " + c + " = " + a + " × " + FE(1, b) + " × " + c + " = " + FE(c + a, b)), g: 6 },
      { t: X(a + " ÷ (" + b + " ÷ " + c + ") = " + FE(c + a, b)), ok: 1, w: "", g: 7 }, { t: X(a + " ÷ (" + b + " ÷ " + c + ") = " + FE(a, c + b)), ok: 0, w: X(a + " ÷ " + FE(b, c) + " = " + a + " × " + FE(c, b) + " = " + FE(c + a, b)), g: 7 },
      { t: X(b + " × (" + M + "1) = " + M + b), ok: 1, w: "", g: 8 }, { t: X(b + " × (" + M + "1) = " + M + "1" + b), ok: 0, w: X(b + " × (" + M + "1) = " + M + b) + " (1은 생략해요)", g: 8 },
      { t: X("(" + a + " + " + b + ") × " + d + " = " + d + "(" + a + " + " + b + ")"), ok: 1, w: "", g: 9 }, { t: X("(" + a + " + " + b + ") × " + d + " = " + a + " + " + d + b), ok: 0, w: X("(" + a + " + " + b + ") × " + d + " = " + d + "(" + a + " + " + b + ")"), g: 9 },
      { t: X(a + " + " + a + " + " + a + " = 3" + a), ok: 1, w: "", g: 10 }, { t: X(a + " + " + a + " + " + a + " = " + a + "³"), ok: 0, w: X(a + " + " + a + " + " + a + " = 3" + a) + " (" + a + "³은 " + a + " × " + a + " × " + a + ")", g: 10 },
      { t: X(a + " ÷ " + b + " ÷ " + d + " = " + FE(a, d + b)), ok: 1, w: "", g: 12 }, { t: X(a + " ÷ " + b + " ÷ " + d + " = " + FE(d + a, b)), ok: 0, w: X(a + " ÷ " + b + " ÷ " + d + " = " + a + " × " + FE(1, b) + " × " + FE(1, d) + " = " + FE(a, d + b)), g: 12 }
    ];
    if (c === d) return null;
    return TF("다음 중 곱셈 기호 ×와 나눗셈 기호 ÷를 생략하여 나타낸 것으로 ", items, mode, "나눗셈은 역수의 곱셈으로 바꾼 뒤 ×를 생략해요.");
  }); }
  function e_write() { return retry(function () {
    var n = ri(3, 9), v = ri(3, 9), p = pick([10, 20, 30, 40]), m = pick([200, 300, 400, 500]), k = ri(2, 5), j = ri(2, 6), mode = MODE();
    var pf = function (pp, x) { return pq([[[pp, 100], x]]); };
    var items = [
      { t: "한 개에 a원인 과자 " + n + "개의 가격은 " + X(n + "a") + "원이다.", ok: 1, w: "", g: 1 }, { t: "한 개에 a원인 과자 " + n + "개의 가격은 " + X("(a + " + n + ")") + "원이다.", ok: 0, w: "a × " + n + " = " + n + "a(원)", g: 1 },
      { t: "x km의 거리를 시속 " + v + " km로 갈 때 걸리는 시간은 " + X(FE("x", v)) + "시간이다.", ok: 1, w: "", g: 2 }, { t: "x km의 거리를 시속 " + v + " km로 갈 때 걸리는 시간은 " + X(v + "x") + "시간이다.", ok: 0, w: "(시간) = (거리) ÷ (속력) = " + FE("x", v) + "(시간)", g: 2 },
      { t: "a원의 " + p + "%는 " + X(pf(p, "a")) + "원이다.", ok: 1, w: "", g: 3 }, { t: "a원의 " + p + "%는 " + X(p + "a") + "원이다.", ok: 0, w: "a × " + FE(p, 100) + " = " + pf(p, "a") + "(원)", g: 3 },
      { t: "정가가 x원인 물건을 " + p + "% 할인한 가격은 " + X(pf(100 - p, "x")) + "원이다.", ok: 1, w: "", g: 4 }, { t: "정가가 x원인 물건을 " + p + "% 할인한 가격은 " + X("(x " + M + " " + p + ")") + "원이다.", ok: 0, w: "x " + M + " " + FE(p, 100) + "x = " + pf(100 - p, "x") + "(원)", g: 4 },
      { t: "십의 자리의 숫자가 a, 일의 자리의 숫자가 b인 두 자리 자연수는 " + X("10a + b") + "이다.", ok: 1, w: "", g: 5 }, { t: "십의 자리의 숫자가 a, 일의 자리의 숫자가 b인 두 자리 자연수는 " + X("ab") + "이다.", ok: 0, w: "10 × a + b = 10a + b", g: 5 },
      { t: "한 변의 길이가 a cm인 정사각형의 둘레의 길이는 " + X("4a") + " cm이다.", ok: 1, w: "", g: 6 }, { t: "한 변의 길이가 a cm인 정사각형의 둘레의 길이는 " + X("a⁴") + " cm이다.", ok: 0, w: "a × 4 = 4a(cm)", g: 6 },
      { t: "농도가 a%인 소금물 " + m + " g에 들어 있는 소금의 양은 " + X((m / 100) + "a") + " g이다.", ok: 1, w: "", g: 7 }, { t: "농도가 a%인 소금물 " + m + " g에 들어 있는 소금의 양은 " + X(m + "a") + " g이다.", ok: 0, w: FE("a", 100) + " × " + m + " = " + (m / 100) + "a(g)", g: 7 },
      { t: "x의 " + k + "배보다 " + j + "만큼 작은 수는 " + X(k + "x " + M + " " + j) + "이다.", ok: 1, w: "", g: 8 }, { t: "x의 " + k + "배보다 " + j + "만큼 작은 수는 " + X(k + "(x " + M + " " + j + ")") + "이다.", ok: 0, w: "x × " + k + " " + M + " " + j + " = " + k + "x " + M + " " + j, g: 8 },
      { t: "a시간 b분은 " + X("(60a + b)") + "분이다.", ok: 1, w: "", g: 9 }, { t: "a시간 b분은 " + X("(a + b)") + "분이다.", ok: 0, w: "1시간은 60분이므로 (60a + b)분", g: 9 }
    ];
    return TF("다음 중 문자를 사용하여 나타낸 식으로 ", items, mode, "", { wide: 1 });
  }); }
  var VAL_T = [[[1, 2, 0], [-1, 1, 1], [2, 0, 1]], [[-1, 2, 0], [3, 0, 1]], [[2, 1, 0], [-1, 0, 2]], [[1, 3, 0], [1, 0, 1]], [[3, 1, 1], [-1, 0, 2], [1, 0, 0]], [[-2, 2, 0], [1, 1, 1]], [[1, 1, 0], [-1, 0, 3]], [[1, 2, 0], [1, 0, 2], [-1, 1, 0]]];
  function e_val() { return retry(function () {
    var T = pick(VAL_T), a = nz(-4, 4), b = nz(-4, 4), L = pick([["a", "b"], ["x", "y"]]); if (a === b) return null;
    if (!T.some(function (t) { return (t[1] % 2 === 0 && t[1] && a < 0) || (t[2] % 2 === 0 && t[2] && b < 0); })) return null;
    var ans = monoVal(T, a, b), e1 = monoVal(T, a, b, true), e2 = monoVal(T, b, a), e3 = monoVal(T, -a, -b);
    return mcNum(L[0] + " = " + num(a) + ", " + L[1] + " = " + num(b) + "일 때, " + X(monoSum(T, L[0], L[1])) + "의 값은?", ans, [e1, e2, e3],
      "음수를 대입할 때는 괄호를 씌워요. → " + T.map(function (t, i) { var body = (Math.abs(t[0]) === 1 && (t[1] || t[2]) ? "" : Math.abs(t[0]) + (t[1] || t[2] ? " × " : "")) + [[a, t[1]], [b, t[2]]].filter(function (z) { return z[1]; }).map(function (z) { return (z[0] < 0 ? "(" + num(z[0]) + ")" : num(z[0])) + (z[1] > 1 ? sup(z[1]) : ""); }).join(" × "); return (i ? (t[0] < 0 ? " " + M + " " : " + ") : (t[0] < 0 ? M : "")) + body; }).join("") + " = " + num(ans), { ok: OK.int });
  }); }
  function e_valFrac() { return retry(function () {
    var p = ri(2, 5), q = ri(2, 5), sx = pick([1, -1]), sy = pick([1, -1]), x = Q(sx, p), y = Q(sy, q), c = nz(-6, 6), d = nz(-6, 6), e = pick([0, nz(-12, 12)]);
    // c/x + d/y + e·xy
    var t1 = qd(Q(c), x), t2 = qd(Q(d), y), t3 = qm(Q(e), qm(x, y)), ans = qa(qa(t1, t2), t3);
    if (!isInt(ans) && e === 0) return null; if (e && !isInt(t3)) return null;
    var expr = (c < 0 ? M : "") + FE(Math.abs(c), "x") + (d < 0 ? " " + M + " " : " + ") + FE(Math.abs(d), "y") + (e ? (e < 0 ? " " + M + " " : " + ") + (Math.abs(e) === 1 ? "" : Math.abs(e)) + "xy" : "");
    var e1 = qa(qa(qm(Q(c), x), qm(Q(d), y)), t3), e2 = qa(qa(neg(t1), t2), t3), e3 = qa(qa(t1, neg(t2)), t3);
    return mcNum("x = " + X(F(x)) + ", y = " + X(F(y)) + "일 때, " + X(expr) + "의 값은?", ans, [e1, e2, e3],
      sfe(c, "x") + " = " + num(c) + " ÷ x = " + num(c) + " ÷ " + P(x) + " = " + F(t1) + ", " + sfe(d, "y") + " = " + F(t2) + (e ? ", " + (e === 1 ? "" : e === -1 ? M : num(e)) + "xy = " + F(t3) : "") + " → " + F(ans));
  }); }
  function e_terms() { return retry(function () {
    var A = nz(-5, 5), Bq = pick([Q(nz(-5, 5)), Q(pick([1, -1]), ri(2, 5)), Q(nz(-7, 7), ri(2, 5))]), C = nz(-9, 9), quad = pick([1, 1, 0]), mode = MODE();
    if (isInt(Bq) && Math.abs(Bq[0]) === 1) return null;
    var ex = quad ? pq([[A, "x²"], [Bq, "x"], [C, ""]]) : pq([[Bq, "x"], [A, "y"], [C, ""]]);
    var items = [
      { t: "항은 3개이다.", ok: 1, w: "", g: 1 }, { t: "항은 " + pick([2, 4]) + "개이다.", ok: 0, w: "", g: 1 },
      { t: "상수항은 " + num(C) + "이다.", ok: 1, w: "", g: 2 }, { t: "상수항은 " + num(-C) + "이다.", ok: 0, w: "상수항은 부호까지 생각하여 " + ye(num(C)) + ".", g: 2 },
      { t: "x의 계수는 " + X(F(Bq)) + "이다.", ok: 1, w: "", g: 3 }, { t: "x의 계수는 " + X(F(isInt(Bq) ? neg(Bq) : Q(Bq[1] * (Bq[0] < 0 ? -1 : 1), Math.abs(Bq[0])))) + "이다.", ok: 0, w: "x의 계수는 " + ye(F(Bq)) + ".", g: 3 },
      { t: (quad ? "x²의 계수는 " : "y의 계수는 ") + num(A) + "이다.", ok: 1, w: "", g: 4 }, { t: (quad ? "x²의 계수는 " : "y의 계수는 ") + num(-A) + "이다.", ok: 0, w: (quad ? "x²의 계수는 " : "y의 계수는 ") + ye(num(A)) + ".", g: 4 },
      { t: "다항식의 차수는 " + (quad ? 2 : 1) + "이다.", ok: 1, w: "", g: 5 }, { t: "다항식의 차수는 " + (quad ? 3 : 2) + "이다.", ok: 0, w: "차수가 가장 큰 항의 차수가 " + (quad ? 2 : 1) + "이므로 다항식의 차수는 " + ye(String(quad ? 2 : 1)) + ".", g: 5 },
      { t: quad ? "일차식이 아니다." : "일차식이다.", ok: 1, w: "", g: 6 }, { t: quad ? "일차식이다." : "x에 대한 이차식이다.", ok: 0, w: quad ? "차수가 2이므로 일차식이 아니에요." : "차수가 1인 일차식이에요.", g: 6 }
    ];
    if (Bq[1] === 1 && Math.abs(Bq[0]) === 1) return null;
    items[1].w = "항은 " + ex.split(/ (?=[+−] )/).map(function (s) { return s.replace(/^\+ /, "").replace(/^− /, M); }).join(", ") + "의 3개예요.";
    return TF("다항식 " + X(ex) + "에 대한 설명으로 ", items, mode, "");
  }); }
  function e_islin() { return retry(function () {
    var a = ri(2, 9), b = ri(1, 9), c = ri(2, 5), yes = pick([1, 0]), Y = [], N = [];
    Y.push({ t: X(FE("x", a) + " + " + b), w: "x의 계수가 " + FE(1, a) + "인 일차식이에요." });
    Y.push({ t: X("0.5x " + M + " " + b), w: "x의 차수가 1이에요." });
    Y.push({ t: X(FE("x + " + b, c)), w: FE(1, c) + "x + " + FE(b, c) + " → 일차식이에요." });
    Y.push({ t: X("x² " + M + " x² + " + a + "x"), w: "정리하면 " + a + "x → 일차식이에요." });
    Y.push({ t: X(M + "x"), w: "x의 계수가 " + M + "1인 일차식이에요." });
    N.push({ t: X(FE(a, "x") + " + " + b), w: "분모에 문자가 있으면 다항식이 아니에요." });
    N.push({ t: X("x² + " + a + "x"), w: "차수가 2예요." });
    N.push({ t: X(String(b * a)), w: "상수항뿐이라 차수가 0이에요." });
    N.push({ t: X("0 × x + " + b), w: "정리하면 " + b + " → 일차식이 아니에요." });
    N.push({ t: X(a + "x " + M + " " + a + "x + " + b), w: "정리하면 " + b + " → 일차식이 아니에요." });
    N.push({ t: X("x(x + " + b + ")"), w: poly([[1, "x²"], [b, "x"]]) + " → 차수가 2예요." });
    return mcTF("다음 중 일차식" + (yes ? "인 것은?" : "이 아닌 것은?"), yes ? "옳은" : "옳지 않은", Y, N, "", { all: true });
  }); }
  function e_like() { return retry(function () {
    var a = ri(2, 9), b = ri(2, 7), yes = pick([1, 0]), Y = [], N = [];
    Y.push({ t: X(a + "x, " + M + FE("x", b)), w: "문자와 차수가 같아요." });
    Y.push({ t: X(M + a + ", " + FE(1, b)), w: "상수항끼리는 동류항이에요." });
    Y.push({ t: X(a + "a², " + M + "a²"), w: "문자와 차수가 같아요." });
    Y.push({ t: X("xy, " + b + "yx"), w: "yx = xy이므로 동류항이에요." });
    N.push({ t: X(a + "x, " + a + "x²"), w: "차수가 달라요." });
    N.push({ t: X("a, " + b + "ab"), w: "문자가 달라요." });
    N.push({ t: X(a + "x, " + a + "y"), w: "문자가 달라요." });
    N.push({ t: X("x², y²"), w: "문자가 달라요." });
    N.push({ t: X(b + "x, " + b), w: "문자가 있는 항과 상수항은 동류항이 아니에요." });
    N.push({ t: X(FE(1, "x") + ", " + a + "x"), w: FE(1, "x") + "은 분모에 문자가 있어 다항식의 항이 아니에요." });
    return mcTF("다음 중 동류항끼리 짝 지은 것" + (yes ? "은?" : "이 아닌 것은?"), yes ? "옳은" : "옳지 않은", Y, N, "문자와 차수가 각각 같은 항이 동류항이에요.", { all: true });
  }); }
  function e_simp() { return retry(function () {
    var a = nz(-5, 5), b = nz(-6, 6), c = nz(-9, 9), d = ri(2, 6), e = nz(-6, 6), f = nz(-9, 9);
    var X1 = a * b - d * e, C1 = a * c - d * f; if (!X1 || Math.abs(a) === 1) return null;
    var t = cp(a, lin(b, c)) + " " + M + " " + cp(d, lin(e, f));
    var ws = [[X1, a * c + d * f], [X1, a * c - f], [X1, c - d * f], [a * b + d * e, C1], [a * b + d * e, a * c + d * f], [X1, -C1]].filter(function (w) { return w[0] !== X1 || w[1] !== C1; });
    return mcStr(X(t) + joE(")", "을") + " 간단히 하면?", X(lin(X1, C1)), ws.map(function (w) { return X(lin(w[0], w[1])); }),
      "분배법칙으로 괄호를 풀면 " + lin(a * b, a * c) + " " + M + " " + (d * e < 0 ? "(" + lin(d * e, d * f) + ")" : lin(d * e, d * f).replace(/^/, "")) + " = " + poly([[a * b, "x"], [a * c, ""], [-d * e, "x"], [-d * f, ""]]) + " = " + lin(X1, C1));
  }); }
  function cp(k, inner) { return (k === 1 ? "" : k === -1 ? M : num(k)) + "(" + inner + ")"; }
  function fracPair() {
    return retry(function () {
      var p = pick([2, 3, 4, 5, 6]), q = pick([2, 3, 4, 6, 8]), a = nz(-5, 5), b = nz(-9, 9), c = nz(-5, 5), d = nz(-9, 9), op = pick(["+", M]);
      if (p === q || gcd(Math.abs(a), p) === p && gcd(Math.abs(b), p) === p) return null;
      var sgn_ = op === "+" ? 1 : -1, X1 = qa(Q(a, p), Q(sgn_ * c, q)), C1 = qa(Q(b, p), Q(sgn_ * d, q)); if (!X1[0] || !C1[0]) return null;
      var L = lcm(p, q);
      return { p: p, q: q, a: a, b: b, c: c, d: d, op: op, s: sgn_, X1: X1, C1: C1, L: L,
        t: (a < 0 ? M : "") + FE(lin(Math.abs(a), a < 0 ? -b : b), p) + " " + op + " " + FE(lin(c, d), q) };
    });
  }
  function e_frac() { return retry(function () {
    var D = fracPair(), s = D.s, ws = [];
    ws.push([qa(Q(D.a, D.p), Q(s * D.c, D.q)), qa(Q(D.b, D.p), Q(D.d, D.q))]);               // 뒤 분자의 상수항 부호를 안 바꿈
    ws.push([Q(D.a * D.L / D.p + s * D.c * D.L / D.q), Q(D.b * D.L / D.p + s * D.d * D.L / D.q)]); // 분모를 없애 버림
    ws.push([qa(Q(D.a, D.p), Q(-s * D.c, D.q)), qa(Q(D.b, D.p), Q(-s * D.d, D.q))]);         // 연산 부호 반대
    ws.push([Q(D.a + s * D.c, D.L), Q(D.b + s * D.d, D.L)]);                                  // 분자끼리 그냥 더함
    ws.push([D.X1, neg(D.C1)]);
    var show = function (w) { return X(linQ(w[0], w[1])); };
    var key = function (w) { return w[0][0] + "/" + w[0][1] + ":" + w[1][0] + "/" + w[1][1]; }, seen = {}; seen[key([D.X1, D.C1])] = 1;
    ws = ws.filter(function (w) { if (seen[key(w)] || !w[0][0]) return false; seen[key(w)] = 1; return true; });
    var top = D.L / D.p, bot = D.L / D.q;
    return mcStr(X(D.t) + joE(")", "을") + " 간단히 하면?", show([D.X1, D.C1]), ws.map(show),
      "분모를 " + D.L + jo(D.L, "으로") + " 통분하면 " + FE(top === 1 ? lin(D.a, D.b) : cp(top, lin(D.a, D.b)) + " " + D.op + " " + (bot === 1 ? "(" + lin(D.c, D.d) + ")" : cp(bot, lin(D.c, D.d))), D.L) + " = " + FE(lin(D.a * top + s * D.c * bot, D.b * top + s * D.d * bot), D.L) + " = " + linQ(D.X1, D.C1));
  }); }
  function e_coef() { return retry(function () {
    var D = fracPair(), ask = pick(["a + b", "ab", "a " + M + " b"]), f = function (x, y) { return ask === "a + b" ? qa(x, y) : ask === "ab" ? qm(x, y) : qs(x, y); };
    var ans = f(D.X1, D.C1), w1 = f(qa(Q(D.a, D.p), Q(D.s * D.c, D.q)), qa(Q(D.b, D.p), Q(D.d, D.q))), w2 = f(D.C1, D.X1), w3 = f(Q(D.a * D.L / D.p + D.s * D.c * D.L / D.q), Q(D.b * D.L / D.p + D.s * D.d * D.L / D.q));
    return mcNum(X(D.t) + joE(")", "을") + " 간단히 하였을 때, x의 계수를 a, 상수항을 b라 하자. " + ask + "의 값은?", ans, [w1, w2, w3, neg(ans)],
      "간단히 하면 " + linQ(D.X1, D.C1) + "이므로 a = " + F(D.X1) + ", b = " + F(D.C1) + " → " + ask + " = " + F(ans));
  }); }
  function e_div() { return retry(function () {
    var m = ri(2, 5), n = ri(1, 4), sg = pick([1, -1]); if (gcd(m, n) !== 1) return null;
    var a = nz(-4, 4) * m, b = nz(-4, 4) * m, r = Q(sg * m, n); // (ax + b) ÷ r
    var X1 = qd(Q(a), r), C1 = qd(Q(b), r); if (n === 1 && m === 1) return null;
    var rt = sg < 0 ? "(" + M + F(Q(m, n)) + ")" : F(Q(m, n));
    var ws = [[qm(Q(a), r), qm(Q(b), r)], [X1, neg(C1)], [neg(X1), C1], [neg(X1), neg(C1)], [Q(a / m), Q(b / m)]];
    var seen = {}; seen[X1 + ":" + C1] = 1; ws = ws.filter(function (w) { var k = w[0] + ":" + w[1]; if (seen[k]) return false; seen[k] = 1; return true; });
    return mcStr(X("(" + lin(a, b) + ") ÷ " + rt) + joE(")", "을") + " 간단히 하면?", X(linQ(X1, C1)), ws.map(function (w) { return X(linQ(w[0], w[1])); }),
      "나누는 수의 역수 " + P(qd(Q(1), r)) + joE(F(qd(Q(1), r)), "을") + " 곱해요. → (" + lin(a, b) + ") × " + P(qd(Q(1), r)) + " = " + linQ(X1, C1));
  }); }
  function e_AB() { return retry(function () {
    var a1 = nz(-4, 4), b1 = nz(-6, 6), a2 = nz(-4, 4), b2 = nz(-6, 6), p = ri(2, 4), q = nz(-3, 3), r = ri(1, 3);
    // pA − r(A − qB) → (p − r)A + rqB
    var kA = p - r, kB = r * q, X1 = kA * a1 + kB * a2, C1 = kA * b1 + kB * b2; if (!X1 || !kA) return null;
    var expr = p + "A " + M + " " + (r === 1 ? "" : r) + "(A " + (q < 0 ? "+ " + (q === -1 ? "" : -q) : M + " " + (q === 1 ? "" : q)) + "B)";
    var ws = [[(p + r) * a1 + kB * a2, (p + r) * b1 + kB * b2], [kA * a1 - kB * a2, kA * b1 - kB * b2], [X1, kA * b1 - kB * b2], [kA * a1 + q * a2, kA * b1 + q * b2], [X1, -C1]].filter(function (w) { return w[0] !== X1 || w[1] !== C1; });
    return mcStr("A = " + X(lin(a1, b1)) + ", B = " + X(lin(a2, b2)) + "일 때, " + X(expr) + joE(")", "을") + " x에 대한 식으로 나타내면?", X(lin(X1, C1)), ws.map(function (w) { return X(lin(w[0], w[1])); }),
      "먼저 식을 간단히 하면 " + expr + " = " + poly([[kA, "A"], [kB, "B"]]) + " → " + poly([[kA, "A"], [kB, "B"]]).replace(/A/, "(" + lin(a1, b1) + ")").replace(/B/, "(" + lin(a2, b2) + ")") + " = " + lin(X1, C1));
  }); }
  function e_box() { return retry(function () {
    var a = nz(-6, 6), b = nz(-9, 9), c = nz(-6, 6), d = nz(-9, 9), kind = pick([0, 1, 2]);
    var ans, txt, w;
    if (kind === 0) { ans = [c + a, d + b]; txt = "□ " + M + " (" + lin(a, b) + ") = " + lin(c, d); w = [[c - a, d - b], [c + a, d - b], [a - c, b - d]]; }
    else if (kind === 1) { ans = [a - c, b - d]; txt = "(" + lin(a, b) + ") " + M + " □ = " + lin(c, d); w = [[c - a, d - b], [a + c, b + d], [a - c, b + d]]; }
    else { ans = [c - a, d - b]; txt = "(" + lin(a, b) + ") + □ = " + lin(c, d); w = [[c + a, d + b], [a - c, b - d], [c - a, d + b]]; }
    if (!ans[0]) return null;
    w.push([ans[0], -ans[1]]); w.push([-ans[0], ans[1]]);
    w = w.filter(function (z) { return z[0] && (z[0] !== ans[0] || z[1] !== ans[1]); });
    return mcStr("다음 □ 안에 알맞은 식은?<br>" + X(txt), X(lin(ans[0], ans[1])), w.map(function (z) { return X(lin(z[0], z[1])); }),
      kind === 0 ? "□ = " + lin(c, d) + " + (" + lin(a, b) + ") = " + lin(ans[0], ans[1]) : kind === 1 ? "□ = (" + lin(a, b) + ") " + M + " (" + lin(c, d) + ") = " + lin(ans[0], ans[1]) : "□ = " + lin(c, d) + " " + M + " (" + lin(a, b) + ") = " + lin(ans[0], ans[1]));
  }); }
  function e_wrong() { return retry(function () {
    var a = nz(-6, 6), b = nz(-9, 9), c = nz(-6, 6), d = nz(-9, 9), add = pick([0, 1]); // add: 더해야 할 것을 뺐다
    var P0 = add ? [c + a, d + b] : [c - a, d - b], ans = add ? [P0[0] + a, P0[1] + b] : [P0[0] - a, P0[1] - b];
    if (!ans[0] || !P0[0]) return null;
    var ws = [P0, [c, d], add ? [c - a, d - b] : [c + a, d + b], [ans[0], -ans[1]], [c + 3 * a * (add ? 1 : -1), d + 3 * b * (add ? 1 : -1)]].filter(function (z) { return z[0] && (z[0] !== ans[0] || z[1] !== ans[1]); });
    return mcStr("어떤 다항식에 " + X(lin(a, b)) + joE(lin(a, b), "을") + " " + (add ? "더해야 할 것을 잘못하여 뺐더니" : "빼야 할 것을 잘못하여 더했더니") + " " + X(lin(c, d)) + joE(lin(c, d), "이") + " 되었다. 바르게 계산한 식은?", X(lin(ans[0], ans[1])), ws.map(function (z) { return X(lin(z[0], z[1])); }),
      "어떤 다항식은 " + lin(c, d) + (add ? " + (" : " " + M + " (") + lin(a, b) + ") = " + lin(P0[0], P0[1]) + " → 바르게 계산하면 " + lin(P0[0], P0[1]) + (add ? " + (" : " " + M + " (") + lin(a, b) + ") = " + lin(ans[0], ans[1]));
  }); }
  // 성냥개비 그림: kind 0 정사각형(3n + 1), 1 삼각형(2n + 1), 2 육각형(5n + 1)
  var PAT = [{ name: "정사각형", a: 3, b: 1 }, { name: "정삼각형", a: 2, b: 1 }, { name: "정육각형", a: 5, b: 1 }];
  function patSvg(kind) {
    var s = "", x0 = 6, u = 14, st = '" stroke="#1f3a5f" stroke-width="2" stroke-linecap="round"/>';
    var line = function (x1, y1, x2, y2) { s += '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + st; };
    for (var n = 1; n <= 3; n++) {
      var y = 34;
      if (kind === 0) { for (var i = 0; i < n; i++) { line(x0 + i * u, y, x0 + (i + 1) * u, y); line(x0 + i * u, y - u, x0 + (i + 1) * u, y - u); } for (var j = 0; j <= n; j++) line(x0 + j * u, y, x0 + j * u, y - u); s += '<text x="' + (x0 + n * u / 2) + '" y="49" font-size="9" text-anchor="middle" fill="#222">[' + n + "]</text>"; x0 += n * u + 26; }
      else if (kind === 1) { var h = u * 0.866, pts = []; for (var t = 0; t <= n + 1; t++) pts.push(t % 2 ? [x0 + t * u / 2, y - h] : [x0 + t * u / 2, y]);
        for (var k = 0; k <= n; k++) line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1]);
        for (var m = 0; m + 1 <= n; m++) line(pts[m][0], pts[m][1], pts[m + 2][0], pts[m + 2][1]);
        s += '<text x="' + (x0 + (n + 1) * u / 4) + '" y="49" font-size="9" text-anchor="middle" fill="#222">[' + n + "]</text>"; x0 += (n + 1) * u / 2 + 26; }
      else { var r = 8, cy = y - 8; for (var hh = 0; hh < n; hh++) { var cx = x0 + r + hh * r * 1.732; for (var e = 0; e < 6; e++) { if (hh > 0 && e === 3) continue; var a1 = Math.PI / 6 + e * Math.PI / 3, a2 = a1 + Math.PI / 3; line(cx + r * Math.cos(a1), cy + r * Math.sin(a1), cx + r * Math.cos(a2), cy + r * Math.sin(a2)); } }
        s += '<text x="' + (x0 + r + (n - 1) * r * 0.866) + '" y="49" font-size="9" text-anchor="middle" fill="#222">[' + n + "]</text>"; x0 += 2 * r + (n - 1) * r * 1.732 + 26; }
    }
    return '<svg class="pat" viewBox="0 0 ' + Math.round(x0 - 20) + ' 52" aria-hidden="true">' + s + "</svg>"; // 그림 너비에 맞춘 틀
  }
  function e_pattern() { return retry(function () {
    var kind = ri(0, 2), Pt = PAT[kind], n = ri(10, 30), ask = pick([0, 1]), ans = Pt.a * n + Pt.b;
    var head = "다음 그림과 같이 성냥개비를 사용하여 " + Pt.name + " 모양을 이어 붙여 만들고 있다. " + '<span class="patq">' + patSvg(kind) + "</span>";
    var per = { 0: 4, 1: 3, 2: 6 }[kind];
    if (ask) return mcStr(head + Pt.name + " n개를 만드는 데 필요한 성냥개비의 개수를 n을 사용한 식으로 나타내면?", X(lin(Pt.a, Pt.b, "n")), [X(per + "n"), X(lin(Pt.a, 0, "n")), X(lin(Pt.a + 1, -1, "n")), X(lin(Pt.a, -1, "n")), X(lin(Pt.a, 2, "n"))],
      "처음 1개에 " + (Pt.a + 1) + "개, 하나 늘 때마다 " + Pt.a + "개씩 더 필요해요. → " + (Pt.a + 1) + " + " + Pt.a + "(n " + M + " 1) = " + lin(Pt.a, Pt.b, "n"));
    return mcNum(head + Pt.name + " " + n + "개를 만드는 데 필요한 성냥개비는 몇 개인가?", ans, [per * n, Pt.a * n, ans + Pt.a, ans - 1],
      Pt.name + " n개에 필요한 성냥개비는 " + "(" + lin(Pt.a, Pt.b, "n") + ")개 → n = " + n + "일 때 " + Pt.a + " × " + n + " + " + Pt.b + " = " + ans + "(개)", { ok: OK.nat, u: "개" });
  }); }
  function e_formula() { return retry(function () {
    var kind = ri(0, 2), ans, txt, s, errs;
    if (kind === 0) { var a = ri(15, 30), h = 500 * ri(1, 6); ans = a - 6 * h / 1000; txt = "지면의 기온이 " + a + "°C이고, 지면에서 100 m 높아질 때마다 기온이 0.6°C씩 내려간다. 지면에서 높이가 x m인 곳의 기온을 x를 사용한 식으로 나타낼 때, 높이가 " + cm(h) + " m인 곳의 기온은?";
      s = "1 m 높아질 때마다 0.006°C씩 내려가므로 기온은 (" + a + " " + M + " 0.006x)°C → x = " + cm(h) + "일 때 " + a + " " + M + " " + dec(6 * h, 3) + " = " + num(ans) + "(°C)"; errs = [a - 0.6 * h / 10, a - 6 * h / 100 / 10 * 10, a + 6 * h / 1000, a - 0.6 * (h / 100) * 10]; return mcNum(txt, ans, errs, s, { u: "°C", ok: OK.int }); }
    if (kind === 1) { var L0 = ri(10, 25), k = pick([0.5, 1.5, 2, 2.5, 3]), w = pick([4, 6, 8, 10, 12]); ans = L0 + k * w; txt = "길이가 " + L0 + " cm인 용수철에 무게가 1 g인 추를 하나 달 때마다 용수철의 길이가 " + k + " cm씩 늘어난다. 무게가 1 g인 추를 x개 달았을 때의 용수철의 길이를 x를 사용한 식으로 나타낼 때, 추를 " + w + "개 달았을 때의 용수철의 길이는?";
      s = "용수철의 길이는 (" + L0 + " + " + k + "x) cm → x = " + w + "일 때 " + L0 + " + " + k + " × " + w + " = " + ans + "(cm)"; return mcNum(txt, ans, [k * w, L0 * k + w, L0 + k + w, (L0 + k) * w], s, { u: " cm", dec: true, ok: OK.pos }); }
    var base = 1000 * ri(3, 6), per = 100 * ri(1, 5), mm = ri(8, 25); ans = base + per * mm;
    txt = "어느 주차장의 주차 요금은 기본요금 " + cm(base) + "원에 1분마다 " + per + "원씩 더해진다. 기본 시간 없이 x분 동안 주차했을 때의 요금을 x를 사용한 식으로 나타낼 때, " + mm + "분 동안 주차했을 때의 요금은?";
    s = "요금은 (" + cm(base) + " + " + per + "x)원 → x = " + mm + "일 때 " + cm(base) + " + " + per + " × " + mm + " = " + cm(ans) + "(원)";
    return mcNum(txt, ans, [per * mm, ans - per, ans + per, ans + 2 * per], s, { u: "원", ok: OK.nat, fmt: function (v) { return cm(v[0]); }, near: function (A) { return [Q(A[0] + 100), Q(A[0] - 100), Q(A[0] + 200)]; } });
  }); }
  function e_cond() { return retry(function () {
    var p = ri(2, 4), a = nz(-4, 4), c = nz(-6, 6), d = nz(-6, 6), b = nz(-9, 9);
    // p(ax + c) − (dx − b) = Ex + G
    var E = p * a - d, G = p * c + b; if (!E) return null;
    var ask = pick(["a + b", "ab"]), ans = ask === "a + b" ? a + b : a * b;
    var vb = function (A_, B_) { return ask === "a + b" ? A_ + B_ : A_ * B_; };
    var aw = (E + d) / p, bw = G + p * c; // 부호 실수로 b를 잘못 구함
    return mcNum(X(p + "(ax" + sc(c) + ") " + M + " (" + lin(d, 0) + " " + M + " b)") + joE(")", "을") + " 간단히 하였더니 " + X(lin(E, G)) + joE(lin(E, G), "이") + " 되었다. 상수 a, b에 대하여 " + ask + "의 값은?", ans, [vb(a, G - p * c === b ? -b : b), vb(aw, bw), vb(-a, b), vb((E - d) / p === Math.floor((E - d) / p) ? (E - d) / p : a + 1, b)],
      "괄호를 풀면 " + p + "ax" + sc(p * c) + " " + (d < 0 ? "+ " + (d === -1 ? "" : -d) : M + " " + (d === 1 ? "" : d)) + "x + b = (" + p + "a" + sc(-d) + ")x" + sc(p * c) + " + b → " + p + "a" + sc(-d) + " = " + num(E) + ", " + num(p * c) + " + b = " + num(G) + " → a = " + num(a) + ", b = " + num(b) + " → " + ask + " = " + num(ans), { ok: OK.int });
  }); }
  function e_shape() { return retry(function () {
    var kind = pick([0, 1]);
    if (kind === 0) { var k = ri(2, 9); return mcStr("가로의 길이가 x cm이고, 세로의 길이가 가로의 길이보다 " + k + " cm 더 긴 직사각형의 둘레의 길이를 x를 사용한 식으로 나타내면?", X("(" + lin(4, 2 * k) + ")") + " cm", [X("(" + lin(2, k) + ")") + " cm", X("(" + lin(4, k) + ")") + " cm", X("x(x + " + k + ")") + " cm", X("(" + lin(2, 2 * k) + ")") + " cm", X("(" + lin(4, 4 * k) + ")") + " cm"],
      "세로의 길이는 (x + " + k + ") cm → 둘레는 2 × {x + (x + " + k + ")} = " + lin(4, 2 * k) + "(cm)"); }
    return mcStr("윗변의 길이가 a cm, 아랫변의 길이가 b cm, 높이가 h cm인 사다리꼴의 넓이를 문자를 사용한 식으로 나타내면?", X(FE("(a + b)h", 2)) + " cm²", [X("(a + b)h") + " cm²", X(FE("abh", 2)) + " cm²", X("(" + FE("a + b", 2) + " + h)") + " cm²", X("2(a + b)h") + " cm²", X(FE("(a + b)", "2h")) + " cm²"],
      "(사다리꼴의 넓이) = " + FE(1, 2) + " × {(윗변) + (아랫변)} × (높이) = " + FE("(a + b)h", 2) + "(cm²)");
  }); }
  // 서술형
  function es_frac() { return retry(function () {
    var D = fracPair(), top = D.L / D.p, bot = D.L / D.q;
    return sr("다음 식을 간단히 하는 과정을 쓰고 답을 구하세요.<br>" + X(D.t), [
      ["통분한 경우", "분모를 " + D.L + jo(D.L, "으로") + " 통분하면 " + FE((top === 1 ? "(" + lin(D.a, D.b) + ")" : cp(top, lin(D.a, D.b))) + " " + D.op + " " + (bot === 1 ? "(" + lin(D.c, D.d) + ")" : cp(bot, lin(D.c, D.d))), D.L), 2],
      ["분자를 간단히 한 경우", "= " + FE(lin(D.a * top + D.s * D.c * bot, D.b * top + D.s * D.d * bot), D.L), 2],
      ["답을 구한 경우", "= " + linQ(D.X1, D.C1), 2]
    ], X(linQ(D.X1, D.C1)));
  }); }
  function es_wrong() { return retry(function () {
    var a = nz(-6, 6), b = nz(-9, 9), c = nz(-6, 6), d = nz(-9, 9), add = pick([0, 1]);
    var P0 = add ? [c + a, d + b] : [c - a, d - b], ans = add ? [P0[0] + a, P0[1] + b] : [P0[0] - a, P0[1] - b];
    if (!ans[0] || !P0[0]) return null;
    return sr("어떤 다항식에 " + X(lin(a, b)) + joE(lin(a, b), "을") + " " + (add ? "더해야 할 것을 잘못하여 뺐더니" : "빼야 할 것을 잘못하여 더했더니") + " " + X(lin(c, d)) + joE(lin(c, d), "이") + " 되었다. 바르게 계산한 식을 구하는 과정을 쓰고 답을 구하세요.", [
      ["잘못 계산한 식을 세운 경우", "어떤 다항식을 A라 하면 A " + (add ? M : "+") + " (" + lin(a, b) + ") = " + lin(c, d), 2],
      ["어떤 다항식을 구한 경우", "A = " + lin(c, d) + (add ? " + (" : " " + M + " (") + lin(a, b) + ") = " + lin(P0[0], P0[1]), 2],
      ["바르게 계산한 식을 구한 경우", lin(P0[0], P0[1]) + (add ? " + (" : " " + M + " (") + lin(a, b) + ") = " + lin(ans[0], ans[1]), 2]
    ], X(lin(ans[0], ans[1])));
  }); }
  function es_AB() { return retry(function () {
    var a1 = nz(-4, 4), b1 = nz(-6, 6), a2 = nz(-4, 4), b2 = nz(-6, 6), p = ri(2, 4), q = ri(2, 3), r = ri(1, 3);
    // pA − {qB − r(A − B)} = (p + r)A − (q + r)B
    var kA = p + r, kB = -(q + r), X1 = kA * a1 + kB * a2, C1 = kA * b1 + kB * b2; if (!X1) return null;
    var expr = p + "A " + M + " {" + q + "B " + M + " " + (r === 1 ? "" : r) + "(A " + M + " B)}";
    return sr("A = " + X(lin(a1, b1)) + ", B = " + X(lin(a2, b2)) + "일 때, " + X(expr) + joE("}", "을") + " x에 대한 식으로 나타내는 과정을 쓰고 답을 구하세요.", [
      ["주어진 식을 A, B에 대한 식으로 간단히 한 경우", expr + " = " + p + "A " + M + " (" + poly([[r * -1, "A"], [q + r, "B"]]) + ") = " + poly([[kA, "A"], [kB, "B"]]), 3],
      ["A, B에 식을 대입한 경우", poly([[kA, "A"], [kB, "B"]]).replace(/A/, "(" + lin(a1, b1) + ")").replace(/B/, "(" + lin(a2, b2) + ")"), 1],
      ["답을 구한 경우", "= " + poly([[kA * a1, "x"], [kA * b1, ""], [kB * a2, "x"], [kB * b2, ""]]) + " = " + lin(X1, C1), 2]
    ], X(lin(X1, C1)));
  }); }
  function es_pattern() { return retry(function () {
    var kind = ri(0, 2), Pt = PAT[kind], N = Pt.a * ri(10, 30) + Pt.b;
    var n = (N - Pt.b) / Pt.a;
    return sr("다음 그림과 같이 성냥개비를 사용하여 " + Pt.name + " 모양을 이어 붙여 만들고 있다. " + '<span class="patq">' + patSvg(kind) + "</span>" + "성냥개비 " + N + "개를 모두 사용하여 만들 수 있는 " + Pt.name + "은 몇 개인지 구하는 과정을 쓰고 답을 구하세요.", [
      ["규칙을 찾은 경우", "처음 1개에 " + (Pt.a + 1) + "개, " + Pt.name + "이 1개 늘 때마다 성냥개비가 " + Pt.a + "개씩 더 필요해요.", 2],
      [Pt.name + " n개에 필요한 성냥개비의 개수를 식으로 나타낸 경우", (Pt.a + 1) + " + " + Pt.a + "(n " + M + " 1) = " + lin(Pt.a, Pt.b, "n"), 2],
      ["답을 구한 경우", lin(Pt.a, Pt.b, "n") + " = " + N + " → " + Pt.a + "n = " + (N - Pt.b) + " → n = " + n, 2]
    ], n + "개");
  }); }
  function es_cond() { return retry(function () {
    var p = ri(2, 5), q = ri(2, 5), a = nz(-4, 4), b = nz(-9, 9), c = nz(-4, 4), d = nz(-9, 9); if (p === q) return null;
    // (ax + b)/p − (cx + d)/q 의 x의 계수와 상수항의 합
    var L = lcm(p, q), X1 = qs(Q(a, p), Q(c, q)), C1 = qs(Q(b, p), Q(d, q)), s = qa(X1, C1); if (!X1[0]) return null;
    var t = FE(lin(a, b), p) + " " + M + " " + FE(lin(c, d), q);
    return sr(X(t) + joE(")", "을") + " 간단히 하였을 때, x의 계수와 상수항의 합을 구하는 과정을 쓰고 답을 구하세요.", [
      ["통분하여 분자를 정리한 경우", "= " + FE(cp(L / p, lin(a, b)) + " " + M + " " + cp(L / q, lin(c, d)), L) + " = " + FE(lin(a * L / p - c * L / q, b * L / p - d * L / q), L), 3],
      ["x의 계수와 상수항을 구한 경우", "= " + linQ(X1, C1) + " → x의 계수 " + F(X1) + ", 상수항 " + F(C1), 2],
      ["합을 구한 경우", F(X1) + " + " + P(C1) + " = " + F(s), 1]
    ], X(F(s)));
  }); }
  function es_val() { return retry(function () {
    var p = ri(2, 4), q = ri(2, 4), x = Q(pick([1, -1]), p), y = Q(pick([1, -1]), q), c = nz(-6, 6), d = nz(-6, 6), e = nz(-12, 12);
    var t1 = qd(Q(c), x), t2 = qd(Q(d), y), t3 = qm(Q(e), qm(x, y)), ans = qa(qa(t1, t2), t3); if (!isInt(t3) || p === q) return null;
    var expr = (c < 0 ? M : "") + FE(Math.abs(c), "x") + (d < 0 ? " " + M + " " : " + ") + FE(Math.abs(d), "y") + (e < 0 ? " " + M + " " : " + ") + (Math.abs(e) === 1 ? "" : Math.abs(e)) + "xy";
    return sr("x = " + X(F(x)) + ", y = " + X(F(y)) + "일 때, " + X(expr) + "의 값을 구하는 과정을 쓰고 답을 구하세요.", [
      [sfe(c, "x") + "의 값을 구한 경우", sfe(c, "x") + " = " + num(c) + " ÷ x = " + num(c) + " ÷ " + P(x) + " = " + F(t1), 2],
      [sfe(d, "y") + "의 값을 구한 경우", sfe(d, "y") + " = " + num(d) + " ÷ " + P(y) + " = " + F(t2), 2],
      ["답을 구한 경우", (e === 1 ? "" : e === -1 ? M : num(e)) + "xy = " + num(e) + " × " + P(x) + " × " + P(y) + " = " + F(t3) + " → " + F(t1) + " + " + P(t2) + " + " + P(t3) + " = " + F(ans), 2]
    ], X(F(ans)));
  }); }
  var expr = { id: "expr", name: "문자와 식",
    mc: [[e_omit, 1], [e_write, 1], [e_val, 1], [e_terms, 1], [e_islin, 1], [e_like, 1], [e_simp, 1], [e_valFrac, 2], [e_frac, 2], [e_coef, 2], [e_div, 2], [e_AB, 2], [e_box, 2],
      [e_formula, 2], [e_shape, 2], [e_wrong, 3], [e_pattern, 3], [e_cond, 3]],
    sr: [[es_frac, 2], [es_wrong, 2], [es_AB, 2], [es_val, 3], [es_pattern, 3], [es_cond, 3]] };

  return { prime: prime, intq: intq, expr: expr, _h: { fpow: fpow, fval: fval, randF: randF, SG: SG, rq: rq, rint: rint, neg: neg, qabs: qabs, pi: pi, TF: TF, MODE: MODE, askTF: askTF } };
};
