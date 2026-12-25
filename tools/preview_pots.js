// معاينة الأصص ونباتاتها: node tools/preview_pots.js ، واللوحات في pixel_previews/pots . ولرسم لوحة واحدة: node tools/preview_pots.js states
// تُفتح اللعبة نفسها ويرسم رسّامها PTA كل خانة، فلا تختلف المعاينة عن اللعبة.
const fs = require("fs"), path = require("path"), { chromium } = require("playwright"), ROOT = path.join(__dirname, ".."), OUT = path.join(ROOT, "pixel_previews", "pots");

function build() { // يجمع صفحة اللعبة كما يجمعها Scriptable، من ملفات المستودع
  const files = new Map(); (function walk(d) { for (const f of fs.readdirSync(d, { withFileTypes: true })) { if (f.name == ".git" || f.name == "node_modules") continue; const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else files.set(path.relative(ROOT, p).split(path.sep).map(s => s.trim().toLowerCase()).join("/"), p); } })(ROOT);
  const data = b => ({ toBase64String: () => b.toString("base64"), toRawString: () => b.toString("utf8") }), F = { documentsDirectory: () => "/none", joinPath: (a, b) => a + "/" + b, fileExists: () => false };
  let out; Object.assign(global, { Data: { fromBase64String: s => data(Buffer.from(s, "base64")) }, FileManager: { local: () => F, iCloud: () => F }, Script: { complete() { } }, WebView: class { async loadHTML(h) { out = h; } async present() { } } });
  const imp = n => { const m = { exports: {} }; new Function("module", "exports", "importModule", fs.readFileSync(path.join(ROOT, n + ".js"), "utf8"))(m, m.exports, imp); return m.exports; };
  const remote = { root: "Thornfield", imageSub: "images", read: async k => files.has(k) ? fs.readFileSync(files.get(k)).toString("base64") : null }, Fn = Object.getPrototypeOf(async function () { }).constructor;
  return new Fn("importModule", "THORNFIELD_REMOTE", "module", fs.readFileSync(path.join(ROOT, "Thornfield_city_simulator.js"), "utf8"))(imp, remote, {}).then(() => out);
}

const NAME = { dais: "أقحوان", viol: "بنفسج", mint: "نعناع", cact: "صبّار", basi: "ريحان", thym: "زعتر", rose: "إكليل الجبل", pars: "بقدونس", scal: "بصل أخضر", blub: "توت أزرق", straw: "فراولة", lett: "خس", lavp: "خزامى", bego: "بيغونيا", succ: "عُصارية", fern: "سرخس", cows: "زهرة الربيع", carn: "قرنفل" };
const SZ = { rose: "l", blub: "l", cact: "s", succ: "s" }, FULL = { dais: "ffbffsf", viol: "ffbffsf", cows: "ffbff", carn: "ffbff", lavp: "fffbffffb", bego: "fffbffffb", cact: "f--", succ: "f-", blub: "rrtgrrtgrrgg", straw: "rrtgf" };
const P = (k, st, md, x, o) => Object.assign({ sz: st == "seed" || st == "sprout" ? "s" : SZ[k] || "m", so: k == "blub" ? 2 : 1, w: 0.7, dish: 1, pl: Object.assign({ k, st, sd: 3, md: md || [], slots: st == "ready" ? FULL[k] || "" : "" }, x) }, o);
const GROW = k => [k == "blub" || k == "straw" ? ["شتلة", P(k, "plug", [], null, { sz: "s" })] : ["بذور", P(k, "seed")], ["بادرة", P(k, "sprout")], ["نبتة صغيرة", P(k, "young")], ["تكبر", P(k, "grown")]];
const STG = {
  1: ["نباتات النافذة", { dais: [["براعم", { slots: "bbbb-b-" }], ["مزهر", {}], ["ذبل زهره", { slots: "ssfss-s" }]], mint: [["كثيف", {}], ["بعد القص", { st: "cut" }], ["يعود", { st: "grown" }]], viol: [["براعم", { slots: "bbbb-b-" }], ["مزهر", {}], ["ذبل زهره", { slots: "ssfss-s" }]], cact: [["مكتمل", { slots: "---" }], ["برعم صيفي", { slots: "b--" }], ["مزهر", {}]] }],
  2: ["الأعشاب", { basi: 0, thym: [["كثيف", {}], ["مزهر", { slots: "f" }], ["بعد القص", { st: "cut" }]], rose: [["كثيف", {}], ["مزهر", { slots: "f" }], ["بعد القص", { st: "cut" }]], pars: 0, scal: 0 }],
  3: ["المثمرة والخس", { blub: [["مزهر", { slots: "ffbffbffbffb" }], ["ثمر أخضر", { slots: "gggfgggfgggg" }], ["ناضج", {}]], straw: [["مزهرة", { slots: "ffbfb" }], ["ثمر أخضر", { slots: "ggggf" }], ["ناضجة", {}]], lett: [["مكتمل", {}], ["فات قطافه", { md: ["over"] }], ["عطشان", { md: ["thirst"] }]] }],
  4: ["نباتات محل روزاليند", { lavp: 1, bego: 1, succ: [["مكتملة", { slots: "--" }], ["برعم", { slots: "b-" }], ["مزهرة", {}]], fern: [["مكتمل", {}], ["عطشان", { md: ["thirst"] }], ["ذابل", { md: ["wilt"] }]], cows: 1, carn: 1 }]
};
const HERB = [["كثيف", {}], ["بعد القص", { st: "cut" }], ["يعود", { st: "grown" }]], BLOOM = [["براعم", { slots: "bbbbbbbbb" }], ["مزهرة", {}], ["ذبل زهرها", { slots: "sssfsssfs" }]];
const ST = [["عطشى", ["thirst"], { w: 0.12 }], ["ذابلة", ["wilt"], { w: 0.05, gap: 1, cr: 1 }], ["أُنقذت", ["saved"], {}], ["ماتت عطشًا", ["dead"], { w: 0.02, gap: 1, cr: 1 }], ["غرقت", ["yell"], { w: 1.45, dw: 1, wt: 1 }], ["تعفنت", ["rot"], { w: 1.45, dw: 1, wt: 2 }], ["شحبت في الظل", ["pale"], {}], ["مالت إلى الضوء", [], {}, { lean: 0.75 }], ["قتلها الصقيع", ["frost"], {}], ["تحت الثلج", ["snow"], { w: 0.56 }]];
const states = ks => ks.map(k => [NAME[k], ST.map(q => [q[0], P(k, "ready", q[1], Object.assign({}, q[3], /^(cact|succ)$/.test(k) && /dead|rot|frost/.test(q[1]) ? { slots: "---" } : null), q[2])])]);
const mint = o => P("mint", "ready", [], {}, o), E = (sz, o) => Object.assign({ sz, dish: 1 }, o);
const SHEETS = Object.keys(STG).map(n => [n + "_stages", STG[n][0], Object.keys(STG[n][1]).map(k => [NAME[k], GROW(k).concat((STG[n][1][k] == 1 ? BLOOM : STG[n][1][k] || HERB).map(q => [q[0], P(k, q[1].st || "ready", q[1].md, q[1])]))])]).concat([
  ["5_states", "حالات نباتات النافذة", states(["dais", "mint", "viol", "cact"])], ["6_states", "حالات الأعشاب والتوت", states(["basi", "thym", "rose", "blub"])],
  ["7_pots", "الأصيص نفسه", [["صغير", "s"], ["متوسط", "m"], ["كبير", "l"]].map(q => [q[0], [["بلا صحن", E(q[1], { dish: 0 })], ["بصحنه", E(q[1])], ["تربة جافة", E(q[1], { so: 1, w: 0.02, gap: 1, cr: 1 })], ["رطبة", E(q[1], { so: 1, w: 0.7 })], ["غارقة", E(q[1], { so: 1, w: 1.45, dw: 1 })], ["حمضية", E(q[1], { so: 2, w: 0.7 })], ["أملاح بيضاء", E(q[1], { so: 1, w: 0.4, sal: 0.75 })], ["طحلب", E(q[1], { so: 1, w: 1, al: 0.8 })], ["جدار مبلول", E(q[1], { so: 1, w: 1, wt: 2, di: 0.7 })]]])
    .concat([["بنبتته", [["مدكوكة", E("m", { so: 1, w: 0.4, cm: 1 })], ["خرجت الجذور", mint({ rt: 1, dish: 0 })], ["ورق سقط", mint({ li: 4 })], ["أملاح", mint({ sal: 0.75 })], ["طحلب", mint({ al: 0.8 })], ["صحن ممتلئ", mint({ dw: 1, w: 1 })], ["انكمش ترابها", mint({ w: 0.05, gap: 1, cr: 1 })], ["متسخ", mint({ di: 0.7 })]]]])],
  ["8_things", "ما يخرج من الأصيص", [["", [["صحن", { x: "dish", s: { sz: 1 } }], ["فيه ماء", { x: "dish", s: { sz: 1, ml: 90 } }], ["كومة صغيرة", { x: "heap", s: { L: 0.5 } }], ["كومة كبيرة", { x: "heap", s: { L: 9 } }], ["تراب حمضي", { x: "heap", s: { L: 3, so: "acid" } }]]], ["عارية الجذور", ["dais", "mint", "viol", "cact", "blub"].map(k => [NAME[k], { x: "bare", s: { pl: { k, a: 150, lv: 1, sd: 3, sl: k == "blub" || k == "cact" ? null : [3, 3, 1, 3, 3, -1, 3] } } }])], ["عقلة", ["mint", "basi"].flatMap(k => [[NAME[k], { x: "cutg", s: { k, b: 0 } }], ["ذبلت", { x: "cutg", s: { k, b: 200 } }]])], ["في الكأس", [["أول يوم", { g: { k: "mint", a: 0, d: 0 } }], ["بدأت جذورها", { g: { k: "mint", a: 4, d: 0 } }], ["جاهزة للغرس", { g: { k: "mint", a: 9, d: 0 } }]]]]]
]);

(async () => {
  const html = await build(), b = await chromium.launch(), p = await b.newPage(); p.on("pageerror", e => console.log("خطأ", e.message));
  await p.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : g.call(this, t, ...a); }; });
  await p.route("http://t.test/", r => r.fulfill({ contentType: "text/html", body: html })); await p.goto("http://t.test/"); await p.waitForFunction(() => typeof PTA == "object" && player, null, { timeout: 40000 });
  fs.mkdirSync(OUT, { recursive: true });
  for (const [f, title, rows] of SHEETS.filter(q => !process.argv[2] || q[0].includes(process.argv[2]))) {
    const u = await p.evaluate(([title, rows]) => {
      const z = 3, im = o => o.x ? ptXIm(o.x, o.s) : o.g ? (() => { const id = fuDynNew("kt_glass"), s = fuSt(id); s.ctg = o.g; s.fill = 170; const c = fuIco(id); fuDynKill(id); return c; })() : PTA.im(o), I = rows.map(r => r[1].map(c => im(c[1]))), n = Math.max(...rows.map(r => r[1].length)), cw = 62 * z, hh = I.map(L => Math.max(34, ...L.map(c => c.height + 6)) * z), c = document.createElement("canvas"); c.width = n * (cw + 8) + 200; c.height = 76 + hh.reduce((a, h) => a + h + 44, 0);
      const g = c.getContext("2d"); g.imageSmoothingEnabled = false; g.fillStyle = "#2a2622"; g.fillRect(0, 0, c.width, c.height); g.direction = "rtl"; g.textAlign = "center"; g.fillStyle = "#f0ead8"; g.font = "bold 34px sans-serif"; g.fillText(title, c.width / 2, 48);
      let y = 76; rows.forEach((r, j) => { g.fillStyle = "#f0ead8"; g.font = "bold 25px sans-serif"; g.fillText(r[0], c.width - 100, y + hh[j] / 2 + 8); r[1].forEach((q, i) => { const x = c.width - 200 - (i + 1) * (cw + 8), m = I[j][i], w = m.width * z, h = m.height * z; g.fillStyle = "#cfc7b4"; g.fillRect(x, y, cw, hh[j]); g.fillStyle = "#b9b09c"; g.fillRect(x, y + hh[j] - 24, cw, 24); g.drawImage(m, Math.round(x + cw / 2 - (m._cx != null ? m._cx * z : w / 2)), y + hh[j] - 9 - h, w, h); g.fillStyle = "#d9d2bd"; g.font = "21px sans-serif"; g.fillText(q[0], x + cw / 2, y + hh[j] + 27); }); y += hh[j] + 44; }); return c.toDataURL();
    }, [title, rows]);
    fs.writeFileSync(path.join(OUT, f + ".png"), Buffer.from(u.split(",")[1], "base64")); console.log("✓", path.relative(ROOT, path.join(OUT, f + ".png")));
  }
  await b.close();
})();
