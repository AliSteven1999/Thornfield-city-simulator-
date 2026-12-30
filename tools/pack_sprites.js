// يجمع صور Thornfield/furniture/school وThornfield/furniture/homes وThornfield/parts وThornfield/items وThornfield/characters وما في Thornfield/pics.json كلًّا في ملف واحد (pack.json): نسخة احتياطية تستعملها اللعبة إن تعذّر تنزيل صورة منفردة.
//   node tools/pack_sprites.js      ← شغّله بعد تعديل أي صورة أو إضافتها
const fs = require("fs"), path = require("path"), D = path.join(__dirname, "..", "Thornfield", "furniture", "school"), S = JSON.parse(fs.readFileSync(path.join(D, "sprites.json"), "utf8"));
const o = {}; S.files.forEach(f => { o[f] = fs.readFileSync(path.join(D, f)).toString("base64"); });
fs.writeFileSync(path.join(D, "pack.json"), JSON.stringify(o)); console.log(S.files.length + " صورة · " + Math.round(fs.statSync(path.join(D, "pack.json")).size / 1024) + "KB");

const P = require("./png.js");
[["items", "items.json", "الأغراض"], ["furniture/homes", "homes.json", "أثاث البيوت"], ["parts", "parts.json", "أجزاء الأثاث وصور الفتح"], ["characters", "characters.json", "الشخصيات"], ["", "pics.json", "المباني والشارع والسجاد والمصابيح ومحل الورد"]].forEach(z => {
  const I = path.join(__dirname, "..", "Thornfield", z[0]), J = path.join(I, z[1]), X = JSON.parse(fs.readFileSync(J, "utf8")), S = [{}]; let sz = 0, tot = 0;
  X.files.forEach(f => { const b = fs.readFileSync(path.join(I, f)), t = b.toString("base64"); if (!z[0] && sz && sz + t.length > 3e6) { S.push({}); sz = 0; } S[S.length - 1][f] = [P.gitSha(b), t]; sz += t.length; tot += t.length; });
  if (z[0]) fs.writeFileSync(path.join(I, "pack.json"), JSON.stringify(S[0]));
  else { // كثيرة: أجزاء بنحو 3MB، فلا يُعاد تنزيل الكل عند تعديل صورة، ولا تُقرأ دفعة واحدة. عددها في الفهرس
    fs.readdirSync(I).filter(f => /^pack(_\d+)?\.json$/.test(f)).forEach(f => fs.unlinkSync(path.join(I, f))); S.forEach((o, i) => fs.writeFileSync(path.join(I, "pack_" + (i + 1) + ".json"), JSON.stringify(o)));
    fs.writeFileSync(J, fs.readFileSync(J, "utf8").replace(/^\{("packs":\d+,)?/, "{\"packs\":" + S.length + ","));
  }
  console.log(z[2] + ": " + X.files.length + " صورة · " + Math.round(tot / 1024) + "KB" + (S.length > 1 ? " في " + S.length + " أجزاء" : ""));
});

// Thornfield/files.json: قائمة المشغّل (ThornfieldLoader.js). files ما ينزّله الجهاز ملفًا ملفًا، وpacked الصور الموجودة داخل الملفات المجمّعة ببصماتها
const R = path.join(__dirname, ".."), T = path.join(R, "Thornfield"), sha = p => P.gitSha(fs.readFileSync(path.join(R, p))), L = { files: {}, packed: {} };
S.files.forEach(f => { const p = "Thornfield/furniture/school/" + f; L.packed[p] = sha(p); });
[["items/", "items.json"], ["furniture/homes/", "homes.json"], ["parts/", "parts.json"], ["characters/", "characters.json"], ["", "pics.json"]].forEach(z => JSON.parse(fs.readFileSync(path.join(T, z[0] + z[1]), "utf8")).files.forEach(f => { const p = "Thornfield/" + z[0] + f; L.packed[p] = sha(p); }));
(function walk(d) { fs.readdirSync(path.join(R, d)).sort().forEach(f => { const p = d + "/" + f; if (fs.statSync(path.join(R, p)).isDirectory()) walk(p); else if (!L.packed[p] && !p.endsWith(".md") && p !== "Thornfield/files.json") L.files[p] = sha(p); }); })("Thornfield");
["Thornfield_city_simulator.js", "ThornfieldBehavior.js", "ThornfieldNPC.js"].forEach(p => { L.files[p] = sha(p); });
fs.writeFileSync(path.join(T, "files.json"), JSON.stringify(L).replace(/,"/g, ',\n"')); console.log("قائمة المشغّل: " + Object.keys(L.files).length + " ملفًا للتنزيل · " + Object.keys(L.packed).length + " صورة داخل المجمّعة");
