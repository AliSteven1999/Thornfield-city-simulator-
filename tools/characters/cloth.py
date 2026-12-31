"""ملابس الشخصيات: كل قطعة تُفصَّل على جسد صاحبها في الجهات الثلاث (الشرق معكوس الغرب)، بطيّاتها وخياطتها، ثم تُقسم على أجزاء العظام فتتحرك معها.

القماش سطح له ارتفاع: أنبوب حول الجذع والذراع والساق، تُضاف إليه الطيّات. يُضاء من أعلى اليسار، ثم تُقسم الإضاءة خمس درجات مسطّحة.
الألوان مرجعية (REF): ست درجات لكل لون من ألوان القطعة الثلاثة، وتبدّلها اللعبة بلون القطعة نفسها. ما تلبسه كل شخصية في wear.py.
"""
import numpy as np
from scipy import ndimage as ndi
from PIL import Image, ImageDraw

W, H = 133, 237
YY, XX = np.mgrid[:H, :W].astype(float)
C4 = ndi.generate_binary_structure(2, 1); C8 = np.ones((3, 3), bool)
LIGHT = np.array([-0.50, -0.42, 0.76])
HI, LI, BA, SH, DP, LN = range(6)  # بريق، فاتح، أساس، ظل، ظل عميق، خط
A2, A3, FX = 6, 12, 18             # اللون الثاني والثالث، ثم الثابتة: زر فاتح وغامق، ذهب وظله، فضة وظلها
CUTS = {"cotton": (0.955, 0.825, 0.51, 0.20), "wool": (0.975, 0.84, 0.50, 0.17), "denim": (0.95, 0.80, 0.47, 0.18), "silk": (0.90, 0.76, 0.48, 0.22), "leather": (0.91, 0.79, 0.46, 0.20)}


def oklab(c):
    c = np.array(c, float) / 255; c = np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
    l = np.cbrt(np.array([[.4122214708, .5363325363, .0514459929], [.2119034982, .6806995451, .1073969566], [.0883024619, .2817188376, .6299787005]]) @ c)
    return np.array([[.2104542553, .7936177850, -.0040720468], [1.9779984951, -2.4285922050, .4505937099], [.0259040371, .7827717662, -.8086757660]]) @ l


def rgb(o):
    l = (np.array([[1, .3963377774, .2158037573], [1, -.1055613458, -.0638541728], [1, -.0894841775, -1.2914855480]]) @ o) ** 3
    c = np.clip(np.array([[4.0767416621, -3.3077115913, .2309699292], [-1.2684380046, 2.6097574011, -.3413193965], [-.0041960863, -.7034186147, 1.7076147010]]) @ l, 0, 1)
    c = np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055); return tuple(int(v) for v in np.round(c * 255))


def ramp(hx):
    """ست درجات من لون واحد: الفاتح يميل إلى الدفء، والظل إلى البرودة. مثل wrRamp في اللعبة."""
    L, a, b = oklab([int(hx[i:i + 2], 16) for i in (1, 3, 5)]); C = np.hypot(a, b); h = np.arctan2(b, a); o = []; up = min(.10, (1 - L) * .55); dn = .07 + .085 * min(1, L / .7)
    for dl, hs, cm in ((up * 1.5, 1, .85), (up * .62, .5, .95), (0, 0, 1), (-dn * .72, -.5, 1.02), (-dn * 1.42, -1, 1.0), (-dn * 2.55, -1.4, .9)):
        l = np.clip(L + dl, .13, .985); t = np.deg2rad(265 if hs < 0 else 85); d = (t - h + np.pi) % (2 * np.pi) - np.pi; hh = h + np.clip(d, -.22, .22) * abs(hs) * min(1, C / .05) * .75
        o.append(rgb(np.array([l, C * cm * np.cos(hh) + .010 * abs(hs) * np.cos(t), C * cm * np.sin(hh) + .010 * abs(hs) * np.sin(t)])))
    return o


def seg(p, q):
    """البعد عن القطعة المستقيمة p-q، والموضع عليها."""
    d = np.array(q, float) - p; L = d @ d or 1e-6; t = np.clip(((XX - p[0]) * d[0] + (YY - p[1]) * d[1]) / L, 0, 1)
    return np.hypot(XX - p[0] - t * d[0], YY - p[1] - t * d[1]), t


def ridge(H0, pts, w, a, taper=(1, 0)):
    """طيّة على مسار: ترفع السطح a وتخفّ عند طرفيها."""
    n = len(pts) - 1; best = np.full((H, W), 1e9); par = np.zeros((H, W))
    for i in range(n):
        d, t = seg(pts[i], pts[i + 1]); m = d < best; best[m] = d[m]; par[m] = ((i + t) / n)[m]
    k = taper[0] + (taper[1] - taper[0]) * par; H0 += a * np.exp(-(best / w) ** 2) * k


def edges(m):
    xl, xr = np.full(H, np.nan), np.full(H, np.nan)
    for y in np.where(m.any(1))[0]: x = np.where(m[y])[0]; xl[y], xr[y] = x[0], x[-1]
    return xl, xr


def smooth(v, s):
    ok = ~np.isnan(v); o = v.copy()
    if ok.sum() > 2: o[ok] = ndi.gaussian_filter1d(v[ok], s, mode="nearest")
    return o


def tube(m, k=0.72, s=2.5, c=None):
    """ارتفاع أنبوب عرضه عرض القناع في كل صف."""
    xl, xr = edges(m); xl, xr = smooth(xl, s), smooth(xr, s); mid = (xl + xr) / 2 if c is None else c; R = np.maximum((xr - xl) / 2 + 0.6, 1)
    u = (XX - mid[:, None] if np.ndim(mid) else XX - mid) / R[:, None]; h = k * R[:, None] * np.sqrt(np.clip(1 - np.clip(u, -0.985, 0.985) ** 2, 0, 1)); return np.where(np.isnan(h), 0, h), np.nan_to_num(u)


def trunk_tube(v, m, k=0.6, chest=84):
    """ارتفاع الجذع: عرض الكتفين لا يدخل في استدارته، والكتف ينحدر إلى أعلى."""
    xl, xr = edges(m); f = v.y(chest) if not v.side else v.y(76); ok = np.where(~np.isnan(xl))[0]; f = min(max(f, ok[0]), ok[-1]); xl[:f], xr[:f] = xl[f], xr[f]; xl[ok[-1]:], xr[ok[-1]:] = xl[ok[-1]], xr[ok[-1]]
    xl, xr = smooth(xl, 3), smooth(xr, 3); mid = (xl + xr) / 2; R = np.maximum((xr - xl) / 2 + 0.6, 1); u = (XX - mid[:, None]) / R[:, None]; h = k * R[:, None] * np.sqrt(np.clip(1 - np.clip(np.abs(u), 0, 0.97) ** 2, 0, 1)); d = np.clip(f - YY, 0, 99)
    if v.side: return h - 0.012 * d ** 2
    e = np.clip(np.abs(u) - 0.9, 0, 9); return h - 0.010 * d ** 2 - 0.0 * e


def tones(m, h, mat="cotton", bias=0):
    """الارتفاع إلى درجات: لا درجة شاردة، ولا بقعة أصغر من خمسة بكسلات."""
    i = ndi.distance_transform_edt(~m, return_indices=True)[1]; h = h[tuple(i)]; gy, gx = np.gradient(ndi.gaussian_filter(h, 0.45)); n = np.sqrt(gx * gx + gy * gy + 1); I = (-gx * LIGHT[0] - gy * LIGHT[1] + LIGHT[2]) / n + bias
    q = np.full((H, W), -1, np.int8); q[m] = np.digitize(-I, [-c for c in CUTS[mat]])[m]; return calm(q)


def calm(q, small=5):
    for _ in range(2):
        for t in np.unique(q[q >= 0]):
            lb, n = ndi.label(q == t, C4)
            if not n: continue
            z = ndi.sum(q == t, lb, range(1, n + 1))
            for j in np.where(z < small)[0]:
                p = lb == j + 1; r = ndi.binary_dilation(p, C4) & ~p & (q >= 0)
                if r.any(): v = q[r]; q[p] = np.bincount(v).argmax()
    # بكسل واحد يخرج من حد الدرجة أو يدخل فيه
    for _ in range(2):
        a = np.pad(q, 1, constant_values=-1); nb = np.stack([a[:-2, 1:-1], a[2:, 1:-1], a[1:-1, :-2], a[1:-1, 2:]]); same = (nb == q).sum(0)
        for y, x in zip(*np.where((q >= 0) & (same <= 1))):
            v = [t for t in nb[:, y, x] if t >= 0]
            if v: b = max(set(v), key=v.count); q[y, x] = b if v.count(b) >= 3 else q[y, x]
    return q


def line(p, q):
    """خط بعرض بكسل، يخطو من زاوية إلى زاوية."""
    x0, y0, x1, y1 = (int(round(float(v))) for v in (p[0], p[1], q[0], q[1])); n = max(abs(x1 - x0), abs(y1 - y0), 1)
    return [(int(np.floor(x0 + (x1 - x0) * i / n + 0.5)), int(np.floor(y0 + (y1 - y0) * i / n + 0.5))) for i in range(n + 1)]


def path(pts):
    o = []
    for a, b in zip(pts, pts[1:]): o += [z for z in line(a, b) if z not in o[-2:]]
    return o


class View:
    """جسد شخص في جهة: أقنعته ومفاصله، وصفوف القطع عليه."""
    def __init__(s, g, d):
        import bones
        P, J, img = g["V"][d]; s.d, s.P, s.J, s.sil, s.g = d, P, J, img >= 0, g; B = bones.Body(g["rows"], g["sw"], g["fr"]); s.y = lambda c: int(B.y(c)); s.sw = g["sw"]; s.top = B.top
        s.side = d == "W"; s.hs = ("N", "F") if s.side else ("R", "L"); m = lambda *n: np.any([P[k] >= 0 for k in n], axis=0); s.cx = 66.5 if d != "N" else 65.5
        s.arm = {h: m(h + "upper", h + "fore") for h in s.hs}; s.hand = {h: m(h + "hand") for h in s.hs}; s.leg = {h: m(h + "thigh", h + "shin") for h in s.hs}; s.foot = {h: m(h + "foot") for h in s.hs}
        s.trunk = m("torso", *(() if s.side else ("Rshade", "Lshade"))); s.head = P["head"] >= 0
        s.low = s.trunk | (s.leg["N"] if s.side else s.leg["R"] | s.leg["L"]); f = lambda j: [(float(z[0]), float(z[1])) for z in j]; s.ja = {h: f(J[h + "arm"]) for h in s.hs}; s.jl = {h: f(J[h + "leg"]) for h in s.hs}
        s.nb = s.top + 40  # قاعدة العنق
        e = edges(s.low); s.xl, s.xr = e; s.neck = edges(s.trunk); y = s.nb - 4; s.nx = (s.neck[0][y] + s.neck[1][y]) / 2; s.nw = (s.neck[1][y] - s.neck[0][y]) / 2

    def t(s, J):
        """الموضع على طول الطرف: 0 عند أوله، و1 عند المفصل الأوسط، و2 عند آخره."""
        a, b, c = (np.array(z) for z in J[:3]); d1, d2 = b - a, c - b; t1 = ((XX - a[0]) * d1[0] + (YY - a[1]) * d1[1]) / (d1 @ d1); t2 = ((XX - b[0]) * d2[0] + (YY - b[1]) * d2[1]) / (d2 @ d2); w = d1 / np.linalg.norm(d1) + d2 / np.linalg.norm(d2)
        return np.where((XX - b[0]) * w[0] + (YY - b[1]) * w[1] < 0, np.minimum(t1, 1), 1 + np.maximum(t2, 0))

    def at(s, J, t, off=0):
        """نقطة على محور الطرف عند t، ومنزاحة عنه off."""
        a, b, c = (np.array(z) for z in J[:3]); p, q, k = (a, b, t) if t <= 1 else (b, c, t - 1); v = (q - p) / np.linalg.norm(q - p); r = p + (q - p) * k; return (r[0] - v[1] * -off, r[1] + v[0] * -off)

    def swell(s, m, e):
        if e <= 0: return m
        n = int(np.ceil(e)); k = np.hypot(*np.mgrid[-n:n + 1, -n:n + 1]) <= e + 0.3; return ndi.binary_dilation(m, k)

    def body(s, y0, y1, ease=1, k=0.3, flare=0, hem=0):
        """قناع الجذع بالقماش: من y0 إلى y1، ينسدل من الصدر ولا يتبع الخصر إلا بقدر k بكسل في كل صف."""
        ch = s.y(84); xl, xr = s.xl.copy(), s.xr.copy(); far = edges(s.leg["F"]) if s.side else None
        if s.side and y1 > s.y(150):
            for y in range(s.y(128), H):
                if not np.isnan(far[0][y]): xl[y] = np.nanmin([xl[y], far[0][y]]); xr[y] = np.nanmax([xr[y], far[1][y]])
        L, R = xl.copy(), xr.copy()
        if s.side: L[s.nb:] -= 0; first = s.y(74)
        else: first = ch
        for y in range(first, min(y1 + 2, H)):
            if np.isnan(xl[y]): L[y], R[y] = L[y - 1], R[y - 1]; continue
            e = ease * min(1, (y - first + 1) / 5); L[y] = min(xl[y] - e, L[y - 1] + k) if y > first else xl[y] - e; R[y] = max(xr[y] + e, R[y - 1] - k) if y > first else xr[y] + e
        if flare:
            f0 = s.y(112)
            for y in range(f0, y1 + 1): L[y] -= flare * (y - f0); R[y] += flare * (y - f0)
        L[first:], R[first:] = smooth(L, 2)[first:], smooth(R, 2)[first:]; m = (XX >= np.round(L)[:, None]) & (XX <= np.round(R)[:, None]) & (YY >= y0) & (YY <= y1); m[:first] &= s.trunk[:first]
        if hem: c = (L[y1] + R[y1]) / 2; w = (R[y1] - L[y1]) / 2; m &= YY <= y1 - hem * np.clip(np.abs(XX - c) / w, 0, 1.2) ** 2  # حافة مقوّسة
        return m

    def collar(s, m, depth, half=None, vee=False, lift=0):
        """يفتح فتحة العنق: depth تحت قاعدة العنق، وhalf نصف عرضها. من الخلف فتحة ضحلة."""
        a = (s.nw if half is None else half) + 0.5; yb = s.nb - 2 - lift; dx = np.abs(XX - s.nx)
        if s.d == "N": cut = (dx <= a) & (YY < yb + 1)
        elif s.side: cut = YY < yb + 1 + np.clip((s.nx + 1 - XX) / (a + 1), 0, 1.6) * min(depth, 7) * 0.75
        else: cut = (dx <= a) & (YY < yb + (depth * (1 - dx / a) if vee else depth * np.sqrt(np.clip(1 - (dx / a) ** 2, 0, 1))))
        return m & ~cut & (YY >= yb - 1)

    def sleeve(s, h, t1, ease=1, bell=0, t0=-9):
        """قناع الكمّ إلى الموضع t1 على الذراع."""
        J = s.ja[h]; t = s.t(J); m = s.arm[h] | (s.hand[h] & (t < 2.02)); m = s.swell(m, ease)
        if bell: k = np.clip(t - 1, 0, 1); m |= s.swell(s.arm[h], ease + bell) & (ndi.distance_transform_edt(~s.arm[h]) <= ease + bell * k)
        up = s.swell(s.trunk | s.arm[h], 0) | (YY > J[0][1] + 6); m &= up & (t <= t1) & (t >= t0)
        lb, n = ndi.label(m, C8)
        if n > 1: m = lb == 1 + int(np.argmax(ndi.sum(m, lb, range(1, n + 1))))
        return m, t

    def hip(s, m, ease=1):
        """من الجانب: تخرج الفخذان من تحت البطن بالتدريج، لا بحافة بارزة."""
        a, b = s.y(130), s.y(158); x = np.nanmin(s.neck[0][s.y(112):s.y(136)]) - ease; e = edges(m)[0]; e = np.where(np.isnan(e), 0, e); k = np.clip((np.arange(H) - a) / (b - a), 0, 1); return XX >= np.maximum(e, np.round(x * (1 - k) + e * k))[:, None]

    def trouser(s, h, t1=1.94, ease=1, hem=None, y0=None):
        """ساق البنطال: hem نصف عرض الفتحة عند الكاحل (يتسع بالتدريج من الركبة)."""
        J = s.jl[h]; t = s.t(J); base = s.leg[h] | (s.foot[h] & (t < 1.99)); m = s.swell(base, ease) & (t <= t1); xl, xr = edges(m); xl, xr = smooth(xl, 1.6), smooth(xr, 1.6)
        yk, y1 = J[1][1], np.where(m.any(1))[0].max()
        if hem:
            mid = (J[1][0] + J[2][0]) / 2
            for y in range(int(J[0][1]) + 8, y1 + 1):
                k = np.clip((y - J[0][1] - 8) / (y1 - J[0][1] - 8), 0, 1) ** 1.1; c = np.interp(y, [J[0][1], yk, J[2][1]], [z[0] for z in J[:3]]) + (0.5 if s.side else 0); wd = hem * k + (xr[int(J[0][1]) + 8] - xl[int(J[0][1]) + 8]) / 2 * (1 - k); xl[y] = min(xl[y], c - wd); xr[y] = max(xr[y], c + wd)
        if not s.side:  # الساقان لا تتداخلان
            c = s.cx; lft = J[0][0] < c
            if lft: xr = np.minimum(xr, c - 0.5)
            else: xl = np.maximum(xl, c + 0.5)
            y0c = s.y(136)
            for y in range(y0c - 12, min(y0c + 34, y1 + 1)):  # عند الحوض تلتقي الساقان، ثم تفترقان بالتدريج
                k = np.clip((y - y0c - 6) / 28.0, 0, 1)
                if lft: xr[y] = max(xr[y], (c - 0.5) * (1 - k) + xr[y] * k) if k < 1 else xr[y]
                else: xl[y] = min(xl[y], (c + 0.5) * (1 - k) + xl[y] * k) if k < 1 else xl[y]
        m = (XX >= np.round(xl)[:, None]) & (XX <= np.round(xr)[:, None]) & (YY <= y1) & (t <= t1 + 0.05) | base & (t <= t1); m &= YY >= (np.where(s.leg[h].any(1))[0].min() if y0 is None else y0)
        if s.side: m &= (YY >= s.y(122)) & s.hip(m)
        return m, t


def poly(pts):
    im = Image.new("L", (W, H)); ImageDraw.Draw(im).polygon([(int(round(float(x))), int(round(float(y)))) for x, y in pts], 1, 1); return np.array(im) > 0


def pts(m): return [(int(x), int(y)) for y, x in zip(*np.where(m))]


class Gar:
    """قطعة في جهة واحدة: طبقات q[اسم الطبقة] من الدرجات، و-1 فراغ."""
    def __init__(s, v): s.v, s.q = v, {}

    def put(s, n, m, q): s.q[n] = np.where(m, q, -1)

    def add(s, n, m, h, mat="cotton", bias=0):
        q = tones(m, h, mat, bias); s.q[n] = np.where(q >= 0, q, s.q[n]) if n in s.q else q; return q

    def ramp(s, n, m, r):
        """لون آخر من ألوان القطعة على منطقة، بدرجاتها."""
        q = s.q[n]; k = m & (q >= 0) & (q < FX); q[k] = q[k] % 6 + 6 * r

    def dark(s, n, m, d=1, top=DP):
        q = s.q[n]; k = m & (q >= 0) & (q < FX); r = q[k] % 6; q[k] = q[k] // 6 * 6 + np.where(r < LN, np.clip(r + d, 0, max(top, 0)), r)

    def ink(s, n, pts, tone=LN, ramp=None, only=True):
        """خط على القطعة. tone درجة ثابتة، أو ('+', k) أغمق مما تحته."""
        q = s.q[n]
        for x, y in pts:
            if not (0 <= x < W and 0 <= y < H) or (only and q[y, x] < 0): continue
            c = q[y, x]; r = (c // 6 if 0 <= c < FX else 0) if ramp is None else ramp
            if isinstance(tone, tuple): q[y, x] = r * 6 + min(DP if c % 6 != LN else LN, c % 6 + tone[1]) if c < FX else c
            else: q[y, x] = tone if tone >= FX else r * 6 + tone

    def flap(s, n, m, tone=LI, ramp=0, line=LN, edge="down left right", low=1):
        """قطعة قماش صغيرة مثنية فوق القطعة: ياقة أو جيب أو طيّة صدر. لونها مسطّح، وحافتها السفلى أغمق."""
        if n not in s.q: s.q[n] = np.full((H, W), -1, np.int8)
        q = s.q[n]; q[m] = ramp * 6 + tone; e = np.zeros_like(m)
        for k, (ax, st) in {"up": (0, 1), "down": (0, -1), "left": (1, 1), "right": (1, -1)}.items():
            if k in edge: e |= m & ~np.roll(m, st, ax)
        if low: b = m & ~e & np.roll(e, -1, 0); q[b] = ramp * 6 + min(tone + low, DP)
        if line is not None: q[e] = ramp * 6 + line
        return e

    def rim(s, n, m=None, where="any", tone=LN, ramp=None):
        """خط على حافة القطعة حيث تقع فوق الجسد أو قطعة أخرى: up وdown وleft وright."""
        q = s.q[n]; f = q >= 0; o = np.zeros_like(f)
        for k, (ax, st) in {"up": (0, 1), "down": (0, -1), "left": (1, 1), "right": (1, -1)}.items():
            if where != "any" and k not in where: continue
            e = f & ~np.roll(f, st, ax); o |= e
        if m is not None: o &= m
        s.ink(n, [(int(x), int(y)) for y, x in zip(*np.where(o))], tone, ramp); return o


# ---------------------------------------------------------------- الطيّات ----------------------------------------------------------------
def body_folds(v, h, m, a=1.0, loose=0.5, y1=None, waist=True):
    """طيّات الجذع: شدّ من الإبط، وتكسّر عند الخصر، وثقل فوق الحافة."""
    xl, xr = edges(m); y1 = y1 or np.where(m.any(1))[0].max(); ya, yw = v.y(82), v.y(112); g = lambda y, u: ((xl[y] + xr[y]) / 2 + u * (xr[y] - xl[y]) / 2, y); y = lambda c: min(max(v.y(c), 0), y1)
    if v.side:
        ridge(h, [g(y(80), 0.55), g(y(92), 0.05), g(y(100), -0.4)], 1.8, 0.9 * a); ridge(h, [g(y(108), 0.85), g(y(113), 0.2), g(y(115), -0.35)], 1.6, 1.1 * a, (1, 0.1)); ridge(h, [g(y(117), 0.8), g(y(121), 0.25)], 1.5, 0.9 * a)
        if y1 > v.y(126): ridge(h, [g(y(124), -0.55), g(y1, -0.75)], 2.0, 0.8 * a, (0.2, 1))
        return
    ridge(h, [g(y(80), -0.92), g(y(88), -0.55), g(y(97), -0.30)], 1.9, 1.1 * a); ridge(h, [g(y(80), 0.92), g(y(90), 0.6), g(y(101), 0.42)], 1.9, 1.1 * a)
    if waist:
        ridge(h, [g(y(106), -0.95), g(y(111), -0.45), g(y(113), -0.08)], 1.6, 1.15 * a, (1, 0.1)); ridge(h, [g(y(110), 0.95), g(y(114), 0.5), g(y(119), 0.2)], 1.6, 1.15 * a, (1, 0.1)); ridge(h, [g(y(116), -0.9), g(y(120), -0.5)], 1.5, 0.9 * a, (1, 0.1))
    if y1 > v.y(128) and loose: ridge(h, [g(y(120), 0.05), g(y1, 0.14)], 2.2, 0.9 * loose, (0.1, 1)); ridge(h, [g(y(122), -0.62), g(y1, -0.58)], 2.0, 0.9 * loose, (0.1, 1)); ridge(h, [g(y(118), 0.62), g(y1, 0.66)], 2.0, 0.9 * loose, (0.1, 1))


def arm_folds(v, h, H_, t1, a=1.0, cuff=True):
    J = v.ja[H_]; p = lambda t, o: v.at(J, t, o * 5); s = 1 if (J[0][0] < v.cx or v.side) else -1
    if t1 > 1.1:
        ridge(h, [p(0.86, -s), p(0.98, 0.1 * s), p(1.0, s)], 1.3, 0.9 * a); ridge(h, [p(1.08, -s), p(1.12, 0.2 * s), p(1.08, s)], 1.3, 0.9 * a); ridge(h, [p(0.35, s), p(0.62, 0.1 * s), p(0.72, -0.6 * s)], 1.6, 0.8 * a)
    if t1 > 1.7 and cuff: ridge(h, [p(1.62, s), p(1.7, 0), p(1.66, -s)], 1.2, 0.8 * a); ridge(h, [p(1.78, -s), p(1.82, 0), p(1.80, s)], 1.1, 0.7 * a)
    if t1 <= 1.1: ridge(h, [p(0.18, s), p(0.45, 0.2 * s), p(t1, -0.3 * s)], 1.6, 0.8 * a, (0.3, 1))


def leg_folds(v, h, H_, m, a=1.0, wide=False, stack=1.0):
    J = v.jl[H_]; xl, xr = edges(m); y1 = np.where(m.any(1))[0].max(); g = lambda y, u: ((xl[int(y)] + xr[int(y)]) / 2 + u * (xr[int(y)] - xl[int(y)]) / 2, int(y)); yh, yk, ya = J[0][1], J[1][1], min(J[2][1], y1); s = 1 if (J[0][0] < v.cx or v.side) else -1
    ridge(h, [g(yh + 5, 0.9 * s), g(yh + 12, 0.2 * s), g(yh + 16, -0.5 * s)], 1.7, 1.0 * a); ridge(h, [g(yh + 14, 0.9 * s), g(yh + 21, 0.3 * s)], 1.5, 0.8 * a)
    ridge(h, [g(yk - 5, -0.9 * s), g(yk - 1, -0.2 * s), g(yk - 3, 0.7 * s)], 1.4, 0.8 * a); ridge(h, [g(yk + 4, 0.9 * s), g(yk + 7, 0.1 * s), g(yk + 5, -0.8 * s)], 1.4, 0.8 * a)
    if wide: ridge(h, [g(yk + 8, -0.15), g(y1, -0.3)], 2.0, 1.3 * a, (0.2, 1)); ridge(h, [g(yk + 12, 0.5), g(y1, 0.55)], 1.9, 1.2 * a, (0.2, 1))
    elif stack: ridge(h, [g(ya - 11, 0.9 * s), g(ya - 8, 0), g(ya - 10, -0.9 * s)], 1.2, 0.9 * a * stack); ridge(h, [g(ya - 5, -0.9 * s), g(ya - 3, 0.1 * s), g(ya - 5, 0.9 * s)], 1.2, 0.9 * a * stack)
