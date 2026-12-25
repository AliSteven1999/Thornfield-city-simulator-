// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: cyan; icon-glyph: sf:map;
// ======================================================
// Thornfield — مشغّل من GitHub (مع نسخة على الجهاز)
// الصق هذا الملف وحده في Scriptable وشغّله.
// • في كل تشغيل يسأل GitHub عن آخر نسخة، وينزّل فقط الملفات التي تغيّرت (الكود أو الصور)
//   ثم يشغّل المدينة من النسخة المحفوظة على الجهاز → أي تعديل على المستودع يظهر فورًا.
// • بدون إنترنت: يشغّل آخر نسخة محفوظة كاملة (الكود + الصور).
// • النسخة محفوظة في مجلد داخلي مخفي (Library)، لا تظهر بين سكربتاتك.
// ======================================================

const OWNER = "AliSteven1999";
const REPO = "Thornfield-city-simulator-";
const BRANCH = "main";   // الفرع اللي ينزّل منه المشغّل
const MAIN_FILE = "Thornfield_city_simulator.js";
const MODULES = { ThornfieldBehavior: "ThornfieldBehavior.js", ThornfieldNPC: "ThornfieldNPC.js" };  // ملفات importModule تُقرأ من النسخة أيضًا
const SKIP = ["README.md", ".gitignore", "ThornfieldLoader.js"];

const lfm = FileManager.local();
const LIB = lfm.joinPath(lfm.libraryDirectory(), "thornfield_repo");
const MAN_PATH = lfm.joinPath(LIB, ".manifest.json");
const enc = p => p.split("/").map(encodeURIComponent).join("/");
const norm = p => p.split("/").map(s => s.trim().toLowerCase()).filter(s => s).join("/");
const local = p => lfm.joinPath(LIB, p);

async function api(path) {
  const r = new Request(`https://api.github.com/repos/${OWNER}/${REPO}/${path}`);
  r.headers = { "Accept": "application/vnd.github+json", "User-Agent": "Scriptable-Thornfield" };
  const j = await r.loadJSON();
  if (!r.response || r.response.statusCode >= 400) throw new Error((j && j.message) || "HTTP " + (r.response && r.response.statusCode));
  return j;
}

// ينزّل ملفًا واحدًا. إن رفض رابط raw (مثل 429: كثرة الطلبات) جرّب واجهة GitHub، فحدّها منفصل (60 طلبًا في الساعة).
async function download(url, headers) {
  const r = new Request(url);
  r.headers = headers || {};
  const data = await r.load();
  if (!r.response || r.response.statusCode >= 400) throw new Error("HTTP " + (r.response && r.response.statusCode));
  return data;
}
async function fetchFile(commit, b) {
  try { return await download(`https://raw.githubusercontent.com/${OWNER}/${REPO}/${commit}/${enc(b.path)}`); }
  catch (first) {
    try { return await download(`https://api.github.com/repos/${OWNER}/${REPO}/git/blobs/${b.sha}`, { "Accept": "application/vnd.github.raw+json", "User-Agent": "Scriptable-Thornfield" }); }
    catch (second) { throw new Error(first.message + " ثم من الواجهة: " + second.message); }
  }
}

// يحدّث النسخة المحلية لتطابق آخر commit في الفرع. يرجع عدد الملفات المحدّثة.
async function sync(man) {
  const c = await api("commits/" + enc(BRANCH));
  if (man.commit === c.sha && Object.keys(man.files).every(p => lfm.fileExists(local(p)))) return 0;
  const tree = await api("git/trees/" + c.commit.tree.sha + "?recursive=1");
  const blobs = tree.tree.filter(t => t.type === "blob" && SKIP.indexOf(t.path) < 0);
  const fresh = {};
  let changed = 0;
  const failed = [];
  // الرابط مثبّت على الـ commit نفسه، فلا يوجد تأخير كاش من GitHub
  await Promise.all(blobs.map(async b => {
    const dest = local(b.path);
    if (man.files[b.path] === b.sha && lfm.fileExists(dest)) { fresh[b.path] = b.sha; return; }
    try {
      const data = await fetchFile(c.sha, b);
      const dir = dest.substring(0, dest.lastIndexOf("/"));
      if (!lfm.fileExists(dir)) lfm.createDirectory(dir, true);
      lfm.write(dest, data);
      fresh[b.path] = b.sha; changed++;
    } catch (e) {
      failed.push(b.path + " ← " + String(e && e.message || e));  // اسم الملف وسبب فشله
      if (man.files[b.path] && lfm.fileExists(dest)) fresh[b.path] = man.files[b.path];  // أبقِ القديم
    }
  }));
  // احذف ما حُذف من المستودع
  Object.keys(man.files).forEach(p => { if (!(p in fresh)) { try { lfm.remove(local(p)); } catch (e) {} } });
  man.files = fresh;
  if (!failed.length) man.commit = c.sha;   // لو فشل شيء، يعيد المحاولة في التشغيل التالي
  lfm.writeString(MAN_PATH, JSON.stringify(man));
  if (failed.length) console.log("تعذر تنزيل:\n" + failed.join("\n"));
  return failed.length && !changed ? -1 : changed;  // -1: فشل كل ما تغيّر
}

async function main() {
  if (!lfm.fileExists(LIB)) lfm.createDirectory(LIB, true);
  let man = { commit: "", files: {} };
  try { if (lfm.fileExists(MAN_PATH)) man = JSON.parse(lfm.readString(MAN_PATH)); } catch (e) {}
  if (!man.files) man.files = {};

  try { const n = await sync(man); if (n >= 0) console.log(n ? "حُدّث " + n + " ملف من GitHub" : "النسخة محدّثة"); }
  catch (e) {
    console.log("بدون اتصال بـ GitHub، أستخدم النسخة المحفوظة: " + e.message);
    if (!man.files[MAIN_FILE]) throw new Error("لا توجد نسخة محفوظة بعد، وتعذر الاتصال بـ GitHub:\n" + e.message);
  }

  // فهرس الملفات المحلية (بدون حساسية لحالة الحروف والمسافات)
  const index = {};
  Object.keys(man.files).forEach(p => { index[norm(p)] = local(p); });

  // importModule بديل: الوحدات المعروفة من النسخة المحلية، والباقي من Scriptable كالمعتاد
  const realImport = importModule, mods = {};
  const remoteImport = name => {
    const k = String(name).replace(/\.js$/, "");
    if (mods[k]) return mods[k];
    if (MODULES[k] && lfm.fileExists(local(MODULES[k]))) {
      const m = { exports: {} };
      new Function("module", "exports", "importModule", lfm.readString(local(MODULES[k])))(m, m.exports, remoteImport);
      return (mods[k] = m.exports);
    }
    return realImport(name);
  };

  const REMOTE = {
    root: "Thornfield", imageSub: "images",
    read: async key => { const p = index[key]; return p && lfm.fileExists(p) ? lfm.read(p).toBase64String() : null; }
  };
  const code = lfm.readString(local(MAIN_FILE));
  const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
  await new AsyncFunction("importModule", "THORNFIELD_REMOTE", "module", code)(remoteImport, REMOTE, module);
}

try { await main(); }
catch (e) {
  const a = new Alert();
  a.title = "❌ تعذر تشغيل ثورنفيلد";
  a.message = String(e && e.message || e);
  a.addAction("حسنًا");
  await a.presentAlert();
  Script.complete();
}
