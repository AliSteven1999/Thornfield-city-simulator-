// ======================================================
// معاينة الشمندر (تُشغَّل على الحاسوب، لا داخل اللعبة):
//   node tools/preview_beet.js
// ترسم مراحل الشمندر وحالاته فوق التربة المحروثة المعتمدة، وتكتب اللوحات في pixel_previews/beet/ .
// الأصل غرض سلة الجيران (igProd ig_beet): كرة خمرية بلمعة وحزوز، وسيقان حمراء، وورق أخضر بعروق وردية.
// خمسة جذور في البقعة كما في FARMING_PLAN.md.
// ======================================================
const path = require("path"), { run, ROOT } = require("./preview_lettuce.js"), OUT = path.join(ROOT, "pixel_previews", "beet");

// الرسّام نفسه الذي في اللعبة، فلا تختلف المعاينة عنها
const SRC = require("fs").readFileSync(path.join(ROOT, "ThornfieldBehavior.js"), "utf8"), BEET = SRC.slice(SRC.indexOf("var BEET = (function"), SRC.indexOf("// @@V144_END")) + ";window.LETT = BEET;0";

const ST = [["seed", "1. بذرة", "كتل خشنة متعرجة في شق ضحل"], ["sprout", "2. بادرة", "سيقان حمراء رفيعة وفلقتان"], ["young", "3. نبتة", "أوراق خضراء بعروق حمراء"], ["forming", "4. ظهور الكتف", "كتف الجذر يرفع التراب حوله"], ["ready", "5. جاهزة للحصاد", "كرة خمرية نصفها فوق التراب"], ["hole", "بعد القلع", "حفرة وتراب مقلوب، ولا ساق تبقى"]];
const BAD = [["wilt", "ذابلة (إنذار)", "سيقان مرتخية على التراب. السقي ينقذها", "dry"], ["saved", "أُنقذت بعد العطش", "عادت، وبقيت الأطراف بنية"], ["dead", "ميتة", "تيبست كلها، وانكمش جذرها", "crust"], ["wood", "قاسية", "حر الصيف شقق جذرها وصيّره خشبيًا", "dry"], ["rot", "متعفنة", "ورق رخو وعفن أبيض على الجذر", "flood"], ["shady", "قليلة الشمس", "سيقان طويلة رفيعة بلا جذر", "wet"], ["dorm", "ساكنة شتاءً", "ورق قليل خمري. لا تموت، وتنتظر الربيع", "frozen", "winter"], ["snow", "تحت الثلج", "الجذر سليم تحت الثلج", "frozen", "winter", 0.42]];
const spots = [[9, 11], [31, 11], [20, 20], [9, 29], [31, 29]];
const SHEETS = [
  { file: "1_stages_close", title: "مراحل الشمندر عن قرب", sub: "نبتة واحدة مكبّرة", items: ST.map(s => ({ k: s[0], name: s[1], note: s[2], close: 1 })) },
  { file: "2_states_close", title: "حالات الشمندر عن قرب", sub: "نبتة واحدة مكبّرة", items: BAD.map(s => ({ k: s[0], name: s[1], note: s[2], soil: s[3], season: s[4], snow: s[5], close: 1 })) },
  { file: "3_stages_patch", title: "مراحل الشمندر في البقعة", sub: "خمسة جذور في البقعة المحروثة الواحدة", spots, items: ST.map(s => ({ k: s[0], name: s[1] })) },
  { file: "4_states_patch", title: "حالات الشمندر في البقعة", spots, items: BAD.map(s => ({ k: s[0], name: s[1], soil: s[3], season: s[4], snow: s[5] })) },
  { file: "5_field", title: "حقل شمندر", spots, items: [{ name: "كل المراحل متجاورة", note: "ثم ذابلة وميتة وقاسية ومتعفنة في الصف الأخير", w: 200, h: 124, zoom: 2.1, field: [[20, 20, "wet", "sprout"], [60, 20, "wet", "young"], [100, 20, "wet", "forming"], [140, 20, "wet", "ready"], [20, 66, "dry", "wilt"], [60, 66, "crust", "dead"], [100, 66, "dry", "wood"], [140, 66, "flood", "rot"]] }] }];

if (require.main === module) run(OUT, [BEET], SHEETS);
