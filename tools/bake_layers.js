// ======================================================
// يحوّل الجزء الثابت من رسّامات القطع التي يظهر محتواها (سرير، مكتبة، ثلاجة...) إلى طبقات صور، ويبقي رسم المحتوى وحده في الكود.
//   node tools/bake_layers.js instr <out.js> <meta.json>                     نسخة تسجّل بداية كل جملة رسم ونهايتها
//   node tools/bake_layers.js pick <meta.json> <obs.json> <runs.json>         يختار الجمل المتتالية التي لا يتغير رسمها إلا بأرقام حالة معروفة
//   node tools/bake_layers.js apply <runs.json> <layers.json>                 يضع GL(...) مكانها ويكتب الصور
// الملاحظة والتصوير داخل المتصفح: bake_page.js
// ======================================================
const D = require("./dead.js"), { fs, path, walk } = D, L = D.load(), code = L.code, t = D.parse(code), mode = process.argv[2];
// ---- كل الجمل داخل الدوال، بترتيب ثابت ----
const FN = [], ST = [], LISTS = []; // LISTS: قوائم الجمل المتتالية
const SKIP = new Set("fR fP fEl fLine pxLine mk mul hs shade hdS lvSh fuSprite ktSprite fuOutline fuGrit hdWearPass fuBlit ktBlit fgSpr fgMk fgVec ixSheet ixPng GL".split(" "));
const isFn = n => /^(FunctionDeclaration|FunctionExpression|ArrowFunctionExpression)$/.test(n.type);
const nameOf = (n, up) => n.id ? n.id.name : up && up.type == "AssignmentExpression" && up.right == n ? code.slice(up.left.start, up.left.end) : up && up.type == "VariableDeclarator" ? up.id.name : null;
t.body.forEach(function (st) { (function rec(n, up, fn) {
  if (!n || typeof n.type != "string") return; if (isFn(n)) { const f = { i: FN.length, n, name: nameOf(n, up), up: fn, top: st }; FN.push(f); fn = f; }
  const list = n.type == "BlockStatement" ? n.body : n.type == "SwitchCase" ? n.consequent : null;
  if (fn && list && list.length) { const l = { i: LISTS.length, fn: fn.i, s: [] }; LISTS.push(l); list.forEach(s => { if (/^(FunctionDeclaration|EmptyStatement|BreakStatement|ContinueStatement)$/.test(s.type)) { l.s.push(-1); return; } l.s.push(ST.length); ST.push({ n: s, fn: fn.i, l: l.i, wrap: 0 }); }); }
  if (fn && /^(IfStatement|ForStatement|ForInStatement|ForOfStatement|WhileStatement)$/.test(n.type)) ["consequent", "alternate", "body"].forEach(k => { const s = n[k]; if (!s || /^(BlockStatement|EmptyStatement|BreakStatement|ContinueStatement)$/.test(s.type) || k == "alternate" && s.type == "IfStatement") return; const l = { i: LISTS.length, fn: fn.i, s: [ST.length] }; LISTS.push(l); ST.push({ n: s, fn: fn.i, l: l.i, wrap: 1 }); });
  for (const k in n) { const v = n[k]; if (Array.isArray(v)) v.forEach(x => x && rec(x, n, fn)); else if (v && typeof v.type == "string") rec(v, n, fn); }
})(st, null, null); });
// ---- الدوال التي لا تعمل إلا داخل رسّامات القطع ----
const PAINT = /^(HDP|KO_P|RK_P|KO_H|RK_H)\b/, root = new Set(), named = Object.create(null), inFn = (f, S) => { for (; f; f = f.up) if (S.has(f.i)) return true; return false; };
FN.forEach(f => { if (f.name && /^[A-Za-z_$][\w$]*$/.test(f.name) && !f.up) (named[f.name] = named[f.name] || []).push(f); });
t.body.forEach(st => walk(st, (n, up) => { if (n.type == "AssignmentExpression" && PAINT.test(code.slice(n.left.start, n.left.end))) FN.forEach(f => { if (f.n.start >= n.right.start && f.n.end <= n.right.end) root.add(f.i); }); if (n.type == "CallExpression" && /^(fuSprite|ktSprite)$/.test(n.callee.name || "")) { const a = n.arguments[2]; if (a && isFn(a)) FN.forEach(f => { if (f.n == a) root.add(f.i); }); } }));
// إعادة التعريف: x = (function (prev) {...})(x) تُحسب من تعريفات x
const defs = Object.create(null); t.body.forEach(st => { const e = st.type == "ExpressionStatement" && st.expression; if (st.type == "FunctionDeclaration") (defs[st.id.name] = defs[st.id.name] || []).push(st); else if (e && e.type == "AssignmentExpression" && e.left.type == "Identifier") (defs[e.left.name] = defs[e.left.name] || []).push(st); else if (st.type == "VariableDeclaration" && st.declarations.length == 1 && st.declarations[0].init) (defs[st.declarations[0].id.name] = defs[st.declarations[0].id.name] || []).push(st); });
const ment = Object.create(null), fnAt = []; FN.forEach(f => { if (!f.up) fnAt.push(f); }); D.parse(code, { onToken: k => { if (k.type.label == "name" && defs[k.value]) (ment[k.value] = ment[k.value] || []).push(k.start); else if (typeof k.value == "string" && /string|template/.test(k.type.label)) (k.value.match(/[A-Za-z_$][\w$]*/g) || []).forEach(w => { if (defs[w]) (ment[w] = ment[w] || []).push(-1); }); } });
const excl = new Set(Object.keys(defs).filter(n => defs[n].some(s => FN.some(f => f.top == s)))); const owner = p => { let lo = 0, hi = fnAt.length - 1; while (lo <= hi) { const m = lo + hi >> 1, f = fnAt[m].n; if (p < f.start) hi = m - 1; else if (p >= f.end) lo = m + 1; else return fnAt[m]; } return null; };
const topOf = new Map(); Object.keys(defs).forEach(n => defs[n].forEach(s => topOf.set(s, n))); const inner = (p, f) => { let best = null; FN.forEach(g => 0); return best; };
const rootSpan = [...root].map(i => [FN[i].n.start, FN[i].n.end]).sort((a, b) => a[0] - b[0]), inRoot = p => { for (const r of rootSpan) if (p >= r[0] && p < r[1]) return true; return false; };
for (let ch = 1; ch;) { ch = 0; for (const n of excl) { const ok = (ment[n] || []).every(p => { if (p < 0) return false; if (defs[n].some(s => p >= s.start && p < s.end)) return true; if (inRoot(p)) return true; const f = owner(p); if (!f) return false; const nm = topOf.get(f.top); return nm && excl.has(nm); }); if (!ok) { excl.delete(n); ch = 1; } } }
const exF = new Set(); FN.forEach(f => { const nm = topOf.get(f.top); if (nm && excl.has(nm) && f.top.type != "VariableDeclaration" || inFn(f, root)) exF.add(f.i); });
const meta = { st: ST.length };
if (mode == "instr") { const E = []; ST.forEach((s, i) => { let f = FN[s.fn], skip = false; for (let g = f; g; g = g.up) if (g.name && SKIP.has(g.name)) skip = true; const tn = topOf.get(f.top); if (tn && SKIP.has(tn)) skip = true; if (skip || !exF.has(s.fn)) return; const b = ";__e(" + i + ");" + (s.wrap ? "}" : ""), a = (s.wrap ? "{" : "") + "__s(" + i + ");"; E.push([s.n.start, 0, a, i], [s.n.end, 1, b, -i]); });
  // إدراج نقاط فقط: نبني النص من اليسار لليمين
  E.sort((a, b) => a[0] - b[0] || b[1] - a[1] || a[3] - b[3]); let o = [], p = 0; E.forEach(e => { o.push(code.slice(p, e[0]), e[2]); p = e[0]; }); o.push(code.slice(p)); fs.writeFileSync(process.argv[3], L.src.slice(0, L.i0) + o.join("") + L.src.slice(L.j0)); fs.writeFileSync(process.argv[4], JSON.stringify({ n: ST.length, ex: ST.map((s, i) => exF.has(s.fn) ? 1 : 0).join("") })); console.log("جمل", ST.length, "دوال", FN.length, "رسّامات", root.size, "خاصة بالرسّامات", excl.size); process.exit(); }
module.exports = { D, L, code, t, FN, ST, LISTS, exF, excl, defs, topOf, mode, isFn };
if (mode == "pick") require("./bake_pick.js"); if (mode == "apply") require("./bake_apply.js");
