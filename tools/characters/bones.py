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


class Body:
    """نقل المواضع من الجسد الأساسي إلى جسد الشخص."""
    def __init__(s, rows, sw): s.rows, s.sw, s.y0, s.top = rows, sw, BOT + 1 - len(rows), BOT + 1 - len(rows)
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


def front(img, B, north):
    """الواجهة والظهر. الجهة R على يسار الصورة في الواجهة، وعلى يمينها في الظهر."""
    P, J, f, sil = {}, {}, fill(img), img >= 0; fx = (lambda x: 133 - x) if north else (lambda x: x)
    torso = sil.copy(); arms = np.zeros_like(sil); legs = arms.copy(); shade = {}; LM = {}
    ys = [B.y(q[0]) for q in CUT]
    for s, mir in (("R", 0), ("L", 1)):
        g = (lambda x: fx(134 - x)) if mir else fx; left = g(40) < CX
        js = [B.at(g(x), y, r) for x, y, r in FRONT["arm"]]
        bx = np.interp(np.arange(H), ys, [B.at(g(q[1]), q[0])[0] for q in CUT]); bx = np.floor(bx + 0.5)[:, None]
        reg = sil & ((XX <= bx) if left else (XX >= bx)) & (YY >= B.y(62)) & (YY <= B.y(146)); cap = sil & disc(js[0])
        LM[s] = (js, reg | cap); arms |= reg; torso &= ~reg | cap
        z = sil & ~reg & (img >= 3) & (img < 6) & (np.abs(XX - bx) <= 5) & (YY >= B.y(72)) & (YY <= B.y(93)); shade[s] = z
        lj = [B.at(g(x), y, r) for x, y, r in FRONT["leg"]]; a, b = B.at(g(47), 126), B.at(g(67), 137)
        half = (XX < CX) if left else (XX > CX) if not north else (XX >= CX)
        lr = sil & ~arms & half & (YY > a[1] + (XX - a[0]) * (b[1] - a[1]) / (b[0] - a[0])) & (YY > B.y(126)); LM[s + "l"] = (lj, lr | (sil & disc(lj[0]) & ~arms & half)); legs |= lr
    legs &= ~arms
    for s in "RL":
        limb(P, J, s, "leg", LM[s + "l"][1] & ~arms, f, LM[s + "l"][0]); torso &= ~(legs & ~disc(LM[s + "l"][0][0])) | ~legs
    for s in "RL": torso |= legs & disc(LM[s + "l"][0][0])
    rest = legs & ~(P["Rthigh"] >= 0) & ~(P["Rshin"] >= 0) & ~(P["Rfoot"] >= 0) & ~(P["Lthigh"] >= 0) & ~(P["Lshin"] >= 0) & ~(P["Lfoot"] >= 0); torso |= rest
    t = f.copy()
    for s in "RL": t[shade[s]] = 1; P[s + "shade"] = np.where(shade[s], f, -1)
    n = B.at(*FRONT["neck"]); head = sil & (YY <= B.y(50)); torso &= ~head | disc(n); P["torso"] = np.where(torso, t, -1); P["head"] = np.where(head | (sil & disc(n) & (YY <= n[1])), f, -1); J["neck"] = [n]
    for s in "RL": limb(P, J, s, "arm", LM[s][1], f, LM[s][0])
    return P, J


def west(img, B, L):
    """الجانب. L طبقات side.make بعد نقلها إلى طول الشخص وعرضه. N القريب وF البعيد."""
    P, J, f = {}, {}, fill(img); arm = (L["arm"] >= 0) & (img >= 0); nude = fill(L["bare"]); arm |= ndi.binary_dilation(arm, iterations=2) & (img >= 2) & (img < 6) & (nude >= 0) & (nude < img) & (YY > B.y(66)); bare = np.where(img >= 0, np.where(arm, nude, f), -1); near = (L["near"] >= 0) & (img >= 0)
    js = [B.at(*q) for q in SIDE["arm"]]; lj = [B.at(*q) for q in SIDE["leg"]]; n = B.at(*SIDE["neck"])
    limb(P, J, "F", "arm", arm, np.where(f >= 0, np.minimum(f + (f < 2), 4), -1), js)
    far = L["far"].copy(); vis = (img >= 0) & ~near & (YY > B.y(128)); far = np.where(vis, f, np.where(far >= 0, np.clip(far, 1, 2), -1)); far[YY < B.y(128)] = -1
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


def dress(P, B, side):
    """سروال قصير سادة من الخصر إلى نصف الفخذ: يعيد بكسلاته في كل جزء. تُمحى خطوط الجلد تحته، ويبقى الفاصل بين الساقين."""
    y0, y1 = B.y(113), B.y(161); C = {}
    for n in P:
        c = (P[n] >= 0) & (YY >= y0) & (YY <= y1) if n == "torso" or "thigh" in n else np.zeros((H, W), bool); C[n] = c
        if not c.any(): continue
        v = P[n]; seam = (np.abs(XX - CX) < 2) & (YY > B.y(135)) if not side else (n != "torso") & (v >= 4)
        v = np.where(c & ~seam, np.minimum(v, 1), v); v = np.where(c & ~seam & (YY == y0), 2, v); P[n] = np.where(c & ~seam & (YY == y1), 3, v)
    return C


def cloth(P, C, order):
    o = np.zeros((H, W), bool)
    for n in order: o = np.where(P[n] >= 0, C[n], o)
    return o


def sheet(P, C, order):
    """ورقة الأجزاء، وموضع كل جزء: [x, y في الورقة, العرض, الارتفاع, x, y في لوحة الجسد]."""
    R, x, y, row, WM = {}, 1, 1, 0, 200; out = np.full((400, WM), -1); cl = np.zeros((400, WM), bool)
    for n in sorted(order, key=lambda n: -int((P[n] >= 0).any(1).sum())):
        ys, xs = np.where(P[n] >= 0)
        if not len(ys): continue
        y0, x0, h, w = ys.min(), xs.min(), ys.max() - ys.min() + 1, xs.max() - xs.min() + 1
        if x + w + 1 > WM: x, y, row = 1, y + row + 2, 0
        out[y:y + h, x:x + w] = P[n][y0:y0 + h, x0:x0 + w]; cl[y:y + h, x:x + w] = C[n][y0:y0 + h, x0:x0 + w]; R[n] = [int(v) for v in (x, y, w, h, x0, y0)]; x += w + 2; row = max(row, h)
    m = out >= 0; z = np.s_[:np.where(m.any(1))[0].max() + 2, :np.where(m.any(0))[0].max() + 2]; return out[z], cl[z], R


def make(imgs, lay, rows, sw, fit, put):
    """imgs: الصور الثلاث الجاهزة {S, W, N}. fit ينقل الطبقة إلى طول الشخص وعرضه، وput(الجهة، الورقة، قماشها، الجسد، قماشه) يحفظهما ويعيد اسم ملف الورقة. يعيد ما يُكتب في characters.json."""
    B = Body(rows, sw); L = {k: fit((np.where(v, 0, -1) if v.dtype == bool else v).astype(np.int8)) for k, v in lay.items()}; out = {}
    for d, img in imgs.items():
        P, J = west(img, B, L) if d == "W" else front(img, B, d == "N"); order = ORDER["side" if d == "W" else "front"]
        assert (check(P, img, order) == img).all(), "تركيب الأجزاء لا يعيد الصورة " + d
        C = dress(P, B, d == "W"); s, c, R = sheet(P, C, order); out[d] = {"f": put(d, s, c, check(P, img, order), cloth(P, C, order)), "o": [n for n in order if n in R], "p": R, "j": {k: [[round(float(x), 1) for x in q] for q in v] for k, v in J.items()}}
    return out
