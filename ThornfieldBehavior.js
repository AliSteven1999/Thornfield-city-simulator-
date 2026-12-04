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
  var p = bhBfs(b.w, b.h, function (x, y) { var ch = b.maps[f][y].charAt(x); return (ch == "." || ch == "d" || ch == "D" || ch == "S") && ((x == x0 && y == y0) || (x == x1 && y == y1) || !fuCellBlocked(b, f, x, y)); }, x0, y0, x1, y1);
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
  if (e.fuBed) fuLeave(e);
  if (e.seat && e !== player) { e.seat.who = null; e.seat = null; e.pose = null; }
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
  fuTick(dt);
  if (player.asleep && PS.sleepFx <= 0.05) player.asleep = false;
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
    if (ch == "." || ch == "d" || ch == "D" || ch == "S") { if (fuBlockAt(x, y, f) && !fuBlockAt(e.x, e.y, f)) return -1; return f; } // الأثاث له hitbox
    return -1;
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
function plItemImg(id) { var d = PKDEF[id]; if (d && d.fu) return fuIcon(d.item); return d && IIMG[d.img.other] && imgOK(IIMG[d.img.other]) ? IIMG[d.img.other] : null; }
// صورة غرض على الأرض (أغراض الأثاث أيقونات مرسومة بالكود)
function plObjImg(o) { return o.it.fu ? fuIcon(o.it.item) : seasonImg(o.it.img); }
// صور الأغراض فيها هوامش شفافة كبيرة (الفطر البني مثلًا 16 بكسل داخل صورة 64)، فنقصّها على الجزء المرئي.
// لهذا size في pickups = عرض الجزء المرئي من الغرض.
var PCROP = [];
function plCrop(im) {
  for (var i = 0; i < PCROP.length; i++) if (PCROP[i].im === im) return PCROP[i];
  var W = im.naturalWidth || im.width, H = im.naturalHeight || im.height, c = mk(W, H), g = c.getContext("2d"), x0 = W, y0 = H, x1 = -1, y1 = -1, d, x, y;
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
  var im = plObjImg(o); if (!im) return;
  var r = plObjRect(o, im);
  ctx.drawImage(im, r.q.x, r.q.y, r.q.w, r.q.h, r.x, r.y, r.w, r.h);
};
function plNearItem() {
  var best = null, bd = 9, pb = bAt(player.x, player.y);
  OBJS.forEach(function (o) {
    if (!o.it.item) return;
    if (!plObjImg(o)) return;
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
  fuActions(a); // أثاث الغرف (السرير، الخزانة، المكتب...)
  if (player.pose) a.push([player.seat || player.fuBed ? "قوم" : "وقوف", plStand, false, "body"]);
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
  var P = plSleepPlan(), mins = P.mins, hrs = mins / 60, q = (1 - P.bad * 0.35) * fuSleepQ();
  player.asleep = true;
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
  dance: { n: "يرقص", en: -1.3, sl: 1, wake: 0.3, th: 1.2, calm: 0.5, hr: 38, br: 9 },
  yoga: { n: "يمارس اليوغا", en: 2, sl: 0.9, wake: 0.12, calm: 2.6, hr: -4, br: -3 }
};
function plSetPose(k) {
  if (player.fuBed && k != "bed") fuLeave(player);
  if (player.seat && k != "sit") plStand();
  if (!k) { plStand(); return; }
  player.pose = k; player.ft = 0; if (k == "dance") player.dir = "S";
  if (k == "lie" || k == "bed") player.dir = player.dir == "E" ? "E" : "W";
  log("ستيفن " + POSES[k].n + ".");
  plActT = 0; plHudT = 0;
}
function plStand() {
  if (player.fuBed) { fuLeave(player); plActT = 0; plHudT = 0; log("ستيفن قام من السرير."); return; }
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
    if (!o.it.item || !plObjImg(o) || (o.b && !plObjShown(o))) return;
    var d = Math.hypot(o.x - x, o.y - 3 - y); if (d < bd) { bd = d; best = o; }
  });
  if (best) { var pk = PK[best.it.item]; return { t: pk.name, l: [pk.info, "اقترب منه بستيفن وبيظهر لك زر الالتقاط."], x: best.x, y: best.y - 3, r: 6 }; }
  var fo = fuTapAt(x, y);
  if (fo) {
    if (fuDist(fo, player.x, player.y) < 9 && fo.ct) { fuOpen(fo); return null; }
    return { t: fo.n, l: [fuDist(fo, player.x, player.y) < 9 ? "اقترب منه وبتظهر لك أزراره." : "اقترب منه بستيفن عشان تستخدمه."], x: player.x, y: player.y - 10, r: 4 };
  }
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
    var nbB = fuNearest(); nbB = nbB && nbB.kind == "bed" ? nbB : (player.fuBed ? player.fuBed.o : null);
    if (nbB) FU_HOW.forEach(function (h) { var curB = player.fuBed && player.fuBed.q.how == h; addItem((curB ? "◂ " : "") + "تمدد " + FU_HOWN[h] + " على " + nbB.n, function () { if (player.fuBed && player.fuBed.o === nbB) { player.fuBed.q.how = h; fuClearCache(nbB.id); } else fuLieMe(nbB, h); closeMenu(); }, false, curB ? "cur" : ""); });
    else addItem("تمدد على السرير (ما في سرير قريب)", function () {}, true);
    addItem("رجوع", closeMenu, false, "cancel");
    return;
  }
  if (page == "fu") { fuBuildUI(); return; }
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

// ======================================================================
// ---- أثاث الغرف: غرفة ستيفن وأمير (من اللوربوك: [غرفة ستيفن وأمير المشتركة]) ----
//   كل قطعة أثاث مرسومة بالكود بدقة أعلى من الشخصيات (FR = 4 بكسل لكل وحدة عالم، الشخصيات 2).
//   كل قطعة لها hitbox، وأفعال تظهر لما تقرب منها، وأغلبها لها نافذة (مثل حبل الغسيل) فيها أغراضها:
//   تضغط غرض عشان تاخذه بيدك، وتضغط مربع فاضي وبيدك غرض عشان تحطه.
//   الأغراض (ملابس، كتب، وسائد، بطانيات...) أغراض حقيقية تنمسك باليد وتنرمى وتتعلق على حبل الغسيل.
//   FU_HOOKS: أماكن جاهزة للحوارات لاحقًا (مثلًا لما أحد ينام جنب أحد بنفس السرير).
// ======================================================================
var FR = 4;
var FU = [], FUID = {}, FUC = {};
// حالات الغرفة: الأنوار، الحاسوب، الستارة، سجادة اليوغا، سقاية الأصص، المنبه...
var FUS = { ceil: 0, lampS: 0, lampA: 0, night: 1, pc: 0, lap: 0, curtain: 1, mat: 0, water: -9, alarmA: 1, alarmS: 1, cup: 1, tea: 1, cupDay: -1 };
var FU_HOOKS = {
  onBedJoin: [],   // function (bed, who, others) — أحد استلقى بسرير فيه أحد ثاني
  onBedLeave: [],  // function (bed, who)
  onUse: []        // function (furniture, action, who)
};
function fuHook(k, a, b, c) { (FU_HOOKS[k] || []).forEach(function (fn) { try { fn(a, b, c); } catch (e) {} }); }

// ---------- الأغراض ----------
//   PK[key].fu = { k: نوع الأيقونة، c: اللون، c2: لون ثاني }، والنسخ: PKDEF[id] (id = key#رقم)
var FUIK = {};
function fuIt(key, k, name, c, n, o) {
  o = o || {};
  PK[key] = { name: name, info: o.info || "", fu: { k: k, c: c, c2: o.c2 || null }, cloth: o.cloth || null, kind: o.kind || k };
  var ids = [];
  for (var i = 1; i <= (n || 1); i++) {
    var id = key + "#" + i, d = { id: id, item: key, size: o.size || 5, fu: 1 };
    PKDEF[id] = d; PKDROP[id] = d; ids.push(id);
  }
  return ids;
}
function fuKind(key) { return PK[key] && PK[key].kind; }
var W_ = "#f4f2ea", SKY = "#8fc8ec", SKYD = "#5f9fd0";
// خزانة ستيفن (الباب الأيسر)
var IT = {};
IT.stHang = [].concat(
  fuIt("st_shirt_w", "shirt", "قميص قطني أبيض (ستيفن)", W_, 6, { cloth: { type: "shirt", col: W_ }, info: "قميص قطني أبيض مكوي، من الستة اللي بخزانة ستيفن." }),
  fuIt("st_shirt_sky", "shirt", "قميص كتان سماوي (ستيفن)", SKY, 3, { cloth: { type: "shirt", col: SKY }, info: "قميص كتان سماوي خفيف." }),
  fuIt("st_cardigan", "sweater", "سترة صوف بنية (ستيفن)", "#8a5a36", 2, { cloth: { type: "shirt", col: "#8a5a36" }, info: "سترة صوف بنية دافية." }),
  fuIt("st_hoodie", "hoodie", "هودي بيج بسحاب (ستيفن)", "#d8c4a0", 1, { cloth: { type: "shirt", col: "#d8c4a0" } }),
  fuIt("st_leather", "jacket", "جاكيت جلد بني فاتح (ستيفن)", "#b07a48", 1, { info: "جاكيت جلد بني فاتح، أغلى قطعة عند ستيفن." }),
  fuIt("st_scarf", "scarf", "وشاح صوف سماوي (ستيفن)", SKY, 1, { cloth: { type: "scarf", col: SKY }, info: "وشاح صوف سماوي ملفوف على علاقة." })
);
IT.stFold = [].concat(
  fuIt("st_jeans_blk", "pants", "جينز أسود (ستيفن)", "#2a2a30", 1, { cloth: { type: "pants", col: "#2a2a30" } }),
  fuIt("st_jeans_blue", "pants", "جينز أزرق داكن (ستيفن)", "#2e3e66", 1, { cloth: { type: "pants", col: "#2e3e66" } }),
  fuIt("st_pants_beige", "pants", "بنطال بيج (ستيفن)", "#d6c29a", 1, { cloth: { type: "pants", col: "#d6c29a" } }),
  fuIt("st_pants_brown", "pants", "بنطال بني (ستيفن)", "#7a5236", 1, { cloth: { type: "pants", col: "#7a5236" } }),
  fuIt("st_tee_w", "tee", "تيشيرت أبيض (ستيفن)", W_, 3, { cloth: { type: "shirt", col: W_ } }),
  fuIt("st_tee_sky", "tee", "تيشيرت سماوي (ستيفن)", SKY, 2, { cloth: { type: "shirt", col: SKY } }),
  fuIt("st_jumper", "sweater", "كنزة سماوية (ستيفن)", SKY, 1, { cloth: { type: "shirt", col: SKY } })
);
// خزانة أمير (الباب الأيمن)
IT.amHang = [].concat(
  fuIt("am_shirt_blue", "shirt", "قميص أزرق مكوي (أمير)", "#4a78c0", 5, { cloth: { type: "shirt", col: "#4a78c0" } }),
  fuIt("am_uni", "jacket", "جاكيت الجامعة الأسود (أمير)", "#26262c", 1, { cloth: { type: "shirt", col: "#26262c" } }),
  fuIt("am_blazer", "blazer", "سترة رمادية رسمية (أمير)", "#7a7c84", 1, { info: "يلبسها أمير بالعروض الجامعية." }),
  fuIt("am_tie_navy", "tie", "ربطة عنق كحلية (أمير)", "#24305a", 1),
  fuIt("am_tie_red", "tie", "ربطة عنق بورجوندي (أمير)", "#7a2234", 1)
);
IT.amFold = [].concat(
  fuIt("am_jeans", "pants", "جينز داكن (أمير)", "#283450", 2, { cloth: { type: "pants", col: "#283450" } }),
  fuIt("am_pants_grey", "pants", "بنطال رمادي رسمي (أمير)", "#6a6c74", 1, { cloth: { type: "pants", col: "#6a6c74" } }),
  fuIt("am_sweater", "sweater", "سترة رمادية (أمير)", "#8a8c92", 2, { cloth: { type: "shirt", col: "#8a8c92" } })
);
IT.shoes = [].concat(
  fuIt("st_sneak", "sneaker", "حذاء رياضي أبيض (ستيفن)", "#f0eee6", 1, { c2: "#8fc8ec" }),
  fuIt("st_shoe", "shoe", "حذاء جلدي بني (ستيفن)", "#7a4a2a", 1),
  fuIt("st_sandal", "sandal", "صندل جلدي (ستيفن)", "#9a6a40", 1),
  fuIt("am_shoe", "shoe", "حذاء رسمي أسود (أمير)", "#1e1e24", 1),
  fuIt("am_sneak", "sneaker", "حذاء رياضي رمادي (أمير)", "#9a9ca4", 1, { c2: "#5a5c64" })
);
IT.top = [].concat(
  fuIt("win_blanket", "blanket", "بطانية شتوية", "#a8463c", 2, { c2: "#e8d8b8", kind: "blanket", info: "بطانية صوف ثقيلة للشتاء، مطوية بالرف العلوي." }),
  fuIt("st_backpack", "backpack", "حقيبة ظهر بنية (ستيفن)", "#8a5a36", 1),
  fuIt("am_backpack", "backpack", "حقيبة ظهر سوداء (أمير)", "#2a2a30", 1),
  fuIt("am_prayer", "prayer", "سجادة صلاة (أمير)", "#2e6a4a", 1, { c2: "#d8b860", info: "سجادة صلاة مطوية تخص أمير." })
);
// الجرار: الدرج الأول (عناية ستيفن بالبشرة)
IT.d1 = [].concat(
  fuIt("sk_niac", "dropper", "سيروم نياسيناميد", "#e8eef4", 1, { c2: "#c8d8e8" }),
  fuIt("sk_almond", "oil", "زيت اللوز الحلو", "#f0d890", 1, { c2: "#c8a040", info: "ريحته تملأ الغرفة بخفة." }),
  fuIt("sk_coco", "jar", "زيت جوز الهند", "#f4f0e4", 1, { c2: "#7a5236" }),
  fuIt("sk_snail", "jar", "مرطب بخلاصة الحلزون", "#f0e8f0", 1, { c2: "#b88ac8" }),
  fuIt("sk_orchid", "tube", "لوشن الجسم بالأوركيد", "#e8c8e8", 1, { c2: "#a858a8" }),
  fuIt("sk_m_cucum", "mask", "ماسك الخيار", "#7ab85a", 1, { c2: "#d8f0b0" }),
  fuIt("sk_m_apri", "mask", "ماسك المشمش", "#f0a050", 1, { c2: "#ffd8a0" }),
  fuIt("sk_m_peach", "mask", "ماسك الخوخ", "#f08a8a", 1, { c2: "#ffd0c0" }),
  fuIt("sk_m_aloe", "mask", "ماسك الألوفيرا (الصبار)", "#5aa86a", 1, { c2: "#c8f0c8" }),
  fuIt("sk_clean", "tube", "منظف وجه للبشرة الدهنية", "#d8eef8", 1, { c2: "#4a9ad8" }),
  fuIt("sk_sun", "tube", "واقي شمس خفيف", "#fff4d0", 1, { c2: "#f0a020" })
);
// الدرج الثاني: جوارب وفانيلات وملابس نوم وملابس داخلية
IT.d2 = [].concat(
  fuIt("st_sock_w", "socks", "جوارب بيضاء (ستيفن)", W_, 3, { cloth: { type: "sock", col: W_ } }),
  fuIt("st_sock_sky", "socks", "جوارب سماوية (ستيفن)", SKY, 2, { cloth: { type: "sock", col: SKY } }),
  fuIt("st_sock_br", "socks", "جوارب بنية (ستيفن)", "#7a5236", 2, { cloth: { type: "sock", col: "#7a5236" } }),
  fuIt("st_vest", "vest", "فانيلة قطنية بيضاء (ستيفن)", W_, 3, { cloth: { type: "shirt", col: W_ } }),
  fuIt("st_pj_sky", "pajama", "بيجاما سماوية مخططة (ستيفن)", SKY, 1, { c2: W_, cloth: { type: "shirt", col: SKY } }),
  fuIt("st_pj_w", "pajama", "بيجاما بيضاء (ستيفن)", W_, 1, { cloth: { type: "shirt", col: W_ } }),
  fuIt("st_sleeptee", "tee", "تيشيرت رمادي للنوم (ستيفن)", "#9a9ca4", 1, { cloth: { type: "shirt", col: "#9a9ca4" } }),
  fuIt("st_u_sky", "under", "سروال داخلي سماوي (ستيفن)", SKY, 1, { cloth: { type: "under", col: SKY } }),
  fuIt("st_u_yel", "under", "سروال داخلي أصفر (ستيفن)", "#f0d050", 1, { cloth: { type: "under", col: "#f0d050" } }),
  fuIt("st_u_grn", "under", "سروال داخلي أخضر (ستيفن)", "#5ab85a", 1, { cloth: { type: "under", col: "#5ab85a" } }),
  fuIt("st_u_olv", "under", "سروال داخلي زيتوني (ستيفن)", "#7a7a3a", 1, { cloth: { type: "under", col: "#7a7a3a" } }),
  fuIt("st_u_brn", "under", "سروال داخلي بني (ستيفن)", "#7a5236", 1, { cloth: { type: "under", col: "#7a5236" } }),
  fuIt("st_u_pink", "under", "سروال داخلي وردي فاتح (ستيفن)", "#f4b8c8", 1, { cloth: { type: "under", col: "#f4b8c8" } }),
  fuIt("st_u_w", "under", "سروال داخلي أبيض (ستيفن)", W_, 1, { cloth: { type: "under", col: W_ } }),
  fuIt("am_sock_g", "socks", "جوارب رمادية (أمير)", "#8a8c92", 2, { cloth: { type: "sock", col: "#8a8c92" }, info: "بعضها مثقوب قليلًا." }),
  fuIt("am_sock_b", "socks", "جوارب سوداء (أمير)", "#26262c", 2, { cloth: { type: "sock", col: "#26262c" }, info: "بعضها مثقوب قليلًا." }),
  fuIt("am_pj", "pajama", "بيجاما كحلية (أمير)", "#24305a", 1, { c2: "#3a4a7a", cloth: { type: "shirt", col: "#24305a" } }),
  fuIt("am_u_red", "under", "سروال داخلي أحمر داكن (أمير)", "#7a1e24", 1, { cloth: { type: "under", col: "#7a1e24" } }),
  fuIt("am_u_blue", "under", "سروال داخلي أزرق داكن (أمير)", "#1e2e5a", 1, { cloth: { type: "under", col: "#1e2e5a" } }),
  fuIt("am_u_yw", "under", "سروال داخلي أبيض مصفر (أمير)", "#ece0b0", 1, { cloth: { type: "under", col: "#ece0b0" } }),
  fuIt("am_u_blk", "under", "سروال داخلي أسود (أمير)", "#222226", 1, { cloth: { type: "under", col: "#222226" } }),
  fuIt("am_u_grey", "under", "سروال داخلي رصاصي (أمير)", "#7a7c82", 1, { cloth: { type: "under", col: "#7a7c82" } })
);
// الدرج الثالث: قرطاسية
IT.d3 = [].concat(
  fuIt("pp_ream", "paper", "رزمة 50 ورقة بيضاء", W_, 1),
  fuIt("pp_pens20", "penbox", "دستة أقلام (20 قلم)", "#3a6ad8", 1),
  fuIt("pp_erasers", "smallbox", "علبة مساحات مغلقة (5)", "#f0a0b0", 1, { c2: W_ }),
  fuIt("pp_sharp", "smallbox", "علبة مقاطط (6)", "#5aa8d8", 1, { c2: "#c8c8d0" }),
  fuIt("pp_stapler", "stapler", "كابسة (دباسة)", "#c83a3a", 1),
  fuIt("pp_scissors", "scissors", "مقص", "#3a8ad8", 1),
  fuIt("pp_pen_blue", "pen", "قلم جاف أزرق", "#2a4ad8", 3),
  fuIt("pp_pen_red", "pen", "قلم جاف أحمر", "#d83a3a", 1),
  fuIt("pp_pen_sky", "pen", "قلم جاف سماوي", "#5ab8f0", 1),
  fuIt("pp_pen_or", "pen", "قلم جاف برتقالي", "#f08a2a", 1),
  fuIt("pp_pen_yel", "pen", "قلم جاف أصفر", "#f0d03a", 1),
  fuIt("pp_pen_grn", "pen", "قلم جاف أخضر", "#3ab85a", 1)
);
// فوق الجرار
IT.dtop = [].concat(
  fuIt("st_book_bed", "book", "كتاب: فن الهدوء", "#c8a070", 1, { c2: W_, kind: "book", info: "الكتاب اللي ستيفن يقراه قبل النوم." }),
  fuIt("cup_water", "cup", "كوب ماء", "#e8f4fa", 1, { c2: "#8ac8f0", kind: "cup", info: "كوب ماء فوق الجرار. يتعبى كل يوم." })
);
// المكتب
IT.deskS = [].concat(
  fuIt("st_phones", "phones", "سماعات رأس سماوية (ستيفن)", SKY, 1),
  fuIt("st_nb_code", "notebook", "دفتر البرمجة (ستيفن)", "#3a5a8a", 1, { c2: W_ }),
  fuIt("st_nb_idea", "notebook", "دفتر الأفكار (ستيفن)", "#e8b84a", 1, { c2: W_ }),
  fuIt("st_nb_hr", "notebook", "دفتر حقوق الإنسان (ستيفن)", "#5a9a6a", 1, { c2: W_ }),
  fuIt("st_milk", "cup", "كوب حليب فارغ (ستيفن)", W_, 1, { c2: "#f4f0e8", info: "يغسله كل مساء." }),
  fuIt("st_rose", "photo", "صورة وردة بإطار أبيض", W_, 1, { c2: "#d83a5a" }),
  fuIt("st_org", "organizer", "منظم أقلام خشبي", "#a8784a", 1)
);
IT.deskA = [].concat(
  fuIt("am_papers", "paper", "أوراق جامعية (أمير)", "#f0ece0", 3, { c2: "#8a8ca0", info: "أكوام أوراق ومطبوعات جامعية." }),
  fuIt("am_calc", "calc", "آلة حاسبة علمية (أمير)", "#3a3c44", 1),
  fuIt("am_ruler", "ruler", "مسطرة معدنية (أمير)", "#c8ccd4", 1),
  fuIt("am_pen", "pen", "قلم مبعثر (أمير)", "#2a2a30", 3),
  fuIt("am_tea", "teacup", "كوب شاي (أمير)", "#f4f0e8", 1, { c2: "#b8642a", info: "كوب شاي لا يفرغ أبدًا." }),
  fuIt("tissues", "tissuebox", "علبة مناديل", "#8ac8e8", 1)
);
IT.trash = [].concat(
  fuIt("tr_draft", "crumple", "ورقة مكرمشة (مسودة أمير)", "#f0ece0", 3),
  fuIt("tr_code", "crumple", "مطبوعة كود خاطئة (ستيفن)", "#e8f0f4", 2),
  fuIt("tr_wrap", "wrapper", "غلاف حلوى", "#e84a6a", 2, { c2: "#f0d03a" }),
  fuIt("tr_tissue", "tissue", "منديل مستعمل", "#f4f4f0", 2)
);
// رف الكتب (فوق سرير ستيفن): بني ← سماوي ← أبيض
var BOOKS = [
  ["bk_b1", "#7a4a2a", "رواية: الجريمة والعقاب"], ["bk_b2", "#8a5a36", "رواية: البؤساء"], ["bk_b3", "#6a3e24", "تاريخ الأديان"],
  ["bk_b4", "#9a6a40", "مدخل إلى المنطق"], ["bk_b5", "#5a3a22", "رواية: الأمير الصغير"], ["bk_b6", "#a8784a", "مقارنة الأديان"],
  ["bk_s1", "#7ab8e0", "مدخل إلى علم النفس"], ["bk_s2", "#5a9ad0", "أساسيات البرمجة"], ["bk_s3", "#8ac8f0", "هياكل البيانات"],
  ["bk_s4", "#6aa8d8", "علم النفس الاجتماعي"], ["bk_s5", "#4a8ac8", "شبكات الحاسوب"], ["bk_s6", "#9ad0f0", "تعلّم جافاسكربت"],
  ["bk_w1", "#f4f2ea", "الطبخ المنزلي"], ["bk_w2", "#ece8dc", "صحة الغذاء"], ["bk_w3", "#f8f6f0", "دليل العناية بالبشرة"],
  ["bk_w4", "#e8e4d8", "الأعشاب والزيوت"], ["bk_w5", "#f0ece0", "وصفات صحية"], ["bk_w6", "#faf8f2", "علم الجلد للمبتدئين"]
];
IT.books = [];
BOOKS.forEach(function (b) { IT.books = IT.books.concat(fuIt(b[0], "book", "كتاب: " + b[2], b[1], 1, { c2: b[1].charAt(1) == "f" || b[1].charAt(1) == "e" ? "#8a7a5a" : "#e8d8a8", kind: "book" })); });
IT.underS = [].concat(
  fuIt("old_book", "book", "كتاب قديم", "#9a8a6a", 3, { c2: "#5a4a3a", kind: "book", info: "من الصندوق البلاستيكي تحت سرير ستيفن." }),
  fuIt("old_nb", "notebook", "دفتر قديم", "#c8b890", 3, { c2: "#8a7a5a", info: "دفاتر مدرسية قديمة لستيفن." })
);
IT.underA = [].concat(
  fuIt("am_suitcase", "suitcase", "حقيبة سفر صغيرة قديمة (أمير)", "#5a4a3a", 1, { size: 7 }),
  fuIt("am_shoebox", "shoebox", "صندوق أحذية (أمير)", "#c89a5a", 1)
);
IT.shelfA = [].concat(
  fuIt("am_book1", "book", "كتاب جامعي: التفاضل والتكامل", "#3a4a7a", 1, { c2: "#e8e0c8", kind: "book" }),
  fuIt("am_book2", "book", "كتاب جامعي: الفيزياء العامة", "#7a2a2a", 1, { c2: "#e8e0c8", kind: "book" }),
  fuIt("am_book3", "book", "كتاب جامعي: الجبر الخطي", "#2a5a4a", 1, { c2: "#e8e0c8", kind: "book" }),
  fuIt("am_book4", "book", "كتاب جامعي: الإحصاء", "#5a5a62", 1, { c2: "#e8e0c8", kind: "book" })
);
IT.hanger = [].concat(
  fuIt("st_bag", "bag", "حقيبة ستيفن البنية", "#8a5a36", 1),
  fuIt("am_bag", "bag", "حقيبة أمير السوداء", "#26262c", 1)
);
IT.sill = fuIt("spray", "spray", "رشاش ماء أزرق صغير", "#3a8ad8", 1, { info: "يسقي فيه ستيفن أصصه كل صباح." });
IT.bedS = { pw: fuIt("pillow_w", "pillow", "وسادة بغطاء أبيض", "#f4f2ea", 1, { kind: "pillow" }), pb: fuIt("pillow_b", "pillow", "وسادة بغطاء بني", "#9a6a44", 1, { kind: "pillow" }),
  duvet: fuIt("duvet_w", "duvet", "لحاف أبيض سميك", "#f6f4ee", 1, { kind: "blanket", c2: "#dcd8cc", info: "لحاف قطن محشو، ثقيل ودافي." }),
  foot: fuIt("blanket_br", "blanket", "بطانية بنية صغيرة", "#8a5a3a", 1, { kind: "blanket", c2: "#b88a5a" }) };
IT.bedA = { pw: fuIt("pillow_aw", "pillow", "وسادة أمير البيضاء", "#eeeee6", 1, { kind: "pillow" }),
  foot: fuIt("blanket_navy", "blanket", "بطانية كحلية (أمير)", "#26305a", 1, { kind: "blanket", c2: "#3a4a7a", info: "يطويها أمير بدقة كل صباح." }) };
function fuCol(id) { var d = PKDEF[id], p = d && PK[d.item]; return p && p.fu ? p.fu.c : "#888"; }
function fuCol2(id) { var d = PKDEF[id], p = d && PK[d.item]; return p && p.fu ? (p.fu.c2 || shade(p.fu.c, -0.25)) : "#666"; }
function fuK(id) { var d = PKDEF[id], p = d && PK[d.item]; return p ? p.kind : ""; }

// ---------- أدوات الرسم البكسلي ----------
function fR(g, x, y, w, h, c) { if (w <= 0 || h <= 0) return; g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
function fP(g, x, y, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), 1, 1); }
function fEl(g, cx, cy, rx, ry, c) { // قرص بيضاوي بكسلي
  for (var y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
    var t = 1 - Math.pow((y + 0.5 - cy) / ry, 2); if (t < 0) continue;
    var hw = rx * Math.sqrt(t); fR(g, Math.round(cx - hw), y, Math.round(cx + hw) - Math.round(cx - hw), 1, c);
  }
}
function fLine(g, x0, y0, x1, y1, c) { var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) | 0; for (var i = 0; i <= n; i++) fP(g, x0 + (x1 - x0) * i / (n || 1), y0 + (y1 - y0) * i / (n || 1), c); }
// خشب: لون + عروق (vert = العروق طولية)
function fWood(g, x, y, w, h, c, rng, vert) {
  fR(g, x, y, w, h, c);
  var n = Math.max(2, (w * h) / 22 | 0), dk = shade(c, -0.09), lt = shade(c, 0.07);
  for (var i = 0; i < n; i++) {
    var L = 3 + (rng() * 9 | 0), gx = x + (rng() * w | 0), gy = y + (rng() * h | 0), cc = rng() < 0.6 ? dk : lt;
    if (vert) fR(g, gx, gy, 1, Math.min(L, y + h - gy), cc); else fR(g, gx, gy, Math.min(L, x + w - gx), 1, cc);
  }
}
// حدود داكنة بكسلية + شفافية حادة (نفس أسلوب أثاث الساحات)
function fuOutline(cv) {
  var g = cv.getContext("2d"), W = cv.width, H = cv.height, im = g.getImageData(0, 0, W, H), D = im.data, x, y, p;
  for (p = 3; p < D.length; p += 4) D[p] = D[p] > 60 ? 255 : 0;
  function A(x, y) { return x >= 0 && y >= 0 && x < W && y < H && D[(y * W + x) * 4 + 3] > 0; }
  var out = new Uint8ClampedArray(D);
  for (y = 0; y < H; y++) for (x = 0; x < W; x++) if (!A(x, y)) {
    var best = -1, bl = 999;
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { if (A(x + d[0], y + d[1])) { var q = ((y + d[1]) * W + x + d[0]) * 4, l = D[q] + D[q + 1] + D[q + 2]; if (l < bl) { bl = l; best = q; } } });
    if (best >= 0) { var o = (y * W + x) * 4; out[o] = D[best] * 0.3 + 12; out[o + 1] = D[best + 1] * 0.28 + 10; out[o + 2] = D[best + 2] * 0.32 + 14; out[o + 3] = 255; }
  }
  g.putImageData(new ImageData(out, W, H), 0, 0);
  return cv;
}

// ---------- أيقونات الأغراض (16×16) ----------
var FUICO = {};
function fuIcon(key) {
  var p = PK[key]; if (!p || !p.fu) return null;
  var ck = key; if (FUICO[ck]) return FUICO[ck];
  var c = mk(18, 18), g = c.getContext("2d"); g.translate(1, 1);
  fuIconPaint(g, p.fu.k, p.fu.c, p.fu.c2 || shade(p.fu.c, -0.25), mul(hs(key)));
  g.setTransform(1, 0, 0, 1, 0, 0);
  return (FUICO[ck] = fuOutline(c));
}
function fuIconPaint(g, k, c, c2, rng) {
  var d = shade(c, -0.22), l = shade(c, 0.18), dd = shade(c, -0.4);
  function R(x, y, w, h, cc) { fR(g, x, y, w, h, cc); }
  function P(x, y, cc) { fP(g, x, y, cc); }
  if (k == "shirt" || k == "pajama" || k == "blazer" || k == "jacket") {
    R(3, 3, 10, 11, c); R(0, 4, 3, 7, c); R(13, 4, 3, 7, c); R(0, 10, 3, 1, d); R(13, 10, 3, 1, d);
    R(6, 2, 4, 2, l); P(7, 4, d); P(8, 4, d); R(3, 13, 10, 1, d); R(12, 4, 1, 9, d);
    if (k == "pajama") for (var i = 4; i < 13; i += 2) R(3, i, 10, 1, c2);
    if (k == "shirt" || k == "pajama") for (var j = 5; j < 13; j += 2) P(8, j, dd);
    if (k == "blazer") { R(6, 3, 4, 6, "#f4f2ea"); P(7, 5, "#24305a"); P(7, 6, "#24305a"); P(7, 7, "#24305a"); R(5, 3, 1, 7, d); R(10, 3, 1, 7, d); P(9, 10, dd); P(9, 12, dd); }
    if (k == "jacket") { R(8, 3, 1, 11, dd); R(6, 3, 1, 4, l); R(10, 3, 1, 4, l); R(4, 9, 3, 1, d); R(10, 9, 3, 1, d); }
  } else if (k == "tee" || k == "vest") {
    if (k == "vest") { R(4, 2, 8, 12, c); R(6, 2, 4, 3, "rgba(0,0,0,0)"); g.clearRect(6, 2, 4, 3); R(4, 13, 8, 1, d); R(11, 4, 1, 9, d); }
    else { R(3, 3, 10, 11, c); R(1, 3, 2, 4, c); R(13, 3, 2, 4, c); R(6, 2, 4, 2, d); g.clearRect(7, 2, 2, 1); R(3, 13, 10, 1, d); R(12, 4, 1, 9, d); R(1, 6, 2, 1, d); R(13, 6, 2, 1, d); }
  } else if (k == "sweater" || k == "hoodie") {
    R(3, 3, 10, 11, c); R(0, 4, 3, 9, c); R(13, 4, 3, 9, c); R(0, 12, 3, 1, d); R(13, 12, 3, 1, d); R(3, 12, 10, 2, d);
    for (var q = 4; q < 12; q += 2) R(4, q, 8, 1, shade(c, -0.06));
    if (k == "hoodie") { R(5, 0, 6, 4, d); R(6, 1, 4, 2, dd); R(8, 4, 1, 9, "#d8d8d0"); }
    else R(6, 2, 4, 2, l);
  } else if (k == "pants") {
    R(3, 1, 10, 4, c); R(3, 5, 4, 10, c); R(9, 5, 4, 10, c); R(3, 1, 10, 1, d); R(6, 5, 1, 10, d); R(12, 5, 1, 10, d); R(3, 14, 4, 1, d); R(9, 14, 4, 1, d); P(8, 2, "#d8b860");
  } else if (k == "under") {
    R(2, 4, 12, 3, c); R(2, 7, 4, 4, c); R(10, 7, 4, 4, c); R(5, 7, 6, 2, c); R(6, 9, 4, 2, c); R(2, 4, 12, 1, l); R(2, 10, 4, 1, d); R(10, 10, 4, 1, d); R(6, 10, 4, 1, d);
  } else if (k == "scarf") {
    R(2, 1, 4, 13, c); R(10, 1, 4, 13, c); R(2, 1, 12, 4, c); R(2, 1, 12, 1, l); for (var s = 2; s < 14; s += 2) { P(s, 14, d); } R(5, 5, 1, 9, d); R(13, 5, 1, 9, d);
  } else if (k == "tie") {
    R(6, 1, 4, 3, c); R(7, 4, 2, 2, c); R(6, 6, 4, 6, c); R(7, 12, 2, 2, c); R(9, 6, 1, 6, d); P(7, 2, l); for (var t = 7; t < 12; t += 2) P(7, t, l);
  } else if (k == "socks") {
    R(2, 1, 4, 9, c); R(2, 9, 7, 4, c); R(9, 2, 4, 8, shade(c, -0.08)); R(9, 9, 6, 4, shade(c, -0.08)); R(2, 1, 4, 2, l); R(9, 2, 4, 2, l); R(5, 1, 1, 9, d); R(12, 2, 1, 8, d);
  } else if (k == "sneaker" || k == "shoe") {
    R(1, 7, 13, 5, c); R(1, 5, 7, 3, c); R(1, 11, 14, 2, k == "sneaker" ? "#f4f4f0" : dd); R(1, 7, 13, 1, l); R(9, 8, 4, 1, d);
    if (k == "sneaker") { R(4, 6, 3, 1, c2); P(5, 8, c2); P(7, 8, c2); R(1, 12, 14, 1, "#c8c8c0"); } else { R(10, 7, 3, 2, l); R(12, 10, 3, 1, dd); }
  } else if (k == "sandal") {
    R(1, 10, 14, 3, shade(c, -0.15)); R(1, 10, 14, 1, l); R(4, 6, 3, 5, c); R(9, 6, 3, 5, c); R(3, 6, 10, 1, d);
  } else if (k == "book") {
    R(3, 1, 10, 14, c); R(3, 1, 2, 14, d); R(5, 2, 7, 12, c); R(13, 2, 1, 13, "#f4f0e4"); R(4, 15, 10, 1, "#e8e0cc"); R(6, 4, 5, 2, c2); R(6, 8, 5, 1, c2); R(6, 10, 4, 1, c2);
  } else if (k == "notebook") {
    R(3, 1, 11, 14, c); R(5, 3, 7, 3, c2); for (var r2 = 2; r2 < 15; r2 += 2) { P(2, r2, "#c8c8d0"); P(3, r2, "#5a5a62"); } R(13, 1, 1, 14, d);
  } else if (k == "paper") {
    R(2, 3, 12, 11, "#e8e4d8"); R(3, 2, 11, 11, c); R(3, 2, 11, 1, "#ffffff"); for (var r3 = 4; r3 < 12; r3 += 2) R(5, r3, 7 - (r3 % 4 ? 2 : 0), 1, c2 || "#9a9ca8");
  } else if (k == "crumple" || k == "tissue") {
    fEl(g, 8, 9, 6, 5, c); fEl(g, 7, 8, 3, 2, shade(c, 0.1)); P(5, 10, shade(c, -0.2)); P(10, 7, shade(c, -0.2)); P(9, 11, shade(c, -0.25)); P(6, 6, shade(c, -0.15));
    if (k == "crumple") { P(7, 10, "#7a7c88"); P(9, 9, "#7a7c88"); }
  } else if (k == "wrapper") {
    R(5, 6, 6, 5, c); fEl(g, 3, 8.5, 2, 2.5, c2); fEl(g, 13, 8.5, 2, 2.5, c2); R(5, 6, 6, 1, l); R(7, 8, 2, 1, "#ffffff");
  } else if (k == "tissuebox") {
    R(2, 6, 12, 8, c); R(2, 6, 12, 1, l); R(5, 7, 6, 2, d); fEl(g, 8, 5, 3, 2.5, "#f8f8f4"); P(7, 3, "#ffffff"); R(2, 13, 12, 1, d);
  } else if (k == "dropper") {
    R(5, 6, 6, 9, c); R(5, 6, 6, 1, l); R(6, 3, 4, 3, "#2a2a30"); R(7, 0, 2, 3, "#e8e8e0"); R(6, 9, 4, 3, c2); R(10, 7, 1, 8, d);
  } else if (k == "oil") {
    R(5, 5, 6, 10, c); R(6, 2, 4, 3, "#e8e8e0"); R(5, 5, 6, 1, l); R(6, 8, 4, 4, c2); R(10, 6, 1, 9, d);
  } else if (k == "jar") {
    R(3, 6, 10, 8, c); R(3, 4, 10, 3, c2); R(3, 4, 10, 1, shade(c2, 0.2)); R(3, 6, 10, 1, l); R(5, 9, 6, 2, shade(c, -0.15)); R(12, 7, 1, 7, d);
  } else if (k == "tube") {
    R(4, 2, 8, 9, c); R(5, 11, 6, 2, c); R(6, 13, 4, 2, c2); R(4, 2, 8, 1, dd); R(5, 5, 6, 3, c2); R(11, 3, 1, 9, d);
  } else if (k == "mask") {
    R(2, 2, 12, 12, c); R(2, 2, 12, 1, l); fEl(g, 8, 8, 3.5, 3.5, c2); P(7, 7, "#ffffff"); R(2, 13, 12, 1, d); R(13, 2, 1, 12, d);
  } else if (k == "pen") {
    for (var u = 0; u < 11; u++) { R(2 + u, 13 - u, 2, 2, u < 2 ? "#e8e8e0" : c); } P(1, 14, "#2a2a30"); R(12, 2, 2, 2, d);
  } else if (k == "penbox") {
    R(2, 6, 12, 8, "#e8e4d8"); R(2, 6, 12, 1, "#ffffff"); for (var v = 0; v < 5; v++) R(3 + v * 2, 2 + (v % 2), 1, 5, [c, "#d83a3a", "#2a2a30", c, "#3ab85a"][v]); R(2, 9, 12, 2, c);
  } else if (k == "smallbox") {
    R(3, 5, 10, 8, c); R(3, 5, 10, 2, shade(c, 0.15)); R(5, 8, 6, 3, c2); R(3, 12, 10, 1, d);
  } else if (k == "stapler") {
    R(1, 6, 14, 3, c); R(1, 10, 14, 3, "#3a3a42"); R(1, 6, 14, 1, l); R(13, 8, 2, 3, "#8a8a92");
  } else if (k == "scissors") {
    fEl(g, 4, 11, 2.5, 2.5, c); fEl(g, 4, 11, 1, 1, "rgba(0,0,0,0)"); g.clearRect(3, 10, 2, 2); fEl(g, 9, 12, 2.5, 2.5, c); g.clearRect(8, 11, 2, 2);
    fLine(g, 5, 9, 14, 2, "#c8ccd4"); fLine(g, 8, 10, 14, 3, "#a8acb4");
  } else if (k == "blanket" || k == "duvet") {
    R(1, 5, 14, 9, c); R(1, 5, 14, 2, l); R(1, 9, 14, 1, d); R(1, 13, 14, 1, dd); R(14, 5, 1, 9, d);
    if (k == "duvet") { R(1, 4, 14, 2, shade(c, 0.05)); for (var z = 3; z < 14; z += 4) R(z, 6, 1, 7, shade(c, -0.08)); }
    else { R(1, 7, 14, 1, c2); R(1, 11, 14, 1, c2); }
  } else if (k == "pillow") {
    R(1, 4, 14, 9, c); R(2, 3, 12, 1, c); R(2, 13, 12, 1, d); R(1, 4, 14, 2, l); R(4, 7, 8, 1, shade(c, -0.07)); P(1, 4, "rgba(0,0,0,0)"); g.clearRect(1, 3, 1, 1);
  } else if (k == "bag" || k == "backpack") {
    if (k == "bag") { R(2, 6, 12, 8, c); R(2, 6, 12, 1, l); R(4, 1, 1, 6, d); R(11, 1, 1, 6, d); R(4, 1, 8, 1, d); R(2, 9, 12, 1, d); R(7, 9, 2, 2, "#d8b860"); }
    else { R(3, 3, 10, 11, c); R(4, 1, 8, 3, c); R(5, 8, 6, 5, shade(c, -0.12)); R(5, 8, 6, 1, l); R(3, 3, 10, 1, l); R(7, 9, 2, 1, "#c8c8c0"); R(12, 4, 1, 10, d); }
  } else if (k == "prayer") {
    R(2, 3, 12, 10, c); R(3, 4, 10, 8, c2); R(4, 5, 8, 6, c); fEl(g, 8, 6, 2, 1.5, c2); R(2, 12, 12, 1, d);
  } else if (k == "cup" || k == "teacup") {
    if (k == "teacup") { fEl(g, 8, 13, 7, 2, "#e8e4d8"); R(4, 5, 8, 8, "rgba(220,230,235,0.9)"); R(5, 6, 6, 6, c2); R(4, 5, 8, 1, "#ffffff"); R(12, 7, 2, 3, "#d8d8d0"); }
    else { R(3, 4, 9, 10, c); R(3, 4, 9, 2, c2); R(3, 13, 9, 1, d); R(12, 6, 2, 1, c); R(13, 6, 1, 5, c); R(12, 10, 2, 1, c); R(4, 6, 1, 6, "#ffffff"); }
  } else if (k == "phones") {
    for (var a = 0; a <= 12; a++) { var ax = 2 + a, ay = 8 - Math.round(Math.sin(a / 12 * Math.PI) * 6); R(ax, ay, 1, 2, c); }
    R(1, 8, 3, 6, c); R(12, 8, 3, 6, c); R(1, 8, 3, 1, l); R(12, 8, 3, 1, l); R(2, 10, 1, 3, "#3a3a42"); R(13, 10, 1, 3, "#3a3a42");
  } else if (k == "calc") {
    R(3, 1, 10, 14, c); R(4, 2, 8, 3, "#a8c8a0"); R(5, 3, 5, 1, "#3a4a3a"); for (var by = 6; by < 14; by += 2) for (var bx = 4; bx < 12; bx += 2) P(bx, by, by == 6 && bx == 10 ? "#d85a3a" : "#c8c8d0");
  } else if (k == "ruler") {
    R(1, 6, 14, 4, c); R(1, 6, 14, 1, "#ffffff"); for (var m = 2; m < 15; m += 2) R(m, 9, 1, m % 4 ? 1 : 2, "#5a5c64"); R(1, 9, 14, 1, shade(c, -0.3));
  } else if (k == "photo") {
    R(3, 2, 10, 12, c); R(5, 4, 6, 8, "#e8f0e0"); fEl(g, 8, 6.5, 2, 1.7, c2); P(8, 6, shade(c2, 0.3)); R(8, 8, 1, 3, "#3a8a3a"); P(7, 9, "#4aa84a"); R(11, 13, 2, 2, "#c8c8c0");
  } else if (k == "organizer") {
    R(4, 7, 8, 8, c); R(4, 7, 8, 1, l); R(11, 7, 1, 8, d); R(5, 2, 1, 6, "#2a4ad8"); R(7, 1, 1, 7, "#d83a3a"); R(9, 3, 1, 5, "#2a2a30"); P(10, 2, "#f0d03a"); R(10, 3, 1, 4, "#f0d03a");
  } else if (k == "spray") {
    R(4, 6, 7, 9, c); R(4, 6, 7, 1, l); R(6, 3, 3, 3, "#f4f4f0"); R(9, 3, 4, 2, "#f4f4f0"); R(5, 2, 4, 1, "#e8e8e0"); R(5, 9, 5, 3, shade(c, 0.25)); R(10, 7, 1, 8, d);
  } else if (k == "suitcase") {
    R(1, 4, 14, 10, c); R(1, 4, 14, 1, l); R(5, 1, 6, 1, "#2a2a30"); R(5, 1, 1, 3, "#2a2a30"); R(10, 1, 1, 3, "#2a2a30"); R(4, 4, 1, 10, "#8a6a4a"); R(11, 4, 1, 10, "#8a6a4a"); R(7, 8, 2, 2, "#d8b860");
  } else if (k == "shoebox") {
    R(1, 5, 14, 9, c); R(1, 4, 14, 3, shade(c, 0.12)); R(1, 4, 14, 1, l); R(5, 9, 6, 3, "#f4f0e4"); R(1, 13, 14, 1, d);
  } else { R(3, 3, 10, 10, c); R(3, 3, 10, 1, l); }
}

// ---------- الحاويات (أماكن الأغراض داخل الأثاث) ----------
//   FUC[id] = { n: الاسم، s: [ { n: اسم القسم، a: نوع الأغراض المقبولة، slots: [...] } ] }
function fuCt(id, n, secs) {
  FUC[id] = { id: id, n: n, s: secs.map(function (q) { var sl = (q[2] || []).slice(); while (sl.length < (q[3] || sl.length)) sl.push(null); return { n: q[0], a: q[1] || null, slots: sl, def: sl.slice() }; }) };
  return FUC[id];
}
fuCt("ward", "الخزانة المشتركة", [
  ["ستيفن · معلّق", "wear", IT.stHang, 16], ["ستيفن · مطوي على الرفوف", "wear", IT.stFold, 12],
  ["أمير · معلّق", "wear", IT.amHang, 11], ["أمير · مطوي", "wear", IT.amFold, 7],
  ["الأرضية السفلية · صناديق الأحذية", "shoe", IT.shoes, 7], ["الرف العلوي المشترك", null, IT.top, 7]
]);
fuCt("drs1", "الدرج الأول: عناية ستيفن بالبشرة", [["الدرج الأول", null, IT.d1, 14]]);
fuCt("drs2", "الدرج الثاني: جوارب وملابس نوم", [["ستيفن", "wear", IT.d2.slice(0, 15), 18], ["أمير", "wear", IT.d2.slice(15), 14]]);
fuCt("drs3", "الدرج الثالث: أغراض عشوائية", [["الدرج الثالث", null, IT.d3, 16]]);
fuCt("drtop", "فوق الجرار", [["فوق الجرار", null, IT.dtop, 4]]);
fuCt("desk", "المكتب", [["جهة ستيفن", null, IT.deskS, 9], ["جهة أمير", null, IT.deskA, 10]]);
fuCt("trash", "سلة المهملات", [["داخل السلة", null, IT.trash, 18]]);
fuCt("books", "رف الكتب", [["المستوى الأول (بني)", "book", IT.books.slice(0, 6), 8], ["المستوى الثاني (سماوي)", "book", IT.books.slice(6, 12), 8], ["المستوى الثالث (أبيض)", "book", IT.books.slice(12), 8]]);
fuCt("shelfA", "رف أمير", [["كتب أمير الجامعية", "book", IT.shelfA, 6]]);
fuCt("hang", "العلّاقة خلف الباب", [["العلّاقة", "bag", IT.hanger, 4]]);
fuCt("sill", "عتبة النافذة", [["جنب الأصص", null, IT.sill, 3]]);
fuCt("bedS", "سرير ستيفن", [["الوسائد", "pillow", IT.bedS.pw.concat(IT.bedS.pb), 2], ["الغطاء", "blanket", IT.bedS.duvet, 1], ["عند القدمين", "blanket", IT.bedS.foot, 1], ["تحت السرير · الصندوق الشفاف", null, IT.underS, 9]]);
fuCt("bedA", "سرير أمير", [["الوسائد", "pillow", IT.bedA.pw, 2], ["الغطاء", "blanket", [], 1], ["عند القدمين", "blanket", IT.bedA.foot, 1], ["تحت السرير", null, IT.underA, 5]]);
var FUWEAR = { shirt: 1, tee: 1, vest: 1, sweater: 1, hoodie: 1, jacket: 1, blazer: 1, pants: 1, under: 1, socks: 1, pajama: 1, scarf: 1, tie: 1 };
function fuAccept(sec, id) {
  var k = fuK(id); if (!sec.a) return true;
  if (sec.a == "wear") return !!FUWEAR[k];
  if (sec.a == "shoe") return k == "shoe" || k == "sneaker" || k == "sandal";
  if (sec.a == "bag") return k == "bag" || k == "backpack" || FUWEAR[k];
  return k == sec.a;
}
function fuSlotOf(ct, sec, i) { return FUC[ct].s[sec].slots[i]; }
function fuHas(ct, id) { var c = FUC[ct]; if (!c) return false; for (var s = 0; s < c.s.length; s++) if (c.s[s].slots.indexOf(id) >= 0) return true; return false; }
function fuSecItems(ct, s) { return FUC[ct].s[s].slots; }

// ---------- قطع الأثاث ----------
//   x, y = زاوية القاعدة (وحدات عالم نسبة لزاوية البيت) · w, d = عرض وعمق القاعدة · H = الارتفاع
//   pad = [يسار، يمين، فوق] بالوحدات: رسم يطلع برا القاعدة · hit = ما ينمشى فيه · flat = على الأرض (ما يغطي أحد)
//   wall = "N" معلق على الجدار الشمالي، "S" فوق الجدار الجنوبي، "W" على الجدار الغربي (النافذة)
function fuAdd(o) {
  o.b = o.b || "s4"; o.f = o.f == null ? 1 : o.f; o.pad = o.pad || [0, 0, 0];
  if (o.hit == null) o.hit = !o.flat && !o.wall;
  FU.push(o); FUID[o.id] = o; return o;
}
fuAdd({ id: "bedS", kind: "bed", n: "سرير ستيفن", x: 82, y: 13, w: 17, d: 10, H: 7, head: "W", wood: 1, ct: "bedS", mh: 3 });
fuAdd({ id: "bedA", kind: "bed", n: "سرير أمير", x: 104, y: 63, w: 17, d: 10, H: 6.5, head: "E", wood: 0, ct: "bedA", mh: 3 });
fuAdd({ id: "mat", kind: "mat", n: "سجادة اليوغا", x: 86, y: 10.4, w: 10, d: 2.2, H: 2, hit: false });
fuAdd({ id: "books", kind: "bookshelf", n: "رف الكتب", x: 83, y: 10, w: 22, d: 0, H: 13.5, wall: "N", ct: "books", near: [83, 10, 22, 16] });
fuAdd({ id: "dresser", kind: "dresser", n: "الجرار (خزانة الأدراج)", x: 141, y: 16, w: 9, d: 11, H: 6, pad: [1.5, 0, 0], ct: "drtop" });
fuAdd({ id: "ward", kind: "wardrobe", n: "الخزانة المشتركة", x: 140, y: 31, w: 10, d: 30, H: 14, pad: [2, 0, 0], ct: "ward" });
fuAdd({ id: "desk", kind: "desk", n: "المكتب المشترك", x: 80, y: 29, w: 8, d: 35, H: 5, pad: [0, 0.75, 0], ct: "desk" });
fuAdd({ id: "chairS", kind: "chair", n: "كرسي ستيفن", x: 90, y: 35, w: 6, d: 6, H: 9.5, col: "#d8c49c", frame: "#a8784a", seat: 1, hit: true });
fuAdd({ id: "chairA", kind: "chair", n: "كرسي أمير", x: 90, y: 51, w: 6, d: 6, H: 9.5, col: "#4a4c58", frame: "#6a4a30", seat: 1, hit: true });
fuAdd({ id: "trash", kind: "trash", n: "سلة المهملات", x: 81, y: 66, w: 5, d: 5, H: 6, ct: "trash" });
fuAdd({ id: "hang", kind: "hanger", n: "العلّاقة المعدنية", x: 101, y: 66.5, w: 4, d: 4, H: 15, ct: "hang" });
fuAdd({ id: "rug", kind: "rug", n: "السجادة الكريمية", x: 99, y: 31, w: 32, d: 26, H: 0, flat: 1 });
fuAdd({ id: "win", kind: "window", n: "النافذة والأصص", x: 70, y: 30, w: 10, d: 40, H: 0, wall: "W", ct: "sill", near: [80, 28, 14, 44] });
fuAdd({ id: "shelfA", kind: "shelfA", n: "رف أمير والمنبه", x: 111, y: 76, w: 12, d: 0, H: 0, wall: "S", ct: "shelfA", near: [104, 60, 20, 18] });
fuAdd({ id: "ceil", kind: "ceil", n: "الثريا البيضاء", x: 112, y: 42, w: 6, d: 6, H: 0, wall: "C" });
fuAdd({ id: "switch", kind: "switch", n: "مفتاح النور", x: 101.2, y: 78, w: 1.6, d: 0, H: 0, wall: "S", near: [92, 66, 16, 22] });

// ---------- الرسم ----------
var FSPR = {};
function fuSprite(o, key, paint, wU, hU) { // صورة مخبّأة حسب الحالة
  var k = o.id + ":" + key; if (FSPR[k]) return FSPR[k];
  var c = mk(Math.ceil(wU * FR) + 2, Math.ceil(hU * FR) + 2), g = c.getContext("2d");
  g.translate(1, 1); paint(g, mul(hs(o.id) + 3)); g.setTransform(1, 0, 0, 1, 0, 0);
  return (FSPR[k] = fuOutline(c));
}
function fuClearCache(id) { Object.keys(FSPR).forEach(function (k) { if (k.indexOf(id + ":") == 0) delete FSPR[k]; }); }
function fuBX(o) { return BID[o.b].x; }
function fuBY(o) { return BID[o.b].y; }

// السرير: الرأس جهة الغرب (head = "E" يقلب الرسم)
function fuBedSig(o) {
  var c = FUC[o.ct], occ = fuOcc(o), cov = occ.some(function (q) { return q.cov; });
  return c.s[0].slots.join(",") + "|" + c.s[1].slots.join(",") + "|" + c.s[2].slots.join(",") + "|" + (c.s[3].slots.filter(function (x) { return x; }).length ? 1 : 0) + "|" + (cov ? "C" : "") + occ.length;
}
function fuPaintBed(o, g, rng, mode) { // mode: "base" أو "over" (الغطاء فوق النايمين)
  var W = o.w * FR, D = o.d * FR, HH = o.H * FR, mh = o.mh * FR, top = HH - mh, c = FUC[o.ct], occ = fuOcc(o), cov = occ.some(function (q) { return q.cov; });
  var wood = o.wood ? "#c49866" : null, metal = "#5a5e68", sheet = o.wood ? "#a8d4ee" : "#3e4048", hb = 6, fb = 6, fh = o.wood ? 18 : 16;
  var flip = o.head == "E";
  g.save(); if (flip) { g.translate(W, 0); g.scale(-1, 1); }
  var duv = c.s[1].slots[0], foot = c.s[2].slots[0];
  if (mode == "base") {
    // الهيكل: جانب المرتبة والإطار من قدام
    var fy = HH + D - mh;
    fR(g, hb, fy, W - hb - fb, 5, shade(sheet, -0.12)); fR(g, hb, fy, W - hb - fb, 1, shade(sheet, 0.1));
    if (wood) { fWood(g, hb, fy + 5, W - hb - fb, 5, shade(wood, -0.08), rng); fR(g, hb, fy + 5, W - hb - fb, 1, shade(wood, 0.15)); fR(g, hb, fy + 9, W - hb - fb, 1, shade(wood, -0.3)); }
    else { fR(g, hb, fy + 5, W - hb - fb, 2, metal); fR(g, hb, fy + 5, W - hb - fb, 1, "#8a8e98"); fR(g, hb, fy + 7, W - hb - fb, 3, "#26262c"); }
    // تحت السرير: ظل + أغراض تبان
    fR(g, hb, fy + 10, W - hb - fb, 2, "#2a2420");
    var und = c.s[3].slots.filter(function (x) { return x; });
    if (o.id == "bedS") { fR(g, hb + 14, fy + 9, 22, 3, "rgba(200,226,240,0.9)"); fR(g, hb + 15, fy + 10, 4, 2, "#9a8a6a"); fR(g, hb + 20, fy + 10, 3, 2, "#c8b890"); fR(g, hb + 24, fy + 10, 4, 2, "#5a4a3a"); }
    else {
      if (c.s[3].slots.indexOf(IT.underA[0]) >= 0) fR(g, hb + 8, fy + 9, 16, 3, "#5a4a3a");
      if (c.s[3].slots.indexOf(IT.underA[1]) >= 0) fR(g, hb + 30, fy + 9, 12, 3, "#c89a5a");
    }
    // سطح المرتبة والملاءة
    fR(g, hb, top, W - hb - fb, D, sheet);
    fR(g, hb, top, W - hb - fb, 2, shade(sheet, 0.12)); fR(g, hb, top + D - 2, W - hb - fb, 2, shade(sheet, -0.08));
    for (var i = 0; i < 9; i++) { var wx = hb + 4 + (rng() * (W - hb - fb - 10) | 0), wy = top + 3 + (rng() * (D - 6) | 0); fR(g, wx, wy, 3 + (rng() * 5 | 0), 1, shade(sheet, -0.07)); }
    // الوسائد
    c.s[0].slots.forEach(function (id, k) {
      if (!id) return;
      var pc = fuCol(id), one = c.s[0].slots.filter(function (x) { return x; }).length == 1 && !occ.length;
      var py = one ? top + 4 : top + 2 + k * (D / 2 - 1), ph = one ? D - 8 : D / 2 - 3;
      fR(g, hb + 2, py, 15, ph, pc); fR(g, hb + 3, py - 1, 13, 1, pc); fR(g, hb + 3, py + ph, 13, 1, shade(pc, -0.25));
      fR(g, hb + 2, py, 15, 2, shade(pc, 0.12)); fR(g, hb + 6, py + (ph / 2 | 0), 7, 1, shade(pc, -0.08)); fP(g, hb + 2, py, "rgba(0,0,0,0)");
      fR(g, hb + 16, py + 1, 1, ph - 1, shade(pc, -0.18));
    });
    // الغطاء مفرود (لو ما أحد متغطي فيه)
    if (duv && !cov) fuPaintCover(g, o, duv, hb + 20, top, W - hb - fb - 20, D, []);
    // بطانية مطوية عند القدمين
    if (foot) {
      var bc = fuCol(foot), b2 = fuCol2(foot), fx = W - fb - 15;
      fR(g, fx, top + 3, 13, D - 6, bc); fR(g, fx, top + 3, 13, 2, shade(bc, 0.15)); fR(g, fx, top + 3 + (D - 6) / 2 | 0, 13, 1, shade(bc, -0.22));
      fR(g, fx + 12, top + 3, 1, D - 6, shade(bc, -0.3)); fR(g, fx + 3, top + 3, 1, D - 6, b2); fR(g, fx, top + D - 3, 13, 3, shade(bc, -0.12));
      fR(g, fx, HH + D - mh, 13, 3, shade(bc, -0.12));
    }
    // لوح الرأس
    if (wood) {
      fWood(g, 0, 0, hb, D, shade(wood, 0.08), rng, 1); fR(g, 0, 0, hb, 2, shade(wood, 0.25)); fR(g, hb - 1, 0, 1, D, shade(wood, -0.15));
      fWood(g, 0, D, hb, HH, wood, rng, 1); fR(g, 1, D + 3, hb - 2, HH - 8, shade(wood, -0.12)); fR(g, 1, D + 3, hb - 2, 1, shade(wood, -0.3)); fR(g, 0, D, hb, 1, shade(wood, 0.3));
      fR(g, 0, D + HH - 2, hb, 2, shade(wood, -0.35));
      // لوح القدمين
      fWood(g, W - fb, HH - fh, fb, D, shade(wood, 0.08), rng, 1); fR(g, W - fb, HH - fh, fb, 2, shade(wood, 0.25));
      fWood(g, W - fb, HH - fh + D, fb, fh, wood, rng, 1); fR(g, W - fb + 1, HH - fh + D + 3, fb - 2, fh - 7, shade(wood, -0.12)); fR(g, W - fb, HH - fh + D, fb, 1, shade(wood, 0.3)); fR(g, W - fb, HH + D - 2, fb, 2, shade(wood, -0.35));
    } else {
      [[0, HH - HH, HH], [W - fb, HH - fh, fh]].forEach(function (q, k) {
        var x0 = q[0] + 2, y0 = q[1], h = q[2];
        fR(g, x0, y0, 2, D + h, metal); fR(g, x0, y0, 1, D + h, "#9aa0aa"); // العمود الخلفي + الأمامي متصلين
        for (var s = 4; s < D; s += 4) { fR(g, x0, y0 + s, 2, h - mh + 2, "#4a4e58"); fP(g, x0, y0 + s, "#a8aeb8"); }
        fR(g, x0 - 1, y0, 4, 2, "#7a7e88"); fR(g, x0 - 1, y0 + D, 4, 2, "#7a7e88"); fR(g, x0 - 1, y0 + D + h - 2, 4, 2, "#2a2a30");
        fR(g, x0 - 1, y0 + D + 3, 4, 1, "#7a7e88");
      });
    }
  } else if (duv && cov) {
    var bodies = occ.filter(function (q) { return q.cov; }).map(function (q) { return (fuSpotY(o, q.spot, occ.length) - (o.y - o.H)) * FR; });
    fuPaintCover(g, o, duv, hb + 16, top, W - hb - fb - 16 + 2, D, bodies);
  }
  g.restore();
}
// الغطاء: مفرود على السرير، ولو فيه أحد تحته تطلع انتفاخات مكان الأجسام
function fuPaintCover(g, o, id, x, top, w, D, bodies) {
  var cc = fuCol(id), thick = PK[PKDEF[id].item].fu.k == "duvet";
  var dk = shade(cc, -0.12), lt = shade(cc, 0.1);
  fR(g, x, top - 1, w, D + 1, cc); fR(g, x, top + D, w, thick ? 5 : 3, shade(cc, -0.15)); // يتدلى من الجنب
  fR(g, x, top + D + (thick ? 4 : 2), w, 1, shade(cc, -0.3));
  fR(g, x, top - 1, 4, D + 1, lt); fR(g, x + 4, top - 1, 1, D + 1, dk); // الطية عند الأكتاف
  if (thick) for (var q = x + 9; q < x + w - 2; q += 7) fR(g, q, top, 1, D, shade(cc, -0.06));
  else for (var s = top + 3; s < top + D - 1; s += 5) fR(g, x + 6, s, w - 7, 1, PK[PKDEF[id].item].fu.c2 || dk);
  bodies.forEach(function (by) {
    var cy = Math.round(by);
    fR(g, x + 5, cy - 6, w - 7, 2, lt); fR(g, x + 5, cy + 4, w - 7, 2, dk); fR(g, x + 5, cy - 4, w - 9, 1, shade(cc, 0.14));
    fR(g, x + w - 12, cy - 5, 6, 3, lt); // القدمين
  });
}

// رف الكتب المعلق (الكتب حسب ما في الرف وبترتيبها)
function fuPaintBooks(o, g, rng) {
  var W = o.w * FR, H = o.H * FR, wd = "#9a6a40", c = FUC.books;
  fWood(g, 0, 0, W, 4, shade(wd, 0.12), rng); fR(g, 0, 0, W, 1, shade(wd, 0.3));
  var th = (H - 4) / 3 | 0;
  for (var t = 0; t < 3; t++) {
    var y0 = 4 + t * th, by = y0 + th - 3;
    fR(g, 3, y0, W - 6, th - 3, "#4a3424"); fR(g, 3, y0, W - 6, 2, "#36261a"); // خلفية الرف
    var x = 5;
    c.s[t].slots.forEach(function (id, i) {
      var bw = 5 + (hs(String(id || i)) % 3), bh = th - 6 - (hs(String(id || i) + "h") % 3);
      if (id) {
        var bc = fuCol(id), b2 = fuCol2(id);
        fR(g, x, by - bh, bw, bh, bc); fR(g, x, by - bh, bw, 1, shade(bc, 0.2)); fR(g, x + bw - 1, by - bh, 1, bh, shade(bc, -0.25));
        fR(g, x + 1, by - bh + 2, bw - 2, 1, b2); fR(g, x + 1, by - 4, bw - 2, 1, b2);
      }
      x += bw + 1;
    });
    if (t == 0) { var dx = W - 15; for (var k = 0; k < 4; k++) fR(g, dx + k * 3, by - 9, 1, 9, "#a8acb4"); fR(g, dx - 1, by - 2, 12, 2, "#8a8e96"); fR(g, dx + 1, by - 8, 7, 6, "#f0ece0"); } // حامل مستند معدني
    if (t == 1) { var bx = W - 16; fR(g, bx, by - 8, 12, 8, "#c8a070"); fR(g, bx, by - 8, 12, 2, "#dcb888"); fR(g, bx + 3, by - 5, 6, 2, "#8a6a40"); } // صندوق كتب صغير
    fWood(g, 0, by, W, 3, wd, rng); fR(g, 0, by, W, 1, shade(wd, 0.25)); fR(g, 0, by + 2, W, 1, shade(wd, -0.3));
  }
  fR(g, 0, 0, 3, H, shade(wd, -0.05)); fR(g, W - 3, 0, 3, H, shade(wd, -0.12)); fR(g, 0, 0, 1, H, shade(wd, 0.2));
}
// الجرار الأبيض (3 أدراج) + المصباح الليلي والكتاب والكوب فوقه
function fuPaintDresser(o, g, rng) {
  var P = o.pad[0] * FR, W = o.w * FR, D = o.d * FR, HH = o.H * FR, wc = "#f2eee4", c = FUC.drtop.s[0].slots;
  fR(g, P, 0, W, D, wc); fR(g, P, 0, W, 2, "#ffffff"); fR(g, P + W - 2, 0, 2, D, "#d8d2c4"); fR(g, P, D - 1, W, 1, "#d0cabc");
  fR(g, P, D, W, HH, "#e4dfd2"); fR(g, P, D, W, 1, "#ffffff"); fR(g, P, D + HH - 3, W, 3, "#b8b2a4");
  // الوجه الغربي: 3 أدراج بمقابض
  fR(g, 0, 3, P, D + HH - 3, "#ebe6da"); fR(g, 0, 3, 1, D + HH - 3, "#ffffff");
  for (var i = 0; i < 3; i++) { var yy = 5 + i * ((D + HH - 10) / 3); fR(g, 1, yy, P - 2, (D + HH - 10) / 3 - 2, "#f6f2e8"); fR(g, 1, yy + (D + HH - 10) / 3 - 3, P - 2, 1, "#c8c2b4"); fR(g, 2, yy + (D + HH - 10) / 6 - 1, 2, 2, "#c8a050"); }
  // المصباح الليلي
  var lx = P + 6, ly = 6;
  fEl(g, lx + 4, ly + 8, 4, 2.5, "#d8d2c4"); fR(g, lx + 3, ly + 3, 2, 5, "#c8c2b4");
  fEl(g, lx + 4, ly + 3, 5, 3.5, FUS.night ? "#ffe6a0" : "#f4ead4"); fEl(g, lx + 4, ly + 2, 3, 1.5, FUS.night ? "#fff8d8" : "#ffffff");
  // الكتاب والكوب
  c.forEach(function (id, k) {
    if (!id) return; var px = P + 6 + (k % 2) * 16, py = 18 + (k >> 1) * 13;
    if (fuK(id) == "cup") { fEl(g, px + 4, py + 4, 4, 4, "#e8f4fa"); fEl(g, px + 4, py + 4, 3, 3, FUS.cup ? "#8ac8f0" : "#d8e8f0"); fP(g, px + 2, py + 2, "#ffffff"); }
    else if (fuK(id) == "book") { var bc = fuCol(id); fR(g, px, py, 12, 9, bc); fR(g, px, py, 12, 1, shade(bc, 0.2)); fR(g, px + 11, py, 1, 9, "#f4f0e4"); fR(g, px + 2, py + 3, 7, 1, fuCol2(id)); }
    else fuIconAt(g, id, px, py, 12);
  });
}
function fuIconAt(g, id, x, y, sz) { var ic = fuIcon(PKDEF[id].item); if (ic) g.drawImage(ic, x, y, sz, sz); }
// الخزانة المشتركة (بيج، بابين، مرآة طويلة على الباب الأيسر)
function fuPaintWard(o, g, rng) {
  var P = o.pad[0] * FR, W = o.w * FR, D = o.d * FR, HH = o.H * FR, wc = "#dcc6a0";
  fWood(g, P, 0, W, D, shade(wc, 0.05), rng, 1); fR(g, P, 0, W, 3, shade(wc, 0.18)); fR(g, P + W - 3, 0, 3, D, shade(wc, -0.12)); fR(g, P, D - 2, W, 2, shade(wc, -0.18));
  fR(g, P + 4, 4, W - 8, D - 8, shade(wc, 0.0)); fR(g, P + 4, 4, W - 8, 1, shade(wc, -0.1));
  fWood(g, P, D, W, HH, shade(wc, -0.06), rng, 1); fR(g, P, D, W, 2, shade(wc, 0.2)); fR(g, P, D + HH - 4, W, 4, shade(wc, -0.32));
  fR(g, P + 4, D + 5, W - 8, HH - 12, shade(wc, -0.1)); fR(g, P + 4, D + 5, W - 8, 1, shade(wc, -0.25));
  // الوجه الغربي: الباب الأيسر بمرآة (جهة ستيفن، الشمال) والأيمن (جهة أمير)
  var fh = D + HH, mid = fh / 2 | 0;
  fR(g, 0, 4, P, fh - 4, shade(wc, -0.02)); fR(g, 0, 4, 1, fh - 4, shade(wc, 0.25));
  fR(g, 1, 10, P - 2, mid - 16, "#b8d8ea"); fR(g, 1, 10, P - 2, 2, "#e8f6ff"); for (var k = 0; k < 4; k++) fP(g, 1 + (k % 2), 18 + k * 5, "#ffffff"); fR(g, P - 2, 10, 1, mid - 16, "#8ab0c8");
  fR(g, 0, mid - 1, P, 2, shade(wc, -0.3));
  fR(g, 1, mid + 6, P - 2, fh - mid - 16, shade(wc, -0.07)); fR(g, 1, mid + 6, P - 2, 1, shade(wc, -0.2));
  fR(g, 2, mid - 6, 3, 2, "#c8a050"); fR(g, 2, mid + 3, 3, 2, "#c8a050");
  fR(g, 0, fh - 4, P, 4, shade(wc, -0.35));
}
// المكتب: كل غرض يُرسم بمكانه لو موجود، والأغراض الغريبة بأماكن فاضية
var FU_DESKPOS = {};
function fuPaintDesk(o, g, rng) {
  var W = o.w * FR, D = o.d * FR, HH = o.H * FR, wd = "#9a6a42", ds = FUC.desk.s, all = ds[0].slots.concat(ds[1].slots);
  function has(id) { return all.indexOf(id) >= 0; }
  fWood(g, 0, 0, W, D, wd, rng, 0); fR(g, 0, 0, W, 1, shade(wd, 0.25)); fR(g, W - 1, 0, 1, D, shade(wd, 0.12));
  for (var y = 9; y < D; y += 12) fR(g, 0, y, W, 1, shade(wd, -0.07));
  fR(g, W, 2, 3, D, shade(wd, -0.25)); fR(g, W, D - 2, 3, HH, "#2e2218"); // الحافة الشرقية + الرجل
  fWood(g, 0, D, W, 4, shade(wd, -0.1), rng); fR(g, 0, D, W, 1, shade(wd, 0.2)); // سماكة سطح المكتب
  fR(g, 1, D + 4, 3, HH - 4, "#5a3e26"); fR(g, W - 4, D + 4, 3, HH - 4, "#5a3e26"); fR(g, 4, D + 4, W - 8, 3, "#3a2a1c");
  // --- جهة ستيفن ---
  // مصباح المكتب الأبيض
  fEl(g, 6, 9, 3.5, 2.5, "#e8e6e0"); fLine(g, 6, 8, 12, 3, "#d8d6d0"); fEl(g, 14, 4, 4.5, 3, FUS.lampS ? "#fff2b0" : "#f4f2ec"); fEl(g, 14, 4, 2, 1.2, FUS.lampS ? "#fffbe0" : "#ffffff");
  // الشاشة 24 بوصة (تواجه الشرق) والقاعدة
  fR(g, 8, 26, 5, 10, "#3a3a42"); fR(g, 8, 26, 5, 1, "#5a5a64");
  fR(g, 2, 13, 4, 36, "#1e1e24"); fR(g, 2, 13, 4, 1, "#4a4a54"); fR(g, 5, 14, 2, 34, FUS.pc ? "#9ae0ff" : "#2a3040"); if (FUS.pc) { fR(g, 6, 16, 1, 6, "#ffffff"); fR(g, 6, 26, 1, 10, "#d8f4ff"); }
  // لوحة المفاتيح والفأرة
  fR(g, 14, 16, 6, 28, "#f2f2ee"); fR(g, 14, 16, 6, 1, "#ffffff"); for (var ky = 18; ky < 42; ky += 2) for (var kx = 15; kx < 19; kx += 2) fP(g, kx, ky, "#d0d0cc");
  fR(g, 12, 47, 10, 10, "#5a6070"); fEl(g, 17, 52, 2, 3, "#f6f6f2"); fP(g, 17, 50, "#c8c8c4");
  var pos = { st_phones: [22, 4, 10], st_nb_code: [22, 18, 10], st_nb_idea: [23, 27, 10], st_nb_hr: [22, 36, 10], st_org: [24, 47, 8], st_milk: [24, 57, 7], st_rose: [1, 52, 8], tissues: [13, 62, 9] };
  // --- المشترك: مشترك كهرباء وكابلات ---
  fR(g, 2, 66, 9, 4, "#e8e8e4"); for (var pk = 0; pk < 3; pk++) fP(g, 3 + pk * 3, 67, "#3a3a42"); fLine(g, 6, 66, 9, 46, "#2a2a30"); fLine(g, 9, 70, 8, 86, "#2a2a30"); fLine(g, 4, 70, 4, 98, "#d8d8d4");
  // --- جهة أمير ---
  // لابتوب رمادي قديم (الشاشة جهة الغرب، تواجه الشرق)
  fR(g, 9, 84, 13, 22, "#8a8c94"); fR(g, 9, 84, 13, 1, "#b0b2ba"); for (var ly = 87; ly < 100; ly += 2) fR(g, 11, ly, 9, 1, "#6a6c74"); fR(g, 13, 101, 5, 3, "#a0a2aa");
  fR(g, 3, 83, 5, 24, "#6a6c74"); fR(g, 6, 84, 2, 22, FUS.lap ? "#b8e0f8" : "#2e3240"); fR(g, 8, 84, 1, 22, "#4a4c54");
  // مصباح أمير الأسود
  fEl(g, 6, D - 9, 3.5, 2.5, "#2a2a30"); fLine(g, 6, D - 10, 12, D - 15, "#3a3a42"); fEl(g, 14, D - 16, 4.5, 3, FUS.lampA ? "#ffe8a0" : "#2e2e36"); if (FUS.lampA) fEl(g, 14, D - 16, 2, 1.2, "#fff8d8");
  pos.am_papers = [[20, 76, 11], [21, 108, 11], [1, 110, 10]]; pos.am_calc = [23, 92, 9]; pos.am_ruler = [2, 122, 26]; pos.am_pen = [[13, 113, 7], [19, 120, 7], [24, 126, 7]]; pos.am_tea = [23, 101, 8];
  var spare = [[22, 0, 9], [1, 58, 8], [23, 68, 8], [13, 72, 8], [1, 72, 8], [22, 130, 8], [12, 128, 8], [1, 92, 7]], si = 0, used = {};
  all.forEach(function (id) {
    if (!id) return;
    var key = PKDEF[id].item, p = pos[key], n = (used[key] = (used[key] || 0) + 1) - 1;
    if (p && Array.isArray(p[0])) p = p[n];
    if (!p || (p && !Array.isArray(pos[key][0]) && n > 0)) p = spare[si++ % spare.length];
    var k = PK[key].fu.k, x = p[0], yy = p[1], s = p[2], cc = fuCol(id);
    if (k == "paper") { fR(g, x, yy, s, s + 3, "#e4e0d4"); fR(g, x + 1, yy - 1, s, s + 3, cc); for (var q = 1; q < s; q += 2) fR(g, x + 2, yy + q, s - 3 - (q % 3), 1, "#9a9ca8"); }
    else if (k == "ruler") { fR(g, x, yy, s, 2, cc); fR(g, x, yy, s, 1, "#ffffff"); for (var r = 1; r < s; r += 2) fP(g, x + r, yy + 1, "#6a6c74"); }
    else if (k == "pen") { fLine(g, x, yy + 4, x + s - 1, yy, cc); fP(g, x, yy + 4, "#e8e8e0"); }
    else if (k == "notebook") { fR(g, x, yy, s - 1, s - 1, cc); fR(g, x, yy, 1, s - 1, "#c8c8d0"); fR(g, x + 3, yy + 2, s - 6, 2, fuCol2(id)); fR(g, x, yy + s - 2, s - 1, 1, shade(cc, -0.3)); }
    else if (k == "teacup") { fEl(g, x + 4, yy + 4, 4, 4, "#e8e4d8"); fEl(g, x + 4, yy + 4, 2.5, 2.5, FUS.tea ? "#b8642a" : "#e0d8c8"); fP(g, x + 7, yy + 3, "#d8d8d0"); }
    else if (k == "cup") { fEl(g, x + 3, yy + 3, 3.5, 3.5, cc); fEl(g, x + 3, yy + 3, 2.2, 2.2, "#f8f6f0"); fR(g, x + 6, yy + 2, 2, 2, cc); }
    else g.drawImage(fuIcon(key), x, yy, s, s);
  });
}
// الكرسي (يواجه الغرب، المسند جهة الشرق)
function fuPaintChair(o, g, rng) {
  var W = o.w * FR, D = o.d * FR, HH = o.H * FR, sh = 18, sy = HH - sh, fr = o.frame, cu = o.col;
  fR(g, 2, sy + D, 2, sh - 1, shade(fr, -0.2)); fR(g, W - 5, sy + D, 2, sh - 1, shade(fr, -0.2)); // الرجلين القدام
  fR(g, 4, sy + D + 8, W - 9, 1, shade(fr, -0.3));
  fR(g, 1, sy + 3, W - 4, D - 3, cu); fR(g, 1, sy + 3, W - 4, 2, shade(cu, 0.15)); fR(g, 1, sy + D - 2, W - 4, 2, shade(cu, -0.15));
  for (var i = 0; i < 6; i++) fP(g, 3 + (rng() * (W - 8) | 0), sy + 6 + (rng() * (D - 9) | 0), shade(cu, -0.07));
  fR(g, 1, sy + D, W - 4, 4, shade(fr, 0.0)); fR(g, 1, sy + D, W - 4, 1, shade(fr, 0.25));
  // المسند (جهة الشرق)
  fR(g, W - 6, 2, 6, sy + D + 4, fr); fR(g, W - 6, 2, 6, 2, shade(fr, 0.3)); fR(g, W - 5, 5, 4, sy + D - 6, cu); fR(g, W - 5, 5, 1, sy + D - 6, shade(cu, 0.15));
  fR(g, W - 1, 2, 1, sy + D + 4, shade(fr, -0.3)); fR(g, W - 4, sy + D + 4, 2, sh - 4, shade(fr, -0.25));
}
// سلة المهملات: أسطوانة حديد رمادية، فيها أوراق مكرمشة حسب ما فيها
function fuPaintTrash(o, g, rng) {
  var W = o.w * FR, HH = o.H * FR, cy = 8, n = FUC.trash.s[0].slots.filter(function (x) { return x; });
  fR(g, 1, cy, W - 2, HH + 2, "#8a8e96"); for (var x = 2; x < W - 2; x += 3) fR(g, x, cy + 2, 1, HH - 1, "#6a6e76"); fR(g, 1, cy, 2, HH + 2, "#b8bcc4"); fR(g, W - 3, cy, 2, HH + 2, "#5a5e66");
  fEl(g, W / 2, cy + HH + 2, W / 2 - 1, 3, "#6a6e76");
  fEl(g, W / 2, cy, W / 2, 7, "#a8acb4"); fEl(g, W / 2, cy, W / 2 - 2, 5.5, "#3a3c42");
  var r2 = mul(n.length * 7 + 1);
  n.slice(0, 9).forEach(function (id, i) { var px = 5 + (r2() * (W - 10)), py = cy - 4 + r2() * 7, cc = fuCol(id); fEl(g, px, py, 2.6, 2.2, cc); fP(g, px - 1, py - 1, shade(cc, 0.2)); fP(g, px + 1, py, shade(cc, -0.25)); });
  if (n.length > 9) fEl(g, W / 2, cy - 4, 5, 3, "#f0ece0");
}
// العلّاقة المعدنية والحقائب
function fuPaintHanger(o, g, rng) {
  var W = o.w * FR, D = o.d * FR, HH = o.H * FR, m = "#3a3c44", sl = FUC.hang.s[0].slots;
  fR(g, 1, HH + D / 2 - 1, W - 2, 3, m); fR(g, W / 2 - 1, HH, 3, D, m); fEl(g, W / 2, HH + D / 2, 3, 2, "#4a4c54");
  fR(g, W / 2 - 1, 2, 2, HH + D / 2, m); fR(g, W / 2 - 1, 2, 1, HH + D / 2, "#7a7e88");
  fR(g, 1, 5, W - 2, 2, m); fP(g, 1, 4, m); fP(g, W - 2, 4, m); fEl(g, W / 2, 2, 2, 1.5, "#5a5e68");
  sl.forEach(function (id, i) {
    if (!id) return; var cc = fuCol(id), x = i % 2 ? W / 2 + 1 : 0, y = 7 + (i >> 1) * 6, k = fuK(id);
    if (k == "bag" || k == "backpack") { fR(g, x + 2, y, 1, 4, shade(cc, -0.3)); fR(g, x, y + 4, 8, 11, cc); fR(g, x, y + 4, 8, 2, shade(cc, 0.18)); fR(g, x + 1, y + 9, 6, 1, shade(cc, -0.25)); fR(g, x + 3, y + 10, 2, 2, "#c8a050"); fR(g, x + 7, y + 4, 1, 11, shade(cc, -0.3)); }
    else fuIconAt(g, id, x, y + 2, 9);
  });
}
// السجادة الكريمية (وبر ناعم)
function fuPaintRug(o, g, rng) {
  var W = o.w * FR, D = o.d * FR, cx = W / 2, cy = D / 2;
  fEl(g, cx, cy, cx - 1, cy - 1, "#d8ccb0"); fEl(g, cx, cy, cx - 3, cy - 3, "#efe6d0");
  for (var y = 0; y < D; y++) for (var x = 0; x < W; x++) {
    var e = Math.pow((x + 0.5 - cx) / (cx - 3), 2) + Math.pow((y + 0.5 - cy) / (cy - 3), 2); if (e > 1) continue;
    var r = rng(); if (r < 0.18) fP(g, x, y, "#e2d8c0"); else if (r < 0.26) fP(g, x, y, "#faf4e4"); else if (r < 0.29) fP(g, x, y, "#d4c8ac");
  }
  for (var a = 0; a < 6.283; a += 0.05) { var ex = cx + Math.cos(a) * (cx - 6), ey = cy + Math.sin(a) * (cy - 6); fP(g, ex, ey, "#ddd2b8"); }
}
// سجادة اليوغا: ملفوفة ورا السرير أو مفرودة على السجادة
function fuPaintMat(o, g, rng, spread) {
  var c = "#7cc0e8", d = "#4a8ab8";
  if (spread) { var W = 12 * FR, D = 22 * FR; fR(g, 0, 0, W, D, c); fR(g, 0, 0, W, 2, shade(c, 0.15)); fR(g, W - 2, 0, 2, D, d); fR(g, 0, D - 2, W, 2, d); for (var y = 6; y < D - 4; y += 8) fR(g, 3, y, W - 6, 1, shade(c, 0.08)); return; }
  var W2 = o.w * FR, h = 8; fR(g, 0, 2, W2, h - 2, c); fR(g, 0, 2, W2, 2, shade(c, 0.2)); fR(g, 0, h - 1, W2, 1, d);
  fEl(g, 3, h / 2 + 1, 3, h / 2 - 1, shade(c, 0.1)); fEl(g, 3, h / 2 + 1, 1.5, 1.5, d); fR(g, W2 / 3, 2, 2, h - 2, "#3a6a98"); fR(g, W2 * 2 / 3, 2, 2, h - 2, "#3a6a98");
}
// النافذة: إطار، ستارة بيضاء بحافة سماوية، عتبة عريضة عليها 4 أصص ورشاش ماء
function fuPaintWindow(o, g, rng) {
  var W = o.w * FR, D = o.d * FR, wilt = dayN - FUS.water >= 3 && FUS.water > -9 ? 1 : 0;
  fR(g, W - 13, 0, 13, D, "#f6f4ee"); fR(g, W - 13, 0, 13, 1, "#ffffff"); fR(g, W - 1, 0, 1, D, "#c8c4b8"); fR(g, W - 13, 0, 1, D, "#d8d4c8"); // العتبة
  fR(g, 0, 0, W - 13, 2, "#f0eee6"); fR(g, 0, D - 2, W - 13, 2, "#f0eee6"); fR(g, 0, D / 2 - 1, W - 13, 2, "#f0eee6"); // المصراعين
  // الستارة
  var cl = FUS.curtain ? 22 : D;
  for (var y = 0; y < cl; y++) { var f = (y % 6 < 3) ? "#f8f8f4" : "#e8e8e2"; fR(g, 2, y, W - 17, 1, f); fR(g, W - 16, y, 2, 1, "#8fc8ec"); }
  if (FUS.curtain) { fR(g, 1, 16, W - 15, 3, "#8fc8ec"); fR(g, 2, cl - 1, W - 17, 2, "#d8d8d0"); }
  // الأصص: أقحوان أبيض، نعناع، صبار، زهرة بنفسجية
  var pots = [[18, "daisy"], [52, "mint"], [92, "cactus"], [124, "violet"]];
  pots.forEach(function (p) {
    var x = W - 11, y = p[0], pc = p[1] == "cactus" ? "#e8e4dc" : "#c0643a";
    fR(g, x, y + 4, 9, 8, pc); fR(g, x - 1, y + 3, 11, 2, shade(pc, 0.15)); fR(g, x + 8, y + 4, 1, 8, shade(pc, -0.25)); fR(g, x, y + 4, 9, 1, "#4a3424");
    var lg = wilt ? ["#8a8a3a", "#a8a24a", "#6a6a2a"] : ["#3a8a3a", "#5ab84a", "#2a6a2a"];
    if (p[1] == "daisy") { for (var k = 0; k < 5; k++) { var fx = x + 1 + k * 2, fy = y - 2 + (k % 2) * 2 + wilt; fR(g, fx, fy + 2, 1, 4, lg[2]); fEl(g, fx + 0.5, fy + 0.5, 1.8, 1.8, wilt ? "#e8e0c0" : "#ffffff"); fP(g, fx, fy, "#f0c830"); } }
    else if (p[1] == "mint") { leafBlob(g, x + 4.5, y, 5, lg, rng, 60); }
    else if (p[1] == "cactus") { fR(g, x + 3, y - 5 + wilt, 3, 9, lg[0]); fR(g, x + 3, y - 5 + wilt, 1, 9, lg[1]); fR(g, x + 1, y - 2, 2, 2, lg[0]); fR(g, x + 6, y - 3, 2, 3, lg[0]); for (var s = 0; s < 4; s++) fP(g, x + 4, y - 4 + s * 2, "#f0f0d0"); if (!wilt) fP(g, x + 4, y - 6, "#f05a8a"); }
    else { leafBlob(g, x + 4.5, y + 1, 4, lg, rng, 40); for (var v = 0; v < 4; v++) fEl(g, x + 2 + v * 1.7, y - 2 + (v % 2) + wilt, 1.5, 1.5, wilt ? "#8a6a8a" : "#9a5ad8"); }
  });
  var sp = FUC.sill.s[0].slots;
  sp.forEach(function (id, i) { if (id) fuIconAt(g, id, W - 12, 140 - i * 11 + (i ? -28 : 0), 10); });
}
// رف أمير فوق رأسه (على الجدار الجنوبي) والمنبه الرقمي
var FDIG = ["111101101101111", "010110010010111", "111001111100111", "111001111001111", "101101111001001", "111100111001111", "111100111101111", "111001001001001", "111101111101111", "111101111001111"];
function fuPaintShelfA(o, g, rng) {
  var W = o.w * FR, wd = "#8a6a46";
  fWood(g, 0, 4, W, 9, wd, rng); fR(g, 0, 4, W, 1, shade(wd, 0.25)); fR(g, 0, 12, W, 1, shade(wd, -0.3));
  var x = 2;
  FUC.shelfA.s[0].slots.forEach(function (id) { if (!id) { x += 5; return; } var bc = fuCol(id); fR(g, x, 1, 4, 10, bc); fR(g, x, 1, 4, 1, shade(bc, 0.25)); fR(g, x + 1, 3, 2, 1, fuCol2(id)); x += 5; });
  fR(g, W - 20, 3, 19, 9, "#1e1e22"); fR(g, W - 20, 3, 19, 1, "#4a4a52"); fR(g, W - 19, 5, 17, 6, "#2a0e0e");
}
function fuClockDigits(g, ox, oy) { // يُرسم كل إطار بالوقت الحالي
  var t = Math.floor(clockMin) % 1440, s = pad2(Math.floor(t / 60)) + pad2(t % 60), x = ox;
  for (var i = 0; i < 4; i++) {
    var dg = FDIG[+s.charAt(i)];
    for (var p = 0; p < 15; p++) if (dg.charAt(p) == "1") g.fillRect(x + (p % 3) * 0.25, oy + Math.floor(p / 3) * 0.25, 0.25, 0.25);
    x += i == 1 ? 1.15 : 0.95;
  }
  if (Math.floor(performance.now() / 500) % 2) { g.fillRect(ox + 1.8, oy + 0.3, 0.2, 0.2); g.fillRect(ox + 1.8, oy + 0.85, 0.2, 0.2); }
}
// الثريا البيضاء
function fuPaintCeil(o, g, rng) {
  var W = o.w * FR, c = W / 2;
  fEl(g, c, c, c - 1, c - 1, "#e8e6e0"); fEl(g, c, c, c - 3, c - 3, FUS.ceil ? "#fff6d8" : "#f8f8f4"); fEl(g, c - 3, c - 3, 4, 3, "#ffffff"); fEl(g, c, c, 2, 2, "#c8c4b8");
}
function fuPaintSwitch(o, g) { fR(g, 0, 0, 7, 9, "#f4f2ea"); fR(g, 0, 0, 7, 1, "#ffffff"); fR(g, 2, FUS.ceil ? 2 : 4, 3, 3, "#d8d4c8"); fR(g, 2, FUS.ceil ? 2 : 6, 3, 1, "#a8a498"); }

// ---------- النوم على السرير: وضعيات مختلفة، وأكثر من شخص بنفس السرير ----------
//   how: back (على ظهره) · side (على جنبه، وجهه للكاميرا) · sideN (على جنبه الثاني) · belly (على بطنه)
var FU_HOW = ["back", "side", "sideN", "belly"], FU_HOWN = { back: "على ظهره", side: "على جنبه الأيمن", sideN: "على جنبه الأيسر", belly: "على بطنه" };
var FSLP = {};
function fuSleeper(pal, how, shut, flip) { // شخص متمدد (الرأس يسار)، بنفس دقة الشخصيات
  var key = [pal.s, pal.h, pal.t, pal.p, pal.long, how, shut ? 1 : 0, flip ? 1 : 0].join("|");
  if (FSLP[key]) return FSLP[key];
  var Wc = 26, Hc = 14, c = mk(Wc, Hc), g = c.getContext("2d");
  var S = pal.s, Sd = shade(S, -0.18), Sl = shade(S, 0.1), H = pal.h, Hh = shade(H, 0.25), T = pal.t, Td = shade(T, -0.25), Tl = shade(T, 0.18), P = pal.p, Pd = shade(P, -0.3), EY = "#1a1418", MO = shade(S, -0.32);
  function R(x, y, w, h, col) { g.fillStyle = col; g.fillRect(x, y, w, h); }
  function px(x, y, col) { R(x, y, 1, 1, col); }
  var L = pal.long ? 2 : 0;
  if (how == "back") {
    R(1, 3, 6, 8, S); R(7, 5, 1, 4, Sd); R(0, 3 - (L ? 1 : 0), 2, 8 + L, H); R(1, 2, 4, 1, H); R(1, 11, 4, 1, H); px(2, 3, Hh); px(2, 4, Hh);
    if (L) { R(0, 1, 4, 2, H); R(0, 11, 4, 2, H); }
    if (shut) { R(4, 4, 1, 2, Sd); R(4, 8, 1, 2, Sd); } else { px(4, 5, EY); px(4, 8, EY); px(3, 5, "#ffffff"); px(3, 8, "#ffffff"); }
    px(6, 6, MO); px(6, 7, MO);
    R(8, 3, 7, 8, T); R(8, 3, 7, 1, Tl); R(8, 10, 7, 1, Td); px(8, 6, S); px(8, 7, S);
    R(8, 2, 6, 1, T); px(14, 2, S); R(8, 11, 6, 1, Td); px(14, 11, S);
    R(15, 4, 6, 6, P); R(15, 7, 6, 1, Pd); R(15, 4, 6, 1, shade(P, 0.15));
    R(21, 4, 2, 2, S); R(21, 8, 2, 2, S); px(22, 4, Sl); px(22, 8, Sl);
  } else if (how == "side" || how == "sideN") {
    // على الجنب: الكتف مرفوع، الركب منثنية لقدام (جهة الكاميرا للأيمن، والخلف للأيسر)
    R(1, 4, 6, 6, S); R(0, 3, 3, 7, H); R(1, 3, 5, 2, H); px(3, 3, Hh);
    if (L) R(0, 2, 3, 9, H);
    if (how == "side") { if (shut) R(4, 7, 1, 1, Sd); else px(4, 7, EY); px(5, 9, Sd); px(6, 8, MO); px(3, 6, Sd); }
    else { R(1, 4, 5, 5, H); px(2, 5, Hh); px(5, 8, Sd); }
    R(7, 5, 1, 4, Sd);
    R(8, 4, 7, 6, T); R(8, 4, 7, 1, Tl); R(8, 9, 7, 1, Td);
    if (how == "side") { R(9, 9, 5, 2, Td); px(14, 10, S); px(15, 10, S); } else { R(9, 3, 5, 1, Td); }
    R(15, 4, 4, 5, P); R(15, 4, 4, 1, shade(P, 0.15));
    R(18, 7, 3, 4, P); R(19, 9, 3, 2, Pd); R(21, 10, 2, 2, S);
    R(17, 5, 3, 3, Pd); R(20, 7, 2, 3, Pd); R(22, 8, 2, 2, Sd);
    if (how == "sideN") { // الرسم معكوس عموديًا: الوجه للخلف
      var c2 = mk(Wc, Hc), g2 = c2.getContext("2d"); g2.translate(0, Hc); g2.scale(1, -1); g2.drawImage(c, 0, 0); c = c2; g = g2;
    }
  } else { // على بطنه: الرأس على جنب، يد تحت الوسادة
    R(1, 3, 6, 7, H); px(2, 4, Hh); px(3, 4, Hh); px(2, 5, Hh); if (L) R(0, 2, 4, 10, H);
    R(4, 8, 3, 2, S); if (shut) R(5, 8, 1, 1, Sd); else px(5, 8, EY); px(4, 7, Sd);
    R(1, 1, 7, 2, T); px(0, 1, S); px(0, 2, S);
    R(7, 3, 8, 8, T); R(7, 3, 8, 1, Tl); R(8, 7, 7, 1, Td); R(7, 10, 8, 1, Td);
    R(8, 11, 5, 1, Td); px(13, 11, S);
    R(15, 4, 6, 6, P); R(15, 7, 6, 1, Pd); R(15, 4, 6, 1, shade(P, 0.15));
    R(21, 4, 2, 2, Sl); R(21, 8, 2, 2, Sl); px(22, 5, Sd); px(22, 9, Sd);
  }
  // حدود داكنة
  var im = g.getImageData(0, 0, Wc, Hc), D = im.data, out = new Uint8ClampedArray(D), x, y;
  function A(x, y) { return x >= 0 && y >= 0 && x < Wc && y < Hc && D[(y * Wc + x) * 4 + 3] > 100; }
  for (y = 0; y < Hc; y++) for (x = 0; x < Wc; x++) if (!A(x, y) && (A(x + 1, y) || A(x - 1, y) || A(x, y + 1) || A(x, y - 1))) { var o = (y * Wc + x) * 4; out[o] = 26; out[o + 1] = 20; out[o + 2] = 26; out[o + 3] = 255; }
  var c3 = mk(Wc, Hc), g3 = c3.getContext("2d"); g3.putImageData(new ImageData(out, Wc, Hc), 0, 0);
  if (flip) { var c4 = mk(Wc, Hc), g4 = c4.getContext("2d"); g4.translate(Wc, 0); g4.scale(-1, 1); g4.drawImage(c3, 0, 0); c3 = c4; }
  return (FSLP[key] = c3);
}
function fuOcc(o) { return o.occ || (o.occ = []); }
function fuSpotY(o, spot, n) { var c = o.y + o.d / 2 - o.mh; return n > 1 ? c + (spot ? 2.3 : -2.3) : c; }
function fuSleepX(o) { return o.head == "E" ? o.x + o.w - 1.5 - 13 : o.x + 1.5; }
// يحدّث مكان كل واحد بالسرير (لما يدخل أحد ثاني، يتزحزحون)
function fuBedPlace(o) {
  var occ = fuOcc(o), bx = fuBX(o), by = fuBY(o);
  occ.forEach(function (q) { q.e.x = bx + fuSleepX(o) + 6.5; q.e.y = by + fuSpotY(o, q.spot, occ.length) + 1.5; q.e.dir = o.head == "E" ? "E" : "W"; });
  fuClearCache(o.id);
}
function fuBedLie(e, o, how, cov) {
  if (!o || o.kind != "bed") return false;
  var occ = fuOcc(o);
  if (e.fuBed && e.fuBed.o === o) { e.fuBed.how = how || e.fuBed.how; fuClearCache(o.id); return true; }
  if (occ.length >= 2) return false;
  if (e === player) plStandQuiet(); else fuLeave(e);
  var spot = occ.length && occ[0].spot == 0 ? 1 : 0, others = occ.map(function (q) { return q.e; });
  var q = { e: e, spot: spot, how: how || "back", cov: !!cov && !!FUC[o.ct].s[1].slots[0] };
  if (!e.preSit) e.preSit = { x: e.x, y: e.y };
  occ.push(q); e.fuBed = { o: o, q: q }; e.pose = "bed"; e.ft = 0; e.path = null;
  fuBedPlace(o); fuSnd("bed", o);
  if (others.length) fuHook("onBedJoin", o, e, others);
  return true;
}
function fuLeave(e) {
  if (!e || !e.fuBed) return;
  var o = e.fuBed.o, occ = fuOcc(o), i = occ.indexOf(e.fuBed.q);
  if (i >= 0) occ.splice(i, 1);
  e.fuBed = null; e.pose = null; e.act = "idle"; e.asleep = false;
  var bx = fuBX(o), by = fuBY(o);
  if (e.preSit && !fuBlockAt(e.preSit.x, e.preSit.y, e.floor)) { e.x = e.preSit.x; e.y = e.preSit.y; }
  else { e.x = bx + o.x + o.w / 2 + (occ.length ? 3 : 0); e.y = o.head == "E" && o.y > 40 ? by + o.y - 2.5 : by + o.y + o.d + 2.5; }
  e.preSit = null; fuBedPlace(o); fuSnd("bed", o); fuHook("onBedLeave", o, e);
}
// يستلقي ستيفن بدون رسالة "وقوف" (لو كان جالس)
function plStandQuiet() {
  if (player.fuBed) { fuLeave(player); return; }
  if (!player.pose) return;
  var st = player.seat; if (st) { st.who = null; player.seat = null; }
  player.pose = null; player.act = "idle";
}

// ---------- الرسم داخل البيت (يُضاف لقائمة الرسم حسب العمق) ----------
function fuShown(o) { var b = BID[o.b]; return b && inView(b) && shownFloor(b, mode()) == o.f; }
function fuMatRect() { return FUS.mat ? [108, 34, 12, 22] : null; }
FU_DL = function (dl) {
  FU.forEach(function (o) {
    if (!fuShown(o)) return;
    var by = fuBY(o), y;
    if (o.kind == "rug") y = -6e8; else if (o.kind == "mat" && FUS.mat) y = -5e8; else if (o.kind == "ceil") y = 1e9;
    else if (o.wall == "N") y = by + 10; else if (o.wall == "S") y = by + 87; else y = by + o.y + o.d;
    o.by = y; dl.push({ y: y, u: o });
  });
};
function fuBlit(c, x, y) { var sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; ctx.drawImage(c, x - 1 / FR, y - 1 / FR, c.width / FR, c.height / FR); ctx.imageSmoothingEnabled = sm; }
FU_DRAW = function (o) {
  var bx = fuBX(o), by = fuBY(o), x = bx + o.x - o.pad[0], y = by + o.y - o.H - o.pad[2], wU = o.w + o.pad[0] + o.pad[1], hU = o.d + o.H + o.pad[2], c;
  // ظل خفيف على الأرض (لليسار ونازل شوي مثل باقي الظلال)
  if (!o.flat && !o.wall && o.kind != "mat") { ctx.fillStyle = "rgba(0,0,0,0.16)"; ctx.fillRect(bx + o.x - 1.2, by + o.y + 0.6, o.w, o.d); }
  switch (o.kind) {
    case "bed":
      var sig = fuBedSig(o);
      fuBlit(fuSprite(o, "b" + sig, function (g, r) { fuPaintBed(o, g, r, "base"); }, o.w, o.d + o.H), x, y);
      var occ = fuOcc(o), anyCov = occ.some(function (q) { return q.cov; });
      var drawQ = function (q) {
        var e = q.e; if (!e.pal) e.pal = chPal(e.name);
        var sc = fuSleeper(e.pal, q.how, e.asleep, o.head == "E");
        var sx = bx + fuSleepX(o), sy = by + fuSpotY(o, q.spot, occ.length) - 3.5;
        var sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; ctx.drawImage(sc, sx, sy, 13, 7); ctx.imageSmoothingEnabled = sm;
      };
      occ.forEach(function (q) { if (q.cov || !anyCov) drawQ(q); });
      if (anyCov) fuBlit(fuSprite(o, "o" + sig, function (g, r) { fuPaintBed(o, g, r, "over"); }, o.w, o.d + o.H), x, y);
      occ.forEach(function (q) { if (!q.cov && anyCov) drawQ(q); }); // اللي مو متغطي ينام فوق اللحاف
      if (occ.some(function (q) { return q.e.asleep; }) && Math.floor(performance.now() / 900) % 3 == 0) { // Zzz
        var zq = occ.filter(function (q) { return q.e.asleep; })[0]; ctx.fillStyle = "rgba(255,255,255,0.8)"; ctx.font = "bold 3px -apple-system"; ctx.fillText("z", zq.e.x + (o.head == "E" ? 5 : -5), zq.e.y - 6 - (performance.now() / 300 % 3));
      }
      return;
    case "bookshelf": c = fuSprite(o, FUC.books.s.map(function (s) { return s.slots.join(","); }).join("|"), function (g, r) { fuPaintBooks(o, g, r); }, o.w, o.H); break;
    case "dresser": c = fuSprite(o, FUC.drtop.s[0].slots.join(",") + FUS.night + FUS.cup, function (g, r) { fuPaintDresser(o, g, r); }, wU, hU); break;
    case "wardrobe": c = fuSprite(o, "w", function (g, r) { fuPaintWard(o, g, r); }, wU, hU); break;
    case "desk": c = fuSprite(o, FUC.desk.s.map(function (s) { return s.slots.join(","); }).join("|") + FUS.pc + FUS.lap + FUS.lampS + FUS.lampA + FUS.tea, function (g, r) { fuPaintDesk(o, g, r); }, wU, hU); break;
    case "chair": c = fuSprite(o, "c", function (g, r) { fuPaintChair(o, g, r); }, o.w, o.d + o.H); break;
    case "trash": c = fuSprite(o, FUC.trash.s[0].slots.filter(function (z) { return z; }).join(","), function (g, r) { fuPaintTrash(o, g, r); }, o.w, o.d + o.H + 2); y -= 2; break;
    case "hanger": c = fuSprite(o, FUC.hang.s[0].slots.join(","), function (g, r) { fuPaintHanger(o, g, r); }, o.w, o.d + o.H); break;
    case "rug": c = fuSprite(o, "r", function (g, r) { fuPaintRug(o, g, r); }, o.w, o.d); y = by + o.y; break;
    case "mat":
      if (FUS.mat) { var mr = fuMatRect(); c = fuSprite(o, "s", function (g, r) { fuPaintMat(o, g, r, 1); }, mr[2], mr[3]); x = bx + mr[0]; y = by + mr[1]; }
      else { c = fuSprite(o, "f", function (g, r) { fuPaintMat(o, g, r, 0); }, o.w, 2); y = by + o.y - 1.2; }
      break;
    case "window": c = fuSprite(o, FUS.curtain + ":" + FUC.sill.s[0].slots.join(",") + ":" + (dayN - FUS.water >= 3 ? 1 : 0), function (g, r) { fuPaintWindow(o, g, r); }, o.w, o.d); y = by + o.y - WALLH * AR; break;
    case "shelfA":
      c = fuSprite(o, FUC.shelfA.s[0].slots.join(","), function (g, r) { fuPaintShelfA(o, g, r); }, o.w, 3.5); y = by + o.y; fuBlit(c, x, y);
      ctx.fillStyle = FUS.alarmA ? "#ff4a3a" : "#a83a30"; fuClockDigits(ctx, x + o.w - 4.6, y + 1.35); return;
    case "ceil":
      c = fuSprite(o, "c" + FUS.ceil, function (g, r) { fuPaintCeil(o, g, r); }, o.w, o.d); ctx.globalAlpha = 0.55; fuBlit(c, bx + o.x, by + o.y); ctx.globalAlpha = 1; return;
    case "switch": c = fuSprite(o, "s" + FUS.ceil, function (g) { fuPaintSwitch(o, g); }, 2, 2.5); y = by + o.y; break;
  }
  if (c) fuBlit(c, x, y);
  if (showReds && o.hit) { ctx.strokeStyle = "rgba(255,40,40,0.9)"; ctx.lineWidth = 0.4; ctx.strokeRect(bx + o.x, by + o.y, o.w, o.d); }
};
// الشخص اللي على السرير يرسمه السرير نفسه (عشان الغطاء يجي فوقه)
var _chDrawF = chDraw;
chDraw = function (e) {
  if (e.fuBed) return;
  if (e.act == "yoga") { e.act = "sitf"; e.dir = "S"; _chDrawF(e); e.act = "yoga"; return; }
  _chDrawF(e);
};

// ---------- الحركة: ما تمشي داخل الأثاث ----------
function fuBlockAt(x, y, f) {
  var b = bAt(x, y); if (!b) return null;
  for (var i = 0; i < FU.length; i++) {
    var o = FU[i]; if (!o.hit || o.b != b.id || o.f != (f || 0)) continue;
    var lx = x - b.x, ly = y - b.y;
    if (o.kind == "hanger") { if (Math.abs(lx - o.x - o.w / 2) < 1.6 && Math.abs(ly - o.y - o.d / 2) < 1.6) return o; continue; }
    if (lx > o.x - 0.8 && lx < o.x + o.w + 0.8 && ly > o.y - 0.3 && ly < o.y + o.d + 0.8) return o;
  }
  return null;
}
// خانات المخطط اللي يغطيها أثاث (للسكان اللي يمشون بالمسارات)
function fuCellBlocked(b, f, c, r) { return !!fuBlockAt(b.x + (c + 0.5) * CS, b.y + (r + 0.5) * CS, f); }

// ---------- أصوات الأثاث (مولّدة) ----------
function fuSnd(k, o) {
  if (!SND.ctx || !SND.on) return;
  var t = SND.ctx.currentTime + 0.01, v = 0.5, r = Math.random;
  try {
    if (k == "bed") { if (o && !o.wood) { sTone(t, 0.18, 900 + r() * 200, 640, 0.05 * v, "sawtooth", 0.02); sTone(t + 0.16, 0.14, 760, 980, 0.035 * v, "sawtooth", 0.02); } sNoise(t, 0.35, "lowpass", 600, 0.8, 0.22 * v, 0.03); }
    else if (k == "click") { sNoise(t, 0.03, "highpass", 2500, 1, 0.3 * v, 0.001); sTone(t, 0.04, 2200, 1800, 0.06 * v, "square", 0.001); }
    else if (k == "drawer") { sNoise(t, 0.32, "bandpass", 420, 1.4, 0.35 * v, 0.03); sNoise(t + 0.3, 0.06, "lowpass", 300, 1, 0.3 * v, 0.002); }
    else if (k == "ward") { sTone(t, 0.35, 330, 260, 0.04 * v, "sawtooth", 0.05); sNoise(t + 0.3, 0.08, "lowpass", 260, 1, 0.35 * v, 0.003); }
    else if (k == "cloth") sNoise(t, 0.22, "highpass", 1800, 0.7, 0.12 * v, 0.04);
    else if (k == "paper") { sNoise(t, 0.12, "highpass", 3000, 0.9, 0.16 * v, 0.005); sNoise(t + 0.1, 0.1, "highpass", 2600, 0.9, 0.12 * v, 0.005); }
    else if (k == "spray") { for (var i = 0; i < 3; i++) sNoise(t + i * 0.18, 0.1, "highpass", 4000, 0.6, 0.2 * v, 0.004); }
    else if (k == "alarm") { for (var j = 0; j < 8; j++) sTone(t + j * 0.16 + (j >> 1) * 0.12, 0.09, 2100, 2100, 0.07, "square", 0.002); }
    else if (k == "phone") { for (var m = 0; m < 6; m++) sTone(t + m * 0.22, 0.16, 1320 + (m % 2) * 330, 1320 + (m % 2) * 330, 0.06, "sine", 0.01); }
    else if (k == "pour") { sNoise(t, 0.5, "bandpass", 900, 2, 0.12 * v, 0.05); }
  } catch (e) {}
}

// ---------- القرب: أقرب قطعة أثاث لستيفن ----------
function fuDist(o, x, y) {
  var b = BID[o.b], R = o.near || [o.x, o.y, o.w, o.d], lx = x - b.x, ly = y - b.y;
  var dx = Math.max(R[0] - lx, 0, lx - R[0] - R[2]), dy = Math.max(R[1] - ly, 0, ly - R[1] - R[3]);
  return Math.hypot(dx, dy);
}
function fuHere(o) { var b = bAt(player.x, player.y); return b && b.id == o.b && Math.min(player.floor, b.fl - 1) == o.f; }
// كل القطع القريبة، الأقرب أولًا (الأقرب يعطي كل أزراره)
function fuNearAll() {
  var l = [];
  FU.forEach(function (o) {
    if (!fuHere(o) || o.kind == "ceil" || o.kind == "rug" || (o.kind == "mat" && FUS.mat)) return;
    var d = fuDist(o, player.x, player.y) + (o.wall == "S" || o.kind == "switch" ? 1.5 : 0) + (o.wall == "N" || o.wall == "W" ? 1 : 0);
    if (d < 6.5) l.push([d, o]);
  });
  l.sort(function (p, q) { return p[0] - q[0]; });
  return l.map(function (p) { return p[1]; });
}
function fuNearest() {
  var best = null, bd = 6.5;
  FU.forEach(function (o) {
    if (!fuHere(o) || o.kind == "ceil" || o.kind == "rug") return;
    if (o.kind == "mat") { if (FUS.mat) return; }
    var d = fuDist(o, player.x, player.y) + (o.wall == "S" || o.kind == "switch" ? 1.5 : 0); if (d < bd) { bd = d; best = o; }
  });
  return best;
}
function fuOnRug() { var o = FUID.rug; if (!fuHere(o)) return false; var b = BID[o.b], cx = b.x + o.x + o.w / 2, cy = b.y + o.y + o.d / 2; return Math.pow((player.x - cx) / (o.w / 2), 2) + Math.pow((player.y - cy) / (o.d / 2), 2) < 0.85; }
function fuOnMat() { if (!FUS.mat || !fuHere(FUID.mat)) return false; var b = BID.s4, m = fuMatRect(); return player.x > b.x + m[0] - 3 && player.x < b.x + m[0] + m[2] + 3 && player.y > b.y + m[1] - 2 && player.y < b.y + m[1] + m[3] + 3; }
function fuHeld(kind) { var r = null; ["R", "L"].forEach(function (h) { var it = PS.hands[h]; if (!r && it && fuK(it.id) == kind) r = { h: h, it: it }; }); return r; }
function fuItName(id) { var d = PKDEF[id]; return d && PK[d.item] ? PK[d.item].name : id; }

// ---------- الجلوس على الكراسي وطرف السرير ----------
function fuChairSeat(o) {
  var b = BID[o.b];
  if (!o.st) o.st = { x: 0, y: 0, face: "W", pr: { by: 0, n: o.n }, who: null, fu: o };
  o.st.x = b.x + o.x + o.w / 2 - 0.6; o.st.y = b.y + o.y + o.d - 0.6; o.st.pr.by = b.y + o.y + o.d + 0.1;
  return o.st;
}
function fuSitOn(st, e) {
  e = e || player;
  if (e === player) plStandQuiet(); else fuLeave(e);
  if (st.who && st.who !== e) { if (e === player) log(st.who.name + " جالس هنا."); return false; }
  e.preSit = { x: e.x, y: e.y }; e.seat = st; st.who = e; e.x = st.x; e.y = st.y; e.dir = st.face; e.pose = "sit"; e.ft = 0;
  if (e === player) { log("ستيفن جلس على " + st.pr.n + "."); plActT = 0; }
  return true;
}
function fuBedEdge(o) {
  var b = BID[o.b], lx = Math.max(o.x + 4, Math.min(o.x + o.w - 4, player.x - b.x));
  return { x: b.x + lx, y: b.y + o.y + o.d + 0.6, face: "S", pr: { by: b.y + o.y + o.d + 0.1, n: o.n }, who: null, bed: o };
}
function fuLieMe(o, how) {
  var c = FUC[o.ct], cov = !!c.s[1].slots[0];
  if (!fuBedLie(player, o, how || "back", cov)) { log("ما في مكان بـ" + o.n + "، فيه شخصين."); return false; }
  var others = fuOcc(o).filter(function (q) { return q.e !== player; });
  log("ستيفن استلقى " + FU_HOWN[how || "back"] + " على " + o.n + (others.length ? " جنب " + others[0].e.name : "") + "."); plActT = 0; plHudT = 0;
  return true;
}
// يرجع جودة النوم حسب السرير: وسادة + غطاء = أحسن، والبرد بدون غطاء يخرب النوم
function fuSleepQ() {
  if (!player.fuBed) return 0.85;
  var o = player.fuBed.o, c = FUC[o.ct], q = 1;
  if (!c.s[0].slots.some(function (x) { return x; })) q -= 0.08;
  if (!player.fuBed.q.cov) q -= (tempAt(player.x, player.y) < 16 ? 0.15 : 0.03);
  if (fuOcc(o).length > 1) q -= 0.05; // سرير مفرد لشخصين: ضيق
  return q;
}

// ---------- الأفعال (تنضاف لأزرار ستيفن) ----------
function fuActions(a) {
  var o, c;
  // ستيفن على السرير
  if (player.fuBed) {
    o = player.fuBed.o; c = FUC[o.ct]; var me = player.fuBed.q, i = FU_HOW.indexOf(me.how), nx = FU_HOW[(i + 1) % 4];
    a.push(["نام", plSleep, PS.sleep > 85, "bed"]);
    a.push(["تقلّب " + FU_HOWN[nx], function () { me.how = nx; fuClearCache(o.id); fuSnd("bed", o); log("ستيفن تقلّب " + FU_HOWN[nx] + "."); }, false, "body"]);
    if (c.s[1].slots[0]) a.push([me.cov ? "اكشف الغطاء" : "تغطّى بـ" + fuItName(c.s[1].slots[0]), function () { me.cov = !me.cov; fuClearCache(o.id); fuSnd("cloth"); }, false, "bed"]);
    else if (c.s[2].slots[0]) a.push(["افرد " + fuItName(c.s[2].slots[0]) + " وتغطّى", function () { c.s[1].slots[0] = c.s[2].slots[0]; c.s[2].slots[0] = null; me.cov = true; fuClearCache(o.id); fuSnd("cloth"); }, false, "bed"]);
    a.push([o.n, function () { fuOpen(o); }, false, "bag"]);
  } else if (player.seat && player.seat.bed) {
    o = player.seat.bed;
    a.push(["استلقِ على " + o.n, function () { fuLieMe(o, "back"); }, false, "bed"]);
  } else if (player.seat && player.seat.fu) {
    o = player.seat.fu;
    if (o.id == "chairS") {
      a.push([FUS.pc ? "طفّ الحاسوب" : "شغّل الحاسوب", function () { FUS.pc = 1 - FUS.pc; fuSnd("click"); log(FUS.pc ? "ستيفن شغّل حاسوبه." : "ستيفن طفّى حاسوبه."); }, false, "save"]);
      if (FUS.pc) a.push(["برمج شوي", function () { plAdvance(30); PS.energy = pClamp(PS.energy - 3); log("ستيفن برمج نص ساعة وكتب ملاحظات بدفتر البرمجة."); }, false, "save"]);
      a.push([FUS.lampS ? "طفّ مصباح المكتب" : "شغّل مصباح المكتب", function () { FUS.lampS = 1 - FUS.lampS; fuSnd("click"); }, false, "sun"]);
    } else {
      a.push([FUS.lap ? "سكّر لابتوب أمير" : "افتح لابتوب أمير", function () { FUS.lap = 1 - FUS.lap; fuSnd("click"); log(FUS.lap ? "لابتوب أمير القديم اشتغل بصوت مروحة عالي." : "لابتوب أمير انطفى."); }, false, "save"]);
      a.push([FUS.lampA ? "طفّ مصباح أمير" : "شغّل مصباح أمير", function () { FUS.lampA = 1 - FUS.lampA; fuSnd("click"); }, false, "sun"]);
    }
    a.push(["المكتب", function () { fuOpen(FUID.desk); }, false, "bag"]);
  } else if (player.pose == "yoga") {
    // (زر الوقوف العام يكفي)
  } else {
    var nearL = fuNearAll(), o0 = nearL[0] || null;
    nearL.slice(0, 3).forEach(function (o, ni) {
    var a0 = a.length;
    switch (o.kind) {
      case "bed":
        a.push(["استلقِ على " + o.n, function () { fuLieMe(o, "back"); }, false, "bed"]);
        a.push(["اجلس على " + o.n, function () { var st = fuBedEdge(o); fuSitOn(st); }, false, "body"]);
        a.push([o.n, function () { fuOpen(o); }, false, "bag"]);
        break;
      case "desk": case "chair":
        (o.id == "chairA" ? [FUID.chairA, FUID.chairS] : [FUID.chairS, FUID.chairA]).forEach(function (ch) { var st = fuChairSeat(ch); a.push(["اجلس على " + ch.n, function () { fuSitOn(fuChairSeat(ch)); }, !!st.who && st.who !== player, "body"]); });
        a.push(["المكتب", function () { fuOpen(FUID.desk); }, false, "bag"]);
        break;
      case "wardrobe":
        a.push(["افتح الخزانة", function () { fuSnd("ward"); fuOpen(o); }, false, "bag"]);
        a.push(["طالع بالمرآة", function () { plAdvance(2); log(PS.wear ? "ستيفن طالع نفسه بالمرآة بالمعطف والطاقية." : "ستيفن طالع نفسه بالمرآة وسرّح شعره."); fuHook("onUse", o, "mirror", player); }, false, "body"]);
        a.push([PS.wear ? "اخلع الملابس الشتوية" : "البس ملابس شتوية", plWearToggle, false, "coat"]);
        break;
      case "dresser":
        a.push(["افتح الجرار", function () { fuSnd("drawer"); fuOpen(o); }, false, "bag"]);
        a.push([FUS.night ? "طفّ المصباح الليلي" : "شغّل المصباح الليلي", function () { FUS.night = 1 - FUS.night; fuSnd("click"); }, false, "sun"]);
        if (fuHas("drtop", IT.dtop[1]) || fuHeld("cup")) a.push(["اشرب من كوب الماء", function () { FUS.cup = 0; PS.thirst = pClamp(PS.thirst + 22); PS.bladder = pClamp(PS.bladder - 3); plAdvance(1); log("ستيفن شرب كوب الماء اللي فوق الجرار."); }, !FUS.cup || PS.thirst > 97, "thirst"]);
        break;
      case "trash":
        a.push(["سلة المهملات", function () { fuOpen(o); }, false, "bag"]);
        break;
      case "hanger": a.push(["العلّاقة", function () { fuOpen(o); }, false, "bag"]); break;
      case "bookshelf": a.push(["رف الكتب", function () { fuOpen(o); }, false, "bag"]); break;
      case "shelfA":
        a.push(["رف أمير", function () { fuOpen(o); }, false, "bag"]);
        a.push([FUS.alarmA ? "اطفِ منبه أمير" : "شغّل منبه أمير", function () { FUS.alarmA = 1 - FUS.alarmA; fuSnd("click"); log(FUS.alarmA ? "منبه أمير رجع على 06:45." : "ستيفن طفّى منبه أمير… أمير بيتأخر بكرة."); }, false, "sun"]);
        break;
      case "window":
        a.push(["اسقِ الأصص", fuWater, FUS.water == dayN, "flower"]);
        a.push([FUS.curtain ? "اسحب الستارة" : "افتح الستارة", function () { FUS.curtain = 1 - FUS.curtain; fuSnd("cloth"); }, false, "sun"]);
        a.push(["عتبة النافذة", function () { fuOpen(o); }, false, "bag"]);
        break;
      case "mat": a.push(["افرد سجادة اليوغا", function () { FUS.mat = 1; fuSnd("cloth"); log("ستيفن فرد سجادة اليوغا السماوية على السجادة الكريمية."); }, false, "body"]); break;
      case "switch": a.push([FUS.ceil ? "طفّ النور" : "شغّل النور", function () { FUS.ceil = 1 - FUS.ceil; fuSnd("click"); }, false, "sun"]); break;
    }
    if (ni > 0) a.splice(a0 + 1); // القطع الأبعد: زر واحد بس
    for (var k = a.length - 1; k >= a0; k--) if (a.slice(0, k).some(function (x) { return x[0] == a[k][0]; })) a.splice(k, 1); // بلا تكرار
    });
    o = o0;
    if (FUS.mat && fuOnMat()) {
      a.push(["مارس اليوغا", function () { var b = BID.s4, m = fuMatRect(); player.x = b.x + m[0] + m[2] / 2; player.y = b.y + m[1] + m[3] / 2 + 3; plSetPose("yoga"); }, false, "body"]);
      a.push(["اطوِ سجادة اليوغا", function () { FUS.mat = 0; fuSnd("cloth"); log("ستيفن طوى سجادة اليوغا ورجّعها ورا سريره."); }, false, "body"]);
    } else if (fuOnRug() && !o) a.push(["اجلس على السجادة", function () { plSetPose("sitf"); }, false, "body"]);
  }
  // غرض باليد
  var bk = fuHeld("book") || fuHeld("notebook");
  if (bk) a.push(["اقرأ " + fuItName(bk.it.id).replace("كتاب: ", "«") + (fuK(bk.it.id) == "book" && fuItName(bk.it.id).indexOf("كتاب: ") == 0 ? "»" : ""), function () { fuRead(bk.it.id); }, false, "body"]);
  var tea = fuHere(FUID.desk) && fuDist(FUID.desk, player.x, player.y) < 7 && fuHas("desk", IT.deskA[IT.deskA.length - 2]);
  if (tea && player.seat && player.seat.fu === FUID.chairA) a.push(["اشرب من شاي أمير", function () { PS.thirst = pClamp(PS.thirst + 8); log("ستيفن شرب رشفة من شاي أمير البارد… والكوب ما زال ممتلئ كالعادة."); }, PS.thirst > 98, "thirst"]);
  if (fuHere(FUID.trash) && fuDist(FUID.trash, player.x, player.y) < 7 && (PS.hands.R || PS.hands.L)) {
    var th = PS.hands.R ? "R" : "L";
    a.push(["ارمِ " + plItemName(PS.hands[th]) + " بالسلة", function () { fuPut("trash", 0, th); }, false, "handR"]);
  }
}
function fuWater() {
  var has = fuHeld("spray") || fuHas("sill", IT.sill[0]);
  if (!has) { log("وين الرشاش الأزرق؟ ستيفن يحتاجه عشان يسقي الأصص."); return; }
  FUS.water = dayN; fuSnd("spray"); plAdvance(3); fuClearCache("win");
  log("ستيفن سقى الأقحوان والنعناع والصبار والزهرة البنفسجية.");
}
function fuRead(id) {
  plAdvance(20); fuSnd("paper");
  if (nightAmt() > 0.5) PS.sleep = pClamp(PS.sleep - 3);
  log("ستيفن قرأ عشرين دقيقة من " + fuItName(id).replace("كتاب: ", "") + ".");
}

// ---------- نوافذ الأثاث (مثل نافذة حبل الغسيل) ----------
var FU_UI = null;
function fuOpen(o, sub) { FU_UI = { o: o, sub: sub || null }; paused = true; buildMenu("fu"); ov.className = "show"; }
function fuItemURL(id) {
  var d = PKDEF[id]; if (!d) return "";
  var im = PK[d.item] && PK[d.item].fu ? fuIcon(d.item) : plItemImg(id); if (!im) return "";
  if (!im.naturalWidth && !im._u) im._u = im.toDataURL();
  return im._u || plCrop(im).url;
}
function fuTake(ct, si, i) {
  var sec = FUC[ct].s[si], id = sec.slots[i]; if (!id) return;
  var h = plFreeHand(); if (!h) { log("يدين ستيفن ممتلئة."); return; }
  PS.hands[h] = { key: PKDEF[id].item, id: id }; sec.slots[i] = null;
  fuAfter(ct); log("ستيفن أخذ " + fuItName(id) + " بيده " + (h == "R" ? "اليمنى" : "اليسرى") + "."); fuSnd(FUWEAR[fuK(id)] ? "cloth" : "paper");
}
function fuPut(ct, si, hh, i) {
  var sec = FUC[ct].s[si], it = PS.hands[hh]; if (!it) return false;
  if (!fuAccept(sec, it.id)) { log(plItemName(it) + " ما يناسب " + sec.n + "."); return false; }
  if (i == null) { i = sec.slots.indexOf(null); if (i < 0) { log(sec.n + " مليان."); return false; } }
  sec.slots[i] = it.id; PS.hands[hh] = null; fuAfter(ct);
  log("ستيفن حط " + plItemName(it) + (ct == "trash" ? " بسلة المهملات." : " في " + FUC[ct].n + "."));
  fuSnd(ct == "trash" ? "paper" : (FUWEAR[fuK(it.id)] ? "cloth" : "paper")); plHudT = 0; plActT = 0;
  return true;
}
function fuAfter(ct) { // بعد أي تغيير: نعيد رسم القطعة المرتبطة
  FU.forEach(function (o) { if (o.ct == ct || (ct == "drtop" && o.id == "dresser") || (ct == "sill" && o.id == "win")) fuClearCache(o.id); });
  ["bedS", "bedA"].forEach(function (id) { var o = FUID[id]; if (o.ct == ct) { var c = FUC[ct]; if (!c.s[1].slots[0]) fuOcc(o).forEach(function (q) { q.cov = false; }); fuBedPlace(o); } });
  plHudT = 0; plActT = 0;
}
// صورة القطعة داخل النافذة
function fuView(o, sub) {
  var c;
  if (o.kind == "wardrobe") return fuViewWard();
  if (o.kind == "dresser" && sub) return fuViewDrawer(sub);
  var wU = o.w + o.pad[0] + o.pad[1], hU = o.d + o.H + o.pad[2];
  if (o.kind == "bed") { var sig = fuBedSig(o); c = mk((o.w) * FR + 2, (o.d + o.H) * FR + 2); var g = c.getContext("2d"); g.drawImage(fuSprite(o, "b" + sig, function (gg, r) { fuPaintBed(o, gg, r, "base"); }, o.w, o.d + o.H), 0, 0); return c; }
  if (o.kind == "bookshelf") return fuSprite(o, FUC.books.s.map(function (s) { return s.slots.join(","); }).join("|"), function (g, r) { fuPaintBooks(o, g, r); }, o.w, o.H);
  if (o.kind == "window") return fuSprite(o, FUS.curtain + ":" + FUC.sill.s[0].slots.join(",") + ":" + (dayN - FUS.water >= 3 ? 1 : 0), function (g, r) { fuPaintWindow(o, g, r); }, o.w, o.d);
  if (o.kind == "desk") return fuSprite(o, FUC.desk.s.map(function (s) { return s.slots.join(","); }).join("|") + FUS.pc + FUS.lap + FUS.lampS + FUS.lampA + FUS.tea, function (g, r) { fuPaintDesk(o, g, r); }, wU, hU);
  if (o.kind == "trash") return fuSprite(o, FUC.trash.s[0].slots.filter(function (z) { return z; }).join(","), function (g, r) { fuPaintTrash(o, g, r); }, o.w, o.d + o.H + 2);
  if (o.kind == "hanger") return fuSprite(o, FUC.hang.s[0].slots.join(","), function (g, r) { fuPaintHanger(o, g, r); }, o.w, o.d + o.H);
  if (o.kind == "shelfA") return fuSprite(o, FUC.shelfA.s[0].slots.join(","), function (g, r) { fuPaintShelfA(o, g, r); }, o.w, 3.5);
  if (o.kind == "dresser") return fuSprite(o, FUC.drtop.s[0].slots.join(",") + FUS.night + FUS.cup, function (g, r) { fuPaintDresser(o, g, r); }, wU, hU);
  return null;
}
// الخزانة مفتوحة من قدام: الملابس المعلقة بألوانها، والمطوية، والأحذية، والرف العلوي
function fuViewWard() {
  var W = 168, H = 150, c = mk(W, H), g = c.getContext("2d"), rng = mul(77), wc = "#dcc6a0", s = FUC.ward.s;
  fWood(g, 0, 0, W, H, wc, rng, 1); fR(g, 0, 0, W, 4, shade(wc, 0.2)); fR(g, 0, H - 6, W, 6, shade(wc, -0.3));
  fR(g, 5, 5, W - 10, H - 12, "#6a5038"); fR(g, W / 2 - 2, 5, 4, H - 12, shade(wc, -0.1)); // الداخل + الحاجز
  fR(g, 5, 26, W - 10, 3, shade(wc, -0.05)); fR(g, 5, 26, W - 10, 1, shade(wc, 0.15)); // الرف العلوي
  s[5].slots.forEach(function (id, i) { if (id) g.drawImage(fuIcon(PKDEF[id].item), 8 + i * 22, 7, 18, 18); });
  [[0, 1, 8], [2, 3, W / 2 + 4]].forEach(function (q) {
    var x0 = q[2], half = W / 2 - 12;
    fR(g, x0, 33, half, 2, "#c8ccd4"); // عمود التعليق
    var hs2 = s[q[0]].slots.filter(function (z) { return z; }), step = Math.min(9, (half - 4) / Math.max(1, hs2.length));
    hs2.forEach(function (id, i) {
      var x = x0 + 2 + i * step, cc = fuCol(id), k = fuK(id), d = shade(cc, -0.25);
      fLine(g, x + 4, 31, x + 4, 35, "#a8acb4"); fR(g, x, 35, 9, 2, "#c8ccd4");
      if (k == "tie") { fR(g, x + 3, 37, 3, 20, cc); fR(g, x + 2, 52, 5, 6, cc); }
      else if (k == "scarf") { fR(g, x + 1, 37, 3, 34, cc); fR(g, x + 5, 37, 3, 30, shade(cc, -0.08)); }
      else { fR(g, x - 1, 37, 11, 4, cc); fR(g, x, 41, 9, k == "jacket" || k == "blazer" ? 34 : 30, cc); fR(g, x + 8, 41, 1, 30, d); fR(g, x + 3, 37, 3, 3, k == "blazer" ? "#f4f2ea" : d); if (k == "shirt") for (var b = 42; b < 68; b += 4) fP(g, x + 4, b, d); }
    });
    // المطوي: رفوف تحت
    var fs = s[q[1]].slots.filter(function (z) { return z; });
    fR(g, x0, 84, half, 2, shade(wc, -0.05));
    fs.forEach(function (id, i) { var col = i % 4, row = (i / 4) | 0, cc = fuCol(id); var x = x0 + 2 + col * ((half - 2) / 4), y = 78 - row * 5 + 30; fR(g, x, y, (half - 2) / 4 - 2, 4, cc); fR(g, x, y, (half - 2) / 4 - 2, 1, shade(cc, 0.18)); fR(g, x, y + 3, (half - 2) / 4 - 2, 1, shade(cc, -0.3)); });
    fR(g, x0, 114, half, 2, shade(wc, -0.05));
  });
  // الأرضية: صناديق الأحذية
  s[4].slots.forEach(function (id, i) { var x = 8 + i * 22; fR(g, x, 120, 19, 16, "#c8a070"); fR(g, x, 120, 19, 2, "#dcb888"); if (id) g.drawImage(fuIcon(PKDEF[id].item), x + 2, 118, 15, 15); });
  // المرآة الطويلة على الباب الأيسر (مفتوح)
  return c;
}
function fuViewDrawer(ct) {
  var W = 120, H = 70, c = mk(W, H), g = c.getContext("2d"), n = +ct.charAt(3);
  fR(g, 0, 0, W, H, "#f2eee4"); fR(g, 0, 0, W, 3, "#ffffff");
  for (var i = 0; i < 3; i++) { var y = 6 + i * 21; fR(g, 4, y, W - 8, 18, i + 1 == n ? "#d8d2c4" : "#f6f2e8"); fR(g, W / 2 - 6, y + 8, 12, 2, "#c8a050"); fR(g, 4, y + 17, W - 8, 1, "#c8c2b4"); }
  fR(g, 2, 4 + (n - 1) * 21, W - 4, 22, "#a89c84"); fR(g, 4, 6 + (n - 1) * 21, W - 8, 16, "#6a5a44");
  var its = []; FUC[ct].s.forEach(function (s) { its = its.concat(s.slots.filter(function (z) { return z; })); });
  its.slice(0, 18).forEach(function (id, i) { g.drawImage(fuIcon(PKDEF[id].item), 6 + i * 6, 7 + (n - 1) * 21 + (i % 2) * 3, 10, 10); });
  return c;
}
function fuMkBtn(par, label, fn, cls) { var b = document.createElement("button"); b.className = "it" + (cls ? " " + cls : ""); b.textContent = label; b.onclick = fn; par.appendChild(b); return b; }
function fuBuildUI() {
  var o = FU_UI && FU_UI.o; if (!o) { closeMenu(); return; }
  var sub = FU_UI.sub, ct = sub || o.ct;
  items.innerHTML = ""; setTitle(sub ? FUC[sub].n : o.n);
  var wrap = document.createElement("div"); wrap.className = "fuw";
  var v = fuView(o, sub);
  if (v) { var im = new Image(); im.src = v.toDataURL(); im.className = "fuimg"; if (v.height > v.width * 1.3) im.style.maxHeight = "220px"; wrap.appendChild(im); }
  items.appendChild(wrap);
  if (o.kind == "dresser") { // تبويبات الأدراج
    var tb = document.createElement("div"); tb.className = "futabs";
    [["فوق الجرار", null], ["الدرج 1", "drs1"], ["الدرج 2", "drs2"], ["الدرج 3", "drs3"]].forEach(function (t) {
      var b = document.createElement("button"); b.textContent = t[0]; b.className = (sub == t[1] ? "on" : "");
      b.onclick = function () { if (t[1] && t[1] != sub) fuSnd("drawer"); FU_UI.sub = t[1]; buildMenu("fu"); }; tb.appendChild(b);
    });
    items.insertBefore(tb, wrap);
  }
  if (ct && FUC[ct]) FUC[ct].s.forEach(function (sec, si) {
    var hd = document.createElement("div"); hd.className = "fush"; hd.textContent = sec.n; items.appendChild(hd);
    var row = document.createElement("div"); row.className = "fusl";
    sec.slots.forEach(function (id, i) {
      var b = document.createElement("button"); b.className = "fus" + (id ? "" : " e");
      if (id) { var u = fuItemURL(id); b.innerHTML = (u ? '<img src="' + u + '">' : "") + "<span>" + fuItName(id).replace(" (ستيفن)", "").replace(" (أمير)", "") + "</span>"; }
      b.onclick = function () {
        if (id) fuTake(ct, si, i);
        else {
          var hh = ["R", "L"].filter(function (h) { return PS.hands[h] && fuAccept(sec, PS.hands[h].id); })[0];
          if (!hh) { log(PS.hands.R || PS.hands.L ? "اللي بيد ستيفن ما يناسب " + sec.n + "." : "يدين ستيفن فاضية."); return; }
          fuPut(ct, si, hh, i);
        }
        buildMenu("fu");
      };
      row.appendChild(b);
    });
    items.appendChild(row);
  });
  var nt = document.createElement("div"); nt.className = "body"; nt.style.fontSize = "12px"; nt.style.color = "#bbb";
  nt.innerHTML = "بيد ستيفن: " + plItemName(PS.hands.R) + " · " + plItemName(PS.hands.L) + "<br>اضغط غرض عشان تاخذه، واضغط مربع فاضي عشان تحط اللي بيدك.";
  items.appendChild(nt);
  // أفعال القطعة داخل النافذة
  if (o.kind == "bed") {
    var oc = fuOcc(o);
    if (oc.length) { var od = document.createElement("div"); od.className = "body"; od.style.fontSize = "12px"; od.textContent = "على السرير: " + oc.map(function (q) { return q.e.name + " (" + FU_HOWN[q.how] + (q.cov ? "، متغطي" : "") + (q.e.asleep ? "، نايم" : "") + ")"; }).join(" · "); items.appendChild(od); }
    var gb = document.createElement("div"); gb.className = "cg";
    FU_HOW.forEach(function (h) { fuMkBtn(gb, "نام " + FU_HOWN[h], function () { if (player.fuBed && player.fuBed.o === o) { player.fuBed.q.how = h; fuClearCache(o.id); } else fuLieMe(o, h); closeMenu(); }); });
    items.appendChild(gb);
  }
  if (o.kind == "wardrobe") fuMkBtn(items, PS.wear ? "اخلع الملابس الشتوية" : "البس ملابس شتوية", function () { plWearToggle(); buildMenu("fu"); });
  fuMkBtn(items, "رجوع", function () { closeMenu(); }, "cancel");
}

// ---------- أمير: ينام بسريره بالليل (22:00 → 06:45) لو كان بالغرفة ----------
var FU_AMIR = null, fuTickT = 0, fuLastMin = -1;
function fuNPC(name) { for (var i = 0; i < ents.length; i++) if (ents[i].name == name) return ents[i]; return null; }
function fuInBro(e) { var b = bAt(e.x, e.y); if (!b || b.id != "s4" || e.floor != 1) return false; var c = Math.floor((e.x - b.x) / CS), r = Math.floor((e.y - b.y) / CS), li = b.ri[1][r * b.w + c]; return li >= 0 && b.lv[1][li].k == "bro"; }
function fuTick(dt) {
  fuTickT -= dt; if (fuTickT > 0) return; fuTickT = 0.5;
  var t = Math.floor(clockMin) % 1440, am = fuNPC("أمير نجيم");
  if (FUS.cupDay != dayN && t >= 360) { FUS.cupDay = dayN; if (!FUS.cup) { FUS.cup = 1; fuClearCache("dresser"); } }
  if (am && !am.path && fuInBro(am)) {
    var night = t >= 22 * 60 || t < 6 * 60 + 45;
    if (night && !am.fuBed) { if (fuBedLie(am, FUID.bedA, ["back", "side", "sideN", "belly"][Math.floor(Math.random() * 4)], true)) { am.asleep = true; var c = FUC.bedA; if (!c.s[1].slots[0] && c.s[2].slots[0]) { c.s[1].slots[0] = c.s[2].slots[0]; c.s[2].slots[0] = null; } am.fuBed.q.cov = !!c.s[1].slots[0]; fuBedPlace(FUID.bedA); } }
    else if (!night && am.fuBed && am.asleep) { // يصحى ويطوي بطانيته
      var o = am.fuBed.o, cc = FUC[o.ct]; fuLeave(am);
      if (o.id == "bedA" && cc.s[1].slots[0] && !cc.s[2].slots[0] && !fuOcc(o).some(function (q) { return q.cov; })) { cc.s[2].slots[0] = cc.s[1].slots[0]; cc.s[1].slots[0] = null; fuClearCache(o.id); }
    }
  }
  // المنبهات: جوال ستيفن 06:30، ومنبه أمير الرقمي 06:45
  if (fuLastMin >= 0 && fuLastMin != t && (t - fuLastMin + 1440) % 1440 < 20) {
    var crossed = function (m) { return (fuLastMin < m && t >= m) || (fuLastMin > t && (t >= m || fuLastMin < m)); };
    var here = fuInBro(player);
    if (FUS.alarmS && crossed(390) && here) { fuSnd("phone"); log("جوال ستيفن يرن: 06:30."); }
    if (FUS.alarmA && crossed(405) && here) { fuSnd("alarm"); log("منبه أمير الرقمي يزعج الغرفة: 06:45!"); }
  }
  fuLastMin = t;
}
PL_WAKERS.push(function (s, dur) {
  if (!fuInBro(player)) return null;
  var t = Math.floor(clockMin) % 1440, best = null;
  if (FUS.alarmS) { var m = (390 - t + 1440) % 1440; if (m > 5 && m < dur) best = { at: m, why: "رن منبه جوال ستيفن" }; }
  if (FUS.alarmA) { var m2 = (405 - t + 1440) % 1440; if (m2 > 5 && m2 < dur && (!best || m2 < best.at)) best = { at: m2, why: "منبه أمير الرقمي أزعجه" }; }
  return best;
});

// ---------- الأنوار داخل الغرفة بالليل ----------
INDOOR_LIGHTS = function () {
  var b = BID.s4, out = []; if (!b || !inView(b) || shownFloor(b, mode()) != 1) return out;
  var cl = [b.x + 70, b.y - 14, 92, 114];
  function L(x, y, r, lv, col) { out.push({ x: b.x + x, y: b.y + y, r: r, lv: lv, col: col, clip: cl }); }
  if (FUS.ceil) L(115, 46, 78, 0.97, "255,236,200");
  if (FUS.lampS) L(86, 28, 24, 0.85, "255,214,150");
  if (FUS.lampA) L(86, 58, 24, 0.85, "255,214,150");
  if (FUS.night) L(144, 14, 13, 0.55, "255,200,130");
  if (FUS.pc) L(84, 37, 11, 0.45, "160,210,255");
  if (FUS.lap) L(83, 52, 9, 0.4, "170,210,250");
  return out;
};

// ---------- الحفظ ----------
function fuSave() {
  var c = {}; Object.keys(FUC).forEach(function (k) { c[k] = FUC[k].s.map(function (s) { return s.slots.map(function (x) { return x || ""; }).join(","); }); });
  var occ = []; ["bedS", "bedA"].forEach(function (id) { fuOcc(FUID[id]).forEach(function (q) { occ.push([id, ents.indexOf(q.e), q.how, q.cov ? 1 : 0, q.spot, q.e.asleep ? 1 : 0]); }); });
  var seat = player.seat && (player.seat.fu || player.seat.bed) ? [(player.seat.fu || player.seat.bed).id, player.seat.bed ? 1 : 0] : null;
  return { c: c, s: FUS, occ: occ, seat: seat, pose: player.pose == "yoga" || player.pose == "sitf" ? player.pose : "" };
}
function fuLoad(d) {
  if (!d) return;
  if (d.s) Object.keys(FUS).forEach(function (k) { if (typeof d.s[k] == "number") FUS[k] = d.s[k]; });
  if (d.c) Object.keys(d.c).forEach(function (k) {
    var C = FUC[k]; if (!C) return;
    d.c[k].forEach(function (str, si) { var sec = C.s[si]; if (!sec) return; var ids = String(str).split(","); sec.slots = sec.slots.map(function (z, i) { var id = ids[i]; return id && PKDEF[id] ? id : null; }); });
  });
  (d.occ || []).forEach(function (q) { var o = FUID[q[0]], e = ents[q[1]]; if (!o || !e) return; fuBedLie(e, o, q[2], !!q[3]); if (e.fuBed) { e.fuBed.q.spot = q[4] || 0; e.asleep = !!q[5]; } });
  ["bedS", "bedA"].forEach(function (id) { fuBedPlace(FUID[id]); });
  if (d.seat && !player.fuBed) { var so = FUID[d.seat[0]]; if (so) { var st = d.seat[1] ? fuBedEdge(so) : fuChairSeat(so); fuSitOn(st); } }
  FSPR = {};
}
// أي قطعة أثاث تحت النقرة (حسب الرسم)
function fuTapAt(x, y) {
  var best = null;
  FU.forEach(function (o) {
    if (!fuShown(o) || o.kind == "ceil" || o.kind == "rug") return;
    var b = BID[o.b], x0 = b.x + o.x - o.pad[0], y0 = b.y + o.y - o.H - o.pad[2], x1 = b.x + o.x + o.w + o.pad[1], y1 = b.y + o.y + o.d;
    if (o.kind == "window") { y0 = b.y + o.y - WALLH * AR; y1 = y0 + o.d; }
    if (o.kind == "shelfA" || o.kind == "switch") { y0 = b.y + o.y; y1 = y0 + 4; }
    if (o.kind == "mat") { if (!FUS.mat) { y0 = b.y + o.y - 1.5; y1 = b.y + o.y + 2; } else { var m = fuMatRect(); x0 = b.x + m[0]; y0 = b.y + m[1]; x1 = x0 + m[2]; y1 = y0 + m[3]; } }
    if (x >= x0 && x <= x1 && y >= y0 && y <= y1 && (!best || (o.by || 0) > (best.by || 0))) best = o;
  });
  return best;
}
// السكان ما يطلعون داخل الأثاث (مثلًا أمير لما يتوزع عشوائيًا بالغرفة)
function fuUnstick(e) {
  if (e.fuBed || e.seat || !fuBlockAt(e.x, e.y, e.floor)) return;
  var b = bAt(e.x, e.y); if (!b) return;
  for (var r = 2; r < 40; r += 2) for (var a = 0; a < 6.28; a += 0.4) {
    var x = e.x + Math.cos(a) * r, y = e.y + Math.sin(a) * r;
    if (bAt(x, y) === b && bhStepTo(e, x, y) >= 0 && !fuBlockAt(x, y, e.floor)) { e.x = x; e.y = y; return; }
  }
}

// ---------- الحفظ والتحميل (يُحفظ جسد ستيفن ويديه وأغراض الأرض) ----------
saveState = function () {
  var st = { v: 4, t: clockMin, d: dayN, z: zoom, cx: cam.x, cy: cam.y, p: ents.map(function (e) { return [e.floor, Math.round(e.x * 10) / 10, Math.round(e.y * 10) / 10]; }) };
  var ps = {}; ["energy", "hunger", "sleep", "bladder", "thirst", "blood", "pain"].forEach(function (k) { ps[k] = Math.round(PS[k] * 10) / 10; });
  st.pl = { s: ps, inj: PS.injuries, h: PS.hands, run: PS.run ? 1 : 0, bt: Math.round(PS.bt * 100) / 100, wear: PS.wear, wx: { ev: WX.ev, next: WX.next, oc: WX.oc, pend: WX.pend, wet: Math.round(WX.wet * 1000) / 1000, dust: WX.dust, dry: WX.dry || 0 }, dr: DOORS.map(function (d) { return (d.open ? 1 : 0) + (d.locked ? 2 : 0); }).join(""),
    ln: PROPS.map(function (pr, i) { return pr.slots && pr.slots.some(function (x) { return x; }) ? [i, pr.slots] : null; }).filter(function (x) { return x; }),
    g: OBJS.filter(function (o) { return o.it.item; }).map(function (o) { var g = [o.it.id, Math.round(o.x * 10) / 10, Math.round(o.y * 10) / 10]; if (o.drop) g.push(1, o.b ? o.b.id : "", o.f || 0); return g; }) };
  st.pl.fu = fuSave();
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
  if (pl && pl.fu) fuLoad(pl.fu);
  if (pl && pl.fu && pl.fu.pose) { player.pose = pl.fu.pose; }
  ents.forEach(fuUnstick);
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
.fuw{background:#3a3026;border-radius:12px;padding:8px;text-align:center;direction:ltr}
.fuimg{display:inline-block;max-width:100%;width:100%;object-fit:contain;image-rendering:pixelated;image-rendering:crisp-edges}
.fush{font-size:12px;color:#A9D6B4;font-weight:bold;margin:10px 2px 4px}
.fusl{display:grid;grid-template-columns:repeat(5,1fr);gap:5px;direction:rtl}
.fus{aspect-ratio:1;border:2px solid rgba(255,255,255,.35);border-radius:8px;background:rgba(0,0,0,.25);padding:2px;color:#ddd;display:flex;flex-direction:column;align-items:center;justify-content:center;overflow:hidden}
.fus.e{border-style:dashed;border-color:rgba(255,255,255,.18)}
.fus img{width:70%;height:62%;object-fit:contain;image-rendering:pixelated}
.fus span{display:block;width:100%;font-size:8px;line-height:1.1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.futabs{display:flex;gap:4px;margin-bottom:6px}
.futabs button{flex:1;border:0;border-radius:8px;background:#343a50;color:#fff;font-size:12px;padding:8px 2px}
.futabs button.on{background:#A9D6B4;color:#111;font-weight:bold}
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