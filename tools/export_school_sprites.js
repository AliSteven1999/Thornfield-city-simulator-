// ======================================================
// تصدير أثاث ثانوية الصفصاف إلى صور PNG (على الحاسوب، لا داخل اللعبة):
//   node tools/export_school_sprites.js <صفحة اللعبة.html> [مجلد المستودع]
// يشغّل دوال الرسم في كل حالات القطعة، ويقص الفراغ حولها، ويدمج المتطابق، ويكتب:
//   Thornfield/furniture/school/<المكان>/<القطعة>.png   و   Thornfield/furniture/school/sprites.json
// دوال الرسم حُذفت من اللعبة بعد التصدير (v197). لإعادة التصدير من الكود تُبنى الصفحة من نسخة v196.
// ملف sprites.json: map["المعرّف|الحالة"] = [رقم الملف، إزاحة س، إزاحة ص] من أصل القطعة، بالبكسل. 8 بكسل لكل وحدة عالم.
// ======================================================
const fs = require("fs"), path = require("path"), { chromium } = require("playwright");
const PAGE = path.resolve(process.argv[2]), ROOT = path.resolve(process.argv[3] || path.join(__dirname, "..")), OUT = path.join(ROOT, "Thornfield", "furniture", "school");

function IN() {
  const R = [], S = KW_S; let cur = null;
  const add = (id, key, c, ox, oy) => { // يقص الفراغ الشفاف
    const W = c.width, H = c.height, d = c.getContext("2d").getImageData(0, 0, W, H).data; let x0 = W, y0 = H, x1 = -1, y1 = -1;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) { x0 = y0 = x1 = y1 = 0; }
    const t = document.createElement("canvas"); t.width = x1 - x0 + 1; t.height = y1 - y0 + 1; t.getContext("2d").drawImage(c, -x0, -y0);
    R.push({ id, key, png: t.toDataURL("image/png"), dx: x0 - Math.round(ox), dy: y0 - Math.round(oy), w: t.width, h: t.height, name: cur });
  };
  kwSpr = function (id, key, w, h, ox, oy, paint) { const c = mk(w * S, h * S); paint(kwPen(c.getContext("2d"), S, ox * S, oy * S)); c._o = [ox, oy, w, h]; if (cur) add(id, key, c, ox * S, oy * S); return c; };
  const N = (n, f) => { cur = n; KW_SP = {}; try { f(); } catch (e) { throw new Error(n + ": " + e.message); } finally { cur = null; } };
  const F = id => FUID[id], all = FU.filter(o => o.b == "hs"), num = id => id.replace(/^[a-z]+_/, "");
  // المناضد والكراسي في الصفوف
  for (let n = 0; n < 6; n++) N("classrooms/desk_" + (n + 1), () => hsdSpr("d", n));
  N("classrooms/chair", () => hsdSpr("c")); N("classrooms/chair_seat", () => hsdSpr("s")); N("classrooms/chair_back", () => hsdSpr("b"));
  // خزائن الممر
  [["c", "closed"], ["o", "open"], ["b", "rear_closed"], ["bo", "rear_open"]].forEach(q => [0, 1].forEach(r => N("lockers/locker_" + q[1] + (r ? "_rusty" : ""), () => hslSpr(q[0], r))));
  // الصفان المهجوران
  all.filter(o => o.hsr && o.kind != "hsrnail").forEach(o => {
    const nm = { hsrdesk: "old_desk", chair: "old_chair", hsrshelf: "old_shelf", hsrbox: "old_box", hsrbin: "old_bin", hsrdust: o.web ? "cobweb" : "dust" }[o.kind], b = "abandoned_rooms/" + nm + "_" + num(o.id);
    if (o.kind == "hsrdesk" || o.kind == "chair") [0, 1].forEach(t => [0, 1].forEach(d => (o.kind == "chair" ? ["", "s", "b"] : [""]).forEach(p => { FUS[o.id + "_t"] = t; FUS[o.id + "_d"] = d; N(b + { "": "", s: "_seat", b: "_back" }[p] + (t ? "_fallen" : "") + (d ? "_dusty" : ""), () => hsrSpr(o, p)); })));
    else if (o.kind == "hsrbin") for (let n = 0; n < 6; n++) { FUS[o.bk] = n * 2; N(b + "_fill" + n, () => hsrSpr(o)); }
    else N(b, () => hsrSpr(o));
  });
  // دورات المياه
  HWC_T.forEach(T => { const o = all.find(q => q.hwc == "w" && q.t == T.i), sl = FUC["hwc_h" + T.i].s[0], z = hwcRoll(T.i), am = fuSt(z).amt, full = hmAmt(z), b = "restrooms/toilet_" + (T.i + 1);
    [0, 1].forEach(f => { FUS["hwcF" + T.i] = f; const sv = sl.slots.slice(); sl.slots = sl.slots.map(() => null); N(b + (f ? "_used" : "") + "_no_roll", () => hwcSpr(o)); sl.slots = sv;
      const seen = {}; for (let a = 0; a <= Math.max(full, 100); a++) { fuSt(z).amt = a; const k = Math.ceil(hmAmt(z) / 8); if (seen[k]) continue; seen[k] = 1; N(b + (f ? "_used" : "") + "_roll" + k, () => hwcSpr(o)); } }); fuSt(z).amt = am; });
  all.filter(o => o.hwc && !/[wx]/.test(o.hwc)).forEach(o => { const k = o.hwc, b = "restrooms/" + { p: "partition", d: "stall_door", s: "sink", u: "urinal", e: "hand_dryer", g: "floor_drain", m: "mirror" }[k] + "_" + num(o.id);
    if (k == "d") [0, 1].forEach(s => { FUS["hwcD" + o.t] = s; N(b + (s ? "_locked" : ""), () => hwcSpr(o)); });
    else if (k == "s") for (let i = 0; i < 16; i++) { [0, 1].forEach(q => { HSUW.tp[hwcTk(o.rm, q)] = q ? i >> 2 : i & 3; }); N(b + "_tap" + (i & 3) + (i >> 2), () => hwcSpr(o)); }
    else if (k == "u") [0, 1].forEach(s => { FUS["hwcU" + o.t] = s; N(b + (s ? "_used" : ""), () => hwcSpr(o)); });
    else if (k == "e") { const h = hwcBlow; [0, 1].forEach(s => { hwcBlow = () => !!s; N(b + (s ? "_on" : ""), () => hwcSpr(o)); }); hwcBlow = h; }
    else N(b, () => hwcSpr(o));
    if (k == "m") N(b + "_shine", () => kwSpr(o.id, "s", 13, 17, 6.5, 16, P => hwcSheenP(P, o))); });
  HWC_T.forEach(T => { FUS["hwcF" + T.i] = FUS["hwcD" + T.i] = 0; });
  // ما بقي: hscSpr
  const tap = (id, b, o) => { for (let s = 0; s < 4; s++) { HSUW.tp[id] = s; N(b + "_tap" + s, () => hscSpr(o)); } HSUW.tp[id] = 0; }, bin = (b, o) => { const h = hscBinN; for (let n = 0; n < 10; n++) { hscBinN = () => n; N(b + "_fill" + n, () => hscSpr(o)); } hscBinN = h; };
  const room = o => o.hof ? "offices" : o.hlb ? "library" : o.hcf ? "cafeteria" : o.ham ? "art_music" : o.hwc ? "restrooms" : "classrooms", done = {};
  all.filter(o => o.hsq && !o.hsr && !(o.hwc && o.hwc != "x")).forEach(o => {
    const k = o.kind, r = room(o), id = num(o.id);
    if (k == "hscpost") { N("posters/" + o.art + (done[o.art] ? "_" + id : ""), () => hscSpr(o)); done[o.art] = 1; return; }
    if (k == "hscbin") return bin(r + "/bin_" + id, o);
    if (k == "chair" && (o.hofk || o.hof)) { const n = r + "/" + { chs: "ladder_chair", arm: "armchair", sofa: "sofa", boss: "principal_chair", chn: "padded_chair" }[o.hofk] + "_" + id; N(n, () => hofChairSpr(o, "c")); if (o.hofn) { N(n + "_seat", () => hofChairSpr(o, "s")); N(n + "_back", () => hofChairSpr(o, "b")); } return; }
    if (o.hof) { const b = "offices/" + { pg: "pigeonholes", tc: "tea_cabinet", mt: "meeting_table", sd: "secretary_desk", tr: "trophy_case", safe: "safe", fc: "filing_cabinet", dk: "principal_desk", cr: "credenza", pl: "plant", bell: "bell_box" }[o.hofk]; if (/undefined/.test(b)) return;
      if (o.hofk == "safe") [0, 1].forEach(s => { FUS.hofSafe = s; N(b + (s ? "_open" : ""), () => hscSpr(o)); });
      else if (o.hofk == "fc") for (let i = 0; i < 8; i++) { [0, 1, 2].forEach(j => { FUS["hofD" + j] = i >> j & 1; }); N(b + (i ? "_open" + [0, 1, 2].filter(j => i >> j & 1).map(j => j + 1).join("") : ""), () => hscSpr(o)); }
      else if (o.hofk == "pl") [["", 0.8], ["_thirsty", 0.3], ["_dry", 0.1]].forEach(q => { HOF_ST.pl = q[1]; N(b + q[0], () => hscSpr(o)); });
      else if (o.hofk == "bell") [0, 1].forEach(s => { HOF_ST.ring = s ? performance.now() + 1e6 : 0; N(b + (s ? "_ringing" : ""), () => hscSpr(o)); });
      else N(b, () => hscSpr(o)); FUS.hofSafe = 0; HOF_ST.ring = 0; return; }
    if (o.hcf) { const c = o.hcf; if (c == "s") return tap("hsu_t_caf", "cafeteria/sink", o); if (c == "m") { const h = hcfMenu; HCF_MN.forEach((q, i) => { hcfMenu = () => i; N("cafeteria/menu_board_" + (i + 1), () => hscSpr(o)); }); hcfMenu = h; return; }
      const n = { o: "stool", b: "table_" + id, c: "tray_rack_" + id, p: "prep_table" }[c]; if (n && !(c == "o" && done.stool)) { done[n] = 1; N("cafeteria/" + n, () => hscSpr(o)); } return; }
    if (o.ham) { const c = o.ham; if (c == "s") return tap("hsu_t_art", "art_music/sink", o); if (c == "e" && done.easel) return; if (c == "e") done.easel = 1;
      N("art_music/" + ({ w: "shelf", k: "rack", i: "instrument_rack", p: "piano", o: "stool_" + id, e: "easel", d: "drum_kit", m: "music_stand", t: "table", c: "cabinet" }[c]), () => hscSpr(o)); if (o.sl) sl(o, "art_music/cabinet"); return; }
    if (o.hlb) { const n = { b: "bookcase_" + id, t: "table", d: "librarian_desk" }[o.hlb]; if (n) N("library/" + n, () => hscSpr(o)); return; }
    if (k == "hscteach" || k == "hsctable" || k == "hsccase") { const n = r + "/" + { hscteach: "teacher_desk", hsctable: "display_table", hsccase: "cabinet" }[k] + "_" + id; N(n, () => hscSpr(o)); if (o.sl) sl(o, n); }
  });
  function sl(o, n) { [0, 1].forEach(s => { FUS[o.sl + "L"] = s; N(n + "_sliding_door" + (s ? "_left" : "_right"), () => hscSlSpr(o)); }); FUS[o.sl + "L"] = 0; }
  // باب ثلاجة الكافتيريا الزجاجي
  [0, 1].forEach(s => { FUS.hcfD = s; N("cafeteria/fridge_glass_door" + (s ? "_open" : ""), hcfGl); }); FUS.hcfD = 0;
  // رسوم اللوحات وحدها (للصورة المكبّرة)
  Object.keys(HSC_P).forEach(a => { const q = HSC_P[a], c = mk(q[2], q[3]); hscPost(c.getContext("2d"), q); cur = "posters/art/" + a; add("hscart_" + a, "1", c, 0, 0); cur = null; });
  // الدرج
  const b = "stairs/", FL = ["ground", "first", "roof"], WD = { base: "base", G: "stairwell", D: "descent", E: "edge", A: "lower_flight", Af: "lower_rail", B: "upper_flight", Bf: "upper_rail" };
  [[0, "base A Af B Bf"], [1, "base G D A Af B Bf"], [2, "base G D E"]].forEach(q => q[1].split(" ").forEach(p => { cur = b + FL[q[0]] + "_" + WD[p]; add("hss", q[0] + p, hssArt(q[0], p), 0, 0); cur = null; }));
  return R;
}
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 810, height: 1080 } })).newPage(); await p.route("thorn*://**", () => {});
  await p.goto("file://" + PAGE); await p.waitForTimeout(6000); await p.evaluate(() => { frame = function () {}; }); const L = await p.evaluate(IN); await b.close();
  fs.rmSync(OUT, { recursive: true, force: true }); const by = {}, files = [], used = {}, map = {}; let bytes = 0;
  L.forEach(s => { let i = by[s.png]; if (i == null) { let n = s.name; if (used[n]) throw new Error("اسم مكرر " + n); used[n] = 1; i = by[s.png] = files.length; files.push(n + ".png"); const f = path.join(OUT, n + ".png"), d = Buffer.from(s.png.split(",")[1], "base64"); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, d); bytes += d.length; } map[s.id + "|" + s.key] = [i, s.dx, s.dy]; });
  fs.writeFileSync(path.join(OUT, "sprites.json"), '{"files":' + JSON.stringify(files, null, 1) + ',\n"map":{\n' + Object.keys(map).map(k => JSON.stringify(k) + ":" + JSON.stringify(map[k])).join(",\n") + "\n}}\n");
  const D = {}; files.forEach(f => { const d = f.split("/")[0]; D[d] = (D[d] || 0) + 1; }); console.log("حالات " + L.length + " · ملفات " + files.length + " · " + Math.round(bytes / 1024) + "KB", D);
})().catch(e => { console.error(e); process.exit(1); });
