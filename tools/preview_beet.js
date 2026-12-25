// ======================================================
// معاينة الشمندر (تُشغَّل على الحاسوب، لا داخل اللعبة):
//   node tools/preview_beet.js
// ترسم مراحل الشمندر وحالاته فوق التربة المحروثة المعتمدة، وتكتب اللوحات في pixel_previews/beet/ .
// الأصل غرض سلة الجيران (igProd ig_beet): كرة خمرية بلمعة وحزوز، وسيقان حمراء، وورق أخضر بعروق وردية.
// خمسة جذور في البقعة كما في FARMING_PLAN.md.
// ======================================================
const path = require("path"), { run, ROOT } = require("./preview_lettuce.js"), OUT = path.join(ROOT, "pixel_previews", "beet");

function BEET() {
  const W = 52, H = 64, BX = 26, BY = 48, hx = s => s.split(" ").map(c => [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16)));
  const h2 = (a, b, s) => { let h = (Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(s, 1274126177)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  // حافة الورقة، ظلها، لونها، ضوؤها، عرقها، ساقها، ظل ساقها
  const L = { ok: hx("#24501e #3a7a2a #468a34 #62a444 #d04a74 #b02050 #7a1438"), dull: hx("#4a4e22 #6c7032 #82843e #9c9850 #b8687a #96445a #643044"), old: hx("#3c4a22 #58702c #6c8236 #8c9a44 #c0506c #9a2a4c #64183a"),
    dead: hx("#3e2a1c #604630 #7a5a3a #967448 #a87858 #704430 #4c2c22"), rot: hx("#2c2412 #4a4020 #625628 #7c6c34 #6a3a34 #54242c #34141c"), pale: hx("#5c8444 #82a860 #9cbc74 #b6d08c #e08aa4 #d8688c #a84468"), cold: hx("#2c2632 #4c3444 #60404e #785060 #b85878 #8c2c50 #561a38") };
  const B = { ok: hx("#34061a #560e2a #7a1438 #9a2450 #c04a74"), dry: hx("#38141e #5a2434 #743446 #8a4a5a #a4687a"), rot: hx("#1e0a10 #38141a #4e2022 #66302c #7e4a3a"), wood: hx("#34101a #581a2a #702a38 #8a4450 #a86c68"), cold: hx("#300a20 #501434 #702048 #8c3a60 #b46c90") };
  function plant(kind, sd) {
    const px = new Float32Array(W * H * 4), rn = k => h2(sd * 31 + 7, k, 9), on = new Set();
    const put = (x, y, c, a) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const k = (y * W + x) * 4; a = a == null ? 1 : a; if (px[k + 3] < 0.05) { px[k] = c[0]; px[k + 1] = c[1]; px[k + 2] = c[2]; px[k + 3] = a; } else { for (let i = 0; i < 3; i++) px[k + i] += (c[i] - px[k + i]) * a; px[k + 3] = Math.max(px[k + 3], a); } if (a > 0.95) on.add(y * W + x); };
    const shade = (rx, ry, dy) => { for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if (x * x / (rx * rx) + y * y / (ry * ry) < 0.97) put(BX + x + 1, BY + y + (dy || 0), [18, 11, 8], 0.42); };
    // ورقة: ساق حمراء ثم نصل. a زاويتها، S طول ساقها، N طول نصلها، w نصف عرضه، d تدلّيها
    function leaf(o) {
      const T = o.S + o.N, ca = Math.cos(o.a), sa = Math.sin(o.a), x0 = BX + (o.x || 0), y0 = o.y, P = o.p, fl = BY + 1 + rn(o.i + 70) * 3, at = u => { const y = y0 + sa * u + (o.d || 0) * u * u / T, z = y - fl; return [x0 + ca * u * (o.sx || 1), z > -3 ? fl - 3 / (1 + Math.max(0, z + 3) / 3) : y]; }, M = new Map(), ph = rn(o.i + 40) * 6; let lk = null;
      for (let u = 0; u <= o.S + o.N * 0.3; u += 0.25) { const q = at(u), x = Math.round(q[0]), y = Math.round(q[1]), k = x + y * W; if (k === lk) continue; lk = k; put(x, y, P[5]); if (o.fat && u < o.S * 0.75) put(x + 1, y, P[6]); }
      for (let t = 0; t <= 1; t += 0.02) for (let s = -1; s <= 1; s += 0.06) { const u = o.S + o.N * t, q = at(u), q1 = at(u + 0.5), dx = q1[0] - q[0], dy = q1[1] - q[1], n = Math.hypot(dx, dy), w = o.w * Math.pow(Math.sin(Math.PI * Math.min(0.999, t * 0.9 + 0.06)), 0.7) * (1 - t * 0.15) * (1 + (o.rf == null ? 0.13 : o.rf) * Math.sin(t * 17 + ph + (s > 0 ? 2 : 0))), x = Math.round(q[0] - dy / n * s * w), y = Math.round(q[1] + dx / n * s * w), k = y * W + x, z = M.get(k); if (!z || Math.abs(s) < Math.abs(z[1])) M.set(k, [t, s]); }
      M.forEach((q, k) => { const x = k % W, y = (k - x) / W, out = !M.has(k - 1) || !M.has(k + 1) || !M.has(k - W) || !M.has(k + W), lit = (ca * q[1] - sa * 0) * (ca >= 0 ? 1 : 1) < 0; let c = out ? P[0] : lit ? P[3] : q[0] < 0.45 ? P[1] : P[2]; if (out && (!M.has(k - W) || !M.has(k - 1)) && lit) c = P[1];
        if (o.burn && q[0] > 1 - o.burn * (0.7 + 0.6 * rn(o.i + 60)) && (out || q[0] > 1 - o.burn / 2)) c = out ? [150, 104, 52] : [186, 142, 74]; if (o.spot && !out && h2(x >> 1, y >> 1, sd) < o.spot) c = o.sc; put(x, y, c); });
      lk = null; for (let t = 0; t < 0.8; t += 0.02) { const q = at(o.S + o.N * t), k = Math.round(q[0]) + Math.round(q[1]) * W; if (k !== lk && M.has(k)) { put(k % W, (k - k % W) / W, P[4]); lk = k; } }
      if (o.w > 2.3) for (const t of [0.24, 0.5]) for (const s of [-1, 1]) for (let v = 0.4; v < 0.72; v += 0.3) { const q = at(o.S + o.N * (t + v * 0.2)), x = Math.round(q[0] - sa * s * v * o.w), y = Math.round(q[1] + ca * s * v * o.w), z = M.get(y * W + x); if (z && Math.abs(z[1]) < 0.8) put(x, y, P[4], 0.34); }
    }
    function fan(n, S, N, w, y, p, o) { o = o || {}; const l = []; for (let i = 0; i < n; i++) { const f = n > 1 ? i / (n - 1) * 2 - 1 : 0, out = Math.abs(f); l.push(Object.assign({ a: -1.5708 + f * (o.sp || 1.2) + (rn(i + (o.k || 0)) - 0.5) * 0.22, S: S * (0.88 + rn(i + 9) * 0.24), N: N * (0.9 + rn(i + 19) * 0.2) * (1 - out * 0.08), w: w * (0.92 + rn(i + 29) * 0.16), x: f * (o.r || 1), y, p, i: i + (o.k || 0), o: out }, o.all, { d: (o.d || 0) * (0.3 + out) })); } l.sort((a, b) => (o.up ? b.o - a.o : a.o - b.o)).forEach(leaf); }
    // الجذر: كرة كغرض المتجر، يظهر منها up بكسلات فوق التراب، ثم حافة تراب حولها
    function ball(r, up, C, o) {
      o = o || {}; const cy = BY - up + r; for (let y = -r - 1; y <= up - r; y++) for (let x = -r - 1; x <= r + 1; x++) { const d = (x * x + y * y) / ((r + 0.4) * (r + 0.4)); if (d > 1) continue; let v = 0.52 - x / r * 0.3 - y / r * 0.34; if (d > 0.74) v -= 0.34 * (x + y > -r * 0.4 ? 1 : 0.55); put(BX + x, cy + y, C[Math.max(0, Math.min(4, Math.floor(v * 5)))]); }
      if (r > 4) { [[-2, 0], [1, 1], [-1, 3], [2, -1]].forEach((q, i) => { if (q[1] - 1 <= up - r) { put(BX + q[0], cy + q[1] - 1, C[0], 0.75); put(BX + q[0] + 1, cy + q[1] - 1, C[0], 0.75); } }); if (!o.mat) { put(BX - Math.round(r * 0.45), cy - Math.round(r * 0.5), [226, 134, 164]); put(BX - Math.round(r * 0.45) + 1, cy - Math.round(r * 0.5), C[4]); } }
      for (let x = -r - 2; x <= r + 2; x++) { const e = Math.abs(x) > r ? 0 : 1, y = BY + (h2(x + 9, sd, 3) < 0.4 ? 1 : 0); put(BX + x, y, h2(x, sd, 5) < 0.5 ? [92, 62, 40] : [64, 42, 28]); if (e) put(BX + x, y + 1, [40, 25, 17]); if (h2(x, sd, 8) < 0.22) put(BX + x, y - 1, [112, 78, 52]); }
    }
    const top = (f, c, c2) => { const T = [...on].filter(k => !on.has(k - W)); T.forEach(k => { const x = k % W, y = (k - x) / W; if (y >= BY - 1 || !f(x, y)) return; put(x, y, c, 0.95); if (c2 && h2(x, y, 4) < 0.65) put(x, y + 1, c2, 0.9); }); };
    const K = {
      seed() { for (let x = -5; x <= 5; x++) { put(BX + x, BY, [38, 24, 16], 0.8); put(BX + x, BY + 1, [30, 18, 12], 0.8); put(BX + x, BY + 2, [104, 72, 48], 0.7); } [[-3, 0], [2, 0]].forEach((q, i) => { [[0, 0, 2], [1, 0, 1], [2, 0, 0], [0, 1, 1], [1, 1, 0], [2, 1, 0], [1, -1, 2], [i ? 0 : 2, -1, 1]].forEach(z => put(BX + q[0] + z[0], BY + q[1] + z[1], [[96, 70, 42], [142, 108, 66], [190, 154, 102]][z[2]])); }); },
      sprout() { shade(4, 1, 1); [[-1, 0], [1, 1]].forEach((q, i) => { const X = BX + q[0] * 2; for (let y = 0; y < 5 + i; y++) put(X, BY - y, [[122, 20, 56], [176, 32, 80], [208, 74, 116]][Math.min(2, y >> 1)]); const Y = BY - 5 - i; [[-3, -1, 1], [-2, -1, 3], [-1, 0, 2], [-2, 0, 1], [1, 0, 2], [2, -1, 3], [3, -1, 1], [2, 0, 1]].forEach(z => put(X + z[0] * 0.9, Y + z[1], L.ok[z[2]])); put(X, Y, L.ok[4]); }); },
      young() { shade(7, 3, 1); fan(5, 4.5, 8, 2.5, BY - 1, L.ok, { sp: 0.95, r: 1.5, d: 0.16 }); },
      forming() { shade(9, 3, 1); fan(4, 7.5, 9, 2.9, BY - 4, L.ok, { sp: 0.5, r: 1.5, d: 0.05, k: 30 }); fan(5, 6, 9.5, 2.9, BY - 3, L.ok, { sp: 1.05, r: 2.5, d: 0.16, up: 0 }); ball(5, 4, B.ok); },
      ready(o) { o = o || {}; shade(11, 4, 1); const a = Object.assign({ fat: 1 }, o.all); fan(5, 10.5, 11, 3.3, BY - 7, o.p || L.ok, { sp: 0.55, r: 2, d: 0.04, k: 30, all: a }); fan(6, 7.5, 11, 3.2, BY - 7, o.p || L.ok, { sp: 1.08, r: 3, d: 0.17, all: a }); ball(7, 8, o.b || B.ok, o); },
      hole() { shade(8, 4, 0); for (let y = -3; y <= 3; y++) for (let x = -6; x <= 6; x++) { const d = x * x / 36 + y * y / 9 + (h2(x, y, sd) - 0.5) * 0.2; if (d < 1) put(BX + x, BY + y, d > 0.7 ? (y < 0 ? [58, 36, 24] : [116, 80, 54]) : y < -1 ? [22, 13, 9] : [34, 21, 14]); } for (let i = 0; i < 9; i++) { const a = i * 0.7 + rn(i), x = BX + Math.cos(a) * 8, y = BY + Math.sin(a) * 4.4; put(x, y, [126, 88, 60]); put(x + 1, y, [98, 66, 44]); put(x, y + 1, [52, 33, 22]); } put(BX + 1, BY + 1, [150, 60, 84]); put(BX + 2, BY + 2, [122, 40, 64]); },
      wilt() { shade(14, 4, 1); fan(9, 6, 10, 2.7, BY - 6, L.dull, { sp: 1.3, r: 3, d: 0.95, up: 1, all: { burn: 0.2, sx: 0.95 } }); ball(6, 7, B.dry, { mat: 1 }); },
      saved() { K.ready({ all: { fat: 1, burn: 0.3 } }); },
      dead() { shade(12, 3, 1); fan(7, 6, 8, 1.7, BY - 4, L.dead, { sp: 1.35, r: 2.5, d: 1.0, up: 1, all: { rf: 0.35 } }); ball(5, 5, L.dead.slice(0, 4).concat([L.dead[4]]), { mat: 1 }); },
      wood() { K.ready({ p: L.old, b: B.wood, mat: 1, all: { fat: 1, burn: 0.16, spot: 0.12, sc: [168, 120, 48] } }); [[-4, -4], [-3, -4], [-2, -5], [-1, -4], [0, -4], [2, -3], [3, -4], [4, -3], [-3, -2], [-2, -2], [1, -6], [1, -5]].forEach((q, i) => put(BX + q[0], BY + q[1], i % 3 ? [170, 128, 92] : [206, 172, 132])); },
      rot() { for (let y = -5; y <= 5; y++) for (let x = -13; x <= 13; x++) if (x * x / 169 + y * y / 25 + (h2(x >> 1, y >> 1, sd) - 0.5) * 0.35 < 0.92) put(BX + x, BY + y, [30, 20, 12], 0.6); fan(8, 5, 10, 2.8, BY - 5, L.rot, { sp: 1.4, r: 2.5, d: 1.1, up: 1, all: { spot: 0.2, sc: [128, 118, 50] } }); ball(6, 6, B.rot, { mat: 1 }); [[-3, -3], [-2, -3], [-3, -2], [-2, -4], [2, -2], [3, -2], [2, -1]].forEach((q, i) => put(BX + q[0], BY + q[1], i % 3 ? [214, 218, 204] : [98, 126, 110])); },
      shady() { shade(6, 2, 1); fan(4, 12, 7, 1.9, BY - 1, L.pale, { sp: 0.5, r: 1.5, d: 0.22 }); },
      dorm() { shade(12, 3, 1); fan(6, 5, 8, 2.3, BY - 5, L.cold, { sp: 1.4, r: 2.5, d: 0.9, up: 1 }); ball(6, 7, B.cold); top((x, y) => h2(x, y, sd + 5) < 0.4, [220, 232, 244]); },
      snow() { K.dorm(); top((x, y) => h2(x >> 1, y >> 1, sd) < 0.9, [246, 250, 255], [206, 220, 238]); }
    };
    K[kind](); return px;
  }
  window.LETT = { W, H, BX, BY, plant };
}

const ST = [["seed", "1. بذرة", "كتل خشنة متعرجة في شق ضحل"], ["sprout", "2. بادرة", "سيقان حمراء رفيعة وفلقتان"], ["young", "3. نبتة", "أوراق خضراء بعروق حمراء"], ["forming", "4. ظهور الكتف", "كتف الجذر يرفع التراب حوله"], ["ready", "5. جاهزة للحصاد", "كرة خمرية نصفها فوق التراب"], ["hole", "بعد القلع", "حفرة وتراب مقلوب، ولا ساق تبقى"]];
const BAD = [["wilt", "ذابلة (إنذار)", "سيقان مرتخية على التراب. السقي ينقذها", "dry"], ["saved", "أُنقذت بعد العطش", "عادت، وبقيت الأطراف بنية"], ["dead", "ميتة", "تيبست كلها، وانكمش جذرها", "crust"], ["wood", "قاسية", "حر الصيف شقق جذرها وصيّره خشبيًا", "dry"], ["rot", "متعفنة", "ورق رخو وعفن أبيض على الجذر", "flood"], ["shady", "قليلة الشمس", "سيقان طويلة رفيعة بلا جذر", "wet"], ["dorm", "ساكنة شتاءً", "ورق قليل خمري. لا تموت، وتنتظر الربيع", "frozen", "winter"], ["snow", "تحت الثلج", "الجذر سليم تحت الثلج", "frozen", "winter", 0.42]];
const spots = [[9, 11], [31, 11], [20, 20], [9, 29], [31, 29]];
const SHEETS = [
  { file: "1_stages_close", title: "مراحل الشمندر عن قرب", sub: "نبتة واحدة مكبّرة", items: ST.map(s => ({ k: s[0], name: s[1], note: s[2], close: 1 })) },
  { file: "2_states_close", title: "حالات الشمندر عن قرب", sub: "نبتة واحدة مكبّرة", items: BAD.map(s => ({ k: s[0], name: s[1], note: s[2], soil: s[3], season: s[4], snow: s[5], close: 1 })) },
  { file: "3_stages_patch", title: "مراحل الشمندر في البقعة", sub: "خمسة جذور في البقعة المحروثة الواحدة", spots, items: ST.map(s => ({ k: s[0], name: s[1] })) },
  { file: "4_states_patch", title: "حالات الشمندر في البقعة", spots, items: BAD.map(s => ({ k: s[0], name: s[1], soil: s[3], season: s[4], snow: s[5] })) },
  { file: "5_field", title: "حقل شمندر", spots, items: [{ name: "كل المراحل متجاورة", note: "ثم ذابلة وميتة وقاسية ومتعفنة في الصف الأخير", w: 200, h: 124, zoom: 2.1, field: [[20, 20, "wet", "sprout"], [60, 20, "wet", "young"], [100, 20, "wet", "forming"], [140, 20, "wet", "ready"], [20, 66, "dry", "wilt"], [60, 66, "crust", "dead"], [100, 66, "dry", "wood"], [140, 66, "flood", "rot"]] }] }];

if (require.main === module) run(OUT, [BEET], SHEETS);
