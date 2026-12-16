// ======================================================================
// ThornfieldNPC.js — وحدة الشخصيات الحية (NPC) في ثورنفيلد
//
// تُحقن في صفحة المدينة بعد وحدة التصرفات (ThornfieldBehavior.js)، وتعمل بلا إنترنت وبلا ذكاء اصطناعي خارجي.
// الشخصية الأولى: أمير نجيم (من اللوربوك، دون أي تعديل على Thornfield_lorebook.js).
//
//   • الجسد: طاقة، جوع، عطش، نعاس، مثانة، نظافة، دم، حرارة الجسم، ألم — تتغير مع دقائق اللعبة.
//   • النفس: مزاج، توتر، حاجة اجتماعية، حيرة. والعلاقات: قرب، ثقة، احترام، انزعاج (مع ستيفن والعائلة والأصدقاء).
//   • الروتين من اللوربوك: منبه 06:45، فطور 07:00–07:40، الجامعة في كاليدور، عودة مع حافلة 18:30، النوم 22:00،
//     والحمام الأرضي 23:00–23:20. يستعمل الأثاث والأجهزة الحقيقية (السرير، الكرسي، المصباح، اللابتوب، مفتاح النور،
//     المنبه، الحمام بمزلاجه، الثلاجة، الحليب، الخبز، الكؤوس، الحقيبة على العلّاقة) ولا شيء يحدث بالسحر.
//   • الإدراك: يرى بخط نظر حقيقي (الجدران والأبواب المغلقة تحجب، والظلام يقصّر المدى)، ويسمع بوضوح يخفت مع
//     البعد والجدران والطوابق. ويلاحظ أن بقية السكان لا يتحركون فيحتار ويتفقدهم.
//   • الذاكرة: كل ما يراه ويسمعه ويفعله يُحفظ في ملف مستقل: thornfield_npc.json (بجانب ملف الحفظ).
//   • الكلام: زر Talk تحت زر Play يفتح نافذة رئيسية (تُوقف اللعبة) فيها اختيارات ستيفن، بلا كتابة حرة.
//     الاختيار يظهر فقاعة فوق ستيفن ويسمعه من حوله، وأمير يرد بالفصحى بحسب حالته وذاكرته.
//   • أشرطة أمير الداخلية لا تظهر عند لمسه إلا في وضع المطوّر.
//   • تمرير الوقت (النوم، ضبط الساعة، تغيير التاريخ): يُحاكى ما فاته ثم يوضع في مكانه الصحيح للوقت الجديد.
//
// التحميل: Thornfield_city_simulator.js يقرأ هذا الملف من نسخة المشغّل على الجهاز ويستدعي patch(html).
// ======================================================================

const NPC_CSS = `#nvTalk{position:fixed;left:12px;top:calc(env(safe-area-inset-top,0px) + 104px);z-index:11;padding:8px 14px;border:0;border-radius:12px;background:#c8d8f0;color:#111;font-size:13px;font-weight:bold;display:flex;align-items:center;gap:6px}
#log{top:calc(env(safe-area-inset-top,0px) + 148px)}
.it.nvg{background:#3f7a4f;color:#fff;font-weight:bold}
.it.nvig{background:#2c3040;color:#bbb}
.nvh{margin:12px 2px 0;color:#A9D6B4;font-size:12px;font-weight:bold}
.nvsub{margin:0 2px 4px;color:#c8d8f0;font-size:12px;text-align:center}
#nvBub{position:fixed;left:0;top:0;width:0;height:0;z-index:8;pointer-events:none}
.nvb{position:absolute;transform:translate(-50%,-100%);margin-top:-4px;width:max-content;max-width:200px;min-width:24px;padding:4px 8px 5px;background:#f4ecd0;color:#1c1a22;font-size:12px;line-height:1.45;direction:rtl;text-align:right;white-space:pre-wrap;word-break:break-word;box-shadow:0 -2px 0 0 #1c1a22,0 2px 0 0 #1c1a22,-2px 0 0 0 #1c1a22,2px 0 0 0 #1c1a22,0 4px 0 0 rgba(0,0,0,.25)}
.nvb::after{content:"";position:absolute;left:calc(50% - 3px);top:100%;width:6px;height:2px;margin-top:2px;background:#1c1a22;box-shadow:0 2px 0 0 #1c1a22,0 4px 0 -1px #1c1a22,0 -2px 0 0 #f4ecd0}
.nvb.pl{background:#dcecf8}
.nvb.pl::after{box-shadow:0 2px 0 0 #1c1a22,0 4px 0 -1px #1c1a22,0 -2px 0 0 #dcecf8}
.nvb.th{padding:3px 4px;min-width:0;background:#2a2836}
.nvb.th::after{box-shadow:0 2px 0 0 #1c1a22,0 4px 0 -1px #1c1a22,0 -2px 0 0 #2a2836}
.nvb .pxi{display:block}
#nvDev{display:none;position:fixed;left:12px;top:calc(env(safe-area-inset-top,0px) + 190px);z-index:16;width:270px;max-width:calc(100vw - 24px);max-height:calc(100vh - 330px);overflow:auto;background:rgba(22,24,34,.95);border:2px solid #c8d8f0;border-radius:12px;padding:8px 9px;font-size:11px;line-height:1.35;color:#eee;direction:rtl}
#nvDev.on{display:block}
#nvDev h4{margin:0 0 4px;font-size:13px;color:#c8d8f0;display:flex;justify-content:space-between;align-items:center}
#nvDev h4 button{border:0;border-radius:8px;background:#4a2f35;color:#fff;font-size:11px;padding:4px 8px}
#nvDev .g{margin:6px 0 2px;color:#A9D6B4;font-weight:bold;font-size:11px}
#nvDev .r{display:flex;align-items:center;gap:4px;margin:2px 0}
#nvDev .r .i{width:16px;text-align:center}
#nvDev .r .n{width:62px;color:#ccc;white-space:nowrap}
#nvDev .r .b{position:relative;flex:1;height:7px;border-radius:4px;background:rgba(255,255,255,.15);overflow:hidden;direction:ltr}
#nvDev .r .b i{position:absolute;left:0;top:0;bottom:0;border-radius:4px}
#nvDev .r .v{width:40px;text-align:left;color:#e7d9a8;font-variant-numeric:tabular-nums;direction:ltr;font-size:10px}
#nvDev .t{color:#ddd;margin:2px 0}
#nvDev .m{color:#bbb;margin:2px 0;border-top:1px solid rgba(255,255,255,.08);padding-top:2px}
#nvDev .m b{color:#e7d9a8;font-weight:normal;direction:ltr;unicode-bidi:isolate}`;

const NPC_HTML = `<button id="nvTalk">Talk</button>
<div id="nvBub"></div><div id="nvDev"></div>`;

const NPC_JS = String.raw`/* ===== ThornfieldNPC (npc2): الشخصيات الحية — أمير نجيم أولًا ===== */
var NV_VER = 1;
var NV_SAVED = __NPCSAVED__;
var NV_OWNS = {};    // الشخصيات التي تتولاها هذه الوحدة (منطق التصرفات القديم يتوقف عنها)
var NV = {};         // حالة كل شخصية حية بالاسم
var NV_HEARD = {};   // ما سمعه بقية السكان (ذاكرة خفيفة لهم حتى تُبنى عقولهم)
var NV_SKIP_AT = -1, NV_ACC = 0, NV_PER = 0, NV_DEVT = 0, NV_DEV = null, NV_BUB = [], NV_Q = [];

// ---------------------------------------------------------------------
// 1) البيانات القابلة للضبط (كل الأرقام هنا، لا داخل المنطق)
// ---------------------------------------------------------------------
var NVD = {
  hear: { talk: 95, loud: 140, shout: 190, under: 0.35, notice: 0.1, wall: 0.45, door: 0.6, floor: 0.22, inout: 0.15 },
  view: { inR: 150, dark: 0.35, outDay: 280, outNight: 110, cone: 0.57, near: 14 },   // cone: جيب تمام نصف زاوية الرؤية (~110°)
  stillMin: 45,      // دقائق لعبة بلا حراك حتى يستغرب
  askMin: 9,         // دقائق لعبة يبقى فيها سؤال أمير قائمًا (وأزرار جوابه الخضراء ظاهرة)
  followMax: 90, holdMin: 10, sitMin: 30, lieMin: 25, outMin: 20,   // مدد طلبات ستيفن بدقائق اللعبة
  handR: 22,         // أقصى مسافة لتسليم غرض من يد إلى يد
  memMax: 160, heardMax: 12,
  rate: { hunger: 100 / (16 * 60), thirst: 100 / (10 * 60), sleep: 100 / (20 * 60), bladder: 100 / (6 * 60), energy: 100 / (22 * 60),
          hygiene: 100 / (40 * 60), social: 100 / (30 * 60), puzzle: 100 / (72 * 60), annoy: 1 / 30 },
  // مفاتيح الأنوار لكل غرفة (FUS) — النور حقيقي: مفتاح + كهرباء
  light: { bro: ["ceil", "lampA"], kitchen: ["ktL"], gbath: ["gbL"], hall: ["hlL"], living: ["lvL", "lvLamp"], nadine: ["ndCeil", "ndLamp", "ndNight"], corr1: ["c1L"], parents: ["prL", "prLampK"] },
  room: { bro: "غرفتنا", kitchen: "المطبخ", gbath: "الحمام", hall: "الممر السفلي", living: "غرفة المعيشة", nadine: "غرفة نادين", corr1: "الممر العلوي", parents: "غرفة الوالدين" }
};
// أماكن أمير داخل بيت نجيم (ش4): إحداثيات نسبة لزاوية البيت (وحدة عالم، الخانة = 10)
var NV_SP = {
  bedSide: { f: 1, x: 138, y: 81 }, sw: { f: 1, x: 98, y: 82 }, hang: { f: 1, x: 106, y: 81 }, desk: { f: 1, x: 99, y: 55 },
  room: { f: 1, x: 118, y: 62 }, shelf: { f: 1, x: 137, y: 81 },
  wc: { f: 0, x: 26.6, y: 115 }, wcSeat: { f: 0, x: 26.6, y: 108.4 }, sink: { f: 0, x: 35.4, y: 112 }, shower: { f: 0, x: 16, y: 107 },
  bSw: { f: 0, x: 52, y: 114 }, bOut: { f: 0, x: 78, y: 115 },
  ndDoor: { f: 1, x: 84, y: 125 }, prDoor: { f: 1, x: 85, y: 134 },
  fridge: { f: 0, x: 85, y: 24 }, ksink: { f: 0, x: 96, y: 24 }, kch: { f: 0, x: 94.5, y: 48 }, kSw: { f: 0, x: 100, y: 84 }
};
// أمير نجيم — من اللوربوك فقط (ما لم يذكره اللوربوك مكتوب في README كافتراض)
var NV_AMIR = {
  name: "أمير نجيم", short: "أمير", home: "s4",
  kin: { "ستيفن نجيم": "ستيفن", "كريم نجيم": "أبي", "ليلى نجيم": "أمي", "نادين نجيم": "نادين", "أنسلم": "أنسلم", "باو تران": "باو" },
  fem: { "ليلى نجيم": 1, "نادين نجيم": 1 },
  family: ["كريم نجيم", "ليلى نجيم", "نادين نجيم"],
  rel: { "ستيفن نجيم": [74, 58, 66, 8], "كريم نجيم": [55, 40, 72, 20], "ليلى نجيم": [72, 55, 75, 5], "نادين نجيم": [64, 55, 50, 10], "أنسلم": [82, 75, 80, 0], "باو تران": [78, 72, 70, 0] },
  base: { mood: 58, stress: 38 },
  bag: "am_bag#1",
  bridgeP: 0.45, bridgeAt: 1230, bridgeEnd: 1270,
  teach: {
    phys: ["قانون نيوتن الثاني: القوة تساوي الكتلة مضروبة في التسارع. إن دفعتَ جسمًا أثقل بالقوة نفسها تسارع أقل.",
      "الطاقة لا تفنى ولا تُستحدث، بل تتحول من شكل إلى آخر. حين تفرك يديك تتحول الحركة إلى حرارة.",
      "يسير الضوء نحو ثلاثمئة ألف كيلومتر في الثانية، والصوت نحو ثلاثمئة وأربعين مترًا فقط؛ لذلك نرى البرق قبل أن نسمع الرعد.",
      "الضغط قوة موزعة على مساحة. الإبرة تخترق بسهولة لأن قوتك كلها تتركز في رأس صغير جدًا."],
    alg: ["المتجه له مقدار واتجاه. الإزاحة متجه، أما المسافة فعدد فقط.",
      "المصفوفة جدول من الأعداد، وضرب مصفوفتين يعني تطبيق تحويلين على الفضاء واحدًا بعد الآخر.",
      "المحدد يخبرك كم تمدد المصفوفة المساحة. فإن كان صفرًا فقد سحقت الفضاء إلى بعد أقل."],
    stat: ["المتوسط يتأثر بالقيم الشاذة، أما الوسيط فلا يتأثر بها؛ لهذا يُستعمل الوسيط عند الحديث عن الدخل.",
      "الارتباط لا يعني السببية. مبيعات المثلجات وحوادث الغرق تزدادان معًا في الصيف، لكن إحداهما لا تسبب الأخرى.",
      "الانحراف المعياري يقيس تشتت القيم حول المتوسط: كلما كبر كانت القيم أبعد عن بعضها."]
  },
  subj: { phys: "الفيزياء", alg: "الجبر الخطي", stat: "الإحصاء" }
};
// أسماء الأشرطة في لوحة المطوّر
var NV_BARS = [
  ["g", "الجسد"], ["energy", "الطاقة", "energy"], ["hunger", "الشبع", "hunger"], ["thirst", "الارتواء", "thirst"], ["sleep", "النعاس", "sleep"],
  ["bladder", "المثانة", "bladder"], ["hygiene", "النظافة", "shower"], ["blood", "الدم", "blood"], ["bt", "الحرارة", "temp"], ["pain", "الألم", "injury", 1],
  ["g", "النفس"], ["mood", "المزاج", "mood"], ["stress", "التوتر", "stress", 1], ["social", "الأُنس", "social"], ["puzzle", "الحيرة", "puzzle", 1]
];

// أيقونات بكسلية جديدة (لا إيموجي)
PXD.talk = [".kkkkkkk.", "kwwwwwwwk", "kwkwkwkwk", "kwwwwwwwk", ".kkwkkkk.", "..kwk....", "..kk....."];
PXD.mood = [".kkkkk.", "kyyyyyk", "kykykyk", "kyyyyyk", "kkyyykk", "kykkkyk", ".kkkkk."];
PXD.stress = [".kkkkk.", "krrwrrk", "krrwrrk", "krrwrrk", "krrrrrk", "krrwrrk", ".kkkkk."];
PXD.social = [".kkk.kkk.", "ksssksssk", "ksssksssk", ".kkk.kkk.", "kbbbkGGGk", "kbbbkGGGk", "kkkkkkkkk"];
PXD.puzzle = [".kkkkk.", "kkyyykk", "kykkkyk", "kkkkkyk", "kkkkykk", "kkkykkk", "kkkkkkk", "kkkykkk", ".kkkkk."];
PXD.mem = ["kkkkkkk", "kwwkwwk", "kwgkwgk", "kwwkwwk", "kwgkwgk", "kwwkwwk", "kkkkkkk"];
PXD.eye = ["..kkk..", ".kwwwk.", "kwwbwwk", "kwbkbwk", "kwwbwwk", ".kwwwk.", "..kkk.."];
PXD.star = ["...k...", "..kyk..", "kkkykkk", "kyyyyyk", ".kyyyk.", "kykkkyk", "kk...kk"];
PXD.annoy = ["kk...kk", "krk.krk", ".krkrk.", "..krk..", ".krkrk.", "krk.krk", "kk...kk"];

// ---------------------------------------------------------------------
// 2) أدوات عامة
// ---------------------------------------------------------------------
function nvC(v) { return v < 0 ? 0 : v > 100 ? 100 : v; }
function nvTm(a) { return ((a % 1440) + 1440) % 1440; }
function nvHM(a) { var t = Math.floor(nvTm(a)); return pad2(Math.floor(t / 60)) + ":" + pad2(t % 60); }
function nvEsc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
function nvPick(arr, key) { return arr[Math.floor(mul(hs(String(key)))() * arr.length) % arr.length]; }
function nvRoll(key) { return mul(hs(String(key)))(); }
function nvDur(m) {
  m = Math.round(m); if (m < 60) return arCount(Math.max(1, m), "دقيقة", "دقيقتين", "دقائق");
  var h = Math.floor(m / 60), r = m % 60; return arCount(h, "ساعة", "ساعتين", "ساعات") + (r >= 10 ? " و" + arCount(r, "دقيقة", "دقيقتين", "دقائق") : "");
}
function nvSnd(k, e, o) { if (!player || !e) return; if (bAt(e.x, e.y) !== bAt(player.x, player.y)) return; var d = Math.hypot(e.x - player.x, e.y - player.y); if (d < 70 && ((e.floor || 0) == (player.floor || 0) || d < 30)) try { fuSnd(k, o); } catch (er) {} }
function nvFem(S, name) { return !!(S.P.fem[name] || (typeof NPC_LOOK != "undefined" && NPC_LOOK[name] && NPC_LOOK[name].sx == "f")); }
function nvKin(S, name) { return S.P.kin[name] || String(name || "").split(" ")[0]; }
function nvPlaceOf(e) {
  var b = bAt(e.x, e.y); if (!b) return "الشارع";
  if (b.id == "s4") { var k = hmRoomK(e); return NVD.room[k] || b.n; }
  return b.n;
}
function nvLit(e) { var L = NVD.light[hmRoomK(e)] || []; for (var i = 0; i < L.length; i++) if (FUS[L[i]] && hxKeyOn(L[i])) return true; return false; }
function nvDark(e) { var b = bAt(e.x, e.y); return b ? nightAmt() > 0.45 && !nvLit(e) : nightAmt() > 0.6; }
function nvInRoom(e, k) { return !e.away && bAt(e.x, e.y) === BID.s4 && hmRoomK(e) == k; }

// ---------------------------------------------------------------------
// 3) الحالة: إنشاء، يوم جديد، ذاكرة
// ---------------------------------------------------------------------
function nvNew(P, e) {
  var S = { P: P, e: e, name: P.name,
    b: { energy: 82, hunger: 72, thirst: 76, sleep: 78, bladder: 82, hygiene: 86, blood: 100, bt: 36.8, pain: 0, mood: P.base.mood, stress: P.base.stress, social: 60, puzzle: 0 },
    rel: {}, mem: [], seen: {}, day: null, away: 0, job: null, wk: null, ask: null, cd: {}, t: absMin(), sees: [], heard: null, lastSawP: -1, lit: {} };
  Object.keys(P.rel).forEach(function (k) { var r = P.rel[k]; S.rel[k] = { c: r[0], t: r[1], r: r[2], a: r[3] }; });
  nvDayAt(S, nvD0(absMin()));
  return S;
}
function nvD0(a) { return Math.floor(a / 1440 + 1e-7) * 1440; }
function nvDayAt(S, d0) { d0 = Math.round(d0 / 1440) * 1440; if (!S.day || S.day.d != d0) S.day = { d: d0, chk: {}, n: 0 }; return S.day; }
function nvMem(S, k, txt, o) {
  o = o || {};
  var m = { t: Math.round(S._simT != null ? S._simT : absMin()), k: k, x: String(txt).slice(0, 220), w: o.who || "", s: o.s == null ? 0.4 : o.s, p: o.pl || nvPlaceOf(S.e) };
  S.mem.push(m); if (S.mem.length > NVD.memMax) nvCompact(S); return m;
}
// تقليص الذاكرة: يبقى الأحدث والأهم (الغرائب والعلاقات أبقى)
function nvCompact(S) {
  var now = absMin(), keep = S.mem.slice(-24), old = S.mem.slice(0, -24);
  old.forEach(function (m) { m._sc = m.s + (m.k == "anom" || m.k == "rel" ? 0.4 : m.k == "told" ? 0.6 : 0) + 1 / (1 + (now - m.t) / 1440); });
  old.sort(function (a, b) { return b._sc - a._sc; });
  old = old.slice(0, Math.floor(NVD.memMax * 0.85) - keep.length).sort(function (a, b) { return a.t - b.t; });
  old.forEach(function (m) { delete m._sc; });
  S.mem = old.concat(keep);
}
function nvRecall(S, fn, n) { var r = []; for (var i = S.mem.length - 1; i >= 0 && r.length < (n || 3); i--) if (fn(S.mem[i])) r.push(S.mem[i]); return r; }
function nvRel(S, who) { return S.rel[who] || (S.rel[who] = { c: 30, t: 30, r: 40, a: 0 }); }
function nvRelAdd(S, who, c, t, r, a, why) {
  var R = nvRel(S, who); R.c = nvC(R.c + (c || 0)); R.t = nvC(R.t + (t || 0)); R.r = nvC(R.r + (r || 0)); R.a = nvC(R.a + (a || 0));
  if (why && (Math.abs(c || 0) + Math.abs(a || 0) >= 4)) nvMem(S, "rel", why, { who: who, s: 0.55 });
}

// ---------------------------------------------------------------------
// 4) الجسد والنفس: تغيّر الأشرطة مع دقائق اللعبة
// ---------------------------------------------------------------------
function nvNeeds(S, m, ctx) {
  if (!(m > 0)) return;
  var B = S.b, R = NVD.rate, sl = !!ctx.sleep, e = S.e;
  B.hunger = nvC(B.hunger - R.hunger * m * (sl ? 0.45 : 1));
  B.thirst = nvC(B.thirst - R.thirst * m * (sl ? 0.3 : 1));
  B.bladder = nvC(B.bladder - R.bladder * m * (sl ? 0.4 : 1));
  B.hygiene = nvC(B.hygiene - R.hygiene * m * (ctx.walk ? 1.4 : 1));
  if (sl) { B.sleep = nvC(B.sleep + m * 100 / (7.5 * 60)); B.energy = nvC(B.energy + m * 0.4); }
  else { B.sleep = nvC(B.sleep - R.sleep * m); B.energy = nvC(B.energy - R.energy * m * (ctx.walk ? 1.6 : 1)); }
  if (!ctx.away) B.social = nvC(B.social - R.social * m * (sl ? 0.2 : 1)); else B.social = nvC(B.social + m * 0.04);
  B.puzzle = nvC(B.puzzle - R.puzzle * m);
  // المزاج والتوتر ينجذبان نحو هدف يتحدد بالحاجات
  var tg = S.P.base.mood - (B.hunger < 30 ? 12 : 0) - (B.thirst < 30 ? 10 : 0) - (B.sleep < 30 ? 12 : 0) - (B.bladder < 20 ? 8 : 0) - (B.hygiene < 30 ? 6 : 0) - (B.social < 25 ? 6 : 0) - (B.puzzle > 60 ? 6 : 0);
  var ts = S.P.base.stress + (B.sleep < 30 ? 10 : 0) + (B.puzzle > 50 ? 8 : 0) + (ctx.study ? 6 : 0) - (sl ? 8 : 0);
  var k = Math.min(1, m / 120); B.mood = nvC(B.mood + (tg - B.mood) * k); B.stress = nvC(B.stress + (ts - B.stress) * k);
  // حرارة الجسم: تقترب من 37 بالداخل، وتتأثر بالبرد أو الحر الشديد بالخارج (ملابسه: سترة رمادية وقميص)
  var env = 21; try { env = e && !e.away ? tempAt(e.x, e.y) : 21; } catch (er) {}
  var tb = 36.8 + (env < 5 ? -0.5 : env < 10 ? -0.2 : env > 33 ? 0.4 : 0) + (sl ? -0.2 : 0);
  B.bt = Math.round((B.bt + (tb - B.bt) * Math.min(1, m / 60)) * 100) / 100;
  Object.keys(S.rel).forEach(function (w) { var r = S.rel[w]; if (r.a > 0) r.a = nvC(r.a - R.annoy * m); });
}
function nvCtx(S) { var e = S.e, J = S.job; return { sleep: !!(e.asleep && e.fuBed), walk: !!e.path, away: !!S.away, study: !!(J && J.id == "study") }; }

// ---------------------------------------------------------------------
// 5) الجدول اليومي من اللوربوك + المنبه
// ---------------------------------------------------------------------
// حلقة ساعة منبه أمير الخاطئة بعد انقطاع الكهرباء: ترن كلما وصلت ساعتها الخاصة إلى 06:45
function nvLostRing(a, b) { var z = FUS.amZ || 0, k = Math.ceil((a - z - 405) / 1440), x = z + 405 + k * 1440; return x <= b ? x : -1; }
function nvWakeCalc(S, d0) {
  if (FUS.alarmA && hxOn("alarmA")) {
    if (!FUS.amLost) return { w: d0 + 405, why: "alarm" };
    var r = nvLostRing(d0 - 120, d0 + 455);
    if (r >= 0 && r >= d0 + 395) return { w: r, why: "odd" };
    if (r >= 0) return { w: d0 + 405, why: "night", r: r };
  }
  return { w: d0 + 455, why: FUS.alarmA ? "power" : "off" };
}
function nvWake(S, d0) {
  if (S.wk && S.wk.d == d0) return S.wk.w;
  var k = Math.floor(absMin()); if (S.wkc && S.wkc.k == k && S.wkc.d == d0) return S.wkc.w;
  var w = nvWakeCalc(S, d0).w; S.wkc = { k: k, d: d0, w: w }; return w;
}
function nvSlotAt(S, a) {
  var tm = nvTm(a), d0 = nvD0(a);
  if (tm < 475) {
    var w = nvWake(S, d0);
    if (a < w) return "sleep";
    if (a < w + 15) return "morning";
    if (w <= d0 + 425 && tm < 460) return "breakfast";
    return "leave";
  }
  if (tm < 1110) return "away";
  if (tm < 1140) return "back";
  if (tm < 1300) return "evening";
  if (tm < 1320) return "bedprep";
  if (tm < 1380) return "sleep";
  if (tm < 1400) return "nightbath";
  return "sleep";
}
function nvBridgeDay(S, d0) { return nvRoll("bridge|" + S.name + "|" + d0) < S.P.bridgeP && !(WX.ev && /storm|blizzard|rain|snow/.test(WX.ev.id || "")); }

// ---------------------------------------------------------------------
// 6) الحركة: مسار دقيق إلى نقطة، والجلوس والقيام والسرير
// ---------------------------------------------------------------------
function nvSpot(k, S) {
  if (k && typeof k == "object") return k;
  var b = BID.s4, p = NV_SP[k];
  if (p) return { b: b, f: p.f, x: b.x + p.x, y: b.y + p.y };
  if (k == "gate" || k == "bridge") {
    if (S && S.lm && S.lm[k]) return S.lm[k];
    var L = null; for (var i = 0; i < LM.length; i++) if (LM[i].id == k) L = LM[i];
    if (!L) return null;
    var c = bhNearOpen(Math.floor(L.x / CS), Math.floor(L.y / CS) + (k == "bridge" ? 2 : 1)); if (!c) return null;
    var T = { b: null, f: 0, x: c.c * CS + CS / 2, y: c.r * CS + CS / 2 };
    if (S) { S.lm = S.lm || {}; S.lm[k] = T; }
    return T;
  }
  if (k == "player" && player) return nvNearSpot(S, player);
  return null;
}
// نقطة حرة قريبة من شخص (يقف أمامه لا فوقه)
function nvNearSpot(S, o) {
  var pb = bAt(o.x, o.y), f = pb ? Math.min(o.floor || 0, pb.fl - 1) : 0, ang = Math.atan2(S.e.y - o.y, S.e.x - o.x);
  for (var rr = 9; rr <= 15; rr += 6) for (var tr = 0; tr < 8; tr++) {
    var a = ang + (tr % 2 ? 1 : -1) * Math.ceil(tr / 2) * Math.PI / 4, x = o.x + Math.cos(a) * rr, y = o.y + Math.sin(a) * rr;
    if (pb) { var c2 = Math.floor((x - pb.x) / CS), r2 = Math.floor((y - pb.y) / CS), row = pb.maps[f][r2], ch = row ? row.charAt(c2) : "#";
      if (bAt(x, y) === pb && (ch == "." || ch == "S") && !fuBlockAt(x, y, f) && nvLine(pb, f, x, y, o.x, o.y, false) > 0) return { b: pb, f: f, x: x, y: y }; }
    else if (bhOutOK(Math.floor(x / CS), Math.floor(y / CS))) return { b: null, f: 0, x: x, y: y };
  }
  return null;
}
function nvPath(e, T) {
  var pts = [], cb = bAt(e.x, e.y), cx = e.x, cy = e.y, tb = T.b || null, tc, tr;
  if (tb) { tc = Math.floor((T.x - tb.x) / CS); tr = Math.floor((T.y - tb.y) / CS); } else { tc = Math.floor(T.x / CS); tr = Math.floor(T.y / CS); }
  if (cb) {
    if (e.floor >= cb.fl) e.floor = 0;
    var lc = bhLoc(cb, e);
    if (tb === cb) { if (!bhWalkIn(cb, e.floor || 0, lc.x, lc.y, T.f, tc, tr, pts)) return null; pts.push({ x: T.x, y: T.y, f: T.f }); return pts; }
    var m = bhDoorFrom(cb, cb.c + lc.x, cb.r + lc.y), fv = FV[cb.face];
    if (!bhWalkIn(cb, e.floor || 0, lc.x, lc.y, 0, m.x, m.y, pts)) return null;
    cx = bhWx(cb, m.x + fv[0]); cy = bhWy(cb, m.y + fv[1]); pts.push({ x: cx, y: cy, f: 0 });
  }
  if (tb) {
    var lm = bhDoorFrom(tb, Math.floor(cx / CS), Math.floor(cy / CS)), fv2 = FV[tb.face];
    if (!bhOutLeg(cx, cy, tb.c + lm.x + fv2[0], tb.r + lm.y + fv2[1], pts)) return null;
    pts.push({ x: bhWx(tb, lm.x), y: bhWy(tb, lm.y), f: 0 });
    if (!bhWalkIn(tb, 0, lm.x, lm.y, T.f, tc, tr, pts)) return null;
  } else if (!bhOutLeg(cx, cy, tc, tr, pts)) return null;
  pts.push({ x: T.x, y: T.y, f: T.f || 0 });
  return pts;
}
function nvStand(e) {
  if (e.fuBed) fuLeave(e);
  if (e.seat) { var st = e.seat; if (st.who === e) st.who = null; e.seat = null; }
  if (e.pose) { e.pose = null; e.act = "idle"; }
  if (e.preSit) { if (!fuBlockAt(e.preSit.x, e.preSit.y, e.floor)) { e.x = e.preSit.x; e.y = e.preSit.y; } e.preSit = null; }
  e.asleep = false;
}
function nvAt(e, T, tol) { return !!T && bAt(e.x, e.y) === (T.b || null) && (e.floor || 0) == (T.f || 0) && Math.hypot(e.x - T.x, e.y - T.y) <= (tol || 1.5); }
function nvGoTo(e, T) {
  if (!T) return false; if (nvAt(e, T)) { e.path = null; return true; }
  nvStand(e);
  var pts = nvPath(e, T); if (!pts) return false;
  e.path = pts.length ? pts : null; e.destName = ""; return true;
}
function nvTeleport(S, k) {
  var e = S.e, T = nvSpot(k, S); if (!T) return false;
  nvStand(e); e.path = null; e.x = T.x; e.y = T.y; e.floor = T.f || 0; e.lx = e.x; e.ly = e.y; return true;
}
function nvSit(e, id) { var o = FUID[id]; if (!o) return false; var st = fuChairSeat(o); if (st.who && st.who !== e) return false; if (st.who === e && e.seat === st) return true; return fuSitOn(st, e); }
function nvSitAt(e, x, y, dir) { nvStand(e); e.preSit = { x: e.x, y: e.y }; e.x = x; e.y = y; e.dir = dir; e.pose = "sit"; e.ft = 0; }
function nvFace(e, o) { var dx = o.x - e.x, dy = o.y - e.y; if (Math.abs(dx) > Math.abs(dy) * 0.8) e.dir = dx > 0 ? "E" : "W"; else e.dir = dy > 0 ? "S" : "N"; }
function nvBedIn(S) {
  var e = S.e, o = FUID.bedA, c = FUC.bedA; if (!o || !c) return false;
  if (e.fuBed && e.fuBed.o === o) { e.asleep = true; return true; }
  nvStand(e);
  if (!fuBedLie(e, o, nvPick(["back", "side", "sideN", "belly"], "bed|" + S.day.d), true)) return false;
  if (!c.s[1].slots[0] && c.s[2].slots[0]) { c.s[1].slots[0] = c.s[2].slots[0]; c.s[2].slots[0] = null; }
  e.fuBed.q.cov = !!c.s[1].slots[0]; fuBedPlace(o); e.asleep = true; return true;
}
function nvBedOut(S) {
  var e = S.e; if (!e.fuBed) return;
  var o = e.fuBed.o, cc = FUC[o.ct]; fuLeave(e);
  if (o.id == "bedA" && cc.s[1].slots[0] && !cc.s[2].slots[0] && !fuOcc(o).some(function (q) { return q.cov; })) { cc.s[2].slots[0] = cc.s[1].slots[0]; cc.s[1].slots[0] = null; fuClearCache(o.id); } // يطوي بطانيته
}
function nvSetAway(S, on) {
  var e = S.e; S.away = on ? 1 : 0; e.away = !!on;
  if (on) { nvStand(e); e.path = null; var g = nvSpot("gate", S); if (g) { e.x = g.x; e.y = g.y; e.floor = 0; } }
}

// ---------------------------------------------------------------------
// 7) الأغراض الحقيقية: الحقيبة، الكؤوس، الحليب، الخبز، الماء، الصابون، الحمام
// ---------------------------------------------------------------------
fuCt("nvAmCarry", "مع أمير", [["مع أمير", null, [], 4]]);   // حاوية خفية: ما يحمله أمير خارج البيت (حتى لا يعيدها fuReconcile)
function nvFind(id) { var r = null; Object.keys(FUC).some(function (k) { return FUC[k].s.some(function (s, si) { var i = s.slots.indexOf(id); if (i >= 0) { r = { k: k, s: si, i: i }; return true; } return false; }); }); return r; }
function nvTake(id) { var w = nvFind(id); if (!w) return false; FUC[w.k].s[w.s].slots[w.i] = null; fuClearCache(w.k); FUICO2 = {}; return true; }
function nvPut(id, ct, si) { var C = FUC[ct]; if (!C) return false; var sl = C.s[si || 0].slots, i = sl.indexOf(null); if (i < 0) sl.push(id); else sl[i] = id; fuClearCache(ct); FUICO2 = {}; return true; }
function nvHeldByPl(id) { return ["R", "L"].some(function (h) { var it = PS.hands[h]; return it && (it.id == id || fuStk(it.id).indexOf(id) >= 0); }); }
function nvBagTo(S, where) {
  var id = S.P.bag; if (!PKDEF[id] || FUGONE[id]) return "none";
  var w = nvFind(id);
  if (where == "carry") { if (w && w.k == "nvAmCarry") return "ok"; if (!w) return nvHeldByPl(id) ? "steven" : "lost"; nvTake(id); nvPut(id, "nvAmCarry"); return "ok"; }
  if (w && w.k == "hang") return "ok"; if (w && w.k != "nvAmCarry") return "ok";
  if (w) { nvTake(id); nvPut(id, "hang"); } return "ok";
}
function nvFindK(kind, test) { var r = null; Object.keys(FUC).some(function (k) { if (k == "nvAmCarry" || k == "ktSink" || k == "ktTrash") return false; return FUC[k].s.some(function (s) { return s.slots.some(function (id) { if (id && !FUGONE[id] && fuIK(id) == kind && (!test || test(id))) { r = id; return true; } return false; }); }); }); return r; }
// أول غرض داخل حاوية (أو قسم منها) يحقق الشرط
function nvInCt(ct, test, si) { var C = FUC[ct], r = null; if (!C) return null; C.s.some(function (s, i) { if (si != null && i != si) return false; return s.slots.some(function (id) { if (id && !FUGONE[id] && (!test || test(id))) { r = id; return true; } return false; }); }); return r; }
// صالح للأكل: غير خربان وغير متجمد (نفس قواعد ثلاجة ستيفن)
function nvBad(id) { return typeof frBad == "function" && frBad(id); }
function nvFrozen(id) { return ((FUST[id] || {}).frz || 0) >= 0.5; }
function nvEatUp(id) { nvTake(id); FUGONE[id] = 1; delete FUST[id]; FUICO2 = {}; }
function nvToTrash(id) { nvTake(id); if (!nvPut(id, "ktTrash", 0)) FUGONE[id] = 1; }
// كأس نظيفة: من الخزانة، أو من رف التنشيف، وإلا يغسل واحدة من الحوض (سائل الجلي حقيقي)
function nvGlass(S) {
  var clean = function (id) { var s = FUST[id]; return fuIK(id) == "glass" && !(s && (s.dirty || s.fill > 0)); };
  var g = nvFindK("glass", clean) || nvInCt("ktSink", clean, 0); if (g) return g;
  g = nvInCt("ktSink", function (id) { return fuIK(id) == "glass"; }, 1); if (!g) return null;
  var ds = nvItem("kt_dsoap"), st = fuSt(g); if (ds) hmUse(ds, 3); st.dirty = 0; st.oil = 0; st.fill = 0; st.wetD = 1;
  if (S && S.e && !S._sim) nvSnd("tap", S.e);
  if (S) S._washed = 1; return g;
}
function nvGlassUsed(id) { if (!id) return; nvTake(id); var s = fuSt(id); s.dirty = 1; s.fill = 0; nvPut(id, "ktSink", 1); }
function nvItem(key) { var ids = Object.keys(PKDEF).filter(function (i) { return PKDEF[i].item == key && !FUGONE[i] && nvFind(i); }); return ids[0] || null; }
// الخبز الحقيقي: أرغفة من داخل كيس الخبز العربي، وإلا شرائح من كيس التوست. العفن يُرمى في السلة.
function nvBread(S, n, out) {
  var got = 0, pts = 0, kinds = [["kt_pita", "pita", 9], ["kt_toastbag", "tslice", 5]];
  for (var q = 0; q < kinds.length && !got; q++) {
    var bag = nvItem(kinds[q][0]), want = q ? n + 1 : n; if (!bag) continue;
    for (var i = 0; i < want; i++) {
      var id = nvInCt("i:" + bag, function (z) { return fuIK(z) == kinds[q][1] && !nvFrozen(z); }); if (!id) break;
      if (nvBad(id)) { nvToTrash(id); out.mold = 1; i--; continue; }
      nvEatUp(id); got++; pts += kinds[q][2];
    }
    if (got) out.parts.push(q ? arCount(got, "شريحة توست", "شريحتي توست", "شرائح توست") : (got == 1 ? "رغيف خبز" : "رغيفي خبز"));
  }
  if (!got) out.nobread = 1;
  S.b.hunger = nvC(S.b.hunger + pts); return got;
}
// ما يُدهن أو يُؤكل مع الخبز: مربى أو عسل أو لبنة/زبادي أو تونة أو خضار (كلها كميات حقيقية تنقص)
function nvSide(S, out, dinner) {
  var B = S.b, j = nvItem("kt_jam"), h = nvItem("kt_honey");
  if (!dinner) {
    if (j && !nvBad(j) && (hmAmt(j) || 0) >= 20 && hmUse(j, 25)) { out.parts.push("مربى"); B.hunger = nvC(B.hunger + 3); return; }
    if (h && (hmAmt(h) || 0) >= 15 && hmUse(h, 20)) { out.parts.push("عسل"); B.hunger = nvC(B.hunger + 3); return; }
  }
  var y = nvInCt("fridge", function (z) { return fuIK(z) == "yogurt" && !nvBad(z) && !nvFrozen(z); }), sp = nvFindK("spoon", function (z) { return !(FUST[z] || {}).dirty; }) || nvFindK("tspoon", function (z) { return !(FUST[z] || {}).dirty; });
  if (y && sp) { nvEatUp(y); nvTake(sp); fuSt(sp).dirty = 1; nvPut(sp, "ktSink", 1); out.parts.push("علبة زبادي"); B.hunger = nvC(B.hunger + 7); B.thirst = nvC(B.thirst + 2); return; }
  if (dinner) {
    var tu = nvItem("kt_tuna"), op = nvItem("kt_canop");
    if (tu && op && (hmAmt(tu) || 0) >= 160) { nvEatUp(tu); out.parts.push("علبة تونة"); B.hunger = nvC(B.hunger + 8); return; }
    var veg = nvInCt("fridge", function (z) { var k = fuIK(z); return (k == "tomato" || k == "cucumber") && !nvBad(z) && !nvFrozen(z); });
    if (veg) { var vk = fuIK(veg); nvEatUp(veg); out.parts.push(vk == "tomato" ? "حبة طماطم" : "حبة خيار"); B.hunger = nvC(B.hunger + (vk == "tomato" ? 4 : 3)); return; }
  }
  if (j && !nvBad(j) && (hmAmt(j) || 0) >= 20 && hmUse(j, 25)) { out.parts.push("مربى"); B.hunger = nvC(B.hunger + 3); return; }
}
// الفطور الحقيقي: حليب من الكرتون (250 مل) بكأس نظيف، ورغيفان أو ثلاث شرائح توست، ومربى أو عسل
function nvEatBreakfast(S, ev) {
  var out = { parts: [] }, B = S.b, milk = nvItem("kt_milk"), gl = nvGlass(S);
  if (milk && nvBad(milk)) { out.sour = 1; nvMem(S, "obs", "الحليب في الثلاجة حامض؛ رائحته تغيّرت فلم أشربه.", { s: 0.5 }); }
  else if (milk && nvFrozen(milk)) nvMem(S, "obs", "كرتون الحليب متجمد! من وضعه في الفريزر؟", { s: 0.5 });
  else if (milk && gl && (hmAmt(milk) || 0) >= 120) { var v = Math.min(250, hmAmt(milk)); hmUse(milk, v); out.parts.push("كأس حليب"); B.thirst = nvC(B.thirst + v / 14); B.hunger = nvC(B.hunger + v / 50); out.milk = 1; }
  else { out.nomilk = 1; nvMem(S, "obs", "لم يبقَ حليب يكفي لكأس.", { s: 0.45 }); }
  nvBread(S, 2, out);
  if (out.parts.length) nvSide(S, out, false);
  if (out.mold) nvMem(S, "obs", "وجدتُ خبزًا متعفنًا في الكيس فرميتُه في السلة.", { s: 0.45 });
  if (out.nobread) nvMem(S, "obs", "نفد الخبز في البيت.", { s: 0.5 });
  if (gl && (B.thirst < 70 || !out.milk)) nvDrink(S, out.parts, gl); else if (gl && out.milk) nvGlassUsed(gl);
  if (ev) { if (out.nomilk) ev.push(["nomilk"]); if (out.nobread) ev.push(["nobread"]); }
  return out.parts;
}
function nvEatMeal(S) { // عشاء أو وجبة خفيفة
  var out = { parts: [] };
  nvBread(S, 2, out); nvSide(S, out, true);
  if (out.mold) nvMem(S, "obs", "وجدتُ خبزًا متعفنًا في الكيس فرميتُه في السلة.", { s: 0.45 });
  if (out.nobread && !nvRecall(S, function (m) { return m.x == "نفد الخبز في البيت." && absMin() - m.t < 720; }, 1).length) nvMem(S, "obs", "نفد الخبز في البيت.", { s: 0.5 });
  nvDrink(S, out.parts);
  return out.parts;
}
// الماء: من قنينة الثلاجة إن بقي فيها، وإلا من حنفية المطبخ بكأس
function nvDrink(S, parts, gl) {
  gl = gl || nvGlass(S); var w = nvInCt("fridge", function (z) { return fuIK(z) == "wbottle" && !nvFrozen(z) && (hmAmt(z) || 0) >= 100; }), B = S.b, v;
  if (w) { v = Math.min(250, hmAmt(w)); hmUse(w, v); if (parts) parts.push("ماء بارد"); }
  else { v = 250; if (parts) parts.push("ماء من الحنفية"); }
  B.thirst = nvC(B.thirst + v / 10); B.bladder = nvC(B.bladder - v / 80);
  if (gl) nvGlassUsed(gl);
}
function nvUseToilet(S, priv) {
  var B = S.b, out = {};
  if (FUS.tFl) out.unflushed = 1;
  FUS.tLid = 0; B.bladder = 100; FUS.tUse = 1;
  if (priv && FUS.tRoll > 0) { FUS.tRoll = Math.max(0, FUS.tRoll - 5); try { if (typeof gbRollSync == "function") gbRollSync(); } catch (er) {} }
  FUS.tFl = 0; FUS.tLid = 1; FUS.tUse = 0; fuClearCache("gbToilet");
  return out;
}
function nvWashHands(S) { var s = nvItem("gb_lsoap"); if (s) hmUse(s, 1.5); S.b.hygiene = nvC(S.b.hygiene + 3); }
function nvBrush(S) { var p = nvItem("gb_paste"); if (p) hmUse(p, 1); S.b.hygiene = nvC(S.b.hygiene + 4); }
function nvShowerUse(S, sim) {
  var bw = nvItem("gb_bwash"), sh = nvItem("gb_shamp"), hot = typeof elHotW == "function" ? elHotW() : true;
  if (bw) hmUse(bw, 8); if (sh) hmUse(sh, 7);
  if (sim && hot && typeof FUS.elTank == "number") FUS.elTank = Math.max(16, FUS.elTank - 9);   // بالتمرير: عشر دقائق من الماء الحار تخرج من خزان السخان (بالوقت الحقيقي يحسبها elTankTick)
  S.b.hygiene = 100; S.b.mood = nvC(S.b.mood + (hot ? 5 : -4)); S.b.stress = nvC(S.b.stress - (hot ? 6 : 0));
  return hot;
}

// ---------------------------------------------------------------------
// 8) الإدراك: البصر (خط نظر عبر خانات البيت/المدينة) والسمع (وضوح يخفت مع الجدران)
// ---------------------------------------------------------------------
function nvCellBlocksIn(b, f, c, r) {
  if (c < 0 || r < 0 || c >= b.w || r >= b.h) return 1;
  var ch = b.maps[f][r].charAt(c);
  if (ch == "#" || ch == "w") return 1;
  if (ch == "d" || ch == "D") { var d = doorAt(b, f, c, r); if (d && !d.open && (d.a || 0) < 0.5) return 2; }
  return 0;
}
// يرجع معامل الخفوت بين نقطتين داخل بيت واحد (1 = لا حاجز، 0 = حاجب تمامًا للبصر)
function nvLine(b, f, x0, y0, x1, y1, sound) {
  var d = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(d / 2.5)), lastK = "", k = 1, c0 = Math.floor((x0 - b.x) / CS), r0 = Math.floor((y0 - b.y) / CS), c1 = Math.floor((x1 - b.x) / CS), r1 = Math.floor((y1 - b.y) / CS);
  for (var i = 1; i < n; i++) {
    var x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n, c = Math.floor((x - b.x) / CS), r = Math.floor((y - b.y) / CS);
    if ((c == c0 && r == r0) || (c == c1 && r == r1)) continue;
    var key = c + "," + r; if (key == lastK) continue; lastK = key;
    var bl = nvCellBlocksIn(b, f, c, r);
    if (bl) { if (!sound) return 0; k *= bl == 2 ? NVD.hear.door : NVD.hear.wall; if (k < 0.02) return 0; }
  }
  return k;
}
function nvLosOut(x0, y0, x1, y1) {
  var d = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(d / 5));
  for (var i = 1; i < n; i++) { var c = Math.floor((x0 + (x1 - x0) * i / n) / CS), r = Math.floor((y0 + (y1 - y0) * i / n) / CS); if (inB(c, r) && bgrid[ix(c, r)]) return false; }
  return true;
}
function nvViewR(e, b) { if (b) return NVD.view.inR * (nvDark(e) ? NVD.view.dark : 1); return nightAmt() > 0.5 ? NVD.view.outNight : NVD.view.outDay; }
function nvInCone(e, dx, dy) { var v = { N: [0, -1], S: [0, 1], E: [1, 0], W: [-1, 0] }[e.dir || "S"] || [0, 1], d = Math.hypot(dx, dy) || 1; return (dx * v[0] + dy * v[1]) / d >= NVD.view.cone; }
function nvCanSee(S, o) {
  var e = S.e; if (S.away || e.asleep || !o || o.away) return false;
  var eb = bAt(e.x, e.y), ob = bAt(o.x, o.y); if (eb !== ob) return false;
  if (eb && (o.floor || 0) != (e.floor || 0)) return false;
  var dx = o.x - e.x, dy = o.y - e.y, d = Math.hypot(dx, dy); if (d > nvViewR(e, eb)) return false;
  if (d > NVD.view.near && !e.fuBed && !nvInCone(e, dx, dy)) return false;
  return eb ? nvLine(eb, e.floor || 0, e.x, e.y, o.x, o.y, false) > 0 : nvLosOut(e.x, e.y, o.x, o.y);
}
// وضوح الصوت من a إلى b (0..1)
function nvClarity(a, b, loud) {
  var H = NVD.hear, R = loud >= 2 ? H.shout : loud == 1 ? H.loud : H.talk, d = Math.hypot(a.x - b.x, a.y - b.y); if (d > R) return 0;
  var c = 1 - d / R, ba = bAt(a.x, a.y), bb = bAt(b.x, b.y);
  if (ba !== bb) c *= (ba && bb) ? 0.03 : H.inout;
  else if (ba) { if ((a.floor || 0) != (b.floor || 0)) c *= H.floor; else c *= nvLine(ba, a.floor || 0, a.x, a.y, b.x, b.y, true); }
  return c;
}
function nvPerceive(S) {
  var e = S.e, now = absMin(), seen = [];
  if (S.away || e.asleep) { S.sees = []; return; }
  ents.forEach(function (o) { if (o === e || !nvCanSee(S, o)) return; seen.push(o.name); nvSeen(S, o, now); });
  S.sees = seen;
}
function nvSeen(S, o, now) {
  var r = S.seen[o.name];
  if (!r) r = S.seen[o.name] = { sx: o.x, sy: o.y, mv: now, f: o.floor || 0, t: now, first: now };
  if (Math.hypot(o.x - r.sx, o.y - r.sy) > 3 || (o.floor || 0) != r.f || (!!o.fuBed) != !!r.bed) { r.sx = o.x; r.sy = o.y; r.mv = now; r.f = o.floor || 0; }
  var gap = now - r.t; r.t = now; r.pl = nvPlaceOf(o); r.bed = o.fuBed ? 1 : 0; r.sl = o.asleep ? 1 : 0;
  if (o === player) { if (S.lastSawP >= 0 && now - S.lastSawP > 90) nvSpeakUp(S, "seeAgain"); S.lastSawP = now; return; }
  if (gap > 60) nvMem(S, "saw", "رأيتُ " + nvKin(S, o.name) + " في " + r.pl + ".", { who: o.name, s: 0.2 });
  nvStillCheck(S, o, r, now);
}
// الغرابة: أحد واقف بلا حراك (وهو ليس نائمًا بسريره)
function nvStillCheck(S, o, r, now) {
  if (o.fuBed && o.asleep) return;
  var still = now - r.mv; if (still < NVD.stillMin) return;
  if (r.an && now - r.an < 240) return; r.an = now;
  var fem = nvFem(S, o.name), kin = nvKin(S, o.name);
  S.b.puzzle = nvC(S.b.puzzle + 6 + Math.min(10, still / 60));
  nvMem(S, "anom", kin + " " + (fem ? "واقفة" : "واقف") + " في " + r.pl + " لا " + (fem ? "تتحرك" : "يتحرك") + " منذ " + nvDur(still) + ".", { who: o.name, s: 0.85 });
  if (!S.day.chk[o.name] && nvCanDetour(S) && bAt(o.x, o.y) === bAt(S.e.x, S.e.y)) { S.day.chk[o.name] = 1; nvQueue(S, nvJobCheck(S, o)); }
  else nvThink(S);
}
// السمع: كل من حول المتكلم يسمع بقدر الوضوح
function nvSpeak(e, txt, loud) {
  txt = String(txt || "").trim(); if (!txt) return;
  nvBubble(e, txt, { pl: e === player });
  ents.forEach(function (o) {
    if (o === e || o.away) return;
    var c = nvClarity(e, o, loud); if (c < NVD.hear.notice) return;
    if (o === player) { nvPlayerHears(e, txt, c); return; }
    var S = NV[o.name];
    if (S) nvOnHear(S, e, txt, c, loud);
    else { var L = NV_HEARD[o.name] || (NV_HEARD[o.name] = []); L.push([Math.round(absMin()), e.name, c >= NVD.hear.under ? txt.slice(0, 120) : "", Math.round(c * 100) / 100]); if (L.length > NVD.heardMax) L.shift(); }
  });
}
function nvPlayerHears(e, txt, c) {
  if (nvBubbleShown(e)) return;
  var S = NV[e.name], nm = S ? S.P.short : e.name;
  log(c >= NVD.hear.under ? "صوت " + nm + " من " + nvPlaceOf(e) + ": «" + nvEsc(txt) + "»" : "تسمع صوت " + nm + "، لكنك لا تتبين كلامه.");
}

// ---------------------------------------------------------------------
// 9) المهام: خطوات (اذهب، افعل، انتظر، قل) ومشغّل خطوات
// ---------------------------------------------------------------------
function nvJob(id, a, steps, o) { var J = { id: id, a: a, s: steps, i: 0 }; if (o) for (var k in o) J[k] = o[k]; return J; }
function nvG(to, a) { return { k: "go", to: to, a: a }; }
function nvD(f, a) { return { k: "do", f: f, a: a }; }
function nvW(m, a) { return { k: "wait", m: m, a: a }; }
function nvY(t, loud) { return { k: "say", t: t, loud: loud }; }
function nvWhen(st, f) { st.when = f; return st; }
function nvNotAtDesk(S) { var e = S.e; return !(e.seat && e.seat.fu === FUID.chairA); }
function nvAct(S) { var J = S.job; if (S.away) return "في الجامعة بكاليدور"; if (!J) return S.e.asleep ? "نائم" : "واقف"; var st = J.s[J.i]; var a = (st && st.a) || J.a; return typeof a == "function" ? a(S) : a; }
function nvEndJob(S) { var J = S.job; S.job = null; if (J && J.end) try { J.end(S, J); } catch (er) {} if (S.next && S.next.length) S.job = S.next.shift(); }
function nvAbort(S) { var J = S.job; if (!J) return; S.job = null; S.e.path = null; if (J.end) try { J.end(S, J, true); } catch (er) {} }
function nvFail(S, why) { var J = S.job; if (J) nvMem(S, "act", "تعذر علي " + J.a + (why ? " (" + why + ")" : "") + ".", { s: 0.3 }); nvAbort(S); S.cd.fail = absMin() + 3; }
function nvQueue(S, J) {
  if (!J) return;
  var cur = S.job;
  if (!cur || (!cur.sticky && !cur.urgent)) { if (cur) nvAbort(S); S.job = J; }
  else { S.next = S.next || []; S.next.push(J); }
}
function nvCanDetour(S) { var sl = nvSlotAt(S, absMin()), J = S.job; return !S.away && !S.e.asleep && (sl == "evening" || sl == "back" || sl == "morning" || sl == "bedprep") && !(J && (J.sticky || J.urgent || J.id == "check")); }
function nvHeldBath(e) { if (!PR_BATHD || !FUS.bLt || PR_BATHD.open || !e.path || !e.path.length) return false; var w = e.path[0]; return doorAtW(w.x, w.y, w.f) === PR_BATHD; }
function nvStep(S) {
  var J = S.job, e = S.e; if (!J) return false;
  var st = J.s[J.i], now = absMin();
  if (!st) { nvEndJob(S); return false; }
  if (st.when && J.t0 == null && !st.when(S, J)) { J.i++; return true; }
  if (J.t0 == null) { J.t0 = now; J.go = 0; }
  var done = false;
  if (st.k == "go") {
    if (!J.go) {
      var T = nvSpot(typeof st.to == "function" ? st.to(S) : st.to, S);
      if (!T || !nvGoTo(e, T)) { nvFail(S, "لا يوجد طريق"); return false; }
      J.go = 1; J.stk = 0; J.lx = e.x; J.ly = e.y; J.lt = performance.now(); J.T = T;
      if (!e.path) done = true;
    } else if (!e.path) done = true;
    else {
      var rt = performance.now();
      if (Math.hypot(e.x - J.lx, e.y - J.ly) > 0.6) { J.lx = e.x; J.ly = e.y; J.lt = rt; }
      else if (nvHeldBath(e)) { J.lt = rt; nvBathWait(S); }
      else if (rt - J.lt > 3500) { J.stk++; J.lt = rt; if (J.stk > 3 || !nvGoTo(e, J.T)) { nvFail(S, "علقتُ في الطريق"); return false; } }
    }
  } else if (st.k == "do") { var r = st.f(S, J); if (r === "fail") { nvFail(S, st.why || ""); return false; } if (r !== false) done = true; }
  else if (st.k == "wait") { var m = typeof st.m == "function" ? st.m(S, J) : st.m; if (now - J.t0 >= m) done = true; }
  else if (st.k == "say") { nvSay(S, typeof st.t == "function" ? st.t(S, J) : st.t, st.loud); done = true; }
  if (done) { J.i++; J.t0 = null; J.go = 0; return st.k != "wait"; }
  return false;
}
function nvBathWait(S) {
  if (S.cd.bw && absMin() < S.cd.bw) return;
  S.cd.bw = absMin() + 12;
  nvSay(S, S.b.bladder < 20 ? "ستيفن، أسرع من فضلك! لا أستطيع الانتظار." : nvPick(["ستيفن؟ أنا أنتظر الحمام.", "هل ستتأخر في الحمام؟"], absMin()), 1);
  nvMem(S, "act", "انتظرتُ أمام باب الحمام لأن المزلاج مغلق من الداخل.", { s: 0.3 });
}

// ---- مهام أمير ----
function nvLightOn(S, key, sw) { if (!FUS[key]) { FUS[key] = 1; nvSnd("click", S.e); fuClearCache(sw); FU.forEach(function (q) { if (q.lk == key) fuClearCache(q.id); }); if (key == "ceil") fuClearCache("ceil"); S.lit[key] = 1; } return true; }
function nvLightOff(S, key, sw) { if (FUS[key]) { FUS[key] = 0; nvSnd("click", S.e); fuClearCache(sw); FU.forEach(function (q) { if (q.lk == key) fuClearCache(q.id); }); if (key == "ceil") fuClearCache("ceil"); } delete S.lit[key]; return true; }
function nvOthersIn(S, k) { return ents.some(function (o) { return o !== S.e && !o.away && nvInRoom(o, k); }); }
function nvPlayerAwakeIn(k) { return player && !player.asleep && nvInRoom(player, k); }
// خطوات الحمام الأرضي (مع المزلاج والنور) — قلب مهام الحمام والدش والليل
function nvBathSteps(S, inner, label) {
  return [
    nvWhen(nvG("bOut", "ذاهب إلى الحمام"), function (S2) { return !nvInRoom(S2.e, "gbath"); }),
    nvD(function (S2, J) {
      if (!hm9In()) return true;
      if (!J.kn) { J.kn = 1; if (PR_BATHD && !PR_BATHD.open) doorKnock(PR_BATHD, S2.e); nvSay(S2, "ستيفن؟ هل أنت في الحمام؟ سأنتظر.", 1); nvMem(S2, "act", "انتظرتُ ستيفن حتى يخرج من الحمام.", { s: 0.25 }); }
      if (J.t0 != null && absMin() - J.t0 > 25) return "fail";
      return false;
    }, "ينتظر خروج ستيفن من الحمام"),
    nvG("bSw", "ذاهب إلى الحمام"),
    nvD(function (S2) { if (nightAmt() > 0.35 && !nvLit(S2.e)) nvLightOn(S2, "gbL", "gbSwitch"); return true; }),
    nvG("sink", label),
    nvD(function (S2, J) { if (PR_BATHD && PR_BATHD.open) { if (!doorFree(PR_BATHD)) return J.t0 != null && absMin() - J.t0 > 2; doorSet(PR_BATHD, false, S2.e); } if (PR_BATHD && !FUS.bLt && !hm9In()) { FUS.bLt = 1; sndDoor("lock", PR_BATHD); } return true; }, label)
  ].concat(inner, [
    nvD(function (S2) { if (PR_BATHD && FUS.bLt && !hm9In()) { FUS.bLt = 0; sndDoor("unlock", PR_BATHD); } return true; }),
    nvG("bSw", "يخرج من الحمام"),
    nvD(function (S2) { if (S2.lit.gbL && !nvOthersIn(S2, "gbath")) nvLightOff(S2, "gbL", "gbSwitch"); return true; })
  ]);
}
function nvToiletInner(S, priv) {
  return [
    nvG("wc", priv ? "في الحمام" : "يستعمل المرحاض"),
    nvD(function (S2, J) { if (FUS.tFl) { J.unfl = 1; } var b = BID.s4; nvSitAt(S2.e, b.x + NV_SP.wcSeat.x, b.y + NV_SP.wcSeat.y, "S"); FUS.tLid = 0; fuClearCache("gbToilet"); return true; }),
    nvD(function (S2, J) { if (J.unfl) { S2.unfl = (S2.unfl || 0) + 1; nvSay(S2, S2.unfl > 1 ? "ستيفن لم يسحب السيفون مرة أخرى…" : "من الذي لم يسحب السيفون؟", 0); nvRelAdd(S2, "ستيفن نجيم", 0, 0, -1, 4, "وجدتُ المرحاض دون سحب السيفون بعد ستيفن."); } return true; }),
    nvW(priv ? 16 : 3, priv ? "في الحمام" : "يستعمل المرحاض"),
    nvD(function (S2) { nvUseToilet(S2, priv); nvStand(S2.e); nvSnd("flush", S2.e); return true; }, "يسحب السيفون"),
    nvG("sink", "يغسل يديه"),
    nvD(function (S2) { FUS.bTap = 1; fuClearCache("gbSink"); nvWashHands(S2); return true; }),
    nvW(1, "يغسل يديه بالصابون"),
    nvD(function (S2) { FUS.bTap = 0; fuClearCache("gbSink"); return true; })
  ];
}
function nvJobToilet(S, urgent) { return nvJob("toilet", "ذاهب إلى الحمام", nvBathSteps(S, nvToiletInner(S, false), "يستعمل الحمام"), { urgent: !!urgent }); }
function nvJobNightBath(S) {
  return nvJob("nightbath", "في الحمام", [nvD(function (S2) { nvBedOut(S2); nvStand(S2.e); return true; }, "ينهض من السرير")].concat(nvBathSteps(S, nvToiletInner(S, true), "في الحمام"),
    [nvD(function (S2) { S2.day.nb = 1; nvMem(S2, "act", "نزلتُ إلى الحمام الأرضي ثم عدتُ إلى غرفتي.", { s: 0.15 }); return true; })]), { sticky: 1 });
}
function nvJobShower(S) {
  var inner = [nvG("shower", "يستحم"),
    nvD(function (S2) { FUS.shCur = 1; if (!FUS.shT) FUS.shT = 1; FUS.shw = 1; fuClearCache("gbShCur"); fuClearCache("gbShower"); nvSnd("shower", S2.e); return true; }),
    nvW(10, "يستحم"),
    nvD(function (S2) { FUS.shw = 0; fuClearCache("gbShCur"); fuClearCache("gbShower"); var hot = nvShowerUse(S2); S2.day.sh = 1; nvMem(S2, "act", hot ? "استحممتُ بماء دافئ." : "استحممتُ، لكن الماء كان باردًا؛ السخان لم يسخّن.", { s: hot ? 0.2 : 0.45 }); if (!hot) nvSay(S2, "الماء بارد…!", 1); return true; })];
  return nvJob("shower", "ذاهب للاستحمام", nvBathSteps(S, inner, "في الحمام"));
}
function nvKitchenIn(S) { return nvD(function (S2) { if (nightAmt() > 0.35 && !nvLit(S2.e)) nvLightOn(S2, "ktL", "ktSwitch"); return true; }); }
function nvKitchenOut(S) { return nvD(function (S2) { if (S2.lit.ktL && !nvOthersIn(S2, "kitchen")) nvLightOff(S2, "ktL", "ktSwitch"); return true; }); }
function nvJobBreakfast(S) {
  return nvJob("breakfast", "ذاهب لتناول الفطور", [
    nvG("kSw", "ينزل إلى المطبخ"), nvKitchenIn(S),
    nvG("fridge", "يفتح الثلاجة"), nvD(function (S2) { nvSnd("fridge", S2.e); return true; }), nvW(1, "يأخذ الحليب من الثلاجة"),
    nvG("kch", "يجلس إلى الطاولة"),
    nvD(function (S2) { if (!nvSit(S2.e, "ktCh2") && !nvSit(S2.e, "ktCh1")) nvFace(S2.e, { x: BID.s4.x + 110, y: BID.s4.y + 44 }); return true; }),
    nvD(function (S2, J) { J.food = nvEatBreakfast(S2); nvFamilyCheck(S2); return true; }, "يتناول الفطور"),
    nvW(18, "يتناول الفطور"),
    nvD(function (S2, J) { S2.day.bf = 1; var f = J.food || []; nvMem(S2, "act", f.length ? "تناولتُ الفطور: " + f.join(" و") + "." : "لم أجد ما آكله في الفطور.", { s: 0.25 }); if (!f.length) { S2.b.mood = nvC(S2.b.mood - 5); nvSay(S2, "لا يوجد شيء للفطور…", 0); } return true; }),
    nvD(function (S2) { nvStand(S2.e); return true; }), nvG("ksink", "يضع الكأس في المغسلة"), nvW(1, "يضع الكأس في المغسلة"),
    nvG("kSw", "يخرج من المطبخ"), nvKitchenOut(S)
  ], { slot: "breakfast" });
}
function nvFamilyCheck(S) {
  if (S.day.fam) return; S.day.fam = 1;
  var here = S.P.family.filter(function (n) { var o = fuNPC(n); return o && nvInRoom(o, "kitchen"); });
  if (here.length) return;
  S.b.puzzle = nvC(S.b.puzzle + 7); S.famMiss = (S.famMiss || 0) + 1;
  nvMem(S, "anom", S.famMiss > 1 ? "لم ينزل أحد من العائلة إلى الفطور مرة أخرى؛ هذه المرة رقم " + S.famMiss + "." : "لم ينزل أحد من العائلة إلى الفطور؛ أمي وأبي ونادين لم يأتوا كعادتهم.", { s: 0.75 });
  nvSay(S, nvPick(["غريب… أين أمي وأبي؟ ألن يفطروا معنا؟", "لماذا لم ينزل أحد للفطور اليوم؟", "المطبخ فارغ… هذا ليس طبيعيًا."], S.day.d), 0);
}
function nvJobEat(S, kind) {
  return nvJob("eat", kind == "dinner" ? "ذاهب ليتعشى" : "ذاهب ليأكل شيئًا", [
    nvG("kSw", "ينزل إلى المطبخ"), nvKitchenIn(S), nvG("fridge", "يفتح الثلاجة"), nvW(1, "يبحث عن طعام"),
    nvG("kch", "يجلس إلى الطاولة"), nvD(function (S2) { if (!nvSit(S2.e, "ktCh2")) nvSit(S2.e, "ktCh1"); return true; }),
    nvD(function (S2, J) { J.food = nvEatMeal(S2); return true; }, "يأكل"), nvW(12, "يأكل"),
    nvD(function (S2, J) { if (kind == "dinner") S2.day.dn = 1; var got = (J.food || []).filter(function (x) { return x.indexOf("ماء") < 0; }).length;
      nvMem(S2, "act", got ? "أكلتُ " + J.food.join(" و") + "." : "لم أجد ما آكله في المطبخ.", { s: got ? 0.2 : 0.5 }); nvStand(S2.e);
      if (!got) { S2.cd.nofood = absMin() + 240; S2.b.mood = nvC(S2.b.mood - 6); S2.b.stress = nvC(S2.b.stress + 5); nvSay(S2, "لا يوجد ما يؤكل في هذا البيت…", 0); } return true; }),
    nvG("ksink", "يضع الكأس في المغسلة"), nvG("kSw", "يخرج من المطبخ"), nvKitchenOut(S)
  ], { urgent: kind == "snack" });
}
function nvJobDrink(S) {
  var hasB = function () { return !!nvInCt("fridge", function (z) { return fuIK(z) == "wbottle" && !nvFrozen(z) && (hmAmt(z) || 0) >= 100; }); };
  return nvJob("drink", "ذاهب ليشرب", [nvG("kSw", "ينزل إلى المطبخ"), nvKitchenIn(S),
    { k: "go", to: function () { return hasB() ? "fridge" : "ksink"; }, a: function () { return hasB() ? "يأخذ قنينة الماء من الثلاجة" : "يملأ كأسًا من الحنفية"; } },
    nvD(function (S2) { var b = hasB(); if (b) nvSnd("fridge", S2.e); else { FUS.ktTap = 1; nvSnd("tap", S2.e); fuClearCache("ktSinkC"); } nvDrink(S2); nvSnd("pour", S2.e); if (!b) { FUS.ktTap = 0; fuClearCache("ktSinkC"); } return true; }, "يشرب"),
    nvW(1, "يشرب"), nvG("kSw", "يخرج من المطبخ"), nvKitchenOut(S)], { urgent: 1 });
}
function nvJobMorning(S) {
  return nvJob("morning", "يستيقظ", [
    nvD(function (S2) { nvWoke(S2); return true; }, "يستيقظ"),
    nvD(function (S2) { if (S2.wk && (S2.wk.why == "alarm" || S2.wk.why == "odd")) nvSnd("click", S2.e); return true; }, "يُسكت المنبه"),
    nvW(2, "يجلس على طرف السرير"),
    nvD(function (S2) { nvBedOut(S2); if (nvDark(S2.e) && !(player && player.asleep && nvInRoom(player, "bro"))) nvLightOn(S2, "ceil", "switch"); return true; })
  ].concat(nvBathSteps(S, nvToiletInner(S, false).concat([nvG("sink", "يغسل وجهه"), nvD(function (S2) { FUS.bTap = 1; fuClearCache("gbSink"); nvBrush(S2); return true; }), nvW(3, "يغسل وجهه وينظف أسنانه"), nvD(function (S2) { FUS.bTap = 0; fuClearCache("gbSink"); return true; })]), "روتين الصباح"),
    [nvD(function (S2) { S2.day.mw = 1; return true; })]), { sticky: 1, slot: "morning" });
}
function nvWoke(S) {
  var now = absMin(), d0 = nvD0(now), W0 = nvWakeCalc(S, d0), e = S.e;
  S.wk = { d: d0, w: now, why: W0.why };
  e.asleep = false;
  var late = nvTm(now) > 430;
  if (late) {
    S.b.stress = nvC(S.b.stress + 12); S.b.mood = nvC(S.b.mood - 6); S.day.late = 1;
    var why = W0.why == "off" ? "كان المنبه مطفأً" : W0.why == "power" ? "المنبه بلا كهرباء" : "لم يرنّ المنبه في وقته";
    nvMem(S, "event", "استيقظتُ متأخرًا عند " + nvHM(now) + "؛ " + why + ".", { s: 0.7 });
    nvSay(S, W0.why == "off" ? "تأخرت! من أطفأ منبهي؟!" : "تأخرت! لماذا لم يرنّ المنبه؟!", 1);
    if (W0.why == "off") nvRelAdd(S, "ستيفن نجيم", -1, -2, 0, 5, "");
  } else {
    nvMem(S, "act", "استيقظتُ على المنبه عند " + nvHM(now) + ".", { s: 0.15 });
    if (nvPlayerAwakeIn("bro")) nvSpeakUp(S, "morning");
  }
}
function nvJobLeave(S) {
  return nvJob("leave", "يستعد للذهاب إلى الجامعة", [
    nvG("hang", "يأخذ حقيبته"),
    nvD(function (S2) { var r = nvBagTo(S2, "carry");
      if (r == "steven") { nvSay(S2, "ستيفن، أعطني حقيبتي من فضلك، سأتأخر!", 1); nvRelAdd(S2, "ستيفن نجيم", 0, 0, 0, 4, "كانت حقيبتي مع ستيفن حين أردتُ الخروج."); S2.b.stress = nvC(S2.b.stress + 6); }
      else if (r == "lost") { nvSay(S2, "أين حقيبتي؟! كانت على العلّاقة.", 1); nvMem(S2, "event", "لم أجد حقيبتي على العلّاقة صباحًا، فخرجتُ بدونها.", { s: 0.6 }); S2.b.stress = nvC(S2.b.stress + 10); }
      return true; }, "يأخذ حقيبته"),
    nvD(function (S2) { if (FUS.ceil && !nvPlayerAwakeIn("bro") && !(player && nvInRoom(player, "bro"))) nvLightOff(S2, "ceil", "switch"); if (nvPlayerAwakeIn("bro")) nvSpeakUp(S2, "leave"); return true; }),
    nvG("gate", "يمشي إلى موقف الحافلة عند البوابة"),
    nvD(function (S2) { S2.day.lv = 1; nvSetAway(S2, true); nvMem(S2, "act", "ركبتُ الحافلة من البوابة إلى كاليدور.", { s: 0.2 }); return true; })
  ], { sticky: 1 });
}
function nvJobBack(S) {
  return nvJob("back", "يعود من الجامعة", [
    nvD(function (S2) { nvSetAway(S2, false); var g = nvSpot("gate", S2); if (g) { S2.e.x = g.x; S2.e.y = g.y; S2.e.floor = 0; S2.e.lx = g.x; S2.e.ly = g.y; }
      S2.b.social = nvC(S2.b.social + 15); nvMem(S2, "act", "عدتُ بحافلة السادسة والنصف من كاليدور بعد يوم في الجامعة والمكتبة.", { s: 0.2 }); return true; }),
    nvG("hang", "يمشي إلى البيت"),
    nvD(function (S2) { nvBagTo(S2, "hang"); S2.day.bk = 1; if (nvPlayerAwakeIn("bro")) nvSpeakUp(S2, "back"); return true; }, "يعلّق حقيبته")
  ], { sticky: 1 });
}
// شاحن الحاسوب حقيقي: في مكبس من مكابس المشترك على المكتب، والمشترك موصول بمقبس الجدار
function nvLapCheck(S) {
  if (typeof dkLapChg != "function" || dkLapChg()) return true;
  var saw = player && nvClarity(S.e, player, 0) >= 0.45 && !player.asleep, fixed = "";
  if (!FUS.dkLapP && typeof dkFree == "function") {
    var f = dkFree("lap");
    if (f.length) { FUS.dkO.lap = f.indexOf(FUS.dkO.lap) >= 0 ? FUS.dkO.lap : f[0]; FUS.dkLapP = 1; fixed = "وجدتُ شاحن حاسوبي مفصولًا عن المشترك فوصلته."; if (saw) nvSay(S, "من نزع شاحن حاسوبي؟", 0); }
    else if (!S.day.lapFull) { S.day.lapFull = 1; nvMem(S, "obs", "مكابس المشترك الثلاثة مشغولة، ولم أجد مكانًا لشاحن حاسوبي.", { s: 0.45 }); if (saw) nvSay(S, "المشترك ممتلئ… أين أوصل شاحني؟", 0); }
  }
  if (FUS.dkLapP && !FUS.dkStrip) { FUS.dkStrip = 1; fixed = (fixed ? fixed + " " : "") + "كان المشترك على المكتب مطفأً فشغّلته."; }
  if (fixed) { nvSnd("click", S.e); fuClearCache("desk"); nvMem(S, "act", fixed, { s: 0.35 }); }
  if (dkLapChg()) return true;
  if (!S.day.lapW) { S.day.lapW = 1; var why = typeof hxWhy == "function" ? hxWhy("lapChg") : ""; nvMem(S, "obs", "شاحن حاسوبي لا يشحن" + (why ? "؛ " + why : "") + ".", { s: 0.5 }); if (saw) nvSay(S, "الشاحن لا يشحن… غريب.", 0); }
  return false;
}
function nvJobStudy(S, until) {
  return nvJob("study", "يدرس على مكتبه", [
    nvWhen(nvG("desk", "يذهب إلى مكتبه"), nvNotAtDesk),
    nvWhen(nvD(function (S2) { if (!nvSit(S2.e, "chairA")) { var o = FUID.chairA, st = o && o.st; if (st && st.who === player && !S2.cd.chair) { S2.cd.chair = 1; nvSay(S2, "ستيفن، أنت تجلس على كرسيي.", 0); } nvFace(S2.e, { x: BID.s4.x + 84, y: S2.e.y }); } return true; }), nvNotAtDesk),
    nvD(function (S2) { if (nvDark(S2.e) || nightAmt() > 0.3) { if (hxKeyOn("lampA") || !FUS.lampA) { FUS.lampA = 1; nvSnd("click", S2.e); fuClearCache("desk"); } }
      var chg = nvLapCheck(S2);
      if (!FUS.lap && (FUS.lapBat == null || FUS.lapBat > 3 || chg)) { FUS.lap = 1; fuClearCache("desk"); if (player && nvInRoom(player, "bro")) log("لابتوب أمير القديم اشتغل بصوت مروحة عالٍ."); }
      return true; }),
    nvW(function (S2) { return Math.max(1, Math.min(30, until - nvTm(absMin()))); }, function () { return nvTm(absMin()) > 1250 && FUS.lap ? "يشاهد فيلمًا وثائقيًا على حاسوبه" : FUS.lap ? "يدرس على حاسوبه" : "يدرس من كتبه"; }),
    nvD(function (S2) { S2.day.st = (S2.day.st || 0) + 30; if (FUS.lap && FUS.lapBat < 12 && !nvLapCheck(S2)) { FUS.lap = 0; fuClearCache("desk"); nvMem(S2, "act", "أطفأتُ حاسوبي قبل أن تنفد بطاريته، وأكملتُ من الكتب.", { s: 0.3 }); } return true; })
  ], { slot: "evening" });
}
function nvJobBridge(S) {
  return nvJob("bridge", "يتمشى ليلًا", [
    nvD(function (S2) { nvStand(S2.e); if (FUS.lap) { FUS.lap = 0; fuClearCache("desk"); } if (FUS.lampA) { FUS.lampA = 0; fuClearCache("desk"); } return true; }),
    nvG("bridge", "يمشي إلى جسر الحديد"),
    nvW(function (S2) { return Math.max(2, S2.P.bridgeEnd - nvTm(absMin())); }, "يتمشى عند جسر الحديد"),
    nvD(function (S2) { S2.day.br = 1; S2.b.stress = nvC(S2.b.stress - 10); S2.b.mood = nvC(S2.b.mood + 5); nvMem(S2, "act", "تمشيتُ ليلًا عند جسر الحديد؛ الهواء هناك يصفّي ذهني.", { s: 0.3 }); return true; }),
    nvG("hang", "يعود إلى البيت")
  ], { sticky: 1 });
}
function nvJobEvening(S) {
  var tm = nvTm(absMin()), B = S.b;
  if (B.hygiene < 45 && !S.day.sh) return nvJobShower(S);
  if (B.hunger < 45 && !S.day.dn) return nvJobEat(S, "dinner");
  if (B.thirst < 40) return nvJobDrink(S);
  if (B.bladder < 35) return nvJobToilet(S);
  if (!S.day.br && tm >= S.P.bridgeAt && tm < S.P.bridgeEnd - 10 && nvBridgeDay(S, S.day.d)) return nvJobBridge(S);
  if (!S.day.sought && (S.day.fam || S.famMiss) && tm < 1260) { S.day.sought = 1; var sk = nvJobSeek(S); if (sk) return sk; }
  var until = 1300; if (!S.day.br && tm < S.P.bridgeAt && nvBridgeDay(S, S.day.d)) until = S.P.bridgeAt;
  return nvJobStudy(S, until);
}
function nvJobBedprep(S) {
  return nvJob("bedprep", "يستعد للنوم", [
    nvG("desk", "يطفئ أجهزته"),
    nvD(function (S2) { nvStand(S2.e); if (FUS.lap) { FUS.lap = 0; nvSnd("click", S2.e); } if (FUS.lampA) { FUS.lampA = 0; nvSnd("click", S2.e); } fuClearCache("desk"); return true; }, "يطفئ حاسوبه ومصباحه"),
    nvG("shelf", "يتفقد منبهه"),
    nvD(function (S2) {
      if (FUS.amLost) { FUS.amLost = 0; nvSnd("key", S2.e); nvMem(S2, "act", "ضبطتُ ساعة منبهي؛ كانت تومض منذ انقطاع الكهرباء.", { s: 0.4 }); nvSay(S2, "انقطعت الكهرباء… سأضبط المنبه.", 0); }
      if (!FUS.alarmA) { FUS.alarmA = 1; fuClearCache("shelfA"); nvMem(S2, "act", "وجدتُ منبهي مطفأً فشغّلته على 06:45.", { s: 0.45 }); nvSay(S2, "من أطفأ منبهي؟", 0); }
      return true; }, "يتفقد منبهه")
  ].concat(nvBathSteps(S, nvToiletInner(S, false).concat([nvG("sink", "ينظف أسنانه"), nvD(function (S2) { FUS.bTap = 1; fuClearCache("gbSink"); nvBrush(S2); return true; }), nvW(2, "ينظف أسنانه"), nvD(function (S2) { FUS.bTap = 0; fuClearCache("gbSink"); S2.day.bp = 1; return true; })]), "يستعد للنوم")), { slot: "bedprep" });
}
function nvJobSleep(S) {
  var e = S.e;
  if (e.fuBed && e.fuBed.o === FUID.bedA) return nvJob("sleep", "نائم", [nvD(function (S2) { S2.e.asleep = true; return true; }), nvW(30, "نائم")], { slot: "sleep" });
  return nvJob("sleep", "ذاهب إلى النوم", [
    nvG("bedSide", "يذهب إلى سريره"),
    nvD(function (S2, J) {
      if (FUS.lap || FUS.lampA) { FUS.lap = 0; FUS.lampA = 0; fuClearCache("desk"); }
      if (!FUS.ceil || !hxKeyOn("ceil")) return true;
      if (nvPlayerAwakeIn("bro")) { if (!J.asked) { J.asked = 1; nvSpeakUp(S2, "light"); } return absMin() - J.t0 >= 4 ? (FUS.ceil ? (J.lightOn = 1, true) : true) : !FUS.ceil; }
      return true;
    }, "ينتظر أن يُطفأ النور"),
    nvD(function (S2, J) { if (FUS.ceil && !nvPlayerAwakeIn("bro") && !J.lightOn) J.goSw = 1; return true; }),
    { k: "go", to: function (S2) { return S2.job && S2.job.goSw ? "sw" : "bedSide"; }, a: "يطفئ النور" },
    nvD(function (S2, J) { if (J.goSw) nvLightOff(S2, "ceil", "switch"); if (J.lightOn) { nvMem(S2, "rel", "نمتُ والنور مضاء لأن ستيفن كان مستيقظًا.", { s: 0.3 }); nvRelAdd(S2, "ستيفن نجيم", 0, 0, 0, 3, ""); } return true; }),
    nvG("bedSide", "يذهب إلى سريره"),
    nvD(function (S2) { if (!nvBedIn(S2)) return "fail"; if (!S2.day.slp) nvMem(S2, "act", "ذهبتُ إلى النوم عند " + nvHM(absMin()) + ".", { s: 0.1 }); if (nvTm(absMin()) >= 1200) S2.day.slp = 1; return true; }, "يستلقي في سريره"),
    nvW(30, "نائم")
  ], { slot: "sleep" });
}
function nvJobIdle(S) { return nvJob("idle", "في غرفته", [nvG("room", "يتجول في غرفته"), nvW(5, "يفكر")]); }
// يتفقد أحد أفراد العائلة الواقفين بلا حراك
function nvCheckSteps(S, o) {
  var fem = nvFem(S, o.name), kin = nvKin(S, o.name);
  return [
    { k: "go", to: function (S2) { return nvNearSpot(S2, o); }, a: "يتفقد " + kin },
    nvD(function (S2) { nvFace(S2.e, o); return true; }),
    nvY(kin + "؟ هل أنت" + (fem ? "ِ" : "") + " بخير؟"),
    nvW(1, "ينتظر ردًا"),
    nvD(function (S2) { nvFace(S2.e, o); S2.b.puzzle = nvC(S2.b.puzzle + 12); S2.b.stress = nvC(S2.b.stress + 5);
      nvSay(S2, "…لا " + (fem ? "تجيب" : "يجيب") + ". ولا " + (fem ? "ترمش" : "يرمش") + " حتى.", 0); return true; }, "يحدّق في " + kin),
    nvW(1, "يلمس كتف " + kin),
    nvD(function (S2) { S2.day.chk[o.name] = 1; S2.b.stress = nvC(S2.b.stress + 4);
      nvMem(S2, "anom", "تفقدتُ " + kin + " في " + nvPlaceFor(S2, o) + "؛ " + (fem ? "كانت" : "كان") + " واقف" + (fem ? "ة" : "ًا") + " بلا حراك، ولم " + (fem ? "تجبني" : "يجبني") + " حتى حين لمستُ كتف" + (fem ? "ها" : "ه") + ".", { who: o.name, s: 0.9 }); return true; }, "يتراجع خطوة")
  ];
}
function nvJobCheck(S, o) { return nvJob("check", "يتفقد " + nvKin(S, o.name), nvCheckSteps(S, o)); }
// يبحث عن أهله في الطابق العلوي بعد أن لم ينزلوا إلى الفطور (ينادي ويطرق قبل أن يدخل)
// أهل أمير الواقفون بلا حراك. أثناء التمرير تُحسب الحالة بوقت المحاكاة لا بوقت بدايته (06:40–21:30 هم خارج أسرّتهم)
// اسم المكان من فم أمير: "غرفتها" لنادين في غرفتها
function nvPlaceFor(S, o) { var k = hmRoomK(o); if (k == "nadine" && o.name == "نادين نجيم") return "غرفتها"; return nvPlaceOf(o); }
function nvFamStill(S, simT) { var awake = simT != null && nvTm(simT) >= 400 && nvTm(simT) < 1290;
  return S.P.family.map(fuNPC).filter(function (o) { return o && !o.away && bAt(o.x, o.y) === BID.s4 && (awake || !(o.fuBed && o.asleep)) && !S.day.chk[o.name]; }); }
function nvJobSeek(S) {
  var fam = nvFamStill(S), steps = [nvD(function (S2) { S2.day.sought = 1; return true; })];
  if (!fam.length) return null;
  var nd = fam.filter(function (o) { return hmRoomK(o) == "nadine"; }), pr = fam.filter(function (o) { return hmRoomK(o) == "parents"; }), other = fam.filter(function (o) { return nd.indexOf(o) < 0 && pr.indexOf(o) < 0; });
  var lit = nvD(function (S2) { if (nightAmt() > 0.35 && !FUS.c1L) nvLightOn(S2, "c1L", "c1Switch"); return true; });
  if (nd.length) steps = steps.concat([nvG("ndDoor", "يذهب إلى غرفة نادين"), lit, nvY("نادين؟", 1), nvW(1, "ينتظر عند باب نادين")], nvCheckSteps(S, nd[0]));
  if (pr.length) {
    var pd = doorAt(BID.s4, 1, 8, 14);
    steps = steps.concat([nvG("prDoor", "يذهب إلى غرفة الوالدين"), lit,
      nvD(function (S2) { if (pd && !pd.open) doorKnock(pd, S2.e); return true; }, "يطرق باب الوالدين"),
      nvY(pr.length > 1 ? "أمي؟ أبي؟ هل أنتما بالداخل؟" : nvKin(S, pr[0].name) + "؟", 1), nvW(1, "ينتظر ردًا عند الباب"),
      nvD(function (S2, J) { if (pd && pd.locked) { nvMem(S2, "obs", "باب غرفة الوالدين مقفل، ولم يجبني أحد حين طرقت.", { s: 0.6 }); J.i = J.s.length - 2; } return true; })]);
    pr.forEach(function (o) { steps = steps.concat(nvCheckSteps(S, o)); });
  }
  other.forEach(function (o) { steps = steps.concat(nvCheckSteps(S, o)); });
  steps.push(nvD(function (S2) {
    var n = Object.keys(S2.day.chk).length; if (n < 2) return true;
    S2.b.puzzle = nvC(S2.b.puzzle + 8); S2.b.stress = nvC(S2.b.stress + 6);
    nvMem(S2, "anom", "كل أهلي واقفون في أماكنهم كالتماثيل، لا يتحركون ولا يجيبون. ما الذي يحدث في هذا البيت؟", { s: 0.95 });
    nvSay(S2, "ما الذي يحدث في هذا البيت؟", 0); return true; }));
  steps.push(nvD(function (S2) { if (S2.lit.c1L && !nvOthersIn(S2, "corr1")) nvLightOff(S2, "c1L", "c1Switch"); return true; }));
  return nvJob("seek", "يبحث عن أهله", steps);
}
function nvJobCome(S) { return nvJob("come", "آتٍ إلى ستيفن", [nvG("player", "آتٍ إلى ستيفن"), nvD(function (S2) { nvFace(S2.e, player); nvSay(S2, "نعم يا ستيفن؟", 0); return true; }), nvW(3, "ينتظر ستيفن")]); }
function nvJobSwitch(S, on) {
  return nvJob("switch", on ? "يشعل النور" : "يطفئ النور", [nvG("sw", on ? "يشعل النور" : "يطفئ النور"), nvD(function (S2) { if (on) nvLightOn(S2, "ceil", "switch"); else nvLightOff(S2, "ceil", "switch"); return true; })]);
}

// ---------------------------------------------------------------------
// 10) المخطط: أي مهمة الآن؟ (الحاجات العاجلة أولًا ثم الجدول)
// ---------------------------------------------------------------------
function nvPlan(S) {
  var now = absMin(), slot = nvSlotAt(S, now), B = S.b, tm = nvTm(now);
  nvDayAt(S, nvD0(now));
  if (S.cd.fail && now < S.cd.fail) return null;
  if (S.away) return (slot == "away" || slot == "leave") ? null : nvJobBack(S);
  if (slot != "away" && slot != "leave") {
    if (B.bladder < 18) return nvJobToilet(S, true);
    if (B.thirst < 20 && slot != "sleep") return nvJobDrink(S);
    if (B.hunger < 15 && slot != "sleep" && !(S.cd.nofood > now)) return nvJobEat(S, "snack");
  }
  switch (slot) {
    case "sleep": return nvJobSleep(S);
    case "morning": return S.day.mw ? (nvSlotAt(S, now + 15) == "breakfast" ? nvJobBreakfast(S) : nvJobLeave(S)) : nvJobMorning(S);
    case "breakfast": return S.day.bf ? ((S.day.fam && !S.day.sought && tm < 452 && nvJobSeek(S)) || nvJobIdle(S)) : (S.day.mw || !S.e.fuBed ? nvJobBreakfast(S) : nvJobMorning(S));
    case "leave": case "away": return S.e.fuBed ? nvJobMorning(S) : nvJobLeave(S);
    case "back": case "evening": return nvJobEvening(S);
    case "bedprep": return S.day.bp ? nvJobSleep(S) : nvJobBedprep(S);
    case "nightbath": return S.day.nb ? nvJobSleep(S) : nvJobNightBath(S);
  }
  return nvJobIdle(S);
}
// هل تنتهي المهمة الحالية لأن الجدول تغيّر؟ (المهام المهمة لا تُقطع)
function nvSlotGuard(S) {
  var J = S.job; if (!J || J.sticky || J.urgent || !J.slot) return;
  var sl = nvSlotAt(S, absMin()), ok = J.slot == sl || (J.slot == "evening" && sl == "back") || (J.slot == "sleep" && sl == "bedprep") || (J.slot == "bedprep" && sl == "sleep");
  if (!ok) nvAbort(S);
}

// ---------------------------------------------------------------------
// 11) نبض الدماغ (4 مرات بالثانية الحقيقية)
// ---------------------------------------------------------------------
function nvBrain(S, dt) {
  var e = S.e, now = absMin(), gm = now - S.t;
  if (gm > 0 && gm < 30) nvNeeds(S, gm, nvCtx(S));
  S.t = now;
  nvDayAt(S, nvD0(now));
  if (S.away && Math.floor(now) != S.awT) { S.awT = Math.floor(now); var aev = []; nvAwayTick(S, now, aev); aev.forEach(function (x) { nvMem(S, "act", x[1], { s: 0.25, pl: "كاليدور" }); }); }
  if (NV_PER) nvPerceive(S);
  nvAlarmNight(S);
  if (e.chatting && performance.now() > (S.chatT || 0)) e.chatting = false;
  if (e.chatting) return;
  // نائم وحاجة عاجلة أو صوت أيقظه؟
  if (e.asleep && e.fuBed && S.b.bladder < 12 && !(S.job && S.job.urgent)) { nvAbort(S); nvBedOut(S); nvMem(S, "act", "استيقظتُ في الليل لأدخل الحمام.", { s: 0.15 }); S.job = nvJobToilet(S, true); }
  // حاجة عاجلة تقطع المهام العادية
  if (S.job && !S.job.urgent && !S.job.sticky && !S.away && !e.asleep) {
    if (S.b.bladder < 12) { nvAbort(S); S.job = nvJobToilet(S, true); }
    else if (S.b.thirst < 12) { nvAbort(S); S.job = nvJobDrink(S); }
  }
  nvSlotGuard(S);
  nvApptTick(S);
  if (!S.job) S.job = nvPlan(S);
  for (var n = 0; n < 6 && S.job; n++) if (!nvStep(S)) break;
  nvIdleThoughts(S);
}
// منبه أمير بساعته الخاطئة يرن في منتصف الليل: يستيقظ ويضبطه ويعود للنوم
function nvAlarmNight(S) {
  var e = S.e;
  if (!(FUS.amLost && FUS.alarmA && hxOn("alarmA"))) { S.amPrev = -1; return; }
  var c = Math.floor(amClk()); if (S.amPrev >= 0 && S.amPrev < 405 && c >= 405 && e.asleep && e.fuBed) {
    var tm = nvTm(absMin()); if (tm < 395 || tm > 480) {
      FUS.amLost = 0; nvSnd("key", e);
      nvMem(S, "event", "أيقظني المنبه عند " + nvHM(absMin()) + "؛ ساعته كانت خاطئة منذ انقطاع الكهرباء، فضبطتُها وعدتُ للنوم.", { s: 0.6 });
      S.b.mood = nvC(S.b.mood - 4); nvSay(S, "ممم… المنبه؟ الساعة الآن " + nvHM(absMin()) + "!", 0);
    }
  }
  S.amPrev = c;
}
function nvTick(dt) {
  NV_ACC += dt; if (NV_ACC < 0.25) return;
  var d = NV_ACC; NV_ACC = 0; NV_PER = 1 - NV_PER;
  var now = performance.now();
  for (var i = NV_Q.length - 1; i >= 0; i--) if (now >= NV_Q[i].at) { var q = NV_Q.splice(i, 1)[0]; try { q.f(); } catch (er) {} }
  Object.keys(NV).forEach(function (k) { try { nvBrain(NV[k], d); } catch (er) { try { console.error(er); } catch (e2) {} } });
  if (NV_DEV && now - NV_DEVT > 500) { NV_DEVT = now; nvDevRender(); }
}

// ---------------------------------------------------------------------
// 12) المبادرات: أمير يتكلم من نفسه (بحدود، وبحسب ما يرى ويحتاج)
// ---------------------------------------------------------------------
function nvCan(S, k, mins) { var now = absMin(); if (S.cd[k] && now < S.cd[k]) return false; S.cd[k] = now + (mins || 6); return true; }
function nvNearP(S) { return player && !player.asleep && !S.e.asleep && !S.away && nvClarity(S.e, player, 0) >= 0.45; }
function nvSpeakUp(S, k) {
  if (!nvNearP(S)) return;
  var B = S.b, tm = nvTm(absMin()), R = nvRel(S, "ستيفن نجيم"), cold = R.a > 45;
  if (k == "morning" && nvCan(S, "gm", 600)) nvSay(S, cold ? "صباح الخير." : "صباح الخير يا ستيفن.", 0);
  else if (k == "seeAgain" && nvCan(S, "hi", 90)) nvSay(S, cold ? "أهلًا." : tm < 720 ? "صباح الخير يا ستيفن." : "أهلًا ستيفن.", 0);
  else if (k == "leave" && nvCan(S, "bye", 600)) nvSay(S, Object.keys(S.day.chk || {}).length ? "عليّ أن أذهب إلى الجامعة… انتبه لأمي وأبي ونادين، أرجوك. سأعود مساءً." : "سأذهب إلى الجامعة. أراك مساءً.", 0);
  else if (k == "back" && nvCan(S, "bk", 600)) nvSay(S, "مساء الخير. عدتُ للتو من كاليدور.", 0);
  else if (k == "light" && nvCan(S, "lt", 60)) { nvSay(S, "ستيفن، هل تطفئ النور؟ سأنام.", 0); S.ask = { k: "light", t: absMin() }; }
}
function nvIdleThoughts(S) {
  var e = S.e, J = S.job; if (S.away || e.asleep || !nvNearP(S)) return;
  var B = S.b, now = absMin(), tm = nvTm(now);
  if (J && (J.urgent || J.sticky)) return;
  // غرابة مهمة لم يخبر بها ستيفن بعد (الأحدث والأهم أولًا)
  var a = nvRecall(S, function (m) { return m.k == "anom" && m.s >= 0.85 && !m.sh && now - m.t < 2880; }, 6).sort(function (x, y) { return y.s - x.s; })[0];
  if (a && nvCan(S, "puz", 20)) {
    nvRecall(S, function (m) { return m.k == "anom" && !m.sh && now - m.t < 2880; }, 20).forEach(function (m) { m.sh = 1; });
    S.day.puz = 1; nvSay(S, "ستيفن… هل لاحظتَ شيئًا؟ " + a.x + (/[؟?]$/.test(a.x) ? "" : " هذا غريب جدًا."), 0); S.ask = { k: "puzzle", t: now }; return;
  }
  if (B.social < 35 && !S.day.soc && nvCan(S, "soc", 60)) { S.day.soc = 1; var mq = tm < 660 && player.fuBed == null;
    nvSay(S, mq ? "هل نمتَ جيدًا يا ستيفن؟" : tm < 1080 ? "كيف حالك يا ستيفن؟" : "كيف كان يومك يا ستيفن؟", 0); S.ask = { k: mq ? "slept" : "howday", t: now }; return; }
  if (J && J.id == "study" && tm > 1170 && !S.day.teach && nvRel(S, "ستيفن نجيم").c > 60 && nvRoll("teach|" + S.day.d) < 0.5 && nvCan(S, "teach", 90)) {
    S.day.teach = 1; var sj = nvPick(["phys", "alg", "stat"], "tsub|" + S.day.d);
    nvSay(S, "هل تريد أن أعلمك شيئًا في " + S.P.subj[sj] + "؟", 0); S.ask = { k: "teach", s: sj, t: now };
  }
}

// ---------------------------------------------------------------------
// 13) فهم العربية (فصحى + خليجي) — قواعد وقاموس، بلا ذكاء خارجي
// ---------------------------------------------------------------------
function nvNorm(s) {
  s = String(s || "").replace(/[ً-ٰٟـ]/g, "");
  s = s.replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/ؤ/g, "و").replace(/ئ/g, "ي");
  s = s.replace(/[؟?]/g, " ؟ ").replace(/!/g, " ! ").replace(/[.,،؛:;"'«»()\[\]\-_…]/g, " ");
  return s.replace(/\s+/g, " ").trim();
}
// ---------------------------------------------------------------------
// 14) الرد: من الحالة والذاكرة والعلاقة (فصحى، بصوت أمير: هادئ ودقيق وقليل الكلام)
// ---------------------------------------------------------------------
function nvOnHear(S, src, txt, c, loud) {
  var e = S.e, now = absMin(), fromP = src === player, who = src.name, kin = nvKin(S, who);
  if (S.away) return;
  S.heard = { t: now, w: who, x: c >= NVD.hear.under ? txt : "", c: c };
  if (e.asleep) {
    if (c < (loud >= 2 ? 0.35 : 0.65)) { nvMem(S, "heard", "سمعتُ صوتًا وأنا نائم.", { who: who, s: 0.1 }); return; }
    nvAbort(S); nvBedOut(S); S.b.mood = nvC(S.b.mood - 4);
    if (fromP) nvRelAdd(S, who, 0, 0, 0, 6, "أيقظني ستيفن بصوته.");
    nvMem(S, "event", "أيقظني صوت " + kin + ".", { who: who, s: 0.5 });
    nvLater(900, function () { nvSay(S, "ممم… " + kin + "؟ أنا نائم…", 0); });
    S.cd.fail = absMin() + 2; return;
  }
  if (c < NVD.hear.under) {
    nvMem(S, "heard", "سمعتُ صوت " + kin + " ولم أتبين كلامه.", { who: who, s: 0.15 });
    if (fromP && /امير/.test(nvNorm(txt)) && nvCan(S, "callback", 3)) nvLater(1200, function () { nvSay(S, "ستيفن؟ هل تناديني؟ لا أسمعك جيدًا!", 1); });
    return;
  }
  nvMem(S, "heard", "قال " + kin + ": «" + txt + "»", { who: who, s: fromP ? 0.45 : 0.3 });
  if (!fromP) return;
  S.b.social = nvC(S.b.social + 4);
  var P = nvActP(txt), r = P ? nvReply(S, P) : "";
  if (!r) return;
  var delay = Math.min(2600, 700 + String(r).length * 25);
  if (!e.path || (S.job && !S.job.sticky)) { e.chatting = true; S.chatT = performance.now() + delay + 2500; nvFace(e, player); }
  nvLater(delay, function () { if (!S.away) nvSay(S, r, 0); });
}
function nvLater(ms, f) { NV_Q.push({ at: performance.now() + ms, f: f }); }
function nvSay(S, txt, loud) { if (!txt) return; S.saidT = absMin(); nvSpeak(S.e, txt, loud || 0); nvMem(S, "said", "قلتُ: «" + txt + "»", { s: 0.2 }); }
function nvThink(S) { if (nvCan(S, "think", 20)) nvBubble(S.e, "", { th: 1 }); }
function nvJobLabel1(S) { // وصف ما يفعله الآن بلسانه
  var J = S.job, id = J ? J.id : "";
  if (id == "study") return FUS.lap ? (nvTm(absMin()) > 1250 ? "أشاهد فيلمًا وثائقيًا على حاسوبي." : "أدرس على حاسوبي. عندي واجبات كثيرة.") : "أراجع دروسي من الكتب.";
  if (id == "breakfast" || id == "eat") return "آكل شيئًا.";
  if (id == "leave") return "أستعد للذهاب إلى الجامعة؛ سأتأخر إن لم أسرع.";
  if (id == "back") return "عائد للتو من كاليدور.";
  if (id == "bedprep") return "أستعد للنوم.";
  if (id == "sleep") return "كنتُ سأنام.";
  if (id == "bridge") return "أتمشى قليلًا عند الجسر.";
  if (id == "toilet" || id == "shower" || id == "nightbath") return "أنا في الحمام، سأخرج بعد قليل.";
  var sl = nvSlotAt(S, absMin()), e = S.e;
  if (sl == "evening" && e.seat) return FUS.lap ? "أدرس على حاسوبي." : "أراجع دروسي.";
  if (sl == "breakfast") return "أتناول الفطور.";
  if (sl == "leave") return "أستعد للذهاب إلى الجامعة.";
  return "لا شيء مهم.";
}
function nvReply(S, P) {
  var B = S.b, R = nvRel(S, "ستيفن نجيم"), now = absMin(), tm = nvTm(now), it = P.it, ask = S.ask, A = P.v || {};
  if (ask && now - ask.t > NVD.askMin) ask = S.ask = null;
  // جواب سؤال سابق لأمير (الأزرار الخضراء)
  if (ask && (it == "yes" || it == "no" || it == "idk" || it == "subj")) {
    S.ask = null; var yes = it == "yes";
    if (ask.k == "teach") { if (yes) { nvRelAdd(S, "ستيفن نجيم", 2, 1, 0, 0, ""); B.mood = nvC(B.mood + 3); return nvTeach(S, ask.s); } return "حسنًا، متى ما أردت."; }
    if (ask.k == "teachSubj") { if (it == "subj" && A.subj) return nvTeach(S, A.subj); return "حسنًا، متى ما أردت."; }
    if (ask.k == "slept") { B.social = nvC(B.social + 6); if (it == "idk") return "لا بأس.";
      return it == "no" ? "أوه… حاول أن تنام باكرًا الليلة." : (B.sleep > 70 ? "جيد. وأنا أيضًا نمتُ جيدًا." : "جيد. أما أنا فلم أنم كفاية."); }
    if (ask.k == "howday") { B.social = nvC(B.social + 8); nvRelAdd(S, "ستيفن نجيم", 1, 0, 0, 0, ""); return it == "no" ? "أوه… أتمنى أن يكون الغد أفضل." : it == "idk" ? "لا بأس، بعض الأيام تمضي هكذا." : "جيد. يسعدني ذلك."; }
    if (ask.k == "puzzle") { if (yes) { B.puzzle = nvC(B.puzzle + 4); nvRelAdd(S, "ستيفن نجيم", 2, 3, 0, 0, "أخبرني ستيفن أنه لاحظ الغرابة نفسها."); return "إذن لستُ أتخيل… يجب أن نفهم ما الذي يحدث."; } return "ربما أنا متعب فقط… لكنني متأكد مما رأيت."; }
    if (ask.k == "light") { if (yes) return "شكرًا."; nvRelAdd(S, "ستيفن نجيم", 0, 0, 0, 3, ""); return "حسنًا…"; }
    return "حسنًا.";
  }
  switch (it) {
    case "thanks": return nvPick(["عفوًا.", "لا شكر على واجب."], now);
    case "sorry": if (R.a > 15) { R.a = nvC(R.a - 15); nvRelAdd(S, "ستيفن نجيم", 2, 1, 0, 0, "اعتذر مني ستيفن."); return "حسنًا… لا بأس هذه المرة."; } return "لا داعي للاعتذار.";
    case "hate": B.mood = nvC(B.mood - 8); nvRelAdd(S, "ستيفن نجيم", -4, -2, -3, 14, "قال لي ستيفن إنه يكرهني.");
      return R.a > 60 ? "سأتجاهل ما قلته." : "لماذا تقول هذا يا ستيفن؟ ماذا فعلتُ لك؟";
    case "love": B.mood = nvC(B.mood + 5); nvRelAdd(S, "ستيفن نجيم", 3, 1, 1, -5, "قال لي ستيفن إنه يحبني.");
      return R.a > 60 ? "…بعد كل ما حدث؟ حسنًا." : "وأنا أحبك يا أخي.";
    case "bye": return tm >= 1260 || tm < 300 ? "تصبح على خير." : "إلى اللقاء.";
    case "how": return nvHowAmI(S, "how");
    case "doing": return nvJobLabel1(S);
    case "howday": return nvDayTell(S);
    case "what": return nvWhat(S);
    case "cont": return nvCont(S);
    case "hw": return nvHomework(S);
    case "imhungry": return nvFoodTell(S);
    case "follow": return nvDoFollow(S);
    case "sit": return nvDoSit(S);
    case "lie": return nvDoLie(S);
    case "stop": return nvDoStop(S);
    case "out": return nvDoOut(S);
    case "give": return nvTakeGift(S, A.hand && A.hand.h);
    case "askItem": return nvAskItem(S, A.item);
    case "rel": return nvRelTell(S, A.per && A.per.w);
    case "go": return nvGoTogether(S, A.pl, A.tm);
    case "going": return nvGoingTell(S, A.pl);
    case "invite": nvMem(S, "told", "دعاني ستيفن إلى «منزله» عند " + A.tm.lbl + "، مع أننا نعيش في البيت نفسه.", { who: "ستيفن نجيم", s: 0.4 });
      B.mood = nvC(B.mood + 2); return "منزلك هو منزلي يا ستيفن… نحن نعيش معًا!" + (nvSlotAt(S, A.tm.a) == "away" ? " ثم إنني أكون في كاليدور في ذلك الوقت." : " لكن حسنًا، سأكون هنا عند " + A.tm.lbl + ".");
    case "friday": nvMem(S, "told", "سألني ستيفن إن كنتُ سآتي إلى عشاء الجمعة في دار الجيران.", { who: "ستيفن نجيم", s: 0.35 });
      return "عشاء الجمعة في دار الجيران عند السابعة؟ ربما، إن أنهيتُ دراستي. أبي يوزع فلافله هناك كل جمعة على كل حال.";
    case "match": nvMem(S, "told", "دعاني ستيفن إلى مباراة في ملعب الحصى في الصيف.", { who: "ستيفن نجيم", s: 0.35 });
      return R.c > 55 ? "مباراة في ملعب الحصى؟ ربما. أخبرني بموعدها حين يقترب الصيف." : "سأرى… لا أعدك بشيء.";
    case "idk": case "yes": case "no": return nvPick(["حسنًا.", "فهمت."], now);
  }
  return "…";
}
// ---- كلام أمير عن يومه وما حدث (من ذاكرته فقط) ----
function nvBaseName(id) { var d = PKDEF[id]; return d && PK[d.item] ? PK[d.item].name : fuItName(id); }
function nvToday(S, kinds) { var d0 = nvD0(absMin()), seen = {}; return S.mem.filter(function (m) { if (m.t < d0 || !kinds[m.k] || seen[m.x]) return false; seen[m.x] = 1; return true; }); }
function nvDayTell(S) {
  var B = S.b, L = nvToday(S, { act: 1, event: 1, anom: 1 }).filter(function (m) { return !/^(بدأتُ يومي|استيقظتُ على المنبه)/.test(m.x); });
  L = L.slice().sort(function (a, b) { return (b.s || 0) - (a.s || 0); }).slice(0, 6).sort(function (a, b) { return a.t - b.t; }).map(function (m) { return m.x; });
  B.social = nvC(B.social + 3); nvRelAdd(S, "ستيفن نجيم", 1, 0, 0, 0, "");
  var mood = B.mood > 65 ? "كان يومًا جيدًا." : B.mood < 40 || B.energy < 30 ? "كان يومًا متعبًا." : "كان يومًا عاديًا.";
  if (!L.length) { S.story = null; return nvTm(absMin()) < 600 ? "بدأ يومي للتو." : mood; }
  S.story = L.slice(2); S.storyT = absMin();
  return mood + " " + L.slice(0, 2).join(" ") + (S.story.length ? " …" : "");
}
function nvWhat(S) {
  var now = absMin(), d0 = nvD0(now), L = S.mem.filter(function (m) { return (m.k == "anom" || m.k == "event") && (m.t >= d0 || now - m.t < 720); })
    .sort(function (a, b) { return (b.s - a.s) || (b.t - a.t); });
  if (!L.length) { S.story = null; return S.b.mood < 35 ? "لا شيء… أنا متعب فقط." : "لا شيء يُذكر. يوم عادي."; }
  var top = L.slice(0, 2).map(function (m) { return m.x; });
  S.story = L.slice(2, 6).map(function (m) { return m.x; }); S.storyT = now;
  S.b.puzzle = nvC(S.b.puzzle + (L[0].k == "anom" ? 3 : 0));
  return top.join(" ") + (S.story.length ? " …" : "");
}
function nvCont(S) {
  var now = absMin();
  if (S.story && S.story.length && now - (S.storyT || 0) < 30) { S.storyT = now; var p = S.story.splice(0, 2); return p.join(" ") + (S.story.length ? " …" : ""); }
  S.story = null;
  return now - (S.saidT || -99) < 4 ? "هذا كل ما في الأمر." : "أكمل ماذا؟ لم أكن أتكلم.";
}
function nvHomework(S) {
  var tm = nvTm(absMin()), sj = S.P.subj[nvPick(["phys", "alg", "stat"], "hw|" + S.day.d)];
  if (nvToday(S, { act: 1 }).some(function (m) { return /^درستُ على مكتبي/.test(m.x); })) return "أنهيتُ مراجعتي اليوم، الحمد لله.";
  return tm < 1110 ? "نعم، عندي مراجعة في " + sj + "، سأدرسها على مكتبي هذا المساء." : "نعم، مراجعة في " + sj + ". يجب أن أبدأ بها الآن.";
}
var NV_EATK = { milk: 1, yogurt: 1, labneh: 1, cheese: 1, olives: 1, tomato: 1, cucumber: 1 };   // جاهز للأكل دون طبخ
function nvFoodTell(S) {
  var seen = {}, L = [];
  (FUC.fridge ? FUC.fridge.s : []).forEach(function (s, si) { if (si == 0) return; s.slots.forEach(function (id) { if (!id || FUGONE[id] || nvBad(id) || nvFrozen(id) || !NV_EATK[fuIK(id)]) return; var n = nvBaseName(id); if (!seen[n] && L.length < 3) { seen[n] = 1; L.push(n); } }); });
  var br = ["i:kt_pita#1", "i:kt_toastbag#1"].some(function (k) { return FUC[k] && FUC[k].s.some(function (s) { return s.slots.some(function (id) { return id && !FUGONE[id] && !nvBad(id); }); }); });
  if (br) L.unshift("خبز");
  if (!L.length) return "لم يبقَ في المطبخ ما يؤكل تقريبًا… يجب أن يشتري أحدنا شيئًا.";
  return "في المطبخ " + L.join(" و") + ". كُل شيئًا قبل أن تنام.";
}
// ---- طلبات الحركة (تُنفَّذ بالأثاث الحقيقي) ----
function nvBusy(S) { var J = S.job; return !!(J && (J.sticky || J.urgent)); }
function nvDoFollow(S) {
  if (nvBusy(S)) return "لا أستطيع الآن، لحظة.";
  if (nvRel(S, "ستيفن نجيم").a > 65) return "لا، لستُ في مزاج لذلك.";
  nvQueue(S, nvJobFollow(S)); return nvPick(["حسنًا، أنا خلفك.", "حسنًا، سأتبعك."], absMin());
}
function nvJobFollow(S) {
  return nvJob("follow", "يتبع ستيفن", [nvD(function (S2, J) {
    var e = S2.e, now = absMin(); if (J.f0 == null) J.f0 = now;
    if (!player || player.asleep) return true;
    if (now - J.f0 > NVD.followMax) { nvSay(S2, "سأعود إلى ما كنت أفعله يا ستيفن.", 0); return true; }
    var d = Math.hypot(e.x - player.x, e.y - player.y), same = (e.floor || 0) == (player.floor || 0) && bAt(e.x, e.y) === bAt(player.x, player.y);
    if (same && d < 16) { if (e.path && d < 11) e.path = null; if (!e.path) nvFace(e, player); return false; }
    // يعيد حساب الطريق فقط إن تحرك ستيفن فعلًا، أو انتهى الطريق، أو علق أمير (لا كل لحظة، وإلا تأرجح عند الدرج)
    var rt = performance.now(), moved = Math.hypot(player.x - (J.px || -1e4), player.y - (J.py || -1e4)) > 10 || (player.floor || 0) != J.pf;
    if (e.path && Math.hypot(e.x - (J.lx || 0), e.y - (J.ly || 0)) > 0.6) { J.lx = e.x; J.ly = e.y; J.lt = rt; }
    var stuck = e.path && rt - (J.lt || rt) > 3500;
    if (!e.path || moved || stuck) {
      J.px = player.x; J.py = player.y; J.pf = player.floor || 0; J.lt = rt; J.lx = e.x; J.ly = e.y;
      var T = nvNearSpot(S2, player); if (T) nvGoTo(e, T);
    }
    return false;
  }, "يتبع ستيفن")]);
}
function nvDoStop(S) {
  if (nvBusy(S)) return "لحظة، لا أستطيع الآن.";
  var J = S.job, f = J && J.id == "follow"; nvAbort(S); S.e.path = null;
  S.job = nvJob("hold", "واقف مكانه كما طلب ستيفن", [nvW(NVD.holdMin, "واقف مكانه كما طلب ستيفن")]);
  return f ? "حسنًا، سأبقى هنا." : nvPick(["حسنًا… لماذا؟", "حسنًا."], absMin());
}
var NV_SEATK = { chair: 1, kchair: 1, schair: 1, vstool: 1 };
function nvSeatNear(S) {
  var e = S.e, b = bAt(e.x, e.y), rk = hmRoomK(e), best = null, bd = 1e9; if (!b) return null;
  FU.forEach(function (o) {
    if (!NV_SEATK[o.kind] || BID[o.b] !== b || o.f != Math.min(e.floor || 0, b.fl - 1)) return;
    var st = fuChairSeat(o); if (st.who && st.who !== e) return;
    if (hmRoomK({ x: st.x, y: st.y, floor: o.f }) != rk) return;
    var d = Math.hypot(st.x - e.x, st.y - e.y); if (d < bd) { bd = d; best = { o: o, st: st }; }
  });
  return best;
}
function nvDoSit(S) {
  if (nvBusy(S)) return "لحظة، أنا مشغول.";
  var e = S.e; if (e.pose == "sit" || e.seat) return "أنا جالس أصلًا.";
  var c = nvSeatNear(S);
  if (c) {
    nvQueue(S, nvJob("sit", "يجلس كما طلب ستيفن", [
      nvG(function (S2) { return nvNearSpot(S2, { x: c.st.x, y: c.st.y, floor: c.o.f }) || { b: BID[c.o.b], f: c.o.f, x: c.st.x, y: c.st.y }; }, "ذاهب إلى " + c.o.n),
      nvD(function (S2) { return fuSitOn(c.st, S2.e) ? true : "fail"; }), nvW(NVD.sitMin, "جالس على " + c.o.n)]));
    return "حسنًا.";
  }
  nvQueue(S, nvJob("sit", "يجلس على الأرض", [nvD(function (S2) { nvSitAt(S2.e, S2.e.x, S2.e.y, S2.e.dir || "S"); return true; }), nvW(NVD.sitMin, "جالس على الأرض")]));
  return "لا يوجد كرسي هنا… سأجلس على الأرض.";
}
function nvDoLie(S) {
  if (nvBusy(S)) return "لحظة، أنا مشغول.";
  var e = S.e; if (e.fuBed) return "أنا متمدد أصلًا.";
  if (bAt(e.x, e.y) !== BID.s4) return "لا أستطيع أن أتمدد هنا.";
  var inBro = nvInRoom(e, "bro");
  nvQueue(S, nvJob("lie", "يتمدد على سريره", [
    nvWhen(nvG("bedSide", "ذاهب إلى سريره"), function (S2) { return !S2.e.fuBed; }),
    nvD(function (S2) { if (!nvBedIn(S2)) return "fail"; S2.e.asleep = false; return true; }),
    nvW(NVD.lieMin, "متمدد على سريره"),
    nvD(function (S2) { if (S2.e.fuBed && nvSlotAt(S2, absMin()) != "sleep") nvBedOut(S2); return true; })]));
  return inBro ? "حسنًا، سأتمدد قليلًا." : "حسنًا، سأتمدد على سريري.";
}
function nvDoOut(S) {
  if (nvBusy(S)) return "لحظة، أنا مشغول.";
  var e = S.e; if (bAt(e.x, e.y) !== bAt(player.x, player.y) || hmRoomK(e) != hmRoomK(player)) return "لستُ معك في الغرفة نفسها أصلًا.";
  var bro = nvInRoom(e, "bro");
  nvRelAdd(S, "ستيفن نجيم", -1, 0, 0, 4, "طلب مني ستيفن أن أخرج من " + nvPlaceOf(e) + ".");
  nvQueue(S, nvJob("out", "خرج كما طلب ستيفن", [nvG(bro ? "kch" : "room", "يخرج من الغرفة"), nvW(NVD.outMin, bro ? "في المطبخ بعدما طلب ستيفن أن يخرج" : "في غرفته")]));
  return bro ? "إنها غرفتي أيضًا يا ستيفن… حسنًا، سأخرج قليلًا." : "حسنًا، كما تشاء.";
}
// ---- الأغراض: يدا ستيفن الحقيقيتان وحاوية ما يحمله أمير ----
function nvNear(S, r) { var e = S.e; return bAt(e.x, e.y) === bAt(player.x, player.y) && (e.floor || 0) == (player.floor || 0) && Math.hypot(e.x - player.x, e.y - player.y) <= r; }
function nvTakeGift(S, h) {
  var it = PS.hands[h]; if (!it) return "ماذا تعطيني؟ يداك فارغتان.";
  var nm = plItemName(it);
  if (!nvNear(S, NVD.handR)) return "لا أستطيع أخذه من هنا. اقترب.";
  if (nvRel(S, "ستيفن نجيم").a > 70) return "احتفظ به.";
  if (!PKDEF[it.id]) return "احتفظ به أنت، لا أحتاجه.";
  PS.hands[h] = null; plHudT = 0; nvPut(it.id, "nvAmCarry");
  nvRelAdd(S, "ستيفن نجيم", 2, 1, 0, -2, "أعطاني ستيفن " + nm + ".");
  return "شكرًا يا ستيفن. سأحتفظ به.";
}
function nvAskItem(S, o) {
  if (!o) return "ماذا تريد؟";
  var R = nvRel(S, "ستيفن نجيم"), id = (FUC.nvAmCarry.s[0].slots.filter(function (z) { return z && z != S.P.bag && nvBaseName(z) == o.n; })[0]);
  if (id) {
    if (!nvNear(S, NVD.handR)) return o.n + " معي. تعال خذه.";
    if (R.a > 70) return "لا، ليس الآن.";
    var h = plFreeHand(); if (!h) return "يداك ممتلئتان يا ستيفن.";
    nvTake(id); PS.hands[h] = { key: PKDEF[id].item, id: id }; plHudT = 0;
    nvMem(S, "act", "أعطيتُ ستيفن " + o.n + ".", { who: "ستيفن نجيم", s: 0.3 }); return "تفضّل.";
  }
  var w = null; Object.keys(FUC).some(function (k) { if (k == "ktTrash" || k == "nvAmCarry") return false; return FUC[k].s.some(function (s) { return s.slots.some(function (z) { if (z && !FUGONE[z] && nvBaseName(z) == o.n) { w = FUC[k]; return true; } return false; }); }); });
  if (!w) return "لم أرَ " + o.n + " في أي مكان.";
  return "ليس معي. رأيتُ " + o.n + " في " + w.n + ".";
}
// ---- العلاقات: من أرقام أمير نفسها ----
function nvRelTell(S, w) {
  if (!w || !S.rel[w]) return "عمّن تسأل؟";
  var r = S.rel[w], kin = nvKin(S, w), fem = nvFem(S, w), h = fem ? "ها" : "ه";
  var s = r.c > 75 ? "قريب جدًا من" + h + "." : r.c > 55 ? "علاقتي ب" + h + " جيدة." : r.c > 35 ? "علاقتنا عادية." : "لسنا قريبين كما أتمنى.";
  if (r.t < 45) s += " لكنني لا أبوح ل" + h + " بكل شيء.";
  if (r.a > 30) s += " وأحيانًا " + (fem ? "تزعجني" : "يزعجني") + ".";
  var an = nvRecall(S, function (m) { return m.k == "anom" && m.w == w; }, 1)[0];
  if (an) s += " لكن" + h + " " + (fem ? "واقفة" : "واقف") + " لا " + (fem ? "تتحرك" : "يتحرك") + " منذ أن تفقدت" + h + "، وهذا يقلقني.";
  return (/^(أبي|أمي)$/.test(kin) ? kin + "؟ " : "") + s;
}
// ---- المواعيد والخروج ----
function nvGoTogether(S, pl, tm) {
  var R = nvRel(S, "ستيفن نجيم"), sl = nvSlotAt(S, tm.a);
  if (pl.b == "s4") return "نحن في البيت أصلًا يا ستيفن.";
  if (sl == "away" || sl == "leave" || sl == "back") return "عند " + tm.lbl + " أكون في كاليدور. ليتني أستطيع.";
  if (sl == "sleep" || sl == "bedprep") return "عند " + tm.lbl + "؟ سأكون نائمًا حينها.";
  if (R.a > 50 || R.c < 40) return "لا، شكرًا.";
  if (S.appt && !S.appt.done && Math.abs(S.appt.a - tm.a) < 90) return "عندنا موعد إلى " + S.appt.n + " عند " + nvHM(S.appt.a) + " أصلًا.";
  S.appt = { a: tm.a, n: pl.n, b: pl.b };
  nvMem(S, "told", "اتفقتُ مع ستيفن أن نذهب إلى " + pl.n + " عند " + tm.lbl + ".", { who: "ستيفن نجيم", s: 0.8 });
  nvRelAdd(S, "ستيفن نجيم", 2, 0, 0, 0, ""); return "حسنًا، نذهب إلى " + pl.n + " عند " + tm.lbl + ". ذكّرني.";
}
function nvApptTick(S) {
  var A = S.appt, now = absMin(); if (!A || A.done || now < A.a - 5) return;
  A.done = 1;
  if (S.away || S.e.asleep || now > A.a + 30) { nvMem(S, "act", "فاتني موعدي مع ستيفن إلى " + A.n + ".", { s: 0.5 }); return; }
  if (!player || bAt(player.x, player.y) !== bAt(S.e.x, S.e.y)) { nvMem(S, "act", "حان موعدنا إلى " + A.n + "، لكن ستيفن لم يكن في البيت.", { s: 0.5 }); nvRelAdd(S, "ستيفن نجيم", -1, -1, 0, 3, ""); return; }
  if (nvBusy(S)) return;
  nvQueue(S, nvJob("appt", "ذاهب مع ستيفن إلى " + A.n, [nvG("player", "يبحث عن ستيفن"), nvY("حان موعدنا إلى " + A.n + ". أنا جاهز، هيا.", 0)].concat(nvJobFollow(S).s)));
}
function nvGoingTell(S, pl) {
  var now = absMin(), tm = nvTm(now), T = tempOut(), W = fuWarmth(), rain = wxIs("drizzle") + wxIs("thunder") + wxIs("hail");
  if (pl.b == "s4") return "أنت في البيت أصلًا.";
  nvMem(S, "told", "قال لي ستيفن عند " + nvHM(now) + " إنه ذاهب إلى " + pl.n + ".", { who: "ستيفن نجيم", s: 0.6 });
  if (tm >= 1290 || tm < 300) return "الآن؟ الوقت متأخر يا ستيفن. أبي لن يرضى.";
  if (rain > 0.3) return "إنها تمطر في الخارج. خذ معك ما يقيك من المطر.";
  var need = T < 5 ? 16 : T < 12 ? 11 : T < 18 ? 7 : 0;
  if (W < need) return "الجو بارد في الخارج (" + Math.round(T) + "°)، وملابسك لا تدفئ. البس شيئًا أثقل.";
  return nvPick(["حسنًا، استمتع. لا تتأخر.", "حسنًا. انتبه لنفسك."], now);
}
function nvHowAmI(S, it) {
  var B = S.b, R = nvRel(S, "ستيفن نجيم");
  if (R.a > 45) return "بخير.";
  if (B.puzzle > 55) return "بخير… لكن شيئًا ما يحيرني في هذا البيت.";
  if (B.sleep < 30) return "متعب. لم أنم جيدًا.";
  if (B.hunger < 30) return "جائع قليلًا، لم آكل منذ مدة.";
  if (B.stress > 65) return it == "mood" ? "قلق قليلًا بشأن الدراسة، لا تشغل بالك." : "مضغوط بالدراسة، لكنني بخير.";
  if (B.mood > 65) return "بخير، الحمد لله. وأنت؟";
  return "بخير. وأنت؟";
}
function nvTeach(S, sj) {
  var L = S.P.teach[sj] || S.P.teach.phys, i = (S.cd["t_" + sj] || 0) % L.length; S.cd["t_" + sj] = i + 1;
  nvMem(S, "act", "علّمتُ ستيفن شيئًا في " + S.P.subj[sj] + ".", { who: "ستيفن نجيم", s: 0.35 });
  S.b.mood = nvC(S.b.mood + 2); return L[i];
}
function nvFrozenTalk(S, who) {
  var a = who ? nvRecall(S, function (m) { return m.k == "anom" && m.w == who; }, 1) : [];
  a = a.concat(nvRecall(S, function (m) { return m.k == "anom" && a.indexOf(m) < 0 && (!who || !m.w); }, who ? 1 : 2));
  S.b.puzzle = nvC(S.b.puzzle + 3);
  if (!a.length) return who ? "لم أنتبه إلى " + nvKin(S, who) + " اليوم… لماذا؟ ماذا رأيت؟" : "يتحركون؟ لم ألاحظ شيئًا غريبًا… لماذا تسأل؟";
  nvRelAdd(S, "ستيفن نجيم", 1, 2, 0, 0, "");
  var told = a.some(function (m) { return m.sh; }) || S.day.puz;
  return (told ? "كما قلتُ لك… " : "نعم! لاحظتُ ذلك أيضًا. ") + a.map(function (m) { return m.x; }).join(" ");
}

// طرق ستيفن على باب غرفة فيها أمير، أو هزّ باب الحمام المقفل بالمزلاج وأمير داخله
function nvDoorHeard(d, how) {
  Object.keys(NV).forEach(function (k) {
    var S = NV[k], e = S.e; if (S.away || bAt(e.x, e.y) !== d.b || (e.floor || 0) != (d.f || 0)) return;
    var c = doorCenter(d); if (Math.hypot(e.x - c.x, e.y - c.y) > 70 || hmRoomK(e) == hmRoomK(player)) return;
    if (!nvCan(S, "door", 0.4)) return;
    if (e.asleep) { if (how == "knock" && Math.hypot(e.x - c.x, e.y - c.y) < 45) nvOnHear(S, player, "", 0.7, 1); return; }
    var bath = nvInRoom(e, "gbath");
    nvMem(S, "heard", how == "knock" ? "طرق ستيفن الباب وأنا في " + nvPlaceOf(e) + "." : "حاول ستيفن فتح باب الحمام وأنا في الداخل.", { who: "ستيفن نجيم", s: 0.2 });
    nvLater(800, function () { nvSay(S, bath ? (FUS.bLt ? nvPick(["مشغول! سأخرج بعد قليل.", "لحظة! أنا في الحمام."], absMin()) : "أنا في الحمام!") : "نعم؟ ادخل.", 1); });
  });
}
DOOR_KNOCK_HOOKS.push(function (d, who) { if (who === player) nvDoorHeard(d, "knock"); });
doorPush = (function (prev) { return function (d, who) {
  if (d === PR_BATHD && who === player && FUS.bLt && prBathOut() && !d.open) { var t = performance.now(); if (t - (d.nvRat || 0) > 1300) { d.nvRat = t; try { nvDoorHeard(d, "rattle"); } catch (er) {} } }
  return prev(d, who);
}; })(doorPush);

// ---------------------------------------------------------------------
// 15) ملاحظة أفعال ستيفن (من سطر الأحداث) حين يراه أمير
// ---------------------------------------------------------------------
var _logNV = log;
log = function (t) { var r = _logNV.apply(this, arguments); try { if (typeof t == "string" && t.indexOf("ستيفن") == 0) nvObserve(t); } catch (er) {} return r; };
function nvObserve(t) {
  Object.keys(NV).forEach(function (k) {
    var S = NV[k], e = S.e; if (S.away) return;
    var n = nvNorm(t), seeP = nvCanSee(S, player);
    if (e.asleep && e.fuBed && nvInRoom(player, "bro") && nvInRoom(e, "bro") && /شغل.*(نور|ثريا)/.test(n)) {
      if (nvRoll("wl|" + absMin()) < 0.5) { nvAbort(S); S.e.asleep = false; S.cd.fail = absMin() + 3; nvMem(S, "event", "أيقظني ستيفن حين أشعل النور.", { s: 0.5 }); nvRelAdd(S, "ستيفن نجيم", 0, 0, 0, 5, ""); nvLater(800, function () { nvSay(S, "ممم… أطفئ النور يا ستيفن.", 0); S.ask = { k: "light", t: absMin() }; }); }
      return;
    }
    if (!seeP) return;
    nvMem(S, "saw", "رأيتُ: " + t.replace(/<[^>]*>/g, ""), { who: "ستيفن نجيم", s: 0.15 });
    if (S.job && S.job.id == "study" && /طف.*(نور|ثريا)/.test(n) && nvInRoom(e, "bro") && nightAmt() > 0.3) {
      nvRelAdd(S, "ستيفن نجيم", 0, 0, 0, 5, "أطفأ ستيفن النور وأنا أدرس.");
      nvLater(900, function () { nvSay(S, "ستيفن! أنا أدرس… سأشعل مصباحي إذن.", 0); if (!FUS.lampA) { FUS.lampA = 1; fuClearCache("desk"); nvSnd("click", S.e); } });
    }
    if (/امير/.test(n) && /(اخذ|شال|حط|رمي|كسر|فتح)/.test(n) && nvCan(S, "mine", 10)) nvLater(900, function () { nvSay(S, "انتبه يا ستيفن، هذه أغراضي.", 0); });
  });
}

// ---------------------------------------------------------------------
// 16) تمرير الوقت: محاكاة ما فات ثم الوضع في المكان الصحيح
// ---------------------------------------------------------------------
function nvSimChunk(S, t, m, ev) {
  var tm = nvTm(t), d0 = nvD0(t), D0 = nvDayAt(S, d0), B = S.b;
  if (tm < 475 && (!S.wk || S.wk.d != d0)) {
    var W0 = S._ws && S._ws.d == d0 ? S._ws : (S._ws = nvWakeCalc(S, d0), S._ws.d = d0, S._ws);
    if (W0.why == "night" && !W0.done && t >= W0.r) { W0.done = 1; FUS.amLost = 0; ev.push([W0.r, "أيقظني المنبه عند " + nvHM(W0.r) + "؛ ساعته كانت خاطئة، فضبطتُها وعدتُ للنوم."]); }
    if (t >= W0.w) S.wk = { d: d0, w: W0.w, why: W0.why };
  }
  var slot = nvSlotAt(S, t);
  nvNeeds(S, m, { sleep: slot == "sleep", away: slot == "away", study: slot == "evening" });
  if (slot == "sleep" && tm >= 1300 && !D0.slp) { D0.slp = 1; ev.push([t, "ذهبتُ إلى النوم عند " + nvHM(t) + "."]); }
  if (slot == "sleep") { if (B.bladder < 12) { nvUseToilet(S); ev.push([t, "استيقظتُ ليلًا ودخلتُ الحمام."]); } return; }
  if (slot == "morning" && !D0.mw) { D0.mw = 1; nvUseToilet(S); nvWashHands(S); nvBrush(S);
    if (!S.wk || S.wk.d != d0) S.wk = { d: d0, w: t, why: "alarm" };
    if (S.wk.why != "alarm" && S.wk.why != "night") { D0.late = 1; B.stress = nvC(B.stress + 12); B.mood = nvC(B.mood - 6); ev.push([t, "استيقظتُ متأخرًا عند " + nvHM(S.wk.w) + "؛ " + (S.wk.why == "off" ? "كان المنبه مطفأً" : S.wk.why == "power" ? "كان المنبه بلا كهرباء" : "لم يرنّ في وقته") + "."]); }
    else ev.push([t, "استيقظتُ على المنبه عند " + nvHM(S.wk.w) + "."]); }
  if (slot == "breakfast" && !D0.bf) { D0.bf = 1; var f = nvEatBreakfast(S, null); ev.push([t, f.length ? "تناولتُ الفطور: " + f.join(" و") + "." : "لم أجد ما آكله في الفطور."]);
    if (!D0.fam) { D0.fam = 1; B.puzzle = nvC(B.puzzle + 7); S.famMiss = (S.famMiss || 0) + 1; ev.push([t + 12, S.famMiss > 1 ? "لم ينزل أحد من العائلة إلى الفطور مرة أخرى؛ هذه المرة رقم " + S.famMiss + "." : "لم ينزل أحد من العائلة إلى الفطور؛ أمي وأبي ونادين لم يأتوا كعادتهم.", "anom"]); } }
  if ((slot == "evening" || (slot == "breakfast" && D0.bf && D0.fam && !(S._simE && t + 40 > S._simE))) && !D0.sought && (D0.fam || S.famMiss)) {
    D0.sought = 1; var fs = nvFamStill(S, t), tq = t + (slot == "breakfast" ? 20 : 8);   // يصعد بعد الفطور ثم يتفقد واحدًا واحدًا
    fs.forEach(function (o, i) { D0.chk[o.name] = 1; var fm = nvFem(S, o.name), kn = nvKin(S, o.name); B.puzzle = nvC(B.puzzle + 12); B.stress = nvC(B.stress + 5);
      ev.push([tq + i * 5, "تفقدتُ " + kn + " في " + nvPlaceFor(S, o) + "؛ " + (fm ? "كانت" : "كان") + " واقف" + (fm ? "ة" : "ًا") + " بلا حراك، ولم " + (fm ? "تجبني" : "يجبني") + " حتى حين لمستُ كتف" + (fm ? "ها" : "ه") + ".", "anom", 0.9, o.name]); });
    if (fs.length > 1) ev.push([tq + fs.length * 5, "كل أهلي واقفون في أماكنهم كالتماثيل، لا يتحركون ولا يجيبون. ما الذي يحدث في هذا البيت؟", "anom", 0.95]);
  }
  if ((slot == "leave" || slot == "away") && !D0.lv) { D0.lv = 1; var r = nvBagTo(S, "carry"); ev.push([t, r == "ok" ? "أخذتُ حقيبتي وذهبتُ بالحافلة إلى كاليدور." : "ذهبتُ إلى كاليدور دون حقيبتي؛ لم أجدها."]); }
  if (slot == "away") { nvAwayTick(S, t, ev); return; }
  if ((slot == "back" || slot == "evening" || slot == "bedprep") && D0.lv && !D0.bk) { D0.bk = 1; nvBagTo(S, "hang"); ev.push([t, "عدتُ بحافلة السادسة والنصف من كاليدور."]); }
  if (slot == "evening" || slot == "back") {
    if (B.hygiene < 45 && !D0.sh) { D0.sh = 1; var hot = nvShowerUse(S, 1); ev.push([t, hot ? "استحممتُ." : "استحممتُ بماء بارد؛ السخان لم يسخّن."]); }
    if (B.hunger < 45 && !D0.dn) { D0.dn = 1; var f2 = nvEatMeal(S), g2 = f2.filter(function (x) { return x.indexOf("ماء") < 0; }).length; ev.push([t, g2 ? "تعشيتُ " + f2.join(" و") + "." : "لم أجد ما أتعشى به في البيت."]); if (!g2) { B.mood = nvC(B.mood - 6); S.cd.nofood = t + 240; } }
    if (B.thirst < 40) nvDrink(S); if (B.bladder < 30) nvUseToilet(S);
    if (!D0.br && tm >= S.P.bridgeAt && tm < S.P.bridgeEnd && nvBridgeDay(S, d0)) { D0.br = 1; B.stress = nvC(B.stress - 10); B.mood = nvC(B.mood + 5); ev.push([t, "تمشيتُ ليلًا عند جسر الحديد."]); }
    else if (!D0.stM) { D0.stM = 1; ev.push([t, "درستُ على مكتبي في المساء."]); }
    return;
  }
  if (slot == "bedprep" && !D0.bp) { D0.bp = 1; nvUseToilet(S); nvWashHands(S); nvBrush(S);
    if (FUS.amLost) { FUS.amLost = 0; ev.push([t, "ضبطتُ ساعة منبهي؛ كانت تومض منذ انقطاع الكهرباء."]); }
    if (!FUS.alarmA) { FUS.alarmA = 1; fuClearCache("shelfA"); ev.push([t, "وجدتُ منبهي مطفأً فشغّلته."]); } }
  if (slot == "nightbath" && !D0.nb) { D0.nb = 1; nvUseToilet(S, true); nvWashHands(S); }
}
// يوم أمير في كاليدور (خارج الخريطة): الغداء في الجامعة ودورات مياهها وماؤها، مختصرة
function nvAwayTick(S, t, ev) {
  var tm = nvTm(t), D0 = nvDayAt(S, nvD0(t)), B = S.b;
  if (tm >= 750 && tm < 1110 && !D0.ln) { D0.ln = 1; B.hunger = nvC(B.hunger + 55); B.thirst = nvC(B.thirst + 40); B.bladder = 100; B.social = nvC(B.social + 20); ev.push([t, "درستُ في مكتبة كاليدور وتغديتُ في الجامعة."]); }
  if (B.bladder < 30) B.bladder = 100; if (B.thirst < 35) B.thirst = nvC(B.thirst + 40);
}
function nvSkip(t0, m) {
  var end = absMin(); NV_SKIP_AT = end;
  Object.keys(NV).forEach(function (k) {
    var S = NV[k];
    if (m < 20) { nvNeeds(S, m, nvCtx(S)); S.t = end; return; }
    nvAbort(S); S.next = null; S.e.chatting = false;
    var t = Math.max(t0, Math.min(S.t, end)), ev = [];
    if (end - t > 4320) t = end - 4320;
    S._sim = 1; S._simE = end;   // إن انتهى التمرير قبل أن يكمل جولته على الأهل، يكملها حيًّا
    try { while (t < end) { var st = Math.min(5, end - t); S._simT = t; nvSimChunk(S, t, st, ev); t += st; } } finally { S._sim = 0; S._simT = null; S._simE = 0; }
    S.t = end; S._ws = null; S.wkc = null;
    ev.forEach(function (x) { if (typeof x[0] != "number") return; var m2 = nvMem(S, x[2] || "act", x[1], { s: x[3] != null ? x[3] : x[2] == "anom" ? 0.75 : 0.25, who: x[4] || "" }); m2.t = Math.round(Math.min(x[0], end)); });
    S.mem.sort(function (a, b) { return a.t - b.t; });
    nvPlaceNow(S);
  });
}
// يضع الشخصية حيث يجب أن تكون الآن (بعد تمرير الوقت أو تحميل الحفظ أو ضبط الساعة)
function nvPlaceNow(S) {
  var e = S.e, now = absMin(), tm = nvTm(now), slot = nvSlotAt(S, now), D0 = nvDayAt(S, nvD0(now));
  nvAbort(S); S.next = null; e.chatting = false; e.path = null;
  if (slot == "away") { nvSetAway(S, true); nvBagTo(S, "carry"); D0.lv = 1; return; }
  nvSetAway(S, false);
  if (slot != "leave") nvBagTo(S, "hang");
  if (slot == "sleep") { nvTeleport(S, "bedSide"); if (FUS.lap || FUS.lampA) { FUS.lap = 0; FUS.lampA = 0; fuClearCache("desk"); } nvBedIn(S); S.job = nvJobSleep(S); return; }
  if (slot == "morning" || slot == "bedprep") { nvTeleport(S, "sink"); if (slot == "morning") D0.mw = 1; else D0.bp = 1; return; }
  if (slot == "breakfast") { nvTeleport(S, "kch"); D0.mw = 1; if (!D0.bf) { S.job = nvJobBreakfast(S); S.job.i = 6; } else S.job = null; if (!nvSit(e, "ktCh2")) nvSit(e, "ktCh1"); return; }
  if (slot == "leave") { nvTeleport(S, "hang"); D0.mw = 1; D0.bf = D0.bf || 0; return; }
  if (slot == "back") { nvTeleport(S, "room"); D0.lv = 1; D0.bk = 1; return; }
  if (slot == "nightbath") { if (hm9In()) nvTeleport(S, "bOut"); else { nvTeleport(S, "sink"); if (PR_BATHD && PR_BATHD.open && doorFree(PR_BATHD)) doorSet(PR_BATHD, false, e); } return; }
  if (slot == "evening") {
    D0.lv = 1; D0.bk = 1;
    if (!D0.br && tm >= S.P.bridgeAt && tm < S.P.bridgeEnd && nvBridgeDay(S, nvD0(now))) { nvTeleport(S, "bridge"); S.job = nvJobBridge(S); S.job.i = 2; return; }
    nvTeleport(S, "desk"); nvSit(e, "chairA");
    if (nightAmt() > 0.3 && hxKeyOn("lampA")) FUS.lampA = 1;
    if (FUS.lapBat == null || FUS.lapBat > 3) FUS.lap = 1; fuClearCache("desk");
  }
}
function nvTimeSet() {
  if (NV_SKIP_AT == absMin()) return;
  Object.keys(NV).forEach(function (k) { var S = NV[k]; S.t = absMin(); S.wk = null; S.day = null; nvDayAt(S, nvD0(absMin())); nvPlaceNow(S); });
}
var _plAdvNV = plAdvance;
plAdvance = function (m) { var t0 = absMin(), r = _plAdvNV.apply(this, arguments); try { if (m > 0) nvSkip(t0, m); } catch (er) { try { console.error(er); } catch (e2) {} } return r; };
var _otcNV = onTimeChanged;
onTimeChanged = function () { var r = _otcNV.apply(this, arguments); try { nvTimeSet(); } catch (er) {} return r; };
var _setDateNV = setDate;
setDate = function (m, d) { var r = _setDateNV.apply(this, arguments); try { NV_SKIP_AT = -1; nvTimeSet(); } catch (er) {} return r; };

// ---------------------------------------------------------------------
// 17) الفقاعات (طبقة واجهة فوق الرأس، بإطار بكسلي)
// ---------------------------------------------------------------------
var NV_BUBEL = document.getElementById("nvBub");
function nvBubble(e, txt, o) {
  o = o || {};
  for (var i = NV_BUB.length - 1; i >= 0; i--) if (NV_BUB[i].e === e) { NV_BUB[i].el.remove(); NV_BUB.splice(i, 1); }
  var el = document.createElement("div"); el.className = "nvb" + (o.pl ? " pl" : "") + (o.th ? " th" : "");
  if (o.th) el.innerHTML = PXI("puzzle", 2); else el.textContent = txt;
  NV_BUBEL.appendChild(el);
  var life = o.th ? 2600 : Math.min(11000, 3500 + String(txt).length * 90);
  NV_BUB.push({ e: e, el: el, until: performance.now() + life });
  nvBubUpdate();
}
function nvBubbleShown(e) { var m = mode(); return !e.away && visible(e, m) && (e === player || fovSee(e.x, e.y - 2, 1)); }
function nvBubUpdate() {
  if (!NV_BUB.length) return;
  var s = scale(), m = mode(), now = performance.now();
  for (var i = NV_BUB.length - 1; i >= 0; i--) {
    var B = NV_BUB[i], e = B.e;
    if (now > B.until || ents.indexOf(e) < 0) { B.el.remove(); NV_BUB.splice(i, 1); continue; }
    if (!(!e.away && visible(e, m) && (e === player || fovSee(e.x, e.y - 2, 1)))) { B.el.style.display = "none"; continue; }
    var hk = e.hk || 1, lift = 10.5 * hk;   // فوق الرأس مباشرة، لا طائرة بعيدًا عنه
    var sx = VW / 2 + (e.x - cam.x) * s, sy = VH / 2 + (e.y - lift - cam.y) * s;
    if (sx < -60 || sx > VW + 60 || sy < -20 || sy > VH + 120) { B.el.style.display = "none"; continue; }
    sx = Math.max(108, Math.min(VW - 108, sx)); sy = Math.max(96, sy);
    B.el.style.display = ""; B.el.style.left = Math.round(sx) + "px"; B.el.style.top = Math.round(sy) + "px";
    var f = B.until - now; B.el.style.opacity = f < 400 ? (f / 400).toFixed(2) : "1";
  }
}
var _drawNV = draw;
draw = function () { _drawNV(); try { nvBubUpdate(); } catch (er) {} };

// ---------------------------------------------------------------------
// 18) زر Talk: نافذة رئيسية (تُوقف اللعبة مثل «القائمة") فيها اختيارات ستيفن
// ---------------------------------------------------------------------
// كل اختيار فعل كلامي معروف: يُفهم تمامًا، والجديد في رد الشخصية لا في فهم الكلام
var NV_OPTS = [
  { g: "أدب وعلاقة" },
  { id: "thanks", t: "شكرًا", say: "شكرًا." },
  { id: "sorry", t: "أنا آسف", say: "أنا آسف." },
  { id: "bye", t: "إلى اللقاء", say: "إلى اللقاء." },
  { id: "love", t: "أنا أحبك", say: "أنا أحبك." },
  { id: "hate", t: "أنا أكرهك", say: "أنا أكرهك." },
  { g: "أوامر" },
  { id: "follow", t: "اتبعني", say: "اتبعني." },
  { id: "sit", t: "اجلس", say: "اجلس." },
  { id: "lie", t: "تمدّد", say: "تمدّد." },
  { id: "stop", t: "توقف بمكانك", say: "توقف مكانك." },
  { id: "out", t: "اخرج من هنا", say: "اخرج من هنا." },
  { g: "أسئلة" },
  { id: "how", t: "كيف حالك؟", say: "كيف حالك؟" },
  { id: "howday", t: "كيف كان يومك؟", say: "كيف كان يومك؟" },
  { id: "doing", t: "ماذا تفعل حاليًا؟", say: "ماذا تفعل حاليًا؟" },
  { id: "what", t: "ماذا حدث؟", say: "ماذا حدث؟" },
  { id: "hw", t: "هل لديك مهام أو واجبات منزلية اليوم؟", say: "هل لديك مهام أو واجبات منزلية اليوم؟" },
  { id: "rel", t: "كيف هي علاقتك بـ…؟", sl: ["per"], say: function (v) { return "كيف هي علاقتك ب" + v.per.n + "؟"; } },
  { id: "imhungry", t: "أنا جائع", say: "أنا جائع." },
  { g: "أغراض" },
  { id: "give", t: "خذ هذه…", sl: ["hand"], say: function (v) { return "خذ " + v.hand.n + "."; }, dis: function () { return !PS.hands.R && !PS.hands.L ? "يداك فارغتان" : ""; } },
  { id: "askItem", t: "هل يمكنك أن تعطيني أو تبحث لي عن…؟", sl: ["item"], say: function (v) { return "هل يمكنك أن تعطيني " + v.item.n + "، أو تبحث لي عنه؟"; } },
  { g: "مواعيد وخروج" },
  { id: "go", t: "تريد أن نذهب إلى… عند الساعة…؟", sl: ["pl", "tm"], say: function (v) { return "أتريد أن نذهب إلى " + v.pl.n + " عند الساعة " + v.tm.lbl + "؟"; } },
  { id: "going", t: "أنا سأذهب إلى…", sl: ["pl"], say: function (v) { return "أنا سأذهب إلى " + v.pl.n + "."; } },
  { id: "invite", t: "أنت معزوم في منزلي اليوم عند الساعة…", sl: ["tmToday"], say: function (v) { return "أنت معزوم في منزلي اليوم عند الساعة " + v.tm.lbl + "."; }, dis: function () { return nvTimes(1).length ? "" : "لم يبقَ وقت اليوم"; } },
  { id: "friday", t: "هل ستأتي يوم الجمعة إلى عشاء الجيران؟", say: "هل ستأتي يوم الجمعة إلى عشاء الجيران؟" },
  { id: "match", t: "هل ستأتي إلى مباراة في ملعب الحصى في الصيف؟", say: "هل ستأتي إلى مباراة في ملعب الحصى في الصيف؟" },
  { g: "في الحوار" },
  { id: "cont", t: "تابع كلامك", say: "تابع كلامك." },
  { id: "idk", t: "لا أعلم", say: "لا أعلم." },
  { id: "ignore", t: "تجاهل", say: "" }
];
// أجوبة أسئلة الشخصيات: أزرار خضراء تظهر ما دام السؤال قائمًا
var NV_ANS = {
  puzzle: [["نعم، لاحظتُ ذلك أيضًا.", "yes"], ["لا، لم ألاحظ شيئًا.", "no"]],
  teach: [["نعم، علّمني.", "yes"], ["ليس الآن.", "no"]],
  teachSubj: [["الفيزياء.", "subj", "phys"], ["الجبر الخطي.", "subj", "alg"], ["الإحصاء.", "subj", "stat"], ["ليس الآن.", "no"]],
  slept: [["نمتُ جيدًا.", "yes"], ["لم أنم جيدًا.", "no"]],
  howday: [["كان يومي جيدًا.", "yes"], ["كان يومًا سيئًا.", "no"]],
  light: [["حسنًا، سأطفئه.", "yes"], ["لا، أحتاج النور.", "no"]]
};
var NV_ACT = null, NV_TALK = 0;
function nvHearers() { return Object.keys(NV).map(function (k) { return NV[k]; }).filter(function (S) { return !S.away && !S.e.away && nvClarity(player, S.e, 0) >= NVD.hear.under; }); }
function nvPlaces() {
  var L = BD.map(function (b) { return { n: b.n, b: b.id }; });
  LM.forEach(function (m) { if (/^(bell|gate|bridge|wish|field|river|rails)$/.test(m.id)) L.push({ n: m.t.replace(/\s*\[[^\]]*\]$/, ""), b: m.id }); });
  return L;
}
function nvTimes(today) {
  var now = absMin(), d0 = nvD0(now), a = Math.ceil((now + 10) / 30) * 30, L = [];
  for (var i = 0; i < 24; i++, a += 30) {
    if (today && a >= d0 + 1440) break;
    L.push({ a: a, lbl: nvHM(a) + (a >= d0 + 1440 ? " (غدًا)" : "") });
  }
  return L;
}
function nvSlotList(k) {
  if (k == "pl") return { t: "إلى أين؟", L: nvPlaces() };
  if (k == "tm" || k == "tmToday") return { t: "عند الساعة كم؟", L: nvTimes(k == "tmToday") };
  if (k == "per") { var S = NV[NV_AMIR.name]; return { t: "عمّن تسأل؟", L: Object.keys(S.rel).filter(function (w) { return w != "ستيفن نجيم"; }).map(function (w) { return { n: nvKin(S, w), w: w }; }) }; }
  if (k == "hand") return { t: "ماذا تعطيه؟", L: ["R", "L"].filter(function (h) { return PS.hands[h]; }).map(function (h) { return { n: plItemName(PS.hands[h]), h: h, lbl: plItemName(PS.hands[h]) + (h == "R" ? " (اليد اليمنى)" : " (اليد اليسرى)") }; }) };
  if (k == "item") {
    var seen = {}, L = [], add = function (id) { if (!id || FUGONE[id] || !PKDEF[id]) return; var n = nvBaseName(id); if (!seen[n]) { seen[n] = 1; L.push({ n: n }); } };
    FUC.nvAmCarry.s[0].slots.forEach(function (id) { if (id != NV_AMIR.bag) add(id); });
    Object.keys(FUC).forEach(function (c) { if (c != "ktTrash" && c != "nvAmCarry") FUC[c].s.forEach(function (s) { s.slots.forEach(add); }); });
    L.sort(function (a, b) { return a.n < b.n ? -1 : 1; });
    return { t: "عن أي غرض؟", L: L };
  }
  return { t: "", L: [] };
}
function nvHdr(t) { var d = document.createElement("div"); d.className = "nvh"; d.textContent = t; items.appendChild(d); }
function nvTalkOpen() {
  if (!player) return;
  if (player.asleep || (typeof PL_SEQ != "undefined" && PL_SEQ)) { log("ستيفن نائم، لا يستطيع الكلام الآن."); return; }
  if (frozen) { log("العالم متجمد. اضغط Play أولًا."); return; }
  NV_TALK = 1; paused = true; nvTalkMain(); ov.className = "show";
}
function nvTalkClose() { NV_TALK = 0; paused = false; ov.className = ""; }
function nvTalkMain() {
  setTitle("Talk"); items.innerHTML = "";
  var H = nvHearers(), now = absMin();
  var hd = document.createElement("div"); hd.className = "nvsub";
  hd.textContent = H.length ? "يسمعك الآن: " + H.map(function (S) { return S.P.short; }).join("، ") : "لا أحد قريب يسمعك بوضوح.";
  items.appendChild(hd);
  // الأزرار الخضراء: أجوبة سؤال قائم من شخصية تسمعك
  var ctx = [];
  H.forEach(function (S) { var a = S.ask; if (a && now - a.t <= NVD.askMin && NV_ANS[a.k]) NV_ANS[a.k].forEach(function (q) { ctx.push({ say: q[0], it: q[1], v: q[2] ? { subj: q[2] } : {} }); }); });
  if (ctx.length) { nvHdr("الآن"); ctx.forEach(function (c) { addItem(c.say.replace(/\.$/, ""), function () { nvTalkSend(c.it, c.say, c.v); }, false, "nvg"); }); }
  NV_OPTS.forEach(function (o) {
    if (o.g) { nvHdr(o.g); return; }
    var why = o.dis ? o.dis() : "";
    addItem(o.t + (why ? " (" + why + ")" : ""), function () { if (o.sl) nvTalkSlot(o, 0, {}); else nvTalkSend(o.id, o.say, {}); }, !!why, o.id == "ignore" ? "nvig" : "");
  });
  addItem("إغلاق", nvTalkClose, false, "cancel");
}
// نافذة اختيار الخانة (المكان، الوقت، الغرض، الشخص)؛ آخر خانة تُرسل الكلام فورًا
function nvTalkSlot(o, i, v) {
  var k = o.sl[i], Q = nvSlotList(k);
  setTitle(Q.t); items.innerHTML = "";
  if (!Q.L.length) nvHdr("لا شيء هنا.");
  Q.L.forEach(function (q) {
    addItem(q.lbl || q.n, function () {
      v[k == "tmToday" ? "tm" : k] = q;
      if (i + 1 < o.sl.length) nvTalkSlot(o, i + 1, v); else nvTalkSend(o.id, o.say(v), v);
    });
  });
  addItem("رجوع", function () { if (i > 0) nvTalkSlot(o, i - 1, v); else nvTalkMain(); }, false, "cancel");
}
function nvTalkSend(it, txt, v) {
  nvTalkClose();
  if (!player) return;
  if (it == "ignore") { nvIgnore(); return; }
  NV_ACT = { it: it, v: v || {}, txt: txt, t: performance.now() };
  nvSpeak(player, txt, 0);
}
// الكلام الذي قاله ستيفن للتو بالأزرار: فعل كلامي جاهز لا يحتاج إلى تحليل
function nvActP(txt) {
  var A = NV_ACT; if (!A || A.txt !== txt || performance.now() - A.t > 3000) return null;
  return { raw: txt, n: nvNorm(txt), it: A.it, v: A.v };
}
// التجاهل: لا كلام، لكن من سأل ينتبه
function nvIgnore() {
  var now = absMin();
  nvHearers().forEach(function (S) {
    if (S.ask && now - S.ask.t <= NVD.askMin) {
      S.ask = null; nvRelAdd(S, "ستيفن نجيم", -1, 0, 0, 3, "تجاهلني ستيفن حين سألته.");
      nvLater(900, function () { if (!S.away) nvSay(S, nvPick(["…حسنًا. لا بأس.", "ستيفن؟ ألا تسمعني؟"], absMin()), 0); });
    } else if (now - (S.saidT || -99) < 3) nvRelAdd(S, "ستيفن نجيم", 0, 0, 0, 2, "تجاهلني ستيفن.");
  });
}
var nvTalkB = document.getElementById("nvTalk");
nvTalkB.innerHTML = PXI("talk", 2) + "Talk";
nvTalkB.onclick = nvTalkOpen;

// ---------------------------------------------------------------------
// 19) اللمس: وصف ظاهري، وأشرطة داخلية في وضع المطوّر فقط
// ---------------------------------------------------------------------
var _doTapNV = doTap;
doTap = function (sx, sy) {
  // فحص بلا آثار: hitTest نفسه يلمس الأثاث (يقلب المفاتيح ويُجلس على الكراسي)، فاستدعاؤه هنا ثم في doTap الأصلي كان يكرّر كل لمسة
  var w = toWorld(sx, sy), e = typeof tapEntTight == "function" ? tapEntTight(w.x, w.y) : null;
  if (e && e !== player && NV[e.name]) { nvTapNPC(NV[e.name]); return; }
  return _doTapNV(sx, sy);
};
function nvLook(S) { // ما يراه ستيفن بعينه فقط
  var e = S.e, B = S.b, L = [], J = S.job, id = J ? J.id : "";
  if (e.asleep && e.fuBed) L.push("نائم في سريره" + (e.fuBed.q.cov ? " تحت بطانيته." : "."));
  else if (id == "study" && e.seat) L.push("يجلس إلى مكتبه" + (FUS.lap ? " وعيناه على شاشة حاسوبه القديم." : " ويقرأ في كتبه.") + (FUS.lampA && hxKeyOn("lampA") ? " مصباحه مضاء." : ""));
  else if (e.path) L.push("يمشي" + (J && J.a ? ": " + J.a + "." : "."));
  else L.push(nvAct(S) + ".");
  if (!e.asleep) {
    if (B.sleep < 30) L.push("يتثاءب وعيناه ثقيلتان."); else if (B.energy < 30) L.push("يبدو متعبًا.");
    if (B.stress > 70) L.push("يبدو متوترًا ويهز قدمه.");
    if (B.puzzle > 50) L.push("ملامحه حائرة، كأن شيئًا يشغل باله.");
    if (B.hygiene < 25) L.push("يبدو غير مرتب.");
  }
  if (!SET.dev) L.push("<span style='color:#9aa'>للحديث معه استعمل زر Talk.</span>");
  return L;
}
function nvTapNPC(S) {
  if (SET.dev) { NV_DEV = S; document.getElementById("nvDev").className = "on"; nvDevRender(); return; }
  showInfo(S.name, nvLook(S), S.e.x, S.e.y, 10);
}
function nvBarRow(icon, name, v, bad, txt) {
  var p = Math.max(0, Math.min(100, v)), q = bad ? 100 - p : p, col = q > 60 ? "#6fcf6a" : q > 30 ? "#e8c84a" : "#e85a4a";
  return "<div class='r'><span class='i'>" + (icon ? PXI(icon, 1.6) : "") + "</span><span class='n'>" + name + "</span><span class='b'><i style='width:" + p.toFixed(0) + "%;background:" + col + "'></i></span><span class='v'>" + (txt || Math.round(v)) + "</span></div>";
}
function nvDevRender() {
  var S = NV_DEV, el = document.getElementById("nvDev"); if (!S || !el || !SET.dev) { if (el) el.className = ""; NV_DEV = null; return; }
  var B = S.b, h = "<h4><span>" + nvEsc(S.name) + " · وضع المطوّر</span><button id='nvDevX'>إغلاق</button></h4>";
  var J = S.job;
  h += "<div class='t'>النشاط: " + nvEsc(nvAct(S)) + (J ? " <span style='color:#888'>(" + J.id + " " + (J.i + 1) + "/" + J.s.length + ")</span>" : "") + "</div>";
  h += "<div class='t'>المكان: " + nvEsc(S.away ? "كاليدور" : nvPlaceOf(S.e)) + " · الجدول: " + nvSlotAt(S, absMin()) + "</div>";
  NV_BARS.forEach(function (q) {
    if (q[0] == "g") { h += "<div class='g'>" + q[1] + "</div>"; return; }
    var v = B[q[0]];
    if (q[0] == "bt") h += nvBarRow(q[2], q[1], (v - 34) / 6 * 100, false, v.toFixed(1) + "°");
    else h += nvBarRow(q[2], q[1], v, !!q[3]);
  });
  var R = nvRel(S, "ستيفن نجيم");
  h += "<div class='g'>مع ستيفن</div>" + nvBarRow("heart", "القرب", R.c) + nvBarRow("key", "الثقة", R.t) + nvBarRow("star", "الاحترام", R.r) + nvBarRow("annoy", "الانزعاج", R.a, true);
  h += "<div class='g'>العائلة والأصدقاء</div>";
  Object.keys(S.rel).forEach(function (w) { if (w == "ستيفن نجيم") return; var r = S.rel[w]; h += "<div class='t'>" + nvEsc(nvKin(S, w)) + ": قرب " + Math.round(r.c) + " · ثقة " + Math.round(r.t) + " · احترام " + Math.round(r.r) + " · انزعاج " + Math.round(r.a) + "</div>"; });
  h += "<div class='g'>الإدراك</div><div class='t'>" + PXI("eye", 1.6) + " يرى: " + nvEsc(S.sees.length ? S.sees.map(function (n) { return nvKin(S, n); }).join("، ") : "لا أحد") + "</div>";
  if (S.heard) h += "<div class='t'>" + PXI("talk", 1.2) + " آخر ما سمع (" + nvHM(S.heard.t) + "، وضوح " + Math.round(S.heard.c * 100) + "%): " + nvEsc(S.heard.x || "صوت غير مفهوم") + "</div>";
  var an = S.mem.filter(function (m) { return m.k == "anom"; }).slice(-3).reverse();
  if (an.length) { h += "<div class='g'>ما يستغربه</div>"; an.forEach(function (m) { h += "<div class='m'><b>" + nvHM(m.t) + "</b> " + nvEsc(m.x) + (m.sh ? " <span style='color:#888'>(أخبر ستيفن)</span>" : "") + "</div>"; }); }
  h += "<div class='g'>" + PXI("mem", 1.6) + " الذاكرة (" + S.mem.length + ")</div>";
  S.mem.slice(-8).reverse().forEach(function (m) { h += "<div class='m'><b>" + nvHM(m.t) + "</b> " + nvEsc(m.x) + "</div>"; });
  el.innerHTML = h;
  var x = document.getElementById("nvDevX"); if (x) x.onclick = function () { NV_DEV = null; el.className = ""; };
}

// ---------------------------------------------------------------------
// 20) الحفظ في ملف مستقل (thornfield_npc.json) والتحميل
// ---------------------------------------------------------------------
function nvSaveObj() {
  var o = { v: NV_VER, t: Math.round(absMin()), npc: {}, heard: NV_HEARD };
  Object.keys(NV).forEach(function (k) {
    var S = NV[k], b = {}; Object.keys(S.b).forEach(function (q) { b[q] = Math.round(S.b[q] * 100) / 100; });
    o.npc[k] = { b: b, rel: S.rel, mem: S.mem, seen: S.seen, day: S.day, away: S.away, wk: S.wk, cd: S.cd, lsp: S.lastSawP, lit: S.lit, fm: S.famMiss || 0, uf: S.unfl || 0, ap: S.appt || null };
  });
  return o;
}
function nvSave() {
  var js = JSON.stringify(nvSaveObj());
  try { localStorage.setItem("thornfield_npc", js); } catch (e) {}
  // ملف ذاكرة الشخصيات المستقل (thornfield_npc.json): صغير → داخل الرابط مثل حفظ اللعبة، كبير → Scriptable يسحبه من الصفحة
  var enc = encodeURIComponent(js); window.__NV_OUT = js;
  setTimeout(function () { try { window.location.href = enc.length < 120000 ? "thornnpc://" + enc : "thornnpc://pull"; } catch (e2) {} }, 450);
}
var _saveNV = saveState;
saveState = function () { var r = _saveNV.apply(this, arguments); try { nvSave(); } catch (er) {} return r; };
function nvLoadInto(S, d) {
  if (!d) return;
  if (d.b) Object.keys(S.b).forEach(function (q) { if (typeof d.b[q] == "number") S.b[q] = d.b[q]; });
  if (d.rel) Object.keys(d.rel).forEach(function (w) { var r = d.rel[w]; if (r && typeof r.c == "number") S.rel[w] = { c: r.c, t: r.t, r: r.r, a: r.a }; });
  if (Array.isArray(d.mem)) S.mem = d.mem.filter(function (m) { return m && typeof m.x == "string"; }).slice(-NVD.memMax);
  if (d.seen) S.seen = d.seen; if (d.day) S.day = d.day; if (d.wk) S.wk = d.wk; if (d.cd) S.cd = d.cd; if (d.lit) S.lit = d.lit;
  if (typeof d.lsp == "number") S.lastSawP = d.lsp;
  if (typeof d.fm == "number") S.famMiss = d.fm; if (typeof d.uf == "number") S.unfl = d.uf;
  if (d.ap && typeof d.ap.a == "number") S.appt = d.ap;
  S.away = d.away ? 1 : 0;
}
function nvInit() {
  NV = {}; NV_OWNS = {}; NV_BUB.forEach(function (B) { B.el.remove(); }); NV_BUB = []; NV_Q = [];
  var e = fuNPC(NV_AMIR.name); if (!e) return;
  var S = nvNew(NV_AMIR, e); NV[S.name] = S; NV_OWNS[S.name] = 1;
  var sv = NV_SAVED; if (!sv) { try { var ls = localStorage.getItem("thornfield_npc"); if (ls) sv = JSON.parse(ls); } catch (er) { sv = null; } }
  var now = absMin();
  if (sv && sv.v == NV_VER && sv.npc && sv.npc[S.name]) {
    if (sv.heard) NV_HEARD = sv.heard;
    nvLoadInto(S, sv.npc[S.name]);
    S.t = now;
    var gap = now - (sv.t || now);
    if (gap >= 20 && gap < 4320) { S.t = sv.t; nvSkip(sv.t, gap); }   // ملف الشخصيات أقدم من حفظ اللعبة: يُحاكى الفرق
    else nvPlaceNow(S);
    nvMem(S, "act", "(تحميل الحفظ عند " + nvHM(now) + ")", { s: 0 });
  } else {
    nvPlaceNow(S);
    nvMem(S, "act", "بدأتُ يومي في بيت نجيم.", { s: 0.1 });
  }
}
var _resetNV = reset;
reset = function () { var r = _resetNV.apply(this, arguments); try { nvInit(); } catch (er) { try { console.error(er); } catch (e2) {} } return r; };

// ---------------------------------------------------------------------
// 21) الربط بحلقة اللعبة والرؤية
// ---------------------------------------------------------------------
var _updNV = update;
update = function (dt) { _updNV(dt); if (frozen) return; nvTick(dt); };
var _visNV = visible;
visible = function (e, m) { if (e && e.away) return false; return _visNV(e, m); };
// أداة اختبار (للمطوّر): NV_TEST.say("كيف حالك") — تختبر الفهم والرد دون واجهة
var NV_TEST = { opt: function (it, v) { var S = NV[NV_AMIR.name]; return nvReply(S, { raw: "", n: "", it: it, v: v || {} }); }, S: function () { return NV[NV_AMIR.name]; } };
`;

function patch(html) {
  const reps = [
    ["</style></head>", NPC_CSS + "\n</style></head>"],
    ['<div id="ov"><div id="card">', NPC_HTML + '\n<div id="ov"><div id="card">'],
    ['window.addEventListener("resize", resize);', NPC_JS + '\nwindow.addEventListener("resize", resize);']
  ];
  for (const r of reps) {
    if (html.indexOf(r[0]) < 0) throw new Error("لم أجد هذا الموضع في السكربت الأصلي: " + r[0].slice(0, 50));
    html = html.replace(r[0], function () { return r[1]; });
  }
  return html;
}
module.exports.patch = patch;
module.exports.VERSION = "npc2";
