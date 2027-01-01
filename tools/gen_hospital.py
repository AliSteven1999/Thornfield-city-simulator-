#!/usr/bin/env python3
"""صور مستشفى الرحمة: درج غرفة الدرج، وغرفة الدرج على السطح (v252، والقلبتان متراكبتان منذ v254).
   python3 tools/gen_hospital.py ثم node tools/pack_sprites.js
   الدرج بمقياس 8 بكسل للوحدة، وموضع كل قطعة محسوب من ركن المبنى. أرقام الهندسة هي نفسها أرقام S1S في ThornfieldBehavior.js"""
import json, os, random
from PIL import Image, ImageDraw

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "Thornfield")
DIR, K = "furniture/stairs/", 8
X0, X1, N, RISE, D = 20, 60, 10, 29.0, 10   # من الغرب إلى الشرق، عشر درجات، ارتفاع الطابق، وعرض القلبة
SW, Y0 = (X1 - X0) / N, 240   # القلبتان والفتحتان في المسار نفسه y 240–250: واحدة فوق الأخرى
OUT = {}


def hexc(h, a=255): return (int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16), a)
def mul(c, f): return tuple(max(0, min(255, int(round(v * f)))) for v in c[:3]) + (c[3] if len(c) > 3 else 255,)


TREAD, NOSE, RISER = hexc("#cfcdbf"), hexc("#f3f1e4"), hexc("#74736a")
SPECK = [hexc("#b4b2a4"), hexc("#9c9a8e"), hexc("#e2e0d3"), hexc("#a9b8a8")]
WALL, DADO, BAND = hexc("#e4dfca"), hexc("#a9c6b0"), hexc("#4a9a6a")
ST1, ST2, ST3, ST4 = hexc("#eef2f3"), hexc("#a8b0b5"), hexc("#737b81"), hexc("#4c5358")


class Pic:
    """لوحة بإحداثيات المبنى: من (x0، y0) بعرض وعمق بالوحدات"""
    def __init__(s, x0, y0, w, h): s.x0, s.y0 = x0, y0; s.im = Image.new("RGBA", (int(w * K), int(h * K)), (0, 0, 0, 0)); s.d = ImageDraw.Draw(s.im)
    def px(s, x, y): return int(round((x - s.x0) * K)), int(round((y - s.y0) * K))
    def rect(s, x, y, w, h, c):
        a, b = s.px(x, y); e, f = s.px(x + w, y + h)
        if e > a and f > b: s.d.rectangle([a, b, e - 1, f - 1], fill=c)
    def save(s, key):
        bb = s.im.getbbox(); im = s.im.crop(bb); OUT[key] = (im, int(s.x0 * K) + bb[0], int(s.y0 * K) + bb[1])


def terrazzo(p, x, y, w, h, f, seed, clip=None):
    """درجة من التيرازو: لون واحد وحبيبات، بلا خطوط عشوائية"""
    R = random.Random(seed); a, b = p.px(x, y); e, g = p.px(x + w, y + h)
    if clip is not None: g = min(g, p.px(0, clip)[1])
    if e <= a or g <= b: return
    p.d.rectangle([a, b, e - 1, g - 1], fill=mul(TREAD, f))
    for _ in range((e - a) * (g - b) // 34):
        q, r = R.randrange(a, e), R.randrange(b, g); p.im.putpixel((q, r), mul(R.choice(SPECK), f))
        if R.random() < 0.3 and q + 1 < e: p.im.putpixel((q + 1, r), mul(R.choice(SPECK), f))


def hz(x): return max(0.0, min(RISE, (X1 - x) / (X1 - X0) * RISE))     # خط الميل


def rail(p, x0, y0, x1, y1, h=9.0, cut=None, dark=1.0, ends=(1, 1)):
    """درابزين فولاذي: قضيب علوي بلمعة، وسفلي، وقوائم كل 8 وحدات، وقضبان رفيعة بينها. cut: لا يُرسم ما تحت هذا الخط"""
    a, _ = p.px(x0, 0); b, _ = p.px(x1, 0); n = b - a; lim = p.im.height if cut is None else p.px(0, cut)[1]
    def dot(x, y, c):
        if 0 <= x < p.im.width and 0 <= y < lim: p.im.putpixel((x, y), mul(c, dark))
    def col(x, w, t, e, cs):
        for i in range(w):
            for y in range(t, e): dot(x + i, y, cs[min(i, len(cs) - 1)])
    fy = lambda x: p.px(0, y0 + (y1 - y0) * (x - a) / max(1, n))[1]
    H = int(h * K)
    for x in range(a, b):
        y = fy(x)
        if (x - a) % 12 == 6: dot(x, y - H, ST3); col(x, 1, y - H + 6, y - 9, [ST4])
    for x in range(a, b):
        y = fy(x)
        for i, c in enumerate([ST2, ST3]): dot(x, y - 9 + i, c)
        for i, c in enumerate([ST1, ST1, ST2, ST2, ST3, ST4]): dot(x, y - H + i, c)
    step = 64; xs = [a + i for i in range(0, n - 20, step)] + [b - 5]
    for i, x in enumerate(xs):
        if (i == 0 and not ends[0]) or (i == len(xs) - 1 and not ends[1]): continue
        y = fy(min(b - 1, x + 2)); col(x, 5, y - H + 5, y + 1, [ST3, ST1, ST2, ST2, ST4])


def flight():
    """قلبة صاعدة من الشرق إلى الغرب حافتها الأمامية عند y + D، وصورتها واحدة للأرضي والأول. ما تحتها مكشوف: لا جدار ولا ألواح"""
    y, seed = Y0, 11; p = Pic(8, y - RISE - 14, 60, RISE + D + 16)
    rail(p, X0, y - RISE, X1, y - RISE / N * 0.5)                       # الدرابزين الخلفي خلف الدرجات
    f0 = y + D                                                          # الوجه الأمامي
    for i in range(N):
        x, z = X1 - (i + 1) * SW, (i + 1) * RISE / N; f = 0.86 + 0.15 * i / (N - 1)
        terrazzo(p, x, y - z, SW, D, f, seed + i)
        if i < N - 1: p.rect(x, y - z, 1.25, D, mul(RISER, f))          # ظل القائم التالي
        p.rect(x + SW - 0.5, y - z, 0.5, D, mul(NOSE, f)); p.rect(x, y - z + D - 0.25, SW, 0.25, mul(NOSE, f))
    a, _ = p.px(X0, 0); b, _ = p.px(X1, 0)
    for q in range(a, b):                                               # الحزام الجانبي وحده: يتبع أسنان الدرجات من أعلاه ومستقيم من أسفله
        ux = p.x0 + (q + 0.5) / K; z = (int((X1 - ux) / SW) + 1) * RISE / N
        top, st, bot = p.px(0, f0 - z)[1], p.px(0, f0 - hz(ux) + 3.4)[1], p.px(0, f0)[1]
        for r in range(top, min(st, bot)):
            d = st - r; p.im.putpixel((q, r), mul(TREAD, 0.5 if d <= 2 else 0.66 if d <= 6 else 1.04 if r < top + 1 else 0.9 - 0.02 * ((q * 7 + r * 5) % 4 == 0)))
    terrazzo(p, X0 - 3, y - RISE, 3, D, 1.01, seed + 30); p.rect(X0 - 3, y - RISE + D, 3, 2.4, mul(TREAD, 0.7)); p.rect(X0 - 3, y - RISE + D - 0.25, 3, 0.25, NOSE)   # طرف بلاطة الطابق الأعلى
    p.save("F")
    q = Pic(8, y - RISE - 14, 60, RISE + D + 16); rail(q, X0, f0 - RISE, X1, f0 - RISE / N * 0.5); q.save("Fr")
    g = Pic(X0, y, X1 - X0, D)                                          # ظل القلبة على أرض الطابق الأرضي: أغمق حيث تقترب منها
    for c in range(g.im.width):
        t = c / g.im.width
        for r in range(g.im.height):
            e = min(r, g.im.height - 1 - r) / 12
            g.im.putpixel((c, r), (40, 34, 30, int((26 + 64 * t) * min(1, 0.35 + e))))
    g.save("S")


def well():
    """الفتحة كما تُرى من فوق: الدرجات تنزل شرقًا وتظلم بالعمق، وفوقها جدار البئر"""
    y, seed = Y0, 41; p = Pic(X0, y, X1 - X0 + 1, D + 1); a, t = p.px(X0, y); b, e = p.px(X1, y + D)
    for q in range(a, b):
        for r in range(t, e):
            h = (r - t) / K; f = max(0.05, 0.62 - h * 0.062 - (q - a) / (b - a) * 0.28)
            p.im.putpixel((q, r), mul(WALL if h < 6 else DADO, f))
    for i in range(N):
        x, d = X0 + i * SW, i * RISE / N; f = max(0.12, 1.0 - i * 0.2)
        if d >= D: break
        terrazzo(p, x, y + d, SW, D, f, seed + i, y + D); p.rect(x, y + d, 1.1 if i else 0, D - d, mul(RISER, f * 0.8)); p.rect(x + SW - 0.5, y + d, 0.5, D - d, mul(NOSE, f))
    p.rect(X0, y + D, X1 - X0 + 0.6, 0.6, NOSE); p.rect(X0, y + D + 0.6, X1 - X0 + 0.6, 0.25, mul(TREAD, 0.6))
    p.rect(X1, y, 0.6, D + 0.6, NOSE)
    p.rect(X0, y - 0, X1 - X0, 0.3, mul(NOSE, 0.95))
    p.save("W")
    q = Pic(X0, y - 12, X1 - X0, D + 14); rail(q, X0, y, X1, y + RISE, cut=y + D, dark=0.8, ends=(1, 0)); q.save("Wd")   # درابزين النزول على جدار البئر


def edge():
    """حاجز الطرف الشرقي للفتحة على السطح: يُرى من طرفه، فهو قضيب واحد من أعلاه وقائمان"""
    x, y = X1 + 0.2, Y0; p = Pic(x - 1, y - 11, 3, D + 12)
    for i, c in enumerate([ST3, ST1, ST1, ST2, ST2, ST3, ST4]): p.rect(x + i / K, y - 9, 1 / K, D, c)
    for i, c in enumerate([ST3, ST1, ST2, ST4]): p.rect(x + 0.2 + i / K, y + D - 9, 1 / K, 9, c)
    p.save("E")


def straight():
    """حاجز الفتحة من جهة الممشى"""
    p = Pic(X0, Y0 - 11, X1 - X0 + 1, 12); rail(p, X0, Y0, X1 + 0.6, Y0); p.save("N")


def stairs(): flight(); well(); edge(); straight()


# ---------- السطح وغرفة درجه (20 بكسل للخانة في الواجهة) ----------
BLD = "buildings/mercy_hospital/"
#   ما أُزيل من صورة السطح لأن له الآن قطعة حقيقية: الخزان، وفتحة السقف، وعدّاد الواجهة المرسوم. ثم أنابيب التهوية الثلاثة: لا عمل لها. [x، y، عرض، عمق، إزاحة مصدر الحصى]
GONE = [(91, 18, 34, 32, 60, 20), (340, 318, 30, 28, -60, 10), (217, 543, 13, 29, 40, 0), (105, 402, 10, 10, 20, 4), (225, 383, 10, 10, 20, 4), (344, 365, 10, 10, 20, 4)]


def patch(name, off):
    """يغطي المُزال بحصى (أو ثلج) منسوخ من جواره في الصورة نفسها. التكرار لا يغيّر النتيجة"""
    f = os.path.join(ROOT, BLD + name); im = Image.open(f).convert("RGBA")
    for x, y, w, h, dx, dy in GONE:
        if off and y > 480: continue  # صورة الشتاء ثلج السطح وحوافه وحدها، والواجهة من الأصل
        x -= off; im.paste(im.crop((x + dx, y + dy, x + dx + w, y + dy + h)), (x, y))
    im.save(f, optimize=True)


def hut():
    """غرفة الدرج على السطح من الخارج: سقفها بحصى السطح نفسه وحافته، ووجهها بجدار الواجهة نفسه، وفوق بابها مظلة. [x 0–160، y 242–400] من ركن المبنى"""
    src = Image.open(os.path.join(ROOT, BLD + "outside.png")).convert("RGBA"); W, TOP, FACE, AW = 160, 100, 58, 12; sheet = Image.new("RGBA", (W + AW, (TOP + FACE + 2) * 2), (0, 0, 0, 0))
    for z, win in enumerate((0, 1)):
        im = Image.new("RGBA", (W + AW, TOP + FACE + 2), (0, 0, 0, 0)); d = ImageDraw.Draw(im); R = random.Random(7 + z)
        if win:
            d.rectangle([0, 0, W - 1, TOP - 1], fill=hexc("#eef2f8"))
            for _ in range(900): im.putpixel((R.randrange(W), R.randrange(TOP)), hexc(R.choice(["#e4eaf3", "#f8fafd", "#dfe6f0"])))
        else: im.paste(src.crop((240, 300, 240 + W, 300 + TOP)), (0, 0))
        cap, lo, hi = (hexc("#dde3ec"), hexc("#b9c2cf"), hexc("#fbfcfe")) if win else (hexc("#b9b1aa"), hexc("#8d8680"), hexc("#d2cbc4"))
        for q in ([0, 0, W - 1, 4], [0, TOP - 5, W - 1, TOP - 1], [0, 0, 4, TOP - 1], [W - 5, 0, W - 1, TOP - 1]): d.rectangle(q, fill=cap)
        d.line([0, 0, W - 1, 0], fill=hi); d.line([0, 0, 0, TOP - 1], fill=hi); d.line([5, 5, W - 6, 5], fill=lo); d.line([W - 1, 0, W - 1, TOP - 1], fill=lo); d.line([0, TOP - 1, W - 1, TOP - 1], fill=lo)
        for x in range(14, W, 14): d.line([x, 1, x, 4], fill=lo); d.line([x, TOP - 5, x, TOP - 2], fill=lo)
        for y in range(14, TOP, 14): d.line([1, y, 4, y], fill=lo); d.line([W - 5, y, W - 2, y], fill=lo)
        im.paste(src.crop((345, 466, 345 + W // 2, 466 + 46)).resize((W // 2, 46)), (0, TOP)); im.paste(src.crop((345, 466, 345 + 77, 466 + 46)).transpose(Image.FLIP_LEFT_RIGHT), (W // 2, TOP)); im.paste(src.crop((345, 466, 345 + 3, 466 + 46)), (W - 3, TOP))
        im.paste(im.crop((0, TOP + 20, W, TOP + 32)), (0, TOP + 46))
        d.rectangle([0, TOP, W - 1, TOP + 1], fill=hexc("#8f8b7c")); d.rectangle([0, TOP + 2, W - 1, TOP + 2], fill=hexc("#c9c4ad"))
        d.rectangle([0, TOP + 10, W - 1, TOP + 14], fill=BAND); d.line([0, TOP + 15, W - 1, TOP + 15], fill=hexc("#367a52"))
        d.rectangle([0, TOP + FACE - 4, W - 1, TOP + FACE - 1], fill=hexc("#77736a")); d.line([0, TOP + FACE - 5, W - 1, TOP + FACE - 5], fill=hexc("#9a958a"))
        y0 = 60; d.rectangle([W, y0, W + AW - 1, y0 + 19], fill=hi if win else hexc("#cfd4d0")); d.rectangle([W + AW - 3, y0, W + AW - 1, y0 + 19], fill=BAND); d.rectangle([W, y0 + 20, W + AW - 1, y0 + 21], fill=hexc("#7c827e")); d.line([W, y0, W + AW - 1, y0], fill=hexc("#f4f6f4"))
        sheet.paste(im, (0, z * (TOP + FACE + 2)))
    f = BLD + "outside_parts.png"; sheet.save(os.path.join(ROOT, f), optimize=True); return f, W + AW, TOP + FACE + 2


def meta(P, ix):
    f, w, h = hut()
    if f not in ix: ix[f] = len(P["files"]); P["files"].append(f)
    FS = P["fn"]["exFaceStrip"]  # وجه غرفة درج السطح (الصف 19)، ووجه المبنى تحت حافة السطح (الصف 20)
    for sx, z in (("", 0), ("|w", 1)):
        FS["s1|2|19|" + sx[1:]] = [ix[f], 0, z * h + 100, 160, 58, 0, 0, 440, 58, {"__glv": 3}]; FS["s1|2|20|" + sx[1:]] = FS["s1|1|25|"]
    M = P["fn"]["exMeta"]; E = M["s1|"]; v = E["v"] if "v" in E else {k: q["v"] for k, q in E["o"].items() if k != "hut"}
    for key, z in (("s1|", 0), ("s1|w", 1)):
        o = {k: {"v": v[k]} for k in ("can", "neon", "dr", "glz")}; o["hut"] = {"o": {"c": [ix[f], 0, z * h, w, h, 0, 0, w, h, {"__glv": 4}], "x": {"v": 0}, "y": {"v": 242}, "w": {"v": w}, "h": {"v": h}}}; M[key] = {"o": o}


def write():
    J = os.path.join(ROOT, "pics.json"); P = json.load(open(J, encoding="utf8")); ix = {f: i for i, f in enumerate(P["files"])}
    F = {"F": "hospital_flight", "Fr": "hospital_flight_rail", "S": "hospital_flight_shadow", "W": "hospital_well", "Wd": "hospital_well_descent_rail", "N": "hospital_well_rail", "E": "hospital_well_edge"}
    fn = {}
    for k, (im, x, y) in OUT.items():
        f = DIR + F[k] + ".png"; im.save(os.path.join(ROOT, f), optimize=True)
        if f not in ix: ix[f] = len(P["files"]); P["files"].append(f)
        fn[k] = [ix[f], 0, 0, im.width, im.height, x, y, im.width, im.height]
    P["fn"]["s1St"] = fn; patch("outside.png", 0); patch("outside_winter.png", 7); meta(P, ix)
    t = '{"packs":%d,"files":%s,\n"fn":{\n' % (P["packs"], json.dumps(P["files"], ensure_ascii=False, separators=(",", ":")))
    t += ",\n".join(json.dumps(k, ensure_ascii=False) + ":" + json.dumps(v, ensure_ascii=False, separators=(",", ":")) for k, v in P["fn"].items()) + "\n}}"
    open(J, "w", encoding="utf8").write(t); print(len(OUT), "صورة")


if __name__ == "__main__":
    stairs(); write()
