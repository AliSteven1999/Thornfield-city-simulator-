// يجمع صور Thornfield/furniture/school في ملف واحد (pack.json): نسخة احتياطية تستعملها اللعبة إن تعذّر تنزيل صورة منفردة.
//   node tools/pack_sprites.js      ← شغّله بعد تعديل أي صورة أو إضافتها
const fs = require("fs"), path = require("path"), D = path.join(__dirname, "..", "Thornfield", "furniture", "school"), S = JSON.parse(fs.readFileSync(path.join(D, "sprites.json"), "utf8"));
const o = {}; S.files.forEach(f => { o[f] = fs.readFileSync(path.join(D, f)).toString("base64"); });
fs.writeFileSync(path.join(D, "pack.json"), JSON.stringify(o)); console.log(S.files.length + " صورة · " + Math.round(fs.statSync(path.join(D, "pack.json")).size / 1024) + "KB");
