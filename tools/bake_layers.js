// ======================================================
// يحوّل الجزء الثابت من رسم قطع الأثاث ذات المحتوى (سرير، مكتبة، ثلاجة...) ومن صور الفتح إلى طبقات صور، ويبقي رسم المحتوى وحده في الكود.
//   node tools/bake_layers.js instr <out.js> <meta.json>              نسخة من ThornfieldBehavior.js تسجّل بداية كل جملة ونهايتها وما تكتبه في المتغيرات العامة
//   node tools/bake_layers.js pick <obs.json> <runs.json>             الجمل المتتالية التي لا يتغير رسمها إلا بحالات معروفة
//   node tools/bake_layers.js apply <runs.json> <layers.json>         يضع LYR(...) مكانها، ويكتب الصور وفهرسها
// الملاحظة والتصوير داخل المتصفح: bake_page.js، وتشغيله: bake_run.js. تُعاد الدورة حتى لا يبقى جزء ثابت
// ======================================================
const D = require("./dead.js"), { fs, path, walk } = D, L = D.load(), code = L.code, t = D.parse(code), mode = process.argv[2];
const isFn = n => /Function/.test(n.type), src = n => code.slice(n.start, n.end);
// الجذور: ما يرسم القطع ومشاهد الفتح. وما لا يُستدعى إلا منها يدخل معها
const ROOT = /^(HDP|KO_P|RK_P|KO_H|RK_H|RHP|WD|UXL|KM|FU_DRAW|RZ_\w+|SJ_\w+)([.\[]|$)|^(fuScene|fuRenderScene|fuDrawSec|fuSprite|ktSprite|fuDrawRaw0)$/, NOT = new Set("fR fP fEl fLine pxLine mk mul hs shade hdS fuOutline fuGrit hdWearPass fuBlit ktBlit fgSpr fgMk fgVec fgPick fgIt ixSheet ixPng GL lyOwn glPick ktPen kaPenRot bakeFloor kmEnv uxWorld uxFace uxFlo uxFill uxCover uxPlain".split(" "));
const defs = Object.create(null); t.body.forEach(st => { const e = st.type == "ExpressionStatement" && st.expression; let n = null; if (st.type == "FunctionDeclaration") n = st.id.name; else if (e && e.type == "AssignmentExpression") n = src(e.left); else if (st.type == "VariableDeclaration" && st.declarations.length == 1) n = st.declarations[0].id.name; st.nm = n; if (n) (defs[n] = defs[n] || []).push(st); });
const topAt = p => { let lo = 0, hi = t.body.length - 1; while (lo <= hi) { const m = lo + hi >> 1, s = t.body[m]; if (p < s.start) hi = m - 1; else if (p >= s.end) lo = m + 1; else return s; } return null; };
const ment = Object.create(null); D.parse(code, { onToken: k => { if (k.type.label == "name" && defs[k.value]) (ment[k.value] = ment[k.value] || []).push(k.start); else if (typeof k.value == "string" && /string|template/.test(k.type.label)) { const w = k.value; if (/^[A-Za-z_$][\w$]*$/.test(w) && defs[w]) (ment[w] = ment[w] || []).push(k.start); } } });
const isRoot = st => !!(st && st.nm && ROOT.test(st.nm)), hasFn = st => { let f = false; walk(st, x => { if (isFn(x)) f = true; return !f; }); return f; };
const ex = new Set(Object.keys(defs).filter(n => /^[A-Za-z_$][\w$]*$/.test(n) && !ROOT.test(n) && !NOT.has(n) && defs[n].some(hasFn)));
for (let ch = 1; ch;) { ch = 0; for (const n of ex) if ((ment[n] || []).some(p => { const st = topAt(p); return st && st.nm != n && !isRoot(st) && !ex.has(st.nm); })) { ex.delete(n); ch = 1; } }
const elig = st => isRoot(st) || !!(st && st.nm && ex.has(st.nm));
// ---- الجمل بترتيبها، والمتغيرات ----
const FN = [], ST = [], LISTS = [], CUT = /^(FunctionDeclaration|EmptyStatement|BreakStatement|ContinueStatement|ReturnStatement|ThrowStatement)$/;
const patNames = (p, o) => { if (!p) return; if (p.type == "Identifier") o.push(p.name); else if (p.type == "AssignmentPattern") patNames(p.left, o); else if (p.type == "ArrayPattern") p.elements.forEach(e => patNames(e, o)); else if (p.type == "ObjectPattern") p.properties.forEach(q => patNames(q.value || q.argument, o)); else if (p.type == "RestElement") patNames(p.argument, o); };
const scopeOf = f => { const v = new Map(), add = (n, i) => { if (!v.has(n) || i) v.set(n, i || v.get(n) || null); }; f.params.forEach(p => { const o = []; patNames(p, o); o.forEach(n => v.set(n, "param")); }); if (f.id && f.type == "FunctionExpression") add(f.id.name); walk(f.body, (x, up) => { if (x.type == "FunctionDeclaration") { add(x.id.name, "fn"); return false; } if (isFn(x)) return false; if (x.type == "VariableDeclarator") { const o = []; patNames(x.id, o); o.forEach(n => add(n, x.init && x.id.type == "Identifier" ? x.init.type : null)); } if (x.type == "CatchClause" && x.param) { const o = []; patNames(x.param, o); o.forEach(n => add(n)); } }); return v; };
t.body.forEach(st => { const el = elig(st); (function rec(n, up, fn) {
  if (!n || typeof n.type != "string") return;
  if (isFn(n)) { const f = { i: FN.length, n, up: fn, top: st, v: scopeOf(n), el }; FN.push(f); fn = f; }
  const list = n.type == "BlockStatement" ? n.body : n.type == "SwitchCase" ? n.consequent : null;
  const mkList = (arr, wrap) => { const l = { i: LISTS.length, fn: fn.i, s: [] }; LISTS.push(l); arr.forEach(s => { if (CUT.test(s.type)) { l.s.push(-1); return; } s.sid = ST.length; l.s.push(ST.length); ST.push({ n: s, fn: fn.i, l: l.i, k: l.s.length - 1, wrap }); }); };
  if (fn && list && list.length) mkList(list, 0);
  if (fn && /^(IfStatement|ForStatement|ForInStatement|ForOfStatement|WhileStatement)$/.test(n.type)) ["consequent", "alternate", "body"].forEach(k => { const s = n[k]; if (s && s.type != "BlockStatement" && !CUT.test(s.type) && !(k == "alternate" && s.type == "IfStatement")) mkList([s], 1); });
  if (fn && n.type == "ArrowFunctionExpression" && n.body.type != "BlockStatement") { }
  for (const k in n) { const v = n[k]; if (Array.isArray(v)) v.forEach(x => x && rec(x, n, fn)); else if (v && typeof v.type == "string") rec(v, n, fn); }
})(st, null, null); });
const FNM = new Map(FN.map(f => [f.n, f])); FN.find2 = n => FNM.get(n);
const lookup = (f, name) => { for (; f; f = f.up) if (f.v.has(name)) return f; return null; };
// قلم الرسم المتاح في الدالة: g أو p.g
const penOf = f => { for (let q = f; q; q = q.up) { if (q.v.has("g") && q.v.get("g") != "fn") return "g"; const p = q.v.get("p"); if (q.v.has("p") && (p == "param" || p == "CallExpression")) return "p"; } return null; };
const rngOf = f => { for (let q = f; q; q = q.up) if (q.v.has("rng")) return "rng"; return penOf(f) == "p" ? "p&&p.rng" : null; };
const CTXP = new Set("fillStyle strokeStyle lineWidth globalAlpha globalCompositeOperation imageSmoothingEnabled imageSmoothingQuality font textAlign textBaseline lineCap lineJoin".split(" ")), MUTM = /^(push|pop|shift|unshift|splice|sort|reverse|fill|set|add|delete)$/;
const rootId = n => { while (n && (n.type == "MemberExpression" || n.type == "CallExpression")) n = n.type == "MemberExpression" ? n.object : n.callee; return n && n.type == "Identifier" ? n.name : n && n.type == "ThisExpression" ? "this" : null; };
// كتابة تخرج من الدالة: متغير عام، أو خاصية في كائن جاء من خارجها
const FX = [], fxOf = (n, f) => { let tgt = null; if (n.type == "AssignmentExpression") tgt = n.left; else if (n.type == "UpdateExpression") tgt = n.argument; else if (n.type == "UnaryExpression" && n.operator == "delete") tgt = n.argument; else if (n.type == "CallExpression" && n.callee.type == "MemberExpression" && !n.callee.computed && MUTM.test(n.callee.property.name)) tgt = n.callee; if (!tgt || /Pattern$/.test(tgt.type)) return null;
  if (tgt.type == "Identifier") return lookup(f, tgt.name) ? null : tgt.name; if (tgt.type != "MemberExpression") return null; if (!tgt.computed && CTXP.has(tgt.property.name)) return null;
  const r = rootId(tgt); if (!r) return "?"; const s = lookup(f, r); if (!s) return src(tgt).replace(/\s+/g, " ").slice(0, 60); const k = s.v.get(r); if (s == f && /^(ObjectExpression|ArrayExpression|NewExpression)$/.test(k || "")) return null; if (n.type == "CallExpression" && !/^(push|pop|shift|unshift|splice)$/.test(n.callee.property.name)) return null; return "~" + src(tgt).replace(/\s+/g, " ").slice(0, 60); };
// قيم كل مفتاح في FUS كما يكتبها الكود: null إن كان فيه تعبير لا يُعرف
const domains = () => { const M = Object.create(null), add = (k, v) => { const m = M[k] = M[k] || { v: new Set(), x: [] }; if (v) v.forEach(z => m.v.add(z)); return m; };
  const ev = n => { if (!n) return null; if (n.type == "Literal") return typeof n.value == "string" || typeof n.value == "number" ? [n.value] : n.value == null ? [0] : [+n.value]; if (n.type == "ConditionalExpression" || n.type == "LogicalExpression") { const a = ev(n.consequent || n.left), b = ev(n.alternate || n.right); return a && b ? a.concat(b) : n.type == "LogicalExpression" && n.operator == "&&" && /^(!|<|>|=)/.test(n.left.operator || "") && b ? b.concat(0) : null; } if (n.type == "UnaryExpression") { if (n.operator == "!") return [0, 1]; const a = ev(n.argument); return a && n.operator == "-" ? a.map(z => -z) : null; } if (n.type == "BinaryExpression") { if (/^([<>]=?|[=!]==?)$/.test(n.operator)) return [0, 1]; if (n.operator == "%" && n.right.type == "Literal") return [...Array(n.right.value).keys()]; if (n.operator == "-" && n.left.value === 1) return [0, 1]; } if (n.type == "AssignmentExpression") return ev(n.right); return null; };
  t.body.forEach(st => walk(st, n => { if (n.type == "AssignmentExpression" && n.left.type == "MemberExpression" && n.left.object.type == "Identifier" && n.left.object.name == "FUS") { const k = !n.left.computed ? n.left.property.name : n.left.property.type == "Literal" ? n.left.property.value : null; if (k == null) return; const v = n.operator == "=" ? ev(n.right) : null, m = add(k, v); if (!v) m.x.push(src(n).slice(0, 90)); } if (n.type == "UpdateExpression" && /^FUS\./.test(src(n.argument))) add(n.argument.property.name).x.push(src(n)); }));
  const o = {}; for (const k in M) o[k] = { v: [...M[k].v], x: M[k].x }; return o; };
if (mode == "instr") {
  const E = []; let q = 0;
  ST.forEach((s, i) => { const f = FN[s.fn]; if (!f.el || f.n.end - f.n.start < 40) return; const pen = penOf(f); q++; E.push([s.n.start, 0, (s.wrap ? "{" : "") + "__s(" + i + (pen ? "," + pen : ",0") + (rngOf(f) ? "," + rngOf(f) : "") + ");", i], [s.n.end, 1, ";__e(" + i + ");" + (s.wrap ? "}" : ""), -i]); });
  t.body.forEach(st => { (function rec(n, f) { if (!n || typeof n.type != "string") return; if (isFn(n)) f = FN.find2(n); if (f) { const x = fxOf(n, f); if (x) { const k = FX.length; FX.push(x); E.push([n.start, 0.5, "(__fx(" + k + "),", 1e7 + n.start], [n.end, 0.5, ")", -1e7]); } } for (const k in n) { const v = n[k]; if (Array.isArray(v)) v.forEach(x => x && rec(x, f)); else if (v && typeof v.type == "string") rec(v, f); } })(st, null); });
  E.sort((a, b) => a[0] - b[0] || (a[1] == 1 || a[3] < 0 ? 0 : 1) - (b[1] == 1 || b[3] < 0 ? 0 : 1) || (a[3] < 0 ? b[3] - 0 && a[3] - b[3] : a[3] - b[3]));
  const o = []; let p = 0; E.forEach(e => { o.push(code.slice(p, e[0]), e[2]); p = e[0]; }); o.push(code.slice(p));
  fs.writeFileSync(process.argv[3], L.src.slice(0, L.i0) + o.join("") + L.src.slice(L.j0)); fs.writeFileSync(process.argv[4], JSON.stringify({ fx: FX, dom: domains() }));
  console.log("جمل", ST.length, "مراقَبة", q, "دوال خاصة", ex.size, "كتابات", FX.length); process.exit();
}
module.exports = { D, L, code, t, FN, ST, LISTS, ex, elig, defs, mode, isFn, src, lookup, penOf, rngOf, fxOf, topAt, CTXP };
if (mode == "pick") require("./bake_pick.js"); if (mode == "apply") require("./bake_apply.js");
