#!/usr/bin/env python3
"""يرسم أثاث كوخ كيت صورًا في Thornfield/furniture/homes/kit_home ويسجّلها في Thornfield/pics.json (المجموعة kitF).
   python3 tools/gen_kit_home.py      ثم  node tools/pack_sprites.js
كل وحدة من وحدات اللعبة 8 بكسلات. مرساة القطعة منتصف أسفل واجهتها."""
import colorsys, json, math, os, random, re
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "Thornfield")
REL = "furniture/homes/kit_home/"
OUT = os.path.join(ROOT, REL)
S = 8
SPR = {}


def hexc(c):
    c = c.lstrip("#")
    return tuple(int(c[i:i + 2], 16) for i in (0, 2, 4))


# ======================= عدّة خامات v189: سلّم ثماني درجات، الظل بنفسجي والضوء ذهبي =======================
RAMPS = {}
STEPS = [(-0.68, 0), (-0.51, 1), (-0.32, 2), (-0.11, 3), (0.06, 4), (0.19, 5), (0.38, 6), (9, 7)]


class Lv(int):  # درجة من السلّم، تقبلها sh مكان الفرق
    pass


def ramp(c):
    c = hexc(c) if isinstance(c, str) else tuple(c[:3])
    if c not in RAMPS:
        L = []
        for m in (0.24, 0.4, 0.58, 0.78, 1, 1.16, 1.36, 1.7):
            L.append(tuple(max(0, min(255, int(round(x * m + (16, 5, 18)[i] * (1 - m) if m <= 1 else x + ((255, 232, 186)[i] - x) * (m - 1) * 0.72)))) for i, x in enumerate(c)))
        RAMPS[c] = L
    return RAMPS[c]


def sh(c, k):  # تظليل بميل لوني: الظل يبرد والضوء يدفأ
    if isinstance(k, Lv):
        return ramp(c)[max(0, min(7, k))]
    if isinstance(c, str):
        c = hexc(c)
    k = max(-0.9, min(0.9, k))
    if k >= 0:
        t = (255, 244, 208)
        return tuple(int(round(a + (b - a) * k)) for a, b in zip(c, t))
    t = (22, 14, 34)
    return tuple(int(round(a + (b - a) * -k)) for a, b in zip(c, t))


def noise(x, y, s):
    n = (x * 374761393 + y * 668265263 + s * 1442695) & 0xffffffff
    n = ((n ^ (n >> 13)) * 1274126177) & 0xffffffff
    return ((n ^ (n >> 16)) & 0xffff) / 65535.0


def vnoise(x, y, s):
    x0, y0 = math.floor(x), math.floor(y)
    fx, fy = x - x0, y - y0
    fx, fy = fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy)
    a = noise(x0, y0, s) * (1 - fx) + noise(x0 + 1, y0, s) * fx
    b = noise(x0, y0 + 1, s) * (1 - fx) + noise(x0 + 1, y0 + 1, s) * fx
    return a * (1 - fy) + b * fy


def q(k):  # أقرب درجة من السلّم: لا تدرّج ناعم، فلا تبدو الخامة ضبابية
    return Lv(next(l for lim, l in STEPS if k < lim))


def i32(n):
    n &= 0xffffffff
    return n - (1 << 32) if n >> 31 else n


def txH(x, y, s):  # ضجيج اللعبة نفسه
    h = i32(i32(int(x) * 374761393) + i32(int(y) * 668265263) + i32(int(s) * 1440662683))
    h = i32((h ^ ((h & 0xffffffff) >> 13)) * 1274126177)
    h = (h ^ ((h & 0xffffffff) >> 16)) & 0xffffffff
    return h / 4294967296.0


def nz(x, y, s):
    a, b = math.floor(x), math.floor(y)
    u, v = x - a, y - b
    u, v = u * u * (3 - 2 * u), v * v * (3 - 2 * v)
    return (txH(a, b, s) * (1 - u) + txH(a + 1, b, s) * u) * (1 - v) + (txH(a, b + 1, s) * (1 - u) + txH(a + 1, b + 1, s) * u) * v


def grain(a, b, T, L, sd, kn):
    """عروق خشب v189 (hofGr): خطوط متموجة، وعقد تلتف حولها، وألياف قصيرة. ترجع درجة من السلّم"""
    t = 4 + (txH(0, 3, sd) - 0.5) * 0.9
    e = min([math.hypot((a - ka) / 2.4, b - kb) for ka, kb in kn] or [99])
    if e < 1.3: return 1
    if e < 2.2: return 2.2
    if e < 5: return t + (-0.9 if math.sin(e * 3) > 0.1 else 0.3)
    w = nz(a * 0.022 + sd * 7, b * 0.11, sd) * 9
    r = math.sin((b + w) * 1.25)
    st = nz(a * 0.07 + sd * 7, b * 0.95, sd + 4); hi = nz(a * 0.05 + 40, b * 0.9 + sd * 7, sd + 9)
    return t + (-0.8 if r > 0.72 else 0.55 if r < -0.86 else 0) + (-0.9 if st > 0.7 else 0) + (0.95 if hi > 0.76 else 0)


class C:
    def __init__(s, w, h, ax, ay):
        s.w, s.h, s.ax, s.ay = int(w), int(h), ax, ay
        s.im = Image.new("RGBA", (s.w, s.h), (0, 0, 0, 0))
        s.p = s.im.load()

    def px(s, x, y, c, a=255):
        x, y = int(x), int(y)
        if 0 <= x < s.w and 0 <= y < s.h:
            if isinstance(c, str):
                c = hexc(c)
            if a < 255:
                o = s.p[x, y]
                if o[3] == 0:
                    s.p[x, y] = (c[0], c[1], c[2], a)
                    return
                t = a / 255
                s.p[x, y] = tuple(int(o[i] + (c[i] - o[i]) * t) for i in range(3)) + (max(o[3], a),)
            else:
                s.p[x, y] = (c[0], c[1], c[2], 255)

    def r(s, x, y, w, h, c, a=255):
        for j in range(int(round(y)), int(round(y + h))):
            for i in range(int(round(x)), int(round(x + w))):
                s.px(i, j, c, a)

    def tone(s, x, y, w, h, k, mask=True):
        for j in range(int(y), int(y + h)):
            for i in range(int(x), int(x + w)):
                if 0 <= i < s.w and 0 <= j < s.h:
                    o = s.p[i, j]
                    if o[3] > 200:
                        s.p[i, j] = sh(o[:3], k) + (o[3],)

    def box(s, x, y, w, h, c):  # إطار
        s.r(x, y, w, 1, c); s.r(x, y + h - 1, w, 1, c); s.r(x, y, 1, h, c); s.r(x + w - 1, y, 1, h, c)

    def line(s, x0, y0, x1, y1, c, a=255, t=1):
        n = int(max(abs(x1 - x0), abs(y1 - y0), 1))
        for i in range(n + 1):
            s.r(round(x0 + (x1 - x0) * i / n), round(y0 + (y1 - y0) * i / n), t, t, c, a)

    def ell(s, cx, cy, rx, ry, f, a=255):
        for j in range(int(cy - ry) - 1, int(cy + ry) + 2):
            for i in range(int(cx - rx) - 1, int(cx + rx) + 2):
                d = ((i + 0.5 - cx) / rx) ** 2 + ((j + 0.5 - cy) / ry) ** 2
                if d <= 1:
                    c = f(i, j, d) if callable(f) else f
                    if c is not None:
                        s.px(i, j, c, a)

    def out(s, c="#1c1220", a=255):  # حد خارجي داكن بسماكة بكسل داخل الشكل
        src = s.im.copy().load()
        for y in range(s.h):
            for x in range(s.w):
                if src[x, y][3] < 200:
                    continue
                e = [(1, 0), (-1, 0), (0, 1), (0, -1)]
                if any(not (0 <= x + i < s.w and 0 <= y + j < s.h) or src[x + i, y + j][3] < 200 for i, j in e):
                    o = src[x, y]
                    s.p[x, y] = sh(o[:3], -0.52) + (255,)


def plank(g, x, y, w, h, c, seed, vert=False, bevel=1, wear=0.5, knots=1, k0=0.0):
    """لوح خشب بخامة v189: حافة مضيئة فوق، وحافة داكنة تحت، وعروق حادة"""
    x, y, w, h = int(round(x)), int(round(y)), int(round(w)), int(round(h))
    L, T = (h, w) if vert else (w, h)
    R = random.Random(seed); k0 = k0 * (6.5 if k0 < 0 else 5); rm = ramp(c)
    kn = [(R.uniform(10, L - 10), R.uniform(0.3, 0.7) * T) for _ in range(knots if L > 30 and T > 6 else 0) if R.random() < 0.42]
    for t in range(T):
        for l in range(L):
            k = grain(l, t, T, L, seed, kn) + k0
            if bevel and T > 3:
                if t == 0: k += 1.7
                elif t == T - 1: k -= 1.9
                elif T > 9 and t == T - 2: k -= 0.5
                if l == 0: k += 0.7
                elif l == L - 1: k -= 1.2
            i, j = (x + t, y + l) if vert else (x + l, y + t)
            g.px(i, j, rm[max(0, min(7, int(round(k))))])


def nail(g, x, y):
    g.px(x, y, "#3a3238"); g.px(x + 1, y, "#8d8790"); g.px(x, y + 1, "#1e1820"); g.px(x + 1, y + 1, "#3a3238")


def rust(g, x, y, w, h, seed, amt=0.5, only=None):
    for j in range(int(y), int(y + h)):
        for i in range(int(x), int(x + w)):
            if not (0 <= i < g.w and 0 <= j < g.h) or g.p[i, j][3] < 200:
                continue
            v = vnoise(i / 6.0, j / 5.0, seed) * 0.7 + vnoise(i / 2.2, j / 2.2, seed + 3) * 0.3
            if v > 1 - amt * 0.62:
                o = g.p[i, j]
                d = v - (1 - amt * 0.62)
                c = "#8a3e1c" if d > 0.1 else "#b8622a" if d > 0.045 else "#a6683a"
                lum = (o[0] + o[1] + o[2]) / 765.0
                g.px(i, j, sh(c, q((lum - 0.42) * 0.9)))


def cloth(g, x, y, w, h, c, seed, fold=0.5, weave=True, edge=True):
    for j in range(int(h)):
        for i in range(int(w)):
            k = (vnoise(i / 9.0, j / 6.0, seed) - 0.5) * 0.5 * fold + (vnoise(i / 3.5, j / 11.0, seed + 2) - 0.5) * 0.24 * fold
            if weave and (i + j) % 2 == 0:
                k -= 0.02
            if edge:
                if j == 0: k += 0.14
                if j >= h - 2: k -= 0.16
                if i == 0: k += 0.06
                if i == w - 1: k -= 0.12
            g.px(x + i, y + j, sh(c, q(k)))


def shadow(g, x, y, w, h, a=70):
    g.r(x, y, w, h, "#0c0816", a)


def save(key, g, folder=""):
    d = os.path.join(OUT, folder)
    os.makedirs(d, exist_ok=True)
    f = os.path.join(folder, key + ".png")
    # قصّ الفراغ حول القطعة
    bb = g.im.getbbox() or (0, 0, 1, 1)
    im = g.im.crop(bb)
    im.save(os.path.join(OUT, f), optimize=True)
    SPR[key] = [f, im.width, im.height, bb[0] - g.ax, bb[1] - g.ay]


def piece(w, d, H, extra=(1, 2, 1, 1)):
    """لوحة قطعة عرضها w وعمقها d وارتفاعها H بالوحدات. الأصل أعلى يسار سطحها"""
    l, t, r, b = [int(e * S) for e in extra]
    W, HH = int(round(w * S)), int(round((d + H) * S))
    g = C(W + l + r, HH + t + b, l + W // 2, t + HH)
    g.X, g.Y, g.W, g.T, g.F = l, t, W, int(round(d * S)), int(round(H * S))
    return g


WOOD = "#9a6434"; PALE = "#c08a4c"; GREY = "#8c7a68"; DARK = "#5e3820"; CRATE = "#b87c40"


# ======================= الأرضية والجدران (4 بكسلات للوحدة كبيوت الحي) =======================
class Wood:
    """خشب أرضيات المدينة نفسه (txWood في ThornfieldBehavior.js): عروق كنتورية حادة، وعقد، وفاصل بكسل واحد"""
    def __init__(s, L, T, R, nail=0.16, kn=0.14):
        s.L, s.T = L, T
        s.t = (R.random() - 0.5) * 0.2; s.hu = R.random() - 0.5; s.sd = 1 + R.randrange(900000); s.ph = R.random() * 50; s.nl = R.random() < nail
        s.kn = (10 + R.random() * max(1, L - 20), 2.4 + R.random() * max(0.1, T - 5.8), 2.2 + R.random() * 2.4, 1.3 + R.random() * 0.9) if L > 24 and R.random() < kn else None
        s.W = [4.2 * nz(u / 46.0 + s.ph, 0.5, s.sd) + 1.3 * nz(u / 15.0 + s.ph, 0.5, s.sd + 7) for u in range(L + 2)]

    def ring(s, u, v):
        r = v * 0.3 + s.W[u]
        if s.kn: r += 2.6 / (1 + ((u - s.kn[0]) / s.kn[2]) ** 2 + ((v + 1 - s.kn[1]) / s.kn[3]) ** 2)
        return r

    def f(s, u, v):  # u على طول اللوح، v على عرضه. يرجع معامل الإضاءة
        r0, rD, rR = s.ring(u, v), s.ring(u, v + 1), s.ring(u + 1, v)
        fl = math.floor; line = fl(r0) != fl(rD) or fl(r0) != fl(rR); half = fl(r0 + 0.5) != fl(rD + 0.5)
        f = 1 + s.t + (-0.15 if line else 0.04 if half else 0) + (-0.025 if r0 - fl(r0) < 0.35 else 0)
        f += (nz(u / 4.0 + s.ph, v * 1.4, s.sd + 3) - 0.5) * 0.04 + (txH(u, v, s.sd + 5) - 0.5) * 0.018
        if s.kn:
            d = ((u - s.kn[0]) / s.kn[2]) ** 2 + ((v + 1 - s.kn[1]) / s.kn[3]) ** 2
            if d < 0.3: f = 1 + s.t - 0.42
            elif d < 1: f = 1 + s.t - 0.27 + d * 0.1
            elif d < 1.6: f -= 0.06
        if v == 0: f += 0.07
        elif v == s.T - 1: f -= 0.06
        if u == 0: f += 0.05
        elif u == s.L - 1: f -= 0.05
        if s.nl and u in (2, s.L - 4) and v in (2, s.T - 3): f = min(f, 0.74)
        return f


def lit(c, f, hu=0):
    f = round(f * 30) / 30.0
    return tuple(max(0, min(255, int(c[i] * f * (1 + (hu * 0.05, 0, -hu * 0.075)[i])))) for i in range(3))


def floor():  # 8 بكسلات للوحدة وألواح 9 بكسلات كأرضيات بقية البيوت. ألواح من مصادر شتى، وبعضها مُبدّل
    W, H, PW = 640, 480, 9
    g = C(W, H, 0, 0); R = random.Random(41); F = [[1.0] * W for _ in range(H)]
    base = [hexc(c) for c in ("#8a5c3a", "#8a5c3a", "#84583a", "#90633e", "#7f5638", "#8c6244")]; odd = [hexc(c) for c in ("#8f8470", "#6a5a50", "#a5794a")]
    col = [[None] * W for _ in range(H)]; breaks = []
    for n in range(H // PW + 1):
        x = -R.randint(0, 90)
        while x < W:
            L = R.randint(58, 132); c = R.choice(odd) if R.random() < 0.07 else R.choice(base); w = Wood(L - 1, PW - 1, R); breaks.append((x, n, L))
            for j in range(PW):
                y = n * PW + j
                if y >= H: break
                for i in range(L):
                    if 0 <= x + i < W:
                        F[y][x + i] = 0.6 if j == 0 else 0.63 if i == 0 else w.f(i - 1, j - 1); col[y][x + i] = (c, w.hu)
            x += L
    def mul(x, y, k):
        if 0 <= x < W and 0 <= y < H: F[y][x] *= k
    for _ in range(16):  # شروخ على طول العروق
        x, n = R.randint(8, W - 40), R.randint(1, H // PW - 2); y = n * PW + R.randint(3, 6)
        for i in range(R.randint(10, 30)):
            if R.random() < 0.16: y = max(n * PW + 2, min(n * PW + 7, y + R.choice((-1, 1))))
            mul(x + i, y, 0.62); mul(x + i, y + 1, 1.07)
    for (x, n, L) in R.sample([b for b in breaks if 40 < b[0] < W - 50 and 3 < b[1] < 50], 9):  # أطراف ألواح مكسورة
        for j in range(1, PW):
            for i in range(R.randint(0, 5)): F[n * PW + j][x + i] = 0.5
    for _ in range(20):  # خدوش أثاث سُحب
        x, y, dx, dy = R.randint(20, W - 60), R.randint(20, H - 30), R.randint(14, 40), R.randint(-9, 9)
        for i in range(dx):
            if R.random() < 0.86: mul(x + i, y + dy * i // dx, 1.13); mul(x + i, y + dy * i // dx + 1, 0.9)
    for y in range(H):
        for x in range(W):
            k = F[y][x]; X, Y = x // 2, y // 2  # البقع بحواف متدرّجة في خطوات، لا ضباب
            d = ((X - 236) / 31.0) ** 2 + ((Y - 82) / 18.0) ** 2 + (nz(X / 6.0, Y / 5.0, 3) - 0.5) * 0.8
            if d < 1: k *= 0.68 if 0.86 < d else 0.76
            e = ((X - 140) / 22.0) ** 2 + (nz(X / 9.0, Y / 12.0, 8) - 0.5) * 1.1
            if e < 1 and Y > 116: k *= 1.05
            q0 = min(x, W - 1 - x, y); k *= 0.72 if q0 < 3 else 0.84 if q0 < 7 else 0.93 if q0 < 11 else 1
            c, hu = col[y][x]; g.p[x, y] = lit(c, k, hu) + (255,)
    save("floor", g, "room")


def wall():  # ألواح قائمة من خشب الخردة بدقة الأرضية نفسها، وعوارض، وصفيحتان مموّجتان
    W, H = 640, 232
    g = C(W, H, 0, 0); R = random.Random(77)
    cols = [hexc(c) for c in ("#8f7a62", "#9a8468", "#86705a", "#a0825c", "#8a7868", "#947450")]
    def vplank(x, w, c, y0=0, h=H):
        t = Wood(h, w - 1, R, 0, 0.5)
        for i in range(w):
            for j in range(h):
                if 0 <= x + i < W: g.p[x + i, y0 + j] = lit(c, 0.5 if i == w - 1 else t.f(j, i), t.hu) + (255,)
    def beam(y, h, c):
        x = 0
        while x < W:
            L = min(W - x, R.randint(150, 260)); t = Wood(L, h, R, 0, 0.8)
            for i in range(L):
                for j in range(h): g.p[x + i, y + j] = lit(c, 0.62 if i == L - 1 else t.f(i, j) + (0.1 if j == 0 else -0.16 if j == h - 1 else 0), t.hu) + (255,)
            for nx in (x + 5, x + L - 8): nail(g, nx, y + h // 2 - 1)
            x += L
        for i in range(W):
            for j, k in ((0, 0.58), (1, 0.7), (2, 0.84)):
                if y + h + j < H: o = g.p[i, y + h + j]; g.p[i, y + h + j] = lit(o[:3], k) + (255,)
    x = 0
    while x < W:
        w = R.randint(15, 24); vplank(x, w, R.choice(cols))
        if R.random() < 0.35:  # شق محشو بخرقة
            yy, c = R.randint(40, 170), R.choice(["#6e8a94", "#a8563e", "#c0a24e"])
            for j in range(R.randint(14, 30)): g.px(x + w - 2 + (j // 3) % 2, yy + j, sh(c, Lv(3 + j % 3))); g.px(x + w - 1, yy + j, sh(c, Lv(2 + j % 2)))
        for yy in (14, 122, H - 30): nail(g, x + 4, yy); nail(g, x + w - 7, yy)
        x += w
    beam(106, 13, hexc("#6e4e34")); beam(H - 17, 17, hexc("#6a4a32")); beam(0, 9, hexc("#5c4030"))
    def tin(x0, y0, w, h, c, seed):
        rm = ramp(c)
        for i in range(w):
            for j in range(h):
                n = nz(i * 0.2, j * 0.05, seed); k = [5, 6, 6, 5, 4, 3, 2, 2, 3, 4][i % 10]; k += 1 if n > 0.8 else -1 if n < 0.16 else 0
                g.px(x0 + i, y0 + j, rm[max(0, min(7, 7 if j == 0 else 1 if j == h - 1 else k))])
        rust(g, x0, y0, w, h, seed, 0.5); g.box(x0, y0, w, h, "#3a2a2c")
        for i in range(w):
            for j, k in ((0, 0.6), (1, 0.75)): o = g.p[x0 + i, y0 + h + j]; g.p[x0 + i, y0 + h + j] = lit(o[:3], k) + (255,)
        for nx in range(x0 + 6, x0 + w - 6, 20): nail(g, nx, y0 + 5); nail(g, nx, y0 + h - 8)
    tin(524, 16, 110, 190, "#8f9aa2", 21); tin(8, 138, 62, 54, "#7d8f98", 33)
    save("wall", g, "room")


# ======================= السرير: مرتبة فوق طبليتي شحن =======================
def mattress(g, x, y, w, h, c="#c9c2b0"):
    for j in range(h):
        for i in range(w):
            k = (vnoise(i / 14.0, j / 9.0, 4) - 0.5) * 0.24
            if i % 12 in (0, 1): k -= 0.1
            col = "#7f93ae" if i % 24 in (5, 6) else c
            if j < 2 or i < 2: k += 0.13
            if j > h - 3: k -= 0.14
            if i > w - 3: k -= 0.12
            g.px(x + i, y + j, sh(col, q(k)))
    for (a, b) in ((0.2, 0.3), (0.5, 0.3), (0.8, 0.3), (0.35, 0.72), (0.65, 0.72)):
        cx, cy = int(x + w * a), int(y + h * b)
        g.r(cx - 1, cy - 1, 3, 3, sh(c, -0.3)); g.px(cx, cy, "#efe8d4"); g.r(cx - 3, cy, 2, 1, sh(c, -0.16)); g.r(cx + 3, cy, 2, 1, sh(c, -0.16))
    # بقعة شاي قديمة
    for j in range(h):
        for i in range(w):
            d = ((i - w * 0.72) / 11.0) ** 2 + ((j - h * 0.55) / 8.0) ** 2 + (vnoise(i / 4.0, j / 4.0, 2) - 0.5) * 0.5
            if 0.62 < d < 1: g.tone(x + i, y + j, 1, 1, -0.11)


def bed():
    w, d, H = 18, 9, 6
    g = piece(w, d, H)
    X, Y, W, T, F = g.X, g.Y, g.W, g.T, g.F
    mt = 20  # سماكة المرتبة
    # الطبليات
    y0 = Y + T + mt
    g.r(X, y0, W, F - mt, "#1a1018")
    for bx in (0, 0.235, 0.43, 0.5, 0.735, 0.93):
        plank(g, X + 2 + bx * (W - 14), y0 + 4, 10, F - mt - 8, "#8a5a30", int(bx * 100) + 3, knots=0, k0=-0.1)
    for k in (0, 1):
        xx = X + k * (W // 2 + 1)
        plank(g, xx, y0, W // 2 - 1, 6, "#b07a42", 50 + k); plank(g, xx, y0 + F - mt - 6, W // 2 - 1, 6, "#a87038", 60 + k, k0=-0.06)
        for nx in (4, W // 4 - 2, W // 2 - 8): nail(g, xx + nx, y0 + 2); nail(g, xx + nx, y0 + F - mt - 4)
    g.tone(X, y0, W, 2, -0.3)
    # المرتبة: الجانب والسطح
    sd = C(W, mt, 0, 0)
    mattress(sd, 0, 0, W, mt, "#b4ac9a")
    for j in range(mt):
        for i in range(W):
            o = sd.p[i, j]; g.px(X + i, Y + T + j, sh(o[:3], -0.16 if j < mt - 3 else -0.34))
    for i in range(0, W, 3): g.px(X + i, Y + T + 1, "#efe6cf"); g.px(X + i, Y + T + mt - 3, "#8a8272")
    mattress(g, X, Y, W, T)
    g.r(X, Y + T - 1, W, 1, "#8c8474")
    g.tone(X, Y, 20, T, -0.05)
    g.out()
    save("bed", g)


QC = ["#b8432e", "#2f6a8e", "#d09a34", "#4e7d4a", "#8a5a86", "#c9bfa4", "#3c4a6e", "#a8683a"]


def quilt(name, w, h, side, low=0):  # غطاء مرقّع فوق النائم أو الفراش
    W, HH = int(w * S), int(h * S)
    g = C(W + 8, HH + side + 8, 4, 4)
    n = 16
    for j in range(HH + side):
        for i in range(W):
            a, b = i // n, j // n
            c = QC[int(noise(a, b, 17) * 7.99)]
            k = (vnoise(i / 10.0, j / 7.0, 6) - 0.5) * 0.34
            if i % n == 0 or j % n == 0: k -= 0.24
            elif i % n == 1 or j % n == 1: k += 0.1
            if (i % n in (3, 12) and j % 3 == 0) or (j % n in (3, 12) and i % 3 == 0): k += 0.22
            pt = int(noise(a, b, 23) * 4)
            if pt == 1 and (i + j) % 6 < 2: k -= 0.13
            if pt == 2 and i % 5 < 1: k += 0.16
            if pt == 3 and i % 6 < 2 and j % 6 < 2: k += 0.2
            if j >= HH: k -= 0.2 + 0.1 * (j - HH) / max(1, side)
            if j == HH: k += 0.22
            if low and j < HH: k += 0.1 * math.sin(j / HH * math.pi)
            wv = int(1.5 * math.sin(i / 9.0) + 1.5)
            if j >= HH + side - wv: continue
            g.px(4 + i, 4 + j, sh(c, q(k)))
    # طيّة بطانة من جهة الرأس
    for j in range(HH + side - 3):
        for i in range(9):
            k = (vnoise(i / 3.0, j / 6.0, 9) - 0.5) * 0.24 - (0.16 if i > 6 else 0) + (0.1 if i < 2 else 0) - (0.2 if j >= HH else 0)
            g.px(4 + i, 4 + j, sh("#d8cba6", q(k)))
    g.out()
    save(name, g)


# ======================= صناديق الفواكه والطاولات =======================
def crate_front(g, x, y, w, h, seed, deep=True, shelf=None, floor_h=None, c=CRATE):
    """فم الصندوق: ظهر ضيق داكن ثم أرضية ترى من الأعلى ثم حافة أمامية"""
    R = random.Random(seed)
    lip = 7; top = 5; sd = 6
    g.r(x, y, w, h, "#150d14")
    fh = floor_h or int((h - lip - top) * 0.66)
    by = y + top; bh = h - lip - top - fh
    n = max(1, bh // 8)
    for i in range(n):
        plank(g, x + sd, by + i * bh / n, w - sd * 2, max(2, bh / n - 1), c, seed + i, knots=0, k0=-0.52, bevel=0)
    fl = by + bh; m = max(2, (w - 2 * sd) // 30)
    pw = (w - 2 * sd) / m
    for i in range(m):
        plank(g, x + sd + i * pw, fl, pw - 1, fh, c, seed + 20 + i, vert=True, knots=1, k0=-0.12)
    for j in range(8): g.tone(x + sd, fl + j, w - sd * 2, 1, -0.4 * (1 - j / 8.0))
    for i in range(7): g.tone(x + sd + i, by, 1, h - lip - top, -0.34 * (1 - i / 7.0)); g.tone(x + w - sd - 1 - i, by, 1, h - lip - top, -0.2 * (1 - i / 7.0))
    plank(g, x, y, sd, h, c, seed + 40, vert=True, knots=0, k0=0.02); plank(g, x + w - sd, y, sd, h, c, seed + 41, vert=True, knots=0, k0=-0.1)
    plank(g, x, y, w, top, c, seed + 42, knots=0, k0=0.06)
    plank(g, x, y + h - lip, w, lip, c, seed + 43, knots=1, k0=0.08)
    for nx in (x + 2, x + w - 4): nail(g, nx, y + 1); nail(g, nx, y + h - 5)


def boards_top(g, x, y, w, h, c, seed, n=3, k0=0.1):
    hh = h / n
    for i in range(n):
        plank(g, x, y + i * hh, w, hh - (1 if i < n - 1 else 0), c, seed + i, knots=2, k0=k0)
        if i < n - 1: g.r(x, y + (i + 1) * hh - 1, w, 1, "#2a1810")


def nightstand():
    g = piece(6, 5, 6)
    boards_top(g, g.X, g.Y, g.W, g.T, CRATE, 110)
    crate_front(g, g.X, g.Y + g.T, g.W, g.F, 120)
    g.out(); save("night", g)


def stamp(g, x, y, c="#a83c24"):  # ختم تفاحة على الصندوق
    for (i, j) in ((1, 0), (2, 0), (4, 0), (5, 0), (0, 1), (1, 1), (2, 1), (3, 1), (4, 1), (5, 1), (6, 1), (0, 2), (1, 2), (2, 2), (3, 2), (4, 2), (5, 2), (6, 2), (0, 3), (1, 3), (2, 3), (3, 3), (4, 3), (5, 3), (6, 3), (1, 4), (2, 4), (3, 4), (4, 4), (5, 4), (2, 5), (4, 5)):
        g.px(x + i, y + j, c, 200)
    g.px(x + 3, y - 1, "#4a6a30"); g.px(x + 4, y - 2, "#4a6a30")


def bookcase():
    w, d, H = 13, 5, 14
    g = piece(w, d, H)
    boards_top(g, g.X, g.Y, g.W, g.T, CRATE, 210)
    y = g.Y + g.T; h = g.F // 2; m = g.W // 2
    # أربعة صناديق مرصوصة: كل صندوق بلون خشبه
    crate_front(g, g.X, y, m, h, 220, c="#b87c40")
    crate_front(g, g.X + m, y, g.W - m, h, 240, c="#a8703c")
    crate_front(g, g.X, y + h, m, g.F - h, 260, c="#a4683a")
    crate_front(g, g.X + m, y + h, g.W - m, g.F - h, 280, c="#bc8648")
    stamp(g, g.X + 20, y + h - 6); stamp(g, g.X + m + 24, y + g.F - 6, "#2f5a86")
    g.out(); save("books", g)


def desk():
    w, d, H = 22, 7, 7.6
    g = piece(w, d, H)
    X, Y, W, T, F = g.X, g.Y, g.W, g.T, g.F
    # الحاملان
    y = Y + T + 6
    for x0 in (X + 14, X + W - 46):
        for (a, b, k) in ((6, -4, -0.34), (26, 34, -0.34)):
            for j in range(F - 12):
                xx = x0 + a + (b - a) * j / (F - 12)
                g.r(xx, y + j, 6, 1, sh("#a8743e", q(k + (vnoise(j / 7.0, 0, 5) - 0.5) * 0.2)))
        for (a, b, k) in ((8, 0, 0.04), (20, 28, -0.06)):
            for j in range(F - 6):
                xx = x0 + a + (b - a) * j / (F - 6)
                g.r(xx, y + j, 7, 1, sh("#b07c44", q(k + (vnoise(j / 7.0, a, 7) - 0.5) * 0.24)))
                g.px(xx, y + j, sh("#b07c44", k + 0.2)); g.px(xx + 6, y + j, sh("#b07c44", k - 0.3))
        plank(g, x0 + 2, y + 24, 31, 6, "#9a6a38", int(x0), knots=0)
        plank(g, x0 - 2, y - 2, 40, 7, "#b88448", int(x0) + 4, knots=1)
    # الباب القديم سطحًا: أزرق متقشّر بحشوات
    for j in range(T):
        for i in range(W):
            c = "#3f7486"; k = (vnoise(i / 24.0, j / 1.4, 8) - 0.5) * 0.16 + (vnoise(i / 30.0, j / 16.0, 3) - 0.5) * 0.14
            pl = vnoise(i / 5.0, j / 2.6, 31) * 0.6 + vnoise(i / 17.0, j / 9.0, 32) * 0.4
            if pl > 0.69: c = "#a87842"; k += (vnoise(i / 12.0, j / 1.1, 34) - 0.5) * 0.4
            elif pl > 0.665: k += 0.3
            if j == 0: k += 0.2
            if j > T - 3: k -= 0.16
            if i == 0 or i == W - 1: k -= 0.14
            g.px(X + i, Y + j, sh(c, q(k)))
    for (a, b) in ((0.05, 0.28), (0.33, 0.28), (0.66, 0.29)):
        x0, y0, ww, hh = X + int(W * a), Y + 9, int(W * b), T - 18
        g.r(x0, y0, ww, 2, sh("#3f7486", -0.42)); g.r(x0, y0, 2, hh, sh("#3f7486", -0.36)); g.r(x0, y0 + hh - 2, ww, 2, sh("#3f7486", 0.3)); g.r(x0 + ww - 2, y0, 2, hh, sh("#3f7486", 0.22))
        g.tone(x0 + 2, y0 + 2, ww - 4, 2, -0.14)
    g.r(X + 3, Y + 12, 3, 9, "#b8a04a"); g.r(X + 3, Y + T - 20, 3, 9, "#b8a04a"); g.r(X + 3, Y + 20, 3, 1, "#6a5620")
    g.ell(X + W - 7, Y + T // 2, 3, 3, lambda i, j, e: "#2a1c20" if e < 0.5 else "#8a7434")
    for j in range(6):
        for i in range(W):
            g.px(X + i, Y + T + j, sh("#3f7486" if noise(i // 7, 3, 9) > 0.3 else "#96683a", [0.08, -0.14, -0.2, -0.24, -0.3, -0.5][j]))
    g.tone(X + 2, Y + T + 6, W - 4, 4, -0.3)
    g.out(); save("desk", g)


def bucket(name, c, seat, top_h=5, w=6.4, d=4.6, H=5.2, water=None, seed=3, lab=None):
    g = piece(w, d, H)
    X, Y, W, T, F = g.X, g.Y, g.W, g.T, g.F
    cx = X + W / 2; rx = W / 2 - 1; ry = T / 2; cy = Y + ry
    for j in range(F):
        t = j / F; r = rx * (1 - 0.17 * t)
        for i in range(int(-r), int(r) + 1):
            u = i / r; yy = cy + j + ry * 0.92 * math.sqrt(max(0, 1 - u * u)) * (1 - 0.1 * t)
            k = 0.28 * math.exp(-((u + 0.45) / 0.22) ** 2) - 0.5 * max(0, u - 0.3) - 0.3 * max(0, -u - 0.72) - 0.06
            if j in (6, 7): k += 0.12
            if j == 8: k -= 0.18
            if j > F - 4: k -= 0.16
            for z in range(2): g.px(cx + i, yy - z, sh(c, q(k + (vnoise(i / 5.0, j / 8.0, seed) - 0.5) * 0.12)))
    if lab:
        for j in range(12, 27):
            for i in range(-15, 16):
                u = i / rx; yy = cy + j + ry * 0.92 * math.sqrt(1 - u * u)
                col = lab if (j + i // 3) % 7 > 1 else "#f0e8d4"; g.px(cx + i, yy, sh(col, q(-0.3 * max(0, u - 0.1) + (0.1 if j == 12 else 0))))
    if seat:
        g.ell(cx, cy, rx + 1, ry, lambda i, j, e: sh("#6d5a3a" if e > 0.9 else "#a88a54", q((vnoise(i / 8.0, j / 4.0, 5) - 0.5) * 0.4 + (0.1 if j < cy else -0.05))))
        g.ell(cx, cy - 2, rx - 4, ry - 4, lambda i, j, e: sh("#b04a34", q(0.16 * (1 - e) + (vnoise(i / 6.0, j / 4.0, 11) - 0.5) * 0.3 - (0.2 if e > 0.86 else 0) + (0.12 if (i + j) % 8 == 0 else 0))))
    else:
        g.ell(cx, cy, rx + 1, ry, lambda i, j, e: sh(c, 0.3 if j < cy else 0.12))
        g.ell(cx, cy + 1, rx - 1, ry - 2, lambda i, j, e: sh(c, q(-0.55 + 0.25 * (j - cy) / ry)))
        if water is not None:
            dy = (1 - water) * 13
            g.ell(cx, cy + 2 + dy * 0.5, rx - 2 - (1 - water) * 3, (ry - 3) * (1 - (1 - water) * 0.42), lambda i, j, e: sh("#5f9ab4", q(0.24 if (i * 2 + j * 3) % 23 < 3 and e < 0.6 else -0.1 + 0.2 * (1 - e))))
        # المقبض
        for a in range(0, 181, 3):
            t = math.radians(a); g.r(cx + math.cos(t) * (rx + 1) - 1, cy + 3 + math.sin(t) * 13, 2, 2, "#4a4a52")
    g.out(); save(name, g)


# ======================= المدفأة: برميل زيت =======================
def stove(name, fire, door):
    w, d, H = 9.5, 7, 10
    g = piece(w, d, H, (1, 21, 1, 1))
    X, Y, W, T, F = g.X, g.Y, g.W, g.T, g.F
    cx = X + W / 2; cy = Y + T / 2; rx = W / 2 - 1; ry = T / 2 - 2
    c = "#5a5458"
    # أنبوب الدخان يصعد خلفًا على الجدار
    for j in range(-21 * S + 6, 14):
        for i in range(-9, 10):
            u = i / 9.5; k = 0.34 * math.exp(-((u + 0.4) / 0.25) ** 2) - 0.45 * max(0, u - 0.1) - 0.1
            if (j + 400) % 46 < 3: k += 0.16
            if (j + 400) % 46 == 3: k -= 0.3
            g.px(cx + i, Y + 10 + j, sh("#6e6a70", q(k + (vnoise(i / 4.0, j / 9.0, 3) - 0.5) * 0.14)))
    rust(g, int(cx) - 10, 0, 21, Y + 14, 9, 0.5)
    # جسم البرميل
    bodyF = F - 12
    for j in range(bodyF):
        for i in range(int(-rx), int(rx) + 1):
            u = i / rx; yy = cy + j + ry * math.sqrt(max(0, 1 - u * u))
            k = 0.3 * math.exp(-((u + 0.5) / 0.2) ** 2) - 0.5 * max(0, u - 0.25) - 0.28 * max(0, -u - 0.75) - 0.04
            for rb in (16, 44):
                if j in (rb, rb + 1): k += 0.18
                if j in (rb + 2, rb + 3): k -= 0.2
            for z in range(2): g.px(cx + i, yy - z, sh(c, q(k + (vnoise(i / 6.0, j / 8.0, 3) - 0.5) * 0.12)))
    # أرجل من طوب
    for xx in (cx - 27, cx + 11):
        g.r(xx, Y + T + bodyF - 10, 17, 22, sh("#a24e34", -0.1)); g.r(xx, Y + T + bodyF - 10, 17, 1, sh("#a24e34", 0.1)); g.r(xx, Y + T + bodyF, 17, 2, "#5c3830")
        for j in range(20):
            for i in range(17):
                if noise(i, j, 7) > 0.8: g.px(xx + i, Y + T + bodyF - 9 + j, sh("#a24e34", -0.26))
    for j in range(bodyF):
        pass
    rust(g, X, Y + T // 2, W, F + 4, 17, 0.58)
    # إعادة رسم أسفل الجسم فوق الطوب
    for i in range(int(-rx), int(rx) + 1):
        u = i / rx; yy = cy + bodyF + ry * math.sqrt(max(0, 1 - u * u))
        for z in range(3): g.px(cx + i, yy - z, sh("#3a3034", q(0.1 - 0.4 * max(0, u))))
    # السطح: صفيحة ساخنة
    g.ell(cx, cy, rx + 1, ry + 1, lambda i, j, e: sh("#4c484e", q((0.2 if e > 0.88 and j < cy else 0) + (vnoise(i / 7.0, j / 4.0, 12) - 0.5) * 0.22)))
    g.ell(cx, cy, rx - 5, ry - 5, lambda i, j, e: sh("#3a363c", q(0.14 * (1 - e) + (vnoise(i / 5.0, j / 3.0, 15) - 0.5) * 0.24 - (0.2 if e > 0.9 else 0))))
    if fire > 1:
        g.ell(cx, cy, 13, 9, lambda i, j, e: sh("#8a2f1c", q(0.3 * (1 - e))), 190)
    # باب النار
    dx, dy, dw, dh = int(cx - 18), Y + T + 22, 36, 27
    g.r(dx - 2, dy - 2, dw + 4, dh + 4, "#2c262c"); g.r(dx - 2, dy - 2, dw + 4, 1, "#7a747c")
    if door:
        g.r(dx, dy, dw, dh, "#120a0e")
        fl = dy + dh - 9
        for i in range(dw):  # رماد وجمر
            a = 3 + int(3 * vnoise(i / 5.0, 1, 4)); g.r(dx + i, dy + dh - a, 1, a, sh("#8a8488", q((noise(i, 2, 3) - 0.5) * 0.5)))
        if fire:
            for z in range(3): plank(g, dx + 5 + z * 7, dy + dh - 10 - (z % 2) * 3, 15, 5, "#4a2c1c", 90 + z, knots=0)
            for i in range(dw):
                hh = (8 + 13 * vnoise(i / 4.0, fire, 6)) * min(1, 0.3 + math.sin((i + 0.5) / dw * math.pi)) * (0.55 if fire == 1 else 1)
                for j in range(int(hh)):
                    t = j / max(1, hh); g.px(dx + i, dy + dh - 4 - j, "#fff2b0" if t < 0.28 else "#ffc244" if t < 0.56 else "#f07c22" if t < 0.84 else "#c03c18")
        # الباب مفتوح إلى اليسار
        for j in range(dh + 2):
            for i in range(13): g.px(dx - 15 + i, dy + 2 + j + (12 - i) // 4, sh("#4a444a", q(0.1 - i * 0.02 + (0.2 if i == 0 else 0))))
    else:
        for j in range(dh):
            for i in range(dw):
                k = 0.06 + (vnoise(i / 7.0, j / 6.0, 8) - 0.5) * 0.2 + (0.2 if j == 0 or i == 0 else 0) - (0.26 if j == dh - 1 or i == dw - 1 else 0)
                g.px(dx + i, dy + j, sh("#524c52", q(k)))
        for s in range(4):  # فتحات التهوية يظهر منها الجمر
            g.r(dx + 6 + s * 7, dy + dh - 10, 4, 5, "#ffb03a" if fire > 1 else "#e0601e" if fire else "#120c10")
            if fire: g.r(dx + 6 + s * 7, dy + dh - 10, 4, 2, "#ffe08a" if fire > 1 else "#f08a30")
        g.r(dx + dw - 9, dy + 7, 6, 3, "#c0b8ac"); g.r(dx + dw - 9, dy + 9, 6, 1, "#5a5458"); g.r(dx - 3, dy + 4, 4, 5, "#7a747c"); g.r(dx - 3, dy + dh - 9, 4, 5, "#7a747c")
    g.out(); save(name, g)


def woodbox(n):
    w, d, H = 9, 6, 6
    g = piece(w, d, H)
    X, Y, W, T, F = g.X, g.Y, g.W, g.T, g.F
    boards_top(g, X, Y, W, T, "#8f6236", 400, 2, 0)
    g.r(X + 5, Y + 5, W - 10, T - 8, "#1a1012")
    for j in range(8): g.tone(X + 5, Y + 5 + j, W - 10, 1, -0.2)
    k = 0
    for row in range(3):
        for i in range(4):
            if k >= n: break
            x0 = X + 9 + i * 13 + (row % 2) * 4; y0 = Y + T - 14 - row * 9 - (i % 2)
            plank(g, x0, y0 - 9, 9, 15, "#7a5230", 410 + k, vert=True, knots=0, k0=-0.06)
            g.ell(x0 + 4.5, y0 + 6, 5, 4.4, lambda a, b, e: sh("#5a3820" if e > 0.74 else "#d8a866", q((0.1 if int(e * 5) % 2 else -0.1)))); k += 1
    for i, yy in enumerate((0, 1, 2)):
        plank(g, X, Y + T + yy * F / 3, W, F / 3 - 2, "#a06c3a", 430 + i, knots=2)
    g.r(X, Y + T + F // 3 - 2, W, 2, "#1a1012"); g.r(X, Y + T + 2 * F // 3 - 2, W, 2, "#1a1012")
    plank(g, X, Y + T - 3, 8, F + 3, "#8a5a30", 440, vert=True, knots=0); plank(g, X + W - 8, Y + T - 3, 8, F + 3, "#84552c", 441, vert=True, knots=0, k0=-0.08)
    for yy in (4, F // 2, F - 6): nail(g, X + 3, Y + T + yy); nail(g, X + W - 5, Y + T + yy)
    g.out(); save("wood%d" % n, g)


def pantry():
    w, d, H = 13, 5, 13
    g = piece(w, d, H)
    X, Y, W, T, F = g.X, g.Y, g.W, g.T, g.F
    boards_top(g, X, Y, W, T, PALE, 500, 2)
    y = Y + T; h = F // 2
    for lv in range(2):
        y0 = y + lv * h
        g.r(X + 2, y0, W - 4, h, "#1a1218")
        bk = 10  # جدار خلفي داكن ضيق
        plank(g, X + 12, y0 + 5, W - 24, bk, "#8a7868", 520 + lv, knots=0, k0=-0.55, bevel=0)
        fl = y0 + 5 + bk; fh = h - 5 - bk - 7
        plank(g, X + 2, fl, W - 4, fh // 2, PALE, 530 + lv * 3, knots=2, k0=-0.1); plank(g, X + 2, fl + fh // 2, W - 4, fh - fh // 2, PALE, 531 + lv * 3, knots=2, k0=-0.02)
        for j in range(7): g.tone(X + 2, fl + j, W - 4, 1, -0.4 * (1 - j / 7.0))
        for sx in (X + 1, X + W - 17):  # طوب إسمنتي مفرّغ
            for j in range(h - 7):
                for i in range(16):
                    k = (noise(i, j, 9 + lv) - 0.5) * 0.16 + (0.18 if j == 0 or i == 0 else 0) - (0.24 if i == 15 or j == h - 8 else 0)
                    g.px(sx + i, y0 + j, sh("#98948e", q(k)))
            for (a, b) in ((7, 15), (26, 15)):
                if a + b < h - 8: g.r(sx + 4, y0 + a, 8, b, "#3c3a3e"); g.r(sx + 4, y0 + a + b - 2, 8, 2, "#6c6a68"); g.r(sx + 4, y0 + a, 8, 3, "#221e26")
            g.tone(sx + (16 if sx < X + 20 else -4), y0 + 5, 4, h - 12, -0.28)
        plank(g, X, y0 + h - 7, W, 7, PALE, 540 + lv, knots=2, k0=0.06)
    plank(g, X, y, W, 5, PALE, 550, knots=1, k0=0.04); g.tone(X + 2, y + 5, W - 4, 3, -0.3)
    g.out(); save("pantry", g)


def water(name, lvl, wet):  # طاولة الماء: وعاء ماء بصنبور فوق حوض غسيل
    w, d, H = 13, 6, 7
    g = piece(w, d, H, (1, 12, 1, 1))
    X, Y, W, T, F = g.X, g.Y, g.W, g.T, g.F
    boards_top(g, X, Y, W, T, "#a5794a", 600, 3)
    y = Y + T
    g.r(X + 8, y, W - 16, F - 6, "#1a1218")
    plank(g, X + 8, y + 7, W - 16, 10, GREY, 602, knots=0, k0=-0.5, bevel=0)
    plank(g, X + 8, y + 17, W - 16, 11, "#a5794a", 604, k0=-0.12); plank(g, X + 8, y + 28, W - 16, F - 35, "#a5794a", 605, k0=-0.04)
    for j in range(6): g.tone(X + 8, y + 17 + j, W - 16, 1, -0.36 * (1 - j / 6.0))
    for xx in (X, X + W - 9): plank(g, xx, y, 9, F, "#8f6236", 610 + xx, vert=True, knots=1)
    plank(g, X, y, W, 7, "#a5794a", 620, knots=2, k0=0.04); g.tone(X + 9, y + 7, W - 18, 3, -0.34)
    plank(g, X + 9, y + F - 9, W - 18, 6, "#9a6c3c", 621, knots=1)
    # الخزّان الأزرق بصنبور
    jx, jy, jw, jh = X + 7, Y - 40, 34, 66
    for j in range(jh):
        for i in range(jw):
            if (i < 4 or i >= jw - 4) and (j < 4 - min(i, jw - 1 - i)): continue
            u = i / jw; k = 0.26 * math.exp(-((u - 0.2) / 0.1) ** 2) - 0.34 * max(0, u - 0.62) - 0.04
            if j < 10: k += 0.16
            if j == 10: k -= 0.24
            if j in (28, 48): k -= 0.2
            if j in (29, 49): k += 0.14
            full = j > jh - 6 - (jh - 20) * lvl
            g.px(jx + i, jy + j, sh("#3f8fc0" if full else "#8fc2dc", q(k)))
    g.r(jx + 6, jy + 2, 9, 4, "#f0ece0"); g.r(jx + 6, jy + 5, 9, 1, "#b0aca0"); g.r(jx + 19, jy + 1, 11, 3, "#2a6a94"); g.r(jx + 20, jy + 4, 2, 3, "#2a6a94"); g.r(jx + 27, jy + 4, 2, 3, "#2a6a94")
    g.r(jx + 29, jy + jh - 15, 9, 4, "#d8d2c4"); g.r(jx + 36, jy + jh - 12, 3, 6, "#d8d2c4"); g.r(jx + 31, jy + jh - 19, 4, 4, "#c8402c"); g.r(jx + 29, jy + jh - 11, 7, 1, "#8a8478")
    shadow(g, jx + 2, jy + jh, jw, 3, 90)
    # حوض الغسيل: مينا أبيض بحافة زرقاء
    bx, by = X + 64, Y + 24
    g.ell(bx, by + 5, 24, 15, lambda i, j, e: sh("#d8dce0", q(-0.3 if j > by + 12 else -0.1)))
    g.ell(bx, by, 25, 15, lambda i, j, e: sh("#2f5f96", 0.12 if j < by else -0.06))
    g.ell(bx, by, 23, 13, lambda i, j, e: sh("#eef0f0", q(-0.24 + 0.3 * (j - by + 13) / 26)))
    if wet: g.ell(bx, by + 2, 18, 9, lambda i, j, e: sh("#a8c0c4" if wet == 1 else "#8b9a90", q((0.3 if (i * 3 + j * 5) % 29 < 4 else 0) - 0.06 + 0.12 * (1 - e))))
    g.r(bx - 30, by - 1, 4, 3, "#e8ecee"); g.r(bx + 24, by - 1, 4, 3, "#c8ced2"); g.px(bx + 15, by + 12, "#3a3034"); g.px(bx + 16, by + 12, "#3a3034")
    g.out(); save(name, g)


def rail():
    w, d, H = 14, 5, 15
    g = piece(w, d, H)
    X, Y, W, T, F = g.X, g.Y, g.W, g.T, g.F
    y1 = Y + T + F
    # لوح سفلي للأحذية والحقيبة
    boards_top(g, X + 2, y1 - 30, W - 4, 24, "#9a6c3c", 700, 2)
    plank(g, X + 2, y1 - 7, W - 4, 5, "#9a6c3c", 704, knots=1)
    def pipe(x, yy, w2, h2, v):
        for j in range(h2):
            for i in range(w2):
                u = (i / w2) if v else (j / h2); k = 0.36 - abs(u - 0.3) * 1.3
                g.px(x + i, yy + j, sh("#8e8a90", q(k)))
    top = Y + 22
    for xx in (X + 3, X + W - 9):
        pipe(xx, top, 6, y1 - top - 2, True)
        g.r(xx - 2, top - 2, 10, 9, "#6a5a50"); g.r(xx - 2, top - 2, 10, 2, "#a09488"); g.r(xx - 3, y1 - 6, 12, 5, "#5c4c44"); g.r(xx - 3, y1 - 6, 12, 1, "#9a8e80")
    pipe(X + 5, top, W - 10, 6, False)
    rust(g, X, top - 3, W, y1 - top + 3, 71, 0.34)
    g.out(); save("rail", g)


def carseat(part):
    """مقعد سيارة قديم ظهره للجنوب. c المقعد، b المسند أمام الجالس"""
    w, d, H = 20, 8, 6.5
    g = piece(w, d, H, (1, 4, 1, 1))
    X, Y, W, T, F = g.X, g.Y, g.W, g.T, g.F
    c = "#7c3026"
    def pad(x, y, ww, hh, seed, k0, tufts):
        for j in range(hh):
            for i in range(ww):
                e = min(i, ww - 1 - i, j, hh - 1 - j); k = k0 + (-0.3 if e == 0 else 0.14 if e < 3 and (j < 3 or i < 3) else -0.12 if e < 3 else 0)
                k += (vnoise(i / 10.0, j / 6.0, seed) - 0.5) * 0.18
                if tufts and i % tufts < 2 and e > 2: k -= 0.22
                if tufts and i % tufts == 2 and e > 2: k += 0.14
                g.px(x + i, y + j, sh(c, q(k)))
    y1 = Y + T + F
    if part == "c":
        for k in (0, 1): pad(X + 4 + k * (W // 2 - 3), Y + F - 26, W // 2 - 5, T + 4, 40 + k, 0.05, 13)
        for k in (0, 1):
            x0 = X + (0 if not k else W - 9); pad(x0, Y + F - 31, 9, T + 20, 50 + k, -0.06, 0)
        # شقّ في الجلد خرج منه الإسفنج ورقعة شريط فضي
        for j in range(8):
            g.r(X + 38 - j % 3, Y + F - 4 + j, 9 - abs(j - 4), 1, "#d8b862")
        g.line(X + 36, Y + F - 5, X + 47, Y + F + 4, sh(c, -0.5)); g.r(X + 104, Y + F - 14, 20, 8, "#9aa0a8"); g.r(X + 104, Y + F - 14, 20, 2, "#c8ccd2"); g.r(X + 104, Y + F - 7, 20, 1, "#6a7078")
    # المسند من الخلف (جهة الجنوب)
    yb = y1 - F - 6
    for j in range(F + 4):
        for i in range(W):
            e = min(i, W - 1 - i); k = -0.1 + (0.24 if j < 3 else 0) + (0.1 if j < 9 else -0.08) + (vnoise(i / 11.0, j / 8.0, 61) - 0.5) * 0.16
            if e < 3 and j < 3 - e: continue
            if j in (9, 10): k -= 0.24
            if j > 11 and i % 22 < 1: k -= 0.16
            if i % (W // 2) < 2 and j > 2: k -= 0.24
            g.px(X + i, yb + j, sh("#6a2a22" if j < 10 else "#4a4650", q(k)))
    g.r(X + 2, y1 - 6, W - 4, 4, "#2a262e")
    for xx in (X + 8, X + W - 20): plank(g, xx, y1 - 6, 12, 6, "#8a5a30", xx, knots=0)
    g.out(); save("seat_" + part, g)


def spool():
    w, d, H = 10, 7, 7
    g = piece(w, d, H)
    X, Y, W, T, F = g.X, g.Y, g.W, g.T, g.F
    cx = X + W / 2; rx = W / 2; ry = T / 2
    def disc(cy, rx, ry, th, seed, k0):
        for z in range(th, -1, -1):
            for i in range(int(-rx), int(rx) + 1):
                u = i / rx; yy = cy + z + ry * math.sqrt(max(0, 1 - u * u)); k = k0 - 0.1 - 0.34 * max(0, u - 0.2) + (0.2 if z == 0 else 0) - (0.2 if z == th else 0)
                g.px(cx + i, yy, sh("#b0844e", q(k))); g.px(cx + i, yy - 1, sh("#b0844e", q(k)))
        def f(i, j, e):
            b = int((i - X) // 11); k = k0 + (noise(b, 1, seed) - 0.5) * 0.2 + (vnoise((i - X) / 1.2, j / 15.0, seed) - 0.5) * 0.3
            if (i - X) % 11 == 0: k -= 0.4
            if (i - X) % 11 == 1: k += 0.1
            return sh("#c0925a", q(k + (0.1 if e > 0.9 and j < cy else 0)))
        g.ell(cx, cy, rx, ry, f)
    disc(Y + T / 2 + F - 7, rx - 5, ry - 5, 6, 5, -0.22)
    for j in range(F - 14):  # القلب
        for i in range(-20, 21):
            u = i / 20.0; yy = Y + T / 2 + 8 + j + 12 * math.sqrt(1 - u * u); k = -0.08 - 0.4 * max(0, u - 0.1) - 0.2 * max(0, -u - 0.6) - (0.3 if (i + 20) % 10 == 0 else 0) - 0.34 * max(0, 1 - j / 14.0)
            g.px(cx + i, yy, sh("#a0743f", q(k))); g.px(cx + i, yy - 1, sh("#a0743f", q(k)))
    disc(Y + T / 2, rx, ry, 6, 8, 0.06)
    g.ell(cx, Y + T / 2, 5, 3.6, "#2a1a14"); g.ell(cx, Y + T / 2 + 1, 4, 2.4, "#120a0c")
    for a in range(0, 360, 60):
        nail(g, int(cx + math.cos(math.radians(a)) * rx * 0.55), int(Y + T / 2 + math.sin(math.radians(a)) * ry * 0.55))
    for j in range(0, 9): pass
    g.out(); save("spool", g)


def rug(name, fold):
    w, d = 30, 18
    g = C(w * S + 8, d * S + 8, w * S // 2 + 4, d * S + 4)
    W, H = w * S, d * S
    def col(i, j):
        e = min(i, W - 1 - i, j, H - 1 - j)
        k = (vnoise(i / 22.0, j / 16.0, 12) - 0.5) * 0.22 + (-0.07 if j % 3 == 0 else 0.03)
        if e < 9: c = "#2c4a5c"
        elif e < 12: c = "#d4a848"
        else:
            u, v = (i - W / 2) / 24.0, (j - H / 2) / 24.0; a = abs((u + 50) % 2 - 1) + abs((v + 50) % 2 - 1)
            c = "#a03c2c" if a > 1.24 else "#d8a050" if a > 1.0 else "#35617a" if a > 0.5 else "#e0c890"
        # بهتان الوسط ومواضع مهترئة
        wr = vnoise(i / 18.0, j / 12.0, 91)
        if wr > 0.72: k += 0.2
        if wr > 0.8 and (i + j) % 3: c = "#a88c64"
        if e == 0: k -= 0.3
        return sh(c, q(k))
    cut = 128 if fold else W  # المطويّة: نصفها الأيمن ملفوف على نفسه
    for j in range(H):
        for i in range(cut): g.px(4 + i, 4 + j, col(i, j))
    for j in range(3, H - 3, 5):  # شراشيب الطرفين
        g.r(0, 4 + j, 4, 2, "#d8c8a0")
        if not fold: g.r(4 + W, 4 + j, 4, 2, "#c8b88c")
    if fold:  # الأسطوانة: ظهر السجادة
        for j in range(-2, H + 1):
            for i in range(30):
                u = i / 30.0; k = 0.34 * math.exp(-((u - 0.3) / 0.2) ** 2) - 0.46 * max(0, u - 0.5) - 0.06 + (-0.1 if (i // 2 + j) % 4 == 0 else 0) + (0.14 if j == -2 else 0) - (0.3 if j == H else 0) - (0.3 if i in (0, 29) else 0)
                g.px(4 + cut - 4 + i, 4 + j, sh("#a8875c", q(k)))
        g.ell(4 + cut + 11, 4 + H - 3, 13, 5, lambda i, j, e: sh("#2c4a5c" if int(e * 5) % 2 else "#a8875c", q(-0.1 - 0.2 * e)))
        for j in range(4, H, 16): g.r(4 + cut + 25, 4 + j, 3, 6, "#22344a", 90)
    save(name, g)


def floorhole(op):  # لوح الأرض المخلخل وما تحته
    g = C(10 * S + 4, 5 * S + 14, 5 * S + 2, 5 * S + 2)
    x, y, w, h = 2, 2, 80, 40
    if op:
        g.r(x, y, w, h, "#140c10")
        for j in range(h):
            for i in range(w):
                k = -0.2 + (vnoise(i / 6.0, j / 5.0, 3) - 0.5) * 0.4 - (0.3 if j < 10 else 0) + 0.1 * j / h
                g.px(x + i, y + j, sh("#5a4434", q(k)))
        g.r(x, y, w, 8, "#1c1116"); g.r(x, y, 4, h, "#24161a"); g.r(x, y + h - 2, w, 2, "#a8743e"); g.r(x + w - 2, y, 2, h, "#8a5e34")
        plank(g, x + 2, y + h - 1, w - 4, 10, "#8a5e3a", 810, knots=2)
    else:
        for k in range(2): plank(g, x, y + k * 20, w, 19, "#8a5e3a", 800 + k, knots=2)
        g.box(x, y, w, h, "#24161a"); g.r(x, y + 19, w, 1, "#24161a")
        g.r(x + w - 15, y + 24, 9, 4, "#1a1014"); g.r(x + w - 15, y + 28, 9, 1, "#b88a58")
    save("hole1" if op else "hole0", g)


def bench(back=0):  # طاولة التصليح: لوح سميك على صندوقين مفتوحين من الجهتين
    w, d, H = 20, 6, 7
    g = piece(w, d, H)
    X, Y, W, T, F = g.X, g.Y, g.W, g.T, g.F
    boards_top(g, X, Y, W, T, "#a87440", 900, 3)
    R = random.Random(5)
    for _ in range(18):  # خدوش منشار وبقع طلاء
        x, y = X + R.randint(6, W - 20), Y + R.randint(4, T - 6); g.line(x, y, x + R.randint(3, 9), y + R.randint(-2, 2), sh("#a87440", -0.34))
    for (x, y, c) in ((40, 12, "#3f7486"), (96, 30, "#b8432e"), (120, 14, "#d8a834"), (70, 36, "#e8e0cc")): g.ell(X + x, Y + y, 4, 2.6, c); g.px(X + x + 5, Y + y + 2, c)
    y = Y + T
    g.r(X + 50, y, W - 100, F - 3, "#191118"); plank(g, X + 50, y + F - 10, W - 100, 6, "#8a5a30", 909)
    if back:  # ظهر الصندوقين ولوح الظهر: كل شيء مغلق من هذه الجهة
        for (bx, c, s) in ((X + 2, "#a4683a", 920), (X + W - 54, "#b87c40", 940)):
            for i in range(3): plank(g, bx, y + 7 + i * 16, 52, 15, c, s + i, knots=1, k0=0.05); g.r(bx, y + 22 + i * 16, 52, 1, "#2a1a14")
            g.r(bx, y + 6, 4, F - 6, sh(c, -0.25)); g.r(bx + 48, y + 6, 4, F - 6, sh(c, -0.25))
            for yy in (y + 13, y + 29, y + 45): g.r(bx + 1, yy, 2, 2, "#3a3238"); g.r(bx + 49, yy, 2, 2, "#3a3238")
    else: crate_front(g, X + 2, y + 6, 52, F - 6, 920, c="#a4683a"); crate_front(g, X + W - 54, y + 6, 52, F - 6, 940, c="#b87c40")
    plank(g, X, y, W, 8, "#b07c44", 950, knots=3, k0=0.03); g.tone(X + 2, y + 8, W - 4, 3, -0.3)
    # ملزمة صغيرة على الطرف
    vx = X + (10 if back else W - 26)
    g.r(vx, Y + T - 16, 16, 12, "#4c5a68"); g.r(vx, Y + T - 16, 16, 2, "#8a9aa8"); g.r(vx + 2, Y + T - 22, 5, 8, "#5c6c7a"); g.r(vx + 10, Y + T - 22, 5, 8, "#5c6c7a"); g.r(vx + 2, Y + T - 22, 5, 1, "#a8b8c4"); g.r(vx + 10, Y + T - 22, 5, 1, "#a8b8c4"); g.r(vx + 6, Y + T - 4, 4, 12, "#8a929a"); g.r(vx + 2, Y + T + 6, 12, 3, "#b0b8c0")
    g.out(); save("bench_b" if back else "bench", g)


def bin_(n):  # سلة القمامة: صفيحة زيتون
    bucket_w = 5.4
    g = piece(bucket_w, 4, 6)
    X, Y, W, T, F = g.X, g.Y, g.W, g.T, g.F
    for j in range(F):
        for i in range(W):
            u = i / W; k = 0.22 * math.exp(-((u - 0.2) / 0.1) ** 2) - 0.34 * max(0, u - 0.6); c = "#4a7a3c" if 10 < j < F - 10 else "#c8a84c"
            if 16 < j < F - 16 and 8 < i < W - 8: c = "#e0d2a0"
            g.px(X + i, Y + T + j, sh(c, q(k - (0.2 if j > F - 3 else 0))))
    for (a, b) in ((-4, 0), (4, 1), (0, 5)): g.ell(X + W / 2 + a, Y + T + F / 2 - 1 + b, 4, 3, "#55702c"); g.px(X + W / 2 + a - 1, Y + T + F / 2 - 2 + b, "#a8c05c")
    g.r(X, Y, W, T, "#1a1218"); g.box(X, Y, W, T, "#c8b060"); g.box(X + 1, Y + 1, W - 2, T - 2, "#7a6a30")
    rust(g, X, Y + T, W, F, 77, 0.34)
    R = random.Random(8)
    for i in range(n * 3):
        x, y = X + R.randint(9, W - 9), Y + T - 7 - R.randint(0, 14)
        g.ell(x, y, 5, 4, lambda a, b, e, z=i: sh(["#e4dcc8", "#b8763c", "#9ab0bc"][z % 3], q(0.16 - 0.4 * e + (0.2 if (a + b) % 5 == 0 else 0))))
    g.out(); save("bin%d" % n, g)


def curtain(op):  # ستارة خيش على حبل أمام النافذة
    w, h = 23, 20
    g = C(w * S, h * S, w * S // 2, h * S - 6)
    W = w * S
    g.line(0, 5, W - 1, 5, "#c8b078", t=2); g.line(0, 7, W - 1, 7, "#6a5630")
    R = [(4, W // 2 - 2), (W // 2 + 2, W - 4)] if not op else [(4, 30), (W - 30, W - 4)]
    for s, (a, b) in enumerate(R):
        ln = h * S - 12
        for j in range(ln):
            for i in range(a, b):
                f = (11 if not op else 6.5); u = math.sin((i - a) / f * 2 * math.pi + 0.6 * math.sin(j / 26.0)); k = u * 0.17 - 0.02 + (vnoise(i / 1.3, j / 1.3, 5) - 0.5) * 0.16 - (0.14 if j > ln - 5 else 0) + (0.1 if j < 3 else 0) - 0.16 * max(0, 1 - j / 10.0)
                wv = int(1.6 * math.sin(i / f * 2 * math.pi))
                if j > ln - 3 + wv: continue
                g.px(i, 5 + j, sh("#b0905c", q(k)))
        if not op:  # كتابة كيس القمح الباهتة ورقعة
            m = (a + b) // 2
            if s == 0:
                for j in range(26):
                    for i in range(-16, 17):
                        if 0.62 < (i / 16.0) ** 2 + ((j - 13) / 13.0) ** 2 < 0.94 or (abs(i) < 9 and j in (8, 9, 13, 14, 18, 19) and noise(i // 2, j // 5, 4) > 0.25): g.px(m + i, 44 + j, "#7a3a2c", 150)
            else:
                cloth(g, m - 12, 60, 22, 20, "#5f7f8c", 5, 0.5)
                for i in range(0, 22, 4): g.r(m - 12 + i, 58, 1, 3, "#e8dcc0"); g.r(m - 12 + i, 79, 1, 3, "#e8dcc0")
        else: g.r(a - 1, 62, b - a + 2, 4, "#8a4a34"); g.r(a - 1, 62, b - a + 2, 1, "#c8785c")
        for i in range(a, b, 9): g.r(i, 2, 3, 5, "#8a8890"); g.px(i, 2, "#d0ced4")
    g.out(); save("curt%d" % op, g)


# ======================= أوراق مكتوبة ملصوقة بشريط لاصق =======================
def tape(g, x, y, w, h, diag=0):  # شريط بني شفاف بطرفين مسنّنين. diag يميله على الزاوية
    for j in range(h):
        for i in range(w):
            if (i == 0 or i == w - 1) and j % 2: continue
            X, Y = (x + i, y + j) if not diag else (x + i, y + j + (i * diag) // 2)
            if 0 <= X < g.w and 0 <= Y < g.h:
                o = g.p[X, Y]; c = ramp("#d8c484")[6 if j == 0 else 4 if j < h - 1 else 3]
                g.p[X, Y] = (tuple((o[k] + c[k] * 3) // 4 for k in range(3)) if o[3] > 200 else c) + (255,)


def scrawl(g, x, y, w, c, seed, heavy=0):  # سطر بخط اليد: كلمات متصلة تعلو وتهبط بكسلًا، من اليمين إلى اليسار
    R = random.Random(seed); i = x + w - 1
    while i > x + 2:
        n = min(i - x, R.randint(3, 8))
        for k in range(n):
            up = R.random(); g.px(i - k, y, c)
            if up < 0.24: g.px(i - k, y - 1, c)
            if up < 0.08: g.px(i - k, y - 2, c)
            if up > 0.9: g.px(i - k, y + 2, c)
            if heavy: g.px(i - k, y + 1, c)
        i -= n + R.randint(1, 3)


def sheet(w, h, c, seed, tear=0, fold=1):
    """ورقة: حافة مضيئة، وطيّة، وتجاعيد بدرجات السلّم"""
    g = C(w + 6, h + 7, (w + 6) // 2, h + 7); rm = ramp(c) + [lit(hexc(c), 0.93)]; R = random.Random(seed); X, Y = 3, 3
    low = [R.randint(0, 2) if tear else 0 for _ in range(w)]
    for j in range(h):
        for i in range(w):
            if j >= h - low[i // 2 * 2 if i // 2 * 2 < w else i]: continue
            n = nz(i * 0.11, j * 0.13, seed); k = 5 if n > 0.78 else 8 if n < 0.12 else 4
            if j == 0 or i == 0: k = 6
            if i == w - 1 or j == h - 1 - low[i // 2 * 2 if i // 2 * 2 < w else i]: k = 2
            if fold and j == h // 2: k = 3
            if fold and j == h // 2 + 1: k = 6
            g.px(X + i, Y + j, rm[k])
    for (i, j) in ((w - 1, h - 1), (w - 2, h - 1), (w - 1, h - 2)):  # زاوية ملتفّة
        if not tear: g.px(X + i, Y + j, rm[7])
    g.X, g.Y = X, Y
    return g


def under(g):  # ظل الورقة على الخشب
    o = C(g.w, g.h, g.ax, g.ay)
    for y in range(g.h):
        for x in range(g.w):
            if g.p[x, y][3] > 200: o.px(x + 1, y + 2, "#1c1018", 120) if x + 1 < g.w and y + 2 < g.h else None
    o.im.alpha_composite(g.im); return o


def papers():
    INK, RED, BLU = "#3a3a58", "#a8342a", "#2c4c8c"
    g = sheet(34, 46, "#efe4c4", 3)  # قائمة النواقص
    scrawl(g, 14, 8, 20, INK, 1, 1)
    for k in range(6): g.box(31, 13 + k * 6, 3, 3, INK); scrawl(g, 9 + (k * 5) % 9, 15 + k * 6, 20 - (k * 5) % 9, INK, 20 + k)
    g.line(12, 21, 29, 20, RED); g.line(10, 33, 29, 32, RED)
    tape(g, 12, 0, 15, 6); save("pap_list", under(g))
    g = sheet(36, 30, "#ecd070", 5, fold=0)  # ملاحظة السقف
    scrawl(g, 8, 9, 28, "#5c3f18", 2, 1); scrawl(g, 11, 15, 25, "#5c3f18", 3); scrawl(g, 9, 21, 27, "#5c3f18", 4); scrawl(g, 20, 27, 16, "#5c3f18", 5)
    tape(g, 0, 3, 11, 4, -1); tape(g, 31, 0, 11, 4, 1); save("pap_roof", under(g))
    g = sheet(36, 40, "#dfe6e2", 7)  # رسم بياني
    scrawl(g, 12, 7, 24, BLU, 6, 1)
    for k in range(4): g.r(9, 13 + k * 6, 27, 1, "#b4c4c8")
    g.r(8, 11, 1, 23, INK); g.r(8, 34, 29, 1, INK); pts = [(9, 31), (14, 30), (18, 27), (23, 26), (27, 18), (31, 13), (35, 12)]
    for a, b in zip(pts, pts[1:]): g.line(a[0], a[1], b[0], b[1], RED, t=2)
    scrawl(g, 16, 39, 19, INK, 9); tape(g, 13, 0, 15, 6); save("pap_graph", under(g))
    g = sheet(28, 30, "#eab69c", 9, tear=1, fold=0)  # الوجه
    g.ell(17, 15, 8, 8, lambda i, j, e: "#6e3a30" if e > 0.72 else None)
    for (i, j) in ((14, 13), (19, 13), (14, 14), (19, 14)): g.px(i, j, "#6e3a30")
    g.r(14, 18, 7, 1, "#6e3a30"); scrawl(g, 9, 28, 17, "#6e3a30", 11); tape(g, 10, 1, 13, 5); save("pap_face", under(g))
    g = sheet(74, 56, "#2c3c6c", 8)  # السماء: حبر أبيض على ورق أزرق
    R = random.Random(12)
    for _ in range(60): g.px(R.randint(6, 73), R.randint(6, 55), R.choice(["#8a9ac8", "#c8d4f0", "#6a7ab0"]))
    for P in ([(12, 16), (20, 13), (27, 17), (35, 20), (36, 29), (46, 30), (48, 21)], [(52, 42), (58, 36), (64, 40), (62, 48), (54, 49)], [(12, 42), (20, 38), (26, 46), (34, 43), (40, 48)]):
        for a, b in zip(P, P[1:]): g.line(a[0], a[1], b[0], b[1], "#7a92d0")
        for a in P: g.r(a[0] - 1, a[1], 3, 1, "#fff4c0"); g.r(a[0], a[1] - 1, 1, 3, "#fff4c0")
    g.ell(62, 15, 6, 6, lambda i, j, e: "#f2e6b0" if (i - 65) ** 2 + (j - 13) ** 2 > 22 else None)
    scrawl(g, 14, 25, 18, "#e8ecf8", 13); scrawl(g, 50, 55, 20, "#e8ecf8", 14); scrawl(g, 12, 54, 20, "#e8ecf8", 15); scrawl(g, 44, 9, 12, "#e8ecf8", 16)
    tape(g, 1, 4, 13, 5, -1); tape(g, 66, 0, 13, 5, 1); tape(g, 1, 52, 13, 5); tape(g, 66, 52, 13, 5); save("pap_sky", under(g))
    g = sheet(46, 54, "#cdc3a4", 15, tear=1)  # قصاصة جريدة عليها خط أحمر وحاشية
    g.r(7, 7, 38, 4, "#3e3a36"); g.r(7, 13, 38, 1, "#3e3a36")
    for c in range(2):
        for k in range(11):
            if c == 1 and k < 5: continue
            for i in range(17):
                if txH(i // 2, k, 31 + c) > 0.2: g.px(7 + c * 21 + i, 17 + k * 3, "#7c7464")
    g.r(28, 16, 17, 13, "#8c8474"); g.r(28, 24, 17, 5, "#5c564c"); g.r(32, 19, 5, 6, "#48433c"); g.r(39, 21, 4, 4, "#48433c")
    for k in (2, 3): g.r(7, 19 + k * 3, 17, 1, RED)
    scrawl(g, 9, 53, 30, RED, 17); tape(g, 18, 0, 16, 6); save("pap_news", under(g))
    g = sheet(50, 34, "#b98a54", 21, tear=1, fold=0)  # كرتون يسدّ الشق كُتبت عليه مواعيد الضوء
    for j in range(5, 34, 5): g.r(5, j + 2, 46, 1, sh("#b98a54", Lv(3)))
    scrawl(g, 14, 10, 36, "#3a2418", 18, 1); scrawl(g, 10, 19, 40, "#3a2418", 19, 1); scrawl(g, 22, 28, 28, "#3a2418", 20, 1)
    tape(g, 0, 2, 13, 6, -1); tape(g, 44, 0, 13, 6, 1); tape(g, 2, 32, 12, 5); tape(g, 42, 32, 12, 5); save("pap_card", under(g))


def big(w, h, c, seed, tear=0, fold=1):  # الورقة من قرب
    g = sheet(w, h, c, seed, tear, fold); rm = ramp(c); rm = rm[:3] + [lit(hexc(c), 0.9)] + rm[4:]
    for j in range(h):
        for i in range(w):
            if g.p[g.X + i, g.Y + j][3] > 200 and 1 < i < w - 2 and 1 < j < h - 2:
                n = txH(i, j, seed); m = nz(i * 0.03, j * 0.035, seed + 2)
                if n > 0.985: g.px(g.X + i, g.Y + j, rm[3])
                elif m > 0.84 and (i + j) % 2: g.px(g.X + i, g.Y + j, lit(hexc(c), 0.95))
                elif fold and abs(i - w // 2) < 1: g.px(g.X + i, g.Y + j, rm[3])
                elif fold and i == w // 2 + 1: g.px(g.X + i, g.Y + j, rm[6])
    return g


def zooms():
    INK, RED, BLU = "#3a3a58", "#a8342a", "#2c4c8c"; R = random.Random(5)
    g = C(260, 230, 0, 0); x = 0
    while x < 260:  # الجدار خلفها بالمقياس نفسه
        w = R.randint(46, 70); t = Wood(230, w - 1, R, 0, 1)
        c = hexc(R.choice(["#8f7a62", "#9a8468", "#86705a", "#a0825c"]))
        for i in range(w):
            for j in range(230):
                if x + i < 260: g.p[x + i, j] = lit(c, 0.42 if i == w - 1 else t.f(j, i) * 0.86, t.hu) + (255,)
        x += w
    save("z_wall", g, "papers")
    def done(k, g): save("z_" + k, under(g), "papers")
    g = big(122, 176, "#efe4c4", 3)
    for j in range(40, 172, 14): g.r(8, j, 112, 1, "#c4c8c0")
    tape(g, 40, 0, 46, 15); done("list", g)
    g = big(128, 104, "#ecd070", 5, fold=0); tape(g, 2, 8, 30, 11, -1); tape(g, 100, 0, 30, 11, 1); done("roof", g)
    g = big(150, 184, "#dfe6e2", 7)
    for k in range(5): g.r(20, 52 + k * 22, 122, 1, "#b4c4c8")
    g.r(18, 44, 2, 112, INK); g.r(18, 154, 126, 2, INK); pts = [(20, 148), (38, 146), (56, 136), (74, 133), (90, 106), (106, 84), (122, 66), (138, 60)]
    for a, b in zip(pts, pts[1:]): g.line(a[0], a[1], b[0], b[1], RED, t=2)
    for a in pts[1:]: g.r(a[0] - 1, a[1] - 1, 4, 4, RED)
    for k in range(8): g.r(36 + k * 15, 156, 1, 4, INK)
    tape(g, 54, 0, 46, 14); done("graph", g)
    g = big(124, 150, "#eab69c", 9, tear=1, fold=0)
    for (rx, k) in ((40, 0),): g.ell(65, 70, 42, 42, lambda i, j, e: "#6e3a30" if e > 0.86 + 0.03 * math.sin(i / 5.0) else None)
    for x in (50, 78): g.ell(x, 60, 4, 5, "#6e3a30")
    g.line(48, 88, 84, 87, "#6e3a30", t=3); tape(g, 38, 0, 46, 14); done("face", g)
    g = big(212, 164, "#2c3c6c", 8)
    for _ in range(220): g.px(R.randint(6, 208), R.randint(6, 160), R.choice(["#8a9ac8", "#c8d4f0", "#6a7ab0"]))
    for P in ([(22, 34), (44, 26), (62, 36), (82, 44), (86, 62), (114, 66), (120, 44)], [(146, 118), (162, 100), (180, 108), (176, 130), (152, 134)], [(20, 118), (42, 104), (56, 126), (78, 116), (96, 132)]):
        for a, b in zip(P, P[1:]): g.line(a[0], a[1], b[0], b[1], "#7a92d0")
        for a in P: g.r(a[0] - 3, a[1], 7, 1, "#fff4c0"); g.r(a[0], a[1] - 3, 1, 7, "#fff4c0"); g.r(a[0] - 1, a[1] - 1, 3, 3, "#ffffff")
    g.ell(182, 52, 15, 15, lambda i, j, e: "#f2e6b0" if (i - 189) ** 2 + (j - 47) ** 2 > 150 else None)
    tape(g, 2, 14, 34, 12, -1); tape(g, 182, 0, 34, 12, 1); tape(g, 0, 154, 32, 12); tape(g, 184, 154, 32, 12); done("sky", g)
    g = big(150, 194, "#cdc3a4", 15, tear=1); g.r(10, 32, 138, 2, "#3e3a36")
    for c in range(2):
        for k in range(17):
            if c == 1 and k < 9: continue
            for i in range(64):
                if txH(i // 4, k, 31 + c) > 0.18 and not (k % 6 == 5 and i < 26): g.r(12 + c * 70 + i, 40 + k * 6, 1, 2, "#7c7464")
    for j in range(50):
        for i in range(64):
            v = nz(i * 0.09, j * 0.12, 77) + j * 0.006; s = txH(i // 2, j // 2, 9) > 0.97 and j < 34
            g.px(82 + i, 40 + j, "#e8e0c8" if s or 0 <= i - 2 * (j - 4) < 3 and j < 26 else "#3c3832" if j > 38 - 6 * math.sin(i / 9.0) else "#6c6458" if v > 0.55 else "#58524a")
    for k in (3, 4): g.r(12, 47 + k * 6, 64, 1, RED)
    tape(g, 52, 0, 46, 13); done("news", g)
    g = big(190, 112, "#b98a54", 21, tear=1, fold=0)
    for j in range(10, 110, 9): g.r(4, j, 188, 1, sh("#b98a54", Lv(3)))
    tape(g, 2, 10, 34, 13, -1); tape(g, 160, 0, 34, 13, 1); tape(g, 2, 104, 32, 12); tape(g, 160, 104, 32, 12); done("card", g)


def facade(P):
    """الستارة الجنوبية مغلقة كما تُرى من الشارع: الزجاج كله قماش وردي، والإطار ولمعة الزجاج كما هما"""
    D = os.path.join(ROOT, "buildings", "scrap_hut"); src = Image.open(os.path.join(D, "outside.png")).convert("RGBA").crop((125, 177, 155, 202)); s = src.load()
    old = [(140, 110, 115), (165, 126, 131)]; full = src.copy(); f = full.load(); cut = Image.new("RGBA", (30, 25)); c = cut.load()
    for y in range(25):
        row = [s[x, y][:3] for x in range(7)]; pk = sorted({q for q in row if 24 < q[0] - q[1] and 20 < q[0] - q[2] and row.count(q) > 1}, key=sum)[:2] or old; old = pk = (pk * 2)[:2]
        for x in range(30):
            r, g, b, _ = s[x, y]; frame = r + g + b < 245 and r > b + 8 and r - g < 34
            if frame or b < r - 4: continue  # الإطار والستارة المربوطة تبقى
            k = pk[x % 2]; k = tuple((v * 3 + 226) // 4 for v in k) if r + g + b > 330 else k
            f[x, y] = c[x, y] = k + (255,)
    o = Image.new("RGBA", (30, 50)); o.paste(cut, (0, 0)); o.paste(full, (0, 25)); o.save(os.path.join(D, "curtains.png"), optimize=True)
    fn, F = P["fn"], "buildings/scrap_hut/curtains.png"
    if F not in P["files"]: P["files"].append(F)
    i, v = P["files"].index(F), {"__glv": 3}
    fn["exMeta"]["hut|"]["v"]["glz"][0]["u"] = [0, 7, 6, 7]
    fn["exShut"]["hut||0"] = [i, 0, 0, 30, 25, 149, 193, 248, 244, v]; fn["exShut"]["hut|w|0"] = "hut||0"
    fn["exFaceShut"]["hut|0|7||6"] = [i, 0, 0, 30, 25, 125, 17, 200, 58, v]; fn["exFaceShut"]["hut|0|7|w|6"] = "hut|0|7||6"
    fn["gzMatte"]["hut||0s"] = [i, 0, 25, 30, 25, 0, 0, 30, 25, {"__glv": 3, "op": 1}]; fn["gzMatte"]["hut|w|0s"] = "hut||0s"


# ======================= المناظر الجانبية: السطح من فوق والجنب خشب سادة =======================
def side_rail():  # العمود من طرفه: قائمان خلف بعضهما، والثياب بينهما ترسمها اللعبة
    w, d, H = 5, 14, 15
    g = piece(w, d, H, (2, 1, 2, 1)); X, Y, W, T, F = g.X, g.Y, g.W, g.T, g.F; y1 = Y + T + F; fl = Y + F
    for i in range(3):  # لوح الأحذية يمتد مع العمود
        plank(g, X + 1 + i * 13, fl + 2, 12, T - 5, "#9a6c3c", 700 + i, vert=True, knots=2)
    plank(g, X + 1, y1 - 5, W - 2, 5, "#9a6c3c", 706, knots=0)
    def post(yb):
        for j in range(F - 2):
            for i in range(6): g.px(X + W // 2 - 3 + i, yb - F + 2 + j, ramp("#8e8a90")[[2, 5, 6, 4, 3, 1][i]])
        g.r(X + W // 2 - 8, yb - 4, 16, 4, "#5c4c44"); g.r(X + W // 2 - 8, yb - 4, 16, 1, "#9a8e80")
    post(fl + 6); save_part = g
    for j in range(T): # العمود الأفقي يذهب بعيدًا عن الناظر
        for i in range(5): g.px(X + W // 2 - 3 + i, Y + 8 + j, ramp("#8e8a90")[[2, 5, 6, 4, 2][i]])
    rust(g, X, Y, W, y1 - Y, 71, 0.3); g.out(); save("rail_s", g)
    g = C(20, F + 2, 10, F + 2)  # القائم القريب أمام الثياب
    for j in range(F - 2):
        for i in range(6): g.px(7 + i, 2 + j, ramp("#8e8a90")[[2, 5, 6, 4, 3, 1][i]])
    g.r(4, 0, 12, 7, "#6a5a50"); g.r(4, 0, 12, 2, "#a09488"); g.r(2, F - 4, 16, 5, "#5c4c44"); g.r(2, F - 4, 16, 1, "#9a8e80"); rust(g, 0, 0, 20, F, 73, 0.34); g.out(); save("rail_p", g)


def side_top(g, c, seed, n, d, k0=0.1):  # سطح ألواحه تجري مع طوله، من الشمال إلى الجنوب
    X, Y, W, T = g.X, g.Y, g.W, g.T; w = W / n
    for i in range(n):
        plank(g, X + i * w, Y, w - (1 if i < n - 1 else 0), T, c, seed + i, vert=True, knots=2, k0=k0)
        if i < n - 1: g.r(X + (i + 1) * w - 1, Y, 1, T, "#2a1810")


def side_wood(n):
    w, d, H = 6, 9, 6
    g = piece(w, d, H); X, Y, W, T, F = g.X, g.Y, g.W, g.T, g.F
    side_top(g, "#8f6236", 400, 2, d, 0); g.r(X + 5, Y + 5, W - 10, T - 9, "#1a1012")
    for j in range(8): g.r(X + 5, Y + 5 + j, W - 10, 1, ramp("#5a3a22")[0 if j < 4 else 1])
    for k in range(min(n, 8)):  # الحطب ممدود من الشرق إلى الغرب فيُرى لحاؤه ومقطعه الغربي
        row, c = k // 5, k % 5; x0, y0 = X + 7 + (k * 3) % 4, Y + T - 15 - c * 11 - row * 6
        if y0 < Y + 5: continue
        plank(g, x0 + 4, y0, W - 20 - (k * 5) % 4, 9, "#7a5230", 410 + k, knots=0, k0=0.0)
        g.ell(x0 + 4, y0 + 4.5, 3.6, 4.6, lambda a, b, e: sh("#5a3820", Lv(3)) if e > 0.74 else sh("#d8a866", Lv(5 if int(e * 5) % 2 else 3)))
    plank(g, X, Y + T - 4, W, 4, "#a06c3a", 428, knots=0, k0=0.1)
    for i in range(3): plank(g, X, Y + T + i * F / 3, W, F / 3 - 2, "#a06c3a", 430 + i, knots=2)
    for yy in (F // 3 - 2, 2 * F // 3 - 2, F - 2): g.r(X, Y + T + yy, W, 2, "#1a1012")
    plank(g, X, Y + T - 3, 7, F + 3, "#8a5a30", 440, vert=True, knots=0); plank(g, X + W - 7, Y + T - 3, 7, F + 3, "#84552c", 441, vert=True, knots=0, k0=-0.08)
    for yy in (4, F // 2, F - 6): nail(g, X + 2, Y + T + yy); nail(g, X + W - 4, Y + T + yy)
    g.out(); save("wood%d_s" % n, g)


def side_pantry():
    w, d, H = 5, 13, 13
    g = piece(w, d, H); X, Y, W, T, F = g.X, g.Y, g.W, g.T, g.F
    side_top(g, PALE, 500, 2, d); h = F // 2
    for lv in range(2):  # جنب الطوب الإسمنتي مصمت
        y0 = Y + T + lv * h
        for j in range(h):
            for i in range(W):
                k = 4 + (1 if txH(i // 2, j, 9 + lv) > 0.82 else -1 if txH(i, j // 2, 12 + lv) > 0.86 else 0)
                if j in (0, h // 2): k = 6
                if j in (h - 1, h // 2 - 1): k = 1
                if i == 0: k = 5
                if i == W - 1: k = 2
                g.px(X + i, y0 + j, ramp("#98948e")[k])
        plank(g, X, y0 + h - 7, W, 7, PALE, 540 + lv, knots=0, k0=0.06); g.r(X, y0 + h, W, 1, "#2a1c18")
    plank(g, X, Y + T, W, 5, PALE, 550, knots=0, k0=0.06); g.r(X + 1, Y + T + 5, W - 2, 2, "#4a4648")
    g.out(); save("pantry_s", g)


def side_water(name, lvl, wet):  # الخزان في الشمال وصنبوره فوق الحوض جنوبه
    w, d, H = 6, 13, 7
    g = piece(w, d, H, (1, 4, 1, 1)); X, Y, W, T, F = g.X, g.Y, g.W, g.T, g.F
    side_top(g, "#a5794a", 600, 3, d); y = Y + T
    plank(g, X, y, W, 7, "#a5794a", 620, knots=0, k0=0.04)
    for i in range(3): plank(g, X + 5, y + 7 + i * 14, W - 10, 13, "#9a6c3c", 622 + i, knots=2, k0=-0.06)
    g.r(X + 5, y + 7, W - 10, 3, "#3a2418"); g.r(X + 5, y + 49, W - 10, F - 49, "#1a1218")
    for xx in (X, X + W - 6): plank(g, xx, y + 7, 6, F - 7, "#8f6236", 610 + xx, vert=True, knots=0)
    jx, jw, jh = X + 7, 34, 62; jy = Y + 50 - jh
    g.r(jx + 1, Y + 50, jw, 3, "#3a2018")
    for j in range(jh):
        for i in range(jw):
            if (i < 4 or i >= jw - 4) and (j < 4 - min(i, jw - 1 - i)): continue
            full = j > jh - 6 - (jh - 20) * lvl; u = i / jw; k = 4 + (2 if 0.14 < u < 0.26 else 0) - (1 if u > 0.72 else 0) - (1 if u > 0.9 else 0)
            if j < 10: k += 1
            if j in (10, 28, 46): k -= 2
            if j in (29, 47): k += 1
            g.px(jx + i, jy + j, ramp("#3f8fc0" if full else "#8fc2dc")[max(0, min(7, k))])
    g.r(jx + 6, jy + 2, 9, 4, "#f0ece0"); g.r(jx + 6, jy + 5, 9, 1, "#b0aca0"); g.r(jx + 19, jy + 1, 11, 3, "#2a6a94")
    g.r(jx + 13, jy + jh - 16, 8, 6, "#d8d2c4"); g.r(jx + 13, jy + jh - 16, 8, 1, "#f4f0e4"); g.r(jx + 15, jy + jh - 20, 4, 4, "#c8402c"); g.r(jx + 15, jy + jh - 10, 4, 5, "#b8b2a4")  # الصنبور نحو الحوض
    bx, by = X + W // 2, Y + 76
    g.ell(bx, by + 4, 21, 17, lambda i, j, e: sh("#d8dce0", Lv(2 if j > by + 13 else 3)))
    g.ell(bx, by, 22, 17, lambda i, j, e: sh("#2f5f96", Lv(5 if j < by else 3)))
    g.ell(bx, by, 20, 15, lambda i, j, e: sh("#e2e6e6", Lv(2 if j < by - 9 else 3 if j < by - 4 else 4 if j < by + 7 else 5)))
    if wet: g.ell(bx, by + 2, 15, 10, lambda i, j, e: sh("#9ab8c0" if wet == 1 else "#8b9a90", Lv(6 if (i * 3 + j * 5) % 29 < 4 else 5 if e < 0.4 else 4)))
    g.out(); save(name + "_s", g)


def curtain_s(op):  # ستارة الجنوب الوردية الباهتة كما تُرى من الشارع
    w, h = 23, 20
    g = C(w * S, h * S, w * S // 2, h * S); W = w * S
    g.r(0, 4, W, 3, "#4a342a"); g.r(0, 4, W, 1, "#8a6a50")
    for (a, b) in ([(4, W // 2), (W // 2, W - 4)] if not op else [(4, 40), (W - 40, W - 4)]):
        ln = h * S - 10
        for j in range(ln):
            for i in range(a, b):
                f = 11 if not op else 7; pin = 0
                if op: pin = int(9 * math.exp(-((j - 78) / 22.0) ** 2)); 
                if op and (i > b - pin if a < W // 2 else i < a + pin): continue
                if j > ln - 3 + int(1.6 * math.sin(i / f * 6.283)): continue
                u = math.sin((i - a) / f * 6.283 + 0.5 * math.sin(j / 26.0)); k = 6 if u > 0.86 else 5 if u > 0.3 else 4 if u > -0.35 else 3 if u > -0.8 else 2
                if j < 4: k += 1
                if j > ln - 7: k -= 1
                if (i // 8 + j // 8) % 2 == 0 and i % 8 in (3, 4) and j % 8 in (3, 4): k += 1  # نقش زهور صغير بهت
                g.px(i, 6 + j, ramp("#b98088")[max(0, min(7, k))])
        if op: g.r(a if a < W // 2 else a + 8, 82, 28, 4, "#e8d8b8"); g.r(a if a < W // 2 else a + 8, 85, 28, 1, "#a89470")
        for i in range(a + 2, b, 10): g.r(i, 2, 3, 6, "#8a8890"); g.px(i, 2, "#d0ced4")
    g.out(); save("curS%d" % op, g)


def puddle(n):
    g = C(22 * S, 10 * S, 11 * S, 7 * S); k = n / 3.0
    for j in range(10 * S):
        for i in range(22 * S):
            d = ((i - 88) / (34 + 50 * k)) ** 2 + ((j - 42) / (16 + 20 * k)) ** 2 + (vnoise(i / 11.0, j / 8.0, 3) - 0.5) * 0.7
            if d < 1: g.px(i, j, "#9cc4d8" if d > 0.86 else "#dceef4" if vnoise(i / 9.0, j / 2.2, 8) > 0.84 else "#5d8ca4", 130 if d > 0.86 else 120)
    save("pud%d" % n, g)


# ======================= الأغراض =======================
ITM = {}
FIG = []  # صور الأغراض في الخزائن والحقائب (fuIcon وwdHung وأخواتهما): كلها في ورقة واحدة


def recolor(im, src, dst=None, rot=None):
    """يبدّل لون القماش أو الغلاف ويترك السحّاب والصفحات كما هي. rot يدير الألوان كلها"""
    im = im.convert("RGBA"); p = im.load(); s = hexc(src) if src else None; d = hexc(dst) if dst else None
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = p[x, y]
            if not a: continue
            if rot is not None:
                h, l, v = colorsys.rgb_to_hls(r / 255, g / 255, b / 255); r, g, b = [int(round(c * 255)) for c in colorsys.hls_to_rgb((h + rot) % 1, l, v * 0.86)]; p[x, y] = (r, g, b, a); continue
            L, Ls = (r * 3 + g * 6 + b) / 10 + 1, (s[0] * 3 + s[1] * 6 + s[2]) / 10 + 1
            k = L / Ls; e = max(abs(r / L - s[0] / Ls), abs(g / L - s[1] / Ls), abs(b / L - s[2] / Ls))
            if e < 0.34 or L < 40:
                m = [c * min(k, 1.0) for c in d]
                if k > 1: t = min(0.6, (k - 1) * 0.5); m = [c + (255 - c) * t for c in m]
                p[x, y] = (int(m[0]), int(m[1]), int(m[2]), a)
    return im


def variant(key, src, c0=None, c1=None, rot=None):  # غرض بشكل غرض موجود ولون جديد، وصوره في كل الخزائن معه
    ix = ITEMS["it"][src]; f = os.path.join(ROOT, "items", ITEMS["files"][ix["f"]])
    im = recolor(Image.open(f), c0, c1, rot); e = json.loads(json.dumps(ix)); e["f"] = "kit_home/" + key + ".png"
    if "v" in e: e["v"] = {k: v for k, v in e["v"].items() if k[0] == "~"}
    im.save(os.path.join(ROOT, "items", e["f"]), optimize=True); ITM[key] = e
    for fn, R in PICS["fn"].items():
        if fn == "kitF": continue
        for k in list(R):
            q = k.split("|")
            if src not in q: continue
            v = R[k]
            while isinstance(v, str): v = R[v]
            if not isinstance(v, list): continue
            k2 = "|".join(key if z == src else z for z in q); pic = None
            if v[3]:
                s = Image.open(os.path.join(ROOT, PICS["files"][v[0]])).convert("RGBA").crop((v[1], v[2], v[1] + v[3], v[2] + v[4])); pic = recolor(s, c0, c1, rot)
            FIG.append([fn, k2, v, pic])


def icon(key, g, ax=None, ay=None, axes=None, more=None):
    """غرض مرسوم هنا. more حالاته الباقية بمقاس الأولى"""
    L = [g] + (more or []); w, h = g.w, g.h
    im = Image.new("RGBA", (w * len(L) + len(L) - 1, h))
    for i, z in enumerate(L): im.paste(z.im, (i * (w + 1), 0))
    im.save(os.path.join(ROOT, "items", "kit_home", key + ".png"), optimize=True)
    ax = w // 2 if ax is None else ax; e = {"f": "kit_home/" + key + ".png", "r": []}
    for i in range(len(L)): e["r"] += [i * (w + 1), 0, w, h, -ax, -h + 1]
    if axes: e["m"] = [list(range(len(L)))]; e["a"] = axes
    ITM[key] = e


def lantern(st):  # فانوس كاز: 0 مطفأ، 1 مشتعل
    g = C(26, 46, 13, 45); R = "#b43c28"
    for a in range(0, 181, 4):
        t = math.radians(a); g.px(13 + math.cos(t) * 10, 13 - math.sin(t) * 12, "#6a6a72"); g.px(13 + math.cos(t) * 9, 13 - math.sin(t) * 11, "#b8b8c0")
    for x in (2, 22):
        g.r(x, 12, 2, 24, sh(R, -0.1)); g.r(x, 12, 1, 24, sh(R, 0.24))
    g.r(8, 4, 10, 3, sh(R, 0.05)); g.r(7, 7, 12, 4, R); g.r(7, 7, 12, 1, sh(R, 0.4)); g.r(9, 5, 2, 5, sh(R, 0.3)); g.r(2, 11, 22, 2, sh(R, -0.2))
    for j in range(20):  # الزجاجة
        w = 7 + round(2.2 * math.sin(j / 19 * math.pi)); y = 13 + j
        for i in range(-w, w):
            c = "#ffe7a0" if st else "#a9c0c8"; k = (0.3 if i < -w + 3 else 0) - (0.2 if i > w - 3 else 0) + (0.3 * math.exp(-((i) ** 2 + (j - 11) ** 2) / 30.0) if st else 0)
            g.px(13 + i, y, sh(c, q(k)))
    if st:
        g.ell(13, 26, 4, 6, "#ffb43a"); g.ell(13, 27, 2.4, 4, "#fff6cc"); g.px(13, 19, "#f08a28")
    else: g.r(12, 28, 3, 4, "#4a3a34"); g.r(9, 15, 1, 12, "#e4f0f4")
    g.r(8, 33, 11, 2, "#8a8a92")
    for j in range(10):
        w = 9 if j < 1 else 11
        for i in range(-w, w): u = i / w; g.px(13 + i, 35 + j, sh(R, q(0.34 * math.exp(-((u + 0.5) / 0.25) ** 2) - 0.34 * max(0, u - 0.3) - (0.24 if j > 7 else 0) + (0.2 if j == 0 else 0))))
    g.r(21, 38, 4, 3, "#c8a850"); g.out(); return g


def laptop(st):  # 0 مطفأ، 1 شاشة الدخول، 2 مفتوح
    g = C(58, 46, 29, 45)
    for j in range(28):
        for i in range(50): g.px(4 + i, 1 + j, sh("#4a4c54", q((vnoise(i / 9.0, j / 9.0, 3) - 0.5) * 0.12 + (0.2 if j == 0 else 0) - (0.2 if i == 49 else 0))))
    sc = "#11151c" if not st else "#1f3c5a" if st == 1 else "#0e2a24"
    for j in range(22):
        for i in range(43): g.px(8 + i, 4 + j, sh(sc, q(0.12 * (1 - j / 22) + (0.14 if (i + j) in range(16, 23) and not st else 0))))
    if st == 1: g.ell(29, 11, 3, 3, "#c8d8e8"); g.ell(29, 18, 6, 3, "#c8d8e8"); g.r(8, 19, 43, 7, sh(sc, 0.02)); g.r(21, 19, 17, 4, "#f0f4f8"); g.r(23, 20, 2, 2, "#2a3a4a"); g.r(27, 20, 2, 2, "#2a3a4a")
    if st == 2:
        for k in range(6): g.r(11 + (k % 3) * 3, 7 + k * 3, 8 + int(noise(k, 3, 3) * 18), 1, "#6ae0a0" if k % 3 else "#e8d070")
    g.r(44, 2, 9, 4, "#d8c050"); g.r(45, 3, 2, 2, "#5a4a20"); g.r(48, 3, 4, 1, "#5a4a20")  # ملصق
    g.line(16, 4, 13, 12, "#8a98a4" if st else "#4a5460")  # شرخ في الزاوية
    for j in range(14):
        a = j * 0.28
        for i in range(int(50 + 2 * a)): g.px(4 - a + i, 30 + j, sh("#5a5c64", q(-0.02 * (j // 5) + (0.24 if j == 0 else 0) - (0.3 if j > 11 else 0))))
    for r_ in range(4):
        for k in range(15): g.r(7 + k * 3 - r_ % 2, 32 + r_ * 2, 2, 1, "#22242a" if (r_, k) != (2, 9) else "#a89878")
    g.r(23, 40, 12, 2, "#42444c"); g.out(); return g


def kerosene(l):
    g = C(22, 42, 11, 41)
    g.r(8, 1, 7, 6, "#c83a28"); g.r(8, 1, 7, 1, "#f08a70"); g.r(9, 7, 5, 4, "#a8c0b8")
    for j in range(31):
        w = 9 if j > 3 else 6 + j
        for i in range(-w, w):
            u = i / 9.0; full = j > 29 - 24 * l; g.px(11 + i, 11 + j, sh("#6e9fd0" if full else "#c4d8dc", q(0.3 * math.exp(-((u + 0.55) / 0.2) ** 2) - 0.3 * max(0, u - 0.4) - (0.2 if j > 28 else 0))))
    g.r(4, 20, 14, 13, "#f0e4b8"); g.r(4, 20, 14, 1, "#fff8d8"); g.ell(11, 27, 3, 4, "#e8862a"); g.ell(11, 28, 1.6, 2.4, "#ffe08a"); g.out(); return g


def logitem():
    g = C(54, 20, 27, 19)
    plank(g, 6, 2, 46, 16, "#6e4a2e", 31, knots=2)
    for j in range(16): g.tone(6, 2 + j, 46, 1, 0.16 - abs(j - 5) * 0.045)
    g.ell(7, 10, 6, 8, lambda i, j, e: sh("#d8a866" if e < 0.72 else "#4e3220", q(0.1 if int(e * 6) % 2 else -0.08))); g.px(7, 10, "#8a5c34"); g.r(30, 0, 5, 4, "#5a3a24"); g.out(); return g


def kettle(l):  # غلاية مينا زرقاء منقّطة
    g = C(46, 42, 23, 41); c = "#2f5a84"
    for a in range(0, 181, 3):
        t = math.radians(a); g.r(23 + math.cos(t) * 12, 13 - math.sin(t) * 11, 2, 2, "#3a3a42" if abs(a - 90) > 34 else "#8a5a34")
    for k in range(13): g.r(4 + k * 0.5 - (k < 3), 15 + k, 7, 2, sh(c, q(0.16 - k * 0.02)))
    g.r(1, 13, 8, 3, sh(c, 0.3))
    for j in range(26):
        w = 11 + 5 * math.sin(min(1, j / 17.0) * math.pi / 2)
        for i in range(int(-w), int(w) + 1):
            u = i / w; k = 0.4 * math.exp(-((u + 0.45) / 0.2) ** 2) - 0.42 * max(0, u - 0.3) - (0.24 if j > 23 else 0) + (0.14 if j == 0 else 0)
            col = "#dfe8ee" if noise(i, j, 9) > 0.9 and abs(u) < 0.9 else c
            if j > 20 and noise(i // 3, j, 3) > 0.5: col = "#2a2830"  # سواد النار
            g.px(24 + i, 15 + j, sh(col, q(k)))
    g.ell(24, 15, 10, 3, sh(c, 0.1)); g.ell(24, 14, 8, 2.4, sh(c, 0.34)); g.r(22, 9, 4, 4, "#8a5a34"); g.r(22, 9, 4, 1, "#c89058"); g.out(); return g


def hammer():
    g = C(54, 20, 27, 19); plank(g, 2, 9, 40, 6, "#b07a42", 7, knots=0); g.r(2, 9, 9, 6, "#7a2c24"); g.r(2, 9, 9, 1, "#b85a48")
    for j in range(8): g.r(38, 1 + j, 8, 1, sh("#8a929c", q(0.3 - j * 0.07)))
    for j in range(10): g.r(38, 9 + j, 8, 1, sh("#7a828c", q(0.12 - j * 0.04)))
    g.r(36, 15, 12, 4, "#6a727c"); g.r(36, 15, 12, 1, "#b8c0c8"); g.out(); return g


def driver():
    g = C(44, 12, 22, 11)
    for j in range(9): g.r(1, 1 + j, 17, 1, sh("#d8a02c" if j not in (3, 6) else "#2a2a30", q(0.3 - j * 0.08)))
    g.r(18, 4, 21, 3, "#a8b0b8"); g.r(18, 4, 21, 1, "#e0e6ea"); g.r(39, 3, 4, 5, "#8a929a"); g.out(); return g


def coil():
    g = C(28, 24, 14, 23)
    for z in range(5): g.ell(14, 17 - z * 2, 12, 5, lambda i, j, e, z=z: sh("#c8743a", q((0.28 if j < 15 - z * 2 else -0.1) - 0.1 * (z % 2))) if e > 0.34 else None)
    g.line(24, 12, 27, 2, "#c8743a"); g.line(25, 12, 27, 3, "#8a4a24"); g.out(); return g


def circuit():
    g = C(36, 26, 18, 25)
    for j in range(22):
        for i in range(32): g.px(2 + i, 2 + j, sh("#2c6a48", q((vnoise(i / 6.0, j / 6.0, 2) - 0.5) * 0.14 + (0.2 if j == 0 else 0))))
    for (x, y, w, h) in ((5, 5, 11, 8), (21, 12, 9, 7)): g.r(x, y, w, h, "#1c1c24"); g.r(x, y, w, 1, "#5a5a66"); [g.px(x + k, y + h, "#d8d8dc") for k in range(1, w, 2)]
    for (x, y, c) in ((20, 5, "#c83a2a"), (24, 5, "#e0b040"), (28, 5, "#3a6ad8"), (6, 17, "#e0b040")): g.r(x, y, 3, 4, c); g.px(x, y, "#ffffff")
    g.line(16, 9, 21, 15, "#c8a860"); g.line(9, 14, 9, 17, "#c8a860"); g.out(); return g


def quiltitem():  # الغطاء المرقّع مطويًا
    g = C(80, 50, 40, 49)
    for j in range(48):
        for i in range(76):
            if (i < 2 or i > 73) and (j < 2 or j > 45): continue
            a, b = i // 13, j // 11; c = QC[int(noise(a + 3, b, 17) * 7.99)]; k = (vnoise(i / 8.0, j / 5.0, 6) - 0.5) * 0.2
            if i % 13 == 0 or (j % 11 == 0 and j < 30): k -= 0.24
            if j >= 30:
                f = (j - 30) % 6; k += (0.2 if f == 0 else -0.14 - f * 0.05); c = QC[int(noise(a + 3, (j - 30) // 6 + 4, 17) * 7.99)] if f < 5 else "#d8cba6"
            elif i % 13 in (3, 10) and j % 3 == 0: k += 0.2
            g.px(2 + i, 1 + j, sh(c, q(k)))
    g.out(); return g


def photo():  # صورة كلب عتيقة: لا تدل على أحد
    g = C(30, 32, 15, 31); g.r(1, 1, 28, 30, "#efe8d4"); g.r(1, 1, 28, 1, "#ffffff"); g.r(1, 30, 28, 1, "#b8a888")
    g.r(4, 4, 22, 19, "#8fb0b8"); g.r(4, 16, 22, 7, "#7a9a58"); g.ell(14, 15, 5, 5, "#a8743e"); g.ell(13, 10, 4, 3.6, "#b8844a"); g.r(9, 8, 3, 5, "#6a4426"); g.px(13, 9, "#1a1418"); g.r(15, 11, 2, 1, "#1a1418"); g.r(19, 11, 2, 6, "#a8743e"); g.line(5, 27, 20, 27, "#5a5a78"); g.out(); return g


BOOKS = (("#24386e", "stars", 9, 34), ("#a8562c", "radio", 10, 31), ("#6a8a3a", "code", 8, 30), ("#5a3a6e", "key", 9, 33), ("#2f7a84", "dome", 7, 27), ("#3a3a42", "rail", 7, 28), ("#b88a2c", "apple", 8, 29))


def cover(c, k):  # غلاف كتاب من فوق، ورسمه من موضوعه
    g = C(28, 38, 14, 37); g.r(1, 1, 26, 36, c); g.r(1, 1, 26, 1, sh(c, 0.32)); g.r(1, 1, 3, 33, sh(c, -0.36)); g.r(4, 1, 1, 33, sh(c, 0.18)); g.r(1, 34, 26, 3, "#efe4c8"); g.r(1, 35, 26, 1, "#cdbb94"); g.r(1, 33, 26, 1, sh(c, -0.48))
    lt = "#f4ead0"; g.r(8, 4, 15, 6, lt); g.r(10, 6, 11, 1, "#4a3a34"); g.r(12, 8, 7, 1, "#8a7a6a")
    if k == "stars":
        P = [(8, 15), (12, 18), (16, 17), (20, 21), (17, 27), (11, 27)]
        for a, b in zip(P, P[1:]): g.line(a[0], a[1], b[0], b[1], "#6a86c8")
        for a in P: g.r(a[0], a[1], 2, 2, "#ffe8a0")
    elif k == "radio": g.r(8, 17, 16, 11, "#3a2a22"); g.r(9, 18, 14, 9, "#e8d0a0"); g.ell(12, 22, 3, 3, "#5a3a2a"); g.r(17, 19, 5, 3, "#c84a32"); g.r(17, 24, 2, 2, "#3a2a22"); g.r(20, 24, 2, 2, "#3a2a22"); g.line(21, 17, 24, 12, "#3a2a22")
    elif k == "code": g.r(8, 15, 16, 14, "#20301a"); g.r(10, 17, 7, 1, "#a8e070"); g.r(12, 19, 9, 1, "#e8f0c0"); g.r(12, 21, 6, 1, "#a8e070"); g.r(12, 23, 8, 1, "#e8f0c0"); g.r(10, 25, 4, 1, "#a8e070")
    elif k == "key": g.ell(12, 20, 4, 4, "#e8c050"); g.ell(12, 20, 1.6, 1.6, c); g.r(16, 19, 8, 2, "#e8c050"); g.r(20, 21, 2, 3, "#e8c050"); g.r(23, 21, 1, 2, "#e8c050")
    elif k == "dome": g.ell(16, 23, 7, 7, "#d8e0dc"); g.r(8, 23, 17, 8, c); g.r(9, 23, 15, 5, "#a8b4b0"); g.r(15, 16, 3, 7, "#1a2a34"); g.r(8, 28, 17, 1, "#123a40"); g.px(8, 14, "#fff4c0"); g.px(23, 13, "#fff4c0")
    elif k == "rail": g.line(8, 30, 15, 14, "#c8c8d0"); g.line(24, 30, 17, 14, "#c8c8d0"); [g.r(10 + i, 28 - i * 3, 13 - 2 * i, 1, "#8a6a4a") for i in range(5)]; g.ell(20, 14, 2, 2, "#f0e0a0")
    else: g.ell(16, 23, 6, 5, "#c83a32"); g.ell(14, 21, 1.5, 1.5, "#f09080"); g.r(16, 15, 1, 4, "#4a3018"); g.r(17, 15, 4, 2, "#5a8a3a")
    g.out(); return g


def spine(i, c, w, h):  # كعب الكتاب واقفًا، والورق فوقه
    g = C(w + 2, h + 2, 0, 0); g.r(1, 1, w, h, c); g.r(1, 1, w, 2, "#e8dcc0"); g.r(1, 3, 1, h - 2, sh(c, 0.32)); g.r(2, 3, 1, h - 2, sh(c, 0.13)); g.r(w, 3, 1, h - 2, sh(c, -0.46)); g.r(w - 1, 3, 1, h - 2, sh(c, -0.22))
    b = "#e8c868" if i % 2 else "#f0e6cc"
    for y in (6, 8, h - 4): g.r(2, y, w - 2, 1, b)
    g.r(w // 2, 11, 2, h - 20, b); [g.r(w // 2, y, 2, 1, c) for y in range(13, h - 8, 3 + i % 2)]; g.out(); save("sp%d" % (i + 1), g)


def socks():  # جوربان ملفوفان معًا
    g = C(24, 17, 12, 16); c = "#8a8a84"; g.ell(8, 9, 7, 6, c); g.r(8, 3, 11, 12, c); g.ell(18, 9, 4.5, 6, c); g.r(5, 4, 12, 1, sh(c, 0.20)); g.r(5, 13, 13, 1, sh(c, -0.34))
    for x in (15, 17, 19): g.r(x, 4, 1, 10, sh(c, -0.19))
    g.ell(8, 9, 3.5, 3, sh(c, -0.34)); g.ell(8, 9, 1.8, 1.4, "#4a4a48"); g.r(21, 6, 1, 6, "#c85a4a"); g.out(); return g


def tinbox():  # علبة بسكويت معدنية مستطيلة بغطاء
    g = C(36, 27, 18, 26); c = "#c8a24a"; r = "#8a4434"; g.r(1, 1, 34, 11, sh(c, 0.11)); g.r(3, 3, 30, 7, r); g.r(3, 3, 30, 1, sh(r, 0.27)); g.r(13, 4, 10, 5, "#f0e2b8"); g.ell(18, 6, 2.4, 1.6, "#a8743e"); g.px(17, 5, "#5a3a1a"); g.px(19, 7, "#5a3a1a")
    g.r(1, 12, 34, 3, sh(c, -0.17)); g.r(1, 12, 34, 1, sh(c, 0.27)); g.r(2, 15, 32, 11, r); g.r(2, 15, 32, 1, sh(r, -0.54)); g.r(2, 24, 32, 2, sh(c, -0.24))
    for x in range(5, 32, 6): g.r(x, 18, 3, 3, c); g.px(x + 1, 19, "#f0e2b8")
    g.r(30, 21, 4, 3, "#9a5a30"); g.r(6, 1, 9, 1, "#fff0b8"); g.out(); return g


def items():
    os.makedirs(os.path.join(ROOT, "items", "kit_home"), exist_ok=True)
    variant("kit_coat", "st_coat", "#6a4a32", "#515a36"); variant("kit_hood", "ko_l_hood", "#8a8e94", "#54705e"); variant("kit_jack", "lv_jackK", "#6a4a32", "#4c5660")
    variant("kit_teeA", "st_tee_w", "#f4f4f0", "#9aa0a4"); variant("kit_teeB", "st_tee_sky", "#8fc8ec", "#4a5668"); variant("kit_jean", "ko_l_jean", "#4a5f88", "#62666e"); variant("kit_pant", "am_pants_grey", PICS_C["am_pants_grey"], "#3f4348")
    variant("kit_sock", "ko_l_sock", "#26262a", "#8a8a84"); variant("kit_hat", "st_hat", "#a83a34", "#5f666e"); variant("kit_scarf", "st_scarf", PICS_C["st_scarf"], "#8a4434"); variant("kit_sneak", "am_sneak", PICS_C["am_sneak"], "#a09a86")
    variant("kit_pil", "pr_pil", "#e8dcc0", "#a9bccb"); variant("kit_quilt", "ko_quilt", rot=0.55); variant("kit_hp", "st_phones", PICS_C["st_phones"], "#7a3a34"); variant("kit_rad", "pr_radio", "#6a3e22", "#3a6a62")
    variant("kit_tow", "ln_ktowel", rot=0.58); variant("kit_tin", "nd_tin", "#a8d8e0", "#c8a24a"); variant("kit_nb", "hof_nb", "#2a5a8a", "#34383e")
    for k, s, c0, c1 in (("kit_bk1", "am_book1", "#3a4a7a", "#24386e"), ("kit_bk2", "am_book2", "#7a2a2a", "#a8562c"), ("kit_bk3", "am_book3", "#2a5a4a", "#6a8a3a"), ("kit_bk4", "am_book4", "#5a5a62", "#5a3a6e"), ("kit_bk5", "sch_math", "#d8643a", "#2f7a84"), ("kit_bk6", "am_book2", "#7a2a2a", "#3a3a42"), ("kit_bk7", "am_book3", "#2a5a4a", "#b88a2c")): variant(k, s, c0, c1)
    icon("kit_lan", lantern(0), axes=[["sig", 1, [0, 1]]], more=[lantern(1)]); icon("kit_lap", laptop(0), axes=[["sig", 1, [0, 1, 2]]], more=[laptop(1), laptop(2)])
    icon("kit_ker", kerosene(0), axes=[["amt", 0, [20, 180, 450, 800]]], more=[kerosene(0.25), kerosene(0.5), kerosene(0.75), kerosene(1)]); icon("kit_log", logitem()); icon("kit_ket", kettle(0))
    icon("kit_quilt", quiltitem()); icon("kit_ham", hammer()); icon("kit_scr", driver()); icon("kit_wire", coil()); icon("kit_brd", circuit()); icon("kit_ph", photo()); icon("kit_sock", socks()); icon("kit_tin", tinbox())
    for i, (c, k, w, h) in enumerate(BOOKS): icon("kit_bk%d" % (i + 1), cover(c, k)); spine(i, c, w, h)


def figures(ix, files):  # ورقة واحدة لصور الأغراض في الخزائن
    x = y = rh = 0; W = 512; pos = []
    for fn, k, v, im in FIG:
        if im is None: pos.append(None); continue
        if x + im.width > W: x = 0; y += rh + 1; rh = 0
        pos.append((x, y)); x += im.width + 1; rh = max(rh, im.height)
    o = Image.new("RGBA", (W, y + rh))
    for (fn, k, v, im), p in zip(FIG, pos):
        if p: o.paste(im, p)
    o.save(os.path.join(OUT, "stored_things.png"), optimize=True); f = REL + "stored_things.png"
    if f not in ix: ix[f] = len(files); files.append(f)
    for (fn, k, v, im), p in zip(FIG, pos):
        PICS["fn"][fn][k] = v if p is None else [ix[f], p[0], p[1]] + v[3:]


def main():
    global PICS, ITEMS, PICS_C
    J = os.path.join(ROOT, "pics.json"); PICS = P = json.load(open(J, encoding="utf8")); JI = os.path.join(ROOT, "items", "items.json"); ITEMS = json.load(open(JI, encoding="utf8"))
    PICS_C = {"am_pants_grey": "#8a8c94", "st_scarf": "#8fc8ec", "am_sneak": "#9a9ca4", "st_phones": "#8fc8ec"}
    for R in P["fn"].values():  # إعادة التشغيل تبدأ من النظيف
        for k in [k for k in R if any(z.startswith("kit_") for z in k.split("|"))]: del R[k]
    P["fn"].pop("kitF", None)
    for J0, w in ((P, "furniture/homes/kit_home/"), (ITEMS, "kit_home/")):  # الصور القديمة في آخر القائمة تُحذف فلا تبقى أسماء بلا ملفات
        while J0["files"] and (J0["files"][-1].startswith(w) or J0["files"][-1].endswith("scrap_hut/curtains.png")): J0["files"].pop()
    items()
    floor(); wall(); bed()
    quilt("quilt", 11.4, 8.6, 14, 1); quilt("quiltF", 11.4, 8.8, 14)
    nightstand(); bookcase(); desk()
    bucket("paint", "#c8ccd0", True, lab="#3c78a8", seed=4)
    for n, l in ((0, None), (1, 0.2), (2, 0.6), (3, 1.0)): bucket("leak%d" % n, "#8f9ca6", False, water=l, w=7, d=5, H=5)
    for f in (0, 1, 2, 3):
        for dr in (0, 1): stove("stove%d%d" % (f, dr), f, dr)
    for n in (0, 3, 7, 12): woodbox(n)
    pantry()
    for l in range(5):
        for wt in range(3): water("water%d%d" % (l, wt), l / 4.0, wt)
    rail(); carseat("c"); carseat("b"); spool(); rug("rug0", 0); rug("rug1", 1); floorhole(0); floorhole(1)
    bench(); bench(1)
    for n in range(4): bin_(n)
    curtain(0); curtain(1); curtain_s(0); curtain_s(1); papers(); zooms(); side_rail(); side_pantry()
    for n in (0, 3, 7, 12): side_wood(n)
    for l in range(5):
        for wt in range(3): side_water("water%d%d" % (l, wt), l / 4.0, wt)
    for n in (1, 2, 3): puddle(n)
    ix = {f: i for i, f in enumerate(P["files"])}; fn = {}
    for k, (f, w, h, x, y) in SPR.items():
        p = REL + f.replace(os.sep, "/")
        if p not in ix: ix[p] = len(P["files"]); P["files"].append(p)
        fn[k] = [ix[p], 0, 0, w, h, int(x), int(y), w, h]
    P["fn"]["kitF"] = fn
    figures(ix, P["files"]); facade(P)
    for k, e in ITM.items():
        if e["f"] not in ITEMS["files"]: ITEMS["files"].append(e["f"])
        e["f"] = ITEMS["files"].index(e["f"]); ITEMS["it"][k] = e
    ti = '{"files":' + json.dumps(ITEMS["files"], ensure_ascii=False, separators=(",", ":")) + ',\n"it":{\n' + ",\n".join(json.dumps(k, ensure_ascii=False) + ":" + json.dumps(v, ensure_ascii=False, separators=(",", ":")) for k, v in ITEMS["it"].items()) + "\n}}\n"
    ti = re.sub(r"(\d)\.(\d+)e-05", lambda m: "0.0000" + m.group(1) + m.group(2), ti)
    if os.environ.get("DRY") is None: open(JI, "w", encoding="utf8").write(ti)
    t = '{"packs":%d,"files":%s,\n"fn":{\n' % (P["packs"], json.dumps(P["files"], ensure_ascii=False, separators=(",", ":")))
    t += ",\n".join(json.dumps(k, ensure_ascii=False) + ":" + json.dumps(v, ensure_ascii=False, separators=(",", ":")) for k, v in P["fn"].items()) + "\n}}"
    if os.environ.get("DRY") is None: open(J, "w", encoding="utf8").write(t)
    print(len(SPR), "صورة")


if __name__ == "__main__":
    main()
