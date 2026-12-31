"""يفصّل ملابس كل شخص على جسده، ويرسم شعره ووجهه، ويحفظها في مجلده. يستعمله make.py.

  characters/<الشخص>/clothes/<القطعة>.png   القطعة في الجهات الثلاث، بألوان مرجعية تبدّلها اللعبة بلون الغرض نفسه
  characters/<الشخص>/hair.png وface.png      بألوانها. الوجه طبقات: base، والعين eye وhalf وshut، والفم m0 إلى m3

ما يلبسه كل شخص يأتي من اللعبة نفسها (looks.js). موضع كل طبقة في الورقة يُكتب في characters.json نصًا: سبعة أعداد لكل طبقة
[رقمها في LAYERS أو FACE، x، y، العرض، الارتفاع، x، y في لوحة الجسد]، كل عدد حرفان في نظام 36، والجهات S وW وN يفصلها |.
"""
import json, pathlib, subprocess
import numpy as np
from PIL import Image
import cloth, faces, locks, wear

LAYERS = ["T", "F", "H", "O", "RA", "LA", "RL", "LL", "RS", "LS", "NA", "FA", "NL", "FL", "NS", "FS"]
FACE = ["base", "eye", "half", "shut", "m0", "m1", "m2", "m3", "k"]
HERE = pathlib.Path(__file__).parent; OUT = HERE.parent.parent / "Thornfield" / "characters"
REF = [c for h in ("#7c8694", "#b08a5c", "#ece8dc") for c in cloth.ramp(h)] + [(236, 228, 210), (70, 60, 62), (226, 184, 84), (150, 108, 44), (206, 212, 220), (120, 128, 142)]
D36 = "0123456789abcdefghijklmnopqrstuvwxyz"


def looks(): return json.loads(subprocess.check_output(["node", str(HERE / "looks.js")]))


def two(n): assert 0 <= n < 1296, n; return D36[n // 36] + D36[n % 36]


def pack(dirs, names, wide=240):
    """يصفّ طبقات الجهات في ورقة واحدة. dirs: قائمة {الاسم: صورة}، والفراغ -1 أو شفافية."""
    solid = lambda a: a[..., 3] > 0 if a.ndim == 3 else a >= 0; items = []
    for i, L in enumerate(dirs):
        for n, a in L.items():
            m = solid(a)
            if m.any(): ys, xs = np.where(m); items.append((i, names.index(n), a[ys.min():ys.max() + 1, xs.min():xs.max() + 1], int(xs.min()), int(ys.min())))
    x = y = row = 0; spots = {}
    for k in sorted(range(len(items)), key=lambda k: -items[k][2].shape[0]):
        h, w = items[k][2].shape[:2]
        if x + w > wide: x, y, row = 0, y + row, 0
        spots[k] = (x, y); x += w; row = max(row, h)
    A = items[0][2]; out = np.full((y + row, wide), -1, np.int8) if A.ndim == 2 else np.zeros((y + row, wide, 4), np.uint8); text = [""] * len(dirs)
    for k, (i, n, a, X, Y) in enumerate(items): x, y = spots[k]; h, w = a.shape[:2]; m = solid(a); out[y:y + h, x:x + w][m] = a[m]; text[i] += "".join(map(two, (n, x, y, w, h, X, Y)))
    m = solid(out); return out[:, :np.where(m.any(0))[0].max() + 1], "|".join(text)


def indexed(q, cols, f):
    pal = [0, 0, 0] + [int(v) for c in cols for v in c]; pal += [0] * (51 - len(pal))  # 17 لونًا على الأقل فيُحفظ بثمانية بتات: قارئ اللعبة لا يفك غيرها
    im = Image.fromarray((q + 1).astype(np.uint8), "P"); im.putpalette(pal); f.parent.mkdir(parents=True, exist_ok=True); im.save(f, optimize=True, transparency=0, bits=8)


def person(q):
    """q: {name, dir, skin, rows, sw, fr, V, look, wear}. يعيد {w: القطع, hs: الشعر, fc: الوجه, f: الملفات}."""
    V = {d: cloth.View(q, d) for d in "SWN"}; at = OUT / q["dir"]; o = {"w": {}, "f": []}; keep = set(); skin = np.array(q["skin"], float)
    for key, g in q["wear"].items():
        L = []
        for d in "SWN": p = wear.lap(V[d], wear.KIND[g["k"]](V[d], **g["a"])); L.append({n: a for n, a in p.q.items() if (a >= 0).any()})
        s, t = pack(L, LAYERS); f = "%s/clothes/%s.png" % (q["dir"], key); indexed(s, REF, OUT / f); o["w"][key] = t; o["f"].append(f); keep.add(key + ".png")
    for f in (at / "clothes").glob("*.png"):
        if f.name not in keep: f.unlink()  # قطعة لم يعد يلبسها أحد
    lk = q["look"]
    if lk:
        hr = {"st": "bun", "c": lk["hr"]["c"]} if lk["hr"]["st"] == "hijab" else lk["hr"]; R = locks.make(hr, q["name"]); s, t = pack([{n: R[d][n] for n in "bf"} for d in ("south", "west", "north")], ["b", "f"]); f = q["dir"] + "/hair.png"; indexed(s, locks.colors(hr, skin), OUT / f); o["hs"] = t; o["f"].append(f)
    F = [faces.front(lk, q["skin"]) if lk else faces.steven(q["skin"]), faces.profile(lk or faces.STEVEN, q["skin"]), faces.profile(lk or faces.STEVEN, q["skin"], True)]
    if all((F[1][n] == F[2][n]).all() for n in F[1]): F.pop()  # الشرق معكوس الغرب إلا من في وجهه علامة على جهة واحدة
    s, t = pack(F, FACE); f = q["dir"] + "/face.png"; Image.fromarray(s, "RGBA").save(OUT / f, optimize=True); o["fc"] = t; o["f"].append(f); return o


def everyone(people):
    """كل الأشخاص معًا على أنوية الجهاز."""
    import multiprocessing as mp
    A = looks()
    for q in people: q["look"] = A["look"].get(q["name"]); q["wear"] = A["wear"][q["name"]]
    with mp.Pool() as p: return dict(zip([q["name"] for q in people], p.map(person, people, 1)))
