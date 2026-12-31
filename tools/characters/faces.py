"""وجوه بقية الشخصيات، من الأمام ومن الجانب، في طبقات: الوجه الثابت، والعينان (مفتوحة ونصف مغمضة ومغمضة)، والفم (ساكن ونصف مفتوح ومفتوح ومبتسم).

كل عين وأنف وفم ولحية مكتوبة بكسلًا بكسلًا. الحروف ألوان: k الرمش، w البياض، W بياض في الظل، i وI وl القزحية من الغامق إلى الفاتح، p البؤبؤ، g البريق،
s وS وd ظلال البشرة، h لمعتها، r توردها، m خط الفم، v وV الشفتان، t الأسنان، M داخل الفم، b وB الحاجب، n وN وL الشعر النابت (اللحية والشارب).
الإحداثيات على لوحة الجسد 133×237 وقمة الرأس عند الصف 23، كما في hair.py. الوجه من الأمام متناظر حول العمود 67 والضوء من اليسار.
"""
import numpy as np

W, H, CX, TOP = 133, 237, 67, 23
IRIS = dict(brown="#7a4a26", brownD="#5a3620", black="#3a261e", hazelG="#7a8040", hazel="#9a6a2a", green="#4e8a4a", greenG="#6a8a72", greenL="#7ca486", blue="#4a7ab8", blueP="#8aa8c8", blueG="#5f86a4", grey="#7a8894")
HAIR = dict(black="#1c1820", blackS="#202434", brown="#5a3a26", brownD="#3e2a20", brownL="#8a6240", chest="#6e3e26", red="#b0482a", redD="#8e3a24", blond="#c8a868", blondA="#bfae88", blondD="#a08454", white="#e8e6e0", grey="#9a9a9e", blue="#2a4ea0")


def hx(h): return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)


def mix(a, b, k): return np.asarray(a, float) * (1 - k) + np.asarray(b, float) * k


def tones(look, skin):
    """لون كل حرف عند هذا الشخص. ظلال البشرة منها لا من الأسود."""
    s = np.array(skin, float); lum = s @ [.3, .59, .11]; ir = hx(IRIS[look["ey"]["c"]]); br = hx(HAIR[look["br"].get("c") or look["hr"]["c"]]); bd = hx(HAIR[(look.get("bd") or {}).get("c") or look["hr"]["c"]]); g = (look.get("bd") or {}).get("g", 0); bd = mix(bd, (190, 188, 190), g * .8)
    warm = s * [.86, .74, .70]; deep = s * [.68, .52, .50]; red = look["lp"] == "red"; lip = mix(s, (176, 44, 52), .82) if red else mix(s, (190, 92, 88), .42 if lum > 130 else .30); ln = s * [.45, .30, .32]; lt = br @ [.3, .59, .11] > 150
    lash = mix((26, 19, 26), br * .5, .35) if not lt else np.array([88, 74, 72.]); eb = br * (.86 if not lt else .80) if br.sum() > 150 else np.array([40, 32, 38.]) if lum > 120 else np.array([24, 18, 22.])
    return {"k": lash, "K": mix(lash, s, .38), "w": mix((244, 240, 234), s, .06), "W": mix((208, 198, 196), s, .12), "g": (255, 255, 255), "i": ir * .55, "I": ir, "l": mix(ir, (255, 240, 200), .32), "p": mix((20, 14, 18), ir * .3, .4),
            "s": s * [.93, .865, .84], "S": warm, "d": deep, "D": s * [.56, .40, .40], "h": np.minimum(mix(s, (255, 250, 236), .42 if lum > 130 else .22), 255), "r": mix(s, (226, 96, 84), .26 if lum > 130 else .20), "R": mix(s, (214, 74, 60), .44),
            "m": ln, "v": lip * .92, "V": np.minimum(mix(lip, (255, 226, 214), .26), 255), "u": lip * .78, "t": (240, 236, 228), "M": (72, 26, 34), "T": (176, 82, 84), "b": eb, "B": mix(eb, s, .42), "n": bd * .74, "N": bd, "L": np.minimum(mix(bd, (255, 246, 230), .22), 255), "y": mix(s, bd, .30), "Y": mix(s, bd, .16),
            "f": mix(s, (150, 82, 44), .42 if lum > 150 else .5), "c": mix(s, (255, 236, 228), .50) if lum < 150 else mix(s, (196, 112, 110), .45), "x": (58, 52, 60), "X": (110, 104, 112), "a": mix(s, (226, 236, 246), .55), "O": (226, 184, 84), "o": (150, 108, 44), "P": (240, 236, 226), "q": (196, 190, 184), "e": (60, 74, 86)}


# ---------------------------------------------------------------- من الأمام: العين اليسرى في الصورة، أعمدتها 57..65، والأخرى معكوسها ----------------------------------------------------------------
X0 = 57
EYE = {  # صنف العين: صفوفها المفتوحة
    "mid": {38: "..sssss..", 39: "..kkkkk..", 40: ".kwiiiWk.", 41: ".kwIpIW..", 42: "..WIlIW..", 43: "...sSs..."},
    "big": {37: "..sssss..", 38: "..kkkkk..", 39: ".kkiiikk.", 40: ".kwiiiWW.", 41: ".kwIpIW..", 42: "..WllIW..", 43: "...KKK...", 44: "...sss..."},
    "wide": {37: ".sssssss.", 38: "..kkkkk..", 39: ".kwiiiWk.", 40: ".kwiiiWW.", 41: ".wwIpIWW.", 42: "..wIlIW..", 43: "..sKKKs.."},
    "round": {37: "...sss...", 38: "...kkk...", 39: "..kiiikk.", 40: ".kwiiiWk.", 41: ".kwIpIW..", 42: "..WIlIW..", 43: "...KKK...", 44: "...sss..."},
    "small": {39: "..sssss..", 40: "..kkkkk..", 41: "..wIpWk..", 42: "...IlW...", 43: "...sss..."},
    "almond": {38: ".s.ssss..", 39: ".kkkkkk..", 40: "kkwiiiWk.", 41: ".kwIpIWk.", 42: "..kIlIk..", 43: "...sSs..."},
    "warm": {38: "..sssss..", 39: "..kkkkkk.", 40: ".kwiiiWk.", 41: ".kwIpIW..", 42: "..KllIK..", 43: "..ssSss..", 44: "...sss..."},
    "smile": {38: "..sssss..", 39: "..kkkkk..", 40: ".kkiiikk.", 41: ".kwIpIWk.", 42: "..KKKKK..", 43: ".rrrrrr..", 44: "...ss...."},
    "deep": {37: ".sSSSSSs.", 38: ".SSSSSSSs", 39: "..kkkkkks", 40: ".kwiiiWk.", 41: ".SwIpIWS.", 42: "..SIlIS..", 43: "..sSSSs.."},
    "calm": {38: "..sssss..", 39: "..SSSSS..", 40: ".kkkkkkk.", 41: ".kwIpIWk.", 42: "..WIlIW..", 43: "...sss..."},
    "tired": {38: "..sssss..", 39: "..SSSSS..", 40: ".kkkkkkk.", 41: "..wIpIW..", 42: "..WIlIW..", 43: "..SSSSS..", 44: "...SSS..."},
    "sharp": {38: "..ssss...", 39: "kkkkk....", 40: ".kwiikkk.", 41: "..wIpIWk.", 42: "...IlIk..", 43: "...sss..."},
    "narrow": {39: "..sssss..", 40: ".kkkkkkk.", 41: "..wIpIWk.", 42: "..KKKKK..", 43: "...sss..."}}
HALF = {40: "..SSSSS..", 41: ".kkkkkkk.", 42: "..WIlIW..", 43: "...sss..."}
SHUT = {40: "..sssss..", 41: ".k.....k.", 42: "..kkkkk..", 43: "..sssss.."}
BROW = {  # كثافة الحاجب، ثم شكله: أعمدة 56..65
    0: {36: "...BBBB...", 37: "..B....B.."}, 1: {35: "...bbbbb..", 36: "..bB..BbB."}, 2: {34: "...bbbbb..", 35: "..bbbbbbb.", 36: ".bB...Bbb."},
    "0a": {35: "...BBB....", 36: "..B...BB.."}, "1a": {34: "...bbb....", 35: "..bBBbbb..", 36: ".B....BbB."}, "2a": {33: "...bbbb...", 34: "..bbbbbbb.", 35: ".bB..Bbbb."}}
NOSE = {  # أعمدة 62..72 كاملة، بلا انعكاس
    "small": {47: "....h......", 48: "....hhs....", 49: "...sSSs...."}, "mid": {45: "....h......", 46: "....h.s....", 47: "....hh.s...", 48: "...s.hhs...", 49: "...SdSdS..."},
    "sharp": {43: "....h.s....", 44: "....h.s....", 45: "....h.s....", 46: "....h..s...", 47: "....hh.s...", 48: "....hhhS...", 49: "....dSd...."}, "long": {42: "....h.s....", 43: "....h.s....", 44: "....h.s....", 45: "....h.s....", 46: "....h..s...", 47: "....hh.s...", 48: "...s.hhS...", 49: "...sdSdS..."},
    "broad": {45: "....h......", 46: "....hh.s...", 47: "..s.hhh.s..", 48: "..Shhhh.S..", 49: "..SddSddS.."}, "big": {43: "....h..s...", 44: "....h..s...", 45: "....hh.s...", 46: "...hhh..s..", 47: "..s.hhh.S..", 48: "..Shhhh.S..", 49: "..SddSddS.."},
    "bigRed": {43: "....h..s...", 44: "....h..s...", 45: "....hh.s...", 46: "...rhhr.s..", 47: "..srhhrrS..", 48: "..SrrrrRS..", 49: "..SddSddS.."}}
LIPS = {  # أعمدة 60..74 كاملة. الأسماء: ساكن، نصف مفتوح، مفتوح، مبتسم
    "mid": ({52: ".....vvuvv.....", 53: "...mmmmmmmmm...", 54: "....vVVVVVv....", 55: "......sss......"}, {52: ".....vvuvv.....", 53: "....mtttttm....", 54: ".....mMMMm.....", 55: ".....vVVVv.....", 56: "......sss......"}, {51: ".....vvuvv.....", 52: "....mtttttm....", 53: "....mMMMMMm....", 54: "....mMTTTMm....", 55: ".....vVVVv.....", 56: "......sss......"}, {51: "..m.........m..", 52: "..smvvvuvvvms..", 53: "....mmmmmmm....", 54: ".....vVVVv.....", 55: "......sss......"}),
    "thin": ({52: ".....sssss.....", 53: "...mmmmmmmmm...", 54: ".....vvvvv.....", 55: "......sss......"}, {52: ".....vvvvv.....", 53: "....mMMMMMm....", 54: ".....vvvvv.....", 55: "......sss......"}, {51: ".....vvvvv.....", 52: "....mtttttm....", 53: "....mMMMMMm....", 54: ".....mTTTm.....", 55: ".....vvvvv.....", 56: "......sss......"}, {51: "..m.........m..", 52: "...mm.....mm...", 53: ".....mmmmm.....", 54: "......vvv......", 55: "......sss......"}),
    "full": ({51: ".....vv.vv.....", 52: "....vvvuvvv....", 53: "...mmmmmmmmm...", 54: "....vVVVVVv....", 55: ".....vvvvv.....", 56: "......SSS......"}, {51: ".....vv.vv.....", 52: "....vvvuvvv....", 53: "....mtttttm....", 54: "....mMMMMMm....", 55: ".....VVVVV.....", 56: "......vvv......"}, {50: ".....vv.vv.....", 51: "....vvvuvvv....", 52: "....mtttttm....", 53: "....mMMMMMm....", 54: "....mMTTTMm....", 55: ".....VVVVV.....", 56: "......vvv......"}, {50: "..m.........m..", 51: "..sm.vv.vv.ms..", 52: "...mvvvuvvvm...", 53: "....mmmmmmm....", 54: "....vVVVVVv....", 55: ".....vvvvv.....", 56: "......SSS......"})}
SAME = {"grin": "thin", "dry": "thin", "red": "full"}
BEARD = {  # من الأمام: أعمدة 56..67 ثم معكوسها
    "mousThin": {51: ".......nnnn."}, "mousNeat": {50: "........nnnn", 51: "......nNNNNn"}, "mousThick": {50: "......nnnNNN", 51: ".....nNNNNNN", 52: ".....nNn...."}, "mousBig": {49: "........nn..", 50: "......nNNLNn", 51: "....nNNLNNNN", 52: "...nNNNNnnnn", 53: "...nnn......"},
    "stubble": {46: "Y...........", 47: "yY..........", 48: "yyY.........", 49: ".yyY........", 50: ".yyyY..YYYYY", 51: "..yyyYyyyyyy", 52: "..yyyyy.....", 53: "...yyyy.....", 54: "...yyyyy....", 55: "....yyyyyyyy", 56: "......yyyyyy", 57: "......yyyyyy"},
    "short": {44: "n...........", 45: "nN..........", 46: "nN..........", 47: "nNN.........", 48: ".nNN........", 49: ".nNNN....nnn", 50: "..nNNNnNNNNN", 51: "..nNNNNNNNNN", 52: "..nNLNN.....", 53: "...nNLN.....", 54: "...nNNLN....", 55: "....nNNNNnNN", 56: ".....nNNNNNN", 57: "......nNNNNN", 58: ".......nnnnn"},
    "thick": {42: "n...........", 43: "nN..........", 44: "nN..........", 45: "nNN.........", 46: "nNNN........", 47: "nNLNN.......", 48: ".nNLNN...nnn", 49: ".nNNLNNNNNNN", 50: ".nNNNLNNNLNN", 51: "..nNNNNNNNNN", 52: "..nNLNN.....", 53: "..nNNLN.....", 54: "..nNNNLN....", 55: "...nNNLNNnNN", 56: "...nNNNLNNNL", 57: "....nNNNLNNN", 58: ".....nNNNNLN", 59: "......nNNNNN", 60: "........nnnn"}}
BEARD["bushy"] = dict(BEARD["thick"]); BEARD["bushy"].update({57: "...nNNNLNNLN", 58: "...nNNLNNNNL", 59: "....nNNNLNNN", 60: "....nNNLNNNL", 61: ".....nNNNLNN", 62: "......nNNNNL", 63: ".......nNNNN", 64: ".........nnn"})
FX = {  # علامات: أعمدة 54..80 كاملة
    "wrinkle1": {29: "........sssssssssss........", 43: "..s.....................s..", 44: "...s...................s...", 50: "......s.............s......", 51: ".....s...............s....."},
    "wrinkle2": {28: ".........sssssssss.........", 31: "........sssssssssss........", 43: "..s.....................s..", 44: "...ss.................ss...", 49: ".......S...........S.......", 50: "......S.............S......", 51: ".....s...............s.....", 52: "....s.................s...."},
    "wrinkle3": {27: ".........sssssssss.........", 30: ".......sssssssssssss.......", 33: ".........sssssssss.........", 42: "..S.....................S..", 43: "...S...................S...", 44: "....SS...............SS....", 45: "......ss...........ss......", 49: ".......S...........S.......", 50: "......S.............S......", 51: "......S.............S......", 52: ".....s...............s.....", 53: "....s.................s...."},
    "freckles": {44: "...f..f.............f...f..", 45: ".....f..f..f....f..f..f....", 46: "...f...f.............f.f..."}, "frecklesL": {45: "....f..f...........f..f....", 46: ".....f...............f....."},
    "acne": {30: ".........r.................", 47: ".....R.............R.......", 49: "....................r......", 48: "......r...................."}, "circles": {43: ".....SSSS...........SSSS...", 44: "......SS.............SS...."}, "cheeks": {45: "....rrrr...........rrrr....", 46: "....rrrr...........rrrr...."},
    "scarR": {38: "...................c.......", 39: "...................c.......", 43: "...................c.......", 44: "...................cc......", 45: "....................c......", 46: "....................c......", 47: "....................cc.....", 48: ".....................c....."}, "scarBrow": {34: ".......c...................", 35: ".......c...................", 36: "........c.................."},
    "scarChin": {54: "...............c...........", 55: "...............cc..........", 56: "................c.........."}, "scarEye": {35: "......c....................", 36: "......c....................", 37: ".......c...................", 43: ".......c...................", 44: "........c..................", 45: "........c.................."},
    "moleL": {47: "...................d......."}, "tattoo": {}, "smirk": {}, "gap": {}, "liner": {42: "..kk.....................", 41: ""}, "lashes": {39: "..k.....................k..", 38: "..k.....................k.."},
    "earring": {47: "O.........................O", 48: "o.........................o"}, "pearls": {47: "P.........................P", 48: "q.........................q"}, "whistle": {}, "chain": {}}
GLASS = {  # النظارات: أعمدة 54..80 كاملة
    "glassThin": {38: "XXXXXXXXXXX.....XXXXXXXXXXX", 39: "..X......X.......X......X..", 40: "..Xa.....XXXXXXXXXa.....X..", 41: "..X......X.......X......X..", 42: "..X.....aX.......X.....aX..", 43: "...XXXXXX.........XXXXXX..."},
    "glassRound": {37: "....xxxxx.........xxxxx....", 38: "...x.....x.......x.....x...", 39: "..xa......x.....xa......x..", 40: "xxx.......xxxxxxx.......xxx", 41: "..x.......x.....x.......x..", 42: "..x......ax.....x......ax..", 43: "...x.....x.......x.....x...", 44: "....xxxxx.........xxxxx...."},
    "glassRect": {38: "xxxxxxxxxxx.....xxxxxxxxxxx", 39: "xxxa......xxxxxxxa......xxx", 40: "..x.......x.....x.......x..", 41: "..x.......x.....x.......x..", 42: "..x......ax.....x......ax..", 43: "..xxxxxxxxx.....xxxxxxxxx.."},
    "glassThick": {37: "...xxxxxxx.......xxxxxxx...", 38: "xxxxxxxxxxx.....xxxxxxxxxxx", 39: "xxxa......xxxxxxxa......xxx", 40: "..x.......xxxxxxx.......x..", 41: "..x.......x.....x.......x..", 42: "..x......ax.....x......ax..", 43: "..xx.....xx.....xx.....xx..", 44: "...xxxxxxx.......xxxxxxx..."}}
GLASS["glassChain"] = dict(GLASS["glassThin"]); GLASS["glassChain"].update({**{y: "%s.........................%s" % (("Oo"[y % 2],) * 2) for y in range(43, 54)}})
CHEEK = {43: "...................s", 44: "....r..............s", 45: "...rrr.............s"}

# ---------------------------------------------------------------- من الجانب (إلى اليسار): أعمدة 51..78 ----------------------------------------------------------------
WX = 51
EYE_W = {
    "mid": {38: "....sss.", 39: "..kkkkk.", 40: "..iiwWk.", 41: "..pIwW..", 42: "..lIW...", 43: "...ss..."}, "big": {37: "...sss..", 38: "..kkkkk.", 39: "..iikkkk", 40: "..iiwWk.", 41: "..pIwW..", 42: "..lIW...", 43: "..KKs..."}, "small": {39: "...sss..", 40: "..kkkkk.", 41: "..pIwk..", 42: "..lIs..."},
    "almond": {38: "...sss..", 39: "..kkkkkk", 40: "..iiwWkk", 41: "..pIwWk.", 42: "..lIk...", 43: "...ss..."}, "calm": {38: "...sss..", 39: "...SSS..", 40: "..kkkkkk", 41: "..pIwWk.", 42: "..lIW...", 43: "...ss..."}, "deep": {37: "..SSSSs.", 38: "..SSSSS.", 39: "..kkkkk.", 40: "..iiwWk.", 41: "..pIwS..", 42: "..lIS...", 43: "..SSs..."},
    "smile": {39: "..kkkkk.", 40: "..iikkkk", 41: "..pIwWk.", 42: "..KKKK..", 43: "..rrrr.."}, "narrow": {39: "...sss..", 40: "..kkkkkk", 41: "..pIwWk.", 42: "..KKKK.."}}
for a, b in dict(wide="big", round="big", warm="mid", tired="calm", sharp="almond").items(): EYE_W[a] = EYE_W[b]
HALF_W = {40: "...SSS..", 41: "..kkkkkk", 42: "..lIW...", 43: "...ss..."}
SHUT_W = {40: "...sss..", 41: "......k.", 42: "..kkkk..", 43: "...ss..."}
BROW_W = {0: {36: "..BBBBB.", 37: ".B......"}, 1: {35: "...bbbb.", 36: "..bB..Bb"}, 2: {34: "...bbbb.", 35: "..bbbbbb", 36: "..bB..Bb"}, "0a": {35: "...BBB..", 36: "..B...B."}, "1a": {34: "....bb..", 35: "...bBbb.", 36: "..bB...B"}, "2a": {33: "....bb..", 34: "...bbbb.", 35: "..bbBbbb"}}
NOSE_W = {"small": {47: "h.s.....", 48: ".sS....."}, "mid": {45: "..h.....", 46: ".h......", 47: "h..s....", 48: ".dSs...."}, "long": {43: "...h....", 44: "..h.....", 45: "..h.....", 46: ".h......", 47: "h..s....", 48: ".dSS...."}, "broad": {45: "..h.....", 46: ".hh.s...", 47: "h.h.S...", 48: ".ddSS..."}, "bigRed": {45: "..hr....", 46: ".rrrs...", 47: "rrrrS...", 48: ".ddSS..."}}
for a, b in dict(sharp="long", big="broad").items(): NOSE_W[a] = NOSE_W[b]
LIPS_W = {"mid": ({52: "..vv....", 53: "..mmmm..", 54: "..Vv....", 55: "..ss...."}, {52: "..vv....", 53: "..tmm...", 54: "..Mm....", 55: "..Vv...."}, {51: "..vv....", 52: "..ttm...", 53: "..MMm...", 54: "..TMm...", 55: "...Vv..."}, {51: "......m.", 52: "..vvmm..", 53: "..mmm...", 54: "..Vv....", 55: "..ss...."}),
          "thin": ({52: "..ss....", 53: "..mmmm..", 54: "..vv....", 55: "..ss...."}, {52: "..vv....", 53: "..MMm...", 54: "..vv....", 55: "..ss...."}, {51: "..vv....", 52: "..tMm...", 53: "..MMm...", 54: "..MTm...", 55: "...vv..."}, {51: "......m.", 52: "....mm..", 53: "..mmm...", 54: "..vv....", 55: "..ss...."}),
          "full": ({51: "..v.....", 52: "..vvv...", 53: "..mmmm..", 54: "..VVv...", 55: "..vv...."}, {51: "..v.....", 52: "..vvv...", 53: "..ttm...", 54: "..MMm...", 55: "..VVv..."}, {50: "..v.....", 51: "..vvv...", 52: "..ttm...", 53: "..MMm...", 54: "..TMm...", 55: "...VVv.."}, {51: "..v...m.", 52: "..vvvmm.", 53: "..mmmm..", 54: "..VVv...", 55: "..vv...."})}
BEARD_W = {  # أعمدة 51..73
    "mousThin": {51: "..nnnn"}, "mousNeat": {50: "..nnnn", 51: "..NNNNn"}, "mousThick": {50: "..nNNNn", 51: "..NNNNNn", 52: "....nNn"}, "mousBig": {49: "..nnn", 50: ".nNLNNn", 51: ".nNNLNNNn", 52: "...nnNNNNn", 53: "......nnn"},
    "stubble": {46: "..................yy", 47: ".................yyy", 48: "................yyyy", 49: "...............yyyyy", 50: "..YYYY........yyyyyY", 51: "..yyyyY......yyyyyyY", 52: ".......yYYYyyyyyyyY.", 53: "......yyyyyyyyyyyY..", 54: "....yyyyyyyyyyyyY...", 55: "...yyyyyyyyyyyY.....", 56: "...yyyyyyyyyY.......", 57: "....yyyyyy.........."},
    "short": {42: "..................nn", 43: "..................nN", 44: ".................nNN", 45: ".................nNN", 46: "................nNNN", 47: "...............nNNLN", 48: "..............nNNNNN", 49: "..nnn........nNNNLNN", 50: "..NNNNn....nNNNNNNNn", 51: "..NNNNNnnnNNNNLNNNNn", 52: ".....nNNNNNNLNNNNNn.", 53: ".....nNNNLNNNNNNNn..", 54: "....nNNNNNNNLNNNn...", 55: "...nNNNLNNNNNNnn....", 56: "...nNNNNNNNnnn......", 57: "...nNNNNnnn.........", 58: "....nnnn............"},
    "thick": {41: "..................nn", 42: "..................nN", 43: ".................nNN", 44: ".................nNN", 45: "................nNNN", 46: "...............nNNLN", 47: "..............nNNNNN", 48: ".............nNNNLNN", 49: "..nnnn.....nNNNNNNNN", 50: ".nNNNNNnnnNNNLNNNNNn", 51: ".nNNLNNNNNNNNNNLNNNn", 52: ".....nNNNNLNNNNNNNn.", 53: ".....nNNNNNNLNNNNNn.", 54: "...nNNNLNNNNNNNNNn..", 55: "..nNNNNNNLNNNLNNn...", 56: "..nNNLNNNNNNNNnn....", 57: "..nNNNNNLNNNnn......", 58: "...nNNNNNNnn........", 59: "....nNNNNn..........", 60: ".....nnnn..........."}}
BEARD_W["bushy"] = dict(BEARD_W["thick"]); BEARD_W["bushy"].update({58: "..nNNNNLNNNnn.......", 59: "..nNNLNNNNNn........", 60: "...nNNNNLNn.........", 61: "...nNNLNNNn.........", 62: "....nNNNNn..........", 63: ".....nNNn...........", 64: "......nn............"})
FX_W = {"wrinkle1": {43: ".........s", 44: "..........s", 50: "......s"}, "wrinkle2": {29: "...ssss", 43: ".........s", 44: "..........ss", 49: ".....S", 50: "......S", 51: ".......s"}, "wrinkle3": {28: "...ssss", 31: "..sssss", 42: ".........S", 43: "..........S", 44: "...........S", 49: ".....S", 50: "......S", 51: ".......s", 52: ".......s"}, "freckles": {44: ".....f..f", 45: ".......f..f", 46: "......f..f"}, "frecklesL": {45: "......f..f"}, "acne": {47: ".......R", 49: ".........r"}, "circles": {43: "...SSS"}, "cheeks": {45: "......rrrr", 46: "......rrrr"}, "lashes": {39: "........k"},
        "scarBrow": {34: "......c", 35: "......c", 36: ".......c"}, "scarEye": {35: ".....c", 36: ".....c", 37: ".....c", 43: "......c", 44: "......c", 45: ".......c"}, "earring": {48: "...................O", 49: "...................o"}, "pearls": {48: "...................P", 49: "...................q"}}
FX_E = {"scarR": {38: "....c", 39: "....c", 43: "....c", 44: "....cc", 45: ".....c", 46: ".....c", 47: ".....cc", 48: "......c"}, "moleL": {47: ".......d"}}  # جهة الشرق وحدها، مرسومة كأنها غرب
ONLY_W = {"scarBrow", "scarEye"}
GLASS_W = {"glassThin": {38: "..XXXXXX", 39: "..X....XXXXXXXXXXX", 40: "..Xa...X", 41: "..X....X", 42: "..XXXXXX"}, "glassRound": {37: "...xxxx", 38: "..x....x", 39: "..xa...xxxxxxxxxxx", 40: "..x....x", 41: "..x....x", 42: "..x....x", 43: "...xxxx"}, "glassThick": {37: "..xxxxxx", 38: "..xxxxxxx", 39: "..xa...xxxxxxxxxxx", 40: "..x....xxxxxxxxxxx", 41: "..x....x", 42: "..x....x", 43: "..xxxxxx"}, "glassRect": {38: "..xxxxxxx", 39: "..xa....xxxxxxxxxx", 40: "..x.....x", 41: "..x.....x", 42: "..xxxxxxx"}}
GLASS_W["glassChain"] = dict(GLASS_W["glassThin"]); GLASS_W["glassChain"].update({y: "." * (17 + (43 <= y <= 48)) + "Oo"[y % 2] for y in range(43, 53)})


class Face:
    def __init__(s, look, skin): s.t = tones(look, skin); s.a = np.zeros((H, W, 4), np.uint8)

    def rows(s, R, x0, mirror=False, first=None):
        for y, r in R.items():
            for i, c in enumerate(r):
                if c == ".": continue
                for x in ([x0 + i, 2 * CX - x0 - i] if mirror else [x0 + i]): s.a[y, x, :3] = np.clip(np.round(s.t[c]), 0, 255); s.a[y, x, 3] = 255
        return s


def brow_key(look): w = look["br"]["w"]; k = 0 if w < .8 else 1 if w < 1.6 else 2; return "%da" % k if look["br"].get("a") else k


def front(look, skin):
    """الطبقات من الأمام: base ثم العينان eye/half/shut، والفم m0..m3."""
    fx = look.get("fx", []); F = lambda: Face(look, skin); lo = 1 if look["br"].get("low") else 0; sh = lambda R, d: {y + d: r for y, r in R.items()}; o = {}; b = F()
    b.rows({y: ".." + r[2:] for y, r in CHEEK.items()}, 60 - 3 if False else 58); lp = SAME.get(look["lp"], look["lp"]); bk = (look.get("bd") or {}).get("k")
    if look.get("sx") == "f" or look["age"] < 20: b.rows({45: "..rrr..............rrr.", 46: "..rr................rr."}, 56) if look["age"] < 60 else None
    for f in fx:
        if f in FX and f not in ("lashes", "liner", "earring", "pearls"): b.rows(FX[f], 54)
    if bk: b.rows(BEARD[bk], 56, True)
    b.rows(sh(BROW[brow_key(look)], lo), 56, True)
    if look["br"].get("line"): b.rows({36: "..........S.S.............", 37: "..........S.S............."}, 56)
    b.rows(NOSE[look["no"]], 62)
    for f in ("scarBrow", "scarEye"):
        if f in fx: b.rows(FX[f], 54)
    for f in ("earring", "pearls"):
        if f in fx: b.rows(FX[f], 54)
    if "tattoo" in fx: b.rows({60: "ee...ee", 61: ".eeeee.", 62: "..eee..", 63: "...e..."}, 69)
    o["base"] = b.a; ek = look["ey"]["k"]; gl = next((f for f in fx if f in GLASS), None); young = 1 if look["age"] <= 14 and ek in ("mid", "almond") else 0
    fem = "lashes" in fx or "liner" in fx or look["ey"].get("liner") or (look.get("sx") == "f" and look["age"] < 60)
    for n, E in (("eye", EYE["round" if young and ek == "mid" else ek]), ("half", HALF), ("shut", SHUT)):
        e = F().rows(E, X0, True)
        if n == "eye":
            y = max(k for k, r in E.items() if "p" in r); xs = X0 + E[y].index("p"); [e.a.__setitem__((y - 1, x), (255, 255, 255, 255)) for x in (xs - 1, 2 * CX - xs - 1)]
        if fem and n != "shut": yy = min(k for k, r in E.items() if "kk" in r); e.rows({yy: "k", yy - 1 if n == "eye" else yy: "k"} if False else {yy: "k"}, X0, True)
        if fem and n == "shut": e.rows({42: "k", 43: ".k"}, X0, True)
        if gl: e.rows(GLASS[gl], 54)
        o[n] = e.a
    for i in range(4):
        e = F().rows(LIPS[lp][i], 60)
        if look["lp"] == "grin" and i == 0: e = F().rows(LIPS["thin"][3], 60)
        if i == 0 and look["lp"] != "grin": _corners(e, look, {"smile", "laugh", "bigSmile"} & set(fx))
        if "gap" in fx and i in (1, 2): y = 53 if i == 1 else 52; e.a[y, 67, :3] = (72, 26, 34)
        if "smirk" in fx and i == 0: e.rows({52: "...........dd"}, 60)
        if bk in ("mousThick", "mousBig", "bushy", "thick") and i: e.rows({y: r for y, r in BEARD[bk if bk.startswith("mous") else "mousThick"].items() if y <= 51}, 56, True)
        if bk in ("mousThick", "mousBig") and not i: e.rows({y: r for y, r in BEARD[bk].items()}, 56, True)
        o["m%d" % i] = e.a
    return o


def _corners(e, look, up):
    """طرفا الفم: يرتفعان عند البشوش، ويخفّان عند غيره."""
    y = 53; xs = [x for x in range(W) if e.a[y, x, 3] and tuple(e.a[y, x, :3]) == tuple(np.clip(np.round(e.t["m"]), 0, 255).astype(np.uint8))]
    if not xs: return
    for x in (xs[0], xs[-1]):
        if up: e.a[y - 1, x] = e.a[y, x]; e.a[y - 1, x, :3] = np.round(e.t["d"]); e.a[y, x] = 0
        else: e.a[y, x, :3] = np.round(e.t["d"])


def profile(look, skin, east=False):
    fx = look.get("fx", []); F = lambda: Face(look, skin); lo = 1 if look["br"].get("low") else 0; o = {}; b = F(); lp = SAME.get(look["lp"], look["lp"]); bk = (look.get("bd") or {}).get("k")
    if (look.get("sx") == "f" or look["age"] < 20) and look["age"] < 60: b.rows({45: "rrrr", 46: "rrrr"}, 57)
    for f in fx:
        if f in FX_W and f not in ("earring", "pearls", "lashes") and not (east and f in ONLY_W): b.rows(FX_W[f], WX)
        if east and f in FX_E: b.rows(FX_E[f], WX)
    if bk: b.rows(BEARD_W[bk], WX)
    b.rows({y + lo: r for y, r in BROW_W[brow_key(look)].items()}, WX); b.rows(NOSE_W[look["no"]], WX)
    for f in ("earring", "pearls"):
        if f in fx: b.rows(FX_W[f], WX)
    if not east and "scarBrow" in fx: b.rows(FX_W["scarBrow"], WX)
    o["base"] = b.a; gl = next((f for f in fx if f in GLASS_W), None); fem = "lashes" in fx or "liner" in fx or look["ey"].get("liner") or (look.get("sx") == "f" and look["age"] < 60)
    for n, E in (("eye", EYE_W[look["ey"]["k"]]), ("half", HALF_W), ("shut", SHUT_W)):
        e = F().rows(E, WX)
        if fem and n == "eye": yy = min(k for k, r in E.items() if "kk" in r); e.rows({yy: "........k"}, WX)
        if gl: e.rows(GLASS_W[gl], WX)
        o[n] = e.a
    for i in range(4):
        e = F().rows(LIPS_W[lp][3 if look["lp"] == "grin" and i == 0 else i], WX)
        if bk and bk != "stubble": e.rows({y: r for y, r in BEARD_W[bk if bk.startswith("mous") else "mousNeat"].items() if y <= 51 or not i}, WX)
        o["m%d" % i] = e.a
    return o


STEVEN = {"sx": "m", "age": 15, "hr": {"c": "black"}, "ey": {"c": "brown", "k": "almond"}, "br": {"w": 1, "a": 1}, "no": "small", "lp": "full", "fx": ["lashes"]}


def steven(skin):
    """وجه ستيفن من الأمام هو وجهه في المرآة نفسه (face.py)، ومعه الرمش والكلام. k للكحل."""
    import face
    o = front(STEVEN, skin); b = face.layer("nose"); q = face.layer("brows"); b[q[..., 3] > 0] = q[q[..., 3] > 0]; o["base"] = b; o["eye"] = face.layer("eyes"); o["m0"] = face.layer("lips"); o["k"] = face.layer("kohl"); return o


def jaw(fs):
    """زيادة عرض الفك بالبكسل في كل صف، بحسب شكل الوجه."""
    return {"round": {49: 1, 50: 1, 51: 1, 52: 2, 53: 2, 54: 1, 55: 1}, "square": {50: 1, 51: 1, 52: 2, 53: 2, 54: 3, 55: 2, 56: 1}}.get(fs, {})
