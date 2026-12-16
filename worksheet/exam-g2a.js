/* 중2 모의고사 단원 (1): 유리수와 순환소수, 식의 계산
   객관식은 [만드는 함수, 난이도(1 쉬움 · 2 보통 · 3 어려움)], 서술형도 같은 모양이에요.
   교재 문제를 옮기지 않고, 학교 시험에 자주 나오는 유형을 숫자와 상황을 바꿔 새로 만들어요. */
window.makeG2a = function (K) {
  "use strict";
  var ri = K.ri, nz = K.nz, pick = K.pick, num = K.num, poly = K.poly, gcd = K.gcd, M = K.M, Q = K.Q, qa = K.qa, qs = K.qs, qm = K.qm, qd = K.qd, qeq = K.qeq, qcmp = K.qcmp, isInt = K.isInt;
  var pq = K.pq, FE = K.FE, F = K.F, P = K.P, pi = K.pi, X = K.X, cm = K.cm, sup = K.sup, bx = K.bx, jo = K.jo, joE = K.joE, joN = K.joN, retry = K.retry, shuffle = K.shuffle, lcm = K.lcm;
  var factStr = K.factStr, factorize = K.factorize, mcNum = K.mcNum, mcStr = K.mcStr, mcList = K.mcList, mcTF = K.mcTF, mcBogi = K.mcBogi, sr = K.sr, OK = K.OK, NUMS = K.NUMS, LT = K.LT, GT = K.GT;
  var NAMES = [["민준", "서연"], ["지호", "하은"], ["도윤", "수아"], ["예준", "지유"], ["시우", "채원"], ["주원", "윤서"]];
  function MODE() { return pick(["옳은", "옳지 않은"]); }
  function askTF(mode) { return mode === "옳은" ? "옳은 것은?" : "옳지 않은 것은?"; }

  /* =================================================================
     유리수와 순환소수
     ================================================================= */
  function expand(n, d) { // n/d (양수) → {ip, pre, cyc}
    var ip = Math.floor(n / d), r = n % d, seen = {}, digs = "";
    while (r && seen[r] === undefined) { seen[r] = digs.length; r *= 10; digs += Math.floor(r / d); r %= d; }
    if (!r) return { ip: ip, pre: digs, cyc: "" };
    return { ip: ip, pre: digs.slice(0, seen[r]), cyc: digs.slice(seen[r]) };
  }
  function dot(c) { return '<span class="rd">' + c + "</span>"; }
  function decH(o) {
    if (!o.pre && !o.cyc) return String(o.ip);
    var c = o.cyc, cs = "";
    if (c.length === 1) cs = dot(c); else if (c) cs = dot(c[0]) + c.slice(1, -1) + dot(c[c.length - 1]);
    return o.ip + "." + o.pre + cs;
  }
  function decLong(o, reps) {
    if (!o.cyc) return decH(o);
    var s = o.ip + "." + o.pre, k = 0; while ((s.length < 7 || k < 2) && k < (reps || 3)) { s += o.cyc; k++; }
    return s + "…";
  }
  function dd(ip, ds, dots) { return ip + "." + ds.split("").map(function (c, i) { return dots.indexOf(i) >= 0 ? dot(c) : c; }).join(""); }
  function nines(n) { return +Array(n + 1).join("9"); }
  function pow10(n) { return Math.pow(10, n); }
  function fracOfDec(o) { // 순환소수 → 분수 {q, n, d, all, front}
    var all = String(o.ip) + o.pre + o.cyc, front = String(o.ip) + o.pre, n = +all - +front, d = nines(o.cyc.length) * pow10(o.pre.length);
    return { q: Q(n, d), n: n, d: d, all: +all, front: +front, k: o.pre.length, L: o.cyc.length };
  }
  function only25(d) { while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5; return d; }
  function primes(n) { return Object.keys(factorize(n)).join(", "); }
  // 규칙에 맞는 순환소수: o = {pl: 순환 안 하는 자리 수, cl: 순환마디 길이, ips: 정수 부분 후보}
  function genRep(o) {
    o = o || {};
    return retry(function () {
      var ip = pick(o.ips || [0, 0, 0, 1, 2, 3]), pl = o.pl !== undefined ? o.pl : pick([0, 0, 1]), cl = o.cl || ri(1, o.maxCyc || 2), pre = "", cyc = "";
      for (var i = 0; i < pl; i++) pre += ri(0, 9);
      for (var j = 0; j < cl; j++) cyc += ri(0, 9);
      if (/^0+$/.test(cyc) || /^9+$/.test(cyc)) return null;
      if (cl >= 2 && /^(.)\1+$/.test(cyc)) return null;
      if (cl === 3 && cyc[0] === cyc[2]) return null;
      if (pl && pre[pre.length - 1] === cyc[cyc.length - 1]) return null;
      var r = { ip: ip, pre: pre, cyc: cyc }, f = fracOfDec(r), ch = expand(f.q[0], f.q[1]);
      if (ch.ip !== ip || ch.pre !== pre || ch.cyc !== cyc) return null; // 표준 모양인지 다시 확인
      return { o: r, f: f };
    });
  }
  function convSol(r) { // 10의 거듭제곱을 곱해 빼는 풀이
    var f = r.f, o = r.o, k = f.k, L = f.L, big = pow10(k + L), small = pow10(k);
    return "x = " + decLong(o) + "라 하면 " + cm(big) + "x " + M + " " + (k ? cm(small) + "x" : "x") + " = " + (f.front ? f.all + " " + M + " " + f.front + " = " : "") + f.n + " → " + cm(f.d) + "x = " + f.n + " → x = " + FE(f.n, f.d) + (f.q[1] !== f.d ? " = " + F(f.q) : "");
  }
  function wrongNotes(o) { // 흔히 잘못 찍는 점
    var k = o.pre.length, L = o.cyc.length, ds = o.pre + o.cyc, out = [];
    if (k) out.push(dd(o.ip, ds, [0, k + L - 1]));                 // 순환하지 않는 숫자에도 점
    if (L === 3) out.push(dd(o.ip, ds, [k, k + 1, k + 2]));         // 모든 숫자에 점
    if (L >= 2) out.push(dd(o.ip, ds, [k]));                         // 점을 하나만
    if (L === 2) out.push(dd(o.ip, ds + o.cyc[0], [k, k + 2]));      // 순환마디를 지나쳐 점
    return out;
  }
  function repList(n, opt) {
    var list = [], seen = {};
    while (list.length < n) { var r = genRep(opt); var key = decH(r.o); if (seen[key]) continue; seen[key] = 1; list.push(r); }
    return list;
  }

  function d_notation() { return retry(function () {
    var mode = MODE(), T = [], Fa = [];
    repList(9, { maxCyc: 3, pl: pick([0, 1, 1]) }).forEach(function (r, i) {
      var o = r.o, L = decLong(o, 3), ws = wrongNotes(o);
      T.push({ t: X(L + " = " + decH(o)), w: "", g: i });
      if (ws.length) Fa.push({ t: X(L + " = " + pick(ws)), w: L + " = " + decH(o), g: i });
    });
    return mcTF("다음 중 순환소수를 점을 찍어 간단히 나타낸 것으로 " + askTF(mode), mode, T, Fa, "순환마디의 처음 숫자와 끝 숫자 위에만 점을 찍어요.");
  }); }
  function d_cycle() { return retry(function () {
    var mode = MODE(), T = [], Fa = [];
    repList(9, { maxCyc: 3 }).forEach(function (r, i) {
      var o = r.o, L = X(decLong(o, 3)), ws = [];
      if (o.pre) ws.push(o.pre + o.cyc);
      if (o.cyc.length >= 2) ws.push(o.cyc.slice(1) + o.cyc[0]);
      if (!o.pre && o.ip) ws.push(o.ip + o.cyc);
      if (o.cyc.length <= 2) ws.push(o.cyc + o.cyc);
      ws = ws.filter(function (w) { return w !== o.cyc; });
      T.push({ t: L + " → 순환마디 " + o.cyc, w: "", g: i });
      if (ws.length) Fa.push({ t: L + " → 순환마디 " + pick(ws), w: L + "의 순환마디는 " + o.cyc, g: i });
    });
    return mcTF("다음 중 순환소수와 그 순환마디를 바르게 짝 지은 것" + (mode === "옳은" ? "은?" : "이 아닌 것은?"), mode, T, Fa, "순환마디는 소수점 아래에서 처음으로 되풀이되는 가장 짧은 부분이에요.");
  }); }
  function fracItem(fin, wantTrap) {
    return retry(function () {
      var two = pick([1, 2, 4, 5, 8, 10, 20, 25, 40, 50]), k = pick([1, 3, 7, 9, 11, 13, 3, 7, 21]), d = two * k;
      if (d < 6 || d > 280) return null;
      var n = ri(1, Math.min(d - 1, 99)), g = gcd(n, d), d2 = d / g, ok = only25(d2) === 1;
      if (ok !== fin || d2 === 1) return null;
      var trap = only25(d) !== only25(d2);
      if (wantTrap !== undefined && trap !== wantTrap) return null;
      var fact = Object.keys(factorize(d)).length >= 2 && (trap || pick([0, 1])), ds = fact ? factStr(d) : String(d);
      return { t: X(FE(n, ds)), v: n + "/" + d, g: n + "/" + d,
        w: X(FE(n, ds)) + (g > 1 ? " = " + X(F(Q(n, d))) : "") + " → 분모의 소인수 " + primes(d2) + " → " + (ok ? "유한소수" : "순환소수") };
    });
  }
  function d_finite() { return retry(function () {
    var fin = pick([1, 0]) === 1, right = fracItem(fin, fin ? pick([true, true, false]) : undefined), others = [], seen = {}; seen[right.v] = 1;
    while (others.length < 6) { var it = fracItem(!fin, !fin && others.length === 0 ? true : undefined); if (seen[it.v]) continue; seen[it.v] = 1; others.push(it); }
    return mcTF("다음 분수 중 유한소수로 나타낼 수 " + (fin ? "있는" : "없는") + " 것은?", fin ? "옳은" : "옳지 않은", fin ? [right] : others, fin ? others : [right],
      "기약분수로 고친 뒤 분모의 소인수가 2나 5뿐이면 유한소수로 나타낼 수 있어요.", { all: true });
  }); }
  var POWS = [["10x " + M + " x", 0, 1], ["100x " + M + " x", 0, 2], ["100x " + M + " 10x", 1, 1], ["1000x " + M + " x", 0, 3], ["1000x " + M + " 10x", 1, 2], ["1000x " + M + " 100x", 2, 1]];
  function d_power() {
    var idx = ri(0, 5), r = genRep({ pl: POWS[idx][1], cl: POWS[idx][2], ips: [0, 0, 1, 2] }), drop;
    do { drop = ri(0, 5); } while (drop === idx);
    var list = POWS.filter(function (p, i) { return i !== drop; }), ai = list.indexOf(POWS[idx]), k = POWS[idx][1], L = POWS[idx][2];
    return mcList("순환소수 " + X(decH(r.o)) + joE(decH(r.o), "을") + " x라 할 때, x를 분수로 나타내기 위해 이용하는 가장 편리한 식은?", list.map(function (p) { return X(p[0]); }), ai,
      "소수점 아래 순환하지 않는 숫자가 " + k + "개, 순환마디의 숫자가 " + L + "개이므로 " + cm(pow10(k + L)) + "x와 " + (k ? cm(pow10(k)) + "x" : "x") + "의 소수점 아래 부분이 같아요. → " + POWS[idx][0] + " = " + r.f.n + " (" + convSol(r) + ")");
  }
  function d_tofrac() { return retry(function () {
    var r = genRep({ pl: pick([0, 1, 1]), cl: pick([1, 2, 2]), ips: [0, 0, 1, 2] }), f = r.f;
    var errs = [Q(f.all, f.d), Q(f.n, nines(f.k + f.L)), Q(f.n, nines(f.L)), Q(f.all, pow10(f.k + f.L)), Q(f.all - f.front, pow10(f.k + f.L)), Q(f.all, nines(f.L) * pow10(f.k) + 9)];
    return mcNum("순환소수 " + X(decH(r.o)) + joE(decH(r.o), "을") + " 기약분수로 나타내면?", f.q, errs, convSol(r), { ok: OK.pos, near: function (A) { return [Q(A[0] + 1, A[1]), Q(A[0] - 1, A[1]), Q(A[0], A[1] + 1), Q(A[0] + 2, A[1])]; } });
  }); }
  function formOf(f, top, bot) { return X(top + " = " + FE(bot[0], bot[1])); }
  function d_fracform() { return retry(function () {
    var mode = MODE(), T = [], Fa = [];
    repList(8, { pl: pick([0, 1, 1]), cl: pick([1, 2]), ips: [0, 1, 1, 2, 3] }).forEach(function (r, i) {
      var f = r.f, o = r.o, h = decH(o), numS = f.front ? f.all + " " + M + " " + f.front : String(f.all), right = formOf(f, h, [numS, f.d]), ws = [];
      if (f.front) ws.push([[String(f.all), f.d], Q(f.all, f.d)]);
      if (f.k) ws.push([[numS, nines(f.k + f.L)], Q(f.n, nines(f.k + f.L))]);
      if (!f.k) ws.push([[numS, f.d * 10], Q(f.n, f.d * 10)]);
      if (f.k && o.ip) ws.push([[f.all + " " + M + " " + o.ip, f.d], Q(f.all - o.ip, f.d)]);
      ws = ws.filter(function (w) { return !qeq(w[1], f.q); });
      T.push({ t: right, w: "", g: i });
      if (ws.length) { var w = pick(ws); Fa.push({ t: formOf(f, h, w[0]), w: right, g: i }); }
    });
    return mcTF("다음 중 순환소수를 분수로 나타내는 식으로 " + askTF(mode), mode, T, Fa, "(전체 숫자 " + M + " 순환하지 않는 부분의 숫자) ÷ (순환마디 숫자 개수만큼 9, 그 뒤에 순환하지 않는 숫자 개수만큼 0)");
  }); }
  function d_min() { return retry(function () {
    var k = pick([3, 7, 9, 11, 13, 21, 33, 63, 39]), two = pick([1, 2, 4, 5, 8, 10, 20, 25]), d = two * k;
    if (d > 400) return null;
    var n = ri(1, Math.min(d - 1, 90)), g = gcd(n, d), d2 = d / g, need = only25(d2);
    if (need === 1) return null;
    var fact = Object.keys(factorize(d)).length >= 2 && pick([0, 1]), ds = fact ? factStr(d) : String(d);
    var errs = [only25(d), need * 2, Object.keys(factorize(need)).map(Number)[0], d2, need * 3];
    return mcNum("분수 " + X(FE(n, ds)) + "에 어떤 자연수 a를 곱하면 유한소수로 나타낼 수 있을 때, a의 값이 될 수 있는 가장 작은 자연수는?", need, errs,
      (g > 1 ? FE(n, ds) + " = " + F(Q(n, d)) + ", " : "") + "분모 " + d2 + " = " + factStr(d2) + " → 2와 5가 아닌 소인수 " + primes(need) + jo(primes(need).slice(-1), "을") + " 없애야 하므로 a는 " + need + "의 배수 → 가장 작은 a = " + need, { ok: OK.nat });
  }); }
  function d_canbe() { return retry(function () {
    var k = pick([3, 7, 9, 11, 13, 21]), two = pick([2, 4, 5, 8, 10, 20, 40]), d = two * k;
    if (d > 300) return null;
    var can = pick([1, 0]) === 1, right, errs = [];
    var mult = [], non = [];
    for (var x = 2; x <= 60; x++) (x % k === 0 ? mult : non).push(x);
    if (mult.length < 4) return null;
    non = non.filter(function (x) { return gcd(x, k) > 1 || pick([0, 0, 1]); }); // 일부만 약분되는 함정 위주
    if (can) { right = pick(mult); errs = shuffle(non).slice(0, 8); } else { right = pick(non); errs = shuffle(mult).slice(0, 8); }
    var ds = pick([0, 1]) ? factStr(d) : String(d);
    return mcNum("분수 " + X(FE("x", ds)) + "를 유한소수로 나타낼 수 있을 때, 다음 중 x의 값이 될 수 " + (can ? "있는" : "없는") + " 것은?", right, errs,
      d + " = " + factStr(d) + " → 분모에서 " + primes(k) + jo(primes(k).slice(-1), "을") + " 없애야 하므로 x는 " + k + "의 배수여야 해요. → " + right + jo(right, "은") + " " + k + "의 배수가 " + (can ? "맞아요." : "아니에요."), { ok: OK.nat, noNear: true });
  }); }
  function d_count() { return retry(function () {
    var k = pick([3, 7, 9, 11, 13, 21]), two = pick([2, 4, 5, 8, 10, 20, 40]), d = two * k;
    if (d > 300) return null;
    var R = pick([[10, 99, "두 자리 자연수"], [1, 50, "50 이하의 자연수"], [1, 100, "100 이하의 자연수"], [1, d - 1, d + "보다 작은 자연수"]]), lo = R[0], hi = R[1];
    var cnt = Math.floor(hi / k) - Math.floor((lo - 1) / k), ps = Object.keys(factorize(k)).map(Number);
    if (cnt < 2) return null;
    var errs = [Math.floor(hi / k), cnt + 1, cnt - 1, Math.floor(hi / ps[0]) - Math.floor((lo - 1) / ps[0]), Math.floor(hi / ps[ps.length - 1]) - Math.floor((lo - 1) / ps[ps.length - 1])];
    return mcNum("분수 " + X(FE("x", d)) + "를 유한소수로 나타낼 수 있도록 하는 x의 값 중 " + R[2] + "의 개수는?", cnt, errs,
      d + " = " + factStr(d) + " → x는 " + k + "의 배수 → " + R[2] + " 중 " + k + "의 배수: " + k * Math.ceil(lo / k) + ", …, " + k * Math.floor(hi / k) + " → " + cnt + "개", { ok: OK.nat, u: "개" });
  }); }
  function d_nth() { return retry(function () {
    var d = pick([7, 11, 13, 27, 37, 33, 41, 101]), n = ri(1, d - 1); if (gcd(n, d) !== 1) return null;
    var o = expand(n, d); if (o.pre || !o.cyc || o.cyc.length < 2 || o.cyc.length > 6) return null;
    var L = o.cyc.length, N = ri(20, 99), r = (N - 1) % L, dg = +o.cyc[r];
    var errs = [+o.cyc[(r + 1) % L], +o.cyc[(r + L - 1) % L], +o.cyc[N % L]];
    return mcNum("분수 " + X(FE(n, d)) + jo(n, "을") + " 소수로 나타낼 때, 소수점 아래 " + N + "번째 자리의 숫자는?", dg, errs,
      FE(n, d) + " = " + decH(o) + " → 순환마디 " + o.cyc + "의 숫자가 " + L + "개 → " + N + " = " + L + " × " + Math.floor((N - 1) / L) + " + " + (r + 1) + " → 순환마디의 " + (r + 1) + "번째 숫자인 " + dg,
      { ok: OK.digit, near: function () { return [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]; } });
  }); }
  function d_compare() { return retry(function () {
    var mode = MODE(), T = [], Fa = [], used = {};
    function rel(a, b) { var c = qcmp(a, b); return c < 0 ? LT : c > 0 ? GT : "="; }
    for (var i = 0; i < 9; i++) {
      var r = genRep({ pl: pick([0, 1]), cl: pick([1, 2]), ips: [0, 0, 1] }), o = r.o, A = decH(o), Av = r.f.q, B, Bv, t = ri(0, 2);
      if (t === 0) { var cut = o.pre + o.cyc + (pick([0, 1]) ? o.cyc[0] : ""); B = o.ip + "." + cut; Bv = Q(+(o.ip + cut), pow10(cut.length)); }
      else if (t === 1) {
        var alt = o.cyc.length === 2 ? (o.pre ? null : { ip: o.ip, pre: o.cyc[0], cyc: o.cyc[1] }) : (o.pre ? { ip: o.ip, pre: "", cyc: o.pre + o.cyc } : null);
        if (!alt || alt.pre && alt.pre[alt.pre.length - 1] === alt.cyc[alt.cyc.length - 1]) continue;
        var fa = fracOfDec(alt); if (expand(fa.q[0], fa.q[1]).cyc !== alt.cyc) continue;
        B = decH(alt); Bv = fa.q;
      } else { var fq = r.f.q; if (fq[1] > 60) continue; var wrong = pick([0, 1]); Bv = wrong ? Q(r.f.all, pow10(r.f.k + r.f.L)) : fq; B = F(Bv); if (wrong && qeq(Bv, fq)) continue; }
      if (used[A]) continue; used[A] = 1;
      var tr = rel(Av, Bv), wr = tr === "=" ? pick([LT, GT]) : tr === LT ? pick([GT, "="]) : pick([LT, "="]);
      T.push({ t: X(A + " " + tr + " " + B), w: "", g: i });
      Fa.push({ t: X(A + " " + wr + " " + B), w: X(A + " " + tr + " " + B) + (t === 2 ? " (" + A + " = " + F(Av) + ")" : " (" + decLong(o, 2) + ")"), g: i });
    }
    return mcTF("다음 중 두 수의 대소 관계가 " + askTF(mode), mode, T, Fa, "순환소수는 풀어 쓰거나 분수로 고쳐서 비교해요.");
  }); }
  var PROPS = [
    { t: "모든 순환소수는 유리수이다.", ok: 1, w: "순환소수는 분수로 나타낼 수 있으므로 유리수예요." },
    { t: "유한소수는 모두 유리수이다.", ok: 1, w: "유한소수는 분모가 10의 거듭제곱인 분수로 나타낼 수 있어요." },
    { t: "모든 유리수는 유한소수 또는 순환소수로 나타낼 수 있다.", ok: 1, w: "정수가 아닌 유리수는 유한소수 또는 순환소수예요 (정수도 유한소수의 꼴로 볼 수 있어요)." },
    { t: "기약분수의 분모의 소인수가 2나 5뿐이면 유한소수로 나타낼 수 있다.", ok: 1, w: "분모를 10의 거듭제곱으로 만들 수 있어요." },
    { t: "순환소수는 무한소수이다.", ok: 1, w: "소수점 아래 숫자가 끝없이 되풀이되므로 무한소수예요." },
    { t: "(정수)/(0이 아닌 정수) 꼴로 나타낼 수 있는 수는 모두 유리수이다.", ok: 1, w: "(정수)/(0이 아닌 정수) 꼴로 나타낼 수 있는 수가 유리수예요." },
    { t: "무한소수는 모두 순환소수이다.", ok: 0, w: "순환하지 않는 무한소수도 있어요." },
    { t: "순환소수 중에는 유리수가 아닌 것도 있다.", ok: 0, w: "모든 순환소수는 분수로 나타낼 수 있으므로 유리수예요." },
    { t: "분모에 2나 5 이외의 소인수가 있는 분수는 유한소수로 나타낼 수 없다.", ok: 0, w: "기약분수로 고친 뒤 판단해야 해요. 예) " + FE(3, 6) + " = " + FE(1, 2) + " = 0.5" },
    { t: "정수가 아닌 유리수는 모두 유한소수로 나타낼 수 있다.", ok: 0, w: "예) " + FE(1, 3) + " = 0." + dot(3) + "처럼 순환소수가 되는 것도 있어요." },
    { t: "유한소수 중에는 분수로 나타낼 수 없는 것도 있다.", ok: 0, w: "유한소수는 모두 분수로 나타낼 수 있어요." },
    { t: "0." + dot(5) + "는 유한소수이다.", ok: 0, w: "0." + dot(5) + " = 0.555…는 순환소수(무한소수)예요." },
    { t: "기약분수의 분모에 3이 있으면 유한소수로 나타낼 수 있다.", ok: 0, w: "기약분수의 분모에 3이 있으면 순환소수가 돼요." }
  ];
  function d_props() { return retry(function () {
    var n = pick([3, 4]), items = shuffle(PROPS).slice(0, n), t = items.filter(function (x) { return x.ok; }).length;
    if (!t || t === n) return null;
    if (pick([0, 1])) return mcBogi("유리수와 소수에 대한 설명으로 옳은 것을 <보기>에서 모두 고른 것은?", items, "");
    var mode = MODE(), Tr = PROPS.filter(function (x) { return x.ok; }).map(function (x) { return { t: x.t, w: x.w }; }), Fa = PROPS.filter(function (x) { return !x.ok; }).map(function (x) { return { t: x.t, w: x.w }; });
    return mcTF("다음 중 유리수와 소수에 대한 설명으로 " + askTF(mode), mode, Tr, Fa, "", { wide: 1 });
  }); }
  function d_calc() { return retry(function () {
    var a = genRep({ cl: pick([1, 2]), ips: [0, 0, 1] }), b = genRep({ cl: pick([1, 2]), ips: [0, 0, 1] }), op = pick(["+", M]);
    var f = function (x, y) { return op === "+" ? qa(x, y) : qs(x, y); }, r = f(a.f.q, b.f.q);
    if (r[0] <= 0 || r[1] > 300 || decH(a.o) === decH(b.o)) return null;
    var fin = function (z) { return Q(z.f.all, pow10(z.f.k + z.f.L)); }, wrongD = function (z) { return Q(z.f.n, nines(z.f.k + z.f.L)); };
    var errs = [f(fin(a), fin(b)), f(wrongD(a), wrongD(b)), op === "+" ? qs(a.f.q, b.f.q) : qa(a.f.q, b.f.q), f(Q(a.f.all, a.f.d), Q(b.f.all, b.f.d))];
    return mcNum(X(decH(a.o) + " " + op + " " + decH(b.o)) + joE(decH(b.o), "을") + " 계산하여 기약분수로 나타내면?", r, errs,
      decH(a.o) + " = " + F(a.f.q) + ", " + decH(b.o) + " = " + F(b.f.q) + " → " + F(a.f.q) + " " + op + " " + F(b.f.q) + " = " + F(r), { ok: OK.pos });
  }); }
  function d_eq() { return retry(function () {
    var A = genRep({ cl: 1, pl: pick([0, 1]), ips: [0, 0, 1] }), B = genRep({ cl: 1, pl: pick([0, 1]), ips: [0, 1, 2] }), x = nz(-6, 6), C = qa(qm(A.f.q, Q(x)), B.f.q);
    if (C[0] <= 0) return null;
    var oC = expand(C[0], C[1]); if (oC.cyc.length > 2 || !oC.cyc && oC.pre.length > 2) return null;
    var fin = function (z) { return Q(z.f.all, pow10(z.f.k + z.f.L)); }, Cf = fracOfDec(oC), Cfin = oC.cyc ? Q(Cf.all, pow10(Cf.k + Cf.L)) : C;
    var wrongX = qd(qs(Cfin, fin(B)), fin(A));
    return mcNum("방정식 " + X(decH(A.o) + "x + " + decH(B.o) + " = " + decH(oC)) + "의 해는?", x, [wrongX, -x],
      "순환소수를 분수로 고치면 " + F(A.f.q) + "x + " + F(B.f.q) + " = " + F(C) + " → " + F(A.f.q) + "x = " + F(qs(C, B.f.q)) + " → x = " + num(x), { pre: "x = ", ok: OK.int });
  }); }
  function d_mulnat() { return retry(function () {
    var r = genRep({ pl: pick([0, 1]), cl: pick([1, 2]) }), f = r.f; if (f.q[1] === f.d) return null;
    return mcNum("순환소수 " + X(decH(r.o)) + "에 자연수 a를 곱하여 그 결과가 자연수가 되게 하려고 합니다. a의 값이 될 수 있는 가장 작은 자연수는?", f.q[1], [f.d, f.q[0], nines(f.L), f.q[1] * 2, f.q[1] * 3],
      decH(r.o) + " = " + FE(f.n, f.d) + " = " + F(f.q) + " → 자연수가 되려면 a는 " + f.q[1] + "의 배수 → 가장 작은 a = " + f.q[1], { ok: OK.nat, near: function () { return [3, 9, 11, 30, 33, 45, 90, 99].filter(function (v) { return v !== f.q[1] && f.d % v === 0; }).concat([f.q[1] - 1, f.q[1] + 1]); } });
  }); }
  function d_two() { return retry(function () {
    var k = pick([3, 7, 9, 11, 21]), two = pick([2, 4, 5, 8, 10, 20, 25, 50]), D = two * k; if (D > 400) return null;
    var c = pick([1, 3, 7, 9, 11, 13]), sols = [];
    for (var a = 10; a <= 99; a++) if (a % k === 0) { var q = Q(a, D); if (q[0] === c) sols.push([a, q[1]]); }
    if (sols.length !== 1) return null;
    var a0 = sols[0][0], b0 = sols[0][1];
    return mcNum("분수 " + X(FE("a", D)) + "는 유한소수로 나타낼 수 있고, 기약분수로 나타내면 " + X(FE(c, "b")) + "입니다. a가 두 자리 자연수일 때, a + b의 값은?", a0 + b0, [a0, b0 + D, a0 + D, a0 - b0, b0 + k],
      D + " = " + factStr(D) + " → a는 " + k + "의 배수. 약분했을 때 분자가 " + c + jo(c, "이") + " 되는 두 자리 수는 a = " + a0 + " → " + FE(a0, D) + " = " + FE(c, b0) + " → a + b = " + (a0 + b0), { ok: OK.nat });
  }); }
  function d_mistake() { return retry(function () {
    var k = ri(1, 8), n = pick([9, 10, 12, 15, 18, 20, 27, 30, 36, 45]), D = Q(k * n, 90);
    var oD = expand(D[0], D[1]); if (oD.cyc.length > 2) return null;
    return mcNum("어떤 자연수에 0." + dot(k) + jo(k, "을") + " 곱해야 할 것을 잘못하여 0." + k + jo(k, "을") + " 곱했더니 바르게 계산한 값보다 " + X(decH(oD)) + "만큼 작아졌습니다. 어떤 자연수는?", n,
      [Math.round(n * 9 / 10), n * 10 / 9, n + 9, n * 9 / 10],
      "어떤 자연수를 x라 하면 0." + dot(k) + "x " + M + " 0." + k + "x = " + decH(oD) + " → " + FE(k, 9) + "x " + M + " " + FE(k, 10) + "x = " + FE(k, 90) + "x = " + F(D) + " → x = " + n, { ok: OK.nat });
  }); }
  function d_range() { return retry(function () {
    var L = pick([Q(1, 4), Q(1, 3), Q(1, 5), Q(2, 5), Q(1, 6), Q(1, 2)]), U = pick([Q(2, 3), Q(3, 4), Q(5, 6), Q(4, 5), Q(7, 9)]);
    if (qcmp(L, U) >= 0) return null;
    var lo = pick(["<", "≤"]), hi = pick(["<", "≤"]);
    function cnt(l, h) { var xs = []; for (var x = 1; x <= 9; x++) { var v = Q(x, 9), c1 = qcmp(L, v), c2 = qcmp(v, U); if ((l === "<" ? c1 < 0 : c1 <= 0) && (h === "<" ? c2 < 0 : c2 <= 0)) xs.push(x); } return xs; }
    var xs = cnt(lo, hi); if (xs.length < 2 || xs.length > 5) return null;
    var alt = [cnt("≤", "≤").length, cnt("<", "<").length, cnt("≤", "<").length, cnt("<", "≤").length, xs.length + 1, xs.length - 1];
    var H_ = { "<": LT, "≤": "≤" };
    return mcNum("다음 부등식을 만족하는 한 자리 자연수 x의 개수는?<br>" + X(F(L) + " " + H_[lo] + " 0." + dot("x") + " " + H_[hi] + " " + F(U)), xs.length, alt,
      "0." + dot("x") + " = " + FE("x", 9) + " → " + F(L) + " " + H_[lo] + " " + FE("x", 9) + " " + H_[hi] + " " + F(U) + " → 분모를 통분해 비교하면 x = " + xs.join(", ") + " → " + xs.length + "개", { ok: OK.nat, u: "개" });
  }); }
  function d_both() { return retry(function () {
    var C = [30, 42, 60, 66, 70, 84, 90, 105, 110, 126, 132, 140, 150, 210], A = pick(C), B = pick(C);
    if (A === B) return null;
    var ka = only25(A), kb = only25(B), L = lcm(ka, kb), N = pick([100, 150, 200]);
    if (ka === 1 || kb === 1 || L === ka || L === kb || N / L < 2) return null;
    var cnt = Math.floor(N / L);
    return mcNum("두 분수 " + X(FE("x", A)) + ", " + X(FE("x", B)) + "를 모두 유한소수로 나타낼 수 있도록 하는 " + N + " 이하의 자연수 x의 개수는?", cnt, [Math.floor(N / ka), Math.floor(N / kb), Math.floor(N / (ka * kb)), cnt + 1],
      A + " = " + factStr(A) + " → x는 " + ka + "의 배수, " + B + " = " + factStr(B) + " → x는 " + kb + "의 배수 → x는 " + ka + jo(ka, "과") + " " + kb + "의 공배수, 곧 " + L + "의 배수 → " + N + " 이하에 " + cnt + "개", { ok: OK.nat, u: "개" });
  }); }
  function d_sum() { return retry(function () {
    var d = pick([7, 11, 13, 27, 37, 33]), n = ri(1, d - 1); if (gcd(n, d) !== 1) return null;
    var o = expand(n, d); if (o.pre || !o.cyc || o.cyc.length < 2) return null;
    var N = ri(15, 60), L = o.cyc.length, full = Math.floor(N / L), rest = N % L;
    if (!rest) return null;
    var sum = function (s) { return s.split("").reduce(function (a, c) { return a + +c; }, 0); }, cs = sum(o.cyc), tot = cs * full + sum(o.cyc.slice(0, rest));
    return mcNum("분수 " + X(FE(n, d)) + jo(n, "을") + " 소수로 나타낼 때, 소수점 아래 첫째 자리부터 " + N + "번째 자리까지의 숫자의 합은?", tot,
      [cs * full, cs * (full + 1), cs * full + sum(o.cyc.slice(0, rest - 1)), cs * full + sum(o.cyc.slice(0, rest + 1))],
      FE(n, d) + " = " + decH(o) + ", 순환마디 " + o.cyc + "의 숫자의 합은 " + cs + ". " + N + " = " + L + " × " + full + " + " + rest + " → " + cs + " × " + full + " + (" + o.cyc.slice(0, rest).split("").join(" + ") + ") = " + tot, { ok: OK.nat });
  }); }
  function d_list() { return retry(function () {
    var D = pick([24, 30, 42, 60, 66, 70, 84, 110, 120, 150, 140, 168]), k = only25(D);
    if (k === 1) return null;
    var cnt = Math.floor((D - 1) / k);
    return mcNum("분수 " + X(FE(1, D) + ", " + FE(2, D) + ", " + FE(3, D) + ", …, " + FE(D - 1, D)) + " 중에서 유한소수로 나타낼 수 있는 것의 개수는?", cnt, [D - 1 - cnt, cnt + 1, Math.floor(D / k), cnt - 1],
      D + " = " + factStr(D) + " → 분자가 " + k + "의 배수이면 유한소수 → 1부터 " + (D - 1) + "까지 " + k + "의 배수는 " + cnt + "개", { ok: OK.nat, u: "개" });
  }); }

  // 서술형
  // 0.ȧḃ + 0.ḃȧ = (a + b)/9 를 이용해 a, b 구하기
  function d_digitsum() { return retry(function () {
    var a = ri(2, 9), b = ri(1, a - 1), s = a + b, k = a - b; if (s === 9) return null;
    var R = s < 9 ? "0." + dot(s) : "1." + dot(s - 9), ab = dot("a") + dot("b"), ba = dot("b") + dot("a");
    var errs = [s, 10 * a + b, a * b + k, a * b - 1];
    if (s > 9 && (s - 9 + k) % 2 === 0 && s - 9 > k) errs.unshift(((s - 9 + k) / 2) * ((s - 9 - k) / 2)); // 받아올림을 빼먹고 a + b = y로 본 경우
    return mcNum("서로 다른 한 자리 자연수 a, b에 대하여 " + X("0." + ab + " + 0." + ba + " = " + R) + "이고 " + X("a " + M + " b = " + k) + "일 때, ab의 값은?", a * b, errs,
      "0." + ab + " = " + FE("10a + b", 99) + ", 0." + ba + " = " + FE("10b + a", 99) + " → 두 수의 합은 " + FE("11(a + b)", 99) + " = " + FE("a + b", 9) + ". " + R + " = " + FE(s, 9) + "이므로 a + b = " + s + ". a " + M + " b = " + k + jo(k, "과") + " 연립하면 a = " + a + ", b = " + b + " → ab = " + a * b, { ok: OK.nat });
  }); }
  // 분모에 미지수가 있는 분수가 유한소수가 되는 조건
  function d_denom() { return retry(function () {
    var N = pick([3, 6, 7, 9, 12, 14, 18, 21, 27, 33, 39, 42, 49, 63]), base = pick([[4, "2" + sup(2)], [10, "2 × 5"], [5, "5"], [8, "2" + sup(3)], [2, "2"], [20, "2" + sup(2) + " × 5"]]);
    var ok = [], basic = [];
    for (var a = 1; a <= 9; a++) { var D = base[0] * a, d2 = D / gcd(N, D); if (only25(d2) === 1) ok.push(a); if (only25(a) === 1) basic.push(a); }
    var extra = ok.filter(function (a) { return basic.indexOf(a) < 0; }); if (!extra.length) return null;
    var sumAsk = pick([0, 1]), sm = function (l) { return l.reduce(function (p, c) { return p + c; }, 0); }, v = sumAsk ? sm(ok) : ok.length;
    var noComp = ok.filter(function (a) { return only25(a) === 1 || [3, 7, 9].indexOf(a) >= 0 && N % a === 0; }); // 6처럼 2와 3이 섞인 수를 빠뜨림
    var errs = sumAsk ? [sm(basic), sm(noComp), v - extra[extra.length - 1], v + 3] : [basic.length, noComp.length, ok.length + 1, ok.length - 1];
    var dn = base[1] + " × a", why = extra.map(function (a) { return a; }).join(", ");
    return mcNum("분수 " + X(FE(N, dn)) + jo(N, "을") + " 유한소수로 나타낼 수 있도록 하는 한 자리 자연수 a의 " + (sumAsk ? "값을 모두 더하면?" : "개수는?"), v, errs,
      "기약분수로 나타냈을 때 분모의 소인수가 2나 5뿐이면 돼요. a = " + basic.join(", ") + "이면 분모가 2와 5만의 곱이에요. 또 a = " + why + "이면 분자 " + (N === 7 || N === 3 ? N : N + " = " + factStr(N)) + joE(N === 7 || N === 3 ? String(N) : factStr(N), "과") + " 약분되어 분모에 2, 5 이외의 소인수가 남지 않아요. → a = " + ok.join(", ") + " → " + (sumAsk ? "합은 " + v : ok.length + "개"), { ok: OK.nat, u: sumAsk ? "" : "개" });
  }); }
  function ds_conv() { return retry(function () {
    var r = genRep({ pl: pick([1, 1, 2]), cl: pick([1, 2]), ips: [0, 1, 2, 3] }), f = r.f, o = r.o, big = pow10(f.k + f.L), small = pow10(f.k);
    if (f.k === 2 && f.L === 2) return null;
    var shift = function (p) { var all = String(o.ip) + o.pre + o.cyc + o.cyc + o.cyc, cut = String(o.ip).length + Math.log10(p); return all.slice(0, cut) + "." + all.slice(cut, cut + 4) + "…"; };
    return sr("순환소수 " + X(decH(o)) + joE(decH(o), "을") + " x라 할 때, x를 기약분수로 나타내는 과정을 쓰고 답을 구하세요. (10의 거듭제곱을 곱하여 푸세요.)", [
      ["x에 알맞은 10의 거듭제곱을 곱한 두 식을 세운 경우", "x = " + decLong(o) + "이므로 " + cm(big) + "x = " + shift(big) + ", " + (f.k ? cm(small) + "x = " + shift(small) : "x = " + decLong(o)), 2],
      ["두 식을 빼서 x를 분수로 나타낸 경우", "두 식의 소수점 아래 부분이 같으므로 빼면 " + cm(big - small) + "x = " + (f.front ? f.all + " " + M + " " + f.front + " = " : "") + f.n + " → x = " + FE(f.n, f.d), 2],
      ["기약분수로 바르게 나타낸 경우", "x = " + F(f.q), 1]
    ], X(F(f.q)));
  }); }
  function ds_wrong() { return retry(function () {
    var b = pick([9, 11, 33, 45, 90, 99, 15, 22, 18]), a = ri(1, b - 1); if (gcd(a, b) !== 1) return null;
    var d = pick([9, 11, 33, 45, 90, 99, 15, 22, 3, 6, 18, 27]); if (d === b || gcd(a, d) !== 1) return null;
    var e = ri(1, b - 1); if (e === a || gcd(e, b) !== 1) return null;
    var oX = expand(a, d), oY = expand(e, b), oA = expand(a, b);
    if (!oX.cyc || !oY.cyc || !oA.cyc || oX.cyc.length > 2 || oY.cyc.length > 2 || oA.cyc.length > 3) return null;
    var nm = pick(NAMES), fx = fracOfDec(oX), fy = fracOfDec(oY);
    return sr("어떤 기약분수를 소수로 나타내는데 " + joN(nm[0], "은") + " 분모를 잘못 보아서 " + X(decH(oX)) + joE(decH(oX), "으로") + " 나타내었고, " + joN(nm[1], "은") + " 분자를 잘못 보아서 " + X(decH(oY)) + joE(decH(oY), "으로") + " 나타내었습니다. 처음 기약분수를 순환소수로 나타내는 과정을 쓰고 답을 구하세요.", [
      [nm[0] + "의 결과에서 분자를 구한 경우", decH(oX) + " = " + FE(fx.n, fx.d) + (fx.q[1] !== fx.d ? " = " + F(fx.q) : "") + "에서 분자는 바르게 보았으므로 분자는 " + a, 2],
      [nm[1] + "의 결과에서 분모를 구한 경우", decH(oY) + " = " + FE(fy.n, fy.d) + (fy.q[1] !== fy.d ? " = " + F(fy.q) : "") + "에서 분모는 바르게 보았으므로 분모는 " + b, 2],
      ["처음 기약분수를 순환소수로 나타낸 경우", "처음 기약분수는 " + FE(a, b) + " = " + decLong(oA) + " = " + decH(oA), 2]
    ], X(decH(oA)));
  }); }
  function ds_two() { return retry(function () {
    var k = pick([3, 7, 9, 11, 21]), two = pick([2, 4, 5, 8, 10, 20, 25, 50]), D = two * k; if (D > 400) return null;
    var c = pick([1, 3, 7, 9, 11, 13]), sols = [];
    for (var a = 10; a <= 99; a++) if (a % k === 0) { var q = Q(a, D); if (q[0] === c) sols.push([a, q[1]]); }
    if (sols.length !== 1) return null;
    var a0 = sols[0][0], b0 = sols[0][1], cand = []; for (var x = k * Math.ceil(10 / k); x <= 99; x += k) cand.push(x);
    return sr("분수 " + X(FE("a", D)) + "는 유한소수로 나타낼 수 있고, 기약분수로 나타내면 " + X(FE(c, "b")) + "입니다. a가 두 자리 자연수일 때, a + b의 값을 구하는 과정을 쓰고 답을 구하세요.", [
      ["a가 " + k + "의 배수임을 안 경우", D + " = " + factStr(D) + "이므로 유한소수가 되려면 a는 " + k + "의 배수", 2],
      ["조건에 맞는 a를 구한 경우", "두 자리 " + k + "의 배수 " + (cand.length > 6 ? cand.slice(0, 3).join(", ") + ", …" : cand.join(", ")) + " 중 약분하여 분자가 " + c + jo(c, "이") + " 되는 수는 a = " + a0, 2],
      ["b와 a + b의 값을 구한 경우", FE(a0, D) + " = " + FE(c, b0) + "이므로 b = " + b0 + " → a + b = " + (a0 + b0), 2]
    ], String(a0 + b0));
  }); }
  function ds_mistake() { return retry(function () {
    var k = ri(1, 8), n = pick([9, 10, 12, 15, 18, 20, 27, 30, 36, 45]), D = Q(k * n, 90);
    var oD = expand(D[0], D[1]); if (oD.cyc.length > 2) return null;
    return sr("어떤 자연수에 0." + dot(k) + jo(k, "을") + " 곱해야 할 것을 잘못하여 0." + k + jo(k, "을") + " 곱했더니 바르게 계산한 값보다 " + X(decH(oD)) + "만큼 작아졌습니다. 어떤 자연수를 구하는 과정을 쓰고 답을 구하세요.", [
      ["어떤 자연수를 x로 놓고 식을 세운 경우", "어떤 자연수를 x라 하면 0." + dot(k) + "x " + M + " 0." + k + "x = " + decH(oD), 2],
      ["순환소수를 분수로 고친 경우", "0." + dot(k) + " = " + FE(k, 9) + ", " + decH(oD) + " = " + F(D) + " → " + FE(k, 9) + "x " + M + " " + FE(k, 10) + "x = " + F(D), 2],
      ["어떤 자연수를 구한 경우", FE(k, 90) + "x = " + F(D) + " → x = " + n, 2]
    ], String(n));
  }); }
  function ds_eq() { return retry(function () {
    var A = genRep({ cl: 1, pl: pick([0, 1]), ips: [0, 0, 1] }), B = genRep({ cl: pick([1, 2]), pl: 0, ips: [0, 1, 2] }), x = nz(-6, 6), C = qa(qm(A.f.q, Q(x)), B.f.q);
    if (C[0] <= 0) return null;
    var oC = expand(C[0], C[1]); if (oC.cyc.length > 2 || !oC.cyc && oC.pre.length > 2) return null;
    return sr("다음 방정식의 해를 구하는 과정을 쓰고 답을 구하세요.<br>" + X(decH(A.o) + "x + " + decH(B.o) + " = " + decH(oC)), [
      ["순환소수를 분수로 바르게 고친 경우", decH(A.o) + " = " + F(A.f.q) + ", " + decH(B.o) + " = " + F(B.f.q) + ", " + decH(oC) + " = " + F(C), 3],
      ["방정식을 풀어 해를 구한 경우", F(A.f.q) + "x + " + F(B.f.q) + " = " + F(C) + " → " + F(A.f.q) + "x = " + F(qs(C, B.f.q)) + " → x = " + num(x), 2]
    ], "x = " + num(x));
  }); }
  function ds_both() { return retry(function () {
    var C = [30, 42, 60, 66, 70, 84, 90, 105, 110, 126, 132, 140, 150, 210], A = pick(C), B = pick(C);
    if (A === B) return null;
    var ka = only25(A), kb = only25(B), L = lcm(ka, kb), N = pick([100, 150, 200]);
    if (ka === 1 || kb === 1 || L === ka || L === kb || N / L < 2) return null;
    var cnt = Math.floor(N / L);
    return sr("두 분수 " + X(FE("x", A)) + ", " + X(FE("x", B)) + "를 모두 유한소수로 나타낼 수 있도록 하는 " + N + " 이하의 자연수 x의 개수를 구하는 과정을 쓰고 답을 구하세요.", [
      ["첫째 분수의 조건을 구한 경우", A + " = " + factStr(A) + "이므로 x는 " + ka + "의 배수", 2],
      ["둘째 분수의 조건을 구한 경우", B + " = " + factStr(B) + "이므로 x는 " + kb + "의 배수", 2],
      ["x의 개수를 구한 경우", "x는 " + ka + jo(ka, "과") + " " + kb + "의 공배수, 곧 " + L + "의 배수 → " + N + " 이하에 " + (cnt === 2 ? L + ", " + 2 * L : cnt === 3 ? L + ", " + 2 * L + ", " + 3 * L : L + ", " + 2 * L + ", …, " + L * cnt) + "의 " + cnt + "개", 2]
    ], cnt + "개");
  }); }

  var dec = { id: "dec", name: "유리수와 순환소수",
    mc: [[d_notation, 1], [d_cycle, 1], [d_finite, 1], [d_power, 1], [d_tofrac, 1], [d_props, 1],
      [d_fracform, 2], [d_min, 2], [d_canbe, 2], [d_count, 2], [d_nth, 2], [d_compare, 2], [d_calc, 2], [d_eq, 2], [d_mulnat, 2], [d_denom, 2],
      [d_two, 3], [d_mistake, 3], [d_range, 3], [d_both, 3], [d_sum, 3], [d_list, 3], [d_digitsum, 3]],
    sr: [[ds_conv, 2], [ds_wrong, 2], [ds_eq, 2], [ds_two, 3], [ds_mistake, 3], [ds_both, 3]] };

  /* =================================================================
     식의 계산 (지수법칙, 단항식, 다항식)
     ================================================================= */
  function mo(c, e) { return { c: Array.isArray(c) ? Q(c[0], c[1]) : Q(c), e: e || {} }; }
  function clean(e) { var o = {}; for (var k in e) if (e[k]) o[k] = e[k]; return o; }
  function mmul(A, B) { var e = {}; [A.e, B.e].forEach(function (E) { for (var k in E) e[k] = (e[k] || 0) + E[k]; }); return mo(qm(A.c, B.c), clean(e)); }
  function mdiv(A, B) { var e = {}; for (var k in A.e) e[k] = A.e[k]; for (var j in B.e) e[j] = (e[j] || 0) - B.e[j]; return mo(qd(A.c, B.c), clean(e)); }
  function mpow(A, n) { var e = {}, c = Q(1); for (var k in A.e) e[k] = A.e[k] * n; for (var i = 0; i < n; i++) c = qm(c, A.c); return mo(c, e); }
  function letters(e, neg) { return Object.keys(e).sort().filter(function (k) { return neg ? e[k] < 0 : e[k] > 0; }).map(function (k) { var n = Math.abs(e[k]); return k + (n > 1 ? sup(n) : ""); }).join(""); }
  function mS(A) {
    var pos = letters(A.e), neg = letters(A.e, true), c = A.c, s = c[0] < 0 ? M : "", ab = [Math.abs(c[0]), c[1]];
    if (!c[0]) return "0";
    if (!neg) { if (ab[1] === 1) return s + (ab[0] === 1 && pos ? "" : ab[0]) + pos; return s + FE(ab[0], ab[1]) + pos; }
    return s + FE((ab[0] === 1 && pos ? "" : ab[0]) + pos, (ab[1] === 1 ? "" : ab[1]) + neg);
  }
  function mP(A) { return A.c[0] < 0 || A.c[1] > 1 ? "(" + mS(A) + ")" : mS(A); }
  function rmono(vars, cr, er, minL) { return retry(function () { var e = {}; vars.forEach(function (v) { var n = ri(er[0], er[1]); if (n) e[v] = n; }); var A = mo(nz(-cr, cr), e); return Object.keys(e).length >= (minL || 1) ? A : null; }); }
  function sumM(list) { // 단항식들의 합
    var out = "";
    list.forEach(function (A) { if (!A.c[0]) return; var s = mS(mo([Math.abs(A.c[0]), A.c[1]], A.e)); out += out ? (A.c[0] < 0 ? " " + M + " " : " + ") + s : (A.c[0] < 0 ? M : "") + s; });
    return out || "0";
  }
  function tail(str) { return str.charAt(0) === M ? " " + M + " " + str.slice(1) : " + " + str; } // 뒤에 이어 붙이는 식
  function VV() { return pick([["x", "y"], ["a", "b"]]); }
  var SIMPQ = function (e) { return X(e) + joE(e, "을") + " 간단히 하면?"; };

  function c_law() {
    var mode = MODE(), v = pick(["a", "x"]), u = v === "a" ? "b" : "y", T = [], Fa = [];
    function A(t, w, g) { T.push({ t: X(t), w: "", g: g }); }
    function B(t, w, g) { Fa.push({ t: X(t), w: X(w), g: g }); }
    var m = ri(2, 5), n = ri(2, 5); if (m === 2 && n === 2) n = 3;
    A(v + sup(m) + " × " + v + sup(n) + " = " + v + sup(m + n), "", 1); B(v + sup(m) + " × " + v + sup(n) + " = " + v + sup(m * n), v + sup(m) + " × " + v + sup(n) + " = " + v + sup(m + n), 1);
    var p = ri(2, 4), q = ri(2, 4); if (p === 2 && q === 2) q = 3;
    A("(" + v + sup(p) + ")" + sup(q) + " = " + v + sup(p * q), "", 2); B("(" + v + sup(p) + ")" + sup(q) + " = " + v + sup(p + q), "(" + v + sup(p) + ")" + sup(q) + " = " + v + sup(p * q), 2);
    var dv = pick([[6, 2], [8, 2], [9, 3], [8, 4], [10, 2], [12, 3], [12, 4]]);
    A(v + sup(dv[0]) + " ÷ " + v + sup(dv[1]) + " = " + v + sup(dv[0] - dv[1]), "", 3); B(v + sup(dv[0]) + " ÷ " + v + sup(dv[1]) + " = " + v + sup(dv[0] / dv[1]), v + sup(dv[0]) + " ÷ " + v + sup(dv[1]) + " = " + v + sup(dv[0] - dv[1]), 3);
    var s = ri(2, 7);
    A(v + sup(s) + " ÷ " + v + sup(s) + " = 1", "", 4); B(v + sup(s) + " ÷ " + v + sup(s) + " = 0", v + sup(s) + " ÷ " + v + sup(s) + " = 1", 4);
    var a1 = ri(2, 4), a2 = a1 + ri(2, 4);
    A(v + sup(a1) + " ÷ " + v + sup(a2) + " = " + FE(1, v + sup(a2 - a1)), "", 5); B(v + sup(a1) + " ÷ " + v + sup(a2) + " = " + v + sup(a2 - a1), v + sup(a1) + " ÷ " + v + sup(a2) + " = " + FE(1, v + sup(a2 - a1)), 5);
    var b1 = ri(2, 4), b2 = ri(2, 3);
    A("(" + v + u + sup(b1) + ")" + sup(b2) + " = " + v + sup(b2) + u + sup(b1 * b2), "", 6); B("(" + v + u + sup(b1) + ")" + sup(b2) + " = " + v + u + sup(b1 * b2), "(" + v + u + sup(b1) + ")" + sup(b2) + " = " + v + sup(b2) + u + sup(b1 * b2), 6);
    var c1 = ri(2, 4), c2 = pick([2, 3, 5]), sg = c2 % 2 ? M : "";
    A("(" + M + v + sup(c1) + ")" + sup(c2) + " = " + sg + v + sup(c1 * c2), "", 7); B("(" + M + v + sup(c1) + ")" + sup(c2) + " = " + (sg ? "" : M) + v + sup(c1 * c2), "(" + M + v + sup(c1) + ")" + sup(c2) + " = " + sg + v + sup(c1 * c2), 7);
    var d1 = ri(2, 5);
    A(v + sup(d1) + " + " + v + sup(d1) + " = 2" + v + sup(d1), "", 8); B(v + sup(d1) + " + " + v + sup(d1) + " = " + v + sup(2 * d1), v + sup(d1) + " + " + v + sup(d1) + " = 2" + v + sup(d1), 8);
    var e1 = ri(2, 3), e2 = ri(2, 3); if (e1 === 2 && e2 === 2) e2 = 3; // 2 + 2 = 2 × 2라서 틀린 문장이 참이 됨
    A("(" + FE(v, u + sup(e1)) + ")" + sup(e2) + " = " + FE(v + sup(e2), u + sup(e1 * e2)), "", 9); B("(" + FE(v, u + sup(e1)) + ")" + sup(e2) + " = " + FE(v + sup(e2), u + sup(e1 + e2)), "(" + FE(v, u + sup(e1)) + ")" + sup(e2) + " = " + FE(v + sup(e2), u + sup(e1 * e2)), 9);
    var f1 = ri(2, 3), f2 = ri(2, 3);
    A("(2" + v + sup(f1) + ")" + sup(f2) + " = " + Math.pow(2, f2) + v + sup(f1 * f2), "", 10); B("(2" + v + sup(f1) + ")" + sup(f2) + " = 2" + v + sup(f1 * f2), "(2" + v + sup(f1) + ")" + sup(f2) + " = " + Math.pow(2, f2) + v + sup(f1 * f2), 10);
    return mcTF("다음 중 옳" + (mode === "옳은" ? "은" : "지 않은") + " 것은?", mode, T, Fa, "곱셈은 지수끼리 더하고, 거듭제곱은 지수끼리 곱하고, 나눗셈은 지수끼리 빼요.");
  }
  function c_boxmax() { return retry(function () {
    var forms = shuffle([
      function (b) { var p = ri(2, 5); return [b, "a" + bx("□") + " × a" + sup(p) + " = a" + sup(b + p)]; },
      function (b) { var p = ri(2, 3); return [b, "(a" + bx("□") + ")" + sup(p) + " = a" + sup(b * p)]; },
      function (b) { var p = ri(2, 5); return [b, "a" + sup(b + p) + " ÷ a" + bx("□") + " = a" + sup(p)]; },
      function (b) { var q = ri(1, b - 1); if (b - q < 2) return null; return [b, "a" + sup(b - q) + " ÷ a" + bx("□") + " = " + FE(1, "a" + (q > 1 ? sup(q) : ""))]; },
      function (b) { var q = ri(2, 3), p = ri(1, 3); return [b, "(a" + (p > 1 ? sup(p) : "") + "b" + bx("□") + ")" + sup(q) + " = a" + sup(p * q) + "b" + sup(b * q)]; },
      function (b) { var p = ri(2, 4), q = ri(2, 4); if (b - p + q < 2 || p === q) return null; return [b, "a" + bx("□") + " ÷ a" + sup(p) + " × a" + sup(q) + " = a" + sup(b - p + q)]; }
    ]);
    var vals = shuffle([2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 5), items = [];
    for (var i = 0; i < 5; i++) { var it = forms[i](vals[i]); if (!it) return null; items.push(it); }
    var big = pick([1, 0]), best = items.slice().sort(function (a, b) { return big ? b[0] - a[0] : a[0] - b[0]; })[0];
    var map = {}; items.forEach(function (it) { map[K.norm(X(it[1]))] = it[0]; });
    return mcStr("다음 중 □ 안에 알맞은 수가 가장 " + (big ? "큰" : "작은") + " 것은?", X(best[1]), items.filter(function (it) { return it !== best; }).map(function (it) { return X(it[1]); }),
      function (ch, t) { return ch.map(function (c, i) { return NUMS[i] + " □ = " + map[K.norm(c)]; }).join(", ") + " → 가장 " + (big ? "큰" : "작은") + " 것은 " + NUMS[t]; });
  }); }
  function c_mul() { return retry(function () {
    var v = VV(), A = rmono(v, 5, [0, 3]), B = rmono(v, 5, [0, 3]), R = mmul(A, B);
    var e2 = {}; v.forEach(function (k) { var a = A.e[k] || 0, b = B.e[k] || 0; e2[k] = a && b ? a * b : a + b; });
    var e3 = {}; for (var k in R.e) e3[k] = R.e[k]; var kk = Object.keys(R.e)[0]; e3[kk] = R.e[kk] + 1;
    var ws = [mS(mo(Q(-R.c[0], R.c[1]), R.e)), mS(mo(R.c, clean(e2))), mS(mo(qa(A.c, B.c), R.e)), mS(mo(R.c, e3)), mS(mo(Q(-R.c[0], R.c[1]), clean(e2)))].map(X);
    var e = mP(A) + " × " + mP(B);
    return mcStr(SIMPQ(e), X(mS(R)), ws, "계수끼리 곱하면 " + F(A.c) + " × " + P(B.c) + " = " + F(R.c) + ", 같은 문자끼리 지수를 더하면 " + mS(R));
  }); }
  function c_div() { return retry(function () {
    var v = VV(), B = rmono(v, 4, [0, 2]), R = rmono(v, 5, [0, 3]), A = mmul(R, B);
    if (letters(A.e, true)) return null;
    var Bi = mdiv(B, A);
    var ws = [mS(mo(Q(-R.c[0], R.c[1]), R.e)), mS(mo(qm(A.c, B.c), R.e)), mS(mo(R.c, mmul(A, mo(1, B.e)).e)), mS(Bi), mS(mo(Q(-R.c[0], R.c[1]), mmul(A, mo(1, B.e)).e))].map(X);
    var e = mS(A) + " ÷ " + mP(B);
    return mcStr(SIMPQ(e), X(mS(R)), ws, "나눗셈은 나누는 식의 역수를 곱해요: " + mS(A) + " × " + FE(1, mS(B)) + " → 계수 " + F(A.c) + " ÷ " + P(B.c) + " = " + F(R.c) + ", 같은 문자끼리 지수를 빼면 " + mS(R));
  }); }
  function c_mix() { return retry(function () {
    var v = VV(), e0 = {}; e0[v[0]] = ri(1, 2); e0[v[1]] = ri(0, 2);
    var A = mo(pick([-2, -1, 2, 3, -3]), clean(e0)), n = pick([2, 3]), B = rmono(v, 4, [0, 2]), C = rmono(v, 6, [0, 3]);
    var A2 = mpow(A, n), R = mmul(mdiv(A2, C), B);
    if (!isInt(R.c) || Math.abs(R.c[0]) > 80 || letters(R.e, true) || !letters(R.e)) return null;
    var wOrder = mdiv(A2, mmul(C, B)), Aw = mo(qm(A.c, Q(n)), mpow(A, n).e), wPow = mmul(mdiv(Aw, C), B);
    var eAdd = {}; for (var k in A.e) eAdd[k] = A.e[k] + n; var wExp = mmul(mdiv(mo(A2.c, eAdd), C), B);
    var ws = [mS(wOrder), mS(mo(Q(-R.c[0], R.c[1]), R.e)), mS(wPow), mS(wExp), mS(mo(Q(-wOrder.c[0], wOrder.c[1]), wOrder.e))].map(X);
    var e = "(" + mS(A) + ")" + sup(n) + " ÷ " + mP(C) + " × " + mP(B);
    return mcStr(SIMPQ(e), X(mS(R)), ws, "거듭제곱을 먼저 계산하면 (" + mS(A) + ")" + sup(n) + " = " + mS(A2) + ". 곱셈과 나눗셈은 앞에서부터 차례로: " + mS(A2) + " ÷ " + mP(C) + " = " + mS(mdiv(A2, C)) + ", × " + mP(B) + " = " + mS(R) + " (÷ 뒤의 두 식을 먼저 곱하면 안 돼요)");
  }); }
  function c_monobox() { return retry(function () {
    var v = VV(), R = rmono(v, 5, [1, 3], 2), B = rmono(v, 4, [0, 2]);
    if (pick([0, 1])) {
      var A = mmul(R, B); if (letters(A.e, true)) return null;
      var ws = [mS(mmul(A, B)), mS(mo(Q(-R.c[0], R.c[1]), R.e)), mS(mdiv(B, A)), mS(mo(R.c, mmul(A, mo(1, B.e)).e))].map(X);
      return mcStr("다음 □ 안에 알맞은 식은?<br>" + X("□ × " + mP(B) + " = " + mS(A)), X(mS(R)), ws, "□ = " + mS(A) + " ÷ " + mP(B) + " = " + mS(R));
    }
    var C = rmono(v, 3, [0, 2]), D = mmul(mdiv(R, B), C); // R ÷ □ × C = D, □ = B
    if (letters(D.e, true) || !isInt(D.c) || !letters(D.e)) return null;
    var w1 = mdiv(D, mmul(R, C)), w2 = mmul(mdiv(R, C), D), w3 = mdiv(mmul(R, D), C);
    return mcStr("다음 □ 안에 알맞은 식은?<br>" + X(mS(R) + " ÷ □ × " + mP(C) + " = " + mS(D)), X(mS(B)), [mS(w1), mS(mo(Q(-B.c[0], B.c[1]), B.e)), mS(w2), mS(w3), mS(mdiv(mmul(D, C), R))].map(X),
      mS(R) + " × " + FE(1, "□") + " × " + mP(C) + " = " + mS(D) + " → □ = " + mS(R) + " × " + mP(C) + " ÷ " + mP(D) + " = " + mS(B));
  }); }
  function c_sum() {
    var f = pick([0, 1, 2]);
    if (f === 0) { var k = pick([2, 4, 8]), n = ri(4, 12), e = k === 2 ? 1 : k === 4 ? 2 : 3, terms = []; for (var i = 0; i < k; i++) terms.push("2" + bx("x"));
      return mcNum("다음 등식을 만족하는 자연수 x의 값은?<br>" + X(terms.join(" + ") + " = 2" + sup(n + e)), n, [n + e, n + e - 1, n - 1, n + 1],
        "2" + bx("x") + "를 " + k + "번 더하면 " + k + " × 2" + bx("x") + " = 2" + sup(e) + " × 2" + bx("x") + " = 2" + bx("x + " + e) + " → x + " + e + " = " + (n + e) + " → x = " + n, { ok: OK.nat }); }
    if (f === 1) { var n2 = ri(3, 10);
      return mcNum("다음 등식을 만족하는 자연수 x의 값은?<br>" + X("3" + bx("x") + " + 3" + bx("x") + " + 3" + bx("x") + " = 3" + sup(n2 + 1)), n2, [n2 + 1, (n2 + 1) / 3, n2 - 1, n2 + 2],
        "3" + bx("x") + " + 3" + bx("x") + " + 3" + bx("x") + " = 3 × 3" + bx("x") + " = 3" + bx("x + 1") + " → x + 1 = " + (n2 + 1) + " → x = " + n2, { ok: OK.nat }); }
    var p = ri(2, 5), r = 2 * (p + 1);
    return mcNum("다음 등식을 만족하는 자연수 x의 값은?<br>" + X("4" + sup(p) + " + 4" + sup(p) + " + 4" + sup(p) + " + 4" + sup(p) + " = 2" + bx("x")), r, [p + 1, 2 * p, 4 * p, r + 2, r - 1],
      "4" + sup(p) + " × 4 = 4" + sup(p + 1) + " = (2²)" + sup(p + 1) + " = 2" + sup(r) + " → x = " + r, { ok: OK.nat });
  }
  function c_digits() { return retry(function () {
    var b = ri(5, 15), a = b + ri(0, 4), t = pick([1, 1, 3, 7, 9]), rest = Math.pow(2, a - b) * t, D = String(rest).length + b;
    if (a === b && t === 1) return null;
    var left = (a > b ? "2" + (a - b > 1 ? sup(a - b) : "") + " × " : "") + (t > 1 ? t + " × " : "") + "(2 × 5)" + sup(b);
    return mcNum("다음 수는 몇 자리의 자연수인가?<br>" + X("2" + sup(a) + (t > 1 ? " × " + t : "") + " × 5" + sup(b)), D, [D - 1, D + 1, b, a + 1, a],
      "2와 5를 짝지어 10을 만들어요: " + left + " = " + rest + " × 10" + sup(b) + " → " + rest + " 뒤에 0이 " + b + "개 → " + D + "자리", { ok: OK.nat, u: "자리" });
  }); }
  var SUBS = [
    ["2", "4" + bx("x + 1"), "4A²", ["A²", "4A", "16A²", "2A²", "4A³"], "4" + bx("x + 1") + " = 4 × 4" + bx("x") + " = 4 × (2²)" + bx("x") + " = 4 × (2" + bx("x") + ")² = 4A²"],
    ["2", "8" + bx("x"), "A³", ["3A", "8A", "A⁸", "A²", "2A³"], "8" + bx("x") + " = (2³)" + bx("x") + " = (2" + bx("x") + ")³ = A³"],
    ["2", "2" + bx("x + 3"), "8A", ["A³", "3A", "6A", "A + 8", "2A³"], "2" + bx("x + 3") + " = 2" + bx("x") + " × 2³ = 8A"],
    ["2", "2" + bx("2x + 1"), "2A²", ["A²", "4A", "2A", "4A²", "A³"], "2" + bx("2x + 1") + " = (2" + bx("x") + ")² × 2 = 2A²"],
    ["2", "16" + bx("x"), "A⁴", ["4A", "16A", "A²", "A¹⁶", "2A⁴"], "16" + bx("x") + " = (2⁴)" + bx("x") + " = (2" + bx("x") + ")⁴ = A⁴"],
    ["2", "4" + bx("x") + " × 2" + bx("x"), "A³", ["A²", "2A²", "4A²", "8A", "A⁴"], "4" + bx("x") + " × 2" + bx("x") + " = (2" + bx("x") + ")² × 2" + bx("x") + " = A² × A = A³"],
    ["2", "2" + bx("x " + M + " 1"), FE("A", 2), ["A " + M + " 1", "2A", "A " + M + " 2", FE(1, "2A"), FE("A", 4)], "2" + bx("x " + M + " 1") + " = 2" + bx("x") + " ÷ 2 = " + FE("A", 2)],
    ["3", "9" + bx("x + 1"), "9A²", ["A²", "9A", "3A²", "81A²", "A³"], "9" + bx("x + 1") + " = 9 × (3²)" + bx("x") + " = 9 × (3" + bx("x") + ")² = 9A²"],
    ["3", "3" + bx("x + 2"), "9A", ["6A", "A²", "A + 9", "3A", "9A²"], "3" + bx("x + 2") + " = 3" + bx("x") + " × 3² = 9A"],
    ["3", "27" + bx("x"), "A³", ["3A", "9A", "27A", "A⁹", "A²"], "27" + bx("x") + " = (3³)" + bx("x") + " = (3" + bx("x") + ")³ = A³"]
  ];
  function c_sub() {
    var T = pick(SUBS);
    return mcStr(T[0] + bx("x") + " = A일 때, " + X(T[1]) + joE(T[1], "을") + " A를 사용하여 나타내면?", X(T[2]), T[3].map(X), T[4]);
  }
  function vec(c) { return poly([[c[0], "x"], [c[1], "y"], [c[2], ""]]); }
  function c_addsub() { return retry(function () {
    var a1 = nz(-6, 6), b1 = nz(-6, 6), c1 = ri(-7, 7), a2 = nz(-6, 6), b2 = nz(-6, 6), c2 = nz(-7, 7), k = pick([1, 1, 2, 3]), m = pick([1, 2, 3]);
    var R = [k * a1 - m * a2, k * b1 - m * b2, k * c1 - m * c2];
    if (!R[0] || !R[1]) return null;
    var w1 = [k * a1 - m * a2, k * b1 + m * b2, k * c1 + m * c2], w2 = [k * a1 + m * a2, k * b1 + m * b2, k * c1 + m * c2], w3 = [k * a1 - m * a2, k * b1 - m * b2, k * c1 + m * c2], w4 = [k * a1 - m * a2, k * b1 - m * b2, c1 - c2], w5 = [R[0], -R[1], R[2]];
    var p1 = poly([[a1, "x"], [b1, "y"], [c1, ""]]), p2 = poly([[a2, "x"], [b2, "y"], [c2, ""]]);
    var e = (k === 1 ? "(" + p1 + ")" : k + "(" + p1 + ")") + " " + M + " " + (m === 1 ? "(" + p2 + ")" : m + "(" + p2 + ")");
    return mcStr(SIMPQ(e), X(vec(R)), [w1, w3, w2, w4, w5].map(vec).map(X),
      "괄호 앞의 " + M + "는 괄호 안의 모든 항의 부호를 바꿔요: " + poly([[k * a1, "x"], [k * b1, "y"], [k * c1, ""]]) + tail(poly([[-m * a2, "x"], [-m * b2, "y"], [-m * c2, ""]])) + " = " + vec(R));
  }); }
  function c_coefsum() { return retry(function () {
    var A = [nz(-4, 4), ri(-6, 6), ri(-7, 7)], B = [nz(-4, 4), ri(-6, 6), ri(-7, 7)], k = pick([1, 2, 3]), m = pick([1, 2, 3]);
    var R = [k * A[0] - m * B[0], k * A[1] - m * B[1], k * A[2] - m * B[2]];
    if (!R[0]) return null;
    var p = function (c) { return poly([[c[0], "x²"], [c[1], "x"], [c[2], ""]]); }, ask = pick([0, 1, 2]);
    var val = function (c) { return ask === 0 ? c[0] + c[1] + c[2] : ask === 1 ? c[0] + c[2] : c[1] + c[2]; };
    var w1 = [k * A[0] - m * B[0], k * A[1] + m * B[1], k * A[2] + m * B[2]], w2 = [k * A[0] - B[0], k * A[1] - B[1], k * A[2] - B[2]], w3 = [k * A[0] - m * B[0], k * A[1] - m * B[1], A[2] - m * B[2]];
    var e = (k === 1 ? "(" + p(A) + ")" : k + "(" + p(A) + ")") + " " + M + " " + (m === 1 ? "(" + p(B) + ")" : m + "(" + p(B) + ")");
    var askT = ["a + b + c", "a + c", "b + c"][ask];
    return mcNum(X(e) + joE(e, "을") + " 간단히 하면 " + X("ax² + bx + c") + "일 때, 상수 a, b, c에 대하여 " + askT + "의 값은?", val(R), [val(w1), val(w2), val(w3), -val(R)],
      "괄호를 풀면 " + poly([[k * A[0], "x²"], [k * A[1], "x"], [k * A[2], ""]]) + tail(p([-m * B[0], -m * B[1], -m * B[2]])) + " = " + p(R) + " → a = " + num(R[0]) + ", b = " + num(R[1]) + ", c = " + num(R[2]) + " → " + askT + " = " + num(val(R)), { ok: OK.int });
  }); }
  function c_bracket() { return retry(function () {
    var v = VV(), x = v[0], y = v[1], p = ri(1, 6), q = ri(1, 6), r = ri(1, 6), s = ri(1, 6), t = ri(1, 6);
    var R = [p + r + t, -(q + s)], ws = [[p + r - t, -(q + s)], [p + r + t, -(q - s)], [p + r + t, q + s], [p - r - t, -(q + s)], [p - r + t, q - s]];
    var f = function (c) { return poly([[c[0], x], [c[1], y]]); };
    var e = poly([[p, x]]) + " " + M + " [" + poly([[q, y]]) + " " + M + " {" + poly([[r, x]]) + " " + M + " (" + poly([[s, y]]) + " " + M + " " + poly([[t, x]]) + ")}]";
    return mcStr(SIMPQ(e), X(f(R)), ws.map(f).map(X),
      "안쪽 괄호부터: {" + poly([[r, x]]) + " " + M + " " + poly([[s, y]]) + " + " + poly([[t, x]]) + "} = " + poly([[r + t, x], [-s, y]]) + " → [" + poly([[q, y]]) + " " + M + " " + poly([[r + t, x]]) + " + " + poly([[s, y]]) + "] = " + poly([[-(r + t), x], [q + s, y]]) + " → " + poly([[p, x]]) + " + " + poly([[r + t, x]]) + " " + M + " " + poly([[q + s, y]]) + " = " + f(R));
  }); }
  function c_polydiv() { return retry(function () {
    var v = VV(), D = mo(nz(-4, 4), (function () { var e = {}; e[v[0]] = 1; if (pick([0, 1])) e[v[1]] = 1; return e; })());
    var T1 = rmono(v, 5, [0, 2]), T2 = rmono(v, 5, [0, 2]); if (mS(T1) === mS(T2) || letters(T1.e) === letters(T2.e)) return null;
    if (pick([0, 1])) { // (다항식) ÷ (단항식)
      var N1 = mmul(T1, D), N2 = mmul(T2, D), e = "(" + sumM([N1, N2]) + ") ÷ " + mP(D);
      var ws = [sumM([T1, mo(Q(-T2.c[0], T2.c[1]), T2.e)]), sumM([T1, N2]), sumM([mo(Q(-T1.c[0], T1.c[1]), T1.e), T2]), sumM([mmul(N1, D), mmul(N2, D)]), sumM([mo(Q(-T1.c[0], T1.c[1]), T1.e), mo(Q(-T2.c[0], T2.c[1]), T2.e)])].map(X);
      return mcStr(SIMPQ(e), X(sumM([T1, T2])), ws, "각 항을 " + mS(D) + joE(mS(D), "으로") + " 나누면: " + mS(N1) + " ÷ " + mP(D) + " = " + mS(T1) + ", " + mS(N2) + " ÷ " + mP(D) + " = " + mS(T2) + " → " + sumM([T1, T2]));
    }
    var c = ri(-6, 6), C = mo(c), terms = [T1, T2].concat(c ? [C] : []), Rs = terms.map(function (t) { return mmul(D, t); }), e2 = mP(D) + "(" + sumM(terms) + ")";
    var ws2 = [sumM([Rs[0]].concat(terms.slice(1))), sumM(Rs.map(function (t, i) { return i ? mo(Q(-t.c[0], t.c[1]), t.e) : t; })), sumM(Rs.map(function (t) { return mo(Q(-t.c[0], t.c[1]), t.e); })), sumM([Rs[0], Rs[1]].concat(c ? [C] : [])), sumM(terms.map(function (t) { return mo(qm(D.c, t.c), t.e); }))].map(X);
    return mcStr(SIMPQ(e2), X(sumM(Rs)), ws2, "분배법칙으로 " + mS(D) + joE(mS(D), "을") + " 각 항에 곱하면 " + sumM(Rs));
  }); }
  // 계수 × (식) 의 합: lc([[2, "x + y"], [−1, "x − y"]]) → "2(x + y) − (x − y)"
  function lc(cs) { var out = ""; cs.forEach(function (z) { var c = z[0]; if (!c) return; var co = (Math.abs(c) === 1 ? "" : Math.abs(c)) + "(" + z[1] + ")"; out += out ? (c < 0 ? " " + M + " " : " + ") + co : (c < 0 ? M : "") + co; }); return out; }
  function c_subst() { return retry(function () {
    var A = [nz(-4, 4), nz(-4, 4)], B = [nz(-4, 4), nz(-4, 4)], T = pick([0, 1, 2]), p = ri(2, 4), q = ri(2, 3), al, be, wr, ex;
    if (T === 0) { ex = p + "A " + M + " " + q + "(A " + M + " B)"; al = p - q; be = q; wr = [[p - q, -q], [p + q, -q], [p - q, 1], [p - 1, q]]; }
    else if (T === 1) { ex = p + "A " + M + " {B " + M + " (A " + M + " " + q + "B)}"; al = p + 1; be = -(1 + q); wr = [[p - 1, -(1 + q)], [p + 1, -(1 - q)], [p + 1, q - 1], [p - 1, q - 1]]; }
    else { ex = p + "(A + B) " + M + " " + q + "(A " + M + " B)"; al = p - q; be = p + q; wr = [[p - q, p - q], [p + q, p - q], [p - q, p], [p, p + q]]; }
    var f = function (c) { return [c[0] * A[0] + c[1] * B[0], c[0] * A[1] + c[1] * B[1]]; }, R = f([al, be]);
    if (!R[0] || !R[1]) return null;
    var g = function (c) { return poly([[c[0], "x"], [c[1], "y"]]); };
    return mcStr("A = " + X(g(A)) + ", B = " + X(g(B)) + "일 때, " + X(ex) + joE(ex, "을") + " x, y에 대한 식으로 나타내면?", X(g(R)), wr.map(f).filter(function (c) { return c[0] || c[1]; }).map(g).map(X).concat([X(g([-R[0], R[1]])), X(g([R[0], -R[1]]))]),
      "먼저 A, B에 대한 식으로 정리하면 " + ex + " = " + poly([[al, "A"], [be, "B"]]) + " → 대입하면 " + lc([[al, g(A)], [be, g(B)]]) + " = " + g(R));
  }); }
  function c_solve() { return retry(function () {
    var t = pick([0, 0, 1, 2]);
    if (t === 0) {
      var a = nz(-6, 6), b = nz(-5, 5), c = ri(-12, 12); // ax + by + c = 0 → y = −(a/b)x − c/b
      if (Math.abs(b) === 1 && pick([0, 1])) return null;
      var sl = Q(-a, b), ic = Q(-c, b), f = function (s, i) { return X("y = " + pq([[s, "x"], [i, ""]])); };
      return mcStr("등식 " + X(poly([[a, "x"], [b, "y"], [c, ""]]) + " = 0") + jo(0, "을") + " y에 관하여 풀면?", f(sl, ic), [f(Q(a, b), ic), f(sl, Q(c, b)), f(Q(a, b), Q(c, b)), f(sl, Q(-c, 1)), f(Q(-b, a), ic), f(Q(-a, 1), ic)],
        poly([[b, "y"]]) + " = " + poly([[-a, "x"], [-c, ""]]) + " → 양변을 " + pi(b) + jo(b, "으로") + " 나누면 y = " + pq([[sl, "x"], [ic, ""]]));
    }
    if (t === 1) return mcStr("직사각형의 둘레의 길이 l을 가로의 길이 a, 세로의 길이 b로 나타내면 " + X("l = 2(a + b)") + "입니다. 이 등식을 b에 관하여 풀면?", X("b = " + FE("l", 2) + " " + M + " a"),
      [X("b = " + FE("l", 2) + " + a"), X("b = 2l " + M + " a"), X("b = " + FE("l " + M + " a", 2)), X("b = l " + M + " 2a"), X("b = " + FE("l " + M + " 2", "a"))], "l = 2a + 2b → 2b = l " + M + " 2a → b = " + FE("l", 2) + " " + M + " a");
    return mcStr("사다리꼴의 넓이 S를 윗변 a, 아랫변 b, 높이 h로 나타내면 " + X("S = " + FE(1, 2) + "(a + b)h") + "입니다. 이 등식을 h에 관하여 풀면?", X("h = " + FE("2S", "a + b")),
      [X("h = " + FE("S", "2(a + b)")), X("h = 2S " + M + " (a + b)"), X("h = " + FE("a + b", "2S")), X("h = " + FE("2(a + b)", "S")), X("h = " + FE("S", "a + b"))], "양변에 2를 곱하면 2S = (a + b)h → 양변을 (a + b)로 나누면 h = " + FE("2S", "a + b"));
  }); }
  function c_value() { return retry(function () {
    var v = ["x", "y"], A = rmono(v, 6, [1, 3], 2), B = rmono(v, 3, [1, 2]), C = rmono(v, 4, [0, 2]);
    var R = mmul(mdiv(A, B), C), W = mdiv(A, mmul(B, C));
    if (!isInt(R.c) || letters(R.e, true)) return null;
    var px_ = pick([-2, -1, 1, 2, 3]), py = pick([-2, -1, 1, 2, 3]), ev = function (m) { var val = Q(m.c[0], m.c[1]); for (var k in m.e) { var b = k === "x" ? px_ : py, e = m.e[k]; val = e > 0 ? qm(val, Q(Math.pow(b, e))) : qd(val, Q(Math.pow(b, -e))); } return val; };
    var ans = ev(R); if (!isInt(ans) || Math.abs(ans[0]) > 300) return null;
    var e = mS(A) + " ÷ " + mP(B) + " × " + mP(C);
    return mcNum("x = " + num(px_) + ", y = " + num(py) + "일 때, " + X(e) + "의 값은?", ans, [ev(W), Q(-ans[0]), ev(mmul(mmul(A, B), C))],
      "먼저 식을 간단히 하면 " + e + " = " + mS(R) + " → x = " + num(px_) + ", y = " + num(py) + jo(py, "을") + " 대입하면 " + num(ans[0]), { ok: OK.int });
  }); }
  function c_box2() { return retry(function () {
    var a = ri(2, 5), p = ri(2, 4), q = ri(1, 3), b = ri(1, 4), r = ri(2, 3), s = ri(2, 3);
    var xe = a * r - q * s, ye = p * r - b * s; if (xe <= 0 || ye <= 0) return null;
    return mcNum("다음 등식을 만족하는 자연수 a, b에 대하여 a + b의 값은?<br>" + X("(x" + bx("a") + "y" + sup(p) + ")" + sup(r) + " ÷ (x" + (q > 1 ? sup(q) : "") + "y" + bx("b") + ")" + sup(s) + " = x" + sup(xe) + "y" + sup(ye)), a + b, [a, b, a * b, a + b + 1, a + b - 1],
      "x의 지수: " + r + "a " + M + " " + q * s + " = " + xe + " → a = " + a + ", y의 지수: " + p * r + " " + M + " " + s + "b = " + ye + " → b = " + b + " → a + b = " + (a + b), { ok: OK.nat });
  }); }
  function c_eq() { return retry(function () {
    var T = pick([[2, 4, 2], [2, 8, 3], [3, 9, 2], [2, 16, 4], [3, 27, 3]]), x = ri(2, 7), p = ri(1, 5), k = T[2];
    var nm = k * x - x - p; if (nm % k !== 0) return null; var q = nm / k; if (q <= 0 || q >= x) return null;
    var w1 = (p + q) / (k - 1), w2 = (p + k * q) / (k + 1);
    return mcNum("다음 등식을 만족하는 자연수 x의 값은?<br>" + X(T[0] + bx("x + " + p) + " = " + T[1] + bx("x " + M + " " + q)), x, [w1, w2, x + 1, x - 1],
      T[1] + " = " + T[0] + sup(k) + "이므로 우변 = " + T[0] + bx(k + "(x " + M + " " + q + ")") + " → 지수끼리 같아야 하므로 x + " + p + " = " + k + "x " + M + " " + k * q + " → x = " + x, { ok: OK.nat });
  }); }
  function c_digits2() { return retry(function () {
    var t = pick([0, 1]), D, ds, e, sol;
    var sum = function (n) { return String(n).split("").reduce(function (s, c) { return s + +c; }, 0); };
    if (t === 0) { var p = ri(4, 8), q = 2 * p + ri(1, 3), rest = Math.pow(5, q - 2 * p); D = String(rest).length + 2 * p; ds = sum(rest);
      e = "4" + sup(p) + " × 5" + sup(q); sol = "4" + sup(p) + " = 2" + sup(2 * p) + " → 2" + sup(2 * p) + " × 5" + sup(q) + " = " + rest + " × 10" + sup(2 * p) + " → n = " + D + ", k = " + ds; }
    else { var a = ri(8, 14), b = a - ri(1, 3), c = pick([2, 3]), rest2 = Math.pow(2, a - b) * Math.pow(3, c); D = String(rest2).length + b; ds = sum(rest2);
      e = "2" + sup(a) + " × 3" + sup(c) + " × 5" + sup(b); sol = "2" + sup(a) + " × 3" + sup(c) + " × 5" + sup(b) + " = 2" + (a - b > 1 ? sup(a - b) : "") + " × 3" + sup(c) + " × 10" + sup(b) + " = " + rest2 + " × 10" + sup(b) + " → n = " + D + ", k = " + ds; }
    return mcNum(X(e) + "은 n자리의 자연수이고, 각 자리의 숫자의 합은 k입니다. n + k의 값은?", D + ds, [D + ds - 1, D + ds + 1, D, D - 1 + ds, ds + 1],
      sol + " → n + k = " + (D + ds), { ok: OK.nat });
  }); }
  function c_prime() {
    var base = pick([12, 18, 24, 36, 48, 54, 72, 96, 108]), n = ri(2, 4), f = factorize(base), a = (f[2] || 0) * n, b = (f[3] || 0) * n;
    var ask = pick(["a + b", "a × b"]), v = ask === "a + b" ? a + b : a * b, w = ask === "a + b" ? [(f[2] || 0) + n + (f[3] || 0) + n, (f[2] || 0) + (f[3] || 0), a * b, a + b + n] : [a + b, (f[2] || 0) * (f[3] || 0) * n, a * b / n, a * b + n];
    return mcNum(X(base + sup(n) + " = 2" + bx("a") + " × 3" + bx("b")) + "일 때, 자연수 a, b에 대하여 " + ask + "의 값은?", v, w,
      base + " = " + factStr(base) + " → " + base + sup(n) + " = 2" + sup(a) + " × 3" + sup(b) + " → a = " + a + ", b = " + b + " → " + ask + " = " + v, { ok: OK.nat });
  }
  function polyX(c) { return poly([[c[0], "x²"], [c[1], "x"], [c[2], ""]]); }
  function c_wrongcalc() { return retry(function () {
    var A = [nz(-3, 3), nz(-6, 6), nz(-7, 7)], Pp = [nz(-4, 4), ri(-6, 6), ri(-7, 7)], add = pick([1, 0]); // add: 빼야 할 것을 더함
    var Bw = add ? [Pp[0] + A[0], Pp[1] + A[1], Pp[2] + A[2]] : [Pp[0] - A[0], Pp[1] - A[1], Pp[2] - A[2]];
    var R = add ? [Pp[0] - A[0], Pp[1] - A[1], Pp[2] - A[2]] : [Pp[0] + A[0], Pp[1] + A[1], Pp[2] + A[2]];
    if (!R[0] || !Bw[0]) return null;
    var ws = [Pp, add ? [Bw[0] + A[0], Bw[1] + A[1], Bw[2] + A[2]] : [Bw[0] - A[0], Bw[1] - A[1], Bw[2] - A[2]], add ? [Bw[0] - 3 * A[0], Bw[1] - 3 * A[1], Bw[2] - 3 * A[2]] : [Bw[0] + 3 * A[0], Bw[1] + 3 * A[1], Bw[2] + 3 * A[2]], [-R[0], -R[1], -R[2]], [R[0], R[1], -R[2]]];
    var a = polyX(A), b = polyX(Bw);
    return mcStr("어떤 다항식에 " + X(a) + joE(a, "을") + " " + (add ? "빼야 할 것을 잘못하여 더했더니" : "더해야 할 것을 잘못하여 뺐더니") + " " + X(b) + joE(b, "이") + " 되었습니다. 바르게 계산한 식은?", X(polyX(R)), ws.map(polyX).map(X),
      "어떤 다항식을 □라 하면 □ " + (add ? "+" : M) + " (" + a + ") = " + b + " → □ = " + polyX(Pp) + " → 바르게 계산하면 (" + polyX(Pp) + ") " + (add ? M : "+") + " (" + a + ") = " + polyX(R));
  }); }
  function c_volume() { return retry(function () {
    var v = ["a", "b"], L1 = mo(ri(2, 4), { a: 1 }), L2 = mo(ri(1, 3), { b: 1 }), base = mmul(L1, L2), H1 = rmono(v, 4, [0, 2]), H2 = rmono(v, 5, [0, 2]);
    if (H1.c[0] < 0 || letters(H1.e) === letters(H2.e)) return null;
    var V = [mmul(base, H1), mmul(base, H2)], R = sumM([H1, H2]);
    var ws = [sumM([H1, mmul(base, H2)]), sumM([H1, mo(Q(-H2.c[0], H2.c[1]), H2.e)]), sumM([mdiv(V[0], L1), mdiv(V[1], L1)]), sumM([mmul(V[0], base), mmul(V[1], base)]), sumM([mdiv(H1, mo(1, { a: 1 })), H2])].map(X);
    return mcStr("밑면의 가로의 길이가 " + X(mS(L1)) + ", 세로의 길이가 " + X(mS(L2)) + "인 직육면체의 부피가 " + X(sumM(V)) + "일 때, 이 직육면체의 높이는?", X(R), ws,
      "(높이) = (부피) ÷ (밑넓이) = (" + sumM(V) + ") ÷ " + mS(base) + " = " + R);
  }); }
  function c_parity() {
    var odd = pick([0, 1]), EV = function (k) { return function (o) { return k === "even" ? true : k === "odd" ? false : k === "n" ? !o : !!o; }; };
    var forms = [
      [[1, -1, "n", EV("n")], [1, -1, "n + 1", EV("n+1")]],
      [[1, -1, "n", EV("n")], [-1, -1, "n + 1", EV("n+1")], [1, -1, "2n", EV("even")]],
      [[1, -1, "n + 2", EV("n")], [-1, -1, "2n + 1", EV("odd")], [-1, 1, "n", EV("even")]],
      [[1, -1, "n + 1", EV("n+1")], [1, -1, "2n", EV("even")], [-1, -1, "3n", EV("n")]]
    ], f = pick(forms), v = 0, v2 = 0, expr = "", vals = [];
    f.forEach(function (t, i) {
      var pw = (t[1] < 0 ? "(" + M + "1)" : "1") + bx(t[2]), even = t[3](odd), val = t[1] < 0 ? (even ? 1 : -1) : 1, val2 = t[1] < 0 ? (t[3](!odd) ? 1 : -1) : 1;
      expr += (i ? (t[0] > 0 ? " + " : " " + M + " ") : "") + pw; v += t[0] * val; v2 += t[0] * val2;
      vals.push(t[1] < 0 ? pw + " = " + num(val) : pw + " = 1");
    });
    return mcNum("n이 " + (odd ? "홀수" : "짝수") + "일 때, 다음 식의 값은?<br>" + X(expr), v, [v2, -v, v + 2, v - 2], vals.join(", ") + " → 식의 값은 " + num(v), { ok: OK.int });
  }

  // 계산 결과의 부호·지수 판단: 넷은 같고 하나만 다른 것
  function c_signodd() { return retry(function () {
    var v = pick(["a", "x"]), N = pick([6, 6, 8, 12]), forms = [];
    function vp(p) { return v + (p > 1 ? sup(p) : ""); }
    function add(t, s, exp) { forms.push({ t: t, s: s, n: exp || N }); }
    for (var p = 1; p <= N; p++) {
      if (N % p) continue; var q = N / p; if (q < 2 || q > 4) continue;
      if (p > 1) { add("(" + vp(p) + ")" + sup(q), 1); add(M + "(" + vp(p) + ")" + sup(q), -1); }
      add("(" + M + vp(p) + ")" + sup(q), q % 2 ? -1 : 1); add(M + "(" + M + vp(p) + ")" + sup(q), q % 2 ? 1 : -1);
    }
    var r = ri(2, N - 2);
    add("(" + M + vp(r) + ") × " + vp(N - r), -1); add("(" + M + vp(r) + ") × (" + M + vp(N - r) + ")", 1); add(M + vp(r) + " × (" + M + vp(N - r) + ")", 1);
    var k = ri(1, 3); add(vp(N + k) + " ÷ (" + M + vp(k) + ")", -1); add("(" + M + vp(N + k) + ") ÷ (" + M + vp(k) + ")", 1);
    add("(" + M + v + ")" + sup(N), 1); add(M + v + sup(N), -1);
    var traps = [], tp = [2, 3, 4].filter(function (p) { return N % p === 0 && N / p >= 2 && p + N / p !== N; });
    tp.forEach(function (p) { traps.push({ t: vp(p) + " × " + vp(N / p), s: 1, n: p + N / p }); traps.push({ t: "(" + M + vp(p) + ") × " + vp(N / p), s: -1, n: p + N / p }); });
    var S = pick([1, -1]), same = shuffle(forms.filter(function (f) { return f.s === S; })), other = forms.filter(function (f) { return f.s === -S; }).concat(traps.filter(function (f) { return f.s === S; }));
    if (same.length < 4 || !other.length) return null;
    var odd = pick(other), four = same.slice(0, 4), val = function (f) { return (f.s < 0 ? M : "") + v + sup(f.n); };
    return mcStr("다음 중 계산 결과가 나머지 넷과 다른 하나는?", X(odd.t), four.map(function (f) { return X(f.t); }),
      four.filter(function (f) { return f.t !== val(f); }).map(function (f) { return f.t + " = " + val(f); }).join(", ") + " → 나머지는 모두 " + val(four[0]) + "이고, " + odd.t + " = " + val(odd) + "이에요. (음수의 짝수 제곱은 양수, 홀수 제곱은 음수예요.)");
  }); }
  // 도형의 넓이·부피를 다항식으로 나타내기
  function withPi(s) { return s.replace(/^(−?\d*)/, "$1π"); }
  function shapeData() {
    var t = pick([0, 1, 2, 3]), A = function (c, e) { return mo(c, e); };
    if (t === 0) { // 사다리꼴
      var t1 = ri(1, 4), t2 = ri(1, 3), u1 = ri(2, 5), u2 = ri(1, 4), m = ri(1, 3); if (t1 === u1 && t2 === u2) return null;
      var top = sumM([A(t1, { a: 1 }), A(t2, { b: 1 })]), bot = sumM([A(u1, { a: 1 }), A(u2, { b: 1 })]), h = mS(A(2 * m, { b: 1 })), S1 = (t1 + u1) * m, S2 = (t2 + u2) * m;
      return { q: "윗변의 길이가 " + X(top) + ", 아랫변의 길이가 " + X(bot) + ", 높이가 " + X(h) + "인 사다리꼴의 넓이", ans: sumM([A(S1, { a: 1, b: 1 }), A(S2, { b: 2 })]),
        ws: [sumM([A(2 * S1, { a: 1, b: 1 }), A(2 * S2, { b: 2 })]), sumM([A(S1, { a: 1, b: 1 }), A(t2 + u2, { b: 1 })]), sumM([A(S1, { a: 1, b: 1 }), A(S2, { b: 1 })]), sumM([A(S1, { a: 1, b: 1 }), A(2 * S2, { b: 2 })]), sumM([A(S1, { a: 2 }), A(S2, { a: 1, b: 1 })])],
        f: "(사다리꼴의 넓이) = " + FE(1, 2) + " × {(윗변) + (아랫변)} × (높이)", set: FE(1, 2) + " × {(" + top + ") + (" + bot + ")} × " + h, mid: FE(1, 2) + " × (" + sumM([A(t1 + u1, { a: 1 }), A(t2 + u2, { b: 1 })]) + ") × " + h, res: mS(A(m, { b: 1 })) + " × (" + sumM([A(t1 + u1, { a: 1 }), A(t2 + u2, { b: 1 })]) + ") = " + sumM([A(S1, { a: 1, b: 1 }), A(S2, { b: 2 })]) };
    }
    if (t === 1) { // 삼각형
      var bb = 2 * ri(1, 3), p = ri(2, 5), q = ri(1, 4), base = mS(A(bb, { a: 1 })), hh = sumM([A(p, { a: 1 }), A(q, { b: 1 })]), c = bb / 2;
      return { q: "밑변의 길이가 " + X(base) + ", 높이가 " + X(hh) + "인 삼각형의 넓이", ans: sumM([A(c * p, { a: 2 }), A(c * q, { a: 1, b: 1 })]),
        ws: [sumM([A(bb * p, { a: 2 }), A(bb * q, { a: 1, b: 1 })]), sumM([A(c * p, { a: 2 }), A(q, { b: 1 })]), sumM([A(c * p, { a: 2 }), A(-c * q, { a: 1, b: 1 })]), sumM([A(c * p, { a: 1 }), A(c * q, { a: 1, b: 1 })]), sumM([A(c * p, { a: 2 }), A(c * q, { b: 2 })])],
        f: "(삼각형의 넓이) = " + FE(1, 2) + " × (밑변) × (높이)", set: FE(1, 2) + " × " + base + " × (" + hh + ")", res: mS(A(c, { a: 1 })) + " × (" + hh + ") = " + sumM([A(c * p, { a: 2 }), A(c * q, { a: 1, b: 1 })]) };
    }
    if (t === 2) { // 직육면체
      var x = ri(2, 4), y = ri(1, 3), p2 = ri(1, 4), q2 = ri(1, 4), w = mS(A(x, { a: 1 })), d = mS(A(y, { b: 1 })), hh2 = sumM([A(p2, { a: 1 }), A(q2, { b: 1 })]), B = x * y;
      return { q: "가로의 길이가 " + X(w) + ", 세로의 길이가 " + X(d) + ", 높이가 " + X(hh2) + "인 직육면체의 부피", ans: sumM([A(B * p2, { a: 2, b: 1 }), A(B * q2, { a: 1, b: 2 })]),
        ws: [sumM([A(B * p2, { a: 2, b: 1 }), A(q2, { b: 1 })]), sumM([A(B * p2, { a: 2, b: 1 }), A(B * q2, { a: 1, b: 1 })]), sumM([A(B * p2, { a: 1, b: 1 }), A(B * q2, { a: 1, b: 2 })]), sumM([A(B * p2, { a: 2, b: 1 }), A(-B * q2, { a: 1, b: 2 })]), sumM([A((x + y) * p2, { a: 2, b: 1 }), A((x + y) * q2, { a: 1, b: 2 })])],
        f: "(직육면체의 부피) = (가로) × (세로) × (높이)", set: w + " × " + d + " × (" + hh2 + ")", res: mS(A(B, { a: 1, b: 1 })) + " × (" + hh2 + ") = " + sumM([A(B * p2, { a: 2, b: 1 }), A(B * q2, { a: 1, b: 2 })]) };
    }
    // 원기둥 (π는 그대로 둠)
    var r = ri(1, 3), p3 = ri(1, 4), q3 = ri(1, 4), rad = mS(A(r, { a: 1 })), hh3 = sumM([A(p3, { a: 1 }), A(q3, { b: 1 })]), r2 = r * r;
    var P = function (c1, e1, c2, e2) { var s1 = withPi(mS(A(c1, e1))), s2 = mS(A(Math.abs(c2), e2)); return s1 + (c2 < 0 ? " " + M + " " : " + ") + withPi(s2); };
    return { q: "밑면의 반지름의 길이가 " + X(rad) + ", 높이가 " + X(hh3) + "인 원기둥의 부피", ans: P(r2 * p3, { a: 3 }, r2 * q3, { a: 2, b: 1 }),
      ws: [P(2 * r * p3, { a: 2 }, 2 * r * q3, { a: 1, b: 1 }), P(r * p3, { a: 2 }, r * q3, { a: 1, b: 1 }), P(r2 * p3, { a: 3 }, q3, { b: 1 }), P(r2 * p3, { a: 2 }, r2 * q3, { a: 1, b: 1 }), P(2 * r2 * p3, { a: 3 }, 2 * r2 * q3, { a: 2, b: 1 })],
      f: "(원기둥의 부피) = (밑넓이) × (높이) = π × (반지름)" + sup(2) + " × (높이)", set: "π × " + (r > 1 ? "(" + rad + ")" : rad) + sup(2) + " × (" + hh3 + ")", res: withPi(mS(A(r2, { a: 2 }))) + " × (" + hh3 + ") = " + P(r2 * p3, { a: 3 }, r2 * q3, { a: 2, b: 1 }) };
  }
  function c_shape() { return retry(function () {
    var D = shapeData(); if (!D) return null;
    return mcStr(D.q + "를 식으로 나타내면?", X(D.ans), D.ws.map(X), D.f + " → " + D.set + (D.mid ? " = " + D.mid : "") + " = " + D.res);
  }); }
  // 서술형
  function cs_wrong() { return retry(function () {
    var A = [nz(-3, 3), nz(-6, 6), nz(-7, 7)], Pp = [nz(-4, 4), ri(-6, 6), ri(-7, 7)], add = pick([1, 0]);
    var Bw = add ? [Pp[0] + A[0], Pp[1] + A[1], Pp[2] + A[2]] : [Pp[0] - A[0], Pp[1] - A[1], Pp[2] - A[2]], R = add ? [Pp[0] - A[0], Pp[1] - A[1], Pp[2] - A[2]] : [Pp[0] + A[0], Pp[1] + A[1], Pp[2] + A[2]];
    if (!R[0] || !Bw[0]) return null;
    var a = polyX(A), b = polyX(Bw);
    return sr("어떤 다항식에 " + X(a) + joE(a, "을") + " " + (add ? "빼야 할 것을 잘못하여 더했더니" : "더해야 할 것을 잘못하여 뺐더니") + " " + X(b) + joE(b, "이") + " 되었습니다. 바르게 계산한 식을 구하는 과정을 쓰고 답을 구하세요.", [
      ["어떤 다항식을 구한 경우", "어떤 다항식을 □라 하면 □ " + (add ? "+" : M) + " (" + a + ") = " + b + " → □ = (" + b + ") " + (add ? M : "+") + " (" + a + ") = " + polyX(Pp), 3],
      ["바르게 계산한 식을 구한 경우", "(" + polyX(Pp) + ") " + (add ? M : "+") + " (" + a + ") = " + polyX(R), 3]
    ], X(polyX(R)));
  }); }
  function cs_box() { return retry(function () {
    var a = ri(2, 4), b = pick([2, 3]), c = ri(2, 4), base = pick([-3, -2, 2, 3]), big = Math.pow(base, b), C = c * b;
    if (base < 0 && b % 2 === 0) return null;
    return sr("다음 등식을 만족하는 자연수 a, b, c에 대하여 a + b + c의 값을 구하는 과정을 쓰고 답을 구하세요.<br>" + X("(" + num(base) + "x" + bx("a") + "y" + sup(c) + ")" + bx("b") + " = " + num(big) + "x" + sup(a * b) + "y" + bx("c")), [
      ["b의 값을 구한 경우", "계수를 비교하면 " + (base < 0 ? "(" + num(base) + ")" : base) + bx("b") + " = " + num(big) + " → b = " + b, 2],
      ["a, c의 값을 구한 경우", "x의 지수: a × " + b + " = " + a * b + " → a = " + a + ", y의 지수: " + c + " × " + b + " = c → c = " + C, 3],
      ["a + b + c의 값을 구한 경우", "a + b + c = " + a + " + " + b + " + " + C + " = " + (a + b + C), 1]
    ], String(a + b + C));
  }); }
  function cs_digits() { return retry(function () {
    var a = ri(8, 14), b = a - ri(1, 3), c = pick([2, 3]), rest = Math.pow(2, a - b) * Math.pow(3, c), D = String(rest).length + b, ds = String(rest).split("").reduce(function (s, ch) { return s + +ch; }, 0);
    var e = "2" + sup(a) + " × 3" + sup(c) + " × 5" + sup(b);
    return sr(X(e) + "은 n자리의 자연수이고, 각 자리의 숫자의 합은 k입니다. n + k의 값을 구하는 과정을 쓰고 답을 구하세요.", [
      ["10의 거듭제곱을 이용하여 나타낸 경우", e + " = 2" + (a - b > 1 ? sup(a - b) : "") + " × 3" + sup(c) + " × (2 × 5)" + sup(b) + " = " + rest + " × 10" + sup(b), 3],
      ["n, k의 값을 구한 경우", rest + " 뒤에 0이 " + b + "개 붙으므로 n = " + D + ", 각 자리의 숫자의 합 k = " + ds, 2],
      ["n + k의 값을 구한 경우", "n + k = " + (D + ds), 1]
    ], String(D + ds));
  }); }
  function cs_volume() { return retry(function () {
    var v = ["a", "b"], L1 = mo(ri(2, 4), { a: 1 }), L2 = mo(ri(1, 3), { b: 1 }), base = mmul(L1, L2), H1 = rmono(v, 4, [0, 2]), H2 = rmono(v, 5, [0, 2]);
    if (H1.c[0] < 0 || letters(H1.e) === letters(H2.e)) return null;
    var V = [mmul(base, H1), mmul(base, H2)], R = sumM([H1, H2]);
    return sr("밑면의 가로의 길이가 " + X(mS(L1)) + ", 세로의 길이가 " + X(mS(L2)) + "인 직육면체의 부피가 " + X(sumM(V)) + "일 때, 이 직육면체의 높이를 구하는 과정을 쓰고 답을 구하세요.", [
      ["밑넓이를 구한 경우", "(밑넓이) = " + mS(L1) + " × " + mS(L2) + " = " + mS(base), 2],
      ["높이를 구하는 식을 세운 경우", "(높이) = (부피) ÷ (밑넓이) = (" + sumM(V) + ") ÷ " + mS(base), 2],
      ["높이를 구한 경우", "= " + mS(V[0]) + " ÷ " + mS(base) + (V[1].c[0] < 0 ? " " + M + " " : " + ") + mS(mo([Math.abs(V[1].c[0]), V[1].c[1]], V[1].e)) + " ÷ " + mS(base) + " = " + R, 2]
    ], X(R));
  }); }
  function cs_subst() { return retry(function () {
    var A = [nz(-4, 4), nz(-4, 4)], B = [nz(-4, 4), nz(-4, 4)], p = ri(2, 4), q = ri(2, 3);
    var ex = p + "A " + M + " {B " + M + " (A " + M + " " + q + "B)}", al = p + 1, be = -(1 + q);
    var R = [al * A[0] + be * B[0], al * A[1] + be * B[1]]; if (!R[0] || !R[1]) return null;
    var g = function (c) { return poly([[c[0], "x"], [c[1], "y"]]); };
    return sr("A = " + X(g(A)) + ", B = " + X(g(B)) + "일 때, " + X(ex) + joE(ex, "을") + " x, y에 대한 식으로 나타내는 과정을 쓰고 답을 구하세요.", [
      ["주어진 식을 A, B에 대한 식으로 간단히 한 경우", ex + " = " + p + "A " + M + " (B " + M + " A + " + q + "B) = " + p + "A " + M + " (" + poly([[-1, "A"], [1 + q, "B"]]) + ") = " + poly([[al, "A"], [be, "B"]]), 3],
      ["A, B에 식을 대입하여 정리한 경우", al + "(" + g(A) + ") " + M + " " + (1 + q) + "(" + g(B) + ") = " + poly([[al * A[0], "x"], [al * A[1], "y"]]) + tail(poly([[be * B[0], "x"], [be * B[1], "y"]])) + " = " + g(R), 3]
    ], X(g(R)));
  }); }
  function cs_eq() { return retry(function () {
    var T = pick([[2, 4, 2], [2, 8, 3], [3, 9, 2], [3, 27, 3]]), x = ri(2, 7), p = ri(1, 5), k = T[2];
    var nm = k * x - x - p; if (nm % k !== 0) return null; var q = nm / k; if (q <= 0 || q >= x) return null;
    return sr("다음 등식을 만족하는 자연수 x의 값을 구하는 과정을 쓰고 답을 구하세요.<br>" + X(T[0] + bx("x + " + p) + " = " + T[1] + bx("x " + M + " " + q)), [
      ["밑을 같게 만든 경우", T[1] + " = " + T[0] + sup(k) + "이므로 " + T[1] + bx("x " + M + " " + q) + " = (" + T[0] + sup(k) + ")" + bx("x " + M + " " + q) + " = " + T[0] + bx(k + "x " + M + " " + k * q), 3],
      ["지수를 비교하여 방정식을 세운 경우", "x + " + p + " = " + k + "x " + M + " " + k * q, 2],
      ["x의 값을 구한 경우", (k - 1 > 1 ? (k - 1) + "x = " + (p + k * q) + " → " : "") + "x = " + x, 1]
    ], "x = " + x);
  }); }

  function cs_shape() { return retry(function () {
    var D = shapeData(); if (!D) return null;
    return sr(D.q + "를 식으로 나타내는 과정을 쓰고 답을 구하세요." + (/원기둥/.test(D.q) ? " (단, 원주율은 π로 나타냅니다.)" : ""), [
      [(/넓이$/.test(D.q) ? "넓이" : "부피") + "를 구하는 식을 세운 경우", D.f + " = " + D.set, 3],
      ["식을 전개하여 간단히 한 경우", D.set + (D.mid ? " = " + D.mid : "") + " = " + D.res, 3]
    ], X(D.ans));
  }); }
  var calc = { id: "calc", name: "식의 계산",
    mc: [[c_law, 1], [c_mul, 1], [c_div, 1], [c_addsub, 1], [c_sub, 2], [c_digits, 2],
      [c_boxmax, 2], [c_mix, 2], [c_monobox, 2], [c_sum, 2], [c_coefsum, 2], [c_bracket, 2], [c_polydiv, 2], [c_subst, 2], [c_solve, 2], [c_value, 2], [c_signodd, 2], [c_shape, 2],
      [c_box2, 3], [c_eq, 3], [c_digits2, 3], [c_prime, 3], [c_wrongcalc, 3], [c_volume, 3], [c_parity, 3]],
    sr: [[cs_wrong, 2], [cs_box, 2], [cs_volume, 2], [cs_subst, 2], [cs_shape, 2], [cs_digits, 3], [cs_eq, 3]] };

  return { dec: dec, calc: calc };
};
