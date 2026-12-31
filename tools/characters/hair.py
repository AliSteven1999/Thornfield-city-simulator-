"""شعر الشخصيات: خصل تنبت من فروة الرأس في ثلاثة أبعاد، وتنسدل على الرأس والكتفين، ثم تُحوَّل إلى بكسلات في الجهات الأربع.

كل خصلة مسار واحد بطولها الأقصى، والأطوال الأقصر أوله. لذلك شعر الشهر هو شعر الشهر السابق نفسه وقد طال.
لكل تسريحة وجهة ورقة PNG فيها كل الأطوال، ولكل طول طبقتان: خلف الجسد (b) وفوقه (f). المواضع على لوحة الجسد 133×237، والرأس واحد عند كل الشخصيات.
الإحداثيات بالبكسل: X إلى يمين الناظر من الأمام، وY إلى أسفل، وZ نحو الوجه. نقطة الأصل محور الرأس.
"""
import sys, json, multiprocessing as mp
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

HERE = Path(__file__).resolve().parent; OUT = HERE.parent.parent / "Thornfield" / "characters"
W, H, K = 133, 237, 1.1944  # K بكسل لكل سنتيمتر
STEP, SS = 0.6, 3  # طول خطوة الخصلة بالبكسل، وتكبير الرسم قبل التصغير
CM = 1.25  # النمو في الشهر، وفرق الطول بين صورة والتي تليها
LENS = [round(1 + CM * i, 2) for i in range(48)]  # من 1 سم إلى نحو 60
STYLES = ["side", "back", "fringe", "middle", "quiff", "messy"]  # بترتيب SB_STYLES في اللعبة، ثم المنكوش
# القصّات: لكل شعرة فرق ثابت بالسنتيمتر عن أطول الشعر (shape). فإذا طال الشعر طال كله وبقي الفرق، فتذوب القصّة شهرًا بعد شهر كما في الواقع
CUTS = ["even", "taper", "two", "wolf", "layers", "bob"]
SPAN = {"even": (0, 48), "taper": (3, 19), "two": (6, 21), "wolf": (9, 33), "layers": (14, 48), "bob": (10, 25)}  # الأطوال (أرقامها في LENS) التي تُرسم لها القصّة. وبعدها تكون قد ذابت في طول واحد
DIRS = {"south": (67, 1, 0), "north": (66, -1, 0), "west": (67, 0, -1), "east": (66, 0, 1)}  # x في الصورة = أصل + X·a + Z·b
CRAN = (np.array([0, 38.2, -0.6]), np.array([13.0, 14.6, 14.2]))
FACE = (np.array([0, 45, 3.5]), np.array([10.2, 12.6, 11.5]))
BLACK = [(16, 13, 20), (33, 29, 38), (52, 47, 60), (84, 82, 104), (134, 138, 164), (74, 56, 56), (128, 98, 82)]  # حد، أساس، وسط، لمعة، بريق، ثم حلاقة قصيرة وأقصر


def norm(v): return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-6)


def smooth_noise(p, seed, f):
    r = np.random.default_rng(seed); o = np.zeros(len(p))
    for _ in range(4): k = r.normal(size=3) * f; o += np.sin(p @ k + r.uniform(0, 6.28))
    return o / 2.2


def push(p, pad):
    """يخرج النقاط من الرأس والرقبة والكتفين إلى سطحها زائد pad. يعيد النقاط والعمودي على أقرب سطح، وهل لامست."""
    n = np.zeros_like(p); hit = np.zeros(len(p), bool)
    for c, r in (CRAN, FACE):
        R = r + pad[:, None]; q = (p - c) / R; d = np.linalg.norm(q, axis=1); m = d < 1; g = norm(q / R)
        p = np.where(m[:, None], c + q / np.maximum(d, 1e-3)[:, None] * R, p); n[m] = g[m]; hit |= m
    # الرقبة أسطوانة
    m = (p[:, 1] > 48) & (p[:, 1] < 68); q = p[:, [0, 2]] - [0, -2]; d = np.linalg.norm(q, axis=1); R = 6 + pad; m &= d < R
    s = np.where(m, R / np.maximum(d, 1e-3), 1); p = p.copy(); p[:, 0] = q[:, 0] * s; p[:, 2] = q[:, 1] * s - 2; n[m, 0] = q[m, 0] / R[m]; n[m, 2] = q[m, 1] / R[m]; hit |= m
    # الكتفان والجذع: ما تحت y=82 عمود
    c = np.array([0, 82, -2.]); r = np.array([24, 18, 10.5]); R = r + pad[:, None]; w = p.copy(); w[:, 1] = np.minimum(w[:, 1], 82); q = (w - c) / R; d = np.linalg.norm(q, axis=1); m = d < 1; g = norm(q / R)
    z = c + q / np.maximum(d, 1e-3)[:, None] * R; z[:, 1] = np.where(p[:, 1] > 82, p[:, 1], z[:, 1]); p = np.where(m[:, None], z, p); n[m] = g[m]; hit |= m
    return p, n, hit


def roots(n=3200):
    i = np.arange(n) + 0.5; y = 1 - 2 * i / n; t = np.pi * (1 + 5 ** 0.5) * i; s = np.sqrt(1 - y * y); u = np.stack([s * np.cos(t), -y, s * np.sin(t)], 1); p = CRAN[0] + u * CRAN[1]; X, Y, Z = p.T; a = np.abs(X)
    line = np.interp(Z, [-15, -9, -7, -6.4, -5.6, -1.6, -1.0, 2.6, 3.4, 6, 8.5, 11, 14], [52, 51, 48, 43, 38.5, 38.5, 44, 43.5, 38, 36, 32.5, 31.2, 30.6])  # خط منبت الشعر: القفا، خلف الأذن، السالف، الصدغ، الجبهة
    k = Y < line + 0.5 * np.sin(X * 1.7) * (Z > 6); return p[k], u[k]


def flow(st, p, u, root):
    """اتجاه التمشيط عند كل نقطة."""
    X, Y, Z = p.T; rx, ry, rz = root.T; n = len(p); f = np.zeros((n, 3)); back = np.clip((-rz - 3) / 6, 0, 1); side = np.clip((ry - 33) / 6, 0, 1)
    if st in ("side", "middle"):
        part = -6 if st == "side" else 0; s = np.where(rx > part, 1, -1); big = s > 0 if st == "side" else np.zeros(n, bool)
        f[:, 0] = s; f[:, 1] = np.where(big, 0.05, 0.35); f[:, 2] = np.where(big, 0.42, 0.15) if st == "side" else 0.4
    elif st == "back": f[:, 0] = np.sign(rx) * 0.12; f[:, 1] = -0.25; f[:, 2] = -1
    elif st == "quiff": q = np.clip((rz - 1) / 6, 0, 1) * np.clip((31 - Y) / 6, 0, 1); f[:, 0] = np.sign(rx) * 0.1 + 0.2; f[:, 1] = -0.3 - 1.8 * q; f[:, 2] = -1 + 0.8 * q
    elif st == "fringe": f[:, 0] = 0.55; f[:, 1] = np.where(rz > 5, 0.8, 0.25); f[:, 2] = 0.95
    else:
        f[:, 0] = 1.1 * smooth_noise(root, 5, 0.22) + 0.3 * np.sign(rx); f[:, 1] = -0.35 + 0.5 * smooth_noise(root, 6, 0.25); f[:, 2] = 0.35 + 0.9 * smooth_noise(root, 7, 0.22)
    dn = np.stack([np.sign(rx) * 0.12, np.ones(n), np.where(rz > 0, -0.25, -0.1)], 1)
    if st == "back": dn[:, 2] = np.where(ry < 44, -0.9, -0.2)
    k = np.maximum(side, back * (0.35 if st == "back" else 0.9))[:, None]; return norm(norm(f) * (1 - k) + dn * k)


def shape(cut, root):
    """كم سنتيمترًا تنقص كل شعرة عن الطول العام."""
    X, Y, Z = root.T; sm = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1)); ax = np.abs(X); front = sm(4, 8, Z)
    if cut == "taper": return 9.5 * sm(28.5, 37.5, Y) * (1 - front * (Y < 34)) + 1.5 * (Y > 42)
    if cut == "two": return 11.5 * (Y > np.where(Z < -8, 37, 34.5)) * (Z < 9) + 2.5 * front
    if cut == "wolf": return np.maximum(8.5 * (1 - sm(33, 43, Y)), 9.5 * sm(-7, 1, Z))
    if cut == "layers": return 9 * (1 - sm(28, 42, Y)) * (1 - front) + 10.5 * sm(-3, 9, Z)
    if cut == "bob": return (Y - 24) / K * 0.6
    ear = (Y > 33) & (Z > -9) & (Z < 5); return np.clip((Y - 30) / 8, 0, 1) * 2.6 + ear * 1.3 - 1.6 * np.clip((33 - Y) / 3, 0, 1)  # الجانبان والقفا أقصر قليلًا


def grow(st):
    """مسارات الخصل: P (خصلة، خطوة، 3)، والعمودي، وطول كل خصلة ناقص الطول العام."""
    root, u = roots(); n = len(root); root = push(root, np.zeros(n))[0]; r = np.random.default_rng(11); messy = st == "messy"; steps = int(LENS[-1] * K / STEP) + 2
    top = np.clip((40 - root[:, 1]) / 14, 0, 1); lift = 0.5 + 1.5 * top + r.uniform(-0.2, 0.2, n) + (1.6 * top + 0.6 if messy else 0) + (0.5 * top if st in ("side", "back") else 0) + (5.5 * top * np.clip((root[:, 2] + 1) / 8, 0, 1) if st == "quiff" else 0)
    ph = smooth_noise(root, 3, 0.16) * 2.4; wl = 11.5

    kb = []  # مراكز الخصل العريضة، وكل شعرة تتبع أقربها
    for i in r.permutation(n):
        if all(((root[i] - root[j]) ** 2).sum() > 27 for j in kb): kb.append(i)
    kb = np.array(kb); C = ((root[:, None] - root[kb][None]) ** 2).sum(2).argmin(1); m = len(kb)
    wild = (r.normal(size=(m, 3)) * [0.8, 0.4, 0.8])[C] if messy else 0; lift = lift + (r.uniform(-0.3, 0.5, m) * (2 if messy else 1))[C]
    fr0 = np.clip((root[:, 2] - 1) / 6, 0, 1) * top if st == 'quiff' else np.zeros(n)
    def fl(p): return norm(flow(st, p, u, root) + wild)
    d = norm(fl(root) + u * (1.1 if messy else 0.55) + np.stack([np.zeros(n), -2.2 * fr0, 0.2 * fr0], 1)); p = root.copy(); P = np.zeros((n, steps, 3)); N = np.zeros_like(P)
    was = np.zeros(n, bool); qf = lambda s: 1 - fr0 * np.clip(1.5 - s / 11, 0, 1)  # مقدمة الرفعة تقف قبل أن تنثني إلى الخلف
    for i in range(steps):
        s = i * STEP; P[:, i] = p; pad = np.minimum(lift, 0.25 + s * (0.45 + 0.5 * fr0))
        hold = np.exp(-(s / (7.5 if st not in ("back", "quiff") else 10)) ** 2); g = np.array([0, 1.0, 0]) * (1 - hold) * (0.3 if messy else 0.42)
        d = norm(d * 0.85 + fl(p) * 0.42 * hold + g)
        c = (p - CRAN[0]) / CRAN[1]; d = d - norm(c / CRAN[1]) * (np.clip((np.linalg.norm(c, axis=1) - 1) * 9, 0, 1) * np.where(p[:, 1] < 47, 0.06 if messy else 0.34, 0) * qf(s))[:, None]  # ينسدل على الرأس ولا ينتفخ
        # الشعر الطويل لا يستر الوجه: يميل إلى الجانبين
        X, Y, Z = p.T; face = (Z > 5) & (Y > (39 if messy else 37 if st == "fringe" else 35)) & (Y < 60) & (np.abs(X) < 11.5); way = np.where(np.abs(X) < 1, 1 if st in ("side", "fringe") else np.sign(root[:, 0] + 0.01), np.sign(X)); d[:, 0] += face * way * (1.0 if st == 'fringe' else 0.55); d = norm(d)
        low = (Y > 60) & was; d[:, 2] += low * np.where(Z > -1, 0.3, -0.3); d[:, 0] *= np.where(low, 0.35, 1); d = norm(d)  # على الكتف يميل إلى الصدر أو الظهر
        q, nn, hit = push(p + d * STEP, pad); was = hit; d = np.where(hit[:, None], norm(norm(q - p) * 0.8 + d * 0.2), d); p = q; N[:, i] = np.where(hit[:, None], nn, N[:, i - 1] if i else u)
    # بين المستقيم والمموّج: موجة هادئة تظهر كلما طال
    s = np.arange(steps) * STEP; T = norm(np.gradient(P, axis=1)); S = np.cross(T, N); A = 1.55 * np.clip((s - 5) / 16, 0, 1); P = P + S * (A[None] * np.sin(6.283 * s[None] / wl + ph[:, None]))[..., None]
    Q = P[kb][C]; side = np.cross(T[kb], N[kb])[C]; u = np.clip(((P - Q) * side).sum(2)[:, :6].mean(1) / 2.9, -1.4, 1.4)  # موضع الشعرة في عرض خصلتها
    return P, N, T, r.uniform(0, 1.6, m)[C] + 1.1 * u * u + r.uniform(0, 0.4, n), u, C, np.clip(r.normal(size=m), -1.6, 1.6)[C], Q, root


def depth_map(d):
    """عمق سطح الجسد لكل بكسل نحو الناظر، ليُعرف ما يختفي من الشعر وراءه."""
    ox, a, b = DIRS[d]; y, x = np.mgrid[:H, :W].astype(float); out = np.full((H, W), -1e3); h = x - ox; ax = 0 if a else 2; dz = 2 if a else 0; sg = a if a else -b * -1
    sgn = {"south": 1, "north": -1, "west": 1, "east": -1}[d]; hs = a if a else b
    for c, r in (CRAN, FACE, (np.array([0, 82, -2.]), np.array([24, 18, 10.5]))):
        Y = np.minimum(y, 82) if c[1] == 82 else y; q = 1 - ((h * hs - c[ax]) / r[ax]) ** 2 - ((Y - c[1]) / r[1]) ** 2; m = q > 0; out[m] = np.maximum(out[m], (sgn * c[dz] + r[dz] * np.sqrt(q[m])))
    q = 1 - ((h * hs - (-2 if ax == 2 else 0)) / 6) ** 2; m = (q > 0) & (y > 46) & (y < 70); out[m] = np.maximum(out[m], (-2 * sgn if dz == 2 else 0) + 6 * np.sqrt(q[m])); return out


def render(G, L, d, body, cut="even"):
    """طبقتا الطول L في الجهة d: درجات 0..4، و-1 فراغ."""
    P, N, T, jag, u, C, rnd, Q, root = G; ox, a, b = DIRS[d]; sgn = {"south": 1, "north": -1, "west": 1, "east": -1}[d]; dz = 2 if a else 0
    lo = np.interp(root[:, 1], [32, 35.5, 39, 42.5, 45], [2.6, 1.7, 1.05, 0.7, 0.3]) if cut == "taper" else 0.62 if cut == "two" else L * 0.3 + 0.3  # أقصر ما تتركه الماكينة
    Ln = np.maximum(np.minimum(lo, L), L - shape(cut, root) * (min(1, L / 5) if cut == 'even' else 1) - jag * min({'wolf': 2.6, 'layers': 2.6, 'bob': 0.4}.get(cut, 1), L / 5)) * K; short = np.clip((2.2 * K - Ln) / (1.9 * K), 0, 1)
    Lk = np.zeros(C.max() + 1); np.maximum.at(Lk, C, Ln); steps = P.shape[1]; s = np.arange(steps) * STEP; on = s[None] <= Ln[:, None]
    li, si = np.where(on); p = P[li, si]
    q = Q[li, si]; fr = np.clip(s[si] / Lk[C[li]], 0, 1); k = 0.75 * fr ** 2.2 * np.clip(Lk[C[li]] / 5 - 0.3, 0, 1) * (np.linalg.norm(p - q, axis=1) < 9); p = p + (q - p) * k[:, None]  # تلتقي شعرات الخصلة عند طرفها فتدقّ
    n = N[li, si]; t = T[li, si]; frac = s[si] / np.maximum(Ln[li], 0.5)
    hor = p[:, 0] * a if a else p[:, 2] * b; dep = p[:, dz] * sgn; th = t[:, 0] * a if a else t[:, 2] * b; nh = n[:, 0] * a if a else n[:, 2] * b; nd = n[:, dz] * sgn; td = t[:, dz] * sgn
    up = np.clip((62 - p[:, 1]) / 12, 0, 1); lit = np.clip(-0.38 * nh - 0.72 * n[:, 1] * up + 0.58 * nd, 0, 1); hx, hy, hd = -0.22, -0.52, 0.83
    spec = np.clip(1 - (th * hx + t[:, 1] * hy + td * hd) ** 2, 0, 1) ** 9 * np.clip(-0.3 * nh - 0.55 * n[:, 1] + 0.75 * nd, 0, 1) ** 3 * up
    uu = u[li]; base = 0.135 + 0.24 * lit + 0.42 * spec * (1 - 0.5 * np.abs(uu)) + 0.05 * rnd[li] - 0.24 * np.clip((uu - 0.25) * 2.2, 0, 1) + 0.05 * (uu < 0.1) + 0.07 * np.sin(np.pi * np.clip(frac, 0, 1)) - 0.10 * (frac < 0.12)
    pl = np.hypot(th, t[:, 1]) + 1e-6; px, py = -t[:, 1] / pl, th / pl; acc = []; lift = 1.3 * rnd[li] + 0.03 * (40 - P[li, 0, 1]) - 4 * (Ln[li] < 1.3 * K)
    for k in np.linspace(-1, 1, 5): acc.append((hor + px * 0.8 * k, p[:, 1] + py * 0.8 * k, dep + lift, base, C[li], dep, Ln[li] / K))
    j = np.where(si < 2)[0]  # منبت الشعرة يغطي ما حوله، فلا يظهر الجلد بين الشعر المحلوق
    for ex, ey in ((1, 0), (-1, 0), (0, 1), (0, -1), (0.7, 0.7), (-0.7, -0.7), (0.7, -0.7), (-0.7, 0.7)): acc.append((hor[j] + ex * 0.9, p[j, 1] + ey * 0.9, dep[j] - 0.3, base[j], C[li[j]], dep[j], Ln[li[j]] / K))
    X, Y, D, V, I, R, LL = (np.concatenate(z) for z in zip(*acc)); ix = np.floor((X + ox + 0.5) * SS).astype(int); iy = np.floor((Y + 0.5) * SS).astype(int); ok = (ix >= 0) & (ix < W * SS) & (iy >= 0) & (iy < H * SS); ix, iy, D, V, I, R, LL = ix[ok], iy[ok], D[ok], V[ok], I[ok], R[ok], LL[ok]
    front = R > body[iy // SS, ix // SS] - 0.6; res = {}
    def cells(v): return v.reshape(H, SS, W, SS).transpose(0, 2, 1, 3).reshape(H, W, -1)
    for lay, m in (("f", front), ("b", ~front)):
        j = np.where(m)[0]; j = j[np.argsort(D[j], kind="stable")]; v = np.zeros((H * SS, W * SS)); w = np.full((H * SS, W * SS), -2); z = np.full((H * SS, W * SS), -99.); v[iy[j], ix[j]] = V[j]; w[iy[j], ix[j]] = I[j]; z[iy[j], ix[j]] = LL[j]; v, w, z = cells(v), cells(w), cells(z)
        c = (w[..., None] == w[:, :, None, :]).sum(3) * (w > -2); k = c.argmax(2)[..., None]; idm = np.take_along_axis(w, k, 2); same = w == idm; cnt = np.maximum(same.sum(2), 1); tone = (v * same).sum(2) / cnt; ln = (z * same).sum(2) / cnt; idm = idm[..., 0]; full = (w > -2).sum(2) >= SS * SS * 0.5
        q = np.where(full, np.digitize(tone - (0.12 if lay == "b" else 0), [0.10, 0.30, 0.50, 0.70]), -1)
        q = np.where((q >= 0) & (ln < 1.25), np.where(ln < 0.85, 6, 5), q); res[lay] = fade(tidy(q, SIL[d]), d)  # المحلوق يظهر الجلد من تحته
    return res


TEETH = [0, 1, 2, 1, 0, 0, 1, 1, 2, 3, 2, 1, 0, 1, 2, 2, 1, 0, 0, 1, 2, 1]  # أطراف الخصل فوق المحلوق، بأطوال غير متساوية


def fade(q, d):
    """حدّ المحلوق: تنزل عليه أطراف الخصل، ثم يخفّ على درجتين تتبعان استدارة الرأس، فلا يبدو شريطًا مستقيمًا."""
    z = q >= 5; o = q.copy(); xs = np.where((z & np.roll((q >= 0) & (q < 5), 1, 0)).any(0))[0]
    if len(xs) < 4: return q
    a, b = xs.min(), xs.max(); mid, half = (a + b) / 2, max((b - a) / 2, 1)
    for x in range(W):
        ys = np.where(z[:, x])[0]
        if not len(ys): continue
        y0, y1 = ys[0], ys[-1] + 1; u = (x - mid) / half; hung = y0 > 0 and 0 <= q[y0 - 1, x] < 5; n = y1 - y0
        k = min(TEETH[x % len(TEETH)] + (1 if d == "north" and abs(u) < 0.55 else 0), n - 2) if hung and a < x < b else 0
        for i in range(max(k, 0)): o[y0 + i, x] = 0 if i == k - 1 and k > 1 else 1
        dark = u > 0.62 if d in ("north", "south") else (u > 0.55 if d == "west" else u < -0.55)  # الجانب البعيد عن الضوء أغمق
        m = y0 + max(k, 0) + n * (0.62 if dark else 0.30) + TEETH[(x * 3 + 5) % len(TEETH)] * 0.5
        for y in range(y0 + max(k, 0), y1):
            if z[y, x]: o[y, x] = 5 if y < m else 6
    e = z & (ndi.convolve((q >= 0).astype(int), np.array([[0, 1, 0], [1, 0, 1], [0, 1, 0]]), mode="constant") < 4) & SIL[d]; o[e & (o >= 5)] = 5; return o


def _sil(d):
    a = np.array(Image.open(OUT / "najim/steven" / (d + ".png")).convert("RGBA"))[..., 3] > 0; return ~a | (ndi.convolve(a.astype(int), np.array([[0, 1, 0], [1, 0, 1], [0, 1, 0]]), mode="constant") < 4)


SIL = {d: _sil(d) for d in DIRS}  # حدّ الرأس وما خارجه


def tidy(q, sil):
    """لا بكسل شارد ولا ثقب، ودرجة وحيدة تأخذ درجة جيرانها، ثم حد غامق على الحافة."""
    m = q >= 0; C4 = np.array([[0, 1, 0], [1, 0, 1], [0, 1, 0]])
    for _ in range(3): n = ndi.convolve(m.astype(int), C4, mode="constant"); m = (m & (n >= 2)) | (~m & (n >= 3))
    lb, k = ndi.label(m, np.ones((3, 3)))
    if k: z = ndi.sum(m, lb, range(1, k + 1)); m &= np.isin(lb, 1 + np.where(z >= 6)[0])
    lb, k = ndi.label(~m)
    if k: z = ndi.sum(~m, lb, range(1, k + 1)); m |= np.isin(lb, 1 + np.where(z < 9)[0])
    i = ndi.distance_transform_edt(q < 0, return_indices=True)[1] if (q >= 0).any() else None; q = np.where(m, q[tuple(i)] if i is not None else q, -1)
    e = m & (ndi.convolve(m.astype(int), C4, mode="constant") < 4)
    for _ in range(2):
        for y, x in zip(*np.where(m & ~e)):
            w = [q[y + dy, x + dx] for dy in (-1, 0, 1) for dx in (-1, 0, 1) if (dy or dx) and q[y + dy, x + dx] >= 0]
            if q[y, x] not in w and w: q[y, x] = max(set(w), key=w.count)
    b = q >= 5; q[e & ~b] = 0; q[b & e & sil] = 5; return q


def job(z):
    st, cut, d = z; G = grow(st); body = depth_map(d); return st, cut, d, [render(G, L, d, body, cut) for L in (JL or LENS[slice(*SPAN[cut])])]


JL = None


def sheet(cells):
    """يرصّ الأطوال في ورقة. لكل طول وطبقة: [x, y في الورقة، العرض، الارتفاع، x, y في لوحة الجسد]."""
    WM, x, y, row, R = 512, 0, 0, 0, []; out = np.full((2600, WM), -1)
    for c in cells:
        e = {}
        for lay in "fb":
            ys, xs = np.where(c[lay] >= 0)
            if not len(ys): continue
            y0, x0, h, w = ys.min(), xs.min(), ys.max() - ys.min() + 1, xs.max() - xs.min() + 1
            if x + w > WM: x, y, row = 0, y + row, 0
            out[y:y + h, x:x + w] = c[lay][y0:y0 + h, x0:x0 + w]; e[lay] = [int(v) for v in (x, y, w, h, x0, y0)]; x += w; row = max(row, h)
        R.append(e)
    return out[:y + row], R


def rgba(q, pal=BLACK):
    im = np.zeros(q.shape + (4,), np.uint8)
    for i, c in enumerate(pal): im[q == i] = c + (255,)
    return im


def main():
    dest = "najim/steven/hair"; meta = {"cm": CM, "min": LENS[0], "n": len(LENS), "top": 23, "st": STYLES, "cut": CUTS, "span": [SPAN[c] for c in CUTS], "pal": BLACK, "f": {}, "r": {}}
    with mp.Pool() as po:
        for st, cut, d, cells in po.imap_unordered(job, [(s, c, d) for c in CUTS for s in STYLES for d in DIRS]):
            q, R = sheet(cells); f = "%s/%s/%s_%s.png" % (dest, cut, st, d); (OUT / f).parent.mkdir(parents=True, exist_ok=True); Image.fromarray(rgba(q)).convert("RGBA").save(OUT / f, optimize=True); k = cut + "|" + st + "|" + d[0].upper(); meta["f"][k] = f; meta["r"][k] = R
    for k in ("f", "r"): meta[k] = dict(sorted(meta[k].items()))
    (HERE / "hair.json").write_text(json.dumps({"ستيفن نجيم": meta}, ensure_ascii=False, separators=(",", ":")), "utf8"); print("شعر:", len(meta["f"]), "ورقة")


if __name__ == "__main__": main()
