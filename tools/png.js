// ترميز PNG صغير (لوحة ألوان إن كفت 256 لونًا) وبصمة ملفات git: تستعمله أدوات التصدير
const zlib = require("zlib"), crypto = require("crypto");
const CT = (() => { const t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc = b => { let c = 0xffffffff; for (const x of b) c = CT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (t, d) => { const o = Buffer.alloc(12 + d.length); o.writeUInt32BE(d.length, 0); o.write(t, 4, "latin1"); d.copy(o, 8); o.writeUInt32BE(crc(o.subarray(4, 8 + d.length)), 8 + d.length); return o; };
function encode(w, h, d) { // d: RGBA
  const pal = new Map(), ix = Buffer.alloc(w * h); let ok = true;
  for (let i = 0; i < w * h && ok; i++) { const v = d.readUInt32BE(i * 4), z = d[i * 4 + 3] ? v : 0; let q = pal.get(z); if (q == null) { if (pal.size == 256) { ok = false; break; } q = pal.size; pal.set(z, q); } ix[i] = q; }
  const hd = Buffer.alloc(13); hd.writeUInt32BE(w, 0); hd.writeUInt32BE(h, 4); hd[8] = 8; hd[9] = ok ? 3 : 6;
  const parts = [Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", hd)]; let raw;
  if (ok) { const p = Buffer.alloc(pal.size * 3), a = Buffer.alloc(pal.size); [...pal.keys()].forEach((v, i) => { p[i * 3] = v >>> 24; p[i * 3 + 1] = v >>> 16 & 255; p[i * 3 + 2] = v >>> 8 & 255; a[i] = v & 255; }); parts.push(chunk("PLTE", p), chunk("tRNS", a)); raw = Buffer.alloc((w + 1) * h); for (let y = 0; y < h; y++) ix.copy(raw, y * (w + 1) + 1, y * w, y * w + w); }
  else { // ألوان كاملة: يجرّب كل مرشّح وحده ومزيج أفضل مرشّح لكل صف، ويأخذ الأصغر. بلا شفافية تكفي ثلاث قنوات
    let c = 3; for (let i = 3; i < w * h * 4; i += 4) if (d[i] < 255) { c = 4; break; } hd[9] = c == 4 ? 6 : 2;
    const S = w * c, px = c == 4 ? Buffer.from(d.subarray(0, w * h * 4)) : Buffer.alloc(S * h); if (c == 4) { for (let i = 0; i < px.length; i += 4) if (!px[i + 3]) px[i] = px[i + 1] = px[i + 2] = 0; } else for (let i = 0; i < w * h; i++) d.copy(px, i * 3, i * 4, i * 4 + 3);
    const row = (f, y) => { const o = Buffer.alloc(S + 1); o[0] = f; for (let x = 0; x < S; x++) { const A = x >= c ? px[y * S + x - c] : 0, B = y ? px[(y - 1) * S + x] : 0, C = y && x >= c ? px[(y - 1) * S + x - c] : 0; let q = 0; if (f == 1) q = A; else if (f == 2) q = B; else if (f == 3) q = A + B >> 1; else if (f == 4) { const p = A + B - C, a = Math.abs(p - A), b = Math.abs(p - B), e = Math.abs(p - C); q = a <= b && a <= e ? A : b <= e ? B : C; } o[x + 1] = px[y * S + x] - q & 255; } return o; };
    const F = [0, 1, 2, 3, 4].map(f => Array.from({ length: h }, (_, y) => row(f, y))), sum = b => { let s = 0; for (let i = 1; i < b.length; i++) s += b[i] < 128 ? b[i] : 256 - b[i]; return s; };
    F.push(Array.from({ length: h }, (_, y) => F.slice(0, 5).map(L => L[y]).reduce((m, b) => { const s = sum(b); return !m || s < m[0] ? [s, b] : m; }, null)[1]));
    parts[1] = chunk("IHDR", hd); let best = null; F.forEach(L => { const z = zlib.deflateSync(Buffer.concat(L), { level: 9, memLevel: 9 }); if (!best || z.length < best.length) best = z; }); parts.push(chunk("IDAT", best), chunk("IEND", Buffer.alloc(0))); return Buffer.concat(parts); }
  parts.push(chunk("IDAT", zlib.deflateSync(raw, { level: 9, memLevel: 9 })), chunk("IEND", Buffer.alloc(0))); return Buffer.concat(parts);
}
const gitSha = b => crypto.createHash("sha1").update("blob " + b.length + "\0").update(b).digest("hex");
// يصفّ الإطارات [w, h, Buffer RGBA] في صفوف داخل صورة واحدة بفاصل بكسل، ويرجع الصورة ومكان كل إطار
function sheet(fr, max) { let x = 0, y = 0, rh = 0, W = 0; max = Math.max(max || 512, ...fr.map(f => f[0])); const pos = fr.map(f => { if (x && x + f[0] > max) { x = 0; y += rh + 1; rh = 0; } const p = [x, y]; x += f[0] + 1; rh = Math.max(rh, f[1]); W = Math.max(W, x - 1); return p; }), H = y + rh, o = Buffer.alloc(W * H * 4);
  fr.forEach((f, i) => { for (let r = 0; r < f[1]; r++) f[2].copy(o, ((pos[i][1] + r) * W + pos[i][0]) * 4, r * f[0] * 4, (r + 1) * f[0] * 4); }); return { png: encode(W, H, o), pos, W, H }; }
// يفك PNG بثمانية بتات للقناة (ما تكتبه encode) إلى [عرض، ارتفاع، RGBA]
function decode(b) { let p = 8, w, h, t, pal, tr; const id = []; while (p < b.length) { const n = b.readUInt32BE(p), k = b.toString("latin1", p + 4, p + 8), d = b.subarray(p + 8, p + 8 + n); if (k == "IHDR") { w = d.readUInt32BE(0); h = d.readUInt32BE(4); t = d[9]; if (d[8] != 8 || d[12] || ![2, 3, 6].includes(t)) throw new Error("صيغة PNG غير مدعومة"); } else if (k == "PLTE") pal = d; else if (k == "tRNS") tr = d; else if (k == "IDAT") id.push(d); p += n + 12; }
  const c = t == 6 ? 4 : t == 2 ? 3 : 1, S = w * c, z = zlib.inflateSync(Buffer.concat(id)), o = Buffer.alloc(w * h * 4); let prev = Buffer.alloc(S);
  for (let y = 0; y < h; y++) { const f = z[y * (S + 1)], r = Buffer.from(z.subarray(y * (S + 1) + 1, (y + 1) * (S + 1))); if (f) for (let x = 0; x < S; x++) { const A = x >= c ? r[x - c] : 0, B = prev[x], C = x >= c ? prev[x - c] : 0; let q = 0; if (f == 1) q = A; else if (f == 2) q = B; else if (f == 3) q = A + B >> 1; else { const v = A + B - C, i = Math.abs(v - A), j = Math.abs(v - B), e = Math.abs(v - C); q = i <= j && i <= e ? A : j <= e ? B : C; } r[x] = r[x] + q & 255; } prev = r;
    for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (t == 3) { const v = r[x]; o[i] = pal[v * 3]; o[i + 1] = pal[v * 3 + 1]; o[i + 2] = pal[v * 3 + 2]; o[i + 3] = tr && v < tr.length ? tr[v] : 255; } else { o[i] = r[x * c]; o[i + 1] = r[x * c + 1]; o[i + 2] = r[x * c + 2]; o[i + 3] = c == 4 ? r[x * c + 3] : 255; } } }
  return [w, h, o]; }
module.exports = { encode, decode, sheet, gitSha };
