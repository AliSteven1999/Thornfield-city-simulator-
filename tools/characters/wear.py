"""قطع الملابس: كل دالة ترسم صنفًا واحدًا على أي جسد. أدواتها في cloth.py.

الطبقات: T الجذع، RA وLA الكمّان (NA وFA من الجانب)، RL وLL الساقان (NL وFL)، F ما ينسدل فوق الساقين (تنورة أو معطف)، وRS وLS مكانه عند الجلوس (lap)، H الرأس.
"""
import numpy as np
from cloth import *

R2, R3 = 1, 2  # لون القطعة الثاني والثالث


def _h(m, k=0.72): return tube(m, k)[0]


def _at(x): return int(round(float(x)))


# ---------------------------------------------------------------- الأعلى ----------------------------------------------------------------
def top(v, y1, ease=1, k=0.3, neck=5, vee=False, half=None, sl=0.62, sease=None, mat="cotton", folds=1.0, loose=0.5, hem=2, bell=0, flare=0, lift=0, cut=None, knit=False, join=False):
    """بدن وكمّان: أساس كل ما يُلبس في الأعلى. cut يقصّ البدن (فتحة أمامية)."""
    g = Gar(v); g.t = {}; g.y1 = y1; m = v.collar(v.body(v.nb - 6, y1, ease, k, flare, hem), neck, half, vee, lift); h = trunk_tube(v, m); body_folds(v, h, m, folds, loose); q = tones(m, h, mat)
    if cut is not None: q[cut] = -1
    g.q["T"] = q
    if not join: g.rim("T", YY > y1 - 8, "down", LN)
    if cut is not None: g.rim("T", ndi.binary_dilation(cut, C8), "left right", LN)
    if knit: _knit(g, "T", v.cx)
    if sl > 0:
        for a in v.hs:
            sm, t = v.sleeve(a, sl, ease if sease is None else sease, bell); sh = _h(sm, 0.8); arm_folds(v, sh, a, sl, folds); n = a + "A"; g.add(n, sm, sh, mat, -0.10 if v.side and a == "F" else 0)
            if knit: _knit(g, n, None, v.ja[a])
            if v.side and a == "F": g.dark("FA", sm)
            g.rim(n, t > sl - 0.5, "down", LN); g.t[a] = t
    return g


def _knit(g, n, cx, J=None):
    """جديلة الصوف: خطوط طولية متباعدة تتبع القطعة."""
    q = g.q[n]; xl, xr = edges(q >= 0)
    for y in range(H):
        if np.isnan(xl[y]): continue
        mid = (xl[y] + xr[y]) / 2 if cx is None else cx; w = max((xr[y] - xl[y]) / 2, 3)
        for u in ((-0.62, -0.22, 0.22, 0.62) if cx is not None else (0.0,)):
            x = _at(mid + u * w); g.ink(n, [(x, y)] if y % 4 < 2 else [(x + 1, y)], ("+", 1))


def _cuff(g, a, sl, w=0.13, rib=False, ramp=None, line=True):
    """سوار الكمّ: خط فوقه، وتضليع إن كان صوفًا."""
    t = g.t[a]; n = a + "A"; q = g.q[n]; m = (q >= 0) & (t > sl - w)
    if ramp is not None: g.ramp(n, m, ramp)
    if line: up = m & np.roll((q >= 0) & ~m, 1, 0); g.ink(n, pts(up & (q % 6 != LN)), ("+", 2)); m &= ~up
    if rib: g.ink(n, [(x, y) for x, y in pts(m) if x % 2 == 0 and q[y, x] % 6 != LN], ("+", 1))


def _stitch(v, g, a, d=3):
    """خياطة طرف الكمّ على بعد d من حافته."""
    n = a + "A"; q = g.q[n]; J = v.ja[a]; k = 0 if g.t[a][q >= 0].max() <= 1 else 1; L = np.hypot(J[k + 1][0] - J[k][0], J[k + 1][1] - J[k][1]); t = g.t[a]; e = t[q >= 0].max(); g.ink(n, pts((q >= 0) & (q % 6 != LN) & (t > e - (d + 0.6) / L) & (t <= e - (d - 0.4) / L)), ("+", 1))


def _hem(v, g, h=5, rib=True, ramp=None):
    """شريط أسفل البدن: مضلّع في الصوف."""
    q = g.q["T"]; m = q >= 0; low = np.where(m.any(0), H - 1 - np.argmax(m[::-1], 0), -1); b = m & (YY > low[None] - h)
    if ramp is not None: g.ramp("T", b, ramp)
    g.ink("T", pts(b & (YY == low[None] - h + 1)), ("+", 2))
    if rib: g.ink("T", [(x, y) for x, y in pts(b & (YY > low[None] - h + 1)) if x % 2 == 0 and q[y, x] % 6 != LN], ("+", 1))


def _crew(v, g, neck=5, w=2, ramp=None, rib=False, half=None):
    """ياقة مستديرة: شريط بعرض w حول الفتحة."""
    q = g.q["T"]; m = q >= 0; r = v.nw if half is None else half; box = (YY < v.nb + neck + 7) & (np.abs(XX - v.nx) < r + 4); op = ~m & (YY < v.nb + neck + 3) & (np.abs(XX - v.nx) < r + 1.8) & (YY > v.nb - 12); d = ndi.distance_transform_edt(~op); band = m & box & (d <= w + 0.6)
    if ramp is not None: g.ramp("T", band, ramp)
    g.ink("T", pts(m & box & (d <= 1.0)), LN, ramp); g.ink("T", pts(m & box & (d > w + 0.6) & (d <= w + 1.6)), ("+", 1))
    if rib: g.ink("T", [(x, y) for x, y in pts(band & (d > 1)) if x % 2 == 0], ("+", 1))


def _mid(v, y):
    """خط منتصف الصدر: في الجانب هو حافة الجسد الأمامية."""
    return _at(v.cx + 0.5)


def _placket(v, g, y0, y1, step=9, btn=FX, wide=True, ramp=None):
    """شريط الأزرار من y0 إلى y1."""
    q = g.q["T"]
    if v.d == "N": return
    if v.side:
        xl = edges(q >= 0)[0]
        for y in range(y0 + 3, y1, step):
            if not np.isnan(xl[y]): g.ink("T", [(int(xl[y]) + 1, y), (int(xl[y]) + 1, y + 1)], btn)
        g.ink("T", [(int(xl[y]) + 3, y) for y in range(y0 + 1, y1) if not np.isnan(xl[y])], ("+", 1)); return
    c = _mid(v, y0)
    if ramp is not None: g.ramp("T", (np.abs(XX - c) <= 2) & (YY >= y0) & (YY <= y1), ramp)
    g.ink("T", [(c - 2, y) for y in range(y0, y1)], ("+", 1))
    if wide: g.ink("T", [(c + 2, y) for y in range(y0, y1)], ("+", 2))
    for y in range(y0 + 3, y1 - 1, step): g.ink("T", [(c, y), (c, y + 1)], btn); g.ink("T", [(c + 1, y + 1)], ("+", 1))


def _collar(v, g, ramp=0, size=1.0, tone=LI, close=True, n="T"):
    """ياقة قميص مطوية: طرفان مثلثان من الأمام، وشريط من الخلف."""
    nb, w, c = v.nb, v.nw, v.nx
    if v.d == "N": m = (np.abs(XX - c) <= w + 2.5) & (YY >= nb - 5) & (YY <= nb + 0); g.flap(n, m, tone, ramp); return
    if v.side:
        g.flap(n, poly([(c - w - 1, nb - 1), (c + w + 1, nb - 6), (c + w + 1, nb - 1), (c + 1, nb + 1)]), tone, ramp); g.flap(n, poly([(c - w - 1, nb - 1), (c - 1, nb - 2), (c - 2, nb + 3), (c - w, nb + 8 * size)]), tone, ramp); return
    y0 = nb + (4 if close else 8)
    for s in (-1, 1): g.flap(n, poly([(c + s * (w + 0.5), nb - 4), (c + s * 0.8, y0), (c + s * 4 * size, y0 + 6 * size), (c + s * (w + 3.5), nb + 1)]), tone if s < 0 else min(tone + 1, SH), ramp)


def _pocket(v, g, u=0.45, y=None, w=8, h=9, flap=False, ramp=None, side=1, n="T", tone=("+", 2)):
    """جيب مخيط على يسار الصدر. u موضعه بين المنتصف والحافة."""
    if v.d != "S": return
    q = g.q[n]; xl, xr = edges(q >= 0); y = v.y(76) if y is None else y; c = v.cx + 0.5; e = xr[y] if side > 0 else xl[y]; x0 = _at(c + (e - c) * u - w / 2); g.ink(n, path([(x0, y), (x0 + w, y), (x0 + w, y + h - 2), (x0 + w // 2, y + h), (x0, y + h - 2), (x0, y)]), tone, ramp)
    if flap: g.ink(n, path([(x0, y + 3), (x0 + w // 2, y + 5), (x0 + w, y + 3)]), tone, ramp); g.ink(n, [(x0 + w // 2, y + 4)], FX + 2)
    return x0


def _pat(v, g, kind, names=None):
    """نقشة على القماش: مربعات أو أقلام أو زهور أو أشكال، تحفظ تظليله."""
    for n in names or [k for k in g.q if k != "H"]:
        q = g.q[n]; m = (q >= 0) & (q % 6 != LN); a = n[0]
        if n[1:] == "A": J = v.ja[a]; t = g.t[a]; f = t * np.hypot(J[1][0] - J[0][0], J[1][1] - J[0][1]); u = XX - np.interp(YY, [z[1] for z in J[:3]], [z[0] for z in J[:3]]) + 40
        else: f = YY - v.nb; u = XX - v.cx - 0.5 + 60
        f = np.floor(f + 60.01).astype(int); u = np.floor(u + 0.01).astype(int)
        if kind == "plaid":
            a1, b1 = (u % 12) < 4, (f % 12) < 4; g.dark(n, m & (a1 ^ b1), 1); g.dark(n, m & a1 & b1, 2); k = m & ((u % 12 == 7) | (f % 12 == 7)); g.ramp(n, k, R2); g.dark(n, k & (a1 | b1), 1)
        elif kind == "stripes": g.ramp(n, m & (f % 7 < 2), R2)
        elif kind == "pins": g.ramp(n, m & (u % 5 == 0), R2)
        elif kind == "check": g.ramp(n, m & ((u // 3 + f // 3) % 2 == 0), R2)
        else:
            r = f // 9; s = (u + (r % 2) * 5) % 10; w = f % 9
            if kind == "flor": g.ramp(n, m & (((s == 4) | (s == 6)) & ((w == 3) | (w == 5)) | (s == 5) & ((w == 2) | (w == 6)) | (w == 4) & ((s == 3) | (s == 7)) ), R2); g.ramp(n, m & (s == 5) & (w == 4), R3); g.ink(n, pts(m & ((s == 7) & (w == 7) | (s == 8) & (w == 6))), ("+", 1))
            elif kind == "dots": g.ramp(n, m & ((s == 4) | (s == 5)) & ((w == 4) | (w == 5)), R2)
            elif kind == "leaf": g.ramp(n, m & (np.abs(s - 5) + np.abs(w - 4) <= 2) & (s >= 3), R2); g.ramp(n, m & (np.abs(s - 5) + np.abs(w - 4) == 0), R3)
            elif kind == "kente":
                k = f % 16; b = (u // 5) % 2; g.ramp(n, m & (k < 5) & (b == 0), R2); g.ramp(n, m & (k < 5) & (b == 1) & (u % 5 != 0), R3); g.ramp(n, m & (k == 6), R3); g.ramp(n, m & ((k == 5) | (k == 7)), R2)


def tank(v, y1=130):
    """قميص داخلي بلا كمّين: حمّالتان عريضتان وفتحة مستديرة."""
    g = Gar(v); g.t = {}; nb, w, c = v.nb, v.nw, v.nx; m = v.body(nb - 6, v.y(y1), 0.7, 0.6, 0, 0); J = v.ja[v.hs[1]]; J0 = v.ja[v.hs[0]]; dx = np.abs(XX - c)
    if v.side: m &= (YY > nb + 3) & ~((np.hypot(XX - J[0][0], (YY - J[0][1] - 4) * 0.62) < 7.6) | (YY < J[0][1] + 4) & (np.abs(XX - J[0][0]) < 7 - (J[0][1] - YY) * 0.35) & (YY > nb + 2) & (XX < J[0][0] - 2)); m &= ~((XX < c - 1) & (YY < nb + 10 - (XX - c + 6) * 0.4))
    else:
        d = 11 if v.d == "S" else 7; hole = np.hypot(dx / (w + 2.2), np.clip(YY - nb + 2, 0, 99) / d) <= 1; o = abs(J0[0][0] - c); arm = dx > o - 4.5 + np.clip((YY - J[0][1] - 6) / 6, 0, 1) ** 2 * 5; arm &= YY < J[0][1] + 13; m &= ~hole & ~arm & (YY > nb - 4)
    m = _denub(m); lb, n = ndi.label(m, C4); m = lb == 1 + int(np.argmax(ndi.sum(m, lb, range(1, n + 1)))) if n > 1 else m; h = trunk_tube(v, m); body_folds(v, h, m, 0.8, 0.3); g.q["T"] = tones(m, h); g.rim("T", YY < v.y(90), "up left right", DP); g.rim("T", YY > v.y(120), "down", LN); return g


def tee(v, big=0, stripe=0, stripes=0, sl=None, pr=None, under=0):
    g = top(v, v.y(140 if big else 137), 2 if big else 1, 0.12 if big else 0.22, 5, sl={"long": 1.93, None: 0.95 if big else 0.62}[sl], sease=2 if big else 1.2, loose=1.0 if big else 0.6)
    if stripes: _pat(v, g, "stripes")
    if stripe:
        for n in g.q: g.ramp(n, (YY >= v.y(86)) & (YY <= v.y(94)), R2); g.ink(n, pts((YY == v.y(86) - 1) & (g.q[n] >= 0) | (YY == v.y(94) + 1) & (g.q[n] >= 0)), ("+", 1))
    _crew(v, g); [_stitch(v, g, a) for a in v.hs]; _hemline(v, g)
    if pr and v.d == "S": _print(v, g, pr)
    return g


def _hemline(v, g, d=3):
    q = g.q["T"]; m = q >= 0; low = np.where(m.any(0), H - 1 - np.argmax(m[::-1], 0), -1); g.ink("T", pts(m & (YY == low[None] - d) & (q % 6 != LN)), ("+", 1))


PRINTS = {  # رسمة على الصدر، بأحد عشر عمودًا: 2 اللون الثاني و3 الثالث و. فراغ
    "sun": ["...2...2...", ".2..222..2.", "...22222...", "..2222222..", "22222222222", "..2222222..", "...22222...", ".2..222..2.", "...2...2..."],
    "star": [".....2.....", ".....2.....", "....222....", "22222222222", "..2222222..", "...22222...", "..222.222..", ".22.....22."],
    "band": ["22222222222", "2.........2", "2.33.3.33.2", "2.3..3..3.2", "2.33.3.33.2", "2.........2", "22222222222"],
    "num": ["..22..222..", ".222..2.22.", "..22....22.", "..22...22..", "..22..22...", "..22..22...", ".2222.2222."],
    "wave": ["...222.....", "..22222....", ".22...22...", ".2.....2..2", "22.....2222", "2......22..", "22222222222"],
    "bolt": [".....222...", "....222....", "...222.....", "..2222222..", ".....222...", "....222....", "...222.....", "...22......", "...2......."],
    "fly": [".2.......2.", "222.2.2.222", "2322.2.2232", "22332.23322", ".222232222.", "..2223222..", ".2322.2232.", ".222...222.", "..2.....2.."],
    "heart": ["..22...22..", ".2222.2222.", ".222222222.", ".222222222.", "..2222222..", "...22222...", "....222....", ".....2....."]}


def _print(v, g, k):
    c = _mid(v, 0); y0 = v.y(78)
    for j, r in enumerate(PRINTS[k]):
        for i, z in enumerate(r):
            if z != ".": g.ramp("T", (XX == c - 5 + i) & (YY == y0 + j), R2 if z == "2" else R3)


def shirt(v, sl="long", epa=0, badge=0, plaid=0, pat=None, open=0, under=0, big=0, tuck=0, soft=0, col=0):
    """قميص بأزرار: مغلق أو مفتوح فوق قميص داخلي."""
    s1 = {"roll": 1.12, "short": 0.72, "long": 1.95}[sl]; y1 = v.y(116 if tuck else 141 if big else 138); c = v.cx + 0.5; cut = None
    if open and v.d == "S": cut = (np.abs(XX - c) < 3.5 + np.clip((YY - v.nb) / 40, 0, 2) + 5 * np.clip(1 - (YY - v.nb) / 22, 0, 1)) & (YY > v.nb - 8)
    if open and v.side: cut = XX < edges(v.body(v.nb - 6, y1, 1.4, 0.2))[0][:, None] + 4
    g = top(v, y1, 1.6 if big else 1.2, 0.18, 7 if not open else 9, True, v.nw, s1, 1.6, loose=0.9 if big else 0.6, hem=4 if not tuck else 0, cut=cut)
    if plaid: _pat(v, g, "plaid")
    if pat: _pat(v, g, pat if isinstance(pat, str) else "leaf")
    if v.d == "N": g.ink("T", [(x, v.y(72) - (1 if abs(x - v.cx) < 8 else 0)) for x in range(20, 112)], ("+", 1)); [g.ink("T", [(_at(v.cx) + o, y) for y in range(v.y(73), y1 - 3)], ("+", 1)) for o in (-1, 2)]
    if not open: _placket(v, g, v.nb + 8, y1 - 1)
    if not tuck: _hemline(v, g)
    if (not open or pat) and not badge: _pocket(v, g, 0.55, flap=bool(epa))
    if epa and v.d == "S": _pocket(v, g, 0.55, flap=True, side=-1)
    for a in v.hs:
        if sl == "roll": _cuff(g, a, s1, 0.17); g.dark(a + "A", (g.t[a] > s1 - 0.03), 1)
        elif sl == "long": _cuff(g, a, s1, 0.15); J = v.ja[a]; b = v.at(J, 1.87, (3 if J[0][0] < v.cx else -3) if not v.side else 2); g.ink(a + "A", [(_at(b[0]), _at(b[1]))], FX)
        else: _stitch(v, g, a)
    _collar(v, g, R3 if col else 0, close=not open)
    if epa:
        for a in v.hs:
            J = v.ja[a][0]; s = 1 if J[0] < v.cx else -1; n = a + "A"; q = g.q[n]
            if v.side: g.flap(n, (np.abs(XX - J[0]) <= 2) & (YY <= J[1] + 1) & (q >= 0), BA, R2, DP, "left right down", 0)
            else: e = ndi.distance_transform_edt(q >= 0); g.flap(n, (e > 1) & (e <= 4.2) & (np.abs(XX - J[0] - s) <= 4) & (YY <= J[1] + 1), BA, R2, DP, "down left right", 0)
    if badge and v.d == "S":  # نجمة الشرطة
        x, y = _at(c + 11 * v.sw), v.y(77)
        for j, r in enumerate(["...g...", "...g...", "ggGGGgg", ".gGGGg.", "..gGg..", ".gg.gg.", ".g...g."]): [g.ink("T", [(x - 3 + i, y + j)], FX + 2 if z == "G" else FX + 3) for i, z in enumerate(r) if z != "."]
        for (i, j) in ((3, 0), (3, 1), (1, 2), (0, 2)): g.ink("T", [(x - 3 + i, y + j)], FX + 2)
    return g


def polo(v):
    g = top(v, v.y(138), 1.2, 0.2, 7, True, v.nw, 0.68, 1.4); _placket(v, g, v.nb + 8, v.nb + 22, 6); _hemline(v, g); [_cuff(g, a, 0.68, 0.12, True) for a in v.hs]; _collar(v, g); return g


def blouse(v, col=0, sl="long", tuck=1):
    """بلوزة: قماش ناعم، وكمّ واسع يضيق عند المعصم."""
    y1 = v.y(116 if tuck else 134); g = top(v, y1, 1.4, 0.35, 6, True, v.nw, 1.93 if sl == "long" else 0.75, 1.4, "silk", 1.15, 0.8, 0 if tuck else 2, bell=2.2 if sl == "long" else 0.8); _placket(v, g, v.nb + 8, y1 - 1, 8, wide=False); [_cuff(g, a, 1.93 if sl == "long" else 0.75, 0.12) for a in v.hs]
    nb, w, c = v.nb, v.nw, v.nx; r = R3 if col else 0
    if v.d == "S": [g.flap("T", poly([(c + s * (w + 1), nb - 4), (c + s * 0.6, nb + 4), (c + s * 2.5, nb + 9), (c + s * 6, nb + 10), (c + s * (w + 4), nb + 4), (c + s * (w + 4), nb)]), LI if s < 0 else BA, r) for s in (-1, 1)]
    else: _collar(v, g, r)
    return g


def sweater(v, big=0, btn=0, stripes=0, sl="long", vee=0, pr=None):
    s1 = 1.95; y1 = v.y(139 if big else 137); g = top(v, y1, 2.4 if big else 1.8, 0.14, 14 if vee else 5, bool(vee), v.nw + 1 if vee else None, sl=s1, sease=2.4 if big else 1.8, mat="wool", loose=0.4, hem=0, folds=0.9, knit=not stripes)
    if stripes: _pat(v, g, "stripes")
    _hem(v, g, 6); [_cuff(g, a, s1, 0.2, True) for a in v.hs]; _crew(v, g, 14 if vee else 5, 3, rib=True, half=v.nw + 1 if vee else None)
    if pr and v.d == "S": _print(v, g, pr)
    if btn: _placket(v, g, v.nb + 7, y1 - 1, 10)
    return g


def hoodie(v, zip=0):
    """سترة بقلنسوة: القلنسوة منسدلة على الظهر، وجيب واسع أمامي."""
    s1 = 1.95; y1 = v.y(139); g = top(v, y1, 2.4, 0.12, 6, sl=s1, sease=2.3, loose=0.6, hem=0, folds=1.15); _hem(v, g, 6); [_cuff(g, a, s1, 0.17, True) for a in v.hs]; nb, w, c = v.nb, v.nw, v.nx
    if v.d == "N":
        hd = (((XX - c) / (w + 10.5)) ** 2 + ((YY - nb - 3) / 15.0) ** 2 <= 1) & (YY >= nb - 6); xx = np.abs(XX - c); hd |= (xx <= w + 4) & (YY >= nb - 7) & (YY < nb); e = hd & ~ndi.binary_erosion(hd, C4); h = 3 * np.sqrt(np.clip(1 - ((XX - c) / (w + 11)) ** 2, 0, 1)) + 5 * np.sqrt(np.clip(1 - ((YY - nb - 5) / 15.0) ** 2, 0, 1)); q = tones(hd, h); g.q["T"] = np.where(hd, q, g.q["T"]); g.ink("T", pts(e & (YY > nb - 5)), LN); g.ink("T", path([(c, nb - 5), (c, nb + 8)]), ("+", 1)); g.ink("T", path([(c - w - 4, nb), (c - w + 1, nb + 5), (c, nb + 7), (c + w - 1, nb + 5), (c + w + 4, nb)]), ("+", 2))
    elif v.side:
        m = poly([(c - w - 2, nb - 3), (c + 1, nb - 5), (c + w + 1, nb - 8), (c + w + 7, nb - 4), (c + w + 9, nb + 5), (c + w + 5, nb + 11), (c + 2, nb + 5), (c - w - 2, nb + 4)]); h = 4 * np.sqrt(np.clip(1 - ((YY - nb - 1) / 12) ** 2, 0, 1)) - 0.06 * np.abs(XX - c - 4); q = tones(m, h); g.q["T"] = np.where(m, q, g.q["T"]); g.ink("T", pts(m & ~ndi.binary_erosion(m, C4) & (YY > nb - 2)), LN); g.ink("T", path([(c - w, nb + 1), (c + 3, nb), (c + w + 4, nb - 2)]), ("+", 2))
    else:
        for s in (-1, 1): m = poly([(c + s * (w - 1), nb - 5), (c + s * (w + 4), nb - 5), (c + s * (w + 8), nb + 1), (c + s * (w + 4), nb + 6), (c + s * 1, nb + 10), (c + s * 0.6, nb + 5), (c + s * (w - 1), nb)]); g.flap("T", m, LI if s < 0 else BA, 0, LN, "down left right up"); g.ink("T", path([(c + s * (w + 1), nb - 1), (c + s * (w + 3), nb + 2), (c + s * 4, nb + 6)]), ("+", 1))
    if v.d == "S":
        [g.ink("T", path([(c + s * 3, nb + 10), (c + s * 3.4, nb + 22)]), LI, R3) for s in (-1, 1)]; [g.ink("T", [(_at(c + s * 3.4), nb + 23)], SH, R3) for s in (-1, 1)]; c0 = _mid(v, 0); a, b = v.y(112), y1 - 7; w0 = _at(11 * v.sw); g.ink("T", path([(c0 - w0 + 4, a), (c0 + w0 - 4, a), (c0 + w0, b - 8), (c0 + w0, b), (c0 - w0, b), (c0 - w0, b - 8), (c0 - w0 + 4, a)]), ("+", 2))
        if zip: g.ink("T", [(c0, y) for y in range(nb + 11, y1)], FX + 5); g.ink("T", [(c0 - 1, y) for y in range(nb + 11, y1)], ("+", 1))
    elif v.side: xl = edges(g.q["T"] >= 0)[0]; a, b = v.y(112), y1 - 7; g.ink("T", path([(xl[a] + 1, a), (xl[a] + 5, a), (xl[b] + 9, b - 7), (xl[b] + 9, b), (xl[b] + 1, b)]), ("+", 2))
    return g


def scrubs(v):
    g = top(v, v.y(142), 2.2, 0.10, 11, True, v.nw + 1, 0.85, 2.2, loose=1.0); _crew(v, g, 11, 2, half=v.nw + 1); _hemline(v, g); [_stitch(v, g, a) for a in v.hs]; _pocket(v, g, 0.5, w=9, h=10)
    if v.d == "S": xl, xr = edges(g.q["T"] >= 0); [g.ink("T", path([(_at(v.cx + s * 6 * v.sw), v.y(122)), (_at(v.cx + s * 15 * v.sw), v.y(122)), (_at(v.cx + s * 15 * v.sw), v.y(136)), (_at(v.cx + s * 6 * v.sw), v.y(136)), (_at(v.cx + s * 6 * v.sw), v.y(122))]), ("+", 2)) for s in (-1, 1)]
    return g


def track(v, stripe=1):
    s1 = 1.95; y1 = v.y(136); g = top(v, y1, 2.0, 0.14, 5, sl=s1, sease=2.0, hem=0, mat="silk"); _hem(v, g, 5); nb, w, c = v.nb, v.nw, v.nx
    for a in v.hs:
        _cuff(g, a, s1, 0.13, True); n = a + "A"; J = v.ja[a]; off = (3.2 if J[0][0] < v.cx else -3.2) if not v.side else 0; ax = np.interp(YY, [z[1] for z in J[:3]], [z[0] for z in J[:3]]) - (off if v.d != "N" else off)
        g.ramp(n, (np.abs(XX - np.round(ax)) <= 1) & (g.t[a] < s1 - 0.14) & (YY > J[0][1] - 5), R2)
    m = v.trunk & (YY >= nb - 4) & (YY <= nb + 1) & (np.abs(XX - c) < w + 3); m = v.swell(m, 1) & (YY >= nb - 4) & (YY <= nb + 1); g.flap("T", m, LI, 0); g.ink("T", pts(m & (YY == nb - 2)), LI, R2)
    if v.d == "S": c0 = _mid(v, 0); g.ink("T", [(c0, y) for y in range(nb - 4, y1)], FX + 4); g.ink("T", [(c0 + 1, y) for y in range(nb - 4, y1)], LN); [g.ink("T", path([(c0 + s * 8 * v.sw, v.y(118)), (c0 + s * 13 * v.sw, v.y(128))]), ("+", 2)) for s in (-1, 1)]
    return g


def pjtop(v, pat=None, sl="long"):
    """قميص النوم: واسع، بحافة ملوّنة عند الياقة والأزرار والأكمام."""
    s1 = 1.93 if sl == "long" else 0.8; y1 = v.y(142); g = top(v, y1, 2.4, 0.08, 9, True, v.nw, s1, 2.2, loose=1.1)
    if pat: _pat(v, g, pat)
    _placket(v, g, v.nb + 10, y1 - 1, 10); _hemline(v, g, 3); [_cuff(g, a, s1, 0.12, ramp=R2) for a in v.hs]; _collar(v, g, R2, 1.1); _pocket(v, g, 0.52); return g


def tunic(v, trim=0, y1=158):
    """سترة طويلة إلى منتصف الفخذ."""
    g = top(v, v.y(136), 1.8, 0.12, 9, True, v.nw * 0.8, 1.9, 1.8, "silk", 1.0, 0.7, 0, bell=1.5, join=True); f = _flow(v, g, v.y(118), v.y(y1), 1.12, 5, 0.7, "silk", slit=True)
    if trim: _crew(v, g, 9, 2, R2, half=v.nw * 0.8); [_cuff(g, a, 1.9, 0.11, ramp=R2) for a in v.hs]; g.ramp("F", YY > f - 5, R2); g.ink("F", pts((YY == f - 5) & (g.q["F"] >= 0)), LN, R2)
    if trim and v.d == "S": c = _mid(v, 0); g.ramp("T", (np.abs(XX - c) <= 2) & (YY > v.nb + 7) & (YY < v.nb + 26), R2); g.ink("T", [(c + s * 3, y) for s in (-1, 1) for y in range(v.nb + 8, v.nb + 26)], ("+", 1)); [g.ink("T", [(c, y)], FX + 2) for y in range(v.nb + 11, v.nb + 25, 5)]
    return g


def _denub(m):
    """يزيل ما يخرج من الحافة بكسلًا واحدًا، ويسدّ ما يدخل فيها."""
    for _ in range(2): n = ndi.convolve(m.astype(int), np.array([[0, 1, 0], [1, 0, 1], [0, 1, 0]])); m = (m & (n >= 2)) | (n >= 4)
    return m


# ---------------------------------------------------------------- ما ينسدل ----------------------------------------------------------------
def _flow(v, g, y0, y1, flare=1.25, folds=5, amp=1.0, mat="cotton", mat_h=0.5, gap=None, ease=1.6, tight=0, slit=False, seed=0.0, back=False):
    """قماش ينسدل من الخصر أو الورك إلى y1، بطيّات طولية تتسع نحو الحافة. gap نصف الفتحة الأمامية."""
    hipy = v.y(128); xl, xr = v.xl.copy(), v.xr.copy()
    if v.side: far = edges(v.leg["F"]); xl = np.fmin(xl, np.where(np.arange(H) > v.y(140), far[0], np.nan)); xr = np.fmax(xr, far[1])
    ok = np.arange(y0, hipy + 1); L0, R0 = np.nanmin(xl[ok]) - ease, np.nanmax(xr[ok]) + ease; c = (L0 + R0) / 2; w0 = (R0 - L0) / 2; L, R = np.full(H, np.nan), np.full(H, np.nan)
    for y in range(y0, y1 + 1):
        if y <= hipy:
            k = (y - y0) / max(hipy - y0, 1); b = (1 - k) ** 2; L[y] = (xl[y] - ease * 0.7) * b + L0 * (1 - b); R[y] = (xr[y] + ease * 0.7) * b + R0 * (1 - b)
        else: k = (y - hipy) / max(v.y(216) - hipy, 1); w = w0 * (1 + (flare - 1) * k ** 0.8 * 1.6); L[y], R[y] = c - w, c + w
        if y > hipy and not np.isnan(xl[y]): L[y] = min(L[y], xl[y] - ease); R[y] = max(R[y], xr[y] + ease)
    L, R = smooth(L, 2.5), smooth(R, 2.5); u = (XX - (L + R)[:, None] / 2) / ((R - L)[:, None] / 2 + 0.5); u = np.nan_to_num(u, nan=9.0); wave = 1.2 * np.cos(folds * np.pi * np.arcsin(np.clip(u, -1, 1)) / 1.57 + seed)
    m = (np.abs(u) <= 1) & (YY >= y0) & (YY <= y1 - 1.6 * (1 - np.clip(np.abs(u), 0, 1) ** 2) * 0 + np.where(folds > 0, np.round(wave * 0.75 * min(1, amp) * (1 - np.clip(np.abs(u), 0, 1) ** 6)), 0) - 1.5 * np.abs(u) ** 3)
    h = mat_h * np.nan_to_num((R - L)[:, None] / 2) * np.sqrt(np.clip(1 - np.clip(np.abs(u), 0, 0.97) ** 2, 0, 1)); k = np.clip((YY - y0) / max(y1 - y0, 1), 0, 1) ** 0.75; hw = np.nan_to_num((R - L)[:, None] / 2)
    if folds: h = h + amp * k * (hw / folds) * 0.42 * np.cos(folds * np.pi * np.arcsin(np.clip(u, -1, 1)) / 1.57 * 1.0 + seed + 0.25 * np.sin(YY / 19.0))
    m = _denub(m); q = tones(m, h, mat)
    if gap is not None:
        c0 = v.cx + 0.5
        if v.d == "S": cut = np.abs(XX - c0) < gap + np.clip((YY - y0) / max(y1 - y0, 1), 0, 1) * 3.5
        elif v.side: cut = XX < (L[:, None] + 1.5 + np.clip((YY - y0) / max(y1 - y0, 1), 0, 1) * 5)
        else: cut = np.zeros_like(m)
        q[cut & (YY >= y0)] = -1
    if slit and v.side: x = _at(c + 1); q[(XX == x) & (YY > (y0 + y1) / 2 + 4)] = -1
    g.q["F"] = q; f = q >= 0; low = np.where(f.any(0), H - 1 - np.argmax(f[::-1], 0), -1)[None]; low = np.where(low < low.max() - 14, 9 * H, low); g.ink("F", pts(f & (YY == low)), LN)  # عمود ينتهي قبل الحافة طرفٌ جانبي، لا حافة
    if gap is not None: g.rim("F", ndi.binary_dilation(cut, C8) & (YY > y0 + 1), "left right", LN)
    g.low = low; return low


def skirt(v, len="knee", pleat=0, plaid=0, tweed=0, flare=None, y=None):
    """تنورة: حزام على الخصر، وقماش ينسدل فوق الساقين."""
    g = Gar(v); g.t = {}; ys = v.y(113); y1 = v.y(y or {"short": 160, "mid": 168, "knee": 178, "calf": 198, "ankle": 214}[len]); m = v.body(ys, v.y(120), 1, 1.0); g.q["T"] = tones(m, trunk_tube(v, m)); low = _flow(v, g, v.y(117), y1, flare or {"short": 1.45, "mid": 1.4, "knee": 1.3}.get(len, 1.2), 9 if pleat else 5, 1.15 if pleat else 0.85, "wool" if tweed else "cotton"); q = g.q["F"]
    if plaid: _pat(v, g, "plaid")
    if tweed: _pat(v, g, "check", ["F", "T"]) if False else None
    if pleat:
        xl, xr = edges(q >= 0)
        for i in range(-4, 5):
            u = np.sin(i / 9 * np.pi); g.ink("F", [(_at((xl[yy] + xr[yy]) / 2 + u * (xr[yy] - xl[yy]) / 2), yy) for yy in range(v.y(120), y1 - 1) if not np.isnan(xl[yy])], ("+", 2))
    g.ink("F", pts((YY == low - 3) & (q >= 0)), ("+", 1)); g.rim("T", YY < ys + 2, "up", LN); g.ink("T", pts((YY == ys + 4) & (g.q["T"] >= 0)), ("+", 2)); g.ink("F", pts((YY == ys + 4) & (q >= 0)), ("+", 2))
    if v.d == "N": c = _mid(v, 0); g.ink("F", [(c, yy) for yy in range(ys + 4, ys + 20)], ("+", 2))
    return g


def _pina(v):
    """مريلة مدرسية: صدر مربّع بحمّالتين وزرّين، وتنورة بكسرات."""
    g = skirt(v, "knee", 1, y=178); yw = v.y(111); m = v.body(v.nb - 6, yw + 4, 1.6, 0.5); c = v.nx; dx = np.abs(XX - c); J = v.ja[v.hs[0]][0]; yt = v.y(77); w = v.nw + 1
    if v.side: m &= (YY >= yt) & ~(np.hypot(XX - J[0], (YY - J[1] - 6) * 0.6) < 8) | (np.abs(XX - J[0] - 1) <= 2) & (YY < J[1]) & (YY > v.nb + 1) & v.trunk
    else: o = abs(J[0] - c); m &= (YY >= (yt if v.d == "S" else v.y(82))) & (dx < o - 3 + np.clip((YY - J[1] - 8) / 5, 0, 1) * 9) | (np.abs(dx - w - 4.5) <= 2.6) & (YY > v.nb - 4) & v.trunk
    m = _denub(m); h = trunk_tube(v, m); body_folds(v, h, m, 0.8, 0.2, waist=False); k = g.q["T"]; q = tones(m, h); g.q["T"] = np.where(m, q, k); g.rim("T", YY < v.y(95), "up left right", LN); g.ink("T", pts(m & (YY == yw)), LN); g.ink("T", pts(m & (YY == yw + 4)), ("+", 2))
    if v.d == "S": [g.ink("T", [(_at(c + s * (w + 4.5)) + i, yt + 2 + j) for i in (0, 1) for j in (0, 1)], FX + 2) for s in (-1, 1)]; g.ink("T", [(x, yt + 5) for x in range(_at(c - w - 6), _at(c + w + 7))], ("+", 1))
    return g


def dress(v, len="knee", trim=0, col=0, flor=0, kente=0, sl="short", belt=1, pat=None, dots=0, pina=0):
    """فستان: بدن ضيّق عند الخصر وتنورة منسدلة."""
    if pina: return _pina(v)
    if dots: pat = "dots"
    s1 = {"short": 0.7, "long": 1.93, "none": 0, "half": 1.05}[sl]; g = top(v, v.y(111) + (4 if belt else 8), 1.1, 0.55, 7, False, v.nw + 1.5, s1, 1.3, "cotton", 0.9, 0.2, 0, bell=0.8 if s1 < 1 else 1.2, join=True); y1 = v.y({"mid": 170, "knee": 180, "calf": 200, "ankle": 216}[len]); low = _flow(v, g, v.y(111), y1, 1.32 if len in ("mid", "knee") else 1.22, 6, 1.0)
    p = "kente" if kente else "flor" if flor else pat
    if p: _pat(v, g, p)
    for a in v.hs:
        if s1: _cuff(g, a, s1, 0.10, ramp=R2 if trim else None)
    _crew(v, g, 7, 2, R2 if trim else None, half=v.nw + 1.5); q = g.q["F"]
    if trim: g.ramp("F", YY > low - 5, R2); g.ink("F", pts((YY == low - 5) & (q >= 0)), LN, R2)
    else: g.ink("F", pts((YY == low - 3) & (q >= 0) & (q < FX)), ("+", 1))
    yw = v.y(111)
    if belt: g.flap("T", (g.q["T"] >= 0) & (YY >= yw), BA, R2, LN, "up down", 0)
    if col: _collar(v, g, R3, 1.0)
    if v.d == "S" and (col or not p): _placket(v, g, v.nb + (10 if not col else 11), yw - 1, 8, wide=False)
    if v.d == "N": c = _mid(v, 0); g.ink("T", [(c, y) for y in range(v.nb, yw)], ("+", 2))
    return g


def thobe(v, ab=0, gown=0):
    """ثوب من الكتف إلى الكاحل بلا خصر: ثوب رجالي بفتحة أزرار، وعباءة واسعة (ab) بحافة مطرّزة، وثوب نوم (gown) إلى الساق."""
    s1 = 1.9 if ab else 1.94; g = top(v, v.y(124), 2.6 if ab else 1.8, 0.06, 7 if ab or gown else 6, bool(gown), v.nw + (1.5 if ab else 0.5), s1, 2.8 if ab else 1.8, "silk" if ab else "cotton", 1.0, 0.5, 0, bell=2.6 if ab else 1.0 if gown else 0, join=True)
    y1 = v.y(202 if gown else 217); low = _flow(v, g, v.y(108), y1, 1.18 if ab else 1.10, 5, 0.95 if ab else 0.75, "silk" if ab else "cotton", 0.5, None, 2.8 if ab else 2.2); q = g.q["F"]
    if ab or gown: [_cuff(g, a, s1, 0.10, ramp=R2) for a in v.hs]; _crew(v, g, 7, 2, R2, half=v.nw + (1.5 if ab else 0.5)); g.ramp("F", YY > low - 4, R2); g.ink("F", pts((YY == low - 4) & (q >= 0)), LN, R2)
    else: [_cuff(g, a, s1, 0.11) for a in v.hs]; _collar(v, g, 0, 0.8); _pocket(v, g, 0.55); g.ink("F", pts((YY == low - 3) & (q >= 0)), ("+", 1))
    if v.d == "S":
        c = _mid(v, 0)
        if ab: [g.ink(n, [(c + s, y) for y in range(v.nb + 9, y1 - 3)], LI if s < 0 else BA, R2) for n in ("T", "F") for s in (0, 1)]; [g.ink(n, [(c + s, y) for y in range(v.nb + 9, y1 - 3)], ("+", 2)) for n in ("T", "F") for s in (-1, 2)]
        else: _placket(v, g, v.nb + 10, v.y(96), 7, wide=False); g.ink("T", [(c + i, v.y(96)) for i in (-2, -1, 0, 1, 2)], ("+", 2))
    return g


# ---------------------------------------------------------------- الطبقة الخارجية ----------------------------------------------------------------
def outer(v, y1, ease=2.4, gap=5, sl=1.97, sease=2.4, mat="cotton", neck=12, long=None, k=0.12, folds=1.0, flare=1.16, hem=0):
    """سترة أو معطف مفتوح من الأمام: يظهر ما تحته في الوسط."""
    c = v.cx + 0.5; yb = v.nb
    if v.d == "S": cut = (np.abs(XX - c) < gap + (v.nw + 2.5 - gap) * np.clip(1 - (YY - yb + 4) / 30, 0, 1)) & (YY > yb - 9)
    elif v.side: xl = edges(v.body(yb - 6, y1, ease, k))[0]; cut = (XX < np.nan_to_num(xl, nan=0)[:, None] + min(gap, 5) + 1) & (YY > yb + 3)
    else: cut = None
    g = top(v, y1, ease, k, 3 if v.d == "N" else 6, False, v.nw + 1.5, sl, sease, mat, folds, 0.6, hem, cut=cut, join=bool(long))
    if long: _flow(v, g, v.y(114), v.y(long), flare, 4, 0.75, mat, 0.5, gap + 0.5, ease + 0.6)
    return g


def _lapel(v, g, y1, ramp=0, w=6, notch=True, n="T", tone=LI):
    """طيّتا الصدر: من العنق إلى أول زر."""
    nb, nw, c = v.nb, v.nw, v.nx; c0 = v.cx + 0.5
    if v.d == "N": m = (np.abs(XX - c) <= nw + 3) & (YY >= nb - 6) & (YY <= nb); g.flap(n, m, tone, ramp); return
    if v.side: q = g.q[n]; xl = edges(q >= 0)[0]; xl = smooth(xl, 1); g.flap(n, poly([(c - nw - 1, nb - 2), (c + nw + 1, nb - 7), (c + nw + 2, nb - 1), (c + 2, nb + 2), (c - 1, nb + 6)]), tone, ramp); g.flap(n, poly([(c - nw + 1, nb + 2), (c + 1, nb + 5), (np.nan_to_num(xl[nb + 16]) + 5, nb + 14), (np.nan_to_num(xl[y1]) + 1, y1)]), tone, ramp); return
    for s in (-1, 1):
        x = lambda y: c0 + s * (5 + (nw + 2.5 - 5) * np.clip(1 - (y - nb + 4) / 30, 0, 1)); t = tone if s < 0 else min(tone + 1, SH)
        g.flap(n, poly([(x(nb - 5), nb - 6), (x(nb - 5) + s * 3, nb - 6), (x(nb) + s * (w + 1), nb + 3), (x(nb) + s * (w + (1 if notch else 0)), nb + 8), (x(y1) + s * 1, y1), (x(y1), y1), (x(nb + 10), nb + 10), (x(nb + 3), nb + 3)]), t, ramp, LN, "down left right")
        if notch: g.ink(n, path([(x(nb + 8) + s * 1, nb + 8), (x(nb + 6) + s * (w - 1), nb + 6)]), LN)


def blazer(v, long=None):
    g = outer(v, v.y(142), 2.2, 4, mat="wool", hem=2); _lapel(v, g, v.y(100)); c = v.cx + 0.5; [_cuff(g, a, 1.97, 0.10, line=False) for a in v.hs]
    if v.d == "S": xl, xr = edges(g.q["T"] >= 0); g.ink("T", [(_at(c + 5.5), v.y(106)), (_at(c + 5.5), v.y(106) + 1), (_at(c + 6), v.y(116)), (_at(c + 6), v.y(116) + 1)], FX + 1); [g.flap("T", poly([(c + s * 9 * v.sw, v.y(120)), (c + s * 16 * v.sw, v.y(119)), (c + s * 16 * v.sw, v.y(123)), (c + s * 9 * v.sw, v.y(124))]) & (g.q["T"] >= 0), BA, 0, DP, "down left right up") for s in (-1, 1)]; g.ink("T", path([(c + 9 * v.sw, v.y(80)), (c + 15 * v.sw, v.y(79))]), LN)
    if v.d == "N": g.ink("T", [(_at(v.cx + 0.5), y) for y in range(v.nb + 3, v.y(142))], ("+", 1)); g.ink("T", [(_at(v.cx + 0.5), y) for y in range(v.y(128), v.y(142))], LN)
    for a in v.hs: J = v.ja[a]; b = [v.at(J, t, (3 if J[0][0] < v.cx else -3) if not v.side else 2) for t in (1.8, 1.88)]; g.ink(a + "A", [(_at(x), _at(y)) for x, y in b], FX + 1)
    return g


def jacket(v, worn=0, paint=0, kind="denim"):
    """سترة قصيرة: دنيم أو جلد أو قماش، بياقة وجيوب وسحّاب."""
    y1 = v.y(134); g = outer(v, y1, 2.2, 5, mat="denim" if kind == "denim" else "leather", folds=1.2); _hem(v, g, 5, rib=kind == "bomber"); c = v.cx + 0.5; seam = BA if kind == "denim" else ("+", 2); sr = R2 if kind == "denim" else None
    for a in v.hs: _cuff(g, a, 1.97, 0.12, rib=kind == "bomber")
    _lapel(v, g, v.nb + 15, 0, 6, False)
    if v.d == "S":
        for s in (-1, 1):
            g.ink("T", path([(c + s * 6.5, v.y(74)), (c + s * 17 * v.sw, v.y(76))]), ("+", 2)); x = c + s * 12 * v.sw; g.flap("T", poly([(x - 4, v.y(77)), (x + 4, v.y(77)), (x + 4, v.y(81)), (x, v.y(83)), (x - 4, v.y(81))]) & (g.q["T"] >= 0), LI, 0, DP, "down left right"); g.ink("T", [(_at(x), v.y(81))], FX + 2); g.ink("T", path([(c + s * 10 * v.sw, v.y(84)), (c + s * 9 * v.sw, y1 - 5)]), seam, sr); g.ink("T", path([(c + s * 12 * v.sw, v.y(112)), (c + s * 16 * v.sw, v.y(122))]), ("+", 2))
        for y in range(v.y(86), y1 - 1, 9): g.ink("T", [(_at(c + 6), y), (_at(c + 6), y + 1)], FX + 2 if kind == "denim" else FX + 4)
    if v.d == "N": g.ink("T", [(x, v.y(76)) for x in range(20, 112)], ("+", 2)); [g.ink("T", path([(c + s * 8 * v.sw, v.y(77)), (c + s * 6 * v.sw, y1 - 5)]), seam, sr) for s in (-1, 1)]
    if worn: [g.ink("T", path([(c + s * 13 * v.sw, v.y(100)), (c + s * 16 * v.sw, v.y(101))]), LI) for s in (-1, 1)]
    if paint and v.d == "S":  # بقع طلاء بثلاثة ألوان
        for x, y, r in ((c - 13 * v.sw, v.y(104), R2), (c + 12 * v.sw, v.y(96), R3), (c + 9 * v.sw, v.y(116), R2), (c - 9 * v.sw, v.y(120), R3)): g.ramp("T", (np.abs(XX - x) + np.abs(YY - y) * 1.2 <= 2.6), r)
    return g


def coat(v, long=182, kind="coat"):
    lab = kind == "labcoat"; g = outer(v, v.y(136), 2.6 if not lab else 2.2, 4.5, mat="cotton" if lab else "wool", long=long, folds=0.8); _lapel(v, g, v.y(98), 0, 7 if not lab else 6); c = v.cx + 0.5; [_cuff(g, a, 1.97, 0.12, line=not lab) for a in v.hs]
    if v.d == "S":
        for s in (-1, 1): x0 = c + s * 9 * v.sw; x1 = c + s * 17 * v.sw; y = v.y(126); g.flap("T", poly([(x0, y), (x1, y - 1), (x1, y + 3), (x0, y + 4)]) & (g.q["T"] >= 0), BA, 0, DP, "down left right up"); g.ink("T", path([(x0, y + 4), (x0, y + 10)]), ("+", 1))
        for y in (v.y(102), v.y(113), v.y(124)): g.ink("T", [(_at(c + 6), y), (_at(c + 6), y + 1), (_at(c + 7), y), (_at(c + 7), y + 1)], FX + 1 if not lab else FX + 4)
        if lab: _pocket(v, g, 0.6); x = _at(c + 11 * v.sw); g.ink("T", [(x, v.y(74)), (x, v.y(75)), (x, v.y(76))], FX + 5)
    if v.d == "N": g.ink("F", [(_at(c), y) for y in range(v.y(146), v.y(long))], LN); g.flap("T", (np.abs(XX - c) <= 11 * v.sw) & (YY >= v.y(108)) & (YY <= v.y(112)) & (g.q["T"] >= 0), BA, 0, DP, "up down left right", 0)
    return g


def cardigan(v, long=0):
    y1 = v.y(142); g = outer(v, y1, 2.2, 5.5, mat="wool", folds=0.8, long=164 if long else None)
    for n in [k for k in g.q if k != "F"]: _knit(g, n, v.cx if n == "T" else None)
    if not long: _hem(v, g, 6)
    [_cuff(g, a, 1.97, 0.18, True) for a in v.hs]; c = v.cx + 0.5; q = g.q["T"]
    if v.d == "S":  # حافة مضلّعة على طول الفتحة
        for n in ("T", "F"):
            if n not in g.q: continue
            z = g.q[n]; f = z >= 0; op = ~f & (np.abs(XX - c) < 15) & (YY > v.nb - 7) & (YY < H - 12); d = ndi.distance_transform_edt(~op); b = f & (d <= 3.2) & (d > 1) & (np.abs(XX - c) < 15 * v.sw); g.ink(n, [(x, y) for x, y in pts(b) if y % 2 == 0], ("+", 1)); g.ink(n, pts(f & (d > 3.2) & (d <= 4.2) & (np.abs(XX - c) < 16 * v.sw)), ("+", 2))
        for y in range(v.y(92), y1 - 5, 11): g.ink("T", [(_at(c + 7), y), (_at(c + 7), y + 1)], FX)
        for s in (-1, 1): x = c + s * 13 * v.sw; g.ink("T", path([(x - 4, v.y(116)), (x + 4, v.y(116)), (x + 4, v.y(127)), (x - 4, v.y(127)), (x - 4, v.y(116))]), ("+", 2))
    return g


def vest(v, kind="vest", knit=0, puff=0):
    """صدرية بلا كمّين: مبطّنة أو صوفية أو رسمية."""
    y1 = v.y(136); J = v.ja[v.hs[1]]; c = v.cx + 0.5
    if knit: g = top(v, y1, 1.6, 0.16, 14, True, v.nw + 1, 0, mat="wool", hem=0, knit=True); _hem(v, g, 5); _crew(v, g, 14, 3, R2, True, half=v.nw + 1)
    else: g = outer(v, y1, 2.6 if puff else 1.6, 4, 0, mat="silk" if puff else "wool", hem=0)
    q = g.q["T"]
    if v.side: hole = (np.hypot(XX - J[0][0], (YY - J[0][1] - 5) * 0.62) < 7.5)
    else: hole = np.abs(XX - v.nx) > abs(J[0][0] - v.nx) - 3.5; hole &= YY < J[0][1] + 13
    if v.side: q[hole] = -1; g.rim("T", ndi.binary_dilation(hole, C8, iterations=2), "any", LN); g.ink("T", [], LN)
    else: q[hole & (YY > J[0][1] - 40)] = -1; g.rim("T", ndi.binary_dilation(hole, C8, iterations=2) & (YY < J[0][1] + 15), "left right", LN)
    if puff: [g.ink("T", pts((YY == y) & (q >= 0) & (q % 6 != LN)), ("+", 2)) for y in range(v.y(72), y1 - 2, 10)]; m = v.swell(v.trunk & (YY >= v.nb - 7) & (YY <= v.nb), 1.4) & (YY >= v.nb - 8) & (YY <= v.nb + 1); m &= ~((np.abs(XX - c) < 3) & (v.d == "S")); g.flap("T", m, LI, 0)
    elif not knit:
        _lapel(v, g, v.y(90), 0, 5, False)
        if v.d == "S": [g.ink("T", [(_at(c + 5), y), (_at(c + 5), y + 1)], FX + 2) for y in range(v.y(94), y1 - 2, 9)]; [g.ink("T", path([(c + s * 9 * v.sw, v.y(116)), (c + s * 15 * v.sw, v.y(115))]), LN) for s in (-1, 1)]
    return g


def apron(v, dots=0, bib=1, pat=None):
    """مريول: صدر معلّق بالرقبة، وتنورة قصيرة أمامية تُربط من الخلف."""
    g = Gar(v); g.t = {}; c = v.cx + 0.5; yw = v.y(110); y1 = v.y(172); wb = 11.5 * v.sw + 1; low = _flow(v, g, yw, y1, 1.06, 4, 0.6, "cotton", 0.4, None, 2.6); q = g.q["F"]
    if v.d == "N": q[(np.abs(XX - c) < 15 * v.sw)] = -1; g.rim("F", None, "left right", LN)
    elif v.side: xl, xr = edges(q >= 0); mid = (xl + xr) / 2; q[XX > np.nan_to_num(mid)[:, None] + 5] = -1; g.rim("F", None, "right", LN)
    body = v.body(v.nb, v.y(120), 2, 0.12)
    if bib:
        if v.d == "S": m = body & (np.abs(XX - c) <= wb - np.clip((v.y(92) - YY) / 6, 0, 3)) & (YY >= v.y(74)) & (YY <= yw + 3)
        elif v.side: xl = edges(body)[0]; m = body & (XX <= np.nan_to_num(xl)[:, None] + 8 + np.clip((YY - v.y(74)) / 5, 0, 7)) & (YY >= v.y(75)) & (YY <= yw + 3)
        else: m = np.zeros((H, W), bool)
        if m.any(): h = trunk_tube(v, body); g.q["T"] = tones(m, h, "cotton"); g.rim("T", YY < yw, "up left right", LN)
    if dots or pat: _pat(v, g, pat or "dots")
    T = g.q.setdefault("T", np.full((H, W), -1, np.int8)); st = lambda P, k=0: [g.flap("T", m, LI, k, None, "", 0) for m in [_mask(path(P)) | _mask([(x + 1, y) for x, y in path(P)])]]
    if v.d == "S" and bib: [st([(c + s * (wb - 3), v.y(74)), (c + s * (v.nw + 2), v.nb - 2)]) for s in (-1, 1)]; g.ink("T", path([(c - 6, v.y(100)), (c + 6, v.y(100)), (c + 6, v.y(108)), (c - 6, v.y(108)), (c - 6, v.y(100))]), ("+", 1))
    if v.side and bib: st([(np.nan_to_num(edges(body)[0][v.y(75)]) + 6, v.y(75)), (v.nx + 1, v.nb - 1)])
    if v.d == "N":  # عقدة الحزام
        if bib: st([(c - v.nw - 1, v.nb - 1), (c + v.nw, v.nb - 1)])
        m = body & (YY >= yw) & (YY <= yw + 3) if False else v.body(yw, yw + 3, 2, 0.12); g.flap("T", m, BA, 0, LN, "up down", 0)
        for s in (-1, 1): g.flap("T", poly([(c, yw + 1), (c + s * 6, yw - 3), (c + s * 7, yw + 3)]), LI, 0, LN, "up down left right", 0); g.flap("T", _mask(path([(c + s, yw + 3), (c + s * 3, yw + 17)])) | _mask(path([(c + s * 2, yw + 3), (c + s * 4, yw + 17)])), LI if s < 0 else BA, 0, None, "", 0)
        g.flap("T", (np.abs(XX - c) <= 1) & (np.abs(YY - yw - 1) <= 1), SH, 0, None, "", 0)
    if v.side: m = v.body(yw, yw + 3, 2, 0.12); g.flap("T", m, BA, 0, LN, "up down", 0)
    if v.d == "S": m = v.body(yw, yw + 3, 2.6, 0.12); g.flap("T", m, BA, 0, LN, "up down", 0); xs = [c + s * 12 * v.sw for s in (-1, 1)]; [g.ink("F", path([(x - 5, v.y(126)), (x + 5, v.y(126)), (x + 5, v.y(138)), (x - 5, v.y(138)), (x - 5, v.y(126))]), ("+", 2)) for x in xs]
    return g


def _mask(ps):
    m = np.zeros((H, W), bool)
    for x, y in ps:
        if 0 <= x < W and 0 <= y < H: m[y, x] = True
    return m


def shawl(v):
    """شال على الكتفين، بأهداب."""
    g = Gar(v); g.t = {}; nb = v.nb; c = v.nx; b = v.swell(v.trunk | v.arm[v.hs[0]] | v.arm[v.hs[1]], 2.4); hw = 27 * v.sw
    if v.side: m = b & (YY >= nb - 4) & (YY <= nb + 34 - np.abs(XX - c - 4) * 0.35); m &= ~((YY < nb + 4) & (XX < c - v.nw + (YY - nb) * -0.6))
    elif v.d == "S": m = b & (YY >= nb - 4) & (YY <= nb + 30 + np.abs(XX - c) * 0.12) & ~((np.abs(XX - c) < v.nw + 2 - (YY - nb) * 0.45)) ; m &= YY > nb - 5 + np.clip(v.nw + 1 - np.abs(XX - c), 0, 9)
    else: m = b & (YY >= nb - 5) & (YY <= nb + 44 - np.abs(XX - c) * 0.55)
    h = tube(m, 0.45)[0]
    if v.d == "S": [ridge(h, [(c + s * (v.nw + 2), nb + 2), (c + s * 13, nb + 14), (c + s * 6, nb + 28)], 1.8, 1.3) for s in (-1, 1)]; [ridge(h, [(c + s * (v.nw + 7), nb + 2), (c + s * 21, nb + 16), (c + s * 17, nb + 30)], 1.8, 1.2) for s in (-1, 1)]
    elif v.d == "N": [ridge(h, [(c + s * (v.nw + a), nb), (c + s * (9 - a), nb + 22), (c, nb + 34 + a)], 1.9, 1.2) for s in (-1, 1) for a in (1, 9)]
    else: [ridge(h, [(c + 3 + a, nb - 1), (c - 3 + a, nb + 14), (c - 9 + a * 1.4, nb + 27)], 1.8, 1.2) for a in (0, 6, 12)]
    g.q["T"] = tones(m, h, "wool"); q = g.q["T"]; low = np.where(m.any(0), H - 1 - np.argmax(m[::-1], 0), -1)[None]; g.ramp("T", m & (YY > low - 6) & (YY < low - 3), R2); g.ink("T", pts(m & (YY == low - 2)), ("+", 2)); q[m & (YY > low - 2) & (XX % 2 == 1)] = -1; g.ink("T", pts(m & (YY <= nb + 1) & ~np.roll(m, 1, 0)), LN)
    for a in v.hs:  # أعلى الذراع تحت الشال
        t = v.t(v.ja[a]); lim = (0.62 if v.d == "S" else 0.52) if not v.side else 0.66; m = v.swell(v.arm[a], 2.4) & (t < lim) & (v.swell(v.trunk | v.arm[a], 2.4)); n = a + "A"; g.add(n, m, _h(m, 0.6), "wool"); L = v.ja[a][1][1] - v.ja[a][0][1]; g.ramp(n, (t > lim - 6 / L) & (t < lim - 3 / L), R2); g.ink(n, pts((g.q[n] >= 0) & (t > lim - 2.2 / L) & (t <= lim - 1.2 / L)), ("+", 2)); z = g.q[n]; z[(t > lim - 1.2 / L) & (XX % 2 == 1)] = -1; (g.dark(n, m) if v.side and a == "F" else None)
    if v.d == "S": g.ink("T", [(_at(c), nb + 9), (_at(c) - 1, nb + 9), (_at(c), nb + 10), (_at(c) - 1, nb + 10)], FX + 2, only=False)
    return g


# ---------------------------------------------------------------- الأسفل ----------------------------------------------------------------
def trousers(v, k="trousers", wide=0, rip=0, cord=0, stripe=0, worn=0, flare=0, pat=None, len=None):
    """البنطال: الحوض في طبقة الجذع، والساقان طبقتان."""
    g = Gar(v); g.t = {}; mat = "denim" if k == "jeans" else "cotton"; ys = v.y(113); hip = v.y(148 if v.d == "N" else 146); y = v.y; c = v.cx + 0.5; t1 = 1.93 if k == "joggers" else 2.12; hw = 7.0 * v.sw; ease = 1.3
    if k == "joggers": ease, hw = 2.2, None
    elif k in ("cargo", "pajama"): ease, hw = 2.4, 7.5 * v.sw
    elif k == "shorts": ease, hw, t1 = 2.0, None, {None: 0.72, "long": 0.98, "short": 0.5}[len]
    if wide: ease, hw = 1.6, 10.5 * v.sw
    if flare: hw = 10.0 * v.sw
    p = v.body(ys, hip, 1, 1.0); hp = tube(p, 0.6)[0]; mix = np.clip((YY - y(122)) / (hip - y(122)), 0, 1); mix = mix * mix * (3 - 2 * mix)
    if not v.side: [ridge(hp, [(c - s, y(133)), (c - s * 7, y(137)), (c - s * 12, y(138))], 1.4, 0.9) for s in (1, -1)]
    T = np.full((H, W), -1, np.int8)
    for a in v.hs:
        m, t = v.trouser(a, t1, ease, hw)
        if v.side and a == "N": near = edges(m | p)[0]
        elif v.side: y0 = np.where(m.any(1))[0].min(); m &= XX >= np.round(np.nan_to_num(near, nan=0) - np.clip((np.arange(H) - y0 - 2) * 0.3, 0, 99))[:, None]  # الساق البعيدة تخرج من تحت البطن بالتدريج
        lh = _h(m, 0.8); J = v.jl[a]
        if k == "shorts": s = 1 if (J[0][0] < v.cx or v.side) else -1; ridge(lh, [(J[0][0] - 4 * s, J[0][1] + 8), (J[0][0], J[0][1] + 15), (J[0][0] + 5 * s, J[0][1] + 17)], 1.6, 0.9)
        else: leg_folds(v, lh, a, m, 1.0, wide or flare, 1.6 if k in ("joggers", "cargo") else 1.0)
        far = v.side and a == "F"; pm = (p & (XX < v.cx if J[0][0] < v.cx else p & (XX >= v.cx)) if not v.side else p); q = tones(m | pm if not far else m, lh if far else hp * (1 - mix) + lh * mix, mat); n = a + "L"
        if not far: T = np.where(pm, q, T)
        g.put(n, m & (q >= 0), q); g.t[a] = t; q = g.q[n]; g.rim(n, t > min(t1, 2) - 0.4, "down", LN); xl, xr = edges(q >= 0); y1 = np.where((q >= 0).any(1))[0].max(); mid = lambda yy: _at((xl[yy] + xr[yy]) / 2); yk = int(J[1][1]); ex = (lambda yy: xl[yy]) if J[0][0] < v.cx else (lambda yy: xr[yy]); s = 1 if J[0][0] < v.cx else -1
        if far: g.dark(n, m)
        if k == "trousers" and not cord and v.d == "S" and not pat: g.ink(n, [(mid(yy), yy) for yy in range(yk - 14, y1 - 1)], ("+", 1))
        if stripe: g.ramp(n, (np.abs(XX - np.array([(ex(yy) + s * 2 if not v.side else (xl[yy] + xr[yy]) / 2 + 1) if not np.isnan(xl[yy]) else -9 for yy in range(H)])[:, None]) < 1.1) & (q % 6 != LN), R2)
        if k == "joggers": b = (q >= 0) & (t > 1.80); g.ink(n, pts(b & (t < 1.83)), ("+", 2)); g.ink(n, [(x, yy) for x, yy in pts(b & (t >= 1.83) & (q % 6 != LN)) if x % 2 == 0], ("+", 1))
        else: g.ink(n, pts((q >= 0) & (YY == y1 - 3) & (q % 6 != LN)), ("+", 1))
        if k == "jeans":
            for yy in range(yk - 6, yk + 5): w = 3.5 * np.sqrt(max(0, 1 - ((yy - yk + 1) / 6.0) ** 2)); r = (np.abs(XX - mid(yy) + 1) <= w) & (YY == yy) & (q >= 0) & (q < 6); q[r] = np.maximum(q[r] - 1, HI if worn else LI)
            if not v.side: g.ink(n, [(int(ex(yy)) + 2 * s, yy) for yy in range(int(J[0][1]) + 12, y1 - 3)], ("+", 1))
        if rip and v.d == "S":
            for dy, w in ((-3, 3), (0, 4), (3, 3)): yy = yk + dy; g.ink(n, [(mid(yy) + x, yy) for x in range(-w, w + 1)], LI, R3); g.ink(n, [(mid(yy) + x, yy - 1) for x in range(-w, w + 1)], LN)
        if k == "cargo": yy = int(J[0][1]) + 20; x0 = mid(yy) + (0 if v.side else -s * 3); g.ink(n, path([(x0 - 4, yy), (x0 + 4, yy), (x0 + 4, yy + 12), (x0 - 4, yy + 12), (x0 - 4, yy)]), ("+", 2)); g.ink(n, line((x0 - 4, yy + 3), (x0 + 4, yy + 3)), ("+", 1)); g.ink(n, [(x0, yy + 3)], FX)
    g.q["T"] = T
    if cord or pat:
        for n in g.q:
            if pat: _pat(v, g, pat, [n]) if n == "T" else _legpat(v, g, n, pat)
            else: q = g.q[n]; g.ink(n, [(x, yy) for x, yy in pts(q >= 0) if (x - int(v.cx)) % 3 == 0 and q[yy, x] % 6 != LN], ("+", 1))
    q = g.q["T"]; g.rim("T", YY < ys + 2, "up", LN); xl, xr = edges(q >= 0); wb = ys + 4; c = int(c); el = k in ("joggers", "pajama", "shorts") and k != "jeans"
    g.ink("T", [(x, wb) for x in range(int(xl[wb]), int(xr[wb]) + 1)], ("+", 2))
    if el: g.ink("T", [(x, yy) for yy in range(ys + 1, wb) for x in range(int(xl[yy]), int(xr[yy]) + 1) if x % 2 == 0], ("+", 1))
    if v.d == "S":
        if el: g.ink("T", path([(c - 1, wb + 1), (c - 2, wb + 7)]) + path([(c + 1, wb + 1), (c + 2, wb + 8)]), LI, R3)
        else: g.ink("T", [(c, yy) for yy in range(wb + 1, y(133))], ("+", 2)); g.ink("T", path([(c + 3, wb + 1), (c + 3, y(124)), (c + 1, y(128))]), BA if k == "jeans" else ("+", 1), R2 if k == "jeans" else None); g.ink("T", [(c, ys + 2)], FX + 2)
        for o in (-1, 1): e = xl if o < 0 else xr; x0 = int(e[wb + 1]) - o * 8; x1 = int(e[wb + 9]) - o; g.ink("T", path([(x0, wb + 1), (x0 + o, wb + 5), (x1, wb + 9)] if k == "jeans" else [(x0, wb + 1), (x1, wb + 11)]), ("+", 2))
    if v.d == "N":
        g.ink("T", [(c, yy) for yy in range(wb + 1, y(141))], ("+", 2))
        if not el:
            for o in (-1, 1):
                x0 = c + o * _at(5 * v.sw); w = _at(8 * v.sw); yt = wb + 6
                if k == "trousers": g.ink("T", line((x0, yt), (x0 + o * w, yt)), ("+", 2)); g.ink("T", [(x0 + o * w // 2, yt + 1)], FX + 1)
                else: g.ink("T", path([(x0, yt), (x0 + o * w, yt), (x0 + o * w, yt + 8), (x0 + o * w // 2, yt + 11), (x0, yt + 8), (x0, yt)]), BA if k == "jeans" else ("+", 2), R2 if k == "jeans" else None)
    return g


def _legpat(v, g, n, kind):
    J = v.jl[n[0]]; t0 = g.t.get(n[0]); q = g.q[n]; h = Gar(v); h.t = {}; h.q = {"T": q}; _pat(v, h, kind, ["T"]); g.q[n] = h.q["T"]


def belt(v):
    """حزام بمشبك."""
    g = Gar(v); y = v.y(113); m = v.body(y, y + 4, 1.4, 1.0); g.q["T"] = tones(m, trunk_tube(v, m), "leather"); g.rim("T", None, "up down", LN)
    if v.d == "S": c = _at(v.cx + 0.5); g.ink("T", [(c + x, y + j) for x in range(-3, 4) for j in range(0, 5) if abs(x) == 3 or j in (0, 4)], FX + 2); g.ink("T", [(c + 3, y + j) for j in range(1, 5)] + [(c + x, y + 4) for x in range(-2, 4)], FX + 3)
    return g


def socks(v, y=1.72, stripe=0):
    g = Gar(v); g.t = {}
    for a in v.hs:
        t = v.t(v.jl[a]); m = v.swell(v.leg[a] | v.foot[a], 0.6) & (t > y); m &= ndi.binary_dilation(v.leg[a] | v.foot[a], C4); n = a + "L"; g.add(n, m, _h(m, 0.8)); g.rim(n, t < y + 0.2, "up", DP); g.t[a] = t; J = v.jl[a]; L = J[2][1] - J[1][1]
        g.ink(n, [(x, yy) for x, yy in pts((g.q[n] >= 0) & (t < y + 5 / L) & (t > y + 1.2 / L)) if x % 2 == 0], ("+", 1))
        if stripe: g.ramp(n, (t > y + 6 / L) & (t < y + 8.2 / L), R2)
        if v.side and a == "F": g.dark(n, m)
    return g


def tights(v, y=0.0):
    g = Gar(v); g.t = {}; m = v.body(v.y(116), v.y(150), 0, 1.0); g.q["T"] = tones(m, trunk_tube(v, m))
    for a in v.hs: m = v.leg[a] | v.foot[a]; g.add(a + "L", m, _h(m, 0.8)); (g.dark("FL", m) if v.side and a == "F" else None)
    return g


# ---------------------------------------------------------------- القدمان ----------------------------------------------------------------
def shoe(v, k="shoe"):
    """الحذاء: وجه ونعل ورباط، ورقبة للحذاء الطويل."""
    g = Gar(v); g.t = {}; hi = {"shoe": 11, "sneaker": 12, "boot": 24, "flat": 7, "heel": 8, "sandal": 6, "slipper": 8, "rain": 34}[k]; tall = k in ("boot", "rain")
    for a in v.hs:
        f = v.foot[a]; J = v.jl[a]; ys = np.where(f.any(1))[0]; yb = ys.max(); yt = yb - hi; m = v.swell(f | (v.leg[a] & (YY > yt - 3)), 1) & (YY >= yt) & (YY <= yb); xl, xr = edges(m); xl, xr = smooth(xl, 1.2), smooth(xr, 1.2); low = k in ("flat", "heel", "sandal", "slipper"); ax = J[2][0]
        if v.side:  # مقدّمة الحذاء منحدرة، وفتحته حول الكاحل
            toe = np.nanmin(xl); hl = np.nanmax(xr)
            for y in range(yt, yb + 1): d = yb - y; xl[y] = toe + (1, 0, 0, 0, 1, 2, 4, 7, 9, 10, 11)[min(d, 10)]; xl[y] = min(xl[y], ax - 6.5) if not low else xl[y]; xr[y] = hl - (0.6 if d < 2 else 0)
        m = (XX >= np.round(xl)[:, None]) & (XX <= np.round(xr)[:, None]) & (YY >= yt) & (YY <= yb); n = a + "L"; yy = lambda d: yb - d; X = lambda d, u: _at((xl[yb - d] + xr[yb - d]) / 2 + u * (xr[yb - d] - xl[yb - d]) / 2); row = lambda d: [(x, yb - d) for x in range(_at(xl[yb - d]), _at(xr[yb - d]) + 1)]
        if low and v.d == "S": m &= ~((YY < yb - 4) & (np.abs(XX - (X(4, 0))) < (3.6 if k != "slipper" else 0)))
        if low and v.side: m &= ~((XX > ax - 8) & (XX < ax + 1) & (YY < yb - 4))
        h = _h(m, 0.7)
        if v.side: h = 7 * np.sqrt(np.clip(1 - ((YY - yb + 1) / (min(hi, 13) + 1.0)) ** 2, 0, 1)) * (YY > yb - 13) + 0.05 * (hl - XX); h = np.where((XX > ax - 7) & tall & (YY < yb - 9), _h(m & (YY < yb - 8), 0.8), h)
        g.add(n, m, h, "cotton" if k in ("sneaker", "slipper") else "leather"); rub = k == "sneaker"
        g.ink(n, row(0), LN if not rub else DP, R3 if rub else None); g.ink(n, row(1), LI if rub else DP, R3 if rub else None)
        if not low: g.ink(n, row(2), HI if rub else LN, R3 if rub else None)
        if rub: g.ink(n, row(3), DP)
        if v.d == "S":
            if k in ("shoe", "sneaker"):
                g.ink(n, path([(X(5, -0.62), yy(5)), (X(6, -0.25), yy(6)), (X(6, 0.25), yy(6)), (X(5, 0.62), yy(5))]), ("+", 2)); [g.ink(n, line((X(d, -0.38), yy(d)), (X(d, 0.38), yy(d))), LI if rub else LN, R3 if rub else None) for d in (8, 10)]
            if tall: [g.ink(n, line((X(d, -0.32), yy(d)), (X(d, 0.32), yy(d))), ("+", 2)) for d in (range(9, hi - 3, 3) if k == "boot" else ())]; g.ink(n, path([(X(5, -0.7), yy(5)), (X(6, 0), yy(6)), (X(5, 0.7), yy(5))]), ("+", 2))
            if k == "slipper": g.ink(n, [(x, y) for x, y in row(5) if x % 2 == 0], ("+", 1))
        if v.side:
            x0 = _at(ax) - 7
            if k in ("shoe", "sneaker"): [g.ink(n, [(x0 - i * 2, yy(9 - i)), (x0 + 1 - i * 2, yy(9 - i))], LI if rub else LN, R3 if rub else None) for i in range(3)]; g.ink(n, path([(x0 + 3, yy(4)), (x0 + 5, yy(9))]), ("+", 2)); g.ink(n, path([(int(toe) + 5, yy(4)), (int(toe) + 6, yy(6))]), ("+", 2))
            if tall and k == "boot": [g.ink(n, [(x0 + 1, yy(d)), (x0 + 2, yy(d))], ("+", 2)) for d in range(9, hi - 3, 3)]; g.ink(n, path([(x0 + 5, yy(4)), (x0 + 6, yy(11))]), ("+", 1))
        if k == "heel" and v.side: g.ink(n, [(x, yb - i) for i in (0, 1, 2) for x in range(_at(hl) - 5, _at(hl) + 1)], LN)
        if v.side and a == "F": g.dark(n, m)
        g.rim(n, YY < yt + 3 if not low else YY < yb - 3, "up", LN)
        if tall: g.ink(n, [(x, yt + 2) for x in range(_at(xl[yt + 2]), _at(xr[yt + 2]) + 1)], ("+", 1))
    return g


# ---------------------------------------------------------------- التوابع ----------------------------------------------------------------
def tie(v, pat=0):
    g = Gar(v); c = _at(v.cx + 0.5); nb = v.nb; T = g.q["T"] = np.full((H, W), -1, np.int8)
    if v.d == "S": g.flap("T", poly([(c - 2, nb + 3), (c + 2, nb + 3), (c + 1, nb + 8), (c - 1, nb + 8)]), LI, 0, LN, "down left right"); g.flap("T", poly([(c - 1, nb + 9), (c + 1, nb + 9), (c + 3, v.y(105)), (c, v.y(110)), (c - 3, v.y(105))]), BA, 0, LN, "down left right"); g.ink("T", [(c - 1, y) for y in range(nb + 11, v.y(105))], LI); [g.ink("T", path([(c - 2, y + 3), (c + 2, y)]), LI, R2) for y in range(nb + 14, v.y(103), 7) if pat]
    return g


def scarf(v, pat=0):
    """وشاح ملفوف حول العنق، وطرفه منسدل."""
    g = Gar(v); g.t = {}; nb, w, c = v.nb, v.nw, v.nx; m = (np.abs(XX - c) <= w + 3.4) & (np.abs(YY - nb + 1) <= 5.5 - np.clip(np.abs(XX - c) - w, 0, 4) * 0.8); tl = np.zeros_like(m)
    if v.d == "S": tl = poly([(c + 2, nb + 3), (c + 8, nb + 2), (c + 10, nb + 34), (c + 3, nb + 35)])
    if v.side: tl = poly([(c - w - 1, nb + 3), (c - w + 5, nb + 3), (c - w + 3, nb + 30), (c - w - 4, nb + 30)])
    h = 4 * np.sqrt(np.clip(1 - ((YY - nb + 1) / 6.5) ** 2, 0, 1)) - 0.05 * (XX - c); ridge(h, [(c - w - 2, nb - 2), (c, nb + 1), (c + w + 2, nb - 2)], 1.2, 1.0); ht = tube(tl, 0.6)[0] if tl.any() else h; q = np.where(tl, tones(tl, ht, "wool"), -1).astype(np.int8); g.q["T"] = q
    if tl.any(): g.rim("T", None, "any", LN); g.ramp("T", tl & (YY > nb + 24) & (YY < nb + 27), R2); q[tl & (YY > nb + 31) & (XX % 2 == 0)] = -1
    q2 = tones(m, h, "wool"); q[m] = q2[m]; e = m & ~ndi.binary_erosion(m, C4); g.ink("T", pts(e), LN); g.ink("T", path([(c - w - 1, nb - 1), (c, nb + 2), (c + w + 1, nb - 1)]), ("+", 2)); g.ink("T", [(x, y) for x, y in pts(m & ~e) if (x + y) % 4 == 0 and pat], BA, R2); return g


def steth(v):
    g = Gar(v); nb, w, c = v.nb, v.nw, v.nx; g.q["T"] = np.full((H, W), -1, np.int8); tone = lambda P, t=FX + 1: g.ink("T", P, t, only=False)
    if v.d == "S": a = path([(c - w - 2, nb - 2), (c - w - 1, nb + 6), (c - 3, nb + 20), (c, nb + 26)]); b = path([(c + w + 2, nb - 2), (c + w + 1, nb + 6), (c + 3, nb + 20), (c, nb + 26)]); d = path([(c, nb + 26), (c, nb + 34), (c + 5, nb + 38)]); [tone(P) for P in (a, b, d)]; tone([(x - 1, y) for x, y in a + b], FX + 1); [tone([(_at(c) + 5 + i, nb + 38 + j)], FX + 4 if i + j < 2 else FX + 5) for i in range(3) for j in range(3)]
    elif v.d == "N": tone(path([(c - w - 2, nb), (c, nb + 3), (c + w + 2, nb)])); tone(path([(c - w - 2, nb + 1), (c, nb + 4), (c + w + 2, nb + 1)]))
    else: P = path([(c + w, nb - 3), (c, nb + 3), (c - w, nb + 14), (c - w - 1, nb + 26)]); tone(P); tone([(x + 1, y) for x, y in P])
    return g


def tape(v):
    """شريط القياس حول العنق."""
    g = Gar(v); g.t = {}; nb, w, c = v.nb, v.nw, v.nx; g.q["T"] = np.full((H, W), -1, np.int8); P = []
    if v.d == "S": P = [[(c + s * (w + 1), nb - 3), (c + s * (w + 2), nb + 8), (c + s * (w + 1), nb + (34 if s < 0 else 28))] for s in (-1, 1)]
    elif v.d == "N": P = [[(c - w - 2, nb), (c, nb + 2), (c + w + 2, nb)]]
    else: P = [[(c + w, nb - 3), (c - 1, nb + 2), (c - w, nb + 12), (c - w, nb + 32)]]
    for p in P: q = path(p); m = np.any([_mask([(x + i, y + (i if v.d == "N" else 0)) for x, y in q]) for i in (0, 1, 2)] if v.d != "N" else [_mask([(x, y + i) for x, y in q]) for i in (0, 1, 2)], axis=0); g.flap("T", m, LI, 0, LN, "left right" if v.d != "N" else "up down", 0); g.ink("T", [(x, y) for x, y in pts(m) if y % 4 == 0 and g.q["T"][y, x] == LI], DP)
    return g


def braces(v):
    """حمّالات البنطال."""
    g = Gar(v); g.t = {}; c = v.cx + 0.5; nb, w = v.nb, v.nw; g.q["T"] = np.full((H, W), -1, np.int8); o = lambda p: (lambda q: _mask(q) | _mask([(x + 1, y) for x, y in q]) | _mask([(x + 2, y) for x, y in q]))(path(p))
    if v.d == "S": M = [[(c + s * (w + 4) - 1, nb - 1), (c + s * 10 * v.sw - 1, v.y(114))] for s in (-1, 1)]
    elif v.d == "N": M = [[(c + s * (w + 4) - 1, nb - 1), (c - 1, v.y(88)), (c - s * 8 * v.sw - 1, v.y(114))] for s in (-1, 1)]
    else: xl, xr = edges(v.trunk); M = [[(v.nx - 3, nb), (np.nan_to_num(xl[v.y(80)]) + 4, v.y(80)), (np.nan_to_num(xl[v.y(114)]) + 3, v.y(114))], [(v.nx + 2, nb), (np.nan_to_num(xr[v.y(84)]) - 6, v.y(84)), (np.nan_to_num(xr[v.y(114)]) - 6, v.y(114))]]
    for p in M: g.flap("T", o(p), BA, 0, LN, "left right", 0); x, y = path(p)[-1]; g.ink("T", [(x + i, y - 1) for i in range(3)], FX + 2)
    return g


def necklace(v, k="chain"):
    g = Gar(v); nb, w, c = v.nb, v.nw, v.nx; g.q["T"] = np.full((H, W), -1, np.int8); d = {"chain": 12, "pearls": 8, "whistle": 26, "pendant": 15}[k]; col = {"chain": (FX + 2, FX + 3), "pearls": (FX, FX), "whistle": (FX + 1, FX + 1), "pendant": (FX + 4, FX + 5)}[k]
    if v.d == "S": P = path([(c - w - 1, nb - 2), (c - w * 0.7, nb + d * 0.5), (c, nb + d), (c + w * 0.7, nb + d * 0.5), (c + w + 1, nb - 2)]); g.ink("T", [z for i, z in enumerate(P)], col[1], only=False); g.ink("T", [z for i, z in enumerate(P) if i % 2 == 0 or k == "pearls"], col[0], only=False); (g.ink("T", [(_at(c) + i, nb + d + j) for i in (-1, 0, 1) for j in (1, 2, 3)], col[0] if k != "whistle" else FX + 4, only=False) if k in ("whistle", "pendant") else None)
    elif v.side: P = path([(c + w - 1, nb - 5), (c - 1, nb), (c - w - 0, nb + d * 0.45)]); g.ink("T", P, col[0], only=False)
    return g


# ---------------------------------------------------------------- الرأس ----------------------------------------------------------------
def _dome(v, y1, grow=1.6, lift=2):
    """قناع الرأس من أعلاه إلى الصف y1، أوسع منه بقدر الشعر تحته."""
    m = v.swell(v.head, grow) & (YY <= y1); m |= np.roll(m, -lift, 0) & (YY <= y1); return m


def hijab(v):
    """حجاب: يغطي الشعر والعنق ويترك الوجه، وطرفه ملفوف على الصدر."""
    g = Gar(v); g.t = {}; top, nb, c = v.top, v.nb, v.cx + 0.5; hx = np.where(v.head[top + 6:top + 28].any(0))[0]; l, r = hx.min(), hx.max(); hc = (l + r) / 2
    m = v.swell(v.head & (YY < nb - 6), 2.2); m |= np.roll(m, -1, 0); xl, xr = edges(m); sh = v.trunk | v.arm[v.hs[0]] | v.arm[v.hs[1]]
    y0 = top + 26
    for y in range(y0, nb + 3):  # من الخد إلى الكتف
        k = np.clip((y - y0) / (nb + 2 - y0), 0, 1); a, b = xl[y0 - 1], xr[y0 - 1]; ex = 6.0 * k ** 1.8 * v.sw + 1.2 * np.sin(k * np.pi); 
        if v.side: j = np.clip((y - top - 34) / (nb + 2 - top - 34), 0, 1); a = l - 1 if y < top + 34 else (l + 6) * (1 - j) + (v.nx - v.nw - 2.5) * j; ex = 0; b = b - 1.5 * np.sin(k * np.pi) - 1.0 * k
        m[y] = (XX[y] >= a - ex) & (XX[y] <= b + ex)
    f = np.zeros_like(m)
    if v.d == "S": f = (((XX - c) / 11.2) ** 2 + ((YY - top - 20.5) / 14.4) ** 2 <= 1) & (YY > top + 8) & ndi.binary_erosion(v.head | v.trunk, C4)
    elif v.side: f = (XX < l + 14.5 - np.clip((top + 14 - YY) / 3, 0, 6) - np.clip((YY - top - 27) / 1.6, 0, 9)) & (YY > top + 8) & (YY < top + 36)
    m &= ~f; h = 9 * np.sqrt(np.clip(1 - np.clip((XX - hc) / ((r - l) / 2 + 5), -0.98, 0.98) ** 2 * 0.9 - np.clip((top + 16 - YY) / 21, 0, 0.97) ** 2 * 0.9, 0.02, 1))
    if v.d == "S": [ridge(h, [(c + s * 3, top + 2), (c + s * 11, top + 9), (c + s * 13.5, top + 22), (c + s * 8, top + 37)], 1.3, 1.1) for s in (-1, 1)]; ridge(h, [(c - 13, top + 33), (c, top + 41), (c + 13, top + 33)], 1.5, 1.0)
    elif v.side: ridge(h, [(l + 16, top + 5), (l + 17, top + 20), (l + 9, top + 38)], 1.4, 1.2); ridge(h, [(r - 6, top + 9), (r - 7, top + 24), (r - 12, top + 40)], 1.5, 1.1)
    else: ridge(h, [(c - 8, top + 6), (c - 4, top + 24), (c - 9, top + 42)], 1.6, 1.0); ridge(h, [(c + 9, top + 9), (c + 5, top + 26), (c + 8, top + 42)], 1.6, 1.0)
    g.q["H"] = tones(m & (YY <= nb - 2), h, "silk"); g.ink("H", pts(m & ndi.binary_dilation(f, C4)), DP); inn = m & ndi.binary_dilation(f, C4, iterations=2) & ~ndi.binary_dilation(f, C4) & (YY < top + 24); g.ramp("H", inn, R2)
    out = ~(m & (YY <= nb - 2)) & ~v.head & ~f; g.ink("H", pts(m & ndi.binary_dilation(out, C4) & (YY < nb - 3)), LN)
    # على الكتفين والصدر
    b = v.swell(sh, 1.6); xx = np.abs(XX - v.nx)
    if v.d == "S": t = (m | b) & (YY > nb - 3) & (YY <= nb + 25 - (xx / (13 * v.sw)) ** 2 * 7) & (xx < 23 * v.sw)
    elif v.d == "N": t = (m | b) & (YY > nb - 3) & (YY <= nb + 21 - (xx / (14 * v.sw)) ** 2 * 8) & (xx < 22 * v.sw)
    else: t = (m | b) & (YY > nb - 3) & (YY <= nb + 21 - np.abs(XX - v.nx + 4) * 0.55)
    t = _denub(t); h = tube(t, 0.5)[0]
    if v.d == "S": [ridge(h, P, 1.7, 1.3) for P in ([(c - 16, nb), (c - 4, nb + 9), (c + 13, nb + 12)], [(c - 13, nb + 6), (c - 2, nb + 16), (c + 9, nb + 19)], [(c + 15, nb - 1), (c + 5, nb + 4), (c - 6, nb + 4)])]
    elif v.d == "N": [ridge(h, P, 1.7, 1.2) for P in ([(c - 14, nb), (c, nb + 9), (c + 14, nb)], [(c - 9, nb + 9), (c, nb + 16), (c + 9, nb + 9)])]
    else: [ridge(h, P, 1.6, 1.2) for P in ([(v.nx + 11, nb), (v.nx, nb + 7), (v.nx - 9, nb + 8)], [(v.nx + 7, nb + 8), (v.nx - 6, nb + 16)])]
    g.q["O"] = tones(t, h, "silk"); low = np.where(t.any(0), H - 1 - np.argmax(t[::-1], 0), -1)[None]; g.ink("O", pts(t & (YY == low)), LN); g.ink("O", pts(t & (YY == low - 2)), ("+", 1))  # O: فوق الذراعين
    return g


def beanie(v, pom=0, cuff=1):
    """قبعة صوف بحافة مضلّعة مثنية."""
    g = Gar(v); g.t = {}; top = v.top; y1 = top + 12; m = _dome(v, y1, 2.4, 3); xl, xr = edges(m); c = (np.nanmin(xl) + np.nanmax(xr)) / 2; R = (np.nanmax(xr) - np.nanmin(xl)) / 2 + 1; h = 11 * np.sqrt(np.clip(1 - np.clip((XX - c) / R, -0.98, 0.98) ** 2 * 0.95 - np.clip((y1 - YY) / 22.0, 0, 0.95) ** 2, 0.02, 1)); g.q["H"] = tones(m, h, "wool"); q = g.q["H"]
    for u in (-0.7, -0.42, -0.14, 0.14, 0.42, 0.7): g.ink("H", [(_at(c + u * R * np.sqrt(np.clip(1 - ((y1 - 6 - y) / 20.0) ** 2, 0.1, 1))), y) for y in range(top - 1, y1 - 6)], ("+", 1))
    b = m & (YY > y1 - 7); b |= np.roll(b, 1, 1) & (YY > y1 - 7) & (YY <= y1) | np.roll(b, -1, 1) & (YY > y1 - 7) & (YY <= y1); g.add("H", b, 4 * np.sqrt(np.clip(1 - np.clip((XX - c) / (R + 1), -0.98, 0.98) ** 2, 0, 1)) * 2.4, "wool"); g.ramp("H", b, R2); g.ink("H", pts(b & (YY == y1 - 6)), LN); g.ink("H", [(x, y) for x, y in pts(b & (YY > y1 - 6) & (YY < y1)) if x % 2 == 0], ("+", 1)); g.ink("H", pts(b & (YY == y1)), LN)
    if pom: p = np.hypot(XX - c, YY - top + 7) <= 4.6; g.add("H", p, 4 * np.sqrt(np.clip(1 - np.hypot(XX - c, YY - top + 7) ** 2 / 26, 0, 1)), "wool"); g.ramp("H", p, R2); g.ink("H", [(x, y) for x, y in pts(p) if (x + 2 * y) % 5 == 0], ("+", 1))
    g.rim("H", None, "up left right", LN); return g


def brimhat(v, hk="felt"):
    """قبعة بحافة: لبّاد أو قش أو صوف مسطّح."""
    k = hk; g = Gar(v); g.t = {}; top = v.top; y1 = top + 9; m = _dome(v, y1, 1.8, 4 if k != "flat" else 1); xl, xr = edges(m); a, b = np.nanmin(xl), np.nanmax(xr); c = (a + b) / 2; R = (b - a) / 2 + 1; h = 9 * np.sqrt(np.clip(1 - np.clip((XX - c) / R, -0.98, 0.98) ** 2 * 0.95 - np.clip((y1 - YY) / 24.0, 0, 0.95) ** 2 * 0.8, 0.02, 1)); mt = "wool" if k == "flat" else "cotton"
    if k != "flat": ridge(h, [(c - 5, top - 3), (c + 1, top + 1), (c + 6, top - 2)], 1.8, -1.6)
    g.q["H"] = tones(m, h, mt)
    if k == "flat":  # كاب صوف
        br = poly([(a - 6, y1 + 2), (a + 9, y1 - 3), (a + 10, y1 + 1), (a - 5, y1 + 4)]) if v.side else ((np.abs(XX - c) <= R + 0.5) & (YY >= y1 - 2) & (YY <= y1 + 2) if v.d == "S" else np.zeros_like(m)); (g.add("H", br, 3 * np.sqrt(np.clip(1 - ((YY - y1) / 5) ** 2, 0, 1)), mt), g.dark("H", br & (YY > y1), 1), g.ink("H", pts(br & ~np.roll(br, -1, 0)), LN)) if br.any() else None; g.ink("H", path([(c, top - 2), (c - 1, y1 - 3)]), ("+", 1))
    else:
        bd = m & (YY > y1 - 5) & (YY <= y1 - 1); g.ramp("H", bd, R2); g.ink("H", pts(bd & (YY == y1 - 4)), LN); W_ = R + (9 if k == "straw" else 6.5); e = ((XX - c) / W_) ** 2 + ((YY - y1 - 0.5) / (3.6 if k == "straw" else 2.9)) ** 2 <= 1; h2 = 0.5 * (YY - y1) + 0.04 * (c - XX); g.add("H", e & (YY >= y1 - 1), h2, mt); g.dark("H", e & (YY >= y1 + 2), 1); g.ink("H", pts(e & ~np.roll(e, -1, 0)), LN); g.ink("H", pts(e & (YY == y1 - 1) & (np.abs(XX - c) < R)), DP)
        if k == "straw": g.ink("H", [(x, y) for x, y in pts((g.q["H"] >= 0) & (g.q["H"] < 6)) if (x + y * 2) % 4 == 0 and g.q["H"][y, x] != LN], ("+", 1))
    g.rim("H", None, "up left right", LN); return g


def specs(v, k="round", dark=0):
    """نظارة تُلبس وتُخلع: إطار وعدسة."""
    g = Gar(v); g.t = {}; q = g.q["H"] = np.full((H, W), -1, np.int8); y = v.top + 21; c = v.cx + 0.5; fr = lambda P, t=SH: g.ink("H", P, t, only=False)
    if v.d == "S":
        for s in (-1, 1):
            x = _at(c + s * 6); L = [(x + i, y + j) for i in range(-4, 5) for j in range(-3, 4)]; box = [(i, j) for i, j in L if abs(i - x) == 4 and abs(j - y) < (3 if k == "round" else 4) or abs(j - y) == 3 and abs(i - x) < 4]
            if dark: fr([z for z in L if z not in box and (abs(z[0] - x) < 4 and abs(z[1] - y) < 3)], DP); fr([(x - 2, y - 1), (x - 1, y - 2)], LI)
            fr(box, LN if dark else SH)
        fr([(_at(c) + i, y - 1) for i in (-1, 0, 1)], LN if dark else SH); fr([(_at(c + s * 11), y - 1) for s in (-1, 1)] + [(_at(c + s * 12), y - 1) for s in (-1, 1)], LN if dark else SH)
    elif v.side:
        hx = np.where(v.head[y].any(0) if v.head[y].ndim > 1 else v.head[y])[0]; x = int(hx.min()) + 3; box = [(x + i, y + j) for i in range(-2, 4) for j in range(-3, 4) if i in (-2, 3) or j in (-3, 3)]
        if dark: fr([(x + i, y + j) for i in range(-1, 3) for j in range(-2, 3)], DP)
        fr(box, LN if dark else SH); fr([(x + i, y - 1) for i in range(4, 15)], LN if dark else SH)
    return g


def phones(v):
    """سماعات رأس: طوق فوق الشعر، وكوب على كل أذن بوسادة أغمق."""
    g = Gar(v); g.t = {}; g.q["H"] = np.full((H, W), -1, np.int8); top = v.top; ye = top + 20; m = _dome(v, top + 24, 2.4, 3); xl, xr = edges(m); a, b = np.nanmin(xl), np.nanmax(xr); c = (a + b) / 2; R = (b - a) / 2 - 1.6
    if v.side:
        x = c + 2.5; bd = (np.abs(XX - x) <= 1.5) & (YY >= top - 4) & (YY <= ye - 4); g.add("H", bd, 1.6 * np.sqrt(np.clip(1 - ((XX - x) / 2.4) ** 2, 0, 1))); g.ink("H", pts(bd & (XX - x < -0.9)), HI); g.ink("H", pts(bd & (XX - x > 0.9)), DP); g.ink("H", pts(bd & (YY == top - 4)), LN)
        d2 = ((XX - x) / 5.0) ** 2 + ((YY - ye) / 6.6) ** 2; cu = d2 <= 1; g.add("H", cu, 5 * np.sqrt(np.clip(1 - d2, 0, 1))); g.ramp("H", cu & (d2 > 0.52), R2); g.ink("H", pts(cu & ~(np.roll(cu, 1, 0) & np.roll(cu, -1, 0) & np.roll(cu, 1, 1) & np.roll(cu, -1, 1))), LN); g.ink("H", [(_at(x) - 1, ye - 2), (_at(x), ye - 2), (_at(x) - 1, ye - 1)], HI)
    else:
        ry = ye - 2 - (top - 4); d = np.sqrt(((XX - c) / (R + 2.4)) ** 2 + ((YY - ye + 2) / (ry + 0.2)) ** 2); d1 = np.sqrt(((XX - c) / (R - 0.6)) ** 2 + ((YY - ye + 2) / (ry - 3.0)) ** 2); bd = (d <= 1) & (d1 >= 1) & (YY <= ye - 2)
        g.add("H", bd, 2.4 * np.clip(1 - np.abs(d + d1 - 2) * 4, 0, 1) + 0.15 * (c - XX)); q = g.q["H"]; o = bd & ~np.roll(bd, 1, 0); i = bd & ~np.roll(bd, -1, 0); g.ink("H", pts(i), DP); g.ink("H", pts(o), LN); g.ink("H", pts(bd & np.roll(o, 1, 0) & (XX < c + 4) & (XX > c - 10)), HI)
        for s in (-1, 1):
            x = c + s * (R + 1.2); cu = (np.abs(XX - x) <= 2.6) & (np.abs(YY - ye) <= 6.4) & ~((np.abs(XX - x) > 1.6) & (np.abs(YY - ye) > 5.4)); g.add("H", cu, 3.2 * np.sqrt(np.clip(1 - ((XX - x) / 4) ** 2, 0, 1)) + 0.1 * (ye - YY)); inn = cu & (s * (XX - x) < -0.6); g.ramp("H", inn, R2); g.ink("H", pts(cu & ~(np.roll(cu, 1, 0) & np.roll(cu, -1, 0) & np.roll(cu, 1, 1) & np.roll(cu, -1, 1))), LN); g.ink("H", [(_at(x + (0.9 if s > 0 else -0.9)), y) for y in (ye - 4, ye - 3, ye - 2)], HI)
    return g


# ---------------------------------------------------------------- الطبقة الأساسية وما بعد الاستحمام ----------------------------------------------------------------
def boxers(v, k="short"):
    """شورت داخلي قصير بحزام مطاط."""
    g = trousers(v, "shorts", len="short"); q = g.q["T"]; y = v.y(113); g.ramp("T", (YY >= y) & (YY <= y + 3), R2); return g


def robe(v):
    """روب المناشف: ملفوف على الجسد ومربوط بحزام."""
    g = top(v, v.y(120), 2.6, 0.10, 13, True, v.nw + 1, 1.9, 2.8, "wool", 0.9, 0.5, 0, join=True); f = _flow(v, g, v.y(112), v.y(186), 1.10, 4, 0.7, "wool", 0.5, None, 3.0); _crew(v, g, 13, 4, R2, half=v.nw + 1); [_cuff(g, a, 1.9, 0.16, ramp=R2) for a in v.hs]; q = g.q["F"]; g.ink("F", pts((YY == f - 4) & (q >= 0)), ("+", 1)); c = _at(v.cx + 0.5)
    if v.d == "S": g.ink("F", path([(c + 3, v.y(114)), (c + 6, v.y(150)), (c + 5, v.y(186))]), LN); g.ink("T", path([(c, v.nb + 12), (c + 3, v.y(110))]), LN)
    for n in g.q: q = g.q[n]; g.ink(n, [(x, y) for x, y in pts((q >= 0) & (q % 6 != LN)) if (x * 3 + y * 5) % 17 == 0 and y % 3 == 0], ("+", 1))  # عُقد نسيج المنشفة: متباعدة منتظمة
    y = v.y(110); g.flap("T", v.body(y, y + 4, 3.0, 0.1), BA, R2, LN, "up down", 0)
    if v.d == "S": [g.flap("F", _mask(path([(c - 2 + s, y + 5), (c - 3 + s * 2, y + 26)])) | _mask(path([(c - 1 + s, y + 5), (c - 2 + s * 2, y + 26)])), LI if s < 0 else BA, R2, None, "", 0) for s in (-1, 1)]; g.flap("T", (np.abs(XX - c + 2) <= 2) & (np.abs(YY - y - 2) <= 2), SH, R2, LN, "down right", 0)
    return g


# ---------------------------------------------------------------- عند الجلوس ----------------------------------------------------------------
LEN_T = lambda v, low: float(np.interp(low, [v.jl[v.hs[0]][0][1], v.jl[v.hs[0]][1][1], v.jl[v.hs[0]][2][1]], [0, 1, 2]))


def lap(v, g, side_only=False):
    """ما ينسدل (F) يصير عند الجلوس كمّين واسعين على الساقين: RS وLS. يأخذ لون الحافة ونقشتها من F نفسه."""
    q = g.q.get("F")
    if q is None or not (q >= 0).any(): return g
    f = q >= 0; low = np.where(f.any(1))[0].max(); t1 = min(LEN_T(v, low), 1.86); xl, xr = edges(f)
    for a in v.hs:
        m, t = v.trouser(a, t1, 2.4, 9.0 * v.sw); m &= YY >= v.jl[a][0][1] - 9; h = _h(m, 0.8); leg_folds(v, h, a, m, 0.9, t1 > 1.2, 0) if t1 > 1.15 else ridge(h, [(v.jl[a][0][0] - 4, v.jl[a][0][1] + 8), (v.jl[a][0][0] + 4, v.jl[a][0][1] + 17)], 1.6, 0.9); n = a + "S"; g.add(n, m, h); z = g.q[n]
        # النقشة: لون F عند الموضع نفسه من عرضه، بدرجات القماش الجديد
        ex, er = edges(m)
        for y, x in zip(*np.where(m)):
            yy = int(min(y, low - 1))
            if np.isnan(xl[yy]): continue
            k = (x - ex[y]) / max(er[y] - ex[y], 1); X = int(round(xl[yy] + (0.06 + 0.40 * k + (0.46 if v.jl[a][0][0] > v.cx else 0)) * (xr[yy] - xl[yy]))) if not v.side else int(round(xl[yy] + (0.1 + 0.8 * k) * (xr[yy] - xl[yy]))); c = q[yy, min(max(X, 0), W - 1)]
            if 6 <= c < FX and c % 6 != LN: z[y, x] = c // 6 * 6 + z[y, x] % 6
        g.t[a] = t; g.rim(n, t > t1 - 0.25, "down", LN)
        if v.side and a == "F": g.dark(n, m)
    return g


KIND = {"tee": tee, "thobe": thobe, "shirt": shirt, "polo": polo, "blouse": blouse, "sweater": sweater, "hoodie": hoodie, "scrubs": scrubs, "track": track, "pjtop": pjtop, "tunic": tunic, "tank": tank, "dress": dress, "skirt": skirt, "blazer": blazer, "jacket": jacket, "coat": coat, "cardigan": cardigan, "vest": vest, "apron": apron, "shawl": shawl, "belt": belt, "socks": socks, "tights": tights, "tie": tie, "scarf": scarf, "steth": steth, "tape": tape, "braces": braces, "neck": necklace, "trousers": trousers, "shoe": shoe, "hijab": hijab, "beanie": beanie, "hat": brimhat, "specs": specs, "phones": phones, "boxers": boxers, "robe": robe}
