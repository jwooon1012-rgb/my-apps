/* 도형 그림 도우미 (문제지·모의고사 함께 씀)
   - 좌표는 수학처럼 y가 위로 커져요. 그림은 마지막에 한 번에 크기를 맞춰 그려요.
   - 각도는 실제 크기대로 그려요. 검산기가 그림 속 좌표(data-p)로 각을 직접 재어 정답과 비교해요.
   - 글자 크기는 그림 크기와 관계없이 같아요. */
window.makeGeo = function () {
  "use strict";
  var D2R = Math.PI / 180;
  function P(x, y) { return [x, y]; }
  function add(a, b) { return [a[0] + b[0], a[1] + b[1]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1]]; }
  function mul(a, k) { return [a[0] * k, a[1] * k]; }
  function len(a) { return Math.sqrt(a[0] * a[0] + a[1] * a[1]); }
  function dist(a, b) { return len(sub(a, b)); }
  function unit(a) { var l = len(a) || 1; return [a[0] / l, a[1] / l]; }
  function lerp(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
  function dir(deg) { return [Math.cos(deg * D2R), Math.sin(deg * D2R)]; }
  function polar(c, r, deg) { return add(c, mul(dir(deg), r)); }
  function heading(a, b) { var d = sub(b, a); return Math.atan2(d[1], d[0]) / D2R; }
  function angDeg(p, v, q) { // 꼭짓점 v에서 두 반직선이 이루는 각 (0~180)
    var a = unit(sub(p, v)), b = unit(sub(q, v)), c = Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1]));
    return Math.acos(c) / D2R;
  }
  function inter(a1, a2, b1, b2) { // 두 직선의 교점
    var d = (a1[0] - a2[0]) * (b1[1] - b2[1]) - (a1[1] - a2[1]) * (b1[0] - b2[0]);
    if (Math.abs(d) < 1e-12) return null;
    var t = ((a1[0] - b1[0]) * (b1[1] - b2[1]) - (a1[1] - b1[1]) * (b1[0] - b2[0])) / d;
    return lerp(a1, a2, t);
  }
  function centroid(ps) { var s = [0, 0]; ps.forEach(function (p) { s = add(s, p); }); return mul(s, 1 / ps.length); }
  function r4(v) { return Math.round(v * 1e4) / 1e4; }
  function pp(ps) { return ps.map(function (p) { return r4(p[0]) + "," + r4(p[1]); }).join(" "); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  // 라벨 글자: 낱자 영문(x, a, l 등)은 기울여 써요. "cm"처럼 두 글자 이상은 그대로.
  function lab(s) {
    if (/^[\d.]+ m$/.test(s)) return esc(s); // 단위 m는 기울이지 않아요
    return esc(s).replace(/(^|[^A-Za-z])([a-z])(?![A-Za-z])/g, function (m, pre, ch) { return pre + '<tspan font-style="italic">' + ch + "</tspan>"; });
  }
  function textW(s, fs) { // 대략적인 글자 폭
    var w = 0; String(s).replace(/<[^>]+>/g, "").split("").forEach(function (ch) { w += /[가-힣]/.test(ch) ? 1 : /[°·]/.test(ch) ? 0.4 : /[0-9a-zA-Z]/.test(ch) ? 0.58 : 0.5; });
    return w * fs;
  }

  /* 그림 한 장 */
  function fig(o) {
    o = o || {};
    var cmds = [], geo = [], all = []; // geo: 크기를 맞출 때 쓰는 점
    function g(p) { geo.push(p); all.push(p); return p; }
    var F = {
      // 선분 (o.dash 점선, o.ext [앞, 뒤] 화면 단위만큼 늘이기, o.w 굵기)
      seg: function (a, b, so) { so = so || {}; g(a); g(b); cmds.push(["seg", a, b, so]); return F; },
      poly: function (ps, so) { so = so || {}; ps.forEach(g); cmds.push(["poly", ps, so]); return F; },
      circle: function (c, r, so) { so = so || {}; g([c[0] - r, c[1] - r]); g([c[0] + r, c[1] + r]); cmds.push(["circle", c, r, so]); return F; },
      // 호 (a1 → a2 시계 반대 방향, 도)
      arc: function (c, r, a1, a2, so) { so = so || {}; for (var t = 0; t <= 8; t++) g(polar(c, r, a1 + (a2 - a1) * t / 8)); cmds.push(["arc", c, r, a1, a2, so]); return F; },
      sector: function (c, r, a1, a2, so) { so = so || {}; g(c); for (var t = 0; t <= 8; t++) g(polar(c, r, a1 + (a2 - a1) * t / 8)); cmds.push(["sector", c, r, a1, a2, so]); return F; },
      ellipse: function (c, rx, ry, so) { so = so || {}; g([c[0] - rx, c[1] - ry]); g([c[0] + rx, c[1] + ry]); cmds.push(["ellipse", c, rx, ry, so]); return F; },
      dot: function (p, so) { g(p); cmds.push(["dot", p, so || {}]); return F; },
      // 점 이름: so.dir 방향(도) 또는 so.from 점의 반대쪽, 없으면 그림 가운데의 반대쪽
      name: function (p, s, so) { all.push(p); cmds.push(["name", p, s, so || {}]); return F; },
      // 각 표시: 꼭짓점 v, 반직선 v→p, v→q 사이 (작은 쪽). so.right 직각 표시, so.n 호 개수, so.r 반지름, so.out 라벨을 호 바깥쪽 멀리
      ang: function (p, v, q, s, so) { all.push(v); cmds.push(["ang", p, v, q, s, so || {}]); return F; },
      // 변 길이 라벨: so.away 점의 반대쪽(기본은 그림 가운데의 반대쪽)
      side: function (a, b, s, so) { cmds.push(["side", a, b, s, so || {}]); return F; },
      tick: function (a, b, n) { cmds.push(["tick", a, b, n || 1]); return F; },
      par: function (a, b, n, t) { cmds.push(["par", a, b, n || 1, t === undefined ? 0.5 : t]); return F; },
      text: function (p, s, so) { all.push(p); cmds.push(["text", p, s, so || {}]); return F; },
      render: render
    };
    function render(ro) {
      ro = Object.assign({}, o, ro || {});
      var W = (ro.w || 100) * 1.45, Hm = (ro.h || 64) * 1.45, FS = ro.fs ? ro.fs * 1.08 : 8, pad = 4;
      var mnx = Infinity, mny = Infinity, mxx = -Infinity, mxy = -Infinity;
      geo.forEach(function (p) { mnx = Math.min(mnx, p[0]); mxx = Math.max(mxx, p[0]); mny = Math.min(mny, p[1]); mxy = Math.max(mxy, p[1]); });
      var bw = mxx - mnx || 1, bh = mxy - mny || 1, s = Math.min(W / bw, Hm / bh);
      function T(p) { return [(p[0] - mnx) * s, (mxy - p[1]) * s]; } // 화면 좌표 (y 아래로)
      var cen = T(centroid(geo)), out = [], box = [0, 0, bw * s, bh * s];
      function grow(x, y) { box[0] = Math.min(box[0], x); box[1] = Math.min(box[1], y); box[2] = Math.max(box[2], x); box[3] = Math.max(box[3], y); }
      function f(v) { return Math.round(v * 100) / 100; }
      function stroke(so, dw) { return ' stroke="' + (so.col || "#222") + '" stroke-width="' + (so.w || dw || 1) + '"' + (so.dash ? ' stroke-dasharray="3 2.2"' : "") + ' fill="none"'; }
      var boxes = [];
      function hits(x, y, s) { // 이미 놓인 글자와 겹치는지
        var tw = textW(s, FS), b = [x - tw / 2 - 0.8, y - FS * 0.75 - 0.8, x + tw / 2 + 0.8, y + FS * 0.3 + 0.8];
        return boxes.some(function (o) { return b[0] < o[2] && o[0] < b[2] && b[1] < o[3] && o[1] < b[3]; });
      }
      function label(x, y, s, cls, extra, anchor) {
        var tw = textW(s, FS); anchor = anchor || "middle";
        var x0 = anchor === "middle" ? x - tw / 2 : anchor === "end" ? x - tw : x;
        grow(x0, y - FS * 0.75); grow(x0 + tw, y + FS * 0.3); boxes.push([x0, y - FS * 0.75, x0 + tw, y + FS * 0.3]);
        out.push('<text class="' + cls + '"' + (extra || "") + ' x="' + f(x) + '" y="' + f(y + FS * 0.33) + '" font-size="' + FS + '" text-anchor="' + anchor + '" fill="#111" stroke="#fff" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke">' + lab(s) + "</text>");
      }
      // 각 표시는 맨 나중에: 다른 글자 자리를 보고 겹치지 않게 놓아요
      cmds.filter(function (c) { return c[0] !== "ang"; }).concat(cmds.filter(function (c) { return c[0] === "ang"; })).forEach(function (c) {
        var k = c[0];
        if (k === "seg") {
          var a = T(c[1]), b = T(c[2]), so = c[3], u = unit(sub(b, a));
          if (so.ext) { a = sub(a, mul(u, so.ext[0])); b = add(b, mul(u, so.ext[1])); }
          grow(a[0], a[1]); grow(b[0], b[1]);
          out.push('<line x1="' + f(a[0]) + '" y1="' + f(a[1]) + '" x2="' + f(b[0]) + '" y2="' + f(b[1]) + '"' + stroke(so) + "/>");
          if (so.arrow) { var h = mul(u, -5), nrm = [-u[1] * 2.4, u[0] * 2.4]; out.push('<path d="M' + f(b[0]) + " " + f(b[1]) + " l" + f(h[0] + nrm[0]) + " " + f(h[1] + nrm[1]) + " l" + f(-2 * nrm[0]) + " " + f(-2 * nrm[1]) + ' z" fill="#222"/>'); }
          if (so.lab) label(b[0] + u[0] * 5, b[1] + u[1] * 5 + 1, so.lab, "gl");
        } else if (k === "poly") {
          var so2 = c[2], pts = c[1].map(T);
          out.push('<polygon points="' + pts.map(function (p) { return f(p[0]) + "," + f(p[1]); }).join(" ") + '" stroke="' + (so2.stroke === false ? "none" : so2.col || "#222") + '" stroke-width="' + (so2.w || 1) + '"' + (so2.dash ? ' stroke-dasharray="3 2.2"' : "") + ' fill="' + (so2.fill || "none") + '"/>');
        } else if (k === "circle") {
          var cc = T(c[1]);
          out.push('<circle cx="' + f(cc[0]) + '" cy="' + f(cc[1]) + '" r="' + f(c[2] * s) + '"' + stroke(c[3]).replace('fill="none"', 'fill="' + (c[3].fill || "none") + '"') + "/>");
        } else if (k === "arc" || k === "sector") {
          var c0 = c[1], r = c[2], a1 = c[3], a2 = c[4], so3 = c[5], p1 = T(polar(c0, r, a1)), p2 = T(polar(c0, r, a2)), large = Math.abs(a2 - a1) > 180 ? 1 : 0, sweep = a2 > a1 ? 0 : 1;
          var d = "M" + f(p1[0]) + " " + f(p1[1]) + " A" + f(r * s) + " " + f(r * s) + " 0 " + large + " " + sweep + " " + f(p2[0]) + " " + f(p2[1]);
          if (k === "sector") { var cs = T(c0); d = "M" + f(cs[0]) + " " + f(cs[1]) + " L" + d.slice(1) + " Z"; }
          out.push('<path d="' + d + '"' + (k === "sector" ? ' stroke="' + (so3.stroke === false ? "none" : "#222") + '" stroke-width="' + (so3.w || 1) + '" fill="' + (so3.fill || "none") + '"' : stroke(so3)) + "/>");
        } else if (k === "ellipse") {
          var ce = T(c[1]), so4 = c[4], rx = c[2] * s, ry = c[3] * s;
          if (so4.half) { // "front" 아래쪽 반(실선), "back" 위쪽 반(점선)
            var y0 = so4.half === "front" ? 1 : 0;
            out.push('<path d="M' + f(ce[0] - rx) + " " + f(ce[1]) + " A" + f(rx) + " " + f(ry) + " 0 0 " + y0 + " " + f(ce[0] + rx) + " " + f(ce[1]) + '"' + stroke(so4) + "/>");
          } else out.push('<ellipse cx="' + f(ce[0]) + '" cy="' + f(ce[1]) + '" rx="' + f(rx) + '" ry="' + f(ry) + '"' + stroke(so4).replace('fill="none"', 'fill="' + (so4.fill || "none") + '"') + "/>");
        } else if (k === "dot") {
          var dp = T(c[1]); out.push('<circle cx="' + f(dp[0]) + '" cy="' + f(dp[1]) + '" r="1.5" fill="#222"/>');
        } else if (k === "name") {
          var np = T(c[1]), so5 = c[3], dv;
          if (so5.dir !== undefined) { var dd = dir(so5.dir); dv = [dd[0], -dd[1]]; }
          else dv = unit(sub(np, so5.from ? T(so5.from) : cen));
          var off = so5.off || 6.2;
          label(np[0] + dv[0] * off, np[1] + dv[1] * off, c[2], "gn", ' data-p="' + pp([c[1]]) + '"');
        } else if (k === "ang") {
          var A = T(c[1]), V = T(c[2]), B = T(c[3]), lb = c[4], so6 = c[5], ua = unit(sub(A, V)), ub = unit(sub(B, V)), deg = angDeg(c[1], c[2], c[3]);
          var rr = so6.r || (deg < 35 ? 15 : deg < 60 ? 12 : 10), grp = '<g class="ga" data-p="' + pp([c[1], c[2], c[3]]) + '" data-l="' + esc(lb) + '"' + (so6.big ? ' data-big="1"' : "") + (so6.free ? ' data-free="1"' : "") + '>';
          if (so6.right) {
            var q1 = add(V, mul(ua, 5)), q2 = add(add(V, mul(ua, 5)), mul(ub, 5)), q3 = add(V, mul(ub, 5));
            grp += '<path d="M' + f(q1[0]) + " " + f(q1[1]) + " L" + f(q2[0]) + " " + f(q2[1]) + " L" + f(q3[0]) + " " + f(q3[1]) + '" stroke="#222" stroke-width="0.8" fill="none"/>';
          } else {
            var crs = ua[0] * ub[1] - ua[1] * ub[0], n = so6.n || 1;
            for (var i = 0; i < n; i++) {
              var rad = rr + i * 2.2, e1 = add(V, mul(ua, rad)), e2 = add(V, mul(ub, rad));
              grp += '<path d="M' + f(e1[0]) + " " + f(e1[1]) +  " A" + f(rad) + " " + f(rad) + " 0 " + (so6.big ? "1 " : "0 ") + ((crs > 1e-9) !== !!so6.big ? 1 : 0) + " " + f(e2[0]) + " " + f(e2[1]) + '" stroke="' + (so6.col || "#1f3a5f") + '" stroke-width="0.9" fill="' + (so6.fill && i === 0 ? so6.fill : "none") + '"' + (so6.fill && i === 0 ? "" : "") + "/>";
            }
          }
          out.push(grp + "</g>");
          if (lb) {
            var bis = unit(add(ua, ub)); if (len(add(ua, ub)) < 1e-6) bis = [ua[1], -ua[0]]; // 평각: p에서 q로 시계 반대 방향 쪽
            if (so6.big) bis = mul(bis, -1); // 180°보다 큰 각: 반대쪽
            var lr = so6.lr || (so6.big ? rr + 6 : 0);
            if (!lr) { // 글자 상자가 두 반직선에 닿지 않을 만큼 꼭짓점에서 떨어뜨려요
              var w2 = textW(lb, FS) / 2, h2 = FS * 0.5, ph = Math.max(deg, 1) / 2 * Math.PI / 180, need = 0;
              [ua, ub].forEach(function (u) { var nx = Math.abs(u[1]), ny = Math.abs(u[0]); need = Math.max(need, (w2 * nx + h2 * ny + 1.6) / Math.sin(Math.min(ph, Math.PI / 2))); });
              lr = Math.min(Math.max(so6.right ? 9 : rr + 5, need), rr + 42);
            }
            if (so6.out) { // 좁은 꼭지각: 꼭짓점 바깥쪽에 써요
              var hw = textW(lb, FS) / 2 + 1.5, hh = FS * 0.55 + 1.5; bis = mul(bis, -1);
              lr = Math.min(hw / Math.max(Math.abs(bis[0]), 1e-3), hh / Math.max(Math.abs(bis[1]), 1e-3)) + 1.5;
            }
            if (!so6.lr) for (var tr = 0; tr < 8 && hits(V[0] + bis[0] * lr, V[1] + bis[1] * lr, lb); tr++) lr += 2.5;
            label(V[0] + bis[0] * lr, V[1] + bis[1] * lr, lb, "gal");
          }
        } else if (k === "side") {
          var sa = T(c[1]), sb = T(c[2]), so7 = c[4], m = lerp(sa, sb, so7.t === undefined ? 0.5 : so7.t), u2 = unit(sub(sb, sa)), nv = [-u2[1], u2[0]];
          var awayP = so7.away ? T(so7.away) : cen; if ((m[0] - awayP[0]) * nv[0] + (m[1] - awayP[1]) * nv[1] < 0) nv = mul(nv, -1);
          if (so7.inside) nv = mul(nv, -1);
          var tw2 = textW(c[3], FS), offs = (so7.off || 4.5) + Math.abs(nv[0]) * tw2 / 2 + Math.abs(nv[1]) * FS * 0.45;
          for (var tr2 = 0; tr2 < 6 && hits(m[0] + nv[0] * offs, m[1] + nv[1] * offs, c[3]); tr2++) offs += 2.5;
          label(m[0] + nv[0] * offs, m[1] + nv[1] * offs, c[3], "gsl", ' data-p="' + pp([c[1], c[2]]) + '"' + (so7.k ? ' data-k="' + esc(so7.k) + '"' : ""));
        } else if (k === "tick") {
          var ta = T(c[1]), tb = T(c[2]), tm = lerp(ta, tb, 0.5), tu = unit(sub(tb, ta)), tn = [-tu[1], tu[0]];
          for (var j = 0; j < c[3]; j++) {
            var o2 = (j - (c[3] - 1) / 2) * 2.2, cpt = add(tm, mul(tu, o2));
            out.push('<line x1="' + f(cpt[0] + tn[0] * 3) + '" y1="' + f(cpt[1] + tn[1] * 3) + '" x2="' + f(cpt[0] - tn[0] * 3) + '" y2="' + f(cpt[1] - tn[1] * 3) + '" stroke="#222" stroke-width="0.9"/>');
          }
        } else if (k === "par") {
          var pa = T(c[1]), pb = T(c[2]), pm = lerp(pa, pb, c[4]), pu = unit(sub(pb, pa)), pn = [-pu[1], pu[0]];
          for (var z = 0; z < c[3]; z++) {
            var tip = add(pm, mul(pu, z * 2.6 + 1.5)), w1 = add(sub(tip, mul(pu, 3)), mul(pn, 2.2)), w2 = sub(sub(tip, mul(pu, 3)), mul(pn, 2.2));
            out.push('<path d="M' + f(w1[0]) + " " + f(w1[1]) + " L" + f(tip[0]) + " " + f(tip[1]) + " L" + f(w2[0]) + " " + f(w2[1]) + '" stroke="#222" stroke-width="0.9" fill="none"/>');
          }
        } else if (k === "text") {
          var tp = T(c[1]), so8 = c[3];
          label(tp[0] + (so8.dx || 0), tp[1] + (so8.dy || 0), c[2], "gt", so8.k ? ' data-k="' + esc(so8.k) + '"' : "", so8.anchor);
        }
      });
      var vb = [box[0] - pad, box[1] - pad, box[2] - box[0] + 2 * pad, box[3] - box[1] + 2 * pad];
      return '<svg class="gf' + (ro.cls ? " " + ro.cls : "") + '" viewBox="' + vb.map(f).join(" ") + '" style="width:' + f(vb[2] * (ro.mm || 0.3)) + 'mm;height:' + f(vb[3] * (ro.mm || 0.3)) + 'mm"' + (ro.data ? " data-g='" + esc(JSON.stringify(ro.data)).replace(/'/g, "&#39;") + "'" : "") + ' aria-hidden="true">' + out.join("") + "</svg>";
    }
    return F;
  }

  /* ---------- 입체도형 (빗각 투영: 깊이는 오른쪽 위로) ---------- */
  var OBK = 0.5, OBA = 35;
  var ROT = { 3: -30, 4: -70, 5: -90, 6: 0 }; // 밑면 꼭짓점이 겹쳐 보이지 않는 돌림 각
  function ob(x, y, z) { return [x + z * OBK * Math.cos(OBA * D2R), y + z * OBK * Math.sin(OBA * D2R)]; }
  // 직육면체: 가로 a, 세로(깊이) b, 높이 c. o.names: 꼭짓점 이름 ABCD(윗면)-EFGH(아랫면), o.labs {a, b, c} 모서리 길이 글자
  function box(F, a, b, c, o) {
    o = o || {};
    var V = { E: ob(0, 0, 0), F: ob(a, 0, 0), G: ob(a, 0, b), H: ob(0, 0, b), A: ob(0, c, 0), B: ob(a, c, 0), C: ob(a, c, b), D: ob(0, c, b) };
    // 앞면 A-B-F-E, 뒤 꼭짓점 H는 숨은 점
    [["A", "B"], ["B", "C"], ["C", "D"], ["D", "A"], ["A", "E"], ["B", "F"], ["C", "G"], ["E", "F"], ["F", "G"]].forEach(function (e) { F.seg(V[e[0]], V[e[1]]); });
    [["H", "E"], ["H", "G"], ["H", "D"]].forEach(function (e) { F.seg(V[e[0]], V[e[1]], { dash: 1 }); });
    if (o.names) {
      var nd = { A: 165, B: 70, C: 30, D: 120, E: 220, F: 300, G: 340, H: 210 };
      "ABCDEFGH".split("").forEach(function (k) { F.name(V[k], k, { dir: nd[k] }); });
    }
    if (o.labs) {
      if (o.labs.a) F.side(V.E, V.F, o.labs.a, { away: V.A, k: "a" });
      if (o.labs.b) F.side(V.F, V.G, o.labs.b, { away: V.E, k: "b" });
      if (o.labs.c) F.side(V.B, V.F, o.labs.c, { away: V.A, k: "c" });
    }
    return V;
  }
  // 각기둥: 밑면 n각형 (반지름 r), 높이 h. 밑면은 납작하게(타원 안의 정다각형)
  function prism(F, n, r, h, o) {
    o = o || {};
    var ry = r * 0.42, bot = [], top = [];
    for (var i = 0; i < n; i++) { var t = (o.rot !== undefined ? o.rot : ROT[n] !== undefined ? ROT[n] : -90 + 180 / n) + 360 * i / n; bot.push([r * Math.cos(t * D2R), ry * Math.sin(t * D2R)]); top.push([bot[i][0], bot[i][1] + h]); }
    // 뒤쪽(위쪽, sin > 0) 밑면 모서리는 점선
    for (var j = 0; j < n; j++) {
      var a = bot[j], b = bot[(j + 1) % n], back = (a[1] + b[1]) / 2 > 1e-9 && !(a[1] < -1e-9 || b[1] < -1e-9);
      F.seg(a, b, { dash: back ? 1 : 0 }); F.seg(top[j], top[(j + 1) % n]);
    }
    for (var k = 0; k < n; k++) { var backV = bot[k][1] > 1e-9 && bot[(k + n - 1) % n][1] >= -1e-9 && bot[(k + 1) % n][1] >= -1e-9; F.seg(bot[k], top[k], { dash: backV ? 1 : 0 }); }
    return { bot: bot, top: top };
  }
  function pyramid(F, n, r, h, o) {
    o = o || {};
    var ry = r * 0.42, bot = [], apex = [0, h];
    for (var i = 0; i < n; i++) { var t = (o.rot !== undefined ? o.rot : ROT[n] !== undefined ? ROT[n] : -90 + 180 / n) + 360 * i / n; bot.push([r * Math.cos(t * D2R), ry * Math.sin(t * D2R)]); }
    for (var j = 0; j < n; j++) { var a = bot[j], b = bot[(j + 1) % n], back = a[1] > -1e-9 && b[1] > -1e-9 && (a[1] + b[1]) > 1e-9; F.seg(a, b, { dash: back ? 1 : 0 }); }
    for (var k = 0; k < n; k++) { var backV = bot[k][1] > 1e-9 && bot[(k + n - 1) % n][1] >= -1e-9 && bot[(k + 1) % n][1] >= -1e-9; F.seg(bot[k], apex, { dash: backV ? 1 : 0 }); }
    return { bot: bot, apex: apex };
  }
  // 원기둥: 반지름 r, 높이 h. o.labs {r, h}
  function cylinder(F, r, h, o) {
    o = o || {};
    var ry = r * 0.32;
    F.ellipse([0, h], r, ry); F.ellipse([0, 0], r, ry, { half: "front" }); F.ellipse([0, 0], r, ry, { half: "back", dash: 1 });
    F.seg([-r, 0], [-r, h]); F.seg([r, 0], [r, h]);
    if (o.labs) {
      if (o.labs.r) { F.seg([0, 0], [r, 0], { dash: 1 }); F.dot([0, 0]); F.text([r / 2, -ry * 0.87], o.labs.r, { dy: 6.5, k: "r" }); }
      if (o.labs.h) F.side([r, 0], [r, h], o.labs.h, { away: [0, h / 2], k: "h" });
    }
    return { ry: ry };
  }
  // 원뿔: 반지름 r, 높이 h. o.labs {r, h, l(모선)}
  // 세로 치수선: x 위치에 y1 ~ y2, 왼쪽에 글자
  function dimV(F, x, y1, y2, s) {
    F.seg([x, y1], [x, y2], { w: 0.7 }); F.seg([x - 0.6, y1], [x + 0.6, y1], { w: 0.7 }); F.seg([x - 0.6, y2], [x + 0.6, y2], { w: 0.7 });
    F.text([x, (y1 + y2) / 2], s, { dx: -2.5, anchor: "end", k: "h" });
  }
  function cone(F, r, h, o) {
    o = o || {};
    var ry = r * 0.32;
    F.ellipse([0, 0], r, ry, { half: "front" }); F.ellipse([0, 0], r, ry, { half: "back", dash: 1 });
    F.seg([-r, 0], [0, h]); F.seg([r, 0], [0, h]);
    if (o.labs) {
      if (o.labs.r) { F.seg([0, 0], [r, 0], { dash: 1 }); F.dot([0, 0]); F.text([r / 2, -ry * 0.87], o.labs.r, { dy: 6.5, k: "r" }); }
      if (o.labs.h) { F.seg([0, 0], [0, h], { dash: 1 }); F.ang([0, h], [0, 0], [r, 0], "", { right: 1 }); dimV(F, -r - r * 0.25, 0, h, o.labs.h); }
      if (o.labs.l) F.side([r, 0], [0, h], o.labs.l, { away: [0, 0], k: "l" });
    }
    return { ry: ry };
  }
  // 원뿔대: 아래 반지름 R, 위 반지름 r, 높이 h
  function frustum(F, R, r, h, o) {
    o = o || {};
    F.ellipse([0, h], r, r * 0.32); F.ellipse([0, 0], R, R * 0.32, { half: "front" }); F.ellipse([0, 0], R, R * 0.32, { half: "back", dash: 1 });
    F.seg([-R, 0], [-r, h]); F.seg([R, 0], [r, h]);
    if (o.labs) {
      if (o.labs.R) { F.seg([0, 0], [R, 0], { dash: 1 }); F.dot([0, 0]); F.text([R / 2, -R * 0.32 * 0.87], o.labs.R, { dy: 6.5 }); }
      if (o.labs.r) { F.seg([0, h], [r, h], { dash: 1 }); F.dot([0, h]); F.text([r / 2, h], o.labs.r, { dy: -5 }); }
      if (o.labs.h) { F.seg([0, 0], [0, h], { dash: 1 }); F.text([0, h * 0.45], o.labs.h, { dx: -6, anchor: "end" }); }
    }
  }
  function sphere(F, r, o) {
    o = o || {};
    F.circle([0, 0], r); F.ellipse([0, 0], r, r * 0.28, { half: "front" }); F.ellipse([0, 0], r, r * 0.28, { half: "back", dash: 1 });
    if (o.lab) { var e = polar([0, 0], r, -35); F.seg([0, 0], e); F.dot([0, 0]); F.side([0, 0], e, o.lab, { away: [0, r], k: "r" }); }
  }
  // 반구
  function hemi(F, r, o) {
    o = o || {};
    F.arc([0, 0], r, 180, 360); F.ellipse([0, 0], r, r * 0.3);
    if (o.lab) { F.seg([0, 0], [r, 0]); F.dot([0, 0]); F.text([r / 2, 0], o.lab, { dy: -5, k: "r" }); }
  }

  return { P: P, add: add, sub: sub, mul: mul, len: len, dist: dist, unit: unit, lerp: lerp, dir: dir, polar: polar, heading: heading, angDeg: angDeg, inter: inter, centroid: centroid,
    fig: fig, ob: ob, box: box, prism: prism, pyramid: pyramid, cylinder: cylinder, cone: cone, frustum: frustum, sphere: sphere, hemi: hemi };
};
