"""الجسد من الخلف لكل جسد أساسي: محيط الواجهة نفسه معكوسًا، والظهر والأليتان وباطن الركبتين مرسومة من جديد. يستعمله make.py."""
import numpy as np
from scipy import ndimage as ndi
W, H, CX = 133, 237, 66.5
C4 = ndi.generate_binary_structure(2, 1)
FAT, FEM, KID, MUS = (4, 6), (3, 5, 8, 9), (11, 12), (2, 10)


def runs(r):
    d = np.diff(np.r_[0, r.astype(int), 0]); return list(zip(np.where(d == 1)[0], np.where(d == -1)[0] - 1))


def arm_edge(a):
    """آخر عمود للذراع على يسار الصورة في كل صف من 72 إلى 143، من الفراغ بينها وبين الجذع أو من الخط الفاصل."""
    m = a >= 0; e = {}
    for y in range(72, 144):
        R = runs(m[y])
        if len(R) >= 3: e[y] = (R[0][1], 1); continue
        if len(R) == 2 and R[0][1] < 48: e[y] = (R[0][1], 1); continue
        x0 = R[0][0]; d = [x for x in range(x0 + 6, 60) if a[y, x] >= 3]
        if d and d[0] - x0 < 20 and y < 128: e[y] = (d[0], 0)
    ys = sorted(e); f = np.interp(np.arange(H), ys, [e[y][0] for y in ys]); return ndi.median_filter(f, 5).round().astype(int), e


def make(k, front):
    a = np.maximum(front, -1).copy(); a = np.where(a[:, ::-1] >= 0, a[:, ::-1], -1); a = np.roll(a, 1, 1)  # معكوس حول العمود 66.5 تقريبًا
    m = a >= 0; yy, xx = np.mgrid[:H, :W]; dx = xx - CX; ad = np.abs(dx)
    L, le = arm_edge(a); F = a[:, ::-1]; Rr, re = arm_edge(F); R = W - 1 - Rr
    if k in (4, 6, 12):  # الممتلئ: يده تلاصق وركه، فحدّ الورك يصل إلى الفخذ تحت اليد
        r = np.where(m[147])[0]
        for y in range(110, 144):
            u = (y - 110) / 37; L[y] = round(L[110] * (1 - u) + r.min() * u); R[y] = round(R[110] * (1 - u) + r.max() * u); le.pop(y, 0); re.pop(y, 0)
    arms = np.zeros_like(m)
    for y in range(72, 144): arms[y, :L[y] + 1] = arms[y, R[y]:] = True
    arms &= m; body = m & ~arms
    body[:72] = m[:72]
    # الفراغ بين الفخذين يبدأ تحت الأليتين
    for y in range(125, 141):
        body[y, 61:73] = True
    full = body | arms | m; out = np.where(arms, a, -1)
    out[(out >= 0) & (yy > 90) & (yy < 104) & (out < 3)] = 0
    # درجات الجذع والساقين من بعدها عن الحافة الجانبية
    def side(mask, n):
        s = np.zeros_like(mask)
        for d in range(1, n + 1): s |= mask & (~np.roll(mask, d, 1) | ~np.roll(mask, -d, 1))
        return s
    t = np.zeros((H, W), np.int8); t[side(body, 3)] = 1; t[side(body, 2) & (yy > 140) & (ad < 9)] = 2
    out[body] = t[body]
    def ln(pts, c, both=True):
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            n = int(max(abs(x1 - x0), abs(y1 - y0), 1))
            for i in range(n + 1):
                x, y = x0 + (x1 - x0) * i / n, int(round(y0 + (y1 - y0) * i / n))
                for s in ((1, -1) if both else (1,)):
                    X = int(np.floor(CX + s * x + 0.5)) if s > 0 else int(np.ceil(CX - x - 0.5))
                    if body[y, X] and not arms[y, X]: out[y, X] = c
    # الخط الفاصل بين الذراع والجذع حيث يتلامسان
    for y in range(72, 144):
        if y in le and le[y][1] == 0 or (y not in le): out[y, L[y]] = 4 if full[y, L[y]] else -1
        if y in re and re[y][1] == 0 or (y not in re): out[y, R[y]] = 4 if full[y, R[y]] else -1
    # الرأس من الخلف: الجمجمة، وقاعدتها فوق الرقبة، وظهر الأذنين
    head = m & (yy < 55); nw = [x for x in np.where(m[57])[0]]; nw = (max(nw) - min(nw)) / 2 if len(nw) < 40 else 9
    out[head] = 0; out[head & side(m, 2)] = 1; out[head & (yy < 23)] = 1
    ear = head & (yy > 32) & (yy < 46) & (ad > 12.6); out[ear] = 1; out[head & (yy > 33) & (yy < 45) & (ad > 12) & (ad <= 13)] = 3
    base = 47.5 - (dx / 11.5) ** 2 * 4.5
    jaw = head & (yy > base) & (ad > nw - 1); out[jaw] = 2
    nk = m & (yy > base) & (yy < 60) & (ad <= nw - 1); out[nk] = 0; out[nk & (ad > nw - 3)] = 1
    arc = m & (np.abs(yy - np.round(base)) < 0.5) & (ad < 11); out[arc] = 2; out[m & (np.abs(yy - np.round(base) - 1) < 0.5) & (ad < nw - 1)] = 1
    ln([(1, 51), (1, 55)], 1)
    # الظهر
    ln([(nw + 1, 60), (nw + 6, 62), (nw + 10, 62)], 1)
    fat, fem, kid, mus = k in FAT, k in FEM, k in KID, k in MUS
    c = 2 if mus or k in (1, 7) else 1
    if not fat and k != 12:
        ln([(6, 70), (7, 76), (9, 82), (12, 85), (15, 83)], c); ln([(7, 69), (12, 67)], 1)              # لوح الكتف
        ln([(0, 62), (0, 66)], 1, False); ln([(0, 72), (0, 116)], 2, False); ln([(1, 100), (1, 116)], 1, False)   # العمود الفقري
    else:
        ln([(7, 74), (9, 80), (13, 83)], 1); ln([(0, 74), (0, 114)], 1 if k == 12 else 2, False)
        ln([(10, 97), (15, 95), (20, 92)], 2 if fat else 1)                                             # ثنيتا الجنب
        ln([(12, 109), (17, 107), (22, 104)], 2 if fat else 1)
    if k == 7:
        for y in range(68, 116, 4): ln([(0, y), (0, y)], 3, False)
        for y in (89, 93, 97): ln([(6, y - 1), (11, y + 1)], 1)
    if mus:
        ln([(5, 92), (4, 100), (4, 110)], 1); ln([(16, 88), (12, 98), (9, 106)], 1)
        ln([(8, 150), (9, 160), (10, 168)], 1)
    if k == 2: ln([(9, 64), (5, 72), (3, 80)], 1)
    ln([(5, 117), (5, 118)], 2)                                                                        # غمّازتا أسفل الظهر
    # الأليتان
    ln([(0, 120), (0, 140)], 3, False); ln([(0, 126), (0, 141)], 4, False)
    gap = [y for y in range(141, 175) if m[y, 66]]
    if gap: ln([(0, 141), (0, max(gap))], 4, False)
    hw = (np.where(body[134])[0].max() - np.where(body[134])[0].min()) / 2
    ln([(1, 141), (4, 142.4), (hw * 0.5, 142.4), (hw * 0.72, 140.6)], 3); ln([(2, 142), (5, 143.4), (hw * 0.5, 143.4)], 1)
    if not kid: ln([(hw * 0.86, 128), (hw * 0.82, 134), (hw * 0.8, 138)], 1)
    # الساقان: باطن الركبة، والسمانة، والعرقوب
    for s in (0, 1):
        for y0, kind in ((174, "k"), (196, "c"), (219, "a")):
            r = [q for q in runs(m[y0]) if (q[0] + q[1]) / 2 > CX - 1] if s else [q for q in runs(m[y0]) if (q[0] + q[1]) / 2 < CX]
            if not r: continue
            q = r[0]; c0 = (q[0] + q[1]) / 2; w = (q[1] - q[0]) / 2
            def px(x, y, v):
                x = int(np.floor(x + .5)); y = int(y)
                if body[y, x]: out[y, x] = v
            if kind == "k":
                for i in range(-3, 4): px(c0 + i, 174 + (abs(i) > 2), 3 if abs(i) < 2 else 2); px(c0 + i, 175 + (abs(i) > 2), 1)
                for y in range(166, 173): px(c0 - 4 + (y - 166) * .2, y, 1); px(c0 + 4 - (y - 166) * .2, y, 1)
            elif kind == "c":
                for y in range(186, 203): px(c0, y, 1)
                for i in range(1, 5): px(c0 - i, 203 - i * .8, 2 if mus else 1); px(c0 + i, 203 - i * .8, 2 if mus else 1)
            else:
                for y in range(212, 225): px(c0 - 2, y, 1); px(c0 + 2, y, 1)
                for i in (-3, -2, 2, 3): px(c0 + i, 226 + (abs(i) < 3), 2)
                for x in range(q[0] - 3, q[1] + 4): px(x, 232, 2)
    # راحة اليد تصير ظهرها: تُمحى خطوط الأصابع الداخلية ويبقى طرف الأصابع
    hand = arms & (yy > 128) & ndi.binary_erosion(m & (arms | ~body), structure=C4)
    if k not in (4, 6, 12): out[hand] = np.minimum(out[hand], 1)
    else:  # تجويف الراحة لا يُرى من الخلف
        d = (out >= 2) & (yy > 126); d &= arms & ndi.binary_erosion(d | (out < 0), structure=C4) & (out >= 0); out[d] = 1
    for s in (0, 1):
        A = arms & ((xx > CX) if s else (xx < CX)) & (yy > 136)
        for y in range(137, 142):
            xs = np.where(A[y])[0]
            if len(xs) > 5 and k not in (4, 6, 12): out[y, int(round(xs.mean()))] = 3
    fm = full; out[~fm] = -1; out[fm & (out < 0)] = 0
    out[fm & ~ndi.binary_erosion(fm, structure=C4)] = 6
    return out.astype(np.int8)
