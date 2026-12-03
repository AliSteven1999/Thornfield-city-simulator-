// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: cyan; icon-glyph: sf:map;
// ======================================================
// Thornfield — مشغّل من GitHub
// الصق هذا الملف وحده في Scriptable وشغّله: يجلب المدينة (السكربت + التصرفات + الصور)
// من المستودع ويشغّلها مباشرة، كأن السكربت الكامل موجود عندك. لا يحفظ أي ملف في مجلد Scriptable.
// أي تحديث ترفعه على GitHub يظهر في التشغيل التالي تلقائيًا.
// بدون إنترنت: يشغّل آخر نسخة نجحت (الكود فقط محفوظ مؤقتًا؛ الصور تُقرأ من مجلد Thornfield إن وُجد).
// ======================================================

const OWNER = "AliSteven1999";
const REPO = "Thornfield-city-simulator-";
const BRANCH = "claude/charming-tesla-bs0sw5";   // غيّرها إلى "main" إذا دمجت الفرع في main
const MAIN_FILE = "Thornfield_city_simulator.js";
const MODULES = { ThornfieldBehavior: "ThornfieldBehavior.js" };  // ملفات importModule تُجلب من GitHub أيضًا

const enc = p => p.split("/").map(encodeURIComponent).join("/");
const RAW = `https://raw.githubusercontent.com/${OWNER}/${REPO}/${enc(BRANCH)}/`;
const cfm = FileManager.local();
const CACHE = cfm.joinPath(cfm.cacheDirectory(), "thornfield_loader");
if (!cfm.fileExists(CACHE)) cfm.createDirectory(CACHE, true);

// يجلب نص ملف من GitHub، ولو فشل يرجع للنسخة المحفوظة مؤقتًا
async function fetchText(path) {
  const cp = cfm.joinPath(CACHE, path.replace(/\//g, "__"));
  try {
    const r = new Request(RAW + enc(path) + "?t=" + Date.now());
    const s = await r.loadString();
    if (r.response && r.response.statusCode >= 400) throw new Error("HTTP " + r.response.statusCode);
    cfm.writeString(cp, s);
    return s;
  } catch (e) {
    if (cfm.fileExists(cp)) { console.log("بدون اتصال، أستخدم النسخة المحفوظة: " + path); return cfm.readString(cp); }
    throw new Error("تعذر جلب " + path + ": " + e.message);
  }
}

// قائمة ملفات الصور في المستودع (طلب API واحد) لتفادي روابط خاطئة
async function remoteFiles() {
  try {
    const get = async u => { const r = new Request(u); r.headers = { "User-Agent": "Scriptable-Thornfield" }; const j = await r.loadJSON(); if (r.response.statusCode >= 400) throw new Error(j.message); return j; };
    const c = await get(`https://api.github.com/repos/${OWNER}/${REPO}/commits/${enc(BRANCH)}`);
    const t = await get(`https://api.github.com/repos/${OWNER}/${REPO}/git/trees/${c.commit.tree.sha}?recursive=1`);
    const files = {};
    t.tree.forEach(x => { if (x.type === "blob") files[x.path.split("/").map(s => s.trim().toLowerCase()).filter(s => s).join("/")] = RAW + enc(x.path); });
    return files;
  } catch (e) { return null; }   // بدونها: يجرّب الروابط المتوقعة مباشرة
}

const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
const realImport = importModule;
const modCache = {};

// importModule بديل: الوحدات المعروفة تُجلب من GitHub، والباقي من Scriptable كالمعتاد
async function loadModules() {
  for (const name in MODULES) {
    try {
      const src = await fetchText(MODULES[name]);
      const mod = { exports: {} };
      new Function("module", "exports", "importModule", src)(mod, mod.exports, remoteImport);
      modCache[name] = mod.exports;
    } catch (e) { console.log("تعذر تحميل " + name + ": " + e); }
  }
}
function remoteImport(name) {
  const k = String(name).replace(/\.js$/, "");
  if (modCache[k]) return modCache[k];
  return realImport(name);
}

try {
  const [code, files] = await Promise.all([fetchText(MAIN_FILE), remoteFiles(), loadModules()]);
  const REMOTE = { base: RAW, files: files, root: "Thornfield", imageSub: "images" };
  const run = new AsyncFunction("importModule", "THORNFIELD_REMOTE", "module", code);
  await run(remoteImport, REMOTE, module);
} catch (e) {
  const a = new Alert();
  a.title = "❌ تعذر تشغيل ثورنفيلد";
  a.message = String(e && e.message || e) + "\n\nتأكد من الإنترنت ومن اسم الفرع (BRANCH).";
  a.addAction("حسنًا");
  await a.presentAlert();
  Script.complete();
}
