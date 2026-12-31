// يطبع من ThornfieldBehavior.js ما تحتاجه الأدوات بصيغة JSON: look سجل المظهر، وwear كل قطعة قد يلبسها كل شخص. المصدر واحد: اللعبة.
const fs = require("fs"), s = fs.readFileSync(__dirname + "/../../ThornfieldBehavior.js", "utf8"), cut = (a, b, k) => { const i = s.indexOf(a), j = s.indexOf(b, i); return s.slice(i, j + k); };
const NPC_LOOK = eval("(" + cut("var NPC_LOOK = {", "\n};", 2).slice(15) + ")"), PK = {}, PKDEF = {};
// أغراض الملابس من صورها نفسها في Thornfield/items/clothes، وأصنافها من wear_items.json (tools/characters/wear_items.js)
const items = JSON.parse(fs.readFileSync(__dirname + "/wear_items.json", "utf8"));
const wear = new Function("NPC_LOOK", "PK", "PKDEF", cut("// @@WEAR_BEGIN", "// @@WEAR_END", 0) + "\nreturn woAll;")(NPC_LOOK, PK, PKDEF)(items);
process.stdout.write(JSON.stringify({ look: NPC_LOOK, wear }));
