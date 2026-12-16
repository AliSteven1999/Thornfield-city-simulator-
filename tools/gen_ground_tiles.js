// ======================================================
// مولّد صور طبقات الأرض الخارجية (يُشغَّل مرة واحدة على الحاسوب، لا داخل اللعبة):
//   node tools/gen_ground_tiles.js
// يكتب الصور في Thornfield/ground/ ، وكل صورة بلاطة 256×256 بكسل متصلة الحواف من الجهات الأربع.
// دقتها دقة واجهات البيوت والشخصيات: بكسلان لكل وحدة عالم (البكسل = نصف وحدة) → البلاطة تغطي 128 وحدة.
//
//   grass_<فصل>.png          العشب: عشب صافٍ فقط (حصيرة كاملة وشفرات قصيرة)، والرقع الأخرى تُضاف لاحقًا طبقات فوقه
//   grass_cut_<فصل>.png      عشب مقصوص بالجزازة (أعقاب قصيرة)
//   snow.png                 الثلج
// ======================================================
const fs = require("fs"), path = require("path"), zlib = require("zlib");
const T = +(process.env.TILE || 256), K = T / 512, OUT = path.join(__dirname, "..", "Thornfield", "ground");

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

// ---------- العشب ----------
// b حصيرة، d جذر، m وسط، t طرف، a طرف مختلف (نفس ألوان العشب الذي اعتمده المستخدم)
const PAL = {
  spring: { b: [70, 112, 44], d: [38, 66, 28], m: [92, 142, 56], t: [146, 190, 84], a: [184, 210, 110], tipA: 0.08 },
  summer: { b: [58, 98, 38], d: [30, 56, 24], m: [76, 122, 46], t: [118, 160, 66], a: [176, 168, 92], tipA: 0.14 },
  autumn: { b: [104, 98, 52], d: [66, 60, 32], m: [132, 126, 62], t: [184, 166, 92], a: [128, 136, 66], tipA: 0.25 },
  winter: { b: [88, 98, 66], d: [62, 66, 48], m: [108, 114, 78], t: [150, 148, 106], a: [172, 162, 116], tipA: 0.2 }
};
// عشب صافٍ فقط: حصيرة خضراء كاملة وفوقها شفرات قصيرة، بلا تراب ولا نفل ولا قش (تُضاف الرقع طبقات لاحقًا)
//   البكسل = نصف وحدة، مثل بكسل واجهات البيوت والشخصيات، والشفرة 2–4 بكسلات
function grass(P, kind, seed) {
  const D = img(), cut = kind == "cut", M = 8, EH = T + 2 * M, E = new Uint8Array(T * EH * 4);
  // تُرسم البلاطة على لوحة أطول (صفوف زائدة فوق وتحت) والصفوف من الأبعد للأقرب بلا التفاف رأسي،
  // ثم يُقص الوسط: فالشفرات عند الحافة العليا والسفلى مرسومة بالترتيب الصحيح ولا يظهر خط حين تتكرر البلاطة
  let OFF = 0;
  const set = (_D, x, y, c) => { const yy = y + OFF + M; if (yy < 0 || yy >= EH) return; const k = (yy * T + md(x, T)) * 4; E[k] = cl(c[0]); E[k + 1] = cl(c[1]); E[k + 2] = cl(c[2]); E[k + 3] = 255; };
  // الحصيرة
  for (let yy = -M; yy < T + M; yy++) for (let x = 0; x < T; x++) {
    const y = md(yy, T); OFF = yy - y;
    const lush = pvn(x, y, 64, seed + 1), v = (pvn(x, y, 32, seed + 2) - 0.5) * 12 + (pvn(x, y, 8, seed + 3) - 0.5) * 8 + (h2(x, y, seed + 4) - 0.5) * 8;
    const c = cut ? mix(P.b, P.m, 0.3 + lush * 0.3) : mix(P.d, P.b, 0.45 + lush * 0.35);
    set(D, x, y, add(c, v * (cut ? 0.6 : 1), 0.6));
  }
  // الشفرات صفًا صفًا من الأبعد للأقرب
  for (let YY = -M; YY < T + M; YY++) for (let X = 0; X < T; X++) {
    const Y = md(YY, T); OFF = YY - Y;
    const r2 = h2(X, Y, seed + 11), r3 = h2(X, Y, seed + 12);
    if (r2 > (cut ? 0.5 : 0.42)) continue;
    const lush = pvn(X, Y, 64, seed + 1);
    const h = cut ? 1 : 2 + Math.floor(r3 * 1.6 + lush * 1.5);
    const lean = (pvn(X, Y, 28, seed + 13) - 0.5) * 1.6 + (h2(X, Y, seed + 14) - 0.5) * 1.2;
    const k = h2(X, Y, seed + 15), j = h2(X, Y, seed + 16), bv = (h2(X, Y, seed + 17) - 0.5) * 14;
    const tip = k < P.tipA ? P.a : P.t;
    for (let q = 0; q < h; q++) {
      const t = h == 1 ? 0.8 : q / (h - 1);
      let c = t < 0.5 ? mix(P.d, P.m, t * 2) : mix(P.m, tip, (t - 0.5) * 2);
      if (cut) c = add(mix(P.m, P.t, 0.45), 4); // طرف مقطوع فاتح
      if (j < 0.35) c = mix(c, P.d, 0.18);
      set(D, X + Math.round(lean * t * t * h * 0.5), Y - q, add(c, bv, 0.5));
    }
  }
  D.set(E.subarray(M * T * 4, (M + T) * T * 4));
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
["spring", "summer", "autumn", "winter"].forEach((s, i) => {
  rep.push(writePNG("grass_" + s + ".png", T, T, grass(PAL[s], "full", 100 + i * 50)));
  rep.push(writePNG("grass_cut_" + s + ".png", T, T, grass(PAL[s], "cut", 500 + i * 50)));
});
rep.push(writePNG("snow.png", T, T, snow()));
rep.forEach(r => console.log(r.file.padEnd(24), String(r.colors).padStart(6) + " colors", String(r.bytes).padStart(8) + " bytes"));
