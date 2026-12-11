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
    { id: "integer", grade: "중1", title: "정수의 계산" },
    { id: "lineq", grade: "중1", title: "일차방정식" },
    { id: "ineq", grade: "중2", title: "일차부등식" },
    { id: "system", grade: "중2", title: "연립방정식" },
    { id: "slope", grade: "중2", title: "일차함수의 기울기" },
    { id: "factor", grade: "중3", title: "인수분해" },
    { id: "quad", grade: "중3", title: "이차방정식" }
  ];

  /* ================= 그리기 도우미 ================= */
  var C = { navy: "#1f3a5f", navy2: "#15284a", gold: "#c49a5c", gold2: "#ecd3a0", cream: "#f6f1e6", ink: "#1b2233", muted: "#6a7082",
    grid: "#e2d9c6", axis: "#8a8f9c", red: "#b5392c", orange: "#b8742a", wine: "#9a3f5c", green: "#2c7a57", blue: "#2f6db5", sky: "#e4edf8", pink: "#f6e3e1" };
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function prog(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  function ease(x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function back(x) { var c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); }
  function txt(x, y, s, o) {
    o = o || {};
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
      txt(270, 398, "정답", { size: 24, w: 700, anchor: "middle", fill: C.navy2 }) + txt(270, 458, a, { size: 72, w: 900, anchor: "middle", fill: C.navy2 });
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
  function intro(t, S, title) {
    var p = back(prog(t, .2, 1.3)), k = S.c[1] != null ? S.c[1] : 1.6;
    var tw = Math.max(400, title.length * 40 + 60);
    var card = pop(rect(270 - tw / 2, 190, tw, 120, { r: 26, stroke: C.gold }) +
      txt(270, 240, "오늘의 개념", { size: 22, w: 500, anchor: "middle", fill: C.gold }) + txt(270, 286, title, { size: 38, w: 900, anchor: "middle", fill: C.navy2 }),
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
    var others = LIST.filter(function (u) { return u.id !== V.id; });
    document.title = "또박이 개념 영상 · " + V.title;
    var root = document.createElement("div"); root.className = "wrap";
    root.innerHTML =
      '<a class="back" href="./">‹ 개념 영상 목록</a>' +
      '<p class="eyebrow">또박이 개념 영상 · ' + esc(V.grade) + ' 수학</p><h1>' + esc(V.title) + '</h1>' +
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
      '<div class="card"><h2>다른 개념 영상</h2><div class="others">' + others.map(function (u) { return '<a href="' + u.id + '.html"><span>' + esc(u.title) + "</span><small>" + u.grade + "</small></a>"; }).join("") + "</div></div>";
    document.body.appendChild(root);
    var toastEl = document.createElement("div"); toastEl.className = "toast"; toastEl.setAttribute("role", "status"); toastEl.setAttribute("aria-live", "polite"); document.body.appendChild(toastEl);

    function sceneAt(t) { for (var i = 0; i < SC.length; i++) if (t < SC[i].b) return i; return SC.length - 1; }
    function header() {
      return '<rect x="0" y="0" width="540" height="96" fill="' + C.navy2 + '"/><rect x="0" y="96" width="540" height="3" fill="' + C.gold + '"/>' +
        txt(30, 42, "또박이 개념 영상 · " + V.grade, { size: 18, w: 500, fill: C.gold2 }) + txt(30, 76, V.title, { size: 28, w: 900, fill: "#fff" });
    }
    function subtitle(s, lt, f) {
      var lines = typeof s.sub === "function" ? s.sub(lt, s) : s.sub;
      return g('<rect x="24" y="812" width="492" height="118" rx="22" fill="' + C.navy2 + '" opacity=".94"/>' +
        txt(270, 860, esc(lines[0]), { size: 29, anchor: "middle", fill: "#fff" }) + txt(270, 904, esc(lines[1] || ""), { size: 29, anchor: "middle", fill: C.gold2 }), "", f);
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
      return bg + header() + g(s.draw(lt, s, t), "", f) + subtitle(s, lt, f) + pbar;
    }

    /* ----- 재생 ----- */
    var $ = function (id) { return document.getElementById(id); };
    var svg = $("scene"), cur = 0, playing = false, last = 0;
    var capture = /[?&]capture=1/.test(location.search);
    function fmt(x) { x = Math.floor(x); return Math.floor(x / 60) + ":" + (x % 60 < 10 ? "0" : "") + (x % 60); }
    var PLAY = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l12.5-7.5z"/></svg>', PAUSE = '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>';
    function ui() {
      $("fill").style.width = (cur / DUR * 100) + "%";
      $("time").textContent = fmt(cur) + " / " + fmt(DUR);
      $("play").innerHTML = playing ? PAUSE : PLAY;
      $("play").setAttribute("aria-label", playing ? "일시 정지" : "재생");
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
    dot: dot, frac: frac, numline: numline, check: check, mascot: mascot, quiz: quiz, intro: intro, introSfx: introSfx, quizSfx: quizSfx, steps: steps, down: down, video: video, LIST: LIST };
})();
