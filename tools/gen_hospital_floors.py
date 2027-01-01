#!/usr/bin/env python3
"""أرضيات مستشفى الرحمة: الأرضي والأول وغرفة درج السطح (v256).
   python3 tools/gen_hospital_floors.py ثم node tools/pack_sprites.js
   لكل غرفة مادة متصلة الحواف (materials/)، وفوقها طبقة شفافة بمقاس الغرفة (details/): الحزام والظل عند الجدار والتآكل والشقوق والبالوعة.
   المقياس 8 بكسل للوحدة، والخانة 80 بكسلًا. المخطط نسخة من خرائط s1 في اللعبة، فإن تغيّر باب أو جدار فحدّث MAPS"""
import json, os
import numpy as np
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "Thornfield")
DIR, Q, TOP = "decorate/hospital_floors/", 80, 232   # TOP: سقف المخطط فوق الصف الأول (WALLH × 16)، فتبدأ أول بلاطة كاملة عند الجدار
MAPS = ["""###ww############ww###
#......#...#.........#
w......#...#.........w
w......d...#.........w
#......d...d.........#
#......#...d.........#
###dd###...#.........w
D......#...#.........w
D......#...#.........#
#......#...###d#######
#..........#.........#
w..........d.........w
w..........#.........#
w..........###########
#......#...#.........#
#......#...d.........#
########...#.........w
#......#...#.........w
w......d...#.........#
w......d...#.........#
#......#...###########
########...#.........#
#......d...d.........w
#......#...#.........w
#......#...#.........#
##ww##########ww######""", """###ww############ww###
#......#...#.........#
#......#...#.........#
w......#...#.........w
w......#...d.........w
#......d...#.........#
#......d...#.........#
w......#...#.........#
w......#...#.........#
#......#...###########
#......#...#.........#
#......#...#.........#
###dd###...#.........w
#......#...d.........w
#......#...#.........#
w......#...#.........#
w......d...#.........#
#......d...#.........#
#......#...###########
#......#...#.........#
#......#...#.........#
########...d.........w
#......d...#.........#
#......#...#.........#
#......#...#.........#
##ww##########ww######"""]
ROOMS = {  # الاسم: الطابق، العمود، الصف، العرض، العمق
    "ward": (0, 12, 1, 9, 8), "ward_toilet": (0, 12, 10, 9, 3), "examination": (0, 12, 14, 9, 6), "doctor_office": (0, 12, 21, 9, 4), "corridor": (0, 8, 1, 3, 24),
    "pharmacy": (0, 1, 1, 6, 5), "reception": (0, 1, 7, 7, 9), "sterile_store": (0, 1, 17, 6, 4), "stairs": (0, 1, 22, 6, 3),
    "ingrid": (1, 12, 1, 9, 8), "bao": (1, 12, 10, 9, 8), "home_bath": (1, 12, 19, 9, 6), "home_corridor": (1, 8, 1, 3, 24), "living": (1, 1, 1, 6, 11), "home_kitchen": (1, 1, 13, 6, 8),
    "home_stairs": (1, 1, 22, 6, 3), "roof_stairs": (2, 1, 16, 6, 3)}


def rgb(h): return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)
def H(x, y, s):   # تجزئة ثابتة 0..1
    h = (np.asarray(x, np.int64) * 374761393 + np.asarray(y, np.int64) * 668265263 + np.asarray(s, np.int64) * 1440662683) & 0xffffffff
    h = ((h ^ (h >> 13)) * 1274126177) & 0xffffffff; return (h ^ (h >> 16)) / 4294967296.0
def VN(x, y, px, py, s):   # ضجيج يلتف على نفسه
    x0, y0 = np.floor(x).astype(np.int64), np.floor(y).astype(np.int64); fx, fy = x - x0, y - y0; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy)
    a, b, c, d = H(x0 % px, y0 % py, s), H((x0 + 1) % px, y0 % py, s), H(x0 % px, (y0 + 1) % py, s), H((x0 + 1) % px, (y0 + 1) % py, s)
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy
def fbm(x, y, px, py, s, o=3):
    v = n = 0; A = 0.5
    for i in range(o): v = v + A * VN(x, y, px, py, s + i * 101); n += A; x, y, px, py, A = x * 2, y * 2, px * 2, py * 2, A / 2
    return v / n
def grid(S): return np.meshgrid(np.arange(S), np.arange(S))
def q(f, n=30): return np.round(f * n) / n
def col(base, f): return rgb(base)[None, None] * f[..., None]


# ---------- المواد ----------
def planks(u, v, pid, W, L, base, seed, tone=0.16, ring=1.0, hue=0.05, lines=True):
    """خشب v189: لكل لوح حلقات شجرة وعقد وحافة مشطوفة. u على طول اللوح، v عرضه، pid رقمه، L طوله"""
    ph, sd = H(pid, 1, seed) * 50, (H(pid, 2, seed) * 9e5).astype(np.int64)
    def rg(vv, uu):
        r = vv * 0.3 * ring + 4.2 * ring * VN(uu / 46 + ph, np.full(uu.shape, 0.5), 10**6, 10**6, sd) + 1.3 * VN(uu / 15 + ph, np.full(uu.shape, 0.5), 10**6, 10**6, sd + 7)
        kn = H(pid, 3, seed) < 0.12; dx = (uu - 8 - H(pid, 4, seed) * (L - 16)) / 3.2; dy = (vv + 1 - W * (0.3 + 0.4 * H(pid, 5, seed))) / 1.7
        return r + np.where(kn, 2.6 / (1 + dx * dx + dy * dy), 0), np.where(kn, dx * dx + dy * dy, 9)
    a, d2 = rg(v - 1.0, u); b, _ = rg(v + 0.0, u); c, _ = rg(v - 1.0, u + 1.0)
    line = lines & ((np.floor(a) != np.floor(b)) | (np.floor(a) != np.floor(c))); half = lines & (np.floor(a + .5) != np.floor(b + .5)); t = 1 + (H(pid, 6, seed) - 0.5) * tone * 1.25
    f = t + np.where(line, -0.15, np.where(half, 0.04, 0)) + np.where(a - np.floor(a) < 0.35, -0.025, 0) + (VN(u / 4 + ph, v * 1.4, 10**6, 10**6, sd + 3) - 0.5) * 0.05
    f = np.where(d2 < 0.3, t - 0.42, np.where(d2 < 1, t - 0.22, np.where(d2 < 1.6, f - 0.06, f)))
    f = f + np.where(v == 1, 0.07, 0) - np.where(v == W - 1, 0.06, 0) + np.where(u == 1, 0.05, 0) - np.where(u == L - 1, 0.05, 0)
    f = np.where((v == 0) | (u == 0), 0.6, f); f = q(f); hu = (H(pid, 7, seed) - 0.5) * hue * 2
    return rgb(base)[None, None] * f[..., None] * np.stack([1 + hu, np.ones_like(hu), 1 - hu * 1.5], -1)


def boards(S, W, base, seed, n=2, nails=True, vert=False, **k):
    x, y = grid(S); x, y = (y, x) if vert else (x, y); j = y // W; u = np.zeros((S, S), int); pid = np.zeros((S, S), int); L = np.zeros((S, S), int)
    R = np.random.RandomState(seed)
    for r in range(S // W):
        cuts = np.sort((R.randint(0, S) + np.cumsum(np.r_[0, (np.full(n, S / n) + R.uniform(-50, 50, n)).astype(int)[:-1]])) % S); m = j == r; xx = x[m]; i = np.searchsorted(cuts, xx, "right") - 1
        st = cuts[i % n]; u[m] = (xx - st) % S; pid[m] = r * 8 + i % n; L[m] = (np.roll(cuts, -1)[i % n] - st - 1) % S + 1
    im = planks(u, y % W, pid, W, L, base, seed, **k); v = y % W
    if nails: im = np.where((((u == 4) | (u == L - 4)) & ((v == 3) | (v == W - 4)))[..., None], rgb(base) * 0.55, im)
    return im


def herring(S, W, k, base, seed):
    x, y = grid(S); i, j = x // W, y // W; d = (i - j) % (2 * k); h = d < k; n = S // W; p = 2 * k - 1 - d
    return planks(np.where(h, d * W + x % W, p * W + y % W), np.where(h, y % W, x % W), np.where(h, ((i - d) % n) * 131 + j % n, 50000 + (i % n) * 131 + (j - p) % n), W, np.full((S, S), k * W), base, seed, tone=0.24, ring=0.7)


def basket(S, W, k, base, seed):
    x, y = grid(S); B = W * k; h = (x // B + y // B) % 2 == 0; n = S // B
    u, v = np.where(h, x % B, y % B), np.where(h, y % B, x % B); im = planks(u, v % W, (y // B * n + x // B) * 16 + v // W, W, np.full((S, S), B), base, seed, tone=0.22, ring=0.7)
    return np.where(((x % B == 0) | (y % B == 0))[..., None], rgb(base) * 0.5, im)


def bamboo(S, base, seed):
    im = boards(S, 8, base, seed, 3, False, ring=0.12, tone=0.2, lines=False); x, y = grid(S); s = y // 8; u = (x + (H(s, 1, seed) * 60).astype(int)) % 64   # عُقَل الخيزران
    f = np.where((u == 0) & (y % 8 > 0), 0.66, np.where((u == 1) & (y % 8 > 0), 1.16, np.where((u == 63) & (y % 8 > 0), 0.88, 1))); return im * f[..., None]


def terrazzo(S, base, chips, seed, strip="#a98a4e", step=80):
    x, y = grid(S); f = q(1 + (H(x, y, seed) - .5) * .045 + (fbm(x * 10 / S, y * 10 / S, 10, 10, seed + 3, 2) - .5) * .08, 50); im = col(base, f); R = np.random.RandomState(seed)
    SH = [((0, 0),), ((0, 0), (1, 0)), ((0, 0), (0, 1), (1, 0)), ((0, 0), (1, 0), (1, 1), (0, 1)), ((0, 0), (1, 0), (2, 0), (0, 1), (1, 1)), ((0, 0), (1, 0), (0, 1), (1, 1), (1, 2))]
    for _ in range(S * S // 46):
        a, b, c = R.randint(S), R.randint(S), rgb(chips[R.randint(len(chips))])
        for i, (dx, dy) in enumerate(SH[R.choice(6, p=[.3, .25, .18, .13, .08, .06])]): im[(b + dy) % S, (a + dx) % S] = c * (1.05 if i == 0 else 0.97)
    for g, o in ((x, 0), (y, 0)):
        im = np.where((g % step == 0)[..., None], rgb(strip) * (0.94 + 0.12 * (H(x // 3, y // 3, 5) > .5))[..., None], im); im = np.where((g % step == 1)[..., None], im * 1.05, np.where((g % step == step - 1)[..., None], im * 0.92, im))
    return im


def tiles(S, T, base, grout, seed, slip=False, tone=0.07, speck=0.05):
    x, y = grid(S); lx, ly, tx, ty = x % T, y % T, x // T, y // T; h = H(x, y, seed + 2)
    f = 1 + (H(tx, ty, seed) - .5) * tone * 2 + (fbm(x * 16 / S, y * 16 / S, 16, 16, seed + 4, 2) - .5) * .08
    f += (h - .5) * .09 + .1 * ((lx % 4 == 2) & (ly % 4 == 2)) if slip else np.where(h < speck, -.08, np.where(h > 1 - speck, .05, 0))
    f += np.where((lx == 1) | (ly == 1), .09, 0) - np.where((lx == T - 1) | (ly == T - 1), .1, 0); g = (lx == 0) | (ly == 0)
    return np.where(g[..., None], col(grout, 1 + (H(x, y, seed + 1) - .5) * .1), col(base, q(f, 40)))


def cabochon(S, base, grout, ins, seed):   # بلاط مثمّن كبير، وعند كل ملتقى معيّن صغير
    im = tiles(S, 40, base, grout, seed, tone=0.035); x, y = grid(S); ux, uy = (x + 20) % 40 - 20, (y + 20) % 40 - 20; d = np.abs(ux) + np.abs(uy); tx, ty = (x + 20) // 40 % (S // 40), (y + 20) // 40 % (S // 40)
    f = 1 + (H(tx, ty, seed + 5) - .5) * .16 + (H(x, y, seed + 6) - .5) * .08 + np.where(d == 7, np.where(ux + uy < 0, .22, -.16), 0)
    return np.where((d == 8)[..., None], rgb(grout) * .95, np.where((d < 8)[..., None], col(ins, q(f, 30)), im))


def octagon(S, T, base, dot, grout, seed):   # موزاييك: مثمّنات صغيرة ونقط داكنة بينها
    x, y = grid(S); ux, uy = (x + T // 2) % T - T // 2, (y + T // 2) % T - T // 2; d = np.abs(ux) + np.abs(uy); im = tiles(S, T, base, grout, seed, tone=0.04, speck=.02); R = 4
    return np.where((d == R)[..., None], rgb(grout), np.where((d < R)[..., None], col(dot, 1 + np.where((d == R - 1) & (ux + uy < 0), .45, 0) + (H((x + T // 2) // T % (S // T), (y + T // 2) // T % (S // T), 9) - .5) * .2), im))


def hexes(S, base, flower, grout, seed):
    """موزاييك سداسي 10×8 بكسل، وفي كل رقعة وردة: قلب فاتح حوله ست بتلات"""
    x, y = grid(S); W, P = 10, 8; row = y // P; best = np.full((S, S), 1e9); sec = best.copy(); ci = np.zeros((S, S), int); ri = ci.copy()
    for dr in (-1, 0, 1):
        for dc in (-1, 0, 1, 2):
            r = row + dr; cx0 = np.floor(x / W).astype(int) + dc - 1; cx = cx0 * W + np.where(r % 2, W // 2, 0) + 4.5; cy = r * P + 3.5; D = (x - cx) ** 2 + ((y - cy) * 1.08) ** 2; m = D < best
            sec = np.where(m, best, np.minimum(sec, D)); ci = np.where(m, cx0, ci); ri = np.where(m, r, ri); best = np.minimum(best, D)
    g = np.sqrt(sec) - np.sqrt(best) < 1.05; n, k = S // W, S // P; ci %= n; ri %= k; c8, r8 = ci % 8, ri % 10; f = 1 + (H(ci, ri, seed) - .5) * .09 + (H(x, y, seed + 1) - .5) * .03 + np.where(np.floor(best) < 5, .03, 0)
    F = np.zeros((S, S), int)
    for (a, b) in ((2, 2), (5, 7)):   # مركزا الوردتين. البتلات جيران السداسي في صف مزاح أو غير مزاح
        o = b % 2; F = np.where((c8 == a) & (r8 == b), 2, F)
        for dc, dr in ((-1, 0), (1, 0), (o - 1, -1), (o, -1), (o - 1, 1), (o, 1)): F = np.where((c8 == a + dc) & (r8 == b + dr), 1, F)
    im = np.where((F == 1)[..., None], col(flower, f + (H(ci, ri, 77) - .5) * .12), np.where((F == 2)[..., None], col("#d9b04e", f), col(base, q(f, 50)))); return np.where(g[..., None], rgb(grout), im)


def lino(S, base, vein, seed, step=160):
    """لينوليوم المستشفيات: لفائف عرضها متران بوصلات ملحومة، وعروق رخامية بدرجات محدودة"""
    x, y = grid(S); w = fbm(x * 20 / S, y * 20 / S, 20, 20, seed + 20, 2) * 1.6; a = fbm(x * 80 / S + w, y * 20 / S, 80, 20, seed, 2); b = fbm(x * 90 / S, y * 24 / S + w, 90, 24, seed + 50, 2); c = fbm(x * 90 / S + w, y * 24 / S, 90, 24, seed + 70, 2)
    im = col(base, q(1 + (a - .5) * .13 + (fbm(x * 5 / S, y * 5 / S, 5, 5, seed + 8, 2) - .5) * .07, 36)); im = np.where((b > .75)[..., None], rgb(vein), im); im = np.where((c > .78)[..., None], rgb(base) * .85, im); h = H(x, y, seed + 9); im = im * np.where(h < .02, .92, np.where(h > .985, 1.06, 1))[..., None]
    return np.where((x % step == 0)[..., None], rgb(base) * .72, np.where((x % step == 1)[..., None], rgb(base) * 1.12, im)) if step else im


def checker(S, a, b, seed):
    x, y = grid(S); T = 40; m = (x // T + y // T) % 2 == 0; lx, ly = x % T, y % T; w = fbm(x * 24 / S, y * 24 / S, 24, 24, seed, 3); v = np.abs(w - .5) < .02
    f = 1 + (H(x // T, y // T, seed) - .5) * .1 + (w - .5) * .2 - .09 * v + (H(x, y, seed + 1) - .5) * .03 + .06 * ((lx == 1) | (ly == 1)) - .06 * ((lx == T - 1) | (ly == T - 1)); f = np.where((lx == 0) | (ly == 0), .72, q(f, 34)); return np.where(m[..., None], col(a, f), col(b, f))


def concrete(S, base, seed):
    x, y = grid(S); w = fbm(x * 6 / S, y * 6 / S, 6, 6, seed + 30, 2); a = fbm(x * 12 / S + w * 2, y * 12 / S, 12, 12, seed, 4); tr = np.abs(np.sin((a * 9 + w * 5) * np.pi))   # أقواس المالج
    h = H(x, y, seed + 9); f = 1 + (a - .5) * .34 + np.where(tr < .07, -.07, np.where(tr > .985, .035, 0)) + (H(x, y, seed + 3) - .5) * .07 + np.where(h < .012, -.2, np.where(h > .99, .12, 0))
    for g in (x, y): f = np.where(g % 160 == 0, .62, np.where(g % 160 == 1, f + .1, f))
    return col(base, q(f, 34))


CHIP = ["#f4f1e4", "#8f8c80", "#b7b4a5", "#5f7f6c", "#a67a5a", "#8fae9a", "#dedbcb"]
MATS = {  # اسم الملف: (المقاس، الرسم)
    "terrazzo": lambda: terrazzo(640, "#cfcab8", CHIP, 330), "linoleum_sage": lambda: lino(640, "#9dbd9f", "#b9d2b6", 410), "octagon_mint": lambda: cabochon(320, "#e3ebe4", "#9fb3a8", "#3f8a67", 420),
    "basket_oak": lambda: basket(640, 10, 4, "#8a5732", 430), "hexagon_flowers": lambda: hexes(320, "#ecebe1", "#4f9371", "#aeb0a4", 440), "antislip_slate": lambda: tiles(320, 16, "#6d8698", "#42535f", 450, True, .09),
    "quarry_red": lambda: tiles(320, 20, "#a9583c", "#6c4a3a", 460, False, .1, .07), "pine_planks": lambda: boards(640, 16, "#dcb987", 470, 2, True, tone=.1), "bamboo": lambda: bamboo(640, "#c98f45", 480),
    "octagon_black": lambda: octagon(320, 16, "#eef0ec", "#2e343a", "#a9aeab", 490), "herringbone_honey": lambda: herring(640, 10, 4, "#c48446", 500), "checker_teal": lambda: checker(640, "#eee2c6", "#4f8c8a", 510),
    "walnut_planks": lambda: boards(640, 10, "#8f5a3a", 520, 3, True, vert=True), "concrete": lambda: concrete(640, "#a6a297", 530)}
USE = {"ward": "linoleum_sage", "ward_toilet": "antislip_slate", "examination": "octagon_mint", "doctor_office": "basket_oak", "corridor": "terrazzo", "pharmacy": "hexagon_flowers", "reception": "terrazzo", "sterile_store": "quarry_red", "stairs": "terrazzo",
       "ingrid": "pine_planks", "bao": "bamboo", "home_bath": "octagon_black", "home_corridor": "walnut_planks", "living": "herringbone_honey", "home_kitchen": "checker_teal", "home_stairs": "terrazzo", "roof_stairs": "concrete"}


# ---------- طبقة الغرفة ----------
class Layer:
    def __init__(s, name):
        s.name = name; s.f, c, r, w, h = ROOMS[name]; s.w, s.h = w * Q, h * Q; s.im = np.zeros((s.h, s.w, 4), np.uint8); s.R = np.random.RandomState(900 + list(ROOMS).index(name)); s.c, s.r = c, r
        rows = MAPS[s.f].split("\n") if s.f < 2 else None; ch = lambda a, b: rows[b][a] if rows else "." if c <= a < c + w and r <= b < r + h else "d" if (a, b) == (7, 18) else "#"
        pad = np.zeros(((h + 2) * Q, (w + 2) * Q), bool); dr = pad.copy()
        for b in range(h + 2):
            for a in range(w + 2):
                k = ch(c - 1 + a, r - 1 + b) if 0 <= c - 1 + a < 22 and 0 <= r - 1 + b < 26 else "#"; box = (slice(b * Q, b * Q + Q), slice(a * Q, a * Q + Q)); pad[box] = k in "#w"; dr[box] = k in "dD"
        s.wall = s.dist(pad); s.edge = s.dist(pad | dr); s.solid = pad[Q:-Q, Q:-Q]   # البعد عن الجدار (الباب فراغ)، والبعد عنه والباب يُحسب جدارًا (للأحزمة)
    def dist(s, m, n=44):   # بعد بزوايا قائمة
        d = np.where(m, 0, 99); cur = m.copy()
        for i in range(1, n):
            g = cur.copy(); g[1:] |= cur[:-1]; g[:-1] |= cur[1:]; cur = g.copy(); cur[:, 1:] |= g[:, :-1]; cur[:, :-1] |= g[:, 1:]; d = np.where(cur & (d == 99), i, d)
        return d[Q:-Q, Q:-Q]
    def put(s, m, c, a=255):
        c = np.broadcast_to(c, (s.h, s.w, 3)) if np.ndim(c) < 3 else c; A = s.im[..., 3:] / 255.0; B = a / 255.0; O = B + A * (1 - B); N = (c * B + s.im[..., :3] * A * (1 - B)) / np.maximum(O, 1e-6)
        s.im = np.where(m[..., None], np.concatenate([np.clip(N, 0, 255), O * 255], -1).round().astype(np.uint8), s.im)
    def px(s, x, y, c, a=255):
        if 0 <= x < s.w and 0 <= y < s.h and not s.solid[y, x]:
            o = s.im[y, x]; s.im[y, x] = (*c, a) if o[3] < a else (*[int(o[i] + (c[i] - int(o[i])) * a / 255) for i in range(3)], o[3])
    def band(s, a, b, base, speck=True, line="#a98a4e"):   # حزام بين بعدين، وعلى حديه شريط
        y, x = np.mgrid[0:s.h, 0:s.w]; d = s.edge; f = 1 + (H(x, y, 31) - .5) * .1; c = col(base, q(f, 26))
        if speck: h = H(x, y, 32); c = np.where((h < .05)[..., None], rgb(base) * 1.5, np.where((h > .95)[..., None], rgb(base) * .68, c))
        s.put((d >= a) & (d <= b), c); 
        if line: s.put((d == a - 1) | (d == b + 1), rgb(line))
    def woodband(s, a, b, base):   # إطار خشب داكن حول الباركيه
        y, x = np.mgrid[0:s.h, 0:s.w]; d = s.edge; side = np.minimum(x, s.w - 1 - x) < np.minimum(y, s.h - 1 - y); u = np.where(side, y, x); f = 1 + (VN(u / 30.0, d * .7, 10**6, 10**6, 41) - .5) * .3 - .12 * (VN(u / 50.0, d * .35, 10**6, 10**6, 43) % .2 < .025)
        f = np.where((d == a) | (u % 130 == 0), .6, np.where(d == a + 1, f + .08, np.where(d == b, .62, f))); s.put((d >= a) & (d <= b), col(base, q(f, 26)))
    def contact(s):   # ظل الجدار على الأرض بثلاث درجات
        for a, b, v in ((1, 2, 92), (3, 5, 52), (6, 10, 24)): s.put((s.wall >= a) & (s.wall <= b), rgb("#1c140e"), v)
    def scuff(s, n, dark=46):   # احتكاك أحذية، أكثره قرب الأبواب ووسط الغرفة
        for _ in range(n):
            x, y, L, sl = int(s.w * s.R.beta(2, 2)), int(s.h * s.R.uniform(.03, .97)), s.R.randint(4, 15), s.R.uniform(-.6, .6)
            for t in range(L): s.px(x + t, y + int(round(t * sl)), (40, 30, 22), dark)
    def worn(s, pts, r=26, a=34):   # ممشى لمّعه المشي: نقط متفرقة أفتح، أكثف في وسطه
        y, x = np.mgrid[0:s.h, 0:s.w]; D = np.full((s.h, s.w), 1e9)
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            t = np.clip(((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / max(1, (x1 - x0) ** 2 + (y1 - y0) ** 2), 0, 1); D = np.minimum(D, np.hypot(x - x0 - t * (x1 - x0), y - y0 - t * (y1 - y0)))
        s.put((H(x // 2, y // 2, 61) < .62 * (1 - D / r)) & (s.im[..., 3] == 0), rgb("#fff6e2"), a)
    def crack(s, x, y, n, ang, c=(58, 50, 42)):
        fx, fy = x, y
        for i in range(n):
            ang += s.R.uniform(-.55, .55) * (1 if i % 4 == 0 else .2); fx += np.cos(ang); fy += np.sin(ang) * .9; X, Y = int(fx), int(fy); s.px(X, Y, c, 200); s.px(X, Y + 1, (255, 250, 238), 70)
            if i == n // 2: a2, gx, gy = ang + .9, fx, fy
        for i in range(n // 3): gx += np.cos(a2); gy += np.sin(a2); s.px(int(gx), int(gy), c, 160)
    def chip(s, tx, ty, T, c=(122, 112, 98)):   # ركن بلاطة مكسور
        for j in range(1, 7):
            for i in range(1, 8 - j + s.R.randint(0, 2)): s.px(tx * T + i, ty * T + j, tuple(int(v * (.82 if j == 1 or i == 1 else 1)) for v in c))
            s.px(tx * T + 9 - j, ty * T + j, (250, 246, 236), 190)
    def newtile(s, tx, ty, T, base):   # بلاطة استُبدلت بأخرى لم تطابق لونها
        y, x = np.mgrid[0:s.h, 0:s.w]; m = (x // T == tx) & (y // T == ty); lx, ly = x % T, y % T; f = 1 + (H(x, y, 71) - .5) * .07 + .1 * ((lx == 1) | (ly == 1)) - .1 * ((lx == T - 1) | (ly == T - 1)); s.put(m & (lx > 0) & (ly > 0), col(base, q(f, 30)))
    def drain(s, x, y):   # بالوعة فولاذ 20 سم، وأرضها تميل إليها
        for j in range(-10, 11):
            for i in range(-10, 11):
                d = i * i + j * j
                if d > 104: continue
                c = (66, 74, 78) if d > 84 else (214, 220, 222) if d > 60 and i + j < 0 else (142, 150, 155) if d > 60 else (26, 30, 33) if j % 4 in (1, 2) and abs(i) != 0 else (176, 184, 188); s.px(x + i, y + j, c)
    def cross(s, cx, cy):   # صليب المستشفى مرصّعًا في التيرازو داخل دائرة نحاس
        y, x = np.mgrid[0:s.h, 0:s.w]; d = np.hypot(x - cx + .5, y - cy + .5); h = H(x, y, 81); sp = np.where(h < .06, 1.3, np.where(h > .94, .78, 1 + (H(x, y, 82) - .5) * .08)); X, Y = np.abs(x - cx + .5), np.abs(y - cy + .5)
        cr = lambda a, b: ((X < a) & (Y < b)) | ((X < b) & (Y < a)); s.put(d < 92, rgb("#a98a4e")); s.put(d < 89, col("#4a8a68", q(sp, 24))); s.put(d < 72, rgb("#a98a4e")); s.put(d < 70, col("#ece7d6", q(.5 + sp / 2, 40))); s.put(cr(20, 54), rgb("#a98a4e")); s.put(cr(18, 52), col("#b5483c", q(sp, 24)))


def details():
    out = {}
    def L(n): out[n] = Layer(n); return out[n]
    a = L("corridor"); a.band(14, 25, "#4a8a68"); a.worn([(120, 0), (120, 1920)], 52); a.worn([(0, 1000), (120, 900)], 40); a.crack(70, 420, 74, 1.1); a.crack(178, 1480, 60, 2.2); a.crack(96, 1690, 34, .4); a.scuff(90)
    a = L("reception"); a.band(14, 25, "#4a8a68"); a.cross(240, 360); a.worn([(0, 80), (110, 190), (400, 420), (560, 440)], 44); a.crack(70, 560, 60, -.5); a.scuff(70)
    a = L("stairs"); a.worn([(480, 40), (360, 90), (100, 100), (60, 190)], 34); a.crack(300, 60, 40, .3); a.scuff(26)
    a = L("ward"); a.band(1, 13, "#5f8f6c", False, None); a.put(a.edge == 14, rgb("#dfe9d8")); a.worn([(0, 320), (360, 320), (700, 320)], 46, 30); a.worn([(240, 320), (240, 640)], 32, 30); a.scuff(95)
    for x in (110, 290, 470, 650):  # أثر عجلات الأسرّة
        for dx in (0, 46):
            for t in range(50 + a.R.randint(30)): a.px(x + dx + int(round(np.sin(t / 19.0) * 1.3)), 250 + t, (38, 52, 42), 58); a.px(x + dx + 1 + int(round(np.sin(t / 19.0) * 1.3)), 250 + t, (38, 52, 42), 36)
    a = L("ward_toilet"); a.drain(456, 136); a.newtile(8, 11, 16, "#8b979c"); a.newtile(31, 4, 16, "#8b979c"); a.newtile(32, 4, 16, "#8b979c"); a.chip(15, 9, 16, (88, 92, 92)); a.crack(600, 150, 26, 1.0, (34, 42, 48)); a.scuff(24)
    a = L("examination"); a.worn([(0, 120), (200, 200), (420, 240)], 40, 30); a.chip(6, 7, 40); a.chip(14, 3, 40); a.crack(330, 330, 46, .5, (84, 92, 88)); a.newtile(11, 9, 40, "#d3dcc9"); a.scuff(60)
    a = L("doctor_office"); a.woodband(1, 19, "#5a3420"); a.worn([(0, 120), (200, 160), (380, 170)], 40, 13); a.scuff(44)
    a = L("pharmacy"); a.band(1, 4, "#3f7a5c", False, None); a.crack(120, 130, 44, .8, (110, 112, 104)); a.scuff(36)
    a = L("sterile_store"); a.drain(240, 176); a.chip(7, 11, 20, (104, 78, 64)); a.chip(17, 4, 20, (104, 78, 64)); a.newtile(4, 6, 20, "#c27b56"); a.newtile(19, 12, 20, "#c27b56"); a.crack(300, 250, 34, .3, (62, 34, 24)); a.scuff(26, 60)
    a = L("home_corridor"); a.worn([(120, 0), (120, 1920)], 60, 13); a.scuff(90)
    a = L("ingrid"); a.worn([(0, 280), (260, 330), (420, 330)], 44, 20); a.scuff(56)
    a = L("bao"); a.worn([(0, 280), (260, 330), (420, 330)], 44, 16); a.scuff(50)
    a = L("home_bath"); a.band(5, 10, "#2e343a", False, "#a9aeab"); a.drain(560, 320); a.crack(200, 300, 40, .7, (112, 116, 116)); a.scuff(26, 34)
    a = L("living"); a.woodband(1, 19, "#70401f"); a.worn([(480, 440), (300, 470), (240, 880)], 46, 14); a.scuff(66)
    a = L("home_kitchen"); a.newtile(9, 11, 40, "#dccda6"); a.crack(130, 430, 40, .9, (70, 74, 70)); a.scuff(50)
    a = L("home_stairs"); a.worn([(480, 40), (360, 90), (60, 100), (60, 190)], 34); a.scuff(26)
    a = L("roof_stairs"); a.crack(330, 20, 96, 1.2); a.crack(100, 130, 54, -.3); a.worn([(480, 190), (420, 100), (60, 110)], 34, 24); y, x = np.mgrid[0:a.h, 0:a.w]  # بقعة رطوبة عند باب السطح
    e = np.hypot((x - 470) / 1.25, y - 200) + (fbm(x / 22.0, y / 22.0, 10**6, 10**6, 91, 3) - .5) * 70; a.put(e < 74, rgb("#3c3a36"), 40); a.put((e >= 74) & (e < 76.5), rgb("#ece8dc"), 90); a.put(e < 44, rgb("#3c3a36"), 34); a.scuff(34)
    for l in out.values(): l.contact(); l.im[l.solid] = 0
    return out


def strips():
    """فاصل معدني بين مادتين عند باب: نحاس بعرض 6 بكسلات ومسامير. v لباب في جدار عمودي، h لباب في جدار أفقي"""
    c = ["#5c4522", "#e6cf92", "#c9a75c", "#b8954c", "#94743a", "#453318"]; im = np.zeros((6, Q, 4), np.uint8); im[..., 3] = 255
    for i, h in enumerate(c): im[i, :, :3] = rgb(h)
    for x in (8, 40, 71): im[2:4, x:x + 2, :3] = rgb("#6a5228"); im[2, x, :3] = rgb("#f4e6bc")
    return {"strip_h": im, "strip_v": im.transpose(1, 0, 2)}


def write():
    os.makedirs(os.path.join(ROOT, DIR, "materials"), exist_ok=True); os.makedirs(os.path.join(ROOT, DIR, "details"), exist_ok=True)
    J = os.path.join(ROOT, "pics.json"); P = json.load(open(J, encoding="utf8")); ix = {f: i for i, f in enumerate(P["files"])}; fn = {}; tot = 0
    def save(k, sub, im):
        nonlocal tot; f = DIR + sub + k.replace("strip_", "metal_strip_") + ".png"; p = os.path.join(ROOT, f)
        if im.mode == "RGB": im = im.quantize(200, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE); im.save(p, optimize=True, bits=8)
        else: im.save(p, optimize=True)
        tot += os.path.getsize(p)
        if f not in ix: ix[f] = len(P["files"]); P["files"].append(f)
        return [ix[f], 0, 0, im.width, im.height, 0, 0, im.width, im.height]
    for k, d in MATS.items(): fn["m_" + k] = save(k, "materials/", Image.fromarray(np.roll(np.clip(d(), 0, 255).round().astype(np.uint8), TOP, 0)))
    for k, l in details().items(): fn["d_" + k] = save(k, "details/", Image.fromarray(l.im))
    for k, a in strips().items(): fn[k] = save(k, "details/", Image.fromarray(a.copy()))
    P["fn"]["s1Fl"] = fn; t = '{"packs":%d,"files":%s,\n"fn":{\n' % (P["packs"], json.dumps(P["files"], ensure_ascii=False, separators=(",", ":")))
    t += ",\n".join(json.dumps(k, ensure_ascii=False) + ":" + json.dumps(v, ensure_ascii=False, separators=(",", ":")) for k, v in P["fn"].items()) + "\n}}"; open(J, "w", encoding="utf8").write(t); print(len(fn), "صورة،", tot // 1024, "كيلوبايت")


if __name__ == "__main__": write()
