// usage: node build.js <id> [--no-video]
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path"), { execFileSync, spawn } = require("child_process");
const id = process.argv[2], noVideo = process.argv.includes("--no-video");
const CONCEPT = path.resolve(__dirname, ".."), B = __dirname, OUT = path.join(process.env.WORK_DIR || path.join(require("os").tmpdir(), "concept-build"), "out_" + id);
const PY = process.env.MELO_PY || "python3"; // MeloTTS 가 설치된 파이썬
const FPS = 30;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 720, height: 1280 } });
  page.on("pageerror", e => console.error("PAGE ERROR", e.message));
  const url = "file://" + CONCEPT + "/" + id + ".html?capture=1";
  await page.goto(url); await page.evaluate(() => document.fonts.ready);
  let lines = await page.evaluate(() => window.VOICE_LINES);
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, "lines.json"), JSON.stringify(lines.map(l => ({ key: l.key, text: l.text })), null, 1));
  // 1) 목소리 만들기
  execFileSync(PY, [path.join(B, "tts.py"), path.join(OUT, "lines.json"), OUT], { stdio: ["ignore", "inherit", "ignore"] });
  const durs = JSON.parse(fs.readFileSync(path.join(OUT, "durations.json")));
  fs.mkdirSync(path.join(CONCEPT, "voice"), { recursive: true });
  fs.writeFileSync(path.join(CONCEPT, "voice", id + ".js"), "/* 자동 생성: 또박이 대사별 목소리 길이(초). build.js가 만들어요 */\nwindow.VOICE_DUR = " + JSON.stringify(durs) + ";\n");
  // 2) 길이를 반영해 다시 열고 시간표 받기
  await page.goto(url); await page.evaluate(() => document.fonts.ready);
  lines = await page.evaluate(() => window.VOICE_LINES);
  const DUR = await page.evaluate(() => window.DURATION);
  console.log(id, "duration", DUR.toFixed(2), "s,", lines.length, "lines");
  // 3) 대사를 시각에 맞춰 한 줄로 섞기
  const args = ["-v", "error", "-y"];
  lines.forEach(l => args.push("-i", path.join(OUT, l.key + ".wav")));
  const f = lines.map((l, i) => `[${i}]adelay=${Math.round(l.start * 1000)}:all=1[a${i}]`).join(";") +
    ";" + lines.map((_, i) => `[a${i}]`).join("") + `amix=inputs=${lines.length}:normalize=0,apad,atrim=0:${DUR.toFixed(3)}[out]`;
  const voice = path.join(OUT, "voice.wav");
  execFileSync("ffmpeg", [...args, "-filter_complex", f, "-map", "[out]", "-ar", "44100", "-ac", "1", voice]);
  // 4) 배경음악(목소리가 나올 때는 살짝 작아져요) + 효과음 섞기
  const SND = path.join(path.dirname(OUT), "sounds");
  if (!fs.existsSync(path.join(SND, "bgm.wav"))) execFileSync(PY, [path.join(B, "sounds.py"), SND], { stdio: "inherit" });
  const sfx = await page.evaluate(() => window.SFX_EVENTS || []);
  const VOL = { pop: .35, swish: .3, whoosh: .22, tick: .45, ding: .4, sparkle: .28, correct: .4, wrong: .3 };
  const margs = ["-v", "error", "-y", "-i", voice, "-stream_loop", "-1", "-i", path.join(SND, "bgm.wav")];
  sfx.forEach(e => margs.push("-i", path.join(SND, e.s + ".wav")));
  const D = DUR.toFixed(3);
  let mf = `[1]atrim=0:${D},volume=0.22,afade=t=in:d=1.2,afade=t=out:st=${Math.max(0, DUR - 2.5).toFixed(3)}:d=2.5[m];` +
    `[0]asplit=2[v][vk];[m][vk]sidechaincompress=threshold=0.02:ratio=5:attack=30:release=450[md];`;
  sfx.forEach((e, i) => { mf += `[${i + 2}]adelay=${Math.round(e.t * 1000)}:all=1,volume=${VOL[e.s] || .3}[s${i}];`; });
  mf += "[v][md]" + sfx.map((_, i) => `[s${i}]`).join("") + `amix=inputs=${sfx.length + 2}:normalize=0,apad,atrim=0:${D},alimiter=limit=0.95[out]`;
  const mix = path.join(OUT, "mix.wav");
  execFileSync("ffmpeg", [...margs, "-filter_complex", mf, "-map", "[out]", "-ar", "44100", "-ac", "1", mix]);
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", mix, "-c:a", "libmp3lame", "-b:a", "96k", path.join(CONCEPT, "voice", id + ".mp3")]);
  if (noVideo) { await browser.close(); return; }
  // 5) 화면 찍어서 영상 만들기
  const N = Math.round(DUR * FPS);
  const ff = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-", "-i", mix,
    "-c:v", "libx264", "-preset", "medium", "-crf", "23", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k", "-shortest", "-movflags", "+faststart",
    path.join(CONCEPT, id + ".mp4")], { stdio: ["pipe", "inherit", "inherit"] });
  for (let i = 0; i < N; i++) {
    await page.evaluate(t => window.renderAt(t), i / FPS);
    const buf = await page.screenshot({ type: "jpeg", quality: 92 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once("drain", r));
    if (i % 300 === 0) console.log(id, "frame", i, "/", N);
  }
  ff.stdin.end();
  await new Promise(r => ff.on("close", r));
  await browser.close();
  console.log(id, "done");
})();
