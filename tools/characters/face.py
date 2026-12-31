"""ملامح الوجه من الأمام: طبقات منفصلة (الأنف، الحاجبان، العينان، الكحل، الشفتان) على لوحة الجسد 133×237. الرأس واحد عند الجميع.

كل طبقة مكتوبة بكسلًا بكسلًا لنصف الوجه الأيسر في الصورة، والنصف الآخر معكوسه حول العمود 67، ما عدا البريق (فالضوء من اليسار).
تُحفظ في Thornfield/characters/najim/steven/face، وتوصف في face.json الذي يضمه make.py إلى characters.json.
"""
import json
from pathlib import Path
import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent; OUT = HERE.parent.parent / "Thornfield" / "characters"; W, H, CX = 133, 237, 67
# لون كل حرف
PAL = {
    "k": (22, 17, 24), "K": (58, 40, 44), "w": (240, 234, 226), "W": (206, 194, 186), "g": (255, 255, 255),
    "i": (112, 66, 28), "I": (176, 112, 44), "l": (224, 162, 74), "p": (30, 18, 16),
    "b": (34, 27, 34), "B": (74, 56, 56), "o": (118, 86, 74),
    "s": (202, 151, 118), "S": (173, 133, 111), "d": (146, 100, 82), "h": (240, 206, 164),
    "m": (142, 78, 70), "M": (112, 58, 56), "u": (190, 120, 104), "v": (208, 138, 120), "V": (228, 168, 148),
}
#         أعمدة النصف الأيسر من 56 إلى 67
HALF = {
    "nose": {42: "..........s.", 43: "..........s.", 48: ".........s..", 49: ".........Sds"},
    "brows": {35: "...bbbb.....", 36: "..bbbbbbB...", 37: ".bB...bbB..."},
    "eyes": {39: "...kkkk.....", 40: "..kkkkkkk...", 41: ".kkwipiwk...", 42: "..KwIpIw....", 43: "...WlllW....", 44: "....sSs....."},
    "kohl": {42: "..k.....k...", 43: "..k.....k...", 44: "...kkkkk....", 41: "k..........."},
    "lips": {51: ".........uvu", 52: ".......mMMMm", 53: "........vvvv", 54: ".........SSS"},
}
ONE = {"nose": {43: {67: "h"}, 44: {67: "h"}, 45: {67: "h"}, 46: {67: "h", 69: "s"}, 47: {66: "h", 67: "h", 69: "s"}, 49: {67: "s"}},
       "eyes": {41: {60: "g", 72: "g"}}, "lips": {53: {66: "V", 67: "V"}}}


def layer(n):
    a = np.zeros((H, W, 4), np.uint8)
    for y, r in HALF[n].items():
        for i, c in enumerate(r):
            if c != ".": a[y, 56 + i] = a[y, 2 * CX - 56 - i] = PAL[c] + (255,)
    for y, q in ONE.get(n, {}).items():
        for x, c in q.items(): a[y, x] = PAL[c] + (255,)
    for y, x in ((42, 66), (43, 66)) if n == "nose" else (): a[y, x] = 0
    return a


def main():
    dest = "najim/steven/face"; (OUT / dest).mkdir(parents=True, exist_ok=True); meta = {}
    for n in HALF:
        a = layer(n); ys, xs = np.where(a[..., 3] > 0); x0, y0 = int(xs.min()), int(ys.min()); f = "%s/%s.png" % (dest, n)
        Image.fromarray(a[y0:ys.max() + 1, x0:xs.max() + 1]).save(OUT / f, optimize=True); meta[n] = [f, x0, y0]
    (HERE / "face.json").write_text(json.dumps({"ستيفن نجيم": meta}, ensure_ascii=False, separators=(",", ":")), "utf8"); print("وجه:", len(meta), "طبقات")


if __name__ == "__main__": main()
