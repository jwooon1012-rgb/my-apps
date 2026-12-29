// 보충 문제지를 PDF로 만들어요 (매주 문제지 자동 만들기에서 써요)
// usage: node make-pdf.js jobs.json outdir
//   jobs.json: [{ "class": "중2A", "unit": "연립방정식", "count": 10, "level": "실전", "who": "" }, ...]
//   level: 0 또는 "기본" (계산 연습), 1 또는 "실전" (교재 B단계 유형), 2 또는 "도전" (C단계 응용)
//   unit 은 단원 이름(예: 연립방정식, 정수의 계산) 또는 id(int, expr, lineq, prop, decimal, expo, ineq, sys, slope, sqrt, mult, factor, quad, parab, trig, circ, rep, freq, case, prob, disp, corr,
//   문장제: lineqw, sysw, ineqw, slopew, quadw / 일차방정식의 활용 등)
//   여러 단원을 한 장에 섞으려면 쉼표로 (최대 3개): "unit": "중1 정수의 계산, 중1 문자와 식" → 문제 수를 나눠 단원 순서대로
// 결과: outdir/<반>_<단원>.pdf (문제 + 정답·풀이지), outdir/summary.json
//
// 모의고사 (기본은 학교 시험처럼 객관식 18 + 서술형 5, 100점, 45분):
//   { "class": "중2A", "type": "모의고사", "range": "연립방정식, 일차함수", "who": "", "mc": 18, "sr": 5 }
//   mc: 객관식 문항 수 0~30, sr: 서술형 문항 수 0~10 (비우면 18, 5). 시험 시간과 배점(100점)은 문항 수에 맞춰 바뀌어요.
//   range: 한 학년의 단원 1~5개를 쉼표로 (학년이 섞이면 안 돼요)
//     중1: 소인수분해, 정수와 유리수, 문자와 식, 일차방정식, 좌표평면과 그래프
//     중2: 유리수와 순환소수, 식의 계산, 일차부등식, 연립방정식, 일차함수
//     중3: 제곱근과 실수, 다항식의 곱셈, 인수분해, 이차방정식, 이차함수
//   결과: <반>_중<학년>_모의고사_<범위>.pdf (문제지 + OMR 답안지), <반>_중<학년>_모의고사_<범위>_정답해설.pdf (선생님용)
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
  { id: "parab", video: "parab", names: ["이차함수의 그래프", "이차함수", "포물선", "parab"] },
  // 도형 단원 (2학기)
  { id: "basic", video: "basic", names: ["기본 도형", "기본도형", "점, 선, 면, 각", "위치 관계", "평행선의 성질", "basic"] },
  { id: "cong", video: "cong", names: ["작도와 합동", "삼각형의 작도", "삼각형의 합동", "합동", "작도", "cong"] },
  { id: "plane", video: "plane", names: ["평면도형의 성질", "평면도형", "다각형", "원과 부채꼴", "부채꼴", "plane"] },
  { id: "solid", video: "solid", names: ["입체도형의 성질", "입체도형", "다면체", "회전체", "입체도형의 겉넓이와 부피", "solid"] },
  { id: "rep", video: "rep", names: ["대푯값", "평균", "중앙값", "최빈값", "평균, 중앙값, 최빈값", "rep"] },
  { id: "freq", video: "freq", names: ["자료의 정리와 해석", "자료의 정리", "도수분포표", "히스토그램", "줄기와 잎 그림", "상대도수", "도수분포다각형", "freq"] },
  { id: "tri", video: "tri", names: ["삼각형의 성질", "이등변삼각형", "삼각형의 외심과 내심", "외심과 내심", "삼각형의 외심", "삼각형의 내심", "직각삼각형의 합동", "tri"] },
  { id: "para", video: "para", names: ["사각형의 성질", "평행사변형", "평행사변형의 성질", "여러 가지 사각형", "사각형", "para"] },
  { id: "sim", video: "sim", names: ["도형의 닮음", "닮음", "닮은 도형", "평행선과 선분의 길이의 비", "삼각형의 무게중심", "무게중심", "sim"] },
  { id: "pyth", video: "pyth", names: ["피타고라스 정리", "피타고라스의 정리", "피타고라스", "pyth"] },
  { id: "case", video: "case", names: ["경우의 수", "case"] },
  { id: "prob", video: "prob", names: ["확률", "prob"] },
  // 중3 도형
  { id: "trig", video: "trig", names: ["삼각비", "삼각비의 뜻", "삼각비의 값", "삼각비의 활용", "trig"] },
  { id: "circ", video: "circ", names: ["원의 성질", "원과 직선", "원주각", "원주각의 성질", "원의 현", "원의 접선", "circ"] },
  // 중3 통계
  { id: "disp", video: "disp", names: ["산포도와 상자그림", "산포도", "분산과 표준편차", "분산", "표준편차", "상자그림", "사분위수", "disp"] },
  { id: "corr", video: "corr", names: ["산점도와 상관관계", "산점도", "상관관계", "corr"] }
];
// 교과서 순서 (문제지 화면과 같아요)
const ORDER = ["int", "expr", "lineq", "lineqw", "prop", "basic", "cong", "plane", "solid", "rep", "freq", "decimal", "expo", "ineq", "ineqw", "sys", "sysw", "slope", "slopew", "tri", "para", "sim", "pyth", "case", "prob", "sqrt", "mult", "factor", "quad", "quadw", "parab", "trig", "circ", "disp", "corr"];
const norm = s => String(s || "").replace(/\s+/g, "").toLowerCase();
function findUnit(u) { return UNITS.find(x => x.names.some(n => norm(n) === norm(u))) || UNITS.find(x => x.names.some(n => norm(u).includes(norm(n)) && norm(n).length > 1)); }
const EXAM = "file://" + path.resolve(__dirname, "..", "exam.html");
// 모의고사 단원 이름 → id (활용 단원 이름도 같은 단원으로 받아요)
const EXAM_TOPICS = [
  // 중1
  { g: 1, id: "prime", videos: ["prime"], name: "소인수분해", names: ["소인수분해", "소인수 분해", "최대공약수와 최소공배수", "최대공약수", "최소공배수", "prime"] },
  { g: 1, id: "intq", videos: ["intq", "integer"], name: "정수와 유리수", names: ["정수와 유리수", "정수와 유리수의 계산", "정수의 계산", "정수", "intq", "int"] },
  { g: 1, id: "expr", videos: ["expr"], name: "문자와 식", names: ["문자와 식", "문자와식", "일차식의 계산", "일차식", "expr"] },
  { g: 1, id: "lineq", videos: ["lineq"], name: "일차방정식", names: ["일차방정식", "일차방정식의 활용", "일차방정식 풀기", "lineq", "lineqw"] },
  { g: 1, id: "coord", videos: ["coord", "prop"], name: "좌표평면과 그래프", names: ["좌표평면과 그래프", "좌표평면", "좌표와 그래프", "그래프", "정비례와 반비례", "정비례", "반비례", "coord", "prop"] },
  // 중1 도형
  { g: 1, id: "basic", videos: ["basic"], name: "기본 도형", names: ["기본 도형", "기본도형", "점, 선, 면, 각", "위치 관계", "평행선의 성질", "basic"] },
  { g: 1, id: "cong", videos: ["cong"], name: "작도와 합동", names: ["작도와 합동", "삼각형의 작도", "삼각형의 합동", "합동", "작도", "cong"] },
  { g: 1, id: "plane", videos: ["plane"], name: "평면도형의 성질", names: ["평면도형의 성질", "평면도형", "다각형", "원과 부채꼴", "부채꼴", "plane"] },
  { g: 1, id: "solid", videos: ["solid"], name: "입체도형의 성질", names: ["입체도형의 성질", "입체도형", "다면체", "회전체", "입체도형의 겉넓이와 부피", "solid"] },
  { g: 1, id: "rep", videos: ["rep"], name: "대푯값", names: ["대푯값", "평균", "중앙값", "최빈값", "평균, 중앙값, 최빈값", "rep"] },
  { g: 1, id: "freq", videos: ["freq"], name: "자료의 정리와 해석", names: ["자료의 정리와 해석", "자료의 정리", "도수분포표", "히스토그램", "줄기와 잎 그림", "상대도수", "도수분포다각형", "freq"] },
  // 중2
  { g: 2, id: "dec", videos: ["decimal"], name: "유리수와 순환소수", names: ["유리수와 순환소수", "순환소수", "유한소수", "유리수", "decimal", "dec"] },
  { g: 2, id: "calc", videos: ["expo", "calc"], name: "식의 계산", names: ["식의 계산", "지수법칙", "단항식의 계산", "다항식의 계산", "단항식", "calc", "expo"] },
  { g: 2, id: "ineq", videos: ["ineq"], name: "일차부등식", names: ["일차부등식", "일차부등식의 활용", "부등식", "ineq", "ineqw"] },
  { g: 2, id: "sys", videos: ["system"], name: "연립방정식", names: ["연립방정식", "연립방정식의 활용", "연립일차방정식", "sys", "sysw"] },
  { g: 2, id: "func", videos: ["slope"], name: "일차함수", names: ["일차함수", "일차함수의 기울기", "일차함수의 활용", "일차함수와 일차방정식", "일차함수의 그래프", "slope", "slopew", "func"] },
  // 중2 도형
  { g: 2, id: "tri", videos: ["tri"], name: "삼각형의 성질", names: ["삼각형의 성질", "이등변삼각형", "삼각형의 외심과 내심", "외심과 내심", "삼각형의 외심", "삼각형의 내심", "직각삼각형의 합동", "tri"] },
  { g: 2, id: "para", videos: ["para"], name: "사각형의 성질", names: ["사각형의 성질", "평행사변형", "평행사변형의 성질", "여러 가지 사각형", "사각형", "para"] },
  { g: 2, id: "sim", videos: ["sim"], name: "도형의 닮음", names: ["도형의 닮음", "닮음", "닮은 도형", "평행선과 선분의 길이의 비", "삼각형의 무게중심", "무게중심", "sim"] },
  { g: 2, id: "pyth", videos: ["pyth"], name: "피타고라스 정리", names: ["피타고라스 정리", "피타고라스의 정리", "피타고라스", "pyth"] },
  { g: 2, id: "case", videos: ["case"], name: "경우의 수", names: ["경우의 수", "case"] },
  { g: 2, id: "prob", videos: ["prob"], name: "확률", names: ["확률", "prob"] },
  // 중3
  { g: 3, id: "sqrt", videos: ["sqrt"], name: "제곱근과 실수", names: ["제곱근과 실수", "제곱근", "제곱근과 근호의 계산", "근호의 계산", "근호를 포함한 식의 계산", "실수", "무리수", "sqrt"] },
  { g: 3, id: "mult", videos: ["mult"], name: "다항식의 곱셈", names: ["다항식의 곱셈", "곱셈 공식", "곱셈공식", "mult"] },
  { g: 3, id: "factor", videos: ["factor"], name: "인수분해", names: ["인수분해", "다항식의 인수분해", "factor"] },
  { g: 3, id: "quad", videos: ["quad"], name: "이차방정식", names: ["이차방정식", "이차방정식의 활용", "이차방정식 풀기", "quad", "quadw"] },
  { g: 3, id: "parab", videos: ["parab"], name: "이차함수", names: ["이차함수", "이차함수의 그래프", "이차함수와 그래프", "포물선", "parab"] },
  { g: 3, id: "trig", videos: ["trig"], name: "삼각비", names: ["삼각비", "삼각비의 뜻", "삼각비의 값", "삼각비의 활용", "trig"] },
  { g: 3, id: "circ", videos: ["circ"], name: "원의 성질", names: ["원의 성질", "원과 직선", "원주각", "원주각의 성질", "원의 현", "원의 접선", "circ"] },
  { g: 3, id: "disp", videos: ["disp"], name: "산포도와 상자그림", names: ["산포도와 상자그림", "산포도", "분산과 표준편차", "분산", "표준편차", "상자그림", "사분위수", "disp"] },
  { g: 3, id: "corr", videos: ["corr"], name: "산점도와 상관관계", names: ["산점도와 상관관계", "산점도", "상관관계", "corr"] }
];
// "중3 인수분해", "(중1) 일차방정식"처럼 앞에 학년을 붙여 적어도 받아요
function findExamTopic(u) { const v = norm(u).replace(/^[(\[]?중?[123](학년)?[)\]]?[-:.]?/, ""); return EXAM_TOPICS.find(x => x.names.some(n => norm(n) === v)); }
const isExam = j => /모의고사|시험/.test(String(j.type || "")) || (j.range && !j.unit);
const safe = s => String(s).replace(/[\\/:*?"<>|\s]+/g, "_");

(async () => {
  const jobs = JSON.parse(fs.readFileSync(process.argv[2], "utf8")), out = process.argv[3];
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const summary = [];
  for (const j of jobs) {
    if (isExam(j)) { summary.push(await makeExam(b, j, out)); continue; }
    // 여러 단원: "중1 정수의 계산, 중1 문자와 식" 처럼 쉼표로 (구글 시트에서 여러 개 고르면 이렇게 들어와요)
    const names = String(j.unit || "").split(/[,、\/]/).map(x => x.trim()).filter(Boolean);
    const us = [], miss = [];
    names.forEach(x => { const f = findUnit(x); if (!f) miss.push(x); else if (!us.includes(f)) us.push(f); });
    let err = !us.length || miss.length ? "단원을 찾지 못했어요: " + (miss.join(", ") || "(비어 있음)") : us.length > 3 ? "한 장에 섞을 수 있는 단원은 3개까지예요: " + j.unit : "";
    if (err) { summary.push({ ...j, ok: false, error: err }); console.log("!! " + err); continue; }
    us.sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id));
    const u = us[0];
    const count = [10, 16, 20].includes(+j.count) ? +j.count : 10, level = LEVEL(j.level);
    const seed = 1000 + Math.floor(Math.random() * 9000);
    const hash = "unit=" + us.map(x => x.id).join(",") + "&count=" + count + "&level=" + level + "&seed=" + seed + (j.who ? "&who=" + encodeURIComponent(j.who) : "");
    const p = await b.newPage(); // 주소의 # 뒤만 바뀌면 다시 읽지 않아서, 문제지마다 새 페이지로 열어요
    await p.goto(PAGE + "#" + hash);
    await p.evaluate(() => document.fonts.ready);
    const n = await p.evaluate(() => (window.__items || []).length);
    const file = path.join(out, safe((j.class ? j.class + "_" : "") + (j.who ? j.who + "_" : "") + us.map(x => x.names[0]).join("+") + ["", "_실전", "_도전"][level]) + ".pdf");
    await p.pdf({ path: file, format: "A4", printBackground: true, preferCSSPageSize: true });
    await p.close();
    summary.push({ ...j, ok: n === count, file, unitId: us.map(x => x.id).join(","), video: u.video || null, videos: us.map(x => x.video).filter(Boolean), units: us.map(x => x.names[0]), seed, problems: n, level });
    console.log((n === count ? "OK " : "?? ") + file + " (" + n + "문제, #" + seed + ")");
  }
  fs.writeFileSync(path.join(out, "summary.json"), JSON.stringify(summary, null, 1));
  await b.close();
})();

// 모의고사 한 벌: 문제지+답안지 PDF 하나, 정답·해설 PDF 하나 (같은 시험지 번호)
async function makeExam(b, j, out) {
  const parts = String(j.range || "").split(/[,、·\/]|\s{2,}/).map(x => x.trim()).filter(Boolean);
  const found = [], miss = [];
  parts.forEach(x => { const t = findExamTopic(x); if (!t) miss.push(x); else if (!found.includes(t)) found.push(t); });
  if (!found.length || miss.length) {
    const error = "모의고사 범위를 찾지 못했어요: " + (miss.join(", ") || "(비어 있음)");
    console.log("!! " + error);
    return { ...j, ok: false, error };
  }
  const grades = [...new Set(found.map(t => t.g))];
  if (grades.length > 1) {
    const error = "모의고사 범위는 한 학년 안에서만 골라 주세요: " + found.map(t => "중" + t.g + " " + t.name).join(", ");
    console.log("!! " + error);
    return { ...j, ok: false, error };
  }
  const grade = grades[0];
  const topics = EXAM_TOPICS.filter(t => found.includes(t)); // 교과서 순서로
  // 문항 수: 비어 있으면 기본(18, 5). "12", 12, "12문항" 모두 받아요.
  const cnt = (v, d, max, what) => { const t = String(v == null ? "" : v).trim(); if (!t) return d; const n = parseInt(t, 10); if (isNaN(n) || n < 0 || n > max) throw new Error(what + " 문항 수는 0~" + max + " 사이로 적어 주세요: " + t); return n; };
  let nMC, nSR;
  try { nMC = cnt(j.mc, 18, 30, "객관식"); nSR = cnt(j.sr, 5, 10, "서술형"); if (!nMC && !nSR) throw new Error("객관식과 서술형이 모두 0문항이에요"); }
  catch (e) { console.log("!! " + e.message); return { ...j, ok: false, error: e.message }; }
  const dflt = nMC === 18 && nSR === 5;
  const seed = 1000 + Math.floor(Math.random() * 9000);
  const base = "range=" + topics.map(t => t.id).join(",") + "&seed=" + seed + (j.who ? "&who=" + encodeURIComponent(j.who) : "") + (j.class ? "&cls=" + encodeURIComponent(j.class) : "") + (dflt ? "" : "&mc=" + nMC + "&sr=" + nSR);
  const name = safe((j.class ? j.class + "_" : "") + (j.who ? j.who + "_" : "") + "중" + grade + "_모의고사_" + topics.map(t => t.name).join("+") + (dflt ? "" : "_객관식" + nMC + "+서술형" + nSR));
  const files = [];
  let info = null;
  for (const [suffix, opt] of [["", "&sheet=1&ans=0"], ["_정답해설", "&sheet=0&ans=1"]]) {
    const p = await b.newPage();
    const errs = []; p.on("pageerror", e => errs.push(String(e)));
    await p.goto(EXAM + "#" + base + opt);
    await p.waitForFunction(() => window.__ready === true, null, { timeout: 90000 });
    const r = await p.evaluate(() => ({ mc: window.__exam.mc.length, sr: window.__exam.sr.length, over: document.querySelectorAll("[data-over]").length, pages: document.querySelectorAll(".page").length }));
    if (errs.length) r.errors = errs;
    if (suffix === "") info = r;
    const file = path.join(out, name + suffix + ".pdf");
    await p.pdf({ path: file, format: "A4", printBackground: true, preferCSSPageSize: true });
    await p.close();
    files.push(file);
  }
  const ok = info && info.mc === nMC && info.sr === nSR && !info.over && !info.errors;
  console.log((ok ? "OK " : "?? ") + files.join(" , ") + " (모의고사 #" + seed + ")");
  return { ...j, ok, type: "모의고사", grade: "중" + grade, file: files[0], answerFile: files[1], range: topics.map(t => t.name).join(", "), videos: [].concat(...topics.map(t => t.videos)), seed, mc: nMC, sr: nSR, problems: info ? info.mc + info.sr : 0, pages: info ? info.pages : 0 };
}
