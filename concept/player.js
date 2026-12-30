/* 또박이 개념 영상: 공통 재생기
   각 영상 페이지는 TB.video({ id, grade, title, scenes: [...] }) 만 부르면 돼요.
   장면: { name, sub: [줄1, 줄2] 또는 function(lt, S), say: [대사…], draw: function(lt, S) }
   - sfx: function(S) { return [[시각, "pop"], …]; } 장면 안 효과음 (pop, swish, whoosh, tick, ding, sparkle, correct, wrong)
   - say: 또박이가 읽을 대사 (문장 하나씩). {text, gap} 으로 앞 대사와의 쉬는 시간(초)을 정할 수 있어요.
   - 장면 길이는 목소리 길이(voice/<id>.js 의 VOICE_DUR)에 맞춰 자동으로 정해져요.
   - draw 의 lt 는 장면 안에서 흐른 시간(초), S.c[k]·S.e[k] 는 k번째 대사가 시작·끝나는 시각, S.d 는 장면 길이. */
window.TB = (function () {
  "use strict";
  var LIST = [
    { id: "prime", grade: "중1", title: "소인수분해" },
    { id: "intq", grade: "중1", title: "정수와 유리수" },
    { id: "integer", grade: "중1", title: "정수의 계산" },
    { id: "expr", grade: "중1", title: "문자와 식" },
    { id: "lineq", grade: "중1", title: "일차방정식" },
    { id: "coord", grade: "중1", title: "좌표평면과 그래프" },
    { id: "prop", grade: "중1", title: "정비례와 반비례" },
    { id: "basic", grade: "중1", title: "기본 도형" },
    { id: "cong", grade: "중1", title: "작도와 합동" },
    { id: "plane", grade: "중1", title: "평면도형의 성질" },
    { id: "solid", grade: "중1", title: "입체도형의 성질" },
    { id: "rep", grade: "중1", title: "대푯값" },
    { id: "freq", grade: "중1", title: "자료의 정리와 해석" },
    { id: "decimal", grade: "중2", title: "유리수와 순환소수" },
    { id: "expo", grade: "중2", title: "지수법칙" },
    { id: "calc", grade: "중2", title: "식의 계산" },
    { id: "ineq", grade: "중2", title: "일차부등식" },
    { id: "system", grade: "중2", title: "연립방정식" },
    { id: "slope", grade: "중2", title: "일차함수의 기울기" },
    { id: "tri", grade: "중2", title: "삼각형의 성질" },
    { id: "para", grade: "중2", title: "사각형의 성질" },
    { id: "sim", grade: "중2", title: "도형의 닮음" },
    { id: "pyth", grade: "중2", title: "피타고라스 정리" },
    { id: "case", grade: "중2", title: "경우의 수" },
    { id: "prob", grade: "중2", title: "확률" },
    { id: "sqrt", grade: "중3", title: "제곱근" },
    { id: "mult", grade: "중3", title: "곱셈 공식" },
    { id: "factor", grade: "중3", title: "인수분해" },
    { id: "quad", grade: "중3", title: "이차방정식" },
    { id: "parab", grade: "중3", title: "이차함수의 그래프" },
    { id: "trig", grade: "중3", title: "삼각비" },
    { id: "circ", grade: "중3", title: "원의 성질" },
    { id: "disp", grade: "중3", title: "산포도와 상자그림" },
    { id: "corr", grade: "중3", title: "산점도와 상관관계" },
    /* 유형 풀이 영상 (실전 문제지의 대표 유형) */
    { id: "integer-sol", grade: "중1", title: "어떤 수를 잘못 계산했을 때", kind: "sol", of: "integer" },
    { id: "lineq-sol", grade: "중1", title: "거리·속력·시간 활용", kind: "sol", of: "lineq" },
    { id: "ineq-sol", grade: "중2", title: "최대 몇 개까지 살 수 있을까", kind: "sol", of: "ineq" },
    { id: "system-sol", grade: "중2", title: "해가 서로 같을 때 a, b 구하기", kind: "sol", of: "system" },
    { id: "slope-sol", grade: "중2", title: "그래프와 축으로 둘러싸인 넓이", kind: "sol", of: "slope" },
    { id: "factor-sol", grade: "중3", title: "완전제곱식이 되는 수", kind: "sol", of: "factor" },
    { id: "quad-sol", grade: "중3", title: "길을 낸 땅의 넓이", kind: "sol", of: "quad" },
    { id: "expr-sol", grade: "중1", title: "분수 꼴 일차식의 계산", kind: "sol", of: "expr" },
    { id: "prop-sol", grade: "중1", title: "정비례·반비례 그래프의 교점", kind: "sol", of: "prop" },
    { id: "decimal-sol", grade: "중2", title: "유한소수가 되게 하는 수", kind: "sol", of: "decimal" },
    { id: "expo-sol", grade: "중2", title: "몇 자리의 자연수일까", kind: "sol", of: "expo" },
    { id: "sqrt-sol", grade: "중3", title: "근호 안의 제곱", kind: "sol", of: "sqrt" },
    { id: "mult-sol", grade: "중3", title: "합과 곱으로 구하기", kind: "sol", of: "mult" },
    { id: "parab-sol", grade: "중3", title: "이차함수의 식 구하기", kind: "sol", of: "parab" },
    { id: "basic-sol", grade: "중1", title: "평행선 사이의 꺾인 각", kind: "sol", of: "basic" },
    { id: "cong-sol", grade: "중1", title: "삼각형이 되는 x의 값", kind: "sol", of: "cong" },
    { id: "plane-sol", grade: "중1", title: "내각과 외각의 비", kind: "sol", of: "plane" },
    { id: "solid-sol", grade: "중1", title: "속이 빈 회전체의 부피", kind: "sol", of: "solid" },
    { id: "tri-sol", grade: "중2", title: "이어진 이등변삼각형", kind: "sol", of: "tri" },
    { id: "para-sol", grade: "중2", title: "평행사변형과 각의 이등분선", kind: "sol", of: "para" },
    { id: "sim-sol", grade: "중2", title: "직각삼각형 속의 닮음", kind: "sol", of: "sim" },
    { id: "pyth-sol", grade: "중2", title: "종이접기와 피타고라스", kind: "sol", of: "pyth" },
    { id: "trig-sol", grade: "중3", title: "올려본각으로 높이 구하기", kind: "sol", of: "trig" },
    { id: "circ-sol", grade: "중3", title: "두 접선과 삼각형의 둘레", kind: "sol", of: "circ" },
    { id: "rep-sol", grade: "중1", title: "평균으로 x 구하고 중앙값 찾기", kind: "sol", of: "rep" },
    { id: "freq-sol", grade: "중1", title: "찢어진 상대도수의 분포표", kind: "sol", of: "freq" },
    { id: "case-sol", grade: "중2", title: "숫자 카드로 두 자리 수", kind: "sol", of: "case" },
    { id: "prob-sol", grade: "중2", title: "두 주사위 눈의 합의 확률", kind: "sol", of: "prob" },
    { id: "disp-sol", grade: "중3", title: "편차로 표준편차 구하기", kind: "sol", of: "disp" },
    { id: "corr-sol", grade: "중3", title: "산점도에서 두 점수의 합", kind: "sol", of: "corr" }
  ];

  /* ================= 그리기 도우미 ================= */
  var C = { navy: "#1f3a5f", navy2: "#15284a", gold: "#c49a5c", gold2: "#ecd3a0", cream: "#f6f1e6", ink: "#1b2233", muted: "#6a7082",
    grid: "#e2d9c6", axis: "#8a8f9c", red: "#b5392c", orange: "#b8742a", wine: "#9a3f5c", green: "#2c7a57", blue: "#2f6db5", sky: "#e4edf8", pink: "#f6e3e1" };
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function prog(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  function ease(x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function back(x) { var c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); }
  /* 글꼴에 없는 위첨자(⁴~⁹ 등)는 작은 글자로 올려 그려요 */
  var SUPC = "⁰¹²³⁴⁵⁶⁷⁸⁹ⁿᵐ⁺⁻", SUPN = "0123456789nm+−";
  function supFix(s) {
    return String(s).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹ⁿᵐ⁺⁻]*[⁰⁴⁵⁶⁷⁸⁹ⁿᵐ⁺⁻][⁰¹²³⁴⁵⁶⁷⁸⁹ⁿᵐ⁺⁻]*/g, function (r) {
      return '<tspan baseline-shift="super" font-size="64%">' + r.split("").map(function (c) { return SUPN[SUPC.indexOf(c)]; }).join("") + "</tspan>";
    });
  }
  function txt(x, y, s, o) {
    o = o || {}; s = supFix(s);
    return '<text x="' + x + '" y="' + y + '" font-family="Noto Sans KR, sans-serif" font-size="' + (o.size || 28) + '" font-weight="' + (o.w || 700) + '" fill="' + (o.fill || C.ink) + '"' +
      (o.anchor ? ' text-anchor="' + o.anchor + '"' : "") + (o.italic ? ' font-style="italic"' : "") + (o.op != null ? ' opacity="' + (+o.op).toFixed(3) + '"' : "") + ">" + s + "</text>";
  }
  function g(inner, tr, op) { return '<g' + (tr ? ' transform="' + tr + '"' : "") + (op != null ? ' opacity="' + (+op).toFixed(3) + '"' : "") + ">" + inner + "</g>"; }
  /* (cx, cy)를 가운데로 크기 s 배 */
  function pop(inner, cx, cy, s, op) { return g(inner, "translate(" + cx + " " + cy + ") scale(" + Math.max(0, s) + ") translate(" + (-cx) + " " + (-cy) + ")", op); }
  function rect(x, y, w, h, o) {
    o = o || {};
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (o.r != null ? o.r : 18) + '" fill="' + (o.fill || "#fff") + '"' +
      (o.stroke ? ' stroke="' + o.stroke + '" stroke-width="' + (o.sw || 3) + '"' : "") + (o.dash ? ' stroke-dasharray="' + o.dash + '"' : "") + (o.op != null ? ' opacity="' + o.op + '"' : "") + "/>";
  }
  function arrow(x1, y1, x2, y2, col, w) {
    var a = Math.atan2(y2 - y1, x2 - x1), h = 14;
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + col + '" stroke-width="' + (w || 5) + '" stroke-linecap="round"/>' +
      '<path d="M' + x2 + " " + y2 + " L" + (x2 - h * Math.cos(a - .45)) + " " + (y2 - h * Math.sin(a - .45)) + " L" + (x2 - h * Math.cos(a + .45)) + " " + (y2 - h * Math.sin(a + .45)) + 'Z" fill="' + col + '"/>';
  }
  /* 휘어진 화살표 (위로 볼록) */
  function curve(x1, y1, x2, y2, hgt, col, p) {
    var mx = (x1 + x2) / 2, my = Math.min(y1, y2) - hgt, L = Math.hypot(x2 - x1, y2 - y1) * 1.3 + hgt;
    p = p == null ? 1 : p;
    var head = p >= 1 ? arrow(x2 - (x2 - mx) * .12, y2 - (y2 - my) * .12 - 1, x2, y2, col, 4) : "";
    return '<path d="M' + x1 + " " + y1 + " Q" + mx + " " + my + " " + x2 + " " + y2 + '" fill="none" stroke="' + col + '" stroke-width="4" stroke-linecap="round" stroke-dasharray="' + L + '" stroke-dashoffset="' + (L * (1 - p)) + '"/>' + head;
  }
  /* 좌표평면: 원점(ox,oy), 한 칸 u, 범위 */
  function plane(ox, oy, u, x0, x1, y0, y1, op) {
    var s = "";
    for (var i = x0; i <= x1; i++) s += '<line x1="' + (ox + i * u) + '" y1="' + (oy - y1 * u) + '" x2="' + (ox + i * u) + '" y2="' + (oy - y0 * u) + '" stroke="' + C.grid + '" stroke-width="1.5"/>';
    for (var j = y0; j <= y1; j++) s += '<line x1="' + (ox + x0 * u) + '" y1="' + (oy - j * u) + '" x2="' + (ox + x1 * u) + '" y2="' + (oy - j * u) + '" stroke="' + C.grid + '" stroke-width="1.5"/>';
    s += arrow(ox + x0 * u - 8, oy, ox + x1 * u + 18, oy, C.axis, 2.5) + arrow(ox, oy - y0 * u + 8, ox, oy - y1 * u - 18, C.axis, 2.5);
    s += txt(ox + x1 * u + 14, oy + 30, "x", { size: 22, fill: C.muted, italic: true }) + txt(ox + 12, oy - y1 * u - 8, "y", { size: 22, fill: C.muted, italic: true }) + txt(ox - 20, oy + 26, "O", { size: 18, fill: C.muted, w: 500 });
    return g(s, "", op);
  }
  function lineOn(ox, oy, u, m, b, xa, xb, p, col, w) {
    var x1 = ox + xa * u, y1 = oy - (m * xa + b) * u, x2 = ox + xb * u, y2 = oy - (m * xb + b) * u;
    var L = Math.hypot(x2 - x1, y2 - y1);
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + col + '" stroke-width="' + (w || 6) + '" stroke-linecap="round" stroke-dasharray="' + L + '" stroke-dashoffset="' + (L * (1 - p)) + '"/>';
  }
  function dot(x, y, r, col, op) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#fff" stroke="' + col + '" stroke-width="4"' + (op != null ? ' opacity="' + op + '"' : "") + "/>"; }
  function frac(x, y, top, bot, size, col) {
    var w = Math.max(top.length, bot.length) * size * .62 + 16;
    return txt(x, y - 12, top, { size: size, anchor: "middle", fill: col || C.ink }) +
      '<line x1="' + (x - w / 2) + '" y1="' + (y) + '" x2="' + (x + w / 2) + '" y2="' + y + '" stroke="' + (col || C.ink) + '" stroke-width="3"/>' +
      txt(x, y + size + 6, bot, { size: size, anchor: "middle", fill: col || C.ink });
  }
  /* 수직선: x0..x1 정수 눈금, 가운데 cx, 한 칸 u */
  function numline(cx, y, u, x0, x1, op, labels) {
    var s = arrow(cx + (x0 - .6) * u, y, cx + (x1 + .7) * u, y, C.axis, 3);
    for (var i = x0; i <= x1; i++) {
      s += '<line x1="' + (cx + i * u) + '" y1="' + (y - 9) + '" x2="' + (cx + i * u) + '" y2="' + (y + 9) + '" stroke="' + C.axis + '" stroke-width="2.5"/>';
      if (labels !== false) s += txt(cx + i * u, y + 38, i < 0 ? "−" + (-i) : String(i), { size: 20, w: i === 0 ? 900 : 500, anchor: "middle", fill: i === 0 ? C.ink : C.muted });
    }
    return g(s, "", op);
  }
  /* 체크 표시 */
  function check(x, y, s, col, p) {
    var L = 60;
    return '<path d="M' + (x - 14 * s) + " " + y + " L" + (x - 3 * s) + " " + (y + 11 * s) + " L" + (x + 17 * s) + " " + (y - 13 * s) + '" fill="none" stroke="' + (col || C.green) + '" stroke-width="' + (6 * s) + '" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="' + L * s + '" stroke-dashoffset="' + (L * s * (1 - (p == null ? 1 : p))) + '"/>';
  }

  /* ================= 마스코트: 연필 또박이 ================= */
  function mascot(x, y, s, t, o) {
    o = o || {};
    var bob = Math.sin(t * 3.2) * 4 * (o.still ? 0 : 1);
    var blink = (t % 3.4) > 3.25 ? .12 : 1;
    var talk = o.talk ? (.35 + .65 * Math.abs(Math.sin(t * 11))) : 0;
    var wave = o.wave ? Math.sin(t * 7) * 22 : 0;
    var armR = o.point ? -62 : o.cheer ? -150 + Math.sin(t * 9) * 10 : -20 + wave;
    var armL = o.cheer ? 150 - Math.sin(t * 9) * 10 : o.think ? 140 : 18;
    var body =
      '<path d="M-14 118 v22 M14 118 v22" stroke="' + C.navy2 + '" stroke-width="7" stroke-linecap="round"/>' +
      '<ellipse cx="-17" cy="142" rx="11" ry="6" fill="' + C.navy2 + '"/><ellipse cx="17" cy="142" rx="11" ry="6" fill="' + C.navy2 + '"/>' +
      '<path d="M-44 92 L0 128 L44 92 Z" fill="#f3d9a4"/><path d="M-12 118 L0 128 L12 118 Z" fill="' + C.navy2 + '"/>' +
      '<rect x="-44" y="-58" width="88" height="152" rx="16" fill="url(#mBody)"/>' +
      '<rect x="-15" y="-58" width="30" height="152" fill="#e6bf7f" opacity=".55"/>' +
      '<rect x="-46" y="-80" width="92" height="26" rx="6" fill="#c9cdd6"/><path d="M-46 -72 h92 M-46 -62 h92" stroke="#a7adb9" stroke-width="3"/>' +
      '<rect x="-42" y="-118" width="84" height="42" rx="18" fill="#e79aa0"/>' +
      g('<ellipse cx="-17" cy="0" rx="7.5" ry="' + (10 * blink) + '" fill="' + C.ink + '"/><ellipse cx="17" cy="0" rx="7.5" ry="' + (10 * blink) + '" fill="' + C.ink + '"/>' +
        '<circle cx="-14" cy="-4" r="2.6" fill="#fff" opacity="' + (blink > .5 ? 1 : 0) + '"/><circle cx="20" cy="-4" r="2.6" fill="#fff" opacity="' + (blink > .5 ? 1 : 0) + '"/>' +
        '<ellipse cx="-30" cy="18" rx="8" ry="5" fill="#e79aa0" opacity=".7"/><ellipse cx="30" cy="18" rx="8" ry="5" fill="#e79aa0" opacity=".7"/>' +
        (talk ? '<ellipse cx="0" cy="24" rx="9" ry="' + (3 + 8 * talk) + '" fill="#7a2d33"/>' : '<path d="M-10 20 Q0 30 10 20" stroke="' + C.ink + '" stroke-width="4" fill="none" stroke-linecap="round"/>'), "translate(0 -10)") +
      g('<line x1="0" y1="0" x2="0" y2="46" stroke="' + C.navy2 + '" stroke-width="7" stroke-linecap="round"/><circle cx="0" cy="50" r="9" fill="#fbe3c4" stroke="' + C.navy2 + '" stroke-width="3"/>', "translate(44 34) rotate(" + armR + ")") +
      g('<line x1="0" y1="0" x2="0" y2="46" stroke="' + C.navy2 + '" stroke-width="7" stroke-linecap="round"/><circle cx="0" cy="50" r="9" fill="#fbe3c4" stroke="' + C.navy2 + '" stroke-width="3"/>', "translate(-44 34) rotate(" + armL + ")");
    var shadow = '<ellipse cx="' + x + '" cy="' + (y + 148 * s) + '" rx="' + (52 * s) + '" ry="' + (9 * s) + '" fill="#1b2233" opacity=".12"/>';
    return shadow + g(body, "translate(" + x + " " + (y + bob) + ") scale(" + s + ") rotate(" + (o.tilt || 0) + ")", o.op);
  }

  /* ================= 퀴즈 장면 (모든 영상 마지막) ================= */
  /* o: { qsize: 문제 글자 크기, asize: 정답 글자 크기 } — 정답이 길면 둥근 띠로 보여요 */
  function quiz(t, S, q, a, o) {
    o = o || {};
    var head = g(rect(40, 140, 460, 150, { r: 26, stroke: C.navy }) +
      txt(270, 190, "퀴즈!", { size: 26, w: 900, anchor: "middle", fill: C.gold }) + txt(270, 252, q, { size: o.qsize || 34, w: 900, anchor: "middle", fill: C.navy2 }), "", prog(t, 0, .6));
    var cd = "", s0 = S.e[0] + .15;
    [3, 2, 1].forEach(function (n, i) {
      var pp = prog(t, s0 + i, s0 + i + 1);
      if (pp > 0 && pp < 1) cd = pop('<circle cx="270" cy="420" r="70" fill="' + C.navy2 + '"/>' + txt(270, 446, String(n), { size: 76, w: 900, anchor: "middle", fill: C.gold2 }), 270, 420, 1.2 - .3 * pp, 1 - pp * .6);
    });
    var ta = S.c[1] - .1, pa = back(prog(t, ta, ta + .7)), badge;
    if (a.length <= 3) badge = '<circle cx="270" cy="420" r="92" fill="' + C.gold + '"/><circle cx="270" cy="420" r="78" fill="none" stroke="#fff" stroke-width="3" opacity=".7"/>' +
      txt(270, /[⁰⁴⁵⁶⁷⁸⁹]/.test(a) ? 390 : 398, "정답", { size: 24, w: 700, anchor: "middle", fill: C.navy2 }) + txt(270, /[⁰⁴⁵⁶⁷⁸⁹]/.test(a) ? 470 : 458, a, { size: 72, w: 900, anchor: "middle", fill: C.navy2 });
    else {
      var as = o.asize || 44, w = Math.min(500, Math.max(220, a.length * as * .56 + 70));
      badge = rect(270 - w / 2, 340, w, 160, { r: 40, fill: C.gold }) + rect(270 - w / 2 + 10, 350, w - 20, 140, { r: 32, fill: "none", stroke: "#fff", sw: 3, op: .7 }) +
        txt(270, 392, "정답", { size: 24, w: 700, anchor: "middle", fill: C.navy2 }) + txt(270, 452, a, { size: as, w: 900, anchor: "middle", fill: C.navy2 });
    }
    var ans = t > ta ? pop(badge, 270, 420, pa) : "";
    var confetti = t > ta ? Array.from({ length: 18 }, function (_, i) {
      var k = (t - ta), an = i * 20 * Math.PI / 180, r = 130 + k * 160, x = 270 + Math.cos(an) * r, y = 420 + Math.sin(an) * r * .8 + k * k * 60;
      return '<rect x="' + x + '" y="' + y + '" width="10" height="16" rx="3" fill="' + [C.gold, C.navy, C.red, C.green][i % 4] + '" transform="rotate(' + (i * 37 + k * 200) + " " + x + " " + y + ')" opacity="' + clamp(1 - k / 2.4, 0, 1) + '"/>';
    }).join("") : "";
    return head + cd + confetti + ans + mascot(270, 640, .8, t, { talk: S.talk(t), cheer: t > ta, think: t > S.e[0] && t < ta });
  }

  /* ================= 첫 장면: 인사 ================= */
  function intro(t, S, title, label) {
    var p = back(prog(t, .2, 1.3)), k = S.c[1] != null ? S.c[1] : 1.6;
    var ts = title.length > 11 ? 32 : 38, tw = Math.min(500, Math.max(400, title.length * ts * 1.02 + 60));
    var card = pop(rect(270 - tw / 2, 190, tw, 120, { r: 26, stroke: C.gold }) +
      txt(270, 240, label || "오늘의 개념", { size: 22, w: 500, anchor: "middle", fill: C.gold }) + txt(270, 286, title, { size: ts, w: 900, anchor: "middle", fill: C.navy2 }),
      270, 250, clamp(back(prog(t, k - .2, k + .6)), 0, 1.2));
    var stars = [0, 1, 2, 3].map(function (i) {
      var a = prog(t, k + .2 + i * .2, k + 1 + i * .2);
      return '<path d="M0 -12 L3 -3 L12 0 L3 3 L0 12 L-3 3 L-12 0 L-3 -3Z" fill="' + C.gold + '" transform="translate(' + [110, 430, 150, 400][i] + " " + [380, 360, 160, 170][i] + ") scale(" + (a * (1 + .2 * Math.sin(t * 5 + i))) + ')" opacity="' + a + '"/>';
    }).join("");
    return card + stars + mascot(270, 560 + (1 - p) * 420, 1.45, t, { talk: S.talk(t), wave: t > 1.2 });
  }

  /* 첫 장면·퀴즈 장면의 효과음 */
  function introSfx(S) { var k = S.c[1] != null ? S.c[1] : 1.6; return [[.15, "swish"], [k - .15, "pop"], [k + .25, "sparkle"]]; }
  function quizSfx(S) { var s0 = S.e[0] + .15, ta = S.c[1] - .1; return [[.1, "pop"], [s0, "tick"], [s0 + 1, "tick"], [s0 + 2, "tick"], [ta, "ding"], [ta + .1, "sparkle"]]; }

  /* 식을 한 줄씩 나타내기: items = [{ s, at, y, x, size, fill, w }] (at 에 나타나요) */
  function steps(t, items) {
    return items.map(function (it) {
      var p = prog(t, it.at, it.at + .5);
      if (p <= 0) return "";
      return g(txt(it.x || 270, it.y + (1 - ease(p)) * 16, it.s, { size: it.size || 34, anchor: it.anchor || "middle", fill: it.fill || C.navy2, w: it.w || 800, italic: it.italic }), "", p);
    }).join("");
  }
  /* 아래 화살표 (식과 식 사이) */
  function down(x, y, t, at, label) {
    var p = prog(t, at, at + .4);
    if (p <= 0) return "";
    return g(arrow(x, y - 14, x, y + 12, C.gold, 4) + (label ? txt(x + 18, y + 7, label, { size: 19, w: 500, fill: C.gold }) : ""), "", p);
  }


  /* ================= 더 좋은 장면을 위한 도우미 ================= */
  /* 수식 글자: "x^{2}" → 위첨자, "_{1}" → 아래첨자 (txt 안에 넣어 써요) */
  function m(s) {
    return String(s).replace(/\^\{([^}]*)\}/g, '<tspan baseline-shift="super" font-size="62%">$1</tspan>')
      .replace(/_\{([^}]*)\}/g, '<tspan baseline-shift="sub" font-size="62%">$1</tspan>');
  }
  /* 형광펜: (x, y)에서 너비 w, 높이 h 를 p(0~1) 만큼 칠해요 */
  function hl(x, y, w, h, p, col) {
    if (p <= 0) return "";
    return '<rect x="' + x + '" y="' + y + '" width="' + (w * clamp(p, 0, 1)) + '" height="' + h + '" rx="6" fill="' + (col || C.gold2) + '" opacity=".85"/>';
  }
  /* 동그라미 표시 (손으로 그린 듯) */
  function ring(cx, cy, rx, ry, p, col) {
    if (p <= 0) return "";
    var L = Math.PI * (rx + ry) * 1.1;
    return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="none" stroke="' + (col || C.red) + '" stroke-width="4" stroke-dasharray="' + L + '" stroke-dashoffset="' + (L * (1 - clamp(p, 0, 1))) + '" transform="rotate(-4 ' + cx + " " + cy + ')"/>';
  }
  /* 말풍선 (또박이 옆에 짧은 말) */
  function bubble(x, y, w, s, p, o) {
    o = o || {};
    if (p <= 0) return "";
    var h = o.h || 64;
    return pop(rect(x, y, w, h, { r: 22, fill: o.fill || "#fff", stroke: o.stroke || C.navy, sw: 3 }) +
      '<path d="M' + (x + w * (o.tail || .75)) + " " + (y + h - 2) + " l14 22 l6 -22z" + '" fill="' + (o.fill || "#fff") + '" stroke="' + (o.stroke || C.navy) + '" stroke-width="3" stroke-linejoin="round"/>' +
      '<rect x="' + (x + w * (o.tail || .75) - 2) + '" y="' + (y + h - 6) + '" width="26" height="6" fill="' + (o.fill || "#fff") + '"/>' +
      txt(x + w / 2, y + h / 2 + (o.size || 26) * .36, s, { size: o.size || 26, w: 800, anchor: "middle", fill: o.color || C.navy2 }), x + w / 2, y + h / 2, back(p));
  }
  /* 문제 카드: lines = 문제 글 줄들. 장면 처음에 나타나요 */
  function problem(t, lines, o) {
    o = o || {};
    var y = o.y || 124, lh = o.lh || 40, h = 64 + lines.length * lh, p = prog(t, o.at || 0, (o.at || 0) + .5);
    var body = lines.map(function (l, i) { return txt(56, y + 76 + i * lh, l, { size: o.size || 25, w: 500, fill: C.ink }); }).join("");
    return g(rect(30, y, 480, h, { r: 22, stroke: C.navy, sw: 3 }) + rect(30, y, 104, 40, { r: 14, fill: C.navy2 }) +
      txt(82, y + 28, o.label || "문제", { size: 20, w: 900, anchor: "middle", fill: C.gold2 }) + body, "translate(0 " + (1 - ease(p)) * 20 + ")", p);
  }
  /* 핵심 정리: items = [문장, …] 이 c[k] 에 하나씩 나타나요 */
  function summary(t, S, title, items, o) {
    o = o || {};
    var head = g(rect(40, 130, 460, 74, { r: 22, fill: C.navy2 }) + txt(270, 178, title || "핵심 정리", { size: 32, w: 900, anchor: "middle", fill: C.gold2 }), "", prog(t, 0, .5));
    var y0 = 236, gap = o.gap || 118;
    var rows = items.map(function (it, i) {
      var at = S.c[i + (o.offset != null ? o.offset : 1)] != null ? S.c[i + (o.offset != null ? o.offset : 1)] - .1 : .6 + i * .8, p = prog(t, at, at + .5);
      if (p <= 0) return "";
      var lines = Array.isArray(it) ? it : [it], y = y0 + i * gap;
      return g(rect(40, y, 460, gap - 18, { r: 20, stroke: C.gold, sw: 2.5 }) +
        '<circle cx="84" cy="' + (y + (gap - 18) / 2) + '" r="22" fill="' + C.gold + '"/>' + txt(84, y + (gap - 18) / 2 + 9, String(i + 1), { size: 26, w: 900, anchor: "middle", fill: "#fff" }) +
        lines.map(function (l, k) { return txt(122, y + (gap - 18) / 2 + 10 + (k - (lines.length - 1) / 2) * 36, m(l), { size: o.size || 25, w: 700, fill: C.navy2 }); }).join(""),
        "translate(" + (1 - ease(p)) * 30 + " 0)", p);
    }).join("");
    return head + rows + mascot(o.mx || 448, o.my || 690, .58, t, { talk: S.talk(t), point: true, tilt: -6 });
  }
  /* 자주 하는 실수: 틀린 풀이(빨간 X) → 바른 풀이(초록 O) */
  function oops(t, S, wrong, right, o) {
    o = o || {};
    var tw = o.tw != null ? o.tw : (S.c[1] != null ? S.c[1] : 1.5), tr = o.tr != null ? o.tr : (S.c[2] != null ? S.c[2] : 3);
    var tag = g(rect(150, 122, 240, 52, { r: 26, fill: C.red }) + txt(270, 157, "자주 하는 실수", { size: 24, w: 900, anchor: "middle", fill: "#fff" }), "", prog(t, 0, .5));
    function box(y, lines, col, mark, p, pm) {
      if (p <= 0) return "";
      var h = 64 + lines.length * 48;
      return g(rect(40, y, 460, h, { r: 22, fill: col === C.red ? "#fbecea" : "#e6f3ec", stroke: col, sw: 3 }) +
        lines.map(function (l, i) { return txt(80, y + 62 + i * 48, m(l), { size: o.size || 32, w: 800, fill: C.navy2, italic: o.italic !== false }); }).join("") +
        (pm > 0 ? pop(mark, 450, y + h / 2, back(pm)) : ""), "", p);
    }
    var X = '<circle cx="450" cy="0" r="30" fill="' + C.red + '"/><path d="M438 -12 L462 12 M462 -12 L438 12" stroke="#fff" stroke-width="6" stroke-linecap="round"/>';
    var O = '<circle cx="450" cy="0" r="30" fill="' + C.green + '"/><circle cx="450" cy="0" r="15" fill="none" stroke="#fff" stroke-width="6"/>';
    var yw = 200, hw = 64 + wrong.length * 48, yr = yw + hw + 34;
    return tag + box(yw, wrong, C.red, g(X, "translate(0 " + (yw + hw / 2) + ")"), prog(t, .3, .8), prog(t, tw, tw + .5)) +
      box(yr, right, C.green, g(O, "translate(0 " + (yr + (64 + right.length * 48) / 2) + ")"), prog(t, tr - .2, tr + .3), prog(t, tr + .3, tr + .8)) +
      mascot(o.mx || 450, o.my || 690, .58, t, { talk: S.talk(t), think: t < tr, cheer: t > tr + .5, tilt: -6 });
  }
  function oopsSfx(S) { var tw = S.c[1] != null ? S.c[1] : 1.5, tr = S.c[2] != null ? S.c[2] : 3; return [[.1, "pop"], [tw, "wrong"], [tr - .2, "swish"], [tr + .3, "correct"]]; }
  function summarySfx(S) { return [[.1, "pop"]].concat(S.c.slice(1).map(function (c) { return [c - .1, "pop"]; })).concat([[S.c[S.c.length - 1] + .6, "sparkle"]]); }


  /* 중괄호로 묶은 두 식: (x, y) 는 첫 식의 글자 기준선. o: { size, ca, cb (색), oa, ob (진하기) } */
  function brace(x, y, a, b, o) {
    o = o || {};
    var size = o.size || 36, y2 = y + size * 1.35, top = y - size * .95, bot = y2 + size * .3, mid = (top + bot) / 2, bx = x - 14;
    var path = '<path d="M' + bx + " " + top + " Q" + (bx - 14) + " " + top + " " + (bx - 14) + " " + (top + 16) + " L" + (bx - 14) + " " + (mid - 12) +
      " Q" + (bx - 14) + " " + mid + " " + (bx - 26) + " " + mid + " Q" + (bx - 14) + " " + mid + " " + (bx - 14) + " " + (mid + 12) +
      " L" + (bx - 14) + " " + (bot - 16) + " Q" + (bx - 14) + " " + bot + " " + bx + " " + bot + '" fill="none" stroke="' + C.navy2 + '" stroke-width="3.5" stroke-linecap="round"/>';
    return g(path + txt(x, y, m(a), { size: size, w: 800, fill: o.ca || C.navy2, italic: true, op: o.oa }) + txt(x, y2, m(b), { size: size, w: 800, fill: o.cb || C.navy2, italic: true, op: o.ob }), "", o.op);
  }


  /* 근호 √: (x, y) 글자 기준선에서 시작, inner 글자, 크기 size. 너비는 글자 수로 어림해요 */
  function sqrtS(x, y, inner, o) {
    o = o || {};
    var size = o.size || 40, col = o.fill || C.navy2, w = o.w || String(inner).replace(/<[^>]+>/g, "").length * size * .58 + 10, top = y - size * .92;
    return '<path d="M' + x + " " + (y - size * .38) + " L" + (x + size * .16) + " " + (y - size * .46) + " L" + (x + size * .36) + " " + (y + size * .1) + " L" + (x + size * .62) + " " + top + " L" + (x + size * .62 + w) + " " + top + '" fill="none" stroke="' + col + '" stroke-width="' + (size * .075) + '" stroke-linejoin="round" stroke-linecap="round"/>' +
      txt(x + size * .62 + 5, y, inner, { size: size, w: o.weight || 800, fill: col, italic: o.italic });
  }
  /* 함수 그래프 그리기: f(x) 를 xa..xb 에서 p 만큼 */
  function fnOn(ox, oy, u, f, xa, xb, p, col, w, clip) {
    var n = 80, d = "", xe = xa + (xb - xa) * clamp(p, 0, 1);
    for (var i = 0; i <= n; i++) {
      var x = xa + (xe - xa) * i / n, y = f(x);
      if (clip && (y > clip[1] || y < clip[0])) { d += ""; continue; }
      d += (d ? " L" : "M") + (ox + x * u).toFixed(1) + " " + (oy - y * u).toFixed(1);
    }
    return p > 0 && d ? '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + (w || 5) + '" stroke-linecap="round" stroke-linejoin="round"/>' : "";
  }


  /* ================= 도형 도우미 (점은 [x, y]) ================= */
  function f1(v) { return (+v).toFixed(1); }
  /* 선분 a→b 를 p 만큼 그려요. o: { col, w, dash, op } */
  function segG(a, b, p, o) {
    o = o || {}; if (p <= 0) return ""; p = clamp(p, 0, 1);
    return '<line x1="' + f1(a[0]) + '" y1="' + f1(a[1]) + '" x2="' + f1(a[0] + (b[0] - a[0]) * p) + '" y2="' + f1(a[1] + (b[1] - a[1]) * p) + '" stroke="' + (o.col || C.navy2) + '" stroke-width="' + (o.w || 4) + '" stroke-linecap="round"' +
      (o.dash ? ' stroke-dasharray="' + o.dash + '"' : "") + (o.op != null ? ' opacity="' + (+o.op).toFixed(3) + '"' : "") + "/>";
  }
  /* 다각형 둘레를 p 만큼 그리고 안을 칠해요. o: { col, w, fill, fop, open } */
  function polyG(pts, p, o) {
    o = o || {}; if (p <= 0) return "";
    var L = 0, d = "";
    pts.forEach(function (q, i) { d += (i ? " L" : "M") + f1(q[0]) + " " + f1(q[1]); if (i) L += Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]); });
    if (!o.open) { d += " Z"; L += Math.hypot(pts[0][0] - pts[pts.length - 1][0], pts[0][1] - pts[pts.length - 1][1]); }
    var fill = o.fill ? '<path d="' + d + '" fill="' + o.fill + '" opacity="' + ((o.fop != null ? o.fop : 1) * clamp((p - .6) / .4, 0, 1)).toFixed(3) + '"/>' : "";
    return fill + '<path d="' + d + '" fill="none" stroke="' + (o.col || C.navy2) + '" stroke-width="' + (o.w || 4) + '" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="' + f1(L + 2) + '" stroke-dashoffset="' + f1((L + 2) * (1 - clamp(p, 0, 1))) + '"/>';
  }
  /* 원(중심 c, 반지름 r)을 p 만큼. o: { col, w, fill, dash, start(도) } */
  function circG(c, r, p, o) {
    o = o || {}; if (p <= 0) return "";
    var L = 2 * Math.PI * r;
    return (o.fill ? '<circle cx="' + f1(c[0]) + '" cy="' + f1(c[1]) + '" r="' + f1(r) + '" fill="' + o.fill + '" opacity="' + clamp((p - .6) / .4, 0, 1).toFixed(3) + '"/>' : "") +
      '<circle cx="' + f1(c[0]) + '" cy="' + f1(c[1]) + '" r="' + f1(r) + '" fill="none" stroke="' + (o.col || C.navy2) + '" stroke-width="' + (o.w || 4) + '"' +
      (o.dash ? ' stroke-dasharray="' + o.dash + '"' : ' stroke-dasharray="' + f1(L + 2) + '" stroke-dashoffset="' + f1((L + 2) * (1 - clamp(p, 0, 1))) + '"') +
      ' transform="rotate(' + (o.start != null ? o.start : -90) + " " + f1(c[0]) + " " + f1(c[1]) + ')"/>';
  }
  /* 원 위의 점: 중심 c, 반지름 r, 각 deg (수학 방향: 0° 오른쪽, 90° 위) */
  function onC(c, r, deg) { var a = deg * Math.PI / 180; return [c[0] + r * Math.cos(a), c[1] - r * Math.sin(a)]; }
  /* 각 표시: 꼭짓점 v, 두 점 a·b 쪽 (작은 쪽 각). o: { r, col, fill, label, lr(글자 거리), size, w } */
  function angG(v, a, b, p, o) {
    o = o || {}; if (p <= 0) return "";
    var r = o.r || 34, t1 = Math.atan2(a[1] - v[1], a[0] - v[0]), t2 = Math.atan2(b[1] - v[1], b[0] - v[0]);
    var d = t2 - t1; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
    var te = t1 + d * clamp(p, 0, 1), x1 = v[0] + r * Math.cos(t1), y1 = v[1] + r * Math.sin(t1), x2 = v[0] + r * Math.cos(te), y2 = v[1] + r * Math.sin(te);
    var sw = d > 0 ? 1 : 0, col = o.col || C.red;
    var arcD = "M" + f1(x1) + " " + f1(y1) + " A" + r + " " + r + " 0 0 " + sw + " " + f1(x2) + " " + f1(y2);
    var s = (o.fill ? '<path d="M' + f1(v[0]) + " " + f1(v[1]) + " L" + arcD.slice(1) + ' Z" fill="' + o.fill + '" opacity=".55"/>' : "") +
      '<path d="' + arcD + '" fill="none" stroke="' + col + '" stroke-width="' + (o.w || 3.5) + '" stroke-linecap="round"/>';
    if (o.label && p >= 1) {
      var tm = t1 + d / 2, lr = o.lr || r + 22, sz = o.size || 24;
      s += txt(f1(v[0] + lr * Math.cos(tm)), f1(v[1] + lr * Math.sin(tm) + sz * .36), o.label, { size: sz, w: 900, anchor: "middle", fill: o.tcol || col, italic: o.italic });
    }
    return s;
  }
  /* 직각 표시 */
  function rightG(v, a, b, op, o) {
    o = o || {}; if (op <= 0) return "";
    var s = o.s || 18, ua = norm2(a, v), ub = norm2(b, v);
    var p1 = [v[0] + ua[0] * s, v[1] + ua[1] * s], p2 = [p1[0] + ub[0] * s, p1[1] + ub[1] * s], p3 = [v[0] + ub[0] * s, v[1] + ub[1] * s];
    return '<path d="M' + f1(p1[0]) + " " + f1(p1[1]) + " L" + f1(p2[0]) + " " + f1(p2[1]) + " L" + f1(p3[0]) + " " + f1(p3[1]) + '" fill="none" stroke="' + (o.col || C.navy2) + '" stroke-width="3" opacity="' + (+op).toFixed(3) + '"/>';
  }
  function norm2(a, v) { var dx = a[0] - v[0], dy = a[1] - v[1], L = Math.hypot(dx, dy) || 1; return [dx / L, dy / L]; }
  /* 같은 길이 표시 (선분 가운데 짧은 줄 n개) */
  function ticksG(a, b, n, op, o) {
    o = o || {}; if (op <= 0) return "";
    var u = norm2(b, a), nx = -u[1], ny = u[0], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, s = "", h = o.h || 10;
    for (var i = 0; i < n; i++) { var k = (i - (n - 1) / 2) * 8, cx = mx + u[0] * k, cy = my + u[1] * k; s += '<line x1="' + f1(cx - nx * h) + '" y1="' + f1(cy - ny * h) + '" x2="' + f1(cx + nx * h) + '" y2="' + f1(cy + ny * h) + '" stroke="' + (o.col || C.red) + '" stroke-width="3.5" stroke-linecap="round"/>'; }
    return g(s, "", op);
  }
  /* 평행 표시 (선분 가운데 > 모양 n개) */
  function parG(a, b, n, op, o) {
    o = o || {}; if (op <= 0) return "";
    var u = norm2(b, a), nx = -u[1], ny = u[0], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, s = "";
    for (var i = 0; i < n; i++) { var k = (i - (n - 1) / 2) * 10, cx = mx + u[0] * k, cy = my + u[1] * k;
      s += '<path d="M' + f1(cx - u[0] * 8 + nx * 8) + " " + f1(cy - u[1] * 8 + ny * 8) + " L" + f1(cx) + " " + f1(cy) + " L" + f1(cx - u[0] * 8 - nx * 8) + " " + f1(cy - u[1] * 8 - ny * 8) + '" fill="none" stroke="' + (o.col || C.blue) + '" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>'; }
    return g(s, "", op);
  }
  /* 점 이름 (점 v 에서 dx, dy 만큼). o: { size, col, dot } */
  function labG(v, s, dx, dy, op, o) {
    o = o || {}; if (op <= 0) return "";
    return g((o.dot ? '<circle cx="' + f1(v[0]) + '" cy="' + f1(v[1]) + '" r="' + (o.dot === true ? 5.5 : o.dot) + '" fill="' + (o.col || C.navy2) + '"/>' : "") +
      txt(f1(v[0] + dx), f1(v[1] + dy + (o.size || 26) * .36), s, { size: o.size || 26, w: o.w || 800, anchor: "middle", fill: o.col || C.navy2, italic: o.italic }), "", op);
  }
  /* 선분 옆 글자 (선분 a-b 가운데에서 바깥쪽으로 off 만큼; 바깥 = away 점의 반대쪽) */
  function sideG(a, b, s, op, o) {
    o = o || {}; if (op <= 0) return "";
    var u = norm2(b, a), nx = -u[1], ny = u[0], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, off = o.off || 26;
    if (o.away && ((o.away[0] - mx) * nx + (o.away[1] - my) * ny) > 0) { nx = -nx; ny = -ny; }
    return g(txt(f1(mx + nx * off), f1(my + ny * off + (o.size || 24) * .36), s, { size: o.size || 24, w: 900, anchor: "middle", fill: o.col || C.blue }), "", op);
  }
  /* 두 점 사이를 t 비율로 */
  function lerpP(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }

  /* ================= 영상 ================= */
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function plain(s) { return String(s).replace(/<[^>]+>/g, ""); }

  function video(V) {
    var SC = V.scenes, VD = window.VOICE_DUR || {};
    /* ----- 시간표: 대사 길이로 장면 길이 정하기 ----- */
    var T = 0, LINES = [];
    SC.forEach(function (s, i) {
      s.a = T;
      var x = s.lead != null ? s.lead : .6, c = [], e = [];
      s.say = (s.say || []).map(function (it, k) {
        if (typeof it === "string") it = { text: it };
        if (k > 0) x += it.gap != null ? it.gap : .35;
        var key = i + "-" + k, d = VD[key] || it.text.replace(/[\s,.!?]/g, "").length * .14 + .4;
        c.push(x); e.push(x + d); LINES.push({ key: key, text: it.text, start: +(T + x).toFixed(3), dur: d });
        x += d;
        return it;
      });
      s.c = c; s.e = e; s.d = Math.max(s.min || 0, x + (s.tail != null ? s.tail : 1.0)); s.b = T + s.d; T = s.b;
      s.talk = function (lt) { for (var k = 0; k < c.length; k++) if (lt >= c[k] && lt < e[k] - .1) return true; return false; };
    });
    var DUR = +T.toFixed(3);
    /* 효과음 시각표: 장면이 바뀔 때 '휙' + 장면마다 정한 소리 */
    var SFX = [];
    SC.forEach(function (s, i) {
      if (i > 0) SFX.push({ t: s.a, s: "whoosh" });
      (typeof s.sfx === "function" ? s.sfx(s) : s.sfx || []).forEach(function (e) {
        if (e && e[0] >= 0 && e[0] < s.d) SFX.push({ t: +(s.a + e[0]).toFixed(3), s: e[1] });
      });
    });

    /* ----- 화면 만들기 ----- */
    var others = LIST.filter(function (u) { return u.id !== V.id && !!u.kind === !!V.kind; });
    var pair = LIST.filter(function (u) { return V.kind === "sol" ? u.id === V.of : u.of === V.id; })[0];
    document.title = (V.kind === "sol" ? "또박이 유형 풀이 · " : "또박이 개념 영상 · ") + V.title;
    var root = document.createElement("div"); root.className = "wrap";
    root.innerHTML =
      '<a class="back" href="./">‹ 개념 영상 목록</a>' +
      '<p class="eyebrow">' + (V.kind === "sol" ? "또박이 유형 풀이" : "또박이 개념 영상") + ' · ' + esc(V.grade) + ' 수학</p><h1>' + esc(V.title) + '</h1>' +
      '<div class="stage" id="stage"><svg id="scene" viewBox="0 0 540 960" role="img" aria-label="또박이가 ' + esc(V.title) + '을(를) 설명하는 애니메이션"></svg>' +
      '<button class="bigplay" id="bigplay" aria-label="재생"><span><svg viewBox="0 0 24 24" fill="#15284a"><path d="M7 4.5v15l12.5-7.5z"/></svg></span></button></div>' +
      '<div class="controls"><button class="ctl" id="play" aria-label="재생"></button>' +
      '<div class="bar" id="bar" role="slider" aria-label="재생 위치" aria-valuemin="0" aria-valuemax="100" tabindex="0"><i id="fill"></i></div>' +
      '<span class="time" id="time"></span><button class="ctl speed" id="speed" aria-label="재생 속도 1배"></button><button class="ctl" id="voice" aria-label="소리 끄기" aria-pressed="true"></button></div>' +
      '<div class="scenes" id="scenes"></div>' +
      '<div class="card"><h2>영상 파일 · 링크 보내기</h2><p>학생에게는 이 페이지 링크를, 블로그·인스타 쇼츠에는 영상 파일(mp4)을 올리면 돼요. ' +
      '<b>또박이 목소리와 배경음악·효과음이 영상 파일과 이 페이지 모두에 들어 있어요</b> (오른쪽 스피커 버튼으로 소리를 끄면 자막만 봐요).</p>' +
      '<div class="btns"><a class="btn" href="' + V.id + '.mp4" download="또박이-' + esc(V.title.replace(/\s+/g, "-")) + '.mp4">영상 파일 받기</a><button class="btn ghost" id="share">링크 보내기</button></div></div>' +
      '<div class="card"><h2>자막 대본</h2><ol class="script">' + SC.map(function (s) { return "<li>" + esc(plain(Array.isArray(s.sub) ? s.sub.join(" ") : s.script || "")) + "</li>"; }).join("") + "</ol></div>" +
      (pair ? '<div class="card"><h2>' + (V.kind === "sol" ? "먼저 개념부터 볼까요?" : "개념을 봤으면, 문제 풀이도!") + '</h2><div class="others"><a href="' + pair.id + '.html"><span>' + esc(pair.title) + "</span><small>" + (pair.kind === "sol" ? "유형 풀이" : "개념 영상") + "</small></a></div></div>" : "") +
      '<div class="card"><h2>' + (V.kind === "sol" ? "다른 유형 풀이" : "다른 개념 영상") + '</h2><div class="others">' + others.map(function (u) { return '<a href="' + u.id + '.html"><span>' + esc(u.title) + "</span><small>" + u.grade + "</small></a>"; }).join("") + "</div></div>";
    document.body.appendChild(root);
    var toastEl = document.createElement("div"); toastEl.className = "toast"; toastEl.setAttribute("role", "status"); toastEl.setAttribute("aria-live", "polite"); document.body.appendChild(toastEl);

    function sceneAt(t) { for (var i = 0; i < SC.length; i++) if (t < SC[i].b) return i; return SC.length - 1; }
    var SOL = V.kind === "sol", KIND = SOL ? "또박이 유형 풀이" : "또박이 개념 영상";
    function header(i) {
      var n = SC.length, dots = "", dx = 16, x0 = 510 - (n - 1) * dx;
      for (var k = 0; k < n; k++) dots += '<circle cx="' + (x0 + k * dx) + '" cy="72" r="' + (k === i ? 5.5 : 4) + '" fill="' + (k === i ? C.gold : k < i ? C.gold2 : "#3a4d6e") + '"/>';
      var tsize = V.title.length > 12 ? 24 : 28;
      return '<rect x="0" y="0" width="540" height="96" fill="' + C.navy2 + '"/><rect x="0" y="96" width="540" height="3" fill="' + C.gold + '"/>' +
        txt(30, 42, KIND + " · " + V.grade, { size: 18, w: 500, fill: C.gold2 }) + txt(30, 78, esc(V.title), { size: tsize, w: 900, fill: "#fff" }) +
        txt(510, 42, esc(SC[i].name), { size: 17, w: 700, anchor: "end", fill: "#c9d3e6" }) + dots;
    }
    /* 자막 글자 크기: 한 줄이 자막 상자(약 456px)에 들어가도록 줄여요 */
    function fit(line) {
      var w = 0; String(line).split("").forEach(function (ch) { w += /[\u3131-\uD79D□○]/.test(ch) ? 1 : ch === " " ? .3 : .58; });
      return Math.max(20, Math.min(29, Math.floor(456 / Math.max(w, 1))));
    }
    function subtitle(s, lt, f) {
      var lines = typeof s.sub === "function" ? s.sub(lt, s) : s.sub;
      return g('<rect x="24" y="812" width="492" height="118" rx="22" fill="' + C.navy2 + '" opacity=".94"/>' +
        txt(270, 860, esc(lines[0]), { size: fit(lines[0]), anchor: "middle", fill: "#fff" }) + txt(270, 904, esc(lines[1] || ""), { size: fit(lines[1] || ""), anchor: "middle", fill: C.gold2 }), "", f);
    }
    function frame(t) {
      t = clamp(t, 0, DUR - .001);
      var i = sceneAt(t), s = SC[i], lt = t - s.a;
      var f = Math.min(prog(lt, 0, .45), 1 - prog(lt, s.d - .35, s.d));
      var bg = '<defs><linearGradient id="bgG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbf7ee"/><stop offset="1" stop-color="#efe6d2"/></linearGradient>' +
        '<linearGradient id="mBody" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f0cf8f"/><stop offset=".5" stop-color="#f6dca8"/><stop offset="1" stop-color="#d9ad62"/></linearGradient></defs>' +
        '<rect width="540" height="960" fill="url(#bgG)"/>' +
        '<circle cx="470" cy="760" r="180" fill="' + C.gold + '" opacity=".07"/><circle cx="60" cy="300" r="120" fill="' + C.navy + '" opacity=".04"/>';
      var pbar = '<rect x="0" y="952" width="540" height="8" fill="#e2d9c6"/><rect x="0" y="952" width="' + (540 * t / DUR) + '" height="8" fill="' + C.gold + '"/>';
      return bg + header(i) + g(s.draw(lt, s, t), "", f) + subtitle(s, lt, f) + pbar;
    }

    /* ----- 재생 ----- */
    var $ = function (id) { return document.getElementById(id); };
    var svg = $("scene"), cur = 0, playing = false, last = 0, shownPlaying = null;
    var capture = /[?&]capture=1/.test(location.search);
    function fmt(x) { x = Math.floor(x); return Math.floor(x / 60) + ":" + (x % 60 < 10 ? "0" : "") + (x % 60); }
    var PLAY = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l12.5-7.5z"/></svg>', PAUSE = '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>';
    function ui() {
      $("fill").style.width = (cur / DUR * 100) + "%";
      $("time").textContent = fmt(cur) + " / " + fmt(DUR);
      /* 재생/정지 모양은 바뀔 때만 다시 그려요. 매 순간 다시 그리면 아이폰에서 누른 버튼이 사라진 것으로 여겨 정지가 안 눌려요 */
      if (shownPlaying !== playing) { shownPlaying = playing; $("play").innerHTML = playing ? PAUSE : PLAY; $("play").setAttribute("aria-label", playing ? "일시 정지" : "재생"); }
      $("bigplay").hidden = playing || cur > 0;
      var idx = sceneAt(cur);
      Array.prototype.forEach.call(document.querySelectorAll("#scenes button"), function (b, i) { b.setAttribute("aria-current", String(i === idx)); });
    }
    function render(t) { cur = t; svg.innerHTML = frame(t); ui(); }

    /* 소리: 미리 만들어 둔 voice/<id>.mp3 (목소리 + 배경음악 + 효과음) 를 화면과 같은 시각에 맞춰 틀어요 */
    var RATES = [1, 1.25, 1.5, 0.75], rate = 1;
    try { var r0 = parseFloat(localStorage.getItem("concept-rate")); if (RATES.indexOf(r0) >= 0) rate = r0; } catch (e) {}
    var audio = null, voiceOn = true;
    try { voiceOn = localStorage.getItem("concept-voice") !== "off"; } catch (e) {}
    if (!capture) {
      audio = new Audio("voice/" + V.id + ".mp3"); audio.preload = "auto"; audio.muted = !voiceOn;
      setRate(audio);
      audio.addEventListener("error", function () { audio = null; });
    }
    function audioClock() { return audio && !audio.paused && !audio.ended && audio.readyState > 2; }
    function audioSeek(t) {
      if (!audio) return;
      try { if (Math.abs(audio.currentTime - t) > .08) audio.currentTime = t; } catch (e) {}
    }
    function audioPlay() {
      if (!audio) return;
      audioSeek(cur);
      if (audio.duration && cur >= audio.duration - .05) return;
      var p = audio.play(); if (p && p.catch) p.catch(function () {});
    }
    /* 재생 속도: 버튼을 누를 때마다 1배 → 1.25배 → 1.5배 → 0.75배 순서로 바뀌어요 (목소리 높이는 그대로) */
    function setRate(a) { if (!a) return; a.playbackRate = rate; a.defaultPlaybackRate = rate; try { a.preservesPitch = true; a.webkitPreservesPitch = true; } catch (e) {} }
    function speedUi() { var b = $("speed"); b.textContent = (rate === 1 ? "1" : String(rate)) + "×"; b.setAttribute("aria-label", "재생 속도 " + rate + "배"); b.setAttribute("aria-pressed", String(rate !== 1)); }
    $("speed").addEventListener("click", function (e) {
      e.stopPropagation();
      rate = RATES[(RATES.indexOf(rate) + 1) % RATES.length];
      try { localStorage.setItem("concept-rate", String(rate)); } catch (er) {}
      setRate(audio); speedUi(); toast(rate === 1 ? "보통 속도로 봐요" : rate > 1 ? rate + "배 빠르게 봐요" : rate + "배 천천히 봐요");
    });
    var SPK_ON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
    var SPK_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M17 9l5 6M22 9l-5 6"/></svg>';
    function voiceUi() { var b = $("voice"); b.innerHTML = voiceOn ? SPK_ON : SPK_OFF; b.setAttribute("aria-pressed", String(voiceOn)); b.setAttribute("aria-label", voiceOn ? "소리 끄기" : "소리 켜기"); }
    $("voice").addEventListener("click", function () {
      voiceOn = !voiceOn; try { localStorage.setItem("concept-voice", voiceOn ? "on" : "off"); } catch (e) {}
      if (audio) audio.muted = !voiceOn;
      voiceUi(); toast(voiceOn ? "소리를 켰어요" : "소리를 껐어요 (자막만)");
    });

    function loop(ts) {
      if (!playing) return;
      if (audioClock()) cur = audio.currentTime;
      else if (last) cur += Math.min(.1, (ts - last) / 1000) * rate;
      last = ts;
      if (cur >= DUR) { cur = DUR - .001; playing = false; if (audio) audio.pause(); render(cur); return; }
      render(cur); requestAnimationFrame(loop);
    }
    function play() {
      if (cur >= DUR - .05) cur = 0;
      playing = true; last = 0; audioPlay(); requestAnimationFrame(loop); ui();
    }
    function pause() { playing = false; if (audio) audio.pause(); ui(); }
    function seek(t) { render(clamp(t, 0, DUR - .01)); audioSeek(cur); if (playing) audioPlay(); }
    $("play").addEventListener("click", function () { playing ? pause() : play(); });
    $("bigplay").addEventListener("click", function (e) { e.stopPropagation(); play(); });
    $("stage").addEventListener("click", function (e) { if (e.target.closest("#bigplay")) return; playing ? pause() : play(); });
    $("bar").addEventListener("click", function (e) { var r = $("bar").getBoundingClientRect(); seek((e.clientX - r.left) / r.width * DUR); });
    $("bar").addEventListener("keydown", function (e) { if (e.key === "ArrowRight") seek(cur + 2); if (e.key === "ArrowLeft") seek(cur - 2); });
    $("scenes").innerHTML = SC.map(function (s, i) { return '<button data-i="' + i + '">' + (i + 1) + ". " + esc(s.name) + "</button>"; }).join("");
    $("scenes").addEventListener("click", function (e) { var b = e.target.closest("[data-i]"); if (!b) return; seek(SC[+b.dataset.i].a + .01); if (!playing) play(); });
    var tt; function toast(m) { toastEl.textContent = m; toastEl.classList.add("on"); clearTimeout(tt); tt = setTimeout(function () { toastEl.classList.remove("on"); }, 2000); }
    $("share").addEventListener("click", function () {
      var url = location.href.split("?")[0].split("#")[0], data = { title: "또박이 개념 영상: " + V.title, text: Math.round(DUR) + "초 개념 영상이에요. 보고 숙제해 보세요!", url: url };
      if (navigator.share) navigator.share(data).catch(function () {});
      else if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { toast("링크를 복사했어요"); });
    });

    /* 영상 파일 만들기용 */
    window.renderAt = function (t) { render(t); };
    window.DURATION = DUR;
    window.VOICE_LINES = LINES;
    window.SFX_EVENTS = SFX;
    window.VIDEO_ID = V.id;
    if (capture) document.body.classList.add("capture");
    voiceUi(); speedUi();
    render(0);
    // 재생 전 표지: 또박이가 나온 장면 (재생은 처음부터)
    var coverT = V.cover != null ? V.cover : Math.min(SC[0].d - .4, SC[0].c[1] != null ? SC[0].c[1] + 1.2 : 3.2);
    window.COVER_T = coverT;
    if (!capture) svg.innerHTML = frame(coverT);
  }

  return { C: C, clamp: clamp, prog: prog, ease: ease, back: back, txt: txt, g: g, pop: pop, rect: rect, arrow: arrow, curve: curve, plane: plane, lineOn: lineOn,
    dot: dot, frac: frac, numline: numline, check: check, mascot: mascot, quiz: quiz, intro: intro, introSfx: introSfx, quizSfx: quizSfx, steps: steps, down: down, video: video, LIST: LIST,
    m: m, hl: hl, ring: ring, bubble: bubble, problem: problem, summary: summary, oops: oops, oopsSfx: oopsSfx, summarySfx: summarySfx, brace: brace, sqrt: sqrtS, fnOn: fnOn,
    seg: segG, poly: polyG, circ: circG, onC: onC, ang: angG, right: rightG, ticks: ticksG, par: parG, lab: labG, side: sideG, lerp: lerpP };
})();
