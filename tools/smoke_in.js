// أدوات tools/smoke.js داخل صفحة اللعبة (المتغير SMK). لا تُنزَّل على الجهاز
var SMK = {
  // توقف حلقة اللعبة، فيرسم الفحص الإطارات بنفسه. وترفع حصة الرسم (FB) فتُرسم القطع كلها من أول إطار
  hold: function () { SMK.raf = window.requestAnimationFrame; window.requestAnimationFrame = function () { return 0; }; FB.max = 1e9; },
  step: function (n, dt) { for (var i = 0; i < n; i++) { fbFrame(); frSafe(update, dt || 0.05); } frSafe(draw); },
  // عدد الألوان في الشاشة بعد الرسم مباشرة. الشاشة السوداء أو الفارغة لون واحد
  colors: function () {
    if (ctx.flush) ctx.flush(); var c = SMK.cv || (SMK.cv = document.createElement("canvas")); c.width = c.height = 64;
    var g = c.getContext("2d", { willReadFrequently: true }), s = {}, d, i; g.drawImage(cv, 0, 0, 64, 64); d = g.getImageData(0, 0, 64, 64).data;
    for (i = 0; i < d.length; i += 4) s[d[i] >> 2 << 12 | d[i + 1] >> 2 << 6 | d[i + 2] >> 2] = 1; return Object.keys(s).length;
  },
  put: function (x, y, f) { if (player.fuBed && typeof fuBedLeave == "function") fuBedLeave(player); player.seat = null; player.pose = ""; player.path = null; player.x = x; player.y = y; player.floor = f; cam.x = x; cam.y = y; },
  // مكان للوقوف في الغرفة لا يشغله أثاث
  free: function (b, f, j) { var C = leafCells(b, f, j).filter(function (c) { return spotOK({ x: c.x, y: c.y, floor: f }); }), F = C.filter(function (c) { return !fuBlockAt(c.x, c.y, f); }); if (F.length) C = F; return C[C.length >> 1]; },
  // كل قطعة تُفتح باللمس ولها حاوية: تُفتح نافذتها وتُغلق
  wins: function () {
    var bad = [], n = 0; FU.forEach(function (o) { if (!o.ct || !FUC[o.ct]) return; n++; var b = BID[o.b || "s4"]; if (b) SMK.put(b.x + o.x + o.w / 2, b.y + o.y + (o.d || 0) + 3, o.f || 0);
      try { fuOpen(o); if (!items.children.length) bad.push(o.n + " (" + o.id + "): نافذة فارغة"); } catch (e) { bad.push(o.n + " (" + o.id + "): " + e.message); } try { closeMenu(); } catch (e) { bad.push(o.n + " (" + o.id + ") عند الإغلاق: " + e.message); } });
    return [n, bad];
  },
  rooms: function () { var o = []; BD.forEach(function (b, i) { b.lv.forEach(function (L, f) { L.forEach(function (l, j) { o.push([i, f, j]); }); }); }); return o; },
  // يدخل غرفة ويرسمها. يعيد وصف المشكلة أو نصًا فارغًا
  room: function (q) {
    var b = BD[q[0]], f = q[1], l = b.lv[f][q[2]], nm = b.n + "، الدور " + f + "، " + (leafLabel(l) || l.k), C = leafCells(b, f, q[2]).filter(function (c) { return spotOK({ x: c.x, y: c.y, floor: f }); });
    if (!C.length) return nm + ": لا مكان للوقوف";
    var c = SMK.free(b, f, q[2]); SMK.put(c.x, c.y, f); frSafe(draw);
    if (onOpenRoof(b)) { if (viewB() !== b) return nm + ": لم يُعرض السطح"; } // السطح يُرسم مع الخارج، بلا صورة طابق
    else if (!inView(b) || shownFloor(b, mode()) !== f) return nm + ": لم يُعرض الداخل";
    else if (!b.img[f] || b.img[f].width < 2) return nm + ": لا صورة للطابق";
    var n = SMK.colors(); return n < 12 ? nm + ": الشاشة شبه فارغة (" + n + " لون)" : "";
  },
  // كل شخص بكل ألبسته في الجهات الثلاث، واقفًا وفي وضعين آخرين بالتناوب: يُرسم بلا خطأ، ووركه مستور دائمًا، ولا بكسل شارد ولا ثقب
  people: function (a, z) {
    var PS_ = [{ act: "walk", dist: 1.7 }, { act: "run", dist: 3.1 }, { act: "walk", dist: 4.3 }, { pose: "sit" }, { pose: "sitf" }, { act: "run", dist: 1.2 }, { pose: "sujud" }, { pose: "ruku" }, { pose: "toilet" }, { pz: "x_warm", ft: 0.7 }, { pose: "yoga", ft: 2.2 }, { pose: "crawl", ft: 3 }], bad = [], n = 0, r = 0, W = CHP.W, NB = [-1, 1, -W, W];
    if (!a) { var eq0 = PS.eq, SN = "ستيفن نجيم", pass = function (E, t) { PS.eq = E; delete WR_NOW[SN]; var kk = woNow(SN).L.map(function (g) { return g.k; }); if (kk.some(function (q) { return q != "tank" && q != "boxers"; })) bad.push("ستيفن، " + t + ": يظهر " + kk.join("+")); }; // ستيفن إن خلع كل شيء (قبل الدش): جسده الأساسي وحده
      try { pass({ hat: null, neck: null, top: [], bot: [], socks: null, shoes: null }, "بلا ملابس"); pass({ hat: null, neck: null, top: ["st_vest"], bot: ["st_u_w"], socks: null, shoes: null }, "قميص داخلي وسروال داخلي"); } finally { PS.eq = eq0; delete WR_NOW[SN]; } }
    Object.keys(CHI.who).slice(a, z).forEach(function (nm) {
      var L = NPC_LOOK[nm], w = NPC_WR[nm], o = L && L.o, B0 = { tank: 1, boxers: 1 }, sets = !L ? [0] : [o].concat(w ? [{ d: w.h }, { d: w.n }, { d: w.s }, Object.assign({}, o, { x: w.x })] : [], [{ it: [], bot: o && o.bot, bare: 1 }, { it: ["st_vest", "st_u_w"], bot: o && o.bot, bare: 1 }, { it: [], towel: "#e8d8bc", bare: 1 }]);
      sets.forEach(function (q, k) {   // من خلع كل شيء (الدش، الحمام) يظهر جسده الأساسي فقط: قميص داخلي وسروال، أو منشفة ملفوفة. لا سروال ولا لباس قديم يعود إليه
        if (q && q.bare) { var kk = woOf(q, L).map(function (g) { return g.k; }); if (q.towel ? kk.join() != "robe" : kk.some(function (z) { return !B0[z]; })) bad.push(nm + "، بلا ملابس: يظهر " + kk.join("+")); }
        if (q) L.o = q;
        ["S", "W", "N"].forEach(function (d) {
          [{}, PS_[r++ % PS_.length], PS_[r++ % PS_.length]].forEach(function (ps) {
            var e = Object.assign({ name: nm, dir: d, act: "idle" }, ps), t = nm + "، لباس " + k + "، " + d + " " + (ps.pose || ps.pz || ps.act || "واقف"), Q, P, D, J, sk = 0, st = 0, i, x, y, g, c, m;
            try { D = bdPose(e, chSide(e)).d || chSide(e); P = bdPose(e, chSide(e)); Q = bdBuild(bdSet(nm, D), P); } catch (er) { bad.push(t + ": " + er.message); return; }
            n++; J = bdJoints(nm, D);
            ["R", "L"].forEach(function (h) { var H = P.legs && P.legs[h] ? P.legs[h].H : { x: J[h + "leg"][0].x, y: J[h + "leg"][0].y + (P.oy || 0) }; for (y = -4; y < 7; y++) for (x = -4; x < 5; x++) { i = Math.round(H.y + y) * W + Math.round(H.x + x); if ((BD_I[i] == 1 || BD_I[i] == 4 || BD_I[i] == 5) && !(BD_L[i] & 127)) sk++; } });
            if (q && q.bare) { sk = 0; var hx = (J.Rleg[0].x + J.Lleg[0].x) / 2, hy = (J.Rleg[0].y + J.Lleg[0].y) / 2 + (P.oy || 0); for (y = -2; y < 5; y++) for (x = -3; x < 4; x++) { i = Math.round(hy + y) * W + Math.round(hx + x); if ((BD_I[i] == 1 || BD_I[i] == 4 || BD_I[i] == 5) && !(BD_L[i] & 127)) sk++; } if (sk > 2) bad.push(t + ": جسد بلا ستر (" + sk + ")"); }   // خلع كل شيء: الحوض يبقى مستورًا بالسروال القصير أو الرداء
            else if (sk > 6) bad.push(t + ": ورك مكشوف (" + sk + ")");
            c = Q.getContext("2d").getImageData(0, 0, Q.width, Q.height).data; g = Q.width;
            for (y = 1; y < Q.height - 1; y++) for (x = 1; x < g - 1; x++) { i = y * g + x; m = 0; [-1, 1, -g, g].forEach(function (v) { if (c[(i + v) * 4 + 3]) m++; }); if (!c[i * 4 + 3]) { if (m == 4) st++; } else if (!m && !c[(i - g - 1) * 4 + 3] && !c[(i - g + 1) * 4 + 3] && !c[(i + g - 1) * 4 + 3] && !c[(i + g + 1) * 4 + 3]) st++; }
            if (st > 2) bad.push(t + ": " + st + " بكسلات شاردة أو ثقوب"); Q.width = 0;
          });
        });
      }); if (L) L.o = o;
    }); return [n, bad];
  },
  // صور لم يُفكّ ترميزها: التحميل يتجاوزها بصمت. ما لا مصدر له صورة اختيارية بلا ملف (INTERIOR)، والمطلوبة الناقصة في MISSING
  broken: function () { var o = []; [["شجرة", TATL], ["أرضية", GIMG], ["موضوعة", PIMG], ["داخل", IIMG], ["أثاث", PXS_IM]].forEach(function (q) { Object.keys(q[1]).forEach(function (k) { var im = q[1][k]; if (im && im.tagName == "IMG" && im.getAttribute("src") && !im.naturalWidth) o.push("صورة لا تُقرأ: " + q[0] + " " + k); }); }); return o; },
  bad: function () { return SMK.broken().concat(Object.keys(DG.bad).map(function (k) { return k + " ×" + DG.bad[k].n; }), Object.keys(FRERR).map(function (k) { return "إطار: " + k + " ×" + FRERR[k]; }), MISSING.map(function (f) { return "ملف ناقص: " + f; })); }
};
