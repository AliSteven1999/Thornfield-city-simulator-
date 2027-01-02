// أصناف الملابس وألوانها من اللعبة نفسها: يشغّلها ويقرأ PK، ويكتب wear_items.json الذي يقرؤه looks.js. يُعاد حين تُضاف قطعة ملابس أو يتغير لونها، قبل make.py
//   node tools/characters/wear_items.js [--check]      --check: يقارن ولا يكتب
const fs = require("fs"), os = require("os"), path = require("path"), { chromium } = require("playwright"), { launch, deviceFiles } = require("../smoke_page.js"), ROOT = path.join(__dirname, "../.."), OUT = path.join(__dirname, "wear_items.json");
(async () => {
  const b = await chromium.launch(), home = fs.mkdtempSync(path.join(os.tmpdir(), "thornwear-")), open = async () => (await b.newContext({ viewport: { width: 810, height: 1080 } })).newPage();
  const g = await launch({ root: ROOT, home, files: deviceFiles(ROOT).files, open }); await g.page.waitForFunction(() => typeof player != "undefined" && !!player && last > 0, null, { timeout: 60000 });
  const L = await g.page.evaluate(() => { const K = /^(shirt|tee|pants|sweater|jacket|coat|hoodie|dress|thobe|abaya|pajama|pinafore|under|socks|shoe|sneaker|sandal|scarf|hijab|hat|tie|apron|vest|blazer|specs|belt|phones)$/, o = []; Object.keys(PK).forEach(k => { const f = PK[k].fu; if (f && K.test(f.k)) o.push([k, f.k, f.c, f.c2 || ""]); }); return o; });
  await g.close(); await b.close(); fs.rmSync(home, { recursive: true, force: true }); const s = "[\n" + L.map(r => JSON.stringify(r).replace(/,/g, ", ")).join(",\n") + "\n]\n", was = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, "utf8")) : [];
  const A = new Set(was.map(r => r.join())), Z = new Set(L.map(r => r.join())), add = [...Z].filter(r => !A.has(r)), gone = [...A].filter(r => !Z.has(r)); console.log(L.length + " قطعة" + (add.length ? "\nجديد:\n  " + add.join("\n  ") : "") + (gone.length ? "\nغائب:\n  " + gone.join("\n  ") : "") + (add.length || gone.length ? "" : " · مطابق"));
  if (process.argv[2] != "--check") fs.writeFileSync(OUT, s); process.exit(0);
})();
