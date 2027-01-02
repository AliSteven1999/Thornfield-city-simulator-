#!/usr/bin/env python3
"""يرسم استقبال مستشفى الرحمة صورًا في Thornfield/furniture/hospital/reception ويسجّلها في pics.json (المجموعة hrcF)،
   وأغراضه الجديدة في Thornfield/items/reception. ما له مثيل في اللعبة يأخذ صورته نفسها (SAME).
   python3 tools/gen_mercy_reception.py      ثم  node tools/pack_sprites.js
كل وحدة من وحدات اللعبة 8 بكسلات. مرساة القطعة منتصف أسفل واجهتها."""
import json, math, os, random
from PIL import Image
import gen_kit_home as K
import gen_mercy_room as M
from gen_kit_home import C, sh, q, ramp, noise, vnoise, nz, txH, plank, piece, scrawl, hexc, S
from gen_mercy_room import brass, pull, bay, hole, top

ROOT = K.ROOT
REL = "furniture/hospital/reception/"
IREL = "reception/"
K.OUT = os.path.join(ROOT, REL); K.REL = REL; K.SPR.clear()
save = K.save
ASH = "#c69a62"; DRK = "#8a5c34"; SGE = "#7fa08c"; PIN = "#2f6b50"; STL = "#8c979e"; RED = "#b8382e"; CRM = "#ece4cc"
ORG, TEA, GLD, MAR = "#c86a2a", "#2a6a5a", "#e0b048", "#8a3430"


# ======================= أدوات =======================
def steel(g, x, y, w, h, c=STL, vert=True):  # أنبوب معدن: لمعة في ثلثه وظل في حافته
    n = w if vert else h
    for j in range(int(h)):
        for i in range(int(w)):
            t = (i if vert else j) / max(1, n - 1); k = 0.42 if 0.15 < t < 0.45 else -0.38 if t > 0.8 else -0.2 if t == 0 else 0.02
            g.px(x + i, y + j, sh(c, q(k)))


def enamel(g, x, y, w, h, c, seed, k0=0.0):  # طلاء لامع بتموّج خفيف وحافة مضيئة وأخرى داكنة
    for j in range(int(h)):
        for i in range(int(w)):
            k = k0 + (0.34 if j == 0 or i == 0 else -0.34 if j == h - 1 or i == w - 1 else 0.14 if i == 1 and j > 1 else 0) + (vnoise(i / 24.0, j / 9.0, seed) - 0.5) * 0.16
            if txH(i, j, seed) > 0.992: k -= 0.16
            g.px(x + i, y + j, sh(c, q(k)))


def fabric(g, x, y, w, h, st, k0=0.0, puff=1):  # أقمشة فونمي: ثلاث نقشات منسوجة بألوان صريحة
    for j in range(int(h)):
        for i in range(int(w)):
            e = min(i, w - 1 - i, j, h - 1 - j)
            if st == 0:  # شرائط كنتي: مربعات متبادلة بخطوط عرضية وطولية
                a, b = i // 9, j // 9
                c = (ORG if (i % 9) not in (0, 8) else "#3a2430") if (a + b) % 2 else (GLD if j % 3 else TEA)
                if (a + b) % 2 and 3 <= i % 9 <= 5 and 3 <= j % 9 <= 5: c = GLD
            elif st == 1:  # معيّنات
                d = abs((i + 7) % 14 - 7) + abs((j + 6) % 12 - 6) * 1.1; c = TEA if d > 6.4 else CRM if d > 5 else GLD if d > 2.6 else MAR
            else:  # أمواج
                v = (j + int(2.6 * math.sin(i / 3.4)) + 40) % 12; c = "#2c4c78" if v < 4 else CRM if v < 5 else ORG if v < 9 else "#e8c87a" if v < 10 else "#2c4c78"
            k = k0 + (0.05 if (i + j) % 2 else -0.05) + (vnoise(i / 8.0, j / 6.0, st + 3) - 0.5) * 0.24
            if puff: k += -0.4 if e == 0 else 0.2 if e < 3 and j < h / 2 else -0.2 if e < 3 else 0
            g.px(x + i, y + j, sh(c, q(k)))


def marble(g, x, y, w, h, seed):  # سطح تيرازو فاتح بحصى ملون، من خامة الأرض نفسها لكن أدق
    R = random.Random(seed)
    for j in range(h):
        for i in range(w):
            k = (vnoise(i / 30.0, j / 14.0, seed) - 0.5) * 0.14 + (0.22 if j == 0 or i == 0 else -0.22 if i == w - 1 else 0); g.px(x + i, y + j, sh("#e6e0cc", q(k)))
    for _ in range(w * h // 46):
        a, b = R.randrange(2, w - 3), R.randrange(2, h - 2); c = R.choice(("#8a9a8c", "#b8a888", "#5f8a74", "#a89c8c", "#c8b898", "#b05a48")); n = R.choice((1, 1, 2, 2, 3))
        g.r(x + a, y + b, n, 1, c)
        if n > 1: g.r(x + a, y + b + 1, n - 1, 1, sh(c, -0.16))


def cross(g, cx, cy, r, ring=True):
    if ring: g.ell(cx, cy, r + 2.4, r + 2.4, lambda i, j, e: sh(PIN, q(0.24 if j < cy else -0.16))); g.ell(cx, cy, r, r, "#f4efdf")
    t = max(2, round(r * 0.36)); L = round(r * 0.72)
    for j in range(-L, L):
        for i in range(-L, L):
            if abs(i + 0.5) < t or abs(j + 0.5) < t: g.px(cx + i, cy + j, sh(RED, q(0.2 if j == -L or (j == -t and abs(i) >= t) else -0.24 if j == L - 1 else 0)))


# ======================= الجدار الشمالي =======================
def wall():  # لياسة كريمية فوق، وتحتها بلاط ميرمية مشطوف بحزام أخضر. 60 وحدة في 29
    W, H = 480, 232; g = C(W, H, 0, 0); P = ramp("#eadfc6"); y1 = H - 88; R = random.Random(8)
    for j in range(y1):
        for i in range(W):
            n = nz(i * 0.03, j * 0.05, 11) * 0.6 + nz(i * 0.16, j * 0.2, 13) * 0.4; h = txH(i, j, 9); f = 1.0 + (0.02 if n > 0.64 else -0.02 if n < 0.34 else 0) + (-0.03 if h > 0.965 else 0.022 if h < 0.03 else 0); f *= 0.92 if j < 4 else 1
            g.px(i, j, tuple(min(255, int(v * f)) for v in P[4]))
    plank(g, 0, 0, W, 5, DRK, 3, knots=0)
    for j in range(12):  # الحزام: بلاط أخضر ضيق بين خطين كريميين
        for i in range(W): g.px(i, y1 + j, sh(CRM, q(0.2 if j in (0, 9) else -0.24 if j in (2, 11) else 0)) if j < 3 or j > 8 else sh(PIN, q(0.3 if j == 3 else -0.3 if j == 8 or i % 24 == 23 else 0.04 + (noise(i // 24, 1, 5) - 0.5) * 0.24)))
    y = y1 + 12; r = 0
    while y < H - 12:  # بلاط طوب 24×12 بوصلات متبادلة
        for i in range(W):
            a = (i + (12 if r % 2 else 0)); cx = a % 24; n = (noise(a // 24, r, 7) - 0.5) * 0.2
            for j in range(12):
                if y + j >= H - 12: break
                k = -0.36 if cx == 23 or j == 11 else 0.34 if j == 0 or cx == 0 else 0.16 if j == 1 and 3 < cx < 14 else n
                g.px(i, y + j, sh("#a9c2ae", q(k)))
        y += 12; r += 1
    for _ in range(5): a, b = R.randrange(W), R.randrange(y1 + 20, H - 30); g.line(a, b, a + R.randrange(-7, 8), b + R.randrange(4, 9), "#6c8474")  # شروخ شعرية قليلة
    enamel(g, 0, H - 12, W, 12, PIN, 4); g.r(0, H - 13, W, 1, ramp(PIN)[0]); save("wall", g)


# ======================= المنضدة =======================
def counter():  # واجهتها للمنتظرين: رفّان مفتوحان للمجلات، وبينهما لوح عليه شعار الأرض نفسه
    w, d, H = 17.6, 6.4, 7.6; g = piece(w, d, H, (1, 2, 1, 1)); X, Y, W, T, F = g.X, g.Y, g.W, g.T, g.F; y = Y + T; rm = ramp(ASH); m = 46; x1 = X + m; x2 = X + W - m
    g.r(X, y, W, F, rm[1])
    for k in range((x2 - x1) // 7 + 1):
        a = x1 + k * 7; ww = min(7, x2 - a)
        if ww > 0: plank(g, a, y + 5, ww, F - 13, ASH, 20 + k, vert=True, knots=0, bevel=0, k0=0.06 if k % 2 else -0.06); g.r(a, y + 5, 1, F - 13, rm[6]); g.r(a + ww - 1, y + 5, 1, F - 13, rm[1])
    cross(g, X + W // 2, y + 28, 15)
    for s, x in ((0, X), (1, x2)):
        bay(g, x + 3, y + 7, m - 6, F - 16, ASH, 40 + s * 11, side=3, back=0.34)
        for a in (x, x + m - 4): plank(g, a, y + 4, 4, F - 10, ASH, 60 + a, vert=True, knots=0, k0=0.08)
        plank(g, x, y + 4, m, 4, ASH, 66 + s, knots=0)
    enamel(g, X, y + F - 9, W, 9, PIN, 7); g.r(X, y + F - 10, W, 1, rm[0])
    for i in range(9): a = X + 6 + int(noise(i, 1, 6) * (W - 18)); g.r(a, y + F - 7 + i % 4, 3 + i % 3, 1, ramp(PIN)[6])  # خدوش أحذية
    marble(g, X, Y, W, T, 3); g.tone(X + 46, Y + 30, 38, 9, -0.05)
    for i in range(-2, W + 2):  # حافة السطح: شريط نحاس وتحته ظل
        g.px(X + i, y - 1, "#fbf7ea"); [g.px(X + i, y + j, sh("#d8d0b8", q((0.1, -0.1, -0.3)[j]))) for j in range(3)]; g.px(X + i, y + 3, sh(BR, q(0.3 if i % 23 < 9 else 0))); g.px(X + i, y + 4, sh(BR, -0.4))
    g.tone(X, y + 5, W, 3, -0.3); g.out(); save("counter", g)


BR = M.BRS


def cabinet():  # خزانة الملفات خلف المنضدة: ثلاثة رفوف مطلية بلون الجدار، وبطاقة على حافة كل رف
    w, d, H = 10.6, 5, 16; g = piece(w, d, H, (1, 2, 1, 1)); X, Y, W, T, F = g.X, g.Y, g.W, g.T, g.F; y = Y + T; h = (F - 10) // 3; rm = ramp(SGE)
    g.r(X, y, W, F, rm[0])
    for k in range(3):
        bay(g, X + 2, y + 4 + k * h, W - 4, h, SGE, 300 + k * 9, side=3); a = y + 4 + k * h + h - 4
        g.r(X + W // 2 - 10, a - 1, 20, 6, sh(BR, -0.3)); g.r(X + W // 2 - 9, a, 18, 4, "#f4ecd4"); scrawl(g, X + W // 2 - 7, a + 2, 13, "#3a3a58", 70 + k)
    for x in (X, X + W - 4): plank(g, x, y, 4, F, SGE, 330 + x, vert=True, knots=0)
    plank(g, X - 1, y + F - 6, W + 2, 6, SGE, 341, knots=0, k0=-0.1); top(g, X, Y, W, T, ASH, 350, 2); plank(g, X - 2, y, W + 4, 5, ASH, 355, knots=0); g.tone(X + 4, y + 5, W - 8, 3, -0.3)
    for i, j in ((3, 30), (W - 5, 62), (4, 96)): g.r(X + i - 2, y + j, 2, 3, "#8a6a42")  # طلاء مقشور
    g.out(); save("cab", g)


# ======================= المقاعد =======================
def chair_r():  # كرسي الاستقبال: ظهر خشب منحنٍ وقاعدة دوّارة ووسادة من قماش فونمي
    w, d, H = 7.2, 4.6, 5; g = piece(w, d, H, (1, 6, 1, 1)); X, Y, W, T, F = g.X, g.Y, g.W, g.T, g.F; yb = Y + T + F; cx = X + W // 2
    steel(g, cx - 3, Y + T - 2, 6, F - 8)
    for dx, dy in ((-22, -4), (22, -4), (-13, 0), (13, 0), (0, -7)):
        n = abs(dx) + 1
        for i in range(n): a = cx + (i if dx > 0 else -i); b = yb - 11 + (11 + dy - 4) * i / n; g.r(a, b, 2, 3, sh("#5a646c", q(0.3 if i % 5 == 0 else 0))); g.px(a, b + 2, "#2a3036")
        g.ell(cx + dx, yb + dy - 2, 2.4, 2.2, "#22262c"); g.px(cx + dx - 1, yb + dy - 3, "#7a848c")
    for x in (X + 8, X + W - 12): steel(g, x, Y - 18, 4, 26)
    plank(g, X + 3, Y - 38, W - 6, 26, ASH, 8, knots=1); g.r(X + 3, Y - 38, 2, 2, (0, 0, 0), 0); g.r(X + W - 5, Y - 38, 2, 2, (0, 0, 0), 0); g.r(X + 8, Y - 33, W - 16, 1, ramp(ASH)[6]); g.r(X + 8, Y - 18, W - 16, 1, ramp(ASH)[2])
    fabric(g, X + 2, Y + 1, W - 4, T - 4, 0); plank(g, X + 1, Y + T - 3, W - 2, 5, ASH, 9, knots=0); g.out(); save("chR", g)


def seat_n(st, part):  # مقعد انتظار عند الجدار الجنوبي: ظهره إلينا ووسادته نحو الغرفة
    w, d, H = 7, 4.8, 5; g = piece(w, d, H, (1, 5, 1, 1)); X, Y, W, T, F = g.X, g.Y, g.W, g.T, g.F; yb = Y + T + F
    if part == "c":
        for a in (X + 5, X + W - 9): steel(g, a, Y + T - 4, 4, F + 1)
        fabric(g, X + 2, Y, W - 4, T - 1, st); plank(g, X + 1, Y + T - 2, W - 2, 4, ASH, 14 + st, knots=0)
    for a in (X + 1, X + W - 5): steel(g, a, yb - F - 10, 4, F + 10); g.r(a - 1, yb - 3, 6, 3, "#2a2e34")
    plank(g, X, yb - F - 34, W, 30, ASH, 51 + st * 7, knots=1); g.r(X, yb - F - 34, 2, 2, (0, 0, 0), 0); g.r(X + W - 2, yb - F - 34, 2, 2, (0, 0, 0), 0)
    hole(g, X + W // 2 - 9, yb - F - 28, 18, 5); g.r(X + W // 2 - 10, yb - F - 29, 20, 1, ramp(ASH)[1]); g.r(X + W // 2 - 10, yb - F - 23, 20, 1, ramp(ASH)[6])
    g.r(X + 2, yb - F - 7, W - 4, 2, ramp(ASH)[2]); steel(g, X + 3, yb - 16, W - 6, 4, vert=False); g.out(); save("sn%d_%s" % (st, part), g)


def seat_e(st):  # مقعد انتظار عند الجدار الغربي يواجه الشرق: ظهره حافة رفيعة على اليسار
    w, d, H = 6.6, 7, 5; g = piece(w, d, H, (1, 5, 1, 1)); X, Y, W, T, F = g.X, g.Y, g.W, g.T, g.F; y = Y + T; yb = y + F
    for a in (X + 8, X + W - 10): steel(g, a, y - 2, 4, F); g.r(a - 1, yb - 3, 6, 3, "#2a2e34")
    steel(g, X + 8, yb - 16, W - 14, 4, vert=False)
    fabric(g, X + 7, Y + 2, W - 9, T - 5, st); g.tone(X + 7, Y + 3, 4, T - 7, -0.24); plank(g, X + 5, y - 3, W - 6, 6, ASH, 24 + st, knots=0)
    plank(g, X, Y - 34, 7, T, ASH, 30 + st * 5, vert=True, knots=0, k0=0.14); g.r(X, Y - 34, 2, 2, (0, 0, 0), 0)
    plank(g, X, y - 34, 7, 36, ASH, 33 + st * 5, vert=True, knots=0, k0=-0.12); g.r(X, y - 34, 7, 1, ramp(ASH)[6]); steel(g, X + 1, y + 2, 4, F - 2); g.r(X, yb - 3, 6, 3, "#2a2e34"); g.out(); save("se%d" % st, g)


def kid_stool(c, nm):
    w, d, H = 4, 3.2, 2.8; g = piece(w, d, H, (1, 1, 1, 1)); X, Y, W, T, F = g.X, g.Y, g.W, g.T, g.F; yb = Y + T + F; cx = X + W / 2
    for a in (X + 4, X + W - 8, X + W // 2 - 2): plank(g, a, Y + T - 6, 4, F + (4 if a == X + W // 2 - 2 else 2), ASH, a, vert=True, knots=0)
    g.ell(cx, Y + T / 2 + 4, W / 2, T / 2, sh(c, -0.4)); g.ell(cx, Y + T / 2, W / 2, T / 2, lambda i, j, e: sh(c, q((vnoise(i / 7.0, j / 5.0, 3) - 0.5) * 0.18 + (0.34 if e > 0.84 and j < Y + T / 2 else -0.24 if e > 0.86 else 0.05)))); g.ell(cx - 5, Y + T / 2 - 3, 4, 1.6, sh(c, 0.3)); g.out(); save(nm, g)


# ======================= الطاولات والصناديق =======================
def legs_table(g, c, lx, lw=5, rail=7, seed=0):
    X, Y, W, T, F = g.X, g.Y, g.W, g.T, g.F; y = Y + T
    plank(g, X + 3, y + 3, W - 6, rail, c, 70 + seed, knots=0, k0=-0.16)
    for x in lx: plank(g, x, y + 3, lw, F - 3, c, 80 + x + seed, vert=True, knots=0)


def low_table():  # طاولة المجلات: لوحان عريضان بشق بينهما، وحلقات أكواب قديمة
    w, d, H = 17, 5.4, 4.4; g = piece(w, d, H, (1, 1, 1, 1)); X, Y, W, T, F = g.X, g.Y, g.W, g.T, g.F; legs_table(g, DRK, (X + 4, X + W - 9)); h = T // 2
    for k in range(2): plank(g, X, Y + k * h, W, h, ASH, 90 + k, knots=2, k0=0.06); g.r(X, Y + k * h + h - 1, W, 1, ramp(ASH)[1])
    for cx, cy, r in ((X + 44, Y + 12, 4), (X + 92, Y + 30, 4)): g.ell(cx, cy, r, r * 0.7, lambda i, j, e: ramp(ASH)[2] if 0.6 < e < 0.95 and (i + j) % 4 else None)
    plank(g, X - 1, Y + T - 1, W + 2, 5, ASH, 96, knots=0); g.tone(X + 9, Y + T + 4, W - 18, 2, -0.3); g.out(); save("low", g)


def side_table():
    w, d, H = 5.8, 5.4, 5; g = piece(w, d, H, (1, 1, 1, 1)); X, Y, W, T, F = g.X, g.Y, g.W, g.T, g.F; legs_table(g, DRK, (X + 2, X + W - 6), 4); plank(g, X + 4, Y + T + 24, W - 8, 4, DRK, 99, knots=0)
    top(g, X, Y, W, T, ASH, 101, 2); plank(g, X - 1, Y + T - 1, W + 2, 5, ASH, 104, knots=0); g.out(); save("side", g)


def stand():  # حامل النبتة: إطار حديد بأرجل منفرجة ولوح خشب
    w, d, H = 5.8, 5, 3.6; g = piece(w, d, H, (1, 1, 1, 1)); X, Y, W, T, F = g.X, g.Y, g.W, g.T, g.F; y = Y + T
    for x, s in ((X + 4, -1), (X + W - 8, 1)):
        for j in range(F + 1): g.r(x + s * j * 0.14, y + j - 1, 4, 1, sh("#4a5058", q(0.3 if j % 7 == 0 else 0))); g.px(x + s * j * 0.14, y + j - 1, "#8a949c")
    steel(g, X + 4, y + 12, W - 8, 3, "#4a5058", False); top(g, X, Y, W, T, DRK, 111, 3); plank(g, X - 1, y - 1, W + 2, 5, DRK, 114, knots=0); g.ell(X + W / 2 + 6, Y + 26, 7, 4, lambda i, j, e: ramp(DRK)[2] if e > 0.7 else None); g.out(); save("stand", g)


def kid_table():  # سطح فيروزي خُربش عليه بالألوان، وأرجل كل منها بلون
    w, d, H = 10, 5, 3.6; g = piece(w, d, H, (1, 1, 1, 1)); X, Y, W, T, F = g.X, g.Y, g.W, g.T, g.F; y = Y + T; c = "#58aaa0"
    plank(g, X + 3, y + 3, W - 6, 6, "#e0b048", 120, knots=0, k0=-0.1)
    for x, k in ((X + 2, "#c8483a"), (X + W - 7, "#3a6ab0")): enamel(g, x, y + 3, 5, F - 3, k, x)
    enamel(g, X, Y, W, T, c, 9); R = random.Random(5)
    for k, cc in enumerate(("#c8483a", "#e8d070", "#3a5a9a", "#f0f0e0")):
        x, yy = X + 8 + k * 17, Y + 7 + (k * 13) % 22
        for i in range(16): x += R.choice((1, 1, 0, -1)); yy += R.choice((-1, 0, 1)); g.px(max(X + 3, min(X + W - 4, x)), max(Y + 3, min(Y + T - 4, yy)), cc)
    enamel(g, X - 1, y - 1, W + 2, 5, c, 10, -0.14); g.tone(X + 7, y + 4, W - 14, 2, -0.3); g.out(); save("kid", g)


def crate():  # صندوق الألعاب: مفتوح من فوق، على وجهه شمس
    w, d, H = 10, 4.8, 4.4; g = piece(w, d, H, (1, 1, 1, 1)); X, Y, W, T, F = g.X, g.Y, g.W, g.T, g.F; y = Y + T; c = "#e0a83c"
    plank(g, X, Y, W, T, c, 130, knots=0, k0=0.1); plank(g, X + 4, Y + 4, W - 8, T - 8, c, 131, knots=1, bevel=0, k0=-0.2); g.r(X + 4, Y + 4, W - 8, 2, ramp(c)[0])
    for j, k in ((6, -0.36), (8, -0.26), (10, -0.14)): g.tone(X + 4, Y + j, W - 8, 2, k)
    g.tone(X + 4, Y + 4, 3, T - 8, -0.3)
    for k in range(2): plank(g, X, y + k * (F // 2), W, F // 2 + (F % 2 if k else 0), c, 134 + k, knots=1, k0=-0.02)
    cx, cy = X + W // 2, y + F // 2
    for k in range(12): a = k * math.tau / 12; g.line(cx + math.cos(a) * 9, cy + math.sin(a) * 9, cx + math.cos(a) * 13, cy + math.sin(a) * 13, "#f6ecc8")
    g.ell(cx, cy, 7, 7, "#f6ecc8"); g.ell(cx, cy, 5.4, 5.4, "#d8603a"); [g.px(cx + i, cy - 1, "#3a2018") for i in (-3, 2)]; [g.px(cx + i, cy + 2 + (abs(i) < 2), "#3a2018") for i in range(-3, 3)]
    for x in (X + 12, X + W - 24): g.r(x, y + 9, 12, 5, "#3a2418"); g.r(x, y + 13, 12, 1, ramp(c)[7])  # مقبضان محفوران
    g.out(); save("crate", g)


def bin_(n):  # سلة مهملات مطلية بالمينا
    w, d, H = 4.4, 3.4, 5.4; g = piece(w, d, H, (1, 1, 1, 1)); X, Y, W, T, F = g.X, g.Y, g.W, g.T, g.F; cx = X + W / 2; cy = Y + T / 2; c = "#dfe4dc"
    for j in range(F):
        hw = W / 2 - j / F * 2.4
        for i in range(int(-hw), int(hw) + 1):
            u = i / hw; yy = cy + j + math.sqrt(max(0, 1 - u * u)) * T / 2 * (1 - j / F * 0.12); k = 0.34 * math.exp(-((u + 0.45) / 0.18) ** 2) - 0.4 * max(0, u - 0.2) - (0.2 if u < -0.88 else 0); cc = PIN if 8 <= j < 13 else c
            g.px(cx + i, yy, sh(cc, q(k))); g.px(cx + i, yy + 1, sh(cc, q(k - 0.2)))
    g.ell(cx, cy, W / 2 + 0.6, T / 2 + 0.6, lambda i, j, e: sh(c, q(0.3 if j < cy else -0.06)) if e > 0.72 else "#23282a"); R = random.Random(n + 6)
    for k in range(n * 3): x = cx + R.uniform(-8, 8); yy = cy + R.uniform(-4, 4) - n; g.ell(x, yy, 3.8, 3, sh(R.choice(("#f0ead8", "#e8f0f0", "#e8d070")), q(R.choice((-0.2, 0, 0.16))))); g.px(x - 1, yy, "#a8a090")
    g.out(); save("bin%d" % n, g)


# ======================= الأرقام =======================
def post(on):  # جهاز الأرقام: قوقعة حمراء على عمود، ويتدلى منها لسان ورق ما بقيت اللفة
    w, d, H = 3.4, 2.6, 9; g = piece(w, d, H, (1, 2, 1, 1)); X, Y, W, T, F = g.X, g.Y, g.W, g.T, g.F; yb = Y + T + F; cx = X + W / 2
    g.ell(cx, yb - 7, 13, 6.4, "#22282c"); g.ell(cx, yb - 9, 13, 6.4, lambda i, j, e: sh("#5a646c", q(0.3 if e > 0.84 and j < yb - 9 else -0.1))); steel(g, cx - 3, Y + 18, 6, F + T - 30)
    b = Y + 8
    g.ell(cx + 1, b + 2, 13, 13, "#5a1612"); g.ell(cx, b, 13, 13, lambda i, j, e: sh(RED, q(0.34 if e > 0.8 and i + j < cx + b else -0.34 if e > 0.84 else 0.16 if math.hypot(i - cx + 5, j - b + 5) < 3 else 0.02)))
    g.ell(cx, b, 6.4, 6.4, "#f2ead4"); cross(g, int(cx), int(b), 6, False)
    g.r(cx + 4, b + 7, 11, 6, sh(RED, -0.12)); g.r(cx + 4, b + 7, 11, 1, sh(RED, 0.34)); g.r(cx + 5, b + 11, 9, 2, "#1c0c0c")
    if on: g.r(cx + 6, b + 12, 7, 9, "#f6f1e0"); g.r(cx + 6, b + 12, 7, 1, "#b8b09a"); g.r(cx + 7, b + 15, 5, 1, RED); g.r(cx + 7, b + 17, 4, 1, "#4a4a58"); [g.px(cx + 6 + i, b + 21, "#f6f1e0") for i in range(0, 7, 2)]
    g.out(); save("post%d" % on, g)


SEG = {"0": "abcdef", "1": "bc", "2": "abged", "3": "abgcd", "4": "fgbc", "5": "afgcd", "6": "afgedc", "7": "abc", "8": "abcdefg", "9": "abcdfg"}


def sign():  # لوحة الرقم: علبة معدنية سوداء بإطار أخضر، وثلاث خانات مضيئة
    W, H = 84, 42; g = C(W + 4, H + 4, W // 2 + 2, H + 2); enamel(g, 2, 2, W, H, PIN, 6)
    for j in range(H - 10):
        for i in range(W - 10): g.px(7 + i, 7 + j, "#0e1412" if (i + j) % 2 else "#121a16")
    g.r(7, 7, W - 10, 2, "#050807"); g.r(7, 7, 2, H - 10, "#050807")
    for k in range(3): seg(g, 22 + k * 17, 12, "8", "#26302a")
    for x in (4, W - 1): g.ell(x + 0.5, 4.5, 1.2, 1.2, "#d8c890"); g.ell(x + 0.5, H - 0.5, 1.2, 1.2, "#d8c890")
    g.out(); save("sign", g)
    for n in "0123456789": g = C(14, 24, 0, 0); seg(g, 0, 0, n, "#ff5a3a"); save("n" + n, g)


def seg(g, x, y, n, c):
    L = {"a": (2, 0, 8, 2), "g": (2, 10, 8, 2), "d": (2, 20, 8, 2), "f": (0, 2, 2, 8), "b": (10, 2, 2, 8), "e": (0, 12, 2, 8), "c": (10, 12, 2, 8)}
    for s in SEG[n]: a, b, w, h = L[s]; g.r(x + a, y + b, w, h, c); g.r(x + a, y + b, w if w > h else 1, 1 if w > h else h, sh(c, 0.24))


def cups(n):  # أنبوب أكواب الورق على جنب البرّادة
    g = C(13, 50, 6, 49); g.r(3, 4, 8, 34, "#8a9aa0"); g.r(4, 5, 6, 32, "#c8d8dc"); g.r(4, 5, 2, 32, "#e8f4f6"); g.r(2, 2, 10, 3, "#5a666c"); g.r(2, 2, 10, 1, "#a8b4ba"); g.r(2, 37, 10, 2, "#5a666c")
    for k in range(n * 5): yy = 35 - k * 2; g.r(4, yy, 6, 1, "#f8f6ee"); g.r(4, yy + 1, 6, 1, "#b8c4c0")
    if n: g.r(4, 39, 6, 6, "#f4f0e4"); g.r(3, 45, 8, 1, "#d8d2c0"); g.r(5, 41, 4, 1, PIN)
    g.out(); save("cups%d" % n, g)


# ======================= الأرض =======================
def rug():  # سجادة الأطفال: قرص شمس وحوله دوائر ملونة
    W, H = 24 * S, 15 * S; g = C(W, H, W // 2, H)
    for j in range(H):
        for i in range(W):
            x = (i + 0.5 - W / 2) / (W / 2); y = (j + 0.5 - H / 2) / (H / 2); r = math.hypot(x, y); a = math.atan2(y, x)
            if r > 1: continue
            if r > 0.9: c = "#2c5a78"
            elif r > 0.86: c = CRM
            elif r > 0.62: c = ("#d8704a", "#e0b048", "#58a088", "#5a88b8", "#c86a88", "#8ab060")[int((a + math.pi) / math.tau * 12) % 6]
            elif r > 0.58: c = CRM
            elif r > 0.3: c = "#e8c868" if math.cos(a * 12) > 1 - (0.58 - r) * 5 else "#7ab0c8"
            else: c = "#e8a83c"
            k = (-0.07 if (i + j) % 2 else 0.04) + (vnoise(i / 9.0, j / 7.0, 4) - 0.5) * 0.22 + (-0.26 if r > 0.985 else 0); g.px(i, j, sh(c, q(k)))
    for dx in (-9, 7): g.r(W // 2 + dx, H // 2 - 5, 3, 4, "#5a3018")
    for i in range(-8, 9): g.r(W // 2 + i, H // 2 + 4 + int(2.6 * (1 - (i / 8.0) ** 2)), 1, 2, "#5a3018")
    save("rug", g)


def mat():  # ممسحة الأرجل عند الباب: ليف مضلّع بإطار مطاط
    W, H = 8 * S, 15 * S; g = C(W, H, W // 2, H)
    for j in range(H):
        for i in range(W):
            e = min(i, W - 1 - i, j, H - 1 - j)
            if e < 4: k, c = (0.24 if e == 1 else -0.3 if e in (0, 3) else 0), "#2c3230"
            else: k, c = (0.1 if (i // 2) % 2 else -0.16) + (txH(i, j, 3) - 0.5) * 0.3 + (0.16 if vnoise(i / 14.0, j / 16.0, 2) > 0.62 else 0), "#4a6a52" if min(i, W - 1 - i, j, H - 1 - j) > 8 else "#7a8a62"
            g.px(i, j, sh(c, q(k)))
    save("mat", g)


# ======================= الأغراض =======================
def donbox():  # صندوق التبرع: خشب وشق للنقود وقلب محفور
    g = C(38, 36, 19, 35); plank(g, 2, 2, 34, 12, ASH, 5, knots=0, k0=0.1); g.r(11, 6, 16, 3, "#1c1018"); g.r(11, 9, 16, 1, ramp(ASH)[7]); plank(g, 2, 13, 34, 22, ASH, 6, knots=1, k0=-0.08); g.r(2, 13, 34, 1, ramp(ASH)[6])
    for j, L in enumerate(((1, 2, 3, 6, 7, 8), range(0, 10), range(0, 10), range(0, 10), range(1, 9), range(2, 8), range(3, 7), range(4, 6))):
        for i in L: g.px(14 + i, 18 + j, sh(RED, q(0.3 if j < 2 and i < 5 else -0.2 if i > 7 or j > 5 else 0)))
    g.r(5, 29, 28, 4, "#f2ead4"); scrawl(g, 7, 31, 24, "#3a3a58", 4)
    for x in (2, 33): brass(g, x, 13, 3, 3); brass(g, x, 32, 3, 3)
    g.out(); return g


def ticket():
    g = C(17, 24, 8, 23); g.r(1, 1, 15, 21, "#f6f1e0"); [g.px(1 + i, 22, "#f6f1e0") for i in range(0, 15, 2)]; g.r(1, 1, 15, 4, RED); g.r(1, 5, 15, 1, "#c8c0a8"); g.r(15, 1, 1, 21, "#d8d0b8"); g.r(4, 9, 9, 7, "#e4dcc4"); g.r(4, 9, 9, 1, "#c8c0a8"); g.r(6, 11, 5, 3, "#2a2430"); g.px(8, 12, "#e4dcc4"); g.r(4, 19, 9, 1, "#8a8a98"); g.out(); return g


def rolls():  # لفة أرقام احتياطية
    g = C(26, 24, 13, 23)
    for j in range(13):
        for i in range(-11, 12): u = i / 11; yy = 7 + j + math.sqrt(max(0, 1 - u * u)) * 5; g.px(13 + i, yy, sh("#f0e8d0", q(0.2 - 0.5 * max(0, u - 0.1) - (0.14 if j % 4 == 0 else 0)))); g.px(13 + i, yy + 1, sh("#e0d6bc", q(-0.1 - 0.3 * max(0, u))))
    g.ell(13, 7, 11.6, 5.6, lambda i, j, e: "#f8f2e0" if int(e * 11) % 2 else "#d0c6ac"); g.ell(13, 7, 4, 2, "#5a4a3a"); g.r(5, 13, 15, 3, RED); g.out(); return g


SAME = {"hrc_log": "st_nb_hr", "hrc_f1": "hof_fb", "hrc_f2": "hof_fa", "hrc_f3": "hof_fd", "hrc_f4": "hof_fc", "hrc_kb1": "hlb_k4_2", "hrc_kb2": "hlb_k1_5"}
for _k in range(5): SAME["hrc_w%d" % _k] = "kt_list"


def stuff(I, P):
    os.makedirs(os.path.join(ROOT, "items", IREL), exist_ok=True); M.ITEMS, M.PICS, M.IREL = I, P, IREL; K.ITEMS, K.PICS = I, P; M.ITM.clear(); K.ITM.clear(); K.FIG.clear()
    M.alias("hrc_lp", "hof_lp"); M.icon("hrc_don", donbox()); M.icon("hrc_tk", ticket()); M.icon("hrc_roll", rolls())
    for k, v in SAME.items(): M.same(k, v)


def main():
    P = json.load(open(os.path.join(ROOT, "pics.json"), encoding="utf8")); I = json.load(open(os.path.join(ROOT, "items", "items.json"), encoding="utf8"))
    for R in P["fn"].values():
        for k in [k for k in R if any(z.startswith("hrc_") for z in k.split("|"))]: del R[k]
    P["fn"].pop("hrcF", None)
    for k in [k for k in I["it"] if k.startswith("hrc_")]: del I["it"][k]
    while P["files"][-1].startswith(REL): P["files"].pop()
    while I["files"][-1].startswith(IREL): I["files"].pop()
    wall(); counter(); cabinet(); chair_r(); [seat_n(s, p) for s in range(3) for p in "cb"]; [seat_e(s) for s in range(3)]; kid_stool("#c8483a", "ks0"); kid_stool("#3a6ab0", "ks1")
    low_table(); side_table(); stand(); kid_table(); crate(); [bin_(n) for n in range(4)]; post(0); post(1); sign(); [cups(n) for n in range(4)]; rug(); mat(); stuff(I, P); M.write(P, I, "hrcF", REL)


if __name__ == "__main__":
    main()
