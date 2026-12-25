// ======================================================
// معاينة الخس (تُشغَّل على الحاسوب، لا داخل اللعبة):
//   node tools/preview_lettuce.js
// ترسم مراحل الخس وحالاته فوق التربة المحروثة المعتمدة، وتكتب اللوحات في pixel_previews/lettuce/ .
// الدقة دقة نبات اللعبة: 4 بكسلات لكل وحدة عالم (ضعف دقة التربة). ست نبتات في البقعة، في مواضع البذر المعتمدة.
// كل ورقة سطح له عرق وعرض وارتفاع وتموّج، والضوء من أعلى اليسار. تُرسم الأوراق من الخلف إلى الأمام.
// ======================================================
const fs = require("fs"), path = require("path"), { chromium } = require("playwright");
const { PAGE, data, ROOT } = require("./preview_soil.js"), OUT = path.join(ROOT, "pixel_previews", "lettuce");

// منذ v143 يُؤخذ شكل النبتة من اللعبة نفسها (VG_PAL وVG_ST في ThornfieldBehavior.js)، وهو شكل خس سلة الجيران.
const SRC = fs.readFileSync(path.join(ROOT, "ThornfieldBehavior.js"), "utf8"), ITEM = "var mul = function (a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };" + SRC.slice(SRC.indexOf("var VG_PAL"), SRC.indexOf("// @@V143_END"));

function LETTUCE() {
  const W = 52, H = 64, BX = 26, BY = 48;
  const hx = s => s.split(" ").map(c => [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16)));
  const R = { // من الظل البارد إلى الضوء الدافئ
    leaf: hx("#1b3f2c #285a2e #3d7a31 #5a9a38 #7db645 #a6cd5c #cfe284"), heart: hx("#3f7a36 #62993f #8ab94c #aecf62 #cbdf80 #e2eda4 #f3f6cc"),
    dull: hx("#2f4a30 #48622f #647b38 #828f42 #a0a24e #bdb562 #d6cb84"), dead: hx("#3a271a #54391f #704f2a #8d693a #a9854e #c4a46a #dcc492"),
    pale: hx("#4c7440 #6b9150 #8caa62 #a9be78 #c2d090 #d8dfaa #ebeec8"), rot: hx("#241d10 #3a3018 #574a20 #776a2c #958844 #b0a45c #cbc27e"),
    frost: hx("#16302e #20433a #2e5647 #446c59 #64877a #93aca8 #c8d8dc"), old: hx("#1f3d2e #2f5532 #476c37 #63833f #82984b #a2ad5e #c3c37c"), stem: hx("#4d6b34 #6e8c42 #92ab56 #b5c873 #d3de98") };
  const h2 = (a, b, s) => { let h = (Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(s, 1274126177)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const bay = (x, y) => [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]][y & 3][x & 3] / 16;
  const pick = (r, v, x, y) => { const f = Math.max(0, Math.min(0.999, v)) * r.length, i = Math.floor(f), d = f - i; return r[Math.min(r.length - 1, d > 0.8 && bay(x, y) < (d - 0.8) * 2.5 ? i + 1 : i)]; };
  function plant(kind, sd) {
    const px = new Float32Array(W * H * 4), rn = k => h2(sd * 31 + 7, k, 9);
    const put = (x, y, c, a) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const k = (y * W + x) * 4; a = a == null ? 1 : a; if (!px[k + 3]) { px[k] = c[0]; px[k + 1] = c[1]; px[k + 2] = c[2]; px[k + 3] = a; } else { for (let i = 0; i < 3; i++) px[k + i] += (c[i] - px[k + i]) * a; px[k + 3] = Math.max(px[k + 3], a); } };
    const dim = (x, y, f) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const k = (y * W + x) * 4; if (px[k + 3] > 0.9 && px[k + 1] > 62) for (let i = 0; i < 3; i++) px[k + i] *= f; };
    const shade = (rx, ry, a) => { for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if (x * x / (rx * rx + 0.1) + y * y / (ry * ry + 0.1) <= 1) put(BX + x + 1, BY + y + 1, [18, 11, 8], a || 0.45); };
    // ورقة: a اتجاهها على الأرض، L طولها، w نصف عرضها، e ارتفاعها، d تدلّيها، v إضاءتها، burn احتراق طرفها
    function leaf(o) {
      const cx = o.x == null ? BX : o.x, cy = o.y == null ? BY : o.y, ca = Math.cos(o.a), sa = Math.sin(o.a), A = new Map(), ph = rn(o.i + 40) * 6, rf = o.rf == null ? 0.16 : o.rf, r = o.r || R.leaf;
      const mid = t => { const g = o.L * Math.cos(o.e) * t, z = o.L * (Math.sin(o.e) * t - (o.d || 0) * t * t); return [cx + ca * g, cy + sa * g * 0.6 - z]; };
      for (let t = 0; t <= 1; t += 0.012) for (let s = -1; s <= 1; s += 0.05) {
        const wv = Math.sin(t * 21 + ph + (s > 0 ? 1.7 : 0)), w = o.w * Math.pow(t, 0.62) * Math.sqrt(Math.max(0, 1 - Math.pow(t, 5))) * (1 + rf * wv) + 0.5, m = mid(t);
        const x = m[0] - sa * s * w, y = m[1] + ca * s * w * 0.72 - (o.cup == null ? 0.22 : o.cup) * s * s * w, side = (-sa * s * 0.6 + ca * s * 0.8) > 0 ? 1 : -1;
        let v = (o.v || 0.5) + side * Math.min(1, Math.abs(s) * 4) * 0.085 + s * s * wv * 0.17 * (rf / 0.16) + (t - 0.55) * 0.26 + (ca * -0.07 + sa * -0.04);
        const k = Math.round(y) * W + Math.round(x), q = A.get(k) || [0, 0, 0, 0]; q[0]++; q[1] += v; q[2] += t; q[3] += Math.abs(s); A.set(k, q);
      }
      const on = new Set(); A.forEach((q, k) => { if (q[0] > 2) on.add(k); });
      [...on].forEach(k => { let n = 0; [1, -1, W, -W].forEach(d => { if (on.has(k + d)) n++; }); if (n < 2 && on.size > 12) on.delete(k); }); // لا نتوءات
      on.forEach(k => { const x = k % W, y = (k - x) / W; if (!on.has(k + W)) dim(x, y + 1, 0.66); if (!on.has(k + W + 1)) dim(x + 1, y + 1, 0.8); }); // ظلها على ما تحتها
      on.forEach(k => { const q = A.get(k), x = k % W, y = (k - x) / W, t = q[2] / q[0], s = q[3] / q[0]; let v = q[1] / q[0]; const edge = !on.has(k + W) || !on.has(k + 1), up = !on.has(k - W) || !on.has(k - 1); v += edge ? -0.13 : up ? 0.09 : 0;
        let c = pick(r, v, x, y); const b = Math.max(t - 0.12, s * 0.9 * (t > 0.3)); if (o.burn && b + (h2(x, y, sd + 3) - 0.5) * 0.12 > 1 - o.burn) c = pick(R.dead, v + 0.05, x, y); put(x, y, c); });
      if (o.rib !== 0) { let lp = null; for (let t = 0.04; t < 0.8; t += 0.02) { const m = mid(t), x = Math.round(m[0]), y = Math.round(m[1]), key = x + y * W; if (key === lp || !on.has(key)) continue; if (lp != null) { const px0 = lp % W; if (x !== px0 && y === (lp - px0) / W && 0) continue; } lp = key; put(x, y, (o.ribc || R.heart)[t < 0.4 ? 4 : 3], t < 0.55 ? 0.9 : 0.55); } // العرق الأوسط
        if (o.w > 3.4) for (const t of [0.42, 0.62]) for (const s of [-1, 1]) for (let u = 0.25; u < 0.75; u += 0.12) { const m = mid(t + u * 0.16), x = Math.round(m[0] - sa * s * u * o.w), y = Math.round(m[1] + ca * s * u * o.w * 0.72 - 0.22 * u * u * o.w), k = y * W + x; if (on.has(k)) dim(x, y, 0.86); } }
    }
    // حلقة أوراق، من الخلف إلى الأمام
    function ring(n, L, w, e, o) { o = o || {}; const l = []; for (let i = 0; i < n; i++) l.push(Object.assign({}, o, { a: (i + (o.ph || 0)) / n * 6.283 + (rn(i + (o.k || 0)) - 0.5) * 0.35, L: L * (0.9 + rn(i + 9 + (o.k || 0)) * 0.22), w: w * (0.92 + rn(i + 19) * 0.16), e: e + (rn(i + 29) - 0.5) * 0.12, i: i + (o.k || 0) })); return l; }
    const front = l => l.filter(o => Math.sin(o.a) > 0.25), back = l => l.filter(o => Math.sin(o.a) <= 0.25);
    const draw = l => l.sort((p, q) => Math.sin(p.a) - Math.sin(q.a)).forEach(leaf);
    // القلب: أوراق ملتفة بعضها فوق بعض
    function heart(y, rx, ry, r, lift, burn) {
      const caps = [[0, 0, 1, 1, 0.42], [-0.34, 0.1, 0.72, 0.84, 0.56], [0.36, 0.16, 0.68, 0.78, 0.47], [-0.06, 0.34, 0.74, 0.62, 0.6], [0.08, -0.22, 0.46, 0.46, 0.72]];
      caps.forEach((c, n) => { const X = BX + c[0] * rx, Y = y + c[1] * ry, a = rx * c[2], b = ry * c[3], on = (x, y) => { const u = (x - X) / a, v = (y - Y) / b, g = Math.atan2(v, u); return u * u + v * v <= 1 + 0.12 * Math.sin(g * 5 + sd + n * 2); };
        for (let py = Math.floor(Y - b - 2); py <= Y + b + 2; py++) for (let x = Math.floor(X - a - 2); x <= X + a + 2; x++) { if (!on(x, py)) continue; if (!on(x, py + 1)) dim(x, py + 1, 0.72); }
        for (let py = Math.floor(Y - b - 2); py <= Y + b + 2; py++) for (let x = Math.floor(X - a - 2); x <= X + a + 2; x++) { if (!on(x, py)) continue; const u = (x - X) / a, v = (py - Y) / b; let q = c[4] + (lift || 0) - u * 0.17 - v * 0.24; if (!on(x, py - 1) || !on(x - 1, py)) q += 0.13; if (!on(x, py + 1) || !on(x + 1, py)) q -= 0.17; put(x, py, burn && v < -0.35 && h2(x, py, sd) < burn ? pick(R.dead, q, x, py) : pick(r, q, x, py)); }
        if (n < 4 && a > 3) for (let u = 0.15; u < 0.8; u += 0.09) { const x = Math.round(X + (n % 2 ? -1 : 1) * a * 0.42 * Math.sin(u * 2.6)), y1 = Math.round(Y + b * (0.75 - u * 1.3)); if (on(x, y1)) put(x, y1, r[n == 0 ? 2 : 3], 0.75); } });
    }
    const K = { // ---------- المراحل ----------
      seed() { for (let x = -4; x <= 4; x++) { put(BX + x, BY - 1, [30, 18, 12], Math.abs(x) > 3 ? 0.5 : 0.9); if (Math.abs(x) < 4) put(BX + x, BY, [46, 29, 19]); if (Math.abs(x) < 4) put(BX + x, BY + 1, [134, 100, 68], 0.8); } [[-3, 0], [0, -1], [2, 0]].forEach((p, i) => { put(BX + p[0], BY + p[1], [228, 214, 176]); put(BX + p[0] + 1, BY + p[1], [168, 148, 108]); }); },
      sprout() { shade(4, 1, 0.4); put(BX, BY, [178, 204, 128]); put(BX, BY - 1, [178, 204, 128]); put(BX, BY - 2, [150, 190, 98]); leaf({ a: 3.0 + rn(1) * 0.2, L: 5.4, w: 1.9, e: 0.35, y: BY - 2, rf: 0, i: 1, v: 0.62, rib: 0 }); leaf({ a: -0.1 + rn(2) * 0.2, L: 5.4, w: 1.9, e: 0.42, y: BY - 2, rf: 0, i: 2, v: 0.56, rib: 0 }); for (let i = 0; i < 4; i++) put(BX, BY - i, R.stem[i > 2 ? 4 : 3]); },
      young() { shade(8, 3); draw(ring(5, 10, 3.5, 0.45, { v: 0.5 })); draw(ring(3, 6, 2.4, 0.9, { v: 0.62, k: 11, ph: 0.4, r: R.leaf })); },
      forming() { shade(11, 4); draw(ring(7, 13, 4.9, 0.34, { v: 0.43 })); const m = ring(5, 10, 4.2, 0.8, { v: 0.56, k: 20, ph: 0.5, y: BY - 1 }); draw(back(m)); fill(4, 3, 4); heart(BY - 7, 4.4, 4, R.heart, -0.2); draw(front(m).map(o => (o.e = 1.15, o.L *= 0.72, o.w *= 0.9, o))); },
      ready(o) { o = o || {}; shade(13, 5); draw(ring(8, 14.5, 5.6, 0.26, { v: 0.4, burn: o.burn })); const m = ring(7, 12.5, 5.2, 0.66, { v: 0.52, k: 20, ph: 0.5, y: BY - 1, burn: o.burn && o.burn * 0.75 }); draw(back(m)); fill(7, 4, 5); heart(BY - 9, 6.8, 6, R.heart, -0.15); draw(front(m).map(o => (o.e = 1.12, o.L *= 0.74, o.v = 0.56, o))); },
      // ---------- الحالات ----------
      wilt() { shade(14, 4); draw(ring(8, 14.5, 4.4, 0.1, { v: 0.42, r: R.dull, d: 0.12, burn: 0.16, cup: -0.1 })); draw(ring(6, 11, 4, 0.5, { v: 0.52, r: R.dull, d: 0.42, k: 20, ph: 0.5, y: BY - 1, cup: -0.15, burn: 0.1 })); heart(BY - 5, 6, 4.4, R.dull, 0.12); },
      saved() { K.ready({ burn: 0.26 }); },
      dead() { shade(11, 3); draw(ring(7, 12, 2.5, 0.08, { v: 0.42, r: R.dead, rf: 0.34, cup: 0.5, ribc: R.dead })); draw(ring(5, 8, 2, 0.6, { v: 0.55, r: R.dead, rf: 0.34, d: 0.5, k: 20, ph: 0.4, cup: 0.4, ribc: R.dead })); heart(BY - 3, 3.6, 2.8, R.dead, 0); },
      bolt() { shade(10, 4); draw(ring(7, 12, 3.6, 0.25, { v: 0.42, r: R.old, burn: 0.1 })); stalk(20); heart(BY - 22, 2.8, 3.4, R.leaf, 0.08); },
      flower() { shade(9, 3); draw(ring(6, 11, 3, 0.15, { v: 0.4, r: R.old, burn: 0.2 })); stalk(27, 1); [[0, -37], [-6, -33], [6, -34], [-9, -28], [9, -29], [-3, -32], [4, -30]].forEach((p, i) => { const x = BX + p[0] + Math.round((rn(i + 70) - 0.5) * 2), y = BY + p[1] + 1; line(BX, BY - 26, x, y, R.stem[1]); put(x, y + 1, R.leaf[2]); if (i > 4) { put(x, y, R.leaf[4]); put(x, y - 1, [240, 214, 80]); return; } [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1]].forEach(q => put(x + q[0], y + q[1] - 1, q[1] > 0 ? [206, 156, 34] : [248, 218, 74])); put(x, y - 1, [222, 160, 32]); }); },
      rot() { for (let y = -5; y <= 6; y++) for (let x = -14; x <= 14; x++) { const d = x * x / 196 + y * y / 34 + (h2(x >> 1, y >> 1, sd) - 0.5) * 0.35; if (d < 0.95) put(BX + x, BY + y, [30, 22, 12], 0.62); } const o = { cup: -0.2, rf: 0.08, ribc: R.rot }; draw(ring(7, 14, 4, 0.02, Object.assign({ v: 0.5, d: 0.02 }, o)).map((l, n) => (l.r = n % 3 == 1 ? R.old : n % 3 ? R.rot : R.dull, l))); draw(ring(4, 8, 3.4, 0.2, Object.assign({ v: 0.42, d: 0.25, k: 20 }, o)).map((l, n) => (l.r = n % 2 ? R.rot : R.dead, l))); heart(BY - 2, 4.2, 2.6, R.rot, -0.3); blot(); },
      shady() { shade(6, 2, 0.35); const X = BX + 3; for (let i = 0; i < 11; i++) { put(BX + Math.round(i * i / 40), BY - i, R.stem[3]); put(BX + 1 + Math.round(i * i / 40), BY - i, R.stem[1]); } draw(ring(5, 11, 2.1, 0.62, { v: 0.52, r: R.pale, d: 0.35, x: X, y: BY - 10, rf: 0.05 })); draw(ring(3, 7, 1.6, 1.05, { v: 0.66, r: R.pale, x: X, y: BY - 11, k: 20, rf: 0.05 })); },
      frost() { shade(13, 4); draw(ring(8, 14, 4.4, 0.06, { v: 0.42, r: R.frost, d: 0.1, cup: -0.1, ribc: R.frost })); draw(ring(6, 10.5, 4, 0.42, { v: 0.5, r: R.frost, d: 0.38, k: 20, ph: 0.5, cup: -0.1, ribc: R.frost })); heart(BY - 5, 5.6, 4.2, R.frost, 0.05); top((x, y) => h2(x, y, sd + 5) < 0.42, [226, 238, 248]); },
      snow() { K.ready(); top((x, y) => y < BY - 1 && h2(x >> 1, y >> 1, sd) < 0.85, [246, 250, 255], 2); },
      stump() { shade(9, 3, 0.35); draw(ring(5, 9.5, 3.6, 0.08, { v: 0.4, r: R.old })); for (let y = -2; y <= 2; y++) for (let x = -3; x <= 3; x++) if (x * x / 11 + y * y / 4.5 <= 1) put(BX + x, BY - 3 + y, y > 0 ? [170, 186, 116] : x * x + y * y < 2 ? [250, 250, 236] : [222, 232, 178]); for (let x = -2; x <= 2; x++) put(BX + x, BY, [112, 136, 66]); put(BX + 2, BY - 1, [250, 250, 236]); put(BX + 2, BY, [250, 250, 236]); }
    };
    function fill(rx, ry, up) { for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if (x * x / (rx * rx) + y * y / (ry * ry) <= 1) put(BX + x, BY - up + y, y > 0 ? R.leaf[1] : R.leaf[2]); }
    function line(x0, y0, x1, y1, c) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c); }
    function stalk(h, thin) { for (let i = 0; i < h; i++) { put(BX - 1, BY - 2 - i, R.stem[3]); put(BX, BY - 2 - i, R.stem[2]); if (!thin || i < h * 0.6) put(BX + 1, BY - 2 - i, R.stem[1]); } for (let i = 0; i < h / 4; i++) leaf({ a: i % 2 ? 0.25 : 2.9, L: 8.5 - i * 0.75, w: 2.5 - i * 0.2, e: 0.55, d: 0.2, y: BY - 5 - i * 4, x: BX + (i % 2 ? 1 : -1), i: 50 + i, v: 0.5, r: R.old }); }
    function blot() { for (let i = 0; i < 16; i++) { const x = BX + Math.round((rn(i + 80) - 0.5) * 18), y = BY - 1 + Math.round((rn(i + 100) - 0.5) * 9), k = (y * W + x) * 4; if (px[k + 3] < 0.9) continue; put(x, y, [52, 40, 18]); put(x + 1, y, [70, 54, 22]); if (i % 3 == 0) put(x, y - 1, [236, 230, 190], 0.8); } }
    function top(f, c, n) { const P = []; for (let x = 0; x < W; x++) for (let y = 1; y < H; y++) { const k = (y * W + x) * 4, u = k - W * 4; if (px[k + 3] < 0.9) continue; const lum = px[k] + px[k + 1] + px[k + 2], lu = px[u] + px[u + 1] + px[u + 2]; if ((px[u + 3] < 0.9 || lum - lu > 130) && f(x, y)) P.push([x, y]); } P.forEach(p => { put(p[0], p[1], c, 0.92); if (n) { put(p[0], p[1] - 1, c); put(p[0], p[1] + 1, [206, 220, 238], 0.9); } }); }
    K[kind](); return px;
  }
  window.LETT = { W, H, BX, BY, plant };
}

function SHEET(spec) {
  const { scene, P } = window.SOIL, L = window.LETT, SPOTS = spec.spots || [[9, 11], [20, 11], [31, 11], [9, 28], [20, 28], [31, 28]];
  const blit = (g, kind, X, Y, sd) => { const px = L.plant(kind, sd), im = g.getImageData(X - L.BX, Y - L.BY, L.W, L.H), d = im.data; for (let i = 0; i < px.length; i += 4) { const a = px[i + 3]; if (!a) continue; for (let j = 0; j < 3; j++) d[i + j] += (px[i + j] - d[i + j]) * a; d[i + 3] = 255; } g.putImageData(im, X - L.BX, Y - L.BY); };
  const big = (o) => { const c0 = scene(o), c = document.createElement("canvas"); c.width = c0.width * 2; c.height = c0.height * 2; const g = c.getContext("2d", { willReadFrequently: true }); g.imageSmoothingEnabled = false; g.drawImage(c0, 0, 0, c.width, c.height); return [c, g]; };
  document.body.innerHTML = ""; const box = document.createElement("div"); box.id = "sheet"; document.body.appendChild(box);
  const h = document.createElement("h1"); h.textContent = spec.title; box.appendChild(h); const sub = document.createElement("p"); sub.className = "sub"; sub.textContent = spec.sub || ""; box.appendChild(sub); const grid = document.createElement("div"); grid.className = "grid"; box.appendChild(grid);
  spec.items.forEach((it, n) => {
    const fig = document.createElement("figure"); let c, g, z;
    if (it.field) { [c, g] = big({ w: it.w, h: it.h, season: it.season, cells: it.field.map(f => [f[0], f[1], f[2], 0.5]), ox: 5, oy: 9, seed: 3 }); const all = []; it.field.forEach((f, q) => f[3] && SPOTS.forEach((s, i) => all.push([f[3], (f[0] + s[0]) * 2, (f[1] + s[1]) * 2 + 2, q * SPOTS.length + i]))); all.sort((a, b) => a[2] - b[2]).forEach(a => blit(g, ...a)); z = it.zoom; fig.className = "wide"; }
    else { const m = 14, w = P + 2 * m; [c, g] = big({ w, h: w, ox: 17, oy: 23, season: it.season, snow: it.snow, cells: [[m, m, it.soil || "wet", 0.5]] }); z = 3;
      if (it.close) { const s = document.createElement("canvas"); s.width = 58; s.height = 58; const e = s.getContext("2d", { willReadFrequently: true }); blit(g, it.k, 68, 80, 1); e.drawImage(c, 39, 36, 58, 58, 0, 0, 58, 58); c = s; z = 7; }
      else SPOTS.forEach((s, i) => blit(g, it.k, (m + s[0]) * 2, (m + s[1]) * 2 + 2, i)); }
    c.style.width = c.width * z + "px"; c.style.height = c.height * z + "px"; fig.appendChild(c);
    const cap = document.createElement("figcaption"), b = document.createElement("b"); b.textContent = it.name; cap.appendChild(b); if (it.note) { const s = document.createElement("span"); s.textContent = it.note; cap.appendChild(s); } fig.appendChild(cap); grid.appendChild(fig);
  });
}

const ST = [["seed", "1. بذرة", "شق ضحل وبذور فاتحة مدببة"], ["sprout", "2. بادرة", "فلقتان مستديرتان على ساق قصيرة"], ["young", "3. نبتة", "أوراق أولى متموجة"], ["forming", "4. تكوّن الرأس", "الأوراق الوسطى تلتف على القلب"], ["ready", "5. جاهزة للحصاد", "رأس ممتلئ وقلبه أصفر مخضر"], ["stump", "بعد القطع", "ساق مقطوعة تقطر عصارة بيضاء"]];
const BAD = [["wilt", "ذابلة (إنذار)", "ورق متدلٍّ وأطراف صفراء. السقي ينقذها", "dry"], ["saved", "أُنقذت بعد العطش", "عادت، وبقيت الأطراف بنية"], ["dead", "ميتة", "تيبست كلها، وتُنزع بالمجرفة", "crust"], ["bolt", "بداية الإزهار", "يطول ساقها من الحر، ويقسو ورقها", "dry"], ["flower", "أزهرت وفسدت", "زهر أصفر صغير، ولا تُؤكل", "dry"], ["rot", "متعفنة", "ورق أصفر رخو وبقع داكنة عند الساق", "flood"], ["shady", "قليلة الشمس", "ساق رفيعة وورق باهت"], ["frost", "قتلها الصقيع", "ورق داكن مرتخٍ على أطرافه بلورات", "frozen", "winter"], ["snow", "تحت أول الثلج", "الثلج على ظهور الأوراق قبل أن تموت", "frozen", "winter", 0.42]];
const SHEETS = [
  { file: "1_stages_close", title: "مراحل الخس عن قرب", sub: "نبتة واحدة مكبّرة", items: ST.map(s => ({ k: s[0], name: s[1], note: s[2], close: 1 })) },
  { file: "2_states_close", title: "حالات الخس عن قرب", sub: "نبتة واحدة مكبّرة", items: BAD.map(s => ({ k: s[0], name: s[1], note: s[2], soil: s[3], season: s[4], snow: s[5], close: 1 })) },
  { file: "3_stages_patch", title: "مراحل الخس في البقعة", sub: "ست نبتات في البقعة المحروثة الواحدة", items: ST.map(s => ({ k: s[0], name: s[1] })) },
  { file: "4_states_patch", title: "حالات الخس في البقعة", items: BAD.map(s => ({ k: s[0], name: s[1], soil: s[3], season: s[4], snow: s[5] })) },
  { file: "5_field", title: "حقل خس", items: [{ name: "كل المراحل متجاورة", note: "ثم ذابلة وميتة ومزهرة ومتعفنة في الصف الأخير", w: 200, h: 124, zoom: 2.1, field: [[20, 20, "wet", "sprout"], [60, 20, "wet", "young"], [100, 20, "wet", "forming"], [140, 20, "wet", "ready"], [20, 66, "dry", "wilt"], [60, 66, "crust", "dead"], [100, 66, "dry", "flower"], [140, 66, "flood", "rot"]] }] }];

async function run(OUT, ART, SHEETS) { // تُستعمل لكل محصول: ART تضع الرسّام في window.LETT
  fs.mkdirSync(OUT, { recursive: true }); const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 900, height: 900 }, deviceScaleFactor: 2 }); pg.on("pageerror", e => console.log("ERR", e.message));
  await pg.setContent(`<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><style>body{margin:0;background:#1d231b;color:#f2ead8;font-family:"DejaVu Sans",sans-serif;width:880px}#sheet{padding:18px 20px 22px;width:840px}h1{font-size:30px;margin:0 0 4px}.sub{margin:0 0 14px;font-size:18px;color:#c9c0a8;min-height:8px}.grid{display:flex;flex-wrap:wrap;gap:20px}figure{margin:0;width:410px;display:flex;flex-direction:column;align-items:center}figure.wide{width:840px}canvas{image-rendering:pixelated;border-radius:6px}figcaption{text-align:center;padding-top:7px}figcaption b{display:block;font-size:21px}figcaption span{display:block;font-size:16px;color:#c9c0a8}</style></head><body></body></html>`);
  await pg.evaluate(PAGE); for (const a of ART) await pg.evaluate(a); for (const [n, f] of [["spring", "grass_spring"], ["winter", "grass_winter"], ["snow", "snow"]]) await pg.evaluate(([n, u]) => window.SOIL.load(n, u), [n, data(f + ".png")]);
  for (const s of SHEETS) { await pg.evaluate(SHEET, s); await pg.locator("#sheet").screenshot({ path: path.join(OUT, s.file + ".png") }); console.log(s.file); }
  await br.close();
}
module.exports = { run, ROOT };
if (require.main === module) run(OUT, [LETTUCE, ITEM], SHEETS);
