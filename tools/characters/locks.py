"""قصّات بقية الشخصيات: لكل واحد قصّة ثابتة لا تطول، تُرسم مرة واحدة في كل جهة.

الشعر المستقيم والمموّج والمجعّد من محرك الخصل في hair.py. والضفيرة والكعكة وذيل الحصان تُشدّ إلى نقطة خلف الرأس، ثم تُرسم فوقها.
لكل جهة طبقتان: b خلف الجسد وf فوقه، بدرجات 0..4 كما في hair.py، و5 و6 للشعر المحلوق.
"""
import zlib
import numpy as np
from scipy import ndimage as ndi
import hair as HR
from hair import CRAN, K, STEP, W, H, DIRS, norm, push, roots, smooth_noise, flow

C4 = ndi.generate_binary_structure(2, 1)
# لكل صنف: اتجاه التمشيط، وطول بالسنتيمتر، وقصّة، وسعة الموجة وطولها، وانتفاخ. tie يشدّ الشعر إلى نقطة
ST = {
    "neat": dict(st="side", L=6.5, cut="taper"), "short": dict(st="fringe", L=5, cut="taper"), "crop": dict(st="fringe", L=2.6, cut="two", amp=.4), "shaggy": dict(st="messy", L=12, cut="wolf", amp=1.4), "receding": dict(st="back", L=5, cut="taper", thin="recede"),
    "thin": dict(st="side", L=4, cut="taper", thin="top"), "long": dict(st="middle", L=36, cut="layers", amp=1.2), "bob": dict(st="side", L=19, cut="bob", amp=.6), "bobWavy": dict(st="side", L=20, cut="bob", amp=2.3, wl=9), "slick": dict(st="back", L=9, cut="taper", amp=.3),
    "pixie": dict(st="fringe", L=8, cut="taper", amp=.7), "curlyS": dict(st="messy", L=8.5, cut="taper", curl=1.7, wl=6.5, puff=1.6), "curlyL": dict(st="middle", L=30, cut="layers", curl=2.2, wl=8, puff=2.2), "curlsOld": dict(st="back", L=9, cut="even", curl=1.7, wl=6, puff=1.8),
    "afroS": dict(st="messy", L=7, cut="even", curl=1.3, wl=4.2, puff=4.2), "longOld": dict(st="back", L=24, cut="even", amp=1.0, thin="recede2"), "twists": dict(st="messy", L=11, cut="even", curl=.9, wl=3.4, puff=1.2, clump=1),
    "braid": dict(tie=(0, 40, -12)), "bun": dict(tie=(0, 27, -14)), "updo": dict(tie=(0, 24, -12)), "pony": dict(tie=(0, 27, -14)), "longTied": dict(tie=(0, 41, -12)), "braids": dict(st="middle", L=5, cut="even", rows=1), "braidsBack": dict(tie=(0, 40, -12), rows=1),
}


def grow(q, seed):
    """مثل hair.grow، بسعة موجة وتجعيد ومشدّ."""
    st = q.get("st", "back"); tie = q.get("tie"); root, u = roots(); X, Y, Z = root.T; keep = np.ones(len(root), bool); r = np.random.default_rng(seed)
    if q.get("thin") == "recede": keep = ~((Z > 0.5 + 3.5 * np.cos(np.clip(X / 7, -1.4, 1.4)) * 0.5) & (Y < 36) & (np.abs(X) < 10.5)) | (r.random(len(root)) < .0); keep &= ~((Y < 27) & (Z > -2))
    if q.get("thin") == "recede2": keep = ~((Z > 3) & (Y < 34))
    if q.get("thin") == "top": keep = (Y > 27.5) | (r.random(len(root)) < .30)
    if q.get("flip"): root = root * [-1, 1, 1]; u = u * [-1, 1, 1]
    root, u = root[keep], u[keep]; n = len(root); root = push(root, np.zeros(n))[0]; L = q["L"]; steps = int(L * K / STEP) + 3; messy = st == "messy"; top = np.clip((40 - root[:, 1]) / 14, 0, 1); puff = q.get("puff", 0)
    lift = 0.5 + 1.5 * top + r.uniform(-0.2, 0.2, n) + (1.2 * top + 0.4 if messy else 0) + puff * (0.55 + 0.6 * top); ph = smooth_noise(root, seed % 97, 0.16) * 2.4; wl = q.get("wl", 11.5); kb = []; gap = 14 if q.get("clump") else 20 if q.get("curl") else 27
    for i in r.permutation(n):
        if all(((root[i] - root[j]) ** 2).sum() > gap for j in kb): kb.append(i)
    kb = np.array(kb); C = ((root[:, None] - root[kb][None]) ** 2).sum(2).argmin(1); m = len(kb); wild = (r.normal(size=(m, 3)) * [0.8, 0.4, 0.8])[C] if messy else 0; lift = lift + (r.uniform(-0.3, 0.5, m) * (1.8 if messy else 1))[C]
    if tie:
        T0 = np.array(tie, float); lift = 0.7 + 0.5 * top + r.uniform(-.1, .1, n)
        def fl(p):
            v = T0 - p; nn = (p - CRAN[0]) / CRAN[1] ** 2; nn = norm(nn); v = v - nn * (v * nn).sum(1)[:, None] * 0.96; return norm(v)
    else:
        def fl(p): return norm(flow(st, p, u, root) + wild)
    d = norm(fl(root) + u * (0.3 if tie else 1.1 if messy else 0.55)); p = root.copy(); P = np.zeros((n, steps, 3)); N = np.zeros_like(P); was = np.zeros(n, bool); done = np.full(n, steps * STEP)
    for i in range(steps):
        s = i * STEP; P[:, i] = p; pad = np.minimum(lift, 0.25 + s * (0.45 + 0.25 * puff))
        if tie:
            near = np.linalg.norm(p - T0, axis=1) < 2.2; done = np.where(near & (done > s), s, done); d = norm(d * 0.5 + fl(p) * 0.8)
        else:
            hold = np.exp(-(s / (7.5 if st != "back" else 10)) ** 2); g = np.array([0, 1.0, 0]) * (1 - hold) * (0.3 if messy else 0.42) * (1 - min(puff, 4) / 5); d = norm(d * 0.85 + fl(p) * 0.42 * hold + g + u * 0.10 * puff * np.exp(-s / 6)); c = (p - CRAN[0]) / CRAN[1]
            d = d - norm(c / CRAN[1]) * (np.clip((np.linalg.norm(c, axis=1) - 1) * 9, 0, 1) * np.where(p[:, 1] < 47, (0.06 if messy else 0.34) / (1 + puff), 0))[:, None]; X, Y, Z = p.T; face = (Z > 5) & (Y > (38 if messy else 37 if st == "fringe" else 34)) & (Y < 60) & (np.abs(X) < 11.5); way = np.where(np.abs(X) < 1, np.sign(root[:, 0] + 0.01), np.sign(X)); d[:, 0] += face * way * (1.0 if st == "fringe" else 0.6); d = norm(d); low = (Y > 60) & was; d[:, 2] += low * np.where(Z > -1, 0.3, -0.3); d[:, 0] *= np.where(low, 0.35, 1); d = norm(d)
        z, nn, hit = push(p + d * STEP, pad); was = hit; d = np.where(hit[:, None], norm(norm(z - p) * 0.8 + d * 0.2), d); p = z; N[:, i] = np.where(hit[:, None], nn, N[:, i - 1] if i else u)
    s = np.arange(steps) * STEP; T = norm(np.gradient(P, axis=1)); S = np.cross(T, N); cu = q.get("curl", 0); A = (cu or q.get("amp", 1.55)) * np.clip((s - (1.0 if cu else 5)) / (5 if cu else 16), 0, 1)
    if not tie:
        pc = (r.uniform(0, 6.28, m)[C] + 0.5 * ph) if cu else ph; a = 6.283 * s[None] / wl + pc[:, None]; P = P + S * (A[None] * np.sin(a))[..., None] + (N * (A[None] * 0.7 * (1 + np.cos(a)))[..., None] if cu else 0)
        if cu: T = norm(np.gradient(P, axis=1))
    Q = P[kb][C]; side = np.cross(T[kb], N[kb])[C]; w = np.clip(((P - Q) * side).sum(2)[:, :6].mean(1) / (2.0 if q.get("clump") else 2.4 if cu else 2.9), -1.4, 1.4)
    if q.get("rows"):  # ضفائر ملتصقة بالفروة: خطوط متوازية
        a = np.arctan2(root[:, 0], np.maximum(33 - root[:, 1], -40) + 6) if False else root[:, 0]; k = 3.6; C = np.round(a / k).astype(int); C -= C.min(); w = (a / k - np.round(a / k)) * 2.6; m = C.max() + 1; Q = P
    return (P, N, T, r.uniform(0, 1.6, m)[C] + 1.1 * w * w + r.uniform(0, 0.4, n), w, C, np.clip(r.normal(size=m), -1.6, 1.6)[C], Q, root), done / K


def strands(q, seed, dirs):
    """يرسم الشعر في كل جهة."""
    q = dict(q); q.setdefault("L", 26); G, done = grow(q, seed); old = HR.shape; cut = q.get("cut", "even"); out = {}
    if "tie" in q: HR.shape = lambda c, root: np.maximum(q["L"] - done, 0)
    try:
        for d in dirs: out[d] = HR.render(G, q["L"], d, HR.depth_map(d), "tie" if "tie" in q else cut)
    finally: HR.shape = old
    return out


def tail(at, L, seed, dirs, w=2.6, amp=1.2, wl=11, back=0.7):
    """ذيل: خصل تخرج من نقطة الربط وتنسدل."""
    r = np.random.default_rng(seed + 5); n = 520; o = norm(r.normal(size=(n, 3))) * (r.uniform(0, 1, n) ** 0.4)[:, None] * w * [1, .8, 1]; p = np.array(at, float) + o + [0, 0, -1.2]; steps = int(L * K / STEP) + 3; P = np.zeros((n, steps, 3)); N = np.zeros_like(P); d = norm(np.stack([o[:, 0] * .12, np.full(n, .05), np.full(n, -back)], 1)); nn = norm(o + [0, 0, -1.5])
    for i in range(steps):
        P[:, i] = p; s = i * STEP; d = norm(d * .86 + np.array([0, .26, 0]) + np.stack([-(p[:, 0] - o[:, 0] * (1.5 - s / (L * K) * .9)) * .02, np.zeros(n), np.zeros(n)], 1)); z, m, hit = push(p + d * STEP, np.full(n, 1.2) + (w - o[:, 2]) * .9); p = z; N[:, i] = norm(np.where(hit[:, None], m * .4, 0) + nn)
    s = np.arange(steps) * STEP; T = norm(np.gradient(P, axis=1)); S = np.cross(T, N); P = P + S * (amp * np.clip(s / 12, 0, 1)[None] * np.sin(6.283 * s[None] / wl))[..., None]; C = np.clip(np.floor((o[:, 0] / w + 1) * 3.5), 0, 6).astype(int); u = ((o[:, 0] / w + 1) * 3.5 % 1 - .5) * 2.4; m = 7; G = (P, N, T, r.uniform(0, 1.6, m)[C] + r.uniform(0, 1.2, n), u, C, np.clip(r.normal(size=m), -1.6, 1.6)[C], P, np.tile([0, 30., -10], (n, 1)))
    old = HR.shape; HR.shape = lambda c, root: np.zeros(len(root))
    try: return {d: HR.render(G, L, d, HR.depth_map(d), "tie") for d in dirs}
    finally: HR.shape = old


def over(a, b):
    """يضع الطبقة b فوق a."""
    return np.where(b >= 0, b, a)


def ball(cx, cy, rx, ry, swirl=1):
    """كعكة شعر: كرة بخطوط لفّ."""
    y, x = np.mgrid[:H, :W].astype(float); u, v = (x - cx) / rx, (y - cy) / ry; d = np.hypot(u, v); m = d <= 1; I = .22 - .30 * u - .42 * v + .38 * np.sqrt(np.clip(1 - d * d, 0, 1)); a = np.arctan2(v, u); I += .16 * np.sin(a * 2 + d * 7.5 * swirl); q = np.where(m, np.digitize(I, [.06, .34, .62, .84]), -1); return HR.tidy(np.where(m, np.maximum(q, 0), -1), np.zeros((H, W), bool))


def plait(path, w0, w1, seg=4.6, tie=None):
    """ضفيرة: فصوص متبادلة على مسار، يعلو كل فص الذي بعده. tie رقم درجة الرباط."""
    pts = np.array(path, float); sl = np.hypot(*np.diff(pts, axis=0).T); cum = np.r_[0, np.cumsum(sl)]; T = cum[-1]; n = max(int(T / seg), 2); q = np.full((H, W), -1); y, x = np.mgrid[:H, :W].astype(float); at = lambda s: np.array([np.interp(s, cum, pts[:, 0]), np.interp(s, cum, pts[:, 1])])
    for i in range(n * 2 - 1, -1, -1):
        s = i * seg / 2; k = s / T; w = w0 * (1 - k) + w1 * k
        if s > T - 5: continue
        c = at(s); d = at(min(s + 1, T)) - at(max(s - 1, 0)); d /= np.hypot(*d) + 1e-6; o = -1 if i % 2 else 1; c = c + np.array([-d[1], d[0]]) * o * w * .42; ax = d * .75 + np.array([d[1], -d[0]]) * o * .66; ax /= np.hypot(*ax); u = ((x - c[0]) * ax[0] + (y - c[1]) * ax[1]) / (seg * .82); v = (-(x - c[0]) * ax[1] + (y - c[1]) * ax[0]) / max(w * .52, 1.6); r = np.hypot(u, v); m = r <= 1; I = .5 - .28 * u - .5 * np.abs(v) - .16 * (x - c[0]) / w; z = np.digitize(I, [.12, .36, .62]); q[m] = np.where(r[m] > .86, 0, np.maximum(z[m], 1))
    e = at(T - 5); f = at(T); m = np.hypot(x - (e[0] + f[0]) / 2, (y - (e[1] + f[1]) / 2) * .55) <= max(w1 * .75, 1.7); q[m & (q < 0)] = 1; q[m & (np.abs(x - (e[0] + f[0]) / 2) < 1) & (q == 1)] = 2; q = HR.tidy(q, np.zeros((H, W), bool)); t = np.hypot(x - e[0], (y - e[1]) * 1.6) <= max(w1 * .9, 1.8)
    if tie is not None: q[t & (q >= 0)] = tie
    return q


# من الجانب: أول عمود يجوز أن يصله الشعر في كل صف، فلا تختفي العين والخد
BROW = np.interp(np.arange(H), [33, 35, 37, 40, 44, 50, 56, 60], [40, 55, 60, 64, 65.5, 65.5, 64, 40])


def neat(R):
    """يكشف العين من الجانب، ويسدّ الفجوات الصغيرة بين الخصل."""
    for d, L in R.items():
        f = L["f"]; m = f >= 0
        if d == "west":
            y, x = np.mgrid[:H, :W]; c = m & (x < BROW[:, None]) & (y >= 33) & (y <= 60)
            o = ndi.binary_opening(m, np.ones((6, 5))); thin = m & ~ndi.binary_dilation(o, C4) & (x < 62) & (y < 40)  # نتوء رفيع أمام الجبهة يبدو كحافة قبعة
            if thin.any(): f[thin] = -1; m = f >= 0; f[m & (f < 5) & ndi.binary_dilation(thin, C4)] = 0; c = c & m
            if c.any(): f[c] = -1; m = f >= 0; f[m & (f < 5) & ndi.binary_dilation(c, C4) & ~c] = 0; lb, n = ndi.label(m, ndi.generate_binary_structure(2, 2)); z = ndi.sum(m, lb, range(1, n + 1)); f[np.isin(lb, [i + 1 for i in range(n) if z[i] < 30])] = -1; m = f >= 0
        lb, n = ndi.label(~m)
        for i in range(1, n + 1):
            k = lb == i
            if k.sum() <= 45: f[k] = 1
    return R


TIE = 7  # درجة الرباط أو الخرز، ولونها خاص


def make(hr, name, dirs=("south", "west", "north")):
    """طبقات شعر شخص: {جهة: {f, b}}."""
    st = hr["st"]; seed = zlib.crc32(name.encode()) % 9973; E = lambda: np.full((H, W), -1)
    if st == "hijab": return {d: {"f": E(), "b": E()} for d in dirs}
    q = dict(ST[st])
    if hr.get("wavy") and "tie" not in q: q["amp"] = 2.1; q["wl"] = 10
    if hr.get("short"): q["L"] = q["L"] * (.72 if st == "bob" else .7)
    if st == "bob" and hr.get("len"): q["L"] = 23
    if st == "crop" and hr.get("side"): q.update(st="side", L=4.2, cut="taper")
    if st in ("neat", "bob", "thin") and seed % 2: q["flip"] = 1
    R = strands(q, seed, dirs); S, WE, N = ("south", "west", "north"); ln = hr.get("len", 2)
    if st in ("braid", "braidsBack"):
        L = {2: 34, 3: 50}[ln] if st == "braid" else 42
        if S in R and seed % 2: R[S]["f"] = over(R[S]["f"], plait([(56.5, 49), (55, 58), (56, 68), (57.5, 62 + L * .62)], 3.4, 2.2, tie=TIE))
        if N in R: R[N]["f"] = over(R[N]["f"], plait([(66, 38), (66, 52), (66.6, 60 + L * .3), (66, 48 + L)], 4.0, 2.4, tie=TIE))
        if WE in R: R[WE]["f"] = over(R[WE]["f"], plait([(79, 39), (79.5, 50), (80.5, 60), (82, 72), (81, 48 + L)], 3.4, 2.2, tie=TIE))
    if st == "braids":
        for d, ps in {S: [[(53, 40), (51.5, 52), (53.5, 64), (54.5, 84)], [(81, 40), (82.5, 52), (80.5, 64), (79.5, 84)]], N: [[(53, 40), (51, 52), (52.5, 64), (53, 84)], [(79, 40), (81, 52), (79.5, 64), (79, 84)]], WE: [[(72, 40), (73, 52), (71, 64), (68, 84)]]}.items():
            for p in ps if d in R else (): R[d]["f"] = over(R[d]["f"], plait(p, 3.0, 2.3, tie=TIE))
    if st in ("bun", "updo"):
        k = 1.18 if st == "updo" else 1; g = {S: (67, 18.5), WE: (81, 23), N: (66, 23.5)} if st == "updo" else {S: (67, 19), WE: (83, 28), N: (66, 28)}
        for d in R: b = ball(g[d][0], g[d][1], 6.6 * k, 5.9 * k, 1 if d != N else -1); R[d]["b" if d == S else "f"] = over(R[d]["b" if d == S else "f"], b)
        if hr.get("clip"):
            for d, P in ((WE, [(77, 27), (78, 26), (79, 25), (76, 28)]), (N, [(62, 31), (63, 32), (64, 32), (65, 32), (66, 32), (67, 32), (68, 32), (69, 31)])):
                for x, y in P if d in R else (): R[d]["f"][y, x] = TIE
    if st in ("pony", "longTied"):
        low = st == "longTied" or hr.get("low"); t = tail((0, 41 if low else 27, -13), 26 if low else 34, seed, dirs, 2.4 if low else 3.0, 1.9 if hr.get("wavy") else 1.0); g = {WE: (80.5, 41) if low else (81, 27), N: (66, 41) if low else (66, 28)}
        for d in R:
            R[d]["f"] = over(R[d]["f"], t[d]["f"]); R[d]["b"] = over(R[d]["b"], t[d]["b"])
            if d in g: gx, gy = g[d]; y, x = np.mgrid[:H, :W]; R[d]["f"][(np.abs(x - gx) <= 2) & (np.abs(y - gy) <= 1) & (R[d]["f"] >= 0)] = TIE
    return neat(R)


HC = dict(black="#1c1820", blackS="#202434", brown="#5a3a26", brownD="#3e2a20", brownL="#8a6240", chest="#6e3e26", red="#b0482a", redD="#8e3a24", blond="#c8a868", blondA="#bfae88", blondD="#a08454", white="#e8e6e0", grey="#9a9a9e", blue="#2a4ea0")
FIX = {"black": [(16, 13, 20), (33, 29, 38), (52, 47, 60), (84, 82, 104), (134, 138, 164)], "white": [(120, 118, 128), (178, 176, 184), (214, 212, 212), (238, 236, 230), (252, 251, 246)], "grey": [(70, 70, 80), (112, 112, 122), (148, 148, 156), (182, 182, 188), (216, 216, 218)]}


def colors(hr, skin):
    """ثمانية ألوان: خمس درجات للشعر، ودرجتان للمحلوق منه، ولون الرباط."""
    from cloth import ramp
    hx = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)); mix = lambda a, b, k: tuple(int(round(x * (1 - k) + y * k)) for x, y in zip(a, b)); c = HC[hr["c"]]; R = FIX.get(hr["c"])
    if not R: r, r2 = ramp(c), ramp("#%02x%02x%02x" % mix(hx(c), (255, 240, 215), .30)); R = [r[5], mix(r[4], r[3], .35), r[2], mix(r[1], r2[2], .4), r2[1]]
    g = hr.get("g", 0)
    if g: R = [mix(a, b, g * .62) for a, b in zip(R, [(96, 94, 104), (150, 148, 156), (190, 188, 192), (222, 220, 220), (244, 242, 238)])]
    return R + [mix(skin, R[1], .62), mix(skin, R[1], .40), hx(hr.get("beads") or hr.get("clip") or "#8a3040")]
