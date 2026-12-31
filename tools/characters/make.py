#!/usr/bin/env python3
"""يصنع جسد كل شخصية من الأجساد الأساسية (bases) بطولها ولون بشرتها، ويكتب Thornfield/characters.

  python3 tools/characters/make.py      ثم  node tools/pack_sprites.js     (يحتاج numpy وPillow وscipy)

people.json: لكل شخص الاسم كما في PEOPLE، ومجلده (العائلة/الشخص)، والطول بالسنتيمتر، والعمر، ورقم الجسد الأساسي، والبشرة.
لكل شخص south.png من bases، وwest.png (إلى يسار الشاشة) من side.py، وeast.png معكوسها، وnorth.png (الظهر) من back.py. كلها على الصفوف نفسها، فتبقى الركبة والورك واليد على ارتفاع واحد في كل اتجاه.
من له "bones": 1 تُقطّع صوره أجزاءً ومفاصل في مجلده bones (انظر bones.py)، وتُفصَّل عليه ملابسه، ويُرسم شعره ووجهه (clothes.py).
الرأس واحد عند الجميع: الطول يُؤخذ من الجذع والساقين وحدهما. 180 سم = 215 بكسلًا.
"""
import json, pathlib
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
import back, bones, clothes, side

HERE = pathlib.Path(__file__).parent
OUT = HERE.parent.parent / "Thornfield" / "characters"
W, H, TOP, BOT = 133, 237, 19, 233          # لوحة الجسد، وأول صف وآخر صف في جسد طوله 180 سم
PX_CM = 215 / 180
C4, C8 = ndi.generate_binary_structure(2, 1), np.ones((3, 3))
PAL = [(250, 203, 175), (239, 185, 163), (224, 166, 148), (192, 146, 139), (167, 115, 110), (107, 65, 59), (138, 78, 80)]
SKIN = {"pale": (253, 225, 208), "white": (251, 214, 190), "ruddy": (248, 200, 178), "yellowish": (246, 212, 166),
        "light_yellow": (240, 206, 150), "olive": (225, 185, 140), "wheat_light": (233, 185, 145), "wheat": (222, 170, 125),
        "bronze": (196, 140, 96), "light_brown": (198, 146, 106), "warm_brown": (170, 115, 80), "dark_brown": (130, 85, 58), "black": (96, 62, 46)}


def load(path):
    a = np.array(Image.open(path).convert("RGBA")); idx = np.full(a.shape[:2], -1, np.int8)
    for i, c in enumerate(PAL): idx[(a[:, :, :3] == c).all(2) & (a[:, :, 3] > 0)] = i
    return idx


def pick_rows(idx, T, age):
    """يحذف صفوفًا أو يكررها تحت الرأس، حيث يقل الفرق بين الصف وجاره. عند الأطفال يأتي أكثر القِصر من الساقين."""
    fig = idx[TOP:BOT + 1]; delta = T - fig.shape[0]
    if not delta: return list(range(T))
    lo, mid, hi, n = 58 - TOP, 125 - TOP, 206 - TOP, abs(delta)
    diff = np.array([(fig[y] != fig[y - 1]).sum() if y else 99 for y in range(fig.shape[0])])
    legs = round(n * 0.62)
    groups = [(lo, mid, n - legs), (mid, hi, legs)] if age <= 13 and delta < 0 else [(lo, hi, n)]
    picks = set()
    for a, b, k in groups:
        edges = np.linspace(a, b, k + 1).astype(int)
        for i in range(k): picks.add(min(range(edges[i], max(edges[i + 1], edges[i] + 1)), key=lambda y: diff[y]))
    return [y for y in range(fig.shape[0]) for _ in range((y not in picks) if delta < 0 else 1 + (y in picks))]


def take_rows(idx, rows):
    out = np.full_like(idx, -1); out[BOT + 1 - len(rows):BOT + 1] = idx[TOP:BOT + 1][rows]
    return out


def width_scale(idx, sw, top):
    """يضيّق ما تحت الرأس. من البكسلات المتزاحمة يبقى الأغمق، فلا تنقطع الخطوط."""
    out = np.full_like(idx, -1); cx = 66.5
    for y in range(H):
        sc = 1 + (sw - 1) * np.clip((y - (top + 31)) / 12, 0, 1)
        if y < top + 31 or abs(sc - 1) < 1e-6: out[y] = idx[y]; continue
        for x in range(W):
            lo = int(np.floor(cx + (x - 0.5 - cx) / sc + 0.5)); hi = max(lo, int(np.ceil(cx + (x + 0.5 - cx) / sc - 0.5)) - 1) if sc < 1 else lo
            cand = [idx[y][i] for i in range(lo, hi + 1) if 0 <= i < W]; fg = [c for c in cand if c >= 0]
            if cand and len(fg) * 2 >= len(cand): out[y, x] = max(fg)
    return out


def narrow(a,sw,top):
    """يضيّق الدرجات وحدها، ثم ينقل كل بكسل من الخطوط إلى موضعه الجديد، فلا ينقطع خط"""
    L=(a==3)|(a==4);t=a.copy()
    for y,x in zip(*np.where(L)):
        c=[a[y,x+d] for d in(1,-1,2,-2) if 0<=a[y,x+d]<3];t[y,x]=min(c) if c else 1
    o=width_scale(t,sw,top);cx=66.5
    for y in range(H):
        sc=1+(sw-1)*np.clip((y-(top+31))/12,0,1)
        for x in np.where(L[y])[0]:
            X=int(np.floor(cx+(x-cx)*sc+.5))
            if o[y,X]>=0:o[y,X]=max(o[y,X],a[y,x])
    # وصل الخط الرأسي حيث حُذفت صفوف
    for y in range(top+45,H-14):
        for x in np.where(o[y]==4)[0]:
            if not (o[y+1,x-1:x+2]==4).any() and o[y+1,x]>=0:
                for d in(2,-2):
                    if o[y+1,x+d]==4:o[y+1,x+d//2]=4
    return o


def clean(a):
    """يزيل بكسلات الظل المفردة داخل الجسد، عدا السرة."""
    a = a.copy(); m = a >= 0
    lab, n = ndi.label((a >= 1) & (a <= 4) & ndi.binary_erosion(m, structure=C4, iterations=2), structure=C8)
    for i in range(1, n + 1):
        ys, xs = np.where(lab == i)
        if len(ys) <= 1 and not (abs(xs[0] - 66) <= 4 and 95 <= ys[0] <= 130): a[lab == i] = 0
    return a


def outline(idx):
    """يزيل النتوءات والثقوب، ثم يرسم الحد الخارجي بلون واحد."""
    idx = idx.copy()
    for _ in range(3):
        m = idx >= 0; n4 = ndi.convolve(m.astype(int), np.array([[0, 1, 0], [1, 0, 1], [0, 1, 0]]), mode="constant")
        fill = ~m & (n4 >= 3); up, dn, lf, rt = np.roll(m, 1, 0), np.roll(m, -1, 0), np.roll(m, 1, 1), np.roll(m, -1, 1)
        bump = m & ((~lf & ~rt) | (~up & ~dn))
        if fill.any():
            iy, ix = ndi.distance_transform_edt(idx < 0, return_indices=True)[1]; idx[fill] = idx[iy[fill], ix[fill]]
        idx[(m & (n4 <= 1)) | bump] = -1
    m = ndi.binary_fill_holes(idx >= 0); lab, n = ndi.label(m, structure=C8)
    if n > 1: m = lab == 1 + int(np.argmax(ndi.sum(m, lab, range(1, n + 1))))
    idx[~m] = -1; m = idx >= 0
    idx[m & ~ndi.binary_erosion(m, structure=C4, border_value=0)] = 6; idx[idx == 5] = 4
    return idx


def hand(a, T):
    """مركز القبضة على يسار الصورة [يمين منتصف الجسد، فوق القدمين]: آخر صف قبل أن تقفز الحافة إلى الساق."""
    left = [int(np.where(r >= 0)[0].min()) if (r >= 0).any() else W for r in a]
    ys = range(BOT + 1 - int(T * 0.56), BOT + 1 - int(T * 0.3)); y = max(ys, key=lambda y: left[y + 1] - left[y])
    x0 = min(left[y - 9:y + 1]); return [67 - (x0 + 5), BOT + 1 - (y - 7)]


def largest(a):
    a = a.copy(); lab, n = ndi.label(a >= 0, structure=C8)
    if n > 1: a[lab != 1 + int(np.argmax(ndi.sum(a >= 0, lab, range(1, n + 1))))] = -1
    return a


def save(a, skin, f):
    im = np.zeros(a.shape + (4,), np.uint8); light = np.array(PAL[0], float)
    for i, c in enumerate(PAL):
        im[a == i, :3] = np.clip(np.round(np.array(SKIN[skin]) * (np.array(c) / light)), 0, 255); im[a == i, 3] = 255
    p = OUT / f; p.parent.mkdir(parents=True, exist_ok=True); Image.fromarray(im, "RGBA").save(p, optimize=True)


def main():
    base = {int(p.name.split("_")[0]): load(p) for p in (HERE / "bases").glob("*.png")}
    lay = {k: {} for k in side.B}; sides = {k: side.make(k, lay[k]) for k in side.B}; backs = {k: back.make(k, base[k]) for k in base}; J = bones.joints(base, {k: v["near"] >= 0 for k, v in lay.items()}, backs); index = {}; worn = []
    for q in json.loads((HERE / "people.json").read_text("utf8")):
        T = round(q["cm"] * PX_CM); rows = pick_rows(base[q["body"]], T, q["age"]); top = BOT + 1 - T
        sw = (T * 1.0 / 215) ** 0.85 * (0.97 if q["age"] <= 13 else 1)
        f, fw, fe, fn = (q["dir"] + "/" + n + ".png" for n in ("south", "west", "east", "north"))
        a = outline(clean(width_scale(take_rows(base[q["body"]], rows), sw, top))); save(a, q["skin"], f)
        west, north = (outline(largest(narrow(take_rows(d[q["body"]], rows), sw, top))) for d in (sides, backs))
        save(west, q["skin"], fw); save(np.roll(west[:, ::-1], 1, 1), q["skin"], fe); save(north, q["skin"], fn)
        # handW: الكف القريبة في west.png (ومعكوسها في east.png)، ومركزها عند (63.5، 135) في side.py
        index[q["name"]] = {"f": f, "fw": fw, "fe": fe, "fn": fn, "cm": q["cm"], "h": T, "hand": hand(a, T), "handW": [round(0.5 + 3 * sw), T - min(range(T), key=lambda i: abs(rows[i] - (135 - TOP)))]}
        if q.get("bones"):
            def put(d, s, body):
                n = {"S": "south", "W": "west", "N": "north"}[d] + ".png"; save(s, q["skin"], q["dir"] + "/bones/" + n); return q["dir"] + "/bones/" + n
            v = bones.make({"S": a, "W": west, "N": north}, lay[q["body"]], rows, sw, lambda z: narrow(take_rows(z, rows), sw, top), put, J[q["body"]])
            B = bones.Body(rows, sw, J[q["body"]]); L = {k: narrow(take_rows((np.where(z, 0, -1) if z.dtype == bool else z).astype(np.int8), rows), sw, top) for k, z in lay[q["body"]].items()}
            worn.append({"name": q["name"], "dir": q["dir"], "skin": SKIN[q["skin"]], "rows": rows, "sw": sw, "fr": J[q["body"]], "V": {"S": bones.front(a, B, False) + (a,), "W": bones.west(west, B, L) + (west,), "N": bones.front(north, B, True) + (north,)}})
            v["c"] = [[int(x) for x in np.clip(np.round(np.array(SKIN[q["skin"]]) * np.array(PAL[i]) / np.array(PAL[0], float)), 0, 255)] for i in (6, 4)]; index[q["name"]]["b"] = v
    dressed = clothes.everyone(worn)
    for n, o in dressed.items(): index[n].update({k: o[k] for k in ("w", "hs", "fc") if k in o})  # w الملابس، وhs الشعر، وfc الوجه
    js = lambda o: json.dumps(o, ensure_ascii=False, separators=(",", ":"))
    hair, face = (json.loads((HERE / (n + ".json")).read_text("utf8")) for n in ("hair", "face"))  # يكتبهما hair.py وface.py
    text = '{"files":' + js(sorted([f for v in hair.values() for f in v["f"].values()] + [q[0] for v in face.values() for q in v.values()] + [v[k] for v in index.values() for k in ("f", "fw", "fe", "fn")] + [v["b"][d]["f"] for v in index.values() if "b" in v for d in "SWN"] + [f for o in dressed.values() for f in o["f"]])) + ',\n"w":%d,"hh":%d,"ax":67,"ay":%d,"k":%.4f,\n"who":{\n' % (W, H, BOT + 1, PX_CM)
    (OUT / "characters.json").write_text(text + ",\n".join(js(k) + ":" + js(v) for k, v in index.items()) + "\n},\n\"hair\":" + js(hair) + ",\n\"face\":" + js(face) + "}\n", "utf8")
    print(len(index), "شخصية")


if __name__ == "__main__": main()
