// node durations.js -> index.html 의 영상 길이(dur)를 mp4 파일에서 읽어 고쳐 적어요
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const C = path.resolve(__dirname, ".."), idx = path.join(C, "index.html");
let s = fs.readFileSync(idx, "utf8");
s = s.replace(/("?)([a-z-]+)\1: \{ dur: [\d.]+,/g, (all, q, id) => {
  const f = path.join(C, id + ".mp4");
  if (!fs.existsSync(f)) return all;
  let d; try { d = parseFloat(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], { stdio: ["ignore", "pipe", "ignore"] }).toString()); } catch (e) { return all; }
  if (!(d > 0)) return all;
  return `${q}${id}${q}: { dur: ${d.toFixed(1)},`;
});
fs.writeFileSync(idx, s);
console.log("ok");
