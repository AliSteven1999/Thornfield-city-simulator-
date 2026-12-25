// ======================================================
// معاينة الجذور والورقيات (تُشغَّل على الحاسوب، لا داخل اللعبة):
//   node tools/preview_crops.js
// ترسم مراحل كل محصول وحالاته في بقعة محروثة كاملة، وبجانبه صورة غرضه في سلة الجيران (tools/ref/crops).
// الرسّام CRP ومواضع النبتات (ltReg) مأخوذان من ThornfieldBehavior.js، فلا تختلف المعاينة عن اللعبة.
// اللوحات في pixel_previews/roots و pixel_previews/leafy .
// ======================================================
const fs = require("fs"), path = require("path"), { chromium } = require("playwright"), { PAGE, data } = require("./preview_soil.js"), ROOT = path.join(__dirname, "..");
const SRC = fs.readFileSync(path.join(ROOT, "ThornfieldBehavior.js"), "utf8"), BLK = SRC.slice(SRC.indexOf("// @@V145_BEGIN"), SRC.indexOf("// @@V145_END"));

// بيانات الأصناف من اللعبة: يُنفَّذ سطرها هنا بدوال وهمية تجمع ما يلزم المعاينة
const RZ = {}; for (const m of SRC.matchAll(/\b(\w{4,6}): \["[^"]+", \d+, \d+, \[[\d, ]*\], \d+, "s[hu]"/g)) RZ[m[1]] = [0, 0, 0, [], 0, "sh"];
const K = new Function("RZ_SD", "FR_LIFE", "IG", "var RZ_BL = {}, VG_IT = {}, K = {}; function ltReg(k, o) { K[k] = o; } IG.ig_turnip = {};" + BLK + ";return K;")(new Proxy(RZ, { get: (t, k) => t[k] || [0, 0, 0, [], 0, "sh"] }), {}, {});

const SO = { wilt: "dry", dead: "crust", wood: "dry", rot: "flood", bolt: "dry", flower: "dry", frost: "frozen", dorm: "frozen", snow: "frozen" }, COLD = /frost|dorm|snow/;
const ST = [["seed", "بذرة"], ["sprout", "بادرة"], ["young", "نبتة"], ["forming", "تتكوّن"], ["ready", "جاهزة"]];
const NM = { wilt: "ذابلة", saved: "أُنقذت من العطش", dead: "ميتة", rot: "متعفنة", bolt: "طلع زهرها", flower: "مزهرة", wood: "قاسية", frost: "قتلها الصقيع", dorm: "ساكنة شتاءً", snow: "تحت الثلج", hole: "بعد القلع", left: "بقيت درنات", stump: "بعد آخر قصة", cut: "تعود بعد القص", side: "فروع جانبية", yell: "صفرة الخريف" };
const BAD = k => { const o = K[k], cut = o.cuts > 1; return ["wilt", "saved", "dead", "rot"].concat(o.over == "wood" || o.over == "split" ? ["wood"] : o.over == "none" ? [] : ["bolt", "flower"], o.yl ? ["yell"] : [], o.cold == "dorm" ? ["dorm"] : ["frost"], ["snow"], o.yn ? ["left"] : [], o.root ? ["hole"] : cut ? [o.side ? "side" : "cut", "stump"] : ["stump"]); };
const nm = (k, s) => s == "wood" && K[k].over == "split" ? "انفلق رأسه" : s == "stump" && !(K[k].cuts > 1) ? "بعد القطع" : s == "stump" && K[k].cuts > 50 ? "بعد القص مباشرة" : NM[s];

const roots = Object.keys(K).slice(0, 7), leafy = Object.keys(K).slice(7), SHEETS = [
  ["roots", "1_stages", "الجذور: مراحل النمو", roots, k => ST], ["roots", "2_states", "الجذور: الحالات", roots, k => BAD(k).map(s => [s, nm(k, s)])],
  ["leafy", "1_stages_a", "الورقيات: مراحل النمو (١)", leafy.slice(0, 6), k => ST], ["leafy", "2_stages_b", "الورقيات: مراحل النمو (٢)", leafy.slice(6), k => ST],
  ["leafy", "3_states_a", "الورقيات: الحالات (١)", leafy.slice(0, 6), k => BAD(k).map(s => [s, nm(k, s)])], ["leafy", "4_states_b", "الورقيات: الحالات (٢)", leafy.slice(6), k => BAD(k).map(s => [s, nm(k, s)])]];

async function sheet(pg, file, title, rows) {
  const url = await pg.evaluate(async ([title, rows, COLD, SO]) => {
    const { scene, P } = window.SOIL, z = 2, m = 12, w = P + 2 * m, W = w * 2 * z, n = Math.max(...rows.map(r => r.cells.length)), RH = W + 34, c = document.createElement("canvas"); c.width = (W + 8) * n + 190; c.height = 74 + rows.length * (RH + 8);
    const G = c.getContext("2d"); G.imageSmoothingEnabled = false; G.fillStyle = "#1d231b"; G.fillRect(0, 0, c.width, c.height); G.direction = "rtl"; G.textAlign = "center"; G.fillStyle = "#f0ead8"; G.font = "bold 34px sans-serif"; G.fillText(title, c.width / 2, 48);
    for (let r = 0; r < rows.length; r++) {
      const q = rows[r], A = window.CRP[q.k], y0 = 74 + r * (RH + 8), im = new Image(); await new Promise(f => { im.onload = f; im.src = q.icon; }); const s = Math.min(150 / im.width, 130 / im.height), x = c.width - 95; G.drawImage(im, x - im.width * s / 2, y0 + W / 2 - 6 - im.height * s / 2, im.width * s, im.height * s); G.fillStyle = "#f0ead8"; G.font = "bold 24px sans-serif"; G.fillText(q.name, x, y0 + W + 22);
      q.cells.forEach(([k, label], i) => { // من اليمين إلى اليسار
        const win = new RegExp(COLD).test(k), c0 = scene({ w, h: w, ox: 17, oy: 23, season: win ? "winter" : undefined, snow: k == "snow" ? 0.42 : undefined, cells: [[m, m, SO[k] || "wet", 0.5]] }), t = document.createElement("canvas"), g = (t.width = t.height = w * 2, t.getContext("2d", { willReadFrequently: true })); g.imageSmoothingEnabled = false; g.drawImage(c0, 0, 0, t.width, t.height);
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
  await pg.evaluate(BLK.slice(BLK.indexOf("var CRP = "), BLK.indexOf("(function () {\n  var g = function (X, Y)")) + ";window.CRP = CRP;0"); for (const [n, f] of [["spring", "grass_spring"], ["winter", "grass_winter"], ["snow", "snow"]]) await pg.evaluate(([n, u]) => window.SOIL.load(n, u), [n, data(f + ".png")]);
  for (const [dir, f, title, L, cells] of SHEETS) await sheet(pg, path.join(ROOT, "pixel_previews", dir, f + ".png"), title, L.map(k => ({ k, name: K[k].n, xy: K[k].xy, icon: "data:image/png;base64," + fs.readFileSync(path.join(__dirname, "ref", "crops", K[k].it + ".png")).toString("base64"), cells: cells(k) }))); await b.close();
})();
