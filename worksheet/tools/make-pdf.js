// 보충 문제지를 PDF로 만들어요 (매주 문제지 자동 만들기에서 써요)
// usage: node make-pdf.js jobs.json outdir
//   jobs.json: [{ "class": "중2A", "unit": "연립방정식", "count": 10, "level": "실전", "who": "" }, ...]
//   level: 0 또는 "기본" (계산 연습), 1 또는 "실전" (교재 B단계 유형), 2 또는 "도전" (C단계 응용)
//   unit 은 단원 이름(예: 연립방정식, 정수의 계산) 또는 id(int, expr, lineq, prop, decimal, expo, ineq, sys, slope, sqrt, mult, factor, quad, parab,
//   문장제: lineqw, sysw, ineqw, slopew, quadw / 일차방정식의 활용 등)
// 결과: outdir/<반>_<단원>.pdf (문제 + 정답·풀이지), outdir/summary.json
function LEVEL(v) { v = String(v == null ? "" : v).trim(); var i = ["기본", "실전", "도전"].indexOf(v); if (i >= 0) return i; return [1, 2].includes(+v) ? +v : 0; }
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path");

const PAGE = "file://" + path.resolve(__dirname, "..", "index.html");
// 단원 이름 → 문제지 id, 개념 영상 id
const UNITS = [
  // 문장제(활용) 단원: 이름이 겹치므로 맨 앞에 두어요 ("일차방정식의 활용"이 "일차방정식"으로 가지 않게)
  { id: "lineqw", video: "lineq", names: ["일차방정식의 활용", "일차방정식 활용", "일차방정식의 응용", "일차방정식 문장제", "lineqw"] },
  { id: "sysw", video: "system", names: ["연립방정식의 활용", "연립방정식 활용", "연립방정식의 응용", "연립방정식 문장제", "sysw"] },
  { id: "ineqw", video: "ineq", names: ["일차부등식의 활용", "일차부등식 활용", "부등식의 활용", "일차부등식의 응용", "일차부등식 문장제", "ineqw"] },
  { id: "slopew", video: "slope", names: ["일차함수의 활용", "일차함수 활용", "일차함수의 응용", "일차함수 문장제", "slopew"] },
  { id: "quadw", video: "quad", names: ["이차방정식의 활용", "이차방정식 활용", "이차방정식의 응용", "이차방정식 문장제", "quadw"] },
  { id: "int", video: "integer", names: ["정수의 계산", "정수의 사칙계산", "정수", "int"] },
  { id: "lineq", video: "lineq", names: ["일차방정식", "일차방정식 풀기", "lineq"] },
  { id: "ineq", video: "ineq", names: ["일차부등식", "일차부등식 풀기", "부등식", "ineq"] },
  { id: "sys", video: "system", names: ["연립방정식", "연립방정식 풀기", "연립", "sys"] },
  { id: "slope", video: "slope", names: ["일차함수의 기울기", "일차함수", "기울기", "일차함수의 기울기와 식", "slope"] },
  { id: "factor", video: "factor", names: ["인수분해", "factor"] },
  { id: "quad", video: "quad", names: ["이차방정식", "이차방정식 풀기", "quad"] },
  { id: "expr", video: "expr", names: ["문자와 식", "문자와식", "일차식의 계산", "일차식", "expr"] },
  { id: "prop", video: "prop", names: ["정비례와 반비례", "정비례", "반비례", "prop"] },
  { id: "decimal", video: "decimal", names: ["유리수와 순환소수", "순환소수", "유한소수", "decimal"] },
  { id: "expo", video: "expo", names: ["지수법칙", "지수법칙과 단항식의 계산", "단항식의 계산", "단항식", "expo"] },
  { id: "sqrt", video: "sqrt", names: ["제곱근", "제곱근과 근호의 계산", "근호의 계산", "제곱근과 실수", "sqrt"] },
  { id: "mult", video: "mult", names: ["곱셈 공식", "곱셈공식", "다항식의 곱셈", "mult"] },
  { id: "parab", video: "parab", names: ["이차함수의 그래프", "이차함수", "포물선", "parab"] }
];
const norm = s => String(s || "").replace(/\s+/g, "").toLowerCase();
function findUnit(u) { return UNITS.find(x => x.names.some(n => norm(n) === norm(u))) || UNITS.find(x => x.names.some(n => norm(u).includes(norm(n)) && norm(n).length > 1)); }
const safe = s => String(s).replace(/[\\/:*?"<>|\s]+/g, "_");

(async () => {
  const jobs = JSON.parse(fs.readFileSync(process.argv[2], "utf8")), out = process.argv[3];
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const summary = [];
  for (const j of jobs) {
    const u = findUnit(j.unit);
    if (!u) { summary.push({ ...j, ok: false, error: "단원을 찾지 못했어요: " + j.unit }); console.log("!! 단원을 찾지 못했어요: " + j.unit); continue; }
    const count = [10, 16, 20].includes(+j.count) ? +j.count : 10, level = LEVEL(j.level);
    const seed = 1000 + Math.floor(Math.random() * 9000);
    const hash = "unit=" + u.id + "&count=" + count + "&level=" + level + "&seed=" + seed + (j.who ? "&who=" + encodeURIComponent(j.who) : "");
    const p = await b.newPage(); // 주소의 # 뒤만 바뀌면 다시 읽지 않아서, 문제지마다 새 페이지로 열어요
    await p.goto(PAGE + "#" + hash);
    await p.evaluate(() => document.fonts.ready);
    const n = await p.evaluate(() => (window.__items || []).length);
    const file = path.join(out, safe((j.class ? j.class + "_" : "") + (j.who ? j.who + "_" : "") + u.names[0] + ["", "_실전", "_도전"][level]) + ".pdf");
    await p.pdf({ path: file, format: "A4", printBackground: true, preferCSSPageSize: true });
    await p.close();
    summary.push({ ...j, ok: n > 0, file, unitId: u.id, video: u.video, seed, problems: n, level });
    console.log((n > 0 ? "OK " : "?? ") + file + " (" + n + "문제, #" + seed + ")");
  }
  fs.writeFileSync(path.join(out, "summary.json"), JSON.stringify(summary, null, 1));
  await b.close();
})();
