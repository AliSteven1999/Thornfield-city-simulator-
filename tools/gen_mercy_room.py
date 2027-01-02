#!/usr/bin/env python3
"""يرسم مكتب الطبيبة في مستشفى الرحمة صورًا في Thornfield/furniture/hospital/doctor_office ويسجّلها في pics.json (المجموعة hdoF)،
   وأغراضه في Thornfield/items/doctor_office.
   python3 tools/gen_mercy_room.py      ثم  node tools/pack_sprites.js
كل وحدة من وحدات اللعبة 8 بكسلات. مرساة القطعة منتصف أسفل واجهتها."""
import json, math, os, random, re
from PIL import Image
import gen_kit_home as K
from gen_kit_home import C, sh, q, ramp, noise, vnoise, nz, txH, plank, cloth, piece, sheet, under, tape, scrawl, big, hexc, S

ROOT = K.ROOT
REL = "furniture/hospital/doctor_office/"
IREL = "doctor_office/"
K.OUT = os.path.join(ROOT, REL); K.REL = REL; K.SPR.clear()
save = K.save
WAL = "#70442a"; OAK = "#a8743e"; PINE = "#c29258"; GRN = "#2f5a48"; BRS = "#c89a3c"; LEA = "#8e4a26"


# ======================= أدوات =======================
def brass(g, x, y, w, h):
    for j in range(h):
        for i in range(w): g.px(x + i, y + j, sh(BRS, q(0.42 if j == 0 else -0.36 if j == h - 1 else 0.16 if i < w // 2 else -0.06)))


def pull(g, x, y, w=12):  # مقبض نحاس مقوّس وظله
    g.r(x, y + 3, w, 2, "#1c1018", 110); brass(g, x, y, w, 3); g.px(x, y, sh(BRS, -0.4)); g.px(x + w - 1, y, sh(BRS, -0.4)); g.r(x + 2, y + 1, w - 4, 1, sh(BRS, 0.5))


def front(g, x, y, w, h, c, seed, mould=3):  # واجهة درج بحشوة غائرة
    plank(g, x, y, w, h, c, seed, knots=0)
    if h > 13 and mould:
        m = mould; rm = ramp(c)
        g.r(x + m, y + m, w - 2 * m, 1, rm[1]); g.r(x + m, y + m, 1, h - 2 * m, rm[1]); g.r(x + m, y + h - m - 1, w - 2 * m, 1, rm[6]); g.r(x + w - m - 1, y + m, 1, h - 2 * m, rm[6])


def bay(g, x, y, w, h, c, seed, side=3, back=0.27):  # خانة مفتوحة تُرى من أعلى: شريط خلفي داكن ثم أرض الرف ثم حافته
    b = max(4, int(h * back)); rm = ramp(c)
    plank(g, x + side, y, w - 2 * side, b, c, seed, knots=0, bevel=0, k0=-0.36)
    g.r(x + side, y, w - 2 * side, 2, rm[0]); g.r(x + side, y + b - 1, w - 2 * side, 1, rm[1])
    plank(g, x + side, y + b, w - 2 * side, h - b - 3, c, seed + 1, knots=1, bevel=0, k0=0.02)
    for j, k in ((0, -0.4), (1, -0.24), (2, -0.12)): g.tone(x + side, y + b + j, w - 2 * side, 1, k)
    for i, k in ((0, -0.34), (1, -0.2)): g.tone(x + side + i, y + b, 1, h - b - 3, k)
    for s0 in (x, x + w - side): plank(g, s0, y, side, h, c, seed + 3 + s0, vert=True, knots=0, bevel=0, k0=0.06 if s0 == x else -0.08)
    g.r(x + side, y, 1, h - 3, rm[1]); g.r(x + w - side - 1, y, 1, h - 3, rm[2])
    plank(g, x, y + h - 3, w, 3, c, seed + 5, knots=0, bevel=0, k0=0.2); g.r(x, y + h - 3, w, 1, rm[6]); g.r(x, y + h - 1, w, 1, rm[1])


def hole(g, x, y, w, h):  # فراغ حقيقي: يظهر خلفه ما في الغرفة
    for j in range(int(y), int(y + h)):
        for i in range(int(x), int(x + w)):
            if 0 <= i < g.w and 0 <= j < g.h: g.p[i, j] = (0, 0, 0, 0)


def top(g, x, y, w, h, c, seed, n=3):  # سطح من ألواح بحافة مشطوفة
    yy = y
    for i in range(n):
        hh = h // n if i < n - 1 else y + h - yy; plank(g, x, yy, w, hh, c, seed + i, bevel=0, knots=1, k0=0.06 - i * 0.02); g.r(x, yy + hh - 1, w, 1, ramp(c)[2]) if i < n - 1 else None; yy += hh
    rm = ramp(c); g.r(x, y, w, 1, rm[6]); g.r(x, y, 1, h, rm[5]); g.r(x + w - 1, y, 1, h, rm[2])


def leather(g, x, y, w, h, c, seed, tuft=0, k0=0.0, wear=0.5):  # جلد: حبيبات، وحواف منتفخة، ولمعة مهترئة في الوسط
    for j in range(h):
        for i in range(w):
            e = min(i, w - 1 - i, j, h - 1 - j); k = k0 + (-0.34 if e == 0 else 0.16 if e < 3 and (j < 3 or i < 3) else -0.14 if e < 3 else 0)
            k += (vnoise(i / 9.0, j / 6.0, seed) - 0.5) * 0.13
            if vnoise(i / 2.4, j / 1.8, seed + 5) > 0.8: k -= 0.1
            if wear and vnoise(i / 14.0, j / 7.0, seed + 9) > 0.8 and e > 3 and (i + j) % 2: k += 0.14
            if tuft and e > 2:
                t = i % tuft
                if t < 1: k -= 0.3
                elif t == 1: k += 0.16
            g.px(x + i, y + j, sh(c, q(k)))


# ======================= الجدار =======================
def wall():  # لياسة كريمية فوق، وتحتها كسوة بلوط بحشوات وحزام. 90 وحدة في 29
    W, H = 720, 232; g = C(W, H, 0, 0); P = ramp("#e4d8bc"); y1 = H - 84
    for j in range(y1):
        for i in range(W):
            n = nz(i * 0.035, j * 0.05, 7) * 0.6 + nz(i * 0.16, j * 0.2, 9) * 0.4; h = txH(i, j, 5)
            k = 4; f = 1.0 + (0.022 if n > 0.64 else -0.022 if n < 0.34 else 0) + (-0.03 if h > 0.965 else 0.025 if h < 0.03 else 0)
            f *= 0.93 if j < 4 else 1.0
            c = P[k]; g.px(i, j, tuple(min(255, int(v * f)) for v in c))
    R = random.Random(4)
    for x0, y0, n in ((232, 20, 16), (596, 60, 12)):  # شقوق شعرية رُمّمت
        x, y = x0, y0
        for _ in range(n): g.px(x, y, P[3]); g.px(x + 1, y, (238, 228, 204)); x += R.choice((-1, 0, 1)); y += R.choice((1, 1, 2))
    plank(g, 0, 0, W, 5, WAL, 3, knots=0)
    plank(g, 0, y1, W, 8, WAL, 11, knots=0); g.r(0, y1 + 8, W, 2, ramp(WAL)[0])  # الحزام
    for x in range(0, W, 72):
        y = y1 + 10; h = H - y - 11; plank(g, x, y, 72, h, WAL, 100 + x, vert=True, knots=1, bevel=0, k0=-0.02)
        rm = ramp(WAL); a, b, ww, hh = x + 9, y + 8, 54, h - 15
        plank(g, a + 3, b + 3, ww - 6, hh - 6, WAL, 300 + x, vert=True, knots=1, bevel=0, k0=0.12)
        for t, (u, v) in enumerate(((rm[1], rm[6]), (rm[2], rm[5]), (rm[6], rm[1]))):
            g.r(a + t, b + t, ww - 2 * t, 1, u); g.r(a + t, b + t, 1, hh - 2 * t, u); g.r(a + t, b + hh - 1 - t, ww - 2 * t, 1, v); g.r(a + ww - 1 - t, b + t, 1, hh - 2 * t, v)
        g.r(x, y, 1, h, rm[1]); g.r(x + 1, y, 1, h, rm[5])
    plank(g, 0, H - 11, W, 11, WAL, 17, knots=0); g.r(0, H - 12, W, 1, ramp(WAL)[0])
    save("wall", g)


# ======================= المكتب =======================
DW, DD, DH = 22, 6.6, 7.6


def desk_top(g, flip=0):
    X, Y, W, T = g.X, g.Y, g.W, g.T; top(g, X, Y, W, T, WAL, 41 + flip, 3); rm = ramp(WAL)
    x, y, w, h = X + 12, Y + 7, W - 24, T - 14
    g.r(x - 2, y - 2, w + 4, h + 4, rm[1]); g.r(x - 1, y - 1, w + 2, h + 2, BRS); g.r(x - 1, y - 1, w + 2, 1, sh(BRS, 0.4))
    for j in range(h):
        for i in range(w):
            e = min(i, w - 1 - i, j, h - 1 - j); k = (vnoise(i / 11.0, j / 7.0, 5) - 0.5) * 0.24 + (-0.26 if j == 0 or i == 0 else 0)
            if e == 4: k += 0.2
            if vnoise(i / 2.2, j / 2.0, 9) > 0.83: k -= 0.1
            g.px(x + i, y + j, sh("#b08a3c" if e == 4 and (i + j) % 3 else GRN, q(k)))


def desk(op=0, back=0):
    g = piece(DW, DD, DH, (1, 2, 1, 1)); X, Y, W, T, F = g.X, g.Y, g.W, g.T, g.F; y = Y + T; rm = ramp(WAL)
    if back:  # ما يراه المريض: ألواح محشوة تستر الساقين
        plank(g, X + 2, y, W - 4, F - 2, WAL, 61, knots=0, k0=-0.1)
        for k in (0, 2):
            x = X + 8 + k * 55; w = 50; h = F - 16
            g.r(x, y + 8, w, h, rm[1]); plank(g, x + 2, y + 10, w - 4, h - 4, WAL, 70 + k, vert=True, knots=1, bevel=0, k0=0.06); g.r(x + 2, y + h + 5, w - 4, 1, rm[6]); g.r(x + w - 3, y + 10, 1, h - 4, rm[5]); g.r(x + 2, y + 10, w - 4, 2, rm[0])
        for i in range(18):  # خدوش أحذية على الأسفل
            a = X + 10 + int(noise(i, 1, 4) * (W - 24)); g.r(a, y + F - 14 + int(noise(i, 2, 4) * 9), 3 + i % 4, 1, rm[6] if i % 3 else rm[2])
        plank(g, X, y + F - 5, W, 5, WAL, 66, knots=0); hole(g, X + 61, y + 9, W - 122, F - 7); g.r(X + 60, y + 9, 1, F - 9, rm[1]); g.r(X + W - 61, y + 9, 1, F - 9, rm[1]); g.r(X + 61, y + 9, W - 122, 1, rm[1])
    else:
        pw = 56
        plank(g, X + pw, y, W - 2 * pw, 9, WAL, 64, knots=0); g.r(X + pw, y + 8, W - 2 * pw, 1, rm[1])
        for s, x in ((0, X + 1), (1, X + W - pw - 1)):
            g.r(x, y, pw, F, rm[1]); bay(g, x + 2, y + 20, pw - 4, F - 24, WAL, 80 + s * 9); front(g, x + 2, y + 2, pw - 4, 16, WAL, 90 + s); pull(g, x + pw // 2 - 7, y + 8, 14); plank(g, x, y + F - 4, pw, 4, WAL, 95 + s, knots=0)
            if op >> s & 1:  # الدرج خارج: باطنه من أعلى ثم وجهه
                g.r(x + 2, y + 2, pw - 4, 5, "#120a10"); g.tone(x, y + 37, pw, 7, -0.35)
                plank(g, x + 3, y + 5, pw - 6, 29, PINE, 97 + s, bevel=0, k0=-0.04); g.r(x + 3, y + 5, pw - 6, 3, ramp(PINE)[1]); g.r(x + 3, y + 5, 2, 29, ramp(PINE)[3]); g.r(x + pw - 5, y + 5, 2, 29, ramp(PINE)[2]); g.r(x + 5, y + 8, 1, 24, ramp(PINE)[2])
                front(g, x + 1, y + 31, pw - 2, 11, WAL, 99 + s, 0); pull(g, x + pw // 2 - 7, y + 34, 14)
    desk_top(g, back)
    plank(g, X - 1, y, W + 2, 4, WAL, 45, knots=0); g.tone(X + 2, y + 4, W - 4, 3, -0.3)
    for x in (X, X + W - 6): brass(g, x, Y, 6, 3); brass(g, x, y + 1, 6, 3)
    g.out(); save("desk_b" if back else "desk%d" % op, g)


# ======================= الكراسي =======================
def chair_d():  # كرسي الطبيبة: ظهر مقوس من أعواد، ومقعد جلد أخضر، وجهه إلى الجنوب
    w, d, H = 7.4, 4.6, 5; g = piece(w, d, H, (1, 6, 1, 1)); X, Y, W, T, F = g.X, g.Y, g.W, g.T, g.F; yb = Y + T + F; rm = ramp(OAK)
    for a, b in ((X + 6, yb - 14), (X + W - 10, yb - 14), (X + 2, yb - 4), (X + W - 6, yb - 4)): plank(g, a, b - 26, 4, 28, OAK, a, vert=True, knots=0, k0=-0.1)
    plank(g, X + 5, yb - 14, W - 10, 3, OAK, 5, knots=0, k0=-0.2)
    for k in range(6):  # أعواد الظهر
        x = X + 7 + k * 8; plank(g, x, Y - 32, 3, 38, OAK, 20 + k, vert=True, knots=0)
    plank(g, X + 2, Y - 40, W - 4, 11, OAK, 8, knots=0); g.r(X + 2, Y - 40, 2, 2, (0, 0, 0), 0)
    for x in (X, X + W - 5): plank(g, x, Y - 10, 5, 30, OAK, 30 + x, vert=True, knots=0); plank(g, x - 1, Y - 12, 7, 22, OAK, 32 + x, vert=True, knots=0, k0=0.14)
    leather(g, X + 4, Y + 4, W - 8, T - 6, GRN, 12)
    for i in range(X + 6, X + W - 6, 5): g.px(i, Y + T - 3, sh(BRS, 0.3))
    plank(g, X + 3, Y + T - 2, W - 6, 5, OAK, 9, knots=0); g.out(); save("chD", g)


def chair_p(part):  # كرسي المريض: ظهره للجنوب
    w, d, H = 7, 4.8, 5; g = piece(w, d, H, (1, 5, 1, 1)); X, Y, W, T, F = g.X, g.Y, g.W, g.T, g.F; yb = Y + T + F; c = "#4a6a8a"
    if part == "c":
        for a in (X + 3, X + W - 7): plank(g, a, Y + T - 4, 4, F + 2, OAK, a + 3, vert=True, knots=0, k0=-0.14)
        cloth(g, X + 2, Y + 1, W - 4, T - 2, c, 6, fold=0.4); g.r(X + 2, Y + T - 3, W - 4, 2, sh(c, -0.34)); plank(g, X + 1, Y + T - 1, W - 2, 4, OAK, 14, knots=0)
    for a in (X, X + W - 5): plank(g, a, yb - F - 31, 5, F + 31, OAK, 40 + a, vert=True, knots=0)
    plank(g, X + 1, yb - F - 33, W - 2, 9, OAK, 51, knots=0); plank(g, X + 4, yb - F - 15, W - 8, 6, OAK, 52, knots=0); plank(g, X + 4, yb - 13, W - 8, 4, OAK, 53, knots=0, k0=-0.1)
    cloth(g, X + 6, yb - F - 24, W - 12, 9, sh(c, -0.1), 8, fold=0.3)
    g.out(); save("chP_" + part, g)


def couch(part):  # كنبة جلد بنية هبط وسطها. ظهرها للجنوب
    w, d, H = 20, 7, 5.6; g = piece(w, d, H, (1, 5, 1, 1)); X, Y, W, T, F = g.X, g.Y, g.W, g.T, g.F; yb = Y + T + F
    if part == "c":
        for k in range(2): leather(g, X + 12 + k * ((W - 24) // 2), Y - 2, (W - 24) // 2, T + 6, LEA, 30 + k, k0=0.04)
        g.tone(X + 26, Y + 14, 34, 20, -0.07)
        for x in (X, X + W - 14): leather(g, x, Y - 8, 14, T + 18, LEA, 40 + x, k0=-0.04)
        cloth(g, X + 92, Y + 16, 26, 14, "#a88450", 3, fold=0.2)  # رقعة قماش
        for i in range(0, 26, 3): g.px(X + 92 + i, Y + 16, "#f0e2b8"); g.px(X + 92 + i, Y + 29, "#f0e2b8")
    for i in range(3): leather(g, X + 3 + i * ((W - 6) // 3), yb - F - 14, (W - 6) // 3, 12, LEA, 50 + i, k0=0.08)
    leather(g, X, yb - F - 4, W, F, LEA, 44, k0=-0.16, wear=0)
    for i in range(X + 6, X + W - 4, 7): g.px(i, yb - F, sh(BRS, 0.3)); g.px(i, yb - F + 1, sh(BRS, -0.3))
    for x in (X + 3, X + W - 11): plank(g, x, yb - 5, 8, 5, WAL, x, knots=0)
    g.out(); save("sofa_" + part, g)


def stool():
    w, d, H = 6, 4.2, 5.4; g = piece(w, d, H, (1, 2, 1, 1)); X, Y, W, T, F = g.X, g.Y, g.W, g.T, g.F; yb = Y + T + F; cx = X + W / 2
    for a, b in ((8, 1), (W - 11, W - 5)):
        for j in range(F - 2): t = j / (F - 2); g.r(X + a + (b - a) * t, yb - F + j, 4, 1, sh("#8a929c", q(-0.1 + (0.2 if j % 9 == 0 else 0)))); g.px(X + a + (b - a) * t, yb - F + j, "#c8d0d8")
    g.r(X + 5, yb - 14, W - 10, 3, "#6a727c"); g.r(X + 5, yb - 14, W - 10, 1, "#b8c0c8")
    g.ell(cx, Y + T / 2 + 5, W / 2, T / 2, sh(WAL, -0.4)); g.ell(cx, Y + T / 2, W / 2, T / 2, lambda i, j, e: sh(LEA, q((vnoise(i / 8.0, j / 6.0, 3) - 0.5) * 0.3 + (0.3 if e > 0.72 and j < Y + T / 2 else -0.22 if e > 0.8 else 0.06 if e < 0.3 else 0)))); g.ell(cx, Y + T / 2, 1.6, 1.4, sh(LEA, -0.5)); g.out(); save("stool", g)


# ======================= على الجدار الشمالي =======================
def hooks():
    g = C(13 * S, 4 * S, 52, 32); plank(g, 2, 6, 100, 17, WAL, 5, knots=1); g.r(4, 9, 96, 1, ramp(WAL)[1]); g.r(4, 19, 96, 1, ramp(WAL)[6])
    for x in (18, 50, 82):
        g.r(x + 2, 22, 7, 8, "#1c1018", 90); g.ell(x + 3, 13, 5, 5, sh(BRS, -0.1)); g.ell(x + 2.4, 12.4, 3, 3, sh(BRS, 0.3)); brass(g, x + 1, 15, 4, 11); brass(g, x + 1, 25, 8, 3); brass(g, x + 7, 21, 3, 6); g.px(x + 7, 21, "#fff2c0")
    for x in (7, 96): g.ell(x, 14, 1.8, 1.8, "#2a1c20"); g.px(x - 1, 13, sh(BRS, 0.3))
    g.out(); save("hooks", g)


def viewer(on):  # علبة ضوء لصور الأشعة: إطار معدني وزجاج حليبي ومشبك لكل صورة
    W, H = 14 * S, 10.4 * S; g = C(W + 4, H + 4, W // 2 + 2, H + 2); H = int(H); st = "#9aa4a8"
    for j in range(H):
        for i in range(W):
            e = min(i, W - 1 - i, j, H - 1 - j); g.px(2 + i, 2 + j, sh(st, q((0.3 if j == 0 or i == 0 else -0.34 if j == H - 1 or i == W - 1 else 0.02) + (vnoise(i / 20.0, j / 1.5, 4) - 0.5) * 0.14)))
    x, y, w, h = 8, 12, W - 12, H - 24; g.r(x - 2, y - 2, w + 4, h + 4, "#2a3036")
    for j in range(h):
        for i in range(w):
            if on:
                d = min(abs(j - h * 0.25), abs(j - h * 0.75)) / (h * 0.25); c = "#f6fbff" if d < 0.34 else "#e6f2fa" if d < 0.75 else "#d2e4f0"
            else: c = "#a9b4b6" if (i + j) % 46 < 5 else "#98a4a8" if j > 4 else "#7c888e"
            g.px(x + i, y + j, c)
    g.r(x + w // 2 - 1, y, 2, h, "#5a646a" if not on else "#a8bac6")
    for k in range(2):  # المشبكان
        a = x + 6 + k * (w // 2); g.r(a, y - 7, w // 2 - 12, 5, "#5a646c"); g.r(a, y - 7, w // 2 - 12, 1, "#d8e2e8"); g.r(a, y - 3, w // 2 - 12, 1, "#22282e")
        for i in range(3): g.ell(a + 5 + i * (w // 2 - 22) / 2, y - 4.5, 1.4, 1.4, "#c8d2d8")
    g.r(W - 20, H - 7, 9, 6, "#1c2228"); g.r(W - 19 + (4 if on else 0), H - 6, 4, 4, "#e8e4d8" if not on else "#f0a040"); g.r(W - 27, H - 5, 3, 3, "#58e070" if on else "#3a4a40")
    g.out(); save("xray%d" % on, g)


def bookcase():
    w, d, H = 14, 5, 17; g = piece(w, d, H, (1, 2, 1, 1)); X, Y, W, T, F = g.X, g.Y, g.W, g.T, g.F; y = Y + T; n = 3; h = (F - 10) // n; rm = ramp(WAL)
    g.r(X, y, W, F, rm[1])
    for k in range(n): bay(g, X + 2, y + 4 + k * h, W - 4, h, WAL, 200 + k * 9, side=4)
    for x in (X, X + W - 4): plank(g, x, y, 4, F, WAL, 230 + x, vert=True, knots=0)
    plank(g, X - 1, y + F - 7, W + 2, 7, WAL, 241, knots=0); top(g, X, Y, W, T, WAL, 250, 3); plank(g, X - 2, y, W + 4, 5, WAL, 255, knots=0); g.tone(X + 4, y + 5, W - 8, 3, -0.3); g.out(); save("books", g)


def filecab(op):
    w, d, H = 9, 6, 13; g = piece(w, d, H, (1, 2, 1, 1)); X, Y, W, T, F = g.X, g.Y, g.W, g.T, g.F; y = Y + T; h = (F - 8) // 3; rm = ramp(OAK)
    plank(g, X, y, W, F, OAK, 300, vert=True, knots=0, k0=-0.2)
    for k in range(3):
        a = y + 4 + k * h; g.r(X + 3, a, W - 6, h - 1, rm[0]); front(g, X + 4, a + 1, W - 8, h - 3, OAK, 310 + k * 3); g.r(X + W // 2 - 11, a + 6, 22, 8, sh(BRS, -0.3)); g.r(X + W // 2 - 10, a + 7, 20, 6, "#f0e6cc"); scrawl(g, X + W // 2 - 8, a + 10, 16, "#3a3a58", 30 + k); pull(g, X + W // 2 - 8, a + 18, 16)
    for k in range(3):
        if not op >> k & 1: continue
        a = y + 4 + k * h; dd = min(26, F - (a - y) - 6); g.r(X + 3, a, W - 6, 6, "#120a10"); plank(g, X + 4, a + 3, W - 8, dd, PINE, 330 + k, bevel=0, k0=-0.1); g.r(X + 4, a + 3, W - 8, 3, ramp(PINE)[1])
        g.r(X + 4, a + 3, 2, dd, ramp(PINE)[3]); g.r(X + W - 6, a + 3, 2, dd, ramp(PINE)[2]); g.tone(X + 3, a + dd + 12, W - 6, 4, -0.3); front(g, X + 3, a + dd, W - 6, 12, OAK, 340 + k, 0); pull(g, X + W // 2 - 8, a + dd + 5, 16); g.r(X + W // 2 - 8, a + dd + 1, 16, 4, "#f0e6cc")
    plank(g, X - 1, y + F - 5, W + 2, 5, OAK, 351, knots=0); top(g, X, Y, W, T, OAK, 360, 3); plank(g, X - 1, y, W + 2, 4, OAK, 365, knots=0); g.out(); save("file%d" % op, g)


def bench():  # طاولة المجهر: سطح أبيض مطلي فوق قوائم حديد، ورف تحته
    w, d, H = 18.6, 6, 7.6; g = piece(w, d, H, (1, 2, 1, 1)); X, Y, W, T, F = g.X, g.Y, g.W, g.T, g.F; y = Y + T; c = "#e2e6e0"; m = "#7c8890"
    for x in (X + 3, X + W - 8):
        for j in range(F): g.r(x, y + j, 5, 1, sh(m, q(-0.06))); g.px(x, y + j, sh(m, 0.4)); g.px(x + 4, y + j, sh(m, -0.4))
        g.r(x - 1, y + F - 3, 7, 3, "#2a2e34")
    by = y + 18; bh = F - 24
    for j in range(bh):
        for i in range(W - 12): g.px(X + 6 + i, by + j, sh("#a8b2b4", q((0.3 if j == 0 else -0.3 if j < 3 else 0) + (vnoise(i / 22.0, j / 1.6, 7) - 0.5) * 0.18 + (-0.14 if i < 3 else 0))))
    g.r(X + 4, by + bh, W - 8, 3, "#d8e0e2"); g.r(X + 4, by + bh + 2, W - 8, 1, "#5a646c")
    for j in range(T):
        for i in range(W): g.px(X + i, Y + j, sh(c, q((0.24 if j == 0 or i == 0 else -0.2 if j == T - 1 or i == W - 1 else 0) + (vnoise(i / 26.0, j / 12.0, 3) - 0.5) * 0.14)))
    for cx, cy, r in ((X + 104, Y + 30, 4), (X + 118, Y + 13, 3)): g.ell(cx, cy, r, r * 0.7, lambda i, j, e: "#b8b49c" if e > 0.5 else None)  # آثار أكواب وصبغة
    g.r(X + 84, Y + 36, 4, 2, "#8a6ab0"); g.px(X + 90, Y + 38, "#8a6ab0")
    for i in range(W): g.px(X + i, y, "#ffffff"); [g.px(X + i, y + 1 + j, sh(c, (-0.06, -0.12, -0.3, -0.46)[j])) for j in range(4)]
    for px_ in (X + 2, X + W - 9): g.r(px_, y + 1, 4, 2, "#3a3a42")  # مينا مقشور
    g.out(); save("bench", g)


# ======================= حامل الأعشاب وأصصه =======================
def herb():  # حامل أصص بدرجتين من خشب الصنوبر، بلا ظهر ولا جنبين. الواجهة للصورة، والجنب للعالم
    w, d, H = 18, 5, 7; g = piece(w, d, H, (1, 1, 1, 1)); X, Y, W, T, F = g.X, g.Y, g.W, g.T, g.F; y = Y + T; rm = ramp(PINE)
    for k in range(9): plank(g, X + k * 16, Y, 16 if k < 8 else W - 128, T, PINE, 400 + k, vert=True, knots=1, k0=0.04)
    for x in (X + 9, X + W - 13): plank(g, x, y + 5, 4, 20, PINE, 446 + x, vert=True, knots=0, k0=-0.3)  # القائمتان الخلفيتان
    for k in range(3): plank(g, X + 4, y + 22 + k * 8, W - 8, 8, PINE, 420 + k, knots=1, k0=-0.02 + k * 0.03)  # الرف السفلي من فوق
    for j, k in ((0, -0.34), (1, -0.18)): g.tone(X + 4, y + 22 + j, W - 8, 1, k)
    plank(g, X + 2, y + 46, W - 4, 4, PINE, 428, knots=0, k0=0.14); g.r(X + 2, y + 50, W - 4, 1, rm[1]); plank(g, X - 1, y, W + 2, 6, PINE, 431, knots=0)
    for x in (X + 1, X + W - 7): plank(g, x, y + 5, 6, F - 5, PINE, 440 + x, vert=True, knots=0)
    g.tone(X + 20, Y + 24, 30, 9, -0.12); g.tone(X + 88, Y + 20, 22, 8, -0.12)  # بقع ماء
    g.out(); save("herb", g)
    g = piece(d, w, H, (1, 1, 1, 1)); X, Y, W, T, F = g.X, g.Y, g.W, g.T, g.F; y = Y + T
    for k in range(9): plank(g, X, Y + k * 16, W, 16 if k < 8 else T - 128, PINE, 400 + k, knots=1, k0=0.04)
    for x in (X, X + W - 6): plank(g, x, y + 4, 6, F - 4, PINE, 450 + x, vert=True, knots=0)
    plank(g, X + 5, y + F - 12, W - 10, 5, PINE, 455, knots=0); plank(g, X - 1, y, W + 2, 6, PINE, 456, knots=0); g.out(); save("herb_s", g)


# ======================= الجدار الجنوبي والأرض =======================
def lowcab(back=0):
    w, d, H = 15, 5, 8; g = piece(w, d, H, (1, 2, 1, 1)); X, Y, W, T, F = g.X, g.Y, g.W, g.T, g.F; y = Y + T; c = "#8fa39a"
    if back:
        for k in range(5): x = X + k * W // 5; plank(g, x, y, W // 5, F, c, 500 + k, vert=True, knots=0, k0=-0.1)
        plank(g, X, y + F - 5, W, 5, c, 506, knots=0)
    else:
        g.r(X, y, W, F, ramp(c)[1]); bay(g, X + 2, y + 5, W // 2 - 2, F - 10, c, 510, side=4); bay(g, X + W // 2, y + 5, W // 2 - 2, F - 10, c, 520, side=4); plank(g, X, y + F - 5, W, 5, c, 530, knots=0)
    top(g, X, Y, W, T, c, 540, 2); plank(g, X - 1, y, W + 2, 5, c, 545, knots=0)
    for x in (X + 1, X + W - 8): g.r(x, y + 1, 5, 2, "#8a6a42")
    g.out(); save("low_b" if back else "low", g)


def basket(n):  # سلة مهملات خيزران، والورق يعلو فيها
    w, d, H = 4.6, 3.4, 5; g = piece(w, d, H, (1, 1, 1, 1)); X, Y, W, T, F = g.X, g.Y, g.W, g.T, g.F; cx = X + W / 2; cy = Y + T / 2; c = "#b88a50"
    for j in range(F):
        t = j / F; hw = W / 2 - t * 4
        for i in range(int(-hw), int(hw) + 1):
            u = i / hw; yy = cy + j + math.sqrt(max(0, 1 - u * u)) * T / 2 * (1 - t * 0.2); wv = ((i + 40) // 3 + j // 2) % 2; g.px(cx + i, yy, sh(c, q((0.12 if wv else -0.16) - 0.3 * max(0, u - 0.3) + (0.14 if u < -0.5 else 0)))); g.px(cx + i, yy + 1, sh(c, q(-0.2)))
    g.ell(cx, cy, W / 2 + 0.6, T / 2 + 0.6, lambda i, j, e: sh(c, q(0.3 if j < cy else 0.02)) if e > 0.7 else "#2a1c18"); R = random.Random(n + 2)
    for k in range(n * 3):
        x = cx + R.uniform(-9, 9); yy = cy + R.uniform(-4, 5) - n; g.ell(x, yy, 4, 3.2, sh("#f0ead8", q(R.choice((-0.2, 0, 0.16))))); g.px(x - 1, yy, "#a8a090"); g.px(x + 1, yy + 1, "#8a92a8")
    g.out(); save("bin%d" % n, g)


def rug():  # سجادة صوف بحدود نسيج ونقش معيّنات، بهتت حيث تُجر الكراسي
    W, H = 32 * S, 17 * S; g = C(W, H, W // 2, H); A = ("#7c3a34", "#c9a66a", "#35506a", "#e4d6b4")
    for j in range(H):
        for i in range(6, W - 6):
            e = min(i - 6, W - 7 - i, j, H - 1 - j); x, y = i - W // 2, j - H // 2; m = (abs(x) % 48) / 24.0 + abs(y) / 34.0 if abs(y) < 36 else 9
            d = abs((abs(x) + 24) % 48 - 24) / 24.0 + abs(y) / 34.0
            c = A[1] if e in (4, 5, 15, 16) else A[2] if 6 <= e < 15 and (i // 4 + j // 4) % 3 else A[3] if 6 <= e < 15 else A[0]
            if e > 16: c = A[3] if 0.9 < d < 1.0 else A[2] if d < 0.42 else A[1] if 0.42 <= d < 0.52 else A[0]
            k = (-0.07 if (i + j) % 2 else 0.03) + (vnoise(i / 12.0, j / 9.0, 4) - 0.5) * 0.24 + (-0.2 if e < 2 else 0) + (0.14 if vnoise(i / 26.0, j / 15.0, 6) > 0.66 else 0); g.px(i, j, sh(c, q(k)))
    for j in range(1, H - 1, 3):
        for s in (0, 1): L = 4 + int(noise(j, s, 3) * 3); g.r(6 - L if not s else W - 6, j, L, 1, "#d8c8a0")
    save("rug", g)


# ======================= الأوراق والشهادة =======================
def papers():
    INK, RED, BLU = "#2c3c6c", "#a8342a", "#3a5a3a"
    g = C(52, 46, 26, 45); plank(g, 1, 1, 50, 43, WAL, 5, knots=0); g.r(5, 5, 42, 35, "#f6efd8"); g.r(5, 5, 42, 1, "#1c1018"); g.box(8, 8, 36, 29, BRS); scrawl(g, 14, 15, 24, "#2a2430", 1, 1); [scrawl(g, 13, 20 + k * 4, 26, "#5a5468", 2 + k) for k in range(3)]; g.ell(17, 33, 3, 3, RED); g.px(16, 32, "#e88a78"); scrawl(g, 26, 34, 13, INK, 9); g.line(8, 34, 22, 8, "#ffffff", 70, 2); g.out(); save("dip", g)
    g = C(210, 158, 0, 0); plank(g, 0, 0, 210, 158, WAL, 5, knots=2); g.r(9, 9, 192, 140, ramp(WAL)[0]); g.r(11, 11, 188, 136, "#f6efd8"); g.box(17, 17, 176, 124, BRS); g.box(19, 19, 172, 120, sh(BRS, 0.3)); g.ell(44, 118, 12, 12, lambda i, j, e: RED if e < 0.8 or (i + j) % 3 else None); g.ell(41, 115, 4, 4, "#d86a58"); g.r(38, 128, 5, 12, RED); g.r(46, 128, 5, 12, sh(RED, -0.2)); save("z_dip", g)
    g = C(300, 260, 0, 0); P = ramp("#e4d8bc")  # لياسة الجدار من قرب
    for j in range(260):
        for i in range(300): n = nz(i * 0.03, j * 0.04, 7); h = txH(i, j, 5); f = 1 + (0.02 if n > 0.64 else -0.02 if n < 0.34 else 0) + (-0.03 if h > 0.97 else 0.02 if h < 0.03 else 0); g.px(i, j, tuple(min(255, int(v * f)) for v in P[4]))
    save("z_wall", g)
    g = C(220, 150, 0, 0); plank(g, 0, 0, 220, 150, WAL, 21, knots=2); g.r(36, 32, 152, 100, "#2a1712", 90)  # علبة الشرائح مفتوحة من فوق
    plank(g, 32, 26, 156, 102, OAK, 9, knots=1); g.r(40, 34, 140, 86, ramp(OAK)[0]); plank(g, 42, 36, 136, 84, OAK, 11, knots=0)
    for i in range(14):
        x = 48 + i * 9.4; x = int(x)
        for y, h in ((36, 10), (110, 10)): g.r(x, y, 3, h, ramp(OAK)[0]); g.r(x + 3, y, 1, h, sh(OAK, 0.25))
    for x in (34, 182): g.r(x, 72, 4, 10, BRS); g.r(x, 72, 4, 2, sh(BRS, 0.35))
    g.r(32, 26, 156, 1, sh(OAK, 0.35)); g.r(32, 127, 156, 1, ramp(OAK)[0]); save("box", g)


# ======================= صور الأشعة =======================
def bone(g, x0, y0, x1, y1, r, k=1.0, knob=1.5):
    L = math.hypot(x1 - x0, y1 - y0); n = int(L * 1.5) + 1
    for i in range(n + 1):
        t = i / n; rr = r * (1 + (knob - 1) * (abs(t - 0.5) * 2) ** 3.4); cx, cy = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t
        for j in range(int(cy - rr), int(cy + rr) + 1):
            for a in range(int(cx - rr), int(cx + rr) + 1):
                d = math.hypot(a + 0.5 - cx, j + 0.5 - cy) / rr
                if d <= 1 and 0 <= a < g.w and 0 <= j < g.h:
                    v = (190 if d > 0.62 else 150) * k + (txH(a, j, 3) - 0.5) * 14; o = g.p[a, j][0] if g.p[a, j][3] else 0; v = int(max(o, v)); g.p[a, j] = (v, min(255, int(v * 1.06 + 6)), min(255, int(v * 1.14 + 12)), 255)


def soft(g, f):  # لحم رمادي حول العظم
    for j in range(g.h):
        for i in range(g.w):
            a = f(i, j)
            if a > 0: v = int(18 + a * 46 + (txH(i, j, 8) - 0.5) * 7); g.p[i, j] = (v, int(v * 1.1 + 4), int(v * 1.25 + 9), 255)


def film(k):
    W, H = 150, 190; g = C(W, H, 0, 0); g.r(0, 0, W, H, "#0b1018"); R = random.Random(k)
    if k == 0:  # يد طفل: كسر في الساعد يلتئم
        F = ((34, 96, 22, 40, 7), (54, 90, 48, 20, 8), (74, 88, 74, 12, 8), (94, 90, 100, 20, 8), (104, 112, 132, 78, 8))
        soft(g, lambda i, j: max([max(0, 1 - (max(0, abs(i - (x0 + (x1 - x0) * min(1, max(0, (y0 - j) / max(1, y0 - y1))))) - r * 0.8) / 6.0)) if y1 - 6 < j < y0 + 20 else 0 for x0, y0, x1, y1, r in F] + [max(0, 1 - max(0, abs(i - 70) - 36) / 6.0) if 88 < j < 136 else max(0, 1 - max(0, abs(i - 70) - 26) / 6.0) if j >= 136 else 0]))
        for x0, y0, x1, y1, r in F:
            for a, b, rr in ((0.02, 0.4, 4.6), (0.46, 0.72, 3.9), (0.78, 0.98, 3.2)): bone(g, x0 + (x1 - x0) * a, y0 + (y1 - y0) * a, x0 + (x1 - x0) * b, y0 + (y1 - y0) * b, rr)
        for i, (x0, y0) in enumerate(((38, 102), (56, 97), (74, 95), (92, 97), (100, 116))): bone(g, x0, y0, 52 + i * 10, 124, 4.6)
        for x, y in ((54, 131), (64, 129), (75, 129), (86, 131), (60, 139), (71, 139), (82, 140)): bone(g, x - 1, y, x + 2, y + 1, 5.4, 0.86, 1)
        bone(g, 58, 150, 56, 190, 7); bone(g, 84, 148, 86, 190, 8.6)
        for i in range(17): g.px(77 + i, 171 + int(math.sin(i * 1.1) * 1.5), "#1a222c"); g.px(77 + i, 172 + int(math.sin(i * 1.1) * 1.5), "#1a222c")
        for j in range(9): g.r(73 - 2 + abs(j - 4) // 2, 167 + j, 3, 1, "#a8b8c8"); g.r(95, 167 + j, 3 - abs(j - 4) // 2, 1, "#a8b8c8")  # العظم الجديد حوله
    elif k == 1:  # صدر سليم
        soft(g, lambda i, j: 1.1 if 22 < i < 128 and j > 20 + abs(i - 75) * 0.34 else 0)
        for s in (-1, 1): g.ell(75 + s * 27, 98, 21, 55, lambda i, j, e: (12 + int(6 * e), 18 + int(7 * e), 28 + int(8 * e)) if e < 0.97 else None)
        for i in range(12):
            y = 34 + i * 11
            for s in (-1, 1):
                for t in range(38): a = t / 37.0; x = 75 + s * (5 + 44 * math.sin(a * 1.62)); yy = y - 9 + a * a * 25; [g.px(x, yy + b, (lambda o: tuple(min(210, v + 58 - b * 8) for v in o[:3]))(g.p[min(W - 1, max(0, int(x))), min(H - 1, max(0, int(yy + b)))])) for b in range(3)]
        for j in range(22, H, 8): bone(g, 71, j, 79, j, 3.6, 0.72, 1)
        g.ell(84, 124, 25, 24, lambda i, j, e: (86, 98, 112) if e < 0.9 else (70, 82, 96)); bone(g, 68, 32, 28, 26, 3.4, 0.9); bone(g, 82, 32, 122, 26, 3.4, 0.9)
        soft_j = 164; [g.px(i, j, (96, 108, 122)) for i in range(26, 125) for j in range(int(soft_j - 14 * math.sin((i - 26) / 99 * 6.28) ** 2), H)]
    else:  # ركبة: خشونة تضيّق المفصل من الداخل
        soft(g, lambda i, j: max(0, 1 - max(0, abs(i - 74) - 42 - 4 * math.sin(j / 30.0)) / 7.0))
        bone(g, 72, -12, 72, 82, 14, 0.94, 1.9); bone(g, 74, 112, 74, 204, 12.5, 0.94, 2.1); bone(g, 112, 122, 110, 204, 5, 0.9, 1.4); g.ell(73, 72, 14, 15, lambda i, j, e: (206, 218, 232) if e > 0.82 else None)
        for i in range(44, 104): d = 3 if i > 74 else 1; [g.px(i, 98 + b, "#101822") for b in range(-d, d)]
        for x, y in ((43, 95), (43, 102), (103, 95)): g.ell(x, y, 3.4, 2.2, (214, 226, 238))
    g.r(0, 0, W, 2, "#2a3644"); g.r(0, 0, 2, H, "#2a3644"); g.r(112, 6, 32, 12, "#dfe8ee"); g.r(114, 8, 28, 8, "#101822"); [g.r(117 + i * 6, 10, 3 + (i + k) % 2, 4, "#dfe8ee") for i in range(4)]; g.r(6, 6, 8, 11, "#e8eef4"); g.r(8, 8, 2, 7, "#101822"); g.r(10, 13, 3, 2, "#101822") if k % 2 else g.r(10, 8, 3, 4, "#101822")
    save("fx%d" % k, g); return g.im


# ======================= الأغراض =======================
ITM = {}


def icon(key, g, ax=None, axes=None, more=None, file=None):
    L = [g] + (more or []); w, h = g.w, g.h; im = Image.new("RGBA", (w * len(L) + len(L) - 1, h))
    for i, z in enumerate(L): im.paste(z.im, (i * (w + 1), 0))
    im.save(os.path.join(ROOT, "items", IREL + key + ".png"), optimize=True); ax = w // 2 if ax is None else ax; e = {"f": IREL + key + ".png", "r": []}
    for i in range(len(L)): e["r"] += [i * (w + 1), 0, w, h, -ax, -h + 1]
    if axes: e["m"] = [list(range(len(L)))]; e["a"] = axes
    ITM[key] = e


def alias(key, src): ITM[key] = json.loads(json.dumps(ITEMS["it"][src])); ITM[key]["f"] = ITEMS["files"][ITM[key]["f"]]  # أداة بشكلها نفسه في كل مكان


def filmitem(im):
    g = C(24, 31, 12, 30); s = im.resize((22, 29), Image.BOX).convert("RGBA"); p = s.load()
    for y in range(29):
        for x in range(22): g.px(1 + x, 1 + y, p[x, y][:3])
    g.r(1, 1, 22, 1, "#5a7088"); g.r(1, 1, 1, 29, "#3a4c60"); g.r(17, 2, 5, 2, "#dfe8ee"); g.out(); return g


def flask(l):  # حافظة قهوة فولاذية بغطاء يُشرب به
    g = C(20, 46, 10, 45)
    for j in range(44):
        w = 6 if j < 10 else 5 if j < 13 else 8
        for i in range(-w, w): u = i / w; c = "#3a3e46" if j < 10 else "#a8342a" if 24 <= j < 30 else "#8a949c"; g.px(10 + i, 1 + j, sh(c, q(0.5 * math.exp(-((u + 0.45) / 0.2) ** 2) - 0.44 * max(0, u - 0.2) + (0.2 if j in (0, 13) else 0) - (0.3 if j in (9, 43) else 0))))
    g.out(); return g


def reflex():  # مطرقة المنعكسات
    g = C(42, 16, 21, 15); [g.r(1, 7 + j, 30, 1, sh("#a8b2ba", q(0.4 - j * 0.28))) for j in range(3)]; g.r(1, 6, 10, 5, "#3a3e46"); g.r(1, 6, 10, 1, "#7a828c")
    for j in range(13):
        w = 3 + j * 0.34 if j < 9 else 6 - (j - 9); g.r(35 - w, 1 + j, w * 2, 1, sh("#a83a32", q(0.22 - j * 0.03))); g.px(35 - w + 1, 1 + j, "#e88a7a")
    g.out(); return g


def slidebox():  # علبة الشرائح الخشبية
    g = C(34, 24, 17, 23); plank(g, 1, 1, 32, 12, OAK, 3, knots=0); plank(g, 1, 12, 32, 11, OAK, 4, knots=0, k0=-0.14); g.r(5, 3, 24, 7, "#1c1018")
    for k in range(8): g.r(6 + k * 3, 3, 2, 7, "#c8dce4" if k % 2 else "#a8c4d0"); g.px(6 + k * 3, 3, ("#c86a8a", "#6aa85a", "#8a6ab0", "#e8b040")[k % 4])
    brass(g, 14, 12, 6, 4); g.r(8, 17, 18, 4, "#f0e6cc"); scrawl(g, 9, 19, 15, "#3a3a58", 6); g.out(); return g


def stuff():
    os.makedirs(os.path.join(ROOT, "items", IREL), exist_ok=True); V = K.variant; K.ITM.clear(); K.FIG.clear(); K.ITEMS, K.PICS = ITEMS, PICS
    for k, s, a, b in (("hdo_coat", "st_coat", "#6a4a32", "#eef0ec"), ("hdo_scf", "st_scarf", "#8fc8ec", "#4a6a8a"), ("hdo_mug", "kt_mug", None, None), ("hdo_blk", "hnr_blk", "#c26a4a", "#6a7c94")): variant(k, s, a, b)
    alias("hdo_st", "hnr_st"); alias("hdo_bp", "hnr_bp"); alias("hdo_the", "hnr_the"); alias("hdo_mic", "hlt_mic"); alias("hdo_lp", "hof_lp")
    F = [film(k) for k in range(3)]; [icon("hdo_fx%d" % k, filmitem(im)) for k, im in enumerate(F)]
    icon("hdo_fls", flask(0)); icon("hdo_ham", reflex()); icon("hdo_box", slidebox())
    for k, v in SAME.items(): same(k, v)


# ما في الغرفة ومثله في اللعبة يأخذ صورته نفسها، نائمًا وواقفًا على الرف وفي اليد
SAME = {"hdo_f1": "hof_fa", "hdo_f2": "hof_fc", "hdo_f3": "hof_fb", "hdo_f4": "hof_fa", "hdo_f5": "hof_fd", "hdo_bil": "am_papers", "hdo_pad": "st_nb_hr", "hdo_nb": "st_nb_idea",
        "hdo_bk1": "hlb_k0_6", "hdo_bk2": "hlb_k1_2", "hdo_bk3": "hlb_k2_6", "hdo_bk4": "hlb_k3_3", "hdo_bk5": "hlb_k4_0", "hdo_bk6": "hlb_k4_1", "hdo_bk7": "hlb_k3_0",
        "kit_bk1": "hlb_k2_4", "kit_bk2": "hlb_k4_5", "kit_bk3": "hlb_k2_0", "kit_bk4": "hlb_k4_8", "kit_bk5": "hlb_k8_7", "kit_bk6": "hlb_k7_3", "kit_bk7": "hlb_k7_7"}
for _k in ["hdo_rx"] + ["hdo_w%d" % i for i in range(4)] + ["kit_w%d" % i for i in range(7)]: SAME[_k] = "kt_list"


def same(key, src):
    variant(key, src, None, None); n = len(K.FIG); e = ITM[key]; v = ITEMS["it"][src]
    while isinstance(v, str): v = ITEMS["it"][v]
    if "v" in v and src + "#1" in v["v"]: e["v"][key + "#1"] = v["v"][src + "#1"]
    for fn, R in PICS["fn"].items():  # الصور المسجّلة باسم النسخة لا باسم النوع (كعوب الكتب)
        if fn in ("hdoF", "kitF"): continue
        for k in list(R):
            z = k.split("|")
            if src + "#1" not in z: continue
            q0 = R[k]
            while isinstance(q0, str): q0 = R[q0]
            if isinstance(q0, list): K.FIG.append([fn, "|".join(key + "#1" if y == src + "#1" else y for y in z), q0, None])


def variant(key, src, c0, c1):  # كما في مولّد كيت، بمجلد هذه الغرفة
    e = json.loads(json.dumps(ITEMS["it"][src]))
    while isinstance(e, str): e = json.loads(json.dumps(ITEMS["it"][e]))
    f = ITEMS["files"][e["f"]]; im = Image.open(os.path.join(ROOT, "items", f))
    if c0: im = K.recolor(im, c0, c1); e["f"] = IREL + key + ".png"; im.save(os.path.join(ROOT, "items", e["f"]), optimize=True)
    else: e["f"] = f
    if "v" in e: e["v"] = {k: v for k, v in e["v"].items() if k[0] == "~"}
    ITM[key] = e
    for fn, R in PICS["fn"].items():
        if fn == "hdoF": continue
        for k in list(R):
            z = k.split("|")
            if src not in z: continue
            v = R[k]
            while isinstance(v, str): v = R[v]
            if not isinstance(v, list): continue
            pic = None
            if v[3] and c0: pic = K.recolor(Image.open(os.path.join(ROOT, PICS["files"][v[0]])).convert("RGBA").crop((v[1], v[2], v[1] + v[3], v[2] + v[4])), c0, c1)
            K.FIG.append([fn, "|".join(key if y == src else y for y in z), v, pic])


def write(P, I, G="hdoF", REL=REL):
    ix = {f: i for i, f in enumerate(P["files"])}; fn = {}
    for k, (f, w, h, x, y) in K.SPR.items():
        p = REL + f.replace(os.sep, "/")
        if p not in ix: ix[p] = len(P["files"]); P["files"].append(p)
        fn[k] = [ix[p], 0, 0, w, h, int(x), int(y), w, h]
    P["fn"][G] = fn; K.figures(ix, P["files"])
    for k, e in ITM.items():
        if e["f"] not in I["files"]: I["files"].append(e["f"])
        e["f"] = I["files"].index(e["f"]); I["it"][k] = e
    d = lambda o: json.dumps(o, ensure_ascii=False, separators=(",", ":"))
    ti = '{"files":' + d(I["files"]) + ',\n"it":{\n' + ",\n".join(d(k) + ":" + d(v) for k, v in I["it"].items()) + "\n}}\n"; ti = re.sub(r"(\d)\.(\d+)e-05", lambda m: "0.0000" + m.group(1) + m.group(2), ti)
    open(os.path.join(ROOT, "items", "items.json"), "w", encoding="utf8").write(ti)
    open(os.path.join(ROOT, "pics.json"), "w", encoding="utf8").write('{"packs":%d,"files":%s,\n"fn":{\n' % (P["packs"], d(P["files"])) + ",\n".join(d(k) + ":" + d(v) for k, v in P["fn"].items()) + "\n}}"); print(len(K.SPR), "صورة،", len(ITM), "غرضًا")


def main():
    global PICS, ITEMS
    PICS = json.load(open(os.path.join(ROOT, "pics.json"), encoding="utf8")); ITEMS = json.load(open(os.path.join(ROOT, "items", "items.json"), encoding="utf8"))
    for R in PICS["fn"].values():
        for k in [k for k in R if any(z.startswith(("hdo_", "kit_bk", "kit_w0", "kit_w1", "kit_w2", "kit_w3", "kit_w4", "kit_w5", "kit_w6")) for z in k.split("|"))]: del R[k]
    PICS["fn"].pop("hdoF", None)
    for k in [k for k in ITEMS["it"] if k.startswith("hdo_")]: del ITEMS["it"][k]
    while PICS["files"][-1].startswith(REL): PICS["files"].pop()
    while ITEMS["files"][-1].startswith(IREL): ITEMS["files"].pop()
    wall(); [desk(k) for k in range(4)]; desk(0, 1); chair_d(); chair_p("c"); chair_p("b"); couch("c"); couch("b"); stool(); hooks(); viewer(0); viewer(1); bookcase(); [filecab(k) for k in range(8)]; bench()
    herb(); lowcab(); lowcab(1); [basket(n) for n in range(4)]; rug(); papers(); stuff(); write(PICS, ITEMS)


if __name__ == "__main__":
    main()
