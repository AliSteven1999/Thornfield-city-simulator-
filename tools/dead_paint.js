// يحذف من ThornfieldBehavior.js دوال رسم الأغراض المحوّلة إلى صور، ثم كل دالة أو جدول رسم لم يعد أحد يذكره.   node tools/dead_paint.js <kinds.json> [--write]
const fs = require("fs"), path = require("path"), A = require("acorn"), R = path.join(__dirname, ".."), F = path.join(R, "ThornfieldBehavior.js");
let src = fs.readFileSync(F, "utf8"); const K = JSON.parse(fs.readFileSync(process.argv[2])), KEEP = { ham_gtr: 1 }, gone = new Set(K.gone.filter(k => !KEEP[k])), write = process.argv.includes("--write");
const O = { ecmaVersion: 2022 }, walk = (n, f, up) => { if (!n || typeof n.type != "string") return; if (f(n, up) === false) return; for (const k in n) { const v = n[k]; if (Array.isArray(v)) v.forEach(x => x && walk(x, f, n)); else if (v && typeof v.type == "string") walk(v, f, n); } };
const page = s => { const i = s.indexOf("const PAGE_JS = `") + 17; let j = i; for (; j < s.length; j++) { if (s[j] == "\\") { j++; continue; } if (s[j] == "`") break; } return [i, j]; };
let [i0, j0] = page(src), code = src.slice(i0, j0), before = code.length; const ORIG = code; if (/\$\{/.test(code)) throw new Error("قالب فيه تعبير");
const esc = []; // تهريب القالب: يُحلَّل النص الخام بعد تبديل المهرَّب بطول ثابت
const parse = s => A.parse(s.replace(/\\\\/g, " \\").replace(/\\`/g, " `"), O);
const cut = (s, L) => { L.sort((a, b) => b[0] - a[0]); let last = Infinity; L.forEach(e => { if (e[1] > last) throw new Error("تداخل"); last = e[0]; s = s.slice(0, e[0]) + (e[2] || "") + s.slice(e[1]); }); return s; };
const lit = n => n && n.type == "Literal" ? n.value : null, isKA = n => n && n.type == "MemberExpression" && !n.computed && n.object.name == "KA" ? n.property.name : null, E = [], odd = [];
const ast = parse(code);
ast.body.forEach(st => { const e = st.type == "ExpressionStatement" ? st.expression : null;
  if (e && e.type == "AssignmentExpression" && e.left.type == "MemberExpression" && e.left.property.name == "draw" && isKA(e.left.object)) { if (gone.has(isKA(e.left.object))) E.push([st.start, st.end]); return; }
  walk(st, n => {
    if (n.type == "AssignmentExpression" && isKA(n.left) && gone.has(isKA(n.left)) && n.right.type == "ObjectExpression") { const P = n.right.properties, d = P.findIndex(p => p.key && p.key.name == "draw"); if (d >= 0) { E.push(d ? [P[d - 1].end, P[d].end] : [P[d].start, P[d + 1] ? P[d + 1].start : P[d].end]); return false; } }
    if (n.type == "CallExpression" && /^(kh|igK|igProd)$/.test(n.callee.name || "") && n.arguments.length > 3) { const k = lit(n.arguments[0]), a = n.arguments[3]; if (k == null ? a.type != "Literal" : gone.has(k) && a.type != "Literal") { E.push([a.start, a.end, "null"]); const f = n.callee.name == "igProd" && n.arguments[4]; if (f && f.type == "ObjectExpression") f.properties.forEach((q, i) => { if (/^(face|cube)$/.test(q.key.name)) E.push(i ? [f.properties[i - 1].end, q.end] : [q.start, f.properties[1] ? f.properties[1].start : q.end]); }); if (k == null) odd.push(code.slice(n.start, n.start + 60).replace(/\n/g, " ")); n.arguments.forEach((x, i) => { if (i != 3 && i != 4) walk(x, () => 0); }); return false; } }
  }); });
code = cut(code, E); console.log("رسوم حُذفت", E.length, "أحرف", before - code.length); console.log("بلا اسم ثابت:\n" + odd.join("\n"));
// الدوال التي لم يعد أحد يذكرها (يُحسب الذكر في الأسماء وداخل النصوص، لا في التعليقات)
const rest = src.slice(0, i0) + src.slice(j0) + fs.readFileSync(path.join(R, "Thornfield_city_simulator.js"), "utf8") + fs.readFileSync(path.join(R, "ThornfieldNPC.js"), "utf8"), RW = new Map(); (rest.match(/[A-Za-z_$][\w$]*/g) || []).forEach(w => RW.set(w, 1));
const pure = n => { let ok = true; walk(n, x => { if (/^Function|ArrowF/.test(x.type)) return false; if (/^(CallExpression|NewExpression|AssignmentExpression|UpdateExpression|MemberExpression|Identifier)$/.test(x.type) && !(x.type == "Identifier")) ok = false; }); return ok; };
let tot = 0, names = [], old = null; const dead0 = findDead(ORIG, new Set()); // ما كان ميتًا قبل الحذف لا يُلمس
function findDead(code, skip) { const names = []; const s2 = code.replace(/\\\\/g, " \\").replace(/\\`/g, " `"), cnt = new Map(), T = [], add = (w, p) => { let a = cnt.get(w); if (!a) cnt.set(w, a = []); a.push(p); };
  const t = A.parse(s2, Object.assign({ onToken: k => { if (k.type.label == "name") add(k.value, k.start); else if (typeof k.value == "string" && (k.type.label == "string" || k.type.label == "template")) (k.value.match(/[A-Za-z_$][\w$]*/g) || []).forEach(w => add(w, k.start)); } }, O)), L = [], dup = {};
  t.body.forEach(st => { if (st.type == "FunctionDeclaration") dup[st.id.name] = (dup[st.id.name] || 0) + 1; });
  t.body.forEach(st => { let nm = null; if (st.type == "FunctionDeclaration") nm = st.id.name; else if (st.type == "VariableDeclaration" && st.declarations.length == 1 && st.declarations[0].init && /^(ObjectExpression|ArrayExpression|FunctionExpression|Literal)$/.test(st.declarations[0].init.type) && pure(st.declarations[0].init)) nm = st.declarations[0].id.name; if (!nm || RW.has(nm) || dup[nm] > 1) return; if ((cnt.get(nm) || []).every(p => p >= st.start && p < st.end)) { L.push([st.start, st.end + (code[st.end] == "\n" ? 1 : 0)]); names.push(nm); } });
  return { L: L.filter((_, i) => !skip.has(names[i])), names: names.filter(n => !skip.has(n)) }; }
const skip = new Set(dead0.names); for (let round = 0; round < 40; round++) { const d = findDead(code, skip); if (!d.L.length) break; const b = code.length; code = cut(code, d.L); tot += b - code.length; names.push(...d.names); }
console.log("دوال وجداول ميتة", names.length, "أحرف", tot, "· قبل", before, "بعد", code.length); console.log(names.join(" ").slice(0, 1500));
parse(code); if (write) { fs.writeFileSync(F, src.slice(0, i0) + code + src.slice(j0)); console.log("كُتب"); }
