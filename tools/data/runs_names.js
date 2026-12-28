// أين تُحفظ كتل كل دالة: [المجلد، اسم الملف، 1 = بلا اسم الفرع]. أول قاعدة تطابق اسم الدالة هي المستعملة
const R = [
];
const snake = s => s.replace(/~\d+$/, "").replace(/([a-z0-9])([A-Z])/g, "$1_$2").replace(/[^A-Za-z0-9]+/g, "_").replace(/^_|_$/g, "").toLowerCase();
module.exports = { min: 2, skip: null, R, where: nm => { for (const r of R) { const m = nm.match(r[0]); if (m) return [r[1], r[2] == null ? snake(nm) : typeof r[2] == "function" ? r[2](m) : nm.replace(r[0], r[2]), r[3]]; } return ["misc", snake(nm)]; } };
