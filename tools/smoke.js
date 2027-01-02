// الفحص التلقائي للعبة: يشغّلها كما يشغّلها الآيباد، ويخرج برمز 1 إن وجد عطلًا.  نحو ثلاث دقائق
//   node tools/smoke.js                  الفحص الكامل، وهو المطلوب قبل كل رفع
//   node tools/smoke.js --quick          أثناء العمل فقط: 20 ثانية من الوقت بدل دقيقتين. لا يكفي للرفع
//   node tools/smoke.js --only save,old  أقسام محددة: files time rooms1 rooms2 seasons windows people save inv old
//   node tools/smoke.js --shots <مجلد>   لقطات من كل قسم
//   node tools/smoke.js --root <مجلد>    نسخة أخرى من اللعبة
//   node tools/smoke.js --seed 7         عشوائية أخرى (نفسها كل مرة ما لم تُغيَّر)
//   node tools/smoke.js --break page|frame|image|dup|lost   خطأ متعمّد في الصفحة المبنية وحدها، ليُعرف أن الفحص يلتقطه
//   node tools/smoke.js --make-old <ملف> يصنع حفظًا من نسخة --root (هكذا صُنع tools/data/save_v195.json)
const fs = require("fs"), os = require("os"), path = require("path"), { chromium } = require("playwright"), { launch, deviceFiles } = require("./smoke_page.js");
const A = process.argv.slice(2), arg = k => { const i = A.indexOf("--" + k); return i < 0 ? null : A[i + 1]; }, has = k => A.includes("--" + k);
const ROOT = path.resolve(arg("root") || path.join(__dirname, "..")), QUICK = has("quick"), SHOTS = arg("shots"), BREAK = arg("break"), SEED = +(arg("seed") || 1), OLD = path.join(__dirname, "data", "save_v195.json");
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "thornsmoke-")), T0 = Date.now(), fails = [], sleep = ms => new Promise(r => setTimeout(r, ms));
if (BREAK && !["page", "frame", "image", "dup", "lost"].includes(BREAK)) { console.error("خطأ متعمّد غير معروف: " + BREAK); process.exit(2); }
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const say = (ok, t, more) => { if (!ok) fails.push(t); console.log((ok ? "نجح   " : "فشل   ") + t + (more ? " · " + more : "")); };
const few = (a, n = 12) => a.slice(0, n).join("\n        ") + (a.length > n ? "\n        … و" + (a.length - n) + " غيرها" : "");

const DEV = deviceFiles(ROOT);
function breakPage(h) {
  if (BREAK == "page") return h.replace("</body></html>", "<script>setTimeout(function () { throw new Error('smoke: خطأ متعمّد'); }, 800);</script></body></html>");
  if (BREAK == "frame") return h.replace("</body></html>", "<script>var _smU = update; update = function (d) { _smU(d); if (clockMin > 0) null.x; };</script></body></html>");
  if (BREAK == "image") return h.replace(/(<script type="text\/plain" id="dtX">)([\s\S]*?)(<\/script>)/, (m, a, b, c) => a + b.split("\n").map((l, i) => i % 2 ? "" : l).join("\n") + c);
  return h;
}
// جلسة لعب: متصفح مستقل بمقاس الآيباد التاسع، ومجلد جهاز مستقل (home) يبقى فيه الحفظ
async function play(name, home) {
  const b = await chromium.launch(), errs = [];
  const open = async () => {
    const c = await b.newContext({ viewport: { width: 810, height: 1080 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }), p = await c.newPage();
    p.on("pageerror", e => errs.push("خطأ في الصفحة: " + e.message)); p.on("console", m => { if (m.type() == "error") errs.push("console: " + m.text().slice(0, 300)); }); p.on("crash", () => errs.push("انهارت الصفحة"));
    await p.addInitScript(s => { let a = s >>> 0; Math.random = () => { a = a + 0x6D2B79F5 >>> 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }, SEED);
    return p;
  };
  const dir = path.join(TMP, home || name); fs.mkdirSync(dir, { recursive: true });
  const g = await launch({ root: ROOT, home: dir, files: DEV.files, open, edit: BREAK ? breakPage : null });
  for (const t = Date.now(); !await g.page.evaluate(() => typeof player != "undefined" && !!player && last > 0).catch(() => false); await sleep(200)) // خطأ منع اللعبة من البدء: يُذكر سببه دون انتظار طويل
    if (Date.now() - t > (errs.length ? 10000 : 90000)) { await b.close(); throw new Error(name + ": اللعبة لم تبدأ\n" + few([...new Set(errs)])); }
  await g.page.addScriptTag({ path: path.join(__dirname, "smoke_in.js") });
  if (SHOTS) await g.page.addStyleTag({ content: "#dgLog{display:none}" });
  g.shot = async n => { if (SHOTS) await g.page.screenshot({ path: path.join(SHOTS, name + "_" + n + ".png") }); };
  // نهاية كل جلسة: لا خطأ في الصفحة، ولا في إطار، ولا صورة ناقصة، ولا وحدة لم تُحمَّل
  g.end = async () => {
    const bad = await g.page.evaluate(() => SMK.bad()).catch(e => ["الصفحة لا تجيب: " + e.message]), mem = await g.page.evaluate(() => { const m = dgMem(); return "صور " + m.mb + "MB (" + m.n + ") + رسوم " + m.gl + "MB، الأعلى " + Math.max(DG.peak, m.mb + m.gl) + "MB"; }).catch(() => "");
    const host = g.log.filter(l => /غير محمّلة|ناقص|غير موجود|تعذّر|ماتت الصفحة|أُعيد بناء/.test(l[1]) || l[0] == "error" && / !! (?!تعليق)/.test(l[1])).map(l => l[1]);
    await g.close().catch(e => errs.push("غلاف اللعبة: " + e.message)); await b.close();
    const all = [...new Set(errs.concat(bad, host))]; say(!all.length, name + ": بلا أخطاء ولا صور ناقصة", all.length ? "\n        " + few(all) : mem);
  };
  return g;
}

// كل غرض في نص الحفظ وأماكنه: الحاويات، واليدان، والملابس، والأرض، وما هو مكدّس فوق غيره
function inventory(js) {
  const pl = JSON.parse(js).pl, F = pl.fu, o = {}, add = (id, w) => { if (id) (o[id] = o[id] || []).push(w); };
  Object.keys(F.c).forEach(k => F.c[k].forEach((s, i) => String(s).split(",").forEach(id => add(id, "حاوية " + k + "/" + i))));
  ["R", "L"].forEach(h => { if (pl.h[h]) add(pl.h[h].id, "يد " + h); });
  const E = F.eq || {}; Object.keys(E).filter(k => typeof E[k] == "string").forEach(k => add(E[k], "لباس " + k)); (E.top || []).concat(E.bot || []).forEach(id => add(id, "لباس"));
  Object.keys(F.st || {}).forEach(k => (F.st[k].stk || []).forEach(id => add(id, "فوق " + k)));
  pl.g.forEach(g => add(g[0], g[3] ? "أرض " + g[1] + "," + g[2] + "," + g[5] : "طبيعة " + g[1] + "," + g[2]));
  return o;
}
const wild = w => w.startsWith("طبيعة"); // الحصى والفطر في الخارج: معرّف واحد لكثير منها
const dups = I => Object.keys(I).filter(id => I[id].filter(w => !wild(w)).length > 1).map(id => id + ": " + I[id].join(" + "));
const key = a => a.slice().sort().join("|");

const JOBS = {
  async files() {
    say(!DEV.stale.length, "files.json مطابق للملفات", DEV.stale.length ? "شغّل node tools/pack_sprites.js\n        " + few(DEV.stale) : Object.keys(DEV.files).length + " ملفًا للجهاز");
    let un = []; try { un = require("child_process").execFileSync("git", ["-C", ROOT, "ls-files", "-o", "--", "Thornfield"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).split("\n").filter(Boolean); } catch (e) {}
    if (un.length) console.log("تنبيه " + un.length + " ملفًا في Thornfield لم يُضف إلى git: " + few(un, 5));
  },
  // اللعبة كما هي بحلقتها، دقيقتين حقيقيتين. ثم يومان من وقت اللعبة على دفعات
  async time() {
    const g = await play("time"), S = () => g.page.evaluate(() => [dayN * 1440 + clockMin, DG.nF || 0, SMK.colors()]);
    await g.page.evaluate(() => { var f = draw; draw = function () { DG.nF = (DG.nF || 0) + 1; return f.apply(this, arguments); }; });
    const a = await S(), sec = QUICK ? 20 : 120; await sleep(sec * 1000); const z = await S(); await g.shot("run");
    say(z[0] > a[0] && z[1] - a[1] >= sec / 6, "الوقت يمشي " + sec + " ثانية", (z[1] - a[1]) + " إطارًا، ومن وقت اللعبة " + (z[0] - a[0]).toFixed(1) + " دقيقة");
    const auto = fs.existsSync(path.join(g.docs, "thornfield_save.json")); if (!QUICK) say(auto && g.log.some(l => /حفظ تلقائي/.test(l[1])), "الحفظ التلقائي كُتب على الجهاز");
    const d = await g.page.evaluate(() => { SMK.hold(); var a = dayN * 1440 + clockMin; for (var i = 0; i < 96; i++) { plAdvance(30); SMK.step(2); } return [dayN * 1440 + clockMin - a, SMK.colors()]; }); await g.shot("days");
    say(d[0] >= 2880 && d[1] >= 12, "يومان من وقت اللعبة", Math.round(d[0] / 60) + " ساعة"); await g.end();
  },
  rooms1: () => rooms("rooms1", 0), rooms2: () => rooms("rooms2", 1),
  async seasons() {
    const g = await play("seasons"); await g.page.evaluate(() => SMK.hold()); const bad = [];
    for (let s = 0; s < 4; s++) for (const h of [12, 23]) {
      const r = await g.page.evaluate(([s, h]) => {
        dayN = s * MD + 14; syncSeason(true); clockMin = h * 60; var o = [];
        SMK.put(FIELD.x + FIELD.w / 2, FIELD.y + FIELD.h / 2, 0); setZoom(2.8); hud(); SMK.step(3); o.push(season == s ? "" : "الفصل لم يتبدل", viewB() ? "ليس في الخارج" : "", SMK.colors() < 12 ? "الخارج شبه فارغ" : ""); dgScan();
        return o.filter(Boolean);
      }, [s, h]); await g.shot(s + "_" + h + "_out");
      r.push(...await g.page.evaluate(() => { var b = BID.s4, c = SMK.free(b, 0, 0); SMK.put(c.x, c.y, 0); setZoom(4); SMK.step(3); dgScan(); return [viewB() === b ? "" : "لم يُعرض الداخل", SMK.colors() < 12 ? "الداخل شبه فارغ" : ""].filter(Boolean); })); await g.shot(s + "_" + h + "_in");
      r.forEach(t => bad.push(["الربيع", "الصيف", "الخريف", "الشتاء"][s] + " " + h + ":00: " + t));
    }
    say(!bad.length, "الفصول الأربعة نهارًا وليلًا", bad.length ? "\n        " + few(bad) : ""); await g.end();
  },
  async windows() {
    const g = await play("windows"), r = await g.page.evaluate(() => { SMK.hold(); clockMin = 720; SMK.step(200); return SMK.wins(); });
    say(!r[1].length && r[0] > 0, "نوافذ الأثاث تُفتح وتُغلق", r[0] + " نافذة" + (r[1].length ? "\n        " + few(r[1]) : "")); await g.end();
  },
  // كل الشخصيات بكل ألبستها وأوضاعها: رسم بلا خطأ، وجسد مستور، ولا بكسل شارد
  async people() {
    const g = await play("people"), bad = []; let n = 0, c = 0; await g.page.evaluate(() => SMK.hold());
    for (const N = await g.page.evaluate(() => Object.keys(CHI.who).length); c < N; c += 4) { const r = await g.page.evaluate(([a, z]) => SMK.people(a, z), [c, c + 4]); n += r[0]; bad.push(...r[1]); }
    say(!bad.length && n > 0, "ملابس الشخصيات وأوضاعها", n + " رسمة" + (bad.length ? "\n        " + few(bad, 20) : "")); await g.end();
  },
  // لعب قليل، ثم حفظ بلمسة على الزر، ثم تشغيل جديد من الملف المكتوب
  async save() {
    const g = await play("save"), B = await scenario(g), f = path.join(g.docs, "thornfield_save.json");
    say(B.menu, "لمسة زر القائمة تفتحها وتغلقها"); say(!!B.file, "لمسة زر الحفظ تكتب الملف", B.act);
    if (!B.file) return g.end();
    const D = dups(inventory(B.file)); let I = inventory(B.mem), js = B.file; await g.end();
    if (BREAK == "dup" || BREAK == "lost") { const o = JSON.parse(js), C = o.pl.fu.c, k = Object.keys(C).find(k => C[k][0] && !C[k][0].startsWith(",")); if (BREAK == "dup") C[k][0] += "," + C[k][0].split(",")[0]; else { const id = C[k][0].split(",")[0]; C[k][0] = C[k][0].split(",").slice(1).join(","); o.pl.fu.gone.push(id); } js = JSON.stringify(o); fs.writeFileSync(f, js); D.push(...dups(inventory(js))); }
    say(!D.length, "لا غرض مكرر في الحفظ", D.length ? "\n        " + few(D) : Object.keys(I).length + " غرضًا");
    const h = await play("load", "save"), L = await h.page.evaluate(() => [saveStr(), frozen, JSON.stringify(nvSaveObj())]); await h.shot("loaded");
    const J = inventory(L[0]), diff = [...new Set(Object.keys(I).concat(Object.keys(J)))].filter(id => key(I[id] || []) !== key(J[id] || [])).map(id => id + ": " + ((I[id] || ["ضائع"]).slice(0, 3).join(" + ")) + " ← صار ← " + (J[id] || ["ضائع"]).slice(0, 3).join(" + "));
    say(!diff.length, "التحميل يعيد كل غرض إلى مكانه", diff.length ? "\n        " + few(diff) : "");
    const m = JSON.parse(B.mem), n = JSON.parse(L[0]), w = []; if (Math.abs(m.t - n.t) > 0.01 || m.d !== n.d) w.push("الوقت " + m.d + "/" + m.t + " صار " + n.d + "/" + n.t);
    if (JSON.stringify(m.p[B.me]) !== JSON.stringify(n.p[B.me])) w.push("موضع ستيفن " + m.p[B.me] + " صار " + n.p[B.me]); if (!L[1]) w.push("العالم لم يبدأ متجمدًا");
    ["R", "L"].forEach(s => { if (JSON.stringify(m.pl.h[s]) !== JSON.stringify(n.pl.h[s])) w.push("اليد " + s); }); say(!w.length, "الوقت وموضع ستيفن ويداه كما حُفظت", w.join("، "));
    // التحميل نفسه يضيف ذكرى جديدة لكل شخصية، فالمطلوب ألا يضيع مما حُفظ شيء. والغضب (a) يخبو باستمرار، فيُقبل فرق ضئيل
    const N = s => JSON.parse(s || "{}").npc || {}, S = JSON.stringify, na = N(B.npc), nz = N(L[2]), nl = [];
    Object.keys(na).forEach(k => { if (!nz[k]) return nl.push(k + ": غائب"); Object.keys(na[k].rel).forEach(w => { const r = na[k].rel[w], q = nz[k].rel[w]; if (!q || Object.keys(r).some(f => !(Math.abs(r[f] - q[f]) < 0.05))) nl.push(k + ": علاقته بـ" + w + " " + S(r) + " صارت " + S(q)); }); na[k].mem.forEach(x => { if (!nz[k].mem.some(y => S(x) === S(y))) nl.push(k + ": ضاعت ذكرى " + S(x)); }); });
    say(Object.keys(na).length > 0 && !nl.length, "ذاكرة الشخصيات وعلاقاتها كما حُفظت", nl.length ? "\n        " + few(nl) : Object.keys(na).length + " شخصيات"); await h.end();
  },
  // نافذة أغراض ستيفن: الجيوب، وكل قدم وحدها، وما يُلبس على إصبع، ثم حفظ وتحميل
  async inv() {
    const g = await play("inv"), r = await g.page.evaluate(() => {
      SMK.hold(); var o = [], T = (n, c) => { if (!c) o.push(n); }, E = () => PS.eq, take = (h, k) => { var z = Object.keys(PKDEF).filter(i => PKDEF[i].item == k && nvFind(i) && !fuEqAll().includes(i))[0]; fuTakeOut(z); PS.hands[h] = { key: k, id: z }; return z; };
      PS.hands.R = PS.hands.L = null; buildMenu("inv"); ov.className = "show"; var p = pkOn(), W = fuWarmth(), sh = E().shoes, z; T("لا بنطال بجيوب", p && FUC["i:" + p].s.length == 4);
      z = take("R", "pencil"); T("القلم لم يدخل الجيب", pkPut("R", 2) && !PS.hands.R && FUC["i:" + p].s[2].slots.includes(z)); take("R", "pillow_w"); T("الوسادة دخلت الجيب", !pkPut("R", 0) && PS.hands.R); nvPut(PS.hands.R.id, "ward", 0); PS.hands.R = null;
      ivDo(() => ivFtOff("shoes", "R")); T("فردة الحذاء", !ftOn("shoes", "R") && ftOn("shoes", "L") && PS.hands.R); ivDo(() => ivFtOff("socks", "L")); T("الجورب الأيسر", ftOn("socks", "R") && !ftOn("socks", "L") && PS.hands.L); T("الدفء لم ينقص", fuWarmth() < W);
      ivDo(() => ivWear("R", "L")); T("اليمنى لُبست في اليسرى", PS.hands.R); var js = saveStr(), st = () => JSON.stringify(["socks", "shoes"].map(k => ["R", "L"].map(d => ftOn(k, d)))), a = st(); fuLoad(JSON.parse(js).pl.fu); T("القدمان بعد التحميل", st() == a);
      ivDo(() => ivWear("R", "R")); ivDo(() => ivWear("L", "L")); T("لم يعد الزوجان", E().shoes == sh && !E().shoe2 && !E().sock2 && ftSide(sh) == "B" && ftSide(E().socks) == "B" && Math.abs(fuWarmth() - W) < 1e-6);
      ["clothes", "R", "L"].forEach(t => { IV.tab = t; buildMenu("inv"); T("تبويب " + t + " فارغ", document.querySelectorAll(".ivC").length > 4); }); return o;
    }); await g.shot("inv"); say(!r.length, "نافذة أغراض ستيفن: الجيوب واليدان والقدمان", r.join("، ")); await g.end();
  },
  // حفظ لاعب من v195 يُحمَّل في النسخة الحالية
  async old() {
    const o = JSON.parse(fs.readFileSync(OLD, "utf8")), dir = path.join(TMP, "old", "Documents"); fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, "thornfield_save.json"), o.save); fs.writeFileSync(path.join(dir, "thornfield_npc.json"), o.npc);
    const g = await play("old"), js = await g.page.evaluate(() => saveStr()), I = inventory(o.save), J = inventory(js), a = JSON.parse(o.save), z = JSON.parse(js);
    const D = dups(J), gone = new Set(z.pl.fu.gone), lost = Object.keys(I).filter(id => !J[id] && !gone.has(id)); await g.shot("loaded");
    say(!D.length, "حفظ " + o.from + ": لا غرض مكرر", D.length ? "\n        " + few(D) : ""); say(!lost.length, "حفظ " + o.from + ": لا غرض ضائع", lost.length ? "\n        " + few(lost.map(id => id + ": كان في " + I[id].slice(0, 2).join(" + "))) : Object.keys(I).length + " غرضًا");
    say(a.d === z.d && Math.abs(a.t - z.t) < 0.01, "حفظ " + o.from + ": الوقت كما كان");
    const ok = await g.page.evaluate(() => { frozen = false; SMK.hold(); for (var i = 0; i < 4; i++) { plAdvance(60); SMK.step(3); } return SMK.colors(); }); say(ok >= 12, "حفظ " + o.from + ": اللعب يستمر بعده"); await g.end();
  }
};
async function rooms(name, k) { // كل غرفة في كل طابق من كل مبنى، نصفها هنا ونصفها في الجلسة الأخرى
  const g = await play(name), all = await g.page.evaluate(() => { SMK.hold(); clockMin = 720; return SMK.rooms(); }), nB = Math.max(...all.map(q => q[0])) + 1, w = Array(nB).fill(0); all.forEach(q => w[q[0]]++);
  const half = [0, 0], side = w.map((n, i) => [n, i]).sort((a, b) => b[0] - a[0]).reduce((s, [n, i]) => { const j = half[0] <= half[1] ? 0 : 1; half[j] += n; s[i] = j; return s; }, []); // المباني الكبيرة أولًا، فيتساوى النصفان
  const L = all.filter(q => side[q[0]] == k), bad = [], fl = new Set(); let b = -1;
  for (const q of L) { const r = await g.page.evaluate(q => { var r = SMK.room(q); if (q[2] == 0) dgScan(); return r; }, q); if (r) bad.push(r); fl.add(q[0] + ":" + q[1]); if (q[0] != b) { b = q[0]; await g.shot(b + ""); } }
  say(!bad.length && L.length, "داخل المباني (" + (k + 1) + " من 2)", new Set(L.map(q => q[0])).size + " مبنى، " + fl.size + " طابقًا، " + L.length + " غرفة" + (bad.length ? "\n        " + few(bad) : "")); await g.end();
}
// ما يُحفظ: غرض في اليد، وغرض ساقط على الأرض، وساعات مرّت. ثم الحفظ باللمس
async function scenario(g) {
  const tap = async id => { const r = await g.page.evaluate(id => { const r = document.getElementById(id).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, id); await g.page.touchscreen.tap(...r); };
  const act = await g.page.evaluate(() => {
    var got = [], b = BID.s4, c; plAdvance(200); for (var i = 0; i < 200; i++) frSafe(update, 0.05); c = SMK.free(b, 1, 0); // محتوى المحلات يكتمل بعد نحو ثانيتين من أول تشغيل
    player.seat = null; player.pose = ""; player.x = c.x; player.y = c.y; player.floor = 1;
    ["book", "shirt"].forEach(function (kind, n) { Object.keys(FUC).some(function (k) { return FUC[k].s.some(function (s, i) { var z = s.slots.filter(function (q) { return q && fuIK(q) == kind && !fuStk(q).length; })[0]; if (z && fuTakeId(k, i, z)) { got.push(z); return true; } }); }); if (n == 0) plDrop(PS.hands.R ? "R" : "L"); });
    return got.join(" على الأرض، ") + " في اليد";
  });
  await tap("open"); let menu = await g.page.waitForFunction(() => ov.className == "show", null, { timeout: 15000 }).then(() => true, () => false); await g.shot("menu");
  if (menu) { await g.page.evaluate(() => closeMenu()); menu = await g.page.evaluate(() => ov.className != "show"); }
  const f = path.join(g.docs, "thornfield_save.json"); fs.rmSync(f, { force: true }); const was = g.urls.thornsave || 0; await tap("sv"); for (let i = 0; i < 100 && ((g.urls.thornsave || 0) == was || !fs.existsSync(f)); i++) await sleep(100); await sleep(1500);
  const ok = (g.urls.thornsave || 0) > was && fs.existsSync(f), mem = await g.page.evaluate(() => [saveStr(), ents.indexOf(player), window.__NV_OUT || ""]);
  return { act, menu, mem: mem[0], me: mem[1], npc: mem[2], file: ok ? fs.readFileSync(f, "utf8") : null };
}

(async () => {
  if (arg("make-old")) { const g = await play("old_make"), B = await scenario(g); await g.close(); fs.writeFileSync(arg("make-old"), JSON.stringify({ from: arg("from") || "?", save: B.file, npc: B.npc })); console.log("كُتب " + arg("make-old") + " · " + B.act); process.exit(B.file ? 0 : 1); }
  const names = (arg("only") || Object.keys(JOBS).join(",")).split(","); names.forEach(n => { if (!JOBS[n]) { console.error("قسم غير معروف: " + n); process.exit(2); } });
  // كل قسم جلسة مستقلة، وتعمل معًا. قسم يتوقف عن الجواب يُعد فاشلًا
  await Promise.all(names.map(n => Promise.race([JOBS[n](), new Promise((r, j) => setTimeout(() => j(new Error("لم ينته خلال ست دقائق")), 360000).unref())]).catch(e => say(false, n, e.stack.split("\n").slice(0, 4).join("\n        ")))));
  fs.rmSync(TMP, { recursive: true, force: true });
  console.log("\n" + (fails.length ? "فشل الفحص: " + fails.length + " مشكلة" : (QUICK || arg("only") ? "نجح الفحص الجزئي (لا يكفي للرفع)" : "نجح الفحص كله")) + " · " + Math.round((Date.now() - T0) / 1000) + " ثانية");
  process.exit(fails.length ? 1 : 0);
})();
