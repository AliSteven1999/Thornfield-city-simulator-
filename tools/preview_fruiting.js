// معاينة الخيار والكوسا والفلفل والباذنجان والفاصولياء: node tools/preview_fruiting.js ، واللوحات في pixel_previews/fruiting .
// الرسّام CRP من ThornfieldBehavior.js، فلا تختلف المعاينة عن اللعبة.
const fs = require("fs"), path = require("path"), { chromium } = require("playwright"), { PAGE, data } = require("./preview_soil.js"), ROOT = path.join(__dirname, "..");
const SRC = fs.readFileSync(path.join(ROOT, "ThornfieldBehavior.js"), "utf8"), BLK = SRC.slice(SRC.indexOf("// @@V145_BEGIN"), SRC.indexOf("// @@V145_END"));

const SO = { wilt: "dry", dead: "crust", rot: "flood", frost: "frozen", snow: "frozen" }, COLD = /frost|snow|bare/, TWO = [[5, 13], [15, 16]], FOUR = [[5, 7], [15, 7], [5, 16.5], [15, 16.5]];
const KS = { cucu: ["الخيار", "kt_cuc", TWO], zucc: ["الكوسا", "ig_zucch", [[10, 13]]], pepp: ["الفلفل", "ig_bellp", FOUR], eggp: ["الباذنجان", "ig_egg_pl", TWO], bean: ["الفاصولياء", "ig_gbeans", FOUR], peas: ["البازلاء", "ig_peas", TWO], grap: ["العنب", "ig_grapes", [[10, 13]]], corn: ["الذرة", "ig_corn", FOUR], wmel: ["البطيخ", "ig_wmelon", [[10, 13]]], melo: ["الشمام", "ig_melon", [[10, 13]]], pump: ["القرع", "ig_pumpkin", [[10, 13]]], straw: ["الفراولة", "ig_strawb", FOUR], rasp: ["التوت الأحمر", "ig_raspb", [[10, 13]]], blkb: ["التوت الأسود", "ig_blackb", [[10, 13]]] };
const G = [["seed", "بذرة"], ["sprout", "بادرة"], ["young", "نبتة"], ["blos", "مزهرة"], ["forming", "ثمر صغير"], ["ready", "ناضجة"], ["over", "فات قطافها"]], S = [["wilt", "ذابلة"], ["saved", "أُنقذت"], ["dead", "ميتة"], ["rot", "متعفنة"], ["yell", "صفرة الخريف"], ["frost", "قتلها الصقيع"], ["snow", "تحت الثلج"]];
const pre = (p, L) => L.map(q => [/^(seed|sprout)$/.test(q[0]) ? q[0] : p + q[0], q[1]]);
const SHEETS = [["1_stages", "مراحل النمو", [["cucu", pre("S:", G), "خيار مدعوم"], ["cucu", pre("N:", G), "خيار زاحف"], ["zucc", G], ["pepp", G], ["eggp", G], ["bean", G]]], ["2_states", "الحالات", [["cucu", pre("S:", S)], ["zucc", S], ["pepp", S], ["eggp", S], ["bean", S]]],
  ["3_stakes_and_fruit", "الدعامة والقطف", [["cucu", [["S:pick", "قُطف بعضه"], ["N:pick", "زاحف قُطف بعضه"], ["S:young", "رُبط صغيرًا"], ["pole", "بقيت الدعامة"], ["stump", "بعد القطع"]]], ["eggp", [["N:ready", "مال من ثقل ثمره"], ["S:ready", "على الدعامة"], ["S:over", "فات قطافه"], ["pick", "قُطف بعضه"], ["stump", "بعد القطع"]]], ["pepp", [["blos", "مزهر"], ["turn", "أخضر مكتمل"], ["ready", "يتلوّن"], ["pick", "قُطف بعضه"], ["stump", "بعد القطع"]]], ["zucc", [["turn", "تكبر"], ["ready", "أوان القطف"], ["over", "كبرت وقسَت"], ["pick", "قُطف بعضها"], ["stump", "بعد القطع"]]], ["bean", [["blos", "مزهرة"], ["ready", "قرون طرية"], ["pick", "قُطف بعضها"], ["over", "يبست القرون"], ["stump", "بعد القطع"]]]]]];
// البازلاء في لوحاتها: node tools/preview_fruiting.js peas
const PS = S.map(q => q[0] == "yell" ? ["yell", "صفرة الحر"] : q);
SHEETS.push(["../peas/1_stages", "مراحل البازلاء", [["peas", pre("S:", G), "على دعامة"], ["peas", pre("N:", G), "بلا دعامة"]]], ["../peas/2_states", "حالات البازلاء", [["peas", pre("S:", PS), "على دعامة"], ["peas", pre("N:", PS), "بلا دعامة"]]],
  ["../peas/3_stakes_and_pick", "الدعامة والقطف", [["peas", [["young", "قبل الربط"], ["S:young", "رُبطت"], ["S:turn", "قرون تمتلئ"], ["S:pick", "قُطف بعضها"], ["pole", "بقيت الدعامة"], ["stump", "بعد القطع"]]]]]);
// العنب: node tools/preview_fruiting.js grape
const V = p => [[p + "blos", "مزهرة"], [p + "forming", "حصرم"], [p + "turn", "يتلوّن"], [p + "ready", "ناضجة"], [p + "over", "ذبل كالزبيب"]], O = "/rrrrrr+";
SHEETS.push(["../grape/1_stages", "العنب: السنة الأولى", [["grap", [["seed", "شتلة"], ["sprout", "تتفتح براعمها"], ["S:young", "كرمة صغيرة"], ...V("S:")], "على دعامة"], ["grap", [["seed", "شتلة"], ["sprout", "تتفتح براعمها"], ["N:young", "كرمة صغيرة"], ...V("N:")], "بلا دعامة"]]],
  ["../grape/2_years", "دورة السنة بعدها", [["grap", [["S:bare", "شتاء، لم تُقلَّم"], ["S:barep", "شتاء، مقلَّمة"], ["S:barepw", "تحت الثلج"], ["S:budp", "أول الربيع"], ["S:ready/------+", "أورقت"], ["S:blos/ffbfff+", "مزهرة"], ["S:ready" + O, "ناضجة"], ["S:yell/------+", "صفرة الخريف"]], "على دعامة"], ["grap", [["N:bare", "شتاء، لم تُقلَّم"], ["N:barep", "شتاء، مقلَّمة"], ["N:barew", "تحت الثلج"], ["N:bud", "أول الربيع"], ["N:ready/------+", "أورقت"], ["N:blos/ffbfff+", "مزهرة"], ["N:ready" + O, "ناضجة"], ["N:yell/------+", "صفرة الخريف"]], "بلا دعامة"]]],
  ["../grape/3_states", "حالات العنب", [["grap", [["S:wilt/ttt-t-", "ذابلة"], ["S:saved/ttt-t-", "أُنقذت"], ["S:dead/------", "ميتة"], ["S:rot/xx--x-", "متعفنة"], ["S:snow/------+", "ثلج مبكر"], ["S:pick", "قُطف بعضها"], ["pole", "بقيت الدعامة"]], "على دعامة"], ["grap", [["N:wilt/ttt-t-", "ذابلة"], ["N:saved/ttt-t-", "أُنقذت"], ["N:dead/------", "ميتة"], ["N:rot/xx--x-", "متعفنة"], ["N:snow/------+", "ثلج مبكر"], ["N:pick", "قُطف بعضها"], ["N:ready/rxr-xr", "عناقيد تعفنت"]], "بلا دعامة"]]]);
// الذرة: node tools/preview_fruiting.js corn
SHEETS.push(["../corn/1_stages", "مراحل الذرة", [["corn", [["seed", "حبة"], ["sprout", "نصل ملفوف"], ["young", "نبتة"], ["grown", "ساق طويلة"], ["blos", "شرابة وحرير"]]], ["corn", [["forming", "عرنوس صغير"], ["turn", "يمتلئ"], ["ready", "ناضجة"], ["pick", "قُطف بعضها"], ["over", "يبست على سيقانها"]]]]],
  ["../corn/2_states", "حالات الذرة", [["corn", [["wilt", "ذابلة"], ["saved", "أُنقذت"], ["dead", "ميتة"], ["rot", "متعفنة"], ["frost", "قتلها الصقيع"]]], ["corn", [["yell", "صفرة الخريف"], ["snow", "تحت الثلج"], ["L:ready", "أمالتها الريح"], ["ready/xx,rx", "عرانيس تعفنت"], ["stump", "بعد القطع"]]]]]);
// البطيخ والشمام والقرع: node tools/preview_fruiting.js melons
const M1 = [["seed", "بذرة"], ["sprout", "بادرة"], ["young", "نبتة"], ["grown", "تمد عروشها"], ["blos", "مزهرة"], ["forming", "ثمر صغير"], ["turn", "يكبر"], ["ready", "ناضج"]], M2 = [["over", "تخطّى نضجه"], ["pick", "قُطف بعضه"], ["wilt", "ذابلة"], ["dead", "ميتة"], ["rot", "متعفنة"], ["yell", "صفرة آخر العمر"], ["frost", "قتلها الصقيع"], ["snow", "تحت الثلج"]];
SHEETS.push(["../melons/1_stages", "مراحل البطيخ والشمام والقرع", ["wmel", "melo", "pump"].map(k => [k, M1])], ["../melons/2_states", "حالات البطيخ والشمام والقرع", ["wmel", "melo", "pump"].map(k => [k, M2])]);
// الفراولة وتوت العليق والتوت الأسود: node tools/preview_fruiting.js berries
const B3 = ["straw", "rasp", "blkb"], each = L => B3.map(k => [k, L(k == "straw" ? "-----" : "----------", k)]);
SHEETS.push(["../berries/1_stages", "الفراولة والتوتان: السنة الأولى", each(() => [["seed", "شتلة"], ["sprout", "تتفتح براعمها"], ["young", "نبتة صغيرة"], ["grown", "تكبر"], ["blos", "مزهرة"], ["forming", "ثمر صغير"], ["turn", "يتلوّن"], ["ready", "ناضجة"]])],
  ["../berries/2_years", "دورة السنة بعدها", each((e, k) => [["bare", k == "straw" ? "شتاء" : "شتاء، لم تُقلَّم"], ["barep", k == "straw" ? "شتاء" : "شتاء، مقلَّمة"], ["barepw", "تحت الثلج"], ["budp", "أول الربيع"], ["ready/" + e + "+", "أورقت"], ["blos/" + "ffbf-fb-ff".slice(0, e.length) + "+", "مزهرة"], ["ready/" + "rrtr-rrrrt".slice(0, e.length) + "+", "ناضجة"], ["yell/" + e + "+", "صفرة الخريف"]])],
  ["../berries/3_states", "حالات الفراولة والتوتين", each(e => [["pick", "قُطف بعضها"], ["over", "فات قطافها"], ["wilt", "ذابلة"], ["saved", "أُنقذت"], ["dead/" + e, "ميتة"], ["rot", "متعفنة"], ["snow/" + e, "ثلج مبكر"]])]);

async function sheet(pg, file, title, rows) {
  const url = await pg.evaluate(async ([title, rows, COLD, SO]) => {
    const { scene, P } = window.SOIL, z = 2, m = 12, w = P + 2 * m, W = w * 2 * z, n = Math.max(...rows.map(r => r.cells.length)), RH = W + 34, c = document.createElement("canvas"); c.width = (W + 8) * n + 190; c.height = 74 + rows.length * (RH + 8);
    const G = c.getContext("2d"); G.imageSmoothingEnabled = false; G.fillStyle = "#1d231b"; G.fillRect(0, 0, c.width, c.height); G.direction = "rtl"; G.textAlign = "center"; G.fillStyle = "#f0ead8"; G.font = "bold 34px sans-serif"; G.fillText(title, c.width / 2, 48);
    for (let r = 0; r < rows.length; r++) {
      const q = rows[r], A = window.CRP[q.k], y0 = 74 + r * (RH + 8), im = new Image(); await new Promise(f => { im.onload = f; im.src = q.icon; }); const s = Math.min(150 / im.width, 130 / im.height), x = c.width - 95; G.drawImage(im, x - im.width * s / 2, y0 + W / 2 - 6 - im.height * s / 2, im.width * s, im.height * s); G.fillStyle = "#f0ead8"; G.font = "bold 24px sans-serif"; G.fillText(/stak/.test(q.name) ? "" : q.name, x, y0 + W + 22);
      q.cells.forEach(([k, label], i) => { // من اليمين إلى اليسار
        const win = new RegExp(COLD).test(k), c0 = scene({ w, h: w, ox: 17, oy: 23, season: win ? "winter" : undefined, snow: /snow|bare.*w/.test(k) ? 0.42 : undefined, cells: [[m, m, SO[k.replace(/^.:/, "").split("/")[0]] || "wet", 0.5]] }), t = document.createElement("canvas"), g = (t.width = t.height = w * 2, t.getContext("2d", { willReadFrequently: true })); g.imageSmoothingEnabled = false; g.drawImage(c0, 0, 0, t.width, t.height);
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
  for (const [f, title, rows] of SHEETS.filter(q => !process.argv[2] || q[0].includes(process.argv[2]))) await sheet(pg, path.join(ROOT, "pixel_previews", "fruiting", f + ".png"), title, rows.map(([k, cells, nm]) => ({ k, name: nm || KS[k][0], xy: KS[k][2], icon: "data:image/png;base64," + fs.readFileSync(path.join(__dirname, "ref", "crops", KS[k][1] + ".png")).toString("base64"), cells }))); await b.close();
})();
