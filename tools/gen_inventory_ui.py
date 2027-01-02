#!/usr/bin/env python3
"""صور نافذة أغراض ستيفن (v263): ظهر اليد وفيه مواضع الخواتم والساعة، وقماش الجيبين الأمامي والخلفي، وأشكال الخانات الفارغة.
    python3 tools/gen_inventory_ui.py      ثم node tools/pack_sprites.js
اليد اليمنى مرسومة، واليسرى معكوستها. القماش رمادي تضربه اللعبة في لون البنطال، وخيطه صورة وحدها فوقه.
"""
import json, os, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, "characters")]
import gen_kit_home as K
from cloth import ramp

ROOT = os.path.join(os.path.dirname(HERE), "Thornfield"); REL = "ui/inventory/"
SKIN = ramp("#e0ac84"); NAIL = ["#f6d8c4", "#eabfa8", "#b87c62"]


# ---------- اليد: أنابيب وكفّ لها ارتفاع، تُضاء من أعلى اليسار ثم تُقسم إلى خمس درجات ----------
W, H = 96, 122
FING = [((33, 84), (21, 70), (12, 55), 6.4, 4.9), ((35, 62), (32, 40), (29, 20), 5.5, 4.5), ((46, 60), (45, 34), (45, 11), 5.7, 4.6), ((57, 61), (59, 38), (61, 17), 5.4, 4.4), ((66, 66), (71, 50), (76, 34), 4.8, 3.8)]


def hand():
    Y, X = np.mgrid[:H, :W].astype(float); h = np.full((H, W), -1.0); own = np.full((H, W), -1)
    def tube(p, q, r0, r1, k, lift=0):
        d = np.array(q, float) - p; L = d @ d; t = np.clip(((X - p[0]) * d[0] + (Y - p[1]) * d[1]) / L, 0, 1); r = r0 + (r1 - r0) * t; e = np.hypot(X - p[0] - t * d[0], Y - p[1] - t * d[1]); z = np.where(e <= r, np.sqrt(np.clip(r * r - e * e, 0, None)) + lift, -1); m = z > h; h[m] = z[m]; own[m] = k
    def slab(pts, top, k):  # صفوف بعرض متدرج: الكف والمعصم
        for y in range(pts[0][0], H):
            a = np.interp(y, [p[0] for p in pts], [p[1] for p in pts]); b = np.interp(y, [p[0] for p in pts], [p[2] for p in pts]); c = (a + b) / 2; w = (b - a) / 2
            for x in range(int(np.ceil(a)), int(b) + 1):
                z = top * np.sqrt(max(0, 1 - abs((x - c) / (w + 0.4)) ** 3))
                if z > h[y, x]: h[y, x] = z; own[y, x] = k
    slab([(56, 31, 68), (62, 29.5, 70.5), (74, 29, 70.5), (88, 32, 67.5), (98, 35.5, 64), (108, 36, 63), (121, 34.5, 64.5)], 8.5, 9)
    for i, (a, b, c, r0, r1) in enumerate(FING): m = (r0 + r1) / 2; tube(a, b, r0, m, i, 0.6 if i else 0.2); tube(b, c, m, r1, i, 0.6 if i else 0.2)
    f = h >= 0; z = np.where(f, h, 0); k = np.array([1, 2, 1]) / 4; s = z.copy()
    for ax in (0, 1): s = sum(np.roll(s, d, ax) * k[d + 1] for d in (-1, 0, 1))
    s[-3:] = s[-4]; gy, gx = np.gradient(s); n = np.stack([-gx, -gy, np.ones_like(s) * 1.1], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True); L = n @ np.array([-0.5, -0.5, 0.71]); q = np.select([L > 0.9, L > 0.68, L > 0.42, L > 0.16], [1, 2, 2, 3], 4); q[L > 0.955] = 1
    im = K.C(W, H, 0, 0); hx = lambda c: "#%02x%02x%02x" % tuple(c)
    for y in range(H):
        for x in range(W):
            if f[y, x]: im.px(x, y, hx(SKIN[q[y, x]]))
    for y in range(H):
        for x in range(W):
            if not f[y, x]: continue
            nb = [(x + a, y + b) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))]
            if any(not (0 <= u < W and 0 <= v) or v < H and not f[v, u] for u, v in nb): im.px(x, y, hx(SKIN[5]))  # الحد الخارجي
            elif any(v < H and own[v, u] != own[y, x] and min(own[v, u], own[y, x]) >= 0 and max(own[v, u], own[y, x]) < 9 and own[y, x] < own[v, u] for u, v in nb): im.px(x, y, hx(SKIN[4]))
    for i, (a, b, c, r0, r1) in enumerate(FING):
        a, b, c = (np.array(p, float) for p in (a, b, c)); v = (c - b) / np.linalg.norm(c - b); u = np.array([-v[1], v[0]])
        for t, w, tone in ((0.02, 2.6, 4), (0.5 if i else 0.3, 2.0, 4)):  # ثنيات المفاصل
            p = b + (c - b) * t
            for o in np.arange(-w, w + 0.1, 0.5): j = p + u * o + v * 0.25 * o * o / w * 0.6; im.px(round(j[0]), round(j[1]), hx(SKIN[tone - 1]))
            j = p - v * 1.6
            for o in (-1, 0): z = j + u * o; im.px(round(z[0]), round(z[1]), hx(SKIN[1]))
        tip = c + v * (r1 - 1.6)  # الظفر
        for y in range(H):
            for x in range(W):
                d = np.array([x, y]) - tip; l, s2 = d @ v, d @ u
                if (l / 4.3 + 0.55) ** 2 + (s2 / (r1 - 1.5)) ** 2 <= 1: e = (l / 4.3 + 0.55) ** 2 + (s2 / (r1 - 1.5)) ** 2; im.px(x, y, NAIL[2] if e > 0.72 and l < -1.4 else NAIL[0] if l > -0.6 or s2 < -0.8 else NAIL[1])
        if i:  # برجمة وأوتار ظهر اليد
            k = a + np.array([0, 4]); im.ell(k[0], k[1], 2.6, 1.8, hx(SKIN[1])); im.ell(k[0] + 0.6, k[1] + 1.6, 2.4, 1.0, hx(SKIN[3]))
            for s2 in range(5, 15): im.px(round(k[0] + (50 - k[0]) * s2 * 0.028), round(k[1] + s2), hx(SKIN[2 if s2 % 3 else 3]))
    for x in range(40, 60): im.px(x, 100 + (1 if 44 < x < 56 else 0), hx(SKIN[3]))
    for x, y in ((38, 104), (60, 104)): im.ell(x, y, 1.8, 2.4, hx(SKIN[1 if x < 50 else 3]))
    return im


# ---------- قماش الجيوب ----------
PW, PH = 78, 58


def cloth_(back):
    g = K.C(PW, PH, 0, 0); t = K.C(PW, PH, 0, 0); G = lambda v: "#%02x%02x%02x" % (v, v, v)
    def base(x, y): return 214 + (8 if (x + y) % 4 == 0 else -6 if (x + y) % 4 == 2 else 0) - (10 if y > PH - 9 else 0)
    for y in range(PH):
        for x in range(PW): g.px(x, y, G(base(x, y)))
    for y in range(0, 7):  # الحزام
        for x in range(PW): g.px(x, y, G((232 if y < 2 else 220) - (14 if y == 6 else 0)))
    g.r(0, 7, PW, 1, G(120)); g.r(0, 8, PW, 1, G(168)); t.r(0, 1, PW, 1, "#c8c2b0", 0)
    st = "#e8c27a"; sd = "#a07a3c"
    for x in range(1, PW, 4): t.r(x, 5, 2, 1, st)
    if back:
        inn = lambda x, y: 9 <= x <= 68 and 12 <= y <= 46 + 8 * (1 - abs(x - 38.5) / 29.5)
        for y in range(PH):
            for x in range(PW):
                if not inn(x, y): continue
                ed = not (inn(x - 1, y) and inn(x + 1, y) and inn(x, y - 1) and inn(x, y + 1)); g.px(x, y, G(104 if ed else base(x, y) + 14))
                e2 = not (inn(x - 3, y) and inn(x + 3, y) and inn(x, y + 3)) and inn(x - 2, y) and inn(x + 2, y) and inn(x, y + 2)
                if e2 and (x + 2 * y) % 4 < 2 and y > 14: t.px(x, y, st)
        g.r(10, 13, 58, 1, G(244)); g.r(10, 17, 58, 1, G(150)); g.r(8, 14, 1, 34, G(160)); g.r(70, 14, 1, 34, G(178))
        for x in range(11, 67, 4): t.r(x, 15, 2, 1, st)
        for x in (12, 64): t.r(x, 13, 2, 3, "#c87a3a"); t.px(x, 13, "#f0b070")
    else:  # فتحة مائلة من الحزام إلى الخياطة الجانبية عن اليمين
        edge = lambda y: 22 + 50 * (max(0, y - 8) / 30.0) ** 1.6
        for y in range(9, PH):
            e = edge(y)
            for x in range(PW):
                if y <= 38 and e <= x < 74: g.px(x, y, G(150 + (6 if (x + y) % 3 == 0 else 0) - int(max(0, 5 - (x - e)) * 12)))  # باطن الجيب
            if y <= 38:
                g.px(round(e), y, G(92)); g.px(round(e) - 1, y, G(246)); q = round(e) - 4
                for o in (0, 3):
                    if y % 3 != 2 and q - o > 1: t.px(q - o, y, st)
        g.r(74, 9, 1, PH - 9, G(110)); g.r(75, 9, 1, PH - 9, G(236))
        for y in range(10, PH, 4): t.r(72, y, 1, 2, st)
        for cx, cy in ((19, 12), (70, 41)): t.ell(cx, cy, 1.9, 1.9, sd); t.px(cx - 1, cy - 1, "#fff0c0"); t.px(cx, cy - 1, st); t.px(cx - 1, cy, st)
    return g, t


# ---------- أشكال الخانات الفارغة: درجتان ----------
def ghosts():
    A, B, D = "#7c86a8", "#596283", "#434b68"; o = {}
    def n(): return K.C(26, 26, 0, 0)
    def ring_(g, cx, cy, rx, ry, th, a=A, b=B):
        for y in range(26):
            for x in range(26):
                e = np.hypot((x - cx) / rx, (y - cy) / ry); i = np.hypot((x - cx) / (rx - th), (y - cy) / (ry - th))
                if e <= 1 and i > 1: g.px(x, y, a if x + y < cx + cy else b)
    g = n(); ring_(g, 13, 16, 7.6, 7.6, 2.4)
    for j, w in enumerate((5, 7, 7, 5, 3, 1)): g.r(13 - w // 2, 3 + j, w, 1, A if j < 2 else B)
    g.r(12, 4, 1, 3, "#a4aecc"); o["ring"] = g
    g = n(); ring_(g, 13, 6, 3.4, 3.4, 1.2); g.r(13, 9, 1, 4, B); g.ell(13, 17, 4.2, 4.8, lambda i, j, e: A if i + j < 29 else B); g.r(11, 14, 1, 3, "#a4aecc"); o["earring"] = g
    g = n()
    for k in range(0, 65): a = np.pi * (0.02 + 0.96 * k / 64); x, y = 13 - 9.5 * np.cos(a), 4 + 12.5 * np.sin(a); g.px(round(x), round(y), A if k % 3 else B)
    for j, w in enumerate((1, 3, 5, 5, 3, 1)): g.r(13 - w // 2, 17 + j, w, 1, A if j < 3 else B)
    o["necklace"] = g
    g = n(); g.r(9, 1, 8, 24, B); g.r(10, 1, 2, 24, A); ring_(g, 13, 13, 7.6, 7.6, 2.0); g.ell(13, 13, 5.6, 5.6, D); g.r(13, 9, 1, 5, "#a4aecc"); g.r(13, 13, 4, 1, "#a4aecc"); g.r(21, 12, 1, 3, A)
    for y in (3, 22): g.r(11, y, 4, 1, D)
    o["watch"] = g
    g = n(); ring_(g, 13, 13, 11.4, 8.2, 2.8)
    for k in range(10): a = k / 10 * 2 * np.pi; g.px(round(13 + 10 * np.cos(a)), round(13 + 6.8 * np.sin(a)), D)
    o["bracelet"] = g
    g = n()  # قبعة صوف
    g.ell(13, 3.5, 2.6, 2.6, A); g.ell(13, 16, 9.4, 11.4, lambda i, j, e: None if j > 17 else A if i < 11 else B)
    for x in (8, 12, 16): g.r(x, 8, 1, 9, D)
    g.r(2, 17, 22, 6, B); g.r(2, 17, 22, 1, D); g.r(3, 18, 18, 1, A)
    for x in range(4, 23, 3): g.r(x, 19, 1, 4, D)
    o["hat"] = g
    g = n()  # وشاح ملفوف وطرفاه
    for x0, y1 in ((8, 23), (15, 20)):
        g.r(x0, 10, 5, y1 - 10, B); g.r(x0, 10, 2, y1 - 10, A); g.r(x0, y1 - 4, 5, 1, D)
        for k in (0, 2, 4): g.r(x0 + k, y1, 1, 2, B)
    g.ell(13, 7.5, 10, 5.4, lambda i, j, e: None if ((i - 13) / 6.0) ** 2 + ((j - 5.4) / 2.2) ** 2 < 1 else A if j < 9 and i < 15 else B); g.r(6, 10, 14, 1, D)
    o["scarf"] = g
    return o


def main():
    os.makedirs(os.path.join(ROOT, REL), exist_ok=True); P = json.load(open(os.path.join(ROOT, "pics.json"), encoding="utf8")); fn = {}
    def put(k, im):
        p = REL + k + ".png"; im.save(os.path.join(ROOT, p))
        if p not in P["files"]: P["files"].append(p)
        fn[k] = [P["files"].index(p), 0, 0, im.width, im.height, 0, 0, im.width, im.height]
    h = hand().im; put("hand_right", h); put("hand_left", h.transpose(Image.FLIP_LEFT_RIGHT))
    for k, b in (("front", 0), ("back", 1)):
        g, t = cloth_(b)
        if b: put("pocket_back", g.im); put("pocket_back_stitch", t.im)
        else:
            for s, f in (("right", 0), ("left", 1)): put("pocket_front_" + s, g.im.transpose(Image.FLIP_LEFT_RIGHT) if f else g.im); put("pocket_front_" + s + "_stitch", t.im.transpose(Image.FLIP_LEFT_RIGHT) if f else t.im)
    for k, g in ghosts().items(): put("empty_" + k, g.im)
    P["fn"]["ivUi"] = fn; d = lambda o: json.dumps(o, ensure_ascii=False, separators=(",", ":"))
    open(os.path.join(ROOT, "pics.json"), "w", encoding="utf8").write('{"packs":%d,"files":%s,\n"fn":{\n' % (P["packs"], d(P["files"])) + ",\n".join(d(k) + ":" + d(v) for k, v in P["fn"].items()) + "\n}}"); print(len(fn), "صورة")


if __name__ == "__main__": main()
