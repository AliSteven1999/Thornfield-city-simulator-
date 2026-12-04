// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: purple; icon-glyph: sf:wand.and.stars;
// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: purple; icon-glyph: sf:walking;
// ======================================================
// Thornfield Behavior — تصرفات الشخصيات والحوارات (بدون ذكاء اصطناعي)
// احفظ هذا الملف في Scriptable باسم:  ThornfieldBehavior
// (الملف الرئيسي يحمّله تلقائيًا إن وُجد، ولا يعدّل المدينة الأصلية: يُحقن في الصفحة وقت التشغيل)
// فيه الآن: عصا تحريك ستيفن + زر Run، زر الدرج، مسارات المشي بين الغرف والشوارع،
// جسد ستيفن (طاقة، جوع، نعاس، حمام، عطش، دم، جروح وألم) وانفنتوري اليدين والالتقاط، وأماكن جاهزة
// لـ BEH_HOOKS.onTick (جدول الحياة) و BEH_HOOKS.onDialogue (الحوارات) لنبنيهما لاحقًا.
// ======================================================

const PAGE_JS = `/* ===== Thornfield Behavior: تصرفات الشخصيات والحوارات ===== */
// ---------- المسارات ----------
function bhBfs(w, h, ok, sx, sy, gx, gy) {
  var s = sy * w + sx, g = gy * w + gx;
  if (s == g) return [[sx, sy]];
  var prev = new Int32Array(w * h).fill(-1), q = [s], head = 0, k;
  prev[s] = s;
  while (head < q.length) {
    var cur = q[head++]; if (cur == g) break;
    var cx = cur % w, cy = (cur - cx) / w;
    for (k = 0; k < 4; k++) {
      var nx = cx + DX[k], ny = cy + DY[k];
      if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
      var ni = ny * w + nx; if (prev[ni] >= 0) continue;
      if (ni != g && !ok(nx, ny)) continue;
      prev[ni] = cur; q.push(ni);
    }
  }
  if (prev[g] < 0) return null;
  var out = [], p = g;
  while (p != s) { out.push([p % w, Math.floor(p / w)]); p = prev[p]; }
  out.push([sx, sy]); out.reverse();
  return out;
}
function bhWx(b, x) { return (b.c + x) * CS + CS / 2; }
function bhWy(b, y) { return (b.r + y) * CS + CS / 2; }
function bhOutOK(c, r) { var i; if (!inB(c, r)) return false; i = ix(c, r); return baseWalk(c, r) && !bgrid[i] && !blockG[i]; }
function bhLoc(b, e) { return { x: Math.max(0, Math.min(b.w - 1, Math.floor((e.x - b.x) / CS))), y: Math.max(0, Math.min(b.h - 1, Math.floor((e.y - b.y) / CS))) }; }
function bhFindS(b, f, x, y) {
  var best = null, bd = 1e9, r, c, row;
  for (r = 0; r < b.h; r++) { row = b.maps[f][r]; for (c = 0; c < b.w; c++) if (row.charAt(c) == "S") { var d = Math.abs(c - x) + Math.abs(r - y); if (d < bd) { bd = d; best = { x: c, y: r }; } } }
  return best;
}
function bhInLeg(b, f, x0, y0, x1, y1, pts) {
  var p = bhBfs(b.w, b.h, function (x, y) { var ch = b.maps[f][y].charAt(x); return ch == "." || ch == "d" || ch == "D" || ch == "S"; }, x0, y0, x1, y1);
  if (!p) return false;
  for (var i = 1; i < p.length; i++) pts.push({ x: bhWx(b, p[i][0]), y: bhWy(b, p[i][1]), f: f });
  return true;
}
function bhWalkIn(b, f0, x0, y0, f1, x1, y1, pts) {
  if (f0 === f1) return bhInLeg(b, f0, x0, y0, x1, y1, pts);
  var s = bhFindS(b, f0, x0, y0); if (!s) return false;
  if (!bhInLeg(b, f0, x0, y0, s.x, s.y, pts)) return false;
  var s2 = bhFindS(b, f1, s.x, s.y); if (!s2) return false;
  pts.push({ x: bhWx(b, s2.x), y: bhWy(b, s2.y), f: f1 });
  return bhInLeg(b, f1, s2.x, s2.y, x1, y1, pts);
}
function bhOutLeg(fx, fy, gc, gr, pts) {
  var c0 = Math.floor(fx / CS), r0 = Math.floor(fy / CS);
  var p = bhBfs(GW, GH, function (c, r) { return bhOutOK(c, r) && !PBLK[ix(c, r)]; }, c0, r0, gc, gr);
  if (!p) return false;
  for (var i = 1; i < p.length; i++) pts.push({ x: p[i][0] * CS + CS / 2, y: p[i][1] * CS + CS / 2, f: 0 });
  return true;
}
function bhDoorFrom(b, c, r) {
  var best = b.main[0], bd = 1e9;
  b.main.forEach(function (m) { var d = Math.abs(b.c + m.x - c) + Math.abs(b.r + m.y - r); if (d < bd) { bd = d; best = m; } });
  return best;
}
function bhRoomCell(b, key) {
  key = String(key || ""); if (key.indexOf(":") >= 0) key = key.split(":").pop();
  var best = [], f, li, l, pick, cells, c;
  for (f = 0; f < b.fl; f++) for (li = 0; li < b.lv[f].length; li++) { l = b.lv[f][li]; if (key && (l.k == key || l.t == key)) best.push([f, li]); }
  if (!best.length) for (li = 0; li < b.lv[0].length; li++) if (PUBT[b.lv[0][li].t]) best.push([0, li]);
  if (!best.length) for (li = 0; li < b.lv[0].length; li++) best.push([0, li]);
  pick = best[Math.floor(Math.random() * best.length)];
  cells = leafCells(b, pick[0], pick[1]);
  if (!cells.length) { pick = [0, -1]; cells = b.cells[0]; }
  if (!cells.length) return null;
  c = cells[Math.floor(Math.random() * cells.length)];
  return { f: pick[0], x: Math.floor((c.x - b.x) / CS), y: Math.floor((c.y - b.y) / CS) };
}
function bhNearOpen(c0, r0) {
  var rad, dx, dy;
  for (rad = 0; rad <= 8; rad++) for (dy = -rad; dy <= rad; dy++) for (dx = -rad; dx <= rad; dx++) {
    if (Math.max(Math.abs(dx), Math.abs(dy)) != rad) continue;
    if (bhOutOK(c0 + dx, r0 + dy)) return { c: c0 + dx, r: r0 + dy };
  }
  return null;
}
function bhTarget(spec) {
  var id = String(spec.place || ""), b = BID[id], i, cell = null, nm = "";
  if (id == "@player") {
    var pp0 = player, pb = bAt(pp0.x, pp0.y);
    if (pb) { var plc = bhLoc(pb, pp0); return { b: pb, f: Math.min(pp0.floor, pb.fl - 1), x: plc.x, y: plc.y, name: "ستيفن" }; }
    var oc = bhNearOpen(Math.floor(pp0.x / CS), Math.floor(pp0.y / CS));
    return oc ? { b: null, c: oc.c, r: oc.r, name: "ستيفن" } : null;
  }
  if (b) { var rc = bhRoomCell(b, spec.room); if (!rc) return null; return { b: b, f: rc.f, x: rc.x, y: rc.y, name: b.n }; }
  if (id.indexOf("street:") == 0) {
    var sid = id.substring(7);
    for (i = 0; i < STREETS.length; i++) if (STREETS[i].id == sid) {
      var list = [], k; for (k = 0; k < N; k++) if (roadId[k] == i + 1 && bhOutOK(k % GW, Math.floor(k / GW))) list.push(k);
      if (list.length) { var q = list[Math.floor(Math.random() * list.length)]; cell = { c: q % GW, r: Math.floor(q / GW) }; nm = STREETS[i].n; }
    }
  } else if (id.indexOf("lm:") == 0) {
    var lid = id.substring(3);
    for (i = 0; i < LM.length; i++) if (LM[i].id == lid) { cell = bhNearOpen(Math.floor(LM[i].x / CS), Math.floor(LM[i].y / CS)); nm = LM[i].t; }
  }
  return cell ? { b: null, c: cell.c, r: cell.r, name: nm } : null;
}
function bhPlan(e, spec) {
  var t = bhTarget(spec); if (!t) return null;
  var pts = [], cb = bAt(e.x, e.y), cx = e.x, cy = e.y;
  if (cb) {
    if (e.floor >= cb.fl) e.floor = 0;
    var lc = bhLoc(cb, e);
    if (t.b === cb) { if (!bhWalkIn(cb, e.floor, lc.x, lc.y, t.f, t.x, t.y, pts)) return null; return { pts: pts, name: t.name }; }
    var m = bhDoorFrom(cb, cb.c + lc.x, cb.r + lc.y), fv = FV[cb.face];
    if (!bhWalkIn(cb, e.floor, lc.x, lc.y, 0, m.x, m.y, pts)) return null;
    cx = bhWx(cb, m.x + fv[0]); cy = bhWy(cb, m.y + fv[1]); pts.push({ x: cx, y: cy, f: 0 });
  }
  if (t.b) {
    var b = t.b, lm = bhDoorFrom(b, Math.floor(cx / CS), Math.floor(cy / CS)), fv2 = FV[b.face];
    if (!bhOutLeg(cx, cy, b.c + lm.x + fv2[0], b.r + lm.y + fv2[1], pts)) return null;
    pts.push({ x: bhWx(b, lm.x), y: bhWy(b, lm.y), f: 0 });
    if (!bhWalkIn(b, 0, lm.x, lm.y, t.f, t.x, t.y, pts)) return null;
  } else if (!bhOutLeg(cx, cy, t.c, t.r, pts)) return null;
  return { pts: pts, name: t.name };
}
function bhStartGo(e, go) {
  if (!go || !go.place) return false;
  var p = bhPlan(e, { place: String(go.place), room: String(go.room || "") });
  if (!p) return false;
  if (!p.pts.length) { e.path = null; return true; }
  e.path = p.pts; e.destName = p.name; return true;
}
function bhMove(dt) {
  ents.forEach(function (e) {
    if (e !== player) e.shiv = WX.ev && WX.ev.id == "blizzard" ? wxStormAt(e.x, e.y) * (bAt(e.x, e.y) ? 0 : 1) : 0; // السكان يرتجفون بالعاصفة الثلجية
    if (!e.path || e.chatting) return;
    var left = SPEED * dt * wxSlowAt(e.x, e.y);
    while (left > 0 && e.path && e.path.length) {
      var w = e.path[0], dx = w.x - e.x, dy = w.y - e.y, d = Math.hypot(dx, dy);
      var dw = doorAtW(w.x, w.y, w.f);
      if (dw && !dw.open) { // الباب بطريقه: يفتحه (والساكن معه مفتاح لو مقفول) ويسكّره وراه
        if (e === player) { if (dw.locked) { doorPush(dw, e); e.path = null; break; } doorSet(dw, true, e); }
        else { var wl = dw.locked; if (wl) { dw.locked = false; sndDoor("unlock", dw); } doorSet(dw, true, e); dw.npc = { e: e, lock: wl }; }
      }
      if (d <= left) { e.x = w.x; e.y = w.y; e.floor = w.f; left -= d; e.path.shift(); }
      else { e.x += dx / d * left; e.y += dy / d * left; left = 0; }
    }
    if (e.path && !e.path.length) { e.path = null; e.destName = ""; }
  });
}


// ---------- ربط الصفحة الأصلية ----------
var SPEED = 8;   // سرعة مشي السكان: وحدة عالم/ثانية (الخانة 10 وحدات = مترين → تقريبًا 1.6 م/ث)
var joyV = { x: 0, y: 0 };
var PUBT = { living: 1, shop: 1, cafe: 1, hall: 1, bar: 1, stationhall: 1, ward: 1, reception: 1, corridor: 1, kitchen: 1 };
var player = null;
var BEH_HOOKS = {
  // هنا لاحقًا: جدول حياة الشخصيات (متى تنام/تدرس/تعمل وأين) حسب اللوربوك
  onTick: function (dt) {},
  // هنا لاحقًا: نظام الحوارات
  onDialogue: function (e) { showInfo(e.name, ["الحوارات لم تُبنَ بعد."], e.x, e.y, 10); }
};
function bhSame(a, b) { var x = bAt(a.x, a.y), y = bAt(b.x, b.y); if (x !== y) return false; if (x && a.floor !== b.floor) return false; return true; }
function bhDist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }

var _pp = placePeople;
placePeople = function (saved) {
  _pp(saved); player = ents[0];
  ents.forEach(function (e, i) { e.key = PEOPLE[i][2]; e.player = (i == 0); e.path = null; e.doing = ""; });
};
var _up = update;
update = function (dt) {
  if (!frozen && (joyV.x || joyV.y)) bhJoyMove(dt);
  _up(dt);
  if (frozen) return;
  bhMove(dt);
  bhStairBtn();
  BEH_HOOKS.onTick(dt);
};
var _ht = hitTest;
hitTest = function (x, y) {
  var m = mode(), best = null, bd = Math.max(11, 22 / scale());
  ents.forEach(function (e) { if (!visible(e, m)) return; var d = Math.hypot(e.x - x, e.y - y); if (d < bd) { bd = d; best = e; } });
  if (best) return { t: best.name, l: [], x: best.x, y: best.y, r: 10, ent: best };
  return _ht(x, y);
};
doTap = function (sx, sy) {
  var w = toWorld(sx, sy), h = hitTest(w.x, w.y);
  if (h && h.ent && !h.ent.player) {
    if (bhSame(h.ent, player) && bhDist(h.ent, player) <= 60) { BEH_HOOKS.onDialogue(h.ent); return; }
    showInfo(h.ent.name, ["بعيد عنك. اقترب منه بالعصا حتى تتحدث معه."], h.x, h.y, h.r); return;
  }
  if (h) showInfo(h.t, h.l.filter(function (s) { return s; }), h.x, h.y, h.r);
  else { infoEl.style.display = "none"; sel = null; }
};
var _bm = buildMenu;
buildMenu = function (page) {
  if (page == "walk") {
    items.innerHTML = ""; setTitle("تحريك ستيفن إلى…");
    BD.forEach(function (b) { addItem(b.n, function () { log(bhStartGo(player, { place: b.id, room: "" }) ? "ستيفن يتجه إلى " + b.n : "لا يوجد طريق إلى " + b.n); closeMenu(); }); });
    STREETS.forEach(function (s) { addItem(s.n, function () { log(bhStartGo(player, { place: "street:" + s.id }) ? "ستيفن يتجه إلى " + s.n : "لا يوجد طريق"); closeMenu(); }); });
    addItem("رجوع", function () { buildMenu(); }, false, "cancel");
    return;
  }
  _bm(page);
  if (!page) {
    var wb = document.createElement("button"); wb.className = "it"; wb.textContent = "تحريك ستيفن إلى…"; wb.onclick = function () { buildMenu("walk"); };
    items.insertBefore(wb, items.lastChild);
  }
};
// ---------- حركة ستيفن الحرة (عصا التحكم) ----------
function bhStepTo(e, x, y) {
  var b = bAt(x, y), c, r, row, f;
  if (b) {
    var cur = bAt(e.x, e.y); f = (cur === b) ? e.floor : 0; if (f >= b.fl) f = 0;
    c = Math.floor((x - b.x) / CS); r = Math.floor((y - b.y) / CS);
    row = b.maps[f][r]; if (!row) return -1;
    var ch = row.charAt(c);
    if (ch == "d" || ch == "D") { var dd = doorAt(b, f, c, r); if (dd && !dd.open) { if (e === player) plBump = dd; return -1; } } // باب مسكّر
    return (ch == "." || ch == "d" || ch == "D" || ch == "S") ? f : -1;
  }
  if (propBlock(x, y)) return -1; // أثاث الساحات له hitbox
  return bhOutOK(Math.floor(x / CS), Math.floor(y / CS)) ? 0 : -1;
}
function bhJoyMove(dt) {
  if (player.pose) plStand();
  if (Math.abs(joyV.x) > Math.abs(joyV.y) * 0.8) player.dir = joyV.x > 0 ? "E" : "W"; else player.dir = joyV.y > 0 ? "S" : "N";
  var p = player, sp = plSpeed() * dt, nx = p.x + joyV.x * sp, ny = p.y + joyV.y * sp, f;
  p.path = null; plBump = null;
  f = bhStepTo(p, nx, p.y); if (f >= 0) { p.x = nx; p.floor = f; }
  f = bhStepTo(p, p.x, ny); if (f >= 0) { p.y = ny; p.floor = f; }
  if (plBump) doorPush(plBump, p); // دفع الباب المسكّر: ينفتح، ولو مقفول يرج بس
  cam.x = p.x; cam.y = p.y; clampCam();
}
var stb = document.getElementById("stbtn");
stb.innerHTML = PXI("stairs", 3);
function bhStairBtn() {
  var b = bAt(player.x, player.y), on = false;
  if (b && b.fl > 1) {
    var c = Math.floor((player.x - b.x) / CS), r = Math.floor((player.y - b.y) / CS), row = b.maps[Math.min(player.floor, b.fl - 1)][r];
    on = !!row && row.charAt(c) == "S";
  }
  stb.style.display = on ? "block" : "none";
}
stb.onclick = function () {
  var b = bAt(player.x, player.y); if (!b) return;
  var nf = (player.floor + 1) % b.fl, s2 = bhFindS(b, nf, Math.floor((player.x - b.x) / CS), Math.floor((player.y - b.y) / CS));
  if (!s2) return;
  player.floor = nf; player.x = bhWx(b, s2.x); player.y = bhWy(b, s2.y);
};
var joy = document.getElementById("joy"), knob = document.getElementById("knob"), joyId = null;
function joySet(t) {
  var r = joy.getBoundingClientRect(), dx = t.clientX - (r.left + r.width / 2), dy = t.clientY - (r.top + r.height / 2), d = Math.hypot(dx, dy), R = 40;
  if (d > R) { dx = dx / d * R; dy = dy / d * R; }
  knob.style.left = (32 + dx) + "px"; knob.style.top = (32 + dy) + "px";
  if (frozen && Math.hypot(dx, dy) > 8) { frozen = false; setBtn(); log("استمر العالم من " + fmtTime()); }
  joyV = (Math.hypot(dx, dy) / R < 0.2) ? { x: 0, y: 0 } : { x: dx / R, y: dy / R };
}
function joyEnd() { joyId = null; joyV = { x: 0, y: 0 }; knob.style.left = "32px"; knob.style.top = "32px"; }
joy.addEventListener("touchstart", function (ev) { ev.preventDefault(); ev.stopPropagation(); var t = ev.changedTouches[0]; joyId = t.identifier; joySet(t); }, { passive: false });
joy.addEventListener("touchmove", function (ev) { ev.preventDefault(); var i; for (i = 0; i < ev.changedTouches.length; i++) if (ev.changedTouches[i].identifier === joyId) joySet(ev.changedTouches[i]); }, { passive: false });
joy.addEventListener("touchend", function (ev) { ev.preventDefault(); joyEnd(); }, { passive: false });
joy.addEventListener("touchcancel", joyEnd, { passive: false });

// ======================================================================
// جسد ستيفن: الاحتياجات، الجروح والألم، الركض واللهاث، وانفنتوري اليدين
// كل الأشرطة من 0 إلى 100، و100 = الحالة الطبيعية (شبعان، مرتاح، ما يحتاج حمام...)
// الوقت: كل ثانية حقيقية = دقيقة في اللعبة، والاحتياجات تتغير بوقت اللعبة.
// ======================================================================
var PS = {
  energy: 100, hunger: 100, sleep: 100, bladder: 100, thirst: 100, blood: 100,
  pain: 0,            // ألم عام (0 = لا ألم) — يُضاف له ألم الجروح
  injuries: [],       // جروح: { part: "الساق اليسرى", type: "جرح", sev: 0-100, bleed: 0-1 } — فاضية حاليًا
  hands: { R: null, L: null },   // { key: "small_rock", id: "small_rock_1" }
  run: false, pant: 0, hr: 72, br: 14, moving: false, blinkT: 0, blinkA: 0, sleepFx: 0,
  bt: 37,             // حرارة الجسم (سيلزي)
  wear: "",           // "winter" = لابس ملابس شتوية
  cold: 0, heat: 0    // 0..1 تأثير البرد (رجفة، تنفس أسرع، تجمد حواف الشاشة) والحر (عرق، عطش)
};
var PBARS = [
  ["energy", "energy", "الطاقة"], ["hunger", "hunger", "الجوع"], ["sleep", "sleep", "النعاس"],
  ["bladder", "bladder", "الحمام"], ["thirst", "thirst", "العطش"], ["blood", "blood", "الدم"]
];
// سرعة النقص لكل دقيقة لعبة (100 ÷ عدد الدقائق حتى يفرغ الشريط)
var PRATE = { hunger: 100 / (16 * 60), thirst: 100 / (10 * 60), sleep: 100 / (18 * 60), bladder: 100 / (6 * 60) };
var PWALK = 13, PRUN = 30;   // مشي ≈ 2.6 م/ث، ركض ≈ 6 م/ث (الخانة 10 وحدات = مترين)
function pClamp(v) { return Math.max(0, Math.min(100, v)); }

// ---------- الجروح والألم (جاهزة للمستقبل) ----------
function plPain() {
  var p = PS.pain;
  PS.injuries.forEach(function (j) { p += j.sev * 0.6; });
  return Math.min(100, p);
}
function plLegHurt() {
  var h = 0;
  PS.injuries.forEach(function (j) { if (/ساق|قدم|ركبة|فخذ/.test(j.part)) h += j.sev; });
  return Math.min(100, h);
}
// للاستعمال لاحقًا: plAddInjury("الساق اليسرى", "جرح", 40, 0.2)
function plAddInjury(part, type, sev, bleed) { PS.injuries.push({ part: part, type: type || "جرح", sev: sev || 20, bleed: bleed || 0 }); plHudT = 0; }

// ---------- الطاقة القصوى والسرعة ----------
function plEnergyCap() {
  var c = 100;
  if (PS.sleep < 40) c -= (40 - PS.sleep) * 1.0;
  if (PS.hunger < 25) c -= (25 - PS.hunger) * 1.2;
  if (PS.thirst < 25) c -= (25 - PS.thirst) * 1.2;
  if (PS.blood < 90) c -= (90 - PS.blood) * 0.8;
  c -= plPain() * 0.3;
  return Math.max(10, c);
}
// البدء بالركض يحتاج طاقة فوق 12، والاستمرار فيه إلى أن تخلص الطاقة
function plCanRun(start) { return PS.energy > (start ? 12 : 0.5) && plLegHurt() < 60 && PS.blood > 40; }
function plSpeed() {
  var mag = Math.min(1, Math.hypot(joyV.x, joyV.y));
  var running = PS.run && plCanRun(false) && mag > 0.5;
  var v = running ? PRUN * (0.75 + 0.25 * PS.energy / 100) : PWALK;
  var m = 1 - plPain() / 100 * 0.5;
  m *= 1 - plLegHurt() / 100 * 0.6;
  if (PS.blood < 70) m *= 0.5 + 0.5 * PS.blood / 70;
  if (PS.energy < 15) m *= 0.75;
  if (PS.sleep < 15) m *= 0.85;
  if (PS.bladder < 10) m *= 0.85;
  if (PS.pant > 0.85 && !running) m *= 0.85;
  m *= wxSlowAt(player.x, player.y) * (1 - 0.15 * PS.cold); // العواصف والبرد يبطّئون
  PS.isRunning = running;
  return v * Math.max(0.25, m) * Math.max(0.35, mag);
}

// ---------- رسائل الحالة (مرة وحدة عند عبور الحد) ----------
var PWARN = [
  ["hunger", 30, "ستيفن بدأ يجوع."], ["hunger", 10, "بطن ستيفن يقرقر... يحتاج ياكل ضروري."],
  ["thirst", 30, "ستيفن عطشان."], ["thirst", 10, "حلق ستيفن ناشف، يحتاج يشرب الحين."],
  ["sleep", 30, "ستيفن نعسان، عيونه ثقيلة."], ["sleep", 12, "ستيفن بالكاد يفتح عيونه..."],
  ["bladder", 30, "ستيفن يحتاج الحمام."], ["bladder", 10, "ستيفن محتاج الحمام ضروري!"],
  ["energy", 20, "ستيفن تعبان."]
];
var PWSEEN = {};
function plWarn() {
  PWARN.forEach(function (w, i) {
    var v = PS[w[0]];
    if (v < w[1] && !PWSEEN[i]) { PWSEEN[i] = 1; log(w[2]); }
    else if (v > w[1] + 8) PWSEEN[i] = 0;
  });
}

// ---------- تحديث الجسد كل إطار ----------
var plHudT = 0, plLastB = null, plActT = 0, plLastStep = 0;
function plTick(dt, moved) {
  var min = dt;   // دقيقة لعبة لكل ثانية
  var running = PS.isRunning && moved;
  PS.moving = moved;
  var exert = running ? 2.5 : (moved ? 1.15 : 1);
  PS.hunger = pClamp(PS.hunger - PRATE.hunger * min * exert);
  PS.thirst = pClamp(PS.thirst - PRATE.thirst * min * (running ? 3 : exert));
  PS.sleep = pClamp(PS.sleep - PRATE.sleep * min * (running ? 1.5 : 1));
  PS.bladder = pClamp(PS.bladder - PRATE.bladder * min);
  // الطاقة: الركض يستهلكها، الوقوف يرجّعها، والمشي يرجّعها ببطء
  var rec = (PS.hunger < 15 || PS.thirst < 15) ? 0.4 : 1, pz = POSES[player.pose || ""] || POSES[""];
  if (PS.pant > 0.6) rec *= 0.6;
  if (running) { PS.energy -= 2.6 * dt; PS.sleep = pClamp(PS.sleep + 0.22 * dt); } // الركض يتعب بس يطيّر النعاس شوي
  else if (moved) PS.energy += 0.35 * rec * dt;
  else PS.energy += pz.en * (pz.en > 0 ? rec : 1) * dt;
  // تأثير الوضعية: الجلوس والتمدد يريّحون (والتمدد يجيب النعاس)، الرقص يتعب ويعطّش بس يصحّي
  if (!moved && player.pose) {
    PS.sleep = pClamp(PS.sleep - PRATE.sleep * min * (pz.sl - 1) + (pz.wake || 0) * dt);
    if (pz.th) PS.thirst = pClamp(PS.thirst - PRATE.thirst * min * pz.th);
  }
  PS.energy = Math.max(0, Math.min(plEnergyCap(), PS.energy));
  if (PS.run && PS.energy <= 1) { PS.run = false; plRunBtn(); log("ستيفن انهد حيله! وقف ركض وصار يلهث بقوة."); PS.pant = 1; }
  // اللهاث: يزيد مع الركض (أكثر لما الطاقة قليلة) وينزل ببطء بعد ما يوقف
  var pt = running ? Math.min(1, 0.35 + (100 - PS.energy) / 90) : (PS.energy < 10 && moved ? 0.5 : (player.pose == "dance" ? Math.min(0.75, 0.2 + (100 - PS.energy) / 120) : 0));
  if (pt > PS.pant) PS.pant = Math.min(pt, PS.pant + 0.22 * dt);
  else PS.pant = Math.max(pt, PS.pant - (moved ? 0.06 : 0.12 * (player.pose ? pz.calm : 1)) * dt);
  if (PS.pant > 0.55 && !PS.pantSaid) { PS.pantSaid = 1; log("ستيفن يلهث..."); }
  if (PS.pant < 0.2) PS.pantSaid = 0;
  // النزيف من الجروح (لو فيه)
  PS.injuries.forEach(function (j) { if (j.bleed) PS.blood = pClamp(PS.blood - j.bleed * dt * 0.1); });
  // ---- حرارة الجسم: تتبع حرارة المكان (داخل البيت أو برا) والملابس والطقس ----
  var bIn = bAt(player.x, player.y), Ta = tempAt(player.x, player.y), warm = PS.wear == "winter";
  var felt = Ta + (warm ? 13 : 0) - (bIn ? 0 : 4 * wxIs("gale") + 2 * wxIs("breeze") + 3 * wxIs("thunder"));
  var bz = bIn ? 0 : (WX.ev && WX.ev.id == "blizzard" ? wxStormAt(player.x, player.y) : 0);
  var btT = 37 + (felt < 16 ? (felt - 16) * 0.07 : 0) + (felt > 29 ? (felt - 29) * 0.07 : 0) + (running ? 0.5 : (moved ? 0.12 : 0)) - bz * 1.2;
  btT = Math.max(34.5, Math.min(39.5, btT));
  PS.bt += (btT - PS.bt) * Math.min(1, dt * 0.02);
  // البرد: العاصفة الثلجية، أو طالع برا بالشتاء بدون ملابس شتوية، أو حرارة جسمه نازلة
  var coldT = Math.max(bz * (warm ? 0.75 : 1), (!bIn && season == 3 && !warm) ? Math.min(1, 0.45 + (4 - Ta) / 14) : 0, (36.5 - PS.bt) / 1.2);
  coldT = Math.max(0, Math.min(1, coldT));
  PS.cold += (coldT - PS.cold) * Math.min(1, dt * (coldT > PS.cold ? 0.25 : 0.12));
  var heatT = Math.max(0, Math.min(1, (PS.bt - 37.3) / 1.2 + (warm && Ta > 18 ? 0.35 : 0)));
  PS.heat += (heatT - PS.heat) * Math.min(1, dt * 0.15);
  if (PS.heat > 0.05) PS.thirst = pClamp(PS.thirst - PRATE.thirst * min * PS.heat * 1.5);
  if (PS.cold > 0.05) PS.energy = Math.max(0, PS.energy - PS.cold * 0.15 * dt);
  player.shiv = PS.cold;
  // البرَد يوجع لو ستيفن برا
  var hlI = bIn ? 0 : wxIs("hail");
  if (hlI > 0.3 && !frozen) {
    PS.energy = Math.max(0, PS.energy - hlI * 0.25 * dt);
    if (!PS.hailSaid) { PS.hailSaid = 1; log("حبات البرَد تضرب ستيفن! أحسن يدخل مكان مغطى."); }
  } else if (!wxIs("hail")) PS.hailSaid = 0;
  if (PS.cold > 0.5 && !PS.coldSaid) { PS.coldSaid = 1; log(warm ? "ستيفن يرتجف من البرد..." : "ستيفن يرتجف من البرد... يحتاج ملابس شتوية."); }
  if (PS.cold < 0.2) PS.coldSaid = 0;
  if (PS.heat > 0.5 && !PS.heatSaid) { PS.heatSaid = 1; log("ستيفن يتصبب عرق من الحر."); }
  if (PS.heat < 0.2) PS.heatSaid = 0;
  // نبض القلب والتنفس
  var hrT = PS.cold * 10 + PS.heat * 12 + 72 + (pz.hr || 0) + (moved ? 22 : 0) + (running ? 60 : 0) + PS.pant * 25 + plPain() * 0.35 + (100 - PS.blood) * 0.9 + (PS.energy < 15 ? 8 : 0);
  var brT = 14 + PS.cold * 8 + PS.heat * 5 + (pz.br || 0) + (moved ? 4 : 0) + (running ? 14 : 0) + PS.pant * 16 + plPain() * 0.08 + (100 - PS.blood) * 0.15;
  PS.hr += (hrT - PS.hr) * Math.min(1, dt * (hrT > PS.hr ? 0.8 : 0.25));
  PS.br += (brT - PS.br) * Math.min(1, dt * 0.6);
  // رمش النعاس: لما النعاس شديد عيونه تتسكّر لحظات
  if (PS.sleep < 20) {
    PS.blinkT -= dt;
    if (PS.blinkT <= 0) { PS.blinkT = 4 + Math.random() * (4 + PS.sleep * 0.4); PS.blinkA = 1; }
  }
  plWarn();
  plRespawn(min);
}

// ---------- أغراض الأرض: الالتقاط والإسقاط وإعادة النبات ----------
var PK = (OUTD && OUTD.pickups) || {}, PKDEF = {}, PKBY = {}, PKWANT = {}, PKTIME = {}, PKDROP = {};
(OUTD && OUTD.items || []).forEach(function (it) {
  if (!it.item || !PK[it.item]) return;
  PKDEF[it.id] = it;
  (PKBY[it.item] = PKBY[it.item] || []).push(it);
  PKWANT[it.item] = (PKWANT[it.item] || 0) + (it.count || 1);
  PKDROP[it.id] = { id: it.id, item: it.item, size: it.size, img: { other: it.img.other, winter: it.img.other } };
});
function plItemImg(id) { var d = PKDEF[id]; return d && IIMG[d.img.other] && imgOK(IIMG[d.img.other]) ? IIMG[d.img.other] : null; }
// صور الأغراض فيها هوامش شفافة كبيرة (الفطر البني مثلًا 16 بكسل داخل صورة 64)، فنقصّها على الجزء المرئي.
// لهذا size في pickups = عرض الجزء المرئي من الغرض.
var PCROP = [];
function plCrop(im) {
  for (var i = 0; i < PCROP.length; i++) if (PCROP[i].im === im) return PCROP[i];
  var W = im.naturalWidth, H = im.naturalHeight, c = mk(W, H), g = c.getContext("2d"), x0 = W, y0 = H, x1 = -1, y1 = -1, d, x, y;
  g.drawImage(im, 0, 0);
  try { d = g.getImageData(0, 0, W, H).data; } catch (e) { d = null; }
  if (d) for (y = 0; y < H; y++) for (x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 10) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) { x0 = 0; y0 = 0; x1 = W - 1; y1 = H - 1; }
  var r = { im: im, x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
  var cc = mk(r.w, r.h); cc.getContext("2d").drawImage(im, r.x, r.y, r.w, r.h, 0, 0, r.w, r.h);
  try { r.url = cc.toDataURL(); } catch (e2) { r.url = im.src; }
  PCROP.push(r); return r;
}
function plObjRect(o, im) { var q = plCrop(im), w = o.it.size, h = w * q.h / q.w; return { x: o.x - w / 2, y: o.y - h, w: w, h: h, q: q }; }
function plItemName(h) { return h ? (PK[h.key] ? PK[h.key].name : h.key) : "فاضية"; }
function plWinterHidden(key) { return season == 3 && PK[key] && PK[key].winter === false; }
// هل الغرض ظاهر الحين (الفطر يختفي بالشتاء، والمرمي داخل البيت يُرى بدوره فقط)
function plObjShown(o) {
  if (!o.b) return true;
  return inView(o.b) && o.f === shownFloor(o.b, 1);
}
var _drawObj = drawObj;
drawObj = function (o) {
  if (o.b && !plObjShown(o)) return;
  if (!o.it.item) { _drawObj(o); return; }
  var im = seasonImg(o.it.img); if (!im) return;
  var r = plObjRect(o, im);
  ctx.drawImage(im, r.q.x, r.q.y, r.q.w, r.q.h, r.x, r.y, r.w, r.h);
};
function plNearItem() {
  var best = null, bd = 9, pb = bAt(player.x, player.y);
  OBJS.forEach(function (o) {
    if (!o.it.item) return;
    if (!seasonImg(o.it.img)) return;
    if ((o.b || null) !== pb || (o.b && o.f !== player.floor)) return;
    var d = Math.hypot(o.x - player.x, o.y - 2 - player.y);
    if (d < bd) { bd = d; best = o; }
  });
  return best;
}
function plFreeHand() { return !PS.hands.R ? "R" : (!PS.hands.L ? "L" : null); }
function plPick(o) {
  var h = plFreeHand();
  if (!h) { log("يدين ستيفن ممتلئة. أسقط شيء من الانفنتوري أولًا."); return; }
  var i = OBJS.indexOf(o); if (i < 0) return;
  OBJS.splice(i, 1);
  PS.hands[h] = { key: o.it.item, id: o.it.id };
  log("ستيفن التقط " + plItemName(PS.hands[h]) + " بيده " + (h == "R" ? "اليمنى" : "اليسرى") + ".");
  plHudT = 0; plActT = 0;
}
function plDrop(h) {
  var it = PS.hands[h]; if (!it) return;
  var b = bAt(player.x, player.y), d = PKDROP[it.id] || PKDROP[(PKBY[it.key] || [{}])[0].id];
  PS.hands[h] = null;
  if (d) OBJS.push({ it: d, x: player.x + (h == "R" ? 3 : -3), y: player.y + 5, b: b || null, f: b ? player.floor : 0, drop: 1 });
  log("ستيفن أسقط " + plItemName(it) + ".");
  plHudT = 0; plActT = 0;
}
function plCount(key) { var n = 0; OBJS.forEach(function (o) { if (o.it.item == key && !o.drop) n++; }); return n; }
// مكان عشوائي بعيد عن البيوت والشوارع والممرات والأشجار والملعب (نفس قواعد التوزيع الأصلي)
function plFreeSpot(rad) {
  for (var t = 0; t < 500; t++) {
    var c = 3 + Math.floor(Math.random() * (GW - 6)), r = 9 + Math.floor(Math.random() * 210), bad = false, dc, dr;
    if (!baseWalk(c, r) || (c >= 2 && c <= 8) || c > 195) continue;
    if (c * CS > FIELD.x - 20 && c * CS < FIELD.x + FIELD.w + 20 && r * CS > FIELD.y - 20 && r * CS < FIELD.y + FIELD.h + 20) continue;
    for (dr = -rad; dr <= rad && !bad; dr++) for (dc = -rad; dc <= rad && !bad; dc++) {
      if (!inB(c + dc, r + dr)) { bad = true; break; }
      var j = ix(c + dc, r + dr);
      if (bgrid[j] || roadId[j] || pathG[j] || blockG[j]) bad = true;
    }
    if (bad) continue;
    var x = c * CS + 5 + (Math.random() - 0.5) * 4, y = r * CS + 8 + (Math.random() - 0.5) * 4;
    if (player && Math.hypot(x - player.x, y - player.y) < 90) continue;
    for (var k = 0; k < OBJS.length && !bad; k++) if (Math.abs(OBJS[k].x - x) < 14 && Math.abs(OBJS[k].y - y) < 14) bad = true;
    if (!bad) return { x: x, y: y };
  }
  return null;
}
function plSpawn(key) {
  var defs = PKBY[key]; if (!defs) return false;
  var it = defs[Math.floor(Math.random() * defs.length)], p = null, t;
  if (it.zone == "field") { for (t = 0; t < 60 && !p; t++) { p = fieldSpot(Math.random); if (p && player && Math.hypot(p.x - player.x, p.y - player.y) < 40) p = null; } }
  else p = plFreeSpot(it.size >= 20 ? 3 : (it.size >= 12 ? 2 : 1));
  if (!p) return false;
  OBJS.push({ it: it, x: p.x, y: p.y });
  return true;
}
function plRespawn(min) {
  Object.keys(PKWANT).forEach(function (key) {
    PKTIME[key] = (PKTIME[key] || 0) + min;
    if (PKTIME[key] < (PK[key].respawn || 60)) return;
    PKTIME[key] = 0;
    if (plWinterHidden(key)) return;
    if (plCount(key) < PKWANT[key]) plSpawn(key);
  });
}

// ---------- أفعال حسب المكان (حمام، مطبخ، غرفة ستيفن) ----------
function plLeaf() {
  var b = bAt(player.x, player.y); if (!b) return null;
  var f = Math.min(player.floor, b.fl - 1), c = Math.floor((player.x - b.x) / CS), r = Math.floor((player.y - b.y) / CS);
  var li = b.ri[f][r * b.w + c];
  return li >= 0 ? b.lv[f][li] : null;
}
function plAdvance(mins) {
  clockMin += mins;
  while (clockMin >= 1440) { clockMin -= 1440; dayN = (dayN + 1) % YEAR_DAYS; syncSeason(true); }
  updateClock(); hud();
}
// ---------- الأبواب: الفتح والتسكير والقفل والطرق ----------
var plBump = null;
// أقرب باب لستيفن يقدر يوصله (داخل البيت: أبواب نفس الدور · برا: الأبواب الرئيسية)
function plNearDoor() {
  var b = bAt(player.x, player.y), f = b ? Math.min(player.floor, b.fl - 1) : 0, best = null, bd = 14;
  DOORS.forEach(function (d) {
    if (b ? (d.b !== b || d.f != f) : !(d.main && d.f == 0)) return;
    var p = doorCenter(d), half = (d.n - 1) * CS / 2;
    var dx = Math.max(0, Math.abs(player.x - p.x) - (d.o == "h" ? half : 0)), dy = Math.max(0, Math.abs(player.y - p.y) - (d.o == "v" ? half : 0));
    var dist = Math.hypot(dx, dy); if (dist < bd) { bd = dist; best = d; }
  });
  return best;
}
// دفع باب مسكّر وأنت ماشي: ينفتح، والمقفول يرج بدون ما ينفتح
function doorPush(d, who) {
  var now = performance.now();
  if (d.locked) {
    if (now - (d.rattleT || 0) < 1300) return;
    d.rattleT = now; sndDoor("rattle", d);
    if (who === player) log("الباب مقفول.");
    return;
  }
  doorSet(d, true, who);
}
function doorUse(d, act) {
  if (act == "open") { if (d.locked) { d.rattleT = 0; doorPush(d, player); } else doorSet(d, true, player); }
  else if (act == "close") { if (!doorSet(d, false, player)) log("في أحد واقف بالباب."); }
  else if (act == "lock" || act == "unlock") {
    if (d.open) return;
    if (!doorHasKey(d, player)) { log("ستيفن ما عنده مفتاح هالباب."); sndDoor("rattle", d); return; }
    d.locked = act == "lock"; sndDoor(act, d);
    log(d.locked ? "ستيفن قفل الباب." : "ستيفن فتح قفل الباب.");
  }
}
// الطرق على الباب: أي أحد (ستيفن أو السكان لاحقًا). يسمعه ستيفن لو كان قريب بس
//   DOOR_KNOCK_HOOKS: لاحقًا تصرفات الشخصيات لما أحد يطرق بابهم — كل عنصر دالة (الباب، الطارق)
var DOOR_KNOCK_HOOKS = [];
function doorKnock(d, who) {
  var heard = sndDoor("knock", d);
  if (who === player) log("ستيفن طرق الباب.");
  else if (heard > 0.05) log(bAt(player.x, player.y) === d.b ? "أحد يطرق الباب!" : "تسمع أحد يطرق باب " + d.b.n + ".");
  DOOR_KNOCK_HOOKS.forEach(function (fn) { try { fn(d, who); } catch (e) {} });
}
// أصوات الباب: تخف مع البعد (وبعيد جدًا ما تنسمع)، وتنكتم شوي لو بينك وبينه جدران
function sndDoor(k, d) {
  if (!player) return 0;
  var p = doorCenter(d), dist = Math.hypot(p.x - player.x, p.y - player.y), v = Math.pow(Math.max(0, 1 - dist / 300), 1.6);
  var pb = bAt(player.x, player.y);
  if (pb ? pb !== d.b : !d.main) v *= 0.3; else if (pb && (player.floor || 0) != d.f) v *= 0.45; // جدران بينك وبين الباب
  if (v < 0.02 || !SND.ctx || !SND.on) return v;
  if (SND.buf["door_" + k]) { sFile("door_" + k, v); return v; }
  var t = SND.ctx.currentTime + 0.01, r = Math.random, i;
  if (k == "open") {
    sNoise(t, 0.04, "bandpass", 2600, 3, 0.2 * v, 0.002);                       // الأكرة
    sTone(t + 0.05, 0.5, 250 + r() * 60, 370 + r() * 90, 0.03 * v, "sawtooth", 0.1); // صرير المفصلة
    sNoise(t + 0.05, 0.45, "bandpass", 850 + r() * 200, 6, 0.06 * v, 0.12);
  } else if (k == "close") {
    sNoise(t, 0.13, "lowpass", 260, 1, 0.5 * v, 0.003); sTone(t, 0.15, 120, 68, 0.32 * v);   // ضربة الباب
    sNoise(t + 0.03, 0.04, "bandpass", 2800, 3, 0.18 * v, 0.002);                // الطقة
  } else if (k == "rattle") { // رج الأكرة والباب بدون ما ينفتح
    for (i = 0; i < 6; i++) {
      var tq = t + i * 0.085 + r() * 0.02;
      sNoise(tq, 0.035, "bandpass", 2100 + r() * 900, 4, 0.18 * v, 0.002);
      sNoise(tq + 0.01, 0.07, "lowpass", 300, 1, 0.25 * v, 0.003); sTone(tq + 0.01, 0.06, 150, 100, 0.12 * v);
    }
  } else if (k == "lock" || k == "unlock") {
    sNoise(t, 0.12, "bandpass", 3500, 2, 0.07 * v, 0.02);                       // المفتاح يدخل
    sTone(t + 0.15, 0.03, k == "lock" ? 1900 : 2300, 1600, 0.12 * v, "square", 0.001);
    sTone(t + 0.24, 0.04, k == "lock" ? 1500 : 1800, 1200, 0.14 * v, "square", 0.001);
    sNoise(t + 0.24, 0.03, "highpass", 4000, 1, 0.1 * v, 0.001);
  } else if (k == "knock") {
    for (i = 0; i < 3; i++) {
      var tk = t + i * 0.24 + r() * 0.03;
      sNoise(tk, 0.09, "lowpass", 520, 1.2, 0.6 * v, 0.002); sTone(tk, 0.1, 170, 105, 0.5 * v, "sine", 0.002);
      sNoise(tk, 0.03, "bandpass", 1500, 2, 0.13 * v, 0.001);
    }
  }
  return v;
}
function plActions() {
  var a = [], l = plLeaf(), it = plNearItem();
  if (it) a.push([plFreeHand() ? "التقط " + PK[it.it.item].name : "يدينك ممتلئة", function () { plPick(plNearItem() || it); }, !plFreeHand(), "handR"]);
  if (l && l.t == "bath") a.push(["استخدم الحمام", function () { PS.bladder = 100; plAdvance(4); log("ستيفن استخدم الحمام وغسل يديه."); }, PS.bladder > 90, "toilet"]);
  if (l && (l.t == "bath" || l.t == "kitchen")) a.push(["اشرب ماء", function () { PS.thirst = pClamp(PS.thirst + 35); PS.bladder = pClamp(PS.bladder - 5); plAdvance(1); log("ستيفن شرب ماء."); }, PS.thirst > 95, "thirst"]);
  if (l && l.k == "bro") a.push(["نام", plSleep, PS.sleep > 85, "bed"]);
  if (l && l.k == "bro") a.push([PS.wear ? "اخلع الملابس الشتوية" : "البس ملابس شتوية", plWearToggle, false, "coat"]);
  if (player.pose) a.push([player.seat ? "قوم" : "وقوف", plStand, false, "body"]);
  else {
    var st = plNearSeat(); if (st) a.push(["اجلس على " + st.pr.n, function () { var s2 = plNearSeat(); if (s2) plSit(s2); }, false, "body"]);
  }
  var dr = plNearDoor();
  if (dr) {
    var nm = "الباب";
    if (dr.open) a.push(["سكّر " + nm, function () { var d2 = plNearDoor(); if (d2) doorUse(d2, "close"); }, !doorFree(dr), "door"]);
    else {
      a.push(["افتح " + nm, function () { var d2 = plNearDoor(); if (d2) doorUse(d2, "open"); }, false, "door"]);
      a.push(["اطرق " + nm, function () { var d2 = plNearDoor(); if (d2) doorKnock(d2, player); }, false, "knock"]);
    }
    a.push([dr.locked ? "افتح القفل" : "اقفل " + nm, function () { var d2 = plNearDoor(); if (d2) doorUse(d2, d2.locked ? "unlock" : "lock"); }, dr.open, "key"]);
  }
  var ln = plNearProp("laundry"); if (ln) a.push(["حبل الغسيل", function () { var l2 = plNearProp("laundry"); if (l2) plLaundryUI(l2); }, false, "bag"]);
  return a;
}
var actsEl = document.getElementById("acts"), plActKey = null;
function plActBtns() {
  var a = plActions(), key = a.map(function (x) { return x[0] + (x[2] ? 0 : 1); }).join("|");
  if (key == plActKey) return;
  plActKey = key; actsEl.innerHTML = "";
  a.forEach(function (x) {
    var b = document.createElement("button"); b.innerHTML = (x[3] ? PXI(x[3]) + " " : "") + x[0]; b.disabled = !!x[2];
    var go = function (ev) { ev.preventDefault(); ev.stopPropagation(); if (!b.disabled) { x[1](); plActKey = null; plActBtns(); } };
    b.addEventListener("touchstart", go, { passive: false }); b.onclick = go;
    actsEl.appendChild(b);
  });
}
// ---------- الملابس الشتوية (من غرفة ستيفن): تحمي من البرد، بس تحرّ لو الجو دافي ----------
var PL_WINTER_PAL = { s: "#e0ac84", h: "#a83a34", t: "#6a4a32", p: "#2e3a5a", o: "#3a2a20", long: 0 }; // طاقية حمراء + معطف بني
function plWearApply() { player.pal = PS.wear == "winter" ? PL_WINTER_PAL : chPal(player.name); }
function plWearToggle() {
  PS.wear = PS.wear ? "" : "winter"; plWearApply(); plAdvance(3);
  log(PS.wear ? "ستيفن لبس المعطف والطاقية." : "ستيفن خلع الملابس الشتوية.");
}
// ---------- النوم: مدته تعتمد على حال ستيفن ----------
// كل شيء ممتاز = نوم قصير وعشوائي، وبالليل يصحى الصباح غالبًا.
// كل شيء سيئ (تعب، جوع، عطش، حمام، نبض عالي، ألم) = نوم أطول ويصحى متأخر.
// PL_WAKERS: عوامل خارجية لاحقًا (منبه، أحد يصحّيه...). كل عنصر دالة (بداية, نهاية) بالدقائق من بداية النوم
//   ترجع { at: دقيقة الصحيان (من بداية النوم), why: "رن المنبه" } أو null.
var PL_WAKERS = [];
function plSleepBad() {
  var b = 0;
  b += Math.max(0, 50 - PS.energy) / 50 * 0.2;
  b += Math.max(0, 55 - PS.sleep) / 55 * 0.3;
  b += Math.max(0, 60 - PS.hunger) / 60 * 0.18;
  b += Math.max(0, 60 - PS.thirst) / 60 * 0.15;
  b += Math.max(0, 50 - PS.bladder) / 50 * 0.12;
  b += Math.min(1, Math.max(0, PS.hr - 80) / 50) * 0.15;
  b += Math.min(1, plPain() / 60) * 0.2;
  b += Math.min(1, PS.pant) * 0.05;
  return Math.min(1, b);
}
function plSleepPlan() {
  var t = Math.floor(clockMin) % 1440, bad = plSleepBad(), need = (100 - PS.sleep) / 100, R = Math.random, dur;
  var night = t >= 20 * 60 || t < 5 * 60;
  if (night) {
    var wake = 6 * 60 + R() * 80 - 20 + bad * 270 + need * 40; // الصباح، ومتأخر أكثر كل ما ساءت حاله
    dur = (wake - t + 1440) % 1440;
    if (bad < 0.2 && R() < 0.2) dur = Math.min(dur, 100 + R() * 140); // أحيانًا يصحى بنص الليل وهو مرتاح
  } else if (bad < 0.3) dur = 20 + R() * 70 + need * 120;            // قيلولة قصيرة عشوائية
  else dur = 90 + need * 360 + bad * 300 + R() * 60;                    // تعبان: نوم طويل حتى بالنهار
  dur = Math.round(Math.max(20, Math.min(15 * 60, dur)));
  var why = null;
  PL_WAKERS.forEach(function (f) { var w = f(0, dur); if (w && w.at > 5 && w.at < dur) { dur = Math.round(w.at); why = w.why || null; } });
  return { mins: dur, bad: bad, why: why };
}
function plSleep() {
  var P = plSleepPlan(), mins = P.mins, hrs = mins / 60, q = 1 - P.bad * 0.35;
  PS.hunger = pClamp(PS.hunger - PRATE.hunger * mins * 0.45);
  PS.thirst = pClamp(PS.thirst - PRATE.thirst * mins * 0.45);
  PS.bladder = pClamp(PS.bladder - PRATE.bladder * mins * 0.4);
  PS.sleep = pClamp(PS.sleep + hrs * 16 * q);
  PS.pant = 0;
  PS.energy = Math.min(plEnergyCap(), pClamp(PS.energy + hrs * 30 * q));
  PS.sleepFx = 1.6;
  plAdvance(mins);
  var h = Math.floor(mins / 60), m = mins % 60;
  var hs = h == 1 ? "ساعة" : h == 2 ? "ساعتين" : h > 2 && h < 11 ? h + " ساعات" : h ? h + " ساعة" : "";
  var dt = hs + (h && m ? " و" : "") + (m == 1 ? "دقيقة" : m == 2 ? "دقيقتين" : m > 2 && m < 11 ? m + " دقائق" : m ? m + " دقيقة" : "");
  var how = P.bad > 0.55 ? "نام نوم ثقيل وهو منهك" : P.bad > 0.25 ? "نام وهو تعبان" : "نام مرتاح";
  log("ستيفن " + how + " " + dt + " وصحى الساعة " + fmtTime() + (P.why ? " (" + P.why + ")" : "") + ".");
}

// ---------- الوضعيات ----------
//   en: طاقة/ثانية وهو ثابت · sl: مضاعف نزول شريط النعاس · wake: يرفع شريط النعاس · th: عطش إضافي
//   calm: سرعة هدوء اللهاث · hr / br: فرق النبض والتنفس
var POSES = {
  "": { n: "واقف", en: 1.4, sl: 1, calm: 1 },
  sit: { n: "جالس على كرسي", en: 2.3, sl: 1.1, calm: 2, hr: -6, br: -2 },
  sitf: { n: "جالس على الأرض", en: 2.1, sl: 1.15, calm: 1.8, hr: -5, br: -2 },
  lie: { n: "متمدد على الأرض", en: 2.6, sl: 1.5, calm: 2.3, hr: -10, br: -3 },
  bed: { n: "متمدد على السرير", en: 3.2, sl: 1.8, calm: 2.6, hr: -12, br: -4 },
  dance: { n: "يرقص", en: -1.3, sl: 1, wake: 0.3, th: 1.2, calm: 0.5, hr: 38, br: 9 }
};
function plSetPose(k) {
  if (player.seat && k != "sit") plStand();
  if (!k) { plStand(); return; }
  player.pose = k; player.ft = 0; if (k == "dance") player.dir = "S";
  if (k == "lie" || k == "bed") player.dir = player.dir == "E" ? "E" : "W";
  log("ستيفن " + POSES[k].n + ".");
  plActT = 0; plHudT = 0;
}
function plStand() {
  if (!player.pose) return;
  var st = player.seat;
  if (st) { st.who = null; if (player.preSit) { player.x = player.preSit.x; player.y = player.preSit.y; } player.seat = null; player.preSit = null; }
  player.pose = null; player.act = "idle"; plActT = 0; plHudT = 0;
}
// ---- الجلوس على أثاث الساحات (كراسي، مقعد، طاولة، أرجوحة) ----
function plNearSeat() {
  if (bAt(player.x, player.y)) return null;
  var best = null, bd = 9;
  PROPS.forEach(function (pr) {
    if (!pr.seats) return;
    pr.seats.forEach(function (st) {
      if (st.who && st.who !== player) return;
      var fx = st.x + (st.face == "E" ? -4 : (st.face == "W" ? 4 : 0)), fy = st.face == "S" ? pr.by + 2.5 : pr.by + 1;
      var d = Math.hypot(player.x - fx, player.y - fy); if (d < bd) { bd = d; best = st; }
    });
  });
  return best;
}
function plSit(st) {
  if (player.pose) plStand();
  player.preSit = { x: player.x, y: player.y }; player.seat = st; st.who = player;
  player.x = st.x; player.y = st.y; player.dir = st.face; player.pose = "sit"; player.ft = 0;
  log("ستيفن جلس على " + st.pr.n + "."); plActT = 0;
}
// ---- حبل الغسيل: 6 أماكن تتعبى بأغراض ملابس (PK[key].cloth = { type: shirt/pants/towel/sock/dress, col }) ----
function plNearProp(name, R0) {
  if (bAt(player.x, player.y)) return null;
  var best = null, bd = R0 || 12;
  PROPS.forEach(function (pr) {
    if (pr.name != name) return;
    var dx = Math.max(pr.x - player.x, 0, player.x - pr.x - pr.w), dy = Math.max(pr.y + pr.h - 4 - player.y, 0, player.y - pr.y - pr.h - 1), d = Math.hypot(dx, dy);
    if (d < bd) { bd = d; best = pr; }
  });
  return best;
}
var plLaundry = null;
function plLaundryUI(pr) { plLaundry = pr; paused = true; buildMenu("laundry"); ov.className = "show"; }

// ---------- زر Run ----------
var runBtn = document.getElementById("runbtn");
function plRunBtn() { runBtn.className = PS.run ? "on" : ""; runBtn.textContent = "Run"; }
function plRunToggle(ev) {
  if (ev) { ev.preventDefault(); ev.stopPropagation(); }
  if (!PS.run && !plCanRun(true)) { log(PS.energy <= 12 ? "ستيفن تعبان مرة، ما يقدر يركض الحين." : "ستيفن ما يقدر يركض بهالحالة."); return; }
  PS.run = !PS.run; plRunBtn();
}
runBtn.addEventListener("touchstart", plRunToggle, { passive: false });
runBtn.onclick = plRunToggle;

// ---------- لوحة الأشرطة ----------
var pstEl = document.getElementById("pst"), pstMin = false;
pstEl.innerHTML = '<div id="pstb"></div><div class="psep"></div><button id="posebtn"></button>';
var pstB = document.getElementById("pstb"), poseBtn = document.getElementById("posebtn"), poseTxt = "";
pstB.onclick = function () { pstMin = !pstMin; plHudT = 0; };
function plPoseOpen(ev) { if (ev) { ev.preventDefault(); ev.stopPropagation(); } paused = true; buildMenu("pose"); ov.className = "show"; }
poseBtn.addEventListener("touchend", plPoseOpen, { passive: false }); poseBtn.onclick = plPoseOpen;
// اليد: رسم يد بكسلي، وفوقه صورة الغرض لو ماسك شيء
function plHandHtml(h) {
  var it = PS.hands[h], im = it ? plItemImg(it.id) : null;
  return '<span class="hd">' + PXI(h == "R" ? "handR" : "handL") + (im ? '<img class="hi" src="' + plCrop(im).url + '">' : '<i>فاضية</i>') + '</span>';
}
function pCol(v) { return v > 60 ? "#7fcf8f" : (v > 30 ? "#e8c45a" : "#e8645a"); }
function plHud() {
  var h = "";
  PBARS.forEach(function (b) {
    var v = PS[b[0]], cap = b[0] == "energy" ? plEnergyCap() : 100;
    h += '<div class="pr"><span class="pi">' + PXI(b[1]) + '</span>' + (pstMin ? "" : '<span class="pn">' + b[2] + '</span>') +
      '<span class="pb"><i style="width:' + v.toFixed(1) + '%;background:' + pCol(v) + '"></i>' + (cap < 100 ? '<u style="left:' + cap.toFixed(1) + '%"></u>' : "") + '</span>' +
      '<span class="pv">' + Math.round(v) + '</span></div>';
  });
  var pain = plPain();
  if (!pstMin) {
    h += '<div class="px">' + PXI("injury") + " " + (PS.injuries.length ? PS.injuries.length + " جروح" : "بلا جروح") + ' · ' + (pain > 0 ? "ألم " + Math.round(pain) + "%" : "بلا ألم") + '</div>';
    var Ta2 = Math.round(tempAt(player.x, player.y));
    h += '<div class="px">' + PXI("temp") + " الجسم " + PS.bt.toFixed(1) + "° · المكان " + Ta2 + "°C" + (PS.cold > 0.3 ? " يرتجف" : (PS.heat > 0.3 ? " يعرق" : "")) + (PS.wear ? " · " + PXI("coat") : "") + '</div>';
    h += '<div class="px">' + PXI("heart") + " " + Math.round(PS.hr) + ' نبضة · ' + PXI("lungs") + " " + Math.round(PS.br) + (PS.pant > 0.4 ? " يلهث" : "") + '</div>';
    h += '<div class="px ph">' + plHandHtml("L") + plHandHtml("R") + '</div>';
  }
  pstB.innerHTML = h;
  var pt = PXI("body") + " " + (pstMin ? "" : "وضعية: ") + POSES[player.pose || ""].n;
  if (pt != poseTxt) { poseTxt = pt; poseBtn.innerHTML = pt; }
}

// ---------- تأثيرات الشاشة: الألم والجروح والدم بالزوايا، النعاس، اللهاث ----------
var plFilter = "", plFlOn = false;
function plOverlay() {
  var p = player; if (!p) return;
  var s = scale(), m = mode(), t = performance.now() / 1000;
  var px = VW / 2 + (p.x - cam.x) * s, py = VH / 2 + (p.y - cam.y) * s;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (visible(p, m)) {
    // حلقة تحت ستيفن عشان تعرفه
    ctx.strokeStyle = "rgba(169,214,180,0.9)"; ctx.lineWidth = Math.max(1, s * 0.6);
    var lyg = p.act == "lie" || p.act == "bed";
    ctx.beginPath(); ctx.ellipse(px, py - (lyg ? 1.5 : 0) * s, (lyg ? 7 : 4.5) * s, (lyg ? 3 : 1.8) * s, 0, 0, 6.3); ctx.stroke();
    // الأغراض باليدين
    ["L", "R"].forEach(function (h) {
      var it = PS.hands[h]; if (!it) return;
      var im = plItemImg(it.id); if (!im) return;
      if (lyg) return;
      var hp = plHandPos(h), q = plCrop(im), w = 3.5 * s, hh = w * q.h / q.w;
      if (hh > 4 * s) { w *= 4 * s / hh; hh = 4 * s; }
      ctx.drawImage(im, q.x, q.y, q.w, q.h, VW / 2 + (hp.x - cam.x) * s - w / 2, VH / 2 + (hp.y - cam.y) * s - hh / 2, w, hh);
    });
    // أنفاس اللهاث (وبخار النفس في البرد): جزيئات هواء أبيض شفاف بكسلية
    var na = 1 - nightAmt() * 0.75;
    BREATH.forEach(function (q) {
      var k = q.t / q.life, a = q.a * (1 - k) * na, sz = k < 0.5 ? 0.5 : 1;
      var bx = Math.floor(q.x * 2) / 2, by = Math.floor(q.y * 2) / 2;
      ctx.fillStyle = "rgba(236,242,250," + a.toFixed(3) + ")";
      ctx.fillRect(Math.round(VW / 2 + (bx - cam.x) * s), Math.round(VH / 2 + (by - cam.y) * s), Math.ceil(sz * s), Math.ceil(sz * s));
    });
  }
  var pain = plPain(), dark = 0, red = 0;
  if (PS.sleep < 35) dark += (35 - PS.sleep) / 35 * 0.55;
  if (PS.energy < 15) dark += (15 - PS.energy) / 15 * 0.2;
  if (PS.blood < 85) dark += (85 - PS.blood) / 85 * 0.7;
  if (PS.pant > 0.3) dark += (PS.pant - 0.3) * 0.35 * (0.6 + 0.4 * Math.sin(t * PS.br / 9.5));
  red = pain / 100 * 0.75 + Math.min(0.3, PS.injuries.length * 0.06);
  function vig(r, g, b, a) {
    if (a <= 0.01) return;
    // تدرج بيضاوي بشكل الشاشة: يبدأ من الزوايا والحواف ويزحف للوسط كل ما زادت الشدة
    var R0 = Math.max(0.12, 0.62 - a * 0.4);
    ctx.save(); ctx.setTransform(dpr * VW / 2, 0, 0, dpr * VH / 2, dpr * VW / 2, dpr * VH / 2);
    var gr = ctx.createRadialGradient(0, 0, R0, 0, 0, 1.42);
    gr.addColorStop(0, "rgba(" + r + "," + g + "," + b + ",0)");
    gr.addColorStop(1, "rgba(" + r + "," + g + "," + b + "," + Math.min(0.95, a) + ")");
    ctx.fillStyle = gr; ctx.fillRect(-1, -1, 2, 2); ctx.restore();
  }
  if (SET.fx === false) { dark *= 0.35; red *= 0.5; }
  vig(0, 0, 0, dark);
  // الحر: حواف دافية · العاصفة الترابية: حواف غبار · البرد: حواف تتجمد وبلورات ثلج تزحف من الأطراف
  if (PS.heat > 0.03) vig(255, 140, 50, PS.heat * 0.35);
  var dz = WX.ev && WX.ev.id == "dust" && !bAt(p.x, p.y) ? wxStormAt(p.x, p.y) : 0;
  if (dz > 0.03) vig(170, 128, 70, dz * 0.6);
  if (PS.cold > 0.03) {
    var fc = PS.cold * (SET.fx === false ? 0.5 : 1);
    vig(205, 228, 250, fc * 0.6);
    var cs = 5, fy0, fx0;
    for (fy0 = 0; fy0 < VH; fy0 += cs) for (fx0 = 0; fx0 < VW; fx0 += cs) {
      var ed = Math.min(fx0, fy0, VW - fx0, VH - fy0) / (Math.min(VW, VH) * 0.5), th = fc * 0.3 - ed;
      if (th <= 0) continue;
      var hv = h2(fx0, fy0, 771); if (hv > th * 4) continue;
      ctx.fillStyle = hv < th * 1.5 ? "rgba(250,253,255,0.85)" : "rgba(214,232,250,0.7)";
      var ox = Math.floor(h2(fx0, fy0, 772) * 4), oy = Math.floor(h2(fx0, fy0, 773) * 4);
      ctx.fillRect(fx0 + ox, fy0 + oy, 1, 1);
      if (hv < th * 2) { ctx.fillRect(fx0 + ox - 1, fy0 + oy, 3, 1); ctx.fillRect(fx0 + ox, fy0 + oy - 1, 1, 3); } // بلورة صغيرة +
    }
  }
  vig(150, 0, 0, red * (0.85 + 0.15 * Math.sin(t * PS.hr / 30)));
  // رمش النعاس / النوم
  if (PS.blinkA > 0) {
    var ba = PS.blinkA > 0.5 ? (1 - PS.blinkA) * 2 : PS.blinkA * 2;
    ctx.fillStyle = "rgba(0,0,0," + Math.min(0.95, ba * (0.5 + (20 - PS.sleep) / 30)) + ")"; ctx.fillRect(0, 0, VW, VH);
  }
  if (PS.sleepFx > 0) { ctx.fillStyle = "rgba(0,0,0," + Math.min(1, PS.sleepFx) + ")"; ctx.fillRect(0, 0, VW, VH); }
  // تغبيش الرؤية مع الألم الشديد، وشحوب الألوان مع فقد الدم
  var bl = pain > 45 ? (pain - 45) / 55 * 2.2 : 0, gs2 = PS.blood < 75 ? (75 - PS.blood) / 75 : 0;
  if (PS.sleep < 10) bl += (10 - PS.sleep) / 10 * 0.8;
  var f = (bl > 0.05 ? "blur(" + bl.toFixed(1) + "px) " : "") + (gs2 > 0.02 ? "grayscale(" + gs2.toFixed(2) + ")" : "");
  if (f != plFilter) { plFilter = f; cv.style.filter = f || "none"; }
}
var _drawP = draw;
draw = function () {
  _drawP(); plOverlay();
  var b = player && bAt(player.x, player.y), m = mode();
  if (b && m > 0) {
    var txt = b.n.split("«")[0].trim() + "<br>الدور " + flName(b, Math.min(player.floor, b.fl - 1)) + " · x" + zoom.toFixed(1);
    if (flEl.innerHTML != txt) flEl.innerHTML = txt;
    lastZs = zoom.toFixed(1) + "|" + m; plFlOn = true;
  } else if (plFlOn) { plFlOn = false; lastZs = ""; }
};

// مكان اليد (يمنى/يسرى) حسب الاتجاه والوضعية
function plHandPos(h) {
  var p = player, d = p.dir || "S", act = p.act || "idle", dy = act == "sitf" ? 2.5 : (act == "sit" ? -3 : -4.5);
  var side = (d == "S") ? (h == "R" ? -1 : 1) : (d == "N" ? (h == "R" ? 1 : -1) : 0);
  if (d == "E" || d == "W") return { x: p.x + (d == "E" ? 1.5 : -1.5) + (h == "R" ? 0.5 : -0.5), y: p.y + dy };
  return { x: p.x + side * 3.5, y: p.y + dy };
}
// مكان الفم (للنَّفَس)
function plMouth() {
  var p = player, d = p.dir || "S", act = p.act || "idle";
  var y = p.y - (act == "sitf" ? 4.5 : (act == "sit" ? 6.5 : (act == "lie" || act == "bed" ? 2.5 : 8.5)));
  if (act == "lie" || act == "bed") return { x: p.x + (d == "E" ? 3 : -3), y: y, vx: 0, vy: -1 };
  if (d == "E") return { x: p.x + 2.8, y: y, vx: 1, vy: 0 };
  if (d == "W") return { x: p.x - 2.8, y: y, vx: -1, vy: 0 };
  if (d == "S") return { x: p.x, y: y + 1, vx: 0, vy: 0.5 };
  return { x: p.x, y: y - 1, vx: 0, vy: -0.6 };
}
// ---------- النَّفَس: مع كل زفرة تطلع نفخة هواء أبيض (كثيرة مع اللهاث، وخفيفة في البرد) ----------
var BREATH = [], brPh = 0;
function plBreath(dt) {
  var M = plMouth(), cold = tempAt(player.x, player.y) < 8, i;
  brPh += dt * PS.br / 60;
  if (brPh >= 1) {
    brPh -= Math.floor(brPh); sndBreath();
    var k = PS.pant > 0.3 ? 3 + Math.round(PS.pant * 5) : (cold ? 3 : 0);
    for (i = 0; i < k; i++) BREATH.push({ x: M.x + (Math.random() - 0.5) * 0.6, y: M.y + (Math.random() - 0.5) * 0.6, vx: M.vx * (2 + Math.random() * 4) + (Math.random() - 0.5) * 2, vy: M.vy * (2 + Math.random() * 3) - 1.2 + Math.random() * 1.5, t: 0, life: 0.7 + Math.random() * 0.8, a: PS.pant > 0.3 ? 0.45 + PS.pant * 0.35 : 0.3 });
  }
  BREATH.forEach(function (q) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= 0.97; });
  BREATH = BREATH.filter(function (q) { return q.t < q.life; });
}
// ======================================================================
// الأصوات: كلها مولّدة بالكود (Web Audio) بدون ملفات، ويمكن استبدال أي صوت بملف حقيقي
// من SOUNDS في أعلى الملف الرئيسي. تبدأ بعد أول لمسة للشاشة (شرط iOS).
//   خطوات: عشب، حصى، ثلج، خشب، حجر/رصيف، بلاط، ثلج ذائب على الأسفلت
//   أجواء: نهر الطين (يعلو كل ما قربت منه)، الرياح (أقوى في الخريف)، صراصير وبومة بالليل، عصافير بالنهار
//   اللهاث: صوت نَفَس مع كل زفرة
// ======================================================================
var SND = { ctx: null, on: true, files: (typeof SOUNDS != "undefined" && SOUNDS) || {}, buf: {}, amb: {}, stepD: 0, stepN: 0, t: 0, next: {} };
try { SND.on = localStorage.getItem("thornfield_sound") !== "0"; } catch (e) {}
// iOS: Web Audio يتبع زر الصامت (فئة ambient). نخليه "تشغيل وسائط" عشان يطلع الصوت حتى والجهاز صامت:
//   1) navigator.audioSession.type = "playback" (iOS 17+)
//   2) مقطع صامت يتكرر بعنصر <audio> — تشغيل وسائط HTML يحوّل جلسة الصوت كلها إلى playback (الأجهزة الأقدم)
function sndSilentURL() {
  var n = 4000, b = new Uint8Array(44 + n), v = new DataView(b.buffer), i;
  function S(o, s) { for (var k = 0; k < s.length; k++) b[o + k] = s.charCodeAt(k); }
  S(0, "RIFF"); v.setUint32(4, 36 + n, true); S(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); S(36, "data"); v.setUint32(40, n, true);
  for (i = 0; i < n; i++) b[44 + i] = 128;
  var s = ""; for (i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
  return "data:audio/wav;base64," + btoa(s);
}
function sndUnmute() {
  try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) {}
  if (!SND.on) { if (SND.tag) try { SND.tag.pause(); } catch (e3) {} return; }
  if (!SND.tag) {
    var a = document.createElement("audio"); a.src = sndSilentURL(); a.loop = true; a.setAttribute("playsinline", ""); a.setAttribute("webkit-playsinline", "");
    a.preload = "auto"; a.volume = 0.01; a.style.display = "none"; document.body.appendChild(a); SND.tag = a;
  }
  if (SND.tag.paused) { try { var pr = SND.tag.play(); if (pr && pr.catch) pr.catch(function () {}); } catch (e2) {} }
}
function sndInit() {
  sndUnmute();
  if (SND.ctx) { if (SND.ctx.state != "running") try { SND.ctx.resume(); } catch (e) {} return; }
  var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  var c; try { c = SND.ctx = new AC(); } catch (e) { return; }
  SND.master = c.createGain(); SND.master.gain.value = SND.on ? 0.9 * (SET.vol == null ? 1 : SET.vol) : 0; SND.master.connect(c.destination);
  var comp = c.createDynamicsCompressor(); comp.connect(SND.master); SND.out = comp;
  // مسار أصوات الخارج (نهر، رياح، مطر، رعد، جرس، حشرات...): لما ستيفن داخل بيت يخف ويكتم (lowpass)
  SND.ob = c.createGain(); SND.oblp = c.createBiquadFilter(); SND.oblp.type = "lowpass"; SND.oblp.frequency.value = 18000;
  SND.ob.connect(SND.oblp); SND.oblp.connect(comp);
  var len = c.sampleRate * 3, i, last = 0;
  SND.white = c.createBuffer(1, len, c.sampleRate); var w = SND.white.getChannelData(0); for (i = 0; i < len; i++) w[i] = Math.random() * 2 - 1;
  SND.brown = c.createBuffer(1, len, c.sampleRate); var br = SND.brown.getChannelData(0);
  for (i = 0; i < len; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; br[i] = last * 3.5; }
  // ملفات المستخدم (لو موجودة) تحل محل الصوت المولّد
  Object.keys(SND.files).forEach(function (k) {
    var d = SND.files[k]; if (!d) return;
    try {
      var b64 = d.split(",")[1], bin = atob(b64), arr = new Uint8Array(bin.length);
      for (var j = 0; j < bin.length; j++) arr[j] = bin.charCodeAt(j);
      c.decodeAudioData(arr.buffer, function (buf) { SND.buf[k] = buf; if (k == "river" || k == "wind" || k == "night") sndAmbBuild(k); }, function () {});
    } catch (e2) {}
  });
  ["river", "wind", "rain", "storm"].forEach(sndAmbBuild);
}
document.addEventListener("touchend", sndInit, true);
document.addEventListener("touchstart", sndInit, true);
document.addEventListener("visibilitychange", function () { if (!document.hidden && SND.ctx) sndInit(); });
document.addEventListener("click", sndInit, true);
function sndSetOn(on) {
  SND.on = on; try { localStorage.setItem("thornfield_sound", on ? "1" : "0"); } catch (e) {}
  sndVol();
  sndUnmute();
}
// حلقة صوت مستمرة: ملف المستخدم إن وُجد، وإلا ضجيج مفلتر
function sndAmbBuild(k) {
  var c = SND.ctx; if (!c || (SND.amb[k] && !SND.buf[k])) return;
  if (SND.amb[k]) { try { SND.amb[k].src.stop(); } catch (e) {} }
  var g = c.createGain(); g.gain.value = 0; g.connect(SND.ob || SND.out);
  var a = { g: g, f: null };
  if (SND.buf[k]) { var s0 = c.createBufferSource(); s0.buffer = SND.buf[k]; s0.loop = true; s0.connect(g); s0.start(); a.src = s0; a.file = 1; }
  else if (k == "river") {
    var s1 = c.createBufferSource(); s1.buffer = SND.brown; s1.loop = true;
    var lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 650;
    var s2 = c.createBufferSource(); s2.buffer = SND.white; s2.loop = true;
    var bp = c.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 900; bp.Q.value = 0.8;
    var g2 = c.createGain(); g2.gain.value = 0.05;
    s1.connect(lp); lp.connect(g); s2.connect(bp); bp.connect(g2); g2.connect(g); s1.start(); s2.start(0, 1.3);
    a.src = s1; a.f = bp; a.g2 = g2;
  } else if (k == "wind") {
    var s3 = c.createBufferSource(); s3.buffer = SND.white; s3.loop = true;
    var bw = c.createBiquadFilter(); bw.type = "bandpass"; bw.frequency.value = 500; bw.Q.value = 1.2;
    var lw = c.createBiquadFilter(); lw.type = "lowpass"; lw.frequency.value = 1400;
    s3.connect(bw); bw.connect(lw); lw.connect(g); s3.start(0, 0.7);
    a.src = s3; a.f = bw;
  } else if (k == "rain") { // مطر: خشخشة عالية + هدير خفيف تحت
    var s4 = c.createBufferSource(); s4.buffer = SND.white; s4.loop = true;
    var hp = c.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 1100;
    var lp2 = c.createBiquadFilter(); lp2.type = "lowpass"; lp2.frequency.value = 7500;
    var s5 = c.createBufferSource(); s5.buffer = SND.brown; s5.loop = true;
    var lp3 = c.createBiquadFilter(); lp3.type = "lowpass"; lp3.frequency.value = 420;
    var g3 = c.createGain(); g3.gain.value = 0.5;
    s4.connect(hp); hp.connect(lp2); lp2.connect(g); s5.connect(lp3); lp3.connect(g3); g3.connect(g); s4.start(0, 1.9); s5.start(0, 0.4);
    a.src = s4;
  } else if (k == "storm") { // عاصفة: عويل ريح قوي
    var s6 = c.createBufferSource(); s6.buffer = SND.white; s6.loop = true;
    var b6 = c.createBiquadFilter(); b6.type = "bandpass"; b6.frequency.value = 650; b6.Q.value = 2.2;
    var s7 = c.createBufferSource(); s7.buffer = SND.brown; s7.loop = true;
    var l7 = c.createBiquadFilter(); l7.type = "lowpass"; l7.frequency.value = 300;
    s6.connect(b6); b6.connect(g); s7.connect(l7); l7.connect(g); s6.start(0, 2.3); s7.start(0, 1.1);
    a.src = s6; a.f = b6;
  }
  SND.amb[k] = a;
}
function sndAmb(k, v) { var a = SND.amb[k]; if (a) a.g.gain.setTargetAtTime(v, SND.ctx.currentTime, 0.5); }
// ---- أدوات توليد ----
function sNoise(t0, dur, type, f, q, vol, att, src) {
  var c = SND.ctx, s = c.createBufferSource(); s.buffer = src || SND.white;
  var fl = c.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
  var g = c.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(vol, t0 + att); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  s.connect(fl); fl.connect(g); g.connect(SND.cur || SND.out); s.start(t0, Math.random() * 2.5, dur + 0.05);
}
function sTone(t0, dur, f0, f1, vol, type, att) {
  var c = SND.ctx, o = c.createOscillator(); o.type = type || "sine"; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
  var g = c.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(vol, t0 + (att || 0.005)); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(SND.cur || SND.out); o.start(t0); o.stop(t0 + dur + 0.05);
}
function sFile(k, vol, rate) {
  var c = SND.ctx, s = c.createBufferSource(); s.buffer = SND.buf[k]; s.playbackRate.value = rate || (0.92 + Math.random() * 0.16);
  var g = c.createGain(); g.gain.value = vol; s.connect(g); g.connect(SND.cur || SND.out); s.start();
}
// يشغّل أصوات الخارج على مسار الخارج (يخف ويكتم لما ستيفن داخل بيت)
function sOut(fn) { SND.cur = SND.ob || null; try { fn(); } finally { SND.cur = null; } }
// الرعد: طقة (لو قريب) + هدير منخفض طويل
function sndThunder(near) {
  var t = SND.ctx.currentTime + 0.02;
  if (near > 0.5) sNoise(t, 0.35, "highpass", 1500, 0.6, 0.3 * near, 0.004);
  sNoise(t + 0.05, 3.2 + near, "lowpass", 180 + near * 120, 0.8, 0.55 + near * 0.3, 0.12, SND.brown);
  sNoise(t + 0.4, 2.4, "lowpass", 90, 1, 0.45, 0.3, SND.brown);
  sNoise(t + 1.1, 2, "lowpass", 140, 1, 0.3, 0.4, SND.brown);
}
// ---- الخطوات ----
function sndSurface() {
  var p = player, b = bAt(p.x, p.y);
  if (b) {
    var l = plLeaf(), t = l ? l.t : "";
    if (t == "bath" || t == "kitchen" || t == "ward" || t == "clinic" || t == "emergency" || t == "lab") return "tile";
    if (t == "garden") return season == 3 ? "snow" : "grass";
    if (t == "roof" || t == "terrace") return season == 3 ? "snow" : "stone";
    return "wood";
  }
  if (wxPuddleAt(p.x, p.y + 2)) return "puddle"; // بقعة ماء بعد المطر
  var k = clsAt(p.x, p.y + 3);
  if (k == 4 || k == 5) return season == 3 ? "snow" : "gravel";
  if (season == 3) return k == 2 ? "slush" : "snow";
  if (k == 1 || k == 2 || k == 3) return "stone";
  return "grass";
}
function sndStep(run) {
  var c = SND.ctx, t = c.currentTime + 0.005, v = run ? 1.25 : 0.85, sf = sndSurface(), i, r = Math.random;
  if (SND.buf["step_" + sf]) { sFile("step_" + sf, v * 0.7); return; }
  if (sf == "grass") {
    sNoise(t, 0.17, "bandpass", 2600 + r() * 900, 0.7, 0.16 * v, 0.03);
    sNoise(t + 0.02, 0.12, "highpass", 5200, 0.6, 0.07 * v, 0.02);
    sNoise(t, 0.08, "lowpass", 260, 1, 0.22 * v, 0.004);
  } else if (sf == "gravel") {
    for (i = 0; i < 10; i++) sNoise(t + r() * 0.09, 0.03, "bandpass", 1600 + r() * 3000, 1.6, (0.1 + r() * 0.14) * v, 0.002);
    sNoise(t, 0.09, "lowpass", 300, 1, 0.24 * v, 0.004);
  } else if (sf == "snow") {
    for (i = 0; i < 13; i++) sNoise(t + i * 0.011 + r() * 0.008, 0.035, "bandpass", 700 + r() * 1500, 2.2, (0.09 + r() * 0.1) * v, 0.003);
    sNoise(t, 0.2, "lowpass", 1100, 0.7, 0.1 * v, 0.05);
  } else if (sf == "wood") {
    sTone(t, 0.1, 150 + r() * 20, 75, 0.38 * v);
    sNoise(t, 0.05, "bandpass", 650 + r() * 200, 2, 0.16 * v, 0.002);
    if (r() < 0.12) sTone(t + 0.06, 0.22, 380 + r() * 80, 330, 0.035 * v, "sawtooth", 0.05); // صرير لوح خشب
  } else if (sf == "tile") {
    sNoise(t, 0.045, "highpass", 2600, 0.7, 0.16 * v, 0.001);
    sTone(t, 0.06, 330, 190, 0.12 * v);
  } else if (sf == "puddle") { // طبطبة ماء: لطمة + رشة + قطرات
    sNoise(t, 0.08, "lowpass", 700, 1, 0.34 * v, 0.003);
    sNoise(t + 0.008, 0.2, "bandpass", 1300 + r() * 700, 1.3, 0.24 * v, 0.01);
    sNoise(t + 0.03, 0.14, "highpass", 3800, 0.7, 0.08 * v, 0.02);
    for (i = 0; i < 5; i++) { var tq = t + 0.05 + r() * 0.16, f0 = 700 + r() * 1100; sTone(tq, 0.05, f0, f0 * 1.6, 0.05 * v, "sine", 0.003); }
  } else if (sf == "slush") {
    sNoise(t, 0.16, "lowpass", 900, 1, 0.22 * v, 0.01);
    sNoise(t + 0.02, 0.11, "bandpass", 2400, 3, 0.07 * v, 0.01);
  } else { // حجر / رصيف / أسفلت
    sNoise(t, 0.055, "highpass", 1400, 0.7, 0.15 * v, 0.002);
    sTone(t, 0.05, 210, 110, 0.18 * v);
  }
}
// ---- صوت النَّفَس مع اللهاث (يُستدعى مع كل زفرة) ----
function sndBreath() {
  if (!SND.ctx || !SND.on || PS.pant < 0.35) return;
  var t = SND.ctx.currentTime, v = PS.pant;
  sNoise(t, 0.32, "bandpass", 1000 + v * 300, 0.9, 0.07 * v, 0.06);
  sNoise(t + 0.38, 0.26, "bandpass", 1700, 1.1, 0.035 * v, 0.1); // شهيق
}
// ---- أصوات متقطعة ----
function sndCricket(vol) {
  var c = SND.ctx, t = c.currentTime + Math.random() * 0.2, f = 4300 + Math.random() * 600, n = 2 + Math.floor(Math.random() * 3), rep = 1 + Math.floor(Math.random() * 3);
  for (var r = 0; r < rep; r++) for (var i = 0; i < n; i++) sTone(t + r * 0.32 + i * 0.045, 0.028, f, f * 0.98, vol, "sine", 0.004);
}
function sndOwl(vol) {
  var t = SND.ctx.currentTime;
  sTone(t, 0.42, 390, 340, vol, "sine", 0.06); sTone(t + 0.6, 0.3, 370, 345, vol * 0.7, "sine", 0.05); sTone(t + 0.95, 0.55, 385, 330, vol, "sine", 0.07);
}
function sndBird(vol) {
  var t = SND.ctx.currentTime, n = 2 + Math.floor(Math.random() * 4), f = 2400 + Math.random() * 1600;
  for (var i = 0; i < n; i++) sTone(t + i * (0.09 + Math.random() * 0.05), 0.07, f * (0.9 + Math.random() * 0.25), f * (1.25 + Math.random() * 0.3), vol, "sine", 0.008);
}
// ---- الجرس النحاسي: يدق 6 دقات الساعة 18:00 (ملف "bell" لو موجود يحل محله) ----
//   نغمات غير متناسقة (مثل أجراس الكنائس) بذيل طويل، أعلى كل ما قربت من الجرس، ومكتوم داخل البيوت
var BELL = { x: 1035, y: 907, at: 18 * 60, n: 6, gap: 2.3, last: null };
function sndBellStrike(t, vol) {
  var f = 392, P = [[0.5, 0.5, 7], [1, 1, 5.5], [1.19, 0.55, 4], [1.5, 0.4, 3.4], [2, 0.6, 3], [2.51, 0.25, 2], [2.99, 0.2, 1.6], [4.17, 0.12, 1.1], [5.43, 0.07, 0.8]];
  P.forEach(function (p) {
    var c = SND.ctx, o = c.createOscillator(), g = c.createGain(), fr = f * p[0] * (1 + (Math.random() - 0.5) * 0.002);
    o.type = "sine"; o.frequency.value = fr;
    var o2 = c.createOscillator(); o2.type = "sine"; o2.frequency.value = fr * 1.0035; // نبض بطيء (wobble) مثل الجرس الحقيقي
    var g2 = c.createGain(); g2.gain.value = 0.5;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol * p[1], t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + p[2]);
    o.connect(g); o2.connect(g2); g2.connect(g); g.connect(SND.cur || SND.out);
    o.start(t); o2.start(t); o.stop(t + p[2] + 0.1); o2.stop(t + p[2] + 0.1);
  });
  sNoise(t, 0.08, "bandpass", 2400, 1.2, vol * 0.5, 0.002); // ضربة المطرقة
}
function sndBell() {
  var d = Math.hypot(player.x - BELL.x, player.y - BELL.y), b = bAt(player.x, player.y);
  var vol = 0.26 * Math.max(0.12, 1 - d / 1500), t = SND.ctx.currentTime + 0.05;
  for (var i = 0; i < BELL.n; i++) {
    if (SND.buf.bell) { (function (k) { setTimeout(function () { sOut(function () { sFile("bell", vol * 2.5, 1); }); }, k * BELL.gap * 1000); })(i); }
    else sOut(function () { sndBellStrike(t + i * BELL.gap, vol); });
  }
}
function bellTick() {
  var m = Math.floor(clockMin) % 1440, last = BELL.last; BELL.last = m;
  if (last == null || m == last) return;
  var dm = (m - last + 1440) % 1440;
  if (dm > 20) return; // قفزة وقت (نوم/تغيير الساعة): ما يدق
  var k = (BELL.at - last + 1440) % 1440;
  if (k > 0 && k <= dm) { // عبرنا الساعة 18:00
    log("الجرس النحاسي دق " + BELL.n + " دقات: الساعة 6 المسا.");
    if (SND.ctx && SND.on) sndBell();
  }
}
// ---- تحديث كل إطار ----
function sndTick(dt, moved) {
  if (player) bellTick();
  if (SND.ctx && SND.fz !== frozen) { SND.fz = frozen; sndVol(); } // الحفظ (تجميد العالم) يوقف الأصوات
  if (!SND.ctx || !SND.on || !player) return;
  var c = SND.ctx, nt = nightAmt(), b = bAt(player.x, player.y), inside = 1, t = (SND.t += dt);
  if (SND.ob) { SND.ob.gain.setTargetAtTime(b ? 0.28 : 1, c.currentTime, 0.2); SND.oblp.frequency.setTargetAtTime(b ? 480 : 18000, c.currentTime, 0.2); }
  // الطقس: مطر، عاصفة، رعد
  var hl = wxIs("hail"), rainV = 0.08 * wxIs("drizzle") + 0.34 * wxIs("thunder") + 0.1 * hl;
  sndAmb("rain", rainV);
  if (hl > 0.05 && !frozen) { // البرَد: طقطقة حبات على الأرض والأسطح
    var nh = Math.floor(dt * 34 * hl + Math.random());
    sOut(function () { for (var hi = 0; hi < nh; hi++) sNoise(c.currentTime + Math.random() * 0.05, 0.025, "bandpass", 2500 + Math.random() * 3500, 2, (0.05 + Math.random() * 0.08) * (b ? 1.6 : 1), 0.001); });
  }
  var stA = 0, stI = WX.ev && WXDEF[WX.ev.id].storm ? wxInt() : 0;
  if (stI) stA = Math.max(0.12 * stI, wxStormAt(player.x, player.y)) * 0.5;
  sndAmb("storm", stA);
  var as = SND.amb.storm; if (as && as.f) as.f.frequency.setTargetAtTime(520 + 380 * Math.max(0, Math.sin(t * 0.7) * 0.6 + Math.sin(t * 1.9) * 0.4), c.currentTime, 0.3);
  var nowS = performance.now() / 1000;
  WX.boom = WX.boom.filter(function (q) { if (nowS < q.at) return true; sOut(function () { sndThunder(q.near); }); return false; });
  var calm = 1 - Math.min(1, rainV * 3 + stA * 2); // الحشرات والعصافير تسكت بالمطر والعواصف
  // الخطوات حسب المسافة المقطوعة
  if (moved && !frozen) {
    var run = PS.isRunning;
    SND.stepD += plLastStep; if (SND.stepD >= (run ? 11 : 7.5)) { SND.stepD = 0; sndStep(run); }
  } else SND.stepD = 4;
  // النهر: يعلو كلما اقتربت من الجنوب
  var dR = Math.max(0, RIVER_S - player.y), rv = Math.pow(Math.max(0, 1 - dR / 420), 2) * 0.55 * inside;
  sndAmb("river", rv);
  var ar = SND.amb.river; if (ar && ar.f) { ar.f.frequency.setTargetAtTime(700 + Math.sin(t * 1.7) * 250 + Math.sin(t * 4.3) * 120, c.currentTime, 0.2); }
  // الرياح: أقوى بالخريف، وتهب على شكل دفعات
  var base = [0.035, 0.02, 0.2, 0.11][season], gust = 0.45 + 0.55 * Math.max(0, Math.sin(t * 0.21) * 0.6 + Math.sin(t * 0.53 + 1) * 0.4);
  sndAmb("wind", (base + 0.05 * wxIs("breeze") + 0.3 * wxIs("gale") + 0.15 * wxIs("thunder")) * gust);
  var aw = SND.amb.wind; if (aw && aw.f) aw.f.frequency.setTargetAtTime(320 + gust * 520, c.currentTime, 0.4);
  // الليل: صراصير وبومة (عدا الشتاء) · النهار: عصافير (الربيع والصيف)
  if (SND.buf.night) sndAmb("night", (season == 3 ? 0.4 : 1) * nt * 0.4 * inside);
  if (!SND.buf.night && nt > 0.4 && season != 3 && Math.random() < dt * 3.2 * nt * calm) sOut(function () { sndCricket(0.012 * (0.4 + Math.random() * 0.6)); });
  if (nt > 0.8 && Math.random() < dt / 45 * calm) sOut(function () { sndOwl(0.05); });
  if (nt < 0.2 && (season == 0 || season == 1) && Math.random() < dt / 4 * calm) sOut(function () { sndBird(0.02); });
}

// ---------- ربطه بالتحديث ----------
var _upP = update;
update = function (dt) {
  var x0 = player ? player.x : 0, y0 = player ? player.y : 0;
  _upP(dt);
  if (!player) return;
  plLastStep = Math.hypot(player.x - x0, player.y - y0);
  var moved = plLastStep > 0.01;
  if (!joyV.x && !joyV.y) PS.isRunning = false;
  if (!frozen) { plTick(dt, moved); plBreath(dt); }
  sndTick(dt, moved);
  if (PS.blinkA > 0) PS.blinkA = Math.max(0, PS.blinkA - dt * 2.8);
  if (PS.sleepFx > 0) PS.sleepFx = Math.max(0, PS.sleepFx - dt * 0.8);
  var b = bAt(player.x, player.y);
  if (b && b !== plLastB && moved && zoom < ZT[2]) setZoom(ZT[2] + 1);
  plLastB = b;
  plHudT -= dt; if (plHudT <= 0) { plHudT = 0.25; plHud(); }
  plActT -= dt; if (plActT <= 0) { plActT = 0.2; plActBtns(); }
};

// ---------- النقر على الأغراض ----------
var _htP = hitTest;
hitTest = function (x, y) {
  var r = _htP(x, y);
  if (r && r.ent) return r;
  var best = null, bd = Math.max(6, 14 / scale());
  OBJS.forEach(function (o) {
    if (!o.it.item || !seasonImg(o.it.img) || (o.b && !plObjShown(o))) return;
    var d = Math.hypot(o.x - x, o.y - 3 - y); if (d < bd) { bd = d; best = o; }
  });
  if (best) { var pk = PK[best.it.item]; return { t: pk.name, l: [pk.info, "اقترب منه بستيفن وبيظهر لك زر الالتقاط."], x: best.x, y: best.y - 3, r: 6 }; }
  var pp = (!r || !r.ent) && !(bAt(x, y)) ? propAt(x, y) : null;
  if (pp) {
    if (pp.name == "laundry" && plNearProp("laundry") === pp) { plLaundryUI(pp); return null; }
    var tips = pp.seats ? "اقترب منه وبيظهر لك زر الجلوس." : (pp.name == "laundry" ? "اقترب منه عشان تعلّق أو تنزّل ملابس." : "");
    return { t: pp.n, l: [pp.b ? "قدام " + pp.b.n : "", tips], x: pp.x + pp.w / 2, y: pp.y + pp.h / 2, r: Math.max(pp.w, pp.h) / 2 };
  }
  return r;
};

// ---------- القائمة: الانفنتوري وحالة ستيفن ----------
function plSlot(h) {
  var it = PS.hands[h], d = document.createElement("div"); d.className = "slot";
  var im = it ? plItemImg(it.id) : null;
  d.innerHTML = '<div class="sh">' + (h == "R" ? "اليد اليمنى" : "اليد اليسرى") + '</div>' +
    '<div class="si">' + (im ? '<img src="' + plCrop(im).url + '">' : PXI(h == "R" ? "handR" : "handL", 5)) + '</div>' +
    '<div class="sn">' + (it ? plItemName(it) : "فاضية") + '</div>';
  if (it) {
    var info = document.createElement("div"); info.className = "sd"; info.textContent = PK[it.key] ? PK[it.key].info : ""; d.appendChild(info);
    var b = document.createElement("button"); b.className = "it"; b.textContent = "إسقاط";
    b.onclick = function () { plDrop(h); buildMenu("inv"); }; d.appendChild(b);
  }
  return d;
}
var _bmP = buildMenu;
buildMenu = function (page) {
  if (page == "inv") {
    items.innerHTML = ""; setTitle("انفنتوري ستيفن");
    var row = document.createElement("div"); row.className = "slots";
    row.appendChild(plSlot("R")); row.appendChild(plSlot("L"));
    items.appendChild(row);
    addItem("بدّل بين اليدين", function () { var t = PS.hands.R; PS.hands.R = PS.hands.L; PS.hands.L = t; plHudT = 0; buildMenu("inv"); }, !PS.hands.R && !PS.hands.L);
    addItem("رجوع", function () { buildMenu(); }, false, "cancel");
    return;
  }
  if (page == "pose") {
    items.innerHTML = ""; setTitle("وضعية ستيفن");
    var cur = player.pose || "", nb = plNearSeat();
    var pd = document.createElement("div"); pd.className = "body"; pd.style.fontSize = "12px"; pd.style.color = "#bbb";
    pd.textContent = "الجلوس والتمدد يرجّعون الطاقة ويهدّون النَّفَس (والتمدد يجيب النعاس). الرقص يتعب ويعطّش بس يطيّر النعاس شوي."; items.appendChild(pd);
    [["", "وقوف"], ["sitf", "اجلس على الأرض"], ["lie", "تمدد على الأرض"], ["dance", "ارقص"]].forEach(function (x) {
      addItem((cur == x[0] ? "◂ " : "") + x[1], function () { plSetPose(x[0]); closeMenu(); }, false, cur == x[0] ? "cur" : "");
    });
    addItem(nb ? "اجلس على " + nb.pr.n : "اجلس على كرسي (اقترب من كرسي أو مقعد)", function () { var s2 = plNearSeat(); if (s2) plSit(s2); closeMenu(); }, !nb && cur != "sit", cur == "sit" ? "cur" : "");
    addItem("تمدد على السرير (ما في سرير قريب)", function () {}, true);
    addItem("رجوع", closeMenu, false, "cancel");
    return;
  }
  if (page == "laundry") {
    var pr = plLaundry; items.innerHTML = ""; setTitle("حبل الغسيل");
    if (!pr) { closeMenu(); return; }
    var wrap = document.createElement("div"); wrap.className = "lnd";
    var c0 = laundryCanvas(pr), im = new Image(); im.src = c0.toDataURL(); im.className = "lndimg"; wrap.appendChild(im);
    var row = document.createElement("div"); row.className = "lslots";
    pr.slots.forEach(function (it, i) {
      var b = document.createElement("button"); b.className = "lslot";
      var iim = it ? plItemImg(it.id) : null;
      b.innerHTML = it ? (iim ? '<img src="' + plCrop(iim).url + '">' : (PK[it.key] ? PK[it.key].name : "?")) : "";
      b.onclick = function () {
        if (it) { var h = plFreeHand(); if (!h) { log("يدين ستيفن ممتلئة."); return; } PS.hands[h] = it; pr.slots[i] = null; log("ستيفن نزّل " + plItemName(it) + " من الحبل."); }
        else {
          var hh = PS.hands.R && PK[PS.hands.R.key] && PK[PS.hands.R.key].cloth ? "R" : (PS.hands.L && PK[PS.hands.L.key] && PK[PS.hands.L.key].cloth ? "L" : null);
          if (!hh) { log("ما في ملابس بيد ستيفن يعلّقها."); return; }
          pr.slots[i] = PS.hands[hh]; PS.hands[hh] = null; log("ستيفن علّق " + plItemName(pr.slots[i]) + " على الحبل.");
        }
        plHudT = 0; buildMenu("laundry");
      };
      row.appendChild(b);
    });
    wrap.appendChild(row); items.appendChild(wrap);
    var nt = document.createElement("div"); nt.className = "body"; nt.style.fontSize = "12px"; nt.style.color = "#bbb";
    nt.textContent = "اضغط مربع فاضي وبيدك ملابس عشان تعلّقها، واضغط ملابس معلّقة عشان تنزّلها بيدك. (أغراض الملابس بتنضاف لاحقًا)";
    items.appendChild(nt);
    addItem("رجوع", closeMenu, false, "cancel");
    return;
  }
  if (page == "body") {
    items.innerHTML = ""; setTitle("حالة ستيفن نجيم");
    var d = document.createElement("div"); d.className = "body";
    var txt = PBARS.map(function (b) { return PXI(b[1]) + " " + b[2] + ": <b>" + Math.round(PS[b[0]]) + "%</b>"; }).join("<br>");
    txt += "<br>أقصى طاقة الحين: <b>" + Math.round(plEnergyCap()) + "%</b>";
    txt += "<br>النبض: <b>" + Math.round(PS.hr) + "</b> نبضة/د · التنفس: <b>" + Math.round(PS.br) + "</b>/د";
    txt += "<br>اللهاث: <b>" + (PS.pant > 0.6 ? "شديد" : (PS.pant > 0.3 ? "خفيف" : "لا")) + "</b>";
    txt += "<br>الألم: <b>" + Math.round(plPain()) + "%</b>";
    txt += "<br>الجروح: " + (PS.injuries.length ? PS.injuries.map(function (j) { return "<br>• " + j.type + " في " + j.part + " (" + j.sev + "%)"; }).join("") : "<b>لا يوجد</b>");
    txt += '<br><br><span style="color:#aaa;font-size:12px">100% = حالة طبيعية (شبعان، مرتاح، ما يحتاج حمام...). كل ما نزل الشريط زاد الاحتياج.</span>';
    d.innerHTML = txt; items.appendChild(d);
    addItem("رجوع", function () { buildMenu(); }, false, "cancel");
    return;
  }
  _bmP(page);
  if (!page) {
    [["الانفنتوري", "inv"], ["حالة ستيفن", "body"]].reverse().forEach(function (x) {
      var b = document.createElement("button"); b.className = "it"; b.textContent = x[0]; b.onclick = function () { buildMenu(x[1]); };
      items.insertBefore(b, items.firstChild);
    });
  }
};

// ---------- إعدادات إضافية (داخل صفحة الإعدادات) ----------
function plApplySet() {
  pstEl.style.display = SET.hud === false ? "none" : "";
  logEl.style.display = SET.log === false ? "none" : "";
}
SETTINGS_EXTRA = function () {
  function tg(label, on, fn) { addItem(label + ": " + (on ? "تشتغل" : "موقفة"), function () { fn(); saveSettings(); plApplySet(); buildMenu("settings"); }); }
  tg("الأصوات", SND.on, function () { sndInit(); sndSetOn(!SND.on); });
  addItem("مستوى الصوت: " + Math.round((SET.vol == null ? 1 : SET.vol) * 100) + "%", function () {
    var v = SET.vol == null ? 1 : SET.vol; v = v >= 1 ? 0.25 : v + 0.25; SET.vol = v; sndVol(); saveSettings(); buildMenu("settings");
  });
  tg("أسماء الشخصيات فوق رؤوسهم", SET.names !== false, function () { SET.names = SET.names === false; });
  tg("لوحة حالة ستيفن", SET.hud !== false, function () { SET.hud = SET.hud === false; });
  tg("رسائل الأحداث", SET.log !== false, function () { SET.log = SET.log === false; });
  tg("تأثيرات الشاشة (التعب والألم)", SET.fx !== false, function () { SET.fx = SET.fx === false; });
};
function sndVol() { if (SND.ctx) SND.master.gain.setTargetAtTime(SND.on && !frozen ? 0.9 * (SET.vol == null ? 1 : SET.vol) : 0, SND.ctx.currentTime, 0.1); }
plApplySet();

// ---------- الحفظ والتحميل (يُحفظ جسد ستيفن ويديه وأغراض الأرض) ----------
saveState = function () {
  var st = { v: 4, t: clockMin, d: dayN, z: zoom, cx: cam.x, cy: cam.y, p: ents.map(function (e) { return [e.floor, Math.round(e.x * 10) / 10, Math.round(e.y * 10) / 10]; }) };
  var ps = {}; ["energy", "hunger", "sleep", "bladder", "thirst", "blood", "pain"].forEach(function (k) { ps[k] = Math.round(PS[k] * 10) / 10; });
  st.pl = { s: ps, inj: PS.injuries, h: PS.hands, run: PS.run ? 1 : 0, bt: Math.round(PS.bt * 100) / 100, wear: PS.wear, wx: { ev: WX.ev, next: WX.next, oc: WX.oc, pend: WX.pend, wet: Math.round(WX.wet * 1000) / 1000, dust: WX.dust, dry: WX.dry || 0 }, dr: DOORS.map(function (d) { return (d.open ? 1 : 0) + (d.locked ? 2 : 0); }).join(""),
    ln: PROPS.map(function (pr, i) { return pr.slots && pr.slots.some(function (x) { return x; }) ? [i, pr.slots] : null; }).filter(function (x) { return x; }),
    g: OBJS.filter(function (o) { return o.it.item; }).map(function (o) { var g = [o.it.id, Math.round(o.x * 10) / 10, Math.round(o.y * 10) / 10]; if (o.drop) g.push(1, o.b ? o.b.id : "", o.f || 0); return g; }) };
  var s = JSON.stringify(st);
  try { localStorage.setItem("thornfield_save", s); } catch (e) {}
  try { window.location.href = "thornsave://" + encodeURIComponent(s); } catch (e2) {}
};
var _resetP = reset;
reset = function () {
  _resetP();
  var saved = SAVED;
  if (!saved) { try { var ls = localStorage.getItem("thornfield_save"); if (ls) saved = JSON.parse(ls); } catch (e) { saved = null; } }
  var pl = saved && saved.pl;
  if (pl) {
    if (pl.s) for (var k in pl.s) if (typeof pl.s[k] == "number") PS[k] = pl.s[k];
    if (pl.inj) PS.injuries = pl.inj;
    if (pl.h) PS.hands = { R: pl.h.R && PKDEF[pl.h.R.id] ? pl.h.R : null, L: pl.h.L && PKDEF[pl.h.L.id] ? pl.h.L : null };
    PS.run = !!pl.run;
    if (typeof pl.bt == "number") PS.bt = pl.bt;
    PS.wear = pl.wear == "winter" ? "winter" : ""; plWearApply();
    if (typeof pl.dr == "string" && pl.dr.length == DOORS.length) DOORS.forEach(function (d, i) { var v = +pl.dr.charAt(i); d.open = !!(v & 1); d.locked = !!(v & 2); d.a = d.open ? 1 : 0; d.npc = null; });
    if (pl.wx) {
      WX.ev = pl.wx.ev && WXDEF[pl.wx.ev.id] ? pl.wx.ev : null; WX.next = typeof pl.wx.next == "number" ? pl.wx.next : -1;
      WX.oc = pl.wx.oc && typeof pl.wx.oc.t0 == "number" ? pl.wx.oc : null;
      WX.pend = pl.wx.pend && WXDEF[pl.wx.pend.id] ? pl.wx.pend : null;
      WX.wet = typeof pl.wx.wet == "number" ? pl.wx.wet : 0; WX.dust = pl.wx.dust && typeof pl.wx.dust.a == "number" ? pl.wx.dust : null; WX.dry = pl.wx.dry || 0;
    }
    if (pl.ln) pl.ln.forEach(function (q) { var pr = PROPS[q[0]]; if (pr && pr.slots) pr.slots = q[1].map(function (it) { return it && PKDEF[it.id] ? it : null; }); });
    if (pl.g) {
      var fieldNew = OBJS.filter(function (o) { return o.it.zone == "field"; });
      var hadField = pl.g.some(function (g) { return PKDEF[g[0]] && PKDEF[g[0]].zone == "field"; });
      for (var i = OBJS.length - 1; i >= 0; i--) if (OBJS[i].it.item) OBJS.splice(i, 1);
      if (!hadField) fieldNew.forEach(function (o) { OBJS.push(o); }); // حفظ قديم قبل حصى الملعب
      pl.g.forEach(function (g) {
        if (!PKDEF[g[0]]) return;
        if (g[3]) OBJS.push({ it: PKDROP[g[0]], x: g[1], y: g[2], b: BID[g[4]] || null, f: g[5] || 0, drop: 1 });
        else OBJS.push({ it: PKDEF[g[0]], x: g[1], y: g[2] });
      });
    }
  }
  if (!saved || typeof saved.cx != "number") { cam.x = player.x; cam.y = player.y; setZoom(ZT[2] + 1); }
  plRunBtn(); plHud();
};
`;

const PAGE_CSS = `#joy{position:fixed;left:18px;bottom:calc(env(safe-area-inset-bottom,0px) + 84px);width:104px;height:104px;border-radius:50%;background:rgba(255,255,255,.12);border:2px solid rgba(255,255,255,.3);z-index:15;touch-action:none}
#knob{position:absolute;left:32px;top:32px;width:40px;height:40px;border-radius:50%;background:rgba(169,214,180,.85);pointer-events:none}
#stbtn{display:none;position:fixed;left:134px;bottom:calc(env(safe-area-inset-bottom,0px) + 146px);z-index:15;border:0;border-radius:14px;background:#e7d9a8;color:#111;font-size:22px;padding:10px 14px}
#runbtn{position:fixed;left:134px;bottom:calc(env(safe-area-inset-bottom,0px) + 92px);z-index:15;border:2px solid rgba(255,255,255,.35);border-radius:14px;background:#343a50;color:#fff;font-size:16px;font-weight:bold;padding:12px 16px;touch-action:none}
#runbtn.on{background:#e8873a;border-color:#ffd2a8;color:#111}
#pst{position:fixed;right:8px;top:calc(env(safe-area-inset-top,0px) + 60px);z-index:11;background:rgba(28,31,43,.82);border-radius:12px;padding:6px 8px;font-size:11px;line-height:1.3;min-width:62px;max-width:170px}
#pst .pr{display:flex;align-items:center;gap:4px;margin:2px 0}
#pst .pi{width:16px;text-align:center}
#pst .pn{width:38px;color:#ddd;white-space:nowrap}
#pst .pb{position:relative;flex:1;min-width:46px;height:7px;border-radius:4px;background:rgba(255,255,255,.15);overflow:hidden;direction:ltr}
#pst .pb i{position:absolute;left:0;top:0;bottom:0;border-radius:4px}
#pst .pb u{position:absolute;top:0;bottom:0;width:2px;background:rgba(255,255,255,.7)}
#pst .pv{width:22px;text-align:left;color:#e7d9a8;font-variant-numeric:tabular-nums}
#pst .ph{display:flex;gap:8px;justify-content:space-between;direction:ltr}
#pst .hd{display:inline-flex;align-items:center;gap:3px}
#pst .hd i{font-style:normal;color:#aaa}
#pst .hi{width:14px;height:14px;object-fit:contain;image-rendering:pixelated}
#pst .px{margin-top:3px;color:#ccc;font-size:10.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#log{right:182px}
#pst .psep{height:1px;background:rgba(255,255,255,.25);margin:6px 0 5px}
#posebtn{display:block;width:100%;border:0;border-radius:8px;background:#343a50;color:#fff;font-size:11.5px;padding:6px 6px;text-align:center;white-space:nowrap}
.lnd{background:#3a6a3a;border-radius:12px;padding:10px 8px 12px;direction:ltr}
.lndimg{display:block;width:100%;image-rendering:pixelated;image-rendering:crisp-edges}
.lslots{display:grid;grid-template-columns:repeat(6,1fr);gap:5px;margin-top:8px}
.lslot{aspect-ratio:1;border:2px solid rgba(255,255,255,.45);border-radius:6px;background:rgba(0,0,0,.25);padding:2px;color:#fff;font-size:10px}
.lslot img{width:100%;height:100%;object-fit:contain;image-rendering:pixelated}
#acts{position:fixed;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 92px);z-index:15;display:flex;flex-direction:column;gap:8px;align-items:flex-end}
#acts button{border:0;border-radius:14px;background:#A9D6B4;color:#111;font-size:15px;font-weight:bold;padding:11px 14px;touch-action:none}
#acts button:disabled{opacity:.45}
.slots{display:flex;gap:8px}
.slot{flex:1;background:#343a50;border-radius:12px;padding:8px;text-align:center}
.slot .sh{font-size:13px;color:#A9D6B4;font-weight:bold}
.slot .si{height:64px;display:flex;align-items:center;justify-content:center;margin:6px 0;background:rgba(0,0,0,.2);border-radius:10px;font-size:26px}
.slot .si img{width:52px;height:52px;object-fit:contain;image-rendering:pixelated}
.slot .sn{font-size:14px}
.slot .sd{font-size:11px;color:#bbb;margin-top:4px;line-height:1.5}
.slot .it{padding:9px;font-size:14px}
.body{font-size:14px;line-height:1.9;padding:4px 2px}
.body b{color:#A9D6B4}`;

const PAGE_HTML = `<div id="joy"><div id="knob"></div></div><button id="stbtn"></button><button id="runbtn">Run</button>
<div id="pst"></div><div id="acts"></div>`;

function patch(html) {
  const reps = [
    ["</style></head>", PAGE_CSS + "\n</style></head>"],
    ['<div id="ov"><div id="card">', PAGE_HTML + '\n<div id="ov"><div id="card">'],
    ['window.addEventListener("resize", resize);', PAGE_JS + '\nwindow.addEventListener("resize", resize);']
  ];
  for (const r of reps) {
    if (html.indexOf(r[0]) < 0) throw new Error("لم أجد هذا الموضع في السكربت الأصلي: " + r[0].slice(0, 50));
    html = html.replace(r[0], function () { return r[1]; });
  }
  return html;
}

module.exports.patch = patch;