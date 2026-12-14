// ======================================================
// مولّد صور طبقات الأرض الخارجية (يُشغَّل مرة واحدة على الحاسوب، لا داخل اللعبة):
//   node tools/gen_ground_tiles.js
// يكتب الصور في Thornfield/ground/ ، وكل صورة بلاطة 256×256 بكسل متصلة الحواف من الجهات الأربع
// (4 بكسل لكل وحدة عالم → البلاطة تغطي 64 وحدة). اللعبة تستوردها جاهزة ولا ترسم العشب بنفسها.
//
//   dirt_base.png            الطبقة 1: تراب نظيف (بلا طين ولا تشقق)
//   grass_<فصل>.png          الطبقة 2: عشب كامل الطول (الحصيرة alpha=254، الشفرات alpha=255)
//   grass_dry_<فصل>.png      عشب جاف باهت لمواضع الجفاف
//   grass_cut_<فصل>.png      عشب مقصوص بالجزازة (أعقاب قصيرة وقصاصات)
//   mud.png / dry_crack.png  الطبقة 3: رقعة الطين ورقعة الطين الجاف المتشقق
//   snow.png                 الطبقة 4: سطح الثلج
// ======================================================
const fs = require("fs"), path = require("path"), zlib = require("zlib");
const T = +(process.env.TILE || 512), K = T / 256, OUT = path.join(__dirname, "..", "Thornfield", "ground");

// ---------- PNG ----------
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc(buf) { let c = 0xffffffff; for (const b of buf) c = CRC[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]), c = Buffer.alloc(4); c.writeUInt32BE(crc(td));
  return Buffer.concat([len, td, c]);
}
// PNG بلوحة ألوان (أصغر بكثير لفن البكسل) إن كانت الألوان ≤ 256، وإلا RGBA
function writePNG(file, W, H, D) {
  for (let st = 6; new Set(Array.from({ length: W * H }, (_, i) => D[i * 4] << 24 | D[i * 4 + 1] << 16 | D[i * 4 + 2] << 8 | D[i * 4 + 3])).size > 256; st += 2) quant(D, st);
  const pal = new Map(), idx = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) {
    const key = (D[i * 4] << 24 | D[i * 4 + 1] << 16 | D[i * 4 + 2] << 8 | D[i * 4 + 3]) >>> 0;
    let p = pal.get(key); if (p === undefined) { p = pal.size; pal.set(key, p); }
    if (p < 256) idx[i] = p;
  }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4); ihdr[8] = 8; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  let raw, extra = [];
  if (pal.size <= 256) {
    ihdr[9] = 3;
    raw = Buffer.alloc(H * (W + 1));
    for (let y = 0; y < H; y++) { raw[y * (W + 1)] = 0; for (let x = 0; x < W; x++) raw[y * (W + 1) + 1 + x] = idx[y * W + x]; }
    const P = Buffer.alloc(pal.size * 3), A = Buffer.alloc(pal.size);
    for (const [k, i] of pal) { P[i * 3] = k >>> 24; P[i * 3 + 1] = (k >>> 16) & 255; P[i * 3 + 2] = (k >>> 8) & 255; A[i] = k & 255; }
    extra.push(chunk("PLTE", P));
    if ([...A].some(a => a < 255)) extra.push(chunk("tRNS", A));
  } else {
    ihdr[9] = 6;
    raw = Buffer.alloc(H * (W * 4 + 1));
    for (let y = 0; y < H; y++) { raw[y * (W * 4 + 1)] = 0; D.copy ? 0 : 0; for (let x = 0; x < W * 4; x++) raw[y * (W * 4 + 1) + 1 + x] = D[y * W * 4 + x]; }
  }
  const png = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), ...extra, chunk("IDAT", zlib.deflateSync(raw, { level: 9 })), chunk("IEND", Buffer.alloc(0))]);
  fs.writeFileSync(path.join(OUT, file), png);
  return { file, colors: pal.size, bytes: png.length };
}

// ---------- ضجيج دوري (يلتف على البلاطة فلا تظهر حواف) ----------
function h2(x, y, s) { let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 2147483647)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
const md = (a, n) => ((a % n) + n) % n;
// value noise دوري: الخلية = cell بكسل، الدورة = T
function pvn(x, y, cell, s) {
  const P = T / cell, u = x / cell, v = y / cell, xi = Math.floor(u), yi = Math.floor(v);
  let fx = u - xi, fy = v - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  const x0 = md(xi, P), x1 = md(xi + 1, P), y0 = md(yi, P), y1 = md(yi + 1, P);
  const a = h2(x0, y0, s), b = h2(x1, y0, s), c = h2(x0, y1, s), d = h2(x1, y1, s);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}
const cl = v => v < 0 ? 0 : v > 255 ? 255 : Math.round(v);
function img() { return new Uint8Array(T * T * 4); }
function set(D, x, y, c, a) { x = md(x, T); y = md(y, T); const k = (y * T + x) * 4; D[k] = cl(c[0]); D[k + 1] = cl(c[1]); D[k + 2] = cl(c[2]); D[k + 3] = a == null ? 255 : a; }
function get(D, x, y) { x = md(x, T); y = md(y, T); const k = (y * T + x) * 4; return [D[k], D[k + 1], D[k + 2], D[k + 3]]; }
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const add = (a, v, k) => [a[0] + v, a[1] + v, a[2] + v * (k == null ? 0.7 : k)];
// تكميم خفيف: درجات محدودة كي تبقى الصورة فن بكسل حقيقي (لوحة ألوان صغيرة)
function quant(D, step) { for (let i = 0; i < D.length; i += 4) for (let c = 0; c < 3; c++) D[i + c] = cl(Math.round(D[i + c] / step) * step); }

// ---------- 1) التراب الأساس ----------
function dirt() {
  const D = img(), B = [116, 90, 62];
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
    const v = (pvn(x, y, 64 * K, 11) - 0.5) * 16 + (pvn(x, y, 16 * K, 12) - 0.5) * 14 + (pvn(x, y, 4 * K, 13) - 0.5) * 10 + (h2(x, y, 14) - 0.5) * 8;
    set(D, x, y, add(B, v, 0.8));
  }
  // فتات داكن وحبيبات فاتحة وحصى صغير جدًا (تراب نظيف: بلا طين ولا شقوق)
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
    const r = h2(x, y, 15);
    if (r < 0.018) { const c = get(D, x, y); set(D, x, y, add(c, -22)); if (h2(x, y, 16) < 0.5) set(D, x + 1, y, add(c, -16)); }
    else if (r < 0.03) { const c = get(D, x, y); set(D, x, y, add(c, 20)); }
    else if (r < 0.0309) { // حصاة: 3×2 رمادية مع لمعة وظل
      const g = 128 + h2(x, y, 17) * 30, P = [g, g * 0.94, g * 0.86];
      set(D, x, y, add(P, 14)); set(D, x + 1, y, P); set(D, x + 2, y, add(P, -12));
      set(D, x, y + 1, add(P, -8)); set(D, x + 1, y + 1, add(P, -18)); set(D, x + 2, y + 1, add(P, -28));
      set(D, x + 1, y + 2, add(B, -30)); set(D, x + 2, y + 2, add(B, -24));
    }
  }
  quant(D, 4);
  return D;
}

// ---------- 2) العشب ----------
// b أرض/حصيرة، d جذر، m وسط، t طرف، a طرف مختلف (نفس ألوان العشب الذي اعتمده المستخدم)
const PAL = {
  spring: { b: [70, 112, 44], d: [38, 66, 28], m: [92, 142, 56], t: [146, 190, 84], a: [184, 210, 110], clov: [84, 146, 70], tipA: 0.08 },
  summer: { b: [58, 98, 38], d: [30, 56, 24], m: [76, 122, 46], t: [118, 160, 66], a: [176, 168, 92], clov: [80, 138, 64], tipA: 0.14 },
  autumn: { b: [104, 98, 52], d: [66, 60, 32], m: [132, 126, 62], t: [184, 166, 92], a: [128, 136, 66], clov: [108, 128, 58], tipA: 0.25 },
  winter: { b: [88, 98, 66], d: [62, 66, 48], m: [108, 114, 78], t: [150, 148, 106], a: [172, 162, 116], clov: [92, 112, 70], tipA: 0.2 }
};
const DRY = {
  spring: { b: [112, 106, 58], d: [80, 74, 40], m: [148, 138, 74], t: [190, 178, 110], a: [160, 160, 90], clov: [120, 126, 64], tipA: 0.2 },
  summer: { b: [128, 112, 60], d: [92, 78, 42], m: [168, 146, 80], t: [210, 188, 122], a: [188, 170, 100], clov: [140, 132, 70], tipA: 0.25 },
  autumn: { b: [122, 100, 54], d: [86, 68, 38], m: [164, 136, 74], t: [206, 176, 108], a: [178, 144, 80], clov: [136, 120, 62], tipA: 0.3 },
  winter: { b: [118, 110, 84], d: [88, 82, 62], m: [146, 138, 104], t: [184, 174, 138], a: [164, 156, 122], clov: [120, 116, 88], tipA: 0.25 }
};
const MAT = 254; // alpha الحصيرة (بين الشفرات): اللعبة تفرّقها عن الشفرة (255) عند حواف الفجوات
function grass(P, kind, seed) {
  const D = img(), cut = kind == "cut", M = 16 * K, EH = T + 2 * M, E = new Uint8Array(T * EH * 4);
  // تُرسم البلاطة على لوحة أطول (16 صفًا زائدًا فوق وتحت) والصفوف من الأبعد للأقرب بلا التفاف رأسي،
  // ثم يُقص الوسط: فالشفرات عند الحافة العليا والسفلى مرسومة بالترتيب الصحيح ولا يظهر خط حين تتكرر البلاطة
  let OFF = 0;
  const set = (_D, x, y, c, a) => { const yy = y + OFF + M; if (yy < 0 || yy >= EH) return; const k = (yy * T + md(x, T)) * 4; E[k] = cl(c[0]); E[k + 1] = cl(c[1]); E[k + 2] = cl(c[2]); E[k + 3] = a == null ? 255 : a; };
  // الحصيرة: جذور وأوراق متشابكة قريبة من الأرض
  for (let yy = -M; yy < T + M; yy++) for (let x = 0; x < T; x++) {
    const y = md(yy, T); OFF = yy - y;
    const lush = pvn(x, y, 64 * K, seed + 1), v = (pvn(x, y, 32 * K, seed + 2) - 0.5) * 16 + (pvn(x, y, 8 * K, seed + 3) - 0.5) * 12 + (h2(x, y, seed + 4) - 0.5) * 10;
    const c = cut ? mix(P.b, P.m, 0.3 + lush * 0.3) : mix(P.d, P.b, 0.4 + lush * 0.35); // المقصوص: سيقان مكشوفة أفتح
    set(D, x, y, add(c, v * (cut ? 0.6 : 1), 0.6), MAT);
  }
  const clovN = (x, y) => pvn(x, y, 32 * K, seed + 5);
  // النفل (ثلاث وريقات) ولسان الحمل (وردة أوراق مسطحة) والقش، ثم الشفرات صفًا صفًا من الأبعد
  for (let YY = -M; YY < T + M; YY++) for (let X = 0; X < T; X++) {
    const Y = md(YY, T); OFF = YY - Y;
    const r = h2(X, Y, seed + 10), r2 = h2(X, Y, seed + 11), r3 = h2(X, Y, seed + 12);
    if (!cut && kind != "dry" && r < 0.0011) { // لسان الحمل
      const nL = 5 + Math.floor(r2 * 3), base = r3 * 6.28, L = P.clov;
      for (let q = 0; q < nL; q++) {
        const an = base + q * 6.28 / nL, ln = 4 + ((q * 7 + Math.floor(r2 * 9)) % 3);
        for (let t = 0; t <= ln; t++) {
          const lx = X + Math.round(Math.cos(an) * t), ly = Y + Math.round(Math.sin(an) * t * 0.6), sh = Math.sin(an) > 0 ? 10 : -6;
          set(D, lx, ly, add(L, sh - 18, 0.5));
          if (t > 0 && t < ln - 1) set(D, lx + Math.round(-Math.sin(an)), ly + Math.round(Math.cos(an) * 0.6), add(L, -28, 0.5));
          if (t > 0 && t < ln) set(D, lx, ly, add(L, 14, 0.5));
        }
      }
      continue;
    }
    const cv = clovN(X, Y);
    if (!cut && cv > 0.68 && r < 0.05) { // نفل
      const L = P.clov;
      for (let q = 0; q < 3; q++) {
        const ox = q == 0 ? -2 : q == 1 ? 1 : -1, oy = q == 2 ? -3 : -1;
        set(D, X + ox, Y + oy, L); set(D, X + ox + 1, Y + oy, add(L, 9));
        set(D, X + ox, Y + oy + 1, add(L, -20)); set(D, X + ox + 1, Y + oy + 1, add(L, -10));
        if (r2 < 0.5) set(D, X + ox + (r3 < 0.5 ? 0 : 1), Y + oy, add(L, 38));
      }
      continue;
    }
    if (r < 0.06 && r > 0.052 + (kind == "dry" ? -0.03 : 0)) { // قش: شفرة ميتة ملقاة
      const tl = Math.round((4 + Math.floor(r2 * 5)) * (1 + (K - 1) * 0.5)), dir = r3 < 0.5 ? 1 : -1, tc = kind == "dry" ? add(P.t, 8) : [176, 156, 98];
      for (let t = 0; t < tl; t++) set(D, X + t * dir, Y - Math.floor(t * r3 * 0.6), add(tc, (t % 2) * 10));
      continue;
    }
    if (cut && r < 0.075 && r > 0.06) { // قصاصات العشب المقصوص ملقاة فوق الأعقاب
      const tl = 2 + Math.floor(r2 * 3), dir = r3 < 0.5 ? 1 : -1, tc = mix(P.m, P.t, 0.5);
      for (let t = 0; t < tl; t++) set(D, X + t * dir, Y - (t > 1 ? 1 : 0), add(tc, (t % 2) * 8));
      continue;
    }
    // شفرة عشب
    const dens = cut ? 0.62 : (kind == "dry" ? 0.5 : 0.56) * (1 - (cv > 0.68 ? 0.45 : 0));
    if (r2 > dens) continue;
    const lush = pvn(X, Y, 64 * K, seed + 1);
    let h = cut ? 1 + Math.floor(r3 * 1.6 * K) : Math.round((3 + Math.floor(r3 * 3 + lush * 4)) * (1 + (K - 1) * 0.5));
    const lean = (pvn(X, Y, 28 * K, seed + 13) - 0.5) * 1.8 + (h2(X, Y, seed + 14) - 0.5) * 1.2;
    const k = h2(X, Y, seed + 15), j = h2(X, Y, seed + 16), bv = (h2(X, Y, seed + 17) - 0.5) * 16;
    const tip = k < P.tipA ? P.a : P.t;
    for (let q = 0; q < h; q++) {
      const t = h == 1 ? 0.8 : q / (h - 1);
      let c = t < 0.5 ? mix(P.d, P.m, t * 2) : mix(P.m, tip, (t - 0.5) * 2);
      if (cut && q == h - 1) c = add(mix(P.m, P.t, 0.45), 4); // طرف مقطوع فاتح
      if (j < 0.35) c = mix(c, P.d, 0.18);
      set(D, X + Math.round(lean * t * t * h * 0.5), Y - q, add(c, bv, 0.5), 255);
    }
    if (!cut && j > 0.84 && h > 3) set(D, X + Math.round(lean * 0.25 * h) - 1, Y - h + 2, add(tip, 18), 255);
  }
  D.set(E.subarray(M * T * 4, (M + T) * T * 4));
  quant(D, 4);
  return D;
}

// ---------- 3) رقعة الطين ورقعة الطين الجاف المتشقق ----------
function mud() {
  const D = img(), B = [78, 58, 40];
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
    const n = pvn(x, y, 32 * K, 31), v = (n - 0.5) * 18 + (pvn(x, y, 8 * K, 32) - 0.5) * 12 + (h2(x, y, 33) - 0.5) * 6;
    let c = add(B, v, 0.8);
    const wet = pvn(x, y, 24 * K, 34);
    if (wet > 0.62) { c = mix(c, [56, 44, 34], Math.min(1, (wet - 0.62) * 6)); if (h2(x, y, 35) < 0.006 && wet > 0.7) { c = [138, 130, 120]; } } // ماء لامع في المنخفضات
    set(D, x, y, c);
  }
  // حواف المنخفضات (ضوء على الحافة العليا) وحصى مغروس
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
    const a = pvn(x, y, 24 * K, 34), b = pvn(x, y + 1, 24 * K, 34);
    if (a < 0.6 && b >= 0.6) set(D, x, y, add(get(D, x, y), 18));
    if (h2(x, y, 36) < 0.0012) { const g = 120 + h2(x, y, 37) * 30; set(D, x, y, [g, g * 0.94, g * 0.86]); set(D, x + 1, y, [g - 16, g * 0.94 - 16, g * 0.86 - 14]); set(D, x, y + 1, add(B, -26)); }
  }
  quant(D, 4);
  return D;
}
function dryCrack() {
  const D = img(), B = [164, 138, 100], pts = [], G = 8, S = T / G;
  for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) pts.push([(i + 0.15 + h2(i, j, 41) * 0.7) * S, (j + 0.15 + h2(i, j, 44) * 0.7) * S]); // نقاط مبعثرة على شبكة: لا تتلاصق
  const N = pts.length;
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
    let d1 = 1e9, d2 = 1e9, best = 0;
    for (let i = 0; i < N; i++) {
      let dx = Math.abs(x - pts[i][0]), dy = Math.abs(y - pts[i][1]); if (dx > T / 2) dx = T - dx; if (dy > T / 2) dy = T - dy;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d < d1) { d2 = d1; d1 = d; best = i; } else if (d < d2) d2 = d;
    }
    const plate = (h2(best, 3, 41) - 0.5) * 14, v = (pvn(x, y, 16 * K, 42) - 0.5) * 10 + (h2(x, y, 43) - 0.5) * 6;
    let c = add(B, plate + v, 0.8);
    const e = d2 - d1;
    if (e < 1.3 * (1 + (K - 1) * 0.5)) c = [96, 74, 52];                      // الشق
    else if (e < 2.3 * (1 + (K - 1) * 0.5)) c = add(c, y % 2 ? 16 : 10);         // حافة القشرة المرتفعة
    else if (d1 < 3 * K) c = add(c, -6);
    set(D, x, y, c);
  }
  quant(D, 4);
  return D;
}

// ---------- 4) الثلج ----------
function snow() {
  const D = img(), B = [236, 241, 247];
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
    const n = pvn(x, y, 64 * K, 51) * 0.65 + pvn(x, y, 16 * K, 52) * 0.35, n2 = pvn(x + 2, y + 2, 64 * K, 51) * 0.65 + pvn(x + 2, y + 2, 16 * K, 52) * 0.35, sh = n - n2;
    let c = add(B, (pvn(x, y, 8 * K, 53) - 0.5) * 6, 0.4);
    if (sh > 0.008) c = mix(c, [204, 216, 232], Math.min(1, sh * 14));        // ظل الكثبان (يميل للأزرق)
    else if (sh < -0.012) c = mix(c, [252, 253, 255], Math.min(1, -sh * 12)); // الوجه المضيء
    const r = h2(x, y, 54);
    if (r < 0.004) c = [255, 255, 255];                                      // بريق
    else if (r < 0.006) c = add(c, -10, 1.2);
    set(D, x, y, c);
  }
  quant(D, 4);
  return D;
}

// ---------- الكتابة ----------
fs.mkdirSync(OUT, { recursive: true });
const rep = [];
rep.push(writePNG("dirt_base.png", T, T, dirt()));
["spring", "summer", "autumn", "winter"].forEach((s, i) => {
  rep.push(writePNG("grass_" + s + ".png", T, T, grass(PAL[s], "full", 100 + i * 50)));
  rep.push(writePNG("grass_dry_" + s + ".png", T, T, grass(DRY[s], "dry", 300 + i * 50)));
  rep.push(writePNG("grass_cut_" + s + ".png", T, T, grass(PAL[s], "cut", 500 + i * 50)));
});
rep.push(writePNG("mud.png", T, T, mud()));
rep.push(writePNG("dry_crack.png", T, T, dryCrack()));
rep.push(writePNG("snow.png", T, T, snow()));
rep.forEach(r => console.log(r.file.padEnd(24), String(r.colors).padStart(6) + " colors", String(r.bytes).padStart(8) + " bytes"));
