// يحذف من كود الصفحة (ThornfieldBehavior.js والقالب في Thornfield_city_simulator.js) كل دالة وجدول لا يصل إليه شيء حي،
// ومعها سلسلة ما يغلّفها (X = (function (prev) {...})(X)) وأسماؤها المستعارة (var _x = X).
// node tools/dead_reach.js [عدّ فقط: -n]
const D = require("./dead.js"), { fs, path, R, parse, walk, cut } = D, NW = /[A-Za-z_$][\w$]*/g;
const T = path.join(R, "Thornfield_city_simulator.js");
const loadT = () => { const s = fs.readFileSync(T, "utf8"), i0 = s.lastIndexOf("<script>", s.indexOf("function doorSprite(")) + 8, j0 = s.indexOf("</script>", i0); return { src: s, i0, j0, code: s.slice(i0, j0), save: c => fs.writeFileSync(T, s.slice(0, i0) + c + s.slice(j0)) }; };
const PURE_CALL = /^(Set|Map|WeakMap|Object|Array)$/;
// تعبير بلا أثر جانبي: قراءة فقط
const quiet = n => { let ok = true; walk(n, x => { if (/^Function|ArrowF/.test(x.type)) return false; if (x.type == "CallExpression" && /Function/.test(x.callee.type)) { if (!wrap(x)) ok = false; return false; } if (x.type == "NewExpression" && x.callee.type == "Identifier" && PURE_CALL.test(x.callee.name)) return; if (/^(CallExpression|NewExpression|AssignmentExpression|UpdateExpression|AwaitExpression|TaggedTemplateExpression)$/.test(x.type)) ok = false; }); return ok; };
// (function (prev) { var a = ..; function b() {}; return function ..; })(X)
function wrap(c) { const f = c.callee, B = f.body; return c.arguments.every(quiet) && B.type == "BlockStatement" && B.body.every(s => s.type == "FunctionDeclaration" || s.type == "VariableDeclaration" && s.declarations.every(d => !d.init || quiet(d.init)) || s.type == "ReturnStatement" && (!s.argument || quiet(s.argument))); }
function owner(st) { // الاسم الذي تخصه الجملة، أو null إن كان لها أثر
  if (st.type == "FunctionDeclaration") return [st.id.name]; if (st.type == "EmptyStatement") return ["·"];
  if (st.type == "VariableDeclaration") return st.declarations.every(d => d.id.type == "Identifier" && (!d.init || quiet(d.init))) ? st.declarations.map(d => d.id.name) : null;
  if (st.type == "ExpressionStatement") { let e = st.expression; const L = e.type == "SequenceExpression" ? e.expressions : [e], O = []; for (const a of L) { if (a.type != "AssignmentExpression" || a.operator != "=" || !quiet(a.right)) return null; let l = a.left; while (l.type == "MemberExpression") { if (l.computed && !quiet(l.property)) return null; l = l.object; } if (l.type != "Identifier") return null; O.push(l.name); } return O; }
  return null; }
function mentions(code) { const m = []; const t = parse(code, { onToken: k => { if (k.type.label == "name") m.push([k.start, k.value]); else if (typeof k.value == "string" && /^(string|template)$/.test(k.type.label)) (k.value.match(NW) || []).forEach(w => m.push([k.start, w])); } }); return { t, m }; }
function run(opt = {}) { const Ls = { B: D.load(), T: loadT() }, rest = Ls.B.src.slice(0, Ls.B.i0) + Ls.B.src.slice(Ls.B.j0) + Ls.T.src.slice(0, Ls.T.i0) + Ls.T.src.slice(Ls.T.j0) + fs.readFileSync(path.join(R, "ThornfieldNPC.js"), "utf8");
  const live = new Set(), Q = [], by = new Map(), all = []; const hit = w => { if (!live.has(w)) { live.add(w); Q.push(w); } };
  for (const k of ["T", "B"]) { const { t, m } = mentions(Ls[k].code); let i = 0; t.body.forEach(st => { while (i < m.length && m[i][0] < st.start) i++; const ws = new Set(), dn = new Set(st.type == "VariableDeclaration" ? st.declarations.filter(d => !d.init || /^(Object|Array)Expression$/.test(d.init.type) && quiet(d.init)).map(d => d.id.start) : []); while (i < m.length && m[i][0] < st.end) { if (!dn.has(m[i][0])) ws.add(m[i][1]); i++; } const o = opt.keep && opt.keep(st) ? null : owner(st), n = { k, st, o, ws, live: 0 }; all.push(n); if (!o) return; o.forEach(x => { if (!by.has(x)) by.set(x, []); by.get(x).push(n); }); }); }
  (rest.match(NW) || []).forEach(hit); const go = n => { if (n.live) return; n.live = 1; n.ws.forEach(hit); }; all.forEach(n => { if (!n.o) go(n); }); while (Q.length) (by.get(Q.pop()) || []).forEach(go);
  const dead = all.filter(n => !n.live), out = { names: [...new Set(dead.flatMap(n => n.o))], tot: dead.reduce((a, n) => a + n.st.end - n.st.start, 0), n: dead.length };
  if (!opt.dry) for (const k of ["T", "B"]) { const L = dead.filter(n => n.k == k).map(n => [n.st.start, n.st.end + (Ls[k].code[n.st.end] == "\n" ? 1 : 0)]); if (L.length) Ls[k].save(cut(Ls[k].code, L)); }
  return out; }
// تعريف أول يعقبه تعريف ثانٍ للاسم نفسه (أو لخانة الجدول نفسها) قبل أن يقرأه أحد
function over(opt = {}) { let tot = 0; const names = []; for (const L of [loadT(), D.load()]) { const t = parse(L.code), d = D.overridden(t); d.forEach(e => { names.push(e[0]); tot += e[1].end - e[1].start; }); if (!opt.dry && d.length) L.save(cut(L.code, d.map(e => [e[1].start, e[1].end + (L.code[e[1].end] == "\n" ? 1 : 0)]))); } return { names, tot }; }
module.exports = { run, over, loadT, owner, quiet, mentions };
if (require.main === module) { const dry = process.argv.includes("-n"); let r = over({ dry }); console.log("مُستبدل", r.tot, r.names.join(" ").slice(0, 600)); for (let i = 0; i < 9; i++) { r = run({ dry }); console.log("لا يصل إليه شيء", r.n, "جملة", r.tot, "حرف:", r.names.join(" ").slice(0, 4000)); if (dry || !r.n) break; const q = over(); if (q.names.length) console.log("مُستبدل", q.tot, q.names.join(" ")); } }
