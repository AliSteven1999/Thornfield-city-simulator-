// ======================================================
// معاينة التربة المحروثة (تُشغَّل على الحاسوب، لا داخل اللعبة):
//   node tools/preview_soil.js
// ترسم حالات البقعة المحروثة فوق صور عشب اللعبة نفسها (Thornfield/ground)،
// وتكتب لوحات المعاينة في pixel_previews/soil/ ، وبلاطات اللعبة soil_*.png في Thornfield/ground/ .
// الدقة دقة العشب: بكسلان لكل وحدة عالم. البقعة الواحدة 20×20 وحدة = 40×40 بكسل (خانتا مشي × خانتان).
// التركيب مثل طبقات الأرض في اللعبة: بلاطة تربة متصلة الحواف لكل حالة، وقناع يحدد المحروث، ثم حافة عشب فوقها.
// ======================================================
const fs = require("fs"), path = require("path");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, ".."), OUT = path.join(ROOT, "pixel_previews", "soil");
const data = f => "data:image/png;base64," + fs.readFileSync(path.join(ROOT, "Thornfield", "ground", f)).toString("base64");

// ------------------------------ ما يعمل داخل المتصفح ------------------------------
function PAGE() {
  const T = 256, P = 40; // حجم البلاطة، وحجم البقعة بالبكسل
  const md = (a, n) => ((a % n) + n) % n;
  function h2(x, y, s) { let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 2147483647)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
  function vn(x, y, cell, s) { // ضجيج دوري على البلاطة (cell يقسم 256)
    const n = T / cell, u = x / cell, v = y / cell, xi = Math.floor(u), yi = Math.floor(v);
    let fx = u - xi, fy = v - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    const a = h2(md(xi, n), md(yi, n), s), b = h2(md(xi + 1, n), md(yi, n), s), c = h2(md(xi, n), md(yi + 1, n), s), d = h2(md(xi + 1, n), md(yi + 1, n), s);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];

  // ---------- ألوان التربة: [أعمق، ظل، أساس، مضاء، قمة] ----------
  const PAL = {
    dry:    [[108, 76, 50], [132, 96, 64], [160, 120, 82], [182, 142, 100], [204, 168, 124]],
    wet:    [[42, 26, 18], [58, 37, 25], [78, 52, 35], [98, 68, 46], [122, 90, 64]],
    frozen: [[78, 68, 66], [98, 86, 82], [118, 106, 100], [138, 128, 122], [164, 156, 152]],
    poor:   [[118, 108, 94], [134, 124, 108], [154, 144, 126], [168, 158, 140], [184, 174, 156]],
    crust:  [[104, 76, 52], [156, 118, 82], [178, 140, 100], [190, 154, 112], [208, 174, 132]]
  };

  // ---------- بلاطة التربة (متصلة الحواف 256×256) ----------
  const TC = {};
  function tile(kind) {
    if (TC[kind]) return TC[kind];
    const D = new Float32Array(T * T * 3);
    const put = (x, y, c) => { const k = (md(y, T) * T + md(x, T)) * 3; D[k] = c[0]; D[k + 1] = c[1]; D[k + 2] = c[2]; };
    const get = (x, y) => { const k = (md(y, T) * T + md(x, T)) * 3; return [D[k], D[k + 1], D[k + 2]]; };
    const base = kind == "wet" || kind == "flood" ? "wet" : kind == "frozen" ? "frozen" : kind == "poor" ? "poor" : kind == "crust" ? "crust" : "dry";
    const C = PAL[base], smooth = kind == "raked", flat = kind == "crust";
    const PH = [3, 4, 3, 2, 2, 1, 0, 1]; // مقطع الخط المحروث: قمة ثم أخدود (كل 8 بكسلات)
    for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
      const v = y + Math.round((vn(x, y, 16, 3) - 0.5) * 5);
      let l = PH[md(v, 8)];
      if (vn(x, y, 8, 4) > 0.72) l = 2;                       // انقطاع الخط بين الكتل
      if (smooth) { const p = md(y + Math.round((vn(x, y, 16, 5) - 0.5) * 3), 4), on = vn(x, y, 8, 8) > 0.34; l = on && p == 0 ? 1 : on && p == 1 ? 3 : 2; }
      if (flat) l = 2 + (l - 2) * 0.35;
      l += (vn(x, y, 4, 6) - 0.5) * (smooth ? 1.1 : 1.8) + (h2(x, y, 7) - 0.5) * (smooth ? 0.9 : 1.1);
      put(x, y, C[Math.max(0, Math.min(4, Math.round(l)))]);
    }
    // كتل تراب وحصى وجذور
    const clodP = { dry: 0.46, wet: 0.36, flood: 0.2, frozen: 0.42, poor: 0.12, crust: 0.04, raked: 0.02 }[kind] || 0.4;
    for (let gy = 0; gy < T / 8; gy++) for (let gx = 0; gx < T / 8; gx++) {
      const x = gx * 8 + Math.floor(h2(gx, gy, 11) * 6), y = gy * 8 + Math.floor(h2(gx, gy, 12) * 6), r = h2(gx, gy, 13);
      if (r < clodP) {
        const w = 3 + Math.floor(h2(gx, gy, 14) * 2.6), hh = 2 + (h2(gx, gy, 15) > 0.45 ? 1 : 0) + (w > 4 ? 1 : 0);
        for (let j = 0; j < hh; j++) for (let i = 0; i < w; i++) {
          if ((i == 0 || i == w - 1) && (j == 0 || j == hh - 1)) continue;
          put(x + i, y + j, C[j == 0 || (j == 1 && i < 2) ? 4 : j == hh - 1 || i == w - 1 ? 1 : 3]);
        }
        for (let i = 1; i < w; i++) put(x + i, y + hh, C[0]);
        for (let j = 1; j < hh; j++) put(x + w, y + j, C[0]);
      } else if (r > 0.965 && kind != "crust") { // حصاة
        const s = kind == "wet" || kind == "flood" ? [112, 106, 98] : [168, 158, 142];
        put(x, y, mul(s, 1.18)); put(x + 1, y, s); put(x, y + 1, s); put(x + 1, y + 1, mul(s, 0.75)); put(x + 2, y + 1, mul(s, 0.7)); put(x + 1, y + 2, C[0]); put(x + 2, y + 2, C[0]);
      } else if (r > 0.94 && !smooth && kind != "flood") { // بقايا جذر
        const c = kind == "wet" ? [150, 122, 84] : [200, 176, 128], d = h2(gx, gy, 16) > 0.5 ? 1 : -1, n = 3 + Math.floor(h2(gx, gy, 17) * 3);
        for (let i = 0; i < n; i++) put(x + i, y + d * (i >> 1), c);
      }
    }
    if (kind == "wet") for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) if (h2(x, y, 21) < 0.012) put(x, y, [150, 134, 122]); // لمعة الرطوبة
    if (kind == "flood") {
      const water = (x, y) => { const p = md(y + Math.round((vn(x, y, 16, 3) - 0.5) * 5), 8); return vn(x, y, 16, 22) * 0.6 + vn(x, y, 4, 26) * 0.4 + (p >= 4 ? 0.2 : -0.1) > 0.55; };
      for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
        if (!water(x, y)) continue;
        let c = [94, 76, 56];
        if (vn(x * 1, y * 2, 16, 23) > 0.56) c = [112, 116, 112];               // انعكاس السماء
        if (vn(x, y * 4, 8, 24) > 0.72) c = [134, 158, 172];
        if (!water(x, y - 1)) c = [40, 30, 24];                                 // حافة التراب فوق الماء
        else if (!water(x, y + 1)) c = [140, 122, 98];
        if (h2(x, y, 25) < 0.012) c = [222, 236, 244];
        put(x, y, c);
      }
    }
    if (kind == "frozen") {
      for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
        const p = md(y + Math.round((vn(x, y, 16, 3) - 0.5) * 5), 8);
        if (p <= 2 && vn(x, y, 8, 31) * 0.7 + h2(x, y, 32) * 0.6 > 0.8) put(x, y, mix(get(x, y), [220, 232, 244], 0.7)); // صقيع على القمم
      }
      for (let gy = 0; gy < T / 8; gy++) for (let gx = 0; gx < T / 8; gx++) if (h2(gx, gy, 33) < 0.4) { // بلورات
        const x = gx * 8 + Math.floor(h2(gx, gy, 34) * 6), y = gy * 8 + Math.floor(h2(gx, gy, 35) * 6), w = [244, 250, 255], g = [196, 214, 234];
        put(x, y, w); put(x - 1, y, g); put(x + 1, y, g); put(x, y - 1, g); put(x, y + 1, g);
      }
    }
    if (kind == "crust") { // شقوق (خلايا فورونوي)
      const S = 16, n = T / S, pt = (i, j) => [i * S + 2 + h2(md(i, n), md(j, n), 41) * 12, j * S + 2 + h2(md(i, n), md(j, n), 42) * 12];
      const crack = (x, y) => { const wx = x + (vn(x, y, 4, 43) - 0.5) * 3, wy = y + (vn(x, y, 4, 44) - 0.5) * 3; let a = 1e9, b = 1e9; const ci = Math.floor(wx / S), cj = Math.floor(wy / S); for (let j = cj - 2; j <= cj + 2; j++) for (let i = ci - 2; i <= ci + 2; i++) { const p = pt(i, j), d = Math.hypot(wx - p[0], wy - p[1]); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return b - a < 1.3; };
      for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) { if (crack(x, y)) put(x, y, C[0]); else if (crack(x, y - 1)) put(x, y, C[4]); }
    }
    return (TC[kind] = D);
  }

  // ---------- العشب ----------
  const GR = {
    spring: { d: [38, 66, 28], m: [92, 142, 56], t: [146, 190, 84], a: [184, 210, 110] },
    summer: { d: [30, 56, 24], m: [76, 122, 46], t: [118, 160, 66], a: [176, 168, 92] },
    autumn: { d: [66, 60, 32], m: [132, 126, 62], t: [184, 166, 92], a: [128, 136, 66] },
    winter: { d: [62, 66, 48], m: [108, 114, 78], t: [150, 148, 106], a: [172, 162, 116] }
  };
  const IMG = {};
  async function load(name, url) { const im = new Image(); im.src = url; await im.decode(); const c = document.createElement("canvas"); c.width = c.height = T; const g = c.getContext("2d"); g.drawImage(im, 0, 0); IMG[name] = g.getImageData(0, 0, T, T).data; }

  // ---------- المشهد ----------
  // o: { w, h, season, cells:[[x,y,kind,shrink]], ox, oy, seed, sprout, marks, snow, snowTile }
  function scene(o) {
    const W = o.w, H = o.h, N = W * H, ox = o.ox || 0, oy = o.oy || 0, seed = o.seed || 0, season = o.season || "spring", G = GR[season];
    const out = new Float32Array(N * 3), gi = IMG[season];
    const put = (x, y, c, a) => { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H) return; const k = (y * W + x) * 3; if (a == null) a = 1; out[k] += (c[0] - out[k]) * a; out[k + 1] += (c[1] - out[k + 1]) * a; out[k + 2] += (c[2] - out[k + 2]) * a; };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const k = (md(y + oy, T) * T + md(x + ox, T)) * 4; put(x, y, [gi[k], gi[k + 1], gi[k + 2]]); }

    // قناع المحروث: اتحاد البقع ثم تنعيم، فتستدير الزوايا وتلتحم البقع المتجاورة
    let M = new Float32Array(N);
    for (const c of o.cells) for (let y = c[1]; y < c[1] + P; y++) for (let x = c[0]; x < c[0] + P; x++) if (x >= 0 && y >= 0 && x < W && y < H) M[y * W + x] = 1;
    for (let pass = 0; pass < 3; pass++) for (const dir of [0, 1]) {
      const R = new Float32Array(N), r = 3;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let s = 0; for (let d = -r; d <= r; d++) { const X = dir ? x : x + d, Y = dir ? y + d : y; if (X >= 0 && Y >= 0 && X < W && Y < H) s += M[Y * W + X]; } R[y * W + x] = s / (2 * r + 1); }
      M = R;
    }
    const soil = new Uint8Array(N), kindAt = new Array(N);
    const nearest = (x, y) => { let b = null, bd = 1e9; for (const c of o.cells) { const d = Math.hypot(Math.max(c[0] - x, 0, x - c[0] - P + 1), Math.max(c[1] - y, 0, y - c[1] - P + 1)); if (d < bd) { bd = d; b = c; } } return b; };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const k = y * W + x; if (M[k] < 0.05) continue;
      // حدّ الحالتين المتجاورتين متعرج ومنقّط
      const jx = x + Math.round((vn(x, y, 8, 61 + seed) - 0.5) * 12 + (h2(x, y, 62) - 0.5) * 3), jy = y + Math.round((vn(x, y, 8, 63 + seed) - 0.5) * 12 + (h2(x, y, 64) - 0.5) * 3);
      const c = nearest(jx, jy), thr = c[3] || 0.5;
      const e = M[k] + (vn(x, y, 4, 65 + seed) - 0.5) * 0.42 + (vn(x, y, 8, 67 + seed) - 0.5) * 0.3 + (h2(x, y, 66 + seed) - 0.5) * 0.14;
      kindAt[k] = c[2];
      if (e > thr) soil[k] = 1;
      else if (e > thr - 0.14 && h2(x, y, 68 + seed) < (e - thr + 0.14) * 4) soil[k] = 1; // حافة متلاشية
    }
    const S = (x, y) => x >= 0 && y >= 0 && x < W && y < H && soil[y * W + x];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const k = y * W + x; if (!soil[k]) continue;
      const D = tile(kindAt[k]), t = (md(y + oy, T) * T + md(x + ox, T)) * 3;
      let c = [D[t], D[t + 1], D[t + 2]];
      // التربة منخفضة قليلًا عن العشب: ظل تحت الشفة العليا واليسرى، وضوء على الحافة السفلى
      if (!S(x, y - 1)) c = mul(c, 0.52); else if (!S(x, y - 2)) c = mul(c, 0.7); else if (!S(x, y - 3)) c = mul(c, 0.86);
      if (!S(x - 1, y)) c = mul(c, 0.7); else if (!S(x - 2, y)) c = mul(c, 0.86);
      if (!S(x, y + 1) && S(x, y - 3)) c = mul(c, 1.14);
      put(x, y, c);
    }
    // فتات التراب المتناثر على العشب
    const near = (x, y, r) => { for (let d = 1; d <= r; d++) if (S(x + d, y) || S(x - d, y) || S(x, y + d) || S(x, y - d)) return d; return 0; };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (soil[y * W + x]) continue; const d = near(x, y, 5); if (!d) continue;
      if (h2(x, y, 71 + seed) < 0.06 - d * 0.009) { const kk = o.cells.length ? nearest(x, y)[2] : "dry", C = PAL[kk == "wet" || kk == "flood" ? "wet" : kk == "frozen" ? "frozen" : kk == "poor" ? "poor" : "dry"]; put(x, y, C[3]); if (h2(x, y, 72) < 0.5) put(x + 1, y, C[2]); put(x, y + 1, C[0], 0.7); }
    }
    // علامات داخل البقعة
    if (o.marks) o.marks({ put, S, W, H });
    // شفرات العشب المتدلية على الحافة، من الأبعد للأقرب
    const blade = (x, y, n, lean, tip) => { for (let q = 0; q < n; q++) { const t = n == 1 ? 1 : q / (n - 1); let c = t < 0.5 ? mix(G.d, G.m, t * 2) : mix(G.m, tip, (t - 0.5) * 2); if (season == "winter") c = mix(c, [150, 150, 130], 0.12); put(x + Math.round(lean * t * t * n * 0.5), y - q, c); } };
    for (let y = 0; y < H + 6; y++) for (let x = 0; x < W; x++) {
      const inS = S(x, y), r = h2(x, y, 81 + seed);
      const edge = inS ? (!S(x, y + 1) || !S(x, y - 1) || !S(x - 1, y) || !S(x + 1, y)) : near(x, y, 2) > 0;
      if (!edge || r > (inS ? 0.1 : 0.3)) continue;
      blade(x, y, 2 + Math.floor(h2(x, y, 82) * (S(x, y - 3) ? 4 : 2.6)), (h2(x, y, 83) - 0.5) * 2.2, h2(x, y, 84) < 0.12 ? G.a : G.t);
    }
    // خصل عشب تنبت من جديد داخل البقعة
    if (o.sprout) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (!S(x, y)) continue;
      const out = 1 - Math.min(1, Math.max(0, (M[y * W + x] - 0.5) * 2)); // 1 عند الأطراف
      if (h2(x, y, 91 + seed) < o.sprout * (0.25 + out * out * 1.6)) { const n = 2 + Math.floor(h2(x, y, 92) * 3); for (let i = -1; i <= 1; i++) blade(x + i, y + (i ? 0 : 0), i ? n - 1 : n, i * 1.3, G.t); }
    }
    // الثلج: amt = 1 يغطي كل شيء، وأقل منه رقع ذائبة
    if (o.snow) {
      const s = IMG.snow;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const n = vn(x + ox, y + oy, 16, 95) * 0.7 + vn(x + ox, y + oy, 4, 96) * 0.3;
        const a = o.snow >= 1 ? 1 : n < o.snow - 0.07 ? 1 : n < o.snow + 0.05 ? 0.75 : 0;
        if (!a) continue; const k = (md(y + oy, T) * T + md(x + ox, T)) * 4;
        put(x, y, [s[k], s[k + 1], s[k + 2]], a);
      }
      if (o.snowMarks) o.snowMarks({ put, S, W, H });
    }
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const g = cv.getContext("2d"), id = g.createImageData(W, H);
    for (let i = 0; i < N; i++) { id.data[i * 4] = out[i * 3]; id.data[i * 4 + 1] = out[i * 3 + 1]; id.data[i * 4 + 2] = out[i * 3 + 2]; id.data[i * 4 + 3] = 255; }
    g.putImageData(id, 0, 0); return cv;
  }

  // ---------- علامات العمل والطقس (إحداثيات داخل البقعة: x0,y0 ركنها) ----------
  const ell = (A, cx, cy, rx, ry, fn) => { for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if ((x * x) / ((rx + 0.4) * (rx + 0.4)) + (y * y) / ((ry + 0.4) * (ry + 0.4)) <= 1) fn(cx + x, cy + y, x, y); };
  const SPOTS = [[9, 11], [20, 11], [31, 11], [9, 27], [20, 27], [31, 27]];
  const hole = (A, X, Y) => {
    ell(A, X, Y + 3, 4, 2, (x, y, i, j) => A.put(x, y, j < 0 ? [206, 170, 124] : [176, 134, 92]));   // كومة التراب المستخرج
    ell(A, X, Y - 1, 3, 2, (x, y, i, j) => A.put(x, y, j < 0 ? [34, 22, 14] : [70, 46, 30]));       // الحفرة
  };
  const MARKS = {
    holes: (x0, y0) => A => SPOTS.forEach(p => hole(A, x0 + p[0], y0 + p[1])),
    lines: (x0, y0) => A => [10, 20, 30].forEach((ly, n) => {
      for (let x = 4; x < 36; x++) { const y = y0 + ly + Math.round((h2(x >> 3, n, 101) - 0.5) * 2); A.put(x0 + x, y - 1, [30, 18, 12]); A.put(x0 + x, y, [44, 28, 18]); A.put(x0 + x, y + 1, [124, 92, 62], h2(x, y, 102) < 0.75 ? 1 : 0.3); if (x % 5 == 2) { A.put(x0 + x, y, [236, 216, 156]); A.put(x0 + x + 1, y, [190, 162, 104]); } }
    }),
    seedlings: (x0, y0) => A => SPOTS.forEach((p, i) => {
      const X = x0 + p[0], Y = y0 + p[1];
      ell(A, X + 1, Y + 2, 3, 1, (x, y) => A.put(x, y, [20, 12, 8], 0.45));
      A.put(X, Y + 1, [96, 132, 56]); A.put(X, Y, [128, 168, 70]); A.put(X, Y - 1, [128, 168, 70]);
      [[-1, -2], [-2, -2], [-2, -3], [-3, -3]].forEach(q => A.put(X + q[0], Y + q[1], [118, 170, 66]));
      [[1, -2], [2, -2], [2, -3], [3, -3]].forEach(q => A.put(X + q[0], Y + q[1] - (i % 2), [160, 206, 90]));
    }),
    manure: (x0, y0) => A => { for (let n = 0; n < 62; n++) { const x = x0 + 3 + Math.floor(h2(n, 1, 111) * 34), y = y0 + 3 + Math.floor(h2(n, 2, 111) * 34), c = h2(n, 3, 111) < 0.15 ? [168, 150, 104] : [58, 40, 24]; A.put(x, y, mul(c, 1.4)); A.put(x + 1, y, c); A.put(x, y + 1, c); A.put(x + 1, y + 1, mul(c, 0.7)); A.put(x + 1, y + 2, [40, 26, 16], 0.6); A.put(x + 2, y + 1, [40, 26, 16], 0.6); } },
    fork: (x0, y0) => A => [[5, 6], [20, 10], [9, 22], [23, 27]].forEach((p, g) => {
      for (let t = 0; t < 3; t++) for (let i = 0; i < 12; i++) { const x = x0 + p[0] + i + t * 2, y = y0 + p[1] + t * 4 - (i >> 1); if (!A.S(x, y) || (i == 0 && t != 1) || h2(x, y, 116) < 0.1) continue; A.put(x, y, [70, 46, 28]); A.put(x, y + 1, [104, 74, 48]); if (i % 3) A.put(x, y - 1, [214, 180, 136]); }
    }),
    rakeHeap: (x0, y0) => A => { for (let n = 0; n < 46; n++) { const x = x0 + 4 + Math.floor(h2(n, 1, 121) * 30), y = y0 + 33 + Math.floor(h2(n, 2, 121) * 5); if (n % 3) { const s = [170, 160, 144]; A.put(x, y, mul(s, 1.15)); A.put(x + 1, y, s); A.put(x, y + 1, mul(s, 0.65)); A.put(x + 1, y + 1, mul(s, 0.55)); } else for (let i = 0; i < 5; i++) A.put(x + i, y + (i >> 1), [204, 180, 130]); } },
    steps: (x0, y0) => A => [[11, 22], [25, 7]].forEach(f => {
      const SH = ["..####..", ".######.", ".#-##-#.", ".######.", ".#-##-#.", ".######.", "..####..", "..####..", "...##...", "........", "..####..", "..#--#..", "..####..", "...##..."];
      SH.forEach((row, j) => [...row].forEach((ch, i) => {
        const x = x0 + f[0] - 4 + i, y = y0 + f[1] + j; if (ch == ".") return;
        A.put(x, y, ch == "#" ? [28, 17, 11] : [66, 46, 32]);
        if (row[i + 1] !== "#" && row[i + 1] !== "-") A.put(x + 1, y, [150, 118, 90]);
        if (!SH[j + 1] || SH[j + 1][i] == ".") A.put(x, y + 1, [150, 118, 90]);
      }));
    }),
    hail: (x0, y0) => A => { for (let n = 0; n < 34; n++) { const x = x0 + 3 + Math.floor(h2(n, 1, 131) * 33), y = y0 + 3 + Math.floor(h2(n, 2, 131) * 33); ell(A, x, y, 2, 1, (a, b, i, j) => A.put(a, b, j < 1 ? [56, 38, 26] : [196, 160, 118])); if (n % 2) { A.put(x, y - 1, [240, 248, 255]); A.put(x + 1, y - 1, [206, 224, 240]); A.put(x, y, [206, 224, 240]); A.put(x + 1, y, [170, 192, 216]); } } },
    rot: (x0, y0) => A => {
      [[14, 16, 8], [27, 27, 6]].forEach(p => ell(A, x0 + p[0], y0 + p[1], p[2], p[2] - 2, (x, y) => { const r = h2(x, y, 141), d = Math.hypot(x - x0 - p[0], y - y0 - p[1]) / p[2]; if (d < 0.55 + r * 0.55) A.put(x, y, r > 0.92 ? [186, 192, 160] : r > 0.72 ? [104, 100, 40] : d < 0.5 ? [30, 30, 16] : [62, 60, 28], d < 0.5 ? 0.95 : 0.8); }));
      [[9, 20], [19, 11], [31, 25], [13, 13], [24, 30]].forEach(p => { A.put(x0 + p[0], y0 + p[1], [196, 180, 74]); A.put(x0 + p[0] + 1, y0 + p[1], [168, 148, 56]); A.put(x0 + p[0] + 1, y0 + p[1] + 1, [110, 92, 40]); });
    },
    sprayed: (x0, y0) => A => { for (let n = 0; n < 150; n++) { const x = x0 + 5 + Math.floor((h2(n, 1, 151) + h2(n, 3, 151)) * 15), y = y0 + 5 + Math.floor((h2(n, 2, 151) + h2(n, 4, 151)) * 15); if (!A.S(x, y)) continue; A.put(x, y, [86, 58, 38], 0.85); A.put(x + 1, y, [96, 66, 44], 0.7); if (n % 9 == 0) A.put(x, y, [214, 230, 240]); } },
    scratch: (x0, y0) => A => { for (let i = 0; i < 22; i++) { const x = x0 + 9 + i, y = y0 + 16 + (i >> 2); A.put(x, y - 1, [255, 255, 255]); A.put(x, y, [150, 170, 196]); if (i > 3 && i < 18) A.put(x, y + 1, [190, 206, 226]); if (i % 6 == 2) A.put(x, y, [92, 130, 70]); } [[33, 19], [31, 24], [7, 13], [35, 23]].forEach(p => { A.put(x0 + p[0], y0 + p[1], [255, 255, 255]); A.put(x0 + p[0], y0 + p[1] + 1, [170, 188, 212]); }); }
  };
  window.SOIL = { load, scene, MARKS, P, png(kind) { // بلاطة اللعبة
    const D = tile(kind), c = document.createElement("canvas"); c.width = c.height = T; const g = c.getContext("2d"), id = g.createImageData(T, T);
    for (let i = 0; i < T * T; i++) { for (let j = 0; j < 3; j++) id.data[i * 4 + j] = D[i * 3 + j]; id.data[i * 4 + 3] = 255; }
    g.putImageData(id, 0, 0); return c.toDataURL("image/png").split(",")[1]; } };
}

// ------------------------------ اللوحات ------------------------------
function SHEET(spec) {
  const { MARKS, P, scene } = window.SOIL;
  const one = (o) => { const m = 14, W = P + 2 * m; const q = Object.assign({ w: W, h: W, ox: 17, oy: 23 }, o); q.cells = [[m, m, o.kind || "dry", o.shrink || 0.5]]; if (o.mark) q.marks = MARKS[o.mark](m, m); if (o.snowMark) q.snowMarks = MARKS[o.snowMark](m, m); return scene(q); };
  document.body.innerHTML = "";
  const box = document.createElement("div"); box.id = "sheet"; document.body.appendChild(box);
  const h = document.createElement("h1"); h.textContent = spec.title; box.appendChild(h);
  const sub = document.createElement("p"); sub.className = "sub"; sub.textContent = spec.sub || ""; box.appendChild(sub);
  const grid = document.createElement("div"); grid.className = "grid"; box.appendChild(grid);
  for (const it of spec.items) {
    const fig = document.createElement("figure");
    let cv;
    if (it.field) {
      const f = it.field, q = { w: f.w, h: f.h, season: f.season, cells: f.cells, ox: 5, oy: 9, seed: 3 };
      if (f.marks) q.marks = A => f.marks.forEach(m => MARKS[m[0]](m[1], m[2])(A));
      cv = scene(q);
    } else cv = one(it);
    const z = it.zoom || spec.zoom || 5;
    cv.style.width = cv.width * z + "px"; cv.style.height = cv.height * z + "px";
    fig.appendChild(cv);
    const cap = document.createElement("figcaption");
    const b = document.createElement("b"); b.textContent = it.name; cap.appendChild(b);
    if (it.note) { const s = document.createElement("span"); s.textContent = it.note; cap.appendChild(s); }
    fig.appendChild(cap); grid.appendChild(fig);
    if (it.field) fig.className = "wide";
  }
}

const C = (x, y, k) => [x, y, k || "dry", 0.5];
const SHEETS = [
  { file: "1_soil_states", title: "حالات التربة المحروثة", sub: "بقعة واحدة (خانتا مشي × خانتين) فوق عشب الربيع", items: [
    { name: "1. محروثة جافة", note: "بعد ضربة المحراث", kind: "dry" },
    { name: "2. رطبة", note: "بعد السقي أو المطر، وهي الصالحة للبذر", kind: "wet" },
    { name: "3. غارقة", note: "ماء واقف في الأخاديد", kind: "flood" },
    { name: "4. متجمدة بلا ثلج", note: "تحت الصفر، وعليها بلورات بيضاء", kind: "frozen", season: "winter" },
    { name: "5. ضعيفة الخصوبة", note: "لون باهت رمادي وكتل قليلة", kind: "poor" },
    { name: "6. قشرة متشققة", note: "إهمال في حر الصيف", kind: "crust", season: "summer" }] },
  { file: "2_work_and_planting", title: "أثر العمل والزراعة", items: [
    { name: "7. مرشوشة بالرشاش", note: "السطح وحده مبلول", kind: "dry", mark: "sprayed" },
    { name: "8. مقلّبة بالشوكة", note: "خطوط متوازية صغيرة", kind: "dry", mark: "fork" },
    { name: "9. ممشطة", note: "مستوية، والحصى والجذور عند الطرف", kind: "raked", mark: "rakeHeap" },
    { name: "10. حفر البذر", note: "بالمجرفة اليدوية", kind: "dry", mark: "holes" },
    { name: "11. خطوط البذر", note: "على تربة رطبة", kind: "wet", mark: "lines" },
    { name: "12. بادرات", note: "أول ظهور الزرع", kind: "wet", mark: "seedlings" },
    { name: "13. مسمّدة", note: "حبيبات السماد فوق التراب", kind: "dry", mark: "manure" },
    { name: "14. آثار قدم", note: "المشي في التربة الرطبة", kind: "wet", mark: "steps" },
    { name: "15. بعد البرَد", note: "حفر صغيرة وحبات جليد", kind: "wet", mark: "hail" },
    { name: "16. بقعة تعفن", note: "بقعة داكنة عند الساق المتعفنة", kind: "wet", mark: "rot" }] },
  { file: "3_grass_returns", title: "عودة العشب إلى بقعة لم تُزرع", sub: "العشب يزحف من الأطراف إلى الوسط", items: [
    { name: "الأيام 1 إلى 6", note: "المربع واضح", kind: "dry" },
    { name: "اليوم 7", note: "يدخل العشب من الأطراف", kind: "dry", shrink: 0.68, sprout: 0.004 },
    { name: "اليوم 8", note: "يصغر التراب", kind: "dry", shrink: 0.84, sprout: 0.011 },
    { name: "اليوم 9", note: "بقايا تراب بين الخصل", kind: "dry", shrink: 0.97, sprout: 0.03 },
    { name: "اليوم 10", note: "اختفت البقعة", kind: "dry", shrink: 9 },
    { name: "رطبة في اليوم 8", note: "العودة نفسها إن كانت مسقية", kind: "wet", shrink: 0.84, sprout: 0.011 }] },
  { file: "4_snow", title: "البقعة في الشتاء", items: [
    { name: "محروثة قبل الثلج", note: "على عشب الشتاء", kind: "dry", season: "winter" },
    { name: "تحت ثلج خفيف", note: "يظهر التراب بين الرقع", kind: "dry", season: "winter", snow: 0.42 },
    { name: "تحت ثلج كامل", note: "مخفية، وعدّ الأيام مستمر", kind: "dry", season: "winter", snow: 1 },
    { name: "بعد ذوبان الثلج", note: "وحل داكن", kind: "wet", season: "winter", snow: 0.2 },
    { name: "محاولة الحرث على الثلج", note: "خدش فقط، ولا ينحرث شيء", kind: "dry", season: "winter", shrink: 9, snow: 1, snowMark: "scratch" }] },
  { file: "5_seasons", title: "امتزاج الأطراف مع عشب الفصول", items: [
    { name: "الربيع، جافة", season: "spring", kind: "dry" }, { name: "الربيع، رطبة", season: "spring", kind: "wet" },
    { name: "الصيف، جافة", season: "summer", kind: "dry" }, { name: "الصيف، رطبة", season: "summer", kind: "wet" },
    { name: "الخريف، جافة", season: "autumn", kind: "dry" }, { name: "الخريف، رطبة", season: "autumn", kind: "wet" },
    { name: "الشتاء، جافة", season: "winter", kind: "dry" }, { name: "الشتاء، رطبة", season: "winter", kind: "wet" }] },
  { file: "6_merged_field", title: "البقع المتجاورة تلتحم في حقل واحد", sub: "لا يبقى عشب بين بقعتين متلاصقتين", zoom: 4, items: [
    { name: "حقل من ثماني بقع", note: "بعضها جاف وبعضها مسقي، وحدّ الحالتين متدرج", field: { w: 196, h: 156, cells: [
      C(18, 18), C(58, 18), C(98, 18, "wet"), C(138, 18, "wet"), C(18, 58), C(58, 58, "wet"), C(98, 58, "wet"), C(18, 98)],
      marks: [["seedlings", 98, 18], ["seedlings", 138, 18], ["holes", 18, 18], ["lines", 98, 58]] } },
    { name: "بقعتان متلاقيتان بالزاوية وبقعة منفردة", field: { w: 196, h: 130, cells: [C(22, 20), C(62, 60), C(138, 40, "wet")] } }] }
];

module.exports = { PAGE, data, ROOT };
if (require.main === module) (async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const br = await chromium.launch();
  const pg = await br.newPage({ viewport: { width: 900, height: 900 }, deviceScaleFactor: 2 });
  await pg.setContent(`<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><style>
    body{margin:0;background:#1d231b;color:#f2ead8;font-family:"DejaVu Sans",sans-serif;width:880px}
    #sheet{padding:18px 20px 22px;width:840px}
    h1{font-size:30px;margin:0 0 4px}.sub{margin:0 0 14px;font-size:18px;color:#c9c0a8;min-height:8px}
    .grid{display:flex;flex-wrap:wrap;gap:20px}
    figure{margin:0;width:410px;display:flex;flex-direction:column;align-items:center}
    figure.wide{width:840px}
    canvas{image-rendering:pixelated;border-radius:6px}
    figcaption{text-align:center;padding-top:7px}figcaption b{display:block;font-size:21px}figcaption span{display:block;font-size:16px;color:#c9c0a8}
  </style></head><body></body></html>`);
  await pg.evaluate(PAGE);
  for (const [n, f] of [["spring", "grass_spring"], ["summer", "grass_summer"], ["autumn", "grass_autumn"], ["winter", "grass_winter"], ["snow", "snow"]])
    await pg.evaluate(([n, u]) => window.SOIL.load(n, u), [n, data(f + ".png")]);
  for (const k of ["dry", "wet", "flood", "frozen", "crust"])
    fs.writeFileSync(path.join(ROOT, "Thornfield", "ground", "soil_" + k + ".png"), Buffer.from(await pg.evaluate(k => window.SOIL.png(k), k), "base64"));
  for (const s of SHEETS) {
    await pg.evaluate(SHEET, s);
    await pg.locator("#sheet").screenshot({ path: path.join(OUT, s.file + ".png") });
    console.log(s.file);
  }
  await br.close();
})();
