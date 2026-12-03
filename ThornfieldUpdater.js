// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: green; icon-glyph: sf:arrow.down.circle;
// ======================================================
// Thornfield Updater — يسحب ملفات ثورنفيلد من GitHub إلى Scriptable
// الصق هذا الملف في Scriptable (مرة واحدة) وشغّله كلما حدّثت المستودع.
// ينزّل: Thornfield_city_simulator.js و ThornfieldBehavior.js و Thornfield_lorebook.js
//        ومجلد Thornfield/ كامل (الصور) — بنفس الأسماء والمسارات الموجودة في المستودع.
// لا يعيد تنزيل ملف لم يتغير (يحفظ بصمة كل ملف في .thornfield_sync.json).
// ======================================================

const OWNER = "AliSteven1999";
const REPO = "Thornfield-city-simulator-";
const BRANCH = "claude/charming-tesla-bs0sw5";   // غيّرها إلى "main" إذا دمجت الفرع في main
const MAIN_SCRIPT = "Thornfield_city_simulator";  // السكربت الذي يُفتح بعد التحديث
// ملفات في المستودع لا تُنزَّل
const SKIP = ["README.md", ".gitignore", "ThornfieldUpdater.js"];

// نفس مكان سكربتات Scriptable (iCloud إن كان مفعّلًا، وإلا المحلي)
let fm;
try { fm = module.filename.indexOf("/Mobile Documents/") >= 0 ? FileManager.iCloud() : FileManager.local(); }
catch (e) { fm = FileManager.local(); }
const DOCS = fm.documentsDirectory();
const SYNC_PATH = fm.joinPath(DOCS, ".thornfield_sync.json");

function enc(path) { return path.split("/").map(encodeURIComponent).join("/"); }

async function getJSON(url) {
  const r = new Request(url);
  r.headers = { "Accept": "application/vnd.github+json", "User-Agent": "Scriptable-Thornfield" };
  const j = await r.loadJSON();
  if (r.response && r.response.statusCode >= 400) throw new Error((j && j.message) || ("HTTP " + r.response.statusCode));
  return j;
}

async function main() {
  // 1) قائمة ملفات المستودع (طلب واحد للـ API)
  const commit = await getJSON(`https://api.github.com/repos/${OWNER}/${REPO}/commits/${enc(BRANCH)}`);
  const tree = await getJSON(`https://api.github.com/repos/${OWNER}/${REPO}/git/trees/${commit.commit.tree.sha}?recursive=1`);
  const files = tree.tree.filter(t => t.type === "blob" && SKIP.indexOf(t.path) < 0);

  let sync = {};
  try { if (fm.fileExists(SYNC_PATH)) sync = JSON.parse(fm.readString(SYNC_PATH)); } catch (e) { sync = {}; }

  let got = 0, same = 0;
  const failed = [];
  for (const f of files) {
    const dest = fm.joinPath(DOCS, f.path);
    if (sync[f.path] === f.sha && fm.fileExists(dest)) { same++; continue; }
    try {
      const r = new Request(`https://raw.githubusercontent.com/${OWNER}/${REPO}/${enc(BRANCH)}/${enc(f.path)}`);
      const data = await r.load();
      if (r.response && r.response.statusCode >= 400) throw new Error("HTTP " + r.response.statusCode);
      const dir = dest.substring(0, dest.lastIndexOf("/"));
      if (!fm.fileExists(dir)) fm.createDirectory(dir, true);
      fm.write(dest, data);
      sync[f.path] = f.sha; got++;
    } catch (e) { failed.push(f.path + " — " + e.message); }
  }
  fm.writeString(SYNC_PATH, JSON.stringify(sync));

  // 2) النتيجة
  const a = new Alert();
  a.title = failed.length ? "⚠️ اكتمل مع أخطاء" : "✅ تم تحديث ثورنفيلد";
  a.message = `تم تنزيل ${got} ملف، و ${same} بدون تغيير.` + (failed.length ? "\n\nفشل:\n" + failed.join("\n") : "");
  a.addAction("🏙️ افتح المدينة");
  a.addCancelAction("تم");
  if (await a.presentAlert() === 0) Safari.open("scriptable:///run/" + encodeURIComponent(MAIN_SCRIPT));
}

try { await main(); }
catch (e) {
  const a = new Alert();
  a.title = "❌ فشل التحديث";
  a.message = String(e.message || e) + "\n\nتأكد من الاتصال بالإنترنت ومن اسم الفرع (BRANCH).";
  a.addAction("حسنًا");
  await a.presentAlert();
}
Script.complete();
