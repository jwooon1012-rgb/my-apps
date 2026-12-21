/* 학교 시험처럼 푸는 모의고사: 공통 도우미
   - 객관식 5지선다: 오답 보기는 학생들이 실제로 많이 하는 실수에서 나온 값으로 만들어요.
     수 보기는 작은 수부터 차례로 놓고, 정답 번호가 한쪽으로 몰리지 않게 골라요.
   - 서술형: 단계별 채점 기준(부분 점수)을 함께 만들어요.
   - 시험지 짜기: 범위의 단원을 고르게 섞고, 쉬운 문제 → 어려운 문제 순서, 배점 합 100점. */
window.makeExamCore = function (H) {
  "use strict";
  var ri = H.ri, nz = H.nz, pick = H.pick, num = H.num, poly = H.poly, gcd = H.gcd, M = "−", LT = "&lt;", GT = "&gt;";
  var NUMS = ["①", "②", "③", "④", "⑤"], GA = ["ㄱ", "ㄴ", "ㄷ", "ㄹ", "ㅁ"];

  /* ---------- 수와 식 쓰기 ---------- */
  function lcm(a, b) { return Math.abs(a * b) / gcd(Math.abs(a), Math.abs(b)); }
  function Q(n, d) { if (d === undefined) d = 1; if (d < 0) { n = -n; d = -d; } var g = gcd(Math.abs(n), d); return [n / g, d / g]; }
  function qa(a, b) { return Q(a[0] * b[1] + b[0] * a[1], a[1] * b[1]); }
  function qs(a, b) { return Q(a[0] * b[1] - b[0] * a[1], a[1] * b[1]); }
  function qm(a, b) { return Q(a[0] * b[0], a[1] * b[1]); }
  function qd(a, b) { return Q(a[0] * b[1], a[1] * b[0]); }
  function qeq(a, b) { return a[0] * b[1] === b[0] * a[1]; }
  function qcmp(a, b) { return a[0] * b[1] - b[0] * a[1]; }
  function isInt(q) { return q[1] === 1; }
  function qv(q) { return q[0] / q[1]; }
  function toQ(v) {
    if (Array.isArray(v)) return v[1] ? Q(v[0], v[1]) : null;
    if (typeof v !== "number" || !isFinite(v)) return null;
    for (var k = 0, p = 1; k < 7; k++, p *= 10) { var n = Math.round(v * p); if (Math.abs(n - v * p) < 1e-7) return Q(n, p); }
    return null;
  }
  function FE(top, bot) { return '<span class="fr"><span>' + top + "</span><span>" + bot + "</span></span>"; }
  function F(q) { q = Array.isArray(q) ? Q(q[0], q[1]) : Q(q); return q[1] === 1 ? num(q[0]) : (q[0] < 0 ? M : "") + FE(Math.abs(q[0]), q[1]); }
  function P(q) { q = Array.isArray(q) ? q : Q(q); return q[0] < 0 ? "(" + F(q) + ")" : F(q); }
  function pi(n) { return n < 0 ? "(" + num(n) + ")" : String(n); }
  function X(s) { return '<span class="mx">' + s + "</span>"; }
  function cm(n) { return n < 0 ? M + cm(-n) : String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  function sc(n) { return n ? (n < 0 ? " " + M + " " : " + ") + cm(Math.abs(n)) : ""; }
  function term(c, v) { return c ? (c < 0 ? " " + M + " " : " + ") + (Math.abs(c) === 1 ? "" : Math.abs(c)) + v : ""; }
  function px(a) { return poly([[1, "x"], [a, ""]]); }
  function cp(k, inner) { return (k === 1 ? "" : k === -1 ? M : num(k)) + "(" + inner + ")"; }
  function lin(a, b, v) { v = v || "x"; if (!a) return cm(b); return (a < 0 ? M : "") + (Math.abs(a) === 1 ? "" : cm(Math.abs(a))) + v + sc(b); }
  // 유리수 계수 다항식 [[[분자, 분모], "x"], ...]
  function pq(terms) {
    var out = "";
    terms.forEach(function (t) {
      var c = Array.isArray(t[0]) ? Q(t[0][0], t[0][1]) : Q(t[0]), v = t[1];
      if (!c[0]) return;
      var ab = [Math.abs(c[0]), c[1]], body = v ? (ab[0] === 1 && ab[1] === 1 ? "" : F(ab)) + v : F(ab);
      out += out ? (c[0] < 0 ? " " + M + " " : " + ") + body : (c[0] < 0 ? M : "") + body;
    });
    return out || "0";
  }
  // 소수: dec(130, 2) → "1.3"
  function dec(n, k) { k = k || 1; var s = (Math.abs(n) / Math.pow(10, k)).toFixed(k).replace(/0+$/, "").replace(/\.$/, ""); return (n < 0 ? M : "") + s; }
  function qdec(q) { // 유한소수인 유리수를 소수로 (아니면 분수)
    var n = q[0], d = q[1], k = 0; while (k < 6 && (n * Math.pow(10, k)) % d !== 0) k++;
    if ((n * Math.pow(10, k)) % d !== 0) return F(q);
    if (k === 0) return num(n / d);
    return dec(n * Math.pow(10, k) / d, k);
  }
  var SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
  function sup(n) { return String(n).split("").map(function (d) { return SUP[+d]; }).join(""); }
  function bx(s) { return "<sup>" + s + "</sup>"; }
  var IHT = { "<": LT, ">": GT, "≤": "≤", "≥": "≥" }, FLIP = { "<": ">", ">": "<", "≤": "≥", "≥": "≤" };
  function IH(s) { return IHT[s]; }
  // 숫자 뒤 조사
  function jo(n, t) {
    var d = +String(n).replace(/[^0-9]/g, "").slice(-1), bat = [0, 1, 3, 6, 7, 8].indexOf(d) >= 0;
    if (t === "으로") return bat && [1, 7, 8].indexOf(d) < 0 ? "으로" : "로";
    var p = { "을": ["을", "를"], "이": ["이", "가"], "은": ["은", "는"], "과": ["과", "와"] }[t];
    return bat ? p[0] : p[1];
  }
  // 식 뒤 조사: 마지막 글자 읽는 소리로 (x → 엑스를, 2 → 이를, ² → 제곱을)
  function joE(s, t) {
    var plain = String(s).replace(/<span class="fr"><span>([^<]*)<\/span><span>([^<]*)<\/span><\/span>/g, "$2분의 $1").replace(/<[^>]+>/g, "").replace(/[\s)\]}]+$/g, ""), ch = plain.slice(-1);
    if (/[0-9]/.test(ch)) return jo(ch, t);
    var bat = /[²³⁴⁵⁶⁷⁸⁹¹⁰lmnrLMNR]/.test(ch);
    var hc = ch.charCodeAt(0) - 0xAC00; if (hc >= 0 && hc < 11172) bat = hc % 28 !== 0;
    if (t === "으로") return bat && !(hc >= 0 && hc % 28 === 8) ? "으로" : "로";
    var p = { "을": ["을", "를"], "이": ["이", "가"], "은": ["은", "는"], "과": ["과", "와"] }[t];
    return bat ? p[0] : p[1];
  }
  function joN(w, t) { var c = w.charCodeAt(w.length - 1) - 0xAC00, bat = c >= 0 && c % 28 !== 0;
    if (t === "으로") return w + (bat && c % 28 !== 8 ? "으로" : "로");
    var p = { "을": ["을", "를"], "이": ["이", "가"], "은": ["은", "는"], "과": ["과", "와"] }[t]; return w + (bat ? p[0] : p[1]); }
  function retry(f) { for (var i = 0; i < 1500; i++) { var r = f(); if (r) return r; } throw new Error("문제를 만들지 못했어요"); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = ri(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function norm(h) { return String(h).replace(/\s+/g, " ").trim(); }
  function factorize(n) { var f = {}; for (var p = 2; p * p <= n; p++) while (n % p === 0) { f[p] = (f[p] || 0) + 1; n /= p; } if (n > 1) f[n] = (f[n] || 0) + 1; return f; }
  function factStr(n) { var f = factorize(n); return Object.keys(f).map(function (p) { return p + (f[p] > 1 ? sup(f[p]) : ""); }).join(" × "); }
  function hm(min) { var h = Math.floor(min / 60), m = min % 60; return (h ? h + "시간" : "") + (h && m ? " " : "") + (m ? m + "분" : ""); }

  /* ---------- 객관식 보기 만들기 ---------- */
  function key(q) { return q[0] + "/" + q[1]; }
  function nearQ(A) { // 정답 가까운 값 (실수 보기가 모자랄 때만 써요)
    var n = A[0], d = A[1], out = [];
    if (d === 1) { [1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6, 7, -7, 8, -8].forEach(function (k) { out.push(Q(n + k)); }); out.push(Q(-n)); }
    else { [1, -1, 2, -2, 3, -3].forEach(function (k) { out.push(Q(n + k, d)); }); out.push(Q(-n, d)); out.push(Q(n, d + 1)); out.push(Q(n, d - 1)); out.push(Q(n + d, d)); out.push(Q(n - d, d)); }
    return out;
  }
  // 수 보기: 정답이 t번째(0부터)에 오도록 작은 쪽 t개, 큰 쪽 4−t개를 골라요. 실수 보기(pri 0)를 되도록 살려요.
  function around(A, pool, t) {
    function dist(p) { return Math.abs(qv(p.v) - qv(A)); }
    function srt(arr) { return arr.sort(function (a, b) { return a.pri - b.pri || dist(a) - dist(b); }); }
    var less = srt(pool.filter(function (p) { return qcmp(p.v, A) < 0; })), more = srt(pool.filter(function (p) { return qcmp(p.v, A) > 0; }));
    var errN = Math.min(4, pool.filter(function (p) { return !p.pri; }).length), best = null;
    for (var k = 0; k <= 4; k++) {
      if (less.length < k || more.length < 4 - k) continue;
      var ch = less.slice(0, k).concat(more.slice(0, 4 - k)), dropped = errN - ch.filter(function (p) { return !p.pri; }).length;
      var cost = Math.abs(k - t) + 0.7 * dropped;
      if (!best || cost < best.cost) best = { cost: cost, ch: ch };
    }
    return best;
  }
  var OK = {
    nat: function (v) { return v[1] === 1 && v[0] > 0; },
    int: function (v) { return v[1] === 1; },
    pos: function (v) { return v[0] > 0; },
    digit: function (v) { return v[1] === 1 && v[0] >= 0 && v[0] <= 9; },
    nonneg: function (v) { return v[1] === 1 && v[0] >= 0; }
  };
  // o: { u: 단위(예 "개", " cm"), fmt: 값 → 글자, ok: 보기로 쓸 수 있는 값인지, near: 가까운 값 목록 함수, dec: 소수로 표시 }
  function mcNum(q, ans, errs, s, o) {
    o = o || {};
    var A = toQ(ans); if (!A) return null;
    if (o.ok && !o.ok(A)) return null;
    var fmt = o.fmt || (o.dec ? qdec : F), show = function (v) { return (o.pre || "") + fmt(v) + (o.u || ""); };
    var seen = {}, pool = [];
    seen[key(A)] = 1;
    function add(v, pri) { var x = toQ(v); if (!x) return; if (o.ok && !o.ok(x)) return; if (o.dec && qdec(x).indexOf("fr") >= 0) return; var k = key(x); if (seen[k]) return; seen[k] = 1; pool.push({ v: x, pri: pri }); }
    (errs || []).forEach(function (e) { add(e, 0); });
    (o.near ? o.near(A) : o.noNear ? [] : nearQ(A)).forEach(function (e) { add(e, 1); });
    if (pool.length < 4) return null;
    return { kind: "mc", q: q, fin: function (t) {
      var best = around(A, pool, t); if (!best) return null;
      var list = best.ch.map(function (p) { return p.v; }).concat([A]).sort(qcmp), ai = -1;
      list.forEach(function (v, i) { if (qeq(v, A)) ai = i; });
      return { ch: list.map(show), ans: ai, s: typeof s === "function" ? s(list.map(show), ai) : s };
    } };
  }
  // 글자 보기: right 정답, wrongs 그럴듯한 오답(앞쪽이 더 그럴듯함)
  function mcStr(q, right, wrongs, s, o) {
    o = o || {};
    var seen = {}, ws = []; seen[norm(right)] = 1;
    wrongs.forEach(function (w) { if (w == null) return; var k = norm(w); if (!seen[k]) { seen[k] = 1; ws.push(w); } });
    if (ws.length < 4) return null;
    return { kind: "mc", q: q, fin: function (t) {
      var pickW = shuffle(ws.slice(0, Math.max(4, Math.min(ws.length, o.top || 6)))).slice(0, 4);
      var ch = shuffle(pickW); ch.splice(t, 0, right);
      return { ch: ch, ans: t, s: typeof s === "function" ? s(ch, t) : s };
    } };
  }
  // 순서가 정해진 보기 (예: 제1사분면 ~ 제4사분면)
  function mcList(q, list, ai, s) {
    if (list.length !== 5) return null;
    return { kind: "mc", q: q, fixed: ai, fin: function () { return { ch: list.slice(), ans: ai, s: typeof s === "function" ? s(list, ai) : s }; } };
  }
  // 옳은 것 / 옳지 않은 것 고르기. 문장 {t, w}: w는 풀이(틀린 문장은 바르게 고친 것)
  function mcTF(q, mode, trues, falses, s0, o) {
    o = o || {};
    var dd = function (arr) { var seen = {}, out = []; arr.forEach(function (x) { var k = norm(x.t); if (!seen[k]) { seen[k] = 1; out.push(x); } }); return out; };
    trues = dd(trues); falses = dd(falses);
    var right, others;
    // 같은 묶음(g)의 참·거짓 문장이 함께 보기에 나오면 정답이 드러나므로, 정답과 다른 묶음에서만 고르고 묶음마다 하나씩만 써요.
    var pickOthers = function (pool) {
      var seen = {}, out = [];
      if (right.g !== undefined) seen[right.g] = 1;
      shuffle(pool).forEach(function (x) { if (out.length < 4 && (x.g === undefined || !seen[x.g])) { if (x.g !== undefined) seen[x.g] = 1; out.push(x); } });
      return out.length === 4 ? out : null;
    };
    if (mode === "옳은") { if (!trues.length) return null; right = pick(trues); others = pickOthers(falses); }
    else { if (!falses.length) return null; right = pick(falses); others = pickOthers(trues); }
    if (!others) return null;
    return { kind: "mc", q: q, fin: function (t) {
      var ch = shuffle(others); ch.splice(t, 0, right);
      var lines = [];
      ch.forEach(function (c, i) { if (o.all || (mode === "옳은" ? i !== t : i === t)) lines.push(NUMS[i] + " " + c.w); });
      return { ch: ch.map(function (c) { return c.t; }), ans: t, s: (s0 ? s0 + "<br>" : "") + lines.join("<br>"), wide: o.wide };
    } };
  }
  // <보기> ㄱ, ㄴ, ㄷ(, ㄹ) 중 옳은 것을 모두 고르기. items: [{t, ok, w}]
  function mcBogi(q, items, s0, ask) {
    var n = items.length, right = [];
    items.forEach(function (it, i) { if (it.ok) right.push(i); });
    if (!right.length || right.length === n && n > 3) return null;
    var subs = [];
    for (var mask = 1; mask < (1 << n); mask++) { var s = []; for (var i = 0; i < n; i++) if (mask & (1 << i)) s.push(i); subs.push(s); }
    function cmpS(a, b) { if (a.length !== b.length) return a.length - b.length; for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] - b[i]; return 0; }
    var rk = right.join(","), others = subs.filter(function (s) { return s.join(",") !== rk && Math.abs(s.length - right.length) <= 1 && s.length < 4; });
    if (others.length < 4) others = subs.filter(function (s) { return s.join(",") !== rk; });
    var box = '<div class="bogi"><b>보기</b>' + items.map(function (it, i) { return '<div><i>' + GA[i] + ".</i> " + it.t + "</div>"; }).join("") + "</div>";
    var lab = function (s) { return s.map(function (i) { return GA[i]; }).join(", "); };
    return { kind: "mc", q: q + (ask ? "" : "") + box, fin: function (t) {
      var best = null;
      for (var tr = 0; tr < 300; tr++) {
        var c = shuffle(others).slice(0, 4).concat([right]).sort(cmpS), ai = c.findIndex(function (s) { return s.join(",") === rk; });
        if (!best || Math.abs(ai - t) < Math.abs(best.ai - t)) best = { c: c, ai: ai };
        if (ai === t) break;
      }
      var lines = items.map(function (it, i) { return GA[i] + ". " + (it.ok ? "(○) " : "(×) ") + it.w; });
      return { ch: best.c.map(lab), ans: best.ai, s: (s0 ? s0 + "<br>" : "") + lines.join("<br>") + "<br>따라서 옳은 것은 " + lab(right) + "이에요." };
    } };
  }
  // 서술형: steps = [[채점 기준, 모범 풀이, 가중치], ...]
  function sr(q, steps, a) { return { kind: "sr", q: q, steps: steps, a: a }; }

  /* ---------- 수직선, 좌표평면 그림 (SVG) ---------- */
  // 수직선 위의 해: k 경계값, dir ">"(오른쪽) 또는 "<"(왼쪽), closed 경계 포함
  function numLine(k, dir, closed, o) {
    o = o || {};
    var lo = o.lo !== undefined ? o.lo : k - 3, hi = o.hi !== undefined ? o.hi : k + 3, W = 150, Hh = 40, x0 = 12, step = (W - 2 * x0) / (hi - lo), ay = 27, ly = 13, xs = function (v) { return x0 + (v - lo) * step; };
    var s = '<svg class="nl" viewBox="0 0 ' + W + " " + Hh + '" aria-hidden="true">';
    s += '<line x1="2" y1="' + ay + '" x2="' + (W - 2) + '" y2="' + ay + '" stroke="#222" stroke-width="1"/>';
    for (var v = lo; v <= hi; v++) {
      s += '<line x1="' + xs(v) + '" y1="' + (ay - 3) + '" x2="' + xs(v) + '" y2="' + (ay + 3) + '" stroke="#222" stroke-width="1"/>';
      if (!o.only || v === k) s += '<text x="' + xs(v) + '" y="' + (ay + 12) + '" font-size="9" text-anchor="middle" fill="#222">' + (v < 0 ? "−" + -v : v) + "</text>";
    }
    var xk = xs(k), xe = dir === ">" ? W - 4 : 4;
    s += '<line x1="' + xk + '" y1="' + ly + '" x2="' + xk + '" y2="' + ay + '" stroke="#222" stroke-width="1"/>';
    s += '<line x1="' + xk + '" y1="' + ly + '" x2="' + xe + '" y2="' + ly + '" stroke="#1f3a5f" stroke-width="2.2"/>';
    s += '<path d="M' + xe + " " + ly + (dir === ">" ? " l-6 -3.5 v7 z" : " l6 -3.5 v7 z") + '" fill="#1f3a5f"/>';
    s += '<circle cx="' + xk + '" cy="' + ly + '" r="3.6" fill="' + (closed ? "#1f3a5f" : "#fff") + '" stroke="#1f3a5f" stroke-width="1.6"/>';
    return s + "</svg>";
  }
  // 좌표평면: lines [{a, b} (y = ax + b) 또는 {x: c} (세로선)], o: {r: 범위, labels: [[x, y, 글자, 위치]], marks: 눈금 숫자 [[축, 값]], signOnly}
  function plane(lines, o) {
    o = o || {};
    var r = o.r || 6, S = 120, c = S / 2, u = (S / 2 - 10) / r, X_ = function (x) { return c + x * u; }, Y_ = function (y) { return c - y * u; };
    var s = '<svg class="pl" viewBox="0 0 ' + S + " " + S + '" aria-hidden="true">';
    s += '<line x1="4" y1="' + c + '" x2="' + (S - 4) + '" y2="' + c + '" stroke="#222" stroke-width="0.9"/><path d="M' + (S - 4) + " " + c + ' l-5 -2.6 v5.2 z" fill="#222"/>';
    s += '<line x1="' + c + '" y1="' + (S - 4) + '" x2="' + c + '" y2="4" stroke="#222" stroke-width="0.9"/><path d="M' + c + ' 4 l-2.6 5 h5.2 z" fill="#222"/>';
    s += '<text x="' + (S - 8) + '" y="' + (c + 11) + '" font-size="9" font-style="italic" fill="#222">x</text><text x="' + (c + 5) + '" y="11" font-size="9" font-style="italic" fill="#222">y</text>';
    s += '<text x="' + (c - 9) + '" y="' + (c + 10) + '" font-size="8.5" font-style="italic" fill="#222">O</text>';
    var lim = r + 0.6;
    lines.forEach(function (L) {
      var p1, p2;
      if (L.x !== undefined) { p1 = [L.x, -lim]; p2 = [L.x, lim]; }
      else if (!L.a) { p1 = [-lim, L.b]; p2 = [lim, L.b]; }
      else { // 창 안쪽 부분만
        var pts = [];
        [-lim, lim].forEach(function (x) { var y = L.a * x + L.b; if (y >= -lim - 1e-9 && y <= lim + 1e-9) pts.push([x, y]); });
        [-lim, lim].forEach(function (y) { var x = (y - L.b) / L.a; if (x > -lim && x < lim) pts.push([x, y]); });
        pts.sort(function (a, b) { return a[0] - b[0]; }); p1 = pts[0]; p2 = pts[pts.length - 1];
      }
      if (!p1 || !p2) return;
      s += '<line x1="' + X_(p1[0]) + '" y1="' + Y_(p1[1]) + '" x2="' + X_(p2[0]) + '" y2="' + Y_(p2[1]) + '" stroke="#1f3a5f" stroke-width="1.6"/>';
      if (L.name) { var lx = X_(p2[0]) - 4, ly = Y_(p2[1]) + (L.a > 0 ? 10 : -4); s += '<text x="' + Math.min(S - 10, Math.max(2, lx)) + '" y="' + Math.min(S - 3, Math.max(9, ly)) + '" font-size="8" fill="#1f3a5f" text-anchor="end">' + L.name + "</text>"; }
    });
    (o.marks || []).forEach(function (mk) { // 축 위 눈금 숫자
      var v = mk[1], t = v < 0 ? "−" + -v : String(v);
      if (mk[0] === "x") s += '<circle cx="' + X_(v) + '" cy="' + c + '" r="1.4" fill="#222"/><text x="' + X_(v) + '" y="' + (c + (mk[2] === "up" ? -4 : 11)) + '" font-size="8.5" text-anchor="middle" fill="#222">' + t + "</text>";
      else s += '<circle cx="' + c + '" cy="' + Y_(v) + '" r="1.4" fill="#222"/><text x="' + (c + (mk[2] === "left" ? -4 : 4)) + '" y="' + (Y_(v) + 3) + '" font-size="8.5" text-anchor="' + (mk[2] === "left" ? "end" : "start") + '" fill="#222">' + t + "</text>";
    });
    (o.pts || []).forEach(function (p) { // 점 [x, y, 이름]
      s += '<circle cx="' + X_(p[0]) + '" cy="' + Y_(p[1]) + '" r="1.8" fill="#222"/>';
      if (p[2]) s += '<text x="' + (X_(p[0]) + 3) + '" y="' + (Y_(p[1]) - 3) + '" font-size="8" fill="#222">' + p[2] + "</text>";
    });
    return s + "</svg>";
  }

  /* ---------- 시험지 짜기 ---------- */
  // topics: [{id, name, mc: [[함수, 난이도]], sr: [[함수, 난이도]]}], spec: {mc: 18, sr: 5}
  // 풀이에서 "x < 3 → x < 3"처럼 같은 식이 바로 다시 나오면 한 번만 써요.
  // (앞 식의 끝부분이 연산 기호 뒤에 붙어 있는 "4 − b = 2 → b = 2"는 실제 풀이 단계라 그대로 둬요.)
  function tidy(h) {
    var seg = String(h).split(" → "), out = [seg[0]];
    for (var i = 1; i < seg.length; i++) {
      var a = out[out.length - 1], b = seg[i];
      var head = b.split(/[.,]\s|\s\(|<br>/)[0], rest = b.slice(head.length), at = a.length - head.length;
      var pre = at >= 0 && a.slice(at) === head ? a.slice(0, at) : null;
      if (head.trim().length > 2 && pre !== null && (pre === "" || /(^|[:가-힣\s])\s*$/.test(pre) && !/[−+=×÷<>≤≥]\s*$/.test(pre))) {
        if (rest) out[out.length - 1] = a + rest;
        continue;
      }
      out.push(b);
    }
    return out.join(" → ");
  }
  function assemble(topics, spec) {
    spec = spec || {};
    var nMC = spec.mc === undefined ? 18 : spec.mc, nSR = spec.sr === undefined ? 5 : spec.sr, T = topics.length, seenQ = {};
    function make(gen) { // 같은 문제 두 번 안 나오게
      for (var k = 0; k < 40; k++) { var it = gen(); if (it && !seenQ[norm(it.q)]) { seenQ[norm(it.q)] = 1; return it; } }
      return null;
    }
    function choose(list, want, used) { // 난이도 want인 유형 중 아직 안 쓴 것
      var order = [want, want === 2 ? 1 : 2, want === 3 ? 2 : 3, want === 1 ? 3 : 1];
      for (var pass = 0; pass < 2; pass++) for (var i = 0; i < order.length; i++) {
        var c = shuffle(list.filter(function (g) { return g[1] === order[i] && (pass || !used[list.indexOf(g)]); }));
        if (c.length) { used[list.indexOf(c[0])] = 1; return c[0]; }
      }
      return pick(list);
    }
    var mc = [], srs = [];
    topics.forEach(function (tp, ti) {
      var n = Math.floor(nMC / T) + (ti < nMC % T ? 1 : 0), d3 = Math.round(n * 0.22), d1 = Math.round(n * 0.33), d2 = n - d3 - d1, used = {};
      var want = [].concat(Array(d1).fill(1), Array(d2).fill(2), Array(d3).fill(3));
      want.forEach(function (w) {
        for (var k = 0; k < 6; k++) {
          var g = choose(tp.mc, w, used), it = make(g[0]);
          if (it) { it.d = g[1]; it.topic = ti; it.tname = tp.name; it.gen = g[0].name; mc.push(it); return; }
        }
        throw new Error("객관식을 만들지 못했어요: " + tp.name);
      });
    });
    // 서술형: 단원을 돌아가며, 앞 3문항은 보통, 뒤 2문항은 어려움
    var srUsed = topics.map(function () { return {}; });
    for (var i = 0; i < nSR; i++) {
      var ti = i % T, tp = topics[ti], w = i >= nSR - 2 ? 3 : 2;
      for (var k = 0; k < 6; k++) {
        var g = choose(tp.sr, w, srUsed[ti]), it = make(g[0]);
        if (it) { it.d = g[1]; it.topic = ti; it.tname = tp.name; it.gen = g[0].name; srs.push(it); break; }
      }
    }
    mc.sort(function (a, b) { return a.topic - b.topic || a.d - b.d; });
    srs.sort(function (a, b) { return a.topic - b.topic || a.d - b.d; });
    // 정답 번호 고르게: 18문항이면 각 번호 3~4번, 같은 번호 세 번 연속은 피해요
    var bag = [];
    var perm = shuffle([0, 1, 2, 3, 4]); // 어느 번호가 한 번 더 나올지는 시험지마다 달라요
    for (var b = 0; b < nMC; b++) bag.push(perm[b % 5]);
    // 각 번호가 남은 개수(목표 3~4번)를 보고, 원하는 번호에 정답이 실제로 오는 보기 배치를 골라요.
    var left = [0, 0, 0, 0, 0]; bag.forEach(function (x) { left[x]++; });
    var outMC = [], prev = [-1, -1], order = mc.map(function (it, i) { return i; }), res = [];
    // 보기 수가 정해져 정답 위치를 못 바꾸는 문제(mcList)를 먼저 자리 잡아요
    order.sort(function (a, b) { return (mc[b].fixed !== undefined) - (mc[a].fixed !== undefined); });
    order.forEach(function (idx) {
      var it = mc[idx];
      var cand = [0, 1, 2, 3, 4].sort(function (a, b) { return left[b] - left[a] || ri(0, 2) - 1; });
      var best = null;
      for (var c = 0; c < cand.length; c++) {
        var t = cand[c], r = it.fin(t);
        for (var tries = 0; !r && tries < 3; tries++) r = it.fin(t);
        if (!r) continue;
        var score = left[r.ans] * 10 - (r.ans === t ? 0 : 1);
        if (!best || score > best.score) best = { r: r, score: score };
        if (r.ans === t && left[t] > 0) break;
      }
      left[best.r.ans]--;
      res[idx] = best.r;
    });
    // 같은 번호가 세 번 연속이면, 같은 단원·난이도 안에서 순서를 살짝 바꿔요
    for (var pass = 0; pass < 4; pass++) for (var z = 2; z < mc.length; z++) {
      if (res[z].ans === res[z - 1].ans && res[z].ans === res[z - 2].ans) {
        for (var y = 0; y < mc.length; y++) {
          if (y === z || mc[y].topic !== mc[z].topic || mc[y].d !== mc[z].d || res[y].ans === res[z].ans) continue;
          var tm = mc[y]; mc[y] = mc[z]; mc[z] = tm; var tr = res[y]; res[y] = res[z]; res[z] = tr; break;
        }
      }
    }
    mc.forEach(function (it, i) {
      var r = res[i];
      outMC.push({ q: it.q, ch: r.ch, ans: r.ans, s: tidy(r.s), d: it.d, topic: it.topic, tname: it.tname, gen: it.gen, wide: r.wide });
    });
    // 배점: 기본(18 + 5)은 객관식 70점(0.1점 단위), 서술형 30점(1점 단위).
    // 문항 수를 바꾸면 한 문항 무게(객관식 3.9, 서술형 6)에 맞춰 100점을 나눠요. 서술형은 한 문항에 3점 이상.
    var minS = srs.map(function (it) { return Math.max(3, it.steps.length); }), minTot = minS.reduce(function (a, b) { return a + b; }, 0);
    var mcTot = !nMC ? 0 : !nSR ? 100 : Math.min(100 - minTot, Math.round(100 * nMC * 3.9 / (nMC * 3.9 + nSR * 6))), srTot = 100 - mcTot, wM = { 1: 34, 2: 39, 3: 45 }, sumW = outMC.reduce(function (s, it) { return s + wM[it.d]; }, 0);
    outMC.forEach(function (it) { it.p10 = Math.round(wM[it.d] * mcTot * 10 / sumW); });
    var diff = mcTot * 10 - outMC.reduce(function (s, it) { return s + it.p10; }, 0);
    var byD = outMC.slice().sort(function (a, b) { return b.d - a.d; });
    for (var j = 0; diff !== 0 && byD.length; j = (j + 1) % byD.length) { var st = diff > 0 ? 1 : -1; byD[j].p10 += st; diff -= st; }
    outMC.forEach(function (it) { it.pts = it.p10 / 10; });
    var wS = { 1: 5, 2: 6, 3: 7 }, sumS = srs.reduce(function (s, it) { return s + wS[it.d]; }, 0);
    var raw = srs.map(function (it) { return wS[it.d] * srTot / sumS; }), pts = raw.map(Math.floor), left = (nSR ? srTot : 0) - pts.reduce(function (a, b) { return a + b; }, 0);
    raw.map(function (v, i) { return [v - Math.floor(v), i]; }).sort(function (a, b) { return b[0] - a[0]; }).slice(0, left).forEach(function (x) { pts[x[1]]++; });
    // 단계마다 1점 이상 주려면 문항 점수가 단계 수보다 커야 해요: 모자라면 여유 있는 문항에서 옮겨 와요
    for (var gi = 0; gi < srs.length; gi++) while (pts[gi] < srs[gi].steps.length) {
      var dn = -1; for (var gj = 0; gj < srs.length; gj++) if (pts[gj] > minS[gj] && (dn < 0 || pts[gj] - minS[gj] > pts[dn] - minS[dn])) dn = gj;
      if (dn < 0) break; pts[dn]--; pts[gi]++;
    }
    var outSR = srs.map(function (it, i) {
      var P_ = pts[i], ws = it.steps.map(function (s) { return s[2] || 1; }), tw = ws.reduce(function (a, b) { return a + b; }, 0);
      var rr = ws.map(function (w) { return w * P_ / tw; }), sp = rr.map(function (v) { return Math.max(1, Math.floor(v)); }), lf = P_ - sp.reduce(function (a, b) { return a + b; }, 0);
      var ord = rr.map(function (v, k) { return [v - Math.floor(v), k]; }).sort(function (a, b) { return b[0] - a[0]; });
      for (var z = 0; lf > 0; z = (z + 1) % ord.length) { sp[ord[z][1]]++; lf--; }
      for (var z2 = sp.length - 1; lf < 0; z2 = (z2 + sp.length - 1) % sp.length) { if (sp[z2] > 1) { sp[z2]--; lf++; } }
      return { q: it.q, a: it.a, steps: it.steps.map(function (s, k) { return { c: s[0], t: tidy(s[1]), p: sp[k] }; }), pts: P_, d: it.d, topic: it.topic, tname: it.tname, gen: it.gen };
    });
    return { mc: outMC, sr: outSR };
  }

  return {
    K: { ri: ri, nz: nz, pick: pick, num: num, poly: poly, gcd: gcd, M: M, LT: LT, GT: GT, lcm: lcm, Q: Q, qa: qa, qs: qs, qm: qm, qd: qd, qeq: qeq, qcmp: qcmp, isInt: isInt, qv: qv, toQ: toQ,
      FE: FE, F: F, P: P, pi: pi, X: X, cm: cm, sc: sc, term: term, px: px, cp: cp, lin: lin, pq: pq, dec: dec, qdec: qdec, sup: sup, bx: bx, IH: IH, FLIP: FLIP, jo: jo, joE: joE, joN: joN,
      tidy: tidy, retry: retry, shuffle: shuffle, norm: norm, factorize: factorize, factStr: factStr, hm: hm, NUMS: NUMS, GA: GA,
      mcNum: mcNum, mcStr: mcStr, mcList: mcList, mcTF: mcTF, mcBogi: mcBogi, sr: sr, OK: OK, numLine: numLine, plane: plane },
    assemble: assemble
  };
};
