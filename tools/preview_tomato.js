// معاينة الطماطم: node tools/preview_tomato.js ، واللوحات في pixel_previews/tomato .
// الرسّام CRP من اللعبة، ورسم الطماطم من tomato_art.js حتى يُعتمد.
const fs = require("fs"), path = require("path"), { chromium } = require("playwright"), { PAGE, data } = require("./preview_soil.js"), ROOT = path.join(__dirname, "..");
const SRC = fs.readFileSync(path.join(ROOT, "ThornfieldBehavior.js"), "utf8"), BLK = SRC.slice(SRC.indexOf("// @@V145_BEGIN"), SRC.indexOf("// @@V145_END"));

const SO = { wilt: "dry", dead: "crust", wood: "dry", rot: "flood", bolt: "dry", flower: "dry", frost: "frozen", dorm: "frozen", snow: "frozen" }, COLD = /frost|dorm|snow/;
const T1 = [["seed", "بذرة"], ["sprout", "بادرة"], ["young", "نبتة"]], KX = { k: "toma", name: "الطماطم", xy: [[5, 13], [15, 16]], icon: "kt_tom" };
const ROWS = [
  ["1_with_stake", "الطماطم على الدعامة", [T1.concat([["S:young", "رُبطت بالدعامة"]]), [["S:blos", "مزهرة"], ["S:forming", "ثمر أخضر"], ["S:turn", "يتلوّن"], ["S:ready", "ناضجة"]], [["S:pick", "قُطف بعضها"], ["S:over", "فات قطافها"], ["L:ready", "رُبطت متأخرة"], ["pole", "بقيت الدعامة"]]]],
  ["2_without_stake", "الطماطم بلا دعامة", [[["N:young", "بدأت تميل"], ["N:blos", "رقدت وأزهرت"], ["N:forming", "ثمرها على التراب"], ["N:ready", "نضجت وتعفن بعضها"]], [["N:over", "فات قطافها"], ["N:pick", "قُطف بعضها"], ["B:ready", "كسرتها الريح"], ["stump", "بعد القطع"]]]],
  ["4_flower_count", "كل زهرة تصير طماطم واحدة", [["عناية ضعيفة", "f--b-----,ff-------", "g--g-----,gg-------", "r--t-----,rr-------"], ["عناية متوسطة", "ff-f--b--,f-fff----", "gg-g--g--,g-ggg----", "rr-r--t--,r-rrt----"], ["عناية ممتازة", "ffffffffb,fffff-ff-", "ggggggggg,ggggg-gg-", "rrrrrrttg,rrrrr-tg-"]].map(q => [["S:blos/" + q[1], "الأزهار"], ["S:turn/" + q[2], "ثمرها الأخضر"], ["S:ready/" + q[3], "نضجها"]])],
  ["3_states", "حالات الطماطم", [["S", "على الدعامة"], ["N", "بلا دعامة"]].map(q => [["wilt", "ذابلة"], ["saved", "أُنقذت"], ["dead", "ميتة"], ["rot", "متعفنة"], ["yell", "صفرة الخريف"], ["frost", "قتلها الصقيع"], ["snow", "تحت الثلج"]].map(s => [q[0] + ":" + s[0], s[1]]))]];
async function sheet(pg, file, title, rows) {
  const url = await pg.evaluate(async ([title, rows, COLD, SO]) => {
    const { scene, P } = window.SOIL, z = 2, m = 12, w = P + 2 * m, W = w * 2 * z, n = Math.max(...rows.map(r => r.cells.length)), RH = W + 34, c = document.createElement("canvas"); c.width = (W + 8) * n + 190; c.height = 74 + rows.length * (RH + 8);
    const G = c.getContext("2d"); G.imageSmoothingEnabled = false; G.fillStyle = "#1d231b"; G.fillRect(0, 0, c.width, c.height); G.direction = "rtl"; G.textAlign = "center"; G.fillStyle = "#f0ead8"; G.font = "bold 34px sans-serif"; G.fillText(title, c.width / 2, 48);
    for (let r = 0; r < rows.length; r++) {
      const q = rows[r], A = window.CRP[q.k], y0 = 74 + r * (RH + 8), im = new Image(); await new Promise(f => { im.onload = f; im.src = q.icon; }); const s = Math.min(150 / im.width, 130 / im.height), x = c.width - 95; G.drawImage(im, x - im.width * s / 2, y0 + W / 2 - 6 - im.height * s / 2, im.width * s, im.height * s); G.fillStyle = "#f0ead8"; G.font = "bold 24px sans-serif"; G.fillText(/stak/.test(q.name) ? "" : q.name, x, y0 + W + 22);
      q.cells.forEach(([k, label], i) => { // من اليمين إلى اليسار
        const win = new RegExp(COLD).test(k), c0 = scene({ w, h: w, ox: 17, oy: 23, season: win ? "winter" : undefined, snow: /snow/.test(k) ? 0.42 : undefined, cells: [[m, m, SO[k.replace(/^.:/, "")] || "wet", 0.5]] }), t = document.createElement("canvas"), g = (t.width = t.height = w * 2, t.getContext("2d", { willReadFrequently: true })); g.imageSmoothingEnabled = false; g.drawImage(c0, 0, 0, t.width, t.height);
        q.xy.map((p, j) => [p, j]).sort((a, b) => a[0][1] - b[0][1]).forEach(([p, j]) => { const px = A.plant(k, j), X = m * 2 + p[0] * 4 - A.BX, Y = m * 2 + p[1] * 4 - A.BY, I = g.getImageData(X, Y, A.W, A.H), d = I.data; for (let u = 0; u < px.length; u += 4) if (px[u + 3]) { for (let v = 0; v < 3; v++) d[u + v] += (px[u + v] - d[u + v]) * px[u + 3]; d[u + 3] = 255; } g.putImageData(I, X, Y); });
        const x0 = c.width - 190 - (i + 1) * (W + 8); G.drawImage(t, x0, y0, W, W); G.fillStyle = "#c9d8b4"; G.font = "21px sans-serif"; G.fillText(label, x0 + W / 2, y0 + W + 24);
      });
    }
    return c.toDataURL();
  }, [title, rows, COLD.source, SO]);
  fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, Buffer.from(url.split(",")[1], "base64")); console.log("✓", path.relative(ROOT, file));
}

(async () => {
  const b = await chromium.launch(), pg = await b.newPage(); pg.on("pageerror", e => console.log("خطأ", e.message)); await pg.setContent("<body></body>"); await pg.evaluate(PAGE);
  await pg.evaluate(require("./tomato_art.js").inject(BLK.slice(BLK.indexOf("var CRP = "), BLK.indexOf("(function () {\n  var g = function (X, Y)"))) + ";window.CRP = CRP;0"); for (const [n, f] of [["spring", "grass_spring"], ["winter", "grass_winter"], ["snow", "snow"]]) await pg.evaluate(([n, u]) => window.SOIL.load(n, u), [n, data(f + ".png")]);
  for (const [f, title, rows] of ROWS) await sheet(pg, path.join(ROOT, "pixel_previews", "tomato", f + ".png"), title, rows.map((cells, i) => ({ k: KX.k, name: f == "4_flower_count" ? ["عناية ضعيفة", "عناية متوسطة", "عناية ممتازة"][i] : f == "3_states" ? ["على الدعامة", "بلا دعامة"][i] : f == "1_with_stake" && i == 1 ? "حزمة دعامات" : KX.name, xy: KX.xy, icon: "data:image/png;base64," + fs.readFileSync(path.join(__dirname, "ref", "crops", (f == "1_with_stake" && i == 1 ? "rz_t_stak" : KX.icon) + ".png")).toString("base64"), cells }))); await b.close();
})();
