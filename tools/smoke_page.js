// يشغّل اللعبة كما يشغّلها ThornfieldLoader.js في Scriptable، ومكان WebView صفحة في Chromium. يستعمله tools/smoke.js
//   المشغّل الحقيقي يقرأ من نسخة على الجهاز. هنا تُقرأ الملفات من المستودع، ويُعطى الكود الملفات التي ينزّلها الجهاز وحدها:
//   الصورة المجمّعة (pack) لا تُعطى منفردة إلا إن اختلفت بصمتها، كما يفعل wanted() في المشغّل.
const fs = require("fs"), path = require("path"), P = require("./png.js");
const MAIN = "Thornfield_city_simulator.js", MODS = { ThornfieldBehavior: "ThornfieldBehavior.js", ThornfieldNPC: "ThornfieldNPC.js" }, LIST = "Thornfield/files.json";
const norm = p => p.split("/").map(s => s.trim().toLowerCase()).filter(s => s).join("/");

// ما ينزّله الجهاز من هذا المجلد: { files: {مسار: بصمة}, stale: [ملفات تخالف files.json] }
function deviceFiles(root) {
  const all = {}, walk = d => fs.readdirSync(path.join(root, d), { withFileTypes: true }).forEach(e => { const p = d + "/" + e.name; if (e.isDirectory()) walk(p); else if (p !== LIST && !p.endsWith(".md")) all[p] = P.gitSha(fs.readFileSync(path.join(root, p))); });
  walk("Thornfield"); [MAIN].concat(Object.values(MODS)).forEach(p => { all[p] = P.gitSha(fs.readFileSync(path.join(root, p))); });
  const lf = path.join(root, LIST), list = fs.existsSync(lf) ? JSON.parse(fs.readFileSync(lf, "utf8")) : null, packed = list && list.packed || {}, files = {}, stale = [];
  Object.keys(all).forEach(p => { if (packed[p] !== all[p]) files[p] = all[p]; });
  if (list) {
    Object.keys(files).forEach(p => { if (list.files[p] !== all[p]) stale.push(p); });
    Object.keys(list.files).concat(Object.keys(packed)).forEach(p => { if (!all[p]) stale.push(p + " (غير موجود)"); });
  }
  return { files, stale };
}

// opts: root مجلد اللعبة، home مجلد الجهاز (الحفظ يبقى فيه بين تشغيلين)، open() يعطي صفحة Playwright جديدة، edit(html) تعديل الصفحة قبل التحميل (للأخطاء المتعمّدة)
// يعيد { page, log, eval, close }. log: كل ما طبعته اللعبة وغلافها
async function launch(opts) {
  const root = opts.root, docs = path.join(opts.home, "Documents"), lib = path.join(opts.home, "Library"), log = [], timers = new Set();
  [docs, lib, path.join(lib, "thornfield_repo")].forEach(d => fs.mkdirSync(d, { recursive: true }));
  const files = opts.files || deviceFiles(root).files, index = {}; Object.keys(files).forEach(p => { index[norm(p)] = path.join(root, p); });
  fs.writeFileSync(path.join(lib, "thornfield_repo", ".manifest.json"), JSON.stringify({ v: 2, commit: "smoke", exact: true, files }));

  class Data { constructor(b) { this.b = b; } toBase64String() { return this.b.toString("base64"); } toRawString() { return this.b.toString("utf8"); } static fromBase64String(s) { return new Data(Buffer.from(s, "base64")); } static fromString(s) { return new Data(Buffer.from(s)); } }
  const mgr = (d, l) => ({ documentsDirectory: () => d, libraryDirectory: () => l, joinPath: (a, b) => path.join(a, b), fileExists: p => fs.existsSync(p), isDirectory: p => fs.statSync(p).isDirectory(), listContents: p => fs.readdirSync(p), readString: p => fs.readFileSync(p, "utf8"), read: p => new Data(fs.readFileSync(p)), writeString: (p, s) => fs.writeFileSync(p, s), write: (p, x) => fs.writeFileSync(p, x.b), remove: p => fs.rmSync(p, { recursive: true }), createDirectory: p => fs.mkdirSync(p, { recursive: true }), move: (a, b) => fs.renameSync(a, b), copy: (a, b) => fs.copyFileSync(a, b), downloadFileFromiCloud: async () => {} });
  const FileManager = { local: () => mgr(docs, lib), iCloud: () => { throw new Error("لا iCloud في الفحص"); } };
  class Timer { constructor() { this.timeInterval = 0; this.repeats = false; } schedule(f) { this.id = Timer.go(this.timeInterval, this.repeats, f); } invalidate() { clearInterval(this.id); clearTimeout(this.id); timers.delete(this.id); }
    static go(ms, rep, f) { const id = rep ? setInterval(f, ms) : setTimeout(() => { timers.delete(id); f(); }, ms); timers.add(id); return id; } static schedule(ms, rep, f) { const t = new Timer(); t.id = Timer.go(ms, rep, f); return t; } }
  const Device = { model: () => "iPad (smoke)", systemName: () => "iPadOS", systemVersion: () => "18.7.1", screenSize: () => ({ width: 810, height: 1080 }) };
  const con = {}; ["log", "warn", "error"].forEach(k => { con[k] = (...a) => { log.push([k, a.map(String).join(" ")]); }; });

  const page = await opts.open(); let shut, view = null, n = 0; const closed = new Promise(r => { shut = r; });
  class WebView {
    constructor() { view = this; this.shouldAllowRequest = null; }
    async loadHTML(h) { if (opts.edit) h = opts.edit(h); const f = path.join(opts.home, "page" + ++n + ".html"); fs.writeFileSync(f, h); await page.goto("file://" + f, { waitUntil: "load", timeout: 180000 }); fs.rmSync(f); }
    async evaluateJavaScript(s) { return page.evaluate(s); }
    present() { return closed; }
  }
  // روابط thorn…:// : الجهاز يسأل shouldAllowRequest عنها قبل فتحها
  const cdp = await page.context().newCDPSession(page); await cdp.send("Page.enable");
  const urls = {}; cdp.on("Page.frameRequestedNavigation", e => { if (/^thorn[a-z]+:/.test(e.url) && view && view.shouldAllowRequest) { const k = e.url.split(":")[0]; urls[k] = (urls[k] || 0) + 1; view.shouldAllowRequest({ url: e.url }); } });

  const mods = {}, importModule = name => {
    const k = String(name).replace(/\.js$/, ""); if (mods[k]) return mods[k]; const p = MODS[k] && index[norm(MODS[k])]; if (!p) throw new Error("وحدة غير معروفة: " + name);
    const m = { exports: {} }; new Function("module", "exports", "importModule", "console", fs.readFileSync(p, "utf8"))(m, m.exports, importModule, con); return (mods[k] = m.exports);
  };
  const REMOTE = { root: "Thornfield", imageSub: "images", read: async key => index[key] ? fs.readFileSync(index[key]).toString("base64") : null };
  const G = { importModule, THORNFIELD_REMOTE: REMOTE, module: { exports: {} }, FileManager, Data, Timer, Device, WebView, console: con, Pasteboard: { copyString() {} }, Script: { complete() {} }, Alert: class { addAction() {} async presentAlert() {} } };
  const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor; let failed = null;
  const run = new AsyncFunction(...Object.keys(G), fs.readFileSync(index[norm(MAIN)], "utf8"))(...Object.values(G)).catch(e => { failed = e; });
  const stop = () => { timers.forEach(t => { clearInterval(t); clearTimeout(t); }); timers.clear(); };
  while (!failed && !log.some(l => l[1].indexOf("حُمّلت الصفحة") >= 0) && !(opts.ready && await opts.ready(page).catch(() => false))) await new Promise(r => setTimeout(r, 100));
  if (failed) { stop(); throw failed; }
  return { page, log, urls, docs, close: async () => { shut(); await run; stop(); await page.context().close(); if (failed) throw failed; } };
}
module.exports = { launch, deviceFiles };
