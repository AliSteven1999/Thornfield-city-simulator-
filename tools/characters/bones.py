"""العظام: يقطّع صور الجسد الجاهزة أجزاءً تدور حول مفاصلها، ويكتب الأجزاء في ورقة واحدة لكل جهة (bones/south.png وwest.png وnorth.png). يستعمله make.py.

الأجزاء: الرأس والجذع، ولكل ذراع عضد وساعد وكف، ولكل ساق فخذ وساق وقدم. الشرق معكوس الغرب في اللعبة.
كل جزء يمتد حول مفصله بقرص، فلا يظهر فراغ عند الثني، وما كان مختفيًا تحت الذراع مرسوم في الجذع.
الحد الخارجي لا يُحفظ في الأجزاء: ترسمه اللعبة بعد تركيبها، فيبقى سطرًا واحدًا في كل زاوية. والتركيب بلا دوران يعيد الصورة نفسها (check).
المواضع على جسد طوله 180 سم (215 بكسلًا)، وتُنقل إلى طول كل شخص بصفوفه وعرضه."""
import numpy as np
from scipy import ndimage as ndi

W, H, TOP, BOT, CX = 133, 237, 19, 233, 66.5
C4 = ndi.generate_binary_structure(2, 1)
YY, XX = np.mgrid[:H, :W]
# مفاصل الواجهة، يسار الصورة: [x, y, نصف قطر القرص]
FRONT = {"arm": [(48, 70, 5.6), (45.5, 97, 4.6), (40, 126, 3.2), (38, 135, 0)], "leg": [(58, 134, 8), (57.5, 173, 6.4), (57, 219, 4.6), (56, 231, 0)], "neck": (66.5, 53, 5)}
# مفاصل الجانب (الوجه إلى اليسار)
SIDE = {"arm": [(68.3, 70, 5.4), (69.3, 98, 4.6), (64.6, 126, 3), (63.2, 135, 0)], "leg": [(67.5, 131, 9.5), (65.5, 174, 7.2), (66.8, 218, 4.8), (56, 231, 0)], "neck": (68.5, 54, 6)}
CUT = [(60, 45), (64, 46), (70, 48), (73, 49), (78, 50), (92, 51), (100, 51), (110, 50), (120, 48), (130, 46), (145, 45)]  # آخر عمود للذراع في كل صف


def seam(a):
    """خط القطع بين الذراع والجذع على يسار الصورة: أرخص طريق من الإبط إلى الكف يمر بالفراغ ثم بالخطوط الداكنة. يعيد عمودًا لكل صف."""
    y0, y1 = 76, 146; left = np.array([np.where(r >= 0)[0].min() if (r >= 0).any() else 0 for r in a]); cost = np.select([a < 0, a == 6, a >= 4, a == 3], [0.0, 1.0, 1.4, 2.5], 5.0) + 0.02 * np.abs(XX - 49)
    cost[XX < left[:, None] + 7] = 1e6; cost[(XX > 60) | (XX < 22)] = 1e6
    for y in range(120, y1 + 1): cost[y][:] = np.where(XX[y] < left[90:118].min() - 14, 1e6, cost[y])
    D, back = cost[y0].copy(), {}
    for y in range(y0 + 1, y1 + 1):
        c = np.stack([np.roll(D, s) + 0.3 * abs(s) for s in (-2, -1, 0, 1, 2)]); k = c.argmin(0); back[y] = k; D = c.min(0) + cost[y]
    x = int(D.argmin()); out = {y1: x}
    for y in range(y1, y0, -1): x -= int(back[y][x]) - 2; out[y - 1] = x
    for y in range(137, y1 + 1): out[y] = out[136]  # تحت الرسغ يثبت، فلا ينحرف إلى الفخذ
    return out, left


def touch(a):
    """الأجساد البدينة: كفها تلمس فخذها، وما بينهما شريط بلون الجلد. يعيد حد الجسد لكل صف، وحد الذراع حيث يفترقان."""
    s, left = seam(a); gap = {}
    if not sum(a[y][s[y]] >= 0 and a[y][s[y] - 1] >= 0 for y in range(118, 142)) > 12: return s, None
    for y in range(124, 147): s[y] = int(left[148])
    x = s[112]
    for y in range(113, 147):
        c = [i for i in range(max(x - 2, left[y] + 4), min(x + 1, s[y] - 1) + 1) if a[y][i] >= 3]
        x = max(c, key=lambda i: (a[y][i], -abs(i - x))) if c else min(x, s[y] - 1)
        if left[y] < s[y] - 1 and x < s[y] - 1: gap[y] = (x + 1, s[y] - 1)
    return s, gap


def joints(base, near, backs):
    """مفاصل كل جسد أساسي: تُقاس من رسمه، وجسد ستيفن (7) هو المعيار الذي ضُبط باليد. near: ساق الجانب القريبة."""
    R = {}
    for k, a in base.items():
        left = seam(a)[1]; s, gap = touch(a); q = {}
        for y in (80, 97, 126, 135): q[y] = ((left[y] + s[y] - 1) / 2, s[y] - left[y])
        for y in (150, 173, 219, 231): r = np.where((a[y] >= 0) & (np.arange(W) < CX))[0]; q[y] = ((r.min() + r.max()) / 2, len(r))
        for y in (134, 174, 218): r = np.where(near[k][y])[0]; q[y, 0] = ((r.min() + r.max()) / 2, len(r))
        R[k] = (s, q, gap)
    Z = R[7][1]; out = {}
    def mv(j, q, y, side=0): z, c = (y, 0) if side else y, None; return (j[0] + q[z][0] - Z[z][0], j[1], round(j[2] * q[z][1] / Z[z][1], 2))
    for k, (s, q, gap) in R.items():
        if k == 7: out[k] = {"arm": FRONT["arm"], "leg": FRONT["leg"], "cut": CUT, "sleg": SIDE["leg"], "aw": 1}; continue
        A, G, L = FRONT["arm"], FRONT["leg"], SIDE["leg"]; aw = q[80][1] / Z[80][1]
        line = lambda s: [(60, s[76] - 6), (64, s[76] - 4), (70, s[76] - 1)] + [(y, s[y] - 1) for y in range(76, 147, 2)]; cut = line(s); sn, gn = touch(backs[k])
        out[k] = {"arm": [mv(A[0], q, 80), mv(A[1], q, 97), mv(A[2], q, 126), mv(A[3], q, 135)], "leg": [mv(G[0], q, 150), mv(G[1], q, 173), mv(G[2], q, 219), mv(G[3], q, 231)], "cut": cut, "cutN": line(sn) if gap else cut, "gap": (gap, gn), "sleg": [mv(L[0], q, 134, 1), mv(L[1], q, 174, 1), mv(L[2], q, 218, 1), L[3]], "aw": aw}
    return out


class Body:
    """نقل المواضع من الجسد الأساسي إلى جسد الشخص."""
    def __init__(s, rows, sw, fr): s.fr = fr; s.rows, s.sw, s.y0, s.top = rows, sw, BOT + 1 - len(rows), BOT + 1 - len(rows)
    def y(s, y): return s.y0 + min(range(len(s.rows)), key=lambda i: abs(s.rows[i] - (y - TOP)))
    def at(s, x, y, r=0):
        Y = s.y(y); k = 1 + (s.sw - 1) * np.clip((Y - (s.top + 31)) / 12, 0, 1); return (round(CX + (x - CX) * k, 1), float(Y), round(r * s.sw, 1))


def disc(j): return (XX - j[0]) ** 2 + (YY - j[1]) ** 2 <= j[2] ** 2 + 0.3


def chain(mask, J, names):
    """يقسم الطرف عند مفاصله، ولكل قسم قرصا طرفيه."""
    P = [np.array(j[:2]) for j in J]; out = {}; rest = mask.copy()
    d = [(P[i + 1] - P[i]) / np.linalg.norm(P[i + 1] - P[i]) for i in range(len(P) - 1)]
    for i, n in enumerate(names):
        part = rest.copy()
        if i < len(names) - 1:
            q = P[i + 1]; b = d[i] + d[i + 1]
            if n == "shin": b = np.array([0, 1.0])
            up = (XX - q[0]) * b[0] + (YY - q[1]) * b[1] < 0; part &= up; rest &= ~up; part |= mask & disc(J[i + 1])
        if i: part |= mask & disc(J[i])
        out[n] = part
    return out


def fill(a):
    """يستبدل الحد الخارجي بأقرب لون داخله."""
    e = (a >= 6) & ~ndi.binary_erosion(a >= 0, structure=C4); iy, ix = ndi.distance_transform_edt((a < 0) | (a >= 6), return_indices=True)[1]; return np.where(e, np.minimum(a[iy, ix], 2), a)


def limb(P, J, side, kind, mask, val, js):
    for n, m in chain(mask, js, ("upper", "fore", "hand") if kind == "arm" else ("thigh", "shin", "foot")).items(): P[side + n] = np.where(m, val, -1)
    J[side + kind] = js


def part(img, B, north):
    """يفتح الشريط بين الكف والفخذ في الأجساد البدينة. للأجزاء وحدها، والصورة الواقفة لا تتغير."""
    gap = B.fr.get("gap", (None, None))[north]
    if not gap: return img
    img = img.copy()
    for i, r in enumerate(B.rows):
        if r + TOP not in gap: continue
        for mir in (0, 1):
            a, b = sorted(B.at((133 - x if north else x) if not mir else (x - 1 if north else 134 - x), r + TOP)[0] for x in gap[r + TOP]); img[B.y0 + i, int(np.floor(a + 0.5)):int(np.floor(b + 0.5)) + 1] = -1
    # بقايا خط الكف على حافة الفخذ
    y0, y1 = B.y(136), B.y(150); e = B.at(45, 143)[0]; o = B.at(89, 143)[0]; img[(img >= 3) & (img < 6) & (YY >= y0) & (YY <= y1) & (((XX >= e - 1) & (XX <= e + 5)) | ((XX <= o + 1) & (XX >= o - 5)))] = 1
    m = img >= 0; lb, n = ndi.label(m, C4); z = ndi.sum(m, lb, range(1, n + 1)); m = lb == 1 + int(np.argmax(z)); img[~m] = -1
    img[m & ~ndi.binary_erosion(m, structure=C4, border_value=0)] = 6; return img


def front(img, B, north):
    """الواجهة والظهر. الجهة R على يسار الصورة في الواجهة، وعلى يمينها في الظهر."""
    img = part(img, B, north); P, J, f, sil = {}, {}, fill(img), img >= 0; fx = (lambda x: 133 - x) if north else (lambda x: x)
    torso = sil.copy(); arms = np.zeros_like(sil); legs = arms.copy(); shade = {}; LM = {}
    CUT = B.fr.get("cutN", B.fr["cut"]) if north else B.fr["cut"]; ys = [B.y(q[0]) for q in CUT]
    for s, mir in (("R", 0), ("L", 1)):
        g = (lambda x: fx(134 - x)) if mir else fx; left = g(40) < CX
        js = [B.at(g(x), y, r) for x, y, r in B.fr["arm"]]
        bx = np.interp(np.arange(H), ys, [B.at(g(q[1]), q[0])[0] for q in CUT]); bx = np.floor(bx + 0.5)[:, None]
        reg = sil & ((XX <= bx) if left else (XX >= bx)) & (YY >= B.y(62)) & (YY <= B.y(146)); cap = sil & disc(js[0])
        if B.fr.get("gap"): lb, n = ndi.label(reg, C4); reg = lb == 1 + int(np.argmax(ndi.sum(reg, lb, range(1, n + 1))))  # ما انفصل عن الكف فهو من الفخذ
        LM[s] = (js, reg | cap); arms |= reg; torso &= ~reg | cap
        z = sil & ~reg & (img >= 3) & (img < 6) & (np.abs(XX - bx) <= 5) & (YY >= B.y(72)) & (YY <= B.y(93))
        dark = sil & ~reg & (img >= 3) & (img < 6) & (np.abs(XX - CX) > 5) & (YY >= B.y(66)) & (YY <= B.y(100)); lb = ndi.label(dark, np.ones((3, 3)))[0]; shade[s] = z | np.isin(lb, np.setdiff1d(lb[z], [0]))  # الخط كله مع ظل الإبط، فلا يبقى منه بكسل شارد
        lj = [B.at(g(x), y, r) for x, y, r in B.fr["leg"]]; a, b = B.at(g(47), 126), B.at(g(67), 137)
        half = (XX < CX) if left else (XX > CX) if not north else (XX >= CX)
        lr = sil & ~arms & half & (YY > a[1] + (XX - a[0]) * (b[1] - a[1]) / (b[0] - a[0])) & (YY > B.y(126)); LM[s + "l"] = (lj, lr | (sil & disc(lj[0]) & ~arms & half)); legs |= lr
    legs &= ~arms
    for s in "RL":
        limb(P, J, s, "leg", LM[s + "l"][1] & ~arms, f, LM[s + "l"][0]); torso &= ~(legs & ~disc(LM[s + "l"][0][0])) | ~legs
    for s in "RL": torso |= legs & disc(LM[s + "l"][0][0])
    rest = legs & ~(P["Rthigh"] >= 0) & ~(P["Rshin"] >= 0) & ~(P["Rfoot"] >= 0) & ~(P["Lthigh"] >= 0) & ~(P["Lshin"] >= 0) & ~(P["Lfoot"] >= 0); torso |= rest
    pel = sil & ~arms & (YY <= B.y(147 if north else 141)); torso |= pel  # الحوض بخطوطه كلها من الجذع، والفخذ تحته بلا خطوط: تتحرك الساق ولا يتقطع خط
    for s in "RL": h = P[s + "thigh"]; P[s + "thigh"] = np.where(pel & (h >= 3), 1, h)
    t = f.copy()
    for s in "RL": t[shade[s]] = 1; P[s + "shade"] = np.where(shade[s], f, -1)
    n = B.at(*FRONT["neck"]); head = sil & (YY <= B.y(50)); torso &= ~head | disc(n); P["torso"] = np.where(torso, t, -1); P["head"] = np.where(head | (sil & disc(n) & (YY <= n[1])), f, -1); J["neck"] = [n]
    for s in "RL": limb(P, J, s, "arm", LM[s][1], f, LM[s][0])
    return P, J


def west(img, B, L):
    """الجانب. L طبقات side.make بعد نقلها إلى طول الشخص وعرضه. N القريب وF البعيد."""
    P, J, f = {}, {}, fill(img); arm = (L["arm"] >= 0) & (img >= 0); nude = fill(L["bare"]); arm |= ndi.binary_dilation(arm, iterations=2) & (img >= 2) & (img < 6) & (nude >= 0) & (nude < img) & (YY > B.y(66)); bare = np.where(img >= 0, np.where(arm, nude, f), -1); near = (L["near"] >= 0) & (img >= 0)
    js = [B.at(x, y, r * B.fr["aw"]) for x, y, r in SIDE["arm"]]; lj = [B.at(*q) for q in B.fr["sleg"]]; n = B.at(*SIDE["neck"])
    limb(P, J, "F", "arm", arm, np.where(f >= 0, np.minimum(f + (f < 2), 4), -1), js)
    far = L["far"].copy(); vis = (img >= 0) & ~near & (YY > B.y(128)); far = np.where(vis, np.minimum(f, 2), np.where(far >= 0, np.clip(far, 1, 2), -1)); far[YY < B.y(128)] = -1
    limb(P, J, "F", "leg", far >= 0, far, [(x - 4 * B.sw, y, r) for x, y, r in lj])
    leg = near & (YY > lj[0][1]); limb(P, J, "N", "leg", leg | (near & disc(lj[0])), bare, lj)
    head = (L["head"] >= 0) & (img >= 0); torso = (img >= 0) & ~vis & (~leg | disc(lj[0])) & (~head | disc(n)); P["torso"] = np.where(torso, bare, -1); P["head"] = np.where(head, bare, -1); J["neck"] = [n]
    limb(P, J, "N", "arm", arm, f, js)
    return P, J


ORDER = {"front": ["Rthigh", "Rshin", "Rfoot", "Lthigh", "Lshin", "Lfoot", "torso", "Rshade", "Lshade", "head", "Rupper", "Rfore", "Rhand", "Lupper", "Lfore", "Lhand"],
         "side": ["Fupper", "Ffore", "Fhand", "Fthigh", "Fshin", "Ffoot", "Nthigh", "Nshin", "Nfoot", "torso", "head", "Nupper", "Nfore", "Nhand"]}


def check(P, img, order):
    o = np.full((H, W), -1)
    for n in order: o = np.where(P[n] >= 0, P[n], o)
    m = o >= 0; o[m & ~ndi.binary_erosion(m, structure=C4, border_value=0)] = 6; return o


def sheet(P, order):
    """ورقة الأجزاء، وموضع كل جزء: [x, y في الورقة, العرض, الارتفاع, x, y في لوحة الجسد]."""
    R, x, y, row, WM = {}, 1, 1, 0, 200; out = np.full((400, WM), -1)
    for n in sorted(order, key=lambda n: -int((P[n] >= 0).any(1).sum())):
        ys, xs = np.where(P[n] >= 0)
        if not len(ys): continue
        y0, x0, h, w = ys.min(), xs.min(), ys.max() - ys.min() + 1, xs.max() - xs.min() + 1
        if x + w + 1 > WM: x, y, row = 1, y + row + 2, 0
        out[y:y + h, x:x + w] = P[n][y0:y0 + h, x0:x0 + w]; R[n] = [int(v) for v in (x, y, w, h, x0, y0)]; x += w + 2; row = max(row, h)
    m = out >= 0; return out[:np.where(m.any(1))[0].max() + 2, :np.where(m.any(0))[0].max() + 2], R


def make(imgs, lay, rows, sw, fit, put, fr):
    """imgs: الصور الثلاث الجاهزة {S, W, N}. fit ينقل الطبقة إلى طول الشخص وعرضه، وput(الجهة، الورقة، الجسد) يحفظهما ويعيد اسم ملف الورقة. يعيد ما يُكتب في characters.json."""
    B = Body(rows, sw, fr); L = {k: fit((np.where(v, 0, -1) if v.dtype == bool else v).astype(np.int8)) for k, v in lay.items()}; out = {}
    for d, img in imgs.items():
        P, J = west(img, B, L) if d == "W" else front(img, B, d == "N"); order = ORDER["side" if d == "W" else "front"]
        r = check(P, img, order)
        if d != "W": img = part(img, B, d == "N")
        assert ((r >= 0) == (img >= 0)).all() and (d == "W" or (r == img).all()), "تركيب الأجزاء لا يعيد الصورة " + d
        s, R = sheet(P, order); out[d] = {"f": put(d, s, r), "o": [n for n in order if n in R], "p": R, "j": {k: [[round(float(x), 1) for x in q] for q in v] for k, v in J.items()}}
    return out
