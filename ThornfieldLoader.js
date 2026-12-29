// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: cyan; icon-glyph: sf:map;
// ======================================================
// Thornfield — مشغّل من GitHub (مع نسخة على الجهاز) — الإصدار 2
// الصق هذا الملف وحده في Scriptable وشغّله.
// • في كل تشغيل يسأل GitHub عن آخر نسخة، وينزّل ما تغيّر فقط. الصور تصل مجمّعة (pack)، فالنسخة كاملة نحو 80 طلبًا لا آلاف.
//   والصورة التي تُعدَّل على GitHub بعد تجميعها تُنزَّل وحدها.
// • النسخة الجديدة لا تُستعمل إلا بعد أن تكتمل. إن انقطع التنزيل شُغّلت السابقة كاملة، وأكمل التالي من حيث توقف.
// • بدون إنترنت: يشغّل آخر نسخة محفوظة كاملة.
// • النسخة محفوظة في مجلد داخلي مخفي (Library)، لا تظهر بين سكربتاتك.
// ======================================================

const OWNER = "AliSteven1999";
const REPO = "Thornfield-city-simulator-";
const BRANCH = "main";   // الفرع الذي ينزّل منه المشغّل
const MAIN_FILE = "Thornfield_city_simulator.js";
const MODULES = { ThornfieldBehavior: "ThornfieldBehavior.js", ThornfieldNPC: "ThornfieldNPC.js" };  // ملفات importModule تُقرأ من النسخة أيضًا
const LIST = "Thornfield/files.json";   // يكتبه tools/pack_sprites.js: ما يلزم الجهاز، وما هو داخل الملفات المجمّعة

const lfm = FileManager.local();
const LIB = lfm.joinPath(lfm.libraryDirectory(), "thornfield_repo");
const STORE = lfm.joinPath(LIB, "blobs");              // كل ملف محفوظ باسم بصمته، فلا تختلط نسختان
const MAN_PATH = lfm.joinPath(LIB, ".manifest.json");
const enc = p => p.split("/").map(encodeURIComponent).join("/");
const norm = p => p.split("/").map(s => s.trim().toLowerCase()).filter(s => s).join("/");
const local = p => lfm.joinPath(LIB, p);
const blob = sha => lfm.joinPath(STORE, sha);
const place = (p, sha) => lfm.fileExists(blob(sha)) ? blob(sha) : local(p);  // local: مكان الملف في نسخة المشغّل الأول
const needed = p => p === MAIN_FILE || Object.values(MODULES).indexOf(p) >= 0 || (p.startsWith("Thornfield/") && p !== LIST && !p.endsWith(".md"));
const sleep = ms => new Promise(r => Timer.schedule(ms, false, r));
const why = e => String(e && e.message || e);

async function get(url, headers) {
  const r = new Request(url);
  r.headers = headers || {};
  const data = await r.load();
  if (!r.response || r.response.statusCode >= 400) throw new Error("HTTP " + (r.response && r.response.statusCode));
  return data;
}
const text = async (url, headers) => (await get(url, headers)).toRawString();
const rawUrl = (commit, p) => `https://raw.githubusercontent.com/${OWNER}/${REPO}/${commit}/${enc(p)}`;
const apiUrl = path => `https://api.github.com/repos/${OWNER}/${REPO}/${path}`;
const API_HEAD = { "Accept": "application/vnd.github+json", "User-Agent": "Scriptable-Thornfield" };

// بصمة آخر نسخة في الفرع. الطريقان الأولان لا يُحسبان من حدّ واجهة GitHub (60 طلبًا في الساعة لكل من يشترك في عنوان الشبكة)
async function latest() {
  const web = `https://github.com/${OWNER}/${REPO}`, errs = [];
  const ways = [
    async () => (await text(web + ".git/info/refs?service=git-upload-pack")).match(new RegExp("([0-9a-f]{40}) refs/heads/" + BRANCH + "\\s")),
    async () => (await text(web + "/commits/" + enc(BRANCH) + ".atom")).match(/Commit\/([0-9a-f]{40})/),
    async () => [0, JSON.parse(await text(apiUrl("commits/" + enc(BRANCH)), API_HEAD)).sha]
  ];
  for (const w of ways) { try { const m = await w(); if (m && m[1]) return m[1]; errs.push("لا بصمة"); } catch (e) { errs.push(why(e)); } }
  throw new Error(errs.join(" ثم "));
}

// ما يلزم الجهاز من هذه النسخة: { files: {مسار: بصمة}, exact }. شجرة GitHub أدقّ لأنها ترى التعديل المباشر على الموقع، وإن رُفضت فالقائمة المحفوظة في المستودع
async function wanted(commit) {
  let list = null, tree = null, e1, e2;
  try { list = JSON.parse(await text(rawUrl(commit, LIST))); } catch (e) { e1 = e; }
  try { tree = JSON.parse(await text(apiUrl("git/trees/" + commit + "?recursive=1"), API_HEAD)); if (tree.truncated || !Array.isArray(tree.tree)) tree = null; } catch (e) { e2 = e; }
  if (!tree && !list) throw new Error(why(e1) + " ثم " + why(e2));
  if (!tree) return { files: list.files, exact: false };
  const packed = list && list.packed || {}, files = {};
  tree.tree.forEach(b => { if (b.type === "blob" && needed(b.path) && packed[b.path] !== b.sha) files[b.path] = b.sha; });
  return { files, exact: true };
}

// ينزّل ملفًا واحدًا إلى المخزن. إن رفض GitHub (مثل 429: كثرة الطلبات) انتظر وأعاد، ثم جرّب الواجهة
async function fetchTo(commit, p, sha) {
  let data = null, err = null;
  for (const wait of [0, 2000, 8000, 20000]) {
    if (wait) await sleep(wait);
    try { data = await get(rawUrl(commit, p)); break; } catch (e) { err = e; }
  }
  if (!data) {
    try { data = await get(apiUrl("git/blobs/" + sha), { "Accept": "application/vnd.github.raw+json", "User-Agent": "Scriptable-Thornfield" }); }
    catch (e) { throw new Error(why(err) + " ثم من الواجهة: " + why(e)); }
  }
  const tmp = blob(sha) + ".part";
  if (lfm.fileExists(tmp)) lfm.remove(tmp);
  lfm.write(tmp, data); lfm.move(tmp, blob(sha));   // لا يظهر باسمه إلا كاملًا
}

function readMan() {
  for (const p of [MAN_PATH, MAN_PATH + ".bak"]) {
    try { if (lfm.fileExists(p)) { const m = JSON.parse(lfm.readString(p)); if (m && m.files) return m; } } catch (e) {}
  }
  return { commit: "", files: {} };
}
const whole = man => !!man.files[MAIN_FILE] && Object.keys(man.files).every(p => lfm.fileExists(place(p, man.files[p])));

// يرجع سجل النسخة الجديدة بعد اكتمالها، أو man نفسه إن لم يتغير شيء. يرمي خطأ إن لم تكتمل، والسابقة باقية كما هي
async function sync(man) {
  const commit = await latest();
  if (man.v === 2 && man.commit === commit && man.exact && whole(man)) { console.log("النسخة محدّثة"); return man; }
  const want = await wanted(commit), files = want.files, todo = {};
  if (!files[MAIN_FILE]) throw new Error("قائمة الملفات ناقصة");
  if (!lfm.fileExists(STORE)) lfm.createDirectory(STORE, true);

  // ما نزل سابقًا لا يُنزَّل ثانية، ولو انتقل الملف إلى مجلد آخر
  const old = {}; if (man.v !== 2) Object.keys(man.files).forEach(p => { old[man.files[p]] = p; });
  Object.keys(files).forEach(p => {
    const sha = files[p]; if (lfm.fileExists(blob(sha))) return;
    if (old[sha] && lfm.fileExists(local(old[sha]))) { try { lfm.copy(local(old[sha]), blob(sha)); return; } catch (e) {} }
    todo[sha] = p;
  });

  const q = Object.keys(todo), all = q.length, failed = []; let done = 0;
  if (all) console.log("تحديث جديد: " + all + " ملفًا. أبقِ Scriptable مفتوحًا حتى يكتمل.");
  const worker = async () => {
    while (q.length && failed.length < 4) {
      const sha = q.shift();
      try { await fetchTo(commit, todo[sha], sha); done++; if (done % 10 === 0 && done < all) console.log("نزل " + done + " من " + all); }
      catch (e) { failed.push(todo[sha] + " ← " + why(e)); }
    }
  };
  await Promise.all([1, 2, 3, 4, 5].map(worker));
  if (failed.length || q.length) throw new Error("نزل " + done + " من " + all + "، والباقي يُكمل في التشغيل التالي. " + failed.join(" · "));

  const next = { v: 2, commit, exact: want.exact, files }, s = JSON.stringify(next);
  lfm.writeString(MAN_PATH + ".bak", s); lfm.writeString(MAN_PATH, s);

  // اكتملت: احذف ما لا تحتاجه، ومنه مجلدات المشغّل الأول
  try {
    const keep = {}; Object.values(files).forEach(sha => { keep[sha] = 1; });
    lfm.listContents(STORE).forEach(f => { if (!keep[f]) lfm.remove(blob(f)); });
    if (man.v !== 2) { const tops = {}; Object.keys(man.files).forEach(p => { tops[p.split("/")[0]] = 1; }); Object.keys(tops).forEach(t => { if (t !== "blobs" && lfm.fileExists(local(t))) lfm.remove(local(t)); }); }
  } catch (e) {}
  console.log(all ? "اكتمل التحديث: " + all + " ملفًا" : "النسخة محدّثة");
  return next;
}

async function main() {
  if (!lfm.fileExists(LIB)) lfm.createDirectory(LIB, true);
  let man = readMan();
  try { man = await sync(man); }
  catch (e) {
    if (!man.files[MAIN_FILE] || !lfm.fileExists(place(MAIN_FILE, man.files[MAIN_FILE]))) throw new Error("لا توجد نسخة محفوظة بعد، ولم يكتمل التنزيل من GitHub. شغّل المشغّل مرة أخرى ليُكمل.\n" + why(e));
    console.log("لم يصل التحديث، أشغّل النسخة السابقة: " + why(e));
  }

  // فهرس الملفات المحلية (بدون حساسية لحالة الحروف والمسافات)
  const index = {};
  Object.keys(man.files).forEach(p => { index[norm(p)] = place(p, man.files[p]); });
  const mine = p => place(p, man.files[p]);

  // importModule بديل: الوحدات المعروفة من النسخة المحلية، والباقي من Scriptable كالمعتاد
  const realImport = importModule, mods = {};
  const remoteImport = name => {
    const k = String(name).replace(/\.js$/, "");
    if (mods[k]) return mods[k];
    if (MODULES[k] && lfm.fileExists(mine(MODULES[k]))) {
      const m = { exports: {} };
      new Function("module", "exports", "importModule", lfm.readString(mine(MODULES[k])))(m, m.exports, remoteImport);
      return (mods[k] = m.exports);
    }
    return realImport(name);
  };

  const REMOTE = {
    root: "Thornfield", imageSub: "images",
    read: async key => { const p = index[key]; return p && lfm.fileExists(p) ? lfm.read(p).toBase64String() : null; }
  };
  const code = lfm.readString(mine(MAIN_FILE));
  const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
  await new AsyncFunction("importModule", "THORNFIELD_REMOTE", "module", code)(remoteImport, REMOTE, module);
}

try { await main(); }
catch (e) {
  const a = new Alert();
  a.title = "❌ تعذر تشغيل ثورنفيلد";
  a.message = why(e);
  a.addAction("حسنًا");
  await a.presentAlert();
  Script.complete();
}
