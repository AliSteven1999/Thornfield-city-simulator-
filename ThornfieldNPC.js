// ======================================================================
// ThornfieldNPC.js — وحدة العائلة الحية (NPC) في ثورنفيلد: كريم وليلى وأمير ونادين نجيم
//
// تُحقن في صفحة المدينة بعد وحدة التصرفات (ThornfieldBehavior.js)، وتعمل بلا إنترنت وبلا ذكاء اصطناعي خارجي.
// نظام واحد مشترك لكل الشخصيات: الجسد والنفس والعلاقات، والإدراك (الرؤية والسمع)، والذاكرة، والمهام خطوة بخطوة.
// يختلف كل واحد بجدوله وشخصيته وصوته فقط (البيانات في NV_DEFS، لا داخل المنطق)، والشخصيات من اللوربوك دون تعديله.
//
//   • الروتين: المنبه والاستيقاظ، الصلوات الخمس بالوضوء والسجادة الحقيقية (وجماعة في البيت يؤمها كريم)،
//     الفطور والغداء والعشاء يطبخها أحدهم بمكونات حقيقية من الثلاجة والمخزن على الموقد، وكل واحد على كرسيه
//     في المائدة، والغسيل والنشر والطي، والاستحمام والحمام بمزلاجه، والتلفاز والشاي والخياطة والرسم والدراسة،
//     وعربة الفلافل، والجامعة والمدرسة، والنوم كل واحد في سريره.
//   • الأغراض: كل غرض يُستعمل من مكانه الحقيقي ويعود إليه؛ ما ينفد يُكتب على ورقة على الثلاجة، ثم يُشترى من السوق.
//   • الملابس: يبدلون ملابسهم من خزائنهم بحسب الوقت والفصل والطقس (البيت، الخروج، النوم، المدرسة).
//   • الكلام: زر Talk يفتح نافذة (تُوقف اللعبة) فيها التحية والأدب دائمًا، ومجموعات كلام كثيرة، وأزرار خضراء
//     لأجوبة ما يسألونه، ومقترحات بحسب ما يجري. الصيغة تتغير بحسب المخاطَب (أبي، أمي، أمير، نادين، الجميع).
//   • الحوارات العائلية بينهم بحسب الموضوع والطقس والفصل والوقت، وبنك أسطر لكل شخصية يتبدل بحسب حالها.
//   • الاستغراب: تكرار الكلام، اللحاق من غرفة إلى غرفة، دخول الحمام عليهم، «أهلًا» ونحن معًا، أخذ أغراضهم.
//   • الحفظ: ملف مستقل thornfield_npc.json (بجانب ملف الحفظ). وتمرير الوقت يُحاكى ثم يوضع كل واحد في مكانه.
//   • أشرطتهم الداخلية لا تظهر عند لمسهم إلا في وضع المطوّر.
//
// التحميل: Thornfield_city_simulator.js يقرأ هذا الملف من نسخة المشغّل على الجهاز ويستدعي patch(html).
// ======================================================================

const NPC_CSS = `#nvTalk{position:fixed;left:12px;top:calc(env(safe-area-inset-top,0px) + 104px);z-index:11;padding:8px 14px;border:0;border-radius:12px;background:#c8d8f0;color:#111;font-size:13px;font-weight:bold;display:flex;align-items:center;gap:6px}
#log{top:calc(env(safe-area-inset-top,0px) + 148px)}
.it.nvg{background:#3f7a4f;color:#fff;font-weight:bold}
.it.nvs{background:#3d5a80;color:#fff}
.it.nvig{background:#2c3040;color:#bbb}
.nvh{margin:12px 2px 0;color:#A9D6B4;font-size:12px;font-weight:bold}
.nvsub{margin:0 2px 4px;color:#c8d8f0;font-size:12px;text-align:center}
.nvq{margin:12px 2px 0;color:#e7d9a8;font-size:12px;line-height:1.45}
.nvto{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:6px 0 2px}
.nvto button{border:0;border-radius:14px;padding:6px 12px;background:#343a50;color:#fff;font-size:13px}
.nvto button.on{background:#A9D6B4;color:#111;font-weight:bold}
.nvgr{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
.nvgr .it{flex:1 1 calc(50% - 6px);width:auto;min-width:0;margin:0;padding:9px 6px;font-size:13px;line-height:1.3}
.nvgr.c1 .it{flex-basis:100%}
.nvgr.c3 .it{flex-basis:calc(33.3% - 6px)}
.it.nvgh{position:relative;margin-top:8px;background:#2c3348;color:#c8d8f0;font-weight:bold;text-align:right;padding-left:30px}
.it.nvgh::after{content:"";position:absolute;left:14px;top:50%;width:7px;height:7px;margin-top:-6px;border-right:2px solid #c8d8f0;border-bottom:2px solid #c8d8f0;transform:rotate(45deg)}
.it.nvgh.on::after{margin-top:-2px;transform:rotate(-135deg)}
#nvBub{position:fixed;left:0;top:0;width:0;height:0;z-index:8;pointer-events:none}
.nvb{position:absolute;transform:translate(-50%,-100%);margin-top:-4px;width:max-content;max-width:200px;min-width:24px;padding:4px 8px 5px;background:#f4ecd0;color:#1c1a22;font-size:12px;line-height:1.45;direction:rtl;text-align:right;white-space:pre-wrap;word-break:break-word;box-shadow:0 -2px 0 0 #1c1a22,0 2px 0 0 #1c1a22,-2px 0 0 0 #1c1a22,2px 0 0 0 #1c1a22,0 4px 0 0 rgba(0,0,0,.25)}
.nvb::after{content:"";position:absolute;left:calc(50% - 3px);top:100%;width:6px;height:2px;margin-top:2px;background:#1c1a22;box-shadow:0 2px 0 0 #1c1a22,0 4px 0 -1px #1c1a22,0 -2px 0 0 #f4ecd0}
.nvb.pl{background:#dcecf8}
.nvb.pl::after{box-shadow:0 2px 0 0 #1c1a22,0 4px 0 -1px #1c1a22,0 -2px 0 0 #dcecf8}
.nvb.th{padding:3px 4px;min-width:0;background:#2a2836}
.nvb.th::after{box-shadow:0 2px 0 0 #1c1a22,0 4px 0 -1px #1c1a22,0 -2px 0 0 #2a2836}
.nvb .pxi{display:block}
.nvb.old::after{display:none}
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

const NPC_JS = String.raw`/* ===== ThornfieldNPC (npc3): العائلة الحية — نظام واحد مشترك لكل الشخصيات ===== */
var NV_VER = 2;
var NV_SAVED = __NPCSAVED__;
var NV_OWNS = {};    // الشخصيات التي تتولاها هذه الوحدة (منطق التصرفات القديم يتوقف عنها)
var NV = {};         // حالة كل شخصية حية بالاسم
var NV_HEARD = {};   // ما سمعه بقية السكان (ذاكرة خفيفة لهم حتى تُبنى عقولهم)
var NV_SKIP_AT = -1, NV_ACC = 0, NV_PER = 0, NV_DEVT = 0, NV_DEV = null, NV_BUB = [], NV_Q = [];
var NV_BATH = "";    // اسم من يشغل الحمام الأرضي من الشخصيات الآن (ستيفن يُعرف من hm9In)
var NV_TO = "";      // من يخاطبه ستيفن في نافذة Talk ("" = كل من يسمع)
var NV_CONV = null;  // حوار عائلي جارٍ بين الشخصيات الآن
var NV_STC = {};     // نقاط الوقوف المحسوبة قرب كل قطعة أثاث

// ---------------------------------------------------------------------
// 1) البيانات القابلة للضبط (كل الأرقام هنا، لا داخل المنطق)
// ---------------------------------------------------------------------
var NVD = {
  hear: { talk: 105, loud: 150, shout: 200, under: 0.35, notice: 0.1, wall: 0.35, door: 0.55, floor: 0.2, inout: 0.15 },
  view: { inR: 150, dark: 0.35, outDay: 280, outNight: 110, cone: 0.57, near: 14 },   // cone: جيب تمام نصف زاوية الرؤية (~110°)
  stillMin: 45,      // دقائق لعبة بلا حراك حتى يستغرب
  askMin: 9,         // دقائق لعبة يبقى فيها سؤال الشخصية قائمًا (وأزرار جوابه الخضراء ظاهرة)
  followMax: 90, holdMin: 10, sitMin: 30, lieMin: 25, outMin: 20,   // مدد طلبات ستيفن بدقائق اللعبة
  handR: 22,         // أقصى مسافة لتسليم غرض من يد إلى يد
  memMax: 160, heardMax: 12,
  rate: { hunger: 100 / (16 * 60), thirst: 100 / (10 * 60), sleep: 100 / (20 * 60), bladder: 100 / (6 * 60), energy: 100 / (22 * 60),
          hygiene: 100 / (40 * 60), social: 100 / (30 * 60), puzzle: 100 / (72 * 60), annoy: 1 / 30 },
  // مفاتيح الأنوار لكل غرفة (FUS) — النور حقيقي: مفتاح على الجدار + كهرباء
  light: { bro: ["ceil", "lampA"], kitchen: ["ktL"], gbath: ["gbL"], hall: ["hlL"], living: ["lvL", "lvLamp"], nadine: ["ndCeil", "ndLamp", "ndNight"], corr1: ["c1L"], parents: ["prL", "prLampK"] },
  // مفتاح الجدار لكل نور غرفة (قطعة الأثاث التي تُلمس)
  sw: { ceil: "switch", ktL: "ktSwitch", gbL: "gbSwitch", hlL: "hlSwitch", lvL: "lvSwitch", ndCeil: "ndSwitch", c1L: "c1Switch", prL: "prSwitch" },
  roomL: { bro: "ceil", kitchen: "ktL", gbath: "gbL", hall: "hlL", living: "lvL", nadine: "ndCeil", corr1: "c1L", parents: "prL" },
  room: { bro: "غرفة ستيفن وأمير", kitchen: "المطبخ", gbath: "الحمام", hall: "الممر السفلي", living: "غرفة المعيشة", nadine: "غرفة نادين", corr1: "الممر العلوي", parents: "غرفة الوالدين" },
  conv: { gap: 10, near: 48, turnMs: 2600 },      // الحوارات العائلية: أقل فاصل بدقائق اللعبة، والمسافة، وزمن الدور الحقيقي
  odd: { repN: 3, repWin: 8, follow: 7, followR: 30, hiWin: 25 },   // الغرابة: التكرار، اللحاق، أهلًا ونحن معًا
  shopMin: 4         // عدد الأسطر في قائمة المشتريات التي تكفي لرحلة تسوق
};
// أماكن مشتركة داخل بيت نجيم (ش4): إحداثيات نسبة لزاوية البيت (وحدة عالم، الخانة = 10)
var NV_SP = {
  wc: { f: 0, x: 26.6, y: 115 }, wcSeat: { f: 0, x: 26.6, y: 109.5 }, sink: { f: 0, x: 35.4, y: 112 }, shower: { f: 0, x: 15.9, y: 110 }, shRail: { f: 0, x: 54.6, y: 104.8 },
  bSw: { f: 0, x: 52, y: 114 }, bOut: { f: 0, x: 78, y: 115 }, washer: { f: 0, x: 44.4, y: 112 }, dryer: { f: 0, x: 52.4, y: 112 }, hamper: { f: 0, x: 74, y: 112 },
  ndDoor: { f: 1, x: 84, y: 125 }, prDoor: { f: 1, x: 85, y: 134 },
  fridge: { f: 0, x: 85, y: 24 }, ksink: { f: 0, x: 96, y: 24 }, stove: { f: 0, x: 108.6, y: 24 }, kcount: { f: 0, x: 120, y: 24 }, kcnr: { f: 0, x: 133, y: 24 },
  keast: { f: 0, x: 138, y: 30 }, pantry: { f: 0, x: 137, y: 63 }, kch: { f: 0, x: 94.5, y: 48 }, kSw: { f: 0, x: 100, y: 84 }, kTrash: { f: 0, x: 140, y: 74 },
  lvMid: { f: 0, x: 72, y: 160 }, lvTea: { f: 0, x: 50, y: 182 }, lvTV: { f: 0, x: 35, y: 152 }, lvCoat: { f: 0, x: 138, y: 196 }, lvShoes: { f: 0, x: 140, y: 175 },
  hall: { f: 0, x: 96, y: 100 }, door: { f: 0, x: 112, y: 212 },
  line: { f: 0, x: 34, y: 45 }
};
// ---------------------------------------------------------------------
// 2) الشخصيات — من اللوربوك فقط (ما لم يذكره اللوربوك مكتوب في README كافتراض)
// ---------------------------------------------------------------------
//  rel: [قرب، ثقة، احترام، انزعاج] · tr: سمات الصوت (0..1): دفء، دعابة، كلام، قلق، تدين، نظام، فضول
var NV_DEFS = {};
NV_DEFS["أمير نجيم"] = {
  name: "أمير نجيم", short: "أمير", home: "s4", room: "bro", sx: "m", age: 18, voice: "amir",
  kin: { "ستيفن نجيم": "ستيفن", "كريم نجيم": "أبي", "ليلى نجيم": "أمي", "نادين نجيم": "نادين", "أنسلم": "أنسلم", "باو تران": "باو" },
  call: { "ستيفن نجيم": "ستيفن", "كريم نجيم": "أبي", "ليلى نجيم": "أمي", "نادين نجيم": "نادين" },
  fem: { "ليلى نجيم": 1, "نادين نجيم": 1 },
  family: ["كريم نجيم", "ليلى نجيم", "نادين نجيم"],
  rel: { "ستيفن نجيم": [74, 58, 66, 8], "كريم نجيم": [55, 40, 72, 20], "ليلى نجيم": [72, 55, 75, 5], "نادين نجيم": [64, 55, 50, 10], "أنسلم": [82, 75, 80, 0], "باو تران": [78, 72, 70, 0] },
  base: { mood: 58, stress: 38 }, tr: { warm: 0.45, fun: 0.25, talk: 0.3, worry: 0.55, pious: 0.35, tidy: 0.7, cur: 0.85 },
  bed: "bedA", seat: "ktCh2", desk: "chairA", mat: "am_prayer#1", matHome: ["ward", 5], ward: "ward", wardS: [2, 3], loofah: "ليفة أمير",
  bag: "am_bag#1",
  bridgeP: 0.45, bridgeAt: 1230, bridgeEnd: 1270,
  sp: { bedSide: { f: 1, x: 138, y: 81 }, sw: { f: 1, x: 98, y: 82 }, hang: { f: 1, x: 106, y: 81 }, desk: { f: 1, x: 99, y: 55 }, room: { f: 1, x: 118, y: 62 }, shelf: { f: 1, x: 137, y: 81 }, ward: { f: 1, x: 136, y: 50 } },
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
NV_DEFS["كريم نجيم"] = {
  name: "كريم نجيم", short: "كريم", home: "s4", room: "parents", sx: "m", age: 45, voice: "karim",
  kin: { "ستيفن نجيم": "ستيفن", "ليلى نجيم": "ليلى", "أمير نجيم": "أمير", "نادين نجيم": "نادين", "اوليفر هيل": "أوليفر", "برنارد سوتر": "برنارد", "ديميتري كوفاك": "ديميتري" },
  call: { "ستيفن نجيم": "يا بني", "ليلى نجيم": "يا أم أمير", "أمير نجيم": "يا أمير", "نادين نجيم": "يا ابنتي" },
  fem: { "ليلى نجيم": 1, "نادين نجيم": 1 },
  family: ["ليلى نجيم", "أمير نجيم", "نادين نجيم"],
  rel: { "ستيفن نجيم": [72, 60, 55, 8], "ليلى نجيم": [88, 85, 85, 4], "أمير نجيم": [70, 55, 60, 14], "نادين نجيم": [86, 75, 60, 3], "اوليفر هيل": [90, 85, 80, 0], "برنارد سوتر": [60, 55, 60, 0], "ديميتري كوفاك": [62, 58, 62, 0] },
  base: { mood: 66, stress: 40 }, tr: { warm: 0.9, fun: 0.9, talk: 0.8, worry: 0.6, pious: 0.95, tidy: 0.45, cur: 0.4 },
  bed: "prBed", seat: "ktCh5", arm: "prArm", mat: "pr_rugK#1", matHome: ["prSide", 0], ward: "prWard", wardS: [0, 4], loofah: "ليفة كريم",
  sp: { bedSide: { f: 1, x: 30, y: 176 }, room: { f: 1, x: 60, y: 196 }, ns: { f: 1, x: 27.6, y: 160 }, ward: { f: 1, x: 100, y: 206 }, arm: { f: 1, x: 22, y: 206 } }
};
NV_DEFS["ليلى نجيم"] = {
  name: "ليلى نجيم", short: "ليلى", home: "s4", room: "parents", sx: "f", age: 42, voice: "layla",
  kin: { "ستيفن نجيم": "ستيفن", "كريم نجيم": "كريم", "أمير نجيم": "أمير", "نادين نجيم": "نادين", "إيلينا كوفاك": "إيلينا", "أيكو ياماموتو": "أيكو", "فونمي أديبايو": "فونمي" },
  call: { "ستيفن نجيم": "يا حبيبي", "كريم نجيم": "يا أبا أمير", "أمير نجيم": "يا حبيبي", "نادين نجيم": "يا حبيبتي" },
  fem: { "نادين نجيم": 1, "إيلينا كوفاك": 1, "أيكو ياماموتو": 1, "فونمي أديبايو": 1 },
  family: ["كريم نجيم", "أمير نجيم", "نادين نجيم"],
  rel: { "ستيفن نجيم": [86, 64, 62, 4], "كريم نجيم": [86, 82, 84, 6], "أمير نجيم": [82, 66, 70, 6], "نادين نجيم": [90, 74, 62, 4], "إيلينا كوفاك": [90, 85, 80, 0], "أيكو ياماموتو": [88, 84, 80, 0], "فونمي أديبايو": [62, 55, 64, 0] },
  base: { mood: 64, stress: 42 }, tr: { warm: 0.95, fun: 0.4, talk: 0.7, worry: 0.75, pious: 1, tidy: 0.92, cur: 0.5 },
  bed: "prBed", seat: "ktCh3", sew: "prSewCh", van: "prStool", mat: "pr_rugL#1", matHome: ["prSide", 0], isdal: "pr_isdal#1", ward: "prWard", wardS: [1, 2, 5], loofah: "ليفة ليلى",
  sp: { bedSide: { f: 1, x: 54, y: 176 }, room: { f: 1, x: 66, y: 190 }, ns: { f: 1, x: 52, y: 160 }, ward: { f: 1, x: 112, y: 206 }, sew: { f: 1, x: 129, y: 203 }, van: { f: 1, x: 86, y: 193 }, chest: { f: 1, x: 106, y: 161 } }
};
NV_DEFS["نادين نجيم"] = {
  name: "نادين نجيم", short: "نادين", home: "s4", room: "nadine", sx: "f", age: 13, voice: "nadine",
  kin: { "ستيفن نجيم": "ستيفن", "كريم نجيم": "أبي", "ليلى نجيم": "أمي", "أمير نجيم": "أمير", "ليا": "ليا" },
  call: { "ستيفن نجيم": "ستيفن", "كريم نجيم": "أبي", "ليلى نجيم": "أمي", "أمير نجيم": "أمير" },
  fem: { "ليلى نجيم": 1, "ليا": 1 },
  family: ["كريم نجيم", "ليلى نجيم", "أمير نجيم"],
  rel: { "ستيفن نجيم": [80, 70, 58, 6], "كريم نجيم": [88, 72, 70, 4], "ليلى نجيم": [90, 76, 72, 6], "أمير نجيم": [70, 60, 66, 8], "ليا": [95, 90, 80, 0] },
  base: { mood: 70, stress: 26 }, tr: { warm: 0.85, fun: 0.8, talk: 0.95, worry: 0.3, pious: 0.35, tidy: 0.4, cur: 0.95 },
  bed: "ndBed", seat: "ktCh4", desk: "ndChair", mat: "lv_rugN#1", matHome: ["lvTV", 1], ward: "ndWard", wardS: [0, 1, 2], loofah: "ليفة نادين", bag: "nd_bag#1",
  sp: { bedSide: { f: 1, x: 19, y: 113 }, room: { f: 1, x: 40, y: 125 }, desk: { f: 1, x: 58, y: 112 }, ward: { f: 1, x: 37, y: 112 }, hook: { f: 1, x: 64, y: 124 } }
};
var NV_ORDER = ["كريم نجيم", "ليلى نجيم", "أمير نجيم", "نادين نجيم"];
// أسماء الأشرطة في لوحة المطوّر
var NV_BARS = [
  ["g", "الجسد"], ["energy", "الطاقة", "energy"], ["hunger", "الشبع", "hunger"], ["thirst", "الارتواء", "thirst"], ["sleep", "النعاس", "sleep"],
  ["bladder", "المثانة", "bladder"], ["hygiene", "النظافة", "shower"], ["blood", "الدم", "blood"], ["bt", "الحرارة", "temp"], ["pain", "الألم", "injury", 1],
  ["g", "النفس"], ["mood", "المزاج", "mood"], ["stress", "التوتر", "stress", 1], ["social", "الأُنس", "social"], ["puzzle", "الحيرة", "puzzle", 1], ["faith", "السكينة", "star"]
];


// ---------------------------------------------------------------------
// 3) أدوات عامة + التقويم + أوقات الصلاة من شروق الفصل وغروبه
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
function nvSnd(k, e, o) { if (!player || !e || (NV_SKIPPING)) return; if (bAt(e.x, e.y) !== bAt(player.x, player.y)) return; var d = Math.hypot(e.x - player.x, e.y - player.y); if (d < 70 && ((e.floor || 0) == (player.floor || 0) || d < 30)) try { fuSnd(k, o); } catch (er) {} }
var NV_SKIPPING = 0;
function nvFem(S, name) { return !!((S && S.P.fem[name]) || (NV_DEFS[name] && NV_DEFS[name].sx == "f") || (typeof NPC_LOOK != "undefined" && NPC_LOOK[name] && NPC_LOOK[name].sx == "f")); }
function nvKin(S, name) { if (name === "player" || (typeof player != "undefined" && name === player) || name === "Player") name = "ستيفن نجيم"; else if (name && typeof name == "object") name = name.name; return (S && S.P.kin[name]) || (name == "ستيفن نجيم" ? "ستيفن" : String(name || "").split(" ")[0]); }
function nvVoc(S, name) { if (name === "player" || (typeof player != "undefined" && name === player) || name === "Player") name = "ستيفن نجيم"; return (S && S.P.call && S.P.call[name]) || nvKin(S, name); }
function nvPlaceOf(e) {
  var b = bAt(e.x, e.y); if (!b) return typeof rgAt == "function" && rgAt(e) ? "المشتل" : "الشارع"; if (b.id == "g2" && (e.floor || 0) == 1) return "بيت روزاليند";
  if (b.id == "s4") { var k = hmRoomK(e); return NVD.room[k] || b.n; }
  return b.n;
}
function nvLit(e) { var L = NVD.light[hmRoomK(e)] || []; for (var i = 0; i < L.length; i++) if (FUS[L[i]] && hxKeyOn(L[i])) return true; return false; }
function nvDark(e) { var b = bAt(e.x, e.y); return b ? (nightAmt() > 0.45 || dyDim(e)) && !nvLit(e) : nightAmt() > 0.6; } // وغرفة بلا نافذة مظلمة نهارًا أيضًا
function nvRoomDim(rk) { // هل غرفة البيت هذه تحتاج مصباحًا الآن؟ (ليلًا، أو لا يصلها ضوء النهار)
  if (nightAmt() > 0.35) return true; var b = BID.s4, P = NVD.dimP || (NVD.dimP = {}), f, i, q; if (!b) return false;
  if (!P[rk]) for (f = 0; f < b.fl && !P[rk]; f++) for (i = 0; i < b.w * b.h; i++) { q = { x: b.x + (i % b.w + 0.5) * CS, y: b.y + (Math.floor(i / b.w) + 0.5) * CS, floor: f }; if (b.ri[f][i] >= 0 && hmRoomK(q) == rk) { P[rk] = q; break; } }
  return !!P[rk] && dyDim(P[rk]);
}
function nvInRoom(e, k) { return !e.away && bAt(e.x, e.y) === BID.s4 && hmRoomK(e) == k; }
function nvD0(a) { return Math.floor(a / 1440 + 1e-7) * 1440; }
function nvDow(a) { return dowOf(Math.floor(a / 1440 + 1e-7)); }   // 0 الأحد … 5 الجمعة، 6 السبت
function nvSchool(a) { return nvDow(a) <= 4; }                       // الدراسة من الأحد إلى الخميس
var NV_DAYN = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
// أوقات الصلاة (دقيقة من اليوم) محسوبة من شروق الفصل وغروبه في SUN — تقريب ثابت لكل فصل
var NV_PRN = { fajr: "الفجر", dhuhr: "الظهر", asr: "العصر", maghrib: "المغرب", isha: "العشاء" };
var NV_PRK = ["fajr", "dhuhr", "asr", "maghrib", "isha"];
var NV_RAK = { fajr: 2, dhuhr: 4, asr: 4, maghrib: 3, isha: 4 };
function nvPrayT(k, sea) {
  var s = SUN[sea == null ? season : sea], r = s[0] * 60, st = s[1] * 60, noon = (r + st) / 2;
  return Math.round({ fajr: r - 80, dhuhr: noon + 8, asr: noon + (st - noon) * 0.5 + 22, maghrib: st + 4, isha: st + 85, rise: r }[k]);
}
// أي صلاة وقتها الآن (وإلى متى)
function nvPrayNow(a) {
  var tm = nvTm(a), f = nvPrayT("fajr"), r = nvPrayT("rise"), d = nvPrayT("dhuhr"), s = nvPrayT("asr"), m = nvPrayT("maghrib"), i = nvPrayT("isha");
  if (tm >= f && tm < r) return { k: "fajr", a: f, b: r };
  if (tm >= d && tm < s) return { k: "dhuhr", a: d, b: s };
  if (tm >= s && tm < m) return { k: "asr", a: s, b: m };
  if (tm >= m && tm < i) return { k: "maghrib", a: m, b: i };
  if (tm >= i) return { k: "isha", a: i, b: 1440 };
  return null;   // بين الشروق والظهر، أو بعد منتصف الليل: لا صلاة حاضرة
}
// الطقس بكلمات بسيطة يفهمها الكلام اليومي
function nvWx() {
  // الطقس كما يُرى: المطر يبدأ خفيفًا ويشتد، فلا يُعد مطرًا حتى ينزل فعلًا (wxInt)، وقبل ذلك هو غيم
  var I = WX.ev ? wxInt() : 0, id = WX.ev && I > 0.3 ? WX.ev.id : "", T = Math.round(tempOut()), oc = wxOC() > 0.4 || (WX.ev && WXDEF[WX.ev.id] && WXDEF[WX.ev.id].oc && !id);
  return { id: id, T: T, rain: /drizzle|thunder|hail/.test(id), snow: /snow|blizzard/.test(id), storm: /blizzard|dust|thunder|gale/.test(id), wind: /breeze|gale/.test(id),
    fog: id == "fog", hot: T >= 30 || id == "sun" || id == "haze", cold: T <= 6, oc: oc, sea: season, n: id && WXDEF[id] ? WXDEF[id].n : (oc ? "جو غائم" : "جو صافٍ") };
}


// ---------------------------------------------------------------------
// 4) الحالة: إنشاء، يوم جديد، ذاكرة، علاقات
// ---------------------------------------------------------------------
function nvNew(P, e) {
  var S = { P: P, e: e, name: P.name,
    b: { energy: 82, hunger: 72, thirst: 76, sleep: 78, bladder: 82, hygiene: 86, blood: 100, bt: 36.8, pain: 0, mood: P.base.mood, stress: P.base.stress, social: 60, puzzle: 0, faith: 70 },
    rel: {}, mem: [], seen: {}, day: null, away: 0, job: null, wk: null, ask: null, cd: {}, t: absMin(), sees: [], heard: null, lastSawP: -1, lit: {},
    wear: {}, odd: { rep: [], fol: 0, folT: 0, hiT: -999, withT: -999, bath: 0 }, said: {}, conv: 0 };
  Object.keys(P.rel).forEach(function (k) { var r = P.rel[k]; S.rel[k] = { c: r[0], t: r[1], r: r[2], a: r[3] }; });
  nvDayAt(S, nvD0(absMin()));
  return S;
}
function nvDayAt(S, d0) {
  d0 = Math.round(d0 / 1440) * 1440;
  if (!S.day || S.day.d != d0) { S.day = { d: d0, chk: {}, n: 0, done: {}, pr: {} }; S.plan = null; }
  if (!S.plan || S.plan.d != d0) S.plan = { d: d0, L: nvMakePlan(S, d0) };
  return S.day;
}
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
var NV_ST = "ستيفن نجيم";

// ---------------------------------------------------------------------
// 5) الجسد والنفس: تغيّر الأشرطة مع دقائق اللعبة
// ---------------------------------------------------------------------
function nvNeeds(S, m, ctx) {
  if (!(m > 0)) return;
  var B = S.b, R = NVD.rate, sl = !!ctx.sleep, e = S.e, P = S.P;
  B.hunger = nvC(B.hunger - R.hunger * m * (sl ? 0.45 : 1) * (P.age < 16 ? 1.1 : 1));
  B.thirst = nvC(B.thirst - R.thirst * m * (sl ? 0.3 : 1) * (ctx.hot ? 1.4 : 1));
  B.bladder = nvC(B.bladder - R.bladder * m * (sl ? 0.4 : 1));
  B.hygiene = nvC(B.hygiene - R.hygiene * m * (ctx.walk ? 1.4 : 1) * (ctx.work ? 1.8 : 1) * (ctx.hot ? 1.3 : 1));
  if (sl) { B.sleep = nvC(B.sleep + m * 100 / (7.5 * 60)); B.energy = nvC(B.energy + m * 0.4); }
  else { B.sleep = nvC(B.sleep - R.sleep * m); B.energy = nvC(B.energy - R.energy * m * (ctx.walk ? 1.6 : 1) * (ctx.work ? 1.5 : 1)); }
  if (!ctx.away) B.social = nvC(B.social - R.social * m * (sl ? 0.2 : 1)); else B.social = nvC(B.social + m * 0.04);
  B.puzzle = nvC(B.puzzle - R.puzzle * m);
  B.faith = nvC(B.faith - m * (P.tr.pious * 100 / (20 * 60)) * (sl ? 0.2 : 1));
  // المزاج والتوتر ينجذبان نحو هدف يتحدد بالحاجات
  var tg = P.base.mood - (B.hunger < 30 ? 12 : 0) - (B.thirst < 30 ? 10 : 0) - (B.sleep < 30 ? 12 : 0) - (B.bladder < 20 ? 8 : 0) - (B.hygiene < 30 ? 6 : 0) - (B.social < 25 ? 6 : 0) - (B.puzzle > 60 ? 6 : 0) - (B.faith < 30 && P.tr.pious > 0.7 ? 8 : 0) + (B.faith > 80 && P.tr.pious > 0.7 ? 4 : 0);
  var ts = P.base.stress + (B.sleep < 30 ? 10 : 0) + (B.puzzle > 50 ? 8 : 0) + (ctx.study ? 6 : 0) + (ctx.work ? 5 : 0) - (sl ? 8 : 0) - (B.faith > 80 && P.tr.pious > 0.7 ? 6 : 0);
  var k = Math.min(1, m / 120); B.mood = nvC(B.mood + (tg - B.mood) * k); B.stress = nvC(B.stress + (ts - B.stress) * k);
  // حرارة الجسم: تقترب من 37 بالداخل، وتتأثر بالبرد أو الحر الشديد بالخارج
  var env = 21; try { env = e && !e.away ? tempAt(e.x, e.y) : 21; } catch (er) {}
  var warm = nvWarm(S), tb = 36.8 + (env + warm < 5 ? -0.5 : env + warm < 10 ? -0.2 : env > 33 ? 0.4 : 0) + (sl ? -0.2 : 0);
  B.bt = Math.round((B.bt + (tb - B.bt) * Math.min(1, m / 60)) * 100) / 100;
  Object.keys(S.rel).forEach(function (w) { var r = S.rel[w]; if (r.a > 0) r.a = nvC(r.a - R.annoy * m); });
}
function nvCtx(S) { var e = S.e, J = S.job; return { sleep: !!(e.asleep && e.fuBed), walk: !!e.path, away: !!S.away, study: !!(J && J.id == "study"), work: !!(S.away && S.awayK == "work"), hot: nvWxCache().hot }; }
var NV_WXC = null;
function nvWxCache() { var k = Math.floor(absMin()); if (!NV_WXC || NV_WXC.k != k) { NV_WXC = nvWx(); NV_WXC.k = k; } return NV_WXC; }

// ---------------------------------------------------------------------
// 6) جدول اليوم: كتل زمنية لكل شخصية (تُبنى مرة كل يوم من اللوربوك + الفصل + اليوم)
//    الكتلة: { k, a, b (دقائق مطلقة), live(S,B) → مهمة، sim(S,B,t,ev) → أثرها عند تمرير الوقت، ok(S,B,t) → شرط، away }
// ---------------------------------------------------------------------
function nvBlk(k, a, b, o) { var B = { k: k, a: a, b: b }; if (o) for (var q in o) B[q] = o[q]; return B; }
function nvMakePlan(S, d0) { var f = NV_PLANS[S.P.voice]; var L = []; try { L = f ? f(S, d0) : []; } catch (er) { try { console.error(er); } catch (e2) {} } L.sort(function (x, y) { return x.a - y.a; }); return L; }
function nvPlanL(S) { if (!S.plan || S.plan.d != nvD0(absMin())) nvDayAt(S, nvD0(absMin())); return S.plan.L; }
// الكتلة التي يجب أن تعمل الآن (أول كتلة لم تنتهِ ووقتها حاضر وشرطها صحيح)
function nvBlockAt(S, t, all) {
  var L = nvPlanL(S), D = S.day, out = null;
  for (var i = 0; i < L.length; i++) {
    var B = L[i]; if (t < B.a || t >= B.b) continue;
    if (!all && D.done[B.k]) continue;
    if (B.ok && !B.ok(S, B, t)) continue;
    if (!out || (B.pri || 0) > (out.pri || 0)) out = B;
  }
  return out;
}
function nvBlockDone(S, k) { S.day.done[k] = 1; }
// اسم الجدول الحالي للوحة المطوّر
function nvSlotName(S) { var B = nvBlockAt(S, absMin(), 1); return B ? B.k : "حر"; }


// ---------------------------------------------------------------------
// 7) الأماكن: نقاط ثابتة، ونقطة وقوف محسوبة قرب أي قطعة أثاث، والمباني والمعالم
//    نظام واحد لكل الشخصيات: "fu:<قطعة>" يعني «قف أمام هذه القطعة»، و"b:<مبنى>" يعني «ادخل هذا المبنى»
// ---------------------------------------------------------------------
// نقطة خارج جدران البيت (الفناء الخلفي وحبل الغسيل) ليست داخل المبنى: يُمشى إليها من الباب ثم في الهواء الطلق
function nvAbs(p) { var b = BID.s4, x = b.x + p.x, y = b.y + p.y, inB = bAt(x, y) === b; return { b: inB ? b : null, f: inB ? p.f || 0 : 0, x: x, y: y }; }
function nvCellCh(b, f, x, y) { var c = Math.floor((x - b.x) / CS), r = Math.floor((y - b.y) / CS), row = b.maps[f] && b.maps[f][r]; return row ? row.charAt(c) : "#"; }
function nvOkAt(b, f, x, y) {
  if (!b) return bhOutOK(Math.floor(x / CS), Math.floor(y / CS));
  if (bAt(x, y) !== b) return false;
  var ch = nvCellCh(b, f, x, y); return (ch == "." || ch == "S") && !fuBlockAt(x, y, f);
}
var NV_OPP = { S: "N", N: "S", E: "W", W: "E" };
// المصابيح التي لا قطعة لها باسمها: زرها على قطعة أخرى
var NV_LAMPFU = { lampA: "desk", ndLamp: "ndDesk", ndNight: "ndNight", prLampK: "prNsK" };
// أين يقف من يريد أن يستعمل هذه القطعة (يُحسب مرة ويُحفظ ما دامت القطعة في مكانها)
function nvStandBy(id) {
  var o = FUID[id]; if (!o) return null;
  var key = o.b + "|" + o.f + "|" + o.x + "|" + o.y, c = NV_STC[id];
  if (c && c.k == key) return c.T;
  var b = BID[o.b] || BID.s4, f = o.f || 0, x0 = b.x + o.x, y0 = b.y + o.y, cx = x0 + o.w / 2, cy = y0 + o.d / 2;
  var rk = b === BID.s4 ? hmRoomK({ x: cx, y: cy, floor: f }) : "", best = null, bs = 1e9;
  var sides = o.wall ? [NV_OPP[o.wall] || "S"] : (o.face ? [o.face].concat(["S", "N", "E", "W"].filter(function (q) { return q != o.face; })) : ["S", "N", "E", "W"]);
  sides.forEach(function (sd, si) {
    [0.5, 0.32, 0.68, 0.14, 0.86].forEach(function (t, ti) {
      [2.4, 3.4, 4.6, 6, 7.6].forEach(function (d, di) {
        var x, y;
        if (sd == "S") { x = x0 + o.w * t; y = y0 + o.d + d; } else if (sd == "N") { x = x0 + o.w * t; y = y0 - d; }
        else if (sd == "E") { x = x0 + o.w + d; y = y0 + o.d * t; } else { x = x0 - d; y = y0 + o.d * t; }
        if (!nvOkAt(b, f, x, y)) return;
        var sc = di * 2 + ti * 1.1 + si * 0.6 + (rk && !o.wall && hmRoomK({ x: x, y: y, floor: f }) != rk ? 30 : 0);
        if (sc < bs) { bs = sc; best = { b: b, f: f, x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, face: NV_OPP[sd], fu: id }; }
      });
    });
  });
  // الجدار السميك (مفاتيح النور مثلًا): إن لم تقع نقطة في متناول اليد فابحث داخل منطقة الوصول نفسها التي يستعملها ستيفن
  if (o.near && (!best || fuDist(o, best.x, best.y) >= 6)) {
    var n = o.near, nx0 = b.x + n[0], ny0 = b.y + n[1], bn = null, bsn = 1e9;
    for (var iy = 0; iy <= 5; iy++) for (var ix = 0; ix <= 8; ix++) {
      var qx = nx0 + n[2] * (0.08 + 0.84 * ix / 8), qy = ny0 + n[3] * (0.08 + 0.84 * iy / 5);
      if (!nvOkAt(b, f, qx, qy)) continue;
      var s2 = Math.hypot(qx - cx, qy - cy);
      if (s2 < bsn) { bsn = s2; bn = { b: b, f: f, x: Math.round(qx * 10) / 10, y: Math.round(qy * 10) / 10, face: o.wall || (Math.abs(cy - qy) >= Math.abs(cx - qx) ? (cy < qy ? "N" : "S") : (cx < qx ? "W" : "E")), fu: id }; }
    }
    if (bn) best = bn;
  }
  NV_STC[id] = { k: key, T: best }; return best;
}
// داخل مبنى قرب بابه (للمتاجر والبيوت الأخرى)
function nvBldSpot(id, S) {
  var b = BID[id]; if (!b) return null;
  if (NV_STC["b:" + id]) return NV_STC["b:" + id];
  var h = BID.s4, m = bhDoorFrom(b, Math.floor((h.x + 50) / CS), Math.floor((h.y + 230) / CS)), fv = FV[b.face], T = null;
  for (var r = 1; r <= 3 && !T; r++) for (var dx = 0; dx <= 2 && !T; dx++) [dx, -dx].forEach(function (q) {
    if (T) return; var lx = m.x - fv[0] * r + (fv[0] ? 0 : q), ly = m.y - fv[1] * r + (fv[1] ? 0 : q), x = bhWx(b, lx), y = bhWy(b, ly);
    if (nvOkAt(b, 0, x, y)) T = { b: b, f: 0, x: x, y: y };
  });
  NV_STC["b:" + id] = T; return T;
}
function nvLmSpot(k) {
  if (NV_STC["l:" + k]) return NV_STC["l:" + k];
  var L = null; for (var i = 0; i < LM.length; i++) if (LM[i].id == k) L = LM[i];
  if (!L) return null;
  var c = bhNearOpen(Math.floor(L.x / CS), Math.floor(L.y / CS) + (k == "bridge" ? 2 : 1)); if (!c) return null;
  return (NV_STC["l:" + k] = { b: null, f: 0, x: c.c * CS + CS / 2, y: c.r * CS + CS / 2 });
}
function nvSpot(k, S) {
  if (!k) return null;
  if (typeof k == "function") return nvSpot(k(S), S);
  if (typeof k == "object") return k.b !== undefined ? k : (k.x != null ? { b: bAt(k.x, k.y), f: k.f || k.floor || 0, x: k.x, y: k.y } : null);
  var p = (S && S.P.sp && S.P.sp[k]) || NV_SP[k];
  if (p) return nvAbs(p);
  if (k.indexOf("fu:") == 0) return nvStandBy(k.slice(3));
  if (k.indexOf("b:") == 0) return nvBldSpot(k.slice(2), S);
  if (k.indexOf("e:") == 0) { var o = fuNPC(k.slice(2)); return o && !o.away ? nvNearSpot(S, o) : null; }
  if (k == "player") return player ? nvNearSpot(S, player) : null;
  return nvLmSpot(k);
}
// نقطة حرة قريبة من شخص (يقف أمامه لا فوقه)
function nvNearSpot(S, o) {
  var pb = bAt(o.x, o.y), f = pb ? Math.min(o.floor || 0, pb.fl - 1) : 0, ang = S ? Math.atan2(S.e.y - o.y, S.e.x - o.x) : 0;
  for (var rr = 9; rr <= 15; rr += 6) for (var tr = 0; tr < 8; tr++) {
    var a = ang + (tr % 2 ? 1 : -1) * Math.ceil(tr / 2) * Math.PI / 4, x = o.x + Math.cos(a) * rr, y = o.y + Math.sin(a) * rr;
    if (pb) { if (nvOkAt(pb, f, x, y) && nvLine(pb, f, x, y, o.x, o.y, false) > 0) return { b: pb, f: f, x: x, y: y }; }
    else if (bhOutOK(Math.floor(x / CS), Math.floor(y / CS))) return { b: null, f: 0, x: x, y: y };
  }
  return null;
}

// ---------------------------------------------------------------------
// 8) المشي والجلوس والسرير (للجميع)
// ---------------------------------------------------------------------
// الدرج: ينزل من يأتي من فوق على امتداد الدرج نفسه (من أعلاه إلى أسفله ووجهه للأسفل) ثم يخرج من أسفله،
// ومن يصعد يدخل من أسفل الدرج ويطلع عليه إلى أعلاه ثم يكمل في الطابق العلوي — لا يقطع الدرج من جانبه
var NV_FLIGHT = {};
function nvFlight(b, fa, fb) {
  var k = b.id + "|" + fa + "|" + fb; if (NV_FLIGHT[k] !== undefined) return NV_FLIGHT[k];
  var I = [], r, c, ok = function (f, x, y) { var ch = (b.maps[f][y] || "").charAt(x); return ch == "." || ch == "d" || ch == "D"; };
  for (r = 0; r < b.h; r++) for (c = 0; c < b.w; c++) if (b.maps[fa][r].charAt(c) == "S" && b.maps[fb][r].charAt(c) == "S") I.push({ x: c, y: r });
  var res = null;
  if (I.length >= 2) {
    var vert = I.every(function (q) { return q.x == I[0].x; }), hor = I.every(function (q) { return q.y == I[0].y; });
    if (vert || hor) {
      I.sort(function (p, q) { return vert ? p.y - q.y : p.x - q.x; });
      var a = I[0], z = I[I.length - 1], dx = vert ? 0 : 1, dy = vert ? 1 : 0;
      // الطرف الأسفل: الذي يُفضي إلى أرض في الطابق الأسفل
      var lowZ = ok(fa, z.x + dx, z.y + dy), lowA = ok(fa, a.x - dx, a.y - dy);
      if (lowZ || lowA) { var low = lowZ ? z : a, high = lowZ ? a : z, cells = lowZ ? I.slice() : I.slice().reverse();
        res = { low: low, high: high, down: cells, out: lowZ ? { x: z.x + dx, y: z.y + dy } : { x: a.x - dx, y: a.y - dy } }; }
    }
  }
  return (NV_FLIGHT[k] = res);
}
if (typeof bhWalkIn == "function") bhWalkIn = (function (prev) { return function (b, f0, x0, y0, f1, x1, y1, pts) {
  if (f0 === f1 || !b || b.id != "s4" || Math.abs(f0 - f1) != 1) return prev.apply(this, arguments);
  var lo = Math.min(f0, f1), hi = Math.max(f0, f1), F = nvFlight(b, lo, hi); if (!F) return prev.apply(this, arguments);
  var n0 = pts.length, i, q;
  if (f0 > f1) {   // نزول: إلى أعلى الدرج في الطابق العلوي، ثم عليه حتى أسفله، ثم الطابق الأسفل
    if (!bhInLeg(b, f0, x0, y0, F.high.x, F.high.y, pts)) { pts.length = n0; return prev.apply(this, arguments); }
    for (i = 1; i < F.down.length; i++) { q = F.down[i]; pts.push({ x: bhWx(b, q.x), y: bhWy(b, q.y), f: f0 }); }
    pts.push({ x: bhWx(b, F.low.x), y: bhWy(b, F.low.y), f: f1 });
    pts.push({ x: bhWx(b, F.out.x), y: bhWy(b, F.out.y), f: f1 });
    if (!bhInLeg(b, f1, F.out.x, F.out.y, x1, y1, pts)) { pts.length = n0; return prev.apply(this, arguments); }
    return true;
  }
  // صعود: إلى أسفل الدرج، ثم عليه حتى أعلاه، ثم الطابق العلوي
  if (!bhInLeg(b, f0, x0, y0, F.out.x, F.out.y, pts)) { pts.length = n0; return prev.apply(this, arguments); }
  for (i = 0; i < F.down.length; i++) { q = F.down[F.down.length - 1 - i]; pts.push({ x: bhWx(b, q.x), y: bhWy(b, q.y), f: f0 }); }
  pts.push({ x: bhWx(b, F.high.x), y: bhWy(b, F.high.y), f: f1 });
  if (!bhInLeg(b, f1, F.high.x, F.high.y, x1, y1, pts)) { pts.length = n0; return prev.apply(this, arguments); }
  return true;
}; })(bhWalkIn);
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
  if (!T) return false; if (nvAt(e, T)) { e.path = null; if (T.face) e.dir = T.face; return true; }
  nvStand(e);
  var pts = nvPath(e, T); if (!pts) return false;
  e.path = pts.length ? pts : null; e.destName = ""; return true;
}
function nvTeleport(S, k) {
  var e = S.e, T = nvSpot(k, S); if (!T) return false;
  nvStand(e); e.path = null; e.x = T.x; e.y = T.y; e.floor = T.f || 0; e.lx = e.x; e.ly = e.y; if (T.face) e.dir = T.face; return true;
}
// الأريكة: مقاعدها الحقيقية نفسها التي يجلس عليها ستيفن (3 على الغربية و4 على الجنوبية)، لا مقعد الكرسي العام
function nvSofaSeat(o, e) {
  if (typeof lvSeat == "function") lvSeat(o);
  var best = null, bd = 1e9;
  (o.sts || []).forEach(function (st) { if (bd < 0) return; if (st.who === e) { best = st; bd = -1; return; } if (st.who) return; var d = Math.hypot(st.x - e.x, st.y - e.y); if (d < bd) { bd = d; best = st; } });
  return best;
}
// الأريكة الجانبية (وجهها للشرق): من يجلس عليها يُرسم فوقها لا خلفها (كانت تخفي الجالس عليها)
if (typeof lvSeat == "function") lvSeat = (function (prev) { return function (o) {
  var r = prev.apply(this, arguments);
  if (o && o.face == "E" && o.sts) { var b = BID[o.b]; o.sts.forEach(function (st) { st.pr.by = b.y + o.y + o.d + 0.1; }); }
  return r;
}; })(lvSeat);
function nvSofaLying(o, e) { return typeof fuOcc == "function" && fuOcc(o).some(function (q) { return q.e !== e; }); }
function nvSit(e, id) {
  var o = FUID[id]; if (!o) return false;
  if (o.kind == "sofa") { if (nvSofaLying(o, e)) return false; var ss = nvSofaSeat(o, e); if (!ss) return false; if (ss.who === e && e.seat === ss) return true; return fuSitOn(ss, e); }
  var st = fuChairSeat(o); if (st.who && st.who !== e) return false; if (st.who === e && e.seat === st) return true; return fuSitOn(st, e);
}
function nvSeatFree(id, e) { var o = FUID[id]; if (!o) return false; if (o.kind == "sofa") return !nvSofaLying(o, e) && !!nvSofaSeat(o, e); var st = fuChairSeat(o); return !st.who || st.who === e; }
function nvSitAt(e, x, y, dir, pose) { nvStand(e); e.preSit = { x: e.x, y: e.y }; e.x = x; e.y = y; e.dir = dir; e.pose = pose || "sit"; e.ft = 0; e.path = null; }
function nvFace(e, o) { var dx = o.x - e.x, dy = o.y - e.y; if (Math.abs(dx) > Math.abs(dy) * 0.8) e.dir = dx > 0 ? "E" : "W"; else e.dir = dy > 0 ? "S" : "N"; }
// السرير: كل شخصية بسريرها (السرير المزدوج للوالدين يتسع لاثنين)، والبطانية تُسحب من عند القدمين إن كانت مطوية
function nvBedIn(S, awake) {
  var e = S.e, o = FUID[S.P.bed], c = o && FUC[o.ct]; if (!o || !c) return false;
  if (e.fuBed && e.fuBed.o === o) { e.asleep = !awake; return true; }
  nvStand(e);
  var how = nvPick(S.P.voice == "karim" ? ["back", "side", "back"] : ["side", "sideN", "back", "belly"], "bed|" + S.name + "|" + (S.day ? S.day.d : 0));
  if (!fuBedLie(e, o, how, true)) return false;
  if (!c.s[1].slots[0] && c.s[2].slots[0]) { c.s[1].slots[0] = c.s[2].slots[0]; c.s[2].slots[0] = null; }
  e.fuBed.q.cov = !!c.s[1].slots[0]; fuBedPlace(o); e.asleep = !awake; return true;
}
function nvBedOut(S, fold) {
  var e = S.e; if (!e.fuBed) return;
  var o = e.fuBed.o, cc = FUC[o.ct]; fuLeave(e); e.asleep = false;
  // يطوي غطاءه إلى عند القدمين إن لم يبقَ أحد تحته (السرير المزدوج: لا يطويه إن كان الآخر نائمًا)
  if (fold !== false && cc && cc.s[1].slots[0] && !cc.s[2].slots[0] && !fuOcc(o).some(function (q) { return q.cov; }) && S.P.tr.tidy > 0.5) { cc.s[2].slots[0] = cc.s[1].slots[0]; cc.s[1].slots[0] = null; fuClearCache(o.id); }
}
function nvSetAway(S, on, where) {
  var e = S.e; S.away = on ? 1 : 0; e.away = !!on; S.awayK = on ? (where || S.awayK || "out") : "";
  if (on) { nvStand(e); e.path = null; var g = nvSpot("gate", S); if (g) { e.x = g.x; e.y = g.y; e.floor = 0; } }
}

// ---------------------------------------------------------------------
// 9) الأغراض: كل شخصية تحمل بيديها (حاوية خفية باسمها) وتلبس ملابس حقيقية (حاوية ثانية)
// ---------------------------------------------------------------------
var NV_CTK = {}; // voice → { c: حاوية ما يحمله، w: حاوية ما يلبسه }
function nvCtFor(P) {
  var v = P.voice, ck = "nvC_" + v, wk = "nvW_" + v;
  if (!FUC[ck]) fuCt(ck, "مع " + P.short, [["مع " + P.short, null, [], 8]]);
  if (!FUC[wk]) fuCt(wk, (/^(ليلى|نادين)$/.test(P.short) ? "ما تلبسه " : "ما يلبسه ") + P.short, [["على " + P.short, null, [], 14]]);
  NV_CTK[v] = { c: ck, w: wk }; return NV_CTK[v];
}
fuCt("nvAmCarry", "مع أمير", [["مع أمير", null, [], 4]]);   // الحاوية القديمة (حفظ npc2): تُفرغ في nvC_amir عند التحميل
function nvCarry(S) { return FUC[NV_CTK[S.P.voice].c].s[0].slots; }
function nvWornL(S) { return FUC[NV_CTK[S.P.voice].w].s[0].slots.filter(function (z) { return z && !FUGONE[z]; }); }
function nvHas(S, id) { return nvCarry(S).indexOf(id) >= 0; }
// أثناء اختيار الطبخة لا يتحرك غرض: يُبنى دليل المواضع مرة واحدة بدل مسح كل الحاويات لكل مكوّن في كل وصفة (كان يعلّق اللعبة نصف ثانية) (v218)
var NV_SC = null;
function nvScan(f) { return function () { if (NV_SC) return f.apply(this, arguments); NV_SC = { m: {}, k: null, n: {} }; try { return f.apply(this, arguments); } finally { NV_SC = null; } }; }
function nvScCx() { return (KO_ON ? 1 : 0) + (KB_ON ? 2 : 0) + (RK_ON ? 4 : 0); }
function nvScAt(id) {
  var c = nvScCx(), M = NV_SC.m[c]; if (!M) { M = NV_SC.m[c] = new Map(); Object.keys(FUC).forEach(function (k) { FUC[k].s.forEach(function (s, si) { s.slots.forEach(function (z, i) { if (z && !M.has(z)) M.set(z, [k, si, i]); }); }); }); }
  var q = M.get(id); return q ? { k: q[0], s: q[1], i: q[2] } : null;
}
function nvScKey(key) { var K = NV_SC.k; if (!K) { K = NV_SC.k = new Map(); Object.keys(PKDEF).forEach(function (i) { var t = PKDEF[i].item, L = K.get(t); if (L) L.push(i); else K.set(t, [i]); }); } return K.get(key) || []; }
function nvFind(id) { if (NV_SC && id) return nvScAt(id); var r = null; Object.keys(FUC).some(function (k) { return FUC[k].s.some(function (s, si) { var i = s.slots.indexOf(id); if (i >= 0) { r = { k: k, s: si, i: i }; return true; } return false; }); }); return r; }
function nvTake(id) { var w = nvFind(id); if (!w) return false; FUC[w.k].s[w.s].slots[w.i] = null; fuClearCache(w.k); try { fuAfter(w.k); } catch (er) {} fuIcoSoft(); return true; }
function nvPut(id, ct, si) { var C = FUC[ct]; if (!C || !C.s[si || 0]) return false; var sl = C.s[si || 0].slots, i = sl.indexOf(null); if (i < 0) sl.push(id); else sl[i] = id; fuClearCache(ct); try { fuAfter(ct); } catch (er) {} fuIcoSoft(); return true; }
function nvGrab(S, id) { if (!id) return false; if (nvHas(S, id)) return true; if (!nvTake(id)) return false; return nvPut(id, NV_CTK[S.P.voice].c, 0); }
function nvDrop(S, id, ct, si) { if (!id) return false; var sl = nvCarry(S), i = sl.indexOf(id); if (i >= 0) sl[i] = null; else nvTake(id); return nvPut(id, ct, si); }
function nvHome(id) { return FUDEFLOC[id] || null; }
function nvPutHome(S, id) { var h = nvHome(id); if (!h || !FUC[h[0]]) return false; return nvDrop(S, id, h[0], h[1]); }
function nvHeldByPl(id) { return ["R", "L"].some(function (h) { var it = PS.hands[h]; return it && (it.id == id || fuStk(it.id).indexOf(id) >= 0); }); }
var NV_SKIPCT = { ktSink: 1, ktTrash: 1, nvAmCarry: 1 };
function nvSkipCt(k) { return NV_SKIPCT[k] || k.indexOf("nvC_") == 0 || k.indexOf("nvW_") == 0 || k.indexOf("kf_") == 0 || k.indexOf("koHn") == 0 || k.indexOf("sj") == 0 || k == "nvShop" || /#k[0-9]+$/.test(k); } // وما هو في بيت كوفاك ليس لنا
function nvFindK(kind, test) { var r = null; Object.keys(FUC).some(function (k) { if (nvSkipCt(k)) return false; return FUC[k].s.some(function (s) { return s.slots.some(function (id) { if (id && !FUGONE[id] && fuIK(id) == kind && (!test || test(id))) { r = id; return true; } return false; }); }); }); return r; }
// أول غرض داخل حاوية (أو قسم منها) يحقق الشرط
function nvInCt(ct, test, si) { var C = FUC[ct], r = null; if (!C) return null; C.s.some(function (s, i) { if (si != null && i != si) return false; return s.slots.some(function (id) { if (id && !FUGONE[id] && (!test || test(id))) { r = id; return true; } return false; }); }); return r; }
function nvAllIn(ct, test, si) { var C = FUC[ct], r = []; if (!C) return r; C.s.forEach(function (s, i) { if (si != null && i != si) return; s.slots.forEach(function (id) { if (id && !FUGONE[id] && (!test || test(id))) r.push(id); }); }); return r; }
function nvBad(id) { return typeof frBad == "function" && frBad(id); }
function nvFrozen(id) { return ((FUST[id] || {}).frz || 0) >= 0.5; }
function nvEatUp(id) { nvTake(id); FUGONE[id] = 1; delete FUST[id]; fuIcoSoft(); }
function nvToTrash(id) { nvTake(id); if (!nvPut(id, "ktTrash", 0)) FUGONE[id] = 1; }
// غرض حقيقي بمفتاحه (أول نسخة موجودة في البيت)، أو كل نسخه
function nvItem(key) { var ids = Object.keys(PKDEF).filter(function (i) { return PKDEF[i].item == key && !FUGONE[i] && nvFind(i); }); return ids[0] || null; }
function nvItems(key) { if (NV_SC) { var c = key + "|" + nvScCx(); return (NV_SC.n[c] || (NV_SC.n[c] = nvScKey(key).filter(function (i) { return !FUGONE[i] && nvFind(i); }))).slice(); } return Object.keys(PKDEF).filter(function (i) { return PKDEF[i].item == key && !FUGONE[i] && nvFind(i); }); }
function nvKeyOf(id) { var d = PKDEF[id]; return d ? d.item : ""; }
function nvBaseName(id) { var d = PKDEF[id]; return d && PK[d.item] ? PK[d.item].name : fuItName(id); }
function nvAmt(key) { var t = 0; nvItems(key).forEach(function (id) { var a = hmAmt(id); t += a == null ? 1 : a; }); return t; }
// استعمال كمية من مفتاح (يأخذ من أول علبة ثم التي بعدها)
function nvUseAmt(key, n) {
  var ids = nvItems(key), got = 0;
  for (var i = 0; i < ids.length && got < n - 0.01; i++) { var a = hmAmt(ids[i]); if (a == null) { got = n; break; } var q = Math.min(a, n - got); if (q > 0) { fuSt(ids[i]).amt = Math.max(0, Math.round((a - q) * 10) / 10); got += q; } }
  fuIcoSoft(); return got;
}
function nvCount(kind, ct) { return nvAllIn(ct, function (z) { return fuIK(z) == kind && !nvBad(z); }).length; }

// ---------------------------------------------------------------------
// 10) اللبس: ملابس حقيقية من الخزانة → على الجسد → السلة → الغسالة → الحبل/المجففة → الخزانة
//     الشكل المرسوم (NPC_LOOK.o) يُبنى من القطع الملبوسة نفسها، لا من قائمة ثابتة
// ---------------------------------------------------------------------
var NV_LAYER = { under: 0, socks: 1, vest: 2, pajama: 3, pants: 3, tee: 4, shirt: 5, blouse: 5, dress: 6, thobe: 6, pinafore: 6, sweater: 7, cardigan: 7, apron: 8, jacket: 8, abaya: 9, coat: 10, hijab: 11, scarf: 11, shoe: 12, sneaker: 12, sandal: 12, tie: 6 };
function nvClKind(id) { return fuIK(id); }
function nvCol(id, def) { var d = PKDEF[id], p = d && PK[d.item]; return (p && p.fu && p.fu.c) || def; }
// القطع الإضافية التي يظهر الجسد لابسًا لها وليست في الخزانة (بنطال كريم، بنطال أمير الرمادي الثاني…) تُضاف قطعًا حقيقية
var NV_XCL = [
  ["nv_k_pants", "pants", "بنطال كريم البني", "#5a4232", 2, ["prWard", 0], "بنطال قماش بني واسع، ركبتاه لامعتان من كثرة الجلوس على كرسي العربة."],
  ["nv_k_socks", "socks", "جوارب كريم الرمادية (زوج)", "#6a6a66", 3, ["prWard", 4], "جوارب قطنية رمادية."],
  ["nv_l_socks", "socks", "جوارب ليلى السوداء (زوج)", "#2a2a2e", 3, ["prWard", 5], "جوارب رقيقة سوداء."],
  ["nv_n_under", "under", "ملابس نادين الداخلية", "#f4e0e8", 5, ["ndWard", 2], "قطن وردي فاتح مطوي."]
];
NV_XCL.forEach(function (q) {
  var ids = fuIt(q[0], q[1], q[2], q[3], q[4], { info: q[6] }), C = FUC[q[5][0]];
  if (!C || !C.s[q[5][1]]) return;
  ids.forEach(function (id) { var sl = C.s[q[5][1]].slots, i = sl.indexOf(null); if (i < 0) sl.push(id); else sl[i] = id; C.s[q[5][1]].def = sl.slice(); FUDEFLOC[id] = [q[5][0], q[5][1]]; });
});
// ما يلبسه كل واحد عند بداية لعبة جديدة (يطابق رسمه الأصلي)
var NV_START = {
  "كريم نجيم": ["pk_shirt#1", "nv_k_pants#1", "pk_u_blk#1", "nv_k_socks#1", "pk_vest#1"],
  "ليلى نجيم": ["pl_dress_b#1", "pl_u_red#1", "nv_l_socks#1"],   // في البيت بلا حجاب: تلبسه حين تخرج أو حين يدخل غريب
  "أمير نجيم": ["am_shirt_blue#1", "am_pants_grey#1", "am_sweater#1", "am_u_blue#1", "am_sock_b#1"],
  "نادين نجيم": ["nd_dress_pink#1", "nv_n_under#1", "nd_sock_w#1"]
};
function nvWearInit(S) {
  var W = FUC[NV_CTK[S.P.voice].w].s[0].slots;
  if (W.some(function (z) { return z; })) return;
  (NV_START[S.name] || []).forEach(function (id) { if (PKDEF[id] && !FUGONE[id] && !nvHeldByPl(id)) { nvTake(id); var i = W.indexOf(null); if (i < 0) W.push(id); else W[i] = id; } });
  nvLookSync(S);
}
// ما لا يُلبس معًا: اللباس الكامل (فستان، ثوب، بيجاما) لا يجتمع مع بنطال أو قميص أو مريلة مدرسية،
// ولا قميصان معًا، ولا حذاءان، ولا كنزتان، ولا معطفان. المريلة المدرسية فوق القميص المدرسي (لا تتعارض معه)
var NV_FULL = { dress: 1, thobe: 1, pajama: 1 }, NV_TOPK = { shirt: 1, tee: 1, blouse: 1 }, NV_SHOEK = { shoe: 1, sneaker: 1, sandal: 1, heel: 1, flat: 1 }, NV_OUTK = { sweater: 1, cardigan: 1, hoodie: 1 }, NV_COATK = { coat: 1, jacket: 1, blazer: 1 };
function nvClash(k, k2) {
  if (k == k2) return true;
  var A = function (a, b) { return NV_FULL[a] && (NV_FULL[b] || b == "pinafore" || b == "pants" || NV_TOPK[b] || b == "tie"); };
  if (A(k, k2) || A(k2, k)) return true;
  if ((k == "pinafore" && k2 == "pants") || (k2 == "pinafore" && k == "pants")) return true;
  var G = [NV_TOPK, NV_SHOEK, NV_OUTK, NV_COATK];
  for (var i = 0; i < G.length; i++) if (G[i][k] && G[i][k2]) return true;
  return false;
}
// يلبس قطعة (من أي مكان في البيت) ويخلع ما يتعارض معها إلى مكانه المناسب
function nvWear(S, id, dirtyTo) {
  if (!id || !PKDEF[id] || FUGONE[id] || nvHeldByPl(id)) return false;
  var W = FUC[NV_CTK[S.P.voice].w].s[0].slots, k = nvClKind(id);
  if (W.indexOf(id) >= 0) return true;
  W.slice().forEach(function (z) { if (z && z != id && nvClash(k, nvClKind(z))) nvOff(S, z, dirtyTo); });
  nvTake(id); var i = W.indexOf(null); if (i < 0) W.push(id); else W[i] = id;
  fuIcoSoft(); fuClearCache(NV_CTK[S.P.voice].w); return true;
}
// يخلع قطعة: الوسخة إلى سلة الغسيل، والنظيفة تُعلّق أو تُطوى مكانها (المعطف والعباءة على العلّاقة)
function nvOff(S, id, dirtyTo) {
  var W = FUC[NV_CTK[S.P.voice].w].s[0].slots, i = W.indexOf(id); if (i < 0) return false;
  W[i] = null; var s = fuSt(id), k = nvClKind(id);
  var dirty = (s.dirt || 0) > 0.4 || k == "under" || k == "socks";
  if (dirty && hmWashable(id)) { var hp = dirtyTo || (S.P.room == "parents" ? "prHamp" : "hamper"); nvPut(id, hp, 0); }
  else { var h = nvHome(id); if (h && FUC[h[0]]) nvPut(id, h[0], h[1]); else nvPut(id, S.P.ward, S.P.wardS[0]); }
  return true;
}
function nvWornK(S, k) { return nvWornL(S).filter(function (z) { return nvClKind(z) == k; })[0] || null; }
// الشكل: من الطبقات الملبوسة (الأعلى يغطي ما تحته)
function nvLookSync(S) {
  var Lk = typeof NPC_LOOK != "undefined" && NPC_LOOK[S.name]; if (!Lk) return;
  if (!S.look0) S.look0 = JSON.parse(JSON.stringify(Lk.o || {}));
  var W = nvWornL(S), by = {}, o = {}, base = S.look0;
  W.forEach(function (id) { by[nvClKind(id)] = id; });
  var top = by.pajama || by.thobe || by.dress || by.pinafore || by.blouse || by.shirt || by.tee || by.vest;
  var tk = top ? nvClKind(top) : "";
  if (tk == "pajama") { o.top = { k: "long", c: nvCol(top, "#c8d0e8") }; o.bot = { k: "joggers", c: nvCol(top, "#c8d0e8") }; }
  else if (tk == "thobe") o.top = { k: "dress", c: nvCol(top, "#f2f0ea"), len: "ankle", col: 1 };
  else if (tk == "dress") o.top = { k: "dress", c: nvCol(top, "#3e5c6a"), len: S.P.age < 16 ? "knee" : "ankle", trim: S.name == "ليلى نجيم" ? "#d8b050" : undefined, col: S.P.age < 16 ? "#ffffff" : undefined };
  else if (tk == "pinafore") o.top = { k: "dress", c: nvCol(top, "#3a4a6a"), len: "knee", under: by.shirt ? nvCol(by.shirt, "#f4f4f0") : "#f4f4f0" };
  else if (tk == "shirt") o.top = { k: "shirt", c: nvCol(top, "#d8c8a0"), sl: S.P.voice == "karim" ? "roll" : undefined };
  else if (tk == "blouse") o.top = { k: "blouse", c: nvCol(top, "#e8d8c8") };
  else if (tk == "tee") o.top = { k: "tee", c: nvCol(top, "#e8e8e8") };
  else if (tk == "vest") o.top = { k: "tee", c: nvCol(top, "#f0ece4"), sl: "short" };
  else o.top = base.top || { k: "tee", c: "#e8e2d8" };
  var low = o.top.k == "dress" || tk == "pajama";
  if (!low) { var pa = by.pants; o.bot = pa ? { k: /jeans/.test(pa) ? "jeans" : "trousers", c: nvCol(pa, "#3a3c44") } : (base.bot || { k: "trousers", c: "#3a3c44" }); }
  if (by.abaya && tk != "pajama") o.top = { k: "dress", c: nvCol(by.abaya, "#1c1c22"), len: "ankle", col: undefined };
  var ou = by.coat || by.jacket || by.blazer || by.apron || by.sweater || by.cardigan || by.hoodie;
  if (ou && !by.abaya && tk != "pajama") { var ok = nvClKind(ou); o.out = { k: ok == "coat" ? "coat" : ok == "jacket" || ok == "hoodie" ? "jacket" : ok == "blazer" ? "blazer" : ok == "apron" ? "apron" : ok == "cardigan" ? "cardigan" : "sweater", c: nvCol(ou, "#8a8c90"), v: ok == "sweater" ? 1 : undefined }; }
  if (by.tie && !by.abaya) o.tie = nvCol(by.tie, "#2a3450");
  if (by.socks) o.socks = nvCol(by.socks, "#f4f2ea");
  var sh = by.shoe || by.sneaker || by.sandal;
  o.sh = sh ? { k: nvClKind(sh) == "sneaker" ? "sneaker" : (S.P.sx == "f" ? "flat" : "shoe"), c: nvCol(sh, "#2a2020") } : (S.away || !nvHomeE(S.e) ? (base.sh || { k: "shoe", c: "#2a2020" }) : { k: "shoe", c: by.socks ? nvCol(by.socks, "#f4f2ea") : "#c8a888" });
  if (by.scarf && !by.hijab) o.scarf = nvCol(by.scarf, "#a8606e");
  // الشعر: من تضع الحجاب (ليلى) يظهر شعرها الأسود معقوصًا حين لا يكون على رأسها حجاب ولا إسدال
  if (Lk.hr && !S.hr0) S.hr0 = JSON.parse(JSON.stringify(Lk.hr));
  if (S.hr0 && S.hr0.st == "hijab") {
    var hj = by.hijab || by.isdal || (by.scarf && S.away ? by.scarf : null);
    Lk.hr = hj ? { st: "hijab", c: S.hr0.c, hij: nvCol(hj, S.hr0.hij) } : { st: "bun", c: S.hr0.c || "black" };
  } else if (Lk.hr && Lk.hr.st == "hijab") { var hj2 = by.hijab || by.scarf; if (hj2) Lk.hr.hij = nvCol(hj2, Lk.hr.hij); }
  var sig = JSON.stringify(o) + "|" + (Lk.hr ? JSON.stringify(Lk.hr) : "");
  if (S.lookSig == sig) return; S.lookSig = sig;
  Lk.o = o; nvLookPurge(S.name);
}
function nvLookPurge(name) {
  var p = name + "|";
  [NPC_C, NPB, NPWC].forEach(function (C) { Object.keys(C).forEach(function (k) { if (k.indexOf(p) == 0 || k.indexOf("slp|" + p) == 0) delete C[k]; }); });
  for (var i = NPBN.length - 1; i >= 0; i--) if (NPBN[i].indexOf(p) == 0) NPBN.splice(i, 1);
  var e = fuNPC(name); if (e) e.pal = null;
}
function nvHomeE(e) { return !e.away && bAt(e.x, e.y) === BID.s4; }
// الدفء الحقيقي مما يلبسه (نفس جدول ستيفن)
function nvWarm(S) { var w = 0; nvWornL(S).forEach(function (id) { w += FUWARM[fuIK(id)] || (/dress|thobe|abaya|pinafore/.test(fuIK(id)) ? 3 : 0); }); return w; }
// يتّسخ ما يلبسه مع الوقت (أكثر بالعمل والحر والطبخ)
function nvSoil(S, m, k) { nvWornL(S).forEach(function (id) { var s = fuSt(id); s.dirt = Math.min(1, (s.dirt || 0) + m * k / (60 * 24)); }); }
// أين ملابس كل واحد (الخزانة، والدرج، والعلّاقة عند الباب، ورف الأحذية)
var NV_CLCT = {
  karim: [["prWard", 0], ["prWard", 4], ["lvCoat", null], ["lvShoes", null]],
  layla: [["prWard", 1], ["prWard", 2], ["prWard", 5], ["prChest", null], ["lvCoat", null], ["lvShoes", null]],
  amir: [["ward", 2], ["ward", 3], ["ward", 4], ["drs2", 1], ["hang", null]],
  nadine: [["ndWard", null], ["lvShoes", null]]
};
// يختار قطعة نظيفة جافة من ملابسه بحسب النوع (والاختيار يتغير من يوم إلى يوم)
function nvPickCl(S, kinds, key, test) {
  var L = [];
  (NV_CLCT[S.P.voice] || []).forEach(function (q) { nvAllIn(q[0], function (z) { var s = FUST[z] || {}; if ((s.wet || 0) > 0.25 || (s.dirt || 0) > 0.35) return false; if (kinds.indexOf(nvClKind(z)) < 0) return false; if (test && !test(z)) return false; return nvOwns(S, z); }, q[1]).forEach(function (z) { if (L.indexOf(z) < 0) L.push(z); }); });
  if (!L.length) return null;
  return nvPick(L, (key || "") + S.name + "|" + (S.day ? S.day.d : 0));
}
// ملكية القطع: من بادئة اسمها (pk_ كريم، pl_ ليلى، am_ أمير، nd_ نادين)
var NV_PFX = { karim: /^(pk_|nv_k_|lv_coatK|lv_jackK|lv_kshoe|ln_apron|ln_k_|pr_(kglass|idK|tasbihK|phoneK|penK|rugK|wallet|cartkey|debt|oud|antac|miswak|charger)#)/, layla: /^(pl_|nv_l_|pr_isdal|lv_scarfL|lv_lsand|pr_(tasbihL|phoneL|rugL|chargerL|pencilL|cpurse|env|exp|hcream|kohl|lips|lbalm|brow|tweez|bsciss|hbrush|hpins|mkrem|cotton|fabric|sciss|pins|tape|needle|eid|bk_sew|bk_cook|clock)#|pr_th_|pr_scrap)/, amir: /^(am_|nv_a_|ln_a_)/, nadine: /^(nd_|nv_n_|lv_nshoe)/ };
function nvOwns(S, id) { var R = NV_PFX[S.P.voice]; return !!(R && R.test(id)); }

// ---------------------------------------------------------------------
// 11) الإدراك: البصر (خط نظر حقيقي) والسمع (وضوح يخفت مع الجدران والطوابق)
// ---------------------------------------------------------------------
function nvCellBlocksIn(b, f, c, r) {
  if (c < 0 || r < 0 || c >= b.w || r >= b.h) return 1;
  var ch = b.maps[f][r].charAt(c);
  if (ch == "#" || ch == "w") return 1;
  if (ch == "d" || ch == "D") { var d = doorAt(b, f, c, r); if (d && !d.open && (d.a || 0) < 0.5) return 2; }
  return 0;
}
// معامل الخفوت بين نقطتين داخل بيت واحد (1 = لا حاجز، 0 = حاجب تمامًا للبصر)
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
  var c = 1 - Math.pow(d / R, 2), ba = bAt(a.x, a.y), bb = bAt(b.x, b.y);   // الكلام في الغرفة نفسها واضح، ويخفت بسرعة قرب حد المدى
  if (ba !== bb) c *= (ba && bb) ? 0.03 : H.inout;
  else if (ba) { if ((a.floor || 0) != (b.floor || 0)) c *= H.floor; else c *= nvLine(ba, a.floor || 0, a.x, a.y, b.x, b.y, true); }
  if (ba && typeof nvNoise == "function") c *= 1 - Math.max(nvNoise(a), nvNoise(b));   // الراديو والتلفاز والدش تغطي الكلام
  return c;
}
function nvPerceive(S) {
  var e = S.e, now = absMin(), seen = [];
  S.seesW = []; if (S.away || e.asleep) { S.sees = []; return; }
  var eb = bAt(e.x, e.y);
  for (var i = 0; i < ents.length; i++) { var o = ents[i]; if (o === e || o.away || bAt(o.x, o.y) !== eb) continue; if (!nvCanSee(S, o)) continue; seen.push(o.name); nvSeen(S, o, now); }
  S.sees = seen; nvThruGlass(S, e, eb, now);
}
// ما يراه عبر الزجاج (v175): من في الشارع وهو في الداخل، ومن خلف النافذة وهو في الخارج. الستارة المغلقة والجدار يحجبان، ومن في غرفة مظلمة ليلًا لا يُرى
//   لا يدخل في S.sees: فالتحية والكلام لمن معه في المكان نفسه
var NV_GLR = { day: 200, dusk: 70, lamp: 130 };
function nvGlassSee(S, o) {
  var e = S.e, dx = o.x - e.x, dy = o.y - e.y, d = Math.hypot(dx, dy), ob = bAt(o.x, o.y); if (o.away || o.fuBed || d > NV_GLR.day || typeof gzThru != "function") return 0;
  if (d > NVD.view.near && !e.fuBed && !nvInCone(e, dx, dy)) return 0;
  if (nightAmt() > 0.5 && d > (ob && gzLitAt(ob, o) ? NV_GLR.lamp : ob ? 0 : NV_GLR.dusk)) return 0;
  return gzThru(e, o);
}
function nvThruGlass(S, e, eb, now) {
  var W = S.seenW || (S.seenW = {});
  for (var i = 0; i < ents.length; i++) {
    var o = ents[i], ob, h, r; if (o === e || o.away) continue; ob = bAt(o.x, o.y); if (!eb == !ob) continue; h = nvGlassSee(S, o); if (!h) continue;
    S.seesW.push(o.name); r = W[o.name]; W[o.name] = now; if (r != null && now - r < 90) continue;
    nvMem(S, "saw", eb ? "رأيتُ " + nvKin(S, o.name) + " في الخارج من خلف " + (h == "w" ? "النافذة." : "زجاج الباب.") : "رأيتُ " + nvKin(S, o.name) + " خلف " + (h == "w" ? "نافذة " : "زجاج باب ") + nvPlaceOf(o) + " وأنا في الخارج.", { who: o.name, s: o === player ? 0.3 : 0.15 });
  }
}
function nvSeen(S, o, now) {
  var r = S.seen[o.name];
  if (!r) r = S.seen[o.name] = { sx: o.x, sy: o.y, mv: now, f: o.floor || 0, t: now, first: now };
  if (Math.hypot(o.x - r.sx, o.y - r.sy) > 3 || (o.floor || 0) != r.f || (!!o.fuBed) != !!r.bed) { r.sx = o.x; r.sy = o.y; r.mv = now; r.f = o.floor || 0; }
  var gap = now - r.t; r.t = now; r.pl = nvPlaceOf(o); r.bed = o.fuBed ? 1 : 0; r.sl = o.asleep ? 1 : 0;
  if (o === player) { nvSawPlayer(S, now, gap); return; }
  if (NV[o.name]) { if (gap > 90 && nvHomeE(o) && nvHomeE(S.e)) nvGreetFam(S, NV[o.name]); return; }   // أفراد العائلة الأحياء: يتحيّون بعد غياب طويل
  if (gap > 60) nvMem(S, "saw", "رأيتُ " + nvKin(S, o.name) + " في " + r.pl + ".", { who: o.name, s: 0.2 });
  nvStillCheck(S, o, r, now);
}
// الغرابة: أحد واقف بلا حراك (وهو ليس نائمًا بسريره) — لا تنطبق على أهل البيت الأحياء
function nvStillCheck(S, o, r, now) {
  if (o.fuBed && o.asleep) return;
  var still = now - r.mv; if (still < NVD.stillMin) return;
  if (r.an && now - r.an < 240) return; r.an = now;
  var fem = nvFem(S, o.name), kin = nvKin(S, o.name);
  S.b.puzzle = nvC(S.b.puzzle + 6 + Math.min(10, still / 60));
  nvMem(S, "anom", kin + " " + (fem ? "واقفة" : "واقف") + " في " + r.pl + " لا " + (fem ? "تتحرك" : "يتحرك") + " منذ " + nvDur(still) + ".", { who: o.name, s: 0.85 });
  nvThink(S);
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
// ما يسمعه ستيفن ولا يراه: الواضح يُكتب في السجل، والمبهم مرة كل حين فقط (لا يملأ السجل حوار في غرفة أخرى)
var NV_PHL = {};
function nvPlayerHears(e, txt, c) {
  if (nvBubbleShown(e)) return;
  var S = NV[e.name], nm = S ? S.P.short : e.name, f = S ? S.P.sx == "f" : nvFem(null, e.name), rt = performance.now();
  if (c >= NVD.hear.under) { gameLog("صوت " + nm + " من " + nvPlaceOf(e) + ": «" + nvEsc(txt) + "»"); return; }
  if (rt - (NV_PHL[e.name] || -1e9) < 45000) return; NV_PHL[e.name] = rt;
  gameLog("تسمع صوت " + nm + "، لكنك لا تتبين كلام" + (f ? "ها" : "ه") + ".");
}


// ---------------------------------------------------------------------
// 12) المهام: خطوات (اذهب، افعل، انتظر، قل) ومشغّل خطوات واحد للجميع
// ---------------------------------------------------------------------
function nvJob(id, a, steps, o) { var J = { id: id, a: a, s: steps, i: 0 }; if (o) for (var k in o) J[k] = o[k]; return J; }
function nvG(to, a) { return { k: "go", to: to, a: a }; }
function nvD(f, a) { return { k: "do", f: f, a: a }; }
function nvW(m, a) { return { k: "wait", m: m, a: a }; }
function nvY(t, loud) { return { k: "say", t: t, loud: loud }; }
function nvWhen(st, f) { st.when = f; return st; }
function nvAct(S) { var J = S.job; if (S.away) return S.awayTxt || "خارج البيت"; if (!J) return S.e.asleep ? "نائم" : "واقف"; var st = J.s[J.i]; var a = (st && st.a) || J.a; return typeof a == "function" ? a(S) : a; }
function nvEndJob(S) { var J = S.job; S.job = null; if (J && J.end) try { J.end(S, J); } catch (er) {} nvJobClean(S); if (S.next && S.next.length) S.job = S.next.shift(); }
function nvAbort(S) { var J = S.job; if (!J) return; S.job = null; S.e.path = null; if (J.end) try { J.end(S, J, true); } catch (er) {} nvJobClean(S, true); }
// ما يجب ألا يبقى معلّقًا إن انقطعت مهمة في وسطها: الحمام المحجوز، الحنفية، الصلاة
function nvJobClean(S, ab) {
  var e = S.e;
  if (NV_BATH == S.name) { NV_BATH = ""; if (PR_BATHD && FUS.bLt && (!hm9In() || nvInRoom(e, "gbath"))) { FUS.bLt = 0; try { sndDoor("unlock", PR_BATHD); } catch (er) {} } }
  if (S.tap) { FUS[S.tap] = 0; fuClearCache(S.tap == "bTap" ? "gbSink" : "ktSinkC"); S.tap = ""; }
  if (S.shw) { FUS.shw = 0; fuClearCache("gbShCur"); fuClearCache("gbShower"); S.shw = 0; }
  if (ab && S.mat != null) nvMatFold(S, true);
  if (ab && e.pose == "sitf" && !e.seat) { e.pose = null; e.act = "idle"; }
}
function nvFail(S, why) { var J = S.job; if (J) nvMem(S, "act", "تعذر علي " + (typeof J.a == "string" ? J.a : "ما كنت أفعله") + (why ? " (" + why + ")" : "") + ".", { s: 0.3 }); nvAbort(S); S.cd.fail = absMin() + 3; }
function nvQueue(S, J, front) {
  if (!J) return;
  var cur = S.job;
  if (!cur || (!cur.sticky && !cur.urgent)) { if (cur) nvAbort(S); S.job = J; }
  else { S.next = S.next || []; if (front) S.next.unshift(J); else S.next.push(J); }
}
function nvHeldBath(e) { if (!PR_BATHD || !FUS.bLt || PR_BATHD.open || !e.path || !e.path.length) return false; var w = e.path[0]; return doorAtW(w.x, w.y, w.f) === PR_BATHD; }
// لا يقف اثنان في النقطة نفسها: من يصل إلى مكان فيه أحد (فرد من العائلة أو ستيفن) يتنحى خطوة إلى أرض حرة في الغرفة نفسها
function nvCrowd(e, x, y, R) {
  if (player && player !== e && !player.away && (player.floor || 0) == (e.floor || 0) && bAt(player.x, player.y) === bAt(x, y) && Math.hypot(player.x - x, player.y - y) < R) return true;
  return Object.keys(NV).some(function (n) {
    var o = NV[n].e; if (o === e || o.away || o.fuBed) return false;
    var q = o.path && o.path.length ? o.path[o.path.length - 1] : null;   // ومن هو ماشٍ إلى هناك
    if (q && (q.f || 0) == (e.floor || 0) && bAt(q.x, q.y) === bAt(x, y) && Math.hypot(q.x - x, q.y - y) < R) return true;
    return (o.floor || 0) == (e.floor || 0) && bAt(o.x, o.y) === bAt(x, y) && Math.hypot(o.x - x, o.y - y) < R; });
}
function nvUnstack(S) {
  var e = S.e; if (e.seat || e.fuBed || e.pose || !nvCrowd(e, e.x, e.y, 3)) return false;
  var b = bAt(e.x, e.y), f = e.floor || 0, G = b ? nvBgGrid(b, Math.min(f, b.fl - 1)) : null, rk = b ? hmRoomK(e) : "", best = null, bd = 1e9;
  for (var r = 4; r <= 9 && !best; r += 2.5) for (var a = 0; a < 12; a++) {
    var x = e.x + Math.cos(a * Math.PI / 6) * r, y = e.y + Math.sin(a * Math.PI / 6) * r;
    if (b) { if (!nvBgFree(G, b, x, y) || hmRoomK({ x: x, y: y, floor: f }) != rk || doorAtW(x, y, f)) continue; }
    else { var c = Math.floor(x / CS), rr = Math.floor(y / CS); if (!bhOutOK(c, rr) || PBLK[ix(c, rr)] || bAt(x, y)) continue; }
    if (nvCrowd(e, x, y, 3)) continue;
    var d = Math.abs(a * 30 - 90) % 360; if (d < bd) { bd = d; best = { x: x, y: y }; }   // يفضّل التنحي جانبًا لا للخلف
  }
  if (!best) return false;
  var dir = e.dir; e.path = [{ x: best.x, y: best.y, f: f }]; e.afterDir = dir; return true;
}
function nvStep(S) {
  var J = S.job, e = S.e; if (!J) return false;
  var st = J.s[J.i], now = absMin();
  if (!st) { nvEndJob(S); return false; }
  if (st.when && J.t0 == null && !st.when(S, J)) { J.i++; return true; }
  if (J.t0 == null) { J.t0 = now; J.go = 0; }
  var done = false;
  if (st.k == "go") {
    if (!J.go) {
      var T = nvSpot(typeof st.to == "function" ? st.to(S, J) : st.to, S);
      if (!T || !nvGoTo(e, T)) { nvFail(S, "لا يوجد طريق"); return false; }
      J.go = 1; J.stk = 0; J.lx = e.x; J.ly = e.y; J.lt = performance.now(); J.T = T;
      if (!e.path) done = true;
    } else if (!e.path) { done = true; if (J.T && J.T.face) e.dir = J.T.face; nvUnstack(S); }
    else {
      var rt = performance.now();
      if (Math.hypot(e.x - J.lx, e.y - J.ly) > 0.6) { J.lx = e.x; J.ly = e.y; J.lt = rt; }
      else if (nvHeldBath(e)) { J.lt = rt; }
      else if (rt - J.lt > 3500) { J.stk++; J.lt = rt; if (J.stk > 3 || !nvGoTo(e, J.T)) { nvFail(S, "علقتُ في الطريق"); return false; } }
    }
  } else if (st.k == "do") { var r = st.f(S, J); if (r === "fail") { nvFail(S, st.why || ""); return false; } if (r === "end") { nvEndJob(S); return false; } if (r !== false) done = true; }
  else if (st.k == "wait") { var m = typeof st.m == "function" ? st.m(S, J) : st.m; if (now - J.t0 >= m) done = true; }
  else if (st.k == "say") { var tx = typeof st.t == "function" ? st.t(S, J) : st.t; if (tx) nvSay(S, tx, st.loud); done = true; }
  if (done) { J.i++; J.t0 = null; J.go = 0; return st.k != "wait"; }
  return false;
}
// تنفيذ مهمة دفعة واحدة (عند تمرير الوقت): كل الخطوات بلا مشي ولا انتظار
function nvRunNow(S, J) {
  if (!J) return; var e = S.e, n = 0;
  for (J.i = 0; J.i < J.s.length && n < 400; n++) {
    var st = J.s[J.i]; J.t0 = absMin() - 1e4; J.go = 0;
    if (st.when && !st.when(S, J)) { J.i++; continue; }
    if (st.k == "go") { var T = nvSpot(typeof st.to == "function" ? st.to(S, J) : st.to, S); if (T) { nvStand(e); e.x = T.x; e.y = T.y; e.floor = T.f || 0; e.lx = e.x; e.ly = e.y; } }
    else if (st.k == "do") { var r = st.f(S, J); if (r === "fail" || r === "end") break; if (r === false) { J.i++; continue; } }
    J.i++;
  }
  if (J.end) try { J.end(S, J); } catch (er) {}
  nvJobClean(S);
}

// ---------------------------------------------------------------------
// 13) الأفعال المشتركة: النور، الحمام بمزلاجه، المرحاض، اليدان، الأسنان، الدش، الوضوء، الماء
// ---------------------------------------------------------------------
function nvLightSet(S, key, on) {
  if (!!FUS[key] != !!on) {
    FUS[key] = on ? 1 : 0; nvSnd("click", S.e);
    var sw = NVD.sw[key] || NV_LAMPFU[key]; if (sw) fuClearCache(sw);
    FU.forEach(function (q) { if (q.lk == key) fuClearCache(q.id); });
    if (key == "ceil") fuClearCache("ceil");
  }
  if (on) S.lit[key] = 1; else delete S.lit[key];
}
function nvOthersIn(S, k) { return ents.some(function (o) { return o !== S.e && !o.away && nvInRoom(o, k) && !(o.asleep && o.fuBed && k != "gbath"); }); }
function nvSleeperIn(S, k) { return ents.some(function (o) { return o !== S.e && !o.away && nvInRoom(o, k) && o.asleep; }); }
function nvPlayerAwakeIn(k) { return player && !player.asleep && nvInRoom(player, k); }
function nvNeedLight(S, rk) { var key = NVD.roomL[rk]; return key && nvRoomDim(rk) && !FUS[key] && !nvSleeperIn(S, rk); }
// يدخل غرفة: يشعل نورها إن كانت مظلمة (لا يوقظ نائمًا)
function nvLitIn(S, rk) {
  var key = NVD.roomL[rk]; if (!key) return [];
  return [nvWhen(nvG("fu:" + NVD.sw[key], "يشعل النور"), function (S2) { return nvNeedLight(S2, rk); }),
    nvWhen(nvD(function (S2) { nvLightSet(S2, key, 1); return true; }), function (S2) { return nvNeedLight(S2, rk); })];
}
// يخرج: يطفئ النور الذي أشعله إن لم يبقَ أحد (أصحاب البيت المرتبون يطفئون حتى ما أشعله غيرهم)
function nvLitOut(S, rk) {
  var key = NVD.roomL[rk]; if (!key) return [];
  var need = function (S2) { return FUS[key] && (S2.lit[key] || S2.P.tr.tidy > 0.8) && !nvOthersIn(S2, rk) && !(player && !player.asleep && nvInRoom(player, rk)); };
  return [nvWhen(nvG("fu:" + NVD.sw[key], "يطفئ النور"), need), nvWhen(nvD(function (S2) { nvLightSet(S2, key, 0); return true; }), need)];
}
function nvTap(S, k, on) { FUS[k] = on ? 1 : 0; S.tap = on ? k : ""; fuClearCache(k == "bTap" ? "gbSink" : "ktSinkC"); if (on) nvSnd("tap", S.e); }
// ---- الحمام الأرضي: واحد فقط بالداخل، ومن يأتي ينتظر أو يطرق ----
function nvBathBusy(S) { return hm9In() ? "player" : (NV_BATH && NV_BATH != S.name ? NV_BATH : ""); }
function nvBathSteps(S, inner, label, latch) {
  return [
    nvWhen(nvG(function (S2) { return nvBQSpot(S2); }, "ذاهب إلى الحمام"), function (S2) { return NV_BATH != S2.name; }),
    nvD(function (S2, J) {
      if (NV_BATH == S2.name) return true;
      if (NV_BQA.indexOf(S2.name) < 0) NV_BQA.push(S2.name);
      if (PR_BATHD) nvFace(S2.e, doorCenter(PR_BATHD));
      var who = nvBathBusy(S2);
      if (who == "player") {
        var w = nvWalkInTry(S2, J);
        if (w == "in") { NV_BATH = S2.name; NV_BATHT = absMin(); nvBQOut(S2); return true; }
        if (w == "flee") { J.kn = 1; S2.next = S2.next || []; S2.next.unshift(nvJob("flee", "هربت إلى غرفتها خجلًا", [nvG("room", "تركض إلى غرفتها"), nvW(4, "في غرفتها، محرجة")])); return "end"; }
        if (w == "out") J.kn = 1;
      }
      // الدور: الأسبق وصولًا يدخل أولًا (إلا من أوشك أن لا يحتمل)
      if (!who && NV_BQA[0] != S2.name && S2.b.bladder >= 8) { var F = NV[NV_BQA[0]]; if (F && !F.away && F.job && nvHomeE(F.e)) return J.t0 != null && absMin() - J.t0 > 30 ? "fail" : false; NV_BQA.shift(); }
      if (!who) return true;
      if (!J.kn) { J.kn = 1;
        if (PR_BATHD && !PR_BATHD.open) doorKnock(PR_BATHD, S2.e);
        if (who == "player") { nvSay(S2, nvLine2(S2, "bathWaitP"), 1); nvMem(S2, "act", "انتظرتُ ستيفن حتى يخرج من الحمام.", { s: 0.25 }); }
        else { var O = NV[who]; nvSay(S2, nvLine2(S2, "bathKnock", { o: who }), 1); if (O) nvLater(1400, function () { if (NV_BATH == O.name) nvSay(O, nvLine2(O, "bathBusy", { o: S2.name }), 1); }); }
      }
      if (S2.b.bladder < 10 && !J.urg) { J.urg = 1; nvSay(S2, nvLine2(S2, "bathHurry", { o: who == "player" ? NV_ST : who }), 1); }
      if (J.t0 != null && absMin() - J.t0 > 30) return "fail";
      return false;
    }, "ينتظر أمام باب الحمام"),
    nvD(function (S2) { NV_BATH = S2.name; NV_BATHT = absMin(); nvBQOut(S2); return true; }),
    nvG("bSw", label)
  ].concat(nvLitIn(S, "gbath"), [
    nvG("sink", label),
    nvD(function (S2, J) {
      // يغلق الباب دائمًا، ويسحب المزلاج إن كان سيبقى (وقد ينساه بحسب طبعه)
      if (PR_BATHD && PR_BATHD.open) { if (!doorFree(PR_BATHD)) return J.t0 != null && absMin() - J.t0 > 2; doorSet(PR_BATHD, false, S2.e); }
      if (!latch) return true;
      var forget = !J.share && nvRoll("latch|" + S2.name + "|" + Math.floor(absMin())) < ({ amir: 0.18, nadine: 0.08, karim: 0.04, layla: 0.01 }[S2.P.voice] || 0);
      if (PR_BATHD && !FUS.bLt && (!hm9In() || J.share) && !forget) { FUS.bLt = 1; sndDoor("lock", PR_BATHD); }
      if (forget) nvMem(S2, "act", "دخلتُ الحمام ونسيتُ أن أسحب المزلاج.", { s: 0.1 });
      return true;
    }, label)
  ], inner, [
    nvD(function (S2, J) { if (PR_BATHD && FUS.bLt && (!hm9In() || J.share)) { FUS.bLt = 0; sndDoor("unlock", PR_BATHD); } return true; }),
    nvG("bSw", "يخرج من الحمام")
  ], nvLitOut(S, "gbath"), [nvD(function (S2) { if (NV_BATH == S2.name) NV_BATH = ""; return true; })]);
}
function nvUseToilet(S, priv) {
  var B = S.b, out = {};
  if (FUS.tFl) out.unflushed = 1;
  FUS.tLid = 0; B.bladder = 100; FUS.tUse = 1;
  var roll = nvItem("gb_rollu") || nvItem("gb_roll");
  if (FUS.tRoll > 0) { FUS.tRoll = Math.max(0, FUS.tRoll - (priv ? 6 : 3)); try { if (typeof gbRollSync == "function") gbRollSync(); } catch (er) {} }
  else out.noPaper = 1;
  FUS.tFl = 0; FUS.tLid = S.P.tr.tidy > 0.6 ? 1 : 0; FUS.tUse = 0; fuClearCache("gbToilet");
  S.wudu = 0;   // قضاء الحاجة ينقض الوضوء
  return out;
}
function nvWashHands(S) { var s = nvItem("gb_lsoap"); if (s) hmUse(s, 1.5); S.b.hygiene = nvC(S.b.hygiene + 3); var t = nvItem("gb_ft_w") || nvItem("gb_ft_n"); if (t) { var st = fuSt(t); st.wet = Math.min(1, (st.wet || 0) + 0.06); } }
var NV_TB = { karim: "gb_tb_k#1", layla: "gb_tb_l#1", amir: "gb_tb_a#1", nadine: "gb_tb_n#1" };
var NV_LF = { karim: "gb_lf_k", layla: "gb_lf_l", amir: "gb_lf_a", nadine: "gb_lf_n" };
function nvBrush(S) {
  var p = nvItem("gb_paste"), tb = NV_TB[S.P.voice];
  if (tb && FUGONE[tb]) tb = null;
  if (p && (hmAmt(p) || 0) >= 0.5) hmUse(p, 1); else if (!S.day.nop) { S.day.nop = 1; nvWantBuy(S, "gb_paste", "معجون أسنان"); }
  if (tb) { var st = fuSt(tb); st.wet = 1; st.wetT = absMin(); }
  S.b.hygiene = nvC(S.b.hygiene + 4); S.day.br = (S.day.br || 0) + 1;
}
function nvShowerUse(S, sim) {
  var bw = nvItem("gb_bwash"), sh = nvItem("gb_shamp"), hot = typeof elHotW == "function" ? elHotW() : true, lf = nvItem(NV_LF[S.P.voice]) ? nvItems(NV_LF[S.P.voice])[0] : (nvItem("gb_loofah") || null);
  if (bw && (hmAmt(bw) || 0) >= 4) hmUse(bw, 8); else nvWantBuy(S, "gb_bwash", "جل استحمام");
  if (sh && (hmAmt(sh) || 0) >= 4) hmUse(sh, S.P.voice == "layla" || S.P.voice == "nadine" ? 10 : 6); else nvWantBuy(S, "gb_shamp", "شامبو");
  if (lf) { var ls = fuSt(lf); ls.wet = 1; ls.use = (ls.use || 0) + 1; }
  if (sim && hot && typeof FUS.elTank == "number") FUS.elTank = Math.max(16, FUS.elTank - 9);
  S.b.hygiene = 100; S.b.mood = nvC(S.b.mood + (hot ? 5 : -4)); S.b.stress = nvC(S.b.stress - (hot ? 6 : 0)); S.wudu = 0;
  nvWornL(S).forEach(function (id) { var k = fuIK(id); if (k == "under" || k == "socks") fuSt(id).dirt = 1; });
  var tw = nvItem("gb_btowel"); if (tw) { var ts = fuSt(tw); if ((ts.wet || 0) > 0.6 && !sim) S.wetTowel = 1; ts.wet = 1; ts.wetT = absMin(); ts.dirt = Math.min(1, (ts.dirt || 0) + 0.12); }
  return hot;
}
function nvToiletInner(S, priv) {
  return [
    nvG("wc", priv ? "في الحمام" : "يستعمل المرحاض"),
    nvD(function (S2, J) { if (FUS.tFl) J.unfl = 1; var b = BID.s4; nvSitAt(S2.e, b.x + NV_SP.wcSeat.x, b.y + NV_SP.wcSeat.y, "S"); FUS.tLid = 0; fuClearCache("gbToilet"); return true; }),
    nvD(function (S2, J) { if (J.unfl) { S2.unfl = (S2.unfl || 0) + 1; nvSay(S2, nvLine2(S2, S2.unfl > 1 ? "unflushed2" : "unflushed"), 0); nvRelAdd(S2, NV_ST, 0, 0, -1, 4, "وجدتُ المرحاض دون سحب السيفون."); } return true; }),
    nvW(priv ? 12 : 3, priv ? "في الحمام" : "يستعمل المرحاض"),
    nvD(function (S2, J) { var r = nvUseToilet(S2, priv); nvStand(S2.e); nvSnd("flush", S2.e); if (r.noPaper && !S2.day.nopap) { S2.day.nopap = 1; nvSay(S2, nvLine2(S2, "noPaper"), 1); nvWantBuy(S2, "gb_roll", "ورق حمام"); } return true; }, "يسحب السيفون"),
    nvG("sink", "يغسل يديه"),
    nvD(function (S2) { nvTap(S2, "bTap", 1); nvWashHands(S2); return true; }),
    nvW(1, "يغسل يديه بالصابون"),
    nvD(function (S2) { nvTap(S2, "bTap", 0); return true; })
  ];
}
function nvSinkInner(S, what) {   // what: brush | face | wudu | hands
  var a = { brush: "ينظف أسنانه", face: "يغسل وجهه", wudu: "يتوضأ", hands: "يغسل يديه" }[what];
  return [nvG("sink", a), nvD(function (S2) { nvTap(S2, "bTap", 1); if (what == "brush") nvBrush(S2); else if (what == "face") { var fw = nvItem("gb_fwash"); if (fw && S2.P.voice != "karim") hmUse(fw, 2); S2.b.hygiene = nvC(S2.b.hygiene + 3); } else if (what == "wudu") nvWuduDone(S2); else nvWashHands(S2); return true; }),
    nvW(what == "wudu" ? 3 : what == "brush" ? 2 : 1, a), nvD(function (S2) { nvTap(S2, "bTap", 0); return true; })];
}
function nvWuduDone(S) { S.wudu = absMin(); S.b.hygiene = nvC(S.b.hygiene + 2); S.b.faith = nvC(S.b.faith + 2); }
function nvWuduOk(S) { return S.wudu && absMin() - S.wudu < 360; }
// الوضوء: في الحمام إن كان فارغًا، وإلا من حنفية المطبخ (كما يفعل الناس حين يكون الحمام مشغولًا)
function nvWuduSteps(S) {
  if (!nvBathBusy(S) || S.e.floor) return nvBathSteps(S, nvSinkInner(S, "wudu"), "يتوضأ", false);
  return [nvG("ksink", "يتوضأ من حنفية المطبخ"), nvD(function (S2) { if (!nvTap(S2, "ktTap", 1)) return "end"; wtDraw(3, !wtCold()); nvWuduDone(S2); return true; }), nvW(3, "يتوضأ"), nvD(function (S2) { nvTap(S2, "ktTap", 0); return true; })];
}
function nvJobToilet(S, urgent) { return nvJob("toilet", "ذاهب إلى الحمام", nvBathSteps(S, nvToiletInner(S, false), "يستعمل الحمام", true), { urgent: !!urgent }); }

// ---- الماء والكأس ----
function nvGlass(S) {
  var clean = function (id) { var s = FUST[id]; return fuIK(id) == "glass" && !(s && (s.dirty || s.fill > 0)); };
  var g = nvInCt("ktSink", clean, 4) || nvInCt("ktSink", clean, 0) || nvFindK("glass", clean); if (g) return g;
  g = nvInCt("ktSink", function (id) { return fuIK(id) == "glass"; }, 1); if (!g) return null;
  var ds = nvItem("kt_dsoap"), st = fuSt(g); if (ds) hmUse(ds, 3); st.dirty = 0; st.oil = 0; st.fill = 0; st.wetD = 1; st.wetT = absMin();
  if (S && S.e && !S._sim) nvSnd("tap", S.e);
  if (S) S._washed = 1; return g;
}
function nvGlassUsed(id) { if (!id) return; nvTake(id); var s = fuSt(id); s.dirty = 1; s.fill = 0; nvPut(id, "ktSink", 1); }
function nvDrink(S, parts, gl) {
  gl = gl || nvGlass(S); var w = nvInCt("fridge", function (z) { return fuIK(z) == "wbottle" && !nvFrozen(z) && (hmAmt(z) || 0) >= 100; }), B = S.b, v;
  if (w) { v = Math.min(250, hmAmt(w)); hmUse(w, v); if (parts) parts.push("ماء بارد"); if ((hmAmt(w) || 0) < 100 && S.P.tr.tidy > 0.6) nvBotFill(S, w); }
  else { v = 250; if (parts) parts.push("ماء من الحنفية"); }
  B.thirst = nvC(B.thirst + v / 10); B.bladder = nvC(B.bladder - v / 80);
  if (gl) nvGlassUsed(gl);
}
// المرتب يعيد ملء قنينة الماء من الحنفية ويرجعها إلى الثلاجة
function nvBotFill(S, w) { var A = HM_AMT[nvKeyOf(w)]; if (A) { fuSt(w).amt = A[0]; fuIcoSoft(); nvMem(S, "act", "ملأتُ قنينة الماء من الحنفية وأرجعتها إلى الثلاجة.", { s: 0.1 }); } }
function nvJobDrink(S) {
  var hasB = function () { return !!nvInCt("fridge", function (z) { return fuIK(z) == "wbottle" && !nvFrozen(z) && (hmAmt(z) || 0) >= 100; }); };
  return nvJob("drink", "ذاهب ليشرب", nvLitIn(S, "kitchen").concat([
    { k: "go", to: function () { return hasB() ? "fridge" : "ksink"; }, a: function () { return hasB() ? "يأخذ قنينة الماء من الثلاجة" : "يملأ كأسًا من الحنفية"; } },
    nvD(function (S2) { var b = hasB(); if (b) nvSnd("fridge", S2.e); else { if (!nvTap(S2, "ktTap", 1)) return "end"; wtDraw(0.25, !wtCold()); } nvDrink(S2); nvSnd("pour", S2.e); if (!b) nvTap(S2, "ktTap", 0); return true; }, "يشرب"),
    nvW(1, "يشرب")]).concat(nvLitOut(S, "kitchen")), { urgent: 1 });
}


// ---------------------------------------------------------------------
// 14) المطبخ: الفطور العائلي، والطبخ بوصفات حقيقية، والشاي، والجلي، وبقايا الأكل في الثلاجة
//     كل مكوّن يُستهلك من علبته بالغرام أو بالحبة، والقدر يوضع على عين حقيقية بنار حقيقية
// ---------------------------------------------------------------------
var NV_MEAL = null;   // الوجبة الجارية: { k: bf|lunch|dinner, st: prep|ready|done, t, by, pot, n, eat: {}, ready }
var NV_MEALN = { bf: "الفطور", lunch: "الغداء", dinner: "العشاء" };
// الوصفات (كميات لعائلة من خمسة؛ الأرقام افتراض مكتوب في README)
var NV_REC = {
  lentil: { n: "شوربة عدس", por: 6, min: 40, win: 1, use: [["kt_lentil", 300], ["kt_onion", 1, 1], ["kt_sp_cumin", 4], ["kt_sp_salt", 6], ["kt_sunoil", 20]], wat: 1500 },
  mujad: { n: "مجدّرة", por: 6, min: 50, use: [["kt_lentil", 250], ["kt_rice", 300], ["kt_onion", 2, 1], ["kt_sunoil", 60], ["kt_sp_cumin", 3], ["kt_sp_salt", 6]], wat: 1200 },
  pasta: { n: "معكرونة بصلصة الطماطم", por: 5, min: 30, use: [["kt_spag|kt_penne", 500], ["kt_tpaste", 70], ["kt_tom", 2, 1], ["kt_garlic", 1, 1], ["kt_olive", 25], ["kt_sp_salt", 6]], wat: 2500 },
  ricepot: { n: "رز بالبطاطا", por: 6, min: 45, use: [["kt_rice", 400], ["kt_potato", 3, 1], ["kt_onion", 1, 1], ["kt_sunoil", 40], ["kt_sp_turm", 2], ["kt_sp_seven", 3], ["kt_sp_salt", 7]], wat: 900 },
  bulgur: { n: "برغل بالطماطم", por: 5, min: 35, use: [["kt_bulgur", 350], ["kt_tpaste", 60], ["kt_onion", 1, 1], ["kt_sunoil", 30], ["kt_sp_salt", 6]], wat: 800 },
  chick: { n: "دجاج بالرز", por: 6, min: 70, week: 1, use: [["kt_chicken", 1, 1], ["kt_rice", 400], ["kt_onion", 1, 1], ["kt_sunoil", 30], ["kt_sp_seven", 4], ["kt_sp_card", 1], ["kt_sp_salt", 8]], wat: 1400 },
  tuna: { n: "معكرونة بالتونة", por: 5, min: 25, use: [["kt_spag|kt_penne", 500], ["kt_tuna", 2, 1], ["kt_tpaste", 40], ["kt_garlic", 1, 1], ["kt_olive", 20], ["kt_sp_salt", 5]], wat: 2500 }
};
var NV_OPTSP = { kt_sp_cumin: 1, kt_sp_turm: 1, kt_sp_seven: 1, kt_sp_card: 1, kt_garlic: 1 };   // تطبخ بدونها إن نفدت
function nvKeys(k) { return String(k).split("|"); }
function nvHasIng(u) { var ks = nvKeys(u[0]); for (var i = 0; i < ks.length; i++) { var have = u[2] ? nvItems(ks[i]).filter(function (z) { return !nvBad(z) && !nvFrozen(z); }).length : nvAmt(ks[i]); if (have >= u[1]) return ks[i]; } return null; }
function nvRecOK(r) { return r.use.every(function (u) { return nvHasIng(u) || NV_OPTSP[nvKeys(u[0])[0]]; }); }
// تختار ليلى طبق اليوم: الشتاء للشوربة، والجمعة والسبت للدجاج، ولا تكرر طبق الأمس
function nvRecPick(S, d0) {
  var L = Object.keys(NV_REC).filter(function (k) { return nvRecOK(NV_REC[k]); }), last = S.lastRec || "", dw = nvDow(d0), wx = nvWxCache();
  if (!L.length) return null;
  var sc = L.map(function (k) { var r = NV_REC[k], v = nvRoll("rec|" + k + "|" + d0) * 3; if (k == last) v -= 4; if (r.win && (season == 3 || wx.cold)) v += 3; if (r.week && (dw == 5 || dw == 6)) v += 3; if (r.week && dw < 5) v -= 2; return [k, v]; });
  sc.sort(function (a, b) { return b[1] - a[1]; }); return sc[0][0];
}
// استهلاك مكونات الوصفة فعلًا (وما نفد يُكتب في قائمة المشتريات)
function nvRecUse(S, r) {
  var miss = [];
  r.use.forEach(function (u) {
    var k = nvHasIng(u);
    if (!k) { miss.push(nvKeys(u[0])[0]); return; }
    if (u[2]) { for (var i = 0; i < u[1]; i++) { var id = nvItems(k).filter(function (z) { return !nvBad(z) && !nvFrozen(z); })[0]; if (id) nvEatUp(id); } }
    else nvUseAmt(k, u[1]);
    if (nvLow(k)) nvWantBuy(S, k);
  });
  miss.forEach(function (k) { nvWantBuy(S, k); });
  return miss;
}
// هل قارب الشيء على النفاد؟ (أقل من ربع علبة، أو آخر حبة)
function nvLow(key) {
  var ids = nvItems(key); if (!ids.length) return true;
  var A = HM_AMT[key]; if (!A) return ids.filter(function (z) { return !nvBad(z); }).length <= ({ kt_onion: 1, kt_potato: 1, kt_tom: 1, kt_cuc: 0, kt_garlic: 0, kt_tuna: 0, kt_yog: 0 }[key] || 0);
  return nvAmt(key) < A[0] * 0.22;
}
// عين الموقد: أول عين فارغة، والنار حقيقية (FUS.b1..b4)
function nvBurnerOn(S, pot, lv) {
  var st = FUC.ktStove.s; for (var i = 0; i < 4; i++) { var z = st[i].slots.filter(function (q) { return q; })[0]; if (z == pot) { FUS["b" + (i + 1)] = lv; fuClearCache("ktStove"); return { i: i, t: absMin() }; } }
  for (var j = 0; j < 4; j++) if (!st[j].slots.filter(function (q) { return q; }).length) { nvTake(pot); st[j].slots = [pot]; FUS["b" + (j + 1)] = lv; fuClearCache("ktStove"); nvSnd("gas", S.e); return { i: j, t: absMin() }; }
  return null;
}
function nvBurnerOff(S, pot) { var st = FUC.ktStove.s; for (var i = 0; i < 4; i++) if (st[i].slots.indexOf(pot) >= 0) { FUS["b" + (i + 1)] = 0; fuClearCache("ktStove"); nvSnd("key", S.e); } }
function nvOnStove(pot) { var st = FUC.ktStove.s; for (var i = 0; i < 4; i++) if (st[i].slots.indexOf(pot) >= 0) return i; return -1; }
// قدر نظيف: من الخطافات، وإلا يُغسل من الحوض
function nvPotGet(S, pref) {
  var ok = function (z) { var s = FUST[z] || {}; return fuIK(z) == "pot" && !s.dirty && !s.nvDish; };
  var id = (pref && ok(pref) && nvFind(pref) ? pref : null) || nvInCt("ktCounter", ok, 9) || nvInCt("ktSink", ok, 0);
  if (!id) { id = nvInCt("ktSink", function (z) { return fuIK(z) == "pot" && !(FUST[z] || {}).nvDish; }, 1); if (id) nvWashOne(S, id); }
  if (id) nvGrab(S, id); return id;
}
function nvWashOne(S, id) { var ds = nvItem("kt_dsoap"), st = fuSt(id); if (ds) hmUse(ds, fuIK(id) == "pot" || fuIK(id) == "pan" ? 4 : 1.5); st.dirty = 0; st.oil = 0; st.fill = 0; st.crust = 0; st.stick = 0; st.wetD = 1; st.wetT = absMin(); var sp = nvItem("kt_sponge"); if (sp) { var ss = fuSt(sp); ss.wet = 1; ss.use = (ss.use || 0) + 1; } }
function nvDirty(id) { if (!id) return; var s = fuSt(id); s.dirty = 1; s.fill = 0; nvTake(id); nvPut(id, "ktSink", 1); }
// ما على الطاولة (أطباق الأكل) — كل شيء يُنقل فعلًا إلى حاوية الطاولة ثم يعود
function nvToTable(S, id) { if (!id || !nvFind(id) && !nvHas(S, id)) return false; return nvDrop(S, id, "ktTable", 0); }
function nvPlate(S) { return nvInCt("ktSink", function (z) { return fuIK(z) == "plate" && !(FUST[z] || {}).dirty; }, 2) || nvInCt("ktCnr", function (z) { return fuIK(z) == "plate" && !(FUST[z] || {}).dirty; }, 7) || nvInCt("ktSink", function (z) { return fuIK(z) == "plate" && !(FUST[z] || {}).dirty; }, 0); }
function nvTGlass() { return nvInCt("ktSink", function (z) { return fuIK(z) == "tglass" && !(FUST[z] || {}).dirty; }, 5) || nvInCt("ktSink", function (z) { return fuIK(z) == "tglass" && !(FUST[z] || {}).dirty; }, 0); }
// الحصص: الجبن واللبنة والزيتون تُقسم حصصًا حقيقية (حين تنتهي الحصص ينتهي الغرض)
var NV_PORN = { cheese: 10, labneh: 8, olives: 9, butter: 12 };
function nvJarL(id) { var C = fuIK(id) == "olives" && fuICt(id) ? fuItemCt(id) : null; return C ? C.s[0].slots.filter(function (z) { return z && !FUGONE[z]; }) : null; } // حبّات المرطبان
function nvPortion(id) { var s = fuSt(id), k = fuIK(id), L = nvJarL(id), n; if (s.nvP == null) s.nvP = NV_PORN[k] || 1; s.nvP--; fuIcoSoft();
  if (HM_AMT[PKDEF[id].item]) s.amt = Math.round(hmAmt(id) * Math.max(0, s.nvP) / (s.nvP + 1));
  if (L) { n = Math.max(1, Math.round(L.length / (s.nvP + 1))); if (L.length <= n) s.nvP = 0; L.slice(0, s.nvP > 0 ? n : L.length).forEach(nvEatUp); }
  if (s.nvP <= 0) { nvEatUp(id); return 0; } return s.nvP; }
function nvFridgeK(k) { var out = function (z) { var L = nvJarL(z); return !!L && !L.length; }; return nvInCt("fridge", function (z) { return fuIK(z) == k && !nvBad(z) && !nvFrozen(z) && !out(z); }) || nvInCt("ktTable", function (z) { return fuIK(z) == k && !nvBad(z) && !out(z); }, 0); }
// خبز حقيقي: أرغفة من الكيس، وإلا توست. المتعفن يُرمى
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
    if (bag && !nvInCt("i:" + bag, function (z) { return !nvBad(z); })) nvWantBuy(S, kinds[q][0]);
  }
  if (!got) { out.nobread = 1; nvWantBuy(S, "kt_pita"); }
  S.b.hunger = nvC(S.b.hunger + pts); return got;
}
// ماذا يأكل كل واحد من الوجبة الجارية (يُستهلك فعلًا)
function nvEatNow(S, M) {
  var out = { parts: [] }, B = S.b, kid = S.P.age < 16;
  if (M && M.pot && (M.k == "lunch" || M.k == "dinner")) {
    var D = FUST[M.pot] && FUST[M.pot].nvDish;
    if (D && D.por > 0) { D.por--; out.parts.push("صحن " + D.n); B.hunger = nvC(B.hunger + (kid ? 38 : 45)); B.thirst = nvC(B.thirst + 4); out.dish = D.n; fuIcoSoft(); }
    nvBread(S, 1, out);
    var sal = nvInCt("ktTable", function (z) { var s = FUST[z]; return s && s.nvDish && s.nvDish.sal && s.nvDish.por > 0; }, 0);
    if (sal) { FUST[sal].nvDish.por--; out.parts.push("سلطة"); B.hunger = nvC(B.hunger + 4); }
  } else {
    nvBread(S, kid ? 1 : 2, out);
    var ch = nvFridgeK("cheese"), ol = nvFridgeK("olives"), lb = nvFridgeK("labneh");
    if (ch) { nvPortion(ch); out.parts.push("جبن"); B.hunger = nvC(B.hunger + 6); }
    if (ol && (!kid || nvRoll("ol|" + S.name + absMin()) < 0.4)) { nvPortion(ol); out.parts.push("زيتون"); B.hunger = nvC(B.hunger + 3); }
    if (lb && nvRoll("lb|" + S.name + Math.floor(absMin())) < 0.6) { nvPortion(lb); out.parts.push("لبنة بزيت الزيتون"); var oo = nvItem("kt_olive"); if (oo) hmUse(oo, 5); B.hunger = nvC(B.hunger + 5); }
    if (!ch && !ol && !lb) { out.noside = 1; ["cheese", "olives", "labneh"].forEach(function (k) { nvWantBuy(S, "kt_" + k); }); }
  }
  // الشراب: شاي الوجبة إن وُجد، والحليب لنادين في الفطور
  if (M && M.tea > 0) { M.tea -= 150; out.parts.push("كأس شاي"); B.thirst = nvC(B.thirst + 16); var su = nvItem("kt_sugarJ"); if (su) hmUse(su, S.P.voice == "nadine" ? 8 : 5); }
  if (kid && M && M.k == "bf") { var mk = nvItem("kt_milk"); if (mk && !nvBad(mk) && (hmAmt(mk) || 0) >= 150) { hmUse(mk, 250); out.parts.push("كأس حليب"); B.thirst = nvC(B.thirst + 18); B.hunger = nvC(B.hunger + 5); if (nvLow("kt_milk")) nvWantBuy(S, "kt_milk"); } else { out.nomilk = 1; nvWantBuy(S, "kt_milk"); } }
  if (B.thirst < 60) { B.thirst = nvC(B.thirst + 20); out.parts.push("ماء"); }
  return out;
}
// نداء الوجبة: بصوت مرتفع، ومن يسمعه يعرف (وستيفن يُسأل إن كان قريبًا)
function nvCallMeal(S, k) {
  NV_MEAL.st = "ready"; NV_MEAL.ready = absMin();
  nvSay(S, nvLine2(S, "mealCall", { m: k }), 2);
  Object.keys(NV).forEach(function (n) { var O = NV[n]; if (O !== S && !O.away) O.mealHeard = absMin(); });
  if (player && !player.asleep && nvHomeE(player) && nvClarity(S.e, player, 2) > 0.2) { S.ask = { k: "meal", t: absMin(), m: k }; NV_PMEAL = { k: k, t: absMin() }; }
}
var NV_PMEAL = null;   // نداء وجبة سمعه ستيفن (هل جاء؟)
// تحضير الفطور (ليلى): ماء يغلي في القدر الصغير، شاي بالسكر، خبز وجبن وزيتون ولبنة على الطاولة
function nvJobBfPrep(S) {
  return nvJob("bfprep", "تحضّر الفطور", nvLitIn(S, "kitchen").concat([
    nvD(function (S2) { NV_MEAL = { k: "bf", st: "prep", t: absMin(), by: S2.name, eat: {}, tea: 0 }; return true; }),
    nvG("fu:ktCounterB", "تأخذ القدر الصغير"),
    nvD(function (S2, J) { J.pot = nvPotGet(S2, "kt_pot#2"); return true; }),
    nvG("ksink", "تملأ القدر ماءً"),
    nvD(function (S2, J) { if (!nvTap(S2, "ktTap", 1)) return "end"; wtDraw(0.9, !wtCold()); if (J.pot) fuSt(J.pot).nvWat = 900; return true; }), nvW(1, "تملأ القدر ماءً"),
    nvD(function (S2) { nvTap(S2, "ktTap", 0); return true; }),
    nvG("stove", "تضع الماء على النار"),
    nvD(function (S2, J) { if (J.pot) J.bur = nvBurnerOn(S2, J.pot, 3); return true; }),
    nvG("fridge", "تُخرج الجبن والزيتون واللبنة"),
    nvD(function (S2, J) { nvSnd("fridge", S2.e); ["cheese", "olives", "labneh"].forEach(function (k) { var id = nvInCt("fridge", function (z) { return fuIK(z) == k && !nvBad(z) && !nvFrozen(z); }); if (id) nvToTable(S2, id); else nvWantBuy(S2, "kt_" + k); }); return true; }),
    nvG("fu:ktEast", "تأخذ الخبز والصحون"),
    nvD(function (S2) { var p = nvItem("kt_pita") || nvItem("kt_toastbag"); if (p) nvToTable(S2, p); for (var i = 0; i < 5; i++) { var pl = nvPlate(S2); if (pl) nvToTable(S2, pl); } return true; }, "تجهّز الطاولة"),
    nvG("fu:ktTable", "تجهّز الطاولة"), nvW(1, "تجهّز الطاولة"),
    nvW(function (S2, J) { return J.bur ? Math.max(0.3, 6 - (absMin() - J.bur.t)) : 0.3; }, "تنتظر الماء حتى يغلي"),
    nvG("stove", "تصنع الشاي"),
    nvD(function (S2, J) {
      if (J.pot) nvBurnerOff(S2, J.pot);
      var tb = nvItem("kt_teabox"), ok = tb && (hmAmt(tb) || 0) >= 4;
      if (ok) { hmUse(tb, 8); NV_MEAL.tea = 750; if (nvLow("kt_teabox")) nvWantBuy(S2, "kt_teabox"); } else { nvWantBuy(S2, "kt_teabox"); nvMem(S2, "obs", "نفد الشاي؛ أفطرنا بلا شاي.", { s: 0.4 }); }
      if (J.pot) { var st = fuSt(J.pot); st.nvWat = 0; nvDirty(J.pot); }
      for (var i = 0; i < 5 && ok; i++) { var g = nvTGlass(); if (g) nvToTable(S2, g); }
      return true; }, "تصبّ الشاي"),
    nvG("fu:ktTable", "تصبّ الشاي"),
    nvD(function (S2) { nvCallMeal(S2, "bf"); return true; })
  ]), { sticky: 1 });
}
// الطبخ (ليلى): من الرف والثلاجة إلى لوح التقطيع، فالقدر، فالحنفية، فالعين — ثم الغداء
function nvJobCook(S, rk) {
  var R = NV_REC[rk]; if (!R) return null;
  return nvJob("cook", "تطبخ " + R.n, nvLitIn(S, "kitchen").concat([
    nvD(function (S2) { NV_MEAL = { k: S2.mealK || "lunch", st: "prep", t: absMin(), by: S2.name, eat: {}, n: R.n, rec: rk, tea: 0 }; nvMem(S2, "act", "بدأتُ أطبخ " + R.n + ".", { s: 0.15 }); return true; }),
    nvG("pantry", "تُخرج المكونات من الرف"),
    nvW(1, "تُخرج المكونات من الرف"),
    nvG("fridge", "تُخرج الخضار"),
    nvD(function (S2, J) { nvSnd("fridge", S2.e); J.miss = nvRecUse(S2, R); return true; }),
    nvG("kcount", "تقطّع البصل على اللوح"),
    nvD(function (S2) { var kn = nvItem("kt_bknife"), bd = nvItem("kt_board"); if (kn) fuSt(kn).dirty = 1; if (bd) fuSt(bd).dirty = 1; return true; }),
    nvW(4, "تقطّع البصل على اللوح"),
    nvG("fu:ktCounterB", "تأخذ القدر الكبير"),
    nvD(function (S2, J) { J.pot = nvPotGet(S2, "kt_pot#1"); return J.pot ? true : "fail"; }, "تأخذ القدر الكبير"),
    nvG("ksink", "تملأ القدر ماءً"),
    nvD(function (S2, J) { if (!nvTap(S2, "ktTap", 1)) return "end"; wtDraw(R.wat / 1000, !wtCold()); fuSt(J.pot).nvWat = R.wat; return true; }), nvW(1, "تملأ القدر ماءً"),
    nvD(function (S2) { nvTap(S2, "ktTap", 0); return true; }),
    nvG("stove", "تضع القدر على النار"),
    nvD(function (S2, J) { J.bur = nvBurnerOn(S2, J.pot, 2); fuSt(J.pot).nvDish = { k: rk, n: R.n, por: 0, t: absMin(), cook: 0 }; FUICO2 = {}; return true; }, "تطبخ " + R.n),
    nvW(Math.round(R.min * 0.45), "تطبخ " + R.n + " وتحرّك القدر"),
    nvG("kcount", "تحضّر السلطة"),
    nvD(function (S2, J) { var t = nvItems("kt_tom").filter(function (z) { return !nvBad(z); }), c = nvItems("kt_cuc").filter(function (z) { return !nvBad(z); }), bw = nvInCt("ktSink", function (z) { return fuIK(z) == "bowl" && !(FUST[z] || {}).dirty; }, 4);
      if (t.length >= 1 && c.length >= 1 && bw) { nvEatUp(t[0]); nvEatUp(c[0]); if (t[1]) nvEatUp(t[1]); var l = nvItem("kt_lembowl") ? 1 : 0; fuSt(bw).nvDish = { n: "سلطة", por: 5, sal: 1, t: absMin() }; nvToTable(S2, bw); J.sal = 1; if (nvLow("kt_tom")) nvWantBuy(S2, "kt_tom"); if (nvLow("kt_cuc")) nvWantBuy(S2, "kt_cuc"); }
      return true; }, "تحضّر السلطة"),
    nvW(4, "تقطّع الطماطم والخيار"),
    nvG("stove", "تحرّك القدر"),
    nvW(function (S2, J) { return Math.max(1, R.min - (absMin() - (J.bur ? J.bur.t : absMin()))); }, "تنتظر حتى ينضج " + R.n),
    nvD(function (S2, J) { nvBurnerOff(S2, J.pot); var D = fuSt(J.pot).nvDish; D.por = R.por; D.cook = 1; D.t = absMin(); NV_MEAL.pot = J.pot; S2.lastRec = rk; S2.cooked = (S2.cooked || 0) + 1; FUICO2 = {}; return true; }, "تطفئ النار"),
    nvG("fu:ktEast", "تأخذ الصحون والملاعق"),
    nvD(function (S2) { for (var i = 0; i < 5; i++) { var pl = nvPlate(S2); if (pl) nvToTable(S2, pl); } var p = nvItem("kt_pita") || nvItem("kt_toastbag"); if (p) nvToTable(S2, p); return true; }),
    nvG("fu:ktTable", "تجهّز الطاولة"),
    nvD(function (S2) { nvCallMeal(S2, NV_MEAL.k); nvMem(S2, "act", "طبختُ " + R.n + " ونادَيتُ الجميع.", { s: 0.25 }); return true; })
  ]), { sticky: 1 });
}
// العشاء الخفيف: بقايا الغداء تُسخّن، أو خبز وجبن وزيتون (ليلى)
function nvJobDinnerPrep(S) {
  var lo = nvInCt("fridge", function (z) { var s = FUST[z]; return s && s.nvDish && s.nvDish.por > 0 && absMin() - s.nvDish.t < 3 * 1440; });
  return nvJob("dinprep", "تحضّر العشاء", nvLitIn(S, "kitchen").concat([
    nvD(function (S2) { NV_MEAL = { k: "dinner", st: "prep", t: absMin(), by: S2.name, eat: {}, tea: 0 }; return true; }),
    nvG("fridge", lo ? "تُخرج بقايا الغداء" : "تُخرج الجبن والزيتون"),
    nvD(function (S2, J) {
      nvSnd("fridge", S2.e);
      if (lo && nvFind(lo)) { J.lo = lo; nvGrab(S2, lo); }
      else ["cheese", "olives", "labneh"].forEach(function (k) { var id = nvInCt("fridge", function (z) { return fuIK(z) == k && !nvBad(z) && !nvFrozen(z); }); if (id) nvToTable(S2, id); });
      return true; }),
    nvWhen(nvG("fu:ktCounterB", "تأخذ القدر الصغير"), function (S2, J) { return !!J.lo; }),
    nvWhen(nvD(function (S2, J) { J.pot = nvPotGet(S2, "kt_pot#2"); if (J.pot) { var D = FUST[J.lo].nvDish; fuSt(J.pot).nvDish = { k: D.k, n: D.n, por: D.por, t: absMin(), cook: 1 }; delete FUST[J.lo].nvDish; nvDirty(J.lo); } return true; }, "تسكب البقايا في القدر"), function (S2, J) { return !!J.lo; }),
    nvWhen(nvG("stove", "تسخّن الأكل"), function (S2, J) { return !!J.pot; }),
    nvWhen(nvD(function (S2, J) { J.bur = nvBurnerOn(S2, J.pot, 2); return true; }), function (S2, J) { return !!J.pot; }),
    nvWhen(nvW(6, "تسخّن الأكل"), function (S2, J) { return !!J.pot; }),
    nvWhen(nvD(function (S2, J) { nvBurnerOff(S2, J.pot); NV_MEAL.pot = J.pot; NV_MEAL.n = FUST[J.pot].nvDish.n; return true; }), function (S2, J) { return !!J.pot; }),
    nvG("fu:ktEast", "تأخذ الصحون والخبز"),
    nvD(function (S2) { for (var i = 0; i < 5; i++) { var pl = nvPlate(S2); if (pl) nvToTable(S2, pl); } var p = nvItem("kt_pita") || nvItem("kt_toastbag"); if (p) nvToTable(S2, p); return true; }),
    nvG("fu:ktTable", "تجهّز الطاولة"),
    nvD(function (S2) { nvCallMeal(S2, "dinner"); return true; })
  ]), { sticky: 1 });
}
// الأكل إلى الطاولة: كل واحد على كرسيه (كريم في رأس الطاولة)
var NV_KCH = ["ktCh1", "ktCh2", "ktCh3", "ktCh4", "ktCh5"];
function nvJobMeal(S) {
  return nvJob("meal", "ذاهب إلى " + (NV_MEAL ? NV_MEALN[NV_MEAL.k] : "الأكل"), nvLitIn(S, "kitchen").concat([
    nvG("fu:" + S.P.seat, "يجلس إلى الطاولة"),
    nvD(function (S2, J) {
      if (nvSit(S2.e, S2.P.seat)) return true;
      var o = FUID[S2.P.seat], who = o && o.st && o.st.who; J.alt = 1;
      if (who === player) { nvSay(S2, nvLine2(S2, "seatTaken"), 0); nvRelAdd(S2, NV_ST, 0, 0, 0, 1, ""); }
      var alt = NV_KCH.filter(function (c) { return nvSeatFree(c, S2.e); })[0]; if (alt) nvSit(S2.e, alt); else nvFace(S2.e, { x: BID.s4.x + 113, y: BID.s4.y + 44 });
      return true; }),
    nvD(function (S2, J) { if (S2.P.voice == "karim" || (S2.P.voice == "layla" && !NV_MEAL.bism)) { if (NV_MEAL) NV_MEAL.bism = 1; nvSay(S2, nvLine2(S2, "bismillah"), 0); } J.food = nvEatNow(S2, NV_MEAL); return true; }, "يأكل"),
    nvW(function (S2) { return S2.P.age < 16 ? 13 : 16; }, function (S2) { return NV_MEAL && NV_MEAL.k == "bf" ? "يتناول الفطور" : "يأكل" }),
    nvD(function (S2, J) {
      var M = NV_MEAL, f = J.food || { parts: [] }; if (M) M.eat[S2.name] = 1;
      S2.day.ate = S2.day.ate || {}; S2.day.ate[M ? M.k : "x"] = 1;
      nvMem(S2, "act", f.parts.length ? (M ? NV_MEALN[M.k] : "أكلتُ") + ": " + f.parts.join(" و") + "." : "لم أجد ما آكله.", { s: 0.2 });
      if (f.dish && nvRoll("praise|" + S2.name + absMin()) < (S2.P.voice == "karim" ? 0.7 : 0.4)) nvSay(S2, nvLine2(S2, "praiseFood", { d: f.dish, o: (NV_MEAL && NV_MEAL.by) || "ليلى نجيم" }), 0);
      else if (nvRoll("hmd|" + S2.name + absMin()) < 0.6) nvSay(S2, nvLine2(S2, "alhamd"), 0);
      if (f.nobread || f.noside || f.nomilk) S2.b.mood = nvC(S2.b.mood - 3);
      var pl = nvInCt("ktTable", function (z) { return fuIK(z) == "plate" && !(FUST[z] || {}).dirty; }, 0); if (pl) nvDirty(pl);
      nvStand(S2.e); return true; }, "ينهض عن الطاولة")
  ]).concat(nvLitOut(S, "kitchen")), { meal: 1 });
}
// رفع الطاولة: الطعام إلى الثلاجة، والبقايا في علبة، والصحون إلى الحوض — ثم الجلي
function nvJobClear(S) {
  return nvJob("clear", "ترفع الطاولة", nvLitIn(S, "kitchen").concat([
    nvG("fu:ktTable", "ترفع الطاولة"),
    nvD(function (S2, J) {
      var M = NV_MEAL;
      nvAllIn("ktTable", null, 0).forEach(function (z) {
        var k = fuIK(z), s = FUST[z] || {};
        if (k == "plate" || k == "tglass" || k == "glass" || k == "bowl" && !(s.nvDish && s.nvDish.por > 0)) { if (s.nvDish) delete s.nvDish; nvDirty(z); return; }
        if (k == "bowl" && s.nvDish) { J.sal = z; return; }
        if (k == "pitabag" || k == "toastbag") { nvTake(z); nvPut(z, "ktEast", 0); return; }
        if (k == "cheese" || k == "olives" || k == "labneh" || k == "butter") { nvTake(z); nvPut(z, "fridge", 2); return; }
      });
      if (J.sal) { var sd = FUST[J.sal].nvDish; if (sd.por > 0 && sd.por < 5) { nvTake(J.sal); nvPut(J.sal, "fridge", 2); } else { delete FUST[J.sal].nvDish; nvDirty(J.sal); } }
      // البقايا: من القدر إلى علبة حفظ في الثلاجة، والقدر إلى الحوض
      if (M && M.pot && FUST[M.pot] && FUST[M.pot].nvDish) {
        var D = FUST[M.pot].nvDish;
        if (D.por > 0) { var tb = nvInCt("ktEast", function (z) { return fuIK(z) == "tupper" && !(FUST[z] || {}).nvDish && !(FUST[z] || {}).dirty; }, 8);
          if (tb) { fuSt(tb).nvDish = { k: D.k, n: D.n, por: D.por, t: absMin() }; nvTake(tb); nvPut(tb, "fridge", 2); nvMem(S2, "act", "وضعتُ ما بقي من " + D.n + " (" + D.por + " صحون) في علبة داخل الثلاجة.", { s: 0.15 }); } }
        delete FUST[M.pot].nvDish; var bi = nvOnStove(M.pot); if (bi >= 0) { FUC.ktStove.s[bi].slots = []; fuClearCache("ktStove"); } nvDirty(M.pot);
      }
      if (M) { M.st = "done"; M.done = absMin(); }
      return true; }, "ترفع الطاولة"),
    nvW(2, "ترفع الطاولة")
  ]).concat(nvDishSteps(S)).concat(nvLitOut(S, "kitchen")), { sticky: 1 });
}
// الجلي: كل قطعة في الحوض تُغسل بسائل الجلي والإسفنجة، ثم إلى رف التنشيف
function nvDishSteps(S) {
  return [nvG("ksink", "تجلي الصحون"),
    nvD(function (S2, J) { var L = nvAllIn("ktSink", null, 1); J.dn = L.length; if (!L.length) return true; if (!nvTap(S2, "ktTap", 1)) return "end"; wtDraw(3 * J.dn, !wtCold());
      var ds = nvItem("kt_dsoap"); if (!ds || (hmAmt(ds) || 0) < 10) { nvWantBuy(S2, "kt_dsoap"); }
      L.forEach(function (z) { nvWashOne(S2, z); nvTake(z); nvPut(z, "ktSink", 0); });
      return true; }, "تجلي الصحون"),
    nvW(function (S2, J) { return Math.max(0.5, (J.dn || 0) * 0.45); }, "تجلي الصحون بالإسفنجة"),
    nvD(function (S2, J) { nvTap(S2, "ktTap", 0); if (J.dn) { S2.day.dish = (S2.day.dish || 0) + J.dn; nvMem(S2, "act", "جلَيتُ " + arCount(J.dn, "قطعة", "قطعتين", "قطع") + ".", { s: 0.1 }); } nvPutAwayDry(S2); return true; })];
}
// ما نشف على الرف يعود إلى مكانه (الصحون في الخزانة، والقدور على الخطافات)
var NV_DISHHOME = { plate: ["ktSink", 2], platter: ["ktSink", 3], bowl: ["ktSink", 4], glass: ["ktSink", 4], tglass: ["ktSink", 5], mug: ["ktCounter", 5], cup: ["ktSink", 4], teacup: ["ktSink", 5], spoon: ["ktEast", 4], fork: ["ktEast", 4], knife: ["ktEast", 4], tspoon: ["ktEast", 4], pot: ["ktCounter", 9], pan: ["ktCounter", 9], ladle: ["ktCounter", 9], tupper: ["ktEast", 8], board: ["ktCounter", 0], bknife: ["ktCnr", 1] };
function nvPutAwayDry(S) {
  nvAllIn("ktSink", function (z) { var s = FUST[z] || {}; return !s.wetD || absMin() - (s.wetT || 0) > 30; }, 0).forEach(function (z) {
    var h = nvHome(z) || NV_DISHHOME[fuIK(z)]; if (!h || h[0] == "ktSink" && h[1] == 0) return; nvTake(z); nvPut(z, h[0], h[1]);
  });
}
// الشاي بعد المغرب في غرفة المعيشة: إبريق النحاس، شاي ونعناع (كريم يحب شاي النعناع) وسكر
function nvJobTea(S) {
  return nvJob("tea", "يحضّر الشاي", [
    nvG("lvTea", "يأخذ الإبريق"),
    nvD(function (S2, J) { J.tp = nvItem("lv_teapot"); if (J.tp) nvGrab(S2, J.tp); return true; })
  ].concat(nvLitIn(S, "kitchen"), [
    nvG("fu:ktCounterB", "يأخذ القدر الصغير"),
    nvD(function (S2, J) { J.pot = nvPotGet(S2, "kt_pot#2"); return true; }),
    nvG("ksink", "يملأ القدر ماءً"),
    nvD(function (S2, J) { if (!nvTap(S2, "ktTap", 1)) return "end"; wtDraw(1, !wtCold()); return true; }), nvW(1, "يملأ القدر ماءً"), nvD(function (S2) { nvTap(S2, "ktTap", 0); return true; }),
    nvG("stove", "يغلي الماء"),
    nvD(function (S2, J) { if (J.pot) J.bur = nvBurnerOn(S2, J.pot, 3); return true; }),
    nvW(6, "ينتظر الماء حتى يغلي"),
    nvD(function (S2, J) {
      if (J.pot) { nvBurnerOff(S2, J.pot); var bi = nvOnStove(J.pot); if (bi >= 0) FUC.ktStove.s[bi].slots = []; nvDirty(J.pot); }
      var tb = nvItem("kt_teabox"), mi = nvItem("kt_sp_mint"), su = nvItem("kt_sugarJ");
      if (!tb || (hmAmt(tb) || 0) < 4) { nvWantBuy(S2, "kt_teabox"); J.none = 1; return true; }
      hmUse(tb, 8); if (mi && S2.P.voice == "karim" || mi && nvRoll("mint|" + absMin()) < 0.4) { hmUse(mi, 1); J.mint = 1; } if (su) hmUse(su, 25);
      if (J.tp) { fuSt(J.tp).amt = 800; FUICO2 = {}; }
      if (nvLow("kt_teabox")) nvWantBuy(S2, "kt_teabox"); if (su && nvLow("kt_sugarJ")) nvWantBuy(S2, "kt_sugar");
      return true; }, "يصبّ الماء على الشاي"),
    // الاستكانات: من الخزانة العلوية، بعدد من في البيت؛ وإن كانت كلها متسخة في المغسلة تغسل ما يكفي
    nvWhen(nvG("ksink", "تغسل الاستكانات"), function (S2, J) { return !J.none && !nvTGlassCt() && nvAllIn("ktSink", function (z) { return fuIK(z) == "tglass"; }).length > 0; }),
    nvWhen(nvD(function (S2, J) {
      var n = Math.min(5, 1 + nvFamHome(S2)); J.gls = [];
      if (!nvTap(S2, "ktTap", 1)) return "end"; wtDraw(3, !wtCold());
      nvAllIn("ktSink", function (z) { return fuIK(z) == "tglass"; }).slice(0, n).forEach(function (z) { var st = fuSt(z); st.dirty = 0; st.tea = 0; if (nvGrab(S2, z)) J.gls.push(z); });
      J.washed = 1; return true; }, "تغسل الاستكانات"), function (S2, J) { return !J.none && !nvTGlassCt() && nvAllIn("ktSink", function (z) { return fuIK(z) == "tglass"; }).length > 0; }),
    nvWhen(nvW(1.5, "تغسل الاستكانات وتنشفها"), function (S2, J) { return !!J.washed; }),
    nvWhen(nvD(function (S2) { nvTap(S2, "ktTap", 0); return true; }), function (S2, J) { return !!J.washed; }),
    nvWhen(nvG(function (S2) { var f = nvCtFu(nvTGlassCt()); return f ? "fu:" + f : "ksink"; }, "يأخذ الاستكانات"), function (S2, J) { return !J.none && !J.washed && !!nvTGlassCt(); }),
    nvD(function (S2, J) {
      if (J.none || J.washed) return true;
      var have = nvAllIn("lvTable", function (z) { return fuIK(z) == "tglass" && !(FUST[z] || {}).dirty; }).length, n = Math.max(0, Math.min(5, 1 + nvFamHome(S2)) - have);
      J.gls = [];
      var ct = nvTGlassCt(); if (ct) nvAllIn(ct, function (z) { return fuIK(z) == "tglass" && !(FUST[z] || {}).dirty; }).forEach(function (z) { if (J.gls.length < n && nvGrab(S2, z)) J.gls.push(z); });
      return true; }, "يأخذ الاستكانات"),
    nvG("lvTea", "يضع الإبريق على الطاولة")
  ], [
    nvD(function (S2, J) { if (J.tp) { var sl = nvCarry(S2), i = sl.indexOf(J.tp); if (i >= 0) sl[i] = null; nvPut(J.tp, "lvTable", 0); } (J.gls || []).forEach(function (z) { if (nvHas(S2, z)) nvDrop(S2, z, "lvTable", 0); }); if (!J.none) { NV_TEA = { t: absMin(), mint: J.mint, by: S2.name }; nvSay(S2, nvLine2(S2, "teaReady", { mint: J.mint }), 1); } return true; })
  ]), { sticky: 1 });
}
var NV_TEA = null;   // إبريق شاي جاهز في غرفة المعيشة
// خزانة الاستكانات (حيث أكثرها نظيفًا)، لا المغسلة ولا طاولة القهوة ولا يد أحد
function nvTGlassCt() { var best = null, bn = 0; Object.keys(FUC).forEach(function (k) { if (/^nv/.test(k) || nvSkipCt(k) || k == "ktSink" || k == "lvTable") return; var n = nvAllIn(k, function (z) { return fuIK(z) == "tglass" && !(FUST[z] || {}).dirty; }).length; if (n > bn) { bn = n; best = k; } }); return best; }
function nvTeaCup(S) {
  var tp = nvItem("lv_teapot"); if (!tp || !NV_TEA || absMin() - NV_TEA.t > 90) return false;
  var a = hmAmt(tp) || 0; if (a < 120) return false;
  fuSt(tp).amt = Math.round(a - 130); FUICO2 = {}; S.b.thirst = nvC(S.b.thirst + 14); S.b.mood = nvC(S.b.mood + 2); S.b.stress = nvC(S.b.stress - 2);
  return true;
}

// ---------------------------------------------------------------------
// 15) الغسيل: السلتان → الغسالة بمسحوق حقيقي → الحبل بالمشابك (أو المجففة إن أمطرت) → الخزائن
// ---------------------------------------------------------------------
function nvLaundryN() { return nvAllIn("prHamp", hmWashable, 0).length + nvAllIn("hamper", hmWashable, 0).length; }
function nvLineOK() { var w = nvWxCache(); return !w.rain && !w.snow && !w.storm && w.T > 3 && nightAmt() < 0.25; }
function nvJobWash(S) {
  return nvJob("wash", "تجمع الغسيل", [
    nvG("fu:prHamp", "تجمع الغسيل من سلة الغرفة"),
    nvD(function (S2, J) { J.n = 0; nvAllIn("prHamp", hmWashable, 0).slice(0, 7).forEach(function (z) { if (nvGrab(S2, z)) J.n++; }); return true; }),
    nvG("hamper", "تجمع الغسيل من السلة تحت"),
    nvD(function (S2, J) { nvAllIn("hamper", hmWashable, 0).concat(nvHpFloor()).forEach(function (z) { if (nvCarry(S2).filter(Boolean).length < 8 && (nvHpLift(z) ? nvPut(z, NV_CTK[S2.P.voice].c, 0) : nvGrab(S2, z))) J.n++; }); if (!nvHpFloor().length) S2.odd.washDue = 0; return true; }),
    nvG("washer", "تضع الغسيل في الغسالة"),
    nvD(function (S2, J) {
      if (FUS.wEnd) return "fail";
      FUS.wDoor = 1; fuClearCache("washer");
      nvCarry(S2).slice().forEach(function (z) { if (z && hmWashable(z)) nvDrop(S2, z, "washer", 0); });
      var det = nvItem("ln_det"); if (det && (hmAmt(det) || 0) >= 30) { hmUse(det, 60); FUS.wDet = 60; } else { FUS.wDet = 0; nvWantBuy(S2, "ln_det"); nvMem(S2, "obs", "نفد مسحوق الغسيل؛ غسلتُ بالماء فقط.", { s: 0.4 }); }
      if (det && nvLow("ln_det")) nvWantBuy(S2, "ln_det");
      FUS.wProg = 40; FUS.wDoor = 0; fuClearCache("washer");
      if (!hxOn("washer")) { J.dead = 1; nvMem(S2, "obs", "الغسالة لا تعمل: " + hxWhy("washer") + ".", { s: 0.6 }); nvSay(S2, nvLine2(S2, "washerDead"), 1); return true; }
      var d = { 30: 35, 40: 50, 60: 70 }[FUS.wProg]; FUS.wDur = d; FUS.wEnd = absMin() + d; FUS.wDone = 0; fuClearCache("washer"); nvSnd("beep", S2.e);
      S2.day.wash = 1; nvMem(S2, "act", "شغّلتُ الغسالة: " + arCount(J.n || 0, "قطعة", "قطعتين", "قطع") + " على أربعين درجة.", { s: 0.2 });
      return true; }, "تشغّل الغسالة")
  ], { sticky: 1 });
}
function nvPegs(n) {   // مشابك من الحبل نفسه، وإلا من الكيس فوق الغسالة
  var got = [], L = FUC.line.s[1].slots, bag = nvItem("ln_pegbag"), B = bag ? fuItemCt(bag) : null;
  while (got.length < n) {
    var i = -1; for (var q = 0; q < L.length; q++) if (L[q]) { i = q; break; }
    if (i >= 0) { got.push(L[i]); L.splice(i, 1); continue; }
    if (B) { var bs = B.s[0].slots, j = -1; for (var r = 0; r < bs.length; r++) if (bs[r]) { j = r; break; } if (j >= 0) { got.push(bs[j]); bs.splice(j, 1); continue; } }
    break;
  }
  return got;
}
function nvJobHang(S) {
  var line = nvLineOK();
  return nvJob("hang", line ? "تنشر الغسيل" : "تضع الغسيل في المجففة", [
    nvG("washer", "تُخرج الغسيل المبلول"),
    nvD(function (S2, J) { FUS.wDoor = 1; fuClearCache("washer"); J.L = nvAllIn("washer", null, 0); J.L.forEach(function (z) { nvGrab(S2, z); }); FUS.wDone = 0; FUS.wDoor = 0; fuClearCache("washer"); return true; }),
    nvWhen(nvG("line", "تنشر الغسيل على الحبل"), function () { return line; }),
    nvWhen(nvD(function (S2, J) {
      var sl = FUC.line.s[0].slots, n = 0;
      while (sl.length < 8) sl.push(null);
      nvCarry(S2).slice().forEach(function (z) {
        if (!z || !hmWashable(z)) return; var slot = sl.indexOf(null); if (slot < 0) return;
        var need = fuIK(z) == "socks" ? 1 : 2, pegs = nvPegs(need); if (pegs.length < need) { pegs.forEach(function (p) { FUC.line.s[1].slots.push(p); }); return; }
        var cs = nvCarry(S2), ci = cs.indexOf(z); if (ci >= 0) cs[ci] = null;
        var s = fuSt(z); s.pegs = pegs; s.line = 1; sl[slot] = z; n++;
      });
      fuAfter("line"); nvSnd("cloth", S2.e); J.n = n; return true; }, "تثبّت الغسيل بالمشابك"), function () { return line; }),
    nvWhen(nvW(function (S2, J) { return Math.max(1, (J.n || 0) * 0.6); }, "تنشر الغسيل على الحبل"), function () { return line; }),
    nvWhen(nvG("dryer", "تضع الغسيل في المجففة"), function (S2) { return !line || nvCarry(S2).some(function (z) { return z && hmWashable(z); }); }),
    nvWhen(nvD(function (S2) {
      FUS.dDoor = 1; nvCarry(S2).slice().forEach(function (z) { if (z && hmWashable(z)) nvDrop(S2, z, "dryer", 0); });
      if (FUS.dLint > 0.6) { FUS.dLint = 0.05; nvMem(S2, "act", "نظفتُ فلتر الوبر في المجففة.", { s: 0.1 }); }
      FUS.dDoor = 0; fuClearCache("dryer");
      if (!hxOn("dryer")) { nvMem(S2, "obs", "المجففة لا تعمل: " + hxWhy("dryer") + ".", { s: 0.6 }); return true; }
      var d = FUS.dLint > 0.6 ? 75 : 50; FUS.dDur = d; FUS.dEnd = absMin() + d; FUS.dDone = 0; fuClearCache("dryer"); nvSnd("beep", S2.e); return true; }, "تشغّل المجففة"), function (S2) { return !line || nvAllIn("dryer", null, 0).length == 0 && nvCarry(S2).some(function (z) { return z && hmWashable(z); }); })
  ], { sticky: 1 });
}
// تنزيل الغسيل الناشف (أو المبلول إن بدأ المطر) وطيّه وإرجاعه لأصحابه
function nvLineDry() { return FUC.line.s[0].slots.filter(function (z) { return z && (fuSt(z).wet || 0) < 0.15; }); }
function nvLineAny() { return FUC.line.s[0].slots.filter(function (z) { return z; }); }
function nvJobFold(S, rainy) {
  return nvJob("fold", rainy ? "تُدخل الغسيل قبل المطر" : "تطوي الغسيل الجاف", [
    nvWhen(nvG("line", "تنزّل الغسيل عن الحبل"), function () { return nvLineAny().length > 0; }),
    nvWhen(nvD(function (S2) {
      var L = FUC.line.s[0].slots;
      for (var i = 0; i < L.length; i++) { var z = L[i]; if (!z) continue; var s = fuSt(z); if (!rainy && (s.wet || 0) >= 0.15) continue; if (nvCarry(S2).filter(Boolean).length >= 8) break;
        (s.pegs || []).forEach(function (p) { if (PKDEF[p]) FUC.line.s[1].slots.push(p); }); s.pegs = null; s.line = 0; L[i] = null; nvPut(z, NV_CTK[S2.P.voice].c, 0); }
      fuAfter("line"); nvSnd("cloth", S2.e); return true; }, "تنزّل الغسيل"), function () { return nvLineAny().length > 0; }),
    nvWhen(nvG("dryer", "تُخرج الغسيل من المجففة"), function () { return FUS.dDone || (!FUS.dEnd && nvAllIn("dryer", null, 0).length > 0); }),
    nvWhen(nvD(function (S2) { FUS.dDoor = 1; nvAllIn("dryer", null, 0).forEach(function (z) { if (nvCarry(S2).filter(Boolean).length < 8) nvGrab(S2, z); }); FUS.dDone = 0; FUS.dDoor = 0; fuClearCache("dryer"); return true; }), function () { return FUS.dDone || (!FUS.dEnd && nvAllIn("dryer", null, 0).length > 0); }),
    // الطي والإرجاع: غرفة الوالدين، غرفة نادين، غرفة الأولاد، والحمام (المناشف)
    nvWhen(nvG("fu:prWard", "تطوي الملابس وتعيدها للخزانة"), function (S2) { return nvCarryFor(S2, ["prWard", "prChest", "lvCoat"]).length > 0; }),
    nvD(function (S2) { nvPutAwayClothes(S2, ["prWard", "prChest", "lvCoat"]); return true; }),
    nvWhen(nvG("fu:ndWard", "تضع ملابس نادين في خزانتها"), function (S2) { return nvCarryFor(S2, ["ndWard"]).length > 0; }),
    nvD(function (S2) { nvPutAwayClothes(S2, ["ndWard"]); return true; }),
    nvWhen(nvG("fu:ward", "تضع ملابس أمير وستيفن في خزانتهما"), function (S2) { return nvCarryFor(S2, ["ward", "drs1", "drs2", "drs3"]).length > 0; }),
    nvD(function (S2) { nvPutAwayClothes(S2, ["ward", "drs1", "drs2", "drs3"]); return true; }),
    nvWhen(nvG("fu:gbRail", "تعلّق المناشف"), function (S2) { return nvCarry(S2).some(function (z) { return z; }); }),
    nvD(function (S2) { nvCarry(S2).slice().forEach(function (z) { if (!z) return; var h = nvHome(z); var ct = h && FUC[h[0]] ? h : (/towel/.test(fuIK(z)) ? ["gbRail", 0] : ["hamper", 0]); nvDrop(S2, z, ct[0], ct[1]); }); S2.day.fold = 1; return true; }, "ترتّب ما بقي")
  ], { sticky: 1 });
}
function nvCarryFor(S, cts) { return nvCarry(S).filter(function (z) { var h = z && nvHome(z); return h && cts.indexOf(h[0]) >= 0; }); }
function nvPutAwayClothes(S, cts) { nvCarryFor(S, cts).forEach(function (z) { var h = nvHome(z), s = fuSt(z); s.fold = 1; nvDrop(S, z, h[0], h[1]); }); nvSnd("cloth", S.e); }


// ---------------------------------------------------------------------
// 16) من الحاوية إلى قطعة الأثاث: أين يقف من يريد غرضًا موجودًا في مكان ما
// ---------------------------------------------------------------------
var NV_CTFU = null;
function nvCtFu(ct) {
  if (!NV_CTFU) { NV_CTFU = {}; FU.forEach(function (o) { if (o.ct && !NV_CTFU[o.ct]) NV_CTFU[o.ct] = o.id; }); }
  return NV_CTFU[ct] || (FUID[ct] ? ct : null);
}
function nvItemSpot(id, d) {
  d = d || 0; var w = nvFind(id); if (!w || d > 3) return null;
  if (w.k.indexOf("i:") == 0) return nvItemSpot(w.k.slice(2), d + 1);
  if (w.k.indexOf("nvC_") == 0 || w.k.indexOf("nvW_") == 0) return null;
  if (w.k == "fridge" || w.k == "frNote") return "fridge";
  if (w.k == "ktSink") return "ksink";
  if (w.k == "ktStove") return "stove";
  var f = nvCtFu(w.k); return f ? "fu:" + f : null;
}
// شبكة أرض حرة لكل طابق (خانة = وحدة واحدة): أرضية مكشوفة بلا أثاث — تُبنى مرة ويُعاد بناؤها إن تحرّك الأثاث
var NV_BG = {};
function nvBgSig(b, f) { var s = 0; FU.forEach(function (o) { if (o.hit && o.b == b.id && (o.f || 0) == f) s = (s * 31 + Math.round(o.x * 7 + o.y * 13 + o.w * 3 + o.d)) % 1e9; }); return s; }
function nvBgGrid(b, f) {
  var key = b.id + "|" + f, G = NV_BG[key], sig = nvBgSig(b, f);
  if (G && G.sig == sig) return G;
  var W = Math.ceil(b.w * CS), H = Math.ceil(b.h * CS), a = new Uint8Array(W * H);
  for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) { var ch = nvCellCh(b, f, b.x + x + 0.5, b.y + y + 0.5); a[y * W + x] = ch == "." ? 1 : 0; }
  FU.forEach(function (o) {
    if (!o.hit || o.b != b.id || (o.f || 0) != f) return;
    var x0 = Math.max(0, Math.floor(o.x - 0.8)), x1 = Math.min(W - 1, Math.ceil(o.x + o.w + 0.8)), y0 = Math.max(0, Math.floor(o.y - 0.3)), y1 = Math.min(H - 1, Math.ceil(o.y + o.d + 0.8));
    for (var yy = y0; yy <= y1; yy++) for (var xx = x0; xx <= x1; xx++) a[yy * W + xx] = 0;
  });
  return (NV_BG[key] = { sig: sig, W: W, H: H, a: a });
}
function nvBgFree(G, b, x, y) { var lx = Math.floor(x - b.x), ly = Math.floor(y - b.y); return lx >= 0 && ly >= 0 && lx < G.W && ly < G.H && G.a[ly * G.W + lx] == 1; }

// ---------------------------------------------------------------------
// 17) الصلاة: سجادة حقيقية تُفرش على أرض فارغة باتجاه القبلة (الشمال)، ثم الركعات والتسبيح، ثم تُطوى وتعود
//     الجماعة: كريم إمامًا في غرفة المعيشة، والرجال خلفه، والنساء خلفهم
// ---------------------------------------------------------------------
// أماكن فرش إضافية (للشخصيات وللضيوف) بجانب الثلاثة الأصلية
var NV_SPN0 = PR_SPN;
for (var _q = NV_SPN0; _q < NV_SPN0 + 6; _q++) {
  fuCt("prSp" + _q, "سجادة صلاة مفروشة", [["على الأرض", "prayer", [], 1]]); FUC["prSp" + _q].cap = 3;
  fuAdd({ id: "prSp" + _q, kind: "psprd", n: "سجادة صلاة مفروشة", f: 1, x: 0, y: 0, w: 7, d: 11, H: 0, flat: 1, hit: false, sp: _q });
  FUS["sp" + _q + "x"] = 0; FUS["sp" + _q + "y"] = 0; FUS["sp" + _q + "f"] = 1; FUS["sp" + _q + "b"] = BID.s4.i;
}
PR_SPN = NV_SPN0 + 6;
var NV_MATC = {};
function nvMatOver(b, f, x, y, skip) {
  for (var i = 0; i < PR_SPN; i++) { if (i === skip || !prSpItem(i)) continue; var o = FUID["prSp" + i]; if ((o.f || 0) != f || o.b != b.id) continue; var ox = b.x + o.x, oy = b.y + o.y; if (x < ox + 7.6 && x + 7.6 > ox && y < oy + 11.6 && y + 11.6 > oy) return true; }
  return false;
}
// هل تتسع الأرض لسجادة (7×11) زاويتها العليا (x,y)؟ والمصلي يقف عند (x+3.5, y+10)
function nvMatFits(G, b, f, x, y, rk, skip) {
  for (var yy = y + 0.5; yy <= y + 11; yy += 2.6) for (var xx = x + 0.4; xx <= x + 6.8; xx += 2.1) if (!nvBgFree(G, b, xx, yy)) return false;
  if (rk && hmRoomK({ x: x + 3.5, y: y + 5.5, floor: f }) != rk) return false;
  return !nvMatOver(b, f, x, y, skip);
}
// أقرب مكان حر لسجادة من نقطة بداية (بحث حلقي)، والنتيجة تُحفظ حتى يتغير الأثاث
function nvMatSpot(rk, f, seed, rows) {
  var b = BID.s4, G = nvBgGrid(b, f), key = rk + "|" + f + "|" + Math.round(seed.x) + "," + Math.round(seed.y) + "|" + (rows ? rows.length : 0), c = NV_MATC[key];
  var fitAll = function (x, y) { if (!nvMatFits(G, b, f, x, y, rk)) return false; if (rows) for (var i = 0; i < rows.length; i++) if (!nvMatFits(G, b, f, x + rows[i][0], y + rows[i][1], rk)) return false; return true; };
  if (c && c.sig == G.sig && fitAll(c.x, c.y)) return c;
  for (var r = 0; r <= 48; r += 2) {
    var best = null, bd = 1e9;
    for (var dx = -r; dx <= r; dx += 2) for (var dy = -r; dy <= r; dy += 2) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) != r) continue;
      var x = seed.x - 3.5 + dx, y = seed.y - 10 + dy;
      if (!nvBgFree(G, b, x + 3.5, y + 5.5) || !fitAll(x, y)) continue;
      var d = Math.hypot(dx, dy); if (d < bd) { bd = d; best = { x: x, y: y, f: f, sig: G.sig }; }
    }
    if (best) { NV_MATC[key] = best; return best; }
  }
  return null;
}
function nvMatFree() { for (var i = 0; i < PR_SPN; i++) if (!prSpItem(i)) return i; return -1; }
// يفرش السجادة التي يحملها في المكان T (الزاوية العليا بإحداثيات العالم)
function nvMatSpread(S, id, T) {
  var i = nvMatFree(); if (i < 0 || !id) return -1;
  var b = BID.s4;
  FUS["sp" + i + "b"] = b.i; FUS["sp" + i + "f"] = T.f; FUS["sp" + i + "x"] = Math.round((T.x - b.x) * 2) / 2; FUS["sp" + i + "y"] = Math.round((T.y - b.y) * 2) / 2;
  var sl = nvCarry(S), ci = sl.indexOf(id); if (ci >= 0) sl[ci] = null; else nvTake(id);
  FUC["prSp" + i].s[0].slots = [id]; prSpSync(i); fuClearCache("prSp" + i); nvSnd("cloth", S.e);
  S.mat = i; S.matId = id; return i;
}
// يطويها ويحملها (أو تعود مكانها مباشرة إن انقطعت الصلاة)
function nvMatFold(S, abort) {
  var i = S.mat; if (i == null) return; S.mat = null;
  var id = prSpItem(i);
  if (id && id == S.matId) {
    FUC["prSp" + i].s[0].slots = [null]; fuClearCache("prSp" + i); nvSnd("cloth", S.e);
    if (abort) { var h = nvHome(id); if (!h || !nvPut(id, h[0], h[1])) nvPut(id, NV_CTK[S.P.voice].c, 0); }
    else nvPut(id, NV_CTK[S.P.voice].c, 0);
  }
}
// أي سجادة يصلي عليها: سجادته، وإن لم يجدها فسجادة ضيوف من غرفة المعيشة، وإلا يصلي على أرض نظيفة
function nvMatChoose(S) {
  var own = S.P.mat;
  if (own && PKDEF[own] && !FUGONE[own] && nvFind(own) && !nvHeldByPl(own) && !/^prSp/.test(nvFind(own).k)) return own;
  if (own && nvHeldByPl(own) && !S.day.matAsk) { S.day.matAsk = 1; S.ask = { k: "mat", t: absMin(), id: own }; nvSay(S, nvLine2(S, "matWithP"), 0); }
  var g = ["lv_rugG1#1", "lv_rugG2#1"].filter(function (z) { return PKDEF[z] && !FUGONE[z] && nvFind(z) && !/^prSp/.test(nvFind(z).k) && !nvHeldByPl(z); })[0];
  return g || null;
}
// مراحل الركعة بالدقائق: قيام وقراءة، ركوع، سجود، جلوس، سجود — ثم التشهد الأخير
var NV_RAKM = 1.25;
function nvPrayPose(S, el, rk) {
  var e = S.e, tot = rk * NV_RAKM;
  if (el >= tot) { if (e.pose != "sitf") e.pose = "sitf"; e.dir = "N"; return el >= tot + 0.9; }
  var p = (el % NV_RAKM) / NV_RAKM, sit = p >= 0.58;
  if (sit && e.pose != "sitf") { e.pose = "sitf"; e.ft = 0; } else if (!sit && e.pose) { e.pose = null; e.act = "idle"; }
  e.dir = "N"; return false;
}
function nvPrayLabel(S, J) {
  var el = J.pt0 != null ? absMin() - J.pt0 : 0, rk = NV_RAK[J.pk] || 2, n = Math.min(rk, Math.floor(el / NV_RAKM) + 1);
  if (el >= rk * NV_RAKM) return "يجلس للتشهد ثم يسلّم";
  var p = (el % NV_RAKM) / NV_RAKM;
  return "يصلي " + NV_PRN[J.pk] + " · الركعة " + n + " من " + rk + (p < 0.45 ? " (قيام)" : p < 0.58 ? " (ركوع)" : p < 0.72 ? " (سجود)" : p < 0.84 ? " (جلوس)" : " (سجود)");
}
// هل السجادة ما زالت مفروشة؟ (ستيفن قد يطويها ويأخذها)
function nvMatGone(S) { return S.mat != null && prSpItem(S.mat) != S.matId; }
function nvMatLost(S) {
  var id = S.matId; S.mat = null;
  S.b.puzzle = nvC(S.b.puzzle + 12); S.b.mood = nvC(S.b.mood - 5);
  var byP = nvHeldByPl(id);
  nvSay(S, nvLine2(S, byP ? "matTakenP" : "matTaken"), 1);
  if (byP) { nvRelAdd(S, NV_ST, -2, -4, -3, 10, "طوى ستيفن سجادتي وأخذها وأنا أصلي."); S.ask = { k: "mat", t: absMin(), id: id }; }
  else nvMem(S, "anom", "اختفت سجادتي من تحتي وأنا أصلي.", { s: 0.8 });
}
// خطوات الصلاة الفردية الكاملة: الوضوء، اللبس (إسدال ليلى)، إحضار السجادة، الفرش، الصلاة، التسبيح، الطي والإرجاع
function nvPraySteps(S, pk, where, o) {
  o = o || {};
  var st = [];
  st.push(nvD(function (S2, J) { J.pk = pk; J.needW = !nvWuduOk(S2); return true; }));
  // الوضوء إن انتقض (يُقرر مرة في أول المهمة، حتى لا تُترك خطوات الخروج من الحمام بعد أن يتوضأ)
  var wud = nvWuduSteps(S); wud.forEach(function (q) { var w0 = q.when; q.when = function (S2, J) { return !!J.needW && (!w0 || w0(S2, J)); }; st.push(q); });
  // ليلى: إسدال الصلاة من الصندوق
  if (S.P.isdal) {
    st.push(nvWhen(nvG(function (S2) { return nvItemSpot(S2.P.isdal) || "chest"; }, "تأخذ إسدال الصلاة"), function (S2) { return !!nvFind(S2.P.isdal) && nvWornL(S2).indexOf(S2.P.isdal) < 0 && !nvHeldByPl(S2.P.isdal); }));
    st.push(nvWhen(nvD(function (S2) { nvWear(S2, S2.P.isdal); nvLookSync(S2); S2.isdalOn = 1; return true; }, "تلبس إسدال الصلاة"), function (S2) { return !!nvFind(S2.P.isdal) && nvWornL(S2).indexOf(S2.P.isdal) < 0 && !nvHeldByPl(S2.P.isdal); }));
  }
  // السجادة
  st.push(nvD(function (S2, J) { J.mat = nvMatChoose(S2); return true; }));
  st.push(nvWhen({ k: "go", to: function (S2, J) { return nvItemSpot(J.mat); }, a: "يأخذ سجادة الصلاة" }, function (S2, J) { return J.mat && !nvHas(S2, J.mat) && !!nvItemSpot(J.mat); }));
  st.push(nvWhen(nvD(function (S2, J) { if (!nvGrab(S2, J.mat)) J.mat = null; return true; }, "يأخذ سجادة الصلاة"), function (S2, J) { return !!J.mat; }));
  // المكان
  st.push(nvD(function (S2, J) {
    var T = typeof where == "function" ? where(S2, J) : where; if (!T) return "fail";
    J.matT = T; J.stand = { b: BID.s4, f: T.f, x: T.x + 3.5, y: T.y + 10, face: "N" }; return true; }));
  st.push({ k: "go", to: function (S2, J) { return J.stand; }, a: "يذهب إلى مكان الصلاة" });
  st.push(nvD(function (S2, J) { if (J.mat) { if (nvMatOver(BID.s4, J.matT.f, J.matT.x, J.matT.y)) { var T2 = nvMatSpot(hmRoomK(S2.e), J.matT.f, { x: J.matT.x + 3.5, y: J.matT.y + 10 }); if (T2) { J.matT = T2; J.stand = { b: BID.s4, f: T2.f, x: T2.x + 3.5, y: T2.y + 10, face: "N" }; S2.e.x = J.stand.x; S2.e.y = J.stand.y; } }
    nvMatSpread(S2, J.mat, J.matT); } S2.e.dir = "N"; S2.praying = 1; return true; }, "يفرش سجادة الصلاة باتجاه القبلة"));
  if (o.wait) st.push(nvD(o.wait, function (S2) { return "ينتظر الإمام"; }));
  // الركعات (يتابع الإمام في الجماعة)
  st.push(nvD(function (S2, J) {
    if (J.pt0 == null) J.pt0 = o.start ? o.start(S2, J) : absMin();
    if (J.pt0 == null || absMin() < J.pt0) { S2.e.dir = "N"; return false; }
    if (nvMatGone(S2)) { nvMatLost(S2); }
    return nvPrayPose(S2, absMin() - J.pt0, NV_RAK[pk] || 2);
  }, function (S2) { return nvPrayLabel(S2, S2.job || {}); }));
  st.push(nvD(function (S2, J) {
    S2.praying = 0; S2.day.pr[pk] = absMin(); S2.b.faith = nvC(S2.b.faith + 22); S2.b.stress = nvC(S2.b.stress - 6); S2.b.mood = nvC(S2.b.mood + 3);
    if (o.done) o.done(S2, J);
    nvMem(S2, "act", "صلّيتُ " + NV_PRN[pk] + (o.jama ? " جماعةً" : "") + (J.late ? " متأخرًا" : "") + ".", { s: 0.15 });
    return true; }, "يسلّم"));
  // التسبيح: كريم وليلى بمسبحتيهما، والباقون قليلًا
  st.push(nvD(function (S2, J) {
    var tb = { karim: "pr_tasbih#1", layla: "pr_tasbihL#1" }[S2.P.voice]; J.tb = tb && nvFind(tb) && !nvHeldByPl(tb) && !nvHas(S2, tb) ? tb : null;
    if (S2.e.pose != "sitf") { S2.e.pose = "sitf"; S2.e.ft = 0; } return true; }));
  st.push(nvW(function (S2) { return S2.P.tr.pious > 0.8 ? 3 : S2.P.tr.pious > 0.5 ? 1.5 : 0.5; }, function (S2) { return S2.P.voice == "karim" || S2.P.voice == "layla" ? "يسبّح بعد الصلاة" : "يدعو قليلًا"; }));
  st.push(nvD(function (S2) { S2.e.pose = null; S2.e.act = "idle"; nvMatFold(S2, false); S2.b.faith = nvC(S2.b.faith + 4); return true; }, "يطوي سجادة الصلاة"));
  // إعادة السجادة والإسدال إلى مكانهما
  st.push(nvWhen({ k: "go", to: function (S2, J) { var h = nvHome(S2.matId || J.mat); return h ? (h[0] == "lvTV" ? "fu:lvTV" : "fu:" + (nvCtFu(h[0]) || h[0])) : null; }, a: "يعيد سجادة الصلاة" }, function (S2, J) { return !!(J.mat && nvHas(S2, J.mat) && nvHome(J.mat)); }));
  st.push(nvD(function (S2, J) { if (J.mat && nvHas(S2, J.mat)) nvPutHome(S2, J.mat); return true; }, "يعيد سجادة الصلاة"));
  if (S.P.isdal) {
    st.push(nvWhen(nvG("chest", "تخلع إسدال الصلاة"), function (S2) { return nvWornL(S2).indexOf(S2.P.isdal) >= 0; }));
    st.push(nvWhen(nvD(function (S2) { var W = FUC[NV_CTK[S2.P.voice].w].s[0].slots, i = W.indexOf(S2.P.isdal); if (i >= 0) { W[i] = null; var h = nvHome(S2.P.isdal); nvPut(S2.P.isdal, h ? h[0] : "prChest", h ? h[1] : 0); } nvLookSync(S2); return true; }, "تطوي الإسدال"), function (S2) { return nvWornL(S2).indexOf(S2.P.isdal) >= 0; }));
  }
  return st;
}
// أين يصلي كل واحد منفردًا (السجادة قرب مكانها): غرفة الوالدين، غرفة الأولاد، وغرفة المعيشة لنادين (سجادتها هناك)
var NV_PRSEED = { karim: ["parents", 1, { x: 60, y: 196 }], layla: ["parents", 1, { x: 70, y: 186 }], amir: ["bro", 1, { x: 118, y: 62 }], nadine: ["living", 0, { x: 72, y: 160 }] };
function nvPrayWhere(S) {
  var q = NV_PRSEED[S.P.voice], b = BID.s4; return nvMatSpot(q[0], q[1], { x: b.x + q[2].x, y: b.y + q[2].y });
}
function nvJobPray(S, pk) {
  return nvJob("pray", "يستعد لصلاة " + NV_PRN[pk], nvLitIn(S, NV_PRSEED[S.P.voice][0]).concat(nvPraySteps(S, pk, function (S2) { return nvPrayWhere(S2); })), { sticky: 1, pray: pk });
}
// ---- الجماعة: كريم ينادي، ويفرش في المقدمة، ومن يسمع يأتي ويصطف ----
var NV_JAMA = null;   // { k, t, st: call|wait|pray|done, T (مكان الإمام), row: {name: [dx,dy]}, t0, pl }
var NV_ROWS = [[-4.2, 12.4], [4.2, 12.4], [-4.2, 24.8], [4.2, 24.8]];   // الصف الثاني للرجال، والثالث للنساء
function nvJamaRow(name) {
  var men = ["أمير نجيم", NV_ST], i = men.indexOf(name);
  if (i >= 0) return NV_ROWS[i];
  return name == "ليلى نجيم" ? NV_ROWS[2] : NV_ROWS[3];
}
function nvJamaSpot() { var b = BID.s4; return nvMatSpot("living", 0, { x: b.x + 76, y: b.y + 152 }, NV_ROWS); }
function nvJobImam(S, pk) {
  return nvJob("imam", "ينادي للصلاة", [
    nvD(function (S2) {
      var T = nvJamaSpot(); if (!T) return "fail";
      NV_JAMA = { k: pk, t: absMin(), st: "call", T: T, by: S2.name, who: {}, pl: null };
      nvSay(S2, nvLine2(S2, "jamaCall", { k: pk }), 2);
      Object.keys(NV).forEach(function (n) { var O = NV[n]; if (O !== S2 && !O.away && !O.e.asleep && nvClarity(S2.e, O.e, 2) > 0.12) O.jamaHeard = absMin(); });
      if (player && !player.asleep && nvHomeE(player) && nvClarity(S2.e, player, 2) > 0.15) { NV_JAMA.pl = { inv: absMin() }; S2.ask = { k: "jama", t: absMin(), pk: pk }; }
      return true; }, "ينادي للصلاة")
  ].concat(nvLitIn(S, "living"), nvPraySteps(S, pk, function () { return NV_JAMA && NV_JAMA.T; }, {
    jama: 1,
    // ينتظر المصلين قليلًا (ومن قال إنه سيأتي)، ثم يكبّر
    wait: function (S2, J) {
      if (!NV_JAMA) return true; NV_JAMA.st = "wait";
      var el = absMin() - NV_JAMA.t, all = Object.keys(NV_JAMA.who).every(function (n) { return NV_JAMA.who[n].ready; });
      var plWait = NV_JAMA.pl && NV_JAMA.pl.yes && !NV_JAMA.pl.on;
      if ((all && !plWait && el >= 2) || el >= (plWait ? 7 : 5)) { NV_JAMA.st = "pray"; NV_JAMA.t0 = absMin() + 0.1; nvSay(S2, "الله أكبر", 1); return true; }
      return false; },
    start: function () { return NV_JAMA ? NV_JAMA.t0 : absMin(); },
    done: function (S2) { if (!NV_JAMA) return; NV_JAMA.st = "done"; nvSay(S2, "السلام عليكم ورحمة الله", 1); nvJamaEnd(S2); }
  })), { sticky: 1, pray: pk, end: function (S2, J, ab) { if (ab && NV_JAMA && NV_JAMA.by == S2.name) NV_JAMA.st = "done"; } });
}
// من يصلي خلف الإمام: يتوضأ ويحضر سجادته ويصطف في مكانه من الصف
function nvJobFollow2(S) {
  var pk = NV_JAMA ? NV_JAMA.k : "maghrib";
  if (NV_JAMA) NV_JAMA.who[S.name] = { ready: 0 };
  return nvJob("jama", "ذاهب لصلاة الجماعة", nvLitIn(S, "living").concat(nvPraySteps(S, pk, function (S2) { if (!NV_JAMA || NV_JAMA.st == "done") return null; var r = nvJamaRow(S2.name); return { x: NV_JAMA.T.x + r[0], y: NV_JAMA.T.y + r[1], f: 0 }; }, {
    jama: 1,
    wait: function (S2) { if (!NV_JAMA || NV_JAMA.st == "done") return true; if (NV_JAMA.who[S2.name]) NV_JAMA.who[S2.name].ready = 1; return NV_JAMA.st == "pray"; },
    start: function (S2, J) { if (!NV_JAMA) return absMin(); if (absMin() - NV_JAMA.t0 > NV_RAKM) J.late = 1; return NV_JAMA.t0 + 0.08; },
    done: function (S2) { nvRelAdd(S2, NV_JAMA ? NV_JAMA.by : "", 1, 0, 1, 0, ""); }
  })), { sticky: 1, pray: pk });
}
// بعد السلام: من صلّى معنا ومن غاب (ستيفن وقف على سجادة في الصف؟)
function nvJamaEnd(S) {
  var J = NV_JAMA; if (!J) return;
  var names = Object.keys(J.who).filter(function (n) { return J.who[n].ready; });
  if (J.pl && J.pl.on) {
    names.push(NV_ST);
    Object.keys(NV).forEach(function (n) { var O = NV[n]; if (O.away) return; nvRelAdd(O, NV_ST, 3, 2, 3, -2, ""); if (O.P.voice == "layla") { O.b.mood = nvC(O.b.mood + 8); O.b.stress = nvC(O.b.stress - 6); } });
    nvMem(S, "rel", "صلّى ستيفن معنا " + NV_PRN[J.k] + " جماعة.", { who: NV_ST, s: 0.7 });
    nvLater(2600, function () { nvSay(S, nvLine2(S, "jamaThanksP"), 0); });
  } else if (J.pl && J.pl.yes) { nvRelAdd(S, NV_ST, 0, -2, -1, 3, "قال ستيفن إنه سيصلي معنا ثم لم يأتِ."); var L = NV["ليلى نجيم"]; if (L && !L.away) { L.b.stress = nvC(L.b.stress + 4); nvMem(L, "rel", "وعد ستيفن أن يصلي معنا ولم يأتِ… قلبي عليه.", { who: NV_ST, s: 0.6 }); } }
  J.names = names; J.end = absMin();
}
// ستيفن في الصف: يكفي أن يقف على سجادة مفروشة في مكان من الصف بعد التكبير
function nvJamaPl() {
  var J = NV_JAMA; if (!J || !J.pl || J.st != "pray" || J.pl.on || !player) return;
  var o = prOnSp(); if (!o || (o.f || 0) != 0) return;
  var b = BID.s4, ox = b.x + o.x, oy = b.y + o.y;
  if (Math.abs(oy - J.T.y) > 30 || Math.abs(ox - J.T.x) > 14 || oy < J.T.y + 6) return;
  J.pl.on = absMin();
}

// ---------------------------------------------------------------------
// 18) اللبس بحسب الوقت: العمل، البيت، المدرسة، الجامعة، الخروج، النوم — من الخزانة الحقيقية
// ---------------------------------------------------------------------
function nvCold() { var w = nvWxCache(); return w.T <= 13 || w.snow || season == 3; }
// كل قطعة: [الأنواع، المفضل، شرط]
var NV_FIT = {
  karim: {
    work: [["under"], ["socks"], ["vest"], ["shirt", /wshirt/], ["pants"]],
    home: [["under"], ["vest"], ["thobe", function () { return nvDow(absMin()) == 5 ? /thobe_w/ : /thobe_g/; }]],
    out: [["under"], ["socks"], ["vest"], ["thobe", /thobe_w/]]
  },
  layla: {
    home: [["under"], ["socks"], ["dress", /hdress/]],
    out: [["under"], ["socks"], ["dress", /dress_[bg]/], ["hijab", function () { return nvDow(absMin()) % 2 ? /hijab1/ : /hijab2/; }], ["abaya", /pl_abaya/]]
  },
  amir: {
    uni: [["under"], ["socks"], ["shirt", /shirt_blue/], ["pants", /pants_grey|jeans/], ["sweater", null, nvCold]],
    home: [["under"], ["socks"], ["shirt"], ["pants", /jeans/], ["sweater", null, nvCold]],
    sleep: [["under"], ["pajama"]]
  },
  nadine: {
    school: [["under"], ["socks", /sock_w/], ["shirt", /schshirt/], ["pinafore"], ["sweater", /cardi/, nvCold]],
    home: [["under"], ["socks"], ["dress", /nd_dress/], ["sweater", /sw_lilac|cardi/, nvCold]],
    sleep: [["under"], ["pajama"]]
  }
};
function nvFitList(S, kind) {
  var D = (NV_FIT[S.P.voice] || {})[kind] || (NV_FIT[S.P.voice] || {}).home || [], L = [];
  D.forEach(function (q) {
    if (q[2] && !q[2]()) return;
    var k = q[0], pref = typeof q[1] == "function" ? q[1]() : q[1];
    var cur = nvWornK(S, k), cs = cur && FUST[cur];
    var curOk = cur && (!cs || ((cs.dirt || 0) < 0.45 && (cs.wet || 0) < 0.3)) && (!pref || pref.test(cur));
    if (k == "under" && S.day.fresh) curOk = false;   // بعد الاستحمام: ملابس داخلية نظيفة
    if (curOk) { L.push(cur); return; }
    var z = (pref && nvPickCl(S, [k], kind + k, function (id) { return pref.test(id); })) || nvPickCl(S, [k], kind + k);
    if (z) L.push(z); else if (cur) L.push(cur);
  });
  return L;
}
// يبدّل ملابسه في غرفته (ويطلب من ستيفن الخروج إن كان معه — إلا أمير، فهما أخوان في غرفة واحدة)
function nvJobDress(S, kind, label) {
  return nvJob("dress", label || "يبدّل ملابسه", [
    nvG(S.P.sp.ward ? "ward" : "fu:" + S.P.ward, "يفتح خزانته"),
    nvD(function (S2, J) {
      var rk = S2.P.room; if (S2.P.voice == "amir" || !(player && !player.asleep && nvInRoom(player, rk))) return true;
      if (!J.asked) { J.asked = 1; nvSay(S2, nvLine2(S2, "dressOut"), 0); }
      if (J.t0 != null && absMin() - J.t0 > 3) { nvRelAdd(S2, NV_ST, 0, 0, -1, 5, "بقي ستيفن في الغرفة وأنا أريد أن أبدّل ملابسي."); return true; }
      return false; }, "ينتظر أن يخرج ستيفن"),
    nvD(function (S2, J) { J.L = nvFitList(S2, kind); return true; }),
    nvW(function (S2, J) { return Math.max(1, (J.L || []).length * 0.4); }, "يبدّل ملابسه"),
    nvD(function (S2, J) { (J.L || []).forEach(function (id) { nvWear(S2, id); }); S2.day.fresh = 0; nvLookSync(S2); S2.fit = kind; S2.fitT = absMin(); return true; }, "يرتب ملابسه")
  ], { dress: kind });
}
// عند الباب: الحذاء والمعطف (وشال ليلى إن برد الجو)
function nvShoesK(S) { return S.P.voice == "karim" ? "lv_kshoe#1" : S.P.voice == "layla" ? "lv_lsand#1" : S.P.voice == "nadine" ? "lv_nshoe#1" : null; }
// الحجاب: ليلى تضعه حين تخرج من البيت أو حين يكون في البيت رجل غريب، وتنزعه في بيتها مع زوجها وأولادها
function nvHijabWho(S) { var L = (NV_FIT[S.P.voice] || {}).out; return !!L && L.some(function (q) { return q[0] == "hijab" || q[0][0] == "hijab"; }); }
function nvHijabPick(S) { var L = nvFitList(S, "out").filter(function (z) { return fuIK(z) == "hijab"; }); if (L.length) return L[0]; var any = ["pl_hijab1#1", "pl_hijab2#1"].filter(function (z) { return PKDEF[z] && !FUGONE[z] && nvFind(z) && !nvHeldByPl(z); }); return any[0] || null; }
function nvHijabOn(S) { if (!nvHijabWho(S) || nvWornK(S, "hijab")) return false; var z = nvHijabPick(S); if (!z) return false; nvWear(S, z); nvLookSync(S); return true; }
function nvHijabOff(S) { var z = nvWornK(S, "hijab"); if (!z || nvGuestIn()) return false; nvOff(S, z); nvLookSync(S); return true; }
// رجل من خارج العائلة داخل البيت (ستيفن والعائلة محارم)
function nvGuestIn() { var b = BID.s4; return ents.some(function (o) { if (!o || o === player || o.away || NV[o.name] || bAt(o.x, o.y) !== b) return false; var L = typeof NPC_LOOK != "undefined" && NPC_LOOK[o.name]; return !(L && L.sx == "f") && !(L && L.age < 12); }); }
function nvHijabTick(S) {
  if (!nvHijabWho(S) || S.away || S.e.away || !nvHomeE(S.e)) return;
  var J = S.job, out = J && J.out && !nvHomeE(S.e), on = nvWornK(S, "hijab"), g = nvGuestIn();
  if (g && !on) { if (nvHijabOn(S)) nvMem(S, "act", "وضعتُ حجابي؛ في البيت ضيف.", { s: 0.2 }); }
  else if (!g && on && !out && !(J && J.out && J.i < 4)) nvHijabOff(S);
}
function nvOutSteps(S) {
  return [
    nvG("lvShoes", "يلبس حذاءه عند الباب"),
    nvD(function (S2) {
      var sh = nvShoesK(S2), cold = nvCold(), w = nvWxCache();
      if (sh && nvFind(sh) && !nvHeldByPl(sh)) nvWear(S2, sh);
      else if (!sh) { var z = nvPickCl(S2, ["shoe", "sneaker"], "sh"); if (z) nvWear(S2, z); }
      else if (!nvWornK(S2, "shoe") && !nvWornK(S2, "sandal")) { S2.b.puzzle = nvC(S2.b.puzzle + 5); nvSay(S2, nvLine2(S2, "noShoes"), 0); var z2 = nvPickCl(S2, ["shoe", "sneaker", "sandal"], "sh2"); if (z2) nvWear(S2, z2); }
      nvHijabOn(S2);
      if (cold || w.rain) {
        var ct = S2.P.voice == "karim" ? (w.T <= 6 ? "lv_coatK#1" : "lv_jackK#1") : S2.P.voice == "layla" ? "lv_scarfL#1" : S2.P.voice == "amir" ? "am_uni#1" : null;
        if (ct && PKDEF[ct] && nvFind(ct) && !nvHeldByPl(ct)) nvWear(S2, ct);
      }
      nvLookSync(S2); return true; }, "يلبس حذاءه")
  ];
}
function nvInSteps(S) {
  return [
    nvG("lvShoes", "يخلع حذاءه عند الباب"),
    nvD(function (S2) {
      nvWornL(S2).slice().forEach(function (z) {
        var k = fuIK(z), h = nvHome(z);
        if (k == "shoe" || k == "sneaker" || k == "sandal" || k == "coat" || k == "jacket" || (k == "scarf" && /scarfL/.test(z))) {
          var W = FUC[NV_CTK[S2.P.voice].w].s[0].slots, i = W.indexOf(z); if (i >= 0) W[i] = null;
          var wet = (fuSt(z).wet || 0) > 0.3; if (h && FUC[h[0]]) nvPut(z, h[0], h[1]); else nvPut(z, "lvShoes", 0);
          if (wet) fuSt(z).dry = 1;
        }
      });
      nvHijabOff(S2); nvLookSync(S2); return true; }, "يضع حذاءه في خزانة الأحذية")
  ];
}


// ---------------------------------------------------------------------
// 19) قائمة المشتريات على باب الثلاجة: من ينتبه لشيء نفد يكتبه بقلم الرصاص الذي فوق الثلاجة
//     الأسطر بيانات (FUST[id].nvL) والورقة تُرسم منها بخط مقروء، والرصاص يقصر ويبرى مع الكتابة
// ---------------------------------------------------------------------
var NV_SHOPN = {
  kt_milk: "حليب", kt_pita: "خبز", kt_toastbag: "خبز توست", kt_cheese: "جبن", kt_labneh: "لبنة", kt_yog: "لبن زبادي", kt_olives: "زيتون", kt_butter: "زبدة", kt_carton: "بيض",
  kt_tom: "طماطم", kt_cuc: "خيار", kt_onion: "بصل", kt_potato: "بطاطا", kt_garlic: "ثوم", kt_lemon: "ليمون",
  kt_lentil: "عدس", kt_rice: "رز", kt_bulgur: "برغل", kt_spag: "معكرونة", kt_penne: "معكرونة", kt_tpaste: "معجون طماطم", kt_tuna: "تونة", kt_chick: "حمص", kt_chicken: "دجاج",
  kt_sunoil: "زيت", kt_olive: "زيت زيتون", kt_sugar: "سكر", kt_sugarJ: "سكر", kt_flour: "طحين", kt_saltB: "ملح", kt_sp_salt: "ملح", kt_teabox: "شاي", kt_coffee: "قهوة", kt_honey: "عسل", kt_jam: "مربى", kt_tahini: "طحينة",
  kt_sp_cumin: "كمون", kt_sp_turm: "كركم", kt_sp_seven: "سبع بهارات", kt_sp_card: "هيل", kt_sp_mint: "نعناع يابس", kt_sp_zaatar: "زعتر",
  kt_dsoap: "سائل جلي", kt_binbag: "أكياس قمامة", kt_water: "ماء", gb_paste: "معجون أسنان", gb_shamp: "شامبو", gb_bwash: "جل استحمام", gb_lsoap: "صابون سائل", gb_roll: "ورق حمام", ln_det: "مسحوق غسيل",
  nd_pens: "أقلام تلوين", pr_th: "خيط خياطة", pr_aa: "بطاريات"
};
// ما يُشترى فعلًا لكل سطر: المفتاح الذي يُصنع، والعدد، والسعر بالسنت (أسعار سلة الجيران — افتراض في README عدا ما ذكره دفتر البيت)
var NV_BUY = {
  kt_milk: ["kt_milk", 1, 120], kt_pita: ["kt_pita", 1, 150], kt_toastbag: ["kt_toastbag", 1, 220], kt_cheese: ["kt_cheese", 1, 380], kt_labneh: ["kt_labneh", 1, 240], kt_yog: ["kt_yog", 2, 90],
  kt_olives: ["kt_olives", 1, 320], kt_butter: ["kt_butter", 1, 290], kt_carton: ["kt_carton", 1, 310], kt_tom: ["kt_tom", 4, 30], kt_cuc: ["kt_cuc", 3, 25], kt_onion: ["kt_onion", 4, 20],
  kt_potato: ["kt_potato", 5, 25], kt_garlic: ["kt_garlic", 3, 30], kt_lemon: ["kt_lemon", 3, 35], kt_lentil: ["kt_lentil", 1, 200], kt_rice: ["kt_rice", 1, 320], kt_bulgur: ["kt_bulgur", 1, 180],
  kt_spag: ["kt_spag", 2, 110], kt_penne: ["kt_penne", 2, 110], kt_tpaste: ["kt_tpaste", 1, 90], kt_tuna: ["kt_tuna", 2, 140], kt_chick: ["kt_chick", 1, 160], kt_chicken: ["kt_chicken", 1, 620],
  kt_sunoil: ["kt_sunoil", 1, 410], kt_olive: ["kt_olive", 1, 650], kt_sugar: ["kt_sugar", 1, 300], kt_sugarJ: ["kt_sugar", 1, 300], kt_flour: ["kt_flour", 1, 280], kt_saltB: ["kt_saltB", 1, 60], kt_sp_salt: ["kt_saltB", 1, 60],
  kt_teabox: ["kt_teabox", 1, 350], kt_coffee: ["kt_coffee", 1, 420], kt_honey: ["kt_honey", 1, 500], kt_jam: ["kt_jam", 1, 270], kt_tahini: ["kt_tahini", 1, 330],
  kt_dsoap: ["kt_dsoap", 1, 210], kt_binbag: ["kt_binbag", 1, 190], kt_water: ["kt_water", 2, 60], gb_paste: ["gb_paste", 1, 160], gb_shamp: ["gb_shamp", 1, 340], gb_bwash: ["gb_bwash", 1, 290],
  gb_lsoap: ["gb_lsoap", 1, 180], gb_roll: ["gb_roll", 4, 70], ln_det: ["ln_det", 1, 850]
};
var NV_ESS = { kt_milk: 1, kt_pita: 1, kt_toastbag: 1, kt_cheese: 1, gb_roll: 1, kt_teabox: 1, kt_sugar: 1, kt_sugarJ: 1, kt_dsoap: 1, kt_rice: 1, kt_lentil: 1 };   // ما لا يُنتظر به
// السطر يُعرف بمعناه (السكر سكر سواء نفد من الكيس أو من المرطبان)
function nvBuyKey(k) { return { kt_sugarJ: "kt_sugar", kt_sp_salt: "kt_saltB", kt_penne: "kt_spag", kt_toastbag: "kt_pita" }[k] || k; }
function nvListId() { var s = FUC.frNote.s, r = null; [1, 0].some(function (d) { return s[d].slots.some(function (z) { if (z && !FUGONE[z] && (z == "kt_list#1" || (FUST[z] && FUST[z].nvL))) { r = z; return true; } return false; }); }); return r; }
function nvListL(id) { id = id || nvListId(); if (!id) return []; var st = fuSt(id); if (!st.nvL) st.nvL = id == "kt_list#1" ? NV_LIST0.map(function (q) { return { k: q[0], n: q[1], by: "ليلى", pen: "ink", t: 0 }; }) : []; return st.nvL; }
var NV_LIST0 = [["kt_milk", "حليب"], ["kt_pita", "خبز"], ["kt_tom", "طماطم"], ["kt_onion", "بصل"], ["kt_sugar", "سكر"]];   // ما في الورقة الأصلية بخط ليلى
function nvListHas(k) { var bk = nvBuyKey(k); return nvListL().some(function (q) { return !q.done && nvBuyKey(q.k) == bk; }); }
// يلاحظ أن شيئًا نفد أو قارب: يحفظه في رأسه حتى يمر بالثلاجة ويكتبه (ونادين تريد أقلامًا)
// المرطبان من الكيس: السكر والملح يُملآن من أكياسهما في المخزن قبل أن يُكتبا في القائمة
var NV_REFILL = { kt_sugarJ: "kt_sugar", kt_sp_salt: "kt_saltB" };
function nvRefill(S, jar) {
  var bag = NV_REFILL[jar]; if (!bag) return false; var j = nvItem(jar), bg = nvItem(bag), A = HM_AMT[jar]; if (!j || !bg || !A) return false;
  var ja = hmAmt(j) || 0, ba = hmAmt(bg) || 0, need = A[0] - ja; if (need < A[0] * 0.3 || ba < 40) return false;
  if (S && S.e && nvHomeE(S.e) && hmRoomK(S.e) != "kitchen") return false;
  var q = Math.min(need, ba); fuSt(bg).amt = Math.round(ba - q); fuSt(j).amt = Math.round(ja + q); FUICO2 = {};
  if (S) nvMem(S, "act", "ملأتُ " + nvBaseName(j) + " من " + nvBaseName(bg) + " في المخزن.", { s: 0.12 });
  return true;
}
function nvWantBuy(S, key, name) {
  if (!S || !key) return; var bk = nvBuyKey(key);
  if (NV_REFILL[key] && nvLow(key)) nvRefill(S, key);
  if (HM_AMT[bk] && nvItems(bk).length && !nvLow(bk)) return;   // في البيت منه ما يكفي (الكيس الكبير في المخزن مثلًا)
  if (!NV_SHOPN[bk] && !name) return;
  if (name && !NV_SHOPN[bk]) NV_SHOPN[bk] = name;   // اسم ما ليس في الجدول (شريط لاصق…) يُحفظ ليُكتب ويُشترى باسمه
  if (nvListHas(bk)) return;
  S.want = S.want || []; if (S.want.indexOf(bk) >= 0) return;
  S.want.push(bk); if (S.want.length > 12) S.want.shift();
  nvMem(S, "obs", "لاحظتُ أن " + (NV_SHOPN[bk] || name) + " نفد أو قارب على النفاد.", { s: 0.25 });
}
// أداة الكتابة: قلم الرصاص فوق الثلاجة، وإلا قلم من جيبه/درجه، وإلا لا يكتب (يخبر ليلى بدل ذلك)
function nvPencil(S) {
  var p = "kt_pencil#1"; if (PKDEF[p] && !FUGONE[p] && nvFind(p) && nvFind(p).k == "fridge" && (fuSt(p).len || 13.5) > 3) return p;
  var own = { layla: "pr_pencilL#1", karim: "pr_pen#1", nadine: "nd_pencil#1" }[S.P.voice];
  if (own && PKDEF[own] && !FUGONE[own] && nvFind(own) && !nvHeldByPl(own)) return own;
  return null;
}
// ورقة جديدة: تُنزع من دفتر ليلى للمصاريف (أو من دفتر نادين)، وتُلصق بشريط لاصق من فوق الثلاجة
function nvListNew(S) {
  var tape = nvItem("kt_atape"); if (!tape || (hmAmt(tape) || 0) < 0.05) { nvWantBuy(S, "kt_atape", "شريط لاصق"); return null; }
  var nb = S.P.voice == "nadine" ? "nd_nb_sch#1" : "pr_exp#1", ns = PKDEF[nb] && !FUGONE[nb] ? fuSt(nb) : null;
  if (!ns || (ns.torn || 0) >= 10) { nb = "pr_exp#1"; ns = PKDEF[nb] && !FUGONE[nb] ? fuSt(nb) : null; }
  if (!ns || (ns.torn || 0) >= 10) return null;
  ns.torn = (ns.torn || 0) + 1;
  var id = fuDynNew("sheet"), st = fuSt(id); st.nvL = [];
  var c = frClamp(1, 25 + (nvRoll("lu" + id) - 0.5) * 4, 62 + (nvRoll("lv" + id) - 0.5) * 6);
  st.fN = [Math.round(c[0] * 10) / 10, Math.round(c[1] * 10) / 10, "t", ""];
  hmUse(tape, 0.05); FUC.frNote.s[1].slots.push(id); FUICO2 = {}; fuClearCache("ktFridge");
  nvMem(S, "act", "نزعتُ ورقة من " + fuItName(nb) + " ولصقتها على باب الثلاجة لقائمة المشتريات.", { s: 0.2 });
  return id;
}
// يكتب ما في رأسه: سطر لكل شيء، ويقصر قلم الرصاص قليلًا
function nvListWrite(S) {
  var W = (S.want || []).filter(function (k) { return !nvListHas(k); }); if (!W.length) { S.want = []; return 0; }
  var pen = nvPencil(S); if (!pen) { S.cantWrite = 1; return 0; }
  var id = nvListId() || nvListNew(S); if (!id) return 0;
  var L = nvListL(id), n = 0, ps = fuSt(pen), pencil = fuIK(pen) == "pencil";
  if (L.filter(function (q) { return !q.done; }).length + W.length > 10 && L.some(function (q) { return q.done; })) { fuSt(id).nvL = L = L.filter(function (q) { return !q.done; }); fuSt(id).pg = null; }
  W.forEach(function (k) {
    if (L.length >= 11) return;
    L.push({ k: k, n: NV_SHOPN[k] || k, by: S.P.short, pen: pencil ? "pc" : "ink", lead: pencil ? (ps.lead == null ? 0.7 : ps.lead) : 1, t: Math.round(absMin()) }); n++;
    if (pencil) { ps.lead = Math.max(0.12, (ps.lead == null ? 0.7 : ps.lead) - 0.035); if (ps.lead < 0.2 && S.P.tr.tidy > 0.6 && (ps.len || 13.5) > 3.5) { ps.len = Math.round(((ps.len || 13.5) - 0.4) * 10) / 10; ps.lead = 0.75; } }
    else { var s2 = fuSt(pen); s2.ink = Math.max(0, (s2.ink == null ? 100 : s2.ink) - 0.6); }
  });
  S.want = []; S.cantWrite = 0;
  if (n) { nvListPaint(id); nvSnd("paper", S.e); nvMem(S, "act", "كتبتُ على قائمة المشتريات: " + W.slice(0, n).map(function (k) { return NV_SHOPN[k] || k; }).join("، ") + ".", { s: 0.25 }); }
  return n;
}
// رسم الورقة من أسطرها (خط ليلى الأزرق بالقلم، والرصاص الرمادي لمن كتب بعدها). إن كتب ستيفن عليها تُضاف الأسطر فوق خطه
function nvListDraw(g, q, i, ink) {
  var y = 30 + i * 17; if (y > FUPH - 10) return;
  var r = mul(hs(q.n + i) + 11);
  g.save(); g.translate(FUPW - 14 - r() * 4, y); g.rotate((r() - 0.5) * 0.06);
  g.direction = "rtl"; g.textAlign = "right"; g.textBaseline = "alphabetic";
  g.font = (13 + Math.round(r() * 2)) + "px 'Geeza Pro','Noto Naskh Arabic','Arial',sans-serif";
  var col = ink ? "#2a4a9a" : "rgba(58,58,66," + (0.5 + 0.4 * (q.lead || 0.7)) + ")";
  g.fillStyle = col; var txt = "- " + q.n; g.fillText(txt, 0, 0);
  if (q.done) { var w = g.measureText(txt).width; g.strokeStyle = col; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-w - 2, -4.5); g.lineTo(3, -3.5); g.stroke(); }
  g.restore();
}
function nvListPaint(id) {
  var st = fuSt(id), L = st.nvL || [];
  var mine = !st.pg || !st.pg[0] || st.nvSig == (st.pg[0][0] || "").length + "|" + (st.pg[0][1] || "").length;
  var paint = function (pc, ink) { L.forEach(function (q, i) { nvListDraw(q.pen == "ink" ? ink.getContext("2d") : pc.getContext("2d"), q, i, q.pen == "ink"); }); };
  if (mine) {
    var pc = mk(FUPW, FUPH), ink = mk(FUPW, FUPH); paint(pc, ink);
    st.pg = { 0: [pc.toDataURL(), ink.toDataURL()] }; st.nvSig = st.pg[0][0].length + "|" + st.pg[0][1].length; st.nvN = L.length; fuIcoSoft(); return;
  }
  // كتب عليها ستيفن: نرسم الأسطر الجديدة فقط فوق ما كتبه
  var from = st.nvN || 0, add = L.slice(from); if (!add.length) return;
  var src = st.pg[0], cv = [mk(FUPW, FUPH), mk(FUPW, FUPH)], left = 2;
  [0, 1].forEach(function (k) { var im = new Image(); im.onload = im.onerror = function () { try { cv[k].getContext("2d").drawImage(im, 0, 0); } catch (er) {} if (--left) return;
    add.forEach(function (q, j) { nvListDraw((q.pen == "ink" ? cv[1] : cv[0]).getContext("2d"), q, from + j, q.pen == "ink"); });
    st.pg[0] = [cv[0].toDataURL(), cv[1].toDataURL()]; st.nvN = L.length; st.nvSig = st.pg[0][0].length + "|" + st.pg[0][1].length; }; im.src = src[k] || ""; if (!src[k]) im.onload(); });
}
var _frPaperPrepNV = frPaperPrep;
frPaperPrep = function (id) { var st = fuSt(id); if (!st.pg && (id == "kt_list#1" || st.nvL)) { nvListL(id); nvListPaint(id); return; } _frPaperPrepNV(id); };
// تُقرأ الأسطر أيضًا في سطر المعلومات تحت الورقة (لمن لا يميّز الخط)
var _fuPaperUINV = fuPaperUI;
fuPaperUI = function () {
  _fuPaperUINV();
  var P = FU_PAPER; if (!P) return; var st = FUST[P.id]; if (!st || !st.nvL || !st.nvL.length) return;
  var e2 = document.getElementById("fupinfo"); if (!e2) return;
  var a = st.nvL.filter(function (q) { return !q.done; }).map(function (q) { return q.n + " (" + q.by + ")"; }), b = st.nvL.filter(function (q) { return q.done; }).length;
  e2.textContent = "قائمة المشتريات: " + (a.length ? a.join("، ") : "كل ما فيها اشتُري") + (b ? " · مشطوب: " + b : "") + ". " + e2.textContent;
};
function nvJobNote(S) {
  return nvJob("note", "يكتب على قائمة المشتريات", nvLitIn(S, "kitchen").concat([
    nvG("fridge", "يكتب على قائمة المشتريات"),
    nvD(function (S2) { var n = nvListWrite(S2); if (!n && S2.cantWrite && !S2.day.noPen) { S2.day.noPen = 1; nvSay(S2, nvLine2(S2, "noPencil"), 0); var L = NV["ليلى نجيم"]; if (L && L !== S2) (S2.want || []).forEach(function (k) { nvWantBuy(L, k); }); } return true; }, "يكتب بقلم الرصاص"),
    nvW(1, "يكتب بقلم الرصاص")
  ]));
}
// ---- رحلة التسوق (ليلى): القائمة من الثلاجة، والنقود من ظرف المصروف، والعباءة، ثم سلة الجيران ----
var NV_DEN = [[5000, "usd50"], [2000, "usd20"], [1000, "usd10"], [500, "usd5"], [100, "usd1"], [25, "c25"], [10, "c10"], [5, "c5"], [1, "c1"]];
function nvCashOf(id) { var C = id && PKDEF[id] ? fuItemCt(id) : null; return C ? prMoney(C) : 0; }
// يدفع من الحاوية أوراقًا حقيقية: أقل ما يغطي المبلغ، ثم يأخذ الباقي فكة جديدة
function nvSwap1(cid) { // كل عشر أوراق دولار زائدة ورقةٌ بعشرة
  var C = fuItemCt(cid), s = C && C.s[0].slots, L = s ? s.filter(function (z) { return z && PKDEF[z].item == "usd1"; }) : []; while (L.length >= 16) { L.splice(0, 10).forEach(function (z) { s.splice(s.indexOf(z), 1); if (FUDYN[z]) fuDynKill(z); else { FUGONE[z] = 1; delete FUST[z]; } }); s.push(fuDynNew("usd10")); }
}
function nvPay(cid, T) {
  var C = fuItemCt(cid); if (!C) return false;
  var have = []; C.s.forEach(function (s, si) { s.slots.forEach(function (z, i) { var d = z && PKDEF[z]; if (d && PR_CENTS[d.item] != null) have.push([z, PR_CENTS[d.item]]); }); });
  var tot = have.reduce(function (a, q) { return a + q[1]; }, 0); if (tot < T) return false;
  have.sort(function (a, b) { return b[1] - a[1]; });
  var pay = [], sum = 0; for (var i = 0; i < have.length && sum < T; i++) { pay.push(have[i]); sum += have[i][1]; }
  pay.sort(function (a, b) { return a[1] - b[1]; });
  for (var j = 0; j < pay.length; j++) if (sum - pay[j][1] >= T) { sum -= pay[j][1]; pay.splice(j, 1); j--; }
  pay.forEach(function (q) { var s = C.s[0].slots, k = s.indexOf(q[0]); if (k >= 0) s.splice(k, 1); else nvTake(q[0]); FUGONE[q[0]] = 1; delete FUST[q[0]]; });
  var ch = sum - T; NV_DEN.forEach(function (dn) { if (dn[0] >= 5000) return; while (ch >= dn[0]) { ch -= dn[0]; var id = fuDynNew(dn[1]); C.s[0].slots.push(id); } });
  FUICO2 = {}; return { paid: sum, change: sum - T };
}
// غرض جديد طازج من المحل (بكميته الكاملة وتاريخ صلاحية جديد)، والأكياس والكرتونة بمحتواها
function nvFresh(id) {
  var key = nvKeyOf(id), A = HM_AMT[key], st = fuSt(id); if (A) st.amt = A[0];
  var L = FR_LIFE[key]; if (L) { st.lf = L[0] * 1440; st.age = Math.round(st.lf * 0.04); st.exD = (dayN + Math.round(L[0] * 0.96)) % YEAR_DAYS; }
}
function nvMakeBuy(key) {
  var id = fuDynNew(key); nvFresh(id);
  var C = fuICt(id) ? fuItemCt(id) : null; if (C) C.s.forEach(function (s) { s.slots.forEach(function (z) { if (z) nvFresh(z); }); }); // الوعاء يأتي بقطعه هو
  return id;
}
function nvShopPlace(id) {   // مكان الغرض الجديد في البيت: مكان أول نسخة منه
  var key = nvKeyOf(id), h = FUDEFLOC[key + "#1"] || FUDEFLOC[key + "#2"];
  if (h && FUC[h[0]]) return h; return ["ktCounter", 0];
}
var NV_BAG = "nvShop";   // كيس التسوق: حاوية بيد من يحمله
fuCt(NV_BAG, "أكياس التسوق", [["داخل الأكياس", null, [], 0]]); FUC[NV_BAG].cap = 60;
function nvJobShop(S) {
  return nvJob("shop", "تستعد للذهاب إلى السوق", nvLitIn(S, "kitchen").concat([
    nvG("fridge", "تأخذ قائمة المشتريات"),
    nvD(function (S2, J) {
      var id = nvListId(); J.list = id; if (!id) return true;
      // تراجع القائمة أمام الثلاجة والمخزن: ما يكفي منه في البيت تشطبه، وإن لم يبقَ شيء لا تخرج
      var sk = []; nvListL(id).forEach(function (q) { if (!q.done && NV_BUY[nvBuyKey(q.k)] && !nvStillNeed(q.k)) { q.done = 1; q.skip = 1; q.skipM = 1; sk.push(q.n); } });
      if (sk.length) { nvMem(S2, "act", "شطبتُ من القائمة ما في البيت منه ما يكفي: " + sk.join("، ") + ".", { s: 0.2 }); try { nvListPaint(id); } catch (er) {} }
      if (!nvListL(id).some(function (q) { return !q.done && NV_BUY[nvBuyKey(q.k)]; })) { S2.day.shop = 1; if (sk.length) nvSay(S2, nvLine2(S2, "shopNoNeed"), 0); return "end"; }
      var P = frPos(id), d = FUC.frNote.s[0].slots.indexOf(id) >= 0 ? 0 : 1;
      FUC.frNote.s[d].slots = FUC.frNote.s[d].slots.filter(function (z) { return z != id; });
      if (P) frLeft().push([P[0], P[1], P[2], P[3] || ""]); delete fuSt(id).fN; delete FR_DEF[id];
      nvPut(id, NV_CTK[S2.P.voice].c, 0); FUICO2 = {}; fuClearCache("ktFridge"); return true; }, "تنزع القائمة عن باب الثلاجة"),
    // النقود: من مكانها المعتاد فقط (لا تعرف بالسحر أين خبّأها أحد)، وإلا تطلب من كريم
    nvG(function () { var h = nvHome("pr_env#1"); return h ? "fu:" + nvCtFu(h[0]) : "ns"; }, "تذهب إلى ظرف المصروف"),
    nvD(function (S2, J) { return nvShopMoney(S2, J); }, "تأخذ ظرف المصروف"),
    nvWhen(nvG(function (S2, J) { return "e:" + J.askK; }, "تذهب إلى كريم لتطلب نقودًا"), function (S2, J) { return !J.env && J.askK && NV[J.askK] && nvHomeE(NV[J.askK].e); }),
    nvWhen(nvD(function (S2, J) { return nvShopAskK(S2, J); }, "تطلب من كريم نقودًا"), function (S2, J) { return !J.env && J.askK && NV[J.askK] && nvHomeE(NV[J.askK].e); })
  ], [nvG(S.P.sp.ward ? "ward" : "fu:prWard", "تلبس عباءتها"), nvD(function (S2) { nvFitList(S2, "out").forEach(function (z) { nvWear(S2, z); }); nvLookSync(S2); return true; }, "تلبس عباءتها")],
  nvOutSteps(S), [
    // كريم عند عربته أمام الباب: تطلب منه في طريقها
    nvWhen(nvG(function (S2, J) { return "e:" + J.askK; }, "تمر بكريم عند العربة"), function (S2, J) { return !J.env && !!J.askK; }),
    nvWhen(nvD(function (S2, J) { return nvShopAskK(S2, J); }, "تطلب من كريم نقودًا"), function (S2, J) { return !J.env && !!J.askK; }),
    nvG("b:g1", "تمشي إلى سلة الجيران"),
    nvD(function (S2) { nvSnd("door", S2.e); return true; }),
    nvW(function (S2, J) { return 6 + Math.min(10, nvListL(J.list).filter(function (q) { return !q.done; }).length * 1.2); }, "تتسوق في سلة الجيران"),
    nvD(function (S2, J) { nvShopBuy(S2, J); return true; }, "تدفع عند الصندوق"),
    nvW(2, "تتحدث مع إيلينا عند الصندوق"),
    // كريم ما زال عند عربته: تعيد إليه محفظته في طريق العودة
    nvWhen(nvG(function (S2, J) { return "e:" + J.fromK; }, "تعيد المحفظة إلى كريم"), function (S2, J) { var K = J.fromK && NV[J.fromK]; return !!(K && !K.away && !nvHomeE(K.e) && nvJobId(K) == "cart" && nvHas(S2, J.env)); }),
    nvWhen(nvD(function (S2, J) { var K = NV[J.fromK]; if (K && nvHas(S2, J.env) && Math.hypot(K.e.x - S2.e.x, K.e.y - S2.e.y) < 30) { nvGiveKey(S2, K, J.env); nvSay(S2, nvLine2(S2, "shopKBack", { o: K.name }), 0); } return true; }), function (S2, J) { return !!(J.fromK && nvHas(S2, J.env)); }),
    nvG("door", "تعود إلى البيت")
  ], nvInSteps(S), [
    nvG("fridge", "ترتب المشتريات"),
    nvD(function (S2, J) { nvShopStore(S2); return true; }, "ترتب المشتريات في أماكنها"),
    nvW(function () { return Math.max(1, nvAllIn(NV_BAG).length * 0.25); }, "ترتب المشتريات في أماكنها"),
    nvD(function (S2, J) {
      nvShopStore(S2);
      if (J.list && nvHas(S2, J.list)) { var L = nvListL(J.list), left = L.filter(function (q) { return !q.done; });
        if (left.length) { var st = fuSt(J.list), c = frClamp(1, 25, 64); st.fN = [c[0], c[1], "t", ""]; var tp = nvItem("kt_atape"); if (tp) hmUse(tp, 0.05); var sl = nvCarry(S2), i = sl.indexOf(J.list); if (i >= 0) sl[i] = null; FUC.frNote.s[1].slots.push(J.list); nvListPaint(J.list); }
        else { var sl2 = nvCarry(S2), i2 = sl2.indexOf(J.list); if (i2 >= 0) sl2[i2] = null; fuSt(J.list).cr = 1; nvPut(J.list, "ktTrash", 0); } }
      FUICO2 = {}; fuClearCache("ktFridge"); return true; }, "تعيد القائمة إلى الثلاجة"),
    nvG(function (S2, J) { var K = J.fromK && NV[J.fromK]; if (K && !K.away && nvHomeE(K.e)) return "e:" + K.name; var h = nvHome(J.env || "pr_env#1"); return h ? "fu:" + nvCtFu(h[0]) : "ns"; }, function (S2) { return S2.job && S2.job.fromK ? "تعيد المحفظة إلى كريم" : "تعيد ظرف المصروف"; }),
    nvD(function (S2, J) {
      if (J.env && nvHas(S2, J.env)) {
        var K = J.fromK && NV[J.fromK];
        if (K && !K.away && Math.hypot(K.e.x - S2.e.x, K.e.y - S2.e.y) < 30 && (K.e.floor || 0) == (S2.e.floor || 0)) { nvGiveKey(S2, K, J.env); nvSay(S2, nvLine2(S2, "shopKBack", { o: K.name }), 0); }
        else nvPutHome(S2, J.env);
      }
      S2.day.shop = 1; S2.lastShop = absMin(); return true; })
  ]), { sticky: 1, end: function (S2, J, ab) { if (ab) nvShopStore(S2, true); } });
}
// النقود في مكانها المعتاد فعلًا (لا في يد ستيفن ولا حيث خبّأها)
function nvAtHome(id) { var w = PKDEF[id] && !FUGONE[id] ? nvFind(id) : null, h = FUDEFLOC[id]; return !!(w && h && w.k == h[0] && !nvHeldByPl(id)); }
function nvShopSrc() {
  if (nvAtHome("pr_env#1") && nvCashOf("pr_env#1") >= 200) return "pr_env#1";
  if (nvAtHome("pr_cpurse#1") && nvCashOf("pr_cpurse#1") >= 200) return "pr_cpurse#1";
  return null;
}
function nvShopMoney(S, J) {
  var id = nvShopSrc();
  if (id) { nvGrab(S, id); J.env = id; return true; }
  var miss = !nvAtHome("pr_env#1");
  nvSay(S, nvLine2(S, miss ? "shopNoEnv" : "shopEnvEmpty"), 1);
  nvMem(S, "anom", miss ? "لم أجد ظرف المصروف في المنضدة حين أردتُ التسوق." : "ظرف المصروف فارغ تقريبًا.", { s: 0.6 }); S.b.puzzle = nvC(S.b.puzzle + (miss ? 5 : 1)); S.b.stress = nvC(S.b.stress + 4);
  var K = NV["كريم نجيم"];
  if (K && K !== S && !K.away && (nvHas(K, "pr_wallet#1") || nvAtHome("pr_wallet#1"))) { J.askK = K.name; return true; }
  nvSay(S, nvLine2(S, "shopNoMoney"), 0); S.day.shop = 1; return "end";
}
function nvShopAskK(S, J) {
  var K = NV[J.askK]; if (!K || K.away) { nvSay(S, nvLine2(S, "shopNoMoney"), 0); S.day.shop = 1; return "end"; }
  if (Math.hypot(K.e.x - S.e.x, K.e.y - S.e.y) > 30 || (K.e.floor || 0) != (S.e.floor || 0)) return J.t0 != null && absMin() - J.t0 > 6 ? (S.day.shop = 1, "end") : false;
  if (!J.askd) { J.askd = absMin(); nvSay(S, nvLine2(S, "shopAskK", { o: K.name }), 0); return false; }
  if (absMin() - J.askd < 0.4) return false;
  var w = "pr_wallet#1";
  if (!nvHas(K, w) && nvAtHome(w) && nvHomeE(K.e) && hmRoomK(K.e) == "parents") nvGrab(K, w);
  if (nvHas(K, w) && nvCashOf(w) >= 200) {
    nvGiveKey(K, S, w); J.env = w; J.fromK = K.name; nvFace(K.e, S.e);
    nvSay(K, nvLine2(K, "shopKGive", { o: S.name }), 0); nvMem(K, "act", "أعطيتُ ليلى محفظتي لتتسوق؛ ظرف المصروف لم يكن في مكانه.", { who: S.name, s: 0.35 });
    return true;
  }
  nvSay(K, nvLine2(K, nvAtHome(w) || nvHas(K, w) ? "shopKEmpty" : "shopKNo", { o: S.name }), 0);
  nvMem(K, "anom", "طلبت ليلى نقودًا للتسوق ولم تكن محفظتي معي.", { s: 0.5 }); K.b.puzzle = nvC(K.b.puzzle + 4);
  nvMem(S, "anom", "لم أجد ظرف المصروف، ولا محفظة كريم؛ لم أتسوق اليوم.", { s: 0.6 });
  S.day.shop = 1; return "end";
}
// القائمة تُراجع قبل الدفع: ما في البيت منه ما يكفي يُشطب ولا يُشترى
function nvStillNeed(k) { var bk = nvBuyKey(k); if (!HM_AMT[bk] && !nvItems(bk).length) return true; if (!HM_AMT[bk]) return nvLow(bk); return nvLow(bk); }
function nvShopBuy(S, J) {
  nvListL(J.list).forEach(function (q) { if (!q.done && NV_BUY[nvBuyKey(q.k)] && !nvStillNeed(q.k)) { q.done = 1; q.skip = 1; } });
  var L = nvListL(J.list), want = L.filter(function (q) { return !q.done && NV_BUY[nvBuyKey(q.k)]; }), cash = nvCashOf(J.env), got = [], miss = [], tot = 0;
  want.sort(function (a, b) { return (NV_ESS[b.k] ? 1 : 0) - (NV_ESS[a.k] ? 1 : 0); });
  var seen = {};
  want.forEach(function (q) {
    var B = NV_BUY[nvBuyKey(q.k)], bk = B[0]; if (seen[bk]) { q.done = 1; return; }
    var cost = B[1] * B[2]; if (tot + cost > cash) { miss.push(q.n); return; }
    seen[bk] = 1; tot += cost; got.push([q, B]);
  });
  var sk = L.filter(function (q) { return q.skip && !q.skipM; }); if (sk.length) { sk.forEach(function (q) { q.skipM = 1; }); nvMem(S, "act", "شطبتُ من القائمة ما في البيت منه ما يكفي: " + sk.map(function (q) { return q.n; }).join("، ") + ".", { s: 0.2 }); }
  if (!want.length) return;
  if (!got.length) { nvMem(S, "obs", "لم يكفِ ما في الظرف لأي شيء من القائمة.", { s: 0.6 }); S.b.stress = nvC(S.b.stress + 8); return; }
  var r = nvPay(J.env, tot); if (!r) return;
  got.forEach(function (g) { var q = g[0], B = g[1]; for (var i = 0; i < B[1]; i++) nvPut(nvMakeBuy(B[0]), NV_BAG, 0); q.done = 1; });
  var tx = got.map(function (g) { return g[0].n; }).join("، ");
  nvMem(S, "act", "اشتريتُ من سلة الجيران: " + tx + " بـ" + (tot / 100).toFixed(2) + " دولار" + (r.change ? "، وأخذتُ الباقي " + (r.change / 100).toFixed(2) : "") + ".", { s: 0.35 });
  if (miss.length) { nvMem(S, "obs", "لم يكفِ المال لـ: " + miss.join("، ") + ".", { s: 0.5 }); S.b.stress = nvC(S.b.stress + 4); }
  S.b.social = nvC(S.b.social + 10); var el = nvRel(S, "إيلينا كوفاك"); el.c = nvC(el.c + 1);
  NV_SHOPLOG = { t: absMin(), got: tx, sum: tot, miss: miss };
}
var NV_SHOPLOG = null;
// تفريغ الأكياس: كل غرض إلى مكان أمثاله (الثلاجة، الرف، الحمام…)
function nvShopStore(S, all) {
  nvAllIn(NV_BAG).forEach(function (id) { var h = nvShopPlace(id); nvTake(id); if (!nvPut(id, h[0], h[1])) nvPut(id, "ktCounter", 0); });
}

// ---------------------------------------------------------------------
// 20) عمل كريم: عربة الفلافل تحت المظلة أمام الباب (يراها ستيفن ويمر بها)
// ---------------------------------------------------------------------
var NV_CARTP = null;
function nvCartSpot() {
  if (NV_CARTP) return NV_CARTP;
  var pr = null; PROPS.forEach(function (p) { if (p.name == "cart" && p.b && p.b.id == "s4") pr = p; }); if (!pr) return null;
  // خلف العربة تمامًا، في وسطها ووجهه إلى الشارع (الزبائن)، والطاولة تغطي نصفه الأسفل كما يقف البائع
  if (pr.hit) { var bx = pr.hit[0] + pr.hit[2] / 2, by = pr.hit[1] - 5.5, bc = Math.floor(bx / CS), br = Math.floor(by / CS);
    if (bhOutOK(bc, br) && !PBLK[ix(bc, br)] && !bAt(bx, by)) return (NV_CARTP = { b: null, f: 0, x: bx, y: by, face: "S", sy: pr.hit[1] - 1 }); }
  var d = nvSpot("door"), best = null, bd = 1e9;
  for (var dx = -4; dx <= pr.w + 4; dx += 1.5) for (var dy = -4; dy <= pr.h + 4; dy += 1.5) {
    var x = pr.x + dx, y = pr.y + dy; if (x > pr.x - 1 && x < pr.x + pr.w + 1 && y > pr.y - 1 && y < pr.y + pr.h + 1) continue;
    if (!bhOutOK(Math.floor(x / CS), Math.floor(y / CS)) || bAt(x, y)) continue;
    var dd = d ? Math.hypot(x - d.x, y - d.y) : 0; if (dd < bd) { bd = dd; best = { b: null, f: 0, x: x, y: y }; }
  }
  if (best) { best.face = Math.abs(best.y - (pr.y + pr.h / 2)) > Math.abs(best.x - (pr.x + pr.w / 2)) ? (best.y < pr.y ? "S" : "N") : (best.x < pr.x ? "E" : "W"); }
  return (NV_CARTP = best);
}
// يدخل خلف طاولة العربة (الطاولة تغطي نصفه الأسفل)، ويرجع خطوة حين يمشي (nvStand يعيده)
function nvCartIn(e) { var T = nvCartSpot(); if (!T || !T.sy || e.preSit) return; e.preSit = { x: e.x, y: e.y }; e.y = T.sy; e.ly = e.y; e.dir = T.face || "S"; }
function nvJobCart(S, until) {
  return nvJob("cart", "يجهّز عربة الفلافل", [
    nvG("ns", "يأخذ مفتاح العربة ومحفظته"),
    nvD(function (S2, J) { ["pr_cartkey#1", "pr_wallet#1"].forEach(function (z) { if (PKDEF[z] && nvFind(z) && !nvHeldByPl(z)) nvGrab(S2, z); }); J.key = nvHas(S2, "pr_cartkey#1"); if (!J.key) { nvSay(S2, nvLine2(S2, "noCartKey"), 1); S2.b.stress = nvC(S2.b.stress + 8); } return true; }, "يأخذ مفتاح العربة")
  ].concat(nvOutSteps(S), [
    { k: "go", to: function () { return nvCartSpot(); }, a: "يفتح عربة الفلافل" },
    nvD(function (S2, J) { if (!(NV_CART && NV_CART.on && NV_CART.by == S2.name)) NV_CART = { on: 1, t: absMin(), by: S2.name }; var T = nvCartSpot() || {}; S2.e.dir = T.face || "S"; nvCartIn(S2.e); nvSnd("key", S2.e); return true; }, "يفتح المظلة ويشعل القلاية"),
    nvD(function (S2, J) {
      var tm = nvTm(absMin()); if (tm >= until || nvWxCache().storm) return true;
      if (Math.floor(absMin()) % 3 == 0 && !J.fry) { J.fry = 1; nvSnd("sizzle", S2.e); } else if (Math.floor(absMin()) % 3) J.fry = 0;
      S2.e.dir = (nvCartSpot() || {}).face || "S"; return false;
    }, function () { var tm = nvTm(absMin()); return tm < 600 ? "يقلي الفلافل لزبائن الصباح" : tm < 900 ? "يبيع شطائر الفلافل عند العربة" : "يقلي الفلافل ويحادث المارة"; }),
    nvD(function (S2, J) {
      var hrs = Math.max(0.5, (absMin() - (NV_CART ? NV_CART.t : absMin())) / 60), w = "pr_wallet#1", earn = Math.round(hrs * (380 + nvRoll("earn" + S2.day.d) * 420) / 100) * 100;
      if (nvWxCache().rain || nvWxCache().snow) earn = Math.round(earn * 0.5 / 100) * 100;
      var C = PKDEF[w] && nvHas(S2, w) ? fuItemCt(w) : null;
      if (C && earn > 0) { var ch = earn; NV_DEN.forEach(function (dn) { while (ch >= dn[0] && dn[0] >= 100) { ch -= dn[0]; C.s[0].slots.push(fuDynNew(dn[1])); } }); nvSwap1(w); }
      S2.day.earn = (S2.day.earn || 0) + earn; NV_CART = null;
      S2.b.energy = nvC(S2.b.energy - hrs * 4); nvSoil(S2, hrs * 60, 3);
      nvMem(S2, "act", "عملتُ على العربة " + nvDur(hrs * 60) + " وربحتُ نحو " + (earn / 100).toFixed(0) + " دولارًا" + (nvWxCache().rain ? "؛ المطر أبعد الزبائن" : "") + ".", { s: 0.3 });
      return true; }, "يغلق العربة")
  ], nvInSteps(S), [
    nvG("ns", "يعيد المفتاح والمحفظة"),
    nvD(function (S2) { ["pr_cartkey#1", "pr_wallet#1"].forEach(function (z) { if (nvHas(S2, z)) nvPutHome(S2, z); }); return true; })
  ]), { sticky: 1, out: 1 });
}
var NV_CART = null;

// ---------------------------------------------------------------------
// 21) أنشطة البيت: لكل غرض استعماله الحقيقي
// ---------------------------------------------------------------------
// كريم: يقرأ القرآن على الكرسي الهزاز بنظارة القراءة
function nvJobQuran(S, m) {
  return nvJob("quran", "يقرأ القرآن", nvLitIn(S, "parents").concat([
    nvG("ns", "يأخذ المصحف ونظارة القراءة"),
    nvD(function (S2, J) { J.q = nvFind("pr_quran#1") && !nvHeldByPl("pr_quran#1") ? "pr_quran#1" : null; if (J.q) nvGrab(S2, J.q); if (nvFind("pr_kglass#1") && !nvHeldByPl("pr_kglass#1")) nvGrab(S2, "pr_kglass#1"); return J.q ? true : "fail"; }),
    nvG("arm", "يجلس على كرسيه"),
    nvD(function (S2) { if (!nvSit(S2.e, S2.P.arm)) nvFace(S2.e, { x: S2.e.x, y: S2.e.y - 10 }); if (nvDark(S2.e) && nvSleeperIn(S2, "parents") && !FUS.prLampK) nvLightSet(S2, "prLampK", 1); return true; }),
    nvW(m || 15, function (S2) { return nvHas(S2, "pr_kglass#1") ? "يقرأ القرآن بنظارته" : "يقرأ القرآن ويقرّب المصحف من عينيه"; }),
    nvD(function (S2) { S2.b.faith = nvC(S2.b.faith + 16); S2.b.stress = nvC(S2.b.stress - 8); S2.day.qr = 1; nvStand(S2.e); if (S2.lit.prLampK) nvLightSet(S2, "prLampK", 0); nvMem(S2, "act", "قرأتُ وردي من القرآن.", { s: 0.15 }); return true; }),
    nvG("ns", "يعيد المصحف"),
    nvD(function (S2) { ["pr_quran#1", "pr_kglass#1"].forEach(function (z) { if (nvHas(S2, z)) nvPutHome(S2, z); }); return true; })
  ]).concat(nvLitOut(S, "parents")));
}
// التلفاز: الريموت من الطاولة، والقابس والكهرباء حقيقيان، والقناة بحسب من يشاهد
function nvTvOK() { return FUS.tvPlug !== 0 && hxOn("tv"); }
// القنوات: 6 الأخبار و11 الكرتون. لو القناة لا تصل من اتجاه الصحن يختار المشاهد أقرب قناة متاحة.
function nvTvPick(ch) {
  if (typeof v9Avail != "function" || v9Avail(ch)) return ch;
  var L = [6, 4, 3, 1, 2, 8, 7, 9, 5, 10, 11]; for (var i = 0; i < L.length; i++) if (v9Avail(L[i])) return L[i];
  return ch;
}
function nvTvShow() { return FUS.tvCh == 11 ? "يشاهد الرسوم المتحركة" : (FUS.tvCh == 6 ? "يشاهد نشرة الأخبار" : "يشاهد التلفاز"); }
function nvJobTV(S, ch, m) {
  return nvJob("tv", ch == 11 ? "يشاهد الرسوم المتحركة" : (ch == 6 ? "يشاهد الأخبار" : "يشاهد التلفاز"), nvLitIn(S, "living").concat([
    nvG("fu:lvTable", "يأخذ جهاز التحكم"),
    nvD(function (S2, J) { var r = nvFind("lv_remote#1") && !nvHeldByPl("lv_remote#1") ? "lv_remote#1" : null; J.r = r; if (r) nvGrab(S2, r); return true; }),
    nvD(function (S2, J) {
      var seat = ["lvSofaS", "lvSofaW"].filter(function (c) { return nvSeatFree(c, S2.e); })[0];
      if (seat) nvSit(S2.e, seat); else nvFace(S2.e, { x: BID.s4.x + 35, y: BID.s4.y + 141 });
      var want = nvTvPick(ch);
      if (!FUS.tv) { FUS.tv = 1; FUS.tvCh = want; nvSnd("tv", S2.e); fuClearCache("lvTV"); if (!J.r) J.hand = 1; }
      else if (FUS.tvCh != want && !nvOthersWatch(S2)) { FUS.tvCh = want; fuClearCache("lvTV"); }
      if (!nvTvOK()) { J.dead = 1; nvMem(S2, "obs", "التلفاز لا يعمل: " + hxWhy("tv") + ".", { s: 0.5 }); nvSay(S2, nvLine2(S2, "tvDead"), 0); return "end"; }
      S2.tvOn = 1; return true; }, "يشغّل التلفاز"),
    nvW(m || 25, nvTvShow),
    nvD(function (S2, J) { S2.tvOn = 0; S2.b.mood = nvC(S2.b.mood + 4); S2.b.stress = nvC(S2.b.stress - 4); if (!nvOthersWatch(S2) && !(player && !player.asleep && nvInRoom(player, "living"))) { FUS.tv = 0; fuClearCache("lvTV"); nvSnd("click", S2.e); } nvStand(S2.e); if (J.r && nvHas(S2, J.r)) nvDrop(S2, J.r, "lvTable", 0); return true; }, "يطفئ التلفاز")
  ]).concat(nvLitOut(S, "living")));
}
function nvOthersWatch(S) { return Object.keys(NV).some(function (n) { return NV[n] !== S && NV[n].tvOn && !NV[n].away; }); }
// ليلى: الخياطة بالخيط والإبرة على كرسي ركن الخياطة، والراديو القديم بجانبها
function nvJobSew(S, m) {
  return nvJob("sew", "تخيط", nvLitIn(S, "parents").concat([
    nvG("sew", "تجلس إلى ركن الخياطة"),
    nvD(function (S2, J) {
      if (!nvSit(S2.e, S2.P.sew)) nvFace(S2.e, { x: BID.s4.x + 130, y: BID.s4.y + 200 });
      var th = nvAllIn("prSew", function (z) { return /^pr_th_/.test(z) && (hmAmt(z) || 0) > 2; })[0]; J.th = th || null;
      if (!th) { nvWantBuy(S2, "pr_th", "خيط خياطة"); nvSay(S2, nvLine2(S2, "noThread"), 0); }
      if (!FUS.prRad && hxOn("radio") && nvFind("pr_radio#1") && !nvSleeperIn(S2, "parents")) { FUS.prRad = 1; FUS.prRadCh = nvTm(absMin()) < 720 ? 1 : 2; fuClearCache("prSide"); nvSnd("click", S2.e); J.rad = 1; }
      return true; }, "تخرج الخيط والإبرة"),
    nvW(m || 30, function (S2, J) { return (S2.job && S2.job.th ? "تخيط بالخيط " + fuItName(S2.job.th).replace(/^.*?\(|\)$/g, "") : "تفصّل القماش") + (FUS.prRad ? " وتستمع إلى الراديو" : ""); }),
    nvD(function (S2, J) {
      if (J.th) hmUse(J.th, 3 + Math.round(nvRoll("thr" + absMin()) * 5));
      if (J.th && (hmAmt(J.th) || 0) < 8) nvWantBuy(S2, "pr_th", "خيط خياطة");
      S2.b.mood = nvC(S2.b.mood + 6); S2.b.stress = nvC(S2.b.stress - 6); S2.day.sew = (S2.day.sew || 0) + (m || 30);
      if (J.rad && FUS.prRad) { FUS.prRad = 0; fuClearCache("prSide"); nvSnd("click", S2.e); }
      nvStand(S2.e); nvMem(S2, "act", "خطتُ " + nvDur(m || 30) + (J.th ? " بخيط " + fuItName(J.th) : "") + ".", { s: 0.12 }); return true; }, "تطوي القماش")
  ]).concat(nvLitOut(S, "parents")));
}
// ليلى: المرآة والكحل صباحًا
function nvJobVanity(S) {
  return nvJob("van", "تتزين أمام المرآة", nvLitIn(S, "parents").concat([
    nvG("van", "تجلس أمام المرآة"),
    nvD(function (S2) { nvSit(S2.e, S2.P.van); return true; }),
    nvW(4, "تمشط شعرها وتضع الكحل"),
    nvD(function (S2) { var k = nvInCt("prVan", function (z) { return /kohl/.test(z); }); if (k) hmUse(k, 0.05); var hc = nvItem("pr_hcream"); if (hc) hmUse(hc, 1); FUS.mkL = 1; FUS.mkT = absMin(); S2.b.mood = nvC(S2.b.mood + 3); nvStand(S2.e); return true; })
  ]));
}
// سقي النباتات: كأس ماء من حنفية المطبخ لنبتة غرفة المعيشة، والإبريق للنبتة فوق
function nvJobWater(S) {
  return nvJob("water", "تسقي النباتات", nvLitIn(S, "kitchen").concat([
    nvG("ksink", "تملأ كأسًا بالماء"),
    nvD(function (S2, J) { J.g = nvGlass(S2); if (J.g) nvGrab(S2, J.g); if (!nvTap(S2, "ktTap", 1)) return "end"; wtDraw(0.25, !wtCold()); return true; }), nvW(0.5, "تملأ كأسًا بالماء"), nvD(function (S2) { nvTap(S2, "ktTap", 0); return true; }),
    nvWhen(nvG("fu:lvPlant", "تسقي نبتة غرفة المعيشة"), function () { return (FUS.lvPlW == null ? 1 : FUS.lvPlW) < 0.75; }),
    nvWhen(nvD(function (S2) { FUS.lvPlW = 1; fuClearCache("lvPlant"); nvSnd("pour", S2.e); return true; }), function () { return (FUS.lvPlW == null ? 1 : FUS.lvPlW) < 0.75; }),
    nvWhen(nvG("ksink", "تعيد ملء الكأس"), function () { return FUS.prPlW < 0.75; }),
    nvWhen(nvG("fu:prPlant", "تسقي نبتة غرفتها"), function () { return FUS.prPlW < 0.75; }),
    nvWhen(nvD(function (S2) { FUS.prPlW = 1; fuClearCache("prPlant"); nvSnd("pour", S2.e); return true; }), function () { return FUS.prPlW < 0.75; }),
    nvD(function (S2, J) { if (J.g) nvGlassUsed(J.g); S2.day.water = 1; S2.b.mood = nvC(S2.b.mood + 2); return true; })
  ]));
}
// نادين: واجبات من حقيبتها على مكتبها، والقلم الرصاص يقصر، والدفتر يمتلئ
function nvJobHomework(S, m) {
  return nvJob("hw", "تحل واجباتها", nvLitIn(S, "nadine").concat([
    nvG("hook", "تأخذ حقيبتها"),
    nvD(function (S2, J) { var b = S2.P.bag, fo = b && nvFlObj(b); if (fo && nvPickAny(S2, b, { k: "fl", o: fo })) { J.bag = b; } else if (b && nvFind(b) && !nvHeldByPl(b)) { nvGrab(S2, b); J.bag = b; } else { J.nob = 1; nvSay(S2, nvLine2(S2, "noBag"), 0); } return true; }),
    nvG("desk", "تجلس إلى مكتبها"),
    nvD(function (S2) { nvSit(S2.e, S2.P.desk); if (nvDark(S2.e) || nightAmt() > 0.3) { nvLightSet(S2, "ndLamp", 1); } return true; }),
    nvW(m || 35, function (S2, J) { return S2.job && S2.job.nob ? "تحاول أن تتذكر الواجب" : nvPick(["تحل مسائل الرياضيات", "تقرأ درس العلوم", "تكتب واجب اللغة الإنجليزية"], "hw" + S2.day.d); }),
    nvD(function (S2, J) {
      var pc = J.bag ? nvInCt("i:" + J.bag, function (z) { return fuIK(z) == "pencil"; }) : null; if (pc) { var ps = fuSt(pc); ps.lead = Math.max(0.1, (ps.lead == null ? 0.8 : ps.lead) - 0.12); }
      var nb = J.bag ? nvInCt("i:" + J.bag, function (z) { return /nb_sch/.test(z); }) : null; if (nb) { var ns = fuSt(nb); ns.used = Math.min(12, (ns.used || 3) + 0.2); }
      S2.day.hw = J.nob ? 0 : 1; S2.b.stress = nvC(S2.b.stress + (J.nob ? 6 : -3)); nvStand(S2.e); if (S2.lit.ndLamp) nvLightSet(S2, "ndLamp", 0);
      nvMem(S2, "act", J.nob ? "لم أجد حقيبتي فلم أحل واجبي." : "حللتُ واجباتي على مكتبي.", { s: J.nob ? 0.6 : 0.15 }); return true; }),
    nvWhen(nvG("hook", "تعلّق حقيبتها"), function (S2, J) { return !!J.bag; }),
    nvD(function (S2, J) { if (J.bag && nvHas(S2, J.bag)) nvPutHome(S2, J.bag); return true; })
  ]).concat(nvLitOut(S, "nadine")));
}
// نادين: ترسم بأقلامها الملونة (والحبر ينقص حقًا)، وأحيانًا تنزع الرسمة وتلصقها على الثلاجة بملصق نجمة
var NV_DRAWS = ["زهرة وردية كبيرة", "بيتنا وعربة أبي", "قطة تحت المطر", "شمس تبتسم فوق الجسر", "فراشة بنفسجية", "عائلتنا حول الطاولة"];
function nvJobDraw(S, m, fridge) {
  return nvJob("draw", "ترسم", nvLitIn(S, "nadine").concat([
    nvG("desk", "تجلس إلى مكتبها"),
    nvD(function (S2, J) { nvSit(S2.e, S2.P.desk); J.pens = nvAllIn("ndDesk", function (z) { return fuIK(z) == "pen" && /nd_pen/.test(z) && ((FUST[z] || {}).ink == null || FUST[z].ink > 0); }); if (!J.pens.length) { nvWantBuy(S2, "nd_pens", "أقلام تلوين"); nvSay(S2, nvLine2(S2, "noPens"), 0); return "end"; } return true; }),
    nvW(m || 20, function (S2) { return "ترسم " + nvPick(NV_DRAWS, "dr" + S2.day.d + (S2.day.drn || 0)); }),
    nvD(function (S2, J) {
      J.pens.forEach(function (z) { var s = fuSt(z); s.ink = Math.max(0, (s.ink == null ? 100 : s.ink) - (2 + nvRoll("ink" + z + absMin()) * 4)); if (s.ink < 6) nvWantBuy(S2, "nd_pens", "أقلام تلوين"); });
      S2.day.drn = (S2.day.drn || 0) + 1; S2.b.mood = nvC(S2.b.mood + 7); S2.b.stress = nvC(S2.b.stress - 5);
      J.what = nvPick(NV_DRAWS, "dr" + S2.day.d + (S2.day.drn - 1)); nvMem(S2, "act", "رسمتُ " + J.what + ".", { s: 0.15 }); nvStand(S2.e); return true; }),
    nvWhen(nvG("fridge", "تلصق رسمتها على الثلاجة"), function (S2) { return !!fridge && !!nvItem("nd_stk_star"); }),
    nvWhen(nvD(function (S2, J) {
      var sk = nvItem("nd_stk_star"), ss = sk ? fuSt(sk) : null; if (!ss || (ss.n != null && ss.n <= 0)) return true;
      var nb = "nd_nb_sch#1", ns = PKDEF[nb] && !FUGONE[nb] ? fuSt(nb) : null; if (!ns || (ns.torn || 0) >= 10) return true;
      ns.torn = (ns.torn || 0) + 1; if (ss.n == null) ss.n = 24; ss.n--;
      var id = fuDynNew("sheet"), st = fuSt(id), c = frClamp(0, 18 + nvRoll("du" + id) * 14, 36 + nvRoll("dv" + id) * 4);
      st.fN = [Math.round(c[0] * 10) / 10, Math.round(c[1] * 10) / 10, "s", "nd_stk_star"]; st.nvDraw = J.what || "رسمة";
      var pc = mk(FUPW, FUPH), g = pc.getContext("2d"), r = mul(hs(id) + 7), cols = ["#f06aa0", "#9a5ad8", "#3ab85a", "#f08a2a", "#4aa8e8", "#f0c830"];
      for (var i = 0; i < 26; i++) { g.strokeStyle = cols[Math.floor(r() * 6)]; g.lineWidth = 2; g.beginPath(); var x = 20 + r() * 110, y = 30 + r() * 150; g.moveTo(x, y); for (var k = 0; k < 6; k++) g.lineTo(x + (r() - 0.5) * 40, y + (r() - 0.5) * 40); g.stroke(); }
      g.fillStyle = "#3a3a44"; g.font = "11px 'Geeza Pro','Arial',sans-serif"; g.textAlign = "right"; g.direction = "rtl"; g.fillText("نادين", FUPW - 10, FUPH - 10);
      st.pg = { 0: [pc.toDataURL(), mk(FUPW, FUPH).toDataURL()] };
      FUC.frNote.s[0].slots.push(id); FUICO2 = {}; fuClearCache("ktFridge"); nvSnd("paper", S2.e);
      nvMem(S2, "act", "لصقتُ رسمتي (" + st.nvDraw + ") على باب المجمّد بملصق نجمة.", { s: 0.3 }); S2.b.mood = nvC(S2.b.mood + 4); return true; }, "تلصق رسمتها بملصق نجمة"), function (S2) { return !!fridge && !!nvItem("nd_stk_star"); })
  ]));
}
// نادين: دفتر الرسائل الذي لا تُرسل رسائله
function nvJobLetters(S) {
  return nvJob("letters", "تكتب في دفترها", nvLitIn(S, "nadine").concat([
    nvG("desk", "تجلس إلى مكتبها"),
    nvD(function (S2, J) { nvSit(S2.e, S2.P.desk); J.nb = nvFind("nd_letters#1") && !nvHeldByPl("nd_letters#1"); if (J.nb) nvGrab(S2, "nd_letters#1"); return true; }),
    nvW(12, function (S2) { return S2.job && S2.job.nb ? "تكتب رسالة في دفترها السري" : "تبحث عن دفتر رسائلها"; }),
    nvD(function (S2, J) { if (J.nb) { var s = fuSt("nd_letters#1"); s.used = Math.min(12, (s.used || 4) + 0.3); S2.b.stress = nvC(S2.b.stress - 8); S2.b.mood = nvC(S2.b.mood + 4); nvPutHome(S2, "nd_letters#1"); } else { S2.b.puzzle = nvC(S2.b.puzzle + 10); nvSay(S2, nvLine2(S2, "noLetters"), 0); nvMem(S2, "anom", "دفتر رسائلي ليس على مكتبي!", { s: 0.85 }); } nvStand(S2.e); return true; })
  ]));
}
// أمير: الدراسة على حاسوبه القديم (الشاحن في المشترك فوق المكتب) — منقولة من النسخة السابقة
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
function nvJobStudy(S, m) {
  return nvJob("study", "يدرس على مكتبه", nvLitIn(S, "bro").concat([
    nvG("desk", "يذهب إلى مكتبه"),
    nvD(function (S2) {
      if (!nvSit(S2.e, "chairA")) { var o = FUID.chairA, st = o && fuChairSeat(o); if (st && st.who === player && !S2.cd.chair) { S2.cd.chair = 1; nvSay(S2, nvLine2(S2, "chairTaken"), 0); } nvFace(S2.e, { x: BID.s4.x + 84, y: S2.e.y }); }
      if (nvDark(S2.e) || nightAmt() > 0.3) { if (hxKeyOn("lampA") || !FUS.lampA) { FUS.lampA = 1; nvSnd("click", S2.e); fuClearCache("desk"); } }
      var chg = nvLapCheck(S2);
      if (!FUS.lap && (FUS.lapBat == null || FUS.lapBat > 3 || chg)) { FUS.lap = 1; fuClearCache("desk"); }
      return true; }),
    nvW(m || 30, function () { return nvTm(absMin()) > 1250 && FUS.lap ? "يشاهد فيلمًا وثائقيًا على حاسوبه" : FUS.lap ? "يدرس على حاسوبه" : "يدرس من كتبه"; }),
    nvD(function (S2) { S2.day.st = (S2.day.st || 0) + (m || 30); S2.b.stress = nvC(S2.b.stress + 2); if (FUS.lap && FUS.lapBat < 12 && !nvLapCheck(S2)) { FUS.lap = 0; fuClearCache("desk"); nvMem(S2, "act", "أطفأتُ حاسوبي قبل أن تنفد بطاريته، وأكملتُ من الكتب.", { s: 0.3 }); } return true; })
  ]), { study: 1, end: function (S2, J, ab) { if (ab) return; } });
}
function nvDeskOff(S) { var e = S.e; if (e.seat && e.seat.fu && e.seat.fu.id == "chairA") nvStand(e); if (FUS.lap) { FUS.lap = 0; nvSnd("click", e); } if (FUS.lampA) { FUS.lampA = 0; nvSnd("click", e); } fuClearCache("desk"); }
function nvBridgeDay(S, d0) { return nvRoll("bridge|" + S.name + "|" + d0) < S.P.bridgeP && !nvWxCache().rain && !nvWxCache().snow && !nvWxCache().storm; }
function nvJobBridge(S, until) {
  return nvJob("bridge", "يتمشى ليلًا", [nvD(function (S2) { nvDeskOff(S2); return true; })].concat(nvOutSteps(S), [
    nvG("bridge", "يمشي إلى جسر الحديد"),
    nvW(function () { return Math.max(2, until - nvTm(absMin())); }, "يتمشى عند جسر الحديد"),
    nvD(function (S2) { S2.day.brw = 1; S2.b.stress = nvC(S2.b.stress - 10); S2.b.mood = nvC(S2.b.mood + 5); nvMem(S2, "act", "تمشيتُ ليلًا عند جسر الحديد؛ الهواء هناك يصفّي ذهني.", { s: 0.3 }); return true; }),
    nvG("door", "يعود إلى البيت")
  ], nvInSteps(S)), { sticky: 1, out: 1 });
}
// الخروج إلى مكان بعيد (الجامعة، المدرسة): يمشي حتى الباب أو البوابة ثم يغيب حتى موعد عودته
function nvJobAway(S, where, label, back, bag) {
  return nvJob("away", label, [
    nvWhen(nvG(bag == "hook" ? "hook" : "hang", "يأخذ حقيبته"), function (S2) { return !!S2.P.bag; }),
    nvWhen(nvD(function (S2, J) { var b = S2.P.bag, fo = b && nvFlObj(b); if (fo) nvPickAny(S2, b, { k: "fl", o: fo }); else if (b && nvFind(b) && !nvHeldByPl(b)) nvGrab(S2, b); else if (b && nvHeldByPl(b)) { nvSay(S2, nvLine2(S2, "bagWithP"), 1); nvRelAdd(S2, NV_ST, 0, 0, 0, 4, "كانت حقيبتي مع ستيفن حين أردتُ الخروج."); S2.b.stress = nvC(S2.b.stress + 6); } else { nvSay(S2, nvLine2(S2, "bagLost"), 1); S2.b.stress = nvC(S2.b.stress + 10); } return true; }, "يأخذ حقيبته"), function (S2) { return !!S2.P.bag; })
  ].concat(nvOutSteps(S), [
    nvG(where, label),
    nvD(function (S2) { S2.backAt = nvD0(absMin()) + back; nvSetAway(S2, true, S2.P.voice == "nadine" ? "school" : S2.P.voice == "amir" ? "uni" : "out"); S2.awayTxt = label; nvMem(S2, "act", label + ".", { s: 0.15 }); return true; })
  ]), { sticky: 1, out: 1 });
}
function nvJobBack(S, from) {
  return nvJob("back", "يعود إلى البيت", [
    nvD(function (S2) { var g = nvSpot(from, S2) || nvSpot("gate", S2); nvSetAway(S2, false); if (g) { S2.e.x = g.x; S2.e.y = g.y; S2.e.floor = g.f || 0; S2.e.lx = g.x; S2.e.ly = g.y; } S2.awayTxt = ""; S2.b.social = nvC(S2.b.social + 15); return true; }),
    nvG("door", "يدخل البيت")
  ].concat(nvInSteps(S), [
    nvWhen(nvG(S.P.voice == "nadine" ? "hook" : "hang", "يعلّق حقيبته"), function (S2) { return !!(S2.P.bag && nvHas(S2, S2.P.bag)); }),
    nvD(function (S2) {
      if (S2.P.bag && nvHas(S2, S2.P.bag)) {
        // متعب أو متضايق: يرمي حقيبته على الأرض بدل أن يعلّقها (ثم يرفعها أو يرفعها غيره)
        if ((S2.b.energy < 30 || S2.b.mood < 35) && nvRnd(S2, "bagToss") < 0.6) { nvFloorDrop(S2, S2.P.bag, S2.e.x + 2.5, S2.e.y + 2, "tired", S2.e.floor || 0); nvSay(S2, nvLine2(S2, "it_bagToss"), 0); }
        else nvPutHome(S2, S2.P.bag);
      }
      S2.day.back = 1; return true; })
  ]), { sticky: 1 });
}

// ---------------------------------------------------------------------
// 22) منبه ليلى المعدني: يرن بحسب وقته هو، وليلى تسكته وتقوم للفجر — أو تبحث عنه إن حُرّك، أو تفوتها الصلاة إن أُطفئ
// ---------------------------------------------------------------------
function nvAlarmTick(S) {
  if (S.P.voice != "layla") return;
  var e = S.e;
  if (FUS.almR && e.fuBed && !S.alm) {
    var ap = typeof prItemPos == "function" ? prItemPos("pr_clock#1") : null, heard = ap ? nvClarity({ x: ap.x, y: ap.y, floor: ap.f }, e, 1) * (ap.muf ? 1 - ap.muf : 1) : 0;
    if (heard < 0.15 && !prAlarmHere()) return;
    S.alm = { t: absMin(), here: prAlarmHere() }; nvAbort(S);
    nvQueue(S, nvJobAlarmOff(S), true);
  }
  if (!FUS.almR && S.alm && absMin() - S.alm.t > 30) S.alm = null;
}
function nvJobAlarmOff(S) {
  return nvJob("alarm", "تسكت المنبه", [
    nvD(function (S2, J) { if (S2.alm && S2.alm.here) { FUS.almR = 0; FUS.almOn = 0; nvSnd("click", S2.e); S2.alm.done = 1; nvMem(S2, "act", "رنّ المنبه للفجر فأنزلتُ مفتاحه وقمتُ.", { s: 0.15 }); } nvBedOut(S2); S2.wkT = absMin(); return true; }, "تسكت المنبه"),
    nvWhen({ k: "go", to: function () { var ap = prItemPos("pr_clock#1"); return ap ? { b: bAt(ap.x, ap.y), f: ap.f, x: ap.x, y: ap.y + 4 } : null; }, a: "تبحث عن المنبه الذي يرن" }, function (S2) { return FUS.almR && !(S2.alm && S2.alm.here); }),
    nvWhen(nvD(function (S2) { FUS.almR = 0; FUS.almOn = 0; nvSnd("click", S2.e); S2.b.puzzle = nvC(S2.b.puzzle + 8); nvSay(S2, nvLine2(S2, "alarmMoved"), 0); nvMem(S2, "anom", "وجدتُ منبهي في غير مكانه، بعيدًا عن المنضدة، فأسكتّه.", { s: 0.7 }); return true; }, "تسكت المنبه"), function (S2) { return !(S2.alm && S2.alm.here); })
  ], { urgent: 1 });
}
// قبل النوم: تضبط عقرب التنبيه على وقت فجر الموسم (القرص 12 ساعة) إن كان بعيدًا عنه
function nvAlarmSet(S) {
  if (S.P.voice != "layla" || !FUS.clkBat || !prAlarmHere()) return;
  var f = nvPrayT("fajr") - 4, cur = ((FUS.almT % 720) + 720) % 720, want = ((f % 720) + 720) % 720;
  if (Math.abs(cur - want) > 12) { FUS.almT = f; FUS.almK = -1; nvMem(S, "act", "ضبطتُ المنبه على " + nvHM(f) + " لصلاة الفجر.", { s: 0.15 }); }
}


// ---------------------------------------------------------------------
// 23) أدوات الكلام والانتظار (مشتركة)
// ---------------------------------------------------------------------
function nvLater(ms, f) { NV_Q.push({ at: performance.now() + ms, f: f }); }
function nvSay(S, txt, loud) { if (!txt || S.away || S._sim || NV_SKIPPING) return; S.saidT = absMin(); nvSpeak(S.e, txt, loud || 0); nvMem(S, "said", "قلتُ: «" + txt + "»", { s: 0.2 }); try { nvQMark(S, txt); } catch (er) {} }
function nvThink(S) { if (!S._sim && nvCan(S, "think", 20)) nvBubble(S.e, "", { th: 1 }); }
function nvCan(S, k, mins) { var now = absMin(); if (S.cd[k] && now < S.cd[k]) return false; S.cd[k] = now + (mins || 6); return true; }
function nvNearP(S) { return player && !player.asleep && !S.e.asleep && !S.away && nvClarity(S.e, player, 0) >= 0.45; }
function nvFamHome(S) { return Object.keys(NV).filter(function (n) { var O = NV[n]; return O !== S && !O.away && nvHomeE(O.e); }).length + (player && nvHomeE(player) ? 1 : 0); }
// ملابس النوم للوالدين: كريم بثوب قديم، وليلى بثوب البيت دون حجاب
NV_FIT.karim.sleep = [["under"], ["vest"], ["thobe", /thobe_g/]];
NV_FIT.layla.sleep = [["under"], ["dress", /hdress/]];

// ---------------------------------------------------------------------
// 24) منبه أمير الرقمي (منقول): يرن 06:45، ويضيع وقته مع انقطاع الكهرباء
// ---------------------------------------------------------------------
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
function nvAlarmNight(S) {
  var e = S.e;
  if (!(FUS.amLost && FUS.alarmA && hxOn("alarmA"))) { S.amPrev = -1; return; }
  var c = Math.floor(amClk()); if (S.amPrev >= 0 && S.amPrev < 405 && c >= 405 && e.asleep && e.fuBed) {
    var tm = nvTm(absMin()); if (tm < 395 || tm > 480) {
      FUS.amLost = 0; nvSnd("key", e);
      nvMem(S, "event", "أيقظني المنبه عند " + nvHM(absMin()) + "؛ ساعته كانت خاطئة منذ انقطاع الكهرباء، فضبطتُها وعدتُ للنوم.", { s: 0.6 });
      S.b.mood = nvC(S.b.mood - 4); nvSay(S, nvLine2(S, "alarmNight"), 0);
    }
  }
  S.amPrev = c;
}
// نادين تكره الظلام الدامس: إن انطفأ مصباحها الليلي وهي نائمة تستيقظ وتمد يدها إليه
function nvNightLamp(S) {
  var e = S.e; if (S.P.voice != "nadine" || !e.asleep || !e.fuBed || !nvInRoom(e, "nadine") || nightAmt() < 0.4 || nvLit(e)) { S.dark = 0; return; }
  if (S.day.darkGive) return;
  S.dark = (S.dark || 0) + 0.25; if (S.dark < 12) return; S.dark = 0;
  S.b.stress = nvC(S.b.stress + 6); S.day.darkN = (S.day.darkN || 0) + 1;
  if (!FUS.ndNight) { FUS.ndNight = 1; fuClearCache("ndNight"); nvSnd("click", e); nvMem(S, "event", "استيقظتُ في الظلام؛ كان مصباحي الليلي مطفأً فأشعلته.", { s: 0.55 }); if (nvInRoom(player, "nadine")) nvSay(S, nvLine2(S, "darkWake"), 0); return; }
  // المفتاح مشغّل والظلام باقٍ: الكهرباء أو القابس
  S.day.darkGive = 1; S.b.stress = nvC(S.b.stress + 10);
  nvMem(S, "anom", "استيقظتُ في ظلام دامس ومصباحي الليلي لا يضيء (" + (typeof hxWhy == "function" ? hxWhy("ndNight") : "لا كهرباء") + ")؛ غطيتُ رأسي حتى نمت.", { s: 0.75 });
  if (nvInRoom(player, "nadine")) nvSay(S, nvLine2(S, "darkNoPower"), 0);
}

// ---------------------------------------------------------------------
// 25) النوم والاستيقاظ: بملابس النوم، والأنوار بحسب من في الغرفة، والنوم يستمر حتى موعد القيام
// ---------------------------------------------------------------------
function nvSleepBlk(S) { var b = nvBlockAt(S, absMin()); return !!(b && b.sleep); }
// لا يبدّل ملابسه أمام ستيفن (إلا أمير: أخوان في غرفة واحدة)
function nvPrivStep(S) {
  return nvD(function (S2, J) {
    var rk = S2.P.room; if (S2.P.voice == "amir" || !(player && !player.asleep && nvInRoom(player, rk))) return true;
    if (!J.askO) { J.askO = 1; J.tO = absMin(); nvSay(S2, nvLine2(S2, "dressOut"), 0); }
    if (absMin() - J.tO > 3) { nvRelAdd(S2, NV_ST, 0, 0, -1, 5, "بقي ستيفن في الغرفة وأنا أريد أن أبدّل ملابسي."); return true; }
    return false;
  }, "ينتظر أن يخرج ستيفن");
}
function nvJobBedprep(S) {
  var v = S.P.voice;
  var inner = nvToiletInner(S, false).concat(nvSinkInner(S, "brush"));
  return nvJob("bedprep", "يستعد للنوم", (v == "amir" ? [nvG("desk", "يطفئ أجهزته"), nvD(function (S2) { nvDeskOff(S2); return true; }), nvG("shelf", "يتفقد منبهه"),
    nvD(function (S2) {
      if (FUS.amLost) { FUS.amLost = 0; nvSnd("key", S2.e); nvMem(S2, "act", "ضبطتُ ساعة منبهي؛ كانت تومض منذ انقطاع الكهرباء.", { s: 0.4 }); nvSay(S2, nvLine2(S2, "alarmFix"), 0); }
      if (!FUS.alarmA) { FUS.alarmA = 1; fuClearCache("shelfA"); nvMem(S2, "act", "وجدتُ منبهي مطفأً فشغّلته على 06:45.", { s: 0.45 }); nvSay(S2, nvLine2(S2, "alarmOff"), 0); }
      return true; }, "يتفقد منبهه")] : []).concat(nvBathSteps(S, inner, "يستعد للنوم", true), [
    nvD(function (S2) { S2.day.bp = 1; return true; })
  ]), { sticky: 1 });
}
function nvJobSleep(S) {
  var e = S.e, v = S.P.voice, rk = S.P.room, key = NVD.roomL[rk];
  var loop = nvD(function (S2) { if (!S2.e.fuBed) return "fail"; if (S2.wakeT && absMin() >= S2.wakeT) S2.wakeT = 0; if (!S2.wakeT) S2.e.asleep = true; return nvSleepBlk(S2) ? false : true; }, "نائم");
  if (e.fuBed && e.fuBed.o === FUID[S.P.bed]) return nvJob("sleep", "نائم", [loop], { sleep: 1 });
  return nvJob("sleep", "ذاهب إلى النوم", nvLitIn(S, rk).concat([
    nvWhen(nvG("ward", "يلبس ملابس النوم"), function (S2) { return S2.fit != "sleep"; }),
    nvWhen(nvPrivStep(S), function (S2) { return S2.fit != "sleep"; }),
    nvWhen(nvD(function (S2) {
      var L = nvFitList(S2, "sleep"); nvWornL(S2).slice().forEach(function (z) { if (L.indexOf(z) < 0) nvOff(S2, z); });
      L.forEach(function (z) { nvWear(S2, z); }); S2.fit = "sleep"; S2.day.fresh = 0; nvLookSync(S2); nvSnd("cloth", S2.e); return true; }, "يلبس ملابس النوم"), function (S2) { return S2.fit != "sleep"; }),
    nvWhen(nvD(function (S2) { nvAlarmSet(S2); return true; }, "تضبط المنبه"), function () { return v == "layla"; }),
    nvG("bedSide", "يذهب إلى سريره"),
    nvD(function (S2, J) {
      if (v == "nadine") { if (!FUS.ndNight) { FUS.ndNight = 1; fuClearCache("ndNight"); nvSnd("click", S2.e); } if (FUS.ndLamp) { FUS.ndLamp = 0; fuClearCache("ndDesk"); } }
      if (v == "amir" && (FUS.lap || FUS.lampA)) nvDeskOff(S2);
      if (!key || !FUS[key]) return true;
      if (nvPlayerAwakeIn(rk)) { if (!J.askL) { J.askL = 1; J.tL = absMin(); if (nvCan(S2, "lt", 60)) { nvSay(S2, nvLine2(S2, "lightPls"), 0); S2.ask = { k: "light", t: absMin() }; } } return absMin() - J.tL >= 4 || !FUS[key]; }
      if (rk == "parents" && Object.keys(NV).some(function (n) { var O = NV[n]; return O !== S2 && nvInRoom(O.e, "parents") && !O.e.asleep && !O.e.fuBed; })) return true;
      J.goSw = 1; return true; }, "ينتظر أن يُطفأ النور"),
    nvWhen(nvG(function () { return "fu:" + NVD.sw[key]; }, "يطفئ النور"), function (S2, J) { return !!J.goSw && FUS[key]; }),
    nvWhen(nvD(function (S2) { nvLightSet(S2, key, 0); return true; }), function (S2, J) { return !!J.goSw; }),
    nvWhen(nvG("bedSide", "يذهب إلى سريره"), function (S2, J) { return !!J.goSw; }),
    nvD(function (S2) { if (!nvBedIn(S2)) return "fail"; if (!S2.day.slp && nvTm(absMin()) >= 1200) { S2.day.slp = 1; nvMem(S2, "act", "ذهبتُ إلى النوم عند " + nvHM(absMin()) + ".", { s: 0.1 }); } return true; }, "يستلقي في سريره"),
    loop
  ]), { sleep: 1 });
}
// فاتته صلاة الفجر؟ (ليلى تبحث عن السبب: المنبه مطفأ، أو ليس في مكانه، أو بلا بطارية)
function nvFajrMiss(S) {
  if (S.day.pr.fajr || nvTm(absMin()) < nvPrayT("rise")) return;
  S.day.pr.fajr = -2; S.b.mood = nvC(S.b.mood - 8); S.b.faith = nvC(S.b.faith - 10);
  var why = S.P.voice != "layla" ? "" : !FUS.clkBat ? "بطارية المنبه فارغة" : typeof prAlarmHere == "function" && !prAlarmHere() ? "المنبه ليس على المنضدة" : !FUS.almOn ? "كان المنبه مطفأً" : "لم أسمع المنبه";
  nvMem(S, why ? "anom" : "event", "فاتتني صلاة الفجر" + (why ? "؛ " + why : "") + ".", { s: 0.7 });
  if (S.P.voice == "layla" || S.P.voice == "karim") nvLater(4000, function () { nvSay(S, nvLine2(S, "missedFajr", { why: why }), 0); });
}
function nvJobWake(S) {
  var recent = S.fajrUp && absMin() - S.fajrUp < 120;
  var inner = recent ? nvSinkInner(S, "brush") : nvToiletInner(S, false).concat(nvSinkInner(S, "face"), nvSinkInner(S, "brush"));
  return nvJob("wake", "يستيقظ", [
    nvD(function (S2) { nvBedOut(S2); S2.wkT = absMin(); S2.day.up = absMin(); S2.e.asleep = false; if (S2.P.voice == "amir") nvAmWoke(S2); else nvFajrMiss(S2); return true; }, "يستيقظ"),
    nvW(1.5, "يجلس على طرف السرير"),
    nvD(function (S2) { if (nvDark(S2.e) && !nvSleeperIn(S2, S2.P.room)) { var k = NVD.roomL[S2.P.room]; if (k && !FUS[k]) nvLightSet(S2, k, 1); } return true; })
  ].concat(nvBathSteps(S, inner, "روتين الصباح", true)), { sticky: 1 });
}
// الوالدان: يقومان على منبه ليلى للفجر (يتوضآن ويصليان ثم يعودان للنوم إن بقي وقت)
function nvJobFajrWake(S) {
  return nvJob("fajrw", "يقوم لصلاة الفجر", [
    nvD(function (S2) { nvBedOut(S2, false); S2.e.asleep = false; S2.fajrUp = absMin(); return true; }, "يقوم من فراشه"),
    nvW(1, "يجلس على طرف السرير")
  ].concat(nvBathSteps(S, nvToiletInner(S, false).concat(nvSinkInner(S, "wudu")), "يتوضأ للفجر", true)), { sticky: 1 });
}
var _nvAlarmOff0 = nvJobAlarmOff;
nvJobAlarmOff = function (S) {
  var J = _nvAlarmOff0(S), f0 = J.s[0].f;
  J.s = J.s.concat(nvJobFajrWake(S).s.slice(2)); J.a = "تسكت المنبه وتقوم للفجر";
  J.s[0].f = function (S2, J2) { var r = f0(S2, J2); S2.fajrUp = absMin(); return r; };
  return J;
};
// كريم ينام بجانب ليلى: يسمع منبهها ويقوم معها
function nvAlarmK(S) {
  if (S.P.voice != "karim" || !S.e.fuBed || S.day.fajrW || S.day.up) return;
  var L = NV["ليلى نجيم"], ring = FUS.almR || (L && L.alm && absMin() - L.alm.t < 2 && L.alm.t >= S.day.d);
  if (!ring || !nvInRoom(S.e, "parents")) return;
  S.day.fajrW = 1; nvAbort(S); S.job = nvJobFajrWake(S); nvMem(S, "act", "استيقظتُ على منبه ليلى لصلاة الفجر.", { s: 0.12 });
}
function nvAmWoke(S) {
  var now = absMin(), d0 = nvD0(now), W0 = nvWakeCalc(S, d0);
  S.wk = { d: d0, w: now, why: W0.why };
  if (nvSchool(now) && nvTm(now) > 430) {
    S.b.stress = nvC(S.b.stress + 12); S.b.mood = nvC(S.b.mood - 6); S.day.late = 1;
    var why = W0.why == "off" ? "كان المنبه مطفأً" : W0.why == "power" ? "المنبه بلا كهرباء" : "لم يرنّ المنبه في وقته";
    nvMem(S, "event", "استيقظتُ متأخرًا عند " + nvHM(now) + "؛ " + why + ".", { s: 0.7 });
    nvSay(S, nvLine2(S, W0.why == "off" ? "lateOff" : "lateAlarm"), 1);
    if (W0.why == "off") nvRelAdd(S, NV_ST, -1, -2, 0, 5, "");
  } else nvMem(S, "act", "استيقظتُ عند " + nvHM(now) + ".", { s: 0.15 });
}
// الدش كما يحدث فعلًا: يأخذ داخلية وجوارب نظيفة ويضعها على العلّاقة، يخلع قطعة قطعة أمامك (الحذاء، الجوارب،
// العلوي، السفلي) ويعلّقها، يسحب الستارة ثم يخلع الداخلية، يفتح الماء ويستحم تحته، يغلقه ويتنشف بالمنشفة
// ملفوفًا بها، يفتح الستارة ويلبس قطعة قطعة، ثم يعلّق المنشفة المبللة مكانها
function nvShOrd(z) { var k = nvClKind(z); return NV_SHOEK[k] ? 0 : k == "socks" ? 1 : NV_COATK[k] ? 2 : NV_OUTK[k] ? 3 : (NV_TOPK[k] || NV_FULL[k] || k == "vest" || k == "abaya" || k == "pinafore") ? 4 : k == "under" ? 9 : 5; }
function nvShHang(S, J, z) {   // قطعة خلعها: الوسخة الداخلية إلى السلة، والباقي على علّاقة الحمام إن اتسعت
  var W = FUC[NV_CTK[S.P.voice].w].s[0].slots, i = W.indexOf(z); if (i < 0) return;
  var k = nvClKind(z); if (k == "under" || k == "socks") { nvOff(S, z, "hamper"); return; }
  var R = FUC.gbRail && FUC.gbRail.s[1];
  W[i] = null;
  if (R && R.slots.filter(function (q) { return q; }).length < (R.cap || 8)) nvPut(z, "gbRail", 1); else nvPut(z, "hamper", 0);
  J.offs.push(z); fuClearCache(NV_CTK[S.P.voice].w);
}
function nvShTick(J, k, gap) { var t = absMin(); if (J[k] != null && t - J[k] < (gap || 0.12)) return false; J[k] = t; return true; }
function nvJobShower(S) {
  return nvJob("shower", "ذاهب للاستحمام", [
    nvG("ward", "يأخذ ملابس نظيفة"),
    nvD(function (S2, J) { S2.day.fresh = 1; ["under", "socks"].forEach(function (k) { var z = nvPickCl(S2, [k], "sh" + k); if (z && nvGrab(S2, z)) (J.cl = J.cl || []).push(z); }); return true; }, "يأخذ ملابس نظيفة")
  ].concat(nvBathSteps(S, [
    nvG("shRail", "يعلّق ملابسه النظيفة"),
    nvD(function (S2, J) {   // الملابس النظيفة على العلّاقة حتى تبقى يداه فارغتين
      var R = FUC.gbRail && FUC.gbRail.s[1];
      (J.cl || []).forEach(function (z) { if (!nvHas(S2, z)) return; if (R && R.slots.filter(function (q) { return q; }).length < (R.cap || 8)) nvDrop(S2, z, "gbRail", 1); });
      return true; }, "يعلّق ملابسه النظيفة"),
    nvG("shower", "يستحم"),
    nvD(function (S2, J) {   // قطعة كل لحظة، والداخلية تبقى حتى يسحب الستارة
      J.offs = J.offs || [];
      var fast = NV_SKIPPING || S2._sim; if (!fast && !nvShTick(J, "ut")) return false;
      for (var n = 0; n < 20; n++) {
        var L = nvWornL(S2).filter(function (z) { return nvClKind(z) != "under"; }).sort(function (a, b) { return nvShOrd(a) - nvShOrd(b); });
        if (!L.length) { nvLookSync(S2); return true; }
        nvShHang(S2, J, L[0]); if (!fast) { nvSnd("cloth", S2.e); nvLookSync(S2); return false; }
      }
      return true; }, "يخلع ملابسه"),
    nvD(function (S2, J) { J.cur0 = FUS.shCur ? 1 : 0; if (!FUS.shCur) { FUS.shCur = 1; fuClearCache("gbShCur"); nvSnd("cloth", S2.e); } return true; }, "يسحب الستارة"),
    nvD(function (S2, J) {
      nvWornL(S2).slice().forEach(function (z) { nvShHang(S2, J, z); }); nvLookSync(S2);
      FUS.shw = 1; S2.shw = 1; fuClearCache("gbShCur"); fuClearCache("gbShower"); nvSnd("shower", S2.e); return true; }, "يفتح الماء"),
    nvW(function (S2) { return S2.P.voice == "layla" || S2.P.voice == "nadine" ? 14 : 9; }, "يستحم"),
    nvD(function (S2, J) {
      J.hot = nvShowerUse(S2); FUS.shw = 0; S2.shw = 0; fuClearCache("gbShCur"); fuClearCache("gbShower"); S2.day.sh = 1; FUS.flWet = Math.min(1, (FUS.flWet || 0) + (J.cur0 ? 0.2 : 0.5));
      var tw = nvItem("gb_btowel"); if (tw && nvFreeHands(S2) > 0 && nvGrab(S2, tw)) J.tw = tw;
      S2.towel = nvCol(tw || "gb_btowel", "#e8d8bc"); nvLookSync(S2); return true; }, "يغلق الماء ويتنشف"),
    nvW(1, "يتنشف بالمنشفة"),
    nvD(function (S2, J) { if (!J.cur0 && FUS.shCur) { FUS.shCur = 0; fuClearCache("gbShCur"); nvSnd("cloth", S2.e); } return true; }, "يفتح الستارة"),
    nvG("shRail", "يلبس"),
    nvD(function (S2, J) {   // يلبس قطعة كل لحظة: الداخلية والجوارب النظيفة، ثم ما خلعه بالعكس
      if (!J.dq) {
        J.dq = (J.cl || []).slice().sort(function (a, b) { return nvShOrd(b) - nvShOrd(a); }).concat((J.offs || []).filter(function (z) { var k = nvClKind(z); return k != "under" && k != "socks"; }).reverse());
        J.gone = [];
      }
      var fast = NV_SKIPPING || S2._sim; if (!fast && !nvShTick(J, "ut2")) return false;
      while (J.dq.length) {
        var z = J.dq.shift(), w = nvFind(z);
        if (FUGONE[z] || nvHeldByPl(z) || !w || !(w.k == "gbRail" || w.k == "hamper" || w.k == NV_CTK[S2.P.voice].c)) { if ((J.offs || []).indexOf(z) >= 0) J.gone.push(z); continue; }
        if (nvHas(S2, z)) { var sl = nvCarry(S2), ii = sl.indexOf(z); if (ii >= 0) sl[ii] = null; }
        nvWear(S2, z); nvSnd("cloth", S2.e);
        if (nvClKind(z) == "under" && J.tw) { S2.towel = 0; var hm = nvHome(J.tw); if (nvHas(S2, J.tw)) nvDrop(S2, J.tw, hm && FUC[hm[0]] ? hm[0] : "gbRail", hm && FUC[hm[0]] ? hm[1] : 0); J.tw = null; }
        if (!fast) { nvLookSync(S2); return false; }
      }
      if (S2.towel) { S2.towel = 0; if (J.tw && nvHas(S2, J.tw)) { var hm2 = nvHome(J.tw); nvDrop(S2, J.tw, hm2 && FUC[hm2[0]] ? hm2[0] : "gbRail", hm2 && FUC[hm2[0]] ? hm2[1] : 0); } }
      nvWornL(S2).forEach(function (z) { if (nvClKind(z) == "under" && (J.cl || []).indexOf(z) < 0 && nvWornL(S2).filter(function (q) { return nvClKind(q) == "under"; }).length > 1) nvOff(S2, z, "hamper"); });
      S2.day.fresh = 0; nvLookSync(S2);
      if (J.gone.length) { nvSay(S2, nvLine2(S2, "showerClothesGone", { it: nvBaseName(J.gone[0]) }), 1); nvMem(S2, "anom", "خرجتُ من الدش فلم أجد " + nvDefIt(nvBaseName(J.gone[0])) + " على العلّاقة.", { s: 0.6 }); S2.b.puzzle = nvC(S2.b.puzzle + 5); }
      if (!J.hot) { nvSay(S2, nvLine2(S2, "coldShower"), 0); nvMem(S2, "obs", "كان ماء الدش باردًا؛ السخان لم يسخّن.", { s: 0.5 }); }
      if (S2.wetTowel) { S2.wetTowel = 0; nvSay(S2, nvLine2(S2, "wetTowel"), 0); nvRelAdd(S2, NV_ST, 0, 0, -1, 3, "وجدتُ منشفة الحمام مبللة."); }
      return true; }, "يلبس")
  ], "يستحم", true)), { sticky: 1, end: function (S2, J, ab) {
    // انقطع الاستحمام (نداء، حريق، طرق…): يوقف الماء ويلبس ما خلعه قبل أن يخرج
    if (S2.shw) { FUS.shw = 0; S2.shw = 0; fuClearCache("gbShCur"); fuClearCache("gbShower"); }
    if (!ab) return;
    if (J.tw && nvHas(S2, J.tw)) { var hm = nvHome(J.tw); nvDrop(S2, J.tw, hm && FUC[hm[0]] ? hm[0] : "gbRail", hm && FUC[hm[0]] ? hm[1] : 0); }
    S2.towel = 0;
    (J.cl || []).forEach(function (z) { if (!FUGONE[z] && nvFind(z) && !nvHeldByPl(z)) nvWear(S2, z); });
    (J.offs || []).forEach(function (z) { var k = nvClKind(z); if (k == "under" && (J.cl || []).length) return; if (!FUGONE[z] && nvFind(z) && !nvHeldByPl(z) && nvWornL(S2).indexOf(z) < 0 && nvFind(z).k != "hamper") nvWear(S2, z); });
    if (J.cur0 === 0 && FUS.shCur) { FUS.shCur = 0; fuClearCache("gbShCur"); }
    nvLookSync(S2); } });
}
// لقمة بين الوجبات: خبز وجبن من الثلاجة على الطاولة
function nvJobSnack(S) {
  return nvJob("snack", "يأكل لقمة", nvLitIn(S, "kitchen").concat([
    nvG("fridge", "يفتح الثلاجة"),
    nvD(function (S2, J) { nvSnd("fridge", S2.e); J.f = nvEatNow(S2, { k: "snack", eat: {}, tea: 0 }); return true; }, "يأخذ شيئًا يأكله"),
    nvG("fu:" + S.P.seat, "يجلس ليأكل"),
    nvD(function (S2) { nvSit(S2.e, S2.P.seat); return true; }),
    nvW(6, "يأكل لقمة"),
    nvD(function (S2, J) { nvStand(S2.e); var f = J.f || { parts: [] }; var g = f.parts.filter(function (x) { return x != "ماء"; }); nvMem(S2, "act", g.length ? "أكلتُ لقمة: " + g.join(" و") + "." : "لم أجد ما آكله.", { s: 0.15 }); if (!g.length) { S2.cd.nofood = absMin() + 90; nvSay(S2, nvLine2(S2, "noFood"), 0); } return true; })
  ]).concat(nvLitOut(S, "kitchen")));
}
function nvJobIdle(S, a, m) { return nvJob("idle", a || "يرتاح", [nvG("room", a || "يرتاح"), nvW(m || 5, a || "يفكر")]); }

// ---------------------------------------------------------------------
// 26) جداول الأيام (من اللوربوك): كتل زمنية لكل واحد. الكتلة تعرف مهمتها الحية (live)،
//     ونوع ملابسها (fit) ومكانها بعد تمرير الوقت (at)، وعلامة النوم أو الغياب
// ---------------------------------------------------------------------
function nvWashDay(d0) { var w = nvDow(d0); return w == 0 || w == 3; }
function nvUp(S) { return !S.day.up; }
function nvWakeL(S2) { return S2.day.up ? "skip" : nvJobWake(S2); }
var NV_PLANS = {};
NV_PLANS.layla = function (S, d0) {
  var L = [], dw = nvDow(d0), fri = dw == 5;
  L.push(nvBlk("sleepM", d0, d0 + 375, { sleep: 1, ok: nvUp }));
  L.push(nvBlk("wake", d0 + 375, d0 + 420, { pri: 2, once: 1, live: nvWakeL }));
  L.push(nvBlk("dress", d0 + 378, d0 + 560, { once: 1, fit: "home", live: function (S2) { return S2.fit == "home" ? "skip" : nvJobDress(S2, "home", "تلبس ثياب البيت"); } }));
  L.push(nvBlk("van", d0 + 382, d0 + 570, { once: 1, at: "van", live: function (S2) { return nvJobVanity(S2); } }));
  L.push(nvBlk("bfprep", d0 + 392, d0 + 420, { pri: 3, once: 1, at: "stove", live: function (S2) { return nvJobBfPrep(S2); } }));
  L.push(nvBlk("clearBf", d0 + 440, d0 + 520, { once: 1, at: "ksink", ok: function () { return NV_MEAL && NV_MEAL.k == "bf" && NV_MEAL.st == "ready" && absMin() - NV_MEAL.ready > 25; }, live: function (S2) { return nvJobClear(S2); } }));
  L.push(nvBlk("wash", d0 + 500, d0 + 600, { once: 1, at: "washer", ok: function () { return (nvWashDay(d0) || nvLaundryN() >= 9) && nvLaundryN() > 0 && !FUS.wEnd && !FUS.wDone && nvAllIn("washer").length == 0; }, live: function (S2) { return nvJobWash(S2); } }));
  L.push(nvBlk("hang", d0 + 500, d0 + 1080, { pri: 2, at: "washer", ok: function () { return FUS.wDone && !FUS.wEnd && nvAllIn("washer").length > 0; }, live: function (S2) { return nvJobHang(S2); } }));
  L.push(nvBlk("fold", d0 + 600, d0 + 1140, { pri: 1, at: "line", ok: function () { var w = nvWxCache(), A = nvLineAny(); return (A.length && (nvLineDry().length >= Math.min(3, A.length) || w.rain || w.snow || nightAmt() > 0.6)) || (FUS.dDone && nvAllIn("dryer").length > 0); }, live: function (S2) { var w = nvWxCache(); return nvJobFold(S2, w.rain || w.snow); } }));
  L.push(nvBlk("shop", d0 + 540, d0 + 1200, { once: 1, at: "lvShoes", ok: function (S2) { var L2 = nvListL().filter(function (q) { return !q.done && NV_BUY[nvBuyKey(q.k)] && nvStillNeed(q.k); }); return !S2.day.shop && (L2.length >= NVD.shopMin || L2.some(function (q) { return NV_ESS[q.k]; })) && !nvWxCache().storm && nvTm(absMin()) < 1230; }, live: function (S2) { return nvJobShop(S2); } }));
  L.push(nvBlk("cook", d0 + 640, d0 + 740, { pri: 3, once: 1, at: "stove", live: function (S2) { S2.mealK = "lunch"; var r = nvRecPick(S2, d0); return r ? nvJobCook(S2, r) : "skip"; } }));
  L.push(nvBlk("clearL", d0 + 760, d0 + 860, { once: 1, at: "ksink", ok: function () { return NV_MEAL && NV_MEAL.k == "lunch" && NV_MEAL.st == "ready" && absMin() - NV_MEAL.ready > 30; }, live: function (S2) { return nvJobClear(S2); } }));
  L.push(nvBlk("water", d0 + 900, d0 + 1000, { once: 1, ok: function () { return (FUS.prPlW != null && FUS.prPlW < 0.75) || (FUS.lvPlW != null && FUS.lvPlW < 0.75); }, live: function (S2) { return nvJobWater(S2); } }));
  L.push(nvBlk("sewM", d0 + 600, d0 + 640, { free: 1, at: "sew", live: function (S2) { return nvJobSew(S2, 25); } }));
  L.push(nvBlk("sewA", d0 + 860, d0 + 1020, { free: 1, at: "sew", live: function (S2) { return nvJobSew(S2, 30); } }));
  if (!fri) {
    L.push(nvBlk("dinprep", d0 + 1135, d0 + 1170, { pri: 3, once: 1, at: "stove", live: function (S2) { return nvJobDinnerPrep(S2); } }));
    L.push(nvBlk("clearD", d0 + 1185, d0 + 1290, { once: 1, at: "ksink", ok: function () { return NV_MEAL && NV_MEAL.k == "dinner" && NV_MEAL.st == "ready" && absMin() - NV_MEAL.ready > 30; }, live: function (S2) { return nvJobClear(S2); } }));
  } else L.push(nvBlk("friday", d0 + 1125, d0 + 1230, { pri: 4, once: 1, at: "b:nei", live: function (S2) { return nvJobNei(S2); } }));
  L.push(nvBlk("tea", d0 + 1230, d0 + 1290, { once: 1, at: "stove", ok: function () { return !NV_TEA || absMin() - NV_TEA.t > 120; }, live: function (S2) { return nvJobTea(S2); } }));
  L.push(nvBlk("eve", d0 + 1230, d0 + 1320, { free: 1, at: "lvMid", live: function (S2) { return nvJobSitLv(S2, 20); } }));
  L.push(nvBlk("shower", d0 + 1290, d0 + 1340, { once: 1, ok: function (S2) { return S2.b.hygiene < 60 || dw % 2 == 0; }, live: function (S2) { return nvJobShower(S2); } }));
  L.push(nvBlk("bedprep", d0 + 1320, d0 + 1350, { once: 1, pri: 2, live: function (S2) { return nvJobBedprep(S2); } }));
  L.push(nvBlk("sleepE", d0 + 1350, d0 + 1440, { sleep: 1, pri: 3, fit: "sleep" }));
  return L;
};
NV_PLANS.karim = function (S, d0) {
  var L = [], dw = nvDow(d0), fri = dw == 5, sat = dw == 6, wk = !fri && !sat;
  L.push(nvBlk("sleepM", d0, d0 + 385, { sleep: 1, ok: nvUp }));
  L.push(nvBlk("wake", d0 + 385, d0 + 430, { pri: 2, once: 1, live: nvWakeL }));
  L.push(nvBlk("dress", d0 + 388, d0 + 430, { once: 1, fit: wk ? "work" : "home", live: function (S2) { var k = wk ? "work" : "home"; return S2.fit == k ? "skip" : nvJobDress(S2, k, wk ? "يلبس ثياب العمل" : "يلبس ثوبه"); } }));
  var c1 = fri ? [465, 720] : sat ? [540, 960] : [460, 765], c2 = wk ? [810, 1080] : null;
  L.push(nvBlk("cart", d0 + c1[0], d0 + c1[1], { pri: 1, at: "cart", work: 1, live: function (S2) { return nvJobCart(S2, c1[1]); } }));
  if (c2) L.push(nvBlk("cart2", d0 + c2[0], d0 + c2[1], { pri: 1, at: "cart", work: 1, live: function (S2) { return nvJobCart(S2, c2[1]); } }));
  L.push(nvBlk("dressH", d0 + 1085, d0 + 1140, { once: 1, fit: "home", ok: function (S2) { return S2.fit != "home"; }, live: function (S2) { return nvJobDress(S2, "home", "يلبس ثوبه"); } }));
  if (fri) L.push(nvBlk("friday", d0 + 1110, d0 + 1230, { pri: 4, once: 1, at: "b:nei", live: function (S2) { return nvJobNei(S2); } }));
  if (!wk) L.push(nvBlk("nap", d0 + 870, d0 + 930, { once: 1, live: function (S2) { return nvJobNap(S2, 40); } }));
  L.push(nvBlk("news", d0 + 1200, d0 + 1290, { free: 1, at: "lvMid", live: function (S2) { return nvJobTV(S2, 6, 25); } }));
  L.push(nvBlk("eve", d0 + 1140, d0 + 1340, { free: 1, at: "lvMid", live: function (S2) { return nvJobSitLv(S2, 20); } }));
  L.push(nvBlk("quran", d0 + 1260, d0 + 1330, { once: 1, at: "arm", live: function (S2) { return S2.day.qr ? "skip" : nvJobQuran(S2, 15); } }));
  L.push(nvBlk("shower", d0 + 1300, d0 + 1345, { once: 1, ok: function (S2) { return S2.b.hygiene < 55; }, live: function (S2) { return nvJobShower(S2); } }));
  L.push(nvBlk("bedprep", d0 + 1330, d0 + 1350, { once: 1, pri: 2, live: function (S2) { return nvJobBedprep(S2); } }));
  L.push(nvBlk("sleepE", d0 + 1350, d0 + 1440, { sleep: 1, pri: 3, fit: "sleep" }));
  return L;
};
NV_PLANS.amir = function (S, d0) {
  var L = [], sch = nvSchool(d0), dw = nvDow(d0), sat = dw == 6, W = sch ? nvWakeCalc(S, d0).w : d0 + 510;
  L.push(nvBlk("sleepM", d0, W, { sleep: 1, ok: nvUp }));
  L.push(nvBlk("wake", W, W + 60, { pri: 2, once: 1, live: nvWakeL }));
  if (sch) {
    L.push(nvBlk("dress", W + 3, d0 + 458, { once: 1, fit: "uni", live: function (S2) { return nvJobDress(S2, "uni", "يلبس ثياب الجامعة"); } }));
    L.push(nvBlk("leave", d0 + 455, d0 + 540, { pri: 3, once: 1, at: "hang", live: function (S2) { return nvJobAway(S2, "gate", "يركب الحافلة من البوابة إلى كاليدور", 1110, "hang"); } }));
    L.push(nvBlk("away", d0 + 462, d0 + 1110, { away: 1, pri: 4, awk: "uni", back: 1110, ok: function (S2) { return !!S2.away; } }));
  } else {
    L.push(nvBlk("dress", W + 3, W + 60, { once: 1, fit: "home", live: function (S2) { return nvJobDress(S2, "home", "يبدّل ملابسه"); } }));
    if (sat) { L.push(nvBlk("leave", d0 + 600, d0 + 640, { pri: 3, once: 1, at: "hang", live: function (S2) { return nvJobAway(S2, "gate", "يذهب إلى مكتبة كاليدور ليدرس", 960, "hang"); } }));
      L.push(nvBlk("away", d0 + 605, d0 + 960, { away: 1, pri: 4, awk: "uni", back: 960, ok: function (S2) { return !!S2.away; } })); }
    else L.push(nvBlk("studyD", d0 + 600, d0 + 840, { free: 1, at: "desk", live: function (S2) { return nvJobStudy(S2, 40); } }));
    if (dw == 5) L.push(nvBlk("friday", d0 + 1125, d0 + 1230, { pri: 4, once: 1, at: "b:nei", live: function (S2) { return nvJobNei(S2); } }));
  }
  L.push(nvBlk("study", d0 + 1140, d0 + 1300, { free: 1, at: "desk", live: function (S2) { return nvJobStudy(S2, 30); } }));
  if (nvBridgeDay(S, d0)) L.push(nvBlk("bridge", d0 + S.P.bridgeAt, d0 + S.P.bridgeEnd - 10, { pri: 1, once: 1, at: "bridge", live: function (S2) { return nvJobBridge(S2, S2.P.bridgeEnd); } }));
  L.push(nvBlk("shower", d0 + 1260, d0 + 1300, { once: 1, ok: function (S2) { return S2.b.hygiene < 50; }, live: function (S2) { return nvJobShower(S2); } }));
  L.push(nvBlk("bedprep", d0 + 1300, d0 + 1320, { once: 1, pri: 2, live: function (S2) { return nvJobBedprep(S2); } }));
  L.push(nvBlk("sleepE", d0 + 1320, d0 + 1440, { sleep: 1, pri: 3, fit: "sleep" }));
  L.push(nvBlk("nightbath", d0 + 1380, d0 + 1400, { pri: 5, once: 1, live: function (S2) { return nvJobNightBath(S2); } }));
  return L;
};
NV_PLANS.nadine = function (S, d0) {
  var L = [], sch = nvSchool(d0), dw = nvDow(d0), W = sch ? d0 + 390 : d0 + 480;
  L.push(nvBlk("sleepM", d0, W, { sleep: 1, ok: nvUp }));
  L.push(nvBlk("wake", W, W + 60, { pri: 2, once: 1, live: nvWakeL }));
  if (sch) {
    L.push(nvBlk("dress", W + 8, d0 + 455, { once: 1, fit: "school", live: function (S2) { return nvJobDress(S2, "school", "تلبس زي المدرسة"); } }));
    L.push(nvBlk("leave", d0 + 460, d0 + 480, { pri: 3, once: 1, at: "hook", live: function (S2) { return nvJobAway(S2, "b:hs", "تمشي إلى ثانوية الصفصاف", 645, "hook"); } }));
    L.push(nvBlk("away", d0 + 462, d0 + 645, { away: 1, pri: 4, awk: "school", back: 645, ok: function (S2) { return !!S2.away; } }));
    L.push(nvBlk("dressH", d0 + 652, d0 + 720, { once: 1, fit: "home", ok: function (S2) { return S2.fit != "home"; }, live: function (S2) { return nvJobDress(S2, "home", "تبدّل زي المدرسة"); } }));
    L.push(nvBlk("hw", d0 + 810, d0 + 900, { once: 1, at: "desk", live: function (S2) { return nvJobHomework(S2, 40); } }));
  } else L.push(nvBlk("dress", W + 10, W + 60, { once: 1, fit: "home", live: function (S2) { return nvJobDress(S2, "home", "تبدّل ملابسها"); } }));
  if (dw == 5) L.push(nvBlk("friday", d0 + 1125, d0 + 1230, { pri: 4, once: 1, at: "b:nei", live: function (S2) { return nvJobNei(S2); } }));
  L.push(nvBlk("cartoon", d0 + (sch ? 900 : 540), d0 + (sch ? 1000 : 660), { free: 1, at: "lvMid", live: function (S2) { return nvJobTV(S2, 11, 25); } }));
  L.push(nvBlk("draw", d0 + 960, d0 + 1080, { free: 1, at: "desk", live: function (S2) { var fr = nvRoll("frd" + d0) < 0.25 && !S2.day.frd; if (fr) S2.day.frd = 1; return nvJobDraw(S2, 20, fr); } }));
  L.push(nvBlk("letters", d0 + 1230, d0 + 1270, { once: 1, at: "desk", ok: function () { return nvRoll("let" + d0) < 0.6; }, live: function (S2) { return nvJobLetters(S2); } }));
  L.push(nvBlk("eve", d0 + 1140, d0 + 1280, { free: 1, at: "lvMid", live: function (S2) { return nvJobSitLv(S2, 15); } }));
  L.push(nvBlk("shower", d0 + 1210, d0 + 1270, { once: 1, ok: function (S2) { return dw % 2 == 1 || S2.b.hygiene < 50; }, live: function (S2) { return nvJobShower(S2); } }));
  L.push(nvBlk("bedprep", d0 + 1270, d0 + 1290, { once: 1, pri: 2, live: function (S2) { return nvJobBedprep(S2); } }));
  L.push(nvBlk("sleepE", d0 + 1290, d0 + 1440, { sleep: 1, pri: 3, fit: "sleep" }));
  return L;
};
// ليلى بعد الفجر: تقرأ من مصحف البيت على كرسي غرفتهما قبل أن تعود إلى فراشها
function nvJobQuranL(S) {
  return nvJob("quran", "تقرأ القرآن بعد الفجر", [
    nvG("fu:prNsK", "تأخذ المصحف"),
    nvD(function (S2, J) { J.q = nvFind("pr_quran#1") && !nvHeldByPl("pr_quran#1") ? "pr_quran#1" : null; if (J.q) nvGrab(S2, J.q); return J.q ? true : "fail"; }),
    nvD(function (S2) { if (!nvSit(S2.e, "prArm")) nvFace(S2.e, { x: S2.e.x, y: S2.e.y - 6 }); if (nvDark(S2.e) && nvSleeperIn(S2, "parents") && !FUS.prLampK) nvLightSet(S2, "prLampK", 1); return true; }),
    nvW(12, "تقرأ القرآن بصوت خافت"),
    nvD(function (S2) { S2.b.faith = nvC(S2.b.faith + 14); S2.b.stress = nvC(S2.b.stress - 6); nvStand(S2.e); if (S2.lit.prLampK) nvLightSet(S2, "prLampK", 0); nvMem(S2, "act", "قرأتُ شيئًا من القرآن بعد الفجر.", { s: 0.12 }); return true; }),
    nvG("fu:prNsK", "تعيد المصحف"),
    nvD(function (S2) { if (nvHas(S2, "pr_quran#1")) nvPutHome(S2, "pr_quran#1"); return true; })
  ]);
}
function nvJobNap(S, m) { return nvJob("nap", "يأخذ قيلولة", [nvG("bedSide", "يذهب إلى سريره"), nvD(function (S2) { return nvBedIn(S2) ? true : "fail"; }), nvW(m || 40, "يأخذ قيلولة"), nvD(function (S2) { nvBedOut(S2); S2.b.energy = nvC(S2.b.energy + 15); S2.b.sleep = nvC(S2.b.sleep + 12); return true; })]); }
// الجلوس مع العائلة في غرفة المعيشة (والشاي إن كان جاهزًا)
function nvJobSitLv(S, m) {
  return nvJob("sitlv", "يجلس في غرفة المعيشة", nvLitIn(S, "living").concat([
    nvG("lvMid", "يجلس في غرفة المعيشة"),
    nvD(function (S2) { var s = ["lvSofaS", "lvSofaW"].filter(function (c) { return nvSeatFree(c, S2.e); })[0]; if (s) nvSit(S2.e, s); if (nvTeaCup(S2)) nvMem(S2, "act", "شربتُ كأس شاي من الإبريق.", { s: 0.1 }); return true; }),
    nvW(m || 20, function (S2) { return NV_TEA && absMin() - NV_TEA.t < 90 ? "يشرب الشاي مع العائلة" : "يجلس مع العائلة"; }),
    nvD(function (S2) { nvStand(S2.e); S2.b.social = nvC(S2.b.social + 10); return true; })
  ]));
}
// عشاء الجمعة في دار الجيران: كريم يوزع الفلافل مجانًا والعائلة معه
function nvJobNei(S) {
  var dressUp = S.P.voice == "karim" || S.P.voice == "layla";
  return nvJob("nei", "ذاهب إلى عشاء الجمعة في دار الجيران", [
    nvWhen(nvG("ward", "يلبس للخروج"), function () { return dressUp; }),
    nvWhen(nvPrivStep(S), function () { return dressUp; }),
    nvD(function (S2) { if (dressUp) { nvFitList(S2, "out").forEach(function (z) { nvWear(S2, z); }); S2.fit = "out"; } nvLookSync(S2); return true; }, "يلبس للخروج")
  ].concat(nvOutSteps(S), [
    nvG("b:nei", "يمشي إلى دار الجيران"),
    nvW(function () { return Math.max(5, 1230 - nvTm(absMin())); }, function (S2) { return S2.P.voice == "karim" ? "يوزع الفلافل مجانًا على الجيران" : "يتعشى مع الجيران في دار الجيران"; }),
    nvD(function (S2) { S2.b.hunger = nvC(S2.b.hunger + 45); S2.b.social = nvC(S2.b.social + 25); S2.b.mood = nvC(S2.b.mood + 8); S2.day.ate = S2.day.ate || {}; S2.day.ate.dinner = 1; nvMem(S2, "act", S2.P.voice == "karim" ? "وزعتُ الفلافل مجانًا في دار الجيران كما أفعل كل جمعة." : "تعشينا في دار الجيران.", { s: 0.3 }); return true; }),
    nvG("door", "يعود إلى البيت")
  ], nvInSteps(S)), { sticky: 1, out: 1 });
}
// أمير: الحمام ليلًا عند الحادية عشرة (من اللوربوك) — خصوصية تامة خلف باب مقفل
function nvJobNightBath(S) { return nvJob("nightbath", "في الحمام", [nvD(function (S2) { nvBedOut(S2, false); return true; })].concat(nvBathSteps(S, nvToiletInner(S, true), "في الحمام", true), [nvG("bedSide", "يعود إلى سريره"), nvD(function (S2) { nvBedIn(S2); return true; })]), { sticky: 1 }); }

// ---------------------------------------------------------------------
// 27) الدماغ: الحاجة العاجلة ← الوجبة الجاهزة ← الصلاة ← الجدول ← وقت الفراغ
// ---------------------------------------------------------------------
var NV_JAMAK = { maghrib: 1, isha: 1 };
function nvJamaTime(k) { var dw = nvDow(absMin()); return !!(NV_JAMAK[k] || ((dw == 5 || dw == 6) && (k == "dhuhr" || k == "asr"))); }
function nvPrayDelay(S, k) { var p = S.P.tr.pious; return p > 0.9 ? 6 : p > 0.7 ? 12 : 30 + nvRoll("pd" + S.name + k + S.day.d) * 70; }
// هل حان أن يقوم إلى الصلاة الآن؟ (بلا آثار جانبية)
function nvPrayDue(S) {
  var now = absMin(), P = nvPrayNow(now); if (!P || S.away || S.e.asleep || S.day.pr[P.k]) return false;
  var tm = nvTm(now), since = tm - P.a, J = NV_JAMA;
  if (J && J.k == P.k && J.st != "done" && S.jamaHeard && S.jamaHeard >= J.t && J.by != S.name && !J.who[S.name]) return true;
  if (S.P.voice == "karim" && nvJamaTime(P.k) && nvFamHome(S) >= 1) return since >= 4;
  if (J && J.k == P.k && J.st != "done" && J.by != S.name && since < 25) return false;
  if (S.reminded && now - S.reminded < 30) return since >= 3;
  return since >= nvPrayDelay(S, P.k) || P.b - tm <= 15;
}
function nvPrayJob(S, blk, force) {
  var now = absMin(), P = nvPrayNow(now); if (!P || S.away || S.e.asleep) return null;
  if (S.day.pr[P.k]) return null;
  if (blk && (blk.away || blk.noPray)) return null;
  var tm = nvTm(now), since = tm - P.a, left = P.b - tm, pious = S.P.tr.pious, J = NV_JAMA, atCart = S.job && S.job.id == "cart";
  if (J && J.k == P.k && J.st != "done" && S.jamaHeard && S.jamaHeard >= J.t && J.by != S.name && !(J.who[S.name])) {
    if (pious >= 0.3 || S.P.voice == "nadine" || nvRoll("jf" + S.name + J.t) < 0.8) return nvJobFollow2(S);
  }
  if (S.P.voice == "karim" && nvJamaTime(P.k) && (!J || J.k != P.k || (J.st == "done" && J.t < now - 60)) && since >= 4 && nvFamHome(S) >= 1 && (nvHomeE(S.e) || atCart)) return nvJobImam(S, P.k);
  if (J && J.k == P.k && J.st != "done" && J.by != S.name && since < 25) return null;   // ينتظر نداء الجماعة
  var rem = S.reminded && now - S.reminded < 30;
  if (!force && since < (rem ? 3 : nvPrayDelay(S, P.k)) && left > 15) return null;
  if (pious < 0.5 && !rem && nvRoll("skip|" + S.name + P.k + S.day.d) > pious + 0.3) { S.day.pr[P.k] = -1; nvMem(S, "act", "أجّلتُ صلاة " + NV_PRN[P.k] + " حتى فات وقتها.", { s: 0.3 }); return null; }
  return nvJobPray(S, P.k);
}
// كم بقي (بالدقائق) على أول صلاة لم يصلّها اليوم (0 = وقتها الآن)
function nvPraySoon(S) {
  var tm = nvTm(absMin()), best = null;
  NV_PRK.forEach(function (k, i) { if (S.day.pr[k]) return; var a = nvPrayT(k), b = k == "fajr" ? nvPrayT("rise") : k == "isha" ? 1440 : nvPrayT(NV_PRK[i + 1]); if (tm >= b) return; var d = Math.max(0, a - tm); if (best == null || d < best) best = d; });
  return best;
}
// ليلى (وكريم) يذكّران الأولاد بالصلاة إن تأخروا
function nvRemind(S) {
  var v = S.P.voice; if ((v != "layla" && v != "karim") || S.away || S.e.asleep || S.praying || S._sim) return;
  if (!nvCan(S, "remind", 3)) return;
  var P = nvPrayNow(absMin()); if (!P) return; var tm = nvTm(absMin()), since = tm - P.a; if (since < 25 || P.b - tm < 8) return;
  ["نادين نجيم", "أمير نجيم"].some(function (nm) {
    var O = NV[nm]; if (!O || O.away || O.e.asleep || O.praying || O.day.pr[P.k] > 0 || (O.reminded && absMin() - O.reminded < 60)) return false;
    if (nvClarity(S.e, O.e, 0) < 0.4) return false;
    O.reminded = absMin(); if (O.day.pr[P.k] == -1) delete O.day.pr[P.k];
    nvSay(S, nvLine2(S, "remindPray", { o: nm, p: P.k }), 0);
    nvLater(1800, function () { nvSay(O, nvLine2(O, "remindAck", { o: S.name, p: P.k }), 0); });
    return true;
  });
}
// يعود بالمهمة المعلّقة إلى آخر خطوة مشي (ومعها إشعال النور قبلها) ليكملها من مكانها الصحيح
function nvRewind(J) {
  var k = Math.min(J.i, J.s.length - 1); while (k > 0 && J.s[k].k != "go") k--;
  while (k >= 2 && J.s[k - 1].when && J.s[k - 2].when && J.s[k - 2].k == "go" && J.s[k - 1].k == "do") k -= 2;
  J.i = Math.max(0, k); J.t0 = null; J.go = 0;
}
var NV_PAUSE = { cart: 1, sew: 1, study: 1, tv: 1, sitlv: 1, hw: 1, draw: 1, letters: 1, quran: 1, idle: 1, nap: 1 };
function nvSuspend(S, nJ) { var J = S.job, e = S.e; e.path = null; nvJobClean(S, false); nvStand(e); nvRewind(J); S.susp = J; S.job = nJ; }
function nvUrgent(S) {
  var J = S.job, e = S.e, B = S.b; if (S.away) return;
  if (e.asleep && e.fuBed && B.bladder < 12 && !(J && J.urgent)) { nvAbort(S); nvBedOut(S, false); nvMem(S, "act", "استيقظتُ في الليل لأدخل الحمام.", { s: 0.15 }); S.job = nvJob("nightT", "ذاهب إلى الحمام", nvBathSteps(S, nvToiletInner(S, false), "يستعمل الحمام", true), { urgent: 1 }); return; }
  if (!J || J.urgent || S.praying || e.asleep) return;
  var need = B.bladder < 12 ? nvJobToilet(S, true) : B.thirst < 12 ? nvJobDrink(S) : null;
  if (need) {
    if (NV_PAUSE[J.id] && !S.susp) { nvSuspend(S, need); return; }
    if (J.sticky) { if (!(S.next && S.next.some(function (q) { return q.id == need.id; }))) nvQueue(S, need, true); return; }
    nvAbort(S); S.job = need; return;
  }
  // وقت الصلاة يقطع ما يمكن تأجيله (العربة، الخياطة، الدرس، التلفاز…) ثم يعود إليه
  if (NV_PAUSE[J.id] && !S.susp && nvPrayDue(S)) { var pj = nvPrayJob(S, nvBlockAt(S, absMin())); if (pj) nvSuspend(S, pj); }
}
function nvChoose(S) {
  var now = absMin(), B = S.b, e = S.e;
  if (S.cd.fail && now < S.cd.fail) return null;
  if (S.susp) { var Jr = S.susp; S.susp = null; return Jr; }
  if (S.next && S.next.length) return S.next.shift();
  var blk = nvBlockAt(S, now), sleepy = blk && blk.sleep;
  if (sleepy) {
    if (B.bladder < 18) return nvJobToilet(S, true);
    if (!e.fuBed && !e.asleep) {
      var pj0 = nvPrayJob(S, blk, true); if (pj0) return pj0;
      var ps = nvPraySoon(S); if (ps != null && ps <= 15 && S.P.tr.pious > 0.6) return nvJobIdle(S, "ينتظر الأذان", Math.max(1, ps));
      if (S.P.voice == "layla" && S.day.pr.fajr > 0 && !S.day.qL && nvTm(now) < 600) { S.day.qL = 1; return nvJobQuranL(S); }
      // فاته وقت الاستعداد للنوم (صلاة أو حديث)؟ لا ينام قبل الحمام وتنظيف الأسنان
      if (!S.day.bp && nvTm(now) >= 1140 && nvHomeE(e) && (S.day.bpTry = (S.day.bpTry || 0) + 1) <= 2) return nvJobBedprep(S);
    }
    return nvJobSleep(S);
  }
  if (blk && blk.away) return null;
  if (B.bladder < 25) return nvJobToilet(S, B.bladder < 12);
  if (B.thirst < 28) return nvJobDrink(S);
  if (NV_MEAL && NV_MEAL.st == "ready" && !NV_MEAL.eat[S.name] && nvHomeE(e) && now - NV_MEAL.ready < 50) return nvJobMeal(S);
  var pj = nvPrayJob(S, blk); if (pj) return pj;
  if (S.want && S.want.length && (nvInRoom(e, "kitchen") || S.want.length >= 3 || (blk && blk.free)) && nvCan(S, "note", 25)) return nvJobNote(S);
  if (B.hunger < 22 && !(S.cd.nofood > now) && !(NV_MEAL && NV_MEAL.st == "prep")) return nvJobSnack(S);
  if (B.hygiene < 18 && !S.day.sh && nvCan(S, "shw", 120)) return nvJobShower(S);
  if (blk && blk.live && !(blk.once && S.day.done[blk.k]) && !(S.cd["b_" + blk.k] > now)) {
    var J = null; try { J = blk.live(S, blk); } catch (er) { try { console.error(er); } catch (e2) {} J = "skip"; }
    if (J === "skip") S.day.done[blk.k] = 1;
    else if (J) { J.blk = blk.k; J.blkOnce = blk.once ? blk.k : ""; return J; }
    else S.cd["b_" + blk.k] = now + 3;
  }
  return nvFree(S);
}
// وقت الفراغ: نشاط بحسب الشخصية والوقت والمكان (ويبقى قريبًا إن اقتربت الصلاة)
var NV_DRESSL = { karim: "يلبس ثوبه", layla: "تلبس ثياب البيت", amir: "يبدّل ملابسه", nadine: "تبدّل ملابسها" };
function nvFree(S) {
  var v = S.P.voice, tm = nvTm(absMin()), n = S.day.n = (S.day.n || 0) + 1, r = nvRoll("free" + S.name + S.day.d + n);
  // ما زال بثياب النوم والنهار قد بدأ (فاتته كتلة اللبس بسبب الفطور أو الصلاة): يبدّل أولًا
  if (S.fit == "sleep" && tm >= 380 && tm < 1260 && nvHomeE(S.e) && (S.day.drF = (S.day.drF || 0) + 1) <= 2) { var Jd = nvJobDress(S, "home", NV_DRESSL[v]); if (Jd) return Jd; }
  var ps = nvPraySoon(S); if (ps != null && ps < 12 && S.P.tr.pious > 0.6) return nvJobIdle(S, "ينتظر الأذان", Math.max(2, Math.min(8, ps)));
  if (v == "karim") return r < 0.3 && !S.day.qr ? nvJobQuran(S, 12) : r < 0.6 && tm > 1080 ? nvJobTV(S, 6, 20) : nvJobSitLv(S, 15);
  if (v == "layla") return r < 0.45 ? nvJobSew(S, 25) : r < 0.75 ? nvJobSitLv(S, 15) : nvJobIdle(S, "ترتب غرفتها", 6);
  if (v == "amir") return r < 0.7 ? nvJobStudy(S, 30) : nvJobIdle(S, "يفكر وهو ينظر من النافذة", 6);
  return r < 0.35 ? nvJobDraw(S, 15, false) : r < 0.6 ? nvJobTV(S, 11, 20) : r < 0.8 ? nvJobLetters(S) : nvJobIdle(S, "تلعب بدميتها", 8);
}
var _nvEndJob0 = nvEndJob;
nvEndJob = function (S) { var J = S.job; if (J && J.blkOnce) nvBlockDone(S, J.blkOnce); _nvEndJob0(S); if (!S.job && S.susp) { S.job = S.susp; S.susp = null; } };
// إن انقطعت مهمة طبخ: يُطفأ الموقد (لا يبقى قدر على النار بلا أحد)
var _nvAbort0 = nvAbort;
nvAbort = function (S) { var J = S.job; if (J && J.pot && J.bur) try { nvBurnerOff(S, J.pot); } catch (er) {} _nvAbort0(S); };
// مهمة مرتبطة بكتلة تفشل ثلاث مرات: تُترك لليوم
var _nvFail0 = nvFail;
nvFail = function (S, why) { var J = S.job; if (J && J.blk) { var F = S.day.fails || (S.day.fails = {}); F[J.blk] = (F[J.blk] || 0) + 1; if (F[J.blk] >= 3) S.day.done[J.blk] = 1; } _nvFail0(S, why); };
// يوم في الجامعة أو المدرسة (خارج الخريطة): الماء والحمام والغداء هناك، والصلاة هناك أيضًا
function nvAwayNeeds(S) {
  var B = S.b, tm = nvTm(absMin()), D = S.day;
  if (B.bladder < 30) B.bladder = 100; if (B.thirst < 35) B.thirst = nvC(B.thirst + 40);
  if (S.awayK == "uni" && tm >= 750 && !D.ln) { D.ln = 1; B.hunger = nvC(B.hunger + 55); B.social = nvC(B.social + 15); nvMem(S, "act", "تغديتُ في الجامعة بكاليدور.", { s: 0.2 }); }
  if (S.awayK == "school" && tm >= 570 && !D.ln) { D.ln = 1; B.hunger = nvC(B.hunger + 20); nvMem(S, "act", "أكلتُ شطيرتي في استراحة المدرسة مع ليا.", { s: 0.2 }); }
  var P = nvPrayNow(absMin()); if (P && !D.pr[P.k] && tm - P.a > 30) { D.pr[P.k] = nvRoll("awp" + S.name + P.k + D.d) < S.P.tr.pious + 0.35 ? 1 : -1; if (D.pr[P.k] > 0) S.b.faith = nvC(S.b.faith + 15); }
}
// وجبة بقيت «قيد التحضير» بلا طباخ (انقطعت): تُلغى، والجاهزة منذ زمن طويل تنتهي
function nvMealGuard() {
  if (!NV_MEAL) return; var C = NV[NV_MEAL.by], now = absMin();
  if (NV_MEAL.st == "prep" && (!C || !C.job || !/^(cook|bfprep|dinprep)$/.test(C.job.id)) && !(C && C.susp) && now - NV_MEAL.t > 20) NV_MEAL.st = "done";
  if (NV_MEAL.st == "ready" && now - NV_MEAL.ready > 240) NV_MEAL.st = "done";
}
function nvBrain(S, dt) {
  var e = S.e, now = absMin(), gm = now - S.t;
  if (gm > 0 && gm < 30) { nvNeeds(S, gm, nvCtx(S)); if (!S.away) nvSoil(S, gm, e.asleep ? 0.5 : S.job && (S.job.id == "cart" || S.job.id == "cook") ? 2.5 : 1); }
  S.t = now;
  nvDayAt(S, nvD0(now));
  if (NV_PER && !S.away) nvPerceive(S);
  nvAlarmTick(S); nvAlarmK(S);
  if (S.P.voice == "amir") nvAlarmNight(S); if (S.P.voice == "nadine") nvNightLamp(S);
  if (e.chatting && (performance.now() > (S.chatT || 0) || (S.chatG && now > S.chatG))) { e.chatting = false; S.chatG = 0; } // الوقفة تنتهي بالوقت الحقيقي أو بوقت اللعبة (أيهما أسبق: التسريع لا يجمّدهم)
  if (e.chatting) return;
  if (S.away) { nvAwayNeeds(S); if (!S.job && S.backAt && now >= S.backAt) S.job = nvJobBack(S, S.awayK == "school" ? "b:hs" : "gate"); if (!S.job) return; }
  nvUrgent(S); nvRemind(S);
  if (!S.job) S.job = nvChoose(S);
  for (var n = 0; n < 6 && S.job; n++) if (!nvStep(S)) break;
  if (S.lookSig == null || NV_PER) nvLookSync(S);
}


// ---------------------------------------------------------------------
// 28) تمرير الوقت: ما حدث في الساعات المتخطاة يُحسب بخطوات خمس دقائق من جدول كل واحد
//     (الأكل من الثلاجة، الصلاة، الحمام، الغسيل، التسوق بالنقود، العربة…) ثم يوضع كل واحد حيث يجب
// ---------------------------------------------------------------------
// الكتلة الغالبة عند وقت ماضٍ (بالنافذة والأولوية فقط؛ الشروط الحية لا تصلح للماضي)
function nvSimBlk(S, t) {
  var L = S.plan ? S.plan.L : [], out = null;
  for (var i = 0; i < L.length; i++) { var B = L[i]; if (t < B.a || t >= B.b) continue; if (B.k == "sleepM" && S.day.up) continue; if (!out || (B.pri || 0) > (out.pri || 0)) out = B; }
  return out;
}
function nvSimFit(S, kind) {
  var L = nvFitList(S, kind); if (!L.length) return;
  if (kind == "sleep") nvWornL(S).slice().forEach(function (z) { if (L.indexOf(z) < 0) nvOff(S, z); });
  L.forEach(function (z) { nvWear(S, z); }); S.fit = kind; S.day.fresh = 0; nvLookSync(S);
}
function nvSimOut(S) { try { nvOutSteps(S)[1].f(S); } catch (er) {} var b = S.P.bag; if (b && nvFind(b) && !nvHeldByPl(b)) nvGrab(S, b); }
function nvSimIn(S) { try { nvInSteps(S)[1].f(S); } catch (er) {} var b = S.P.bag; if (b && nvHas(S, b)) nvPutHome(S, b); }
function nvSimToilet(S, priv) { nvUseToilet(S, priv); nvWashHands(S); }
// ما في اليدين يعود إلى مكانه (بعد مهمة انقطعت)
function nvDropAll(S) { nvCarry(S).slice().forEach(function (z) { if (z && !FUGONE[z] && nvHome(z)) nvPutHome(S, z); }); }
// غسل كل ما في السلتين ونشره وطيه في الساعات المتخطاة (بالمسحوق الحقيقي)
function nvSimLaundry(S) {
  var L = nvAllIn("prHamp").concat(nvAllIn("hamper")).concat(nvHpFloor()).filter(function (z) { return hmWashable(z); }).slice(0, 15); if (!L.length) return 0;
  var det = nvItem("ln_det"); if (det && (hmAmt(det) || 0) >= 30) hmUse(det, 60); else nvWantBuy(S, "ln_det");
  if (det && nvLow("ln_det")) nvWantBuy(S, "ln_det");
  L.forEach(function (z) { nvHpLift(z); var s = fuSt(z); s.dirt = 0; s.wet = 0; s.fold = 1; s.smell = 0; var h = nvHome(z); nvTake(z); if (h && FUC[h[0]]) nvPut(z, h[0], h[1]); else nvPut(z, "ktCounter", 0); });
  nvMem(S, "act", "غسلتُ " + arCount(L.length, "قطعة", "قطعتين", "قطع") + " ونشرتها ثم طويتها في أماكنها.", { s: 0.2 });
  return L.length;
}
function nvSimShop(S) {
  var lid = nvListId(); if (!lid) return;
  var env = nvShopSrc(), K = NV["كريم نجيم"];
  if (!env && K && !K.away && (nvHas(K, "pr_wallet#1") || nvAtHome("pr_wallet#1")) && nvCashOf("pr_wallet#1") >= 200) env = "pr_wallet#1";
  if (!env) { if (!S.day.noEnv) { S.day.noEnv = 1; S.day.shop = 1; nvMem(S, "anom", "لم أجد ظرف المصروف ولا نقودًا أتسوق بها اليوم.", { s: 0.6 }); S.b.puzzle = nvC(S.b.puzzle + 5); } return; }
  nvShopBuy(S, { list: lid, env: env }); nvShopStore(S, true); S.day.shop = 1; S.lastShop = absMin();
  var left = nvListL(lid).filter(function (q) { return !q.done; });
  if (!left.length) { var P = typeof frPos == "function" ? frPos(lid) : null; [0, 1].forEach(function (d) { FUC.frNote.s[d].slots = FUC.frNote.s[d].slots.filter(function (z) { return z != lid; }); }); if (P) frLeft().push([P[0], P[1], P[2], P[3] || ""]); delete fuSt(lid).fN; delete FR_DEF[lid]; fuSt(lid).cr = 1; nvPut(lid, "ktTrash", 0); fuClearCache("ktFridge"); }
  else nvListPaint(lid);
  FUICO2 = {};
}
function nvSimCart(S, hrs) {
  var w = "pr_wallet#1", earn = Math.round(hrs * (380 + nvRoll("earn" + S.day.d + hrs) * 420) / 100) * 100, wx = nvWxCache();
  if (wx.rain || wx.snow) earn = Math.round(earn * 0.5 / 100) * 100;
  var C = PKDEF[w] && nvFind(w) ? fuItemCt(w) : null;
  if (C && earn > 0) { var ch = earn; NV_DEN.forEach(function (dn) { while (ch >= dn[0] && dn[0] >= 100) { ch -= dn[0]; C.s[0].slots.push(fuDynNew(dn[1])); } }); nvSwap1(w); }
  S.day.earn = (S.day.earn || 0) + earn; S.b.energy = nvC(S.b.energy - hrs * 4); nvSoil(S, hrs * 60, 3);
  nvMem(S, "act", "عملتُ على عربة الفلافل " + nvDur(hrs * 60) + " وربحتُ نحو " + (earn / 100).toFixed(0) + " دولارًا.", { s: 0.3 });
}
// أثر الدخول في كتلة من الجدول (مرة لكل كتلة في اليوم)
function nvSimEnter(S, bk, t, d0) {
  var D = S.day, B = S.b, k = bk.k;
  if (k == "wake") {
    if (D.up) return; D.up = t; S.wkT = t; nvSimToilet(S); nvBrush(S); B.hygiene = nvC(B.hygiene + 3);
    if (S.P.voice == "amir") { var W0 = nvWakeCalc(S, d0); if (W0.why == "night") FUS.amLost = 0;
      if (W0.why != "alarm" && W0.why != "night" && nvSchool(d0)) { D.late = 1; B.stress = nvC(B.stress + 12); nvMem(S, "event", "استيقظتُ متأخرًا عند " + nvHM(t) + "؛ " + (W0.why == "off" ? "كان المنبه مطفأً" : "كان المنبه بلا كهرباء") + ".", { s: 0.65 }); }
      else nvMem(S, "act", "استيقظتُ على المنبه عند " + nvHM(t) + ".", { s: 0.12 }); }
    else nvMem(S, "act", "استيقظتُ عند " + nvHM(t) + ".", { s: 0.1 });
    return;
  }
  if (bk.fit && bk.fit != "sleep" && S.fit != bk.fit && !(bk.ok && k == "dressH" && S.fit == "home")) nvSimFit(S, bk.fit);
  if (k == "leave") { D.done.leave = 1; nvSimOut(S); }
  else if (k == "away") { S.away = 1; S.e.away = true; S.awayK = bk.awk || "out"; S.backAt = d0 + (bk.back || 0); nvMem(S, "act", bk.awk == "school" ? "مشيتُ إلى ثانوية الصفصاف." : "ركبتُ الحافلة إلى كاليدور.", { s: 0.12 }); }
  else if (k == "shower") { var ok = false; try { ok = !bk.ok || bk.ok(S, bk, t); } catch (er) {} if (ok) { nvShowerUse(S, 1); D.sh = 1; nvSimFit(S, S.fit && S.fit != "sleep" ? S.fit : "home"); nvMem(S, "act", "استحممتُ.", { s: 0.1 }); } }
  else if (k == "bedprep") { nvSimToilet(S); nvBrush(S); D.bp = 1; }
  else if (k == "nightbath") nvSimToilet(S, true);
  else if (k == "quran") { D.qr = 1; B.faith = nvC(B.faith + 16); nvMem(S, "act", "قرأتُ وردي من القرآن.", { s: 0.12 }); }
  else if (k == "hw") { var pc = nvItem("nd_pencil"); if (pc) { var ps = fuSt(pc); ps.lead = Math.max(0, (ps.lead == null ? 1 : ps.lead) - 0.1); } D.hw = 1; nvMem(S, "act", "حللتُ واجباتي على مكتبي.", { s: 0.15 }); }
  else if (k == "sewM" || k == "sewA") { var th = nvAllIn("prSew", function (z) { return /^pr_th_/.test(z) && (hmAmt(z) || 0) > 4; })[0]; if (th) hmUse(th, 4); B.mood = nvC(B.mood + 5); D.sew = (D.sew || 0) + 25; }
  else if (k == "water") { var any = 0; if (FUS.prPlW != null && FUS.prPlW < 0.75) { FUS.prPlW = 1; any = 1; } if (FUS.lvPlW != null && FUS.lvPlW < 0.75) { FUS.lvPlW = 1; any = 1; } if (any) nvMem(S, "act", "سقيتُ النباتات.", { s: 0.08 }); }
  else if (k == "wash") { if (nvWashDay(d0) || nvLaundryN() >= 9) nvSimLaundry(S); }
  else if (k == "shop") { var tm = nvTm(t); if (!D.shop && tm >= 480 && tm < 1260) { var LL = nvListL().filter(function (q) { return !q.done && NV_BUY[nvBuyKey(q.k)] && nvStillNeed(q.k); }); if (LL.length >= NVD.shopMin || LL.some(function (q) { return NV_ESS[q.k]; })) nvSimShop(S); } }
  else if (k == "bridge") { B.stress = nvC(B.stress - 10); B.mood = nvC(B.mood + 5); nvMem(S, "act", "تمشيتُ ليلًا عند جسر الحديد.", { s: 0.15 }); }
  else if (k == "nap") { B.energy = nvC(B.energy + 15); B.sleep = nvC(B.sleep + 12); }
  else if (k == "eve" || k == "news" || k == "cartoon") { B.social = nvC(B.social + 8); B.mood = nvC(B.mood + 3); }
  else if (k == "study" || k == "studyD") { B.puzzle = nvC(B.puzzle - 5); }
}
// أحداث العائلة المشتركة (الوجبات والشاي وعشاء الجمعة) بأوقاتها من اللوربوك
var NV_SIMEV = [
  { k: "bf", t: 420, cook: "bfprep" }, { k: "lunch", t: 735, cook: "cook" }, { k: "dinner", t: 1170, cook: "dinprep", nofri: 1 }, { k: "nei", t: 1150, fri: 1 }, { k: "tea", t: 1240 }
];
function nvSimHome(S) { return !S.away && !S._slp; }
function nvSimFam(L, t, d0) {
  var tm = nvTm(t), fri = nvDow(d0) == 5, cook = NV["ليلى نجيم"];
  NV_SIMEV.forEach(function (E) {
    if (tm < E.t || tm >= E.t + 5 || (E.nofri && fri) || (E.fri && !fri)) return;
    var eaters = L.filter(function (S) { return nvSimHome(S) && !(S.day.ate && S.day.ate[E.k]); }); if (!eaters.length) return;
    if (E.k == "nei") { eaters.forEach(function (S) { var D = S.day; D.ate = D.ate || {}; D.ate.nei = 1; D.ate.dinner = 1; S.b.hunger = nvC(S.b.hunger + 45); S.b.social = nvC(S.b.social + 25); S.b.mood = nvC(S.b.mood + 8); D.done.friday = 1; nvMem(S, "act", S.P.voice == "karim" ? "وزعتُ الفلافل مجانًا في دار الجيران كما أفعل كل جمعة." : "تعشينا في دار الجيران مساء الجمعة.", { s: 0.3 }); }); return; }
    if (!cook || !nvSimHome(cook)) return;
    if (E.k == "tea") { var tb = nvItem("kt_teabox"), su = nvItem("kt_sugarJ"); if (tb) hmUse(tb, 8); if (su) hmUse(su, 25); eaters.forEach(function (S) { S.day.ate = S.day.ate || {}; S.day.ate.tea = 1; S.b.thirst = nvC(S.b.thirst + 16); S.b.social = nvC(S.b.social + 8); S.day.done.tea = 1; }); return; }
    var dish = "";
    var pot = null;
    if (E.k == "lunch") { pot = arSimLunch(cook, d0); if (!pot) return; dish = FUST[pot].nvDish.n; }
    if (E.k == "dinner") pot = arLeftVes(true);
    if (E.k == "bf") { var tb2 = nvItem("kt_teabox"); if (tb2) hmUse(tb2, 8); }
    cook.day.done[E.cook] = 1;
    eaters.forEach(function (S) {
      var D = S.day, out = { parts: [] }; D.ate = D.ate || {}; D.ate[E.k] = 1;
      out = nvEatNow(S, { k: E.k == "bf" ? "bf" : E.k, pot: pot, eat: {}, tea: E.k == "bf" ? 150 : 0 });
      S.b.social = nvC(S.b.social + 6); D.done["clear" + (E.k == "bf" ? "Bf" : E.k == "lunch" ? "L" : "D")] = 1;
      var g = (out.parts || []).filter(function (x) { return x != "ماء"; });
      nvMem(S, "act", (E.k == "bf" ? "تناولنا الفطور معًا" : E.k == "lunch" ? "تغدينا معًا" : "تعشينا معًا") + (g.length ? ": " + g.join(" و") : "") + ".", { s: 0.2 });
    });
    if (pot) arTidy(pot);
    if (E.k == "lunch") nvMem(cook, "act", "طبختُ " + dish + " للغداء.", { s: 0.2 });
  });
}
// الصلاة في الساعات المتخطاة: جماعة في البيت (المغرب والعشاء، والظهر والعصر في العطلة) أو فرادى بحسب التدين
function nvSimPray(L, t) {
  var tm = nvTm(t);
  NV_PRK.forEach(function (k, ki) {
    var a = nvPrayT(k), b = k == "fajr" ? nvPrayT("rise") : k == "isha" ? 1440 : nvPrayT(NV_PRK[ki + 1]);
    if (tm < a || tm >= b) return;
    var K = NV["كريم نجيم"], jama = K && nvJamaTime(k) && nvSimHome(K) && !K.day.pr[k] && tm >= a + 8;
    if (jama) {
      var who = L.filter(function (S) { return nvSimHome(S) && !S.day.pr[k]; });
      if (who.length >= 2) { who.forEach(function (S) { S.day.pr[k] = 1; S.b.faith = nvC(S.b.faith + 22); S.b.social = nvC(S.b.social + 5); nvMem(S, "act", "صلّينا " + NV_PRN[k] + " جماعة" + (S === K ? " وأنا أؤمّهم" : " خلف " + nvKin(S, K.name)) + ".", { s: 0.2 }); }); return; }
    }
    L.forEach(function (S) {
      if (S.day.pr[k] || S.away) return;
      if (S._slp) {
        if (k == "fajr" && (S.P.voice == "layla" || S.P.voice == "karim")) {
          var ok = FUS.clkBat && (typeof prAlarmHere != "function" || prAlarmHere());
          if (ok) { S.day.pr.fajr = 1; S.b.faith = nvC(S.b.faith + 22); S.fajrUp = t; nvMem(S, "act", "قمتُ على المنبه وصلّيتُ الفجر ثم عدتُ إلى النوم.", { s: 0.15 }); }
          else if (tm >= b - 5) { var s0 = S._simT; nvFajrMiss(S); S._simT = s0; }
        }
        return;
      }
      if (tm < a + nvPrayDelay(S, k) && b - tm > 15) return;
      if (S.P.tr.pious < 0.5 && nvRoll("skip|" + S.name + k + S.day.d) > S.P.tr.pious + 0.3) { S.day.pr[k] = -1; return; }
      S.day.pr[k] = 1; S.b.faith = nvC(S.b.faith + 22); nvMem(S, "act", "صلّيتُ " + NV_PRN[k] + ".", { s: 0.12 });
    });
  });
}
// خطوة محاكاة واحدة لكل الشخصيات (5 دقائق)
function nvSimStep(L, t, st) {
  var tm = nvTm(t), d0 = nvD0(t);
  L.forEach(function (S) {
    S._simT = t; var D = nvDayAt(S, d0), B = S.b, sim = D.sim || (D.sim = {}), blk = nvSimBlk(S, t), k = blk ? blk.k : "";
    // النوم: الكتلة الغالبة الآن نوم (أول دخول إلى نوم المساء: ملابس النوم والأسنان والمنبه)
    if (blk && blk.sleep) {
      if (!S._slp) { S._slp = 1; if (k == "sleepE" && !sim.sleepE) { sim.sleepE = 1; if (S.fit != "sleep") nvSimFit(S, "sleep"); nvSimToilet(S); nvBrush(S); if (S.P.voice == "layla") nvAlarmSet(S); if (S.P.voice == "amir") { if (FUS.amLost) FUS.amLost = 0; if (!FUS.alarmA) FUS.alarmA = 1; } if (!D.slp) { D.slp = 1; nvMem(S, "act", "ذهبتُ إلى النوم عند " + nvHM(t) + ".", { s: 0.1 }); } } }
    } else if (S._slp && !S.away) S._slp = 0;
    // الدخول إلى كل كتلة بدأت (لا الغالبة وحدها)
    S.plan.L.forEach(function (bk) { if (t < bk.a || t >= bk.b || sim[bk.k] || bk.sleep) return; if (!D.up && bk.k != "wake") return; sim[bk.k] = 1; nvSimEnter(S, bk, t, d0); });
    // العودة من الغياب، والعربة
    if (S.away && S.backAt && t >= S.backAt) { S.away = 0; S.e.away = false; S.awayK = ""; nvSimIn(S); D.back = 1; B.social = nvC(B.social + 15); nvMem(S, "act", S.P.voice == "nadine" ? "عدتُ من المدرسة." : "عدتُ من كاليدور.", { s: 0.12 }); }
    var wkB = blk && blk.work ? blk : null;
    if (wkB && !S._cart) { S._cart = { t: t, b: wkB.b, k: wkB.k }; nvSimOut(S); }
    if (S._cart && (t + st >= S._cart.b || !wkB)) { var hrs = Math.max(0.5, (Math.min(t + st, S._cart.b) - S._cart.t) / 60); nvSimCart(S, hrs); D.done[S._cart.k] = 1; S._cart = null; nvSimIn(S); }
    // الحاجات
    var ctx = { sleep: !!S._slp, away: !!S.away, work: !!wkB, study: /study|hw/.test(k), hot: nvWxCache().hot };
    nvNeeds(S, st, ctx); if (!S.away) nvSoil(S, st, ctx.sleep ? 0.5 : ctx.work ? 2.5 : 1);
    if (S.away) { if (B.bladder < 30) B.bladder = 100; if (B.thirst < 35) B.thirst = nvC(B.thirst + 40); if (S.awayK == "uni" && tm >= 750 && !D.ln) { D.ln = 1; B.hunger = nvC(B.hunger + 55); nvMem(S, "act", "تغديتُ في الجامعة بكاليدور.", { s: 0.2 }); } if (S.awayK == "school" && tm >= 570 && !D.ln) { D.ln = 1; B.hunger = nvC(B.hunger + 20); } return; }
    if (ctx.sleep) { if (B.bladder < 12) { nvSimToilet(S); nvMem(S, "act", "استيقظتُ ليلًا ودخلتُ الحمام ثم عدتُ للنوم.", { s: 0.1 }); } return; }
    if (B.bladder < 25) nvSimToilet(S);
    if (B.thirst < 30) nvDrink(S);
    if (B.hunger < 20 && !(S.cd.nofood > t)) { var f = nvEatNow(S, { k: "snack", eat: {}, tea: 0 }); if (!(f.parts || []).filter(function (x) { return x != "ماء"; }).length) S.cd.nofood = t + 120; }
    if (B.hygiene < 18 && !D.sh) { nvShowerUse(S, 1); D.sh = 1; }
  });
  nvSimFam(L, t, d0);
  nvSimPray(L, t);
}
function nvSkip(t0, m) {
  var end = absMin(); NV_SKIP_AT = end; if (t0 > end + 720) t0 -= YEAR_DAYS * 1440;
  var L = NV_ORDER.map(function (k) { return NV[k]; }).filter(function (S) { return !!S; });
  if (m < 20) { L.forEach(function (S) { nvNeeds(S, m, nvCtx(S)); S.t = end; }); return; }
  NV_SKIPPING = 1; NV_CONV = null; NV_Q = [];
  try {
    L.forEach(function (S) { nvAbort(S); S.next = null; S.susp = null; S.e.chatting = false; S.e.path = null; S.ask = null; S._slp = S.e.asleep && S.e.fuBed ? 1 : 0; S._cart = null; nvDropAll(S); });
    for (var i = 1; i <= 4; i++) if (FUS["b" + i]) { FUS["b" + i] = 0; fuClearCache("ktStove"); }
    if (FUS.shw) FUS.shw = 0; ["bTap", "ktTap"].forEach(function (q) { if (FUS[q]) FUS[q] = 0; });
    NV_JAMA = null; NV_MEAL = null; NV_TEA = null; NV_CART = null; NV_BATH = "";
    var t = Math.max(t0, end - 4320);
    L.forEach(function (S) { S._sim = 1; S.t = t; });
    while (t < end) { var st = Math.min(5, end - t); nvSimStep(L, t, st); t += st; }
    // ما احتاجوا إليه ونفد: يُكتب على قائمة الثلاجة
    L.forEach(function (S) { if (S.want && S.want.length) { S._simT = end; try { nvRunNow(S, nvJobNote(S)); } catch (er) {} } });
  } catch (er) { try { console.error(er); } catch (e2) {} }
  finally { NV_SKIPPING = 0; L.forEach(function (S) { S._sim = 0; S._simT = null; S._slp = 0; S._cart = null; S.mem.sort(function (a, b) { return a.t - b.t; }); }); }
  L.forEach(function (S) { S.t = end; nvPlaceNow(S); });
  nvLightsTidy();
}
// بعد التمرير: الأنوار التي أشعلها أهل البيت في غرف لم يبقَ فيها أحد مستيقظ تُطفأ
function nvLightsTidy() {
  Object.keys(NVD.roomL).forEach(function (rk) {
    var key = NVD.roomL[rk]; if (!FUS[key]) return;
    var mine = Object.keys(NV).some(function (n) { return NV[n].lit[key]; }); if (!mine) return;
    var awake = ents.some(function (o) { return !o.away && nvInRoom(o, rk) && !o.asleep; }); if (awake) return;
    FUS[key] = 0; var sw = NVD.sw[key]; if (sw) fuClearCache(sw); FU.forEach(function (q) { if (q.lk == key) fuClearCache(q.id); }); if (key == "ceil") fuClearCache("ceil");
    Object.keys(NV).forEach(function (n) { delete NV[n].lit[key]; });
  });
}
// يقفز بمهمة إلى خطوة مشي باسمها، منفّذًا ما قبلها فورًا (لبس الحذاء، أخذ المفتاح…)
function nvJumpTo(S, J, label) {
  var e = S.e, i;
  for (i = 0; i < J.s.length; i++) {
    var st = J.s[i]; if (st.k == "go" && st.a == label) break;
    J.t0 = absMin() - 1e4; J.go = 0;
    if (st.when && !st.when(S, J)) continue;
    if (st.k == "go") { var T = nvSpot(typeof st.to == "function" ? st.to(S, J) : st.to, S); if (T) { nvStand(e); e.x = T.x; e.y = T.y; e.floor = T.f || 0; e.lx = e.x; e.ly = e.y; } }
    else if (st.k == "do") { try { st.f(S, J); } catch (er) {} }
  }
  J.i = Math.min(i, J.s.length - 1); J.t0 = null; J.go = 0; return J;
}
// آخر نوع ملابس في جدول اليوم حتى الآن
function nvFitNow(S, now) { var L = nvPlanL(S), f = null; L.forEach(function (B) { if (B.fit && B.a <= now && B.fit != "sleep") f = B.fit; }); return f; }
// يضع الشخصية حيث يجب أن تكون الآن (بعد تمرير الوقت أو تحميل الحفظ أو ضبط الساعة)
function nvPlaceNow(S) {
  var e = S.e, now = absMin(), D = nvDayAt(S, nvD0(now));
  nvAbort(S); S.next = null; S.susp = null; e.chatting = false; e.path = null; S.ask = null; nvDropAll(S);
  var blk = nvBlockAt(S, now);
  if (blk && blk.away) {
    var fk = blk.awk == "school" ? "school" : "uni"; if (S.fit != fk && NV_FIT[S.P.voice][fk]) nvSimFit(S, fk);
    nvSimOut(S); nvSetAway(S, true, blk.awk || "out"); S.backAt = nvD0(now) + (blk.back || 0); S.awayTxt = blk.awk == "school" ? "في ثانوية الصفصاف" : "في كاليدور"; D.done.leave = 1; D.up = D.up || now; return;
  }
  nvSetAway(S, false);
  if (blk && blk.sleep) {
    if (S.fit != "sleep") nvSimFit(S, "sleep");
    nvSimIn(S); nvTeleport(S, "bedSide");
    if (S.P.voice == "amir" && (FUS.lap || FUS.lampA)) { FUS.lap = 0; FUS.lampA = 0; fuClearCache("desk"); }
    if (S.P.voice == "nadine" && !FUS.ndNight) { FUS.ndNight = 1; fuClearCache("ndNight"); }
    nvBedIn(S); S.job = nvJobSleep(S); return;
  }
  if (!D.up && blk && blk.k != "sleepM") D.up = now;
  var fit = nvFitNow(S, now); if (fit && S.fit != fit) nvSimFit(S, fit);
  var at = blk && blk.at;
  if (blk && blk.work && at == "cart") {
    nvTeleport(S, "door"); S.job = nvJumpTo(S, nvJobCart(S, nvTm(blk.b)), "يفتح عربة الفلافل"); S.job.blk = blk.k;
    var T = nvCartSpot(); if (T) { nvStand(e); e.x = T.x; e.y = T.y; e.floor = 0; e.lx = e.x; e.ly = e.y; nvCartIn(e); }
    if (!NV_CART) NV_CART = { on: 1, t: now, by: S.name }; return;
  }
  if (blk && blk.k == "friday" && D.done.friday) {
    S.job = nvJumpTo(S, nvJobNei(S), "يمشي إلى دار الجيران");
    var T2 = nvSpot("b:nei", S); if (T2) { nvStand(e); e.x = T2.x; e.y = T2.y; e.floor = 0; e.lx = e.x; e.ly = e.y; } return;
  }
  nvSimIn(S);
  if (!at || at == "b:nei" || at == "bridge" || !nvTeleport(S, at)) nvTeleport(S, "room");
}
function nvTimeSet() {
  if (NV_SKIP_AT == absMin()) return;
  Object.keys(NV).forEach(function (k) { var S = NV[k]; S.t = absMin(); S.wk = null; S.day = null; nvDayAt(S, nvD0(absMin())); nvPlaceNow(S); });
}
// ---------------------------------------------------------------------
// 29) النبض: كل ربع ثانية حقيقية (والإدراك كل نصف ثانية)
// ---------------------------------------------------------------------
function nvTick(dt) {
  NV_ACC += dt; if (NV_ACC < 0.25) return;
  var d = NV_ACC; NV_ACC = 0; NV_PER = 1 - NV_PER;
  var now = performance.now();
  for (var i = NV_Q.length - 1; i >= 0; i--) if (now >= NV_Q[i].at) { var q = NV_Q.splice(i, 1)[0]; try { q.f(); } catch (er) {} }
  try { nvMealGuard(); } catch (er) {}
  NV_ORDER.forEach(function (k) {
    var S = NV[k]; if (!S) return;
    try { nvBrain(S, d); } catch (er) { S.err = (S.err || 0) + 1; try { if (S.err < 5) console.error(er); } catch (e2) {} try { nvAbort(S); } catch (e3) { S.job = null; } S.cd.fail = absMin() + 2; }
  });
  try { nvConvTick(d); } catch (er) {}
  if (NV_DEV && now - NV_DEVT > 500) { NV_DEVT = now; nvDevRender(); }
}
var _plAdvNV = plAdvance;
plAdvance = function (m) { var t0 = absMin(), r = _plAdvNV.apply(this, arguments); try { if (m > 0) nvSkip(t0, m); } catch (er) { try { console.error(er); } catch (e2) {} } return r; };
var _otcNV = onTimeChanged;
onTimeChanged = function () { var r = _otcNV.apply(this, arguments); try { nvTimeSet(); } catch (er) {} return r; };
var _setDateNV = setDate;
setDate = function (m, d) { var r = _setDateNV.apply(this, arguments); try { NV_SKIP_AT = -1; nvTimeSet(); } catch (er) {} return r; };

// ---------------------------------------------------------------------
// 28) بنك الجمل: لكل موقف جمل كثيرة بصوت كل شخصية، تُختار بحسب الوقت والطقس والفصل والمزاج والعلاقة، ولا تتكرر
//     الجملة نص عادي، أو تبدأ بوسوم بين قوسين مربعين: «[rain eve]…» لا تُقال إلا إن تحقق كل وسم، و«[!rain]» إن غاب.
//     داخل النص: {o} قرابة من يُخاطَب، {O} نداؤه بـ«يا»، {v} و{V} نداء ستيفن، {p} الصلاة، {m} الوجبة، {d} الطبق،
//     {x} {y} {n} {it} {pl} قيم من الموقف، {T} الحرارة، {wx} الطقس، {sea} الفصل، {day} اليوم، {tm} الساعة، {tmw} الساعة بالكلمات،
//     {أ/ب}: الأولى لمخاطَب مذكر والثانية لمؤنث، {أ|ب}: الأولى إن كان المتكلم رجلًا والثانية إن كان امرأة.
// ---------------------------------------------------------------------
var NVL = {};
var NV_RN = 0;
function nvRnd(S, k) { NV_RN = (NV_RN + 1) % 1e6; return nvRoll((S ? S.name : "") + "|" + k + "|" + Math.floor(absMin()) + "|" + NV_RN); }
function nvPart(tm) {
  var f = nvPrayT("fajr"), r = nvPrayT("rise"), mg = nvPrayT("maghrib");
  return tm >= f && tm < r ? "dawn" : tm >= r && tm < 690 ? "morn" : tm >= 690 && tm < 900 ? "noon" : tm >= 900 && tm < mg ? "aft" : tm >= mg && tm < 1320 ? "eve" : "night";
}
function nvTags(S, c) {
  var now = absMin(), tm = nvTm(now), W = nvWxCache(), T = {}, B = S ? S.b : null, pt = nvPart(tm);
  T[pt] = 1; if (pt == "dawn" || pt == "morn") T.am = 1; else T.pm = 1;
  if (pt == "night" || (pt == "eve" && tm >= 1260)) T.late = 1;
  T[["sp", "su", "au", "wi"][season]] = 1;
  if (W.rain) T.rain = 1; if (W.id == "thunder") T.thun = 1; if (W.id == "hail") T.hail = 1; if (W.snow) T.snow = 1; if (W.id == "blizzard") T.bliz = 1;
  if (W.fog) T.fog = 1; if (W.wind) T.wind = 1; if (W.id == "gale") T.gale = 1; if (W.id == "dust") T.dust = 1; if (W.id == "frost") T.frost = 1; if (W.id == "rainbow") T.rbow = 1;
  if (W.hot) T.hot = 1; if (W.cold) T.cold = 1; if (!W.hot && !W.cold) T.mild = 1; if (W.oc && !W.rain && !W.snow) T.oc = 1; if (!W.id && !W.oc) T.clear = 1;
  if (W.rain || W.snow || W.storm) T.badwx = 1;
  if (W.id == "sun" || (T.clear && (pt == "morn" || pt == "noon" || pt == "aft"))) T.sun = 1;
  var dw = nvDow(now); T["d" + dw] = 1; if (dw == 5) T.fri = 1; if (dw == 6) T.sat = 1; if (dw <= 4) T.sch = 1; else T.wkend = 1; if (dw == 4) T.thu = 1;
  if (dw <= 4) { if (tm < 475) T.spre = 1; else if (tm < 645) T.sin = 1; else T.sdone = 1; }   // قبل الدوام، أثناءه، بعده
  if (B) {
    if (B.mood > 66) T.happy = 1; if (B.mood < 36) T.sad = 1; if (B.sleep < 30 || B.energy < 28) T.tired = 1; if (B.hunger < 32) T.hungry = 1; if (B.stress > 66) T.stress = 1; if (B.puzzle > 50) T.puz = 1;
    var R = nvRel(S, NV_ST); if (R.c > 72) T.close = 1; if (R.a > 45) T.annoy = 1; if (R.a > 70) T.angry = 1;
    if (S.e && S.e.asleep) T.asleep = 1;
    if (S.wkUp && absMin() - S.wkUp < 3) T.wkup = 1;
  }
  if (player && nvHomeE(player)) T.phome = 1;
  if (c) {
    if (c.o) { var d = NV_DEFS[c.o]; T["o_" + (d ? d.voice : c.o == NV_ST ? "st" : "x")] = 1; T[nvFem(S, c.o) ? "of" : "om"] = 1; }
    if (c.m) T["m_" + c.m] = 1; if (c.p || c.k) T["p_" + (c.p || c.k)] = 1;
    if (c.tg) String(c.tg).split(" ").forEach(function (q) { if (q) T[q] = 1; });
    if (c.it && nvItFem(c.it)) T.itf = 1;
    if (c.mint) T.mt = 1; if (c.why) T.why = 1; if (S && c.o && c.o === S.name) T.oself = 1;
  }
  return T;
}
function nvLParse(s) {
  if (typeof s == "function") return { y: [], n: [], f: s };
  s = String(s); if (s.charAt(0) != "[") return { y: [], n: [], x: s };
  var j = s.indexOf("]"), y = [], n = [];
  s.slice(1, j).split(" ").forEach(function (q) { if (!q) return; if (q.charAt(0) == "!") n.push(q.slice(1)); else y.push(q); });
  return { y: y, n: n, x: s.slice(j + 1).replace(/^\s+/, "") };
}
// تختار جملة لموقف: الأخص بالحال أولًا غالبًا، ولا تعيد ما قالته الشخصية مؤخرًا في الموقف نفسه
function nvLine2(S, key, c) {
  c = c || {};
  var E = NVL[key]; if (!E) return "";
  var v = S ? S.P.voice : "x", P = E["_" + v];
  if (!P) P = E["_" + v] = (E[v] || []).concat(E.all || []).map(nvLParse);
  if (!P.length) return "";
  var T = nvTags(S, c), ok = [], sp = [];
  for (var i = 0; i < P.length; i++) {
    var q = P[i], good = true, j;
    for (j = 0; j < q.y.length && good; j++) if (!T[q.y[j]]) good = false;
    for (j = 0; j < q.n.length && good; j++) if (T[q.n[j]]) good = false;
    if (!good) continue; ok.push(i); if (q.y.length) sp.push(i);
  }
  if (!ok.length) return "";
  var H = S ? (S.said[key] || (S.said[key] = [])) : [], pool = sp.length && nvRnd(S, key) < 0.72 ? sp : ok;
  var fresh = pool.filter(function (k) { return H.indexOf(k) < 0; }); if (!fresh.length) fresh = pool;
  for (var tries = 0; tries < 4; tries++) {
    var pick = fresh[Math.floor(nvRnd(S, key + "#") * fresh.length) % fresh.length], L = P[pick];
    var txt = L.f ? L.f(S, c, T) : L.x;
    if (!txt) { fresh = fresh.filter(function (k) { return k != pick; }); if (!fresh.length) return ""; continue; }
    if (S) { H.push(pick); var cap = Math.max(1, Math.min(8, Math.floor(P.length * 0.6))); while (H.length > cap) H.shift(); }
    var out = nvFill(S, txt, c); if (S) { S._lk = key; S._lx = out; S._lc = c; }
    return out;
  }
  return "";
}
function nvHasLine(key, v) { var E = NVL[key]; return !!(E && ((E[v] && E[v].length) || (E.all && E.all.length))); }
function nvYa(s) { s = String(s || ""); return /^يا /.test(s) ? s : "يا " + s; }
var NV_ORD = ["الثانية عشرة", "الواحدة", "الثانية", "الثالثة", "الرابعة", "الخامسة", "السادسة", "السابعة", "الثامنة", "التاسعة", "العاشرة", "الحادية عشرة"];
// الساعة بالكلمات كما يقولها الناس: «الثالثة والنصف عصرًا»
function nvTimeWords(a) {
  var t = Math.round(nvTm(a) / 15) * 15, h = Math.floor(t / 60) % 24, q = t % 60, hh = h, tail = "";
  if (q == 45) { hh = (h + 1) % 24; tail = " إلا ربعًا"; } else if (q == 30) tail = " والنصف"; else if (q == 15) tail = " والربع";
  var per = hh < 4 ? "بعد منتصف الليل" : hh < 6 ? "فجرًا" : hh < 12 ? "صباحًا" : hh < 14 ? "ظهرًا" : hh < 17 ? "عصرًا" : hh < 20 ? "مساءً" : "ليلًا";
  if (hh == 0 && !tail) return "منتصف الليل";
  return NV_ORD[hh % 12] + tail + " " + per;
}
// اسم الطبق معرّفًا لمواضع الإضافة والجر: «مجدّرة» ← «المجدّرة»، «شوربة عدس» ← «شوربة العدس»، «دجاج بالرز» ← «الدجاج بالرز»
function nvDef(n) {
  n = String(n || ""); if (!n) return "";
  return n.split(" و").map(function (q) {
    if (/^ال/.test(q)) return q;
    var w = q.split(" ");
    if (w.length >= 2 && !/^(ب|مع|على|في)/.test(w[1]) && !/^ال/.test(w[1])) { w[1] = "ال" + w[1]; return w.join(" "); }
    w[0] = "ال" + w[0]; return w.join(" ");
  }).join(" و");
}
// اسم غرض معرّفًا: «سترة رسمية» ← «السترة الرسمية»، «علبة أقلام رصاص» ← «علبة أقلام الرصاص»، «مفرش دانتيل أبيض» ← «مفرش الدانتيل الأبيض»
var NV_ADJ = /^(جاف|سائل|لاصق|شفاف|مستعمل|مستعملة|صغير|صغيرة|كبير|كبيرة|مجمدة|مجمّدة|مجفف|مجفّف|مجعّد|مجعّدة|مجعد|مجعدة|ساخن|ساخنة|بارد|باردة|طازج|طازجة|مثلث|مثلثة|مكسور|مكسورة|متوسط|متوسطة|حلو|حلوة|حار|حارة|أسمر|سمراء|مفروم|كامل|كاملة|مكثف|رائب|معلب|معلبة|مركز|صلبة|فوار|مقدد|مغلّفة|متناثرة|مضغوطة|مجففة|شفافة|داكن|داكنة|باهت|واسع|مخططة|مورّد|محبوكة|مبلولة|فارغة|عضوي|منقوش|منقوشة|مطرز|مطرزة|مشجر|مشجرة|حاسبة|متقاطعة|غامق|فاتح|قديم|قديمة|جديد|جديدة|طويل|طويلة|قصير|قصيرة|سادة|واحد|بيضاء|سوداء|حمراء|خضراء|صفراء|زرقاء|أبيض|أسود|أحمر|أخضر|أصفر|أزرق)$/;
var NV_NOTADJ = /^(بروكلي|شاي|جلي|كاري|حلي|قلي|أحذية|هوية|أغطية|أدوية|أوعية|أودية)$/;
function nvIsAdj(w) { return NV_ADJ.test(w) || (/ي$|ية$/.test(w) && !NV_NOTADJ.test(w)); }
// جنس اسم الغرض (للضمير والفعل): المؤنث بالتاء، وما يؤنث سماعًا، وجمع غير العاقل يعامل كالمؤنث
var NV_FEMW = /^(سكين|قدر|كأس|شمس|أرض|نار|ريح|دار|عين|يد|رجل|ملابس|جوارب|أحذية|أوراق|مفاتيح|نقود|أقلام|كتب|ألعاب|أدوات|صحون|أكواب|ملاعق|مناديل|نظارات|أغراض|بطاريات|حلويات|مكسرات|بقلاوة|سجادات|وسائد|بيضات|حبات|فأس|ساق|كوسا|كمثرى|حلوى|خزامى|بيغونيا|بيجاما|فانيلا|رواية:|سماعات|شقائق|نقانق|رسائل|أكياس|دبابيس|نباتات|طماطم|بازلاء|فاصوليا|فاصولياء|بطاطا|بيتزا|صودا|رقائق|مقرمشات|خضار|ضلوع|مرتديلا|فودكا|مانجو|حبوب|فصوص|درنات|عُقل|شتلات|قفازات|بذور|سيقان|شظايا|أزهار)$/;
function nvItFem(n) { var w = String(n || "").replace(/\s*\(.*$/, "").trim().split(/\s+/)[0] || ""; w = w.replace(/^ال/, ""); return /ة$/.test(w) || NV_FEMW.test(w); }
function nvDefIt(n) {
  n = String(n || "").replace(/\s*\(.*$/, "").trim(); if (!n) return "";
  var w = n.split(/\s+/);
  if (/[0-9]|سنت|دولار|[:«]/.test(n) || w.some(function (q, i) { return (i > 0 && /^ال/.test(q)) || /^(ليلى|أمير|نادين|ستيفن|كريم|روزاليند|بيب|ديميتري|إيلينا|لوكا)$/.test(q) && w[0] != "آيس" && !(q == "كريم" && !i && w.length > 1); })) return n;
  if (/^ال/.test(w[0])) return n;
  if (n == "بيكنج باودر" || /^آيس كريم/.test(n)) return "ال" + n;
  var tail = []; for (var t = 1; t < w.length; t++) if (/^(بم|بال(?!ون)|بأغصان$|بأكمام$|بشريط$|بلا$|لل|و(مجرفة|أبيض)$|مع$|على$|في$|من$|علي(ها|ه)$|في(ها|ه)$)/.test(w[t])) { tail = w.slice(t); w = w.slice(0, t); break; }
  var a = 1; while (a < w.length && !nvIsAdj(w[a])) a++;
  var head = w.slice(0, a), adj = w.slice(a);
  head[head.length - 1] = "ال" + head[head.length - 1].replace(/ارٍ$/, "اري");
  if (/^و/.test(tail[0] || "")) tail[0] = "وال" + tail[0].slice(1);
  return head.concat(adj.map(function (q) { return "ال" + q; })).concat(tail).join(" ");
}
var NV_FILL = {
  o: function (S, c) { return nvKin(S, c.o || NV_ST); },
  O: function (S, c) { return nvYa(nvVoc(S, c.o || NV_ST)); },
  w: function (S, c) { return c.w ? nvKin(S, c.w) : "أحدهم"; },
  lw: function (S, c) { var k = c.w ? nvKin(S, c.w) : "أحد"; return /^ال/.test(k) ? "ل" + k.slice(1) : "ل" + k; },
  lo: function (S, c) { var k = nvKin(S, c.o || NV_ST); return /^ال/.test(k) ? "ل" + k.slice(1) : "ل" + k; },
  v: function (S) { return nvVoc(S, NV_ST); },
  V: function (S) { return nvYa(nvVoc(S, NV_ST)); },
  p: function (S, c) { return NV_PRN[c.p || c.k] || "الصلاة"; },
  m: function (S, c) { return NV_MEALN[c.m] || "الطعام"; },
  d: function (S, c) { return c.d || "الطعام"; },
  dd: function (S, c) { return nvDef(c.d) || "الطعام"; },
  why: function (S, c) { return c.why || ""; },
  x: function (S, c) { return c.x == null ? "" : String(c.x); },
  y: function (S, c) { return c.y == null ? "" : String(c.y); },
  n: function (S, c) { return c.n == null ? "" : String(c.n); },
  it: function (S, c) { return c.it || "ذلك"; },
  itd: function (S, c) { return c.it ? nvDefIt(c.it) : "ذلك"; },
  h: function (S, c) { return nvItFem(c.it) ? "ها" : "ه"; },
  kn: function (S, c) { return nvItFem(c.it) ? "كانت" : "كان"; },
  hw: function (S, c) { return nvItFem(c.it) ? "هي" : "هو"; },
  t: function (S, c) { return nvItFem(c.it) ? "ت" : ""; },
  ya: function (S, c) { return nvItFem(c.it) ? "ت" : "ي"; },
  ha: function (S, c) { return nvItFem(c.it) ? "هذه" : "هذا"; },
  pl: function (S, c) { return c.pl || "هناك"; },
  T: function () { return String(Math.round(tempOut())); },
  wx: function () { return nvWxCache().n; },
  sea: function () { return SEASONS[season]; },
  day: function () { return NV_DAYN[nvDow(absMin())]; },
  tm: function () { return nvHM(absMin()); },
  tmw: function () { return nvTimeWords(absMin()); },
  day2: function () { return NV_DAYN[nvDow(absMin() + 1440)]; }
};
function nvFill(S, s, c) {
  c = c || {};
  return String(s).replace(/\{([^{}]+)\}/g, function (all, k) {
    var i = k.indexOf("/");
    if (i >= 0) return nvFem(S, c.o || NV_ST) ? k.slice(i + 1) : k.slice(0, i);
    i = k.indexOf("|");
    if (i >= 0) return S && S.P.sx == "f" ? k.slice(i + 1) : k.slice(0, i);
    var f = NV_FILL[k]; return f ? f(S, c) : all;
  });
}
// إضافة جمل إلى البنك (تُستعمل في كل الأقسام التالية)
function nvL(key, v, arr) { var E = NVL[key] || (NVL[key] = {}); E[v] = (E[v] || []).concat(arr); delete E["_" + v]; if (v == "all") Object.keys(E).forEach(function (q) { if (q.charAt(0) == "_") delete E[q]; }); }
function nvLs(key, o) { Object.keys(o).forEach(function (v) { nvL(key, v, o[v]); }); }

// ---------------------------------------------------------------------
// 29) جمل المواقف اليومية (يقولها أفراد العائلة وهم يعملون): الحمام، الطعام، الصلاة، الأغراض، المنبه
// ---------------------------------------------------------------------
// ---- الحمام ----
nvLs("bathKnock", {
  karim: ["{O}، هل {أنتَ/أنتِ} في الحمام؟", "من في الحمام؟ أنا أنتظر دوري.", "[am] صباح الخير يا من في الحمام! هل {ستتأخر/ستتأخرين}؟", "{O}، خذ{/ي} وقت{ك/كِ}، لكن لا {تنسَني/تنسيني} هنا!", "طق طق… {O}؟"],
  layla: ["{O}، هل {أنتَ/أنتِ} في الداخل؟", "من في الحمام يا أولاد؟", "{O}، {لا تتأخر/لا تتأخري}، أنا أنتظر.", "[am] {O}، أسرع{/ي} قليلًا، عليّ أن أجهّز الفطور.", "طق طق… {O}، هل {أنتَ/أنتِ} هنا؟"],
  amir: ["هل أحد في الداخل؟", "{o}؟ هل {أنتَ/أنتِ} في الحمام؟", "{o}، هل {ستطيل/ستطيلين}؟", "[sch am] {o}، الحافلة لن تنتظرني. هل {ستتأخر/ستتأخرين}؟"],
  nadine: ["{O}! هل {أنتَ/أنتِ} في الحمام؟", "طق طق! من في الداخل؟", "{O}، متى {ستخرج/ستخرجين}؟", "[sch am] {O}! سأتأخر عن المدرسة! {اخرج/اخرجي}!", "هل يوجد أحد؟ أنا أنتظر!"]
});
nvLs("bathBusy", {
  karim: ["نعم، أنا هنا {O}. دقيقة واحدة.", "مشغول! سأخرج حالًا.", "لحظة {O}، الصبر مفتاح الفرج!", "أنا هنا، سأنتهي بعد قليل إن شاء الله."],
  layla: ["أنا هنا {O}، دقيقة وأخرج.", "لحظة، سأنتهي حالًا.", "أنا في الداخل {O}، {انتظر/انتظري} قليلًا.", "دقيقتان فقط، لا {تقلق/تقلقي}."],
  amir: ["أنا هنا. دقيقتان.", "مشغول.", "لحظة.", "سأخرج بعد قليل، {o}."],
  nadine: ["أنا هنا! لا {تدخل/تدخلي}!", "مشغولة! {انتظر/انتظري} قليلًا!", "دقيقة! دقيقة واحدة فقط!", "أنا هنا {O}! لا تستعجلني!"]
});
nvLs("bathHurry", {
  karim: ["{O}، أسرع{/ي} قليلًا، الله يرضى {عليك/عليكِ}!", "يا جماعة، هل سننتظر حتى الظهر؟", "{O}، الأمر لم يعد يحتمل الانتظار!", "أرجو{ك/كِ} {O}، بسرعة!"],
  layla: ["{O}، أرجو{ك/كِ} أسرع{/ي}، لا أستطيع الانتظار أكثر.", "{O}، بسرعة يا {حبيبي/حبيبتي}، الأمر عاجل.", "هل ستطول{/ين} {O}؟ لا أستطيع الصبر أكثر."],
  amir: ["{o}، أرجو{ك/كِ} أسرع{/ي}.", "هل {ستطيل/ستطيلين}؟ أحتاج الحمام فعلًا.", "{o}… الأمر عاجل."],
  nadine: ["{O}! أسرع{/ي}! لن أصبر أكثر!", "أرجو{ك/كِ}! بسرعة! بسرعة!", "{O}! سأنفجر! {اخرج/اخرجي}!", "هيا {O}، أرجو{ك/كِ}!"]
});
nvLs("bathWaitP", {
  karim: ["يا بني، هل أنت في الحمام؟ خذ وقتك، لكن لا تنسَني!", "ستيفن؟ أنا أنتظر دوري يا بني.", "[am] صباح الخير يا ستيفن! أنا خارج الحمام أنتظر.", "يا بني، هل ستطيل؟"],
  layla: ["ستيفن يا حبيبي، هل أنت في الداخل؟ أنا أنتظر.", "[am] حبيبي، أسرع قليلًا، عليّ أن أجهّز الفطور.", "ستيفن، لا تتأخر يا حبيبي.", "حبيبي، هل أنت بخير؟ تأخرتَ في الحمام."],
  amir: ["ستيفن؟ هل ستتأخر؟ أحتاج الحمام.", "[sch am] ستيفن، سأتأخر عن الحافلة. أسرع أرجوك.", "ستيفن… دوري.", "هل ستطيل يا ستيفن؟"],
  nadine: ["ستيفن! متى ستخرج؟ دوري!", "[sch am] ستيفن، سأتأخر عن المدرسة! أسرع!", "ستيفن! هل نمتَ في الحمام؟", "ستيفن! أنا أنتظر هنا منذ ساعة!"]
});
nvLs("noPaper", {
  karim: ["انتهى ورق الحمام… سأكتبه على ورقة الثلاجة.", "يا أم أمير، ورق الحمام نفد!", "سبحان الله، لا يوجد ورق حمام! يجب أن نشتري."],
  layla: ["انتهى ورق الحمام! كيف لم ينتبه أحد؟ سأكتبه على القائمة.", "ورق الحمام نفد… يجب أن أشتري غدًا.", "يا أولاد، من استعمل آخر لفة ولم يخبرني؟"],
  amir: ["لا يوجد ورق حمام. رائع.", "انتهى الورق… يجب أن يُكتب على القائمة.", "ورق الحمام نفد."],
  nadine: ["أمي! انتهى ورق الحمام!", "لا يوجد ورق! هذه كارثة!", "أمي! أحضري ورق حمام، أرجوكِ!"]
});
nvLs("unflushed", {
  karim: ["من الذي نسي أن يسحب السيفون؟ يا بني، أهذا أنت؟", "سبحان الله… المرحاض لم يُسحب. انتبهوا يا أولاد.", "يا جماعة، السيفون يُسحب بعد الاستعمال، لا قبله!"],
  layla: ["من ترك المرحاض دون أن يسحب السيفون؟ هذا لا يصح!", "يا جماعة، اسحبوا السيفون بعد أن تنتهوا، أرجوكم.", "ستيفن؟ هل نسيتَ السيفون يا حبيبي؟"],
  amir: ["أحدهم لم يسحب السيفون… ستيفن؟", "مقرف. من نسي السيفون؟", "السيفون لم يُسحب. لطيف جدًا."],
  nadine: ["يا للقرف! من لم يسحب السيفون؟", "مقرف! ستيفن، هل هذا أنت؟", "أمي! أحدهم لم يسحب السيفون!"]
});
nvLs("unflushed2", {
  karim: ["مرة أخرى؟ يا بني، السيفون ليس للزينة!", "مرة ثانية يا ستيفن؟ اسحب السيفون، الله يهديك.", "هذا لا يصير يا بني. اسحب السيفون بعدك."],
  layla: ["مرة ثانية؟ ستيفن، أرجوك اسحب السيفون بعد أن تنتهي.", "يا حبيبي، هذه ليست أول مرة. السيفون، أرجوك.", "ستيفن! هذا لا يليق. اسحب السيفون دائمًا."],
  amir: ["مرة أخرى يا ستيفن؟ اسحب السيفون، أرجوك.", "للمرة الثانية… ستيفن.", "هل السيفون معطل؟ لا؟ إذن اسحبه."],
  nadine: ["مرة ثانية! سأكتب على الباب: «اسحب السيفون»!", "ستيفن! كل مرة! هذا مقرف!", "سأخبر أمي يا ستيفن! السيفون مرة أخرى!"]
});
// ---- الطعام ----
nvLs("mealCall", {
  layla: ["[m_bf] الفطور جاهز! تعالوا يا أولاد!", "[m_lunch] الغداء جاهز! هيا قبل أن يبرد!", "[m_dinner] العشاء جاهز يا جماعة!", "يا أولاد! {m} جاهز، تعالوا!",
    "[m_lunch cold] الغداء ساخن، تعالوا قبل أن يبرد في هذا البرد!", "[m_bf spre] الفطور! بسرعة قبل أن تتأخروا عن المدرسة!", "[m_bf wkend] الفطور جاهز… انهضوا، اليوم عطلة لكن الخبز لا ينتظر!",
    "[m_dinner] يا أبا أمير، يا أولاد، العشاء على الطاولة!", "[m_lunch] ستيفن، نادين، أمير! الغداء!", "{m} جاهز! من يتأخر يأكله باردًا!"],
  karim: ["يا جماعة، {m} جاهز! من يتأخر لن يجد شيئًا!", "تعالوا! {m} جاهز والرائحة تفتح النفس!", "[m_bf] الفطور يا أولاد! هيا، البركة في البكور!", "يا أولاد! إلى الطاولة!"],
  amir: ["{m} جاهز.", "الطعام جاهز، تعالوا."],
  nadine: ["{m} جاهز! تعالوا بسرعة!", "يا جماعة! {m}! أنا جائعة!"]
});
nvLs("seatTaken", {
  karim: ["يا بني، هذا مكاني… لكن لا بأس، اجلس، سأجلس هنا.", "أخذتَ كرسيّ؟ حسنًا، يبدو أن البيت تغيّر رئيسه!", "كرسي الأب يا ستيفن؟ لا بأس، اليوم فقط!"],
  layla: ["حبيبي، هذا كرسيي… لا بأس، سأجلس هنا.", "جلستَ مكاني يا ستيفن؟ حسنًا، لا مشكلة.", "هذا مكاني يا حبيبي، لكن ابقَ، سأجلس على هذا."],
  amir: ["هذا كرسيي يا ستيفن… حسنًا.", "مكاني؟ لا بأس.", "ستيفن، هذا كرسيي. سأجلس هنا إذن."],
  nadine: ["ستيفن! هذا كرسيي! … حسنًا، سأجلس هنا هذه المرة فقط.", "هذا مكاني! لماذا جلستَ عليه؟", "ستيفن! كرسيي! حسنًا… لكنك مدين لي."]
});
nvLs("bismillah", {
  karim: ["بسم الله.", "بسم الله، كلوا يا أولاد.", "بسم الله، اللهم بارك لنا فيما رزقتنا.", "بسم الله… يا سلام على هذه الرائحة!"],
  layla: ["بسم الله.", "بسم الله، كلوا بالهناء.", "بسم الله… كلوا قبل أن يبرد.", "بسم الله، اللهم بارك لنا."],
  amir: ["بسم الله."],
  nadine: ["بسم الله!", "بسم الله… أنا جائعة جدًا!"]
});
nvLs("praiseFood", {
  karim: ["[!oself of] سلمت يداكِ {O}، الطعام لذيذ جدًا.", "[!oself] ما شاء الله، {dd} اليوم من أطيب ما أكلت!", "[!oself of] يا سلام! طعم {dd} اليوم رائع، بارك الله فيكِ {O}.", "[!oself] هذا الطبق يستحق أن يُباع في عربتي!", "[oself] الحمد لله، نجحتُ في {dd} اليوم!"],
  layla: ["[oself] الحمد لله، طعم {dd} جيد اليوم.", "[oself] أظن أن {dd} في حاجة إلى قليل من الملح… لكن الطعم جيد.", "[oself] الكمون أعطى {dd} طعمًا أطيب.", "[!oself] سلمت {يداك/يداكِ} {O}، طعمه طيب."],
  amir: ["[!oself] طعم {dd} جيد اليوم، شكرًا {O}.", "[!oself] لذيذ. شكرًا {O}.", "[!oself] أحب {dd}. شكرًا {O}."],
  nadine: ["[!oself] ممم! طعم {dd} رائع {O}!", "[!oself] أريد المزيد من {dd}!", "[!oself] هذا أطيب طعام في العالم!", "[!oself] {O}، علّميني كيف تطبخين هذا!"]
});
nvLs("alhamd", {
  karim: ["الحمد لله.", "الحمد لله الذي أطعمنا وسقانا.", "الحمد لله، شبعنا والحمد لله.", "الحمد لله… والآن كأس شاي بالنعناع يا أم أمير؟", "الحمد لله، نعمة كبيرة."],
  layla: ["الحمد لله.", "الحمد لله، بالهناء والشفاء يا جماعة.", "الحمد لله على النعمة.", "الحمد لله… ضعوا الصحون في المغسلة يا أولاد."],
  amir: ["الحمد لله.", "الحمد لله. شكرًا يا أمي."],
  nadine: ["الحمد لله! شبعت!", "الحمد لله… بطني ستنفجر!", "الحمد لله! شكرًا يا أمي!"]
});
nvLs("teaReady", {
  layla: ["[mt] الشاي بالنعناع جاهز! تعالوا.", "الشاي جاهز في غرفة المعيشة!", "[mt] صنعتُ شايًا بالنعناع يا أبا أمير، كما تحبه!", "الشاي يا جماعة! تعالوا قبل أن يبرد.", "[mt cold] شاي ساخن بالنعناع لهذا البرد، تعالوا!"],
  karim: ["[mt] الشاي بالنعناع جاهز، تعالوا قبل أن يبرد!", "الشاي جاهز يا جماعة!", "[mt] من يريد شايًا بالنعناع؟ الإبريق على الطاولة!"],
  amir: ["الشاي جاهز."],
  nadine: ["الشاي جاهز! تعالوا!"]
});
nvLs("washerDead", {
  layla: ["الغسالة لا تعمل! يا أبا أمير، تعال انظر إليها.", "ما بال الغسالة؟ لا تشتغل!", "الغسالة لا تدور… هل فيها كهرباء؟"],
  karim: ["الغسالة لا تعمل… سأتفقد الكهرباء.", "يا أم أمير، الغسالة واقفة!"],
  amir: ["الغسالة لا تعمل."],
  nadine: ["أمي! الغسالة لا تشتغل!"]
});
// ---- الصلاة ----
nvLs("jamaCall", {
  karim: ["يا جماعة، {p}! هيا إلى الصلاة!", "حي على الصلاة يا أولاد! صلاة {p} جماعة.", "[p_maghrib] حان المغرب يا جماعة! هيا نصلي جماعة.", "[p_isha] العشاء يا أولاد، توضؤوا وتعالوا.",
    "[p_dhuhr fri] الظهر يا جماعة، هيا قبل الغداء.", "يا أمير! يا ستيفن! يا نادين! الصلاة جماعة!", "الصلاة خير من كل شيء يا أولاد، تعالوا!", "[p_asr] العصر يا جماعة! من يتوضأ أولًا؟"],
  amir: ["الصلاة جماعة… هيا.", "{p}. هيا نصلي."],
  layla: ["يا أولاد، {p}! هيا إلى الصلاة."]
});
nvLs("jamaThanksP", {
  karim: ["تقبل الله منا ومنك يا بني. فرحتُ بك اليوم.", "ما شاء الله يا بني، صلاتك معنا تسرّني كثيرًا.", "تقبل الله يا ستيفن. هكذا أحب أن أراك.", "بارك الله فيك يا بني، تقبل الله."],
  layla: ["تقبل الله منك يا حبيبي… لا تعرف كم أسعدتني.", "الله يرضى عليك يا ستيفن، تقبل الله.", "تقبل الله يا حبيبي. صلاتك معنا أجمل شيء اليوم."],
  amir: ["تقبل الله.", "تقبل الله يا ستيفن."],
  nadine: ["تقبل الله يا ستيفن! صليتَ بجانبي!", "تقبل الله! صلاتك كانت هادئة جدًا."]
});
nvLs("matWithP", {
  karim: ["يا بني، سجادتي معك؟ أحتاجها للصلاة.", "ستيفن، هل أخذتَ سجادتي؟ أعطني إياها يا بني."],
  layla: ["ستيفن حبيبي، سجادتي معك؟ أعطني إياها لأصلي.", "حبيبي، هذه سجادتي، أحتاجها الآن."],
  amir: ["ستيفن، هذه سجادتي. أحتاجها الآن.", "سجادتي معك؟"],
  nadine: ["ستيفن! هذه سجادتي! أريد أن أصلي!", "أعطني سجادتي يا ستيفن، أرجوك!"]
});
nvLs("matTaken", {
  karim: ["أين سجادتي؟ كانت هنا!", "سبحان الله، من حرّك سجادتي من مكانها؟"],
  layla: ["سبحان الله، من حرّك سجادتي؟", "سجادتي ليست في مكانها… غريب."],
  amir: ["سجادتي ليست في مكانها.", "أين سجادتي؟"],
  nadine: ["أين سجادتي؟ أمي! هل رأيتِ سجادتي؟", "سجادتي اختفت!"]
});
nvLs("matTakenP", {
  karim: ["ستيفن، لماذا أخذتَ سجادتي يا بني؟", "يا بني، سجادتي معك؟ أرجعها حين تنتهي."],
  layla: ["ستيفن، هل أخذتَ سجادتي؟ لماذا يا حبيبي؟", "حبيبي، سجادتي معك؟"],
  amir: ["ستيفن، لماذا معك سجادتي؟"],
  nadine: ["ستيفن! لماذا أخذتَ سجادتي؟"]
});
nvLs("remindPray", {
  karim: ["{O}، هل {صليتَ/صليتِ} {p}؟", "{O}، {قم فصلِّ/قومي فصلّي} {p} قبل أن يفوت وقتها.", "{O}، الصلاة! لا {تؤخرها/تؤخريها}.", "{O}، {p} يا {بني/ابنتي}، الله يرضى {عليك/عليكِ}."],
  layla: ["{O}، هل {صليتَ/صليتِ} {p}؟", "{O}، الصلاة يا {حبيبي/حبيبتي}! {p} لا تنتظر.", "{O}، {قم فصلِّ/قومي فصلّي} {p}، الله يرضى {عليك/عليكِ}.", "{O}، لا {تنسَ/تنسي} {p}."]
});
nvLs("remindAck", {
  amir: ["حسنًا {O}، سأصلي الآن.", "حسنًا، حسنًا… سأصلي.", "نعم {O}، سأتوضأ الآن.", "…حسنًا."],
  nadine: ["حاضر {O}!", "حسنًا {O}، سأتوضأ الآن.", "نسيت! سأصلي حالًا!", "حاضر، حاضر!"],
  karim: ["حاضر، سأصلي الآن إن شاء الله."],
  layla: ["حاضر، سأصلي الآن."]
});
nvLs("dressOut", {
  karim: ["يا بني، اخرج قليلًا، سأبدّل ملابسي.", "دقيقة يا ستيفن، أريد أن أغيّر ملابسي. انتظرني خارج الغرفة.", "ستيفن، دعني أبدّل ثيابي يا بني، ثم ادخل."],
  layla: ["حبيبي، اخرج قليلًا وأغلق الباب، سأبدّل ملابسي.", "ستيفن، دقيقة خارج الغرفة من فضلك، أريد أن أغيّر ثيابي.", "حبيبي، انتظرني في الممر قليلًا."],
  nadine: ["ستيفن! اخرج! أريد أن أبدّل ملابسي!", "اخرج من غرفتي قليلًا، أرجوك! سأغيّر ملابسي.", "ستيفن! الخصوصية! اخرج!"]
});
nvLs("noShoes", {
  karim: ["أين حذائي؟ كان هنا عند الباب.", "سبحان الله، حذائي اختفى!"],
  layla: ["أين حذائي؟ من حرّكه من مكانه؟", "حذائي ليس في مكانه… غريب."],
  amir: ["حذائي ليس في مكانه…", "أين حذائي؟"],
  nadine: ["أين حذائي؟! أمي، هل رأيتِ حذائي؟", "حذائي! من أخذ حذائي؟"]
});
// ---- الأغراض والأعمال ----
nvLs("noPencil", {
  karim: ["لا أجد قلمًا لأكتب على الورقة… يا أم أمير، سجّلي عندك ما نفد.", "أين القلم الذي كان فوق الثلاجة؟"],
  layla: ["أين القلم؟ كان فوق الثلاجة!", "لا يوجد قلم… سأحفظ ما نفد في رأسي."],
  amir: ["لا يوجد قلم… سأخبر أمي بما نفد.", "القلم ليس فوق الثلاجة."],
  nadine: ["أين قلم الرصاص؟ أردتُ أن أكتب على الورقة!", "أمي! لا يوجد قلم عند الثلاجة!"]
});
nvLs("noCartKey", {
  karim: ["أين مفتاح العربة؟ كان في المنضدة!", "يا أم أمير، هل رأيتِ مفتاح العربة؟ لا أجده.", "سبحان الله، المفتاح اختفى… كيف سأفتح العربة؟"]
});
nvLs("tvDead", {
  karim: ["التلفاز لا يعمل… سبحان الله.", "ما بال هذا التلفاز؟"],
  layla: ["التلفاز لا يشتغل.", "التلفاز معطل؟"],
  amir: ["التلفاز لا يعمل.", "لا كهرباء في التلفاز؟"],
  nadine: ["التلفاز لا يشتغل! ستيفن، هل فعلتَ شيئًا به؟", "لا! التلفاز معطل! وأنا أردتُ أن أشاهد الرسوم!"]
});
nvLs("noThread", {
  layla: ["نفد الخيط… سأكتبه على قائمة المشتريات.", "لا يوجد خيط كافٍ، سأشتري بكرة جديدة.", "الخيط انتهى والثوب لم يكتمل…"]
});
nvLs("noBag", {
  nadine: ["أين حقيبتي؟ كانت على العلّاقة!", "حقيبتي ليست في مكانها! أمي!", "من أخذ حقيبتي؟ كل دفاتري فيها!"],
  amir: ["حقيبتي ليست على العلّاقة."]
});
nvLs("noPens", {
  nadine: ["أقلام التلوين نفدت… لا يمكنني أن أرسم!", "كل أقلامي جفّت! سأطلب من أمي أقلامًا جديدة.", "لا يوجد قلم واحد يكتب! هذا ظلم!"]
});
nvLs("noLetters", {
  nadine: ["أين دفتري؟! دفتر رسائلي ليس في مكانه!", "من أخذ دفتري؟ ستيفن، هل رأيتَ دفترًا صغيرًا؟", "دفتري! كان هنا! لا أحد يقرأ ما فيه، مفهوم؟"]
});
nvLs("chairTaken", {
  amir: ["ستيفن، أحتاج كرسيّ لأدرس.", "هل يمكنني الجلوس على كرسيي؟ عندي واجبات.", "ستيفن… الكرسي."],
  nadine: ["ستيفن! هذا كرسي مكتبي!"]
});
nvLs("bagWithP", {
  amir: ["ستيفن، حقيبتي معك؟ أعطني إياها، سأتأخر!", "ستيفن، الحقيبة. الحافلة لن تنتظر."],
  nadine: ["ستيفن! أعطني حقيبتي! سأتأخر عن المدرسة!", "حقيبتي معك؟ لماذا؟ أعطني إياها!"]
});
nvLs("bagLost", {
  amir: ["أين حقيبتي؟ كانت على العلّاقة…", "حقيبتي ليست هنا. غريب."],
  nadine: ["حقيبتي! أين حقيبتي؟!", "أمي! حقيبتي اختفت!"]
});
nvLs("alarmMoved", {
  layla: ["المنبه ليس على المنضدة… من حرّكه؟", "وجدتُ المنبه في غير مكانه! كيف وصل إلى هنا؟", "سبحان الله، من نقل المنبه؟"]
});
// ---- المنبه والليل والنوم ----
nvLs("alarmNight", {
  amir: ["المنبه يرن الآن؟ الساعة متأخرة… انقطعت الكهرباء إذن.", "ساعته خاطئة… سأضبطها وأنام.", "منبه في منتصف الليل… رائع."]
});
nvLs("darkWake", {
  nadine: ["ستيفن؟ لماذا الغرفة مظلمة؟ أنا أكره الظلام…", "من أطفأ مصباحي الليلي؟", "الظلام… لا، لا. أين المصباح؟"]
});
nvLs("darkNoPower", {
  nadine: ["مصباحي لا يضيء! ستيفن، أنا خائفة…", "الظلام دامس… لماذا لا يعمل المصباح؟", "ستيفن… المصباح لا يشتغل. ابقَ قريبًا، أرجوك."]
});
nvLs("missedFajr", {
  layla: ["[why] فاتتني صلاة الفجر… {why}. لا حول ولا قوة إلا بالله.", "[why] لم أصلِّ الفجر في وقتها اليوم… {why}.", "فاتتني صلاة الفجر… أستغفر الله."],
  karim: ["فاتتنا صلاة الفجر يا أم أمير! كيف لم يرن المنبه؟", "أستغفر الله… نمتُ عن الفجر.", "نمنا عن الفجر اليوم… لا حول ولا قوة إلا بالله."]
});
nvLs("lateOff", {
  amir: ["منبهي كان مطفأً! سأتأخر عن الحافلة!", "من أطفأ منبهي؟ تأخرتُ!", "ستيفن، هل أطفأتَ منبهي؟ تأخرتُ كثيرًا!"]
});
nvLs("lateAlarm", {
  amir: ["لم يرن المنبه! تأخرتُ!", "المنبه لم يرن في وقته… الكهرباء مرة أخرى؟", "تأخرتُ… الساعة كانت خاطئة."]
});
nvLs("alarmFix", {
  amir: ["ساعة المنبه تومض… انقطعت الكهرباء اليوم إذن. سأضبطها.", "ضبطتُ المنبه على السابعة إلا ربعًا، كما كان.", "الساعة تومض. سأضبطها."]
});
nvLs("alarmOff", {
  amir: ["منبهي مطفأ؟ لم أطفئه أنا… سأشغّله.", "ستيفن، هل أطفأتَ منبهي؟", "من أطفأ المنبه؟"]
});
nvLs("coldShower", {
  karim: ["الماء بارد! السخان لا يعمل؟", "يا ساتر، الماء كالثلج!"],
  layla: ["الماء بارد جدًا… يجب أن ننظر في السخان.", "الماء ليس ساخنًا… ما بال السخان؟"],
  amir: ["ماء بارد. رائع.", "السخان لا يسخّن."],
  nadine: ["آه! الماء بارد كالثلج!", "الماء بارد! أمي! الماء بارد!"]
});
nvLs("wetTowel", {
  karim: ["المنشفة مبللة… يا بني، هل استعملتَها؟", "من استعمل المنشفة وتركها مبللة؟"],
  layla: ["من استعمل المنشفة؟ إنها مبللة!", "المنشفة مبللة يا أولاد… علّقوها لتجف."],
  amir: ["المنشفة مبللة… ستيفن؟", "المنشفة مبللة."],
  nadine: ["المنشفة مبللة! ستيفن! استعمل منشفة أخرى!", "أفّ، المنشفة مبللة!"]
});
nvLs("lightPls", {
  karim: ["يا بني، هل تطفئ النور؟ سننام.", "ستيفن، النور يا بني، أطفئه من فضلك."],
  layla: ["حبيبي، أطفئ النور من فضلك، سننام.", "ستيفن، النور يا حبيبي."],
  amir: ["ستيفن، هل تطفئ النور؟ سأنام.", "[sch] ستيفن، عندي محاضرة باكرًا، أطفئ النور أرجوك.", "النور، ستيفن. سأنام."],
  nadine: ["ستيفن، أطفئ النور الكبير… لكن اترك مصباحي الليلي!", "ستيفن، سأنام، أطفئ النور. لا، المصباح الصغير يبقى!"]
});
nvLs("noFood", {
  karim: ["لا يوجد ما يؤكل في البيت؟ سبحان الله.", "الثلاجة فارغة يا أم أمير!"],
  layla: ["الثلاجة شبه فارغة… يجب أن أتسوق.", "لا شيء جاهز للأكل… سأشتري غدًا."],
  amir: ["لا شيء يؤكل.", "الثلاجة فارغة تقريبًا."],
  nadine: ["أنا جائعة ولا يوجد شيء! أمي!", "لا يوجد أي شيء لذيذ في الثلاجة!"]
});
// تُقال حين يوقظ الصوت النائم، وحين يناديه أحد من بعيد
nvLs("woke", {
  karim: ["[night] ممم… من؟ ما الأمر يا بني؟ الوقت متأخر…", "[!night] ها؟ ماذا؟ أنا مستيقظ، مستيقظ!", "[night] يا بني… هل حدث شيء؟", "آه… غفوتُ قليلًا."],
  layla: ["[night] ستيفن؟ ماذا حدث يا حبيبي؟ هل أنت بخير؟", "[!night] نعم؟ أنا مستيقظة… ماذا هناك؟", "[night] حبيبي؟ هل أنت مريض؟", "ها؟ ماذا؟"],
  amir: ["[night] ممم… ستيفن؟ أنا نائم…", "[night] ماذا؟ ما الساعة؟", "[!night] ماذا… لماذا أيقظتني؟", "ستيفن… أرجوك."],
  nadine: ["[night] ممم… ستيفن؟ هل هو الصباح؟", "[night] أنا نائمة… اتركني…", "[!night] ها؟ ماذا؟ هل فاتني شيء؟", "خمس دقائق أخرى…"]
});
// أيقظه ستيفن قرب وقت قيامه: يقوم متثاقلًا
nvLs("woke", {
  karim: ["[wkup] آه… صباح الخير يا بني. قمتُ، قمتُ."],
  layla: ["[wkup] صباح الخير يا حبيبي… حسنًا، سأقوم."],
  amir: ["[wkup] …حسنًا، حسنًا. قمتُ.", "[wkup] ممم… كم الساعة؟ …حسنًا، سأقوم."],
  nadine: ["[wkup] ممم… هل حان وقت المدرسة؟ …حسنًا…", "[wkup] لا أريد أن أقوم… حسنًا، حسنًا."]
});
nvLs("wokeFam", {
  karim: ["ها؟ نعم، نعم، أنا مستيقظ.", "آه… حسنًا، أنا قادم."],
  layla: ["نعم؟ أنا مستيقظة.", "حسنًا… أنا قادمة."],
  amir: ["ممم… حسنًا.", "…أنا مستيقظ."],
  nadine: ["ممم… خمس دقائق…", "حسنًا… أنا مستيقظة…"]
});
nvLs("callback", {
  karim: ["نعم يا بني؟ لا أسمعك جيدًا! تعال إلى هنا.", "ستيفن؟ هل تناديني؟"],
  layla: ["نعم يا حبيبي؟ لا أسمعك! تعال إلى هنا.", "ستيفن؟ هل ناديتني؟"],
  amir: ["ستيفن؟ هل تناديني؟ لا أسمعك جيدًا!", "ماذا؟ لم أسمع!"],
  nadine: ["ماذا؟! لا أسمعك! تعال إلى هنا!", "ستيفن؟ هل ناديتني؟"]
});

// ---------------------------------------------------------------------
// 30) ردود التحية والأدب والمشاعر، والاستغراب حين لا تناسب التحية الحال
// ---------------------------------------------------------------------
nvLs("r_hi", {
  karim: ["أهلًا بك يا بني!", "أهلًا وسهلًا يا ستيفن!", "[am] أهلًا يا بني، صباحك سعيد.", "أهلًا يا بطل!", "أهلًا يا بني، كيف حالك؟", "[annoy] أهلًا.", "[happy] أهلًا وسهلًا بأحب الناس!", "[tired] أهلًا يا بني… تعبتُ اليوم."],
  layla: ["أهلًا يا حبيبي.", "أهلًا بك يا ستيفن.", "[close] أهلًا يا روحي، كيف حالك؟", "أهلًا يا حبيبي، هل أكلتَ شيئًا؟", "[annoy] أهلًا.", "[cold] أهلًا يا حبيبي، هل أنت دافئ؟", "أهلًا بابني الغالي."],
  amir: ["أهلًا.", "أهلًا ستيفن.", "أهلًا… كيف حالك؟", "[annoy] …أهلًا.", "[tired] أهلًا. يوم طويل."],
  nadine: ["أهلًا ستيفن!", "أهلًا! أخيرًا جئت!", "مرحبًا يا ستيفن!", "أهلًا! تعال، عندي شيء أريد أن أخبرك به!", "[annoy] أهلًا… ماذا تريد؟", "[happy] أهلًا أهلًا أهلًا!"]
});
nvLs("odd_hiTogether", {
  karim: ["أهلًا؟ نحن معًا منذ قليل يا بني! هل نسيتني بهذه السرعة؟", "أهلًا مرة أخرى! هل خرجتَ ثم عدتَ دون أن أنتبه؟", "أهلًا… كنتَ أمامي قبل دقائق يا ستيفن!", "أهلًا وسهلًا مرة ثانية! ضيف عزيز يأتي كل خمس دقائق!"],
  layla: ["أهلًا؟ يا حبيبي، نحن في البيت نفسه منذ مدة!", "أهلًا… هل أنت بخير يا ستيفن؟ كنا معًا قبل قليل.", "[am] أهلًا؟ صبّحتَ عليّ قبل قليل يا حبيبي!", "أهلًا يا حبيبي… ألم نكن معًا للتو؟"],
  amir: ["أهلًا؟ كنا معًا قبل دقائق.", "…أهلًا. لم أذهب إلى أي مكان.", "أهلًا مرة أخرى. هل أنت بخير؟", "ستيفن، أنا هنا منذ مدة. أهلًا… على كل حال."],
  nadine: ["أهلًا؟ أنا هنا منذ زمن يا ستيفن!", "أهلًا؟ هل نسيتَ أنني هنا؟", "لماذا تقول أهلًا؟ لم أغب عنك أصلًا! غريب!", "أهلًا… هل تتدرب على التحية؟"]
});
nvLs("odd_hiAgain", {
  karim: ["أهلًا… سلّمتَ عليّ قبل قليل يا بني!", "مرة ثانية؟ أهلًا بك، أهلًا بك!", "أهلًا يا بني، وهذه الثانية في دقائق!"],
  layla: ["أهلًا يا حبيبي… قلتَها قبل قليل.", "حييتني قبل دقائق يا ستيفن، هل أنت بخير؟", "أهلًا… للمرة الثانية يا حبيبي."],
  amir: ["قلتَ أهلًا قبل قليل.", "أهلًا… مرة أخرى.", "ستيفن؟ حييتني للتو."],
  nadine: ["قلتَ أهلًا للتو! هل نسيت؟", "أهلًا مرة ثانية! هل هذه لعبة؟", "ستيفن! قلتَها قبل دقيقة!"]
});
nvLs("r_salam", {
  karim: ["وعليكم السلام ورحمة الله وبركاته يا بني!", "وعليكم السلام، أهلًا بك يا ستيفن.", "وعليكم السلام ورحمة الله، تعال اجلس.", "[annoy] وعليكم السلام."],
  layla: ["وعليكم السلام ورحمة الله وبركاته يا حبيبي.", "وعليكم السلام يا ستيفن، الله يرضى عليك.", "وعليكم السلام ورحمة الله، أهلًا يا حبيبي.", "[annoy] وعليكم السلام."],
  amir: ["وعليكم السلام.", "وعليكم السلام ورحمة الله.", "وعليكم السلام يا ستيفن."],
  nadine: ["وعليكم السلام يا ستيفن!", "وعليكم السلام ورحمة الله وبركاته!", "وعليكم السلام! كيف حالك؟"]
});
nvLs("odd_salamAgain", {
  karim: ["وعليكم السلام للمرة الثانية يا بني! السلام بركة، لكنك سلّمتَ للتو.", "وعليكم السلام… أنت كريم بالسلام اليوم يا ستيفن!", "وعليكم السلام ورحمة الله… سلّمتَ عليّ قبل دقائق."],
  layla: ["وعليكم السلام… يا حبيبي، سلّمتَ عليّ قبل دقائق، هل أنت بخير؟", "وعليكم السلام ورحمة الله… مرة ثانية يا ستيفن؟", "وعليكم السلام يا حبيبي. لكنك سلّمتَ للتو!"],
  amir: ["وعليكم السلام… مرة ثانية؟", "وعليكم السلام. سلّمتَ للتو.", "وعليكم السلام… هل نسيتَ أنك سلّمت؟"],
  nadine: ["وعليكم السلام! هل هي لعبة؟ سلّمتَ عليّ للتو!", "وعليكم السلام… للمرة المليون!", "وعليكم السلام! لماذا تسلّم كل دقيقة؟"]
});
nvLs("r_gm", {
  karim: ["صباح النور يا بني!", "صباح الخير والبركة يا ستيفن!", "[rain] صباح النور! صباح ممطر مبارك.", "[cold] صباح النور يا بني، البس جيدًا، الجو بارد اليوم.", "[fri] صباح النور يا بني، جمعة مباركة!", "[tired] صباح النور… لم أشبع نومًا بعد.", "صباح الورد يا ستيفن!", "[snow] صباح النور! انظر إلى الثلج يا بني، سبحان الله!", "[hot] صباح النور، سيكون يومًا حارًا، اشرب ماءً كثيرًا."],
  layla: ["صباح النور يا حبيبي.", "صباح الخير يا ستيفن، هل نمتَ جيدًا؟", "[sch] صباح النور، أسرع، الفطور على الطاولة.", "[cold] صباح النور يا حبيبي، البس شيئًا دافئًا.", "[rain] صباح النور، إنها تمطر، خذ ما يقيك المطر إن خرجت.", "صباح النور يا روحي.", "[fri] صباح النور يا حبيبي، جمعة مباركة.", "[fog] صباح النور، الضباب كثيف اليوم، انتبه إن خرجت."],
  amir: ["صباح النور.", "صباح الخير.", "[tired] صباح… الخير. لم أنم كفاية.", "[sch] صباح النور. عندي محاضرة باكرة.", "صباح النور يا ستيفن."],
  nadine: ["صباح النور يا ستيفن!", "صباح الخير! تعرف ماذا حلمتُ الليلة؟", "[spre] صباح النور… لا أريد أن أذهب إلى المدرسة!", "[wkend] صباح النور! اليوم عطلة!", "[snow] صباح النور! انظر، الثلج!", "[rain] صباح النور! المطر يطرق النافذة، أتسمعه؟", "[tired] صباح… النور… أريد أن أنام أكثر."]
});
nvLs("r_gmDawn", {
  karim: ["صباح النور يا بني! استيقظتَ باكرًا، ما شاء الله.", "صباح النور، البركة في البكور يا ستيفن."],
  layla: ["صباح النور يا حبيبي! استيقظتَ للفجر؟ ما شاء الله!", "صباح النور يا ستيفن… هل صليتَ الفجر؟"],
  amir: ["صباح النور… لماذا أنت مستيقظ الآن؟", "صباح الخير. الوقت ما زال باكرًا جدًا."],
  nadine: ["ممم… صباح النور؟ ما زال الظلام في الخارج!", "صباح النور! لماذا أنت مستيقظ قبل الشمس؟"]
});
nvLs("odd_gmLate", {
  karim: ["صباح الخير؟ يا بني، إنها {tmw}! أين كنتَ نائمًا؟", "صباح النور… في {tmw}؟ هل استيقظتَ الآن؟", "صباح الخير في {tmw}! الشمس نفسها تعبت يا ستيفن."],
  layla: ["صباح الخير؟ يا حبيبي، إنها {tmw}! هل أنت بخير؟", "صباح النور… وإن كنا في {tmw}.", "صباح الخير يا ستيفن؟ الصباح انتهى منذ ساعات."],
  amir: ["صباح الخير؟ الساعة {tm}.", "…صباح؟ إنها {tmw} يا ستيفن.", "صباح الخير؟ هل نمتَ حتى الآن؟"],
  nadine: ["صباح الخير؟! إنها {tmw} يا ستيفن! هل نمتَ حتى الآن؟", "صباح الخير في {tmw}؟ هذه أطرف تحية سمعتها!", "صباح؟ انظر إلى الساعة يا ستيفن!"]
});
nvLs("r_ge", {
  karim: ["مساء النور يا بني!", "مساء الخير والسرور يا ستيفن.", "[fri] مساء النور يا بني، جمعة مباركة.", "[tired] مساء النور… يوم طويل في العربة.", "مساء الورد يا بني.", "[rain] مساء النور، المطر لم يتوقف اليوم."],
  layla: ["مساء النور يا حبيبي.", "[aft] مساء النور، هل تغديتَ؟", "[eve] مساء النور، العشاء بعد قليل.", "مساء الخير يا ستيفن.", "[cold] مساء النور يا حبيبي، الليلة باردة، تغطَّ جيدًا."],
  amir: ["مساء النور.", "مساء الخير.", "[tired] مساء النور… يوم طويل.", "مساء النور يا ستيفن."],
  nadine: ["مساء النور يا ستيفن!", "مساء الخير! هل تريد أن ترى رسمتي؟", "مساء النور! أين كنتَ طوال اليوم؟", "مساء الخير! أنا ملولة جدًا."]
});
nvLs("odd_geEarly", {
  karim: ["مساء الخير؟ ما زال الصباح يا بني! الشمس لم تتعب بعد.", "مساء الخير؟ نحن في {tmw} يا ستيفن!", "مساء النور… هل تسافر إلى بلد آخر في نومك؟"],
  layla: ["مساء الخير؟ إنها {tmw} يا حبيبي، قل صباح الخير.", "يا حبيبي، الصباح ما زال في أوله.", "مساء الخير؟ هل أنت متعب يا ستيفن؟"],
  amir: ["مساء؟ إنها {tm} صباحًا.", "مساء الخير؟ الساعة {tmw}.", "…الصباح يا ستيفن. ما زال الصباح."],
  nadine: ["مساء الخير؟ نحن في الصباح يا ستيفن! هل اختلط عليك الوقت؟", "مساء الخير في الصباح! أنت غريب اليوم!", "ستيفن! الشمس طلعت للتو!"]
});
nvLs("r_gn", {
  karim: ["وأنت من أهله يا بني.", "تصبح على خير يا ستيفن، نم جيدًا.", "وأنت من أهله، لا تنسَ أن تطفئ النور.", "[sch] وأنت من أهله، وغدًا يوم جديد إن شاء الله.", "وأنت من أهله، اقرأ المعوذات قبل أن تنام."],
  layla: ["وأنت من أهله يا حبيبي. اقرأ أذكارك قبل أن تنام.", "تصبح على خير يا ستيفن، الله يحفظك.", "وأنت من أهله يا روحي، تغطَّ جيدًا.", "[cold] وأنت من أهله، الليلة باردة، خذ بطانية إضافية."],
  amir: ["وأنت من أهله.", "تصبح على خير.", "وأنت من أهله يا ستيفن."],
  nadine: ["وأنت من أهله يا ستيفن!", "تصبح على خير! لا تحلم بالعناكب!", "وأنت من أهله… لا تطفئ كل الأنوار، أرجوك.", "تصبح على خير! غدًا أحكي لك قصة جديدة."]
});
nvLs("odd_gnEarly", {
  karim: ["تصبح على خير؟ الآن يا بني؟ ما زال النهار في أوله!", "ستنام في {tmw}؟ هل أنت مريض؟", "تصبح على خير؟ ونحن في {tmw}؟"],
  layla: ["تنام الآن يا حبيبي؟ إنها {tmw}! هل أنت متعب؟", "تصبح على خير؟ هل أنت بخير يا ستيفن؟ الوقت ما زال مبكرًا.", "حبيبي، لماذا ستنام في {tmw}؟"],
  amir: ["تنام في {tm}؟", "…تصبح على خير؟ إنها {tmw}.", "ستنام الآن؟ حسنًا… وأنت من أهله."],
  nadine: ["تصبح على خير؟ إنها {tmw}! هل أنت جاد؟", "ستنام الآن؟ أنت أكسل إنسان في العالم!", "ستيفن! النوم في {tmw}؟"]
});
nvLs("r_howmorn", {
  karim: ["أصبحتُ بخير والحمد لله، وأنت يا بني؟", "[tired] أصبحتُ… كأنني لم أنم. والحمد لله على كل حال.", "بخير، الحمد لله، أصبحنا وأصبح الملك لله."],
  layla: ["بخير يا حبيبي، الحمد لله. وأنت؟", "[tired] متعبة قليلًا، لكن الحمد لله.", "الحمد لله، صليتُ الفجر وارتحت. وأنت يا حبيبي؟"],
  amir: ["بخير.", "[tired] متعب. لم أنم جيدًا.", "بخير، شكرًا."],
  nadine: ["بخير! حلمتُ حلمًا غريبًا!", "[tired] نعسانة…", "بخير! وأنت؟"]
});
nvLs("odd_howmornPm", {
  karim: ["أصبحتُ؟ نحن في المساء يا بني!", "أصبحتُ بخير… قبل ساعات طويلة!"],
  layla: ["أصبحتُ؟ يا حبيبي، إنها {tmw}!"],
  amir: ["أصبحت؟ إنها {tmw}."],
  nadine: ["أصبحتُ؟ نحن في {tmw}! أنت غريب!"]
});
nvLs("r_welcome", {
  karim: ["الله يسلمك يا بني.", "الله يسلمك. يوم طويل، والحمد لله.", "[rain] الله يسلمك، عدتُ مبللًا كما ترى!", "الله يسلمك يا ستيفن، اشتقتُ إلى البيت."],
  layla: ["الله يسلمك يا حبيبي.", "الله يسلمك، الحمد لله.", "الله يسلمك يا ستيفن، تعبتُ من الطريق."],
  amir: ["الله يسلمك.", "شكرًا. الله يسلمك.", "[tired] الله يسلمك… يوم متعب."],
  nadine: ["الله يسلمك يا ستيفن!", "الله يسلمك! تعرف ماذا حدث اليوم؟", "الله يسلمك! أنا جائعة جدًا!"]
});
nvLs("odd_welcome", {
  karim: ["على السلامة؟ لم أخرج من البيت أصلًا يا بني!", "الحمد لله على سلامتي؟ كنتُ في الغرفة المجاورة!"],
  layla: ["على السلامة؟ يا حبيبي، لم أخرج اليوم.", "شكرًا… لكنني كنتُ هنا طوال الوقت."],
  amir: ["على السلامة؟ لم أذهب إلى أي مكان.", "…كنتُ هنا."],
  nadine: ["على السلامة؟ أنا لم أخرج! هل حلمتَ أنني سافرت؟"]
});
nvLs("r_jumua", {
  karim: ["جمعة مباركة يا بني، وعليك مثلها.", "جمعة مباركة! الليلة عشاء الجيران، لا تنسَ.", "وعليك جمعة مباركة يا ستيفن، اللهم صلِّ على محمد."],
  layla: ["جمعة مباركة يا حبيبي، لا تنسَ قراءة سورة الكهف.", "وعليك مثلها يا ستيفن، الله يرضى عليك.", "جمعة مباركة يا روحي."],
  amir: ["جمعة مباركة.", "وعليك مثلها."],
  nadine: ["جمعة مباركة! اليوم عشاء الجيران!", "جمعة مباركة يا ستيفن! لا مدرسة اليوم!"]
});
nvLs("odd_jumua", {
  karim: ["جمعة مباركة؟ اليوم {day} يا بني! أتستعجل العطلة؟", "الجمعة بعد أيام يا ستيفن، لكن كل الأيام مباركة."],
  layla: ["اليوم {day} يا حبيبي، لا الجمعة.", "جمعة؟ اليوم {day}… هل اختلطت عليك الأيام؟"],
  amir: ["اليوم {day}.", "الجمعة ليست اليوم يا ستيفن."],
  nadine: ["جمعة؟ اليوم {day}! ليتها الجمعة!", "ستيفن! اليوم {day}! أنت لا تعرف الأيام!"]
});
nvLs("r_bye", {
  karim: ["في أمان الله يا بني.", "مع السلامة يا ستيفن.", "[late] تصبح على خير إذن.", "في حفظ الله، لا تتأخر."],
  layla: ["في أمان الله يا حبيبي، انتبه لنفسك.", "مع السلامة يا ستيفن، الله يحفظك.", "[late] إلى أين في هذه الساعة؟ … حسنًا، في أمان الله."],
  amir: ["إلى اللقاء.", "مع السلامة.", "في أمان الله."],
  nadine: ["مع السلامة! لا تتأخر!", "إلى اللقاء يا ستيفن!", "مع السلامة! أحضر لي شيئًا حلوًا!"]
});
nvLs("r_naiman", {
  karim: ["أنعم الله عليك يا بني.", "أنعم الله عليك، الماء كان رائعًا."],
  layla: ["أنعم الله عليك يا حبيبي.", "أنعم الله عليك يا ستيفن."],
  amir: ["أنعم الله عليك.", "شكرًا."],
  nadine: ["أنعم الله عليك! رائحتي الآن مثل الورد!", "أنعم الله عليك يا ستيفن!"]
});
nvLs("odd_naiman", {
  karim: ["نعيمًا؟ لم أستحم بعد يا بني!", "نعيمًا؟ هل تقصد أنني أحتاج إلى حمام؟"],
  layla: ["نعيمًا؟ لم أستحم يا حبيبي.", "لم أستحم بعد… لماذا تقول نعيمًا؟"],
  amir: ["لم أستحم.", "نعيمًا؟ لم أستحم بعد."],
  nadine: ["نعيمًا؟ أنا لم أستحم! هل رائحتي سيئة؟!", "لم أستحم بعد! لماذا تقولها؟"]
});
nvLs("r_hana", {
  karim: ["بالهناء عليك يا بني، تعال كُل معنا!", "وعليك بالهناء والشفاء، اجلس يا ستيفن.", "شكرًا يا بني، الطعام أطيب حين نأكله معًا."],
  layla: ["وعليك بالهناء يا حبيبي، اجلس وكُل.", "بالهناء يا ستيفن، هل أكلتَ أنت؟", "شكرًا يا حبيبي، خذ صحنك وتعال."],
  amir: ["شكرًا. وأنت أيضًا.", "شكرًا."],
  nadine: ["شكرًا! هل تريد قطعة؟", "بالهناء علينا كلنا!", "شكرًا! لكن لا تأخذ من صحني!"]
});
nvLs("odd_hana", {
  karim: ["بالهناء؟ أنا لا آكل شيئًا يا بني!", "ليتني آكل! لكنني لم أضع لقمة في فمي."],
  layla: ["بالهناء؟ يا حبيبي، لا آكل شيئًا.", "شكرًا… لكنني لا آكل الآن."],
  amir: ["لا آكل شيئًا.", "بالهناء؟ على ماذا؟"],
  nadine: ["بالهناء؟ ليس في يدي شيء! هل تراني آكل؟"]
});
nvLs("r_taqab", {
  karim: ["منا ومنك يا بني.", "منا ومنكم صالح الأعمال.", "تقبل الله منا ومنك يا ستيفن."],
  layla: ["منا ومنكم صالح الأعمال يا حبيبي.", "منا ومنك يا ستيفن، الله يرضى عليك.", "منا ومنك… ادعُ لي يا حبيبي."],
  amir: ["منا ومنك.", "منا ومنكم."],
  nadine: ["منا ومنك يا ستيفن!", "منا ومنك! صليتُ بتركيز اليوم!"]
});
nvLs("odd_taqab", {
  karim: ["تقبل الله؟ لم أصلِّ بعد يا بني… جزاك الله خيرًا، ذكّرتني.", "لم أصلِّ بعد، لكن دعاءك مقبول إن شاء الله."],
  layla: ["لم أصلِّ بعد يا حبيبي… شكرًا، ذكّرتني بالصلاة.", "تقبل الله؟ لم أصلِّ بعد… سأصلي الآن."],
  amir: ["لم أصلِّ بعد.", "…لم أصلِّ. سأصلي لاحقًا."],
  nadine: ["لم أصلِّ بعد! لكن… حسنًا، سأصلي.", "تقبل الله؟ أنا لم أصلِّ! هل هذه حيلة لتجعلني أصلي؟"]
});
// ---- الأدب ----
nvLs("r_thanks", {
  karim: ["العفو يا بني.", "لا شكر على واجب.", "تكرم يا ستيفن.", "العفو، البيت بيتك."],
  layla: ["العفو يا حبيبي.", "لا شكر على واجب، أنت ابني.", "العفو يا روحي."],
  amir: ["عفوًا.", "لا شكر على واجب."],
  nadine: ["عفوًا! أنا الأفضل، أعرف.", "على الرحب والسعة!", "عفوًا! لكنك مدين لي."]
});
nvLs("odd_thanks", {
  karim: ["على ماذا تشكرني يا بني؟ لم أفعل شيئًا… لكن العفو!"],
  layla: ["على ماذا يا حبيبي؟ … العفو على كل حال."],
  amir: ["على ماذا؟"],
  nadine: ["على ماذا تشكرني؟ لم أفعل شيئًا! … لكن عفوًا."]
});
nvLs("r_sorryForgive", {
  karim: ["حسنًا يا بني، سامحتك. لكن لا تكررها.", "المسامح كريم يا ستيفن.", "حسنًا، حسنًا. القلب الكبير يسامح."],
  layla: ["حسنًا يا حبيبي… سامحتك.", "قلبي لا يحمل عليك يا ستيفن.", "سامحتك يا حبيبي، لكن انتبه في المرة القادمة."],
  amir: ["حسنًا… لا بأس هذه المرة.", "مقبول.", "حسنًا. انسَ الأمر."],
  nadine: ["حسنًا… سامحتك! لكن تعطيني شيئًا حلوًا.", "همم… حسنًا، سامحتك.", "سامحتك! لكن لا تعدها!"]
});
nvLs("r_sorryNone", {
  karim: ["على ماذا يا بني؟ لا داعي للاعتذار.", "لا تعتذر يا ستيفن، لم يحدث شيء."],
  layla: ["لماذا تعتذر يا حبيبي؟ هل فعلتَ شيئًا؟", "لا داعي للاعتذار يا روحي."],
  amir: ["لا داعي للاعتذار.", "على ماذا؟"],
  nadine: ["آسف على ماذا؟ ماذا فعلت؟! أخبرني!", "لماذا؟ هل كسرتَ شيئًا من أغراضي؟"]
});
nvLs("r_love", {
  karim: ["وأنا أحبك يا بني، أكثر مما تتصور.", "الله يحفظك يا ستيفن، وأنا أحبك.", "وأنا أحبك يا بني. أنتم أغلى من كل شيء."],
  layla: ["وأنا أحبك يا روحي، أكثر من أي شيء.", "يا حبيبي… وأنا أحبك.", "وأنا أحبك يا ستيفن، الله يحفظك لي."],
  amir: ["وأنا أحبك يا أخي.", "…وأنا أيضًا.", "وأنا أحبك يا ستيفن."],
  nadine: ["وأنا أحبك يا ستيفن! لكن لا تخبر أحدًا!", "أعرف! وأنا أيضًا!", "وأنا أحبك! أنت أفضل أخ… بعد أمير. لا، أنت الأفضل!"]
});
nvLs("r_loveAnnoy", {
  karim: ["…بعد كل ما حدث؟ حسنًا يا بني.", "الكلام سهل يا ستيفن."],
  layla: ["…أعرف يا حبيبي. لكنك أزعجتني اليوم.", "وأنا أحبك… رغم كل شيء."],
  amir: ["…بعد كل ما حدث؟ حسنًا.", "حقًا؟"],
  nadine: ["همم… لن أسامحك بهذه السهولة!", "حقًا؟ لا أصدقك."]
});
nvLs("r_hate", {
  karim: ["لماذا تقول هذا يا بني؟ ماذا فعلتُ لك؟", "هذا الكلام يؤلمني يا ستيفن.", "يا بني… هذا ليس كلامك. ما الذي أغضبك؟"],
  layla: ["ستيفن! لماذا تقول هذا؟ أنا أمك…", "يا حبيبي… هذا الكلام يجرحني.", "ماذا حدث يا ستيفن؟ لماذا تقول هذا؟"],
  amir: ["لماذا تقول هذا يا ستيفن؟ ماذا فعلتُ لك؟", "حسنًا… لن أرد على هذا.", "هذا مؤلم يا ستيفن."],
  nadine: ["ماذا؟! لماذا؟! أنا لم أفعل شيئًا!", "وأنا أيضًا… لا، لا أكرهك. لكنك قاسٍ.", "سأخبر أمي!"]
});
nvLs("r_hateAnnoy", {
  karim: ["سأتجاهل ما قلته يا بني.", "حسنًا… كما تشاء."],
  layla: ["سأدعو لك يا ستيفن، هذا كل ما أستطيع.", "…حسنًا."],
  amir: ["سأتجاهل ما قلته.", "كما تشاء."],
  nadine: ["وأنا أكرهك أيضًا! … لا، لا أعني ذلك.", "اذهب بعيدًا!"]
});
nvLs("r_proud", {
  karim: ["وأنا فخور بك يا بني، ومن مثلك؟", "يا سلام! كلامك يساوي عندي الدنيا يا ستيفن."],
  layla: ["الله يرضى عليك يا حبيبي… كلامك يفرحني.", "وأنا فخورة بك يا ستيفن، دائمًا."],
  amir: ["شكرًا… هذا يعني لي الكثير.", "…شكرًا يا ستيفن."],
  nadine: ["حقًا؟ لماذا؟ أخبرني! هل بسبب رسمتي؟", "أعرف أنني رائعة! شكرًا!"]
});
nvLs("r_miss", {
  karim: ["وأنا اشتقتُ إليك يا بني، العربة طوال اليوم تأخذني منكم.", "وأنا أيضًا يا ستيفن، تعال اجلس معي قليلًا."],
  layla: ["وأنا اشتقتُ إليك يا حبيبي.", "يا روحي… وأنا أيضًا. تعال إلي."],
  amir: ["…وأنا أيضًا. الجامعة تأخذ كل وقتي.", "وأنا أيضًا يا ستيفن."],
  nadine: ["وأنا اشتقتُ إليك! أين كنتَ؟", "حقًا؟ وأنا أيضًا! تعال نلعب!"]
});
nvLs("odd_miss", {
  karim: ["اشتقتَ إليّ؟ كنا معًا قبل قليل يا بني!", "الشوق بعد خمس دقائق؟ ما أرق قلبك يا ستيفن!"],
  layla: ["اشتقتَ إليّ يا حبيبي؟ كنا معًا للتو… وأنا أيضًا على كل حال.", "يا حبيبي، أنا هنا، لم أذهب إلى أي مكان."],
  amir: ["اشتقتَ؟ كنا معًا قبل قليل.", "…لم أذهب إلى أي مكان."],
  nadine: ["اشتقتَ إليّ؟ أنا هنا منذ زمن!", "اشتقتَ إليّ بعد دقيقة؟ أنت غريب!"]
});
nvLs("r_great", {
  karim: ["أنت الرائع يا بني!", "يا سلام! من يمدح أباه يكبر في عينه."],
  layla: ["أنت الأروع يا حبيبي.", "الله يسعدك يا ستيفن."],
  amir: ["شكرًا… أنت أيضًا.", "…شكرًا."],
  nadine: ["أعرف! لكن شكرًا!", "وأنت رائع أيضًا! قليلًا."]
});
// ---- ستيفن يتكلم عن حاله ----
nvLs("r_imsad", {
  karim: ["ما بك يا بني؟ تعال اجلس بجانبي واحكِ لي.", "الحزن ضيف يا بني، يأتي ويرحل. ماذا حدث؟", "لا تحمل همًّا يا ستيفن، أنا هنا. ماذا هناك؟"],
  layla: ["يا حبيبي، ما الذي أحزنك؟ تعال إلي.", "لا تحزن يا روحي، إن الله معنا. ماذا حدث؟", "حبيبي… هل أكلتَ شيئًا؟ تعال نتكلم."],
  amir: ["ما الأمر يا ستيفن؟ هل تريد أن نتمشى قليلًا؟", "إن أردتَ أن تتكلم، أنا هنا.", "ماذا حدث؟"],
  nadine: ["لا تحزن يا ستيفن! هل تريد أن أرسم لك وردة؟", "لماذا؟ من أحزنك؟ سأتكلم معه!", "تعال، سأحكي لك قصة مضحكة."]
});
nvLs("r_sadWhy", {
  karim: ["[y_ok] إن شاء الله تكون بخير يا بني. وإن احتجتني فأنا هنا.", "[y_lonely] الوحدة؟ وأنت في بيت فيه كل هؤلاء؟ تعال اجلس معنا يا بني.", "[y_bad] الأيام السيئة تمضي يا بني. غدًا أفضل إن شاء الله."],
  layla: ["[y_ok] إن شاء الله يا حبيبي. أنا أدعو لك دائمًا.", "[y_lonely] لستَ وحدك يا روحي، نحن كلنا معك. تعال ساعدني في المطبخ ونتكلم.", "[y_bad] يا حبيبي… صلِّ ركعتين وادعُ، والله يفرّجها."],
  amir: ["[y_ok] حسنًا. أنا هنا إن احتجت.", "[y_lonely] …أعرف هذا الشعور. تعال نشاهد فيلمًا وثائقيًا معًا.", "[y_bad] غدًا يوم آخر. نم جيدًا الليلة."],
  nadine: ["[y_ok] حسنًا! لكن ابتسم!", "[y_lonely] وحيد؟ وأنا هنا؟ سأبقى معك إذن!", "[y_bad] أيامي السيئة تنتهي حين أرسم. جرّب!"]
});
nvLs("r_imhappy", {
  karim: ["الحمد لله! السعادة تليق بك يا بني.", "يا سلام! هذا ما أحب أن أسمعه."],
  layla: ["الحمد لله يا حبيبي، دمتَ سعيدًا.", "الله يديم الفرح عليك يا ستيفن."],
  amir: ["جيد. يسعدني ذلك.", "رائع."],
  nadine: ["رائع! وأنا سعيدة أيضًا! لماذا أنت سعيد؟", "حقًا؟ إذن ارقص!"]
});
nvLs("r_imtired", {
  karim: ["ارتح يا بني، الجسد له حق علينا.", "[late] اذهب إلى سريرك يا بني، الليل للنوم.", "تعبان؟ كوب شاي بالنعناع يعيدك شابًا!"],
  layla: ["نم قليلًا يا حبيبي، أو اشرب كوبًا من الشاي.", "[late] اذهب إلى سريرك يا حبيبي، الوقت متأخر.", "هل أكلتَ جيدًا اليوم؟ التعب أحيانًا من الجوع."],
  amir: ["وأنا أيضًا. نم مبكرًا الليلة.", "النوم يحل أغلب المشاكل."],
  nadine: ["أنت متعب دائمًا! تعال نشاهد الرسوم المتحركة، هذا يريح.", "إذن نم! لكن لا تشخر."]
});
nvLs("r_imbored", {
  karim: ["تعال معي إلى العربة يا بني! الملل لا يدخل عربة الفلافل.", "هيا ساعدني في ترتيب البيت إذن!", "الملل؟ في شبابي لم نكن نعرف هذه الكلمة!"],
  layla: ["الملل؟ تعال ساعدني في المطبخ إذن.", "اقرأ شيئًا يا حبيبي، أو صلِّ ركعتين، تجد راحة.", "عندي غسيل يحتاج إلى تعليق، إن كنتَ ملولًا!"],
  amir: ["اقرأ كتابًا. أو شاهد فيلمًا وثائقيًا.", "عندي كتاب عن الفضاء، إن أردت.", "تمشَّ قليلًا. المشي يرتب الأفكار."],
  nadine: ["وأنا أيضًا! لنلعب لعبة الألغاز!", "تعال! سأحكي لك قصة!", "لنرسم معًا! أعطيك ورقة."]
});
nvLs("r_imsick", {
  karim: ["سلامتك يا بني! ارتح، وسأطلب من أمك أن تعد لك شيئًا ساخنًا.", "سلامتك يا ستيفن، أين يؤلمك؟", "سلامتك يا بني، ألف سلامة."],
  layla: ["سلامتك يا حبيبي! أين يؤلمك؟", "سلامتك يا روحي، سأعد لك شايًا بالنعناع والعسل.", "سلامتك! تعال، دعني أتحسس جبينك."],
  amir: ["سلامتك. ارتح واشرب ماءً كثيرًا.", "سلامتك يا ستيفن. هل تحتاج شيئًا؟"],
  nadine: ["سلامتك يا ستيفن! هل أحضر لك بطانية؟", "سلامتك! سأرسم لك وردة لتشفى بسرعة!"]
});
nvLs("r_worry", {
  karim: ["حسنًا يا بني… إن شاء الله خير.", "توكلنا على الله."],
  layla: ["كيف لا أقلق يا حبيبي وأنت ابني؟", "إن شاء الله… لكن قلب الأم لا يهدأ."],
  amir: ["…سأحاول.", "حسنًا."],
  nadine: ["أنا لا أقلق أبدًا! … إلا من العناكب."]
});
nvLs("r_cold", {
  karim: ["[light] البس شيئًا أثقل يا بني، ملابسك خفيفة.", "[cold] نعم، الجو بارد اليوم، {T} درجات.", "[hot] بالبرد؟ الجو حار يا بني! هل أنت محموم؟", "[!cold !hot] الجو معتدل يا ستيفن… ربما أنت متعب."],
  layla: ["[light] ملابسك خفيفة يا حبيبي! البس سترة.", "[cold] نعم يا حبيبي، الجو بارد اليوم. تعال اشرب شايًا ساخنًا.", "[hot] بالبرد؟ في هذا الحر؟ تعال دعني أتحسس جبينك.", "[!cold !hot] الجو ليس باردًا يا حبيبي… هل أنت بخير؟"],
  amir: ["[light] ملابسك خفيفة.", "[cold] الحرارة {T} درجات. طبيعي أن تشعر بالبرد.", "[hot] بالبرد؟ الحرارة {T} درجة.", "[!cold !hot] غريب. الجو معتدل."],
  nadine: ["[light] البس شيئًا! أنت ترتجف!", "[cold] وأنا أيضًا! الجو بارد جدًا!", "[hot] بالبرد؟ أنا أذوب من الحر!", "[!cold !hot] بالبرد؟ لا أشعر بالبرد أبدًا."]
});
nvLs("r_hot", {
  karim: ["[hot] نعم، الحر شديد اليوم، اشرب ماءً كثيرًا يا بني.", "[heavy] اخلع شيئًا من ملابسك يا بني، أنت لابس كثيرًا.", "[cold] بالحر؟ الجو بارد يا بني! هل أنت محموم؟", "[!cold !hot] الجو معتدل يا ستيفن، اشرب ماءً."],
  layla: ["[hot] نعم يا حبيبي، الحر شديد. اشرب ماءً باردًا من الثلاجة.", "[heavy] ملابسك ثقيلة يا حبيبي، اخلع السترة.", "[cold] بالحر؟ الجو بارد! تعال دعني أتحسس جبينك.", "[!cold !hot] اشرب ماءً يا حبيبي."],
  amir: ["[hot] الحرارة {T} درجة. اشرب ماءً.", "[heavy] أنت لابس ملابس كثيرة.", "[cold] بالحر؟ الحرارة {T} درجات.", "[!cold !hot] الجو معتدل."],
  nadine: ["[hot] أنا أيضًا! أريد مثلجات!", "[heavy] اخلع سترتك! أنت لابس كأنك في الشتاء!", "[cold] بالحر؟ أنت غريب! أنا أتجمد!", "[!cold !hot] لا أشعر بالحر."]
});
nvLs("r_thirsty", {
  karim: ["[water] في الثلاجة قنينة ماء باردة يا بني.", "[!water] القنينة فارغة… املأها من الحنفية وضعها في الثلاجة.", "اشرب يا بني، الماء حياة."],
  layla: ["[water] في الثلاجة قنينة ماء باردة يا حبيبي، اشرب.", "[!water] قنينة الماء فارغة يا حبيبي… املأها من الحنفية.", "اشرب يا حبيبي، الكؤوس في الخزانة."],
  amir: ["[water] قنينة الماء في الثلاجة.", "[!water] القنينة فارغة. الحنفية في المطبخ.", "اشرب ماءً."],
  nadine: ["[water] في الثلاجة ماء بارد! أحضر لي كأسًا أيضًا!", "[!water] القنينة فارغة! أحدهم شربها كلها!", "اشرب! أنا شربتُ ثلاثة كؤوس اليوم."]
});

// ---------------------------------------------------------------------
// 31) أجوبة الأسئلة: الحال، ماذا تفعل، النوم، الجوع، التعب، الأفكار، العمل والدراسة، الخطط
// ---------------------------------------------------------------------
nvLs("r_how", {
  karim: ["[annoy] بخير.", "[sick] أشعر بألم قليل، لكن الحمد لله على كل حال.", "[tired] متعب يا بني، العربة أخذت مني اليوم كله. والحمد لله.", "[hungry] جائع! متى الأكل يا أم أمير؟", "[stress] الحمد لله… بعض الهموم، لكن الله كريم.", "[puz] بخير… لكن شيئًا في الحي يحيرني.", "[happy] بخير والحمد لله! يوم مبارك.", "بخير والحمد لله، وأنت يا بني؟", "الحمد لله، نعمة وعافية.", "[rain] بخير، والمطر خير وبركة."],
  layla: ["[annoy] بخير.", "[sick] متعبة قليلًا، لا تقلق.", "[tired] متعبة يا حبيبي، لكن الحمد لله.", "[hungry] لم آكل بعد، كنتُ مشغولة.", "[stress] قلقة قليلًا… عليكم كلكم. لكن الحمد لله.", "[puz] بخير… لكن هناك أشياء غريبة في الحي.", "[happy] بخير والحمد لله، يوم جميل.", "بخير يا حبيبي، الحمد لله. وأنت؟", "الحمد لله على كل حال. هل أكلتَ؟"],
  amir: ["[annoy] بخير.", "[sick] لستُ على ما يرام.", "[tired] متعب. لم أنم جيدًا.", "[hungry] جائع قليلًا، لم آكل منذ مدة.", "[stress] مضغوط بالدراسة، لكنني بخير.", "[puz] بخير… لكن شيئًا ما يحيرني في هذا الحي.", "[happy] بخير، الحمد لله. وأنت؟", "بخير. وأنت؟", "لا بأس."],
  nadine: ["[annoy] بخير… ماذا تريد؟", "[sick] بطني يؤلمني قليلًا.", "[tired] نعسانة جدًا!", "[hungry] جائعة! جائعة جدًا!", "[stress] متوترة… عندي اختبار.", "[puz] بخير، لكن تعرف ماذا؟ رأيتُ شيئًا غريبًا!", "[happy] رائعة! أنا في أفضل حال!", "بخير! وأنت؟", "بخير، لكنني ملولة قليلًا."]
});
nvLs("r_howday", {
  karim: ["[happy] كان يومًا مباركًا والحمد لله.", "[tired] كان يومًا متعبًا يا بني.", "كان يومًا عاديًا، والحمد لله على كل حال.", "[rain] يوم ممطر، والزبائن قليلون، لكن الحمد لله."],
  layla: ["[happy] كان يومًا جميلًا والحمد لله.", "[tired] كان يومًا متعبًا يا حبيبي.", "كان يومًا عاديًا، كالعادة بين المطبخ والخياطة.", "الحمد لله، يوم هادئ."],
  amir: ["[happy] كان يومًا جيدًا.", "[tired] كان يومًا متعبًا.", "كان يومًا عاديًا.", "مر اليوم. هذا كل شيء."],
  nadine: ["[happy] كان يومًا رائعًا!", "[tired] كان يومًا طويييلًا!", "كان يومًا عاديًا… لكن اسمع!", "[sdone] المدرسة كانت… مدرسة."]
});
nvLs("r_howdayEarly", {
  karim: ["بدأ يومي للتو يا بني، اسألني في المساء!"],
  layla: ["اليوم في أوله يا حبيبي، الله يجعله يومًا طيبًا."],
  amir: ["بدأ يومي للتو."],
  nadine: ["بدأ للتو! لم يحدث شيء بعد!"]
});
nvLs("r_howdayAsk", {
  karim: ["وأنت يا بني، كيف كان يومك؟"], layla: ["وأنت يا حبيبي، كيف كان يومك؟"], amir: ["وأنت؟"], nadine: ["وأنت؟ كيف كان يومك؟"]
});
nvLs("r_howdayAns", {
  karim: ["[y_yes] الحمد لله! هذا ما أحب أن أسمعه.", "[y_no] لا بأس يا بني، غدًا أفضل بإذن الله.", "[y_idk] بعض الأيام تمضي هكذا يا بني."],
  layla: ["[y_yes] الحمد لله يا حبيبي، يسعدني ذلك.", "[y_no] يا حبيبي… تعال، سأعد لك شيئًا تحبه.", "[y_idk] لا بأس يا روحي."],
  amir: ["[y_yes] جيد. يسعدني ذلك.", "[y_no] أوه… أتمنى أن يكون الغد أفضل.", "[y_idk] لا بأس، بعض الأيام تمضي هكذا."],
  nadine: ["[y_yes] رائع! وأنا أيضًا!", "[y_no] أوه… هل تريد أن أحكي لك شيئًا مضحكًا؟", "[y_idk] لا تعرف؟ كيف لا تعرف؟"]
});
nvLs("r_slept", {
  karim: ["[y_good] الحمد لله، نمتُ كالطفل.", "[y_bad] لم أنم جيدًا يا بني، فكرتُ في العربة طوال الليل.", "[y_fajr] نمتُ، وقمتُ للفجر، ثم نمتُ ثانية والحمد لله."],
  layla: ["[y_good] الحمد لله، نمتُ جيدًا.", "[y_bad] لم أنم جيدًا يا حبيبي، كنتُ قلقة.", "[y_fajr] قمتُ للفجر، ثم رجعتُ إلى النوم قليلًا. الحمد لله."],
  amir: ["[y_good] نعم، نمتُ جيدًا.", "[y_bad] لا. سهرتُ أكثر مما يجب.", "[y_alarm] المنبه أزعجني في الليل.", "[y_fajr] نمتُ… ثم استيقظتُ مبكرًا."],
  nadine: ["[y_good] نمتُ كالأميرة!", "[y_bad] لا! حلمتُ بعنكبوت ضخم!", "[y_dark] استيقظتُ في الظلام… وخفتُ قليلًا.", "[y_fajr] نمتُ جيدًا!"]
});
nvLs("r_sleptAsk", {
  karim: ["وأنت يا بني، كيف نمت؟"], layla: ["وأنت يا حبيبي؟ هل نمتَ جيدًا؟"], amir: ["وأنت؟"], nadine: ["وأنت؟ هل حلمتَ بشيء؟"]
});
nvLs("r_hungryQ", {
  karim: ["[y_yes] جائع جدًا يا بني! متى الأكل؟", "[y_no] لا، الحمد لله، أكلتُ.", "[y_meal] سننتظر {m}، لم يبقَ له إلا قليل."],
  layla: ["[y_yes] قليلًا… سآكل بعد أن أنتهي.", "[y_no] لا يا حبيبي، أكلتُ. وأنت؟ هل أنت جائع؟", "[y_meal] {m} قريب، اصبر قليلًا."],
  amir: ["[y_yes] نعم، جائع.", "[y_no] لا، أكلتُ.", "[y_meal] سأنتظر {m}."],
  nadine: ["[y_yes] نعم! جائعة جدًا!", "[y_no] لا! بطني ممتلئة!", "[y_meal] متى {m}؟ متى؟"]
});
nvLs("r_tiredQ", {
  karim: ["[y_yes] نعم يا بني، تعبتُ اليوم. الحمد لله.", "[y_no] لا، ما زال في العظم قوة!", "[y_sleepy] النعاس يغلبني يا بني."],
  layla: ["[y_yes] قليلًا يا حبيبي.", "[y_no] لا، أنا بخير.", "[y_sleepy] نعسانة… سأنام بعد قليل."],
  amir: ["[y_yes] نعم.", "[y_no] لا.", "[y_sleepy] نعسان جدًا."],
  nadine: ["[y_yes] نعم! جدًا!", "[y_no] لا! أنا مليئة بالطاقة!", "[y_sleepy] عيناي تغلقان وحدهما…"]
});
// ماذا تفعل الآن؟ (لكل عمل جمل بصوت كل شخصية)
nvLs("do_sleep", { karim: ["كنتُ نائمًا يا بني."], layla: ["كنتُ سأنام يا حبيبي."], amir: ["كنتُ سأنام."], nadine: ["كنتُ نائمة!"] });
nvLs("do_bedprep", { karim: ["أستعد للنوم يا بني."], layla: ["أستعد للنوم يا حبيبي."], amir: ["أستعد للنوم."], nadine: ["أستعد للنوم… لكنني لستُ نعسانة!"] });
nvLs("do_wake", { karim: ["استيقظتُ للتو."], layla: ["استيقظتُ للتو يا حبيبي."], amir: ["استيقظتُ للتو."], nadine: ["استيقظتُ… للتو… ممم."] });
nvLs("do_fajrw", { karim: ["قمتُ لصلاة الفجر."], layla: ["قمتُ للفجر يا حبيبي."], amir: ["قمتُ للصلاة."], nadine: ["أمي أيقظتني للفجر."] });
nvLs("do_toilet", { all: ["أنا في الحمام، سأخرج بعد قليل!"] });
nvLs("do_shower", { karim: ["أستحم يا بني، سأخرج بعد قليل."], layla: ["أستحم يا حبيبي."], amir: ["أستحم."], nadine: ["أستحم! لا تدخل!"] });
nvLs("do_nightbath", { amir: ["أنا في الحمام."] });
nvLs("do_wash", { layla: ["أغسل الملابس يا حبيبي. هل عندك شيء متسخ؟ ضعه في السلة.", "[rain] أغسل الملابس، لكن لا أدري أين سأنشرها في هذا المطر.", "أغسل الغسيل، اليوم يوم الغسيل."], all: ["أشغّل الغسالة."] });
nvLs("do_hang", { layla: ["أنشر الغسيل على الحبل.", "أعلّق الغسيل ليجف.", "[sun] أنشر الغسيل، الشمس اليوم رائعة."], all: ["أنشر الغسيل."] });
nvLs("do_fold", { layla: ["أطوي الملابس النظيفة وأرتبها في الخزائن.", "أرتب الملابس النظيفة."], all: ["أطوي الملابس."] });
nvLs("do_bfprep", { layla: ["أجهّز الفطور يا حبيبي، اجلس، سيكون جاهزًا بعد قليل.", "الفطور! خبز وجبن وحليب… تعال بعد دقائق.", "أحضّر الفطور."], karim: ["أجهّز الفطور يا بني!"], all: ["أجهّز الفطور."] });
nvLs("do_cook", { layla: ["أطبخ {d}.", "أطبخ يا حبيبي، اليوم عندنا {d}.", "أطبخ… هل تشم رائحة الكمون؟"], karim: ["أطبخ! لا تخبر أمك أنني لا أعرف ما أفعله!"], all: ["أطبخ."] });
nvLs("do_dinprep", { layla: ["أجهّز العشاء.", "أحضّر العشاء يا حبيبي، شيء خفيف."], all: ["أجهّز العشاء."] });
nvLs("do_meal", { karim: ["آكل يا بني، تعال كُل معنا!"], layla: ["نأكل يا حبيبي، اجلس معنا."], amir: ["آكل."], nadine: ["آكل! لا تتكلم معي، أنا مشغولة جدًا!"] });
nvLs("do_clear", { layla: ["أرفع الصحون عن الطاولة.", "أنظف الطاولة وأغسل الصحون."], all: ["أرفع الصحون."] });
nvLs("do_tea", { layla: ["أحضّر الشاي.", "[mt] أحضّر شايًا بالنعناع لأبيك."], karim: ["أحضّر الشاي بالنعناع! أحسن شاي في ثورنفيلد."], all: ["أحضّر الشاي."] });
nvLs("do_note", { all: ["أكتب ما نفد على ورقة الثلاجة."], layla: ["أكتب قائمة المشتريات."] });
nvLs("do_shop", { layla: ["أتسوق من سلة الجيران.", "أشتري ما في القائمة."], all: ["أتسوق."] });
nvLs("do_cart", { karim: ["أعمل في عربة الفلافل يا بني!", "أقلي الفلافل، هل تريد سندويشة؟", "[rain] أعمل تحت المظلة، المطر لا يمنع الرزق.", "[cold] أعمل، والزيت الساخن يدفئني في هذا البرد!"] });
nvLs("do_quran", { karim: ["أقرأ القرآن يا بني.", "أقرأ وردي من القرآن."], layla: ["أقرأ القرآن يا حبيبي."] });
nvLs("do_quranL", { layla: ["أقرأ وردي من القرآن بعد الفجر."] });
nvLs("do_tv", { karim: ["أشاهد الأخبار.", "أشاهد التلفاز قليلًا."], layla: ["أشاهد التلفاز قليلًا."], amir: ["أشاهد فيلمًا وثائقيًا."], nadine: ["أشاهد الرسوم المتحركة! اجلس معي!", "أشاهد التلفاز! لا تغيّر القناة!"] });
nvLs("do_sew", { layla: ["أخيط ثوبًا.", "أرقّع قميصًا.", "أخيط يا حبيبي، هل عندك شيء ممزق؟"] });
nvLs("do_vanity", { layla: ["أرتب نفسي.", "أسرّح شعري."], nadine: ["أسرّح شعري!"] });
nvLs("do_water", { layla: ["أسقي النباتات.", "أسقي الزرع، العطش يقتل الورد."], all: ["أسقي النباتات."] });
nvLs("do_hw", { nadine: ["أحل واجباتي.", "واجبات… واجبات… واجبات.", "أحل مسائل الرياضيات، هل تساعدني؟"] });
nvLs("do_draw", { nadine: ["أرسم وردة!", "أرسم! انظر!", "أرسم شيئًا جميلًا، سأريك حين أنتهي."] });
nvLs("do_letters", { nadine: ["لا شيء! لا شيء أبدًا!", "أكتب… شيئًا. لا تسأل.", "هذا سر!"] });
nvLs("do_study", { amir: ["[late] أشاهد فيلمًا وثائقيًا.", "أدرس. عندي واجبات كثيرة.", "أراجع دروسي.", "أحل مسائل للجامعة."] });
nvLs("do_bridge", { amir: ["أتمشى قليلًا عند الجسر الحديدي.", "أتمشى. الليل هادئ هنا."] });
nvLs("do_dress", { karim: ["أبدّل ملابسي يا بني."], layla: ["أبدّل ملابسي."], amir: ["أبدّل ملابسي."], nadine: ["أبدّل ملابسي! اخرج!"] });
nvLs("do_pray", { karim: ["أصلي يا بني."], layla: ["أصلي يا حبيبي."], amir: ["أصلي."], nadine: ["أصلي."] });
nvLs("do_jama", { karim: ["نصلي جماعة يا بني، تعال صلِّ معنا."], all: ["نصلي جماعة، تعال."] });
nvLs("do_imam", { karim: ["أؤم الصلاة يا بني، توضأ وتعال."] });
nvLs("do_away", { all: ["خارج البيت."] });
nvLs("do_back", { karim: ["عدتُ للتو."], layla: ["عدتُ للتو يا حبيبي."], amir: ["عائد للتو من كاليدور."], nadine: ["عدتُ من المدرسة!"] });
nvLs("do_follow", { all: ["أتبعك، كما طلبت."] });
nvLs("do_hold", { all: ["أنتظر هنا، كما طلبت."] });
nvLs("do_sit", { all: ["جالس{|ة} كما طلبت."] });
nvLs("do_lie", { all: ["متمدد{|ة} قليلًا."] });
nvLs("do_out", { all: ["خرجتُ كما طلبت."] });
nvLs("do_nap", { karim: ["أغفو قليلًا يا بني، قيلولة قصيرة."], layla: ["أرتاح قليلًا."], all: ["أرتاح."] });
nvLs("do_sitlv", { karim: ["أجلس قليلًا أرتاح."], layla: ["أرتاح قليلًا في غرفة المعيشة."], all: ["أجلس قليلًا."] });
nvLs("do_nei", { karim: ["ذاهب إلى عشاء الجيران! تعال معنا."], all: ["ذاهب{|ة} إلى عشاء الجيران."] });
nvLs("do_drink", { all: ["أشرب ماءً."] });
nvLs("do_snack", { all: ["آكل لقمة."], nadine: ["آكل شيئًا صغيرًا… لا تخبر أمي."] });
nvLs("do_alarmOff", { layla: ["أسكت المنبه."] });
nvLs("do_idle", { karim: ["لا شيء يا بني، أرتاح قليلًا.", "أفكر في الدنيا يا بني."], layla: ["لا شيء يا حبيبي، أرتاح دقيقة.", "أفكر ماذا أطبخ غدًا."], amir: ["لا شيء مهم.", "أفكر."], nadine: ["لا شيء! أنا ملولة!", "أفكر في قصة جديدة."] });
nvLs("do_walk", { all: ["ذاهب{|ة} إلى {pl}."] });
// بماذا تفكر؟
nvLs("r_think", {
  karim: ["[stress] أفكر في الرزق يا بني. لكن الله لا ينسى أحدًا.", "أفكر في العربة، هل أزيد الفلافل غدًا أم لا.", "أفكر فيكم يا بني، فيكم كلكم.", "[wi] أفكر في الشتاء والزيت والمصاريف… والحمد لله على كل حال.", "أفكر في كأس شاي بالنعناع… هذا كل ما في رأسي الآن!", "[puz] أفكر في الجيران… هناك من لا يتحرك منذ مدة، وهذا يقلقني.", "أفكر في أيام شبابي يا بني."],
  layla: ["[stress] أفكر فيكم… في أمير وسهره، في نادين ودراستها، وفيك يا حبيبي.", "أفكر ماذا أطبخ غدًا.", "أفكر في الثوب الذي أخيطه.", "أفكر فيك يا ستيفن… في صلاتك. أدعو لك دائمًا.", "[puz] أفكر في أشياء غريبة رأيتها في الحي.", "أفكر في البقلاوة… لم أصنعها منذ مدة.", "أفكر في إيلينا، لم أرها منذ أيام."],
  amir: ["في الدراسة.", "في أشياء… لا يهم.", "[puz] في هذا الحي. بعض الناس لا يتحركون. أليس هذا غريبًا؟", "في فيلم وثائقي شاهدته عن المجرات.", "في أسئلة كبيرة… ليس الآن.", "في مشروع الجامعة.", "في كأس شاي مع أنسلم."],
  nadine: ["في قصة جديدة! عن أميرة لا تخاف من الظلام.", "في ليا! غدًا سنتبادل الرسومات.", "في المثلجات.", "[puz] في الجيران الغريبين! أحدهم واقف منذ ساعات!", "في رسمة جديدة… وردة زرقاء.", "في المدرسة… لا أريد أن أفكر فيها.", "في العناكب. لا! لا أريد أن أفكر فيها!"]
});
// العمل والدراسة
nvLs("r_work", {
  karim: ["[y_sold] الحمد لله، بعتُ اليوم بـ{x} دولار.", "[y_nocart] لم أفتح العربة اليوم يا بني.", "[y_now] العمل ماشٍ والحمد لله، الزبائن يحبون الفلافل الساخنة.", "[rain] المطر يقلل الزبائن، لكن الرزق على الله.", "العمل بخير، الحمد لله. الفلافل لا تخذل صاحبها."],
  layla: ["الخياطة بخير، عندي ثوب يكاد يكتمل.", "البيت عمل لا ينتهي يا حبيبي، لكن الحمد لله.", "[y_wash] اليوم يوم الغسيل، الحمد لله أنهيتُ نصفه.", "أعمل في البيت والخياطة، وأنتم أهم عملي."],
  amir: ["[sch] الجامعة متعبة. عندي مشروع كبير.", "[!sch] لا جامعة اليوم، لكن عندي مراجعة.", "الدراسة بخير… أظن.", "عندنا اختبار قريب في الفيزياء.", "المكتبة كانت هادئة اليوم. أحب ذلك."],
  nadine: ["[sdone] المدرسة؟ كانت مملة… إلا حصة الرسم.", "[!sch] لا مدرسة اليوم! يا سلام!", "ثانوية الصفصاف كبيرة، وأنا أحب صفي.", "المعلمة مدحت رسمتي اليوم!", "عندنا واجب كثير في الرياضيات."]
});
nvLs("r_hw", {
  karim: ["واجباتي؟ العربة، والصلاة، وأنتم!", "لا واجبات عندي يا بني، إلا أن أراك تصلي."],
  layla: ["واجباتي؟ الطبخ والغسيل والخياطة، كل يوم!", "عندي البيت كله يا حبيبي."],
  amir: ["[y_done] أنهيتُ مراجعتي اليوم، الحمد لله.", "[y_eve] نعم، عندي مراجعة في {x}، سأدرسها على مكتبي هذا المساء.", "[y_now] نعم، مراجعة في {x}. يجب أن أبدأ بها الآن."],
  nadine: ["[y_done] أنهيتُ كل واجباتي! أنا بطلة!", "[y_later] عندي واجب في الرياضيات، سأحله بعد الظهر.", "[y_now] عندي واجبات… الكثير منها. هل تساعدني؟", "[wkend] لا واجبات في العطلة! … تقريبًا."]
});
// خطط اليوم والغد ({x} قائمة من جدوله الحقيقي)
nvLs("r_plans", {
  karim: ["اليوم إن شاء الله {x}.", "[y_none] لم يبقَ في يومي شيء يا بني، إلا الراحة.", "خطتي يا بني: {x}. وما يكتبه الله."],
  layla: ["اليوم {x}.", "[y_none] لم يبقَ إلا القليل… سأرتاح إن شاء الله.", "عندي اليوم {x}، يا حبيبي."],
  amir: ["{x}.", "[y_none] لا شيء آخر اليوم.", "سأفعل هذا: {x}."],
  nadine: ["اليوم {x}!", "[y_none] لا شيء! أنا حرة!", "سأفعل أشياء كثيرة: {x}!"]
});
nvLs("r_tomorrow", {
  karim: ["غدًا إن شاء الله {x}.", "غدًا {day2}… {x}."],
  layla: ["غدًا إن شاء الله {x}.", "غدًا يا حبيبي {x}."],
  amir: ["غدًا {x}.", "غدًا {day2}: {x}."],
  nadine: ["غدًا {x}!", "غدًا {day2}! {x}!"]
});
// ما يحبه وما يكرهه، والأصدقاء، والأماني
nvLs("r_like", {
  karim: ["أحب فلافلي بالسمسم، وعربتي ومظلتها، وشاي النعناع.", "أحب أن أسمع أولادي يقرؤون القرآن، هذا أجمل صوت في الدنيا.", "أحب أن أطعم الناس يا بني، وأحب النكت!", "أحب الجمعة، حين أوزع الفلافل مجانًا في دار الجيران.", "أحب أمك، وأحبكم. وأحب الشاي بالنعناع، لا تنسَ الشاي!"],
  layla: ["أحب الخياطة بالخيط الذهبي، والأقمشة الجميلة.", "أحب البقلاوة بالفستق… حلوى العيد.", "أحب التوابل، رائحة الكمون والهيل تفرحني.", "أحب صلاة الفجر، هدوؤها لا يشبهه شيء.", "أحب أن أوزع الحلوى على الجيران.", "أحب أن أراكم مجتمعين على الطاولة."],
  amir: ["المكتبة في كاليدور. والحاسوب. والأفلام الوثائقية.", "المشي ليلًا على الجسر الحديدي.", "شرب الشاي مع أنسلم.", "أن أعلّمك شيئًا جديدًا. هذا يفرحني أكثر مما تظن.", "البيانو… أحيانًا. نادرًا."],
  nadine: ["القصص الخيالية! والرسم! وليا!", "أحب رسم الزهور على غلاف دفتري.", "شطائر الفلافل من أبي! لا أحد يصنعها مثله.", "أحب دفتري… لا، لا شيء. أحب الرسم!", "أحب حين يحكي لي أبي نكتة."]
});
nvLs("r_dislike", {
  karim: ["الشتاء الطويل يا بني، وقلة الزبائن.", "الأسعار! كل يوم ترتفع.", "لا أحب من يماطل في الدفع.", "ولا أحب أن يتجاهلني أولادي حين أكلمهم."],
  layla: ["الإسراف يا حبيبي، لا أحب أن يُرمى الطعام.", "الخلاف بين الجيران.", "سوء الفهم… كثير من المشاكل تبدأ بكلمة لم تُفهم.", "برد الشتاء عليكم يا أولادي.", "أن تؤخروا الصلاة."],
  amir: ["أن يصنفني الناس.", "الأجوبة السهلة على الأسئلة الصعبة.", "أن يلمس أحد أغراضي على المكتب.", "أن أخذل أبي وأمي."],
  nadine: ["الظلام الكثيف! والعناكب! العناكب أكثر!", "الجدال… حين يتجادل الناس أشعر بالضيق.", "الأحكام المسبقة، أن يحكم أحد على أحد قبل أن يعرفه.", "لا أحب حين يسخر أحد من رسوماتي."]
});
nvLs("r_friend", {
  karim: ["أوليفر هيل صديقي الحميم، رجل طيب.", "عندي معارف طيبون في الحي، برنارد وديميتري صاحب سلة الجيران.", "أوليفر؟ أخ لم تلده أمي."],
  layla: ["إيلينا أعز صديقاتي، تعمل على الصندوق في سلة الجيران.", "إيلينا وأيكو… أقرب الناس إلى قلبي بعدكم.", "فونمي جارة طيبة."],
  amir: ["أنسلم. نشرب الشاي ونتكلم كثيرًا.", "أنسلم وباو.", "أنسلم يفهمني أكثر من غيره."],
  nadine: ["ليا! صديقتي المفضلة في كل العالم! معي في الصف الثامن.", "ليا. نضحك كثيرًا في الاستراحة.", "ليا… وبيب أيضًا، قليلًا."]
});
nvLs("r_wish", {
  karim: ["أن أعلّمكم كلكم وأراكم ناجحين، لهذا أعمل ليلًا ونهارًا.", "أن تكبر العربة يومًا وتصير مطعمًا صغيرًا!", "أن أراك تصلي معنا كل يوم يا بني."],
  layla: ["أن يحفظكم الله لي.", "أن أراك قريبًا من الصلاة يا حبيبي.", "أن أفرح بأمير عريسًا! … لا تخبره أنني قلت هذا."],
  amir: ["أن أثبت نفسي في الجامعة.", "أن أتخرج… وألا أخذل أحدًا.", "أن أفهم. أشياء كثيرة."],
  nadine: ["أن أصير رسامة!", "أن تصير قصصي كتابًا حقيقيًا!", "أن تختفي كل العناكب من العالم!"]
});
// النكت والقصص
nvLs("r_joke", {
  karim: ["سألني زبون: لماذا فلافلك مدورة؟ قلتُ: حتى لا يجد فيها أحد زاوية يعترض عليها!", "قال الطالب لأستاذه: هل يعاقَب أحد على شيء لم يفعله؟ قال: لا. قال: الحمد لله، لم أحل الواجب!", "سألني زبون: هل الفلافل طازجة؟ قلتُ: طازجة حتى إنها تقول لك صباح الخير!", "قال جحا لابنه: لماذا تضع الساعة في الماء؟ قال: لأنها ساعة غطس!", "قال رجل لصديقه: زوجتي تطبخ أطيب من أي مطعم. قال: كيف عرفت؟ قال: لأنها لا تأخذ مني مالًا… بل تأخذ راتبي كله!"],
  layla: ["النكت عند أبيك يا حبيبي، أنا عندي الطبخ!", "قالت الملعقة للشوكة: أنتِ دائمًا تطعنين في الكلام!", "سأل الطفل أمه: لماذا البحر مالح؟ قالت: لأن السمك يبكي من رائحة الطبخ!"],
  amir: ["أعرف نكتة عن الكيمياء، لكنني أخشى ألا تتفاعل معها.", "قال الضوء للظلام: سأسبقك دائمًا. قال الظلام: لكنني أكون هنا قبل أن تصل.", "…النكت عند أبي، لا عندي."],
  nadine: ["لماذا أخذ الطالب سلّمًا إلى المدرسة؟ لأنه يريد أن ينتقل إلى المرحلة العليا!", "ماذا قال الصفر للثمانية؟ حزامك جميل!", "ما الذي يقرأ الكتاب كله ولا يفهم كلمة؟ فاصل الكتاب!", "لماذا ذهبت الطماطم إلى الطبيب؟ لأنها احمرّت من الخجل!"]
});
nvLs("r_story", {
  karim: ["كان يا ما كان، رجل يبيع الفلافل في قرية صغيرة، يعطي الفقراء بلا ثمن. فكثر رزقه حتى عجب الناس. فسألوه: كيف؟ قال: ما نقص مال من صدقة.", "يحكى أن رجلًا زرع شجرة زيتون وهو شيخ كبير، فسألوه: لماذا تزرع وأنت لن تأكل منها؟ قال: زرعوا فأكلنا، ونزرع فيأكلون.", "في شبابي يا بني، أحرقتُ أول قدر فلافل في حياتي، فضحكت أمي وقالت: من لا يحرق لا يتعلم."],
  layla: ["يحكى أن نملة جمعت طعامها في الصيف، والجرادة تغني. فلما جاء الشتاء… تعرف بقية القصة يا حبيبي.", "كانت جدتي تقول: البيت الذي فيه صلاة لا تسكنه الوحشة.", "حين كنتُ صغيرة، خطتُ أول ثوب لدميتي، فكان كيسًا بثلاث فتحات! وكانت أمي فخورة بي."],
  amir: ["في الفضاء نجم اسمه منكب الجوزاء، أكبر من شمسنا بمئات المرات. قد ينفجر يومًا، وقد يكون انفجر فعلًا ولم يصلنا ضوؤه بعد.", "الأخطبوط له ثلاثة قلوب، ودمه أزرق.", "النحل يرقص ليخبر بعضه أين الزهور."],
  nadine: ["كان يا ما كان، أميرة تخاف الظلام، فصنعت قمرًا صغيرًا من ورق، وعلّقته في غرفتها… وفي الليل، صار القمر حقيقيًا!", "كان هناك عنكبوت حزين لأن الناس يخافون منه، فقرر أن يصير فراشة. لكنه لم يعرف كيف! … لم أنهِ القصة بعد.", "في المدرسة، قالت ليا إن في القبو شبحًا، فنزلنا ووجدنا… قطة! قطة سوداء!"]
});
nvLs("r_storyMore", { all: ["…هل تريد أن تسمع قصة أخرى؟"], nadine: ["هل تريد قصة أخرى؟ عندي الكثير!"] });
// الألغاز (نادين): لغز بثلاثة أجوبة خضراء
var NV_RIDDLES = [
  ["ما الشيء الذي كلما أخذتَ منه كبر؟", "الحفرة", ["الحفرة", "الرغيف", "البحر"]],
  ["ما الشيء الذي له أسنان ولا يعض؟", "المشط", ["المشط", "الكتاب", "القط"]],
  ["ما الشيء الذي يكتب ولا يقرأ؟", "القلم", ["القلم", "المعلم", "الورقة"]],
  ["ما الشيء الذي يمشي بلا رجلين ويبكي بلا عينين؟", "السحاب", ["السحاب", "الساعة", "النهر"]],
  ["ما الشيء الذي له عين ولا يرى؟", "الإبرة", ["الإبرة", "النافذة", "الباب"]],
  ["ما الشيء الذي كلما زاد نقص؟", "العمر", ["العمر", "المال", "الماء"]],
  ["ما الشيء الذي يتكلم كل لغات العالم؟", "الصدى", ["الصدى", "المترجم", "الكتاب"]],
  ["ما الشيء الذي إذا لمسته صاح؟", "الجرس", ["الجرس", "الهاتف", "القط"]],
  ["ما الشيء الذي يرفع أثقالًا ولا يستطيع رفع مسمار؟", "البحر", ["البحر", "الرافعة", "الريح"]],
  ["ما الشيء الذي تراه في الليل ثلاث مرات وفي النهار مرة واحدة؟", "حرف اللام", ["حرف اللام", "القمر", "النجمة"]],
  ["ما الشيء الذي له رقبة وليس له رأس؟", "الزجاجة", ["الزجاجة", "القميص", "الشجرة"]],
  ["ما الشيء الذي يقرصك ولا تراه؟", "الجوع", ["الجوع", "النملة", "البرد"]],
  ["ما الشيء الذي يدخل الماء ولا يبتل؟", "الضوء", ["الضوء", "السمكة", "الحجر"]],
  ["بيت بلا أبواب ولا نوافذ، ما هو؟", "بيت الشعر", ["بيت الشعر", "بيت النمل", "الكهف"]]
];
nvLs("r_riddleAsk", { nadine: ["لغز! {x}", "حسنًا، اسمع جيدًا: {x}", "هذا صعب! {x}"], karim: ["لغز يا بني: {x}"], amir: ["{x}"], layla: ["لغز من أيام جدتي: {x}"] });
nvLs("r_riddleOk", { nadine: ["صحيح! أنت ذكي يا ستيفن!", "نعم! كيف عرفت؟ هل أخبرتك ليا؟", "صح! صح!"], karim: ["أحسنت يا بني! ذكي مثل أبيك!"], amir: ["صحيح."], layla: ["أحسنت يا حبيبي!"] });
nvLs("r_riddleNo", { nadine: ["خطأ! الجواب: {x}!", "لا لا لا! إنه {x}!", "خطأ! … {x}. سهل جدًا!"], karim: ["لا يا بني، الجواب {x}!"], amir: ["لا. {x}."], layla: ["لا يا حبيبي، الجواب {x}."] });

// ---------------------------------------------------------------------
// 32) أجوبة العائلة والطعام والبيت والطقس والصلاة والأوامر
//     {r}: كيف يذكر المتكلمُ الشخصَ لستيفن (كريم يقول «أمك»، وليلى تقول «أبوك»، والأولاد يقولون «أبي» و«أمي»)
// ---------------------------------------------------------------------
NV_DEFS["كريم نجيم"].ref = { "ليلى نجيم": "أمك" };
NV_DEFS["ليلى نجيم"].ref = { "كريم نجيم": "أبوك" };
NV_FILL.r = function (S, c) { return (S && S.P.ref && S.P.ref[c.o]) || nvKin(S, c.o || NV_ST); };
nvLs("r_where", {
  all: ["[y_self] أنا هنا!", "[y_st] أنت هنا يا ستيفن… أمامي!",
    "[y_see] {r} في {pl}.", "[y_seen] رأيتُ {r} في {pl} قبل {x}.", "[y_uni] {r} في الجامعة بكاليدور، {يعود/تعود} مساءً.", "[y_school] {r} في المدرسة، {يعود/تعود} قبل الظهر.",
    "[y_shop] {r} في سلة الجيران {يتسوق/تتسوق}.", "[y_nei] {r} في دار الجيران.", "[y_out] {r} خارج البيت.", "[y_cart] {r} عند عربة الفلافل أمام الباب.",
    "[y_sleep] {r} {نائم/نائمة} الآن.", "[y_bath] {r} في الحمام.", "[y_unk] لا أعرف… لم {أره/أرها} منذ مدة."],
  karim: ["[y_self] أنا هنا يا بني! هل كبرتُ حتى صرتَ لا تراني؟", "[y_see] {r} هناك، في {pl}.", "[y_unk] والله لا أعرف يا بني، اسأل أمك، هي تعرف كل شيء."],
  layla: ["[y_self] أنا هنا يا حبيبي!", "[y_see] {r} في {pl} يا حبيبي.", "[y_unk] لا أعرف يا حبيبي… {نادِه/نادِها}."],
  amir: ["[y_self] …أنا هنا.", "[y_see] في {pl}."],
  nadine: ["[y_self] أنا هنا! أمامك! هل أنا خفية؟", "[y_see] {r} في {pl}! تعال أريك!", "[y_unk] لا أعرف! ربما {اختفى/اختفت}!"]
});
nvLs("r_whoHome", {
  karim: ["في البيت الآن: {x}.", "[y_none] لا أحد غيري وغيرك يا بني."],
  layla: ["في البيت الآن يا حبيبي: {x}.", "[y_none] أنا وأنت فقط يا حبيبي."],
  amir: ["{x}.", "[y_none] أنا وأنت فقط."],
  nadine: ["في البيت: {x}!", "[y_none] أنا وأنت فقط! البيت هادئ."]
});
// ---- الطعام والبيت ----
nvLs("r_menu", {
  layla: ["[y_cooking] أطبخ {d} يا حبيبي، والأكل يجهز بعد قليل.", "[y_plan] أفكر أن أطبخ {d} اليوم إن شاء الله.", "[y_ready] الأكل جاهز على الطاولة! طبختُ لكم {d}.", "[y_eaten] أكلنا {d} اليوم، وبقي قليل إن أردت.", "[y_none] لا أدري يا حبيبي… المطبخ ينقصه أشياء كثيرة، يجب أن أتسوق أولًا.", "[y_bf] للفطور خبز وجبن وحليب، كالعادة.", "[y_fri] الليلة نتعشى في دار الجيران، أبوك يوزع الفلافل هناك."],
  karim: ["[y_ask] اسأل أمك يا بني، هي وزيرة المطبخ!", "[y_cooking] أشم رائحة {dd}… أمك تطبخ!", "[y_ready] الأكل جاهز! {dd} على الطاولة، تعال بسرعة!", "[y_fri] الليلة فلافل في دار الجيران! من يدي هاتين!", "[y_plan] أظن أن أمك ستطبخ {d}."],
  amir: ["[y_ask] لا أعرف. اسأل أمي.", "[y_cooking] أمي تطبخ {d}.", "[y_ready] الأكل جاهز.", "[y_fri] نتعشى في دار الجيران الليلة."],
  nadine: ["[y_ask] لا أعرف! أتمنى أن يكون معكرونة!", "[y_cooking] أمي تطبخ {d}! أنا جائعة جدًا!", "[y_ready] الأكل جاهز! هيا!", "[y_fri] عشاء الجيران! فلافل أبي!", "[y_plan] أمي قالت {d}… على ما أظن."]
});
nvLs("r_whenMeal", {
  layla: ["[y_now] {m} جاهز الآن يا حبيبي، تعال.", "[y_soon] {m} عند {x} إن شاء الله.", "[y_done] أكلنا {m} يا حبيبي، لكن في المطبخ بقية إن كنت جائعًا.", "[y_fri] الليلة عشاء الجيران عند السابعة."],
  karim: ["[y_now] الآن! {m} على الطاولة!", "[y_soon] {m} عند {x} تقريبًا، اصبر يا بني.", "[y_done] فاتك {m} يا بني! لكن أمك تخبئ لك دائمًا شيئًا.", "[y_fri] الليلة عند السابعة في دار الجيران!"],
  amir: ["[y_now] الآن.", "[y_soon] عند {x} تقريبًا.", "[y_done] أكلنا {m} قبل قليل."],
  nadine: ["[y_now] الآن! هيا!", "[y_soon] {m} عند {x}! ما زال وقت طويل!", "[y_done] أكلنا! لماذا لم تأتِ؟", "[y_fri] الليلة في دار الجيران!"]
});
nvLs("r_yummy", {
  layla: ["[!oself] الحمد لله، بالهناء يا حبيبي.", "[oself] الله يسعدك يا حبيبي، كلامك ألذ من الطعام.", "[oself] صحتين يا حبيبي، كُل أكثر."],
  karim: ["[oself] أعرف! يداي ذهبيتان!", "صدقت يا بني، أمك أطيب طباخة في الحي.", "الحمد لله، نعمة كبيرة."],
  amir: ["نعم، لذيذ.", "صحيح."],
  nadine: ["صحيح! أمي أفضل طباخة في العالم!", "نعم! أريد المزيد!"]
});
nvLs("odd_yummy", {
  all: ["لذيذ؟ لكننا لا نأكل الآن!", "عن أي طعام تتكلم؟"],
  nadine: ["لذيذ؟ أين الطعام؟ هل تخبئ شيئًا؟"]
});
nvLs("r_helpCook", {
  layla: ["[y_cooking] شكرًا يا حبيبي! اغسل الصحون في المغسلة إذن.", "[y_cooking] حبيبي، رتّب الطاولة وضع الكؤوس.", "[y_cooking] قطّع لي الخيار والطماطم يا حبيبي، الألواح على الرخامة.", "[!y_cooking] لا أطبخ الآن يا حبيبي، لكن شكرًا، الله يرضى عليك."],
  karim: ["[y_cooking] أنا؟ أطبخ؟ ساعد أمك يا بني، أنا أفسد كل شيء إلا الفلافل!", "[!y_cooking] لا أطبخ الآن، لكن إن أردتَ أن تساعد، فالصحون تنتظر!"],
  amir: ["لا أطبخ.", "ساعد أمي، هي تحتاج."],
  nadine: ["أنا لا أطبخ! أمي لا تسمح لي بالموقد.", "ساعد أمي! وأنا سأتذوق!"]
});
nvLs("r_missing", {
  layla: ["على ورقة الثلاجة: {x}.", "[y_none] لا شيء الآن، الحمد لله.", "[y_nolist] لا أعرف يا حبيبي، لم أكتب قائمة بعد.", "نحتاج {x}، كتبتُها على الورقة."],
  karim: ["انظر إلى الورقة على الثلاجة يا بني: {x}.", "[y_none] الحمد لله، البيت عامر.", "[y_nolist] اسأل أمك يا بني."],
  amir: ["على الورقة: {x}.", "[y_none] لا شيء.", "[y_nolist] لا توجد قائمة."],
  nadine: ["الورقة تقول: {x}! … وأقلام تلوين!", "[y_none] لا شيء! إلا الحلوى، دائمًا.", "[y_nolist] لا أعرف!"]
});
nvLs("r_goShop", {
  layla: ["[y_list] اشترِ لنا {x} من سلة الجيران يا حبيبي. وسلّم على إيلينا.", "[y_list] القائمة على الثلاجة: {x}. لا تنسَ الفاتورة يا حبيبي.", "[!y_list] لا نحتاج شيئًا الآن يا حبيبي، شكرًا. انتبه لنفسك."],
  karim: ["[y_list] إن مررتَ بسلة الجيران، فالقائمة على الثلاجة: {x}.", "[!y_list] لا نحتاج شيئًا يا بني، اشترِ لنفسك شيئًا تحبه.", "سلّم على ديميتري."],
  amir: ["[y_list] القائمة على الثلاجة.", "[!y_list] لا شيء، شكرًا."],
  nadine: ["أحضر لي شيئًا حلوًا!", "أقلام تلوين! أرجوك!"]
});
nvLs("r_tea", {
  karim: ["[y_tea] نعم والله! الشاي جاهز في غرفة المعيشة!", "[!y_tea] شاي؟ فكرة رائعة يا بني! سأحضّره بنفسي.", "[!y_tea] شاي بالنعناع؟ أنت ابني حقًا!"],
  layla: ["[y_tea] الإبريق على الطاولة يا حبيبي.", "[!y_tea] سأحضّر الشاي بعد قليل إن شاء الله.", "[!y_tea] حبيبي، الشاي بعد العشاء كالعادة."],
  amir: ["شاي؟ نعم، لو سمحت.", "[y_tea] الإبريق في غرفة المعيشة."],
  nadine: ["شاي؟ بسكر كثير!", "[y_tea] الشاي جاهز! لكن ضع لي سكرًا كثيرًا!"]
});
nvLs("r_light", {
  karim: ["[y_do] حسنًا يا بني.", "[y_already] {x} أصلًا يا بني.", "[y_noSw] لا مفتاح هنا يا بني.", "[y_sleeper] لا يا بني، هناك من ينام.", "[y_noPower] ضغطتُ المفتاح… لا كهرباء يا بني."],
  layla: ["[y_do] حسنًا يا حبيبي.", "[y_already] {x} أصلًا يا حبيبي.", "[y_noSw] لا مفتاح هنا يا حبيبي.", "[y_sleeper] لا يا حبيبي، هناك من ينام.", "[y_noPower] المفتاح لا يعمل… الكهرباء مقطوعة؟"],
  amir: ["[y_do] حسنًا.", "[y_already] {x} أصلًا.", "[y_noSw] لا مفتاح هنا.", "[y_sleeper] هناك من ينام.", "[y_noPower] لا كهرباء."],
  nadine: ["[y_do] حسنًا!", "[y_already] {x} أصلًا!", "[y_dark] لا! لا أطفئ النور! الظلام مخيف!", "[y_noSw] لا يوجد مفتاح هنا!", "[y_sleeper] شش! هناك من ينام!", "[y_noPower] المفتاح لا يعمل! ستيفن، الكهرباء!"]
});
nvLs("r_tvQ", {
  karim: ["الأخبار؟ تعال نشاهد يا بني.", "[y_busy] بعد قليل يا بني، عندي عمل.", "[y_dead] التلفاز لا يعمل يا بني."],
  layla: ["قليلًا يا حبيبي، بعد أن أنتهي.", "[y_busy] ليس الآن يا حبيبي.", "[y_dead] التلفاز لا يعمل."],
  amir: ["لا، شكرًا. عندي دراسة.", "[y_dead] لا يعمل."],
  nadine: ["نعم! الرسوم المتحركة!", "[y_busy] بعد قليل! لحظة!", "[y_dead] التلفاز معطل! يا للحزن!"]
});
// ---- الطقس والوقت ----
nvLs("r_wx", {
  karim: ["[rain] إنها تمطر يا بني، والمطر رحمة.", "[thun] رعد وبرق! سبحان الذي يسبح الرعد بحمده.", "[hail] برَد! انتبه لرأسك إن خرجت.", "[snow] ثلج يا بني! سبحان الله، الدنيا بيضاء.", "[bliz] عاصفة ثلجية! لا يخرج أحد اليوم.", "[fog] ضباب كثيف، لا ترى يدك أمامك.", "[wind] الريح قوية اليوم، مظلة العربة كادت تطير!", "[dust] عاصفة ترابية! أغلقوا النوافذ.", "[frost] صقيع الصباح، انتبه، الأرض زلقة.", "[hot] حر شديد اليوم، {T} درجة. الزبائن يريدون الماء أكثر من الفلافل!", "[cold] البرد قارس، {T} درجات.", "[clear mild] الجو جميل اليوم، الحمد لله.", "[oc] الجو غائم، ربما تمطر لاحقًا.", "[wi] الشتاء طويل هذه السنة… لا أحب الشتاء الطويل.", "[su] الصيف حار، لكنه موسم الرزق.", "[sp] الربيع جميل، كل شيء أخضر."],
  layla: ["[rain] المطر لا يتوقف… لا تخرج دون ما يقيك.", "[thun] الرعد قوي… أغلقوا النوافذ يا أولاد.", "[snow] الثلج نزل! البسوا جيدًا يا أولاد.", "[fog] الضباب كثيف، لا تخرج يا حبيبي إلا لضرورة.", "[wind] الريح قوية، سأدخل الغسيل قبل أن يطير.", "[dust] غبار في كل مكان! سأمسح البيت كله.", "[hot] الحر شديد، {T} درجة. اشرب ماءً كثيرًا يا حبيبي.", "[cold] البرد قارس، {T} درجات. البس جيدًا.", "[clear] الجو صافٍ، يوم جيد لنشر الغسيل.", "[oc] الجو غائم يا حبيبي.", "[wi] الشتاء بارد على الأولاد… لا أحب البرد عليكم.", "[au] الخريف جاء، الأوراق تتساقط."],
  amir: ["{wx}. الحرارة {T} درجة.", "[rain] {wx}، {T} درجات.", "[snow] ثلج. {T} درجات تحت الصفر تقريبًا… أو قريب منها.", "[fog] ضباب. الرؤية ضعيفة.", "[hot] {T} درجة. حار.", "[cold] {T} درجات. بارد."],
  nadine: ["[rain] المطر! أحب صوت المطر على النافذة!", "[thun] الرعد يخيفني قليلًا…", "[snow] ثلج! لنصنع رجل ثلج!", "[rbow] قوس قزح! انظر يا ستيفن! انظر!", "[fog] الضباب كأننا في قصة!", "[wind] الريح ستطير بي!", "[hot] أذوب من الحر! أريد مثلجات!", "[cold] أتجمد! أين بطانيتي؟", "[clear] الجو جميل! لنلعب في الخارج!", "[oc] السماء رمادية… مملة."]
});
nvLs("r_itsCold", {
  karim: ["[y_agree] صدقت يا بني، الجو بارد، {T} درجات.", "[y_disagree] بارد؟ الحرارة {T} درجة يا بني! هل أنت بخير؟"],
  layla: ["[y_agree] نعم يا حبيبي، البس شيئًا دافئًا.", "[y_disagree] بارد؟ الجو ليس باردًا يا حبيبي… هل أنت بخير؟"],
  amir: ["[y_agree] {T} درجات. نعم.", "[y_disagree] الحرارة {T} درجة. ليس باردًا."],
  nadine: ["[y_agree] جدًا! أسناني تصطك!", "[y_disagree] بارد؟ أنت غريب! الجو جميل!"]
});
nvLs("r_itsHot", {
  karim: ["[y_agree] حر شديد يا بني، {T} درجة.", "[y_disagree] حار؟ الحرارة {T} درجات يا بني!"],
  layla: ["[y_agree] نعم يا حبيبي، اشرب ماءً كثيرًا.", "[y_disagree] حار؟ في هذا البرد؟ دعني أتحسس جبينك."],
  amir: ["[y_agree] {T} درجة. نعم.", "[y_disagree] {T} درجات. ليس حارًا."],
  nadine: ["[y_agree] أذوب! أذوب!", "[y_disagree] حار؟ أنا أتجمد!"]
});
nvLs("r_itsRain", {
  karim: ["[y_agree] نعم، والمطر خير وبركة.", "[y_disagree oc] تمطر؟ أين؟ السماء غائمة لكنها لا تمطر يا بني!", "[y_disagree !oc] تمطر؟ أين؟ السماء صافية يا بني!"],
  layla: ["[y_agree] نعم يا حبيبي، لا تخرج دون ما يقيك.", "[y_disagree] لا تمطر يا حبيبي… هل تتمنى المطر؟"],
  amir: ["[y_agree] نعم.", "[y_disagree] لا تمطر."],
  nadine: ["[y_agree] نعم! أحب المطر!", "[y_disagree] تمطر؟ أين؟ أريد أن أرى!"]
});
nvLs("r_time", {
  karim: ["الساعة {tmw} يا بني.", "[late] الساعة {tmw}، والنوم سلطان يا بني!", "[am] الساعة {tmw}، والبركة في البكور."],
  layla: ["الساعة {tmw} يا حبيبي.", "[late] الساعة {tmw}… لماذا لم تنم بعد؟"],
  amir: ["{tm}.", "الساعة {tm}."],
  nadine: ["الساعة… {tmw}! تقريبًا.", "{tmw}! لماذا؟ هل عندك موعد؟"]
});
nvLs("r_day", {
  karim: ["اليوم {day} يا بني.", "[fri] اليوم الجمعة المباركة يا بني!", "[sat] اليوم السبت، يوم العائلة."],
  layla: ["اليوم {day} يا حبيبي.", "[fri] اليوم الجمعة يا حبيبي، لا تنسَ سورة الكهف."],
  amir: ["{day}.", "اليوم {day}."],
  nadine: ["اليوم {day}!", "[sch] اليوم {day}… يعني مدرسة.", "[wkend] اليوم {day}! عطلة!"]
});
nvLs("r_season", {
  karim: ["نحن في {sea} يا بني… انظر من النافذة!", "{sea}! ألم تلاحظ؟"],
  layla: ["نحن في {sea} يا حبيبي. هل أنت بخير؟", "{sea} يا حبيبي."],
  amir: ["{sea}.", "نحن في {sea}… لماذا تسأل؟"],
  nadine: ["{sea}! أنت لا تعرف الفصول؟", "نحن في {sea}! انظر إلى الأشجار!"]
});
// ---- الصلاة ----
nvLs("r_prayed", {
  karim: ["[y_yes] صليتُ {p} والحمد لله.", "[y_no] لم أصلِّ {p} بعد، سأصلي الآن إن شاء الله.", "[y_none] ليس الآن وقت صلاة يا بني، {p} عند {x}."],
  layla: ["[y_yes] صليتُ {p} والحمد لله. وأنت يا حبيبي؟", "[y_no] ليس بعد يا حبيبي، سأصلي الآن.", "[y_none] ليس الآن وقت صلاة، {p} عند {x}."],
  amir: ["[y_yes] نعم.", "[y_no] …ليس بعد.", "[y_skip] …لم أصلِّها.", "[y_none] ليس وقت صلاة. {p} عند {x}."],
  nadine: ["[y_yes] نعم! صليتُ!", "[y_no] ليس بعد… سأصلي!", "[y_skip] نسيتُ… لا تخبر أمي!", "[y_none] ليس الآن وقت صلاة! {p} عند {x}."]
});
nvLs("r_nextPrayer", {
  karim: ["[y_now] حان وقت {p} الآن يا بني! هيا!", "{p} عند {x} إن شاء الله."],
  layla: ["[y_now] حان وقت {p} يا حبيبي، صلِّ قبل أن يفوت.", "{p} عند {x} يا حبيبي."],
  amir: ["[y_now] {p} الآن.", "{p} عند {x}."],
  nadine: ["[y_now] الآن! {p}!", "{p} عند {x}!"]
});
nvLs("r_letsPray", {
  karim: ["[y_ok] هيا يا بني! توضأ وتعال، أنا أؤم.", "[y_ok] على بركة الله! أفرحتني يا ستيفن.", "[y_done] صليتُ {p} يا بني، لكن صلِّ أنت وأنا أنتظرك.", "[y_none] ليس وقت صلاة الآن يا بني، {p} عند {x}."],
  layla: ["[y_ok] نعم يا حبيبي! انتظر، سأتوضأ.", "[y_ok] الله يرضى عليك! هيا.", "[y_done] صليتُ {p} يا حبيبي، صلِّ أنت، الله يتقبل منك.", "[y_none] ليس وقت صلاة الآن، {p} عند {x}."],
  amir: ["[y_ok] …حسنًا. هيا.", "[y_done] صليتُ.", "[y_none] ليس وقت صلاة."],
  nadine: ["[y_ok] حسنًا! أنا بجانبك!", "[y_done] صليتُ! … أظن.", "[y_none] ليس الآن!"]
});
nvLs("r_iPrayed", {
  karim: ["[y_true] ما شاء الله يا بني! رأيتك، الله يتقبل منك.", "[!y_true] ما شاء الله يا بني، الله يتقبل منك.", "الحمد لله يا ستيفن، هذا ما يفرحني."],
  layla: ["[y_true] الحمد لله يا حبيبي! رأيتك، وفرحتُ كثيرًا.", "[!y_true] حقًا؟ الحمد لله يا حبيبي… الله يثبتك.", "الله يرضى عليك يا ستيفن، هذا أجمل ما سمعته اليوم."],
  amir: ["جيد.", "…جيد، يا ستيفن."],
  nadine: ["حقًا؟ وأنا أيضًا صليتُ! … أظن.", "رائع! أمي ستفرح!"]
});
nvLs("r_dua", {
  karim: ["الله يحفظك ويوفقك يا بني، ويرزقك من حيث لا تحتسب.", "الله يفتح لك أبواب الخير يا ستيفن، ويبعد عنك كل سوء."],
  layla: ["الله يرضى عليك يا حبيبي، ويهدي قلبك، ويحفظك من كل شر.", "اللهم احفظ ستيفن بعينك التي لا تنام، واجعله قرة عين لنا.", "الله يسعدك ويوفقك يا روحي."],
  amir: ["…الله يوفقك يا ستيفن.", "الله يحفظك."],
  nadine: ["يا رب، اجعل ستيفن سعيدًا، وأبعد عنه العناكب!", "يا رب، احفظ ستيفن… وأعطه نكتًا أفضل."]
});
nvLs("r_quran", {
  karim: ["بسم الله الرحمن الرحيم. قل هو الله أحد، الله الصمد، لم يلد ولم يولد، ولم يكن له كفوًا أحد. صدق الله العظيم.", "بسم الله الرحمن الرحيم. والعصر، إن الإنسان لفي خسر، إلا الذين آمنوا وعملوا الصالحات وتواصوا بالحق وتواصوا بالصبر. صدق الله العظيم.", "بسم الله الرحمن الرحيم. إنا أعطيناك الكوثر، فصلِّ لربك وانحر، إن شانئك هو الأبتر. صدق الله العظيم."],
  layla: ["بسم الله الرحمن الرحيم. قل هو الله أحد، الله الصمد، لم يلد ولم يولد، ولم يكن له كفوًا أحد.", "بسم الله الرحمن الرحيم. والعصر، إن الإنسان لفي خسر، إلا الذين آمنوا وعملوا الصالحات وتواصوا بالحق وتواصوا بالصبر."],
  amir: ["…اطلب من أبي، صوته أجمل.", "بسم الله الرحمن الرحيم. قل هو الله أحد، الله الصمد، لم يلد ولم يولد، ولم يكن له كفوًا أحد."],
  nadine: ["سأقرأ الفاتحة! بسم الله الرحمن الرحيم. الحمد لله رب العالمين، الرحمن الرحيم، مالك يوم الدين، إياك نعبد وإياك نستعين، اهدنا الصراط المستقيم، صراط الذين أنعمت عليهم غير المغضوب عليهم ولا الضالين.", "بسم الله الرحمن الرحيم. قل هو الله أحد، الله الصمد، لم يلد ولم يولد، ولم يكن له كفوًا أحد. هل قرأتُ جيدًا؟"]
});
// ---- الأوامر والطلبات ----
nvLs("r_busy", { karim: ["لحظة يا بني، أنا مشغول.", "ليس الآن يا بني، يداي مشغولتان."], layla: ["لحظة يا حبيبي، أنا مشغولة.", "بعد قليل يا حبيبي."], amir: ["لحظة، أنا مشغول.", "ليس الآن."], nadine: ["لحظة! أنا مشغولة!", "بعد قليل!"] });
nvLs("r_follow", {
  karim: ["[y_ok] على بركة الله، امشِ وأنا خلفك.", "[y_ok] إلى أين يا بني؟ حسنًا، أنا خلفك.", "[y_no] لا يا بني، لستُ في مزاج لذلك الآن."],
  layla: ["[y_ok] إلى أين يا حبيبي؟ حسنًا، أنا معك.", "[y_ok] حسنًا، أنا خلفك.", "[y_no] لا يا حبيبي، ليس الآن."],
  amir: ["[y_ok] حسنًا، سأتبعك.", "[y_ok] حسنًا، أنا خلفك.", "[y_no] لا، لستُ في مزاج لذلك."],
  nadine: ["[y_ok] مغامرة! أنا خلفك!", "[y_ok] إلى أين؟ إلى أين؟ أنا آتية!", "[y_no] لا! لا أريد!"]
});
nvLs("r_followEnd", { karim: ["سأعود إلى ما كنتُ أفعله يا بني."], layla: ["سأعود إلى عملي يا حبيبي."], amir: ["سأعود إلى ما كنتُ أفعله يا ستيفن."], nadine: ["تعبتُ من المشي! سأعود!"] });
nvLs("r_stop", {
  karim: ["[y_fol] حسنًا يا بني، سأبقى هنا.", "حسنًا… لماذا يا بني؟", "حاضر يا أستاذ!"],
  layla: ["[y_fol] حسنًا يا حبيبي، سأبقى هنا.", "حسنًا… ماذا هناك يا حبيبي؟"],
  amir: ["[y_fol] حسنًا، سأبقى هنا.", "حسنًا… لماذا؟", "حسنًا."],
  nadine: ["[y_fol] حسنًا! سأقف هنا كالتمثال!", "لماذا؟ ماذا هناك؟ هل رأيتَ عنكبوتًا؟"]
});
nvLs("r_sit", {
  karim: ["[y_ok] حسنًا يا بني، نجلس قليلًا.", "[y_floor] لا كرسي هنا… سأجلس على الأرض كأيام زمان.", "[y_already] أنا جالس أصلًا يا بني!"],
  layla: ["[y_ok] حسنًا يا حبيبي.", "[y_floor] لا كرسي هنا… سأجلس على الأرض.", "[y_already] أنا جالسة أصلًا يا حبيبي."],
  amir: ["[y_ok] حسنًا.", "[y_floor] لا يوجد كرسي هنا… سأجلس على الأرض.", "[y_already] أنا جالس أصلًا."],
  nadine: ["[y_ok] حسنًا!", "[y_floor] لا كرسي! سأجلس على الأرض!", "[y_already] أنا جالسة! ألا ترى؟"]
});
nvLs("r_lie", {
  karim: ["[y_ok] قيلولة قصيرة؟ فكرة جيدة يا بني.", "[y_notHere] أتمدد هنا؟ لا يا بني، ليس هنا.", "[y_already] أنا متمدد أصلًا!"],
  layla: ["[y_ok] قليلًا فقط يا حبيبي، عندي عمل.", "[y_notHere] لا أستطيع أن أتمدد هنا يا حبيبي.", "[y_already] أنا متمددة أصلًا."],
  amir: ["[y_ok] حسنًا، سأتمدد على سريري.", "[y_notHere] لا أستطيع أن أتمدد هنا.", "[y_already] أنا متمدد أصلًا."],
  nadine: ["[y_ok] حسنًا! سأتمدد على سريري!", "[y_notHere] هنا؟ على الأرض؟ لا!", "[y_already] أنا متمددة!"]
});
nvLs("r_out", {
  karim: ["[y_ok] حسنًا يا بني، كما تشاء.", "[y_mine] إنها غرفتي يا بني! … حسنًا، سأخرج قليلًا.", "[y_notSame] لستُ معك في الغرفة نفسها أصلًا يا بني."],
  layla: ["[y_ok] حسنًا يا حبيبي… إن احتجتني فأنا قريبة.", "[y_mine] غرفتي يا حبيبي؟ … حسنًا.", "[y_notSame] لستُ معك في الغرفة نفسها يا حبيبي."],
  amir: ["[y_ok] حسنًا، كما تشاء.", "[y_mine] إنها غرفتي أيضًا يا ستيفن… حسنًا، سأخرج قليلًا.", "[y_notSame] لستُ معك في الغرفة نفسها أصلًا."],
  nadine: ["[y_ok] حسنًا! … لماذا؟", "[y_mine] إنها غرفتي! اخرج أنت! … حسنًا، حسنًا.", "[y_notSame] لستُ معك أصلًا!"]
});
nvLs("r_come", {
  karim: ["[y_ok] قادم يا بني!", "[y_ok] حاضر، أنا آتٍ.", "[y_no] لا أستطيع الآن يا بني، تعال أنت."],
  layla: ["[y_ok] قادمة يا حبيبي!", "[y_ok] لحظة، أنا آتية.", "[y_no] لا أستطيع الآن يا حبيبي، تعال أنت."],
  amir: ["[y_ok] قادم.", "[y_no] لا أستطيع الآن."],
  nadine: ["[y_ok] قادمة! قادمة!", "[y_no] تعال أنت!"]
});
nvLs("r_goRoom", {
  karim: ["تأمرني يا بني؟ صرتَ رب البيت؟", "إلى غرفتي؟ لماذا؟ هل تخطط لمفاجأة؟"],
  layla: ["إلى غرفتي؟ لماذا يا حبيبي؟", "تريد أن تبقى وحدك؟ حسنًا يا حبيبي."],
  amir: ["[y_ok] حسنًا… كنتُ ذاهبًا على كل حال.", "غرفتي هي غرفتك يا ستيفن."],
  nadine: ["[y_ok] لماذا؟ لم أفعل شيئًا! … حسنًا.", "لستَ أبي! … حسنًا، سأذهب."]
});
nvLs("r_leaveMe", {
  karim: ["حسنًا يا بني… إن احتجتني فأنا هنا.", "كما تشاء. لكن لا تحمل الهم وحدك."],
  layla: ["حسنًا يا حبيبي… لكنني قلقة عليك.", "كما تحب يا روحي، سأتركك قليلًا."],
  amir: ["حسنًا.", "مفهوم."],
  nadine: ["حسنًا… لكنني سأعود بعد قليل!", "هل أنت غاضب مني؟"]
});
nvLs("r_wakeUp", {
  karim: ["[y_awake] أنا مستيقظ يا بني!", "[y_awake] مستيقظ، مستيقظ! لماذا تصرخ؟"],
  layla: ["[y_awake] أنا مستيقظة يا حبيبي.", "[y_awake] لماذا ترفع صوتك يا حبيبي؟"],
  amir: ["[y_awake] أنا مستيقظ.", "[y_awake] لا داعي للصراخ."],
  nadine: ["[y_awake] أنا مستيقظة! لماذا تصرخ؟", "[y_awake] أنت أيقظتَ الحي كله!"]
});
// ---- في الحوار ----
nvLs("r_yesno", {
  karim: ["حسنًا يا بني.", "[y_noask] نعم ماذا يا بني؟ لم أسألك شيئًا!"],
  layla: ["حسنًا يا حبيبي.", "[y_noask] نعم؟ على ماذا يا حبيبي؟"],
  amir: ["حسنًا.", "فهمت.", "[y_noask] …على ماذا؟"],
  nadine: ["حسنًا!", "[y_noask] نعم ماذا؟ لم أسألك شيئًا!"]
});
nvLs("r_idk", { karim: ["لا بأس يا بني."], layla: ["لا بأس يا حبيبي."], amir: ["لا بأس."], nadine: ["أنت لا تعرف أي شيء!", "لا بأس!"] });
nvLs("r_ok", { karim: ["حسنًا يا بني.", "على بركة الله."], layla: ["حسنًا يا حبيبي."], amir: ["حسنًا."], nadine: ["حسنًا!"] });
nvLs("r_cont", { all: ["[y_none] أكمل ماذا؟ لم أكن أتكلم.", "[y_end] هذا كل ما في الأمر.", "[y_other] لم أكن أكلمك أنت."], karim: ["[y_none] أكمل ماذا يا بني؟ لم أقل شيئًا بعد.", "[y_other] لم أكن أكلمك يا بني."], layla: ["[y_none] أكمل ماذا يا حبيبي؟ لم أقل شيئًا.", "[y_other] لم أكن أكلمك يا حبيبي."], nadine: ["[y_none] أكمل ماذا؟ أنت الذي لا يتكلم!", "[y_other] لم أكن أكلمك أنت!"] });
nvLs("r_repeat", { all: ["[y_some] قلتُ: «{x}»", "[y_none] لم أقل شيئًا."], nadine: ["[y_some] قلتُ: «{x}»! ألا تسمع؟"] });
nvLs("r_notUnd", { karim: ["[y_some] أعني يا بني… {x}", "[y_none] لا عليك يا بني."], layla: ["[y_some] أعني يا حبيبي: {x}", "[y_none] لا بأس يا حبيبي."], amir: ["[y_some] بعبارة أبسط: {x}", "[y_none] لا يهم."], nadine: ["[y_some] يعني… {x}! هل فهمت الآن؟", "[y_none] ولا أنا!"] });
nvLs("ign_ask", {
  karim: ["ستيفن؟ أكلمك يا بني… لا تتجاهلني.", "يا بني! أنا أكلمك!", "حسنًا… الأب آخر من يُسمع في هذا البيت."],
  layla: ["…حسنًا يا حبيبي. لا بأس.", "ستيفن؟ ألا تسمعني يا حبيبي؟"],
  amir: ["…حسنًا. لا بأس.", "ستيفن؟"],
  nadine: ["ستيفن! أكلمك!", "لماذا لا ترد؟ هل أنت غاضب؟"]
});
// ---- من يسمع كلام ستيفن لغيره ----
nvLs("by_hate", { karim: ["يا بني! عيب! لا نتكلم هكذا في هذا البيت.", "ستيفن! ماذا سيقول الجيران لو سمعوك؟"], layla: ["ستيفن! لا تقل هذا الكلام يا حبيبي!", "يا حبيبي… لماذا هذا الكلام؟"], amir: ["ستيفن… لا تقل هذا."], nadine: ["ستيفن! هذا ليس لطيفًا!"] });
nvLs("by_love", { karim: ["ما شاء الله، هكذا يكون البيت!"], layla: ["ما أجمل هذا الكلام!"], nadine: ["وأنا؟ ألا تحبني أيضًا؟"] });
nvLs("by_sorry", { karim: ["أحسنت يا بني."], layla: ["أحسنت يا حبيبي، الاعتذار من شيم الكرام."] });
nvLs("by_greet", { nadine: ["وأنا؟ ألا تسلّم عليّ؟", "وأنا هنا أيضًا!"], karim: ["وأنا يا بني؟ ألا تراني؟"] });

// ---------------------------------------------------------------------
// 33) الاستغراب: التكرار، اللحاق، الحمام، السرير والأغراض، النور والتلفاز، التأخر
// ---------------------------------------------------------------------
nvLs("odd_rep3", {
  karim: ["قلتَها ثلاث مرات يا بني! سمعتك من الأولى.", "نعم، نعم، سمعتك يا ستيفن… ثلاث مرات!", "يا بني، أذناي ما زالتا تعملان، الحمد لله."],
  layla: ["يا حبيبي، سمعتك… قلتَها ثلاث مرات.", "نعم يا حبيبي، فهمتُ من المرة الأولى.", "ستيفن؟ لماذا تكرر الكلام نفسه يا حبيبي؟"],
  amir: ["سمعتك. ثلاث مرات.", "قلتَ هذا للتو، مرتين.", "ستيفن… أنت تكرر نفسك."],
  nadine: ["قلتَها ثلاث مرات! هل أنت ببغاء؟", "سمعتك! سمعتك! سمعتك!", "لماذا تعيد الكلمة نفسها؟ هل هي تعويذة؟"]
});
nvLs("odd_rep4", {
  karim: ["يا بني، هل علِق لسانك؟ هذه الرابعة!", "ستيفن، ماذا بك؟ تعيد الكلام كأنك شريط قديم!", "أربع مرات يا بني! هل تختبر صبري؟"],
  layla: ["ستيفن… هل أنت بخير؟ تكرر الكلام نفسه.", "حبيبي، هذه المرة الرابعة… هل يقلقك شيء؟", "يا حبيبي، تعال اجلس، أنت لست على طبيعتك."],
  amir: ["ستيفن، هذه المرة الرابعة. هل هناك شيء؟", "توقف قليلًا. ماذا يحدث معك؟", "أنت لستَ بخير، أليس كذلك؟"],
  nadine: ["ستيفن! توقف! هذه الرابعة!", "أمي! ستيفن يتكلم كالروبوت!", "هذا ليس مضحكًا… حسنًا، قليلًا فقط."]
});
nvLs("odd_rep5", {
  karim: ["يكفي يا بني! سمعتُ، والجيران سمعوا أيضًا!", "ستيفن! إن قلتَها مرة أخرى سأظن أنك مريض!", "حسنًا، حسنًا! سأسكت أنا إذن."],
  layla: ["حبيبي، أنا قلقة عليك… لماذا تكرر الكلام هكذا؟", "ستيفن، انظر إليّ… هل نمتَ جيدًا؟ أنت تقلقني.", "يا حبيبي، اشرب ماءً واجلس قليلًا، أرجوك."],
  amir: ["حسنًا، فهمت. لن أرد مرة أخرى.", "هذا يكفي يا ستيفن.", "…سأعتبر أنك لم تقل شيئًا."],
  nadine: ["أمي! ستيفن يكرر الكلام نفسه ولا يتوقف!", "لن أرد عليك بعد الآن! … حسنًا، سأرد، لكن توقف!", "ستيفن! أنت تخيفني قليلًا!"]
});
nvLs("why_repeat", { all: ["لماذا تكرر الكلام نفسه؟"] , karim: ["لماذا تعيده يا بني؟"], layla: ["لماذا تكرره يا حبيبي؟"], nadine: ["لماذا تكرره؟ قل لي!"] });
nvLs("r_whyRep_sorry", { karim: ["لا بأس يا بني، كلنا ننسى.", "لا عليك، المهم أنك بخير."], layla: ["لا بأس يا حبيبي… لكن ارتح قليلًا.", "لا عليك يا روحي."], amir: ["لا بأس.", "حسنًا."], nadine: ["حسنًا! سامحتك!"] });
nvLs("r_whyRep_check", { karim: ["سمعتك يا بني، من أول مرة! أنا لستُ أصمّ بعد!"], layla: ["سمعتك يا حبيبي، أنا أسمعك دائمًا."], amir: ["سمعتك. إن لم أرد فأنا أفكر."], nadine: ["سمعتك! أنا لا أنسى شيئًا!"] });
nvLs("r_whyRep_joke", { karim: ["ها ها! تمزح؟ ورثتَ هذا مني!", "مزاح؟ أنت ابن أبيك حقًا!"], layla: ["تمزح يا حبيبي؟ أخفتني!"], amir: ["…مزاح غريب.", "لم يكن مضحكًا يا ستيفن."], nadine: ["ها ها! حسنًا، كان مضحكًا قليلًا!"] });
nvLs("odd_follow1", {
  karim: ["ستيفن؟ لماذا تمشي خلفي يا بني؟", "هل تريد شيئًا يا بني؟ أنت خلفي منذ مدة.", "يا بني، أنت ظلي اليوم!"],
  layla: ["حبيبي؟ هل تريد شيئًا؟ أنت خلفي منذ قليل.", "ستيفن؟ لماذا تتبعني يا حبيبي؟", "ماذا هناك يا حبيبي؟ هل تحتاج شيئًا؟"],
  amir: ["ستيفن، لماذا تتبعني؟", "هل تريد شيئًا؟ أنت خلفي منذ مدة.", "…لماذا تمشي ورائي؟"],
  nadine: ["ستيفن! لماذا تلحقني؟", "هل نلعب لعبة الظل؟", "توقف عن ملاحقتي! … هل تريد أن تلعب؟"]
});
nvLs("odd_follow2", {
  karim: ["يا بني، أنت تلحقني من غرفة إلى غرفة! ماذا تريد؟", "ستيفن، قل ما عندك يا بني، لا تمشِ خلفي هكذا.", "هل خبأتُ عنك شيئًا؟ لماذا تلحقني؟"],
  layla: ["ستيفن، يا حبيبي، ما بك؟ لماذا تلحقني؟ هل حدث شيء؟", "حبيبي، أنا قلقة… قل لي ماذا تريد.", "تمشي خلفي منذ مدة يا حبيبي… هل أنت بخير؟"],
  amir: ["ستيفن، هذا غريب. لماذا تلحقني؟", "توقف. ماذا تريد؟", "أنت تلحقني من مكان إلى مكان. هل هناك شيء؟"],
  nadine: ["أمي! ستيفن يلحقني!", "ستيفن، أنت غريب اليوم! لماذا تلحقني؟", "هل أنت جاسوس؟ لماذا تلحقني؟"]
});
nvLs("r_whyFol_talk", { karim: ["تكلم يا بني، أنا أسمعك.", "قل ما عندك يا بني، تعال."], layla: ["تكلم يا حبيبي، أنا أسمعك.", "تعال يا روحي، قل لي."], amir: ["حسنًا. تكلم.", "تفضل، أسمعك."], nadine: ["حقًا؟ عن ماذا؟ قل! قل!"] });
nvLs("r_whyFol_none", { karim: ["تتمشى خلفي أنا؟ البيت كبير يا بني!"], layla: ["حسنًا يا حبيبي… لكنك تقلقني قليلًا."], amir: ["…حسنًا. لكن ليس خلفي."], nadine: ["تتمشى؟ خلفي أنا؟ أنت غريب!"] });
nvLs("r_whyFol_bored", { karim: ["ملل؟ تعال ساعدني إذن، العمل يطرد الملل!", "الملل؟ اقرأ شيئًا يا بني، أو ساعد أمك."], layla: ["ملل يا حبيبي؟ ساعدني إذن، أو اقرأ شيئًا.", "اقرأ شيئًا من القرآن يا حبيبي، يطرد الملل والهم."], amir: ["اقرأ كتابًا. عندي كتب كثيرة.", "تعلّم شيئًا جديدًا. سأعلمك إن أردت."], nadine: ["أنا أيضًا ملولة! لنلعب!", "تعال نرسم معًا!"] });
nvLs("r_whyFol_sorry", { karim: ["لا بأس يا بني."], layla: ["لا بأس يا حبيبي."], amir: ["لا بأس."], nadine: ["لا بأس… لكن لا تفعلها مرة أخرى!"] });
nvLs("why_follow", { all: ["لماذا تتبعني؟"], karim: ["ماذا تريد يا بني؟"], layla: ["ماذا تريد يا حبيبي؟"] });
// ---- الحمام: حين يدخل ستيفن والشخصية في الداخل ----
nvLs("odd_bathToilet", {
  karim: ["يا بني! أنا في الحمام! اخرج وأغلق الباب!", "ستيفن! أغلق الباب! ألا تطرق؟", "اخرج يا بني! ألا ترى أن الحمام مشغول؟"],
  layla: ["ستيفن! اخرج يا حبيبي، أنا في الحمام!", "ستيفن! أغلق الباب، أرجوك!", "يا حبيبي! اطرق الباب أولًا!"],
  amir: ["ستيفن! اخرج! ألا تطرق الباب؟", "اخرج وأغلق الباب!", "ستيفن! الحمام مشغول!"],
  nadine: ["ستيفن! اخرج! اخرج! أمي!", "اخرج! لا تنظر!", "ستيفن! سأخبر أمي!"]
});
nvLs("odd_bathShower", {
  karim: ["يا بني! أنا أستحم! اخرج فورًا!", "ستيفن! الباب! أغلقه وأنت خارج!"],
  layla: ["ستيفن! أنا أستحم! اخرج يا حبيبي، أرجوك!", "اخرج يا ستيفن! وأغلق الباب!"],
  amir: ["ستيفن! أنا أستحم! اخرج!", "اخرج حالًا!"],
  nadine: ["ستيفن! أنا أستحم! اخرج! أمي!", "اخرج! اخرج! اخرج!"]
});
nvLs("odd_bathSink", {
  karim: ["لحظة يا بني، أغسل وجهي.", "أغسل يدي فقط، دقيقة وأخرج.", "تفضل يا بني، كدتُ أنتهي."],
  layla: ["لحظة يا حبيبي، أكاد أنتهي.", "أغسل يدي فقط يا حبيبي.", "تريد الحمام؟ دقيقة واحدة."],
  amir: ["لحظة.", "أكاد أنتهي.", "ستيفن، دقيقة فقط."],
  nadine: ["أنا أفرّش أسناني! انتظر!", "لحظة! لم أنتهِ!", "دوري أولًا!"]
});
nvLs("odd_bathStay", {
  karim: ["ستيفن! قلتُ اخرج! ماذا بك يا بني؟", "يا بني، الحياء! اخرج الآن!"],
  layla: ["ستيفن! يا حبيبي، اخرج الآن، أرجوك!", "ستيفن! هذا عيب يا حبيبي! اخرج!"],
  amir: ["ستيفن! ماذا تفعل؟ اخرج!", "اخرج الآن يا ستيفن!"],
  nadine: ["أمي! أبي! ستيفن لا يخرج!", "ستيفن! اخرج! هذا ليس مضحكًا!"]
});
nvLs("why_bath", { all: ["لماذا دخلتَ؟"], karim: ["لماذا دخلتَ يا بني دون أن تطرق؟"], layla: ["لماذا لم تطرق الباب يا حبيبي؟"], nadine: ["لماذا دخلت؟ ألا تطرق الباب؟"] });
nvLs("r_whyBath_sorry", { karim: ["لا بأس يا بني، لكن اطرق الباب في المرة القادمة."], layla: ["لا بأس يا حبيبي، لكن اطرق دائمًا."], amir: ["حسنًا. اطرق الباب في المرة القادمة."], nadine: ["حسنًا… لكن اطرق في المرة القادمة!"] });
nvLs("r_whyBath_unlocked", { karim: ["صدقت، نسيتُ المزلاج. الحق عليّ يا بني."], layla: ["صدقت يا حبيبي، نسيتُ المزلاج."], amir: ["…صحيح، نسيتُ المزلاج. لكن اطرق دائمًا."], nadine: ["نسيتُ المزلاج… لكن كان عليك أن تطرق!"] });
nvLs("r_whyBath_urgent", { karim: ["مستعجل؟ دقيقة يا بني وأخرج!"], layla: ["مستعجل يا حبيبي؟ دقيقة وأخرج."], amir: ["حسنًا، سأسرع."], nadine: ["دقيقة! دقيقة واحدة!"] });
// ---- السرير والأغراض والكرسي ----
nvLs("odd_inMyBed", {
  karim: ["يا بني، هذا سريري! هل اشتقتَ إلى أيام كنتَ صغيرًا؟", "ستيفن؟ ماذا تفعل على سريري يا بني؟", "سريري مريح، أعرف! لكنه سريري."],
  layla: ["حبيبي، هذا سريري… هل أنت متعب؟ سريرك أدفأ لك.", "ستيفن؟ ماذا تفعل هنا يا حبيبي؟ هل أنت مريض؟", "يا حبيبي، ستجعّد الغطاء… قم إلى سريرك."],
  amir: ["ستيفن، هذا سريري. سريرك هناك.", "انهض عن سريري، لو سمحت.", "ستيفن… لماذا أنت على سريري؟"],
  nadine: ["ستيفن! هذا سريري! انهض! ستجعّد غطائي!", "اخرج من سريري! إنه لي!", "ستيفن! هذا سرير أميرة، لا سرير ولد!"]
});
nvLs("odd_myItem", {
  karim: ["{itd}؟ هذا لي يا بني… لا بأس، لكن أعده إلى مكانه.", "{itd}؟ ماذا تريد به يا بني؟", "انتبه إلى {itd} يا بني، أحتاجه."],
  layla: ["حبيبي، {itd} هذا لي، أعده إلى مكانه بعد أن تنتهي.", "{itd}؟ ماذا تريد به يا حبيبي؟", "انتبه يا حبيبي، {itd} هذا لي."],
  amir: ["{itd} هذا لي. أعده بعد أن تنتهي.", "ستيفن، هذه أغراضي.", "{itd}؟ لماذا تأخذه؟"],
  nadine: ["ستيفن! {itd} هذا لي! أعده!", "هذا لي! أعده! أعده!", "لماذا أخذتَ {itd}؟ إنه لي!"]
});
nvLs("odd_letters", { nadine: ["دفتر رسائلي! ستيفن! هذه أسرار! أعده الآن!", "لا تقرأه! أرجوك! أعده!", "ستيفن! هذا دفتري الخاص! لا أحد يقرؤه!"] });
nvLs("odd_fatherChair", {
  karim: ["كرسيي يا بني! … لا بأس، اجلس، يومًا ما ستكون رب البيت.", "جلستَ على عرشي؟ ها ها! اجلس يا بني.", "ما شاء الله، رب البيت الجديد!"],
  layla: ["حبيبي، هذا كرسي أبيك.", "كرسي أبيك يا حبيبي… لا بأس، لكن قم إذا جاء."],
  amir: ["كرسي أبي.", "…لو رآك أبي هنا لضحك."],
  nadine: ["ستيفن! هذا كرسي أبي! سيغضب!", "أنت على كرسي أبي! سأخبره!"]
});
nvLs("odd_teddy", {
  nadine: ["هذا دبدوبي! … لا بأس، احضنه قليلًا، لكن بلطف.", "ستيفن! دبدوبي! هل أنت حزين؟", "احضنه جيدًا، إنه يحب الحضن… ثم أعده!"],
  karim: ["ها ها! دبدوب نادين؟ يا بني!", "ما زلتَ صغيرًا يا ستيفن، ما شاء الله."],
  layla: ["ما شاء الله، ما زلتَ صغيرًا يا حبيبي!", "هل أنت حزين يا حبيبي؟ تعال أحضنك أنا."],
  amir: ["…دبدوب نادين؟ حسنًا.", "لن أسألك عن هذا."]
});
// ---- النور والتلفاز ----
nvLs("odd_lightOffDark", {
  nadine: ["ستيفن! أشعل النور! لا أرى شيئًا! تعرف أنني أخاف الظلام!", "لا! النور! أشعله! أشعله!", "ستيفن! الظلام! أرجوك أشعله!"]
});
nvLs("odd_lightOff", {
  karim: ["من أطفأ النور؟ ستيفن؟ أنا هنا يا بني!", "يا بني، أنا هنا! أشعل النور.", "هل تريد أن أتعثر؟ أشعل النور يا بني!"],
  layla: ["ستيفن؟ أطفأتَ النور وأنا هنا يا حبيبي!", "حبيبي، أشعل النور، لا أرى ما أفعل.", "النور يا ستيفن! أنا هنا!"],
  amir: ["ستيفن، أنا هنا. أشعل النور، لو سمحت.", "…النور يا ستيفن.", "أطفأتَ النور وأنا أعمل."]
});
nvLs("lightWake", {
  karim: ["ممم… من أشعل النور؟ أطفئه يا بني.", "ممم… ستيفن؟ النور… أطفئه."],
  layla: ["ممم… ستيفن؟ أطفئ النور يا حبيبي.", "ممم… النور يا حبيبي، أرجوك."],
  amir: ["ممم… أطفئ النور يا ستيفن.", "ستيفن… النور… سأعمى."],
  nadine: ["ممم… أبقِ المصباح الصغير فقط…", "ممم… النور قوي… أطفئ الكبير…"]
});
nvLs("odd_tvOff", {
  karim: ["يا بني! كنتُ أشاهد الأخبار!", "أطفأتَ التلفاز؟ كانت النشرة يا ستيفن!", "ستيفن! كنتُ أتابع!"],
  layla: ["ستيفن، كنتُ أشاهد يا حبيبي.", "أطفأته؟ حسنًا يا حبيبي… كان برنامجًا جميلًا."],
  amir: ["كنتُ أشاهد ذلك الوثائقي.", "…كنتُ أشاهد."],
  nadine: ["لا! كنتُ أشاهد! أشعله! أشعله!", "ستيفن! الحلقة لم تنتهِ!", "أمي! ستيفن أطفأ التلفاز!"]
});
nvLs("odd_chanChange", {
  karim: ["يا بني! أعد القناة، كانت النشرة!", "غيّرتَ القناة؟ كنتُ أتابع الأخبار!"],
  layla: ["ستيفن… كنتُ أتابع ذلك يا حبيبي.", "أعد القناة يا حبيبي، أرجوك."],
  amir: ["أعد القناة السابقة، لو سمحت.", "كنتُ أتابع."],
  nadine: ["لا! كانت حلقتي المفضلة!", "أعدها! أعدها! كانت الرسوم المتحركة!"]
});
// ---- النوم في النهار والتأخر ----
nvLs("odd_dayNap", {
  layla: ["تنام في النهار يا حبيبي؟ هل أنت مريض؟", "نَم قليلًا يا حبيبي، لكن لا تطل، وإلا لن تنام الليلة.", "حبيبي، هل أنت متعب؟ هل تريد أن أحضر لك شيئًا؟"],
  karim: ["قيلولة؟ نَم يا بني، لكن لا تطل.", "نِعم القيلولة يا بني! … لكن العصر قريب."],
  nadine: ["ستيفن نائم في النهار! كسول!", "شش… ستيفن نائم. سأرسم على وجهه! … أمزح."],
  amir: ["…ينام في النهار."]
});
nvLs("odd_lateOut", {
  karim: ["أين كنتَ يا بني حتى {tmw}؟ قلقنا عليك!", "ستيفن! الساعة {tmw}! أين كنت؟", "يا بني، هذا وقت يعود فيه الرجال إلى بيوتهم! أين كنت؟"],
  layla: ["يا حبيبي! أين كنت؟ قلبي كاد يتوقف!", "ستيفن! الحمد لله أنك عدت… أين كنت حتى {tmw}؟", "حبيبي، لماذا تأخرت؟ لم تخبر أحدًا!"],
  amir: ["تأخرتَ. أمي كانت قلقة.", "أين كنت؟ الساعة {tm}.", "أبي سأل عنك كثيرًا."],
  nadine: ["أين كنت؟ أمي سألت عنك مئة مرة!", "ستيفن! ظننتُ أن تنينًا أكلك!"]
});
nvLs("why_out", { all: ["أين كنت؟"], karim: ["أين كنتَ يا بني؟"], layla: ["أين كنتَ يا حبيبي؟"] });
nvLs("r_whereWas_friend", { karim: ["عند صديق؟ حسنًا، لكن أخبرنا في المرة القادمة يا بني.", "الأصدقاء خير، لكن البيت أولى في هذا الوقت يا بني."], layla: ["عند صديق؟ حسنًا يا حبيبي، لكن أخبرني قبل أن تتأخر.", "الحمد لله أنك بخير يا حبيبي، لكن اتصل في المرة القادمة."], amir: ["حسنًا.", "أخبر أبي على الأقل."], nadine: ["عند من؟ هل أعرفه؟"] });
nvLs("r_whereWas_walk", { karim: ["تتمشى في هذا الوقت؟ الشوارع ليست آمنة ليلًا يا بني.", "المشي جميل، لكن ليس حتى هذا الوقت."], layla: ["تتمشى ليلًا يا حبيبي؟ في هذا البرد؟ لا تفعلها مرة أخرى.", "يا حبيبي، الليل ليس للمشي وحدك."], amir: ["…أنا أيضًا أتمشى ليلًا أحيانًا. لكن أخبرهم.", "على الجسر الحديدي؟ … حسنًا."], nadine: ["في الظلام؟ ألم تخف؟"] });
nvLs("r_whereWas_secret", { karim: ["لا تريد أن تقول؟ … يا بني، أنا أبوك، أخاف عليك، لا أحاسبك.", "حسنًا… لكن لا أريد أن أسمع شيئًا من الجيران."], layla: ["لا تريد أن تقول يا حبيبي؟ … حسنًا، لكنني أدعو لك دائمًا.", "حسنًا يا حبيبي… المهم أنك بخير."], amir: ["حسنًا. لن أسأل.", "كلنا عندنا أسرار."], nadine: ["سر؟ أحب الأسرار! قل لي أنا فقط!"] });
nvLs("r_whereWas_sorry", { karim: ["لا بأس يا بني، المهم أنك بخير. لكن لا تكررها.", "الحمد لله على سلامتك، هذا ما يهم."], layla: ["لا بأس يا حبيبي، الحمد لله على سلامتك.", "تعال، هل أكلت؟ في المطبخ بقية العشاء."], amir: ["حسنًا.", "لا بأس."], nadine: ["سامحتك! لكن أحضر لي شيئًا في المرة القادمة!"] });
nvLs("odd_lateAwake", {
  layla: ["ما زلتَ مستيقظًا يا حبيبي؟ إنها {tmw}! نَم، غدًا يوم طويل.", "حبيبي، الساعة {tmw}… لماذا لم تنم؟", "يا حبيبي، السهر يتعب الجسد. اذهب ونَم."],
  karim: ["يا بني، النوم! الساعة {tmw}.", "ما زلتَ مستيقظًا؟ النوم سلطان يا ستيفن.", "نَم يا بني، الفجر قريب."],
  amir: ["ستيفن، نَم. الوقت متأخر.", "الساعة {tm} يا ستيفن. نَم."],
  nadine: ["لماذا أنت مستيقظ؟ أنا أيضًا لا أستطيع النوم…", "ستيفن؟ هل سمعتَ ذلك الصوت؟"]
});
nvLs("sleepTalk", {
  karim: ["ممم… فلافل… ساخنة…", "ممم… السمسم… أين السمسم…", "ممم… خمس دقائق أخرى…"],
  layla: ["ممم… الخيط الذهبي…", "ممم… الأولاد… تغطّوا…", "ممم…"],
  amir: ["ممم… المعادلة… خاطئة…", "ممم…", "ممم… المحاضرة…"],
  nadine: ["ممم… التنين… لا…", "ممم… ليا… انتظري…", "ممم… الدبدوب…"]
});
// ---------------------------------------------------------------------
// 34) ملاحظة أفعال ستيفن حين يرونه
// ---------------------------------------------------------------------
nvLs("obs_pray", {
  layla: ["الله يتقبل منك يا حبيبي… لا تعرف كم أفرحتني.", "تقبّل الله يا ستيفن! هكذا أحبك.", "الحمد لله… الله يثبتك يا حبيبي.", "ما شاء الله يا روحي! الله يتقبل."],
  karim: ["تقبّل الله يا بني! ما شاء الله.", "الله يتقبل منك يا ستيفن، هكذا يكون الرجال.", "ما شاء الله! الله يحفظك يا بني."],
  amir: ["تقبّل الله.", "…تقبّل الله يا ستيفن."],
  nadine: ["تقبّل الله يا ستيفن! سأخبر أمي!", "ما شاء الله! صليتَ!"]
});
nvLs("obs_eat", {
  karim: ["بالهناء والشفاء يا بني!", "صحتين يا بني، كُل جيدًا.", "كُل يا بني، الأكل بركة."],
  layla: ["بالهناء يا حبيبي، كُل جيدًا.", "بالهناء والشفاء يا روحي.", "[late] تأكل الآن يا حبيبي؟ لا بأس، لكن لا تنم مباشرة."],
  amir: ["بالهناء.", "بالهناء والشفاء."],
  nadine: ["ماذا تأكل؟ أعطني قليلًا!", "بالهناء! … هل يكفيني منه شيء؟"]
});
nvLs("obs_cook", {
  layla: ["تطبخ يا حبيبي؟ انتبه للنار، ولا تكثر الزيت!", "ما شاء الله، تطبخ! اكسر البيض برفق يا حبيبي.", "انتبه يا حبيبي، المقلاة ساخنة."],
  karim: ["ما شاء الله! طباخ جديد في البيت!", "تطبخ يا بني؟ لا تحرق المطبخ، أمك ستغضب."],
  amir: ["لا تحرق المطبخ.", "…رائحته جيدة."],
  nadine: ["ماذا تطبخ؟ أريد منه!", "بيض؟ أريد واحدة! بلا ملح!"]
});
nvLs("obs_sew", {
  layla: ["تخيط في ركني؟ ما شاء الله! انتبه للإبرة يا حبيبي.", "إن احتجتَ خيطًا ذهبيًا فاسألني، لا تأخذ منه وحدك.", "أحسنت يا حبيبي، الرقعة الصغيرة تحفظ الثوب الكبير."],
  karim: ["تخيط مثل أمك؟ ما شاء الله!", "يا بني، صرتَ خياطًا!"],
  amir: ["…تخيط؟ جيد.", "تعلّم من أمي، هي الأفضل."],
  nadine: ["علّمني! علّمني!", "ماذا تخيط؟ أريد أن أرى!"]
});
nvLs("obs_read", {
  layla: ["ما شاء الله، تقرأ! هذا ما أحبه.", "القراءة تنير العقل يا حبيبي."],
  karim: ["القراءة نور يا بني.", "ما شاء الله، تقرأ! أنا لم أكمل المدرسة، فاقرأ أنت عني."],
  amir: ["ماذا تقرأ؟ جيد.", "إن أعجبك الكتاب فعندي غيره."],
  nadine: ["ماذا تقرأ؟ هل فيها تنانين؟", "اقرأ لي بصوت عالٍ!"]
});
nvLs("obs_stick", {
  layla: ["ماذا لصقتَ على الثلاجة يا حبيبي؟ سأقرؤه.", "ورقة على الثلاجة؟ حسنًا يا حبيبي، سأراها."],
  karim: ["رسالة على الثلاجة؟ سأقرؤها بعد العمل.", "ماذا كتبتَ يا بني؟"],
  amir: ["ماذا كتبت؟"],
  nadine: ["ماذا كتبت؟ دعني أقرأ!", "ورقة جديدة! ماذا فيها؟"]
});
nvLs("obs_crumple", {
  layla: ["لماذا جعّدتَ الورقة يا حبيبي؟ كانت قائمة المشتريات!", "ستيفن! تلك قائمتي!"],
  karim: ["يا بني، تلك قائمة أمك!", "جعّدتها؟ أمك ستسأل عنها!"],
  amir: ["…كانت قائمة أمي.", "ستيفن، تلك القائمة."],
  nadine: ["ستيفن! أمي ستغضب!", "لماذا جعّدتها؟"]
});
nvLs("obs_brush", {
  layla: ["أحسنت يا حبيبي، دقيقتين على الأقل.", "أحسنت يا حبيبي، الأسنان أمانة."],
  nadine: ["أنا أيضًا فرّشتُ أسناني!", "لا تبتلع المعجون!"],
  karim: ["أحسنت يا بني."]
});
nvLs("obs_lightOn", { nadine: ["شكرًا ستيفن! النور أفضل!", "أخيرًا! النور!"], layla: ["شكرًا يا حبيبي."], karim: ["أحسنت يا بني."], amir: ["شكرًا."] });
// ---------------------------------------------------------------------
// 35) التحيات العفوية: أول لقاء في الصباح، والمساء، وبعد غياب، وحين يخرجون أو يعودون
// ---------------------------------------------------------------------
nvLs("g_morning", {
  karim: ["صباح الخير يا بني!", "صباح الخير يا ستيفن، هل نمتَ جيدًا؟", "[cold] صباح الخير يا بني، البس جيدًا، الجو بارد.", "[fri] صباح الخير يا بني، جمعة مباركة!", "صباح الخير يا بطل!", "[rain] صباح الخير! صباح ممطر مبارك يا بني.", "[snow] صباح الخير! انظر إلى الثلج يا بني!"],
  layla: ["صباح الخير يا حبيبي، الفطور جاهز.", "[spre] صباح الخير يا حبيبي، أسرع، لا تتأخر.", "صباح الخير يا روحي، هل نمتَ جيدًا؟", "[cold] صباح الخير يا حبيبي، البس شيئًا دافئًا.", "[fri] صباح الخير يا حبيبي، جمعة مباركة، لا تنسَ سورة الكهف.", "صباح الخير يا ستيفن، الله يصبحك بالخير."],
  amir: ["صباح الخير.", "صباح الخير يا ستيفن.", "[tired] صباح… الخير.", "[sch] صباح الخير. عندي محاضرة باكرة."],
  nadine: ["صباح الخير يا ستيفن! حلمتُ حلمًا عجيبًا!", "صباح الخير! هل رأيتَ دبدوبي؟", "[spre] صباح الخير… لا أريد المدرسة!", "[wkend] صباح الخير! اليوم عطلة!", "[snow] صباح الخير! ثلج! ثلج!"]
});
nvLs("g_evening", {
  karim: ["مساء الخير يا بني!", "مساء الخير يا ستيفن، كيف كان يومك؟", "[tired] مساء الخير يا بني… يوم طويل.", "مساء الخير والسرور!"],
  layla: ["مساء الخير يا حبيبي.", "مساء الخير يا روحي، هل أكلتَ شيئًا؟", "مساء الخير يا ستيفن، العشاء بعد قليل."],
  amir: ["مساء الخير.", "مساء الخير يا ستيفن."],
  nadine: ["مساء الخير يا ستيفن!", "مساء الخير! هل تريد أن ترى رسمتي؟"]
});
nvLs("g_seeAgain", {
  karim: ["أين كنتَ يا بني؟ لم أرك منذ مدة.", "ستيفن! أين اختفيت؟", "أهلًا يا بني، أين كنت؟"],
  layla: ["أين كنت يا حبيبي؟ هل أكلت؟", "ستيفن! لم أرك منذ ساعات يا حبيبي.", "حبيبي، أين كنت؟ اشتقتُ إليك."],
  amir: ["أهلًا.", "أين كنت؟"],
  nadine: ["ستيفن! أين كنت؟ كنتُ أبحث عنك!", "أخيرًا! أين كنت؟"]
});
nvLs("g_pBack", {
  karim: ["أهلًا يا بني! الحمد لله على السلامة.", "عدتَ يا بني؟ الحمد لله على السلامة.", "[late] أهلًا يا بني… تأخرت."],
  layla: ["الحمد لله على السلامة يا حبيبي.", "أهلًا يا حبيبي، الحمد لله على سلامتك. هل أنت جائع؟", "[cold] عدتَ يا حبيبي؟ تعال تدفأ، الجو بارد."],
  amir: ["أهلًا. عدت.", "الحمد لله على السلامة."],
  nadine: ["ستيفن عاد! ماذا أحضرتَ لي؟", "أهلًا! أين كنت؟ أخبرني!"]
});
nvLs("g_leaving", {
  karim: ["[y_cart] سأخرج إلى العربة يا بني، ادعُ لي بالرزق.", "[y_cart] أنا ذاهب إلى العربة، انتبه للبيت يا بني.", "[y_nei] هيا إلى دار الجيران يا بني، لا تتأخر.", "[y_out] سأخرج قليلًا يا بني، في أمان الله.", "[y_shop] سأذهب إلى سلة الجيران، هل تريد شيئًا يا بني؟"],
  layla: ["[y_shop] سأذهب إلى سلة الجيران يا حبيبي، هل تريد شيئًا؟", "[y_shop] سأتسوق قليلًا يا حبيبي، لن أتأخر.", "[y_nei] هيا يا حبيبي، الجيران ينتظروننا، البس شيئًا دافئًا.", "[y_out] سأخرج قليلًا يا حبيبي، في أمان الله."],
  amir: ["[y_uni] أنا ذاهب إلى الجامعة.", "[y_uni] سأذهب إلى كاليدور. أراك مساءً.", "[y_bridge] سأمشي قليلًا. لن أتأخر.", "[y_nei] سأسبقكم إلى دار الجيران.", "[y_out] أنا خارج."],
  nadine: ["[y_school] أنا ذاهبة إلى المدرسة! إلى اللقاء!", "[y_school] إلى اللقاء يا ستيفن! سأحكي لك ما يحدث في المدرسة!", "[y_nei] هيا إلى دار الجيران! سأجلس بجانبك!", "[y_out] إلى اللقاء!"]
});
nvLs("g_back", {
  karim: ["السلام عليكم! عدتُ يا أهل البيت!", "[y_sold] السلام عليكم! بعتُ اليوم كثيرًا والحمد لله!", "[y_bad] السلام عليكم… يوم بطيء اليوم، والحمد لله على كل حال.", "السلام عليكم يا بني!"],
  layla: ["السلام عليكم، عدتُ يا حبيبي.", "[y_shop] السلام عليكم، ساعدني في حمل الأكياس يا حبيبي!", "السلام عليكم يا ستيفن."],
  amir: ["السلام عليكم.", "السلام عليكم يا ستيفن.", "[tired] السلام عليكم… يوم طويل."],
  nadine: ["السلام عليكم! عدتُ! هل اشتقتم إليّ؟", "السلام عليكم يا ستيفن! تعرف ماذا حدث اليوم؟", "[tired] السلام عليكم… المدرسة متعبة."]
});
nvLs("r_gmBack", { karim: ["نوّر الله أيامك يا بني.", "الله يصبحك بالخير يا بني."], layla: ["الله يصبحك بالخير يا حبيبي.", "صباحك سعيد يا روحي."], amir: ["…صباح الخير."], nadine: ["صباحك سعيد يا ستيفن!"] });
nvLs("r_geBack", { karim: ["الله يمسيك بالخير يا بني."], layla: ["الله يمسيك بالخير يا حبيبي."], amir: ["مساء الخير."], nadine: ["مساؤك سعيد!"] });
nvLs("r_hamdBack", { karim: ["الله يسلمك يا بني.", "الله يسلمك، وكيف كان يومك أنت؟"], layla: ["الله يسلمك يا حبيبي.", "الله يسلمك يا روحي."], amir: ["الله يسلمك."], nadine: ["الله يسلمك! هل اشتقتَ إليّ؟"] });
nvLs("r_amanBack", { karim: ["في أمان الله يا بني، انتبه للبيت.", "الله يحفظك يا بني."], layla: ["في أمان الله يا حبيبي.", "الله يحفظك يا روحي."], amir: ["إلى اللقاء."], nadine: ["إلى اللقاء! لا تنسَني!"] });
nvLs("r_salamBack", { karim: ["الله يحفظك يا بني."], layla: ["الله يرضى عليك يا حبيبي."], amir: ["…"], nadine: ["أنت مهذب اليوم!"] });
// ---------------------------------------------------------------------
// 36) تحيات أفراد العائلة بعضهم لبعض (سطر ورد)
// ---------------------------------------------------------------------
nvLs("gf_morning", {
  all: ["صباح الخير {O}.", "[tired] صباح الخير {O}… لم أنم جيدًا."],
  karim: ["[o_layla] صباح الخير يا أم أمير، الله يصبحك بالخير.", "[o_nadine] صباح الخير يا أميرة البيت!", "[o_amir] صباح الخير يا دكتور المستقبل!", "[o_nadine spre] صباح الخير يا ابنتي، هيا، المدرسة!"],
  layla: ["[o_karim] صباح الخير يا أبا أمير، الفطور جاهز.", "[o_nadine spre] صباح الخير يا حبيبتي، هيا، المدرسة!", "[o_amir sch] صباح الخير يا حبيبي، لا تفوّت الحافلة.", "[o_nadine] صباح الخير يا حبيبتي، هل نمتِ جيدًا؟"],
  amir: ["[o_layla] صباح الخير يا أمي.", "[o_karim] صباح الخير يا أبي.", "[o_nadine] صباح الخير يا نادين."],
  nadine: ["[o_karim] صباح الخير يا أبي! هل ستحضر لي فلافل اليوم؟", "[o_layla] صباح الخير يا أمي!", "[o_amir] صباح الخير يا أمير! … هل أنت نائم وأنت تمشي؟"]
});
nvLs("gf_morningR", {
  all: ["صباح النور {O}."],
  karim: ["[o_layla] صباح النور يا أم أمير.", "[o_nadine] صباح النور يا ابنتي، الله يحفظك.", "[o_amir] صباح النور يا أمير."],
  layla: ["[o_karim] صباح النور يا أبا أمير.", "[o_nadine] صباح النور يا حبيبتي.", "[o_amir] صباح النور يا حبيبي."],
  amir: ["[o_karim] صباح النور يا أبي.", "[o_layla] صباح النور يا أمي.", "[o_nadine] …صباح النور."],
  nadine: ["[o_karim] صباح النور يا أبي!", "[o_layla] صباح النور يا أمي!", "[o_amir] صباح النور يا أمير النائم!"]
});
nvLs("gf_back", {
  all: ["الحمد لله على السلامة {O}."],
  karim: ["[o_nadine] أهلًا بابنتي! ماذا تعلمتِ اليوم؟", "[o_amir] أهلًا يا أمير! كيف كانت الجامعة؟", "[o_layla] أهلًا يا أم أمير، هل وجدتِ كل ما تريدين؟"],
  layla: ["[o_karim] الحمد لله على السلامة يا أبا أمير، كيف كان البيع؟", "[o_nadine] أهلًا يا حبيبتي! كيف كانت المدرسة؟", "[o_amir] أهلًا يا حبيبي، هل أكلتَ في الجامعة؟", "[o_amir cold] أهلًا يا حبيبي، تعال تدفأ، الجو بارد."],
  amir: ["[o_karim] الحمد لله على السلامة يا أبي.", "[o_nadine] أهلًا يا نادين."],
  nadine: ["[o_karim] أبي! أبي عاد!", "[o_amir] أمير عاد! هل أحضرتَ لي شيئًا من كاليدور؟", "[o_layla] أمي! ماذا اشتريتِ؟"]
});
nvLs("gf_backR", {
  all: ["الله يسلمك {O}."],
  karim: ["[o_layla] الله يسلمك يا أم أمير، الحمد لله، البيع لا بأس به.", "[o_nadine] الله يسلمك يا ابنتي!", "[o_layla cold] الله يسلمك… البرد اليوم أبعد الزبائن."],
  layla: ["[o_karim] الله يسلمك يا أبا أمير، وجدتُ كل شيء والحمد لله.", "[o_nadine] الله يسلمك يا حبيبتي."],
  amir: ["[o_layla] الله يسلمك يا أمي، أكلتُ هناك.", "[o_karim] الله يسلمك يا أبي. كانت عادية.", "[o_nadine] لا، لم أحضر شيئًا."],
  nadine: ["[o_layla] جيدة! تعلمنا شيئًا عن النجوم!", "[o_karim] الله يسلمك يا أبي! تعلمتُ الكسور!", "[o_layla] متعبة… لكنها جيدة."]
});
nvLs("gf_hi", { all: ["أهلًا {O}."], nadine: ["[o_amir] أمير! تعال انظر!", "[o_karim] أبي! تعال!"], karim: ["[o_nadine] أهلًا بابنتي الحلوة!"] });
nvLs("gf_hiR", { all: ["أهلًا {O}."], amir: ["[o_nadine] ماذا تريدين يا نادين؟"], layla: ["[o_karim] أهلًا يا أبا أمير."] });
nvLs("gf_night", {
  all: ["{تصبح/تصبحين} على خير {O}."],
  layla: ["[o_nadine] تصبحين على خير يا حبيبتي، اقرئي أذكارك.", "[o_amir] تصبح على خير يا حبيبي، لا تسهر على الحاسوب.", "[o_karim] تصبح على خير يا أبا أمير."],
  karim: ["[o_nadine] تصبحين على خير يا ابنتي، أحلامًا سعيدة.", "[o_amir] تصبح على خير يا أمير، لا تطل السهر.", "[o_layla] تصبحين على خير يا أم أمير."],
  nadine: ["[o_layla] تصبحين على خير يا أمي! … اتركي الضوء الصغير.", "[o_karim] تصبح على خير يا أبي!"],
  amir: ["[o_layla] تصبحين على خير يا أمي.", "[o_karim] تصبح على خير يا أبي."]
});
nvLs("gf_nightR", { all: ["{وأنت/وأنتِ} من أهله {O}."], nadine: ["[o_amir] وأنت من أهله… لا تشخر!"] });
// ---------------------------------------------------------------------
// 37) الرعاية: ليلى (وكريم أحيانًا) تلاحظ جوع ستيفن وبرده ونعاسه وألمه
// ---------------------------------------------------------------------
nvLs("care_hungry", {
  layla: ["[y_food] حبيبي، تبدو جائعًا. هل أقلي لك بيضتين؟", "هل أنت جائع يا ستيفن؟ وجهك شاحب.", "يا حبيبي، هل أنت جائع؟ أحضّر لك شيئًا تأكله؟", "[y_food] في المطبخ {x} يا حبيبي… هل أنت جائع؟"],
  karim: ["هل أنت جائع يا بني؟ لا تبقَ على معدة فارغة.", "تبدو جائعًا يا بني، هل تريد أن تأكل شيئًا؟"]
});
nvLs("care_cold", {
  layla: ["يا حبيبي، أنت ترتجف! البس معطفك.", "البرد سيمرضك يا ستيفن، البس شيئًا دافئًا.", "حبيبي، أين ملابسك الثقيلة؟ الجو بارد جدًا."],
  karim: ["البس جيدًا يا بني، البرد لا يرحم.", "يا بني، أنت ترتجف! البس شيئًا."]
});
nvLs("care_hot", { layla: ["حبيبي، أنت متعرق، اشرب ماءً وخفف ملابسك.", "الحر شديد يا حبيبي، لا تلبس هذا الثقيل."], karim: ["خفف ملابسك يا بني، الجو حار."] });
nvLs("care_sleepy", { layla: ["عيناك تكادان تنغلقان يا حبيبي، اذهب ونَم.", "حبيبي، أنت متعب، نَم قليلًا."], karim: ["نَم يا بني، تبدو متعبًا.", "عيناك حمراوان يا بني، النوم!"] });
nvLs("care_thirsty", { layla: ["شفتاك جافتان يا حبيبي، هل أصب لك كأس ماء؟", "حبيبي، هل أنت عطشان؟"], karim: ["هل أنت عطشان يا بني؟ اشرب ماءً."] });
nvLs("care_hurt", { layla: ["ما بك يا حبيبي؟ هل تؤلمك؟ دعني أرى.", "ستيفن! ماذا حدث لك؟ تعال أرني!"], karim: ["ما بك يا بني؟ هل أصبتَ؟", "تعال يا بني، أرني ما حدث."], nadine: ["ستيفن! هل أنت بخير؟"], amir: ["هل أنت بخير؟"] });
nvLs("r_careOk", { layla: ["الله يرضى عليك يا حبيبي.", "أحسنت يا روحي."], karim: ["أحسنت يا بني."], amir: ["جيد."], nadine: ["جيد!"] });
nvLs("r_careFine", { layla: ["أنت تقول «بخير» دائمًا… لكنني أمك، وأعرفك.", "حسنًا يا حبيبي… لكن انتبه لنفسك."], karim: ["بخير؟ حسنًا يا بني، أنت أدرى.", "الرجال يقولون «بخير» دائمًا يا بني!"], amir: ["حسنًا."], nadine: ["متأكد؟"] });
// ---------------------------------------------------------------------
// 38) مبادرات الكلام: سؤال ليلى عن الصلاة، شاي كريم، ألغاز نادين وقصصها ورسومها، ومعلومات أمير
// ---------------------------------------------------------------------
nvLs("idle_prayAsk", {
  layla: ["ستيفن يا حبيبي، هل صليتَ {p}؟", "[p_fajr] حبيبي، هل صليتَ الفجر اليوم؟", "حبيبي، {p} لا تنتظر أحدًا… هل صليت؟", "يا حبيبي، هل صليتَ {p}؟ أنا أسأل لأنني أحبك."],
  karim: ["يا بني، هل صليتَ {p}؟", "صليتَ {p} يا بني؟"]
});
nvLs("r_prayAskYes", { layla: ["الحمد لله يا حبيبي، الله يتقبل منك.", "[y_saw] رأيتك، الحمد لله يا حبيبي.", "الله يرضى عليك يا روحي."], karim: ["ما شاء الله يا بني، الله يتقبل.", "أحسنت يا بني."] });
nvLs("r_prayAskNo", { layla: ["صلِّ يا حبيبي قبل أن يفوت وقتها، الصلاة راحة.", "يا حبيبي… لا تؤخرها، أرجوك.", "الصلاة نور يا حبيبي، قم الآن."], karim: ["قم يا بني، الصلاة لا تنتظر.", "صلِّ يا بني، ثم افعل ما شئت."] });
nvLs("r_prayAskNow", { layla: ["الله يرضى عليك يا حبيبي!", "أحسنت يا روحي، توضأ جيدًا."], karim: ["على بركة الله يا بني!"] });
nvLs("idle_tea", { karim: ["شاي بالنعناع يا بني؟ سأحضّر إبريقًا الآن.", "ما رأيك بكأس شاي بالنعناع يا ستيفن؟", "[cold] البرد لا يطرده إلا الشاي بالنعناع! أحضّر لك كأسًا؟", "[eve] الشاي بعد العشاء سنّة البيت! هل تريد؟"] });
nvLs("r_teaYes", { karim: ["على بركة الله! دقائق ويكون جاهزًا.", "هذا ابني! سأحضّره الآن."] });
nvLs("r_teaNo", { karim: ["كما تشاء يا بني، لكنك لا تعرف ما يفوتك!", "حسنًا، أكثر لي إذن!"] });
nvLs("idle_story", { nadine: ["ستيفن! هل تريد أن أحكي لك قصة؟", "عندي قصة جديدة! هل تسمعها؟", "ستيفن، تعال! سأحكي لك قصة عن تنين!"] });
nvLs("r_storyNo", { nadine: ["حسنًا… لكنها كانت قصة رائعة!", "أنت لا تعرف ما يفوتك!"] });
nvLs("idle_riddle", { nadine: ["ستيفن! عندي لغز!", "هل تحب الألغاز؟ عندي واحد!", "سأسألك لغزًا، ركّز!"] });
nvLs("idle_drawShow", { nadine: ["ستيفن! انظر! رسمتُ {x}!", "انظر إلى رسمتي يا ستيفن! هل تعرف ما هي؟", "رسمتُ شيئًا! تعال انظر!"] });
nvLs("why_draw", { nadine: ["هل أعجبتك؟"] });
nvLs("r_drawYes", { nadine: ["حقًا؟ سأرسم لك واحدة أخرى!", "شكرًا! أنت أفضل أخ!", "سأعلقها على باب غرفتي!"] });
nvLs("r_drawWhat", { nadine: ["إنها {x}! ألا ترى؟", "{x}! واضحة جدًا!", "أنت لا تفهم في الفن!"] });
nvLs("idle_fact", { amir: ["هل تعلم أن ضوء الشمس يحتاج ثماني دقائق تقريبًا ليصل إلينا؟", "هل تعلم أن الماء يتمدد حين يتجمد؟ لهذا تنفجر الأنابيب في الشتاء.", "هل تعلم أن قلبك ينبض نحو مئة ألف مرة في اليوم؟", "هل تعلم أن الصوت لا ينتقل في الفراغ؟", "هل تعلم أن البرق أسخن من سطح الشمس؟", "هل تعلم أن المغناطيس يفقد قوته إذا سخّنته كثيرًا؟", "هل تعلم أن الفلافل تطفو حين تنضج؟ الهواء داخلها يجعلها أخف من الزيت.", "هل تعلم أن الثلج ليس أبيض؟ إنه شفاف، لكنه يعكس الضوء."] });
nvLs("idle_advice", { layla: ["حبيبي، لا تنسَ أذكار المساء.", "يا حبيبي، اشرب ماءً كثيرًا اليوم.", "[cold] حبيبي، لا تخرج بشعر مبلل، ستمرض.", "يا حبيبي، رتّب سريرك، الله يرضى عليك.", "[fri] حبيبي، اقرأ سورة الكهف اليوم."], karim: ["يا بني، الرجل بكلمته. لا تعد بشيء لا تستطيعه.", "يا بني، أعطِ الناس ابتسامتك، فهي صدقة.", "يا بني، الرزق على الله، لكن العمل علينا."] });
nvLs("idle_prices", { karim: ["سمعتُ في السوق أن الأسعار سترتفع مرة أخرى… الله يعين الناس.", "الزيت صار غاليًا يا بني، والفلافل تشرب الزيت شربًا!", "بعض الزبائن يأخذون ويقولون «غدًا أدفع»… وغدًا لا يأتي أبدًا!"] });
nvLs("idle_school", { nadine: ["[sch] ليا قالت لي اليوم شيئًا مضحكًا جدًا!", "[sch] المعلمة أعطتنا واجبًا طويلًا… لا أحب الكسور.", "[sch] رسمتُ زهرة على غلاف دفتري في الحصة! لا تخبر أمي!", "[sch] عندنا اختبار قريبًا… أتمنى ألا يكون صعبًا."] });
nvLs("idle_uni", { amir: ["[sch] المحاضرة اليوم كانت طويلة… لكنني تعلمتُ شيئًا جديدًا.", "[sch] مكتبة كاليدور كانت مزدحمة اليوم.", "أحيانًا أشتاق إلى كاليدور كما كانت حين كنا نعيش هناك… لا تهتم."] });

// ---------------------------------------------------------------------
// 39) المواعيد والخروج والعلاقات والتعليم
// ---------------------------------------------------------------------
nvLs("r_goHome", { karim: ["نحن في البيت أصلًا يا بني!"], layla: ["نحن في البيت أصلًا يا حبيبي."], amir: ["نحن في البيت أصلًا يا ستيفن."], nadine: ["نحن في البيت أصلًا! هل نسيت؟"] });
nvLs("r_goAway", {
  karim: ["[y_cart] عند {x} أكون عند العربة يا بني، الرزق لا ينتظر.", "عند {x} عندي عمل يا بني، ليتني أستطيع."],
  layla: ["عند {x} عندي عمل في البيت يا حبيبي.", "[y_shop] عند {x} أكون في سلة الجيران على الأرجح."],
  amir: ["[y_uni] عند {x} أكون في كاليدور. ليتني أستطيع.", "عند {x} أكون مشغولًا."],
  nadine: ["[y_school] عند {x} أكون في المدرسة!", "عند {x}؟ لا أستطيع!"]
});
nvLs("r_goSleep", { karim: ["عند {x}؟ سأكون نائمًا يا بني، الفجر ينتظرني."], layla: ["عند {x}؟ سأكون نائمة يا حبيبي."], amir: ["عند {x}؟ سأكون نائمًا حينها."], nadine: ["عند {x}؟ أمي ترسلني إلى النوم قبل ذلك!"] });
nvLs("r_goNo", { karim: ["لا يا بني، ليس الآن."], layla: ["لا يا حبيبي، لا أستطيع."], amir: ["لا، شكرًا."], nadine: ["لا! لا أريد!"] });
nvLs("r_goDup", { all: ["عندنا موعد إلى {pl} عند {x} أصلًا."], karim: ["اتفقنا يا بني، {pl} عند {x}، هل نسيت؟"], nadine: ["اتفقنا من قبل! {pl} عند {x}!"] });
nvLs("r_goLate", { karim: ["عند {x}؟ الوقت متأخر يا بني."], layla: ["عند {x}؟ الوقت متأخر جدًا يا حبيبي."], amir: ["عند {x}؟ هذا متأخر."], nadine: ["عند {x}؟ أمي لن تسمح!"] });
nvLs("r_goOk", {
  karim: ["على بركة الله! {pl} عند {x}، لا تنسَ.", "اتفقنا يا بني، {pl} عند {x}."],
  layla: ["حسنًا يا حبيبي، {pl} عند {x}. سأكون جاهزة.", "إن شاء الله، {pl} عند {x}."],
  amir: ["حسنًا، نذهب إلى {pl} عند {x}. ذكّرني.", "اتفقنا. {pl} عند {x}."],
  nadine: ["نعم! {pl} عند {x}! سأكون جاهزة قبلك!", "مغامرة! {pl} عند {x}!"]
});
nvLs("apptGo", { karim: ["حان موعدنا إلى {pl} يا بني. أنا جاهز، هيا."], layla: ["حان موعدنا إلى {pl} يا حبيبي. هيا."], amir: ["حان موعدنا إلى {pl}. أنا جاهز، هيا."], nadine: ["ستيفن! حان الموعد! {pl}! هيا هيا!"] });
nvLs("r_goingHome", { all: ["أنت في البيت أصلًا."], nadine: ["أنت في البيت أصلًا! أين ستذهب؟"] });
nvLs("r_goingLate", {
  karim: ["الآن يا بني؟ الساعة {tmw}! لا، الوقت متأخر.", "في هذا الوقت؟ لا يا بني، البيت أولى."],
  layla: ["الآن يا حبيبي؟ في هذا الوقت؟ لا تخرج، أرجوك.", "يا حبيبي، الساعة {tmw}… ابقَ في البيت."],
  amir: ["الآن؟ الوقت متأخر يا ستيفن. أبي لن يرضى."],
  nadine: ["الآن؟ في الظلام؟ لا تذهب!"]
});
nvLs("r_goingRain", { karim: ["إنها تمطر يا بني، خذ ما يقيك المطر."], layla: ["إنها تمطر يا حبيبي، لا تخرج دون ما يقيك."], amir: ["إنها تمطر في الخارج. خذ معك ما يقيك من المطر."], nadine: ["إنها تمطر! ستبتل!"] });
nvLs("r_goingCold", { karim: ["الجو بارد في الخارج يا بني، {T} درجات. البس شيئًا أثقل."], layla: ["حبيبي، الجو بارد في الخارج، {T} درجات، وملابسك خفيفة! البس معطفك."], amir: ["الجو بارد في الخارج ({T} درجات)، وملابسك لا تدفئ. البس شيئًا أثقل."], nadine: ["ستتجمد! البس معطفك!"] });
nvLs("r_goingOk", {
  karim: ["في أمان الله يا بني، لا تتأخر.", "سلّم على من تلقاه هناك يا بني.", "[y_shop] إن مررتَ بسلة الجيران، سلّم على ديميتري."],
  layla: ["في أمان الله يا حبيبي، انتبه لنفسك.", "لا تتأخر يا حبيبي.", "[y_shop] سلة الجيران؟ اشترِ لنا ما على ورقة الثلاجة إذن!", "[y_nei] سلّم على الجيران يا حبيبي."],
  amir: ["حسنًا. انتبه لنفسك.", "حسنًا، استمتع. لا تتأخر.", "[y_bridge] الجسر الحديدي؟ … جميل في الليل."],
  nadine: ["خذني معك! … حسنًا، أحضر لي شيئًا.", "إلى اللقاء! لا تتأخر!"]
});
nvLs("r_invite", {
  karim: ["تدعوني إلى بيتي؟ ها ها! أنا رب هذا البيت يا بني!", "منزلك؟ يا بني، هذا بيتنا جميعًا! … لكنني سأكون هنا عند {x}."],
  layla: ["تدعوني إلى بيتنا يا حبيبي؟ أنت لطيف… سأكون هنا عند {x} إن شاء الله.", "بيتك هو بيتي يا روحي!"],
  amir: ["منزلك هو منزلي يا ستيفن… نحن نعيش معًا!", "[y_away] منزلك هو منزلي يا ستيفن… ثم إنني أكون في كاليدور في ذلك الوقت."],
  nadine: ["تدعوني إلى بيتنا؟ هل ستقيم حفلة؟ سآتي!", "ها ها! نحن نعيش هنا يا ستيفن!"]
});
nvLs("r_friday", {
  karim: ["طبعًا! عشاء الجمعة في دار الجيران عند السابعة، وأنا من يوزع الفلافل!", "كل جمعة يا بني، كل جمعة! الفلافل للجيران مجانًا."],
  layla: ["إن شاء الله يا حبيبي، نذهب كلنا معًا كالعادة.", "طبعًا يا حبيبي، وسأحمل معي شيئًا من الحلوى للجيران."],
  amir: ["عشاء الجمعة في دار الجيران عند السابعة؟ ربما، إن أنهيتُ دراستي. أبي يوزع فلافله هناك كل جمعة على كل حال."],
  nadine: ["نعم! فلافل أبي! لا أفوّته أبدًا!", "طبعًا! هل ستأتي أنت؟"]
});
nvLs("r_match", {
  karim: ["مباراة؟ سأشجعك من بعيد يا بني، إن لم يشغلني العمل.", "في الصيف؟ إن شاء الله، العربة تنتظر قليلًا من أجلك."],
  layla: ["مباراة؟ انتبه لنفسك يا حبيبي، ولا تتسخ ملابسك كثيرًا!", "أنا لا أفهم في الكرة يا حبيبي، لكنني سأدعو لك."],
  amir: ["[close] مباراة في ملعب الحصى؟ ربما. أخبرني بموعدها حين يقترب الصيف.", "[!close] سأرى… لا أعدك بشيء."],
  nadine: ["مباراة؟ سآتي وأشجعك! بصوت عالٍ جدًا!", "هل يمكنني أن ألعب أيضًا؟"]
});
// العلاقات: أجزاء تُركّب من أرقام الشخصية نفسها
nvLs("rel_close", { all: ["{أنا قريب منه جدًا/أنا قريب منها جدًا}."], layla: ["{هو حبيبي/هي حبيبتي}، {ولا أحد مثله/ولا أحد مثلها}."], karim: ["{هو سندي/هي نور عيني}."], nadine: ["{أحبه كثيرًا!/أحبها كثيرًا!}"] });
nvLs("rel_good", { all: ["{علاقتي به جيدة/علاقتي بها جيدة}."], nadine: ["{هو لطيف/هي لطيفة}… أحيانًا!"] });
nvLs("rel_mid", { all: ["علاقتنا عادية."], nadine: ["لا أعرف… عادية."] });
nvLs("rel_far", { all: ["لسنا قريبين كما أتمنى."], karim: ["نحتاج أن نجلس معًا أكثر."] });
nvLs("rel_noTrust", { all: ["{لكنني لا أبوح له بكل شيء/لكنني لا أبوح لها بكل شيء}."] });
nvLs("rel_annoy", { all: ["{وأحيانًا يزعجني/وأحيانًا تزعجني}."], nadine: ["{لكنه يزعجني أحيانًا!/لكنها تزعجني أحيانًا!}"], layla: ["{ويتعبني أحيانًا، لكنه في قلبي/وتتعبني أحيانًا، لكنها في قلبي}."] });
nvLs("rel_self", { karim: ["علاقتي بنفسي؟ ها ها! جيدة والحمد لله."], layla: ["بنفسي؟ يا حبيبي، الأم لا تفكر بنفسها."], amir: ["…سؤال فلسفي."], nadine: ["بنفسي؟ أنا أحب نفسي!"] });
nvLs("rel_unk", { all: ["لا أعرفه جيدًا."], karim: ["لا أعرفه كثيرًا يا بني."] });
nvLs("teachOffer", { amir: ["هل تريد أن أعلمك شيئًا في {x}؟", "عندي فكرة جميلة في {x}، أعلمك إياها؟"] });
nvLs("r_teachMe", { amir: ["[y_busy] لاحقًا، أنا مشغول الآن.", "حسنًا. في أي مادة؟"], karim: ["أعلمك؟ أعلمك كيف تصنع فلافل لا تتفتت في الزيت! السر في الحمص المنقوع جيدًا.", "أعلمك شيئًا يا بني؟ الكلمة الطيبة تبيع أكثر من الفلافل."], layla: ["أعلمك الخياطة؟ تعال إلى ركني يا حبيبي، الإبرة أولًا، ثم الخيط.", "أعلمك الطبخ؟ أول درس: البصل يُقلى حتى يذهب لونه، لا حتى يحترق."], nadine: ["أعلمك الرسم! ارسم دائرة… الآن أضف بتلات… صارت زهرة!", "أعلمك لغزًا!"] });
// الكلام مع من هو بعيد أو في غرفة أخرى
nvLs("r_far", { karim: ["ماذا تقول يا بني؟ تعال هنا، لا أسمعك جيدًا!"], layla: ["ماذا يا حبيبي؟ لا أسمعك، تعال."], amir: ["ماذا؟ لا أسمعك."], nadine: ["ماذا؟ لا أسمع! تعال!"] });
nvLs("r_heardYes", { karim: ["نعم يا بني؟"], layla: ["نعم يا حبيبي؟"], amir: ["نعم؟"], nadine: ["نعم؟ ماذا؟"] });
// حين يناديه ستيفن باسمه فقط
nvLs("r_name", {
  karim: ["نعم يا بني؟", "لبيك يا ستيفن!", "نعم؟ ماذا تريد يا بني؟"],
  layla: ["نعم يا حبيبي؟", "نعم يا روحي؟", "ها أنا يا حبيبي."],
  amir: ["نعم؟", "ماذا؟", "نعم يا ستيفن؟"],
  nadine: ["نعم؟ نعم؟", "ماذا تريد؟", "أنا هنا!"]
});
// المزاح واللعب
nvLs("r_tease", {
  karim: ["أنا كسول؟ أنا أقف عند العربة من الصباح يا بني!", "كسول؟ ها ها! انتظر حتى تعمل مثلي!"],
  layla: ["أنا كسولة؟ من يطبخ ويغسل ويخيط إذن؟", "كسولة؟ يا حبيبي، أنا أول من يستيقظ وآخر من ينام!"],
  amir: ["كسول؟ أنا أدرس اثنتي عشرة ساعة يا ستيفن.", "…لن أرد على هذا."],
  nadine: ["أنا لستُ كسولة! أنت الكسول!", "أنا؟ أنت الذي ينام في النهار!"]
});
nvLs("r_compl", {
  karim: ["شكرًا يا بني! {x} قديم، لكنه ما زال يقاوم.", "ها ها! أبوك أنيق دائمًا!"],
  layla: ["شكرًا يا حبيبي، الله يسعدك.", "كلامك أجمل يا روحي."],
  amir: ["…شكرًا.", "شكرًا. لم أنتبه لما ألبس أصلًا."],
  nadine: ["حقًا؟ اخترتُه بنفسي!", "أعرف! أنا أنيقة!"]
});
nvLs("r_drawMe", { nadine: ["[y_ok] سأرسمك! لا تتحرك! … حسنًا، تحرك، سأرسمك من ذاكرتي!", "[y_busy] بعد قليل! أنا مشغولة!", "[y_noPens] أقلامي ليست هنا!"], all: ["أنا لا أجيد الرسم. اسأل نادين."] });
nvLs("r_play", { nadine: ["نعم! لنلعب! عندي لغز!", "لنلعب لعبة الألغاز!"], karim: ["ألعب؟ أنا ألعب مع الزبائن طوال اليوم يا بني! ها ها!"], layla: ["العب مع أختك يا حبيبي، أنا مشغولة."], amir: ["ليس الآن."] });
// أوامر الضوء والتلفاز بأيديهم
nvLs("r_tvOn", { karim: ["[y_do] حسنًا يا بني.", "[y_dead] التلفاز لا يعمل يا بني."], layla: ["[y_do] حسنًا يا حبيبي.", "[y_dead] التلفاز لا يعمل."], amir: ["[y_do] حسنًا.", "[y_dead] لا يعمل."], nadine: ["[y_do] نعم! الرسوم المتحركة!", "[y_dead] التلفاز معطل!"] });
nvLs("r_tvOn", { karim: ["[y_already] التلفاز يعمل أصلًا يا بني!"], layla: ["[y_already] إنه يعمل يا حبيبي."], amir: ["[y_already] إنه يعمل."], nadine: ["[y_already] إنه يعمل! ألا ترى؟"] });
// العائلة: متى يعود
nvLs("r_whenBack", {
  all: ["[y_home] {r} في البيت أصلًا!", "[y_known] {r} {يعود/تعود} عند {x} تقريبًا.", "[y_unk] لا أعرف متى {يعود/تعود}."],
  karim: ["[y_known] {r} {يعود/تعود} عند {x} إن شاء الله يا بني."],
  layla: ["[y_known] {r} {يعود/تعود} عند {x} إن شاء الله يا حبيبي."],
  nadine: ["[y_known] عند {x}! تقريبًا!"]
});

// ---------------------------------------------------------------------
// 41) أجوبة الأزرار الخضراء (أسئلة الشخصيات) وأسطر متفرقة يحتاجها محرك الكلام
// ---------------------------------------------------------------------
nvLs("odd_gmAgain", { karim: ["صباح النور… للمرة الثانية يا بني!", "صبّحتَ عليّ قبل قليل يا ستيفن!"], layla: ["صباح النور يا حبيبي… قلتَها قبل قليل.", "صباح النور مرة ثانية يا روحي."], amir: ["قلتَ صباح الخير قبل قليل.", "…صباح النور. مرة أخرى."], nadine: ["صباح الخير مرة ثانية؟ هل نسيت؟", "قلتَها! قلتَها قبل قليل!"] });
nvLs("odd_geAgain", { karim: ["مساء النور… مرة ثانية يا بني!"], layla: ["مساء النور يا حبيبي… قلتَها قبل قليل."], amir: ["قلتَ مساء الخير قبل قليل."], nadine: ["مساء الخير مرة ثانية؟"] });
nvLs("odd_gnAgain", { karim: ["قلتَ تصبح على خير قبل قليل يا بني… ألم تنم بعد؟"], layla: ["ألم تنم بعد يا حبيبي؟ قلتَ تصبح على خير قبل قليل."], amir: ["قلتَها قبل قليل. لماذا لم تنم؟"], nadine: ["قلتَها! لماذا ما زلتَ مستيقظًا؟"] });
nvLs("r_imhungry", {
  layla: ["[y_ready] الطعام على الطاولة يا حبيبي! تعال كُل.", "[y_prep] أطبخ {d} يا حبيبي، والأكل يجهز بعد قليل، اصبر.", "[y_fridge] في المطبخ {x} يا حبيبي، كُل شيئًا خفيفًا.", "[y_empty] يا حبيبي، المطبخ شبه فارغ… يجب أن أتسوق.", "[y_soon] {m} عند {x} إن شاء الله، كُل شيئًا خفيفًا حتى ذلك الحين."],
  karim: ["[y_ready] الطعام جاهز يا بني! أسرع قبل أن آكل حصتك!", "[y_prep] أمك تطبخ {d}، اصبر يا بني.", "[y_fridge] في المطبخ {x} يا بني.", "[y_empty] لم يبقَ في المطبخ ما يؤكل… يجب أن يشتري أحدنا شيئًا.", "[y_soon] {m} عند {x}، اصبر يا بني."],
  amir: ["[y_ready] الأكل جاهز.", "[y_prep] أمي تطبخ.", "[y_fridge] في المطبخ {x}.", "[y_empty] المطبخ شبه فارغ.", "[y_soon] {m} عند {x}."],
  nadine: ["[y_ready] الأكل جاهز! هيا!", "[y_prep] أمي تطبخ {d}! أنا جائعة أيضًا!", "[y_fridge] في الثلاجة {x}! … لا تأكل حصتي!", "[y_empty] لا شيء في المطبخ! سنموت جوعًا!", "[y_soon] وأنا أيضًا! {m} عند {x}!"]
});
nvLs("r_mealCome", { layla: ["أسرع يا حبيبي، الطعام يبرد.", "تعال يا حبيبي، كرسيك ينتظرك."], karim: ["هيا يا بني!", "أسرع وإلا أكلتُ حصتك!"], amir: ["حسنًا."], nadine: ["أسرع! أنا جائعة!"] });
nvLs("r_mealNo", { layla: ["كُل ولو قليلًا يا حبيبي.", "سأترك لك صحنك في المطبخ يا حبيبي."], karim: ["لستَ جائعًا؟ حسنًا يا بني، لكن لا تنم على معدة فارغة."], amir: ["حسنًا."], nadine: ["أكثر لي!"] });
nvLs("r_jamaYes", { karim: ["هيا يا بني، توضأ وتعال، الصف ينتظرك.", "على بركة الله!"], layla: ["الله يرضى عليك يا حبيبي!"], amir: ["حسنًا."], nadine: ["سأقف بجانبك!"] });
nvLs("r_jamaDone", { karim: ["صليتَ؟ تقبّل الله يا بني.", "ما شاء الله، تقبّل الله."], layla: ["تقبّل الله يا حبيبي."], amir: ["تقبّل الله."], nadine: ["تقبّل الله!"] });
nvLs("r_jamaNo", { karim: ["لا تؤخرها يا بني، الصلاة على وقتها.", "حسنًا، لكن لا تنسَ يا بني."], layla: ["لا تؤخرها يا حبيبي، أرجوك.", "الله يهديك يا حبيبي… صلِّ قبل أن يخرج الوقت."], amir: ["…حسنًا."], nadine: ["لاحقًا؟ أمي ستسألك!"] });
nvLs("r_lightAskYes", { all: ["شكرًا.", "شكرًا {V}."], nadine: ["شكرًا! … لكن أبقِ المصباح الصغير."] });
nvLs("r_lightAskNo", { all: ["حسنًا…", "حسنًا، كما تشاء."], karim: ["حسنًا يا بني، لكن لا تطل."], layla: ["حسنًا يا حبيبي، لكن لا تسهر كثيرًا."] });
nvLs("r_matGive", { all: ["شكرًا {V}.", "شكرًا، كنتُ أبحث عنها."], karim: ["شكرًا يا بني، الله يرضى عليك."], layla: ["شكرًا يا حبيبي."] });
nvLs("r_matNo", { all: ["أحتاجها للصلاة…", "حسنًا… لكن أعدها قريبًا."], nadine: ["إنها سجادتي! أعدها!"] });
nvLs("r_puzzleYes", { all: ["إذن لستُ أتخيل… يجب أن نفهم ما الذي يحدث."], karim: ["إذن لستُ وحدي يا بني… الله يستر."], layla: ["إذن رأيتَه أيضًا؟ اللهم احفظنا."], nadine: ["رأيتَه أيضًا؟ إنه مخيف!"] });
nvLs("r_puzzleNo", { all: ["ربما أنا متعب فقط… لكنني متأكد مما رأيت."], nadine: ["أنا رأيتُه! أقسم!"], karim: ["ربما كبرتُ يا بني… لكنني رأيته."] });
nvLs("r_teachNo", { amir: ["حسنًا، متى ما أردت.", "لا بأس."] });
nvLs("r_storyYes", { nadine: ["حسنًا! اسمع!"] });
// الوضوء خطوة خطوة (يكمل بـ«تابع كلامك»)
var NV_WUDU = ["تنوي في قلبك، ثم تقول: بسم الله.", "تغسل كفيك ثلاثًا.", "تتمضمض ثلاثًا، وتستنشق ثلاثًا.", "تغسل وجهك ثلاثًا.", "تغسل يديك إلى المرفقين ثلاثًا، اليمنى ثم اليسرى.", "تمسح رأسك مرة، من الأمام إلى الخلف ثم تعيد يديك.", "تمسح أذنيك.", "تغسل رجليك إلى الكعبين ثلاثًا، اليمنى ثم اليسرى.", "ثم تقول: أشهد أن لا إله إلا الله وحده لا شريك له، وأشهد أن محمدًا عبده ورسوله."];
nvLs("r_wudu", { karim: ["تعال أعلمك يا بني. أولًا:", "الوضوء سهل يا بني، اسمع:"], layla: ["الله يرضى عليك يا حبيبي! اسمع:", "تعال يا حبيبي، خطوة خطوة:"], amir: ["حسنًا. أولًا:"], nadine: ["أعرف! … لكن أبي يشرح أفضل. حسنًا، أولًا:"] });
// عن الناس الذين لا يتحركون (الغرابة في الحي)
nvLs("r_oddNone", { all: ["لم ألاحظ شيئًا غريبًا… لماذا تسأل؟", "شيء غريب؟ لا… ماذا رأيت؟"], nadine: ["لا! ماذا رأيت؟ أخبرني!"] });
nvLs("r_oddSome", { all: ["نعم! لاحظتُ ذلك أيضًا. {x}", "كما قلتُ لك… {x}"], karim: ["والله يا بني لاحظتُ: {x}"], layla: ["نعم يا حبيبي… {x} اللهم احفظنا."], nadine: ["نعم! نعم! {x} مخيف!"] });
nvLs("puzzleTell", { all: ["{V}… هل لاحظتَ شيئًا؟ {x}"], karim: ["يا بني… {x} هذا غريب."], layla: ["ستيفن يا حبيبي… {x} هل رأيتَ ذلك؟"], nadine: ["ستيفن! {x} هل رأيته؟"] });
// حين يسأل ستيفن شخصًا غائبًا أو بعيدًا
nvLs("r_absent", { all: ["[y_away] {r} {ليس/ليست} هنا الآن.", "[y_sleep] {r} {نائم/نائمة} الآن."], karim: ["[y_away] {r} {ليس/ليست} هنا يا بني."], nadine: ["[y_away] {r} {ليس/ليست} هنا!"] });
// العودة بعد غياب ستيفن الطويل عن البيت (لا تأخر)
nvLs("r_back", { karim: ["الحمد لله على السلامة يا بني.", "أهلًا يا بني، نوّرتَ البيت."], layla: ["الحمد لله على سلامتك يا حبيبي.", "أهلًا يا روحي، هل أنت جائع؟", "[cold] الحمد لله على السلامة يا حبيبي، تعال تدفأ."], amir: ["أهلًا.", "الحمد لله على السلامة."], nadine: ["عدتَ! ماذا أحضرتَ لي؟", "أخيرًا! كنتُ أنتظرك!"] });
nvLs("odd_back", { karim: ["عدتَ؟ لكنك لم تخرج يا بني!", "من أين عدتَ؟ أنت هنا منذ الصباح!"], layla: ["عدتَ من أين يا حبيبي؟ لم تخرج من البيت.", "حبيبي… أنت هنا طوال الوقت."], amir: ["لم تخرج أصلًا.", "…عدتَ من أين؟"], nadine: ["عدتَ؟ أنت لم تخرج! ها ها!", "من أين؟ من الحمام؟"] });
nvLs("r_callBusy", { karim: ["نعم يا بني؟ لحظة، أنا مشغول!", "أنا هنا يا بني! تعال أنت!"], layla: ["نعم يا حبيبي؟ لحظة، يدي مشغولة!", "أنا هنا يا حبيبي، تعال."], amir: ["نعم؟ أنا مشغول، تعال أنت.", "ماذا؟"], nadine: ["نعم؟ تعال أنت! أنا مشغولة!", "ماذا تريد؟"] });
// كلام ستيفن وهو نائم أو بعيد عن الوعي لا يُفهم
nvLs("r_mumble", { all: ["ممم…؟", "ممم…"] });
// طلب «علّمني» من أمير: أسماء المواد
nvLs("teachSubjQ", { amir: ["في أي مادة؟ الفيزياء، أم الجبر الخطي، أم الإحصاء؟"] });

// ---------------------------------------------------------------------
// 42) جمل الأغراض بين الأيدي، والأبواب، وأسئلة العائلة لستيفن
// ---------------------------------------------------------------------
nvLs("r_whatNone", { all: ["لا شيء مهم… يوم عادي.", "لم يحدث شيء يُذكر."], karim: ["لا شيء يا بني، يوم عادي والحمد لله.", "لا جديد يا بني… إلا الأسعار، ترتفع كل يوم."], layla: ["لا شيء يا حبيبي، الحمد لله على كل حال.", "لا جديد يا حبيبي، البيت والطبخ كالعادة."], amir: ["لا شيء. يوم عادي.", "لا شيء يستحق الذكر."], nadine: ["لا شيء! يوم ممل!", "لا شيء… أتمنى لو يحدث شيء مثير!"] });
// ستيفن يعطي غرضًا
nvLs("r_giveNone", { all: ["ماذا تعطيني؟ يداك فارغتان."], karim: ["يداك فارغتان يا بني! أتمزح معي؟"], nadine: ["يداك فارغتان! هل هذه خدعة؟"] });
nvLs("r_giveFar", { all: ["لا أستطيع أخذه من هنا. اقترب."], karim: ["اقترب يا بني، يدي لا تصل إليك."], layla: ["اقترب يا حبيبي."], nadine: ["اقترب! لا أصل!"] });
nvLs("r_giveNo", { all: ["احتفظ به."], karim: ["لا يا بني، ليس الآن."], layla: ["لا يا حبيبي، ليس الآن."], amir: ["لا. ليس الآن."], nadine: ["لا أريده!"] });
nvLs("r_giveKeep", { all: ["احتفظ به أنت، لا أحتاجه."], layla: ["أبقِه معك يا حبيبي، أو ضعه في مكانه."], nadine: ["لا أحتاجه… احتفظ به."] });
nvLs("r_giveMine", { all: ["{itd}! هذا لي، شكرًا لأنك أعدته."], karim: ["الله يرضى عليك يا بني، كنتُ أبحث عن {itd}."], layla: ["الله يرضى عليك يا حبيبي، كنتُ أبحث عن {itd}."], amir: ["كنتُ أبحث عنه. شكرًا."], nadine: ["{itd}! أين وجدته؟ شكرًا!"] });
nvLs("r_giveOk", { all: ["شكرًا {V}. سأحتفظ به."], karim: ["شكرًا يا بني، سأحتفظ به."], layla: ["شكرًا يا حبيبي، سأضعه في مكانه."], amir: ["شكرًا. سأحتفظ به."], nadine: ["لي أنا؟ شكرًا!"] });
// ستيفن يطلب غرضًا
nvLs("r_askHaveFar", { all: ["{it} معي. تعال خذه."], karim: ["{it} معي يا بني، تعال خذه."], layla: ["{it} معي يا حبيبي، تعال خذه."], nadine: ["{it} معي! تعال!"] });
nvLs("r_askHandsFull", { all: ["يداك ممتلئتان {V}."], karim: ["يداك ممتلئتان يا بني، ضع شيئًا أولًا."], nadine: ["يداك ممتلئتان! أين ستضعه؟"] });
nvLs("r_askGive", { all: ["تفضّل.", "خذه."], karim: ["تفضّل يا بني.", "خذه يا بني، وأعده إلى مكانه."], layla: ["تفضّل يا حبيبي، وأعده إلى مكانه.", "خذه يا حبيبي."], nadine: ["خذه… لكن أعده!", "تفضّل!"] });
nvLs("r_askNowhere", { all: ["لم أرَ {it} في أي مكان."], layla: ["لم أرَ {it} يا حبيبي… ابحث جيدًا قبل أن تقول ضاع."], karim: ["{it}؟ لا أعرف يا بني، اسأل أمك."], nadine: ["لا أعرف! لم آخذه!"] });
nvLs("r_askThere", { all: ["ليس معي. رأيتُ {it} في {pl}."], karim: ["ليس معي يا بني. رأيتُ {it} في {pl}."], layla: ["{it} في {pl} يا حبيبي، في مكانه."], nadine: ["ليس معي! إنه في {pl}!"] });
// جواب الشخصية على جواب ستيفن: «هل نمتَ جيدًا؟»
nvLs("r_sleptAns", {
  karim: ["[y_yes] الحمد لله يا بني، النوم نعمة.", "[y_no] لم تنم جيدًا؟ نم مبكرًا الليلة يا بني.", "[y_idk] لا تعرف؟ إذن نمتَ جيدًا يا بني!"],
  layla: ["[y_yes] الحمد لله يا حبيبي.", "[y_no] لماذا يا حبيبي؟ هل البطانية خفيفة؟ سأعطيك واحدة أدفأ.", "[y_idk] نم مبكرًا الليلة يا حبيبي، وجهك يبدو متعبًا."],
  amir: ["[y_yes] جيد.", "[y_no] وأنا أيضًا لم أنم جيدًا.", "[y_idk] …حسنًا."],
  nadine: ["[y_yes] أنا أيضًا! حلمتُ حلمًا جميلًا!", "[y_no] كوابيس؟ أنا أيضًا أراها أحيانًا…", "[y_idk] كيف لا تعرف؟!"]
});
// جواب الشخصية على جواب ستيفن: «كيف حالك؟»
nvLs("r_howPAns", {
  karim: ["[y_yes] الحمد لله يا بني، دائمًا بخير إن شاء الله.", "[y_no] ما بك يا بني؟ تعال اجلس معي واحكِ لي.", "[y_idk] لا تعرف؟ إذن تعال نشرب الشاي حتى تعرف!"],
  layla: ["[y_yes] الحمد لله يا حبيبي.", "[y_no] ما بك يا حبيبي؟ هل أنت مريض؟ هل أكلت؟", "[y_idk] لا تعرف يا حبيبي؟ تعال إليّ."],
  amir: ["[y_yes] جيد.", "[y_no] …إن أردتَ أن تحكي، أنا هنا.", "[y_idk] أفهمك."],
  nadine: ["[y_yes] جيد! وأنا أيضًا!", "[y_no] لماذا؟ هل تريد أن أرسم لك شيئًا؟", "[y_idk] غريب أنت!"]
});
// طرق ستيفن باب غرفة فيها أحد
nvLs("knockIn", { karim: ["تفضّل يا بني، ادخل.", "مَن؟ ستيفن؟ ادخل يا بني."], layla: ["تفضّل يا حبيبي.", "ادخل يا روحي."], amir: ["ادخل.", "نعم؟"], nadine: ["مَن؟ … ادخل!", "لحظة! … حسنًا ادخل."] });
nvLs("knockDress", { karim: ["لحظة يا بني! أبدّل ملابسي."], layla: ["لحظة يا حبيبي! أبدّل ملابسي."], amir: ["لا تدخل! أبدّل ملابسي."], nadine: ["لا تدخل! أبدّل ملابسي!"] });
nvLs("knockSleepy", { all: ["ممم… مَن؟", "…نعم؟"], karim: ["ممم… مَن؟ ستيفن؟"], nadine: ["…أمي؟"] });
nvLs("knockPray", { all: ["…"], karim: ["سبحان الله…"], amir: ["سبحان الله…"] });
nvLs("knockAgain", { all: ["قلتُ ادخل!"], karim: ["قلتُ ادخل يا بني!"], layla: ["ادخل يا حبيبي، الباب ليس مقفلًا."], nadine: ["ادخل! لماذا تطرق مرة ثانية؟"] });
// أسئلة العائلة لستيفن من تلقاء أنفسهم (بأزرار جواب خضراء)
nvLs("ask_slept", {
  karim: ["صباح الخير يا بني! كيف كان نومك؟", "نمتَ جيدًا يا بني؟"],
  layla: ["صباح الخير يا حبيبي، هل نمتَ جيدًا؟", "كيف نمتَ يا روحي؟ هل كانت البطانية دافئة؟"],
  amir: ["نمتَ جيدًا؟"],
  nadine: ["هل نمتَ جيدًا؟ أنا حلمتُ بتنين!", "هل نمتَ؟ سمعتُ صوتًا في الليل!"]
});
nvLs("ask_how", {
  karim: ["كيف حالك يا بني؟ ما لي أراك ساكتًا؟", "كيف حالك يا بطل؟"],
  layla: ["كيف حالك يا حبيبي؟ ما بك؟", "هل أنت بخير يا روحي؟"],
  amir: ["كيف حالك؟", "أنت بخير؟"],
  nadine: ["كيف حالك؟", "أنت بخير؟ وجهك غريب!"]
});
nvLs("ask_howday", {
  karim: ["كيف كان يومك يا بني؟", "ها يا بني، كيف كان يومك؟"],
  layla: ["كيف كان يومك يا حبيبي؟", "هل كان يومك جيدًا يا روحي؟"],
  amir: ["كيف كان يومك؟"],
  nadine: ["كيف كان يومك؟ يومي كان طويلًا!"]
});

// ---- بنك 9: أجوبة الشخصيات على «نعم/لا/حسنًا/لا أدري» بعد أسئلتها وعروضها ودعواتها ----
// سؤال «ماذا/لماذا/أين…» أجابه ستيفن بـ«نعم» أو «لا»
nvLs("q_whYN", {
  karim: ["«نعم»؟ سألتك: {x} يا بني!", "هذا ليس جوابًا يا بني. {x}", "ها ها! «نعم» على ماذا؟ سألتك: {x}"],
  layla: ["يا حبيبي، سألتك: {x}", "«نعم»؟ هذا ليس جوابًا يا روحي… {x}", "حبيبي، أجبني جيدًا: {x}"],
  amir: ["هذا ليس جوابًا.", "سألتك: {x}", "…«نعم» ليست جوابًا عن هذا."],
  nadine: ["«نعم» ماذا؟ سألتك: {x}", "هذا ليس جوابًا! {x}", "ها؟ أنت لا تسمعني! {x}"]
});
nvLs("q_whIdk", {
  karim: ["لا تدري؟ حسنًا يا بني، فكّر ثم أخبرني.", "لا تدري… لا بأس يا بني."],
  layla: ["لا تدري يا حبيبي؟ حسنًا، لا بأس.", "حسنًا يا روحي، إن تذكّرتَ فأخبرني."],
  amir: ["حسنًا.", "لا بأس."],
  nadine: ["لا تدري؟ غريب!", "أنت لا تدري أبدًا!"]
});
nvLs("q_whNone", {
  karim: ["لا شيء؟ حسنًا يا بني.", "لا شيء… كما تقول."],
  layla: ["لا شيء يا حبيبي؟ حسنًا.", "متأكد؟ حسنًا يا روحي."],
  amir: ["حسنًا.", "لا شيء إذن."],
  nadine: ["لا شيء؟ أنت تخفي شيئًا!", "حسنًا… لا شيء."]
});
// سؤال «هل…؟»
nvLs("q_ynYes", {
  karim: ["حسنًا يا بني.", "جيد يا بني، جيد.", "[t_tired] إذن ارتح قليلًا يا بني، لا تُتعب نفسك.", "[t_ate] الحمد لله، بالهناء يا بني.", "[t_prayed] تقبّل الله يا بني، هكذا أحب أن أسمع.", "[t_school] أحسنت يا بني، العلم نور.", "[t_slept] الحمد لله.", "[t_cold] البس شيئًا دافئًا إذن يا بني.", "[t_hot] اشرب ماءً وخفف ملابسك يا بني.", "[t_heard] جيد. إذن افعل ما قلته لك.", "[t_love] ها ها! وأنا أحبك أكثر يا بني.", "[t_sure] حسنًا، أصدقك يا بني.", "[t_hungry] إذن كُل شيئًا يا بني، المطبخ مليء بالخير."],
  layla: ["حسنًا يا حبيبي.", "الحمد لله يا روحي.", "[t_tired] ارتح يا حبيبي، سأتركك تنام قليلًا.", "[t_ate] بالهناء والشفاء يا حبيبي.", "[t_prayed] تقبّل الله منك يا حبيبي.", "[t_school] ما شاء الله عليك يا روحي.", "[t_slept] الحمد لله، نوم العافية.", "[t_cold] البس معطفك إذن يا حبيبي، لا تمرض.", "[t_hot] اشرب ماءً باردًا يا حبيبي.", "[t_heard] جيد يا حبيبي.", "[t_love] وأنا أحبك أكثر من الدنيا يا روحي.", "[t_sure] حسنًا يا حبيبي، أصدقك.", "[t_hurt] أين يؤلمك يا حبيبي؟ اجلس ودعني أرى."],
  amir: ["حسنًا.", "جيد.", "[t_tired] نَم إذن.", "[t_ate] جيد.", "[t_prayed] تقبّل الله.", "[t_school] جيد. استمر.", "[t_heard] جيد.", "[t_love] …وأنا أيضًا. لا تخبر أحدًا.", "[t_sure] حسنًا."],
  nadine: ["حسنًا!", "رائع!", "[t_tired] أنت متعب دائمًا!", "[t_ate] ماذا أكلت؟ لم تترك لي شيئًا؟", "[t_prayed] وأنا أيضًا صليت!", "[t_school] أنت شاطر إذن!", "[t_love] وأنا أحبك! كثيرًا!", "[t_heard] جيد! إذن لا تنسَ!", "[t_sure] حسنًا، أصدقك… ربما."]
});
nvLs("q_ynNo", {
  karim: ["حسنًا يا بني.", "لا؟ كما تقول.", "[t_ate] لم تأكل؟ لا يصح يا بني، كُل شيئًا الآن!", "[t_prayed] لم تصلِّ؟ قم الآن يا بني، الصلاة قبل كل شيء.", "[t_school] لا؟ يا بني، الدراسة قبل كل شيء.", "[t_slept] لم تنم جيدًا؟ نَم الليلة مبكرًا يا بني.", "[t_heard] إذن اسمعني جيدًا هذه المرة يا بني.", "[t_love] ها ها! أعرف أنك تمزح!", "[t_tired] جيد، إذن ساعدني قليلًا!", "[t_hungry] حسنًا، لكن لا تنسَ أن تأكل يا بني."],
  layla: ["حسنًا يا حبيبي.", "لا؟ كما تريد يا روحي.", "[t_ate] لم تأكل؟! تعال، لا يصح أن تبقى بلا طعام.", "[t_prayed] قم صلِّ يا حبيبي قبل أن يفوت الوقت.", "[t_school] لا بأس يا حبيبي، المهم أن تحاول.", "[t_slept] يا حبيبي… نَم الليلة مبكرًا.", "[t_love] تمزح معي؟ أعرف أنك تحبني.", "[t_hungry] حسنًا يا حبيبي، إن جعتَ فأخبرني.", "[t_hurt] الحمد لله… لكن إن آلمك شيء فأخبرني."],
  amir: ["حسنًا.", "لا؟ حسنًا.", "[t_ate] كُل شيئًا. لا تكن مثلي.", "[t_prayed] صلِّ الآن إذن.", "[t_school] حاول مرة أخرى.", "[t_love] …حسنًا. لم أسأل جادًا.", "[t_tired] جيد."],
  nadine: ["حسنًا!", "لا؟ لماذا؟", "[t_ate] لم تأكل؟ سأخبر أمي!", "[t_prayed] سأخبر أبي!", "[t_love] لا تحبني؟! سأزعل منك!", "[t_school] ولا أنا! ها ها!"]
});
nvLs("q_ynIdk", {
  karim: ["لا تدري يا بني؟ كيف لا تدري؟", "فكّر يا بني ثم أجبني."],
  layla: ["لا تدري يا حبيبي؟ حسنًا…", "يا روحي، كيف لا تدري؟"],
  amir: ["لا تدري؟ حسنًا.", "…غريب."],
  nadine: ["كيف لا تدري؟!", "أنت لا تدري شيئًا اليوم!"]
});
// عرض («هل تريد…؟»)
nvLs("q_offerYes", {
  karim: ["حاضر يا بني!", "تكرم عيونك يا بني.", "على عيني يا بني!"],
  layla: ["حاضر يا حبيبي.", "من عيوني يا روحي.", "حالًا يا حبيبي."],
  amir: ["حسنًا.", "لحظة."],
  nadine: ["حسنًا! انتظر!", "رائع! حالًا!"]
});
nvLs("q_offerNo", {
  karim: ["كما تريد يا بني.", "حسنًا يا بني، أنت أدرى."],
  layla: ["كما تريد يا حبيبي.", "حسنًا يا روحي، إن احتجتَ شيئًا فأنا هنا."],
  amir: ["حسنًا.", "كما تريد."],
  nadine: ["حسنًا… كما تريد.", "لماذا لا؟ حسنًا!"]
});
nvLs("q_offerIdk", {
  karim: ["فكّر وأخبرني يا بني.", "لا تدري؟ إذن نعم! ها ها!"],
  layla: ["فكّر يا حبيبي، وأنا هنا.", "إن أردتَ فأخبرني يا روحي."],
  amir: ["أخبرني حين تقرر.", "حسنًا."],
  nadine: ["قرّر بسرعة!", "نعم أو لا؟ قل!"]
});
// دعوة («تعال…»)
nvLs("q_invYes", {
  karim: ["هيا يا بني، أنتظرك.", "أنا هنا يا بني."],
  layla: ["أنتظرك يا حبيبي.", "هيا يا روحي."],
  amir: ["حسنًا، أنا هنا.", "تعال."],
  nadine: ["هيا! بسرعة!", "أنتظرك! لا تتأخر!"]
});
nvLs("q_invNo", {
  karim: ["حسنًا يا بني، كما تريد.", "لا؟ حسنًا يا بني."],
  layla: ["حسنًا يا حبيبي.", "كما تريد يا روحي."],
  amir: ["حسنًا.", "كما تريد."],
  nadine: ["أنت لا تريد أن تلعب معي أبدًا!", "حسنًا… سأبقى وحدي.", "لماذا؟! حسنًا."]
});
nvLs("q_sitYes", {
  karim: ["اجلس يا بني، المكان واسع.", "تعال اجلس بجانبي يا بني."],
  layla: ["اجلس يا حبيبي.", "تعال اجلس بجانبي يا روحي."],
  amir: ["اجلس.", "حسنًا، اجلس."],
  nadine: ["هنا! بجانبي!", "اجلس هنا! الحلقة بدأت!"]
});
nvLs("q_helpYes", {
  karim: ["بارك الله فيك يا بني، تعال.", "هكذا الرجال! تعال يا بني."],
  layla: ["الله يرضى عليك يا حبيبي، تعال.", "تعال يا روحي، أحتاج يدك."],
  amir: ["تعال إذن.", "جيد، تعال."],
  nadine: ["رائع! تعال!", "أنت أفضل أخ! تعال!"]
});
nvLs("q_joinSit", {
  karim: ["أهلًا يا بني، الجلسة معك أحلى.", "هكذا! العائلة معًا."],
  layla: ["الحمد لله، جلستك تريحني يا حبيبي.", "أهلًا يا روحي."],
  amir: ["…أهلًا.", "جيد."],
  nadine: ["أخيرًا! انظر، انظر!", "هيه! جلستَ معي! انظر إلى هذه!"]
});
nvLs("q_helpCame", {
  karim: ["بارك الله فيك يا بني. أمسك هذه.", "هكذا أحب أن أراك يا بني!"],
  layla: ["الله يرضى عليك يا حبيبي، ناولني ذلك.", "يدك خفيفة يا روحي، شكرًا لك."],
  amir: ["شكرًا.", "جيد. أمسك هنا."],
  nadine: ["شكرًا! أنت أفضل أخ!", "هيا! معًا أسرع!"]
});
nvLs("q_came", {
  karim: ["أهلًا يا بني.", "[k_look] انظر يا بني!", "ها أنت ذا يا بني."],
  layla: ["أهلًا يا حبيبي.", "[k_look] انظر يا روحي.", "تعال يا حبيبي، قرّب."],
  amir: ["أهلًا.", "[k_look] انظر."],
  nadine: ["أخيرًا!", "[k_look] انظر! جميلة؟", "جئتَ!"]
});
nvLs("q_noShow", {
  karim: ["قلتَ نعم ولم تأتِ يا بني!", "[k_sand] أين ذهبت يا بني؟ الشطيرة بردت!", "يا بني، ما زلتُ أنتظرك!"],
  layla: ["حبيبي، ما زلتُ أنتظرك.", "[k_help] نسيتني يا حبيبي؟ ما زلتُ أنتظرك.", "قلتَ نعم يا روحي… ولم تأتِ."],
  amir: ["لم تأتِ.", "…حسنًا، لا تأتِ."],
  nadine: ["[k_sit] قلتَ إنك ستجلس معي! كاذب!", "ستيفن! لم تأتِ!", "أنت تقول نعم ولا تأتي أبدًا!"]
});
// كريم وشطيرة الفلافل
nvLs("q_sandYes", { karim: ["لحظة يا بني، ألفّها لك ساخنة!", "سأضع لك طحينة زيادة يا بني!", "خذ يا بني، من أول الطبخة!"] });
nvLs("q_sandFar", { karim: ["تعال إلى العربة يا بني، ألفّها لك!", "سألفّها الآن، تعال خذها يا بني!"] });
nvLs("q_sandGive", { karim: ["تفضل يا بني، بالهناء!", "كُلها وهي ساخنة يا بني!", "هذه على حساب أبيك! ها ها!"] });
nvLs("q_sandHome", { karim: ["الفلافل في العربة يا بني، ليست هنا.", "غدًا عند العربة ألفّ لك واحدة يا بني."], all: ["الفلافل عند أبي في العربة."] });
// إطعام ستيفن
nvLs("q_feedYes", {
  layla: ["حاضر يا حبيبي، سأقلي لك بيضتين.", "الآن يا روحي، دقائق وأحضّر لك شيئًا تأكله.", "لا تبقَ جائعًا يا حبيبي، سأحضّر لك شيئًا حالًا."],
  karim: ["حاضر يا بني، سأقلي لك بيضتين على طريقة أبيك!", "تعال يا بني، أبوك يطبخ لك الآن!"]
});
nvLs("q_feedBusy", { layla: ["أنا أحضّر لك الآن يا حبيبي، لحظة.", "دقيقة يا حبيبي، البيض على النار."], karim: ["أطبخ لك الآن يا بني، اصبر!"] });
nvLs("q_feedLater", { layla: ["حبيبي، أنهي ما بيدي وأحضّر لك.", "لحظة يا حبيبي، بعد قليل."], karim: ["بعد قليل يا بني.", "انتظر قليلًا يا بني."], all: ["بعد قليل."] });
nvLs("q_feedHeard", { layla: ["ستيفن جائع؟ سأحضّر له شيئًا!", "حاضر، سأحضّر لك شيئًا يا حبيبي!"], karim: ["جائع يا بني؟ أبوك يطبخ لك!"] });
nvLs("q_feedTell", {
  amir: ["[y_mom] أمي! ستيفن جائع.", "[y_dad] أبي، ستيفن جائع."],
  nadine: ["[y_mom] أمي! ستيفن جائع!", "[y_dad] أبي! ستيفن جائع!"],
  all: ["سأخبرهم."]
});
nvLs("q_feedReady", {
  layla: ["الصحن على الطاولة يا حبيبي، كُل وهو ساخن.", "قليتُ لك بيضتين يا حبيبي، الصحن على الطاولة.", "تعال يا حبيبي، البيض جاهز على الطاولة. بالهناء."],
  karim: ["البيض جاهز يا بني! على الطاولة، كُل وهو ساخن!", "قليتُ لك بيضتين يا بني، على طريقة أبيك!"]
});
nvLs("q_feedPan", { layla: ["لم أجد صحنًا نظيفًا يا حبيبي، البيض في المقلاة على الرخامة.", "البيض في المقلاة يا حبيبي، اغرفه بصحن."], karim: ["البيض في المقلاة يا بني، لا صحون نظيفة!"] });
nvLs("q_feedAlt", { layla: ["البيض نفد يا حبيبي، وضعتُ لك {x} على الطاولة.", "لا بيض في الثلاجة يا روحي، لكن على الطاولة {x}."], karim: ["لا بيض يا بني! على الطاولة {x}، كُل."] });
nvLs("q_feedNone", { layla: ["يا حبيبي… لا شيء في المطبخ! كتبتُ ما نحتاجه على ورقة الثلاجة.", "المطبخ فارغ يا حبيبي، سأشتري غدًا إن شاء الله."], karim: ["المطبخ فارغ يا بني! سنشتري إن شاء الله."] });
nvLs("q_askMom", { amir: ["[y_tea] اطلب من أمي.", "لا أعرف أن أعمل الشاي مثلها."], nadine: ["[y_tea] أنا لا يُسمح لي بالموقد! اطلب من أمي!", "سأخبر أمي!"], all: ["اطلب من أمي."] });
// الماء
nvLs("q_waterYes", { layla: ["حاضر يا حبيبي، كأس ماء.", "لحظة يا روحي، أصب لك ماءً."], karim: ["حاضر يا بني."], amir: ["حسنًا، لحظة."] });
nvLs("q_waterGive", { layla: ["تفضل يا حبيبي، اشرب.", "اشرب يا روحي، صحة."], karim: ["خذ يا بني، اشرب."], amir: ["خذ."] });
nvLs("q_waterTable", { layla: ["الكأس على الطاولة يا حبيبي.", "حبيبي، وضعتُ لك الماء على الطاولة."], karim: ["الماء على الطاولة يا بني."], amir: ["الماء على الطاولة."] });
nvLs("q_waterNoGlass", { layla: ["لا كؤوس نظيفة يا حبيبي… كلها في الحوض.", "الكؤوس كلها وسخة يا حبيبي."], karim: ["لا كؤوس نظيفة يا بني!"], amir: ["لا كؤوس نظيفة."] });
nvLs("q_waterSelf", { nadine: ["اشرب من المطبخ! الماء هناك!", "الماء في المطبخ!"], all: ["اشرب من المطبخ."] });
// نادين ترسم وتلعب وتسأل في الواجب
nvLs("q_drawYes", { nadine: ["حسنًا! سأرسم لك شيئًا جميلًا! لا تنظر!", "انتظر! سأرسم لك الآن!", "لا تنظر حتى أنتهي!"] });
nvLs("q_drawDone", { nadine: ["ستيفن! انتهيتُ! رسمتُ لك {x}!", "انظر! هذه لك! {x}!", "رسمتُ لك {x}! هل تعجبك؟"] });
nvLs("q_playYes", { nadine: ["رائع! سأبدأ أنا!", "هيا! أنا أسأل أولًا!", "حسنًا! خمّن:"] });
nvLs("q_hwYes", { nadine: ["شكرًا! هذه المسألة صعبة!", "رائع! انظر إلى هذه:", "أخيرًا! هذه:"] });
nvLs("q_hwQ", { nadine: ["كم يساوي {x}؟", "{x}… كم الجواب؟", "المعلمة تسأل: كم {x}؟"] });
nvLs("q_hwRight", { nadine: ["صحيح! {x} = {n}! شكرًا يا ستيفن!", "نعم! {n}! أنت عبقري!", "صحيح! سأكتبها الآن!"] });
nvLs("q_hwWrong", { nadine: ["لا… أظن أنه ليس {n}. سأحسبها مرة أخرى.", "خطأ! ها ها! أنت لا تعرف الرياضيات!", "ليس {n}… المعلمة ستقول خطأ!"] });
nvLs("q_hwIdk", { nadine: ["ولا أنت؟! سأسأل أمير.", "حتى أنت لا تعرف!"] });
// «لا أدري» و«لا» عن الحال
nvLs("q_sadAsk", {
  layla: ["[y_no] ما بك يا حبيبي؟ أخبرني.", "[y_idk] كيف لا تدري يا روحي؟ ماذا حدث؟", "[y_yes] لماذا يا حبيبي؟ ما الذي يحزنك؟", "حبيبي، أخبر أمك، ما بك؟"],
  karim: ["[y_no] ما بك يا بني؟ احكِ لأبيك.", "[y_idk] لا تدري؟ اجلس يا بني، ماذا يحدث؟", "[y_yes] لماذا يا بني؟ من أزعجك؟", "يا بني، أخبرني."],
  amir: ["ماذا حدث؟", "…هل أحد أزعجك؟", "تكلم."],
  nadine: ["ماذا حدث؟ أخبرني!", "لماذا؟ هل أحد ضربك؟", "ما بك؟"]
});
// أجوبة أسئلة الاهتمام بحاله
nvLs("q_careNotHungry", { layla: ["حسنًا يا حبيبي، لكن لا تنسَ أن تأكل.", "متأكد؟ وجهك شاحب يا روحي…"], karim: ["حسنًا يا بني.", "لا؟ إذن ساعدني في حمل الأكياس! ها ها!"], all: ["حسنًا."] });
nvLs("q_careNotThirsty", { layla: ["اشرب على أي حال يا حبيبي، الماء صحة.", "حسنًا يا روحي، لكن شفتاك جافتان."], karim: ["الماء لا يضر يا بني، اشرب قليلًا."], all: ["حسنًا."] });
nvLs("q_careNotSleepy", { layla: ["لستَ نعسانًا؟ عيناك تقولان غير ذلك يا حبيبي.", "حسنًا يا روحي… لكن لا تسهر."], karim: ["ها ها! عيناك تقولان غير ذلك يا بني!", "لا تسهر يا بني، غدًا يوم طويل."], all: ["حسنًا."] });
nvLs("q_careNot", { layla: ["[y_cold] لا تشعر بالبرد؟ يداك باردتان يا حبيبي!", "[y_hot] حسنًا يا حبيبي، لكن اشرب ماءً.", "حسنًا يا حبيبي."], karim: ["[y_cold] أنت ترتجف يا بني! البس شيئًا.", "[y_hot] أنت تتعرق يا بني!", "حسنًا يا بني."], all: ["حسنًا."] });
nvLs("q_careHurtYes", { layla: ["اجلس يا حبيبي، دعني أرى أين يؤلمك.", "يا روحي! اجلس، سأحضر لك المسكّن إن احتجتَه."], karim: ["أرني يا بني. اجلس، لا تتحرك كثيرًا.", "تحمّل يا بني، أرني أين."], amir: ["أين؟ أرني.", "اجلس."], nadine: ["سأخبر أمي!", "يؤلمك كثيرًا؟"] });

// ---- بنك 10: المدرسة، والاعتذار عن ذنب بعينه، والأغراض في يد ستيفن ----
nvLs("sch_late", {
  layla: ["ستيفن! الساعة {tm}، ستتأخر عن المدرسة يا حبيبي!", "حبيبي، الطلاب يمشون الآن إلى المدرسة، أسرع!", "[rain] خذ معك ما يقيك المطر يا حبيبي، والساعة {tm}، أسرع!"],
  karim: ["الساعة {tm} يا بني! المدرسة!", "هيا يا بني، لا تتأخر عن الحصة الأولى!", "يا بني، الجرس يدق عند الثامنة، أسرع!"]
});
nvLs("sch_home", {
  layla: ["ستيفن؟! لماذا أنت في البيت؟ أليس عندك دوام؟", "يا حبيبي، الساعة {tm}… لماذا لست في المدرسة؟", "[y_back] عدتَ؟! الدوام لم ينتهِ بعد يا حبيبي! ماذا حدث؟"],
  karim: ["ستيفن! ماذا تفعل هنا؟ مكانك في المدرسة الآن!", "يا بني، الساعة {tm} ويوم {day}، لماذا لستَ في الصف؟", "[y_back] رجعتَ من المدرسة الآن؟ الدوام ينتهي عند العاشرة وخمس وأربعين!"],
  amir: ["ألستَ في المدرسة؟", "…اليوم {day}. لماذا أنت هنا؟", "[y_back] رجعتَ مبكرًا؟"],
  nadine: ["ستيفن؟! لماذا لستَ في المدرسة؟", "سأخبر أبي أنك لم تذهب!"]
});
nvLs("sch_sickOk", {
  layla: ["[y_real] سلامتك يا حبيبي! جبينك حار، ادخل سريرك وسأحضر لك شايًا.", "سلامتك يا روحي… ارتح اليوم، والمدرسة غدًا إن شاء الله.", "يا حبيبي! لماذا لم تقل لي؟ ارتح، سأخبر أباك."],
  karim: ["[y_real] سلامتك يا بني، تبدو متعبًا حقًا. ارتح اليوم.", "مريض؟ سلامتك يا بني، نَم وارتح."],
  amir: ["سلامتك. ارتح.", "حسنًا. لن أزعجك."]
});
nvLs("sch_sickNo", { karim: ["مريض؟ لا تبدو مريضًا يا بني! هيا، سأمشي معك إلى المدرسة بنفسي.", "حرارتك عادية يا بني، ووجهك سليم. هيا، أوصلك إلى المدرسة."] });
nvLs("sch_sickDoubt", { layla: ["سلامتك يا حبيبي… لكنك لا تبدو مريضًا. سأخبر أباك.", "مريض؟ جبينك ليس حارًا يا حبيبي… حسنًا، سنرى."], amir: ["…أنت لستَ مريضًا. لكنه شأنك."], nadine: ["أنت لست مريضًا! كاذب!"] });
nvLs("sch_lie", {
  karim: ["عطلة؟! اليوم {day} يا بني، والمدرسة مفتوحة! لا تكذب على أبيك. هيا، أوصلك بنفسي.", "لا تكذب يا بني! العطلة الجمعة والسبت. هيا معي."],
  layla: ["عطلة؟ اليوم {day} يا حبيبي… لا تكذب علي.", "يا حبيبي، أنا أعرف الأيام، اليوم ليس عطلة."],
  amir: ["اليوم {day}. ليس عطلة.", "…لا تكذب علي على الأقل."],
  nadine: ["كاذب! أنا كنتُ في المدرسة الآن!"]
});
nvLs("sch_skip", {
  karim: ["لا تريد؟! الدراسة ليست على هواك يا بني! هيا قم، سأمشي معك إلى المدرسة.", "أنا أقف عند العربة من الفجر لتتعلم، وتقول لا أريد؟ هيا معي!"],
  layla: ["لا يصح يا حبيبي… أبوك سيغضب كثيرًا.", "يا حبيبي، هل حدث لك شيء في المدرسة؟ لماذا لا تريد؟"],
  amir: ["…أفهمك. لكن اذهب.", "اذهب. صدقني، الغياب أسوأ."],
  nadine: ["ستكون في مشكلة كبيرة!"]
});
nvLs("sch_lateGo", {
  karim: ["تأخرت؟ لا بأس يا بني، المهم أن تصل. هيا، أمشي معك.", "هيا يا بني، سأوصلك وأكلم المعلم بنفسي."],
  layla: ["أسرع يا حبيبي، البس واذهب، الحصة الأولى لم تنتهِ.", "يا حبيبي، اذهب الآن، والتأخير أهون من الغياب."],
  amir: ["اذهب الآن. ما زال هناك وقت.", "اركض."],
  nadine: ["أسرع!"]
});
nvLs("sch_callDad", { layla: ["يا أبا أمير! ستيفن لم يذهب إلى المدرسة!", "يا كريم! تعال، ستيفن في البيت!"] });
nvLs("sch_dadComes", { karim: ["ستيفن! تعال يا بني، سأمشي معك إلى المدرسة بنفسي.", "هيا يا بني، المدرسة لا تنتظر. أنا معك."] });
nvLs("esc_wait", { karim: ["هيا يا بني، امشِ بجانبي!", "ستيفن! لا تتأخر، تعال!", "أنا أنتظرك يا بني، هيا!"] });
nvLs("esc_done", { karim: ["ادخل يا بني، وسأسأل عنك المعلمين.", "وصلنا. ادخل، وانتبه للدرس يا بني.", "هيا ادخل، وبعد الظهر أريد أن أسمع ماذا تعلمت."] });
nvLs("esc_lost", { karim: ["ستيفن! أين ذهبت؟! حسابك عندي في البيت!", "هرب مني! والله لن أسكت على هذا يا ستيفن!"] });
// دراسة نادين قبل الدوام وأثناءه
nvLs("r_studyPre", { nadine: ["لم أذهب بعد! الدوام يبدأ عند الثامنة.", "ما زلتُ هنا! نحن ذاهبان معًا، أنسيت؟", "[!sch] لا مدرسة اليوم! يا سلام!"] });
nvLs("r_studyIn", { nadine: ["أنا في الدوام الآن… أعني، يجب أن أكون فيه!", "الحصة الثانية الآن! لماذا أنا هنا؟"] });
// «نذهب معًا إلى المدرسة»
nvLs("r_goSchoolDay", {
  nadine: ["[y_pre] نحن ذاهبان إليها أصلًا! عندنا دوام، نمشي معًا!", "[y_pre] طبعًا! نحن في المدرسة نفسها، ننتظر بعضنا عند الباب!", "[y_in] الآن؟ الحصص بدأت! نحن متأخران!", "نحن في المدرسة نفسها يا ستيفن!"],
  layla: ["[y_pre] أنت ذاهب إليها على أي حال يا حبيبي، الدوام عند الثامنة.", "[y_in] أنت يجب أن تكون فيها الآن يا حبيبي!"],
  karim: ["[y_pre] أنت ذاهب إليها كل يوم يا بني! امشِ مع أختك.", "[y_in] الآن؟ أنت متأخر أصلًا يا بني!"],
  amir: ["[y_pre] أنت ذاهب إليها أصلًا.", "[y_in] أنت متأخر عنها أصلًا."]
});
nvLs("r_goSchoolOff", {
  nadine: ["[y_wkend] إلى المدرسة؟ اليوم {day}، عطلة! لماذا؟", "[y_after] الدوام انتهى! لماذا نعود إليها؟", "[y_early] الآن؟ المدرسة مقفلة في هذا الوقت! لماذا؟"],
  layla: ["[y_wkend] المدرسة؟ اليوم {day} يا حبيبي، لا دوام. لماذا تريد الذهاب؟", "[y_after] الدوام انتهى يا حبيبي، لماذا تعود؟", "[y_early] الآن؟ لا أحد هناك يا حبيبي. لماذا؟"],
  karim: ["[y_wkend] المدرسة في العطلة؟ ما شاء الله! لماذا يا بني؟", "[y_after] انتهى الدوام يا بني، لماذا تعود؟", "[y_early] في هذا الوقت؟ لماذا يا بني؟"],
  amir: ["[y_wkend] عطلة اليوم. لماذا؟", "[y_after] الدوام انتهى. لماذا؟", "[y_early] الآن؟ لماذا؟"]
});
nvLs("r_whySch_joke", { nadine: ["ها ها! خفتُ أنك جاد!"], layla: ["ها ها، أخفتني يا حبيبي."], karim: ["ها ها! أنت تمزح مع أبيك!"], amir: ["…مضحك."] });
nvLs("r_whySch_forgot", { nadine: ["نسيتَ شيئًا؟ حسنًا!"], layla: ["حسنًا يا حبيبي، لكن الباب قد يكون مقفلًا."], karim: ["نسيتَ؟ حسنًا يا بني."], amir: ["حسنًا."] });
nvLs("r_whySch_play", { nadine: ["الفناء! سلة الكرة! حسنًا!", "نلعب في الفناء؟ رائع!"], layla: ["الفناء؟ حسنًا يا حبيبي، لكن لا تتأخر.", "اذهب أنت يا حبيبي، وانتبه لنفسك."], karim: ["اذهب أنت يا بني، أبوك عنده عمل.", "العب يا بني، لكن ارجع قبل المغرب."], amir: ["اذهب أنت."] });
// الاعتذار عن ذنب بعينه
nvLs("r_sorryFor", {
  layla: ["[y_hate] قلتَ إنك تكرهني… ذلك جرحني يا حبيبي. لكنني أمك، أسامحك.", "[y_hate y_fresh] حسنًا يا حبيبي… لا تقل هذه الكلمة مرة أخرى.", "[y_ignore] تجاهلتني حين سألتك… لا بأس يا حبيبي.", "[y_lie] لا تكذب علي مرة أخرى يا حبيبي. أسامحك.", "[y_leave] حسنًا يا حبيبي، أعرف أنك كنتَ متضايقًا.", "[y_rude] حسنًا يا حبيبي… لكن الكلام الجارح لا يُنسى بسرعة.", "[y_many] أسامحك يا حبيبي… لكنك أكثرت اليوم.", "سامحتك يا روحي."],
  karim: ["[y_hate] تقول لأبيك إنك تكرهه؟ … حسنًا يا بني، أسامحك، لكنها لا تُقال.", "[y_hate y_fresh] الآن تعتذر؟ حسنًا… لا تكررها.", "[y_ignore] حين يكلمك أبوك تجيبه يا بني. أسامحك.", "[y_lie] الكذب عيب يا بني. أسامحك هذه المرة.", "[y_run] هربتَ مني! … حسنًا يا بني، لكن لا تكررها.", "[y_tease] ها ها، حسنًا يا بني.", "[y_many] أسامحك، لكن انتبه لكلامك يا بني.", "حسنًا يا بني، سامحتك."],
  amir: ["[y_hate] …أعرف أنك لا تقصدها. لا بأس.", "[y_ignore] لا بأس.", "[y_lie] حسنًا. لا تكذب علي.", "[y_tease] لا بأس.", "حسنًا. انسَ الأمر."],
  nadine: ["[y_hate] قلتَ إنك تكرهني! … حسنًا، أسامحك. لكن قل إنك تحبني!", "[y_ignore] تجاهلتني! حسنًا… أسامحك.", "[y_tease] حسنًا… لكن لا تعيدها!", "[y_lie] كاذب… لكن أسامحك.", "حسنًا! سامحتك!"]
});
// الأغراض يعطيها ستيفن
nvLs("gift_flower", {
  layla: ["يا روحي! زهرة لي؟ ما أجملها! سأضعها في كأس ماء.", "الله! من أين قطفتها يا حبيبي؟ شكرًا لك.", "زهرة من ابني… هذه أجمل هدية."],
  karim: ["زهرة لأبيك؟ ها ها! شكرًا يا بني، سأعطيها لأمك.", "ما شاء الله، زهرة! شكرًا يا بني."],
  amir: ["…زهرة؟ شكرًا. أظن.", "لماذا…؟ حسنًا، شكرًا."],
  nadine: ["زهرة! لي أنا؟! شكرًا يا ستيفن!", "واااو! سأرسمها! شكرًا!", "أجمل زهرة في الدنيا! شكرًا!"]
});
nvLs("gift_underMine", {
  amir: ["[y_alone] لماذا تعبث بملابسي الداخلية؟ أعطني إياها.", "[y_alone] …ماذا تفعل بسروالي؟ غريب.", "[y_crowd] هـ… هذه… أعطني إياها! لماذا تخرجها هنا؟!", "[y_crowd] ستيفن! أ… أنت… لا أصدق!"],
  nadine: ["[y_alone] هذه لي! لماذا تحملها؟! أعطني!", "[y_crowd] ستيفن!!! هذه ملابسي! أمامهم؟!"],
  karim: ["ما هذا يا ولد؟ ملابسي الداخلية؟ أعطني ولا تعبث بأغراضي!"],
  layla: ["يا حبيبي… هذه ملابسي. أعطني إياها، عيب."]
});
nvLs("gift_underSaw", {
  layla: ["ستيفن! ما هذا؟ عيب يا حبيبي!", "[y_his] لماذا تحمل ملابس {o} الداخلية يا ستيفن؟!"],
  karim: ["ما هذا يا ولد؟ عيب!", "[y_his] ستيفن! ملابس {o} الداخلية؟! ما هذا الكلام؟"],
  amir: ["…ماذا يحدث هنا؟", "ستيفن. لا."],
  nadine: ["إيييه! مقرف!", "ستيفن! هذا مقرف جدًا!"]
});
nvLs("gift_underMom", { layla: ["[y_st] ضعها في سلة الغسيل يا حبيبي، لا تعطني إياها بيدي!", "حسنًا يا حبيبي، سأضعها مع الغسيل."] });
nvLs("gift_underNo", {
  karim: ["[y_st] ما هذا يا ولد؟! ضعه في الغسيل، لا تعطني إياه!", "لا أريده يا بني! ضعه مكانه."],
  amir: ["[y_st] لماذا تعطيني سروالك؟ ضعه في الغسيل.", "لا. أعده مكانه."],
  nadine: ["[y_st] إيييه! لا! مقرف!", "لا أريده! مقرف!"],
  all: ["لا أريده."]
});
nvLs("gift_pegMom", { layla: ["آه، المشبك! كنتُ أبحث عنه. سأعيده إلى الحبل.", "شكرًا يا حبيبي، هذا من حبل الغسيل."] });
nvLs("gift_peg", {
  karim: ["مشبك غسيل؟ ماذا أفعل به يا بني؟ ها ها!", "ما هذا؟ أعطه لأمك يا بني."],
  amir: ["…مشبك غسيل؟ لماذا؟", "ماذا أفعل بهذا؟"],
  nadine: ["مشبك؟ سأعلقه على شعري! ها ها!", "ماذا أفعل به؟ أعلّق رسماتي؟"],
  all: ["ماذا أفعل بهذا؟"]
});
nvLs("gift_key", {
  layla: ["[y_mine] مفتاحي! أين وجدته يا حبيبي؟", "مفتاح؟ لماذا تعطيني إياه يا حبيبي؟", "حسنًا يا حبيبي، سأحتفظ به."],
  karim: ["[y_mine] مفتاحي! الحمد لله، أين كان يا بني؟", "مفتاح؟ حسنًا يا بني، سأحفظه."],
  amir: ["[y_mine] مفتاح غرفتنا؟ شكرًا.", "مفتاح؟ لماذا أنا؟"],
  nadine: ["مفتاح! سأحفظه جيدًا! شكرًا!", "[y_mine] مفتاحي؟ شكرًا!"]
});
nvLs("gift_money", {
  karim: ["[y_mine] محفظتي! الحمد لله، أين وجدتها يا بني؟ بارك الله فيك.", "فلوس؟ من أين هذه يا بني؟"],
  layla: ["[y_mine] الظرف! الحمد لله يا حبيبي، أين كان؟", "فلوس؟ من أين يا حبيبي؟ هل هي لك؟"],
  amir: ["هذه ليست لي. أعدها مكانها.", "…من أين هذا؟"],
  nadine: ["فلوس! هل هي لي؟! سأشتري أقلام تلوين!", "فلوس؟ من أين؟"]
});
nvLs("gift_sharpNo", { nadine: ["لا! أمي لا تسمح لي بالسكاكين!", "لا أريدها! خطر!"] });
nvLs("gift_sharp", { layla: ["انتبه يا حبيبي! أعطني إياها من المقبض.", "لا تمشِ بها هكذا يا حبيبي، ستجرح نفسك."], karim: ["انتبه يا بني، من المقبض!", "حسنًا يا بني، لكن السكاكين مكانها المطبخ."], amir: ["انتبه.", "حسنًا. سأعيدها."] });
nvLs("gift_dirtyMom", { layla: ["هذا وسخ يا حبيبي، سأغسله.", "شكرًا يا حبيبي، ضعه في الحوض المرة القادمة."] });
nvLs("gift_dirtyNo", { karim: ["هذا وسخ يا بني! ضعه في الحوض."], amir: ["وسخ. ضعه في الحوض."], nadine: ["إيييه! وسخ!"], all: ["هذا وسخ."] });
nvLs("gift_stCloth", { layla: ["ملابسك يا حبيبي؟ سأضعها في مكانها.", "حسنًا يا حبيبي، سأطويها لك."], karim: ["ملابسك يا بني؟ ضعها في خزانتك!"], amir: ["هذه لك. لماذا تعطيني إياها؟"], nadine: ["لماذا تعطيني ملابسك؟ ها ها!"] });
// ما في يد ستيفن
nvLs("held_flower", {
  layla: ["ما أجمل هذه الزهرة يا حبيبي! من أين قطفتها؟", "زهرة؟ لمن هذه يا روحي؟"],
  karim: ["زهرة؟ لأمك يا بني؟ ها ها!", "ما شاء الله، زهرة جميلة."],
  amir: ["…زهرة؟", "لمن هذه؟"],
  nadine: ["زهرة! هل هي لي؟!", "ستيفن! من أين هذه الزهرة؟ أريد واحدة!"]
});
nvLs("held_under", {
  layla: ["يا حبيبي، لماذا تحمل الملابس الداخلية هكذا؟ ضعها في الغسيل.", "[y_oth] لماذا معك ملابس غيرك الداخلية يا ستيفن؟"],
  karim: ["ستيفن! لماذا تحمل هذا أمام الناس؟ ضعه مكانه!"],
  amir: ["[y_oth] …هذا لي؟ لماذا تحمله؟", "ماذا تفعل بهذا؟"],
  nadine: ["إيييه! لماذا تحمل سروالًا داخليًا؟! مقرف!"]
});
nvLs("held_peg", { layla: ["المشبك من حبل الغسيل يا حبيبي، أعده مكانه.", "لماذا تحمل المشبك يا حبيبي؟"], nadine: ["لماذا معك مشبك؟", "سأعلق به رسمتي!"], all: ["لماذا معك مشبك؟"] });
nvLs("held_key", { layla: ["[y_oth] لماذا معك هذا المفتاح يا حبيبي؟", "مفتاح؟ أي مفتاح هذا يا حبيبي؟"], karim: ["[y_oth] هذا مفتاح غرفتنا يا بني! لماذا معك؟", "مفتاح؟ لا تضيّعه يا بني."], amir: ["[y_oth] لماذا معك ذلك المفتاح؟"], nadine: ["مفتاح! مفتاح ماذا؟"] });
nvLs("held_money", { karim: ["[y_oth] لماذا معك هذه يا بني؟ هذه محفظتي!", "فلوس؟ لا تضيّعها يا بني."], layla: ["[y_oth] يا حبيبي، هذا مال البيت. لماذا معك؟", "انتبه للفلوس يا حبيبي."], amir: ["[y_oth] …هذه ليست لك.", "فلوس؟"], nadine: ["فلوس! هل نشتري حلوى؟"] });
nvLs("held_sharp", { layla: ["انتبه يا حبيبي! لا تمشِ بالسكين هكذا!", "ستيفن! السكين إلى الأسفل!"], karim: ["انتبه يا بني، السكين!", "لا تلعب بها يا بني."], amir: ["انتبه."], nadine: ["ستيفن! خطر! أمي!"] });
nvLs("held_food", { layla: ["بالهناء والشفاء يا حبيبي.", "كُل جالسًا يا حبيبي."], karim: ["بالهناء يا بني!", "اترك لأبيك لقمة! ها ها!"], amir: ["بالهناء."], nadine: ["ماذا تأكل؟ أعطني!", "أريد منه!"] });

// ---- بنك 11: الطرق من الجهة الصحيحة، والأبواب المقفلة ومفاتيحها، والمزلاج، والدخول على ستيفن في الحمام ----
nvLs("knockFromIn", {
  layla: ["ستيفن؟ لماذا تطرق الباب من الداخل يا حبيبي؟", "حبيبي، أنت في الداخل… تطرق على من؟", "هل علق الباب يا حبيبي؟ افتحه من عندك.", "ستيفن؟ هل أنت بخير؟ هل تحتاج شيئًا؟"],
  karim: ["يا بني، أنت في الداخل وتطرق؟ على من تطرق؟", "ستيفن؟ ما بك يا بني؟ هل علق المزلاج؟", "تطرق من الداخل؟ هل تريد شيئًا يا بني؟"],
  amir: ["…تطرق من الداخل؟", "ستيفن، أنت في الحمام. لماذا تطرق؟", "هل تحتاج شيئًا؟ ورق؟ منشفة؟"],
  nadine: ["ستيفن؟! لماذا تطرق من الداخل؟ هههه", "من يطرق؟ أنت في الداخل يا ستيفن!", "هل حُبستَ في الحمام؟", "طق طق… من هناك؟ ستيفن في الحمام! هههه"]
});
nvLs("knockFromInQ", {
  layla: ["[y_one] أنا أنتظرك هنا يا حبيبي، اخرج حين تنتهي.", "[y_one] أنا عند الباب يا حبيبي، لا تستعجل… لكن لا تطل.", "[y_one] لماذا تطرق؟ أنت في الداخل، وأنا أنتظر دوري!", "[y_many] نحن ننتظرك هنا يا حبيبي، اخرج حين تنتهي.", "[y_many] لماذا تطرق؟ أنت في الداخل، ونحن ننتظر دورنا!"],
  karim: ["[y_one] أنا أنتظرك يا بني! اخرج حين تنتهي.", "[y_one] تطرق عليّ؟ أنا من ينتظر دوره يا بني!", "يا بني، الطرق لمن هو خارج الباب، لا لمن في الداخل! أسرع.", "[y_many] نحن ننتظرك يا بني! اخرج حين تنتهي.", "[y_many] تطرق علينا؟ نحن ننتظر دورنا يا بني!"],
  amir: ["[y_one] أنتظرك. أسرع.", "[y_one] …أنتظر دوري. لا داعي للطرق.", "[y_many] ننتظرك. أسرع."],
  nadine: ["[y_one] أنا أنتظرك يا ستيفن! اخرج!", "[y_one] أنت تطرق عليّ؟ أنا من ينتظر!", "ستيفن! اخرج بدل أن تطرق!", "[y_many] نحن ننتظرك يا ستيفن! اخرج!", "[y_many] أنت تطرق علينا؟ نحن من ننتظر!"]
});
nvLs("knockOpen", {
  layla: ["الباب مفتوح يا حبيبي، ادخل.", "تفضل يا حبيبي، الباب مفتوح.", "لماذا تطرق؟ ادخل، الباب مفتوح."],
  karim: ["الباب مفتوح يا بني، تفضل.", "ادخل يا بني، لا داعي للطرق والباب مفتوح.", "تفضل، تفضل."],
  amir: ["مفتوح. ادخل.", "الباب مفتوح يا ستيفن."],
  nadine: ["ادخل! الباب مفتوح أصلًا!", "الباب مفتوح يا ستيفن!", "تفضل، تفضل! هههه"]
});
nvLs("knockLockedKey", {
  layla: ["لحظة يا حبيبي، الباب مقفل، سأفتحه لك.", "انتظر، المفتاح معي، سأفتح.", "لحظة، الباب مقفل… من أقفله؟ سأفتح الآن."],
  karim: ["لحظة يا بني، الباب مقفل، سأفتحه.", "انتظر، معي المفتاح.", "لحظة، سأفتح القفل."],
  amir: ["لحظة. الباب مقفل.", "انتظر، سأفتح."],
  nadine: ["لحظة! الباب مقفل، المفتاح معي!", "انتظر انتظر! سأفتح!", "من؟ ستيفن؟ لحظة، سأفتح القفل!"]
});
nvLs("knockLockedNoKey", {
  layla: ["الباب مقفل يا حبيبي، وليس معي مفتاحه! من أقفله؟", "لا أستطيع فتحه، الباب مقفل والمفتاح ليس معي.", "ستيفن؟ الباب مقفل من الخارج! هل معك المفتاح؟"],
  karim: ["الباب مقفل يا بني، وليس معي مفتاحه! من أقفله؟", "مقفل؟! من أقفل علينا الباب؟", "يا بني، الباب مقفل، هل معك المفتاح؟"],
  amir: ["الباب مقفل. وليس معي المفتاح.", "مقفل. من أقفله؟", "إن كان معك المفتاح فافتح."],
  nadine: ["الباب مقفل! وليس معي المفتاح!", "أنا محبوسة! من أقفل الباب؟", "ستيفن! هل أنت من أقفل الباب؟ افتح!"]
});
nvLs("lockHit", {
  layla: ["غريب… باب {it} مقفل!", "من أقفل باب {it}؟", "الباب مقفل… أين المفتاح؟"],
  karim: ["باب {it} مقفل؟ من أقفله؟", "سبحان الله، الباب مقفل!", "مقفل؟ عجيب."],
  amir: ["…مقفل؟", "من أقفل باب {it}؟", "غريب. الباب مقفل."],
  nadine: ["الباب مقفل!", "من أقفل باب {it}؟!", "لا يفتح! مقفل!"]
});
nvLs("lockKnock", {
  layla: ["من في الداخل؟ افتح الباب يا حبيبي.", "{O}، الباب مقفل، افتح لي.", "افتح الباب يا حبيبي، هذه أمك."],
  karim: ["من في الداخل؟ افتح الباب.", "{O}، افتح الباب يا بني.", "الباب مقفل! افتحوا."],
  amir: ["{o}؟ افتح الباب.", "افتح. أنا أمير."],
  nadine: ["افتح الباب! أنا نادين!", "{O}! الباب مقفل! افتح!", "من أقفل الباب؟ افتح!"]
});
nvLs("keyMissing", {
  layla: ["مفتاح {it} ليس في مكانه!", "أين المفتاح؟ كان هنا في المنضدة.", "غريب… المفتاح ليس هنا."],
  karim: ["المفتاح ليس في مكانه!", "من أخذ مفتاح {it} من المنضدة؟", "كان المفتاح هنا… أين ذهب؟"],
  amir: ["المفتاح ليس هنا.", "…أين المفتاح؟"],
  nadine: ["المفتاح اختفى!", "أين المفتاح؟ كان هنا!"]
});
nvLs("keyWho", {
  layla: ["من أخذ مفتاح {it}؟ يا أولاد، من معه المفتاح؟", "يا جماعة، هل رأى أحدكم مفتاح {it}؟", "من أقفل الباب؟ أين المفتاح؟"],
  karim: ["من معه مفتاح {it}؟", "يا أهل البيت! من أخذ مفتاح {it}؟", "يا أولاد، أين مفتاح {it}؟"],
  amir: ["من معه مفتاح {it}؟", "هل رأى أحد مفتاح {it}؟"],
  nadine: ["من معه مفتاح {it}؟!", "ماما! بابا! من أخذ مفتاح {it}؟"]
});
nvLs("keyNone", {
  layla: ["لا أحد يعرف أين المفتاح… سأتركه الآن.", "سبحان الله، أين ذهب المفتاح؟ سأبحث عنه لاحقًا.", "حسنًا… سأنتظر حتى يظهر المفتاح."],
  karim: ["لا أحد معه المفتاح؟ عجيب! سأرى لاحقًا.", "حسنًا، سنبحث عنه لاحقًا.", "غريب… سأتركه الآن."],
  amir: ["…لا بأس. لاحقًا.", "غريب. سأتركه."],
  nadine: ["لا أحد يعرف! سأتركه.", "هذا غريب جدًا!"]
});
nvLs("keyGiveN", {
  layla: ["تفضل يا {حبيبي/حبيبتي}، المفتاح معي.", "خذ{/ي}، هذا هو المفتاح."],
  karim: ["خذ{/ي} المفتاح، كان معي.", "تفضل{/ي}، هذا هو."],
  amir: ["خذ{/ي}. كان معي.", "هذا هو."],
  nadine: ["المفتاح معي! خذ{/ي}!", "هذا هو! كان معي!"]
});
nvLs("keyHave", {
  layla: ["المفتاح معي يا {حبيبي/حبيبتي}، سآتي به.", "معي! انتظر{/ي}، أحضره لك."],
  karim: ["المفتاح معي، انتظر{/ي}.", "معي، سآتي به الآن."],
  amir: ["معي. سآتي.", "المفتاح عندي."],
  nadine: ["معي! معي! سآتي به!", "المفتاح عندي! انتظر{/ي}!"]
});
nvLs("keyPlNot", { layla: ["لكنه ليس في يدك يا حبيبي."], karim: ["لا أرى المفتاح في يدك يا بني."], amir: ["ليس في يدك."], nadine: ["ليس معك! لا أراه!"] });
nvLs("keyPlCome", { layla: ["تعال وأعطني إياه يا حبيبي."], karim: ["أحضره يا بني."], amir: ["أعطني إياه حين تمر."], nadine: ["تعال! أعطني إياه!"] });
nvLs("keyPlThanks", {
  layla: ["شكرًا يا حبيبي. ولماذا أقفلت الباب؟", "الله يرضى عليك. لا تقفل الأبواب يا حبيبي."],
  karim: ["شكرًا يا بني. ولا تلعب بالمفاتيح مرة أخرى.", "بارك الله فيك. المفاتيح مكانها المنضدة."],
  amir: ["شكرًا.", "…حسنًا. شكرًا."],
  nadine: ["شكرًا! لماذا أقفلته أصلًا؟", "أخيرًا! شكرًا!"]
});
nvLs("keyPlLie", {
  layla: ["ليس معك؟ يا حبيبي، المفتاح في يدك!", "لا تكذب علي يا حبيبي، أراه في يدك."],
  karim: ["ليس معك؟! وما هذا في يدك يا بني؟", "يا بني، المفتاح في يدك. لا تكذب."],
  amir: ["…إنه في يدك.", "أراه في يدك يا ستيفن."],
  nadine: ["كاذب! المفتاح في يدك!", "أراه! أراه في يدك!"]
});
nvLs("keyPlOk", { layla: ["حسنًا يا حبيبي."], karim: ["حسنًا، سأبحث عنه."], amir: ["حسنًا."], nadine: ["أين ذهب إذن؟"] });
nvLs("bathLatchQ", {
  layla: ["هل في الحمام أحد؟", "من في الداخل؟ المزلاج مقفل.", "يا أولاد، من في الحمام؟"],
  karim: ["هل أحد في الحمام؟", "من في الداخل؟ الباب لا ينفتح.", "يا أهل البيت، من في الحمام؟"],
  amir: ["هل أحد في الداخل؟", "…من في الحمام؟"],
  nadine: ["من في الحمام؟", "هل أحد في الداخل؟ الباب لا يفتح!"]
});
nvLs("bathLatchEmpty", {
  layla: ["لا أحد في الداخل والمزلاج مقفل! فتحته بقطعة نقود من الخارج. من فعل هذا؟", "سبحان الله، الحمام فارغ والمزلاج مقفل… فتحته بقطعة نقود.", "غريب… لا أحد في الداخل. حسنًا، فتحتُه."],
  karim: ["الحمام فارغ والمزلاج مقفل؟! فتحته بقطعة نقود. من يعبث بالمزلاج؟", "لا أحد في الداخل! فتحت المزلاج بقطعة نقود.", "عجيب… مزلاج مقفل وحمام فارغ."],
  amir: ["…لا أحد في الداخل. فتحتُه بقطعة نقود.", "غريب. المزلاج مقفل ولا أحد هنا."],
  nadine: ["لا أحد في الحمام! من أقفل المزلاج؟ فتحتُه بقطعة نقود!", "هذا غريب جدًا! الحمام فارغ!"]
});
nvLs("walkIn", {
  layla: ["[y_nude] آه! المعذرة يا حبيبي… لا بأس، أنا أمك، كنتُ أحممك وأنت صغير. لكن اسحب المزلاج.", "[y_nude] يا حبيبي! المعذرة… لا عليك، أنا أمك. سأنتظر خارجًا.", "[y_toilet] آه، المعذرة يا حبيبي! لم أعلم أنك في الداخل. أقفل المزلاج في المرة القادمة.", "[y_shower] المعذرة يا حبيبي! لا بأس، أكمل حمامك، سأنتظر.", "[y_sink] آه، أنت هنا يا حبيبي. المعذرة، سأنتظر حتى تنتهي.", "المعذرة يا حبيبي، لا بأس، أنا أمك. لكن لا تنسَ المزلاج."],
  karim: ["[y_nude] أستغفر الله! المرة القادمة تأكد أن تقفل الباب يا بني!", "[y_nude] ستيفن! أقفل المزلاج يا بني! المرة القادمة تأكد!", "[y_toilet] أوه! المرة القادمة تأكد أن تقفل الباب!", "[y_shower] المرة القادمة اسحب المزلاج يا بني!", "[y_sink] أنت هنا؟ المرة القادمة أقفل الباب.", "المرة القادمة تأكد أن تقفل الباب!"],
  amir: ["[y_nude] …مشكلتك أنك نسيت أن تقفل الباب. أكمل، لن أنظر.", "[y_toilet] مشكلتك أنك نسيت أن تقفل الباب. لا تهتم، سأغسل وجهي فقط.", "[y_shower] نسيتَ المزلاج. لا بأس، سأستعمل المغسلة بسرعة.", "[y_sink] مشكلتك أنك نسيت أن تقفل الباب. تحرك قليلًا.", "مشكلتك أنك نسيت أن تقفل الباب."],
  nadine: ["[y_nude] آآه! آسفة آسفة آسفة!", "[y_nude] ستيفن! لماذا لم تقفل الباب؟! آسفة!", "[y_toilet] آآه! آسفة! لم أرَ شيئًا!", "[y_shower] آسفة! ظننتُ الحمام فارغًا!", "[y_sink] آه! آسفة، ظننتُ أنه فارغ!", "آسفة! آسفة!"]
});
nvLs("r_bathOutNo", { all: ["لستُ في الحمام أصلًا."], nadine: ["أنا لستُ في الحمام!"] });
nvLs("r_bathOutMe", {
  layla: ["أنا من كان في الحمام يا حبيبي! اخرج أنت ودعني أنتهي.", "يا حبيبي، أنت من دخل عليّ!"],
  karim: ["أنت من دخل عليّ يا بني! اخرج واطرق الباب.", "أخرج؟ أنا كنتُ هنا قبلك يا بني!"],
  amir: ["أنا كنتُ هنا أولًا. اخرج أنت.", "…أنت من دخل."],
  nadine: ["أنت من دخل عليّ! اخرج أنت!", "لا! أنا كنتُ هنا أولًا! اخرج!"]
});
nvLs("r_bathOut1", { amir: ["حسنًا حسنًا، دقيقة وأنتهي.", "اهدأ، أغسل أسناني فقط وأخرج.", "نحن إخوة يا ستيفن. دقيقة."], all: ["دقيقة وأخرج."] });
nvLs("r_bathOut2", { amir: ["حسنًا، سأخرج. نادني حين تنتهي.", "…طيب. سأنتظر في الخارج.", "حسنًا. لكن اسحب المزلاج إذن."], all: ["حسنًا، سأخرج."] });
nvLs("r_noLookNo", { all: ["لا أنظر إليك أصلًا."], nadine: ["أنا لا أنظر إليك!"] });
nvLs("r_noLook", {
  amir: ["[y_share] لا أنظر إليك أصلًا. أنا مشغول بأسناني.", "[y_share] لا تقلق، عيني على المرآة.", "[y_share] كأنك لم تكن هنا.", "[y_his] أنت من دخل عليّ، ثم تقول لا تنظر إليّ؟"],
  layla: ["[y_his] يا حبيبي، أنت من دخل عليّ!", "لا أنظر يا حبيبي، لا تقلق.", "حسنًا يا حبيبي، أنا خارجة."],
  karim: ["[y_his] أنت من دخل يا بني!", "لا أنظر يا بني. أقفل الباب في المرة القادمة."],
  nadine: ["[y_his] أنت من دخل عليّ! اخرج!", "أنا لا أنظر! أغمضتُ عيني!", "لم أرَ شيئًا! أقسم!"]
});
nvLs("r_knockFirstNo", { all: ["أطرق الباب دائمًا."], nadine: ["أنا أطرق دائمًا!"] });
nvLs("r_knockFirst", {
  layla: ["معك حق يا حبيبي، المعذرة. وأنت اسحب المزلاج.", "حسنًا يا حبيبي، سأطرق في المرة القادمة."],
  karim: ["وأنت أقفل المزلاج يا بني! لكن معك حق، سأطرق.", "حسنًا يا بني. وأنت لا تنسَ المزلاج."],
  amir: ["وأنت أقفل الباب.", "…حسنًا. سأطرق."],
  nadine: ["آسفة! سأطرق في المرة القادمة!", "وأنت أقفل الباب! لكن… آسفة."]
});
nvLs("showerClothesGone", {
  layla: ["أين {itd}؟ تركتُ ملابسي على العلّاقة!", "من أخذ {itd} من الحمام؟"],
  karim: ["أين {itd}؟ تركتُ ملابسي على العلّاقة!", "يا أهل البيت، من أخذ {itd} من الحمام؟"],
  amir: ["…أين {itd}؟", "من أخذ {itd}؟"],
  nadine: ["ملابسي اختفت! من أخذ {itd}؟!", "أين {itd}؟!"]
});
// ---- التسوق بالنقود الحقيقية ----
nvLs("shopNoEnv", {
  layla: ["أين ظرف المصروف؟ كان هنا في المنضدة!", "سبحان الله، ظرف المصروف ليس في مكانه! هل رأى أحدكم ظرف المصروف؟", "من أخذ ظرف المصروف من المنضدة؟"]
});
nvLs("shopEnvEmpty", { layla: ["ظرف المصروف فارغ تقريبًا… سأطلب من أبي أمير.", "لم يبقَ في الظرف ما يكفي للتسوق."] });
nvLs("shopNoMoney", { layla: ["لا نقود أتسوق بها اليوم… سأؤجل التسوق.", "حسنًا، لا تسوق اليوم. سنتدبر أمرنا بما في البيت."] });
nvLs("shopAskK", { layla: ["يا أبا أمير، ظرف المصروف ليس في مكانه. أعطني من محفظتك لأتسوق.", "يا كريم، لم أجد الظرف… هل تعطيني محفظتك حتى أعود من سلة الجيران؟"] });
nvLs("shopKGive", { karim: ["خذي المحفظة يا أم أمير، ولا تنسي الباقي.", "تفضلي. وأين ذهب الظرف؟ عجيب!", "خذيها، وأعيديها لي حين ترجعين."] });
nvLs("shopKEmpty", { karim: ["المحفظة شبه فارغة يا أم أمير… لم أبع شيئًا يذكر اليوم.", "ليس فيها ما يكفي، الله يرزقنا."] });
nvLs("shopKNo", { karim: ["محفظتي ليست معي! كانت في المنضدة… أين ذهبت؟", "عجيب! المحفظة اختفت أيضًا!"] });
nvLs("shopKBack", { layla: ["هذه محفظتك يا أبا أمير، والباقي فيها.", "تفضل محفظتك، وجزاك الله خيرًا."] });
nvLs("shopNoNeed", { layla: ["كل ما في القائمة عندنا منه ما يكفي، لا حاجة للتسوق اليوم.", "شطبتُ ما يكفينا منه… لا داعي للذهاب إلى السوق الآن."] });
// ---- النور والأجهزة ----
nvLs("lightFlicker", {
  layla: ["يا حبيبي، توقف عن العبث بالمفتاح، ستحرق المصباح!", "ستيفن! كفى يا حبيبي، عيناي!", "ما هذا يا ستيفن؟ اترك المفتاح."],
  karim: ["يا بني! المصباح سيحترق! كفى!", "ستيفن! هل نحن في عرس؟ اترك المفتاح!", "الكهرباء ليست مجانية يا بني! كفى."],
  amir: ["ستيفن… توقف عن العبث بالمفتاح.", "…كفى.", "هل انتهيت؟"],
  nadine: ["هههه ديسكو! …لا، توقف يا ستيفن!", "ستيفن! توقف! سأخبر أبي!", "عيناي! كفى يا ستيفن!"]
});
nvLs("lightOffMe", {
  layla: ["[y_need] ستيفن! أنا أخيط، لا أرى شيئًا! أشعل النور يا حبيبي.", "[y_pray] …", "لماذا أطفأت النور يا حبيبي؟", "يا حبيبي، أنا هنا! النور!"],
  karim: ["[y_need] يا بني، أنا أقرأ! أشعل النور.", "لماذا أطفأت النور يا بني؟ أنا هنا!", "ستيفن! النور يا بني، لا أرى شيئًا."],
  amir: ["[y_need] ستيفن، أنا أدرس.", "[y_need] …كنتُ أقرأ.", "أنا هنا يا ستيفن.", "النور."],
  nadine: ["[y_need] ستيفن! أنا أكتب واجبي! أشعل النور!", "لماذا أطفأت النور؟! أخاف من الظلام!", "ستيفن! أنا هنا! أشعل النور!"]
});
nvLs("lightOffBed", { layla: ["شكرًا يا حبيبي، تصبح على خير.", "أحسنت، كنتُ سأنام."], karim: ["أحسنت يا بني، تصبح على خير."], amir: ["شكرًا."], nadine: ["لا! اتركه قليلًا… حسنًا، تصبح على خير."] });
nvLs("powerOut", {
  layla: ["انقطعت الكهرباء؟", "يا ساتر، انطفأ كل شيء!", "الكهرباء ذهبت… أين الشمعة؟"],
  karim: ["انقطعت الكهرباء! سأرى اللوحة.", "الكهرباء؟ لا حول ولا قوة إلا بالله.", "يبدو أن الكهرباء انقطعت عن الحي."],
  amir: ["انقطعت الكهرباء.", "…الكهرباء ذهبت."],
  nadine: ["آه! انطفأ كل شيء!", "ماما! الكهرباء انقطعت!", "الظلام! ستيفن، أين أنت؟"]
});
nvLs("lampDead", { amir: ["المصباح لا يضيء… غريب.", "…مصباح المكتب لا يعمل.", "لا كهرباء في المصباح؟"] });
nvLs("tvSockBusy", { all: ["المقبس مشغول بـ{it}… لا مكان لقابس التلفاز."], nadine: ["وضع أحدهم {it} مكان قابس التلفاز!"] });
nvLs("tvFixPlug", {
  layla: ["آه، قابس التلفاز مفصول! من فصله؟", "القابس خارج المقبس… أعدته."],
  karim: ["القابس مفصول يا جماعة! من فصله؟", "ها هي المشكلة، القابس خارج المقبس."],
  amir: ["القابس مفصول.", "…كانت مفصولة."],
  nadine: ["وجدتُها! القابس مفصول!", "من فصل قابس التلفاز؟!"]
});
nvLs("tvFixSw", {
  layla: ["مفتاح المقبس مطفأ… شغّلته.", "من أطفأ المقبس؟"],
  karim: ["المقبس مطفأ! من أطفأه؟", "ها هو، مفتاح المقبس كان مطفأً."],
  amir: ["مفتاح المقبس كان مطفأً.", "…المقبس."],
  nadine: ["المقبس مطفأ! شغّلته!", "وجدتُ السبب! المقبس كان مطفأً!"]
});
nvLs("brkFixed", { karim: ["القاطع كان نازلًا، رفعته. الحمد لله.", "تمام، رجعت الكهرباء."], layla: ["رفعتُ القاطع، رجعت الكهرباء.", "كان القاطع نازلًا."], amir: ["القاطع كان نازلًا. رفعته.", "تمام."] });
nvLs("brkShort", { karim: ["القاطع ينزل كلما رفعته! هناك تماس، لا تلمسوا شيئًا.", "في تماس في مكان ما… لا أحد يقترب من المقابس."], layla: ["القاطع ينزل من جديد! يا أبا أمير، تعال انظر."], amir: ["تماس. القاطع ينزل فورًا."] });
nvLs("brkHot", { karim: ["القاطع ساخن، ننتظر قليلًا. افصلوا بعض الأجهزة."], layla: ["القاطع ساخن… ننتظر."], amir: ["القاطع ساخن من الحمل. ننتظر."] });
nvLs("tvNoIdea", { all: ["لا أعرف لماذا لا يعمل."], nadine: ["لا أعرف ماذا به!"], karim: ["عجيب… كل شيء سليم ولا يعمل."] });
nvLs("tvTell", {
  nadine: ["بابا! التلفاز لا يشتغل! تعال انظر!", "ماما، التلفاز معطل! أصلحه أرجوك!", "يا {o}! التلفاز لا يعمل!"],
  amir: ["التلفاز لا يعمل يا أبي. القاطع؟", "أبي، التلفاز لا يشتغل."],
  layla: ["يا أبا أمير، التلفاز لا يشتغل، انظر ما به.", "يا كريم، التلفاز معطل."]
});
nvLs("tvTellR", { karim: ["حسنًا، سأرى ما به.", "سآتي، دعيني أنظر.", "لحظة، سأتفقده."], layla: ["سأنظر ما به يا حبيبتي.", "حسنًا، لحظة."], amir: ["سأرى.", "حسنًا."] });
nvLs("tvFixed", { all: ["اشتغل التلفاز."], nadine: ["اشتغل! يا سلام!", "رجع التلفاز!"], karim: ["تفضلوا، اشتغل التلفاز."], layla: ["اشتغل التلفاز يا حبيبتي."] });

// ---- بنك 12: ما يلبسه ستيفن — العري، والعقاب، والملابس المستعارة، والمديح والنقد بحسب الذوق ----
nvLs("bareSee", {
  amir: ["[y_shirt] …قميصك؟ الجو ليس صيفًا.", "[y_shirt] البس قميصك، أمي ستراك.", "[y_shirt] تمشي بلا قميص؟ كما تريد.",
    "[y_under] البس بنطالك يا ستيفن… بهدوء أقولها لك، لا أحد يريد أن يرى هذا.", "[y_under] ستيفن. بنطالك. الآن.", "[y_under] ألا تلاحظ أنك بملابسك الداخلية؟ البس شيئًا قبل أن تراك نادين.",
    "[y_nude] البس ملابسك، لا تبقَ عاريًا هكذا… لو رآك أحد غيري.", "[y_nude] يا رجل! غطِّ نفسك… لا أريد أن أرى هذا.", "[y_nude] …لن أسأل. فقط البس شيئًا."],
  layla: ["[y_shirt] البس شيئًا يا حبيبي، ستبرد.", "[y_shirt] أين قميصك؟ البسه قبل أن تمرض.", "[y_shirt] حبيبي، البس قميصك، البيت ليس دافئًا.",
    "[y_under] ستيفن! البس ملابسك فورًا! أختك في البيت!", "[y_under] ما هذا يا ولد؟! البس بنطالك!", "[y_under] يا حبيبي، هكذا تمشي في البيت؟ اذهب والبس!",
    "[y_nude] يا إلهي! ستيفن! غطِّ نفسك حالًا!", "[y_nude] أستغفر الله! البس ملابسك الآن يا ولد!", "[y_nude] ستيفن!! ماذا جرى لك؟ البس شيئًا فورًا!"],
  karim: ["[y_shirt] البس قميصك، هذا ليس شاطئًا.", "[y_shirt] في بيتنا نلبس ملابسنا يا بني.", "[y_shirt] أختك في البيت، البس قميصك.",
    "[y_under] ستيفن! ما هذا المنظر؟ اذهب والبس فورًا!", "[y_under] أهذا لباس تمشي به أمام أمك وأختك؟ البس الآن!", "[y_under] يا بني، البيت ليس غرفتك. البس بنطالك حالًا.",
    "[y_nude] ستيفن!! اذهب إلى غرفتك والبس حالًا! سنتكلم بعدها.", "[y_nude] لا حول ولا قوة إلا بالله! البس ملابسك الآن، وبعدها تعال إليّ.", "[y_nude] ما هذا يا ولد؟! غطِّ نفسك فورًا!"],
  nadine: ["[y_shirt] إيه! البس قميصك!", "[y_shirt] ستيفن! البس شيئًا، هذا مقرف!", "[y_shirt] لماذا بلا قميص؟ لست في المسبح!",
    "[y_under] آآآه! عيني! البس بنطالك!", "[y_under] ستيفن!! لماذا تمشي هكذا؟! سأخبر بابا!", "[y_under] إيييه! غطِّ نفسك! بابا!",
    "[y_nude] آآآآه! لا! سأخبر بابا!", "[y_nude] يا إلهي! عيني! بابااا!", "[y_nude] ستيفن!!! لماذا؟! باباااا!"]
});
nvLs("bareAgain", {
  amir: ["قلتُ لك البس. ما زلتَ هكذا؟", "…ما زلتَ هكذا؟ جديًا؟"],
  layla: ["ستيفن، قلتُ لك البس! لا تجعلني أكررها.", "ما زلتَ بلا ملابس؟ اذهب الآن يا ولد!"],
  karim: ["قلتُ لك البس! ألم تسمع؟", "ستيفن! للمرة الثانية: اذهب والبس فورًا!", "هل تسمعني يا ولد؟ البس!"],
  nadine: ["ما زلتَ هكذا؟! سأخبر بابا حقًا!", "ستيفن!! قلتُ لك البس!"]
});
nvLs("bareTell", {
  nadine: ["[y_nude] بابا! ستيفن يمشي في البيت بلا ملابس!", "[y_nude] بابا، ستيفن لا يلبس شيئًا… رأيته بعيني!", "[y_under] بابا! ستيفن يمشي بملابسه الداخلية!", "[y_under] بابا، تعال انظر إلى ستيفن! يمشي بلا بنطال!",
    "ماما! ستيفن يمشي بلا ملابس!", "ماما، قولي لستيفن أن يلبس!"]
});
nvLs("bareToldR", {
  karim: ["حسنًا يا ابنتي، اذهبي إلى غرفتك، سأكلمه.", "أعوذ بالله… سأتفاهم معه.", "اذهبي يا حبيبتي، أنا سأتصرف."],
  layla: ["اذهبي إلى غرفتك يا حبيبتي، سأكلمه.", "هذا الولد! سأكلمه، اذهبي أنتِ."]
});
nvLs("bareScold", {
  karim: ["[y_still] أختك جاءتني مفزوعة! ما هذا يا ستيفن؟ البس ملابسك الآن.", "[y_still] ما زلتَ هكذا؟! البيت فيه أم وأخت، البس حالًا!",
    "[y_dressed] أختك أخبرتني بما رأت. لا أريد أن يتكرر هذا، مفهوم؟", "[y_dressed] سمعتُ ما فعلت. البس دائمًا في البيت، مفهوم؟"],
  layla: ["[y_still] نادين جاءتني تبكي تقريبًا! البس ملابسك يا ستيفن!", "[y_still] يا ولد، اذهب والبس الآن!",
    "[y_dressed] نادين أخبرتني… يا حبيبي، لا تمشِ هكذا في البيت مرة أخرى، مفهوم؟", "[y_dressed] حبيبي، أختك انزعجت كثيرًا. لا تكررها، اتفقنا؟"]
});
nvLs("punGive", {
  karim: ["وعقابك: لا تلفاز اليوم. وإن شغّلته سأعرف.", "أنت ممنوع من التلفاز حتى الغد. هذا عقابك.", "لا تلفاز الليلة يا ستيفن. لعلك تتعلم."]
});
nvLs("punTv", {
  karim: ["أنت معاقب، لا تلفاز اليوم. أطفئه.", "ألم أقل لك لا تلفاز؟ أطفئه الآن.", "ستيفن! العقاب عقاب. أطفئ التلفاز."],
  layla: ["أبوك قال لا تلفاز اليوم يا حبيبي… أطفئه.", "حبيبي، أنت معاقب، تذكر؟ أطفئه قبل أن يراك أبوك."],
  amir: ["أبي سيغضب إن رآك… أنت معاقب، تذكر؟", "…ألستَ ممنوعًا من التلفاز اليوم؟"],
  nadine: ["ستيفن معاقب! بابا قال لا تلفاز!", "سأخبر بابا أنك تشاهد التلفاز!"]
});
nvLs("r_bareOk", {
  amir: ["جيد.", "شكرًا."], layla: ["أحسنت يا روحي.", "هكذا أحبك يا حبيبي."], karim: ["هكذا أريدك.", "جيد. ولا تكررها."], nadine: ["أخيرًا!", "شكرًا… عيني تؤلمني الآن."]
});
nvLs("r_bareNo", {
  amir: ["…كما تريد، لكن لا تجلس على الأريكة هكذا.", "حسنًا، لكن أمي ستراك."],
  layla: ["لا تجادلني يا ستيفن، البس!", "هذا ليس نقاشًا يا ولد. البس الآن."],
  karim: ["في بيتي تحترم قواعدي. البس الآن.", "لا. ستلبس الآن، وانتهى الكلام."],
  nadine: ["سأخبر بابا إذن!", "حسنًا، سأخبر بابا!"]
});
nvLs("borrowMine", {
  amir: ["هذا {it} لي… لا بأس، لكن اغسله قبل أن تعيده.", "هذا {itd} من درجي… نتشارك كل شيء، أعرف، فقط أعده.", "…هذا {it} لي. يليق بك أكثر مني على كل حال."],
  karim: ["هذا {it} لي يا ستيفن! هل ضاقت ملابسك؟", "تلبس {itd} الذي لي؟ إنه كبير عليك يا بني.", "هههه، تلبس ثياب أبيك؟ خذه إن أعجبك، لكن أعده."],
  layla: ["هذا {it} لي! ماذا تفعل يا ولد؟ اخلعه قبل أن يراك أحد.", "هههه، {itd} الذي لي؟ يا مجنون، أعده إلى خزانتي.", "ستيفن! هذا {it} لي! ما هذه اللعبة؟"],
  nadine: ["هذا {it} لي! اخلعه! ستوسّعه!", "ستيفن! لماذا تلبس {itd} الذي لي؟ أعده!", "{itd} الذي لي؟! أعده فورًا! سأخبر ماما!"]
});
nvLs("borrowOther", {
  amir: ["أليس هذا من ملابس {o}؟", "…تلبس من ملابس {o}؟ هل يعرف؟"],
  layla: ["هذا من ملابس {o}؟ هل استأذنته؟", "يا ولد، هذا {it} من ملابس {o}! هل أذن لك؟"],
  karim: ["هذا من ملابس {o}، أليس كذلك؟ استأذنتَ؟", "تلبس من ملابس {o}؟ هل أخذت إذنه؟"],
  nadine: ["ههه! أنت تلبس من ملابس {o}!", "هذا {it} من ملابس {o}! هل يعرف أنك أخذته؟"]
});
nvLs("r_brwMine", {
  amir: ["[y_yes] جيد. فقط لا تضعه في الغسالة مع الألوان.", "[y_no] …ليس لك؟ هذا {it} لي، أعرف ملابسي.", "حسنًا."],
  karim: ["[y_yes] لا بأس يا بني، لكن أعده مكانه.", "[y_no] لا تقل لي ليس لي، أعرف ملابسي!", "حسنًا يا بني."],
  layla: ["[y_yes] حسنًا… لكن أعده مكويًا.", "[y_no] تقول ليس لي؟ أنا خطته بيدي!", "حسنًا يا حبيبي."],
  nadine: ["[y_yes] أعده الآن!", "[y_no] كذاب! هذا لي!", "أعده!"]
});
nvLs("r_brwOther", {
  all: ["[y_yes] جيد، المهم أنك استأذنت.", "[y_no] اسأله قبل أن تأخذ شيئًا له.", "حسنًا."],
  nadine: ["[y_yes] حسنًا… لكنه لا يليق بك! ههه", "[y_no] سأخبره! ههه", "ههه."]
});
nvLs("fitLike", {
  layla: ["ما أحلاك يا حبيبي! هذا يليق بك.", "ما شاء الله، كأنك عريس!", "هذا اللون جميل عليك، الله يحفظك.", "ما شاء الله عليك، هذا {it} يليق بك."],
  karim: ["لبسك مرتب اليوم، هكذا الرجال.", "ما شاء الله، أنيق.", "هذا {it} جميل يا بني."],
  nadine: ["واو! {it} جميل! من أين؟", "لونه حلو! يليق بك.", "أخيرًا لون جميل! هذا {it} يعجبني."],
  amir: ["ليس سيئًا.", "هذا {it} جيد… من أين أخذته؟", "…هذا {it} يعجبني."]
});
nvLs("fitMeh", {
  layla: ["هذا {it} قديم… دعني أخيط لك واحدًا جديدًا.", "البس شيئًا أرتب من هذا يا حبيبي.", "هذا {it} متسخ يا حبيبي، ضعه في السلة."],
  karim: ["ما هذا الذي تلبسه؟ البس شيئًا محترمًا.", "ما هذا {itd}؟ في أيامنا لم نكن نلبس هكذا.", "هذا لا يليق بك يا بني."],
  nadine: ["أسود مرة أخرى؟ صرتَ مثل أمير!", "ممل… البس شيئًا ملونًا!", "لون {itd} كئيب."],
  amir: ["هذا اللون يؤذي عيني.", "…هل ستخرج بهذا؟", "هذا {it} صارخ جدًا."]
});
nvLs("r_fitThx", {
  layla: ["عافاك الله يا روحي.", "الله يحفظك."], karim: ["بارك الله فيك.", "العفو يا بني."], nadine: ["عفوًا! ههه", "أنا أعرف في الألوان!"], amir: ["…لا شكر."]
});
nvLs("r_fitMeh", {
  layla: ["[y_no] كما تريد يا حبيبي، أنا أقول رأيي فقط.", "حسنًا يا حبيبي."], karim: ["[y_no] رأيي قلته.", "حسنًا."],
  nadine: ["[y_no] ذوقك غريب! ههه", "حسنًا."], amir: ["[y_no] كما تريد.", "حسنًا."]
});
nvLs("r_myShirtY", {
  amir: ["نتشارك كل شيء منذ صغرنا… سأغسله وأعيده.", "كان على الكرسي، وكنتُ مستعجلًا. سأعيده.", "…ألم نتفق أن ما في الدرج للاثنين؟ حسنًا، سأعيده."]
});
nvLs("r_myShirtO", { all: ["هذا {itd} لك؟ ظننته لي… سأعيده.", "آه، المعذرة، سأعيده."] });
nvLs("r_myShirtN", {
  amir: ["أي قميص؟ هذا لي.", "ليس لك، انظر جيدًا.", "…هذا لي يا ستيفن."],
  karim: ["قميصك؟ هذا قميصي يا بني!", "ما بك؟ هذا لي."], layla: ["قميصك؟ لا يا حبيبي، هذا لي.", "ههه، هذا لي يا حبيبي."], nadine: ["قميصك؟! هذا لي! ههه", "لا! هذا لي!"]
});

// ---- بنك 13: اليدان، وما يعطيه ستيفن بحسب نوعه وصاحبه ومن أين أُخذ ----
nvLs("gift_handsFull", {
  karim: ["يداي مشغولتان يا بني، ألا ترى ما أحمل؟", "ليس الآن يا بني، يداي ممتلئتان.", "انتظر حتى أضع ما في يدي."],
  layla: ["حبيبي، يداي ممتلئتان، ضعه على الطاولة.", "ألا ترى ما أحمله يا حبيبي؟", "انتظر يا حبيبي حتى أضع هذا."],
  amir: ["يداي مشغولتان.", "…ألا ترى أني أحمل أشياء؟", "ضعه جانبًا، سآخذه بعد قليل."],
  nadine: ["لا تعطني شيئًا ويداي مشغولتان!", "لا أستطيع! يداي ممتلئتان!", "ألا ترى؟ أنا أحمل أشياء!"]
});
nvLs("gift_dirtyClMom", {
  layla: ["هات يا حبيبي، سأضعه في سلة الغسيل.", "وسخ؟ هاته، لكن المرة القادمة ضعه في السلة بنفسك.", "حسنًا يا حبيبي، إلى السلة."]
});
nvLs("gift_dirtyClNo", {
  karim: ["هذا وسخ يا بني! ضعه في سلة الغسيل بنفسك.", "ماذا أفعل بثياب وسخة؟ السلة عند باب الحمام.", "لا يا بني، مكانها سلة الغسيل لا يدي."],
  amir: ["وسخ. ضعه في السلة.", "…لماذا تعطيني ثيابًا وسخة؟", "لا شكرًا. السلة عند باب الحمام."],
  nadine: ["إيييه! وسخ! أبعده عني!", "رائحته! ضعه في السلة!", "لا! لن ألمسه!"]
});
nvLs("gift_trash", {
  karim: ["هذه قمامة يا بني، ارمها في سلة المهملات.", "ماذا أفعل بهذه؟ السلة في المطبخ."],
  amir: ["لماذا تعطيني قمامة؟", "…سلة المهملات هناك."],
  nadine: ["إيه! هذه قمامة! ارمها أنت!", "لا أريدها! ارمها في السلة!"]
});
nvLs("gift_trashMom", { layla: ["هاتها يا حبيبي، سأرميها.", "حسنًا، إلى سلة المهملات. المرة القادمة ارمها بنفسك."] });
nvLs("gift_toyN", {
  nadine: ["كم مرة قلت لك لا تلعب بدماي!", "لماذا {itd} معك؟ هل دخلت غرفتي؟", "أعطني إياها! لا تلمس ألعابي مرة أخرى!", "ستيفن! لماذا أخذتها من رفّي؟"]
});
nvLs("gift_myRoom", {
  karim: ["هذا من غرفتنا يا بني… ماذا كنت تفعل به؟", "ومن أذن لك أن تأخذه من غرفتنا؟"],
  layla: ["هذا من غرفتي يا حبيبي… ماذا كنت تفعل به؟", "حبيبي، لا تأخذ شيئًا من غرفتنا دون أن تسأل."],
  amir: ["هذا كان في مكانه عندي… لماذا أخذته؟", "…متى أخذته؟ اسألني المرة القادمة."],
  nadine: ["لماذا {itd} معك؟ هل دخلت غرفتي؟!", "كم مرة قلت لك لا تدخل غرفتي!", "هذا من غرفتي! لا تأخذ أغراضي!"]
});
nvLs("gift_mineHere", {
  karim: ["الله يرضى عليك يا بني، هذا لي.", "آه، {itd}. شكرًا يا بني."],
  layla: ["شكرًا يا حبيبي، سأعيده إلى مكانه.", "الله يرضى عليك، هذا لي."],
  amir: ["شكرًا. هذا لي.", "…آه، {itd}. شكرًا."],
  nadine: ["هذا لي! شكرًا!", "{itd}! شكرًا يا ستيفن."]
});
nvLs("gift_others", {
  karim: ["هذا {lo} يا بني، أعده إلى مكانه.", "ليس لي، أعطه {lo}."],
  amir: ["هذا {lo}، لا لي.", "…أعطه {lo}."],
  nadine: ["هذا ليس لي! إنه {lo}!", "أعطه {lo}، لا أريده."]
});
nvLs("gift_othersMom", { layla: ["هذا {lo}… هاته يا حبيبي، سأعيده إلى مكانه.", "حسنًا، سأضعه في مكانه قبل أن يبحث عنه {o}."] });
nvLs("gift_useless", {
  karim: ["وماذا أفعل بهذا يا بني؟ أعده إلى مكانه.", "{itd}؟ لا أحتاجه الآن، ضعه في مكانه."],
  amir: ["…ولماذا تعطيني هذا؟", "{itd}؟ لا أحتاجه. أعده إلى مكانه."],
  nadine: ["ماذا أفعل به؟ لا أريده!", "{itd}؟ لماذا تعطيني إياه؟"]
});
nvLs("gift_uselessMom", { layla: ["شكرًا يا حبيبي… سأضعه في مكانه.", "{itd}؟ هاته، سأعيده إلى مكانه."] });

// ---- بنك 14: وعي الأشياء — ما على الأرض، وما ليس في مكانه، والمفقود، والتحقيق في غرفة نادين، والقمامة ----
nvLs("it_handsFull", {
  karim: ["يداي مشغولتان… سأرفعه بعد قليل."], layla: ["يداي ممتلئتان… سأعود لهذا بعد قليل."],
  amir: ["…يداي مشغولتان الآن."], nadine: ["يداي مشغولتان!"]
});
nvLs("it_mineOdd", {
  karim: ["ما الذي يفعله {itd} هنا؟", "[y_floor] {itd} على الأرض؟ من أنزل{h} من مكان{h}؟", "[y_saw] ستيفن، رأيتك تحمل {itd}. لماذا ترك{t}{h} هنا؟", "[y_sawdrop] رأيتك ترمي{h} يا ستيفن! {ha} {itd} لي."],
  layla: ["{itd} هنا؟ أنا لم أضع{h} هنا…", "[y_floor] {itd} على الأرض! من أسقط{h}؟", "[y_saw] ستيفن حبيبي، رأيت {itd} معك قبل قليل… لماذا ترك{t}{h} هنا؟", "[y_sawdrop] رأيتك يا ستيفن! لا ترمِ أغراضي على الأرض."],
  amir: ["…{itd} هنا؟ غريب.", "[y_floor] من رمى {itd} على الأرض؟", "[y_saw] {kn} معك قبل قليل يا ستيفن… لا تلعب بأغراضي.", "[y_sawdrop] رأيتك ترمي{h}. لماذا؟"],
  nadine: ["{itd} هنا؟! من أخذ{h}؟", "[y_floor] لماذا {itd} على الأرض؟!", "[y_saw] ستيفن! {kn} معك! لا تلمس أغراضي!", "[y_sawdrop] رأيتك ترمي{h}! سأخبر أبي!"]
});
nvLs("it_found", {
  karim: ["ها {hw} {itd}! من وضع{h} هنا؟", "[y_out] {itd} خارج البيت؟! من أخرج{h} إلى هنا؟", "وجدت{h} أخيرًا… من نقل{h} من مكان{h}؟"],
  layla: ["ها {hw}! {itd} هنا! من رما{h} هنا؟", "[y_out] {itd} أمام الباب؟! سبحان الله، من أخرج{h} إلى هنا؟", "وجدتُ {itd}… من الذي يحرك أغراض البيت؟"],
  amir: ["ها {hw} {itd}. كنت أبحث عن{h}.", "[y_out] …ماذا {ya}فعل {itd} في الخارج؟"],
  nadine: ["وجدت{h}! {itd} هنا! من أخذ{h}؟!", "[y_out] {itd} في الخارج؟! من فعل هذا؟"]
});
nvLs("it_sharp", {
  karim: ["{itd} على الأرض؟! قد يدوس علي{h} أحد! من ترك{h} هنا؟", "[y_out] ما هذا أمام الباب؟ {itd} في الخارج؟! من رما{h}؟", "[y_sawdrop] ستيفن! لا ترمِ الأدوات الحادة على الأرض، قد تؤذي أحدًا!"],
  layla: ["يا إلهي، {itd} على الأرض! {kn} يمكن أن {ya}جرح أحدًا!", "[y_out] {itd} أمام الباب؟! من أخرج{h} من المطبخ؟", "[y_sawdrop] ستيفن! {ha} {itd}، ليس لعبة!"],
  amir: ["…{itd} على الأرض؟ خطر. سأعيد{h}.", "[y_out] لماذا {itd} في الخارج؟"]
});
nvLs("it_sharpN", { nadine: ["ماما! {itd} على الأرض!", "بابا! {itd} على الأرض! تعال!", "ماما، تعالي! شيء حاد على الأرض!"] });
nvLs("it_comingSharp", {
  karim: ["لا تلمسي{h} يا نادين، أنا قادم.", "ابتعدي عن{h} يا حبيبتي، سأرفع{h}."],
  layla: ["لا تلمسي{h} يا حبيبتي! أنا قادمة.", "ابتعدي يا نادين، سأرفع{h} أنا."]
});
nvLs("it_trash", {
  karim: ["قمامة على الأرض؟ سلة المهملات في المطبخ.", "من رمى هذه هنا؟", "[y_sawdrop] رأيتك ترميها يا ستيفن. السلة موجودة!"],
  layla: ["من رمى هذه على الأرض؟ للقمامة مكان يا جماعة!", "قمامة على الأرض… سأرميها.", "[y_sawdrop] ستيفن! رأيتك! ارمِ القمامة في السلة لا على الأرض."],
  amir: ["…قمامة على الأرض.", "من يرمي القمامة هكذا؟", "[y_sawdrop] ستيفن، السلة هناك."],
  nadine: ["إيه! قمامة على الأرض!", "من رمى هذه؟ مقرف!", "[y_sawdrop] رأيتك ترميها! سأخبر ماما!"]
});
nvLs("it_food", {
  karim: ["طعام على الأرض؟ نعمة الله لا تُرمى هكذا!", "من أسقط {itd}؟", "[y_sawdrop] يا ستيفن، الطعام نعمة! لا يُرمى على الأرض."],
  layla: ["{itd} على الأرض؟! خسارة… لم {ya}عد {ya}صلح.", "من أوقع {itd}؟ نعمة الله يا أولاد!", "[y_sawdrop] ستيفن! هل رأيت ما فعلت؟ الطعام لا يُرمى!"],
  amir: ["…{itd} على الأرض.", "من أسقط هذا؟"],
  nadine: ["إيه! {itd} على الأرض!", "من رمى الطعام؟ سأخبر ماما!"]
});
nvLs("it_dirtyL", {
  layla: ["ملابس وسخة على الأرض! مكانها سلة الغسيل!", "[y_fam] {itd} {lw} على الأرض… سأضعه في السلة.",
    "[y_st y_m1] ستيفن! ملابسك الوسخة على الأرض؟ مكانها سلة الغسيل يا حبيبي.", "[y_st y_m2] هذه المرة الثانية اليوم يا ستيفن! سلة الغسيل لم تُصنع للزينة.",
    "[y_st y_m3] هذا كثير! أنا لست خادمة أجمع ملابسك من الأرض!", "[y_sawdrop] رأيتك ترميها يا ستيفن! ارفعها وضعها في السلة!",
    "[y_mine] آه، هذه لي… كيف وقعت هنا؟"]
});
nvLs("it_dirtyA", {
  amir: ["…من رمى ملابسه الوسخة هنا؟ الرائحة!", "[y_st y_myroom] ستيفن، الغرفة غرفتي أيضًا. ارفع ملابسك الوسخة.", "[y_st] ملابسك الوسخة على الأرض يا ستيفن.", "[y_sawdrop] رأيتك. ضعها في السلة على الأقل.", "[y_fam] …{itd} {lw} على الأرض. ليس شأني."]
});
nvLs("it_underA", {
  amir: ["…ملابس داخلية على الأرض؟ حقًا؟", "[y_st] ستيفن… ملابسك الداخلية على الأرض. أرجوك.", "[y_st y_myroom] في غرفتنا يا ستيفن؟ ملابسك الداخلية على الأرض؟ ارفعها.", "[y_fam] …{itd} {lw}؟ لن ألمسها."]
});
nvLs("it_dirtyK", {
  karim: ["ملابس وسخة على الأرض؟ ما هذا الإهمال؟", "[y_st] ستيفن! ملابسك الوسخة على الأرض! أهكذا نعيش؟", "[y_sawdrop] رأيتك ترميها يا ستيفن! ارفعها حالًا.", "[y_fam] {itd} {lw} على الأرض… سأكلمه."]
});
nvLs("it_underK", {
  karim: ["ملابس داخلية على الأرض؟ أستغفر الله… من صاحبها؟", "[y_st] ستيفن! ملابسك الداخلية على الأرض؟ في بيت فيه أمك وأختك؟", "[y_sawdrop] رأيتك يا ستيفن! هذا عيب!", "[y_fam] {itd} {lw} على الأرض؟ ما هذا؟"]
});
nvLs("it_dirtyN", {
  nadine: ["إيييه! ملابس وسخة على الأرض! مقرف!", "[y_st] ستيفن! ملابسك الوسخة على الأرض! الرائحة!", "[y_sawdrop] رأيتك ترميها! ماما!", "[y_fam] إيه! {itd} {lw} على الأرض!"]
});
nvLs("it_underN", {
  nadine: ["إيييه! ملابس داخلية على الأرض! مقرف!", "[y_st] ستيفن! ملابسك الداخلية على الأرض! هذا مقرف!", "[y_fam] إيييه! {itd} {lw}! لن أقترب منها!"]
});
nvLs("it_cloth", {
  karim: ["لماذا الملابس على الأرض؟", "[y_st] ستيفن، ملابسك على الأرض.", "[y_sawdrop] رأيتك ترميها يا ستيفن. ارفعها."],
  layla: ["ملابس على الأرض… سأطويها وأعيدها.", "[y_st] ستيفن، ملابسك على الأرض مرة أخرى!", "[y_fam] {itd} {lw} على الأرض… سأعيد{h} إلى مكان{h}.", "[y_sawdrop] رأيتك يا ستيفن! ارفعها، لا أحب الفوضى."],
  amir: ["…ملابس على الأرض.", "[y_st y_myroom] ستيفن، ملابسك على أرض الغرفة."],
  nadine: ["لماذا الملابس على الأرض؟", "[y_st] ستيفن! ملابسك على الأرض!"]
});
nvLs("it_item", {
  karim: ["لماذا {itd} على الأرض؟", "[y_surf] {itd} هنا؟ ليس هذا مكان{h}.", "[y_sawdrop] ستيفن، رأيتك ترمي {itd}. أعد{h} إلى مكان{h}."],
  layla: ["{itd} على الأرض؟ سأعيد{h} إلى مكان{h}.", "[y_surf] ومن وضع {itd} هنا؟ ليس هذا مكان{h}.", "[y_sawdrop] ستيفن، لماذا ترمي {itd}؟", "كل شيء في هذا البيت له مكان يا أولاد!"],
  amir: ["…{itd} على الأرض.", "[y_surf] …{itd} هنا؟ غريب."],
  nadine: ["لماذا {itd} على الأرض؟", "[y_surf] من وضع {itd} هنا؟"]
});
nvLs("it_pickAsk", {
  karim: ["ستيفن! ملابسك على الأرض. ارفعها الآن.", "[y_sawdrop] رأيتك ترميها يا ستيفن. ارفعها وضعها في السلة.", "ستيفن، {itd} {pl}. ارفع{h}."],
  layla: ["ستيفن حبيبي، ارفع ما رميته على الأرض.", "ستيفن، {itd} {pl}. ارفع{h} من فضلك."]
});
nvLs("it_messScold", {
  layla: ["ستيفن، تعال هنا. رفعتُ أغراضك عن الأرض أكثر من مرة اليوم! ارفعها بنفسك من الآن، مفهوم؟",
    "حبيبي، أنا لست خادمة في هذا البيت. ملابسك مكانها السلة، وأغراضك لها أماكنها. مفهوم؟",
    "[y_m5] يا ستيفن! خمس مرات اليوم! كل شيء ترميه على الأرض وأنا أجمع وراءك! هذا لن يستمر."]
});
nvLs("it_hampFull", {
  layla: ["سلة الغسيل فاضت! يجب أن أشغّل الغسالة.", "الملابس حول السلة على الأرض… حان وقت الغسيل."],
  karim: ["سلة الغسيل ممتلئة حتى فاضت."], amir: ["…السلة ممتلئة."], nadine: ["السلة ممتلئة! أين أضع ملابسي؟"]
});
nvLs("it_tbagIn", {
  karim: ["كيس القمامة داخل البيت؟ مكانه في الخارج!"], layla: ["من ترك كيس القمامة هنا؟ الرائحة! يجب أن يخرج."],
  amir: ["…كيس قمامة هنا؟"], nadine: ["إيه! كيس قمامة في البيت!"]
});
nvLs("it_myToss", { amir: ["آه… ملابس الأمس. كنت منهكًا.", "…نسيتها على الأرض أمس."], karim: ["آه، هذه لي… نسيتها."], layla: ["آه، تركتها هنا أمس."], nadine: ["أوه، هذه لي!"] });
nvLs("it_bagToss", { amir: ["…يوم طويل.", "…سأرتب لاحقًا."], nadine: ["أففف! تعبت!", "لا أريد أن أرى الكتب اليوم!"] });
nvLs("it_tiredDrop", { amir: ["…متعب جدًا. سأرتبها غدًا.", "…لا طاقة لي. غدًا."] });

// ---- المفقود ----
nvLs("it_missSelf", {
  karim: ["أين {itd}؟ {kn} هنا…", "غريب… {itd} ليس{t} في مكان{h}."],
  layla: ["أين {itd}؟ {kn} هنا قبل قليل!", "من أخذ {itd} من مكان{h}؟"],
  amir: ["…أين {itd}؟", "{kn} {itd} هنا. غريب."],
  nadine: ["أين {itd}؟! {kn} هنا!", "من أخذ {itd}؟!"]
});
nvLs("it_missAsk", {
  karim: ["{O}، هل رأيتَ {itd}؟", "[of] {O}، هل رأيتِ {itd}؟ ليس{t} في مكان{h}."],
  layla: ["{O}، هل رأيتَ {itd}؟ ليس{t} في مكان{h}!", "[of] {O}، هل رأيتِ {itd}؟", "[o_karim] يا كريم، هل رأيتَ {itd}؟ {kn} هنا!"],
  amir: ["{O}، هل رأيتَ {itd}؟", "[of] {O}، هل رأيتِ {itd}؟"],
  nadine: ["{O}! هل رأيتَ {itd}؟", "[of] {O}! هل رأيتِ {itd}؟"]
});
nvLs("it_missSaw", {
  karim: ["نعم، رأيت{h} {pl}."], layla: ["نعم، رأيت{h} {pl}.", "رأيت{h} {pl} قبل قليل."],
  amir: ["…رأيت{h} {pl}.", "نعم. {pl}."], nadine: ["نعم! رأيت{h} {pl}!", "إن{h} {pl}!"]
});
nvLs("it_missStHad", {
  karim: ["رأيت ستيفن يحمل{h} قبل قليل.", "[y_sawdrop] رأيت ستيفن يرمي{h}. اسأله."],
  layla: ["رأيت{h} مع ستيفن قبل قليل.", "[y_sawdrop] رأيت ستيفن يرمي{h}… اسأله."],
  amir: ["…{kn} مع ستيفن.", "[y_sawdrop] ستيفن رما{h}. اسأله."],
  nadine: ["{kn} مع ستيفن! رأيت{h}!", "[y_sawdrop] ستيفن رما{h}! رأيته!"]
});
nvLs("it_missNo", {
  karim: ["[of] لا، لم أر{h}. اسألي ستيفن.", "[om] لا، لم أر{h}. اسأل ستيفن.", "[of] لا والله لم أر{h}.", "[om] لا والله لم أر{h}."], layla: ["لا، لم أر{h}.", "لا… ربما ستيفن يعرف."],
  amir: ["…لا.", "لم أر{h}."], nadine: ["لا! لم أر{h}!", "لا أعرف! ليس أنا!"]
});
nvLs("it_missThanks", { karim: ["جزاك الله خيرًا."], layla: ["شكرًا يا حبيبي.", "[of] شكرًا يا حبيبتي."], amir: ["شكرًا."], nadine: ["شكرًا!"] });
nvLs("it_missKnow", {
  karim: ["أين {itd}؟… آه، رأيت ستيفن يرمي{h}. {hw} {pl}.", "{itd} ليس{t} في مكان{h}… طبعًا، رأيت ستيفن يرمي{h} {pl}."],
  layla: ["أين {itd}؟… آه صحيح، رأيت ستيفن يرمي{h} {pl}!", "{itd} ليس{t} هنا… طبعًا، ستيفن رما{h} {pl}."],
  amir: ["…{itd}؟ آه، ستيفن رما{h} {pl}."], nadine: ["أين {itd}؟ آه! ستيفن رما{h} {pl}!"]
});
nvLs("it_missAskSt", {
  karim: ["ستيفن، هل أخذتَ {itd}؟ ليس{t} في مكان{h}.", "[y_has] ستيفن، لماذا {itd} معك؟", "[y_saw] ستيفن، رأيتك تحمل {itd}. أين {hw} الآن؟"],
  layla: ["ستيفن حبيبي، هل أخذتَ {itd}؟ لم أجد{h} في مكان{h}.", "[y_has] ستيفن، لماذا {itd} معك؟", "[y_saw] ستيفن، رأيت {itd} معك قبل قليل. أين وضعت{h}؟"],
  amir: ["ستيفن، هل أخذتَ {itd}؟", "[y_has] …لماذا {itd} معك؟", "[y_saw] رأيت{h} معك. أين {hw}؟"],
  nadine: ["ستيفن! هل أخذتَ {itd}؟!", "[y_has] لماذا {itd} معك؟! {ha} لي!", "[y_saw] رأيت{h} معك! أين وضعت{h}؟!"]
});
nvLs("r_missGive", { karim: ["شكرًا يا بني. لا تأخذ شيئًا دون أن تعيده."], layla: ["شكرًا حبيبي. أعِد الأشياء إلى أماكنها دائمًا."], amir: ["…شكرًا."], nadine: ["هاته! ولا تأخذه مرة أخرى!"] });
nvLs("r_missYes", { karim: ["أعد{h} إلى مكان{h} حين تنتهي من{h}."], layla: ["حسنًا، لكن أعد{h} إلى مكان{h} حين تنتهي، مفهوم؟"], amir: ["أعد{h} حين تنتهي."], nadine: ["أعد{h} الآن!"] });
nvLs("r_missNo", { karim: ["غريب… أين ذهب{t} إذن؟"], layla: ["لا أنت ولا أحد؟ هل له أرجل يمشي بها؟"], amir: ["…غريب."], nadine: ["كاذب! …لا أعرف، ربما."] });
nvLs("r_missLie", {
  karim: ["لا تكذب عليّ يا ستيفن! رأيتك بعيني.", "[y_sawdrop] رأيتك ترمي{h} بعيني يا ستيفن! والكذب أسوأ من الفعل."],
  layla: ["ستيفن! رأيتك تحمل{h}! لماذا تكذب عليّ؟", "[y_sawdrop] رأيتك ترمي{h} يا ستيفن… الكذب يحزنني."],
  amir: ["…رأيت{h} معك. لا تكذب."], nadine: ["كاذب! رأيت{h} معك!"]
});

// ---- غرفة نادين: ملابس غيرها فيها ----
nvLs("fr_scream", {
  nadine: ["آآآه! ما هذا في غرفتي؟! {itd} {lw}!", "إيييه! {itd} {lw} في غرفتي! مقرف!", "[y_st] آآآه! ستيفن! {itd} في غرفتي!", "[y_saw] آآآه! ستيفن! رأيتك تحمل{h}! لماذا رميت{h} في غرفتي؟!"]
});
nvLs("fr_noParent", { nadine: ["سأخبر بابا حين يرجع!", "انتظر حتى يرجع بابا!"] });
nvLs("fr_tell", {
  nadine: ["{O}! تعال! وجدتُ {itd} {lw} في غرفتي!", "[o_layla] ماما! تعالي! {itd} {lw} على أرض غرفتي!", "[y_saw] {O}! ستيفن رمى {itd} {lw} في غرفتي! رأيته!"]
});
nvLs("fr_toldR", {
  karim: ["ماذا؟ في غرفتك؟ دعيني أرى.", "اهدئي يا حبيبتي، سآتي وأرى."], layla: ["ماذا؟! دعيني أرى يا حبيبتي.", "اهدئي، سأرى ما هذا."]
});
nvLs("fr_look", {
  karim: ["{ha} {itd} {lw} فعلًا… كيف وصل{t} إلى غرفتك يا نادين؟", "[y_st] {ha} لستيفن! ما الذي {ya}فعله هنا؟", "[y_mine] {ha} لي؟! كيف وصل{t} إلى هنا؟"],
  layla: ["{ha} {itd} {lw}… في غرفة البنت؟", "[y_st] {ha} لستيفن… ما الذي {ya}فعله هنا؟", "[y_mine] {ha} لي! من أخذ{h} من غرفتي؟"]
});
nvLs("fr_askAll", {
  karim: ["من وضع {itd} {lw} في غرفة نادين؟! أريد جوابًا!", "من الذي فعل هذا؟ تكلموا!"],
  layla: ["من وضع هذا في غرفة البنت؟ أريد أن أعرف الآن!", "يا أولاد! من رمى {itd} {lw} في غرفة نادين؟"]
});
nvLs("fr_witSay", {
  karim: ["رأيت ستيفن يحمل{h} قبل قليل.", "[y_sawdrop] رأيت ستيفن يرمي{h} هناك."],
  layla: ["رأيت{h} مع ستيفن قبل قليل يا كريم.", "[y_sawdrop] ستيفن… رأيته يرمي{h} هناك."],
  amir: ["…رأيت{h} مع ستيفن.", "[y_sawdrop] ستيفن رما{h}. رأيته."],
  nadine: ["ستيفن! رأيت{h} معه!"]
});
nvLs("fr_ownerDeny", {
  amir: ["ليس أنا! لماذا أضع ملابسي في غرفتها؟", "…ماذا؟ لا. لم أفعل هذا.", "والله لست أنا. {kn} في درجي."],
  karim: ["أنا؟ هل جننتم؟"], layla: ["أنا؟! طبعًا لا."], nadine: ["ليس أنا!"]
});
nvLs("fr_noSee", { karim: ["لم أرَ شيئًا."], layla: ["لم أرَ أحدًا يا كريم.", "لا أعرف شيئًا عن هذا."], amir: ["…لم أرَ شيئًا.", "لا أعرف."], nadine: ["لا أعرف!"] });
nvLs("fr_askSt", {
  karim: ["ستيفن، انظر إليّ. هل أنت من رمى {itd} {lw} في غرفة أختك؟", "ستيفن، أريد الصدق: هل وضعتَ هذا في غرفة نادين؟"],
  layla: ["ستيفن حبيبي، قل الصدق: هل أنت من وضع {itd} {lw} في غرفة أختك؟", "ستيفن، هل فعلتَها أنت؟ لن أغضب إن قلتَ الصدق."]
});
nvLs("fr_confront", {
  karim: ["[y_own] ستيفن! ملابسك في غرفة أختك؟! هذا عيب!", "[y_self] رأيتك تحمل{h} يا ستيفن، فلا تنكر. لماذا رميت{h} في غرفة أختك؟", "[y_wit o_layla] أمك رأتك تحمل{h} يا ستيفن. لماذا فعلت هذا؟", "[y_wit o_amir] أخوك رآك تحمل{h} يا ستيفن. لماذا فعلت هذا؟", "[y_wit o_nadine] أختك رأتك تحمل{h} يا ستيفن. لماذا فعلت هذا بها؟", "هذا ليس مزاحًا يا ستيفن. أختك فزعت."],
  layla: ["[y_own] ستيفن! ملابسك في غرفة أختك؟! عيب يا حبيبي!", "[y_self] رأيتك تحمل{h} يا ستيفن… لماذا فعلت هذا بأختك؟", "[y_wit o_karim] أبوك رآك تحمل{h} يا ستيفن. لماذا رميت{h} في غرفة نادين؟", "[y_wit o_amir] أخوك رآك يا ستيفن. لماذا رميت{h} في غرفة نادين؟", "[y_wit o_nadine] أختك رأتك يا ستيفن. لماذا فعلت هذا بها؟"]
});
nvLs("r_frNo", { karim: ["حسنًا."], layla: ["حسنًا."] });
nvLs("r_frAdmit", {
  karim: ["على الأقل قلتَ الصدق. لكن لا تكررها، وأعتذر لأختك.", "الصدق يُحسب لك. لكن هذا لا يُفعل يا بني."],
  layla: ["شكرًا لأنك صدقت يا حبيبي. لكن اعتذر لأختك، فقد فزعت.", "حسنًا… الصدق جميل، لكن المزاح هكذا لا."]
});
nvLs("r_frUnsolved", {
  karim: ["لا أحد يعترف؟ حسنًا… لكني سأعرف من فعلها.", "عجيب. لم يفعلها أحد إذن؟ لن أنسى هذا."],
  layla: ["لا أحد؟! سبحان الله… حسنًا، لكن لا أريد أن يتكرر.", "سأعرف من فعلها عاجلًا أو آجلًا."]
});
nvLs("r_frSorry", { karim: ["المزاح له حدود يا بني. اعتذر لأختك."], layla: ["حسنًا… لكن اعتذر لأختك، فقد فزعت."] });
nvLs("r_frLie", { karim: ["تنكر وقد رآك غيرك؟! الكذب أسوأ من الفعل يا ستيفن."], layla: ["ستيفن… لا تكذب عليّ. الكذب يحزنني أكثر."] });
nvLs("r_flPickYes", { karim: ["أحسنت."], layla: ["شكرًا يا حبيبي.", "هكذا أريدك."], amir: ["…شكرًا."], nadine: ["جيد!"] });
nvLs("r_flPickNo", {
  karim: ["لاحقًا؟ الآن يا ستيفن!", "ما هذا العناد؟"], layla: ["لاحقًا؟ وأنا أرفعها كالعادة، صحيح؟", "حسنًا… سأرفعها بنفسي، كالعادة."],
  amir: ["…كما تريد."], nadine: ["أنت كسول!"]
});

// ---- القمامة ----
nvLs("tr_callSt", {
  karim: ["ستيفن! سلة المهملات ممتلئة. أخرج الكيس وضعه بجانب الشارع عند الممر.", "ستيفن، تعال أخرج القمامة يا بني."],
  layla: ["ستيفن حبيبي، سلة المهملات امتلأت. أخرج الكيس إلى جانب الشارع، من فضلك.", "ستيفن! القمامة! أخرجها قبل أن تفوح الرائحة."],
  nadine: ["ستيفن! السلة ممتلئة! ماما تقول أخرج القمامة!", "ستيفن! أخرج كيس القمامة! الرائحة!"]
});
nvLs("tr_callAmir", {
  karim: ["أمير! أخرج كيس القمامة يا بني.", "أمير، السلة ممتلئة. أخرجها إلى جانب الشارع."],
  layla: ["أمير حبيبي، أخرج القمامة من فضلك.", "أمير! سلة المهملات ممتلئة."],
  nadine: ["أمير! السلة ممتلئة! أخرج القمامة!"]
});
nvLs("tr_amirOk", { amir: ["…حسنًا، أنا قادم.", "حاضر.", "[y_stNo] …طبعًا أنا. حسنًا."] });
nvLs("tr_self", { karim: ["سأخرجها بنفسي.", "السلة ممتلئة… سأخرجها."], layla: ["السلة امتلأت… سأخرجها بنفسي.", "لا أحد هنا… سأخرج القمامة."] });
nvLs("r_trashYes", { karim: ["أحسنت. ضعه بجانب الشارع، وضع كيسًا جديدًا في السلة."], layla: ["شكرًا حبيبي. ولا تنسَ أن تضع كيسًا جديدًا."], nadine: ["جيد!"] });
nvLs("r_trashNo", { karim: ["ليس الآن؟ حسنًا… أمير إذن.", "عجيب أمرك."], layla: ["حسنًا… سأطلب من أمير.", "دائمًا ليس الآن."], nadine: ["كسول!"] });

// ---- بنك 15: النوم الثقيل، «لغز آخر؟»، الألم، المدفأة، الباب الرئيسي المقفل ----
// يتقلب النائم ولا يقوم من أول نداء
nvLs("r_stir", {
  all: ["[y_s1] ممم…", "[y_s1] …", "[y_s2] ممم… خمس دقائق…", "[y_s2] …اتركني…"],
  karim: ["[y_s1] ممم… نعم…", "[y_s2] ممم… قادم… قادم…"],
  layla: ["[y_s1] ممم…؟", "[y_s2] …لحظة يا حبيبي…"],
  amir: ["[y_s1] …ممم.", "[y_s1] …", "[y_s2] …خمس دقائق.", "[y_s2] ستيفن… أرجوك… دقيقة."],
  nadine: ["[y_s1] ممم…", "[y_s1] …لا…", "[y_s2] خمس دقائق أخرى…", "[y_s2] ممم… أمي؟… لا أريد…"]
});
// «ماذا تفعل؟» بعد أن أيقظه ستيفن، أو وهو مستلقٍ في الصباح
nvLs("do_woke", {
  karim: ["[y_up] ماذا أفعل؟ أنت أيقظتني للتو يا بني! سأقوم الآن.", "[y_back] كنتُ نائمًا حتى أيقظتني يا بني.", "[y_lie] أستريح قليلًا قبل أن أقوم."],
  layla: ["[y_up] استيقظتُ للتو يا حبيبي، أنت أيقظتني. سأقوم.", "[y_back] كنتُ نائمة يا حبيبي… أنت أيقظتني.", "[y_lie] أستريح دقيقة يا حبيبي، ثم أقوم."],
  amir: ["[y_up] …أنت أيقظتني للتو. أحاول أن أفتح عيني.", "[y_up] ماذا أفعل؟ أستيقظ. بفضلك.", "[y_back] كنتُ نائمًا. حتى أيقظتني.", "[y_lie] أحاول أن أنام خمس دقائق أخرى."],
  nadine: ["[y_up] أنت أيقظتني! وما زلتُ نعسانة…", "[y_back] كنتُ نائمة! لماذا أيقظتني؟", "[y_lie] خمس دقائق فقط… لا تخبر أمي."]
});
// الألغاز
nvLs("r_riddleMore", { nadine: ["لغز آخر؟", "هل تريد لغزًا آخر؟", "عندي لغز أصعب! هل تريده؟"] });
nvLs("r_riddleGo", { nadine: ["حسنًا!", "رائع!", "هيا!"] });
nvLs("r_riddleStop", { nadine: ["حسنًا… لكن عندي ألغاز كثيرة!", "لا بأس. لاحقًا إذن!", "أوف… حسنًا."] });
// ---- الألم ----
nvLs("pain_htr", {
  layla: ["[y_see] ستيفن! هل احترقت؟! أرني يا حبيبي… ضعها تحت الماء البارد فورًا!", "[y_see] يا إلهي! ابتعد عن المدفأة يا حبيبي! هل يؤلمك كثيرًا؟", "[y_hear] ستيفن؟! ماذا حدث يا حبيبي؟ سمعتك تصرخ!", "[y_see y_2] مرة أخرى يا حبيبي؟! المدفأة ليست لعبة!"],
  karim: ["[y_see] يا بني! ابتعد عن المدفأة! هل احترقت؟ أرني!", "[y_see] ستيفن! انتبه! المدفأة تحرق! هل أنت بخير؟", "[y_hear] ماذا حدث يا بني؟ ما هذا الصراخ؟", "[y_see y_2] يا بني! قلتُ لك لا تقترب من المدفأة!"],
  amir: ["[y_see] ستيفن، ضع الحرق تحت الماء البارد عشر دقائق. الآن.", "[y_see] …احترقت؟ لا تضع عليه ثلجًا. ماء بارد فقط.", "[y_hear] ستيفن؟ هل أنت بخير؟"],
  nadine: ["[y_see] أمي! أمي! ستيفن احترق بالمدفأة!", "[y_see] ستيفن! هل احترقت؟! هل يؤلمك؟", "[y_hear] ستيفن؟ لماذا صرخت؟"]
});
nvLs("pain_burn", {
  layla: ["[y_see] يدك! احترقت يا حبيبي؟ ضعها تحت الماء البارد، بسرعة!", "[y_hear] ستيفن؟! ماذا حدث يا حبيبي؟"],
  karim: ["[y_see] انتبه يا بني! المقلاة حارة! ضع يدك تحت الماء.", "[y_hear] ماذا حدث يا بني؟"],
  amir: ["[y_see] ماء بارد. الآن.", "[y_hear] ستيفن؟"],
  nadine: ["[y_see] أمي! ستيفن احترقت يده!", "[y_hear] ستيفن؟ ماذا حدث؟"]
});
nvLs("pain_ice", {
  layla: ["لا تقرمش الثلج يا حبيبي، ستكسر أسنانك!", "[y_2] ما زلتَ تقرمش الثلج؟ أسنانك يا حبيبي!"],
  karim: ["يا بني، الثلج يكسر الأسنان! من أين تعلمتَ هذا؟", "[y_2] ثلج مرة أخرى؟ سأخبر طبيب الأسنان!"],
  amir: ["…ستؤلمك أسنانك.", "مينا الأسنان لا يحب البرد المفاجئ."],
  nadine: ["هههه! وجهك! هل تجمدت أسنانك؟", "أعطني واحدًا! …لا، لا، يبدو مؤلمًا."]
});
nvLs("pain_bfz", {
  layla: ["تمهّل يا حبيبي! واحدة واحدة!", "رأسك؟ هذا من البرد يا حبيبي، سيزول بعد قليل."],
  karim: ["على مهلك يا بني! سيتجمد رأسك!"],
  amir: ["تجمد الدماغ. ضع لسانك على سقف فمك، يزول.", "…قلتُ لك. البرد المفاجئ."],
  nadine: ["هههه! تجمد دماغك! تجمد دماغك!", "هل رأسك يؤلمك؟ هههه، آسفة!"]
});
nvLs("pain_cramp", {
  layla: ["ما بك يا حبيبي؟ بطنك يؤلمك؟ ماذا أكلت؟", "ستيفن؟ لماذا تمسك بطنك يا روحي؟", "[y_2] ما زال بطنك يؤلمك يا روحي؟ في منضدة أبيك حبوب للحموضة."],
  karim: ["ما بك يا بني؟ تمسك بطنك؟ هل أكلتَ شيئًا فاسدًا؟", "[y_2] يا بني، في منضدتي حبوب للحموضة. خذ واحدة وارتح."],
  amir: ["…بطنك؟ ماذا أكلت؟", "[y_2] ما زلتَ تتألم؟ خذ حبة من درج أبي."],
  nadine: ["ستيفن؟ لماذا وقفتَ هكذا؟ هل بطنك يؤلمك؟", "[y_2] أمي! ستيفن ما زال يمسك بطنه!"]
});
nvLs("pain_q", {
  layla: ["[p_htr] أرني يا حبيبي… هل أنت بخير؟", "[p_burn] أرني يدك يا حبيبي. هل تؤلمك كثيرًا؟", "[p_cramp] حبيبي، هل أنت بخير؟ أين يؤلمك؟"],
  karim: ["[p_htr] أرني يا بني. هل أنت بخير؟", "[p_burn] أرني يدك يا بني. هل هي بخير؟", "[p_cramp] هل أنت بخير يا بني؟"],
  amir: ["هل أنت بخير؟"],
  nadine: ["هل أنت بخير يا ستيفن؟ هل يؤلمك؟"]
});
nvLs("pain_called", {
  layla: ["[p_htr] ماذا حدث؟! أين احترقت يا حبيبي؟", "[p_burn] احترقت يده؟! أنا قادمة!", "[p_cramp] ما به؟ أنا قادمة!", "ماذا حدث؟! أنا قادمة!"]
});
nvLs("r_painFine", {
  layla: ["الحمد لله… لكن انتبه يا حبيبي.", "الحمد لله. أخفتني يا روحي."],
  karim: ["الحمد لله. انتبه في المرة القادمة يا بني."],
  amir: ["جيد."],
  nadine: ["أخفتني!", "حسنًا… لكن لا تفعلها مرة أخرى!"]
});
nvLs("r_painBad", {
  layla: ["[y_burn] تعال، تعال… ماء بارد عشر دقائق، ولا تفقأ الفقاعات.", "[y_stom] اذهب واستلقِ يا حبيبي، ولا تأكل شيئًا ثقيلًا.", "[y_stom y_pill] سأحضر لك حبة من منضدة أبيك. انتظر هنا."],
  karim: ["[y_burn] ضعها تحت الماء البارد يا بني، وإن لم يخف الألم نذهب إلى الطبيب.", "[y_stom] ارتح يا بني. في منضدتي حبوب للحموضة، خذ واحدة."],
  amir: ["[y_burn] ماء بارد. لا زبدة ولا معجون أسنان.", "[y_stom] اشرب ماء واستلقِ. وخذ حبة من درج أبي."],
  nadine: ["سأنادي أمي!", "[y_burn] ضعها تحت الماء! هكذا تقول أمي!"]
});
nvLs("pain_pillGive", { layla: ["خذ يا حبيبي، حبة واحدة مع الماء. وستتحسن بإذن الله."] });
nvLs("pain_pillHands", { layla: ["يداك مشغولتان يا حبيبي… الحبوب معي، خذها حين تفرغ يدك."] });
// ---- المدفأة ----
nvLs("ht_saw", {
  layla: ["[y_onWarm] المدفأة؟ في هذا الحر يا حبيبي؟ أطفئها.", "[y_onCold] أحسنت يا حبيبي، البيت بارد.", "[y_onMild] لا تنسَ أن تطفئها يا حبيبي.", "[y_offCold] لماذا أطفأتها يا حبيبي؟ البيت سيبرد."],
  karim: ["[y_onWarm] يا بني! المدفأة في الصيف؟ أطفئها، الكهرباء ليست مجانًا!", "[y_onWarm] في هذا الحر؟ أطفئها يا بني.", "[y_onCold] أحسنت يا بني، البرد شديد اليوم.", "[y_offCold] لماذا أطفأتَ المدفأة يا بني؟ نحن في الشتاء!"],
  amir: ["[y_onWarm] …المدفأة؟ في هذا الحر؟", "[y_offCold] …كانت دافئة.", "[y_onCold] شكرًا."],
  nadine: ["[y_onWarm] أوف! حر! لماذا شغّلتها؟", "[y_offCold] لا! كنتُ أتدفأ!", "[y_onCold] نعم! دفء!"]
});
nvLs("ht_cold", {
  nadine: ["[y_nadine] بردانة… لماذا المدفأة مطفأة؟", "[y_nadine] أمي، البيت بارد!"],
  amir: ["[y_amir] …البيت بارد. المدفأة مطفأة."]
});
nvLs("ht_findOn", {
  layla: ["[y_who] من شغّل المدفأة في هذا الحر؟", "[y_wit] ستيفن ترك المدفأة شغّالة… والجو حار."],
  karim: ["[y_who] من شغّل المدفأة؟ في هذا الحر؟!", "[y_wit] ستيفن شغّلها ونسيها… سأطفئها."],
  amir: ["…من شغّل المدفأة؟"]
});
nvLs("ht_findOff", {
  layla: ["[y_who] من أطفأ المدفأة؟ البيت بارد جدًا!", "[y_wit] ستيفن أطفأها… سأشغّلها، البرد شديد."],
  karim: ["[y_who] من أطفأ المدفأة؟ نحن في الشتاء!", "[y_wit] أطفأها ستيفن… والبيت يتجمد."],
  amir: ["…من أطفأ المدفأة؟"]
});
nvLs("ht_night", { karim: ["سأطفئ المدفأة قبل النوم."], layla: ["لا ننام والمدفأة شغّالة."] });
nvLs("ht_askP", {
  layla: ["[y_hot] ستيفن، هل أنت من شغّل المدفأة يا حبيبي؟", "[y_cold] ستيفن، هل أنت من أطفأ المدفأة يا حبيبي؟"],
  karim: ["[y_hot] ستيفن! هل أنت من شغّل المدفأة؟", "[y_cold] ستيفن! هل أنت من أطفأ المدفأة؟"],
  amir: ["[y_hot] ستيفن، أنت شغّلتَ المدفأة؟", "[y_cold] ستيفن، أنت أطفأتَ المدفأة؟"]
});
nvLs("r_htYes", {
  layla: ["[y_hot] لا تشغّلها في الحر يا حبيبي.", "[y_cold] لا تطفئها في البرد يا حبيبي، ستمرض."],
  karim: ["[y_hot] شكرًا لصدقك يا بني. لكن لا تشغّلها في الحر.", "[y_cold] شكرًا لصدقك. لكن البيت يحتاجها في الشتاء."],
  amir: ["حسنًا."]
});
nvLs("r_htNo", {
  layla: ["غريب… من إذن؟", "[y_sus] حقًا يا حبيبي؟"],
  karim: ["عجيب… من إذن؟", "[y_sus] حقًا يا بني؟ لا أحد غيرك في الصالة."],
  amir: ["…حسنًا."]
});
nvLs("r_htLie", {
  layla: ["رأيتك يا حبيبي. لماذا تكذب؟"],
  karim: ["رأيتك بعيني يا بني! لا تكذب عليّ."],
  amir: ["رأيتك."]
});
// ---- الباب الرئيسي المقفل: من مع الطارق ----
nvLs("lockMate", {
  karim: ["[y_key] لحظة يا {o}، معي المفتاح.", "[y_call o_st] ستيفن! افتح الباب يا بني! نحن في الخارج!", "[y_call o_st] من أقفل الباب؟ ستيفن! افتح!", "[y_call !o_st of] يا {o}! افتحي الباب، نحن في الخارج!", "[y_call !o_st om] يا {o}! افتح الباب، نحن في الخارج!", "[y_nokey] مقفل؟ ومفتاحي في الداخل… ولا أحد في البيت."],
  layla: ["[y_key] انتظري، معي المفتاح.", "[y_key] لحظة، المفتاح معي.", "[y_call o_st] ستيفن؟ افتح الباب يا حبيبي!", "[y_call !o_st of] يا {o}! افتحي الباب!", "[y_call !o_st om] يا {o}! افتح الباب من فضلك!", "[y_nokey] أقفلوه؟ والمفتاح ليس معي…"],
  amir: ["[y_key] معي المفتاح.", "[y_call o_st] ستيفن! الباب.", "[y_call !o_st] {o}… الباب.", "[y_nokey] …مقفل."],
  nadine: ["[y_key] معي المفتاح!", "[y_call o_st] ستيفن! افتح! افتح!", "[y_call !o_st of] {o}! افتحي الباب! افتحي!", "[y_call !o_st om] {o}! افتح الباب! افتح!", "[y_nokey] مقفل! ماذا نفعل؟"]
});
nvLs("knockFetchKey", {
  karim: ["لحظة يا {o}! سأحضر المفتاح.", "مقفل؟ لحظة، المفتاح في الأعلى."],
  layla: ["لحظة يا {o}، سأحضر المفتاح!", "انتظر قليلًا، المفتاح ليس معي… سأحضره."],
  amir: ["لحظة. سأحضر المفتاح."],
  nadine: ["لحظة! سأحضر المفتاح!"]
});
nvLs("lockOpenP", {
  karim: ["أخيرًا! لماذا أقفلتَ الباب ونحن في الخارج يا بني؟"],
  layla: ["شكرًا يا حبيبي… لكن لماذا أقفلتَ الباب؟"],
  amir: ["…شكرًا."],
  nadine: ["أخيرًا! لماذا أقفلتَه؟ كنا ننتظر!"]
});
nvLs("r_openUpYes", { karim: ["هيا يا بني!"], layla: ["شكرًا يا حبيبي."], amir: ["…شكرًا."], nadine: ["أسرع!"] });
nvLs("r_openUpNo", { karim: ["ستيفن! افتح الباب حالًا!"], layla: ["ستيفن! هذا ليس مضحكًا يا حبيبي!"], amir: ["…جدي؟"], nadine: ["سأخبر أبي!"] });
nvLs("r_whyLock", {
  karim: ["[y_safe] أحسنت، الأمان مهم. لكن انتبه حين نكون في الخارج.", "[y_sorry] لا بأس يا بني. انتبه في المرة القادمة.", "[y_idk] لا تدري؟ لا تقفله ونحن في الخارج يا بني."],
  layla: ["[y_safe] حسنًا يا حبيبي، لكن افتح لنا بسرعة في المرة القادمة.", "[y_sorry] لا بأس يا حبيبي.", "[y_idk] حسنًا يا حبيبي… لا تفعلها ثانية."]
});

// ---- بنك 16: الأخبار بين أفراد العائلة، وزعل نادين، وتطبيق عقوبة التلفاز، و«ماذا حدث؟» لستيفن ----
// يخبر أحدهم الآخر بما يعرفه (وجهًا لوجه)
nvLs("nw_pun", {
  karim: ["[o_layla] يا ليلى، عاقبتُ ستيفن اليوم: لا تلفاز حتى الغد.", "[o_amir] يا أمير، أخوك معاقب: لا تلفاز حتى الغد. لا تشغّله له.", "[o_nadine] يا نادين، ستيفن معاقب اليوم، فلا تشغّلي له التلفاز."],
  layla: ["[o_karim] كريم، هل منعتَ ستيفن من التلفاز؟ نادين قالت لي.", "[o_amir] يا أمير، أبوك منع ستيفن من التلفاز اليوم."],
  nadine: ["[o_amir] أمير! أمير! ستيفن معاقب! لا تلفاز!", "[o_layla] أمي! أبي عاقب ستيفن! لا تلفاز اليوم!"]
});
nvLs("nwR_pun", {
  karim: ["نعم، حتى الغد."], layla: ["حسنًا… لعله يتعلم.", "هكذا إذن. سأنتبه."], amir: ["…حسنًا.", "لماذا؟ …لا يهم."], nadine: ["هههه! حسنًا!", "أوه… مسكين."]
});
nvLs("nw_bare", {
  nadine: ["[o_layla] أمي! ستيفن مشى في البيت بلا ملابس!", "[o_karim] أبي! ستيفن كان بلا ملابس! رأيته!"],
  layla: ["[o_karim y_nude] كريم… ستيفن مشى في البيت عاريًا. كلّمه.", "[o_karim y_under] كريم، ستيفن يمشي في البيت بملابسه الداخلية. نادين رأته."],
  karim: ["[o_layla y_nude] يا ليلى، ستيفن مشى في البيت عاريًا! ماذا أصابه؟", "[o_layla y_under] يا ليلى، ستيفن يمشي بملابسه الداخلية أمام أخته."]
});
nvLs("nwR_bare", {
  karim: ["ماذا؟! سأكلمه.", "لا حول ولا قوة إلا بالله… سأكلمه."], layla: ["يا إلهي… سأكلمه.", "حقًا؟ هذا الولد!"], nadine: ["أعرف! رأيته!"], amir: ["…حسنًا."]
});
nvLs("nw_school", {
  layla: ["[o_karim] كريم، ستيفن لم يذهب إلى المدرسة اليوم.", "[o_karim] يا أبا أمير، ستيفن كان في البيت وقت الدوام."],
  karim: ["[o_layla] يا ليلى، ستيفن لم يذهب إلى المدرسة اليوم. هل كنتِ تعلمين؟"]
});
nvLs("nwR_school", { karim: ["ماذا؟ سأكلمه.", "لم يذهب؟ سأسأله."], layla: ["لا، لم أعلم… سأسأله.", "يا إلهي… لماذا؟"] });
// التلفاز وهو معاقب
nvLs("punTvHear", {
  karim: ["ستيفن! أسمع التلفاز! ألستَ معاقبًا؟", "من شغّل التلفاز؟ ستيفن معاقب!"],
  layla: ["ستيفن؟ أسمع التلفاز يا حبيبي… أنت معاقب.", "التلفاز شغّال؟ أبوك قال لا تلفاز اليوم!"]
});
nvLs("punTvTell", { nadine: ["أبي! ستيفن يشاهد التلفاز وهو معاقب!", "أمي! ستيفن شغّل التلفاز! أبي قال لا!", "أبي! أبي! ستيفن عند التلفاز!"] });
nvLs("punTvToldR", { karim: ["حقًا؟ سأرى.", "قلتُ له لا تلفاز!"], layla: ["حسنًا يا نادين، سأرى.", "هذا الولد… سأطفئه."] });
nvLs("punTvOff", {
  karim: ["قلتُ لا تلفاز اليوم يا ستيفن. العقاب عقاب.", "[y_saw] رأيتك. لا تلفاز حتى الغد."],
  layla: ["آسفة يا حبيبي، لكن أباك قال لا تلفاز اليوم.", "[y_saw] لا يا حبيبي، أنت معاقب."]
});
nvLs("punTvOffWho", { karim: ["التلفاز شغّال ولا أحد عنده… أطفأته."], layla: ["من ترك التلفاز شغّالًا؟ أطفأته."] });
// زعل نادين
nvLs("sulk_ign", { nadine: ["…", "لا أكلمك.", "اذهب.", "لن أكلمك! أنت تعرف لماذا!", "همم.", "لا أسمعك."] });
nvLs("sulk_see", { nadine: ["همم.", "…", "لا تنظر إليّ!", "ما زلتُ زعلانة منك."] });
nvLs("sulk_sorry", { nadine: ["…حسنًا. لكنني ما زلتُ زعلانة.", "اعتذارك مقبول… قليلًا.", "همم. سأفكر."] });
nvLs("sulk_over", { nadine: ["حسنًا… سامحتك. لكن لا تفعلها مرة أخرى!", "…لم أعد زعلانة. لكن البس ملابسك دائمًا!", "حسنًا، سأكلمك. لكن تذكر!"] });
// الوالدان يذكّرانه في اللقاءات التالية
nvLs("bareRemind", {
  karim: ["[y_nude] ستيفن، لا أريد أن أراك عاريًا في البيت مرة أخرى. مفهوم؟", "[y_under] يا بني، البس ملابسك كاملة في البيت. أختك هنا.", "[y_d2] ما زلتُ أذكر ما فعلتَه أمس يا بني. لا تكررها.", "تذكّر كلامي يا بني: الملابس كاملة في البيت."],
  layla: ["[y_nude] حبيبي… نادين ما زالت زعلانة منك. البس ملابسك دائمًا.", "[y_under] يا حبيبي، لا تمشِ بملابسك الداخلية أمام أختك.", "[y_d2] نادين ما زالت لا تكلمك يا حبيبي… اعتذر منها.", "حبيبي، تذكّر: الملابس كاملة في البيت."]
});
// «ماذا حدث؟» حين يكون الحدث عن ستيفن نفسه
nvLs("r_whatYou", {
  karim: ["[y_school y_now] ماذا حدث؟ أنت أخبرني يا بني: لماذا لستَ في المدرسة؟", "[y_school] ما حدث أنك لم تذهب إلى المدرسة اليوم يا بني. وسنتكلم في هذا.", "[y_bare] ما حدث أنك مشيتَ في البيت بلا ملابس! لا تكررها.", "[y_pun] ما حدث أنك معاقب: لا تلفاز حتى الغد.", "[y_hurt] أنت احترقتَ اليوم يا بني… كيف أنت الآن؟", "[y_lock] أنت أقفلتَ الباب علينا ونحن في الخارج.", "[y_late] رجعتَ متأخرًا يا بني، وهذا لا يصح.", "[y_lie] كذبتَ عليّ اليوم يا بني. هذا ما حدث."],
  layla: ["[y_school y_now] أنت أخبرني يا حبيبي… لماذا لم تذهب إلى المدرسة؟", "[y_school] لم تذهب إلى المدرسة اليوم يا حبيبي… وأبوك يعرف.", "[y_bare] مشيتَ بلا ملابس يا حبيبي… لا تفعلها ثانية.", "[y_pun] أبوك منعك من التلفاز اليوم يا حبيبي.", "[y_hurt] تألمتَ اليوم يا حبيبي… هل أنت أحسن؟", "[y_lock] أقفلتَ الباب علينا يا حبيبي.", "[y_late] تأخرتَ في الرجوع يا حبيبي، وقلقتُ عليك.", "[y_lie] لم تقل لي الحقيقة اليوم يا حبيبي."],
  amir: ["[y_school] …لم تذهب إلى المدرسة. هذا ما حدث.", "[y_bare] …ملابسك. هذا ما حدث.", "[y_pun] سمعتُ أنك معاقب.", "[y_hurt] تألمتَ اليوم. هل أنت بخير؟", "[y_lock] أقفلتَ الباب.", "[y_late] تأخرت.", "[y_lie] كذبت."],
  nadine: ["[y_school] أنت لم تذهب إلى المدرسة! سأخبر أبي!", "[y_bare] أنت مشيتَ بلا ملابس! لن أنسى!", "[y_pun] أنت معاقب! هههه", "[y_hurt] أنت تألمتَ! هل ما زال يؤلمك؟", "[y_lock] أنت أقفلتَ الباب علينا!", "[y_late] رجعتَ متأخرًا! أمي قلقت!", "[y_lie] أنت كذبت!"]
});

// ---- بنك 17: القراءة بصوت (الجريدة، المجلة، كتاب الطبخ، روايات نادين) ----
// y_some: يقرأ لمن حوله، y_self: يتمتم لنفسه
nvLs("rd_news", {
  karim: [
    "[y_some o_layla] اسمعي يا أم أمير: عشاء الجمعة في دار الجيران يعود الساعة السابعة كالعادة، ويطلبون صحونًا إضافية.",
    "[y_some] اسمعوا: ساعة ثانوية الصفصاف ما زالت واقفة على الثالثة والربع، والإدارة تقول إن التصليح قريب. قريب منذ سنين!",
    "[y_some] يقولون إن مخبز الدفء يبدأ من الثالثة فجرًا، والطابور يقف قبل الفجر. لهذا تملأ رائحة الخبز الشارع.",
    "[y_some] الطقس للأسبوع القادم: صباح بارد ونهار معتدل. وينبّهون: المدفأة بعيدًا عن الستائر.",
    "[y_some o_st] يا ستيفن، اسمع هذا: يطلبون متطوعين لعشاء الجمعة. ما رأيك أن تأتي معي؟",
    "[y_self] همم… عشاء الجمعة في السابعة. جيد.",
    "[y_self] الساعة ما زالت واقفة؟ سبحان الله.",
    "[y_self] صباح بارد… يجب أن أتفقد المدفأة."
  ]
});
nvLs("rd_magz", {
  layla: [
    "[y_some] تقول المجلة: ضعوا قشر الليمون في الثلاجة يذهب بالرائحة. سأجرّبها غدًا.",
    "[y_some] انظروا، وصفة كعك بالتمر… تحتاج ساعتين. ربما نصنعها في العيد.",
    "[y_some] نصيحة الشهر: اغسلوا الستائر مرة في كل موسم. ومتى أجد الوقت لذلك؟",
    "[y_some o_karim] كريم، هنا يقولون إن الخل مع الماء الساخن ينظف البلاط أفضل من الصابون.",
    "[y_self] همم… قشر الليمون. فكرة حسنة.",
    "[y_self] ساعتان للكعك… لا، ليس اليوم."
  ]
});
nvLs("rd_cook", {
  layla: [
    "[y_some] كبة بالصينية… البرغل عندنا، لكن اللحم ينقص. أضيفوه إلى القائمة.",
    "[y_some] هذه طريقة أمي نفسها في المقلوبة! كانت تقلبها على صينية النحاس.",
    "[y_some o_nadine] يا نادين، ما رأيك أن نصنع المعمول معًا يوم الجمعة؟",
    "[y_self] رشة سماق… وقليل من دبس الرمان. نعم.",
    "[y_self] ساعة في الفرن؟ طويلة… سأخففها."
  ]
});
nvLs("rd_alice", {
  nadine: [
    "[y_some] اسمعوا: «وسقطت أليس في حفرة الأرنب… وظلت تسقط وتسقط ولا تصل!»",
    "[y_some] «كلما شربت من الزجاجة صغرت أكثر!» تخيلوا أن أصير بحجم إصبع!",
    "[y_some] «الأرنب الأبيض ينظر إلى ساعته ويصرخ: تأخرتُ! تأخرتُ!» مثل ستيفن في الصباح!",
    "[y_some] «وجلسوا إلى حفلة شاي لا تنتهي أبدًا…» أريد حفلة شاي مثلها!",
    "[y_self] «…وتظل تسقط وتسقط…» ممم.",
    "[y_self] القطة التي تبتسم ثم تختفي… غريبة!"
  ]
});
nvLs("rd_oz", {
  nadine: [
    "[y_some] اسمعوا: «وطار بيت دوروثي في الإعصار، ثم هبط في أرض غريبة ملونة!»",
    "[y_some] «الفزاعة يريد عقلًا، والرجل الصفيح يريد قلبًا، والأسد يريد شجاعة…» وأنا أريد كلبًا مثل توتو!",
    "[y_some] «اتبعي الطريق الأصفر…» أبي، هل في ثورنفيلد طريق أصفر؟",
    "[y_self] الطريق الأصفر… الطريق الأصفر…",
    "[y_self] مسكين الأسد، يخاف من كل شيء."
  ]
});
nvLs("rd_pan", {
  nadine: [
    "[y_some] اسمعوا: «الأولاد الذين لا يكبرون أبدًا…» وأنا أيضًا لا أريد أن أكبر!",
    "[y_some] «قليل من غبار الجنيات وفكرة سعيدة… وتطير!» سأجرّب من على السرير!",
    "[y_some] «ظلّ بيتر هرب منه، فخاطته وندي بالإبرة!» هههه!",
    "[y_self] الكابتن هوك يخاف من صوت الساعة… مضحك.",
    "[y_self] فكرة سعيدة… فكرة سعيدة…"
  ]
});

// ---- بنك 18: انقطاع الكهرباء والشموع ----
nvLs("dark_start", {
  nadine: ["[y_night] آآه! انطفأ كل شيء! أمي! أين أنتِ؟", "[y_night] لا أرى شيئًا! أبي! أنا خائفة!", "[y_night] من أطفأ النور؟! لا تمزحوا!", "[y_day] انقطعت الكهرباء! والتلفاز؟!", "[y_day] أمي! الكهرباء انقطعت!"],
  karim: ["[y_night] انقطعت الكهرباء… لا تتحركوا كثيرًا، اهدؤوا.", "[y_night] لا بأس، لا بأس. ستعود بعد قليل إن شاء الله.", "[y_day] انقطعت الكهرباء. سأنظر إلى العداد بعد قليل.", "[y_day] ها قد انقطعت. لا تفتحوا الثلاجة كثيرًا حتى تعود."],
  layla: ["[y_night] انقطعت الكهرباء! انتبهوا لخطواتكم.", "[y_night] يا ساتر! لا تخافوا، ستعود بعد قليل إن شاء الله.", "[y_day] انقطعت الكهرباء… الله يستر على ما في الثلاجة.", "[y_day] لا تفتحوا الثلاجة يا أولاد حتى تعود الكهرباء!"],
  amir: ["[y_night] …انقطعت. جيد أن الحاسوب على البطارية.", "[y_night] لا بأس، عندي بطارية الحاسوب.", "[y_day] …انقطعت الكهرباء. والإنترنت معها.", "[y_day] رائع. انقطع الإنترنت."]
});
nvLs("dark_go", {
  layla: ["سأحضر الشموع من الفترينة. لا يتحرك أحد.", "انتظروا، الشموع في درج الطوارئ.", "لحظة… أعرف مكان الشموع."],
  karim: ["سأحضر الشموع. أين الكبريت؟ في الفترينة… نعم.", "ابقوا مكانكم، سأشعل شمعة.", "لحظة، الشموع في درج الفترينة."],
  amir: ["سأحضر الشموع.", "…حسنًا، سأشعل شمعة."]
});
nvLs("dark_noCand", {
  layla: ["[y_cand] لا توجد شموع في الدرج! من أخذها؟", "[y_cand] نفدت الشموع… يجب أن نشتري غيرها.", "[y_match] الشموع هنا لكن أين الكبريت؟!", "[y_match] علبة الكبريت فارغة! من أخذها؟"],
  karim: ["[y_cand] ليس في الدرج شموع! من أخذها؟", "[y_cand] نفدت الشموع. سأشتري غيرها.", "[y_match] أين علبة الكبريت؟ كانت هنا!", "[y_match] الكبريت فارغ… لا حول ولا قوة إلا بالله."],
  amir: ["[y_cand] لا شموع هنا.", "[y_match] لا يوجد كبريت."]
});
nvLs("dark_lit", {
  layla: ["هكذا أفضل. لا يلمس أحد الشموع.", "انتبهي يا نادين، لا تقتربي من الشمعة.", "الحمد لله، صرنا نرى."],
  karim: ["هكذا أفضل. ابتعدوا عن الشموع.", "صار عندنا نور. لا تتركوها قرب الستائر.", "الحمد لله."],
  amir: ["…هكذا أحسن.", "انتبهوا للشموع."]
});
nvLs("dark_back", {
  nadine: ["عادت الكهرباء! يااا!", "عاد النور! عاد النور!", "أخيرًا! التلفاز!"],
  karim: ["عادت الكهرباء، الحمد لله.", "الحمد لله، عادت.", "ها قد عادت. لا تشغلوا كل شيء مرة واحدة."],
  layla: ["الحمد لله، عادت الكهرباء.", "عادت! الحمد لله.", "الحمد لله… والثلاجة؟ لا بأس إن شاء الله."],
  amir: ["عادت.", "…أخيرًا. الإنترنت؟"]
});
nvLs("dark_backR", {
  nadine: ["يااا!", "هل أستطيع مشاهدة التلفاز الآن؟"],
  karim: ["الحمد لله.", "لا تطفئوا الشموع فورًا، ربما تنقطع ثانية."],
  layla: ["الحمد لله.", "الحمد لله، كنتُ سأطبخ على ضوء الشموع."],
  amir: ["أخيرًا.", "…جيد."]
});
nvLs("dark_read", {
  karim: ["لا أرى الحروف… سأنتظر الشمعة.", "لا أستطيع القراءة في هذا الظلام."],
  layla: ["لا أرى شيئًا… سأكمل حين يأتي النور.", "الحروف صغيرة، ولا ضوء."],
  nadine: ["لا أرى الكلمات! الظلام مخيف.", "أمي، لا أستطيع القراءة!"],
  amir: ["…لا أرى شيئًا.", "سأكمل حين تعود الكهرباء."]
});

// ---- بنك 19: الورق على الثلاجة ----
nvLs("nd_post", { nadine: ["ها هي! {x}. أجمل رسمة في العالم.", "لصقتُها! لا يلمسها أحد.", "رسمتُ {x}. هل رأيتموها على الثلاجة؟"] });
nvLs("post_done", {
  amir: ["…هكذا. لعلهم يقرؤونها هذه المرة.", "لصقتُها. لا عذر لأحد الآن.", "حسنًا."],
  nadine: ["لصقتُ ملاحظتي! اقرؤوها!", "هكذا! الكل سيقرؤها."]
});
nvLs("fr_ndDraw", {
  layla: ["[y_near] ما أجمل رسمتك يا نادين! {x}… ما شاء الله.", "[y_near] رسمتِ {x}؟ يا لكِ من فنانة!", "[y_far] رسمة جديدة من نادين على الثلاجة… {x}. ما أحلاها."],
  karim: ["[y_near] {x}؟ ما شاء الله يا نادين، أحسنتِ.", "[y_near] رسمة جميلة يا ابنتي.", "[y_far] نادين لصقت رسمة جديدة… {x}. ما شاء الله."],
  amir: ["[y_near] …رسمة جيدة يا نادين.", "[y_near] {x}؟ جميلة. حقًا.", "[y_far] رسمة جديدة لنادين."]
});
nvLs("fr_post", {
  layla: ["[y_byamir] «{x}»… أمير وملاحظاته.", "[y_byamir] قرأتُ ملاحظتك يا أمير.", "[y_bynadine] «{x}»… هذه البنت!", "[y_bynadine] ملاحظة من نادين… ما ألطفها."],
  karim: ["[y_byamir] «{x}»… حسنًا يا أمير، رأيناها.", "[y_byamir] أمير يكتب لنا رسائل على الثلاجة الآن.", "[y_bynadine] «{x}»… هههه، نادين.", "[y_bynadine] نادين تكتب على الثلاجة. ما شاء الله."],
  amir: ["[y_bynadine] «{x}»… طبعًا يا نادين.", "[y_bynadine] نادين وملاحظاتها."],
  nadine: ["[y_byamir] «{x}»؟ أمير ممل!", "[y_byamir] أمير كتب ملاحظة… لا أفهمها."]
});
// ما ألصقه ستيفن: يقرؤونه كما هو (فارغ، قصير، طويل، رسمة)
nvLs("fr_st", {
  nadine: ["[y_blank y_now] لماذا ألصقتَ ورقة فارغة على الثلاجة؟ هههه!", "[y_blank y_later] ستيفن! رأيتُ ورقتك الفارغة على الثلاجة! ما معناها؟",
    "[y_note y_now] ماذا كتبتَ على الثلاجة؟ خطك مثل خربشة الدجاج!", "[y_note y_later] قرأتُ… حاولتُ أن أقرأ ورقتك على الثلاجة. ماذا كتبتَ؟",
    "[y_big y_now] كتبتَ كثيرًا! هل هي رسالة لنا؟", "[y_big y_later] رأيتُ ورقتك الطويلة على الثلاجة! ماذا فيها؟",
    "[y_draw y_now] هل رسمتَ هذا؟ جميل… لكن رسمتي أجمل.", "[y_draw y_later] رأيتُ رسمتك على الثلاجة! هل استعملتَ ألواني؟", "[y_pic] لماذا ألصقتَ هذه الصورة على الثلاجة؟"],
  layla: ["[y_blank] يا حبيبي، ألصقتَ ورقة فارغة على الثلاجة. هل نسيتَ أن تكتب؟", "[y_blank] ورقة بيضاء على الثلاجة؟ لا تضيّع الورق يا حبيبي.",
    "[y_note] رأيتُ ورقتك على الثلاجة يا حبيبي. خطك صغير… هل تحتاج شيئًا؟", "[y_note] قرأتُ ورقتك على الثلاجة. اكتب بخط أوضح المرة القادمة.",
    "[y_big] كتبتَ ورقة كاملة على الثلاجة! سأقرؤها بهدوء حين أفرغ.", "[y_big] ما كل هذه الكتابة على الثلاجة يا حبيبي؟",
    "[y_draw] ما أجمل رسمتك يا حبيبي! سأتركها على الثلاجة.", "[y_draw] رسمتَ على الثلاجة! ما شاء الله، ألوان جميلة.", "[y_pic] لماذا ألصقتَ الصورة على الثلاجة يا حبيبي؟"],
  karim: ["[y_blank] ما هذه الورقة البيضاء على الثلاجة يا ستيفن؟ لا تهدر الورق.", "[y_blank] ورقة فارغة على الثلاجة؟ ماذا تقصد بها؟",
    "[y_note] رأيتُ ورقتك على الثلاجة. خطك يحتاج تحسينًا يا بني.", "[y_note] ما الذي كتبتَه على الثلاجة؟ لم أستطع قراءته.",
    "[y_big] ما كل هذه الكتابة على الثلاجة يا ستيفن؟", "[y_big] كتبتَ كثيرًا على الثلاجة. هل هو أمر مهم؟",
    "[y_draw] رسمتَ هذا؟ ما شاء الله، عندك يد يا بني.", "[y_draw] رأيتُ رسمتك على الثلاجة. جميلة.", "[y_pic] لماذا الصورة على الثلاجة؟"],
  amir: ["[y_blank] …ورقة فارغة على الثلاجة؟ فن حديث؟", "[y_blank] لماذا ألصقتَ ورقة بيضاء؟",
    "[y_note] حاولتُ أن أقرأ ورقتك على الثلاجة. لم أفهم خطك.", "[y_note] ما هذا الذي على الثلاجة؟",
    "[y_big] كتبتَ مقالة على الثلاجة؟", "[y_big] …كل هذا على ورقة واحدة؟",
    "[y_draw] رسمة جيدة. لا بأس.", "[y_draw] رسمتَ هذا؟ ليس سيئًا.", "[y_pic] …صورة على الثلاجة؟"]
});
nvLs("fr_myGone", { nadine: ["أين رسمتي؟! من نزعها عن الثلاجة؟!", "رسمتي ليست على الثلاجة! أمي! من أخذها؟", "كانت رسمتي هنا! من نزعها؟!"] });
nvLs("fr_myGoneSt", { nadine: ["ستيفن! هذه رسمتي! أعِدها إلى الثلاجة!", "لماذا نزعتَ رسمتي عن الثلاجة؟! أعِدها!", "أعطني رسمتي! أمي! ستيفن أخذ رسمتي!"] });
nvLs("fr_listSt", {
  layla: ["[y_now] رأيتُ ما كتبتَه على قائمة المشتريات يا ستيفن. ما هذا الذي تريده؟", "[y_now] كتبتَ على القائمة؟ حسنًا يا حبيبي، سأقرؤه.", "[y_later] ستيفن كتب شيئًا على قائمة المشتريات… سأسأله.", "[y_later] من كتب على القائمة بهذا الخط؟ ستيفن؟"],
  karim: ["[y_now] أضفتَ شيئًا إلى قائمة المشتريات؟ اكتب بخط واضح.", "[y_later] ستيفن كتب على القائمة… هذا الولد."]
});
nvLs("hamp_odd", {
  layla: ["من وضع {x} في سلة الغسيل؟ هذه ليست للغسيل!", "{x} في سلة الغسيل؟ ستيفن! أهذه شغلتك؟", "يا ربي… {x} بين الملابس الوسخة؟"],
  karim: ["ما الذي يفعله {x} في سلة الغسيل؟", "{x} في السلة؟ من فعل هذا؟"],
  amir: ["…{x} في سلة الغسيل؟ لماذا؟"],
  nadine: ["هههه! {x} في سلة الغسيل!"]
});

// ---------------------------------------------------------------------
// 40) حوارات العائلة: موضوعات يبدؤها أحدهم مع غيره حين يجتمعون (على الطاولة، في غرفة المعيشة، في المطبخ…)
//     كل موضوع: من يبدأ (A) ومن يرد (B) ومن قد يشارك (C)، والمكان، والشرط، وأدوار الكلام بالترتيب.
//     الدور [قائل، رقم السطر، المخاطَب]؛ «P» مخاطَبًا يعني ستيفن (ويُطرح عليه سؤال بأزرار خضراء).
//     الأسطر في البنك بمفتاح cv_<الموضوع>_<الرقم>، والوسم y_… يأتي من حال البيت الحقيقية (prep).
// ---------------------------------------------------------------------
var NV_TOPICS = [];
function nvTopic(o) { NV_TOPICS.push(o); return o; }
function nvTL(id, n, o) { nvLs("cv_" + id + "_" + n, o); }
var NV_ID = { karim: "كريم نجيم", layla: "ليلى نجيم", amir: "أمير نجيم", nadine: "نادين نجيم" };

// ---- الفطور ----
nvTopic({ id: "bfPlan", w: 4, at: "meal:bf", A: ["layla"], B: ["nadine", "amir"], when: function (X) { return X.sch; }, t: [["A", 1], ["B", 2], ["A", 3]], sum: "عن يومه" });
nvTL("bfPlan", 1, { layla: ["[o_nadine] هل جهزتِ حقيبتك يا حبيبتي؟", "[o_nadine] لا تنسي شطيرتك يا حبيبتي.", "[o_nadine] هل كتبتِ واجبك كله يا حبيبتي؟", "[o_amir] متى تعود اليوم يا حبيبي؟", "[o_amir] هل عندك محاضرات كثيرة اليوم يا حبيبي؟", "[o_amir cold] خذ معطفك يا حبيبي، الجو بارد في كاليدور."] });
nvTL("bfPlan", 2, {
  nadine: ["نعم يا أمي! … أظن.", "جهزتها منذ أمس!", "شطيرة فلافل؟ أرجوك!", "نعم… إلا مسألة واحدة لم أفهمها."],
  amir: ["عند السادسة والنصف تقريبًا، مع حافلة العمال.", "ثلاث محاضرات… يوم طويل.", "لا أعرف بعد يا أمي، ربما أبقى في المكتبة.", "حسنًا يا أمي."]
});
nvTL("bfPlan", 3, { layla: ["[o_nadine] تأكدي من دفتر الرياضيات يا حبيبتي.", "[o_nadine] الله يحفظك ويفتح عليك يا حبيبتي.", "[o_nadine] اسألي المعلمة إن لم تفهمي، لا تخجلي.", "[o_amir] الله يوفقك يا حبيبي، ولا تنسَ أن تأكل.", "[o_amir] لا تتأخر يا حبيبي، أنتظرك على العشاء.", "[o_amir] الله يسهل طريقك يا حبيبي."] });

nvTopic({ id: "bfKarim", w: 3, at: "meal:bf", A: ["karim"], B: ["nadine", "amir"], t: [["A", 1], ["B", 2], ["A", 3], ["B", 4]], sum: "على الفطور" });
nvTL("bfKarim", 1, { karim: ["[o_nadine sch] يا ابنتي، ماذا ستتعلمين اليوم؟", "[o_nadine wkend] يا ابنتي، ماذا ستفعلين في العطلة اليوم؟", "[o_amir sch] يا أمير، متى تتخرج يا دكتور؟", "[o_amir] يا أمير، هل نمتَ جيدًا؟ عيناك حمراوان.", "[o_nadine] من أجمل بنت في هذا البيت؟"] });
nvTL("bfKarim", 2, {
  nadine: ["[sch] لا أعرف… ربما الكسور. أكرهها!", "[wkend] سأرسم! وسأشاهد الرسوم المتحركة!", "أنا! طبعًا أنا!", "[sch] العلوم! سنتعلم عن النجوم!"],
  amir: ["[sch] بعد سنوات يا أبي… الطريق طويل.", "سهرتُ قليلًا على الدراسة يا أبي.", "بخير يا أبي، لا تقلق."]
});
nvTL("bfKarim", 3, {
  karim: ["[o_nadine] الكسور سهلة! نصف شطيرة فلافل لك ونصفها لي! ها ها!", "[o_nadine] ما شاء الله! هكذا أحب أن أسمع!", "[o_nadine] صدقتِ، ولا تخبري أمك!", "[o_amir] المهم أن تصل يا بني، وأنا أنتظر اليوم الذي أراك فيه.", "[o_amir] الدراسة مهمة، لكن صحتك أهم يا بني.", "[o_amir] أنت فخر أبيك يا أمير."]
});
nvTL("bfKarim", 4, {
  nadine: ["أبي! هذا ليس كسرًا، هذا ظلم!", "سأخبر أمي!", "ها ها!"],
  amir: ["…إن شاء الله يا أبي.", "حسنًا يا أبي.", "شكرًا يا أبي."]
});

// ---- الغداء: المدرسة ----
nvTopic({ id: "lunchSchool", w: 4, at: "meal:lunch", A: ["layla", "karim"], B: ["nadine"], when: function (X) { return X.sch && X.B.day.back; }, t: [["A", 1], ["B", 2], ["A", 3], ["B", 4]], sum: "عن المدرسة" });
nvTL("lunchSchool", 1, { layla: ["كيف كانت المدرسة اليوم يا حبيبتي؟", "ماذا فعلتِ في المدرسة يا حبيبتي؟", "هل أكلتِ شطيرتك يا حبيبتي؟"], karim: ["كيف كانت المدرسة يا ابنتي؟", "ماذا تعلمتِ اليوم يا أميرة البيت؟"] });
nvTL("lunchSchool", 2, { nadine: ["جيدة! ليا جلست بجانبي في كل الحصص!", "متعبة… المعلمة أعطتنا واجبًا طويلًا.", "رسمتُ زهرة على غلاف دفتري!", "تعلمنا شيئًا عن الكواكب! الأرض تدور حول الشمس!", "أكلتُها مع ليا في الاستراحة!", "[rain] كنا محبوسين في الصف بسبب المطر… مملّ!"] });
nvTL("lunchSchool", 3, { layla: ["ما شاء الله… لكن انتبهي للدرس أولًا يا حبيبتي.", "الله يعينك يا حبيبتي، أنهي واجبك بعد الغداء.", "سلّمي لي على ليا يا حبيبتي.", "ما شاء الله، الله يحفظك."], karim: ["ما شاء الله يا ابنتي! هكذا أريدك.", "الواجب أولًا، ثم الرسم، اتفقنا؟", "ستصبحين عالمة يومًا ما!"] });
nvTL("lunchSchool", 4, { nadine: ["حسنًا…", "اتفقنا!", "إن شاء الله!", "سأفعل!"] });

// ---- العشاء: البيع والجامعة ويوم ستيفن ----
nvTopic({ id: "dinSales", w: 4, at: "meal:dinner", A: ["layla"], B: ["karim"], prep: function (X) { var e = X.B.day.earn || 0; X.x = Math.round(e / 100); X.tg = !e ? "y_none" : e >= 3500 ? "y_good" : "y_bad"; return true; }, t: [["A", 1], ["B", 2], ["A", 3], ["C", 4]], C: ["nadine"], sum: "عن البيع" });
nvTL("dinSales", 1, { layla: ["كيف كان البيع اليوم يا أبا أمير؟", "هل تعبتَ اليوم يا أبا أمير؟", "كيف كانت العربة اليوم يا أبا أمير؟"] });
nvTL("dinSales", 2, { karim: ["[y_good] الحمد لله، بعتُ جيدًا اليوم، نحو {x} دولارًا.", "[y_good] الحمد لله! الزبائن كانوا كثيرين، نحو {x} دولارًا.", "[y_bad] بطيء اليوم… {x} دولارًا فقط.", "[y_bad rain] المطر أبعد الزبائن، {x} دولارًا فقط.", "[y_bad cold] البرد يحبس الناس في بيوتهم… {x} دولارًا.", "[y_none] لم أفتح العربة اليوم، والحمد لله على كل حال."] });
nvTL("dinSales", 3, { layla: ["[y_good] الحمد لله، رزق من الله.", "[y_good] ما شاء الله، الله يبارك فيه.", "[y_bad] الحمد لله على كل حال، الرزق بيد الله.", "[y_bad] لا بأس يا أبا أمير، غدًا أفضل إن شاء الله.", "[y_none] ارتح يا أبا أمير، الجسد يحتاج الراحة."] });
nvTL("dinSales", 4, { nadine: ["أبي، هل بقيت فلافل؟", "أبي، غدًا أحضر لي شطيرة!", "[y_good] أبي غني! ها ها!"] });

nvTopic({ id: "dinUni", w: 4, at: "meal:dinner", A: ["karim", "layla"], B: ["amir"], when: function (X) { return X.B.day.back && X.B.awayK != "x"; }, C: ["layla", "karim"], prep: function (X) { var s = X.B.P.subj || {}, k = Object.keys(s); X.x = k.length ? s[k[Math.floor(nvRoll("cvsj" + X.d0) * k.length) % k.length]] : "الفيزياء"; return true; }, t: [["A", 1], ["B", 2], ["A", 3], ["B", 4], ["C", 5, "B"]], sum: "عن الجامعة" });
nvTL("dinUni", 1, { karim: ["كيف كانت الجامعة يا أمير؟", "ماذا تعلمتَ اليوم يا دكتور؟", "هل الأساتذة راضون عنك يا بني؟"], layla: ["كيف كان يومك في الجامعة يا حبيبي؟", "هل أكلتَ جيدًا في كاليدور يا حبيبي؟"] });
nvTL("dinUni", 2, { amir: ["جيدة يا أبي. عندنا اختبار في {x} قريبًا.", "عادية… محاضرة {x} كانت صعبة.", "جيد. قضيتُ وقتًا طويلًا في المكتبة.", "[o_layla] أكلتُ يا أمي، لا تقلقي.", "[tired] متعب… الحافلة كانت مزدحمة."] });
nvTL("dinUni", 3, { karim: ["ادرس جيدًا يا بني، تعبنا من أجل هذا اليوم.", "أنت أذكى مني ألف مرة يا بني، ستنجح.", "إن احتجتَ شيئًا للدراسة فقل لي، لا تخجل."], layla: ["الله يوفقك يا حبيبي ويسهل عليك.", "لا تُرهق نفسك يا حبيبي، صحتك أولًا.", "ادعُ قبل الاختبار يا حبيبي، الله لا يضيع تعبك."] });
nvTL("dinUni", 4, { amir: ["أعرف يا أبي…", "إن شاء الله.", "[o_layla] حسنًا يا أمي.", "شكرًا."] });
nvTL("dinUni", 5, { layla: ["الله يحفظك يا حبيبي.", "كُل يا حبيبي، الأكل يبرد."], karim: ["كُل يا بني، الدماغ يحتاج طعامًا!", "ها ها! دكتور المستقبل!"] });

nvTopic({ id: "dinSteven", w: 3, at: "meal", A: ["karim", "layla"], needP: 1, when: function (X) { return NV_MEAL && NV_MEAL.k != "bf" && X.tm >= 780; }, t: [["A", 1, "P", "howday"]], sum: "مع ستيفن" }); // «كيف كان يومك؟» على الغداء والعشاء لا الفطور
nvTL("dinSteven", 1, { karim: ["وأنت يا ستيفن، كيف كان يومك؟", "يا بني، لم تخبرنا عن يومك.", "ستيفن، ماذا فعلتَ اليوم يا بني؟"], layla: ["وأنت يا حبيبي، كيف كان يومك؟", "ستيفن يا حبيبي، هل كان يومك جيدًا؟"] });

nvTopic({ id: "dinAbsent", w: 3, at: "meal", A: ["layla"], B: ["karim"], noP: 1, when: function (X) { return player && nvHomeE(player) && !player.asleep && !X.mealPseen; }, t: [["A", 1], ["B", 2], ["A", 3]], end: function (X) { var S = X.A; nvLater(1400, function () { nvSay(S, nvLine2(S, "cv_dinAbsent_call"), 2); if (player && nvClarity(S.e, player, 2) > 0.2) S.ask = { k: "meal", t: absMin(), m: NV_MEAL ? NV_MEAL.k : "dinner" }; }); }, sum: "عن غياب ستيفن عن الطعام" });
nvTL("dinAbsent", 1, { layla: ["أين ستيفن؟ الطعام سيبرد.", "ستيفن لم يأتِ بعد يا أبا أمير…", "ألم يسمع ستيفن النداء؟"] });
nvTL("dinAbsent", 2, { karim: ["ناديه يا أم أمير… سيأتي حين يجوع.", "ناديه مرة أخرى، ربما لم يسمع.", "اتركيه يا أم أمير، سيأتي."] });
nvTL("dinAbsent", 3, { layla: ["سأناديه.", "لا، سأناديه."] });
nvLs("cv_dinAbsent_call", { layla: ["ستيفن! الطعام يا حبيبي!", "ستيفن! تعال، الطعام على الطاولة!"] });

// ---- الشاي والمساء ----
nvTopic({ id: "teaTime", w: 3, at: "lv", A: ["karim"], B: ["layla"], when: function (X) { return X.tm >= 1140; }, t: [["A", 1], ["B", 2], ["A", 3], ["B", 4]], sum: "على الشاي" });
nvTL("teaTime", 1, { karim: ["الشاي بالنعناع في المساء… هذه هي الحياة يا أم أمير.", "الحمد لله على هذا البيت يا أم أمير.", "[cold] والبرد في الخارج يجعل الشاي أطيب!", "[tired] تعبتُ اليوم يا أم أمير… لكن الجلسة معكم تنسيني."] });
nvTL("teaTime", 2, { layla: ["الحمد لله على نعمه يا أبا أمير.", "[cold] البس جيدًا غدًا يا أبا أمير، البرد هذا العام قاسٍ.", "الله يعطيك العافية يا أبا أمير.", "ارتح يا أبا أمير، غدًا يوم جديد."] });
nvTL("teaTime", 3, { karim: ["الأولاد كبروا يا أم أمير… كأنهم ولدوا أمس.", "تعرفين؟ أفكر أن أزيد السمسم في الفلافل.", "[wi] متى ينتهي هذا الشتاء؟ الشتاء الطويل يقطع الرزق.", "[fri] عشاء الجيران الليلة كان جميلًا، الحمد لله."] });
nvTL("teaTime", 4, { layla: ["الله يحفظهم ويحفظك.", "سمسمك مشهور يا أبا أمير، لا تغيّر شيئًا!", "[wi] صبرًا يا أبا أمير، بعد كل شتاء ربيع.", "الحمد لله، الحمد لله."] });

// ---- الطقس والفصل (أي اثنين في غرفة واحدة) ----
nvTopic({ id: "wx", w: 2, at: "home", prep: function (X) { var w = nvWxCache(); X.tg = w.rain ? "y_rain" : w.snow ? "y_snow" : w.fog ? "y_fog" : w.wind ? "y_wind" : w.hot ? "y_hot" : w.cold ? "y_cold" : w.id == "rainbow" ? "y_rbow" : ""; return !!X.tg; }, t: [["A", 1], ["B", 2], ["A", 3]], sum: "عن الطقس" });
nvTL("wx", 1, { all: ["[y_rain] المطر لا يتوقف اليوم.", "[y_snow] الثلج يغطي الشارع كله!", "[y_fog] لا ترى شيئًا من الضباب.", "[y_wind] الريح قوية جدًا اليوم.", "[y_hot] الحر شديد اليوم، {T} درجة.", "[y_cold] البرد قارس اليوم، {T} درجات.", "[y_rbow] انظر{/ي}! قوس قزح!"], nadine: ["[y_snow] ثلج! ثلج! هل رأيت{/ِ}؟", "[y_rain] أسمع المطر على السطح!"] });
nvTL("wx", 2, {
  karim: ["[y_rain] المطر خير، لكنه يبعد الزبائن.", "[y_snow] سبحان الله، الدنيا بيضاء.", "[y_cold] البرد يحبس الناس في بيوتهم.", "[y_hot] الحر يبيع الماء أكثر من الفلافل!", "[y_wind] كادت مظلة العربة تطير اليوم!", "[y_fog] الضباب يخفي العربة عن الناس.", "[y_rbow] ما شاء الله، سبحان الخالق."],
  layla: ["[y_rain] الغسيل لن يجف اليوم.", "[y_snow] البسوا جيدًا يا أولاد، لا أريد أحدًا مريضًا.", "[y_cold] سأخرج البطانيات الثقيلة الليلة.", "[y_hot] اشربوا ماءً كثيرًا.", "[y_wind] أغلقوا النوافذ جيدًا.", "[y_fog] لا يخرج أحد إلا لضرورة.", "[y_rbow] سبحان الله، ما أجمله!"],
  amir: ["[y_rain] الحافلة ستتأخر إذن.", "[y_snow] الطريق إلى كاليدور سيكون صعبًا.", "[y_fog] الرؤية أقل من عشرين مترًا تقريبًا.", "[y_cold] صحيح.", "[y_hot] صحيح.", "[y_wind] قالت النشرة إن سرعتها قد تبلغ أربعين كيلومترًا في الساعة.", "[y_rbow] الضوء ينكسر في قطرات المطر… جميل."],
  nadine: ["[y_snow] أريد أن أصنع رجل ثلج!", "[y_rain] أحب صوت المطر!", "[y_cold] أتجمد!", "[y_hot] أريد مثلجات!", "[y_rbow] جميل! جميل جدًا!", "[y_fog] كأننا في قصة سحرية!", "[y_wind] كادت الريح تطيّر ضفيرتي!"]
});
nvTL("wx", 3, { all: ["صدقت{/ِ}.", "سبحان الله.", "الحمد لله على كل حال."], nadine: ["نعم!"], amir: ["…نعم."] });

nvTopic({ id: "season", w: 1, at: "home", t: [["A", 1], ["B", 2]], sum: "عن الفصل" });
nvTL("season", 1, { all: ["[sp] الربيع جاء، الحمد لله.", "[su] الصيف طويل هذه السنة.", "[au] الأوراق تتساقط في كل مكان.", "[wi] الشتاء طويل هذه السنة…"], karim: ["[wi] الشتاء الطويل يقطع الرزق.", "[su] الصيف موسم الرزق، الحمد لله."], nadine: ["[au] أحب صوت الأوراق تحت قدمي!", "[sp] الزهور! أريد أن أرسمها كلها!"] });
nvTL("season", 2, { all: ["صدقت{/ِ}.", "[wi] صبرًا، بعد كل شتاء ربيع.", "[sp] كل شيء أخضر.", "[au] والهواء صار باردًا.", "[su] والحر شديد."], nadine: ["نعم! نعم!"], amir: ["…صحيح."] });

// ---- الصلاة والقرآن ----
nvTopic({ id: "quranKid", w: 3, at: "home", A: ["karim", "layla"], B: ["nadine"], when: function (X) { return !X.A.e.away && X.tm >= 960; }, t: [["A", 1], ["B", 2], ["A", 3], ["B", 4], ["A", 5]], sum: "عن حفظ القرآن" });
nvTL("quranKid", 1, { karim: ["يا ابنتي، هل حفظتِ سورة جديدة؟", "اقرئي لي شيئًا من القرآن يا ابنتي، أحب صوتك."], layla: ["هل حفظتِ سورة جديدة يا حبيبتي؟", "سمّعي لي ما حفظتِ يا حبيبتي."] });
nvTL("quranKid", 2, { nadine: ["نعم! سورة الكوثر!", "نعم! سأقرأ سورة العصر!", "الإخلاص! أحفظها جيدًا!"] });
nvTL("quranKid", 3, { all: ["اقرئيها إذن.", "هيا، أسمعك."] });
nvTL("quranKid", 4, { nadine: ["بسم الله الرحمن الرحيم. إنا أعطيناك الكوثر، فصل لربك وانحر، إن شانئك هو الأبتر.", "بسم الله الرحمن الرحيم. والعصر، إن الإنسان لفي خسر، إلا الذين آمنوا وعملوا الصالحات وتواصوا بالحق وتواصوا بالصبر.", "بسم الله الرحمن الرحيم. قل هو الله أحد، الله الصمد، لم يلد ولم يولد، ولم يكن له كفوًا أحد."] });
nvTL("quranKid", 5, { karim: ["ما شاء الله يا ابنتي! هذا أجمل من كل مال الدنيا.", "الله يحفظك يا ابنتي ويجعل القرآن في قلبك."], layla: ["ما شاء الله يا حبيبتي! الله يحفظك.", "أحسنتِ يا حبيبتي، الله يرضى عليك."] });

nvTopic({ id: "afterPray", w: 2, at: "home", A: ["layla", "karim"], B: ["karim", "layla", "amir", "nadine"], when: function (X) { return X.A.day.pr && Object.keys(X.A.day.pr).length && absMin() - nvLastPray(X.A) < 25; }, t: [["A", 1], ["B", 2]], sum: "بعد الصلاة" });
nvTL("afterPray", 1, { all: ["تقبّل الله {O}.", "تقبّل الله منا ومنكم {O}."] });
nvTL("afterPray", 2, { all: ["منا ومنكم {O}.", "منا ومنك إن شاء الله."], nadine: ["منا ومنكم!"] });

// ---- قلق الوالدين على ستيفن (لا يتكلمان فيه وهو حاضر، وقد يُسمع من خلف الباب) ----
nvTopic({ id: "stWorry", w: 2, at: "home", A: ["layla"], B: ["karim"], secret: 1, prep: function (X) {
  var L = X.A, p = nvRecall(L, function (m) { return m.w == NV_ST && /صلى|صلّى|يصلي/.test(m.x) && m.t > X.d0 - 1440; }, 1).length, late = nvRecall(L, function (m) { return m.k == "late" || /تأخر ستيفن|ستيفن متأخرًا/.test(m.x); }, 1).length;
  X.tg = p ? "y_pray" : late ? "y_late" : nvRoll("stw" + X.d0) < 0.5 ? "y_noPray" : "y_quiet"; return true; },
  t: [["A", 1], ["B", 2], ["A", 3], ["B", 4], ["A", 5]], caught: 1, sum: "عن ستيفن" });
nvTL("stWorry", 1, { layla: ["أبا أمير… أنا قلقة على ستيفن.", "أريد أن أكلمك عن ستيفن يا أبا أمير.", "[y_pray] أبا أمير، تعرف ماذا رأيت اليوم؟"] });
nvTL("stWorry", 2, { karim: ["ما به يا أم أمير؟", "خيرًا يا أم أمير؟ ماذا هناك؟", "[y_pray] ماذا رأيتِ؟"] });
nvTL("stWorry", 3, { layla: ["[y_noPray] لا أراه يصلي كثيرًا… قلبي يؤلمني عليه.", "[y_late] يسهر كثيرًا، ويتأخر في الخارج.", "[y_quiet] صار هادئًا هذه الأيام، لا يتكلم كثيرًا.", "[y_pray] رأيتُ ستيفن يصلي! الحمد لله، قلبي فرح."] });
nvTL("stWorry", 4, { karim: ["[y_noPray] الهداية من الله يا أم أمير، ندعو له ولا نضغط عليه.", "[y_noPray] سأكلمه بلطف… الولد طيب، وقلبه نظيف.", "[y_late] وماذا سيقول الجيران إن رأوه في الشارع ليلًا؟ سأكلمه.", "[y_quiet] الأولاد يكبرون يا أم أمير، ويصير لهم عالمهم.", "[y_pray] الحمد لله! الله يثبته."] });
nvTL("stWorry", 5, { layla: ["الله يحفظه ويحفظ إخوته.", "اللهم اهده واحفظه.", "[y_pray] الحمد لله… الحمد لله.", "ندعو له في كل صلاة."] });
nvLs("cv_stWorry_caught", { layla: ["أهلًا يا حبيبي! … كنا نتكلم عن الطقس.", "ستيفن! … لا شيء يا حبيبي، كنا نتكلم عن الأسعار."], karim: ["أهلًا يا بني! … كنا نتكلم عن العربة.", "ها هو ستيفن! تعال يا بني."] });

// ---- الإخوة ----
nvTopic({ id: "sibMath", w: 3, at: "home", A: ["nadine"], B: ["amir"], prep: function (X) { X.tg = X.B.job && /study|hw/.test(X.B.job.id) ? "y_busy" : ""; return true; }, t: [["A", 1], ["B", 2], ["A", 3], ["B", 4], ["A", 5], ["B", 6]], sum: "عن الرياضيات" });
nvTL("sibMath", 1, { nadine: ["أمير، ساعدني في الرياضيات!", "أمير، لماذا الكسر لا يكون عددًا عاديًا؟", "أمير، كم يساوي نصف الربع؟"] });
nvTL("sibMath", 2, { amir: ["[y_busy] لاحقًا يا نادين، أنا أدرس.", "حسنًا، ما المسألة؟", "لأن الكسر جزء من كل… مثل قطعة من شطيرة.", "ثُمن. فكّري فيها كشطيرة مقسومة."] });
nvTL("sibMath", 3, { nadine: ["إذن أنا أريد الشطيرة كلها!", "لماذا كل شيء عندك شطيرة؟", "هذا صعب!", "[y_busy] أنت تدرس دائمًا!"] });
nvTL("sibMath", 4, { amir: ["…هذا ليس رياضيات يا نادين.", "لأنك تحبين الشطائر.", "ليس صعبًا. ارسميها وستفهمين.", "[y_busy] لأن عندي امتحانًا."] });
nvTL("sibMath", 5, { nadine: ["حسنًا! سأرسمها!", "أنت أذكى أخ في العالم! … بعد ستيفن.", "شكرًا يا أمير!"] });
nvTL("sibMath", 6, { amir: ["…عفوًا.", "لا شكر على واجب.", "هههم."] });

nvTopic({ id: "sibSpider", w: 2, at: "home", A: ["nadine"], B: ["amir"], t: [["A", 1], ["B", 2], ["A", 3], ["B", 4]], sum: "عن العناكب" });
nvTL("sibSpider", 1, { nadine: ["أمير، هل تخاف من العناكب؟", "أمير، لماذا خلق الله العناكب؟", "أمير، رأيتُ عنكبوتًا في الزاوية!"] });
nvTL("sibSpider", 2, { amir: ["لا. إنها مفيدة، تأكل الحشرات.", "لكل شيء حكمة يا نادين. العناكب تأكل البعوض.", "أين؟ … لا أرى شيئًا."] });
nvTL("sibSpider", 3, { nadine: ["مفيدة؟ إنها مرعبة!", "أفضّل البعوض!", "كان هناك! أقسم لك!"] });
nvTL("sibSpider", 4, { amir: ["المرعب هو امتحان الإحصاء.", "…لا تقسمي على عنكبوت.", "حسنًا، سأخرجه إن عاد."] });

nvTopic({ id: "sibLaugh", w: 2, at: "home", A: ["nadine"], B: ["amir"], t: [["A", 1], ["B", 2], ["A", 3], ["B", 4]], sum: "مزاح الإخوة" });
nvTL("sibLaugh", 1, { nadine: ["أمير، لماذا لا تضحك أبدًا؟", "أمير، هل تعرف نكتة؟", "أمير، أنت جاد جدًا!"] });
nvTL("sibLaugh", 2, { amir: ["أضحك… حين يكون هناك ما يضحك.", "أعرف نكتة عن الكيمياء، لكنني أخشى ألا تتفاعل معها.", "أحدنا يجب أن يكون جادًا في هذا البيت."] });
nvTL("sibLaugh", 3, { nadine: ["سأقول لك نكتة إذن!", "لم أفهم! … لكنها مضحكة!", "أبي ليس جادًا! وأنا لستُ جادة! إذن أنت!"] });
nvTL("sibLaugh", 4, { amir: ["…تفضلي.", "هه.", "منطق سليم، للأسف."] });

nvTopic({ id: "sibSteven", w: 1, at: "home", A: ["nadine"], B: ["amir"], secret: 1, t: [["A", 1], ["B", 2], ["A", 3]], sum: "عن ستيفن" });
nvTL("sibSteven", 1, { nadine: ["أمير، هل ستيفن غاضب مني؟", "أمير، ماذا يحب ستيفن؟ أريد أن أرسم له شيئًا.", "ستيفن صار غريبًا هذه الأيام…"] });
nvTL("sibSteven", 2, { amir: ["لا، لا أظن. هو هادئ فقط.", "ارسمي له أي شيء، سيفرح.", "كلنا نصير غريبين أحيانًا."] });
nvTL("sibSteven", 3, { nadine: ["حسنًا… سأسأله.", "سأرسم له تنينًا!", "حسنًا."] });
nvLs("cv_sibSteven_caught", { nadine: ["ستيفن! … لا شيء! لم نكن نتكلم عنك!"], amir: ["…أهلًا يا ستيفن."] });

// ---- البيت: الغسيل والتسوق والأسعار والحلوى ----
nvTopic({ id: "rainLine", w: 5, at: "home", A: ["layla"], B: null, when: function (X) { var w = nvWxCache(); return (w.rain || w.snow) && nvLineAny().length > 0; }, t: [["A", 1], ["B", 2]], sum: "عن الغسيل والمطر" });
nvTL("rainLine", 1, { layla: ["المطر! الغسيل على الحبل!", "الثلج والغسيل في الخارج! سأدخله الآن."] });
nvTL("rainLine", 2, { karim: ["أسرعي يا أم أمير!"], nadine: ["سأساعدك يا أمي!"], amir: ["أسرعي يا أمي."] });

nvTopic({ id: "shopList", w: 3, at: "home", A: ["layla"], B: ["karim"], prep: function (X) { var L = nvListL().filter(function (q) { return !q.done; }).slice(0, 4).map(function (q) { return q.n; }); if (L.length < 2) return false; X.x = L.join("، "); X.tg = X.A.day.shop ? "y_done" : ""; return true; }, t: [["A", 1], ["B", 2], ["A", 3]], sum: "عن المشتريات" });
nvTL("shopList", 1, { layla: ["نحتاج أشياء كثيرة يا أبا أمير: {x}.", "القائمة على الثلاجة تطول يا أبا أمير: {x}."] });
nvTL("shopList", 2, { karim: ["خذي من المحفظة يا أم أمير، الله يرزق.", "الأسعار ترتفع كل أسبوع… لكن لا بأس، البيت أولًا.", "اكتبي كل شيء، وسأعطيك ما يكفي."] });
nvTL("shopList", 3, { layla: ["سأذهب إلى سلة الجيران غدًا إن شاء الله.", "[!y_done] سأذهب اليوم إن شاء الله.", "الله يرزقك يا أبا أمير."] });

nvTopic({ id: "prices", w: 2, at: "home", A: ["karim"], B: ["layla"], prep: function (X) { var b = NV_BUY.kt_lentil; X.x = b ? (b[2] / 100).toFixed(2) : "2.00"; return true; }, t: [["A", 1], ["B", 2], ["A", 3], ["B", 4]], sum: "عن الأسعار" });
nvTL("prices", 1, { karim: ["الزيت ارتفع مرة أخرى يا أم أمير.", "الفلافل تشرب الزيت شربًا، والزيت صار ذهبًا!", "بعض الزبائن يقولون: غدًا ندفع… وغدهم لا يأتي."] });
nvTL("prices", 2, { layla: ["والعدس أيضًا، صار بـ{x} دولار.", "كل شيء غالٍ هذه الأيام يا أبا أمير.", "سامحهم يا أبا أمير، الناس متعبون."] });
nvTL("prices", 3, { karim: ["الله يعين الناس.", "نصبر، والرزق على الله.", "معك حق… لكن الأولاد يحتاجون."] });
nvTL("prices", 4, { layla: ["نقتصد قليلًا، والبركة في القليل.", "الحمد لله على كل حال.", "الله يرزقنا من حيث لا نحتسب."] });

nvTopic({ id: "baklava", w: 2, at: "home", A: ["nadine", "karim"], B: ["layla"], t: [["A", 1], ["B", 2], ["A", 3], ["B", 4]], sum: "عن البقلاوة" });
nvTL("baklava", 1, { nadine: ["أمي، متى تصنعين البقلاوة بالفستق؟", "أمي، أريد بقلاوة! أرجوك!"], karim: ["يا أم أمير، اشتقتُ إلى بقلاوتك بالفستق.", "متى نأكل من بقلاوتك يا أم أمير؟"] });
nvTL("baklava", 2, { layla: ["في العيد إن شاء الله.", "الفستق غالٍ هذه الأيام…", "[o_nadine] في العيد يا حبيبتي، وتساعدينني في صنعها."] });
nvTL("baklava", 3, { nadine: ["العيد بعيد جدًا!", "حسنًا! سأساعدك!"], karim: ["كل شيء غالٍ… إلا كلامك الحلو يا أم أمير!", "العيد بعيد يا أم أمير!"] });
nvTL("baklava", 4, { layla: ["[o_nadine] الأشياء الجميلة تستحق الانتظار يا حبيبتي.", "[o_karim] الأشياء الجميلة تستحق الانتظار يا أبا أمير.", "[o_karim] يا رجل! الأولاد يسمعون!", "[o_karim] اصبر يا أبا أمير، الصبر مفتاح الفرج… والبقلاوة."] });

nvTopic({ id: "friday", w: 4, at: "home", A: ["karim"], B: ["layla", "nadine"], when: function (X) { return nvDow(absMin()) == 5 && X.tm >= 900 && X.tm < 1110; }, C: ["nadine"], t: [["A", 1], ["B", 2], ["A", 3], ["C", 4]], sum: "عن عشاء الجيران" });
nvTL("friday", 1, { karim: ["الليلة عشاء الجيران! سأحمل الفلافل معي.", "الجيران ينتظرون فلافلي كل جمعة، والحمد لله."] });
nvTL("friday", 2, { layla: ["سأحمل معي الحلوى يا أبا أمير.", "الله يتقبل منك يا أبا أمير، إطعام الناس أجر كبير."], nadine: ["وأنا سأساعدك في التوزيع يا أبي!", "هل أستطيع أن أوزع أنا؟"] });
nvTL("friday", 3, { karim: ["إطعام الطعام من أحب الأعمال إلى الله.", "الطعام يُؤكل والمحبة تبقى."] });
nvTL("friday", 4, { nadine: ["أنا أوزع! أنا أوزع!", "وأنا آكل! … أقصد أوزع!"] });

nvTopic({ id: "marry", w: 1, at: "home", A: ["layla"], B: ["amir"], C: ["karim"], t: [["A", 1], ["B", 2], ["A", 3], ["B", 4], ["C", 5, "A"]], sum: "عن الزواج" });
nvTL("marry", 1, { layla: ["أمير يا حبيبي، متى تفرحني بعروس؟", "يا حبيبي، ابنة جارتنا مؤدبة جدًا… ما رأيك؟"] });
nvTL("marry", 2, { amir: ["أمي… أنا في الجامعة!", "أمي! أرجوك!"] });
nvTL("marry", 3, { layla: ["وماذا في ذلك؟ الزواج نصف الدين.", "أنا أقول فقط… الأم تحب أن ترى أولادها سعداء."] });
nvTL("marry", 4, { amir: ["بعد التخرج يا أمي… ربما.", "أمي…"] });
nvTL("marry", 5, { karim: ["ها ها! اتركيه يا أم أمير، دعيه يتخرج أولًا.", "يا أم أمير، الولد احمرّ وجهه! ها ها!"] });

nvTopic({ id: "origin", w: 1, at: "home", A: ["karim"], B: ["amir"], C: ["layla"], when: function (X) { return X.B.day.back; }, t: [["A", 1], ["B", 2], ["A", 3], ["B", 4], ["C", 5, "A"]], sum: "عن أصدقائه في الجامعة" });
nvTL("origin", 1, { karim: ["يا أمير، هل يعرف أصدقاؤك في الجامعة أن أباك يبيع الفلافل في ثورنفيلد؟", "يا بني، لماذا لا تدعو أصدقاءك من كاليدور إلى بيتنا؟"] });
nvTL("origin", 2, { amir: ["…لا يسألون كثيرًا يا أبي.", "…بيوتهم بعيدة يا أبي.", "لا داعي يا أبي."] });
nvTL("origin", 3, { karim: ["لا تخجل يا بني، الفلافل أطعمتنا وعلّمتك.", "بيتنا صغير، لكن قلبه كبير يا بني."] });
nvTL("origin", 4, { amir: ["لستُ خجلًا يا أبي… لا تقلق.", "أعرف يا أبي."] });
nvTL("origin", 5, { layla: ["أبا أمير، اتركه، الولد متعب.", "أبا أمير… كُل، الطعام يبرد."] });

nvTopic({ id: "falafel", w: 2, at: "home", A: ["nadine"], B: ["karim"], prep: function (X) { X.tg = X.B.day.earn ? "y_cart" : ""; return true; }, t: [["A", 1], ["B", 2], ["A", 3]], sum: "عن شطيرة الفلافل" });
nvTL("falafel", 1, { nadine: ["أبي، هل أحضرتَ لي شطيرة فلافل؟", "أبي، أنت أفضل بائع فلافل في العالم!"] });
nvTL("falafel", 2, { karim: ["[y_cart] نفدت الفلافل اليوم يا ابنتي، غدًا أخبئ لك واحدة.", "[!y_cart] اليوم لم أفتح العربة… الجمعة، في دار الجيران!", "ها ها! وأنتِ أفضل ابنة في العالم!"] });
nvTL("falafel", 3, { nadine: ["وعد؟", "حسنًا! مع كثير من السمسم!", "أعرف!"] });

// ---- قبل النوم ----
nvTopic({ id: "bedNadine", w: 5, at: "home", A: ["layla"], B: ["nadine"], when: function (X) { return X.B.job && X.B.job.id == "bedprep"; }, prep: function (X) { X.tg = nvSchool(X.d0 + 1440) ? "y_sch" : ""; return true; }, t: [["A", 1], ["B", 2], ["A", 3], ["B", 4], ["A", 5]], sum: "قبل النوم" });
nvTL("bedNadine", 1, { layla: ["هيا يا حبيبتي، إلى النوم.", "حان وقت النوم يا حبيبتي."] });
nvTL("bedNadine", 2, { nadine: ["خمس دقائق فقط يا أمي!", "لستُ نعسانة!", "أمي… هل تحكين لي قصة؟"] });
nvTL("bedNadine", 3, { layla: ["[y_sch] لا يا حبيبتي، غدًا مدرسة.", "[!y_sch] حسنًا، خمس دقائق، ثم النوم.", "القصة غدًا يا حبيبتي، الآن النوم."] });
nvTL("bedNadine", 4, { nadine: ["اتركي المصباح الصغير مضاءً يا أمي.", "حسنًا…", "أمي، تأكدي أنه لا يوجد عنكبوت."] });
nvTL("bedNadine", 5, { layla: ["طبعًا يا حبيبتي. اقرئي المعوذات.", "لا عناكب يا حبيبتي، نامي مطمئنة.", "تصبحين على خير يا حبيبتي، الله يحفظك."] });

nvTopic({ id: "nightLight", w: 6, at: "parents", A: ["layla"], B: ["karim"], when: function (X) { return X.tm >= 1300 && FUS.ktL && hxKeyOn("ktL") && !ents.some(function (o) { return !o.away && nvInRoom(o, "kitchen"); }); }, t: [["A", 1], ["B", 2]], end: function (X) { var K = X.B; if (!K.job || !K.job.sticky) nvQueue(K, nvJobLightFix(K, "kitchen", "ktL")); }, sum: "عن نور المطبخ" });
nvTL("nightLight", 1, { layla: ["هل أطفأتَ نور المطبخ يا أبا أمير؟", "نور المطبخ ما زال مضاءً يا أبا أمير."] });
nvTL("nightLight", 2, { karim: ["أظن لا… سأطفئه.", "الكهرباء غالية! سأطفئه الآن."] });
// مهمة صغيرة: يذهب إلى مفتاح الجدار ويطفئ النور حقًا
function nvJobLightFix(S, rk, key) {
  var sw = NVD.sw[key];
  return nvJob("lightfix", "يطفئ نور " + (NVD.room[rk] || ""), [nvG(sw ? "fu:" + sw : rk, "يذهب إلى مفتاح النور"), nvD(function (S2) { if (FUS[key]) nvLightSet(S2, key, 0); return true; }, "يطفئ النور")]);
}

nvTopic({ id: "bell", w: 3, at: "home", A: ["layla"], B: ["karim", "nadine"], when: function (X) { var A = NV[NV_ID.amir]; return X.tm >= 1080 && X.tm < 1105 && A && A.away; }, t: [["A", 1], ["B", 2]], sum: "عن عودة أمير" });
nvTL("bell", 1, { layla: ["جرس المدينة… أمير سيركب حافلة العمال بعد قليل.", "السادسة… أمير في الطريق إن شاء الله."] });
nvTL("bell", 2, { karim: ["الله يعينه، طريق كاليدور طويل.", "الله يحفظه في الطريق."], nadine: ["أمير سيعود! سأخبره عن رسمتي!", "هل سيحضر لي شيئًا؟"] });

// ---------------------------------------------------------------------
// 42) السمع والرد: من سمع ستيفن، ومن يرد، وبماذا (نظام واحد لكل الشخصيات)
//     كلام ستيفن فعل كلامي معروف (زر)، يُقال بصوته فيسمعه كل من حوله بقدر الوضوح (الجدران والأبواب والطوابق)،
//     ثم يقرر الموزّع من يرد: المخاطَب وحده إن اختير، أو الجميع في التحية، أو الأنسب في السؤال.
// ---------------------------------------------------------------------
NVD.sleepK = { layla: 0.8, karim: 1.0, amir: 1.1, nadine: 1.15 };   // عمق النوم: كم يلزم من الصوت ليوقظه
var NV_ACT = null, NV_TALK = 0;
function nvNorm(s) {
  s = String(s || "").replace(/[ً-ٰٟـ]/g, "");
  s = s.replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/ؤ/g, "و").replace(/ئ/g, "ي");
  s = s.replace(/[؟?]/g, " ؟ ").replace(/!/g, " ! ").replace(/[.,،؛:;"'«»()\[\]\-_…]/g, " ");
  return s.replace(/\s+/g, " ").trim();
}
function nvLastPray(S) { var m = -1, P = S.day.pr || {}; Object.keys(P).forEach(function (k) { if (P[k] > m) m = P[k]; }); return m; }
function nvJobId(S) { return S.job ? S.job.id : ""; }
function nvEating(S) { var j = nvJobId(S); return j == "meal" || j == "snack" || (NV_MEAL && NV_MEAL.eat[S.name] && absMin() - NV_MEAL.ready < 35); }
function nvSocial(S, n) { S.b.social = nvC(S.b.social + n); }
function nvSex(S) { return S.P.sx == "f"; }
// حين يسمع: النائم يستيقظ إن كان الصوت كافيًا (عمق نوم كل واحد مختلف)، والمستيقظ يسجل ما فهمه
function nvOnHear(S, e, txt, c, loud) {
  if (S.away || S._sim || NV_SKIPPING) return;
  var fromP = e === player, who = fromP ? NV_ST : e.name;
  if (S.e.asleep) {
    var th = (loud >= 2 ? 0.35 : 0.65) * (NVD.sleepK[S.P.voice] || 1);
    if (c < th) {
      if (c >= th * 0.55) { var mk = fromP && nvRnd(S, "mum") < 0.3 ? "r_mumble" : nvRnd(S, "stalk") < 0.12 ? "sleepTalk" : ""; if (mk) nvLater(900, function () { if (S.e.asleep) nvBubble(S.e, nvLine2(S, mk), {}); }); }
      return;
    }
    nvWakeHeard(S, who, loud);
    if (fromP && NV_ACT && !NV_ACT.done) NV_ACT.woke.push(S);
    return;
  }
  if (!fromP) {
    if (c < NVD.hear.under || (NV_CONV && NV_CONV.who.indexOf(S) >= 0)) return;
    var mine = nvNorm(txt).indexOf(nvNorm(S.P.short)) >= 0;
    if (loud >= 1 || mine) nvMem(S, "heard", "سمعتُ " + nvKin(S, who) + (nvFem(S, who) ? " تقول" : " يقول") + ": «" + String(txt).slice(0, 90) + "»", { who: who, s: 0.12 });
    return;
  }
  if (NV_ACT && !NV_ACT.done) NV_ACT.hb.push({ S: S, c: c });
}
// يستيقظ على صوت: يبقى في فراشه مستيقظًا دقائق (ثم ينام إن كان وقت نوم)، وينزعج
function nvWakeHeard(S, who, loud) {
  var e = S.e; e.asleep = false; S.wakeT = absMin() + (loud >= 2 ? 6 : 3);
  S.b.mood = nvC(S.b.mood - 4); S.b.sleep = nvC(S.b.sleep - 2);
  if (who == NV_ST) nvRelAdd(S, NV_ST, 0, 0, 0, loud >= 2 ? 8 : 5, "أيقظني ستيفن" + (loud >= 2 ? " بصوته العالي." : "."));
  nvMem(S, "event", "استيقظتُ على صوت " + nvKin(S, who) + ".", { who: who, s: 0.35 });
  S.wokeBy = who; S.wokeT = absMin();
}

// ---------------------------------------------------------------------
// 43) الموزّع: بعد أن يقول ستيفن جملته، من يرد؟
// ---------------------------------------------------------------------
function nvDispatch(A) {
  A.done = 1;
  var now = absMin(), to = A.to ? NV[A.to] : null;
  // من أيقظه الكلام يرد بنعاس وانزعاج بدل الجواب
  A.woke.forEach(function (S, i) { if (to && S !== to) return; nvLater(900 + i * 700, function () { nvSay(S, nvLine2(S, S.wokeBy == NV_ST ? "woke" : "wokeFam", { o: NV_ST }), 0); }); });
  var H = A.hb.filter(function (h) { return h.c >= NVD.hear.under && A.woke.indexOf(h.S) < 0; }).sort(function (a, b) { return b.c - a.c; });
  var faint = A.hb.filter(function (h) { return h.c < NVD.hear.under && h.c >= NVD.hear.notice && A.woke.indexOf(h.S) < 0; });
  // من لم يتبين الكلام لكنه سمع اسمه: «هل ناديتني؟»
  faint.forEach(function (h) { var S = h.S; if ((to === S || nvNorm(A.txt).indexOf(nvNorm(S.P.short)) >= 0) && nvCan(S, "cb", 2)) nvLater(1100, function () { nvSay(S, nvLine2(S, "callback", { o: NV_ST }), 1); }); });
  if (A.opt && A.opt.silent) return;
  if (to) {
    var me = H.filter(function (h) { return h.S === to; })[0];
    if (!me) {
      if (A.woke.indexOf(to) >= 0) return;
      var f = faint.filter(function (h) { return h.S === to; })[0];
      if (f && nvCan(to, "far", 1)) nvLater(1000, function () { nvSay(to, nvLine2(to, "r_far"), 1); });
      return;
    }
    nvRespond(to, A, 0);
    // من يسمع الكلام الموجّه لغيره قد يعلّق عليه
    var by = A.opt && A.opt.by;
    if (by) H.forEach(function (h, i) { if (h.S !== to && nvHasLine(by, h.S.P.voice) && nvRnd(h.S, "by") < 0.55) nvLater(2600 + i * 900, function () { nvSay(h.S, nvLine2(h.S, by, { o: NV_ST }), 0); }); });
    if (A.opt && A.opt.pol == "all" && A.opt.byG) H.forEach(function (h, i) { if (h.S !== to && nvHasLine("by_greet", h.S.P.voice) && nvRnd(h.S, "byg") < 0.3) nvLater(2400 + i * 900, function () { nvSay(h.S, nvLine2(h.S, "by_greet"), 0); }); });
    return;
  }
  if (!H.length) return;
  var pol = A.opt ? A.opt.pol : "one";
  if (pol == "all") { var n = 0; H.forEach(function (h) { if (A.only && A.only.indexOf(h.S) < 0) return; nvRespond(h.S, A, n++ * 900); }); return; }
  // سؤال للجميع: يرد صاحب السؤال القائم أولًا، ثم المذكور بالاسم، ثم الأقرب صوتًا
  var best = H.filter(function (h) { return h.S.ask && A.ans && h.S.ask.k == A.ans && now - h.S.ask.t <= NVD.askMin; })[0]
    || H.filter(function (h) { return A.v && A.v.per && A.v.per.w == h.S.name; })[0]
    || (/^(yes|no|idk|ok)$/.test(A.it) ? H.filter(function (h) { return h.S.ask && nvAskOk(h.S, h.S.ask); }).sort(function (a, b) { return b.S.ask.t - a.S.ask.t; })[0] : null)
    || H.filter(function (h) { return nvNorm(A.txt).indexOf(nvNorm(h.S.P.short)) >= 0; })[0]
    || H[0];
  nvRespond(best.S, A, 0);
}
// الرد بعد مهلة طبيعية (يتوقف عن عمله ويلتفت إلى ستيفن)
function nvRespond(S, A, delay) {
  var r = ""; try { r = nvReplyFor(S, A); } catch (er) { try { console.error(er); } catch (e2) {} r = ""; }
  if (!r) return;
  if (typeof r == "string") r = { t: r };
  if (!r.t) return;
  var d = (delay || 0) + Math.min(2600, 700 + String(A.txt || "").length * 25);
  S.e.chatting = true; S.chatT = performance.now() + d + 2600; S.chatG = absMin() + (d + 2600) / 5000;
  if (!S.e.fuBed && !S.e.seat) nvFace(S.e, player);
  nvLater(d, function () {
    if (S.away || S.e.asleep) return;
    nvSay(S, r.t, r.loud || 0); S.lastSaid = r.t; S.toStT = absMin();
    if (r.ask) S.ask = r.ask;
    if (r.after) try { r.after(); } catch (er) {}
  });
}

// ---------------------------------------------------------------------
// 44) فهم ما قيل: أجوبة الأسئلة القائمة أولًا، ثم الاستغراب من التكرار، ثم الرد بحسب الاختيار
// ---------------------------------------------------------------------
var NV_NOREP = { yes: 1, no: 1, idk: 1, ok: 1, cont: 1, ignore: 1, repeat: 1, notUnd: 1, name: 1, salam: 1, wake: 1 };
// تحية بادرت بها الشخصية («صباح الخير») ثم حيّاها ستيفن بأي تحية: هذا جوابها، فلا تعيد التحية من جديد
var NV_GRIT = { hi: 1, gm: 1, ge: 1, welcome: 1, back: 1 };
function nvReplyFor(S, A) {
  var now = absMin(), ask = S.ask;
  if (ask && !nvAskOk(S, ask)) ask = S.ask = null;
  S.heardP = now; S.hN = (S.hN || 0) + 1; nvSocial(S, 1);
  // جواب سؤال الشخصية: زر أخضر (A.ans) أو «نعم/لا/لا أعلم» العامة
  if (ask && (A.ans == ask.k || (!A.ans && /^(yes|no|idk|ok)$/.test(A.it)))) {
    S.ask = null; var f = NV_ASKR[ask.k];
    var val = A.ans ? (A.v && A.v.a) : A.it;
    if (f) return f(S, val, ask, A);
    return nvLine2(S, "r_ok");
  }
  // تبادلا التحية الآن: لا يبادر بـ«صباح الخير» أو «مساء الخير» بعدها كأنه لم يره
  if (NV_GRIT[A.it] || A.it == "salam" || A.it == "how" || A.it == "howmorn") { var tg0 = nvTm(now); if (tg0 < 690) S.day.gmS = 1; else if (tg0 >= 1050) S.day.geS = 1; }
  if (ask && !A.ans && /^(gm|ge|pBack|sBack)$/.test(ask.k) && (NV_GRIT[A.it] || A.it == "salam" || A.it == "how" || A.it == "howmorn")) {
    S.ask = null; if (A.it == "hi") S.odd.hiT = now;
    if (NV_GRIT[A.it]) { var f0 = NV_ASKR[ask.k]; return f0 ? f0(S, "", ask, A) : ""; }
  }
  if (A.ans) return "";   // زر أخضر لسؤال انتهى
  var rp = nvRepCheck(S, A); if (rp != null) return rp;
  var h = NV_R[A.it]; return h ? h(S, A) : "";
}
// التكرار: الجملة نفسها ثلاث مرات خلال دقائق قليلة تثير الاستغراب، ثم القلق، ثم التجاهل
function nvRepCheck(S, A) {
  if (NV_NOREP[A.it]) return null;
  var now = absMin(), O = S.odd, key = A.it + "|" + nvNorm(A.txt);
  O.rep = (O.rep || []).filter(function (q) { return now - q[0] <= NVD.odd.repWin; });
  O.rep.push([now, key]);
  var n = O.rep.filter(function (q) { return q[1] == key; }).length;
  if (n < NVD.odd.repN) return null;
  S.b.puzzle = nvC(S.b.puzzle + 2);
  var ak = { k: "why_repeat", t: now };
  if (n == 3) { nvRelAdd(S, NV_ST, 0, 0, 0, 3, ""); return { t: nvLine2(S, "odd_rep3"), ask: ak }; }
  if (n == 4) { nvRelAdd(S, NV_ST, 0, 0, -1, 5, ""); return { t: nvLine2(S, "odd_rep4"), ask: ak }; }
  if (n == 5) { nvRelAdd(S, NV_ST, 0, 0, -1, 7, "كرر ستيفن الكلام نفسه مرة بعد مرة."); nvMem(S, "anom", "ستيفن يكرر الكلام نفسه مرة بعد مرة، كأنه ليس على طبيعته.", { who: NV_ST, s: 0.6 }); return { t: nvLine2(S, "odd_rep5"), ask: ak }; }
  nvRelAdd(S, NV_ST, 0, 0, 0, 1, ""); return n % 3 == 0 ? "…" : "";
}
// ما قاله آخر مرة (لـ«ماذا قلت؟» و«لم أفهم»)
function nvLastSaid(S) { if (S.lastSaid && absMin() - (S.saidT || -99) < 10) return S.lastSaid; return ""; }

// ---------------------------------------------------------------------
// 45) الردود بحسب الاختيار (كل رد من البنك، والوسوم من حال الشخصية والبيت الحقيقية)
// ---------------------------------------------------------------------
var NV_R = {};
function nvTogether(S) {
  var r = S.seen[NV_ST], now = absMin(), O = S.odd; if (!r) return false;
  if (now - r.t > NVD.odd.hiWin) return false;
  if (S.sees.indexOf(NV_ST) < 0) return true;
  return now - (O.encT || now) >= 3 || (O.prevGap || 999) <= NVD.odd.hiWin;
}
// التحيات
NV_R.hi = function (S) { var now = absMin(), O = S.odd, again = now - (O.hiT || -999) < NVD.odd.hiWin; O.hiT = now;
  if (again) return nvLine2(S, "odd_hiAgain");
  if (nvTogether(S)) { S.b.puzzle = nvC(S.b.puzzle + 1); return nvLine2(S, "odd_hiTogether"); }
  nvSocial(S, 3); return nvLine2(S, "r_hi"); };
NV_R.salam = function (S) { var now = absMin(), O = S.odd, again = now - (O.salT || -999) < 10; O.salT = now; nvSocial(S, 2); return nvLine2(S, again ? "odd_salamAgain" : "r_salam"); };
NV_R.gm = function (S) { var tm = nvTm(absMin()), D = S.day;
  if (tm >= 690 || tm < nvPrayT("fajr") - 40) return nvLine2(S, "odd_gmLate");
  if (D.gmP) return nvLine2(S, "odd_gmAgain");
  D.gmP = 1; nvSocial(S, 3); return nvLine2(S, tm < nvPrayT("rise") ? "r_gmDawn" : "r_gm"); };
NV_R.ge = function (S) { var tm = nvTm(absMin()), D = S.day;
  if (tm >= nvPrayT("fajr") && tm < 720) return nvLine2(S, "odd_geEarly");
  if (D.geP && absMin() - D.geP < 120) return nvLine2(S, "odd_geAgain");
  D.geP = absMin(); nvSocial(S, 3); return nvLine2(S, "r_ge"); };
NV_R.gn = function (S) { var now = absMin(), tm = nvTm(now), O = S.odd;
  if (tm >= 360 && tm < 1140) return nvLine2(S, "odd_gnEarly");
  if (now - (O.gnT || -999) < 40) return nvLine2(S, "odd_gnAgain");
  O.gnT = now; nvSocial(S, 2); return nvLine2(S, "r_gn"); };
NV_R.howmorn = function (S) { return nvLine2(S, nvTm(absMin()) >= 720 ? "odd_howmornPm" : "r_howmorn"); };
NV_R.welcome = function (S) { var b = S.backT; if (b && absMin() - b < 45) { nvSocial(S, 3); nvRelAdd(S, NV_ST, 1, 0, 0, 0, ""); return nvLine2(S, "r_welcome"); } return nvLine2(S, "odd_welcome"); };
NV_R.jumua = function (S) { return nvLine2(S, nvDow(absMin()) == 5 ? "r_jumua" : "odd_jumua"); };
NV_R.bye = function (S) { return nvLine2(S, "r_bye"); };
NV_R.naiman = function (S) { var t = S.day.shT; return nvLine2(S, t && absMin() - t < 45 ? "r_naiman" : "odd_naiman"); };
NV_R.hana = function (S) { return nvLine2(S, nvEating(S) ? "r_hana" : "odd_hana"); };
NV_R.taqab = function (S) {
  if (absMin() - nvLastPray(S) < 30) { nvRelAdd(S, NV_ST, 1, 0, 1, 0, ""); return nvLine2(S, "r_taqab"); }
  if (nvPrayDue(S)) S.reminded = absMin();
  return nvLine2(S, "odd_taqab", { p: (nvPrayNow(absMin()) || {}).k }); };
NV_R.thanks = function (S) { return nvLine2(S, absMin() - (S.didP || -999) < 20 ? "r_thanks" : "odd_thanks"); };
// الأدب والمشاعر
NV_R.sorry = function (S) { var R = nvRel(S, NV_ST); if (R.a > 15) { R.a = nvC(R.a - 15); nvRelAdd(S, NV_ST, 2, 1, 0, 0, "اعتذر مني ستيفن."); return nvLine2(S, "r_sorryForgive"); } return nvLine2(S, "r_sorryNone"); };
NV_R.love = function (S) { var R = nvRel(S, NV_ST); if (R.a > 60) return nvLine2(S, "r_loveAnnoy"); S.b.mood = nvC(S.b.mood + 5); nvRelAdd(S, NV_ST, 3, 1, 1, -5, "قال لي ستيفن إنه يحبني."); return nvLine2(S, "r_love"); };
NV_R.hate = function (S) { var R = nvRel(S, NV_ST); S.b.mood = nvC(S.b.mood - 8); nvRelAdd(S, NV_ST, -4, -2, -3, S.P.voice == "karim" ? 18 : 14, "قال لي ستيفن إنه يكرهني."); return nvLine2(S, R.a > 60 ? "r_hateAnnoy" : "r_hate"); };
NV_R.proud = function (S) { S.b.mood = nvC(S.b.mood + 4); nvRelAdd(S, NV_ST, 2, 0, 1, -2, ""); return nvLine2(S, "r_proud"); };
NV_R.miss = function (S) { var r = S.seen[NV_ST], gap = r ? absMin() - (S.odd.encT || r.t) : 999; if ((S.odd.prevGap || 0) > 300 || (S.backT && absMin() - S.backT < 60)) { nvRelAdd(S, NV_ST, 2, 0, 0, -2, ""); return nvLine2(S, "r_miss"); } return nvLine2(S, "odd_miss"); };
NV_R.great = function (S) { S.b.mood = nvC(S.b.mood + 3); nvRelAdd(S, NV_ST, 1, 0, 0, -1, ""); return nvLine2(S, "r_great"); };
NV_R.compl = function (S) { var top = nvWornL(S).filter(function (z) { var k = nvClKind(z); return /thobe|dress|shirt|blouse|tee|sweater|cardigan|abaya|jacket|coat|pinafore/.test(k); }).sort(function (a, b) { return (NV_LAYER[nvClKind(b)] || 0) - (NV_LAYER[nvClKind(a)] || 0); })[0];
  S.b.mood = nvC(S.b.mood + 3); return nvLine2(S, "r_compl", { x: top ? nvBaseName(top) : "هذا" }); };
NV_R.imsad = function (S) { nvRelAdd(S, NV_ST, 1, 1, 0, 0, ""); S.b.stress = nvC(S.b.stress + 3); return { t: nvLine2(S, "r_imsad"), ask: { k: "sadWhy", t: absMin() } }; };
NV_R.imhappy = function (S) { S.b.mood = nvC(S.b.mood + 3); return nvLine2(S, "r_imhappy"); };
NV_R.imtired = function (S) { return nvLine2(S, "r_imtired"); };
NV_R.imbored = function (S) { var r = nvLine2(S, "r_imbored"); if (S.P.voice == "nadine" && nvRnd(S, "bored") < 0.6) return { t: r, after: function () { nvLater(2600, function () { nvRiddleAsk(S); }); } }; return r; };
NV_R.imsick = function (S) { if (S.P.voice == "layla") nvMem(S, "event", "قال لي ستيفن إنه مريض.", { who: NV_ST, s: 0.5 }); return nvLine2(S, "r_imsick"); };
NV_R.worry = function (S) { nvRelAdd(S, NV_ST, 1, 2, 0, 0, ""); return nvLine2(S, "r_worry"); };
NV_R.imcold = function (S) { var W = fuWarmth(), T = tempOut(), tg = (W < 8 ? "light " : "") + (T < 12 || nvWxCache().cold ? "cold " : "") + (T > 26 ? "hot" : ""); return nvLine2(S, "r_cold", { tg: tg }); };
NV_R.imhot = function (S) { var W = fuWarmth(), T = tempOut(), tg = (W > 14 ? "heavy " : "") + (T > 26 || nvWxCache().hot ? "hot " : "") + (T < 12 ? "cold" : ""); return nvLine2(S, "r_hot", { tg: tg }); };
NV_R.thirsty = function (S) { return nvLine2(S, "r_thirsty", { tg: "water" }); };
// الأسئلة
NV_R.how = function (S) { var B = S.b; return nvLine2(S, "r_how", { tg: B.pain > 30 || B.bt > 37.6 ? "sick" : "" }); };
NV_R.howday = function (S) {
  var tm = nvTm(absMin()); if (tm < 600) return nvLine2(S, "r_howdayEarly");
  var base = nvLine2(S, "r_howday"), L = nvToday(S, { act: 1, event: 1, anom: 1 }).filter(function (m) { return !/^(بدأتُ يومي|استيقظتُ على المنبه|قلتُ)/.test(m.x); });
  L = L.slice().sort(function (a, b) { return (b.s || 0) - (a.s || 0); }).slice(0, 6).sort(function (a, b) { return a.t - b.t; }).map(function (m) { return m.x; });
  nvSocial(S, 3); nvRelAdd(S, NV_ST, 1, 0, 0, 0, "");
  S.story = L.slice(2); S.storyT = absMin(); S.storyN = 2;
  var t = base + (L.length ? " " + L.slice(0, 2).join(" ") + (S.story.length ? " …" : "") : "");
  if (nvRnd(S, "hdask") < 0.45) return { t: t, after: function () { nvLater(2600 + Math.min(2000, t.length * 20), function () { nvSay(S, nvLine2(S, "r_howdayAsk"), 0); S.ask = { k: "howday", t: absMin() }; }); } };
  return t;
};
NV_R.doing = function (S) { return nvDoingTell(S); };
NV_R.what = function (S) { return nvWhat(S); };
NV_R.think = function (S) { return nvLine2(S, "r_think"); };
NV_R.slept = function (S) {
  var T = nvToday(S, { event: 1, anom: 1, act: 1 }), tg = "";
  if (S.P.voice == "nadine" && T.some(function (m) { return /في الظلام/.test(m.x); })) tg = "y_dark";
  else if (S.P.voice == "amir" && T.some(function (m) { return /المنبه/.test(m.x) && /الليل|أزعج|رن/.test(m.x); })) tg = "y_alarm";
  else if (S.fajrUp && absMin() - S.fajrUp < 900 && S.P.voice != "amir") tg = "y_fajr";
  else tg = S.b.sleep > 60 && !(S.wokeT && absMin() - S.wokeT < 600) ? "y_good" : "y_bad";
  var t = nvLine2(S, "r_slept", { tg: tg });
  if (nvRnd(S, "slask") < 0.4) return { t: t, after: function () { nvLater(2400, function () { nvSay(S, nvLine2(S, "r_sleptAsk"), 0); S.ask = { k: "slept", t: absMin() }; }); } };
  return t;
};
NV_R.hungryQ = function (S) { var m = nvNextMeal(), soon = m && m.at - nvTm(absMin()) < 45 && m.at - nvTm(absMin()) > -20 && !(S.day.ate && S.day.ate[m.k]); return nvLine2(S, "r_hungryQ", { tg: soon ? "y_meal" : S.b.hunger < 40 ? "y_yes" : "y_no", m: m ? m.k : "" }); };
NV_R.tiredQ = function (S) { var B = S.b; return nvLine2(S, "r_tiredQ", { tg: B.sleep < 25 ? "y_sleepy" : B.energy < 35 || B.sleep < 40 ? "y_yes" : "y_no" }); };
NV_R.work = function (S) { var v = S.P.voice, D = S.day, tg = "";
  if (v == "karim") tg = nvJobId(S) == "cart" ? "y_now" : D.earn ? "y_sold" : nvTm(absMin()) > 1080 ? "y_nocart" : "";
  if (v == "layla" && D.done.wash) tg = "y_wash";
  return nvLine2(S, "r_work", { tg: tg, x: D.earn ? Math.round(D.earn / 100) : "" }); };
NV_R.hw = function (S) { var v = S.P.voice, tm = nvTm(absMin()), tg = "", sj = "";
  if (v == "amir") { var K = Object.keys(S.P.subj); sj = S.P.subj[K[Math.floor(nvRoll("hw|" + S.day.d) * K.length) % K.length]]; tg = nvToday(S, { act: 1 }).some(function (m) { return /^درستُ/.test(m.x); }) ? "y_done" : tm < 1110 ? "y_eve" : "y_now"; }
  if (v == "nadine") tg = S.day.done.hw ? "y_done" : nvJobId(S) == "hw" ? "y_now" : "y_later";
  return nvLine2(S, "r_hw", { tg: tg, x: sj }); };
NV_R.plans = function (S) { var L = nvPlanPhr(S, absMin(), nvD0(absMin()) + 1440, 3); return nvLine2(S, "r_plans", { tg: L.length ? "" : "y_none", x: L.join("، ثم ") }); };
NV_R.tomorrow = function (S) { var d1 = nvD0(absMin()) + 1440, L = nvPlanPhr(S, d1 + 300, d1 + 1440, 3, nvMakePlan(S, d1)); return nvLine2(S, "r_tomorrow", { x: L.length ? L.join("، ثم ") : "يوم عادي" }); };
NV_R.like = function (S) { return nvLine2(S, "r_like"); };
NV_R.dislike = function (S) { return nvLine2(S, "r_dislike"); };
NV_R.friend = function (S) { return nvLine2(S, "r_friend"); };
NV_R.wish = function (S) { return nvLine2(S, "r_wish"); };
NV_R.rel = function (S, A) { return nvRelTell(S, A.v && A.v.per && A.v.per.w); };
NV_R.odd = function (S) { return nvFrozenTalk(S, null); };
// العائلة
NV_R.where = function (S, A) { var w = A.v && A.v.per && A.v.per.w; return nvWhereTell(S, w); };
NV_R.whoHome = function (S) {
  var now = absMin(), L = [];
  Object.keys(NV).forEach(function (n) { var O = NV[n]; if (O === S) return; var r = S.seen[n]; if (!O.away && nvHomeE(O.e) && ((r && now - r.t < 90) || nvClarity(O.e, S.e, 0) > 0.05)) L.push(nvRef(S, n)); });
  if (player && nvHomeE(player)) L.push("أنت");
  L.push("أنا");
  return nvLine2(S, "r_whoHome", { tg: L.length <= 2 ? "y_none" : "", x: L.join("، و") });
};
NV_R.whenBack = function (S, A) {
  var w = A.v && A.v.per && A.v.per.w, O = NV[w]; if (!w) return "";
  if (w == S.name) return nvLine2(S, "rel_self");
  var c = { o: w, tg: "y_unk" };
  if (O) {
    if (nvHomeE(O.e) && !O.away) c.tg = "y_home";
    else if (O.backAt) { c.tg = "y_known"; c.x = nvTimeWords(O.backAt); }
    else if (O.job && O.job.id == "cart") { var bk = nvBlockAt(O, absMin(), 1); if (bk) { c.tg = "y_known"; c.x = nvTimeWords(bk.b); } }
  } else if (w == NV_ST) c.tg = "y_home";
  return nvLine2(S, "r_whenBack", c);
};
NV_R.name = function (S) { nvSocial(S, 1); return nvLine2(S, "r_name"); };
// الطعام والبيت
NV_R.menu = function (S) {
  var M = NV_MEAL, tm = nvTm(absMin()), v = S.P.voice, c = {};
  if (M && M.st == "prep") { c.tg = "y_cooking"; c.d = M.n || NV_MEALN[M.k]; }
  else if (M && M.st == "ready" && absMin() - M.ready < 50) { c.tg = "y_ready"; c.d = M.n || NV_MEALN[M.k]; }
  else if (nvDow(absMin()) == 5 && tm >= 840 && tm < 1230) c.tg = "y_fri";
  else if (v == "layla") { if (tm < 480) c.tg = "y_bf"; else { var r = null; try { r = nvRecPick(S, nvD0(absMin())); } catch (er) {} if (r) { c.tg = "y_plan"; c.d = r.n; } else c.tg = "y_none"; } }
  else c.tg = "y_ask";
  return nvLine2(S, "r_menu", c);
};
NV_R.whenMeal = function (S) { var m = nvNextMeal(), M = NV_MEAL, c = { m: m.k };
  if (M && M.k == m.k && M.st == "ready" && absMin() - M.ready < 50) c.tg = "y_now";
  else if (S.day.ate && S.day.ate[m.k]) c.tg = "y_done";
  else if (m.k == "dinner" && nvDow(absMin()) == 5) c.tg = "y_fri";
  else { c.tg = "y_soon"; c.x = nvTimeWords(nvD0(absMin()) + m.at); }
  return nvLine2(S, "r_whenMeal", c); };
NV_R.imhungry = function (S) {
  var M = NV_MEAL, m = nvNextMeal(), tm = nvTm(absMin()), c = {};
  if (M && M.st == "ready" && absMin() - M.ready < 50) c.tg = "y_ready";
  else if (M && M.st == "prep") { c.tg = "y_prep"; c.d = M.n || NV_MEALN[M.k]; }
  else if (m && m.at - tm > 0 && m.at - tm < 50) { c.tg = "y_soon"; c.m = m.k; c.x = nvTimeWords(nvD0(absMin()) + m.at); }
  else { var L = nvFridgeEats(); if (L.length) { c.tg = "y_fridge"; c.x = L.join(" و"); } else c.tg = "y_empty"; }
  if (S.P.voice == "layla") nvMem(S, "told", "قال لي ستيفن إنه جائع.", { who: NV_ST, s: 0.3 });
  return nvLine2(S, "r_imhungry", c);
};
NV_R.yummy = function (S) { var M = NV_MEAL, now = absMin(); if (M && ((M.st == "ready" && now - M.ready < 60) || nvEating(S))) { if (M.by == S.name) { S.b.mood = nvC(S.b.mood + 5); nvRelAdd(S, NV_ST, 2, 0, 1, -2, "مدح ستيفن طبخي."); } return nvLine2(S, "r_yummy", { o: M.by || "" }); } return nvLine2(S, "odd_yummy"); };
NV_R.helpCook = function (S) { var j = nvJobId(S), ck = /^(cook|bfprep|dinprep|tea)$/.test(j); if (ck) { nvRelAdd(S, NV_ST, 2, 1, 1, -1, ""); S.helpP = absMin(); nvMem(S, "told", "عرض ستيفن أن يساعدني في الطبخ.", { who: NV_ST, s: 0.35 }); } return nvLine2(S, "r_helpCook", { tg: ck ? "y_cooking" : "" }); };
NV_R.missing = function (S) { var id = nvListId(); if (!id) return nvLine2(S, "r_missing", { tg: "y_nolist" }); var L = nvListL(id).filter(function (q) { return !q.done; }).slice(0, 5).map(function (q) { return q.n; }); return nvLine2(S, "r_missing", { tg: L.length ? "" : "y_none", x: L.join("، ") }); };
NV_R.goShop = function (S) { var L = nvListL().filter(function (q) { return !q.done; }).slice(0, 4).map(function (q) { return q.n; }); nvMem(S, "told", "قال ستيفن إنه ذاهب إلى سلة الجيران.", { who: NV_ST, s: 0.3 }); return nvLine2(S, "r_goShop", { tg: L.length ? "y_list" : "", x: L.join("، ") }); };
NV_R.tea = function (S) {
  var fresh = NV_TEA && absMin() - NV_TEA.t < 60, v = S.P.voice;
  if (!fresh && (v == "karim" || (v == "layla" && nvTm(absMin()) >= 1080)) && !nvBusy(S) && !S.away && nvHomeE(S.e)) { S.didP = absMin(); nvQueue(S, nvJobTea(S)); }
  return nvLine2(S, "r_tea", { tg: fresh ? "y_tea" : "" });
};
NV_R.lightOff = function (S) { return nvLightReq(S, 0); };
NV_R.lightOn = function (S) { return nvLightReq(S, 1); };
NV_R.tvQ = function (S) {
  var dead = !nvTvOK(), v = S.P.voice;
  if (dead) return nvLine2(S, "r_tvQ", { tg: "y_dead" });
  if (nvBusy(S)) return nvLine2(S, "r_tvQ", { tg: "y_busy" });
  if ((v == "karim" || v == "nadine") && nvHomeE(S.e)) nvQueue(S, nvJobTV(S, v == "karim" ? 6 : 11, 20));
  return nvLine2(S, "r_tvQ");
};
// الطقس والوقت
NV_R.wx = function (S) { return nvLine2(S, "r_wx"); };
NV_R.itsCold = function (S) { var T = tempOut(); return nvLine2(S, "r_itsCold", { tg: T < 14 || nvWxCache().cold ? "y_agree" : "y_disagree" }); };
NV_R.itsHot = function (S) { var T = tempOut(); return nvLine2(S, "r_itsHot", { tg: T > 27 || nvWxCache().hot ? "y_agree" : "y_disagree" }); };
NV_R.itsRain = function (S) { return nvLine2(S, "r_itsRain", { tg: nvWxCache().rain ? "y_agree" : "y_disagree" }); };
NV_R.time = function (S) { return nvLine2(S, "r_time"); };
NV_R.day = function (S) { return nvLine2(S, "r_day"); };
NV_R.season = function (S) { S.b.puzzle = nvC(S.b.puzzle + 1); return nvLine2(S, "r_season"); };
// الصلاة
NV_R.prayed = function (S) {
  var now = absMin(), P = nvPrayNow(now), N = nvNextPrayer(now), c = {};
  if (P) { c.p = P.k; var v = S.day.pr[P.k]; c.tg = v > 0 ? "y_yes" : v < 0 ? (S.P.voice == "amir" || S.P.voice == "nadine" ? "y_skip" : "y_no") : "y_no"; }
  else { var L = nvLastPrayK(now); if (L && S.day.pr[L] > 0) { c.p = L; c.tg = "y_yes"; } else { c.p = N.k; c.x = nvTimeWords(N.a); c.tg = "y_none"; } }
  return nvLine2(S, "r_prayed", c);
};
NV_R.nextPrayer = function (S) { var now = absMin(), P = nvPrayNow(now); if (P && !(S.day.pr[P.k] > 0)) return nvLine2(S, "r_nextPrayer", { tg: "y_now", p: P.k }); var N = nvNextPrayer(now); return nvLine2(S, "r_nextPrayer", { p: N.k, x: nvTimeWords(N.a) }); };
NV_R.letsPray = function (S) {
  var now = absMin(), P = nvPrayNow(now);
  if (!P) { var N = nvNextPrayer(now); return nvLine2(S, "r_letsPray", { tg: "y_none", p: N.k, x: nvTimeWords(N.a) }); }
  if (S.day.pr[P.k] > 0) return nvLine2(S, "r_letsPray", { tg: "y_done", p: P.k });
  S.b.mood = nvC(S.b.mood + 4); nvRelAdd(S, NV_ST, 3, 1, 2, -3, "طلب مني ستيفن أن نصلي معًا.");
  if (!S.praying && !nvBusy(S)) { var J = nvPrayJob(S, nvBlockAt(S, now), true); if (J) { nvAbort(S); S.job = J; } }
  return nvLine2(S, "r_letsPray", { tg: "y_ok", p: P.k });
};
NV_R.iPrayed = function (S) { var t = S.sawPP && absMin() - S.sawPP < 40; if (t) nvRelAdd(S, NV_ST, 2, 1, 2, 0, ""); else if (S.P.voice == "layla") S.b.mood = nvC(S.b.mood + 3); return nvLine2(S, "r_iPrayed", { tg: t ? "y_true" : "" }); };
NV_R.dua = function (S) { nvRelAdd(S, NV_ST, 1, 0, 0, 0, ""); return nvLine2(S, "r_dua"); };
NV_R.quran = function (S) { S.b.faith = nvC(S.b.faith + 3); return nvLine2(S, "r_quran"); };
NV_R.wudu = function (S) { S.story = NV_WUDU.slice(1); S.storyT = absMin(); S.storyN = 1; nvRelAdd(S, NV_ST, 1, 0, 1, 0, ""); return nvLine2(S, "r_wudu") + " " + NV_WUDU[0] + " …"; };
// الأوامر والطلبات (تُنفذ بالأثاث والمشي الحقيقيين)
NV_R.follow = function (S) { return nvDoFollow(S); };
NV_R.stop = function (S) { return nvDoStop(S); };
NV_R.wait = function (S) { return nvDoStop(S); };
NV_R.sit = function (S) { return nvDoSit(S); };
NV_R.lie = function (S) { return nvDoLie(S); };
NV_R.out = function (S) { return nvDoOut(S); };
NV_R.come = function (S) { return nvDoCome(S); };
NV_R.goRoom = function (S) { return nvDoGoRoom(S); };
NV_R.leaveMe = function (S) { var r = nvLine2(S, "r_leaveMe"); nvRelAdd(S, NV_ST, 0, 0, 0, 2, ""); if (S.P.voice == "layla") S.b.stress = nvC(S.b.stress + 4); if (nvInRoom(S.e, hmRoomK(player)) && !nvBusy(S)) nvDoOut(S, 1); return r; };
NV_R.wake = function (S) { return nvLine2(S, "r_wakeUp", { tg: "y_awake" }); };
NV_R.teachMe = function (S) { if (S.P.voice == "amir") { if (nvBusy(S)) return nvLine2(S, "r_teachMe", { tg: "y_busy" }); return { t: nvLine2(S, "teachSubjQ"), ask: { k: "teachSubj", t: absMin() } }; } return nvLine2(S, "r_teachMe"); };
// الأغراض
NV_R.give = function (S, A) { return nvTakeGift(S, A.v && A.v.hand && A.v.hand.h); };
NV_R.askItem = function (S, A) { return nvAskItem(S, A.v && A.v.item); };
// المواعيد والخروج
NV_R.go = function (S, A) { return nvGoTogether(S, A.v.pl, A.v.tm); };
NV_R.going = function (S, A) { return nvGoingTell(S, A.v.pl); };
NV_R.invite = function (S, A) { var bk = nvBlockAt(S, A.v.tm.a, 1); nvMem(S, "told", "دعاني ستيفن إلى «منزله» عند " + A.v.tm.lbl + "، مع أننا نعيش في البيت نفسه.", { who: NV_ST, s: 0.4 }); S.b.mood = nvC(S.b.mood + 2); return nvLine2(S, "r_invite", { tg: bk && bk.away ? "y_away" : "", x: A.v.tm.lbl }); };
NV_R.friday = function (S) { nvMem(S, "told", "سألني ستيفن إن كنتُ سآتي إلى عشاء الجمعة في دار الجيران.", { who: NV_ST, s: 0.35 }); return nvLine2(S, "r_friday"); };
NV_R.match = function (S) { nvMem(S, "told", "دعاني ستيفن إلى مباراة في ملعب الحصى في الصيف.", { who: NV_ST, s: 0.35 }); return nvLine2(S, "r_match"); };
// المزاح واللعب
NV_R.joke = function (S) { S.b.mood = nvC(S.b.mood + 2); return nvLine2(S, "r_joke"); };
NV_R.story = function (S) { nvSocial(S, 3); var t = nvLine2(S, "r_story"); return { t: t, after: function () { if (nvRnd(S, "smore") < 0.4) nvLater(3200 + t.length * 18, function () { nvSay(S, nvLine2(S, "r_storyMore"), 0); S.ask = { k: "storyOffer", t: absMin() }; }); } }; };
NV_R.riddle = function (S) { return nvRiddleQ(S); };
NV_R.drawMe = function (S) {
  if (S.P.voice != "nadine") return nvLine2(S, "r_drawMe");
  if (nvBusy(S)) return nvLine2(S, "r_drawMe", { tg: "y_busy" });
  var pens = nvAllIn("ndDesk", function (z) { return fuIK(z) == "pen" && /nd_pen/.test(z); }).length;
  if (!pens) return nvLine2(S, "r_drawMe", { tg: "y_noPens" });
  S.drawP = 1; nvQueue(S, nvJobDraw(S, 20, nvRnd(S, "drfr") < 0.5)); nvRelAdd(S, NV_ST, 2, 0, 0, -1, "طلب مني ستيفن أن أرسمه.");
  return nvLine2(S, "r_drawMe", { tg: "y_ok" });
};
NV_R.tease = function (S) { var R = nvRel(S, NV_ST); nvRelAdd(S, NV_ST, R.c > 60 ? 1 : 0, 0, 0, R.c > 60 ? 0 : 3, ""); return nvLine2(S, "r_tease"); };
NV_R.play = function (S) { if (S.P.voice == "nadine") return { t: nvLine2(S, "r_play"), after: function () { nvLater(2200, function () { nvRiddleAsk(S); }); } }; return nvLine2(S, "r_play"); };
// في الحوار
NV_R.yes = NV_R.no = function (S) { return nvLine2(S, "r_yesno", { tg: "y_noask" }); };
NV_R.idk = function (S) { return nvLine2(S, "r_idk"); };
NV_R.ok = function (S) { return nvLine2(S, "r_ok"); };
NV_R.cont = function (S) { return nvCont(S); };
NV_R.repeat = function (S) { var x = nvLastSaid(S); return nvLine2(S, "r_repeat", { tg: x ? "y_some" : "y_none", x: x }); };
NV_R.notUnd = function (S) { var x = nvLastSaid(S); return nvLine2(S, "r_notUnd", { tg: x ? "y_some" : "y_none", x: x }); };

// ---------------------------------------------------------------------
// 46) أجوبة أسئلة الشخصيات (الأزرار الخضراء)
// ---------------------------------------------------------------------
var NV_ASKR = {
  meal: function (S, a) { if (a == "come") { NV_PMEAL = NV_PMEAL || { k: NV_MEAL ? NV_MEAL.k : "", t: absMin() }; NV_PMEAL.yes = absMin(); return nvLine2(S, "r_mealCome"); } nvRelAdd(S, NV_ST, 0, 0, 0, 1, ""); return nvLine2(S, "r_mealNo"); },
  jama: function (S, a) { if (a == "yes") { if (NV_JAMA && NV_JAMA.pl) NV_JAMA.pl.yes = absMin(); nvRelAdd(S, NV_ST, 2, 0, 1, 0, ""); return nvLine2(S, "r_jamaYes"); } if (a == "done") return nvLine2(S, "r_jamaDone"); if (S.P.voice == "layla") S.b.stress = nvC(S.b.stress + 3); return nvLine2(S, "r_jamaNo"); },
  mat: function (S, a, ask) { if (a == "give") { var h = ["R", "L"].filter(function (k) { var it = PS.hands[k]; return it && (it.id == ask.id || fuStk(it.id).indexOf(ask.id) >= 0); })[0]; if (h && nvNear(S, NVD.handR)) { PS.hands[h] = null; plHudT = 0; nvPut(ask.id, NV_CTK[S.P.voice].c, 0); return nvLine2(S, "r_matGive"); } } nvRelAdd(S, NV_ST, 0, 0, 0, 3, ""); return nvLine2(S, "r_matNo"); },
  light: function (S, a) { if (a == "yes") return nvLine2(S, "r_lightAskYes"); nvRelAdd(S, NV_ST, 0, 0, 0, 3, ""); return nvLine2(S, "r_lightAskNo"); },
  puzzle: function (S, a) { if (a == "yes") { S.b.puzzle = nvC(S.b.puzzle + 4); nvRelAdd(S, NV_ST, 2, 3, 0, 0, "أخبرني ستيفن أنه لاحظ الغرابة نفسها."); return nvLine2(S, "r_puzzleYes"); } return nvLine2(S, "r_puzzleNo"); },
  teach: function (S, a, ask) { if (a == "yes") { nvRelAdd(S, NV_ST, 2, 1, 0, 0, ""); S.b.mood = nvC(S.b.mood + 3); return nvTeach(S, ask.s); } return nvLine2(S, "r_teachNo"); },
  teachSubj: function (S, a) { if (a && S.P.subj[a]) return nvTeach(S, a); return nvLine2(S, "r_teachNo"); },
  slept: function (S, a) { nvSocial(S, 6); return nvLine2(S, "r_sleptAns", { tg: a == "no" ? "y_no" : a == "idk" ? "y_idk" : "y_yes" }); },
  howday: function (S, a) { nvSocial(S, 8); nvRelAdd(S, NV_ST, 1, 0, 0, 0, ""); return nvLine2(S, "r_howdayAns", { tg: a == "no" ? "y_no" : a == "idk" ? "y_idk" : "y_yes" }); },
  why_repeat: function (S, a) { if (a == "sorry") nvRelAdd(S, NV_ST, 0, 0, 0, -4, ""); return nvLine2(S, a == "check" ? "r_whyRep_check" : a == "joke" ? "r_whyRep_joke" : "r_whyRep_sorry"); },
  why_follow: function (S, a) { S.odd.fol = 0; if (a == "talk") nvSocial(S, 4); if (a == "sorry") nvRelAdd(S, NV_ST, 0, 0, 0, -3, ""); return nvLine2(S, "r_whyFol_" + (/^(talk|none|bored|sorry)$/.test(a) ? a : "none")); },
  why_bath: function (S, a) { if (a == "sorry") nvRelAdd(S, NV_ST, 0, 0, 0, -4, ""); return nvLine2(S, "r_whyBath_" + (/^(sorry|unlocked|urgent)$/.test(a) ? a : "sorry")); },
  wherewas: function (S, a) { if (a == "sorry") nvRelAdd(S, NV_ST, 1, 0, 0, -4, ""); if (a == "secret") { nvRelAdd(S, NV_ST, 0, -3, 0, 2, "رفض ستيفن أن يقول أين كان."); if (S.P.voice == "layla") S.b.stress = nvC(S.b.stress + 6); } return nvLine2(S, "r_whereWas_" + (/^(friend|walk|secret|sorry)$/.test(a) ? a : "sorry")); },
  riddle: function (S, a, ask) { var R = NV_RIDDLES[ask.i] || NV_RIDDLES[0]; if (a == R[1]) { S.b.mood = nvC(S.b.mood + 3); nvRelAdd(S, NV_ST, 1, 0, 1, 0, ""); return nvLine2(S, "r_riddleOk"); } S.b.mood = nvC(S.b.mood + 2); return nvLine2(S, "r_riddleNo", { x: R[1] }); },
  storyOffer: function (S, a) { if (a == "yes") return (nvLine2(S, "r_storyYes") + " " + nvLine2(S, "r_story")).trim(); return nvLine2(S, "r_storyNo"); },
  drawGift: function (S, a, ask) { if (a == "yes") { S.b.mood = nvC(S.b.mood + 6); nvRelAdd(S, NV_ST, 2, 0, 0, -2, "أعجب ستيفن برسمتي."); return nvLine2(S, "r_drawYes"); } return nvLine2(S, "r_drawWhat", { x: ask.x || "زهرة" }); },
  prayAsk: function (S, a, ask) { if (a == "yes") { var saw = S.sawPP && absMin() - S.sawPP < 90; S.b.stress = nvC(S.b.stress - 3); return nvLine2(S, "r_prayAskYes", { tg: saw ? "y_saw" : "" }); } if (a == "now") { nvRelAdd(S, NV_ST, 1, 0, 1, 0, ""); return nvLine2(S, "r_prayAskNow"); } S.b.stress = nvC(S.b.stress + 4); nvMem(S, "told", "قال لي ستيفن إنه لم يصلِّ " + (NV_PRN[ask.p] || "") + " بعد.", { who: NV_ST, s: 0.45 }); return nvLine2(S, "r_prayAskNo"); },
  tea: function (S, a) { if (a == "yes") { if (!nvBusy(S)) nvQueue(S, nvJobTea(S)); S.didP = absMin(); return nvLine2(S, "r_teaYes"); } return nvLine2(S, "r_teaNo"); },
  care: function (S, a) { return nvLine2(S, a == "fine" ? "r_careFine" : "r_careOk"); },
  gm: function (S) { nvSocial(S, 2); return nvLine2(S, "r_gmBack"); },
  ge: function (S) { nvSocial(S, 2); return nvLine2(S, "r_geBack"); },
  pBack: function (S) { return nvLine2(S, "r_salamBack"); },
  sBack: function (S, a) { nvSocial(S, 2); return nvLine2(S, a == "hamd" ? "r_hamdBack" : "r_salamBack"); },
  leaving: function (S) { return nvLine2(S, "r_amanBack"); },
  sadWhy: function (S, a) { nvRelAdd(S, NV_ST, 1, 2, 0, 0, ""); return nvLine2(S, "r_sadWhy", { tg: a == "lonely" ? "y_lonely" : a == "bad" ? "y_bad" : "y_ok" }); }
};
// ستيفن تجاهل سؤالًا (زر «تجاهل» أو ابتعد دون جواب): كريم يتضايق أكثر (يكره أن يتجاهله أولاده)
function nvIgnore(S, quiet) {
  var k = S.P.voice == "karim";
  S.ask = null; nvRelAdd(S, NV_ST, -1, 0, 0, k ? 6 : 3, "تجاهلني ستيفن حين سألته.");
  if (k) S.b.mood = nvC(S.b.mood - 3);
  if (!quiet && nvNearP(S) && nvCan(S, "ign", 5)) nvLater(1500, function () { nvSay(S, nvLine2(S, "ign_ask"), 0); });
}

// ---------------------------------------------------------------------
// 47) أدوات الأجوبة: كل جواب من حال الشخصية والبيت الحقيقية (الذاكرة، الجدول، الثلاجة، الأنوار، الأوقات)
// ---------------------------------------------------------------------
function nvBusy(S) { var J = S.job; return !!(J && (J.sticky || J.urgent)); }
function nvNear(S, r) { var e = S.e; return bAt(e.x, e.y) === bAt(player.x, player.y) && (e.floor || 0) == (player.floor || 0) && Math.hypot(e.x - player.x, e.y - player.y) <= r; }
function nvToday(S, kinds) { var d0 = nvD0(absMin()), seen = {}; return S.mem.filter(function (m) { if (m.t < d0 || !kinds[m.k] || seen[m.x]) return false; seen[m.x] = 1; return true; }); }
function nvRef(S, w) { return (S.P.ref && S.P.ref[w]) || nvKin(S, w); }
// أين فلان؟ يجيب بما رآه هو، أو بما يعرفه من روتين أهل البيت
function nvWhereTell(S, w) {
  if (!w) return "";
  var c = { o: w }, now = absMin(), O = NV[w], r = S.seen[w];
  if (w == S.name) c.tg = "y_self";
  else if (w == NV_ST) c.tg = "y_st";
  else if (O) {
    var j = nvJobId(O);
    if (O.away) c.tg = O.awayK == "uni" ? "y_uni" : O.awayK == "school" ? "y_school" : "y_out";
    else if (!nvHomeE(O.e)) { c.tg = j == "cart" ? "y_cart" : j == "shop" ? "y_shop" : j == "nei" ? "y_nei" : "y_out"; if (c.tg == "y_out" && r && now - r.t < 30) { c.tg = "y_see"; c.pl = r.pl; } }
    else if (O.e.asleep && r && now - r.t < 300) c.tg = "y_sleep";
    else if (nvInRoom(O.e, "gbath") && (NV_BATH == w || (r && now - r.t < 10))) c.tg = "y_bath";
    else if (r && now - r.t < 8) { c.tg = "y_see"; c.pl = r.pl; }
    else if (r && now - r.t < 180) { c.tg = "y_seen"; c.pl = r.pl; c.x = nvDur(now - r.t); }
    else c.tg = "y_unk";
  } else if (r && now - r.t < 180) { c.tg = "y_seen"; c.pl = r.pl; c.x = nvDur(Math.max(1, now - r.t)); }
  else c.tg = "y_unk";
  return nvLine2(S, "r_where", c);
}
// العلاقة بشخص: من أرقام الشخصية نفسها (قرب، ثقة، انزعاج) وما في ذاكرتها
function nvRelTell(S, w) {
  if (!w) return "";
  if (w == S.name) return nvLine2(S, "rel_self");
  if (!S.rel[w]) return nvLine2(S, "rel_unk", { o: w });
  var r = S.rel[w], c = { o: w }, P = [];
  P.push(nvLine2(S, r.c > 75 ? "rel_close" : r.c > 55 ? "rel_good" : r.c > 35 ? "rel_mid" : "rel_far", c));
  if (r.t < 45) P.push(nvLine2(S, "rel_noTrust", c));
  if (r.a > 30) P.push(nvLine2(S, "rel_annoy", c));
  var an = nvRecall(S, function (m) { return m.k == "anom" && m.w == w; }, 1)[0];
  if (an) P.push(an.x + " وهذا يقلقني.");
  var k = nvRef(S, w);
  return (/^(أبي|أمي|أمك|أبوك)$/.test(k) ? k + "؟ " : "") + P.filter(function (q) { return q; }).join(" ");
}
// الناس الذين لا يتحركون في الحي (الغرابة): من الذاكرة فقط
function nvFrozenTalk(S, who) {
  var a = who ? nvRecall(S, function (m) { return m.k == "anom" && m.w == who; }, 1) : [];
  a = a.concat(nvRecall(S, function (m) { return m.k == "anom" && a.indexOf(m) < 0 && (!who || !m.w) && !NV[m.w] && m.w != NV_ST; }, who ? 1 : 2));
  S.b.puzzle = nvC(S.b.puzzle + 3);
  if (!a.length) return nvLine2(S, "r_oddNone");
  nvRelAdd(S, NV_ST, 1, 2, 0, 0, "");
  return nvLine2(S, "r_oddSome", { x: a.map(function (m) { return m.x; }).join(" ") });
}
// ماذا تفعل؟ (من مهمته الحالية الحقيقية)
var NV_DOMAP = { alarm: "alarmOff", van: "vanity", nightT: "toilet", appt: "follow", lightfix: "idle", come: "walk", goroom: "walk" };
function nvDoingTell(S) {
  var J = S.job, id = J ? (NV_DOMAP[J.id] || J.id) : "idle", c = {};
  if (NV_MEAL && /^(cook|dinprep|bfprep)$/.test(id)) c.d = NV_MEAL.n || NV_MEALN[NV_MEAL.k];
  if (id == "walk" && J && J.to) c.pl = J.to;
  var k = "do_" + id; if (!nvHasLine(k, S.P.voice)) k = "do_idle";
  return nvLine2(S, k, c) || nvLine2(S, "do_idle");
}
// ماذا حدث؟ (الغرائب والأحداث المهمة اليوم)
function nvWhat(S) {
  var now = absMin(), d0 = nvD0(now), L = S.mem.filter(function (m) { return (m.k == "anom" || m.k == "event") && (m.t >= d0 || now - m.t < 720); }).sort(function (a, b) { return (b.s - a.s) || (b.t - a.t); });
  if (!L.length) { S.story = null; return nvLine2(S, "r_whatNone"); }
  var top = L.slice(0, 2).map(function (m) { return m.x; });
  S.story = L.slice(2, 6).map(function (m) { return m.x; }); S.storyT = now; S.storyN = 2;
  if (L[0].k == "anom") S.b.puzzle = nvC(S.b.puzzle + 3);
  return top.join(" ") + (S.story.length ? " …" : "");
}
// «تابع كلامك»: يكمل قصته أو خطوات الوضوء أو يومه
function nvCont(S) {
  var now = absMin();
  if (S.story && S.story.length && now - (S.storyT || 0) < 30) { S.storyT = now; var p = S.story.splice(0, S.storyN || 2); return p.join(" ") + (S.story.length ? " …" : ""); }
  S.story = null;
  // «تابع» بعد كلام وجّهه إلى ستيفن: «هذا كل ما في الأمر»؛ وإن كان يكلم غيره أو لم يقل شيئًا: «أكمل ماذا؟»
  return nvLine2(S, "r_cont", { tg: now - (S.toStT || -99) < 4 ? "y_end" : now - (S.saidT || -99) < 4 ? "y_other" : "y_none" });
}
// الوجبة القادمة بحسب الوقت (الفطور ٧:٠٠، الغداء ١٢:٠٠، العشاء ١٩:٢٠ تقريبًا كما يطبخ البيت)
function nvNextMeal() { var tm = nvTm(absMin()); return tm < 470 ? { k: "bf", at: 420 } : tm < 830 ? { k: "lunch", at: 720 } : { k: "dinner", at: 1160 }; }
// ما يؤكل في المطبخ الآن دون طبخ (من الثلاجة والخبز الحقيقيين)
function nvFridgeEats() {
  var seen = {}, L = [];
  (FUC.fridge ? FUC.fridge.s : []).forEach(function (s, si) { if (si == 0) return; s.slots.forEach(function (id) { if (!id || FUGONE[id] || nvBad(id) || nvFrozen(id) || !NV_EATK[fuIK(id)]) return; var n = nvBaseName(id); if (!seen[n] && L.length < 3) { seen[n] = 1; L.push(n); } }); });
  var br = ["i:kt_pita#1", "i:kt_toastbag#1"].some(function (k) { return FUC[k] && FUC[k].s.some(function (s) { return s.slots.some(function (id) { return id && !FUGONE[id] && !nvBad(id); }); }); });
  if (br) L.unshift("خبز");
  return L;
}
var NV_EATK = { milk: 1, yogurt: 1, labneh: 1, cheese: 1, olives: 1, tomato: 1, cucumber: 1 };
// «أطفئ/أشعل النور»: يذهب إلى مفتاح الجدار في غرفته ويضغطه حقًا
function nvLightReq(S, on) {
  var rk = nvHomeE(S.e) ? hmRoomK(S.e) : "", key = NVD.roomL[rk], c = {};
  if (!key || !NVD.sw[key]) return nvLine2(S, "r_light", { tg: "y_noSw" });
  if (!!FUS[key] == !!on) { c.tg = "y_already"; c.x = on ? "النور مضاء" : "النور مطفأ"; return nvLine2(S, "r_light", c); }
  if (!on && nvSleeperIn(S, rk)) return nvLine2(S, "r_light", { tg: "y_sleeper" });
  if (!on && S.P.voice == "nadine" && (nightAmt() > 0.45 || nvRoomDim(rk))) return nvLine2(S, "r_light", { tg: "y_dark" });
  if (nvBusy(S)) return nvLine2(S, "r_busy");
  if (on && !hxKeyOn(key)) { nvQueue(S, nvJob("lightfix", "يضغط مفتاح النور", [nvG("fu:" + NVD.sw[key], "يذهب إلى مفتاح النور"), nvD(function (S2) { nvLightSet(S2, key, 1); nvMem(S2, "obs", "ضغطتُ مفتاح النور فلم يضئ.", { s: 0.3 }); return true; })]), true); return nvLine2(S, "r_light", { tg: "y_noPower" }); }
  S.didP = absMin();
  nvQueue(S, nvJob("lightfix", on ? "يشعل النور" : "يطفئ النور", [nvG("fu:" + NVD.sw[key], "يذهب إلى مفتاح النور"), nvD(function (S2) { nvLightSet(S2, key, on ? 1 : 0); return true; }, on ? "يشعل النور" : "يطفئ النور")]), true);
  return nvLine2(S, "r_light", { tg: "y_do" });
}
// الصلاة القادمة، وآخر صلاة دخل وقتها
function nvNextPrayer(a) {
  var tm = nvTm(a), d0 = nvD0(a);
  for (var i = 0; i < NV_PRK.length; i++) { var t = nvPrayT(NV_PRK[i]); if (t > tm) return { k: NV_PRK[i], a: d0 + t }; }
  return { k: "fajr", a: d0 + 1440 + nvPrayT("fajr") };
}
function nvLastPrayK(a) { var tm = nvTm(a), r = null; NV_PRK.forEach(function (k) { if (nvPrayT(k) <= tm) r = k; }); return r; }
// خطط اليوم والغد: عبارات من كتل الجدول الحقيقية
var NV_BPH = {
  wake: "", sleepM: "", sleepE: "أنام", dress: "", dressH: "", van: "",
  bfprep: "أحضّر الفطور", cook: "أطبخ الغداء", dinprep: "أحضّر العشاء", clearBf: "", clearL: "أرفع الطاولة وأجلي الصحون", clearD: "",
  wash: "أغسل الملابس", hang: "أنشر الغسيل", fold: "أطوي الغسيل", shop: "أتسوق من سلة الجيران", water: "أسقي النباتات",
  sewM: "أخيط قليلًا", sewA: "أخيط", tea: "أحضّر الشاي", eve: "أجلس معكم في غرفة المعيشة", shower: "أستحم", bedprep: "",
  cart: "أفتح العربة", cart2: "أعود إلى العربة بعد الظهر", friday: "نذهب إلى عشاء الجيران", nap: "آخذ قيلولة", news: "أشاهد الأخبار", quran: "أقرأ القرآن",
  leave: "أذهب إلى الجامعة", away: "", studyD: "أدرس على مكتبي", study: "أدرس", bridge: "أمشي قليلًا على الجسر الحديدي", nightbath: "",
  hw: "أحل واجباتي", cartoon: "أشاهد الرسوم المتحركة", draw: "أرسم", letters: "أكتب في دفتر رسائلي"
};
var NV_BPHV = { nadine: { leave: "أذهب إلى المدرسة" }, karim: { eve: "أجلس معكم بعد العشاء" } };
function nvSafeOk(S, B, t) { try { return !!B.ok(S, B, t); } catch (er) { return false; } }
function nvPlanPhr(S, from, to, n, L) {
  var today = !L; L = L || nvPlanL(S); var out = [], seen = {};
  L.forEach(function (B) { if (out.length >= n || B.b <= from || B.a >= to || (today && S.day.done[B.k]) || (B.ok && today && !nvSafeOk(S, B, Math.max(from, B.a)))) return; var V = NV_BPHV[S.P.voice] || {}, p = V[B.k] != null ? V[B.k] : NV_BPH[B.k]; if (!p || seen[p]) return; seen[p] = 1; out.push(p); });
  return out;
}
// أمير يعلّم ستيفن (من NV_DEFS: ثلاث مواد، لكل مادة دروس قصيرة متتالية)
function nvTeach(S, sj) {
  var T = S.P.teach || {}, L = T[sj] || T.phys || ["لا أعرف من أين أبدأ."], i = (S.cd["t_" + sj] || 0) % L.length; S.cd["t_" + sj] = i + 1;
  nvMem(S, "act", "علّمتُ ستيفن شيئًا في " + ((S.P.subj || {})[sj] || "الدراسة") + ".", { who: NV_ST, s: 0.35 });
  S.b.mood = nvC(S.b.mood + 2); return L[i];
}
// الألغاز: لغز لم يُسأل منذ مدة، وثلاثة أجوبة خضراء
function nvRiddleQ(S) {
  var used = S.rdl || (S.rdl = []), free = NV_RIDDLES.map(function (q, i) { return i; }).filter(function (i) { return used.indexOf(i) < 0; });
  if (!free.length) { S.rdl = used = []; free = NV_RIDDLES.map(function (q, i) { return i; }); }
  var i = free[Math.floor(nvRnd(S, "rdl") * free.length) % free.length]; used.push(i); if (used.length > 10) used.shift();
  return { t: nvLine2(S, "r_riddleAsk", { x: NV_RIDDLES[i][0] }), ask: { k: "riddle", t: absMin(), i: i } };
}
function nvRiddleAsk(S) { if (S.away || S.e.asleep || !nvNearP(S)) return; var r = nvRiddleQ(S); nvSay(S, r.t, 0); S.ask = r.ask; S.lastSaid = r.t; }

// ---------------------------------------------------------------------
// 48) طلبات الحركة: تُنفَّذ بالمشي والأثاث الحقيقيين، ولكل شخصية سريرها وغرفتها
// ---------------------------------------------------------------------
function nvDoFollow(S) {
  if (nvBusy(S)) return nvLine2(S, "r_busy");
  if (nvRel(S, NV_ST).a > 65) return nvLine2(S, "r_follow", { tg: "y_no" });
  nvQueue(S, nvJobFollow(S), true); S.didP = absMin(); return nvLine2(S, "r_follow", { tg: "y_ok" });
}
function nvJobFollow(S) {
  return nvJob("follow", "يتبع ستيفن", [nvD(function (S2, J) {
    var e = S2.e, now = absMin(); if (J.f0 == null) J.f0 = now;
    if (!player || player.asleep) return true;
    if (now - J.f0 > NVD.followMax) { nvSay(S2, nvLine2(S2, "r_followEnd"), 0); return true; }
    var d = Math.hypot(e.x - player.x, e.y - player.y), same = (e.floor || 0) == (player.floor || 0) && bAt(e.x, e.y) === bAt(player.x, player.y);
    if (same && d < 16) { if (e.path && d < 11) e.path = null; if (!e.path) nvFace(e, player); return false; }
    var rt = performance.now(), moved = Math.hypot(player.x - (J.px || -1e4), player.y - (J.py || -1e4)) > 10 || (player.floor || 0) != J.pf;
    if (e.path && Math.hypot(e.x - (J.lx || 0), e.y - (J.ly || 0)) > 0.6) { J.lx = e.x; J.ly = e.y; J.lt = rt; }
    var stuck = e.path && rt - (J.lt || rt) > 3500;
    if (!e.path || moved || stuck) { J.px = player.x; J.py = player.y; J.pf = player.floor || 0; J.lt = rt; J.lx = e.x; J.ly = e.y; var T = nvNearSpot(S2, player); if (T) nvGoTo(e, T); }
    return false;
  }, "يتبع ستيفن")]);
}
function nvDoStop(S) {
  if (nvBusy(S)) return nvLine2(S, "r_busy");
  var f = nvJobId(S) == "follow"; nvAbort(S); S.e.path = null;
  S.job = nvJob("hold", "واقف مكانه كما طلب ستيفن", [nvW(NVD.holdMin, "واقف مكانه كما طلب ستيفن")]);
  return nvLine2(S, "r_stop", { tg: f ? "y_fol" : "" });
}
var NV_SEATK = { chair: 1, kchair: 1, schair: 1, vstool: 1 };
function nvSeatNear(S) {
  var e = S.e, b = bAt(e.x, e.y), rk = hmRoomK(e), best = null, bd = 1e9; if (!b) return null;
  FU.forEach(function (o) {
    if (!(NV_SEATK[o.kind] || o.kind == "sofa") || BID[o.b] !== b || o.f != Math.min(e.floor || 0, b.fl - 1)) return;
    var st = o.kind == "sofa" ? (nvSofaLying(o, e) ? null : nvSofaSeat(o, e)) : fuChairSeat(o); if (!st || (st.who && st.who !== e)) return;
    if (hmRoomK({ x: st.x, y: st.y, floor: o.f }) != rk) return;
    var d = Math.hypot(st.x - e.x, st.y - e.y); if (d < bd) { bd = d; best = { o: o, st: st }; }
  });
  return best;
}
function nvDoSit(S) {
  if (nvBusy(S)) return nvLine2(S, "r_busy");
  var e = S.e; if (e.pose == "sit" || e.seat) return nvLine2(S, "r_sit", { tg: "y_already" });
  var c = nvSeatNear(S); S.didP = absMin();
  if (c) {
    nvQueue(S, nvJob("sit", "يجلس كما طلب ستيفن", [
      nvG(function (S2) { return nvNearSpot(S2, { x: c.st.x, y: c.st.y, floor: c.o.f }) || { b: BID[c.o.b], f: c.o.f, x: c.st.x, y: c.st.y }; }, "ذاهب إلى " + c.o.n),
      nvD(function (S2) { return fuSitOn(c.st, S2.e) ? true : "fail"; }), nvW(NVD.sitMin, "جالس على " + c.o.n)]), true);
    return nvLine2(S, "r_sit", { tg: "y_ok" });
  }
  nvQueue(S, nvJob("sit", "يجلس على الأرض", [nvD(function (S2) { nvSitAt(S2.e, S2.e.x, S2.e.y, S2.e.dir || "S"); return true; }), nvW(NVD.sitMin, "جالس على الأرض")]), true);
  return nvLine2(S, "r_sit", { tg: "y_floor" });
}
function nvDoLie(S) {
  if (nvBusy(S)) return nvLine2(S, "r_busy");
  var e = S.e; if (e.fuBed) return nvLine2(S, "r_lie", { tg: "y_already" });
  if (bAt(e.x, e.y) !== BID.s4 || !FUID[S.P.bed]) return nvLine2(S, "r_lie", { tg: "y_notHere" });
  S.didP = absMin();
  nvQueue(S, nvJob("lie", "يتمدد على سريره", [
    nvWhen(nvG("bedSide", "ذاهب إلى سريره"), function (S2) { return !S2.e.fuBed; }),
    nvD(function (S2) { if (!nvBedIn(S2, true)) return "fail"; S2.e.asleep = false; return true; }),
    nvW(NVD.lieMin, "متمدد على سريره"),
    nvD(function (S2) { var b = nvBlockAt(S2, absMin()); if (S2.e.fuBed && !(b && b.sleep)) nvBedOut(S2); return true; })]), true);
  return nvLine2(S, "r_lie", { tg: "y_ok" });
}
function nvDoOut(S, quiet) {
  if (nvBusy(S)) return quiet ? "" : nvLine2(S, "r_busy");
  var e = S.e; if (bAt(e.x, e.y) !== bAt(player.x, player.y) || hmRoomK(e) != hmRoomK(player)) return quiet ? "" : nvLine2(S, "r_out", { tg: "y_notSame" });
  var rk = hmRoomK(e), mine = rk == S.P.room, to = rk == "kitchen" ? "lvMid" : rk == "living" ? "kch" : mine ? (rk == "bro" ? "kch" : "lvMid") : "room";
  if (!quiet) nvRelAdd(S, NV_ST, -1, 0, 0, mine ? 5 : 3, "طلب مني ستيفن أن أخرج من " + nvPlaceOf(e) + ".");
  nvQueue(S, nvJob("out", "خرج كما طلب ستيفن", [nvG(to, "يخرج من الغرفة"), nvW(NVD.outMin, "خرج من الغرفة كما طلب ستيفن")]), true);
  return quiet ? "" : nvLine2(S, "r_out", { tg: mine ? "y_mine" : "y_ok" });
}
function nvDoCome(S) {
  if (nvBusy(S) || !nvHomeE(S.e) || !nvHomeE(player)) return nvLine2(S, "r_come", { tg: "y_no" });
  S.didP = absMin();
  nvQueue(S, nvJob("come", "ذاهب إلى ستيفن", [nvG("player", "ذاهب إلى ستيفن"), nvD(function (S2) { nvFace(S2.e, player); return true; }), nvW(4, "واقف عند ستيفن")]), true);
  return nvLine2(S, "r_come", { tg: "y_ok" });
}
function nvDoGoRoom(S) {
  if (nvBusy(S)) return nvLine2(S, "r_busy");
  var R = nvRel(S, NV_ST), kid = S.P.age < 20;
  if (!kid) { nvRelAdd(S, NV_ST, 0, 0, -1, 2, ""); return nvLine2(S, "r_goRoom"); }
  nvRelAdd(S, NV_ST, -1, 0, 0, R.c > 60 ? 2 : 5, "");
  nvQueue(S, nvJob("goroom", "يذهب إلى غرفته", [nvG("room", "يذهب إلى غرفته"), nvW(NVD.outMin, "في غرفته")]), true);
  return nvLine2(S, "r_goRoom", { tg: "y_ok" });
}

// ---------------------------------------------------------------------
// 49) الأغراض بين يدي ستيفن وما تحمله كل شخصية (حاوية nvC_<الصوت>)
// ---------------------------------------------------------------------
function nvTakeGift(S, h) {
  var it = PS.hands[h]; if (!it) return nvLine2(S, "r_giveNone");
  var nm = plItemName(it);
  if (!nvNear(S, NVD.handR)) return nvLine2(S, "r_giveFar");
  if (nvRel(S, NV_ST).a > 70) return nvLine2(S, "r_giveNo");
  if (!PKDEF[it.id]) return nvLine2(S, "r_giveKeep");
  PS.hands[h] = null; plHudT = 0; nvPut(it.id, NV_CTK[S.P.voice].c, 0);
  nvRelAdd(S, NV_ST, 2, 1, 0, -2, "أعطاني ستيفن " + nm + ".");
  return nvLine2(S, nvOwns(S, it.id) ? "r_giveMine" : "r_giveOk", { it: nm });
}
function nvAskItem(S, o) {
  if (!o) return "";
  var R = nvRel(S, NV_ST), id = nvCarry(S).filter(function (z) { return z && z != S.P.bag && nvBaseName(z) == o.n; })[0];
  if (id) {
    if (!nvNear(S, NVD.handR)) return nvLine2(S, "r_askHaveFar", { it: o.n });
    if (R.a > 70) return nvLine2(S, "r_giveNo");
    var h = plFreeHand(); if (!h) return nvLine2(S, "r_askHandsFull");
    nvTake(id); PS.hands[h] = { key: PKDEF[id].item, id: id }; plHudT = 0; S.didP = absMin(); S.odd.itm = id;
    nvMem(S, "act", "أعطيتُ ستيفن " + o.n + ".", { who: NV_ST, s: 0.3 }); return nvLine2(S, "r_askGive", { it: o.n });
  }
  var w = null; Object.keys(FUC).some(function (k) { if (nvSkipCt(k)) return false; return FUC[k].s.some(function (s) { return s.slots.some(function (z) { if (z && !FUGONE[z] && nvBaseName(z) == o.n) { w = FUC[k]; return true; } return false; }); }); });
  if (!w) return nvLine2(S, "r_askNowhere", { it: o.n });
  return nvLine2(S, "r_askThere", { it: o.n, pl: w.n });
}

// ---------------------------------------------------------------------
// 50) المواعيد والخروج: بحسب جدول كل شخصية الحقيقي
// ---------------------------------------------------------------------
function nvGoTogether(S, pl, tm) {
  var R = nvRel(S, NV_ST), bk = nvBlockAt(S, tm.a, 1), v = S.P.voice, c = { pl: pl.n, x: tm.lbl }, t2 = nvTm(tm.a);
  if (pl.b == "s4") return nvLine2(S, "r_goHome");
  if (bk && bk.sleep) return nvLine2(S, "r_goSleep", c);
  if (bk && (bk.away || bk.k == "leave")) { c.tg = v == "amir" ? "y_uni" : v == "nadine" ? "y_school" : ""; return nvLine2(S, "r_goAway", c); }
  if (bk && bk.work) { c.tg = "y_cart"; return nvLine2(S, "r_goAway", c); }
  if (bk && bk.pri >= 3 && !bk.free) return nvLine2(S, "r_goAway", c);
  if ((v == "nadine" && (t2 >= 1200 || t2 < 360)) || (t2 >= 1290 || t2 < 330)) return nvLine2(S, "r_goLate", c);
  if (R.a > 50 || R.c < 40) return nvLine2(S, "r_goNo");
  if (S.appt && !S.appt.done && Math.abs(S.appt.a - tm.a) < 90) return nvLine2(S, "r_goDup", { pl: S.appt.n, x: nvHM(S.appt.a) });
  S.appt = { a: tm.a, n: pl.n, b: pl.b };
  nvMem(S, "told", "اتفقتُ مع ستيفن أن نذهب إلى " + pl.n + " عند " + tm.lbl + ".", { who: NV_ST, s: 0.8 });
  nvRelAdd(S, NV_ST, 2, 0, 0, 0, ""); return nvLine2(S, "r_goOk", c);
}
function nvApptTick(S) {
  var A = S.appt, now = absMin(); if (!A || A.done || now < A.a - 5) return;
  A.done = 1;
  if (S.away || S.e.asleep || now > A.a + 30) { nvMem(S, "act", "فاتني موعدي مع ستيفن إلى " + A.n + ".", { s: 0.5 }); return; }
  if (!player || bAt(player.x, player.y) !== bAt(S.e.x, S.e.y)) { nvMem(S, "act", "حان موعدنا إلى " + A.n + "، لكن ستيفن لم يكن في البيت.", { s: 0.5 }); nvRelAdd(S, NV_ST, -1, -1, 0, S.P.voice == "karim" ? 5 : 3, ""); return; }
  if (nvBusy(S)) return;
  nvQueue(S, nvJob("appt", "ذاهب مع ستيفن إلى " + A.n, [nvG("player", "يبحث عن ستيفن"), nvY(nvLine2(S, "apptGo", { pl: A.n }), 0)].concat(nvJobFollow(S).s)), true);
}
function nvGoingTell(S, pl) {
  var now = absMin(), tm = nvTm(now), T = tempOut(), W = fuWarmth(), w = nvWxCache(), c = { pl: pl.n };
  if (pl.b == "s4") return nvLine2(S, "r_goingHome");
  nvMem(S, "told", "قال لي ستيفن عند " + nvHM(now) + " إنه ذاهب إلى " + pl.n + ".", { who: NV_ST, s: 0.6 });
  S.pGoing = { t: now, n: pl.n };
  if (tm >= 1290 || tm < 300) { if (S.P.voice == "layla") S.b.stress = nvC(S.b.stress + 6); return nvLine2(S, "r_goingLate"); }
  if (w.rain) return nvLine2(S, "r_goingRain");
  var need = T < 5 ? 16 : T < 12 ? 11 : T < 18 ? 7 : 0;
  if (W < need) return nvLine2(S, "r_goingCold");
  c.tg = pl.b == "g1" ? "y_shop" : pl.b == "nei" ? "y_nei" : pl.b == "bridge" ? "y_bridge" : "";
  return nvLine2(S, "r_goingOk", c);
}

// ---------------------------------------------------------------------
// 51) المراقبة: ما تلاحظه الشخصيات في ستيفن وفي بعضها، من غير أن يكلمها أحد
//     (تحية الصباح والمساء والعودة، الاستغراب، الاهتمام بحاله، والكلام من تلقاء أنفسهم)
// ---------------------------------------------------------------------
NVD.watch = { folWin: 15, folGap: 2, idleMin: 30, careMin: 90, greetGap: 150, backWin: 20 };
function nvPraying(S) { return !!(S.job && S.job.pray); }
function nvQuiet(S) { return !S || S.away || S.e.asleep || S._sim || NV_SKIPPING || nvPraying(S); }
function nvInConv(S) { return !!(NV_CONV && NV_CONV.who.indexOf(S) >= 0); }
// يقول جملة بعد لحظة، وقد يفتح سؤالًا ينتظر جواب ستيفن بالأزرار الخضراء
function nvSayAsk(S, key, c, ask, delay) {
  var t = nvLine2(S, key, c); if (!t) return false;
  var h0 = S.hN || 0;
  nvLater(delay == null ? 700 : delay, function () {
    if (S.away || S.e.asleep || NV_SKIPPING) return;
    // كلّمه ستيفن قبل أن ينطق بتحيته (أو بادره هو بها): لا يحيّيه كأنه لم يسمعه
    if (ask && /^(gm|ge|pBack|sBack)$/.test(ask.k) && (S.hN || 0) != h0) return;
    nvSay(S, t, 0); S.lastSaid = t; if (ask || (c && c.o == NV_ST)) S.toStT = absMin();
    if (ask) { ask.t = absMin(); ask.say = t; ask.rk = S.rk; S.ask = ask; nvAskFollow(S, ask, t); }
  });
  return true;
}
NV_ASKR.howP = function (S, a) { nvSocial(S, 5); nvRelAdd(S, NV_ST, 1, 0, 0, 0, ""); return nvLine2(S, "r_howPAns", { tg: a == "no" ? "y_no" : a == "idk" ? "y_idk" : "y_yes" }); };

// ---- حضور ستيفن: داخل البيت أم خارجه، وفي أي غرفة (للّحاق والعودة المتأخرة) ----
var NV_PH = null;
function nvTrackP() {
  if (!player) return;
  var rt = performance.now(); if (NV_PH && rt - NV_PH.rt < 200) return;
  var now = absMin(), h = nvHomeE(player), rk = h ? hmRoomK(player) : "";
  if (!NV_PH) { NV_PH = { rt: rt, h: h, t: now, rk: rk, prev: "", rkT: now }; return; }
  NV_PH.rt = rt;
  if (h != NV_PH.h) { if (h) { NV_PH.backT = now; NV_PH.outDur = now - NV_PH.t; } NV_PH.h = h; NV_PH.t = now; }
  if (rk != NV_PH.rk) { NV_PH.prev = NV_PH.rk; NV_PH.rk = rk; NV_PH.rkT = now; if (rk && NV_PH.prev) nvFolCheck(NV_PH.prev, rk, now); }
}
// ستيفن يدخل الغرفة التي دخلها أحدهم قبله بلحظات، وكانا معًا في الغرفة السابقة: هذا لحاق
function nvFolCheck(from, to, now) {
  NV_ORDER.forEach(function (k) {
    var S = NV[k]; if (nvQuiet(S) || !nvHomeE(S.e)) return;
    if (S.rk != to || S.rkPrev != from || now - (S.rkT == null ? -99 : S.rkT) > NVD.watch.folGap) return;
    if (/^(follow|appt|meal|jama|come|nei|tea|clear)$/.test(nvJobId(S))) return;   // هنا اللحاق متوقع
    if (NV_MEAL && NV_MEAL.st == "ready" && to == "kitchen") return;
    var O = S.odd; if (now - (O.folT || -99) > NVD.watch.folWin) O.fol = 0;
    O.fol = (O.fol || 0) + 1; O.folT = now;
    if (O.fol != 3 && O.fol != 5 && O.fol != 8) return;
    S.b.puzzle = nvC(S.b.puzzle + 2);
    nvRelAdd(S, NV_ST, 0, -1, 0, O.fol >= 5 ? 6 : 2, O.fol >= 5 ? "ظل ستيفن يتبعني من غرفة إلى غرفة." : "");
    if (O.fol == 3) nvMem(S, "event", "تبعني ستيفن من غرفة إلى غرفة.", { who: NV_ST, s: 0.45 });
    nvSayAsk(S, O.fol == 3 ? "odd_follow1" : "odd_follow2", {}, { k: "why_follow", q: 1 }, 1200);
  });
}

// ---- الحمام: ستيفن دخل وأحدهم في الداخل (نسي المزلاج، أو عند المغسلة) ----
function nvBathCheck(S, now) {
  var O = S.odd, e = S.e, inB = !S.away && !e.asleep && nvInRoom(e, "gbath") && nvHomeE(player) && hmRoomK(player) == "gbath" && (player.floor || 0) == (e.floor || 0);
  if (!inB) { O.bathIn = 0; O.bathS = 0; return; }
  if (!O.bathIn) {
    O.bathIn = now; O.bathS = 0;
    var key = e.pose == "sit" ? "odd_bathToilet" : (S.shw || nvJobId(S) == "shower") ? "odd_bathShower" : "odd_bathSink";
    O.bathH = key != "odd_bathSink";
    if (O.bathAsk && now - O.bathAsk < 3) return;
    O.bathAsk = now;
    nvRelAdd(S, NV_ST, 0, O.bathH ? -2 : 0, 0, O.bathH ? 9 : 2, O.bathH ? "دخل ستيفن عليّ الحمام." : "");
    if (O.bathH) { nvMem(S, "event", "دخل ستيفن عليّ الحمام وأنا في الداخل.", { who: NV_ST, s: 0.6 }); S.b.stress = nvC(S.b.stress + 6); }
    nvSayAsk(S, key, {}, { k: "why_bath", q: 1 }, 300);
    return;
  }
  if (O.bathH && !O.bathS && now - O.bathIn >= 1.2) { O.bathS = 1; nvRelAdd(S, NV_ST, 0, -1, 0, 5, ""); nvSayAsk(S, "odd_bathStay", {}, null, 0); }
}
// ---- سريره، أغراضه، كرسي الأب ----
function nvBedCheck(S, now) {
  var O = S.odd, b = player.fuBed, mine = !!(b && b.o && S.P.bed && b.o === FUID[S.P.bed]);
  if (!mine) { O.bedT = 0; return; }
  if (O.bedT) return; O.bedT = now;
  nvRelAdd(S, NV_ST, 0, 0, 0, S.P.voice == "nadine" ? 6 : 3, "");
  nvSayAsk(S, "odd_inMyBed", {}, null, 600);
}
function nvItemCheck(S, now) {
  var O = S.odd, hit = null;
  ["R", "L"].forEach(function (h) { var it = PS.hands[h]; if (hit || !it || !it.id) return; if ((it.id == "nd_letters#1" && S.P.voice == "nadine") || nvOwns(S, it.id)) hit = it; });
  if (!hit) { O.itm = ""; return; }
  if (O.itm == hit.id) return; O.itm = hit.id;
  if (!nvCan(S, "myItem", 4)) return;
  if (hit.id == "nd_letters#1") { nvRelAdd(S, NV_ST, -2, -6, 0, 12, "أخذ ستيفن دفتر رسائلي!"); S.b.stress = nvC(S.b.stress + 12); nvSayAsk(S, "odd_letters", {}, null, 300); return; }
  nvRelAdd(S, NV_ST, 0, 0, 0, 2, "");
  nvSayAsk(S, "odd_myItem", { it: plItemName(hit) }, null, 600);
}
function nvChairCheck(S, now) {
  var O = S.odd, st = player.seat, on = !!(st && st.fu && st.fu.kind == "arm45");
  if (!on) { O.chT = 0; return; }
  if (O.chT) return; O.chT = now;
  if (S.P.voice != "karim" && nvRnd(S, "chair") > 0.45) return;
  nvSayAsk(S, "odd_fatherChair", {}, null, 800);
}
// ---- السهر: يرون ستيفن مستيقظًا في وقت متأخر ----
function nvLateCheck(S, now) {
  var tm = nvTm(now); if (!(tm >= 1380 || tm < nvPrayT("fajr") - 30)) return false;
  if (player.asleep || player.fuBed || !nvCan(S, "lateA", 240)) return false;
  return nvSayAsk(S, "odd_lateAwake", {}, null, 700);
}
// ---- الاهتمام: جوع ستيفن وبرده وحره ونعاسه وألمه (من أرقامه الحقيقية) ----
var NV_CARE = [
  ["hurt", function () { return PS.pain > 35 || (PS.injuries && PS.injuries.length > 0); }],
  ["cold", function () { return PS.cold > 0.45; }],
  ["hot", function () { return PS.heat > 0.45; }],
  ["hungry", function () { return PS.hunger < 22; }],
  ["thirsty", function () { return PS.thirst < 22; }],
  ["sleepy", function () { return PS.sleep < 15 && nvTm(absMin()) > 540; }]
];
var NV_CAREM = { hurt: "رأيتُ ستيفن متألمًا فسألته عن حاله.", cold: "رأيتُ ستيفن يرتجف من البرد.", hot: "رأيتُ ستيفن يتصبب عرقًا من الحر.", hungry: "بدا ستيفن جائعًا.", thirsty: "بدا ستيفن عطشان.", sleepy: "بدا ستيفن نعسان." };
function nvCareCheck(S, now) {
  var rt = performance.now(); if (rt - (S.careRt || 0) < 6000) return false; S.careRt = rt;
  var v = S.P.voice, p = v == "layla" ? 0.9 : v == "karim" ? 0.55 : 0.2;
  for (var i = 0; i < NV_CARE.length; i++) {
    var k = NV_CARE[i][0]; if (!nvHasLine("care_" + k, v) || !NV_CARE[i][1]()) continue;
    if (k == "hurt" && S.pain && Object.keys(S.pain).some(function (q) { return now - S.pain[q] < 30; })) continue;   // رأى ألمه للتو وسأله
    if (S.cd["care_" + k] && now < S.cd["care_" + k]) continue;
    S.cd["care_" + k] = now + NVD.watch.careMin;
    if (nvRnd(S, "care") > p) continue;
    var c = {}; if (k == "hungry") { var F = nvFridgeEats(); if (F.length) { c.tg = "y_food"; c.x = F.slice(0, 2).join(" و"); } }
    nvMem(S, "act", NV_CAREM[k], { who: NV_ST, s: 0.3 });
    return nvSayAsk(S, "care_" + k, c, { k: "care", q: 1, ck: k }, 600);
  }
  return false;
}
// ---- التحية حين يرون ستيفن: عودته، عودتهم، الصباح، المساء، بعد غياب طويل ----
function nvGreetP(S, now, gap) {
  var D = S.day, O = S.odd, tm = nvTm(now), r = S.seen[NV_ST], first = !!(r && r.first == now);
  if (S.heardP != null && now - S.heardP < 5) return false;    // ستيفن بدأ الكلام معه للتو
  if (NV_PH && NV_PH.backT != null && now - NV_PH.backT < 15 && O.pBack != NV_PH.backT) {
    O.pBack = NV_PH.backT;
    var dur = NV_PH.outDur || 0, late = (tm >= 1290 || tm < 300) && dur > 20, told = !!(S.pGoing && S.pGoing.t >= NV_PH.backT - dur - 5);
    if (dur >= 10) {
      if (late && !told && /^(layla|karim)$/.test(S.P.voice)) {
        if (S.P.voice == "layla") S.b.stress = nvC(S.b.stress + 6);
        nvMem(S, "event", "عاد ستيفن إلى البيت متأخرًا عند " + nvHM(now) + ".", { who: NV_ST, s: 0.55 }); nvRelAdd(S, NV_ST, 0, -1, 0, 3, "");
        return nvSayAsk(S, "odd_lateOut", {}, { k: "wherewas", q: 1 }, 500);
      }
      return nvSayAsk(S, "g_pBack", { tg: late ? "late" : "" }, { k: "pBack" }, 500);
    }
  }
  if (S.backT != null && now - S.backT < NVD.watch.backWin && O.bkG != S.backT) {
    O.bkG = S.backT;
    var c = {}; if (S.outJ == "cart") { var er = S.day.earn || 0; c.tg = er >= 3500 ? "y_sold" : er > 0 ? "y_bad" : ""; } else if (S.outJ == "shop") c.tg = "y_shop";
    return nvSayAsk(S, "g_back", c, { k: "sBack" }, 400);
  }
  if (!D.gmS && !D.gmP && tm >= nvPrayT("fajr") && tm < 690 && (gap > 25 || first)) { D.gmS = 1; return nvSayAsk(S, "g_morning", {}, { k: "gm" }, 600); }
  if (!D.geS && !(D.geP && now - D.geP < 240) && tm >= 1050 && tm < 1320 && (gap > 60 || first)) { D.geS = 1; return nvSayAsk(S, "g_evening", {}, { k: "ge" }, 600); }
  if (gap > NVD.watch.greetGap && nvCan(S, "seeAgain", 90)) return nvSayAsk(S, "g_seeAgain", {}, null, 600);
  return false;
}
// يُستدعى من الإدراك كلما رأى ستيفن (gap: دقائق منذ آخر مرة رآه)
function nvSawPlayer(S, now, gap) {
  var O = S.odd;
  if (gap > 20 || O.encT == null) { O.encT = now; O.prevGap = gap; }   // لقاء جديد (أو أول مرة يراه)
  if (!player || player.asleep || nvQuiet(S)) return;
  nvBedCheck(S, now); nvItemCheck(S, now); nvChairCheck(S, now);
  if (!nvHomeE(S.e) || S.e.chatting || nvInConv(S)) return;
  if (nvGreetP(S, now, gap)) return;
  if (nvLateCheck(S, now)) return;
  nvCareCheck(S, now);
}
var _nvRespond3 = nvRespond;
nvRespond = function (S, A, delay) {
  S.heardP = absMin(); if (S.backT != null) S.odd.bkG = S.backT; if (NV_PH && NV_PH.backT != null) S.odd.pBack = NV_PH.backT;
  return _nvRespond3.apply(this, arguments);
};

// ---- تحية أفراد العائلة بعضهم بعضًا (صباحًا، وعند العودة، وقبل النوم) ----
var NV_GF = { d: -1, k: {}, next: 0 };
function nvGreetFam(S, O) {
  if (NV_SKIPPING || S._sim) return;
  var now = absMin(), tm = nvTm(now), d0 = nvD0(now);
  if (NV_GF.d != d0) { NV_GF.d = d0; NV_GF.k = {}; }
  var pk = [S.name, O.name].sort().join("|"), A = S, B = O, key = "";
  if (O.backT != null && now - O.backT < NVD.watch.backWin && !NV_GF.k[pk + "b" + O.backT]) { NV_GF.k[pk + "b" + O.backT] = 1; key = "gf_back"; }
  else if (S.backT != null && now - S.backT < NVD.watch.backWin && !NV_GF.k[pk + "b" + S.backT]) { NV_GF.k[pk + "b" + S.backT] = 1; key = "gf_back"; A = O; B = S; }
  else if (tm >= 300 && tm < 690 && !NV_GF.k[pk + "m"]) { NV_GF.k[pk + "m"] = 1; key = "gf_morning"; }
  else if (nvRnd(S, "gfh") < 0.3) key = "gf_hi";
  if (key) nvGfQueue(A, B, key);
}
function nvGfQueue(A, B, key) {
  var rt = performance.now(), wait = Math.max(0, NV_GF.next - rt); NV_GF.next = rt + wait + 5200;
  nvLater(400 + wait, function () { nvGfSay(A, B, key); });
}
function nvGfSay(A, B, key) {
  if (nvQuiet(A) || nvQuiet(B) || A.e.chatting || B.e.chatting || !nvHomeE(A.e) || !nvHomeE(B.e) || nvClarity(A.e, B.e, 0) < 0.3) return;
  var t = nvLine2(A, key, { o: B.name }); if (!t) return; nvSay(A, t, 0);
  nvLater(1500 + Math.floor(nvRnd(B, "gfr") * 900), function () { if (nvQuiet(B)) return; var r = nvLine2(B, key + "R", { o: A.name }); if (r) nvSay(B, r, 0); nvSocial(A, 2); nvSocial(B, 2); });
}
// قبل النوم: «تصبح على خير» لمن يراه (ستيفن وواحد من العائلة)
function nvNightGreet(S) {
  var tm = nvTm(absMin()); if (tm < 1200 && tm > 300) return;
  if (player && !player.asleep && nvCanSee(S, player) && nvCan(S, "gnP", 300)) nvSayAsk(S, "gf_night", { o: NV_ST }, null, 400);
  var O = null; (S.sees || []).some(function (n) { var X = NV[n]; if (X && X !== S && !nvQuiet(X) && nvCan(S, "gn_" + X.P.voice, 300)) { O = X; return true; } return false; });
  if (O) nvGfQueue(S, O, "gf_night");
}
// ---- حين تبدأ مهمة جديدة: الوداع عند الخروج، وتحية النوم ----
var NV_LEAVEJ = { cart: "y_cart", shop: "y_shop", nei: "y_nei", bridge: "y_bridge", away: "" };
function nvJobChanged(S, from, to, now) {
  if (to == "bedprep") nvNightGreet(S);
  if (NV_LEAVEJ[to] != null && nvHomeE(S.e) && player && !player.asleep && nvCanSee(S, player) && nvCan(S, "leaveG", 60)) {
    var tg = NV_LEAVEJ[to]; if (to == "away") tg = S.P.voice == "amir" ? "y_uni" : S.P.voice == "nadine" ? "y_school" : "y_out";
    nvSayAsk(S, "g_leaving", { tg: tg }, { k: "leaving" }, 300);
  }
}

// ---------------------------------------------------------------------
// 52) ملاحظة أفعال ستيفن (من سطر الأحداث): الصلاة، الأكل، الأنوار، التلفاز، الدبدوب، القيلولة…
// ---------------------------------------------------------------------
function nvObsSay(S, key, p, cd, c) { if (nvRnd(S, "obs") > p || !nvCan(S, "o_" + key, cd)) return false; return nvSayAsk(S, key, c || {}, null, 900); }
var NV_OBS = [
  [/^ستيفن سلم عن يمينه/, function (S, n, now, see) { // الفريضة يحسبها kvPrUp، وهنا النافلة وما يقال
    if (!see) return;
    S.sawPP = now; if (S.P.voice == "layla") S.b.stress = nvC(S.b.stress - 5);
    if (!/واتم صلاه/.test(n)) { nvMem(S, "saw", "رأيتُ ستيفن يصلي.", { who: NV_ST, s: 0.4 }); nvRelAdd(S, NV_ST, S.P.voice == "layla" ? 2 : 1, S.P.voice == "layla" ? 1 : 0, 0, 0, ""); }
    nvObsSay(S, "obs_pray", 0.6, 120);
  }],
  [/^ستيفن اكل/, function (S, n, now, see) { if (see) { nvMem(S, "saw", "رأيتُ ستيفن يأكل.", { who: NV_ST, s: 0.12 }); nvObsSay(S, "obs_eat", 0.35, 120); } }],
  [/كسر بيضه/, function (S, n, now, see) { if (see) nvObsSay(S, "obs_cook", 0.6, 180); }],
  [/بركن الخياطه|رقع/, function (S, n, now, see) { if (see) { nvMem(S, "saw", "رأيتُ ستيفن يخيط في ركن الخياطة.", { who: NV_ST, s: 0.3 }); nvObsSay(S, "obs_sew", S.P.voice == "layla" ? 0.85 : 0.4, 180); } }],
  [/^ستيفن قرا/, function (S, n, now, see) { if (see) nvObsSay(S, "obs_read", 0.45, 180); }],
  [/^ستيفن لصق/, function (S, n, now, see) { if (see) nvObsSay(S, "obs_stick", 0.6, 120); }],
  [/^ستيفن جعد/, function (S, n, now, see) { if (see) nvObsSay(S, "obs_crumple", 0.5, 120); }],
  [/فرش اسنانه/, function (S, n, now, see) { if (see) nvObsSay(S, "obs_brush", 0.4, 300); }],
  [/^ستيفن شغل (النور|نور)/, function (S, n, now, see, same) {
    if (!same) return;
    if (S.e.asleep && S.e.fuBed) {
      if (nvRnd(S, "lw") >= 0.5) return;
      S.e.asleep = false; S.wakeT = now + 4; S.b.mood = nvC(S.b.mood - 3);
      nvRelAdd(S, NV_ST, 0, 0, 0, 5, "أيقظني ستيفن حين أشعل النور."); nvMem(S, "event", "أيقظني ستيفن حين أشعل النور.", { who: NV_ST, s: 0.5 });
      nvSayAsk(S, "lightWake", {}, { k: "light", q: 1 }, 800); return;
    }
    if (!S.e.asleep && nvRoomDim(hmRoomK(player))) nvObsSay(S, "obs_lightOn", S.P.voice == "nadine" ? 0.8 : 0.25, 60);
  }],
  [/^ستيفن طفي (النور|نور)/, function (S, n, now, see, same) {
    if (!same || S.e.asleep || !nvRoomDim(hmRoomK(player))) return;
    var rk = hmRoomK(player), key = NVD.roomL[rk];
    if (S.P.voice == "nadine") {
      S.b.stress = nvC(S.b.stress + 10); nvRelAdd(S, NV_ST, 0, 0, 0, 5, "أطفأ ستيفن النور وأنا في الغرفة.");
      nvSayAsk(S, "odd_lightOffDark", {}, null, 400);
      if (key && NVD.sw[key]) nvLater(2600, function () { if (!FUS[key] && !S.e.asleep && !S.away && !nvBusy(S)) nvQueue(S, nvJob("lightfix", "تشعل النور", [nvG("fu:" + NVD.sw[key], "تسرع إلى مفتاح النور"), nvD(function (S2) { nvLightSet(S2, key, 1); return true; }, "تشعل النور")]), true); });
      return;
    }
    var work = /^(sew|study|hw|draw|letters|quran|cook|dinprep|bfprep|clear|fold|meal)$/.test(nvJobId(S));
    if (work) nvRelAdd(S, NV_ST, 0, 0, 0, 3, "أطفأ ستيفن النور وأنا أعمل.");
    nvObsSay(S, "odd_lightOff", work ? 0.9 : 0.4, 10);
  }],
  [/^ستيفن طفي التلفاز/, function (S, n, now, see, same) { if (same && !S.e.asleep && (nvJobId(S) == "tv" || S.tvOn)) { nvRelAdd(S, NV_ST, 0, 0, 0, 4, "أطفأ ستيفن التلفاز وأنا أشاهد."); nvObsSay(S, "odd_tvOff", 0.95, 5); } }],
  [/^ستيفن غير القناه/, function (S, n, now, see, same) { if (same && !S.e.asleep && (nvJobId(S) == "tv" || S.tvOn)) { nvRelAdd(S, NV_ST, 0, 0, 0, 2, ""); nvObsSay(S, "odd_chanChange", 0.8, 5); } }],
  [/حضن دبدوب نادين/, function (S, n, now, see) { if (see) nvObsSay(S, "odd_teddy", S.P.voice == "nadine" ? 0.9 : 0.45, 60); }],
  [/^ستيفن نام .*واستيقظ/, function (S, n, now, see, same) { var tm = nvTm(now); if ((see || same) && tm >= 600 && tm < 1140) nvObsSay(S, "odd_dayNap", 0.6, 360); }]
];
var _logNV3 = gameLog;
gameLog = function (t) { var r = _logNV3.apply(this, arguments), q; try { if (typeof t == "string" && !NV_SKIPPING && (q = nvObsT(t))) nvObserve(q); } catch (er) {} return r; };
var NV_OBV = { "اضاء": "شغل", "اطفا": "طفي" }; // أفعال الفصحى وما يقابلها في الأنماط
function nvObsT(t) { // «أطفأ ستيفن النور» و«ستيفن طفّى النور» خبر واحد
  if (t.indexOf("ستيفن") < 0) return ""; if (t.indexOf("ستيفن") == 0) return t; var m = /^([^ ]+) ستيفن (.*)$/.exec(nvNorm(t.replace(/<[^>]*>/g, ""))); return m ? "ستيفن " + (NV_OBV[m[1]] || m[1]) + " " + m[2] : "";
}
function nvObserve(t) {
  if (!player) return;
  var n = nvNorm(String(t).replace(/<[^>]*>/g, "")), now = absMin(), prk = nvHomeE(player) ? hmRoomK(player) : "";
  NV_ORDER.forEach(function (k) {
    var S = NV[k]; if (!S || S.away || S._sim) return;
    var e = S.e, same = !!prk && nvHomeE(e) && hmRoomK(e) == prk && (e.floor || 0) == (player.floor || 0), see = !e.asleep && nvCanSee(S, player);
    for (var i = 0; i < NV_OBS.length; i++) if (NV_OBS[i][0].test(n)) { try { NV_OBS[i][1](S, n, now, see, same); } catch (er) {} break; }
  });
}

// ---------------------------------------------------------------------
// 53) الأبواب: طرق ستيفن باب غرفة فيها أحدهم، أو حاول فتح باب الحمام المقفل
// ---------------------------------------------------------------------
function nvDoorHeard(d, how) {
  if (!player || NV_SKIPPING) return;
  var c = doorCenter(d), now = absMin();
  NV_ORDER.forEach(function (k) {
    var S = NV[k]; if (!S || S.away || S._sim) return; var e = S.e;
    if (bAt(e.x, e.y) !== d.b || (e.floor || 0) != (d.f || 0)) return;
    var dd = Math.hypot(e.x - c.x, e.y - c.y); if (dd > 70 || hmRoomK(e) == hmRoomK(player)) return;
    if (!nvCan(S, "door", 0.4)) return;
    if (e.asleep) {
      if (how == "knock" && dd < 45) { nvOnHear(S, player, "", 0.7, 1); if (!e.asleep) nvLater(900, function () { var t = nvLine2(S, "knockSleepy", { o: NV_ST }); if (t) nvSay(S, t, 1); }); }
      return;
    }
    var j = nvJobId(S), key = nvInRoom(e, "gbath") ? "bathBusy" : nvPraying(S) ? "knockPray" : /^(dress|dressH)$/.test(j) ? "knockDress" : now - (S.odd.knT || -99) < 1 ? "knockAgain" : "knockIn";
    S.odd.knT = now;
    nvMem(S, "heard", how == "knock" ? "طرق ستيفن الباب وأنا في " + nvPlaceOf(e) + "." : "حاول ستيفن فتح باب الحمام وأنا في الداخل.", { who: NV_ST, s: 0.2 });
    nvLater(800, function () { var t = nvLine2(S, key, { o: NV_ST }); if (t) nvSay(S, t, 1); });
  });
}
DOOR_KNOCK_HOOKS.push(function (d, who) { if (who === player) nvDoorHeard(d, "knock"); });
doorPush = (function (prev) { return function (d, who) {
  if (d === PR_BATHD && who === player && FUS.bLt && prBathOut() && !d.open) { var t = performance.now(); if (t - (d.nvRat || 0) > 1300) { d.nvRat = t; try { nvDoorHeard(d, "rattle"); } catch (er) {} } }
  return prev.apply(this, arguments);
}; })(doorPush);

// ---------------------------------------------------------------------
// 54) الكلام من تلقاء أنفسهم: كل شخصية بما يشبهها
//     ليلى: تسأل عن الصلاة وتنصح؛ كريم: الشاي والأسعار والنكت؛ أمير: يعلّم ويحكي الحقائق والغرابة؛ نادين: ألغاز وقصص ورسومات
// ---------------------------------------------------------------------
var NV_IDLE = {
  layla: [["prayAsk", 4], ["advice", 2], ["ask", 3]],
  karim: [["tea", 3], ["prices", 1], ["advice", 1], ["joke", 2], ["prayAsk", 1], ["ask", 3]],
  amir: [["teach", 3], ["fact", 2], ["puzzle", 2], ["uni", 1], ["ask", 1]],
  nadine: [["riddle", 3], ["story", 2], ["draw", 3], ["school", 2], ["ask", 2]]
};
var NV_IDLEBAN = /^(toilet|nightT|shower|nightbath|dress|dressH|sleep|wake|fajrw|bedprep|van|alarm|cart|shop|away|back|bridge|nei|lie|out|goroom|appt)$/;
function nvIdleOK(S) {
  var e = S.e; if (nvQuiet(S) || e.chatting || S.ask || nvInConv(S) || !nvHomeE(e) || !nvNearP(S) || !nvCanSee(S, player)) return false;
  var J = S.job; if (J && (NV_IDLEBAN.test(J.id) || (J.sticky && !/^(cook|dinprep|bfprep|sew|meal|tea)$/.test(J.id)))) return false;
  return true;
}
function nvIdleTalk(S) {
  var now = absMin(), rt = performance.now(); if (rt - (S.idleRt || 0) < 8000) return; S.idleRt = rt;
  if (now < (S.cd.idle || 0) || !nvIdleOK(S)) return;
  var R = nvRel(S, NV_ST), p = 0.12 + (100 - S.b.social) / 400 + (R.c - 50) / 500 - R.a / 300; if (S.b.mood < 30) p *= 0.5; if (nvRnd(S, "idle") > p) return;
  var L = (NV_IDLE[S.P.voice] || []).filter(function (q) { return !(S.cd["idle_" + q[0]] && now < S.cd["idle_" + q[0]]); }); if (!L.length) return;
  var tot = 0; L.forEach(function (q) { tot += q[1]; });
  for (var tries = 0; tries < 3 && L.length; tries++) {
    var r = nvRnd(S, "idlek") * tot, i = 0; for (; i < L.length - 1; i++) { r -= L[i][1]; if (r <= 0) break; }
    var pick = L[i][0];
    if (nvIdleDo(S, pick, now)) { S.cd.idle = now + NVD.watch.idleMin + Math.floor(nvRnd(S, "idlec") * 20); S.cd["idle_" + pick] = now + 120; return; }
    tot -= L[i][1]; L.splice(i, 1);
  }
}
function nvIdleDo(S, k, now) {
  var tm = nvTm(now), D = S.day, v = S.P.voice;
  if (k == "ask") {
    if (!D.askSl && tm < 660) { D.askSl = 1; return nvSayAsk(S, "ask_slept", {}, { k: "slept", q: 1 }, 0); }
    if (!D.askHd && tm >= 1080 && tm < 1320) { D.askHd = 1; return nvSayAsk(S, "ask_howday", {}, { k: "howday", q: 1 }, 0); }
    if (nvRel(S, NV_ST).c > 45 && nvCan(S, "askHow", 300)) return nvSayAsk(S, "ask_how", {}, { k: "howP", q: 1 }, 0);
    return false;
  }
  if (k == "prayAsk") {
    var pk = nvLastPrayK(now); if (!pk) return false;
    var st = nvD0(now) + nvPrayT(pk); if (now - st < 20) return false;
    D.pAsk = D.pAsk || {}; if (D.pAsk[pk] || (S.sawPP && S.sawPP >= st) || (NV_JAMA && NV_JAMA.pl && NV_JAMA.pl.yes && NV_JAMA.pl.yes >= st)) return false;
    D.pAsk[pk] = 1; return nvSayAsk(S, "idle_prayAsk", { p: pk }, { k: "prayAsk", p: pk, q: 1 }, 0);
  }
  if (k == "tea") { if (tm < 900 || tm > 1320 || (NV_TEA && now - NV_TEA.t < 150) || nvBusy(S)) return false; return nvSayAsk(S, "idle_tea", {}, { k: "tea", q: 1 }, 0); }
  if (k == "teach") {
    if (/^(study|studyD)$/.test(nvJobId(S))) return false;
    var ks = Object.keys(S.P.subj || {}); if (!ks.length) return false;
    var sj = ks[Math.floor(nvRnd(S, "tsj") * ks.length) % ks.length];
    return nvSayAsk(S, "teachOffer", { x: S.P.subj[sj] }, { k: "teach", s: sj, q: 1 }, 0);
  }
  if (k == "puzzle") {
    if (S.b.puzzle < 35) return false;
    var a = nvRecall(S, function (m) { return m.k == "anom" && now - m.t < 1440; }, 1)[0]; if (!a) return false;
    return nvSayAsk(S, "puzzleTell", { x: a.x }, { k: "puzzle", q: 1 }, 0);
  }
  if (k == "riddle") { var t = nvLine2(S, "idle_riddle"); if (!t) return false; nvSay(S, t, 0); nvLater(1800, function () { nvRiddleAsk(S); }); return true; }
  if (k == "story") return nvSayAsk(S, "idle_story", {}, { k: "storyOffer", q: 1 }, 0);
  if (k == "draw") {
    var m = nvRecall(S, function (q) { return q.k == "act" && /^رسمتُ /.test(q.x) && now - q.t < 600; }, 1)[0];
    if (!m || S.odd.drawShown == m.t) return false; S.odd.drawShown = m.t;
    var x = m.x.replace(/^رسمتُ /, "").replace(/\.$/, "");
    return nvSayAsk(S, "idle_drawShow", { x: x }, { k: "drawGift", x: x, q: 1 }, 0);
  }
  if (k == "school") { if (nvDow(now) <= 4 && !D.back) return false; return nvSayAsk(S, "idle_school", {}, null, 0); }
  if (k == "uni") return nvSayAsk(S, "idle_uni", {}, null, 0);
  if (k == "advice") return nvSayAsk(S, "idle_advice", {}, null, 0);
  if (k == "prices") return nvSayAsk(S, "idle_prices", {}, null, 0);
  if (k == "joke") return nvSayAsk(S, "r_joke", {}, null, 0);
  if (k == "fact") return nvSayAsk(S, "idle_fact", {}, null, 0);
  return false;
}

// ---------------------------------------------------------------------
// 55) المتابعة كل نبضة: الغرفة، الخروج والعودة، تغير المهمة، الأسئلة التي لم يُجب عنها، الحمام، الكلام التلقائي
// ---------------------------------------------------------------------
function nvTrack(S) {
  if (S._sim || NV_SKIPPING) return;
  var now = absMin(), e = S.e, j = nvJobId(S);
  var hm = !S.away && nvHomeE(e), rk = hm ? hmRoomK(e) : "";
  if (rk != S.rk) { S.rkPrev = S.rk || ""; S.rk = rk; S.rkT = now; }
  if (S.hm == null) S.hm = hm;
  else if (hm != S.hm) {
    S.hm = hm;
    if (!hm) { S.leftT = now; S.outJ = j; S.outTrip = !!(S.away || (S.job && S.job.out)); }
    else if (S.outTrip || now - (S.leftT == null ? now : S.leftT) >= 15) S.backT = now;
  }
  if (j != S.jk) { var pj = S.jk; S.jk = j; try { nvJobChanged(S, pj, j, now); } catch (er) {} }
  if (S.day && S.day.sh && !S.day.shT) S.day.shT = now;
  if (S.ask && S.ask.t != null && now - S.ask.t > (S.ask.life || NVD.askMin)) { var q = S.ask; S.ask = null; if (q.q && S.P.voice == "karim" && nvNearP(S)) nvIgnore(S, true); }
  if (player) { nvBathCheck(S, now); nvIdleTalk(S); }
}
var _nvBrain3 = nvBrain;
nvBrain = function (S, dt) {
  try { nvTrackP(); } catch (er) {}
  var r = _nvBrain3.apply(this, arguments);
  try { nvTrack(S); } catch (er) { try { console.error(er); } catch (e2) {} }
  return r;
};

// ---------------------------------------------------------------------
// 56) سؤال الاستغراب صريحًا: إن لم تكن الجملة سؤالًا، يتبعها السؤال («لماذا تتبعني؟»)
// ---------------------------------------------------------------------
var NV_WHYK = { why_follow: "why_follow", why_bath: "why_bath", wherewas: "why_out", why_repeat: "why_repeat", drawGift: "why_draw" };
function nvAskFollow(S, ask, t) {
  var k = NV_WHYK[ask.k]; if (!k || /؟/.test(t)) return;
  nvLater(1600, function () { if (S.away || S.e.asleep || S.ask !== ask) return; var q = nvLine2(S, k); if (q) { nvSay(S, q, 0); ask.say = q; } });
}
// ---- «نادِ فلانًا»: ينادي ستيفن بصوت عالٍ؛ المنادى يجيب وقد يأتي، وإن كان غائبًا أخبره من سمع ----
NV_R.call = function (S, A) {
  var w = A.v && A.v.per && A.v.per.w;
  if (!w || w == S.name) {
    var far = !nvNear(S, 40) || hmRoomK(S.e) != hmRoomK(player), t = nvLine2(S, "r_heardYes");
    nvSocial(S, 1);
    if (far && !nvBusy(S) && nvHomeE(S.e) && nvHomeE(player) && nvRel(S, NV_ST).a < 60)
      return { t: t, loud: 1, after: function () { nvQueue(S, nvJob("come", "ذاهب إلى ستيفن", [nvG("player", "ذاهب إلى ستيفن"), nvD(function (S2) { nvFace(S2.e, player); return true; }), nvW(4, "واقف عند ستيفن")]), true); } };
    if (far) return { t: nvLine2(S, "r_callBusy") || t, loud: 1 };
    return t;
  }
  var O = NV[w]; if (!O) return "";
  var tg = O.away || !nvHomeE(O.e) ? "y_away" : O.e.asleep ? "y_sleep" : "";
  if (!tg) return "";
  return { t: nvLine2(S, "r_absent", { o: w, tg: tg }), loud: 1 };
};
// ---- «شغّل التلفاز»: يذهب إلى الطاولة ويأخذ الريموت ويشغله (إن كانت فيه كهرباء) ----
NV_R.tvOn = function (S) {
  if (!nvTvOK()) return nvLine2(S, "r_tvOn", { tg: "y_dead" });
  if (FUS.tv) return nvLine2(S, "r_tvOn", { tg: "y_already" });
  if (nvBusy(S) || !nvHomeE(S.e)) return nvLine2(S, "r_busy");
  S.didP = absMin();
  nvQueue(S, nvJob("tvfix", "يشغّل التلفاز", [nvG("fu:lvTable", "يأخذ جهاز التحكم"), nvD(function (S2) { if (!FUS.tv && nvTvOK()) { FUS.tv = 1; FUS.tvCh = nvTvPick(S2.P.voice == "nadine" ? 11 : (FUS.tvCh || 6)); nvSnd("tv", S2.e); fuClearCache("lvTV"); } return true; }, "يشغّل التلفاز")]), true);
  return nvLine2(S, "r_tvOn", { tg: "y_do" });
};
NV_DOMAP.tvfix = "idle";
// ---- «لقد عدتُ» ----
NV_R.back = function (S) { var b = NV_PH && NV_PH.backT != null && absMin() - NV_PH.backT < 30; nvSocial(S, 2); return nvLine2(S, b ? "r_back" : "odd_back"); };

// ---------------------------------------------------------------------
// 46b) كل سؤال أو عرض أو دعوة تقولها الشخصية لستيفن يبقى قائمًا دقائق: «نعم» و«لا» و«حسنًا» و«لا أدري» جواب له
//      والجواب يُنفَّذ فعلًا: «هل أقلي لك بيضتين؟ — نعم» فتقلي ليلى بيضتين حقيقيتين من الكرتونة وتضع الصحن على الطاولة،
//      «اجلس معي! — حسنًا» فتنتظر نادين أن يجلس قربها، و«لا» يُفهم ويُقبل أو يُعاتب بحسب الشخصية
// ---------------------------------------------------------------------
var NV_QK = /^(r_|g_|care_|obs_|odd_|ask_|do_|idle_|by_|ign_|woke|tvDead|unflushed|wetTowel|noShoes|matTaken|teachOffer|puzzleTell)/;
var NV_QX = /^(r_yesno|r_ok|r_idk|r_repeat|r_notUnd|r_far|r_callBusy|callback|knock|ign_ask|odd_rep|q_wh|q_noShow|r_hw$)/;
var NV_QOFF = /(تريد|تريدين|تحب|تحبين|تودّ|تود) (أن |أن أ|شيئًا|سندويش|شطيرة|كأس|شاي|كوب|صحن|ماء)|تريد (شايًا|ماءً|سندويشة|شطيرة|أن)|هل (نلعب|نرسم|نشاهد|نقرأ|نذهب|نصلي|تساعدني|تساعديني|تلعب|تأتي|تجلس|أحضر|أحضّر|أعد|أعدّ|أصنع|أرسم|أحكي|أقلي|أجلب|أصبّ|أصب)|أ(تساعدني|تلعب معي|تأتي|نلعب|أحضر|أقلي)|ألا (تريد|تأتي|تأكل|تجلس)/;
var NV_QINV = /(^|[\s،!.؟])(تعال|تعالي|تعالَ|اجلس معي|اجلسي معي|هيا ن|هيّا ن|ساعدني|ساعديني|العب معي|شاهد معي|صلِّ معنا|كُل معنا)/;
// آخر جملة سؤال في الكلام («… هل تريد سندويشة؟»)
function nvQSeg(t) { var m = String(t || "").match(/[^.!؟…]*؟/g); return m ? m[m.length - 1].replace(/^[\s«"(]+/, "").trim() : ""; }
function nvQType(t) {
  var s = String(t || ""), q = nvQSeg(s);
  if (q) {
    if (NV_QOFF.test(q)) return "offer";
    var w = q.replace(/^(يا [^،؟]+،\s*|ستيفن[،!]\s*|حبيبي[،!]\s*|بني[،!]\s*|إذن[،]?\s*|و|ف)/, "");
    if (/^(ماذا|لماذا|لمَ |لمَاذا|أين|كيف|مَن|من |متى|كم |ما |ما ب|أيّ |أي |بماذا|عمّ|ممّ|لمن)/.test(w)) return "wh";
    return "yn";
  }
  if (NV_QINV.test(s)) return "inv";
  return "";
}
// موضوع سؤال «نعم/لا» (ليتسق الجواب معه)
var NV_QTOP = [["ate", /(أكلتَ|أكلت شيئًا|أكلت؟|تغديت|تعشيت|فطرت|تناولت)/], ["hungry", /(جائع|جوعان|جائعة)/], ["thirsty", /(عطشان|شربتَ ماءً|شربت ماء)/], ["tired", /(متعب|تعبان|نعسان|مرهق)/],
  ["sad", /(حزين|زعلان|ما بك|ضايقك|أحد أزعجك)/], ["fine", /(بخير|على ما يرام|كل شيء جيد)/], ["prayed", /(صليتَ|صلّيت|صليت|توضأت)/], ["slept", /(نمتَ|نمت جيدًا|نمت؟)/],
  ["school", /(المدرسة|الدرس|الواجب|واجبك|الامتحان|دراستك)/], ["cold", /(بارد|البرد|تبرد|ترتجف)/], ["hot", /(الحر|حرّ|متعرق)/], ["heard", /(سمعت|سمعتني|تسمعني)/], ["love", /(تحبني|تحبينني|تحبه)/], ["hurt", /(تؤلمك|أصبت|يؤلمك|تألم)/], ["sure", /(متأكد|حقًا|صحيح)/]];
function nvQTop(t) { var q = nvQSeg(t) || String(t || ""); for (var i = 0; i < NV_QTOP.length; i++) if (NV_QTOP[i][1].test(q)) return NV_QTOP[i][0]; return ""; }
// ما الذي يُفعل إن قال «نعم»
var NV_QACT = [
  ["feed", /(جائع|جوعان|أقلي لك|أحضّر لك شيئًا تأكله|أعد لك شيئًا|أعدّ لك شيئًا|تأكل شيئًا|تريد أن تأكل|أحضر لك طعام|بيضتين|بيضًا)/],
  ["water", /(عطشان|كأس ماء|كأس من الماء|تشرب ماءً|تشرب ماء)/],
  ["tea", /(شايًا|الشاي|كأس شاي|استكانة)/],
  ["bring", /(أحضر لك شيئًا|أجلب لك شيئًا|أحضّر لك شيئًا)/],
  ["sand", /(سندويش|شطيرة)/],
  ["draw", /(أرسم لك|أرسمك)/],
  ["story", /(قصة|أحكي لك)/],
  ["hw", /((تساعدني|ساعدني|ساعديني).*(واجب|مسائل|مسألة|الرياضيات))|((واجب|مسائل|مسألة|الرياضيات).*(تساعدني|ساعدني))/],
  ["play", /(نلعب|لعبة|العب معي)/],
  ["sit", /(اجلس معي|اجلسي معي|شاهد معي|تجلس معي|تشاهد معي|اجلس هنا)/],
  ["pray", /(صلِّ معنا|نصلي جماعة|تصلي معنا|توضأ وتعال|هيا نصلي|صلِّ معي)/],
  ["eat", /(كُل معنا|تعال كُل|تأكل معنا|خذ صحنك|كُل معي)/],
  ["help", /(ساعدني|ساعديني|تساعدني|تساعديني)/],
  ["look", /(انظر|أرني|أريك|أخبرك به|دعني أرى|أتحسس)/],
  ["come", /(تعال|تعالي|تعالَ)/]
];
function nvQAct(S, k, t) {
  if (/^(do_hw|r_hw)/.test(k) && /تساعدني/.test(t)) return "hw";
  for (var i = 0; i < NV_QACT.length; i++) if (NV_QACT[i][1].test(t)) return NV_QACT[i][0];
  return "";
}
// يُستدعى من nvSay: هل كانت الجملة سؤالًا أو دعوة لستيفن؟ (سؤال خاص فُتح للتو يبقى هو الأَولى)
function nvQMark(S, txt) {
  var k = S._lx === txt ? S._lk || "" : "", c = S._lc || {}; S._lx = null; if (!k) return;
  if (NV_QX.test(k)) return;
  if (!(NV_QK.test(k) || (/^cv_/.test(k) && c.o === NV_ST))) return;
  if (S.ask && S.ask.k != "q" && S.ask.t != null && absMin() - S.ask.t < 0.6 && !S.ask.say) return;   // سؤال خاص فُتح قبل الجملة مباشرة
  if (!player || player.asleep || nvClarity(S.e, player, 0) < 0.3) return;
  var qt = nvQType(txt); if (!qt) return;
  S.ask = { k: "q", t: absMin(), say: txt, lk: k, qt: qt, top: nvQTop(txt), act: nvQAct(S, k, txt), life: qt == "wh" ? 4 : 6, x: nvQSeg(txt) };
}
// صلاحية السؤال القائم الآن: انتهت مدته، أو ابتعد ستيفن كثيرًا، أو تغير الموقف الذي سُئل فيه
function nvAskOk(S, a) {
  if (!a || a.t == null) return false;
  var now = absMin(); if (now - a.t > (a.life || NVD.askMin)) return false;
  if (a.k == "why_bath") return now - a.t < 4 && S.rk == (a.rk || S.rk) && !!player && nvClarity(S.e, player, 0) >= 0.2;
  if (a.k == "q" || a.k == "care") return !!player && !player.asleep && nvClarity(S.e, player, 0) >= 0.2;
  return true;
}

// ---- أجوبة السؤال العام ----
function nvQVal(a, it) { return a == "ok" ? (it.qt == "wh" ? "ok" : "yes") : a; }
NV_ASKR.q = function (S, a, ask) {
  var v = nvQVal(a, ask), qt = ask.qt, c = { tg: "t_" + (ask.top || "x") + " qt_" + qt, x: ask.x };
  if (qt == "wh") {
    if (v == "idk") return nvLine2(S, "q_whIdk", c);
    if (v == "none") return nvLine2(S, "q_whNone", c);
    return nvLine2(S, "q_whYN", c);
  }
  if (v == "idk") { if (ask.top == "sad" || ask.top == "fine") return nvSadAsk(S, "y_idk"); return nvLine2(S, qt == "yn" ? "q_ynIdk" : "q_offerIdk", c); }
  if (v == "yes") return nvQYes(S, ask, c);
  return nvQNo(S, ask, c);
};
// «لا أدري» أو «لا» عن الحال: الأم تسأل لماذا، والأب يقترب، وأمير يقلق بصمت
function nvSadAsk(S, tg) {
  nvRelAdd(S, NV_ST, 0, 1, 0, 0, ""); if (S.P.voice == "layla") S.b.stress = nvC(S.b.stress + 4);
  var t = nvLine2(S, "q_sadAsk", { tg: tg });
  return { t: t, ask: { k: "sadWhy", t: absMin(), say: t } };
}
function nvQYes(S, ask, c) {
  var act = ask.act, v = S.P.voice, qt = ask.qt;
  nvRelAdd(S, NV_ST, 1, 0, 0, -1, ""); nvSocial(S, 3);
  if (act == "bring") act = PS.hunger < 55 ? "feed" : "tea";
  if (act == "feed") return nvQFeed(S);
  if (act == "water") return nvQWater(S);
  if (act == "tea") { if ((v == "layla" || v == "karim") && !nvBusy(S)) { nvQueue(S, nvJobTea(S)); S.didP = absMin(); return nvLine2(S, "r_teaYes"); } return nvLine2(S, "q_askMom", { tg: "y_tea" }); }
  if (act == "sand") return nvQSand(S);
  if (act == "draw" && v == "nadine") return nvQDraw(S);
  if (act == "story" && NV_ASKR.storyOffer) return NV_ASKR.storyOffer(S, "yes", ask);
  if (act == "hw" && v == "nadine") return nvMathAsk(S);
  if (act == "play" && v == "nadine") { var r = nvRiddleQ(S); return { t: (nvLine2(S, "q_playYes") + " " + r.t).trim(), ask: r.ask }; }
  if (act == "pray") { if (NV_JAMA && NV_JAMA.pl) { NV_JAMA.pl.yes = absMin(); return nvLine2(S, "r_jamaYes"); } nvInvSet(S, "come", 6); return nvLine2(S, "q_invYes", c); }
  if (act == "eat") { if (NV_MEAL && NV_MEAL.st == "ready") { NV_PMEAL = NV_PMEAL || { k: NV_MEAL.k, t: absMin() }; NV_PMEAL.yes = absMin(); return nvLine2(S, "r_mealCome"); } nvInvSet(S, "come", 6); return nvLine2(S, "q_invYes", c); }
  if (act == "sit") { nvInvSet(S, "sit", 6); return nvLine2(S, "q_sitYes", c); }
  if (act == "help" || act == "look" || act == "come") { nvInvSet(S, act, 6); return nvLine2(S, act == "help" ? "q_helpYes" : "q_invYes", c); }
  if (qt == "inv") { nvInvSet(S, "come", 6); return nvLine2(S, "q_invYes", c); }
  if (qt == "offer") return nvLine2(S, "q_offerYes", c);
  if (ask.top == "fine") return nvLine2(S, "q_ynYes", c);
  if (ask.top == "sad" || ask.top == "hurt") { if (ask.top == "sad") return nvSadAsk(S, "y_yes"); }
  if (ask.top == "tired" && (v == "layla" || v == "karim")) S.b.stress = nvC(S.b.stress + 2);
  return nvLine2(S, "q_ynYes", c);
}
function nvQNo(S, ask, c) {
  var act = ask.act, v = S.P.voice, qt = ask.qt;
  if (act == "pray") { if (v == "karim") { nvRelAdd(S, NV_ST, 0, 0, -1, 3, ""); S.b.mood = nvC(S.b.mood - 2); } return nvLine2(S, "r_jamaNo"); }
  if (act == "hw" && v == "nadine") { S.b.mood = nvC(S.b.mood - 3); nvRelAdd(S, NV_ST, -1, 0, 0, 1, ""); }
  if (act == "sit" || act == "play" || act == "draw" || act == "story") { if (v == "nadine") { S.b.mood = nvC(S.b.mood - 4); nvRelAdd(S, NV_ST, -1, 0, 0, 2, "رفض ستيفن أن يلعب معي."); } }
  if (qt == "inv") return nvLine2(S, "q_invNo", c);
  if (qt == "offer") return nvLine2(S, "q_offerNo", c);
  if (ask.top == "fine") return nvSadAsk(S, "y_no");
  return nvLine2(S, "q_ynNo", c);
}

// ---- دعوة قائمة: تنتظر الشخصية أن يأتي ستيفن (أو يجلس قربها) فعلًا ----
function nvInvSet(S, k, m) { S.inv = { k: k, t: absMin(), m: m || 6, rk: S.rk }; }
function nvInvCheck(S, now) {
  var I = S.inv; if (!I || nvQuiet(S) || !player) return;
  if (player.asleep) { S.inv = null; return; }
  var d = nvNear(S, I.k == "sit" ? 3.6 : 2.6);
  if (d && (I.k != "sit" || player.seat || player.pose == "sit")) {
    S.inv = null; nvSocial(S, 6); S.b.mood = nvC(S.b.mood + 3); nvRelAdd(S, NV_ST, 1, 0, 0, -1, "");
    if (I.k == "sand") { nvSandGive(S); return; }
    if (I.k == "help") { S.b.stress = nvC(S.b.stress - 5); nvMem(S, "act", "جاء ستيفن يساعدني.", { who: NV_ST, s: 0.3 }); }
    if (I.k == "sit") nvMem(S, "act", "جلس ستيفن معي.", { who: NV_ST, s: 0.25 });
    var t = nvLine2(S, I.k == "sit" ? "q_joinSit" : I.k == "help" ? "q_helpCame" : "q_came", { tg: "k_" + I.k });
    nvLater(600, function () { nvSay(S, t, 0); S.lastSaid = t; });
    return;
  }
  if (now - I.t > I.m) {
    S.inv = null;
    if (!nvHomeE(player) || !nvHomeE(S.e) || nvBusy(S) || S.e.asleep) return;
    nvRelAdd(S, NV_ST, 0, 0, 0, S.P.voice == "nadine" ? 3 : 1, "");
    if (S.P.voice == "nadine") S.b.mood = nvC(S.b.mood - 3);
    if (nvClarity(S.e, player, 1) >= 0.25 && nvCan(S, "noShow", 20)) nvSay(S, nvLine2(S, "q_noShow", { tg: "k_" + I.k }), 1);
  }
}
var _nvTrack4 = nvTrack;
nvTrack = function (S) { _nvTrack4.apply(this, arguments); try { nvInvCheck(S, absMin()); } catch (er) { try { console.error(er); } catch (e2) {} } };

// ---- كريم عند العربة: «هل تريد سندويشة؟ — نعم» يلف له شطيرة ساخنة فيأكلها ستيفن ----
function nvQSand(S) {
  var atCart = nvJobId(S) == "cart";
  if (!atCart) return nvLine2(S, "q_sandHome");
  if (nvNear(S, 3.2)) { nvLater(2600, function () { nvSandGive(S); }); return nvLine2(S, "q_sandYes"); }
  nvInvSet(S, "sand", 8); return nvLine2(S, "q_sandFar");
}
function nvSandGive(S) {
  if (!player || player.asleep) return;
  PS.hunger = pClamp(PS.hunger + 30); PS.thirst = pClamp(PS.thirst - 3); plHudT = 0;
  try { gameLog("أعطاك كريم شطيرة فلافل ساخنة من العربة، بالطحينة والمخلل، فأكلتها. الشبع +30."); } catch (er) {}
  nvMem(S, "act", "أعطيتُ ستيفن شطيرة فلافل من العربة.", { who: NV_ST, s: 0.3 }); S.b.mood = nvC(S.b.mood + 4);
  var t = nvLine2(S, "q_sandGive"); nvSay(S, t, 0); S.lastSaid = t;
}

// ---- ستيفن جائع: ليلى تقلي له بيضتين (أو كريم إن غابت)، وإلا خبز وجبن على الطاولة ----
// هل على طاولة المطبخ ما يؤكل فعلًا؟ (خبز، جبن، زيتون، لبنة، قدر فيه طبخ، صحن فيه أكل)
function nvTableEats() { return nvAllIn("ktTable", function (z) { var k = fuIK(z), s = FUST[z] || {}; return /^(cheese|olives|labneh|butter)$/.test(k) || /^(kt_pita|kt_toastbag)$/.test((PKDEF[z] || {}).item) || (s.nvDish && s.nvDish.por > 0) || !!s.food; }, 0).length > 0; }
function nvCook(S) { return S.P.voice == "layla" || S.P.voice == "karim"; }
function nvQFeed(S) {
  var M = NV_MEAL, now = absMin();
  if (M && M.st == "ready" && now - M.ready < 50 && nvTableEats()) { NV_PMEAL = NV_PMEAL || { k: M.k, t: now }; NV_PMEAL.yes = now; return nvLine2(S, "r_imhungry", { tg: "y_ready" }); }
  if (M && M.st == "prep") return nvLine2(S, "r_imhungry", { tg: "y_prep", d: M.n || NV_MEALN[M.k] });
  if (!nvCook(S)) {
    var C = NV.layla && !NV.layla.away && nvHomeE(NV.layla.e) ? NV.layla : NV.karim && !NV.karim.away && nvHomeE(NV.karim.e) ? NV.karim : null;
    if (C && !nvBusy(C) && !C.e.asleep && nvJobId(C) != "feedP") { nvLater(2500, function () { if (nvJobId(C) == "feedP") return; nvQueue(C, nvJobFeedP(C)); nvSay(C, nvLine2(C, "q_feedHeard"), 1); }); return nvLine2(S, "q_feedTell", { tg: C.P.voice == "layla" ? "y_mom" : "y_dad" }); }
    var L = nvFridgeEats(); return nvLine2(S, "r_imhungry", L.length ? { tg: "y_fridge", x: L.join(" و") } : { tg: "y_empty" });
  }
  if (nvJobId(S) == "feedP") return nvLine2(S, "q_feedBusy");
  if (nvBusy(S) || S.job && S.job.pray) return nvLine2(S, "q_feedLater");
  nvQueue(S, nvJobFeedP(S)); S.didP = now;
  nvMem(S, "act", "قال لي ستيفن إنه جائع، فذهبتُ أحضّر له شيئًا يأكله.", { who: NV_ST, s: 0.35 });
  return nvLine2(S, "q_feedYes");
}
function nvEggs() { return nvItems("kt_egg").filter(function (z) { var s = FUST[z] || {}; return !nvBad(z) && !nvFrozen(z) && !s.crk; }); }
function nvPanGet(S) {
  var ok = function (z) { var s = FUST[z] || {}; return !s.dirty && !s.eggs && nvOnStove(z) < 0; };
  var id = nvFindK("pan", ok);
  if (!id) { id = nvFindK("pan", function (z) { var s = FUST[z] || {}; return !s.eggs && nvOnStove(z) < 0; }); if (id) nvWashOne(S, id); }
  if (id) nvGrab(S, id); return id;
}
function nvCleanPlate(S) {
  var id = nvPlate(S); if (id) return id;
  id = nvInCt("ktSink", function (z) { return fuIK(z) == "plate" && !(FUST[z] || {}).food; }); if (id) { nvWashOne(S, id); fuSt(id).dirty = 0; }
  return id;
}
function nvJobFeedP(S) {
  var lbl = nvGv(S, "يقلي بيضتين لستيفن");
  return nvJob("feedP", lbl, nvLitIn(S, "kitchen").concat([
    nvG("fridge", nvGv(S, "يفتح الثلاجة")),
    nvD(function (S2, J) {
      nvSnd("fridge", S2.e); var eg = nvEggs(); J.n = Math.min(2, eg.length);
      if (!J.n) { J.alt = 1; return true; }
      for (var i = 0; i < J.n; i++) nvEatUp(eg[i]);
      if (eg.length - J.n <= 2) nvWantBuy(S2, "kt_carton", "بيض");
      return true; }, nvGv(S, "يُخرج البيض")),
    nvWhen(nvG("stove", nvGv(S, "يضع المقلاة على النار")), function (S2, J) { return !J.alt; }),
    nvWhen(nvD(function (S2, J) {
      J.pan = nvPanGet(S2); if (!J.pan) { J.alt = 1; J.noPan = 1; return true; }
      J.bur = nvBurnerOn(S2, J.pan, 2); if (!J.bur) { J.alt = 1; nvDrop(S2, J.pan, "ktCounter", 0); return true; }
      var oil = nvItem("kt_sunoil") || nvItem("kt_olive"); J.oilK = oil ? PKDEF[oil].item : ""; J.oil = 0;
      if (oil && hmUse(oil, 10)) J.oil = 10; else nvWantBuy(S2, "kt_sunoil", "زيت");
      if (oil && nvLow(J.oilK)) nvWantBuy(S2, J.oilK);
      var st = fuSt(J.pan); st.oil = J.oil; FUICO2 = {}; nvSnd("gas", S2.e); return true; }, nvGv(S, "يصب الزيت في المقلاة")), function (S2, J) { return !J.alt; }),
    nvWhen(nvW(4, nvGv(S, "يقلي بيضتين لستيفن")), function (S2, J) { return !J.alt; }),
    nvD(function (S2, J) {
      if (J.alt) return true;
      nvBurnerOff(S2, J.pan); var bi = nvOnStove(J.pan); if (bi >= 0) FUC.ktStove.s[bi].slots = [];
      var salt = nvItem("kt_sp_salt"), sp = {}; if (salt && hmUse(salt, 1)) sp.kt_sp_salt = 1;
      J.pl = nvCleanPlate(S2);
      if (!J.pl) { J.noPlate = 1; nvPut(J.pan, "ktCounter", 0); fuSt(J.pan).eggs = J.n; fuSt(J.pan).cook = 1; FUICO2 = {}; return true; }
      var f = { eggs: J.n, type: "fried", cook: 1, oil: Math.min(J.oil, 6 + J.n * 2), oilK: J.oilK || "kt_sunoil", sp: sp, stick: J.oil ? 0 : 1, t: absMin() };
      var ps = fuSt(J.pl); ps.food = f; ps.dirty = 0; fuSt(J.pan).oil = Math.max(0, J.oil - f.oil);
      nvDirty(J.pan); FUICO2 = {}; return true; }, nvGv(S, "يغرف البيض في صحن")),
    nvWhen(nvD(function (S2, J) {
      var p = nvItem("kt_pita") || nvItem("kt_toastbag"), ch = nvFridgeK("cheese"), lb = nvFridgeK("labneh"), ol = nvFridgeK("olives");
      J.parts = []; if (p) { nvToTable(S2, p); J.parts.push("الخبز"); }
      [[ch, "الجبن"], [lb, "اللبنة"], [ol, "الزيتون"]].forEach(function (q) { if (q[0] && J.parts.length < 3) { nvToTable(S2, q[0]); J.parts.push(q[1]); } });
      J.pl = nvCleanPlate(S2); if (J.pl && J.parts.length) nvToTable(S2, J.pl);
      if (!p) nvWantBuy(S2, "kt_pita"); if (!ch && !lb) nvWantBuy(S2, "kt_cheese");
      return true; }, nvGv(S, "يُخرج الخبز والجبن")), function (S2, J) { return !!J.alt; }),
    nvG("fu:ktTable", nvGv(S, "يضع الصحن على الطاولة")),
    nvD(function (S2, J) {
      if (!J.alt && J.pl) { nvToTable(S2, J.pl); var fk = nvFindK("fork", function (z) { var f0 = nvFind(z); return !(FUST[z] || {}).dirty && f0 && f0.k != "ktTable"; }); if (fk) nvToTable(S2, fk); }
      var key = J.alt ? (J.parts && J.parts.length ? "q_feedAlt" : "q_feedNone") : J.noPlate ? "q_feedPan" : "q_feedReady";
      var c = { x: J.parts && J.parts.length ? J.parts.join(" و") : "", n: J.n };
      nvMem(S2, "act", J.alt ? (J.parts && J.parts.length ? "لم أجد بيضًا، فوضعتُ لستيفن " + c.x + " على الطاولة." : "أردتُ أن أطعم ستيفن، لكن لا شيء في المطبخ.") : "قليتُ لستيفن " + (J.n == 1 ? "بيضة" : "بيضتين") + " ووضعتُ الصحن على الطاولة.", { who: NV_ST, s: 0.4 });
      var t = nvLine2(S2, key, c); if (t) { nvSay(S2, t, 1); S2.lastSaid = t; }
      NV_FEDP = { t: absMin(), by: S2.name, pl: J.pl || "" };
      return true; })
  ]).concat(nvLitOut(S, "kitchen")), { urgent: 0 });
}
var NV_FEDP = null;
// ---- ستيفن عطشان: كاسة ماء من حنفية المطبخ، تُعطى في يده إن كانت حرة، وإلا على الطاولة ----
function nvQWater(S) {
  if (!nvCook(S) && S.P.voice != "amir") return nvLine2(S, "q_waterSelf");
  if (nvBusy(S) || S.job && S.job.pray) return nvLine2(S, "q_waterSelf");
  nvQueue(S, nvJobWaterP(S)); return nvLine2(S, "q_waterYes");
}
function nvJobWaterP(S) {
  return nvJob("waterP", nvGv(S, "يصب كأس ماء لستيفن"), nvLitIn(S, "kitchen").concat([
    nvG("ksink", nvGv(S, "يصب كأس ماء")),
    nvD(function (S2, J) {
      J.g = nvInCt("ktSink", function (z) { return fuIK(z) == "glass" && !(FUST[z] || {}).dirty && !((FUST[z] || {}).fill > 0); }) || nvFindK("glass", function (z) { var s = FUST[z] || {}; return !s.dirty && !(s.fill > 0); });
      if (!J.g) return true; nvGrab(S2, J.g); if (!nvTap(S2, "ktTap", 1)) return "end"; wtDraw(0.2, !wtCold()); return true; }),
    nvW(0.5, nvGv(S, "يملأ الكأس")),
    nvD(function (S2, J) { nvTap(S2, "ktTap", 0); if (J.g) { fuSt(J.g).fill = 200; FUICO2 = {}; } return true; }),
    nvD(function (S2, J) {
      if (!J.g) { nvSay(S2, nvLine2(S2, "q_waterNoGlass"), 0); return true; }
      if (!player || player.asleep || !nvHomeE(player)) { nvToTable(S2, J.g); return true; }
      var e = S2.e, rt = performance.now(); if (J.w0 == null) J.w0 = rt;
      if (nvNear(S2, NVD.handR)) {
        var h = plFreeHand();
        if (h) { var sl = nvCarry(S2), i = sl.indexOf(J.g); if (i >= 0) sl[i] = null; PS.hands[h] = { key: PKDEF[J.g].item, id: J.g }; plHudT = 0; FUICO2 = {}; var t = nvLine2(S2, "q_waterGive"); nvSay(S2, t, 0); S2.lastSaid = t; nvMem(S2, "act", "أعطيتُ ستيفن كأس ماء.", { who: NV_ST, s: 0.25 }); return true; }
        nvToTable(S2, J.g); nvSay(S2, nvLine2(S2, "q_waterTable"), 0); return true;
      }
      if (rt - J.w0 > 25000) { nvToTable(S2, J.g); nvSay(S2, nvLine2(S2, "q_waterTable"), 1); return true; }
      if (!e.path || rt - (J.rt || 0) > 2500) { J.rt = rt; var T = nvNearSpot(S2, player); if (T) nvGoTo(e, T); }
      return false; }, nvGv(S, "يحمل كأس الماء إلى ستيفن"))
  ]).concat(nvLitOut(S, "kitchen")));
}
// ---- نادين ترسم لستيفن ثم تهديه الرسمة ----
function nvQDraw(S) {
  if (nvBusy(S)) return nvLine2(S, "q_feedLater");
  var J = nvJobDraw(S, 12, false);
  J.s.push(nvD(function (S2, J2) {
    var w = J2.what || "رسمة"; S2.inv = null;
    var t = nvLine2(S2, "q_drawDone", { x: w });
    if (player && nvHomeE(player) && nvClarity(S2.e, player, 1) >= 0.3) { nvSay(S2, t, 1); S2.lastSaid = t; S2.ask = { k: "drawGift", t: absMin(), say: t, x: w }; }
    return true; }));
  nvQueue(S, J); return nvLine2(S, "q_drawYes");
}
// ---- نادين: «هل تساعدني في الواجب؟ — نعم»: مسألة حقيقية بأزرار جواب ----
function nvMathAsk(S) {
  var r = mul(Math.floor(absMin()) + 31), a = 3 + Math.floor(r() * 9), b = 2 + Math.floor(r() * 8), op = r() < 0.5 ? "×" : "+", ans = op == "×" ? a * b : a + b;
  var O = [ans, ans + (1 + Math.floor(r() * 3)), Math.max(1, ans - (1 + Math.floor(r() * 4)))];
  var t = (nvLine2(S, "q_hwYes") + " " + nvLine2(S, "q_hwQ", { x: a + " " + op + " " + b })).trim();
  return { t: t, ask: { k: "math", t: absMin(), say: t, ans: ans, o: O, s: a + " " + op + " " + b } };
}
NV_ASKR.math = function (S, a, ask) {
  var v = parseInt(a, 10);
  if (v === ask.ans) { S.b.mood = nvC(S.b.mood + 5); S.b.stress = nvC(S.b.stress - 4); nvRelAdd(S, NV_ST, 2, 1, 1, 0, "ساعدني ستيفن في واجب الرياضيات."); nvMem(S, "act", "ساعدني ستيفن في مسألة " + ask.s + ".", { who: NV_ST, s: 0.3 }); return nvLine2(S, "q_hwRight", { x: ask.s, n: ask.ans }); }
  if (a == "idk") return nvLine2(S, "q_hwIdk");
  return nvLine2(S, "q_hwWrong", { x: ask.s, n: isNaN(v) ? "" : v });
};
// ---- أسئلة الاهتمام بحاله: الجواب بحسب السؤال («هل أنت جائع؟ — نعم» تطبخ له، «هل أنت عطشان؟ — نعم» تصب له ماءً) ----
NV_ASKR.care = function (S, a, ask) {
  var k = ask.ck || "", y = a == "yes" || a == "ok";
  if (k == "hungry") return y ? nvQFeed(S) : nvLine2(S, "q_careNotHungry");
  if (k == "thirsty") return y ? nvQWater(S) : nvLine2(S, "q_careNotThirsty");
  if (k == "hurt") { if (a == "yes") { if (S.P.voice == "layla") S.b.stress = nvC(S.b.stress + 6); return nvLine2(S, "q_careHurtYes"); } return nvLine2(S, "r_careFine"); }
  if (k == "sleepy" && a == "no") return nvLine2(S, "q_careNotSleepy");
  if ((k == "cold" || k == "hot") && a == "no") return nvLine2(S, "q_careNot", { tg: "y_" + k });
  return nvLine2(S, a == "fine" || a == "no" ? "r_careFine" : "r_careOk");
};

// ---------------------------------------------------------------------
// 57) صدق الموقف: المدرسة، والاعتذار عن ذنب بعينه، والأغراض التي في يد ستيفن أو يعطيها
// ---------------------------------------------------------------------
// ستيفن في الصف 11 في ثانوية الصفصاف (اللوربوك): الدوام من الأحد إلى الخميس 08:00 إلى 10:45، والمشي إليها 07:40 إلى 07:55
function nvPSch(now) { var tm = nvTm(now); if (!nvSchool(now)) return "off"; if (tm < 420) return "early"; if (tm < 475) return "pre"; if (tm < 645) return "class"; return "after"; }
function nvPSick() { return PS.bt > 37.8 || PS.pain > 35 || !!(PS.injuries && PS.injuries.length); }
var NV_PSCH = null;   // { d, why, ok } : سبب بقاء ستيفن في البيت وقت الدوام اليوم، وهل قبلوه
function nvSchCheck(S, now) {
  if (!player || S.e.asleep) return false;
  var atCart = nvJobId(S) == "cart" && !nvHomeE(player) && Math.hypot(S.e.x - player.x, S.e.y - player.y) < 14 && (player.floor || 0) == 0;
  if (!atCart && (!nvHomeE(player) || !nvHomeE(S.e) || nvBusy(S))) return false;
  var ph = nvPSch(now), v = S.P.voice, D = S.day, tm = nvTm(now), d0 = nvD0(now);
  if (ph == "pre" && tm >= 460 && (v == "layla" || v == "karim") && !D.schR && !NV_ESC) {
    D.schR = 1; return nvSayAsk(S, "sch_late", {}, null, 500);
  }
  if (ph != "class" || D.schW) return false;
  if (NV_PSCH && NV_PSCH.d == d0 && NV_PSCH.ok) return false;   // قبلوا عذره اليوم
  if (NV_ESC) return false;
  D.schW = 1;
  var back = NV_PH && NV_PH.backT != null && now - NV_PH.backT < 20 && tm - 20 > 475;
  nvMem(S, "anom", (back ? "عاد ستيفن إلى البيت وقت الدوام، الساعة " : "ستيفن في البيت وقت الدوام، الساعة ") + nvHM(now) + ".", { who: NV_ST, s: 0.7 });
  S.b.puzzle = nvC(S.b.puzzle + 6); if (v == "layla") S.b.stress = nvC(S.b.stress + 8);
  return nvSayAsk(S, "sch_home", { tg: back ? "y_back" : "" }, { k: "whyHome", q: 1 }, 500);
}
NV_ASKR.whyHome = function (S, a) {
  var v = S.P.voice, d0 = nvD0(absMin()), sick = nvPSick(), K = NV.karim, R = nvRel(S, NV_ST);
  NV_PSCH = { d: d0, why: a, ok: 0 };
  if (a == "sick") {
    if (sick || (v == "layla" && R.t > 45) || v == "amir") { NV_PSCH.ok = 1; nvMem(S, "event", "ستيفن مريض اليوم فلم يذهب إلى المدرسة.", { who: NV_ST, s: 0.5 }); if (v == "layla") S.b.stress = nvC(S.b.stress + 4); return nvLine2(S, "sch_sickOk", { tg: sick ? "y_real" : "" }); }
    nvRelAdd(S, NV_ST, 0, -4, 0, 4, "قال ستيفن إنه مريض، ولا أظنه مريضًا.");
    if (v == "karim") return nvEscStart(S, "sch_sickNo");
    return nvLine2(S, "sch_sickDoubt");
  }
  if (a == "holiday") {
    nvRelAdd(S, NV_ST, 0, -6, -1, 6, "كذب علي ستيفن وقال إن اليوم عطلة.");
    nvOffense(S, "lie", "قال إن اليوم عطلة وهو ليس كذلك");
    if (v == "karim") return nvEscStart(S, "sch_lie");
    return nvLine2(S, "sch_lie");
  }
  if (a == "skip") { nvRelAdd(S, NV_ST, 0, -2, -2, v == "karim" ? 8 : 4, "قال ستيفن إنه لا يريد الذهاب إلى المدرسة."); if (v == "layla") S.b.stress = nvC(S.b.stress + 6); }
  // تأخر أو لا يريد: الأب يأخذه بنفسه، والأم تستعجله أو تنادي أباه
  if (v == "karim") return nvEscStart(S, a == "skip" ? "sch_skip" : "sch_lateGo");
  // ليلى تنادي كريم (وإن كان عند العربة أمام الباب تخرج إليه)، فيأتي ويأخذه بنفسه
  if (v == "layla" && K && !K.away && !K.e.asleep && (!nvBusy(K) || nvJobId(K) == "cart") && !nvBusy(S)) {
    var cart = nvJobId(K) == "cart";
    nvQueue(S, nvJob("callK", "تنادي كريم", [
      nvWhen(nvG("door", "تذهب إلى الباب لتنادي كريم"), function () { return cart; }),
      nvD(function (S2) { nvSay(S2, nvLine2(S2, "sch_callDad"), 2); nvMem(S2, "act", "ناديتُ كريم لأن ستيفن لم يذهب إلى المدرسة.", { who: NV_ST, s: 0.4 }); nvLater(2000, function () { if (!NV_ESC && player && nvHomeE(player)) { var t = nvEscStart(K, "sch_dadComes"); if (t) nvSay(K, typeof t == "string" ? t : t.t, 1); } }); return true; }),
      nvW(2, "تنتظر كريم")
    ]), true);
    return nvLine2(S, a == "skip" ? "sch_skip" : "sch_lateGo");
  }
  return nvLine2(S, a == "skip" ? "sch_skip" : "sch_lateGo");
};
// ---- كريم يمشي مع ستيفن إلى ثانوية الصفصاف: يمشي أمامه، ويقف وينادي إن تأخر، ويرجع إن هرب ----
var NV_ESC = null;
function nvEscStart(S, key) {
  if (NV_ESC || (nvBusy(S) && nvJobId(S) != "cart")) return nvLine2(S, key);
  if (nvJobId(S) == "cart") nvAbort(S);   // يترك العربة دقائق ويمشي معه
  NV_ESC = { by: S.name, t: absMin() };
  nvMem(S, "act", "أخذتُ ستيفن إلى المدرسة بنفسي.", { who: NV_ST, s: 0.5 });
  nvQueue(S, nvJobEscort(S), true);
  return nvLine2(S, key);
}
function nvJobEscort(S) {
  return nvJob("escort", "يأخذ ستيفن إلى المدرسة", [nvG("player", "يذهب إلى ستيفن"), nvD(function (S2) { nvFace(S2.e, player); return true; })].concat(nvOutSteps(S), [
    nvD(function (S2, J) {
      var e = S2.e, now = absMin(), rt = performance.now();
      if (!J.T) { J.T = nvSpot("b:hs", S2); J.t0e = now; J.near = now; if (!J.T) return "fail"; }
      if (!player || player.asleep) return true;
      var same = (e.floor || 0) == (player.floor || 0) && bAt(e.x, e.y) === bAt(player.x, player.y), d = same ? Math.hypot(e.x - player.x, e.y - player.y) : 999;
      var atS = Math.hypot(e.x - J.T.x, e.y - J.T.y) < 4 && (e.floor || 0) == (J.T.f || 0);
      if (d < 14) J.near = now;
      if (atS && d < 16) { J.ok = 1; return true; }
      if (now - J.near > 6 || now - J.t0e > 45) { J.lost = 1; return true; }
      if (d > 11) { if (e.path) e.path = null; nvFace(e, player); if (rt - (J.callRt || 0) > 7000) { J.callRt = rt; nvSay(S2, nvLine2(S2, "esc_wait"), 1); } return false; }
      if (!e.path || rt - (J.rt || 0) > 4000) { J.rt = rt; nvGoTo(e, J.T); }
      return false; }, "يمشي مع ستيفن إلى ثانوية الصفصاف"),
    nvD(function (S2, J) {
      var d0 = nvD0(absMin());
      if (J.ok) { NV_PSCH = { d: d0, why: "esc", ok: 1, sch: 1 }; nvSay(S2, nvLine2(S2, "esc_done"), 0); nvMem(S2, "act", "أوصلتُ ستيفن إلى باب ثانوية الصفصاف.", { who: NV_ST, s: 0.45 }); S2.b.mood = nvC(S2.b.mood + 2); }
      else { nvRelAdd(S2, NV_ST, -2, -6, -2, 14, "هرب مني ستيفن وأنا آخذه إلى المدرسة."); nvOffense(S2, "run", "هرب وأنا آخذه إلى المدرسة"); S2.b.mood = nvC(S2.b.mood - 6); nvSay(S2, nvLine2(S2, "esc_lost"), 2); nvMem(S2, "anom", "هرب ستيفن وأنا آخذه إلى المدرسة!", { who: NV_ST, s: 0.8 }); }
      NV_ESC = null; return true; }),
    nvG("door", "يعود إلى البيت")
  ], nvInSteps(S)), { sticky: 1, out: 1, end: function () { NV_ESC = null; } });
}
var _nvSaw5 = nvSawPlayer;
nvSawPlayer = function (S, now, gap) {
  _nvSaw5.apply(this, arguments);
  if (!player || player.asleep || nvQuiet(S) || S.e.chatting || nvInConv(S)) return;
  try { if (!nvSchCheck(S, now)) nvHeldCheck(S, now); } catch (er) { try { console.error(er); } catch (e2) {} }
};
// «كيف كانت دراستك اليوم؟» قبل الدوام أو أثناءه أو بعده، والجامعة لأمير
var _nvRWork5 = NV_R.work;
NV_R.work = function (S, A) {
  var v = S.P.voice, now = absMin(), ph = nvPSch(now);
  if (v == "nadine") { if (ph == "early" || ph == "pre") return nvLine2(S, "r_studyPre"); if (ph == "class") return nvLine2(S, "r_studyIn"); }
  return _nvRWork5.apply(this, arguments);
};
// «نذهب معًا إلى ثانوية الصفصاف»: نادين في المدرسة نفسها، والأهل يعرفون الدوام، والعطلة تثير السؤال
var _nvGoT5 = nvGoTogether;
nvGoTogether = function (S, pl, tm) {
  if (pl && pl.b == "hs") {
    var v = S.P.voice, t2 = nvTm(tm.a), sch = nvSchool(tm.a), c = { pl: pl.n, x: tm.lbl };
    if (sch && t2 >= 420 && t2 < 645) {
      if (v == "nadine") { S.day.walkP = 1; nvMem(S, "told", "اتفقتُ مع ستيفن أن نمشي معًا إلى المدرسة.", { who: NV_ST, s: 0.4 }); }
      return nvLine2(S, "r_goSchoolDay", { tg: t2 < 475 ? "y_pre" : "y_in", pl: pl.n, x: tm.lbl });
    }
    var t = nvLine2(S, "r_goSchoolOff", { tg: sch ? (t2 >= 645 ? "y_after" : "y_early") : "y_wkend", x: tm.lbl });
    S.b.puzzle = nvC(S.b.puzzle + 3);
    return { t: t, ask: { k: "whySch", t: absMin(), say: t, pl: pl, tm: tm } };
  }
  return _nvGoT5.apply(this, arguments);
};
NV_ASKR.whySch = function (S, a, ask) {
  var v = S.P.voice;
  if (a == "joke") return nvLine2(S, "r_whySch_joke");
  if (v == "nadine" || a == "forgot") {
    var r = _nvGoT5(S, ask.pl, ask.tm);   // تقبل الموعد (أو ترفضه لسبب حقيقي من جدولها)
    return (nvLine2(S, "r_whySch_" + (a == "forgot" ? "forgot" : "play")) + " " + r).trim();
  }
  return nvLine2(S, "r_whySch_play");
};

// ---- الذنوب: يتذكر كل واحد ما أساء به ستيفن إليه، فالاعتذار يكون عن شيء بعينه ----
function nvOffense(S, k, n) { var O = S.odd; O.off = (O.off || []).filter(function (q) { return absMin() - q.t < 1440; }); O.off.push({ t: absMin(), k: k, n: n || "" }); while (O.off.length > 8) O.off.shift(); }
var _nvRelAdd5 = nvRelAdd;
nvRelAdd = function (S, who, c, t, r, a, why) {
  _nvRelAdd5.apply(this, arguments);
  if (who === NV_ST && (a || 0) >= 4 && S && S.odd && !S._noOff) nvOffense(S, S._offK || "x", why || "");
};
var NV_OFFK = { hate: "hate", leaveMe: "leave", tease: "tease", shutup: "rude", insult: "rude" };
Object.keys(NV_OFFK).forEach(function (k) {
  var f = NV_R[k]; if (!f) return;
  NV_R[k] = function (S) { S._offK = NV_OFFK[k]; try { return f.apply(this, arguments); } finally { S._offK = ""; } };
});
var _nvIgn5 = nvIgnore;
nvIgnore = function (S) { S._offK = "ignore"; try { return _nvIgn5.apply(this, arguments); } finally { S._offK = ""; } };
NV_R.sorry = function (S) {
  var now = absMin(), O = S.odd, R = nvRel(S, NV_ST);
  var L = (O.off || []).filter(function (q) { return now - q.t < 720 && !q.ok; });
  if (L.length) {
    var q = L[L.length - 1]; L.forEach(function (z) { z.ok = 1; });
    S._noOff = 1; R.a = nvC(R.a - (q.k == "hate" ? 20 : 14)); nvRelAdd(S, NV_ST, 2, 1, 0, 0, ""); S._noOff = 0;
    nvMem(S, "rel", "اعتذر مني ستيفن" + (q.n ? " (" + q.n + ")" : "") + ".", { who: NV_ST, s: 0.5 });
    var tg = "y_" + q.k + (now - q.t < 3 ? " y_fresh" : "") + (L.length > 2 ? " y_many" : "");
    return nvLine2(S, "r_sorryFor", { tg: tg });
  }
  if (R.a > 15) { R.a = nvC(R.a - 15); nvRelAdd(S, NV_ST, 2, 1, 0, 0, "اعتذر مني ستيفن."); return nvLine2(S, "r_sorryForgive"); }
  return nvLine2(S, "r_sorryNone");
};

// ---- الأغراض: ما يعطيه ستيفن، وما في يده ----
function nvOwnerV(id) { if (/^st_/.test(id)) return "st"; for (var v in NV_PFX) if (NV_PFX[v].test(id)) return v; return ""; }
var NV_CLK = /^(tee|shirt|pants|jeans|dress|skirt|socks|pajama|hoodie|sweater|jacket|coat|scarf|hijab|cap|thobe|isdal|abaya|vest|shorts)$/;
function nvGiftK(id) {
  var d = PKDEF[id] || {}, k = fuIK(id), key = d.item || "", s = FUST[id] || {};
  if (/^fl_/.test(key)) return "flower";
  if (k == "under") return "under";
  if (k == "peg" || k == "bclip") return "peg";
  if (k == "rkey") return "key";
  if (k == "wallet" || k == "envel" || k == "coin" || k == "cash") return "money";
  if (k == "knife" || k == "scissors" || k == "cleaver") return "sharp";
  if (s.food || k == "egg") return "food";
  if (NV_CLK.test(k)) return "cloth";
  if (s.dirty) return "dirty";
  return "";
}
// من يرى ستيفن الآن (غير المعطى له): للإحراج والاستغراب
function nvWitness(S) { return NV_ORDER.map(function (n) { return NV[n]; }).filter(function (O) { return O && O !== S && !O.away && !O.e.asleep && nvHomeE(O.e) && nvClarity(O.e, player, 0) >= 0.45; }); }
var _nvTake5 = nvTakeGift;
nvTakeGift = function (S, h) {
  var it = PS.hands[h]; if (!it || !it.id || !PKDEF[it.id]) return _nvTake5.apply(this, arguments);
  var id = it.id, g = nvGiftK(id), v = S.P.voice, ow = nvOwnerV(id), nm = plItemName(it), c = { it: nm };
  if (!g || !nvNear(S, NVD.handR) || nvRel(S, NV_ST).a > 70) return _nvTake5.apply(this, arguments);
  var take = function (rel, why) { PS.hands[h] = null; plHudT = 0; nvPut(id, NV_CTK[v].c, 0); if (rel) nvRelAdd(S, NV_ST, rel, 1, 0, -1, why || ""); };
  if (g == "flower") { take(3, "أهداني ستيفن زهرة."); S.b.mood = nvC(S.b.mood + 8); nvMem(S, "act", "أهداني ستيفن " + nm + ".", { who: NV_ST, s: 0.5 }); return nvLine2(S, "gift_flower", c); }
  if (g == "under") {
    var W = nvWitness(S), mine = ow == v;
    S.b.puzzle = nvC(S.b.puzzle + 8);
    if (W.length) W.forEach(function (O, i) { O.b.puzzle = nvC(O.b.puzzle + 6); nvLater(2400 + i * 900, function () { nvSay(O, nvLine2(O, "gift_underSaw", { tg: mine ? "y_his" : ow == "st" ? "y_st" : "" , o: S.name }), 0); }); nvMem(O, "anom", "رأيتُ ستيفن يعطي " + S.P.short + " سروالًا داخليًا!", { who: NV_ST, s: 0.6 }); });
    if (mine) { take(0); nvRelAdd(S, NV_ST, 0, -2, 0, W.length ? 10 : 5, "عبث ستيفن بملابسي الداخلية."); if (v == "amir" || v == "nadine") nvPutHome(S, id); return nvLine2(S, "gift_underMine", { tg: W.length ? "y_crowd" : "y_alone" }); }
    if (v == "layla") { take(0); return nvLine2(S, "gift_underMom", { tg: ow == "st" ? "y_st" : "" }); }
    nvRelAdd(S, NV_ST, 0, 0, 0, 4, ""); return nvLine2(S, "gift_underNo", { tg: ow == "st" ? "y_st" : "" });
  }
  if (g == "peg") { if (v == "layla") { take(1); nvPutHome(S, id); return nvLine2(S, "gift_pegMom"); } S.b.puzzle = nvC(S.b.puzzle + 3); take(0); return nvLine2(S, "gift_peg", c); }
  if (g == "key") { take(1); var my = ow == v || (/pr_rkey/.test(id) && (v == "karim" || v == "layla")) || (/pr_kbro/.test(id) && v == "amir"); return nvLine2(S, "gift_key", { tg: my ? "y_mine" : "", it: nm }); }
  if (g == "money") { var mine2 = ow == v || (/pr_wallet/.test(id) && v == "karim") || (/pr_env/.test(id) && v == "layla"); take(mine2 ? 2 : 0); if (!mine2 && (v == "amir")) nvPutHome(S, id); return nvLine2(S, "gift_money", { tg: mine2 ? "y_mine" : "", it: nm }); }
  if (g == "sharp") { if (v == "nadine") return nvLine2(S, "gift_sharpNo"); take(0); return nvLine2(S, "gift_sharp", c); }
  if (g == "dirty") { if (v == "layla") { take(1); return nvLine2(S, "gift_dirtyMom", c); } return nvLine2(S, "gift_dirtyNo", c); }
  if (g == "cloth" && ow == v) { take(1); return nvLine2(S, "r_giveMine", c); }
  if (g == "cloth" && ow == "st") { take(0); return nvLine2(S, "gift_stCloth", c); }
  return _nvTake5.apply(this, arguments);
};
// ما في يد ستيفن: يلاحظونه ويسألون عنه (مرة لكل غرض)
function nvHeldCheck(S, now) {
  var O = S.odd; O.held = O.held || {};
  var hit = null; ["R", "L"].forEach(function (h) { var it = PS.hands[h]; if (hit || !it || !it.id || !PKDEF[it.id]) return; var g = nvGiftK(it.id); if (g && g != "cloth" && g != "dirty" && !O.held[it.id]) hit = { it: it, g: g }; });
  if (!hit || nvClarity(S.e, player, 0) < 0.6 || !nvCanSee(S, player)) return false;
  O.held[hit.it.id] = now; if (!nvCan(S, "held", 3)) return false;
  var ow = nvOwnerV(hit.it.id), mine = ow == S.P.voice;
  if (mine || (hit.it.id == "nd_letters#1")) return false;   // أغراضه هو يتولاها nvItemCheck
  if (nvRnd(S, "held") > (hit.g == "sharp" || hit.g == "under" ? 0.9 : 0.55)) return false;
  var c = { it: plItemName(hit.it), tg: "y_" + hit.g + (ow == "st" ? " y_st" : ow ? " y_oth" : "") };
  if (hit.g == "flower") return nvSayAsk(S, "held_flower", c, null, 700);
  return nvSayAsk(S, "held_" + hit.g, c, null, 700);
}

// =====================================================================
// 57) الأبواب والمفاتيح والحمام (الجولة الثانية)
//     - ستيفن «في الحمام» فقط إن كان داخل الحمام فعلًا
//     - الطرق: يرد من في الغرفة على الجهة الأخرى من الباب فقط، والرد يطابق حال الباب (مفتوح، مقفل، معه مفتاح أو لا)
//     - الباب المقفل لا ينفتح للساكن إلا بمفتاحه في يده: يبحث عنه في مكانه، ويسأل أهل البيت، ويطرق على من في الداخل
//     - مزلاج الحمام: صف انتظار بلا تكدّس، ومزلاج مقفل ولا أحد في الداخل يُفتح من الخارج بقطعة نقود
//     - من يجد ستيفن في الحمام دون مزلاج قد يدخل عليه، وكل واحد بطبعه
// =====================================================================

// ---- ستيفن داخل الحمام فعلًا (لا أي نقطة غرب الباب في الطابق الأرضي) ----
hm9In = function () {
  if (!PR_BATHD || !player || player.away) return false;
  if (bAt(player.x, player.y) !== PR_BATHD.b || (player.floor || 0) != (PR_BATHD.f || 0)) return false;
  if (hmRoomK(player) == "gbath") return true;
  var c = doorCenter(PR_BATHD); return !prBathOut() && Math.abs(player.y - c.y) < CS * 0.6 && c.x - player.x < CS;
};

// ---- ما يلبسه ستيفن ظاهرًا: "" لابس، shirtless بلا قميص، nobot بلا بنطال، under بالداخلية فقط، nude عارٍ ----
function nvPlBare() {
  var E = (typeof PS != "undefined" && PS.eq) || {}, T = E.top || [], B = E.bot || [];
  var top = T.length > 0, pj = T.some(function (q) { return fuIK(q) == "pajama"; }), pants = B.some(function (q) { return fuIK(q) != "under"; }) || pj, un = B.some(function (q) { return fuIK(q) == "under"; });
  if (!top && !pants && !un) return "nude";
  if (!top && !pants) return "under";
  if (!pants) return un ? "nobot" : "nude";
  if (!top) return "shirtless";
  return "";
}

// ---- الضجيج في المكان يخفي الأصوات: الراديو في غرفة الوالدين، التلفاز في الصالة، الدش في الحمام ----
function nvNoise(e) {
  if (!e || !nvHomeE(e)) return 0;
  var rk = hmRoomK(e), n = 0;
  if (rk == "parents" && FUS.prRad) n = Math.max(n, 0.3);
  if (rk == "living" && FUS.tv) n = Math.max(n, 0.25);
  if (rk == "gbath" && FUS.shw) n = Math.max(n, 0.45);
  return n;
}

// ---- جهتا الباب: نقطة في كل غرفة على جانبيه ----
function nvDoorSides(d) {
  var c = doorCenter(d), o = CS * 0.9, f = d.f || 0, A, B;
  if (d.o == "v") { A = { x: c.x - o, y: c.y, floor: f }; B = { x: c.x + o, y: c.y, floor: f }; }
  else { A = { x: c.x, y: c.y - o, floor: f }; B = { x: c.x, y: c.y + o, floor: f }; }
  var kA = bAt(A.x, A.y) === d.b ? hmRoomK(A) : "", kB = bAt(B.x, B.y) === d.b ? hmRoomK(B) : "";
  return [{ p: A, k: kA, ax: d.o == "v" ? [-1, 0] : [0, -1] }, { p: B, k: kB, ax: d.o == "v" ? [1, 0] : [0, 1] }];
}
// في أي جهة من الباب يقف e (0 أو 1)
function nvDoorSideOf(d, e) {
  var S2 = nvDoorSides(d), rk = nvHomeE(e) && (e.floor || 0) == (d.f || 0) ? hmRoomK(e) : "";
  if (rk && rk == S2[0].k) return 0; if (rk && rk == S2[1].k) return 1;
  var c = doorCenter(d), v = d.o == "v" ? e.x - c.x : e.y - c.y; return v < 0 ? 0 : 1;
}
// نقطة يقف فيها من يريد الباب من جهة بعينها (حرة، في نفس الغرفة)
function nvDoorSpot(d, side) {
  var S2 = nvDoorSides(d)[side], c = doorCenter(d), b = d.b, f = d.f || 0;
  for (var k = 0.9; k <= 2.6; k += 0.4) for (var l = 0; l <= 1; l += 0.5) for (var sg = -1; sg <= 1; sg += 2) {
    var x = c.x + S2.ax[0] * CS * k + (d.o == "v" ? 0 : sg * l * CS), y = c.y + S2.ax[1] * CS * k + (d.o == "v" ? sg * l * CS : 0);
    if (nvOkAt(b, f, x, y) && (!S2.k || hmRoomK({ x: x, y: y, floor: f }) == S2.k)) return { b: b, f: f, x: x, y: y };
  }
  return { b: b, f: f, x: S2.p.x, y: S2.p.y };
}
var NV_DOORN = { "key:s4:1:8:9": "غرفة أمير وستيفن", "key:s4:1:7:12": "غرفة نادين", "key:s4:1:8:14": "غرفة أبي وأمي", "key:s4:main": "الباب الرئيسي", "key:s4:0:6:11": "الحمام" };
function nvDoorName(d, S) {
  var n = NV_DOORN[d.key] || "الباب";
  if (S && d.key == "key:s4:1:8:14" && (S.P.voice == "karim" || S.P.voice == "layla")) n = "غرفتنا";
  if (S && d.key == "key:s4:1:7:12" && S.P.voice == "nadine") n = "غرفتي";
  if (S && d.key == "key:s4:1:8:9" && S.P.voice == "amir") n = "غرفتي";
  return n;
}

// ---- المفاتيح: كل باب مقفل له مفتاح حقيقي (PR_KEYOF)، ولا يُفتح إلا به ----
function nvKeyIds(d) { var k = d && PR_KEYOF[d.key]; if (!k) return []; return Object.keys(PKDEF).filter(function (i) { return PKDEF[i].item == k && !FUGONE[i]; }); }
function nvKeyIn(list, d) { var K = nvKeyIds(d); for (var i = 0; i < list.length; i++) { var z = list[i]; if (!z) continue; var all = [z].concat(fuStk(z) || []); for (var j = 0; j < all.length; j++) if (K.indexOf(all[j]) >= 0) return all[j]; } return null; }
function nvKeyFor(S, d) { return nvKeyIn(nvCarry(S), d); }
function nvKeyPl(d) { var K = nvKeyIds(d); for (var i = 0; i < K.length; i++) if (nvHeldByPl(K[i])) return K[i]; return null; }
function nvKeyNpc(d, not) { for (var i = 0; i < NV_ORDER.length; i++) { var O = NV[NV_ORDER[i]]; if (O && O !== not && !O.away && nvKeyFor(O, d)) return O; } return null; }
// مكان المفتاح المعتاد (كمودينو كريم أو ليلى)
function nvKeyHome(d) { var K = nvKeyIds(d); for (var i = 0; i < K.length; i++) { var h = FUDEFLOC[K[i]]; if (h && FUC[h[0]]) return h; } return null; }
function nvKeyInCt(d, ct) { var r = null; var C = FUC[ct]; if (!C) return null; C.s.some(function (s) { r = nvKeyIn(s.slots, d); return !!r; }); return r; }
// غرفة قطعة الأثاث
function nvCtRoom(ct) { var T = nvSpot("fu:" + ct); return T && T.b === BID.s4 ? hmRoomK({ x: T.x, y: T.y, floor: T.f || 0 }) : ""; }
// هل يصل S إلى غرفة rk دون أن يعبر بابًا مقفلًا لا مفتاح له معه؟
function nvRoomReach(S, rk, skip) {
  var me = nvHomeE(S.e) ? hmRoomK(S.e) : "";
  if (!rk || rk == me) return true;
  // من هو خارج البيت لا يصل إلى غرفة في الداخل إلا عبر الباب الرئيسي
  if (!me && rk) { var md = DOORS.filter(function (z) { return z.main && z.b === BID.s4; }); if (md.length && md.every(function (z) { return z.locked && !nvKeyFor(S, z); })) return false; }
  for (var i = 0; i < DOORS.length; i++) {
    var d = DOORS[i]; if (d === skip || d.b !== BID.s4 || !d.locked || d === PR_BATHD || !PR_KEYOF[d.key]) continue;
    var sd = nvDoorSides(d), mine = sd[0].k == me ? 0 : sd[1].k == me ? 1 : -1;
    if (sd[0].k == rk || sd[1].k == rk) { if (nvKeyFor(S, d)) continue; if (mine < 0 || sd[mine].k != rk) return false; }
    if (mine >= 0 && sd[1 - mine].k != rk && sd[mine].k == me && !d.main) { /* باب غرفته هو مقفل: يخرج منها فقط بالمفتاح */ var other = sd[1 - mine].k; if (other && other != rk && !nvKeyFor(S, d)) return false; }
  }
  return true;
}
// الباب المقفل بين S وبين نقطة T (للتمرير السريع والتخطيط)
function nvLockedBetween(S, T) {
  if (!T || T.b !== BID.s4 || !nvHomeE(S.e)) return null;
  var me = hmRoomK(S.e), to = hmRoomK({ x: T.x, y: T.y, floor: T.f || 0 }); if (me == to) return null;
  for (var i = 0; i < DOORS.length; i++) {
    var d = DOORS[i]; if (d.b !== BID.s4 || !d.locked || d === PR_BATHD || !PR_KEYOF[d.key] || d.main) continue;
    var sd = nvDoorSides(d); if ((sd[0].k == to || sd[1].k == to || sd[0].k == me || sd[1].k == me) && !nvKeyFor(S, d)) return d;
  }
  return null;
}
function nvGiveKey(from, to, id) {   // from/to: S أو "player"
  if (!id) return false;
  if (from == "player") { ["R", "L"].forEach(function (h) { var it = PS.hands[h]; if (it && it.id == id) { PS.hands[h] = null; plHudT = 0; } }); nvTake(id); }
  else { var sl = nvCarry(from), i = sl.indexOf(id); if (i >= 0) sl[i] = null; else nvTake(id); }
  if (to == "player") { var h2 = plFreeHand(); if (!h2) return false; PS.hands[h2] = { key: PKDEF[id].item, id: id }; plHudT = 0; return true; }
  if (FUDEFLOC[id] && (to.keyRet || []).indexOf(id) < 0) to.keyRet = (to.keyRet || []).concat([id]);   // يعيده إلى مكانه حين ينتهي
  return nvPut(id, NV_CTK[to.P.voice].c, 0);
}

// ---- الحاجز: الساكن الذي يصل بابًا مقفلًا بلا مفتاحه يقف عنده (لا قفل يُفتح بالسحر) ----
bhMove = (function (prev) { return function (dt) {
  var held = [];
  if (!NV_SKIPPING) NV_ORDER.forEach(function (k) {
    var S = NV[k]; if (!S || S.away || S._sim) return; var e = S.e;
    if (!e.path || !e.path.length || e.chatting) return;
    var bad = function (w) { var d0 = w && doorAtW(w.x, w.y, w.f); return d0 && !d0.open && d0.locked && d0 !== PR_BATHD && !nvKeyFor(S, d0) ? d0 : null; };
    var w = e.path[0], d = bad(w);
    if (!d && e.path[1]) {   // يصل النقطة التالية في هذه النبضة ثم الباب بعدها: يقف عند النقطة
      var d1 = bad(e.path[1]), lim = SPEED * dt * wxSlowAt(e.x, e.y) + 0.5;
      if (d1 && Math.hypot(w.x - e.x, w.y - e.y) <= lim) { e.x = w.x; e.y = w.y; e.floor = w.f; e.path.shift(); w = e.path[0]; d = d1; }
    }
    if (!d) return;                                      // لا باب مقفل، أو معه المفتاح: يفتح ويقفل وراءه (الأساس)
    var dx = w.x - e.x, dy = w.y - e.y, dd = Math.hypot(dx, dy), stop = 7;
    if (dd > stop) { var mv = Math.min(dd - stop, SPEED * dt); e.x += dx / dd * mv; e.y += dy / dd * mv; }
    else if (!S.lockHit) S.lockHit = { d: d, t: absMin() };
    held.push([e, e.path]); e.path = null;
  });
  prev(dt);
  held.forEach(function (h) { if (!h[0].path) h[0].path = h[1]; });
}; })(bhMove);
// في التمرير السريع: المهمة التي يحول دونها باب مقفل لا تُنفّذ (ويتذكر ذلك)
nvRunNow = (function (prev) { return function (S, J) {
  if (J && S && !S.away && nvHomeE(S.e)) {
    for (var i = 0; i < J.s.length; i++) {
      var st = J.s[i]; if (st.k != "go") continue;
      var T = null; try { T = nvSpot(typeof st.to == "function" ? st.to(S, J) : st.to, S); } catch (er) {}
      var d = T && nvLockedBetween(S, T);
      if (d) {
        var h = nvKeyHome(d), id = h && nvKeyInCt(d, h[0]);
        if (id && nvRoomReach(S, nvCtRoom(h[0]), d)) { d.locked = false; nvMem(S, "act", "وجدتُ باب " + nvDoorName(d) + " مقفلًا ففتحته بمفتاحه.", { s: 0.35 }); break; }
        nvMem(S, "anom", "وجدتُ باب " + nvDoorName(d) + " مقفلًا ولم أجد مفتاحه.", { s: 0.5 }); S.b.puzzle = nvC(S.b.puzzle + 3);
        if (J.end) try { J.end(S, J, true); } catch (er2) {} nvJobClean(S, true); return;
      }
    }
  }
  return prev(S, J);
}; })(nvRunNow);

// ---- ماذا يفعل عند الباب المقفل ----
var NV_KEYT = {};   // طلبات المفاتيح الجارية: مفتاح الباب ← من يطلبه
function nvLockHit(S) {
  var H = S.lockHit; S.lockHit = null; if (!H) return;
  var d = H.d, J = S.job, now = absMin(), nm = nvDoorName(d, S);
  if (!d.locked) return;
  S.lockCd = S.lockCd || {};
  sndDoor("rattle", d);
  if (J && J.id == "keyhunt") return;
  if (S.lockCd[d.key] && now < S.lockCd[d.key]) { nvFail(S, "باب " + nm + " مقفل"); S.cd.fail = now + 12; return; }
  var side = nvDoorSideOf(d, S.e), other = 1 - side, sd = nvDoorSides(d), inK = sd[other].k;
  // من في الداخل؟
  var plIn = player && nvHomeE(player) && (player.floor || 0) == (d.f || 0) && hmRoomK(player) == inK && !player.asleep;
  var npIn = null; NV_ORDER.forEach(function (k) { var O = NV[k]; if (O && O !== S && !O.away && nvHomeE(O.e) && (O.e.floor || 0) == (d.f || 0) && hmRoomK(O.e) == inK && !npIn) npIn = O; });
  nvMem(S, "anom", "وجدتُ باب " + nm + " مقفلًا.", { s: 0.4 });
  S.b.puzzle = nvC(S.b.puzzle + 2);
  if (J) { J.go = 0; J.t0 = null; S.next = S.next || []; S.next.unshift(J); }
  S.job = nvJobKeyHunt(S, d, side, plIn, npIn);
  S.e.path = null;
}
function nvJobKeyHunt(S, d, side, plIn, npIn) {
  var nm = nvDoorName(d, S), home = nvKeyHome(d), hasIn = plIn || (npIn && !npIn.e.asleep);
  var st = [
    nvD(function (S2, J) { nvSay(S2, nvLine2(S2, hasIn ? "lockKnock" : "lockHit", { it: nm, o: npIn ? npIn.name : NV_ST }), hasIn ? 1 : 0); if (hasIn) doorKnock(d, S2.e); J.kt = absMin(); return true; }, "يجد الباب مقفلًا"),
    // من في الداخل يفتح إن كان معه المفتاح
    nvWhen(nvD(function (S2, J) { if (!d.locked) return true; return absMin() - J.kt > 1.2; }, "ينتظر عند الباب"), function () { return hasIn; }),
    // مكان المفتاح المعتاد
    nvWhen(nvG(function () { return "fu:" + home[0]; }, "يذهب ليحضر المفتاح"), function (S2) { return d.locked && home && !nvKeyFor(S2, d) && nvRoomReach(S2, nvCtRoom(home[0]), d); }),
    nvD(function (S2, J) {
      if (!d.locked || nvKeyFor(S2, d)) return true;
      if (home && nvRoomReach(S2, nvCtRoom(home[0]), d) && Math.hypot(S2.e.x - (nvSpot("fu:" + home[0]) || S2.e).x, S2.e.y - (nvSpot("fu:" + home[0]) || S2.e).y) < 20) {
        var id = nvKeyInCt(d, home[0]);
        if (id && nvGrab(S2, id)) { nvSnd("click", S2.e); S2.keyRet = (S2.keyRet || []).concat([id]); J.got = 1; return true; }
        nvSay(S2, nvLine2(S2, "keyMissing", { it: nm }), 0); J.miss = 1;
      }
      return true;
    }, "يبحث عن المفتاح"),
    // يسأل أهل البيت بصوت عالٍ
    nvD(function (S2, J) {
      if (!d.locked || nvKeyFor(S2, d)) return true;
      if (!J.asked) { J.asked = absMin(); NV_KEYT[d.key] = S2.name; nvSay(S2, nvLine2(S2, "keyWho", { it: nm }), 2); nvKeyCall(S2, d); return false; }
      var giving = NV_ORDER.some(function (k) { var G = NV[k]; return G && G.job && G.job.id == "givekey" && G.job.to == S2.name; });
      if (absMin() - J.asked > (giving ? 16 : S2.keyProm && absMin() < S2.keyProm ? 8 : 3)) {
        delete NV_KEYT[d.key];
        nvSay(S2, nvLine2(S2, "keyNone", { it: nm }), 0);
        nvMem(S2, "anom", "باب " + nm + " مقفل ولم أجد مفتاحه، ولم يعطني إياه أحد.", { s: 0.6 }); S2.b.puzzle = nvC(S2.b.puzzle + 5); S2.b.stress = nvC(S2.b.stress + 3);
        S2.lockCd = S2.lockCd || {}; S2.lockCd[d.key] = absMin() + 40;
        if (S2.next && S2.next.length) { var J0 = S2.next.shift(); if (J0 && J0.end) try { J0.end(S2, J0, true); } catch (er) {} }
        return "end";
      }
      return false;
    }, "ينتظر من يعطيه المفتاح"),
    nvWhen(nvG(function () { return nvDoorSpot(d, side); }, "يعود إلى الباب"), function () { return d.locked; }),
    nvD(function (S2) {
      delete NV_KEYT[d.key];
      if (!d.locked) return true;
      if (!nvKeyFor(S2, d)) return "end";
      if (d.open) return true;
      d.locked = false; sndDoor("unlock", d); nvMem(S2, "act", "فتحتُ قفل باب " + nm + " بمفتاحه.", { s: 0.3 });
      return true;
    }, "يفتح القفل")
  ];
  return nvJob("keyhunt", "يبحث عن مفتاح " + nm, st, { sticky: 1 });
}
// ينادي على المفتاح: من معه يجيب (ويعطيه إن كان قريبًا أو يأتي به)، وستيفن يُسأل إن كان يسمع
function nvKeyCall(S, d) {
  var nm = nvDoorName(d, S), O = nvKeyNpc(d, S);
  if (O && !O.e.asleep && nvClarity(S.e, O.e, 2) >= NVD.hear.notice) {
    nvLater(1500, function () {
      var id = nvKeyFor(O, d); if (!id || !d.locked) return;
      var near = Math.hypot(O.e.x - S.e.x, O.e.y - S.e.y) < 30 && (O.e.floor || 0) == (S.e.floor || 0);
      if (near) { nvGiveKey(O, S, id); nvSay(O, nvLine2(O, "keyGiveN", { o: S.name }), 0); nvMem(O, "act", "أعطيتُ " + nvKin(O, S.name) + " مفتاح " + nvDoorName(d) + ".", { who: S.name, s: 0.25 }); return; }
      nvSay(O, nvLine2(O, "keyHave", { o: S.name }), 1); S.keyProm = absMin() + 8;
      if (!nvBusy(O) || nvJobId(O) == "t") nvQueue(O, nvJob("givekey", "يحمل المفتاح إلى " + S.P.short, [nvG(function () { return "e:" + S.name; }, "يحمل المفتاح"), nvD(function (O2) { var z = nvKeyFor(O2, d); if (z && Math.hypot(O2.e.x - S.e.x, O2.e.y - S.e.y) < 30 && (O2.e.floor || 0) == (S.e.floor || 0)) { nvGiveKey(O2, S, z); nvFace(O2.e, S.e); nvSay(O2, nvLine2(O2, "keyGiveN", { o: S.name }), 0); nvMem(O2, "act", "أعطيتُ " + nvKin(O2, S.name) + " مفتاح " + nvDoorName(d) + ".", { who: S.name, s: 0.25 }); } return true; })], { sticky: 1, to: S.name }), true);
    });
  }
  var pk = nvKeyPl(d);
  if (player && nvHomeE(player) && nvClarity(S.e, player, 2) >= NVD.hear.under) {
    S.ask = { k: "key", t: absMin(), say: S._lx, rk: S.rk, dk: d.key, life: 4, have: pk ? 1 : 0 };
  }
}
NV_ASKR.key = function (S, v, ask) {
  var d = DOORS.filter(function (z) { return z.key == ask.dk; })[0]; S.ask = null; if (!d) return "";
  var pk = nvKeyPl(d);
  if (!d.locked) return nvLine2(S, "r_ok");
  if (v == "give" || v == "yes") {
    if (!pk) return nvLine2(S, "keyPlNot");
    if (!nvNear(S, NVD.handR)) { if (!nvBusy(S) || nvJobId(S) == "keyhunt") { S.wantKeyP = d.key; } return nvLine2(S, "keyPlCome"); }
    nvGiveKey("player", S, pk); nvRelAdd(S, NV_ST, 1, 0, 0, -1, "أعطاني ستيفن مفتاح " + nvDoorName(d) + ".");
    return nvLine2(S, "keyPlThanks");
  }
  if (v == "no" || v == "idk") {
    if (pk && nvCanSee(S, player)) { nvRelAdd(S, NV_ST, 0, -1, -1, 4, "قال ستيفن إن المفتاح ليس معه وهو في يده."); try { nvOffense(S, "lie"); } catch (er) {} return nvLine2(S, "keyPlLie"); }
    return nvLine2(S, "keyPlOk");
  }
  return "";
};
// ستيفن يقترب ومعه المفتاح الذي طُلب منه: يأخذه من يده
function nvKeyFromPl(S) {
  if (!S.wantKeyP) return; var d = DOORS.filter(function (z) { return z.key == S.wantKeyP; })[0];
  if (!d || !d.locked) { S.wantKeyP = ""; return; }
  var pk = nvKeyPl(d); if (!pk) return;
  if (!nvNear(S, NVD.handR)) return;
  S.wantKeyP = ""; nvGiveKey("player", S, pk); nvSay(S, nvLine2(S, "keyPlThanks"), 0);
}
// المفاتيح المستعارة تعود إلى مكانها
function nvKeyBack(S) {
  if (!S.keyRet || !S.keyRet.length || nvBusy(S) || (S.job && S.job.id != "idle")) return;
  var id = S.keyRet[0], h = FUDEFLOC[id];
  if (!h || FUGONE[id] || !nvHas(S, id)) { S.keyRet.shift(); return; }
  if (DOORS.some(function (d) { return nvKeyIds(d).indexOf(id) >= 0 && d.locked; })) return;
  if (!nvRoomReach(S, nvCtRoom(h[0]))) return;
  nvQueue(S, nvJob("keyback", "يعيد المفتاح إلى مكانه", [nvG("fu:" + h[0], "يعيد المفتاح"), nvD(function (S2) { if (nvHas(S2, id)) nvPutHome(S2, id); S2.keyRet = (S2.keyRet || []).filter(function (z) { return z != id; }); nvSnd("click", S2.e); return true; })]));
}

// ---- الطرق على الأبواب (يحل محل الرد القديم): الجهة الأخرى فقط، وبحسب حال الباب ----
nvDoorHeard = function (d, how) {
  if (!player || NV_SKIPPING) return;
  var c = doorCenter(d), now = absMin(), sd = nvDoorSides(d), mine = nvDoorSideOf(d, player), far = sd[1 - mine], near = sd[mine];
  var fromBath = d === PR_BATHD && near.k == "gbath";
  NV_ORDER.forEach(function (k) {
    var S = NV[k]; if (!S || S.away || S._sim) return; var e = S.e;
    if (bAt(e.x, e.y) !== d.b || (e.floor || 0) != (d.f || 0)) return;
    var rk = hmRoomK(e), dd = Math.hypot(e.x - c.x, e.y - c.y);
    if (!far.k || rk != far.k || dd > 115) return;
    var nz = nvNoise(e); if (nz && nvRoll("kn|" + S.name + "|" + Math.floor(now * 8)) < nz) return;   // الراديو أو الدش يغطي الطرق أحيانًا
    if (!nvCan(S, "door", 0.4)) return;
    if (e.asleep) {
      if (how == "knock" && dd < 60) { nvOnHear(S, player, "", 0.7, 1); if (!e.asleep) nvLater(900, function () { var t = nvLine2(S, "knockSleepy", { o: NV_ST }); if (t) nvSay(S, t, 1); }); }
      return;
    }
    var j = nvJobId(S), key, waitQ = NV_BQA.indexOf(S.name) >= 0;
    var qn = NV_BQA.filter(function (n) { var O = NV[n]; return O && !O.away; }).length;
    if (fromBath) key = waitQ ? "knockFromInQ" : "knockFromIn";
    else if (rk == "gbath") key = "bathBusy";
    else if (d.open) key = "knockOpen";
    else if (d.locked) {
      if (nvKeyFor(S, d)) { key = "knockLockedKey"; nvQueue(S, nvJobUnlockFor(S, d), true); }
      else key = "knockLockedNoKey";
    }
    else key = nvPraying(S) ? "knockPray" : /^(dress|dressH)$/.test(j) ? "knockDress" : now - (S.odd.knT || -99) < 1 ? "knockAgain" : "knockIn";
    S.odd.knT = now;
    if (fromBath) { S.b.puzzle = nvC(S.b.puzzle + 1); nvMem(S, "heard", "طرق ستيفن باب الحمام من الداخل.", { who: NV_ST, s: 0.25 }); }
    else nvMem(S, "heard", how == "knock" ? "طرق ستيفن باب " + nvDoorName(d) + " وأنا في " + nvPlaceOf(e) + "." : "حاول ستيفن فتح باب الحمام وأنا في الداخل.", { who: NV_ST, s: 0.2 });
    nvLater(800, function () { var t = nvLine2(S, key, { o: NV_ST, it: nvDoorName(d, S), tg: qn >= 2 ? "y_many" : "y_one" }); if (t) nvSay(S, t, 1); });
  });
};
function nvJobUnlockFor(S, d) {
  var side = nvDoorSideOf(d, S.e);
  return nvJob("unlock", "يفتح الباب", [
    nvG(function () { return nvDoorSpot(d, side); }, "يذهب إلى الباب"),
    nvD(function (S2) { if (d.locked && nvKeyFor(S2, d)) { d.locked = false; sndDoor("unlock", d); } if (!d.locked && !d.open) doorSet(d, true, S2.e); return true; }, "يفتح القفل"),
    nvW(0.4, "عند الباب")
  ]);
}
// طرق الساكن على باب فيه ساكن آخر: يفتح له إن كان معه مفتاحه
DOOR_KNOCK_HOOKS.push(function (d, who) {
  if (!who || who === player || NV_SKIPPING) return; var K = NV[who.name]; if (!K) return;
  var sd = nvDoorSides(d), mine = nvDoorSideOf(d, who), far = sd[1 - mine];
  NV_ORDER.forEach(function (k) {
    var S = NV[k]; if (!S || S === K || S.away || S.e.asleep || !nvHomeE(S.e)) return;
    if ((S.e.floor || 0) != (d.f || 0) || hmRoomK(S.e) != far.k || far.k == "gbath") return;
    if (d.locked && nvKeyFor(S, d)) { nvLater(1000, function () { nvSay(S, nvLine2(S, "knockLockedKey", { o: K.name }), 1); }); if (!nvBusy(S)) nvQueue(S, nvJobUnlockFor(S, d), true); }
    else if (d.locked) {
      // لا مفتاح معه: يحضره من مكانه المعتاد إن وصل إليه، ثم يفتح (لا يقف كأنه لم يسمع)
      var hm = nvKeyHome(d), fx = NV_KEYF[d.key];
      if (hm && !(fx && absMin() - fx.t < 8) && (!nvBusy(S) || nvJobId(S) == "t") && nvRoomReach(S, nvCtRoom(hm[0]), d) && nvKeyInCt(d, hm[0])) {
        NV_KEYF[d.key] = { n: S.name, t: absMin() };
        nvLater(1000, function () { if (d.locked) nvSay(S, nvLine2(S, "knockFetchKey", { o: K.name, it: nvDoorName(d, S) }), 1); });
        nvQueue(S, nvJobFetchKeyOpen(S, d, hm[0]), true);
      } else if (!fx || absMin() - fx.t >= 8) nvLater(1000, function () { if (d.locked) nvSay(S, nvLine2(S, "knockLockedNoKey", { o: K.name, it: nvDoorName(d, S) }), 1); });
    }
  });
});
var NV_KEYF = {};   // من ذهب ليحضر مفتاح باب طرقه أحد
function nvJobFetchKeyOpen(S, d, ct) {
  var side = nvDoorSideOf(d, S.e);
  return nvJob("keyfetch", "يحضر مفتاح " + nvDoorName(d, S), [
    nvG("fu:" + ct, "يذهب ليحضر المفتاح"),
    nvD(function (S2) {
      if (!d.locked) { delete NV_KEYF[d.key]; return "end"; }
      var id = nvKeyFor(S2, d) || nvKeyInCt(d, ct);
      if (id && !nvKeyFor(S2, d) && nvGrab(S2, id)) { nvSnd("click", S2.e); S2.keyRet = (S2.keyRet || []).concat([id]); }
      if (!nvKeyFor(S2, d)) { delete NV_KEYF[d.key]; nvSay(S2, nvLine2(S2, "keyMissing", { it: nvDoorName(d, S2) }), 0); return "end"; }
      return true;
    }, "يأخذ المفتاح"),
    nvG(function () { return nvDoorSpot(d, side); }, "يحمل المفتاح إلى الباب"),
    nvD(function (S2) { delete NV_KEYF[d.key]; if (d.locked && nvKeyFor(S2, d)) { d.locked = false; sndDoor("unlock", d); nvMem(S2, "act", "فتحتُ قفل " + nvDoorName(d) + " لمن كان يطرق.", { s: 0.3 }); } if (!d.locked && !d.open) doorSet(d, true, S2.e); return true; }, "يفتح القفل"),
    nvW(0.5, "عند الباب")
  ], { sticky: 1 });
}

// ---- الحمام: صف الانتظار، والمزلاج المقفل على حمام فارغ ----
var NV_BQ = [], NV_BQA = [], NV_BATHT = 0;   // NV_BQ: من حُجز له مكان في الصف · NV_BQA: ترتيب الوصول
var NV_BQP = {};   // مكان كل واحد في الصف (رقم)
function nvBQSpot(S) {
  if (NV_BQ.indexOf(S.name) < 0) NV_BQ.push(S.name);
  var used = {}; NV_BQ.forEach(function (n) { if (n != S.name && NV_BQP[n] != null) used[NV_BQP[n]] = 1; });
  var i = 0; while (used[i]) i++; NV_BQP[S.name] = i;
  var b = BID.s4, o = NV_SP.bOut, x0 = b.x + o.x, y0 = b.y + o.y;
  var OFF = [[0, 0], [12, -9], [12, 9], [24, 0], [24, -12], [24, 12]], q = OFF[Math.min(i, OFF.length - 1)];
  for (var t = 0; t < 6; t++) {
    var x = x0 + q[0] + t * 3, y = y0 + q[1];
    if (nvOkAt(b, 0, x, y) && hmRoomK({ x: x, y: y, floor: 0 }) != "gbath") return { b: b, f: 0, x: x, y: y, face: "W" };
  }
  return nvAbs(o);
}
function nvBQOut(S) { delete NV_BQP[S.name]; var i = NV_BQ.indexOf(S.name); if (i >= 0) NV_BQ.splice(i, 1); i = NV_BQA.indexOf(S.name); if (i >= 0) NV_BQA.splice(i, 1); }
nvJobClean = (function (prev) { return function (S, ab) { nvBQOut(S); return prev.apply(this, arguments); }; })(nvJobClean);
// من في الحمام فعلًا؟
function nvBathReal() {
  if (hm9In()) return "player";
  if (NV_BATH) { var O = NV[NV_BATH]; if (O && !O.away && nvInRoom(O.e, "gbath")) return O.name; }
  return "";
}
function nvLatchCheck(S) {
  var e = S.e, now = absMin();
  if (!nvHeldBath(e) || hm9In() || (NV_BATH && NV_BATH != S.name && NV[NV_BATH] && nvInRoom(NV[NV_BATH].e, "gbath"))) { S.latchT = 0; S.latchK = 0; return; }
  if (!S.latchT) { S.latchT = now; return; }
  if (!S.latchK && now - S.latchT > 0.4) { S.latchK = 1; doorKnock(PR_BATHD, e); nvSay(S, nvLine2(S, "bathLatchQ"), 1); return; }
  if (S.latchK && now - S.latchT > 1.4) {
    S.latchT = 0; S.latchK = 0; FUS.bLt = 0; sndDoor("unlock", PR_BATHD);
    nvSay(S, nvLine2(S, "bathLatchEmpty"), 0);
    nvMem(S, "anom", "وجدتُ مزلاج الحمام مقفلًا ولا أحد في الداخل، ففتحته من الخارج بقطعة نقود في شق المزلاج.", { s: 0.6 });
    S.b.puzzle = nvC(S.b.puzzle + 4);
  }
}
// حجز الحمام القديم الذي لم يعد له صاحب (انقطعت مهمته أو خرج)
function nvBathSane() {
  if (!NV_BATH) return; var O = NV[NV_BATH];
  if (!O || O.away || (!nvInRoom(O.e, "gbath") && absMin() - NV_BATHT > 8 && !(O.job && /ذاهب إلى الحمام|يستحم|يتوضأ|في الحمام|الصباح|للنوم/.test(String(O.job.a))))) { NV_BATH = ""; if (PR_BATHD && FUS.bLt && !hm9In()) { FUS.bLt = 0; sndDoor("unlock", PR_BATHD); } }
}

// ---- الدخول على ستيفن في الحمام (نسي المزلاج) ----
var NV_WALKP = { amir: 0.8, layla: 0.35, karim: 0.3, nadine: 0.25 };
var NV_WI = null;   // آخر من دخل على ستيفن: { n: الاسم، t: الوقت }
function nvPlBathWhat() { if (!player) return ""; if (player.pose == "shower" || FUS.shw) return "shower"; if (player.seat && /gbToilet|wc/.test(String(player.seat.o && player.seat.o.id || player.seat.id || ""))) return "toilet"; if (player.pose == "sit") return "toilet"; return "sink"; }
function nvWalkInTry(S2, J) {
  if (J.wi || FUS.bLt || !hm9In()) return false; J.wi = 1;
  var p = NV_WALKP[S2.P.voice] || 0.2; if (S2.b.bladder < 12) p += 0.15;
  if (nvRoll("wi|" + S2.name + "|" + Math.floor(absMin())) >= p) return false;
  var bare = nvPlBare(), what = nvPlBathWhat(), v = S2.P.voice, tg = bare == "nude" || bare == "under" || bare == "nobot" ? "y_nude" : what == "toilet" ? "y_toilet" : what == "shower" ? "y_shower" : "y_sink";
  if (PR_BATHD && !PR_BATHD.open) doorSet(PR_BATHD, true, S2.e);
  NV_WI = { n: S2.name, t: absMin(), tg: tg };
  nvMem(S2, "event", "فتحتُ باب الحمام فوجدتُ ستيفن في الداخل" + (tg == "y_nude" ? " بلا ملابس" : "") + "؛ نسي المزلاج.", { who: NV_ST, s: 0.5 });
  S2.odd.wiT = absMin(); var tm0 = nvTm(absMin()); if (tm0 < 690) S2.day.gmS = 1; else if (tm0 >= 1050) S2.day.geS = 1;
  if (v == "amir") {   // أمير: يدخل عادي ويقفل الباب وراءه
    J.share = 1; nvRelAdd(S2, NV_ST, 0, 0, 0, 1, "");
    nvLater(500, function () { nvSay(S2, nvLine2(S2, "walkIn", { tg: tg, o: NV_ST }), 0); });
    return "in";
  }
  nvRelAdd(S2, NV_ST, 0, 0, 0, v == "nadine" ? 3 : 1, "");
  if (v == "nadine") S2.b.stress = nvC(S2.b.stress + 5);
  nvLater(400, function () { nvSay(S2, nvLine2(S2, "walkIn", { tg: tg, o: NV_ST }), v == "nadine" ? 1 : 0); });
  nvLater(1600, function () { if (PR_BATHD && PR_BATHD.open && doorFree(PR_BATHD)) doorSet(PR_BATHD, false, S2.e); });
  if (v == "nadine" && nvRoll("wiN|" + Math.floor(absMin())) < 0.6) return "flee";   // تهرب إلى غرفتها
  return "out";
}
// من دخل على ستيفن (أمير) لا يستغرب أن ستيفن معه في الحمام
nvBathCheck = (function (prev) { return function (S, now) { if (S.job && S.job.share) { S.odd.bathIn = now; S.odd.bathS = 1; return; } return prev.apply(this, arguments); }; })(nvBathCheck);
// ستيفن وأحدهم معًا في الحمام
function nvBathWith() {
  if (!hm9In()) return [];
  return NV_ORDER.map(function (k) { return NV[k]; }).filter(function (S) { return S && !S.away && nvInRoom(S.e, "gbath"); });
}
NV_R.bathOut = function (S) {
  if (!nvInRoom(S.e, "gbath")) return nvLine2(S, "r_bathOutNo");
  var J = S.job, share = J && J.share;
  if (!share) { nvRelAdd(S, NV_ST, 0, 0, 0, 2, ""); return nvLine2(S, "r_bathOutMe"); }   // ستيفن هو من دخل عليه
  S.odd.bOut = (S.odd.bOut || 0) + 1;
  if (S.odd.bOut < 2 && nvRel(S, NV_ST).a < 50) return nvLine2(S, "r_bathOut1");
  S.odd.bOut = 0; nvRelAdd(S, NV_ST, 0, 0, 0, 2, "أخرجني ستيفن من الحمام.");
  nvAbort(S); nvQueue(S, nvJob("out", "خرج من الحمام كما طلب ستيفن", [nvG("hall", "يخرج من الحمام"), nvW(6, "ينتظر حتى يخرج ستيفن")]), true);
  return nvLine2(S, "r_bathOut2");
};
NV_R.noLook = function (S) {
  if (!nvInRoom(S.e, "gbath") && !(NV_WI && NV_WI.n == S.name && absMin() - NV_WI.t < 3)) return nvLine2(S, "r_noLookNo");
  var J = S.job; return nvLine2(S, "r_noLook", { tg: J && J.share ? "y_share" : "y_his" });
};
NV_R.knockFirst = function (S) {
  var rec = NV_WI && NV_WI.n == S.name && absMin() - NV_WI.t < 5;
  if (!rec) return nvLine2(S, "r_knockFirstNo");
  nvRelAdd(S, NV_ST, 0, 0, 0, -1, ""); return nvLine2(S, "r_knockFirst");
};
// أزرار جديدة في نافذة الكلام، ومقترحات بحسب الحال
var NV_OPTX = [
  ["cmd", { id: "bathOut", s: ["اخرج من الحمام.", "اخرجي من الحمام.", "اخرجا من الحمام.", "اخرجوا من الحمام.", "اخرجن من الحمام."] }],
  ["cmd", { id: "noLook", s: ["لا تنظر إليّ.", "لا تنظري إليّ.", "لا تنظرا إليّ.", "لا تنظروا إليّ.", "لا تنظرن إليّ."] }],
  ["cmd", { id: "knockFirst", s: ["اطرق الباب أولًا!", "اطرقي الباب أولًا!", "اطرقا الباب أولًا!", "اطرقوا الباب أولًا!", "اطرقن الباب أولًا!"] }]
];
var NV_SUGX = [function (C, add) {
  if (nvBathWith().length) { add("bathOut"); add("noLook"); }
  if (NV_WI && absMin() - NV_WI.t < 3) { add("knockFirst"); add("noLook"); }
}];

// ---- كل نبضة: الباب المقفل، والمزلاج، والمفاتيح ----
var NV_BSANE = 0;
nvBrain = (function (prev) { return function (S, dt) {
  var now = absMin(); if (now - NV_BSANE > 1 || now < NV_BSANE) { NV_BSANE = now; try { nvBathSane(); } catch (er) {} }
  if (!S.away && !S._sim && !NV_SKIPPING) {
    try { if (S.lockHit) nvLockHit(S); } catch (er) {}
    try { nvLatchCheck(S); } catch (er) {}
    try { nvKeyFromPl(S); } catch (er) {}
    try { if (!S.job) nvKeyBack(S); } catch (er) {}
  }
  return prev(S, dt);
}; })(nvBrain);

// =====================================================================
// 58) الأضواء والأجهزة: الوعي بما يحدث للنور (إطفاء، عبث بالمفتاح، انقطاع)، وتشخيص التلفاز الذي لا يعمل
//     كله عام لكل الشخصيات: من في الغرفة يلاحظ، ومن يحتاج النور لعمله يعيده، ومن لا يعرف يخبر أباه أو أمه
// =====================================================================
var NV_LSNAP = null, NV_LBYNPC = {}, NV_LWT = 0;
// ما يُشعَل بيد الساكن نفسه لا يُحسب على ستيفن
nvLightSet = (function (prev) { return function (S, key, on) { if (!!FUS[key] != !!on) NV_LBYNPC[key] = performance.now(); return prev.apply(this, arguments); }; })(nvLightSet);
function nvLightKeys() { var L = []; Object.keys(NVD.light).forEach(function (rk) { NVD.light[rk].forEach(function (k) { L.push([rk, k]); }); }); return L; }
// الأعمال التي لا تُعمل في الظلام
var NV_NEEDLIT = { study: 1, hw: 1, sew: 1, read: 1, draw: 1, quran: 1, dress: 1, dressH: 1, ironing: 1, fold: 1 };
function nvLightWatch() {
  var rt = performance.now(); if (rt - NV_LWT < 150) return; NV_LWT = rt;
  var K = nvLightKeys();
  if (!NV_LSNAP) { NV_LSNAP = {}; K.forEach(function (q) { NV_LSNAP[q[1]] = FUS[q[1]] && hxKeyOn(q[1]) ? 1 : 0; }); return; }
  K.forEach(function (q) {
    var k = q[1], v = FUS[k] && hxKeyOn(q[1]) ? 1 : 0; if (v == NV_LSNAP[k]) return; NV_LSNAP[k] = v;
    if (NV_SKIPPING || rt - (NV_LBYNPC[k] || -1e9) < 2500) return;
    var pw = !!FUS[k] && !hxKeyOn(k);   // المفتاح ما زال مشغّلًا والنور انطفأ: انقطعت الكهرباء
    var byP = !pw && player && nvHomeE(player) && !player.asleep && (hmRoomK(player) == q[0] || nvNearFu(player, NVD.sw[k] || NV_LAMPFU[k] || k, 22));
    nvLightEvent(q[0], k, v, byP, pw);
  });
}
function nvNearFu(e, fid, r) { var T = fid && nvSpot("fu:" + fid); return !!(T && Math.hypot(e.x - T.x, e.y - T.y) < r && (e.floor || 0) == (T.f || 0)); }
function nvLightEvent(rk, k, v, byP, pw) {
  var now = absMin();
  NV_ORDER.forEach(function (n) {
    var S = NV[n]; if (!S || S.away || S._sim || !nvHomeE(S.e) || hmRoomK(S.e) != rk) return;
    var e = S.e, O = S.odd;
    if (e.asleep) return;
    O.lt = (O.lt || []).filter(function (t) { return now - t < 1; }); if (byP) O.lt.push(now);
    // عبث بالمفتاح: أربع مرات في دقيقة
    if (byP && O.lt.length >= 4) {
      if (now - (O.ltF || -99) < 5) return; O.ltF = now;
      nvRelAdd(S, NV_ST, 0, 0, 0, 3, "ظل ستيفن يطفئ النور ويشعله.");
      nvMem(S, "event", "ظل ستيفن يعبث بمفتاح النور.", { who: NV_ST, s: 0.35 });
      nvLater(500, function () { nvSay(S, nvLine2(S, "lightFlicker", { o: NV_ST }), 1); });
      return;
    }
    if (v) return;   // أُشعل: لا شيء يقال (إلا العبث أعلاه)
    if (!nvDark(e)) return;   // ما زال في الغرفة نور كافٍ (نهار أو مصباح آخر)
    if (pw) {
      if (!nvCan(S, "pwOut", 10)) return;
      nvMem(S, "obs", "انطفأ النور فجأة ومفتاحه مشغّل: " + hxWhy(HX_KEYFIX[k] || HX_KEYDEV[k] || k) + ".", { s: 0.5 }); S.b.puzzle = nvC(S.b.puzzle + 2);
      nvLater(700, function () { nvSay(S, nvLine2(S, "powerOut"), 1); });
      return;
    }
    if (!byP) return;
    if (O.ltOff && now - O.ltOff < 0.3) return; O.ltOff = now;
    var j = nvJobId(S), need = NV_NEEDLIT[j], tg = need ? "y_need" : nvPraying(S) ? "y_pray" : e.fuBed ? "y_bed" : "y_room";
    if (e.fuBed) { nvLater(600, function () { var t = nvLine2(S, "lightOffBed"); if (t) nvSay(S, t, 0); }); return; }
    nvRelAdd(S, NV_ST, 0, 0, 0, need ? 2 : 1, "");
    nvLater(700, function () { nvSay(S, nvLine2(S, "lightOffMe", { tg: tg, o: NV_ST }), 1); });
    if (need || S.P.tr.tidy > 0.6 || nvRoll("relit|" + S.name + "|" + Math.floor(now)) < 0.5) S.relit = { k: k, t: now };
  });
}
// يعيد النور: المصباح المكتبي بيده وهو جالس، وإلا يمشي إلى المفتاح ويعود إلى عمله
function nvRelight(S) {
  var R = S.relit; if (!R) return; var now = absMin(); if (now - R.t < 0.05) return; S.relit = null;
  var e = S.e, J = S.job, rk = nvHomeE(e) ? hmRoomK(e) : ""; if (!J || e.asleep || !nvDark(e)) return;
  // أمير على مكتبه: مصباح المكتب في متناول يده
  if (S.P.voice == "amir" && rk == "bro" && e.seat && e.seat.fu && e.seat.fu.id == "chairA") {
    if (!FUS.lampA) { FUS.lampA = 1; nvSnd("click", e); fuClearCache("desk"); }
    if (!hxKeyOn("lampA")) { nvSay(S, nvLine2(S, "lampDead"), 0); nvMem(S, "obs", "مصباح مكتبي لا يضيء: " + hxWhy("lampA") + ".", { s: 0.45 }); }
    else { NV_LBYNPC.lampA = performance.now(); return; }
  }
  var key = NVD.roomL[rk]; if (!key || !NVD.sw[key]) return;
  if (FUS[key] && !hxKeyOn(key)) return;   // مشغّل ولا كهرباء: لا فائدة
  // الخطوات من آخر «ذهاب» قبل الخطوة الحالية حتى الحالية: تُعاد بعد إشعال النور
  var g = J.i; while (g > 0 && J.s[g] && J.s[g].k != "go") g--;
  var back = J.s[g] && J.s[g].k == "go" ? J.s.slice(g, J.i) : [];
  nvStand(e);
  J.s.splice(J.i, 0, nvG("fu:" + NVD.sw[key], "يعيد إشعال النور"), nvD(function (S2) { nvLightSet(S2, key, 1); return true; }, "يعيد إشعال النور"));
  if (back.length) Array.prototype.splice.apply(J.s, [J.i + 2, 0].concat(back));
  J.t0 = null; J.go = 0; e.path = null;
}

// ---- التلفاز لا يعمل: يتفقد القابس ومفتاح المقبس ولوحة القواطع، أو يخبر أباه أو أمه ----
function nvDevWhy(dev) {
  if (!fuPower()) return "grid";
  if (dev == "tv") { if (FUS.tvPlug === 0) return "plug"; if (!FUS.sockOn_lvSock) return "sw"; }
  var w = hxWhy(dev);
  if (/قابسه غير موصول/.test(w)) return "plug";
  if (/مفتاح المقبس مطفأ/.test(w)) return "sw";
  if (/القاطع الرئيسي|مصهر|الجهد|كاليدور/.test(w) || (typeof hxFeedOut == "function" && hxFeedOut())) return "grid";
  if (/قاطع/.test(w)) return "brk";
  return "?";
}
var NV_BRKOK = { karim: 1, amir: 1, layla: 1 };   // من يعرف لوحة القواطع خلف الدرج
function nvBrkFix(S) {
  var fixed = 0, hot = 0;
  Object.keys(HX.brk).forEach(function (id) {
    var B = HX.brk[id]; if (B.b != "s4" || B.main || (!B.tripped && B.on)) return;
    if (B.heat > 0.7 && B.tripped) { hot = 1; return; }
    B.tripped = 0; B.on = 1; B.why = ""; HX.dirty = 1; hxSolve(0);
    if (hxHasShort(id)) { hxTrip(B, "التماس ما زال قائمًا"); hot = 2; return; }
    fixed++; nvMem(S, "act", "رفعتُ قاطع «" + B.n + "» في اللوحة خلف الدرج.", { s: 0.4 });
  });
  try { hxPost(); } catch (er) {}
  return fixed ? "ok" : hot == 2 ? "short" : hot ? "hot" : "none";
}
function nvJobTvFix(S, ch) {
  var can = NV_BRKOK[S.P.voice];
  return nvJob("tvfix2", "يتفقد التلفاز", [
    nvG("fu:lvSock", "يتفقد قابس التلفاز"),
    nvD(function (S2, J) {
      var k = nvDevWhy("tv");
      if (k == "plug") {
        var old = PR_SID; PR_SID = "lvSock"; var busy = prSockC(); PR_SID = old;
        if (busy) { J.busy = 1; nvSay(S2, nvLine2(S2, "tvSockBusy", { it: fuItName(busy) }), 0); }
        else { FUS.tvPlug = 1; fuClearCache("lvSock"); fuClearCache("lvTVCab"); fuClearCache("lvTV"); nvSnd("click", S2.e); nvSay(S2, nvLine2(S2, "tvFixPlug"), 0); nvMem(S2, "act", "وجدتُ قابس التلفاز مفصولًا فأعدته إلى المقبس.", { s: 0.4 }); }
      }
      if (!J.busy && !FUS.sockOn_lvSock) { FUS.sockOn_lvSock = 1; fuClearCache("lvSock"); HX.dirty = 1; nvSnd("click", S2.e); nvSay(S2, nvLine2(S2, "tvFixSw"), 0); nvMem(S2, "act", "كان مفتاح مقبس التلفاز مطفأً فشغّلته.", { s: 0.4 }); }
      try { hxSolve(0); } catch (er) {}
      if (nvTvOK()) { J.ok = 1; return true; }
      k = nvDevWhy("tv"); J.k = k;
      if (k == "brk" && can) J.brk = 1; else if (k != "grid") J.tell = 1;
      if (k == "grid") { nvSay(S2, nvLine2(S2, "powerOut"), 0); }
      return true;
    }, "يتفقد القابس والمقبس"),
    nvWhen(nvG("fu:hxPanel", "يذهب إلى لوحة القواطع خلف الدرج"), function (S2, J) { return J.brk; }),
    nvWhen(nvD(function (S2, J) {
      var r = nvBrkFix(S2); nvSnd("click", S2.e);
      if (r == "ok" && nvTvOK()) { J.ok = 1; nvSay(S2, nvLine2(S2, "brkFixed"), 0); return true; }
      nvSay(S2, nvLine2(S2, r == "short" ? "brkShort" : r == "hot" ? "brkHot" : "tvNoIdea"), 0); J.tell = S2.P.voice != "karim";
      return true;
    }, "يرفع القاطع"), function (S2, J) { return J.brk; }),
    // لا يعرف السبب: يخبر أباه (أو أمه)
    nvWhen(nvG(function (S2) { var P = nvTvParent(S2); return P ? "e:" + P.name : null; }, "يخبر أهله أن التلفاز لا يعمل"), function (S2, J) { return J.tell && !!nvTvParent(S2); }),
    nvWhen(nvD(function (S2, J) {
      var P = nvTvParent(S2); if (!P) return true;
      nvSay(S2, nvLine2(S2, "tvTell", { o: P.name }), 1);
      nvLater(1500, function () { nvSay(P, nvLine2(P, "tvTellR", { o: S2.name }), 0); if (!nvBusy(P)) nvQueue(P, nvJobTvFix(P, 0), true); });
      return true;
    }, "يخبر أهله"), function (S2, J) { return J.tell && !!nvTvParent(S2); }),
    nvD(function (S2, J) { if (J.ok) { nvSay(S2, nvLine2(S2, "tvFixed"), 0); if (ch) { S2.next = S2.next || []; S2.next.unshift(nvJobTV(S2, ch, 25)); } } return true; })
  ]);
}
function nvTvParent(S) {
  var L = ["كريم نجيم", "ليلى نجيم", "أمير نجيم"].map(function (n) { return NV[n]; }).filter(function (P) { return P && P !== S && !P.away && nvHomeE(P.e) && !P.e.asleep; });
  return L[0] || null;
}
// يحل محل «التلفاز معطل» والانصراف: يتفقده
nvJobTV = (function (prev) { return function (S, ch, m) {
  var J = prev(S, ch, m);
  J.s.forEach(function (st) {
    if (st.k != "do" || st.a != "يشغّل التلفاز") return; var f = st.f;
    st.f = function (S2, J2) { var r = f(S2, J2); if (r === "end" && J2.dead && !S2.day.tvFix) { S2.day.tvFix = 1; S2.next = S2.next || []; S2.next.unshift(nvJobTvFix(S2, ch)); } return r; };
  });
  return J;
}; })(nvJobTV);
nvBrain = (function (prev) { return function (S, dt) {
  try { nvLightWatch(); } catch (er) {}
  if (S.relit && !S.away && !S._sim) try { nvRelight(S); } catch (er) {}
  if (S.e.afterDir && !S.e.path) { S.e.dir = S.e.afterDir; S.e.afterDir = null; }
  if (!S._sim && (!S.hjT || absMin() - S.hjT > 1 || absMin() < S.hjT)) { S.hjT = absMin(); try { nvHijabTick(S); } catch (er) {} }
  return prev(S, dt);
}; })(nvBrain);

// ---------------------------------------------------------------------
// 70) ما يلبسه ستيفن: يرونه ويتصرفون — العري، والملابس المستعارة، والمديح بحسب ذوق كل واحد
//     يُرى الظاهر فقط: القطعة الخارجية من الأعلى والأسفل، والحذاء أو الجورب، والقبعة، وما على الرقبة
// ---------------------------------------------------------------------
function nvPlVis() {
  var E = (typeof PS != "undefined" && PS.eq) || {}, T = E.top || [], B = E.bot || [], L = [];
  if (T[0]) L.push(T[0]);
  if (B[0] && fuIK(B[0]) != "under") L.push(B[0]);
  if (E.shoes) L.push(E.shoes); else if (E.socks) L.push(E.socks);
  if (E.hat) L.push(E.hat); if (E.neck) L.push(E.neck);
  return L.filter(function (z) { return z && PKDEF[z]; });
}
// ما يلبسه فرد من العائلة ويظهر (الأعلى والأسفل الخارجيان والحذاء وما على الرأس)
function nvNpcVis(S) {
  var by = {}; nvWornL(S).forEach(function (z) { by[nvClKind(z)] = z; });
  var top = by.abaya || by.coat || by.jacket || by.hoodie || by.sweater || by.cardigan || by.pajama || by.thobe || by.dress || by.pinafore || by.blouse || by.shirt || by.tee;
  return [top, by.pants, by.shoe || by.sneaker || by.sandal, by.hijab, by.scarf, by.cap].filter(function (z) { return z; });
}
function nvOwnerOf(id) { var v = nvOwnerV(id); if (!v || v == "st") return v; var n = null; Object.keys(NV).forEach(function (k) { if (NV[k].P.voice == v) n = k; }); return n; }
function nvItNm(id) { return nvBaseName(id); }

// ---- اللون: تدرّجه وتشبّعه وإضاءته (لذوق كل واحد) ----
function nvHsl(hex) {
  var m = /^#?([0-9a-f]{6})$/i.exec(String(hex || "")); if (!m) return null;
  var n = parseInt(m[1], 16), r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
  var mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn, s = d ? d / (1 - Math.abs(2 * l - 1)) : 0, h = 0;
  if (d) { h = mx == r ? ((g - b) / d) % 6 : mx == g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; if (h < 0) h += 360; }
  return { h: h, s: s, l: l };
}
// الذوق: +1 يعجبه، -1 لا يعجبه، 0 لا رأي
var NV_TASTE = {
  layla: function (id, k, c) { if ((fuSt(id).dirt || 0) > 0.4) return -1; if (/^(thobe|shirt|blouse)$/.test(k)) return 1; if (/^(shorts|vest)$/.test(k)) return -1; if (c && c.s > 0.3 && c.h >= 20 && c.h <= 60) return 1; return 0; },
  karim: function (id, k, c) { if (k == "thobe") return 1; if (k == "shirt" && (!c || c.s < 0.4)) return 1; if (/^(shorts|vest)$/.test(k)) return -1; if (k == "hoodie" && c && c.s > 0.5) return -1; return 0; },
  nadine: function (id, k, c) { if (!c) return 0; if (c.s > 0.35 && c.l > 0.3 && c.l < 0.82) return 1; if (c.l < 0.22 || c.s < 0.1) return -1; return 0; },
  amir: function (id, k, c) { if (!c) return 0; if (c.l < 0.32 || (c.s < 0.15 && c.l < 0.6)) return 1; if (c.s > 0.5 && c.l > 0.42) return -1; return 0; }
};
function nvTaste(S) {
  var V = nvPlVis(), f = NV_TASTE[S.P.voice]; if (!V.length || !f) return null;
  var main = V[0], k = fuIK(main), c = nvHsl(fuCol(main)), sc = f(main, k, c);
  return sc ? { sc: sc, id: main } : null;
}

// ---- العقاب: كريم يمنع التلفاز الليلة، والكبار يذكّرون ستيفن إن شغّله ----
var NV_PUN = null;   // { k: "tv", until, by, why }
function nvPunish(S, k, mins, why) {
  NV_PUN = { k: k, until: absMin() + mins, by: S.name, why: why || "" };
  Object.keys(NV).forEach(function (n) { var O = NV[n]; if (!O.away) nvMem(O, "rel", "عاقب " + (O === S ? "" : S.P.short + " ") + "ستيفن: لا تلفاز حتى الغد" + (why ? " (" + why + ")" : "") + ".", { who: NV_ST, s: 0.5 }); });
}
function nvPunTv() {
  if (!NV_PUN || NV_PUN.k != "tv" || absMin() > NV_PUN.until) return;
  if (!FUS.tv || !player || !nvHomeE(player)) { NV_PUN.tvSeen = 0; return; }
  if (Object.keys(NV).some(function (n) { return NV[n].tvOn; })) return;   // شغّله أحدهم لنفسه
  if (NV_PUN.tvSeen && absMin() - NV_PUN.tvSeen < 4) return;
  var W = ["كريم نجيم", "ليلى نجيم", "أمير نجيم", "نادين نجيم"].map(function (n) { return NV[n]; }).filter(function (O) { return O && !O.away && !O.e.asleep && nvHomeE(O.e) && nvClarity(O.e, player, 0) >= 0.45 && hmRoomK(O.e) == "living"; });
  if (!W.length) return;
  var O = W[0]; NV_PUN.tvSeen = absMin();
  nvSay(O, nvLine2(O, "punTv"), 1);
  if (O.P.voice == "karim" || O.P.voice == "layla") nvLater(2200, function () { if (FUS.tv && !O.away) { FUS.tv = 0; fuClearCache("lvTV"); nvSnd("click", O.e); } });
  if (O.P.voice == "karim") nvRelAdd(O, NV_ST, 0, -1, -1, 4, "شغّل ستيفن التلفاز وهو معاقب.");
}

// ---- العري: كل واحد بطبعه ----
function nvBareTag(b) { return b == "shirtless" ? "y_shirt" : b == "nude" ? "y_nude" : "y_under"; }
function nvBareSeen(S, bare, now) {
  var O = S.odd, v = S.P.voice, tg = nvBareTag(bare);
  if (bare != "shirtless") { var tm0 = nvTm(now); if (tm0 < 690) S.day.gmS = 1; else if (tm0 >= 1050) S.day.geS = 1; S.hN = (S.hN || 0) + 1; }   // الصدمة أولًا: لا تحية بعدها (تُلغى التحية التي كانت على لسانه)
  var again = O.bareT != null && now - O.bareT < 30 && O.bareK == bare;
  O.bareK = bare; O.bareT = now; O.bareN = (O.bareN || 0) + 1;
  if (bare == "shirtless" && (v == "amir" || (v == "karim" && !NV["نادين نجيم"]) ) && nvRnd(S, "shirt") < 0.5) return false;   // بلا قميص أمام أخيه: لا يعلّق كل مرة
  nvMem(S, "anom", bare == "shirtless" ? "رأيتُ ستيفن بلا قميص." : bare == "nude" ? "رأيتُ ستيفن عاريًا في البيت!" : "رأيتُ ستيفن يمشي بملابسه الداخلية.", { who: NV_ST, s: bare == "shirtless" ? 0.25 : 0.7 });
  S.b.puzzle = nvC(S.b.puzzle + (bare == "shirtless" ? 2 : 8));
  if (again) { nvSayAsk(S, "bareAgain", { tg: tg }, { k: "bare", bare: bare }, 500); if (v == "karim") nvRelAdd(S, NV_ST, 0, -2, -3, 8, "لم يلبس ستيفن ملابسه بعد أن أمرته."); return true; }
  if (v == "nadine" && bare != "shirtless") {
    nvSay(S, nvLine2(S, "bareSee", { tg: tg }), 1); S.b.mood = nvC(S.b.mood - 4);
    nvRelAdd(S, NV_ST, 0, 0, -1, 4, "مشى ستيفن أمامي بلا ملابس.");
    nvBareTell(S, bare); return true;
  }
  if (v == "karim" && bare != "shirtless") {
    nvOffense(S, "bare", bare); nvRelAdd(S, NV_ST, 0, -1, -2, 6, "مشى ستيفن في البيت بلا ملابس.");
    nvSayAsk(S, "bareSee", { tg: tg }, { k: "bare", bare: bare }, 300);
    if (bare == "nude" || (O.bareN || 0) >= 2) nvLater(4200, function () { if (!S.away) { nvPunish(S, "tv", Math.max(60, 1440 - nvTm(absMin()) + 240), "مشى بلا ملابس"); nvSay(S, nvLine2(S, "punGive"), 0); } });
    return true;
  }
  if (v == "layla" && bare != "shirtless") nvRelAdd(S, NV_ST, 0, 0, 0, 3, "");
  nvSayAsk(S, "bareSee", { tg: tg }, bare == "shirtless" ? null : { k: "bare", bare: bare }, 400);
  return true;
}
// نادين تهرب وتخبر أباها (أو أمها إن لم يكن)؛ ومن يُخبَر يأتي ويوبخ ستيفن
function nvBareTell(S, bare) {
  var P = ["كريم نجيم", "ليلى نجيم"].map(function (n) { return NV[n]; }).filter(function (O) { return O && !O.away && !O.e.asleep && nvHomeE(O.e); })[0];
  if (!P || S.away) { nvQueue(S, nvJob("goroom", "تهرب إلى غرفتها", [nvG("room", "تهرب إلى غرفتها"), nvW(6, "في غرفتها")]), true); return; }
  nvQueue(S, nvJob("tell", "تخبر " + P.P.short + " بما رأت", [
    { k: "go", to: function () { return "e:" + P.name; }, a: "تركض إلى " + P.P.short },
    nvD(function (S2) { nvFace(S2.e, P.e); nvSay(S2, nvLine2(S2, "bareTell", { tg: nvBareTag(bare), o: P.name }), 1); return true; }, "تخبره"),
    nvW(0.4, "تنتظر"),
    nvD(function (S2) {
      if (P.away || P.e.asleep) return true;
      nvSay(P, nvLine2(P, "bareToldR"), 0); P.hN = (P.hN || 0) + 1; var tm1 = nvTm(absMin()); if (tm1 < 690) P.day.gmS = 1; else if (tm1 >= 1050) P.day.geS = 1; nvMem(P, "rel", "أخبرتني نادين أن ستيفن يمشي في البيت " + (bare == "nude" ? "عاريًا" : "بملابسه الداخلية") + ".", { who: NV_ST, s: 0.6 });
      if (P.P.voice == "karim") { nvOffense(P, "bare", bare); nvRelAdd(P, NV_ST, 0, -1, -2, 6, "أخبرتني نادين أن ستيفن مشى بلا ملابس."); }
      nvQueue(P, nvJob("scold", "ذاهب ليكلم ستيفن", [nvG("player", "ذاهب إلى ستيفن"),
        nvD(function (S3) {
          nvFace(S3.e, player); var still = !!nvPlBare() && nvPlBare() != "shirtless";
          nvSayAsk(S3, "bareScold", { tg: still ? "y_still" : "y_dressed" }, { k: "bare", bare: bare, scold: 1 }, 200);
          S3.odd.bareK = nvPlBare(); S3.odd.bareT = absMin();
          if (S3.P.voice == "karim") nvLater(3600, function () { if (!S3.away) { nvPunish(S3, "tv", Math.max(60, 1440 - nvTm(absMin()) + 240), "مشى بلا ملابس"); nvSay(S3, nvLine2(S3, "punGive"), 0); } });
          return true; }, "يوبخ ستيفن"), nvW(1.5, "واقف عند ستيفن")]), true);
      return true; }, "تخبره"),
    nvG("room", "تذهب إلى غرفتها"), nvW(5, "في غرفتها")
  ], { sticky: 1 }), true);
}
NV_ASKR.bare = function (S, v, ask) {
  var ok = v == "ok" || v == "yes";
  if (ok) { nvRelAdd(S, NV_ST, 0, 1, 1, -2, ""); return nvLine2(S, "r_bareOk"); }
  nvOffense(S, "bare", ask && ask.bare); nvRelAdd(S, NV_ST, 0, -1, -2, 5, "رفض ستيفن أن يلبس ملابسه.");
  if (S.P.voice == "karim" && !(NV_PUN && absMin() < NV_PUN.until)) nvLater(2600, function () { nvPunish(S, "tv", Math.max(60, 1440 - nvTm(absMin()) + 240), "رفض أن يلبس"); nvSay(S, nvLine2(S, "punGive"), 0); });
  if (S.P.voice == "nadine") nvLater(1800, function () { nvBareTell(S, (ask && ask.bare) || "under"); });
  return nvLine2(S, "r_bareNo");
};

// ---- الملابس المستعارة: صاحبها يعرفها، والآخرون يعرفون لمن هي ----
function nvBorrowSeen(S, now) {
  var O = S.odd; O.brw = O.brw || {}; var d = nvD0(now);
  var hit = nvPlVis().filter(function (z) { var w = nvOwnerOf(z); return w && w != "st" && O.brw[z] != d; })[0];
  if (!hit) return false;
  O.brw[hit] = d; var w = nvOwnerOf(hit), mine = w == S.name;
  if (!mine && nvRnd(S, "brw") > 0.6) return false;
  var c = { it: nvItNm(hit), o: w, tg: mine ? "" : "y_" + NV[w].P.voice };
  if (mine) { nvMem(S, "obs", "ستيفن يلبس " + nvItNm(hit) + " الذي لي.", { who: NV_ST, s: 0.4 }); if (S.P.voice == "nadine" || S.P.voice == "layla") S.b.puzzle = nvC(S.b.puzzle + 6); return nvSayAsk(S, "borrowMine", c, { k: "brw", id: hit }, 500); }
  nvMem(S, "obs", "ستيفن يلبس " + nvItNm(hit) + " " + NV[w].P.short + ".", { who: NV_ST, s: 0.3 });
  return nvSayAsk(S, "borrowOther", c, { k: "brw", id: hit, o: w }, 500);
}
NV_ASKR.brw = function (S, v, ask) {
  var mine = ask && nvOwnerOf(ask.id) == S.name;
  if (mine) return nvLine2(S, "r_brwMine", { tg: v == "no" ? "y_no" : "y_yes" });
  return nvLine2(S, "r_brwOther", { tg: v == "yes" || v == "ok" ? "y_yes" : "y_no", o: ask && ask.o });
};

// ---- المديح والنقد بحسب الذوق: مرة لكل لبسة جديدة ----
function nvFitSeen(S, now) {
  var V = nvPlVis(); if (!V.length) return false;
  var O = S.odd, sig = V.slice().sort().join(",");
  if (O.fitSig == null) { O.fitSig = sig; return false; }   // أول ما يراه: لا يعلّق على ما اعتاده
  if (O.fitSig == sig) return false; O.fitSig = sig;
  if (!nvCan(S, "fit", 90) || nvRnd(S, "fitc") > 0.65) return false;
  var T = nvTaste(S); if (!T) return false;
  nvMem(S, "obs", "غيّر ستيفن لبسه: " + nvItNm(T.id) + (T.sc > 0 ? "، وأعجبني." : "، ولم يعجبني."), { who: NV_ST, s: 0.2 });
  return nvSayAsk(S, T.sc > 0 ? "fitLike" : "fitMeh", { it: nvItNm(T.id) }, { k: "fit", sc: T.sc }, 600);
}
NV_ASKR.fit = function (S, v, ask) {
  var like = ask && ask.sc > 0;
  if (like) { nvRelAdd(S, NV_ST, 1, 0, 0, 0, ""); return nvLine2(S, "r_fitThx"); }
  return nvLine2(S, "r_fitMeh", { tg: v == "no" ? "y_no" : "y_ok" });
};

// ---- كل هذا يحدث حين يرى أحدهم ستيفن فعلًا ----
var _nvSaw8 = nvSawPlayer;
nvSawPlayer = function (S, now, gap) {
  _nvSaw8.apply(this, arguments);
  if (!player || player.asleep || S.away || S.e.asleep || nvQuiet(S) || S.e.chatting || nvInConv(S) || nvPraying(S)) return;
  if (!nvCanSee(S, player) || nvClarity(S.e, player, 0) < 0.5) return;
  if (S.wrT != null && now - S.wrT < 0.25 && now >= S.wrT) return; S.wrT = now;
  try {
    var bare = nvPlBare();
    if (bare && nvInRoom(player, "gbath")) bare = "";   // في الحمام: طبيعي
    if (bare && /^(tell|scold)$/.test(nvJobId(S))) return;   // في طريقه ليخبر أو ليوبخ: الكلام هناك
    if (bare && (S.odd.bareK != bare || now - (S.odd.bareT || -999) >= 30)) { if (nvBareSeen(S, bare, now)) return; }
    if (!bare) S.odd.bareK = "";
    if (nvBorrowSeen(S, now)) return;
    nvFitSeen(S, now);
  } catch (er) { try { console.error(er); } catch (e2) {} }
};
nvBrain = (function (prev) { return function (S, dt) {
  if (S.name == NV_ORDER[0]) try { nvPunTv(); } catch (er) {}
  return prev(S, dt);
}; })(nvBrain);

// ---- أمير يستعير أحيانًا قميص ستيفن (يتشاركان كل شيء)، وستيفن يلاحظ ويقول: «هذا قميصي!» ----
function nvStVisFree(kinds) {
  return Object.keys(PKDEF).filter(function (z) { if (!/^st_/.test(z) || FUGONE[z] || nvHeldByPl(z)) return false; var k = fuIK(z); if (kinds.indexOf(k) < 0) return false; var w = nvFind(z); if (!w || /^nvW_|^nvC_/.test(w.k)) return false; if ((PS.eq.top || []).indexOf(z) >= 0) return false; return (fuSt(z).dirt || 0) < 0.3; });
}
nvFitList = (function (prev) { return function (S, kind) {
  var L = prev.apply(this, arguments);
  if (S.P.voice != "amir" || kind != "home" || !S.day) return L;
  if (S.day.brw == null) S.day.brw = nvRoll("amBrw" + S.day.d) < 0.18 ? 1 : 0;
  if (!S.day.brw) return L;
  var c = nvStVisFree(["tee", "hoodie", "sweater"]).filter(function (z) { var h = nvHsl(fuCol(z)); return !h || h.l < 0.45 || h.s < 0.2; })[0];
  if (!c) return L;
  var k = fuIK(c); L = L.filter(function (z) { var k2 = fuIK(z); return !(k2 == k || (k == "tee" && k2 == "shirt")); }); L.push(c);
  return L;
}; })(nvFitList);
function nvWearsSt(S) { return nvNpcVis(S).filter(function (z) { return /^st_/.test(z); })[0] || null; }
NV_OPTX.push(["cmd", { id: "myShirt", s: "هذا قميصي!" }]);
NV_R.myShirt = function (S) {
  var z = nvWearsSt(S);
  if (!z) return nvLine2(S, "r_myShirtN");
  nvMem(S, "act", "قال لي ستيفن إن " + nvItNm(z) + " الذي ألبسه له.", { who: NV_ST, s: 0.3 });
  if (S.P.voice == "amir") { S.day.brwRet = 1; return nvLine2(S, "r_myShirtY", { it: nvItNm(z) }); }
  return nvLine2(S, "r_myShirtO", { it: nvItNm(z) });
};
NV_SUGX.push(function (C, add) { if ((C.one ? [C.one] : C.H).some(function (S) { return !!nvWearsSt(S); })) add("myShirt"); });

// =====================================================================
// 60) اليدان: لكل شخصية يد يمنى ويد يسرى كستيفن، وما تحمله يظهر في يدها
//     - الصغير (المحفظة، المفاتيح، النظارة، النقود) في الجيب، والحقيبة على الكتف
//     - ما زاد على يدين من الملابس يُحمل كومةً بالذراعين
//     - من يداه ممتلئتان لا يأخذ شيئًا، ومن يأخذ غرضًا يحمله ثم يعيده إلى مكانه
// =====================================================================
var NV_POCKET = /^(wallet|rkey|cpurse|coin|idcard|phone|specs|bill|receipt|envel|lighter|pills|lipbalm|kohl|pins|hpins|cash)$/;
var NV_SHOULDER = /^(backpack|bag)$/;
var NV_PILEK = /^(towel|btowel|ftowel|dtowel|sheet|throw|blanket|duvet|tcloth|rag)$/;
function nvClothy(id) { var k = fuIK(id); return NV_CLK.test(k) || k == "under" || k == "socks" || NV_PILEK.test(k) || (typeof hmWashable == "function" && hmWashable(id)); }
// ما في اليدين الآن: { sh: على الكتف، R، L، pile: كومة بالذراعين، n: عدد الأيدي المشغولة }
function nvHandView(S) {
  var L = nvCarry(S).filter(function (z) { return z && !FUGONE[z] && PKDEF[z]; }), hand = [], sh = null;
  L.forEach(function (z) { var k = fuIK(z); if (NV_POCKET.test(k)) return; if (!sh && NV_SHOULDER.test(k)) { sh = z; return; } hand.push(z); });
  var V = { sh: sh, R: null, L: null, pile: null, n: 0 };
  if (hand.length > 2) { V.pile = hand; V.n = 2; return V; }
  V.R = hand[0] || null; V.L = hand[1] || null; V.n = hand.length; return V;
}
function nvFreeHands(S) { return 2 - nvHandView(S).n; }

// ---- مكان الغرض: قطعة الأثاث التي تضم حاويته، وغرفتها ----
var NV_CTFU = {}, NV_CTFUX = { drs1: "dresser", drs2: "dresser", drs3: "dresser", gbCup: "gbSink", gbShelf: "gbSink", gbUnder: "gbSink" };
function nvCtFu(ct) {
  if (!ct) return null;
  if (ct.indexOf("i:") == 0) { var pid = ct.slice(2), w = nvFind(pid) || (FUDEFLOC[pid] ? { k: FUDEFLOC[pid][0] } : null); return w ? nvCtFu(w.k) : null; }
  if (NV_CTFU[ct] !== undefined) return NV_CTFU[ct];
  var r = FUID[ct] ? ct : (NV_CTFUX[ct] && FUID[NV_CTFUX[ct]] ? NV_CTFUX[ct] : null);
  if (!r) FU.some(function (o) { if (o.ct == ct) { r = o.id; return true; } return false; });
  return (NV_CTFU[ct] = r);
}
function nvFuRoom(fid) {
  var o = fid && FUID[fid]; if (!o) return "";
  var b = BID[o.b] || BID.s4; if (b !== BID.s4) return "";
  return hmRoomK({ x: b.x + o.x + o.w / 2, y: b.y + o.y + o.d / 2, floor: o.f || 0 }) || "";
}
function nvHomeRoom(id) { var h = nvHome(id); return h ? nvFuRoom(nvCtFu(h[0])) : ""; }

// ---------------------------------------------------------------------
// الرسم: الغرض في اليد بحجمه الحقيقي (مقياس أسطح الأثاث نفسه: 0.05 وحدة لكل بكسل أيقونة)
// ---------------------------------------------------------------------
var NV_BB = {};
function nvFrameBB(name, dir, act) {
  var key = name + "|" + dir + "|" + act; if (NV_BB[key]) return NV_BB[key];
  var c = null; try { c = npWorldFrame(name, dir, act, 0); } catch (er) { c = null; }
  var r = { x0: 70, y0: 40, x1: 92, y1: 142, W: 162 };
  if (c && c.width) {
    try {
      var D = c.getContext("2d").getImageData(0, 0, c.width, c.height).data, x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
      for (var y = 0; y < c.height; y += 1) for (var x = 0; x < c.width; x += 1) if (D[(y * c.width + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (x1 > 0) r = { x0: x0, y0: y0, x1: x1, y1: y1, W: c.width };
    } catch (er2) {}
  }
  return (NV_BB[key] = r);
}
// موضع الكف من هيكل الجسم، والغرض بمقاسه ومقبضه: hdNpc في v160، وهي نفسها ليدي ستيفن وكل من في المدينة
function nvDrawHeld(e, V, front) { hdNpc(e, V, front); }
var _chDrawNVH = chDraw;
chDraw = function (e) {
  var S = e && e.name && typeof NV != "undefined" ? NV[e.name] : null;
  if (!S || S.e !== e || e.fuBed || e.asleep || e.act == "lie" || e.act == "bed" || e.away) return _chDrawNVH(e);
  var V = nvHandView(S); if (!V.R && !V.L && !V.pile && !V.sh) return _chDrawNVH(e);
  nvDrawHeld(e, V, false); _chDrawNVH(e); nvDrawHeld(e, V, true);
};

// ---------------------------------------------------------------------
// ما يعطيه ستيفن: بحسب اليدين، ونوع الغرض، وصاحبه، ومن أين أُخذ
// ---------------------------------------------------------------------
var NV_TRASHK = /^(crumple|wrapper|shard|receipt|tissuef)$/, NV_TOYK = /^(doll|teddy)$/;
function nvIsTrash(id) { var k = fuIK(id), s = FUST[id] || {}; return NV_TRASHK.test(k) || s.used || s.trash || (k == "tissue" && s.used); }
function nvDirtyCl(id) { var s = FUST[id] || {}; return nvClothy(id) && ((s.dirt || 0) > 0.4 || s.wetD || (s.mud || 0) > 0.3); }
// يحمل الغرض قليلًا ثم يعيده إلى مكانه (أو إلى سلة الغسيل أو المهملات)
function nvJobPutAway(S, id, to) {
  var home = to || (nvHome(id) || [])[0], fid = nvCtFu(home);
  if (!home || !fid) return null;
  var lbl = to == "hamper" ? "يضع الغسيل الوسخ في السلة" : to == "ktTrash" ? "يرمي القمامة" : "يعيد " + nvItNm(id) + " إلى " + itPl(nvItNm(id));
  return nvJob("putaway", lbl, [
    nvW(0.4, "يمسك " + nvItNm(id)),
    nvG("fu:" + fid, lbl),
    nvD(function (S2) {
      if (!nvHas(S2, id)) return true;
      if (to == "ktTrash") { nvDrop(S2, id, "ktTrash", 0); return true; }
      if (to) { nvDrop(S2, id, to, 0); return true; }
      if (!nvPutHome(S2, id)) nvDrop(S2, id, home, 0);
      return true;
    }, lbl)
  ]);
}
function nvGiveTake(S, h, id, rel, why) { PS.hands[h] = null; plHudT = 0; nvTake(id); nvPut(id, NV_CTK[S.P.voice].c, 0); if (rel) nvRelAdd(S, NV_ST, rel, 1, 0, -1, why || ""); }
var _nvTake9 = nvTakeGift;
nvTakeGift = function (S, h) {
  var it = PS.hands[h]; if (!it || !it.id || !PKDEF[it.id]) return _nvTake9.apply(this, arguments);
  if (!nvNear(S, NVD.handR) || nvRel(S, NV_ST).a > 70) return _nvTake9.apply(this, arguments);
  var id = it.id, k = fuIK(id), v = S.P.voice, ow = nvOwnerV(id), nm = plItemName(it), c = { it: nm };
  // اليدان: الجيب يتسع للصغير، وغير ذلك يحتاج يدًا فارغة
  if (!NV_POCKET.test(k) && nvFreeHands(S) < 1) { nvRelAdd(S, NV_ST, 0, 0, 0, 1, ""); return nvLine2(S, "gift_handsFull", c); }
  // ثياب وسخة: الأم تأخذها إلى السلة، والباقون يرفضون
  if (nvDirtyCl(id) && k != "under") {
    if (v == "layla") { nvGiveTake(S, h, id, 1); var J = nvJobPutAway(S, id, "hamper"); if (J) nvQueue(S, J, true); return nvLine2(S, "gift_dirtyClMom", c); }
    nvRelAdd(S, NV_ST, 0, 0, 0, v == "nadine" ? 4 : 2, ""); return nvLine2(S, "gift_dirtyClNo", c);
  }
  // قمامة
  if (nvIsTrash(id)) {
    if (v == "layla") { nvGiveTake(S, h, id, 0); var J2 = nvJobPutAway(S, id, "ktTrash"); if (J2) nvQueue(S, J2, true); return nvLine2(S, "gift_trashMom", c); }
    nvRelAdd(S, NV_ST, 0, 0, 0, 2, ""); return nvLine2(S, "gift_trash", c);
  }
  // غرضه هو: من أين جاء؟ لعبة نادين، أو شيء من غرفته
  if (ow == v && !NV_CLK.test(k) && k != "under") {
    var room = nvHomeRoom(id), fromRoom = room && room == S.P.room, missed = S.odd && S.odd.miss && S.odd.miss[id];
    nvGiveTake(S, h, id, missed ? 2 : 0, missed ? "أعاد إليّ ستيفن " + nm + "." : "");
    var J3 = nvJobPutAway(S, id); if (J3) nvQueue(S, J3);
    if (missed) { delete S.odd.miss[id]; return nvLine2(S, "r_giveMine", c); }
    if (v == "nadine" && NV_TOYK.test(k)) { nvRelAdd(S, NV_ST, 0, -1, 0, 5, "وجدتُ " + nm + " مع ستيفن."); nvMem(S, "anom", "كانت " + nm + " مع ستيفن، ولا أعرف متى أخذها من غرفتي.", { who: NV_ST, s: 0.6 }); return nvLine2(S, "gift_toyN", c); }
    if (fromRoom) { nvRelAdd(S, NV_ST, 0, 0, 0, v == "nadine" ? 4 : 2, ""); nvMem(S, "anom", "كان " + nm + " مع ستيفن، ومكانه في غرفتي.", { who: NV_ST, s: 0.5 }); return nvLine2(S, "gift_myRoom", c); }
    return nvLine2(S, "gift_mineHere", c);
  }
  // غرض لغيره من العائلة: الأم تعيده، والباقون يطلبون أن يعيده ستيفن
  if (ow && ow != v && ow != "st" && !NV_CLK.test(k) && k != "under") {
    var on = { karim: "كريم نجيم", layla: "ليلى نجيم", amir: "أمير نجيم", nadine: "نادين نجيم" }[ow];
    c.o = on;
    if (v == "layla") { nvGiveTake(S, h, id, 1); var J4 = nvJobPutAway(S, id); if (J4) nvQueue(S, J4); return nvLine2(S, "gift_othersMom", c); }
    return nvLine2(S, "gift_others", c);
  }
  // غرض من البيت لا يخصه ولا يُؤكل: لماذا تعطيني هذا؟ (الأم تأخذه وتعيده إلى مكانه)
  if (nvHome(id) && !(FUST[id] || {}).food && !/^fl_/.test(PKDEF[id].item) && ow != v && !NV_CLK.test(k) && k != "under" && nvGiftK(id) != "money" && nvGiftK(id) != "key") {
    if (v == "layla") { nvGiveTake(S, h, id, 1); var J5 = nvJobPutAway(S, id); if (J5) nvQueue(S, J5); return nvLine2(S, "gift_uselessMom", c); }
    S.b.puzzle = nvC(S.b.puzzle + 2); return nvLine2(S, "gift_useless", c);
  }
  return _nvTake9.apply(this, arguments);
};
// أي غرض أخذه (الهدية العادية أيضًا) يُعاد إلى مكانه بعد قليل إن كان له مكان
var _nvTake9b = nvTakeGift;
nvTakeGift = function (S, h) {
  var it = PS.hands[h], id = it && it.id, had = id && nvHas(S, id);
  var r = _nvTake9b.apply(this, arguments);
  if (id && !had && nvHas(S, id) && !(S.next || []).some(function (J) { return J && J.id == "putaway"; }) && !(S.job && S.job.id == "putaway")) {
    var k = fuIK(id);
    if (!/^(flower|rose)$/.test(k) && !/^fl_/.test(PKDEF[id].item) && !NV_POCKET.test(k) && !(FUST[id] || {}).food) {
      var J = nvJobPutAway(S, id); if (J) nvLater(1500, function () { if (nvHas(S, id)) nvQueue(S, J); });
    }
  }
  return r;
};
// الوسخ يسبق نوع الغرض: جوارب وسخة ليست «ملابس» تُشكر عليها
var _nvGiftK9 = nvGiftK;
nvGiftK = function (id) { if (nvDirtyCl(id) && fuIK(id) != "under") return "dirty"; return _nvGiftK9(id); };

// =====================================================================
// 61) وعي الأشياء: كل غرض في البيت له مكان يعرفه الجميع منذ البداية (FUDEFLOC)
//   - ما يمر بيدي ستيفن يُسجَّل، ومن رآه يحمل غرضًا أو يرميه يتذكر ذلك (شاهد)
//   - ما على الأرض أو في غير مكانه يُرى ويُعلَّق عليه، ويحمله من يهمه بيده إلى مكانه
//   - الغرض الناقص من مكانه يُفتقد: يسأل صاحبه أهل البيت، ومن رآه يخبره أين
//   - ملابس أحدهم الداخلية في غرفة غيره: صراخ، وأب يأتي ويتحقق، وشهود أو لا شهود
//   - سلة المهملات الممتلئة: نداء لستيفن أو أمير ليُخرج الكيس إلى جانب الشارع
// =====================================================================
var NV_PM = {}, nvDep = 0;                 // ما مرّ بيدي ستيفن: id → { t, rk }
var NV_PMH = { R: null, L: null };
var NV_FL = { t: -1, L: [] };   // أغراض الأرض داخل البيت وحوله (تُجمع مرة كل دقيقة لعبة)
var NV_PML = { t: -1, m: {} };  // أماكن ما في NV_PM (تُحسب مرة كل دقيقة لعبة)
var NV_FRAME = null;            // تحقيق جارٍ في غرفة نادين
var NV_TRASH = { t: -999, by: "", asked: -999 };
var NV_SHARPK = /^(knife|bknife|cleaver|scissors|sciss|bsciss|peeler|needle|shard|razor)$/;
var NV_DISHK = /^(plate|bowl|cup|mug|glass|tglass|teacup|spoon|tspoon|fork|gbowl|platter|tray|pot|pan)$/;
var NV_ROOMW = { bro: ["st", "amir"], nadine: ["nadine"], parents: ["karim", "layla"] };
function nvIsFood(id) {
  var d = PKDEF[id]; if (!d) return false;
  if ((typeof FR_LIFE != "undefined" && FR_LIFE[d.item]) || (typeof FR_NOEXP != "undefined" && FR_NOEXP[d.item])) return true;
  return !!((FUST[id] || {}).food) || /^(egg|tomato|cucumber|lemon|onion|potato|garlic|bread|pita|tslice|apple|orange|banana|dates|baklava|nuts|cake|cookie|sandwich|fruit)$/.test(fuIK(id));
}
function nvItCls(id) {
  var k = fuIK(id);
  if (k == "tbag") return "tbag";
  if (k == "under" || k == "bra") return "under";
  if (nvIsTrash(id)) return "trash";
  if (nvDirtyCl(id)) return "dirty";
  if (NV_SHARPK.test(k)) return "sharp";
  if (nvClothy(id)) return "cloth";
  if (nvIsFood(id)) return "food";
  if (NV_TOYK.test(k)) return "toy";
  return "item";
}
function nvNearHome(x, y) { var b = BID.s4; return x > b.x - 70 && x < b.x + b.w * CS + 70 && y > b.y - 60 && y < b.y + b.h * CS + 110; }
function nvLocRoom(L) { if (!L || L.x == null) return ""; if (L.b !== BID.s4) return L.b ? "" : "out"; return hmRoomK({ x: L.x, y: L.y, floor: L.f || 0 }) || ""; }
function nvLocName(L) {
  if (!L || L.x == null) return "مكان ما";
  if (!L.b) { var d = BID.s4, dx = d.x + NV_SP.door.x, dy = d.y + NV_SP.door.y; return Math.hypot(L.x - dx, L.y - dy) < 45 ? "أمام باب البيت" : "خارج البيت قرب الممر"; }
  var n = nvPlaceOf({ x: L.x, y: L.y, floor: L.f || 0 });
  if (L.k == "fl") return "على الأرض في " + n;
  var F = L.fid && FUID[L.fid]; return F ? "على " + nvDefIt(String(F.n || "").replace(/\s*\(.*\)$/, "")) + " في " + n : "في " + n;
}

// ---- أغراض الأرض (مما يخص البيت) ----
function nvFloorL() {
  var now = Math.floor(absMin()); if (NV_FL.t == now) return NV_FL.L;
  var L = [], B = BID.s4, bk = typeof HM10_BK != "undefined" ? HM10_BK : "";
  for (var i = 0; i < OBJS.length; i++) {
    var o = OBJS[i]; if (!o.drop || !o.it || !o.it.id || o.it.id == bk) continue;
    if (!(o.b === B || (!o.b && nvNearHome(o.x, o.y)))) continue;
    var id = o.it.id; if (!PKDEF[id] || FUGONE[id]) continue;
    if (!(o.it.fu || nvHome(id) || nvOwnerV(id) || nvIsTrash(id))) continue;
    L.push(o);
  }
  NV_FL.t = now; NV_FL.L = L; return L;
}
function nvFlObj(id) { var L = nvFloorL(); for (var i = 0; i < L.length; i++) if (L[i].it.id == id && !L[i].nvGone) return L[i]; return null; }
// أين الغرض الآن
function nvLocOf(id) {
  var o = nvFlObj(id); if (o) return { k: "fl", o: o, x: o.x, y: o.y, b: o.b || null, f: o.f || 0 };
  if ((PS.hands.R && PS.hands.R.id == id) || (PS.hands.L && PS.hands.L.id == id)) return { k: "pl" };
  var w = nvFind(id); if (!w) return null;
  if (/^nv[CW]_/.test(w.k)) return { k: "nv", ct: w.k };
  if (w.k.indexOf("i:") == 0) {   // داخل غرض آخر (حقيبة، علبة): مكانه مكان الحاوية، ولا يُرى
    var P = (nvDep = (nvDep || 0) + 1) < 4 ? nvLocOf(w.k.slice(2)) : null; nvDep--;
    if (!P) return { k: "ct", ct: w.k, si: w.s };
    if (P.k == "pl" || P.k == "nv") return { k: P.k, ct: w.k };
    return { k: "ct", ct: w.k, si: w.s, fid: P.fid, x: P.x, y: P.y, b: P.b, f: P.f, inside: 1 };
  }
  var fid = nvCtFu(w.k), F = fid && FUID[fid]; if (!F) return { k: "ct", ct: w.k, si: w.s };
  var b = BID[F.b] || BID.s4; return { k: "ct", ct: w.k, si: w.s, fid: fid, x: b.x + F.x + F.w / 2, y: b.y + F.y + F.d / 2, b: b, f: F.f || 0 };
}
function nvPmLoc(id) { var now = Math.floor(absMin()); if (NV_PML.t != now) { NV_PML.t = now; NV_PML.m = {}; } if (!(id in NV_PML.m)) NV_PML.m[id] = nvLocOf(id); return NV_PML.m[id]; }
function nvAtHomeL(id, L) { var h = nvHome(id); if (!h) return true; return !!(L && L.k == "ct" && L.ct == h[0]); }
// ما يُرى من الحاويات: الأسطح والرفوف المكشوفة، لا ما في الأدراج والخزائن
function nvSecVis(ct, si) { var C = FUC[ct], s = C && C.s[si || 0]; if (!s) return false; var n = s.n || ""; return /فوق|سطح|^على|مكشوف/.test(n) && !/داخل|درج|ورا|خلف|تحت/.test(n); }
function nvSeesLoc(S, L) {
  if (!L || L.x == null) return false;
  var e = S.e, eb = bAt(e.x, e.y), lb = L.b || null; if (eb !== lb) return false;
  if (eb && (e.floor || 0) != (L.f || 0)) return false;
  var dx = L.x - e.x, dy = L.y - e.y, d = Math.hypot(dx, dy); if (d > nvViewR(e, eb) * 0.8) return false;
  if (d > NVD.view.near && !nvInCone(e, dx, dy)) return false;
  return eb ? nvLine(eb, e.floor || 0, e.x, e.y, L.x, L.y, false) > 0 : nvLosOut(e.x, e.y, L.x, L.y);
}
// نقطة يقف فيها بجانب الغرض (على الأرض) أو أمام قطعة الأثاث
function nvItSpot(S, L) {
  if (!L) return null;
  if (L.k == "ct") return L.fid ? "fu:" + L.fid : null;
  if (L.k != "fl") return null;
  var O = [[0, 3.5], [3.5, 1], [-3.5, 1], [0, -3.5], [4, 4], [-4, 4], [0, 6], [6, 0], [-6, 0], [5, -5], [-5, -5]];
  for (var i = 0; i < O.length; i++) { var x = L.x + O[i][0], y = L.y + O[i][1]; if (nvOkAt(L.b, L.f || 0, x, y)) return { b: L.b, f: L.f || 0, x: x, y: y }; }
  return null;
}
function nvFaceXY(e, x, y) { nvFace(e, { x: x, y: y }); }

// ---- السعة: لا يوضع غرض حيث لا مكان له ----
function nvFits(ct, si, id) {
  var C = FUC[ct]; if (!C) return false; var s = C.s[si || 0]; if (!s) return false;
  try { var v = fuVol(id); if (s.cap) return lvSecUsed(s) + v <= s.cap + 0.05; return fuUsed(C) + v <= fuCap(C) + 0.05; } catch (er) { return true; }
}
// أقرب سطح مكشوف فيه مكان، في الغرفة نفسها
function nvFreeSurf(S, id) {
  var e = S.e, rk = hmRoomK(e), best = null, bd = 1e9; if (!rk) return null;
  FU.forEach(function (o) {
    if (!o.ct || !FUC[o.ct] || (o.f || 0) != (e.floor || 0) || (BID[o.b] || BID.s4) !== BID.s4 || /^(hamper|prHamp|ktTrash|trash)$/.test(o.ct)) return;
    if (nvFuRoom(o.id) != rk) return;
    FUC[o.ct].s.forEach(function (s, si) {
      if (!nvSecVis(o.ct, si) || !nvFits(o.ct, si, id)) return;
      var b = BID.s4, d = Math.hypot(b.x + o.x + o.w / 2 - e.x, b.y + o.y + o.d / 2 - e.y); if (d < bd) { bd = d; best = [o.ct, si]; }
    });
  });
  return best;
}

// ---- الالتقاط من الأرض والرمي عليها ----
function nvPickAny(S, id, L) {
  var k = fuIK(id); if (!NV_POCKET.test(k) && !NV_SHOULDER.test(k) && nvFreeHands(S) < 1 && !nvClothy(id)) return false;
  if (nvCarry(S).filter(Boolean).length >= 8) return false;
  if (L && L.k == "fl") { var i = OBJS.indexOf(L.o); if (i < 0) return false; OBJS.splice(i, 1); L.o.nvGone = 1; NV_FL.t = -1; delete FUPOS[id]; return nvPut(id, NV_CTK[S.P.voice].c, 0); }
  return nvGrab(S, id);
}
function nvFloorDrop(S, id, x, y, tag, fl) {
  var d = PKDROP[id]; if (!d) return false;
  var sl = nvCarry(S), i = sl.indexOf(id); if (i >= 0) sl[i] = null; else { var W = FUC[NV_CTK[S.P.voice].w].s[0].slots, j = W.indexOf(id); if (j >= 0) W[j] = null; else nvTake(id); }
  var b = bAt(x, y), o = { it: d, x: x, y: y, b: b || null, f: b ? (fl != null ? fl : S.e.floor || 0) : 0, drop: 1, nv: S.name, nvT: Math.round(absMin()) };
  if (tag) o[tag] = 1;
  OBJS.push(o); NV_FL.t = -1; FUICO2 = {}; return o;
}
// أين يذهب الغرض: الوسخ إلى سلة الغسيل، والقمامة والطعام الساقط إلى المهملات، والباقي إلى مكانه
function nvDestOf(S, id, to) {
  if (to) return [to, 0];
  var c = nvItCls(id), k = fuIK(id);
  if (c == "trash") return ["ktTrash", 0];
  if ((FUST[id] || {}).dirty && NV_DISHK.test(k) && FUC.ktSink) return ["ktSink", 0];   // صحن أو كوب مستعمل: إلى المغسلة
  if (c == "dirty" || c == "under" || k == "socks") return [S && S.P.room == "parents" && nvOwnerV(id) && /karim|layla/.test(nvOwnerV(id)) ? "prHamp" : "hamper", 0];
  var R = S && S.odd && S.odd.put && S.odd.put[id]; if (R && FUC[R[0]]) return R;
  return nvHome(id);
}
function nvStow(S, id, to) {
  if (!nvHas(S, id)) return true;
  var d = nvDestOf(S, id, to); if (!d || !FUC[d[0]]) return false;
  S.odd.hold = S.odd.hold || {}; delete S.odd.hold[id]; delete NV_PM[id];
  if (nvFits(d[0], d[1], id)) { nvDrop(S, id, d[0], d[1]); if (S.odd.put) delete S.odd.put[id]; return true; }
  if (d[0] == "ktTrash") { var F = FUID.ktTrashO; nvFloorDrop(S, id, BID.s4.x + F.x + F.w + 1.5, BID.s4.y + F.y + F.d / 2 + 1, "tbFull", F.f || 0); nvTrashFull(S); return true; }
  if (d[0] == "hamper" || d[0] == "prHamp") { nvHampOver(S, id, d[0]); return true; }
  var alt = nvFreeSurf(S, id);
  if (alt) { nvDrop(S, id, alt[0], alt[1]); S.odd.put = S.odd.put || {}; S.odd.put[id] = alt; nvMem(S, "act", "وضعتُ " + nvDefIt(nvItNm(id)) + " على " + FUC[alt[0]].n + " لأن مكانه ممتلئ.", { s: 0.3 }); return true; }
  nvDrop(S, id, d[0], d[1]); return true;
}
// سلة الغسيل فاضت: ما لا يتسع يُرمى حولها على الأرض
function nvHampOver(S, id, ct) {
  var fid = nvCtFu(ct), F = fid && FUID[fid], b = BID.s4; if (!F) { nvDrop(S, id, ct, 0); return; }
  var n = nvFloorL().filter(function (o) { return o.hp; }).length, a = n * 1.7 + (nvRnd(S, "hp") - 0.5);
  var x = b.x + F.x + F.w / 2 + Math.cos(a) * (F.w / 2 + 1.6), y = b.y + F.y + F.d + 0.8 + Math.abs(Math.sin(a)) * 1.8;
  if (!nvOkAt(b, F.f || 0, x, y)) { x = b.x + F.x + F.w / 2 + (n % 3 - 1) * 1.4; y = b.y + F.y + F.d + 1; }
  nvFloorDrop(S, id, x, y, "hp", F.f || 0);
  if (nvCan(S, "hampOver", 120)) nvSay(S, nvLine2(S, "it_hampFull"), 0);
}

// ما فاض حول السلتين (يُجمع مع الغسيل)
function nvHpFloor() { return nvFloorL().filter(function (o) { return o.hp && !o.nvGone; }).map(function (o) { return o.it.id; }); }
function nvHpLift(id) { var o = nvFlObj(id); if (!o || !o.hp) return false; var i = OBJS.indexOf(o); if (i < 0) return false; OBJS.splice(i, 1); o.nvGone = 1; NV_FL.t = -1; return true; }
var _nvLaundryNIt = nvLaundryN;
nvLaundryN = function () { return _nvLaundryNIt() + nvHpFloor().length; };
// ليلى رأت السلة تفيض: تغسل اليوم ولا تنتظر يوم الغسيل
function nvWashDueCheck(S) {
  if (S.P.voice != "layla" || !S.odd.washDue || S.job && (S.job.sticky || S.job.urgent) || FUS.wEnd || FUS.wDone) return false;
  var tm = nvTm(absMin()); if (tm < 420 || tm > 1200 || !nvHomeE(S.e) || !nvCan(S, "washDue", 60)) return false;
  if (!nvLaundryN()) { S.odd.washDue = 0; return false; }
  nvQueue(S, nvJobWash(S), false); return true;
}

// ---- ما يمر بيدي ستيفن، ومن يراه ----
function nvPmTrack() {
  ["R", "L"].forEach(function (h) {
    var it = PS.hands[h], id = it && it.id; if (!id || !PKDEF[id]) { NV_PMH[h] = null; return; }
    if (NV_PMH[h] == id) return; NV_PMH[h] = id;
    if (!nvHome(id) && !nvOwnerV(id)) return;
    NV_PM[id] = { t: Math.round(absMin()), rk: player && bAt(player.x, player.y) === BID.s4 ? hmRoomK(player) || "" : "out" };
  });
  var ks = Object.keys(NV_PM); if (ks.length > 40) { ks.sort(function (a, b) { return NV_PM[a].t - NV_PM[b].t; }); ks.slice(0, ks.length - 40).forEach(function (k) { delete NV_PM[k]; }); }
}
function nvWitAdd(S, id, dr) {
  var O = S.odd, W = O.wit = O.wit || {}, now = Math.round(absMin()), r = W[id];
  if (r && !dr && now - r.t < 2 && !r.dr) return;
  W[id] = { t: now, rk: player && bAt(player.x, player.y) === BID.s4 ? hmRoomK(player) || "" : "out", dr: dr ? 1 : (r && r.dr && now - r.t < 30 ? 1 : 0) };
  var ks = Object.keys(W); if (ks.length > 24) { ks.sort(function (a, b) { return W[a].t - W[b].t; }); ks.slice(0, ks.length - 24).forEach(function (k) { delete W[k]; }); }
}
function nvWit(S, id, win) { var r = S.odd && S.odd.wit && S.odd.wit[id]; return r && absMin() - r.t <= (win || 360) ? r : null; }
var _nvSawPlI = nvSawPlayer;
nvSawPlayer = function (S, now, gap) {
  ["R", "L"].forEach(function (h) { var it = PS.hands[h]; if (it && it.id && PKDEF[it.id] && (nvHome(it.id) || nvOwnerV(it.id))) nvWitAdd(S, it.id, 0); });
  var r = _nvSawPlI.apply(this, arguments);
  try { nvSawPlItems(S); } catch (er) { try { console.error(er); } catch (e2) {} }
  return r;
};
// ستيفن رمى شيئًا: كل من يراه الآن شاهد
function nvAfterPlDrop(n0) {
  for (var i = n0; i < OBJS.length; i++) {
    var o = OBJS[i]; if (!o || !o.drop || !o.it || !o.it.id) continue;
    var id = o.it.id; o.pd = Math.round(absMin());
    if (nvHome(id) || nvOwnerV(id)) NV_PM[id] = NV_PM[id] || { t: o.pd, rk: "" };
    Object.keys(NV).forEach(function (k) { var S = NV[k]; if (!nvQuiet(S) && nvCanSee(S, player)) nvWitAdd(S, id, 1); });
  }
  NV_FL.t = -1;
}
["plDrop", "fuSpill", "fuOutsToHands"].forEach(function (fn) {
  var f0 = window[fn]; if (typeof f0 != "function") return;
  window[fn] = function () { var n0 = OBJS.length, r = f0.apply(this, arguments); try { if (typeof NV != "undefined" && NV) nvAfterPlDrop(n0); } catch (er) {} return r; };
});

// ---------------------------------------------------------------------
// النظر حوله: مرة كل دقيقة لعبة لكل واحد
// ---------------------------------------------------------------------
var NV_ITBUSY = /^(putaway|fetch|frame|tell|scold|trashout|frameTell|goroom|pray|jama|sleep|bedprep|bath|shower|wudu|cart|shop|away|leave)$/;
function nvItemsLook(S) {
  var now = absMin(); if (S.ilT != null && now - S.ilT < 0.4 && now >= S.ilT) return; S.ilT = now;
  if (nvQuiet(S) || S.e.chatting || nvInConv(S) || S.e.fuBed || S.e.seat && S.e.seat.fu && /toilet|wc/.test(S.e.seat.fu.kind || "")) return;
  var e = S.e, home = nvHomeE(e), near = !bAt(e.x, e.y) && nvNearHome(e.x, e.y); if (!home && !near) return;
  var O = S.odd; O.isn = O.isn || {}; O.hold = O.hold || {};
  if (Object.keys(O.isn).length > 80) O.isn = {};
  nvHoldCheck(S);
  var J = S.job, busy = !!(J && NV_ITBUSY.test(J.id));
  if (nvFrameWait(S)) return;
  // 1) الأرض
  var L = nvFloorL();
  for (var i = 0; i < L.length; i++) {
    var o = L[i]; if (o.nvGone) continue; var id = o.it.id, key = "f" + Math.round(o.x) + "," + Math.round(o.y);
    if (O.isn[id] == key) continue;
    if (o.nv == S.name && !(o.tired && nvD0(now) > nvD0(o.nvT || 0) && nvTm(now) > 300)) continue;   // ما رماه بنفسه يعرفه (إلا ملابس التعب صباحًا)
    var loc = { k: "fl", o: o, x: o.x, y: o.y, b: o.b || null, f: o.f || 0 };
    if (!nvSeesLoc(S, loc)) continue;
    if (busy && !(J.id == "cart" || J.id == "shop" || J.id == "leave")) return;   // في شغل: يلاحظ لاحقًا
    O.isn[id] = key;
    if (nvNoticeIt(S, id, loc)) return;
  }
  if (busy) return;
  // 2) ما وضعه ستيفن على سطح غير مكانه (يُرى)
  for (var id2 in NV_PM) {
    var L2 = nvPmLoc(id2);
    if (!L2 || FUGONE[id2]) { delete NV_PM[id2]; continue; }
    if (L2.k != "ct") continue;
    if (nvAtHomeL(id2, L2)) { delete NV_PM[id2]; if (O.miss) delete O.miss[id2]; continue; }
    var key2 = "c" + L2.ct; if (O.isn[id2] == key2 || !nvSecVis(L2.ct, L2.si) || !nvSeesLoc(S, L2)) continue;
    O.isn[id2] = key2;
    if (nvNoticeIt(S, id2, L2)) return;
  }
  // 3) الناقص من مكانه، وسلة المهملات
  if (nvMissCheck(S)) return;
  if (nvWashDueCheck(S)) return;
  nvTrashCheck(S);
}
// ما في يده مما التقطه: يُعاد إن انقطعت مهمته
function nvHoldCheck(S) {
  var H = S.odd.hold, J = S.job; if (J && /^(putaway|fetch|frame|trashout)$/.test(J.id)) return;
  for (var id in H) {
    if (!nvHas(S, id)) { delete H[id]; continue; }
    var P = nvJobPutBack(S, id, H[id] === 1 ? null : H[id]); if (P) { nvQueue(S, P, false); return; }
    delete H[id];
  }
}
function nvJobPutBack(S, id, to) {
  var d = nvDestOf(S, id, to), fid = d && nvCtFu(d[0]); if (!fid) return null;
  var lbl = d[0] == "hamper" || d[0] == "prHamp" ? "يضع " + nvDefIt(nvItNm(id)) + " في سلة الغسيل" : d[0] == "ktTrash" ? "يرمي " + nvDefIt(nvItNm(id)) + " في المهملات" : "يعيد " + nvDefIt(nvItNm(id)) + " إلى " + itPl(nvItNm(id));
  return nvJob("putaway", lbl, [nvG("fu:" + fid, lbl), nvD(function (S2) { nvStow(S2, id, to); return true; }, lbl)]);
}
// يذهب إلى الغرض، يلتقطه بيده، ثم يعيده (إلى مكانه أو السلة أو المهملات)
function nvJobFetch(S, id, to, lbl, onPick) {
  S.odd.hold = S.odd.hold || {};
  return nvJob("fetch", lbl || ("يلتقط " + nvDefIt(nvItNm(id))), [
    { k: "go", to: function (S2) { var L = nvLocOf(id); return L ? nvItSpot(S2, L) : null; }, a: lbl || "ذاهب إلى " + nvDefIt(nvItNm(id)) },
    nvD(function (S2) {
      var L = nvLocOf(id); if (!L || L.k == "pl" || L.k == "nv") return "end";
      if (L.x != null) nvFaceXY(S2.e, L.x, L.y);
      if (!nvPickAny(S2, id, L)) { if (nvFreeHands(S2) < 1) nvSay(S2, nvLine2(S2, "it_handsFull"), 0); return "end"; }
      S2.odd.hold[id] = to || 1; delete NV_PM[id]; if (S2.odd.miss) delete S2.odd.miss[id];
      if (onPick) try { onPick(S2); } catch (er) {}
      return true; }, "ينحني ويلتقط " + nvDefIt(nvItNm(id))),
    nvW(0.3, "يحمل " + nvDefIt(nvItNm(id))),
    { k: "go", to: function (S2) { var d = nvDestOf(S2, id, to), f = d && nvCtFu(d[0]); return f ? "fu:" + f : null; }, a: function (S2) { return nvItDestA(S2, id, to); } },
    nvD(function (S2) { nvStow(S2, id, to); return true; }, function (S2) { return nvItDestA(S2, id, to); })
  ]);
}
function nvItDestA(S, id, to) { var d = nvDestOf(S, id, to) || []; var n = nvDefIt(nvItNm(id)); return d[0] == "hamper" || d[0] == "prHamp" ? "يضع " + n + " في سلة الغسيل" : d[0] == "ktTrash" ? "يرمي " + n + " في المهملات" : "يعيد " + n + " إلى مكانه"; }
function nvFetchNow(S, J, urgent) { if (!J) return; var cur = S.job; if (cur && (cur.sticky || cur.urgent)) nvQueue(S, J, true); else nvQueue(S, J, true); }

// ---------------------------------------------------------------------
// ردة الفعل على ما يراه: بحسب نوع الغرض، وصاحبه، والغرفة، ومن هو
// ---------------------------------------------------------------------
function nvRoomOwners(rk) { return NV_ROOMW[rk] || []; }
function nvNoticeIt(S, id, L) {
  var v = S.P.voice, cls = nvItCls(id), w = nvOwnerV(id), wn = w == "st" ? NV_ST : w ? nvOwnerOf(id) : "", rk = nvLocRoom(L), now = absMin();
  var wit = nvWit(S, id, 240), saw = !!wit, sawDrop = !!(wit && wit.dr), O = S.odd, nm = nvItNm(id), pl = nvLocName(L);
  var c = { it: nm, pl: pl }, tg = [];
  if (wn) c.w = wn;
  if (w == "st") tg.push("y_st"); else if (w == v) tg.push("y_mine"); else if (w) tg.push("y_fam");
  if (sawDrop) tg.push("y_sawdrop"); else if (saw) tg.push("y_saw");
  if (L.k == "fl") tg.push("y_floor"); else tg.push("y_surf");
  if (rk && nvRoomOwners(rk).indexOf(v) >= 0) tg.push("y_myroom");
  if (rk == "out") tg.push("y_out");
  var missed = O.miss && O.miss[id]; if (missed) tg.push("y_found");
  c.tg = tg.join(" ");
  if (cls == "tbag") {
    if (L.k == "fl" && rk != "out") { nvSay(S, nvLine2(S, "it_tbagIn", c), 0); if (v == "layla" || v == "karim") { nvFetchNow(S, nvJobTrashCarry(S, id)); } return true; }
    return false;   // الكيس عند الشارع: مكانه
  }
  if (L.hp || (L.o && L.o.hp)) {   // ما فاض حول سلة الغسيل
    if (v == "layla" && nvCan(S, "hpSee", 180)) { nvSay(S, nvLine2(S, "it_hampFull", c), 0); S.odd.washDue = 1; return true; }
    return false;
  }
  if (L.o && L.o.tired && L.o.nv == S.name) { say0(S, "it_myToss", c); nvFetchNow(S, nvJobFetch(S, id, null, "يرفع ملابسه عن الأرض")); return true; }
  if (L.o && L.o.tbFull) { if (nvCan(S, "tbSee" + v, 120)) { nvTrashFull(S); return true; } return false; }
  // نادين: ملابس غيرها الداخلية أو الوسخة في غرفتها → صراخ وتحقيق
  if (v == "nadine" && rk == "nadine" && w && w != "nadine" && (cls == "under" || cls == "dirty" || (cls == "cloth" && L.k == "fl"))) { nvFrameStart(S, id, L); return true; }
  var say = function (key, loud) { var t = nvLine2(S, key, c); if (t) nvSay(S, t, loud || 0); return !!t; };
  var stDid = saw || (L.o && L.o.pd && !w) || w == "st";
  // صاحب الغرض: يلتقطه ويعيده
  if (w == v && cls != "trash") {
    say(missed ? "it_found" : "it_mineOdd");
    if (saw && nvCanSee(S, player)) nvRelAdd(S, NV_ST, 0, -1, 0, 3, "رأيتُ ستيفن يعبث بـ" + nvDefIt(nm) + ".");
    nvFetchNow(S, nvJobFetch(S, id, null, "يلتقط " + nvDefIt(nm)));
    return true;
  }
  if (cls == "sharp") {
    if (v == "nadine") { say("it_sharpN", 1); nvCallMom(S, id); return true; }
    say(missed ? "it_found" : "it_sharp", 0); nvFetchNow(S, nvJobFetch(S, id, null, "يرفع " + nvDefIt(nm) + " عن الأرض"));
    if (stDid) nvMessAdd(S, id, 2);
    return true;
  }
  if (cls == "trash") {
    if (v == "layla" || v == "karim" || (v == "amir" && nvRnd(S, "trp") < 0.4)) { say("it_trash"); nvFetchNow(S, nvJobFetch(S, id, "ktTrash", "يرمي القمامة")); if (v == "layla" && stDid) nvMessAdd(S, id, 1); return true; }
    if (nvRnd(S, "trs") < 0.6) { say("it_trash"); nvSawIt(S, id, L); return true; }
    nvSawIt(S, id, L); return false;
  }
  if (cls == "food") {
    if (v == "layla" || v == "karim") { say("it_food"); nvFetchNow(S, nvJobFetch(S, id, "ktTrash", "يرمي الطعام الساقط")); if (v == "layla" && stDid) nvMessAdd(S, id, 1); return true; }
    say("it_food"); nvSawIt(S, id, L); return true;
  }
  if (cls == "dirty" || cls == "under") {
    if (v == "layla") {
      if (stDid) { nvMessAdd(S, id, cls == "under" ? 2 : 1); var n = O.mess.n; c.tg += n >= 3 ? " y_m3" : n == 2 ? " y_m2" : " y_m1"; }
      say("it_dirtyL"); nvFetchNow(S, nvJobFetch(S, id, null, "تلتقط الملابس الوسخة"));
      return true;
    }
    if (v == "amir") { say(cls == "under" ? "it_underA" : "it_dirtyA"); nvSawIt(S, id, L); if (w == "st" && rk == "bro") nvRelAdd(S, NV_ST, 0, 0, 0, 3, "ستيفن يرمي ملابسه الوسخة في غرفتنا."); return true; }
    if (v == "karim") {
      say(cls == "under" ? "it_underK" : "it_dirtyK"); nvSawIt(S, id, L);
      if (stDid && player && nvCanSee(S, player)) nvSayAsk(S, "it_pickAsk", c, { k: "flPick", id: id }, 1400);
      else if (stDid) nvDue(S, "st", "it_pickAsk", c, id);
      return true;
    }
    if (v == "nadine") { say(cls == "under" ? "it_underN" : "it_dirtyN", 1); nvSawIt(S, id, L); return true; }
  }
  if (cls == "cloth") {
    if (v == "layla") { say("it_cloth"); nvFetchNow(S, nvJobFetch(S, id, null, "ترفع الملابس عن الأرض")); if (stDid) nvMessAdd(S, id, 1); return true; }
    if (L.k == "fl" && nvRnd(S, "clc") < 0.55) { say("it_cloth"); nvSawIt(S, id, L); return true; }
    nvSawIt(S, id, L); return false;
  }
  // غرض عادي في غير مكانه
  var hk = nvHome(id) ? nvHomeRoom(id) : "";
  if (v == "layla" && (L.k == "fl" || nvRnd(S, "lsf") < 0.5)) { say(missed ? "it_found" : "it_item"); nvFetchNow(S, nvJobFetch(S, id, null, "تعيد " + nvDefIt(nm) + " إلى " + itPl(nm))); if (stDid && L.k == "fl") nvMessAdd(S, id, 1); return true; }
  if (v == "karim" && (missed || L.k == "fl") && nvRnd(S, "kfl") < 0.6) { say(missed ? "it_found" : "it_item"); nvFetchNow(S, nvJobFetch(S, id, null, "يعيد " + nvDefIt(nm) + " إلى " + itPl(nm))); return true; }
  if (missed) { say("it_found"); nvFetchNow(S, nvJobFetch(S, id, null, "يعيد " + nvDefIt(nm) + " إلى " + itPl(nm))); return true; }
  nvSawIt(S, id, L);
  if (L.k == "fl" && nvRnd(S, "ifl") < 0.45) { say("it_item"); return true; }
  return false;
}
function say0(S, key, c) { var t = nvLine2(S, key, c); if (t) nvSay(S, t, 0); return !!t; }
// رآه ولم يحمله: يتذكر أين رآه (ليجيب من يسأل عنه)
function nvSawIt(S, id, L) { var O = S.odd; O.sawIt = O.sawIt || {}; O.sawIt[id] = { t: Math.round(absMin()), pl: nvLocName(L) }; var ks = Object.keys(O.sawIt); if (ks.length > 30) { ks.sort(function (a, b) { return O.sawIt[a].t - O.sawIt[b].t; }); delete O.sawIt[ks[0]]; } }
// ليلى تعد الفوضى: كل غرض ترفعه مما رماه ستيفن
function nvMessAdd(S, id, n) {
  if (S.P.voice != "layla") return; var O = S.odd, d = nvD0(absMin());
  if (!O.mess || O.mess.d != d) O.mess = { d: d, n: 0 };
  O.mess.n += n || 1;
  if (O.mess.n >= 3) { nvRelAdd(S, NV_ST, 0, -1, 0, 4, "رفعتُ أغراض ستيفن عن الأرض مرة بعد مرة."); O.messDue = 1; }
}
// ما يُقال لستيفن (أو أمير) حين يُرى لاحقًا
function nvDue(S, who, key, c, id) { var O = S.odd; O.due = O.due || []; if (O.due.length > 4) O.due.shift(); O.due.push({ w: who, k: key, it: c.it, pl: c.pl, tg: c.tg, id: id || "", t: Math.round(absMin()) }); }
function nvSawPlItems(S) {
  var O = S.odd, now = absMin(); if (!nvHomeE(S.e) || S.e.chatting || nvInConv(S) || !nvNear(S, 40)) return;
  if (O.messDue && nvCan(S, "messScold", 90)) { O.messDue = 0; var mn = O.mess ? O.mess.n : 3; nvSayAsk(S, "it_messScold", { tg: mn >= 5 ? "y_m5" : "" }, { k: "flPick", mess: 1 }, 500); return; }
  if (O.due && O.due.length) {
    var D = O.due.filter(function (q) { return q.w == "st" && now - q.t < 600; })[0]; O.due = O.due.filter(function (q) { return q !== D && now - q.t < 600; });
    if (D && (!D.id || nvFlObj(D.id))) { nvSayAsk(S, D.k, { it: D.it, pl: D.pl, tg: D.tg }, { k: "flPick", id: D.id }, 500); return; }
  }
  if (O.miss) for (var id in O.miss) {
    var m = O.miss[id]; if (typeof m != "number" || now - m > 720) { delete O.miss[id]; continue; }
    if (O.mq && O.mq[id]) continue;
    O.mq = O.mq || {}; O.mq[id] = 1;
    var L = nvLocOf(id), has = L && L.k == "pl";
    nvSayAsk(S, "it_missAskSt", { it: nvItNm(id), tg: has ? "y_has" : nvWit(S, id) ? "y_saw" : "" }, { k: "missQ", id: id }, 500); return;
  }
}
// نادين ترى سكينًا على الأرض: تنادي أمها (أو أباها)، ومن يسمع يأتي ويرفعها
function nvCallMom(S, id) {
  var P = ["ليلى نجيم", "كريم نجيم"].map(function (n) { return NV[n]; }).filter(function (X) { return X && !nvQuiet(X) && nvHomeE(X.e) && nvClarity(S.e, X.e, 1) > 0.1; })[0];
  if (!P) return;
  nvLater(1500, function () { if (nvQuiet(P)) return; nvSay(P, nvLine2(P, "it_comingSharp", { o: S.name }), 0); nvFetchNow(P, nvJobFetch(P, id, null, "يرفع " + nvDefIt(nvItNm(id)) + " عن الأرض")); });
}

// ---------------------------------------------------------------------
// الافتقاد: في غرفة مكان الغرض، والغرض ليس هناك
// ---------------------------------------------------------------------
function nvCares(S, id) {
  var v = S.P.voice, w = nvOwnerV(id), hr = nvHomeRoom(id);
  if (w) return w == v;
  if (v == "layla") return /^(kitchen|living|gbath|parents|hall)$/.test(hr);
  if (v == "karim") return hr == "parents" || (hr == "living" && /remote|news|book|specs/.test(fuIK(id)));
  return false;
}
function nvMissCheck(S) {
  var e = S.e; if (!nvHomeE(e)) return false; var rk = hmRoomK(e); if (!rk) return false;
  var O = S.odd; O.miss = O.miss || {}; var now = absMin();
  for (var id in NV_PM) {
    if (O.miss[id] || now - NV_PM[id].t < 4 || !nvCares(S, id) || nvHomeRoom(id) != rk) continue;
    var L = nvPmLoc(id); if (!L || L.k == "nv" || nvAtHomeL(id, L)) continue;
    var h = nvHome(id), F = FUID[nvCtFu(h[0])]; if (!F) continue;
    var b = BID.s4, hl = { k: "ct", x: b.x + F.x + F.w / 2, y: b.y + F.y + F.d / 2, b: b, f: F.f || 0 };
    if (Math.hypot(hl.x - e.x, hl.y - e.y) > 34) continue;
    if (L.k == "pl" && nvOwnerV(id) == S.P.voice) continue;   // صاحبه يراه في يد ستيفن: يكلمه nvItemCheck
    if (nvRnd(S, "miss") > 0.15) continue;
    O.miss[id] = Math.round(now); if (O.mq) delete O.mq[id];
    nvMissed(S, id, L); return true;
  }
  return false;
}
function nvMissed(S, id, L) {
  var nm = nvItNm(id), c = { it: nm }, wit = nvWit(S, id, 600);
  nvMem(S, "obs", "لم أجد " + nvDefIt(nm) + " في " + itPl(nm) + ".", { s: 0.5 });
  // ستيفن يحمله أمامه
  if (L.k == "pl" && nvCanSee(S, player)) { nvSayAsk(S, "it_missAskSt", { it: nm, tg: "y_has" }, { k: "missQ", id: id }, 300); S.odd.mq = S.odd.mq || {}; S.odd.mq[id] = 1; return; }
  // رآه بنفسه يُرمى: يعرف أين
  if (wit && wit.dr && L.k == "fl") { c.pl = nvLocName(L); nvSay(S, nvLine2(S, "it_missKnow", c), 0); nvFetchNow(S, nvJobFetch(S, id, null, "ذاهب ليأتي بـ" + nvDefIt(nm))); return; }
  // يسأل أقرب من في البيت (ينادي إن لزم)
  var X = null, bd = 1e9;
  Object.keys(NV).forEach(function (k) { var Y = NV[k]; if (Y === S || nvQuiet(Y) || !nvHomeE(Y.e)) return; var cl = nvClarity(S.e, Y.e, 1), d = Math.hypot(Y.e.x - S.e.x, Y.e.y - S.e.y) / (cl > 0.25 ? 3 : 1); if (cl > 0.08 && d < bd) { bd = d; X = Y; } });
  var plC = player && !player.asleep && nvClarity(S.e, player, 1) > 0.15;
  if (!X) { if (plC) { nvSayAsk(S, "it_missAskSt", c, { k: "missQ", id: id }, 300); S.odd.mq = S.odd.mq || {}; S.odd.mq[id] = 1; } else nvSay(S, nvLine2(S, "it_missSelf", c), 0); return; }
  var loud = nvClarity(S.e, X.e, 0) > 0.3 ? 0 : 1;
  nvSay(S, nvLine2(S, "it_missAsk", { it: nm, o: X.name }), loud);
  nvLater(1900, function () {
    if (nvQuiet(X) || nvQuiet(S)) return;
    var r = X.odd && X.odd.sawIt && X.odd.sawIt[id], xw = nvWit(X, id, 600), L2 = nvLocOf(id);
    if (r && L2 && (L2.k == "fl" || L2.k == "ct") && absMin() - r.t < 600) {
      nvSay(X, nvLine2(X, "it_missSaw", { it: nm, o: S.name, pl: r.pl }), loud);
      nvLater(1600, function () { if (nvQuiet(S)) return; nvSay(S, nvLine2(S, "it_missThanks", { o: X.name }), 0); nvFetchNow(S, nvJobFetch(S, id, null, "ذاهب ليأتي بـ" + nvDefIt(nm))); });
    } else if (xw) {
      nvSay(X, nvLine2(X, "it_missStHad", { it: nm, o: S.name, tg: xw.dr ? "y_sawdrop" : "" }), loud);
      S.odd.wit = S.odd.wit || {}; if (!S.odd.wit[id]) S.odd.wit[id] = { t: xw.t, rk: xw.rk, dr: 0, told: 1 };
      if (S.odd.mq) delete S.odd.mq[id];
    } else {
      nvSay(X, nvLine2(X, "it_missNo", { it: nm, o: S.name }), loud);
      if (plC) nvLater(1500, function () { if (nvQuiet(S)) return; nvSayAsk(S, "it_missAskSt", c, { k: "missQ", id: id }, 0); S.odd.mq = S.odd.mq || {}; S.odd.mq[id] = 1; });
    }
  });
}
NV_ASKR.missQ = function (S, v, ask) {
  var id = ask && ask.id, nm = id ? nvItNm(id) : "", c = { it: nm };
  if (v == "give") {
    var h = PS.hands.R && PS.hands.R.id == id ? "R" : PS.hands.L && PS.hands.L.id == id ? "L" : null;
    if (h && nvFreeHands(S) >= 1) { nvGiveTake(S, h, id, 1); S.odd.hold = S.odd.hold || {}; S.odd.hold[id] = 1; if (S.odd.miss) delete S.odd.miss[id]; return nvLine2(S, "r_missGive", c); }
    return nvLine2(S, "gift_handsFull", c);
  }
  if (v == "yes") { nvRelAdd(S, NV_ST, 0, 1, 0, 1, ""); S.odd.backDue = S.odd.backDue || {}; S.odd.backDue[id] = Math.round(absMin()); return nvLine2(S, "r_missYes", c); }
  var w = nvWit(S, id, 600);
  if (w) { nvRelAdd(S, NV_ST, 0, -3, 0, 6, "كذب ستيفن عليّ بشأن " + nvDefIt(nm) + "."); nvOffense(S, "lie", nm); return nvLine2(S, "r_missLie", { it: nm, tg: w.dr ? "y_sawdrop" : "" }); }
  return nvLine2(S, "r_missNo", c);
};

// ---------------------------------------------------------------------
// غرفة نادين: ملابس غيرها فيها → صراخ، تخبر أباها، يأتي ويتحقق
// ---------------------------------------------------------------------
function nvFrameStart(N, id, L) {
  if (NV_FRAME && absMin() - NV_FRAME.t < 60) return;
  var w = nvOwnerV(id), wn = w == "st" ? NV_ST : nvOwnerOf(id), sawN = nvWit(N, id, 240);
  NV_FRAME = { id: id, w: w, wn: wn, t: Math.round(absMin()), st: "tell", loc: { x: L.x, y: L.y, f: L.f, b: L.b, k: L.k, fid: L.fid }, wit: sawN ? N.name : "", ans: {} };
  N.b.stress = nvC(N.b.stress + 15); nvRelAdd(N, wn, 0, -1, 0, sawN || w == "st" ? 0 : 4, "");
  nvSay(N, nvLine2(N, "fr_scream", { it: nvItNm(id), w: wn, tg: sawN ? "y_saw" : w == "st" ? "y_st" : "" }), 2);
  nvMem(N, "anom", "وجدتُ " + nvDefIt(nvItNm(id)) + " " + nvKin(N, wn) + " في غرفتي!", { who: wn, s: 0.9 });
  if (sawN && player) nvRelAdd(N, NV_ST, -2, -4, 0, 10, "رمى ستيفن " + nvDefIt(nvItNm(id)) + " في غرفتي.");
  nvLater(1800, function () { nvFrameTell(N); });
}
function nvFrameParent() { return ["كريم نجيم", "ليلى نجيم"].map(function (n) { return NV[n]; }).filter(function (X) { return X && !X.away && !X.e.asleep && nvHomeE(X.e); })[0] || null; }
// لا أحد من الوالدين: تنتظر حتى يعود أحدهما
function nvFrameWait(S) {
  if (!NV_FRAME || NV_FRAME.st != "wait" || S.P.voice != "nadine" || nvQuiet(S)) return false;
  if (absMin() - NV_FRAME.t > 600) { NV_FRAME = null; return false; }
  if (!nvFrameParent()) return false; NV_FRAME.st = "tell"; nvFrameTell(S); return true;
}
function nvFrameTell(N) {
  var F = NV_FRAME; if (!F || nvQuiet(N)) return;
  var P = nvFrameParent();
  if (!P) { F.st = "wait"; nvSay(N, nvLine2(N, "fr_noParent", { w: F.wn }), 0); return; }
  F.p = P.name; F.st = "told";
  nvQueue(N, nvJob("frameTell", "تخبر " + P.P.short + " بما وجدته", [
    { k: "go", to: function () { return "e:" + P.name; }, a: "تركض إلى " + P.P.short },
    nvD(function (S2) { nvFace(S2.e, P.e); nvSay(S2, nvLine2(S2, "fr_tell", { o: P.name, it: nvItNm(F.id), w: F.wn, tg: F.wit ? "y_saw" : "" }), 1); return true; }, "تخبره"),
    nvW(0.4, "تنتظر"),
    nvD(function () {
      if (P.away || P.e.asleep) return true;
      nvSay(P, nvLine2(P, "fr_toldR", { o: N.name }), 0); P.hN = (P.hN || 0) + 1;
      nvMem(P, "rel", "أخبرتني نادين أنها وجدت " + nvDefIt(nvItNm(F.id)) + " " + nvKin(P, F.wn) + " في غرفتها.", { who: N.name, s: 0.6 });
      nvQueue(P, nvJobFrame(P, F), true); return true; }, "تخبره"),
    { k: "go", to: "ndDoor", a: "ترجع معه إلى غرفتها" }, nvW(4, "تقف عند باب غرفتها")
  ], { sticky: 1 }), true);
}
// الأب يرى، ويسأل البيت كله بصوت عالٍ، ثم يحكم بما عنده من شهود
function nvJobFrame(P, F) {
  return nvJob("frame", "يتحقق مما وجدته نادين", [
    { k: "go", to: function (S2) { var L = nvLocOf(F.id); return L ? nvItSpot(S2, L) : "ndDoor"; }, a: "ذاهب ليرى ما في غرفة نادين" },
    nvD(function (S2) {
      var L = nvLocOf(F.id); if (L && L.x != null) nvFaceXY(S2.e, L.x, L.y);
      nvSay(S2, nvLine2(S2, "fr_look", { it: nvItNm(F.id), w: F.wn, tg: F.w == "st" ? "y_st" : F.w == S2.P.voice ? "y_mine" : "" }), 0);
      if (L && L.k != "pl" && L.k != "nv" && nvPickAny(S2, F.id, L)) { S2.odd.hold = S2.odd.hold || {}; S2.odd.hold[F.id] = 1; }
      return true; }, "ينظر إلى ما وجدته نادين"),
    nvW(0.3, "يمسكه بطرف أصابعه"),
    nvD(function (S2) { nvFrameAsk(S2, F); return true; }, "يسأل أهل البيت"),
    nvW(1.2, "ينتظر من يجيب"),
    nvD(function (S2, J) { J.cul = nvFrameVerdict(S2, F); return true; }, "يفكر"),
    nvWhen({ k: "go", to: "player", a: "ذاهب إلى ستيفن" }, function (S2, J) { return J.cul == "st" || J.cul == "ask"; }),
    nvWhen(nvD(function (S2, J) {
      nvFace(S2.e, player);
      if (J.cul == "st") nvFrameBlame(S2, F);
      else { nvSayAsk(S2, "fr_askSt", { it: nvItNm(F.id), w: F.wn }, { k: "frameQ" }, 200); }
      return true; }, "يكلم ستيفن"), function (S2, J) { return J.cul == "st" || J.cul == "ask"; }),
    nvW(1, "واقف"),
    { k: "go", to: function (S2) { var d = nvDestOf(S2, F.id, "hamper"), f = d && nvCtFu(d[0]); return f ? "fu:" + f : null; }, a: "يضعه في سلة الغسيل" },
    nvD(function (S2) { nvStow(S2, F.id, "hamper"); return true; }, "يضعه في سلة الغسيل")
  ], { sticky: 1 });
}
function nvFrameAsk(P, F) {
  var nm = nvItNm(F.id);
  nvSay(P, nvLine2(P, "fr_askAll", { it: nm, w: F.wn }), 2);
  var t = 1400;
  Object.keys(NV).forEach(function (k) {
    var X = NV[k], cl = X === P || nvQuiet(X) || !nvHomeE(X.e) ? 0 : nvClarity(P.e, X.e, 2); if (cl < (X.name == F.wn ? 0.03 : 0.12)) return;   // صاحب الملابس يسمع اسمه ولو من بعيد
    var w = nvWit(X, F.id, 300);
    if (w) { F.wit = F.wit || X.name; nvLater(t, function () { if (!nvQuiet(X)) nvSay(X, nvLine2(X, "fr_witSay", { it: nm, o: P.name, tg: w.dr ? "y_sawdrop" : "" }), 1); }); t += 1700; return; }
    if (X.name == F.wn) { F.ans.owner = 1; nvLater(t, function () { if (!nvQuiet(X)) nvSay(X, nvLine2(X, "fr_ownerDeny", { it: nm, o: P.name }), 1); }); t += 1700; return; }
    if (X.P.voice == "nadine") return;
    nvLater(t, function () { if (!nvQuiet(X)) nvSay(X, nvLine2(X, "fr_noSee", { o: P.name }), 1); }); t += 1500;
  });
  if (player && !player.asleep && nvClarity(P.e, player, 2) > 0.12) { F.plHeard = 1; }
}
function nvFrameVerdict(P, F) {
  if (F.w == "st") { F.how = "own"; return "st"; }
  if (nvWit(P, F.id, 300)) { F.how = "self"; F.wit = P.name; return "st"; }
  if (F.wit) { F.how = "wit"; return "st"; }
  if (F.ans.pl) return "done";
  return player && !player.away && nvHomeE(player) ? "ask" : "none";
}
function nvFrameBlame(P, F) {
  var c = { it: nvItNm(F.id), w: F.wn, o: F.wit && F.wit != P.name ? F.wit : NV_ST, tg: F.how == "own" ? "y_own" : F.how == "self" ? "y_self" : "y_wit" };
  nvSayAsk(P, "fr_confront", c, { k: "frameC" }, 200);
  nvOffense(P, "frame", c.it); nvRelAdd(P, NV_ST, 0, -2, -1, 6, "رمى ستيفن " + nvDefIt(c.it) + " في غرفة نادين.");
  var N = NV["نادين نجيم"]; if (N) { nvRelAdd(N, NV_ST, -1, -3, 0, 8, "ستيفن هو من رمى الملابس في غرفتي."); nvMem(N, "rel", "عرفتُ أن ستيفن هو من رمى " + nvDefIt(c.it) + " في غرفتي.", { who: NV_ST, s: 0.8 }); }
  if (F.wn && NV[F.wn] && F.wn != NV_ST) nvRelAdd(NV[F.wn], NV_ST, 0, -1, 0, 4, "أخذ ستيفن ملابسي ورماها في غرفة نادين.");
  F.st = "done";
  if (P.P.voice == "karim" && F.w != "st") nvLater(5200, function () { if (!P.away && !(NV_PUN && absMin() < NV_PUN.until)) { nvPunish(P, "tv", Math.max(60, 1440 - nvTm(absMin()) + 240), "رمى ملابس أخيه في غرفة أخته"); nvSay(P, nvLine2(P, "punGive"), 0); } });
}
NV_ASKR.frameQ = function (S, v) {
  var F = NV_FRAME; if (!F) return nvLine2(S, "r_frNo", {});
  var c = { it: nvItNm(F.id), w: F.wn };
  if (v == "yes") { F.st = "done"; F.ans.pl = "yes"; nvRelAdd(S, NV_ST, 0, 1, 0, 3, ""); nvOffense(S, "frame", c.it); var N = NV["نادين نجيم"]; if (N) nvRelAdd(N, NV_ST, -1, -2, 0, 6, "اعترف ستيفن أنه رمى الملابس في غرفتي."); return nvLine2(S, "r_frAdmit", c); }
  F.ans.pl = "no"; F.st = "done";
  var N2 = NV["نادين نجيم"]; if (N2 && F.wn && F.wn != NV_ST && NV[F.wn]) { nvRelAdd(N2, F.wn, 0, -2, 0, 6, "أظن أنه هو من رمى ملابسه في غرفتي."); nvMem(N2, "rel", "لم يعترف أحد. أظن أن " + nvKin(N2, F.wn) + " فعلها.", { who: F.wn, s: 0.7 }); }
  nvMem(S, "obs", "لم يعترف أحد بما وُجد في غرفة نادين.", { s: 0.5 });
  return nvLine2(S, "r_frUnsolved", c);
};
NV_ASKR.frameC = function (S, v) {
  var F = NV_FRAME, c = { it: F ? nvItNm(F.id) : "" };
  if (v == "yes" || v == "sorry") { nvRelAdd(S, NV_ST, 0, 1, 0, -2, ""); return nvLine2(S, "r_frSorry", c); }
  nvRelAdd(S, NV_ST, 0, -3, 0, 6, "أنكر ستيفن ما رآه غيره."); nvOffense(S, "lie", c.it); return nvLine2(S, "r_frLie", c);
};
NV_ASKR.flPick = function (S, v, ask) {
  if (v == "yes") { nvRelAdd(S, NV_ST, 0, 1, 0, -2, ""); if (ask && ask.mess && S.odd.mess) S.odd.mess.n = 0; return nvLine2(S, "r_flPickYes"); }
  nvRelAdd(S, NV_ST, 0, -1, 0, 4, "رفض ستيفن أن يرفع أغراضه."); nvOffense(S, "mess", "");
  if (S.P.voice == "layla" && ask && ask.id) { var L = nvLocOf(ask.id); if (L && L.k == "fl") nvFetchNow(S, nvJobFetch(S, ask.id, null, "ترفعها بنفسها")); }
  return nvLine2(S, "r_flPickNo");
};

// ---------------------------------------------------------------------
// المهملات: الممتلئة تُفرغ في كيس يُربط ويُخرج إلى جانب الشارع عند الممر
// ---------------------------------------------------------------------
var NV_CURB = null;
function nvCurbSpot() {
  if (NV_CURB) return NV_CURB;
  var B = BID.s4, dx = B.x + NV_SP.door.x, dy = B.y + NV_SP.door.y + 12, c0 = Math.floor(dx / CS), r0 = Math.floor(dy / CS), seen = {}, Q = [[c0, r0, 0]], hit = null;
  seen[c0 + "," + r0] = 1;
  while (Q.length && !hit) {
    var q = Q.shift(), c = q[0], r = q[1];
    if (q[2] > 40) break;
    [[0, 1], [1, 0], [-1, 0], [0, -1]].forEach(function (d) { var cc = c + d[0], rr = r + d[1]; if (hit || !inB(cc, rr)) return; var j = ix(cc, rr); if (roadId[j]) { hit = [c, r, d]; return; } var k = cc + "," + rr; if (seen[k] || bgrid[j] || !bhOutOK(cc, rr)) return; seen[k] = 1; Q.push([cc, rr, q[2] + 1]); });
  }
  if (!hit) { NV_CURB = { b: null, f: 0, x: dx + 8, y: dy + 10 }; return NV_CURB; }
  // بجانب الممر لا عليه: خلية مجاورة ليست ممرًا
  var c1 = hit[0], r1 = hit[1], side = [[1, 0], [-1, 0], [0, -1]].map(function (d) { return [c1 + d[0], r1 + d[1]]; }).filter(function (p) { return inB(p[0], p[1]) && !pathG[ix(p[0], p[1])] && !roadId[ix(p[0], p[1])] && !bgrid[ix(p[0], p[1])] && bhOutOK(p[0], p[1]); })[0] || [c1, r1];
  NV_CURB = { b: null, f: 0, x: side[0] * CS + CS / 2, y: side[1] * CS + CS * 0.6 };
  return NV_CURB;
}
function nvTrashFullNow() { var C = FUC.ktTrash; if (!C || !FUS.bag_ktTrash) return false; try { return lvSecUsed(C.s[0]) >= (C.s[0].cap || fuCap(C)) * 0.88; } catch (er) { return false; } }
function nvTrashCheck(S) {
  var v = S.P.voice; if (v == "amir") return;
  if (!nvTrashFullNow() && !nvFloorL().some(function (o) { return o.tbFull && !o.nvGone; })) return;
  if (!nvInRoom(S.e, "kitchen")) return;
  var F = FUID.ktTrashO, b = BID.s4; if (!F || !nvSeesLoc(S, { k: "ct", x: b.x + F.x + F.w / 2, y: b.y + F.y + F.d / 2, b: b, f: 0 })) return;
  nvTrashFull(S);
}
function nvTrashFull(S) {
  var now = absMin(); if (now - NV_TRASH.t < 90 || nvQuiet(S)) return;
  if (NV_TRASHJ()) return;
  NV_TRASH.t = Math.round(now);
  var A = NV["أمير نجيم"], aOk = A && !nvQuiet(A) && nvHomeE(A.e) && !(A.job && A.job.sticky), pOk = player && !player.asleep && nvHomeE(player) && nvClarity(S.e, player, 1) > 0.1;
  var v = S.P.voice;
  if (v == "amir") { nvFetchNow(S, nvJobTrashOut(S)); return; }
  var toSt = pOk && (!aOk || nvRnd(S, "trw") < 0.6);
  if (toSt) { NV_TRASH.by = "st"; nvSayAskL(S, "tr_callSt", {}, { k: "trashOut" }, 300, 1); return; }
  if (aOk) { NV_TRASH.by = "amir"; nvSay(S, nvLine2(S, "tr_callAmir", { o: A.name }), 1); nvLater(1800, function () { if (nvQuiet(A)) return; nvSay(A, nvLine2(A, "tr_amirOk", { o: S.name }), 1); nvQueue(A, nvJobTrashOut(A), true); }); return; }
  if (v == "karim" || v == "layla") { NV_TRASH.by = v; nvSay(S, nvLine2(S, "tr_self"), 0); nvFetchNow(S, nvJobTrashOut(S)); }
}
function NV_TRASHJ() { return Object.keys(NV).some(function (k) { var J = NV[k].job; return J && J.id == "trashout"; }); }
// يقول سؤالًا بصوت عالٍ (ينادي من بعيد)
function nvSayAskL(S, key, c, ask, delay, loud) {
  var t = nvLine2(S, key, c); if (!t) return false;
  nvLater(delay == null ? 600 : delay, function () { if (S.away || S.e.asleep || NV_SKIPPING) return; nvSay(S, t, loud || 0); S.lastSaid = t; if (ask || (c && c.o == NV_ST)) S.toStT = absMin(); if (ask) { ask.t = absMin(); ask.say = t; ask.rk = S.rk; S.ask = ask; } });
  return true;
}
NV_ASKR.trashOut = function (S, v) {
  if (v == "yes" || v == "ok") { NV_TRASH.by = "st"; NV_TRASH.asked = Math.round(absMin()); nvRelAdd(S, NV_ST, 0, 1, 0, -1, ""); return nvLine2(S, "r_trashYes"); }
  var A = NV["أمير نجيم"];
  nvRelAdd(S, NV_ST, 0, -1, 0, 3, "رفض ستيفن أن يخرج القمامة.");
  if (A && !nvQuiet(A) && nvHomeE(A.e)) { nvLater(2200, function () { if (nvQuiet(A)) return; nvSay(S, nvLine2(S, "tr_callAmir", { o: A.name }), 1); nvLater(1700, function () { if (!nvQuiet(A)) { nvSay(A, nvLine2(A, "tr_amirOk", { o: S.name, tg: "y_stNo" }), 1); nvQueue(A, nvJobTrashOut(A), true); } }); }); }
  else nvLater(2200, function () { if (!nvQuiet(S) && (S.P.voice == "karim" || S.P.voice == "layla")) nvFetchNow(S, nvJobTrashOut(S)); });
  return nvLine2(S, "r_trashNo");
};
// يربط الكيس كما يربطه ستيفن (الكيس الحقيقي بما فيه)، يحمله إلى جانب الشارع، ويضع كيسًا جديدًا من الرول
function nvTieBag(S) {
  if (!FUS.bag_ktTrash) return null;
  var C = FUC.ktTrash, L = C.s[0].slots.filter(function (z) { return z; });
  nvFloorL().forEach(function (o) { if (o.tbFull && !o.nvGone) { var i = OBJS.indexOf(o); if (i >= 0) { OBJS.splice(i, 1); o.nvGone = 1; L.push(o.it.id); } } });
  if (!L.length) return null;
  var id = fuDynNew("kt_tbag"), IC = fuItemCt(id), v = 0;
  L.forEach(function (z) { v += fuVol(z); IC.s[0].slots.push(z); });
  C.s[0].slots = []; FUS.bag_ktTrash = 0; FUS.ktBinO = 1;
  var s = fuSt(id); s.vol = Math.round(v * 10) / 10; s.from = "ktTrash";
  PKDEF[id].size = Math.max(2.2, Math.min(7, 1.6 + Math.sqrt(fuVol(id)) * 1.4));
  nvPut(id, NV_CTK[S.P.voice].c, 0); NV_FL.t = -1;
  try { fuAfter("ktTrash"); fuClearCache("ktTrashO"); } catch (er) {} FUICO2 = {};
  return id;
}
function nvNewBag(S) {
  if (FUS.bag_ktTrash) return true;
  var roll = null; Object.keys(FUDEFLOC).some(function (z) { if (fuIK(z) == "binbag" && !FUGONE[z] && (hmAmt(z) || 0) > 0) { roll = z; return true; } return false; });
  if (!roll || !hmUse(roll, 1)) { nvWantBuy(S, "kt_binbag"); return false; }
  FUS.bag_ktTrash = 1; FUS.ktBinO = 0; try { fuAfter("ktTrash"); fuClearCache("ktTrashO"); } catch (er) {} FUICO2 = {};
  if (nvLow && nvLow("kt_binbag")) nvWantBuy(S, "kt_binbag");
  return true;
}
function nvJobTrashOut(S) {
  return nvJob("trashout", "يُخرج كيس القمامة", [
    nvG("fu:ktTrashO", "يذهب إلى سلة المهملات"),
    nvD(function (S2, J) { if (nvFreeHands(S2) < 1) return "end"; J.bag = nvTieBag(S2); if (!J.bag) return "end"; nvSnd("paper", S2.e); return true; }, "يربط الكيس ويسحبه"),
    nvW(0.3, "يحمل كيس القمامة"),
    { k: "go", to: function () { return nvCurbSpot(); }, a: "يحمل الكيس إلى جانب الشارع" },
    nvD(function (S2, J) { var C = nvCurbSpot(), n = nvFloorL().filter(function (o) { return fuIK(o.it.id) == "tbag" && Math.hypot(o.x - C.x, o.y - C.y) < 12; }).length; nvFloorDrop(S2, J.bag, C.x + (n % 3 - 1) * 2.2, C.y + Math.floor(n / 3) * 1.6, "tbOut"); NV_TRASH.t = Math.round(absMin()); nvMem(S2, "act", "أخرجتُ كيس القمامة إلى جانب الشارع.", { s: 0.3 }); return true; }, "يضع الكيس بجانب الشارع"),
    nvG("fu:ktTrashO", "يرجع إلى المطبخ"),
    nvD(function (S2) { nvNewBag(S2); return true; }, "يضع كيسًا جديدًا في السلة")
  ], { sticky: 1 });
}
// كيس قمامة متروك داخل البيت: يُحمل إلى الشارع
function nvJobTrashCarry(S, id) {
  return nvJob("trashout", "يُخرج كيس القمامة", [
    { k: "go", to: function (S2) { var L = nvLocOf(id); return L ? nvItSpot(S2, L) : null; }, a: "ذاهب إلى كيس القمامة" },
    nvD(function (S2, J) { var L = nvLocOf(id); if (!L || L.k != "fl" || !nvPickAny(S2, id, L)) return "end"; J.bag = id; return true; }, "يحمل الكيس"),
    { k: "go", to: function () { return nvCurbSpot(); }, a: "يحمل الكيس إلى جانب الشارع" },
    nvD(function (S2, J) { var C = nvCurbSpot(); nvFloorDrop(S2, J.bag, C.x + (nvRnd(S2, "tb") - 0.5) * 4, C.y, "tbOut"); return true; }, "يضع الكيس بجانب الشارع")
  ], { sticky: 1 });
}

// ---------------------------------------------------------------------
// أمير منهك: يرمي ملابسه على الأرض وينبطح على سريره (ويرفعها في الصباح)
// ---------------------------------------------------------------------
var _nvOffIt = nvOff;
nvOff = function (S, id, dirtyTo) {
  if (S && S.P && S.P.voice == "amir" && !NV_SKIPPING && !S._sim && S.job && /^(bedprep|sleep)$/.test(S.job.id) && (S.b.energy < 22 || S.b.sleep < 18) && nvClothy(id) && nvInRoom(S.e, "bro")) {
    var W = FUC[NV_CTK.amir.w].s[0].slots; if (W.indexOf(id) < 0) return false;
    var a = nvRnd(S, "toss") * 6.28, x = S.e.x + Math.cos(a) * 3.5, y = S.e.y + 2 + Math.abs(Math.sin(a)) * 2;
    if (!nvOkAt(BID.s4, S.e.floor || 0, x, y)) { x = S.e.x; y = S.e.y + 2; }
    var dirty = (fuSt(id).dirt || 0) > 0.4; nvFloorDrop(S, id, x, y, "tired");
    if (dirty) fuSt(id).dirt = Math.max(fuSt(id).dirt, 0.41);
    if (nvCan(S, "tossSay", 600)) nvSay(S, nvLine2(S, "it_tiredDrop"), 0);
    return true;
  }
  return _nvOffIt.apply(this, arguments);
};

// ---- الحفظ: سجل ما مر بيدي ستيفن ----
var _nvSaveObjIt = nvSaveObj;
nvSaveObj = function () { var o = _nvSaveObjIt.apply(this, arguments); try { o.pm = NV_PM; o.tr = NV_TRASH; } catch (er) {} return o; };
var _nvInitIt = nvInit;
nvInit = function () {
  NV_PM = {}; NV_PMH = { R: null, L: null }; NV_FL = { t: -1, L: [] }; NV_PML = { t: -1, m: {} }; NV_FRAME = null; NV_TRASH = { t: -999, by: "", asked: -999 }; NV_CURB = null;
  var r = _nvInitIt.apply(this, arguments);
  try {
    var sv = NV_SAVED; if (!sv) { var ls = localStorage.getItem("thornfield_npc"); if (ls) sv = JSON.parse(ls); }
    if (sv && sv.pm && typeof sv.pm == "object") Object.keys(sv.pm).forEach(function (k) { var q = sv.pm[k]; if (PKDEF[k] && q && typeof q.t == "number") NV_PM[k] = { t: q.t, rk: q.rk || "" }; });
    if (sv && sv.tr && typeof sv.tr.t == "number") NV_TRASH = { t: sv.tr.t, by: sv.tr.by || "", asked: sv.tr.asked || -999 };
  } catch (er) {}
  return r;
};
var _nvBrainIt = nvBrain;
nvBrain = function (S, dt) {
  _nvBrainIt.apply(this, arguments);
  if (NV_SKIPPING || S._sim) return;
  try { nvItemsLook(S); } catch (er) { try { console.error(er); } catch (e2) {} }
};
var _nvTickIt = nvTick;
nvTick = function (dt) { try { if (player && PS && PS.hands) nvPmTrack(); } catch (er) {} return _nvTickIt.apply(this, arguments); };

// =====================================================================
// 75) إصلاحات الحوار: النوم الثقيل، «ماذا تفعل؟» بعد الإيقاظ، «لغز آخر؟»، الألم، المدفأة، الباب الرئيسي المقفل
// =====================================================================

// ---- النوم الثقيل: النعسان لا يقوم من أول نداء ----
// كم نداء يلزم ليستيقظ: أمير ونادين نومهما ثقيل، والليل أعمق من الفجر، والمتعب أثقل
NVD.groggy = { amir: 0.45, nadine: 0.4, karim: 0.12, layla: 0.02 };
function nvWakeNeed(S) {
  var tm = nvTm(absMin()), R = NVD.groggy[S.P.voice] || 0.2;
  R += Math.max(0, (60 - S.b.sleep) / 100);
  if (tm < 300) R += 0.25; else if (tm < 540) R += 0.15;
  return 1 + Math.round(Math.max(0, Math.min(1, R)) * 3);
}
// وقت قيامه المعتاد اليوم (بداية فقرة «wake» في خطته)
function nvWakeAt(S) { var L = nvPlanL(S), now = absMin(); for (var i = 0; i < L.length; i++) if (L[i].k == "wake" && L[i].b > now - 30) return L[i].a; return null; }
var _nvOnHearFx = nvOnHear;
nvOnHear = function (S, e, txt, c, loud) {
  if (!S || S.away || S._sim || NV_SKIPPING || !S.e.asleep) return _nvOnHearFx.apply(this, arguments);
  var th = (loud >= 2 ? 0.35 : 0.65) * (NVD.sleepK[S.P.voice] || 1);
  if (c < th) return _nvOnHearFx.apply(this, arguments);
  var now = absMin(), st = S.stir && now - S.stir.t < 3 ? S.stir : (S.stir = { t: now, n: 0 });
  st.t = now; st.n += loud >= 2 ? 2 : 1;
  var need = nvWakeNeed(S), fromP = e === player;
  if (st.n < need) {
    // يتقلب ويهمهم ولا يقوم
    var tg = st.n <= 1 ? "y_s1" : "y_s2";
    nvLater(700, function () { if (S.e.asleep) nvBubble(S.e, nvLine2(S, "r_stir", { tg: tg }), {}); });
    if (fromP) nvMem(S, "heard", "سمعتُ ستيفن ينادي وأنا نائم.", { who: NV_ST, s: 0.08 });
    return;
  }
  S.stir = null;
  _nvOnHearFx.apply(this, arguments);
  if (S.e.asleep) return;
  // أيقظه ستيفن قرب وقت قيامه في الصباح: يقوم فعلًا ولا يعود للنوم
  var W = nvWakeAt(S), tm = nvTm(now);
  if (tm >= 270 && tm < 720 && W != null && W - now <= 45 && !S.day.up) {
    S.wkUp = now; S.wakeT = now + 30;
    nvLater(2600, function () { if (S.away || S.day.up) return; nvQueue(S, nvJobWake(S), true); });
  } else S.wkUp = 0;
};

// ---- «ماذا تفعل؟» بعد أن أيقظه ستيفن ----
var _nvDoingFx = NV_R.doing;
NV_R.doing = function (S) {
  var now = absMin(), j = nvJobId(S);
  if (S.wokeBy == NV_ST && now - (S.wokeT || -99) < 20 && (S.e.fuBed || j == "sleep" || j == "wake")) return nvLine2(S, "do_woke", { tg: S.wkUp || j == "wake" ? "y_up" : "y_back" });
  if (j == "sleep" && !S.e.asleep) { var tm = nvTm(now); if (tm >= 240 && tm < 720) return nvLine2(S, "do_woke", { tg: "y_lie" }); }
  return _nvDoingFx.apply(this, arguments);
};

// ---- «لغز آخر؟»: نادين تسأل وتنتظر الجواب ----
var _nvRidFx = NV_ASKR.riddle;
NV_ASKR.riddle = function (S, a, ask) {
  var t = _nvRidFx.apply(this, arguments), now = absMin();
  if (S.P.voice != "nadine") return t;
  S.rdRun = S.rdRun && now - S.rdRun.t < 20 ? S.rdRun : { t: now, n: 0 }; S.rdRun.t = now; S.rdRun.n++;
  if (S.rdRun.n >= 5 || nvBusy(S) || S.b.energy < 20) return t;
  var q = nvLine2(S, "r_riddleMore");
  return { t: (t + " " + q).trim(), ask: { k: "riddleMore", t: now, say: q, rk: S.rk } };
};
NV_ASKR.riddleMore = function (S, v) {
  if (v == "yes" || v == "ok") { var r = nvRiddleQ(S), go = nvLine2(S, "r_riddleGo"); r.t = (go + " " + r.t).trim(); r.ask.say = r.t; r.ask.rk = S.rk; S.b.mood = nvC(S.b.mood + 2); return r; }
  if (S.rdRun) S.rdRun.n = 9;
  return nvLine2(S, "r_riddleStop");
};

// ---------------------------------------------------------------------
// الألم: حرق المدفأة أو المقلاة، قرمشة الثلج وتجمد الدماغ، ومغص المعدة
// ---------------------------------------------------------------------
var NV_PAIN = { seen: {}, cr: 0, ev: [] };
function nvPainKind(j) { return j.htr ? "htr" : j.burn ? "burn" : j.bfz ? "bfz" : j.tooth ? "ice" : j.stom ? "stom" : ""; }
function nvPainTick() {
  if (!player || !PS || !PS.injuries) return;
  var cur = {}, rt = performance.now();
  PS.injuries.forEach(function (j) {
    var k = nvPainKind(j); if (!k) return;
    var key = k + "|" + (j.part || ""), sev = j.sev || 0; cur[key] = sev;
    var old = NV_PAIN.seen[key];
    if (old == null ? sev > 0 : sev >= old + 5) { if (k != "stom") nvPainEv(k, j.part || ""); }
  });
  NV_PAIN.seen = cur;
  // المغص: ستيفن يقف ماسكًا بطنه (يُرى فقط)
  if (typeof FR_CR != "undefined" && typeof frStom == "function" && frStom() && rt < FR_CR.until && NV_PAIN.cr != FR_CR.until) { NV_PAIN.cr = FR_CR.until; nvPainEv("cramp", "المعدة"); }
}
function nvPainEv(k, part) {
  if (NV_SKIPPING) return;
  var now = absMin(), loudHurt = k == "htr" || k == "burn";   // الحرق يصرخ منه ستيفن، والباقي يُرى فقط
  var seers = [], hearers = [];
  NV_ORDER.forEach(function (n) {
    var S = NV[n]; if (!S || S.away || S._sim || S.e.asleep || nvPraying(S)) return;
    if (nvCanSee(S, player)) seers.push(S);
    else if (loudHurt && nvClarity(S.e, player, 1) >= 0.12) hearers.push(S);
  });
  var i = 0;
  seers.concat(hearers).forEach(function (S) {
    var see = seers.indexOf(S) >= 0, v = S.P.voice, P = S.pain = S.pain || {};
    var rep = P[k] && now - P[k] < 1440, tg = [see ? "y_see" : "y_hear", rep ? "y_2" : "y_1"];
    if (!nvCan(S, "pain_" + k, k == "cramp" ? 6 : 1.5)) return;
    P[k] = now;
    var mem = { htr: "رأيتُ ستيفن يحترق بالمدفأة", burn: "رأيتُ ستيفن تحترق يده", ice: "رأيتُ ستيفن يقرمش الثلج حتى آلمته أسنانه", bfz: "رأيتُ ستيفن يمسك رأسه من برد الثلج", cramp: "رأيتُ ستيفن يقف ماسكًا بطنه من المغص" }[k];
    nvMem(S, see ? "saw" : "heard", see ? mem + "." : "سمعتُ ستيفن يصرخ من الألم.", { who: NV_ST, s: k == "ice" ? 0.2 : 0.45 });
    if (k != "ice" && k != "bfz") { S.b.stress = nvC(S.b.stress + (v == "amir" ? 2 : 6)); nvRelAdd(S, NV_ST, 1, 0, 0, 0, ""); }
    var loud = (v == "nadine" && (k == "htr" || k == "burn" || (k == "cramp" && rep))) || !see ? 2 : 1;
    if (v == "amir" && see) loud = 0;
    var t = nvLine2(S, "pain_" + k, { o: NV_ST, tg: tg.join(" ") });
    nvLater(500 + (i++) * 900, function () { if (S.away || S.e.asleep) return; if (t) nvSay(S, t, loud); });
    // الأم والأب (ونادين) يركضون إليه؛ أمير يتكلم من مكانه إلا إن كان قريبًا
    var serious = k == "htr" || k == "burn" || k == "cramp";
    var go = serious && (v == "layla" || v == "karim" || (v == "nadine" && see) || (v == "amir" && see && nvNear(S, 60)));
    if (go && !nvInConv(S)) nvLater(900, function () { nvPainGo(S, k); });
    // نادين تنادي أمها
    if (v == "nadine" && see && serious) nvLater(1800, function () { nvPainCallMom(S, k); });
  });
}
function nvPainGo(S, k) {
  if (S.away || S.e.asleep || (S.job && S.job.id == "painGo")) return;
  var J = nvJob("painGo", "يركض إلى ستيفن", [nvG("player", "يركض إلى ستيفن"), nvD(function (S2) {
    nvFace(S2.e, player);
    if (!player || player.asleep || !nvNear(S2, 40)) return true;
    nvSayAsk(S2, "pain_q", { o: NV_ST, tg: "p_" + k }, { k: "painQ", pk: k }, 300);
    return true;
  }), nvW(1.5, "يطمئن على ستيفن")], { urgent: 1 });
  S.runT = absMin() + 3; nvPreempt(S, J);
}
function nvPainCallMom(N, k) {
  var L = NV["ليلى نجيم"]; if (!L || L.away || L.e.asleep || L === N) return;
  if (nvCanSee(L, player) || (L.pain && L.pain[k] && absMin() - L.pain[k] < 2)) return;   // تراه أصلًا، أو سمعته وجاءت
  if (nvClarity(N.e, L.e, 2) < 0.08) return;
  nvMem(L, "heard", "سمعتُ نادين تنادي: ستيفن يتألم.", { who: N.name, s: 0.35 });
  nvLater(1400, function () { var t = nvLine2(L, "pain_called", { tg: "p_" + k }); if (t) nvSay(L, t, 2); nvPainGo(L, k); });
}
NV_ASKR.painQ = function (S, v, ask) {
  var k = ask.pk || "htr", burnK = k == "htr" || k == "burn";
  if (v == "yes" || v == "ok" || v == "fine") { S.b.stress = nvC(S.b.stress - 4); return nvLine2(S, "r_painFine"); }
  S.b.stress = nvC(S.b.stress + 3); nvRelAdd(S, NV_ST, 1, 0, 0, 0, "");
  // ليلى تحضر حبوب الحموضة من كمودينو كريم للمغص
  if (k == "cramp" && S.P.voice == "layla") { var J = nvJobPill(S); if (J) { nvQueue(S, J, true); return nvLine2(S, "r_painBad", { tg: "y_stom y_pill" }); } }
  return nvLine2(S, "r_painBad", { tg: burnK ? "y_burn" : "y_stom" });
};
function nvAntacId() { var L = Object.keys(PKDEF).filter(function (i) { return PKDEF[i].item == "pr_antac" && !FUGONE[i] && (!HM_AMT || hmAmt(i) > 0); }); return L[0] || null; }
function nvJobPill(S) {
  var id = nvAntacId(); if (!id) return null; var L0 = nvLocOf(id); if (!L0 || L0.k == "pl") return null;
  return nvJob("pill", "تحضر حبوب الحموضة لستيفن", [
    { k: "go", to: function (S2) { var L = nvLocOf(id); return L ? nvItSpot(S2, L) : null; }, a: "تذهب إلى منضدة كريم" },
    nvD(function (S2) { var L = nvLocOf(id); if (!L || L.k == "pl") return "end"; if (L.k == "nv") return true; if (!nvPickAny(S2, id, L)) return "end"; nvSnd("click", S2.e); return true; }, "تأخذ شريط الحبوب"),
    nvG("player", "تحمل الحبوب إلى ستيفن"),
    nvD(function (S2) {
      nvFace(S2.e, player);
      var h = plFreeHand && plFreeHand();
      if (!h || !nvNear(S2, 40)) { nvSay(S2, nvLine2(S2, "pain_pillHands"), 0); return true; }
      var sl = nvCarry(S2), i = sl.indexOf(id); if (i >= 0) sl[i] = null; else nvTake(id);
      PS.hands[h] = { key: PKDEF[id].item, id: id }; plHudT = 0; nvSnd("click", S2.e);
      nvSay(S2, nvLine2(S2, "pain_pillGive"), 0); nvMem(S2, "act", "أعطيتُ ستيفن حبوب الحموضة لبطنه.", { who: NV_ST, s: 0.3 });
      return true;
    }, "تعطي ستيفن الحبوب")
  ], { urgent: 1 });
}
var _nvTickFx = nvTick;
nvTick = function (dt) { try { if (!NV_SKIPPING) nvPainTick(); } catch (er) {} return _nvTickFx.apply(this, arguments); };

// ---------------------------------------------------------------------
// المدفأة: من شغّلها في الحر، ومن أطفأها في البرد
// ---------------------------------------------------------------------
var NV_HT = { by: "", t: -1, on: 0, ask: 0 };
function nvHtOn() { return typeof hxOn == "function" && hxOn("heater") && FUS.lvHtL > 0; }
function nvHtWarm() { var Ti = typeof tempIn == "function" ? tempIn() : 20; return season == 1 || Ti > 24; }
function nvHtCold() { var Ti = typeof tempIn == "function" ? tempIn() : 20; return season == 3 && Ti < 19; }
var _fuTouchHtNv = fuTouch;
fuTouch = function (o) {
  var was = o && o.kind == "heater" ? nvHtOn() : null;
  var r = _fuTouchHtNv.apply(this, arguments);
  try { if (was != null && nvHtOn() != was && !NV_SKIPPING) { NV_HT = { by: NV_ST, t: absMin(), on: nvHtOn() ? 1 : 0, ask: 0 }; nvHtWitness(); } } catch (er) {}
  return r;
};
function nvHtWitness() {
  var on = NV_HT.on, warm = nvHtWarm(), cold = nvHtCold(), i = 0;
  NV_ORDER.forEach(function (n) {
    var S = NV[n]; if (!S || S.away || S._sim || S.e.asleep || !nvCanSee(S, player)) return;
    S.htSaw = { on: on, t: absMin() };
    nvMem(S, "saw", on ? "رأيتُ ستيفن يشغّل المدفأة." : "رأيتُ ستيفن يطفئ المدفأة.", { who: NV_ST, s: 0.2 });
    var tg = on ? (warm ? "y_onWarm" : cold ? "y_onCold" : "y_onMild") : (cold ? "y_offCold" : "y_offOk");
    if (!on && !cold) return;
    if (on && !warm && !cold && nvRnd(S, "htm") > 0.3) return;
    if (!nvCan(S, "htW", 3)) return;
    nvSayAsk(S, "ht_saw", { o: NV_ST, tg: tg }, null, 700 + (i++) * 900);
    if (on && warm && (S.P.voice == "karim" || S.P.voice == "layla")) nvRelAdd(S, NV_ST, 0, 0, 0, 2, "شغّل ستيفن المدفأة والجو حار.");
  });
}
// مهمة قصيرة تقطع ما يفعله (إن كان يمشي أو ينتظر) ثم يكمله من حيث توقف
function nvPreempt(S, J) {
  var C = S.job, st = C && C.s[C.i];
  if (C && (C.sticky || C.urgent) && st && (st.k == "go" || st.k == "wait") && !C.pray && !C.sleep) { C.go = 0; C.t0 = null; S.next = S.next || []; S.next.unshift(C); S.job = J; S.e.path = null; return; }
  nvQueue(S, J, true);
}
// من يدخل الصالة يلاحظ المدفأة: شغّالة في الحر، أو مطفأة في برد الشتاء
function nvHtRoom() { if (NV_HT.rk) return NV_HT.rk; var T = nvSpot("fu:lvHeat"); return T ? (NV_HT.rk = hmRoomK({ x: T.x, y: T.y, floor: T.f || 0 })) : ""; }
function nvHtCheck(S) {
  if (S.away || S.e.asleep || !nvHomeE(S.e) || (S.e.floor || 0) != 0 || hmRoomK(S.e) != nvHtRoom()) return;
  if (nvInConv(S) || S.e.chatting || (S.job && /^(heat|painGo|pill|keyfetch|keyhunt)$/.test(S.job.id))) return;
  var now = absMin(), on = nvHtOn(), v = S.P.voice, tm = nvTm(now);
  var bad = on && nvHtWarm() ? "hot" : on && (tm >= 1330 || tm < 300) && (v == "karim" || v == "layla") ? "night" : !on && nvHtCold() && hxOn("heater") && tm >= 360 && tm < 1320 ? "cold" : "";
  if (!bad || (S.htFix && now - S.htFix < 60)) return;
  if (bad == "cold" && (v == "nadine" || v == "amir")) { if (nvCan(S, "htCold", 120)) nvSayAsk(S, "ht_cold", { tg: "y_" + v }, null, 500); return; }
  if (v == "nadine") return;
  S.htFix = now;
  var by = NV_HT.by, saw = S.htSaw && now - S.htSaw.t < 240 && S.htSaw.on == (on ? 1 : 0);
  var who = saw ? NV_ST : "";
  nvPreempt(S, nvJob("heat", on ? "يطفئ المدفأة" : "يشغّل المدفأة", [
    nvD(function (S2) { nvSay(S2, nvLine2(S2, bad == "hot" ? "ht_findOn" : bad == "night" ? "ht_night" : "ht_findOff", { tg: saw ? "y_wit" : "y_who" }), 0); return true; }),
    nvG("fu:lvHeat", on ? "يذهب ليطفئ المدفأة" : "يذهب ليشغّل المدفأة"),
    nvD(function (S2) {
      if (bad != "cold" && nvHtOn()) { FUS.lvHtL = 0; fuClearCache("lvHeat"); nvSnd("click", S2.e); NV_HT = { by: S2.name, t: absMin(), on: 0, ask: 0 }; nvMem(S2, "act", bad == "night" ? "أطفأتُ المدفأة قبل النوم." : "أطفأتُ المدفأة؛ الجو حار.", { s: 0.25 }); }
      else if (bad == "cold" && !nvHtOn() && hxOn("heater")) { FUS.lvHtL = 1; fuClearCache("lvHeat"); nvSnd("click", S2.e); NV_HT = { by: S2.name, t: absMin(), on: 1, ask: 0 }; nvMem(S2, "act", "شغّلتُ المدفأة؛ البيت بارد.", { s: 0.25 }); }
      return true;
    }, on ? "يطفئ المدفأة" : "يشغّل المدفأة"),
    nvD(function (S2) {
      // يسأل: من فعلها؟ يعرف إن رآه، وإلا يسأل ستيفن إن كان قريبًا
      if (who || by == S2.name || bad == "night") return true;
      if (by == NV_ST && player && nvClarity(S2.e, player, 1) >= 0.2) nvSayAskL(S2, "ht_askP", { o: NV_ST, tg: bad == "hot" ? "y_hot" : "y_cold" }, { k: "htQ", bad: bad }, 600, 1);
      else if (by && by != NV_ST && NV[by]) nvMem(S2, "anom", "وجدتُ المدفأة " + (bad == "hot" ? "شغّالة في الحر" : "مطفأة في البرد") + ".", { s: 0.3 });
      return true;
    })
  ], { sticky: 1 }));
}
NV_ASKR.htQ = function (S, v, ask) {
  var did = NV_HT.by == NV_ST, lie = v == "no" && did && S.htSaw && S.htSaw.t > absMin() - 240;
  if (v == "yes") { nvRelAdd(S, NV_ST, 0, 1, 0, 1, ""); return nvLine2(S, "r_htYes", { tg: ask.bad == "hot" ? "y_hot" : "y_cold" }); }
  if (lie) { nvRelAdd(S, NV_ST, 0, -4, 0, 3, "كذب عليّ ستيفن في أمر المدفأة."); return nvLine2(S, "r_htLie"); }
  return nvLine2(S, "r_htNo", { tg: did ? "y_sus" : "" });
};

// ---------------------------------------------------------------------
// الباب الرئيسي المقفل: من مع الطارق يتصرف، ولا يقف كأنه لم يسمع
// ---------------------------------------------------------------------
var _nvLockHitFx = nvLockHit;
nvLockHit = function (S) {
  var H = S.lockHit, was = S.job && (S.job.id == "keyhunt" || S.job.id == "keyfetch");
  if (H && H.d && S.lockCd && S.lockCd[H.d.key] && absMin() < S.lockCd[H.d.key]) was = true;   // فشل بحثه قبل قليل: لا يعيد رفاقه النداء
  _nvLockHitFx.apply(this, arguments);
  if (!H || !H.d || !H.d.locked || NV_SKIPPING || was) return;
  var d = H.d, side = nvDoorSideOf(d, S.e), now = absMin(), i = 0;
  S.lockOut = { k: d.key, t: now };
  NV_ORDER.forEach(function (n) {
    var O = NV[n]; if (!O || O === S || O.away || O._sim || O.e.asleep) return;
    if (bAt(O.e.x, O.e.y) !== bAt(S.e.x, S.e.y) || (O.e.floor || 0) != (S.e.floor || 0)) return;
    if (Math.hypot(O.e.x - S.e.x, O.e.y - S.e.y) > 60 || nvDoorSideOf(d, O.e) != side) return;
    if (O.mateLock && now - O.mateLock < 3) return; O.mateLock = now;
    O.lockOut = { k: d.key, t: now };
    nvMem(O, "anom", "وجدنا باب " + nvDoorName(d, O) + " مقفلًا أنا و" + nvKin(O, S.name) + ".", { who: S.name, s: 0.4 });
    var id = nvKeyFor(O, d);
    if (id) { nvLater(900 + (i++) * 700, function () { nvSay(O, nvLine2(O, "lockMate", { o: S.name, tg: "y_key" }), 0); }); nvQueue(O, nvJobUnlockFor(O, d), true); return; }
    // من في الداخل؟ ستيفن أولًا، وإلا أحد العائلة المستيقظين
    var plIn = player && !player.asleep && nvHomeE(player), npIn = null;
    NV_ORDER.forEach(function (q) { var X = NV[q]; if (X && X !== O && X !== S && !X.away && !X.e.asleep && nvHomeE(X.e) && !npIn) npIn = X; });
    var callee = plIn ? NV_ST : npIn ? npIn.name : "";
    nvLater(1600 + (i++) * 900, function () {
      if (!d.locked) return;
      nvSay(O, nvLine2(O, "lockMate", { o: callee || S.name, tg: callee ? "y_call" : "y_nokey" }), callee ? 2 : 0);
      if (callee) { doorKnock(d, O.e); if (plIn && player && nvClarity(O.e, player, 2) >= NVD.hear.under) O.ask = { k: "openUp", t: absMin(), dk: d.key, life: 4, say: O._lx }; }
    });
  });
};
// فتح ستيفن الباب لمن كانوا في الخارج: يسألونه لماذا أقفله
function nvLockOpened() {
  NV_ORDER.forEach(function (n) {
    var S = NV[n]; if (!S || !S.lockOut || S.away) return;
    var d = DOORS.filter(function (z) { return z.key == S.lockOut.k; })[0];
    if (!d || d.locked) { if (absMin() - S.lockOut.t > 60) S.lockOut = null; return; }
    if (!S.lockOut.op) { S.lockOut.op = 1; if (S.cd.fail) S.cd.fail = 0; if (S.lockCd) delete S.lockCd[d.key]; }   // فُتح الباب: يكمل طريقه فورًا
    var t0 = S.lockOut.t;
    if (!player || absMin() - t0 > 30) { S.lockOut = null; return; }
    if (!nvCanSee(S, player) || !nvNear(S, 70)) return;   // يسأله حين يراه
    S.lockOut = null; if (!nvCan(S, "lockOpen", 30)) return;
    nvSayAsk(S, "lockOpenP", { o: NV_ST }, S.P.voice == "karim" || S.P.voice == "layla" ? { k: "whyLock" } : null, 3500);
  });
}
NV_ASKR.openUp = function (S, v) { if (v == "yes" || v == "ok") return nvLine2(S, "r_openUpYes"); nvRelAdd(S, NV_ST, 0, -1, 0, 4, "رفض ستيفن أن يفتح لنا الباب."); return nvLine2(S, "r_openUpNo"); };
NV_ASKR.whyLock = function (S, v) {
  if (v == "safe") return nvLine2(S, "r_whyLock", { tg: "y_safe" });
  if (v == "sorry") { nvRelAdd(S, NV_ST, 0, 0, 0, -2, ""); return nvLine2(S, "r_whyLock", { tg: "y_sorry" }); }
  nvRelAdd(S, NV_ST, 0, 0, 0, 1, ""); return nvLine2(S, "r_whyLock", { tg: "y_idk" });
};

var _nvBrainFx = nvBrain;
nvBrain = function (S, dt) {
  _nvBrainFx.apply(this, arguments);
  if (NV_SKIPPING || S._sim) return;
  var now = absMin();
  if (!S.fxT || now - S.fxT >= 1) { S.fxT = now; try { nvHtCheck(S); } catch (er) { try { console.error(er); } catch (e2) {} } }
};
var _nvTickFx2 = nvTick;
nvTick = function (dt) { var r = _nvTickFx2.apply(this, arguments); try { var t = absMin(); if (!NV_SKIPPING && (!NV_HT.lo || t - NV_HT.lo >= 0.3)) { NV_HT.lo = t; nvLockOpened(); } } catch (er) {} return r; };
// ---- الركض: من يُسرع إلى أحد (ألم، صراخ) يمشي أسرع لدقائق قليلة ----
var NV_RUNK = 0.8;
bhMove = (function (prev) { return function (dt) {
  prev(dt);
  if (NV_SKIPPING) return;
  var now = absMin(), R = [];
  NV_ORDER.forEach(function (k) { var S = NV[k]; if (S && !S.away && !S._sim && S.e.path && S.runT && now < S.runT && !S.e.chatting) R.push(S.e); });
  if (!R.length) return;
  var all = ents; ents = R; try { prev(dt * NV_RUNK); } finally { ents = all; }
}; })(bhMove);

// =====================================================================
// 76) من يعرف ماذا: الأخبار تنتقل بالمشاهدة أو بالإخبار فقط، وزعل نادين، وتطبيق العقوبة، و«ماذا حدث؟» بصيغة المخاطَب
// =====================================================================
var NV_NEWS = [];   // { id, k, t, by, d, knows: {اسم: وقت}, until }
// من يسمع S الآن (مستيقظ، في البيت، يتبين كلامه) أو يراه
function nvPresent(S, minC) {
  return NV_ORDER.map(function (n) { return NV[n]; }).filter(function (O) {
    return O && O !== S && !O.away && !O._sim && !O.e.asleep && (nvCanSee(O, S.e) || nvClarity(S.e, O.e, 1) >= (minC || 0.2));
  });
}
function nvNewsGet(k) { var now = absMin(); for (var i = NV_NEWS.length - 1; i >= 0; i--) if (NV_NEWS[i].k == k && now < NV_NEWS[i].until) return NV_NEWS[i]; return null; }
function nvKnows(S, N) { return !!(N && S && N.knows[S.name] != null); }
// خبر جديد: يعرفه صاحبه ومن حضر فقط
function nvNewsAdd(k, by, d, life, wit) {
  var now = absMin(), N = { id: k + "|" + Math.round(now), k: k, t: now, by: by ? by.name : "", d: d || {}, knows: {}, until: now + (life || 1440) };
  if (by) N.knows[by.name] = now;
  (wit || (by ? nvPresent(by) : [])).forEach(function (O) { N.knows[O.name] = now; });
  NV_NEWS = NV_NEWS.filter(function (q) { return now < q.until && q.k != k; }); NV_NEWS.push(N);
  return N;
}
function nvNewsLearn(S, N, from) {
  if (!N || nvKnows(S, N)) return;
  N.knows[S.name] = absMin();
  var X = NV_NEWSK[N.k]; if (X && X.mem) nvMem(S, "rel", (from ? "أخبرني " + nvKin(S, from) + " أن " : "") + X.mem(N), { who: NV_ST, s: 0.45 });
  if (X && X.learn) try { X.learn(S, N); } catch (er) {}
}
// من يخبر من بكل نوع، وما يتذكره من يُخبَر
var NV_NEWSK = {
  pun: { tell: { karim: ["layla", "amir", "nadine"], layla: ["karim", "amir"], nadine: ["amir", "layla"] }, mem: function () { return "ستيفن معاقب: لا تلفاز حتى الغد."; } },
  bare: { tell: { nadine: ["layla", "karim"], layla: ["karim"], karim: ["layla"] }, mem: function (N) { return "ستيفن مشى في البيت " + (N.d.bare == "nude" ? "عاريًا" : "بملابسه الداخلية") + "."; },
    learn: function (S, N) { if (S.P.voice == "karim" || S.P.voice == "layla") S.odd.bareRem = { t: N.t, k: N.d.bare, n: 0 }; } },
  school: { tell: { layla: ["karim"], karim: ["layla"] }, mem: function () { return "ستيفن لم يذهب إلى المدرسة اليوم."; } }
};
// كل دقيقة تقريبًا: من يعرف خبرًا ويرى من لا يعرفه يخبره (ويتوقف ويلتفت إليه)
function nvNewsTell(S) {
  if (!NV_NEWS.length || S.away || S.e.asleep || S.e.chatting || nvInConv(S) || nvPraying(S) || !nvHomeE(S.e)) return;
  var now = absMin(), v = S.P.voice;
  for (var i = 0; i < NV_NEWS.length; i++) {
    var N = NV_NEWS[i], X = NV_NEWSK[N.k]; if (now >= N.until || !nvKnows(S, N) || !X || !X.tell[v]) continue;
    if (now - N.knows[S.name] < 0.5) continue;
    if (N.k == "bare" && /^(tell|goroom)$/.test(nvJobId(S))) continue;   // نادين في طريقها لتخبر بنفسها
    var O = null;
    NV_ORDER.some(function (n) {
      var Q = NV[n]; if (!Q || Q === S || Q.away || Q._sim || Q.e.asleep || nvKnows(Q, N) || X.tell[v].indexOf(Q.P.voice) < 0 || nvInConv(Q) || nvPraying(Q) || Q.e.chatting) return false;
      if (!nvHomeE(Q.e) || (Q.e.floor || 0) != (S.e.floor || 0)) return false;
      var dd = Math.hypot(Q.e.x - S.e.x, Q.e.y - S.e.y); if (dd > 50 || nvClarity(S.e, Q.e, 0) < 0.45) return false;
      if (dd > 30 && !nvCanSee(S, Q.e) && !nvCanSee(Q, S.e)) return false;
      O = Q; return true;
    });
    if (!O || !nvCan(S, "nw_" + N.k + O.P.voice, 30)) continue;
    // يقف الاثنان ويتواجهان ثم يتكلمان
    var t = nvLine2(S, "nw_" + N.k, { o: O.name, tg: "y_" + (N.d.bare || "") }); if (!t) continue;
    nvFace(S.e, O.e); nvFace(O.e, S.e); S.e.chatting = true; O.e.chatting = true; S.chatT = O.chatT = performance.now() + 5200; S.chatG = O.chatG = absMin() + 1.05;
    nvSay(S, t, 0);
    (function (O, N) { nvLater(1800, function () { if (O.away || O.e.asleep) return; nvNewsLearn(O, N, S.name); var r = nvLine2(O, "nwR_" + N.k, { o: S.name }); if (r) nvSay(O, r, 0); }); })(O, N);
    return;
  }
}
// العقوبة: لا يعرفها إلا من حضرها أو أُخبر بها
nvPunish = function (S, k, mins, why) {
  NV_PUN = { k: k, until: absMin() + mins, by: S.name, why: why || "" };
  var N = nvNewsAdd("pun", S, { why: why || "" }, mins);
  NV_PUN.news = N.id;
  Object.keys(N.knows).forEach(function (n) { var O = NV[n]; if (O) nvMem(O, "rel", "عاقب " + (O === S ? "" : S.P.short + " ") + "ستيفن: لا تلفاز حتى الغد" + (why ? " (" + why + ")" : "") + ".", { who: NV_ST, s: 0.5 }); });
};
function nvPunKnows(O) { var N = nvNewsGet("pun"); return !!(NV_PUN && N && nvKnows(O, N)); }
// التلفاز وهو معاقب: يلاحظه من يعرف العقوبة فقط، بالرؤية أو بسماع صوت التلفاز؛ والكبار يطفئونه بأيديهم
nvPunTv = function () {
  if (!NV_PUN || NV_PUN.k != "tv" || absMin() > NV_PUN.until) return;
  if (!FUS.tv || !player || !nvHomeE(player)) { NV_PUN.tvSeen = 0; return; }
  if (Object.keys(NV).some(function (n) { return NV[n].tvOn; })) return;   // شغّله أحدهم لنفسه
  if (NV_PUN.tvSeen && absMin() - NV_PUN.tvSeen < 4) return;
  var T = nvSpot("fu:lvTV"), tv = T ? { x: T.x, y: T.y, floor: T.f || 0 } : null, plLv = hmRoomK(player) == "living";
  var W = NV_ORDER.map(function (n) { return NV[n]; }).filter(function (O) {
    if (!O || O.away || O.e.asleep || !nvHomeE(O.e) || !nvPunKnows(O) || nvPraying(O)) return false;
    O._tvSee = plLv && nvCanSee(O, player); O._tvHear = tv && nvClarity(tv, O.e, 1) >= 0.12;
    return O._tvSee || O._tvHear;
  });
  if (!W.length) return;
  var ord = { karim: 0, layla: 1, nadine: 2, amir: 3 }; W.sort(function (a, b) { return (b._tvSee - a._tvSee) || (ord[a.P.voice] - ord[b.P.voice]); });
  var O = W[0], v = O.P.voice; NV_PUN.tvSeen = absMin();
  if (v == "karim" || v == "layla") {
    nvSay(O, nvLine2(O, O._tvSee ? "punTv" : "punTvHear"), O._tvSee ? 1 : 2);
    nvPreempt(O, nvJobTvOff(O, O._tvSee));
    if (v == "karim") nvRelAdd(O, NV_ST, 0, -1, -1, 4, "شغّل ستيفن التلفاز وهو معاقب.");
    return;
  }
  if (!O._tvSee) return;
  nvSay(O, nvLine2(O, "punTv"), v == "nadine" ? 1 : 0);
  // نادين تركض لتخبر أباها (أو أمها)
  if (v == "nadine") {
    var P = ["كريم نجيم", "ليلى نجيم"].map(function (n) { return NV[n]; }).filter(function (Q) { return Q && !Q.away && !Q.e.asleep && nvHomeE(Q.e) && !nvCanSee(Q, player); })[0];
    if (!P || nvRnd(O, "tattle") > 0.75) return;
    O.runT = absMin() + 3;
    nvPreempt(O, nvJob("tell", "تخبر " + P.P.short + " أن ستيفن يشاهد التلفاز", [
      { k: "go", to: function () { return "e:" + P.name; }, a: "تركض إلى " + P.P.short },
      nvD(function (S2) { nvFace(S2.e, P.e); nvSay(S2, nvLine2(S2, "punTvTell", { o: P.name }), 1); return true; }, "تخبره"),
      nvW(0.3, "تنتظر"),
      nvD(function (S2) { if (P.away || P.e.asleep || !FUS.tv) return true; nvNewsLearn(P, nvNewsGet("pun"), S2.name); nvSay(P, nvLine2(P, "punTvToldR"), 0); nvPreempt(P, nvJobTvOff(P, false)); return true; })
    ], { sticky: 1 }));
  }
};
function nvJobTvOff(S, saw) {
  S.runT = absMin() + 2;
  return nvJob("tvoff", "يذهب ليطفئ التلفاز", [
    nvG("fu:lvTV", "يذهب إلى التلفاز"),
    nvD(function (S2) {
      if (!FUS.tv) return true;
      FUS.tv = 0; fuClearCache("lvTV"); nvSnd("click", S2.e); nvMem(S2, "act", "أطفأتُ التلفاز؛ ستيفن معاقب.", { s: 0.3 });
      var here = player && nvHomeE(player) && hmRoomK(player) == "living" && nvCanSee(S2, player);
      nvSay(S2, nvLine2(S2, here || saw ? "punTvOff" : "punTvOffWho", { tg: saw ? "y_saw" : "" }), here ? 1 : 0);
      if (here && S2.P.voice == "karim") nvRelAdd(S2, NV_ST, 0, -1, -1, 3, "");
      return true;
    }, "يطفئ التلفاز")
  ], { sticky: 1 });
}

// ---- العري: نادين تركض وتزعل يومين، والوالدان يذكّرانه يومين، وأمير هادئ ----
var _nvBareSeenSo = nvBareSeen;
nvBareSeen = function (S, bare, now) {
  var r = _nvBareSeenSo.apply(this, arguments);
  if (!r || bare == "shirtless") return r;
  var v = S.P.voice, N = nvNewsGet("bare");
  if (!N || now - N.t > 60) N = nvNewsAdd("bare", S, { bare: bare }, 2880, [S]);
  nvNewsLearn(S, N);
  if (v == "nadine") {
    S.runT = now + 3;
    var su = S.sulk && now < S.sulk.until ? S.sulk : null;
    S.sulk = { t: now, until: now + (su ? 2880 + 720 : 2880), k: "bare", n: (su ? su.n : 0) + 1 };
    nvRelAdd(S, NV_ST, -2, 0, -1, 6, "رأيتُ ستيفن بلا ملابس. لن أكلمه.");
  }
  if (v == "karim" || v == "layla") S.odd.bareRem = { t: now, k: bare, n: 0 };
  // نادين تركض لتخبر بنفسها: من تخبره يعرف الخبر حين تصل
  var TJ = [S.job].concat(S.next || []).filter(function (j) { return j && j.id == "tell"; })[0];
  if (v == "nadine" && TJ && !TJ.nwLearn) {
    TJ.nwLearn = 1; TJ.s.push(nvD(function (S2) { NV_ORDER.forEach(function (n) { var P = NV[n]; if (P && P !== S2 && !P.away && !P.e.asleep && Math.hypot(P.e.x - S2.e.x, P.e.y - S2.e.y) < 80) nvNewsLearn(P, N, S2.name); }); return true; }));
  }
  return r;
};
// وهي زعلانة لا تبادر بشيء (ألغاز، رسومات، أسئلة)
var _nvIdleDoSo = nvIdleDo;
nvIdleDo = function (S, k, now) { if (nvSulking(S) || (S.odd.bareT != null && absMin() - S.odd.bareT < 20)) return false; return _nvIdleDoSo.apply(this, arguments); };
var _nvRiddleAskSo = nvRiddleAsk;
nvRiddleAsk = function (S) { if (nvSulking(S)) return; return _nvRiddleAskSo.apply(this, arguments); };
// زعل نادين: لا ترد عليه غالبًا، ولا تحييه، ويخف مع الوقت ومع الاعتذار
function nvSulking(S) { return !!(S.sulk && absMin() < S.sulk.until); }
var _nvReplyForSo = nvReplyFor;
nvReplyFor = function (S, A) {
  if (!nvSulking(S)) {
    if (S.sulk && !S.sulk.over) { S.sulk.over = 1; var r0 = _nvReplyForSo.apply(this, arguments); var ov = nvLine2(S, "sulk_over"); return typeof r0 == "string" ? (ov + " " + r0).trim() : r0 && r0.t ? (r0.t = (ov + " " + r0.t).trim(), r0) : ov; }
    return _nvReplyForSo.apply(this, arguments);
  }
  var now = absMin(), Su = S.sulk, age = now - Su.t;
  if (A.it == "sorry" || A.it == "apology") {
    Su.sorry = (Su.sorry || 0) + 1; Su.until -= Su.sorry == 1 ? 900 : 400; S.heardP = now; S.hN = (S.hN || 0) + 1;
    if (now >= Su.until) { Su.over = 1; return nvLine2(S, "sulk_over"); }
    return nvLine2(S, "sulk_sorry");
  }
  // يرد أحيانًا إن كان السؤال جوابًا لسؤالها أو أمرًا مهمًا
  var p = age < 1440 ? 0.85 : 0.55;
  if (nvRnd(S, "sulk") > p) return _nvReplyForSo.apply(this, arguments);
  S.heardP = now; S.hN = (S.hN || 0) + 1;
  return nvRnd(S, "sulk2") < 0.3 ? "" : nvLine2(S, "sulk_ign");
};
var _nvGreetPSo = nvGreetP;
nvGreetP = function (S, now, gap) {
  if (nvSulking(S)) { if (now - S.sulk.t > 10 && nvCan(S, "sulkSee", 90) && nvRnd(S, "sulkS") < 0.5) nvSay(S, nvLine2(S, "sulk_see"), 0); return true; }
  return _nvGreetPSo.apply(this, arguments);
};
var _nvSayAskSo = nvSayAsk;
nvSayAsk = function (S, key, c, ask, delay) {
  if (S && nvSulking(S) && !/^(bare|pain|ht_|lock|sulk|punTv|it_|fr_|tr_|knock|sch_|r_)/.test(key)) return false;
  return _nvSayAskSo.apply(this, arguments);
};
// الوالدان يذكّرانه بما فعل في كل لقاء جديد خلال يومين (مرتين في اليوم على الأكثر)
var _nvSawPlayerSo = nvSawPlayer;
nvSawPlayer = function (S, now, gap) {
  var r = _nvSawPlayerSo.apply(this, arguments);
  try {
    var R = S.odd.bareRem;
    if (R && gap > 20 && now - R.t > 30 && now - R.t < 2880 && R.n < 4 && player && !player.asleep && !nvQuiet(S) && nvHomeE(S.e) && !S.e.chatting && nvCan(S, "bareRem", 300)) {
      R.n++; nvSayAsk(S, "bareRemind", { o: NV_ST, tg: nvBareTag(R.k) + (now - R.t > 1440 ? " y_d2" : "") }, null, 2200);
    }
  } catch (er) {}
  return r;
};

// ---- «ماذا حدث؟» لستيفن: ما يخصه يقال له بصيغة المخاطَب، أو يوبَّخ عليه ----
var NV_WHATYOU = [
  [/الدوام|المدرسه|المدرسة/, "y_school"], [/عاري|الداخليه|الداخلية|بلا ملابس/, "y_bare"], [/عاقب|معاقب|لا تلفاز/, "y_pun"],
  [/يحترق|احترق|المدفاه|المدفأة|بطنه|المغص|يقرمش/, "y_hurt"], [/مقفل|اقفل|أقفل/, "y_lock"], [/متاخر|متأخر/, "y_late"], [/كذب/, "y_lie"]
];
function nvWhatYou(S, L) {
  var now = absMin(), v = S.P.voice;
  for (var i = 0; i < L.length; i++) for (var j = 0; j < NV_WHATYOU.length; j++) {
    if (!NV_WHATYOU[j][0].test(L[i].x)) continue;
    var tg = NV_WHATYOU[j][1], ask = null;
    if (tg == "y_school") {
      var inClass = typeof nvPSch == "function" && nvPSch(now) == "class" && player && nvHomeE(player) && !(NV_PSCH && NV_PSCH.d == nvD0(now) && NV_PSCH.ok);
      if (inClass && (v == "karim" || v == "layla")) { ask = { k: "whyHome", q: 1, t: now }; tg += " y_now"; }
    }
    var t = nvLine2(S, "r_whatYou", { o: NV_ST, tg: tg });
    if (t) return { t: t, ask: ask };
  }
  return null;
}
nvWhat = function (S) {
  var now = absMin(), d0 = nvD0(now), isSt = function (m) { return m.who == NV_ST || /ستيفن/.test(m.x); };
  var srt = function (a, b) { return (b.s - a.s) || (b.t - a.t); };
  var L = S.mem.filter(function (m) { return (m.k == "anom" || m.k == "event") && (m.t >= d0 || now - m.t < 720); });
  var you = L.filter(isSt).sort(srt), oth = L.filter(function (m) { return !isSt(m); }).sort(srt);
  var y = you.length ? nvWhatYou(S, you) : null;
  if (!oth.length && !y) { S.story = null; return nvLine2(S, "r_whatNone"); }
  var n0 = y ? 1 : 2, top = oth.slice(0, n0).map(function (m) { return m.x; });
  S.story = oth.slice(n0, 6).map(function (m) { return m.x; }); S.storyT = now; S.storyN = 2;
  if (oth[0] && oth[0].k == "anom") S.b.puzzle = nvC(S.b.puzzle + 3);
  var txt = ((y ? y.t + " " : "") + top.join(" ") + (S.story.length ? " …" : "")).trim();
  return y && y.ask ? { t: txt, ask: y.ask } : txt;
};

// ---- اكتشاف أن ستيفن لم يذهب إلى المدرسة: خبر يعرفه من رآه ----
var _nvLateCheckSo = nvLateCheck;
nvLateCheck = function (S, now) {
  var w = S.day.schW, r = _nvLateCheckSo.apply(this, arguments);
  if (!w && S.day.schW) { var N = nvNewsGet("school"); if (!N) nvNewsAdd("school", S, {}, 720, [S]); else nvNewsLearn(S, N); }
  return r;
};
// ---- الحفظ: العقوبة والأخبار ومن يعرفها ----
var _nvSaveObjSo = nvSaveObj;
nvSaveObj = function () { var o = _nvSaveObjSo.apply(this, arguments); try { o.pun = NV_PUN; o.news = NV_NEWS.filter(function (N) { return absMin() < N.until; }); } catch (er) {} return o; };
var _nvInitSo = nvInit;
nvInit = function () {
  NV_NEWS = []; NV_PUN = null;
  var r = _nvInitSo.apply(this, arguments);
  try {
    var sv = NV_SAVED; if (!sv) { var ls = localStorage.getItem("thornfield_npc"); if (ls) sv = JSON.parse(ls); }
    if (sv && sv.pun && typeof sv.pun.until == "number" && sv.pun.until > absMin()) NV_PUN = { k: sv.pun.k || "tv", until: sv.pun.until, by: sv.pun.by || "", why: sv.pun.why || "", news: sv.pun.news };
    if (sv && sv.news && sv.news.length) NV_NEWS = sv.news.filter(function (N) { return N && N.k && NV_NEWSK[N.k] && typeof N.until == "number" && N.until > absMin() && N.knows && typeof N.knows == "object"; }).map(function (N) { return { id: String(N.id), k: N.k, t: +N.t || 0, by: N.by || "", d: N.d || {}, knows: N.knows, until: N.until }; });
  } catch (er) {}
  return r;
};
var _nvBrainSo = nvBrain;
nvBrain = function (S, dt) {
  _nvBrainSo.apply(this, arguments);
  if (NV_SKIPPING || S._sim) return;
  var now = absMin();
  if (!S.nwT || now - S.nwT >= 0.7 || now < S.nwT) { S.nwT = now; try { nvNewsTell(S); } catch (er) { try { console.error(er); } catch (e2) {} } }
};

// =====================================================================
// 64) الاستعمال المرئي للأثاث: من يأخذ من قسم له باب (الثلاجة، الفريزر، أدراج المطبخ وخزائنه،
//     درج الكومودينو، سلة الغسيل، خزانة التلفاز…) يفتح بابه أمامك فيظهر مفتوحًا في الأثاث نفسه،
//     ويقف لحظة يمد يده، ثم يغلقه. إن كان الباب مفتوحًا أصلًا (فتحه ستيفن) يتركه كما هو.
// =====================================================================
var NV_OPN = {}, NV_SECD = {}, NV_OPNMS = 1700;
// مفاتيح الباب التي تغطي قسمًا من حاوية (قد يكون بابين: درج داخل خزانة)
function nvSecDoors(ct, si) {
  si = si || 0; var ck = ct + ":" + si; if (NV_SECD[ck]) return NV_SECD[ck];
  var r = [];
  try {
    if (KT_UIS[ct] && typeof ktZones == "function") { var z = ktZones(ct)[si]; if (z && z.door) r.push(z.door); }
    else if (FUC[ct] && typeof fuScene == "function") { var q = (fuScene(FUC[ct]).secs || [])[si]; if (q) { if (q.door2) r.push(q.door2); if (q.door) r.push(q.door); } }
  } catch (er) { r = []; }
  return (NV_SECD[ck] = r);
}
// من يمد يده إلى هذا الأثاث الآن: أقرب فرد مستيقظ واقف عنده
function nvUseActor(fid) {
  var F = FUID[fid]; if (!F) return null;
  var b = BID[F.b] || BID.s4, x = b.x + F.x + F.w / 2, y = b.y + F.y + F.d / 2, f = F.f || 0, R = Math.max(F.w, F.d) / 2 + 12, best = null, bd = 1e9;
  NV_ORDER.forEach(function (k) {
    var S = NV[k]; if (!S || S.away || S._sim || !S.e || S.e.asleep || (S.e.floor || 0) != f) return;
    var d = Math.hypot(S.e.x - x, S.e.y - y); if (d < R && d < bd) { bd = d; best = S; }
  });
  return best ? { S: best, x: x, y: y } : null;
}
function nvUseSndK(k) { return /^(frO|frzO)$/.test(k) ? "fridge" : /hmp|Bin|chO/.test(k) ? "lid" : /(d|D|Dr|drw|vanD|Ea)/.test(k) && !/Door$/.test(k) ? "drawer" : "ward"; }
function nvUseRefresh(fid, keys) {
  try { if (fid) fuClearCache(fid); } catch (er) {}
  if (keys.some(function (k) { return k == "lvTVDL" || k == "lvTVDR"; })) FUS.lvTVD = FUS.lvTVDL || FUS.lvTVDR ? 1 : 0;
  fuIcoSoft();
}
// يفتح ما يغطي القسم قبل أن تمتد اليد إليه
function nvUseOpen(ct, si) {
  if (NV_SKIPPING || !ct || /^nv[A-Z_]/.test(ct) || /^nv_/.test(ct) || ct.indexOf("kb:") == 0 || ct.indexOf("i:") == 0) return;
  var K = nvSecDoors(ct, si); if (!K.length) return;
  var fid = nvCtFu(ct); if (!fid || !FUID[fid]) return;
  if (FU_UI && FU_UI.o && (FU_UI.o.ct == ct || FU_UI.o.id == fid)) return;   // ستيفن يقلّب فيه الآن
  var A = nvUseActor(fid); if (!A) return;
  var now = performance.now(), op = [];
  K.forEach(function (k) {
    if (FUS[k]) { if (NV_OPN[k]) { NV_OPN[k].t = now + NV_OPNMS; NV_OPN[k].g = absMin() + NV_OPNMS / 5000; } return; }
    FUS[k] = 1; if (k == "frO" || k == "frzO") FUS.frT = absMin();   // صفارة الثلاجة تعدّ من لحظة فتحها
    NV_OPN[k] = { t: now + NV_OPNMS, g: absMin() + NV_OPNMS / 5000, fid: fid, ct: ct, by: A.S.P.voice }; op.push(k);
  });
  if (!op.length) return;
  nvUseRefresh(fid, op);
  nvSnd(nvUseSndK(op[op.length - 1]), A.S.e);
  if (!A.S.e.path) { nvFaceXY(A.S.e, A.x, A.y); A.S.useT = now + 1100; A.S.useG = absMin() + 0.22; }
}
// يغلق ما فتحه حين ينتهي (ولا يغلق في وجه ستيفن إن كان يقلّب فيه)
function nvUseClose(force) {
  var now = performance.now(), byF = {};
  Object.keys(NV_OPN).forEach(function (k) {
    var o = NV_OPN[k]; if (!force && now < o.t && !(o.g && absMin() >= o.g)) return;
    if (!force && FU_UI && FU_UI.o && (FU_UI.o.ct == o.ct || FU_UI.o.id == o.fid)) { delete NV_OPN[k]; return; }   // صار بيد ستيفن: يبقى كما هو
    var S = NV[Object.keys(NV).filter(function (n) { return NV[n].P.voice == o.by; })[0]];
    if (FUS[k]) { FUS[k] = 0; (byF[o.fid] = byF[o.fid] || { keys: [], S: S }).keys.push(k); }
    delete NV_OPN[k];
  });
  Object.keys(byF).forEach(function (fid) { nvUseRefresh(fid, byF[fid].keys); if (!force && byF[fid].S) nvSnd(nvUseSndK(byF[fid].keys[0]) == "fridge" ? "fridge" : "click", byF[fid].S.e); });
}
var _nvTakeUse = nvTake;
nvTake = function (id) {
  try { if (!NV_SKIPPING) { var w = nvFind(id); if (w) nvUseOpen(w.k, w.s); } } catch (er) {}
  return _nvTakeUse.apply(this, arguments);
};
var _nvPutUse = nvPut;
nvPut = function (id, ct, si) {
  try { if (!NV_SKIPPING && ct) nvUseOpen(ct, si || 0); } catch (er) {}
  return _nvPutUse.apply(this, arguments);
};
// يقف لحظة عند الباب المفتوح (يمد يده) قبل أن يكمل مهمته
var _nvStepUse = nvStep;
nvStep = function (S) {
  if (S.useT && !NV_SKIPPING && !S._sim) { if (performance.now() < S.useT && !(S.useG && absMin() >= S.useG) && !S.e.path) return false; S.useT = 0; S.useG = 0; } // وقفة اليد: بالوقت الحقيقي أو بوقت اللعبة، أيهما أسبق
  return _nvStepUse.apply(this, arguments);
};
var _nvTickUse = nvTick;
nvTick = function (dt) { var r = _nvTickUse.apply(this, arguments); try { for (var k in NV_OPN) { nvUseClose(0); break; } } catch (er) {} return r; };
// الحفظ: لا يبقى باب مفتوحًا للأبد إن حُفظت اللعبة والباب بيد أحدهم
var _nvSaveObjUse = nvSaveObj;
nvSaveObj = function () { var o = _nvSaveObjUse.apply(this, arguments); try { o.opn = Object.keys(NV_OPN); } catch (er) {} return o; };
var _nvInitUse = nvInit;
nvInit = function () {
  NV_OPN = {};
  var r = _nvInitUse.apply(this, arguments);
  try {
    var sv = NV_SAVED; if (!sv) { var ls = localStorage.getItem("thornfield_npc"); if (ls) sv = JSON.parse(ls); }
    if (sv && sv.opn && sv.opn.length) sv.opn.forEach(function (k) { if (typeof k == "string" && FUS[k]) { FUS[k] = 0; if (k == "lvTVDL" || k == "lvTVDR") FUS.lvTVD = FUS.lvTVDL || FUS.lvTVDR ? 1 : 0; } });
  } catch (er) {}
  return r;
};

// =====================================================================
// 65) الجسد بلا ملابس فوقية: يظهر بالداخلية وحدها (أو ملفوفًا بالمنشفة بعد الدش) حافي القدمين،
//     بدل أن يعود الرسم إلى ملابسه الافتراضية وكأنه لم يخلع شيئًا
// =====================================================================
var NV_COVERK = /^(pajama|thobe|dress|pinafore|blouse|shirt|tee|vest|abaya|sweater|hoodie|cardigan|coat|jacket|blazer|isdal)$/;
function nvBareLook(S) {
  if (S.away || !nvHomeE(S.e)) return null;
  var W = nvWornL(S), top = false, bot = null, under = null;
  W.forEach(function (z) { var k = nvClKind(z); if (NV_COVERK.test(k)) top = true; else if (k == "pants" || k == "skirt" || k == "shorts") bot = z; else if (k == "under") under = z; });
  if (top) return null;
  var o = { bare: under ? "under" : "nude" };
  if (under) o.uc = nvCol(under, S.P.sx == "f" ? "#e8e2d8" : "#d8dce4");
  if (bot) o.bot = { k: /jeans/.test(bot) ? "jeans" : nvClKind(bot) == "skirt" ? "skirt" : "trousers", c: nvCol(bot, "#3a3c44") };
  if (S.towel) o.towel = S.towel;
  return o;
}
var _nvLookSyncUse = nvLookSync;
nvLookSync = function (S) {
  var Lk = typeof NPC_LOOK != "undefined" && NPC_LOOK[S.name], o = Lk ? nvBareLook(S) : null;
  if (!o) return _nvLookSyncUse.apply(this, arguments);
  if (!S.look0) S.look0 = JSON.parse(JSON.stringify(Lk.o || {}));
  if (Lk.hr && !S.hr0) S.hr0 = JSON.parse(JSON.stringify(Lk.hr));
  if (S.hr0 && S.hr0.st == "hijab") Lk.hr = { st: "bun", c: S.hr0.c || "black" };
  var sig = "bare|" + JSON.stringify(o) + "|" + (Lk.hr ? JSON.stringify(Lk.hr) : "");
  if (S.lookSig == sig) return; S.lookSig = sig;
  Lk.o = o; nvLookPurge(S.name);
};
var _npDressUse = npDress;
npDress = function (L, G, R, P) {
  var O = P && P.o; if (!O || !O.bare) return _npDressUse.apply(this, arguments);
  NPGID = 30; L.soft = L.soft || {};
  if (O.towel) {   // المنشفة: حول الخصر للرجل، ومن الصدر إلى الركبة للمرأة والبنت
    if (G.f) npUnder(L, G, R, O.towel);
    npBottom(L, G, R, { k: "skirt", c: O.towel, len: "knee" }, P);
    return;
  }
  if (O.bare == "under") npUnder(L, G, R, O.uc || (G.f ? "#e8e2d8" : "#d8dce4"));
  if (O.bot) npBottom(L, G, R, O.bot, P);
};

// =====================================================================
// 66) الحديث العائلي: في أغلب الأحاديث يتوقف المتحاوران عن المشي وينظر كل منهما إلى الآخر حتى ينتهيا،
//     وأحيانًا يكملان طريقهما وهما يتكلمان (ليس شرطًا). ومن يسمع ينظر إلى من يتكلم.
//     لا يتوقف من كانت مهمته عاجلة (الحمام، الألم، الحريق…)
// =====================================================================
function nvConvStops(S) {
  var C = NV_CONV; if (!C || C.who.indexOf(S) < 0 || S.e.seat || S.e.fuBed) return false;
  if (C.walk == null) C.walk = nvRoll("cvw|" + C.T.id + "|" + C.who.map(function (O) { return O.P.voice; }).join(",") + "|" + Math.floor(absMin())) < 0.3;
  if (C.walk) return false;
  if (C.g0 == null) C.g0 = absMin(); if (absMin() - C.g0 > 6) return false;   // حديث طال بوقت اللعبة (تسريع الوقت): يكملان وهما يمشيان
  var J = S.job; if (J && J.urgent) return false;
  return true;
}
var _nvStepConv = nvStep;
nvStep = function (S) {
  if (!NV_SKIPPING && !S._sim && nvConvStops(S)) {
    var J = S.job, st = J && J.s[J.i];
    if (st && st.k == "go") { if (S.e.path) { S.e.path = null; J.go = 0; S.e.act = "idle"; } return false; }
  }
  return _nvStepConv.apply(this, arguments);
};
var _nvConvStepUse = nvConvStep;
nvConvStep = function (rt) {
  var C = NV_CONV, n0 = C ? C.said : 0, i0 = C ? C.i : 0;
  var r = _nvConvStepUse.apply(this, arguments);
  try {
    if (C && NV_CONV === C && C.said > n0) {
      var q = C.T.t[C.i - 1], sp = q && C.X[q[0]];
      if (sp) C.who.forEach(function (O) { if (O !== sp && !O.e.seat && !O.e.fuBed && (!O.e.path || !C.walk)) nvFace(O.e, sp.e); });
    }
  } catch (er) {}
  return r;
};

// =====================================================================
// 67) القراءة والشاي في أيديهم: كريم بالجريدة، ليلى بمجلة البيت أو كتاب الطبخ، نادين برواياتها،
//     أمير بكتابه الجامعي. يأخذ الغرض من مكانه فتراه في يده، ويقرأ بصوت أحيانًا (نادين أكثر من غيرها،
//     وأمير بصمت دائمًا)، ثم يعيده إلى مكانه. والشاي في استكانة حقيقية من الصينية، تُغسل بعدها
// =====================================================================
var NV_READ = {
  karim: [["lv_news#1", "يقرأ الجريدة", "rd_news", 0.45]],
  layla: [["lv_magz#1", "تقرأ مجلة البيت والمطبخ", "rd_magz", 0.35], ["pr_bk_cook#1", "تقلّب كتاب الطبخ", "rd_cook", 0.3]],
  nadine: [["nd_bk1#1", "تقرأ «أليس في بلاد العجائب»", "rd_alice", 0.65], ["nd_bk2#1", "تقرأ «ساحر أوز العجيب»", "rd_oz", 0.65], ["nd_bk3#1", "تقرأ «بيتر بان»", "rd_pan", 0.65]],
  amir: [["am_book1#1", "يقرأ كتاب التفاضل والتكامل", null, 0], ["am_book2#1", "يقرأ كتاب الفيزياء العامة", null, 0], ["am_book3#1", "يقرأ كتاب الجبر الخطي", null, 0], ["am_book4#1", "يقرأ كتاب الإحصاء", null, 0]]
};
function nvReadFree(id) { var w = id && PKDEF[id] && !FUGONE[id] && nvFind(id); return !!(w && !/^nv/.test(w.k) && !nvHeldByPl(id)); }
function nvReadPick(S) { var L = (NV_READ[S.P.voice] || []).filter(function (q) { return nvReadFree(q[0]); }); return L.length ? L[Math.floor(nvRnd(S, "rdk") * L.length) % L.length] : null; }
// يأخذ ما سيقرؤه من مكانه
function nvReadGet() {
  return [
    nvWhen({ k: "go", to: function (S2, J) { var L = nvLocOf(J.rd[0]); return L ? nvItSpot(S2, L) : null; }, a: function (S2) { var J = S2.job; return J && J.rd ? "يأخذ " + nvDefIt(nvItNm(J.rd[0])) : "يأخذ ما يقرؤه"; } }, function (S2, J) { return !!(J.rd && nvReadFree(J.rd[0])); }),
    nvD(function (S2, J) {
      if (!J.rd || !nvReadFree(J.rd[0])) { J.rd = null; return true; }
      var L = nvLocOf(J.rd[0]); if (L && L.x != null) nvFaceXY(S2.e, L.x, L.y);
      if (nvFreeHands(S2) > 0 && L && nvPickAny(S2, J.rd[0], L)) J.rdH = J.rd[0]; else J.rd = null;
      return true; }, "يأخذه بيده")
  ];
}
// يعيده إلى مكانه بعد أن ينتهي
function nvReadBack() {
  return [
    nvWhen({ k: "go", to: function (S2, J) { var h = nvHome(J.rdH), f = h && nvCtFu(h[0]); return f ? "fu:" + f : null; }, a: function (S2) { var J = S2.job; return J && J.rdH ? "يعيد " + nvDefIt(nvItNm(J.rdH)) + " إلى " + itPl(nvItNm(J.rdH)) : "يعيده"; } }, function (S2, J) { return !!(J.rdH && nvHas(S2, J.rdH) && nvHome(J.rdH)); }),
    nvD(function (S2, J) { if (J.rdH && nvHas(S2, J.rdH)) nvStow(S2, J.rdH); J.rdH = null; return true; }, "يعيده إلى مكانه")
  ];
}
// لحظات القراءة: يقلب الصفحة، يرشف من الشاي، ويقرأ بصوت لمن حوله أحيانًا
function nvReadWho(S) {
  var o = NV_ORDER.map(function (k) { return NV[k]; }).filter(function (O) { return O && O !== S && !O.away && !O.e.asleep && nvClarity(S.e, O.e, 0) >= 0.45; });
  var p = player && !player.asleep && nvClarity(S.e, player, 0) >= 0.45;
  return { n: o.length + (p ? 1 : 0), o: o[0] ? o[0].name : (p ? NV_ST : "") };
}
function nvReadBeat(S, J) {
  if (J.gl && nvHas(S, J.gl)) { var s = fuSt(J.gl); s.tea = Math.max(0, (s.tea == null ? 1 : s.tea) - 0.25); S.b.thirst = nvC(S.b.thirst + 3); }
  if (!J.rdH || !nvHas(S, J.rdH) || !J.rd || !J.rd[2]) return;
  var W = nvReadWho(S), p = J.rd[3] * (W.n ? 1 : (S.P.voice == "nadine" ? 0.5 : 0.15));
  if (nvRnd(S, "rdA") >= p || !nvCan(S, "rdA", 3)) return;
  var t = nvLine2(S, J.rd[2], { o: W.o, tg: W.n ? "y_some" : "y_self" });
  if (t) nvSay(S, t, 0);
}
function nvReadLoop(m, lbl) {
  return nvD(function (S2, J) {
    var now = absMin(); if (J.r0 == null) { J.r0 = now; J.rn = now + 1.5 + nvRnd(S2, "rn") * 3; }
    if (now - J.r0 >= (typeof m == "function" ? m(S2, J) : m)) return true;
    if (now >= J.rn) { J.rn = now + 3 + nvRnd(S2, "rn2") * 5; if (!NV_SKIPPING && !S2._sim) nvReadBeat(S2, J); }
    return false;
  }, lbl);
}
// الشاي: استكانة نظيفة من الصينية على طاولة القهوة، يصب فيها من الإبريق ويمسكها
function nvTeaGlassFree() { return nvAllIn("lvTable", function (z) { return fuIK(z) == "tglass" && !(FUST[z] || {}).dirty && !(FUST[z] || {}).tea; })[0] || null; }
function nvTeaGet() {
  return [
    nvWhen(nvG("fu:lvTable", "يأخذ استكانة ويصب الشاي"), function (S2, J) { return !!(NV_TEA && absMin() - NV_TEA.t < 90 && nvTeaGlassFree() && nvFreeHands(S2) > 0); }),
    nvD(function (S2, J) {
      if (!(NV_TEA && absMin() - NV_TEA.t < 90) || nvFreeHands(S2) < 1) return true;
      var g = nvTeaGlassFree(); if (!g) return true;
      if (!nvTeaCup(S2)) return true;
      if (nvGrab(S2, g)) { J.gl = g; fuSt(g).tea = 1; FUICO2 = {}; nvMem(S2, "act", "صببتُ كأس شاي من الإبريق.", { s: 0.1 }); }
      return true; }, "يصب الشاي في الاستكانة")
  ];
}
function nvTeaBack() {
  return [
    nvWhen(nvG("ksink", "يأخذ الاستكانة إلى المغسلة"), function (S2, J) { return !!(J.gl && nvHas(S2, J.gl)); }),
    nvD(function (S2, J) { if (J.gl && nvHas(S2, J.gl)) { var s = fuSt(J.gl); s.tea = 0; s.dirty = 1; nvDrop(S2, J.gl, "ktSink", 1); } J.gl = null; return true; }, "يضعها في المغسلة")
  ];
}
// الجلوس في غرفة المعيشة: بجريدة أو مجلة أحيانًا، وبالشاي إن كان جاهزًا
nvJobSitLv = function (S, m) {
  var v = S.P.voice, rd = nvRnd(S, "rdp") < (v == "karim" ? 0.75 : v == "layla" ? 0.5 : 0) ? nvReadPick(S) : null;
  var J = nvJob("sitlv", rd ? rd[1] : "يجلس في غرفة المعيشة", nvLitIn(S, "living").concat(
    nvReadGet(), nvTeaGet(), [
      nvG("lvMid", "يجلس في غرفة المعيشة"),
      nvD(function (S2) { var s = ["lvSofaS", "lvSofaW"].filter(function (c) { return nvSeatFree(c, S2.e); })[0]; if (s) nvSit(S2.e, s); return true; }),
      nvReadLoop(m || 20, function (S2) { var J2 = S2.job || {}; var a = J2.rdH && nvHas(S2, J2.rdH) && J2.rd ? J2.rd[1] : "يجلس مع العائلة"; return J2.gl && nvHas(S2, J2.gl) ? a + " ويشرب الشاي" : a; }),
      nvD(function (S2) { nvStand(S2.e); S2.b.social = nvC(S2.b.social + 10); S2.b.stress = nvC(S2.b.stress - 4); return true; })
    ], nvReadBack(), nvTeaBack()));
  J.rd = rd; return J;
};
// القراءة في الغرفة: نادين على مكتبها، وأمير على مكتبه
function nvJobRead(S, m) {
  var rd = nvReadPick(S); if (!rd) return null;
  var rk = S.P.voice == "amir" ? "bro" : S.P.voice == "nadine" ? "nadine" : "living";
  var J = nvJob("read", rd[1], nvLitIn(S, rk).concat(nvReadGet(), [
    nvG(S.P.voice == "amir" || S.P.voice == "nadine" ? "desk" : "lvMid", rd[1]),
    nvD(function (S2) { if (S2.P.voice == "amir") { if (!nvSit(S2.e, "chairA")) nvFace(S2.e, { x: BID.s4.x + 84, y: S2.e.y }); } else if (S2.P.desk) nvSit(S2.e, S2.P.desk); return true; }),
    nvReadLoop(m || 18, function (S2) { var J2 = S2.job || {}; return J2.rdH && nvHas(S2, J2.rdH) && J2.rd ? J2.rd[1] : "يجلس"; }),
    nvD(function (S2, J2) { nvStand(S2.e); S2.b.stress = nvC(S2.b.stress - 6); S2.b.mood = nvC(S2.b.mood + 4); if (J2.rd) nvMem(S2, "act", (S2.P.sx == "f" ? "قرأتُ في " : "قرأتُ في ") + nvDefIt(nvItNm(J2.rd[0])) + ".", { s: 0.12 }); return true; })
  ], nvReadBack()));
  J.rd = rd; return J;
}
var _nvFreeRd = nvFree;
nvFree = function (S) {
  var v = S.P.voice;
  if ((v == "nadine" || v == "amir") && nvHomeE(S.e) && !S.away && nvRnd(S, "rdf") < (v == "nadine" ? 0.18 : 0.2)) { var J = nvJobRead(S, v == "amir" ? 25 : 15); if (J) return J; }
  return _nvFreeRd.apply(this, arguments);
};

// =====================================================================
// 68) انقطاع الكهرباء: يتفاعل من في البيت لحظة الانقطاع، وإن كان الظلام قد حلّ يقوم أحدهم
//     (ليلى، ثم كريم، ثم أمير؛ نادين تخاف ولا تذهب) يتلمس طريقه إلى درج الطوارئ في الفترينة،
//     فيفتحه أمامك ويأخذ شمعتين وعلبة الكبريت، يشعل عودًا ويضيء الشمعتين، يعيد الكبريت إلى الدرج،
//     ويضع شمعة على طاولة القهوة وأخرى على طاولة المطبخ. ومن يحمل شمعة مشتعلة يضيء ما حوله.
//     وحين تعود الكهرباء يقولها أحدهم، ثم بعد قليل يطفئ الشموع واحدة واحدة ويعيدها إلى الدرج.
// =====================================================================
var NV_DARK = { on: 0, t: 0, back: 0, offT: 0, fail: 0 };
function nvHouseDark() { try { return !fuPower() || (typeof elBOn == "function" && elBOn("s4") < 0.5); } catch (er) { return false; } }
function nvCandOK(id) { return !!(PKDEF[id] && !FUGONE[id] && (hmAmt(id) || 0) > 4); }
function nvCandFree() { return (LV2.cand || []).filter(function (id) { var w = nvFind(id); return nvCandOK(id) && !(FUST[id] || {}).lit && !nvHeldByPl(id) && w && !/^nv/.test(w.k); }); }
function nvMatchId() { return (LV2.match || []).filter(function (id) { var w = nvFind(id); return PKDEF[id] && !FUGONE[id] && (hmAmt(id) || 0) > 0 && !nvHeldByPl(id) && w && !/^nv/.test(w.k); })[0] || null; }
function nvCandLit() { return typeof lvLitCandles == "function" ? lvLitCandles() : []; }
function nvVitFu() { return nvCtFu("lvVit"); }
function nvFamAwake() { return NV_ORDER.map(function (k) { return NV[k]; }).filter(function (S) { return S && !S.away && !S._sim && !S.e.asleep && nvHomeE(S.e); }); }
// الشمعة في يد أحدهم لا «تنطفئ لأنها في مكان مغلق»
if (typeof lvCandleOK == "function") { var _lvCandleOKNV = lvCandleOK; lvCandleOK = function (id) { var w = hmWhere(id); if (/^nv/.test(w || "")) return true; return _lvCandleOKNV.apply(this, arguments); }; }
// ومن يحملها مشتعلة يضيء ما حوله
var _INDOOR_NV = INDOOR_LIGHTS;
INDOOR_LIGHTS = function () {
  var out = _INDOOR_NV ? _INDOOR_NV() : [];
  try {
    NV_ORDER.forEach(function (k) {
      var S = NV[k]; if (!S || S.away) return;
      nvCarry(S).forEach(function (z) {
        if (!z || fuIK(z) != "candle" || !(FUST[z] || {}).lit) return;
        var e = S.e, pb = bAt(e.x, e.y); if (pb && (!inView(pb) || shownFloor(pb, mode()) != (e.floor || 0))) return;
        var fl = 0.92 + Math.sin(performance.now() / 90 + z.length) * 0.05 + Math.random() * 0.03;
        out.push({ x: e.x + 1.2, y: e.y - 2.5, r: 20, lv: 0.75 * fl, col: "255,190,110", fire: 1, clip: pb ? [pb.x, pb.y - 14, pb.w * CS, pb.h * CS + 14] : [e.x - 30, e.y - 30, 60, 60] });
      });
    });
  } catch (er) {}
  return out;
};
function nvStrike(S, mb) { if (!mb || !hmUse(mb, 1)) return false; nvSnd("click", S.e); return true; }
// يذهب إلى درج الطوارئ ويشعل الشموع ويوزعها
function nvJobCandles(S) {
  var vf = nvVitFu(); if (!vf) return null;
  return nvJob("candles", "يتلمس طريقه إلى الشموع في الظلام", [
    nvG("fu:" + vf, "يتلمس طريقه إلى الفترينة في الظلام"),
    nvD(function (S2, J) {
      var mb = nvMatchId(), cs = nvCandFree().slice(0, 2);
      if (!cs.length || !mb) {
        nvSay(S2, nvLine2(S2, "dark_noCand", { tg: !cs.length ? "y_cand" : "y_match" }), 1);
        if (!cs.length) nvWantBuy(S2, "lv_candle", "شموع"); else nvWantBuy(S2, "lv_match", "كبريت");
        NV_DARK.fail = absMin(); return "end";
      }
      nvGrab(S2, mb); cs.forEach(function (z) { if (nvGrab(S2, z)) (J.cs = J.cs || []).push(z); }); J.mb = mb;
      return true; }, "يفتح درج الطوارئ ويأخذ الشموع والكبريت"),
    nvW(0.25, "يُخرج عود كبريت"),
    nvD(function (S2, J) {
      if (!nvStrike(S2, J.mb)) { nvSay(S2, nvLine2(S2, "dark_noCand", { tg: "y_match" }), 1); return "end"; }
      (J.cs || []).forEach(function (z) { var s = fuSt(z); s.lit = 1; s.used = 1; s.lt = absMin(); s.nvLit = S2.name; });
      FUICO2 = {}; NV_DARK.by = S2.name;
      if (nvHas(S2, J.mb)) nvDrop(S2, J.mb, "lvVit", 2);
      nvMem(S2, "act", "أشعلتُ " + ((J.cs || []).length > 1 ? "شمعتين" : "شمعة") + " حين انقطعت الكهرباء.", { s: 0.3 });
      return true; }, "يشعل الشموع ويعيد الكبريت إلى الدرج"),
    nvG("fu:lvTable", "يضع شمعة على طاولة القهوة"),
    nvD(function (S2, J) { var z = (J.cs || [])[0]; if (z && nvHas(S2, z)) nvDrop(S2, z, "lvTable", 0); return true; }, "يضع شمعة على طاولة القهوة"),
    nvWhen(nvG("fu:ktTable", "يضع شمعة على طاولة المطبخ"), function (S2, J) { var z = (J.cs || [])[1]; return !!(z && nvHas(S2, z) && FUC.ktTable); }),
    nvWhen(nvD(function (S2, J) { var z = (J.cs || [])[1]; if (z && nvHas(S2, z)) nvDrop(S2, z, "ktTable", 0); nvSay(S2, nvLine2(S2, "dark_lit"), 0); return true; }, "يضع شمعة على طاولة المطبخ"), function (S2, J) { return !!((J.cs || [])[1] && FUC.ktTable); })
  ], { sticky: 1, urgent: 1 });
}
// عادت الكهرباء: يطفئ الشموع ويعيدها إلى الدرج
function nvJobCandlesOff(S) {
  var vf = nvVitFu(); if (!vf) return null;
  var L = nvCandLit().filter(function (id) { var Lc = nvLocOf(id); return Lc && (Lc.k == "fl" || (Lc.k == "ct" && Lc.fid)); });
  if (!L.length) return null;
  var st = [];
  L.forEach(function (id) {
    st.push({ k: "go", to: function (S2) { var Lc = nvLocOf(id); return Lc && (FUST[id] || {}).lit ? nvItSpot(S2, Lc) : null; }, a: "يطفئ الشمعة", when: function (S2) { var Lc = nvLocOf(id); return !!(Lc && (Lc.k == "fl" || (Lc.k == "ct" && Lc.fid)) && (FUST[id] || {}).lit); } });
    st.push(nvD(function (S2, J) {
      var s = fuSt(id), Lc = nvLocOf(id); if (!s.lit || !Lc || !(Lc.k == "fl" || Lc.k == "ct")) return true; s.lit = 0; FUICO2 = {}; nvSnd("cloth", S2.e);
      if (nvFreeHands(S2) > 0) { if (nvHas(S2, id) || nvPickAny(S2, id, Lc)) (J.got = J.got || []).push(id); }
      return true; }, "ينفخ على الشمعة"));
  });
  st.push(nvG("fu:" + vf, "يعيد الشموع إلى درج الطوارئ"));
  st.push(nvD(function (S2, J) { (J.got || []).forEach(function (z) { if (nvHas(S2, z)) nvDrop(S2, z, "lvVit", 2); }); nvMem(S2, "act", "أطفأتُ الشموع بعد عودة الكهرباء وأعدتُها إلى الدرج.", { s: 0.15 }); return true; }, "يعيد الشموع إلى الدرج"));
  return nvJob("candlesOff", "يطفئ الشموع", st);
}
function nvDarkPick() {
  var A = nvFamAwake().filter(function (S) { return !nvInRoom(S.e, "gbath") && !(S.job && (S.job.pray || S.job.id == "candles")) && S.P.voice != "nadine"; });
  var ord = { layla: 0, karim: 1, amir: 2 };
  A.sort(function (a, b) { return (a.P.voice in ord ? ord[a.P.voice] : 9) - (b.P.voice in ord ? ord[b.P.voice] : 9); });
  return A[0] || null;
}
function nvDarkTick() {
  var now = absMin(), dark = nvHouseDark(), night = nightAmt() > 0.32;
  if (dark && !NV_DARK.on) {   // لحظة الانقطاع
    NV_DARK.on = 1; NV_DARK.t = now; NV_DARK.back = 0; NV_DARK.fail = 0;
    var pk = night && nvCandFree().length ? nvDarkPick() : null;
    nvFamAwake().forEach(function (S, i) { nvMem(S, "event", "انقطعت الكهرباء عند " + nvHM(now) + ".", { s: 0.4 }); if (i > 2 || S === pk) return; nvLater(400 + i * 1300, function () { if (nvHouseDark() && !S.e.asleep) nvSay(S, nvLine2(S, "dark_start", { tg: night ? "y_night" : "y_day" }), i == 0 ? 1 : 0); }); });
  }
  if (!dark && NV_DARK.on) {   // عادت
    NV_DARK.on = 0; NV_DARK.back = now; NV_DARK.offT = now + 3 + Math.floor(nvRoll("dkb" + now) * 6);
    var A = nvFamAwake(); if (A[0]) nvLater(600, function () { nvSay(A[0], nvLine2(A[0], "dark_back"), 1); });
    if (A[1] && nvRoll("dkb2" + now) < 0.6) nvLater(2200, function () { nvSay(A[1], nvLine2(A[1], "dark_backR"), 0); });
  }
  // الظلام حلّ والبيت بلا ضوء: أحدهم يحضر الشموع (مرة، وإن فشل لا يعيد قبل ساعة)
  if (dark && night && !nvCandLit().length && !(NV_DARK.fail && now - NV_DARK.fail < 60) && now - NV_DARK.t >= 0.6) {
    var busy = NV_ORDER.some(function (k) { var O = NV[k]; return O && O.job && O.job.id == "candles" || (O && (O.next || []).some(function (J) { return J && J.id == "candles"; })); });
    if (!busy) { var S = nvDarkPick(); if (S) { var J = nvJobCandles(S); if (J) { nvSay(S, nvLine2(S, "dark_go"), 0); nvPreempt(S, J); } } }
  }
  // عادت الكهرباء منذ دقائق والشموع ما زالت مشتعلة: يطفئها أحدهم
  if (!dark && NV_DARK.offT && now >= NV_DARK.offT && nvCandLit().length) {
    var busy2 = NV_ORDER.some(function (k) { var O = NV[k]; return O && O.job && O.job.id == "candlesOff"; });
    if (!busy2) { var by = NV[NV_DARK.by] && !NV[NV_DARK.by].away && !NV[NV_DARK.by].e.asleep ? NV[NV_DARK.by] : nvDarkPick(); if (by) { var J2 = nvJobCandlesOff(by); if (J2) nvQueue(by, J2); } }
    NV_DARK.offT = now + 30;
  }
  if (!dark && NV_DARK.offT && !nvCandLit().length) NV_DARK.offT = 0;
}
var _nvTickDark = nvTick;
nvTick = function (dt) { var r = _nvTickDark.apply(this, arguments); try { var t = absMin(); if (!NV_SKIPPING && (NV_DARK.lt == null || t - NV_DARK.lt >= 0.25 || t < NV_DARK.lt)) { NV_DARK.lt = t; nvDarkTick(); } } catch (er) {} return r; };
var _nvInitDark = nvInit;
nvInit = function () { NV_DARK = { on: nvHouseDark() ? 1 : 0, t: absMin(), back: 0, offT: 0, fail: 0 }; return _nvInitDark.apply(this, arguments); };
// القراءة في العتمة: يمسك الكتاب ولا يقرأ منه حتى يأتي ضوء (شمعة قريبة أو عودة الكهرباء)
function nvDarkAt(S) {
  if (!nvHouseDark() || nightAmt() <= 0.32) return false; var e = S.e;
  return !nvCandLit().some(function (id) { var L = nvLocOf(id); if (!L) return false; if (L.k == "nv") return nvHas(S, id); if (L.k == "pl") return Math.hypot(player.x - e.x, player.y - e.y) < 30; return L.x != null && (L.f || 0) == (e.floor || 0) && Math.hypot(L.x - e.x, L.y - e.y) < 34; });
}
if (typeof nvReadBeat == "function") { var _nvReadBeatDk = nvReadBeat; nvReadBeat = function (S, J) { if (nvDarkAt(S)) { if (nvCan(S, "rdDk", 6)) nvSay(S, nvLine2(S, "dark_read"), 0); return; } return _nvReadBeatDk.apply(this, arguments); }; }

// =====================================================================
// 69) الورق على الثلاجة: من أين يأتي ويُرى في اليد
//     قائمة المشتريات الجديدة: ورقة تُنزع أمامك من دفتر مصروف ليلى (في درج كومدينتها، ينفتح الدرج وتراه)،
//     وأمير يأخذ ورقة A4 حقيقية من رزمة الدرج الثالث. يحمل الورقة بيد، ويأخذ قلم الرصاص من فوق الثلاجة
//     باليد الأخرى، يلصقها بالشريط ويكتب، ثم يعيد القلم مكانه.
//     نادين ترسم رسمة تُعرف (زهرة، بيت، قطة…) بأقلامها الملونة واحدًا بعد آخر، وتنزع الورقة من دفترها
//     المدرسي إن أرادت لصقها، وتحملها إلى الثلاجة. وأمير ونادين يكتبان أحيانًا ملاحظة ويلصقانها.
// =====================================================================
var NV_PEN_FR = "kt_pencil#1";
function nvTear(S, nb) {
  var ns = PKDEF[nb] && !FUGONE[nb] && nvFind(nb) && !nvHeldByPl(nb) ? fuSt(nb) : null;
  if (!ns || (ns.torn || 0) >= 10 || nvFreeHands(S) < 1) return null;
  var id = fuDynNew("sheet"); if (!nvPut(id, NV_CTK[S.P.voice].c, 0)) return null;
  ns.torn = (ns.torn || 0) + 1; fuSt(id).nvFrom = fuItName(nb); nvSnd("paper", S.e); return id;
}
function nvSheetDrs() { return (SHEETS || []).filter(function (id) { var w = nvFind(id); return w && w.k == "drs3" && !FUGONE[id] && !(FUST[id] || {}).pg; })[0] || null; }
function nvGrabFrom(S, id) { if (!id || nvHas(S, id)) return !!id; if (nvFreeHands(S) < 1 || nvHeldByPl(id) || !nvFind(id)) return false; return nvGrab(S, id); }
// القلم من فوق الثلاجة باليد
var _nvPencilP = nvPencil;
nvPencil = function (S) { if (nvHas(S, NV_PEN_FR) && (fuSt(NV_PEN_FR).len || 13.5) > 3) return NV_PEN_FR; return _nvPencilP.apply(this, arguments); };
// الورقة التي في يده تُلصق بدل ورقة تُصنع من لا شيء
var _nvListNewP = nvListNew;
nvListNew = function (S) {
  var id = S.nvSh; if (!id || !nvHas(S, id)) return _nvListNewP.apply(this, arguments);
  var tape = nvItem("kt_atape"); if (!tape || (hmAmt(tape) || 0) < 0.05) { nvWantBuy(S, "kt_atape", "شريط لاصق"); return null; }
  var st = fuSt(id); st.nvL = [];
  var c = frClamp(1, 25 + (nvRoll("lu" + id) - 0.5) * 4, 62 + (nvRoll("lv" + id) - 0.5) * 6);
  st.fN = [Math.round(c[0] * 10) / 10, Math.round(c[1] * 10) / 10, "t", ""];
  hmUse(tape, 0.05); var sl = nvCarry(S), i = sl.indexOf(id); if (i >= 0) sl[i] = null;
  FUC.frNote.s[1].slots.push(id); FUICO2 = {}; fuClearCache("ktFridge"); S.nvSh = null;
  nvMem(S, "act", "لصقتُ على باب الثلاجة ورقة من " + (st.nvFrom || "الدرج") + " لقائمة المشتريات.", { s: 0.2 });
  return id;
};
function nvPencilBack(S) { if (nvHas(S, NV_PEN_FR)) { if (!nvDrop(S, NV_PEN_FR, "fridge", 5)) nvStow(S, NV_PEN_FR); } }
nvJobNote = function (S) {
  var st = [], need = !nvListId(), src = null;
  if (need) {
    if (S.P.voice == "amir") { var df = nvCtFu("drs3"); if (df && nvSheetDrs()) src = { fid: df, k: "drs" }; }
    if (!src) { var nb = S.P.voice == "nadine" && (fuSt("nd_nb_sch#1").torn || 0) < 10 ? "nd_nb_sch#1" : "pr_exp#1", L = nvLocOf(nb); if (L && L.k == "ct" && L.fid) src = { fid: L.fid, k: "nb", nb: nb, ct: L.ct, si: L.si }; }
  }
  if (src) {
    var rk = nvFuRoom(src.fid);
    st = st.concat(rk ? nvLitIn(S, rk) : []);
    st.push(nvG("fu:" + src.fid, src.k == "drs" ? "يأخذ ورقة من الدرج الثالث" : "يذهب لينزع ورقة من " + (src.nb == "pr_exp#1" ? "دفتر المصروف" : "دفتر المدرسة")));
    st.push(nvD(function (S2, J) {
      if (src.k == "drs") { var sh = nvSheetDrs(); if (sh && nvGrabFrom(S2, sh)) S2.nvSh = sh; }
      else { if (typeof nvUseOpen == "function") nvUseOpen(src.ct, src.si); var t = nvTear(S2, src.nb); if (t) S2.nvSh = t; }
      return true; }, src.k == "drs" ? "يأخذ ورقة بيضاء" : "ينزع ورقة من الدفتر"));
    if (rk) st = st.concat(nvLitOut(S, rk));
  }
  return nvJob("note", "يكتب على قائمة المشتريات", st.concat(nvLitIn(S, "kitchen"), [
    nvG("fridge", "يكتب على قائمة المشتريات"),
    nvD(function (S2, J) { var p = nvFind(NV_PEN_FR); if (p && p.k == "fridge") nvGrabFrom(S2, NV_PEN_FR); return true; }, "يأخذ قلم الرصاص من فوق الثلاجة"),
    nvD(function (S2) { var n = nvListWrite(S2); if (!n && S2.cantWrite && !S2.day.noPen) { S2.day.noPen = 1; nvSay(S2, nvLine2(S2, "noPencil"), 0); var Ly = NV["ليلى نجيم"]; if (Ly && Ly !== S2) (S2.want || []).forEach(function (k) { nvWantBuy(Ly, k); }); } return true; }, "يكتب بقلم الرصاص"),
    nvW(1, "يكتب بقلم الرصاص"),
    nvD(function (S2) { nvPencilBack(S2); if (S2.nvSh && nvHas(S2, S2.nvSh)) { nvStow(S2, S2.nvSh); } S2.nvSh = null; return true; }, "يعيد القلم فوق الثلاجة")
  ]), { end: function (S2) { try { nvPencilBack(S2); } catch (er) {} } });
};

// ---- رسمة نادين: شكل يُعرف لكل موضوع، بخطوط شمعية مرتجفة قليلًا ----
function nvCrayon(g, r, col, w, pts) { g.strokeStyle = col; g.lineWidth = w; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); pts.forEach(function (p, i) { var x = p[0] + (r() - 0.5) * 1.6, y = p[1] + (r() - 0.5) * 1.6; if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.stroke(); }
function nvBlob(g, r, col, x, y, rx, ry) { g.fillStyle = col; for (var k = 0; k < 3; k++) { g.beginPath(); g.ellipse(x + (r() - 0.5) * 1.5, y + (r() - 0.5) * 1.5, rx * (0.9 + r() * 0.15), ry * (0.9 + r() * 0.15), 0, 0, 6.3); g.globalAlpha = 0.45; g.fill(); } g.globalAlpha = 1; }
function nvCircPts(x, y, rx, ry, n) { var a = []; for (var i = 0; i <= n; i++) a.push([x + Math.cos(i / n * 6.283) * rx, y + Math.sin(i / n * 6.283) * ry]); return a; }
function nvStick(g, r, col, x, y, s) { nvCrayon(g, r, col, 2, nvCircPts(x, y - 16 * s, 6 * s, 6 * s, 10)); nvCrayon(g, r, col, 2, [[x, y - 10 * s], [x, y + 8 * s]]); nvCrayon(g, r, col, 2, [[x - 8 * s, y - 4 * s], [x, y - 6 * s], [x + 8 * s, y - 4 * s]]); nvCrayon(g, r, col, 2, [[x - 6 * s, y + 20 * s], [x, y + 8 * s], [x + 6 * s, y + 20 * s]]); }
function nvDrawPic(g, what, r) {
  var W = FUPW, H = FUPH;
  if (/زهرة/.test(what)) { nvCrayon(g, r, "#3ab85a", 3, [[75, 190], [74, 150], [76, 110]]); nvBlob(g, r, "#3ab85a", 62, 155, 12, 5); nvBlob(g, r, "#3ab85a", 88, 140, 12, 5); for (var i = 0; i < 6; i++) nvBlob(g, r, "#f06aa0", 76 + Math.cos(i * 1.047) * 18, 88 + Math.sin(i * 1.047) * 18, 13, 13); nvBlob(g, r, "#f0c830", 76, 88, 9, 9); nvCrayon(g, r, "#3ab85a", 2, [[8, 192], [W - 8, 194]]); }
  else if (/بيت/.test(what)) { nvCrayon(g, r, "#c8443a", 2.5, [[18, 120], [70, 70], [122, 120]]); nvCrayon(g, r, "#8a5a3a", 2.5, [[26, 120], [26, 178], [114, 178], [114, 120], [26, 120]]); nvBlob(g, r, "#8a5a3a", 70, 160, 9, 16); nvCrayon(g, r, "#4aa8e8", 2, [[38, 132], [56, 132], [56, 148], [38, 148], [38, 132]]); nvCrayon(g, r, "#f08a2a", 2.5, [[30, 196], [92, 196], [92, 182], [30, 182], [30, 196]]); nvCrayon(g, r, "#3a3a44", 2, nvCircPts(42, 200, 5, 5, 8)); nvCrayon(g, r, "#3a3a44", 2, nvCircPts(80, 200, 5, 5, 8)); nvBlob(g, r, "#f0c830", 128, 34, 12, 12); }
  else if (/قطة/.test(what)) { nvBlob(g, r, "#9a9aa8", 72, 34, 46, 14); nvBlob(g, r, "#9a9aa8", 46, 30, 22, 12); for (var j = 0; j < 14; j++) { var x = 12 + r() * 126, y = 52 + r() * 100; nvCrayon(g, r, "#4aa8e8", 1.5, [[x, y], [x - 3, y + 9]]); } nvBlob(g, r, "#f08a2a", 76, 168, 24, 16); nvBlob(g, r, "#f08a2a", 76, 136, 15, 14); nvCrayon(g, r, "#f08a2a", 2.5, [[64, 128], [62, 114], [72, 124]]); nvCrayon(g, r, "#f08a2a", 2.5, [[80, 124], [90, 114], [88, 128]]); nvCrayon(g, r, "#f08a2a", 3, [[100, 172], [118, 160], [116, 144]]); g.fillStyle = "#3a3a44"; g.fillRect(70, 133, 2, 2); g.fillRect(81, 133, 2, 2); }
  else if (/شمس/.test(what)) { nvBlob(g, r, "#f0c830", 75, 56, 24, 24); for (var a = 0; a < 10; a++) nvCrayon(g, r, "#f08a2a", 2, [[75 + Math.cos(a * 0.628) * 29, 56 + Math.sin(a * 0.628) * 29], [75 + Math.cos(a * 0.628) * 38, 56 + Math.sin(a * 0.628) * 38]]); g.fillStyle = "#3a3a44"; g.fillRect(67, 50, 3, 3); g.fillRect(80, 50, 3, 3); nvCrayon(g, r, "#3a3a44", 1.6, [[66, 62], [75, 68], [84, 62]]); var bp = []; for (var u = 0; u <= 12; u++) bp.push([14 + u * 10, 150 - Math.sin(u / 12 * 3.1416) * 30]); nvCrayon(g, r, "#8a5a3a", 3, bp); nvCrayon(g, r, "#8a5a3a", 3, [[14, 150], [136, 150]]); [40, 75, 110].forEach(function (x) { nvCrayon(g, r, "#8a5a3a", 2.5, [[x, 150], [x, 176]]); }); nvCrayon(g, r, "#4aa8e8", 3, [[6, 182], [40, 178], [80, 184], [144, 180]]); }
  else if (/فراشة/.test(what)) { nvBlob(g, r, "#9a5ad8", 52, 90, 22, 26); nvBlob(g, r, "#9a5ad8", 98, 90, 22, 26); nvBlob(g, r, "#c08ae8", 56, 130, 16, 18); nvBlob(g, r, "#c08ae8", 94, 130, 16, 18); nvBlob(g, r, "#f0c830", 52, 90, 7, 7); nvBlob(g, r, "#f0c830", 98, 90, 7, 7); nvCrayon(g, r, "#3a3a44", 4, [[75, 74], [75, 146]]); nvCrayon(g, r, "#3a3a44", 1.5, [[75, 74], [66, 56]]); nvCrayon(g, r, "#3a3a44", 1.5, [[75, 74], [84, 56]]); nvCrayon(g, r, "#3ab85a", 2, [[8, 196], [W - 8, 192]]); }
  else { nvCrayon(g, r, "#8a5a3a", 3, [[20, 150], [130, 150]]); nvCrayon(g, r, "#8a5a3a", 2.5, [[30, 150], [30, 180]]); nvCrayon(g, r, "#8a5a3a", 2.5, [[120, 150], [120, 180]]); nvStick(g, r, "#4a6ab8", 30, 118, 1.15); nvStick(g, r, "#e84a7a", 58, 120, 1.05); nvStick(g, r, "#3ab85a", 88, 124, 0.85); nvStick(g, r, "#f08a2a", 114, 128, 0.7); nvBlob(g, r, "#c8443a", 75, 146, 10, 4); }
  g.fillStyle = "#3a3a44"; g.font = "11px 'Geeza Pro','Arial',sans-serif"; g.textAlign = "right"; g.direction = "rtl"; g.fillText("نادين", W - 10, H - 10);
}
function nvPaintDraw(id, what) {
  var pc = mk(FUPW, FUPH), g = pc.getContext("2d"), r = mul(hs(id) + 7); nvDrawPic(g, what, r);
  var st = fuSt(id); st.pg = { 0: [pc.toDataURL(), mk(FUPW, FUPH).toDataURL()] }; st.nvDraw = what; st.nvBy = "nadine"; FUICO2 = {};
}
// ملاحظة مكتوبة بخط اليد: سطور من اليمين، مائلة قليلًا
function nvPaintNote(id, txt, col, by, heart) {
  var pc = mk(FUPW, FUPH), ink = mk(FUPW, FUPH), g = ink.getContext("2d"), r = mul(hs(id) + 3);
  g.direction = "rtl"; g.textAlign = "right"; g.fillStyle = col; g.font = (by == "nadine" ? "15px" : "13px") + " 'Geeza Pro','Noto Naskh Arabic','Arial',sans-serif";
  var words = String(txt).split(" "), lines = [], cur = "";
  words.forEach(function (w) { var t = cur ? cur + " " + w : w; if (g.measureText(t).width > FUPW - 28 && cur) { lines.push(cur); cur = w; } else cur = t; }); if (cur) lines.push(cur);
  lines.slice(0, 8).forEach(function (L, i) { g.save(); g.translate(FUPW - 12 - r() * 3, 36 + i * 20); g.rotate((r() - 0.5) * 0.05); g.fillText(L, 0, 0); g.restore(); });
  g.font = "12px 'Geeza Pro','Arial',sans-serif"; g.fillText("— " + { amir: "أمير", nadine: "نادين" }[by], FUPW - 14, FUPH - 14);
  if (heart) { var hx = 30, hy = FUPH - 30; g.fillStyle = "#e84a7a"; g.beginPath(); g.arc(hx - 5, hy, 6, 0, 6.3); g.arc(hx + 5, hy, 6, 0, 6.3); g.moveTo(hx - 11, hy + 2); g.lineTo(hx, hy + 14); g.lineTo(hx + 11, hy + 2); g.fill(); }
  var st = fuSt(id); st.pg = { 0: [pc.toDataURL(), ink.toDataURL()] }; st.nvPost = txt; st.nvBy = by; FUICO2 = {};
}
function nvFrOf(by) { var r = []; [0, 1].forEach(function (d) { frNoteIds(d).forEach(function (z) { if ((FUST[z] || {}).nvBy == by || (by == "nadine" && z == "kt_ndraw#1")) r.push(z); }); }); return r; }
// يلصق ما في يده على الباب (ملصق نادين من علبتها، أو شريط فوق الثلاجة)
function nvStickFr(S, id, d, stk) {
  if (!id || !nvHas(S, id)) return false;
  var kind = "t", sk = "";
  if (stk) { var it = nvItem(stk), ss = it ? fuSt(it) : null; if (ss && (ss.n == null || ss.n > 0)) { if (ss.n == null) ss.n = 24; ss.n--; kind = "s"; sk = stk; } }
  if (kind == "t") { var tp = nvItem("kt_atape"); if (!tp || (hmAmt(tp) || 0) < 0.05) { nvWantBuy(S, "kt_atape", "شريط لاصق"); return false; } hmUse(tp, 0.05); }
  var c = frClamp(d, 10 + nvRoll("pu" + id) * 30, (d ? 50 + nvRoll("pv" + id) * 40 : 34 + nvRoll("pv" + id) * 6)), st = fuSt(id);
  st.fN = [Math.round(c[0] * 10) / 10, Math.round(c[1] * 10) / 10, kind, sk]; st.nvT = Math.round(absMin());
  var sl = nvCarry(S), i = sl.indexOf(id); if (i >= 0) sl[i] = null;
  FUC.frNote.s[d].slots.push(id); FUICO2 = {}; fuClearCache("ktFridge"); nvSnd("paper", S.e);
  (NV_FRK[S.P.voice] = NV_FRK[S.P.voice] || {})[id] = 1;
  return true;
}
// إن كثرت أوراقه على الباب ينزع أقدمها ويأخذها بيده
function nvFrOldest(S, max) {
  var mine = nvFrOf(S.P.voice); if (mine.length < max || nvFreeHands(S) < 1) return null;
  mine.sort(function (a, b) { return ((FUST[a] || {}).nvT || 0) - ((FUST[b] || {}).nvT || 0); });
  var id = mine[0], d = FUC.frNote.s[0].slots.indexOf(id) >= 0 ? 0 : 1;
  FUC.frNote.s[d].slots = FUC.frNote.s[d].slots.filter(function (z) { return z != id; }); delete fuSt(id).fN; delete FR_DEF[id];
  if (!nvPut(id, NV_CTK[S.P.voice].c, 0)) { FUC.frNote.s[d].slots.push(id); return null; }
  FUICO2 = {}; fuClearCache("ktFridge"); nvSnd("paper", S.e); return id;
}
var NV_PENN = { nd_pen_pk: "الوردي", nd_pen_pu: "البنفسجي", nd_pen_gr: "الأخضر", nd_pen_or: "البرتقالي", nd_pen_bl: "الأزرق", nd_pen_ye: "الأصفر" };
var NV_PENC = { nd_pen_pk: "#f06aa0", nd_pen_pu: "#9a5ad8", nd_pen_gr: "#3ab85a", nd_pen_or: "#f08a2a", nd_pen_bl: "#4aa8e8", nd_pen_ye: "#f0c830" };
nvJobDraw = function (S, m, fridge) {
  m = m || 20;
  return nvJob("draw", "ترسم", nvLitIn(S, "nadine").concat([
    nvG("desk", "تجلس إلى مكتبها"),
    nvD(function (S2, J) {
      nvSit(S2.e, S2.P.desk);
      J.pens = nvAllIn("ndDesk", function (z) { return fuIK(z) == "pen" && /nd_pen/.test(z) && ((FUST[z] || {}).ink == null || FUST[z].ink > 0); });
      if (!J.pens.length) { nvWantBuy(S2, "nd_pens", "أقلام تلوين"); nvSay(S2, nvLine2(S2, "noPens"), 0); return "end"; }
      J.what = nvPick(NV_DRAWS, "dr" + S2.day.d + (S2.day.drn || 0)); J.used = [];
      if (fridge) J.sh = nvTear(S2, "nd_nb_sch#1");
      if (!J.sh) { var nb = "nd_nb_sch#1"; if (nvGrabFrom(S2, nb)) J.nb = nb; }
      J.pi = 0; J.pen = J.pens[0]; if (!nvGrabFrom(S2, J.pen)) J.pen = null; else J.used.push(J.pen);
      return true; }, function (S2) { return "تنزع ورقة وتمسك قلمًا ملونًا"; }),
    nvD(function (S2, J) {   // ترسم، وتبدّل اللون كل بضع دقائق: تعيد القلم وتأخذ غيره
      var now = absMin(); if (J.r0 == null) { J.r0 = now; J.sw = now + 2 + nvRnd(S2, "sw") * 3; }
      if (now - J.r0 >= m) return true;
      if (now >= J.sw && J.pens.length > 1) { J.sw = now + 2 + nvRnd(S2, "sw2") * 4; if (J.pen && nvHas(S2, J.pen)) nvDrop(S2, J.pen, "ndDesk", 0); J.pi = (J.pi + 1) % J.pens.length; J.pen = J.pens[J.pi]; if (!nvGrabFrom(S2, J.pen)) J.pen = null; else if (J.used.indexOf(J.pen) < 0) J.used.push(J.pen); }
      return false; }, function (S2) { var J = S2.job; return "ترسم " + (J && J.what ? J.what : "") + (J && J.pen && NV_PENN[PKDEF[J.pen].item] ? " باللون " + NV_PENN[PKDEF[J.pen].item] : ""); }),
    nvD(function (S2, J) {
      (J.used.length ? J.used : J.pens.slice(0, 3)).forEach(function (z) { var s = fuSt(z); s.ink = Math.max(0, (s.ink == null ? 100 : s.ink) - (2 + nvRoll("ink" + z + absMin()) * 4)); if (s.ink < 6) nvWantBuy(S2, "nd_pens", "أقلام تلوين"); });
      if (J.pen && nvHas(S2, J.pen)) nvDrop(S2, J.pen, "ndDesk", 0); J.pen = null;
      if (J.nb && nvHas(S2, J.nb)) { var ns = fuSt(J.nb); ns.drw = (ns.drw || 0) + 1; nvStow(S2, J.nb); }
      if (J.sh) nvPaintDraw(J.sh, J.what);
      S2.day.drn = (S2.day.drn || 0) + 1; S2.b.mood = nvC(S2.b.mood + 7); S2.b.stress = nvC(S2.b.stress - 5);
      nvMem(S2, "act", "رسمتُ " + J.what + (J.sh ? " على ورقة نزعتُها من دفتري" : " في دفتري") + ".", { s: 0.15 }); nvStand(S2.e);
      J.stk = ["nd_stk_star", "nd_stk_heart", "nd_stk_anim"].filter(function (k) { var it = nvItem(k), ss = it ? fuSt(it) : null; return ss && (ss.n == null || ss.n > 0); })[Math.floor(nvRnd(S2, "stk") * 2)] || null;
      return true; }, "تنهي رسمتها"),
    nvWhen(nvG("fridge", "تحمل رسمتها إلى الثلاجة"), function (S2, J) { return !!(J.sh && nvHas(S2, J.sh)); }),
    nvWhen(nvD(function (S2, J) {
      J.old = nvFrOldest(S2, 4);
      if (!nvStickFr(S2, J.sh, 0, J.stk)) return true;
      nvMem(S2, "act", "لصقتُ رسمتي (" + J.what + ") على باب المجمّد.", { s: 0.3 }); S2.b.mood = nvC(S2.b.mood + 4);
      nvSay(S2, nvLine2(S2, "nd_post", { x: J.what }), 0); return true; }, "تلصق رسمتها على باب المجمّد"), function (S2, J) { return !!(J.sh && nvHas(S2, J.sh)); }),
    nvWhen(nvG("desk", "تعيد رسمتها القديمة إلى مكتبها"), function (S2, J) { return !!((J.old && nvHas(S2, J.old)) || (J.sh && nvHas(S2, J.sh))); }),
    nvWhen(nvD(function (S2, J) { [J.old, J.sh].forEach(function (z) { if (z && nvHas(S2, z)) { if (nvFits("ndDesk", 0, z)) nvDrop(S2, z, "ndDesk", 0); else nvStow(S2, z); } }); return true; }, "تضع الرسمة على مكتبها"), function (S2, J) { return !!((J.old && nvHas(S2, J.old)) || (J.sh && nvHas(S2, J.sh))); })
  ]).concat(nvLitOut(S, "nadine")), { end: function (S2) { var J = S2.job; try { if (J && J.pen && nvHas(S2, J.pen)) nvDrop(S2, J.pen, "ndDesk", 0); } catch (er) {} } });
};
// ملاحظة تُلصق: أمير (ورقة من الدرج الثالث وقلمه) ونادين (ورقة من دفترها وقلم وردي)
var NV_POSTS = {
  amir: ["الزبادي في الرف الثاني لي. أرجوكم.", "امتحان يوم الأحد. الهدوء بعد العاشرة من فضلكم.", "من أخذ شاحن حاسوبي؟ أعيدوه إلى مكتبي.", "تذكير: صنبور الحمام يقطر. يحتاج جلدة جديدة.", "العلم في الصغر كالنقش على الحجر.", "نفدت القهوة. أحتاج قهوة. كثيرًا منها.", "لا تطفئوا جهاز التوجيه في الليل. أدرس."],
  nadine: ["ممنوع دخول غرفتي بدون استئذان!", "أحبكم كلكم", "ستيفن مزعج. لكنني أحبه قليلًا.", "لا تنسوا عيد ميلاد دبدوبي!", "أريد قطة. أرجوكم. أرجوكم."]
};
function nvJobPost(S) {
  var v = S.P.voice; if (!NV_POSTS[v]) return null;
  var txt = nvPick(NV_POSTS[v], "post" + v + Math.floor(absMin() / 1440)), st = [];
  if (v == "amir") {
    var df = nvCtFu("drs3"); if (!df || !nvSheetDrs()) return null;
    st = nvLitIn(S, "bro").concat([
      nvG("fu:" + df, "يأخذ ورقة من الدرج الثالث"),
      nvD(function (S2, J) { var sh = nvSheetDrs(); if (!sh || !nvGrabFrom(S2, sh)) return "end"; J.sh = sh; return true; }, "يأخذ ورقة بيضاء"),
      nvG("desk", "يجلس إلى مكتبه"),
      nvD(function (S2, J) { nvSit(S2.e, "chairA"); J.pen = nvAllIn("desk", function (z) { return /^am_pen/.test(z) && ((FUST[z] || {}).ink == null || FUST[z].ink > 2); }, 1)[0] || null; if (J.pen && !nvGrabFrom(S2, J.pen)) J.pen = null; return true; }, "يمسك قلمه"),
      nvW(2.5, "يكتب ملاحظة"),
      nvD(function (S2, J) { nvPaintNote(J.sh, txt, J.pen ? "#2a3a8a" : "#5a5a64", "amir", 0); if (J.pen) { var s = fuSt(J.pen); s.ink = Math.max(0, (s.ink == null ? 100 : s.ink) - 0.5); if (nvHas(S2, J.pen)) nvDrop(S2, J.pen, "desk", 1); } nvStand(S2.e); return true; }, "يطوي الورقة")
    ]);
  } else {
    st = nvLitIn(S, "nadine").concat([
      nvG("desk", "تجلس إلى مكتبها"),
      nvD(function (S2, J) { nvSit(S2.e, S2.P.desk); J.sh = nvTear(S2, "nd_nb_sch#1"); if (!J.sh) return "end"; J.pen = ["nd_pen_pk#1", "nd_pen_pu#1"].filter(function (z) { return PKDEF[z] && nvFind(z) && ((FUST[z] || {}).ink == null || FUST[z].ink > 2); })[0] || null; if (J.pen && !nvGrabFrom(S2, J.pen)) J.pen = null; return true; }, "تنزع ورقة من دفترها"),
      nvW(3, "تكتب ملاحظة بقلم ملون"),
      nvD(function (S2, J) { nvPaintNote(J.sh, txt, J.pen ? NV_PENC[PKDEF[J.pen].item] || "#e84a7a" : "#5a5a64", "nadine", /أحب/.test(txt)); if (J.pen && nvHas(S2, J.pen)) nvDrop(S2, J.pen, "ndDesk", 0); nvStand(S2.e); return true; }, "تكتب اسمها تحت الملاحظة")
    ]);
  }
  return nvJob("post", v == "amir" ? "يكتب ملاحظة للثلاجة" : "تكتب ملاحظة للثلاجة", st.concat(nvLitIn(S, "kitchen"), [
    nvG("fridge", v == "amir" ? "يلصق ملاحظته على الثلاجة" : "تلصق ملاحظتها على الثلاجة"),
    nvD(function (S2, J) {
      J.old = nvFrOldest(S2, v == "amir" ? 2 : 4);
      if (!J.sh || !nvStickFr(S2, J.sh, 1, v == "nadine" ? "nd_stk_heart" : null)) return true;
      nvMem(S2, "act", "لصقتُ على الثلاجة ملاحظة: «" + txt + "».", { s: 0.3 }); nvSay(S2, nvLine2(S2, "post_done", { x: txt }), 0);
      if (J.old && nvHas(S2, J.old) && v == "amir") nvStow(S2, J.old, "ktTrash");
      return true; }, "يلصق الملاحظة"),
    nvWhen(nvG("desk", "تعيد ملاحظتها القديمة إلى مكتبها"), function (S2, J) { return !!(J.old && nvHas(S2, J.old)); }),
    nvWhen(nvD(function (S2, J) { if (nvFits("ndDesk", 0, J.old)) nvDrop(S2, J.old, "ndDesk", 0); else nvStow(S2, J.old); return true; }), function (S2, J) { return !!(J.old && nvHas(S2, J.old)); })
  ]));
}
var _nvFreePost = nvFree;
nvFree = function (S) {
  try {
    var v = S.P.voice, tm = nvTm(absMin());
    if ((v == "amir" || v == "nadine") && !S.away && nvHomeE(S.e) && tm > 960 && tm < 1290 && nvRnd(S, "post") < (v == "amir" ? 0.05 : 0.07) && nvCan(S, "post", v == "amir" ? 2880 : 1800)) { var J = nvJobPost(S); if (J) return J; }
  } catch (er) {}
  return _nvFreePost.apply(this, arguments);
};
// اسم الورقة بحسب ما فيها
var _fuItNamePaper = fuItName;
fuItName = function (id) {
  var s = FUST[id]; if (!s || fuIK(id) != "sheet") return _fuItNamePaper.apply(this, arguments);
  if (s.nvDraw) return "رسمة نادين (" + s.nvDraw + ")";
  if (s.nvPost) return "ملاحظة " + ({ amir: "أمير", nadine: "نادين" }[s.nvBy] || "") + ": «" + s.nvPost + "»";
  if (s.nvL) return "قائمة المشتريات";
  return _fuItNamePaper.apply(this, arguments);
};

// =====================================================================
// 70) يلاحظون ما على الثلاجة: كل منهم يعرف أوراقها كما هي عند البداية، وحين يقف أمامها
//     يرى الجديد ويقرؤه (ورقة فارغة، خربشة قصيرة، كتابة كثيرة، رسمة ملونة)، ويعلّق لستيفن حين يراه.
//     نادين تفتقد رسمتها إن نُزعت، وليلى وكريم يلاحظان ما أضافه ستيفن إلى قائمة المشتريات.
// =====================================================================
var NV_FRK = {};
function nvFrAll() { var r = []; [0, 1].forEach(function (d) { r = r.concat(frNoteIds(d)); }); return r; }
function nvFrSpot() { var F = FUID.ktFridge, b = BID.s4; return F ? { x: b.x + F.x + F.w / 2, y: b.y + F.y + F.d + 2, b: b, f: F.f || 0 } : null; }
function nvSeesFr(S) { var L = nvFrSpot(); if (!L || (S.e.floor || 0) != L.f || Math.hypot(L.x - S.e.x, L.y - S.e.y) > 26) return false; return nvSeesLoc(S, L); }
function nvPgSig(st) { var p = st && st.pg; if (!p) return ""; return Object.keys(p).map(function (k) { return (p[k] && p[k][0] || "").length + "|" + (p[k] && p[k][1] || "").length; }).join(","); }
// قراءة الورقة: نسبة ما عليها من خط، وكم لونًا فيها
function nvPaperScan(id) {
  var st = fuSt(id), sig = nvPgSig(st); if (st.nvScan && st.nvScan.sig == sig) return st.nvScan;
  if (st.nvScanning == sig) return null; st.nvScanning = sig;
  if (!sig) { st.nvScan = { sig: sig, cov: 0, cols: 0 }; return st.nvScan; }
  var srcs = []; Object.keys(st.pg).forEach(function (k) { (st.pg[k] || []).forEach(function (u) { if (u) srcs.push(u); }); });
  var W = 75, H = 106, cv = mk(W, H), g = cv.getContext("2d"), left = srcs.length;
  if (!left) { st.nvScan = { sig: sig, cov: 0, cols: 0 }; return st.nvScan; }
  srcs.forEach(function (u) { var im = new Image(); im.onload = im.onerror = function () { try { g.drawImage(im, 0, 0, W, H); } catch (er) {} if (--left) return;
    try { var d = g.getImageData(0, 0, W, H).data, n = 0, hu = {}; for (var i = 0; i < d.length; i += 4) { if (d[i + 3] < 40) continue; n++; var r = d[i], gg = d[i + 1], b = d[i + 2], mx = Math.max(r, gg, b), mn = Math.min(r, gg, b); if (mx - mn > 50) { var h = mx == r ? (gg - b) / (mx - mn) : mx == gg ? 2 + (b - r) / (mx - mn) : 4 + (r - gg) / (mx - mn); hu[Math.floor(((h + 6) % 6) * 2)] = (hu[Math.floor(((h + 6) % 6) * 2)] || 0) + 1; } }
      var cols = Object.keys(hu).filter(function (k) { return hu[k] > 12; }).length; st.nvScan = { sig: sig, cov: n / (W * H), cols: cols }; } catch (er) { st.nvScan = { sig: sig, cov: 0.03, cols: 0 }; }
  }; im.src = u; });
  return null;
}
function nvPaperKind(id) { if (fuIK(id) == "drawing") return "pic"; var sc = nvPaperScan(id); if (!sc) return null; return sc.cov < 0.002 ? "blank" : (sc.cols >= 2 || sc.cov > 0.14) ? "draw" : sc.cov > 0.045 ? "big" : "note"; }
function nvFrTick() {
  var all = nvFrAll();
  NV_ORDER.forEach(function (k) {
    var S = NV[k]; if (!S || S.away || S._sim || S.e.asleep || !nvHomeE(S.e)) return;
    var v = S.P.voice, K = NV_FRK[v] = NV_FRK[v] || {};
    // تعليق مؤجل لستيفن حين يراه
    if (S.frCm && player && !player.asleep && (player.floor || 0) == (S.e.floor || 0) && Math.hypot(player.x - S.e.x, player.y - S.e.y) < 24 && !(S.e.chatting) && nvCan(S, "frCm", 2)) {
      var C = S.frCm; S.frCm = null; if (absMin() - C.t < 1440) nvSay(S, nvLine2(S, C.key, { o: NV_ST, tg: C.tg, x: C.x }), 0);
    }
    if (!nvSeesFr(S)) return;
    var news = [];
    all.forEach(function (id) {
      if (K[id]) return; var st = FUST[id] || {};
      if (st.nvBy == v) { K[id] = 1; return; }
      if (st.nvL || id == "kt_list#1") { K[id] = 1; return; }
      if (st.nvDraw || id == "kt_ndraw#1") { K[id] = 1; if (v != "nadine" && st.nvDraw && nvCan(S, "frSeeN", 30)) { var N = NV["نادين نجيم"], near = N && !N.away && Math.hypot(N.e.x - S.e.x, N.e.y - S.e.y) < 30; nvSay(S, nvLine2(S, "fr_ndDraw", { o: near ? N.name : null, tg: near ? "y_near" : "y_far", x: st.nvDraw }), 0); nvMem(S, "obs", "رأيتُ رسمة نادين الجديدة على الثلاجة: " + st.nvDraw + ".", { s: 0.2 }); } return; }
      if (st.nvPost) { K[id] = 1; if (nvCan(S, "frSeeP", 30)) { nvSay(S, nvLine2(S, "fr_post", { tg: "y_by" + st.nvBy, x: st.nvPost }), 0); nvMem(S, "obs", "قرأتُ ملاحظة على الثلاجة: «" + st.nvPost + "».", { s: 0.25 }); } return; }
      var kd = nvPaperKind(id); if (!kd) return;   // ما زال يقرؤها
      K[id] = 1; S.b.puzzle = nvC(S.b.puzzle + (kd == "blank" ? 12 : 4));
      nvMem(S, "obs", "رأيتُ على الثلاجة " + { blank: "ورقة فارغة", note: "ورقة عليها كتابة قصيرة", big: "ورقة مليئة بالكتابة", draw: "رسمة ملونة", pic: "صورة" }[kd] + " ألصقها ستيفن.", { s: 0.35 });
      news.push(kd);
    });
    if (news.length) {   // تعليق واحد على أبرز ما رآه
      var PR = { draw: 5, pic: 4, big: 3, note: 2, blank: 1 }; news.sort(function (a, b) { return PR[b] - PR[a]; }); var kb = news[0];
      var pn = player && !player.asleep && (player.floor || 0) == (S.e.floor || 0) && Math.hypot(player.x - S.e.x, player.y - S.e.y) < 24;
      if (pn) nvSay(S, nvLine2(S, "fr_st", { o: NV_ST, tg: "y_" + kb + " y_now" }), 0); else S.frCm = { key: "fr_st", tg: "y_" + kb + " y_later", t: absMin() };
    }
    // ما اختفى: نادين تفتقد رسمتها
    Object.keys(K).forEach(function (id) {
      if (all.indexOf(id) >= 0) return; delete K[id];
      var st = FUST[id] || {}; if (v != "nadine" || !(st.nvBy == "nadine" || id == "kt_ndraw#1") || FUGONE[id]) return;
      if (nvFind(id) && nvFind(id).k == "nvC_nadine") return;   // هي من نزعتها
      var pl = nvHeldByPl(id); S.b.puzzle = nvC(S.b.puzzle + 20); S.b.mood = nvC(S.b.mood - 6);
      nvSay(S, nvLine2(S, pl ? "fr_myGoneSt" : "fr_myGone", { o: pl ? NV_ST : null }), 1);
      nvMem(S, "anom", "رسمتي لم تعد على باب الثلاجة!" + (pl ? " رأيتها في يد ستيفن." : ""), { s: 0.8 });
    });
    // ستيفن كتب على قائمة المشتريات
    if (v == "layla" || v == "karim") {
      var lid = nvListId(), ls = lid ? FUST[lid] : null, sg = ls ? nvPgSig(ls) : "";
      if (ls && ls.nvSig && sg && sg != ls.nvSig && ls.nvPlC != sg && nvCan(S, "frList", 20)) { ls.nvPlC = sg; nvSay(S, nvLine2(S, "fr_listSt", { o: NV_ST, tg: player && Math.hypot(player.x - S.e.x, player.y - S.e.y) < 24 ? "y_now" : "y_later" }), 0); nvMem(S, "obs", "ستيفن كتب شيئًا على قائمة المشتريات.", { s: 0.3 }); }
    }
  });
}
var _nvTickPaper = nvTick;
nvTick = function (dt) { var r = _nvTickPaper.apply(this, arguments); try { var t = absMin(); if (!NV_SKIPPING && (NV_FRK.lt == null || t - NV_FRK.lt >= 0.4 || t < NV_FRK.lt)) { NV_FRK.lt = t; nvFrTick(); } } catch (er) {} return r; };
var _nvSaveObjPaper = nvSaveObj;
nvSaveObj = function () { var o = _nvSaveObjPaper.apply(this, arguments); try { var c = {}; for (var k in NV_FRK) if (k != "lt") c[k] = NV_FRK[k]; o.frk = c; } catch (er) {} return o; };
var _nvInitPaper = nvInit;
nvInit = function () {
  var r = _nvInitPaper.apply(this, arguments);
  try {
    var sv = NV_SAVED; if (!sv) { var ls = localStorage.getItem("thornfield_npc"); if (ls) sv = JSON.parse(ls); }
    NV_FRK = sv && sv.frk ? sv.frk : {};
    var all = nvFrAll(); NV_ORDER.forEach(function (k) { var v = NV[k].P.voice; if (!NV_FRK[v]) { NV_FRK[v] = {}; all.forEach(function (id) { NV_FRK[v][id] = 1; }); } });
  } catch (er) { NV_FRK = {}; }
  return r;
};

// =====================================================================
// 71) سلة الغسيل صارت تقبل أي شيء يتسع له مكانه: من يجمع الغسيل يجد فيها ما ليس غسيلًا،
//     فيستغرب ويُخرجه بيده (إن كانت يده تتسع)، ثم يعيده إلى مكانه بعد الغسيل
// =====================================================================
function nvHampOdd(S, ct, J) {
  var odd = nvAllIn(ct, function (z) { return !hmWashable(z) && !nvHeldByPl(z); }); if (!odd.length) return;
  var got = [];
  J.hoQ = J.hoQ || {};
  odd.forEach(function (z) {
    if (nvCarry(S).filter(Boolean).length < 8 && (nvFreeHands(S) > 0 || NV_POCKET.test(fuIK(z))) && nvGrab(S, z)) { got.push(z); S.odd.hold = S.odd.hold || {}; S.odd.hold[z] = 1; return; }
    if (!J.hoQ[z]) { J.hoQ[z] = 1; var F = nvJobFetch(S, z, null, "تعود إلى السلة لتُخرج " + nvDefIt(nvItNm(z))); if (F) nvQueue(S, F, false); } // يداها ممتلئتان بالغسيل: ترجع له بعد الغسالة
  });
  var nm = nvDefIt(nvItNm(odd[0])); S.b.puzzle = nvC(S.b.puzzle + 8);
  if (!J.hoSaid) { J.hoSaid = 1; nvSay(S, nvLine2(S, "hamp_odd", { x: nm }), 0); }
  nvMem(S, "anom", "وجدتُ " + nm + (odd.length > 1 ? " وأشياء أخرى" : "") + " في سلة الغسيل" + (got.length ? "، فأخرجتُها" : "، وسأعيدها إلى مكانها بعد الغسيل") + ".", { s: 0.5 });
}
var _nvJobWashOdd = nvJobWash;
nvJobWash = function (S) {
  var J = _nvJobWashOdd.apply(this, arguments); if (!J || !J.s) return J;
  for (var i = J.s.length - 1; i >= 0; i--) {
    var st = J.s[i]; if (st.k != "go") continue;
    if (st.to == "hamper") J.s.splice(i + 2, 0, nvD(function (S2, J2) { nvHampOdd(S2, "hamper", J2); return true; }, "تُخرج من السلة ما ليس غسيلًا"));
    else if (st.to == "fu:prHamp") J.s.splice(i + 2, 0, nvD(function (S2, J2) { nvHampOdd(S2, "prHamp", J2); return true; }, "تُخرج من السلة ما ليس غسيلًا"));
  }
  return J;
};

// =====================================================================
// 72) وقت الفراغ لا يأكل موعدًا: النشاط الحر (قراءة، دراسة، رسم، جلوس) يقصر لينتهي قبل الموعد المهم التالي
//     (الخروج إلى الجامعة أو المدرسة أو العمل، الطبخ، الجمعة) بدقيقتين، فيكمل خطواته الأخيرة (يعيد الكتاب) ثم يذهب.
//     وإن بقيت دقائق قليلة فقط لا يبدأ شيئًا طويلًا: يستعد وينتظر
// =====================================================================
function nvNextKey(S, now) {
  var L = nvPlanL(S), D = S.day, out = null;
  L.forEach(function (B) { if (B.a <= now || B.sleep || D.done[B.k] || !((B.pri || 0) >= 3 || B.away || B.work)) return; if (!out || B.a < out.a) out = B; });
  return out;
}
var NV_DLL = { leave: "يستعد للخروج", away: "يستعد للخروج", cart: "يستعد للذهاب إلى العربة", cart2: "يستعد للذهاب إلى العربة", bfprep: "ينتظر وقت تحضير الفطور", cook: "ينتظر وقت الطبخ", dinprep: "ينتظر وقت تحضير العشاء", friday: "يستعد لصلاة الجمعة" };
var _nvFreeDl = nvFree;
nvFree = function (S) {
  var now = absMin(), B = null;
  try { B = nvNextKey(S, now); } catch (er) { B = null; }
  if (B && B.a - now < 8 && S.fit != "sleep" && nvHomeE(S.e)) { var lb = NV_DLL[B.k] || "يرتاح قليلًا"; if (S.P.sx == "f") lb = lb.replace(/^ي/, "ت"); return nvJob("idle", lb, [nvW(Math.max(1, B.a - now - 0.5), lb)]); }
  var J = _nvFreeDl.apply(this, arguments);
  if (J && !J.blk && B) J.dl = B.a - 2;
  return J;
};
var _nvStepDl = nvStep;
nvStep = function (S) {
  var J = S.job;
  if (J && J.dl && !NV_SKIPPING && absMin() >= J.dl) {
    var st = J.s[J.i];
    if (st && (st.k == "wait" || st.loop)) { J.i++; J.t0 = null; J.go = 0; J.r0 = null; }   // يقطع الانتظار أو الحلقة ويكمل ما بعدها
  }
  return _nvStepDl.apply(this, arguments);
};
var _nvReadLoopDl = nvReadLoop;
nvReadLoop = function () { var st = _nvReadLoopDl.apply(this, arguments); st.loop = 1; return st; };

// ---------------------------------------------------------------------
// 57) محرك حوارات العائلة: كل بضع ثوانٍ يبحث عن اثنين (أو ثلاثة) معًا في مكان واحد،
//     ويختار موضوعًا يناسب المكان والوقت والطقس وحالهم، ثم يتبادلون الأدوار سطرًا سطرًا.
//     لا يتكرر الموضوع في اليوم نفسه، والمتحدث يرتاح بعده مدة قبل حوار آخر.
// ---------------------------------------------------------------------
var NV_CONV = null, NV_CONVRT = 0, NV_CONVDONE = { d: -1, k: {} };
NVD.conv = { gap: 25, check: 3000, pMeal: 0.35, pHome: 0.12 };
var NV_CONVBAN = /^(toilet|nightT|shower|nightbath|dress|dressH|sleep|wake|fajrw|van|alarm|away|back|leave|cart|shop|bridge|nei|out|goroom|lie|follow|appt|come|lightfix|tvfix|imam|jama|pray)$/;
function nvConvFree(S, now) {
  if (nvQuiet(S) || !nvHomeE(S.e) || S.e.chatting || nvInRoom(S.e, "gbath")) return false;
  if (S.conv && now < S.conv) return false;
  if (NV_CONVBAN.test(nvJobId(S))) return false;
  if (S.ask && now - S.ask.t <= NVD.askMin) return false;          // ينتظر جواب ستيفن
  return true;
}
function nvConvAt(T, S) {
  var at = T.at || "home", j = nvJobId(S);
  if (at.indexOf("meal") == 0) { if (j != "meal" || !NV_MEAL) return false; var mk = at.split(":")[1]; return !mk || NV_MEAL.k == mk; }
  var rk = hmRoomK(S.e);
  if (at == "lv") return rk == "living";
  if (at == "parents") return rk == "parents";
  if (at == "kitchen") return rk == "kitchen";
  return true;
}
function nvConvNear(a, b) { return hmRoomK(a.e) == hmRoomK(b.e) && (a.e.floor || 0) == (b.e.floor || 0) && nvClarity(a.e, b.e, 0) >= 0.45; }
function nvConvPHere(S) { return !!(player && !player.asleep && nvHomeE(player) && hmRoomK(player) == hmRoomK(S.e) && (player.floor || 0) == (S.e.floor || 0)); }
function nvConvRoles(T) { var R = {}; T.t.forEach(function (q) { R[q[0]] = 1; if (q[2] && q[2] != "P") R[q[2]] = 1; }); return R; }
function nvConvVo(L, S) { return !L || L.indexOf(S.P.voice) >= 0; }
// كل الاحتمالات الصالحة الآن: (موضوع، قائل، مجيب، ثالث)
function nvConvCands(E, now) {
  var out = [], tm = nvTm(now), d0 = nvD0(now);
  NV_TOPICS.forEach(function (T) {
    if (NV_CONVDONE.k[T.id]) return;
    var R = T._r || (T._r = nvConvRoles(T));
    E.forEach(function (A) {
      if (!nvConvVo(T.A, A) || !nvConvAt(T, A)) return;
      if (T.needP && !(nvConvPHere(A) && nvClarity(A.e, player, 0) >= 0.5)) return;
      if (T.noP && nvConvPHere(A)) return;
      if (T.secret && (nvConvPHere(A) || nvCanSee(A, player) || (player && nvClarity(A.e, player, 0) >= NVD.hear.under))) return;
      var Bs = R.B ? E.filter(function (B) { return B !== A && nvConvVo(T.B, B) && nvConvAt(T, B) && nvConvNear(A, B); }) : [null];
      Bs.forEach(function (B) {
        var Cs = R.C ? E.filter(function (C) { return C !== A && C !== B && nvConvVo(T.C, C) && nvConvNear(A, C); }) : [];
        var X = { T: T, A: A, B: B, C: Cs[0] || null, tm: tm, d0: d0, sch: nvSchool(d0), mealPseen: !!(player && !player.asleep && nvHomeE(player) && hmRoomK(player) == "kitchen") };
        out.push(X);
      });
    });
  });
  return out;
}
function nvConvTick(dt) {
  if (NV_SKIPPING || !player) return;
  var rt = performance.now();
  if (NV_CONV) { nvConvStep(rt); return; }
  if (rt - NV_CONVRT < NVD.conv.check) return; NV_CONVRT = rt;
  var now = absMin(), d0 = nvD0(now);
  if (NV_CONVDONE.d != d0) { NV_CONVDONE.d = d0; NV_CONVDONE.k = {}; }
  var E = NV_ORDER.map(function (k) { return NV[k]; }).filter(function (S) { return S && nvConvFree(S, now); });
  if (!E.length) return;
  var L = nvConvCands(E, now); if (!L.length) return;
  var meal = L.some(function (X) { return (X.T.at || "").indexOf("meal") == 0; });
  var soc = E.reduce(function (s, S) { return s + (100 - S.b.social); }, 0) / E.length;
  if (nvRoll("cvp|" + Math.floor(rt / 1000)) > (meal ? NVD.conv.pMeal : NVD.conv.pHome) * (0.6 + soc / 100)) return;
  for (var tries = 0; tries < 6 && L.length; tries++) {
    var tot = 0; L.forEach(function (X) { tot += X.T.w || 1; });
    var r = nvRoll("cvk|" + rt + "|" + tries) * tot, i = 0; for (; i < L.length - 1; i++) { r -= L[i].T.w || 1; if (r <= 0) break; }
    var X = L.splice(i, 1)[0], T = X.T, ok = true;
    try { if (T.when && !T.when(X)) ok = false; if (ok && T.prep && T.prep(X) === false) ok = false; } catch (er) { ok = false; }
    if (!ok) continue;
    NV_CONVDONE.k[T.id] = 1;
    NV_CONV = { T: T, X: X, who: [X.A, X.B, X.C].filter(function (S) { return S; }), i: 0, at: rt + 600, said: 0 };
    return;
  }
}
// هل ما زالوا معًا؟ (من ذهب أو نام أو انشغل بصلاة أو حمام ينهي الحوار)
function nvConvOK(C) {
  var X = C.X;
  for (var i = 0; i < C.who.length; i++) {
    var S = C.who[i]; if (nvQuiet(S) || !nvHomeE(S.e) || S.e.chatting || nvInRoom(S.e, "gbath")) return false;
    if (S !== X.A && !(S === X.C ? nvClarity(X.A.e, S.e, 0) >= 0.3 : nvClarity(X.A.e, S.e, 0) >= 0.35)) return false;
  }
  return true;
}
function nvConvStep(rt) {
  var C = NV_CONV, X = C.X, T = C.T; if (rt < C.at) return;
  if (!nvConvOK(C)) { nvConvEnd(C.said > 1); return; }
  for (var guard = 0; guard < T.t.length + 1; guard++) {
    var q = T.t[C.i]; if (!q) { nvConvEnd(true); return; }
    var sp = X[q[0]]; C.i++;
    if (!sp) continue;
    var toR = q[2] || (q[0] == "A" ? (X.B ? "B" : "P") : "A"), to = toR == "P" ? NV_ST : (X[toR] ? X[toR].name : NV_ST);
    // حديث سرّي سمعه ستيفن: يقطعونه ويغيرون الموضوع
    if (T.secret && C.said && player && (nvConvPHere(sp) || nvClarity(sp.e, player, 0) >= NVD.hear.under)) {
      var cs = nvHasLine("cv_" + T.id + "_caught", sp.P.voice) ? sp : X.A, ct = nvLine2(cs, "cv_" + T.id + "_caught", { o: NV_ST });
      if (ct) nvSay(cs, ct, 0);
      C.who.forEach(function (S) { nvMem(S, "event", "كاد ستيفن يسمعنا ونحن نتحدث عنه.", { who: NV_ST, s: 0.5 }); });
      nvConvEnd(false); return;
    }
    var line = nvLine2(sp, "cv_" + T.id + "_" + q[1], { o: to, tg: X.tg, x: X.x, y: X.y, d: X.d, m: X.m, p: X.p });
    if (!line) { if (!C.said) { nvConvEnd(false); return; } var nq = T.t[C.i]; if (nq && X[nq[0]] === C.lastSp) { nvConvEnd(true); return; } continue; }   // ردّ ناقص: لا يرد المتكلم على نفسه
    if (!sp.e.seat && !sp.e.fuBed && toR != "P" && X[toR]) nvFace(sp.e, X[toR].e); else if (toR == "P" && !sp.e.seat && !sp.e.fuBed) nvFace(sp.e, player);
    nvSay(sp, line, 0); C.said++; C.lastSp = sp;
    if (toR == "P" && q[3]) sp.ask = { k: q[3], t: absMin(), say: line, q: 1 };
    C.at = rt + Math.min(5200, 1400 + line.length * 55);
    return;
  }
  nvConvEnd(true);
}
function nvConvEnd(ok, quiet) {
  var C = NV_CONV; if (!C) return; NV_CONV = null; NV_CONVRT = performance.now();
  var now = absMin(), X = C.X, T = C.T;
  C.who.forEach(function (S) {
    S.conv = now + NVD.conv.gap + Math.floor(nvRnd(S, "cvg") * 15);
    if (!C.said) return;
    nvSocial(S, 8);
    var oth = C.who.filter(function (O) { return O !== S; });
    oth.forEach(function (O) { nvRelAdd(S, O.name, 1, 0, 0, -1, ""); });
    if (ok && T.sum) nvMem(S, "conv", "تحدثتُ مع " + (oth.length ? oth.map(function (O) { return nvKin(S, O.name); }).join(" و") : "ستيفن") + " " + T.sum + ".", { who: oth.length ? oth[0].name : NV_ST, s: 0.25 });
  });
  if (ok && T.end) try { T.end(X); } catch (er) {}
}
// إن كلّم ستيفن أحد المتحاورين، يقطع حواره ليرد عليه
var _nvRespond4 = nvRespond;
nvRespond = function (S, A, delay) { if (nvInConv(S)) nvConvEnd(NV_CONV.said > 1, true); return _nvRespond4.apply(this, arguments); };

// ومن في مهمة لها غاية (يخبر أحدًا، يطفئ التلفاز، يُسرع إلى متألم، يبحث عن مفتاح، يتحقق، يُخرج القمامة، يشعل الشموع)
// لا يدخل حديثًا عائليًا عابرًا في منتصفها
(function () { var src = NV_CONVBAN.source; if (src.slice(-2) == ")$") NV_CONVBAN = new RegExp(src.slice(0, -2) + "|tell|tvoff|scold|painGo|pill|heat|keyhunt|keyfetch|keyback|givekey|frame|frameTell|fetch|putaway|trashout|candles|candlesOff|callK|escort|unlock|feedP|waterP)$"); })();

// ---------------------------------------------------------------------
// 60) حاويات الشخصيات الخفية (ما تحمله وما تلبسه) تُنشأ قبل تحميل الحفظ، حتى يملأها fuLoad
// ---------------------------------------------------------------------
Object.keys(NV_DEFS).forEach(function (n) { nvCtFor(NV_DEFS[n]); });

// ---------------------------------------------------------------------
// 61) الفقاعات: طبقة واجهة فوق الرأس بإطار بكسلي، ولا تتراكب (ما يتقاطع منها يُرفع فوق الآخر)
// ---------------------------------------------------------------------
var NV_BUBEL = document.getElementById("nvBub");
// فقاعات الكلام: لكل متكلم حتى أربع رسائل فوق رأسه، الأحدث في الأسفل والأقدم تصعد وتبهت ثم تتلاشى
var NV_BUBMAX = 4, NV_BUBA = [1, 0.8, 0.6, 0.42];
function nvBubble(e, txt, o) {
  o = o || {}; if (!e || !NV_BUBEL) return;
  var now = performance.now(), mine = NV_BUB.filter(function (B) { return B.e === e && !B.gone; });
  if (o.th) { if (mine.length) return; }   // يتكلم الآن: لا فقاعة تفكير فوق كلامه
  else { mine.filter(function (B) { return B.th; }).forEach(function (B) { B.until = Math.min(B.until, now + 250); B.gone = 1; }); mine = mine.filter(function (B) { return !B.th; }); }
  if (o.th) {}
  else if (mine.length && mine[mine.length - 1].txt == String(txt)) { mine[mine.length - 1].until = now + Math.min(14000, 5000 + String(txt).length * 110); return; }
  else if (mine.length >= NV_BUBMAX) mine.slice(0, mine.length - NV_BUBMAX + 1).forEach(function (B) { B.until = Math.min(B.until, now + 350); B.gone = 1; });
  var el = document.createElement("div"); el.className = "nvb" + (o.pl ? " pl" : "") + (o.th ? " th" : "");
  if (o.th) el.innerHTML = PXI("puzzle", 2); else el.textContent = txt;
  NV_BUBEL.appendChild(el);
  var life = o.th ? 2600 : Math.min(14000, 5000 + String(txt).length * 110);
  // مقاس الفقاعة يُقاس مرة واحدة عند إنشائها (لا قياس في كل إطار)
  NV_BUB.push({ e: e, el: el, txt: String(txt), th: !!o.th, t0: now, until: now + life, w: el.offsetWidth || 60, h: el.offsetHeight || 24, off: 0 });
  nvBubUpdate();
}
function nvBubbleShown(e) { var m = mode(); return !e.away && visible(e, m) && (e === player || fovSee(e.x, e.y - 2, 1)); }
function nvBubUpdate() {
  if (!NV_BUB.length) return;
  var s = scale(), now = performance.now(), G = [], byE = [];
  for (var i = NV_BUB.length - 1; i >= 0; i--) {
    var B = NV_BUB[i], e = B.e;
    if (now > B.until || ents.indexOf(e) < 0) { B.el.remove(); NV_BUB.splice(i, 1); continue; }
  }
  // تجميع كل متكلم: رسائله مرتبة من الأقدم إلى الأحدث
  NV_BUB.forEach(function (B) { var k = byE.indexOf(B.e); if (k < 0) { byE.push(B.e); G.push({ e: B.e, L: [] }); k = byE.length - 1; } G[k].L.push(B); });
  var V = [];
  G.forEach(function (g) {
    var e = g.e;
    if (!nvBubbleShown(e)) { g.L.forEach(function (B) { B.el.style.display = "none"; }); return; }
    var hk = e.hk || 1, sx = VW / 2 + (e.x - cam.x) * s, sy = VH / 2 + (e.y + outDY(e) - 10.5 * hk - cam.y) * s;   // فوق الرأس مباشرة
    if (sx < -60 || sx > VW + 60 || sy < -20 || sy > VH + 120) { g.L.forEach(function (B) { B.el.style.display = "none"; }); return; }
    g.L.sort(function (a, b) { return a.t0 - b.t0; });
    var h = 0, w = 0; g.L.forEach(function (B, k) { h += B.h + (k ? 6 : 0); w = Math.max(w, B.w); });
    g.sx = Math.max(108, Math.min(VW - 108, sx)); g.sy = Math.max(96 + h - g.L[g.L.length - 1].h, sy); g.w = w; g.h = g.L[g.L.length - 1].h; g.H = h; V.push(g);
  });
  // من الأسفل إلى الأعلى: المجموعة التي تتقاطع مع مجموعة تحتها تُرفع فوقها (حوار العائلة على المائدة يبقى مقروءًا)
  V.sort(function (a, b) { return b.sy - a.sy; });
  for (var j = 1; j < V.length; j++) {
    var A = V[j];
    for (var pass = 0; pass < 3; pass++) {
      var moved = false;
      for (var k = 0; k < j; k++) {
        var C = V[k];
        if (Math.abs(A.sx - C.sx) * 2 >= A.w + C.w + 4) continue;
        var aT = A.sy - A.H - 4, aB = A.sy + 4, cT = C.sy - C.H - 4, cB = C.sy + 4;
        if (aB <= cT - 2 || aT >= cB) continue;
        A.sy = cT - 6; moved = true;
      }
      if (!moved) break;
    }
  }
  V.forEach(function (g) {
    var n = g.L.length, up = 0;
    for (var q = n - 1; q >= 0; q--) {
      var B = g.L[q], r = n - 1 - q;
      B.off += (up - B.off) * 0.22; if (Math.abs(up - B.off) < 0.5) B.off = up;   // تصعد بنعومة حين تأتي رسالة جديدة
      B.el.style.display = ""; B.el.style.left = Math.round(g.sx) + "px"; B.el.style.top = Math.round(g.sy - B.off) + "px";
      if (r) B.el.classList.add("old"); else B.el.classList.remove("old");
      var f = B.until - now, a = NV_BUBA[Math.min(r, NV_BUBA.length - 1)] * (f < 600 ? Math.max(0, f / 600) : 1);
      B.el.style.opacity = a.toFixed(2);
      up += B.h + 6;
    }
  });
}
var _drawNV = draw;
draw = function () { _drawNV(); try { nvBubUpdate(); } catch (er) {} };
// آخر ما سمعه كل واحد (للوحة المطوّر)
var _nvOnHear8 = nvOnHear;
nvOnHear = function (S, e, txt, c, loud) {
  if (S && !S.away && !S._sim && !NV_SKIPPING && !S.e.asleep) S.heard = { t: Math.round(absMin()), c: Math.round(c * 100) / 100, x: c >= NVD.hear.under ? String(txt).slice(0, 90) : "", w: e === player ? NV_ST : e.name };
  return _nvOnHear8.apply(this, arguments);
};

// ---------------------------------------------------------------------
// 62) زر Talk: نافذة رئيسية (تُوقف اللعبة) فيها كلام ستيفن كله بالأزرار، بلا كتابة حرة
//     • «يسمعك الآن» ثم من تخاطب: الجميع أو واحد بعينه (فيتغير الكلام: كيف حالكِ يا أمي؟ / كيف حالكم؟)
//     • الأزرار الخضراء: أجوبة سؤال طرحته شخصية تسمعك الآن
//     • المقترحات: أزرار اختيارية تظهر بحسب ما يجري (يأكل، صلى، استحم، عاد، الطقس، الوقت، حال ستيفن)
//     • التحية والأدب دائمًا ظاهرة، وبقية الكلام في مجموعات تُفتح وتُطوى
// ---------------------------------------------------------------------
var NV_PCALL = { "كريم نجيم": "يا أبي", "ليلى نجيم": "يا أمي", "أمير نجيم": "يا أمير", "نادين نجيم": "يا نادين" };
var NV_PREF = { "كريم نجيم": "أبي", "ليلى نجيم": "أمي", "أمير نجيم": "أمير", "نادين نجيم": "نادين" };
function nvPRef(w) { return NV_PREF[w] || String(w || ""); }
var NV_TALKO = { g: {} };    // المجموعات المفتوحة في النافذة
// من يسمع ستيفن الآن بوضوح (المستيقظون، أو مع النائمين قربه)
function nvHearers(all) {
  if (!player) return [];
  return NV_ORDER.map(function (k) { return NV[k]; }).filter(function (S) {
    if (!S || S.away || S.e.away || (!all && S.e.asleep)) return false;
    return nvClarity(player, S.e, 0) >= NVD.hear.under;
  });
}
// سياق الكلام: من يسمع، ومن المخاطَب، وصيغة الخطاب (مذكر، مؤنث، مثنى، جمع، جمع مؤنث)
function nvTalkCtx() {
  var H = nvHearers(), to = NV_TO && NV[NV_TO] && H.indexOf(NV[NV_TO]) >= 0 ? NV[NV_TO] : null, g;
  if (NV_TO && !to) NV_TO = "";
  if (to) g = nvSex(to) ? "f" : "m";
  else if (H.length == 1) g = nvSex(H[0]) ? "f" : "m";
  else if (H.length == 2) g = "d";
  else if (H.length > 2) g = H.every(nvSex) ? "fp" : "p";
  else g = "p";
  return { H: H, to: to, one: to || (H.length == 1 ? H[0] : null), g: g, voc: to ? NV_PCALL[to.name] || "" : "" };
}
var NV_GI = { m: [0], f: [1, 0], d: [2, 3, 0], p: [3, 0], fp: [4, 3, 0] };
function nvForm(F, g) {
  if (typeof F == "string") return F;
  var o = NV_GI[g] || NV_GI.m;
  for (var i = 0; i < o.length; i++) if (F[o[i]] != null) return F[o[i]];
  return F[0] || "";
}
// «كيف حالكِ؟» + «يا أمي» ← «كيف حالكِ يا أمي؟»
function nvVocIns(t, voc) {
  if (!voc) return t;
  var m = /^([\s\S]*?)([.؟!…]*)$/.exec(String(t));
  return m[1] + " " + voc + (m[2] || ".");
}
function nvG2(S, m, f) { return S && nvSex(S) ? f : m; }
// من يجب أن يرد فعلًا (هنيئًا لمن يأكل، نعيمًا لمن استحم، تقبل الله لمن صلى)
function nvPickEat(C) { return C.H.filter(function (S) { return nvEating(S); }); }
function nvPickShower(C) { var now = absMin(); return C.H.filter(function (S) { return S.day && S.day.shT && now - S.day.shT < 45; }); }
function nvPickPray(C) { var now = absMin(); return C.H.filter(function (S) { var lp = nvLastPray(S); return lp >= 0 && now - lp < 30; }); }
function nvPickBack(C) { var now = absMin(); return C.H.filter(function (S) { return S.backT && now - S.backT < 45; }); }

// خيارات ستيفن: الصيغ [مذكر، مؤنث، مثنى، جمع، جمع مؤنث] (الناقص يأخذ من غيره)
var NV_OPTS = [
  { g: "main", n: "التحية والأدب", main: 1, L: [
    { id: "hi", s: "أهلًا.", pol: "all", byG: 1 },
    { id: "salam", s: "السلام عليكم.", pol: "all", byG: 1 },
    { id: "gm", s: "صباح الخير.", pol: "all", byG: 1 },
    { id: "ge", s: "مساء الخير.", pol: "all", byG: 1 },
    { id: "gn", s: ["تصبح على خير.", "تصبحين على خير.", "تصبحان على خير.", "تصبحون على خير.", "تصبحن على خير."], pol: "all" },
    { id: "how", s: ["كيف حالك؟", "كيف حالكِ؟", "كيف حالكما؟", "كيف حالكم؟", "كيف حالكن؟"], pol: "all" },
    { id: "howmorn", s: ["كيف أصبحت؟", "كيف أصبحتِ؟", "كيف أصبحتما؟", "كيف أصبحتم؟", "كيف أصبحتن؟"], pol: "all" },
    { id: "welcome", s: "الحمد لله على السلامة.", pick: nvPickBack },
    { id: "back", s: "لقد عدتُ.", pol: "all" },
    { id: "bye", s: "إلى اللقاء.", pol: "all" },
    { id: "jumua", s: "جمعة مباركة.", pol: "all" },
    { id: "thanks", s: ["شكرًا لك.", "شكرًا لكِ.", "شكرًا لكما.", "شكرًا لكم.", "شكرًا لكن."] },
    { id: "sorry", s: "أنا آسف.", by: "by_sorry" },
    { id: "naiman", s: "نعيمًا.", pick: nvPickShower },
    { id: "hana", s: "هنيئًا مريئًا.", pick: nvPickEat },
    { id: "taqab", s: "تقبل الله.", pick: nvPickPray }
  ] },
  { g: "feel", n: "مشاعر", L: [
    { id: "love", s: ["أنا أحبك.", "أنا أحبكِ.", "أنا أحبكما.", "أنا أحبكم.", "أنا أحبكن."], by: "by_love" },
    { id: "miss", s: ["اشتقتُ إليك.", "اشتقتُ إليكِ.", "اشتقتُ إليكما.", "اشتقتُ إليكم.", "اشتقتُ إليكن."] },
    { id: "proud", s: ["أنا فخور بك.", "أنا فخور بكِ.", "أنا فخور بكما.", "أنا فخور بكم.", "أنا فخور بكن."] },
    { id: "great", s: ["أنت رائع.", "أنتِ رائعة.", "أنتما رائعان.", "أنتم رائعون.", "أنتن رائعات."] },
    { id: "compl", s: ["ثيابك جميلة اليوم.", "ثيابكِ جميلة اليوم.", "ثيابكما جميلة اليوم.", "ثيابكم جميلة اليوم.", "ثيابكن جميلة اليوم."] },
    { id: "worry", s: ["أنا قلق عليك.", "أنا قلق عليكِ.", "أنا قلق عليكما.", "أنا قلق عليكم.", "أنا قلق عليكن."] },
    { id: "imhappy", s: "أنا سعيد اليوم." },
    { id: "imsad", s: "أنا حزين." },
    { id: "imtired", s: "أنا متعب." },
    { id: "imbored", s: "أشعر بالملل." },
    { id: "imsick", s: "أشعر أنني مريض." },
    { id: "hate", s: ["أنا أكرهك.", "أنا أكرهكِ.", "أنا أكرهكما.", "أنا أكرهكم.", "أنا أكرهكن."], by: "by_hate" }
  ] },
  { g: "ask", n: "أسئلة", L: [
    { id: "howday", s: ["كيف كان يومك؟", "كيف كان يومكِ؟", "كيف كان يومكما؟", "كيف كان يومكم؟", "كيف كان يومكن؟"] },
    { id: "doing", s: ["ماذا تفعل؟", "ماذا تفعلين؟", "ماذا تفعلان؟", "ماذا تفعلون؟", "ماذا تفعلن؟"] },
    { id: "what", s: "ماذا حدث؟" },
    { id: "think", s: ["بماذا تفكر؟", "بماذا تفكرين؟", "بماذا تفكران؟", "بماذا تفكرون؟", "بماذا تفكرن؟"] },
    { id: "slept", s: ["هل نمتَ جيدًا؟", "هل نمتِ جيدًا؟", "هل نمتما جيدًا؟", "هل نمتم جيدًا؟", "هل نمتن جيدًا؟"] },
    { id: "hungryQ", s: ["هل أنت جائع؟", "هل أنتِ جائعة؟", "هل أنتما جائعان؟", "هل أنتم جائعون؟", "هل أنتن جائعات؟"] },
    { id: "tiredQ", s: ["هل أنت متعب؟", "هل أنتِ متعبة؟", "هل أنتما متعبان؟", "هل أنتم متعبون؟", "هل أنتن متعبات؟"] },
    { id: "work", s: function (C) { var v = C.one ? C.one.P.voice : ""; if (v == "amir" || v == "nadine") return nvForm(["كيف كانت دراستك اليوم؟", "كيف كانت دراستكِ اليوم؟"], C.g); return nvForm(["كيف كان عملك اليوم؟", "كيف كان عملكِ اليوم؟", "كيف كان عملكما اليوم؟", "كيف كان عملكم اليوم؟", "كيف كان عملكن اليوم؟"], C.g); } },
    { id: "hw", s: ["هل لديك واجبات اليوم؟", "هل لديكِ واجبات اليوم؟", "هل لديكما واجبات اليوم؟", "هل لديكم واجبات اليوم؟", "هل لديكن واجبات اليوم؟"] },
    { id: "plans", s: ["ماذا ستفعل اليوم؟", "ماذا ستفعلين اليوم؟", "ماذا ستفعلان اليوم؟", "ماذا ستفعلون اليوم؟", "ماذا ستفعلن اليوم؟"] },
    { id: "tomorrow", s: ["ماذا ستفعل غدًا؟", "ماذا ستفعلين غدًا؟", "ماذا ستفعلان غدًا؟", "ماذا ستفعلون غدًا؟", "ماذا ستفعلن غدًا؟"] },
    { id: "like", s: ["ماذا تحب؟", "ماذا تحبين؟", "ماذا تحبان؟", "ماذا تحبون؟", "ماذا تحببن؟"] },
    { id: "dislike", s: ["ما الذي لا تحبه؟", "ما الذي لا تحبينه؟", "ما الذي لا تحبانه؟", "ما الذي لا تحبونه؟", "ما الذي لا تحببنه؟"] },
    { id: "friend", s: ["من أقرب أصدقائك؟", "من أقرب صديقاتكِ؟", "من أقرب أصدقائكما؟", "من أقرب أصدقائكم؟", "من أقرب صديقاتكن؟"] },
    { id: "wish", s: ["ما أمنيتك؟", "ما أمنيتكِ؟", "ما أمنيتكما؟", "ما أمنيتكم؟", "ما أمنيتكن؟"] },
    { id: "odd", s: ["هل لاحظتَ شيئًا غريبًا في المدينة؟", "هل لاحظتِ شيئًا غريبًا في المدينة؟", "هل لاحظتما شيئًا غريبًا في المدينة؟", "هل لاحظتم شيئًا غريبًا في المدينة؟", "هل لاحظتن شيئًا غريبًا في المدينة؟"] }
  ] },
  { g: "fam", n: "العائلة والناس", L: [
    { id: "where", sl: ["per"], t: "أين…؟", s: function (C, v) { return "أين " + v.per.n + "؟"; } },
    { id: "whenBack", sl: ["per"], t: "متى يعود…؟", s: function (C, v) { return (nvFem(null, v.per.w) ? "متى تعود " : "متى يعود ") + v.per.n + "؟"; } },
    { id: "rel", sl: ["per"], t: ["كيف علاقتك بـ…؟", "كيف علاقتكِ بـ…؟", "كيف علاقتكما بـ…؟", "كيف علاقتكم بـ…؟", "كيف علاقتكن بـ…؟"], s: function (C, v) { return nvForm(["كيف علاقتك ب", "كيف علاقتكِ ب", "كيف علاقتكما ب", "كيف علاقتكم ب", "كيف علاقتكن ب"], C.g) + v.per.n + "؟"; } },
    { id: "whoHome", s: "من في البيت الآن؟" }
  ] },
  { g: "call", n: "نداء", L: [] },
  { g: "home", n: "الطعام والبيت", L: [
    { id: "imhungry", s: "أنا جائع." },
    { id: "thirsty", s: "أنا عطشان." },
    { id: "menu", s: "ماذا سنأكل اليوم؟" },
    { id: "whenMeal", s: "متى موعد الطعام؟" },
    { id: "yummy", s: "الطعام لذيذ جدًا!" },
    { id: "helpCook", s: ["هل أساعدك في الطبخ؟", "هل أساعدكِ في الطبخ؟", "هل أساعدكما في الطبخ؟", "هل أساعدكم في الطبخ؟", "هل أساعدكن في الطبخ؟"] },
    { id: "missing", s: "ماذا نفد من البيت؟" },
    { id: "goShop", s: ["سأذهب إلى سلة الجيران، هل تحتاج شيئًا؟", "سأذهب إلى سلة الجيران، هل تحتاجين شيئًا؟", "سأذهب إلى سلة الجيران، هل تحتاجان شيئًا؟", "سأذهب إلى سلة الجيران، هل تحتاجون شيئًا؟", "سأذهب إلى سلة الجيران، هل تحتجن شيئًا؟"] },
    { id: "tea", s: "هل يوجد شاي؟" },
    { id: "lightOn", s: ["أشعل النور من فضلك.", "أشعلي النور من فضلكِ.", "أشعلا النور من فضلكما.", "أشعلوا النور من فضلكم.", "أشعلن النور من فضلكن."] },
    { id: "lightOff", s: ["أطفئ النور من فضلك.", "أطفئي النور من فضلكِ.", "أطفئا النور من فضلكما.", "أطفئوا النور من فضلكم.", "أطفئن النور من فضلكن."] },
    { id: "tvQ", s: "هل نشاهد التلفاز معًا؟" },
    { id: "tvOn", s: ["شغّل التلفاز من فضلك.", "شغّلي التلفاز من فضلكِ.", "شغّلا التلفاز من فضلكما.", "شغّلوا التلفاز من فضلكم.", "شغّلن التلفاز من فضلكن."] }
  ] },
  { g: "wx", n: "الطقس والوقت", L: [
    { id: "wx", s: "كيف الطقس اليوم؟" },
    { id: "itsCold", s: "الجو بارد اليوم." },
    { id: "itsHot", s: "الجو حار اليوم." },
    { id: "itsRain", s: "إنها تمطر." },
    { id: "imcold", s: "أشعر بالبرد." },
    { id: "imhot", s: "أشعر بالحر." },
    { id: "time", s: "كم الساعة الآن؟" },
    { id: "day", s: "أي يوم نحن اليوم؟" },
    { id: "season", s: "في أي فصل نحن؟" }
  ] },
  { g: "pray", n: "الصلاة والدين", L: [
    { id: "prayed", s: ["هل صليتَ؟", "هل صليتِ؟", "هل صليتما؟", "هل صليتم؟", "هل صليتن؟"] },
    { id: "nextPrayer", s: "متى الصلاة القادمة؟" },
    { id: "letsPray", s: "هيا نصلي معًا." },
    { id: "iPrayed", s: "لقد صليتُ." },
    { id: "dua", s: ["ادعُ لي.", "ادعي لي.", "ادعُوَا لي.", "ادعُوا لي.", "ادعُونَ لي."] },
    { id: "quran", s: ["اقرأ لي شيئًا من القرآن.", "اقرئي لي شيئًا من القرآن.", "اقرآ لي شيئًا من القرآن.", "اقرؤوا لي شيئًا من القرآن.", "اقرأن لي شيئًا من القرآن."] },
    { id: "wudu", s: ["علّمني الوضوء.", "علّميني الوضوء.", "علّماني الوضوء.", "علّموني الوضوء.", "علّمنني الوضوء."] }
  ] },
  { g: "cmd", n: "أوامر وطلبات", L: [
    { id: "follow", s: ["اتبعني.", "اتبعيني.", "اتبعاني.", "اتبعوني.", "اتبعنني."] },
    { id: "come", s: ["تعال إلى هنا.", "تعالي إلى هنا.", "تعاليا إلى هنا.", "تعالوا إلى هنا.", "تعالين إلى هنا."] },
    { id: "wait", s: ["انتظر هنا.", "انتظري هنا.", "انتظرا هنا.", "انتظروا هنا.", "انتظرن هنا."] },
    { id: "stop", s: ["توقف مكانك.", "توقفي مكانكِ.", "توقفا مكانكما.", "توقفوا مكانكم.", "توقفن مكانكن."] },
    { id: "sit", s: ["اجلس.", "اجلسي.", "اجلسا.", "اجلسوا.", "اجلسن."] },
    { id: "lie", s: ["تمدد قليلًا.", "تمددي قليلًا.", "تمددا قليلًا.", "تمددوا قليلًا.", "تمددن قليلًا."] },
    { id: "goRoom", s: ["اذهب إلى غرفتك.", "اذهبي إلى غرفتكِ.", "اذهبا إلى غرفتكما.", "اذهبوا إلى غرفكم.", "اذهبن إلى غرفكن."] },
    { id: "out", s: ["اخرج من هنا.", "اخرجي من هنا.", "اخرجا من هنا.", "اخرجوا من هنا.", "اخرجن من هنا."], pol: "all" },
    { id: "leaveMe", s: ["دعني وحدي.", "دعيني وحدي.", "دعاني وحدي.", "دعوني وحدي.", "دعنني وحدي."] },
    { id: "teachMe", s: ["علّمني شيئًا.", "علّميني شيئًا.", "علّماني شيئًا.", "علّموني شيئًا.", "علّمنني شيئًا."] },
    { id: "wake", s: ["استيقظ!", "استيقظي!", "استيقظا!", "استيقظوا!", "استيقظن!"], loud: 2, pol: "all" }
  ] },
  { g: "item", n: "أغراض", L: [
    { id: "give", sl: ["hand"], t: ["خذ هذا…", "خذي هذا…", "خذا هذا…", "خذوا هذا…", "خذن هذا…"], s: function (C, v) { return nvForm(["خذ ", "خذي ", "خذا ", "خذوا ", "خذن "], C.g) + v.hand.n + "."; }, dis: function () { return !PS.hands.R && !PS.hands.L ? "يداك فارغتان" : ""; } },
    { id: "askItem", sl: ["item"], t: ["هل يمكنك أن تعطيني…؟", "هل يمكنكِ أن تعطيني…؟", "هل يمكنكما أن تعطياني…؟", "هل يمكنكم أن تعطوني…؟", "هل يمكنكن أن تعطينني…؟"], s: function (C, v) { return nvForm(["هل يمكنك أن تعطيني ", "هل يمكنكِ أن تعطيني ", "هل يمكنكما أن تعطياني ", "هل يمكنكم أن تعطوني ", "هل يمكنكن أن تعطينني "], C.g) + v.item.n + "؟"; } }
  ] },
  { g: "out", n: "مواعيد وخروج", L: [
    { id: "go", sl: ["pl", "tm"], t: ["أتريد أن نذهب إلى… عند الساعة…؟", "أتريدين أن نذهب إلى… عند الساعة…؟", "أتريدان أن نذهب إلى… عند الساعة…؟", "أتريدون أن نذهب إلى… عند الساعة…؟", "أتردن أن نذهب إلى… عند الساعة…؟"], s: function (C, v) { return nvForm(["أتريد أن نذهب إلى ", "أتريدين أن نذهب إلى ", "أتريدان أن نذهب إلى ", "أتريدون أن نذهب إلى ", "أتردن أن نذهب إلى "], C.g) + v.pl.n + " عند الساعة " + (v.tm.say || v.tm.lbl) + "؟"; } },
    { id: "going", sl: ["pl"], t: "أنا ذاهب إلى…", s: function (C, v) { return "أنا ذاهب إلى " + v.pl.n + "."; } },
    { id: "invite", sl: ["tmToday"], t: ["أنت مدعوّ إلى منزلي اليوم عند الساعة…", "أنتِ مدعوّة إلى منزلي اليوم عند الساعة…", "أنتما مدعوّان إلى منزلي اليوم عند الساعة…", "أنتم مدعوّون إلى منزلي اليوم عند الساعة…", "أنتن مدعوّات إلى منزلي اليوم عند الساعة…"], s: function (C, v) { return nvForm(["أنت مدعوّ إلى منزلي اليوم عند الساعة ", "أنتِ مدعوّة إلى منزلي اليوم عند الساعة ", "أنتما مدعوّان إلى منزلي اليوم عند الساعة ", "أنتم مدعوّون إلى منزلي اليوم عند الساعة ", "أنتن مدعوّات إلى منزلي اليوم عند الساعة "], C.g) + v.tm.lbl + "."; }, dis: function () { return nvTimes(1).length ? "" : "لم يبقَ وقت اليوم"; } },
    { id: "friday", s: ["هل ستأتي يوم الجمعة إلى عشاء الجيران؟", "هل ستأتين يوم الجمعة إلى عشاء الجيران؟", "هل ستأتيان يوم الجمعة إلى عشاء الجيران؟", "هل ستأتون يوم الجمعة إلى عشاء الجيران؟", "هل ستأتين يوم الجمعة إلى عشاء الجيران؟"] },
    { id: "match", s: ["هل ستأتي إلى مباراة في ملعب الحصى في الصيف؟", "هل ستأتين إلى مباراة في ملعب الحصى في الصيف؟", "هل ستأتيان إلى مباراة في ملعب الحصى في الصيف؟", "هل ستأتون إلى مباراة في ملعب الحصى في الصيف؟", "هل ستأتين إلى مباراة في ملعب الحصى في الصيف؟"] }
  ] },
  { g: "fun", n: "مزاح ولعب", L: [
    { id: "joke", s: ["احكِ لي نكتة.", "احكي لي نكتة.", "احكيا لي نكتة.", "احكوا لي نكتة.", "احكين لي نكتة."] },
    { id: "story", s: ["احكِ لي قصة.", "احكي لي قصة.", "احكيا لي قصة.", "احكوا لي قصة.", "احكين لي قصة."] },
    { id: "riddle", s: ["هل عندك لغز لي؟", "هل عندكِ لغز لي؟", "هل عندكما لغز لي؟", "هل عندكم لغز لي؟", "هل عندكن لغز لي؟"] },
    { id: "play", s: "هيا نلعب!" },
    { id: "drawMe", s: ["ارسمني.", "ارسميني.", "ارسماني.", "ارسموني.", "ارسمنني."] },
    { id: "tease", s: ["أنت كسول!", "أنتِ كسولة!", "أنتما كسولان!", "أنتم كسالى!", "أنتن كسولات!"] }
  ] },
  { g: "conv", n: "في الحوار", L: [
    { id: "yes", s: "نعم." },
    { id: "no", s: "لا." },
    { id: "ok", s: "حسنًا." },
    { id: "idk", s: "لا أعلم." },
    { id: "cont", s: ["تابع كلامك.", "تابعي كلامكِ.", "تابعا كلامكما.", "تابعوا كلامكم.", "تابعن كلامكن."] },
    { id: "repeat", s: ["ماذا قلتَ؟", "ماذا قلتِ؟", "ماذا قلتما؟", "ماذا قلتم؟", "ماذا قلتن؟"] },
    { id: "notUnd", s: "لم أفهم." },
    { id: "name", t: "ناده باسمه", s: function (C) { return C.one ? (NV_PCALL[C.one.name] || nvPRef(C.one.name)) + "؟" : "…"; }, voc: 0, dis: function (C) { return C.one ? "" : "اختر من تخاطبه"; } },
    { id: "ignore", t: "تجاهل", s: "", silent: 1 }
  ] }
];
// النداء: ينادي ستيفن أحدهم بصوت مرتفع (يصل أبعد، وقد يوقظ النائم)، أو أهل البيت كلهم بصوت عالٍ
(function () {
  var G = NV_OPTS.filter(function (g) { return g.g == "call"; })[0];
  NV_ORDER.forEach(function (w) { G.L.push({ key: "call_" + NV_DEFS[w].voice, id: "call", t: "نادِ " + nvPRef(w), s: NV_PCALL[w] + "!", loud: 1, voc: 0, toFree: 1, v: { per: { n: nvPRef(w), w: w } } }); });
  G.L.push({ key: "callAll", id: "call", t: "نادِ أهل البيت", s: "يا أهل البيت!", loud: 2, voc: 0, toFree: 1, pol: "all", v: {} });
})();
if (typeof NV_OPTX != "undefined") NV_OPTX.forEach(function (q) { var G = NV_OPTS.filter(function (g) { return g.g == q[0]; })[0]; if (G) G.L.push(q[1]); });
var NV_OPTI = {};
NV_OPTS.forEach(function (G) { G.L.forEach(function (o) { NV_OPTI[o.key || o.id] = o; }); });
function nvOptText(o, C, v) {
  var t = typeof o.s == "function" ? o.s(C, v || {}) : nvForm(o.s, C.g);
  if (o.voc !== 0 && C.voc && t) t = nvVocIns(t, C.voc);
  return t;
}
function nvOptLabel(o, C) {
  if (o.t) return nvForm(o.t, C.g);
  var t = typeof o.s == "function" ? o.s(C, {}) : nvForm(o.s, C.g);
  return String(t).replace(/[.]$/, "");
}

// أجوبة أسئلة الشخصيات (الأزرار الخضراء): [ما يقوله ستيفن، القيمة، نص الزر إن اختلف]
var NV_ANS = {
  meal: function () { return [["سآتي الآن.", "come"], ["لستُ جائعًا الآن.", "no"]]; },
  jama: function () { return [["نعم، سأصلي معكم.", "yes"], ["صليتُ قبل قليل.", "done"], ["سأصلي لاحقًا.", "no"]]; },
  mat: function (S, a) { var L = []; if (a.id && nvHeldByPl(a.id)) L.push([nvG2(S, "تفضل، هذه سجادتك.", "تفضلي، هذه سجادتكِ."), "give"]); L.push([L.length ? "ليس الآن." : "ليست معي.", "no"]); return L; },
  light: function () { return [["حسنًا، سأطفئه.", "yes"], ["لا، أحتاج النور قليلًا.", "no"]]; },
  puzzle: function () { return [["نعم، لاحظتُ ذلك أيضًا.", "yes"], ["لا، لم ألاحظ شيئًا.", "no"]]; },
  teach: function (S) { return [[nvG2(S, "نعم، علّمني.", "نعم، علّميني."), "yes"], ["ليس الآن.", "no"]]; },
  teachSubj: function (S) { var L = Object.keys(S.P.subj || {}).map(function (k) { return [S.P.subj[k] + ".", k]; }); L.push(["ليس الآن.", "no"]); return L; },
  slept: function () { return [["نمتُ جيدًا.", "yes"], ["لم أنم جيدًا.", "no"], ["لا أدري، ما زلتُ نعسانًا.", "idk"]]; },
  howday: function () { return [["كان يومي جيدًا.", "yes"], ["كان يومًا سيئًا.", "no"], ["كان يومًا عاديًا.", "idk"]]; },
  howP: function () { return [["أنا بخير، الحمد لله.", "yes"], ["لستُ على ما يرام.", "no"], ["لا أدري.", "idk"]]; },
  why_repeat: function (S) { return [[nvG2(S, "أردتُ أن أتأكد أنك سمعتني.", "أردتُ أن أتأكد أنكِ سمعتِني."), "check"], ["كنتُ أمزح فقط.", "joke"], ["آسف، لن أكررها.", "sorry"]]; },
  why_follow: function (S) { return [[nvG2(S, "أريد أن أتحدث معك.", "أريد أن أتحدث معكِ."), "talk"], ["لا شيء، مصادفة.", "none"], ["أشعر بالملل.", "bored"], ["آسف.", "sorry"]]; },
  why_bath: function () { return [["آسف! لم أعلم أن أحدًا في الداخل.", "sorry"], ["الباب لم يكن مقفلًا.", "unlocked"], ["الأمر طارئ!", "urgent"]]; },
  wherewas: function () { return [["كنتُ عند صديق.", "friend"], ["كنتُ أتمشى.", "walk"], ["هذا سر.", "secret"], ["آسف على التأخير.", "sorry"]]; },
  riddle: function (S, a) {
    var R = NV_RIDDLES[a.i] || NV_RIDDLES[0], O = R[2].slice(), r = (a.i || 0) % O.length;
    O = O.slice(r).concat(O.slice(0, r));
    return O.map(function (q) { return ["أظن أن الجواب: " + q + ".", q, q]; }).concat([["لا أعرف، ما الجواب؟", "?", "لا أعرف"]]);
  },
  storyOffer: function (S) { return [[nvG2(S, "نعم، احكِ لي.", "نعم، احكي لي."), "yes"], ["لاحقًا.", "no"]]; },
  drawGift: function (S) { return [[nvG2(S, "رسمتك جميلة جدًا!", "رسمتكِ جميلة جدًا!"), "yes"], [nvG2(S, "ماذا رسمتَ؟", "ماذا رسمتِ؟"), "what"]]; },
  prayAsk: function () { return [["نعم، صليتُ.", "yes"], ["سأصلي الآن.", "now"], ["لا، لم أصلِّ بعد.", "no"]]; },
  tea: function (S) { return [[nvG2(S, "نعم، من فضلك.", "نعم، من فضلكِ."), "yes"], ["لا، شكرًا.", "no"]]; },
  care: function (S, a) {
    var k = a.ck || "";
    if (k == "hungry") return [["نعم، أنا جائع.", "yes"], ["لا، لستُ جائعًا.", "no"]];
    if (k == "thirsty") return [["نعم، أنا عطشان.", "yes"], ["لا، شكرًا.", "no"]];
    if (k == "hurt") return [["نعم، يؤلمني.", "yes"], [nvG2(S, "أنا بخير، لا تقلق.", "أنا بخير، لا تقلقي."), "fine"]];
    if (k == "cold" || k == "hot") return [["حسنًا، سأفعل.", "ok"], [k == "cold" ? "لا أشعر بالبرد." : "لا أشعر بالحر.", "no"]];
    if (k == "sleepy") return [["حسنًا، سأنام.", "ok"], ["لستُ نعسانًا.", "no"]];
    return [[nvG2(S, "أنا بخير، لا تقلق.", "أنا بخير، لا تقلقي."), "fine"], [nvG2(S, "حسنًا، شكرًا لك.", "حسنًا، شكرًا لكِ."), "ok"]]; },
  q: function (S, a) {
    if (a.qt == "wh") return [["لا أدري.", "idk"], ["لا شيء.", "none"]];
    if (a.qt == "offer") return [[nvG2(S, "نعم، شكرًا لك.", "نعم، شكرًا لكِ."), "yes"], ["لا، شكرًا.", "no"]];
    if (a.qt == "inv") return [["حسنًا، سآتي.", "yes"], ["ليس الآن.", "no"]];
    return [["نعم.", "yes"], ["لا.", "no"], ["لا أدري.", "idk"]]; },
  whyHome: function () { return [["أنا مريض.", "sick"], ["تأخرتُ في النوم.", "late"], ["لا أريد الذهاب اليوم.", "skip"], ["اليوم عطلة.", "holiday"]]; },
  whySch: function () { return [["نسيتُ شيئًا هناك.", "forgot"], ["أريد أن ألعب في الفناء.", "play"], ["كنتُ أمزح فقط.", "joke"]]; },
  math: function (S, a) { var O = (a.o || []).slice(), r = Math.floor(a.t * 7) % 3; O = O.slice(r).concat(O.slice(0, r)); return O.map(function (v) { return ["الجواب " + v + ".", String(v)]; }).concat([["لا أعرف.", "idk"]]); },
  gm: function () { return [["صباح النور.", "gm"], ["صباح الخير.", "gm"]]; },
  ge: function () { return [["مساء النور.", "ge"], ["مساء الخير.", "ge"]]; },
  pBack: function (S) { return [["السلام عليكم.", "salam"], [nvG2(S, "الله يسلمك.", "الله يسلمكِ."), "salam"]]; },
  sBack: function () { return [["وعليكم السلام.", "salam"], ["الحمد لله على السلامة.", "hamd"]]; },
  leaving: function () { return [["في أمان الله.", "aman"], ["إلى اللقاء.", "aman"]]; },
  sadWhy: function () { return [["أشعر بالوحدة.", "lonely"], ["حدث معي شيء سيئ.", "bad"], ["لا شيء، سأكون بخير.", "ok"]]; },
  bare: function () { return [["حسنًا، سألبس الآن.", "ok"], ["لا، أنا مرتاح هكذا.", "no"]]; },
  brw: function (S, a) { var mine = a && nvOwnerOf(a.id) == S.name; return mine ? [["آسف، سأعيده.", "yes"], ["ليس لك!", "no"]] : [["نعم، استأذنته.", "yes"], ["لا، لم أستأذن.", "no"]]; },
  fit: function (S, a) { return a && a.sc > 0 ? [["شكرًا!", "ok"]] : [["حسنًا، سأغيّره.", "ok"], ["لكنه يعجبني.", "no"]]; },
  missQ: function (S, a) { var L = []; if (a && a.id && nvHeldByPl(a.id)) L.push([nvG2(S, "نعم، هو معي. تفضل.", "نعم، هو معي. تفضلي."), "give"]); L.push(["نعم، أنا أخذته.", "yes"]); L.push(["لا، لم أره.", "no"]); return L; },
  frameQ: function () { return [["نعم، أنا فعلتُها. آسف.", "yes"], ["لا، لستُ أنا.", "no"]]; },
  frameC: function () { return [["آسف، كانت مزحة.", "sorry"], ["لم أفعل شيئًا!", "no"]]; },
  flPick: function () { return [["حسنًا، سأرفعها الآن.", "yes"], ["لاحقًا.", "no"]]; },
  trashOut: function () { return [["حسنًا، سأخرجه الآن.", "yes"], ["ليس الآن.", "no"]]; },
  riddleMore: function () { return [["نعم، لغز آخر!", "yes"], ["يكفي الآن.", "no"]]; },
  painQ: function () { return [["أنا بخير.", "fine"], ["يؤلمني كثيرًا.", "bad"]]; },
  htQ: function () { return [["نعم، أنا شغّلتُها.", "yes"], ["لا، لستُ أنا.", "no"]]; },
  openUp: function () { return [["حسنًا، سأفتح الآن!", "yes"], ["لا.", "no"]]; },
  whyLock: function () { return [["أقفلتُه للأمان.", "safe"], ["آسف، لم أنتبه أنكم في الخارج.", "sorry"], ["لا أدري.", "idk"]]; },
  key: function (S, a) { var L = []; var d = DOORS.filter(function (z) { return z.key == a.dk; })[0]; if (d && nvKeyPl(d)) L.push([nvG2(S, "نعم، هو معي، تفضل.", "نعم، هو معي، تفضلي."), "give"]); L.push(["ليس معي.", "no"]); L.push(["لا أعلم أين هو.", "idk"]); return L; }
};
function nvPlaces() {
  var L = BD.map(function (b) { return { n: b.n, b: b.id }; });
  LM.forEach(function (m) { if (/^(bell|gate|bridge|wish|field|river|rails)$/.test(m.id)) L.push({ n: m.t.replace(/\s*\[[^\]]*\]$/, ""), b: m.id }); });
  return L;
}
function nvTimes(today) {
  var now = absMin(), d0 = nvD0(now), a = Math.ceil((now + 10) / 30) * 30, L = [];
  for (var i = 0; i < 24; i++, a += 30) {
    var tmw = a >= d0 + 1440;
    if (today && tmw) break;
    L.push({ a: a, lbl: nvHM(a) + (tmw ? " (غدًا)" : ""), say: nvHM(a) + (tmw ? " غدًا" : "") });
  }
  return L;
}
// الأغراض التي يمكن أن يسأل عنها: ما مع من يسمعه، وما في حاويات البيت (لا الشارع ولا القمامة)
function nvItemList(C) {
  var seen = {}, L = [], add = function (id) { if (!id || FUGONE[id] || !PKDEF[id]) return; var n = nvBaseName(id); if (n && !seen[n]) { seen[n] = 1; L.push({ n: n }); } };
  C.H.forEach(function (S) { nvCarry(S).forEach(function (id) { if (id != S.P.bag) add(id); }); });
  Object.keys(FUC).forEach(function (k) {
    if (nvSkipCt(k)) return;
    var f = nvCtFu(k), o = f ? FUID[f] : null; if (!o || o.b != "s4") return;
    FUC[k].s.forEach(function (s) { s.slots.forEach(add); });
  });
  L.sort(function (a, b) { return a.n < b.n ? -1 : a.n > b.n ? 1 : 0; });
  return L;
}
function nvSlotList(k, C) {
  if (k == "pl") return { t: "إلى أين؟", L: nvPlaces() };
  if (k == "tm" || k == "tmToday") return { t: "عند الساعة كم؟", L: nvTimes(k == "tmToday"), c: "c3" };
  if (k == "per") {
    var L = NV_ORDER.map(function (w) { return { n: nvPRef(w), w: w }; }), seen = {};
    L.forEach(function (q) { seen[q.w] = 1; });
    (C.one ? [C.one] : C.H).forEach(function (S) { Object.keys(S.rel).forEach(function (w) { if (!seen[w] && w != NV_ST) { seen[w] = 1; L.push({ n: w, w: w }); } }); });
    return { t: "عمّن تسأل؟", L: L };
  }
  if (k == "hand") return { t: "ماذا تعطي؟", L: ["R", "L"].filter(function (h) { return PS.hands[h]; }).map(function (h) { return { n: plItemName(PS.hands[h]), h: h, lbl: plItemName(PS.hands[h]) + (h == "R" ? " (اليد اليمنى)" : " (اليد اليسرى)") }; }), c: "c1" };
  if (k == "item") return { t: "عن أي غرض؟", L: nvItemList(C) };
  return { t: "", L: [] };
}
function nvEl(tag, cls, txt, par) { var d = document.createElement(tag); if (cls) d.className = cls; if (txt != null) d.textContent = txt; (par || items).appendChild(d); return d; }
function nvHdr(t, cls) { return nvEl("div", cls || "nvh", t); }
function nvTalkOpen() {
  if (!player) return;
  if (player.asleep || (typeof PL_SEQ != "undefined" && PL_SEQ)) { gameLog("ستيفن نائم، لا يستطيع الكلام الآن."); return; }
  if (frozen) { gameLog("العالم متجمد. اضغط Play أولًا."); return; }
  NV_TALK = 1; paused = true; nvTalkMain(); ov.className = "show";
}
function nvTalkClose() { NV_TALK = 0; paused = false; ov.className = ""; }
// المقترحات: أزرار اختيارية بحسب ما يجري الآن
function nvSuggest(C) {
  var L = [], H = C.H, now = absMin(), tm = nvTm(now), w = nvWxCache();
  var add = function (k) { if (NV_OPTI[k] && L.indexOf(k) < 0) L.push(k); };
  if (!player) return L;
  if (!H.length) { if (nvHomeE(player)) add("callAll"); return L; }
  if (typeof NV_SUGX != "undefined") NV_SUGX.forEach(function (f) { try { f(C, add); } catch (er) {} });
  if (NV_PH && NV_PH.backT != null && now - NV_PH.backT < 10) { add("salam"); add("back"); }
  if (tm >= nvPrayT("fajr") && tm < 690 && H.some(function (S) { return !S.day.gmP; })) add("gm");
  if (tm >= 1050 && tm < 1320 && H.some(function (S) { return !S.day.geP; })) add("ge");
  if (tm >= 1260 || tm < 180) add("gn");
  if (nvPickEat(C).length) add("hana");
  if (nvPickShower(C).length) add("naiman");
  if (nvPickPray(C).length) add("taqab");
  if (nvPickBack(C).length) add("welcome");
  H.forEach(function (S) {
    var j = nvJobId(S);
    if (/^(cook|bfprep|dinprep)$/.test(j)) { add("helpCook"); add("menu"); }
    else if (j && !nvPraying(S) && !/^(idle|sit|sitlv|come|goroom|follow|hold|lie|meal|snack)$/.test(j)) add("doing");
  });
  if (nvDow(now) == 5 && tm < 1200) add("jumua");
  if (nvPrayNow(now)) add("letsPray");
  if (typeof PS != "undefined" && PS) {
    if (PS.hunger < 25) add("imhungry");
    if (PS.thirst < 25) add("thirsty");
    if (PS.sleep < 15) add("imtired");
    if (PS.cold > 0.5) add("imcold"); else if (PS.heat > 0.5) add("imhot");
  }
  if (w.rain) add("itsRain"); else if (w.cold) add("itsCold"); else if (w.hot) add("itsHot");
  var rk = nvHomeE(player) ? hmRoomK(player) : "", key = NVD.roomL[rk];
  if (key && !FUS[key] && nvRoomDim(rk)) add("lightOn");
  if (rk == "living" && !FUS.tv && nvTvOK()) add("tvOn");
  if (nvHomeE(player) && nvListId()) add("missing");
  return L.slice(0, 12);
}
function nvOptBtn(o, C, par, cls) {
  if (o.show && !o.show(C)) return;
  var why = o.dis ? o.dis(C) : "";
  var b = nvEl("button", "it" + (cls ? " " + cls : "") + (o.id == "ignore" ? " nvig" : ""), nvOptLabel(o, C) + (why ? " (" + why + ")" : ""), par);
  b.disabled = !!why;
  b.onclick = function () { if (o.sl) nvTalkSlot(o, 0, {}, C); else nvTalkSend(o, nvOptText(o, C, o.v || {}), o.v || {}, { C: C }); };
}
function nvTalkMain() {
  setTitle("Talk"); items.innerHTML = "";
  var C = nvTalkCtx(), H = C.H, now = absMin(), Z = nvHearers(1).filter(function (S) { return S.e.asleep; });
  var hd = nvHdr(H.length ? "يسمعك الآن: " + H.map(function (S) { return nvPRef(S.name); }).join("، ") : "لا أحد قريب يسمعك بوضوح.", "nvsub");
  if (Z.length) hd.textContent += " · نائم قربك: " + Z.map(function (S) { return nvPRef(S.name); }).join("، ");
  // من تخاطب: الجميع أو واحد بعينه
  if (H.length) {
    var row = nvEl("div", "nvto");
    [""].concat(H.map(function (S) { return S.name; })).forEach(function (w) {
      var b = nvEl("button", w == (C.to ? C.to.name : "") ? "on" : "", w ? nvPRef(w) : "الجميع", row);
      b.onclick = function () { NV_TO = w; nvTalkMain(); };
    });
  }
  // أسئلة قائمة من شخصيات تسمعك: أجوبتها أزرار خضراء
  var K = {}, ord = [];
  H.forEach(function (S) {
    var a = S.ask; if (!a || a.t == null || now - a.t > (a.life || NVD.askMin) || !NV_ANS[a.k]) return;
    var key = a.k + (a.k == "riddle" ? ":" + a.i : "");
    if (!K[key]) { K[key] = { k: a.k, a: a, S: [] }; ord.push(key); }
    K[key].S.push(S);
  });
  ord.forEach(function (key) {
    var q = K[key], S0 = q.S[0], one = q.S.length == 1, who = q.S.map(function (S) { return nvPRef(S.name); }).join(" و");
    nvHdr(q.a.say ? who + ": «" + q.a.say + "»" : "بانتظار جوابك: " + who, "nvq");
    var gr = nvEl("div", "nvgr");
    NV_ANS[q.k](S0, q.a).forEach(function (r) {
      var say = one && NV_PCALL[S0.name] ? nvVocIns(r[0], NV_PCALL[S0.name]) : r[0];
      var b = nvEl("button", "it nvg", r[2] || r[0].replace(/[.]$/, ""), gr);
      b.onclick = function () { nvTalkSend({ id: "ans" }, say, { a: r[1] }, { it: "ans", ans: q.k, to: one ? S0.name : "", opt: { pol: one ? "one" : "all" }, only: q.S }); };
    });
  });
  // المقترحات
  var SG = nvSuggest(C).filter(function (k) { return !(K.gm && k == "gm") && !(K.ge && k == "ge") && !((K.pBack || K.sBack) && (k == "salam" || k == "back")); });
  if (SG.length) { nvHdr("مقترحات"); var sg = nvEl("div", "nvgr"); SG.forEach(function (k) { nvOptBtn(NV_OPTI[k], C, sg, "nvs"); }); }
  // التحية والأدب ظاهرة دائمًا، وبقية الكلام في مجموعات
  NV_OPTS.forEach(function (G) {
    if (G.main) { nvHdr(G.n); var gm = nvEl("div", "nvgr"); G.L.forEach(function (o) { nvOptBtn(o, C, gm, ""); }); return; }
    var open = !!NV_TALKO.g[G.g], hb = nvEl("button", "it nvgh" + (open ? " on" : ""), G.n);
    var box = nvEl("div", "nvgr"); box.style.display = open ? "" : "none";
    G.L.forEach(function (o) { nvOptBtn(o, C, box, ""); });
    hb.onclick = function () { var on = box.style.display == "none"; box.style.display = on ? "" : "none"; NV_TALKO.g[G.g] = on; hb.className = "it nvgh" + (on ? " on" : ""); };
  });
  addItem("إغلاق", nvTalkClose, false, "cancel");
}
// نافذة اختيار الخانة (المكان، الوقت، الشخص، الغرض)؛ آخر خانة تُرسل الكلام فورًا
function nvTalkSlot(o, i, v, C) {
  var k = o.sl[i], Q = nvSlotList(k, C);
  setTitle(Q.t); items.innerHTML = "";
  if (!Q.L.length) nvHdr("لا شيء هنا.");
  var gr = nvEl("div", "nvgr" + (Q.c ? " " + Q.c : ""));
  Q.L.forEach(function (q) {
    var b = nvEl("button", "it", q.lbl || q.n, gr);
    b.onclick = function () {
      v[k == "tmToday" ? "tm" : k] = q;
      if (i + 1 < o.sl.length) nvTalkSlot(o, i + 1, v, C); else nvTalkSend(o, nvOptText(o, C, v), v, { C: C });
    };
  });
  addItem("رجوع", function () { if (i > 0) nvTalkSlot(o, i - 1, v, C); else nvTalkMain(); }, false, "cancel");
}
// يقول ستيفن الجملة بصوته: يسمعها كل من حوله بقدر الوضوح، ثم يقرر الموزّع من يرد
function nvTalkSend(o, txt, v, x) {
  nvTalkClose();
  if (!player) return;
  x = x || {}; o = o || {};
  var C = x.C || nvTalkCtx(), now = absMin();
  if (o.id == "ignore") { C.H.forEach(function (S) { if (S.ask && S.ask.t != null && now - S.ask.t <= (S.ask.life || NVD.askMin)) nvIgnore(S); }); return; }
  if (!txt) return;
  var to = x.to != null ? x.to : o.toFree ? "" : C.to ? C.to.name : "", only = x.only || null, pol = o.pol || "one";
  // «هنيئًا» لمن يأكل، و«نعيمًا» لمن استحم: يرد صاحب الشأن، ويستغرب غيره إن خوطب وحده
  if (!to && o.pick) { var P = o.pick(C); if (P.length == 1) to = P[0].name; else if (P.length > 1) { only = P; pol = "all"; } }
  NV_ACT = { it: x.it || o.id, v: v || {}, txt: txt, t: performance.now(), to: to, hb: [], woke: [], ans: x.ans || "", only: only,
    opt: x.opt || { pol: pol, by: o.by, byG: o.byG, silent: o.silent } };
  var A = NV_ACT;
  nvSpeak(player, txt, x.loud != null ? x.loud : (o.loud || 0));
  try { nvDispatch(A); } catch (er) { try { console.error(er); } catch (e2) {} }
}
var nvTalkB = document.getElementById("nvTalk");
nvTalkB.innerHTML = PXI("talk", 2) + "Talk";
nvTalkB.onclick = nvTalkOpen;

// ---------------------------------------------------------------------
// 63) اللمس: وصف ظاهري لما يراه ستيفن بعينه، وأشرطة داخلية في وضع المطوّر فقط
// ---------------------------------------------------------------------
var _doTapNV = doTap;
doTap = function (sx, sy) {
  // فحص بلا آثار (tapEntTight)، فلا تتكرر لمسة الأثاث
  var w = toWorld(sx, sy), e = typeof tapEntTight == "function" ? tapEntTight(w.x, w.y) : null;
  if (e && e !== player && NV[e.name]) { nvTapNPC(NV[e.name]); return; }
  return _doTapNV(sx, sy);
};
// أسماء المهام مكتوبة بفعل المذكر أو المؤنث بحسب من كُتبت له؛ تُصحح لمن يقوم بها الآن
var NV_ADJF = { "ذاهب": "ذاهبة", "جالس": "جالسة", "عائد": "عائدة", "خارج": "خارجة", "واقف": "واقفة", "نائم": "نائمة", "مستلقٍ": "مستلقية", "ساجد": "ساجدة", "راكع": "راكعة", "مشغول": "مشغولة", "متجه": "متجهة", "قادم": "قادمة", "مستيقظ": "مستيقظة", "منتظر": "منتظرة", "صائم": "صائمة", "غائب": "غائبة", "نعسان": "نعسانة", "متعب": "متعبة" };
function nvGv(S, s) {
  s = String(s || "");
  if (nvSex(S)) { return s.replace(/(^|،\s*|\sثم\s)(و?)([ء-ي]+ٍ?)/g, function (m0, a, w, q) { return NV_ADJF[w + q] ? a + NV_ADJF[w + q] : NV_ADJF[q] ? a + w + NV_ADJF[q] : m0; }).replace(/(^|،\s*|\sثم\s)(و?)ي(?=[ء-ي]{2,})/g, "$1$2ت"); }
  return s.replace(/^ت(?=[ء-ي]{2,})/, "ي");
}
var NV_HIDEK = /^(under|socks?|bra|u_)/;
function nvLook(S) {
  var e = S.e, B = S.b, L = [], f = nvSex(S), J = S.job;
  if (e.asleep && e.fuBed) L.push(f ? "نائمة في سريرها" + (e.fuBed.q.cov ? " تحت بطانيتها." : ".") : "نائم في سريره" + (e.fuBed.q.cov ? " تحت بطانيته." : "."));
  else L.push(nvGv(S, nvAct(S)) + ".");
  if (!e.asleep) {
    if (B.sleep < 30) L.push(f ? "تتثاءب وعيناها ثقيلتان." : "يتثاءب وعيناه ثقيلتان."); else if (B.energy < 30) L.push(f ? "تبدو متعبة." : "يبدو متعبًا.");
    if (B.stress > 70) L.push(f ? "تبدو متوترة." : "يبدو متوترًا ويهز قدمه.");
    if (B.puzzle > 50) L.push(f ? "ملامحها حائرة، كأن شيئًا يشغل بالها." : "ملامحه حائرة، كأن شيئًا يشغل باله.");
    if (B.mood > 82) L.push(f ? "تبدو مبتهجة." : "يبدو مبتهجًا."); else if (B.mood < 28) L.push(f ? "تبدو حزينة." : "يبدو حزينًا.");
    if (B.hygiene < 25) L.push(f ? "تبدو غير مرتبة." : "يبدو غير مرتب.");
  }
  var W = nvWornL(S).filter(function (z) { return !NV_HIDEK.test(nvClKind(z)); }).map(nvBaseName);
  if (W.length) L.push((f ? "ترتدي: " : "يرتدي: ") + W.join("، ") + ".");
  var Cr = nvCarry(S).filter(function (z) { return z && !FUGONE[z]; }).map(nvBaseName);
  if (Cr.length) L.push((f ? "تحمل: " : "يحمل: ") + Cr.join("، ") + ".");
  if (!SET.dev) L.push("<span style='color:#9aa'>" + (f ? "للحديث معها" : "للحديث معه") + " استعمل زر Talk.</span>");
  return L.map(function (t, i) { return i == L.length - 1 && !SET.dev ? t : nvEsc(t); });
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
  var B = S.b, J = S.job, now = absMin(), h = "<h4><span>" + nvEsc(S.name) + " · وضع المطوّر</span><button id='nvDevX'>إغلاق</button></h4>";
  h += "<div class='t'>النشاط: " + nvEsc(nvGv(S, nvAct(S))) + (J ? " <span style='color:#888'>(" + J.id + " " + (J.i + 1) + "/" + J.s.length + ")</span>" : "") + "</div>";
  h += "<div class='t'>المكان: " + nvEsc(S.away ? (S.awayTxt || "خارج البيت") : nvPlaceOf(S.e)) + " · الجدول: " + nvEsc(nvSlotName(S)) + (S.fit ? " · اللباس: " + nvEsc(S.fit) : "") + "</div>";
  if (S.next && S.next.length) h += "<div class='t'>بعدها: " + S.next.map(function (q) { return q.id; }).join("، ") + "</div>";
  if (S.ask && S.ask.t != null && now - S.ask.t <= (S.ask.life || NVD.askMin)) h += "<div class='t'>ينتظر جوابًا: " + nvEsc(S.ask.k) + "</div>";
  if (NV_CONV && NV_CONV.who.indexOf(S) >= 0) h += "<div class='t'>في حوار عائلي: " + nvEsc(NV_CONV.T.id) + "</div>";
  NV_BARS.forEach(function (q) {
    if (q[0] == "g") { h += "<div class='g'>" + q[1] + "</div>"; return; }
    var v = B[q[0]];
    if (q[0] == "bt") h += nvBarRow(q[2], q[1], (v - 34) / 6 * 100, false, v.toFixed(1) + "°");
    else h += nvBarRow(q[2], q[1], v, !!q[3]);
  });
  var R = nvRel(S, NV_ST);
  h += "<div class='g'>مع ستيفن</div>" + nvBarRow("heart", "القرب", R.c) + nvBarRow("key", "الثقة", R.t) + nvBarRow("star", "الاحترام", R.r) + nvBarRow("annoy", "الانزعاج", R.a, true);
  h += "<div class='g'>العائلة والأصدقاء</div>";
  Object.keys(S.rel).forEach(function (w) { if (w == NV_ST) return; var r = S.rel[w]; h += "<div class='t'>" + nvEsc(nvKin(S, w)) + ": قرب " + Math.round(r.c) + " · ثقة " + Math.round(r.t) + " · احترام " + Math.round(r.r) + " · انزعاج " + Math.round(r.a) + "</div>"; });
  h += "<div class='g'>الإدراك</div><div class='t'>" + PXI("eye", 1.6) + " يرى: " + nvEsc(S.sees && S.sees.length ? S.sees.map(function (n) { return nvKin(S, n); }).join("، ") : "لا أحد") + (S.seesW && S.seesW.length ? " · ومن خلف الزجاج: " + nvEsc(S.seesW.map(function (n) { return nvKin(S, n); }).join("، ")) : "") + "</div>";
  if (S.heard) h += "<div class='t'>" + PXI("talk", 1.2) + " آخر ما سمع (" + nvHM(S.heard.t) + "، وضوح " + Math.round(S.heard.c * 100) + "%): " + nvEsc(S.heard.x || "صوت غير مفهوم") + "</div>";
  var W = nvWornL(S).map(nvBaseName), Cr = nvCarry(S).filter(function (z) { return z && !FUGONE[z]; }).map(nvBaseName);
  h += "<div class='g'>" + PXI("hand", 1.6) + " اللباس واليدان</div><div class='t'>يلبس: " + nvEsc(W.join("، ") || "—") + "</div><div class='t'>يحمل: " + nvEsc(Cr.join("، ") || "لا شيء") + "</div>";
  var PL = nvPlanL(S), D = S.day || { done: {} };
  h += "<div class='g'>جدول اليوم</div>";
  PL.slice(0, 18).forEach(function (q) { var cur = now >= q.a && now < q.b; h += "<div class='t' style='" + (cur ? "color:#A9D6B4" : D.done[q.k] ? "color:#777" : "") + "'>" + nvHM(q.a) + "–" + nvHM(q.b) + " " + nvEsc(q.k) + (D.done[q.k] ? " (تم)" : "") + "</div>"; });
  var an = S.mem.filter(function (m) { return m.k == "anom"; }).slice(-3).reverse();
  if (an.length) { h += "<div class='g'>ما يستغربه</div>"; an.forEach(function (m) { h += "<div class='m'><b>" + nvHM(m.t) + "</b> " + nvEsc(m.x) + "</div>"; }); }
  h += "<div class='g'>" + PXI("mem", 1.6) + " الذاكرة (" + S.mem.length + ")</div>";
  S.mem.slice(-10).reverse().forEach(function (m) { h += "<div class='m'><b>" + nvHM(m.t) + "</b> " + nvEsc(m.x) + "</div>"; });
  el.innerHTML = h;
  var xb = document.getElementById("nvDevX"); if (xb) xb.onclick = function () { NV_DEV = null; el.className = ""; };
}

// ---------------------------------------------------------------------
// 64) الحفظ في ملف مستقل (thornfield_npc.json) والتحميل — الإصدار 2 لكل أفراد العائلة
// ---------------------------------------------------------------------
var NV_SVK = ["day", "away", "awayK", "awayTxt", "backAt", "wk", "cd", "lit", "fit", "appt", "said", "odd", "conv", "backT", "leftT", "outTrip",
  "didP", "sawPP", "helpP", "rdl", "pGoing", "want", "lastShop", "wudu", "fajrUp", "amPrev", "lastRec", "cooked", "drawP", "isdalOn", "wetTowel", "cantWrite", "unfl",
  "reminded", "heardP", "mat", "matId", "lastSaid", "saidT", "toStT", "sulk", "pain", "wokeBy", "wokeT", "heard", "mealK"];
function nvSaveObj() {
  var o = { v: NV_VER, t: Math.round(absMin()), npc: {}, heard: NV_HEARD, cv: NV_CONVDONE, gf: { d: NV_GF.d, k: NV_GF.k } };
  Object.keys(NV).forEach(function (k) {
    var S = NV[k], b = {}, x = {};
    Object.keys(S.b).forEach(function (q) { b[q] = Math.round(S.b[q] * 100) / 100; });
    NV_SVK.forEach(function (q) { if (S[q] !== undefined && S[q] !== null) x[q] = S[q]; });
    o.npc[k] = { b: b, rel: S.rel, mem: S.mem, seen: S.seen, lsp: S.lastSawP, x: x, pos: nvPosOf(S) };
  });
  return o;
}
// المكان والوضعية لحظة الحفظ: يرجع كل واحد حيث كان (جالسًا على كرسيه، نائمًا في سريره، واقفًا في الطابور…)
function nvPosOf(S) {
  var e = S.e; if (S.away || e.away) return null;
  var p = { x: Math.round(e.x * 10) / 10, y: Math.round(e.y * 10) / 10, f: e.floor || 0, d: e.dir || "S" };
  var T = e.path && e.path.length ? e.path[e.path.length - 1] : null; if (T) { p.tx = T.x; p.ty = T.y; p.tf = T.f || 0; }
  if (e.seat && e.seat.fu) p.seat = e.seat.fu.id;
  if (e.fuBed && e.fuBed.o) { p.bed = e.fuBed.o.id; p.how = e.fuBed.q && e.fuBed.q.how; p.cov = e.fuBed.q && e.fuBed.q.cov ? 1 : 0; }
  if (e.asleep) p.sl = 1;
  if (e.pose && !p.seat && !p.bed) p.pose = e.pose;
  if (e.preSit) p.pre = { x: e.preSit.x, y: e.preSit.y };
  return p;
}
function nvNpcBare(S) { return !nvWornL(S).some(function (z) { var k = fuIK(z); return k && k != "under" && k != "socks" && k != "bra"; }); }
// حفظ قديم كُتب وستيفن في بيت الجيران: أسماء القطع فيه مبدّلة بين البيتين
function nvPosFu(id, b) { var o = FUID[id], z; if (!o || !b || o.b == b.id) return id; z = id.replace(/^(rk_|kf_)/, ""); return FUID[z] && FUID[z].b == b.id ? z : id; }
function nvPosRestore(S, p) {
  var e = S.e; if (!p || S.away || typeof p.x != "number" || typeof p.y != "number") return false;
  var f = p.f || 0, b = bAt(p.x, p.y); if (p.seat) p.seat = nvPosFu(p.seat, b); if (p.bed) p.bed = nvPosFu(p.bed, b);
  if (b && (f >= b.fl || fuBlockAt(p.x, p.y, f)) && !p.seat && !p.bed) { if (f >= b.fl || !p.pre || bAt(p.pre.x, p.pre.y) !== b || fuBlockAt(p.pre.x, p.pre.y, f)) return false; p.x = p.pre.x; p.y = p.pre.y; p.pose = null; p.pre = null; }
  var job = S.job; nvStand(e); e.path = null; e.x = p.x; e.y = p.y; e.floor = f; e.lx = e.x; e.ly = e.y; e.dir = p.d || e.dir;
  if (p.bed && FUID[p.bed]) {
    if (p.bed == S.P.bed) { if (!nvBedIn(S, !p.sl)) nvTeleport(S, "bedSide"); }
    else if (typeof fuBedLie == "function") { fuBedLie(e, FUID[p.bed], p.how || "back", !!p.cov); e.asleep = !!p.sl; }
  } else if (p.seat && FUID[p.seat]) { nvSit(e, p.seat); }
  else if (p.pose == "sitf" || p.pose == "sit") { nvSitAt(e, p.x, p.y, p.d || "S", p.pose); if (p.pre) e.preSit = { x: p.pre.x, y: p.pre.y }; }
  else if (p.pre) { e.preSit = { x: p.pre.x, y: p.pre.y }; }   // خلف العربة: يرجع خطوة حين يمشي
  // كان يمشي إلى مكان: يكمل إليه (لا يقف في نصف الممر)
  if (p.tx != null && !e.seat && !e.fuBed) { var T = { b: bAt(p.tx, p.ty), f: p.tf || 0, x: p.tx, y: p.ty }; var pts = nvPath(e, T); if (pts) e.path = pts; }
  // كان في الحمام: الحفظ قطع ما كان يفعله، فيوقف الماء ويفتح المزلاج ويلبس ما خلعه
  if (nvInRoom(e, "gbath")) { NV_BATH = S.name; nvJobClean(S, true); if (FUS.shw) { FUS.shw = 0; fuClearCache("gbShCur"); fuClearCache("gbShower"); } }
  if (nvNpcBare(S)) { try { nvSimFit(S, S.fit && S.fit != "sleep" ? S.fit : (nvFitNow(S, absMin()) || "home")); } catch (er) {} nvLookSync(S); }
  if (job && job.id == "sleep" && e.fuBed) S.job = job; else if (job && job.id == "cart") S.job = job;
  return true;
}
function nvSave() {
  var js = ""; try { js = JSON.stringify(ctx0(nvSaveObj)); } catch (er) { try { console.error(er); } catch (e2) {} return; }
  try { localStorage.setItem("thornfield_npc", js); } catch (e) {}
  // صغير ← داخل الرابط مثل حفظ اللعبة، كبير ← Scriptable يسحبه من الصفحة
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
  if (d.seen && typeof d.seen == "object") S.seen = d.seen;
  if (typeof d.lsp == "number") S.lastSawP = d.lsp;
  var x = d.x || {};
  // حفظ npc2 القديم (أمير وحده): حقول في المستوى الأول
  if (!d.x) { if (d.day) x.day = d.day; if (d.wk) x.wk = d.wk; if (d.cd) x.cd = d.cd; if (d.lit) x.lit = d.lit; if (typeof d.uf == "number") x.unfl = d.uf; if (d.ap && typeof d.ap.a == "number") x.appt = d.ap; x.away = d.away ? 1 : 0; }
  NV_SVK.forEach(function (q) { if (x[q] !== undefined) S[q] = x[q]; });
  if (!S.day || typeof S.day.d != "number") S.day = null;
  else { S.day.chk = S.day.chk || {}; S.day.done = S.day.done || {}; S.day.pr = S.day.pr || {}; }
  if (!S.odd || typeof S.odd != "object") S.odd = { rep: [], fol: 0, folT: 0, hiT: -999, withT: -999, bath: 0 };
  if (!Array.isArray(S.odd.rep)) S.odd.rep = [];
  if (!S.said || typeof S.said != "object") S.said = {};
  if (!S.cd || typeof S.cd != "object") S.cd = {};
  if (!S.lit || typeof S.lit != "object") S.lit = {};
  S.away = S.away ? 1 : 0; S.plan = null; S.ask = null; S.job = null; S.next = null; S.susp = null;
}
// ما على الشخص وما في يده لحظة الحفظ: يُحفظ مكان كل غرض قبل أن يوضع في موضعه، ثم يعود إليه ما كان عليه
function nvKit(S) { var o = {}; Object.keys(FUC).forEach(function (c) { FUC[c].s.forEach(function (s, i) { s.slots.forEach(function (z) { if (z) o[z] = [c, i, FUPOS[z]]; }); }); }); return { w: o, fit: S.fit }; }
function nvKitBack(S, q) {
  var K = NV_CTK[S.P.voice], L = {};
  [K.w].concat(nvHomeE(S.e) ? [] : [K.c]).forEach(function (c) { FUC[c].s[0].slots.forEach(function (z) { if (z) L[z] = 1; }); Object.keys(q.w).forEach(function (z) { if (q.w[z][0] == c) L[z] = 1; }); });
  Object.keys(L).forEach(function (z) { var h = q.w[z]; if (!h || !PKDEF[z] || FUGONE[z] || nvHeldByPl(z)) return; nvTake(z); nvPut(z, h[0], h[1]); if (h[2]) FUPOS[z] = h[2]; });
  if (q.fit) S.fit = q.fit; nvLookSync(S);
}
function nvInit() {
  NV = {}; NV_OWNS = {}; NV_BUB.forEach(function (B) { B.el.remove(); }); NV_BUB = []; NV_Q = [];
  NV_CONV = null; NV_PH = null; NV_MEAL = null; NV_PMEAL = null; NV_TEA = null; NV_JAMA = null; NV_CART = null; NV_BATH = ""; NV_TO = ""; NV_ACT = null; NV_DEV = null;
  NV_GF = { d: -1, k: {}, next: 0 }; NV_CONVDONE = { d: -1, k: {} };
  var sv = NV_SAVED; if (!sv) { try { var ls = localStorage.getItem("thornfield_npc"); if (ls) sv = JSON.parse(ls); } catch (er) { sv = null; } }
  if (sv && !(sv.v == NV_VER || sv.v == 1)) sv = null;
  var now = absMin(), L = [];
  NV_ORDER.forEach(function (n) {
    var P = NV_DEFS[n], e = fuNPC(n); if (!e) return;
    nvCtFor(P);
    var S = nvNew(P, e); NV[n] = S; NV_OWNS[n] = 1; e.away = false;
    if (sv && sv.npc && sv.npc[n]) nvLoadInto(S, sv.npc[n]);
    nvDayAt(S, nvD0(now));
    nvWearInit(S);
    L.push(S);
  });
  // ما كان أمير يحمله في حاوية npc2 القديمة ينتقل إلى يديه في الحاوية الجديدة
  if (FUC.nvAmCarry && NV_CTK.amir) FUC.nvAmCarry.s[0].slots.forEach(function (z, i) { if (z) { FUC.nvAmCarry.s[0].slots[i] = null; nvPut(z, NV_CTK.amir.c, 0); } });
  if (sv && sv.heard && typeof sv.heard == "object") NV_HEARD = sv.heard;
  if (sv && sv.cv && sv.cv.k) NV_CONVDONE = sv.cv;
  if (sv && sv.gf && sv.gf.k) { NV_GF.d = sv.gf.d; NV_GF.k = sv.gf.k; }
  // سجادة بقيت مفروشة لحظة الحفظ تعود إلى مكانها (لا صلاة جارية بعد التحميل)
  NV_SKIPPING = 1;
  try { L.forEach(function (S) { if (S.mat != null) nvMatFold(S, true); }); } catch (er) {} finally { NV_SKIPPING = 0; }
  var gap = sv && typeof sv.t == "number" ? now - sv.t : 0;
  if (sv && gap >= 20 && gap < 4320) { L.forEach(function (S) { S.t = sv.t; }); nvSkip(sv.t, gap); }   // ملف الشخصيات أقدم من حفظ اللعبة: يُحاكى الفرق
  else if (!sv && nvTm(now) >= 200) { var g0 = Math.min(240, nvTm(now) - 180); L.forEach(function (S) { S.t = now - g0; }); nvSkip(now - g0, g0); } // لعبة جديدة: عاشت العائلة ليلتها وفجرها قبل أن يفتح ستيفن عينيه
  else L.forEach(function (S) { S.t = now; var ps = sv && gap < 20 && sv.npc && sv.npc[S.name] && sv.npc[S.name].pos, aw = gap < 20 && S.away, kt = (ps || aw) && nvKit(S); nvPlaceNow(S); if (ps || aw) try { if (aw ? S.away : nvPosRestore(S, ps)) nvKitBack(S, kt); } catch (er) { try { console.error(er); } catch (e2) {} } });
  L.forEach(function (S) {
    nvLookSync(S);
    nvMem(S, "act", sv && sv.npc && sv.npc[S.name] ? "(تحميل الحفظ عند " + nvHM(now) + ")" : "بدأتُ يومي في بيت نجيم.", { s: sv ? 0 : 0.1 });
  });
}
var _resetNV = reset;
reset = function () { SV_RS = 1; try { var r = _resetNV.apply(this, arguments); try { nvInit(); svSeats(); svDrops(); } catch (er) { try { console.error(er); } catch (e2) {} } return r; } finally { SV_RS = 0; svCtx(); } }; // الفتح كله في بيت نجيم، ثم يُختار البيت الذي فيه ستيفن

// ---------------------------------------------------------------------
// 66) المطبخ العربي (v89): ليلى تعرف وصفات البيت (مكوّناتها وأدواتها وخطواتها) وتطبخها بأكل حقيقي في القدر،
//     ويذوق أهل البيت ما يُعطى لهم وما على السفرة: يمدحونه أو يعيبونه أو يرفضونه (محروق، فاسد، سام، نيّئ، محرّم…)
// ---------------------------------------------------------------------
var AR_PARENT = { karim: 1, layla: 1 };
function arNvBad(id) { return typeof frBad == "function" && frBad(id); }
// وزن المتوفر من غرض واحد بالغرام (الدجاجة المجمّدة لا سجلّ وزن لها: 1.2 كغ)
function arKeyW(id) {
  var k = igKey(id); if (k == "kt_chicken") { var s = FUST[id] || {}; return s.g != null ? s.g : 1200; }
  if (igRec(id)) return igLeftG(id); var a = hmAmt(id); return a == null ? 1 : a;
}
function arUseW(id, g) {
  if (igKey(id) == "kt_chicken") { var l = arKeyW(id) - g; if (l <= 40) { nvEatUp(id); return; } fuSt(id).g = Math.round(l); return; }
  if (igRec(id)) { igUseG(id, g); return; } var a = hmAmt(id); if (a != null) fuSt(id).amt = Math.max(0, Math.round((a - g) * 10) / 10); else nvEatUp(id);
}
function arIds(k) { return nvItems(k).filter(function (z) { return !nvBad(z) && !nvHeldByPl(z) && arKeyW(z) > 0.3; }); }
function arTotal(k) { return arIds(k).reduce(function (t, z) { return t + arKeyW(z); }, 0); }
// أي بديل من بدائل المكوّن يكفي؟ (والأقل بقليل يمشي: 9 من 10)
function arIngKey(u) { var ks = String(u[0]).split("|"); for (var i = 0; i < ks.length; i++) if (arTotal(ks[i]) >= u[1] * 0.9) return ks[i]; return null; }
function arOpt(u) { return !!u[2] || !!NV_OPTSP[String(u[0]).split("|")[0]]; }
// الأداة: غرضها الحقيقي في البيت، لا في يد ستيفن
function arToolHave(t) {
  if (t == "blender") return true; var T = AR_TOOLS[t]; if (!T) return true;
  for (var i = 0; i < T[1].length; i++) { var L = nvItems(T[1][i]).filter(function (z) { var s = FUST[z] || {}; if (nvHeldByPl(z)) return false; if (t == "pot" || t == "pan" || t == "tray" || t == "cakepan") return !s.nvDish && !(s.mx && !s.nvServ) && !s.cake; return true; }); if (L.length) return L[0]; }
  return null;
}
function arMissing(r) {
  var ing = [], tool = [];
  r.ing.forEach(function (u) { if (!arIngKey(u) && !arOpt(u)) ing.push(u); });
  r.tools.forEach(function (t) { if (!arToolHave(t)) tool.push(arToolName(t)); });
  return { ing: ing, tool: tool };
}
function arCanCook(r) { var m = arMissing(r); return !m.ing.length && !m.tool.length; }
function arShopIng(S, list) { list.forEach(function (u) { var k = String(u[0]).split("|")[0]; nvWantBuy(S, k); }); }
// ---- أطباق الغداء التي تعرفها ليلى: من الوصفات نفسها ----
NV_REC = {};
Object.keys(AR_REC).forEach(function (k) { var r = AR_REC[k]; if (/^(rice|grain|stew|main)$/.test(r.cat)) NV_REC[k] = r; });
nvRecOK = function (r) { return arCanCook(r); };
nvRecPick = function (S, d0) {
  var L = Object.keys(NV_REC).filter(function (k) { return arCanCook(NV_REC[k]); }), hist = S.recHist || [], last = S.lastRec || "", dw = nvDow(d0), wx = nvWxCache();
  arPlanDish(S, d0);
  if (!L.length) return null;
  var lc = NV_REC[last] ? NV_REC[last].cat : "";
  var sc = L.map(function (k) { var r = NV_REC[k], v = nvRoll("rec|" + k + "|" + d0) * 3; if (k == last) v -= 5; if (hist.indexOf(k) >= 0) v -= 2; if (r.cat == lc) v -= 0.8; if (r.win && (season == 3 || wx.cold)) v += 2.5; if (r.week && (dw == 5 || dw == 6)) v += 2.5; if (r.week && dw < 5) v -= 1.5; if (S.dishPlan && S.dishPlan.k == k) v += 4; return [k, v]; });
  sc.sort(function (a, b) { return b[1] - a[1]; }); return sc[0][0];
};
// كل يومين تقريبًا تشتهي طبقًا ينقصه شيء فتكتب ناقصه في قائمة المشتريات، وتطبخه حين يتوفر
function arPlanDish(S, d0) {
  if (!S || S.P.voice != "layla" || S._sim || (S.dishPlan && d0 - S.dishPlan.d < 2880)) return;
  var L = Object.keys(AR_REC).filter(function (k) { return AR_REC[k].cat != "drink" && !arMissing(AR_REC[k]).tool.length && arMissing(AR_REC[k]).ing.length; });
  if (!L.length) return; var k = L[Math.floor(nvRoll("plan|" + d0) * L.length) % L.length];
  S.dishPlan = { k: k, d: d0 }; arShopIng(S, arMissing(AR_REC[k]).ing);
  nvMem(S, "obs", "أنوي طبخ " + AR_REC[k].n + " قريبًا، وسأشتري ما ينقصها.", { s: 0.3 });
}
// استهلاك المكوّنات من أغراضها الحقيقية، وتسجيل ما دخل القدر
nvRecUse = function (S, r) {
  var miss = [], parts = [];
  r.ing.forEach(function (u) {
    var k = arIngKey(u); if (!k) { if (!arOpt(u)) miss.push(String(u[0]).split("|")[0]); return; }
    var need = u[1], L = arIds(k);
    for (var i = 0; i < L.length && need > 0.2; i++) { var q = Math.min(need, arKeyW(L[i])); arUseW(L[i], q); need -= q; }
    var rec = k == "kt_chicken" ? "ig_wchick" : (IG_ALIAS[k] || k); if (IG[rec]) parts.push({ k: rec, g: u[1] - Math.max(0, need) });
    if (nvLow(k)) nvWantBuy(S, k);
  });
  miss.forEach(function (k) { nvWantBuy(S, k); });
  S.arParts = parts; return miss;
};
// ---- ما يخرج من القدر: المكوّنات مطبوخة بوزنها بعد الطبخ ----
function arDishParts(r, parts, ck) {
  var out = [], water = r.wat || 0;
  parts.forEach(function (p) {
    var D = IG[p.k]; if (!D) return; var g = p.g;
    if (D.dry || D.cat == 3 || D.cat == 5) { if (r.cat != "stew") { var add = Math.min(water, g * 1.4); g += add; water -= add; } else g += Math.min(water * 0.2, g); }
    out.push({ k: p.k, f: p.k == "kt_onion" || p.k == "kt_tom" || p.k == "kt_potato" ? 3 : 0, g: Math.round(g * 10) / 10, ck: D.liq || D.cat == 9 ? Math.min(1, ck) : ck });
  });
  if (r.cat == "stew" || r.m == "drink" || r.m == "tea") { var w = Math.round((r.wat || 0) * (r.cat == "stew" ? 0.6 : 0.9)); if (w > 0) out.push({ k: "kt_water", f: 0, g: w, ck: ck }); }
  return out;
}
function arFit(parts, cap) { var v = 0; parts.forEach(function (p) { v += igVol1(p); }); if (v > cap) parts.forEach(function (p) { p.g = Math.round(p.g * cap / v * 10) / 10; }); return parts; }
function arSum(parts) { return parts.reduce(function (t, p) { return t + p.g; }, 0); }
// قدر أو مقلاة أو صينية أو قالب نظيف وفارغ (وإلا يُغسل من الحوض)
function arVesGet(S, kind) {
  var ok = function (z) { var s = FUST[z] || {}; return !s.dirty && !s.nvDish && !s.mx && !s.cake && !nvHeldByPl(z); };
  var keys = AR_TOOLS[kind] ? AR_TOOLS[kind][1] : [], id = null;
  keys.some(function (k) { id = nvItems(k).filter(ok)[0] || null; return !!id; });
  if (!id) keys.some(function (k) { var z = nvItems(k).filter(function (q) { var s = FUST[q] || {}; return !nvHeldByPl(q) && !s.nvDish && !s.cake && !(s.mx && !s.nvServ); })[0]; if (z) { nvWashOne(S, z); id = z; } return !!z; });
  if (id) nvGrab(S, id); return id;
}
var _nvPotGetAR = nvPotGet;
nvPotGet = function (S, pref) { var id = _nvPotGetAR(S, pref); if (id && (FUST[id] || {}).mx) { var L = nvItems("kt_pot").filter(function (z) { var s = FUST[z] || {}; return !s.mx && !s.nvDish && !nvHeldByPl(z); }); if (L[0]) { if (!nvFind(id)) nvDrop(S, id, "ktCounter", 9); nvGrab(S, L[0]); return L[0]; } } return id; };
var _nvWashOneAR = nvWashOne;
nvWashOne = function (S, id) { _nvWashOneAR(S, id); var s = fuSt(id); delete s.mx; delete s.wetMx; delete s.mxD; delete s.blended; delete s.nvServ; delete s.nvCooked; delete s.cake; delete s.arBurn; };
// أداة استُعملت: وسخة في الحوض
function arDirtyTool(S, t) { var T = AR_TOOLS[t]; if (!T || /^(pot|pan|tray|cakepan|platter|teapot|tglass|blender|canop)$/.test(t)) return; var z = arToolHave(t); if (z) nvDirty(z); }
function arListTxt(a) { return a.length ? a.join(" و") : ""; }
function arBurnerIdx(pot) { return nvOnStove(pot); }
// ---- الطبخ: المكوّنات ثم الأدوات ثم اللوح والخلط ثم النار أو الفرن ثم السفرة ----
nvJobCook = function (S, rk, o) {
  var R = AR_REC[rk]; if (!R) return null; o = o || {};
  var main = !o.treat && R.cat != "sweet" && R.cat != "drink" && R.cat != "salad";
  var tl = arToolList(R).join(" و"), heat = R.m == "pot" || R.m == "pan" || R.m == "drink" || R.m == "tea", oven = R.m == "oven" || R.m == "cake";
  var vk = R.m == "pan" ? "pan" : R.m == "oven" ? "tray" : R.m == "cake" ? "cakepan" : R.m == "cold" ? (R.id == "hummus" || R.id == "mtabbal" ? "bowl" : "mbowl") : "pot";
  var steps = [
    nvD(function (S2, J) {
      var m = arMissing(R);
      if (m.ing.length || m.tool.length) {
        arShopIng(S2, m.ing);
        nvSay(S2, nvLine2(S2, "food_cant", { d: R.n, x: arListTxt(m.ing.map(function (u) { return arIName(u[0]); }).concat(m.tool)) }), 1);
        nvMem(S2, "obs", "أردتُ طبخ " + R.n + " وينقصني: " + arListTxt(m.ing.map(function (u) { return arIName(u[0]); }).concat(m.tool)) + ".", { s: 0.5 });
        if (NV_MEAL && NV_MEAL.rec == rk) NV_MEAL = null;
        return "end";
      }
      if (!o.treat) NV_MEAL = { k: o.mealK || S2.mealK || "lunch", st: "prep", t: absMin(), by: S2.name, eat: {}, n: R.n, rec: rk, tea: 0 };
      nvMem(S2, "act", "بدأتُ أطبخ " + R.n + ". الأدوات: " + tl + ".", { s: 0.2 });
      return true; }),
    nvG("pantry", "تُخرج المكوّنات"),
    nvW(1, "تُخرج المكوّنات من الرف"),
    nvG("fridge", "تُخرج ما في الثلاجة"),
    nvD(function (S2, J) { nvSnd("fridge", S2.e); nvRecUse(S2, R); J.rk = rk; J.parts = S2.arParts || []; return true; }),
    nvG("fu:ktEast", "تأخذ " + R.tools.slice(0, 3).map(arToolName).join(" و")),
    nvW(0.6, "تأخذ الأدوات")
  ];
  if (R.tools.indexOf("board") >= 0 || R.tools.indexOf("knife") >= 0) steps.push(nvG("kcount", "تقطّع على اللوح"), nvD(function (S2) { nvSnd("key", S2.e); arDirtyTool(S2, "board"); arDirtyTool(S2, "knife"); return true; }), nvW(4, "تقطّع المكوّنات على اللوح بالسكين"));
  if (R.tools.indexOf("whisk") >= 0 || R.tools.indexOf("mbowl") >= 0 && R.m != "cold") steps.push(nvG("kcount", "تخلط في الوعاء"), nvW(3, R.tools.indexOf("whisk") >= 0 ? "تخفق الخليط بالخفّاقة" : "تخلط المكوّنات في الوعاء"), nvD(function (S2) { arDirtyTool(S2, "mbowl"); arDirtyTool(S2, "whisk"); return true; }));
  if (R.tools.indexOf("blender") >= 0) steps.push(nvG("kcount", "تشغّل الخلاط"), nvD(function (S2) { nvSnd("key", S2.e); return true; }), nvW(2, "تخلط بالخلاط"));
  steps.push(nvG(vk == "pot" || vk == "pan" ? "fu:ktCounterB" : "fu:ktEast", "تأخذ " + (vk == "pan" ? "المقلاة" : vk == "tray" ? "صينية الفرن" : vk == "cakepan" ? "قالب الكيك" : vk == "bowl" || vk == "mbowl" ? "الوعاء" : "القدر")),
    nvD(function (S2, J) { J.pot = arVesGet(S2, vk); if (!J.pot) { nvSay(S2, nvLine2(S2, "food_cant", { d: R.n, x: arToolName(vk) + " نظيف" }), 1); if (NV_MEAL && NV_MEAL.rec == rk) NV_MEAL = null; return "end"; } return true; }, "تأخذ الوعاء"));
  if (heat) {
    if (R.wat) steps.push(nvG("ksink", "تملأ ماءً"), nvD(function (S2, J) { if (!nvTap(S2, "ktTap", 1)) return "end"; wtDraw(Math.min(3000, R.wat) / 1000, !wtCold()); fuSt(J.pot).nvWat = Math.min(3000, R.wat); return true; }, "تملأ القدر ماءً"), nvW(1, "تملأ القدر ماءً"), nvD(function (S2) { nvTap(S2, "ktTap", 0); return true; }));
    steps.push(nvG("stove", "تضعه على النار"),
      nvD(function (S2, J) { J.bur = nvBurnerOn(S2, J.pot, R.m == "pan" ? 2 : 2); if (!J.bur) { nvSay(S2, nvLine2(S2, "food_nobur", { d: R.n }), 1); return false; } fuSt(J.pot).nvDish = { k: rk, n: R.n, por: 0, t: absMin(), cook: 0 }; fuSt(J.pot).arRk = rk; fuSt(J.pot).arParts = J.parts; J.t0 = absMin(); FUICO2 = {}; return true; }, "تطبخ " + R.n),
      nvW(Math.round(R.min * 0.4), "تطبخ " + R.n),
      nvG("stove", "تحرّك بالمغرفة"),
      nvD(function (S2) { nvSnd("key", S2.e); return true; }),
      nvW(function (S2, J) { return Math.max(1, R.min - (absMin() - J.t0) - 1); }, "تنتظر حتى ينضج " + R.n),
      nvG("stove", "تطفئ النار"),
      nvD(function (S2, J) {
        var i = arBurnerIdx(J.pot);
        if (i < 0) { nvSay(S2, nvLine2(S2, "food_gone", { d: R.n }), 1); if (NV_MEAL && NV_MEAL.rec == rk) NV_MEAL = null; return "end"; }
        if (!FUS["b" + (i + 1)] && !J.relit) { J.relit = 1; J.t0 = absMin() + 8 - R.min; FUS["b" + (i + 1)] = 2; fuClearCache("ktStove"); nvSay(S2, nvLine2(S2, "food_off", { d: R.n }), 1); J.wt = absMin() + 8; return false; }
        if (J.wt && absMin() < J.wt) return false;
        nvBurnerOff(S2, J.pot); return true; }, "تطفئ النار"));
  } else if (oven) {
    steps.push(nvG("stove", "تُشعل الفرن"),
      nvD(function (S2, J) {
        var C = FUC.ktStove.s[4]; if (C.slots.filter(function (z) { return z; }).length) { if (J.ow == null) { J.ow = 1; nvSay(S2, nvLine2(S2, "food_oven", { d: R.n }), 1); } return false; }
        nvTake(J.pot); C.slots = [J.pot]; FUS.oven = 1; FUS.ovT = 10; fuClearCache("ktStove"); nvSnd("gas", S2.e);
        var s = fuSt(J.pot); s.nvDish = { k: rk, n: R.n, por: 0, t: absMin(), cook: 0 }; if (R.m == "cake") s.cake = arCakeObj(R, J.parts); s.arRk = rk; s.arParts = J.parts; J.t0 = absMin(); FUICO2 = {}; return true; }, "تخبز " + R.n),
      nvW(function () { return R.min - 2; }, "تنتظر " + R.n + " في الفرن"),
      nvG("stove", "تنظر إلى الفرن"),
      nvD(function (S2, J) {
        if (FUC.ktStove.s[4].slots.indexOf(J.pot) < 0) { nvSay(S2, nvLine2(S2, "food_gone", { d: R.n }), 1); return "end"; }
        var c = (FUST[J.pot] || {}).cake;
        if (c && c.bake < 0.85 && !J.relit) { J.relit = 1; J.t0 = absMin() + 12 - R.min; FUS.oven = 1; FUS.ovT = 10; nvSay(S2, nvLine2(S2, "food_off", { d: R.n }), 1); J.wt = absMin() + 12; return false; }
        if (J.wt && absMin() < J.wt) return false;
        FUS.oven = 0; var C = FUC.ktStove.s[4]; C.slots = []; nvPut(J.pot, NV_CTK[S2.P.voice].c, 0); fuClearCache("ktStove"); return true; }, "تُخرج " + R.n + " من الفرن"));
  } else {
    steps.push(nvG("kcount", "ترتّب " + R.n), nvW(Math.max(3, Math.round(R.min * 0.4)), "تحضّر " + R.n), nvD(function (S2, J) { J.t0 = absMin() - R.min; return true; }));
  }
  steps.push(nvD(function (S2, J) {
    var V = fuSt(J.pot); delete V.arRk; delete V.arParts; J.done = 1; var late = absMin() - (J.t0 || absMin()) - R.min - 3;
    var ck = (R.m == "cold" || R.cat == "salad") ? 0 : (heat || oven) && late > 14 ? 1.75 : (heat || oven) && late > 7 ? 1.45 : 1;
    if (R.m == "cake") {
      var c = V.cake || arCakeObj(R, J.parts); c.bake = Math.max(c.bake, ck > 1 ? ck - 0.1 : 1); c.hot = absMin() + 20; delete V.nvDish;
      var pl = arVesGet(S2, "platter") || nvPlate(S2);
      if (pl) { var Q = fuSt(pl); c.g = Math.round(c.g * 0.88); c.cut = 1; c.left = 8; Q.cake = c; Q.nvServ = 1; delete V.cake; nvDirty(J.pot); nvToTable(S2, pl); J.dishId = pl; }
      else { V.cake = c; nvDrop(S2, J.pot, "ktCounter", 0); J.dishId = J.pot; }
      nvSay(S2, nvLine2(S2, ck >= 1.6 ? "food_myburn" : "food_cakeReady", { d: R.n }), 1);
    } else {
      var parts = arFit(arDishParts(R, J.parts || [], ck), Math.max(0.3, igCap(J.pot) * 0.95));
      if (R.m == "drink" || R.m == "tea") { arPourDrinks(S2, J.pot, parts); J.dishId = null; delete V.nvDish; nvDirty(J.pot); }
      else {
        V.mx = parts; V.mxD = 1; V.nvCooked = 1; V.dirty = 0; var por = R.por;
        V.nvDish = { k: rk, n: R.n, por: por, pg: Math.round(arSum(parts) / por), t: absMin(), cook: 1 };
        if (!heat || !main) nvToTable(S2, J.pot);
        J.dishId = J.pot; if (ck >= 1.6) nvSay(S2, nvLine2(S2, "food_myburn", { d: R.n }), 1);
      }
      igChange(); igRepaint(J.pot);
    }
    R.tools.forEach(function (t) { if (t == "ladle" || t == "spoon" || t == "spat" || t == "tspoon" || t == "grater" || t == "colander" || t == "peeler" || t == "rollpin" || t == "mcup") arDirtyTool(S2, t); });
    if (NV_MEAL && NV_MEAL.rec == rk) NV_MEAL.pot = J.dishId;
    S2.lastRec = rk; S2.recHist = [rk].concat(S2.recHist || []).slice(0, 4); if (S2.dishPlan && S2.dishPlan.k == rk) S2.dishPlan = null;
    S2.cooked = (S2.cooked || 0) + 1; FUICO2 = {}; return true; }, main ? "تطبخ " + R.n : "تحضّر " + R.n));
  if (main) steps.push(nvG("fu:ktEast", "تأخذ الصحون"),
    nvD(function (S2) { for (var i = 0; i < 5; i++) { var pl = nvPlate(S2); if (pl) nvToTable(S2, pl); } var p = nvItem("kt_pita") || nvItem("kt_toastbag"); if (p) nvToTable(S2, p); return true; }),
    nvG("fu:ktTable", "تجهّز السفرة"),
    nvD(function (S2) { if (!NV_MEAL) return true; nvCallMeal(S2, NV_MEAL.k); nvMem(S2, "act", "طبختُ " + R.n + " وناديتُ الجميع.", { s: 0.3 }); return true; }));
  else steps.push(nvG("fu:ktTable", "تضع " + R.n + " على السفرة"),
    nvD(function (S2, J) { NV_TREAT = { t: absMin(), n: R.n, id: J.dishId, got: {} }; nvSay(S2, nvLine2(S2, "food_treat", { d: R.n }), 2); nvMem(S2, "act", "حضّرتُ " + R.n + " ووضعتُها على السفرة.", { s: 0.3 }); return true; }));
  return nvJob("cook", "تطبخ " + R.n, nvLitIn(S, "kitchen").concat(steps).concat(main ? [] : nvLitOut(S, "kitchen")), { sticky: 1 });
};
var NV_TREAT = null;
function arCakeObj(R, parts) {
  var T = {}, g = 0; (parts || []).forEach(function (p) { var D = IG[p.k]; if (!D) return; g += p.g; var nu = D.nu || {}; for (var k in nu) T[k] = (T[k] || 0) + nu[k] * p.g / 100; });
  var nu100 = {}; for (var kk in T) nu100[kk] = T[kk] / Math.max(1, g) * 100;
  return { bake: 0, g: Math.round(g) || 800, nu: nu100, choc: R.choc ? 1 : 0, bp: 1, van: 1, frost: "", top: [], cut: 0, left: 8 };
}
// المشروبات الساخنة والباردة: تُصبّ في استكانات نظيفة على السفرة
function arPourDrinks(S, pot, parts) {
  var total = arSum(parts), n = 0, L = [];
  for (var i = 0; i < 6; i++) { var g = nvTGlass() || nvInCt("ktSink", function (z) { return fuIK(z) == "glass" && !(FUST[z] || {}).dirty && !(FUST[z] || {}).mx; }, 4); if (!g) break; nvToTable(S, g); L.push(g); }
  if (!L.length) return; var share = Math.min(total / L.length, 110);
  L.forEach(function (g) {
    var s = fuSt(g), cap = igCap(g) * 1000, r = Math.min(share, cap * 0.95) / Math.max(1, total);
    s.mx = parts.map(function (p) { return { k: p.k, f: p.f, g: Math.round(p.g * r * 10) / 10, ck: p.ck }; }).filter(function (p) { return p.g >= 0.1; });
    s.mxD = 1; s.wetMx = 1; s.nvServ = 1; s.blended = 1; try { igSync(g); } catch (er) {} igRepaint(g);
  });
}
// ---- الأكل: حصة من القدر (لا شيء بالسحر)، وصحن على السفرة أمام من يأكل ----
var _nvEatNowAR = nvEatNow;
nvEatNow = function (S, M) {
  if (!(M && M.pot && (M.k == "lunch" || M.k == "dinner") && FUST[M.pot] && FUST[M.pot].nvDish && FUST[M.pot].nvDish.pg)) return _nvEatNowAR(S, M);
  var D = FUST[M.pot].nvDish, out = { parts: [] }, B = S.b, kid = S.P.age < 16;
  if (!igMx(M.pot)) D.por = 0;
  if (D.por > 0) {
    var taken = igTake(M.pot, Math.min(kid ? D.pg * 0.8 : D.pg, 420)); D.por--;
    out.mx = taken; out.verdict = arJudgeParts(igContList(taken), null);
    var ok = !/^(poison|spoiled|burnt|rawmeat|haram)$/.test(out.verdict.code);
    if (ok) { out.parts.push("صحن " + D.n); B.hunger = nvC(B.hunger + (kid ? 38 : 45)); B.thirst = nvC(B.thirst + 4); out.dish = D.n; }
    else { out.refuse = out.verdict; out.mx = null; }
    fuIcoSoft();
  }
  nvBread(S, 1, out);
  var sal = nvInCt("ktTable", function (z) { var s = FUST[z]; return s && s.nvDish && s.nvDish.sal && s.nvDish.por > 0; }, 0);
  if (sal) { FUST[sal].nvDish.por--; out.parts.push("سلطة"); B.hunger = nvC(B.hunger + 4); }
  if (M.tea > 0) { M.tea -= 150; out.parts.push("كأس شاي"); B.thirst = nvC(B.thirst + 16); }
  if (B.thirst < 60) { B.thirst = nvC(B.thirst + 20); out.parts.push("ماء"); }
  return out;
};
// ======================================================================
// الحكم على أي طعام: ما هو؟ وما حاله؟ (مكوّن، وعاء فيه طعام، كيك، بيض مقلي، فطر، منظّف)
// ======================================================================
var AR_CHEM = { gb_bleach: 1, ln_det: 1, kt_dsoap: 1, kt_cspray: 1, gb_lsoap: 1, gb_shamp: 1, gb_bwash: 1 };
function arDishLabel(list) {
  var L = list.slice().sort(function (a, b) { return b.g - a.g; }).filter(function (e) { return e.D.cat != 9 && e.D.cat != 8 && e.D.key != "kt_water"; }), n = [];
  L.forEach(function (e) { var nm = e.D.name; if (n.indexOf(nm) < 0 && n.length < 2) n.push(nm); });
  if (!n.length) list.forEach(function (e) { if (n.length < 2 && n.indexOf(e.D.name) < 0) n.push(e.D.name); });
  return n.join(" و");
}
function arJudgeParts(list, id) {
  var V = { code: "good", list: list, x: "", d: arDishLabel(list), like: 6 };
  function first(f) { return list.filter(f)[0]; }
  var q;
  if (!list.length) { V.code = "empty"; return V; }
  if ((q = first(function (e) { return e.D.poison || (e.D.toxRaw && !(e.p && e.p.ck >= 0.85)); }))) { V.code = "poison"; V.x = q.D.name; return V; }
  if ((q = first(function (e) { return e.p && e.p.b; })) || (id && arNvBad(id))) { V.code = "spoiled"; V.x = q ? q.D.name : ""; return V; }
  if ((q = first(function (e) { return e.D.cat == 14 || e.D.cat == 15 || e.D.alc; }))) { V.code = "haram"; V.x = q.D.name; return V; }
  if ((q = first(function (e) { return (e.D.meat && e.D.raw && !(e.p && e.p.ck >= 0.85)) || (e.p && e.p.rawC); }))) { V.code = "rawmeat"; V.x = q.D.name; return V; }
  var mass = 0, mx = 0, dryRaw = null, salt = 0, food = 0, sweetN = 0, savory = 0;
  list.forEach(function (e) {
    var p = e.p || {}, D = e.D, c = p.ck || 0; mass += e.g;
    if (D.key == "kt_sp_salt") salt += e.g; else food += e.g;
    if (D.cat != 9 && D.cat != 8 && !D.liq && c > mx) mx = c;
    if ((D.dry || D.cat == 3 || D.cat == 5) && !D.eat && c < 0.5 && D.cat != 4) dryRaw = dryRaw || D.name;
    if (D.meat || D.cat == 3 || D.cat == 5 || D.cat == 0) savory += e.g;
    if (D.cat == 10 || D.cat == 1) sweetN += e.g;
  });
  if (mx >= 1.6) { V.code = mx >= 1.72 ? "burnt" : "burntlight"; return V; }
  if (dryRaw) { V.code = "raw"; V.x = dryRaw; return V; }
  if (list.every(function (e) { var D = e.D; return D.cat == 9 || D.pow || D.oil || (D.dry && !D.eat && !(e.p && e.p.ck >= 0.5)); })) { V.code = "inedible"; V.x = list[0].D.name; return V; }
  var sp = salt / Math.max(1, food) * 100, t = igTasteOf(list);
  if (sp > 2.5) { V.code = "salty"; return V; }
  if (!salt && savory > mass * 0.5 && mx >= 0.85 && t.salty < 2 && sweetN < mass * 0.3 && list.length > 1) { V.code = "bland"; return V; }
  var like = 6, kinds = {}; list.forEach(function (e) { if (e.D.cat != 9 && e.D.cat != 12) kinds[e.D.key] = 1; });
  if (mx >= 0.85 && mx < 1.4) like += 1.5; else if (mx >= 1.4) like -= 0.3;
  if (Object.keys(kinds).length >= 3) like += 1; if (sp >= 0.3) like += 1; if (list.some(function (e) { return e.D.cat == 9 && e.D.key != "kt_sp_salt"; })) like += 0.5;
  if (sweetN > mass * 0.4) like += 1;
  V.like = like; V.code = like >= 8.4 ? "great" : (like >= 6.4 ? "good" : "meh"); return V;
}
// الغرض: طعام؟ (يرجّع null إن لم يكن طعامًا)
function arVerdict(id) {
  if (!id || !PKDEF[id]) return null;
  var s = FUST[id] || {}, key = igKey(id), k = fuIK(id), V;
  if (AR_CHEM[key]) return { code: "chem", x: PK[key].name, d: PK[key].name, kind: "chem", list: [] };
  if (s.mx && s.mx.length) { V = arJudgeParts(igContList(s.mx), id); V.kind = "vessel"; return V; }
  if (s.batter) return { code: "rawdough", d: "العجينة", x: "", kind: "vessel", list: [] };
  if (s.cake) {
    var c = s.cake, nm = "الكيك" + (c.choc ? " بالشوكولاتة" : "");
    V = { d: nm, x: "", kind: "cake", list: [{ D: { nu: c.nu, key: "cake", name: nm, cat: 10 }, g: c.cut ? c.g / 8 * c.left : c.g }], like: 8 };
    V.code = c.bake < 0.8 ? "rawdough" : arNvBad(id) ? "spoiled" : c.bake >= 1.7 ? "burnt" : c.bake >= 1.45 ? "burntlight" : c.frost || (c.top || []).length ? "great" : "good";
    if (c.frost && IG[c.frost] && IG[c.frost].cat == 15) V.code = "haram";
    return V;
  }
  if (s.food) { var f = s.food; V = { d: "البيض", x: "", kind: "egg", list: [{ D: IG.kt_egg, g: f.eggs * 55 }] }; V.code = f.cook < 0.6 ? "raw" : f.cook > 1.6 ? "burnt" : (f.sp && f.sp.kt_sp_salt ? "good" : "bland"); if (V.code == "raw") V.x = "البيض"; return V; }
  if (s.eggs) return { code: "rawmeat", d: "البيض", x: "بيض نيّئ", kind: "vessel", list: [] };
  if (key == "kt_egg") return { code: "rawmeat", d: "البيضة", x: "البيضة", kind: "item", list: [] };
  if (key == "kt_chicken") return { code: (s.frz >= 0.5 ? "frozen" : "rawmeat"), d: "الدجاجة", x: "الدجاجة", kind: "item", list: [] };
  var D = igRec(id); if (!D || fuICt(id) || (k == "bottle" && D.water)) return null;
  if (!D.eat && (D.cat == 9 || D.pow || D.oil) && !D.wild) return { code: "inedible", d: D.name, x: D.name, kind: "item", list: [] };
  var ck = k == "tslice" || k == "pita" ? (s.tst || 0) : (s.ck || 0);
  V = arJudgeParts([{ D: D, g: Math.max(1, igLeftG(id)), p: { ck: ck, b: arNvBad(id) || s.cont ? 1 : 0, rawC: s.rawC } }], id); V.kind = "item"; V.d = igShort(id);
  if (s.frz >= 0.5 && !D.melt && /^(good|great|meh|bland|raw|salty)$/.test(V.code)) V.code = "frozen";
  if (/^(good|meh|bland|raw)$/.test(V.code) && (D.cat == 1 || D.cat == 10 || D.cat == 11 || D.cat == 13)) V.code = D.cat == 10 ? "great" : "good";
  return V;
}
var AR_NO = /^(chem|poison|spoiled|haram|rawmeat|rawdough|frozen|inedible|raw|burnt|empty)$/;
function arSweetV(V) { return V.kind == "cake" || V.list.some(function (e) { return e.D.cat == 10; }); }
// هل يأكله؟ (السبب إن رفض)
function arAccept(S, V) {
  if (AR_NO.test(V.code)) return V.code;
  var v = S.P.voice;
  if (V.code == "burntlight" && !AR_PARENT[v]) return "burnt";
  if (V.code == "salty" && v == "nadine") return "salty";
  if (S.b.hunger > 90 && !(arSweetV(V) && v == "nadine")) return "full";
  return "";
}
function arEatFx(S, V, list, g) {
  var nut = igNut(list), pts = Math.min(45, (nut.k || 0) / 10 + g / 30); S.b.hunger = nvC(S.b.hunger + pts);
  if (list.some(function (e) { return e.D.liq; })) S.b.thirst = nvC(S.b.thirst + Math.min(14, g / 20));
  S.b.mood = nvC(S.b.mood + (V.code == "great" ? 6 : V.code == "good" ? 3 : V.code == "meh" ? 0 : -1));
  S.day.ate = S.day.ate || {}; S.day.ate.bite = 1;
}
function arSayV(S, V, table) {
  var key = V.why == "full" ? "food_full" : "food_" + (V.why || V.code);
  if (V.kind == "cake" && V.why == "burnt") key = "food_burnt";
  return nvLine2(S, key, { d: V.d, x: V.x || V.d, o: NV_ST, tg: table ? "y_table" : "y_hand" });
}
// الوالدان يتخلصان من الفاسد والسام
function arDispose(S, id, V) {
  var s = fuSt(id);
  if (s.mx || s.cake) { delete s.mx; delete s.cake; delete s.nvServ; delete s.nvCooked; delete s.wetMx; delete s.blended; s.dirty = 1; s.mxD = 1; igChange(); igRepaint(id); }
  else if (V.kind == "egg") { s.food = null; s.dirty = 1; }
  else if (V.kind != "chem") nvToTrash(id);
  nvMem(S, "act", "رميتُ " + V.d + " لأنه " + (V.code == "poison" ? "سامّ" : V.code == "spoiled" ? "فاسد" : "لا يؤكل") + ".", { s: 0.4 });
}
// ---- ما يعطيه ستيفن من طعام ----
var _nvTakeAR = nvTakeGift;
nvTakeGift = function (S, h) {
  var it = PS.hands[h]; var V = it && it.id && PKDEF[it.id] ? arVerdict(it.id) : null;
  if (!V || V.code == "empty" || !nvNear(S, NVD.handR) || nvRel(S, NV_ST).a > 70) return _nvTakeAR.apply(this, arguments);
  var id = it.id, v = S.P.voice, why = arAccept(S, V), nm = plItemName(it);
  if (V.kind == "cake" && !why && !(FUST[id].cake || {}).cut) why = "whole";
  V.why = why;
  var line = why == "whole" ? nvLine2(S, "food_whole", { d: V.d }) : arSayV(S, V, false);
  if (why) {
    var bad = /^(chem|poison|spoiled|haram)$/.test(why);
    if (bad) {
      nvRelAdd(S, NV_ST, why == "poison" || why == "chem" ? -3 : -1, -1, 0, why == "poison" || why == "chem" ? 10 : 4, why == "poison" || why == "chem" ? "أعطاني ستيفن شيئًا سامًا لآكله!" : why == "haram" ? "أعطاني ستيفن طعامًا محرّمًا." : "أعطاني ستيفن طعامًا فاسدًا.");
      S.b.puzzle = nvC(S.b.puzzle + 6); S.b.stress = nvC(S.b.stress + (why == "poison" || why == "chem" ? 14 : 4));
      if (AR_PARENT[v]) { if (why == "chem") { PS.hands[h] = null; nvPut(id, NV_CTK[v].c, 0); nvPutHome(S, id); } else { if (V.kind == "item") PS.hands[h] = null; arDispose(S, id, V); } plHudT = 0; }
      nvMem(S, "anom", "حاول ستيفن أن يعطيني " + V.d + (why == "poison" ? " وهو سام!" : why == "spoiled" ? " وهو فاسد." : why == "chem" ? " وهو منظّف سام!" : "، وهو محرّم."), { who: NV_ST, s: 0.7 });
    } else if (why == "inedible" && v == "layla" && V.kind == "item") { PS.hands[h] = null; plHudT = 0; nvPut(id, NV_CTK[v].c, 0); nvPutHome(S, id); }
    else nvMem(S, "act", "رفضتُ " + V.d + " من ستيفن.", { who: NV_ST, s: 0.25 });
    return line;
  }
  var g = 0, list = V.list;
  if (V.kind == "cake") {
    var c = fuSt(id).cake; g = Math.round(c.g / 8); list = [{ D: V.list[0].D, g: g }]; c.left--; if (c.left <= 0) { delete fuSt(id).cake; fuSt(id).dirty = 1; } igChange(); igRepaint(id);
  } else if (V.kind == "vessel") {
    var tot = igMxG(id); g = Math.min(tot, V.code == "great" && S.b.hunger < 60 ? 320 : 80); list = igContList(igTake(id, g)); igRepaint(id);
  } else if (V.kind == "egg") {
    var s = fuSt(id); g = s.food.eggs * 55; s.food = null; s.dirty = 1; FUICO2 = {};
  } else {
    var left = arKeyW(id);
    if (igNeedOpen(id) && left > 260) { PS.hands[h] = null; plHudT = 0; nvPut(id, NV_CTK[v].c, 0); nvRelAdd(S, NV_ST, 1, 0, 0, -1, ""); return line; }
    g = Math.min(left, left <= 260 ? left : 120);
    if (left - g < 6) { var one = ktHandPop(h); nvEatUp(one || id); plHudT = 0; }
    else arUseW(id, g);
    nvSnd("key", S.e);
  }
  arEatFx(S, V, list, g);
  nvRelAdd(S, NV_ST, V.code == "great" ? 3 : V.code == "good" ? 2 : 1, 1, 0, V.code == "salty" ? 0 : -2, "أطعمني ستيفن " + V.d + ".");
  nvMem(S, "act", "أعطاني ستيفن " + V.d + " فأكلتُ منه" + (V.code == "great" ? " وكان لذيذًا جدًا." : V.code == "salty" ? " وكان مالحًا." : "."), { who: NV_ST, s: 0.45 });
  FUICO2 = {}; plHudT = 0;
  return line;
};
// ---- الطعام على السفرة: يلاحظه من في المطبخ ويبدي رأيه، ويرمي الوالدان الفاسد والسام ----
function arTableFood() {
  return nvAllIn("ktTable", function (z) {
    var s = FUST[z] || {}; if (s.nvServ || s.nvCooked) return false;
    return !!(s.mx && s.mx.length) || !!s.cake || !!s.food || (!!s.arPl && !!igRec(z));
  });
}
var NV_FT = { last: -1 };
function arTableTick() {
  var now = absMin();
  ["R", "L"].forEach(function (h) { var it = PS.hands[h]; if (it && it.id && PKDEF[it.id]) { var s = fuSt(it.id); if (igRec(it.id) || s.mx || s.cake) { s.arPl = 1; delete s.nvServ; delete s.nvCooked; } } });
  var L = arTableFood();
  if (NV_TREAT && now - NV_TREAT.t > 90) NV_TREAT = null;
  NV_ORDER.forEach(function (n) {
    var S = NV[n]; if (!S || S.away || S.e.asleep || S._sim || nvPraying(S)) return;
    if (NV_TREAT && !NV_TREAT.got[n] && nvHomeE(S.e) && !nvBusy(S) && S.b.hunger < 92 && (!S.job || S.job.id != "treat")) { NV_TREAT.got[n] = 1; nvQueue(S, arJobTreat(S, NV_TREAT.id, NV_TREAT.n), true); return; }
    if (!nvInRoom(S.e, "kitchen")) return;
    for (var i = 0; i < L.length; i++) {
      var id = L[i], V = arVerdict(id); if (!V || V.code == "empty") continue;
      var sig = id + "|" + V.code, seen = S.arSeen || (S.arSeen = {}); if (seen[sig] != null && now - seen[sig] < 240) continue;
      if (!nvCan(S, "tfood", 3)) return;
      seen[sig] = now;
      var why = arAccept(S, V); V.why = why && why != "full" ? why : "";
      nvFace(S.e, { x: BID.s4.x + 113, y: BID.s4.y + 44 });
      var parent = AR_PARENT[S.P.voice];
      if (/^(poison|spoiled)$/.test(V.code) || (V.code == "haram" && parent)) {
        nvSay(S, arSayV(S, V, true), 1); if (parent) arDispose(S, id, V);
        S.b.puzzle = nvC(S.b.puzzle + 5);
      } else if (!why && (V.code == "great" || V.code == "good") && S.b.hunger < 75 && !(NV_MEAL && NV_MEAL.st == "ready")) {
        var g = arBite(S, id, V); if (g) nvSay(S, arSayV(S, V, true), 0);
      } else nvSay(S, nvLine2(S, "food_see_" + (/^(burnt|burntlight)$/.test(V.code) ? "burnt" : AR_NO.test(V.code) ? "bad" : "good"), { d: V.d, x: V.x || V.d }), 0);
      nvMem(S, "obs", "على السفرة " + V.d + (V.code == "burnt" ? " محروقًا" : V.code == "spoiled" ? " فاسدًا" : V.code == "poison" ? " سامًا" : "") + ".", { s: 0.3 });
      return;
    }
  });
}
function arBite(S, id, V) {
  var list = V.list, g = 0;
  if (V.kind == "cake") { var c = fuSt(id).cake; if (!c.cut) return 0; g = Math.round(c.g / 8); list = [{ D: V.list[0].D, g: g }]; c.left--; if (c.left <= 0) { delete fuSt(id).cake; fuSt(id).dirty = 1; } igChange(); igRepaint(id); }
  else if (V.kind == "vessel") { g = Math.min(igMxG(id), 120); list = igContList(igTake(id, g)); igRepaint(id); }
  else if (V.kind == "egg") { var s = fuSt(id); g = s.food.eggs * 55; s.food = null; s.dirty = 1; FUICO2 = {}; }
  else { var left = arKeyW(id); g = Math.min(left, left <= 220 ? left : 100); if (left - g < 6) nvEatUp(id); else arUseW(id, g); }
  arEatFx(S, V, list, g); return g;
}
var _nvTickAR = nvTick;
nvTick = function (dt) { var r = _nvTickAR.apply(this, arguments); try { var t = absMin(); if (!NV_SKIPPING && player && PS && (NV_FT.last < 0 || t - NV_FT.last >= 0.5 || t < NV_FT.last)) { NV_FT.last = t; arTableTick(); } } catch (er) { try { console.error(er); } catch (e2) {} } return r; };
// ---- التحلية بعد إعدادها: يأتي كل واحد ويأخذ نصيبه ----
function arJobTreat(S, id, nm) {
  return nvJob("treat", "ذاهب لأكل " + nm, nvLitIn(S, "kitchen").concat([
    nvG("fu:ktTable", "يتذوّق " + nm),
    nvD(function (S2, J) {
      var L = id ? [id] : nvAllIn("ktTable", function (z) { var s = FUST[z] || {}; return s.nvServ && s.mx; });
      if (!L.length || !nvFind(L[0])) return true; var z = L[0], V = arVerdict(z); if (!V || V.code == "empty") return true;
      var why = arAccept(S2, V); V.why = why; J.z = z;
      if (!why) { arBite(S2, z, V); }
      nvSay(S2, arSayV(S2, V, true), 0);
      nvMem(S2, "act", (why ? "لم آكل من " : "تذوّقتُ ") + nm + ".", { s: 0.3 }); return true; }, "يتذوّق " + nm),
    nvW(3, "يأكل " + nm)
  ]).concat(nvLitOut(S, "kitchen")));
}
// ---- على السفرة وقت الوجبة: الصحن يمتلئ أمام من يأكل، ويحكم على طعام ستيفن ----
var _nvJobMealAR = nvJobMeal;
nvJobMeal = function (S) {
  var J0 = _nvJobMealAR(S), i = -1; J0.s.forEach(function (st, k) { if (i < 0 && st.k == "do" && st.a == "يأكل") i = k; });
  if (i < 0) return J0;
  var serve = nvD(function (S2, J) {
    var f = J.food || {};
    if (f.mx) { var pl = nvInCt("ktTable", function (z) { var s = FUST[z] || {}; return fuIK(z) == "plate" && !s.dirty && !s.mx && !s.cake; }, 0); if (pl) { var s2 = fuSt(pl); s2.mx = f.mx.map(function (p) { var c = {}; for (var k in p) c[k] = p[k]; return c; }); s2.mxD = 1; s2.nvServ = 1; J.myPl = pl; igChange(); igRepaint(pl); } }
    var V = f.refuse || f.verdict;
    if (V && (f.refuse || V.code != "good" && V.code != "meh")) {
      var W = { code: V.code, why: f.refuse ? (V.code == "burntlight" ? "burnt" : V.code) : "", d: (NV_MEAL && NV_MEAL.n) || V.d, x: V.x, kind: "vessel", list: V.list };
      var mineCook = NV_MEAL && NV_MEAL.by == S2.name;
      nvLater(900, function () { nvSay(S2, mineCook && (V.code == "burnt" || V.code == "burntlight") ? nvLine2(S2, "food_myburn", { d: W.d }) : arSayV(S2, W, true), 0); });
      if (f.refuse) S2.b.mood = nvC(S2.b.mood - 6);
    }
    arTableFood().forEach(function (z, k) {
      if (k > 1) return; var V2 = arVerdict(z); if (!V2 || V2.code == "empty") return;
      var why = arAccept(S2, V2); V2.why = why && why != "full" ? why : "";
      var sig = z + "|meal|" + V2.code; S2.arSeen = S2.arSeen || {}; if (S2.arSeen[sig]) return; S2.arSeen[sig] = 1;
      if (!why) arBite(S2, z, V2);
      nvLater(2600 + k * 1800, function () { nvSay(S2, arSayV(S2, V2, true), 0); });
      nvMem(S2, "act", (why ? "لم آكل من " : "أكلتُ من ") + V2.d + " الذي على السفرة.", { s: 0.35 });
    });
    return true; }, "يأكل");
  J0.s.splice(i + 1, 0, serve);
  // عند القيام: صحنه هو الذي يذهب إلى الحوض
  J0.s.forEach(function (st) { if (st.k == "do" && st.a == "ينهض عن الطاولة") { var f0 = st.f; st.f = function (S2, J) {
    var others = [];
    if (J.myPl) { var s = fuSt(J.myPl); delete s.mx; delete s.nvServ; s.mxD = 1; nvAllIn("ktTable", function (z) { return z != J.myPl && fuIK(z) == "plate" && !(FUST[z] || {}).dirty; }, 0).forEach(function (z) { fuSt(z).dirty = 1; others.push(z); }); }
    var r = f0(S2, J); others.forEach(function (z) { fuSt(z).dirty = 0; }); J.myPl = null; return r; }; } });
  return J0;
};
// ---- رفع السفرة: طعام ستيفن إلى الثلاجة، وصحون الأكل تُغسل، وبقايا القدر في علبة ----
var _nvJobClearAR = nvJobClear;
nvJobClear = function (S) {
  var J0 = _nvJobClearAR(S);
  var first = J0.s.filter(function (st) { return st.k == "do" && st.a == "ترفع الطاولة"; })[0];
  if (first) { var f0 = first.f; first.f = function (S2, J) {
    var M = NV_MEAL;
    arTableFood().forEach(function (z) { if (/^(plate|platter|bowl|pot|pan|tray)$/.test(fuIK(z))) { nvTake(z); nvPut(z, "fridge", 2); } });
    nvAllIn("ktTable", function (z) { var s = FUST[z] || {}; return s.nvServ && !s.cake; }).forEach(function (z) { var s = fuSt(z); delete s.mx; delete s.nvServ; s.mxD = 1; });
    var tbM = null, pm = null, dk = "", pg = 0;
    if (M && M.pot && FUST[M.pot] && FUST[M.pot].nvDish && FUST[M.pot].mx) { pm = FUST[M.pot].mx; dk = FUST[M.pot].nvDish.k; pg = FUST[M.pot].nvDish.pg; }
    var r = f0(S2, J);
    if (pm && M && M.pot) {
      tbM = nvInCt("fridge", function (z) { var s = FUST[z]; return fuIK(z) == "tupper" && s && s.nvDish && !s.mx && s.nvDish.k == dk; }, 2);
      if (tbM) { var t = fuSt(tbM); t.nvDish.pg = pg; t.mx = pm; t.mxD = 1; t.nvCooked = 1; t.dirty = 0; arFit(t.mx, igCap(tbM) * 0.95); igChange(); igRepaint(tbM); }
      var s0 = fuSt(M.pot); delete s0.mx; delete s0.nvCooked; s0.mxD = 1; igRepaint(M.pot);
    }
    return r; }; }
  return J0;
};
// ---- بقايا الغداء في العشاء: تنتقل بمحتواها الحقيقي ----
var _nvDinAR = nvJobDinnerPrep;
nvJobDinnerPrep = function (S) {
  var J0 = _nvDinAR(S);
  J0.s.forEach(function (st) { if (st.k == "do" && st.a == "تسكب البقايا في القدر") { var f0 = st.f; st.f = function (S2, J) {
    var src = J.lo, pm = src && FUST[src] && FUST[src].mx, pg = src && FUST[src] && FUST[src].nvDish && FUST[src].nvDish.pg;
    if (pm) delete FUST[src].mx;
    var r = f0(S2, J);
    if (pm && J.pot) { var s = fuSt(J.pot); s.mx = pm; s.mxD = 1; s.nvCooked = 1; if (s.nvDish) s.nvDish.pg = pg; igChange(); }
    return r; }; } });
  return J0;
};
// ---- ليلى تخبز كيكًا في العصر يومي الخميس والسبت إن توفّرت المكوّنات ----
var _nvPlanL = NV_PLANS.layla;
NV_PLANS.layla = function (S, d0) {
  var L = _nvPlanL(S, d0), dw = nvDow(d0);
  if (dw == 4 || dw == 6) L.push(nvBlk("sweet", d0 + 930, d0 + 1040, { pri: 1, once: 1, at: "stove", ok: function () { return arCanCook(AR_REC[dw == 4 ? "cake" : "basbusa"]) || arCanCook(AR_REC.cake); }, live: function (S2) { var k = dw == 6 && arCanCook(AR_REC.basbusa) ? "basbusa" : "cake"; return nvJobCook(S2, k, { treat: 1 }); } }));
  return L;
};
// ---- المشتريات: كل مكوّن من وصفات البيت يُشترى من سلة الجيران ----
Object.keys(AR_REC).forEach(function (id) {
  AR_REC[id].ing.forEach(function (u) {
    var k = String(u[0]).split("|")[0], D = IG[k]; if (!D || NV_BUY[nvBuyKey(k)] || !D.price || !PK[k]) return;
    NV_BUY[k] = [k, Math.max(1, Math.min(4, Math.ceil(u[1] / Math.max(1, D.w || 1)))), D.price];
    NV_SHOPN[k] = D.name;
  });
});
var _nvMakeBuyAR = nvMakeBuy;
nvMakeBuy = function (key) { var id = _nvMakeBuyAR(key); try { if (IG[key] && key.indexOf("kt_") != 0) igFresh(id); } catch (er) {} return id; };
var _nvShopPlaceAR = nvShopPlace;
nvShopPlace = function (id) {
  var key = nvKeyOf(id), D = IG[key];
  if (D && key.indexOf("kt_") != 0 && !FUDEFLOC[key + "#1"]) { if ((D.life || 999) < 20 || D.meat || D.cat == 6 || D.cat == 7) return ["fridge", 2]; var right = []; (FUC.ktLarder ? FUC.ktLarder.s : []).forEach(function (s, i) { if (s.n.indexOf("الأيمن") >= 0) right.push(i); }); if (right.length) return ["ktLarder", right[0]]; }
  return _nvShopPlaceAR(id);
};
// ---- الوقت المتخطى (النوم وغيره): يُطبخ الأكل فعلًا في وعائه ويبقى ما زاد منه في المطبخ ----
function arHotKind(z) { return /^(pot|pan|tray)$/.test(fuIK(z)); }
function arAllVes() { var L = []; ["kt_pot", "kt_pan", "kt_tray", "kt_cakepan"].forEach(function (k) { nvItems(k).forEach(function (z) { if (L.indexOf(z) < 0) L.push(z); }); }); return L; }
// قدر فيه طعام مطبوخ باقٍ (ويُقبل علبة الحفظ إن طُلب)
function arLeftVes(tup) {
  var ok = function (z) { var s = FUST[z]; return s && s.mx && s.mx.length && s.nvDish && s.nvDish.por > 0 && s.nvDish.pg && !nvHeldByPl(z) && !arNvBad(z); };
  var L = arAllVes().filter(ok); if (!L.length && tup) L = nvItems("kt_tupper").filter(ok);
  L.sort(function (a, b) { return FUST[b].nvDish.t - FUST[a].nvDish.t; }); return L[0] || null;
}
function arTidy(z) { var s = FUST[z]; if (!s || !s.nvDish || (s.mx && s.mx.length && s.nvDish.por > 0)) return; delete s.nvDish; delete s.nvCooked; delete s.mx; s.dirty = 1; s.mxD = 1; igRepaint(z); }
// قبل طبخة جديدة: بقايا سابقة في القدر تُنقل إلى علبة حفظ في الثلاجة
function arStore(S, before) {
  arAllVes().forEach(function (z) {
    var s = FUST[z]; if (!s || !s.mx || !s.nvDish || s.nvDish.t >= before || nvHeldByPl(z)) return;
    var tb = nvItems("kt_tupper").filter(function (q) { var t = FUST[q] || {}; return !nvHeldByPl(q) && !(t.mx && t.mx.length); })[0];
    if (tb && s.nvDish.por > 0) { var t = fuSt(tb); t.mx = s.mx; t.nvDish = s.nvDish; t.nvCooked = 1; t.dirty = 0; t.mxD = 1; arFit(t.mx, igCap(tb) * 0.95); nvTake(tb); nvPut(tb, "fridge", 2); igRepaint(tb); }
    else if (absMin() - s.nvDish.t < 1440) return;
    delete s.mx; delete s.nvDish; delete s.nvCooked; s.dirty = 1; s.mxD = 1; igRepaint(z);
  });
  igChange();
}
function arStoveSlot(z) { if (nvOnStove(z) >= 0) return; for (var i = 0; i < 4; i++) { var C = FUC.ktStove.s[i]; if (!C.slots.filter(function (q) { return q; }).length) { nvTake(z); C.slots = [z]; fuClearCache("ktStove"); return; } } nvTake(z); nvPut(z, "ktCounter", 0); }
// إتمام طبخة من مكوّناتها المستهلكة: تظهر في وعائها
function arMake(S, rk, parts, pot) {
  var R = AR_REC[rk]; if (!R) return null;
  if (!pot) pot = arVesGet(S, R.m == "pan" ? "pan" : R.m == "oven" ? "tray" : R.m == "cake" ? "cakepan" : "pot");
  if (!pot) return null;
  var V = fuSt(pot); delete V.arRk; delete V.arParts;
  var oi = FUC.ktStove.s[4].slots.indexOf(pot); if (oi >= 0) { FUC.ktStove.s[4].slots = []; FUS.oven = 0; fuClearCache("ktStove"); nvPut(pot, "ktCounter", 0); }
  if (R.m == "cake") { var c = V.cake || arCakeObj(R, parts); c.bake = 1; c.cut = 1; c.left = 8; delete V.nvDish; var pl = arVesGet(S, "platter"); if (pl) { var Q = fuSt(pl); Q.cake = c; Q.nvServ = 1; delete V.cake; nvDirty(pot); nvToTable(S, pl); igRepaint(pl); return pl; } V.cake = c; nvTake(pot); nvPut(pot, "ktCounter", 0); return pot; }
  var mx = arFit(arDishParts(R, parts, R.cat == "salad" ? 0 : 1), Math.max(0.3, igCap(pot) * 0.95)); if (!mx.length) return null;
  V.mx = mx; V.mxD = 1; V.nvCooked = 1; V.dirty = 0; V.nvDish = { k: rk, n: R.n, por: R.por, pg: Math.round(arSum(mx) / R.por), t: absMin(), cook: 1 };
  if (R.m == "cold") nvToTable(S, pot); else if (arHotKind(pot) && fuIK(pot) != "tray") arStoveSlot(pot); else { nvTake(pot); nvPut(pot, "ktCounter", 0); }
  igChange(); igRepaint(pot); FUICO2 = {}; return pot;
}
function arSimLunch(cook, d0) {
  var have = arLeftVes(false); if (have && FUST[have].nvDish.t >= d0) return have;   // طُبخ غداء اليوم قبل التخطي
  arStore(cook, d0 + 1440);
  var r = nvRecPick(cook, d0), R = r && NV_REC[r]; if (!R) return null;
  nvRecUse(cook, R); var pot = arMake(cook, r, cook.arParts || [], null); if (!pot) return null;
  cook.lastRec = r; cook.recHist = [r].concat(cook.recHist || []).slice(0, 4); if (cook.dishPlan && cook.dishPlan.k == r) cook.dishPlan = null;
  return pot;
}
// طبخة انقطعت (بنوم ستيفن أو إغلاق اللعبة): مكوّناتها لا تضيع
function arFinishPending() {
  try {
    var S = NV["ليلى نجيم"]; if (!S) return;
    Object.keys(NV).forEach(function (n) { var O = NV[n]; [O.job, O.susp].forEach(function (J) { if (J && J.id == "cook" && J.rk && !J.done) { J.done = 1; var pot = J.pot && FUST[J.pot] ? J.pot : null; arMake(O, J.rk, J.parts || [], pot); } }); });
    arAllVes().forEach(function (z) { var s = FUST[z]; if (s && s.arRk) arMake(S, s.arRk, s.arParts || [], z); });
    if (nvHomeE(S.e)) nvDropAll(S);
  } catch (er) { try { console.error(er); } catch (e2) {} }
}
var _nvSkipAR = nvSkip;
nvSkip = function (t0, m) {
  if (m >= 20) {
    arFinishPending();
    // صحون وجبة انقطعت: رُفعت
    nvAllIn("ktTable", function (z) { var s = FUST[z] || {}; return s.nvServ && !s.cake && s.mx; }).forEach(function (z) { var s = fuSt(z); delete s.mx; delete s.nvServ; s.dirty = 1; s.mxD = 1; igRepaint(z); });
  }
  return _nvSkipAR.apply(this, arguments);
};
var _nvInitAR = nvInit;
nvInit = function () { var r = _nvInitAR.apply(this, arguments); if (NV["ليلى نجيم"] && !(NV["ليلى نجيم"].job && NV["ليلى نجيم"].job.id == "cook")) arFinishPending(); return r; };
arPlanDish = nvScan(arPlanDish);
var _nvRecPickAR = nvRecPick;
nvRecPick = function (S, d0) { arStore(S, d0); return nvScan(_nvRecPickAR)(S, d0); };
// العشاء: إن كانت بقايا الغداء في قدرها سُخّنت مكانها
var _nvDinPotAR = nvJobDinnerPrep;
nvJobDinnerPrep = function (S) {
  var lo = arLeftVes(false);
  if (!lo || fuIK(lo) == "tray") return _nvDinPotAR(S);
  return nvJob("dinprep", "تحضّر العشاء", nvLitIn(S, "kitchen").concat([
    nvD(function () { NV_MEAL = { k: "dinner", st: "prep", t: absMin(), by: S.name, eat: {}, tea: 0 }; return true; }),
    nvG("stove", "تسخّن الأكل"),
    nvD(function (S2, J) { nvBurnerOn(S2, lo, 2); return true; }),
    nvW(6, "تسخّن الأكل"),
    nvD(function (S2) { nvBurnerOff(S2, lo); if (NV_MEAL) { NV_MEAL.pot = lo; NV_MEAL.n = (FUST[lo].nvDish || {}).n; } return true; }),
    nvG("fu:ktEast", "تأخذ الصحون والخبز"),
    nvD(function (S2) { for (var i = 0; i < 5; i++) { var pl = nvPlate(S2); if (pl) nvToTable(S2, pl); } var p = nvItem("kt_pita") || nvItem("kt_toastbag"); if (p) nvToTable(S2, p); return true; }),
    nvG("fu:ktTable", "تجهّز الطاولة"),
    nvD(function (S2) { nvCallMeal(S2, "dinner"); return true; })
  ]), { sticky: 1 });
};
// الإضافة: «مرق الخضار» معرّف بنفسه فلا يصير «المرق الخضار»
var _nvDefAR = nvDef;
nvDef = function (n) { var w = String(n || "").split(" "); if (w.length >= 2 && /^ال/.test(w[1])) return String(n); return _nvDefAR(n); };
// ======================================================================
// الكلام: «كيف تحضّرين…؟» و«حضّري لنا…»
// ======================================================================
var AR_KNOW = { karim: ["tea", "gahwa", "karak", "ful", "shakshuka", "fatte", "tabbule"], amir: ["shakshuka", "tea"], nadine: ["limon", "cake", "tabbule"] };
function arKnows(S, k) { return S.P.voice == "layla" || (AR_KNOW[S.P.voice] || []).indexOf(k) >= 0; }
function arRecList() {
  var cats = ["rice", "stew", "main", "grain", "breakfast", "salad", "sweet", "drink"], L = [];
  cats.forEach(function (c) { Object.keys(AR_REC).forEach(function (k) { var r = AR_REC[k]; if (r.cat != c) return; L.push({ n: r.n, k: k, lbl: r.n + " — " + AR_CAT[c] + (arCanCook(r) ? "" : " (ينقصها شيء)") }); }); });
  return L;
}
var _nvSlotListAR = nvSlotList;
nvSlotList = function (k, C) { if (k == "rec") return { t: "أي أكلة؟", L: arRecList(), c: "c1" }; return _nvSlotListAR(k, C); };
function arPickCook(C) { var L = C.H.filter(function (S) { return S.P.voice == "layla"; }); return L.length ? L : (C.to ? [C.to] : C.H.slice(0, 1)); }
NV_R.recipe = function (S, A) {
  var k = A.v && A.v.rec && A.v.rec.k, r = AR_REC[k]; if (!r) return "";
  if (!arKnows(S, k)) return nvLine2(S, "food_askmom", { d: r.n });
  var ing = r.ing.map(function (u) { return arIngText(u); }).join("، ") + (r.wat ? "، ماء " + igNum(r.wat / 1000) + " لتر" : "");
  var tools = arToolList(r).join("، ");
  nvMem(S, "told", "سألني ستيفن عن طريقة " + r.n + " فشرحتُها له.", { who: NV_ST, s: 0.3 });
  nvLater(5200, function () { nvSay(S, nvLine2(S, "food_tools", { x: tools }), 0); });
  nvLater(10400, function () { nvSay(S, nvLine2(S, "food_steps", { x: r.steps.join(" ") }), 0); });
  gameLog(S.P.short + " — " + r.n + ": المكوّنات: " + ing + ". الأدوات: " + tools + ". الطريقة: " + r.steps.join(" "));
  return nvLine2(S, "food_recipe", { d: r.n, x: ing });
};
NV_R.cookFor = function (S, A) {
  var k = A.v && A.v.rec && A.v.rec.k, r = AR_REC[k]; if (!r) return "";
  var v = S.P.voice, drink = r.m == "tea" || r.m == "drink";
  if (v != "layla" && !(v == "karim" && drink)) return nvLine2(S, "food_askmom", { d: r.n });
  var tm = nvTm(absMin()); if (tm < 360 || tm >= 1380) return nvLine2(S, "food_late", { d: r.n });
  if (S.job && S.job.id == "cook") return nvLine2(S, "food_busy", { d: r.n });
  if (r.m == "tea") { if (!arTotal("kt_teabox")) { nvWantBuy(S, "kt_teabox"); return nvLine2(S, "food_missing", { d: r.n, x: "الشاي" }); } nvQueue(S, nvJobTea(S), true); return nvLine2(S, "food_yes", { d: r.n }); }
  arStore(S, absMin() + 1);
  var m = arMissing(r);
  if (m.ing.length || m.tool.length) { arShopIng(S, m.ing); S.dishPlan = { k: k, d: nvD0(absMin()) }; return nvLine2(S, "food_missing", { d: r.n, x: arListTxt(m.ing.map(function (u) { return arIName(u[0]); }).concat(m.tool)) }); }
  var main = /^(rice|grain|stew|main)$/.test(r.cat), o = main ? { mealK: tm < 900 ? "lunch" : "dinner" } : { treat: 1 };
  if (main) S.mealK = o.mealK;
  nvQueue(S, nvJobCook(S, k, o), true); if (main && o.mealK == "lunch") S.day.done.cook = 1;
  return nvLine2(S, "food_yes", { d: r.n });
};
var AR_OPTG = { g: "food", n: "الأكل والطبخ", L: [
  { id: "cookFor", sl: ["rec"], t: ["حضّر لنا…", "حضّري لنا…", "حضّرا لنا…", "حضّروا لنا…", "حضّرن لنا…"], s: function (C, v) { return nvForm(["حضّر لنا ", "حضّري لنا ", "حضّرا لنا ", "حضّروا لنا ", "حضّرن لنا "], C.g) + v.rec.n + "."; }, pick: arPickCook },
  { id: "recipe", sl: ["rec"], t: ["كيف تحضّر…؟", "كيف تحضّرين…؟", "كيف تحضّران…؟", "كيف تحضّرون…؟", "كيف تحضّرن…؟"], s: function (C, v) { return nvForm(["كيف تحضّر ", "كيف تحضّرين ", "كيف تحضّران ", "كيف تحضّرون ", "كيف تحضّرن "], C.g) + v.rec.n + "؟"; }, pick: arPickCook }
] };
NV_OPTS.push(AR_OPTG); AR_OPTG.L.forEach(function (o) { NV_OPTI[o.id] = o; });
// ======================================================================
// ما يقولونه عن الأكل
// ======================================================================
nvLs("food_great", {
  karim: ["ما شاء الله! {dd} في غاية اللذة.", "يا سلام على {dd}! من صنعه؟ أريد الوصفة.", "الله! طعم لا يقاوم. سلمت يداك."],
  layla: ["ما شاء الله يا حبيبي، طعمه لذيذ جدًا.", "لذيذ! تعلّمتَ الطبخ من ورائي؟"],
  amir: ["واو. {dd} لذيذ فعلًا.", "هذا أطيب من الذي في الجامعة."],
  nadine: ["ممممم! لذيييذ! أريد المزيد!", "هذا أطيب شيء أكلته اليوم!"]
});
nvLs("food_good", {
  karim: ["جيد يا بني، سلمت يداك.", "طعمه طيب، الحمد لله."],
  layla: ["طعمه طيب يا حبيبي.", "جيد، أحسنت."],
  amir: ["لا بأس، طعمه جيد.", "جيد."],
  nadine: ["طيب!", "يعجبني."]
});
nvLs("food_meh", {
  karim: ["يؤكل، لكنه يحتاج إلى بعض التوابل.", "لا بأس يا بني."],
  layla: ["لا بأس، جرّب أن تضيف شيئًا يعطيه نكهة.", "يؤكل يا حبيبي."],
  amir: ["عادي."], nadine: ["مم… عادي."]
});
nvLs("food_salty", {
  karim: ["يا ساتر! ملح كثير يا بني.", "كأن البحر كله في هذا الطبق!"],
  layla: ["الملح كثير يا حبيبي، ملعقة واحدة تكفي لقدر كامل.", "مالح جدًا، اشربوا ماءً."],
  amir: ["مالح جدًا.", "لا أستطيع، ملحه كثير."],
  nadine: ["مالح! مالح! لا أريده.", "لساني احترق من الملح!"]
});
nvLs("food_bland", {
  karim: ["ينقصه الملح يا بني.", "طعمه طيب لو كان فيه ملح."],
  layla: ["بلا ملح يا حبيبي، رشّة منه تصلحه."],
  amir: ["بلا طعم قليلًا."], nadine: ["لماذا ليس فيه طعم؟"]
});
nvLs("food_burntlight", {
  karim: ["احترق أسفله قليلًا، لا بأس، نأكل ولا نرمي النعمة.", "فيه طعم الاحتراق، انتبه للنار مرة أخرى."],
  layla: ["لحقتَه قبل أن يتفحّم، الحمد لله. خفّف النار المرة القادمة.", "محروق قليلًا يا حبيبي، لا بأس."]
});
nvLs("food_burnt", {
  karim: ["محروق يا بني! لا يؤكل، صار فحمًا.", "أعوذ بالله، رائحة الحريق تملأ المطبخ. لن آكله."],
  layla: ["احترق يا حبيبي! لا تأكله، هذا يضر المعدة.", "لا، لا آكل المحروق. ضعه في القمامة."],
  amir: ["محروق. لا شكرًا.", "لن آكل فحمًا."],
  nadine: ["إيييع! محروق! لا أريده!", "أسود كالفحم! لااا!"]
});
nvLs("food_spoiled", {
  karim: ["هذا فاسد! رائحته كريهة، لا يقترب منه أحد.", "فسد يا بني. من ترك {x} خارج الثلاجة؟"],
  layla: ["{x} فاسد! سيؤذي بطنك. سأرميه.", "[y_table] هذا فاسد، من وضعه على السفرة؟", "رائحته حامضة، لا تأكله يا حبيبي."],
  amir: ["فاسد. لا.", "رائحته مقرفة."],
  nadine: ["إييي! رائحته كريهة جدًا!", "هذا متعفّن! لن آكله!"]
});
nvLs("food_poison", {
  karim: ["هذا سام! من أين أتيت به؟ لا يلمسه أحد!", "{x} سام يا بني! كدنا نهلك."],
  layla: ["{x} سام! اغسل يديك حالًا ولا تضعه في فمك أبدًا.", "يا ربي! هذا سام. من الذي علّمك هذا؟"],
  amir: ["هذا سام! أتمزح؟", "{x} سام، لن ألمسه."],
  nadine: ["أمييي! هذا سم!", "لا! أمي قالت لا آكل هذا، إنه سام!"]
});
nvLs("food_chem", {
  karim: ["أتعطيني {x}؟ هذا منظّف سام، لا يُشرب!", "ضعه مكانه فورًا! هذا سم."],
  layla: ["يا حبيبي هذا {x}، سمّ لا يقترب من الأكل!", "أعطني إياه، هذا ليس طعامًا أبدًا."],
  amir: ["هذا منظّف. لماذا تعطيني إياه؟"],
  nadine: ["هذا للتنظيف! لا يُؤكل!"]
});
nvLs("food_haram", {
  karim: ["أعوذ بالله! {x} حرام، لا يدخل بيتنا. من أين أتيت به؟", "يا بني، {x} محرّم. ارمِه فورًا."],
  layla: ["هذا {x} يا حبيبي، لا يحل لنا أكله.", "لا، هذا محرّم. لا تشترِ مثله مرة أخرى."],
  amir: ["هذا حرام. لا."],
  nadine: ["هذا حرام! أمي قالت!"]
});
nvLs("food_rawmeat", {
  karim: ["{x} نيّئ يا بني، اطبخه أولًا.", "لا نأكل اللحم نيّئًا."],
  layla: ["{x} لم يُطبخ بعد، سيمرضك. اطبخه جيدًا.", "نيّئ يا حبيبي! اغسل يديك بعد لمسه."],
  amir: ["نيّئ. لا."], nadine: ["نيّئ! لا آكله!"]
});
nvLs("food_rawdough", {
  karim: ["العجين لم ينضج بعد، اصبر قليلًا."], layla: ["هذه عجينة نيئة يا حبيبي، أدخلها الفرن أولًا."], amir: ["لم ينضج."], nadine: ["عجين! أريده مطبوخًا!"]
});
nvLs("food_raw", {
  karim: ["{x} لم ينضج بعد، ما زال قاسيًا."], layla: ["{x} قاسٍ يا حبيبي، اتركه على النار."], amir: ["لم ينضج."], nadine: ["قاسٍ! لا أستطيع مضغه."]
});
nvLs("food_frozen", {
  karim: ["مجمّد كالحجر يا بني."], layla: ["أخرجه من المجمّد وانتظر حتى يذوب."], amir: ["مجمّد."], nadine: ["بارد جدًا! سأكسر أسناني."]
});
nvLs("food_inedible", {
  karim: ["{x} لا يؤكل هكذا يا بني."], layla: ["{x} يا حبيبي للطبخ لا للأكل وحده، سأضعه في مكانه."], amir: ["لا يؤكل هكذا."], nadine: ["ما هذا؟ لا يؤكل!"]
});
nvLs("food_full", {
  karim: ["شبعان والحمد لله، فيما بعد يا بني."], layla: ["شبعتُ يا حبيبي، ضعه في الثلاجة."], amir: ["شبعان. شكرًا."], nadine: ["بطني ممتلئة!"]
});
nvLs("food_whole", {
  karim: ["قطّعه أولًا يا بني."], layla: ["قطّع الكيك أولًا يا حبيبي."], amir: ["قطّعه."], nadine: ["اقطع لي قطعة كبيرة!"]
});
nvLs("food_see_good", {
  karim: ["ما هذا على السفرة؟ رائحته طيبة: {d}.", "أرى {d}، بارك الله فيمن أعدّه."],
  layla: ["{d} على السفرة؟ غطّه حتى لا يبرد.", "من أعدّ {d}؟ شكله جميل."],
  amir: ["{d} هنا. سآخذ منه لاحقًا."],
  nadine: ["أوووه! {d}! متى نأكل؟"]
});
nvLs("food_see_burnt", {
  karim: ["رائحة حريق! {d} احترق."], layla: ["{d} محروق على السفرة! من نسيه على النار؟"], amir: ["{d} محروق."], nadine: ["إييي، {d} أسود!"]
});
nvLs("food_see_bad", {
  karim: ["{d} لا يؤكل بحاله هذا."], layla: ["{d} لا يصلح للسفرة بحاله هذا يا حبيبي."], amir: ["{d}… لا أظن."], nadine: ["ما هذا؟ لا أريده."]
});
nvLs("food_cant", { all: ["لا أستطيع تحضير {d} الآن، ينقصني: {x}."], layla: ["يا رب، ينقصني {x} لأطبخ {d}. سأكتبه في القائمة.", "أين {x}؟ لا أطبخ {d} دونه."] });
nvLs("food_missing", { all: ["ينقصني {x} لأحضّر {d}."], layla: ["أبشر، لكن ينقصني {x}. سأشتريه وأطبخ {d} بإذن الله.", "{d}؟ ينقصني {x} يا حبيبي."] });
nvLs("food_yes", { layla: ["حاضر يا حبيبي، سأحضّر {d} الآن.", "بإذن الله، {d} على الطريق.", "من عيوني، سأبدأ بتحضير {d}."], karim: ["حاضر يا بني، {d} علي."], all: ["حاضر."] });
nvLs("food_busy", { layla: ["أنا أطبخ الآن يا حبيبي، بعدها أحضّر {d}."], all: ["مشغول بالطبخ."] });
nvLs("food_late", { layla: ["الوقت متأخر يا حبيبي، أحضّر {d} غدًا إن شاء الله."], karim: ["الوقت متأخر، غدًا إن شاء الله."], all: ["غدًا."] });
nvLs("food_askmom", { karim: ["أنا لا أعرف طريقة {d}. اسأل أمك."], amir: ["لا أعرف. اسأل أمي."], nadine: ["لا أعرف! اسأل أمي، هي تعرف كل شيء."], all: ["لا أعرف."] });
nvLs("food_recipe", { layla: ["{d}؟ خذ المكوّنات: {x}."], all: ["{d}: المكوّنات: {x}."] });
nvLs("food_tools", { layla: ["وتحتاج إلى: {x}."], all: ["والأدوات: {x}."] });
nvLs("food_steps", { layla: ["والطريقة: {x}"], all: ["الطريقة: {x}"] });
nvLs("food_myburn", { all: ["احترق {d}! نسيتُه على النار طويلًا."], layla: ["يا ويلي! احترق {d}، انشغلتُ عنه.", "احترق {d} قليلًا، سامحوني."] });
nvLs("food_off", { layla: ["من أطفأ النار تحت {d}؟ سأشعلها من جديد.", "النار مطفأة و{d} لم ينضج!"], all: ["من أطفأ النار؟"] });
nvLs("food_gone", { layla: ["أين {d}؟ كان على النار قبل قليل!"], all: ["أين {d}؟"] });
nvLs("food_nobur", { layla: ["العيون كلها مشغولة، سأنتظر."], all: ["لا توجد عين فارغة."] });
nvLs("food_oven", { layla: ["الفرن مشغول، سأنتظر."], all: ["الفرن مشغول."] });
nvLs("food_cakeReady", { layla: ["{d} جاهزة يا أولاد! انتظروا حتى تبرد قليلًا.", "خرجت {d} من الفرن، ما شاء الله."], all: ["{d} جاهزة."] });
nvLs("food_treat", { layla: ["تعالوا، {d} على السفرة!", "{d} جاهزة، من يشتهيها؟"], karim: ["تعالوا، {d} على السفرة!"], all: ["{d} على السفرة!"] });
NV_MEALN.treat = "التحلية";

// ---------------------------------------------------------------------
// 65) الربط بحلقة اللعبة والرؤية، وأداة اختبار للمطوّر
// ---------------------------------------------------------------------
var _updNV = update;
update = function (dt) { _updNV(dt); if (frozen) return; nvTick(dt); };
var _visNV = visible;
visible = function (e, m) { if (e && e.away) return false; return _visNV(e, m); };
// NV_TEST.say("how", "ليلى نجيم") — يقول ستيفن خيارًا لمن يسمعه (دون الواجهة)، NV_TEST.ans("ليلى نجيم", "yes")
var NV_TEST = {
  S: function (n) { return NV[n || NV_ORDER[0]]; },
  opts: function () { return Object.keys(NV_OPTI); },
  say: function (key, to, v) {
    var o = NV_OPTI[key]; if (!o) return "";
    NV_TO = to || ""; var C = nvTalkCtx(), vv = v || o.v || {}, t = nvOptText(o, C, vv);
    nvTalkSend(o, t, vv, { C: C }); return t;
  },
  ans: function (name, val) {
    var S = NV[name]; if (!S || !S.ask || !NV_ANS[S.ask.k]) return "";
    var a = S.ask, r = NV_ANS[a.k](S, a).filter(function (q) { return q[1] == val; })[0] || NV_ANS[a.k](S, a)[0];
    nvTalkSend({ id: "ans" }, r[0], { a: r[1] }, { it: "ans", ans: a.k, to: name, opt: { pol: "one" } }); return r[0];
  }
};
// @@WATERNPC_BEGIN
// ======================================================================
// ---------- v91: العائلة والماء، وزر الدفع عند ديميتري ----------
// ======================================================================
var NV_WT = { fixT: -999, offAt: 0, byFam: 0, billDay: -1, retry: 0, knows: 0, repAt: 0 };
var NV_WTDRY = {
  karim: ["لا حول ولا قوة إلا بالله، ولا قطرة! من أغلق الماء؟", "أين الماء؟ الفاتورة تأتينا ولا يأتينا الماء!"],
  layla: ["لماذا لا يوجد ماء؟ كنتُ أحتاجه الآن!", "الماء انقطع… فليذهب أحدكم ويرى المحابس."],
  amir: ["لا ماء؟ في هذا الوقت تحديدًا؟", "ممتاز. لا ماء."],
  nadine: ["ماما! لا يخرج ماء!", "الماء اختفى! أنا لم ألمس شيئًا!"]
};
function wtNvQuiet(S) { return !S || S.away || S.e.away || S._sim || NV_SKIPPING; }
function wtNvFree(S) { return !wtNvQuiet(S) && !S.e.asleep && nvHomeE(S.e) && !(S.job && (S.job.urgent || S.job.sticky || /^wt/.test(S.job.id))); }
// متاح لمهمة تُصَفّ بعد ما بيده (صلاة مثلًا): في البيت ومستيقظ
function wtNvAvail(S) { return !wtNvQuiet(S) && !S.e.asleep && nvHomeE(S.e) && !(S.job && (S.job.urgent || /^wt/.test(S.job.id))) && !(S.next || []).some(function (J) { return /^wt/.test(J.id); }); }
function wtNvAdult(prefer) {
  var A = NV_ORDER.map(function (k) { return NV[k]; }).filter(function (S) { return S && S.P.voice != "nadine"; });
  var L = A.filter(wtNvFree); if (!L.length) L = A.filter(wtNvAvail);
  return L.filter(function (S) { return S === prefer; })[0] || L.filter(function (S) { return S.P.voice == "layla"; })[0] || L[0] || null;
}
function wtNvSpot(lx, ly) { var b = BID.s4; return { b: null, f: 0, x: b.x + lx, y: b.y + ly }; }
function wtNvBusy(id) { return NV_ORDER.some(function (k) { var S = NV[k]; return S && ((S.job && S.job.id == id) || (S.next || []).some(function (J) { return J.id == id; })); }); }
function wtFamilyDry(S, where) {
  if (wtNvQuiet(S)) return;
  if (nvCan(S, "wtdry", 30)) { var L = NV_WTDRY[S.P.voice]; nvSay(S, L[Math.floor(Math.random() * L.length)] + (where ? " (" + where + ")" : ""), 1); }
  wtStartFix(S, "dry");
}
function wtStartFix(S, why) {
  var now = absMin(); if (wtNvBusy("wtfix") || now - NV_WT.fixT < 25 || wtHomeEmpty()) return;
  var F = wtNvAdult(S); if (!F) return; NV_WT.fixT = now;
  var opened = function (S2, J) {
    var c = [];
    if (why == "dry" && !WT.vM) { WT.vM = 1; c.push("الصمام الرئيسي"); }
    if (!WT.vH) { WT.vH = 1; c.push("صمام السخان"); }
    if (why == "dry" && !WT.vO) { WT.vO = 1; c.push("صمام المنزل"); }
    J.closed = c.length; if (c.length) { fuSnd("click"); nvSay(S2, "وجدتُ " + c.join(" و") + " مغلقًا! فتحتُه.", 1); }
    return true;
  };
  var steps = [nvG(wtNvSpot(48, 76), "يتفقد المحابس خلف البيت"), nvW(1, "يتفقد المحابس"), nvD(opened)];
  if (why == "dry") steps = steps.concat([
    nvD(function (S2) { if (wtFrozen()) { nvSay(S2, "الأنابيب متجمّدة من البرد. لا حيلة حتى تطلع الشمس.", 1); return "end"; } return true; }),
    nvG(wtNvSpot(37, 73), "يتفقد الخزان"), nvW(1, "ينظر في الخزان"),
    nvD(function (S2, J) {
      if (WT.tank > 80) { if (!J.closed) nvSay(S2, "المحابس مفتوحة وفي الخزان ماء… عاد الأمر طبيعيًا.", 0); return "end"; }
      nvSay(S2, WT.cut ? "الخزان فارغ… وكاليدور أغلقت محبس الشارع! إنها الفاتورة." : "الخزان فارغ! سأشغّل المضخة من تحت الدرج.", 1);
      if (WT.cut) { NV_WT.knows = 1; NV_WT.billDay = -1; return "end"; }
      return true;
    }),
    nvG("fu:hxPanel", "يتجه إلى لوحة القواطع"),
    nvD(function (S2) {
      wtPumpSet(1); NV_WT.byFam = 1; NV_WT.offAt = 0; fuSnd("thunk");
      if (WT.pB) { NV_WT.repAt = absMin() + 240; nvSay(S2, "رفعتُ القاطع والمضخة لا تدور… يبدو أنها احترقت.", 1); wtPumpSet(0); NV_WT.byFam = 0; }
      else if (!hxOn("wpump")) nvSay(S2, "رفعتُ قاطع المضخة ولا كهرباء تصل إليها.", 1);
      else nvSay(S2, "شغّلتُ المضخة. انتظروا قليلًا حتى يمتلئ الخزان.", 0);
      return true;
    })
  ]);
  else steps = steps.concat([
    nvG("fu:hxPanel", "يتفقد قاطع السخان"),
    nvD(function (S2) {
      var B = HX.brk.c_wh;
      if (!B.on || B.tripped) { B.on = 1; B.tripped = 0; HX.dirty = 1; hxSolve(0); hxPost(); fuSnd("thunk"); nvSay(S2, "قاطع السخان كان نازلًا! رفعتُه، والماء يسخن بعد ساعة.", 1); }
      else nvSay(S2, FUS.whIso ? "مفتاح العزل بجانب السخان مطفأ." : "القاطع مرفوع… السخان يحتاج وقتًا ليسخن.", 0);
      FUS.whIso = 0; return true;
    })
  ]);
  if (F !== S && !wtNvQuiet(S)) nvSay(S, "سيذهب " + nvPRef(F.name) + " ليرى.", 0);
  nvQueue(F, nvJob("wtfix", why == "dry" ? "يبحث عن سبب انقطاع الماء" : "يبحث عن سبب برودة الماء", steps), 1);
}
function wtHomeEmpty() { return !NV_ORDER.some(function (k) { var S = NV[k]; return S && !S.away && !S.e.away && !S.e.asleep && nvHomeE(S.e); }); }

// الحنفيات: من يفتحها على لا شيء يتفاجأ
var _nvTapWT = nvTap;
nvTap = function (S, k, on) {
  if (on && (k == "bTap" || k == "ktTap") && !wtAny()) { wtFamilyDry(S, k == "ktTap" ? "حنفية المطبخ" : "المغسلة"); return false; }
  _nvTapWT(S, k, on); return true;
};
var _nvWashWT = nvWashHands;
nvWashHands = function (S) { if (!wtAny()) { wtFamilyDry(S, "المغسلة"); return; } wtDraw(1.5, !wtCold()); return _nvWashWT.apply(this, arguments); };
var _nvBrushWT = nvBrush;
nvBrush = function (S) { if (!wtAny()) { wtFamilyDry(S, "المغسلة"); return; } wtDraw(1, !wtCold()); return _nvBrushWT.apply(this, arguments); };
var _nvToiletWT = nvUseToilet;
nvUseToilet = function (S, priv) {
  var out = _nvToiletWT.apply(this, arguments);
  if (WT.cist) { WT.cist = 0; WT.cistT = absMin(); }
  else if (wtCold()) wtDraw(6, false);
  else { wtFamilyDry(S, "السيفون"); }
  return out;
};
var _nvShowerWT = nvShowerUse;
nvShowerUse = function (S, sim) {
  var f = wtShFlow(), dry = !wtCold() && !wtHot();
  if (dry) { wtFamilyDry(S, "الدش"); return true; }
  var hot = _nvShowerWT.apply(this, arguments) && wtHot();
  if (sim) { wtDraw(30, false); wtDraw(15, hot); return hot; }
  if (!wtNvQuiet(S)) {
    if (!hot) { wtStartFix(S, "cold"); }
    else if (WT.tT > 36) nvSay(S, "حتى البارد ساخن! الشمس طبخت الخزان.", 0);
  }
  return hot;
};

// الماطور والفاتورة
function wtNvPumpWatch() {
  var now = absMin();
  if (!NV_WT.byFam || !HX.brk.c_pump.on) { NV_WT.byFam = 0; return; }
  if (WT.tank < 985) return;
  if (!NV_WT.offAt) NV_WT.offAt = now + (Math.random() < 0.25 ? 35 : 2); // أحيانًا ينسونه حتى يفيض
  if (now < NV_WT.offAt || wtNvBusy("wtoff")) return;
  var F = wtNvAdult(); if (!F) return;
  nvQueue(F, nvJob("wtoff", "يطفئ المضخة", [nvG("fu:hxPanel", "يتجه إلى لوحة القواطع"), nvD(function (S2) { wtPumpSet(0); NV_WT.byFam = 0; NV_WT.offAt = 0; fuSnd("thunk"); nvSay(S2, WT.ov > 0 ? "نسينا المضخة والخزان يفيض! أطفأتُها." : "امتلأ الخزان، أطفأتُ المضخة.", 1); return true; })]), 1);
}
function wtNvKarim(S) {
  var now = absMin(), tm = wtTm();
  if (WT.pB && NV_WT.repAt && now >= NV_WT.repAt && wtNvAvail(S) && !wtNvBusy("wtrep")) {
    NV_WT.repAt = 0;
    nvQueue(S, nvJob("wtrep", "يصلح المضخة", [nvG("fu:hxPanel", "يطفئ قاطع المضخة"), nvD(function () { wtPumpSet(0); return true; }), nvG(wtNvSpot(54, 74), "يتجه إلى المضخة"), nvW(20, "يبدّل جلدة المضخة"),
      nvD(function (S2) { if (!nvPay("pr_wallet#1", 650)) { nvSay(S2, "المضخة تحتاج إلى طقم بستة دولارات ونصف، وليس معي.", 1); NV_WT.repAt = absMin() + 720; return "end"; } WT.pB = 0; WT.pH = 0; nvSay(S2, "الحمد لله، عادت المضخة تعمل. كلّفتنا طقم إصلاح من عند ديميتري.", 1); return true; }),
      nvG("fu:hxPanel", "يشغّل المضخة"), nvD(function () { wtPumpSet(1); NV_WT.byFam = 1; return true; })]), 0);
    return;
  }
  var due = wtDue(); if (!due) { NV_WT.knows = 0; return; }
  if (NV_WT.billDay == dayN || now < NV_WT.retry || tm < 330 || tm > 1260 || !wtNvAvail(S) || wtNvBusy("wtbill")) return;
  var box = FUC.mb_s4 ? FUC.mb_s4.s[0].slots : [], paper = box.filter(function (z) { return /^wt_(billK|redK)/.test(z || ""); });
  if (!paper.length && !NV_WT.knows && !WT.cut) return;   // لا يعرف بالفاتورة
  NV_WT.billDay = dayN;
  var M = MB.filter(function (m) { return m.bid == "s4"; })[0], steps = [];
  if (paper.length && M) steps = steps.concat([nvG({ b: null, f: 0, x: M.x, y: M.y + 7 }, "يتفقد صندوق البريد"), nvD(function (S2) {
    var s = FUC.mb_s4.s[0].slots, got = 0; for (var i = s.length - 1; i >= 0; i--) if (/^wt_(billK|redK)/.test(s[i] || "")) { fuDynKill(s[i]); s.splice(i, 1); got = 1; }
    if (!got) return "end"; NV_WT.knows = 1; fuClearCache("mb_s4"); FUICO2 = {}; nvSay(S2, "فاتورة الماء: " + prFmt(wtDue()) + "!", 1); return true; })]);
  if (WT.card >= due) steps = steps.concat([nvW(2, "يدفع من تطبيق البنك"), nvD(function (S2) {
    var d = wtDue(); if (!d) return "end"; if (!wtCardPay(d)) return "end"; wtMarkPaid("bank"); NV_WT.knows = 0; nvSay(S2, "دفعتُ فاتورة الماء من البنك. بقي في البطاقة " + prFmt(WT.card) + ".", 0); return true; })]);
  else {
    var b = BID.g1;
    steps = steps.concat([nvG({ b: b, f: 0, x: b.x + 137, y: b.y + 65 }, "يذهب إلى «سلة الجيران» ليدفع"), nvD(function (S2) {
      var d = wtDue(); if (!d) return "end";
      if (!wtAtCounter()) { nvSay(S2, "ديميتري ليس على الصندوق. أعود لاحقًا.", 0); NV_WT.knows = 1; NV_WT.billDay = -1; NV_WT.retry = absMin() + 120; return "end"; }
      if (!nvPay("pr_wallet#1", d)) { nvSay(S2, "الفاتورة " + prFmt(d) + " وليس معي ما يكفي. الله يعين.", 1); NV_WT.knows = 1; return "end"; }
      fuSnd("paper"); wtMarkPaid("cash"); NV_WT.knows = 0; nvSay(S2, "تفضّل يا ديميتري، فاتورة الماء.", 0); wtDimSays("وصلت. أشطب اسمكم قبل أن تغيّر كاليدور رأيها."); return true; })]);
  }
  nvQueue(S, nvJob("wtbill", "يتولّى فاتورة الماء", steps), 0);
}
var WT_NVT = 0;
nvBrain = (function (prev) { return function (S, dt) {
  if (!wtNvQuiet(S) && S.P.voice == "karim") { WT_NVT -= dt; if (WT_NVT <= 0) { WT_NVT = 3; wtNvKarim(S); wtNvPumpWatch(); } }
  return prev(S, dt);
}; })(nvBrain);

// قائمة Talk: ديميتري يسمعك إن كنت قربه
var _nvTalkMainWT = nvTalkMain;
nvTalkMain = function () {
  _nvTalkMainWT.apply(this, arguments);
  if (!wtNearDim(40)) return;
  var box = nvEl("div", "");
  nvEl("div", "nvsub", "يسمعك ديميتري:", box);
  [["دفع فاتورة المياه المطلوبة", "pay"], ["كم المبلغ المستحق على بيتنا؟", "due"], ["السلام عليكم يا ديميتري", "salam"]].forEach(function (q) {
    if (q[1] == "pay" && !wtDue()) return;
    nvEl("button", "it", q[0], box).onclick = function () { nvTalkClose(); wtTalkDim(q[1]); };
  });
  items.insertBefore(box, items.firstChild);
};
// @@WATERNPC_END
// v96: أغلفة سياق الحمام العام، ويجب أن تبقى آخر سطر
if (typeof kbHook == "function") kbHook();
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
module.exports.VERSION = "npc3";
