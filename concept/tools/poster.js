// node poster.js id... -> concept/poster/<id>.jpg (표지) + 길이 출력
const { chromium } = require("playwright"); const fs = require("fs");
const C = require("path").resolve(__dirname, "..");
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 540, height: 960 } });
  fs.mkdirSync(C + "/poster", { recursive: true });
  for (const id of process.argv.slice(2)) {
    await p.goto("file://" + C + "/" + id + ".html?capture=1"); await p.evaluate(() => document.fonts.ready);
    await p.evaluate(() => renderAt(window.COVER_T));
    await p.screenshot({ path: C + "/poster/" + id + ".jpg", type: "jpeg", quality: 82 });
    console.log(id, await p.evaluate(() => window.DURATION.toFixed(1)));
  }
  await b.close();
})();
