// اسم ملف الطبقات لكل قطعة أو صورة فتح: من tools/data/parts_names.json (يكتبه bake_owners.js)
const fs = require("fs"), path = require("path"), F = path.join(__dirname, "data", "parts_names.json"), N = fs.existsSync(F) ? JSON.parse(fs.readFileSync(F)) : {};
module.exports = (o, used) => { let n = N[o] || (o[0] == "s" ? "furniture/other/" : "open/other/") + o.replace(/^[a-z]+:/, "").replace(/[^\w]+/g, "_").toLowerCase(); used[n] = (used[n] || 0) + 1; return used[n] > 1 ? n + "_v" + used[n] : n; };
