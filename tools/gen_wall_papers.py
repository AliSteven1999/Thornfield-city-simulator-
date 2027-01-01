#!/usr/bin/env python3
"""ما رُسم باليد على أوراق ملصوقة على الجدران: حبر وحده على ورقة بيضاء (150×212)، فالورقة نفسها ورقة اللعبة"""
import json, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gen_kit_home as K

ROOT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "Thornfield")
REL = "close_ups/papers/"
W, H = 150, 212
INK, BLU, RED = "#3a3a58", "#2c4c8c", "#a8342a"


def cell(g):  # خلية قشرة البصل كما رأتها كيمي
    g.ell(75, 92, 46, 40, lambda i, j, e: "#3f7036" if e > 0.95 else "#6a9a54" if e > 0.87 else "#e2f0d0" if (i + j) % 9 else "#d2e4bc")
    g.ell(88, 86, 15, 14, lambda i, j, e: "#5a3a7a" if e > 0.84 else "#d0bce0" if (i * 3 + j) % 7 else "#b89ccc"); g.ell(89, 87, 4, 4, "#4a2a6a")
    for x, y in ((50, 78), (56, 108), (76, 118), (100, 110), (66, 66), (42, 95)):
        g.ell(x, y, 6, 4, lambda i, j, e: "#2f7a34" if e > 0.7 else "#58aa50"); g.r(x - 3, y, 6, 1, "#2f7a34")
    g.line(98, 76, 112, 46, INK); g.line(56, 112, 42, 146, INK); g.line(44, 62, 36, 46, INK)


def graph(g):  # ما وفّره كيت شهرًا بعد شهر
    for k in range(5): g.r(20, 66 + k * 22, 112, 1, "#c4d0dc")
    g.r(18, 52, 2, 112, INK); g.r(18, 162, 116, 2, INK)
    for k in range(8): g.r(34 + k * 14, 164, 1, 4, INK)
    P = ((20, 157), (40, 154), (58, 145), (76, 142), (92, 116), (108, 94), (122, 76), (132, 70))
    for a, b in zip(P, P[1:]): g.line(a[0], a[1], b[0], b[1], RED); g.line(a[0], a[1] + 1, b[0], b[1] + 1, RED)
    for x, y in P: g.r(x - 1, y - 1, 4, 4, RED)


def face(g):
    for a in range(1500):
        t = a / 1500 * math.tau; k = 1 + 0.012 * math.sin(t * 5); g.r(74 + math.cos(t) * 46 * k, 96 + math.sin(t) * 46 * k, 2, 2, "#6e3a30")
    for x in (58, 90): g.ell(x, 84, 4, 6, "#6e3a30")
    for i in range(44): g.r(54 + i, 118 - i // 14, 1, 2, "#6e3a30")


def sky(g):  # ثلاث كوكبات بالقلم الأزرق، والنجم نقطة بأربعة أطراف
    for L in (((18, 44), (38, 36), (54, 46), (72, 54), (76, 70), (102, 74), (108, 54)), ((18, 130), (38, 116), (52, 138), (70, 126), (88, 144)), ((104, 118), (120, 102), (136, 110), (132, 132), (110, 136), (104, 118))):
        for a, b in zip(L, L[1:]): g.line(a[0], a[1], b[0], b[1], "#8a9cc8")
        for x, y in L: g.r(x - 3, y, 7, 1, BLU); g.r(x, y - 3, 1, 7, BLU); g.r(x - 1, y - 1, 3, 3, BLU)
    g.ell(128, 62, 11, 11, lambda i, j, e: None if math.hypot(i - 123, j - 58) < 10 else "#5a6a9a")


def main():
    J = os.path.join(ROOT, "pics.json"); P = json.load(open(J, encoding="utf8")); fn = {}
    for k, f in (("cell", cell), ("graph", graph), ("face", face), ("sky", sky)):
        g = K.C(W, H, 0, 0); f(g); p = REL + "drawn_%s.png" % k; bb = g.im.getbbox(); im = g.im.crop(bb); im.save(os.path.join(ROOT, p), optimize=True)
        if p not in P["files"]: P["files"].append(p)
        fn[k] = [P["files"].index(p), 0, 0, im.width, im.height, bb[0], bb[1], W, H]
    P["fn"]["tpPic"] = fn; d = lambda o: json.dumps(o, ensure_ascii=False, separators=(",", ":"))
    open(J, "w", encoding="utf8").write('{"packs":%d,"files":%s,\n"fn":{\n' % (P["packs"], d(P["files"])) + ",\n".join(d(k) + ":" + d(v) for k, v in P["fn"].items()) + "\n}}")


if __name__ == "__main__":
    main()
