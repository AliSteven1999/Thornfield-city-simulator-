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
  else { const S = w * 4; raw = Buffer.alloc((S + 1) * h); for (let y = 0; y < h; y++) { raw[y * (S + 1)] = 1; for (let x = 0; x < S; x++) raw[y * (S + 1) + 1 + x] = d[y * S + x] - (x > 3 ? d[y * S + x - 4] : 0) & 255; } }
  parts.push(chunk("IDAT", zlib.deflateSync(raw, { level: 9 })), chunk("IEND", Buffer.alloc(0))); return Buffer.concat(parts);
}
const gitSha = b => crypto.createHash("sha1").update("blob " + b.length + "\0").update(b).digest("hex");
// يصفّ الإطارات [w, h, Buffer RGBA] في صفوف داخل صورة واحدة بفاصل بكسل، ويرجع الصورة ومكان كل إطار
function sheet(fr, max) { let x = 0, y = 0, rh = 0, W = 0; max = Math.max(max || 512, ...fr.map(f => f[0])); const pos = fr.map(f => { if (x && x + f[0] > max) { x = 0; y += rh + 1; rh = 0; } const p = [x, y]; x += f[0] + 1; rh = Math.max(rh, f[1]); W = Math.max(W, x - 1); return p; }), H = y + rh, o = Buffer.alloc(W * H * 4);
  fr.forEach((f, i) => { for (let r = 0; r < f[1]; r++) f[2].copy(o, ((pos[i][1] + r) * W + pos[i][0]) * 4, r * f[0] * 4, (r + 1) * f[0] * 4); }); return { png: encode(W, H, o), pos, W, H }; }
module.exports = { encode, sheet, gitSha };
