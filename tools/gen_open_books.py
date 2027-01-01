#!/usr/bin/env python3
"""أغلفة الكتب المفتوحة (v260): الوجه الخارجي والوجه الداخلي لكل نوع، 157×222 بكسلًا.
الرمادي يأخذ لون الكتاب، والأحمر لونه الثاني (PXT)، وما عداهما ثابت. الكعب عن اليمين في الوجه الخارجي، وعن اليسار في الداخلي."""
import json, math, os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gen_kit_home as K

ROOT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "Thornfield")
REL = "close_ups/books/"
W, H = 157, 222
def G(v): return "#%02x%02x%02x" % (v, v, v)
def R(v): return "#%02x0000" % v if v <= 128 else "#ff%02x%02x" % ((v - 128) * 2, (v - 128) * 2)  # 128 هو اللون الثاني نفسه


def board(g, x, y, w, h, lo, hi, seed, grain=0.1, free=0):  # لوح بحافة مضيئة من أعلى اليسار ومعتمة من أسفل اليمين
    r = random.Random(seed); mid = (lo + hi) // 2
    for j in range(h):
        for i in range(w):
            v = mid
            if r.random() < grain: v = lo if r.random() < 0.55 else hi
            g.px(x + i, y + j, G(v))
    g.r(x, y, w, 1, G(hi + 26)); g.r(x, y, 1, h, G(hi + 18)); g.r(x, y + h - 1, w, 1, G(lo - 34)); g.r(x + w - 1, y, 1, h, G(lo - 30)); g.r(x + 1, y + h - 2, w - 2, 1, G(lo - 16))
    for b in (y, y + h - 1): g.p[x + (w - 1 if free else 0), b] = (0, 0, 0, 0)  # زاويتا الطرف الحر وحدهما، فلا فجوة عند الكعب


def groove(g, x, y, h):  # مفصل الغلاف عند الكعب
    g.r(x, y, 1, h, G(84)); g.r(x + 1, y, 2, h, G(104)); g.r(x + 3, y, 1, h, G(156))


def frame(g, x, y, w, h, c, d): g.box(x, y, w, h, c); g.r(x + 1, y + h, w, 1, d); g.r(x + w, y + 1, 1, h, d)


def hard(g):
    board(g, 0, 0, W, H, 118, 136, 3); groove(g, 143, 1, H - 2)
    frame(g, 9, 10, 126, 202, R(128), R(70)); frame(g, 13, 14, 118, 194, R(104), G(96))
    for sx, sy, x, y in ((1, 1, 9, 10), (-1, 1, 134, 10), (1, -1, 9, 211), (-1, -1, 134, 211)):
        for k in range(12):
            for m in range(12 - k): g.px(x + sx * k, y + sy * m, R(150 if k + m == 11 else 128 if (k + m) % 3 else 108))
    frame(g, 32, 54, 80, 42, R(128), R(70)); g.r(33, 55, 78, 40, G(106))
    for y, w in ((64, 54), (71, 62), (82, 34)): g.r(72 - w // 2, y, w, 2, R(150)); g.r(72 - w // 2, y + 2, w, 1, R(84))
    for a in range(-8, 9):
        b = 8 - abs(a); g.r(72 - b, 158 + a, b * 2 + 1, 1, R(138 if a < 0 else 112))
    g.r(70, 156, 5, 5, G(112))


def quran(g):
    board(g, 0, 0, W, H, 116, 134, 5); groove(g, 143, 1, H - 2)
    frame(g, 7, 8, 130, 206, R(128), R(70)); g.r(9, 10, 126, 6, R(112)); g.r(9, 206, 126, 6, R(112)); g.r(9, 10, 6, 202, R(112)); g.r(129, 10, 6, 202, R(112))
    for k in range(0, 126, 6): g.r(10 + k, 12, 3, 2, G(112)); g.r(10 + k, 208, 3, 2, G(112))
    for k in range(0, 196, 6): g.r(11, 14 + k, 2, 3, G(112)); g.r(131, 14 + k, 2, 3, G(112))
    frame(g, 16, 17, 112, 188, R(150), R(80))
    def med(i, j, e):
        t = math.atan2(j - 111, i - 72); m = 0.84 + 0.13 * math.cos(t * 12)
        return None if e > m * m + 0.06 else R(150) if e > m * m - 0.05 else R(116) if e > 0.5 else R(140) if e > 0.44 else G(108) if (i + j) % 4 else R(112)
    g.ell(72, 111, 40, 52, med)
    for y, w in ((104, 30), (111, 38), (118, 24)): g.r(72 - w // 2, y, w, 2, R(160)); g.r(72 - w // 2, y + 2, w, 1, R(90))
    for x, y in ((17, 18), (127, 18), (17, 204), (127, 204)):
        sx = 1 if x < 60 else -1; sy = 1 if y < 100 else -1
        for k in range(22):
            n = int(22 - k - 3 * abs(math.sin(k * 0.7)))
            for m in range(max(0, n)): g.px(x + sx * k, y + sy * m, R(150 if m == n - 1 else 128 if (k + m) % 4 else 104))


def album(g):
    board(g, 0, 0, W, H, 112, 136, 7, 0.28); groove(g, 143, 1, H - 2); frame(g, 6, 7, 132, 208, G(92), G(160))
    for k in range(0, 128, 5): g.r(8 + k, 10, 3, 1, R(128)); g.r(8 + k, 211, 3, 1, R(128))
    for k in range(0, 200, 5): g.r(9, 12 + k, 1, 3, R(128)); g.r(134, 12 + k, 1, 3, R(128))
    g.ell(72, 100, 40, 48, lambda i, j, e: R(150) if e > 0.92 else R(108) if e > 0.84 else G(84) if e > 0.78 else "#d8c8a4" if (i * 3 + j * 5) % 11 else "#ccba92")
    g.ell(60, 92, 7, 8, "#8a7458"); g.ell(84, 94, 7, 8, "#7a664c"); g.ell(60, 116, 12, 14, "#8a7458"); g.ell(84, 117, 12, 13, "#7a664c"); g.ell(72, 104, 5, 6, "#9c866a"); g.ell(72, 121, 8, 9, "#9c866a")


def note(g):
    board(g, 2, 2, 153, 218, 120, 132, 9); g.r(136, 2, 19, 218, R(118)); g.r(136, 2, 1, 218, G(88)); g.r(137, 2, 1, 218, R(150)); g.r(153, 2, 2, 218, R(88))
    for j in range(4, 218, 5): g.r(140, j, 11, 1, R(106))
    frame(g, 28, 44, 82, 48, "#b8ae96", G(88)); g.r(29, 45, 80, 46, "#f6f0de"); g.r(32, 48, 74, 1, "#d8b0a8"); g.r(32, 87, 74, 1, "#d8b0a8")
    for y in (60, 69, 78): g.r(36, y, 66, 1, "#a8b4c4")
    g.r(62, 56, 38, 2, "#4a4a60"); g.r(70, 65, 30, 2, "#4a4a60")
    for x, y in ((2, 2), (2, 219)):
        s = 1 if y < 9 else -1
        for k in range(5):
            for m in range(5 - k): g.p[x + k, y + s * m] = (0, 0, 0, 0)
    g.line(9, 196, 30, 210, G(108)); g.line(14, 192, 22, 196, G(150))


def dish(g):
    g.r(15, 49, 124, 102, "#e8d4b0"); g.r(15, 120, 124, 31, "#a87848"); g.r(15, 120, 124, 1, "#c89a64")
    g.ell(77, 114, 40, 15, "#f4f0e6"); g.ell(77, 111, 33, 11, "#c8643c"); g.ell(68, 108, 10, 5, "#e0a040"); g.ell(88, 112, 8, 4, "#5a8a44"); g.ell(77, 105, 6, 3, "#f0d080")


def dress(g):  # فستان على مانيكان، ومقص وشريط قياس
    g.r(15, 49, 124, 102, "#f0e4dc"); g.r(15, 140, 124, 11, "#c8b09c")
    for j in range(60, 134):
        w = 9 if j < 66 else 13 if j < 84 else 10 if j < 92 else 10 + (j - 92) * 0.55; x = int(77 - w); n = int(w * 2)
        g.r(x, j, n, 1, R(128)); g.r(x, j, 2, 1, R(160)); g.r(x + n - 3, j, 3, 1, R(88))
        if j > 94: g.r(77 - int(w * 0.4), j, 1, 1, R(96)); g.r(77 + int(w * 0.35), j, 1, 1, R(96))
    g.r(74, 53, 6, 7, "#b08c6c"); g.r(68, 90, 19, 3, "#f8f0e0"); g.r(76, 134, 2, 10, "#6a4a34"); g.r(68, 144, 18, 2, "#6a4a34")
    g.line(108, 70, 124, 104, "#70747c", t=2); g.line(124, 70, 108, 104, "#9a9ea6", t=2); g.ell(107, 108, 5, 6, lambda i, j, e: "#a8342a" if e > 0.4 else None); g.ell(125, 108, 5, 6, lambda i, j, e: "#a8342a" if e > 0.4 else None)
    for k in range(70): y = 126 + round(5 * math.sin(k * 0.16)); g.r(18 + k // 2, y, 1, 5, "#e8c040"); g.r(18 + k // 2, y, 1, 2 if k % 6 == 0 else 1, "#4a3a20")


def telly(g):  # تلفاز بهوائي
    g.r(15, 49, 124, 102, "#31405c"); g.r(15, 132, 124, 19, "#6a4a34"); g.r(15, 132, 124, 1, "#8a6444")
    g.line(77, 72, 58, 53, "#b8bcc4"); g.line(77, 72, 98, 53, "#b8bcc4"); g.r(38, 72, 78, 56, "#7a5234"); g.r(38, 72, 78, 2, "#a07448"); g.r(38, 126, 78, 2, "#4a2e1c"); g.r(44, 78, 54, 44, "#1c2028")
    for k, c in enumerate(("#e8e4da", "#d8c040", "#48a8b0", "#58a050", "#a85098", "#c04838", "#3850a0")): g.r(47 + k * 7, 81, 7, 38, c)
    for y in (84, 96): g.ell(107, y, 4, 4, lambda i, j, e: "#d8c8a0" if e < 0.6 else "#8a7448")
    for y in range(106, 120, 3): g.r(103, y, 9, 1, "#4a2e1c")
    g.r(46, 128, 6, 5, "#4a2e1c"); g.r(102, 128, 6, 5, "#4a2e1c")


def mag(g, pic):
    board(g, 3, 4, 152, 214, 124, 130, 11, 0.04); g.r(151, 5, 1, 212, G(100)); g.r(4, 5, 147, 30, R(128)); g.r(4, 35, 147, 1, R(80)); g.r(4, 5, 147, 1, R(170))
    for x, w in ((20, 16), (40, 22), (66, 12), (82, 26), (112, 18)): g.r(x, 12, w, 13, G(54)); g.r(x + 3, 17, max(2, w - 8), 3, R(128))
    g.r(14, 48, 126, 104, G(92)); pic(g)
    for y, w in ((162, 92), (170, 70), (184, 54), (192, 60), (200, 40)): g.r(140 - w, y, w, 3 if y < 175 else 2, G(50))
    g.r(12, 184, 30, 24, "#fbfaf4")
    for k in range(0, 26, 2): g.r(14 + k, 186, 1 + k % 3 // 2, 17, "#2a2a30")


def news(g):
    P = "#e6e0d0"; r = random.Random(4); g.r(3, 4, 152, 214, P)
    for _ in range(700): g.px(r.randrange(3, 155), r.randrange(4, 218), "#dcd5c2")
    g.r(3, 217, 152, 1, "#b8b09a"); g.r(3, 4, 1, 214, "#f4f0e4"); I = "#3a3834"
    for x, w in ((24, 22), (50, 14), (68, 30), (102, 12), (118, 18)): g.r(x, 11, w, 11, I); g.r(x + 3, 15, max(2, w - 8), 3, P)
    g.r(10, 27, 138, 1, I); g.r(10, 29, 138, 1, "#8a8478"); g.r(40, 36, 108, 5, I); g.r(70, 45, 78, 5, I)
    g.r(10, 57, 66, 52, "#8a8478"); g.r(11, 58, 64, 30, "#b8b2a2"); g.r(11, 88, 64, 20, "#6a665c"); g.r(20, 74, 16, 24, "#5a564e"); g.r(40, 68, 20, 30, "#4a463e"); g.r(62, 78, 10, 20, "#625e54")
    for j in range(76, 94, 6): g.r(43, j, 4, 3, "#c8c2b0"); g.r(52, j, 4, 3, "#c8c2b0")
    def col(x, y0, y1):
        for y in range(y0, y1, 4): w = 42 if r.random() < 0.8 else r.randrange(16, 38); g.r(x + 42 - w, y, w, 1, "#77736a")
    col(106, 57, 212); col(58, 116, 212); col(10, 116, 176); g.box(10, 180, 42, 32, I); g.r(14, 186, 34, 4, I); g.r(20, 196, 22, 2, "#77736a"); g.r(24, 202, 14, 2, "#77736a")


def folder(g):
    board(g, 2, 4, 153, 216, 122, 133, 13, 0.07); g.r(20, 0, 44, 5, G(132)); g.r(20, 0, 44, 1, G(160)); g.r(26, 2, 30, 1, G(84)); g.r(150, 5, 1, 214, G(100)); g.r(147, 5, 1, 214, G(112))
    g.r(36, 30, 76, 26, "#f4eedc"); g.box(36, 30, 76, 26, "#b0a488"); g.r(50, 38, 54, 2, "#4a4a60"); g.r(66, 45, 38, 2, "#4a4a60")
    g.ell(40, 182, 15, 11, lambda i, j, e: G(112) if 0.7 < e < 1 and (i + j) % 7 else None)  # أثر فنجان


def inner(g, x, y, w, h, rim, seed, dots):  # باطن الغلاف: طيّة القماش حول ورقة البطانة
    board(g, x, y, w, h, 116, 130, seed, free=1); a, b, c, d = x, y + rim, w - rim, h - rim * 2; r = random.Random(seed)
    for j in range(d):
        for i in range(c):
            v = 214 if dots and ((i % 12 == 5 and j % 12 in (4, 5, 6)) or (j % 12 == 5 and i % 12 in (4, 5, 6))) else 198 if dots and i % 12 == 11 and j % 12 == 11 else 204 if r.random() < 0.94 else 199
            g.px(a + i, b + j, G(v))
    g.r(a, b, c, 1, G(168)); g.r(a + c - 1, b, 1, d, G(176)); g.r(a, b + d - 1, c, 1, G(224))
    for k, v in ((0, 128), (1, 150), (2, 166), (3, 178), (5, 188)): g.r(a + k, b, 1 if k < 3 else 2, d, G(v))


def news_in(g):
    r = random.Random(8); g.r(0, 4, 153, 214, "#e2dccb")
    for _ in range(900): g.px(r.randrange(0, 153), r.randrange(4, 218), "#d6cfbc")
    g.r(0, 217, 153, 1, "#b8b09a")
    for k, v in ((0, "#a8a08a"), (1, "#c0b8a2"), (2, "#d0c8b4")): g.r(k, 4, 1, 214, v)


def main():
    os.makedirs(os.path.join(ROOT, REL), exist_ok=True); J = os.path.join(ROOT, "pics.json"); P = json.load(open(J, encoding="utf8")); fn = {}
    SOFT = lambda g: inner(g, 0, 4, 153, 214, 0, 25, 0)
    L = {"hard": (hard, lambda g: inner(g, 0, 0, W, H, 6, 21, 1)), "quran": (quran, lambda g: inner(g, 0, 0, W, H, 6, 22, 1)), "album": (album, lambda g: inner(g, 0, 0, W, H, 7, 23, 0)),
         "note": (note, lambda g: inner(g, 0, 2, 155, 218, 3, 24, 0)), "mag": (lambda g: mag(g, dish), SOFT), "sew": (lambda g: mag(g, dress), SOFT), "tvg": (lambda g: mag(g, telly), SOFT), "news": (news, news_in), "folder": (folder, lambda g: inner(g, 0, 2, 155, 218, 1, 26, 0))}
    N = {"hard": "hardcover", "quran": "quran", "album": "photo_album", "note": "notebook", "mag": "magazine_kitchen", "sew": "magazine_sewing", "tvg": "magazine_tv", "news": "newspaper", "folder": "folder"}
    for k in L:
        for s, f in zip(("o", "i"), L[k]):
            g = K.C(W, H, 0, 0); f(g); p = REL + N[k] + ("_cover.png" if s == "o" else "_inside.png"); g.im.save(os.path.join(ROOT, p), optimize=True)
            if s == "i" and k in ("sew", "tvg"): fn[k + "|i"] = "mag|i"; os.remove(os.path.join(ROOT, p)); continue  # باطن واحد للمجلات
            if p not in P["files"]: P["files"].append(p)
            fn[k + "|" + s] = [P["files"].index(p), 0, 0, W, H, 0, 0, W, H]
    P["fn"]["bkCover"] = fn; d = lambda o: json.dumps(o, ensure_ascii=False, separators=(",", ":"))
    open(J, "w", encoding="utf8").write('{"packs":%d,"files":%s,\n"fn":{\n' % (P["packs"], d(P["files"])) + ",\n".join(d(k) + ":" + d(v) for k, v in P["fn"].items()) + "\n}}")


if __name__ == "__main__":
    main()
