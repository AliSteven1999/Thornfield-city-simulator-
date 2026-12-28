// يجمع صور Thornfield/furniture/school وThornfield/furniture/homes وThornfield/parts وThornfield/items وما في Thornfield/pics.json كلًّا في ملف واحد (pack.json): نسخة احتياطية تستعملها اللعبة إن تعذّر تنزيل صورة منفردة.
//   node tools/pack_sprites.js      ← شغّله بعد تعديل أي صورة أو إضافتها
const fs = require("fs"), path = require("path"), D = path.join(__dirname, "..", "Thornfield", "furniture", "school"), S = JSON.parse(fs.readFileSync(path.join(D, "sprites.json"), "utf8"));
const o = {}; S.files.forEach(f => { o[f] = fs.readFileSync(path.join(D, f)).toString("base64"); });
fs.writeFileSync(path.join(D, "pack.json"), JSON.stringify(o)); console.log(S.files.length + " صورة · " + Math.round(fs.statSync(path.join(D, "pack.json")).size / 1024) + "KB");

[["items", "items.json", "الأغراض"], ["furniture/homes", "homes.json", "أثاث البيوت"], ["parts", "parts.json", "أجزاء الأثاث وصور الفتح"], ["", "pics.json", "الشارع والمباني والسجاد والمصابيح ومحل الورد"]].forEach(z => { const I = path.join(__dirname, "..", "Thornfield", z[0]), P = require("./png.js"), q = {}, L = JSON.parse(fs.readFileSync(path.join(I, z[1]), "utf8")).files; L.forEach(f => { const b = fs.readFileSync(path.join(I, f)); q[f] = [P.gitSha(b), b.toString("base64")]; });
  fs.writeFileSync(path.join(I, "pack.json"), JSON.stringify(q)); console.log(z[2] + ": " + L.length + " صورة · " + Math.round(fs.statSync(path.join(I, "pack.json")).size / 1024) + "KB"); });
