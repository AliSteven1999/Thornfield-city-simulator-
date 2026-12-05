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
  if (h && h.ent) { // الشخصيات: الاسم أصلًا فوق راسها، فالنقرة بس تفتح الحوار لو قريب
    if (!h.ent.player && bhSame(h.ent, player) && bhDist(h.ent, player) <= 60) { BEH_HOOKS.onDialogue(h.ent); return; }
    infoEl.style.display = "none"; sel = null; return;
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
var PWALK = 17, PRUN = 40;   // مشي ≈ 3.4 م/ث، ركض ≈ 8 م/ث (الخانة 10 وحدات = مترين)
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
  var min = dt * GAME_MPS;   // دقائق اللعبة اللي مرت (كل 5 ثواني = دقيقة)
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
  if (running) { PS.energy -= 1.3 * dt; PS.sleep = pClamp(PS.sleep + 0.22 * dt); } // الركض يتعب بس يطيّر النعاس شوي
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
  var bIn = bAt(player.x, player.y), Ta = tempAt(player.x, player.y), Wm = fuWarmth(), warm = Wm >= 16;
  var felt = Ta + (Wm - 7) * 0.9 - (bIn ? 0 : 4 * wxIs("gale") + 2 * wxIs("breeze") + 3 * wxIs("thunder"));
  var bz = bIn ? 0 : (WX.ev && WX.ev.id == "blizzard" ? wxStormAt(player.x, player.y) : 0);
  var btT = 37 + (felt < 16 ? (felt - 16) * 0.07 : 0) + (felt > 29 ? (felt - 29) * 0.07 : 0) + (running ? 0.5 : (moved ? 0.12 : 0)) - bz * 1.2;
  btT = Math.max(34.5, Math.min(39.5, btT));
  PS.bt += (btT - PS.bt) * Math.min(1, dt * 0.02);
  // البرد: العاصفة الثلجية، أو طالع برا بالشتاء بدون ملابس شتوية، أو حرارة جسمه نازلة
  var coldT = Math.max(bz * (warm ? 0.75 : 1), (!bIn && season == 3 && !warm) ? Math.min(1, 0.45 + (4 - Ta) / 14) : 0, (36.5 - PS.bt) / 1.2);
  coldT = Math.max(0, Math.min(1, coldT));
  PS.cold += (coldT - PS.cold) * Math.min(1, dt * (coldT > PS.cold ? 0.25 : 0.12));
  var heatT = Math.max(0, Math.min(1, (PS.bt - 37.3) / 1.2 + (Wm > 12 && Ta > 18 ? Math.min(0.6, (Wm - 12) / 12 + 0.15) : 0)));
  PS.heat += (heatT - PS.heat) * Math.min(1, dt * 0.15);
  if (PS.heat > 0.05) PS.thirst = pClamp(PS.thirst - PRATE.thirst * min * PS.heat * 1.5);
  if (PS.cold > 0.05) PS.energy = Math.max(0, PS.energy - PS.cold * 0.08 * dt);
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
function plObjImg(o) { return o.it.fu ? (typeof fuIco == "function" && fuIco(o.it.id) || fuIcon(o.it.item)) : seasonImg(o.it.img); }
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
  var sh = typeof fuStackHand == "function" && o.it && o.it.id ? fuStackHand(o.it.id) : null;
  if (sh) { OBJS.splice(OBJS.indexOf(o), 1); fuStackAdd(sh, o.it.id); return; }
  if (typeof fuHVol == "function" && o.it && o.it.id && fuHVol(o.it.id) > HANDMAX) { log("كبير مرة، ستيفن ما يقدر يشيله."); return; }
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
  if (l && l.t == "bath") a.push(["استخدم الحمام", function () { PS.bladder = 100; plAdvance(4); log("ستيفن استخدم الحمام وغسل يديه."); }, PS.bladder > 90, "toilet"]);
  if (l && (l.t == "bath" || l.t == "kitchen")) a.push(["اشرب ماء", function () { PS.thirst = pClamp(PS.thirst + 35); PS.bladder = pClamp(PS.bladder - 5); plAdvance(1); log("ستيفن شرب ماء."); }, PS.thirst > 95, "thirst"]);
  fuActions(a); // أثاث الغرف (السرير، الخزانة، المكتب...)
  if (player.pose) a.push([player.seat || player.fuBed ? "قوم" : "وقوف", plStand, false, "body"]);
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
  dance: { n: "يرقص", en: -0.7, sl: 1, wake: 0.3, th: 1.2, calm: 0.5, hr: 38, br: 9 },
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
// كل الكراسي (برا وداخل البيت) بدالة وحدة: المسافة تنحسب من وسط الكرسي
function plNearSeat() {
  var best = null, bd = 9;
  if (typeof FU != "undefined") FU.forEach(function (o) {
    if (o.kind != "chair" || !fuHere(o)) return; var st = fuChairSeat(o); if (st.who && st.who !== player) return;
    var b = BID[o.b], d = Math.hypot(player.x - (b.x + o.x + o.w / 2), player.y - (b.y + o.y + o.d / 2)); if (d < bd) { bd = d; best = st; }
  });
  if (bAt(player.x, player.y)) return best;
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
  if (st.fu || st.bed) { fuSitOn(st); return; }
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
      '<span class="pv">' + plUnit(b[0], v) + '</span></div>';
  });
  var pain = plPain();
  if (!pstMin) {
    h += '<div class="px">' + PXI("injury") + " " + (PS.injuries.length ? PS.injuries.length + " جروح" : "بلا جروح") + ' · ' + (pain > 0 ? "ألم " + Math.round(pain) + "%" : "بلا ألم") + '</div>';
    var Ta2 = Math.round(tempAt(player.x, player.y));
    h += '<div class="px">' + PXI("temp") + " الجسم " + PS.bt.toFixed(1) + "° · المكان " + Ta2 + "°C" + (PS.cold > 0.3 ? " يرتجف" : (PS.heat > 0.3 ? " يعرق" : "")) + " · " + PXI("coat") + " " + Math.round(fuWarmth()) + '</div>';
    h += '<div class="px">' + PXI("body") + " الوزن " + PL_BODY.kg + " كغ · الطول " + PL_BODY.cm + ' سم</div>';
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
    var lyg = p.act == "lie" || p.act == "bed";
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
// نقرة على جسم شخصية بالضبط (مو دايرة كبيرة حولها) — ستيفن نفسه ما ياخذ النقرة من الأثاث
function tapEntTight(x, y) {
  var m = mode(), best = null, bd = 99;
  ents.forEach(function (e) { if (e === player || !visible(e, m)) return; var dx = Math.abs(e.x - x), top = e.y - 14; if (dx < 4.5 && y > top - 1 && y < e.y + 2.5 && dx < bd) { bd = dx; best = e; } });
  return best;
}
hitTest = function (x, y) {
  var te = tapEntTight(x, y);
  if (te) return { t: te.name, l: [], x: te.x, y: te.y, r: 10, ent: te };
  // الأغراض على الأرض (قريب من النقرة بالضبط)
  var gb = plGroundAt(x, y);
  if (gb) { // لمس غرض على الأرض: لو قريب ياخذه، لو بعيد يقول اقترب
    if (plGroundNear(gb)) { plTapPick(gb); return null; }
    var gk = PK[gb.it.item]; return { t: gk ? fuItName(gb.it.id) : "", l: ["بعيد. اقترب منه بستيفن والمسه عشان تاخذه."], x: gb.x, y: gb.y - 3, r: 5 };
  }
  // الأثاث: أي نقرة على رسمه (مع هامش)
  var fo0 = gb ? null : fuTapAt(x, y);
  if (fo0) {
    if (fuDist(fo0, player.x, player.y) < 9) { fuTouch(fo0); return null; }
    return { t: fo0.n, l: ["بعيد. اقترب منه بستيفن والمسه."], x: player.x, y: player.y - 10, r: 4 };
  }
  var r = _htP(x, y);
  if (r && r.ent) return r;
  var best = null, bd = Math.max(6, 14 / scale());
  OBJS.forEach(function (o) {
    if (!o.it.item || !plObjImg(o) || (o.b && !plObjShown(o))) return;
    var d = Math.hypot(o.x - x, o.y - 3 - y); if (d < bd) { bd = d; best = o; }
  });
  if (best) { var pk = PK[best.it.item]; return { t: pk.name, l: [pk.info, "بعيد. اقترب منه بستيفن والمسه عشان تاخذه."], x: best.x, y: best.y - 3, r: 6 }; }
  var fo = fuTapAt(x, y);
  if (fo) {
    if (fuDist(fo, player.x, player.y) < 8) { fuTouch(fo); return null; }
    return { t: fo.n, l: ["بعيد. اقترب منه بستيفن والمسه."], x: player.x, y: player.y - 10, r: 4 };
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
    [["", "وقوف"], ["sitf", "اجلس على الأرض"], ["lie", "تمدد على الأرض"], ["dance", "ارقص"], ["yoga", "يوغا"]].forEach(function (x) {
      addItem((cur == x[0] ? "◂ " : "") + x[1], function () { plSetPose(x[0]); closeMenu(); }, false, cur == x[0] ? "cur" : "");
    });
    if (nb || cur == "sit") addItem((cur == "sit" ? "◂ " : "") + "اجلس على " + (nb ? nb.pr.n : "الكرسي"), function () { var s2 = plNearSeat(); if (s2) plSit(s2); closeMenu(); }, !nb, cur == "sit" ? "cur" : "");
    var nbB = player.fuBed ? player.fuBed.o : null;
    if (!nbB) FU.forEach(function (o) { if (o.kind == "bed" && fuHere(o) && fuDist(o, player.x, player.y) < 5 && (!nbB || fuDist(o, player.x, player.y) < fuDist(nbB, player.x, player.y))) nbB = o; });
    if (nbB) FU_HOW.forEach(function (h) { var curB = player.fuBed && player.fuBed.q.how == h; addItem((curB ? "◂ " : "") + "تمدد " + FU_HOWN[h] + " على " + nbB.n, function () { if (player.fuBed && player.fuBed.o === nbB) { player.fuBed.q.how = h; fuClearCache(nbB.id); } else fuLieMe(nbB, h); closeMenu(); }, false, curB ? "cur" : ""); });
    if (nbB && !player.fuBed) addItem("اجلس على طرف " + nbB.n, function () { fuSitOn(fuBedEdge(nbB)); closeMenu(); });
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
var FUS = { mx: 0, my: 0, mb: "s4", mf: 1, pwOff: 0, pwHr: -1, ceil: 0, lampS: 0, lampA: 0, night: 1, pc: 0, lap: 0, curtain: 1, mat: 0, water: -9, alarmA: 1, alarmS: 1, cup: 0, tea: 1, cupDay: -1 };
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
  fuIt("st_sock_w", "socks", "جورب أبيض (ستيفن)", W_, 6, { cloth: { type: "sock", col: W_ } }),
  fuIt("st_sock_sky", "socks", "جورب سماوي (ستيفن)", SKY, 4, { cloth: { type: "sock", col: SKY } }),
  fuIt("st_sock_br", "socks", "جورب بني (ستيفن)", "#7a5236", 4, { cloth: { type: "sock", col: "#7a5236" } }),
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
  fuIt("am_sock_g", "socks", "جورب رمادي (أمير)", "#8a8c92", 4, { cloth: { type: "sock", col: "#8a8c92" }, info: "بعضها مثقوب قليلًا." }),
  fuIt("am_sock_b", "socks", "جورب أسود (أمير)", "#26262c", 4, { cloth: { type: "sock", col: "#26262c" }, info: "بعضها مثقوب قليلًا." }),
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
fuCt("drs2", "الدرج الثاني: جوارب وملابس نوم", [["ستيفن", "wear", IT.d2.filter(function (z) { return z.indexOf("st_") == 0; }), 18], ["أمير", "wear", IT.d2.filter(function (z) { return z.indexOf("am_") == 0; }), 14]]);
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
fuAdd({ id: "bedS", kind: "bed", n: "سرير ستيفن", x: 80.3, y: 10.6, w: 17, d: 10, H: 7, head: "W", wood: 1, ct: "bedS", mh: 3 });
fuAdd({ id: "bedA", kind: "bed", n: "سرير أمير", x: 132.7, y: 64.5, w: 17, d: 10, H: 6.5, head: "E", wood: 0, ct: "bedA", mh: 3 });
fuAdd({ id: "mat", kind: "mat", n: "سجادة اليوغا", x: 114, y: 10.4, w: 10, d: 2.2, H: 2, hit: false });
fuAdd({ id: "books", kind: "bookshelf", n: "مكتبة ستيفن", x: 98, y: 10.4, w: 14, d: 5, H: 16, ct: "books" });
fuAdd({ id: "dresser", kind: "dresser", n: "الجرار (خزانة الأدراج)", x: 141, y: 10.6, w: 9, d: 11, H: 6, pad: [1.5, 0, 0], ct: "drtop" });
fuAdd({ id: "ward", kind: "wardrobe", n: "الخزانة المشتركة", x: 140, y: 36, w: 10, d: 27, H: 14, pad: [2, 0, 0], ct: "ward" });
fuAdd({ id: "desk", kind: "desk", n: "المكتب المشترك", x: 80, y: 29, w: 8, d: 35, H: 5, pad: [0, 0.75, 0], ct: "desk" });
fuAdd({ id: "chairS", kind: "chair", n: "كرسي ستيفن", x: 90, y: 35, w: 6, d: 6, H: 9.5, col: "#d8c49c", frame: "#a8784a", seat: 1, hit: true });
fuAdd({ id: "chairA", kind: "chair", n: "كرسي أمير", x: 90, y: 51, w: 6, d: 6, H: 9.5, col: "#4a4c58", frame: "#6a4a30", seat: 1, hit: true });
fuAdd({ id: "trash", kind: "trash", n: "سلة المهملات", x: 81, y: 66, w: 5, d: 5, H: 6, ct: "trash" });
fuAdd({ id: "hang", kind: "hanger", n: "العلّاقة المعدنية", x: 101, y: 72, w: 4, d: 4, H: 15, ct: "hang" });
fuAdd({ id: "rug", kind: "rug", n: "السجادة الكريمية", x: 99, y: 31, w: 32, d: 26, H: 0, flat: 1 });
fuAdd({ id: "win", kind: "window", n: "النافذة والأصص", x: 70, y: 30, w: 10, d: 40, H: 0, wall: "W", ct: "sill", near: [80, 28, 14, 44] });
fuAdd({ id: "shelfA", kind: "shelfA", n: "رف أمير والمنبه", x: 136, y: 76, w: 12, d: 0, H: 0, wall: "S", ct: "shelfA", near: [131, 60, 19, 18] });
fuAdd({ id: "ceil", kind: "ceil", n: "الثريا البيضاء", x: 112, y: 42, w: 6, d: 6, H: 0, wall: "C" });
fuAdd({ id: "marksN", kind: "marks", n: "", x: 119, y: -1, w: 20, d: 10, H: 0, wall: "N", deco: 1 });
fuAdd({ id: "marksS", kind: "marks", n: "", x: 112, y: 78, w: 16, d: 8, H: 0, wall: "S", deco: 1 });
fuAdd({ id: "switch", kind: "switch", n: "مفتاح النور", x: 101.2, y: 83, w: 1.6, d: 0, H: 0, wall: "S", near: [92, 70, 16, 22] });

// ---------- الرسم ----------
var FSPR = {};
function fuSprite(o, key, paint, wU, hU) { // صورة مخبّأة حسب الحالة
  var k = o.id + ":" + key; if (FSPR[k]) return FSPR[k];
  var c = mk(Math.ceil(wU * FR) + 2, Math.ceil(hU * FR) + 2), g = c.getContext("2d");
  g.translate(1, 1); paint(g, mul(hs(o.id) + 3)); g.setTransform(1, 0, 0, 1, 0, 0);
  if (o.kind != "rug" && o.kind != "ceil" && o.kind != "switch" && o.kind != "marks") fuGrit(c, mul(hs(o.id) + 77), o.kind == "mat" ? 0.3 : 1);
  return (FSPR[k] = o.kind == "marks" ? c : fuOutline(c));
}
// عيوب صغيرة تخلي الأثاث مستعمل وحقيقي: خدوش فاتحة، نقر غامقة، حواف مهترئة، اختلاف لون خفيف
//   (الخدوش بس على الخشب والمعدن، مو على الشراشف والأقمشة البيضاء)
function fuGrit(cv, rng, amt) {
  var W = cv.width, H = cv.height, g = cv.getContext("2d"), im = g.getImageData(0, 0, W, H), d = im.data;
  function at(x, y) { return (y * W + x) * 4; }
  function woody(i) { var r = d[i], gg = d[i + 1], b = d[i + 2]; return d[i + 3] > 200 && ((r - b > 26 && r > 60) || (r + gg + b < 260 && Math.abs(r - b) < 40)); }
  function tint(i, f) { for (var k = 0; k < 3; k++) d[i + k] = Math.max(0, Math.min(255, d[i + k] * f + (f > 1 ? 6 : 0))); }
  var A = W * H, i, x, y;
  // اختلاف لون بسيط (بكسل بكسل) عشان ما يكون كل شي سادة
  for (i = 0; i < A; i++) { var p = i * 4; if (d[p + 3] > 200 && rng() < 0.22) tint(p, 0.95 + rng() * 0.09); }
  // خدوش
  var n = Math.round(A / 420 * amt);
  for (var s = 0; s < n; s++) {
    x = rng() * W | 0; y = rng() * H | 0; if (!woody(at(x, y))) continue;
    var dx = rng() < 0.5 ? 1 : -1, dy = rng() < 0.6 ? (rng() < 0.5 ? 1 : 0) : 0, L = 2 + (rng() * 6 | 0), lt = rng() < 0.7;
    for (var k2 = 0; k2 < L; k2++) { if (x < 0 || y < 0 || x >= W || y >= H) break; var q = at(x, y); if (!woody(q)) break; tint(q, lt ? 1.22 : 0.78); x += dx; if (rng() < 0.5) y += dy; }
  }
  // نقر وبقع صغيرة
  n = Math.round(A / 900 * amt);
  for (s = 0; s < n; s++) { x = rng() * (W - 2) | 0; y = rng() * (H - 2) | 0; var q2 = at(x, y); if (!woody(q2)) continue; tint(q2, 0.72); if (rng() < 0.4) tint(at(x + 1, y), 0.84); }
  // حواف مهترئة: أطراف أفتح شوي بأماكن عشوائية
  for (y = 1; y < H - 1; y++) for (x = 1; x < W - 1; x++) {
    var c0 = at(x, y); if (d[c0 + 3] < 200) continue;
    if ((d[at(x - 1, y) + 3] < 100 || d[at(x, y + 1) + 3] < 100) && woody(c0) && rng() < 0.18 * amt) tint(c0, 1.16);
  }
  g.putImageData(im, 0, 0);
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
  var wood = o.wood ? (o.wc || "#c49866") : null, metal = "#5a5e68", sheet = o.sheet || (o.wood ? "#a8d4ee" : "#3e4048"), hb = 6, fb = 6, fh = o.wood ? 18 : 16;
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
    else if (o.id == "ndBed") { if (c.s[3].slots.indexOf(NDIT.under[0]) >= 0) fR(g, hb + 10, fy + 9, 16, 3, "#f4d0dc"); if (c.s[3].slots.indexOf(NDIT.under[1]) >= 0) { fR(g, hb + 32, fy + 10, 4, 2, "#f6b8cc"); fR(g, hb + 37, fy + 10, 4, 2, "#f6b8cc"); } }
    else {
      if (c.s[3].slots.indexOf(IT.underA[0]) >= 0) fR(g, hb + 8, fy + 9, 16, 3, "#5a4a3a");
      if (c.s[3].slots.indexOf(IT.underA[1]) >= 0) fR(g, hb + 30, fy + 9, 12, 3, "#c89a5a");
    }
    // سطح المرتبة والملاءة
    fR(g, hb, top, W - hb - fb, D, sheet);
    fR(g, hb, top, W - hb - fb, 2, shade(sheet, 0.12)); fR(g, hb, top + D - 2, W - hb - fb, 2, shade(sheet, -0.08));
    for (var i = 0; i < 9; i++) { var wx = hb + 4 + (rng() * (W - hb - fb - 10) | 0), wy = top + 3 + (rng() * (D - 6) | 0); fR(g, wx, wy, 3 + (rng() * 5 | 0), 1, shade(sheet, -0.07)); }
    if (o.flor) for (var fi = 0; fi < 16; fi++) { var fx2 = hb + 3 + (rng() * (W - hb - fb - 6) | 0), fy2 = top + 2 + (rng() * (D - 4) | 0); fP(g, fx2, fy2, "#ffffff"); fP(g, fx2 + 1, fy2, "#e86a9a"); }
    // الوسائد
    c.s[0].slots.forEach(function (id, k) {
      if (!id) return;
      var pc = fuCol(id), one = c.s[0].slots.filter(function (x) { return x; }).length == 1 && !occ.length;
      var nf = c.s[0].slots.filter(function (x) { return x; }), many = c.s[0].slots.length > 2, ki = nf.indexOf(id), sp3 = Math.floor((D - 2) / Math.max(2, nf.length));
      var py = many ? top + 1 + ki * sp3 : (one ? top + 4 : top + 2 + k * (D / 2 - 1)), ph = many ? sp3 - 2 : (one ? D - 8 : D / 2 - 3);
      fR(g, hb + 2, py, 15, ph, pc); fR(g, hb + 3, py - 1, 13, 1, pc); fR(g, hb + 3, py + ph, 13, 1, shade(pc, -0.25));
      fR(g, hb + 2, py, 15, 2, shade(pc, 0.12)); fR(g, hb + 6, py + (ph / 2 | 0), 7, 1, shade(pc, -0.08)); fP(g, hb + 2, py, "rgba(0,0,0,0)");
      fR(g, hb + 16, py + 1, 1, ph - 1, shade(pc, -0.18));
      if (fuIK(id) == "apillow") fuAniPil(g, hb + 2, py, 15, ph, id);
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
function fuPaintBooks(o, g, rng) { // مكتبة ستيفن واقفة (2.5D): سطح علوي + وجه أمامي بثلاث رفوف + جانب
  var W = o.w * FR, D = o.d * FR, H = o.H * FR, wd = "#9a6a40", c = FUC.books, SW = 5;
  // السطح العلوي (نشوفه من فوق) وعليه غبار وأغراض صغيرة
  fWood(g, 0, 0, W, D, shade(wd, 0.16), rng); fR(g, 0, 0, W, 1, shade(wd, 0.4)); fR(g, 0, D - 2, W, 2, shade(wd, -0.05));
  fR(g, W - 14, 4, 8, 9, "#6a8a5a"); fR(g, W - 13, 3, 6, 3, "#8ab06a"); fR(g, W - 15, 11, 10, 5, "#c87a4a"); fR(g, W - 15, 11, 10, 1, "#e0a070"); // نبتة صغيرة بأصيص
  fR(g, 5, 6, 12, 8, "#f0ece0"); fR(g, 5, 6, 12, 1, "#ffffff"); fR(g, 7, 8, 8, 1, "#b8b4a8"); fR(g, 7, 10, 6, 1, "#b8b4a8"); // ورقة منسية فوق
  // الوجه الأمامي
  var y0 = D, th = (H - 6) / 3 | 0;
  fR(g, 0, y0, W, H, shade(wd, -0.08));
  for (var t = 0; t < 3; t++) {
    var sy = y0 + 3 + t * th, by = sy + th - 3;
    fR(g, SW, sy, W - SW * 2, th - 3, "#3e2a1c"); fR(g, SW, sy, W - SW * 2, 3, "#2a1c12"); // عمق الرف (ظل خلفي)
    var x = SW + 1;
    c.s[t].slots.forEach(function (id, i) {
      if (!id) return;
      var bw = 4 + (hs(String(id)) % 3), bh = th - 7 - (hs(String(id) + "h") % 4), lean = x + bw > W - SW - 2;
      if (lean) return; // ما يتسع
      var bc = fuCol(id), b2 = fuCol2(id);
      fR(g, x, by - bh, bw, bh, bc); fR(g, x, by - bh, bw, 1, shade(bc, 0.25)); fR(g, x + bw - 1, by - bh, 1, bh, shade(bc, -0.3));
      fR(g, x + 1, by - bh + 2, bw - 2, 1, b2); fR(g, x + 1, by - 4, bw - 2, 1, b2);
      if (hs(String(id) + "w") % 3 == 0) fR(g, x, by - bh + (bh >> 1), 1, 2, shade(bc, 0.35)); // كعب مهترئ
      x += bw + (hs(String(id) + "g") % 4 == 0 ? 1 : 0);
    });
    fWood(g, 0, by, W, 3, wd, rng); fR(g, 0, by, W, 1, shade(wd, 0.3)); fR(g, 0, by + 2, W, 1, shade(wd, -0.3));
  }
  fWood(g, 0, y0, SW, H, shade(wd, 0.02), rng, 1); fWood(g, W - SW, y0, SW, H, shade(wd, -0.16), rng, 1); // الجوانب (اليمين بالظل)
  fR(g, 0, y0, 1, H, shade(wd, 0.25)); fR(g, W - 1, y0, 1, H, shade(wd, -0.35));
  fR(g, 0, y0, W, 2, shade(wd, 0.3)); fR(g, 0, y0 + H - 3, W, 3, shade(wd, -0.25)); // قاعدة
  fR(g, 2, y0 + H - 1, 3, 1, "#3a2416"); fR(g, W - 5, y0 + H - 1, 3, 1, "#3a2416"); // رجول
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
  fEl(g, lx + 4, ly + 3, 5, 3.5, fuLit("night") ? "#ffe6a0" : "#f4ead4"); fEl(g, lx + 4, ly + 2, 3, 1.5, fuLit("night") ? "#fff8d8" : "#ffffff");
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
  fEl(g, 6, 9, 3.5, 2.5, "#e8e6e0"); fLine(g, 6, 8, 12, 3, "#d8d6d0"); fEl(g, 14, 4, 4.5, 3, fuLit("lampS") ? "#ffe680" : "#e4e2dc"); fEl(g, 14, 4, 2, 1.2, fuLit("lampS") ? "#fffbe0" : "#9a9a96");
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
  fEl(g, 6, D - 9, 3.5, 2.5, "#2a2a30"); fLine(g, 6, D - 10, 12, D - 15, "#3a3a42"); fEl(g, 14, D - 16, 4.5, 3, fuLit("lampA") ? "#ffe8a0" : "#2e2e36"); if (fuLit("lampA")) fEl(g, 14, D - 16, 2, 1.2, "#fff8d8");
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
  var RC = o.rc || ["#d8ccb0", "#efe6d0", "#e2d8c0", "#faf4e4", "#d4c8ac", "#ddd2b8"];
  fEl(g, cx, cy, cx - 1, cy - 1, RC[0]); fEl(g, cx, cy, cx - 3, cy - 3, RC[1]);
  for (var y = 0; y < D; y++) for (var x = 0; x < W; x++) {
    var e = Math.pow((x + 0.5 - cx) / (cx - 3), 2) + Math.pow((y + 0.5 - cy) / (cy - 3), 2); if (e > 1) continue;
    var r = rng(); if (r < 0.18) fP(g, x, y, RC[2]); else if (r < 0.26) fP(g, x, y, RC[3]); else if (r < 0.29) fP(g, x, y, RC[4]);
  }
  for (var a = 0; a < 6.283; a += 0.05) { var ex = cx + Math.cos(a) * (cx - 6), ey = cy + Math.sin(a) * (cy - 6); fP(g, ex, ey, RC[5]); }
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
  fEl(g, c, c, c - 1, c - 1, "#e8e6e0"); fEl(g, c, c, c - 3, c - 3, fuLit(o.lk || "ceil") ? "#fff6d8" : "#f8f8f4"); fEl(g, c - 3, c - 3, 4, 3, "#ffffff"); fEl(g, c, c, 2, 2, "#c8c4b8");
}
// علامات على الجدار: خدوش، أثر بوستر قديم، مسمار، شخطة قلم، أثر كرسي — الغرفة مستعملة مو جديدة
function fuPaintMarks(o, g, r) {
  var W = o.w * FR, H = o.d * FR, sh = "rgba(120,96,70,", i;
  if (o.id == "marksN") {
    g.fillStyle = sh + "0.10)"; g.fillRect(8, 6, 26, 20); g.fillStyle = sh + "0.16)"; g.fillRect(8, 6, 26, 1); g.fillRect(8, 25, 26, 1); g.fillRect(8, 6, 1, 20); g.fillRect(33, 6, 1, 20); // مكان بوستر انشال
    [[9, 7], [32, 7], [9, 24], [32, 24]].forEach(function (q) { fP(g, q[0], q[1], "rgba(200,190,170,0.9)"); }); // آثار لاصق
    fP(g, 52, 9, "#5a4a3a"); fP(g, 53, 9, "#8a7a6a"); fP(g, 52, 10, "rgba(0,0,0,0.35)"); // مسمار صغير
    for (i = 0; i < 9; i++) fP(g, 46 + i, 30 + (i % 3 == 0 ? 1 : 0), "rgba(70,70,90,0.45)"); // شخطة قلم
    for (i = 0; i < 6; i++) fP(g, 62 + i, 18 + (i >> 1), "rgba(255,255,255,0.5)"); // خدش فاتح
    g.fillStyle = "rgba(60,44,30,0.18)"; g.fillRect(64, H - 6, 10, 3); g.fillRect(66, H - 7, 5, 1); // أثر رجل كرسي
  } else {
    g.fillStyle = "rgba(60,44,30,0.2)"; g.fillRect(4, 10, 12, 2); g.fillRect(6, 9, 6, 1); // أثر شنطة
    for (i = 0; i < 7; i++) fP(g, 30 + i, 6 + (i >> 1), "rgba(255,255,255,0.45)");
    fP(g, 48, 4, "rgba(0,0,0,0.3)"); fP(g, 49, 4, "rgba(0,0,0,0.2)");
  }
}
function fuPaintSwitch(o, g) { var on = FUS[o.lk || "ceil"]; fR(g, 0, 0, 7, 9, "#f4f2ea"); fR(g, 0, 0, 7, 1, "#ffffff"); fR(g, 2, on ? 2 : 4, 3, 3, "#d8d4c8"); fR(g, 2, on ? 2 : 6, 3, 1, "#a8a498"); }

// ---------- النوم على السرير: وضعيات مختلفة، وأكثر من شخص بنفس السرير ----------
//   how: back (على ظهره) · side (على جنبه، وجهه للكاميرا) · sideN (على جنبه الثاني) · belly (على بطنه)
var FU_HOW = ["back", "side", "sideN", "belly"], FU_HOWN = { back: "على ظهره", side: "على جنبه الأيمن", sideN: "على جنبه الأيسر", belly: "على بطنه" };
var FU_HOWF = { back: "على ظهرها", side: "على جنبها الأيمن", sideN: "على جنبها الأيسر", belly: "على بطنها" };
function fuFem(e) { return !!e && /^(نادين|ليلى|إيلينا|فيداليا|روث|ورين|فونمي|كيمي|شونا|ميف|أيكو|روزاليند|سميرة|د. إنغريد|هيلغا|ليا|هانا|لولا|بيرل|دوت|أوديت|بريا|ماري)/.test(e.name || ""); }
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
  if (occ.length >= (o.cap || 2)) return false;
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
function fuShown(o) { if (o.kind == "mat" && FUS.mat == 2) return false; var b = BID[o.b]; return b && inView(b) && shownFloor(b, mode()) == o.f; }
// سجادة اليوغا: FUS.mat = 0 ملفوفة جنب المكتبة · 1 مفرودة بمكان (mx, my) · 2 مو بالغرفة (باليد، على الأرض، بحاوية)
function fuMatRect() { return FUS.mat == 1 ? [FUS.mx - 6, FUS.my - 11, 12, 22] : null; }
function fuMatHome() { var o = FUID.mat; o.b = "s4"; o.f = 1; }
function fuMatSpread(h) {
  var b = bAt(player.x, player.y); if (!b) { log("افرد السجادة داخل البيت."); return; }
  var o = FUID.mat; o.b = b.id; o.f = Math.min(player.floor, b.fl - 1); FUS.mat = 1; FUS.mx = Math.round(player.x - b.x); FUS.my = Math.round(player.y - b.y - 6); FUS.mb = b.id; FUS.mf = o.f;
  PS.hands[h] = null; fuClearCache("mat"); fuSnd("cloth"); log("ستيفن فرد سجادة اليوغا على الأرض."); plHudT = 0; plActT = 0;
}
function fuMatTake() {
  var h = plFreeHand(); if (!h) { log("يدين ستيفن ممتلئة."); return; }
  if (player.pose == "yoga") plStand();
  PS.hands[h] = { key: "yoga_mat", id: YOGAMAT[0] }; FUS.mat = 2; fuMatHome(); fuSnd("cloth"); log("ستيفن لف سجادة اليوغا وشالها."); plHudT = 0; plActT = 0;
}
FU_DL = function (dl) {
  FU.forEach(function (o) {
    if (!fuShown(o)) return;
    var by = fuBY(o), y;
    if (o.kind == "rug") y = -6e8; else if (o.kind == "mat" && FUS.mat == 1) y = -5e8; else if (o.kind == "ceil") y = 1e9;
    else if (o.wall == "N") y = by + (o.sy || 10); else if (o.wall == "S") y = by + (o.sy || 100.5); else y = by + o.y + o.d; // أغراض الجدار الجنوبي تنرسم بعد طبقة الجدار الشفافة
    o.by = y; dl.push({ y: y, u: o });
  });
};
var FU_CUR = null;
function fuBlit(c, x, y) { if (FU_CUR) FU_CUR._sp.push([c, x, y]); fuBlit0(c, x, y); }
function fuBlit0(c, x, y) { var sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; ctx.drawImage(c, x - 1 / FR, y - 1 / FR, c.width / FR, c.height / FR); ctx.imageSmoothingEnabled = sm; }
FU_DRAW = function (o) { FU_CUR = o; o._sp = []; o._spT = performance.now(); try { fuDrawRaw0(o); } finally { FU_CUR = null; } };
function fuDrawRaw0(o) {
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
        var sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; ctx.drawImage(sc, sx + (sc.uX || 0), sy + (sc.uY || 0), sc.uW || 13, sc.uH || 7); ctx.imageSmoothingEnabled = sm;
      };
      occ.forEach(function (q) { if (q.cov || !anyCov) drawQ(q); });
      if (anyCov) fuBlit(fuSprite(o, "o" + sig, function (g, r) { fuPaintBed(o, g, r, "over"); }, o.w, o.d + o.H), x, y);
      occ.forEach(function (q) { if (!q.cov && anyCov) drawQ(q); }); // اللي مو متغطي ينام فوق اللحاف
      if (occ.some(function (q) { return q.e.asleep; }) && Math.floor(performance.now() / 900) % 3 == 0) { // Zzz
        var zq = occ.filter(function (q) { return q.e.asleep; })[0]; ctx.fillStyle = "rgba(255,255,255,0.8)"; ctx.font = "bold 3px -apple-system"; ctx.fillText("z", zq.e.x + (o.head == "E" ? 5 : -5), zq.e.y - 6 - (performance.now() / 300 % 3));
      }
      return;
    case "bookshelf": c = fuSprite(o, FUC.books.s.map(function (s) { return s.slots.join(","); }).join("|"), function (g, r) { fuPaintBooks(o, g, r); }, o.w, o.d + o.H); break;
    case "dresser": c = fuSprite(o, FUC.drtop.s[0].slots.join(",") + fuLit("night") + FUS.cup, function (g, r) { fuPaintDresser(o, g, r); }, wU, hU); break;
    case "wardrobe": c = fuSprite(o, "w", function (g, r) { fuPaintWard(o, g, r); }, wU, hU); break;
    case "desk": c = fuSprite(o, FUC.desk.s.map(function (s) { return s.slots.join(","); }).join("|") + FUS.pc + FUS.lap + fuLit("lampS") + fuLit("lampA") + FUS.tea, function (g, r) { fuPaintDesk(o, g, r); }, wU, hU); break;
    case "chair": c = fuSprite(o, "c", function (g, r) { fuPaintChair(o, g, r); }, o.w, o.d + o.H); break;
    case "trash": c = fuSprite(o, FUC.trash.s[0].slots.filter(function (z) { return z; }).join(","), function (g, r) { fuPaintTrash(o, g, r); }, o.w, o.d + o.H + 2); y -= 2; break;
    case "hanger": c = fuSprite(o, FUC.hang.s[0].slots.join(","), function (g, r) { fuPaintHanger(o, g, r); }, o.w, o.d + o.H); break;
    case "rug": c = fuSprite(o, "r", function (g, r) { fuPaintRug(o, g, r); }, o.w, o.d); y = by + o.y; break;
    case "mat":
      if (FUS.mat == 1) { var mr = fuMatRect(); c = fuSprite(o, "s", function (g, r) { fuPaintMat(o, g, r, 1); }, mr[2], mr[3]); x = bx + mr[0]; y = by + mr[1]; }
      else { c = fuSprite(o, "f", function (g, r) { fuPaintMat(o, g, r, 0); }, o.w, 2); y = by + o.y - 1.2; }
      break;
    case "window": c = fuSprite(o, FUS.curtain + ":" + FUC.sill.s[0].slots.join(",") + ":" + (dayN - FUS.water >= 3 ? 1 : 0), function (g, r) { fuPaintWindow(o, g, r); }, o.w, o.d); y = by + o.y - WALLH * AR; break;
    case "shelfA":
      c = fuSprite(o, FUC.shelfA.s[0].slots.join(","), function (g, r) { fuPaintShelfA(o, g, r); }, o.w, 3.5); y = by + o.y; fuBlit(c, x, y);
      if (fuPower()) { ctx.fillStyle = FUS.alarmA ? "#ff4a3a" : "#a83a30"; fuClockDigits(ctx, x + o.w - 4.6, y + 1.35); } return;
    case "ceil":
      c = fuSprite(o, "c" + fuLit("ceil"), function (g, r) { fuPaintCeil(o, g, r); }, o.w, o.d); ctx.globalAlpha = 0.55; fuBlit(c, bx + o.x, by + o.y); ctx.globalAlpha = 1; return;
    case "marks": c = fuSprite(o, "m", function (g, r) { fuPaintMarks(o, g, r); }, o.w, o.d); y = by + o.y; break;
    case "switch": c = fuSprite(o, "s" + FUS.ceil, function (g) { fuPaintSwitch(o, g); }, 2, 2.5); y = by + o.y; break;
  }
  if (c) fuBlit(c, x, y);
  if (showReds && o.hit) { ctx.strokeStyle = "rgba(255,40,40,0.9)"; ctx.lineWidth = 0.4; ctx.strokeRect(bx + o.x, by + o.y, o.w, o.d); }
}
// لو ستيفن ورا قطعة أثاث: تصير شفافة 65% بشكل ناعم
var _fuDrawRaw = FU_DRAW;
FU_DRAW = function (o) {
  if (o.flat || o.wall || o.kind == "mat" || o.kind == "rug" || o.kind == "ceil") { _fuDrawRaw(o); return; }
  var bx = fuBX(o), by = fuBY(o), a = seeA("u" + o.id, !player.fuBed && seeBehind(bx + o.x - o.pad[0], by + o.y - o.H - o.pad[2], o.w + o.pad[0] + o.pad[1], o.d + o.H + o.pad[2], o.by));
  if (a < 1) { ctx.globalAlpha = a; _fuDrawRaw(o); ctx.globalAlpha = 1; } else _fuDrawRaw(o);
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
    else if (k == "key") { sNoise(t, 0.018, "highpass", 3800, 1, 0.22 * v, 0.001); sTone(t, 0.025, 2900, 2500, 0.035 * v, "square", 0.001); }
    else if (k == "tune") { [523, 659, 784, 659, 698, 880, 784].forEach(function (f, i) { sTone(t + i * 0.2, 0.18, f, f, 0.035, "triangle", 0.02); }); }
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
    if (!fuHere(o) || o.kind == "ceil" || o.kind == "rug" || o.deco || (o.kind == "mat" && FUS.mat == 1)) return;
    var d = fuDist(o, player.x, player.y) + (o.wall == "S" || o.kind == "switch" ? 1.5 : 0) + (o.wall == "N" || o.wall == "W" ? 1 : 0);
    if (d < 6.5) l.push([d, o]);
  });
  l.sort(function (p, q) { return p[0] - q[0]; });
  return l.map(function (p) { return p[1]; });
}
function fuNearest() {
  var best = null, bd = 6.5;
  FU.forEach(function (o) {
    if (!fuHere(o) || o.kind == "ceil" || o.kind == "rug" || o.deco) return;
    if (o.kind == "mat") { if (FUS.mat) return; }
    var d = fuDist(o, player.x, player.y) + (o.wall == "S" || o.kind == "switch" ? 1.5 : 0); if (d < bd) { bd = d; best = o; }
  });
  return best;
}
function fuOnRug() { var o = FUID.rug; if (!fuHere(o)) return false; var b = BID[o.b], cx = b.x + o.x + o.w / 2, cy = b.y + o.y + o.d / 2; return Math.pow((player.x - cx) / (o.w / 2), 2) + Math.pow((player.y - cy) / (o.d / 2), 2) < 0.85; }
function fuOnMat() { if (FUS.mat != 1 || !fuHere(FUID.mat)) return false; var b = BID[FUID.mat.b], m = fuMatRect(); return player.x > b.x + m[0] - 3 && player.x < b.x + m[0] + m[2] + 3 && player.y > b.y + m[1] - 2 && player.y < b.y + m[1] + m[3] + 3; }
function fuHeld(kind) { var r = null; ["R", "L"].forEach(function (h) { var it = PS.hands[h]; if (!r && it && fuK(it.id) == kind) r = { h: h, it: it }; }); return r; }
function fuItName(id) { var d = PKDEF[id]; return d && PK[d.item] ? PK[d.item].name : id; }

// ---------- الجلوس على الكراسي وطرف السرير ----------
function fuChairSeat(o) {
  var b = BID[o.b];
  if (!o.st) o.st = { x: 0, y: 0, face: o.face || "W", pr: { by: 0, n: o.n }, who: null, fu: o };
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
  if (!fuBedLie(player, o, how || "back", cov)) { log("ما في مكان بـ" + o.n + "، فيه " + fuOcc(o).map(function (q) { return q.e.name; }).join(" و") + "."); return false; }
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
    a.push(["نام", plSleepStart, !!PL_SEQ, "bed"]);
    if (c.s[1].slots[0]) a.push([me.cov ? "اكشف الغطاء" : "تغطّى بـ" + fuItName(c.s[1].slots[0]), function () { me.cov = !me.cov; fuClearCache(o.id); fuSnd("cloth"); }, false, "bed"]);
    else if (c.s[2].slots[0]) a.push(["افرد " + fuItName(c.s[2].slots[0]) + " وتغطّى", function () { c.s[1].slots[0] = c.s[2].slots[0]; c.s[2].slots[0] = null; me.cov = true; fuClearCache(o.id); fuSnd("cloth"); }, false, "bed"]);
  }
  // باقي الأثاث باللمس: اقترب من القطعة والمسها (الكرسي تجلس، المقبس يطفي النور، الجرار ينفتح...)
  // غرض باليد (افتح الشنطة، اكتب على الورقة، برِ القلم...)
  var ha = []; ["R", "L"].forEach(function (h) { fuHandActs(h).forEach(function (q) { if (q[0].indexOf("البس") != 0 && !ha.some(function (z) { return z[0] == q[0]; })) ha.push(q); }); });
  ha.slice(0, 3).forEach(function (q) { a.push([q[0], q[1], false, "handR"]); });
}
// لمس قطعة أثاث وستيفن قريب منها
function fuTouch(o) {
  if (player.fuBed && o !== player.fuBed.o) { log("ستيفن على السرير. قوم أول."); return; }
  switch (o.kind) {
    case "chair":
      if (player.seat && player.seat.fu === o) { plStandQuiet(); log("ستيفن قام من " + o.n + "."); return; }
      plSit(fuChairSeat(o)); return;
    case "switch":
      FUS.ceil = 1 - FUS.ceil; fuSnd("click"); fuClearCache("switch");
      log(fuPower() ? (FUS.ceil ? "ستيفن شغّل النور." : "ستيفن طفّى النور.") : "ستيفن ضغط المقبس… بس الكهرباء مقطوعة."); return;
    case "mat": fuMatTake(); return;
    case "ceil": return;
    case "wardrobe": fuSnd("ward"); break;
    case "dresser": fuSnd("drawer"); break;
  }
  if (o.ct) fuOpen(o);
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
  if (fuUsed(FUC[ct]) + fuVol(it.id) > fuCap(FUC[ct]) + 0.001) { log(FUC[ct].n + " مليان."); return false; }
  if (i == null) i = sec.slots.length;
  sec.slots.splice(i, 0, it.id); delete FUPOS[it.id]; PS.hands[hh] = null; fuAfter(ct);
  log("ستيفن حط " + plItemName(it) + (ct == "trash" ? " بسلة المهملات." : " في " + FUC[ct].n + "."));
  fuSnd(ct == "trash" ? "paper" : (FUWEAR[fuK(it.id)] ? "cloth" : "paper")); plHudT = 0; plActT = 0;
  return true;
}
var _fuPutF = fuPut;
fuPut = function (ct, si, hh, i) {
  var it = PS.hands[hh], top = it && it.id, stk = top && !(FUST[top] || {}).stp ? fuStk(top).slice() : [];
  var r = _fuPutF(ct, si, hh, i); if (r) fuStkSpread(ct, top, stk); return r;
};
function fuAfter(ct) { // بعد أي تغيير: نعيد رسم القطعة المرتبطة
  FU.forEach(function (o) { if (o.ct == ct || (ct == "drtop" && o.id == "dresser") || (ct == "sill" && o.id == "win")) fuClearCache(o.id); });
  fuBedIds().forEach(function (id) { var o = FUID[id]; if (o.ct == ct) { var c = FUC[ct]; if (!c.s[1].slots[0]) fuOcc(o).forEach(function (q) { q.cov = false; }); fuBedPlace(o); } });
  plHudT = 0; plActT = 0;
}
function fuMkBtn(par, label, fn, cls) { var b = document.createElement("button"); b.className = "it" + (cls ? " " + cls : ""); b.textContent = label; b.onclick = fn; par.appendChild(b); return b; }
// ---------- أمير: ينام بسريره بالليل (22:00 → 06:45) لو كان بالغرفة ----------
var FU_AMIR = null, fuTickT = 0, fuLastMin = -1;
function fuNPC(name) { for (var i = 0; i < ents.length; i++) if (ents[i].name == name) return ents[i]; return null; }
function fuInBro(e) { var b = bAt(e.x, e.y); if (!b || b.id != "s4" || e.floor != 1) return false; var c = Math.floor((e.x - b.x) / CS), r = Math.floor((e.y - b.y) / CS), li = b.ri[1][r * b.w + c]; return li >= 0 && b.lv[1][li].k == "bro"; }
function fuTick(dt) {
  fuTickT -= dt; if (fuTickT > 0) return; fuTickT = 0.5;
  fuPowerTick();
  var t = Math.floor(clockMin) % 1440, am = fuNPC("أمير نجيم");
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
    if (FUS.alarmA && fuPower() && crossed(405) && here) { fuSnd("alarm"); log("منبه أمير الرقمي يزعج الغرفة: 06:45!"); }
  }
  fuLastMin = t;
}
PL_WAKERS.push(function (s, dur) {
  if (!fuInBro(player)) return null;
  var t = Math.floor(clockMin) % 1440, best = null;
  if (FUS.alarmS) { var m = (390 - t + 1440) % 1440; if (m > 5 && m < dur) best = { at: m, why: "رن منبه جوال ستيفن" }; }
  if (FUS.alarmA && fuPower()) { var m2 = (405 - t + 1440) % 1440; if (m2 > 5 && m2 < dur && (!best || m2 < best.at)) best = { at: m2, why: "منبه أمير الرقمي أزعجه" }; }
  return best;
});

// ---------- الكهرباء: تنقطع أحيانًا بأيام المطر ----------
//   powerCut(دقائق) / powerRestore() — جاهزة لأحداث المدينة لاحقًا
//   وقت الانقطاع: أي ضوء كهربائي وأي جهاز يطفي (المقابس تتحرك بس ما في نور). اللابتوب يكمل على البطارية.
function fuPower() { return !(FUS.pwOff > absMin()); }
function fuLit(k) { return !!FUS[k] && fuPower(); }
function powerCut(min) {
  var was = fuPower(); FUS.pwOff = Math.max(FUS.pwOff, absMin() + (min || 60));
  if (was) { if (FUS.pc) { FUS.pc = 0; log("انطفى حاسوب ستيفن فجأة… ضاع اللي ما انحفظ!"); } FSPR = {}; log("⚡ انقطعت الكهرباء! (" + Math.round(min || 60) + " دقيقة تقريبًا)"); fuSnd("click"); }
}
function powerRestore() { if (fuPower()) return; FUS.pwOff = 0; FSPR = {}; log("💡 رجعت الكهرباء."); }
function fuPowerTick() {
  if (FUS.pwOff && fuPower()) { FUS.pwOff = 0; FSPR = {}; log("💡 رجعت الكهرباء."); return; }
  var rain = wxIs("thunder") + 0.5 * wxIs("drizzle") + 0.4 * wxIs("hail"), hr = Math.floor(absMin() / 60);
  if (rain > 0.05 && hr != FUS.pwHr) { FUS.pwHr = hr; if (fuPower() && Math.random() < 0.18 * Math.min(1, rain)) powerCut(20 + Math.random() * 130); }
}
var _lampLevelF = lampLevel;
lampLevel = function (L, t) { return fuPower() ? _lampLevelF(L, t) : 0; };

// ---------- الأنوار داخل الغرفة بالليل ----------
INDOOR_LIGHTS = function () {
  var b = BID.s4, out = []; if (!b || !inView(b) || shownFloor(b, mode()) != 1) return out;
  var cl = [b.x + 70, b.y - 14, 92, 114];
  function L(x, y, r, lv, col) { out.push({ x: b.x + x, y: b.y + y, r: r, lv: lv, col: col, clip: cl }); }
  if (fuLit("ceil")) L(115, 46, 78, 0.97, "255,236,200");
  if (fuLit("lampS")) L(86, 28, 24, 0.85, "255,214,150");
  if (fuLit("lampA")) L(86, 58, 24, 0.85, "255,214,150");
  if (fuLit("night")) L(144, 9, 13, 0.55, "255,200,130");
  if (FUS.pc) L(84, 37, 11, 0.45, "160,210,255");
  if (FUS.lap) L(83, 52, 9, 0.4, "170,210,250");
  return out;
};

// ---------- الحفظ ----------
function fuSave() {
  var c = {}; Object.keys(FUC).forEach(function (k) { c[k] = FUC[k].s.map(function (s) { return s.slots.map(function (x) { return x || ""; }).join(","); }); });
  var occ = []; fuBedIds().forEach(function (id) { fuOcc(FUID[id]).forEach(function (q) { occ.push([id, ents.indexOf(q.e), q.how, q.cov ? 1 : 0, q.spot, q.e.asleep ? 1 : 0]); }); });
  var seat = player.seat && (player.seat.fu || player.seat.bed) ? [(player.seat.fu || player.seat.bed).id, player.seat.bed ? 1 : 0] : null;
  return { c: c, s: FUS, occ: occ, seat: seat, pose: player.pose == "yoga" || player.pose == "sitf" ? player.pose : "" };
}
function fuLoad(d) {
  if (!d) return;
  if (d.s) Object.keys(FUS).forEach(function (k) { if (typeof d.s[k] == "number") FUS[k] = d.s[k]; });
  if (d.c) Object.keys(d.c).forEach(function (k) {
    var C = FUC[k]; if (!C) return;
    d.c[k].forEach(function (str, si) { var sec = C.s[si]; if (!sec) return; var ids = String(str).split(","); sec.slots = ids.map(function (id) { return id && PKDEF[id] ? id : null; }); });
  });
  (d.occ || []).forEach(function (q) { var o = FUID[q[0]], e = ents[q[1]]; if (!o || !e) return; fuBedLie(e, o, q[2], !!q[3]); if (e.fuBed) { e.fuBed.q.spot = q[4] || 0; e.asleep = !!q[5]; } });
  fuBedIds().forEach(function (id) { fuBedPlace(FUID[id]); });
  if (d.seat && !player.fuBed) { var so = FUID[d.seat[0]]; if (so) { var st = d.seat[1] ? fuBedEdge(so) : fuChairSeat(so); fuSitOn(st); } }
  FSPR = {};
}
// هل رسم القطعة (آخر مرة انرسمت) فيه بكسل غير شفاف عند النقطة (أو قريب منها)؟
function fuOpaqueAt(o, x, y, r) {
  if (!o._sp || !o._sp.length || performance.now() - (o._spT || 0) > 3000) return false;
  for (var k = 0; k < o._sp.length; k++) {
    var q = o._sp[k], c = q[0]; if (!c.getContext) continue;
    if (!c._px) c._px = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
    for (var dy = -r; dy <= r; dy += r) for (var dx = -r; dx <= r; dx += r) {
      var px = Math.floor((x + dx - q[1]) * FR + 1), py = Math.floor((y + dy - q[2]) * FR + 1);
      if (px >= 0 && py >= 0 && px < c.width && py < c.height && c._px[(py * c.width + px) * 4 + 3] > 40) return true;
    }
  }
  return false;
}
// أي قطعة أثاث تحت النقرة (حسب الرسم)
function fuTapAt(x, y) {
  var best = null, M = 2.2; // هامش حول الرسم عشان اللمس يكون سهل
  var hit = function (o, x0, y0, x1, y1) { return x >= x0 - M && x <= x1 + M && y >= y0 - M && y <= y1 + M; };
  FU.forEach(function (o) {
    if (!fuShown(o) || o.kind == "ceil" || o.kind == "rug" || o.deco) return;
    var b = BID[o.b], x0 = b.x + o.x - o.pad[0], y0 = b.y + o.y - o.H - o.pad[2], x1 = b.x + o.x + o.w + o.pad[1], y1 = b.y + o.y + o.d;
    if (o.kind == "window" || o.kind == "ndwin") { y0 = b.y + o.y - WALLH * AR; y1 = y0 + o.d; }
    if (o.kind == "shelfA" || o.kind == "switch" || o.kind == "ndnight") { y0 = b.y + o.y; y1 = y0 + 4; }
    if (o.kind == "mat") { if (FUS.mat != 1) { y0 = b.y + o.y - 1.5; y1 = b.y + o.y + 2; } else { var m = fuMatRect(); x0 = b.x + m[0]; y0 = b.y + m[1]; x1 = x0 + m[2]; y1 = y0 + m[3]; } }
    if (hit(o, x0, y0, x1, y1)) {
      var inside = fuOpaqueAt(o, x, y, 0.6) ? 2 : (x >= x0 && x <= x1 && y >= y0 && y <= y1 ? 1 : 0), bi = best ? best._in : -1;
      if (!best || inside > bi || (inside == bi && (o.by || 0) > (best.by || 0))) { best = o; best._in = inside; }
    }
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

// ======================================================================
// ---------- الأغراض 2: مساحة كل غرض، حالة كل نسخة، الحاويات المحمولة، ملابس ستيفن ----------
// ======================================================================
//   FUVOL: المساحة اللي ياخذها الغرض داخل أي حاوية (القلم 1، الورقة 0.2، الشنطة 10...)
//   FUST[id]: حالة النسخة (الورقة مجعدة؟ عليها كتابة؟ ممزقة؟ طول قلم الرصاص وحدّته، سحاب الشنطة...)
//   FUPOS[id]: مكان الغرض داخل صورة الحاوية (لو ستيفن حطه بنفسه بمكان معيّن)
var FUVOL = { shirt: 2, tee: 1.5, vest: 1, sweater: 3, hoodie: 3.5, jacket: 4, blazer: 3.5, coat: 6, scarf: 1.5, tie: 0.4, pants: 2.5, under: 0.5,
  socks: 0.25, pajama: 3, hat: 1.2, sneaker: 4, shoe: 4, sandal: 3, book: 3, notebook: 1.5, paper: 1, sheet: 0.2, crumple: 0.3, wrapper: 0.1,
  tissue: 0.1, tissuebox: 2, dropper: 0.4, oil: 0.6, jar: 0.8, tube: 0.5, mask: 0.2, pen: 1, pencil: 1, penbox: 22, smallbox: 2.5, eraser: 0.4,
  sharpener: 0.3, stapler: 1.5, scissors: 1, blanket: 8, duvet: 14, pillow: 6, bag: 10, backpack: 12, prayer: 3, cup: 1.5, teacup: 1.5,
  phones: 3, yogamat: 4, calc: 1, ruler: 0.6, photo: 1, organizer: 4, spray: 2, suitcase: 30, shoebox: 10 };
var FUST = {}, FUPOS = {};
function fuIK(id) { var d = PKDEF[id], p = d && PK[d.item]; return p && p.fu ? p.fu.k : ""; } // نوع الرسم
function fuVol(id) { var v = FUVOL[fuIK(id)], d = PKDEF[id], f = d && PK[d.item] && PK[d.item].vf || 1; return v == null ? 1 : v * f; }
function fuSt(id) { return FUST[id] || (FUST[id] = {}); }

// ---- أغراض جديدة: أوراق منفصلة، أقلام رصاص، مساحات، مبارٍ، ملابس الشتاء ----
var YOGAMAT = fuIt("yoga_mat", "yogamat", "سجادة يوغا سماوية", "#7cc0e8", 1, { c2: "#3a6a98", info: "تنشال ملفوفة. وهي بيدك تقدر تفردها بأي غرفة، وتلمسها تلفها وترجع بيدك." });
var SHEETS = fuIt("sheet", "sheet", "ورقة بيضاء A4", "#fbfaf4", 50, { info: "ورقة من رزمة الخمسين اللي بالدرج الثالث." });
var PENCILS = fuIt("pencil", "pencil", "قلم رصاص", "#f0c83a", 23, { c2: "#f4a0a8", info: "قلم رصاص أصفر بممحاة وردية. كل ما بريته قصر، وكل ما كتبت فيه صار خطه أعرض." });
var ERASERS = fuIt("eraser", "eraser", "مساحة", "#f6f2ea", 5, { c2: "#5ab0e0", info: "مساحة بيضاء بغلاف سماوي. المسح الكثير يمزّق الورق، خصوصًا المجعّد." });
var SHARPS = fuIt("sharp", "sharpener", "مبراة (مقطاطة)", "#5aa8d8", 6, { info: "تبري قلم الرصاص: يرجع حاد بس يقصر." });
var COAT = fuIt("st_coat", "coat", "معطف شتوي بني (ستيفن)", "#6a4a32", 1, { info: "معطف الشتاء الثقيل. دافي جدًا." });
var HAT = fuIt("st_hat", "hat", "طاقية صوف حمراء (ستيفن)", "#a83a34", 1, { c2: "#f2e8e0" });
var SCHOOL = [].concat(
  fuIt("sch_math", "book", "كتاب مدرسي: الرياضيات", "#d8643a", 1, { c2: "#f4ead0", kind: "book" }),
  fuIt("sch_sci", "book", "كتاب مدرسي: العلوم", "#3a9a6a", 1, { c2: "#f4ead0", kind: "book" }),
  fuIt("sch_nb", "notebook", "دفتر المدرسة (ستيفن)", "#8fc8ec", 1, { c2: "#ffffff" })
);
var AMBAG = [].concat(
  fuIt("am_lect", "notebook", "دفتر محاضرات (أمير)", "#3a3c44", 1, { c2: "#d8d8d0" }),
  fuIt("am_penb", "pen", "قلم جاف أسود (أمير)", "#26262c", 1)
);
// الرزمة صارت 50 ورقة منفصلة، والدستة صارت علبة فيها 20 قلم رصاص
FUC.drs3.s[0].slots = FUC.drs3.s[0].slots.map(function (id) { return id == "pp_ream#1" ? null : id; }).filter(function (id) { return id; }).concat(SHEETS);
// أكواب الشاي والحليب مكانها المطبخ (نعبيها لاحقًا) — مو على المكتب
var FU_KITCHEN_ONLY = ["st_milk#1", "am_tea#1"];
function fuDropKitchenCups() { FUC.desk.s.forEach(function (s2) { s2.slots = s2.slots.filter(function (z) { return FU_KITCHEN_ONLY.indexOf(z) < 0; }); }); }
fuDropKitchenCups();
PK.pp_pens20.name = "دستة أقلام رصاص (20 قلم)"; PK.pp_ream.name = "رزمة ورق";
FUC.ward.s[0].slots = FUC.ward.s[0].slots.filter(function (z) { return z; }).concat(COAT);
FUC.ward.s[5].slots = FUC.ward.s[5].slots.filter(function (z) { return z; }).concat(HAT);
FUWEAR.coat = 1; FUWEAR.hat = 1; FUWEAR.sneaker = 1; FUWEAR.shoe = 1; FUWEAR.sandal = 1;
// حجم الغرض لما ينرمى على الأرض (حسب مساحته)
Object.keys(PKDEF).forEach(function (id) { var d = PKDEF[id]; if (d.fu) d.size = Math.max(2.2, Math.min(7, 1.6 + Math.sqrt(fuVol(id)) * 1.4)); });

// ---- الحاويات المحمولة (الشنط والعلب): FUC["i:" + id] ----
//   scene: شكل صورتها · cap: مساحتها · def: محتواها الأصلي
var FUICT = {
  st_bag: { scene: "bag", cap: 18, def: SCHOOL.concat(PENCILS.slice(22, 23)) },
  am_bag: { scene: "bag", cap: 18, def: AMBAG },
  st_backpack: { scene: "bag", cap: 20, bp: 1 }, am_backpack: { scene: "bag", cap: 20, bp: 1 },
  am_suitcase: { scene: "bag", cap: 40, sc: 1 }, am_shoebox: { scene: "box", cap: 10 },
  pp_pens20: { scene: "box", cap: 21, def: PENCILS.slice(0, 20) },
  pp_erasers: { scene: "box", cap: 2.5, def: ERASERS },
  pp_sharp: { scene: "box", cap: 2.5, def: SHARPS },
  st_org: { scene: "box", cap: 6, def: PENCILS.slice(20, 22) }
};
function fuICt(id) { var d = PKDEF[id]; return d && FUICT[d.item] ? FUICT[d.item] : null; }
function fuItemCt(id) {
  var k = "i:" + id; if (FUC[k]) return FUC[k];
  var D = fuICt(id); if (!D) return null;
  var C = fuCt(k, fuItName(id), [[fuItName(id), null, D.def || [], 0]]); C.cap = D.cap; C.item = id; C.scene = D.scene;
  return C;
}
// ---- أماكن الأغراض الأصلية (لو حفظ قديم ضيّع غرض، يرجع لمكانه) ----
var FUDEFLOC = {};
function fuInitItems() {
  Object.keys(PKDEF).forEach(function (id) { if (fuICt(id)) fuItemCt(id); });
  Object.keys(FUC).forEach(function (k) { FUC[k].s.forEach(function (s, si) { s.slots = s.slots.filter(function (z) { return z; }); s.slots.forEach(function (id) { if (!FUDEFLOC[id]) FUDEFLOC[id] = [k, si]; }); }); });
  ["tr_draft", "tr_code"].forEach(function (k) { for (var i = 1; i <= 3; i++) if (PKDEF[k + "#" + i]) fuSt(k + "#" + i).cr = 1; });
  PENCILS.forEach(function (id, i) { var s = fuSt(id); s.len = i < 20 ? 17.5 : (i == 22 ? 11.5 : 13 - i % 3 * 2); s.lead = i < 20 ? 0.85 : 0.5; });
}
// سعة الحاوية = حسب أغراضها الحالية + فراغ معقول (إلا لو محددة)
function fuUsed(C) { var v = 0; C.s.forEach(function (s) { s.slots.forEach(function (id) { if (id) v += fuVol(id); }); }); return Math.round(v * 10) / 10; }
function fuCap(C) { if (!C.cap) { var u = fuUsed(C); C.cap = Math.max(5, Math.ceil((u * 1.3 + 3) / 5) * 5); } return C.cap; }

// ---------- ملابس ستيفن (طبقات) والدفء ----------
//   PS.eq = { hat, neck, top: [الخارجي ← الداخلي], bot: [الخارجي ← الداخلي], socks, shoes }
var FUWARM = { vest: 1, tee: 1.5, shirt: 2, pajama: 3, sweater: 4, hoodie: 4, blazer: 3, jacket: 5, coat: 9, pants: 3, under: 0.5, socks: 1, sneaker: 1, shoe: 1.2, sandal: 0.3, hat: 2.5, scarf: 2.5, tie: 0 };
var FUTOPK = { shirt: 1, tee: 1, vest: 1, sweater: 1, hoodie: 1, jacket: 1, blazer: 1, coat: 1, pajama: 1 };
function fuSlotOfKind(k) {
  if (FUTOPK[k]) return "top"; if (k == "pants" || k == "under") return "bot";
  if (k == "hat") return "hat"; if (k == "scarf" || k == "tie") return "neck"; if (k == "socks") return "socks";
  if (k == "sneaker" || k == "shoe" || k == "sandal") return "shoes"; return null;
}
var FUEQN = { hat: "القبعة", neck: "الرقبة", top: "الجزء العلوي", bot: "الجزء السفلي", socks: "الجوارب", shoes: "الحذاء" };
var FUEQMAX = { top: 4, bot: 3 };
PS.eq = { hat: null, neck: null, top: [], bot: [], socks: null, shoes: null };
function fuEqAll() { var e = PS.eq, l = []; ["hat", "neck", "socks", "shoes"].forEach(function (k) { if (e[k]) l.push(e[k]); }); return l.concat(e.top, e.bot); }
function fuWorn(id) { return fuEqAll().indexOf(id) >= 0; }
function fuWarmth() {
  var w = 0; fuEqAll().forEach(function (id) { w += FUWARM[fuIK(id)] || 0; });
  ["R", "L"].forEach(function (h) { var it = PS.hands[h]; if (it && FUST[it.id] && FUST[it.id].wrap) w += fuIK(it.id) == "duvet" ? 8 : 6; }); // متلحّف
  return w;
}
// يلبس غرض (ويرجّع اللي انشال). الطبقات بترتيبها الطبيعي: فانيلة < تيشيرت < قميص/بيجاما < كنزة/هودي < جاكيت/بليزر < معطف
//   البيجاما طقم نوم: لما تنلبس، قميص وبنطلون النهار (وأي شي فوقها) ينشالون. والقميص أو البنطلون يشيلون البيجاما.
//   الجوارب: جورب واحد ينلبس بس دفاه نص، ولو لابس جورب واحد ولبس جورب من نفس النوع يصيرون زوج.
var FURANK = { under: 0, vest: 0, tee: 1, shirt: 2, pajama: 2, sweater: 3, hoodie: 3, blazer: 4, jacket: 4, coat: 5 };
function fuWear(id) {
  var k = fuIK(id), sl = fuSlotOfKind(k); if (!sl) return { ok: false, why: "هذا ما ينلبس." };
  var outs = [], E = PS.eq;
  function off(list, fn) { list.slice().forEach(function (q) { if (fn(q)) { outs.push(q); list.splice(list.indexOf(q), 1); } }); }
  if (sl == "top" || sl == "bot") {
    var L = E[sl]; if (L.indexOf(id) >= 0) return { ok: false };
    if (k == "pajama") { off(E.top, function (q) { return FURANK[fuIK(q)] >= 2; }); off(E.bot, function (q) { return fuIK(q) == "pants"; }); }
    else if (k == "pants") { off(E.bot, function (q) { return fuIK(q) == "pants"; }); off(E.top, function (q) { return fuIK(q) == "pajama"; }); }
    else if (k == "under") off(E.bot, function (q) { return fuIK(q) == "under"; });
    else if (FURANK[k] == 2) off(E.top, function (q) { return fuIK(q) == "pajama"; }); // قميص بدل البيجاما (بس المعطف ينلبس فوقها عادي)
    if (L.length >= FUEQMAX[sl]) { outs.forEach(function (q) { var s2 = fuSlotOfKind(fuIK(q)); E[s2].push(q); }); return { ok: false, why: "ستيفن لابس " + FUEQMAX[sl] + " طبقات. اخلع وحدة أول." }; }
    var rk = FURANK[k] != null ? FURANK[k] : (k == "pants" ? 1 : 0), i = 0;
    while (i < L.length && (FURANK[fuIK(L[i])] != null ? FURANK[fuIK(L[i])] : (fuIK(L[i]) == "pants" ? 1 : 0)) > rk) i++;
    L.splice(i, 0, id);
  } else if (sl == "socks" && E.socks && E.socks != id && fuSameKind(E.socks, id) && !fuStk(E.socks).length && !fuStk(id).length) {
    fuSt(E.socks).stk = [id]; fuEqChanged(); return { ok: true, out: null, outs: [], pair: 1 };
  } else { if (E[sl]) outs.push(E[sl]); E[sl] = id; }
  fuEqChanged(); return { ok: true, out: outs[0] || null, outs: outs };
}
function fuUnwear(id) {
  ["hat", "neck", "socks", "shoes"].forEach(function (k) { if (PS.eq[k] == id) PS.eq[k] = null; });
  ["top", "bot"].forEach(function (k) { var i = PS.eq[k].indexOf(id); if (i >= 0) PS.eq[k].splice(i, 1); });
  fuEqChanged();
}
function fuEqChanged() { if (typeof player != "undefined" && player) player.pal = fuEqPal(); plHudT = 0; plActT = 0; }
// شكل ستيفن حسب اللي لابسه (الطبقة الخارجية هي اللي تبان)
var FU_SKIN = "#e0ac84";
function fuEqPal() {
  var e = PS.eq, base = chPal("ستيفن نجيم"), p = { s: FU_SKIN, h: base.h, long: 0, t: FU_SKIN, p: FU_SKIN, o: FU_SKIN, sl: 2, hat: null, ub: null, sc: null };
  var top = e.top[0] || null, tk = top ? fuIK(top) : "";
  if (top) { p.t = fuCol(top); p.sl = tk == "vest" ? 0 : (tk == "tee" ? 1 : 2); }
  var pants = e.bot.filter(function (q) { return fuIK(q) == "pants"; })[0], pj = e.top.filter(function (q) { return fuIK(q) == "pajama"; })[0], un = e.bot.filter(function (q) { return fuIK(q) == "under"; })[0];
  if (pants) p.p = fuCol(pants); else if (pj) p.p = fuCol(pj); else if (un) p.ub = fuCol(un);
  p.o = e.shoes ? fuCol(e.shoes) : (e.socks ? fuCol(e.socks) : FU_SKIN);
  if (e.hat) p.hat = fuCol(e.hat);
  if (e.neck) p.sc = fuCol(e.neck);
  return p;
}
// اللبس الأولي: سروال داخلي، فانيلة، قميص أبيض، جينز أزرق، جوارب بيضاء، حذاء رياضي
function fuTakeOut(id) { Object.keys(FUC).forEach(function (k) { FUC[k].s.forEach(function (s) { var i = s.slots.indexOf(id); if (i >= 0) s.slots.splice(i, 1); }); }); delete FUPOS[id]; }
function fuEqDefault(winter) {
  PS.eq = { hat: null, neck: null, top: [], bot: [], socks: null, shoes: null };
  var l = ["st_u_w#1", "st_vest#1", "st_shirt_w#1", "st_jeans_blue#1", "st_sock_w#1", "st_sneak#1"];
  if (winter) l = l.concat(["st_coat#1", "st_hat#1", "st_scarf#1"]);
  l.forEach(function (id) { if (PKDEF[id]) { fuTakeOut(id); fuWear(id); } });
}
// ---------- أيقونات الأغراض بدقة أعلى (32×32) وبشكل مائل 2.5D ----------
//   كل غرض يُرسم مسطح من فوق بتفاصيل، ثم يُميَّل (دوران + ضغط منظور) ويعطى سماكة وظل
var FUICO2 = {};
function fuSig(id) { // حالة النسخة اللي تغيّر شكلها
  var s = FUST[id]; if (!s) return "";
  return (s.stk && s.stk.length ? "k" + Math.min(s.stk.length, 9) + (s.stp ? "s" : "") : "") + (s.crop ? "p" + s.crop.join("_") + s.shape + (s.tri || 0) + (s.jag || 0) : "") + (s.used ? "u" : "") + (s.cr || 0) + ":" + (s.len ? Math.round(s.len) : "") + ":" + (s.pg && Object.keys(s.pg).length ? 1 : 0) + ":" + (s.holes ? s.holes.length : 0) + ":" + (s.open ? 1 : 0);
}
function fuIco(id) {
  var d = PKDEF[id]; if (!d) return null; var p = PK[d.item]; if (!p || !p.fu) return null;
  var key = d.item + "|" + fuSig(id); if (FUICO2[key]) return FUICO2[key];
  var k = p.fu.k, st = FUST[id] || {};
  if ((k == "sheet" || k == "paper") && st.cr == 1) k = "crumple";
  var src = mk(32, 32), g = src.getContext("2d");
  fuIco2Paint(g, k, p.fu.c, p.fu.c2 || shade(p.fu.c, -0.25), mul(hs(d.item)), st, d.item);
  if (st.crop) src = fuPieceIco(src, k, st); // قطعة مقصوصة (نص، مربع، مثلث، دائرة)
  var T = FUTILT[k] || FUTILT._;
  var ang = (T[0] + ((hs(d.item) % 7) - 3) * 1.5) * Math.PI / 180, ic = fuTilt(src, ang, T[1], T[2]);
  var n = st.stk ? st.stk.length : 0;
  if (n) { // رزمة أوراق: نسخ تحت بعض + دبوس لو مدبّسة
    var c2 = mk(ic.width, ic.height), g2 = c2.getContext("2d"), L = Math.min(n, 4);
    for (var j = L; j >= 1; j--) { g2.globalAlpha = 0.9; g2.drawImage(ic, j * 1.5, j * 1.2); }
    g2.globalAlpha = 1; g2.drawImage(ic, 0, 0);
    if (st.stp) { g2.fillStyle = "#8a8e98"; g2.fillRect(10, 11, 5, 2); g2.fillStyle = "#c8ccd4"; g2.fillRect(10, 11, 5, 1); }
    ic = c2;
  }
  return (FUICO2[key] = ic);
}
// ---- رزم الأوراق: كل ورقة 0.2، ورقتين 0.4… تنضم لبعض باليد ----
function fuStk(id) { return (FUST[id] && FUST[id].stk) || []; }
// ---- مساحة اليد: كل يد تشيل 5 (اليدين 10). نفس الغرض يتكوّم باليد (25 ورقة، 5 أقلام...) ----
//   غرض واحد أكبر من 5 (شنطة، بطانية) ياخذ اليد كلها، وأي شي أكبر من 15 كبير مرة وما ينشال
var HANDCAP = 5, HANDMAX = 40;
function fuHVol(id) { return PKDEF[id] && PKDEF[id].fu ? fuVol(id) : 1; }
function fuHandLoad(h) { var it = PS.hands[h]; return it ? fuHVol(it.id) : 0; }
function fuCanStack(id) { var s2 = FUST[id] || {}, k = fuIK(id); if (!(PKDEF[id] && PKDEF[id].fu) || fuICt(id) || s2.cr == 1 || s2.wrap || s2.used || k == "book" || k == "notebook" || k == "paper") return false; return k == "socks" || !fuSlotOfKind(k); }
function fuSameKind(a, b) { return PKDEF[a] && PKDEF[b] && PKDEF[a].item == PKDEF[b].item; }
function fuStackHand(id) { // يد فيها نفس الغرض وفيها مكان له
  if (!fuCanStack(id) || fuStk(id).length) return null;
  var sk = fuIK(id) == "socks"; // الجوارب: جورب + جورب = زوج (ما تتكوّم أكثر)
  var r = null; ["R", "L"].forEach(function (h) { var it = PS.hands[h]; if (!r && it && it.id != id && fuSameKind(it.id, id) && fuCanStack(it.id) && !(FUST[it.id] || {}).stp && (!sk || !fuStk(it.id).length) && fuHandLoad(h) + fuHVol(id) <= HANDCAP + 0.001) r = h; }); return r;
}
function fuStackAdd(h, id) { var t = fuSt(PS.hands[h].id); t.stk = t.stk || []; t.stk.push(id); fuSnd(fuIK(id) == "sheet" ? "paper" : "cloth"); log("ستيفن ضم " + fuItName(id) + " للي بيده (" + (t.stk.length + 1) + " · " + fuCalcFmt(fuHandLoad(h)) + "/" + HANDCAP + ")."); plHudT = 0; plActT = 0; }
// كم حبة من هذا الغرض تقدر اليدين تشيل الحين؟
function fuHandRoom(id) {
  var v = fuHVol(id), n = 0;
  if (v > HANDMAX) return 0;
  ["R", "L"].forEach(function (h) {
    var it = PS.hands[h];
    var sk = fuIK(id) == "socks";
    if (!it) n += v > HANDCAP ? 1 : (sk ? 2 : Math.max(1, Math.floor((HANDCAP + 0.001) / v)));
    else if (fuSameKind(it.id, id) && fuCanStack(it.id) && fuCanStack(id) && !(FUST[it.id] || {}).stp) n += sk ? (fuStk(it.id).length ? 0 : 1) : Math.max(0, Math.floor((HANDCAP - fuHandLoad(h) + 0.001) / v));
  });
  return n;
}
var _plItemNameF = plItemName;
plItemName = function (it) { var n = _plItemNameF(it), k = it && it.id ? fuStk(it.id).length : 0; if (it && it.id && PKDEF[it.id] && PKDEF[it.id].fu) n = fuItName(it.id); if (it && it.id && fuIK(it.id) == "socks") return n; return k ? n + " ×" + (k + 1) + ((FUST[it.id] || {}).stp ? " (مدبّسة)" : "") : n; };
var _fuVolF = fuVol;
fuVol = function (id) { var n = fuStk(id).length, v = _fuVolF(id); return Math.round(v * (1 + n) * 100) / 100; };
// [زاوية الميلان، ضغط المنظور، السماكة]
var FUTILT = { _: [-14, 0.8, 2], sheet: [-12, 0.74, 1], paper: [-8, 0.76, 2], crumple: [0, 0.9, 1], book: [-16, 0.76, 4], notebook: [-14, 0.76, 2],
  pen: [0, 0.85, 1], pencil: [0, 0.85, 1], shirt: [-6, 0.8, 2], tee: [-6, 0.8, 2], blanket: [-8, 0.78, 4], duvet: [-8, 0.78, 5], pillow: [-10, 0.8, 4],
  sneaker: [-8, 0.95, 2], shoe: [-8, 0.95, 2], sandal: [-8, 0.9, 1], cup: [-4, 1, 0], teacup: [-4, 1, 0], jar: [-6, 1, 0], oil: [-8, 1, 0], dropper: [-10, 1, 0],
  tube: [-25, 0.9, 1], spray: [-6, 1, 0], bag: [-8, 0.95, 3], backpack: [-6, 0.95, 3], suitcase: [-6, 0.92, 4], shoebox: [-10, 0.85, 4], penbox: [-12, 0.82, 3],
  smallbox: [-14, 0.82, 3], tissuebox: [-10, 0.85, 3], photo: [-10, 0.9, 1], organizer: [-6, 1, 0], phones: [-10, 0.85, 1], calc: [-16, 0.8, 2], eraser: [-18, 0.82, 2], sharpener: [-12, 0.85, 2] };
function fuTilt(src, ang, sq, th) {
  var N = 46, a = mk(N, N), ga = a.getContext("2d"); ga.imageSmoothingEnabled = false;
  function put(g, im, dy) { g.save(); g.translate(N / 2, N / 2 + dy); g.rotate(ang); g.scale(1, sq); g.translate(-16, -16); g.drawImage(im, 0, 0); g.restore(); }
  var dk = mk(32, 32), gd = dk.getContext("2d"); gd.drawImage(src, 0, 0); gd.globalCompositeOperation = "source-atop"; gd.fillStyle = "rgba(20,12,8,0.45)"; gd.fillRect(0, 0, 32, 32);
  for (var i = th; i >= 1; i--) put(ga, dk, i - th / 2);
  put(ga, src, -th / 2);
  fuOutline(a);
  var out = mk(N, N), go = out.getContext("2d"); go.imageSmoothingEnabled = false;
  // ظل ناعم تحت الغرض
  var sh = mk(N, N), gs = sh.getContext("2d"); gs.drawImage(a, 0, 0); gs.globalCompositeOperation = "source-in"; gs.fillStyle = "rgba(0,0,0,0.28)"; gs.fillRect(0, 0, N, N);
  go.drawImage(sh, 2, 3); go.drawImage(a, 0, 0);
  return out;
}
function fuIco2Paint(g, k, c, c2, rng, st, key) {
  var d = shade(c, -0.2), dd = shade(c, -0.38), l = shade(c, 0.16), ll = shade(c, 0.3);
  function R(x, y, w, h, cc) { fR(g, x, y, w, h, cc); }
  function P(x, y, cc) { fP(g, x, y, cc); }
  function E(x, y, rx, ry, cc) { fEl(g, x, y, rx, ry, cc); }
  function L(x0, y0, x1, y1, cc) { fLine(g, x0, y0, x1, y1, cc); }
  function noise(x, y, w, h, cc, n) { for (var i = 0; i < n; i++) P(x + (rng() * w | 0), y + (rng() * h | 0), cc); }
  // ---- ملابس مفرودة (من فوق) ----
  function garment(sl, len, o) {
    o = o || {}; var y0 = 5, bw = 16, x0 = 8, bh = len;
    R(x0, y0, bw, bh, c); R(x0, y0, bw, 2, l); R(x0 + bw - 2, y0 + 2, 2, bh - 2, d); R(x0, y0 + bh - 2, bw, 2, d);
    if (sl == 2) { R(2, y0 + 1, 6, 15, c); R(24, y0 + 1, 6, 15, c); R(2, y0 + 1, 6, 1, l); R(24, y0 + 1, 6, 1, l); R(2, y0 + 14, 6, 2, d); R(24, y0 + 14, 6, 2, d); R(7, y0 + 2, 1, 13, d); R(24, y0 + 2, 1, 13, d); }
    if (sl == 1) { R(3, y0 + 1, 5, 6, c); R(24, y0 + 1, 5, 6, c); R(3, y0 + 6, 5, 1, d); R(24, y0 + 6, 5, 1, d); R(3, y0 + 1, 5, 1, l); R(24, y0 + 1, 5, 1, l); }
    for (var i = 0; i < 6; i++) P(x0 + 2 + (rng() * (bw - 4) | 0), y0 + 3 + (rng() * (bh - 6) | 0), shade(c, -0.07));
    if (o.collar) { R(13, y0 - 1, 6, 3, l); P(13, y0 + 2, d); P(18, y0 + 2, d); R(15, y0 + 1, 2, 2, dd); }
    if (o.vneck) { R(14, y0, 4, 2, "rgba(0,0,0,0)"); g.clearRect(14, y0, 4, 2); P(13, y0, d); P(18, y0, d); }
    if (o.buttons) for (var b = y0 + 4; b < y0 + bh - 2; b += 3) P(16, b, dd);
    if (o.placket) R(16, y0 + 2, 1, bh - 3, d);
    if (o.rib) { R(x0, y0 + bh - 3, bw, 3, d); for (var r = x0; r < x0 + bw; r += 2) P(r, y0 + bh - 2, dd); if (sl == 2) { R(2, y0 + 13, 6, 3, d); R(24, y0 + 13, 6, 3, d); } }
    if (o.stripes) for (var s = y0 + 2; s < y0 + bh; s += 3) { R(x0, s, bw, 1, c2); if (sl == 2) { R(2, s, 6, 1, c2); R(24, s, 6, 1, c2); } }
  }
  if (k == "shirt") { garment(2, 21, { collar: 1, buttons: 1 }); R(10, 12, 4, 3, d); }
  else if (k == "tee") { garment(1, 20, {}); E(16, 6, 3, 1.5, d); g.clearRect(14, 4, 5, 2); }
  else if (k == "vest") { garment(0, 21, {}); g.clearRect(12, 4, 8, 4); E(16, 7, 4, 2.5, "rgba(0,0,0,0)"); g.clearRect(13, 5, 7, 4); R(8, 5, 3, 1, l); R(21, 5, 3, 1, l); }
  else if (k == "sweater") { garment(2, 21, { rib: 1 }); E(16, 6, 3, 1.5, d); for (var q = 8; q < 22; q += 4) R(10, q, 12, 1, shade(c, -0.06)); }
  else if (k == "hoodie") { garment(2, 21, { rib: 1, placket: 1 }); R(11, 2, 10, 5, d); R(12, 3, 8, 3, dd); P(14, 8, "#f4f2ea"); P(18, 8, "#f4f2ea"); P(14, 9, "#f4f2ea"); P(18, 9, "#f4f2ea"); R(10, 17, 12, 4, shade(c, -0.1)); }
  else if (k == "jacket") { garment(2, 22, { placket: 1 }); R(12, 5, 3, 7, l); R(17, 5, 3, 7, l); R(10, 16, 4, 1, dd); R(18, 16, 4, 1, dd); P(16, 6, "#c8ccd4"); }
  else if (k == "blazer") { garment(2, 22, {}); R(13, 5, 6, 10, "#f4f2ea"); R(15, 7, 2, 7, "#24305a"); R(12, 5, 2, 10, l); R(18, 5, 2, 10, l); P(16, 18, dd); P(16, 21, dd); R(9, 17, 4, 1, dd); }
  else if (k == "coat") { garment(2, 25, { collar: 1 }); for (var cb = 10; cb < 28; cb += 4) { P(13, cb, "#d8b860"); P(19, cb, "#d8b860"); } R(9, 20, 5, 1, dd); R(19, 20, 5, 1, dd); }
  else if (k == "pajama") { garment(2, 21, { collar: 1, buttons: 1, stripes: 1 }); }
  else if (k == "pants") {
    R(8, 3, 16, 5, c); R(8, 3, 16, 1, l); R(8, 7, 7, 22, c); R(17, 7, 7, 22, c); R(15, 7, 2, 5, c); R(16, 9, 1, 8, d);
    R(14, 9, 1, 20, d); R(23, 8, 1, 21, d); R(8, 27, 7, 2, d); R(17, 27, 7, 2, d); P(16, 5, "#d8b860"); for (var bl = 9; bl < 24; bl += 4) P(bl, 4, dd);
    noise(8, 8, 16, 20, shade(c, 0.07), 10); R(9, 8, 4, 1, dd); R(19, 8, 4, 1, dd);
  } else if (k == "under") {
    R(6, 9, 20, 4, c); R(6, 9, 20, 1, ll); R(6, 12, 20, 1, l); R(6, 13, 7, 8, c); R(19, 13, 7, 8, c); R(11, 13, 10, 5, c); R(13, 17, 6, 5, c);
    R(6, 20, 7, 1, d); R(19, 20, 7, 1, d); R(13, 21, 6, 1, d); R(16, 14, 1, 5, d);
  } else if (k == "socks") {
    [[10, 5, c]].forEach(function (s) { var x = s[0], y = s[1], cc = s[2]; R(x, y, 7, 15, cc); R(x, y + 13, 12, 7, cc); R(x, y, 7, 3, shade(cc, 0.12)); for (var r = x; r < x + 7; r += 2) P(r, y + 1, shade(cc, -0.12)); R(x + 6, y + 3, 1, 11, shade(cc, -0.2)); R(x + 9, y + 18, 3, 2, shade(cc, -0.1)); R(x, y + 18, 3, 2, shade(cc, -0.1)); });
  } else if (k == "scarf") {
    R(4, 6, 24, 9, c); R(4, 6, 24, 2, l); for (var sx = 6; sx < 28; sx += 5) R(sx, 6, 1, 9, d); R(18, 13, 8, 13, c); R(18, 13, 8, 1, l); R(25, 13, 1, 13, d);
    for (var fx = 18; fx < 26; fx += 2) { P(fx, 26, c); P(fx, 27, d); } for (var fx2 = 4; fx2 < 10; fx2 += 2) P(fx2, 15, d);
  } else if (k == "tie") {
    R(13, 2, 6, 4, c); R(14, 6, 4, 3, c); R(12, 9, 8, 15, c); R(13, 24, 6, 2, c); R(14, 26, 4, 2, c); R(19, 9, 1, 16, d); P(15, 3, l);
    for (var ty = 10; ty < 24; ty += 3) { P(14, ty, l); P(17, ty + 1, l); }
  } else if (k == "hat") {
    E(16, 18, 11, 10, c); g.clearRect(0, 19, 32, 13); R(5, 18, 22, 6, c2); R(5, 18, 22, 1, "#ffffff"); R(5, 23, 22, 1, shade(c2, -0.2));
    for (var hx = 8; hx < 25; hx += 3) R(hx, 10, 1, 8, d); E(16, 6, 3.5, 3, "#f4f2ea"); P(15, 5, "#ffffff"); P(17, 7, "#d8d0c8");
  }
  // ---- أحذية (من الجنب، زوج) ----
  else if (k == "sneaker" || k == "shoe" || k == "sandal") {
    [[3, 9], [8, 16]].forEach(function (s, i) {
      var x = s[0], y = s[1], cc = i ? shade(c, -0.06) : c;
      if (k == "sandal") { R(x, y + 6, 21, 3, shade(cc, -0.15)); R(x, y + 6, 21, 1, shade(cc, 0.1)); R(x + 5, y + 2, 4, 5, cc); R(x + 12, y + 2, 4, 5, cc); R(x + 4, y + 2, 13, 1, shade(cc, -0.2)); return; }
      R(x + 2, y + 2, 17, 6, cc); R(x, y + 4, 4, 4, cc); R(x + 9, y, 8, 3, cc); R(x + 2, y + 2, 17, 1, shade(cc, 0.15));
      R(x, y + 8, 21, 2, k == "sneaker" ? "#f8f8f4" : shade(cc, -0.45)); if (k == "sneaker") { R(x, y + 9, 21, 1, "#c8c8c0"); for (var lx = x + 10; lx < x + 17; lx += 2) P(lx, y + 1, c2); R(x + 4, y + 5, 6, 1, c2); }
      else { R(x + 15, y + 3, 3, 2, shade(cc, 0.25)); R(x + 18, y + 6, 3, 2, shade(cc, -0.2)); P(x + 12, y + 1, shade(cc, -0.3)); }
    });
  }
  // ---- ورق وكتب ----
  else if (k == "book") {
    R(6, 3, 21, 27, "#f4ecd8"); for (var pg = 5; pg < 29; pg += 2) R(25, pg, 2, 1, "#d8ccb0"); R(5, 2, 20, 27, c); R(5, 2, 3, 27, d); R(8, 2, 1, 27, dd);
    R(5, 2, 20, 1, l); R(24, 2, 1, 27, d); R(11, 7, 10, 6, c2); R(12, 8, 8, 1, shade(c2, -0.3)); R(12, 10, 6, 1, shade(c2, -0.3)); R(11, 22, 10, 1, c2); noise(9, 4, 14, 24, shade(c, -0.05), 12);
  } else if (k == "notebook") {
    R(7, 3, 20, 27, c2 == "#ffffff" || c2 == "#f4f2ea" ? "#f4f2ea" : c2); R(6, 2, 20, 27, c); R(6, 2, 20, 1, l); R(25, 2, 1, 27, d);
    for (var sp = 4; sp < 29; sp += 3) { R(4, sp, 4, 2, "#b8bcc4"); P(4, sp, "#e8ecf0"); } R(11, 7, 11, 5, "#f8f6ee"); R(12, 9, 8, 1, "#8a8ca0"); noise(9, 13, 15, 15, shade(c, -0.06), 10);
  } else if (k == "sheet" || k == "paper") {
    var n = k == "paper" ? 3 : 1;
    for (var q2 = n - 1; q2 >= 0; q2--) { var ox = q2 * 2, oy = q2 * 1; R(6 + ox, 2 + oy, 20, 28, q2 ? "#e8e4d8" : c); R(6 + ox, 2 + oy, 20, 1, "#ffffff"); R(25 + ox, 2 + oy, 1, 28, "#d8d4c8"); }
    if (k == "paper") { R(9, 5, 12, 2, c2); for (var pl = 9; pl < 28; pl += 2) R(9, pl, 14 - (pl % 6 ? 0 : 5), 1, "#9a9ca8"); }
    else { if (st.pg && Object.keys(st.pg).length) { for (var sc = 0; sc < 7; sc++) L(9 + (rng() * 12 | 0), 6 + sc * 3, 13 + (rng() * 10 | 0), 7 + sc * 3, "#4a5a8a"); } }
    if (st.cr) for (var cz = 0; cz < 5; cz++) L(6 + (rng() * 20 | 0), 2 + (rng() * 28 | 0), 6 + (rng() * 20 | 0), 2 + (rng() * 28 | 0), "rgba(150,140,120,0.55)");
    if (st.holes) st.holes.slice(0, 3).forEach(function (h, i) { E(10 + i * 6, 12 + i * 5, 2, 2, "rgba(0,0,0,0)"); g.clearRect(9 + i * 6, 11 + i * 5, 3, 3); });
  } else if (k == "crumple" || k == "tissue") {
    var cc0 = k == "tissue" ? c : "#f2efe4";
    E(16, 17, 11, 10, cc0); E(14, 14, 6, 5, shade(cc0, 0.06)); E(19, 20, 5, 4, shade(cc0, -0.06));
    for (var ck = 0; ck < 9; ck++) { var a = rng() * 6.28, r0 = rng() * 8; L(16 + Math.cos(a) * r0, 17 + Math.sin(a) * r0, 16 + Math.cos(a + 0.7) * (r0 + 3), 17 + Math.sin(a + 0.7) * (r0 + 3), shade(cc0, -0.18)); }
    if (k == "crumple") { P(12, 15, "#6a7a9a"); P(13, 15, "#6a7a9a"); P(19, 19, "#6a7a9a"); P(17, 12, "#6a7a9a"); }
  } else if (k == "wrapper") {
    R(9, 12, 14, 9, c); R(9, 12, 14, 2, l); R(9, 19, 14, 2, d); E(6, 16.5, 3, 4.5, c2); E(26, 16.5, 3, 4.5, c2); P(5, 14, shade(c2, 0.2)); R(13, 15, 6, 2, "#ffffff");
  } else if (k == "tissuebox") {
    R(4, 12, 24, 15, c); R(4, 12, 24, 2, l); R(4, 25, 24, 2, d); R(9, 14, 14, 4, d); E(16, 10, 6, 5, "#fafaf6"); P(14, 7, "#ffffff"); L(13, 9, 18, 6, "#e8e8e4");
    for (var tb = 6; tb < 26; tb += 6) P(tb, 21, l);
  }
  // ---- عناية بالبشرة ----
  else if (k == "dropper") { R(11, 12, 10, 17, c); R(11, 12, 10, 1, "#ffffff"); R(12, 13, 2, 14, "rgba(255,255,255,0.6)"); R(12, 8, 8, 4, "#2a2a30"); R(14, 2, 4, 6, "#ecece4"); R(13, 17, 6, 6, c2); R(20, 13, 1, 16, d); }
  else if (k == "oil") { R(10, 10, 12, 19, c); R(11, 11, 2, 16, ll); R(12, 4, 8, 6, "#e8e8e0"); R(13, 2, 6, 2, "#c8c8c0"); R(12, 16, 8, 7, c2); R(13, 18, 6, 1, shade(c2, -0.3)); R(21, 11, 1, 18, d); }
  else if (k == "jar") { R(6, 13, 20, 14, c); R(6, 9, 20, 5, c2); R(6, 9, 20, 1, shade(c2, 0.25)); R(6, 13, 20, 1, "#ffffff"); R(9, 17, 14, 6, shade(c, -0.08)); R(10, 19, 10, 1, c2); R(25, 14, 1, 13, d); R(7, 14, 2, 10, ll); }
  else if (k == "tube") { R(9, 3, 14, 18, c); R(10, 21, 12, 3, c); R(12, 24, 8, 4, c2); R(9, 3, 14, 2, dd); R(11, 9, 10, 6, c2); R(12, 11, 8, 1, "#ffffff"); R(22, 5, 1, 16, d); R(10, 5, 2, 14, ll); }
  else if (k == "mask") { R(5, 4, 22, 24, c); R(5, 4, 22, 2, l); R(5, 26, 22, 2, d); E(16, 16, 7, 7, c2); E(14, 14, 2, 2, "#ffffff"); R(26, 4, 1, 24, d); for (var mz = 6; mz < 27; mz += 3) P(mz, 5, dd); }
  else if (k == "yogamat") { R(4, 12, 24, 9, c); R(4, 12, 24, 2, ll); R(4, 19, 24, 2, d); E(4, 16.5, 3, 4.5, l); E(4, 16.5, 1.5, 2, dd); R(11, 12, 2, 9, c2); R(20, 12, 2, 9, c2); }
  else if (k == "spray") { R(9, 12, 14, 17, c); R(9, 12, 14, 1, ll); R(10, 13, 2, 14, ll); R(12, 7, 6, 5, "#f4f4f0"); R(18, 7, 7, 3, "#f4f4f0"); R(11, 4, 8, 3, "#e8e8e0"); R(10, 17, 10, 6, shade(c, 0.3)); R(22, 13, 1, 16, d); R(20, 10, 2, 4, "#d8d8d0"); }
  // ---- قرطاسية ----
  else if (k == "pen") {
    for (var u = 0; u < 21; u++) R(4 + u, 26 - u, 3, 3, u < 3 ? "#e8e8e0" : (u > 16 ? d : c)); P(3, 28, "#2a2a30"); P(4, 27, "#5a5a60");
    L(19, 9, 24, 4, "#c8ccd4"); for (var u2 = 4; u2 < 20; u2 += 1) P(5 + u2, 26 - u2, l);
  } else if (k == "pencil") {
    var len = st.len || 17.5, n2 = Math.max(6, Math.round(len / 17.5 * 22)), lead = st.lead == null ? 0.8 : st.lead;
    for (var w = 0; w < n2; w++) { var px = 5 + w, py = 26 - w; R(px, py, 3, 3, c); P(px, py, l); P(px + 2, py + 2, d); }
    var tx = 5, ty2 = 26; R(tx - 2, ty2 + 1, 3, 3, "#e8c89a"); P(tx - 3, ty2 + 4, lead > 0.4 ? "#2a2a30" : "#5a5a62"); if (lead > 0.4) P(tx - 2, ty2 + 3, "#3a3a42");
    var ex = 5 + n2, ey = 26 - n2; R(ex - 1, ey - 1, 4, 4, "#b8bcc4"); R(ex + 1, ey - 3, 4, 4, c2); P(ex + 3, ey - 3, shade(c2, 0.2));
  } else if (k == "eraser") {
    R(6, 11, 20, 11, c); R(6, 11, 20, 2, "#ffffff"); R(14, 11, 12, 11, c2); R(14, 11, 12, 2, shade(c2, 0.25)); R(6, 21, 20, 1, shade(c, -0.2)); R(16, 15, 8, 2, "#ffffff"); P(8, 15, "#d8d4cc");
  } else if (k == "sharpener") {
    R(8, 10, 16, 13, c); R(8, 10, 16, 2, l); R(8, 21, 16, 2, d); E(14, 16, 3, 3, "#2a2a30"); E(14, 16, 1.5, 1.5, "#5a5a62"); R(19, 13, 4, 7, "#c8ccd4"); R(19, 13, 4, 1, "#f0f0f4");
  } else if (k == "penbox") {
    R(3, 10, 26, 17, "#e8e4d8"); R(3, 10, 26, 2, "#ffffff"); R(3, 25, 26, 2, "#c8c0b0"); for (var pb = 0; pb < 10; pb++) { R(5 + pb * 2, 5 + (pb % 3), 2, 8, "#f0c83a"); P(5 + pb * 2, 5 + (pb % 3), "#f4a0a8"); }
    R(3, 15, 26, 6, c); R(3, 15, 26, 1, l); R(7, 17, 10, 2, "#ffffff");
  } else if (k == "smallbox") { R(5, 9, 22, 16, c); R(5, 9, 22, 3, shade(c, 0.18)); R(5, 23, 22, 2, d); R(9, 14, 14, 7, c2); R(10, 15, 12, 1, "#ffffff"); R(26, 10, 1, 14, d); }
  else if (k == "stapler") { R(3, 12, 26, 6, c); R(3, 12, 26, 2, l); R(3, 19, 26, 6, "#3a3a42"); R(3, 19, 26, 1, "#5a5a62"); R(25, 16, 4, 6, "#8a8a92"); R(5, 14, 16, 1, shade(c, 0.3)); }
  else if (k == "scissors") {
    E(8, 21, 5, 5, c); g.clearRect(6, 19, 4, 4); E(17, 24, 5, 5, c); g.clearRect(15, 22, 4, 4); L(11, 17, 28, 3, "#d8dce4"); L(12, 18, 29, 4, "#a8acb4"); L(14, 19, 28, 6, "#c8ccd4"); P(13, 18, "#5a5a62");
  } else if (k == "ruler") { R(2, 11, 28, 9, c); R(2, 11, 28, 2, "#ffffff"); for (var m = 3; m < 30; m += 2) R(m, 17, 1, m % 4 == 1 ? 3 : 2, "#5a5c64"); R(2, 19, 28, 1, shade(c, -0.3)); }
  else if (k == "calc") {
    R(7, 3, 18, 27, c); R(7, 3, 18, 1, l); R(9, 5, 14, 6, "#a8c8a0"); R(10, 7, 10, 2, "#3a4a3a");
    for (var by = 13; by < 28; by += 3) for (var bx = 9; bx < 23; bx += 4) R(bx, by, 3, 2, by == 13 && bx == 21 ? "#d85a3a" : "#c8c8d0");
  } else if (k == "phones") {
    for (var a2 = 0; a2 <= 24; a2++) { var ax = 4 + a2, ay = 15 - Math.round(Math.sin(a2 / 24 * Math.PI) * 11); R(ax, ay, 1, 3, c); P(ax, ay, l); }
    R(2, 14, 6, 12, c); R(24, 14, 6, 12, c); R(2, 14, 6, 2, l); R(24, 14, 6, 2, l); R(3, 17, 4, 7, "#3a3a42"); R(25, 17, 4, 7, "#3a3a42");
  } else if (k == "photo") { R(6, 3, 20, 26, c); R(9, 6, 14, 18, "#e8f0e0"); E(16, 12, 4, 3.5, c2); P(15, 11, shade(c2, 0.4)); R(16, 15, 1, 7, "#3a8a3a"); R(13, 18, 3, 2, "#4aa84a"); R(6, 28, 20, 1, "#c8c8c0"); }
  else if (k == "organizer") {
    R(8, 15, 16, 14, c); R(8, 15, 16, 2, l); R(22, 15, 2, 14, d); noise(9, 17, 12, 10, shade(c, -0.1), 8);
    [["#f0c83a", 10, 4], ["#2a4ad8", 13, 6], ["#d83a3a", 16, 3], ["#f0c83a", 19, 5]].forEach(function (q) { R(q[1], q[2], 2, 13, q[0]); P(q[1], q[2], shade(q[0], 0.3)); });
  } else if (k == "cup" || k == "teacup") {
    if (k == "teacup") { E(16, 25, 13, 4, "#e8e4d8"); E(16, 24, 11, 3, "#f4f2ea"); }
    R(9, 9, 14, 15, k == "teacup" ? "#f4f0e8" : c); E(16, 9, 7, 2.5, c2); E(16, 9, 5.5, 1.5, shade(c2, 0.15)); R(9, 22, 14, 2, d); R(10, 10, 2, 11, "#ffffff");
    R(23, 12, 4, 2, "#e8e4dc"); R(26, 12, 2, 7, "#e8e4dc"); R(23, 18, 4, 2, "#e8e4dc");
  }
  // ---- أقمشة السرير ----
  else if (k == "blanket" || k == "duvet") {
    R(3, 7, 26, 19, c); R(3, 7, 26, 3, l); R(3, 15, 26, 1, d); R(3, 24, 26, 2, dd); R(28, 7, 1, 19, d);
    if (k == "duvet") { R(3, 6, 26, 2, ll); for (var z = 7; z < 28; z += 7) R(z, 9, 1, 15, shade(c, -0.08)); R(3, 16, 26, 1, shade(c, 0.05)); }
    else { R(3, 11, 26, 1, c2); R(3, 20, 26, 1, c2); for (var fz = 4; fz < 28; fz += 3) P(fz, 26, d); }
  } else if (k == "pillow") {
    R(3, 8, 26, 17, c); R(5, 6, 22, 2, c); R(5, 25, 22, 2, d); R(3, 8, 26, 3, l); E(16, 15, 9, 4, shade(c, -0.05)); P(3, 8, "rgba(0,0,0,0)"); g.clearRect(3, 6, 2, 2); g.clearRect(27, 6, 2, 2); R(28, 9, 1, 15, d);
  } else if (k == "prayer") { R(4, 6, 24, 21, c); R(6, 8, 20, 17, c2); R(8, 10, 16, 13, c); E(16, 13, 4, 3, c2); R(4, 25, 24, 2, d); for (var pr = 5; pr < 28; pr += 2) P(pr, 27, c2); }
  // ---- شنط وصناديق ----
  else if (k == "bag") {
    R(3, 11, 26, 17, c); R(3, 11, 26, 2, l); R(3, 26, 26, 2, d); R(3, 11, 26, 7, shade(c, -0.08)); R(3, 18, 26, 1, dd); R(14, 17, 4, 4, "#d8b860"); P(15, 18, "#f0d890");
    L(7, 11, 10, 3, d); L(10, 3, 22, 3, d); L(22, 3, 25, 11, d); R(28, 12, 1, 15, d); noise(4, 19, 24, 7, shade(c, 0.06), 8);
  } else if (k == "backpack") {
    R(6, 6, 20, 23, c); R(8, 3, 16, 4, c); R(8, 3, 16, 1, l); R(6, 6, 20, 1, l); R(9, 16, 14, 11, shade(c, -0.1)); R(9, 16, 14, 1, l); R(9, 19, 14, 1, "#c8c8c0");
    R(15, 19, 2, 2, "#e8e8e0"); R(25, 7, 1, 22, d); R(3, 10, 3, 14, d); R(26, 10, 3, 14, d);
  } else if (k == "suitcase") {
    R(3, 8, 26, 21, c); R(3, 8, 26, 2, l); R(3, 27, 26, 2, d); R(11, 3, 10, 2, "#2a2a30"); R(11, 3, 2, 5, "#2a2a30"); R(19, 3, 2, 5, "#2a2a30");
    R(8, 8, 2, 21, "#8a6a4a"); R(22, 8, 2, 21, "#8a6a4a"); R(14, 16, 4, 3, "#d8b860"); R(3, 17, 26, 1, dd);
  } else if (k == "shoebox") { R(2, 11, 28, 17, c); R(2, 9, 28, 5, shade(c, 0.12)); R(2, 9, 28, 1, l); R(9, 17, 14, 6, "#f4f0e4"); R(10, 19, 12, 1, c); R(2, 27, 28, 1, d); }
  else { R(6, 6, 20, 20, c); R(6, 6, 20, 2, l); R(6, 24, 20, 2, d); }
}
// ---------- واجهات الصور (UI PIC): الحاوية تبان كصورة، تنقر الغرض تاخذه، وتنقر مكان فاضي تحط فيه ----------
var FU_HITS = [];
function fuSecR(C, si) { var S = fuScene(C); return S.secs[si]; }
// تعريف صورة كل حاوية: الحجم، الخلفية، ومناطق الأقسام (r = [x,y,w,h]) وطريقة الترتيب
function fuScene(C) {
  var id = C.id;
  if (id == "drs1" || id == "drs3") return { W: 256, H: 152, bg: fuBgDrawer, secs: [{ r: [28, 16, 200, 104], lay: "free" }] };
  if (id == "drs2") return { W: 256, H: 152, bg: fuBgDrawer, div: 1, secs: [{ r: [28, 16, 96, 104], lay: "free" }, { r: [134, 16, 96, 104], lay: "free" }] };
  if (id == "drtop") return { W: 240, H: 128, bg: fuBgDrTop, secs: [{ r: [70, 26, 160, 80], lay: "free" }] };
  if (id == "desk") return { W: 300, H: 150, bg: fuBgDesk, secs: [{ r: [12, 80, 132, 62], lay: "free" }, { r: [156, 76, 132, 66], lay: "free" }] };
  if (id == "trash") return { W: 200, H: 150, bg: fuBgTrash, secs: [{ r: [44, 34, 112, 84], lay: "free" }] };
  if (id == "books") return { W: 256, H: 178, bg: fuBgBooks, secs: [{ r: [10, 8, 236, 48], lay: "books" }, { r: [10, 64, 236, 48], lay: "books" }, { r: [10, 120, 236, 48], lay: "books" }] };
  if (id == "shelfA") return { W: 220, H: 88, bg: fuBgShelfA, secs: [{ r: [8, 14, 146, 48], lay: "books" }] };
  if (id == "hang") return { W: 200, H: 172, bg: fuBgHang, secs: [{ r: [16, 24, 168, 140], lay: "hook", n: 4 }] };
  if (id == "sill") return { W: 256, H: 118, bg: fuBgSill, secs: [{ r: [176, 50, 74, 58], lay: "free" }] };
  if (id == "ward") return { W: 256, H: 238, bg: fuBgWard, secs: [
    { r: [10, 44, 112, 98], lay: "hang" }, { r: [10, 150, 112, 38], lay: "fold" }, { r: [134, 44, 112, 98], lay: "hang" }, { r: [134, 150, 112, 38], lay: "fold" },
    { r: [8, 198, 240, 34], lay: "row" }, { r: [8, 6, 240, 32], lay: "row" }] };
  if (id == "bedS" || id == "bedA") {
    var E = id == "bedA";
    return { W: 240, H: 214, bg: fuBgBed, secs: E ? [{ r: [168, 18, 48, 108], lay: "free" }, { r: [46, 16, 120, 112], lay: "fill" }, { r: [20, 16, 24, 112], lay: "fill", feet: 1 }, { r: [22, 150, 196, 56], lay: "free" }]
      : [{ r: [24, 18, 48, 108], lay: "free" }, { r: [74, 16, 120, 112], lay: "fill" }, { r: [196, 16, 24, 112], lay: "fill", feet: 1 }, { r: [22, 150, 196, 56], lay: "free" }] };
  }
  if (C.scene == "bag") return { W: 240, H: 198, bg: fuBgBag, fg: fuFgBag, secs: [{ r: [54, 46, 132, 58], lay: "free" }] };
  if (C.scene == "box") return { W: 220, H: 150, bg: fuBgBox, secs: [{ r: [42, 36, 136, 86], lay: "free" }] };
  return { W: 220, H: 140, bg: function (g, S) { fR(g, 0, 0, S.W, S.H, "#4a3c30"); }, secs: C.s.map(function (s, i) { return { r: [10, 10 + i * 40, 200, 36], lay: "free" }; }) };
}
// ---- رسم الصورة كاملة + مناطق النقر ----
function fuRenderScene(C) {
  var S = fuScene(C), cv = mk(S.W, S.H), g = cv.getContext("2d"), rng = mul(hs(C.id) + 5);
  g.imageSmoothingEnabled = false; FU_HITS = [];
  S.bg(g, S, C, rng);
  C.s.forEach(function (sec, si) { var q = S.secs[si]; if (q) fuDrawSec(g, C, sec, si, q); });
  if (S.fg) S.fg(g, S, C, rng);
  return cv;
}
function fuHit(x, y, w, h, o) { o.x = x; o.y = y; o.w = w; o.h = h; FU_HITS.push(o); }
function fuDrawIco(g, id, x, y) { var im = fuIco(id); if (im) g.drawImage(im, Math.round(x - 23), Math.round(y - 23)); }
function fuFreeLayout(sec, r) {
  var groups = [], byK = {}, out = [];
  sec.slots.forEach(function (id) {
    if (!id) return;
    if (FUPOS[id]) { out.push({ ids: [id], x: FUPOS[id][0], y: FUPOS[id][1] }); return; }
    var k = PKDEF[id].item, plain = !fuSig(id);
    if (plain && byK[k]) byK[k].ids.push(id); else { var gq = { ids: [id] }; groups.push(gq); if (plain) byK[k] = gq; }
  });
  var cols = Math.max(1, Math.floor(r[2] / 32)), rows = Math.ceil(groups.length / cols), rh = rows > 1 ? Math.min(30, (r[3] - 22) / (rows - 1)) : 0;
  groups.forEach(function (gq, i) {
    var j = hs(gq.ids[0]), cw = r[2] / cols;
    gq.x = r[0] + cw * (i % cols) + cw / 2 + (j % 5) - 2; gq.y = r[1] + 14 + Math.floor(i / cols) * rh + ((j >> 3) % 5) - 2;
    out.push(gq);
  });
  return out.sort(function (a, b) { return a.y - b.y; });
}
function fuDrawSec(g, C, sec, si, q) {
  var r = q.r, ct = C.id;
  if (q.lay == "free") {
    if (C.scene == "bag" && !fuSt(C.item).open) return; // الشنطة مسكّرة: ما يبان اللي داخلها
    fuFreeLayout(sec, r).forEach(function (gq) {
      var n = gq.ids.length;
      for (var k = Math.min(3, n) - 1; k >= 0; k--) fuDrawIco(g, gq.ids[n - 1 - k], gq.x + k * 1.5, gq.y - k * 2);
      if (n > 1) { g.font = "bold 8px -apple-system,sans-serif"; g.textAlign = "center"; g.lineWidth = 2; g.strokeStyle = "#1a1418"; g.strokeText("×" + n, gq.x + 12, gq.y + 14); g.fillStyle = "#fff"; g.fillText("×" + n, gq.x + 12, gq.y + 14); }
      fuHit(gq.x - 16, gq.y - 15, 32, 30, { id: gq.ids[n - 1], ids: gq.ids, ct: ct, si: si });
    });
  } else if (q.lay == "books") {
    var x = r[0] + 2, base = r[1] + r[3];
    sec.slots.forEach(function (id) {
      if (!id) return;
      var j = hs(id), bw = 7 + j % 4, bh = r[3] - 6 - j % 7, cc = fuCol(id), c2 = fuCol2(id), kk = fuIK(id);
      if (kk != "book" && kk != "notebook") { fuDrawIco(g, id, x + 14, base - 16); fuHit(x, base - 30, 28, 30, { id: id, ct: ct, si: si }); x += 30; return; }
      fR(g, x, base - bh, bw, bh, cc); fR(g, x, base - bh, 1, bh, shade(cc, 0.18)); fR(g, x + bw - 1, base - bh, 1, bh, shade(cc, -0.3));
      fR(g, x + 1, base - bh + 4, bw - 2, 2, c2); fR(g, x + 1, base - 7, bw - 2, 2, c2); fR(g, x + 2, base - bh + 9, bw - 4, Math.max(4, bh - 22), shade(cc, -0.08));
      fR(g, x, base - bh, bw, 1, shade(cc, 0.3));
      fuHit(x, base - bh, bw, bh, { id: id, ct: ct, si: si }); x += bw + (j % 3 == 0 ? 1 : 0);
    });
  } else if (q.lay == "hang") {
    var L = sec.slots.filter(function (z) { return z; }), step = Math.min(15, (r[2] - 16) / Math.max(1, L.length));
    fR(g, r[0], r[1], r[2], 3, "#d8dce4"); fR(g, r[0], r[1], r[2], 1, "#f4f6fa"); fR(g, r[0], r[1] + 2, r[2], 1, "#8a8e96");
    L.forEach(function (id, i) { var x0 = r[0] + 2 + i * step; fuHangPaint(g, x0, r[1] + 1, id); fuHit(x0, r[1], i == L.length - 1 ? 16 : step, 60, { id: id, ct: ct, si: si }); });
  } else if (q.lay == "fold") {
    var L2 = sec.slots.filter(function (z) { return z; }), per = 4, cw2 = Math.floor(r[2] / Math.ceil(Math.max(1, L2.length) / per + 0.001));
    cw2 = Math.min(30, Math.max(22, cw2));
    L2.forEach(function (id, i) {
      var col = Math.floor(i / per), row = i % per, x = r[0] + col * (cw2 + 2), y = r[1] + r[3] - 8 - row * 7, cc = fuCol(id);
      fR(g, x, y, cw2, 7, cc); fR(g, x, y, cw2, 1, shade(cc, 0.22)); fR(g, x, y + 6, cw2, 1, shade(cc, -0.35)); fR(g, x + 3, y + 3, cw2 - 6, 1, shade(cc, -0.12));
      if (fuIK(id) == "pants") fR(g, x + cw2 / 2, y + 1, 1, 5, shade(cc, -0.2));
      fuHit(x, y, cw2, 7, { id: id, ct: ct, si: si });
    });
  } else if (q.lay == "row") {
    var L3 = sec.slots.filter(function (z) { return z; }), st3 = Math.min(34, (r[2] - 8) / Math.max(1, L3.length));
    L3.forEach(function (id, i) { var cx = r[0] + 18 + i * st3; fuDrawIco(g, id, cx, r[1] + r[3] / 2); fuHit(cx - st3 / 2, r[1], st3, r[3], { id: id, ct: ct, si: si }); });
  } else if (q.lay == "fill") {
    var id2 = sec.slots.filter(function (z) { return z; })[0]; if (!id2) return;
    var cc2 = fuCol(id2), dk = shade(cc2, -0.2), lt = shade(cc2, 0.12);
    if (q.feet) { fR(g, r[0], r[1] + 6, r[2], r[3] - 12, cc2); fR(g, r[0], r[1] + 6, r[2], 2, lt); for (var fy = r[1] + 14; fy < r[1] + r[3] - 8; fy += 10) fR(g, r[0], fy, r[2], 1, dk); fR(g, r[0] + r[2] - 2, r[1] + 6, 2, r[3] - 12, dk); }
    else {
      fR(g, r[0], r[1], r[2], r[3], cc2); fR(g, r[0], r[1], r[2], 3, lt); fR(g, r[0], r[1] + r[3] - 3, r[2], 3, dk);
      if (fuIK(id2) == "duvet") for (var qx = r[0] + 14; qx < r[0] + r[2]; qx += 18) for (var qy = r[1] + 10; qy < r[1] + r[3] - 4; qy += 18) { fR(g, qx, qy, 1, 1, dk); fR(g, qx - 6, qy, 12, 1, shade(cc2, -0.05)); }
      else for (var sy = r[1] + 8; sy < r[1] + r[3]; sy += 12) fR(g, r[0], sy, r[2], 1, fuCol2(id2));
      fR(g, r[0] + (ct == "bedA" ? r[2] - 10 : 0), r[1], 10, r[3], shade(cc2, 0.06)); // الطية
    }
    fuHit(r[0], r[1], r[2], r[3], { id: id2, ct: ct, si: si });
  } else if (q.lay == "hook") {
    for (var h = 0; h < q.n; h++) {
      var hx = r[0] + (h + 0.5) * r[2] / q.n, id3 = sec.slots[h];
      if (id3) { g.strokeStyle = shade(fuCol(id3), -0.3); g.lineWidth = 1; g.beginPath(); g.moveTo(hx, r[1] + 8); g.lineTo(hx - 9, r[1] + 34); g.moveTo(hx, r[1] + 8); g.lineTo(hx + 9, r[1] + 34); g.stroke(); fuDrawIco(g, id3, hx, r[1] + 50); fuHit(hx - 18, r[1], 36, 76, { id: id3, ct: ct, si: si }); }
    }
  }
}
// ملابس معلقة من قدام (الكم والأكتاف والطول حسب النوع)
function fuHangPaint(g, x, y, id) {
  var k = fuIK(id), c = fuCol(id), d = shade(c, -0.22), l = shade(c, 0.15), len = { coat: 64, jacket: 50, blazer: 50, hoodie: 46, sweater: 46, shirt: 50, pajama: 48 }[k] || 44;
  fLine(g, x + 7, y + 1, x + 7, y + 5, "#9a9ea6"); fR(g, x + 1, y + 5, 13, 1, "#c8ccd4"); fP(g, x, y + 6, "#c8ccd4"); fP(g, x + 14, y + 6, "#c8ccd4");
  if (k == "tie") { fR(g, x + 6, y + 6, 3, 30, c); fR(g, x + 5, y + 30, 5, 8, c); fP(g, x + 6, y + 8, l); return; }
  if (k == "scarf") { fR(g, x + 3, y + 6, 4, 48, c); fR(g, x + 8, y + 6, 4, 42, shade(c, -0.08)); for (var s = y + 10; s < y + 50; s += 6) fR(g, x + 3, s, 9, 1, d); return; }
  fR(g, x, y + 6, 15, 5, c); fR(g, x + 1, y + 11, 13, len - 11, c); fR(g, x, y + 6, 15, 1, l);
  fR(g, x + 13, y + 11, 1, len - 11, d); fR(g, x + 1, y + len - 1, 13, 1, d); fR(g, x + 1, y + 11, 1, len - 14, l);
  if (k == "shirt" || k == "pajama") { fR(g, x + 6, y + 6, 3, 3, shade(c, 0.25)); for (var b = y + 12; b < y + len - 3; b += 5) fP(g, x + 7, b, d); }
  if (k == "pajama") for (var p = y + 12; p < y + len; p += 4) fR(g, x + 1, p, 13, 1, fuCol2(id));
  if (k == "jacket" || k == "coat" || k == "hoodie") fR(g, x + 7, y + 8, 1, len - 9, shade(c, -0.35));
  if (k == "blazer") { fR(g, x + 5, y + 7, 5, 12, "#f4f2ea"); fR(g, x + 7, y + 9, 1, 9, "#24305a"); }
  if (k == "hoodie") fR(g, x + 3, y + 6, 9, 4, d);
  if (k == "coat") for (var cb = y + 14; cb < y + len - 6; cb += 8) { fP(g, x + 5, cb, "#d8b860"); fP(g, x + 9, cb, "#d8b860"); }
}
// ---- الخلفيات ----
function fuBgDrawer(g, S, C, rng) {
  var W = S.W; fR(g, 0, 0, W, S.H, "#2a221c");
  for (var y = 4; y < 126; y++) {
    var t = (y - 4) / 122, xl = Math.round(24 - 16 * t), xr = Math.round(232 + 16 * t);
    fR(g, xl - 7, y, 7, 1, shade("#d8ccb0", -0.18 - 0.1 * (1 - t))); fR(g, xr, y, 7, 1, shade("#d8ccb0", -0.12 - 0.1 * (1 - t)));
    if (y < 12) fR(g, xl, y, xr - xl, 1, "#c4b494"); else fR(g, xl, y, xr - xl, 1, (y % 9 == 0) ? "#e4d6ba" : "#ecdfc4");
  }
  for (var i = 0; i < 40; i++) fR(g, 20 + rng() * 216, 14 + rng() * 108, 3 + rng() * 10, 1, "#ddd0b2");
  fR(g, 0, 126, W, 26, "#f6f2ea"); fR(g, 0, 126, W, 2, "#ffffff"); fR(g, 0, 150, W, 2, "#c8c0b0"); fR(g, 4, 130, W - 8, 1, "#e4ded2");
  fR(g, W / 2 - 16, 136, 32, 5, "#c8a050"); fR(g, W / 2 - 16, 136, 32, 1, "#f0d890"); fR(g, W / 2 - 16, 140, 32, 1, "#8a6a2a");
  if (S.div) { for (var y2 = 8; y2 < 126; y2++) fR(g, 127, y2, 4, 1, y2 < 12 ? "#b8a888" : "#d0c2a4"); fR(g, 127, 8, 1, 118, "#f0e6d0"); fuLabel(g, "ستيفن", 76, 147); fuLabel(g, "أمير", 182, 147); }
}
function fuLabel(g, t, x, y, col) { g.font = "bold 8px -apple-system,sans-serif"; g.textAlign = "center"; g.fillStyle = col || "#7a6a50"; g.fillText(t, x, y); }
function fuBgDrTop(g, S, C, rng) {
  fR(g, 0, 0, S.W, S.H, "#d8c8a8"); // الجدار
  for (var y = 14; y < 116; y++) { var sh = Math.round((116 - y) * 0.12); fR(g, 6 + sh, y, S.W - 12 - sh, 1, y < 16 ? "#ffffff" : (y % 11 == 0 ? "#ece8de" : "#f6f3ec")); }
  fR(g, 6, 116, S.W - 12, 10, "#e6e0d4"); fR(g, 6, 116, S.W - 12, 1, "#ffffff"); fR(g, 6, 125, S.W - 12, 1, "#b8b0a0");
  // المصباح الليلي (ثابت)
  var on = fuLit("night"); if (on) { var gr = g.createRadialGradient(36, 40, 2, 36, 40, 40); gr.addColorStop(0, "rgba(255,210,140,0.55)"); gr.addColorStop(1, "rgba(255,210,140,0)"); g.fillStyle = gr; g.fillRect(0, 0, 90, 90); }
  fEl(g, 36, 70, 14, 5, "#e8e2d6"); fR(g, 34, 46, 4, 24, "#d8d2c4"); fEl(g, 36, 38, 15, 10, on ? "#fff2c8" : "#f4eee2"); fR(g, 21, 38, 30, 6, on ? "#ffe8a8" : "#e8e2d4"); fEl(g, 36, 44, 15, 3, on ? "#f0d090" : "#d8d0c0");
  FU_HITS.length = 0; fuHit(20, 26, 34, 50, { act: "night" });
}
function fuBgDesk(g, S, C, rng) {
  fWood(g, 0, 0, S.W, S.H, "#8a5a36", rng); fR(g, 0, 0, S.W, 4, "#6a4226"); fR(g, 0, S.H - 4, S.W, 4, "#5a3820"); fR(g, 0, 4, S.W, 1, "#a8784a");
  // ستيفن: الشاشة والكيبورد والفأرة والمصباح الأبيض
  fR(g, 30, 8, 92, 52, "#1e1e24"); fR(g, 33, 11, 86, 44, FUS.pc ? "#3a7ac8" : "#26282e"); if (FUS.pc) { fR(g, 33, 49, 86, 6, "#1e2a40"); fR(g, 35, 50, 4, 4, "#8fc8ec"); fR(g, 40, 14, 6, 6, "#f0d050"); fR(g, 40, 23, 6, 6, "#f4f2ea"); }
  fR(g, 70, 60, 12, 6, "#3a3a42"); fR(g, 62, 65, 28, 3, "#3a3a42");
  fR(g, 40, 72, 64, 12, "#f4f2ea"); for (var ky = 74; ky < 83; ky += 3) for (var kx = 42; kx < 102; kx += 4) fR(g, kx, ky, 3, 2, "#d8d8d0");
  fEl(g, 116, 77, 4, 6, "#f4f2ea"); fR(g, 116, 72, 1, 4, "#c8c8c0");
  if (fuLit("lampS")) { var lg = g.createRadialGradient(14, 30, 2, 14, 30, 34); lg.addColorStop(0, "rgba(255,226,140,0.85)"); lg.addColorStop(1, "rgba(255,226,140,0)"); g.fillStyle = lg; g.fillRect(0, 0, 50, 70); }
  fEl(g, 14, 20, 10, 8, fuLit("lampS") ? "#fff6d0" : "#f4f2ea"); fEl(g, 14, 21, 9, 6, fuLit("lampS") ? "#ffeaa0" : "#d0cec6"); fEl(g, 14, 26, 6, 2.5, fuLit("lampS") ? "#ffe680" : "#8a8a86"); if (fuLit("lampS")) fEl(g, 14, 26, 3, 1.2, "#fffbe0");
  fR(g, 12, 28, 4, 28, "#e8e8e0"); fEl(g, 14, 58, 8, 4, "#e0e0d8");
  fR(g, 149, 6, 2, S.H - 12, "rgba(0,0,0,0.12)");
  // أمير: اللابتوب الرمادي والمصباح الأسود
  fR(g, 186, 10, 72, 46, "#6a6c74"); fR(g, 189, 13, 66, 40, FUS.lap ? "#2a6ab8" : "#1e2026"); if (FUS.lap) { fR(g, 189, 47, 66, 6, "#1a2438"); fR(g, 191, 48, 4, 4, "#8fc8ec"); }
  fR(g, 182, 56, 80, 16, "#8a8c94"); fR(g, 182, 56, 80, 1, "#a8aab2"); for (var lk = 58; lk < 68; lk += 3) for (var lx = 186; lx < 258; lx += 4) fR(g, lx, lk, 3, 2, "#5a5c64"); fR(g, 210, 68, 22, 3, "#6a6c74");
  if (fuLit("lampA")) { var la = g.createRadialGradient(284, 30, 2, 284, 30, 34); la.addColorStop(0, "rgba(255,226,140,0.85)"); la.addColorStop(1, "rgba(255,226,140,0)"); g.fillStyle = la; g.fillRect(250, 0, 50, 70); }
  fEl(g, 284, 20, 10, 8, "#26262c"); fEl(g, 284, 26, 6, 2.5, fuLit("lampA") ? "#ffe680" : "#4a4a4e"); fR(g, 282, 26, 4, 30, "#1e1e22"); fEl(g, 284, 58, 8, 4, "#2a2a30");
  FU_HITS.length = 0; fuHit(30, 8, 92, 52, { act: "screenS" }); fuHit(186, 10, 72, 46, { act: "screenA" }); fuHit(2, 10, 26, 50, { act: "lampS" }); fuHit(272, 10, 26, 50, { act: "lampA" });
}
function fuBgTrash(g, S, C, rng) {
  fWood(g, 0, 0, S.W, S.H, "#b8925a", rng);
  fEl(g, 102, 80, 84, 66, "rgba(0,0,0,0.25)"); fEl(g, 100, 76, 82, 64, "#8a8e96"); fEl(g, 100, 76, 79, 61, "#b8bcc4"); fEl(g, 100, 76, 74, 57, "#6a6e76");
  fEl(g, 100, 78, 70, 53, "#2e3036"); for (var a = 0; a < 6.28; a += 0.21) fP(g, 100 + Math.cos(a) * 76, 76 + Math.sin(a) * 59, "#e0e4ea");
}
function fuBgBooks(g, S, C, rng) {
  fWood(g, 0, 0, S.W, S.H, "#5a3a24", rng, 1); fR(g, 0, 0, 6, S.H, "#7a5232"); fR(g, S.W - 6, 0, 6, S.H, "#6a4428");
  [56, 112, 168].forEach(function (y) { fR(g, 0, y, S.W, 8, "#9a6a40"); fR(g, 0, y, S.W, 1, "#c08a58"); fR(g, 0, y + 7, S.W, 1, "#4a2e1a"); });
  fR(g, 0, 0, S.W, 4, "#9a6a40");
}
function fuBgShelfA(g, S, C, rng) {
  fR(g, 0, 0, S.W, S.H, "#d8c8a8"); for (var i = 0; i < 30; i++) fP(g, rng() * S.W, rng() * S.H, "#cfbf9e");
  fWood(g, 2, 62, S.W - 4, 9, "#9a6a40", rng); fR(g, 2, 62, S.W - 4, 1, "#c08a58"); fR(g, 2, 70, S.W - 4, 1, "#4a2e1a");
  fR(g, 160, 32, 52, 30, "#26262c"); fR(g, 163, 35, 46, 22, "#120808"); fR(g, 160, 60, 52, 2, "#3a3a42");
  var t = Math.floor(clockMin) % 1440, s = String(100 + Math.floor(t / 60)).slice(1) + ":" + String(100 + t % 60).slice(1);
  g.font = "bold 16px monospace"; g.textAlign = "center"; g.fillStyle = FUS.alarmA ? "#ff4a3a" : "#a83a30"; g.fillText(s, 186, 52);
  g.font = "6px -apple-system,sans-serif"; g.fillStyle = "#d8d8d0"; g.fillText(FUS.alarmA ? "⏰ 06:45" : "منبه مطفأ", 186, 30);
  FU_HITS.length = 0; fuHit(160, 26, 52, 36, { act: "alarmA" });
}
function fuBgHang(g, S, C, rng) {
  fWood(g, 0, 0, S.W, S.H, "#8a5a36", rng, 1); for (var x = 0; x < S.W; x += 25) fR(g, x, 0, 1, S.H, "#6a4226");
  fR(g, 14, 18, S.W - 28, 4, "#b8bcc4"); fR(g, 14, 18, S.W - 28, 1, "#e8ecf0"); fR(g, 14, 21, S.W - 28, 1, "#6a6e76");
  for (var h = 0; h < 4; h++) { var hx = 16 + (h + 0.5) * 168 / 4; fR(g, hx - 1, 20, 3, 10, "#9a9ea6"); fP(g, hx - 2, 29, "#9a9ea6"); fP(g, hx - 3, 28, "#9a9ea6"); }
}
function fuBgSill(g, S, C, rng) {
  FU_HITS.length = 0; fuHit(0, 0, S.W, 42, { act: "curtain" }); fuHit(14, 56, 156, 50, { act: "water" });
  fR(g, 0, 0, S.W, 46, "#a8d8f4"); fR(g, 0, 30, S.W, 16, "#c8e8f8"); fR(g, 0, 0, 10, 46, "#f4f2ea"); fR(g, S.W - 10, 0, 10, 46, "#f4f2ea"); fR(g, S.W / 2 - 3, 0, 6, 46, "#f4f2ea");
  if (FUS.curtain) { fR(g, 10, 0, 40, 46, "#f8f6f0"); fR(g, 46, 0, 4, 46, "#8fc8ec"); for (var cx = 14; cx < 46; cx += 6) fR(g, cx, 0, 1, 46, "#e4e0d6"); }
  fR(g, 0, 44, S.W, 66, "#f4f2ea"); fR(g, 0, 44, S.W, 2, "#ffffff"); fR(g, 0, 108, S.W, 10, "#dcd8cc"); fR(g, 0, 108, S.W, 1, "#c8c4b8");
  var wilt = dayN - FUS.water >= 3, P = [["daisy", 32], ["mint", 72], ["cactus", 112], ["violet", 150]];
  P.forEach(function (q) {
    var x = q[1], y = 86; fR(g, x - 11, y, 22, 18, "#c8643a"); fR(g, x - 13, y - 3, 26, 4, "#d8744a"); fR(g, x - 11, y + 16, 22, 2, "#8a3e20"); fR(g, x - 9, y + 2, 3, 13, "#d8845a");
    var gr = wilt ? "#8a8a4a" : "#3a8a3a", gl = wilt ? "#a8a060" : "#5ab85a";
    if (q[0] == "cactus") { fR(g, x - 4, y - 26, 8, 24, gr); fR(g, x - 3, y - 26, 2, 24, gl); fR(g, x + 4, y - 16, 5, 4, gr); fR(g, x + 7, y - 22, 3, 7, gr); for (var sp = y - 24; sp < y - 4; sp += 4) fP(g, x - 5, sp, "#f4f2ea"); }
    else {
      for (var i = 0; i < 9; i++) { var a = -2.6 + i * 0.27, L2 = 14 + (i % 3) * 4; fLine(g, x, y - 2, x + Math.cos(a) * L2 * 0.8, y - 2 + Math.sin(a) * L2 * (wilt ? 0.5 : 1), gr); fEl(g, x + Math.cos(a) * L2 * 0.8, y - 2 + Math.sin(a) * L2 * (wilt ? 0.5 : 1), 2.5, 2, gl); }
      if (q[0] == "daisy") [[-6, -18], [5, -20], [0, -12]].forEach(function (f) { fEl(g, x + f[0], y + f[1] + (wilt ? 8 : 0), 4, 4, "#ffffff"); fEl(g, x + f[0], y + f[1] + (wilt ? 8 : 0), 1.5, 1.5, "#f0c83a"); });
      if (q[0] == "violet") [[-5, -16], [6, -14]].forEach(function (f) { fEl(g, x + f[0], y + f[1] + (wilt ? 8 : 0), 4, 3.5, "#8a4ac8"); fP(g, x + f[0], y + f[1] + (wilt ? 8 : 0), "#f0d050"); });
    }
  });
}
function fuBgWard(g, S, C, rng) {
  var wc = "#dcc6a0"; fWood(g, 0, 0, S.W, S.H, wc, rng, 1); fR(g, 0, 0, S.W, 4, shade(wc, 0.2)); fR(g, 0, S.H - 4, S.W, 4, shade(wc, -0.3));
  fR(g, 4, 4, S.W - 8, S.H - 8, "#5e4632"); for (var i = 0; i < 60; i++) fR(g, 6 + rng() * (S.W - 12), 6 + rng() * (S.H - 12), 1, 3 + rng() * 8, "#56402e");
  fR(g, S.W / 2 - 3, 4, 6, S.H - 8, shade(wc, -0.08)); fR(g, S.W / 2 - 3, 4, 1, S.H - 8, shade(wc, 0.15));
  fR(g, 4, 38, S.W - 8, 4, shade(wc, -0.04)); fR(g, 4, 38, S.W - 8, 1, shade(wc, 0.18)); // الرف العلوي
  fR(g, 4, 190, S.W - 8, 4, shade(wc, -0.04)); fR(g, 4, 190, S.W - 8, 1, shade(wc, 0.18)); // أرضية الأحذية
  [[10, 150], [134, 150]].forEach(function (q) { fR(g, q[0] - 4, q[1] - 6, 120, 3, shade(wc, -0.04)); fR(g, q[0] - 4, q[1] - 6, 120, 1, shade(wc, 0.18)); });
  fuLabel(g, "ستيفن", 66, 236, "#f4e8d0"); fuLabel(g, "أمير", 190, 236, "#f4e8d0");
}
function fuBgBed(g, S, C, rng) {
  var E = C.id == "bedA", N = C.id == "ndBed", fr = E ? "#4a4c54" : (N ? "#f2eee8" : "#a8784a"), sheet = E ? "#4a4c56" : (N ? "#f6cad8" : "#a8d4f0");
  fWood(g, 0, 0, S.W, S.H, "#c8a070", rng); for (var y = 0; y < S.H; y += 8) fR(g, 0, y, S.W, 1, "#b08a5a");
  fR(g, 12, 6, 216, 132, "rgba(0,0,0,0.2)"); fR(g, 14, 8, 212, 126, fr); fR(g, 14, 8, 212, 2, shade(fr, 0.2));
  fR(g, 20, 14, 200, 114, sheet); fR(g, 20, 14, 200, 2, shade(sheet, 0.15)); for (var i = 0; i < 30; i++) fR(g, 22 + rng() * 194, 16 + rng() * 108, 6, 1, shade(sheet, -0.05));
  if (N) for (var fl = 0; fl < 46; fl++) { var fx = 24 + rng() * 190, fy = 18 + rng() * 104; fEl(g, fx, fy, 2, 2, "#fbe8ef"); fP(g, fx, fy, "#e86a9a"); }
  if (E) { fR(g, 218, 4, 10, 134, fr); fR(g, 12, 10, 6, 126, fr); for (var b = 14; b < 134; b += 12) fR(g, 220, b, 6, 2, shade(fr, 0.2)); } else { fR(g, 12, 4, 10, 134, shade(fr, -0.1)); fR(g, 12, 4, 10, 2, shade(fr, 0.25)); fR(g, 220, 10, 8, 126, shade(fr, -0.1)); }
  // تحت السرير
  fR(g, 0, 142, S.W, 72, "#3a2c20");
  if (C.id == "bedS") { fR(g, 18, 146, 204, 62, "rgba(220,235,245,0.35)"); fR(g, 18, 146, 204, 2, "rgba(255,255,255,0.7)"); fR(g, 18, 206, 204, 2, "rgba(160,180,190,0.6)"); fR(g, 18, 146, 2, 62, "rgba(255,255,255,0.5)"); fR(g, 220, 146, 2, 62, "rgba(160,180,190,0.6)"); fuLabel(g, "الصندوق الشفاف تحت السرير", 120, 212, "#c8d8e0"); }
  else fuLabel(g, "تحت السرير", 120, 212, "#a89878");
}
// الشنطة من قدام: سحاب تنقره يفتح ويسكّر
function fuBagStyle(C) { var D = FUICT[PKDEF[C.item].item] || {}; return D.bp ? "bp" : (D.sc ? "sc" : "bag"); }
function fuBgBag(g, S, C, rng) {
  var id = C.item, c = fuCol(id), d = shade(c, -0.22), l = shade(c, 0.14), st = fuBagStyle(C), op = FU_UI && FU_UI.zipA != null ? FU_UI.zipA : (fuSt(id).open ? 1 : 0);
  fR(g, 0, 0, S.W, S.H, "#2c2620");
  if (st == "bp") { fR(g, 92, 8, 8, 34, d); fR(g, 140, 8, 8, 34, d); fR(g, 92, 8, 56, 6, d); }
  else if (st == "sc") { fR(g, 96, 10, 48, 8, "#1e1e22"); fR(g, 96, 10, 6, 26, "#1e1e22"); fR(g, 138, 10, 6, 26, "#1e1e22"); }
  else { fLine(g, 40, 40, 70, 6, d); fLine(g, 41, 40, 71, 6, d); fLine(g, 70, 6, 170, 6, d); fLine(g, 70, 7, 170, 7, d); fLine(g, 170, 6, 200, 40, d); fLine(g, 171, 6, 201, 40, d); }
  fR(g, 28, 38, 184, 152, c); fR(g, 30, 36, 180, 2, c); fR(g, 28, 38, 184, 3, l); fR(g, 28, 186, 184, 4, d); fR(g, 208, 40, 4, 148, d); fR(g, 28, 40, 3, 146, l);
  for (var i = 0; i < 70; i++) fP(g, 32 + rng() * 176, 44 + rng() * 140, shade(c, (rng() - 0.5) * 0.12));
  for (var sx = 34; sx < 206; sx += 4) { fP(g, sx, 120, shade(c, -0.3)); fP(g, sx, 184, shade(c, -0.3)); }
  if (st == "bp") { fR(g, 60, 124, 120, 56, shade(c, -0.06)); fR(g, 60, 124, 120, 2, l); for (var px = 64; px < 178; px += 4) fP(g, px, 128, "#c8c8c0"); }
  if (st == "sc") { fR(g, 70, 38, 6, 152, "#8a6a4a"); fR(g, 164, 38, 6, 152, "#8a6a4a"); }
  if (st == "bag") { fR(g, 108, 140, 24, 18, "#d8b860"); fR(g, 112, 144, 16, 10, "#b89840"); }
  // الفتحة (تكبر مع فتح السحاب)
  var ry = 30 * op;
  if (op > 0.02) { fEl(g, 120, 74, 80, Math.max(1, ry), shade(c, -0.55)); fEl(g, 120, 70 + ry * 0.25, 74, Math.max(1, ry * 0.7), "#2a201a"); }
  FU_UI && (FU_UI.bagOp = op);
}
function fuFgBag(g, S, C, rng) {
  var op = FU_UI && FU_UI.bagOp != null ? FU_UI.bagOp : 0, c = fuCol(C.item), ry = 30 * op;
  // أسنان السحاب: على حافة الفتحة لو مفتوح، وخط مستقيم لو مسكّر
  for (var x = 42; x <= 198; x += 2) {
    var t = (x - 120) / 80, e = Math.sqrt(Math.max(0, 1 - t * t)), yt = 74 - ry * e, yb = 74 + ry * e;
    fP(g, x, Math.round(yt), x % 4 ? "#d8d8d0" : "#7a7a80"); fP(g, x, Math.round(yb), x % 4 ? "#7a7a80" : "#d8d8d0");
    if (op < 0.05) fR(g, x, 73, 2, 3, x % 4 ? "#c8c8c0" : "#5a5a62");
  }
  // مقبض السحاب: يمين لو مسكّر، ويسار لو مفتوح
  var zx = Math.round(198 - 156 * op);
  fR(g, zx - 4, 70, 9, 8, "#d8d8d0"); fR(g, zx - 3, 77, 7, 14, "#b8bcc4"); fR(g, zx - 1, 80, 3, 8, "#5a5a62"); fR(g, zx - 4, 70, 9, 1, "#ffffff");
  fuHit(zx - 14, 62, 28, 34, { act: "zip" });
  if (op < 0.05) fuLabel(g, "انقر السحاب عشان تفتح الشنطة", 120, 112, shade(c, 0.5));
}
function fuBgBox(g, S, C, rng) {
  var id = C.item, c = fuCol(id), k = fuIK(id), wall = k == "organizer" ? "#a8784a" : (k == "shoebox" ? "#c89a5a" : c);
  fWood(g, 0, 0, S.W, S.H, "#8a5a36", rng);
  fR(g, 30, 4, 160, 22, shade(wall, 0.15)); fR(g, 30, 4, 160, 2, shade(wall, 0.3)); // الغطاء مفتوح ورا
  fR(g, 26, 24, 168, 108, shade(wall, -0.2)); fR(g, 32, 30, 156, 96, k == "pencilbox" ? "#efe8d8" : shade(wall, 0.25)); fR(g, 32, 30, 156, 6, shade(wall, -0.05));
  fR(g, 26, 128, 168, 6, shade(wall, -0.35)); for (var i = 0; i < 25; i++) fP(g, 34 + rng() * 150, 40 + rng() * 84, shade(wall, 0.18));
}
// ---------- بناء نافذة الحاوية (صورة باللمس) ----------
function fuCtOf(o, sub) { return sub ? FUC[sub] : (o.item ? fuItemCt(o.item) : FUC[o.ct]); }
function fuOpenItem(id) { var C = fuItemCt(id); if (!C) return; FU_UI = { o: { item: id, n: fuItName(id), kind: "item" }, sub: null }; paused = true; buildMenu("fu"); ov.className = "show"; fuSnd(C.scene == "bag" ? "cloth" : "paper"); }
function fuWideCard(on) { var cd = document.getElementById("card"); if (cd) cd.style.maxWidth = on ? "660px" : ""; }
function fuTakeId(ct, si, id) {
  var C = FUC[ct], sec = C.s[si], i = sec.slots.indexOf(id); if (i < 0) return false;
  var sh = fuStackHand(id);
  if (sh) { sec.slots.splice(i, 1); delete FUPOS[id]; fuAfter(ct); fuStackAdd(sh, id); return true; }
  if (fuHVol(id) > HANDMAX) { log(fuItName(id) + " كبير مرة، ستيفن ما يقدر يشيله."); return false; }
  var h = plFreeHand(); if (!h) { log("يدين ستيفن ممتلئة."); return false; }
  if (ct == "hang") sec.slots[i] = null; else sec.slots.splice(i, 1);
  delete FUPOS[id]; PS.hands[h] = { key: PKDEF[id].item, id: id };
  fuAfter(ct); log("ستيفن أخذ " + fuItName(id) + " بيده " + (h == "R" ? "اليمنى" : "اليسرى") + "."); fuSnd(FUWEAR[fuK(id)] ? "cloth" : "paper");
  return true;
}
// يحط اللي باليد بمكان معيّن من الصورة
function fuPutAt(ct, si, hh, x, y) {
  var C = FUC[ct], sec = C.s[si], it = PS.hands[hh], q = fuSecR(C, si); if (!it) return false;
  if (C.item && (C.item == it.id)) { log("ما تقدر تحط الشنطة داخل نفسها!"); return false; }
  if (!fuAccept(sec, it.id)) { log(plItemName(it) + " ما يناسب " + sec.n + "."); return false; }
  if (fuUsed(C) + fuVol(it.id) > fuCap(C) + 0.001) { log("ما في مساحة: " + C.n + " (" + fuUsed(C) + "/" + fuCap(C) + ") و" + plItemName(it) + " ياخذ " + fuVol(it.id) + "."); return false; }
  var id = it.id;
  if (q.lay == "fill") { if (sec.slots.filter(function (z) { return z; }).length) { log(sec.n + " فيه شيء أصلًا."); return false; } sec.slots = [id]; }
  else if (q.lay == "hook") {
    var best = -1, bd = 1e9; for (var h = 0; h < q.n; h++) { if (sec.slots[h]) continue; var hx = q.r[0] + (h + 0.5) * q.r[2] / q.n; if (Math.abs(hx - x) < bd) { bd = Math.abs(hx - x); best = h; } }
    if (best < 0) { log("العلّاقة مليانة."); return false; } while (sec.slots.length < q.n) sec.slots.push(null); sec.slots[best] = id;
  } else if (q.lay == "books" || q.lay == "hang" || q.lay == "row") {
    var L = sec.slots.filter(function (z) { return z; }), n = 0, cx = q.r[0];
    L.forEach(function (z) { var w = q.lay == "books" ? 8 : (q.lay == "hang" ? Math.min(15, (q.r[2] - 16) / Math.max(1, L.length + 1)) : 30); if (cx + w / 2 < x) n++; cx += w; });
    L.splice(n, 0, id); sec.slots = L;
  } else if (q.lay == "fold") sec.slots.push(id);
  else { sec.slots.push(id); FUPOS[id] = [Math.max(q.r[0] + 6, Math.min(q.r[0] + q.r[2] - 6, Math.round(x))), Math.max(q.r[1] + 6, Math.min(q.r[1] + q.r[3] - 4, Math.round(y)))]; }
  PS.hands[hh] = null; fuAfter(ct);
  log("ستيفن حط " + fuItName(id) + (ct == "trash" ? " بسلة المهملات." : " في " + C.n + "."));
  fuSnd(ct == "trash" ? "paper" : (FUWEAR[fuK(id)] ? "cloth" : "paper"));
  return true;
}
// رزمة غير مدبّسة: لما تنحط، كل ورقة ترجع لحالها بنفس المكان
function fuStkSpread(ct, top, stk) {
  if (!stk.length || fuIK(top) == "socks") return; var C = FUC[ct]; // زوج الجوارب يبقى زوج
  C.s.forEach(function (s2) { var i = s2.slots.indexOf(top); if (i < 0) return; s2.slots.splice.apply(s2.slots, [i + 1, 0].concat(stk)); });
  stk.forEach(function (z) { if (FUPOS[top]) FUPOS[z] = FUPOS[top].slice(); }); FUST[top].stk = []; fuAfter(ct);
}
var _fuPutAtF = fuPutAt;
fuPutAt = function (ct, si, hh, x, y) {
  var it = PS.hands[hh], top = it && it.id, stk = top && !(FUST[top] || {}).stp ? fuStk(top).slice() : [];
  var r = _fuPutAtF(ct, si, hh, x, y); if (r) fuStkSpread(ct, top, stk); return r;
};
// كومة من نفس الغرض: نافذة صغيرة تحت تسأل كم تاخذ (+ و −)
function fuQty(h) {
  var old = document.getElementById("fuqty"); if (old) old.remove();
  var ids = h.ids.slice(), room = Math.min(ids.length, fuHandRoom(ids[0]));
  if (room <= 0) { log(fuHVol(ids[0]) > HANDMAX ? "كبير مرة، ما ينشال." : "يدين ستيفن ما فيها مكان (كل يد " + HANDCAP + ")."); return; }
  var n = 1, box = document.createElement("div"); box.id = "fuqty"; box.className = "fuqty";
  var im = fuIco(ids[0]);
  box.innerHTML = (im ? '<img src="' + im.toDataURL() + '">' : "") + '<div class="fuqt"><b>' + fuItName(ids[0]) + '</b><span>كم تاخذ؟ (موجود ' + ids.length + ' · يدك تشيل ' + room + ')</span></div>' +
    '<button data-q="-">−</button><b class="fuqn">1</b><button data-q="+">+</button><button data-q="max">الكل</button><button data-q="ok" class="ok">خذ</button><button data-q="x" class="x">✕</button>';
  document.body.appendChild(box);
  var nb = box.querySelector(".fuqn");
  box.onclick = function (ev) {
    var q = ev.target.getAttribute && ev.target.getAttribute("data-q"); if (!q) return;
    if (q == "-") n = Math.max(1, n - 1); else if (q == "+") n = Math.min(room, n + 1); else if (q == "max") n = room;
    else if (q == "x") { box.remove(); return; }
    else if (q == "ok") {
      box.remove(); var got = 0;
      for (var i = ids.length - 1; i >= 0 && got < n; i--) { if (fuHas(h.ct, ids[i]) && fuTakeId(h.ct, h.si, ids[i])) got++; else break; }
      buildMenu("fu"); return;
    }
    fuSnd("key"); nb.textContent = n;
  };
}
// يختار أي يد (لو بالثنتين أغراض تناسب المكان)
function fuChoose(hands, cb, title) {
  var old = document.getElementById("fuch"); if (old) old.remove();
  var d = document.createElement("div"); d.id = "fuch"; d.className = "fuch";
  d.innerHTML = '<div class="fuct">' + (title || "وش تحط هنا؟") + "</div>";
  var row = document.createElement("div"); row.className = "fuchr";
  hands.forEach(function (h) {
    var it = PS.hands[h], im = fuIco(it.id), b = document.createElement("button");
    b.innerHTML = (im ? '<img src="' + im.toDataURL() + '">' : "") + "<span>" + (h == "R" ? "اليد اليمنى" : "اليد اليسرى") + "</span><b>" + plItemName(it) + "</b>";
    b.onclick = function () { d.remove(); cb(h); }; row.appendChild(b);
  });
  d.appendChild(row);
  var c = document.createElement("button"); c.className = "it cancel"; c.textContent = "إلغاء"; c.onclick = function () { d.remove(); }; d.appendChild(c);
  (document.getElementById("fuside") || items).prepend(d);
}
function fuSceneTap(C, x, y) {
  for (var i = FU_HITS.length - 1; i >= 0; i--) {
    var h = FU_HITS[i]; if (x < h.x || y < h.y || x > h.x + h.w || y > h.y + h.h) continue;
    if (h.act) { fuSceneAct(C, h.act); return; }
    if (h.id) {
      var wm = FU_UI.wmode && fuSlotOfKind(fuIK(h.id)) && C.id != "trash";
      if (wm) { fuWearFrom(C.id, h.si, h.id); buildMenu("fu"); return; }
      if ((h.ids && h.ids.length > 1) || fuRetHands(h.id, h.ct, h.si).length) { fuQty(h); return; }
      fuTakeId(h.ct, h.si, h.id); buildMenu("fu"); return;
    }
  }
  // مكان فاضي: أي قسم؟
  var S = fuScene(C);
  for (var si = 0; si < S.secs.length; si++) {
    var r = S.secs[si].r; if (x < r[0] || y < r[1] || x > r[0] + r[2] || y > r[1] + r[3]) continue;
    if (C.scene == "bag" && !fuSt(C.item).open) { log("السحاب مسكّر. افتحه أول."); return; }
    var sec = C.s[si], hs2 = ["R", "L"].filter(function (hh) { return PS.hands[hh] && fuAccept(sec, PS.hands[hh].id) && PS.hands[hh].id != C.item; });
    if (!hs2.length) { log(PS.hands.R || PS.hands.L ? "اللي بيد ستيفن ما يناسب " + sec.n + "." : "يدين ستيفن فاضية. اضغط غرض عشان تاخذه."); return; }
    var go = function (hh) { fuPutAt(C.id, si, hh, x, y); buildMenu("fu"); };
    if (hs2.length == 1) go(hs2[0]); else fuChoose(hs2, go);
    return;
  }
}
function fuSceneAct(C, a) {
  if (a == "zip") { fuZip(C); return; }
  if (a == "screenS") { if (!fuPower()) { log("الكهرباء مقطوعة… الحاسوب ما يشتغل."); return; } if (!FUS.pc) { FUS.pc = 1; fuSnd("click"); fuClearCache("desk"); log("ستيفن شغّل حاسوبه."); } FU_SCREEN = "S"; buildMenu("screen"); return; }
  if (a == "curtain") { FUS.curtain = 1 - FUS.curtain; fuSnd("cloth"); fuClearCache("win"); }
  if (a == "water") { fuWater(); }
  if (a == "screenA") { if (!FUS.lap) { FUS.lap = 1; fuSnd("click"); log("لابتوب أمير القديم اشتغل بصوت مروحة عالي."); } FU_SCREEN = "A"; buildMenu("screen"); return; }
  if (a == "lampS") { FUS.lampS = 1 - FUS.lampS; fuSnd("click"); }
  if (a == "lampA") { FUS.lampA = 1 - FUS.lampA; fuSnd("click"); }
  if (a == "night") { FUS.night = 1 - FUS.night; fuSnd("click"); fuClearCache("dresser"); }
  if (a == "alarmA") { FUS.alarmA = 1 - FUS.alarmA; fuSnd("click"); fuClearCache("shelfA"); }
  buildMenu("fu");
}
// السحاب: حركة فتح/تسكير
function fuZip(C) {
  var st = fuSt(C.item), to = st.open ? 0 : 1, t0 = performance.now(); fuSnd("cloth");
  if (to) st.open = 1;
  function step() {
    var t = Math.min(1, (performance.now() - t0) / 380); FU_UI.zipA = to ? t : 1 - t;
    fuRedrawScene(C);
    if (t < 1) requestAnimationFrame(step); else { FU_UI.zipA = null; if (!to) st.open = 0; log(to ? "ستيفن فتح سحاب " + C.n + "." : "ستيفن سكّر سحاب " + C.n + "."); buildMenu("fu"); }
  }
  requestAnimationFrame(step);
}
function fuRedrawScene(C) { var el = document.getElementById("fucv"); if (!el) return; var cv = fuRenderScene(C); el.width = cv.width; el.height = cv.height; var g = el.getContext("2d"); g.imageSmoothingEnabled = false; g.drawImage(cv, 0, 0); }
// يلبس من الخزانة/الدرج بنقرة: اللي كان لابسه بنفس المكان يرجع مكانه
function fuWearFrom(ct, si, id) {
  var C = FUC[ct], sec = C.s[si], i = sec.slots.indexOf(id); if (i < 0) return;
  sec.slots.splice(i, 1); delete FUPOS[id];
  var r = fuWear(id);
  if (!r.ok) { sec.slots.splice(i, 0, id); if (r.why) log(r.why); return; }
  (r.outs || []).forEach(function (q) { sec.slots.splice(i, 0, q); });
  fuAfter(ct); plAdvance(1); fuSnd("cloth");
  log(r.pair ? "ستيفن لبس الجورب الثاني. صار لابس زوج." : "ستيفن لبس " + fuItName(id) + (r.outs && r.outs.length ? " ورجّع " + r.outs.map(fuItName).join(" و") + " مكانه." : (fuIK(id) == "socks" && !fuStk(id).length ? " (جورب واحد بس!)" : ".")));
}
function fuBuildUI() {
  var o = FU_UI && FU_UI.o; if (!o) { closeMenu(); return; }
  var sub = FU_UI.sub, C = fuCtOf(o, sub); fuWideCard(true);
  items.innerHTML = ""; setTitle(sub ? FUC[sub].n : o.n);
  if (o.kind == "dresser") {
    var tb = document.createElement("div"); tb.className = "futabs";
    [["فوق الجرار", null], ["الدرج 1", "drs1"], ["الدرج 2", "drs2"], ["الدرج 3", "drs3"]].forEach(function (t) {
      var b = document.createElement("button"); b.textContent = t[0]; b.className = (sub == t[1] ? "on" : "");
      b.onclick = function () { if (t[1] && t[1] != sub) fuSnd("drawer"); FU_UI.sub = t[1]; FU_UI.wmode = t[1] == "drs2"; buildMenu("fu"); }; tb.appendChild(b);
    });
    items.appendChild(tb);
  }
  var wrap = document.createElement("div"); wrap.className = "fuw2";
  var left = document.createElement("div"); left.className = "fucvw";
  var side = document.createElement("div"); side.className = "fuside"; side.id = "fuside";
  wrap.appendChild(left); wrap.appendChild(side); items.appendChild(wrap);
  if (C) {
    var el = document.createElement("canvas"); el.id = "fucv"; el.className = "fucv"; left.appendChild(el); fuRedrawScene(C);
    el.onclick = function (ev) { var rc = el.getBoundingClientRect(); fuSceneTap(C, (ev.clientX - rc.left) / rc.width * el.width, (ev.clientY - rc.top) / rc.height * el.height); };
    // وضع النقر: لبس أو أخذ باليد (للحاويات اللي فيها ملابس)
    if (C.id == "ward" || C.id == "drs2") {
      if (FU_UI.wmode == null) FU_UI.wmode = true;
      var mt = document.createElement("div"); mt.className = "futabs";
      [["👕 البس بالنقر", true], ["✋ خذ بيدك", false]].forEach(function (t) { var b = document.createElement("button"); b.textContent = t[0]; b.className = FU_UI.wmode == t[1] ? "on" : ""; b.onclick = function () { FU_UI.wmode = t[1]; buildMenu("fu"); }; mt.appendChild(b); });
      side.appendChild(mt);
    }
    var u = fuUsed(C), cp = fuCap(C), cd = document.createElement("div"); cd.className = "fucap";
    cd.innerHTML = "المساحة: <b>" + u + " / " + cp + "</b><i><u style=" + String.fromCharCode(39) + "width:" + Math.min(100, u / cp * 100).toFixed(0) + "%" + String.fromCharCode(39) + "></u></i>"; side.appendChild(cd);
  }
  var hd = document.createElement("div"); hd.className = "fuhands";
  ["R", "L"].forEach(function (h) { var it = PS.hands[h], im = it ? fuIco(it.id) || plItemImg(it.id) : null, s = document.createElement("div"); s.innerHTML = (im ? '<img src="' + (im.toDataURL ? im.toDataURL() : plCrop(im).url) + '">' : '<em>✋</em>') + "<span>" + (h == "R" ? "اليمنى" : "اليسرى") + ": " + plItemName(it) + "</span>"; hd.appendChild(s); });
  side.appendChild(hd);
  var nt = document.createElement("div"); nt.className = "funote";
  nt.textContent = C && C.scene == "bag" ? "انقر مقبض السحاب يفتح ويسكّر. لا تركض والشنطة مفتوحة… الأغراض تطيح!" : (FU_UI.wmode && C && (C.id == "ward" || C.id == "drs2") ? "انقر أي لبس وستيفن يلبسه على طول. اللي كان لابسه بنفس المكان يرجع هنا." : "انقر غرض تاخذه بيدك. انقر مكان فاضي تحط فيه اللي بيدك (ولو بيدينك غرضين بيسألك أي واحد).");
  side.appendChild(nt);
  if (o.kind == "bed") {
    var oc = fuOcc(o);
    if (oc.length) { var od = document.createElement("div"); od.className = "funote"; od.textContent = "على السرير: " + oc.map(function (q) { var f = fuFem(q.e); return q.e.name + " (" + (f ? FU_HOWF[q.how] : FU_HOWN[q.how]) + (q.cov ? (f ? "، متغطية" : "، متغطي") : "") + (q.e.asleep ? (f ? "، نايمة" : "، نايم") : "") + ")"; }).join(" · "); side.appendChild(od); }
    var gb = document.createElement("div"); gb.className = "cg"; gb.style.gridTemplateColumns = "repeat(2,1fr)";
    FU_HOW.forEach(function (h) { fuMkBtn(gb, "نام " + FU_HOWN[h], function () { if (player.fuBed && player.fuBed.o === o) { player.fuBed.q.how = h; fuClearCache(o.id); } else fuLieMe(o, h); closeMenu(); }); });
    side.appendChild(gb);
  }
  if (o.kind == "wardrobe") fuMkBtn(side, "ملابس ستيفن (اللي لابسه)", function () { buildMenu("inv"); });
  fuMkBtn(side, "رجوع", function () { closeMenu(); }, "cancel");
}

// ---------- الورق: كتابة بالقلم، رسم بالرصاص، مسح بالمساحة، تجعيد، تمزق ----------
//   الصفحة 150×212 بكسل. طبقتين: الرصاص (ينمسح كامل) والحبر (ينمسح شوي ويمزّق الورقة أسرع)
var FU_PAPER = null, FUPW = 150, FUPH = 212;
var FUPAPERK = { sheet: 1, paper: 1, crumple: 1, notebook: 1, book: 1 };
function fuIsPaper(id) { return !!FUPAPERK[fuIK(id)]; }
function fuPages(id) { var k = fuIK(id); return k == "notebook" ? 12 : (k == "book" ? 5 : 1); }
function fuOpenPaper(h) {
  var it = PS.hands[h]; if (!it || !fuIsPaper(it.id)) return;
  var st = fuSt(it.id);
  if (st.cr == 1) { log("الورقة مجعّدة كورة. افتحها أول."); return; }
  FU_PAPER = { id: it.id, h: h, p: 0, L: null }; paused = true; buildMenu("paper"); ov.className = "show"; fuSnd("paper");
}
function fuTool(h) { var o = PS.hands[h == "R" ? "L" : "R"]; if (!o) return null; var k = fuIK(o.id); return (k == "pen" || k == "pencil" || k == "eraser") ? { k: k, id: o.id } : null; }
// خلفية الصفحة حسب نوع الورق
var FUBOOKTXT = {
  novel: ["كان المطر يطرق النافذة كأنه يعرف السر.", "مشى في الشارع الطويل ولم يلتفت.", "قالت: ليس كل غياب نهاية.", "في تلك الليلة لم ينم أحد في البيت."],
  rel: ["تختلف الأديان في طقوسها وتتشابه في أسئلتها.", "الإنسان يبحث عن المعنى منذ البداية.", "الاحترام يبدأ من فهم الآخر.", "لكل تقليد قصته عن الخلق."],
  logic: ["إذا كانت المقدمات صادقة فالنتيجة صادقة.", "المغالطة حجة تبدو صحيحة وليست كذلك.", "كل إنسان فانٍ، وسقراط إنسان.", "السؤال الجيد نصف الجواب."],
  psy: ["الذاكرة ليست تسجيلًا بل إعادة بناء.", "نرى الأشياء كما نتوقعها أحيانًا.", "العادة تتكون بالتكرار والمكافأة.", "الإنسان كائن اجتماعي بطبعه."],
  code: ["المتغير صندوق له اسم وقيمة.", "الحلقة تكرر الأوامر حتى يتحقق شرط.", "اكتب الكود بحيث يفهمه غيرك.", "الخطأ رسالة، اقرأها جيدًا."],
  food: ["اغسل الخضار جيدًا قبل الطبخ.", "الملح القليل يبرز النكهة.", "الماء أهم ما في اليوم.", "وجبة بسيطة خير من وجبة سريعة."],
  skin: ["البشرة الدهنية تحتاج ترطيبًا خفيفًا.", "واقي الشمس كل صباح حتى في الشتاء.", "لا تفرك وجهك بقوة.", "النوم الكافي يظهر على البشرة."],
  uni: ["التعريف: ليكن f دالة متصلة على الفترة.", "مثال محلول: أوجد المشتقة الأولى.", "تمارين الفصل الثالث صفحة 112.", "ملاحظة: راجع القانون قبل الحل."],
  school: ["الدرس الرابع: الكسور والنسب.", "النبات يصنع غذاءه بالضوء.", "حل التمارين في الدفتر.", "اختبار قصير يوم الخميس."]
};
function fuBookCat(n) {
  if (/رواية|الأمير/.test(n)) return "novel"; if (/أديان|الأديان/.test(n)) return "rel"; if (/منطق/.test(n)) return "logic"; if (/النفس/.test(n)) return "psy";
  if (/برمجة|جافا|البيانات|شبكات/.test(n)) return "code"; if (/طبخ|غذاء|وصفات/.test(n)) return "food"; if (/بشرة|الجلد|الأعشاب|الهدوء/.test(n)) return "skin";
  if (/جامعي/.test(n)) return "uni"; if (/مدرسي/.test(n)) return "school"; return "novel";
}
function fuPaperBg(g, id, p) {
  var k = fuIK(id), n = fuItName(id), rng = mul(hs(id) + p * 31);
  var base = k == "book" ? "#f6efdc" : (k == "notebook" ? "#fbfaf6" : (k == "crumple" || k == "paper" ? "#f2efe4" : "#fbfaf4"));
  fR(g, 0, 0, FUPW, FUPH, base); for (var i = 0; i < 160; i++) fP(g, rng() * FUPW, rng() * FUPH, shade(base, -0.03));
  g.textAlign = "right"; g.direction = "rtl";
  if (k == "notebook") { for (var y = 22; y < FUPH - 6; y += 9) fR(g, 6, y, FUPW - 12, 1, "#b8d0e8"); fR(g, FUPW - 18, 0, 1, FUPH, "#e8a0a0"); g.font = "7px -apple-system,sans-serif"; g.fillStyle = "#8a8ca0"; g.fillText("صفحة " + (p + 1), FUPW - 22, 14); }
  if (k == "paper") { fR(g, 14, 12, 90, 6, "#9a9ca8"); for (var y2 = 28; y2 < FUPH - 14; y2 += 8) fR(g, 14 + (rng() * 8 | 0), y2, FUPW - 30 - (rng() * 40 | 0), 3, "#b8bac4"); }
  if (k == "crumple") {
    if (/كود/.test(n)) { g.font = "6px monospace"; g.textAlign = "left"; g.direction = "ltr"; g.fillStyle = "#4a5a6a"; ["function go(x) {", "  for (i=0;i<x;i++)", "    print(i", "  }", "}", "// error line 3 ؟", "var total = 0", "total += sum(list)"].forEach(function (t, i) { g.fillText(t, 10, 20 + i * 9); }); }
    else { for (var y3 = 20; y3 < 150; y3 += 10) fLine(g, 16 + (rng() * 10 | 0), y3, FUPW - 16 - (rng() * 30 | 0), y3 + (rng() * 2 | 0), "#5a6a9a"); fLine(g, 20, 60, 120, 50, "#5a6a9a"); fLine(g, 20, 50, 120, 62, "#5a6a9a"); }
  }
  if (k == "book") {
    g.fillStyle = "#3a3024";
    if (p == 0) { g.font = "bold 11px -apple-system,sans-serif"; g.textAlign = "center"; fuWrap(g, n.replace("كتاب: ", "").replace("كتاب جامعي: ", "").replace("كتاب مدرسي: ", ""), FUPW / 2, 80, FUPW - 30, 14); fR(g, 40, 110, 70, 1, "#8a7a5a"); }
    else {
      var L = FUBOOKTXT[fuBookCat(n)]; g.font = "7.5px -apple-system,sans-serif";
      var y4 = 22; for (var s = 0; s < 4; s++) { y4 = fuWrap(g, L[(s + p * 2) % L.length], FUPW - 12, y4, FUPW - 24, 11) + 6; }
      g.font = "6px -apple-system,sans-serif"; g.textAlign = "center"; g.fillText(String(p), FUPW / 2, FUPH - 8);
    }
  }
}
function fuWrap(g, t, x, y, w, lh) { var ws = t.split(" "), line = ""; ws.forEach(function (wd) { var tt = line ? line + " " + wd : wd; if (g.measureText(tt).width > w && line) { g.fillText(line, x, y); y += lh; line = wd; } else line = tt; }); if (line) { g.fillText(line, x, y); y += lh; } return y; }
// التجاعيد بعد فتح الورقة المجعدة
function fuCreases(g, id) {
  var rng = mul(hs(id) + 909); g.globalAlpha = 0.9;
  for (var i = 0; i < 26; i++) {
    var x = rng() * FUPW, y = rng() * FUPH, a = rng() * 6.28, L = 14 + rng() * 40;
    for (var s = 0; s < L; s += 1) { var px = x + Math.cos(a) * s, py = y + Math.sin(a) * s; fP(g, px, py, "rgba(120,110,90,0.35)"); fP(g, px + 1, py + 1, "rgba(255,255,255,0.6)"); if (s % 9 == 8) a += (rng() - 0.5) * 0.9; }
  }
  for (var j = 0; j < 10; j++) { var cx = rng() * FUPW, cy = rng() * FUPH, rr2 = 8 + rng() * 18; var gr = g.createRadialGradient(cx, cy, 0, cx, cy, rr2); gr.addColorStop(0, "rgba(90,80,60,0.12)"); gr.addColorStop(1, "rgba(90,80,60,0)"); g.fillStyle = gr; g.fillRect(cx - rr2, cy - rr2, rr2 * 2, rr2 * 2); }
  g.globalAlpha = 1;
}
function fuPaperLayers() {
  var P = FU_PAPER, st = fuSt(P.id); if (P.L && P.L.p == P.p) return P.L;
  var L = { p: P.p, pc: mk(FUPW, FUPH), ink: mk(FUPW, FUPH) }; P.L = L;
  var pg = st.pg && st.pg[P.p];
  if (pg) [0, 1].forEach(function (k) { if (!pg[k]) return; var im = new Image(); im.onload = function () { (k ? L.ink : L.pc).getContext("2d").drawImage(im, 0, 0); fuPaperDraw(); }; im.src = pg[k]; });
  return L;
}
function fuPaperSave() {
  var P = FU_PAPER; if (!P || !P.L || !P.dirty) return; var st = fuSt(P.id); st.pg = st.pg || {};
  st.pg[P.p] = [P.L.pc.toDataURL(), P.L.ink.toDataURL()]; P.dirty = false;
}
function fuPaperDraw() {
  var el = document.getElementById("fupc"); if (!el || !FU_PAPER) return; var P = FU_PAPER, st = fuSt(P.id), L = fuPaperLayers(), g = el.getContext("2d");
  g.imageSmoothingEnabled = false; g.setTransform(1, 0, 0, 1, -(P.ox || 0), -(P.oy || 0)); fuPaperBg(g, P.id, P.p); g.drawImage(L.pc, 0, 0); g.drawImage(L.ink, 0, 0);
  if (st.cr == 2) fuCreases(g, P.id);
  (st.holes || []).forEach(function (h) { if (h[0] != P.p) return; var rng = mul(h[1] * 7 + h[2]); g.fillStyle = "#262a3a"; g.beginPath(); for (var a = 0; a < 6.3; a += 0.5) { var r = h[3] * (0.7 + rng() * 0.5); g.lineTo(h[1] + Math.cos(a) * r, h[2] + Math.sin(a) * r); } g.fill(); });
  fuPaperMask(g, st); g.setTransform(1, 0, 0, 1, 0, 0);
}
function fuPaperStroke(x0, y0, x1, y1) {
  var P = FU_PAPER, T = fuTool(P.h), st = fuSt(P.id), L = fuPaperLayers(); if (!T) return;
  var len = Math.hypot(x1 - x0, y1 - y0); if (len < 0.3) return;
  if (T.k == "eraser") {
    [[L.pc, 1], [L.ink, 0.3]].forEach(function (q) { var g = q[0].getContext("2d"); g.globalCompositeOperation = "destination-out"; g.strokeStyle = "rgba(0,0,0," + q[1] + ")"; g.lineWidth = 7; g.lineCap = "round"; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.globalCompositeOperation = "source-over"; });
    // التمزيق نادر: يصير غالبًا لو مسحت بسرعة وبقوة، أو الورقة مجعّدة، أو نفس المكان انمسح كثير
    var now = performance.now(), dt = Math.max(8, now - (P.et || 0)), sp = len / dt; P.et = now;
    var risk = len * (1 / 90000 + (sp > 1.6 ? (sp - 1.6) / 1400 : 0)) * (st.cr ? 3 : 1) * (1 + (st.rub || 0) / 30000) * (fuIK(P.id) == "book" ? 0.5 : 1);
    st.rub = (st.rub || 0) + len;
    if (Math.random() < risk) { st.holes = st.holes || []; st.holes.push([P.p, Math.round(x1), Math.round(y1), 2 + Math.round(Math.random() * 2)]); fuSnd("paper"); log("انمزقت الورقة شوي!" + (sp > 1.6 ? " (مسحت بسرعة وبقوة)" : "") + (st.cr ? " (الورق المجعّد يتمزق أسرع)" : "")); }
  } else if (T.k == "pencil") {
    var ps = fuSt(T.id); if (ps.lead == null) ps.lead = 0.8;
    var w = 1 + (1 - ps.lead) * 2.6, gp = L.pc.getContext("2d"); gp.strokeStyle = "rgba(58,58,66," + (0.55 + ps.lead * 0.35).toFixed(2) + ")"; gp.lineWidth = w; gp.lineCap = "round"; gp.beginPath(); gp.moveTo(x0, y0); gp.lineTo(x1, y1); gp.stroke();
    ps.lead = Math.max(0, ps.lead - len / 2200);
  } else {
    var ns = fuSt(T.id); if (ns.ink == null) ns.ink = 100;
    if (ns.ink <= 0) { if (!P.inkMsg) { P.inkMsg = 1; log(fuItName(T.id) + ": خلص الحبر! ما يكتب."); } return; }
    ns.ink = Math.max(0, ns.ink - len / 2600); // القلم الجاف يطول كثير (أكثر من 100 مرة من حدة قلم الرصاص)
    var gi = L.ink.getContext("2d"); gi.globalAlpha = ns.ink < 4 ? 0.45 : 1; gi.strokeStyle = fuCol(T.id); gi.lineWidth = 1.1; gi.lineCap = "round"; gi.beginPath(); gi.moveTo(x0, y0); gi.lineTo(x1, y1); gi.stroke(); gi.globalAlpha = 1;
  }
  P.dirty = true;
}
function fuPaperUI() {
  var P = FU_PAPER; if (!P || !PS.hands[P.h] || PS.hands[P.h].id != P.id) { closeMenu(); return; }
  fuWideCard(true); items.innerHTML = ""; setTitle(fuItName(P.id)); var st = fuSt(P.id), np = fuPages(P.id);
  var wrap = document.createElement("div"); wrap.className = "fuw2";
  var left = document.createElement("div"); left.className = "fucvw fupw";
  var el = document.createElement("canvas"); el.id = "fupc"; el.width = FUPW; el.height = FUPH; el.className = "fupc"; fuPaperCrop(P, st, el); left.appendChild(el);
  var side = document.createElement("div"); side.className = "fuside"; side.id = "fuside";
  wrap.appendChild(left); wrap.appendChild(side); items.appendChild(wrap);
  P.L = null; fuPaperDraw();
  var last = null;
  function pos(ev) { var rc = el.getBoundingClientRect(); return [(P.ox || 0) + (ev.clientX - rc.left) / rc.width * el.width, (P.oy || 0) + (ev.clientY - rc.top) / rc.height * el.height]; }
  el.addEventListener("pointerdown", function (ev) { ev.preventDefault(); if (!fuTool(P.h)) { log("خذ قلم أو قلم رصاص أو مساحة باليد الثانية."); return; } last = pos(ev); el.setPointerCapture(ev.pointerId); });
  el.addEventListener("pointermove", function (ev) { if (!last) return; ev.preventDefault(); var q = pos(ev); fuPaperStroke(last[0], last[1], q[0], q[1]); last = q; fuPaperDraw(); });
  function up() { if (!last) return; last = null; fuPaperSave(); fuPaperInfo(); }
  el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
  el.style.touchAction = "none";
  var info = document.createElement("div"); info.className = "funote"; info.id = "fupinfo"; side.appendChild(info);
  function fuPaperInfo() {
    var T = fuTool(P.h), s = "";
    if (!T) s = "باليد الثانية: لا شيء. خذ قلم (تكتب) أو قلم رصاص (ترسم) أو مساحة (تمسح).";
    else if (T.k == "pencil") { var ps = fuSt(T.id); s = "باليد الثانية: قلم رصاص · طوله " + (ps.len || 17.5).toFixed(1) + " سم · حدّته " + Math.round((ps.lead == null ? 0.8 : ps.lead) * 100) + "% (كل ما خفّت الحدة صار الخط أعرض)"; }
    else if (T.k == "eraser") s = "باليد الثانية: مساحة. المسح الكثير يمزّق الورقة" + (st.cr ? "، وهذي مجعّدة فتتمزق أسرع!" : ".");
    else { var ink = fuSt(T.id).ink; ink = ink == null ? 100 : ink; s = "باليد الثانية: " + fuItName(T.id) + " · " + (ink <= 0 ? "خلص الحبر، ما يكتب" : (ink < 10 ? "الحبر قرب يخلص" : "الحبر يطول كثير")) + ". الحبر ما ينمسح كامل."; }
    if (st.holes && st.holes.length) s += " · فيها " + st.holes.length + " شق";
    var e2 = document.getElementById("fupinfo"); if (e2) e2.textContent = s;
  }
  fuPaperInfo();
  if (np > 1) {
    var pr = document.createElement("div"); pr.className = "futabs";
    [["→ السابقة", -1], ["الصفحة " + (P.p + 1) + "/" + np, 0], ["التالية ←", 1]].forEach(function (t) { var b = document.createElement("button"); b.textContent = t[0]; b.disabled = !t[1] || P.p + t[1] < 0 || P.p + t[1] >= np; b.onclick = function () { fuPaperSave(); P.p += t[1]; fuSnd("paper"); buildMenu("paper"); }; pr.appendChild(b); });
    side.appendChild(pr);
  }
  var k = fuIK(P.id);
  if (k == "sheet" || k == "paper" || k == "crumple") fuMkBtn(side, "جعّد الورقة", function () { fuPaperSave(); fuSt(P.id).cr = 1; fuSnd("paper"); log("ستيفن جعّد " + fuItName(P.id) + " وصارت كورة."); closeMenu(); });
  fuMkBtn(side, "رجوع", function () { fuPaperSave(); closeMenu(); }, "cancel");
}

// ---------- شاشة الحاسوب واللابتوب (سطح مكتب بسيط، بدون برامج حاليًا) ----------
var FU_SCREEN = "A";
function fuScreenUI() {
  fuWideCard(true); items.innerHTML = ""; var A = FU_SCREEN == "A"; setTitle(A ? "لابتوب أمير القديم" : "حاسوب ستيفن");
  var W = 256, H = 168, cv = mk(W, H), g = cv.getContext("2d"), rng = mul(A ? 41 : 42);
  // إطار الجهاز
  fR(g, 0, 0, W, H, A ? "#6a6c74" : "#1a1a1e"); fR(g, 0, 0, W, 2, A ? "#8a8c94" : "#2e2e34"); fR(g, W / 2 - 2, 3, 4, 3, "#0e0e12");
  var x0 = 10, y0 = 10, sw = W - 20, sh = H - 22;
  // الخلفية: تدرج أزرق مع ضوء
  for (var y = 0; y < sh; y++) { var t = y / sh; fR(g, x0, y0 + y, sw, 1, "rgb(" + Math.round(20 + 30 * t) + "," + Math.round(60 + 60 * t) + "," + Math.round(140 + 70 * t) + ")"); }
  for (var i = 0; i < 18; i++) { var a = -0.5 + i * 0.06; g.strokeStyle = "rgba(160,210,255," + (0.05 + (i % 3) * 0.03) + ")"; g.lineWidth = 3; g.beginPath(); g.moveTo(x0 + sw * 0.62, y0 + sh * 0.55); g.lineTo(x0 + sw * 0.62 + Math.cos(a) * 200, y0 + sh * 0.55 + Math.sin(a) * 200); g.stroke(); }
  if (!A) { fEl(g, x0 + sw * 0.7, y0 + 50, 26, 18, "rgba(143,200,236,0.35)"); }
  // أيقونات سطح المكتب
  var IC = [["سلة المحذوفات", "bin"], ["المستندات", "dir"], ["المتصفح", "web"], [A ? "محاضرات" : "مشاريع", "dir"]];
  IC.forEach(function (q, i) {
    var ix = x0 + 8, iy = y0 + 6 + i * 30;
    if (q[1] == "bin") { fR(g, ix + 4, iy + 4, 12, 14, "#d8dce4"); fR(g, ix + 3, iy + 2, 14, 3, "#f4f6fa"); for (var b = ix + 6; b < ix + 15; b += 3) fR(g, b, iy + 6, 1, 10, "#a8acb4"); }
    else if (q[1] == "dir") { fR(g, ix + 2, iy + 5, 16, 12, "#f0c850"); fR(g, ix + 2, iy + 3, 7, 3, "#f0c850"); fR(g, ix + 2, iy + 8, 16, 1, "#f8e090"); }
    else { fEl(g, ix + 10, iy + 10, 8, 8, "#3aa8e8"); fEl(g, ix + 10, iy + 10, 4, 8, "#8ad0f8"); fR(g, ix + 2, iy + 10, 16, 1, "#8ad0f8"); }
    g.font = "6px -apple-system,sans-serif"; g.textAlign = "center"; g.fillStyle = "#ffffff"; g.fillText(q[0], ix + 10, iy + 26);
  });
  // شريط المهام وزر البدء والساعة
  fR(g, x0, y0 + sh - 14, sw, 14, "rgba(16,20,32,0.88)"); fR(g, x0, y0 + sh - 14, sw, 1, "rgba(255,255,255,0.15)");
  var sx = x0 + 6, sy = y0 + sh - 11; fR(g, sx, sy, 3, 3, "#ffffff"); fR(g, sx + 4, sy, 3, 3, "#ffffff"); fR(g, sx, sy + 4, 3, 3, "#ffffff"); fR(g, sx + 4, sy + 4, 3, 3, "#ffffff");
  fR(g, sx + 14, sy, 54, 8, "rgba(255,255,255,0.12)"); g.font = "5px -apple-system,sans-serif"; g.textAlign = "right"; g.fillStyle = "#b8c0d0"; g.fillText("بحث", sx + 64, sy + 6);
  fR(g, sx + 76, sy, 8, 8, "#f0c850"); fEl(g, sx + 92, sy + 4, 4, 4, "#3aa8e8");
  var tm = Math.floor(clockMin) % 1440; g.font = "6px monospace"; g.textAlign = "right"; g.fillStyle = "#ffffff"; g.fillText(String(100 + Math.floor(tm / 60)).slice(1) + ":" + String(100 + tm % 60).slice(1), x0 + sw - 4, y0 + sh - 4);
  if (A) { fR(g, 0, H - 10, W, 10, "#7a7c84"); fR(g, W / 2 - 18, H - 10, 36, 3, "#5a5c64"); }
  var el = document.createElement("canvas"); el.width = W; el.height = H; el.className = "fucv"; el.getContext("2d").drawImage(cv, 0, 0); items.appendChild(el);
  el.onclick = function () { log("البرامج بعدين… حاليًا سطح المكتب بس."); };
  var nt = document.createElement("div"); nt.className = "funote"; nt.textContent = A ? "لابتوب أمير القديم: مروحته عالية، بس شغّال." : "حاسوب ستيفن بشاشة 24 بوصة."; items.appendChild(nt);
  fuMkBtn(items, A ? "سكّر اللابتوب" : "طفّ الحاسوب", function () { if (A) FUS.lap = 0; else FUS.pc = 0; fuSnd("click"); fuClearCache("desk"); closeMenu(); });
  fuMkBtn(items, "رجوع", function () { closeMenu(); }, "cancel");
}
// ---------- أفعال الأغراض اللي باليد ----------
// ---------- الآلة الحاسبة (صورة باللمس: أزرار بكسل وصوت نقر) ----------
var FU_CALC = { s: "0", acc: null, op: null, fresh: true, pr: -1, id: null };
var FUCALC_K = [["C", "⌫", "%", "÷"], ["7", "8", "9", "×"], ["4", "5", "6", "−"], ["1", "2", "3", "+"], ["0", ".", "±", "="]];
function fuCalcFmt(n) {
  if (!isFinite(n)) return "Error";
  var t = String(+n.toPrecision(10)); if (t.length > 12) t = n.toExponential(5);
  return t;
}
function fuCalcDo(a, op, b) { return op == "+" ? a + b : op == "−" ? a - b : op == "×" ? a * b : (b == 0 ? NaN : a / b); }
function fuCalcPress(k) {
  var C = FU_CALC; if (C.s == "Error" && k != "C") return;
  if (/[0-9]/.test(k)) { if (C.fresh || C.s == "0") C.s = k; else if (C.s.replace(/[-.]/g, "").length < 12) C.s += k; C.fresh = false; }
  else if (k == ".") { if (C.fresh) { C.s = "0."; C.fresh = false; } else if (C.s.indexOf(".") < 0) C.s += "."; }
  else if (k == "C") { C.s = "0"; C.acc = null; C.op = null; C.fresh = true; }
  else if (k == "⌫") { if (!C.fresh) { C.s = C.s.slice(0, -1); if (C.s == "" || C.s == "-") C.s = "0"; } }
  else if (k == "±") { if (C.s != "0") C.s = C.s.charAt(0) == "-" ? C.s.slice(1) : "-" + C.s; }
  else if (k == "%") { C.s = fuCalcFmt(parseFloat(C.s) / 100); C.fresh = true; }
  else if (k == "=") { if (C.op != null && C.acc != null) { C.s = fuCalcFmt(fuCalcDo(C.acc, C.op, parseFloat(C.s))); C.acc = null; C.op = null; } C.fresh = true; }
  else { if (C.op != null && C.acc != null && !C.fresh) C.s = fuCalcFmt(fuCalcDo(C.acc, C.op, parseFloat(C.s))); C.acc = parseFloat(C.s); C.op = k; C.fresh = true; }
}
function fuCalcPaint(cv) {
  var g = cv.getContext("2d"), W = cv.width, H = cv.height, C = FU_CALC;
  g.imageSmoothingEnabled = false; g.clearRect(0, 0, W, H);
  // الجسم: بلاستيك رمادي غامق بحواف مشطوفة، وخدش صغير
  fR(g, 4, 2, W - 8, H - 4, "#2c2e36"); fR(g, 2, 4, W - 4, H - 8, "#2c2e36"); fR(g, 4, 2, W - 8, 2, "#4a4e5a"); fR(g, 2, 4, 2, H - 8, "#40444e");
  fR(g, W - 4, 4, 2, H - 8, "#1c1e24"); fR(g, 4, H - 4, W - 8, 2, "#16181c");
  fLine(g, W - 28, H - 30, W - 18, H - 24, "#3e424c");
  // لوح شمسي واسم
  fR(g, W - 54, 10, 42, 10, "#3a2a22"); for (var i = 0; i < 4; i++) fR(g, W - 53 + i * 10.5, 11, 9, 8, "#5a4434");
  g.fillStyle = "#c8ccd4"; g.font = "bold 7px monospace"; g.textAlign = "left"; g.fillText("fx-THORN 82", 10, 18);
  g.fillStyle = "#8a8e98"; g.font = "5px monospace"; g.fillText("SCIENTIFIC", 10, 25);
  // الشاشة
  fR(g, 10, 30, W - 20, 36, "#1a1c22"); fR(g, 13, 33, W - 26, 30, "#a8b89a"); fR(g, 13, 33, W - 26, 2, "#8a9a7e"); fR(g, 13, 33, 2, 30, "#94a488");
  g.fillStyle = "rgba(40,50,36,0.25)"; g.font = "bold 16px monospace"; g.textAlign = "right"; g.fillText("888888888888", W - 17, 57);
  g.fillStyle = "#1e2a1a"; g.fillText(C.s.length > 12 ? C.s.slice(0, 12) : C.s, W - 17, 57);
  if (C.op) { g.font = "bold 8px monospace"; g.textAlign = "left"; g.fillText(C.op, 17, 43); }
  // الأزرار
  var bw = (W - 20 - 3 * 5) / 4, bh = 22;
  FUCALC_K.forEach(function (row, r) { row.forEach(function (k, c) {
    var x = 10 + c * (bw + 5), y = 76 + r * (bh + 6), pr = C.pr == r * 4 + c, col = k == "=" ? "#d86a2a" : (k == "C" || k == "⌫" ? "#b83a3a" : (/[0-9.±]/.test(k) ? "#e8e6e0" : "#5a5e6a"));
    fR(g, x, y + 2, bw, bh, "#121318"); // ظل الزر
    var oy = pr ? 2 : 0;
    fR(g, x, y + oy, bw, bh - 1, col); fR(g, x, y + oy, bw, 2, shade(col, 0.25)); fR(g, x, y + oy + bh - 3, bw, 2, shade(col, -0.28));
    g.fillStyle = /[0-9.±]/.test(k) ? "#22242a" : "#ffffff"; g.font = "bold 11px monospace"; g.textAlign = "center"; g.fillText(k, x + bw / 2, y + oy + 15);
  }); });
}
function fuCalcUI() {
  fuWideCard(false); items.innerHTML = ""; setTitle(FU_CALC.id ? fuItName(FU_CALC.id) : "آلة حاسبة");
  var cv = document.createElement("canvas"); cv.width = 156; cv.height = 222; cv.className = "fucv fucalc"; items.appendChild(cv); fuCalcPaint(cv);
  cv.onclick = function (ev) {
    var rc = cv.getBoundingClientRect(), x = (ev.clientX - rc.left) / rc.width * cv.width, y = (ev.clientY - rc.top) / rc.height * cv.height;
    var bw = (cv.width - 20 - 15) / 4, c = Math.floor((x - 10) / (bw + 5)), r = Math.floor((y - 76) / 28);
    if (c < 0 || c > 3 || r < 0 || r > 4 || x - 10 - c * (bw + 5) > bw || y - 76 - r * 28 > 24) return;
    fuSnd("key"); fuCalcPress(FUCALC_K[r][c]); FU_CALC.pr = r * 4 + c; fuCalcPaint(cv);
    clearTimeout(FU_CALC.tm); FU_CALC.tm = setTimeout(function () { FU_CALC.pr = -1; fuCalcPaint(cv); }, 110);
  };
  fuMkBtn(items, "رجوع", function () { closeMenu(); }, "cancel");
}
function fuOpenCalc(id) { FU_CALC.id = id; paused = true; buildMenu("calc"); ov.className = "show"; }
// استعمالات بسيطة لكل غرض (نتعمق فيها لاحقًا)
var FUCARE = { dropper: ["حط قطرات السيروم على وجهه", 2], oil: ["دهن شوي زيت لوز على يدينه", 2], jar: ["حط شوي من الكريم على وجهه", 2], tube: ["استعمل", 2], mask: ["حط الماسك وانتظر ربع ساعة", 15] };
function fuUseActs(h, id, k, st, o, ok, a) {
  var nm = fuItName(id);
  if (k == "calc") a.push(["احسب بـ" + nm, function () { fuOpenCalc(id); }]);
  if (k == "yogamat") a.push(["افرد سجادة اليوغا هنا", function () { fuMatSpread(h); }]);
  if (FUCARE[k]) a.push([(k == "tube" ? "استعمل " : "") + (k == "tube" ? nm : FUCARE[k][0].split(" ")[0] + " " + nm), function () {
    var s2 = fuSt(id); if (s2.amt == null) s2.amt = 100; if (s2.amt <= 0) { log(nm + " خلص."); return; }
    s2.amt = Math.max(0, s2.amt - (k == "mask" ? 100 : 6)); plAdvance(FUCARE[k][1]); fuSnd("cloth");
    log("ستيفن " + (k == "tube" ? "استعمل " + nm : FUCARE[k][0]) + "." + (s2.amt <= 0 ? " (خلص)" : " (باقي " + s2.amt + "%)"));
  }]);
  if (k == "cup" && id.indexOf("cup_water") == 0) a.push(["اشرب الماء", function () { if (!FUS.cup) { log("الكوب فاضي. تعبّيه من حوض المطبخ (قريبًا)."); return; } FUS.cup = 0; PS.thirst = pClamp(PS.thirst + 22); PS.bladder = pClamp(PS.bladder - 3); plAdvance(1); fuSnd("pour"); fuClearCache("dresser"); log("ستيفن شرب كوب الماء."); }]);
  if (k == "teacup") a.push(["اشرب رشفة شاي", function () { PS.thirst = pClamp(PS.thirst + 8); fuSnd("pour"); log("ستيفن شرب رشفة من شاي أمير البارد… والكوب ما زال ممتلئ كالعادة."); }]);
  if (k == "phones") a.push(["اسمع موسيقى", function () { fuSnd("tune"); plAdvance(15); PS.energy = pClamp(PS.energy + 2); log("ستيفن لبس السماعات السماوية وسمع أغنيتين."); }]);
  if (k == "photo") a.push(["طالع الصورة", function () { plAdvance(1); log("صورة وردة وردية بإطار أبيض… ستيفن يحبها من زمان."); }]);
  if (k == "prayer") a.push(["افرد السجادة وصلِّ", function () { plAdvance(6); fuSnd("cloth"); log("سجادة أمير: ستيفن فردها شوي ورجّع طواها بعناية."); }]);
  if (k == "pillow") a.push(["احضن الوسادة", function () { fuSnd("cloth"); log("ستيفن حضن " + nm + "… ناعمة."); }]);
  if (k == "blanket" || k == "duvet") a.push([st.wrap ? "فك " + nm : "تلحّف بـ" + nm, function () { var s2 = fuSt(id); s2.wrap = s2.wrap ? 0 : 1; fuSnd("cloth"); plHudT = 0; log(s2.wrap ? "ستيفن تلحّف بـ" + nm + ". صار أدفى." : "ستيفن فك " + nm + "."); }]);
  if (k == "spray") a.push(["رش الأصص", function () { if (fuHere(FUID.win) && fuDist(FUID.win, player.x, player.y) < 8) fuWater(); else { fuSnd("spray"); log("ستيفن رش ماء بالهوا… الأصص عند النافذة."); } }]);
  if (k == "ruler") a.push([ok == "pencil" ? "قِس قلم الرصاص" : "قِس بالمسطرة", function () { log(ok == "pencil" ? "طول قلم الرصاص " + (fuSt(o.id).len || 17.5).toFixed(1) + " سم." : "المسطرة المعدنية طولها 30 سم."); }]);
  if (k == "stapler") {
    if (ok == "sheet" && fuStk(o.id).length) a.push([(FUST[o.id] || {}).stp ? "فك الدبوس" : "دبّس الأوراق", function () { var s2 = fuSt(o.id); s2.stp = s2.stp ? 0 : 1; fuSnd("click"); log(s2.stp ? "ستيفن دبّس " + (fuStk(o.id).length + 1) + " أوراق مع بعض." : "ستيفن فك الدبوس."); }]);
    else a.push(["طقطق الكابسة", function () { fuSnd("click"); log("طق! الكابسة فيها دبابيس."); }]);
  }
}
function fuHandActs(h) {
  var it = PS.hands[h], a = []; if (!it || !PKDEF[it.id] || !PKDEF[it.id].fu) return a;
  var id = it.id, k = fuIK(id), st = FUST[id] || {}, o = PS.hands[h == "R" ? "L" : "R"], ok = o ? fuIK(o.id) : "";
  if (fuICt(id)) a.push(["افتح " + fuItName(id), function () { fuOpenItem(id); }]);
  if (fuIsPaper(id)) {
    if (st.cr == 1) a.push(["افتح الورقة المجعّدة", function () { fuSt(id).cr = 2; fuSnd("paper"); log("ستيفن فتح الورقة… باينة عليها التجاعيد."); fuOpenPaper(h); }]);
    else a.push([ok == "pen" || ok == "pencil" ? "اكتب على " + fuItName(id) : (ok == "eraser" ? "امسح " + fuItName(id) : "اقرأ " + fuItName(id)), function () { fuOpenPaper(h); }]);
    if ((k == "sheet" || k == "paper" || k == "crumple") && st.cr != 1 && !fuStk(id).length) a.push(["جعّد الورقة", function () { fuSt(id).cr = 1; fuSnd("paper"); log("ستيفن جعّد " + fuItName(id) + "."); }]);
  }
  if (k == "pencil" && ok == "sharpener") a.push(["برِ القلم", function () { fuSharpen(id); }]);
  if (fuStk(id).length && !PS.hands[h == "R" ? "L" : "R"] && !st.stp) a.push([k == "sheet" ? "افصل ورقة من الرزمة" : "افصل واحد لليد الثانية", function () { var t = fuSt(id), z = t.stk.pop(); PS.hands[h == "R" ? "L" : "R"] = { key: PKDEF[z].item, id: z }; fuSnd("paper"); log("ستيفن نقل " + fuItName(z) + " لليد الثانية (باقي " + (t.stk.length + 1) + ")."); plHudT = 0; plActT = 0; }]);
  fuUseActs(h, id, k, st, o, ok, a);
  if (k == "sharpener" && ok == "pencil") a.push(["برِ القلم", function () { fuSharpen(o.id); }]);
  if (fuSlotOfKind(k)) a.push(["البس " + fuItName(id), function () { var r = fuWear(id); if (!r.ok) { if (r.why) log(r.why); return; } PS.hands[h] = null; fuOutsToHands(h, r.outs || []); fuSnd("cloth"); plAdvance(1); log(r.pair ? "ستيفن لبس الجورب الثاني. صار لابس زوج." : "ستيفن لبس " + fuItName(id) + (r.outs && r.outs.length ? " وشال " + r.outs.map(fuItName).join(" و") + "." : ".")); }]);
  return a;
}
function fuSharpen(id) {
  var s = fuSt(id); if (s.len == null) s.len = 17.5;
  if (s.len < 5) { log("قلم الرصاص صار قصير مرة، ما ينبرى."); return; }
  s.len = Math.round((s.len - 0.4) * 10) / 10; s.lead = 1; fuSnd("drawer"); plAdvance(1);
  log("ستيفن برى قلم الرصاص. صار حاد، وطوله " + s.len.toFixed(1) + " سم.");
  plHudT = 0; plActT = 0;
}
// نقرة على اليد في اللوحة: الشنطة تنفتح، والورقة تنفتح للكتابة، والباقي يفتح الانفنتوري
function fuHandTap(h) {
  var it = PS.hands[h]; if (!it) return;
  var id = it.id;
  if (fuICt(id)) { fuOpenItem(id); return; }
  if (fuIK(id) == "calc") { fuOpenCalc(id); return; }
  if (fuIsPaper(id)) { if (fuSt(id).cr == 1) { fuSt(id).cr = 2; fuSnd("paper"); log("ستيفن فتح الورقة المجعّدة."); } fuOpenPaper(h); return; }
  paused = true; buildMenu("inv"); ov.className = "show";
}
plHandHtml = function (h) {
  var it = PS.hands[h], im = it ? plItemImg(it.id) : null;
  return '<span class="hd" data-h="' + h + '">' + PXI(h == "R" ? "handR" : "handL") + (im ? '<img class="hi" src="' + plCrop(im).url + '">' + '<b class="hl">' + fuCalcFmt(fuHandLoad(h)) + "/" + HANDCAP + "</b>" : "<i>فاضية</i>") + "</span>";
};
pstB.onclick = function (ev) {
  var t = ev.target && ev.target.closest ? ev.target.closest(".hd") : null;
  if (t && t.getAttribute("data-h") && PS.hands[t.getAttribute("data-h")]) { fuHandTap(t.getAttribute("data-h")); return; }
  pstMin = !pstMin; plHudT = 0;
};
var _plItemImgF = plItemImg;
plItemImg = function (id) { var d = PKDEF[id]; if (d && d.fu) return fuIco(id); return _plItemImgF(id); };

// ---------- الانفنتوري: اليدين + خانات اللبس ----------
function fuEqCell(par, lab, id, onTap, cls) {
  var b = document.createElement("button"); b.className = "fueq" + (id ? "" : " e") + (cls ? " " + cls : "");
  var im = id ? fuIco(id) : null;
  b.innerHTML = "<small>" + lab + "</small>" + (im ? '<img src="' + im.toDataURL() + '">' : "<i></i>") + "<span>" + (id ? fuItName(id).replace(" (ستيفن)", "") : "—") + "</span>";
  b.onclick = onTap; par.appendChild(b); return b;
}
function fuInvUI() {
  fuWideCard(true); items.innerHTML = ""; setTitle("انفنتوري ستيفن");
  var wrap = document.createElement("div"); wrap.className = "fuw2";
  var L = document.createElement("div"); L.className = "fuinvL"; var R = document.createElement("div"); R.className = "fuside"; R.id = "fuside";
  wrap.appendChild(L); wrap.appendChild(R); items.appendChild(wrap);
  // اليدين
  var row = document.createElement("div"); row.className = "slots";
  ["R", "L"].forEach(function (h) {
    var s = plSlot(h); row.appendChild(s);
    var si = s.querySelector(".si"); if (si && PS.hands[h]) { si.style.cursor = "pointer"; si.onclick = function () { fuHandTap(h); }; }
    fuHandActs(h).forEach(function (q) { var b = document.createElement("button"); b.className = "it"; b.textContent = q[0]; b.onclick = function () { q[1](); if (ov.className == "show" && document.getElementById("ctitle").textContent == "انفنتوري ستيفن") buildMenu("inv"); }; s.appendChild(b); });
  });
  L.appendChild(row);
  var sw = document.createElement("button"); sw.className = "it"; sw.textContent = "بدّل بين اليدين"; sw.disabled = !PS.hands.R && !PS.hands.L;
  sw.onclick = function () { var t = PS.hands.R; PS.hands.R = PS.hands.L; PS.hands.L = t; plHudT = 0; buildMenu("inv"); }; L.appendChild(sw);
  // ملابس ستيفن
  var W = fuWarmth(), wd = W < 4 ? "عاري تقريبًا… بردان" : (W < 8 ? "خفيف" : (W < 13 ? "عادي" : (W < 18 ? "دافي" : "دافي جدًا (شتوي)")));
  var hd = document.createElement("div"); hd.className = "fush"; hd.innerHTML = "ملابس ستيفن · الدفء: " + W.toFixed(1) + " (" + wd + ")"; R.appendChild(hd);
  var gq = document.createElement("div"); gq.className = "fueqg"; R.appendChild(gq);
  function tapWorn(id, sl, idx) {
    return function () {
      if (!id) { // خانة فاضية: يلبس من اليد
        var hs2 = ["R", "L"].filter(function (h) { return PS.hands[h] && fuSlotOfKind(fuIK(PS.hands[h].id)) == sl; });
        if (!hs2.length) { log("خذ " + FUEQN[sl] + " بيدك أول (من الخزانة أو الدرج)."); return; }
        var go = function (h) { var it = PS.hands[h], r = fuWear(it.id); if (!r.ok) { if (r.why) log(r.why); return; } PS.hands[h] = null; fuOutsToHands(h, r.outs || []); fuSnd("cloth"); log(r.pair ? "ستيفن لبس الجورب الثاني. صار لابس زوج." : "ستيفن لبس " + fuItName(it.id) + "."); buildMenu("inv"); };
        if (hs2.length == 1) go(hs2[0]); else fuChoose(hs2, go, "وش يلبس؟");
        return;
      }
      var old = document.getElementById("fuch"); if (old) old.remove();
      var d = document.createElement("div"); d.id = "fuch"; d.className = "fuch"; d.innerHTML = '<div class="fuct">' + fuItName(id) + "</div>";
      var b1 = document.createElement("button"); b1.className = "it"; b1.textContent = "اخلعه وخذه بيدك";
      b1.onclick = function () { var h = plFreeHand(); if (!h) { log("يدين ستيفن ممتلئة."); return; } fuUnwear(id); PS.hands[h] = { key: PKDEF[id].item, id: id }; fuSnd("cloth"); log("ستيفن خلع " + fuItName(id) + "."); buildMenu("inv"); };
      d.appendChild(b1);
      var b3 = document.createElement("button"); b3.className = "it cancel"; b3.textContent = "إلغاء"; b3.onclick = function () { d.remove(); }; d.appendChild(b3);
      R.prepend(d);
    };
  }
  fuEqCell(gq, "القبعة", PS.eq.hat, tapWorn(PS.eq.hat, "hat", 0));
  fuEqCell(gq, "الرقبة", PS.eq.neck, tapWorn(PS.eq.neck, "neck", 0));
  for (var i = 0; i < 4; i++) fuEqCell(gq, i ? "علوي " + (i + 1) : "علوي 1 (يبان)", PS.eq.top[i] || null, tapWorn(PS.eq.top[i] || null, "top", i), i ? "" : "out");
  for (var j = 0; j < 3; j++) fuEqCell(gq, j ? "سفلي " + (j + 1) : "سفلي 1 (يبان)", PS.eq.bot[j] || null, tapWorn(PS.eq.bot[j] || null, "bot", j), j ? "" : "out");
  fuEqCell(gq, "الجوارب", PS.eq.socks, tapWorn(PS.eq.socks, "socks", 0));
  fuEqCell(gq, "الحذاء", PS.eq.shoes, tapWorn(PS.eq.shoes, "shoes", 0));
  var nt = document.createElement("div"); nt.className = "funote"; nt.textContent = "كل ما لبست طبقات أكثر زاد الدفء. الطبقة الأولى هي اللي تبان على ستيفن. انقر خانة فاضية وبيدك لبس عشان تلبسه."; R.appendChild(nt);
  fuMkBtn(R, "رجوع", function () { buildMenu(); }, "cancel");
}
var _bmFu = buildMenu;
buildMenu = function (page) {
  if (page == "inv") { fuInvUI(); return; }
  if (page == "paper") { fuPaperUI(); return; }
  if (page == "screen") { fuScreenUI(); return; }
  if (page == "calc") { fuCalcUI(); return; }
  fuWideCard(page == "fu");
  _bmFu(page);
};
var _cmFu = closeMenu;
closeMenu = function () { fuPaperSave(); FU_PAPER = null; fuWideCard(false); var c = document.getElementById("fuch"); if (c) c.remove(); var q2 = document.getElementById("fuqty"); if (q2) q2.remove(); _cmFu(); };
plWearApply = function () { player.pal = fuEqPal(); };

// ---------- الشنطة مفتوحة وستيفن يركض: الأغراض تطيح ----------
function fuSpill() {
  if (player.act != "run") return;
  ["R", "L"].forEach(function (h) {
    var it = PS.hands[h]; if (!it || !fuICt(it.id) || !fuSt(it.id).open) return;
    var C = fuItemCt(it.id), ids = C.s[0].slots.filter(function (z) { return z; }); if (!ids.length || Math.random() > 0.22) return;
    var id = ids[Math.floor(Math.random() * ids.length)], b = bAt(player.x, player.y);
    C.s[0].slots.splice(C.s[0].slots.indexOf(id), 1); delete FUPOS[id];
    OBJS.push({ it: PKDROP[id], x: player.x + (Math.random() - 0.5) * 8, y: player.y + 3 + Math.random() * 4, b: b || null, f: b ? player.floor : 0, drop: 1 });
    log("طاح " + fuItName(id) + " من " + C.n + "! السحاب مفتوح."); fuSnd("paper");
  });
}
var _fuTickF = fuTick;
fuTick = function (dt) { _fuTickF(dt); if (fuTickT == 0.5) fuSpill(); };

// ---------- الحفظ: حالة الأغراض وأماكنها واللبس ----------
var _fuSaveF = fuSave;
fuSave = function () { var s = _fuSaveF(); s.st = FUST; s.pos = FUPOS; s.eq = PS.eq; return s; };
var _fuLoadF = fuLoad;
fuLoad = function (d) {
  if (!d) return;
  _fuLoadF(d);
  if (d.st) FUST = d.st; if (d.pos) FUPOS = d.pos;
  if (d.eq && d.eq.top) PS.eq = { hat: d.eq.hat || null, neck: d.eq.neck || null, top: d.eq.top.filter(function (z) { return PKDEF[z]; }), bot: (d.eq.bot || []).filter(function (z) { return PKDEF[z]; }), socks: d.eq.socks || null, shoes: d.eq.shoes || null };
  else fuEqDefault(PS.wear == "winter");
  fuReconcile(); fuEqChanged(); FUICO2 = {};
  fuDropKitchenCups(); FU_KITCHEN_ONLY.forEach(function (z) { delete FUDEFLOC[z]; });
  if (d.s && typeof d.s.mb == "string" && BID[d.s.mb]) FUS.mb = d.s.mb;
  var mid = YOGAMAT[0], away = ["R", "L"].some(function (h) { return PS.hands[h] && PS.hands[h].id == mid; }) || OBJS.some(function (o) { return o.it && o.it.id == mid; }) || Object.keys(FUC).some(function (k) { return fuHas(k, mid); });
  if (FUS.mat == 1 && !FUS.mx) FUS.mat = 0;
  if (away) FUS.mat = 2; else if (FUS.mat == 2) FUS.mat = 0;
  if (FUS.mat == 1) { FUID.mat.b = FUS.mb; FUID.mat.f = FUS.mf; } else fuMatHome();
};
// كل غرض لازم يكون بمكان واحد بالضبط (حاوية، يد، أرض، أو لابسه)
function fuReconcile() {
  var seen = {};
  fuEqAll().forEach(function (id) { seen[id] = 1; });
  ["R", "L"].forEach(function (h) { if (PS.hands[h]) seen[PS.hands[h].id] = 1; });
  OBJS.forEach(function (o) { if (o.it && o.it.id) seen[o.it.id] = 1; });
  Object.keys(FUST).forEach(function (k) { if (FUST[k].stk) FUST[k].stk = FUST[k].stk.filter(function (z) { if (seen[z] || !PKDEF[z]) return false; seen[z] = 1; return true; }); });
  Object.keys(FUC).forEach(function (k) { FUC[k].s.forEach(function (s) { s.slots = s.slots.filter(function (id) { if (!id) return k == "hang" || k == "ndHook"; if (seen[id]) return false; seen[id] = 1; return true; }); }); });
  Object.keys(FUDEFLOC).forEach(function (id) { if (seen[id] || FUGONE[id]) return; var q = FUDEFLOC[id], C = FUC[q[0]]; if (C && C.s[q[1]]) C.s[q[1]].slots.push(id); });
}
// ================= قص الورق والمناديل، الجوارب الفردية، الكومات المرصوصة، حبر الأقلام =================
//   قطع ديناميكية: أي قطعة تنقص بالمقص تصير غرض جديد (id = key#dN) ينحفظ بالحفظ (FUDYN)
//   والأصل اللي انقص ينشال للأبد (FUGONE) عشان ما يرجع للدرج.
var FUGONE = {}, FUDYN = {};
FUS.dynN = 0; FUS.v5 = 1; FUS.lapBat = 100; FUS.lapT = -1;
FUVOL.tissuef = 0.1; FUTILT.tissuef = [-10, 0.8, 1];
fuIt("tissue_n", "tissuef", "منديل", "#fbfbf8", 0, { info: "منديل ورقي ناعم من العلبة. ينقص بالمقص بعد." });
// الأشكال: نص ← ربع (مربع) ← مثلث أو دائرة. vf = نسبة المساحة من الأصل
var FUPIECE = { h: 0.5, q: 0.25, t: 0.125, c: 0.2 };
[["sheet", "sheet", "#fbfaf4", ["نص ورقة", "ربع ورقة (مربع)", "ورقة مثلثة", "ورقة دائرية"]], ["tissue_n", "tissuef", "#fbfbf8", ["نص منديل", "ربع منديل", "منديل مثلث", "منديل دائري"]]].forEach(function (m) {
  ["h", "q", "t", "c"].forEach(function (sh, i) {
    var key = m[0] + "_" + sh; fuIt(key, m[1], m[3][i], m[2], 0, { info: "قطعة مقصوصة. حوافها المقصوصة مو مثالية." });
    PK[key].vf = FUPIECE[sh]; PK[key].pm = m[0]; PK[key].ps = sh;
  });
});
function fuDynMake(id, key) { if (!PK[key]) return; var d = { id: id, item: key, size: 5, fu: 1 }; PKDEF[id] = d; PKDROP[id] = d; d.size = Math.max(2.2, Math.min(7, 1.6 + Math.sqrt(fuVol(id)) * 1.4)); }
function fuDynNew(key) { FUS.dynN = (FUS.dynN || 0) + 1; var id = key + "#d" + FUS.dynN; fuDynMake(id, key); FUDYN[id] = key; return id; }
function fuDynKill(id) { delete FUDYN[id]; delete FUST[id]; delete FUPOS[id]; }
function fuDynRestore(m) { if (!m) return; Object.keys(m).forEach(function (id) { if (!PK[m[id]]) return; FUDYN[id] = m[id]; fuDynMake(id, m[id]); var n = +(id.split("#d")[1]) || 0; if (n > (FUS.dynN || 0)) FUS.dynN = n; }); }
// نقاط شكل القطعة داخل مستطيل الورقة (X,Y,W,H). الحواف الأصلية مستقيمة، والمقصوصة متعرّجة شوي
function fuOrigEdge(a, b, X, Y, W, H) { function on(v, t, s) { return Math.abs(v - t) < 0.01 * s; } return (on(a[0], X, W) && on(b[0], X, W)) || (on(a[0], X + W, W) && on(b[0], X + W, W)) || (on(a[1], Y, H) && on(b[1], Y, H)) || (on(a[1], Y + H, H) && on(b[1], Y + H, H)); }
function fuPiecePoly(st, X, Y, W, H) {
  var c = st.crop, x0 = X + c[0] * W, y0 = Y + c[1] * H, w = c[2] * W, h = c[3] * H, rng = mul(st.jag || 7), amp = Math.max(0.3, Math.min(W, H) / 110), i;
  if (st.shape == "c") {
    var pts = [], r = Math.min(w, h) / 2 * 0.92, cx = x0 + w / 2, cy = y0 + h / 2, n = Math.max(18, Math.round(r * 1.3)), wob = 0, sq = (rng() - 0.5) * 0.1;
    for (i = 0; i < n; i++) { wob = wob * 0.65 + (rng() - 0.5) * 0.09; var a = i / n * 6.2832, rr = r * (1 + wob); pts.push([cx + Math.cos(a) * rr * (1 + sq), cy + Math.sin(a) * rr * (1 - sq)]); }
    return pts;
  }
  var P = [[x0, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0, y0 + h]], out = [];
  if (st.shape == "t") P.splice(st.tri || 0, 1);
  for (i = 0; i < P.length; i++) {
    var a0 = P[i], a1 = P[(i + 1) % P.length]; out.push(a0);
    if (fuOrigEdge(a0, a1, X, Y, W, H)) continue;
    var L = Math.hypot(a1[0] - a0[0], a1[1] - a0[1]), n2 = Math.max(2, Math.floor(L / Math.max(1.4, W / 42))), nx = -(a1[1] - a0[1]) / L, ny = (a1[0] - a0[0]) / L, dr = 0;
    for (var k = 1; k < n2; k++) { dr = dr * 0.7 + (rng() - 0.5) * amp; var t = k / n2; out.push([a0[0] + (a1[0] - a0[0]) * t + nx * dr, a0[1] + (a1[1] - a0[1]) * t + ny * dr]); }
  }
  return out;
}
function fuPath(g, pts) { g.beginPath(); pts.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.closePath(); }
// أيقونة القطعة: نقص رسم الورقة/المنديل على الشكل ونوسّطه
function fuPieceIco(src, k, st) {
  if (k == "crumple" || st.used) return src;
  var R = k == "tissuef" ? [5, 5, 22, 22] : [6, 2, 20, 28], pts = fuPiecePoly(st, R[0], R[1], R[2], R[3]), bx0 = 99, by0 = 99, bx1 = -99, by1 = -99;
  pts.forEach(function (p) { bx0 = Math.min(bx0, p[0]); by0 = Math.min(by0, p[1]); bx1 = Math.max(bx1, p[0]); by1 = Math.max(by1, p[1]); });
  var dx = Math.round(16 - (bx0 + bx1) / 2), dy = Math.round(16 - (by0 + by1) / 2), m = mk(32, 32), g = m.getContext("2d");
  g.translate(dx, dy); fuPath(g, pts); g.fillStyle = "#000"; g.fill(); g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = "source-in"; g.drawImage(src, dx, dy); g.globalCompositeOperation = "source-over";
  return m;
}
// رسم المنديل (مفرود: مربع ناعم بطيات، ومستعمل: مكرمش)
var _fuIco2PaintV5 = fuIco2Paint;
fuIco2Paint = function (g, k, c, c2, rng, st, key) {
  if (k == "tissuef") {
    if (st && st.used) return _fuIco2PaintV5(g, "tissue", "#f2f2ec", c2, rng, st, key);
    fR(g, 5, 5, 22, 22, c); fR(g, 5, 5, 22, 1, "#ffffff"); fR(g, 26, 5, 1, 22, "#e4e4dc"); fR(g, 5, 26, 22, 1, "#dcdcd4");
    fR(g, 15, 5, 1, 22, "#ececE4"); fR(g, 5, 15, 22, 1, "#ececE4");
    for (var i = 0; i < 14; i++) fP(g, 6 + (rng() * 20 | 0), 6 + (rng() * 20 | 0), "#f0f0ea");
    return;
  }
  return _fuIco2PaintV5(g, k, c, c2, rng, st, key);
};
var _fuIconPaintV5 = fuIconPaint;
fuIconPaint = function (g, k, c, c2, rng) { return _fuIconPaintV5(g, k == "tissuef" ? "tissue" : k, c, c2, rng); };
// صورة الغرض باليد = نفس الأيقونة المفصلة
var _plItemImgV5 = plItemImg;
plItemImg = function (id) { var d = PKDEF[id]; if (d && d.fu) return fuIco(id) || _plItemImgV5(id); return _plItemImgV5(id); };
// الأسماء: زوج الجوارب، حبر القلم، منديل مستعمل
var _fuItNameV5 = fuItName;
fuItName = function (id) {
  var n = _fuItNameV5(id), k = fuIK(id), s2 = FUST[id] || {};
  if (k == "socks" && fuStk(id).length) return "زوج " + n;
  if (k == "pen") return n + " (حبر " + Math.ceil(s2.ink == null ? 100 : s2.ink) + "%)";
  if (k == "tissuef" && s2.used) return n + " مستعمل";
  return n;
};
// الدفء: جورب واحد = نص دفا الزوج
var _fuWarmthV5 = fuWarmth;
fuWarmth = function () { return _fuWarmthV5() - (PS.eq.socks && !fuStk(PS.eq.socks).length ? (FUWARM.socks || 1) / 2 : 0); };
// اللبس اللي انشال (لما يلبس شي من اليد): الأول بنفس اليد، الباقي باليد الثانية أو على الأرض
function fuOutsToHands(h, outs) {
  outs.forEach(function (q) {
    var hh = !PS.hands[h] ? h : plFreeHand();
    if (hh) PS.hands[hh] = { key: PKDEF[q].item, id: q };
    else { var b = bAt(player.x, player.y); OBJS.push({ it: PKDROP[q], x: player.x + (Math.random() * 6 - 3), y: player.y + 5, b: b || null, f: b ? player.floor : 0, drop: 1 }); log(fuItName(q) + " طاح على الأرض (يدينك ممتلئة)."); }
  });
  plHudT = 0; plActT = 0;
}

// ---- الجوارب: كل جورب لحاله، 1+2 و3+4… أزواج ----
var FUSOCKK = ["st_sock_w", "st_sock_sky", "st_sock_br", "am_sock_g", "am_sock_b"];
function fuInCt(id) { return Object.keys(FUC).some(function (k) { return fuHas(k, id); }); }
function fuInStk(id) { return Object.keys(FUST).some(function (k) { return FUST[k].stk && FUST[k].stk.indexOf(id) >= 0; }); }
function fuSockPair() {
  FUSOCKK.forEach(function (k) {
    for (var i = 1; PKDEF[k + "#" + (i + 1)]; i += 2) {
      var a = k + "#" + i, b = k + "#" + (i + 1);
      if (fuStk(a).length || fuStk(b).length || fuInStk(a) || fuInStk(b)) continue;
      if (!fuInCt(b) || !(fuInCt(a) || PS.eq.socks == a)) continue;
      fuTakeOut(b); fuSt(a).stk = [b];
    }
  });
}
var _fuInitItemsV5 = fuInitItems;
fuInitItems = function () { _fuInitItemsV5(); fuSockPair(); };
var _fuHandRoomV5 = fuHandRoom; // زوج جوارب ياخذ يد (ما يتكوّم مع زوج ثاني)
fuHandRoom = function (id) {
  if (fuIK(id) != "socks" || !fuStk(id).length) return _fuHandRoomV5(id);
  return ["R", "L"].filter(function (h) { return !PS.hands[h]; }).length;
};

// ---- القص بالمقص ----
function fuCutActs(tid, a) {
  var d = PKDEF[tid], st = FUST[tid] || {}; if (!d || fuStk(tid).length || st.cr == 1 || st.used) return;
  var key = d.item, p = PK[key], sh = p.ps || (key == "sheet" || key == "tissue_n" ? "f" : null); if (!sh) return;
  var nm = fuItName(tid);
  if (sh == "f") a.push(["قص " + nm + " نصين", function () { fuCut(tid, "h"); }]);
  if (sh == "h") a.push(["قص " + nm + " مربعين", function () { fuCut(tid, "q"); }]);
  if (sh == "q") { a.push(["قص " + nm + " مثلثين", function () { fuCut(tid, "t"); }]); a.push(["قص " + nm + " دائرة", function () { fuCut(tid, "c"); }]); }
}
function fuCut(tid, to) {
  var hh = PS.hands.R && PS.hands.R.id == tid ? "R" : (PS.hands.L && PS.hands.L.id == tid ? "L" : null); if (!hh) return;
  var d = PKDEF[tid], key = d.item, m = PK[key].pm || key, st = FUST[tid] || {}, c = st.crop || [0, 0, 1, 1], parts;
  if (to == "h") parts = [[[c[0], c[1], c[2], c[3] / 2], "r"], [[c[0], c[1] + c[3] / 2, c[2], c[3] / 2], "r"]];
  else if (to == "q") parts = [[[c[0], c[1], c[2] / 2, c[3]], "r"], [[c[0] + c[2] / 2, c[1], c[2] / 2, c[3]], "r"]];
  else if (to == "t") parts = [[c, "t", 1], [c, "t", 3]];
  else parts = [[c, "c"]];
  var ids = parts.map(function (q) {
    var id = fuDynNew(m + "_" + to), s2 = fuSt(id);
    s2.crop = q[0].slice(); s2.shape = q[1]; if (q[2]) s2.tri = q[2]; s2.jag = (Math.random() * 1e6) | 0;
    if (st.pg) { s2.pg = {}; Object.keys(st.pg).forEach(function (p2) { s2.pg[p2] = st.pg[p2].slice(); }); }
    if (st.holes) s2.holes = st.holes.map(function (z) { return z.slice(); });
    if (st.cr) s2.cr = st.cr; if (st.rub) s2.rub = st.rub;
    return id;
  });
  if (FUDYN[tid]) fuDynKill(tid); else { FUGONE[tid] = 1; delete FUST[tid]; }
  PS.hands[hh] = { key: PKDEF[ids[0]].item, id: ids[0] };
  if (ids[1]) fuSt(ids[0]).stk = [ids[1]];
  fuSnd("paper"); plAdvance(1); plHudT = 0; plActT = 0;
  var v = fuCalcFmt(_fuVolF(ids[0]));
  log(to == "c" ? "ستيفن قص دائرة (مو مثالية) والزوايا الصغيرة راحت." : "ستيفن قص القطعة لقطعتين (كل وحدة " + v + "). الثنتين بيده فوق بعض.");
}
// ---- المناديل ----
function fuTissueTake(box) {
  var s2 = fuSt(box); if (s2.n == null) s2.n = 60;
  if (s2.n <= 0) { log("علبة المناديل فاضية."); return; }
  var id = fuDynNew("tissue_n"), sh = fuStackHand(id), h = sh ? null : plFreeHand();
  if (!sh && !h) { delete PKDEF[id]; delete PKDROP[id]; fuDynKill(id); FUS.dynN--; log("يدين ستيفن ممتلئة. ما يقدر ياخذ منديل."); return; }
  s2.n--; fuSnd("cloth");
  if (sh) fuStackAdd(sh, id); else { PS.hands[h] = { key: "tissue_n", id: id }; log("ستيفن سحب منديل من العلبة (باقي " + s2.n + ")."); }
  plHudT = 0; plActT = 0;
}
var _fuUseActsV5 = fuUseActs;
fuUseActs = function (h, id, k, st, o, ok, a) {
  _fuUseActsV5(h, id, k, st, o, ok, a);
  if (k == "tissuebox") { var tn = st.n == null ? 60 : st.n; a.push(["خذ منديل (باقي " + tn + ")", function () { fuTissueTake(id); }]); }
  if (k == "tissuef" && !st.used && !fuStk(id).length) a.push(["امسح وجهك بالمنديل", function () { fuSt(id).used = 1; fuSnd("cloth"); plAdvance(1); log("ستيفن مسح وجهه. المنديل صار مستعمل… مكانه الزبالة."); }]);
  if (k == "scissors" && o) fuCutActs(o.id, a);
};

// ---- الكومة: نفس الغرض يترص جنب بعض (أو فوق بعض لو ورق مسطح) بدون رقم ----
var FUFLAT = { sheet: 1, tissuef: 1, paper: 1, photo: 1 };
var FUSTEP = { pen: 4, pencil: 4, ruler: 4, tie: 6, scarf: 8 };
function fuIcoBB(im) {
  if (im._bb) return im._bb;
  var x0 = 99, y0 = 99, x1 = -1, y1 = -1, W = im.width, H = im.height, d;
  try { d = im.getContext("2d").getImageData(0, 0, W, H).data; } catch (e) { d = null; }
  if (d) for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 60) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) { x0 = 7; y0 = 7; x1 = 38; y1 = 38; }
  return (im._bb = { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 });
}
function fuIcoEdge(im, col) { // الجزء الصلب من الأيقونة (بدون الظل) بلون واحد
  im._ed = im._ed || {}; if (im._ed[col]) return im._ed[col];
  var c = mk(im.width, im.height), g = c.getContext("2d"); g.drawImage(im, 0, 0);
  try { var d = g.getImageData(0, 0, c.width, c.height); for (var i = 3; i < d.data.length; i += 4) if (d.data[i] < 200) d.data[i] = 0; g.putImageData(d, 0, 0); } catch (e) {}
  g.globalCompositeOperation = "source-in"; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height);
  return (im._ed[col] = c);
}
var FUNOGROUP = { book: 1, notebook: 1, paper: 1 };
function fuGroupKey(id) { var s2 = FUST[id] || {}; if (FUNOGROUP[fuIK(id)] || (s2.pg && Object.keys(s2.pg).length) || (s2.holes && s2.holes.length)) return "1|" + id; return PKDEF[id].item + "|" + (s2.cr == 1 ? "c" : "") + (s2.used ? "u" : "") + (fuStk(id).length ? (s2.stp ? "s" + id : "p") : ""); }
fuFreeLayout = function (sec, r) {
  var groups = [], byK = {};
  sec.slots.forEach(function (id) { if (!id || !PKDEF[id]) return; var k = fuGroupKey(id); if (!byK[k]) { byK[k] = { ids: [] }; groups.push(byK[k]); } byK[k].ids.push(id); });
  groups.forEach(function (gq) {
    var id0 = gq.ids[gq.ids.length - 1], im = fuIco(id0), bb = im ? fuIcoBB(im) : { x: 7, y: 7, w: 32, h: 32 }, k = fuIK(id0), n = gq.ids.length;
    gq.bb = bb; gq.flat = !!FUFLAT[k] && (FUST[id0] || {}).cr != 1;
    if (gq.flat) { gq.dz = n > 1 ? Math.min(0.9, 16 / n) : 0; gq.w = bb.w; gq.h = Math.round(bb.h + (n - 1) * gq.dz); }
    else {
      var stp = FUSTEP[k] || Math.max(3, bb.w - 1), per = Math.min(n, Math.max(1, Math.floor((r[2] - bb.w) / stp) + 1)), rows = Math.ceil(n / per);
      gq.step = stp; gq.per = per; gq.rs = Math.max(4, Math.round(bb.h * 0.55)); gq.w = (per - 1) * stp + bb.w; gq.h = (rows - 1) * gq.rs + bb.h;
    }
    gq.fp = null; gq.ids.forEach(function (z) { if (FUPOS[z]) gq.fp = FUPOS[z]; });
  });
  var x = r[0] + 2, rowsL = [], cur = [], rowH = 0;
  groups.forEach(function (gq) {
    if (gq.fp) return;
    if (cur.length && x + gq.w > r[0] + r[2]) { rowsL.push({ g: cur, h: rowH }); cur = []; x = r[0] + 2; rowH = 0; }
    gq.x0 = x; cur.push(gq); x += gq.w + 2; rowH = Math.max(rowH, gq.h);
  });
  if (cur.length) rowsL.push({ g: cur, h: rowH });
  var tot = 0; rowsL.forEach(function (q) { tot += q.h; });
  var last = rowsL.length ? rowsL[rowsL.length - 1].h : 0, f = tot > r[3] && rowsL.length > 1 ? Math.max(0.3, (r[3] - last) / (tot - last)) : 1, y = r[1] + 1;
  rowsL.forEach(function (q) { q.g.forEach(function (gq) { gq.y0 = y + q.h - gq.h; }); y += q.h * f; });
  groups.forEach(function (gq) {
    if (!gq.fp) return;
    gq.x0 = Math.max(r[0], Math.min(r[0] + r[2] - gq.w, gq.fp[0] - gq.w / 2)); gq.y0 = Math.max(r[1], Math.min(r[1] + r[3] - gq.h, gq.fp[1] - gq.h / 2));
  });
  return groups.sort(function (a, b) { return (a.y0 + a.h) - (b.y0 + b.h); });
};
function fuDrawGroup(g, gq) {
  var bb = gq.bb, n = gq.ids.length;
  function at(id, lx, ly) { var im = fuIco(id); if (im) g.drawImage(im, Math.round(lx - bb.x), Math.round(ly - bb.y)); }
  if (gq.flat) { // رزمة: الظل مرة وحدة تحت، وحواف الأوراق فاتحة، والورقة اللي فوق كاملة
    if (n == 1) { at(gq.ids[0], gq.x0, gq.y0); return; }
    var top = fuIco(gq.ids[n - 1]); if (!top) return;
    var H = (n - 1) * gq.dz, ox = Math.round(gq.x0 - bb.x), oy = Math.round(gq.y0 - bb.y);
    g.drawImage(top, ox, Math.round(oy + H));
    var e1 = fuIcoEdge(top, "#dedad0"), e2 = fuIcoEdge(top, "#c4c0b4");
    for (var i = 1; i < n - 1; i++) g.drawImage(i % 4 == 0 ? e2 : e1, ox, Math.round(oy + H - i * gq.dz));
    g.drawImage(top, ox, oy); return;
  }
  for (var j = 0; j < n; j++) at(gq.ids[j], gq.x0 + (j % gq.per) * gq.step, gq.y0 + Math.floor(j / gq.per) * gq.rs);
}
var _fuDrawSecV5 = fuDrawSec;
fuDrawSec = function (g, C, sec, si, q) {
  if (q.lay != "free") return _fuDrawSecV5(g, C, sec, si, q);
  if (C.scene == "bag" && !fuSt(C.item).open) return; // الشنطة مسكّرة: ما يبان اللي داخلها
  fuFreeLayout(sec, q.r).forEach(function (gq) {
    fuDrawGroup(g, gq);
    fuHit(gq.x0 - 2, gq.y0 - 2, gq.w + 4, gq.h + 4, { id: gq.ids[gq.ids.length - 1], ids: gq.ids, ct: C.id, si: si });
  });
};

// ---- نافذة الكمية: لو بيدك من نفس الغرض تسألك ترجّع ولا تاخذ، وبعدين الكمية ----
function fuRetHands(id, ct, si) {
  var sec = FUC[ct] && FUC[ct].s[si];
  return ["R", "L"].filter(function (hh) { var it = PS.hands[hh]; return it && it.id != id && fuSameKind(it.id, id) && !(FUST[it.id] || {}).stp && (!sec || fuAccept(sec, it.id)); });
}
function fuRetCount(hs2) { var n = 0; hs2.forEach(function (hh) { var id = PS.hands[hh].id; n += fuIK(id) == "socks" ? 1 : 1 + fuStk(id).length; }); return n; }
function fuReturnN(ct, si, hs2, n) {
  var C = FUC[ct], sec = C.s[si], done = 0, full = false;
  hs2.forEach(function (hh) {
    while (done < n && !full && PS.hands[hh]) {
      var it = PS.hands[hh], t = FUST[it.id], z = fuIK(it.id) != "socks" && t && t.stk && t.stk.length ? t.stk[t.stk.length - 1] : it.id;
      if (fuUsed(C) + fuVol(z) > fuCap(C) + 0.001) { full = true; break; }
      if (z == it.id) PS.hands[hh] = null; else t.stk.pop();
      sec.slots.push(z); delete FUPOS[z]; done++;
    }
  });
  fuAfter(ct); plHudT = 0; plActT = 0;
  if (done) { fuSnd(FUWEAR[fuK(sec.slots[sec.slots.length - 1])] ? "cloth" : "paper"); log("ستيفن رجّع " + done + " لـ" + C.n + "." + (full ? " (ما في مساحة لأكثر)" : "")); }
  else log("ما في مساحة: " + C.n + ".");
}
function fuQtyBar(html) {
  var old = document.getElementById("fuqty"); if (old) old.remove();
  var box = document.createElement("div"); box.id = "fuqty"; box.className = "fuqty"; box.innerHTML = html; document.body.appendChild(box); return box;
}
function fuQtyImg(id) { var im = fuIco(id); return im ? '<img src="' + im.toDataURL() + '">' : ""; }
function fuQtyBox(h, ids, ret) {
  var hs2 = ret ? fuRetHands(ids[0], h.ct, h.si) : null, room = ret ? fuRetCount(hs2) : Math.min(ids.length, fuHandRoom(ids[0]));
  if (room <= 0) { log(ret ? "ما بيدك شي منه." : (fuHVol(ids[0]) > HANDMAX ? "كبير مرة، ما ينشال." : "يدين ستيفن ما فيها مكان (كل يد " + HANDCAP + ").")); return; }
  var n = 1, box = fuQtyBar(fuQtyImg(ids[0]) + '<div class="fuqt"><b>' + fuItName(ids[0]) + '</b><span>' + (ret ? "كم ترجّع؟ (بيدك " + room + ")" : "كم تاخذ؟ (موجود " + ids.length + " · يدك تشيل " + room + ")") + '</span></div>' +
    '<button data-q="-">−</button><b class="fuqn">1</b><button data-q="+">+</button><button data-q="max">الكل</button><button data-q="ok" class="ok">' + (ret ? "رجّع" : "خذ") + '</button><button data-q="x" class="x">✕</button>');
  var nb = box.querySelector(".fuqn");
  box.onclick = function (ev) {
    var q = ev.target.getAttribute && ev.target.getAttribute("data-q"); if (!q) return;
    if (q == "-") n = Math.max(1, n - 1); else if (q == "+") n = Math.min(room, n + 1); else if (q == "max") n = room;
    else if (q == "x") { box.remove(); return; }
    else if (q == "ok") {
      box.remove();
      if (ret) fuReturnN(h.ct, h.si, fuRetHands(ids[0], h.ct, h.si), n);
      else { var got = 0; for (var i = ids.length - 1; i >= 0 && got < n; i--) { if (fuHas(h.ct, ids[i]) && fuTakeId(h.ct, h.si, ids[i])) got++; else break; } }
      buildMenu("fu"); return;
    }
    fuSnd("key"); nb.textContent = n;
  };
}
fuQty = function (h) {
  var ids = h.ids ? h.ids.slice() : [h.id], hs2 = fuRetHands(ids[ids.length - 1], h.ct, h.si);
  if (!hs2.length) { if (ids.length == 1) { fuTakeId(h.ct, h.si, ids[0]); buildMenu("fu"); } else fuQtyBox(h, ids, false); return; }
  var box = fuQtyBar(fuQtyImg(ids[0]) + '<div class="fuqt"><b>' + fuItName(ids[0]) + '</b><span>بيدك منه ' + fuRetCount(hs2) + ' وهنا ' + ids.length + '. ترجّع ولا تاخذ؟</span></div>' +
    '<button data-q="ret" class="ok">↩ رجّع</button><button data-q="take" class="ok">✋ خذ</button><button data-q="x" class="x">✕</button>');
  box.onclick = function (ev) {
    var q = ev.target.getAttribute && ev.target.getAttribute("data-q"); if (!q) return;
    box.remove(); if (q == "x") return;
    fuSnd("key"); fuQtyBox(h, ids, q == "ret");
  };
};

// ---- الأغراض على الأرض: المسها وستيفن ياخذها (ولو يدينه ممتلئة يسألك وش يرمي) ----
function plGroundAt(x, y) {
  var best = null, bd = 1e9;
  OBJS.forEach(function (o) {
    if (!o.it.item || (o.b && !plObjShown(o))) return; var im = plObjImg(o); if (!im) return;
    var r = plObjRect(o, im), m = 1.5;
    if (x < r.x - m || x > r.x + r.w + m || y < r.y - m || y > r.y + r.h + m) return;
    var d = Math.hypot(o.x - x, o.y - r.h / 2 - y); if (d < bd) { bd = d; best = o; }
  });
  return best;
}
function plGroundNear(o) { var pb = bAt(player.x, player.y); if ((o.b || null) !== (pb || null) || (o.b && o.f !== player.floor)) return false; return Math.hypot(o.x - player.x, o.y - 2 - player.y) < 13; }
function plTapPick(o) {
  var id = o.it.id;
  if (id && PKDEF[id] && PKDEF[id].fu && fuStackHand(id)) { plPick(o); return; }
  if (plFreeHand() || (id && PKDEF[id] && PKDEF[id].fu && fuHVol(id) > HANDMAX)) { plPick(o); return; }
  var nm = PKDEF[id] && PKDEF[id].fu ? fuItName(id) : (PK[o.it.item] ? PK[o.it.item].name : "");
  var box = fuQtyBar('<div class="fuqt"><b>' + nm + '</b><span>يدينك ممتلئة. وش ترمي عشان تاخذه؟</span></div>');
  ["R", "L"].forEach(function (h) {
    var it = PS.hands[h]; if (!it) return; var im = plItemImg(it.id), b = document.createElement("button"); b.className = "sw";
    b.innerHTML = (im ? '<img src="' + plCrop(im).url + '">' : "") + "<span>" + (h == "R" ? "ارمِ اليمنى: " : "ارمِ اليسرى: ") + plItemName(it) + "</span>";
    b.onclick = function () { box.remove(); if (OBJS.indexOf(o) < 0 || !plGroundNear(o)) { log("الغرض بعيد الحين."); return; } plDrop(h); plPick(o); };
    box.appendChild(b);
  });
  var x = document.createElement("button"); x.className = "x"; x.textContent = "✕"; x.onclick = function () { box.remove(); }; box.appendChild(x);
}
if (PKDEF[YOGAMAT[0]]) PKDEF[YOGAMAT[0]].size = 9;

// ---- إغلاق أي نافذة بلمس أي مكان برّاها ----
ov.addEventListener("click", function (ev) { if (ev.target === ov) closeMenu(); });

// ---- بطارية لابتوب أمير: تخلص وقت انقطاع الكهرباء، وتنشحن لما ترجع ----
var _fuTickV5 = fuTick;
fuTick = function (dt) {
  _fuTickV5(dt);
  var m = absMin(); if (FUS.lapT < 0 || FUS.lapT > m || m - FUS.lapT > 600) FUS.lapT = m;
  var dm = m - FUS.lapT; if (dm < 1) return; FUS.lapT = m;
  if (!fuPower()) { if (FUS.lap) { FUS.lapBat = Math.max(0, FUS.lapBat - dm * 0.8); if (FUS.lapBat <= 0) { FUS.lap = 0; log("لابتوب أمير انطفى: البطارية خلصت."); } } }
  else FUS.lapBat = Math.min(100, FUS.lapBat + dm * 1.2);
};
var _fuSceneActV5 = fuSceneAct;
fuSceneAct = function (C, a) {
  if (a == "screenA" && !FUS.lap && !fuPower() && FUS.lapBat <= 1) { log("الكهرباء مقطوعة وبطارية اللابتوب خالصة."); return; }
  if (a == "screenA" && !FUS.lap && !fuPower()) log("الكهرباء مقطوعة… اللابتوب شغال على البطارية (" + Math.round(FUS.lapBat) + "%).");
  return _fuSceneActV5(C, a);
};

// ---- الورق المقصوص بنافذة الكتابة: نعرض القطعة بس (والباقي مقصوص) ----
function fuPaperCrop(P, st, el) {
  P.ox = 0; P.oy = 0; if (!st.crop) return;
  var pts = fuPiecePoly(st, 0, 0, FUPW, FUPH), x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  pts.forEach(function (p) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); });
  x0 = Math.max(0, Math.floor(x0) - 3); y0 = Math.max(0, Math.floor(y0) - 3); x1 = Math.min(FUPW, Math.ceil(x1) + 3); y1 = Math.min(FUPH, Math.ceil(y1) + 3);
  P.ox = x0; P.oy = y0; el.width = x1 - x0; el.height = y1 - y0;
  el.style.height = "min(" + Math.round(el.height * 1.6) + "px, calc(100vh - 150px))"; // القطعة الصغيرة تنعرض أكبر شوي
}
function fuPaperMask(g, st) {
  if (!st.crop) return;
  var pts = fuPiecePoly(st, 0, 0, FUPW, FUPH); g.beginPath(); g.rect(-4, -4, FUPW + 8, FUPH + 8);
  pts.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.closePath();
  g.fillStyle = "#262a3a"; g.fill("evenodd");
}

// ---- ترقية الحفظ القديم ----
var _fuSaveV5 = fuSave;
fuSave = function () { var s = _fuSaveV5(); s.dyn = FUDYN; s.gone = Object.keys(FUGONE); return s; };
var _fuLoadV5 = fuLoad;
fuLoad = function (d) {
  if (!d) return;
  fuDynRestore(d.dyn); (d.gone || []).forEach(function (z) { FUGONE[z] = 1; });
  _fuLoadV5(d);
  if (!(d.s && d.s.v5)) {
    FUS.cup = 0; // الكوب فاضي: يتعبّى من حوض المطبخ (لاحقًا)
    // ملابس ستيفن الداخلية كانت بقسم أمير بالدرج الثاني
    var S0 = FUC.drs2.s[0], S1 = FUC.drs2.s[1];
    S1.slots.slice().forEach(function (z) { if (z && z.indexOf("st_") == 0) { S1.slots.splice(S1.slots.indexOf(z), 1); S0.slots.push(z); delete FUPOS[z]; } });
    S0.slots.slice().forEach(function (z) { if (z && z.indexOf("am_") == 0) { S0.slots.splice(S0.slots.indexOf(z), 1); S1.slots.push(z); delete FUPOS[z]; } });
    fuSockPair(); fuReconcile(); FUS.v5 = 1; FSPR = {}; FUICO2 = {};
  }
};
// ================= جسد ستيفن (من اللوربوك) ووحدات اللوحة =================
var PL_BODY = { kg: 53, cm: 177 };
//   الطاقة بالكيلوجول (طاقة العضلات السريعة)، الجوع بالسعرات المخزّنة، النعاس بساعات الصحو الباقية،
//   الحمام بكمية البول بالمثانة، العطش بماء الجسم المتاح، والدم بحجمه (حوالي 70 مل لكل كغ)
function plUnit(k, v) {
  if (k == "energy") return Math.round(v * 6) + " kJ";
  if (k == "hunger") return Math.round(v * 22) + " kcal";
  if (k == "sleep") return (v * 0.18).toFixed(1) + " h";
  if (k == "bladder") return Math.round((100 - v) * 4.5) + " ml";
  if (k == "thirst") return Math.round(v * PL_BODY.kg * 0.35) + " ml";
  if (k == "blood") return (v / 100 * PL_BODY.kg * 0.07).toFixed(2) + " L";
  return Math.round(v);
}

// ================= النوم: جودة النوم تحدد كم ينام ومتى يصحى =================
//   ينام بس لو نعسان (النعاس 30% أو أقل) أو بالليل (9 بالليل لين 6 الصبح).
//   جودة عالية = يكتفي بنوم أقل ويصحى قبل المنبه. جودة سيئة = يحتاج نوم أطول، وممكن يسكّت المنبه ويصحى تعبان.
var PL_SEQ = null;
function plNightNow() { var t = Math.floor(clockMin) % 1440; return t >= 21 * 60 || t < 6 * 60; }
function plCanSleep() { return PS.sleep <= 30 || plNightNow(); }
function plSleepQual() {
  var q = 1, why = [], good = [];
  function add(v, txt) { if (v > 0.005) { q -= v; why.push([v, txt]); } }
  var bq = fuSleepQ(); add(1 - bq, !player.fuBed ? "مو على سرير" : "السرير ناقصه وسادة أو غطاء");
  // الأنوار والشاشات بالغرفة
  var lit = 0;
  if (fuLit("ceil")) { add(0.16, "لمبة السقف شغالة"); lit++; }
  if (fuLit("lampS")) { add(0.08, "مصباح ستيفن شغال"); lit++; }
  if (fuLit("lampA")) { add(0.08, "مصباح أمير شغال"); lit++; }
  if (fuLit("night")) { add(0.03, "المصباح الليلي شغال"); lit++; }
  if (FUS.pc && fuPower()) { add(0.05, "شاشة الحاسوب شغالة"); lit++; }
  if (FUS.lap) { add(0.07, "لابتوب أمير شغال (ضوء وصوت مروحة)"); lit++; }
  var t = Math.floor(clockMin) % 1440;
  if (t > 7 * 60 && t < 18 * 60 && FUS.curtain) add(0.06, "الستارة مفتوحة والشمس داخلة");
  if (!lit) good.push("كل الأنوار مطفية");
  // الجسد
  if (PS.energy >= 45) good.push("جسمه مو منهك"); else add((45 - PS.energy) / 45 * 0.12, "جسمه منهك");
  add(Math.max(0, 50 - PS.hunger) / 50 * 0.12, "جوعان");
  add(Math.max(0, 50 - PS.thirst) / 50 * 0.1, "عطشان");
  add(Math.max(0, 45 - PS.bladder) / 45 * 0.14, "يحتاج الحمام");
  add(Math.min(1, plPain() / 60) * 0.2, "يتألم");
  add(Math.min(1, Math.max(0, PS.hr - 85) / 50) * 0.1, "قلبه يدق بسرعة");
  add(PS.cold * 0.15, "بردان"); add(PS.heat * 0.12, "حران");
  // الجو والضجة
  add(wxIs("thunder") * 0.07, "رعد برا");
  // يوغا قبل النوم بشوي تهدّي الجسم
  if (PS.yogaT && absMin() - PS.yogaT < 60) { q += 0.06; good.push("سوّى يوغا قبل النوم"); }
  if (PS.thirst >= 50 && PS.hunger >= 50 && PS.bladder >= 45) good.push("مرتاح (مو جوعان ولا عطشان ولا يحتاج الحمام)");
  q = Math.max(0.15, Math.min(1, q));
  why.sort(function (a, b) { return b[0] - a[0]; });
  return { q: q, why: why.map(function (z) { return z[1]; }), good: good.filter(function (z) { return z; }) };
}
plSleepPlan = function () {
  var Q = plSleepQual(), q = Q.q, rate = 8 + 5 * q; // كم يرجع من شريط النعاس بالساعة
  var deficit = Math.max(8, 100 - PS.sleep), nat = deficit / rate * 60 + (Math.random() * 20 - 10);
  nat = Math.round(Math.max(20, Math.min(14 * 60, nat)));
  var dur = nat, why = null, early = false, snooze = 0;
  PL_WAKERS.forEach(function (f) {
    var w = f(0, dur); if (!w || w.at <= 5 || w.at >= dur) return;
    dur = Math.round(w.at); why = w.why || null;
  });
  if (why) {
    // نوم سيئ: ممكن يسكّت المنبه ويرجع ينام
    if (q < 0.55 && Math.random() < (0.55 - q) * 1.8) { snooze = Math.round(10 + Math.random() * 35); dur = Math.min(nat, dur + snooze); }
  } else if (nat < 14 * 60) early = true;
  return { mins: dur, nat: nat, q: q, Q: Q, why: why, early: early, snooze: snooze, rate: rate };
};
plSleep = function () {
  var P = plSleepPlan(), mins = P.mins, hrs = mins / 60, q = P.q;
  player.asleep = true;
  PS.hunger = pClamp(PS.hunger - PRATE.hunger * mins * 0.45);
  PS.thirst = pClamp(PS.thirst - PRATE.thirst * mins * 0.45);
  PS.bladder = pClamp(PS.bladder - PRATE.bladder * mins * 0.4);
  PS.sleep = pClamp(PS.sleep + hrs * P.rate);
  PS.pant = 0;
  PS.energy = Math.min(plEnergyCap(), pClamp(PS.energy + hrs * 30 * (0.4 + 0.6 * q)));
  plAdvance(mins);
  var h = Math.floor(mins / 60), m = mins % 60;
  var hs = h == 1 ? "ساعة" : h == 2 ? "ساعتين" : h > 2 && h < 11 ? h + " ساعات" : h ? h + " ساعة" : "";
  var ds = hs + (h && m ? " و" : "") + (m == 1 ? "دقيقة" : m == 2 ? "دقيقتين" : m > 2 && m < 11 ? m + " دقائق" : m ? m + " دقيقة" : "");
  var ql = q >= 0.85 ? "ممتازة" : q >= 0.65 ? "جيدة" : q >= 0.45 ? "متوسطة" : "سيئة";
  var tired = PS.sleep < 60;
  var tail = P.early ? "، صحى لحاله قبل المنبه وهو مرتاح." : (P.snooze ? " (" + P.why + "، بس سكّته ورجع نام " + P.snooze + " دقيقة)" : (P.why ? " (" + P.why + ")" : ""));
  log("ستيفن نام " + ds + " وصحى الساعة " + fmtTime() + tail + " · جودة النوم: " + ql + "." + (tired ? " صحى تعبان، النوم ما كفاه." : ""));
  if (P.Q.why.length) log("اللي خرّب نومه: " + P.Q.why.slice(0, 3).join("، ") + ".");
  else if (P.Q.good.length) log("ساعده ينام: " + P.Q.good.slice(0, 3).join("، ") + ".");
};
// زر النوم: الشاشة تسوّد تدريجيًا، وبعد 3 ثواني يصحى وهو بالسرير (ما ينزل منه)
function plSleepStart() {
  if (PL_SEQ) return;
  if (!player.fuBed) { log("ستيفن لازم يكون على السرير عشان ينام."); return; }
  if (!plCanSleep()) { log("ستيفن مو نعسان (النعاس " + Math.round(PS.sleep) + "%). ينام لما ينزل النعاس لـ30% أو بالليل من 9."); return; }
  var bed = player.fuBed, t0 = performance.now(), wasP = paused, slept = false;
  PL_SEQ = { t0: t0 }; paused = true; joyV.x = 0; joyV.y = 0;
  function step() {
    var e = (performance.now() - t0) / 1000;
    PS.sleepFx = e < 1.4 ? e / 1.4 : (e < 3 ? 1 : Math.max(0, 1 - (e - 3) / 1.2));
    if (e >= 1.4 && !slept) {
      slept = true; plSleep();
      if (!player.fuBed && bed && FUID[bed.o.id]) fuBedLie(player, bed.o, bed.q.how, bed.q.cov); // يبقى بالسرير
    }
    if (e < 4.2) { requestAnimationFrame(step); return; }
    PS.sleepFx = 0; PL_SEQ = null; paused = wasP && ov.className == "show"; plHudT = 0; plActT = 0;
  }
  requestAnimationFrame(step);
}
var _plTickV6 = plTick;
plTick = function (dt, moved) { _plTickV6(dt, moved); if (player.pose == "yoga") PS.yogaT = absMin(); };
// ======================================================================
// ================= غرفة نادين (s4، الدور الأول: الداخل x 10–70، y 100–140) =================
// ======================================================================
//   من اللوربوك: جدران وردية فاتحة هادئة، أرضية خشب بني دافئ، سجادة دائرية بيضاء ناعمة من الصوف،
//   سرير بإطار أبيض وشراشف قطن وردية بورود ولحاف منفوخ ووسائد على شكل حيوانات (الجدار الشمالي)،
//   نافذة غربية تطل على شارع الخبز بستارة بيضاء شفافة تتطاير، وتحتها رف خشبي صغير فيه دمى يدوية،
//   مكتب خشبي صغير على الجدار الشرقي (مصباح على شكل أرنب، دفتر الرسائل، أقلام ملونة، علبة معدنية للشرائط والملصقات)،
//   خزانة بيضاء على الجدار الجنوبي جنب الباب (فساتين بسيطة، مراييل المدرسة، ملابس يومية ملونة)،
//   وخلف الباب حقيبة المدرسة الوردية ودبدوب صغير. ريحة الغرفة: عطر أطفال وزهور.
//   نادين: 13 سنة (الصف الثامن)، 150 سم و42 كغ، تحب القصص الخيالية ورسم الأزهار، وتكره الظلام الدامس والعناكب والخناقات.
FUS.ndCeil = 0; FUS.ndLamp = 0; FUS.ndNight = 1; FUS.ndCur = 0; FUS.ndWin = 1; FUS.v6 = 1;
var NDW = "#f6f3ee", NDIT = {};
// ---- الخزانة البيضاء ----
NDIT.hang = [].concat(
  fuIt("nd_dress_pink", "dress", "فستان قطني وردي بسيط (نادين)", "#f2a6c0", 1, { kind: "dress", c2: "#ffffff", info: "فستان قطن خفيف بأكمام قصيرة وياقة بيضاء. مقاس نادين (150 سم)." }),
  fuIt("nd_dress_flow", "dress", "فستان أبيض بورود صغيرة (نادين)", "#f8f4ee", 1, { kind: "dress", c2: "#e86a9a", info: "فستانها المفضل للمناسبات البسيطة." }),
  fuIt("nd_dress_yel", "dress", "فستان أصفر فاتح (نادين)", "#f6e08a", 1, { kind: "dress", c2: "#ffffff" }),
  fuIt("nd_dress_sky", "dress", "فستان سماوي بياقة بيضاء (نادين)", "#a8d4f0", 1, { kind: "dress", c2: "#ffffff" }),
  fuIt("nd_pina", "pinafore", "مريلة المدرسة الكحلية (نادين)", "#2e3a66", 2, { kind: "pinafore", c2: "#f4f2ea", info: "مريلة الصف الثامن، تنلبس فوق قميص المدرسة الأبيض." }),
  fuIt("nd_schshirt", "shirt", "قميص المدرسة الأبيض (نادين)", NDW, 2)
);
NDIT.fold = [].concat(
  fuIt("nd_tee_pink", "tee", "تيشيرت وردي (نادين)", "#f6a8c4", 1),
  fuIt("nd_tee_yel", "tee", "تيشيرت أصفر بفراشة (نادين)", "#f6d860", 1),
  fuIt("nd_tee_mint", "tee", "تيشيرت نعناعي (نادين)", "#a8e0c8", 1),
  fuIt("nd_sw_lilac", "sweater", "كنزة ليلكية (نادين)", "#c8a8e0", 1),
  fuIt("nd_cardi", "sweater", "سترة صوف بيضاء (نادين)", NDW, 1),
  fuIt("nd_jeans", "pants", "جينز أزرق فاتح (نادين)", "#8aaad8", 1),
  fuIt("nd_leg", "pants", "بنطال قطني وردي (نادين)", "#f0b0c8", 1)
);
NDIT.drw = [].concat(
  fuIt("nd_sock_w", "socks", "جورب أبيض بكشكش (نادين)", NDW, 4),
  fuIt("nd_sock_pk", "socks", "جورب وردي (نادين)", "#f6b0c8", 4),
  fuIt("nd_pj", "pajama", "بيجاما وردية بأرانب (نادين)", "#f6c0d4", 1, { c2: "#ffffff" }),
  fuIt("nd_pj2", "pajama", "بيجاما صفراء بنجوم (نادين)", "#f8e8a0", 1, { c2: "#f0c040" })
);
NDIT.shoes = [].concat(
  fuIt("nd_shoe", "shoe", "حذاء المدرسة الأسود (نادين)", "#26262c", 1),
  fuIt("nd_sneak", "sneaker", "حذاء رياضي وردي (نادين)", "#f6b8cc", 1, { c2: "#ffffff" }),
  fuIt("nd_sandal", "sandal", "صندل أبيض (نادين)", "#f4f0e8", 1)
);
NDIT.top = [].concat(
  fuIt("nd_sachet", "sachet", "كيس لافندر مجفف", "#b8a0d8", 1, { c2: "#7a5aa8", info: "كيس قماش صغير فيه زهور لافندر مجففة، يعطّر الملابس. منه ريحة الزهور بالغرفة." }),
  fuIt("nd_scarf", "scarf", "وشاح صوف وردي (نادين)", "#f0a0b8", 1),
  fuIt("nd_blanket", "blanket", "بطانية صوف شتوية (نادين)", "#f4d8e0", 1, { kind: "blanket", c2: "#ffffff", info: "بطانية الشتاء، مطوية فوق بالخزانة لين يبرد الجو." })
);
// ---- المكتب الخشبي الصغير ----
NDIT.desk = [].concat(
  fuIt("nd_letters", "notebook", "دفتر الرسائل (نادين)", "#c8a8e0", 1, { c2: "#ffffff", info: "دفتر نادين الخاص. تكتب فيه رسائل ما ترسلها أبدًا، ورسمت على غلافه أزهار." }),
  fuIt("nd_pen_pk", "pen", "قلم ملوّن وردي (نادين)", "#f06aa0", 1),
  fuIt("nd_pen_pu", "pen", "قلم ملوّن بنفسجي (نادين)", "#9a5ad8", 1),
  fuIt("nd_pen_gr", "pen", "قلم ملوّن أخضر (نادين)", "#3ab85a", 1),
  fuIt("nd_pen_or", "pen", "قلم ملوّن برتقالي (نادين)", "#f08a2a", 1),
  fuIt("nd_pen_bl", "pen", "قلم ملوّن سماوي (نادين)", "#4aa8e8", 1),
  fuIt("nd_pen_ye", "pen", "قلم ملوّن أصفر (نادين)", "#f0c830", 1),
  fuIt("nd_tin", "tin", "علبة معدنية للشرائط والملصقات (نادين)", "#a8d8e0", 1, { c2: "#f4b8cc", info: "علبة بسكويت قديمة صارت علبة كنوز: شرائط شعر وملصقات." }),
  fuIt("nd_perfume", "perfume", "عطر أطفال برائحة الزهور (نادين)", "#f8d0e0", 1, { c2: "#f07aa8", info: "بخاخ صغير ريحته زهور ناعمة. هذي ريحة غرفة نادين." }),
  fuIt("nd_bk1", "book", "رواية خيالية: أليس في بلاد العجائب", "#7ab8e0", 1, { c2: "#f8e8a0", kind: "book" }),
  fuIt("nd_bk2", "book", "رواية خيالية: ساحر أوز العجيب", "#5aa86a", 1, { c2: "#f0d050", kind: "book" }),
  fuIt("nd_bk3", "book", "رواية خيالية: بيتر بان", "#e8a040", 1, { c2: "#fff4d8", kind: "book" })
);
var NDTIN = [].concat(
  fuIt("nd_rib_pk", "ribbon", "شريطة شعر وردية (نادين)", "#f06aa0", 2),
  fuIt("nd_rib_w", "ribbon", "شريطة شعر بيضاء (نادين)", NDW, 1),
  fuIt("nd_rib_r", "ribbon", "شريطة مخملية حمراء (نادين)", "#c8283a", 1),
  fuIt("nd_stk_star", "stickers", "ورقة ملصقات نجوم", "#f8f4e8", 1, { c2: "#f0c030", info: "24 ملصق. كل ملصق تلصقه ينقص من الورقة." }),
  fuIt("nd_stk_heart", "stickers", "ورقة ملصقات قلوب", "#f8f4e8", 1, { c2: "#e84a7a", info: "24 ملصق. كل ملصق تلصقه ينقص من الورقة." }),
  fuIt("nd_stk_anim", "stickers", "ورقة ملصقات حيوانات", "#f8f4e8", 1, { c2: "#b8845a", info: "24 ملصق. كل ملصق تلصقه ينقص من الورقة." })
);
// ---- رف الدمى تحت النافذة ----
NDIT.shelf = [].concat(
  fuIt("nd_doll1", "doll", "دمية قماش بضفيرتين (مصنوعة يدويًا)", "#e8c49c", 1, { c2: "#2a1e18", info: "دمية قماش مخيطة باليد، بضفيرتين سود مثل شعر نادين وفستان وردي. الغرز باينة." }),
  fuIt("nd_doll2", "doll", "دمية صوف بفستان أزرق (مصنوعة يدويًا)", "#f4dcc0", 1, { c2: "#c89a5a", info: "دمية صوف محبوكة، شعرها خيوط صفرا وفستانها أزرق." }),
  fuIt("nd_doll3", "doll", "أرنب قماش محشو (مصنوع يدويًا)", "#f4f0ec", 1, { c2: "#f4b8cc", info: "أرنب قماش أبيض بآذان طويلة، محشو قطن ومخيط بخيط وردي." })
);
var NDDOLL = { nd_doll1: ["#f2a6c0", "braid"], nd_doll2: ["#6a9ad8", "curl"], nd_doll3: ["#a8d4f0", "bunny"] };
// ---- خلف الباب ----
NDIT.hook = [].concat(
  fuIt("nd_bag", "backpack", "حقيبة المدرسة الوردية (نادين)", "#f08ab0", 1, { info: "حقيبة ظهر وردية فيها كتب الصف الثامن." }),
  fuIt("nd_teddy", "teddy", "دبدوب صغير (نادين)", "#c8946a", 1, { c2: "#f4d8c0", info: "دبدوب صغير معلّق خلف الباب. فروه خفيف من كثر الحضن." })
);
var NDBAG = [].concat(
  fuIt("nd_sch_math", "book", "كتاب مدرسي: رياضيات الصف الثامن", "#d8643a", 1, { c2: "#f4ead0", kind: "book" }),
  fuIt("nd_sch_sci", "book", "كتاب مدرسي: علوم الصف الثامن", "#3a9a6a", 1, { c2: "#f4ead0", kind: "book" }),
  fuIt("nd_sch_en", "book", "كتاب مدرسي: اللغة الإنجليزية للصف الثامن", "#3a6ac8", 1, { c2: "#f4ead0", kind: "book" }),
  fuIt("nd_nb_sch", "notebook", "دفتر المدرسة (نادين)", "#f8c8d8", 1, { c2: "#ffffff", info: "دفتر مدرسي رسمت نادين على غلافه أزهار بالأقلام الملونة." }),
  fuIt("nd_pcase", "pcase", "مقلمة قماش وردية (نادين)", "#f4a8c4", 1, { c2: "#ffffff" })
);
var NDPC = [].concat(
  fuIt("nd_pencil", "pencil", "قلم رصاص وردي (نادين)", "#f8c8dc", 2, { c2: "#f06aa0", info: "قلم رصاص وردي بممحاة. كل ما بريته قصر." }),
  fuIt("nd_eraser", "eraser", "مساحة على شكل فراولة (نادين)", "#e84a5a", 1, { c2: "#5ab84a" })
);
// ---- السرير ----
NDIT.bed = {
  pw: [].concat(
    fuIt("nd_pil_bun", "apillow", "وسادة على شكل أرنب (نادين)", "#faf6f2", 1, { kind: "pillow", c2: "#f4b8cc" }),
    fuIt("nd_pil_cat", "apillow", "وسادة على شكل قطة (نادين)", "#f6c8d8", 1, { kind: "pillow", c2: "#e88aa8" }),
    fuIt("nd_pil_bear", "apillow", "وسادة على شكل دب (نادين)", "#d8a878", 1, { kind: "pillow", c2: "#f4dcc0" })),
  duvet: fuIt("nd_duvet", "duvet", "لحاف وردي منفوخ بورود (نادين)", "#f4b8cc", 1, { kind: "blanket", c2: "#ffffff", info: "لحاف قطن منفوخ ومريح، عليه ورود صغيرة." })
};
var NDPIL = { nd_pil_bun: "bun", nd_pil_cat: "cat", nd_pil_bear: "bear" };
NDIT.under = [].concat(
  fuIt("nd_drawbox", "shoebox", "صندوق رسومات قديمة (نادين)", "#f4d0dc", 1, { c2: "#ffffff" }),
  fuIt("nd_slip", "sandal", "شبشب منزلي وردي (نادين)", "#f6b8cc", 1)
);
var NDDRAW = fuIt("nd_draw", "drawing", "رسمة أزهار قديمة (نادين)", "#fbfaf4", 4, { info: "رسمة بالألوان الشمعية من لما كانت نادين أصغر." });

// ---- الحاويات ----
fuCt("ndBed", "سرير نادين", [["الوسائد", "pillow", NDIT.bed.pw, 3], ["الغطاء", "blanket", NDIT.bed.duvet, 1], ["عند القدمين", "blanket", [], 1], ["تحت السرير", null, NDIT.under, 5]]);
fuCt("ndWard", "خزانة نادين البيضاء", [["معلّق", "wear", NDIT.hang, 10], ["مطوي على الرف", "wear", NDIT.fold, 9], ["الدرج: جوارب وبيجامات", "wear", NDIT.drw, 12], ["الأحذية", "shoe", NDIT.shoes, 4], ["الرف العلوي", null, NDIT.top, 4]]);
fuCt("ndDesk", "مكتب نادين", [["سطح المكتب", null, NDIT.desk, 16]]);
fuCt("ndShelf", "رف الدمى تحت النافذة", [["الرف", null, NDIT.shelf, 5]]);
fuCt("ndHook", "العلّاقة خلف الباب", [["العلّاقة", null, NDIT.hook, 3]]);
fuCt("ndSill", "عتبة نافذة نادين", [["العتبة", null, [], 3]]);
FUICT.nd_bag = { scene: "bag", cap: 20, bp: 1, def: NDBAG };
FUICT.nd_pcase = { scene: "box", cap: 4, def: NDPC };
FUICT.nd_tin = { scene: "box", cap: 3, def: NDTIN };
FUICT.nd_drawbox = { scene: "box", cap: 6, def: NDDRAW };
FUSOCKK.push("nd_sock_w", "nd_sock_pk");
function ndPencilInit() { NDPC.slice(0, 2).forEach(function (id, i) { var s = fuSt(id); s.len = i ? 9.5 : 12.5; s.lead = i ? 0.4 : 0.8; }); }
ndPencilInit();

// ---- أحجام وأنواع الأغراض الجديدة ----
Object.assign(FUVOL, { dress: 2, pinafore: 2, apillow: 3, doll: 1.5, teddy: 3, ribbon: 0.1, stickers: 0.1, perfume: 0.6, sachet: 0.4, tin: 2.5, pcase: 2.5, drawing: 0.2 });
Object.assign(FUTILT, { dress: [-6, 0.8, 2], pinafore: [-6, 0.8, 2], apillow: [-10, 0.8, 4], doll: [-4, 0.95, 2], teddy: [-4, 0.95, 3], ribbon: [-10, 0.85, 1], stickers: [-12, 0.8, 1],
  perfume: [-6, 1, 0], sachet: [-8, 0.95, 2], tin: [-10, 0.85, 3], pcase: [-12, 0.85, 2], drawing: [-10, 0.76, 1] });
FUWEAR.dress = 1; FUWEAR.pinafore = 1; FUTOPK.dress = 1; FUTOPK.pinafore = 1; FURANK.dress = 2; FURANK.pinafore = 3; FUWARM.dress = 2; FUWARM.pinafore = 1.5;
FUFLAT.drawing = 1; FUNOGROUP.drawing = 1; FUPAPERK.drawing = 1;
Object.keys(PKDEF).forEach(function (id) { var d = PKDEF[id]; if (d.fu && String(d.item).indexOf("nd_") == 0) d.size = Math.max(2.2, Math.min(7, 1.6 + Math.sqrt(fuVol(id)) * 1.4)); });

// ---- الأثاث ----
fuAdd({ id: "ndBed", kind: "bed", n: "سرير نادين", x: 10.4, y: 100.6, w: 16, d: 9, H: 6.5, head: "W", wood: 1, wc: "#f2eee8", sheet: "#f6cad8", flor: 1, ct: "ndBed", mh: 3, cap: 1 });
fuAdd({ id: "ndShelf", kind: "dollshelf", n: "رف الدمى الخشبي", x: 10.2, y: 115, w: 4, d: 12, H: 4.5, pad: [0, 0, 3.5], ct: "ndShelf" });
fuAdd({ id: "ndRug", kind: "rug", n: "سجادة الصوف البيضاء", x: 27, y: 110.5, w: 22, d: 14, H: 0, flat: 1, rc: ["#d8d4cc", "#f6f4f0", "#e8e4de", "#ffffff", "#dedad2", "#e4e0da"] });
fuAdd({ id: "ndDesk", kind: "ndesk", n: "مكتب نادين", x: 63, y: 101.2, w: 7, d: 13, H: 5, pad: [0, 0, 2], ct: "ndDesk" });
fuAdd({ id: "ndChair", kind: "chair", n: "كرسي نادين", x: 56.5, y: 105, w: 5, d: 5, H: 8.5, col: "#f4c0d0", frame: "#ece6dc", seat: 1, hit: true, flip: 1, face: "E" });
fuAdd({ id: "ndWard", kind: "ndward", n: "خزانة نادين البيضاء", x: 30.5, y: 100.4, w: 13, d: 7, H: 15, ct: "ndWard" });
fuAdd({ id: "ndHook", kind: "ndhook", n: "العلّاقة خلف الباب", x: 67.6, y: 121, w: 2.4, d: 4.6, H: 10, ct: "ndHook", hit: false, near: [58, 116, 10, 12] });
fuAdd({ id: "ndWin", kind: "ndwin", n: "نافذة نادين (شارع الخبز)", x: 0, y: 100, w: 10, d: 30, H: 0, wall: "W", ct: "ndSill", near: [10, 98, 10, 34] });
fuAdd({ id: "ndNight", kind: "ndnight", n: "المصباح الليلي", x: 28, y: 96, w: 2, d: 3, H: 0, wall: "N", sy: 100, near: [26, 100, 7, 6] });
fuAdd({ id: "ndCeil", kind: "ceil", n: "لمبة سقف نادين", x: 35, y: 111, w: 5, d: 5, H: 0, wall: "C", lk: "ndCeil" });
fuAdd({ id: "ndSwitch", kind: "switch", n: "مفتاح نور غرفة نادين", x: 58.6, y: 133, w: 1.6, d: 0, H: 0, wall: "S", sy: 150.5, lk: "ndCeil", near: [54, 118, 12, 20] });
function fuBedIds() { return FU.filter(function (o) { return o.kind == "bed"; }).map(function (o) { return o.id; }); }
function fuRoomK(e) {
  var b = bAt(e.x, e.y); if (!b || b.id != "s4" || Math.min(e.floor, b.fl - 1) != 1) return "";
  var c = Math.floor((e.x - b.x) / CS), r = Math.floor((e.y - b.y) / CS), li = b.ri[1][r * b.w + c]; return li >= 0 ? b.lv[1][li].k : "";
}
function fuInNd(e) { return fuRoomK(e) == "nadine"; }

// ---------- الرسم ----------
// المكتب: مصباح الأرنب عند الجدار، والأغراض كل وحدة بمكانها (الأقلام الملونة مع بعض والكتب فوق بعض)
function fuPaintNdDesk(o, g, rng) {
  var P = o.pad[2] * FR, W = o.w * FR, D = o.d * FR, HH = o.H * FR, wd = "#a8744a", all = FUC.ndDesk.s[0].slots.filter(function (z) { return z; });
  fWood(g, 0, P, W, D, wd, rng, 0); fR(g, 0, P, W, 1, shade(wd, 0.25)); fR(g, W - 1, P, 1, D, shade(wd, -0.12)); fR(g, 0, P, 1, D, shade(wd, 0.12));
  for (var y = P + 11; y < P + D; y += 13) fR(g, 0, y, W, 1, shade(wd, -0.06));
  fP(g, 4, P + 31, shade(wd, -0.3)); fP(g, 5, P + 31, shade(wd, -0.25)); fP(g, 6, P + 32, shade(wd, -0.2)); // خدش
  fP(g, 3, P + D - 5, "#9a5ad8"); fP(g, 4, P + D - 6, "#9a5ad8"); fP(g, 5, P + D - 5, "#9a5ad8"); fP(g, 4, P + D - 5, "#f0c830"); // وردة صغيرة رسمتها نادين على المكتب
  fWood(g, 0, P + D, W, 3, shade(wd, -0.12), rng); fR(g, 0, P + D, W, 1, shade(wd, 0.2));
  fR(g, 1, P + D + 3, 3, HH - 3, shade(wd, -0.35)); fR(g, W - 4, P + D + 3, 3, HH - 3, shade(wd, -0.35)); fR(g, 4, P + D + 3, W - 8, 2, shade(wd, -0.5));
  // مصباح الأرنب (أبيض، الأذنين ورديات من جوا)
  var on = fuLit("ndLamp"), lx = W - 9, ly = P + 6, bc = on ? "#fff4d8" : "#ecebe6";
  fEl(g, lx, ly + 5, 4, 2, "#e4e0d8"); fR(g, lx - 1, ly + 2, 2, 3, "#d8d4cc");
  fR(g, lx - 3, ly - 7, 2, 5, bc); fR(g, lx + 1, ly - 7, 2, 5, bc); fR(g, lx - 2.5, ly - 6, 1, 3, "#f4b8cc"); fR(g, lx + 1.5, ly - 6, 1, 3, "#f4b8cc");
  fEl(g, lx, ly, 4, 3.4, bc); fP(g, lx - 2, ly - 1, "#4a3a3a"); fP(g, lx + 1, ly - 1, "#4a3a3a"); fP(g, lx - 0.5, ly + 1, "#f08aa8");
  fEl(g, lx, ly + 2.5, 2, 1, on ? "#ffe070" : "#a8a6a0");
  // الأغراض
  var spots = [[2, P + 13, 10], [15, P + 14, 9], [2, P + 25, 10], [15, P + 26, 9], [3, P + 37, 9], [15, P + 38, 8], [2, P + 2, 8], [9, P + 44, 7]], si = 0, done = {};
  all.forEach(function (id) {
    var k = fuIK(id);
    if (k == "pen" || k == "book") {
      if (done[k]) return; done[k] = 1; var p = spots[si++ % spots.length], L = all.filter(function (z) { return fuIK(z) == k; });
      if (k == "pen") L.forEach(function (z, i) { fLine(g, p[0] + i, p[1] + 8, p[0] + 3 + i, p[1] + 1, fuCol(z)); fP(g, p[0] + i, p[1] + 8, "#e8e8e0"); });
      else L.forEach(function (z, i) { var bc2 = fuCol(z), yy = p[1] + 6 - i * 2; fR(g, p[0], yy, 10, 5, bc2); fR(g, p[0], yy, 10, 1, shade(bc2, 0.25)); fR(g, p[0] + 9, yy + 1, 1, 4, "#f4ecd8"); fR(g, p[0], yy + 4, 10, 1, shade(bc2, -0.3)); });
      return;
    }
    var q = spots[si++ % spots.length], cc = fuCol(id), x = q[0], yq = q[1];
    if (k == "notebook") { fR(g, x, yq, 9, 10, cc); fR(g, x, yq, 1, 10, "#c8c8d0"); fP(g, x + 3, yq + 3, "#ffffff"); fP(g, x + 6, yq + 5, "#f06aa0"); fP(g, x + 4, yq + 7, "#f8e070"); fR(g, x, yq + 9, 9, 1, shade(cc, -0.3)); }
    else if (k == "tin") { fR(g, x, yq + 1, 9, 7, cc); fR(g, x, yq + 1, 9, 2, shade(cc, 0.3)); fR(g, x + 3, yq + 4, 3, 2, fuCol2(id)); fR(g, x, yq + 7, 9, 1, shade(cc, -0.3)); }
    else if (k == "perfume") { fR(g, x + 2, yq + 3, 5, 6, cc); fR(g, x + 3, yq + 1, 3, 2, "#e8e8e0"); fP(g, x + 3, yq + 4, "#ffffff"); fR(g, x + 2, yq + 6, 5, 1, fuCol2(id)); }
    else g.drawImage(fuIcon(PKDEF[id].item), x, yq, q[2], q[2]);
  });
}
// الخزانة البيضاء (على الجدار الجنوبي: يبان سطحها فوق الجدار، والباقي يبان لما ستيفن يكون وراها)
function fuPaintNdWard(o, g, rng) {
  var W = o.w * FR, D = o.d * FR, HH = o.H * FR, wc = "#f4f1ec";
  fR(g, 0, 0, W, D, "#f8f6f2"); fR(g, 0, 0, W, 2, "#ffffff"); fR(g, W - 2, 0, 2, D, "#dcd6cc"); fR(g, 0, D - 2, W, 2, "#d4cec4");
  for (var i = 0; i < 8; i++) fP(g, rng() * W, rng() * D, "#e4ded4"); // غبار خفيف فوق
  fR(g, 6, 5, 14, 9, "#f6d0dc"); fR(g, 6, 5, 14, 1, "#ffe4ec"); fR(g, 6, 13, 14, 1, "#d8a8b8"); // صندوق كرتون وردي فوق الخزانة
  fR(g, 0, D, W, HH, shade(wc, -0.04)); fR(g, 0, D, W, 2, "#ffffff"); fR(g, 0, D + HH - 4, W, 4, "#c8c0b4");
  fR(g, 3, D + 4, W / 2 - 4, HH - 10, shade(wc, -0.07)); fR(g, W / 2 + 1, D + 4, W / 2 - 4, HH - 10, shade(wc, -0.07)); fR(g, W / 2 - 1, D + 3, 2, HH - 8, "#d4cec4");
  fEl(g, W / 2 - 4, D + HH / 2, 1.5, 1.5, "#c8a050"); fEl(g, W / 2 + 4, D + HH / 2, 1.5, 1.5, "#c8a050");
  fR(g, 9, D + 14, 3, 3, "#f06aa0"); fP(g, 9, D + 14, "#ffffff"); fR(g, W - 14, D + 22, 4, 3, "#f0c830"); // ملصقات على الباب
  fR(g, 5, D + HH - 6, 6, 1, "#b8b0a4"); fR(g, W - 12, D + HH - 7, 4, 1, "#b8b0a4"); // خدوش عند الأرض
}
// دمية (تنرسم واقفة) — s = المقياس
function fuDollPaint(g, cx, by, key, skin, hair, s) {
  var D = NDDOLL[key] || ["#f2a6c0", "braid"], dr = D[0];
  function R(x, y, w, h, cc) { fR(g, cx + x * s, by + y * s, Math.max(1, w * s), Math.max(1, h * s), cc); }
  function E(x, y, rx, ry, cc) { fEl(g, cx + x * s, by + y * s, rx * s, ry * s, cc); }
  if (D[1] == "bunny") {
    E(0, -4, 4, 4, skin); E(0, -9, 3, 2.6, skin); R(-3, -15, 2, 6, skin); R(1, -15, 2, 6, skin); R(-2.5, -14, 1, 4, hair); R(1.5, -14, 1, 4, hair);
    R(-1.5, -10, 1, 1, "#2a2a30"); R(0.5, -10, 1, 1, "#2a2a30"); R(-0.5, -8.5, 1, 1, hair); R(-2, -6, 4, 1, dr); R(-4, -2, 1, 1, shade(skin, -0.2)); R(2, -5, 1, 1, shade(skin, -0.2));
    return;
  }
  E(0, -3, 4.5, 3.5, dr); R(-2, -7, 4, 4, dr); R(-2, -7, 4, 1, shade(dr, 0.2));
  R(-4, -6, 2, 1, skin); R(2, -6, 2, 1, skin);
  E(0, -9.5, 2.7, 2.7, skin);
  if (D[1] == "braid") { R(-3, -12.5, 6, 2, hair); R(-3.5, -11, 1, 6, hair); R(2.5, -11, 1, 6, hair); R(-3.5, -5.5, 1, 1, "#f06aa0"); R(2.5, -5.5, 1, 1, "#f06aa0"); }
  else { E(0, -11.5, 3.3, 1.8, hair); R(-3.5, -11, 1, 3, hair); R(2.5, -11, 1, 3, hair); }
  R(-1.2, -10, 1, 1, "#2a2a30"); R(0.6, -10, 1, 1, "#2a2a30"); R(-0.5, -8.4, 1, 1, "#e88a9a");
  R(-1, -2, 1, 1, shade(dr, -0.3)); R(1, -4, 1, 1, shade(dr, -0.3));
  R(-2, 0, 1, 1, shade(skin, -0.25)); R(1, 0, 1, 1, shade(skin, -0.25));
}
// رف الدمى الخشبي الصغير (واقف على الجدار الغربي تحت النافذة)
function fuPaintDollShelf(o, g, rng) {
  var P = o.pad[2] * FR, W = o.w * FR, D = o.d * FR, HH = o.H * FR, wd = "#b07a4a", sl = FUC.ndShelf.s[0].slots.filter(function (z) { return z; });
  fWood(g, 0, P, W, D, shade(wd, 0.12), rng, 1); fR(g, 0, P, W, 1, shade(wd, 0.35)); fR(g, W - 1, P, 1, D, shade(wd, -0.15)); fR(g, 0, P, 1, D, shade(wd, 0.2));
  fWood(g, 0, P + D, W, HH, wd, rng); fR(g, 0, P + D, W, 1, shade(wd, 0.3)); fR(g, 2, P + D + 3, W - 4, HH - 7, shade(wd, -0.3)); fR(g, 2, P + D + 3, W - 4, 1, shade(wd, -0.45));
  fR(g, 0, P + D + HH - 2, W, 2, shade(wd, -0.4));
  var n = sl.length, step = n > 1 ? (D - 10) / (n - 1) : 0;
  sl.forEach(function (id, i) {
    var by = P + 6 + i * step + (n == 1 ? D / 2 - 6 : 0), key = PKDEF[id].item;
    if (fuIK(id) == "doll") fuDollPaint(g, W / 2, by, key, fuCol(id), fuCol2(id), 1);
    else g.drawImage(fuIcon(key), W / 2 - 5, by - 9, 10, 10);
  });
}
// العلّاقة خلف الباب: لوح خشب صغير بخطافات، والحقيبة الوردية والدبدوب معلقين
function fuPaintNdHook(o, g, rng) {
  var W = o.w * FR, D = o.d * FR, HH = o.H * FR, sl = FUC.ndHook.s[0].slots;
  fR(g, W - 3, 0, 3, D + 6, "#c8a070"); fR(g, W - 3, 0, 1, D + 6, "#e0c090"); fR(g, W - 1, 0, 1, D + 6, "#8a6a40");
  for (var h = 0; h < 3; h++) fR(g, W - 5, 1 + h * 6, 3, 1, "#c8a050");
  sl.forEach(function (id, i) {
    if (!id) return; var k = fuIK(id), cc = fuCol(id), y = 2 + i * 6;
    if (k == "backpack" || k == "bag") { fR(g, W - 6, y, 1, 3, shade(cc, -0.3)); fR(g, 0, y + 3, W - 3, 14, cc); fR(g, 0, y + 3, W - 3, 2, shade(cc, 0.2)); fR(g, 1, y + 9, W - 5, 5, shade(cc, -0.1)); fR(g, 1, y + 9, W - 5, 1, shade(cc, 0.15)); fP(g, 3, y + 11, "#ffffff"); fR(g, 0, y + 16, W - 3, 1, shade(cc, -0.35)); }
    else if (k == "teddy") { fR(g, W - 6, y, 1, 2, "#8a6a4a"); fEl(g, 4, y + 5, 3, 2.6, cc); fEl(g, 2, y + 3, 1.2, 1.2, cc); fEl(g, 6, y + 3, 1.2, 1.2, cc); fEl(g, 4, y + 10, 3.4, 3.4, cc); fP(g, 3, y + 5, "#2a2018"); fP(g, 5, y + 5, "#2a2018"); fR(g, 2, y + 7, 4, 1, "#f06aa0"); fEl(g, 4, y + 6, 1, 0.8, fuCol2(id)); }
    else g.drawImage(fuIcon(PKDEF[id].item), 0, y + 2, 8, 8);
  });
}
// النافذة الغربية: ستارة بيضاء شفافة (تتطاير لو النافذة مفتوحة)، والعتبة جهة الغرفة
function fuPaintNdWin(o, g, rng, fl) {
  var W = o.w * FR, D = o.d * FR, op = FUS.ndWin, cur = FUS.ndCur, GW = W - 9;
  fR(g, GW, 0, 9, D, "#f6f4ee"); fR(g, GW, 0, 9, 1, "#ffffff"); fR(g, W - 1, 0, 1, D, "#c8c4b8"); fR(g, GW, 0, 1, D, "#d8d4c8");
  fR(g, 0, 0, GW, D, "#bfe0f2"); for (var s = 6; s < D; s += 11) fR(g, 2, s, GW - 4, 1, "#d8eef8");
  fR(g, 0, 0, GW, 2, "#f2f0ea"); fR(g, 0, D - 2, GW, 2, "#f2f0ea"); fR(g, 0, D / 2 - 1, GW, 2, "#f2f0ea");
  if (op) { fR(g, 2, 3, GW - 4, D / 2 - 5, "#a2d0ea"); fR(g, GW - 3, 3, 2, D / 2 - 5, "#f2f0ea"); } // الضلفة الشمالية مفتوحة
  fR(g, GW + 1, D / 2 - 4, 2, op ? 2 : 5, "#c8ccd4"); if (op) fR(g, GW + 1, D / 2 - 4, 5, 2, "#c8ccd4"); // المقبض
  if (!cur) {
    for (var y = 0; y < D; y++) {
      var b = op ? Math.round((Math.sin(y / 9 + fl * 1.57) + 1) * 1.6) : 0, c = (y % 7 < 3) ? "#f4f8fa" : "#e2eef4";
      fR(g, 1, y, GW - 2 + b, 1, c); fP(g, GW - 2 + b, y, "#ffffff");
    }
  } else {
    [[0, 16], [D - 16, 16]].forEach(function (q) { for (var y2 = q[0]; y2 < q[0] + q[1]; y2++) fR(g, 1, y2, GW - 2, 1, (y2 % 4 < 2) ? "#f8fafb" : "#e4eef4"); });
    fR(g, 1, 13, GW - 1, 2, "#f4b8cc"); fR(g, 1, D - 15, GW - 1, 2, "#f4b8cc"); // رباط الستارة
  }
  var sp = FUC.ndSill.s[0].slots;
  sp.forEach(function (id, i) { if (id) g.drawImage(fuIcon(PKDEF[id].item), GW, D - 40 + i * 11, 9, 9); });
}
// المصباح الليلي (بالفيش على الجدار جنب السرير): هلال صغير
function fuPaintNdNight(o, g) {
  var on = fuLit("ndNight");
  fR(g, 0, 0, 8, 12, "#f4f2ea"); fR(g, 0, 0, 8, 1, "#ffffff"); fR(g, 0, 11, 8, 1, "#c8c4b8");
  fEl(g, 4, 5.5, 3, 3, on ? "#ffe070" : "#dcd8cc"); fEl(g, 5.3, 4.3, 2.4, 2.4, "#f4f2ea");
  if (on) { fP(g, 2, 4, "#fff8d8"); fP(g, 6, 9, "#ffe8a0"); }
  fR(g, 3, 9, 2, 1, "#a8a498");
}
// وسادة الحيوان على السرير (من فوق): الآذان جهة الراس + العيون
function fuAniPil(g, x, y, w, h, id) {
  var t = NDPIL[PKDEF[id].item] || "bun", c = fuCol(id), c2 = fuCol2(id), cy = Math.round(y + h / 2);
  if (t == "bun") { fR(g, x - 3, cy - 3, 4, 2, c); fR(g, x - 3, cy + 1, 4, 2, c); fR(g, x - 2, cy - 3, 2, 1, c2); fR(g, x - 2, cy + 2, 2, 1, c2); }
  else if (t == "cat") { fR(g, x - 1, cy - 4, 2, 2, c); fR(g, x - 1, cy + 2, 2, 2, c); fP(g, x - 2, cy - 4, c); fP(g, x - 2, cy + 3, c); fP(g, x - 1, cy - 3, c2); fP(g, x - 1, cy + 2, c2); }
  else { fEl(g, x, cy - 3, 1.6, 1.6, c); fEl(g, x, cy + 3, 1.6, 1.6, c); fP(g, x, cy - 3, c2); fP(g, x, cy + 3, c2); }
  fP(g, x + 4, cy - 1, "#3a3036"); fP(g, x + 4, cy + 1, "#3a3036"); fP(g, x + 6, cy, shade(c2, -0.2));
}
var _fuDrawRaw0ND = fuDrawRaw0;
fuDrawRaw0 = function (o) {
  var bx = fuBX(o), by = fuBY(o), x = bx + o.x - o.pad[0], y = by + o.y - o.H - o.pad[2], wU = o.w + o.pad[0] + o.pad[1], hU = o.d + o.H + o.pad[2], c = null;
  function sl(ct) { return FUC[ct].s.map(function (s) { return s.slots.join(","); }).join("|"); }
  switch (o.kind) {
    case "ndesk": c = fuSprite(o, sl("ndDesk") + fuLit("ndLamp"), function (g, r) { fuPaintNdDesk(o, g, r); }, wU, hU); break;
    case "ndward": c = fuSprite(o, "w", function (g, r) { fuPaintNdWard(o, g, r); }, wU, hU); break;
    case "dollshelf": c = fuSprite(o, sl("ndShelf"), function (g, r) { fuPaintDollShelf(o, g, r); }, wU, hU); break;
    case "ndhook": c = fuSprite(o, sl("ndHook"), function (g, r) { fuPaintNdHook(o, g, r); }, wU, hU + 1.5); break;
    case "ndwin":
      var fl = FUS.ndWin && !FUS.ndCur ? Math.floor(performance.now() / 320) % 4 : 0;
      c = fuSprite(o, FUS.ndCur + ":" + FUS.ndWin + ":" + fl + ":" + sl("ndSill"), function (g, r) { fuPaintNdWin(o, g, r, fl); }, o.w, o.d); y = by + o.y - WALLH * AR; break;
    case "ndnight": c = fuSprite(o, "n" + fuLit("ndNight"), function (g) { fuPaintNdNight(o, g); }, o.w, o.d); y = by + o.y; break;
    case "ceil":
      if (!o.lk) break;
      c = fuSprite(o, "c" + fuLit(o.lk), function (g, r) { fuPaintCeil(o, g, r); }, o.w, o.d); ctx.globalAlpha = 0.55; fuBlit(c, bx + o.x, by + o.y); ctx.globalAlpha = 1; return;
    case "switch": if (!o.lk) break; c = fuSprite(o, "s" + FUS[o.lk], function (g) { fuPaintSwitch(o, g); }, 2, 2.5); y = by + o.y; break;
  }
  if (!c) { _fuDrawRaw0ND(o); return; }
  if (!o.flat && !o.wall) { ctx.fillStyle = "rgba(0,0,0,0.16)"; ctx.fillRect(bx + o.x - 1.2, by + o.y + 0.6, o.w, o.d); }
  fuBlit(c, x, y);
  if (showReds && o.hit) { ctx.strokeStyle = "rgba(255,40,40,0.9)"; ctx.lineWidth = 0.4; ctx.strokeRect(bx + o.x, by + o.y, o.w, o.d); }
};
var _fuPaintChairND = fuPaintChair;
fuPaintChair = function (o, g, rng) { if (!o.flip) return _fuPaintChairND(o, g, rng); g.save(); g.translate(o.w * FR, 0); g.scale(-1, 1); _fuPaintChairND(o, g, rng); g.restore(); };

// ---------- أيقونات الأغراض الجديدة ----------
var NDK = { dress: 1, pinafore: 1, apillow: 1, doll: 1, teddy: 1, ribbon: 1, stickers: 1, perfume: 1, sachet: 1, tin: 1, pcase: 1, drawing: 1 };
var _fuIconPaintND = fuIconPaint;
fuIconPaint = function (g, k, c, c2, rng) {
  if (!NDK[k]) return _fuIconPaintND(g, k, c, c2, rng);
  var d = shade(c, -0.22), l = shade(c, 0.18);
  function R(x, y, w, h, cc) { fR(g, x, y, w, h, cc); } function P(x, y, cc) { fP(g, x, y, cc); }
  if (k == "dress" || k == "pinafore") {
    if (k == "pinafore") { R(3, 1, 10, 4, c2); R(6, 0, 4, 2, c2); } else { R(3, 2, 2, 3, c); R(11, 2, 2, 3, c); }
    R(5, 1, 6, 5, c); for (var y = 6; y < 15; y++) { var w = 2 + ((y - 6) * 0.6 | 0); R(8 - w, y, w * 2, 1, c); P(8 - w, y, l); }
    R(3, 14, 10, 1, d); R(5, 6, 6, 1, d); if (k == "pinafore") R(6, 9, 4, 2, d);
  } else if (k == "apillow") { R(2, 5, 12, 9, c); R(3, 4, 10, 1, c); R(2, 13, 12, 1, d); R(4, 1, 2, 4, c); R(10, 1, 2, 4, c); P(5, 2, c2); P(11, 2, c2); P(5, 8, "#3a3036"); P(10, 8, "#3a3036"); P(7, 10, c2); P(8, 10, c2); }
  else if (k == "doll") fuDollPaint(g, 8, 15, "", c, c2, 1);
  else if (k == "teddy") { fEl(g, 8, 11, 4, 4, c); fEl(g, 8, 5, 3.5, 3, c); fEl(g, 5, 2.5, 1.5, 1.5, c); fEl(g, 11, 2.5, 1.5, 1.5, c); fEl(g, 8, 6, 1.5, 1, c2); P(7, 4, "#2a2018"); P(9, 4, "#2a2018"); R(6, 8, 4, 1, "#f06aa0"); }
  else if (k == "ribbon") { fEl(g, 4, 7, 3.5, 2.5, c); fEl(g, 12, 7, 3.5, 2.5, c); R(7, 5, 2, 4, d); R(6, 9, 1, 5, c); R(9, 9, 1, 5, c); P(3, 6, l); P(11, 6, l); }
  else if (k == "stickers") { R(3, 2, 10, 12, c); R(3, 2, 10, 1, "#ffffff"); for (var i = 0; i < 9; i++) R(4 + (i % 3) * 3, 4 + (i / 3 | 0) * 3, 2, 2, c2); }
  else if (k == "perfume") { R(5, 6, 6, 8, "#f4f0f4"); R(5, 9, 6, 5, c2); R(6, 3, 4, 3, "#e8e8e0"); R(7, 1, 2, 2, "#c8c8c0"); P(6, 7, "#ffffff"); }
  else if (k == "sachet") { fEl(g, 8, 10, 5, 4.5, c); R(6, 4, 4, 3, c); R(5, 6, 6, 1, "#f4f0e8"); P(7, 2, c2); P(9, 1, c2); P(8, 3, "#5a8a4a"); }
  else if (k == "tin") { R(2, 5, 12, 8, c); R(2, 4, 12, 2, shade(c, 0.2)); R(2, 6, 12, 1, d); P(7, 9, c2); P(8, 9, c2); P(7, 10, c2); R(2, 12, 12, 1, d); }
  else if (k == "pcase") { R(1, 6, 14, 6, c); R(2, 5, 12, 1, c); R(1, 8, 14, 1, "#c8c8d0"); R(12, 7, 2, 3, "#d8d8e0"); P(4, 10, c2); }
  else if (k == "drawing") { R(3, 1, 10, 14, c); R(3, 1, 10, 1, "#ffffff"); R(5, 8, 1, 5, "#4aa84a"); R(10, 7, 1, 6, "#4aa84a"); fEl(g, 5.5, 7, 1.6, 1.6, "#e84a5a"); fEl(g, 10.5, 6, 1.6, 1.6, "#9a5ad8"); P(11, 2, "#f8d040"); R(3, 13, 10, 1, "#6ac85a"); }
};
var _fuIco2PaintND = fuIco2Paint;
fuIco2Paint = function (g, k, c, c2, rng, st, key) {
  if (!NDK[k]) return _fuIco2PaintND(g, k, c, c2, rng, st, key);
  st = st || {};
  var d = shade(c, -0.2), dd = shade(c, -0.38), l = shade(c, 0.16);
  function R(x, y, w, h, cc) { fR(g, x, y, w, h, cc); } function P(x, y, cc) { fP(g, x, y, cc); } function E(x, y, rx, ry, cc) { fEl(g, x, y, rx, ry, cc); }
  if (k == "dress" || k == "pinafore") {
    if (k == "pinafore") { R(5, 4, 22, 9, c2); R(5, 11, 4, 2, shade(c2, -0.15)); R(23, 11, 4, 2, shade(c2, -0.15)); }
    else { R(6, 5, 5, 5, c); R(21, 5, 5, 5, c); R(6, 9, 5, 1, d); R(21, 9, 5, 1, d); }
    R(10, 3, 12, 10, c); R(11, 4, 2, 7, l);
    if (k == "pinafore") { R(13, 2, 6, 4, c2); P(14, 5, shade(c2, -0.3)); P(17, 5, shade(c2, -0.3)); } else E(16, 3.5, 3, 1.5, key == "nd_dress_flow" ? d : c2);
    R(10, 12, 12, 1, d);
    for (var y = 13; y < 29; y++) { var w2 = 6 + Math.round((y - 13) * 0.6); R(16 - w2, y, w2 * 2, 1, c); P(16 - w2, y, l); P(15 + w2, y, d); }
    R(6, 28, 20, 1, dd); for (var f = 0; f < 3; f++) R(11 + f * 5, 16, 1, 11, shade(c, -0.07));
    if (key == "nd_dress_flow") for (var q = 0; q < 16; q++) { var fx = 8 + (rng() * 16 | 0), fy = 5 + (rng() * 22 | 0); P(fx, fy, c2); P(fx + 1, fy, "#f8e070"); }
    if (k == "pinafore") { R(13, 18, 6, 5, d); R(13, 18, 6, 1, l); }
  } else if (k == "apillow") {
    var t = NDPIL[key] || "bun";
    if (t == "bun") { R(9, 0, 4, 11, c); R(19, 0, 4, 11, c); R(10, 1, 2, 8, c2); R(20, 1, 2, 8, c2); }
    else if (t == "cat") { for (var i = 0; i < 6; i++) { R(8 + (i >> 1), 3 + i, 1 + i, 1, c); R(23 - (i >> 1) - i, 3 + i, 1 + i, 1, c); } P(10, 7, c2); P(21, 7, c2); }
    else { E(9, 8, 4, 4, c); E(23, 8, 4, 4, c); E(9, 8, 2, 2, c2); E(23, 8, 2, 2, c2); }
    E(16, 18, 13, 10, c); E(15, 16, 10, 6, shade(c, 0.06)); R(11, 16, 2, 2, "#3a3036"); R(19, 16, 2, 2, "#3a3036"); R(15, 19, 2, 1, shade(c2, -0.2)); R(9, 20, 2, 1, "#f4a0b8"); R(21, 20, 2, 1, "#f4a0b8");
    if (t == "cat") { R(4, 19, 5, 1, d); R(23, 19, 5, 1, d); }
    R(4, 26, 24, 1, d);
  } else if (k == "doll") fuDollPaint(g, 16, 30, key, c, c2, 1.9);
  else if (k == "teddy") {
    E(16, 22, 8, 7, c); E(16, 11, 7, 6, c); E(10, 6, 3, 3, c); E(22, 6, 3, 3, c); E(10, 6, 1.5, 1.5, c2); E(22, 6, 1.5, 1.5, c2);
    E(16, 13, 3.5, 2.5, c2); R(15, 12, 2, 1, "#3a2a20"); R(13, 9, 2, 2, "#2a2018"); R(18, 9, 2, 2, "#2a2018");
    E(9, 20, 3, 4, c); E(23, 20, 3, 4, c); E(11, 28, 3.5, 2.5, c); E(21, 28, 3.5, 2.5, c); E(11, 28, 2, 1.5, c2); E(21, 28, 2, 1.5, c2);
    R(13, 16, 6, 2, "#f06aa0"); for (var z = 0; z < 10; z++) P(9 + (rng() * 14 | 0), 17 + (rng() * 10 | 0), l); // فرو مهترئ
  } else if (k == "ribbon") {
    E(9, 14, 7, 5, c); E(23, 14, 7, 5, c); E(9, 14, 3.5, 2, d); E(23, 14, 3.5, 2, d); R(14, 11, 4, 6, shade(c, -0.1)); R(14, 11, 4, 1, l);
    for (var r2 = 0; r2 < 10; r2++) { R(Math.round(13 - r2 * 0.5), 17 + r2, 2, 1, c); R(Math.round(17 + r2 * 0.5), 17 + r2, 2, 1, c); }
    P(6, 12, l); P(20, 12, l);
  } else if (k == "stickers") {
    R(5, 3, 22, 26, c); R(5, 3, 22, 1, "#ffffff"); R(26, 3, 1, 26, "#d8d4c8"); R(5, 28, 22, 1, "#d8d4c8");
    var n = st.n == null ? 24 : st.n, shp = key == "nd_stk_heart" ? "h" : (key == "nd_stk_anim" ? "a" : "s");
    for (var si = 0; si < 24; si++) {
      var sx = 8 + (si % 4) * 5, sy = 6 + (si / 4 | 0) * 4;
      if (si >= 24 - n) { if (shp == "s") { R(sx + 1, sy, 1, 3, c2); R(sx, sy + 1, 3, 1, c2); } else if (shp == "h") { P(sx, sy, c2); P(sx + 2, sy, c2); R(sx, sy + 1, 3, 1, c2); P(sx + 1, sy + 2, c2); } else { R(sx, sy, 3, 3, c2); P(sx, sy, "#3a2a20"); } }
      else { P(sx, sy, "#e4e0d4"); P(sx + 2, sy + 2, "#e4e0d4"); } // مكان ملصق انشال
    }
  } else if (k == "perfume") {
    var amt = st.amt == null ? 100 : st.amt, lh = Math.round(14 * amt / 100);
    R(10, 12, 12, 16, "#f4f0f4"); R(10, 28 - lh, 12, lh, c2); R(10, 12, 12, 1, "#ffffff"); R(11, 13, 2, 13, "#ffffff"); R(21, 12, 1, 16, "#c8c0c8");
    R(13, 6, 6, 6, "#ecece4"); R(13, 6, 6, 1, "#ffffff"); R(15, 3, 2, 3, "#c8c8c0"); R(17, 3, 2, 1, "#c8c8c0");
    E(16, 20, 3, 2.5, "#ffffff"); P(15, 20, c2); P(17, 20, c2);
  } else if (k == "sachet") {
    E(16, 21, 9, 8, c); R(12, 10, 8, 5, c); R(10, 13, 12, 2, "#f4f0e8"); E(22, 13, 2, 1.5, "#f4f0e8");
    for (var lv = 0; lv < 4; lv++) { R(12 + lv * 2, 3 + (lv % 2), 1, 7, "#5a8a4a"); P(12 + lv * 2, 2 + (lv % 2), c2); P(12 + lv * 2, 3 + (lv % 2), c2); }
    for (var ns = 0; ns < 10; ns++) P(9 + (rng() * 14 | 0), 16 + (rng() * 10 | 0), d);
  } else if (k == "tin") {
    R(4, 10, 24, 16, c); R(4, 7, 24, 4, shade(c, 0.2)); R(4, 7, 24, 1, "#ffffff"); R(4, 11, 24, 1, dd); R(4, 25, 24, 1, dd); R(27, 8, 1, 18, d);
    E(14, 17, 2, 2, c2); E(18, 17, 2, 2, c2); R(13, 17, 7, 2, c2); R(14, 19, 5, 1, c2); P(16, 20, c2);
    P(7, 15, d); P(24, 21, d); P(8, 22, l); // صدمات ولمعة
  } else if (k == "pcase") {
    R(3, 11, 26, 13, c); R(4, 10, 24, 1, c); R(4, 24, 24, 1, d); R(3, 11, 26, 2, l);
    for (var zx = 4; zx < 28; zx += 2) P(zx, 14, "#c8c8d0"); R(24, 13, 3, 6, "#d8d8e0"); R(25, 18, 1, 2, "#a8a8b0");
    E(9, 19, 2, 2, c2); P(9, 19, "#f0c830");
  } else if (k == "drawing") {
    R(6, 2, 20, 28, c); R(6, 2, 20, 1, "#ffffff"); R(25, 2, 1, 28, "#d8d4c8");
    var cols = ["#e84a5a", "#f0c030", "#9a5ad8", "#f06aa0", "#4aa8e8"], h0 = hs(String(key) + (st.v || 0));
    for (var fi = 0; fi < 3; fi++) { var fx2 = 10 + fi * 6, fy2 = 13 + (fi % 2) * 3, cc = cols[(h0 + fi) % 5]; R(fx2, fy2, 1, 25 - fy2, "#4aa84a"); E(fx2 + 0.5, fy2, 2.5, 2.5, cc); P(fx2, fy2, "#f8e070"); }
    E(22, 6, 2.5, 2.5, "#f8d040"); R(7, 26, 18, 2, "#6ac85a");
  }
};
// معلّقة بالخزانة: فستان واسع من تحت، ومريلة كحلية فوق قميص أبيض
var _fuHangPaintND = fuHangPaint;
fuHangPaint = function (g, x, y, id) {
  var k = fuIK(id); if (k != "dress" && k != "pinafore") return _fuHangPaintND(g, x, y, id);
  var c = fuCol(id), c2 = fuCol2(id), d = shade(c, -0.22), l = shade(c, 0.15), len = k == "dress" ? 54 : 48;
  fLine(g, x + 7, y + 1, x + 7, y + 5, "#9a9ea6"); fR(g, x + 1, y + 5, 13, 1, "#c8ccd4"); fP(g, x, y + 6, "#c8ccd4"); fP(g, x + 14, y + 6, "#c8ccd4");
  if (k == "pinafore") { fR(g, x, y + 6, 15, 9, c2); fR(g, x + 5, y + 6, 5, 2, shade(c2, -0.1)); }
  else { fR(g, x, y + 6, 15, 4, c); fR(g, x + 5, y + 6, 5, 2, c2); }
  fR(g, x + 3, y + 8, 9, 12, c); fR(g, x + 3, y + 8, 1, 12, l);
  for (var yy = 20; yy < len; yy++) { var w = 4.5 + (yy - 20) * 0.1; fR(g, x + 7.5 - w, y + yy, w * 2, 1, c); fP(g, x + 7.5 + w - 1, y + yy, d); }
  fR(g, x + 2, y + len - 1, 11, 1, d); fR(g, x + 3, y + 19, 9, 1, d);
  if (PKDEF[id].item == "nd_dress_flow") for (var q = 0; q < 10; q++) fP(g, x + 3 + (hs(id + q) % 9), y + 10 + (hs(id + "y" + q) % (len - 14)), c2);
  if (k == "pinafore") fR(g, x + 5, y + 26, 5, 4, d);
};

// ---------- صور الحاويات (UI PIC) ----------
var _fuSceneND = fuScene;
fuScene = function (C) {
  var id = C.id;
  if (id == "ndBed") return { W: 240, H: 214, bg: fuBgBed, secs: [{ r: [24, 18, 48, 108], lay: "free" }, { r: [74, 16, 120, 112], lay: "fill" }, { r: [196, 16, 24, 112], lay: "fill", feet: 1 }, { r: [22, 150, 196, 56], lay: "free" }] };
  if (id == "ndWard") return { W: 256, H: 248, bg: fuBgNdWard, secs: [{ r: [10, 44, 236, 98], lay: "hang" }, { r: [10, 152, 112, 38], lay: "fold" }, { r: [136, 152, 106, 40], lay: "free" }, { r: [8, 206, 240, 36], lay: "row" }, { r: [8, 6, 240, 30], lay: "row" }] };
  if (id == "ndDesk") return { W: 240, H: 150, bg: fuBgNdDesk, secs: [{ r: [68, 22, 164, 118], lay: "free" }] };
  if (id == "ndShelf") return { W: 220, H: 116, bg: fuBgNdShelf, secs: [{ r: [14, 46, 192, 34], lay: "free" }] };
  if (id == "ndHook") return { W: 200, H: 172, bg: fuBgNdHook, secs: [{ r: [16, 24, 168, 140], lay: "hook", n: 3 }] };
  if (id == "ndSill") return { W: 256, H: 160, bg: fuBgNdSill, secs: [{ r: [40, 118, 176, 34], lay: "free" }] };
  return _fuSceneND(C);
};
function fuBgNdWard(g, S, C, rng) {
  var inn = "#e9e3da";
  fR(g, 0, 0, S.W, S.H, "#f4f1ec"); fR(g, 0, 0, S.W, 4, "#ffffff"); fR(g, 0, S.H - 4, S.W, 4, "#cfc8bc");
  fR(g, 4, 4, S.W - 8, S.H - 8, inn); for (var i = 0; i < 50; i++) fR(g, 6 + rng() * (S.W - 12), 6 + rng() * (S.H - 12), 1, 2 + rng() * 6, "#e0d9ce");
  function shelf(x, y, w) { fR(g, x, y, w, 4, "#f8f6f2"); fR(g, x, y, w, 1, "#ffffff"); fR(g, x, y + 3, w, 1, "#c8c0b4"); }
  shelf(4, 38, S.W - 8); shelf(4, 146, 124); shelf(4, 194, S.W - 8);
  fR(g, 130, 146, 118, 48, "#f8f6f2"); fR(g, 133, 149, 112, 40, "#ece6dc"); fR(g, 130, 188, 118, 6, "#f4f1ec"); fR(g, 130, 188, 118, 1, "#ffffff"); fR(g, 182, 190, 14, 2, "#c8a050"); // الدرج مفتوح
  fuLabel(g, "الدرج", 189, 202, "#a89a88");
  fR(g, 20, 52, 3, 3, "#f06aa0"); fR(g, 232, 160, 3, 3, "#f0c830"); // ملصقات لزقتها نادين جوا الخزانة
}
function fuBgNdDesk(g, S, C, rng) {
  fR(g, 0, 0, S.W, 12, "#f1d0d6"); fR(g, 0, 11, S.W, 1, "#d8b0b8"); // الجدار الوردي
  fWood(g, 0, 12, S.W, S.H - 12, "#a8744a", rng); fR(g, 0, 12, S.W, 2, "#c08a5a"); fR(g, 0, S.H - 4, S.W, 4, "#6a4226");
  for (var y = 30; y < S.H; y += 24) fR(g, 0, y, S.W, 1, "#946038");
  fLine(g, 150, 120, 162, 118, "#8a5a36"); fLine(g, 40, 132, 46, 128, "#8a5a36"); // خدوش
  [[214, 132, "#9a5ad8"], [222, 128, "#f06aa0"]].forEach(function (f) { fEl(g, f[0], f[1], 3, 3, f[2]); fP(g, f[0], f[1], "#f8e070"); }); // أزهار رسمتها على المكتب
  var on = fuLit("ndLamp");
  if (on) { var gr = g.createRadialGradient(34, 46, 2, 34, 46, 46); gr.addColorStop(0, "rgba(255,226,180,0.8)"); gr.addColorStop(1, "rgba(255,226,180,0)"); g.fillStyle = gr; g.fillRect(0, 0, 90, 100); }
  var bc = on ? "#fff6e0" : "#efede8";
  fEl(g, 34, 86, 16, 5, "#e4e0d8"); fR(g, 31, 66, 6, 20, "#e8e4dc");
  fR(g, 22, 18, 7, 22, bc); fR(g, 39, 18, 7, 22, bc); fR(g, 24, 21, 3, 15, "#f4b8cc"); fR(g, 41, 21, 3, 15, "#f4b8cc");
  fEl(g, 34, 50, 16, 14, bc); fEl(g, 34, 53, 13, 10, on ? "#ffe8a8" : "#dedbd4");
  fR(g, 27, 44, 3, 3, "#4a3a3a"); fR(g, 38, 44, 3, 3, "#4a3a3a"); fR(g, 33, 49, 3, 2, "#f08aa8");
  fEl(g, 34, 60, 6, 2.5, on ? "#ffe070" : "#9a9890"); if (on) fEl(g, 34, 60, 3, 1.2, "#fffbe0");
  fR(g, 50, 84, 8, 4, "#e8e4dc"); fP(g, 54, 85, on ? "#7ad87a" : "#c8c4bc"); // زر التشغيل
  FU_HITS.length = 0; fuHit(10, 14, 52, 80, { act: "ndLamp" });
}
function fuBgNdShelf(g, S, C, rng) {
  fR(g, 0, 0, S.W, S.H, "#f1d0d6"); for (var i = 0; i < 40; i++) fP(g, rng() * S.W, rng() * 80, "#eac4cc");
  fR(g, 30, 0, 160, 10, "#f2f0ea"); fR(g, 30, 9, 160, 1, "#c8c4b8"); // حافة النافذة فوق
  fWood(g, 6, 80, 208, 8, "#c08a5a", rng); fR(g, 6, 80, 208, 1, "#d8a878"); fWood(g, 6, 88, 208, 20, "#b07a4a", rng); fR(g, 6, 88, 208, 1, "#c89060"); fR(g, 10, 92, 200, 12, "#7a4e2c");
  fR(g, 6, 106, 208, 2, "#5a3a22"); fR(g, 8, 108, 4, 6, "#6a4428"); fR(g, 208, 108, 4, 6, "#6a4428");
}
function fuBgNdHook(g, S, C, rng) {
  fR(g, 0, 0, S.W, S.H, "#f4f2ee"); fR(g, 0, 0, 6, S.H, "#e4e0d8"); fR(g, S.W - 6, 0, 6, S.H, "#e4e0d8"); // ظهر الباب الأبيض
  fR(g, 20, 70, 160, 90, "#eceae4"); fR(g, 20, 70, 160, 1, "#ffffff"); fR(g, 20, 159, 160, 1, "#d0ccc4");
  for (var i = 0; i < 20; i++) fP(g, 8 + rng() * 184, 8 + rng() * 156, "#e8e4dc");
  fR(g, 14, 16, S.W - 28, 6, "#c8a070"); fR(g, 14, 16, S.W - 28, 1, "#e0c090"); fR(g, 14, 21, S.W - 28, 1, "#8a6a40");
  for (var h = 0; h < 3; h++) { var hx = 16 + (h + 0.5) * 168 / 3; fR(g, hx - 1, 20, 3, 10, "#c8a050"); fP(g, hx - 2, 29, "#c8a050"); fP(g, hx - 3, 28, "#c8a050"); }
}
function fuBgNdSill(g, S, C, rng) {
  // شارع الخبز من النافذة
  for (var y = 0; y < 60; y++) fR(g, 0, y, S.W, 1, y < 30 ? "#bfe2f4" : "#d4ecf8");
  fR(g, 0, 40, 70, 56, "#d8b890"); fR(g, 70, 30, 96, 66, "#e8d8c0"); fR(g, 166, 44, 90, 52, "#c8a080"); // البيوت المقابلة
  [[12, 52], [40, 52], [190, 56], [220, 56]].forEach(function (w) { fR(g, w[0], w[1], 14, 14, "#8ab0c8"); fR(g, w[0], w[1], 14, 1, "#f4f2ea"); });
  for (var a = 0; a < 96; a += 8) fR(g, 70 + a, 58, 8, 8, (a / 8) % 2 ? "#ffffff" : "#d84a3a"); fR(g, 70, 66, 96, 2, "#a83a2a"); // مظلة المخبز
  fR(g, 80, 70, 40, 24, "#f4e8c8"); [[88, 82], [100, 84], [112, 82]].forEach(function (b) { fEl(g, b[0], b[1], 5, 3, "#c8843a"); fP(g, b[0] - 1, b[1] - 1, "#e8b070"); }); fR(g, 130, 70, 18, 26, "#6a4428");
  fuLabel(g, "مخبز", 118, 54, "#7a4a2a");
  fR(g, 0, 94, S.W, 6, "#b8b4ac"); fR(g, 0, 100, S.W, 10, "#7a7a80");
  fuLabel(g, "شارع الخبز", 50, 22, "#5a7a9a");
  var nA = Math.min(1, Math.max(0, nightAmt())), tm = Math.floor(clockMin) % 1440; // الليل: السماء غامقة والشبابيك المقابلة منوّرة
  if (nA > 0.05) {
    g.fillStyle = "rgba(12,18,46," + (nA * 0.74).toFixed(2) + ")"; g.fillRect(0, 0, S.W, 112);
    for (var st = 0; st < 14; st++) fP(g, rng() * S.W, rng() * 26, "rgba(255,255,240," + (nA * 0.8).toFixed(2) + ")");
    if (tm > 18 * 60 && tm < 23 * 60 + 30) [[12, 52], [220, 56]].forEach(function (w) { fR(g, w[0] + 1, w[1] + 1, 12, 12, "#e8b860"); });
    if (tm >= 4 * 60 && tm < 7 * 60) { fR(g, 80, 70, 40, 24, "#f4d088"); fR(g, 70, 96, 96, 4, "rgba(244,200,120,0.6)"); } // الخباز يبدأ قبل الفجر
    fR(g, 236, 60, 2, 34, "#3a3a40"); fEl(g, 237, 60, 9, 9, "rgba(255,214,150," + (nA * 0.45).toFixed(2) + ")"); fR(g, 234, 58, 6, 3, "#f4e0b0");
  }
  // الإطار
  fR(g, 0, 0, 12, 112, "#f4f2ea"); fR(g, S.W - 12, 0, 12, 112, "#f4f2ea"); fR(g, 0, 0, S.W, 6, "#f4f2ea"); fR(g, S.W / 2 - 3, 0, 6, 112, "#f4f2ea");
  if (FUS.ndWin) { fR(g, S.W / 2 + 3, 6, 18, 106, "#f4f2ea"); fR(g, S.W / 2 + 7, 10, 10, 98, "#cfe6f2"); fR(g, S.W / 2 + 3, 6, 1, 106, "#c8c4b8"); } // الضلفة مفتوحة لجوا
  else for (var gl = 0; gl < 3; gl++) fLine(g, 150 + gl * 30, 14, 170 + gl * 30, 34, "rgba(255,255,255,0.6)");
  // الستارة البيضاء الشفافة
  if (!FUS.ndCur) {
    g.fillStyle = "rgba(255,255,255,0.55)"; g.fillRect(12, 6, S.W - 24, 106);
    for (var cx = 16; cx < S.W - 12; cx += 9) { var wv = FUS.ndWin ? Math.round(Math.sin(cx / 17) * 3) : 0; g.fillStyle = "rgba(255,255,255,0.35)"; g.fillRect(cx + wv, 6, 3, 106); }
    g.fillStyle = "rgba(230,236,240,0.7)"; g.fillRect(12, 108, S.W - 24, 4);
  } else {
    [[12, 30], [S.W - 42, 30]].forEach(function (q) { fR(g, q[0], 6, q[1], 106, "#f6f8f8"); for (var cx2 = q[0] + 3; cx2 < q[0] + q[1]; cx2 += 6) fR(g, cx2, 6, 2, 106, "#e2eaee"); fR(g, q[0], 60, q[1], 4, "#f4b8cc"); });
  }
  fR(g, S.W / 2 - 4, 48, 8, 6, "#d8dce4"); if (FUS.ndWin) fR(g, S.W / 2 - 14, 49, 12, 4, "#c8ccd4"); else fR(g, S.W / 2 - 2, 54, 4, 12, "#c8ccd4"); // المقبض
  // العتبة
  fR(g, 0, 112, S.W, 48, "#f6f4ee"); fR(g, 0, 112, S.W, 2, "#ffffff"); fR(g, 0, 152, S.W, 8, "#dcd8cc"); fR(g, 0, 152, S.W, 1, "#c8c4b8");
  FU_HITS.length = 0; fuHit(12, 6, S.W - 24, 104, { act: "ndCur" }); fuHit(S.W / 2 - 16, 40, 32, 30, { act: "ndWin" });
}
var _fuSceneActND = fuSceneAct;
fuSceneAct = function (C, a) {
  if (a == "ndLamp") { FUS.ndLamp = 1 - FUS.ndLamp; fuSnd("click"); fuClearCache("ndDesk"); log(!fuPower() ? "ستيفن ضغط زر مصباح الأرنب… بس الكهرباء مقطوعة." : (FUS.ndLamp ? "مصباح الأرنب نوّر بضوء دافي." : "ستيفن طفّى مصباح الأرنب.")); buildMenu("fu"); return; }
  if (a == "ndCur") { FUS.ndCur = 1 - FUS.ndCur; fuSnd("cloth"); fuClearCache("ndWin"); log(FUS.ndCur ? "ستيفن جمع الستارة البيضاء وربطها على الجنب." : "ستيفن فك الستارة البيضاء الشفافة."); buildMenu("fu"); return; }
  if (a == "ndWin") {
    FUS.ndWin = 1 - FUS.ndWin; fuSnd("ward"); fuClearCache("ndWin");
    var t = Math.floor(clockMin) % 1440;
    log(FUS.ndWin ? "ستيفن فتح نافذة نادين" + (t >= 4 * 60 && t < 11 * 60 ? "… ودخلت ريحة خبز طازج من شارع الخبز." : "… ودخل هوا خفيف حرّك الستارة.") : "ستيفن سكّر النافذة. الستارة وقفت.");
    buildMenu("fu"); return;
  }
  _fuSceneActND(C, a);
};

// ---------- اللمس ----------
var _fuTouchND = fuTouch;
fuTouch = function (o) {
  if (player.fuBed && o !== player.fuBed.o) { log("ستيفن على السرير. قوم أول."); return; }
  if (o.kind == "switch" && o.lk) {
    FUS[o.lk] = 1 - FUS[o.lk]; fuSnd("click"); fuClearCache(o.id);
    log(fuPower() ? (FUS[o.lk] ? "ستيفن شغّل نور غرفة نادين." : "ستيفن طفّى نور غرفة نادين.") : "ستيفن ضغط المقبس… بس الكهرباء مقطوعة."); return;
  }
  if (o.kind == "ndnight") {
    FUS.ndNight = 1 - FUS.ndNight; fuSnd("click"); fuClearCache(o.id);
    log(!fuPower() ? "الكهرباء مقطوعة… المصباح الليلي ما يشتغل." : (FUS.ndNight ? "المصباح الليلي نوّر هلال صغير دافي." : "ستيفن طفّى المصباح الليلي.")); return;
  }
  if (o.kind == "ndward") fuSnd("ward");
  _fuTouchND(o);
};
// ملابس نادين ما تجي على ستيفن
var _fuWearND = fuWear;
fuWear = function (id) {
  var d = PKDEF[id];
  if (d && String(d.item).indexOf("nd_") == 0) return { ok: false, why: "هذي ملابس نادين… مقاسها لبنت طولها 150 سم ووزنها 42 كغ، صغيرة مرة على ستيفن (177 سم)." };
  return _fuWearND(id);
};
// استعمال الأغراض الجديدة
var _fuUseActsND = fuUseActs;
fuUseActs = function (h, id, k, st, o, ok, a) {
  _fuUseActsND(h, id, k, st, o, ok, a);
  var nm = fuItName(id);
  if (k == "apillow") a.push(["احضن الوسادة", function () { fuSnd("cloth"); log("ستيفن حضن " + nm + "… ناعمة وريحتها عطر أطفال."); }]);
  if (k == "teddy") a.push(["احضن الدبدوب", function () { fuSnd("cloth"); log("ستيفن حضن دبدوب نادين الصغير… فروه خفيف من كثر ما انحضن."); }]);
  if (k == "doll") a.push(["طالع الدمية", function () { plAdvance(1); log(PK[PKDEF[id].item].info || nm); }]);
  if (k == "perfume") a.push(["رش العطر", function () {
    var s2 = fuSt(id); if (s2.amt == null) s2.amt = 100; if (s2.amt <= 0) { log("العطر خلص."); return; }
    s2.amt = Math.max(0, s2.amt - 1); FUICO2 = {}; fuSnd("spray"); log("ريحة زهور ناعمة… نفس ريحة غرفة نادين. (باقي " + s2.amt + "%)");
  }]);
  if (k == "sachet") a.push(["شم كيس اللافندر", function () { log("ريحة لافندر هادية… عشانها ملابس نادين دايم ريحتها حلوة."); }]);
  if (k == "stickers" && o && (ok == "notebook" || ok == "sheet" || ok == "paper" || ok == "drawing")) a.push(["الصق ملصق على " + fuItName(o.id), function () {
    var s3 = fuSt(id); if (s3.n == null) s3.n = 24; if (s3.n <= 0) { log("خلصت الملصقات من الورقة."); return; }
    s3.n--; var t = fuSt(o.id); t.stick = (t.stick || 0) + 1; FUICO2 = {}; fuSnd("paper");
    log("ستيفن لصق ملصق على " + fuItName(o.id) + ". (باقي " + s3.n + " بالورقة)");
  }]);
};
// دفتر الرسائل: رسائل نادين اللي ما أرسلتها
var NDLET = [
  ["إلى ليا،", "اليوم ضحكنا كثير بالفسحة لين وجعتنا بطوننا.", "أنتِ أحسن صديقة بالعالم كله، لا تنسي هذا أبدًا.", "— نادين"],
  ["إلى بابا،", "سندويشة الفلافل اليوم كانت أطيب وحدة.", "ما قلت لك شكرًا كفاية، فكتبتها هنا: شكرًا.", "— بنتك نادين"],
  ["إلى نفسي لما أكبر،", "هل صرتِ تكتبين قصص خيالية مثل اللي تحبينها؟", "لا تخافي من الظلام كثير… وإذا خفتِ، شغّلي المصباح الصغير.", "— نادين (13 سنة)"],
  ["إلى العنكبوت اللي بزاوية الشباك،", "الرجاء الانتقال لبيت ثاني. شكرًا.", "— صاحبة الغرفة"],
  ["إلى ستيفن وأمير،", "لا تتهاوشون بصوت عالي، أسمعكم من غرفتي.", "أحبكم الاثنين بنفس القدر.", "— أختكم الصغيرة"],
  ["إلى ماما،", "أعرف إنك تتعبين. بكرة أنا اللي برتّب المطبخ.", "— نادين"]
];
FUBOOKTXT.fantasy = ["في أرض بعيدة، كان للأشجار أسماء تهمس بها للريح.", "فتحت الباب الصغير فوجدت عالمًا كاملًا خلفه.", "قال الثعلب: الشجاعة أن تكمل رغم الخوف.", "طار المركب فوق الغيوم حتى لامس النجوم."];
var _fuBookCatND = fuBookCat;
fuBookCat = function (n) { return /خيالية/.test(n) ? "fantasy" : _fuBookCatND(n); };
var _fuPaperBgND = fuPaperBg;
fuPaperBg = function (g, id, p) {
  var key = PKDEF[id] && PKDEF[id].item, rng = mul(hs(id) + p * 31);
  if (fuIK(id) == "drawing") { // رسمة بالألوان الشمعية
    fR(g, 0, 0, FUPW, FUPH, "#fbfaf4"); for (var i = 0; i < 120; i++) fP(g, rng() * FUPW, rng() * FUPH, "#f0eee4");
    var cols = ["#e84a5a", "#f0c030", "#9a5ad8", "#f06aa0", "#4aa8e8"], n = 3 + (hs(id) % 3);
    for (var f = 0; f < n; f++) {
      var x = 20 + f * (110 / n) + rng() * 10, top = 70 + rng() * 50, cc = cols[(hs(id) + f) % 5];
      for (var y = top; y < 190; y += 2) fR(g, x + Math.sin(y / 9) * 2, y, 2, 2, "#4aa84a");
      fEl(g, x + 8, top + 30, 6, 3, "#5ab85a");
      for (var a = 0; a < 6.28; a += 1.05) fEl(g, x + Math.cos(a) * 8, top + Math.sin(a) * 8, 5, 5, cc);
      fEl(g, x, top, 4, 4, "#f8d040");
    }
    fEl(g, 125, 26, 14, 14, "#f8d040"); for (var r = 0; r < 6.28; r += 0.8) fLine(g, 125 + Math.cos(r) * 17, 26 + Math.sin(r) * 17, 125 + Math.cos(r) * 24, 26 + Math.sin(r) * 24, "#f8c030");
    for (var gx = 0; gx < FUPW; gx += 3) fR(g, gx, 192 + (gx % 6 ? 0 : -3), 2, 20, "#6ac85a");
    g.font = "8px -apple-system,sans-serif"; g.fillStyle = "#e86a9a"; g.textAlign = "left"; g.fillText("Nadine", 8, 14);
    return;
  }
  _fuPaperBgND(g, id, p);
  if (key == "nd_letters" && NDLET[p]) {
    g.textAlign = "right"; g.direction = "rtl"; g.fillStyle = "#6a4a9a"; g.font = "7px -apple-system,sans-serif";
    var y2 = 30; NDLET[p].forEach(function (t, i) { y2 = fuWrap(g, t, FUPW - 24, y2, FUPW - 34, 9) + (i == 0 ? 3 : 1); });
    fEl(g, 18, FUPH - 18, 3, 3, "#f06aa0"); fEl(g, 26, FUPH - 15, 2.5, 2.5, "#9a5ad8"); fP(g, 18, FUPH - 18, "#f8e070"); // أزهار صغيرة بآخر الصفحة
  }
};

// ---------- الأنوار ----------
var _fuIndoorND = INDOOR_LIGHTS;
INDOOR_LIGHTS = function () {
  var out = _fuIndoorND(), b = BID.s4; if (!b || !inView(b) || shownFloor(b, mode()) != 1) return out;
  var cl = [b.x + 10, b.y + 86, 60, 56];
  function L(x, y, r, lv, col) { out.push({ x: b.x + x, y: b.y + y, r: r, lv: lv, col: col, clip: cl }); }
  if (fuLit("ndCeil")) L(37.5, 113, 52, 0.95, "255,236,200");
  if (fuLit("ndLamp")) L(66, 103, 15, 0.8, "255,208,170");
  if (fuLit("ndNight")) L(29, 101, 10, 0.5, "255,198,150");
  return out;
};
// جودة النوم بغرفة نادين: أنوارها هي اللي تأثر (مو أنوار غرفة ستيفن)
var _plSleepQualND = plSleepQual;
plSleepQual = function () {
  if (!fuInNd(player)) return _plSleepQualND();
  var K = ["ceil", "lampS", "lampA", "night", "pc", "lap", "curtain"], sv = {}, r;
  K.forEach(function (k) { sv[k] = FUS[k]; FUS[k] = 0; });
  try { r = _plSleepQualND(); } finally { K.forEach(function (k) { FUS[k] = sv[k]; }); }
  var lit = 0, t = Math.floor(clockMin) % 1440;
  function add(v, txt) { r.q -= v; r.why.push(txt); }
  if (fuLit("ndCeil")) { add(0.16, "لمبة السقف شغالة"); lit++; }
  if (fuLit("ndLamp")) { add(0.06, "مصباح الأرنب شغال"); lit++; }
  if (fuLit("ndNight")) { add(0.02, "المصباح الليلي شغال (خافت)"); lit++; }
  if (t > 7 * 60 && t < 18 * 60) add(FUS.ndCur ? 0.06 : 0.03, FUS.ndCur ? "الستارة مفتوحة والشمس داخلة" : "الستارة شفافة والنور يدخل منها");
  if (FUS.ndWin && tempAt(player.x, player.y) < 14) add(0.05, "النافذة مفتوحة والجو بارد");
  if (FUS.ndWin && t >= 4 * 60 && t < 9 * 60) add(0.03, "ضجة شارع الخبز والمخبز من النافذة المفتوحة");
  if (lit) r.good = r.good.filter(function (z) { return z != "كل الأنوار مطفية"; });
  r.q = Math.max(0.15, Math.min(1, r.q));
  return r;
};

// ---------- نادين: تنام بسريرها (21:30 → 06:30، عندها مدرسة) ----------
//   قبل ما تنام تطفي لمبة السقف ومصباح الأرنب وتخلي المصباح الليلي (تكره الظلام الدامس)،
//   ولو أحد طفّى المصباح الليلي وهي نايمة تصحى بعد شوي وترجّع تشغله.
var ND_DARK = 0;
var _fuTickND = fuTick;
fuTick = function (dt) {
  _fuTickND(dt); if (fuTickT != 0.5) return;
  var t = Math.floor(clockMin) % 1440, nd = fuNPC("نادين نجيم"), o = FUID.ndBed, c = FUC.ndBed;
  if (!nd || nd.path || !fuInNd(nd)) return;
  var night = t >= 21 * 60 + 30 || t < 6 * 60 + 30;
  if (night && !nd.fuBed) {
    if (fuBedLie(nd, o, ["side", "sideN", "back"][Math.floor(Math.random() * 3)], true)) {
      nd.asleep = true; if (!c.s[1].slots[0] && c.s[2].slots[0]) { c.s[1].slots[0] = c.s[2].slots[0]; c.s[2].slots[0] = null; }
      nd.fuBed.q.cov = !!c.s[1].slots[0]; FUS.ndCeil = 0; FUS.ndLamp = 0; FUS.ndNight = 1; ND_DARK = 0;
      fuClearCache("ndDesk"); fuClearCache("ndNight"); fuClearCache("ndSwitch"); fuClearCache("ndCeil"); fuBedPlace(o);
      if (fuInNd(player)) log("نادين طفّت النور وشغّلت المصباح الليلي ونامت.");
    }
  } else if (!night && nd.fuBed && nd.asleep) { fuLeave(nd); FUS.ndNight = 0; fuClearCache("ndNight"); }
  else if (night && nd.fuBed && nd.asleep && fuPower() && !fuLit("ndNight") && !fuLit("ndCeil") && !fuLit("ndLamp")) {
    ND_DARK += 0.5;
    if (ND_DARK > 12) { FUS.ndNight = 1; ND_DARK = 0; fuClearCache("ndNight"); if (fuInNd(player)) log("نادين صحت من الظلام… شغّلت المصباح الليلي ورجعت نامت."); }
  } else ND_DARK = 0;
};

// ---------- الحفظ: ترقية الحفظ القديم (قبل غرفة نادين) ----------
var _fuLoadND = fuLoad;
fuLoad = function (d) {
  _fuLoadND(d); if (!d) return;
  if (!(d.s && d.s.v6)) { ndPencilInit(); fuSockPair(); }
  FUS.v6 = 1; fuBedPlace(FUID.ndBed); FSPR = {}; FUICO2 = {};
};

// ======================================================================
// ---- بيت نجيم: باقي البيت (من اللوربوك) ----
//   الأرضي: الحمام (سيراميك أبيض، أرضية رمادية داكنة)، الممر والدرج، الصالة (سجاد أحمر، أرائك مطرزة، ثريا نحاسية)،
//   المطبخ (خزائن خشب داكن، طاولة بمفرش زيتي وأربع كراسي، أواني نحاسية، مرطبانات توابل، موقد غاز وفرن، حوض ستانلس).
//   الثاني: الممر، وغرفة الوالدين (كريمي، سجادة حمراء، سرير مزدوج منحوت، كمودينو، خزانة بثلاث أبواب، ركن خياطة ليلى).
//   + نظافة ستيفن: الملابس تتبلل (الدش، المطر) وتتسخ (مع الوقت، العرق، العاصفة الترابية) وتطلع ريحة،
//     والغسالة والمجففة وحبل الغسيل بالملاقط.
// ======================================================================
FUS.v7 = 1;
// الأنوار: كل غرفة لها مفتاح
FUS.gbL = 0; FUS.hlL = 0; FUS.ktL = 0; FUS.ktU = 0; FUS.lvL = 0; FUS.c1L = 0; FUS.prL = 0; FUS.prLampK = 0;
// الحمام: الدش (ماء، حرارة، ستارة)، المرحاض (الغطاء، السيفون، لفة الورق)، المغسلة (الحنفية)، المرآة (بخار)، فتحة التهوية
FUS.shw = 0; FUS.shT = 1; FUS.shCur = 0; FUS.tLid = 0; FUS.tFl = 0; FUS.tRoll = 140; FUS.bTap = 0; FUS.fog = 0; FUS.vent = 1; FUS.flWet = 0;
// جسد ستيفن: البلل والوساخة والغبار، ونظافة اليدين
FUS.bWet = 0; FUS.bDirt = 0.12; FUS.bDust = 0; FUS.hDirty = 0; FUS.hmT = -1; FUS.smellW = 0;
// الغسالة والمجففة
FUS.wEnd = 0; FUS.wDur = 0; FUS.wDet = 0; FUS.wDoor = 0; FUS.wProg = 40; FUS.wDone = 0; FUS.dEnd = 0; FUS.dDur = 0; FUS.dDoor = 0; FUS.dLint = 0.3; FUS.dDone = 0;
function hmO(id) { return FUID[id]; }
function hmNear(id, r) { var o = FUID[id]; return !!o && fuHereO(o) && fuDist(o, player.x, player.y) < (r || 7); }
function hmMin() { return absMin(); }
function hmFmtG(g) { return g >= 100 ? Math.round(g) + " غ" : (Math.round(g * 10) / 10) + " غ"; }
function hmPick(a) { return a[Math.floor(Math.random() * a.length)]; }

// ---------- أشياء بالخارج (حبل الغسيل): o.out = 1 ----------
var _fuShownHM = fuShown;
fuShown = function (o) {
  if (o.out) { var b = BID[o.b], x = b.x + o.x, y = b.y + o.y, s = scale(); return Math.abs(x - cam.x) < VW / s + 80 && Math.abs(y - cam.y) < VH / s + 80; }
  return _fuShownHM(o);
};
function fuHereO(o) { if (o.out) return !bAt(player.x, player.y); return fuHere(o); }
var _fuHereHM = fuHere;
fuHere = function (o) { if (o.out) return !bAt(player.x, player.y); return _fuHereHM(o); };
var _propBlockHM = propBlock;
propBlock = function (x, y) {
  if (_propBlockHM(x, y)) return true;
  for (var i = 0; i < FU.length; i++) { var o = FU[i]; if (!o.out || !o.posts) continue; var b = BID[o.b]; for (var j = 0; j < o.posts.length; j++) if (Math.hypot(x - b.x - o.posts[j][0], y - b.y - o.posts[j][1]) < 1.6) return true; }
  return false;
};

// ======================================================================
// ---------- الأغراض الجديدة (أيقونات 32×32 من فوق، وتتميّل تلقائيًا) ----------
// ======================================================================
var HMK = {};
PXD.drop = ["...k...", "..kBk..", ".kbBbk.", "kbBwbbk", "kbbwbbk", "kbbbbbk", ".kbbbk.", "..kkk.."];
PXD.shower = ["kkkk...", "...kk..", "..kwwk.", ".kwwwwk", ".kkkkk.", ".b.b.b.", "b.b.b..", ".b.b.b."];
PXD.wash = ["kkkkkkk", "kwwwwwk", "kwkkkwk", "kkbbbkk", "kkbBbkk", "kwkkkwk", "kwwwwwk", "kkkkkkk"];
function hmK(list) { list.split(" ").forEach(function (k) { HMK[k] = 1; }); }
hmK("tbrush tpaste lsoap barsoap sunscr fwash shampoo bwash loofah ftowel btowel troll spray2 detergent pegbag peg apron");
// ---- رف الحمام الزجاجي فوق المغسلة ----
var GB = {};
GB.shelf = [].concat(
  fuIt("gb_tb_k", "tbrush", "فرشاة أسنان خضراء (كريم)", "#3aa86a", 1, { c2: "#f4f2ea" }),
  fuIt("gb_tb_l", "tbrush", "فرشاة أسنان وردية (ليلى)", "#e88aa8", 1, { c2: "#f4f2ea" }),
  fuIt("gb_tb_s", "tbrush", "فرشاة أسنان سماوية (ستيفن)", "#7cc0e8", 1, { c2: "#f4f2ea", info: "فرشاة ستيفن. شعيراتها ناعمة." }),
  fuIt("gb_tb_a", "tbrush", "فرشاة أسنان سوداء (أمير)", "#2e2e34", 1, { c2: "#d8d8d0" }),
  fuIt("gb_tb_n", "tbrush", "فرشاة أسنان صفراء صغيرة (نادين)", "#f0c830", 1, { c2: "#f4f2ea" }),
  fuIt("gb_paste", "tpaste", "معجون أسنان بالنعناع", "#f4f2ea", 1, { c2: "#3a9ad8", info: "أنبوب 100 مل. كل تفريشة تاخذ حبة صغيرة (حوالي 1 مل)." }),
  fuIt("gb_lsoap", "lsoap", "صابون سائل لليدين (ياسمين)", "#f4e8f0", 1, { c2: "#e8b8d8", info: "عبوة بمضخة 300 مل، ريحتها ياسمين. كل غسلة يدين تاخذ ضغطة (2 مل)." }),
  fuIt("gb_bar", "barsoap", "صابون قطع تقليدي (زيت زيتون)", "#d8c890", 1, { c2: "#b8a060", info: "قطعة صابون زيت زيتون. تصغر شوي مع كل استعمال." }),
  fuIt("gb_sun", "sunscr", "واقي شمس SPF 50 (ستيفن)", "#f4f2ea", 1, { c2: "#f0a030", info: "واقي ستيفن، 50 مل. يحطه كل صبح قبل يطلع." }),
  fuIt("gb_fwash", "fwash", "غسول وجه لطيف", "#e8f4f0", 1, { c2: "#5ab8a0", info: "غسول وجه لطيف 150 مل." })
);
GB.caddy = [].concat(
  fuIt("gb_shamp", "shampoo", "شامبو عائلي كبير", "#f0d860", 1, { c2: "#c8a020", info: "عبوة 750 مل. غسلة الشعر تاخذ حوالي 8 مل." }),
  fuIt("gb_bwash", "bwash", "صابون استحمام بالياسمين", "#f4e4ee", 1, { c2: "#d888b8", info: "جل استحمام 500 مل، ريحته ياسمين (نفس ريحة الحمام)." }),
  fuIt("gb_loofah", "loofah", "ليفة استحمام", "#e8d8b0", 1, { c2: "#c8b080", info: "ليفة طبيعية خشنة. مع الصابون تنظف أحسن." })
);
GB.rail = [].concat(
  fuIt("gb_ft_w", "ftowel", "منشفة وجه قطنية بيضاء", "#f6f4ee", 1, { c2: "#e0ddd4", info: "منشفة وجه معلّقة جنب الباب." }),
  fuIt("gb_ft_n", "ftowel", "منشفة وجه قطنية كحلية", "#2a3458", 1, { c2: "#3a466e", info: "منشفة وجه معلّقة جنب الباب." }),
  fuIt("gb_btowel", "btowel", "منشفة استحمام كبيرة بيج", "#e8d8bc", 1, { c2: "#d0bc98", info: "منشفة جسم كبيرة. تنشّف فيها بعد الدش وتتبلل، علّقها عشان تنشف." })
);
GB.under = [].concat(
  fuIt("gb_roll", "troll", "لفة ورق حمام جديدة", "#fbfbf8", 3, { info: "لفة جديدة، 200 ورقة. ركّبها على حامل المرحاض لما تخلص اللفة." }),
  fuIt("gb_bleach", "spray2", "مطهر كلور خفيف", "#f4f2ea", 1, { c2: "#3aa8d8", info: "ريحة الكلور الخفيفة اللي بالحمام منه. للتنظيف بس." })
);
GB.top = [].concat(
  fuIt("ln_pegbag", "pegbag", "كيس ملاقط الغسيل", "#a8d4e8", 1, { c2: "#f4f2ea", info: "كيس شبك فيه ملاقط خشب وبلاستيك لحبل الغسيل. كل قطعة تحتاج ملقطين (والجورب ملقط واحد)." }),
  fuIt("ln_det", "detergent", "مسحوق غسيل (علبة 3 كغ)", "#f4f2ea", 1, { c2: "#2a7ad8", info: "علبة مسحوق غسيل. الغسلة تحتاج حوالي 60 غرام." })
);
var PEGS = [].concat(
  fuIt("ln_peg_w", "peg", "ملقط غسيل خشب", "#d8b884", 14, { c2: "#a8a8b0" }),
  fuIt("ln_peg_b", "peg", "ملقط غسيل بلاستيك أزرق", "#5aa8e8", 6, { c2: "#c8ccd4" }),
  fuIt("ln_peg_p", "peg", "ملقط غسيل بلاستيك وردي", "#f08ab0", 4, { c2: "#c8ccd4" })
);
// سلة الغسيل (بالممر جنب باب الحمام): ملابس العيلة الوسخة تنتظر الغسالة
var HAMPER = [].concat(
  fuIt("ln_apron", "apron", "مريلة عربة الفلافل (كريم)", "#f4f0e4", 1, { c2: "#c8a060", info: "مريلة كريم البيضاء… فيها بقع زيت وريحة فلافل." }),
  fuIt("ln_ktowel", "ftowel", "منشفة مطبخ مخططة", "#f4f0e8", 2, { c2: "#c8443a", info: "منشفة صحون مخططة بالأحمر." }),
  fuIt("ln_k_vest", "vest", "فانيلة بيضاء (كريم)", "#f4f2ea", 1),
  fuIt("ln_a_sock", "socks", "جورب رمادي (أمير)", "#7a7c84", 2)
);
FUSOCKK.push("ln_a_sock");
Object.assign(FUVOL, { tbrush: 0.3, tpaste: 0.6, lsoap: 1.5, barsoap: 0.5, sunscr: 0.4, fwash: 0.8, shampoo: 3, bwash: 2, loofah: 1, ftowel: 1, btowel: 3, troll: 1.5, spray2: 2,
  detergent: 9, pegbag: 3, peg: 0.1, apron: 1.5 });
Object.assign(FUTILT, { tbrush: [-24, 0.9, 1], tpaste: [-22, 0.9, 1], lsoap: [-4, 1, 0], barsoap: [-12, 0.9, 2], sunscr: [-20, 0.9, 1], fwash: [-6, 1, 0], shampoo: [-4, 1, 0], bwash: [-4, 1, 0],
  loofah: [-8, 0.95, 2], ftowel: [-8, 0.8, 2], btowel: [-8, 0.8, 3], troll: [-6, 0.95, 3], spray2: [-6, 1, 0], detergent: [-10, 0.92, 4], pegbag: [-8, 0.95, 2], peg: [-30, 0.9, 1], apron: [-6, 0.8, 1] });
FUWEAR.apron = 1; FUTOPK.apron = 1; FURANK.apron = 4; FUWARM.apron = 0.5;
FUWARM.ftowel = 0; FUWARM.btowel = 0;
// ممكن تتغسل بالغسالة
var HM_WASH = { shirt: 1, tee: 1, vest: 1, sweater: 1, hoodie: 1, jacket: 1, blazer: 1, coat: 1, pants: 1, under: 1, socks: 1, pajama: 1, scarf: 1, tie: 1, hat: 1, dress: 1, pinafore: 1,
  ftowel: 1, btowel: 1, apron: 1, blanket: 1, pillow: 1, thobe: 1, abaya: 1, hijab: 1, cushion: 1, napkin: 1 };
function hmWashable(id) { return !!HM_WASH[fuIK(id)]; }
// كمية الأشياء اللي تخلص (مل/غ/ورق): FUST[id].amt بالوحدة الحقيقية
var HM_AMT = { gb_paste: [100, 63, "مل"], gb_lsoap: [300, 182, "مل"], gb_bar: [125, 88, "غ"], gb_sun: [50, 31, "مل"], gb_fwash: [150, 97, "مل"], gb_shamp: [750, 410, "مل"], gb_bwash: [500, 266, "مل"],
  ln_det: [3000, 1840, "غ"], gb_bleach: [750, 520, "مل"] };
function hmAmt(id) { var d = PKDEF[id], A = d && HM_AMT[d.item]; if (!A) return null; var s = fuSt(id); if (s.amt == null || s.amt > A[0]) s.amt = A[1]; return s.amt; }
function hmUse(id, n) { var a = hmAmt(id); if (a == null) return true; if (a < n * 0.5) return false; fuSt(id).amt = Math.max(0, Math.round((a - n) * 10) / 10); FUICO2 = {}; return true; }
function hmAmtTxt(id) { var d = PKDEF[id], A = d && HM_AMT[d.item]; if (!A) return ""; return hmAmt(id) + " " + A[2] + " من " + A[0]; }
var _fuItNameHM = fuItName;
fuItName = function (id) {
  var n = _fuItNameHM(id), s = FUST[id], k = fuIK(id);
  if (PKDEF[id] && HM_AMT[PKDEF[id].item]) n += " · " + hmAmtTxt(id);
  if (s && HM_WASH[k]) { if (s.wet > 0.55) n += " · مبلول"; else if (s.wet > 0.15) n += " · رطب"; if (s.dirt > 0.75) n += " · وسخ وريحته مو حلوة"; else if (s.dirt > 0.45) n += " · وسخ"; if (s.dust > 0.3) n += " · عليه تراب"; }
  return n;
};
// حالة القطعة (بلل/وساخة/تراب) تغيّر شكل أيقونتها
var _fuSigHM = fuSig;
fuSig = function (id) { var s = FUST[id], b = _fuSigHM(id); if (!s) return b; return b + (s.wet > 0.15 ? "w" + Math.round(s.wet * 3) : "") + (s.dirt > 0.45 ? "d" + Math.round(s.dirt * 3) : "") + (s.dust > 0.3 ? "t" : "") + (s.amt != null ? "a" + Math.round(s.amt / 25) : "") + (s.food ? "f" + JSON.stringify(s.food).length + (s.food.cook || 0).toFixed(1) : "") + (s.oil ? "o" + Math.round(s.oil) : "") + (s.eggs ? "e" + s.eggs + (s.beat || 0).toFixed(1) : "") + (s.dirty ? "x" : "") + (s.fill ? "l" + Math.round(s.fill / 30) : ""); };
var _fuIcoHM = fuIco;
fuIco = function (id) {
  var s = FUST[id], d = PKDEF[id];
  if (!s || !d || !(s.wet > 0.15 || s.dirt > 0.45 || s.dust > 0.3)) return _fuIcoHM(id);
  var key = d.item + "|" + fuSig(id) + "|hm"; if (FUICO2[key]) return FUICO2[key];
  var base = _fuIcoHM(id); if (!base) return base;
  var c = mk(base.width, base.height), g = c.getContext("2d"), r = mul(hs(id) + 9);
  g.drawImage(base, 0, 0);
  g.globalCompositeOperation = "source-atop";
  if (s.wet > 0.15) { g.fillStyle = "rgba(10,20,40," + (0.32 * s.wet).toFixed(2) + ")"; g.fillRect(0, 0, c.width, c.height); }
  if (s.dirt > 0.45) for (var i = 0; i < 14 * s.dirt; i++) { g.fillStyle = r() < 0.5 ? "rgba(96,78,52,0.55)" : "rgba(70,84,40,0.45)"; g.fillRect(10 + r() * 26 | 0, 10 + r() * 24 | 0, 1 + (r() * 3 | 0), 1 + (r() * 2 | 0)); }
  if (s.dust > 0.3) for (var j = 0; j < 30 * s.dust; j++) { g.fillStyle = "rgba(176,140,90,0.75)"; g.fillRect(8 + r() * 30 | 0, 8 + r() * 28 | 0, 1, 1); }
  g.globalCompositeOperation = "source-over";
  if (s.wet > 0.45) for (var k2 = 0; k2 < 3; k2++) { var x = 14 + r() * 18 | 0, y = 26 + r() * 10 | 0; g.fillStyle = "#8ac8f0"; g.fillRect(x, y, 1, 2); g.fillStyle = "#d8f0ff"; g.fillRect(x, y, 1, 1); }
  if (s.dirt > 0.75) { g.strokeStyle = "rgba(120,170,60,0.6)"; g.lineWidth = 1; g.beginPath(); for (var w = 0; w < 2; w++) { var x0 = 18 + w * 8; g.moveTo(x0, 14); g.quadraticCurveTo(x0 - 3, 9, x0, 5); g.quadraticCurveTo(x0 + 3, 2, x0, -1); } g.stroke(); }
  return (FUICO2[key] = c);
};

// ---- رسم الأيقونات الجديدة ----
function hmIco(g, k, c, c2, rng, st, key) {
  var d = shade(c, -0.2), dd = shade(c, -0.38), l = shade(c, 0.16), ll = shade(c, 0.3);
  function R(x, y, w, h, cc) { fR(g, x, y, w, h, cc); } function P(x, y, cc) { fP(g, x, y, cc); } function E(x, y, rx, ry, cc) { fEl(g, x, y, rx, ry, cc); } function L(x0, y0, x1, y1, cc) { fLine(g, x0, y0, x1, y1, cc); }
  var am = st && st.amt != null && key && HM_AMT[key] ? st.amt / HM_AMT[key][0] : 1;
  switch (k) {
    case "tbrush": R(4, 15, 18, 3, c); R(4, 15, 18, 1, l); R(4, 17, 18, 1, d); R(22, 14, 7, 5, c); for (var bx = 23; bx < 29; bx++) { P(bx, 12, c2); P(bx, 13, c2); } P(6, 16, ll); return true;
    case "tpaste": R(4, 12, 20, 9, c); R(4, 12, 20, 2, "#ffffff"); R(6, 15, 14, 3, c2); R(24, 14, 4, 5, "#e8e8e0"); R(28, 15, 2, 3, c2); for (var cr = 0; cr < 3; cr++) R(3 - cr, 12 + cr, 1, 9 - cr * 2, "#d8d8d0"); if (am < 0.5) { R(4, 12, 8, 9, "#e4e2dc"); L(5, 13, 10, 20, "#c8c8c0"); } return true;
    case "lsoap": R(9, 10, 14, 18, c); R(9, 10, 3, 18, "#ffffff"); R(10, 28 - Math.round(16 * am), 12, Math.round(16 * am), c2); R(14, 5, 4, 5, "#e8e8e0"); R(14, 3, 10, 2, "#e8e8e0"); R(22, 3, 2, 3, "#c8c8c0"); R(9, 27, 14, 1, d); return true;
    case "barsoap": var bw2 = 8 + Math.round(10 * am); E(16, 16, bw2, 6 + am * 2, c); E(16, 15, bw2 - 2, 5 + am * 2, l); R(12, 14, 8, 1, d); return true;
    case "sunscr": R(5, 11, 20, 10, c); R(5, 11, 20, 2, "#ffffff"); R(8, 14, 10, 4, c2); P(10, 15, "#fff4c0"); R(25, 13, 5, 6, c2); R(25, 13, 5, 1, shade(c2, 0.3)); return true;
    case "fwash": R(10, 8, 12, 20, c); R(10, 8, 2, 20, "#ffffff"); R(12, 14, 8, 6, c2); R(13, 4, 6, 4, c2); R(13, 4, 6, 1, shade(c2, 0.3)); R(10, 27, 12, 1, d); return true;
    case "shampoo": case "bwash": R(9, 5, 14, 24, c); R(9, 5, 3, 24, l); R(10, 12, 12, 8, c2); P(12, 14, "#ffffff"); R(11, 2, 10, 3, c2); R(9, 28, 14, 1, d); if (am < 0.35) R(12, 6, 9, 4, shade(c, 0.35)); return true;
    case "loofah": E(16, 16, 10, 8, c); for (var lf = 0; lf < 26; lf++) P(7 + rng() * 18 | 0, 9 + rng() * 14 | 0, rng() < 0.5 ? c2 : d); R(14, 6, 4, 3, "#c8443a"); return true;
    case "ftowel": case "btowel": var tw = k == "btowel" ? 24 : 18, th = k == "btowel" ? 20 : 14, tx = 16 - tw / 2, ty = 16 - th / 2;
      R(tx, ty, tw, th, c); R(tx, ty, tw, 2, l); R(tx, ty + th - 2, tw, 2, d); for (var ty2 = ty + 3; ty2 < ty + th - 2; ty2 += 3) R(tx + 1, ty2, tw - 2, 1, shade(c, -0.06));
      R(tx, ty + 3, tw, 1, c2); R(tx, ty + th - 4, tw, 1, c2); if (key == "ln_ktowel") for (var kx = tx + 2; kx < tx + tw; kx += 4) R(kx, ty, 2, th, c2); return true;
    case "troll": E(16, 16, 10, 10, c); E(16, 16, 9, 9, "#ffffff"); E(16, 16, 4, 4, "#c8a878"); E(16, 16, 2.4, 2.4, "#8a6a40"); for (var rs = 0; rs < 6.28; rs += 0.9) P(16 + Math.cos(rs) * 7 | 0, 16 + Math.sin(rs) * 7 | 0, "#e8e8e4"); return true;
    case "spray2": R(10, 10, 12, 18, c); R(10, 10, 2, 18, "#ffffff"); R(12, 16, 8, 6, c2); R(12, 5, 6, 5, "#e8e8e0"); R(18, 6, 6, 2, "#e8e8e0"); R(10, 27, 12, 1, d); return true;
    case "detergent": R(4, 6, 24, 22, c); R(4, 6, 24, 3, "#ffffff"); R(6, 11, 20, 9, c2); R(8, 13, 7, 5, "#f4f2ea"); E(21, 15, 3, 3, "#f0d040"); R(4, 27, 24, 1, d); R(12, 4, 8, 3, "#e8e8e0"); if (am < 0.3) R(6, 21, 20, 2, "#d8d8d0"); return true;
    case "pegbag": E(16, 18, 12, 10, c); for (var py = 10; py < 27; py += 3) for (var px = 6; px < 27; px += 3) P(px + (py % 2), py, shade(c, -0.22)); R(10, 6, 12, 3, c2); R(14, 3, 4, 4, c2);
      [["#d8b884", 11, 12], ["#5aa8e8", 18, 14], ["#f08ab0", 14, 19], ["#d8b884", 21, 20]].forEach(function (q) { R(q[1], q[2], 2, 6, q[0]); P(q[1], q[2] + 3, "#a8a8b0"); }); return true;
    case "peg": R(9, 14, 16, 4, c); R(9, 14, 16, 1, l); R(9, 17, 16, 1, d); R(14, 13, 4, 6, c2); R(14, 13, 4, 1, shade(c2, 0.3)); P(8, 16, d); return true;
    case "apron": R(8, 6, 16, 22, c); R(10, 2, 12, 5, c); R(10, 2, 12, 1, l); R(4, 10, 4, 2, c); R(24, 10, 4, 2, c); R(12, 16, 8, 5, shade(c, -0.08)); E(13, 22, 3, 2, "rgba(200,160,80,0.7)"); E(19, 12, 2, 1.5, "rgba(190,150,70,0.6)"); R(8, 27, 16, 1, d); return true;
  }
  return false;
}
var _fuIco2PaintHM = fuIco2Paint;
fuIco2Paint = function (g, k, c, c2, rng, st, key) { if (HMK[k] && hmIco(g, k, c, c2, rng, st || {}, key)) return; return _fuIco2PaintHM(g, k, c, c2, rng, st, key); };
var _fuIconPaintHM = fuIconPaint;
fuIconPaint = function (g, k, c, c2, rng) {
  if (!HMK[k]) return _fuIconPaintHM(g, k, c, c2, rng);
  var t = mk(32, 32), tg = t.getContext("2d"); hmIco(tg, k, c, c2 || shade(c, -0.25), rng, {}, null);
  g.imageSmoothingEnabled = false; g.drawImage(t, 0, 0, 16, 16);
};

// ======================================================================
// ---------- النظافة: بلل ووساخة وغبار وريحة (لكل قطعة لبس، ولجسم ستيفن) ----------
// ======================================================================
//   FUST[id].wet / dirt / dust: من 0 لـ 1. القطعة تتسخ وهي ملبوسة (الداخلية أسرع)، وأسرع مع العرق.
//   المطر برا يبلل اللي لابسه، والدش وهو لابس يبلل كل شي. العاصفة الترابية تخلي على الملابس والجسم تراب.
//   الجسم: FUS.bWet (يتبلل بالدش والمطر، ينشف بالمنشفة أو بالوقت) · FUS.bDirt (يزيد مع الوقت والعرق، الدش ينظفه).
var HM_DIRTH = { under: 20, socks: 18, vest: 26, tee: 36, shirt: 40, pajama: 60, dress: 44, pinafore: 70, pants: 90, sweater: 110, hoodie: 110, scarf: 200, hat: 200, jacket: 240, blazer: 220, coat: 320, tie: 400, apron: 30, thobe: 48, abaya: 80, hijab: 60 };
function hmOutside() { return !bAt(player.x, player.y); }
function hmRainAt() { return hmOutside() ? Math.min(1, wxIs("drizzle") * 0.5 + wxIs("thunder") * 1.2 + wxIs("hail") * 0.6 + wxIs("snow") * 0.2 + wxIs("blizzard") * 0.5) : 0; }
function hmDustAt() { if (!hmOutside() || !WX.ev || WX.ev.id != "dust") return 0; return typeof wxStormAt == "function" ? wxStormAt(player.x, player.y) : wxIs("dust"); }
function hmInShower() { var o = FUID.gbShower; if (!o || !fuHere(o)) return false; var b = BID[o.b], lx = player.x - b.x, ly = player.y - b.y; return lx > o.x - 0.5 && lx < o.x + o.w + 0.5 && ly > o.y - 0.5 && ly < o.y + o.d + 1; }
function hmShowerOnMe() { return !!FUS.shw && hmInShower(); }
function hmSmell() { var m = FUS.bDirt; fuEqAll().forEach(function (id) { var s = FUST[id]; if (s) m = Math.max(m, (s.dirt || 0) + (s.wet > 0.4 && s.dirt > 0.3 ? 0.15 : 0)); }); return Math.min(1, m); }
function hmTickClean(mins) {
  if (mins <= 0) return;
  mins = Math.min(mins, 600);
  var heat = PS.heat || 0, run = PS.run ? 1 : 0, sweat = 1 + heat * 1.6 + (player.pose == "dance" ? 1.2 : 0) + run * 0.8;
  var rain = hmRainAt(), dust = hmDustAt(), shw = hmShowerOnMe(), T = tempAt(player.x, player.y);
  // اللبس
  fuEqAll().forEach(function (id) {
    var s = fuSt(id), k = fuIK(id), H = HM_DIRTH[k] || 80; if (!HM_WASH[k] && k != "sneaker" && k != "shoe" && k != "sandal") return;
    s.dirt = Math.min(1, (s.dirt || 0) + mins / 60 / H * sweat);
    if (rain > 0) s.wet = Math.min(1, (s.wet || 0) + rain * 0.05 * mins * (k == "coat" || k == "jacket" || k == "hat" ? 1.3 : 1));
    else if (shw) s.wet = Math.min(1, (s.wet || 0) + 0.35 * mins);
    else if (s.wet > 0) s.wet = Math.max(0, s.wet - mins * (0.004 + Math.max(0, T - 10) * 0.0004) * (hmOutside() && !wxOC() ? 1.6 : 1));
    if (dust > 0) s.dust = Math.min(1, (s.dust || 0) + dust * 0.06 * mins);
  });
  // الجسم
  FUS.bDirt = Math.min(1, FUS.bDirt + mins / 60 / 34 * sweat);
  var top = PS.eq.top.length, cover = Math.min(1, (top ? 0.5 : 0) + (PS.eq.bot.length ? 0.3 : 0) + (PS.eq.hat ? 0.1 : 0));
  if (rain > 0) FUS.bWet = Math.min(1, FUS.bWet + rain * 0.05 * mins * (1 - cover * 0.7));
  else if (shw) FUS.bWet = 1;
  else if (FUS.bWet > 0) FUS.bWet = Math.max(0, FUS.bWet - mins * (0.006 + Math.max(0, T - 12) * 0.0005));
  if (dust > 0) FUS.bDust = Math.min(1, FUS.bDust + dust * 0.04 * mins * (1 - cover * 0.6));
  // الملابس المبلولة (مو ملبوسة) تنشف بالوقت داخل البيت، والحبل له حسابه
  Object.keys(FUST).forEach(function (id) { var s = FUST[id]; if (!s.wet || fuWorn(id) || s.line) return; s.wet = Math.max(0, s.wet - mins * 0.0016); });
  // بخار المرآة يروح بالتدريج (أسرع لو فتحة التهوية مفتوحة)
  if (FUS.fog > 0 && !(FUS.shw && FUS.shT == 2)) FUS.fog = Math.max(0, FUS.fog - mins * (FUS.vent ? 0.05 : 0.012));
  if (FUS.flWet > 0) FUS.flWet = Math.max(0, FUS.flWet - mins * (FUS.vent ? 0.012 : 0.005));
  var sm = hmSmell();
  if (sm > 0.62 && !FUS.smellW) { FUS.smellW = 1; log("ستيفن بدا يحس بريحة عرقه… يحتاج دش ويبدّل ملابسه."); }
  if (sm < 0.4) FUS.smellW = 0;
  FUICO2 = {};
}
// الدفء: المبلول يبرّد (ويسحب حرارة الجسم)
var _fuWarmthHM = fuWarmth;
fuWarmth = function () {
  var w = _fuWarmthHM();
  fuEqAll().forEach(function (id) { var s = FUST[id]; if (s && s.wet > 0.05) w -= (FUWARM[fuIK(id)] || 0) * 0.75 * s.wet + 1.2 * s.wet; });
  return w - FUS.bWet * 5;
};
// شكل ستيفن: المبلول أغمق
var _fuEqPalHM = fuEqPal;
fuEqPal = function () {
  var p = _fuEqPalHM(), e = PS.eq;
  function wt(id) { return id && FUST[id] ? FUST[id].wet || 0 : 0; }
  var tw = wt(e.top[0]), pw = wt(e.bot.filter(function (q) { return fuIK(q) == "pants"; })[0]);
  if (tw > 0.2) p.t = shade(p.t, -0.28 * tw); if (pw > 0.2) p.p = shade(p.p, -0.28 * pw);
  if (FUS.bWet > 0.3) p.h = shade(p.h, -0.2);
  return p;
};
// فوق الشخصية: قطرات ماء، غبار، وريحة خضرا مثل الدخان
var _chDrawHM = chDraw;
chDraw = function (e) {
  if (e === player && player.pose == "toilet") { var a0 = e.act; e.act = "sit"; e.dir = "S"; _chDrawHM(e); e.act = a0; }
  else if (e === player && player.pose == "shower") { var a1 = e.act; e.act = "idle"; e.dir = "S"; _chDrawHM(e); e.act = a1; }
  else _chDrawHM(e);
  if (e !== player || e.fuBed) return;
  var t = performance.now() / 1000, x = e.x, y = e.y, r = mul(7);
  var wet = Math.max(FUS.bWet, fuEqAll().reduce(function (m, id) { var s = FUST[id]; return Math.max(m, s ? s.wet || 0 : 0); }, 0));
  if (wet > 0.25 && player.pose != "shower") { // قطرات تنزل
    for (var i = 0; i < 3; i++) { var ph = (t * 1.3 + i * 0.37) % 1; if (ph > wet) continue; ctx.fillStyle = "rgba(140,200,240,0.85)"; ctx.fillRect(x - 2.2 + i * 2.1, y - 6 + ph * 6, 0.35, 0.7); }
  }
  var dust = Math.max(FUS.bDust, fuEqAll().reduce(function (m, id) { var s = FUST[id]; return Math.max(m, s ? s.dust || 0 : 0); }, 0));
  if (dust > 0.2) { ctx.fillStyle = "rgba(170,132,84,0.8)"; for (var j = 0; j < 12 * dust; j++) ctx.fillRect(x - 3 + r() * 6, y - 10 + r() * 9.5, 0.4, 0.4); }
  var sm = hmSmell();
  if (sm > 0.6) { // ريحة: خيوط خضرا تطلع وتتموج
    ctx.strokeStyle = "rgba(130,180,70," + (0.25 + (sm - 0.6) * 0.9).toFixed(2) + ")"; ctx.lineWidth = 0.35;
    for (var k = 0; k < (sm > 0.85 ? 3 : 2); k++) {
      var ph2 = (t * 0.45 + k * 0.33) % 1, bx = x - 2 + k * 2.2, by = y - 9 - ph2 * 7;
      ctx.globalAlpha = 1 - ph2; ctx.beginPath(); ctx.moveTo(bx, by + 3); ctx.quadraticCurveTo(bx - 1.2, by + 1.5, bx, by); ctx.quadraticCurveTo(bx + 1.2, by - 1.5, bx, by - 3); ctx.stroke(); ctx.globalAlpha = 1;
    }
  }
};
// ---- لوحة الحالة: سطر النظافة ----
var _plHudHM = plHud;
plHud = function () {
  _plHudHM();
  if (pstMin) return;
  var sm = hmSmell(), w = FUS.bWet, parts = [];
  parts.push(sm > 0.8 ? "ريحته مو حلوة" : (sm > 0.6 ? "عرقان" : (sm > 0.35 ? "عادي" : "نظيف")));
  if (w > 0.5) parts.push("مبلول"); else if (w > 0.15) parts.push("رطب");
  if (FUS.bDust > 0.3) parts.push("عليه تراب");
  if (FUS.hDirty) parts.push("يديه تحتاج غسيل");
  var d = document.createElement("div"); d.className = "px"; d.innerHTML = PXI("drop") + " النظافة: " + parts.join(" · ");
  var ph = pstB.querySelector(".ph"); if (ph) pstB.insertBefore(d, ph); else pstB.appendChild(d);
};

// ======================================================================
// ---------- الحاويات: الحمام والممر ----------
// ======================================================================
fuCt("gbShelf", "الرف الزجاجي فوق المغسلة", [["الرف الزجاجي", null, GB.shelf, 12]]);
fuCt("gbSink", "المغسلة", [["حافة المغسلة", null, [], 3]]);
fuCt("gbUnder", "خزانة تحت المغسلة", [["تحت المغسلة", null, GB.under, 6]]);
fuCt("gbCaddy", "رف الدش", [["رف الدش", null, GB.caddy, 5]]);
fuCt("gbRail", "علّاقة جنب الباب", [["المناشف", null, GB.rail, 3], ["ملابس معلّقة", null, [], 10]]);
fuCt("washer", "الغسالة", [["داخل الغسالة", null, [], 30], ["فوق الغسالة", null, GB.top, 4]]);
fuCt("dryer", "المجففة", [["داخل المجففة", null, [], 30], ["فوق المجففة", null, [], 3]]);
fuCt("hamper", "سلة الغسيل", [["سلة الغسيل", null, HAMPER, 20]]);
fuCt("line", "حبل الغسيل", [["الحبل", null, [], 8], ["ملاقط على الحبل", "peg", [], 40]]);
FUC.washer.cap = 32; FUC.dryer.cap = 30; FUC.hamper.cap = 26; FUC.line.cap = 60;
FUICT.ln_pegbag = { scene: "box", cap: 4, def: PEGS };
var _fuAcceptHM = fuAccept;
fuAccept = function (sec, id) {
  var C = null; Object.keys(FUC).some(function (k) { if (FUC[k].s.indexOf(sec) >= 0) { C = FUC[k]; return true; } return false; });
  if (C && (C.id == "washer" || C.id == "dryer" || C.id == "hamper") && C.s[0] === sec) return hmWashable(id);
  if (C && C.id == "line" && C.s[0] === sec) return hmWashable(id);
  if (C && C.id == "gbRail" && C.s[0] === sec) { var k = fuIK(id); return k == "ftowel" || k == "btowel"; }
  return _fuAcceptHM(sec, id);
};
// أماكن ثابتة (ما تنضغط لما تنشال قطعة): العلّاقات والحبل
var HM_KEEPNULL = { hang: 1, ndHook: 1, line: 1 };
fuReconcile = function () {
  var seen = {};
  fuEqAll().forEach(function (id) { seen[id] = 1; });
  ["R", "L"].forEach(function (h) { if (PS.hands[h]) seen[PS.hands[h].id] = 1; });
  OBJS.forEach(function (o) { if (o.it && o.it.id) seen[o.it.id] = 1; });
  Object.keys(FUST).forEach(function (k) { if (FUST[k].stk) FUST[k].stk = FUST[k].stk.filter(function (z) { if (seen[z] || !PKDEF[z]) return false; seen[z] = 1; return true; }); });
  Object.keys(FUC).forEach(function (k) { FUC[k].s.forEach(function (s, si) { s.slots = s.slots.filter(function (id) { if (!id) return !!HM_KEEPNULL[k] && si == 0; if (seen[id]) return false; seen[id] = 1; return true; }); }); });
  Object.keys(FUDEFLOC).forEach(function (id) { if (seen[id] || FUGONE[id]) return; var q = FUDEFLOC[id], C = FUC[q[0]]; if (C && C.s[q[1]]) C.s[q[1]].slots.push(id); });
  var L = FUC.line.s[0]; while (L.slots.length < 8) L.slots.push(null); if (L.slots.length > 8) { var extra = L.slots.splice(8).filter(function (z) { return z; }); extra.forEach(function (z) { var i = L.slots.indexOf(null); if (i >= 0) L.slots[i] = z; else FUC.hamper.s[0].slots.push(z); }); }
};
FUC.line.s[0].slots = [null, null, null, null, null, null, null, null];

// ======================================================================
// ---------- الأثاث: الحمام الأرضي (2م × 1.5م: كل شي ملاصق للجدار الشمالي) ----------
// ======================================================================
fuAdd({ id: "gbShower", kind: "shower", n: "الدش (زاوية الحمام)", f: 0, x: 10.4, y: 100.4, w: 11, d: 13.5, H: 13, hit: false, ct: "gbCaddy", near: [10, 100, 12, 15] });
fuAdd({ id: "gbToilet", kind: "toilet", n: "المرحاض", f: 0, x: 23.6, y: 100.4, w: 6, d: 8.6, H: 4.2, pad: [0, 0, 4.5] });
fuAdd({ id: "gbSink", kind: "bsink", n: "المغسلة والمرآة", f: 0, x: 31.4, y: 100.4, w: 8, d: 5.6, H: 6.4, pad: [0, 0, 11], ct: "gbSink" });
fuAdd({ id: "washer", kind: "washer", n: "الغسالة", f: 0, x: 40.6, y: 100.4, w: 7.6, d: 7, H: 8, ct: "washer" });
fuAdd({ id: "dryer", kind: "dryer", n: "المجففة", f: 0, x: 48.6, y: 100.4, w: 7.6, d: 7, H: 8, ct: "dryer" });
fuAdd({ id: "gbRail", kind: "trail", n: "علّاقة المناشف جنب الباب", f: 0, x: 57.6, y: 100.6, w: 2.4, d: 8.4, H: 10, hit: false, ct: "gbRail", near: [50, 100, 10, 14] });
fuAdd({ id: "gbVent", kind: "vent", n: "فتحة التهوية (على المنور الخلفي)", f: 0, x: 14, y: 88, w: 4, d: 3, H: 0, wall: "N", sy: 100.2, near: [10, 100, 12, 8] });
fuAdd({ id: "gbCeil", kind: "ceil", n: "لمبة الحمام", f: 0, x: 33, y: 105, w: 5, d: 5, H: 0, wall: "C", lk: "gbL" });
fuAdd({ id: "gbSwitch", kind: "switch", n: "مفتاح نور الحمام", f: 0, x: 55.2, y: 119.5, w: 1.6, d: 0, H: 0, wall: "S", sy: 140.5, lk: "gbL", rn: "الحمام", near: [50, 106, 10, 12] });
// الممر الأرضي
fuAdd({ id: "hamper", kind: "hamper", n: "سلة الغسيل (الخيزران)", f: 0, x: 71, y: 100.8, w: 6.4, d: 6.2, H: 6, ct: "hamper" });
fuAdd({ id: "hlCeil", kind: "ceil", n: "لمبة الممر", f: 0, x: 84, y: 114, w: 5, d: 5, H: 0, wall: "C", lk: "hlL" });
fuAdd({ id: "hlSwitch", kind: "switch", n: "مفتاح نور الممر", f: 0, x: 78.2, y: 92, w: 1.6, d: 0, H: 0, wall: "N", sy: 100.1, lk: "hlL", rn: "الممر", near: [72, 100, 12, 10] });
// حبل الغسيل الجديد (برا، بالحوش الجانبي غرب جناح المطبخ)
fuAdd({ id: "line", kind: "cline", n: "حبل الغسيل", out: 1, f: 0, x: 8, y: 40, w: 54, d: 1.6, H: 13, hit: false, ct: "line", near: [6, 34, 58, 14], posts: [[9, 41], [61, 41]] });
// ---- ستارة الدش (قطعة ثانية فوق الحوض عشان ستيفن يبان وراها) ----
fuAdd({ id: "gbShCur", kind: "shcur", n: "ستارة الدش البلاستيكية", f: 0, x: 10.4, y: 100.4, w: 11, d: 13.5, H: 13, hit: false, ct: "gbCaddy", near: [10, 100, 12, 15] });
FUID.gbShower.flat = 1; FUID.gbShower.under = 1;
var _FU_DLHM = FU_DL;
FU_DL = function (dl) { var n0 = dl.length; _FU_DLHM(dl); for (var i = n0; i < dl.length; i++) if (dl[i].u && dl[i].u.under) dl[i].y = -5.5e8; };

// ======================================================================
// ---------- الرسم: الحمام والممر وحبل الغسيل ----------
// ======================================================================
function hmSl(ct, si) { var C = FUC[ct]; return si == null ? C.s.map(function (s) { return s.slots.join(","); }).join("|") : C.s[si].slots.join(","); }
function hmTile(g, x, y, w, h, c, gc, sz) { fR(g, x, y, w, h, c); for (var tx = x; tx < x + w; tx += sz) fR(g, tx, y, 1, h, gc); for (var ty = y; ty < y + h; ty += sz) fR(g, x, ty, w, 1, gc); }
// حوض الدش (من فوق): أرضية بيضاء مع فتحة التصريف، وبلل لو الماء شغال
function hmPaintShower(o, g, rng) {
  var W = o.w * FR, D = o.d * FR;
  fR(g, 0, 0, W, D, "#e8ecee"); fR(g, 2, 2, W - 4, D - 4, "#f6f8f8"); fR(g, 2, 2, W - 4, 1, "#ffffff"); fR(g, 2, D - 3, W - 4, 1, "#d0d6da");
  for (var i = 0; i < 6; i++) fR(g, 4 + rng() * (W - 8), 4 + rng() * (D - 8), 2, 1, "#e0e6ea");
  fEl(g, W / 2, D - 9, 3, 2, "#9aa2a8"); fEl(g, W / 2, D - 9, 2, 1.2, "#5a626a"); for (var s = -2; s <= 2; s += 2) fP(g, W / 2 + s, D - 9, "#c8ccd0");
  fR(g, 0, 0, W, 1, "#c0c8cc"); fR(g, W - 1, 0, 1, D, "#c0c8cc");
}
// ستارة الدش + رأس الدش والخلاط على الجدار
function hmPaintShCur(o, g, rng) {
  var W = o.w * FR, D = o.d * FR, HH = o.H * FR, cl = FUS.shCur;
  // على الجدار: ماسورة، رأس الدش، الخلاط
  fR(g, W / 2 - 1, 4, 2, HH - 18, "#b8c0c8"); fR(g, W / 2 - 1, 4, 1, HH - 18, "#e8eef2");
  fR(g, W / 2 - 6, 2, 12, 4, "#c8d0d8"); fR(g, W / 2 - 6, 2, 12, 1, "#f4f8fa"); fR(g, W / 2 - 5, 6, 10, 1, "#7a8288"); for (var h = -4; h <= 4; h += 2) fP(g, W / 2 + h, 6, "#4a5258");
  fR(g, W / 2 - 4, HH - 16, 8, 5, "#c8d0d8"); fR(g, W / 2 - 4, HH - 16, 8, 1, "#f4f8fa"); fEl(g, W / 2, HH - 13.5, 1.6, 1.6, FUS.shT == 2 ? "#e8584a" : (FUS.shT == 0 ? "#4a9ae8" : "#9a8ad0"));
  // القضيب (حرف L فوق الحوض)
  fR(g, 0, D - 2 + 0, W, 1, "#a8b0b8"); fR(g, W - 2, 0, 1, D, "#a8b0b8");
  // الستارة البلاستيكية الشفافة: مسكّرة = تغطي الواجهة والجنب، مفتوحة = مجموعة على الطرف الشرقي
  var col = "rgba(214,232,244,0.42)", fold = "rgba(255,255,255,0.55)", dk = "rgba(150,176,196,0.45)";
  if (cl) {
    for (var x = 0; x < W - 1; x++) { var fy = D - 1 + (x % 5 == 0 ? 1 : 0); g.fillStyle = x % 5 == 0 ? fold : (x % 5 == 3 ? dk : col); g.fillRect(x, fy, 1, HH - 1); }
    for (var y2 = 0; y2 < D + HH - 2; y2++) { g.fillStyle = y2 % 6 == 0 ? fold : col; g.fillRect(W - 3, y2, 2, 1); }
    for (var r2 = 1; r2 < W - 1; r2 += 4) fP(g, r2, D - 1, "#e8eef2");
  } else {
    for (var b = 0; b < 7; b++) { g.fillStyle = b % 2 ? fold : col; g.fillRect(W - 8 + b, D - 1, 1, HH - 1); }
    for (var y3 = 0; y3 < D; y3++) { g.fillStyle = y3 % 6 == 0 ? fold : col; g.fillRect(W - 3, y3, 2, 1); }
  }
  // رف الدش (زاوية): الشامبو والصابون والليفة
  var sl = FUC.gbCaddy.s[0].slots.filter(function (z) { return z; });
  fR(g, 2, HH - 6, 12, 2, "#c8d0d8"); fR(g, 2, HH - 6, 12, 1, "#f0f4f6");
  sl.slice(0, 3).forEach(function (id, i) { var k = fuIK(id), c = fuCol(id), c2 = fuCol2(id), x = 3 + i * 4; if (k == "loofah") { fEl(g, x + 1.5, HH - 8, 2, 1.6, c); fP(g, x + 1, HH - 9, c2); } else { fR(g, x, HH - 12, 3, 6, c); fR(g, x, HH - 10, 3, 2, c2); fR(g, x + 1, HH - 13, 1, 1, c2); } });
}
function hmPaintToilet(o, g, rng) {
  var W = o.w * FR, D = o.d * FR, HH = o.H * FR, P = o.pad[2] * FR, wc = "#f8f8f6", lid = FUS.tLid;
  // الخزان على الجدار وزر السيفون
  fR(g, 1, 2, W - 2, P + 6, "#eeeeec"); fR(g, 1, 2, W - 2, 2, "#ffffff"); fR(g, W - 2, 2, 1, P + 6, "#d0d0cc"); fR(g, 1, P + 7, W - 2, 1, "#c8c8c4");
  fEl(g, W / 2, 5, 2.4, 1.4, FUS.tFl ? "#c8ccd0" : "#e0e4e8"); fEl(g, W / 2, 5, 1.6, 0.8, "#a8b0b8");
  // حامل ورق الحمام على الجدار (يسار)
  if (FUS.tRoll > 0) { fR(g, -1, P - 3, 3, 5, "#ffffff"); fR(g, -1, P + 2, 3, Math.min(6, FUS.tRoll / 30), "#f8f8f4"); } else fR(g, -1, P - 2, 3, 2, "#c8a878");
  // الكرسي من فوق
  var top = P + 6;
  fEl(g, W / 2, top + D / 2 - 1, W / 2 - 1, D / 2 - 3, "#e8e8e4");
  if (lid) { fEl(g, W / 2, top + D / 2 - 1, W / 2 - 1.5, D / 2 - 3.5, wc); fEl(g, W / 2 - 1, top + D / 2 - 3, W / 2 - 4, D / 2 - 7, "#ffffff"); }
  else {
    fEl(g, W / 2, top + D / 2, W / 2 - 2, D / 2 - 4, wc); fEl(g, W / 2, top + D / 2 + 1, W / 2 - 5, D / 2 - 8, "#d8e2e8"); fEl(g, W / 2, top + D / 2 + 2, W / 2 - 7, D / 2 - 11, FUS.tFl ? "#e8dca0" : "#bcd8ec");
    fR(g, 3, top - 3, W - 6, 4, "#f4f4f2"); fR(g, 3, top - 3, W - 6, 1, "#ffffff"); // الغطاء مرفوع على الخزان
  }
  // القاعدة (من قدام)
  fR(g, 5, top + D - 4, W - 10, HH, "#f0f0ee"); fR(g, 5, top + D - 4, 1, HH, "#ffffff"); fR(g, W - 6, top + D - 4, 1, HH, "#cfcfcb"); fR(g, 4, top + D - 5 + HH, W - 8, 1, "#bdbdb8");
}
function hmPaintSink(o, g, rng) {
  var W = o.w * FR, D = o.d * FR, HH = o.H * FR, P = o.pad[2] * FR;
  // المرآة الدائرية (إطار بلاستيك أبيض) + الرف الزجاجي تحتها
  var mx = W / 2, my = 15, R = 12;
  fEl(g, mx, my, R + 2, R + 2, "#f6f6f4"); fEl(g, mx, my, R, R, "#a8c8dc"); fEl(g, mx - 3, my - 4, R - 5, R - 6, "#c4dcea"); fLine(g, mx - 7, my - 2, mx - 3, my - 7, "#e8f4fa");
  if (FUS.fog > 0.05) { g.globalAlpha = Math.min(0.85, FUS.fog); fEl(g, mx, my, R, R, "#e8eef0"); g.globalAlpha = 1; }
  fR(g, 2, 30, W - 4, 2, "rgba(220,236,244,0.85)"); fR(g, 2, 30, W - 4, 1, "#ffffff"); fR(g, 3, 32, 1, 2, "#c8ccd0"); fR(g, W - 4, 32, 1, 2, "#c8ccd0");
  var sh = FUC.gbShelf.s[0].slots.filter(function (z) { return z; }), tbs = sh.filter(function (z) { return fuIK(z) == "tbrush"; }), rest = sh.filter(function (z) { return fuIK(z) != "tbrush"; });
  if (tbs.length) { fR(g, 3, 26, 4, 4, "rgba(230,240,246,0.9)"); tbs.forEach(function (id, i) { fR(g, 3 + i % 4, 21 + (i % 2), 1, 6, fuCol(id)); }); }
  rest.slice(0, 6).forEach(function (id, i) { var c = fuCol(id), c2 = fuCol2(id), x = 9 + i * 3.6, k = fuIK(id); if (k == "barsoap") fR(g, x, 28, 3, 2, c); else { fR(g, x, 25, 2.6, 5, c); fR(g, x, 27, 2.6, 1, c2); } });
  // الحوض (من فوق) والحنفية
  var t = P;
  fR(g, 0, t, W, D, "#f6f6f4"); fR(g, 0, t, W, 1, "#ffffff"); fEl(g, W / 2, t + D / 2 + 1, W / 2 - 3, D / 2 - 3, "#dfe6ea"); fEl(g, W / 2, t + D / 2 + 2, W / 2 - 5, D / 2 - 5, "#ccd8de"); fP(g, W / 2, t + D / 2 + 3, "#6a7278");
  fR(g, W / 2 - 1, t + 1, 2, 5, "#c8d0d8"); fR(g, W / 2 - 1, t + 1, 1, 5, "#f4f8fa"); fEl(g, W / 2, t + 1.5, 2, 1, "#e0e6ea"); // صنبور معدني لامع
  var ex = FUC.gbSink.s[0].slots.filter(function (z) { return z; }); ex.slice(0, 2).forEach(function (id, i) { g.drawImage(fuIcon(PKDEF[id].item), i ? W - 9 : 1, t + 1, 8, 8); });
  // خزانة تحت المغسلة (بابين)
  fR(g, 1, t + D, W - 2, HH, "#f2f2ee"); fR(g, 1, t + D, W - 2, 1, "#ffffff"); fR(g, W / 2 - 0.5, t + D + 2, 1, HH - 3, "#d4d4ce"); fR(g, 3, t + D + HH - 1, W - 6, 1, "#c8c8c2");
  fR(g, W / 2 - 3, t + D + HH / 2, 2, 1, "#a8b0b8"); fR(g, W / 2 + 1, t + D + HH / 2, 2, 1, "#a8b0b8");
}
function hmPaintWasher(o, g, rng, dry) {
  var W = o.w * FR, D = o.d * FR, HH = o.H * FR, run = dry ? FUS.dEnd : FUS.wEnd, door = dry ? FUS.dDoor : FUS.wDoor, top = FUC[dry ? "dryer" : "washer"].s[1].slots.filter(function (z) { return z; });
  fR(g, 0, 0, W, D, "#f4f4f2"); fR(g, 0, 0, W, 1, "#ffffff"); fR(g, W - 1, 0, 1, D, "#d0d0cc"); for (var i = 0; i < 4; i++) fP(g, 2 + rng() * (W - 4), 2 + rng() * (D - 4), "#e4e4e0");
  top.forEach(function (id, j) { var k = fuIK(id), c = fuCol(id), c2 = fuCol2(id), x = 3 + j * 13;
    if (k == "detergent") { fR(g, x, 4, 11, 12, c); fR(g, x, 4, 11, 2, "#ffffff"); fR(g, x + 1, 8, 9, 5, c2); fR(g, x + 2, 9, 3, 3, "#f4f2ea"); fR(g, x, 15, 11, 1, shade(c, -0.3)); }
    else if (k == "pegbag") { fEl(g, x + 5, 12, 6, 5, c); for (var py = 9; py < 16; py += 2) for (var px = x + 1; px < x + 10; px += 2) fP(g, px, py, shade(c, -0.2)); fR(g, x + 3, 10, 1, 3, "#d8b884"); fR(g, x + 6, 11, 1, 3, "#5aa8e8"); fR(g, x + 4, 6, 3, 2, c2); }
    else g.drawImage(fuIcon(PKDEF[id].item), x, 4, 11, 11); });
  // الواجهة
  fR(g, 0, D, W, HH, "#f0f0ee"); fR(g, 0, D, W, 1, "#ffffff"); fR(g, 0, D + HH - 1, W, 1, "#bcbcb6"); fR(g, W - 1, D, 1, HH, "#d4d4ce");
  fR(g, 1, D + 1, W - 2, 6, "#e4e6e8"); fR(g, 2, D + 2, 7, 3, "#d8dadc"); fR(g, 2, D + 2, 7, 1, "#f4f6f8"); // درج المسحوق
  fR(g, W - 12, D + 2, 7, 3, "#2a3a2a"); if (run && fuPower()) { fR(g, W - 11, D + 3, 1, 1, "#6aff8a"); fR(g, W - 9, D + 3, 1, 1, "#6aff8a"); fR(g, W - 7, D + 3, 1, 1, "#6aff8a"); }
  fEl(g, W - 3, D + 3.5, 1.6, 1.6, "#c8ccd0"); fP(g, W - 3, D + 2, "#5a626a");
  var cx = W / 2, cy = D + 7 + (HH - 8) / 2, R = Math.min(W / 2 - 3, (HH - 9) / 2);
  fEl(g, cx, cy, R + 1.5, R + 1.5, "#d8dce0"); fEl(g, cx, cy, R, R, door ? "#5a6066" : "#3a4248");
  var inn = FUC[dry ? "dryer" : "washer"].s[0].slots.filter(function (z) { return z; });
  inn.slice(0, 5).forEach(function (id, j) { var a = j * 1.3 + (run ? (performance.now() / 300) : 0); fEl(g, cx + Math.cos(a) * R * 0.45, cy + Math.sin(a) * R * 0.45 + 1, R * 0.35, R * 0.25, shade(fuCol(id), -0.2)); });
  if (!door) { fEl(g, cx - 1, cy - 1, R - 2, R - 2, "rgba(180,210,230,0.22)"); fLine(g, cx - R + 3, cy - 2, cx - 2, cy - R + 3, "rgba(255,255,255,0.6)"); }
  else { fEl(g, cx - R - 2, cy, 3, R + 1, "#d8dce0"); fEl(g, cx - R - 2, cy, 1.6, R - 1, "#8a9aa6"); }
  if (!dry && FUS.wDet > 0) fR(g, 3, D + 3, 5, 1, "#8ab8f0");
}
function hmPaintHamper(o, g, rng) {
  var W = o.w * FR, D = o.d * FR, HH = o.H * FR, wc = "#b8925a", sl = FUC.hamper.s[0].slots.filter(function (z) { return z; });
  fEl(g, W / 2, D / 2, W / 2, D / 2, shade(wc, -0.1)); fEl(g, W / 2, D / 2, W / 2 - 1.5, D / 2 - 1.5, sl.length ? shade(fuCol(sl[0]), -0.1) : "#5a4228");
  sl.slice(0, 4).forEach(function (id, i) { fEl(g, W / 2 + (i - 1.5) * 3, D / 2 + (i % 2) * 2 - 1, 3, 2, fuCol(id)); });
  for (var y = D / 2; y < D / 2 + HH; y++) { var rw = W / 2 - 0.5; fR(g, W / 2 - rw, y, rw * 2, 1, (y % 3 == 0) ? shade(wc, -0.25) : (y % 3 == 1 ? wc : shade(wc, 0.12))); }
  for (var x = 2; x < W - 1; x += 3) fR(g, x, D / 2, 1, HH, "rgba(90,60,30,0.35)");
  fEl(g, W / 2, D / 2 + HH, W / 2 - 0.5, 1.5, shade(wc, -0.35));
  fR(g, 1, D / 2 + 3, 2, 3, "#8a6a40"); fR(g, W - 3, D / 2 + 3, 2, 3, "#8a6a40"); // المقابض
}
function hmPaintRail(o, g, rng) {
  var W = o.w * FR, D = o.d * FR, HH = o.H * FR, sl = FUC.gbRail.s[0].slots.filter(function (z) { return z; }), cl = FUC.gbRail.s[1].slots.filter(function (z) { return z; });
  fR(g, W - 3, 0, 3, D + 10, "#f2f2ee"); fR(g, W - 3, 0, 1, D + 10, "#ffffff"); fR(g, W - 1, 0, 1, D + 10, "#c8c8c2");
  for (var h = 0; h < 3; h++) fR(g, W - 5, 2 + h * 9, 3, 1, "#b8c0c8");
  sl.forEach(function (id, i) { var c = fuCol(id), y = 3 + i * 9, L = fuIK(id) == "btowel" ? 15 : 10; fR(g, 0, y, W - 4, L, c); fR(g, 0, y, W - 4, 1, shade(c, 0.2)); fR(g, 0, y + L - 2, W - 4, 1, fuCol2(id)); fR(g, 0, y, 1, L, shade(c, -0.15)); var s = FUST[id]; if (s && s.wet > 0.3) fR(g, 1, y + L, 1, 1, "#8ac8f0"); });
  cl.slice(0, 3).forEach(function (id, i) { var c = fuCol(id), y = D + 2 + i * 2; fR(g, 0, y, W - 4, 6, c); fR(g, 0, y, W - 4, 1, shade(c, 0.2)); });
}
function hmPaintVent(o, g) {
  var W = o.w * FR, D = o.d * FR;
  fR(g, 0, 0, W, D, "#e8ecee"); fR(g, 0, 0, W, 1, "#ffffff"); fR(g, 1, 1, W - 2, D - 2, FUS.vent ? "#3a4248" : "#d8dce0");
  for (var y = 2; y < D - 1; y += 2) fR(g, 1, y, W - 2, 1, FUS.vent ? "#c8ccd0" : "#eef0f2");
}
// حبل الغسيل الجديد: عمودين حديد بشكل T، حبلين، والملابس معلّقة بالملاقط
function hmPaintLine(o, g, rng, sw) {
  var W = o.w * FR, D = o.d * FR, HH = o.H * FR, base = HH + D - 2, ry = 6;
  function post(x) {
    fR(g, x - 1, ry - 1, 3, base - ry + 2, "#7a8088"); fR(g, x - 1, ry - 1, 1, base - ry + 2, "#a8b0b8"); fR(g, x + 1, ry - 1, 1, base - ry + 2, "#4a5058");
    fR(g, x - 4, ry - 2, 9, 2, "#6a7078"); fR(g, x - 4, ry - 2, 9, 1, "#9aa2aa"); fP(g, x - 3, ry - 1, "#a86a3a"); fP(g, x + 3, ry - 2, "#a86a3a"); // صدأ
    fR(g, x - 2, base, 5, 2, "#6a5a48"); fR(g, x - 2, base, 5, 1, "#8a7a64");
    for (var i = 0; i < 4; i++) fP(g, x - 2 + rng() * 4, ry + rng() * (base - ry), "#5a6068");
  }
  post(4); post(W - 4);
  for (var x = 4; x < W - 4; x++) { var sag = Math.round(Math.sin((x - 4) / (W - 8) * Math.PI) * 3); fP(g, x, ry - 2 + sag, "#e8e4d8"); fP(g, x, ry + sag, "#d8d4c8"); }
  var sl = FUC.line.s[0].slots, step = (W - 16) / 8;
  sl.forEach(function (id, i) {
    if (!id) return; var x0 = 8 + i * step, sag = Math.round(Math.sin((x0 + step / 2 - 4) / (W - 8) * Math.PI) * 3), sway = sw ? Math.round(Math.sin(sw + i) * 1) : 0;
    hmHangPx(g, x0 + 1 + sway, ry + sag, step - 2, id, 1);
  });
  var pg = FUC.line.s[1].slots.filter(function (z) { return z; }).length;
  for (var p = 0; p < Math.min(pg, 14); p++) { var px = W - 10 - p * 3, sg = Math.round(Math.sin((px - 4) / (W - 8) * Math.PI) * 3); fR(g, px, ry - 3 + sg, 1, 3, p % 3 ? "#d8b884" : "#5aa8e8"); }
}
// قطعة معلّقة (بكسل): قميص بأكمام، بنطلون برجلين، منشفة، جورب… والمبلولة أغمق وتقطّر
function hmHangPx(g, x, y, w, id, sc) {
  var k = fuIK(id), c = fuCol(id), s = FUST[id] || {}, wt = s.wet || 0, cc = wt > 0.2 ? shade(c, -0.25 * wt) : c, d = shade(cc, -0.22), l = shade(cc, 0.16), cx = x + w / 2;
  function R(a, b, ww, hh, col) { fR(g, a, b, ww * sc, hh * sc, col); }
  if (k == "pants") { R(cx - 4, y + 1, 8, 3, cc); R(cx - 4, y + 4, 3.4, 14, cc); R(cx + 0.6, y + 4, 3.4, 14, cc); R(cx - 4, y + 1, 8, 1, l); R(cx - 0.6, y + 4, 1.2, 10, d); }
  else if (k == "socks") { R(cx - 1, y + 1, 2.4, 7, cc); R(cx - 1, y + 7, 4, 2, cc); R(cx - 1, y + 1, 2.4, 1, l); }
  else if (k == "under") { R(cx - 3, y + 1, 6, 5, cc); R(cx - 1, y + 6, 2, 1, cc); R(cx - 3, y + 1, 6, 1, l); }
  else if (k == "ftowel" || k == "btowel" || k == "apron" || k == "blanket") { var hh = k == "btowel" ? 16 : (k == "blanket" ? 18 : 11); R(x + 1, y + 1, w - 2, hh, cc); R(x + 1, y + 1, w - 2, 1, l); R(x + 1, y + hh - 1, w - 2, 1, fuCol2(id)); R(x + w - 2, y + 1, 1, hh, d); }
  else if (k == "dress" || k == "abaya" || k == "thobe") { R(cx - 3, y + 1, 6, 5, cc); for (var yy = 6; yy < 20; yy++) { var ww2 = 3 + (yy - 6) * 0.25; R(cx - ww2, y + yy, ww2 * 2, 1, cc); } R(cx - 3, y + 1, 6, 1, l); }
  else { R(cx - 3.5, y + 1, 7, 10, cc); R(cx - 6, y + 1, 2.6, k == "tee" || k == "vest" ? 3 : 7, cc); R(cx + 3.4, y + 1, 2.6, k == "tee" || k == "vest" ? 3 : 7, cc); R(cx - 3.5, y + 1, 7, 1, l); R(cx + 3, y + 2, 0.6, 9, d); if (k == "shirt") for (var b = y + 3; b < y + 10; b += 2) fP(g, cx, b, d); }
  if (s.dirt > 0.45) { fP(g, cx - 1, y + 5, "#6a5a3a"); fP(g, cx + 1, y + 8, "#5a6a3a"); }
  // الملاقط فوق
  var pg = (s.pegs || []).length || (s.line ? 2 : 0);
  for (var p = 0; p < pg; p++) { var px = pg == 1 ? cx : (p ? x + w - 3 : x + 2); fR(g, px, y - 2, 1, 4, p ? "#5aa8e8" : "#d8b884"); }
  if (wt > 0.4) fP(g, cx, y + 14 + (Math.floor(performance.now() / 400) % 3), "#8ac8f0");
}

var _fuDrawRaw0HM = fuDrawRaw0;
fuDrawRaw0 = function (o) {
  var bx = fuBX(o), by = fuBY(o), x = bx + o.x - o.pad[0], y = by + o.y - o.H - o.pad[2], wU = o.w + o.pad[0] + o.pad[1], hU = o.d + o.H + o.pad[2], c = null, sh = true;
  switch (o.kind) {
    case "shower": c = fuSprite(o, "t" + (FUS.flWet > 0.2 ? 1 : 0), function (g, r) { hmPaintShower(o, g, r); }, o.w, o.d); y = by + o.y; sh = false; break;
    case "shcur": c = fuSprite(o, FUS.shCur + ":" + FUS.shT + ":" + hmSl("gbCaddy"), function (g, r) { hmPaintShCur(o, g, r); }, o.w, o.d + o.H); sh = false;
      fuBlit(c, x, y); hmShowerWater(o, bx, by); return;
    case "toilet": c = fuSprite(o, FUS.tLid + ":" + FUS.tFl + ":" + (FUS.tRoll > 0 ? Math.ceil(FUS.tRoll / 30) : 0), function (g, r) { hmPaintToilet(o, g, r); }, wU, hU); break;
    case "bsink": c = fuSprite(o, hmSl("gbShelf") + ":" + hmSl("gbSink") + ":" + Math.round(FUS.fog * 5), function (g, r) { hmPaintSink(o, g, r); }, wU, hU);
      fuBlit(c, x, y); if (FUS.bTap) hmStream(bx + o.x + o.w / 2, by + o.y - o.H + 1.6, 1.6); return;
    case "washer": case "dryer":
      var dry = o.kind == "dryer", run = dry ? FUS.dEnd : FUS.wEnd, fr = run && fuPower() ? Math.floor(performance.now() / 300) % 4 : 0;
      c = fuSprite(o, hmSl(o.ct) + ":" + (dry ? FUS.dDoor : FUS.wDoor) + ":" + fr + ":" + (run ? 1 : 0) + ":" + FUS.wDet + ":" + fuPower(), function (g, r) { hmPaintWasher(o, g, r, dry); }, wU, hU);
      if (run && fuPower()) x += (Math.floor(performance.now() / 70) % 2 ? 0.08 : -0.08); break;
    case "hamper": c = fuSprite(o, hmSl("hamper"), function (g, r) { hmPaintHamper(o, g, r); }, wU, hU + 1); break;
    case "trail": c = fuSprite(o, hmSl("gbRail"), function (g, r) { hmPaintRail(o, g, r); }, wU, hU + 2.5); sh = false; break;
    case "vent": c = fuSprite(o, "v" + FUS.vent, function (g) { hmPaintVent(o, g); }, o.w, o.d); y = by + o.y; sh = false; break;
    case "cline":
      var wind = wxIs("gale") + wxIs("breeze") * 0.5 + (WX.ev && WX.ev.storm ? 0.6 : 0), sw = wind > 0.1 ? (Math.floor(performance.now() / 260) % 6) * 1.05 : 0;
      ctx.fillStyle = "rgba(0,0,0,0.16)"; o.posts.forEach(function (p) { ctx.fillRect(bx + p[0] - 4, by + p[1] - 0.6, 3.6, 1.2); });
      c = fuSprite(o, hmSl("line") + ":" + sw + ":" + Object.keys(FUST).length, function (g, r) { hmPaintLine(o, g, r, sw); }, o.w, o.d + o.H); sh = false; break;
  }
  if (!c) { _fuDrawRaw0HM(o); return; }
  if (sh && !o.flat && !o.wall) { ctx.fillStyle = "rgba(0,0,0,0.16)"; ctx.fillRect(bx + o.x - 1.2, by + o.y + 0.6, o.w, o.d); }
  fuBlit(c, x, y);
  if (showReds && o.hit) { ctx.strokeStyle = "rgba(255,40,40,0.9)"; ctx.lineWidth = 0.4; ctx.strokeRect(bx + o.x, by + o.y, o.w, o.d); }
};
// ماء الحنفية (خيط رفيع يلمع)
function hmStream(x, y, L) { var t = performance.now() / 90; ctx.fillStyle = "rgba(170,215,245,0.85)"; ctx.fillRect(x - 0.12, y, 0.24, L); ctx.fillStyle = "rgba(255,255,255,0.8)"; ctx.fillRect(x - 0.06, y + (t % 1) * L, 0.12, 0.3); }
// ماء الدش: خطوط تنزل من الرأس، وبخار لو حار
function hmShowerWater(o, bx, by) {
  if (!FUS.shw) return;
  var t = performance.now() / 1000, x0 = bx + o.x + o.w / 2, top = by + o.y - o.H + 1.6, bot = by + o.y + o.d - 3;
  for (var i = 0; i < 16; i++) { var ph = (t * 2.6 + i * 0.137) % 1, dx = (i % 5 - 2) * 0.55 + (i % 3) * 0.2, yy = top + ph * (bot - top); ctx.fillStyle = "rgba(180,220,250," + (0.55 - ph * 0.25).toFixed(2) + ")"; ctx.fillRect(x0 + dx * (0.4 + ph), yy, 0.16, 1.1); }
  if (FUS.shT == 2) for (var j = 0; j < 4; j++) { var p2 = (t * 0.25 + j * 0.25) % 1; ctx.fillStyle = "rgba(255,255,255," + (0.18 * (1 - p2)).toFixed(2) + ")"; ctx.beginPath(); ctx.ellipse(x0 + (j - 1.5) * 2.2, top + 4 - p2 * 8, 2 + p2 * 2, 1.2 + p2, 0, 0, 6.3); ctx.fill(); }
}
// ======================================================================
// ---------- صور الحاويات (UI PIC): الحمام، الغسالة، المجففة، السلة، الحبل ----------
// ======================================================================
var _fuSceneHM = fuScene;
fuScene = function (C) {
  var id = C.id;
  if (id == "gbCaddy") return { W: 256, H: 214, bg: hmBgShower, secs: [{ r: [150, 104, 96, 40], lay: "free" }] };
  if (id == "gbSink") return { W: 256, H: 214, bg: hmBgSink, secs: [{ r: [150, 150, 96, 48], lay: "free" }] };
  if (id == "gbShelf") return { W: 256, H: 130, bg: hmBgShelf, secs: [{ r: [8, 44, 240, 56], lay: "row" }] };
  if (id == "gbUnder") return { W: 240, H: 150, bg: hmBgCab, secs: [{ r: [30, 30, 180, 94], lay: "free" }] };
  if (id == "gbRail") return { W: 220, H: 200, bg: hmBgRail, secs: [{ r: [16, 22, 188, 76], lay: "hook", n: 3 }, { r: [16, 118, 188, 70], lay: "hang" }] };
  if (id == "washer" || id == "dryer") return { W: 256, H: 250, bg: hmBgWasher, secs: [{ r: [86, 128, 84, 66], lay: "free", drum: 1 }, { r: [16, 8, 224, 48], lay: "free" }] };
  if (id == "hamper") return { W: 220, H: 170, bg: hmBgHamper, secs: [{ r: [40, 34, 140, 96], lay: "free" }] };
  if (id == "line") return { W: 320, H: 200, bg: hmBgLine, secs: [{ r: [14, 40, 292, 110], lay: "line" }, { r: [14, 160, 292, 30], lay: "free" }] };
  return _fuSceneHM(C);
};
var _fuDrawSecHM = fuDrawSec;
fuDrawSec = function (g, C, sec, si, q) {
  if (q.drum && !(C.id == "dryer" ? FUS.dDoor : FUS.wDoor)) return; // الباب مسكّر: ما تقدر تحط ولا تاخذ
  if (q.lay == "line") {
    var r = q.r, step = r[2] / 8;
    sec.slots.forEach(function (id, i) {
      var x0 = r[0] + i * step;
      if (id) { hmHangPx(g, x0 + 2, r[1] + 6, step - 4, id, 3.2); fuHit(x0, r[1], step, r[3], { id: id, ct: C.id, si: si, lineSlot: i }); }
      else fuHit(x0, r[1], step, r[3], { lineSlot: i, ct: C.id, si: si, empty: 1 });
    });
    return;
  }
  _fuDrawSecHM(g, C, sec, si, q);
};
function hmBgShower(g, S, C, rng) {
  FU_HITS.length = 0;
  hmTile(g, 0, 0, S.W, S.H, "#f6f7f8", "#d4d8dc", 24);
  fR(g, 0, 170, S.W, 44, "#5a5e66"); for (var x = 0; x < S.W; x += 12) fR(g, x, 170, 1, 44, "#44484e"); fR(g, 0, 170, S.W, 2, "#6a6e76");
  fR(g, 20, 186, 216, 20, "#e8ecee"); fEl(g, 128, 196, 6, 3, "#8a9298"); // الحوض
  fR(g, 60, 6, 8, 120, "#b8c0c8"); fR(g, 60, 6, 2, 120, "#eef2f4"); fR(g, 40, 2, 48, 10, "#c8d0d8"); fR(g, 40, 2, 48, 2, "#f4f8fa"); for (var h = 44; h < 86; h += 4) fP(g, h, 11, "#4a5258");
  // الخلاط: المقبض يحدد الحرارة، والضغط يشغّل/يطفي
  var mc = FUS.shT == 2 ? "#e8584a" : (FUS.shT == 0 ? "#4a9ae8" : "#9a7ad0");
  fR(g, 44, 112, 40, 26, "#c8d0d8"); fR(g, 44, 112, 40, 2, "#f4f8fa"); fEl(g, 64, 125, 9, 9, "#e0e6ea"); fEl(g, 64, 125, 6, 6, mc); fR(g, 63, 116, 2, 6, "#5a626a");
  fuLabel(g, FUS.shT == 2 ? "حار" : (FUS.shT == 0 ? "بارد" : "دافي"), 64, 150, "#4a5058");
  fR(g, 90, 112, 26, 26, FUS.shw ? "#4ab86a" : "#c8d0d8"); fR(g, 90, 112, 26, 2, "#ffffff"); fuLabel(g, FUS.shw ? "شغال" : "طافي", 103, 129, FUS.shw ? "#ffffff" : "#4a5058");
  if (FUS.shw) for (var i = 0; i < 40; i++) { var dx = 46 + rng() * 36, dy = 14 + ((performance.now() / 9 + i * 37) % 150); fR(g, dx, dy, 1, 4, "rgba(150,200,240,0.7)"); }
  // رف الزاوية
  fR(g, 146, 140, 104, 6, "#c8d0d8"); fR(g, 146, 140, 104, 1, "#f4f8fa"); fR(g, 150, 146, 2, 8, "#a8b0b8"); fR(g, 244, 146, 2, 8, "#a8b0b8");
  // الستارة
  var cl = FUS.shCur; g.fillStyle = "rgba(200,224,240,0.5)";
  if (cl) { g.fillRect(124, 0, 132, 214); for (var cx = 124; cx < S.W; cx += 8) fR(g, cx, 0, 1, 214, "rgba(255,255,255,0.6)"); }
  else { g.fillRect(232, 0, 24, 214); for (var cx2 = 232; cx2 < S.W; cx2 += 4) fR(g, cx2, 0, 1, 214, "rgba(255,255,255,0.6)"); }
  for (var rr2 = 124; rr2 < S.W; rr2 += 10) fEl(g, cl ? rr2 : 232 + (rr2 - 124) / 6, 3, 2, 2, "#a8b0b8");
  fuHit(44, 112, 40, 40, { act: "shT" }); fuHit(90, 112, 26, 26, { act: "shw" }); fuHit(cl ? 124 : 230, 0, cl ? 132 : 26, 100, { act: "shCur" });
}
function hmBgSink(g, S, C, rng) {
  FU_HITS.length = 0;
  hmTile(g, 0, 0, S.W, S.H, "#f6f7f8", "#d4d8dc", 24);
  // المرآة: انعكاس ستيفن (وجهه، شعره، بلل/وساخة) والبخار
  var mx = 70, my = 70, R = 52;
  fEl(g, mx, my, R + 6, R + 6, "#f8f8f6"); fEl(g, mx, my, R + 3, R + 3, "#e0e0dc"); fEl(g, mx, my, R, R, "#b4cfe0");
  var sk = FU_SKIN, hr = shade(chPal("ستيفن نجيم").h, FUS.bWet > 0.3 ? -0.25 : 0), tp = PS.eq.top[0] ? fuCol(PS.eq.top[0]) : sk;
  fEl(g, mx, my + 62, 40, 30, tp); fR(g, mx - 7, my + 16, 14, 12, shade(sk, -0.08)); fEl(g, mx, my, 21, 25, sk); fEl(g, mx, my - 18, 23, 12, hr); fR(g, mx - 23, my - 18, 6, 18, hr); fR(g, mx + 17, my - 18, 6, 18, hr);
  fR(g, mx - 11, my - 2, 6, 3, "#2a2018"); fR(g, mx + 5, my - 2, 6, 3, "#2a2018"); fP(g, mx - 9, my - 2, "#ffffff"); fP(g, mx + 7, my - 2, "#ffffff"); fR(g, mx - 2, my + 4, 4, 6, shade(sk, -0.12)); fR(g, mx - 6, my + 14, 12, 2, "#b86a5a");
  if (FUS.bWet > 0.3) for (var w = 0; w < 6; w++) fR(g, mx - 18 + w * 7, my - 8 + (w % 3) * 5, 1, 3, "#a8d8f8");
  if (FUS.bDirt > 0.55) for (var dd = 0; dd < 10 * FUS.bDirt; dd++) fR(g, mx - 16 + rng() * 32, my - 10 + rng() * 26, 2, 1, "rgba(110,88,60,0.6)");
  if (FUS.bDust > 0.3) for (var du = 0; du < 30 * FUS.bDust; du++) fP(g, mx - 30 + rng() * 60, my - 30 + rng() * 80, "rgba(176,140,90,0.85)");
  fLine(g, mx - 40, my - 10, mx - 20, my - 36, "rgba(255,255,255,0.7)"); fLine(g, mx - 36, my - 2, mx - 14, my - 30, "rgba(255,255,255,0.4)");
  if (FUS.fog > 0.05) { g.globalAlpha = Math.min(0.9, FUS.fog); fEl(g, mx, my, R, R, "#eef2f4"); g.globalAlpha = 1; fuLabel(g, "المرآة عليها بخار… المسها تمسحها", mx, my + 4, "#8a9aa6"); }
  // المغسلة
  fR(g, 0, 140, S.W, 74, "#f4f4f2"); fR(g, 0, 140, S.W, 3, "#ffffff"); fEl(g, 76, 176, 62, 24, "#dfe6ea"); fEl(g, 76, 179, 56, 18, "#cad6dc"); fEl(g, 76, 183, 4, 2, "#6a7278");
  fR(g, 70, 132, 12, 22, "#c8d0d8"); fR(g, 70, 132, 3, 22, "#f4f8fa"); fR(g, 66, 128, 20, 6, "#d8e0e6"); fEl(g, 76, 154, 4, 2, "#a8b0b8");
  fR(g, 96, 134, 10, 6, FUS.bTap ? "#4a9ae8" : "#c8d0d8"); fR(g, 96, 134, 10, 1, "#ffffff");
  if (FUS.bTap) { fR(g, 75, 154, 3, 24, "rgba(170,215,245,0.85)"); fR(g, 76, 154 + (performance.now() / 20 % 22), 1, 3, "#ffffff"); fEl(g, 76, 180, 10, 4, "rgba(170,215,245,0.5)"); }
  fuLabel(g, FUS.bTap ? "الحنفية مفتوحة" : "الحنفية", 76, 208, "#6a7278");
  fuHit(16, 12, 110, 116, { act: "mirror" }); fuHit(62, 126, 50, 34, { act: "tap" });
}
function hmBgShelf(g, S, C, rng) {
  hmTile(g, 0, 0, S.W, S.H, "#f6f7f8", "#d4d8dc", 24);
  fR(g, 4, 98, S.W - 8, 6, "rgba(210,232,244,0.85)"); fR(g, 4, 98, S.W - 8, 1, "#ffffff"); fR(g, 4, 103, S.W - 8, 1, "rgba(140,170,190,0.6)");
  fR(g, 12, 104, 4, 10, "#c8ccd0"); fR(g, S.W - 16, 104, 4, 10, "#c8ccd0");
}
function hmBgCab(g, S, C, rng) {
  fR(g, 0, 0, S.W, S.H, "#f2f2ee"); fR(g, 8, 8, S.W - 16, S.H - 16, "#d8d6ce"); fR(g, 8, 8, S.W - 16, 3, "#c4c2ba");
  fR(g, 40, 14, 12, S.H - 30, "#b8c0c8"); fR(g, 40, 14, 3, S.H - 30, "#e0e6ea"); fR(g, 40, 14, 60, 8, "#b8c0c8"); // ماسورة الصرف
}
function hmBgRail(g, S, C, rng) {
  hmTile(g, 0, 0, S.W, S.H, "#f6f7f8", "#d4d8dc", 22);
  fR(g, 10, 14, S.W - 20, 8, "#f2f2ee"); fR(g, 10, 14, S.W - 20, 2, "#ffffff"); fR(g, 10, 21, S.W - 20, 1, "#c8c8c2");
  for (var h = 0; h < 3; h++) { var hx = 16 + (h + 0.5) * 188 / 3; fR(g, hx - 2, 18, 4, 10, "#b8c0c8"); fR(g, hx - 2, 26, 6, 2, "#b8c0c8"); }
  fuLabel(g, "ملابس معلّقة (وقت الدش)", S.W / 2, 112, "#8a9298");
}
function hmBgWasher(g, S, C, rng) {
  FU_HITS.length = 0;
  var dry = C.id == "dryer", run = dry ? FUS.dEnd : FUS.wEnd, door = dry ? FUS.dDoor : FUS.wDoor;
  hmTile(g, 0, 0, S.W, S.H, "#f6f7f8", "#d4d8dc", 24);
  fR(g, 8, 4, S.W - 16, 56, "#f8f8f6"); fR(g, 8, 4, S.W - 16, 2, "#ffffff"); fR(g, 8, 58, S.W - 16, 2, "#d4d4ce"); // السطح العلوي
  fR(g, 8, 60, S.W - 16, 186, "#f0f0ee"); fR(g, 8, 60, 2, 186, "#ffffff"); fR(g, S.W - 10, 60, 2, 186, "#cfcfc9");
  fR(g, 12, 64, S.W - 24, 34, "#e2e4e6"); fR(g, 12, 64, S.W - 24, 1, "#f8fafc");
  if (!dry) { fR(g, 16, 68, 56, 24, "#d4d6d8"); fR(g, 16, 68, 56, 2, "#f0f2f4"); fR(g, 38, 84, 12, 3, "#a8acb0"); if (FUS.wDet > 0) { fR(g, 20, 72, 48, 6, "#8ab8f0"); for (var i = 0; i < 20; i++) fP(g, 20 + rng() * 48, 72 + rng() * 6, "#ffffff"); } fuLabel(g, FUS.wDet ? hmFmtG(FUS.wDet) + " مسحوق" : "درج المسحوق", 44, 106, "#6a7278"); fuHit(16, 66, 56, 30, { act: "wDet" }); }
  else { fR(g, 16, 68, 56, 24, "#d8dadc"); for (var lx = 20; lx < 68; lx += 3) fR(g, lx, 72, 1, 16, "#a8acb0"); g.globalAlpha = Math.min(1, FUS.dLint); fR(g, 20, 72, 48, 16, "#b8b4c0"); g.globalAlpha = 1; fuLabel(g, "فلتر الوبر" + (FUS.dLint > 0.6 ? " (مليان!)" : ""), 44, 106, FUS.dLint > 0.6 ? "#c8443a" : "#6a7278"); fuHit(16, 66, 56, 30, { act: "dLint" }); }
  // البرنامج والشاشة وزر التشغيل
  fEl(g, 128, 80, 13, 13, "#d8dcdf"); fEl(g, 128, 80, 10, 10, "#f4f6f8"); var pa = dry ? 0.5 : (FUS.wProg == 30 ? -0.8 : (FUS.wProg == 40 ? 0 : 0.8)); fLine(g, 128, 80, 128 + Math.sin(pa) * 8, 80 - Math.cos(pa) * 8, "#4a5258");
  fuLabel(g, dry ? "تجفيف" : FUS.wProg + "°", 128, 106, "#4a5258"); if (!dry) fuHit(112, 64, 32, 34, { act: "wProg" });
  fR(g, 160, 70, 46, 20, "#2a3a2a");
  var left = run ? Math.max(0, Math.ceil(run - absMin())) : 0;
  g.font = "bold 12px monospace"; g.textAlign = "center"; g.fillStyle = run ? (fuPower() ? "#6aff8a" : "#2a5a3a") : "#3a5a3a"; g.fillText(run ? (fuPower() ? left + "د" : "--") : ((dry ? FUS.dDone : FUS.wDone) ? "End" : "0"), 183, 85);
  fEl(g, 226, 80, 11, 11, run ? "#e8584a" : "#4ab86a"); fEl(g, 226, 80, 8, 8, run ? "#f07a6a" : "#6ad88a"); fuLabel(g, run ? "إيقاف" : "تشغيل", 226, 106, "#4a5258"); fuHit(212, 66, 28, 34, { act: dry ? "dStart" : "wStart" });
  // الباب الدائري
  var cx = 128, cy = 160, R = 62;
  fEl(g, cx, cy, R + 8, R + 8, "#d8dce0"); fEl(g, cx, cy, R + 4, R + 4, "#b8bec4");
  fEl(g, cx, cy, R, R, door ? "#4a5056" : "#2e343a"); for (var h = 0; h < 18; h++) { var a = h / 18 * 6.28 + (run && fuPower() ? performance.now() / 300 : 0); fP(g, cx + Math.cos(a) * (R - 6), cy + Math.sin(a) * (R - 6), "#6a7078"); }
  if (!door) {
    var inn = C.s[0].slots.filter(function (z) { return z; });
    inn.slice(0, 8).forEach(function (id, j) { var a2 = j * 0.8 + (run && fuPower() ? performance.now() / 260 : 0); fEl(g, cx + Math.cos(a2) * 26, cy + Math.sin(a2) * 26 + 6, 16, 10, shade(fuCol(id), -0.15)); });
    if (run && !dry && fuPower()) { g.fillStyle = "rgba(120,180,230,0.35)"; g.fillRect(cx - R + 6, cy + 10, (R - 6) * 2, R - 16); for (var bb = 0; bb < 12; bb++) fEl(g, cx - 40 + rng() * 80, cy + 14 + rng() * 30, 2, 2, "rgba(255,255,255,0.8)"); }
    fEl(g, cx - 4, cy - 6, R - 8, R - 10, "rgba(190,220,240,0.18)"); fLine(g, cx - R + 14, cy - 8, cx - 10, cy - R + 14, "rgba(255,255,255,0.55)");
    fR(g, cx + R + 2, cy - 10, 6, 20, "#c8ccd0");
    fuHit(cx - R, cy - R, R * 2, R * 2, { act: dry ? "dDoor" : "wDoor" });
  } else {
    fEl(g, cx - R - 30, cy, 22, R + 4, "#d8dce0"); fEl(g, cx - R - 30, cy, 14, R - 4, "#8a9aa6"); fLine(g, cx - R - 34, cy - 30, cx - R - 30, cy + 20, "rgba(255,255,255,0.6)");
    fuHit(cx - R - 54, cy - R, 48, R * 2, { act: dry ? "dDoor" : "wDoor" });
  }
}
function hmBgHamper(g, S, C, rng) {
  fR(g, 0, 0, S.W, S.H, "#8a6a4a"); for (var y = 0; y < S.H; y += 8) fR(g, 0, y, S.W, 1, "#7a5a3a");
  fEl(g, 110, 86, 98, 74, "#b8925a"); for (var a = 0; a < 6.28; a += 0.12) fP(g, 110 + Math.cos(a) * 94, 86 + Math.sin(a) * 70, "#8a6a3a");
  fEl(g, 110, 86, 86, 62, "#5a4228"); for (var i = 0; i < 60; i++) fP(g, 30 + rng() * 160, 30 + rng() * 110, "#4a3420");
}
function hmBgLine(g, S, C, rng) {
  var n = nightAmt(), sky = n > 0.5 ? "#1a2238" : (wxOC() > 0.3 ? "#a8b4bc" : "#8fc8ec");
  fR(g, 0, 0, S.W, S.H, sky); fR(g, 0, 150, S.W, 50, season == 3 ? "#e8eef2" : "#5a9a4a"); for (var i = 0; i < 60; i++) fR(g, rng() * S.W, 150 + rng() * 50, 1, 3, season == 3 ? "#d0d8e0" : "#3a7a3a");
  fR(g, 4, 18, 8, 182, "#7a8088"); fR(g, 4, 18, 2, 182, "#a8b0b8"); fR(g, S.W - 12, 18, 8, 182, "#7a8088"); fR(g, S.W - 12, 18, 2, 182, "#a8b0b8");
  fR(g, 0, 14, 20, 6, "#6a7078"); fR(g, S.W - 20, 14, 20, 6, "#6a7078");
  for (var x = 8; x < S.W - 8; x++) { var sag = Math.round(Math.sin((x - 8) / (S.W - 16) * Math.PI) * 8); fP(g, x, 40 + sag, "#f0ece0"); fP(g, x, 41 + sag, "#c8c4b8"); }
  fuLabel(g, "ملاقط ما عليها شي", S.W / 2, 158, "#f4f2ea");
}
// ======================================================================
// ---------- أصوات جديدة: الدش، السيفون، الحنفية، صفارة الغسالة، دوران الحلة، القلي، كسر البيض ----------
// ======================================================================
var _fuSndHM = fuSnd;
fuSnd = function (k, o) {
  if (!SND.ctx || !SND.on) return;
  var t = SND.ctx.currentTime + 0.01, r = Math.random;
  try {
    if (k == "shower") { sNoise(t, 1.6, "bandpass", 2400 + r() * 400, 0.6, 0.07, 0.15); sNoise(t + 0.2, 1.4, "highpass", 5000, 0.5, 0.04, 0.2); return; }
    if (k == "flush") { sNoise(t, 0.3, "lowpass", 500, 1, 0.3, 0.01); sNoise(t + 0.1, 2.4, "bandpass", 700, 0.8, 0.2, 0.2); sNoise(t + 2, 1.5, "bandpass", 1600, 1.2, 0.06, 0.3); return; }
    if (k == "tap") { sNoise(t, 1.2, "bandpass", 1500, 1.4, 0.08, 0.05); return; }
    if (k == "beep") { for (var j = 0; j < 3; j++) sTone(t + j * 0.5, 0.3, 2600, 2600, 0.06, "sine", 0.01); return; }
    if (k == "drum") { sTone(t, 1.3, 70, 64, 0.05, "sawtooth", 0.2); sNoise(t, 1.3, "lowpass", 260, 1, 0.08, 0.2); return; }
    if (k == "sizzle") { sNoise(t, 1.5, "highpass", 3600 + r() * 800, 0.4, 0.08, 0.05); for (var i = 0; i < 4; i++) sNoise(t + r() * 1.3, 0.04, "highpass", 6000, 1, 0.12, 0.002); return; }
    if (k == "crack") { sNoise(t, 0.05, "bandpass", 1800, 2, 0.5, 0.001); sNoise(t + 0.06, 0.2, "lowpass", 900, 1, 0.15, 0.01); return; }
    if (k == "whisk") { for (var w = 0; w < 6; w++) sNoise(t + w * 0.13, 0.08, "bandpass", 2600, 3, 0.15, 0.005); return; }
    if (k == "plate") { sTone(t, 0.25, 1900, 1850, 0.05, "sine", 0.002); sTone(t, 0.2, 3100, 3000, 0.02, "sine", 0.002); return; }
    if (k == "fridge") { sNoise(t, 0.12, "lowpass", 400, 1, 0.3, 0.005); sTone(t + 0.05, 0.6, 120, 118, 0.02, "sine", 0.05); return; }
    if (k == "gas") { sNoise(t, 0.03, "highpass", 4000, 1, 0.4, 0.001); sNoise(t + 0.05, 0.03, "highpass", 4000, 1, 0.4, 0.001); sNoise(t + 0.12, 0.8, "bandpass", 800, 0.5, 0.08, 0.1); return; }
    if (k == "tv") { sNoise(t, 0.35, "bandpass", 3000, 0.6, 0.1, 0.01); sTone(t + 0.1, 0.25, 15600, 15600, 0.01, "sine", 0.01); return; }
  } catch (e) { return; }
  _fuSndHM(k, o);
};

// ======================================================================
// ---------- المرحاض: خزان فوقه لفة احتياط ومعطّر، وصورة UI للغطاء والسيفون والورق ----------
// ======================================================================
fuCt("gbTank", "المرحاض", [["فوق الخزان", null, fuIt("gb_fresh", "spray2", "معطّر جو (ياسمين)", "#f4e4f0", 1, { c2: "#c870a8", info: "معطّر جو صغير بريحة الياسمين." }), 3]]);
FUC.gbTank.cap = 5; FUID.gbToilet.ct = "gbTank";
HM_AMT.gb_fresh = [300, 210, "مل"];
function hmLowerBare() { var e = PS.eq; return !e.bot.length && !e.top.some(function (q) { var k = fuIK(q); return k == "pajama" || k == "dress" || k == "thobe" || k == "abaya" || k == "pinafore"; }); }
function hmNaked() { return !fuEqAll().length; }
function hmFind(key) { // أول غرض من هذا النوع: باليد، على رف المغسلة، المغسلة، رف الدش
  var r = null; ["R", "L"].forEach(function (h) { var it = PS.hands[h]; if (!r && it && PKDEF[it.id] && PKDEF[it.id].item == key) r = it.id; });
  ["gbShelf", "gbSink", "gbCaddy", "gbUnder", "gbTank"].forEach(function (ct) { if (r) return; FUC[ct].s.forEach(function (s) { s.slots.forEach(function (id) { if (!r && id && PKDEF[id].item == key) r = id; }); }); });
  return r;
}
function hmFindK(kind, ctList) { var r = null; ["R", "L"].forEach(function (h) { var it = PS.hands[h]; if (!r && it && fuIK(it.id) == kind) r = it.id; });
  (ctList || ["gbShelf", "gbSink", "gbCaddy"]).forEach(function (ct) { if (r || !FUC[ct]) return; FUC[ct].s.forEach(function (s) { s.slots.forEach(function (id) { if (!r && id && fuIK(id) == kind) r = id; }); }); }); return r; }
POSES.toilet = { n: "جالس على المرحاض", en: 2, sl: 1.05, calm: 1.8, hr: -4, br: -1 };
POSES.shower = { n: "تحت الدش", en: 1, sl: 0.9, wake: 0.12, calm: 1.4 };
function hmSitToilet() {
  var o = FUID.gbToilet, b = BID.s4;
  if (!hmLowerBare()) { log("ستيفن لابس تحت. لازم ينزّل البنطلون (ويخلع اللي تحت) أول."); return; }
  if (player.fuBed) fuLeave(player); if (player.seat) plStandQuiet();
  var lidUp = !FUS.tLid; FUS.tLid = 0; fuClearCache("gbToilet");
  player.preSit = { x: player.x, y: player.y }; player.x = b.x + o.x + o.w / 2; player.y = b.y + o.y + o.d - 0.6; player.pose = "toilet"; player.dir = "S"; FUS.tUse = 0;
  plActT = 0; plHudT = 0; log(lidUp ? "ستيفن جلس على المرحاض." : "ستيفن رفع غطا المرحاض وجلس.");
}
function hmEnterShower() {
  var o = FUID.gbShower, b = BID.s4;
  if (!hmNaked()) { var n = fuEqAll().length; log("ستيفن لابس " + n + " قطع. اخلع ملابسك أول وعلّقها (زر «اخلع ملابسك»)."); return; }
  if (player.fuBed) fuLeave(player); if (player.seat) plStandQuiet();
  player.preSit = { x: player.x, y: player.y }; player.x = b.x + o.x + o.w / 2; player.y = b.y + o.y + o.d - 2.5; player.pose = "shower"; player.dir = "S";
  plActT = 0; plHudT = 0; log("ستيفن دخل الدش." + (FUS.shCur ? "" : " (الستارة مفتوحة… الماء بيطرطش على الأرض)"));
}
var _plStandHM = plStand;
plStand = function () {
  if (player.pose == "toilet" || player.pose == "shower") {
    var was = player.pose; if (player.preSit) { player.x = player.preSit.x; player.y = player.preSit.y; } player.preSit = null; player.pose = null; player.act = "idle"; plActT = 0; plHudT = 0;
    if (was == "toilet") { if (FUS.tUse) FUS.hDirty = 1; log(FUS.tFl ? "ستيفن قام… ونسى يسحب السيفون!" : "ستيفن قام من المرحاض."); }
    else log(FUS.shw ? "ستيفن طلع من تحت الدش… والماء لسا شغال." : "ستيفن طلع من الدش.");
    return;
  }
  _plStandHM();
};
// صفحة الوضعيات: المرحاض والدش (بس لو قريب منهم وظروفهم صح)
var _buildMenuHM = buildMenu;
buildMenu = function (page) {
  _buildMenuHM(page);
  if (page != "pose") return;
  var cancel = items.querySelector(".cancel"), cur = player.pose || "";
  function add(lab, fn, dis, on) { var b0 = document.createElement("button"); b0.className = "it" + (on ? " cur" : ""); b0.textContent = (on ? "◂ " : "") + lab; b0.disabled = !!dis; b0.onclick = function () { fn(); closeMenu(); }; if (cancel) items.insertBefore(b0, cancel); else items.appendChild(b0); }
  if (hmNear("gbToilet", 7) || cur == "toilet") add("اجلس على المرحاض" + (hmLowerBare() || cur == "toilet" ? "" : " (لازم تنزّل ملابسك تحت)"), hmSitToilet, cur != "toilet" && !hmLowerBare(), cur == "toilet");
  if (hmNear("gbShower", 8) || cur == "shower") add("ادخل تحت الدش" + (hmNaked() || cur == "shower" ? "" : " (اخلع ملابسك أول)"), hmEnterShower, cur != "shower" && !hmNaked(), cur == "shower");
};
var _plSetPoseHM = plSetPose;
plSetPose = function (k) { if ((player.pose == "toilet" || player.pose == "shower") && k != player.pose) plStand(); if (k) _plSetPoseHM(k); };

// ======================================================================
// ---------- الأفعال (أزرار): المرحاض، الدش، المغسلة، الملابس ----------
// ======================================================================
function hmRoomK(e) { var b = bAt(e.x, e.y); if (!b || !b.ri[e.floor]) return ""; var c = Math.floor((e.x - b.x) / CS), r = Math.floor((e.y - b.y) / CS), li = b.ri[e.floor][r * b.w + c]; return li >= 0 && b.lv[e.floor][li] ? b.lv[e.floor][li].k || "" : ""; }
function hmInBath() { return player.floor == 0 && hmRoomK(player) == "gbath"; }
function hmUndress() {
  var L = fuEqAll().slice(), sec = FUC.gbRail.s[1]; if (!L.length) return;
  // الترتيب: الجزمة والجوارب أول، وبعدين من برا لجوا
  L.sort(function (a, b) { var o = { shoes: 0, socks: 1, hat: 2, neck: 3 }; function rk(id) { var s = fuSlotOfKind(fuIK(id)); return o[s] != null ? o[s] : 4; } return rk(a) - rk(b); });
  var shoes = PS.eq.shoes; L.forEach(function (id) { fuUnwear(id); fuTakeOut(id); sec.slots.push(id); });
  FUS.undr = L.slice(); fuAfter("gbRail"); plAdvance(2); fuSnd("cloth");
  log("ستيفن خلع ملابسه (" + L.length + " قطع) وعلّقها على العلّاقة جنب الباب" + (shoes ? "، وحط الجزمة تحتها." : "."));
}
function hmDress() {
  var sec = FUC.gbRail.s[1], L = (FUS.undr || []).filter(function (id) { return sec.slots.indexOf(id) >= 0; }); if (!L.length) L = sec.slots.filter(function (z) { return z && fuSlotOfKind(fuIK(z)); });
  var wet = 0, n = 0; L.slice().reverse().forEach(function (id) { var i = sec.slots.indexOf(id); if (i < 0) return; sec.slots.splice(i, 1); var r = fuWear(id); if (!r.ok) { sec.slots.splice(i, 0, id); return; } n++; (r.outs || []).forEach(function (q) { sec.slots.push(q); }); });
  FUS.undr = null; fuAfter("gbRail"); plAdvance(2); fuSnd("cloth");
  if (FUS.bWet > 0.3) fuEqAll().forEach(function (id) { var s = fuSt(id); s.wet = Math.max(s.wet || 0, FUS.bWet * 0.45); wet = 1; });
  log("ستيفن لبس ملابسه (" + n + " قطع)." + (wet ? " جسمه كان مبلول… الملابس ترطبت. كان لازم ينشّف بالمنشفة أول." : ""));
}
var _plActionsHM = plActions;
plActions = function () {
  var a = _plActionsHM().filter(function (x) { return x[0] != "استخدم الحمام" && x[0] != "اشرب ماء"; }), p = player.pose;
  function A(l, f, d, ic) { a.unshift([l, f, !!d, ic || "wash"]); }
  // المرحاض
  if (p == "toilet") {
    A("اسحب السيفون", hmFlush, false, "toilet");
    A("امسح بورق الحمام" + (FUS.tRoll > 0 ? "" : " (اللفة خلصت!)"), function () {
      if (FUS.tRoll <= 0) { log("حامل الورق فاضي! فيه لفات جديدة بالخزانة تحت المغسلة."); return; }
      var n = Math.min(FUS.tRoll, 4 + Math.floor(Math.random() * 4)); FUS.tRoll -= n; FUS.tUse = 1; fuClearCache("gbToilet"); fuSnd("paper");
      log("ستيفن استعمل " + n + " أوراق من اللفة. (باقي " + FUS.tRoll + ")");
    }, FUS.tRoll <= 0, "toilet");
    A("تبوّل", function () {
      if (PS.bladder > 92) { log("ستيفن ما يحتاج… مثانته فاضية تقريبًا."); return; }
      var m = Math.round((100 - PS.bladder) / 25) + 1; PS.bladder = 100; FUS.tFl = 1; FUS.tUse = 1; plAdvance(m); fuClearCache("gbToilet"); fuSnd("pour");
      log("ستيفن قضى حاجته (" + m + " دقائق).");
    }, PS.bladder > 92, "toilet");
  }
  // الدش
  if (p == "shower") {
    var bw = hmFind("gb_bwash") || hmFindK("barsoap", ["gbCaddy", "gbShelf"]), sh = hmFind("gb_shamp"), lf = hmFindK("loofah", ["gbCaddy"]);
    A("اغسل شعرك بالشامبو", function () {
      if (!FUS.shw) { log("الماء مسكّر. شغّل الدش أول (المس الدش)."); return; }
      if (!hmUse(sh, 8)) { log("الشامبو خلص."); return; } FUS.bDirt = Math.max(0, FUS.bDirt - 0.15); FUS.hair = absMin(); plAdvance(3); fuSnd("shower");
      log("ستيفن غسل شعره بالشامبو (8 مل) وفركه زين."); }, !sh, "shower");
    A("اغسل جسمك بالصابون" + (lf ? " والليفة" : ""), function () {
      if (!FUS.shw) { log("الماء مسكّر. شغّل الدش أول (المس الدش)."); return; }
      var ok = fuIK(bw) == "barsoap" ? hmUse(bw, 1.5) : hmUse(bw, 10); if (!ok) { log("الصابون خلص."); return; }
      FUS.bDirt = lf ? 0.02 : 0.08; FUS.bDust = 0; FUS.hDirty = 0; plAdvance(lf ? 6 : 4); fuSnd("shower");
      log("ستيفن تصبّن " + (fuIK(bw) == "barsoap" ? "بصابون الزيتون" : "بجل الياسمين (10 مل)") + (lf ? " وفرك بالليفة… جسمه صار نظيف تمام." : ". (الليفة تنظف أحسن)")); }, !bw, "shower");
    A(FUS.shw ? "سكّر الماء" : "افتح الماء", function () { hmShowerToggle(); }, false, "shower");
  }
  // تنشيف الجسم بالمنشفة اللي باليد
  var tw = null; ["R", "L"].forEach(function (h) { var it = PS.hands[h]; if (!tw && it && (fuIK(it.id) == "btowel" || fuIK(it.id) == "ftowel")) tw = it.id; });
  if (tw && FUS.bWet > 0.08) A("نشّف جسمك بالمنشفة", function () {
    var s = fuSt(tw), big = fuIK(tw) == "btowel", cap = 1 - (s.wet || 0);
    if (cap < 0.1) { log("المنشفة مبلولة مرة… ما عادت تنشّف. علّقها تنشف وخذ وحدة ثانية."); return; }
    var take = Math.min(FUS.bWet, big ? cap * 1.6 : cap * 0.5); FUS.bWet = Math.max(0, FUS.bWet - take); s.wet = Math.min(1, (s.wet || 0) + take / (big ? 1.6 : 0.5) * (big ? 0.7 : 1)); FUICO2 = {};
    plAdvance(big ? 2 : 3); fuSnd("cloth");
    log(FUS.bWet < 0.05 ? "ستيفن نشّف جسمه بـ" + fuItName(tw).split(" · ")[0] + "." : "ستيفن نشّف شوي… المنشفة صغيرة/مبلولة، جسمه لسا رطب.");
  }, false, "shower");
  // الملابس
  if (hmInBath() && !p && fuEqAll().length) A("اخلع ملابسك (على العلّاقة)", hmUndress, false, "cloth");
  if (hmInBath() && !p && !fuEqAll().length && FUC.gbRail.s[1].slots.length) A("البس ملابسك من العلّاقة", hmDress, false, "cloth");
  // المغسلة
  if (hmNear("gbSink", 7) && !p) {
    var ls = hmFind("gb_lsoap") || hmFindK("barsoap", ["gbShelf", "gbSink"]);
    A("اغسل يديك" + (ls ? " بالصابون" : " (ما فيه صابون)"), function () {
      if (ls && !(fuIK(ls) == "barsoap" ? hmUse(ls, 0.6) : hmUse(ls, 2))) ls = null;
      FUS.hDirty = ls ? 0 : Math.min(FUS.hDirty, 0.5); plAdvance(1); fuSnd("tap");
      log(ls ? "ستيفن غسل يديه بالصابون" + (fuIK(ls) == "lsoap" ? " السائل (ريحة ياسمين)." : ".") : "ستيفن غسل يديه بالماء بس… مو نظيفة تمام."); }, false, "wash");
    var tb = hmFind("gb_tb_s"), pst = hmFind("gb_paste");
    A("فرّش أسنانك", function () {
      if (!tb) { log("فرشاة ستيفن السماوية مو موجودة على الرف ولا بيده."); return; } if (!pst || !hmUse(pst, 1)) { log("معجون الأسنان خلص."); return; }
      FUS.teeth = absMin(); plAdvance(2); fuSnd("tap"); log("ستيفن فرّش أسنانه بفرشاته السماوية ومعجون النعناع. نفَسه صار منعش."); }, !tb, "wash");
    var fw = hmFind("gb_fwash");
    A("اغسل وجهك" + (fw ? " بالغسول" : ""), function () { if (fw && !hmUse(fw, 2)) fw = null; FUS.bDirt = Math.max(0, FUS.bDirt - (fw ? 0.06 : 0.03)); FUS.bDust *= 0.6; FUS.face = absMin(); plAdvance(2); fuSnd("tap"); log("ستيفن غسل وجهه" + (fw ? " بالغسول اللطيف." : " بالماء.") + " (نشّفه بمنشفة الوجه)"); }, false, "wash");
    var sn = hmFind("gb_sun");
    if (sn) A("حط واقي الشمس", function () { if (!hmUse(sn, 1)) { log("الواقي خلص."); return; } FUS.sunT = dayN; plAdvance(1); log("ستيفن حط واقي الشمس SPF 50 على وجهه ورقبته."); }, FUS.sunT == dayN, "wash");
    A("اشرب من الحنفية", function () { PS.thirst = pClamp(PS.thirst + 22); PS.bladder = pClamp(PS.bladder - 4); plAdvance(1); fuSnd("tap"); log("ستيفن شرب بكفّه من حنفية الحمام."); }, PS.thirst > 95, "thirst");
  }
  // لفة ورق جديدة
  var roll = null; ["R", "L"].forEach(function (h) { var it = PS.hands[h]; if (!roll && it && fuIK(it.id) == "troll") roll = h; });
  if (roll && hmNear("gbToilet", 7) && FUS.tRoll < 30) A("ركّب لفة الورق الجديدة", function () { PS.hands[roll] = null; FUS.tRoll = 200; fuClearCache("gbToilet"); fuSnd("paper"); log("ستيفن شال الكرتونة الفاضية وركّب لفة جديدة (200 ورقة)."); }, false, "toilet");
  return a;
};
function hmFlush() {
  FUS.tFl = 0; FUS.tLid = 1; fuClearCache("gbToilet"); fuSnd("flush");
  log("ستيفن نزّل الغطا وسحب السيفون. صوت الماء ملا الحمام.");
}
function hmShowerToggle() {
  FUS.shw = 1 - FUS.shw; fuClearCache("gbShCur"); fuSnd(FUS.shw ? "shower" : "click");
  if (FUS.shw) { var t = FUS.shT == 2 && !fuPower() ? " (الكهرباء مقطوعة… السخان طافي والماء بارد!)" : (FUS.shT == 2 ? " حار، والبخار بدا يطلع." : (FUS.shT == 0 ? " بارد!" : " دافي.")); log("ستيفن فتح الدش. الماء" + t); }
  else log("ستيفن سكّر الدش.");
}

// ======================================================================
// ---------- صورة المرحاض (UI): الغطاء، زر السيفون، حامل الورق ----------
// ======================================================================
var _fuSceneHM2 = fuScene;
fuScene = function (C) {
  if (C.id == "gbTank") return { W: 240, H: 220, bg: hmBgToilet, secs: [{ r: [52, 16, 136, 36], lay: "free" }] };
  return _fuSceneHM2(C);
};
function hmBgToilet(g, S, C, rng) {
  FU_HITS.length = 0;
  hmTile(g, 0, 0, S.W, S.H, "#f6f7f8", "#d4d8dc", 24); fR(g, 0, 180, S.W, 40, "#5a5e66"); for (var x = 0; x < S.W; x += 12) fR(g, x, 180, 1, 40, "#44484e");
  // الخزان وزر السيفون
  fR(g, 48, 14, 144, 70, "#f2f2ee"); fR(g, 48, 14, 144, 3, "#ffffff"); fR(g, 186, 14, 6, 70, "#d8d8d2"); fR(g, 48, 50, 144, 2, "#e0e0da");
  fEl(g, 120, 30, 13, 8, "#d8dce0"); fEl(g, 114, 30, 6, 6, FUS.tFl ? "#b8c0c8" : "#e8ecf0"); fEl(g, 126, 30, 6, 6, "#e8ecf0"); fuHit(100, 20, 40, 22, { act: "tFlush" });
  // الكرسي
  fR(g, 70, 84, 100, 18, "#ecece8");
  if (FUS.tLid) { fEl(g, 120, 120, 56, 32, "#f6f6f4"); fEl(g, 120, 118, 50, 26, "#ffffff"); fR(g, 66, 84, 108, 10, "#e8e8e4"); }
  else { fR(g, 72, 56, 96, 34, "#f4f4f2"); fR(g, 72, 56, 96, 2, "#ffffff"); fEl(g, 120, 122, 56, 32, "#f6f6f4"); fEl(g, 120, 124, 42, 22, "#dfe6ea"); fEl(g, 120, 128, 32, 14, FUS.tFl ? "#e4d498" : "#b8d4e8"); fEl(g, 112, 124, 8, 3, "rgba(255,255,255,0.6)"); }
  fR(g, 96, 150, 48, 32, "#f0f0ee"); fR(g, 96, 150, 4, 32, "#ffffff"); fR(g, 140, 150, 4, 32, "#d0d0cc"); fR(g, 90, 180, 60, 3, "#c8c8c2");
  fuHit(64, 84, 112, 70, { act: "tLid" });
  // حامل الورق على الجدار
  fR(g, 196, 100, 34, 4, "#c8d0d8"); fR(g, 196, 100, 34, 1, "#f4f8fa");
  if (FUS.tRoll > 0) { var rr = 6 + Math.min(14, FUS.tRoll / 14); fEl(g, 213, 112, 12, rr, "#fbfbf8"); fEl(g, 213, 112, 12, 4, "#c8a878"); fR(g, 205, 112, 16, 20 + (FUS.tRoll > 100 ? 4 : 0), "#f8f8f4"); fR(g, 205, 131, 16, 1, "#e0e0da"); }
  else { fEl(g, 213, 112, 12, 5, "#c8a878"); fEl(g, 213, 112, 6, 3, "#8a6a40"); }
  fuLabel(g, FUS.tRoll > 0 ? "ورق: " + FUS.tRoll : "اللفة خلصت", 213, 150, "#6a7278");
  fuLabel(g, FUS.tLid ? "انقر الغطا يرتفع" : "انقر الغطا ينزل", 120, 206, "#f4f4f2"); fuLabel(g, "السيفون", 120, 48, "#8a9298");
}
var _fuSceneActHM = fuSceneAct;
fuSceneAct = function (C, a) {
  var hit = true;
  switch (a) {
    case "tLid": if (player.pose == "toilet") { log("ستيفن جالس على المرحاض."); break; } FUS.tLid = 1 - FUS.tLid; fuClearCache("gbToilet"); fuSnd("key"); log(FUS.tLid ? "ستيفن نزّل غطا المرحاض." : "ستيفن رفع غطا المرحاض."); break;
    case "tFlush": hmFlush(); break;
    case "shT": FUS.shT = (FUS.shT + 1) % 3; fuClearCache("gbShCur"); fuSnd("key"); log("ستيفن لفّ الخلاط على " + ["البارد", "الدافي", "الحار"][FUS.shT] + "."); break;
    case "shw": hmShowerToggle(); break;
    case "shCur": FUS.shCur = 1 - FUS.shCur; fuClearCache("gbShCur"); fuSnd("cloth"); log(FUS.shCur ? "ستيفن سحب الستارة البلاستيكية." : "ستيفن فتح الستارة."); break;
    case "mirror": if (FUS.fog > 0.05) { FUS.fog = 0.08; fuClearCache("gbSink"); fuSnd("cloth"); log("ستيفن مسح البخار عن المرآة بكفه. بانت صورته."); } else log(hmMirrorTxt()); break;
    case "tap": FUS.bTap = 1 - FUS.bTap; fuClearCache("gbSink"); fuSnd(FUS.bTap ? "tap" : "key"); log(FUS.bTap ? "ستيفن فتح حنفية المغسلة." : "ستيفن سكّر الحنفية."); break;
    case "wDoor": case "dDoor":
      var dr = a == "dDoor", run = dr ? FUS.dEnd : FUS.wEnd;
      if (run) { log((dr ? "المجففة" : "الغسالة") + " شغالة والباب مقفل. أوقفها أول."); break; }
      if (dr) FUS.dDoor = 1 - FUS.dDoor; else FUS.wDoor = 1 - FUS.wDoor; fuClearCache(dr ? "dryer" : "washer"); fuSnd("ward");
      if (!dr && !FUS.wDoor && FUS.wDone) FUS.wDone = 0; if (dr && !FUS.dDoor && FUS.dDone) FUS.dDone = 0;
      break;
    case "wDet":
      if (FUS.wEnd) { log("الغسالة شغالة… درج المسحوق ما ينفتح الحين."); break; }
      var det = null; ["R", "L"].forEach(function (h) { var it = PS.hands[h]; if (!det && it && fuIK(it.id) == "detergent") det = it.id; }); if (!det) FUC.washer.s[1].slots.forEach(function (id) { if (!det && id && fuIK(id) == "detergent") det = id; });
      if (!det) { log("وين علبة المسحوق؟ كانت فوق الغسالة."); break; }
      if (FUS.wDet >= 90) { log("الدرج مليان (90 غ). كثر المسحوق يخلي رغوة وبقع."); break; }
      if (!hmUse(det, 30)) { log("علبة المسحوق خلصت."); break; }
      FUS.wDet += 30; fuSnd("pour"); log("ستيفن حط مكيال مسحوق (30 غ) بالدرج. صار فيه " + FUS.wDet + " غ." + (FUS.wDet < 60 ? " الغسلة العادية تحتاج 60 غ." : "")); break;
    case "wProg": if (FUS.wEnd) { log("ما تقدر تغير البرنامج والغسالة شغالة."); break; } FUS.wProg = FUS.wProg == 30 ? 40 : (FUS.wProg == 40 ? 60 : 30); fuSnd("key"); log("البرنامج: " + FUS.wProg + "° — " + { 30: "خفيف وسريع (35 دقيقة)، للملابس الملونة", 40: "عادي (50 دقيقة)", 60: "حار (70 دقيقة)، للمناشف والأبيض" }[FUS.wProg] + "."); break;
    case "wStart": hmWStart(); break;
    case "dStart": hmDStart(); break;
    case "dLint": if (FUS.dEnd) { log("المجففة شغالة."); break; } FUS.dLint = 0; fuSnd("cloth"); log("ستيفن طلّع فلتر الوبر ونظّفه بأصابعه… طلعت طبقة وبر رمادية ورماها."); break;
    default: hit = false;
  }
  if (hit) { buildMenu("fu"); return; }
  _fuSceneActHM(C, a);
};
function hmMirrorTxt() {
  var sm = hmSmell(), t = [];
  t.push(FUS.bWet > 0.3 ? "شعره مبلول" : (absMin() - (FUS.hair || -1e9) < 60 * 24 ? "شعره نظيف" : "شعره يحتاج غسيل"));
  if (FUS.bDust > 0.3) t.push("وجهه عليه تراب"); if (FUS.bDirt > 0.6) t.push("وجهه باين عليه التعب والعرق");
  if (absMin() - (FUS.teeth || -1e9) > 60 * 14) t.push("ما فرّش أسنانه من زمان");
  return "ستيفن طالع نفسه بالمرآة: " + t.join("، ") + ".";
}
// نقر داخل الحاويات: الغسالة مسكّرة، والحبل يحتاج ملاقط
var _fuSceneTapHM = fuSceneTap;
fuSceneTap = function (C, x, y) {
  if (C.id == "washer" || C.id == "dryer") {
    var dr = C.id == "dryer", door = dr ? FUS.dDoor : FUS.wDoor, q = fuScene(C).secs[0].r;
    var onDoorHit = FU_HITS.some(function (h) { return h.act && x >= h.x && y >= h.y && x <= h.x + h.w && y <= h.y + h.h; });
    if (!door && !onDoorHit && x >= q[0] && y >= q[1] && x <= q[0] + q[2] && y <= q[1] + q[3]) { log("باب " + C.n + " مسكّر. انقر الباب يفتح."); return; }
  }
  if (C.id == "line") {
    for (var i = FU_HITS.length - 1; i >= 0; i--) {
      var h = FU_HITS[i]; if (h.lineSlot == null || x < h.x || y < h.y || x > h.x + h.w || y > h.y + h.h) continue;
      if (h.id) hmLineTake(h.lineSlot); else hmLineHang(h.lineSlot);
      buildMenu("fu"); return;
    }
  }
  _fuSceneTapHM(C, x, y);
};
function hmPegSources() { // الملاقط المتاحة: اللي على الحبل فاضية، باليد، أو بكيس الملاقط اللي باليد/فوق الغسالة لو قريب
  var src = [];
  FUC.line.s[1].slots.forEach(function (id) { if (id) src.push(["line", id]); });
  ["R", "L"].forEach(function (h) { var it = PS.hands[h]; if (!it) return; if (fuIK(it.id) == "peg") { src.push(["hand", it.id, h]); fuStk(it.id).forEach(function (z) { src.push(["stk", z, h]); }); }
    if (fuIK(it.id) == "pegbag") { var Cb = fuItemCt(it.id); Cb.s[0].slots.forEach(function (z) { if (z) src.push(["bag", z, Cb]); }); } });
  return src;
}
function hmLineHang(slot) {
  var hs2 = ["R", "L"].filter(function (h) { var it = PS.hands[h]; return it && hmWashable(it.id); });
  if (!hs2.length) { log("بيد ستيفن لازم قطعة ملابس أو منشفة عشان يعلقها."); return; }
  var hh = hs2[0], id = PS.hands[hh].id, s = fuSt(id), need = fuIK(id) == "socks" ? 1 : 2;
  if ((s.dirt || 0) > 0.45) { log(fuItName(id) + " وسخ. اغسله بالغسالة أول، الحبل للنشر بعد الغسيل."); return; }
  var src = hmPegSources(); if (src.length < need) { log("يحتاج " + (need == 1 ? "ملقط" : "ملقطين") + " عشان يثبت القطعة. خذ كيس الملاقط من فوق الغسالة."); return; }
  var pegs = [];
  src.slice(0, need).forEach(function (q) {
    if (q[0] == "line") { var L = FUC.line.s[1].slots, i = L.indexOf(q[1]); if (i >= 0) L.splice(i, 1); }
    else if (q[0] == "bag") { var B = q[2].s[0].slots, j = B.indexOf(q[1]); if (j >= 0) B.splice(j, 1); }
    else if (q[0] == "stk") { var st = fuSt(PS.hands[q[2]].id); st.stk = (st.stk || []).filter(function (z) { return z != q[1]; }); }
    else if (q[0] == "hand") { var it = PS.hands[q[2]], rest = fuStk(it.id); if (rest.length) { var nx = rest[0]; fuSt(nx).stk = rest.slice(1); fuSt(it.id).stk = []; PS.hands[q[2]] = { key: PKDEF[nx].item, id: nx }; } else PS.hands[q[2]] = null; }
    pegs.push(q[1]);
  });
  var top = FUST[id] && FUST[id].stk; if (top && top.length) { log("القطع فوق بعض… علّقها وحدة وحدة."); }
  PS.hands[hh] = null; s.pegs = pegs; s.line = 1; FUC.line.s[0].slots[slot] = id; fuAfter("line"); plAdvance(1); fuSnd("cloth");
  log("ستيفن علّق " + fuItName(id).split(" · ")[0] + " على الحبل بـ" + (need == 1 ? "ملقط." : "ملقطين.") + (s.wet > 0.5 ? " يقطّر ماء." : ""));
}
function hmLineTake(slot) {
  var L = FUC.line.s[0].slots, id = L[slot]; if (!id) return;
  var h = plFreeHand(); if (!h) { log("يدين ستيفن ممتلئة."); return; }
  var s = fuSt(id); (s.pegs || []).forEach(function (p) { if (PKDEF[p]) FUC.line.s[1].slots.push(p); }); s.pegs = null; s.line = 0;
  L[slot] = null; PS.hands[h] = { key: PKDEF[id].item, id: id }; fuAfter("line"); fuSnd("cloth");
  log("ستيفن نزّل " + fuItName(id) + " وخلّى الملاقط على الحبل." + (s.wet > 0.2 ? " لسا رطب." : " ناشف وريحته شمس."));
}
// الغسالة والمجففة: تشغيل وإيقاف
function hmWStart() {
  if (FUS.wEnd) { FUS.wEnd = 0; FUS.wPart = 1; fuClearCache("washer"); fuSnd("click"); log("ستيفن أوقف الغسالة بنص الغسلة… الملابس مبلولة وما تنظفت زين."); hmWashFinish(true); return; }
  if (!fuPower()) { log("الكهرباء مقطوعة. الغسالة ما تشتغل."); return; }
  if (FUS.wDoor) { log("سكّر باب الغسالة أول."); return; }
  var inn = FUC.washer.s[0].slots.filter(function (z) { return z; }); if (!inn.length) { log("الغسالة فاضية."); return; }
  var d = { 30: 35, 40: 50, 60: 70 }[FUS.wProg]; FUS.wDur = d; FUS.wEnd = absMin() + d; FUS.wDone = 0; fuClearCache("washer"); fuSnd("beep");
  log("ستيفن شغّل الغسالة: " + inn.length + " قطع، " + FUS.wProg + "°، " + d + " دقيقة." + (FUS.wDet ? "" : " (بدون مسحوق!)"));
}
function hmWashFinish(cut) {
  var inn = FUC.washer.s[0].slots.filter(function (z) { return z; }), det = FUS.wDet >= 45 ? 1 : (FUS.wDet > 0 ? 0.6 : 0.3);
  inn.forEach(function (id) { var s = fuSt(id); s.wet = 1; if (!cut) { s.dirt = (s.dirt || 0) * (1 - det); s.dust = 0; s.wash = absMin(); if (FUS.wProg == 60 && fuIK(id) == "sweater") s.shr = 1; } else s.dirt = (s.dirt || 0) * 0.8; });
  if (!cut) { FUS.wDet = 0; FUS.wDone = 1; }
  FUICO2 = {}; fuClearCache("washer");
}
function hmDStart() {
  if (FUS.dEnd) { FUS.dEnd = 0; fuClearCache("dryer"); fuSnd("click"); log("ستيفن أوقف المجففة."); return; }
  if (!fuPower()) { log("الكهرباء مقطوعة. المجففة ما تشتغل."); return; }
  if (FUS.dDoor) { log("سكّر باب المجففة أول."); return; }
  var inn = FUC.dryer.s[0].slots.filter(function (z) { return z; }); if (!inn.length) { log("المجففة فاضية."); return; }
  var d = FUS.dLint > 0.6 ? 75 : 50; FUS.dDur = d; FUS.dEnd = absMin() + d; FUS.dDone = 0; fuClearCache("dryer"); fuSnd("beep");
  log("ستيفن شغّل المجففة (" + d + " دقيقة)." + (FUS.dLint > 0.6 ? " فلتر الوبر مليان… بتطوّل وتسخن زيادة." : ""));
}
// ملاحظة الحالة جنب الصورة
var _fuBuildUIHM = fuBuildUI;
fuBuildUI = function () {
  _fuBuildUIHM();
  var o = FU_UI && FU_UI.o, side = document.getElementById("fuside"); if (!o || !side) return;
  var TB = { gbSink: [["المغسلة", null], ["الرف الزجاجي", "gbShelf"], ["تحت المغسلة", "gbUnder"]] }[o.id] || (o.tabs || null);
  if (TB) { var tb = document.createElement("div"); tb.className = "futabs";
    TB.forEach(function (t2) { var bt = document.createElement("button"); bt.textContent = t2[0]; bt.className = FU_UI.sub == t2[1] ? "on" : ""; bt.onclick = function () { if (t2[1] != FU_UI.sub) fuSnd(o.tabSnd || "drawer"); FU_UI.sub = t2[1]; buildMenu("fu"); }; tb.appendChild(bt); });
    items.insertBefore(tb, items.firstChild); }
  var t = "";
  if (o.id == "washer") t = FUS.wEnd ? "الغسالة شغالة: باقي " + Math.max(0, Math.ceil(FUS.wEnd - absMin())) + " دقيقة" + (fuPower() ? "." : " (واقفة، الكهرباء مقطوعة).") : (FUS.wDone ? "خلصت الغسلة! الملابس مبلولة: حطها بالمجففة أو انشرها على الحبل برا." : "افتح الباب، حط الملابس الوسخة، حط مسحوق (مكيالين = 60 غ)، اختار البرنامج وشغّل.");
  if (o.id == "dryer") t = FUS.dEnd ? "المجففة شغالة: باقي " + Math.max(0, Math.ceil(FUS.dEnd - absMin())) + " دقيقة." : (FUS.dDone ? "خلص التجفيف. الملابس ناشفة ودافية." : "للملابس المبلولة من الغسالة. نظّف فلتر الوبر كل كم مرة.");
  if (o.id == "line") t = "الحبل برا بالشمس. كل قطعة تتعلق بملقطين (الجورب ملقط واحد). الشمس والهوا ينشّفون أسرع، والمطر يرجّع يبللها.";
  if (o.id == "gbShower" || o.id == "gbShCur") t = "المس المقبض يغيّر الحرارة، والزر يفتح الماء. ادخل الدش من زر الوضعية (لازم تكون بدون ملابس).";
  if (o.id == "gbToilet") t = "للجلوس: زر الوضعية ← «اجلس على المرحاض» (لازم تنزّل ملابسك تحت).";
  if (!t) return; var d = document.createElement("div"); d.className = "funote"; d.textContent = t; side.insertBefore(d, side.firstChild);
};

// ======================================================================
// ---------- اللمس: مفاتيح النور لكل غرفة، فتحة التهوية ----------
// ======================================================================
var _fuTouchHM = fuTouch;
fuTouch = function (o) {
  if (o.kind == "switch" && o.rn) {
    if (player.fuBed) { log("ستيفن على السرير. قوم أول."); return; }
    FUS[o.lk] = 1 - FUS[o.lk]; fuSnd("click"); fuClearCache(o.id); FU.forEach(function (q) { if (q.lk == o.lk) fuClearCache(q.id); });
    log(fuPower() ? (FUS[o.lk] ? "ستيفن شغّل نور " + o.rn + "." : "ستيفن طفّى نور " + o.rn + ".") : "ستيفن ضغط المفتاح… بس الكهرباء مقطوعة."); return;
  }
  if (o.kind == "vent") { FUS.vent = 1 - FUS.vent; fuClearCache(o.id); fuSnd("key"); log(FUS.vent ? "ستيفن فتح فتحة التهوية… البخار بيطلع للمنور." : "ستيفن سكّر فتحة التهوية."); return; }
  if (o.kind == "washer" && !FU_UI) fuSnd("ward");
  _fuTouchHM(o);
};

// ======================================================================
// ---------- الوقت: النظافة، الغسالة، المجففة، الحبل، الدش ----------
// ======================================================================
var HM_SNDT = 0;
var _fuTickHM = fuTick;
fuTick = function (dt) {
  _fuTickHM(dt); if (fuTickT != 0.5) return;
  var now = absMin(); if (FUS.hmT < 0 || now < FUS.hmT) FUS.hmT = now;
  var m = now - FUS.hmT; if (m < 0.2) { hmTickSnd(); return; } FUS.hmT = now;
  hmTickClean(m);
  // الدش: بخار على المرآة لو حار، والأرض تتبلل لو الستارة مفتوحة
  if (FUS.shw) {
    var hot = FUS.shT == 2 && fuPower();
    if (hot) FUS.fog = Math.min(1, FUS.fog + m * (FUS.vent ? 0.05 : 0.12));
    if (!FUS.shCur && hmInShower()) FUS.flWet = Math.min(1, FUS.flWet + m * 0.08);
    if (hmInShower() && player.pose == "shower") { FUS.bDirt = Math.max(0.3, FUS.bDirt - m * 0.01); FUS.bDust = Math.max(0, FUS.bDust - m * 0.1); FUS.hDirty = 0; if (FUS.shT == 0) PS.bt = Math.max(35.6, (PS.bt || 37) - m * 0.02); }
    fuClearCache("gbSink"); fuClearCache("gbShower");
  }
  // الغسالة (تتوقف لو انقطعت الكهرباء، وتكمل لما ترجع)
  if (FUS.wEnd) { if (!fuPower()) FUS.wEnd += m; else if (now >= FUS.wEnd) { FUS.wEnd = 0; hmWashFinish(false); fuSnd("beep"); if (hmHome()) log("الغسالة صفّرت: خلصت الغسلة."); } }
  if (FUS.dEnd) {
    if (!fuPower()) FUS.dEnd += m;
    else if (now >= FUS.dEnd) {
      FUS.dEnd = 0; FUS.dDone = 1; var lint = FUS.dLint;
      FUC.dryer.s[0].slots.forEach(function (id) { if (!id) return; var s = fuSt(id); s.wet = lint > 0.8 ? 0.15 : 0; s.warm = now; });
      FUS.dLint = Math.min(1, FUS.dLint + 0.18); FUICO2 = {}; fuClearCache("dryer"); fuSnd("beep"); if (hmHome()) log("المجففة صفّرت: الملابس ناشفة ودافية.");
    } else FUC.dryer.s[0].slots.forEach(function (id) { if (id) { var s = fuSt(id); s.wet = Math.max(0, (s.wet || 0) - m / FUS.dDur); } });
  }
  // حبل الغسيل: الشمس والهوا والحرارة تنشّف، والمطر يبلل
  var b = BID.s4, lo = FUID.line, T = tempAt(b.x + lo.x + 20, b.y + lo.y), rain = Math.min(1, wxIs("drizzle") * 0.5 + wxIs("thunder") * 1.2 + wxIs("hail") * 0.6 + wxIs("snow") * 0.2 + wxIs("blizzard") * 0.5);
  var dust = WX.ev && WX.ev.id == "dust" ? 1 : 0, sun = nightAmt() < 0.4 && !wxOC() ? 1.6 : (nightAmt() < 0.4 ? 1 : 0.55), wind = 1 + wxIs("breeze") * 0.6 + wxIs("gale") * 1.2;
  FUC.line.s[0].slots.forEach(function (id) {
    if (!id) return; var s = fuSt(id);
    if (rain > 0) s.wet = Math.min(1, (s.wet || 0) + rain * 0.04 * m);
    else if (s.wet > 0) s.wet = Math.max(0, s.wet - m * 0.0045 * sun * wind * (1 + Math.max(0, T - 8) * 0.05) * (T < 0 ? 0.3 : 1));
    if (dust) s.dust = Math.min(1, (s.dust || 0) + 0.02 * m);
  });
  if (m > 0) { FUICO2 = {}; fuClearCache("line"); }
  hmTickSnd();
};
function hmHome() { var bb = bAt(player.x, player.y); return bb && bb.id == "s4"; }
function hmTickSnd() {
  HM_SNDT -= 0.5; if (HM_SNDT > 0) return; HM_SNDT = 1.5;
  var bb = bAt(player.x, player.y), inB = bb && bb.id == "s4" && player.floor == 0;
  if (FUS.shw && inB && fuDist(FUID.gbShower, player.x, player.y) < 40) fuSnd("shower");
  else if (FUS.bTap && inB && fuDist(FUID.gbSink, player.x, player.y) < 25) fuSnd("tap");
  if ((FUS.wEnd || FUS.dEnd) && fuPower() && inB && fuDist(FUID.washer, player.x, player.y) < 40) fuSnd("drum");
}
// أرضية الحمام المبلولة (بقعة ماء تلمع)
var _fuDrawRaw0HM2 = fuDrawRaw0;
fuDrawRaw0 = function (o) {
  _fuDrawRaw0HM2(o);
  if (o.id == "gbShower" && FUS.flWet > 0.05) {
    var bx = fuBX(o), by = fuBY(o); ctx.fillStyle = "rgba(150,190,220," + (0.32 * FUS.flWet).toFixed(2) + ")";
    ctx.beginPath(); ctx.ellipse(bx + 26, by + 115.5, 10 * FUS.flWet + 4, 2.2 * FUS.flWet + 0.6, 0, 0, 6.3); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255," + (0.25 * FUS.flWet).toFixed(2) + ")"; ctx.fillRect(bx + 22, by + 114.6, 3, 0.25);
  }
};

// ======================================================================
// ---------- الأنوار: الطابق الأرضي (الحمام والممر) ----------
// ======================================================================
var _INDOOR_HM = INDOOR_LIGHTS;
INDOOR_LIGHTS = function () {
  var out = _INDOOR_HM(), b = BID.s4; if (!b || !inView(b)) return out;
  var fl = shownFloor(b, mode());
  function L(x, y, r, lv, col, cl) { out.push({ x: b.x + x, y: b.y + y, r: r, lv: lv, col: col, clip: [b.x + cl[0], b.y + cl[1], cl[2], cl[3]] }); }
  if (fl == 0) {
    if (fuLit("gbL")) L(35, 112, 34, 0.95, "236,244,255", [10, 86, 50, 44]);
    if (fuLit("hlL")) L(86, 118, 30, 0.85, "255,230,190", [70, 86, 60, 54]);
  }
  return out;
};
// ======================================================================
// ---------- المطبخ (من اللوربوك): 4م × 3م، خزائن خشب داكن معلّقة، رخام، حوض ستانلس، موقد غاز بأربع عيون وفرن،
//   ثلاجة بابين (فريزر فوق)، رف مرطبانات توابل زجاج، أواني نحاس على خطافات، طاولة خشب بمفرش زيتي وأربع كراسي،
//   وعلى الطاولة دايمًا صحن زجاج فيه ليمون وزيت زيتون. نور سقف دافي + أنوار صفرا خافتة تحت الخزائن.
// ======================================================================
hmK("egg carton milk yogurt cheese butter tomato cucumber olives wbottle labneh peas chicken icetray fbread falafel lemon oilb spice plate bowl spoon fork whisk spatula pan pot glass dsoap sponge sack shell gbowl ladle");
FUS.ktSnd = 0; FUS.like = 0;
// ---- الثلاجة ----
var KT = {};
KT.frz = [].concat(
  fuIt("kt_peas", "peas", "كيس بازلاء مجمّدة", "#5ab84a", 1, { c2: "#f4f2ea", info: "بازلاء خضرا مجمّدة، كيس 900 غ." }),
  fuIt("kt_chicken", "chicken", "دجاجة مجمّدة", "#f0dcc8", 1, { c2: "#c8443a", info: "دجاجة كاملة مجمّدة 1.2 كغ لطبخة يوم الجمعة." }),
  fuIt("kt_ice", "icetray", "قالب ثلج", "#e8f4fa", 2, { c2: "#8ac8f0", info: "قالب ثلج بلاستيك، 12 مكعب." }),
  fuIt("kt_fbread", "fbread", "خبز عربي مجمّد", "#e8c898", 1, { c2: "#c89a5a", info: "ربطة خبز عربي بالفريزر للأيام اللي ما ينجاب فيها خبز طازج." }),
  fuIt("kt_falmix", "falafel", "عجينة فلافل (كريم)", "#7a8a3a", 2, { c2: "#5a6a2a", info: "عجينة فلافل كريم المجهزة للعربة. لا تلمسها!" })
);
KT.top = [].concat(
  fuIt("kt_milk", "milk", "حليب طازج (لتر)", "#f4f4f0", 1, { c2: "#3a8ad8", info: "كرتون حليب لتر، للفطور." }),
  fuIt("kt_yog", "yogurt", "زبادي", "#f6f4ee", 2, { c2: "#5ab8e8" }),
  fuIt("kt_labneh", "labneh", "لبنة", "#f4f0e4", 1, { c2: "#6aa84a", info: "علبة لبنة، عليها زيت زيتون." })
);
KT.mid = [].concat(
  fuIt("kt_carton", "carton", "كرتونة بيض (12)", "#c8a878", 1, { c2: "#b8946a", info: "كرتونة بيض بلدي. افتحها وخذ بيضة." }),
  fuIt("kt_cheese", "cheese", "جبنة بيضاء", "#f6f2e0", 1, { c2: "#d8c890" }),
  fuIt("kt_butter", "butter", "زبدة", "#f4e08a", 1, { c2: "#f4f2ea" }),
  fuIt("kt_olives", "olives", "مرطبان زيتون أخضر", "#6a8a3a", 1, { c2: "#c8d0b0" })
);
KT.veg = [].concat(
  fuIt("kt_tom", "tomato", "طماطم", "#e8442a", 4, { c2: "#4a9a3a" }),
  fuIt("kt_cuc", "cucumber", "خيار", "#4a9a3a", 3, { c2: "#8ac86a" })
);
KT.door = [].concat(
  fuIt("kt_water", "wbottle", "قنينة ماء بارد", "#d8eef8", 2, { c2: "#3a8ad8", info: "قنينة ماء 1.5 لتر بالثلاجة." })
);
KT.eggs = fuIt("kt_egg", "egg", "بيضة", "#f0e0c4", 12, { c2: "#e8d0a8", info: "بيضة بلدي. اكسرها بالمقلاة (عيون) أو بوعاء واخفقها (مخفوق)." });
// ---- الرف العلوي والدرج وتحت الحوض ----
KT.plates = [].concat(fuIt("kt_plate", "plate", "صحن", "#f6f6f2", 6, { c2: "#3a6aa8", info: "صحن خزف أبيض بحافة زرقا." }));
KT.bowls = [].concat(fuIt("kt_bowl", "bowl", "وعاء", "#f4f2ea", 3, { c2: "#c89a5a", info: "وعاء خزف للخفق أو للسلطة." }), fuIt("kt_glass", "glass", "كاسة زجاج", "#e0f0f8", 4, { c2: "#b8d8e8" }));
KT.drw = [].concat(fuIt("kt_spoon", "spoon", "ملعقة", "#c8ccd4", 4, { c2: "#a8acb4" }), fuIt("kt_fork", "fork", "شوكة", "#c8ccd4", 4, { c2: "#a8acb4" }),
  fuIt("kt_whisk", "whisk", "مخفقة يدوية", "#c8ccd4", 1, { c2: "#8a5a36", info: "مخفقة سلك بمقبض خشب. تخفق البيض أسرع من الملعقة." }), fuIt("kt_spat", "spatula", "مقلّب خشب", "#b8885a", 1, { c2: "#8a5a36", info: "مقلّب خشب للمقلاة." }));
KT.under = [].concat(fuIt("kt_dsoap", "dsoap", "سائل جلي (ليمون)", "#f0e040", 1, { c2: "#4aa84a", info: "سائل جلي 750 مل. الصحن يحتاج حوالي 3 مل." }), fuIt("kt_sponge", "sponge", "إسفنجة جلي", "#f0d040", 1, { c2: "#4a9a4a" }));
KT.pots = [].concat(fuIt("kt_pan", "pan", "مقلاة", "#3a3a40", 1, { c2: "#8a5a36", info: "مقلاة حديد بمقبض خشب. حطها على عين الغاز." }),
  fuIt("kt_pot", "pot", "قدر نحاس", "#c87a3a", 2, { c2: "#e8a860", info: "قدر نحاس لامع، من جهاز ليلى." }), fuIt("kt_ladle", "ladle", "مغرفة نحاس", "#c87a3a", 1, { c2: "#e8a860" }));
KT.pantry = [].concat(fuIt("kt_rice", "sack", "كيس رز (5 كغ)", "#f4f0e4", 1, { c2: "#c8443a" }), fuIt("kt_sugar", "sack", "سكر (2 كغ)", "#f8f8f4", 1, { c2: "#3a8ad8" }), fuIt("kt_flour", "sack", "طحين (2 كغ)", "#f4ece0", 1, { c2: "#c8a040" }),
  fuIt("kt_sunoil", "oilb", "زيت دوار الشمس", "#f0d860", 1, { c2: "#f0a020", info: "قارورة زيت قلي 1.5 لتر." }));
KT.table = [].concat(fuIt("kt_lembowl", "gbowl", "صحن زجاج فيه ليمون", "#d8eef0", 1, { info: "صحن زجاج دايم على الطاولة، فيه ليمون طازج." }),
  fuIt("kt_olive", "oilb", "زيت زيتون صافي", "#8a9a2a", 1, { c2: "#5a6a1a", info: "قارورة زيت زيتون صافي (750 مل). كريم يقول: ما في أكل بدونه." }));
KT.lemons = fuIt("kt_lemon", "lemon", "ليمونة", "#f0d830", 5, { c2: "#8ab83a" });
// ---- التوابل: مرطبانات زجاج، كل واحد بالغرامات ----
var KT_SP = [["salt", "ملح", "#f4f4f0", 500, 360], ["bpep", "فلفل أسود", "#2e2620", 100, 64], ["cumin", "كمون", "#a8783a", 100, 71], ["turm", "كركم", "#e8a820", 100, 58], ["papr", "بابريكا", "#c8402a", 100, 83],
  ["cori", "كزبرة مطحونة", "#8a7a3a", 80, 40], ["cinn", "قرفة", "#8a5030", 80, 52], ["zaatar", "زعتر", "#6a7a3a", 150, 98], ["sumac", "سماق", "#8a2a3a", 100, 77], ["card", "هيل مطحون", "#7a9a5a", 50, 22],
  ["seven", "سبع بهارات", "#6a4428", 100, 61], ["chili", "شطة", "#d83020", 80, 49], ["ginger", "زنجبيل", "#d8b060", 80, 55], ["curry", "كاري", "#d8a030", 80, 44], ["garlic", "ثوم بودرة", "#ece0c0", 80, 63],
  ["mint", "نعناع مجفف", "#5a7a3a", 40, 21], ["wpep", "فلفل أبيض", "#e0d8c0", 60, 38], ["nutmeg", "جوزة الطيب مطحونة", "#8a5a3a", 50, 30]];
KT.spices = [];
KT_SP.forEach(function (q) { var key = "kt_sp_" + q[0]; KT.spices = KT.spices.concat(fuIt(key, "spice", q[1], q[2], 1, { c2: q[2], info: "مرطبان زجاج: " + q[1] + ". تختار كم غرام ترش." })); HM_AMT[key] = [q[3], q[4], "غ"]; });
HM_AMT.kt_dsoap = [750, 430, "مل"]; HM_AMT.kt_sunoil = [1500, 920, "مل"]; HM_AMT.kt_olive = [750, 510, "مل"]; HM_AMT.kt_milk = [1000, 700, "مل"]; HM_AMT.kt_water = [1500, 1500, "مل"];
Object.assign(FUVOL, { egg: 0.3, carton: 4, milk: 2, yogurt: 0.8, cheese: 1, butter: 0.6, tomato: 0.6, cucumber: 0.6, olives: 1.2, wbottle: 2.5, labneh: 1, peas: 2, chicken: 5, icetray: 1.2, fbread: 2.5, falafel: 3,
  lemon: 0.4, oilb: 2.5, spice: 0.4, plate: 1.2, bowl: 1.5, spoon: 0.15, fork: 0.15, whisk: 0.5, spatula: 0.5, pan: 4, pot: 5, glass: 0.6, dsoap: 1.5, sponge: 0.3, sack: 6, shell: 0.1, gbowl: 3, ladle: 0.8 });
Object.assign(FUTILT, { egg: [-10, 0.9, 1], carton: [-6, 0.9, 3], milk: [-4, 1, 0], yogurt: [-6, 0.95, 2], cheese: [-8, 0.9, 2], butter: [-8, 0.9, 2], tomato: [-6, 0.9, 2], cucumber: [-28, 0.9, 2], olives: [-4, 1, 0],
  wbottle: [-4, 1, 0], labneh: [-6, 0.95, 2], peas: [-8, 0.9, 2], chicken: [-8, 0.9, 3], icetray: [-8, 0.9, 2], fbread: [-8, 0.85, 2], falafel: [-6, 0.9, 3], lemon: [-6, 0.9, 2], oilb: [-4, 1, 0], spice: [-4, 1, 0],
  plate: [-6, 0.85, 1], bowl: [-6, 0.85, 3], spoon: [-30, 0.9, 1], fork: [-30, 0.9, 1], whisk: [-30, 0.9, 1], spatula: [-30, 0.9, 1], pan: [-10, 0.85, 2], pot: [-8, 0.85, 4], glass: [-4, 1, 0], dsoap: [-4, 1, 0],
  sponge: [-8, 0.9, 2], sack: [-6, 0.9, 4], shell: [-8, 0.9, 1], gbowl: [-6, 0.85, 3], ladle: [-30, 0.9, 1] });
FUICT.kt_carton = { scene: "box", cap: 4, def: KT.eggs };
FUICT.kt_lembowl = { scene: "box", cap: 3, def: KT.lemons };
fuCt("fridge", "الثلاجة", [["الفريزر", null, KT.frz, 12], ["الرف العلوي", null, KT.top, 8], ["الرف الأوسط", null, KT.mid, 8], ["درج الخضار", null, KT.veg, 10], ["رف الباب", null, KT.door, 6]]);
FUC.fridge.cap = 60;
fuCt("ktSink", "حوض المطبخ", [["رف تنشيف الصحون", null, [], 10], ["داخل الحوض", null, [], 8]]);
fuCt("ktUnder", "تحت الحوض", [["تحت الحوض", null, KT.under, 6]]);
fuCt("ktUpper", "الخزانة العلوية (خشب داكن)", [["الصحون", null, KT.plates, 10], ["الأوعية والكاسات", null, KT.bowls, 10]]);
fuCt("ktDrawer", "درج الأدوات", [["الملاعق والشوك والأدوات", null, KT.drw, 16]]);
fuCt("ktCounter", "الرخامة", [["على الرخامة", null, [], 8]]);
fuCt("ktStove", "الموقد", [["العين 1 (يسار ورا)", null, [], 1], ["العين 2 (يمين ورا)", null, [], 1], ["العين 3 (يسار قدام)", null, [], 1], ["العين 4 (يمين قدام)", null, [], 1], ["داخل الفرن", null, [], 4]]);
fuCt("ktPots", "الأواني النحاسية على الخطافات", [["الخطافات", null, KT.pots, 5]]);
fuCt("ktSpice", "رف التوابل", [["مرطبانات التوابل", null, KT.spices, 20]]);
fuCt("ktPantry", "خزانة المؤونة", [["الرف العلوي", null, [], 8], ["الرف السفلي", null, KT.pantry, 8]]);
fuCt("ktTable", "طاولة المطبخ", [["على المفرش", null, KT.table, 10]]);
fuCt("ktTrash", "سلة مهملات المطبخ", [["داخل السلة", null, [], 12]]);
FUC.ktSink.cap = 20; FUC.ktUnder.cap = 8; FUC.ktUpper.cap = 30; FUC.ktDrawer.cap = 6; FUC.ktCounter.cap = 16; FUC.ktStove.cap = 30; FUC.ktPots.cap = 20; FUC.ktSpice.cap = 9; FUC.ktPantry.cap = 40; FUC.ktTable.cap = 18; FUC.ktTrash.cap = 10;
// القطع اللي تتحط على العين: مقلاة أو قدر بس
var _fuAcceptKT = fuAccept;
fuAccept = function (sec, id) {
  var S = FUC.ktStove.s, i = S.indexOf(sec); if (i >= 0 && i < 4) { var k = fuIK(id); return k == "pan" || k == "pot"; }
  if (sec === FUC.ktSpice.s[0]) return fuIK(id) == "spice";
  return _fuAcceptKT(sec, id);
};
// ---- الأثاث ----
fuAdd({ id: "ktFridge", kind: "fridge", n: "الثلاجة (بابين)", f: 0, x: 80.6, y: 10.4, w: 8.5, d: 8, H: 17, ct: "fridge" });
fuAdd({ id: "ktSinkC", kind: "ksink", n: "رخامة الحوض", f: 0, x: 89.2, y: 10.4, w: 15, d: 7, H: 8, pad: [0, 0, 12], ct: "ktSink", tabs: [["الحوض", null], ["الخزانة العلوية", "ktUpper"], ["تحت الحوض", "ktUnder"]] });
fuAdd({ id: "ktStove", kind: "stove", n: "الموقد والفرن", f: 0, x: 104.2, y: 10.4, w: 9, d: 7, H: 8, pad: [0, 0, 12], ct: "ktStove" });
fuAdd({ id: "ktCounterB", kind: "kcounter", n: "الرخامة والأدراج", f: 0, x: 113.2, y: 10.4, w: 14, d: 7, H: 8, pad: [0, 0, 12], ct: "ktCounter", tabs: [["فوق الرخامة", null], ["الدرج", "ktDrawer"], ["الخطافات النحاسية", "ktPots"]] });
fuAdd({ id: "ktSpiceSh", kind: "spshelf", n: "رف التوابل (مرطبانات زجاج)", f: 0, x: 128.5, y: -1.6, w: 11, d: 5.4, H: 0, wall: "N", sy: 10.2, ct: "ktSpice", near: [124, 10, 18, 10] });
fuAdd({ id: "ktPantry", kind: "pantry", n: "خزانة المؤونة", f: 0, x: 141, y: 13, w: 8.6, d: 11, H: 15, ct: "ktPantry" });
fuAdd({ id: "ktTrashO", kind: "ktrash", n: "سلة مهملات المطبخ (بدواسة)", f: 0, x: 129, y: 11.4, w: 4.6, d: 4.4, H: 6, ct: "ktTrash" });
fuAdd({ id: "ktTable", kind: "ktable", n: "طاولة المطبخ (مفرش زيتي)", f: 0, x: 104, y: 38, w: 18, d: 13, H: 7, ct: "ktTable" });
[["ktCh1", 98.2, 37.4, "E"], ["ktCh2", 98.2, 45.4, "E"], ["ktCh3", 122.6, 37.4, "W"], ["ktCh4", 122.6, 45.4, "W"]].forEach(function (q) {
  fuAdd({ id: q[0], kind: "kchair", n: "كرسي خشب", f: 0, x: q[1], y: q[2], w: 5.2, d: 5, H: 9, face: q[3], frame: "#5a3a22", col: "#7a5232" });
});
fuAdd({ id: "ktCeil", kind: "ceil", n: "لمبة المطبخ", f: 0, x: 110.5, y: 42, w: 5, d: 5, H: 0, wall: "C", lk: "ktL" });
fuAdd({ id: "ktSwitch", kind: "switch", n: "مفتاح نور المطبخ", f: 0, x: 101.4, y: 79.5, w: 1.6, d: 0, H: 0, wall: "S", sy: 100.5, lk: "ktL", rn: "المطبخ", near: [96, 76, 12, 14] });
// ======================================================================
// ---------- أيقونات أغراض المطبخ (32×32) ----------
// ======================================================================
var _hmIcoKT = hmIco;
hmIco = function (g, k, c, c2, rng, st, key) {
  if (_hmIcoKT(g, k, c, c2, rng, st, key)) return true;
  var d = shade(c, -0.2), dd = shade(c, -0.38), l = shade(c, 0.16), ll = shade(c, 0.3);
  function R(x, y, w, h, cc) { fR(g, x, y, w, h, cc); } function P(x, y, cc) { fP(g, x, y, cc); } function E(x, y, rx, ry, cc) { fEl(g, x, y, rx, ry, cc); } function L(x0, y0, x1, y1, cc) { fLine(g, x0, y0, x1, y1, cc); }
  var am = st && st.amt != null && key && HM_AMT[key] ? st.amt / HM_AMT[key][0] : 1;
  switch (k) {
    case "egg": E(16, 16, 6, 8, c); E(15, 14, 4, 5, l); P(14, 11, ll); E(17, 20, 4, 2, d); return true;
    case "shell": E(12, 17, 5, 4, c); E(12, 16, 4, 2.6, "#f8f4ea"); E(21, 15, 4, 4, c); E(21, 14, 3, 2.4, "#f8f4ea"); L(8, 16, 10, 14, d); L(18, 13, 20, 15, d); return true;
    case "carton": R(3, 9, 26, 15, c); for (var cx = 0; cx < 6; cx++) for (var cy = 0; cy < 2; cy++) { E(6 + cx * 4, 13 + cy * 6, 1.8, 2.4, d); } R(3, 9, 26, 1, l); R(3, 23, 26, 1, dd); return true;
    case "milk": R(9, 8, 14, 20, c); R(9, 4, 14, 4, shade(c, -0.05)); R(13, 2, 6, 3, c); R(10, 13, 12, 8, c2); E(16, 17, 3, 2.4, "#ffffff"); R(9, 27, 14, 1, d); return true;
    case "yogurt": E(16, 9, 9, 3, c2); R(7, 9, 18, 15, c); E(16, 24, 9, 3, d); R(10, 14, 12, 5, c2); return true;
    case "labneh": E(16, 10, 10, 4, c); R(6, 10, 20, 12, c); E(16, 22, 10, 4, d); E(16, 10, 8, 2.6, "#f8f4e8"); E(18, 10, 3, 1.2, "#b8b830"); R(8, 15, 16, 3, c2); return true;
    case "cheese": R(6, 10, 20, 12, c); R(6, 10, 20, 2, l); for (var h = 0; h < 6; h++) E(9 + rng() * 14, 14 + rng() * 6, 1, 0.8, c2); R(6, 21, 20, 1, d); return true;
    case "butter": R(5, 12, 22, 9, "#f4f2ea"); R(7, 13, 18, 7, c); R(7, 13, 18, 1, l); R(5, 20, 22, 1, "#c8c8c0"); return true;
    case "tomato": E(16, 17, 9, 8, c); E(13, 14, 3, 2, l); R(15, 8, 2, 3, c2); R(12, 9, 8, 2, c2); return true;
    case "cucumber": R(4, 13, 24, 7, c); E(4, 16.5, 2, 3.5, c); E(28, 16.5, 2, 3.5, c); for (var cu = 6; cu < 27; cu += 3) P(cu, 15 + (cu % 2), c2); R(4, 13, 24, 1, l); return true;
    case "olives": R(8, 7, 16, 21, "rgba(220,236,220,0.9)"); R(9, 4, 14, 4, "#c8a040"); for (var o2 = 0; o2 < 14; o2++) E(11 + (o2 % 4) * 3.4, 11 + Math.floor(o2 / 4) * 4, 1.6, 2, o2 % 3 ? c : d); R(8, 27, 16, 1, "#a8b8a8"); return true;
    case "wbottle": R(10, 7, 12, 21, "rgba(200,230,246,0.9)"); R(13, 3, 6, 4, c2); R(10, 15, 12, 5, c2); R(11, 8, 2, 18, "#ffffff"); R(10, 27, 12, 1, "#8ab8d8"); return true;
    case "peas": R(6, 6, 20, 22, c); R(6, 6, 20, 3, shade(c, 0.2)); for (var pp = 0; pp < 10; pp++) E(10 + rng() * 12, 13 + rng() * 10, 1.6, 1.6, "#8ad86a"); R(9, 10, 14, 3, c2); return true;
    case "chicken": E(16, 17, 11, 8, c); E(14, 15, 6, 4, l); E(7, 21, 3, 2, c); E(25, 21, 3, 2, c); R(5, 10, 22, 14, "rgba(230,240,250,0.35)"); return true;
    case "icetray": R(4, 9, 24, 15, "#e8f4fa"); for (var ix = 0; ix < 6; ix++) for (var iy = 0; iy < 2; iy++) R(6 + ix * 4, 11 + iy * 6, 3, 5, "#c8e4f4"); R(4, 9, 24, 1, "#ffffff"); return true;
    case "fbread": E(16, 16, 12, 9, c); E(16, 15, 10, 7, l); for (var fb = 0; fb < 8; fb++) P(9 + rng() * 14, 12 + rng() * 8, c2); R(4, 8, 24, 16, "rgba(230,240,250,0.3)"); return true;
    case "falafel": R(5, 8, 22, 17, "#f4f2ea"); R(6, 9, 20, 15, c); for (var fa = 0; fa < 18; fa++) P(7 + rng() * 18, 10 + rng() * 13, fa % 2 ? c2 : l); R(5, 8, 22, 1, "#ffffff"); return true;
    case "lemon": E(16, 16, 8, 6, c); E(8, 16, 1.5, 1.4, d); E(24, 16, 1.5, 1.4, d); E(14, 14, 3, 2, l); return true;
    case "oilb": var fl = Math.round(16 * am); R(11, 9, 10, 19, "rgba(230,236,210,0.55)"); R(11, 27 - fl, 10, fl, c); R(13, 3, 6, 6, "rgba(230,236,210,0.7)"); R(13, 2, 6, 2, c2); R(12, 10, 2, 16, "rgba(255,255,255,0.5)"); R(11, 17, 10, 5, "#f4f0e0"); R(12, 18, 8, 1, c2); return true;
    case "spice": var sf = Math.max(1, Math.round(15 * am)); R(10, 9, 12, 18, "rgba(226,240,244,0.7)"); R(10, 26 - sf, 12, sf, c); for (var sp = 0; sp < 6; sp++) P(11 + rng() * 10, 26 - sf + rng() * sf, shade(c, (rng() - 0.5) * 0.4)); R(10, 5, 12, 4, "#b8bcc4"); R(10, 5, 12, 1, "#e8ecf0"); R(11, 9, 2, 17, "rgba(255,255,255,0.55)"); return true;
    case "plate": hmPlatePx(g, 16, 16, 12, st, key, c, c2); return true;
    case "bowl": E(16, 17, 12, 9, shade(c, -0.08)); E(16, 15, 11, 7, c); E(16, 16, 8, 5, shade(c, -0.12)); R(5, 15, 22, 1, c2);
      if (st.eggs) { var bc = st.beat > 0.9 ? "#f0c030" : "#f8f4e8"; E(16, 16, 7, 4, bc); if (st.beat < 0.9) for (var y2 = 0; y2 < st.eggs && y2 < 4; y2++) E(12 + y2 * 3, 16 + (y2 % 2), 2, 1.6, "#f0a020"); else for (var b2 = 0; b2 < 5; b2++) P(11 + rng() * 10, 14 + rng() * 4, "#f8e080"); hmSpicePx(g, st, 16, 16, 7, 4, rng); }
      if (st.dirty) for (var dx = 0; dx < 4; dx++) P(11 + rng() * 10, 13 + rng() * 6, "#d8b040"); return true;
    case "gbowl": E(16, 18, 13, 8, "rgba(200,228,236,0.75)"); E(16, 16, 12, 6, "rgba(220,240,246,0.6)"); [[11, 15], [17, 14], [21, 17], [14, 19]].forEach(function (q) { E(q[0], q[1], 3.4, 2.6, "#f0d830"); P(q[0] - 1, q[1] - 1, "#f8ec80"); }); E(16, 12, 12, 1.4, "rgba(255,255,255,0.7)"); return true;
    case "spoon": R(4, 15, 15, 2, c); R(4, 15, 15, 1, l); E(23, 16, 5, 3, c); E(22, 15, 3, 1.4, l); return true;
    case "fork": R(4, 15, 15, 2, c); R(4, 15, 15, 1, l); R(19, 14, 3, 4, c); for (var t2 = 0; t2 < 4; t2++) R(22, 13 + t2 * 2, 6, 1, c); return true;
    case "whisk": R(3, 15, 10, 3, c2); R(3, 15, 10, 1, shade(c2, 0.2)); for (var wl = -3; wl <= 3; wl += 2) { L(13, 16, 22, 16 + wl * 2, c); L(22, 16 + wl * 2, 28, 16 + wl, c); } E(26, 16, 3, 6, "rgba(200,204,212,0.3)"); return true;
    case "spatula": R(3, 15, 14, 2, c2); R(17, 12, 11, 8, c); R(17, 12, 11, 1, l); R(17, 19, 11, 1, d); return true;
    case "pan": E(13, 16, 11, 10, "#2a2a30"); E(13, 16, 9.5, 8.5, "#3e3e46"); R(23, 15, 8, 3, c2); R(23, 15, 8, 1, shade(c2, 0.2)); hmPanPx(g, 13, 16, 9, 8, st, rng); return true;
    case "pot": R(6, 9, 20, 16, c); E(16, 9, 10, 3, l); E(16, 9, 8, 2, "#5a3a20"); R(3, 12, 3, 3, c2); R(26, 12, 3, 3, c2); R(8, 11, 2, 12, ll); R(6, 24, 20, 1, dd); return true;
    case "ladle": R(4, 15, 16, 2, c); E(24, 16, 5, 4, c); E(24, 16, 3.4, 2.6, d); R(4, 15, 16, 1, l); return true;
    case "glass": R(11, 9, 10, 18, "rgba(210,234,246,0.7)"); R(12, 10, 2, 16, "rgba(255,255,255,0.7)"); E(16, 9, 5, 1.4, "#ffffff"); if (st.fill) R(12, 27 - st.fill / 20, 8, st.fill / 20, "rgba(140,200,240,0.6)"); return true;
    case "dsoap": R(10, 8, 12, 20, c); R(10, 8, 2, 20, l); R(12, 4, 8, 4, c2); R(14, 2, 4, 2, "#f4f2ea"); R(11, 14, 10, 6, "#f4f2ea"); E(16, 17, 3, 2, c2); return true;
    case "sponge": R(7, 11, 18, 10, c); R(7, 11, 18, 3, c2); for (var sg = 0; sg < 10; sg++) P(8 + rng() * 16, 15 + rng() * 5, d); return true;
    case "sack": R(6, 7, 20, 21, c); R(8, 4, 16, 4, shade(c, -0.05)); L(9, 5, 23, 5, d); R(9, 13, 14, 8, c2); R(11, 15, 10, 4, "#f4f2ea"); R(6, 27, 20, 1, d); return true;
  }
  return false;
};
// التوابل على الأكل: نقاط صغيرة جدًا (بالكاد تبان)
function hmSpicePx(g, st, cx, cy, rx, ry, rng) {
  var sp = st.sp || {}; Object.keys(sp).forEach(function (k) {
    var gr = sp[k], col = PK[k] ? PK[k].fu.c : "#888", n = Math.min(40, Math.round(gr * (k == "kt_sp_salt" ? 2 : 6)));
    for (var i = 0; i < n; i++) { var a = rng() * 6.28, rr = Math.sqrt(rng()); var x = cx + Math.cos(a) * rx * rr, y = cy + Math.sin(a) * ry * rr; g.globalAlpha = k == "kt_sp_salt" ? 0.5 : 0.85; fP(g, x, y, col); g.globalAlpha = 1; }
  });
}
// البيض بالمقلاة: عيون (أبيض + صفار) أو مخفوق (كتل صفرا)، يتحمّر مع الوقت ويحترق
function hmEggCol(ck) { return ck < 0.35 ? "rgba(246,242,230,0.6)" : (ck < 1.2 ? "#fbfaf4" : (ck < 1.6 ? "#e8d0a0" : "#6a4a2a")); }
function hmPanPx(g, cx, cy, rx, ry, st, rng) {
  if (st.oil > 0) { g.globalAlpha = Math.min(0.7, st.oil / 20); fEl(g, cx, cy, rx - 1, ry - 1, "#d8b040"); g.globalAlpha = 1; fP(g, cx - 3, cy - 2, "#fff0a0"); }
  var ck = st.cook || 0;
  if (st.eggs && !st.beat) { for (var i = 0; i < st.eggs && i < 4; i++) { var ex = cx - 3 + (i % 2) * 6, ey = cy - 2 + Math.floor(i / 2) * 5; fEl(g, ex, ey, 3.6, 3, hmEggCol(ck)); if (ck > 1.1) fEl(g, ex + 2, ey + 1.6, 1.2, 0.8, ck > 1.6 ? "#3a2a1a" : "#c89a5a"); fEl(g, ex, ey, 1.5, 1.4, ck > 0.9 ? "#f0b030" : "#f8a818"); fP(g, ex - 0.6, ey - 0.6, "#fff0c0"); } }
  else if (st.eggs) { var n = 6 + st.eggs * 3; for (var j = 0; j < n; j++) fEl(g, cx - rx * 0.6 + rng() * rx * 1.2, cy - ry * 0.6 + rng() * ry * 1.2, 1.6, 1.2, ck < 0.4 ? "#f0c840" : (ck < 1.5 ? "#f8dc50" : "#8a6a2a")); }
  if (st.eggs) hmSpicePx(g, st, cx, cy, rx * 0.7, ry * 0.7, rng);
  if (st.dirty && !st.eggs) for (var d2 = 0; d2 < 5; d2++) fP(g, cx - 4 + rng() * 8, cy - 3 + rng() * 6, "#8a6a2a");
}
function hmPlatePx(g, cx, cy, r, st, key, c, c2) {
  fEl(g, cx, cy + 1, r + 1, r * 0.7 + 1, "#c8ccd0"); fEl(g, cx, cy, r, r * 0.7, c); fEl(g, cx, cy, r - 1, r * 0.7 - 1, c2); fEl(g, cx, cy, r - 2, r * 0.7 - 2, c); fEl(g, cx - 2, cy - 1, r - 5, r * 0.7 - 4, "#ffffff");
  var f = st.food, rng = mul(7 + (f ? f.eggs || 0 : 0));
  if (f) {
    if (f.type == "fried") for (var i = 0; i < f.eggs && i < 3; i++) { var ex = cx - 3 + i * 3.4, ey = cy - 1 + (i % 2) * 2; fEl(g, ex, ey, 3.2, 2.4, hmEggCol(f.cook)); fEl(g, ex, ey, 1.4, 1.2, f.cook > 0.9 ? "#f0b030" : "#f8a818"); }
    else for (var j = 0; j < 8 + f.eggs * 3; j++) fEl(g, cx - r * 0.5 + rng() * r, cy - r * 0.3 + rng() * r * 0.6, 1.4, 1, f.cook < 1.5 ? "#f8dc50" : "#8a6a2a");
    if (f.oil > 4) { g.globalAlpha = 0.35; fEl(g, cx + 3, cy + 2, 2, 1, "#e8c040"); g.globalAlpha = 1; }
    hmSpicePx(g, f, cx, cy, r * 0.55, r * 0.35, rng);
  } else if (st.dirty) { for (var d = 0; d < 6; d++) fP(g, cx - 5 + rng() * 10, cy - 3 + rng() * 6, "#d8b040"); }
}

// ======================================================================
// ---------- رسم أثاث المطبخ ----------
// ======================================================================
var KT_WOOD = "#4a2e1c", KT_MARB = "#e8e4dc";
function ktUpperCab(g, W, P, rng, under) { // خزانة معلّقة خشب داكن (فوق الرخامة) + أنوار صفرا تحتها
  fWood(g, 0, 0, W, P - 12, KT_WOOD, rng); fR(g, 0, 0, W, 1, shade(KT_WOOD, 0.3)); fR(g, 0, P - 13, W, 1, shade(KT_WOOD, -0.4));
  for (var x = 0; x < W; x += 20) { fR(g, x + 2, 3, 16, P - 18, shade(KT_WOOD, 0.08)); fR(g, x + 2, 3, 16, 1, shade(KT_WOOD, 0.25)); fR(g, x + 9, P - 22, 2, 4, "#c8a050"); }
  if (under) { fR(g, 2, P - 12, W - 4, 1, "#fff0a0"); g.fillStyle = "rgba(255,214,120,0.28)"; g.beginPath(); g.moveTo(0, P - 12); g.lineTo(W, P - 12); g.lineTo(W, P); g.lineTo(0, P); g.fill(); }
}
function ktTiles(g, W, y0, y1) { for (var y = y0; y < y1; y++) fR(g, 0, y, W, 1, (y - y0) % 8 == 0 ? "#d8d4cc" : "#f6f4f0"); for (var x = 0; x < W; x += 8) fR(g, x, y0, 1, y1 - y0, "#dcd8d0"); }
function ktBase(g, W, D, HH, P, rng, drawers) {
  fR(g, 0, P, W, D, KT_MARB); fR(g, 0, P, W, 1, "#ffffff"); for (var i = 0; i < 10; i++) fLine(g, rng() * W, P + rng() * D, rng() * W, P + rng() * D, "rgba(170,165,155,0.25)");
  fR(g, 0, P + D - 1, W, 2, "#c8c4bc");
  fWood(g, 0, P + D + 1, W, HH - 1, KT_WOOD, rng); fR(g, 0, P + D + HH - 2, W, 2, shade(KT_WOOD, -0.45));
  var n = Math.max(1, Math.round(W / 26));
  for (var j = 0; j < n; j++) { var x = j * W / n + 1, w = W / n - 2; if (drawers) { fR(g, x, P + D + 2, w, 7, shade(KT_WOOD, 0.1)); fR(g, x + w / 2 - 3, P + D + 5, 6, 1, "#c8a050"); fR(g, x, P + D + 10, w, HH - 13, shade(KT_WOOD, 0.06)); } else { fR(g, x, P + D + 2, w, HH - 5, shade(KT_WOOD, 0.06)); } fR(g, x, P + D + 2, w, 1, shade(KT_WOOD, 0.25)); fR(g, x + w - 3, P + D + HH / 2, 1, 4, "#c8a050"); }
}
function ktPaintFridge(o, g, rng) {
  var W = o.w * FR, D = o.d * FR, HH = o.H * FR, cw = "#eef0f0";
  fR(g, 0, 0, W, D, "#dfe2e4"); fR(g, 0, 0, W, 1, "#ffffff"); fR(g, 2, 2, W - 4, D - 6, "#d4d8da"); fR(g, W - 1, 0, 1, D, "#b8bcc0");
  var fz = Math.round(HH * 0.32);
  fR(g, 0, D, W, HH, cw); fR(g, 0, D, 2, HH, "#ffffff"); fR(g, W - 2, D, 2, HH, "#c8ccd0");
  fR(g, 0, D + fz, W, 2, "#a8acb0"); fR(g, 3, D + 4, 2, fz - 8, "#a8b0b8"); fR(g, 3, D + fz + 6, 2, 18, "#a8b0b8"); // المقابض
  fR(g, 0, D + HH - 3, W, 3, "#5a5e62"); for (var v = 4; v < W - 4; v += 3) fR(g, v, D + HH - 2, 1, 1, "#2a2e32");
  // ملصقات ومغناطيس: رسمة نادين وورقة مواعيد
  fR(g, W - 16, D + fz + 10, 10, 12, "#fbfaf4"); fEl(g, W - 11, D + fz + 15, 2, 2, "#e84a5a"); fEl(g, W - 13, D + fz + 18, 1.6, 1.6, "#f0c030"); fEl(g, W - 11, D + fz + 9, 1.2, 1.2, "#3a8ad8");
  fR(g, W - 20, D + 8, 9, 7, "#f4f0c8"); for (var l = 0; l < 3; l++) fR(g, W - 19, D + 9 + l * 2, 7, 1, "#8a8a9a"); fEl(g, W - 15, D + 8, 1.2, 1.2, "#4aa84a");
}
function ktPaintSink(o, g, rng) {
  var W = o.w * FR, D = o.d * FR, HH = o.H * FR, P = o.pad[2] * FR;
  ktTiles(g, W, P - 12, P); ktUpperCab(g, W, P, rng, fuLit("ktU"));
  ktBase(g, W, D, HH, P, rng, false);
  var sx = 10, sw = 26; fR(g, sx, P + 3, sw, D - 8, "#b8c0c8"); fR(g, sx + 1, P + 4, sw - 2, D - 10, "#9aa2aa"); fR(g, sx + 1, P + 4, sw - 2, 1, "#6a7278"); fEl(g, sx + sw / 2, P + D / 2, 1.4, 1, "#3a4048");
  fR(g, sx + sw / 2 - 1, P + 1, 2, 5, "#d8e0e8"); fR(g, sx + sw / 2 - 1, P + 1, 1, 5, "#ffffff"); fR(g, sx + sw / 2 - 4, P, 8, 2, "#c8d0d8");
  var inn = FUC.ktSink.s[1].slots.filter(function (z) { return z; }); inn.slice(0, 3).forEach(function (id, i) { g.drawImage(fuIcon(PKDEF[id].item), sx + 2 + i * 7, P + 5, 9, 9); });
  // رف تنشيف الصحون (يمين الحوض)
  var rk = FUC.ktSink.s[0].slots.filter(function (z) { return z; }); fR(g, 40, P + 1, 18, D - 4, "#c8ccd0"); for (var x = 41; x < 58; x += 2) fR(g, x, P + 2, 1, D - 6, "#e8ecf0");
  rk.slice(0, 6).forEach(function (id, i) { var k = fuIK(id), c = fuCol(id); if (k == "plate") { fR(g, 42 + i * 2.6, P - 4, 2, 10, c); fR(g, 42 + i * 2.6, P - 4, 2, 1, fuCol2(id)); } else g.drawImage(fuIcon(PKDEF[id].item), 41 + i * 3, P - 2, 8, 8); });
}
function ktPaintStove(o, g, rng) {
  var W = o.w * FR, D = o.d * FR, HH = o.H * FR, P = o.pad[2] * FR;
  ktTiles(g, W, 0, P); // فوق الموقد بلاط (بدون خزانة: شفاط)
  fR(g, 4, 0, W - 8, 10, "#c8ccd0"); fR(g, 4, 9, W - 8, 2, "#8a9096"); fR(g, 4, 0, W - 8, 1, "#e8ecf0");
  fR(g, 0, P, W, D, "#2a2c30"); fR(g, 0, P, W, 1, "#5a5e64");
  var bp = [[W * 0.28, P + D * 0.3], [W * 0.72, P + D * 0.3], [W * 0.28, P + D * 0.72], [W * 0.72, P + D * 0.72]];
  bp.forEach(function (q, i) {
    fEl(g, q[0], q[1], 7, 5.6, "#1a1c20"); fEl(g, q[0], q[1], 4, 3.2, "#4a4c50"); fEl(g, q[0], q[1], 2, 1.6, "#2a2a2e");
    for (var a = 0; a < 4; a++) fLine(g, q[0] + Math.cos(a * 1.57) * 4, q[1] + Math.sin(a * 1.57) * 3.2, q[0] + Math.cos(a * 1.57) * 7, q[1] + Math.sin(a * 1.57) * 5.6, "#5a5c60");
    var lv = FUS["b" + (i + 1)] || 0;
    if (lv) for (var f = 0; f < 10; f++) { var a2 = f / 10 * 6.28; fEl(g, q[0] + Math.cos(a2) * 3.6, q[1] + Math.sin(a2) * 2.9, 0.6 + lv * 0.3, 0.5 + lv * 0.3, f % 2 ? "#5a8aff" : "#9ac0ff"); }
    var id = FUC.ktStove.s[i].slots[0];
    if (id) { var k = fuIK(id), st = FUST[id] || {}; if (k == "pan") { fEl(g, q[0], q[1], 8, 6.2, "#2a2a30"); fEl(g, q[0], q[1], 7, 5.4, "#3e3e46"); fR(g, q[0] + (i % 2 ? 6 : -14), q[1] - 1, 8, 2, "#8a5a36"); hmPanPx(g, q[0], q[1], 7, 5.4, st, mul(hs(id))); if ((st.cook || 0) > 1.6) { g.globalAlpha = 0.4; fEl(g, q[0], q[1] - 6, 5, 3, "#5a5a5a"); g.globalAlpha = 1; } }
      else { fR(g, q[0] - 7, q[1] - 8, 14, 10, fuCol(id)); fEl(g, q[0], q[1] - 8, 7, 2.4, shade(fuCol(id), 0.2)); fEl(g, q[0], q[1] - 8, 5.5, 1.6, "#5a3a20"); } }
  });
  // الواجهة: أزرار الغاز + باب الفرن الزجاجي
  fR(g, 0, P + D, W, HH, "#d8dcdf"); fR(g, 0, P + D, W, 1, "#f4f6f8"); fR(g, 0, P + D + 1, W, 5, "#c8ccd0");
  for (var k2 = 0; k2 < 4; k2++) { var kx = 6 + k2 * (W - 12) / 3, lv2 = FUS["b" + (k2 + 1)] || 0; fEl(g, kx, P + D + 3.5, 2.2, 2.2, "#2a2c30"); fLine(g, kx, P + D + 3.5, kx + Math.sin(lv2 * 0.9) * 2, P + D + 3.5 - Math.cos(lv2 * 0.9) * 2, "#e8e8e8"); }
  fR(g, 4, P + D + 8, W - 8, HH - 12, "#2a2c30"); fR(g, 6, P + D + 10, W - 12, HH - 16, FUS.oven ? "#8a4a2a" : "#3a3e44"); fR(g, 6, P + D + 10, W - 12, 1, "#5a5e64"); fR(g, 8, P + D + 7, W - 16, 1.4, "#e0e4e8");
}
function ktPaintCounter(o, g, rng) {
  var W = o.w * FR, D = o.d * FR, HH = o.H * FR, P = o.pad[2] * FR;
  ktTiles(g, W, P - 12, P); ktUpperCab(g, W, P - 0, rng, fuLit("ktU"));
  // الأواني النحاسية على قضيب خطافات (تحت الخزانة العلوية، قدام البلاط)
  fR(g, 2, P - 11, W - 4, 1, "#a88a5a");
  FUC.ktPots.s[0].slots.filter(function (z) { return z; }).forEach(function (id, i) {
    var x = 5 + i * 11, k = fuIK(id), c = fuCol(id); fR(g, x + 3, P - 11, 1, 2, "#6a5a40");
    if (k == "pan") { fEl(g, x + 3.5, P - 4, 4, 4, "#2a2a30"); fEl(g, x + 3.5, P - 4, 3, 3, "#3e3e46"); fR(g, x + 3, P - 10, 1, 3, "#8a5a36"); }
    else if (k == "ladle") { fR(g, x + 3, P - 10, 1, 6, c); fEl(g, x + 3.5, P - 3, 2.4, 1.8, c); }
    else { fR(g, x, P - 8, 8, 6, c); fR(g, x + 1, P - 8, 1, 6, shade(c, 0.35)); fR(g, x, P - 3, 8, 1, shade(c, -0.3)); fR(g, x - 1, P - 8, 10, 1, shade(c, 0.2)); }
  });
  ktBase(g, W, D, HH, P, rng, true);
  FUC.ktCounter.s[0].slots.filter(function (z) { return z; }).slice(0, 5).forEach(function (id, i) { g.drawImage(fuIcon(PKDEF[id].item), 3 + i * 10, P + 1, 9, 9); });
}
function ktPaintSpice(o, g, rng) {
  var W = o.w * FR, D = o.d * FR, sl = FUC.ktSpice.s[0].slots.filter(function (z) { return z; });
  fWood(g, 0, D / 2 - 1, W, 3, "#7a5232", rng); fWood(g, 0, D - 3, W, 3, "#7a5232", rng); fR(g, 0, D / 2 - 1, W, 1, "#a8784a"); fR(g, 0, D - 3, W, 1, "#a8784a");
  sl.forEach(function (id, i) { var row = i < 9 ? 0 : 1, x = 1 + (i % 9) * 4.8, y = row ? D - 9 : D / 2 - 7, c = fuCol(id), a = (hmAmt(id) || 0) / (HM_AMT[PKDEF[id].item] || [1])[0];
    fR(g, x, y, 4, 6, "rgba(226,240,244,0.75)"); var h = Math.max(1, Math.round(5 * a)); fR(g, x, y + 6 - h, 4, h, c); fR(g, x, y - 1, 4, 1, "#b8bcc4"); fP(g, x, y + 1, "#ffffff"); });
}
function ktPaintPantry(o, g, rng) {
  var W = o.w * FR, D = o.d * FR, HH = o.H * FR;
  fWood(g, 0, 0, W, D, shade(KT_WOOD, 0.12), rng); fR(g, 0, 0, W, 1, shade(KT_WOOD, 0.35));
  fWood(g, 0, D, W, HH, KT_WOOD, rng); fR(g, W / 2 - 0.5, D + 2, 1, HH - 4, shade(KT_WOOD, -0.45)); fR(g, 2, D + 2, W - 4, 1, shade(KT_WOOD, 0.25));
  fR(g, W / 2 - 4, D + HH / 2, 1, 6, "#c8a050"); fR(g, W / 2 + 3, D + HH / 2, 1, 6, "#c8a050"); fR(g, 0, D + HH - 2, W, 2, shade(KT_WOOD, -0.5));
}
function ktPaintTrash(o, g, rng) {
  var W = o.w * FR, D = o.d * FR, HH = o.H * FR;
  fEl(g, W / 2, D / 2, W / 2, D / 2, "#c8ccd0"); fEl(g, W / 2, D / 2, W / 2 - 1, D / 2 - 1, "#e0e4e8"); fEl(g, W / 2 - 2, D / 2 - 2, 3, 2, "#ffffff");
  fR(g, 0.5, D / 2, W - 1, HH, "#b8bcc4"); fR(g, 1, D / 2, 2, HH, "#e0e4e8"); fR(g, W - 3, D / 2, 2, HH, "#8a9096"); fR(g, W / 2 - 3, D / 2 + HH - 1, 6, 2, "#4a4e54");
}
function ktPaintTable(o, g, rng) {
  var W = o.w * FR, D = o.d * FR, HH = o.H * FR, cl = "#f4f0e6", ck = "#c8443a";
  // مفرش زيتي مربعات حمرا وبيضا، يتدلى على الجوانب
  for (var y = 0; y < D + 4; y++) for (var x = 0; x < W; x += 4) fR(g, x, y, 4, 1, ((Math.floor(x / 8) + Math.floor(y / 8)) % 2) ? cl : shade(ck, 0.15));
  fR(g, 0, 0, W, 1, "#ffffff"); g.fillStyle = "rgba(255,255,255,0.12)"; g.fillRect(4, 3, W * 0.4, 2);
  fR(g, 0, D + 4, W, 1, shade(ck, -0.3));
  fWood(g, 2, D + 5, 3, HH - 5, "#6a4428", rng); fWood(g, W - 5, D + 5, 3, HH - 5, "#6a4428", rng);
  var sl = FUC.ktTable.s[0].slots.filter(function (z) { return z; });
  sl.slice(0, 8).forEach(function (id, i) { var k = fuIK(id), x = 6 + (i % 4) * 16, yy = 4 + Math.floor(i / 4) * 18; if (k == "plate") { hmPlatePx(g, x + 6, yy + 7, 7, FUST[id] || {}, null, fuCol(id), fuCol2(id)); } else g.drawImage(fuIco(id) || fuIcon(PKDEF[id].item), x - 2, yy - 2, 16, 16); });
}
function ktPaintChair(o, g, rng) {
  var t = mk(o.w * FR + 2, (o.d + o.H) * FR + 2), tg = t.getContext("2d"); fuPaintChair(o, tg, rng);
  if (o.face == "E") { g.save(); g.translate(t.width, 0); g.scale(-1, 1); g.drawImage(t, 0, 0); g.restore(); } else g.drawImage(t, 0, 0);
}
var _fuDrawRaw0KT = fuDrawRaw0;
fuDrawRaw0 = function (o) {
  var bx = fuBX(o), by = fuBY(o), x = bx + o.x - o.pad[0], y = by + o.y - o.H - o.pad[2], wU = o.w + o.pad[0] + o.pad[1], hU = o.d + o.H + o.pad[2], c = null;
  switch (o.kind) {
    case "fridge": c = fuSprite(o, "f", function (g, r) { ktPaintFridge(o, g, r); }, wU, hU); break;
    case "ksink": c = fuSprite(o, hmSl("ktSink") + fuLit("ktU"), function (g, r) { ktPaintSink(o, g, r); }, wU, hU); break;
    case "stove": var sig = [1, 2, 3, 4].map(function (i) { var id = FUC.ktStove.s[i - 1].slots[0]; return (FUS["b" + i] || 0) + (id ? id + fuSig(id) : ""); }).join("|") + FUS.oven;
      c = fuSprite(o, sig, function (g, r) { ktPaintStove(o, g, r); }, wU, hU); break;
    case "kcounter": c = fuSprite(o, hmSl("ktCounter") + hmSl("ktPots") + fuLit("ktU"), function (g, r) { ktPaintCounter(o, g, r); }, wU, hU); break;
    case "spshelf": c = fuSprite(o, hmSl("ktSpice") + ":" + FUSPV, function (g, r) { ktPaintSpice(o, g, r); }, o.w, o.d); y = by + o.y; fuBlit(c, x, y); return;
    case "pantry": c = fuSprite(o, "p", function (g, r) { ktPaintPantry(o, g, r); }, wU, hU); break;
    case "ktrash": c = fuSprite(o, "t", function (g, r) { ktPaintTrash(o, g, r); }, wU, hU + 2); break;
    case "ktable": c = fuSprite(o, hmSl("ktTable") + FUC.ktTable.s[0].slots.map(function (z) { return z ? fuSig(z) : ""; }).join(","), function (g, r) { ktPaintTable(o, g, r); }, wU, hU + 1); break;
    case "kchair": c = fuSprite(o, "c", function (g, r) { ktPaintChair(o, g, r); }, o.w, o.d + o.H); break;
  }
  if (!c) { _fuDrawRaw0KT(o); return; }
  if (!o.wall) { ctx.fillStyle = "rgba(0,0,0,0.16)"; ctx.fillRect(bx + o.x - 1.2, by + o.y + 0.6, o.w, o.d); }
  fuBlit(c, x, y);
  // دخان المقلاة المحروقة / بخار البيض
  if (o.kind == "stove") for (var i = 0; i < 4; i++) { var id = FUC.ktStove.s[i].slots[0], st = id && FUST[id]; if (!st || !st.eggs || !(FUS["b" + (i + 1)] > 0)) continue;
    var q = [[0.28, 0.3], [0.72, 0.3], [0.28, 0.72], [0.72, 0.72]][i], px = bx + o.x + o.w * q[0], py = by + o.y + o.d * q[1], t = performance.now() / 1000, bad = st.cook > 1.6;
    for (var j = 0; j < 3; j++) { var ph = (t * 0.5 + j / 3) % 1; ctx.fillStyle = bad ? "rgba(70,70,70," + (0.5 * (1 - ph)).toFixed(2) + ")" : "rgba(255,255,255," + (0.25 * (1 - ph)).toFixed(2) + ")"; ctx.beginPath(); ctx.ellipse(px + Math.sin(t + j) * 0.8, py - 1 - ph * 7, 0.8 + ph * 1.4, 0.6 + ph, 0, 0, 6.3); ctx.fill(); } }
  if (showReds && o.hit) { ctx.strokeStyle = "rgba(255,40,40,0.9)"; ctx.lineWidth = 0.4; ctx.strokeRect(bx + o.x, by + o.y, o.w, o.d); }
};
var FUSPV = 0; // يتغير لما ينقص مرطبان توابل
var _hmUseKT = hmUse;
hmUse = function (id, n) { var r = _hmUseKT(id, n); if (r && fuIK(id) == "spice") { FUSPV++; fuClearCache("ktSpiceSh"); } return r; };
// كوب حليب ستيفن وكوب شاي أمير مكانهم الصحيح: رف تنشيف الصحون
fuDropKitchenCups(); FUC.ktSink.s[0].slots = ["st_milk#1", "am_tea#1"].concat(KT.plates.slice(4, 6));
FUC.ktUpper.s[0].slots = FUC.ktUpper.s[0].slots.filter(function (z) { return z && KT.plates.slice(4, 6).indexOf(z) < 0; });
var KT_SHELL = fuIt("kt_shell", "shell", "قشر بيض", "#f0e0c4", 24, { c2: "#e8d0a8", info: "قشر بيضة مكسورة. مكانه سلة المهملات." });
var KT_SHN = 0;
function ktShell() { for (var i = 0; i < KT_SHELL.length; i++) { var id = KT_SHELL[(KT_SHN + i) % KT_SHELL.length]; if (!hmWhere(id)) { KT_SHN = (KT_SHN + i + 1) % KT_SHELL.length; return id; } } return null; }
function hmWhere(id) {
  if (["R", "L"].some(function (h) { var it = PS.hands[h]; return it && (it.id == id || fuStk(it.id).indexOf(id) >= 0); })) return "hand";
  if (fuWorn(id)) return "worn"; if (OBJS.some(function (o) { return o.it && o.it.id == id; })) return "ground";
  var r = null; Object.keys(FUC).some(function (k) { return FUC[k].s.some(function (s) { if (s.slots.indexOf(id) >= 0) { r = k; return true; } return false; }); }); return r;
}
function ktHand(fn) { var r = null; ["R", "L"].forEach(function (h) { var it = PS.hands[h]; if (!r && it && fn(it.id, fuIK(it.id))) r = { h: h, id: it.id }; }); return r; }
function ktHandK(k) { return ktHand(function (id, kk) { return kk == k; }); }

// ======================================================================
// ---------- صور الحاويات: الثلاجة (بابين)، الموقد، الحوض، الخزائن، رف التوابل، الطاولة ----------
// ======================================================================
FUS.frzO = 0; FUS.frO = 0; FUS.ktTap = 0; FUS.oven = 0;
var _fuSceneKT = fuScene;
fuScene = function (C) {
  var id = C.id;
  if (id == "fridge") return { W: 260, H: 300, bg: ktBgFridge, fg: ktFgFridge, secs: [{ r: [34, 22, 160, 60], lay: "free", door: "frzO" }, { r: [34, 108, 150, 46], lay: "free", door: "frO" }, { r: [34, 162, 150, 46], lay: "free", door: "frO" }, { r: [34, 218, 150, 56], lay: "free", door: "frO" }, { r: [206, 112, 44, 166], lay: "col", door: "frO" }] };
  if (id == "ktStove") return { W: 260, H: 250, bg: ktBgStove, secs: [{ r: [26, 18, 96, 70], lay: "burner", bi: 0 }, { r: [138, 18, 96, 70], lay: "burner", bi: 1 }, { r: [26, 98, 96, 70], lay: "burner", bi: 2 }, { r: [138, 98, 96, 70], lay: "burner", bi: 3 }, { r: [60, 204, 140, 40], lay: "free" }] };
  if (id == "ktSink") return { W: 260, H: 180, bg: ktBgSink, secs: [{ r: [152, 40, 100, 90], lay: "free" }, { r: [24, 78, 110, 64], lay: "free" }] };
  if (id == "ktUpper") return { W: 256, H: 200, bg: ktBgCabinet, secs: [{ r: [20, 18, 216, 72], lay: "free" }, { r: [20, 108, 216, 76], lay: "free" }] };
  if (id == "ktUnder" || id == "ktPantry") return { W: 240, H: id == "ktPantry" ? 220 : 150, bg: ktBgCabinet, secs: id == "ktPantry" ? [{ r: [20, 18, 200, 80], lay: "free" }, { r: [20, 118, 200, 86], lay: "free" }] : [{ r: [26, 30, 188, 96], lay: "free" }] };
  if (id == "ktDrawer") return { W: 256, H: 152, bg: fuBgDrawer, secs: [{ r: [28, 16, 200, 104], lay: "free" }] };
  if (id == "ktCounter") return { W: 256, H: 150, bg: ktBgMarble, secs: [{ r: [16, 50, 224, 86], lay: "free" }] };
  if (id == "ktPots") return { W: 256, H: 170, bg: ktBgPots, secs: [{ r: [12, 20, 232, 140], lay: "hook", n: 5 }] };
  if (id == "ktSpice") return { W: 300, H: 200, bg: ktBgSpice, secs: [{ r: [6, 10, 288, 180], lay: "jars" }] };
  if (id == "ktTable") return { W: 260, H: 180, bg: ktBgTable, secs: [{ r: [18, 20, 224, 140], lay: "free" }] };
  if (id == "ktTrash") return { W: 200, H: 150, bg: fuBgTrash, secs: [{ r: [44, 34, 112, 84], lay: "free" }] };
  return _fuSceneKT(C);
};
var _fuDrawSecKT = fuDrawSec;
fuDrawSec = function (g, C, sec, si, q) {
  if (q.door && !FUS[q.door]) return;
  if (q.lay == "jars") {
    sec.slots.filter(function (z) { return z; }).forEach(function (id, i) {
      var col = i % 9, row = Math.floor(i / 9), x = 6 + col * 32 + 16, sy = row ? 172 : 84, nm = PK[PKDEF[id].item].name;
      fuDrawIco(g, id, x, sy - 22); fuHit(x - 16, sy - 46, 32, 62, { id: id, ct: C.id, si: si });
      g.font = "bold 7px -apple-system,sans-serif"; g.textAlign = "center"; g.fillStyle = "#f4ead4"; g.fillText(nm.length > 9 ? nm.split(" ")[0] : nm, x, sy + 9); g.fillStyle = "#f8d890"; g.fillText(hmFmtG(hmAmt(id)), x, sy + 17);
    });
    return;
  }
  if (q.lay == "col") { var L = sec.slots.filter(function (z) { return z; }); L.forEach(function (id, i) { var y = q.r[1] + 18 + i * 28; fuDrawIco(g, id, q.r[0] + q.r[2] / 2, y); fuHit(q.r[0], y - 14, q.r[2], 28, { id: id, ct: C.id, si: si }); }); return; }
  if (q.lay == "burner") {
    var id = sec.slots[0]; if (!id) return; var r = q.r, cx = r[0] + r[2] / 2, cy = r[1] + r[3] / 2, st = FUST[id] || {}, k = fuIK(id);
    if (k == "pan") { fEl(g, cx, cy + 2, 40, 30, "rgba(0,0,0,0.3)"); fEl(g, cx, cy, 40, 30, "#222226"); fEl(g, cx, cy, 36, 27, "#3a3a42"); fR(g, cx + (q.bi % 2 ? 36 : -62), cy - 4, 26, 8, "#8a5a36"); fR(g, cx + (q.bi % 2 ? 36 : -62), cy - 4, 26, 2, "#a8784a");
      var cv = mk(40, 32), cg = cv.getContext("2d"); hmPanPx(cg, 20, 16, 17, 13, st, mul(hs(id))); g.drawImage(cv, cx - 40, cy - 32, 80, 64);
      if (st.eggs) fuLabel(g, (st.beat ? "مخفوق" : "عيون") + " · " + ktCookTxt(st.cook || 0), cx, r[1] + r[3] + 8, "#f4f2ea"); else if (st.oil) fuLabel(g, "زيت " + Math.round(st.oil) + " مل", cx, r[1] + r[3] + 8, "#f4f2ea"); }
    else { fR(g, cx - 32, cy - 26, 64, 46, fuCol(id)); fEl(g, cx, cy - 26, 32, 8, shade(fuCol(id), 0.25)); fEl(g, cx, cy - 26, 26, 5, "#4a2a14"); fR(g, cx - 28, cy - 22, 4, 40, shade(fuCol(id), 0.4)); }
    fuHit(cx - 40, cy - 30, 80, 60, { id: id, ct: C.id, si: si }); return;
  }
  _fuDrawSecKT(g, C, sec, si, q);
};
var _fuSceneTapKT = fuSceneTap;
fuSceneTap = function (C, x, y) {
  if (C.id == "fridge") { var S = fuScene(C), onAct = FU_HITS.some(function (h) { return (h.act || h.id) && x >= h.x && y >= h.y && x <= h.x + h.w && y <= h.y + h.h; });
    if (!onAct) for (var i = 0; i < S.secs.length; i++) { var r = S.secs[i].r; if (x >= r[0] && y >= r[1] && x <= r[0] + r[2] && y <= r[1] + r[3] && !FUS[S.secs[i].door]) { log("الباب مسكّر. انقر الباب يفتح."); return; } } }
  _fuSceneTapKT(C, x, y);
};
function ktCookTxt(c) { return c < 0.35 ? "ني" : (c < 0.8 ? "نص استوا" : (c < 1.3 ? "مستوي" : (c < 1.6 ? "محمّر زيادة" : "محروق!"))); }
function ktBgFridge(g, S, C, rng) {
  FU_HITS.length = 0; var lit = fuPower();
  fR(g, 0, 0, S.W, S.H, "#d8d4cc"); for (var y = 0; y < S.H; y += 16) fR(g, 0, y, S.W, 1, "#ccc8c0");
  fR(g, 20, 6, 220, 290, "#e8eaea"); fR(g, 20, 6, 220, 2, "#ffffff");
  function inside(y0, h, cold) { fR(g, 26, y0, 208, h, lit ? (cold ? "#e4f0f6" : "#f4f6f4") : "#b8bcbc"); fR(g, 26, y0, 208, 2, "#ffffff"); fR(g, 26, y0 + h - 2, 208, 2, "#c8ccd0"); if (lit) { var gr = g.createRadialGradient(130, y0 + 6, 4, 130, y0 + 6, 120); gr.addColorStop(0, "rgba(255,255,240,0.6)"); gr.addColorStop(1, "rgba(255,255,240,0)"); g.fillStyle = gr; g.fillRect(26, y0, 208, h); } }
  // الفريزر
  if (FUS.frzO) { inside(14, 76, 1); for (var f = 0; f < 18; f++) fP(g, 30 + rng() * 200, 16 + rng() * 70, "#ffffff"); fuLabel(g, "الفريزر  -18°", 210, 86, "#7a9aaa"); fR(g, 238, 10, 18, 84, "#dfe2e2"); fuHit(236, 10, 22, 84, { act: "frzO" }); }
  else { fR(g, 24, 10, 212, 84, "#f0f2f2"); fR(g, 24, 10, 212, 2, "#ffffff"); fR(g, 24, 92, 212, 2, "#b8bcc0"); fR(g, 40, 24, 4, 56, "#b0b8c0"); fR(g, 40, 24, 1, 56, "#e8eef2"); fuLabel(g, "الفريزر", 140, 56, "#a8acb0"); fuHit(24, 10, 212, 84, { act: "frzO" }); }
  fR(g, 20, 96, 220, 4, "#a8acb0");
  // الثلاجة
  if (FUS.frO) {
    inside(102, 186, 0);
    [156, 212].forEach(function (yy) { fR(g, 28, yy, 164, 3, "rgba(210,232,244,0.9)"); fR(g, 28, yy, 164, 1, "#ffffff"); });
    fR(g, 30, 214, 160, 66, "rgba(214,234,240,0.6)"); fR(g, 30, 214, 160, 2, "#f4f8fa"); fuLabel(g, "درج الخضار", 110, 278, "#8aa0aa");
    fR(g, 198, 104, 56, 184, "#e4e6e6"); fR(g, 198, 104, 2, 184, "#ffffff"); for (var s = 0; s < 6; s++) fR(g, 200, 140 + s * 28, 52, 3, "#c8d4dc"); fuLabel(g, "رف الباب", 226, 116, "#8aa0aa");
    fuLabel(g, "+4°", 40, 116, "#8aa0aa"); fuHit(250, 104, 10, 184, { act: "frO" });
  } else { fR(g, 24, 102, 212, 190, "#f0f2f2"); fR(g, 24, 102, 212, 2, "#ffffff"); fR(g, 40, 116, 4, 60, "#b0b8c0"); fR(g, 40, 116, 1, 60, "#e8eef2");
    fR(g, 150, 130, 40, 50, "#fbfaf4"); fEl(g, 162, 150, 6, 6, "#e84a5a"); fEl(g, 176, 156, 5, 5, "#f0c030"); fR(g, 156, 166, 28, 6, "#4aa84a"); fEl(g, 170, 130, 3, 3, "#3a8ad8"); fuLabel(g, "رسمة نادين", 170, 192, "#a8acb0");
    fuHit(24, 102, 212, 190, { act: "frO" }); }
}
function ktFgFridge(g, S, C) { fuLabel(g, "الفريزر 60 لتر · الثلاجة 220 لتر", 130, 298, "#6a6a6a"); }
function ktBgStove(g, S, C, rng) {
  FU_HITS.length = 0;
  fR(g, 0, 0, S.W, S.H, "#d8d4cc"); fR(g, 8, 6, S.W - 16, 176, "#2a2c30"); fR(g, 8, 6, S.W - 16, 2, "#5a5e64");
  [[74, 53], [186, 53], [74, 133], [186, 133]].forEach(function (q, i) {
    fEl(g, q[0], q[1], 34, 26, "#18191c"); fEl(g, q[0], q[1], 18, 14, "#4a4c50"); fEl(g, q[0], q[1], 8, 6, "#2a2a2e");
    for (var a = 0; a < 4; a++) { var aa = a * 1.57 + 0.78; fR(g, q[0] + Math.cos(aa) * 26 - 2, q[1] + Math.sin(aa) * 20 - 2, 4, 4, "#5a5c60"); }
    var lv = FUS["b" + (i + 1)] || 0;
    if (lv) for (var f = 0; f < 22; f++) { var a2 = f / 22 * 6.28, fl = 2 + lv * 1.5 + Math.sin(performance.now() / 90 + f) * 0.8; fEl(g, q[0] + Math.cos(a2) * 15, q[1] + Math.sin(a2) * 11.5, fl * 0.6, fl * 0.5, f % 2 ? "#4a7aff" : "#a8c8ff"); }
  });
  fR(g, 8, 182, S.W - 16, 64, "#d8dcdf"); fR(g, 8, 182, S.W - 16, 2, "#f4f6f8");
  for (var k = 0; k < 4; k++) { var kx = 40 + k * 60, lv2 = FUS["b" + (k + 1)] || 0, ky = 192; fEl(g, kx, ky, 9, 9, "#2a2c30"); fEl(g, kx, ky, 7, 7, "#3a3c40"); fLine(g, kx, ky, kx + Math.sin(lv2 * 0.9) * 7, ky - Math.cos(lv2 * 0.9) * 7, "#f4f4f4");
    fuHit(kx - 14, ky - 12, 28, 24, { act: "b" + (k + 1) }); }
  fR(g, 50, 200, 160, 44, "#2a2c30"); fR(g, 56, 204, 148, 36, FUS.oven ? "#8a4a2a" : "#3a3e44"); fuLabel(g, "الفرن" + (FUS.oven ? " شغال" : ""), 130, 244, "#d8dcdf");
  fuHit(212, 200, 40, 40, { act: "oven" }); fuLabel(g, "زر الفرن", 232, 222, "#4a5058");
}
function ktBgSink(g, S, C, rng) {
  FU_HITS.length = 0;
  for (var y = 0; y < 60; y++) fR(g, 0, y, S.W, 1, y % 14 == 0 ? "#d8d4cc" : "#f6f4f0"); for (var x = 0; x < S.W; x += 14) fR(g, x, 0, 1, 60, "#dcd8d0");
  fR(g, 0, 60, S.W, 120, KT_MARB); fR(g, 0, 60, S.W, 2, "#ffffff"); for (var i = 0; i < 20; i++) fLine(g, rng() * S.W, 62 + rng() * 116, rng() * S.W, 62 + rng() * 116, "rgba(170,165,155,0.25)");
  fR(g, 20, 74, 118, 72, "#b8c0c8"); fR(g, 24, 78, 110, 64, "#98a0a8"); fR(g, 24, 78, 110, 3, "#6a7278"); fEl(g, 79, 134, 5, 3, "#3a4048"); for (var s = 0; s < 12; s++) fLine(g, 26 + s * 9, 80, 26 + s * 9 + 4, 140, "rgba(255,255,255,0.08)");
  fR(g, 74, 20, 10, 58, "#c8d0d8"); fR(g, 74, 20, 3, 58, "#f4f8fa"); fR(g, 74, 20, 36, 8, "#c8d0d8"); fR(g, 74, 20, 36, 2, "#f4f8fa"); fR(g, 104, 26, 6, 8, "#b8c0c8");
  fR(g, 60, 52, 10, 10, FUS.ktTap ? "#4a9ae8" : "#c8d0d8"); fuHit(56, 16, 60, 50, { act: "ktTap" });
  if (FUS.ktTap) { fR(g, 105, 34, 4, 100, "rgba(170,215,245,0.85)"); fR(g, 106, 34 + (performance.now() / 15 % 90), 2, 5, "#ffffff"); fEl(g, 107, 132, 14, 4, "rgba(170,215,245,0.5)"); }
  fuLabel(g, FUS.ktTap ? "الحنفية مفتوحة" : "الحنفية", 86, 12, "#6a7278");
  fR(g, 150, 70, 104, 72, "#c8ccd0"); for (var r2 = 152; r2 < 252; r2 += 6) fR(g, r2, 40, 2, 100, "#e0e4e8"); fR(g, 150, 136, 104, 6, "#a8acb0"); fuLabel(g, "رف التنشيف", 202, 160, "#6a7278");
  fuLabel(g, fuLit("ktU") ? "أنوار تحت الخزائن: شغالة" : "أنوار تحت الخزائن: طافية", 70, 172, "#6a5a40"); fuHit(10, 160, 120, 18, { act: "ktU" });
}
function ktBgCabinet(g, S, C, rng) {
  fWood(g, 0, 0, S.W, S.H, KT_WOOD, rng); fR(g, 10, 8, S.W - 20, S.H - 16, shade(KT_WOOD, -0.25));
  var secs = fuScene(C).secs; secs.forEach(function (q) { fR(g, 10, q.r[1] + q.r[3] + 2, S.W - 20, 5, shade(KT_WOOD, 0.15)); fR(g, 10, q.r[1] + q.r[3] + 2, S.W - 20, 1, shade(KT_WOOD, 0.35)); });
}
function ktBgMarble(g, S, C, rng) {
  for (var y = 0; y < 40; y++) fR(g, 0, y, S.W, 1, y % 14 == 0 ? "#d8d4cc" : "#f6f4f0");
  fR(g, 0, 40, S.W, 110, KT_MARB); fR(g, 0, 40, S.W, 2, "#ffffff"); for (var i = 0; i < 24; i++) fLine(g, rng() * S.W, 42 + rng() * 106, rng() * S.W, 42 + rng() * 106, "rgba(170,165,155,0.25)");
}
function ktBgPots(g, S, C, rng) { for (var y = 0; y < S.H; y++) fR(g, 0, y, S.W, 1, y % 14 == 0 ? "#d8d4cc" : "#f6f4f0"); fR(g, 8, 14, S.W - 16, 5, "#a88a5a"); fR(g, 8, 14, S.W - 16, 1, "#d8b880"); }
function ktBgSpice(g, S, C, rng) {
  fR(g, 0, 0, S.W, S.H, "#efe6d4"); for (var y = 0; y < S.H; y += 16) fR(g, 0, y, S.W, 1, "#e4dac6");
  [84, 172].forEach(function (yy) { fWood(g, 2, yy, S.W - 4, 20, "#7a5232", rng); fR(g, 2, yy, S.W - 4, 2, "#a8784a"); fR(g, 2, yy + 19, S.W - 4, 1, "#4a3020"); });
}
function ktFgSpice(g, S, C) {
  FU_HITS.forEach(function (h) { if (!h.id || fuIK(h.id) != "spice") return; var n = PK[PKDEF[h.id].item].name, a = hmAmt(h.id); g.font = "bold 7px -apple-system,sans-serif"; g.textAlign = "center"; g.lineWidth = 2; g.strokeStyle = "#efe6d4"; g.strokeText(n, h.x + 16, h.y + 36); g.fillStyle = "#4a3a28"; g.fillText(n, h.x + 16, h.y + 36); g.fillStyle = "#8a6a4a"; g.fillText(hmFmtG(a), h.x + 16, h.y + 44); });
}
function ktBgTable(g, S, C, rng) { for (var y = 0; y < S.H; y += 2) for (var x = 0; x < S.W; x += 2) fR(g, x, y, 2, 2, ((Math.floor(x / 20) + Math.floor(y / 20)) % 2) ? "#f4f0e6" : "#d85a4a"); g.fillStyle = "rgba(255,255,255,0.12)"; g.fillRect(10, 8, 120, 6); }
var _fuSceneActKT = fuSceneAct;
fuSceneAct = function (C, a) {
  var hit = true;
  if (/^b[1-4]$/.test(a)) {
    var lv = ((FUS[a] || 0) + 1) % 4; FUS[a] = lv; fuSnd(lv == 1 ? "gas" : "key"); fuClearCache("ktStove");
    var nm = ["", "خفيفة", "متوسطة", "عالية"][lv], pan = FUC.ktStove.s[+a.charAt(1) - 1].slots[0];
    log(lv ? "ستيفن ولّع العين " + a.charAt(1) + " على نار " + nm + "." + (pan ? "" : " (ما عليها شي!)") : "ستيفن طفّى العين " + a.charAt(1) + ".");
  } else if (a == "oven") { FUS.oven = 1 - FUS.oven; fuSnd(FUS.oven ? "gas" : "key"); fuClearCache("ktStove"); log(FUS.oven ? "ستيفن ولّع الفرن." : "ستيفن طفّى الفرن."); }
  else if (a == "frzO" || a == "frO") { FUS[a] = 1 - FUS[a]; fuSnd("fridge"); }
  else if (a == "ktTap") { FUS.ktTap = 1 - FUS.ktTap; fuSnd(FUS.ktTap ? "tap" : "key"); }
  else if (a == "ktU") { FUS.ktU = 1 - FUS.ktU; fuSnd("click"); fuClearCache("ktSinkC"); fuClearCache("ktCounterB"); log(fuPower() ? (FUS.ktU ? "الأنوار الصفرا تحت الخزائن اشتغلت." : "ستيفن طفّى الأنوار تحت الخزائن.") : "الكهرباء مقطوعة."); }
  else hit = false;
  if (hit) { buildMenu("fu"); return; }
  _fuSceneActKT(C, a);
};

// ======================================================================
// ---------- الطبخ: زيت + مقلاة + بيض + صحن (عيون أو مخفوق بالوعاء)، والتوابل بالغرام ----------
// ======================================================================
function ktPan() { for (var i = 0; i < 4; i++) { var id = FUC.ktStove.s[i].slots[0]; if (id && fuIK(id) == "pan") return { id: id, i: i, st: fuSt(id) }; } return null; }
// اختيار كم غرام: نافذة صغيرة مثل اختيار الكمية
function ktGrams(jar, target, cb) {
  var old = document.getElementById("fuqty"); if (old) old.remove();
  var have = hmAmt(jar) || 0, n = 0.5, box = document.createElement("div"); box.id = "fuqty"; box.className = "fuqty"; var im = fuIco(jar);
  box.innerHTML = (im ? '<img src="' + im.toDataURL() + '">' : "") + '<div class="fuqt"><b>' + PK[PKDEF[jar].item].name + " على " + target + '</b><span>كم غرام؟ (باقي ' + hmFmtG(have) + ')</span></div>' +
    '<button data-q="--">−1</button><button data-q="-">−0.1</button><b class="fuqn">0.5 غ</b><button data-q="+">+0.1</button><button data-q="++">+1</button><button data-q="ok" class="ok">رش</button><button data-q="x" class="x">✕</button>';
  document.body.appendChild(box); var nb = box.querySelector(".fuqn");
  box.onclick = function (ev) {
    var q = ev.target.getAttribute && ev.target.getAttribute("data-q"); if (!q) return;
    if (q == "x") { box.remove(); return; }
    if (q == "ok") { box.remove(); if (n > have) { log("ما باقي إلا " + hmFmtG(have) + "."); return; } hmUse(jar, n); cb(n); return; }
    n = Math.round((n + { "--": -1, "-": -0.1, "+": 0.1, "++": 1 }[q]) * 10) / 10; n = Math.max(0.1, Math.min(Math.min(20, have), n)); nb.textContent = n + " غ"; fuSnd("key");
  };
}
function ktAddSp(st, key, g) { st.sp = st.sp || {}; st.sp[key] = Math.round(((st.sp[key] || 0) + g) * 10) / 10; FUICO2 = {}; }
function ktHandsWarn() { if (FUS.hDirty) log("(يدين ستيفن مو نظيفة… الأحسن يغسلها قبل الطبخ)"); }
// أفعال الطبخ والأكل والجلي
var _plActionsKT = plActions;
plActions = function () {
  var a = _plActionsKT(); if (player.pose == "toilet" || player.pose == "shower") return a;
  function A(l, f, d, ic) { a.unshift([l, f, !!d, ic || "food"]); }
  var egg = ktHandK("egg"), bowl = ktHandK("bowl"), plate = ktHandK("plate"), oil = ktHandK("oilb"), jar = ktHandK("spice"), sp = ktHandK("spatula");
  var mix = ktHand(function (id, k) { return k == "whisk" || k == "fork" || k == "spoon"; });
  var nearSt = hmNear("ktStove", 8), pan = nearSt ? ktPan() : null;
  // الوعاء: كسر البيض والخفق
  if (egg && bowl) A("اكسر البيضة بالوعاء", function () { var b = fuSt(bowl.id); if (b.dirty) { log("الوعاء وسخ. اغسله أول."); return; } ktHandsWarn(); b.eggs = (b.eggs || 0) + 1; b.beat = (b.beat || 0) * (b.eggs - 1) / b.eggs; ktEggToShell(egg.h); fuSnd("crack"); FUICO2 = {}; log("ستيفن كسر بيضة بالوعاء (" + b.eggs + " بالوعاء)."); });
  if (bowl && mix && fuSt(bowl.id).eggs && fuSt(bowl.id).beat < 0.95) A("اخفق البيض ب" + fuItName(mix.id).split(" · ")[0], function () { var b = fuSt(bowl.id), k = fuIK(mix.id), p = k == "whisk" ? 0.5 : (k == "fork" ? 0.3 : 0.22); b.beat = Math.min(1, (b.beat || 0) + p); fuSt(mix.id).dirty = 1; plAdvance(1); fuSnd("whisk"); FUICO2 = {}; log(b.beat >= 0.95 ? "البيض صار مخفوق ناعم ولونه أصفر موحد." : "ستيفن يخفق… لسا فيه صفار وبياض مو مختلطين."); });
  // المقلاة على الموقد
  if (pan) {
    var P = pan.st, lv = FUS["b" + (pan.i + 1)] || 0;
    if (oil) A("صب زيت بالمقلاة (10 مل)", function () { if (!hmUse(oil.id, 10)) { log("القارورة فاضية."); return; } P.oil = (P.oil || 0) + 10; P.oilK = PKDEF[oil.id].item; P.dirty = 1; fuSnd("pour"); FUICO2 = {}; fuClearCache("ktStove"); log("ستيفن صب 10 مل " + PK[PKDEF[oil.id].item].name + " بالمقلاة (فيها " + P.oil + " مل)."); });
    if (egg) A("اكسر البيضة بالمقلاة", function () { if (P.eggs && P.beat) { log("بالمقلاة بيض مخفوق. خلّه يستوي أول."); return; } if (P.eggs >= 4) { log("المقلاة ما تاخذ أكثر من 4 بيضات."); return; } ktHandsWarn(); P.eggs = (P.eggs || 0) + 1; P.beat = 0; P.cook = P.cook || 0; P.ckLog = 0; P.dirty = 1; ktEggToShell(egg.h); fuSnd(lv && P.oil ? "sizzle" : "crack"); FUICO2 = {}; fuClearCache("ktStove"); log("ستيفن كسر بيضة بالمقلاة" + (P.oil ? "" : " بدون زيت… بتلصق!") + (lv ? "" : " (النار طافية)") + "."); });
    if (bowl && fuSt(bowl.id).eggs) A("صب البيض من الوعاء بالمقلاة", function () { var b = fuSt(bowl.id); if (P.eggs) { log("المقلاة فيها بيض."); return; } P.eggs = b.eggs; P.beat = b.beat >= 0.6 ? 1 : 0; P.cook = 0; P.ckLog = 0; P.dirty = 1; P.sp = b.sp || {}; b.eggs = 0; b.beat = 0; b.sp = {}; b.dirty = 1; fuSnd(lv && P.oil ? "sizzle" : "pour"); FUICO2 = {}; fuClearCache("ktStove"); log("ستيفن صب البيض " + (P.beat ? "المخفوق" : "") + " بالمقلاة."); });
    if (sp && P.eggs) A(P.beat ? "حرّك البيض بالمقلّب" : "قلّب البيض بالمقلّب", function () { P.stir = absMin(); fuSt(sp.id).dirty = 1; fuSnd("sizzle"); log(P.beat ? "ستيفن حرّك البيض المخفوق عشان ما يلصق." : "ستيفن رفع أطراف البيض بالمقلّب."); });
    if (plate && P.eggs) A("اغرف البيض بالصحن", function () {
      var pl = fuSt(plate.id); if (pl.dirty) { log("الصحن وسخ. اغسله أول."); return; } if (pl.food) { log("الصحن فيه أكل."); return; }
      pl.food = { eggs: P.eggs, type: P.beat ? "scram" : "fried", cook: P.cook || 0, oil: Math.min(P.oil || 0, 6 + P.eggs * 2), oilK: P.oilK, sp: P.sp || {}, stick: P.stick ? 1 : 0, t: absMin() };
      P.oil = Math.max(0, (P.oil || 0) - pl.food.oil); P.eggs = 0; P.beat = 0; P.cook = 0; P.sp = {}; P.stick = 0; FUICO2 = {}; fuClearCache("ktStove"); fuSnd("plate");
      log("ستيفن غرف البيض " + (pl.food.type == "fried" ? "العيون" : "المخفوق") + " بالصحن (" + ktCookTxt(pl.food.cook) + ")." + (sp ? "" : " (بدون مقلّب… انكسر شوي)")); });
    if (lv) A("طفّي النار", function () { FUS["b" + (pan.i + 1)] = 0; fuSnd("key"); fuClearCache("ktStove"); log("ستيفن طفّى العين."); }, false, "food");
  }
  // التوابل: على المقلاة، الصحن اللي باليد، أو الوعاء
  if (jar) {
    var tg = pan && pan.st.eggs ? { st: pan.st, n: "البيض بالمقلاة" } : (plate && fuSt(plate.id).food ? { st: fuSt(plate.id).food, n: "الصحن" } : (bowl && fuSt(bowl.id).eggs ? { st: fuSt(bowl.id), n: "البيض بالوعاء" } : null));
    if (tg) A("رش " + PK[PKDEF[jar.id].item].name + " على " + tg.n, function () { ktGrams(jar.id, tg.n, function (gr) { ktAddSp(tg.st, PKDEF[jar.id].item, gr); fuSnd("spray"); fuClearCache("ktStove"); log("ستيفن رش " + hmFmtG(gr) + " " + PK[PKDEF[jar.id].item].name + " على " + tg.n + "."); plActKey = null; }); });
  }
  // الأكل
  if (plate && fuSt(plate.id).food) A("كل البيض", function () { ktEat(plate.id); }, false, "food");
  // حوض المطبخ: الجلي والماء
  if (hmNear("ktSinkC", 8)) {
    var dirty = ktHand(function (id) { var s = FUST[id]; return s && s.dirty; });
    if (dirty) A("اغسل " + fuItName(dirty.id).split(" · ")[0], function () {
      var s = fuSt(dirty.id); if (s.food || s.eggs) { log("فيه أكل… كله أو ارمه بالسلة أول."); return; }
      var ds = ktFindIn("kt_dsoap"), spg = ktFindIn("kt_sponge"); if (ds && !hmUse(ds, 3)) ds = null;
      s.dirty = 0; s.oil = 0; s.sp = {}; s.wetD = 1; plAdvance(fuIK(dirty.id) == "pan" ? 3 : 1); fuSnd("tap"); FUICO2 = {}; FUS.hDirty = 0;
      var R = FUC.ktSink.s[0], put = R.slots.filter(function (z) { return z; }).length < 10 && !fuStk(dirty.id).length;
      if (put) { PS.hands[dirty.h] = null; R.slots.push(dirty.id); fuAfter("ktSink"); }
      log("ستيفن غسل " + fuItName(dirty.id).split(" · ")[0] + (ds ? " بسائل الجلي" + (spg ? " والإسفنجة." : ".") : " بالماء بس… لسا فيه دهون.") + (put ? " وحطه على رف التنشيف يقطّر." : " رف التنشيف مليان، خلاه بيده.")); if (!ds) s.dirty = 0.5;
    }, false, "wash");
    if (ktHand(function (id) { return id.indexOf("cup_water") == 0; })) A("عبّي كوب الماء", function () { FUS.cup = 1; fuSnd("pour"); fuClearCache("dresser"); log("ستيفن عبّى الكوب ماء من حنفية المطبخ."); }, FUS.cup, "thirst");
    var gl = ktHandK("glass"); if (gl) A("عبّي الكاسة ماء", function () { fuSt(gl.id).fill = 200; FUICO2 = {}; fuSnd("pour"); log("ستيفن عبّى الكاسة."); }, false, "thirst");
    A("اغسل يديك بسائل الجلي", function () { var ds = ktFindIn("kt_dsoap"); if (ds) hmUse(ds, 1.5); FUS.hDirty = 0; plAdvance(1); fuSnd("tap"); log("ستيفن غسل يديه بحوض المطبخ" + (ds ? " (ريحة ليمون)." : ".")); }, false, "wash");
    A("اشرب من الحنفية", function () { PS.thirst = pClamp(PS.thirst + 22); PS.bladder = pClamp(PS.bladder - 4); plAdvance(1); fuSnd("tap"); log("ستيفن شرب من حنفية المطبخ."); }, PS.thirst > 95, "thirst");
  }
  var glF = ktHand(function (id, k) { return k == "glass" && (FUST[id] || {}).fill > 0; }); if (glF) A("اشرب من الكاسة", function () { var s = fuSt(glF.id); s.fill = Math.max(0, s.fill - 100); PS.thirst = pClamp(PS.thirst + 18); fuSnd("pour"); FUICO2 = {}; log("ستيفن شرب نص الكاسة."); }, PS.thirst > 97, "thirst");
  return a;
};
function ktFindIn(key) { var r = null; ["R", "L"].forEach(function (h) { var it = PS.hands[h]; if (!r && it && PKDEF[it.id].item == key) r = it.id; }); ["ktUnder", "ktSink", "ktCounter"].forEach(function (ct) { if (r) return; FUC[ct].s.forEach(function (s) { s.slots.forEach(function (id) { if (!r && id && PKDEF[id].item == key) r = id; }); }); }); return r; }
function ktEggToShell(h) { var sh = ktShell(); var it = PS.hands[h], rest = fuStk(it.id); if (rest.length) { var nx = rest[0]; fuSt(nx).stk = rest.slice(1); fuSt(it.id).stk = []; PS.hands[h] = { key: PKDEF[nx].item, id: nx }; var h2 = plFreeHand(); if (h2 && sh) PS.hands[h2] = { key: "kt_shell", id: sh }; else if (sh) FUC.ktTrash.s[0].slots.push(sh); } else PS.hands[h] = sh ? { key: "kt_shell", id: sh } : null; FUGONE[it.id] = 1; plHudT = 0; }
// الأكل: الشبع يعتمد على عدد البيض والزيت، والملح أو أي بهار يرفع الشبع 10% ويزيد الطعم
var KT_ODD = { kt_sp_cinn: 1, kt_sp_nutmeg: 1, kt_sp_card: 1, kt_sp_mint: 1 };
function ktEat(pid) {
  var pl = fuSt(pid), f = pl.food; if (!f) return;
  var pts = f.eggs * 12 + Math.min(f.oil || 0, 20) / 10 * 2, sp = f.sp || {}, keys = Object.keys(sp), salt = sp.kt_sp_salt || 0, other = 0, why = [], like = 5;
  keys.forEach(function (k) { if (k != "kt_sp_salt") other += sp[k]; });
  if (keys.length) pts *= 1.1;
  var se = salt / f.eggs, oe = other / f.eggs;
  if (salt == 0) { like -= 1.5; why.push("ماسخ بدون ملح"); } else if (se <= 0.8) { like += 1.5; why.push("الملح مضبوط"); } else if (se <= 1.3) { like += 0.3; why.push("مالح شوي"); } else { like -= 2.5; why.push("مالح مرة"); }
  if (other > 0) { if (oe <= 1) { like += 1 + Math.min(3, keys.length - (salt ? 1 : 0)) * 0.3; why.push("البهارات عطته نكهة"); } else if (oe <= 2) { like += 0.2; why.push("البهارات قوية"); } else { like -= 2; why.push("البهارات غطّت على الطعم"); } }
  keys.forEach(function (k) { if (KT_ODD[k]) { like -= 0.6; why.push(PK[k].name + " غريب على البيض"); } });
  if (f.cook < 0.6) { like -= 2; pts *= 0.8; why.push("البيض ني"); } else if (f.cook <= 1.3) { like += 1.5; why.push("الاستوا ممتاز"); } else if (f.cook > 1.6) { like -= 3; pts *= 0.6; why.push("محروق ومر"); }
  if (f.stick) { like -= 0.8; why.push("لاصق من قلة الزيت"); }
  if (f.oilK == "kt_olive") { like += 0.5; why.push("بزيت الزيتون"); }
  if (absMin() - (f.t || absMin()) > 90) { like -= 1; why.push("برد"); }
  like = Math.max(0, Math.min(10, Math.round(like * 10) / 10)); FUS.like = like;
  var fork = ktHand(function (id, k) { return k == "fork" || k == "spoon"; });
  PS.hunger = pClamp(PS.hunger + pts); pl.food = null; pl.dirty = 1; if (fork) fuSt(fork.id).dirty = 1; FUICO2 = {}; plAdvance(player.seat ? 8 : 6); fuSnd("plate");
  log("ستيفن أكل " + f.eggs + (f.eggs > 1 ? " بيضات " : " بيضة ") + (f.type == "fried" ? "عيون" : "مخفوقة") + (fork ? "" : " بيده") + (player.seat ? " وهو جالس." : " وهو واقف.") + " الشبع +" + Math.round(pts) + (keys.length ? " (+10% من التوابل)" : "") + ". الطعم: " + like + "/10 — " + why.join("، ") + ".");
}
// ---- الوقت: الطبخ على النار ----
var KT_SIZ = 0;
var _fuTickKT = fuTick;
fuTick = function (dt) {
  var t0 = absMin(); _fuTickKT(dt); if (fuTickT != 0.5) return;
  if (FUS.ktT == null || FUS.ktT > t0) FUS.ktT = t0; var m = t0 - FUS.ktT; FUS.ktT = t0; if (m <= 0) return; m = Math.min(m, 240);
  var any = false, inK = hmRoomK(player) == "kitchen";
  for (var i = 0; i < 4; i++) {
    var lv = FUS["b" + (i + 1)] || 0, id = FUC.ktStove.s[i].slots[0]; if (!lv || !id || fuIK(id) != "pan") continue;
    var st = fuSt(id);
    if (st.eggs) {
      any = true; var rate = [0, 0.1, 0.22, 0.42][lv] * (st.oil > 3 ? 1 : 1.3) * (st.beat && absMin() - (st.stir || -1e9) > 3 ? 1.15 : 1);
      if (!(st.oil > 3)) st.stick = 1; var c0 = st.cook || 0; st.cook = c0 + m * rate;
      if (c0 < 1 && st.cook >= 1 && inK) log("البيض بالمقلاة استوى. اغرفه بالصحن قبل يتحمّر زيادة.");
      if (c0 < 1.6 && st.cook >= 1.6) log("ريحة حرق! البيض بالمقلاة احترق والدخان طالع.");
      FUICO2 = {}; fuClearCache("ktStove");
    } else if (st.oil > 0) { st.hot = (st.hot || 0) + m * lv; if (st.hot > 25 && !st.smk) { st.smk = 1; log("الزيت بالمقلاة صار يدخّن… سخن مرة."); } }
  }
  KT_SIZ -= 0.5; if (any && inK && KT_SIZ <= 0) { KT_SIZ = 1.5; fuSnd("sizzle"); }
};
// اللمس: كراسي المطبخ
var _fuTouchKT = fuTouch;
fuTouch = function (o) {
  if (o.kind == "kchair") { if (player.seat && player.seat.fu === o) { plStandQuiet(); log("ستيفن قام من الكرسي."); return; } plSit(fuChairSeat(o)); return; }
  if (o.kind == "fridge") { FUS.frzO = 0; FUS.frO = 0; fuSnd("fridge"); }
  if (o.kind == "pantry") fuSnd("ward");
  _fuTouchKT(o);
};
// الأنوار: نور المطبخ + الأنوار الصفرا تحت الخزائن
var _INDOOR_KT = INDOOR_LIGHTS;
INDOOR_LIGHTS = function () {
  var out = _INDOOR_KT(), b = BID.s4; if (!b || !inView(b) || shownFloor(b, mode()) != 0) return out;
  var cl = [b.x + 80, b.y - 4, 70, 94];
  if (fuLit("ktL")) out.push({ x: b.x + 113, y: b.y + 44, r: 52, lv: 0.95, col: "255,226,170", clip: cl });
  if (fuLit("ktU")) { out.push({ x: b.x + 97, y: b.y + 14, r: 14, lv: 0.5, col: "255,210,120", clip: cl }); out.push({ x: b.x + 120, y: b.y + 14, r: 14, lv: 0.5, col: "255,210,120", clip: cl }); }
  return out;
};
// ======================================================================
// ---------- غرفة المعيشة (5م × 4م عند المدخل): جدران بيج بإطار خشب سفلي، سجادة شرقية حمراء داكنة فاخرة،
//   أرائك مزخرفة واسعة بوسائد مطرزة، طاولة قهوة خشب منخفضة عليها إبريق شاي نحاسي وفناجين مطرزة صغيرة،
//   ثريا نحاسية كلاسيكية، رفوف خشب على الجدار فيها تذكارات وصور العيلة القديمة (أمير وستيفن ونادين صغار).
//   + تلفاز على كونسول خشب بقناتين وريموت.
// ======================================================================
hmK("teapot fcup remote frame souv comb thread fabric scissors pins tape quran rwater rose");
FUS.tv = 0; FUS.tvCh = 1; FUS.tvVol = 4; FUS.lvL = 0;
var LV = {};
LV.table = [].concat(fuIt("lv_teapot", "teapot", "إبريق شاي نحاسي", "#c87a3a", 1, { c2: "#e8a860", info: "إبريق شاي نحاسي لامع. كريم يحب شاي النعناع فيه." }),
  fuIt("lv_cup", "fcup", "فنجان صغير مطرز", "#f4f0e4", 4, { c2: "#c8443a", info: "فنجان صغير بنقوش حمرا وذهبية." }),
  fuIt("lv_remote", "remote", "ريموت التلفاز", "#2a2a30", 1, { c2: "#c8443a", info: "ريموت التلفاز. بدونه ما تقدر تغير القناة." }));
LV.shelf = [].concat(fuIt("lv_ph_kids", "frame", "صورة قديمة: أمير وستيفن ونادين صغار", "#8a5a36", 1, { c2: "#a8c8e8", info: "صورة باهتة: أمير شايل نادين الرضيعة، وستيفن جنبهم بسن ناقص يضحك." }),
  fuIt("lv_ph_sea", "frame", "صورة العيلة على البحر", "#8a5a36", 1, { c2: "#5aa8e8", info: "صيف قديم على البحر. كريم شعره لسا أسود." }),
  fuIt("lv_souv1", "souv", "جمل خشبي صغير (تذكار)", "#b8885a", 1, { c2: "#6a4428" }), fuIt("lv_souv2", "souv", "صحن نحاس منقوش (تذكار)", "#c87a3a", 1, { c2: "#8a4a20" }),
  fuIt("lv_rose", "rose", "قنينة ماء ورد", "#f4d8e0", 1, { c2: "#c8708a", info: "ماء ورد ليلى. ريحته بكل البيت." }));
LV.cush = [].concat(fuIt("lv_cushR", "cushion", "وسادة مطرزة حمراء", "#a8282a", 3, { c2: "#e8c060" }), fuIt("lv_cushG", "cushion", "وسادة مطرزة ذهبية", "#c8a040", 2, { c2: "#a8282a" }));
LV.shoes = [].concat(fuIt("lv_kshoe", "shoe", "حذاء كريم الجلد", "#4a3020", 1, { c2: "#2a1a10", info: "حذاء كريم. مقاسه 43." }), fuIt("lv_lsand", "sandal", "صندل ليلى", "#8a5a6a", 1, { c2: "#5a3a4a" }), fuIt("lv_nshoe", "shoe", "حذاء مدرسة نادين", "#2a2a30", 1, { c2: "#f4f2ea" }));
Object.assign(FUVOL, { teapot: 2, fcup: 0.4, remote: 0.3, frame: 1, souv: 0.8, rose: 0.6, cushion: 2, comb: 0.3, thread: 0.2, fabric: 1, scissors: 0.4, pins: 0.3, tape: 0.3, quran: 1.2, thobe: 2.5, abaya: 2.5, dress: 2.5, hijab: 0.8 });
Object.assign(FUTILT, { teapot: [-6, 0.9, 3], fcup: [-6, 0.95, 2], remote: [-24, 0.9, 1], frame: [-4, 1, 1], souv: [-6, 0.9, 2], rose: [-4, 1, 0], cushion: [-8, 0.85, 3], comb: [-24, 0.9, 1], thread: [-6, 0.95, 2],
  fabric: [-8, 0.8, 2], scissors: [-24, 0.9, 1], pins: [-6, 0.9, 2], tape: [-6, 0.9, 1], quran: [-8, 0.9, 2], thobe: [-6, 0.8, 1], abaya: [-6, 0.8, 1], dress: [-6, 0.8, 1], hijab: [-6, 0.8, 1] });
HM_AMT.lv_rose = [250, 140, "مل"];
fuCt("lvTable", "طاولة القهوة", [["على الطاولة", null, LV.table, 8]]); FUC.lvTable.cap = 10;
fuCt("lvShelf", "رفوف الذكريات", [["الرف", null, LV.shelf, 8]]); FUC.lvShelf.cap = 8;
fuCt("lvSofaW", "الأريكة الغربية", [["الوسائد", null, LV.cush.slice(0, 3), 5]]); FUC.lvSofaW.cap = 12;
fuCt("lvSofaS", "الأريكة الجنوبية", [["الوسائد", null, LV.cush.slice(3), 5]]); FUC.lvSofaS.cap = 12;
fuCt("lvShoes", "رف الأحذية جنب الباب", [["الأحذية", null, LV.shoes, 8]]); FUC.lvShoes.cap = 12;
fuAdd({ id: "lvRug", kind: "lrug", n: "السجادة الشرقية الحمراء", f: 0, x: 24, y: 156, w: 62, d: 36, H: 0, flat: 1, hit: false });
fuAdd({ id: "lvTV", kind: "tv", n: "التلفاز على الكونسول", f: 0, x: 24, y: 140.6, w: 22, d: 6, H: 14, pad: [0, 0, 0] });
fuAdd({ id: "lvShelfO", kind: "lshelf", n: "رفوف الذكريات الخشبية", f: 0, x: 52, y: 126.6, w: 16, d: 7, H: 0, wall: "N", sy: 140.2, ct: "lvShelf", near: [48, 140, 24, 10] });
fuAdd({ id: "lvSofaW", kind: "sofa", n: "الأريكة المزخرفة (غرب)", f: 0, x: 10.6, y: 150, w: 10, d: 36, H: 9, face: "E", ct: "lvSofaW" });
fuAdd({ id: "lvSofaS", kind: "sofa", n: "الأريكة المزخرفة (جنوب)", f: 0, x: 26, y: 192, w: 40, d: 10, H: 9, face: "N", ct: "lvSofaS" });
fuAdd({ id: "lvTable", kind: "ctable", n: "طاولة القهوة الخشبية", f: 0, x: 38, y: 166, w: 24, d: 12, H: 4, ct: "lvTable" });
fuAdd({ id: "lvChand", kind: "chand", n: "الثريا النحاسية", f: 0, x: 44, y: 166, w: 12, d: 12, H: 0, wall: "C", lk: "lvL" });
fuAdd({ id: "lvSwitch", kind: "switch", n: "مفتاح الثريا", f: 0, x: 132, y: 128.5, w: 1.6, d: 0, H: 0, wall: "N", sy: 140.1, lk: "lvL", rn: "غرفة المعيشة", near: [128, 140, 12, 10] });
fuAdd({ id: "lvShoesO", kind: "shoerack", n: "رف الأحذية", f: 0, x: 142, y: 176, w: 7.4, d: 16, H: 5, ct: "lvShoes" });
fuAdd({ id: "lvCoat", kind: "coatst", n: "علّاقة المعاطف الواقفة", f: 0, x: 143.5, y: 194, w: 5, d: 5, H: 17, hit: true });

// ---------- الممر العلوي ----------
fuAdd({ id: "c1Run", kind: "runner", n: "سجادة الممر", f: 1, x: 90, y: 112, w: 34, d: 10, H: 0, flat: 1, hit: false });
fuAdd({ id: "c1Photo", kind: "wphoto", n: "صورة عرس كريم وليلى (الممر)", f: 1, x: 104, y: 88.6, w: 9, d: 7, H: 0, wall: "N", sy: 100.1, near: [98, 100, 20, 10], deco: 0 });
fuAdd({ id: "c1Ceil", kind: "ceil", n: "لمبة الممر العلوي", f: 1, x: 104, y: 118, w: 5, d: 5, H: 0, wall: "C", lk: "c1L" });
fuAdd({ id: "c1Switch", kind: "switch", n: "مفتاح الممر العلوي", f: 1, x: 118, y: 88.5, w: 1.6, d: 0, H: 0, wall: "N", sy: 100.1, lk: "c1L", rn: "الممر", near: [112, 100, 14, 10] });

// ======================================================================
// ---------- غرفة الوالدين (كريم وليلى): جدران كريمي، خشب بني وسجادة حمراء شرقية، سرير مزدوج منحوت بشراشف بيج وأغطية ثقيلة،
//   كمودينو كريم (مصباح قراءة قديم + مصحف على حامل خشب)، كمودينو ليلى (منبّه تقليدي + كاسة ماء)،
//   خزانة خشب كبيرة بثلاث أبواب ومراية فوقها (ملابس كريم التقليدية، فساتين ليلى وعباياتها وأوشحتها، أمشاط خشب)،
//   ركن خياطة ليلى (سلة أقمشة بخيوط ذهبية وملونة)، صورة العرس بإطار خشب بسيط. النافذة الغربية على شارع الخبز بستارتين (معتمة + شفافة) وأصيص نعناع برا.
// ======================================================================
FUS.prBlk = 1; FUS.prShr = 0; FUS.prL = 0; FUS.prLampK = 0;
var PR = {};
PR.nsK = [].concat(fuIt("pr_quran", "quran", "مصحف على حامل خشب", "#2a5a3a", 1, { c2: "#d8b860", info: "مصحف كريم على حامل خشب منقوش. يحب يسمع العيال يقرون منه." }), fuIt("pr_kglass", "specs", "نظارة قراءة كريم", "#3a3030", 1, { c2: "#c8c8c8", info: "نظارة قراءة بإطار أسود ثقيل. كريم يلبسها بس للمصحف والحسابات." }));
PR.nsL = [].concat(fuIt("pr_wglass", "glass", "كاسة ماء (ليلى)", "#e0f0f8", 1, { c2: "#b8d8e8", info: "ليلى تحط كاسة ماء جنبها كل ليلة، تشرب منها لما تصحى للفجر." }));
PR.wardK = [].concat(fuIt("pk_thobe_w", "thobe", "ثوب كريم الأبيض", "#f4f2ea", 1, { c2: "#e0ddd4", info: "ثوب كريم التقليدي (مقاس 172 سم / 90 كغ)." }), fuIt("pk_thobe_g", "thobe", "ثوب كريم الرمادي", "#8a8c90", 1, { c2: "#6a6c70" }),
  fuIt("pk_shirt", "shirt", "قميص كريم المخطط", "#d8e0ec", 1, { c2: "#5a6a8a" }), fuIt("pk_vest", "vest", "فانيلة كريم", "#f4f2ea", 2));
PR.wardL = [].concat(fuIt("pl_dress_g", "dress", "فستان ليلى الأخضر", "#3a7a5a", 1, { c2: "#d8b860", info: "فستان ليلى، مطرز بخيط ذهبي من شغلها." }), fuIt("pl_dress_b", "dress", "فستان ليلى الكحلي", "#2a3458", 1, { c2: "#d8b860" }),
  fuIt("pl_abaya", "abaya", "عباية ليلى السوداء", "#1e1e22", 2, { c2: "#3a3a40" }), fuIt("pl_hijab1", "hijab", "حجاب ليلى البيج الخفيف", "#e8d8bc", 1), fuIt("pl_hijab2", "hijab", "حجاب ليلى الوردي", "#e8b8c4", 1), fuIt("pl_scarf", "scarf", "وشاح ليلى المطرز", "#a8282a", 1, { c2: "#d8b860" }));
PR.wardTop = [].concat(fuIt("pr_comb1", "comb", "مشط خشب", "#b8885a", 2, { c2: "#8a5a36" }), fuIt("pr_rwater", "rose", "رشاش ماء ورد", "#f4d8e0", 1, { c2: "#c8708a" }));
PR.sew = [].concat(fuIt("pr_th_gold", "thread", "بكرة خيط ذهبي", "#d8b040", 4, { c2: "#f0d870", info: "خيط ذهبي، شغل ليلى المعروف." }), fuIt("pr_th_red", "thread", "بكرة خيط أحمر", "#c8443a", 1, { c2: "#f4f2ea" }), fuIt("pr_th_blk", "thread", "بكرة خيط أسود", "#1e1e22", 1, { c2: "#f4f2ea" }), fuIt("pr_th_wht", "thread", "بكرة خيط أبيض", "#f4f2ea", 1, { c2: "#c8a878" }), fuIt("pr_th_blu", "thread", "بكرة خيط أزرق جينز", "#3a5a8a", 1, { c2: "#f4f2ea" }), fuIt("pr_th_grn", "thread", "بكرة خيط أخضر", "#3a6a3a", 1, { c2: "#f4f2ea" }), fuIt("pr_th_gry", "thread", "بكرة خيط رمادي", "#8a8c90", 1, { c2: "#f4f2ea" }), fuIt("pr_th_bge", "thread", "بكرة خيط بيج", "#d8c8a8", 1, { c2: "#8a6a3a" }),
  fuIt("pr_fabric", "fabric", "قطعة قماش", "#3a6aa8", 3, { c2: "#d8b860" }), fuIt("pr_sciss", "scissors", "مقص خياطة", "#c8ccd4", 1, { c2: "#2a2a30" }), fuIt("pr_pins", "pins", "مخدة دبابيس", "#c8443a", 1, { c2: "#d8d8d8" }), fuIt("pr_tape", "tape", "متر قياس", "#f0d040", 1, { c2: "#2a2a30" }));
PR.pil = [].concat(fuIt("pr_pil", "pillow", "مخدة بيج", "#e8dcc0", 2, { c2: "#d8c8a8" }));
PR.duv = [].concat(fuIt("pr_duv", "duvet", "لحاف ثقيل مطرز", "#8a3a2a", 1, { c2: "#d8b860" }));
fuCt("prBed", "سرير كريم وليلى", [["الوسائد", "pillow", PR.pil, 2], ["الغطاء", "blanket", PR.duv, 1], ["عند القدمين", "blanket", [], 1], ["تحت السرير", null, [], 6]]);
fuCt("prNsK", "كمودينو كريم", [["فوق الكمودينو", null, PR.nsK, 4]]); FUC.prNsK.cap = 5;
fuCt("prNsL", "كمودينو ليلى", [["فوق الكمودينو", null, PR.nsL, 4]]); FUC.prNsL.cap = 5;
fuCt("prWard", "خزانة الوالدين (3 أبواب)", [["كريم · معلّق", null, PR.wardK, 10], ["ليلى · معلّق", null, PR.wardL.slice(0, 4), 10], ["ليلى · أوشحة وحجابات", null, PR.wardL.slice(4), 8], ["الرف العلوي", null, PR.wardTop, 6]]); FUC.prWard.cap = 40;
fuCt("prSew", "ركن خياطة ليلى", [["سلة الأقمشة والخيوط", null, PR.sew, 16]]); FUC.prSew.cap = 12;
FUWEAR.thobe = 1; FUTOPK.thobe = 1; FURANK.thobe = 3; FUWARM.thobe = 2.5; FUWEAR.dress = 1; FUWEAR.abaya = 1; FUWEAR.hijab = 1;
fuAdd({ id: "prBed", kind: "bed", n: "سرير كريم وليلى (منحوت)", f: 1, x: 31, y: 150.6, w: 18, d: 21, H: 5, pad: [0, 0, 5], head: "N", wood: 1, wc: "#5a3420", sheet: "#e8dcc0", ct: "prBed", mh: 3, cap: 2, dbl: 1 });
fuAdd({ id: "prNsK", kind: "nstand", n: "كمودينو كريم", f: 1, x: 24.6, y: 150.6, w: 6.2, d: 5, H: 5, ct: "prNsK", lamp: 1 });
fuAdd({ id: "prNsL", kind: "nstand", n: "كمودينو ليلى", f: 1, x: 49.2, y: 150.6, w: 6.2, d: 5, H: 5, ct: "prNsL" });
fuAdd({ id: "prRug", kind: "lrug", n: "سجادة حمراء شرقية", f: 1, x: 25, y: 174.5, w: 30, d: 24, H: 0, flat: 1, hit: false, sm: 1 });
fuAdd({ id: "prWard", kind: "pward", n: "خزانة الوالدين (3 أبواب ومراية) على الجدار الجنوبي", f: 1, x: 93.4, y: 199.4, w: 27, d: 6.4, H: 16, ct: "prWard", sw: 1 });
fuAdd({ id: "prSew", kind: "sewing", n: "ركن خياطة ليلى (على الجدار الجنوبي)", f: 1, x: 121, y: 197.6, w: 16, d: 8, H: 6, ct: "prSew" });
fuAdd({ id: "prSewCh", kind: "schair", n: "كرسي الخياطة", f: 1, x: 126.4, y: 190.2, w: 5.4, d: 5, H: 8, face: "S", frame: "#5a3a22", col: "#a8282a" });
fuAdd({ id: "prPhoto", kind: "wedph", n: "صورة العرس (إطار خشب)", f: 1, x: 58, y: 137, w: 10, d: 9, H: 0, wall: "N", sy: 150.1, near: [54, 150, 18, 10] });
fuAdd({ id: "prCalli", kind: "calli", n: "لوحة خط عربي فوق السرير", f: 1, x: 33.5, y: 136.7, w: 13, d: 4, H: 0, wall: "N", sy: 150.05, near: [30, 150, 20, 10] });
fuAdd({ id: "prWin", kind: "prwin", n: "نافذة الوالدين (شارع الخبز)", f: 1, x: 0, y: 182, w: 10, d: 36, H: 0, wall: "W", near: [10, 180, 10, 40] });
fuAdd({ id: "prCeil", kind: "ceil", n: "لمبة غرفة الوالدين", f: 1, x: 60, y: 168, w: 5, d: 5, H: 0, wall: "C", lk: "prL" });
fuAdd({ id: "prSwitch", kind: "switch", n: "مفتاح نور غرفة الوالدين", f: 1, x: 92, y: 138.5, w: 1.6, d: 0, H: 0, wall: "N", sy: 150.1, lk: "prL", rn: "غرفة الوالدين", near: [84, 150, 14, 10] });
var _fuSpotYPR = fuSpotY;
fuSpotY = function (o, spot, n) { if (!o.dbl) return _fuSpotYPR(o, spot, n); var c = o.y + o.d / 2 - o.mh; return n > 1 ? c + (spot ? 4.2 : -4.2) : c; };
// ملابس الوالدين: ليلى ما تجي على ستيفن، ثوب كريم ينلبس بس واسع عليه
var _fuWearPR = fuWear;
fuWear = function (id) {
  var d = PKDEF[id], key = d ? String(d.item) : "";
  if (key.indexOf("pl_") == 0) return { ok: false, why: "هذي ملابس ليلى (أمه)… ستيفن ما يلبسها." };
  var r = _fuWearPR(id);
  if (r.ok && key.indexOf("pk_") == 0) log("ملابس أبوه واسعة عليه: كريم وزنه 90 كغ وستيفن أنحف وأطول شوي.");
  return r;
};
hmK("thobe abaya hijab cushion");
var _hmIcoLV = hmIco;
hmIco = function (g, k, c, c2, rng, st, key) {
  if (_hmIcoLV(g, k, c, c2, rng, st, key)) return true;
  var d = shade(c, -0.2), dd = shade(c, -0.38), l = shade(c, 0.16), ll = shade(c, 0.3);
  function R(x, y, w, h, cc) { fR(g, x, y, w, h, cc); } function P(x, y, cc) { fP(g, x, y, cc); } function E(x, y, rx, ry, cc) { fEl(g, x, y, rx, ry, cc); } function L(x0, y0, x1, y1, cc) { fLine(g, x0, y0, x1, y1, cc); }
  switch (k) {
    case "teapot": E(15, 18, 9, 8, c); E(13, 15, 4, 3, ll); R(12, 8, 6, 3, d); E(15, 8, 2, 1.4, c2); L(23, 16, 29, 11, c); L(24, 17, 29, 12, d); L(6, 14, 4, 20, c2); L(5, 14, 3, 20, c2); for (var i = 0; i < 4; i++) P(10 + i * 3, 21, c2); return true;
    case "fcup": E(16, 18, 6, 4, c); R(10, 12, 12, 6, c); E(16, 12, 6, 2, "#5a3018"); R(10, 15, 12, 1, c2); P(12, 16, "#d8b860"); P(18, 16, "#d8b860"); return true;
    case "remote": R(11, 4, 10, 25, c); R(11, 4, 10, 1, l); E(16, 8, 1.6, 1.6, c2); for (var y = 12; y < 26; y += 3) { P(13, y, "#8a8a90"); P(16, y, "#8a8a90"); P(19, y, "#8a8a90"); } return true;
    case "frame": R(6, 6, 20, 22, c); R(8, 8, 16, 18, c2); E(13, 17, 3, 5, "#e0ac84"); E(19, 18, 2.4, 4, "#d8a078"); E(13, 13, 2.4, 2, "#3a2a20"); R(8, 22, 16, 4, shade(c2, -0.2)); return true;
    case "souv": if (key == "lv_souv2") { E(16, 16, 11, 10, c); E(16, 16, 8, 7, d); for (var a = 0; a < 6.28; a += 0.5) P(16 + Math.cos(a) * 6, 16 + Math.sin(a) * 5, ll); return true; }
      E(15, 17, 7, 4, c); E(13, 14, 3, 3, c); R(20, 10, 3, 7, c); E(22, 9, 2.4, 1.6, c); R(10, 20, 2, 6, d); R(18, 20, 2, 6, d); return true;
    case "rose": R(11, 9, 10, 18, c); R(11, 9, 2, 18, "#ffffff"); R(13, 4, 6, 5, c2); R(12, 15, 8, 6, "#f4f2ea"); E(16, 18, 2, 2, c2); return true;
    case "cushion": R(6, 8, 20, 17, c); R(6, 8, 20, 2, l); R(6, 23, 20, 2, d); for (var cx = 8; cx < 25; cx += 4) { P(cx, 12, c2); P(cx + 2, 16, c2); P(cx, 20, c2); } E(6, 8, 1.4, 1.4, c2); E(26, 8, 1.4, 1.4, c2); E(6, 25, 1.4, 1.4, c2); E(26, 25, 1.4, 1.4, c2); return true;
    case "comb": R(4, 12, 24, 4, c); for (var t = 5; t < 27; t += 2) R(t, 16, 1, 5, d); R(4, 12, 24, 1, l); return true;
    case "thread": R(11, 8, 10, 3, "#b8885a"); R(11, 22, 10, 3, "#b8885a"); R(12, 11, 8, 11, c); for (var tl = 12; tl < 22; tl += 2) R(12, tl, 8, 1, c2); return true;
    case "fabric": R(5, 9, 22, 15, c); for (var fx = 6; fx < 27; fx += 4) for (var fy = 10; fy < 24; fy += 4) P(fx, fy, c2); R(5, 9, 22, 1, l); R(5, 23, 22, 1, d); return true;
    case "scissors": E(9, 12, 4, 3, c2); E(9, 20, 4, 3, c2); E(9, 12, 2, 1.4, "#f4f2ea"); E(9, 20, 2, 1.4, "#f4f2ea"); L(12, 13, 28, 18, c); L(12, 19, 28, 14, c); return true;
    case "pins": E(16, 18, 9, 7, c); E(14, 16, 4, 2.6, l); for (var p = 0; p < 8; p++) { var px = 10 + rng() * 12, py = 12 + rng() * 8; L(px, py, px, py - 4, c2); P(px, py - 4, "#3a8ad8"); } return true;
    case "tape": E(16, 16, 9, 9, c); E(16, 16, 4, 4, c2); R(18, 20, 10, 3, c); for (var m = 19; m < 28; m += 2) P(m, 20, c2); return true;
    case "quran": R(5, 18, 22, 6, "#8a5a36"); L(5, 18, 16, 10, "#8a5a36"); L(27, 18, 16, 10, "#8a5a36"); R(7, 9, 9, 11, c); R(16, 9, 9, 11, c); R(8, 10, 7, 9, "#f4efdc"); R(17, 10, 7, 9, "#f4efdc"); R(15, 9, 2, 11, c2); return true;
    case "thobe": case "abaya": R(10, 3, 12, 6, c); for (var yy = 9; yy < 29; yy++) { var w2 = 6 + (yy - 9) * 0.25; R(16 - w2, yy, w2 * 2, 1, c); } R(5, 5, 6, 10, c); R(21, 5, 6, 10, c); R(14, 3, 4, 3, shade(c, -0.25)); if (k == "thobe") for (var b = 7; b < 14; b += 2) P(16, b, d); return true;
    case "hijab": E(16, 14, 10, 10, c); E(16, 16, 5, 6, shade(c, -0.3)); R(8, 20, 16, 8, c); L(8, 22, 24, 26, d); return true;
  }
  return false;
};

// ======================================================================
// ---------- رسم الصالة والممر وغرفة الوالدين ----------
// ======================================================================
function lvPaintRug(o, g, rng) { // سجادة شرقية: إطار مزخرف، ميدالية بالوسط، شراشيب
  var W = o.w * FR, D = o.d * FR, base = "#7a1a1e", dk = "#4a0e12", gold = "#c8a050", nv = "#1e2a4a", cr = "#e8d8b8";
  fR(g, 0, 0, W, D, base); for (var i = 0; i < 300; i++) fP(g, rng() * W, rng() * D, shade(base, (rng() - 0.5) * 0.2));
  fR(g, 4, 4, W - 8, 3, nv); fR(g, 4, D - 7, W - 8, 3, nv); fR(g, 4, 4, 3, D - 8, nv); fR(g, W - 7, 4, 3, D - 8, nv);
  for (var x = 8; x < W - 8; x += 6) { fP(g, x, 5, gold); fP(g, x + 3, D - 6, gold); } for (var y = 8; y < D - 8; y += 6) { fP(g, 5, y, gold); fP(g, W - 6, y + 3, gold); }
  fR(g, 10, 10, W - 20, 1, gold); fR(g, 10, D - 11, W - 20, 1, gold); fR(g, 10, 10, 1, D - 20, gold); fR(g, W - 11, 10, 1, D - 20, gold);
  var cx = W / 2, cy = D / 2, rx = Math.min(W, D * 1.6) * 0.22, ry = rx * 0.62;
  for (var r = 1; r > 0.1; r -= 0.18) fEl(g, cx, cy, rx * r, ry * r, [nv, gold, dk, cr, base][Math.round(r * 5) % 5]);
  for (var a = 0; a < 6.28; a += 0.785) { fEl(g, cx + Math.cos(a) * rx * 1.2, cy + Math.sin(a) * ry * 1.2, 2.4, 1.6, gold); fEl(g, cx + Math.cos(a) * rx * 1.2, cy + Math.sin(a) * ry * 1.2, 1, 0.8, nv); }
  [[16, 16], [W - 16, 16], [16, D - 16], [W - 16, D - 16]].forEach(function (q) { fEl(g, q[0], q[1], 5, 3.4, nv); fEl(g, q[0], q[1], 2.4, 1.6, gold); });
  for (var fx = 0; fx < W; fx += 2) { fR(g, fx, -1, 1, 2, cr); fR(g, fx, D - 1, 1, 2, cr); }
}
function lvPaintTV(o, g, rng) {
  var W = o.w * FR, D = o.d * FR, HH = o.H * FR, ch = 30; // ارتفاع الكونسول
  fWood(g, 0, HH - ch + 4, W, D + ch - 4, "#5a3620", rng); fR(g, 0, HH - ch + 4, W, 1, "#8a5a36"); fR(g, 2, HH + D - ch + 10, W - 4, ch - 16, "#4a2a18");
  fR(g, W / 2 - 1, HH + D - ch + 10, 2, ch - 16, "#3a2010"); fR(g, W / 2 - 6, HH + D - 16, 3, 1, "#c8a050"); fR(g, W / 2 + 3, HH + D - 16, 3, 1, "#c8a050");
  fR(g, 0, HH + D - 3, W, 3, "#3a2010");
  // التلفاز (شاشة مسطحة على قاعدة)
  var tx = 6, tw = W - 12, ty = 2, th = HH - ch + 2; fR(g, W / 2 - 6, ty + th, 12, 3, "#2a2a30"); fR(g, W / 2 - 10, ty + th + 2, 20, 2, "#3a3a40");
  fR(g, tx, ty, tw, th, "#1a1a1e"); fR(g, tx, ty, tw, 1, "#3a3a42"); fR(g, tx + 2, ty + 2, tw - 4, th - 5, "#0c0e12"); fP(g, tx + tw - 4, ty + th - 2, fuPower() && FUS.tv ? "#4ae86a" : "#c83a3a");
  fLine(g, tx + 4, ty + 4, tx + 14, ty + th - 6, "rgba(255,255,255,0.06)");
}
// شاشة التلفاز: قناتين بأنيميشن بسيط جدًا (رسوم كرتون / أخبار)
function lvScreen(g, x, y, w, h, ch, t) {
  if (ch == 1) { // كرتون: شمس، تلال، كرة تنط وطير يطير
    g.fillStyle = "#8fd0f8"; g.fillRect(x, y, w, h); g.fillStyle = "#f8d840"; var sx = x + w * 0.78; g.beginPath(); g.arc(sx, y + h * 0.25, h * 0.12, 0, 6.3); g.fill();
    g.fillStyle = "#5ab84a"; g.beginPath(); g.ellipse(x + w * 0.3, y + h, w * 0.4, h * 0.35, 0, 0, 6.3); g.fill(); g.fillStyle = "#4aa83a"; g.beginPath(); g.ellipse(x + w * 0.8, y + h, w * 0.35, h * 0.28, 0, 0, 6.3); g.fill();
    var bx = x + ((t * 0.25) % 1) * w, by = y + h * 0.72 - Math.abs(Math.sin(t * 3)) * h * 0.4; g.fillStyle = "#e84a5a"; g.beginPath(); g.arc(bx, by, h * 0.08, 0, 6.3); g.fill(); g.fillStyle = "#fff"; g.fillRect(bx - h * 0.03, by - h * 0.05, h * 0.03, h * 0.03);
    var wx = x + w - ((t * 0.15) % 1) * w, wy = y + h * 0.3 + Math.sin(t * 2) * h * 0.06; g.strokeStyle = "#2a2a30"; g.lineWidth = Math.max(0.3, h * 0.025); g.beginPath(); g.moveTo(wx - h * 0.06, wy - h * 0.03 * Math.sin(t * 12)); g.lineTo(wx, wy); g.lineTo(wx + h * 0.06, wy - h * 0.03 * Math.sin(t * 12)); g.stroke();
  } else { // أخبار: مذيع، خلفية زرقا، شريط أحمر متحرك
    g.fillStyle = "#1e3a6a"; g.fillRect(x, y, w, h); g.fillStyle = "#2a4a8a"; for (var i = 0; i < 4; i++) g.fillRect(x + w * 0.55 + i * w * 0.1, y + h * 0.1, w * 0.05, h * 0.5);
    g.fillStyle = "#4a4a58"; g.fillRect(x + w * 0.18, y + h * 0.5, w * 0.24, h * 0.32); g.fillStyle = "#e0ac84"; g.beginPath(); g.arc(x + w * 0.3, y + h * 0.38, h * 0.11, 0, 6.3); g.fill();
    g.fillStyle = "#2a2018"; g.fillRect(x + w * 0.24, y + h * 0.25, w * 0.12, h * 0.07); var mo = Math.sin(t * 14) > 0 ? h * 0.025 : h * 0.008; g.fillStyle = "#8a3a3a"; g.fillRect(x + w * 0.285, y + h * 0.44, w * 0.03, mo);
    g.fillStyle = "#c8282a"; g.fillRect(x, y + h * 0.82, w, h * 0.18); g.fillStyle = "#fff"; var off = (t * 0.2) % 1; for (var k = 0; k < 8; k++) g.fillRect(x + ((k / 8 - off + 1) % 1) * w, y + h * 0.88, w * 0.07, h * 0.06);
    g.fillStyle = "#f0c030"; g.fillRect(x, y + h * 0.82, w * 0.12, h * 0.18);
  }
}
function lvPaintShelf(o, g, rng) {
  var W = o.w * FR, D = o.d * FR, sl = FUC.lvShelf.s[0].slots.filter(function (z) { return z; });
  [D / 2 - 1, D - 3].forEach(function (yy) { fWood(g, 0, yy, W, 3, "#7a5232", rng); fR(g, 0, yy, W, 1, "#a8784a"); });
  sl.forEach(function (id, i) { var row = i < 4 ? 0 : 1, x = 2 + (i % 4) * 15, y = row ? D - 13 : D / 2 - 11; var k = fuIK(id);
    if (k == "frame") { fR(g, x, y, 10, 10, fuCol(id)); fR(g, x + 1, y + 1, 8, 8, fuCol2(id)); fEl(g, x + 4, y + 6, 1.4, 2, "#e0ac84"); fEl(g, x + 7, y + 6, 1.2, 1.8, "#d8a078"); }
    else g.drawImage(fuIcon(PKDEF[id].item), x, y, 10, 10); });
}
function lvPaintSofa(o, g, rng) {
  var W = o.w * FR, D = o.d * FR, HH = o.H * FR, fab = "#8a2a24", fr = "#5a3420", gold = "#c8a050", sl = FUC[o.ct].s[0].slots.filter(function (z) { return z; });
  function pat(x, y, w, h, c) { fR(g, x, y, w, h, c); for (var yy = y + 2; yy < y + h; yy += 4) for (var xx = x + 2 + (yy % 8 ? 2 : 0); xx < x + w - 1; xx += 4) fP(g, xx, yy, shade(c, 0.2)); }
  if (o.face == "E") { // ظهرها على الجدار الغربي، تشوفها من فوق
    fWood(g, 0, 0, W, D + HH, fr, rng);
    pat(2, 2, 10, D + HH - 4, fab); fR(g, 12, 2, 1, D + HH - 4, shade(fab, -0.3)); // المسند
    pat(13, 6, W - 15, D + HH - 12, shade(fab, 0.06)); for (var s = 1; s < 3; s++) fR(g, 13, 6 + s * (D + HH - 12) / 3, W - 15, 1, shade(fab, -0.25));
    fR(g, 13, 0, W - 13, 6, fr); fR(g, 13, D + HH - 6, W - 13, 6, fr); fR(g, 13, 0, W - 13, 1, gold); fR(g, 13, D + HH - 6, W - 13, 1, gold);
    sl.forEach(function (id, i) { var y = 10 + i * ((D + HH - 24) / Math.max(1, sl.length - 1 || 1)); fR(g, 13, y, 9, 11, fuCol(id)); fR(g, 13, y, 9, 1, shade(fuCol(id), 0.25)); for (var p = 0; p < 4; p++) fP(g, 15 + (p % 2) * 4, y + 3 + (p >> 1) * 4, fuCol2(id)); });
  } else { // تواجه الشمال (ظهرها للجنوب): المقعد قدام والمسند ورا تحت
    fWood(g, 0, 0, W, D + HH, fr, rng);
    pat(6, 2, W - 12, D - 2, shade(fab, 0.06)); for (var s2 = 1; s2 < 3; s2++) fR(g, 6 + s2 * (W - 12) / 3, 2, 1, D - 2, shade(fab, -0.25));
    pat(0, D, W, HH, fab); fR(g, 0, D, W, 2, gold); fR(g, 0, D + HH - 3, W, 3, shade(fr, -0.3)); fR(g, 0, 0, 6, D + HH, fr); fR(g, W - 6, 0, 6, D + HH, fr); fR(g, 0, 0, 6, 1, gold); fR(g, W - 6, 0, 6, 1, gold);
    sl.forEach(function (id, i) { var x = 10 + i * ((W - 30) / Math.max(1, sl.length - 1 || 1)); fR(g, x, D - 4, 11, 9, fuCol(id)); fR(g, x, D - 4, 11, 1, shade(fuCol(id), 0.25)); for (var p = 0; p < 4; p++) fP(g, x + 2 + (p % 2) * 5, D - 2 + (p >> 1) * 3, fuCol2(id)); });
  }
}
function lvPaintCTable(o, g, rng) {
  var W = o.w * FR, D = o.d * FR, HH = o.H * FR, wd = "#6a3e22";
  fWood(g, 0, 0, W, D, shade(wd, 0.12), rng); fR(g, 0, 0, W, 1, shade(wd, 0.4)); fR(g, 2, 2, W - 4, D - 4, shade(wd, 0.05)); for (var x = 4; x < W - 4; x += 6) fP(g, x, 3, "#c8a050");
  fWood(g, 0, D, W, HH, wd, rng); fR(g, 0, D + HH - 2, W, 2, shade(wd, -0.4)); fR(g, 3, D + 2, W - 6, 1, "#c8a050");
  var sl = FUC.lvTable.s[0].slots.filter(function (z) { return z; });
  sl.slice(0, 7).forEach(function (id, i) { var k = fuIK(id), x = 4 + i * (W - 16) / 6; if (k == "teapot") g.drawImage(fuIcon(PKDEF[id].item), W / 2 - 9, 0, 16, 16); else g.drawImage(fuIcon(PKDEF[id].item), x, D / 2 - 4, 9, 9); });
}
function lvPaintChand(o, g) { // ثريا نحاسية من فوق: حلقة بأذرع وشموع لمبات
  var W = o.w * FR, c = W / 2, on = fuLit("lvL");
  fEl(g, c, c, c - 6, c - 6, "#a8682a"); fEl(g, c, c, c - 9, c - 9, "rgba(0,0,0,0)"); g.strokeStyle = "#c88a3a"; g.lineWidth = 2; g.beginPath(); g.arc(c, c, c - 8, 0, 6.3); g.stroke();
  for (var a = 0; a < 6.28; a += 1.047) { var x = c + Math.cos(a) * (c - 8), y = c + Math.sin(a) * (c - 8); fLine(g, c, c, x, y, "#a8682a"); fEl(g, x, y, 3, 3, "#c88a3a"); fEl(g, x, y, 2, 2, on ? "#fff4c0" : "#f4ecd8"); }
  fEl(g, c, c, 5, 5, "#c88a3a"); fEl(g, c, c, 3, 3, "#e8b060");
}
function lvPaintShoes(o, g, rng) {
  var W = o.w * FR, D = o.d * FR, HH = o.H * FR, sl = FUC.lvShoes.s[0].slots.filter(function (z) { return z; });
  fWood(g, 0, 0, W, D, "#8a5a36", rng); fR(g, 0, 0, W, 1, "#b8885a"); fWood(g, 0, D, W, HH, "#6a4428", rng); fR(g, 2, D + 3, W - 4, 1, "#4a2a18");
  sl.forEach(function (id, i) { var y = 3 + i * Math.min(10, (D - 8) / Math.max(1, sl.length)); fEl(g, W / 2 - 3, y + 3, 4, 2.4, fuCol(id)); fEl(g, W / 2 + 4, y + 4, 4, 2.4, fuCol(id)); fP(g, W / 2 - 5, y + 2, shade(fuCol(id), 0.3)); });
}
function lvPaintCoat(o, g, rng) {
  var W = o.w * FR, D = o.d * FR, HH = o.H * FR, cx = W / 2;
  fEl(g, cx, HH + D / 2, W / 2 - 1, D / 2 - 1, "#4a2a18"); fR(g, cx - 1, 4, 3, HH + D / 2 - 4, "#6a4428"); fR(g, cx - 1, 4, 1, HH + D / 2 - 4, "#8a5a36");
  for (var h = -1; h <= 1; h += 2) { fR(g, cx + h * 4, 4, 2, 2, "#6a4428"); }
  fR(g, cx - 8, 7, 7, 26, "#3a3a44"); fR(g, cx - 8, 7, 7, 1, "#5a5a64"); fR(g, cx + 2, 6, 6, 20, "#6a4a32"); fR(g, cx + 2, 6, 6, 1, "#8a6a4a"); // جاكيت كريم + معطف
}
function lvPaintRunner(o, g, rng) { var W = o.w * FR, D = o.d * FR; fR(g, 0, 0, W, D, "#7a2a24"); fR(g, 3, 3, W - 6, D - 6, "#8a3a2a"); for (var x = 6; x < W - 6; x += 8) fEl(g, x + 4, D / 2, 2.4, 2.4, "#c8a050"); fR(g, 3, 3, W - 6, 1, "#c8a050"); fR(g, 3, D - 4, W - 6, 1, "#c8a050"); }
function lvPaintPhoto(o, g) {
  var W = o.w * FR, D = o.d * FR; fR(g, 2, 2, W - 4, D - 4, "#8a5a36"); fR(g, 4, 4, W - 8, D - 8, "#d8ccb0");
  fEl(g, W / 2 - 5, D / 2 + 3, 5, 9, "#2a2a30"); fEl(g, W / 2 - 5, D / 2 - 7, 3, 3, "#e0ac84"); fEl(g, W / 2 + 6, D / 2 + 4, 7, 10, "#f8f8f4"); fEl(g, W / 2 + 6, D / 2 - 7, 3, 3, "#d8a078"); fEl(g, W / 2 + 6, D / 2 - 9, 4, 3, "#f4f2ea");
}
function prPaintNs(o, g, rng) {
  var W = o.w * FR, D = o.d * FR, HH = o.H * FR, P = o.pad[2] * FR, wd = "#6a3e22", sl = FUC[o.ct].s[0].slots.filter(function (z) { return z; });
  fWood(g, 0, P, W, D, shade(wd, 0.12), rng); fR(g, 0, P, W, 1, shade(wd, 0.4)); fWood(g, 0, P + D, W, HH, wd, rng); fR(g, 2, P + D + 3, W - 4, 1, shade(wd, -0.4)); fR(g, W / 2 - 1, P + D + 5, 2, 1, "#c8a050");
  if (o.lamp) { var on = fuLit("prLampK"); fEl(g, 7, P + 6, 4, 2, "#5a4a3a"); fR(g, 6, P - 6, 2, 12, "#8a7a5a"); fEl(g, 7, P - 8, 6, 4, on ? "#fff0c0" : "#e8d8b0"); fR(g, 1, P - 10, 12, 3, on ? "#ffe8a8" : "#d8c8a0"); }
  if (o.clock) { fEl(g, 7, P + 6, 5, 5, "#c8443a"); fEl(g, 7, P + 6, 4, 4, "#f8f4ea"); fLine(g, 7, P + 6, 7, P + 3, "#2a2a30"); fLine(g, 7, P + 6, 9, P + 6, "#2a2a30"); fEl(g, 4, P + 1, 1.6, 1.6, "#c8a050"); fEl(g, 10, P + 1, 1.6, 1.6, "#c8a050"); }
  sl.slice(0, 2).forEach(function (id, i) { g.drawImage(fuIcon(PKDEF[id].item), W - 14 + i * 2, P + 1 + i * 6, 10, 10); });
}
function prPaintWard(o, g, rng) {
  var W = o.w * FR, D = o.d * FR, HH = o.H * FR, wd = "#5a3420";
  fWood(g, 0, 0, W, D, shade(wd, 0.12), rng); fR(g, 0, 0, W, 1, shade(wd, 0.35));
  fWood(g, 0, D, W, HH, wd, rng); fR(g, 0, D, W, 3, shade(wd, 0.2)); fR(g, 0, D + HH - 3, W, 3, shade(wd, -0.5));
  for (var i = 0; i < 3; i++) { var x = 2 + i * (W - 4) / 3, w = (W - 4) / 3 - 2; fR(g, x, D + 5, w, HH - 10, shade(wd, 0.08)); fR(g, x, D + 5, w, 1, shade(wd, 0.3)); fR(g, x + 4, D + 10, w - 8, HH - 22, shade(wd, -0.08)); for (var c = 0; c < 4; c++) fP(g, x + 6 + c * (w - 12) / 3, D + 8, "#c8a050"); fR(g, x + (i == 1 ? 3 : w - 5), D + HH / 2, 2, 6, "#c8a050"); }
  // المراية فوقها
  fR(g, W / 2 - 18, 0, 36, 6, "#8a5a36"); fR(g, W / 2 - 16, -1, 32, 5, "#b8d4e0"); fLine(g, W / 2 - 12, 3, W / 2 - 6, 0, "#e8f4fa");
}
function prPaintSew(o, g, rng) {
  var W = o.w * FR, D = o.d * FR, HH = o.H * FR, wd = "#7a5232";
  fWood(g, 0, 0, W, D, shade(wd, 0.12), rng); fR(g, 0, 0, W, 1, shade(wd, 0.35)); fWood(g, 0, D, W, HH, wd, rng); fR(g, 2, D, 2, HH, shade(wd, -0.3)); fR(g, W - 4, D, 2, HH, shade(wd, -0.3));
  // ماكينة خياطة صغيرة + سلة الأقمشة
  fR(g, 6, 4, 22, 14, "#f4f2ea"); fR(g, 6, 4, 22, 3, "#2a2a30"); fR(g, 24, 4, 4, 14, "#2a2a30"); fR(g, 10, 14, 2, 6, "#c8ccd4"); fEl(g, 26, 10, 3, 3, "#c8a050");
  fEl(g, W - 14, 12, 11, 8, "#c8a070"); for (var x = W - 24; x < W - 4; x += 3) fR(g, x, 10, 1, 8, "#a8804a");
  FUC.prSew.s[0].slots.filter(function (z) { return z; }).slice(0, 6).forEach(function (id, i) { fEl(g, W - 20 + (i % 3) * 5, 8 + Math.floor(i / 3) * 4, 2.4, 2, fuCol(id)); });
}
function prPaintWin(o, g, rng) { // نافذة غربية: زجاج، ستارة شفافة بيضاء + ستارة معتمة خمرية، وأصيص نعناع برا على العتبة
  var W = o.w * FR, D = o.d * FR, GW = W - 9;
  fR(g, GW, 0, 9, D, "#f6f4ee"); fR(g, GW, 0, 9, 1, "#ffffff"); fR(g, W - 1, 0, 1, D, "#c8c4b8");
  fR(g, 0, 0, GW, D, "#bfe0f2"); for (var s = 6; s < D; s += 11) fR(g, 2, s, GW - 4, 1, "#d8eef8"); fR(g, 0, D / 2 - 1, GW, 2, "#f2f0ea");
  fEl(g, 3, D / 2 + 20, 3, 3, "#b8643a"); for (var m = 0; m < 6; m++) fEl(g, 2 + rng() * 3, D / 2 + 14 + rng() * 5, 1.4, 1, "#4aa84a"); // نعناع برا
  if (!FUS.prShr) for (var y = 0; y < D; y++) fR(g, 1, y, GW - 2, 1, y % 6 < 3 ? "rgba(248,250,251,0.85)" : "rgba(226,238,244,0.85)");
  else { fR(g, 1, 0, GW - 2, 10, "rgba(248,250,251,0.9)"); fR(g, 1, D - 10, GW - 2, 10, "rgba(248,250,251,0.9)"); }
  if (FUS.prBlk) for (var y2 = 0; y2 < D; y2++) fR(g, 0, y2, GW, 1, y2 % 5 < 2 ? "#6a1e22" : "#7a2a2c");
  else { fR(g, 0, 0, GW, 7, "#7a2a2c"); fR(g, 0, D - 7, GW, 7, "#7a2a2c"); fR(g, 0, 6, GW, 1, "#c8a050"); fR(g, 0, D - 7, GW, 1, "#c8a050"); }
}
var _fuDrawRaw0LV = fuDrawRaw0;
fuDrawRaw0 = function (o) {
  var bx = fuBX(o), by = fuBY(o), x = bx + o.x - o.pad[0], y = by + o.y - o.H - o.pad[2], wU = o.w + o.pad[0] + o.pad[1], hU = o.d + o.H + o.pad[2], c = null, sh = true;
  switch (o.kind) {
    case "lrug": c = fuSprite(o, "r", function (g, r) { lvPaintRug(o, g, r); }, o.w, o.d); y = by + o.y; sh = false; break;
    case "runner": c = fuSprite(o, "r", function (g, r) { lvPaintRunner(o, g, r); }, o.w, o.d); y = by + o.y; sh = false; break;
    case "tv": c = fuSprite(o, "t" + fuPower() + FUS.tv, function (g, r) { lvPaintTV(o, g, r); }, wU, hU); fuBlit(c, x, y);
      if (FUS.tv && fuPower()) { var sx = x + 6 / FR + 2 / FR, sy = y + 4 / FR, sw = o.w - 16 / FR, shh = (o.H * FR - 30 + 2 - 5) / FR; ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, sw, shh); ctx.clip(); lvScreen(ctx, sx, sy, sw, shh, FUS.tvCh, performance.now() / 1000); ctx.restore(); ctx.fillStyle = "rgba(160,200,255,0.06)"; ctx.fillRect(bx + o.x - 4, by + o.y + o.d, o.w + 8, 14); }
      return;
    case "lshelf": c = fuSprite(o, hmSl("lvShelf"), function (g, r) { lvPaintShelf(o, g, r); }, o.w, o.d); y = by + o.y; sh = false; break;
    case "sofa": c = fuSprite(o, hmSl(o.ct), function (g, r) { lvPaintSofa(o, g, r); }, o.w, o.d + o.H); break;
    case "ctable": c = fuSprite(o, hmSl("lvTable"), function (g, r) { lvPaintCTable(o, g, r); }, wU, hU); break;
    case "chand": c = fuSprite(o, "c" + fuLit("lvL"), function (g) { lvPaintChand(o, g); }, o.w, o.d); ctx.globalAlpha = 0.7; fuBlit(c, bx + o.x, by + o.y); ctx.globalAlpha = 1; return;
    case "shoerack": c = fuSprite(o, hmSl("lvShoes"), function (g, r) { lvPaintShoes(o, g, r); }, wU, hU); break;
    case "coatst": c = fuSprite(o, "c", function (g, r) { lvPaintCoat(o, g, r); }, wU, hU); break;
    case "wphoto": c = fuSprite(o, "p", function (g) { lvPaintPhoto(o, g); }, o.w, o.d); y = by + o.y; sh = false; break;
    case "nstand": c = fuSprite(o, hmSl(o.ct) + fuLit("prLampK"), function (g, r) { prPaintNs(o, g, r); }, wU, hU + 3); y -= 3; break;
    case "pward": c = fuSprite(o, "w", function (g, r) { prPaintWard(o, g, r); }, wU, hU); break;
    case "sewing": c = fuSprite(o, hmSl("prSew"), function (g, r) { prPaintSew(o, g, r); }, wU, hU); break;
    case "prwin": c = fuSprite(o, FUS.prBlk + ":" + FUS.prShr, function (g, r) { prPaintWin(o, g, r); }, o.w, o.d); y = by + o.y - WALLH * AR; sh = false; break;
  }
  if (!c) { _fuDrawRaw0LV(o); return; }
  if (sh && !o.flat && !o.wall) { ctx.fillStyle = "rgba(0,0,0,0.16)"; ctx.fillRect(bx + o.x - 1.2, by + o.y + 0.6, o.w, o.d); }
  fuBlit(c, x, y);
  if (showReds && o.hit) { ctx.strokeStyle = "rgba(255,40,40,0.9)"; ctx.lineWidth = 0.4; ctx.strokeRect(bx + o.x, by + o.y, o.w, o.d); }
};
// السجاد والممر تحت كل شي، والصورة والنافذة مثل باقي أغراض الجدار
var _FU_DLLV = FU_DL;
FU_DL = function (dl) { var n0 = dl.length; _FU_DLLV(dl); for (var i = n0; i < dl.length; i++) { var u = dl[i].u; if (u && (u.kind == "lrug" || u.kind == "runner")) dl[i].y = -6e8 + 1; } };
var _fuTapAtLV = fuTapAt;
fuTapAt = function (x, y) {
  var r = _fuTapAtLV(x, y); if (r) return r;
  // النافذة الغربية بغرفة الوالدين (مرفوعة على الجدار)
  var o = FUID.prWin; if (fuShown(o)) { var b = BID[o.b], y0 = b.y + o.y - WALLH * AR; if (x >= b.x + o.x - 2 && x <= b.x + o.x + o.w + 2 && y >= y0 - 2 && y <= y0 + o.d + 2) return o; }
  return null;
};

// ======================================================================
// ---------- الجلوس على الأرائك، التلفاز والريموت ----------
// ======================================================================
function lvSeat(o) {
  var b = BID[o.b]; o.sts = o.sts || [];
  var n = o.face == "E" ? 3 : 4, best = null, bd = 1e9;
  for (var i = 0; i < n; i++) {
    var st = o.sts[i] || (o.sts[i] = { face: o.face == "E" ? "E" : "N", pr: { by: 0, n: o.n }, who: null, fu: o });
    if (o.face == "E") { st.x = b.x + o.x + o.w - 3; st.y = b.y + o.y + 7 + i * (o.d - 10) / (n - 1); st.pr.by = st.y + 0.1; }
    else { st.x = b.x + o.x + 6 + i * (o.w - 12) / (n - 1); st.y = b.y + o.y + 3.5; st.pr.by = b.y + o.y + o.d + 0.1; }
    var d = Math.hypot(st.x - player.x, st.y - player.y); if (!st.who && d < bd) { bd = d; best = st; }
  }
  return best;
}
function lvTvTxt() { return FUS.tvCh == 1 ? "قناة الكرتون: كرة حمرا تنط بين التلال وطير صغير يطير." : "قناة الأخبار: مذيع بخلفية زرقا وشريط أخبار أحمر يمشي."; }
function lvTvPower(remote) {
  if (!fuPower()) { log("الكهرباء مقطوعة… التلفاز ما يشتغل."); return; }
  FUS.tv = 1 - FUS.tv; fuSnd("tv"); fuClearCache("lvTV"); log(FUS.tv ? "ستيفن شغّل التلفاز" + (remote ? " بالريموت" : " من الزر اللي عليه") + ". " + lvTvTxt() : "ستيفن طفّى التلفاز.");
}
var _fuTouchLV = fuTouch;
fuTouch = function (o) {
  if (o.kind == "sofa") {
    if (player.seat && player.seat.fu === o) { plStandQuiet(); log("ستيفن قام من الأريكة."); return; }
    var st = lvSeat(o); if (!st) { log("الأريكة مليانة."); return; } plSit(st); return;
  }
  if (o.kind == "tv") { lvTvPower(false); return; }
  if (o.kind == "wphoto") { log(o.wed || o.id == "c1Photo" ? "صورة عرس كريم وليلى: كريم ببدلة سودا وشعره كثيف، وليلى بفستان أبيض مطرز بخيط ذهبي خاطته بيدها." : o.n); return; }
  if (o.kind == "prwin") { prWinUI(); return; }
  if (o.kind == "nstand" && o.lamp && FU_UI == null && fuDist(o, player.x, player.y) < 9) { /* يفتح الحاوية، والمصباح من داخل */ }
  if (o.kind == "pward") fuSnd("ward");
  _fuTouchLV(o);
};
// النافذة: قائمة صغيرة للستارتين
function prWinUI() {
  var old = document.getElementById("fuqty"); if (old) old.remove();
  var box = document.createElement("div"); box.id = "fuqty"; box.className = "fuqty";
  box.innerHTML = '<div class="fuqt"><b>نافذة الوالدين</b><span>ستارة معتمة خمرية + ستارة بيضاء شفافة. برا أصيص نعناع.</span></div><button data-q="b">' + (FUS.prBlk ? "افتح المعتمة" : "سكّر المعتمة") + '</button><button data-q="s">' + (FUS.prShr ? "سكّر الشفافة" : "افتح الشفافة") + '</button><button data-q="x" class="x">✕</button>';
  document.body.appendChild(box);
  box.onclick = function (ev) { var q = ev.target.getAttribute && ev.target.getAttribute("data-q"); if (!q) return; box.remove(); if (q == "x") return;
    if (q == "b") FUS.prBlk = 1 - FUS.prBlk; else FUS.prShr = 1 - FUS.prShr; fuSnd("cloth"); fuClearCache("prWin");
    log(q == "b" ? (FUS.prBlk ? "ستيفن سكّر الستارة المعتمة. الغرفة صارت معتمة." : "ستيفن فتح الستارة المعتمة.") : (FUS.prShr ? "ستيفن جمع الستارة الشفافة على الجنب." : "ستيفن فرد الستارة الشفافة.")); };
}
// أزرار: الريموت، مصباح كريم
var _plActionsLV = plActions;
plActions = function () {
  var a = _plActionsLV(); var rem = ktHand(function (id) { return id.indexOf("lv_remote") == 0; }), inLv = player.floor == 0 && hmRoomK(player) == "living";
  if (rem && inLv) {
    if (FUS.tv && fuPower()) {
      a.unshift(["صوت −", function () { FUS.tvVol = Math.max(0, FUS.tvVol - 1); fuSnd("key"); log("الصوت: " + FUS.tvVol); }, FUS.tvVol <= 0, "tv"]);
      a.unshift(["صوت +", function () { FUS.tvVol = Math.min(10, FUS.tvVol + 1); fuSnd("key"); log("الصوت: " + FUS.tvVol); }, FUS.tvVol >= 10, "tv"]);
      a.unshift(["القناة " + (FUS.tvCh == 1 ? 2 : 1) + " (بالريموت)", function () { FUS.tvCh = FUS.tvCh == 1 ? 2 : 1; fuSnd("tv"); log("ستيفن غيّر القناة. " + lvTvTxt()); }, false, "tv"]);
    }
    a.unshift([FUS.tv ? "طفّ التلفاز (ريموت)" : "شغّل التلفاز (ريموت)", function () { lvTvPower(true); }, false, "tv"]);
  }
  if (hmNear("prNsK", 7) && player.floor == 1) a.unshift([FUS.prLampK ? "طفّ مصباح كريم" : "شغّل مصباح القراءة (كريم)", function () { FUS.prLampK = 1 - FUS.prLampK; fuSnd("click"); fuClearCache("prNsK"); log(fuPower() ? (FUS.prLampK ? "مصباح القراءة القديم نوّر بضوء أصفر." : "ستيفن طفّى المصباح.") : "الكهرباء مقطوعة."); }, false, "light"]);
  var q = ktHand(function (id) { return id.indexOf("pr_quran") == 0; }); if (q) a.unshift(["اقرأ من المصحف", function () { plAdvance(10); fuSnd("paper"); log("ستيفن قرأ صفحتين من المصحف بصوت هادي." + (fuNPC("كريم نجيم") && hmRoomK(fuNPC("كريم نجيم")) == hmRoomK(player) ? " كريم ابتسم وهو يسمع." : "")); }, false, "book"]);
  var rw = ktHand(function (id) { return fuIK(id) == "rose"; }); if (rw) a.unshift(["رش ماء ورد", function () { if (!hmUse(rw.id, 2)) { log("خلص ماء الورد."); return; } fuSnd("spray"); log("ريحة ورد ملت المكان… نفس ريحة غرفة ليلى."); }, false, "spray"]);
  return a;
};
// صوت التلفاز الخفيف بالصالة
var LV_SNDT = 0;
var _fuTickLV = fuTick;
fuTick = function (dt) {
  _fuTickLV(dt); if (fuTickT != 0.5) return;
  LV_SNDT -= 0.5;
  if (FUS.tv && fuPower() && FUS.tvVol > 0 && player.floor == 0 && hmRoomK(player) == "living" && LV_SNDT <= 0 && SND.ctx && SND.on) {
    LV_SNDT = 2.2; var t = SND.ctx.currentTime + 0.02, v = FUS.tvVol / 10;
    try { if (FUS.tvCh == 1) [523, 659, 784, 659].forEach(function (f, i) { sTone(t + i * 0.25, 0.2, f, f, 0.02 * v, "triangle", 0.02); }); else for (var i = 0; i < 6; i++) sNoise(t + i * 0.3, 0.22, "bandpass", 300 + Math.random() * 400, 3, 0.05 * v, 0.03); } catch (e) {}
  }
  if (FUS.tv && !fuPower()) fuClearCache("lvTV");
  // ريحة الغرف لما ستيفن يدخلها
  var rk = player.floor + ":" + hmRoomK(player);
  if (rk != LV_ROOM) { LV_ROOM = rk; var sm = { "1:parents": "ريحة الغرفة: بهارات خفيفة وماء ورد.", "0:gbath": "ريحة الحمام: كلور خفيف وصابون ياسمين.", "0:kitchen": FUS.b1 || FUS.b2 || FUS.b3 || FUS.b4 ? "ريحة أكل على النار." : "" }[rk]; if (sm) log(sm); }
};
var LV_ROOM = "";
// الأنوار: الثريا، الممر العلوي، غرفة الوالدين
var _INDOOR_LV = INDOOR_LIGHTS;
INDOOR_LIGHTS = function () {
  var out = _INDOOR_LV(), b = BID.s4; if (!b || !inView(b)) return out;
  var fl = shownFloor(b, mode());
  function L(x, y, r, lv, col, cl) { out.push({ x: b.x + x, y: b.y + y, r: r, lv: lv, col: col, clip: [b.x + cl[0], b.y + cl[1], cl[2], cl[3]] }); }
  if (fl == 0) { if (fuLit("lvL")) L(50, 172, 70, 1, "255,214,150", [10, 126, 140, 94]); if (FUS.tv && fuPower()) L(35, 150, 22, 0.35, FUS.tvCh == 1 ? "180,230,255" : "150,170,255", [10, 126, 140, 94]); }
  if (fl == 1) {
    if (fuLit("c1L")) L(106, 120, 32, 0.85, "255,230,190", [80, 86, 50, 54]);
    if (fuLit("prL")) L(62, 182, 60, 0.95, "255,232,190", [10, 136, 140, 84]);
    if (fuLit("prLampK")) L(27.5, 151, 14, 0.75, "255,210,140", [10, 136, 140, 84]);
  }
  return out;
};
// ======================================================================
// ---------- كريم وليلى: ينامون بسريرهم (22:30 → 05:00)، ليلى تصحى للفجر ----------
// ======================================================================
function prInRoom(e) { return e && e.floor == 1 && hmRoomK(e) == "parents"; }
var _fuTickPR = fuTick;
fuTick = function (dt) {
  _fuTickPR(dt); if (fuTickT != 0.5) return;
  var t = Math.floor(clockMin) % 1440, o = FUID.prBed, c = FUC.prBed, night = t >= 22 * 60 + 30 || t < 5 * 60;
  ["كريم نجيم", "ليلى نجيم"].forEach(function (nm) {
    var e = fuNPC(nm); if (!e || e.path || !prInRoom(e)) return;
    var night = t >= 22 * 60 + 30 || t < (nm == "ليلى نجيم" && FUS.almD == Math.floor(clockMin / 1440) ? FUS.almT : 5 * 60); // ليلى تقوم على المنبه للفجر
    if (night && !e.fuBed) { if (fuBedLie(e, o, ["back", "side", "sideN"][Math.floor(Math.random() * 3)], true)) { e.asleep = true; e.fuBed.q.cov = !!c.s[1].slots[0]; FUS.prL = 0; FUS.prLampK = 0; fuClearCache("prCeil"); fuClearCache("prNsK"); fuBedPlace(o); if (prInRoom(player)) log(nm.indexOf("ليلى") == 0 ? "ليلى نامت بالسرير." : "كريم نام بالسرير."); } }
    else if (!night && e.fuBed && e.asleep) fuLeave(e);
  });
};
// جودة النوم لو ستيفن نام بغرفة الوالدين: الستارة المعتمة تساعد
var _plSleepQualPR = plSleepQual;
plSleepQual = function () { var r = _plSleepQualPR(); if (prInRoom(player)) { var t = Math.floor(clockMin) % 1440; if (t > 6 * 60 && t < 18 * 60 && !FUS.prBlk) { r.q -= 0.05; r.why.push("الستارة المعتمة مفتوحة"); } } return r; };
// صور الحاويات الجديدة
var _fuSceneLV = fuScene;
fuScene = function (C) {
  var id = C.id;
  if (id == "lvTable") return { W: 256, H: 150, bg: function (g, S, C2, rng) { fWood(g, 0, 0, S.W, S.H, "#7a4a2a", rng); fR(g, 6, 6, S.W - 12, S.H - 12, "#6a3e22"); for (var x = 10; x < S.W - 10; x += 8) fP(g, x, 9, "#c8a050"); }, secs: [{ r: [20, 24, 216, 106], lay: "free" }] };
  if (id == "lvShelf") return { W: 256, H: 170, bg: function (g, S, C2, rng) { fR(g, 0, 0, S.W, S.H, "#e8dcc4"); [70, 150].forEach(function (yy) { fWood(g, 4, yy, S.W - 8, 10, "#7a5232", rng); fR(g, 4, yy, S.W - 8, 2, "#a8784a"); }); }, secs: [{ r: [12, 10, 232, 144], lay: "free" }] };
  if (id == "lvSofaW" || id == "lvSofaS") return { W: 256, H: 140, bg: function (g, S, C2, rng) { fR(g, 0, 0, S.W, S.H, "#5a3420"); fR(g, 10, 10, S.W - 20, S.H - 20, "#8a2a24"); for (var y = 14; y < S.H - 14; y += 6) for (var x = 14 + (y % 12 ? 3 : 0); x < S.W - 14; x += 6) fP(g, x, y, "#a8443a"); }, secs: [{ r: [24, 24, 208, 92], lay: "free" }] };
  if (id == "lvShoes") return { W: 240, H: 150, bg: ktBgCabinet, secs: [{ r: [20, 20, 200, 110], lay: "free" }] };
  if (id == "prNsK" || id == "prNsL") return { W: 220, H: 130, bg: function (g, S, C2, rng) { fR(g, 0, 0, S.W, S.H, "#e8dcc0"); fWood(g, 0, 70, S.W, 60, "#6a3e22", rng); fR(g, 0, 70, S.W, 2, "#8a5a36"); }, secs: [{ r: [20, 26, 180, 56], lay: "free" }] };
  if (id == "prWard") return { W: 256, H: 238, bg: prBgWard, secs: [{ r: [10, 44, 112, 98], lay: "hang" }, { r: [134, 44, 112, 98], lay: "hang" }, { r: [134, 150, 112, 38], lay: "fold" }, { r: [8, 6, 240, 32], lay: "row" }] };
  if (id == "prSew") return { W: 256, H: 150, bg: function (g, S, C2, rng) { fWood(g, 0, 0, S.W, S.H, "#7a5232", rng); fEl(g, 128, 82, 110, 58, "#c8a070"); for (var a = 0; a < 6.28; a += 0.1) fP(g, 128 + Math.cos(a) * 106, 82 + Math.sin(a) * 54, "#8a6a3a"); fEl(g, 128, 82, 98, 48, "#a8804a"); }, secs: [{ r: [40, 40, 176, 84], lay: "free" }] };
  return _fuSceneLV(C);
};

function prBgWard(g, S, C, rng) {
  fWood(g, 0, 0, S.W, S.H, "#5a3420", rng); fR(g, 6, 40, 120, 152, "#3a2214"); fR(g, 130, 40, 120, 152, "#3a2214"); fR(g, 4, 2, S.W - 8, 36, "#4a2a18");
  fR(g, 130, 146, 120, 4, "#6a4428"); fuLabel(g, "كريم", 66, 200, "#e8d0a8"); fuLabel(g, "ليلى", 190, 200, "#e8d0a8"); fuLabel(g, "الرف العلوي (أمشاط وماء ورد)", 128, 228, "#e8d0a8");
}
PXD.food = ["..k.k..", "..k.k..", ".kwwwk.", "kwyyywk", "kwyyywk", ".kwwwk.", "..kkk..", "......."];
PXD.tv = ["k.....k", ".k...k.", "kkkkkkk", "kbbbbbk", "kbBbbbk", "kbbbbbk", "kkkkkkk", ".k...k."];

// ======================================================================
// ---- غرفة الوالدين: تعبئة الغرفة (كل غرض له فايدة) ----
//   كمودينو بباب لكل واحد (جوال مقفول برمز، محفظة كريم بالدولارات والسنتات، فلوس البيت عند ليلى، مفتاح الغرفة، منبه حقيقي)،
//   تسريحة مكياج بسيطة بمراية وحدة، كرسي قراءة مايل 45° بزاوية النافذة مع طاولة صغيرة وراديو قديم،
//   صندوق بطانيات الشتا، نبتة تحتاج سقاية، وترقيع الملابس الممزقة بركن الخياطة.
// ======================================================================
// ---------- الفلوس: أوراق وعملات معدنية (بالسنت) ----------
var PR_CENTS = { usd50: 5000, usd20: 2000, usd10: 1000, usd5: 500, usd1: 100, c25: 25, c10: 10, c5: 5, c1: 1 };
var PR_USD = {};
[["usd50", "bill", "ورقة 50 دولار", "#8a9a7a", 1], ["usd20", "bill", "ورقة 20 دولار", "#7a9a6a", 5], ["usd10", "bill", "ورقة 10 دولار", "#8aa078", 3], ["usd5", "bill", "ورقة 5 دولار", "#90a482", 5], ["usd1", "bill", "ورقة دولار واحد", "#98a88a", 10],
 ["c25", "coin", "ربع دولار (25 سنت)", "#c8ccd0", 7], ["c10", "coin", "عشرة سنتات", "#d0d4d8", 2], ["c5", "coin", "خمسة سنتات", "#b8bcc0", 1], ["c1", "coin", "سنت واحد", "#b8704a", 4]].forEach(function (m) {
  PR_USD[m[0]] = fuIt(m[0], m[1], m[2], m[3], m[4], { c2: m[1] == "bill" ? "#3a5a3a" : shade(m[3], -0.3), info: m[1] == "bill" ? "عملة ورقية أمريكية، مطوية من كثر الاستعمال." : "عملة معدنية." });
});
FUVOL.bill = 0.01; FUVOL.coin = 0.005; FUTILT.bill = [0, 0.4, 1];
function prTake(k, n) { return PR_USD[k].splice(0, n); }
// محفظة كريم: 2×20 + 10 + 2×5 + 4×1 + 3×25¢ + 2×10¢ + 5¢ + 4×1¢ = 65.04$
var PR_WALLET = [].concat(prTake("usd20", 2), prTake("usd10", 1), prTake("usd5", 2), prTake("usd1", 4), prTake("c25", 3), prTake("c10", 2), prTake("c5", 1), prTake("c1", 4),
  fuIt("pr_idK", "idcard", "بطاقة هوية كريم نجيم", "#d8e4ec", 1, { c2: "#3a5a8a", info: "كريم نجيم، مواليد 12/9/1981. الصورة قديمة: شاربه أسود بالكامل." }),
  fuIt("pr_rcpt", "receipt", "إيصال شراء حمص وزيت", "#f4f2ea", 1, { c2: "#8a8a90", info: "حمص 10 كغ + زيت قلي 5 لتر = 31.80$. لعربة الفلافل." }));
// ظرف ليلى (فلوس البيت، ورق بس): 50 + 3×20 + 2×10 + 3×5 + 6×1 = 151.00$ — والفكة (4×25¢) بجزدان القماش
var PR_ENV = [].concat(prTake("usd50", 1), prTake("usd20", 3), prTake("usd10", 2), prTake("usd5", 3), prTake("usd1", 6));
var PR_PURSE = prTake("c25", 4);
FUICT.pr_cpurse = { scene: "purse", cap: 0.3, def: PR_PURSE };
FUICT.pr_wallet = { scene: "wallet", cap: 1.2, def: PR_WALLET };
FUICT.pr_env = { scene: "env", cap: 1, def: PR_ENV };
function prMoney(C) { var t = 0; (C ? C.s : []).forEach(function (s) { s.slots.forEach(function (z) { var d = z && PKDEF[z]; if (d && PR_CENTS[d.item] != null) t += PR_CENTS[d.item]; }); }); return t; }
function prFmt(c) { return (c / 100).toFixed(2) + "$"; }

// ---------- أغراض الكمودينو ----------
PR.inK = [].concat(fuIt("pr_wallet", "wallet", "محفظة كريم الجلد", "#5a3a22", 1, { c2: "#8a5a36", info: "محفظة جلد بنية، حوافها مهترية. فيها فلوس كريم وبطاقته." }),
  fuIt("pr_tasbihK", "tasbih", "مسبحة كهرمان (كريم)", "#d89a30", 1, { c2: "#8a5a20", info: "مسبحة كريم: 33 حبة كهرمان. يسبّح فيها بعد كل صلاة." }),
  fuIt("pr_miswak", "miswak", "مسواك", "#c8a878", 1, { c2: "#8a6a3a", info: "عود أراك. كريم يستاك فيه قبل الصلاة." }),
  fuIt("pr_oud", "oud", "دهن عود (كريم)", "#5a2a18", 1, { c2: "#d8b860", info: "قارورة دهن عود صغيرة. ريحتها ثقيلة وتثبت." }),
  fuIt("pr_antac", "pills", "حبوب حموضة", "#f4f2ea", 1, { c2: "#3a8a5a", info: "شريط حبوب للحموضة. كريم ياكل فلافل كل يوم…" }),
  fuIt("pr_debt", "notebk", "دفتر ديون الزبائن (كريم)", "#3a5a8a", 1, { c2: "#f4f2ea" }),
  fuIt("pr_cartkey", "rkey", "مفاتيح عربة الفلافل", "#c8a050", 1, { c2: "#8a2a24", info: "مفتاح قفل العربة ومفتاح صندوق الغاز. معلّق بميدالية فلفل أحمر." }),
  fuIt("pr_charger", "cable", "شاحن جوال", "#f4f2ea", 1, { c2: "#c8c8c8", info: "شاحن أبيض. كريم يشحن جواله بالليل." }),
  fuIt("pr_penK", "pen", "قلم حبر أزرق (كريم)", "#2a4a9a", 1, { c2: "#e8e8f0", info: "قلم جاف أزرق. كريم يسجّل فيه ديون الزبائن." }));
PR.inL = [].concat(fuIt("pr_rkey", "rkey", "مفتاح غرفة الوالدين", "#c8a050", 1, { c2: "#6a3e22", info: "مفتاح نحاس لباب غرفة الوالدين. يقفل ويفتح من الجهتين." }),
  fuIt("pr_env", "envel", "ظرف فلوس البيت (ليلى)", "#e8dcb8", 1, { c2: "#c8443a", info: "ظرف ورقي مكتوب عليه بخط ليلى: «البيت». فيه مصروف البيت ومشترياتها." }),
  fuIt("pr_hcream", "jar", "كريم يدين (ليلى)", "#f4e8e0", 1, { c2: "#c8708a", info: "كريم يدين بريحة الورد. يدين ليلى تنشف من الخياطة والغسيل." }),
  fuIt("pr_tasbihL", "tasbih", "مسبحة كريستال (ليلى)", "#e8f0f8", 1, { c2: "#a8c8e8", info: "مسبحة ليلى الشفافة. هدية من أيكو." }),
  fuIt("pr_pain", "pills", "مسكّن صداع", "#f4f2ea", 1, { c2: "#c8443a", info: "شريط مسكّن. ليلى تاخذ حبة لما يجيها صداع من الخياطة بالليل." }),
  fuIt("pr_exp", "notebk", "دفتر مصروف البيت (ليلى)", "#c8708a", 1, { c2: "#f4f2ea" }),
  fuIt("pr_cpurse", "cpurse", "جزدان فكة قماش (ليلى)", "#8a3a4a", 1, { c2: "#c8a050", info: "جزدان صغير بقفل معدني «طق». ليلى تحط فيه الفكة للخبز والباص." }),
  fuIt("pr_pencilL", "pencil", "قلم رصاص (ليلى)", "#d8a838", 1, { c2: "#f4c8b8", info: "قلم رصاص مبري بسكين. ليلى تحسب فيه المصروف." }),
  fuIt("pr_kidsph", "frame", "صورة العيال وهم صغار", "#c8a050", 1, { c2: "#e8e0d0", info: "أمير وستيفن ونادين قدام عربة الفلافل. نادين بالحضن." }));
PR.topK = [].concat(PR.nsK, fuIt("pr_phoneK", "phone", "جوال كريم", "#2a2a30", 1, { c2: "#3a6a4a", info: "جوال كريم. مقفول برمز." }));
PR.topL = [].concat(fuIt("pr_clock", "aclock", "منبه ليلى", "#c8443a", 1, { c2: "#f8f4ea", info: "منبه معدني بجرسين. ليلى تضبطه على الفجر." }), PR.nsL, fuIt("pr_phoneL", "phone", "جوال ليلى", "#e8d8e0", 1, { c2: "#c8708a", info: "جوال ليلى بكفر وردي. مقفول برمز." }));
fuCt("prNsK", "كمودينو كريم", [["فوق الكمودينو", null, PR.topK, 6], ["داخل الكمودينو", null, PR.inK, 10]]); FUC.prNsK.cap = 6;
fuCt("prNsL", "كمودينو ليلى", [["فوق الكمودينو", null, PR.topL, 6], ["داخل الكمودينو", null, PR.inL, 10]]); FUC.prNsL.cap = 6;
FUS.nsKd = 0; FUS.nsLd = 0;
HM_AMT.pr_oud = [12, 7.5, "مل"]; HM_AMT.pr_hcream = [75, 41, "مل"]; HM_AMT.pr_antac = [12, 7, "حبة"]; HM_AMT.pr_pain = [10, 6, "حبة"]; HM_AMT.pr_miswak = [15, 9.5, "سم"];
HM_AMT.pr_kohl = [100, 64, "%"]; HM_AMT.pr_lips = [100, 72, "%"]; HM_AMT.pr_lbalm = [100, 38, "%"]; HM_AMT.pr_brow = [100, 55, "%"];

// ---------- التسريحة (مكياج بسيط) ----------
PR.van = [].concat(fuIt("pr_kohl", "kohl", "قلم كحل أسود", "#1e1e22", 1, { c2: "#c8a050", info: "كحل ليلى. تحطه خفيف للمناسبات." }),
  fuIt("pr_lips", "lipstick", "أحمر شفاه (عنابي هادي)", "#8a2a34", 1, { c2: "#c8a050", info: "لون عنابي هادي، للعيد والأعراس." }),
  fuIt("pr_lbalm", "lipbalm", "مرطب شفاه", "#f4e0d8", 1, { c2: "#c8708a", info: "مرطب شفاه بالفانيلا." }),
  fuIt("pr_brow", "browpen", "قلم تحديد حواجب (بني)", "#5a3a22", 1, { c2: "#c8a050", info: "ليلى ترسم حواجبها المقوسة فيه." }),
  fuIt("pr_tweez", "tweezers", "ملقط حواجب", "#c8ccd4", 1, { c2: "#8a8a90", info: "ملقط معدني مايل الرأس." }),
  fuIt("pr_bsciss", "bscis", "مقص حواجب صغير", "#c8ccd4", 1, { c2: "#c8708a", info: "مقص صغير برأس مقوس." }),
  fuIt("pr_hbrush", "comb", "فرشاة شعر", "#c8708a", 1, { c2: "#2a2a30" }));
PR.vanD = [].concat(fuIt("pr_hpins", "hpins", "دبابيس حجاب", "#d8d8e0", 1, { c2: "#c8708a", info: "علبة دبابيس حجاب بروس لؤلؤ صغيرة." }),
  fuIt("pr_cotton", "cotton", "قطن", "#fbfbf8", 1, { c2: "#e8e8e8", info: "كيس قطن لإزالة الكحل." }),
  fuIt("pr_mkrem", "jar", "مزيل مكياج", "#e0eef4", 1, { c2: "#5a8aa8", info: "ماء ميسيلار. يشيل الكحل وأحمر الشفاه." }));
HM_AMT.pr_mkrem = [200, 120, "مل"];
fuCt("prVan", "تسريحة ليلى", [["سطح التسريحة", null, PR.van, 10], ["درج التسريحة", null, PR.vanD, 8]]); FUC.prVan.cap = 6; FUS.vanD = 0;
fuAdd({ id: "prVan", kind: "vanity", n: "تسريحة ليلى (مراية ومكياج بسيط)", f: 1, x: 80.4, y: 183.6, w: 7, d: 15, H: 7, pad: [0, 0, 11], ct: "prVan" });
fuAdd({ id: "prStool", kind: "vstool", n: "كرسي التسريحة (مخدة مطرزة)", f: 1, x: 89.4, y: 188.4, w: 5, d: 5, H: 5, face: "W" });

// ---------- زاوية القراءة: كرسي مايل 45° + طاولة صغيرة وراديو قديم ----------
PR.side = [].concat(fuIt("pr_radio", "radio", "راديو قديم (كريم)", "#6a3e22", 1, { c2: "#c8a050", info: "راديو خشب بموجتين. كريم يسمع فيه إذاعة القرآن الصبح." }),
  fuIt("pr_teag", "teag", "كاسة شاي بالنعناع (فاضية)", "#e8f0e8", 1, { c2: "#5a8a3a", info: "كاسة كريم. باقي ورقة نعناع بقاعها." }),
  fuIt("pr_rugK", "prayer", "سجادة صلاة كريم", "#2a5a3a", 1, { c2: "#d8b860", kind: "prayerK", info: "سجادة صلاة كريم الخضرا، مطوية." }),
  fuIt("pr_rugL", "prayer", "سجادة صلاة ليلى", "#6a2a3a", 1, { c2: "#d8b860", kind: "prayerK", info: "سجادة صلاة ليلى العنابية، مطوية." }));
fuCt("prSide", "طاولة القراءة الصغيرة", [["فوق الطاولة", null, PR.side, 6]]); FUC.prSide.cap = 4;
fuAdd({ id: "prArm", kind: "arm45", n: "كرسي كريم (بالزاوية الجنوبية الغربية)", f: 1, x: 10.5, y: 193.6, w: 12, d: 12, H: 8, face: "N", dsy: 199 });
fuAdd({ id: "prArmB", kind: "arm45b", n: "كرسي كريم (بالزاوية الجنوبية الغربية)", f: 1, x: 10.5, y: 193.6, w: 12, d: 12, H: 8, dsy: 206.4, nb: 1 });
fuAdd({ id: "prSide", kind: "sidet", n: "طاولة القراءة الصغيرة", f: 1, x: 23.4, y: 200.2, w: 6, d: 5.4, H: 5, ct: "prSide" });
FUS.prRad = 0; FUS.prRadCh = 1;

// ---------- صندوق بطانيات الشتا ----------
PR.chest = [].concat(fuIt("pr_wbl1", "blanket", "بطانية صوف شتوية (رمادية)", "#7a7a80", 1, { c2: "#c8443a", info: "ليلى تطلعها أول ما يبرد. تكره البرد على عيالها." }),
  fuIt("pr_wbl2", "blanket", "بطانية صوف شتوية (كحلية)", "#2a3458", 1, { c2: "#d8b860" }),
  fuIt("pr_isdal", "abaya", "إسدال صلاة ليلى", "#e8e0d4", 1, { c2: "#c8a878", info: "إسدال صلاة بيج خفيف." }),
  fuIt("pr_eid", "fabric", "قماش عيد مخبّى (أخضر)", "#2a7a5a", 1, { c2: "#d8b860", info: "قماش جديد ليلى مخبيته تخيط منه فستان نادين للعيد." }),
  fuIt("pr_lav", "lavbag", "كيس لافندر", "#a888c8", 1, { c2: "#e8e0f0", info: "يطرد العث عن الصوف." }));
fuCt("prChest", "صندوق البطانيات", [["داخل الصندوق", null, PR.chest, 10]]); FUC.prChest.cap = 30; FUS.chO = 0;
fuAdd({ id: "prChest", kind: "pchest", n: "صندوق خشب للبطانيات", f: 1, x: 98, y: 150.6, w: 16, d: 7, H: 6, ct: "prChest" });

// ---------- نبتة بالزاوية الشمالية الشرقية ----------
FUS.prPlW = 0.7;
fuAdd({ id: "prPlant", kind: "pplant", n: "نبتة البوتس (ليلى)", f: 1, x: 140.5, y: 152, w: 6, d: 5, H: 9 });

// ---------- ركن الخياطة: إبر وقصاصات أقمشة بألوان كثيرة (للترقيع) ----------
var PR_SCRAPS = [["#f4f2ea", "أبيض"], ["#1e1e22", "أسود"], ["#3a5a8a", "جينز أزرق"], ["#8a8c90", "رمادي"], ["#d8c8a8", "بيج"], ["#3a6a3a", "أخضر"], ["#8a2a24", "خمري"], ["#2a3458", "كحلي"], ["#5a3a22", "بني"]];
PR.scraps = []; PR_SCRAPS.forEach(function (q, i) { PR.scraps = PR.scraps.concat(fuIt("pr_scrap" + i, "fabric", "قصاصة قماش " + q[1], q[0], 1, { c2: shade(q[0], -0.2), info: "قصاصة من بقايا شغل ليلى. تنفع رقعة." })); HM_AMT["pr_scrap" + i] = [300, 300, "سم²"]; });
var PR_NEEDLE = fuIt("pr_needle", "needle", "علبة إبر خياطة", "#c8ccd4", 1, { c2: "#c8443a", info: "إبر بأحجام مختلفة." });
HM_AMT.pr_th_gold = [100, 64, "م"]; ["red", "blk", "wht", "blu", "grn", "gry", "bge"].forEach(function (k, i) { HM_AMT["pr_th_" + k] = [100, 40 + i * 7, "م"]; });
FUC.prSew.s[0].slots = FUC.prSew.s[0].slots.filter(function (z) { return z; }).concat(PR_NEEDLE); FUC.prSew.s[0].def = FUC.prSew.s[0].slots.slice();
FUC.prSew.s.push({ n: "قصاصات الأقمشة", a: null, slots: PR.scraps.slice(), def: PR.scraps.slice() }); FUC.prSew.cap = 16;
// ألوان الخيوط الملونة (كل بكرة لون)
function prThCol(id) { return fuCol(id); }

// ======================================================================
// ---------- الرسم ----------
// ======================================================================
hmK("bill coin wallet envel phone aclock rkey tasbih miswak oud pills notebk specs kohl lipstick lipbalm browpen tweezers bscis hpins cotton cable radio teag idcard receipt lavbag needle");
var _hmIcoPR = hmIco;
hmIco = function (g, k, c, c2, rng, st, key) {
  if (_hmIcoPR(g, k, c, c2, rng, st, key)) return true;
  var d = shade(c, -0.2), dd = shade(c, -0.38), l = shade(c, 0.16), ll = shade(c, 0.3);
  function R(x, y, w, h, cc) { fR(g, x, y, w, h, cc); } function P(x, y, cc) { fP(g, x, y, cc); } function E(x, y, rx, ry, cc) { fEl(g, x, y, rx, ry, cc); } function L(x0, y0, x1, y1, cc) { fLine(g, x0, y0, x1, y1, cc); }
  switch (k) {
    case "bill": R(3, 10, 26, 13, c); R(3, 10, 26, 1, l); R(5, 12, 22, 9, shade(c, 0.08)); E(16, 16, 4, 4, d); E(16, 16, 2.6, 3, l); R(6, 13, 3, 2, c2); R(23, 18, 3, 2, c2); L(4, 22, 28, 22, dd);
      var v = PR_CENTS[key] / 100; fuLabelPx(g, String(v), 7, 21, "#2a3a2a"); return true;
    case "coin": var r = key == "c25" ? 8 : (key == "c5" ? 7 : (key == "c10" ? 6 : 6.4)); E(16, 17, r, r, d); E(16, 16, r, r, c); E(15, 15, r - 2, r - 2, l); E(16, 16, r - 3, r - 3, c); P(14, 14, ll); P(18, 18, d); return true;
    case "wallet": R(5, 9, 22, 16, c); R(5, 9, 22, 2, l); R(5, 23, 22, 2, d); L(16, 9, 16, 25, dd); for (var x = 7; x < 26; x += 2) { P(x, 10, c2); P(x, 24, c2); } R(18, 7, 8, 3, "#7a9a6a"); return true;
    case "envel": R(4, 9, 24, 16, c); L(4, 9, 16, 18, shade(c, -0.25)); L(28, 9, 16, 18, shade(c, -0.25)); R(4, 24, 24, 1, d); E(16, 18, 2, 2, c2); R(9, 6, 14, 4, "#7a9a6a"); return true;
    case "phone": R(10, 4, 13, 25, "#1e1e22"); R(11, 6, 11, 20, c2); R(11, 6, 11, 2, shade(c2, 0.3)); E(16.5, 27.5, 1.2, 1.2, "#5a5a60"); R(9, 4, 15, 25, "rgba(0,0,0,0)"); if (key == "pr_phoneL") { R(9, 3, 1, 27, c); R(23, 3, 1, 27, c); R(9, 3, 15, 1, c); R(9, 29, 15, 1, c); } return true;
    case "aclock": E(16, 18, 10, 10, c); E(16, 18, 8, 8, c2); E(9, 8, 4, 3, "#c8a050"); E(23, 8, 4, 3, "#c8a050"); R(15, 5, 2, 3, "#8a8a90"); L(9, 27, 7, 30, "#2a2a30"); L(23, 27, 25, 30, "#2a2a30");
      var tm = (Math.floor(clockMin) % 720) / 720, mm = (Math.floor(clockMin) % 60) / 60; L(16, 18, 16 + Math.sin(tm * 6.283) * 4, 18 - Math.cos(tm * 6.283) * 4, "#1e1e22"); L(16, 18, 16 + Math.sin(mm * 6.283) * 6, 18 - Math.cos(mm * 6.283) * 6, "#3a3a40"); for (var a = 0; a < 12; a++) P(16 + Math.sin(a * 0.5236) * 7, 18 - Math.cos(a * 0.5236) * 7, "#5a5a60"); return true;
    case "rkey": E(9, 16, 5, 5, c); E(9, 16, 2, 2, "rgba(0,0,0,0)"); g.clearRect(8, 15, 2, 2); R(13, 15, 15, 3, c); R(22, 18, 2, 4, c); R(26, 18, 2, 3, c); R(13, 15, 15, 1, l); if (key == "pr_cartkey") { E(9, 25, 3, 5, c2); R(8, 19, 2, 2, "#3a6a3a"); } return true;
    case "tasbih": for (var b = 0; b < 16; b++) { var an = b / 16 * 6.283; E(16 + Math.cos(an) * 9, 14 + Math.sin(an) * 8, 1.8, 1.8, b % 2 ? c : l); } R(15, 22, 2, 6, c2); E(16, 29, 2, 2, c2); return true;
    case "miswak": R(5, 14, 23, 4, c); R(5, 14, 23, 1, l); R(25, 13, 4, 6, "#e8dcc0"); for (var y = 13; y < 19; y++) P(29, y, "#f4ead4"); return true;
    case "oud": R(12, 11, 9, 16, c); R(12, 11, 2, 16, l); R(13, 7, 7, 4, c2); R(14, 5, 5, 2, "#c8a050"); R(13, 17, 7, 4, "#e8d8a8"); return true;
    case "pills": R(5, 8, 22, 17, "#e8eaec"); R(5, 8, 22, 1, "#ffffff"); for (var i2 = 0; i2 < 6; i2++) { var px = 9 + (i2 % 3) * 7, py = 12 + Math.floor(i2 / 3) * 7, used = st && st.amt != null && i2 >= Math.ceil(st.amt / (key == "pr_antac" ? 2 : 1.7)); E(px, py, 2.4, 2.4, used ? "#a8a8b0" : c2); } return true;
    case "notebk": R(7, 5, 18, 23, c); R(7, 5, 3, 23, d); R(10, 6, 14, 21, c2); for (var ly = 9; ly < 26; ly += 3) R(11, ly, 12, 1, "#a8b0c8"); return true;
    case "specs": E(10, 17, 5, 4, "#2a2a30"); E(10, 17, 3.6, 2.8, "#d8e8f0"); E(22, 17, 5, 4, "#2a2a30"); E(22, 17, 3.6, 2.8, "#d8e8f0"); R(14, 16, 4, 1, "#2a2a30"); L(5, 16, 2, 12, "#2a2a30"); L(27, 16, 30, 12, "#2a2a30"); P(9, 16, "#ffffff"); return true;
    case "kohl": L(6, 26, 25, 7, c); L(7, 26, 26, 7, c); L(6, 25, 25, 6, l); L(22, 10, 27, 5, c2); P(27, 5, "#000000"); return true;
    case "lipstick": R(11, 16, 10, 12, c2); R(11, 16, 2, 12, shade(c2, 0.3)); R(12, 10, 8, 6, "#d8d8dc"); R(13, 4, 6, 7, c); L(13, 4, 18, 2, c); P(14, 6, l); return true;
    case "lipbalm": R(11, 9, 10, 19, c); R(11, 9, 2, 19, "#ffffff"); R(11, 9, 10, 5, c2); R(13, 18, 6, 4, shade(c2, 0.3)); return true;
    case "browpen": L(5, 27, 25, 7, c); L(6, 27, 26, 7, c); L(24, 8, 27, 5, c2); E(5, 27, 2, 2, "#3a3a40"); return true;
    case "tweezers": L(8, 4, 24, 26, c); L(10, 4, 26, 24, c); L(8, 4, 22, 28, d); P(24, 27, dd); return true;
    case "bscis": E(9, 21, 3, 2.4, c2); E(14, 24, 3, 2.4, c2); L(11, 20, 24, 7, c); L(14, 22, 25, 9, c); return true;
    case "hpins": R(6, 10, 20, 14, "#f4f2ea"); R(6, 10, 20, 2, "#ffffff"); for (var hp = 0; hp < 5; hp++) { L(9 + hp * 4, 14, 9 + hp * 4, 22, c); E(9 + hp * 4, 14, 1.4, 1.4, c2); } return true;
    case "cotton": E(16, 18, 10, 7, "#e8ecf0"); E(12, 15, 5, 4, c); E(19, 14, 5, 4, c); E(16, 18, 7, 4, c); return true;
    case "cable": E(14, 10, 6, 5, c); R(10, 6, 8, 8, c); R(12, 3, 1, 3, "#c8c8c8"); R(15, 3, 1, 3, "#c8c8c8"); for (var t = 0; t < 14; t++) P(14 + Math.sin(t * 0.7) * 6, 15 + t, c); return true;
    case "radio": R(4, 10, 24, 16, c); R(4, 10, 24, 2, l); R(6, 13, 12, 10, c2); for (var gy = 14; gy < 23; gy += 2) R(7, gy, 10, 1, shade(c2, -0.3)); E(23, 15, 2.4, 2.4, "#2a2a30"); E(23, 21, 2.4, 2.4, "#2a2a30"); L(20, 10, 28, 3, "#8a8a90"); return true;
    case "teag": R(12, 10, 9, 17, "rgba(220,240,230,0.7)"); R(12, 10, 2, 17, "rgba(255,255,255,0.8)"); E(16, 25, 3, 1.4, c2); R(11, 9, 11, 1, "#c8a050"); return true;
    case "idcard": R(4, 9, 24, 15, c); R(4, 9, 24, 3, c2); R(6, 14, 7, 8, "#e0ac84"); E(9, 16, 2, 2, "#3a2a20"); R(15, 15, 11, 1, "#5a6a7a"); R(15, 18, 9, 1, "#5a6a7a"); R(15, 21, 10, 1, "#5a6a7a"); return true;
    case "receipt": R(9, 4, 14, 24, c); for (var ry = 7; ry < 26; ry += 3) R(11, ry, 10 - (ry % 2) * 3, 1, c2); for (var rx = 9; rx < 23; rx += 2) P(rx, 28, "rgba(0,0,0,0)"); return true;
    case "lavbag": E(16, 20, 8, 8, c2); R(12, 9, 8, 4, c); E(16, 20, 6, 6, shade(c2, -0.1)); for (var lv = 0; lv < 5; lv++) P(13 + lv * 1.5, 18 + (lv % 2) * 3, c); return true;
    case "needle": R(6, 9, 20, 14, c2); R(6, 9, 20, 2, shade(c2, 0.3)); for (var ni = 0; ni < 5; ni++) L(9 + ni * 3, 13, 10 + ni * 3, 21, "#e8eaf0"); return true;
  }
  return false;
};
// كتابة أرقام صغيرة على الأيقونة
function fuLabelPx(g, t, x, y, c) { g.font = "bold 6px -apple-system,sans-serif"; g.textAlign = "left"; g.fillStyle = c; g.fillText(t, x, y); }
FUVOL.wallet = 0.25; FUVOL.envel = 0.15; FUVOL.phone = 0.12; FUVOL.aclock = 0.5; FUVOL.rkey = 0.03; FUVOL.tasbih = 0.05; FUVOL.miswak = 0.04; FUVOL.oud = 0.03; FUVOL.pills = 0.02; FUVOL.notebk = 0.3;
FUVOL.specs = 0.08; FUVOL.kohl = 0.01; FUVOL.lipstick = 0.02; FUVOL.lipbalm = 0.02; FUVOL.browpen = 0.01; FUVOL.tweezers = 0.01; FUVOL.bscis = 0.02; FUVOL.hpins = 0.05; FUVOL.cotton = 0.2; FUVOL.cable = 0.1;
FUVOL.radio = 1.2; FUVOL.teag = 0.12; FUVOL.idcard = 0.005; FUVOL.receipt = 0.005; FUVOL.lavbag = 0.2; FUVOL.needle = 0.03;

// رسم بالبكسل لشكل مايل 45°: كل طبقة دالة ترجع لون النقطة (u على اتجاه الكرسي، v بالعرض)
function prPaintArm(o, g, rng) {
  // كرسي قراءة مخمل أخضر غامق بإطار خشب، ظهره للزاوية الجنوبية الغربية ووجهه للغرفة (مايل 45°)
  var S = o.w * FR, LIFT = o.H * FR, fab = "#2e5a4a", fr = "#5a3420", gold = "#c8a050", H = S * 0.36;
  function layer(dy, fn) { for (var py = 0; py < S; py++) for (var px = 0; px < S; px++) {
    var gx = px - S / 2 + 0.5, gy = py - S / 2 + 0.5, u = (gx + gy) * 0.7071, v = (gx - gy) * 0.7071, c = fn(u, v); if (c) fP(g, px, py + LIFT - dy, c); } }
  function inB(u, v) { return Math.abs(u) <= H && Math.abs(v) <= H; }
  layer(0, function (u, v) { return Math.abs(u) < H + 1.5 && Math.abs(v) < H + 1.5 ? "rgba(0,0,0,0.22)" : null; }); // ظل
  for (var dy = 1; dy < 6; dy++) layer(dy, function (u, v) { return (Math.abs(Math.abs(u) - H + 1) < 1 && Math.abs(Math.abs(v) - H + 1) < 1) ? fr : null; }); // الرجول
  layer(6, function (u, v) { return inB(u, v) ? shade(fr, 0.1) : null; }); // قاعدة خشب
  layer(8, function (u, v) { if (!inB(u, v) || Math.abs(v) > H - 3 || u < -H + 4) return null; var e = Math.abs(v) > H - 4 || u > H - 1; return e ? shade(fab, -0.18) : ((Math.floor(u + v + 99) % 6 == 0) ? shade(fab, 0.1) : fab); }); // المقعد (مخدة)
  for (var ay = 7; ay <= 13; ay++) layer(ay, function (u, v) { if (!inB(u, v) || Math.abs(v) < H - 3 || u < -H + 1) return null; return ay == 13 ? (Math.abs(v) > H - 1 ? gold : shade(fab, 0.22)) : shade(fab, -0.25 + (ay - 7) * 0.03); }); // اليدين
  for (var by = 8; by <= 26; by++) layer(by, function (u, v) { if (u < -H || u > -H + 3.5 || Math.abs(v) > H) return null; if (by == 26 || (by > 22 && Math.abs(v) > H - 1)) return by == 26 ? shade(fab, 0.28) : null; var side = Math.abs(v) > H - 1; return side ? shade(fab, -0.3) : (u > -H + 2.5 ? shade(fab, 0.06 + (by % 4 == 0 ? 0.08 : 0)) : shade(fab, -0.15)); }); // الظهر العالي
  layer(27, function (u, v) { return u >= -H && u < -H + 3.5 && Math.abs(v) < H - 1 && Math.abs(v) > H - 3 ? gold : null; });
  layer(10, function (u, v) { var a = Math.abs(u + 1) < 3 && Math.abs(v) < 3.6; return a ? ((Math.abs(u + 1) + Math.abs(v)) < 1.6 ? gold : "#8a2a24") : null; }); // مخدة صغيرة مطرزة
}
function prPaintVan(o, g, rng) {
  var W = o.w * FR, D = o.d * FR, HH = o.H * FR, P = o.pad[2] * FR, wd = "#e8dcc4", sl = FUC.prVan.s[0].slots.filter(function (z) { return z; });
  // المراية الواقفة على الطرف الغربي (ظهرها لجدار القاطع)
  fR(g, 0, P, W, D, wd); fR(g, 0, P, W, 1, shade(wd, 0.2)); fR(g, W - 1, P, 1, D, shade(wd, -0.15)); for (var x = 2; x < W; x += 6) fP(g, x, P + D - 2, "#c8a050");
  fR(g, 0, P + D, W, HH, shade(wd, -0.08)); fR(g, 1, P + D + 2, W - 2, HH - 5, shade(wd, -0.02)); fR(g, W / 2 - 2, P + D + HH / 2, 4, 1, "#c8a050"); fR(g, 1, P + D + HH - 2, 2, 2, "#a8784a"); fR(g, W - 3, P + D + HH - 2, 2, 2, "#a8784a");
  var mb = P + D / 2 + 4; fR(g, 5, mb - 6, 4, 8, "#8a5a36"); fEl(g, 7, mb - 24, 7, 22, "#a8784a"); fEl(g, 7, mb - 24, 5.6, 20.4, "#d8c090"); fEl(g, 7.4, mb - 24, 4.4, 19, "#c8dce8"); fEl(g, 8, mb - 22, 2.4, 15, "#a8c4d8"); fLine(g, 5, mb - 36, 7, mb - 30, "#f4fafc"); fLine(g, 5, mb - 15, 6, mb - 12, "#f4fafc");
  sl.slice(0, 6).forEach(function (id, i) { g.drawImage(fuIcon(PKDEF[id].item), 14 + (i % 2) * 6, P + 4 + Math.floor(i / 2) * 16, 10, 10); });
}
function prPaintStool(o, g, rng) { var W = o.w * FR, D = o.d * FR, HH = o.H * FR; fEl(g, W / 2, D / 2 + HH, W / 2 - 2, D / 2 - 1, "rgba(0,0,0,0.2)"); fR(g, 3, D / 2 + 2, 2, HH, "#a8784a"); fR(g, W - 5, D / 2 + 2, 2, HH, "#a8784a"); fEl(g, W / 2, D / 2, W / 2, D / 2, "#8a2a34"); fEl(g, W / 2, D / 2 - 1, W / 2 - 2, D / 2 - 2, "#a83a44"); for (var a = 0; a < 6.28; a += 0.7) fP(g, W / 2 + Math.cos(a) * 4, D / 2 + Math.sin(a) * 3, "#d8b860"); }
function prPaintSide(o, g, rng) {
  var W = o.w * FR, D = o.d * FR, HH = o.H * FR, wd = "#6a3e22", sl = FUC.prSide.s[0].slots.filter(function (z) { return z; });
  fR(g, W / 2 - 1, D / 2, 2, HH + D / 2, shade(wd, -0.3)); fEl(g, W / 2, D + HH - 1, 6, 2, shade(wd, -0.2));
  fEl(g, W / 2, D / 2, W / 2, D / 2, wd); fEl(g, W / 2, D / 2 - 1, W / 2 - 1, D / 2 - 1, shade(wd, 0.15)); fEl(g, W / 2, D / 2 - 1, W / 2 - 4, D / 2 - 4, "#f4f2ea");
  sl.slice(0, 3).forEach(function (id, i) { g.drawImage(fuIcon(PKDEF[id].item), 2 + i * 7, D / 2 - 9, 10, 10); });
  if (FUS.prRad && sl.some(function (z) { return z.indexOf("pr_radio") == 0; }) && fuPower()) fEl(g, 6, D / 2 - 4, 1, 1, "#e8584a");
}
function prPaintChest(o, g, rng) {
  var W = o.w * FR, D = o.d * FR, HH = o.H * FR, wd = "#7a4a2a";
  if (FUS.chO) { fR(g, 0, -10, W, 10, shade(wd, 0.1)); fR(g, 2, -8, W - 4, 6, shade(wd, -0.25)); fR(g, 0, 0, W, D, "#2a1810"); FUC.prChest.s[0].slots.filter(function (z) { return z; }).slice(0, 4).forEach(function (id, i) { fR(g, 3 + i * (W - 6) / 4, 3, (W - 6) / 4 - 1, D - 5, fuCol(id)); }); }
  else { fWood(g, 0, 0, W, D, shade(wd, 0.12), rng); fR(g, 0, 0, W, 1, shade(wd, 0.35)); fR(g, 0, D / 2, W, 1, "#3a2414"); }
  fWood(g, 0, D, W, HH, wd, rng); fR(g, 0, D, W, 2, "#c8a050"); fR(g, 0, D + HH - 2, W, 2, "#c8a050"); fR(g, 4, D, 2, HH, "#c8a050"); fR(g, W - 6, D, 2, HH, "#c8a050"); fR(g, W / 2 - 2, D + 2, 4, 5, "#d8b860"); fP(g, W / 2, D + 5, "#2a1810");
}
function prPaintPlant(o, g, rng) {
  var W = o.w * FR, D = o.d * FR, HH = o.H * FR, w = FUS.prPlW, leaf = w > 0.25 ? "#3a8a3a" : (w > 0.08 ? "#8a9a3a" : "#a88a4a"), leaf2 = w > 0.25 ? "#5aa84a" : "#b8a85a";
  fR(g, W / 2 - 8, HH + D / 2 - 6, 16, 12, "#b85a3a"); fR(g, W / 2 - 9, HH + D / 2 - 7, 18, 3, "#c86a4a"); fR(g, W / 2 - 7, HH + D / 2 - 7, 14, 1, w > 0.3 ? "#3a2414" : "#6a4a30");
  var r = mul(77); for (var i = 0; i < 22; i++) { var a = r() * 6.283, d = 3 + r() * (w > 0.08 ? 10 : 6), x = W / 2 + Math.cos(a) * d, y = HH + D / 2 - 10 - Math.abs(Math.sin(a)) * d * 0.9 + (w < 0.2 ? d * 0.4 : 0); fEl(g, x, y, 2.4, 1.6, i % 3 ? leaf : leaf2); }
  for (var j = 0; j < 4; j++) { var xx = W / 2 - 6 + j * 4; for (var k = 0; k < 7; k++) fP(g, xx + Math.sin(k + j) * 1.4, HH + D / 2 - 2 + k, leaf); } // عروق متدلية
}
// الكمودينو: الباب على الواجهة (مسكّر/مفتوح) والأغراض اللي فوقه تبان (المنبه وكاسة الماء والجوال)
function prPaintNs2(o, g, rng) {
  var W = o.w * FR, D = o.d * FR, HH = o.H * FR, P = o.pad[2] * FR, wd = "#6a3e22", sl = FUC[o.ct].s[0].slots.filter(function (z) { return z; }), op = FUS[o.ct == "prNsK" ? "nsKd" : "nsLd"];
  fWood(g, 0, P, W, D, shade(wd, 0.12), rng); fR(g, 0, P, W, 1, shade(wd, 0.4)); fWood(g, 0, P + D, W, HH, wd, rng);
  if (op) { fR(g, 2, P + D + 2, W - 4, HH - 3, "#24140a"); fR(g, 2, P + D + HH / 2, W - 4, 1, "#4a2a18"); fR(g, W - 2, P + D + 1, 3, HH - 2, shade(wd, 0.2)); FUC[o.ct].s[1].slots.filter(function (z) { return z; }).slice(0, 3).forEach(function (id, i) { fR(g, 4 + i * 6, P + D + HH / 2 - 3, 5, 3, fuCol(id)); }); }
  else { fR(g, 2, P + D + 2, W - 4, HH - 3, shade(wd, 0.06)); fR(g, 2, P + D + 2, W - 4, 1, shade(wd, 0.3)); fR(g, W - 6, P + D + HH / 2 - 1, 2, 3, "#c8a050"); }
  if (o.lamp) { var on = fuLit("prLampK"); fEl(g, 6, P + 6, 4, 2, "#5a4a3a"); fR(g, 5, P - 6, 2, 12, "#8a7a5a"); fEl(g, 6, P - 8, 6, 4, on ? "#fff0c0" : "#e8d8b0"); fR(g, 0, P - 10, 12, 3, on ? "#ffe8a8" : "#d8c8a0"); }
  var x0 = o.lamp ? 12 : 1; sl.filter(function (z) { return !(o.lamp && /pr_kglass/.test(z) && false); }).slice(0, o.lamp ? 2 : 3).forEach(function (id, i) { g.drawImage(fuIcon(PKDEF[id].item), x0 + i * 7, P - 2 + (i % 2) * 4, 11, 11); });
}
var _fuDrawRaw0P3 = fuDrawRaw0;
fuDrawRaw0 = function (o) {
  var bx = fuBX(o), by = fuBY(o), x = bx + o.x - o.pad[0], y = by + o.y - o.H - o.pad[2], wU = o.w + o.pad[0] + o.pad[1], hU = o.d + o.H + o.pad[2], c = null;
  switch (o.kind) {
    case "nstand": c = fuSprite(o, hmSl(o.ct) + fuLit("prLampK") + FUS.nsKd + FUS.nsLd + Math.floor(clockMin / 5), function (g, r) { g.translate(0, 12); prPaintNs2(o, g, r); }, wU, hU + 3); y -= 3; break;
    case "vanity": c = fuSprite(o, hmSl("prVan"), function (g, r) { prPaintVan(o, g, r); }, wU, hU); break;
    case "vstool": c = fuSprite(o, "s", function (g, r) { prPaintStool(o, g, r); }, o.w, o.d + o.H); break;
    case "arm45": c = fuSprite(o, "a", function (g, r) { prPaintArm(o, g, r); }, o.w, o.w + o.H); y = by + o.y - o.H; break;
    case "sidet": c = fuSprite(o, hmSl("prSide") + FUS.prRad + fuPower(), function (g, r) { prPaintSide(o, g, r); }, o.w, o.d + o.H); break;
    case "pplant": c = fuSprite(o, "p" + Math.round(FUS.prPlW * 10), function (g, r) { prPaintPlant(o, g, r); }, o.w, o.d + o.H); break;
  }
  if (!c) { _fuDrawRaw0P3(o); return; }
  if (o.kind != "arm45") { ctx.fillStyle = "rgba(0,0,0,0.16)"; ctx.fillRect(bx + o.x - 1.2, by + o.y + 0.6, o.w, o.d); }
  fuBlit(c, x, y);
};
// صندوق مفتوح يرتفع غطاه: الرسم يبدأ 3 وحدات فوق
var _fuDrawRaw0P3b = fuDrawRaw0;
fuDrawRaw0 = function (o) { if (o.kind == "pchest") { var by = fuBY(o), bx = fuBX(o); var c = fuSprite(o, hmSl("prChest") + FUS.chO, function (g, r) { g.translate(0, 12); prPaintChest(o, g, r); }, o.w, o.d + o.H + 3); ctx.fillStyle = "rgba(0,0,0,0.16)"; ctx.fillRect(bx + o.x - 1.2, by + o.y + 0.6, o.w, o.d); fuBlit(c, bx + o.x, by + o.y - o.H - 3); return; } _fuDrawRaw0P3b(o); };

// ======================================================================
// ---------- النوافذ (UI PIC) ----------
// ======================================================================
function prBgNs(g, S, C, rng) {
  var dk = C.id == "prNsK" ? "nsKd" : "nsLd", wd = "#6a3e22";
  fR(g, 0, 0, S.W, S.H, "#e8dcc0"); fWood(g, 10, 62, S.W - 20, 14, shade(wd, 0.15), rng); fR(g, 10, 62, S.W - 20, 2, shade(wd, 0.4));
  fWood(g, 16, 76, S.W - 32, 110, wd, rng);
  if (FUS[dk]) { fR(g, 24, 82, S.W - 48, 98, "#24140a"); fR(g, 24, 130, S.W - 48, 3, "#4a2a18"); fR(g, S.W - 26, 80, 14, 104, shade(wd, 0.25)); fR(g, S.W - 22, 126, 3, 10, "#c8a050"); fuHit(S.W - 28, 80, 18, 104, { act: "nsd" }); fuLabel(g, "انقر الباب يسكّر", S.W / 2, 196, "#6a5a4a"); }
  else { fR(g, 24, 82, S.W - 48, 98, shade(wd, 0.08)); fR(g, 32, 90, S.W - 64, 82, shade(wd, -0.06)); fR(g, S.W - 44, 124, 4, 12, "#c8a050"); fuHit(24, 82, S.W - 48, 98, { act: "nsd" }); fuLabel(g, "باب الكمودينو (انقر يفتح)", S.W / 2, 196, "#6a5a4a"); }
  if (C.id == "prNsK") { fR(g, 26, 22, 4, 40, "#8a7a5a"); fEl(g, 28, 20, 14, 8, fuLit("prLampK") ? "#fff0c0" : "#e8d8b0"); fuHit(14, 10, 30, 52, { act: "lampK" }); }
}
function prBgVan(g, S, C, rng) {
  fR(g, 0, 0, S.W, S.H, "#e8dcc4"); fWood(g, 0, 0, S.W, 8, "#c8b898", rng);
  // المراية: تعكس ستيفن
  fEl(g, S.W / 2, 50, 36, 44, "#a8784a"); fEl(g, S.W / 2, 50, 32, 40, "#c8dce8"); fEl(g, S.W / 2, 50, 30, 38, "#b8d0e0");
  fEl(g, S.W / 2, 74, 16, 14, "#f4f2ea"); fEl(g, S.W / 2, 44, 11, 13, "#d8a882"); fEl(g, S.W / 2, 34, 12, 7, "#2a2018");
  if (FUS.mkK) { fR(g, S.W / 2 - 7, 43, 5, 1, "#1e1e22"); fR(g, S.W / 2 + 2, 43, 5, 1, "#1e1e22"); } else { fP(g, S.W / 2 - 4, 43, "#3a2a20"); fP(g, S.W / 2 + 4, 43, "#3a2a20"); }
  fR(g, S.W / 2 - 3, 51, 6, 1.6, FUS.mkL ? "#8a2a34" : "#b87a6a"); fLine(g, S.W / 2 - 22, 22, S.W / 2 - 12, 14, "#f4fafc"); fuHit(S.W / 2 - 34, 8, 68, 86, { act: "vmir" });
  fR(g, 10, 96, S.W - 20, 60, "#f0e6d0"); fR(g, 10, 96, S.W - 20, 2, "#fffaf0"); for (var x = 14; x < S.W - 10; x += 10) fP(g, x, 154, "#c8a050");
  fR(g, 10, 156, S.W - 20, 52, "#d8ccb0");
  if (FUS.vanD) { fR(g, 30, 162, S.W - 60, 40, "#5a4a3a"); fR(g, 26, 200, S.W - 52, 8, "#e8dcc4"); fR(g, S.W / 2 - 8, 202, 16, 3, "#c8a050"); fuHit(26, 198, S.W - 52, 12, { act: "vanD" }); }
  else { fR(g, 30, 166, S.W - 60, 34, "#e8dcc4"); fR(g, 30, 166, S.W - 60, 2, "#fffaf0"); fR(g, S.W / 2 - 8, 182, 16, 3, "#c8a050"); fuHit(30, 166, S.W - 60, 34, { act: "vanD" }); fuLabel(g, "الدرج (انقر يفتح)", S.W / 2, 196, "#8a7a6a"); }
}
function prBgSide(g, S, C, rng) { fR(g, 0, 0, S.W, S.H, "#e8dcc0"); fEl(g, S.W / 2, S.H / 2, S.W / 2 - 8, S.H / 2 - 10, "#4a2a14"); fEl(g, S.W / 2, S.H / 2 - 2, S.W / 2 - 10, S.H / 2 - 12, "#6a3e22"); fEl(g, S.W / 2, S.H / 2 - 2, S.W / 2 - 26, S.H / 2 - 24, "#f4f2ea"); for (var a = 0; a < 6.28; a += 0.2) fP(g, S.W / 2 + Math.cos(a) * (S.W / 2 - 28), S.H / 2 - 2 + Math.sin(a) * (S.H / 2 - 26), "#d8c8a8"); }
function prBgChest(g, S, C, rng) {
  var wd = "#7a4a2a"; fR(g, 0, 0, S.W, S.H, "#e8dcc0");
  if (FUS.chO) { fWood(g, 10, 4, S.W - 20, 36, shade(wd, 0.1), rng); fR(g, 18, 10, S.W - 36, 24, shade(wd, -0.2)); fuHit(10, 4, S.W - 20, 36, { act: "chO" }); fR(g, 10, 40, S.W - 20, 120, "#2a1810"); fR(g, 14, 44, S.W - 28, 112, "#3a2418"); }
  else { fWood(g, 10, 40, S.W - 20, 120, shade(wd, 0.12), rng); fR(g, 10, 40, S.W - 20, 3, "#c8a050"); fR(g, 10, 156, S.W - 20, 3, "#c8a050"); fR(g, S.W / 2 - 8, 92, 16, 18, "#d8b860"); fuHit(10, 40, S.W - 20, 120, { act: "chO" }); fuLabel(g, "الغطا (انقر يفتح)", S.W / 2, 176, "#6a5a4a"); }
}
function prBgWallet(g, S, C, rng) { fR(g, 0, 0, S.W, S.H, "#3a2414"); fR(g, 10, 10, S.W - 20, S.H - 20, "#5a3a22"); for (var x = 14; x < S.W - 14; x += 4) { fP(g, x, 14, "#a8784a"); fP(g, x, S.H - 15, "#a8784a"); } fR(g, S.W / 2 - 1, 12, 2, S.H - 24, "#2a1a10"); fR(g, S.W / 2 + 14, S.H - 62, S.W / 2 - 30, 44, "#4a2a18"); fuLabel(g, "المجموع: " + prFmt(prMoney(C)), S.W / 2, S.H - 4, "#f4e8c8"); }
function prBgEnv(g, S, C, rng) { fR(g, 0, 0, S.W, S.H, "#d8ccb0"); fR(g, 8, 8, S.W - 16, S.H - 16, "#e8dcb8"); fLine(g, 8, 8, S.W / 2, 60, "#c8b890"); fLine(g, S.W - 8, 8, S.W / 2, 60, "#c8b890"); fuLabel(g, "البيت", S.W / 2, 30, "#8a3a2a"); fuLabel(g, "المجموع: " + prFmt(prMoney(C)), S.W / 2, S.H - 2, "#5a3a22"); }
var _fuScenePR2 = fuScene;
fuScene = function (C) {
  var id = C.id;
  if (id == "prNsK" || id == "prNsL") return { W: 240, H: 206, bg: prBgNs, secs: [{ r: [id == "prNsK" ? 52 : 14, 10, id == "prNsK" ? 176 : 212, 50], lay: "free" }, { r: [30, 86, 180, 90], lay: "free", door: id == "prNsK" ? "nsKd" : "nsLd" }] };
  if (id == "prVan") return { W: 260, H: 212, bg: prBgVan, secs: [{ r: [16, 100, 228, 50], lay: "free" }, { r: [34, 164, 192, 32], lay: "free", door: "vanD" }] };
  if (id == "prSide") return { W: 220, H: 150, bg: prBgSide, secs: [{ r: [40, 30, 140, 84], lay: "free" }] };
  if (id == "prChest") return { W: 240, H: 182, bg: prBgChest, secs: [{ r: [18, 48, 204, 104], lay: "free", door: "chO" }] };
  if (id == "prSew") { var S0 = _fuScenePR2(C); S0.H = 214; S0.secs = [S0.secs[0], { r: [16, 156, 224, 52], lay: "free" }]; var bg0 = S0.bg; S0.bg = function (g, S, C2, rng) { bg0(g, { W: S.W, H: 150 }, C2, rng); fR(g, 0, 150, S.W, 64, "#8a6a4a"); fR(g, 8, 154, S.W - 16, 56, "#c8a878"); fuLabel(g, "قصاصات الأقمشة (للترقيع)", S.W / 2, 212, "#f4e8c8"); }; return S0; }
  if (C.scene == "wallet") return { W: 240, H: 160, bg: prBgWallet, secs: [{ r: [18, 20, 204, 120], lay: "free" }] };
  if (C.scene == "env") return { W: 220, H: 150, bg: prBgEnv, secs: [{ r: [18, 62, 184, 72], lay: "free" }] };
  return _fuScenePR2(C);
};
var _fuDrawSecPR2 = fuDrawSec;
fuDrawSec = function (g, C, sec, si, q) { if (q.door && !FUS[q.door]) return; _fuDrawSecPR2(g, C, sec, si, q); };
var _fuSceneTapPR2 = fuSceneTap;
fuSceneTap = function (C, x, y) {
  var S = fuScene(C); if (S.secs.some(function (s) { return s.door; }) && C.id != "fridge") {
    var onAct = FU_HITS.some(function (h) { return (h.act || h.id) && x >= h.x && y >= h.y && x <= h.x + h.w && y <= h.y + h.h; });
    if (!onAct) for (var i = 0; i < S.secs.length; i++) { var r = S.secs[i].r; if (S.secs[i].door && !FUS[S.secs[i].door] && x >= r[0] && y >= r[1] && x <= r[0] + r[2] && y <= r[1] + r[3]) { log(C.id == "prVan" ? "الدرج مسكّر. انقر الدرج يفتح." : (C.id == "prChest" ? "الغطا مسكّر. انقر الغطا يفتح." : "الباب مسكّر. انقر الباب يفتح.")); return; } }
  }
  _fuSceneTapPR2(C, x, y);
};
var _fuSceneActPR2 = fuSceneAct;
fuSceneAct = function (C, a) {
  if (a == "nsd") { var k = C.id == "prNsK" ? "nsKd" : "nsLd"; FUS[k] = 1 - FUS[k]; fuSnd("drawer"); fuClearCache(C.id); buildMenu("fu"); return; }
  if (a == "vanD") { FUS.vanD = 1 - FUS.vanD; fuSnd("drawer"); buildMenu("fu"); return; }
  if (a == "chO") { FUS.chO = 1 - FUS.chO; fuSnd("drawer"); fuClearCache("prChest"); log(FUS.chO ? "ستيفن رفع غطا الصندوق. ريحة لافندر وصوف." : "ستيفن سكّر الصندوق."); buildMenu("fu"); return; }
  if (a == "lampK") { FUS.prLampK = 1 - FUS.prLampK; fuSnd("click"); fuClearCache("prNsK"); buildMenu("fu"); return; }
  if (a == "vmir") { log(prMirrorTxt()); return; }
  _fuSceneActPR2(C, a);
};
function prMirrorTxt() {
  var p = [], s = hmSmell();
  if (FUS.mkK) p.push("عيونه بكحل أسود"); if (FUS.mkL) p.push("شفايفه عنابي"); if (FUS.bWet > 0.3) p.push("شعره مبلول"); if (FUS.bDust > 0.3) p.push("وجهه مغبّر"); if (s > 0.6) p.push("باين عليه التعب والعرق");
  var torn = fuEqAll().filter(function (z) { return (FUST[z] || {}).tear; }); if (torn.length) p.push(fuItName(torn[0]).split(" · ")[0] + " ممزّق");
  return "ستيفن طالع بمراية التسريحة: " + (p.length ? p.join("، ") + "." : "وجهه عادي ونظيف.");
}
// الأدراج والأبواب ترجع تتسكّر لما تطلع من النافذة (عشان الكمودينو ما يبقى مفتوح للأبد)
var _fuTouchPR2 = fuTouch;
fuTouch = function (o) {
  if (o.kind == "arm45") { if (player.seat && player.seat.fu === o) { plStandQuiet(); log("ستيفن قام من كرسي أبوه."); return; } var st = fuChairSeat(o); st.x = BID[o.b].x + o.x + o.w / 2; st.y = BID[o.b].y + o.y + o.d / 2 + 1; plSit(st); log("الكرسي يطل على شارع الخبز من النافذة."); return; }
  if (o.kind == "vstool") { if (player.seat && player.seat.fu === o) { plStandQuiet(); return; } plSit(fuChairSeat(o)); log("ستيفن جلس قدام التسريحة."); return; }
  if (o.kind == "pplant") { var w = FUS.prPlW; log("نبتة البوتس: " + (w > 0.5 ? "تربتها رطبة وورقها أخضر لامع." : (w > 0.25 ? "التربة بدت تنشف." : (w > 0.08 ? "التربة ناشفة والورق بدا يصفرّ… تحتاج سقاية." : "ذبلانة! الورق أصفر ومتدلي."))) + " (اسقها بكاسة ماء)"); return; }
  _fuTouchPR2(o);
};
var _fuBuildUIPR2 = fuBuildUI;
fuBuildUI = function () {
  _fuBuildUIPR2(); var o = FU_UI && FU_UI.o, C = o ? fuCtOf(o, FU_UI.sub) : null, nt = document.querySelector("#fuside .fun");
  if (!C) return;
  if (C.scene == "wallet" || C.scene == "env") { var p = document.createElement("div"); p.className = "fun"; p.textContent = "الفلوس: " + prFmt(prMoney(C)) + ". هذي فلوس " + (C.scene == "wallet" ? "أبوه" : "البيت اللي تجمعها أمه") + "… لو أخذ منها شي بيبان النقص."; var sd = document.getElementById("fuside"); if (sd) sd.appendChild(p); }
};

// ======================================================================
// ---------- جوال كريم وليلى: شاشة قفل برمز ما يعرفه ستيفن ----------
// ======================================================================
FUS.phCK = 1000 + Math.floor(Math.random() * 9000); FUS.phCL = 1000 + Math.floor(Math.random() * 9000);
FUS.phFK = 0; FUS.phFL = 0; FUS.phUK = 0; FUS.phUL = 0;
var FU_PH = { id: null, code: "", msg: "", shake: 0, open: 0 };
function prPhWho(id) { return id && id.indexOf("pr_phoneK") == 0 ? "K" : "L"; }
function prPhBat(w) { var t = Math.floor(clockMin) % 1440, since = (t - 6 * 60 + 1440) % 1440; return Math.max(4, Math.round(100 - since / (w == "K" ? 11 : 15))); }
function prOpenPhone(id) { FU_PH.id = id; FU_PH.code = ""; FU_PH.msg = ""; FU_PH.open = 0; paused = true; buildMenu("phone"); ov.className = "show"; fuSnd("click"); }
var _bmPH = buildMenu;
buildMenu = function (page) { if (page == "phone") { prPhoneUI(); return; } _bmPH(page); };
function prPhoneUI() {
  fuWideCard(false); items.innerHTML = ""; setTitle(fuItName(FU_PH.id));
  var cv = document.createElement("canvas"); cv.width = 156; cv.height = 300; cv.className = "fucv fucalc"; items.appendChild(cv); prPhonePaint(cv);
  cv.onclick = function (ev) {
    var rc = cv.getBoundingClientRect(), x = (ev.clientX - rc.left) / rc.width * cv.width, y = (ev.clientY - rc.top) / rc.height * cv.height;
    if (FU_PH.open) { FU_PH.open = 0; prPhonePaint(cv); return; }
    var c = Math.floor((x - 22) / 40), r = Math.floor((y - 146) / 34); if (c < 0 || c > 2 || r < 0 || r > 3) return;
    var key = r < 3 ? String(r * 3 + c + 1) : (c == 1 ? "0" : (c == 2 ? "del" : "")); if (!key) return;
    prPhKey(key); prPhonePaint(cv);
  };
  fuMkBtn(items, "رجوع", function () { closeMenu(); }, "cancel");
}
function prPhKey(k) {
  var w = prPhWho(FU_PH.id), now = absMin(), U = "phU" + w, F = "phF" + w;
  if (FUS[U] > now) { FU_PH.msg = "مقفول · حاول بعد " + Math.ceil(FUS[U] - now) + " دقيقة"; fuSnd("key"); return; }
  if (k == "del") { FU_PH.code = FU_PH.code.slice(0, -1); fuSnd("key"); return; }
  if (FU_PH.code.length >= 4) return; FU_PH.code += k; fuSnd("key"); FU_PH.msg = "";
  if (FU_PH.code.length < 4) return;
  if (+FU_PH.code == FUS["phC" + w]) { FU_PH.open = 1; FUS[F] = 0; FU_PH.code = ""; fuSnd("beep"); log("الجوال انفتح! (" + (w == "K" ? "جوال أبوه" : "جوال أمه") + ")"); return; }
  FUS[F] = (FUS[F] || 0) + 1; FU_PH.code = ""; FU_PH.shake = performance.now(); fuSnd("drop");
  if (FUS[F] >= 5) { var mins = [1, 5, 15, 60, 60][Math.min(4, FUS[F] - 5)]; FUS[U] = now + mins; FU_PH.msg = "الجوال مقفل · حاول بعد " + mins + " دقيقة"; log("رمز غلط " + FUS[F] + " مرات. الجوال قفل نفسه " + mins + " دقيقة."); }
  else FU_PH.msg = "رمز غلط (" + FUS[F] + ")";
}
function prPhonePaint(cv) {
  var g = cv.getContext("2d"), W = cv.width, H = cv.height, w = prPhWho(FU_PH.id), t = Math.floor(clockMin) % 1440;
  g.clearRect(0, 0, W, H); fR(g, 4, 2, W - 8, H - 4, w == "K" ? "#1e1e22" : "#e8b8c8"); fR(g, 8, 8, W - 16, H - 16, "#0e0e12");
  // خلفية الشاشة: كريم = عربة الفلافل، ليلى = ورد
  var bg = g.createLinearGradient(0, 8, 0, H - 8); bg.addColorStop(0, w == "K" ? "#2a4a6a" : "#5a2a4a"); bg.addColorStop(1, w == "K" ? "#c8884a" : "#c8708a"); g.fillStyle = bg; g.fillRect(10, 10, W - 20, H - 20);
  g.globalAlpha = 0.45;
  if (w == "K") { fR(g, 40, 30, 70, 24, "#c8443a"); fR(g, 40, 24, 70, 6, "#f4f2ea"); for (var s = 0; s < 7; s++) fR(g, 40 + s * 10, 24, 5, 6, "#c8443a"); fEl(g, 50, 56, 5, 5, "#2a2a30"); fEl(g, 100, 56, 5, 5, "#2a2a30"); }
  else for (var f = 0; f < 9; f++) { var fx = 24 + (f * 47) % 108, fy = 26 + (f * 29) % 36; fEl(g, fx, fy, 6, 6, "#f4c8d8"); fEl(g, fx, fy, 2.4, 2.4, "#d8b860"); }
  g.globalAlpha = 1;
  g.textAlign = "center"; g.fillStyle = "#ffffff"; g.font = "bold 34px -apple-system,sans-serif"; g.fillText(Math.floor(t / 60) + ":" + ("0" + t % 60).slice(-2), W / 2, 56);
  g.font = "9px -apple-system,sans-serif"; g.fillText("🔋 " + prPhBat(w) + "%", W - 30, 20);
  if (FU_PH.open) { g.fillStyle = "rgba(0,0,0,0.35)"; g.fillRect(10, 70, W - 20, H - 80); var ap = ["📞", "💬", "📷", "🕌", "🧮", "📻"]; ap.forEach(function (a, i) { g.font = "22px sans-serif"; g.fillText(a, 34 + (i % 3) * 44, 110 + Math.floor(i / 3) * 50); }); g.font = "9px -apple-system,sans-serif"; g.fillStyle = "#fff"; g.fillText("انقر تقفله", W / 2, H - 20); return; }
  g.font = "8px -apple-system,sans-serif"; g.fillStyle = "rgba(255,255,255,0.85)"; g.fillText(w == "K" ? "أوليفر: بكرة السوق بدري؟ (إشعار)" : "إيلينا: البقلاوة جاهزة؟ (إشعار)", W / 2, 76);
  var sh = performance.now() - FU_PH.shake < 300 ? Math.sin(performance.now() / 20) * 4 : 0;
  g.fillStyle = "#ffffff"; g.font = "10px -apple-system,sans-serif"; g.fillText("أدخل رمز المرور", W / 2 + sh, 96);
  for (var i = 0; i < 4; i++) { g.beginPath(); g.arc(W / 2 - 27 + i * 18 + sh, 112, 4, 0, 6.3); if (i < FU_PH.code.length) { g.fillStyle = "#fff"; g.fill(); } else { g.strokeStyle = "#fff"; g.lineWidth = 1; g.stroke(); } }
  if (FU_PH.msg) { g.fillStyle = "#ffd0d0"; g.font = "9px -apple-system,sans-serif"; g.fillText(FU_PH.msg, W / 2, 132); }
  for (var r = 0; r < 4; r++) for (var c = 0; c < 3; c++) { var k = r < 3 ? String(r * 3 + c + 1) : (c == 1 ? "0" : (c == 2 ? "⌫" : "")); if (!k) continue; var cx = 42 + c * 40, cy = 160 + r * 34; g.fillStyle = "rgba(255,255,255,0.22)"; g.beginPath(); g.arc(cx, cy, 14, 0, 6.3); g.fill(); g.fillStyle = "#fff"; g.font = "bold 14px -apple-system,sans-serif"; g.fillText(k, cx, cy + 5); }
  if (performance.now() - FU_PH.shake < 300) setTimeout(function () { prPhonePaint(cv); }, 40);
}
var _fuHandTapPR = fuHandTap;
fuHandTap = function (h) { var it = PS.hands[h]; if (it && fuIK(it.id) == "phone") { prOpenPhone(it.id); return; } _fuHandTapPR(h); };

// ======================================================================
// ---------- المنبه ----------
// ======================================================================
FUS.almOn = 1; FUS.almT = 4 * 60 + 40; FUS.almD = -1; FUS.almR = 0;
function prAlarmHere() { var w = hmWhere("pr_clock#1"); return w == "prNsL" || w == "prNsK"; }
function prTimeTxt(t) { t = Math.floor(t) % 1440; var h = Math.floor(t / 60), m = ("0" + t % 60).slice(-2), h12 = h % 12 || 12; return h12 + ":" + m + (h < 5 ? " الفجر" : (h < 12 ? " الصبح" : (h < 17 ? " العصر" : (h < 19 ? " المغرب" : " بالليل")))); }

// ======================================================================
// ---------- الأفعال ----------
// ======================================================================
function prHasMoney(h) { var it = PS.hands[h]; return it && PR_CENTS[PKDEF[it.id].item] != null; }
var _plActionsPR2 = plActions;
plActions = function () {
  var a = _plActionsPR2(); if (player.pose == "toilet" || player.pose == "shower") return a;
  function A(l, f, d, ic) { a.unshift([l, f, !!d, ic || "book"]); }
  function H(k) { return ktHandK(k); }
  var ph = H("phone"); if (ph) A("افتح " + fuItName(ph.id), function () { prOpenPhone(ph.id); }, false, "tv");
  var wl = H("wallet") || H("envel"); if (wl) A("عدّ الفلوس اللي بـ" + fuItName(wl.id).split(" (")[0], function () { var C = fuItemCt(wl.id); fuSnd("paper"); plAdvance(1); log("ستيفن عدّ الفلوس: " + prFmt(prMoney(C)) + "."); });
  ["R", "L"].forEach(function (h) { if (prHasMoney(h)) { var id = PS.hands[h].id; A("عدّ اللي بيدك", function () { var c = PR_CENTS[PKDEF[id].item] * (1 + fuStk(id).length); log("بيد ستيفن " + prFmt(c) + "."); }); } });
  // المنبه
  var clk = H("aclock"); // أزرار المنبه بس لو ستيفن ماسكه بيده
  if (clk) {
    A("شوف المنبه", function () { log("المنبه: " + prTimeTxt(clockMin) + ". " + (FUS.almOn ? "مضبوط يرن " + prTimeTxt(FUS.almT) + "." : "التنبيه طافي.")); }, false, "sleep");
    if (FUS.almR) A("طفّ رنين المنبه", function () { FUS.almR = 0; fuSnd("click"); log("ستيفن ضغط زر المنبه وسكت."); }, false, "sleep");
    A(FUS.almOn ? "طفّ التنبيه" : "شغّل التنبيه (4:40 الفجر)", function () { FUS.almOn = 1 - FUS.almOn; fuSnd("click"); log(FUS.almOn ? "رجّع ستيفن تنبيه المنبه على الفجر." : "ستيفن طفّى تنبيه أمه… ممكن تفوتها صلاة الفجر."); }, false, "sleep");
  }
  // كاسة ليلى: اشرب، عبّيها، اسقِ النبتة
  var gl = ktHand(function (id) { return id.indexOf("pr_wglass") == 0; });
  if (gl) { var gs = fuSt(gl.id); if (gs.fill == null) gs.fill = 180;
    A("اشرب من " + fuItName(gl.id), function () { if (gs.fill <= 0) { log("الكاسة فاضية."); return; } var d = Math.min(gs.fill, 60); gs.fill -= d; PS.thirst = pClamp(PS.thirst + d / 10); fuSnd("pour"); FUICO2 = {}; log("ستيفن شرب " + d + " مل ماء. (باقي " + gs.fill + ")"); }, gs.fill <= 0, "thirst");
    if (hmNear("ktSinkC", 8)) A("عبّي " + fuItName(gl.id) + " من الحنفية", function () { gs.fill = 250; fuSnd("pour"); FUICO2 = {}; log("ستيفن عبّى الكاسة (250 مل)."); }, gs.fill >= 250, "thirst");
    if (hmNear("prPlant", 8) && player.floor == 1) A("اسقِ النبتة", function () { if (gs.fill < 50) { log("الكاسة ما فيها ماء كفاية."); return; } gs.fill -= 100; if (gs.fill < 0) gs.fill = 0; FUS.prPlW = Math.min(1, FUS.prPlW + 0.5); fuSnd("pour"); fuClearCache("prPlant"); FUICO2 = {}; log("ستيفن سقى نبتة أمه. التربة شربت الماء."); }, gs.fill < 50, "drop");
  }
  // مسبحة، مسواك، عود، حبوب، دفاتر، كريم يدين، سجادة الصلاة، الراديو
  var tb = H("tasbih"); if (tb) A("سبّح بـ" + fuItName(tb.id).split(" (")[0], function () { plAdvance(2); fuSnd("click"); PS.energy = pClamp(PS.energy + 1); log("ستيفن مرّر حبات " + fuItName(tb.id).split(" (")[0] + " بين أصابعه… 33 حبة. هدّى شوي."); });
  var mw = H("miswak"); if (mw) A("استاك بالمسواك", function () { if (!hmUse(mw.id, 0.3)) { log("المسواك قصر مرة… يبيله قص."); return; } FUS.teeth = absMin(); plAdvance(2); log("ستيفن استاك بمسواك أبوه. طعمه حرّاق شوي."); }, false, "wash");
  var od = H("oud"); if (od) A("تعطّر بدهن العود", function () { if (!hmUse(od.id, 0.2)) { log("دهن العود خلص."); return; } FUS.perfT = absMin(); fuSnd("spray"); log("ستيفن حط نقطة عود على رقبته ومعصمه. الريحة ثقيلة… تغطي العرق شوي بس ما تنظّف."); }, false, "spray");
  var pl = H("pills"); if (pl) A("خذ حبة من " + fuItName(pl.id), function () { if (!hmUse(pl.id, 1)) { log("الشريط فاضي."); return; } FUICO2 = {}; PS.thirst = pClamp(PS.thirst - 1); log("ستيفن بلع حبة " + (pl.id.indexOf("pr_pain") == 0 ? "مسكّن. بعد ربع ساعة يخف أي صداع." : "حموضة. معدته ارتاحت.") + " (باقي " + hmAmt(pl.id) + ")"); }, false, "food");
  var hc = ktHand(function (id) { return id.indexOf("pr_hcream") == 0 || id.indexOf("pr_mkrem") == 0; }); if (hc) A(hc.id.indexOf("pr_hcream") == 0 ? "حط كريم يدين" : "امسح المكياج بالمزيل", function () { if (hc.id.indexOf("pr_hcream") == 0) { prOpenCream(hc.id); return; } if (!hmUse(hc.id, 2)) { log("خلص."); return; } fuSnd("cloth"); if (hc.id.indexOf("pr_mkrem") == 0) { FUS.mkK = 0; FUS.mkL = 0; log("ستيفن مسح وجهه بقطنة ومزيل المكياج. راح الكحل والأحمر."); } else log("ستيفن دهن يدينه بكريم أمه. ريحتهم ورد."); }, false, "wash");
  var rg = ktHand(function (id) { return prIsRug(id); }); if (rg) A("افرد " + fuItName(rg.id) + " هنا", function () { prSpread(rg.h); }, false, "cloth");
  var onSp = prOnSp(); if (onSp) A("صلِّ على السجادة", function () { player.dir = "N"; plAdvance(7); PS.energy = pClamp(PS.energy + 1); log("ستيفن وقف على " + fuItName(prSpItem(onSp.sp)) + " وصلّى ركعتين بهدوء."); }, false, "sleep");
  var sp = prSprayHand(); if (sp && hmNear("prPlant", 8) && player.floor == 1) A("رش النبتة بالرشاش", function () { prMistPlant(sp.id); }, hmAmt(sp.id) < 10, "drop");
  var rd = H("radio"); // أزرار الراديو بس لو ستيفن ماسكه بيده
  if (rd) { A(FUS.prRad ? "طفّ الراديو" : "شغّل الراديو القديم", function () { if (!fuPower()) { log("الكهربا مقطوعة… الراديو ما يشتغل."); return; } FUS.prRad = 1 - FUS.prRad; fuSnd("click"); fuClearCache("prSide"); log(FUS.prRad ? (FUS.prRadCh == 1 ? "الراديو: إذاعة القرآن، صوت الشيخ هادي وفيه خشخشة خفيفة." : "الراديو: أخبار المدينة وأغاني قديمة.") : "ستيفن طفّى الراديو."); }, false, "tv");
    if (FUS.prRad) A("قلّب الموجة", function () { FUS.prRadCh = FUS.prRadCh == 1 ? 2 : 1; fuSnd("key"); log(FUS.prRadCh == 1 ? "إذاعة القرآن." : "موجة الأخبار والأغاني القديمة."); }, false, "tv"); }
  // مكياج: يحتاج مراية (التسريحة أو مراية الحمام)
  var mir = (hmNear("prVan", 9) && player.floor == 1) || hmInBath();
  var MK = { kohl: ["حط كحل", "mkK", "ستيفن رسم خط كحل خفيف تحت عيونه."], lipstick: ["حط أحمر شفاه", "mkL", "ستيفن جرّب أحمر شفاه أمه العنابي."], lipbalm: ["رطّب شفايفك", null, "ستيفن رطّب شفايفه. صارت ناعمة وما تتشقق."], browpen: ["حدّد حواجبك", null, "ستيفن عبّى فراغات حواجبه بقلم أمه البني."] };
  Object.keys(MK).forEach(function (k) { var it = H(k); if (!it) return; var m = MK[k]; A(m[0], function () { if (!mir && k != "lipbalm") { log("يبيله مراية… التسريحة أو مراية الحمام."); return; } if (!hmUse(it.id, 2)) { log("خلص."); return; } if (m[1]) { FUS[m[1]] = 1; FUS.mkT = absMin(); } plAdvance(2); fuSnd("cloth"); log(m[2]); }, false, "wash"); });
  var tw = H("tweezers"), bs = H("bscis"); if (tw || bs) A(tw ? "نتّف شعرات الحواجب الزايدة" : "قص أطراف الحواجب", function () { if (!mir) { log("يبيله مراية."); return; } plAdvance(5); log(tw ? "ستيفن نتّف شعرتين بين حواجبه… آي!" : "ستيفن قص الشعرات الطويلة بحواجبه."); }, false, "wash");
  // ترقيع الملابس الممزقة بركن الخياطة
  var torn = ktHand(function (id) { return (FUST[id] || {}).tear; }), scrap = ktHand(function (id, k) { return k == "fabric"; });
  if (torn && hmNear("prSew", 10) && player.floor == 1) A(scrap ? "رقّع " + fuItName(torn.id).split(" · ")[0] + " بـ" + fuItName(scrap.id) : "رقّع " + fuItName(torn.id).split(" · ")[0] + " (خذ قصاصة قماش باليد الثانية)", function () { prPatch(torn.id, scrap ? scrap.id : null); }, !scrap, "cloth");
  return a;
};
// ---------- ترقيع ----------
function prColDist(a, b) { function rgb(c) { c = String(c).replace("#", ""); return [parseInt(c.substr(0, 2), 16), parseInt(c.substr(2, 2), 16), parseInt(c.substr(4, 2), 16)]; } var x = rgb(a), y = rgb(b); return Math.sqrt(Math.pow(x[0] - y[0], 2) + Math.pow(x[1] - y[1], 2) + Math.pow(x[2] - y[2], 2)); }
function prPatch(id, scrap) {
  if (!scrap) { log("يحتاج قصاصة قماش باليد الثانية. اختار لون قريب من لون القطعة من سلة ليلى."); return; }
  var sew = FUC.prSew.s[0].slots, ndl = sew.indexOf("pr_needle#1") >= 0 || ktHand(function (z) { return z.indexOf("pr_needle") == 0; });
  if (!ndl) { log("علبة الإبر مو بمكانها بسلة الخياطة."); return; }
  var gc = fuCol(id), ths = sew.filter(function (z) { return z && /^pr_th_/.test(z) && (hmAmt(z) || 0) > 0.5; });
  if (!ths.length) { log("ما في خيط بسلة الخياطة."); return; }
  var th = ths.slice().sort(function (p, q) { return prColDist(prThCol(p), gc) - prColDist(prThCol(q), gc); })[0];
  if (!hmUse(scrap, 40)) { log("القصاصة صغيرة مرة… ما تكفي رقعة."); return; }
  hmUse(th, 0.6); var dist = prColDist(fuCol(scrap), gc), tdist = prColDist(prThCol(th), gc), s = fuSt(id);
  s.tear = 0; s.patch = fuCol(scrap); s.pm = dist < 70 ? 1 : 0; plAdvance(25); fuSnd("cloth"); FUICO2 = {}; FSPR = {};
  log("ستيفن قعد بركن الخياطة ورقّع " + fuItName(id).split(" · ")[0] + " بالإبرة (25 دقيقة)." + (s.pm ? " لون الرقعة قريب مرة… ما تكاد تبان." : " الرقعة باينة: لونها مختلف عن القطعة.") + (tdist < 80 ? " والخيط من نفس اللون." : " الخيط لونه مختلف شوي، الغرزات باينة."));
}
var _fuItNamePR = fuItName;
fuItName = function (id) { var n = _fuItNamePR(id), s = FUST[id]; if (s && s.tear) return n + " · ممزّق"; if (s && s.patch) return n + " · مرقّع"; return n; };
var _fuSigPR = fuSig;
fuSig = function (id) { var s = FUST[id], b = _fuSigPR(id); return s ? b + (s.tear ? "T" : "") + (s.patch ? "P" : "") + (s.fill != null ? "g" + Math.round(s.fill / 25) : "") : b; };
// العطر يغطي ريحة العرق 3 ساعات (ما ينظّف)
var _hmSmellPR = hmSmell;
hmSmell = function () { var m = _hmSmellPR(); if (FUS.perfT && absMin() - FUS.perfT < 180) m = Math.max(0, m - 0.25); return m; };

// ---------- مفتاح الغرفة: باب غرفة الوالدين ما ينقفل/ينفتح قفله إلا بمفتاح ليلى ----------
var PR_DOORKEY = "key:s4:1:8:14";
var _doorHasKeyPR = doorHasKey;
doorHasKey = function (d, who) {
  if (d && d.key == PR_DOORKEY && who === player) return ["R", "L"].some(function (h) { return PS.hands[h] && PS.hands[h].id == "pr_rkey#1"; });
  return _doorHasKeyPR(d, who);
};

// ======================================================================
// ---------- الوقت: المنبه، النبتة، الراديو، المكياج، تمزق الملابس من الشجر ----------
// ======================================================================
FUS.rubS = 0; FUS.prT = -1; var PR_LAST = null;
var _fuTickPR2 = fuTick;
fuTick = function (dt) {
  _fuTickPR2(dt); if (fuTickT != 0.5) return;
  var now = absMin(); if (FUS.prT < 0 || now < FUS.prT) FUS.prT = now; var m = Math.min(240, now - FUS.prT); FUS.prT = now;
  if (m > 0) { var old = FUS.prPlW; FUS.prPlW = Math.max(0, FUS.prPlW - m * 0.15 / 1440); if (Math.round(old * 10) != Math.round(FUS.prPlW * 10)) fuClearCache("prPlant"); }
  // المكياج يروح لو غسل وجهه بعده
  if ((FUS.mkK || FUS.mkL) && FUS.face > (FUS.mkT || 0)) { FUS.mkK = 0; FUS.mkL = 0; }
  // المنبه
  var t = Math.floor(clockMin) % 1440, day = Math.floor(clockMin / 1440);
  if (FUS.almOn && hmWhere("pr_clock#1") && t >= FUS.almT && t < FUS.almT + 10 && FUS.almD != day) { FUS.almD = day; FUS.almR = 1;
    // المنبه يرن وين ما كان. ليلى تطفيه على طول لو كان على الكومودينو جنبها، ولو بمكان ثاني بالغرفة تقوم تدوّره
    var lay = fuNPC("ليلى نجيم"), ap = prItemPos("pr_clock#1");
    if (lay && lay.fuBed && prInRoom(lay) && prAlarmHere()) { FUS.almR = 0; fuLeave(lay); if (player.floor == 1) log("رنّ منبه ليلى… ليلى طفّته على طول وقامت تتوضأ للفجر."); }
    else if (lay && lay.fuBed && ap && prInRoom({ x: ap.x, y: ap.y, floor: ap.f })) { FUS.almLay = t + 2; fuLeave(lay); }
    else if (prHearVol(ap, 70) > 0.05) log("منبه يرن" + (prHearVol(ap, 70) > 0.5 ? " قريب! ترررن…" : " بمكان بعيد… ترررن."));
  }
  if (FUS.almR && FUS.almLay && t >= FUS.almLay) { FUS.almLay = 0; FUS.almR = 0; if (player.floor == 1) log("ليلى قامت تدوّر المنبه… لقته بغير مكانه وطفّته وهي تتمتم: «مين حرّكه؟»"); }
  if (FUS.almR && t > FUS.almT + 15) FUS.almR = 0;
  // الراديو: صوت خفيف لو ستيفن بالغرفة
  if (FUS.prRad && (!fuPower() || hmWhere("pr_radio#1") == null && !ktHand(function (z) { return z.indexOf("pr_radio") == 0; }))) { FUS.prRad = 0; fuClearCache("prSide"); }
  // تمزق نادر: لو ستيفن يمشي ويحتك بالشجر كثير
  var p = { x: player.x, y: player.y }, moved = PR_LAST && (Math.abs(p.x - PR_LAST.x) + Math.abs(p.y - PR_LAST.y)) > 0.3; PR_LAST = p;
  if (moved && !bAt(p.x, p.y) && TREEL.some(function (tr) { return Math.abs(tr.x - p.x) < 8 && Math.abs(tr.y - p.y) < 8; })) {
    FUS.rubS += 0.5;
    if (FUS.rubS > 40 && Math.random() < 0.004) { FUS.rubS = 0; var tops = (PS.eq.top || []).slice().sort(function (p, q) { return (FURANK[fuIK(q)] || 0) - (FURANK[fuIK(p)] || 0); }), outer = tops.slice(0, 1).concat(PS.eq.bot || []).filter(function (z) { return z && !(FUST[z] || {}).tear; });
      if (outer.length) { var vic = outer[Math.floor(Math.random() * outer.length)]; fuSt(vic).tear = 1; FUICO2 = {}; fuSnd("paper"); log("طررر! " + fuItName(vic).split(" · ")[0] + " علق بغصن وتمزّق. ينرقّع بركن خياطة أمه (خيط + قصاصة قماش بلون قريب)."); } }
  } else if (FUS.rubS > 0) FUS.rubS = Math.max(0, FUS.rubS - 0.1);
};

// ---------- الحفظ ----------
var _fuLoadPR2 = fuLoad;
fuLoad = function (d) { _fuLoadPR2(d); if (!d) return; if (!(d.s && d.s.v8)) { fuReconcile(); FUS.prT = -1; } FUS.v8 = 1; FSPR = {}; FUICO2 = {}; };
// ======================================================================
// ---- غرفة الوالدين (الجولة 3): فلوس حقيقية، محفظة وظرف واقعيين، كل ورقة وكتاب ينقرا ويُكتب عليه ----
// ======================================================================
// ---------- أرقام بكسل 3×5 (للعملات الورقية: الرقم بالزوايا) ----------
var PR_DIG = { "0": "111101101101111", "1": "010110010010111", "2": "111001111100111", "3": "111001111001111", "4": "101101111001001", "5": "111100111001111", "6": "111100111101111", "7": "111001001001001", "8": "111101111101111", "9": "111101111001111" };
function prDig(g, s, x, y, c, k) {
  k = k || 1; s = String(s);
  for (var i = 0; i < s.length; i++) { var m = PR_DIG[s[i]]; if (!m) continue; for (var j = 0; j < 15; j++) if (m[j] == "1") fR(g, x + i * 4 * k + (j % 3) * k, y + Math.floor(j / 3) * k, k, k, c); }
}
function prDigW(s, k) { return String(s).length * 4 * (k || 1) - (k || 1); }
// ---------- الدولار: مقاس 156×66 مم (نسبة 2.36)، كل فئة لها لونها الحقيقي ----------
//   1$: أخضر رمادي بختمين (أسود يسار وأخضر يمين). 5$ بنفسجي فاتح، 10$ برتقالي، 20$ أخضر وخوخي، 50$ وردي وأزرق:
//   صورة بالنص، علامة مائية يمين، خيط أمان، رقم كبير ملوّن تحت يمين، وأرقام تسلسل خضرا.
var PR_BN = {
  usd1: { t: "#d7dcc6", acc: null, ink: "#26382c", v: "1", tx: "ONE" },
  usd5: { t: "#dcd8dc", acc: "#8a6a9e", ink: "#2c3030", v: "5", tx: "FIVE" },
  usd10: { t: "#e6dcc6", acc: "#d0843e", ink: "#2c3030", v: "10", tx: "TEN" },
  usd20: { t: "#d9e1cb", acc: "#5a9a64", ink: "#263428", v: "20", tx: "TWENTY" },
  usd50: { t: "#e3d6d9", acc: "#c05a6a", ink: "#2a2c36", v: "50", tx: "FIFTY" }
};
function prBill(g, x, y, W, H, key, seed) {
  var B = PR_BN[key]; if (!B) return; var r = mul(seed || 7), ink = B.ink, sm = W < 44, i;
  x = Math.round(x); y = Math.round(y);
  fR(g, x, y, W, H, B.t);
  if (B.acc) { g.save(); g.globalAlpha = sm ? 0.3 : 0.24; fEl(g, x + W * 0.47, y + H * 0.5, W * 0.3, H * 0.5, B.acc); g.globalAlpha = sm ? 0.16 : 0.12; fEl(g, x + W * 0.8, y + H * 0.45, W * 0.16, H * 0.42, B.acc); g.restore(); }
  if (!sm) for (i = 0; i < W * H / 45; i++) fP(g, x + r() * W, y + r() * H, r() < 0.5 ? "rgba(190,50,50,0.35)" : "rgba(50,70,190,0.35)"); // الألياف الحمرا والزرقا بورق الدولار
  // الإطار: خط خارجي وإطار داخلي مزخرف (دانتيل منقّط)
  var b = sm ? 1 : 2; g.save(); g.globalAlpha = 0.85;
  fR(g, x + b, y + b, W - 2 * b, 1, ink); fR(g, x + b, y + H - b - 1, W - 2 * b, 1, ink); fR(g, x + b, y + b, 1, H - 2 * b, ink); fR(g, x + W - b - 1, y + b, 1, H - 2 * b, ink);
  g.globalAlpha = 0.45; var b2 = b + (sm ? 1 : 2);
  for (i = x + b2; i < x + W - b2; i++) { if ((i + y) % 2) { fP(g, i, y + b2, ink); fP(g, i, y + H - b2 - 1, ink); } }
  for (i = y + b2; i < y + H - b2; i++) { if ((i + x) % 2) { fP(g, x + b2, i, ink); fP(g, x + W - b2 - 1, i, ink); } }
  g.restore();
  // الصورة بالنص: إطار بيضاوي محفور، وجه وكتوف بدلة
  var px = x + W * (key == "usd1" ? 0.5 : 0.46), py = y + H * 0.5, rx = H * 0.3, ry = H * 0.37;
  fEl(g, px, py, rx + 1, ry + 1, shade(ink, 0.25)); fEl(g, px, py, rx, ry, shade(B.t, -0.06));
  if (!sm) for (var hy = Math.ceil(py - ry + 1); hy < py + ry - 1; hy += 2) { var hw = rx * Math.sqrt(Math.max(0, 1 - Math.pow((hy - py) / ry, 2))); fR(g, px - hw + 1, hy, hw * 2 - 2, 1, "rgba(40,56,44,0.14)"); }
  fEl(g, px, py + ry * 0.75, rx * 0.85, ry * 0.42, shade(ink, 0.12)); // الكتوف (بدلة غامقة)
  fR(g, px - 1, py + ry * 0.38, 2, ry * 0.3, shade(B.t, 0.05)); // ياقة بيضا
  fEl(g, px, py - ry * 0.08, rx * 0.42, ry * 0.46, shade(B.t, -0.2)); // الوجه
  fEl(g, px - rx * 0.12, py - ry * 0.12, rx * 0.22, ry * 0.3, shade(B.t, -0.1)); // ضوء على الوجه
  fEl(g, px + rx * 0.08, py - ry * 0.42, rx * 0.46, ry * 0.22, shade(ink, key == "usd1" ? 0.45 : 0.2)); // الشعر
  // الأختام
  function seal(sx, sy, sr, c) { fEl(g, sx, sy, sr, sr, c); fEl(g, sx, sy, sr - (sm ? 0.8 : 1.2), sr - (sm ? 0.8 : 1.2), shade(c, 0.3)); fEl(g, sx, sy, sr * 0.45, sr * 0.45, c); if (!sm) for (var a = 0; a < 6.28; a += 0.5) fP(g, sx + Math.cos(a) * (sr - 0.5), sy + Math.sin(a) * (sr - 0.5), shade(c, 0.5)); }
  if (key == "usd1") { seal(x + W * 0.27, y + H * 0.5, H * 0.16, "#1e2420"); seal(x + W * 0.73, y + H * 0.56, H * 0.15, "#3a7a4a"); }
  else {
    seal(x + W * 0.24, y + H * 0.56, H * 0.12, "#1e2420"); seal(x + W * 0.66, y + H * 0.62, H * 0.12, "#3a7a4a");
    fEl(g, x + W * 0.82, y + H * 0.45, H * 0.2, H * 0.26, shade(B.t, 0.06)); // العلامة المائية: بيضاوي فاتح فاضي
    g.save(); g.globalAlpha = 0.35; fR(g, x + W * (key == "usd10" ? 0.7 : 0.32), y + b2, 1, H - 2 * b2, shade(ink, 0.2)); g.restore(); // خيط الأمان
    var bk = sm ? 1 : 2, bw = prDigW(B.v, bk); prDig(g, B.v, x + W - b2 - bw - (sm ? 1 : 3), y + H - b2 - 5 * bk - 1, shade(B.acc, -0.25), bk); // الرقم الكبير الملوّن
  }
  // أرقام الزوايا
  var cw = prDigW(B.v, 1); prDig(g, B.v, x + b2 + 1, y + b2 + 1, ink); prDig(g, B.v, x + W - b2 - cw - 1, y + b2 + 1, ink);
  if (!sm) { prDig(g, B.v, x + b2 + 1, y + H - b2 - 6, ink); if (key == "usd1") prDig(g, B.v, x + W - b2 - cw - 1, y + H - b2 - 6, ink); }
  if (!sm) {
    // «THE UNITED STATES OF AMERICA» فوق، والفئة تحت: خطوط حروف صغيرة
    for (i = 0; i < 26; i++) if (i % 4 != 3) fR(g, x + W * 0.3 + i * W * 0.016, y + b2 + 2, 1, 2, shade(ink, 0.15));
    for (i = 0; i < B.tx.length * 3; i++) if (i % 3 != 2) fR(g, x + W * 0.5 - B.tx.length * 1.5 + i, y + H - b2 - 4, 1, 2, shade(ink, 0.15));
    // أرقام التسلسل الخضرا (فوق يمين وتحت يسار)
    var sr2 = mul((seed || 7) * 13 + 5); [[x + W * 0.6, y + H * 0.24], [x + W * 0.1, y + H * 0.7]].forEach(function (p) { for (var k = 0; k < 10; k++) fR(g, p[0] + k * 2, p[1] + (sr2() < 0.3 ? 1 : 0), 1, 2, "#3a8a52"); });
    // طية من كثر الاستعمال
    g.save(); g.globalAlpha = 0.2; fR(g, x + W / 2, y + 1, 1, H - 2, "#ffffff"); fR(g, x + W / 2 + 1, y + 1, 1, H - 2, "#5a5a4a"); g.restore();
  } else { fR(g, x + 6, y + 4, 4, 1, "#3a8a52"); fR(g, x + W - 9, y + H - 4, 4, 1, "#3a8a52"); }
  // حواف مستهلكة شوي
  g.save(); g.globalAlpha = 0.25; fR(g, x, y, W, 1, "#ffffff"); fR(g, x, y + H - 1, W, 1, "#3a3a30"); fR(g, x + W - 1, y, 1, H, "#3a3a30"); g.restore();
}
// ---------- العملات المعدنية: نسبة الأحجام حقيقية (ربع 24.3مم، نيكل 21.2، سنت 19، عشرة 17.9) ----------
var PR_CN = { c25: { k: 1, c: "#c2c6ca", reed: 1 }, c5: { k: 0.874, c: "#b2b6ba", reed: 0 }, c1: { k: 0.785, c: "#b8704a", reed: 0 }, c10: { k: 0.738, c: "#cbcfd3", reed: 1 } };
function prCoin(g, cx, cy, R, key, rot) {
  var C = PR_CN[key]; if (!C) return; var rr = R * C.k, c = C.c, a;
  fEl(g, cx + 0.8, cy + 1, rr, rr * 0.96, "rgba(0,0,0,0.32)");
  fEl(g, cx, cy, rr, rr, shade(c, -0.34)); // الحافة
  fEl(g, cx, cy, rr - 0.8, rr - 0.8, shade(c, 0.14)); // الإطار البارز
  fEl(g, cx, cy, rr - 1.8, rr - 1.8, c); // الأرضية
  if (C.reed) for (a = 0; a < 6.283; a += 0.42) fP(g, cx + Math.cos(a) * (rr - 0.3), cy + Math.sin(a) * (rr - 0.3), shade(c, -0.5)); // الحز على حافة الربع والعشرة
  if (rr > 4.5) for (a = 0; a < 6.283; a += 0.55) if (a < 2.5 || a > 3.6) fP(g, cx + Math.cos(a + (rot || 0)) * (rr - 2.6), cy + Math.sin(a + (rot || 0)) * (rr - 2.6), shade(c, -0.2)); // الكتابة حول الدائرة
  // بروفايل محفور (رأس متجه لليسار)
  var hx = cx + rr * 0.06, hy = cy - rr * 0.02;
  fEl(g, hx, hy, rr * 0.36, rr * 0.46, shade(c, -0.13)); fEl(g, hx - rr * 0.36, hy + rr * 0.02, rr * 0.08, rr * 0.07, shade(c, -0.13));
  fEl(g, hx - rr * 0.1, hy - rr * 0.16, rr * 0.16, rr * 0.18, shade(c, 0.2)); fEl(g, hx, hy + rr * 0.48, rr * 0.3, rr * 0.12, shade(c, -0.1));
  fP(g, cx - rr * 0.5, cy - rr * 0.55, shade(c, 0.42)); fP(g, cx - rr * 0.42, cy - rr * 0.62, shade(c, 0.35)); // لمعة
}
// ---------- أيقونات الفلوس والجزدان (فوق رسمة الجولة 2) ----------
hmK("cpurse");
var _hmIcoR3 = hmIco;
hmIco = function (g, k, c, c2, rng, st, key) {
  if (k == "bill" && PR_BN[key]) { prBill(g, 1, 10, 30, 13, key, hs(key)); return true; }
  if (k == "coin" && PR_CN[key]) { prCoin(g, 16, 16, 11, key, 0); return true; }
  if (k == "cpurse") { fEl(g, 16, 20, 11, 9, shade(c, -0.25)); fEl(g, 16, 19, 10, 8, c); for (var i = 0; i < 7; i++) fP(g, 10 + i * 2, 18 + (i % 2) * 3, c2); fR(g, 6, 11, 20, 2, "#c8ccd4"); fR(g, 6, 11, 20, 1, "#f0f2f4"); fEl(g, 13, 9, 2, 2, "#d8dce0"); fEl(g, 19, 9, 2, 2, "#d8dce0"); return true; }
  return _hmIcoR3(g, k, c, c2, rng, st, key);
};
FUTILT.bill = [-4, 0.94, 1]; FUTILT.coin = [0, 0.9, 1]; FUTILT.cpurse = [-4, 0.95, 2]; FUVOL.cpurse = 0.1;
FUFLAT.bill = 1; FUSTEP.coin = 4; // الأوراق تتكوّم رزمة، والعملات صف متراكب
function prIsBill(id) { var d = PKDEF[id]; return !!(d && PR_BN[d.item]); }
function prIsCoin(id) { var d = PKDEF[id]; return !!(d && PR_CN[d.item]); }

// ---------- المحفظة والظرف والجزدان: كل فئة رزمة لحالها، وتنسحب بالعدد ----------
function prRR(g, x, y, w, h, r, c) { g.fillStyle = c; g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); g.fill(); }
function prLeather(g, x, y, w, h, c, rng) { for (var i = 0; i < w * h / 9; i++) fP(g, x + rng() * w, y + rng() * h, rng() < 0.5 ? shade(c, -0.08) : shade(c, 0.06)); }
function prStitch(g, x, y, w, h, c) { for (var i = x; i < x + w; i += 4) { fR(g, i, y, 2, 1, c); fR(g, i, y + h, 2, 1, c); } for (var j = y; j < y + h; j += 4) { fR(g, x, j, 1, 2, c); fR(g, x + w, j, 1, 2, c); } }
function prGroups(sec, f) { var by = {}, out = []; sec.slots.forEach(function (id) { if (!id || !PKDEF[id] || !f(id)) return; var k = PKDEF[id].item; if (!by[k]) { by[k] = { k: k, ids: [] }; out.push(by[k]); } by[k].ids.push(id); }); return out; }
function prBillGroups(sec) { return prGroups(sec, prIsBill).sort(function (a, b) { return PR_CENTS[b.k] - PR_CENTS[a.k]; }); }
// رزمة ورق واقفة: الورقة اللي فوق كاملة، واللي وراها تبان حوافها فوقها
function prBillStack(g, gq, x, y, W, H, ct, si, visB) {
  var n = gq.ids.length, L = Math.min(n, 7);
  for (var j = L - 1; j >= 0; j--) prBill(g, x - j * 1.6, y - j * 1.3 - (j % 2) * 0.4, W, H, gq.k, hs(gq.ids[n - 1 - j]));
  fuHit(x - (L - 1) * 1.6, y - (L - 1) * 1.3 - 1, W + (L - 1) * 1.6, Math.max(6, visB - y + (L - 1) * 1.3 + 1), { id: gq.ids[n - 1], ids: gq.ids, ct: ct, si: si });
}
function prCoinPile(g, gq, cx, cy, R, ct, si) {
  var n = gq.ids.length, rr = R * PR_CN[gq.k].k, rng = mul(hs(gq.k) + 3), pts = [];
  for (var j = 0; j < n; j++) { var a = rng() * 6.28, d = j ? 1.5 + rng() * rr * 0.9 : 0; pts.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.8 - j * 0.6]); }
  pts.forEach(function (p, j) { prCoin(g, p[0], p[1], R, gq.k, j * 0.7); });
  var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; pts.forEach(function (p) { x0 = Math.min(x0, p[0] - rr); y0 = Math.min(y0, p[1] - rr); x1 = Math.max(x1, p[0] + rr); y1 = Math.max(y1, p[1] + rr); });
  fuHit(x0 - 1, y0 - 1, x1 - x0 + 2, y1 - y0 + 2, { id: gq.ids[n - 1], ids: gq.ids, ct: ct, si: si });
}
// بطاقة الهوية بالشباك البلاستيك (كبيرة وواضحة)
function prIdBig(g, x, y, w, h) {
  prRR(g, x, y, w, h, 3, "#dfe8ee"); fR(g, x, y + 3, w, 7, "#3a5a8a"); for (var i = 0; i < w; i += 3) fP(g, x + i, y + 6, "#8aa8c8");
  fR(g, x + 4, y + 13, 18, 22, "#c8d4dc"); fEl(g, x + 13, y + 34, 9, 6, "#2a2a30"); fEl(g, x + 13, y + 22, 6, 7, "#c8946a"); fEl(g, x + 13, y + 16.5, 6.4, 3.4, "#1e1a18"); fR(g, x + 8.5, y + 25.5, 9, 2, "#1e1a18"); fP(g, x + 11, y + 21, "#2a1a10"); fP(g, x + 15, y + 21, "#2a1a10");
  for (var l = 0; l < 4; l++) fR(g, x + 26, y + 15 + l * 5, w - 32 - (l % 2) * 8, 1.5, "#5a6a7a");
  fR(g, x + 26, y + h - 7, 24, 2, "#3a3a40"); fEl(g, x + w - 10, y + h - 9, 4, 4, "rgba(200,160,60,0.6)");
}
function prRcptBig(g, x, y, w, h) { fR(g, x, y, w, h, "#f6f4ee"); for (var i = 0; i < 5; i++) fR(g, x + 3, y + 4 + i * 4, w - 6 - (i % 2) * 6, 1, "#9a9aa2"); for (var k = x; k < x + w; k += 3) fP(g, k, y, "#d8d6ce"); }
function prOtherDraw(g, id, x, y, w, h) { var k = fuIK(id); if (k == "idcard") prIdBig(g, x, y, w, h); else if (k == "receipt") prRcptBig(g, x, y, w, h); else fuDrawIco(g, id, x + w / 2, y + h / 2); }
// المحفظة: جلد بني مفتوح (طيّتين). الورق بالجيب الطويل فوق، البطايق يسار، وجيب الفكة بكبسونة يمين
function prDrawWallet(g, C, sec, si, q) {
  var rng = mul(41), L = "#5e3a20", ct = C.id;
  prRR(g, 12, 10, 256, 166, 9, shade(L, -0.25)); prRR(g, 14, 12, 252, 162, 8, L); prLeather(g, 14, 12, 252, 162, L, rng); prStitch(g, 19, 17, 242, 152, "#b8875a");
  fR(g, 22, 20, 236, 46, "#22140a"); fR(g, 22, 20, 236, 3, "#120a04"); fR(g, 139, 20, 2, 46, "#140c06"); // جيب الورق من جوا (ظل) وطيّة الجلد وراه
  var G = prBillGroups(sec), n = G.length, BW = 74, BH = 31, step = n > 1 ? Math.min(BW + 2, (226 - BW) / (n - 1)) : 0;
  G.forEach(function (gq, i) { prBillStack(g, gq, 28 + i * step, 24 + (i % 2) * 5, BW, BH, ct, si, 62); });
  // واجهة الجيبين (تغطي أسفل الورق)
  [[20, 137], [143, 257]].forEach(function (p) { prRR(g, p[0], 60, p[1] - p[0], 110, 5, shade(L, 0.06)); prLeather(g, p[0], 60, p[1] - p[0], 110, shade(L, 0.06), rng); fR(g, p[0] + 2, 60, p[1] - p[0] - 4, 1, shade(L, 0.3)); prStitch(g, p[0] + 4, 64, p[1] - p[0] - 8, 102, "#b8875a"); });
  fR(g, 138, 60, 4, 112, shade(L, -0.35)); fR(g, 139, 60, 1, 112, shade(L, 0.2)); fR(g, 138, 12, 4, 8, shade(L, -0.35)); // الطية بالنص (ورا الورق)
  // يسار: ثلاث فتحات بطايق + شباك الهوية
  var oth = sec.slots.filter(function (id) { return id && PKDEF[id] && !prIsBill(id) && !prIsCoin(id); }), idc = oth.filter(function (z) { return fuIK(z) == "idcard"; })[0], rest = oth.filter(function (z) { return z != idc; });
  rest.slice(0, 3).forEach(function (id, i) { var yy = 66 + i * 12; prOtherDraw(g, id, 32 + i * 6, yy - 6, 72, 16); fuHit(30 + i * 6, yy - 7, 76, 13, { id: id, ct: ct, si: si }); });
  for (var s = 0; s < 3; s++) { var sy = 70 + s * 12; fR(g, 24, sy, 110, 9, shade(L, 0.12 - s * 0.03)); fR(g, 24, sy, 110, 1, shade(L, 0.34)); fEl(g, 79, sy, 12, 2.5, shade(L, -0.2)); }
  fR(g, 30, 108, 98, 56, "rgba(190,214,224,0.35)"); fR(g, 30, 108, 98, 1, "rgba(255,255,255,0.6)"); fR(g, 30, 163, 98, 1, "rgba(0,0,0,0.25)");
  if (idc) { prIdBig(g, 34, 112, 90, 48); g.fillStyle = "rgba(220,236,244,0.18)"; g.fillRect(30, 108, 98, 56); fLine(g, 36, 112, 46, 120, "rgba(255,255,255,0.7)"); fuHit(30, 108, 98, 56, { id: idc, ct: ct, si: si }); }
  // يمين: جيب الفكة مفتوح (الغطا مرفوع والكبسونة)
  fR(g, 152, 82, 98, 78, shade(L, -0.06)); prStitch(g, 154, 84, 94, 74, "#b8875a");
  prRR(g, 156, 88, 90, 64, 6, "#1c1008"); fR(g, 156, 88, 90, 4, "#0e0804");
  var CG = prGroups(sec, prIsCoin), spots = [[178, 110], [222, 108], [180, 136], [224, 136]];
  CG.forEach(function (gq, i) { var p = spots[i % 4]; prCoinPile(g, gq, p[0], p[1], 7, ct, si); });
  prRR(g, 150, 64, 102, 20, 6, shade(L, 0.14)); prStitch(g, 154, 67, 94, 14, "#b8875a"); fEl(g, 201, 74, 4, 4, "#9aa0a8"); fEl(g, 201, 73, 2.6, 2.6, "#e0e4e8"); fEl(g, 201, 96, 3, 3, "#6a7078");
}
// الظرف: ظرف ورقي أبيض مصفر، غطاه مفتوح لفوق، والفلوس واقفة جواه وأطرافها طالعة
function prDrawEnv(g, C, sec, si, q) {
  var rng = mul(53), P = "#efe5c8", ct = C.id;
  g.fillStyle = shade(P, -0.04); g.beginPath(); g.moveTo(28, 58); g.lineTo(222, 58); g.lineTo(125, 12); g.closePath(); g.fill(); // الغطا المفتوح
  g.strokeStyle = "rgba(200,170,90,0.7)"; g.lineWidth = 2; g.beginPath(); g.moveTo(36, 56); g.lineTo(125, 16); g.lineTo(214, 56); g.stroke(); // خط الصمغ
  fR(g, 28, 56, 194, 112, shade(P, -0.1)); fR(g, 28, 56, 194, 2, shade(P, -0.22)); // الجهة الخلفية من جوا
  var G = prBillGroups(sec), n = G.length, BW = 74, BH = 31, step = n > 1 ? Math.min(BW + 2, (178 - BW) / (n - 1)) : 0;
  G.forEach(function (gq, i) { prBillStack(g, gq, 36 + i * step, 32 + (i % 2) * 6, BW, BH, ct, si, 66); });
  // الواجهة
  fR(g, 26, 64, 198, 106, P); for (var i = 0; i < 700; i++) fP(g, 26 + rng() * 198, 64 + rng() * 106, shade(P, rng() < 0.5 ? -0.04 : 0.03));
  if (G.length) { g.save(); g.globalAlpha = 0.045; fR(g, 34, 66, 36 + (G.length - 1) * step + BW - 34, 62, "#3a3020"); g.restore(); } // ظل الفلوس من ورا الورق
  fR(g, 26, 64, 198, 1, shade(P, 0.2)); fR(g, 26, 169, 198, 1, shade(P, -0.3)); fR(g, 223, 64, 1, 106, shade(P, -0.25));
  g.save(); g.translate(150, 118); g.rotate(-0.06); g.font = "bold 22px -apple-system,sans-serif"; g.textAlign = "center"; g.direction = "rtl"; g.fillStyle = "#24408a"; g.fillText("البيت", 0, 0); g.fillRect(-30, 6, 58, 1.4); g.restore();
  g.save(); g.font = "9px -apple-system,sans-serif"; g.textAlign = "right"; g.direction = "rtl"; g.fillStyle = "rgba(90,90,96,0.8)"; g.fillText("كهربا ✓   غاز ✓", 104, 146); g.fillText("مريول نادين: باقي 3", 104, 158); g.restore();
  // الأغراض الثانية (لو أحد حط شي غير الفلوس)
  sec.slots.filter(function (id) { return id && PKDEF[id] && !prIsBill(id); }).slice(0, 4).forEach(function (id, i) { fuDrawIco(g, id, 46 + i * 34, 150); fuHit(30 + i * 34, 134, 32, 32, { id: id, ct: ct, si: si }); });
}
// جزدان الفكة: قماش مطرز بقفل معدني «طق» مفتوح
function prDrawPurse(g, C, sec, si, q) {
  // جزدان قماش مطرز بإطار معدني «طق»: الفم مفتوح (نص الإطار لورا ونصه لقدام) والكرتين المعدنيتين بالنص
  var c = "#8a3a4a", ct = C.id, cx = 100;
  g.fillStyle = shade(c, -0.25); g.beginPath(); g.moveTo(34, 70); g.quadraticCurveTo(24, 152, cx, 154); g.quadraticCurveTo(176, 152, 166, 70); g.closePath(); g.fill();
  g.fillStyle = c; g.beginPath(); g.moveTo(37, 72); g.quadraticCurveTo(28, 148, cx, 150); g.quadraticCurveTo(172, 148, 163, 72); g.closePath(); g.fill();
  for (var x = 44; x < 160; x += 3) fP(g, x, 74 + Math.sin(x * 0.3) * 1.2, shade(c, 0.2)); // حافة القماش
  // تطريز: ورود صغيرة بخيط ذهبي وكريمي وورق أخضر
  [[64, 112], [100, 124], [136, 112], [82, 138], [118, 138]].forEach(function (p, k) { var pc = k % 2 ? "#e8d8c0" : "#d8b860"; for (var a = 0; a < 6.28; a += 1.2566) fEl(g, p[0] + Math.cos(a) * 3, p[1] + Math.sin(a) * 3, 1.6, 1.6, pc); fEl(g, p[0], p[1], 1.2, 1.2, "#c84a3a"); fEl(g, p[0] + 6, p[1] + 2, 2, 1, "#4a8a4a"); fEl(g, p[0] - 6, p[1] + 2, 2, 1, "#4a8a4a"); });
  fEl(g, cx, 66, 62, 20, "#9a9ea6"); fEl(g, cx, 66, 60, 18, "#e8dcc4"); fEl(g, cx, 68, 56, 15, "#d2c2a2"); // الفم المفتوح والبطانة
  for (var a2 = 3.3; a2 < 6.1; a2 += 0.05) fP(g, cx + Math.cos(a2) * 61, 66 + Math.sin(a2) * 19, "#c8ccd4"); // نص الإطار الورا
  var CG = prGroups(sec, prIsCoin); CG.forEach(function (gq, i) { prCoinPile(g, gq, 78 + i * 24, 68 + (i % 2) * 4, 10, ct, si); });
  for (var a3 = 0.2; a3 < 2.95; a3 += 0.05) { fP(g, cx + Math.cos(a3) * 61, 66 + Math.sin(a3) * 19, "#a8acb4"); fP(g, cx + Math.cos(a3) * 61, 67 + Math.sin(a3) * 19, "#e8eaee"); } // نص الإطار القدام
  fEl(g, cx - 4, 46, 3.4, 3.4, "#a8acb4"); fEl(g, cx - 4.6, 45.4, 1.4, 1.4, "#f4f6f8"); fEl(g, cx + 4, 87, 3.4, 3.4, "#a8acb4"); fEl(g, cx + 3.4, 86.4, 1.4, 1.4, "#f4f6f8"); // كرات القفل
  sec.slots.filter(function (id) { return id && PKDEF[id] && !prIsCoin(id); }).slice(0, 3).forEach(function (id, i) { fuDrawIco(g, id, 72 + i * 28, 110); fuHit(56 + i * 28, 94, 32, 32, { id: id, ct: ct, si: si }); });
}
function prBgCash(g, S, C, rng) { fWood(g, 0, 0, S.W, S.H, "#6a4a30", rng); g.fillStyle = "rgba(0,0,0,0.18)"; g.fillRect(0, S.H - 8, S.W, 8); }
var _fuSceneR3 = fuScene;
fuScene = function (C) {
  if (C.scene == "wallet") return { W: 280, H: 186, bg: prBgCash, secs: [{ r: [16, 14, 248, 158], lay: "cash", fn: prDrawWallet }] };
  if (C.scene == "env") return { W: 250, H: 180, bg: prBgCash, secs: [{ r: [26, 14, 198, 156], lay: "cash", fn: prDrawEnv }] };
  if (C.scene == "purse") return { W: 200, H: 166, bg: prBgCash, secs: [{ r: [30, 30, 140, 118], lay: "cash", fn: prDrawPurse }] };
  return _fuSceneR3(C);
};
var _fuDrawSecR3 = fuDrawSec;
fuDrawSec = function (g, C, sec, si, q) { if (q.lay == "cash") { q.fn(g, C, sec, si, q); return; } _fuDrawSecR3(g, C, sec, si, q); };
// اللوحة الجانبية: بدون مجموع جاهز (العد ياخذ وقت: «عدّ الفلوس»)
fuBuildUI = (function (prev) { return function () { prev(); var o = FU_UI && FU_UI.o, C = o ? fuCtOf(o, FU_UI.sub) : null; if (!C || (C.scene != "wallet" && C.scene != "env" && C.scene != "purse")) return; var sd = document.getElementById("fuside"); if (!sd) return; Array.prototype.slice.call(sd.querySelectorAll(".fun")).forEach(function (p) { if (/الفلوس: /.test(p.textContent)) p.remove(); }); var p = document.createElement("div"); p.style.cssText = "font-size:12px;line-height:1.5;opacity:0.85;margin-top:6px"; p.textContent = C.scene == "wallet" ? "محفظة أبوه. اضغط رزمة عشان تسحب منها (تختار كم ورقة). أبوه يعرف كم فيها… النقص بيبان له." : (C.scene == "env" ? "فلوس البيت اللي تجمعها أمه بالظرف. كل ورقة محسوبة." : "فكة أمه للخبز والباص."); sd.appendChild(p); }; })(fuBuildUI);
// كم ناقص من فلوس كريم وليلى (لوعي الشخصيات لاحقًا): FUS.prMissK / FUS.prMissL بالسنت
var PR_BASE = { pr_wallet: 6504, pr_env: 15100, pr_cpurse: 100 };
function prCtCash(id) { var C = PKDEF[id] ? fuItemCt(id) : null; return C ? prMoney(C) : 0; }
function prMissing() {
  FUS.prMissK = Math.max(0, PR_BASE.pr_wallet - prCtCash("pr_wallet#1"));
  FUS.prMissL = Math.max(0, PR_BASE.pr_env - prCtCash("pr_env#1")) + Math.max(0, PR_BASE.pr_cpurse - prCtCash("pr_cpurse#1"));
  return { K: FUS.prMissK, L: FUS.prMissL };
}
FUS.prMissK = 0; FUS.prMissL = 0;

// ======================================================================
// ---------- القراءة: كل ورقة وكتاب ومصحف ينفتح، ينقرا، وينكتب/ينرسم عليه بقلم ----------
// ======================================================================
// PR_TXT[مفتاح الغرض] = { bg: نوع الصفحة، p: [الصفحات…]، blank: صفحات فاضية بعد المكتوبة }
var PR_TXT = {};
var PR_QRN = [
  { n: 1, h: "سورة الفاتحة", b: "بسم الله الرحمن الرحيم", v: ["الحمد لله رب العالمين", "الرحمن الرحيم", "مالك يوم الدين", "إياك نعبد وإياك نستعين", "اهدنا الصراط المستقيم", "صراط الذين أنعمت عليهم غير المغضوب عليهم ولا الضالين"], s: 2 },
  { n: 2, h: "سورة البقرة", b: "بسم الله الرحمن الرحيم", v: ["الم", "ذلك الكتاب لا ريب فيه هدى للمتقين", "الذين يؤمنون بالغيب ويقيمون الصلاة ومما رزقناهم ينفقون", "والذين يؤمنون بما أنزل إليك وما أنزل من قبلك وبالآخرة هم يوقنون", "أولئك على هدى من ربهم وأولئك هم المفلحون"], s: 1 },
  { n: 42, h: "", b: "", v: ["الله لا إله إلا هو الحي القيوم لا تأخذه سنة ولا نوم له ما في السماوات وما في الأرض من ذا الذي يشفع عنده إلا بإذنه يعلم ما بين أيديهم وما خلفهم ولا يحيطون بشيء من علمه إلا بما شاء وسع كرسيه السماوات والأرض ولا يئوده حفظهما وهو العلي العظيم"], s: 255 },
  { n: 604, h: "سورة الإخلاص", b: "بسم الله الرحمن الرحيم", v: ["قل هو الله أحد", "الله الصمد", "لم يلد ولم يولد", "ولم يكن له كفوا أحد"], s: 1,
    more: [["سورة الفلق", ["قل أعوذ برب الفلق", "من شر ما خلق", "ومن شر غاسق إذا وقب", "ومن شر النفاثات في العقد", "ومن شر حاسد إذا حسد"]], ["سورة الناس", ["قل أعوذ برب الناس", "ملك الناس", "إله الناس", "من شر الوسواس الخناس", "الذي يوسوس في صدور الناس", "من الجنة والناس"]]] }
];
PR_TXT.pr_quran = { bg: "quran", p: PR_QRN };
PR_TXT.pr_debt = { bg: "lined", ink: "#24408a", hand: 1, p: [
  ["ديون الزبائن", "أبو سامي: 3 سندويشات — 4.50", "ديميتري: صحن فلافل + شاي — 3.25", "الولد اللي عند الفرن: 1.50", "    «خلّه، حلال عليه»"],
  ["الجمعة: 40 سندويشة مجانًا لدار الجيران ✓", "غاز للعربة: 18.00 (دفعت)", "حمص 10 كغ + زيت 5 ل: 31.80 (الإيصال بالمحفظة)"],
  ["الحمص غلي… أرفع السعر 25 سنت؟", "لا. الناس تعبانة.", "", "مصاريف المدرسة لنادين: بعد أسبوعين"]], blank: 9 };
PR_TXT.pr_exp = { bg: "lined", ink: "#5a5a64", hand: 1, p: [
  ["مصروف البيت", "سلة الجيران: عدس 2.00، رز 3.20، زيت 4.10", "خيط ذهبي بكرتين: 6.00 (من شغل الخياطة)", "مريول نادين: 12.00 — ناقص 3، أكمّلها الأسبوع الجاي"],
  ["كهربا ✓", "غاز ✓", "حلاوة العيد: نخبّي 2 كل أسبوع", "", "يا رب يكفي لآخر الشهر"]], blank: 10 };
PR_TXT.pr_rcpt = { bg: "receipt", p: [["متجر الجملة", "شارع السوق", "-", "حمص حب 10 كغ|18.50", "زيت قلي 5 لتر|13.30", "-", "المجموع|31.80", "نقدًا|40.00", "الباقي|8.20", "-", "شكرًا لزيارتكم"]] };
// كتب رف الزاوية الشمالية الغربية
PR_TXT.pr_bk_riyad = { bg: "book", t: "رياض الصالحين", a: "للإمام النووي", p: [
  ["باب الإخلاص وإحضار النية", "عن عمر بن الخطاب رضي الله عنه قال: سمعت رسول الله ﷺ يقول: «إنما الأعمال بالنيات، وإنما لكل امرئ ما نوى». متفق عليه."],
  ["باب حفظ اللسان", "عن أبي هريرة رضي الله عنه أن رسول الله ﷺ قال: «من كان يؤمن بالله واليوم الآخر فليقل خيرًا أو ليصمت». متفق عليه."],
  ["باب قضاء حوائج المسلمين", "عن أنس رضي الله عنه عن النبي ﷺ قال: «لا يؤمن أحدكم حتى يحب لأخيه ما يحب لنفسه». متفق عليه."],
  ["باب حسن الخلق", "عن أبي ذر رضي الله عنه قال: قال رسول الله ﷺ: «تبسمك في وجه أخيك لك صدقة». رواه الترمذي.", "", "وعن عائشة رضي الله عنها قالت: قال رسول الله ﷺ: «خيركم خيركم لأهله وأنا خيركم لأهلي». رواه الترمذي."]] };
PR_TXT.pr_bk_hisn = { bg: "book", t: "حصن المسلم", a: "أذكار اليوم والليلة", p: [
  ["عند النوم", "«باسمك اللهم أموت وأحيا»"], ["عند الاستيقاظ", "«الحمد لله الذي أحيانا بعد ما أماتنا وإليه النشور»"],
  ["عند الخروج من البيت", "«بسم الله، توكلت على الله، ولا حول ولا قوة إلا بالله»"], ["عند دخول الخلاء", "«اللهم إني أعوذ بك من الخبث والخبائث»"]] };
PR_TXT.pr_bk_cook = { bg: "book", t: "أطباق بيتية شامية", a: "دفتر وصفات مطبوع", p: [
  ["الفلافل (حوالي 30 قرص)", "• حمص حب ناشف 500 غ، منقوع 12 ساعة (مو معلّب)", "• بصلة متوسطة، 4 فصوص ثوم", "• باقة بقدونس ونص باقة كزبرة خضرا", "• كمون 2 ملعقة صغيرة (6 غ)، كزبرة ناشفة 1 ص (2 غ)", "• ملح 1.5 ص (9 غ)، بيكربونات نص ص (2 غ) قبل القلي"],
  ["الطريقة", "1) صفّي الحمص ونشّفه زين.", "2) افرمه مع البصل والثوم والخضرة فرم خشن.", "3) زيد البهارات والملح، وريّح العجينة بالثلاجة ساعة.", "4) البيكربونات آخر شي قبل القلي.", "5) اقلي بزيت 175–180° 3–4 دقايق لين يحمر."],
  ["المجدرة", "• عدس بني 250 غ، رز 200 غ", "• 3 بصلات شرائح مقلية لين تغمق", "• كمون 1 ص، ملح، فلفل أسود", "اطبخ العدس لين نص استوى، زيد الرز والماء، وغطّيه بالبصل المقلي."]],
  notes: { 0: "بقلم رصاص (خط كريم): «زيد كمون شوي»" } };
PR_TXT.pr_bk_sew = { bg: "mag", t: "مجلة خياطة وتفصيل", a: "عدد قديم — باترونات", p: [
  ["فستان بيتي بقصة A", "قماش قطن 2.5 م (عرض 150 سم)", "خيط بنفس اللون، سحاب مخفي 50 سم"],
  ["جدول المقاسات (سم)", "مقاس 38: صدر 88، خصر 70، ورك 96", "مقاس 40: صدر 92، خصر 74، ورك 100", "مقاس 42: صدر 96، خصر 78، ورك 104"],
  ["ترقيع القماش الممزق", "1) قص الخيوط المتفرّعة.", "2) رقعة أكبر من الشق بـ1.5 سم من كل جهة.", "3) خيط بلون القطعة، غرزة صغيرة متقاربة.", "4) اكوي الرقعة من الوجه الثاني."]] };
PR_TXT.pr_bk_album = { bg: "album", t: "ألبوم صور العيلة", a: "", p: [
  [["cart", "أول يوم لعربة الفلافل"], ["kids3", "أمير وستيفن ونادين"]],
  [["sea", "البحر — العيلة كلها"], ["eid", "صباح العيد"]],
  [["school", "أمير بأول يوم مدرسة"], ["baby", "نادين بالحضن"]]] };
PR_TXT.pr_bk_bills = { bg: "book", t: "فواتير البيت", a: "مرتبة بالشهر", p: [
  ["فاتورة الكهربا", "الاستهلاك: 412 كيلوواط ساعة", "سعر الكيلوواط: 0.11", "المبلغ المستحق: 45.32", "بخط ليلى: «دفعت ✓»"],
  ["فاتورة الغاز", "أسطوانة للبيت + أسطوانة للعربة", "المبلغ: 38.00", "بخط ليلى: «دفعت ✓»"],
  ["فاتورة الماي", "الاستهلاك: 14 متر مكعب", "المبلغ: 27.60", "بخط كريم: «بكرة إن شاء الله»"]] };
// كل غرض مكتوب: ينفتح ورق، وما يتكوّم
["notebk", "receipt", "quran"].forEach(function (k) { FUPAPERK[k] = 1; });
var _fuCanStackR3 = fuCanStack;
fuCanStack = function (id) { var d = PKDEF[id]; if (d && PR_TXT[d.item]) return false; return _fuCanStackR3(id); };
var _fuPagesR3 = fuPages;
fuPages = function (id) { var d = PKDEF[id], T = d && PR_TXT[d.item]; if (!T) return _fuPagesR3(id); return T.p.length + (T.bg == "book" || T.bg == "mag" ? 1 : 0) + (T.bg == "album" ? 1 : 0) + (T.blank || 0); };
// لف النص من اليمين (يرجع y الجديد)
function prWrap(g, t, xr, y, w, lh) {
  var words = String(t).split(" "), line = "";
  words.forEach(function (wd) { var tt = line ? line + " " + wd : wd; if (g.measureText(tt).width > w && line) { g.fillText(line, xr, y); y += lh; line = wd; } else line = tt; });
  if (line) { g.fillText(line, xr, y); y += lh; } return y;
}
var PR_AR_N = "٠١٢٣٤٥٦٧٨٩";
function prArNum(n) { return String(n).split("").map(function (c) { return PR_AR_N[+c] || c; }).join(""); }
// رسم صفحة المصحف: إطار مزخرف أخضر وذهبي، عنوان السورة، وأرقام الآيات بدوائر
function prQuranPage(g, P, rng) {
  var W = FUPW, H = FUPH, i;
  fR(g, 0, 0, W, H, "#f7efd8"); for (i = 0; i < 220; i++) fP(g, rng() * W, rng() * H, "rgba(160,130,80,0.08)");
  fR(g, 5, 5, W - 10, H - 10, "#2e6a4a"); fR(g, 7, 7, W - 14, H - 14, "#d8b860"); fR(g, 9, 9, W - 18, H - 18, "#f7efd8");
  for (var x = 12; x < W - 12; x += 6) { fP(g, x, 8, "#f7efd8"); fP(g, x, H - 9, "#f7efd8"); }
  g.direction = "rtl"; var xr = W - 15, tw = W - 30, FF = "'Geeza Pro','Damascus','Noto Naskh Arabic',serif";
  // يكبّر الخط قد ما تسمح الصفحة (صفحة الفاتحة كبيرة، وآخر صفحة فيها ثلاث سور)
  function layout(fs, draw) {
    var lh = Math.round(fs * 1.55), y = 14 + fs;
    function header(h) { if (draw) { fR(g, 16, y - fs - 1, W - 32, fs + 5, "#2e6a4a"); fR(g, 17, y - fs, W - 34, fs + 3, "#e8d49a"); g.font = "bold " + (fs - 1) + "px " + FF; g.fillStyle = "#24402e"; g.textAlign = "center"; g.fillText(h, W / 2, y); } y += lh + 2; }
    function center(t) { if (draw) { g.font = fs + "px " + FF; g.fillStyle = "#1e1a14"; g.textAlign = "center"; g.fillText(t, W / 2, y); } y += lh; }
    function verses(v, s0) {
      g.font = fs + "px " + FF; var line = "", lines = [];
      v.forEach(function (t, k) { (t + " ﴿" + prArNum(s0 + k) + "﴾").split(" ").forEach(function (wd) { var tt = line ? line + " " + wd : wd; if (g.measureText(tt).width > tw && line) { lines.push(line); line = wd; } else line = tt; }); });
      if (line) lines.push(line);
      lines.forEach(function (l) { if (draw) { g.fillStyle = "#1e1a14"; g.textAlign = "right"; g.fillText(l, xr, y); } y += lh; });
    }
    if (P.h) header(P.h);
    if (P.b) center(P.n == 1 ? P.b + " ﴿" + prArNum(1) + "﴾" : P.b);
    verses(P.v, P.s);
    (P.more || []).forEach(function (m) { y += 2; header(m[0]); center("بسم الله الرحمن الرحيم"); verses(m[1], 1); });
    return y;
  }
  var fs = 11; while (fs > 6 && layout(fs, false) > H - 20) fs -= 0.5;
  layout(fs, true);
  g.textAlign = "center"; g.font = "7px serif"; g.fillStyle = "#5a4a2a"; g.fillText(prArNum(P.n), W / 2, H - 12);
  fR(g, W - 26, 0, 4, 22, "#2e6a4a"); fR(g, W - 26, 22, 2, 3, "#2e6a4a"); fR(g, W - 24, 22, 2, 5, "#2e6a4a"); // شريطة الحفظ
}
function prAlbumPhoto(g, k, x, y, w, h, rng) {
  fR(g, x - 2, y - 2, w + 4, h + 4, "#f8f6f0"); var sky = { sea: "#9ac8e8", cart: "#b8d0e0", eid: "#e8d8b8", school: "#c8d8e8", baby: "#e8dcd0", kids3: "#d8d0c0" }[k] || "#ccc";
  fR(g, x, y, w, h, sky);
  function kid(px, py, s, shirt, hair) { fR(g, px - s, py, s * 2, s * 3, shirt); fEl(g, px, py - s * 0.8, s * 0.9, s, "#c8946a"); fEl(g, px, py - s * 1.4, s, s * 0.5, hair); fR(g, px - s * 0.7, py + s * 3, s * 0.5, s * 1.4, "#3a3a48"); fR(g, px + s * 0.2, py + s * 3, s * 0.5, s * 1.4, "#3a3a48"); }
  if (k == "sea") { fR(g, x, y + h * 0.45, w, h * 0.25, "#3a7ab0"); fR(g, x, y + h * 0.7, w, h * 0.3, "#e8d8a8"); kid(x + w * 0.2, y + h * 0.42, 3, "#e8e8f0", "#1e1a18"); kid(x + w * 0.38, y + h * 0.42, 3, "#2a2a30", "#1e1a18"); kid(x + w * 0.55, y + h * 0.5, 2.4, "#3a6aa8", "#2a2018"); kid(x + w * 0.7, y + h * 0.5, 2.4, "#c8443a", "#2a2018"); kid(x + w * 0.85, y + h * 0.56, 2, "#e8a8c0", "#2a2018"); }
  else if (k == "cart") { fR(g, x, y + h * 0.75, w, h * 0.25, "#8a8a8a"); fR(g, x + w * 0.3, y + h * 0.3, w * 0.55, h * 0.4, "#e8e0d0"); fR(g, x + w * 0.3, y + h * 0.25, w * 0.55, 3, "#c8443a"); fEl(g, x + w * 0.4, y + h * 0.75, 3, 3, "#2a2a30"); fEl(g, x + w * 0.75, y + h * 0.75, 3, 3, "#2a2a30"); kid(x + w * 0.16, y + h * 0.36, 3.2, "#f4f2ea", "#1e1a18"); fR(g, x + w * 0.11, y + h * 0.31, 6, 1.2, "#1e1a18"); }
  else if (k == "kids3") { fR(g, x, y + h * 0.7, w, h * 0.3, "#8a6a4a"); kid(x + w * 0.25, y + h * 0.34, 3.2, "#2a3a5a", "#1e1a18"); kid(x + w * 0.5, y + h * 0.4, 2.8, "#3a8a5a", "#2a2018"); kid(x + w * 0.74, y + h * 0.48, 2.2, "#e8a8c0", "#2a2018"); }
  else if (k == "eid") { fR(g, x, y + h * 0.7, w, h * 0.3, "#a83a3a"); for (var i = 0; i < 9; i++) fEl(g, x + 4 + rng() * (w - 8), y + 3 + rng() * h * 0.3, 1.2, 1.2, ["#d8b860", "#c8443a", "#3a8a5a"][i % 3]); kid(x + w * 0.3, y + h * 0.38, 3, "#f4f2ea", "#1e1a18"); kid(x + w * 0.55, y + h * 0.44, 2.6, "#2a3a5a", "#2a2018"); kid(x + w * 0.78, y + h * 0.5, 2, "#e8c8d8", "#2a2018"); }
  else if (k == "school") { fR(g, x, y + h * 0.65, w, h * 0.35, "#a8a8a0"); fR(g, x + w * 0.55, y + h * 0.1, w * 0.4, h * 0.55, "#c8a878"); kid(x + w * 0.3, y + h * 0.38, 3.2, "#f4f2ea", "#1e1a18"); fR(g, x + w * 0.3 + 3, y + h * 0.4, 3, 6, "#3a5a8a"); }
  else { fEl(g, x + w * 0.5, y + h * 0.5, w * 0.3, h * 0.35, "#1e1e22"); fEl(g, x + w * 0.5, y + h * 0.28, w * 0.13, h * 0.17, "#c8946a"); fEl(g, x + w * 0.5, y + h * 0.22, w * 0.2, h * 0.16, "#e8d8bc"); fEl(g, x + w * 0.42, y + h * 0.62, w * 0.14, h * 0.12, "#f4e8e0"); fEl(g, x + w * 0.42, y + h * 0.58, 3, 3, "#d8a882"); }
  g.save(); g.globalAlpha = 0.12; fR(g, x, y, w, h, "#c8a050"); g.restore(); // لون الصور القديمة
}
var _fuPaperBgR3 = fuPaperBg;
fuPaperBg = function (g, id, p) {
  var d = PKDEF[id], T = d && PR_TXT[d.item]; if (!T) { _fuPaperBgR3(g, id, p); return; }
  var W = FUPW, H = FUPH, rng = mul(hs(id) + p * 31), np = T.p.length, i;
  g.direction = "rtl"; g.textAlign = "right";
  if (T.bg == "quran") { prQuranPage(g, T.p[Math.min(p, np - 1)], rng); return; }
  if (T.bg == "lined" || T.bg == "receipt") {
    var base = T.bg == "receipt" ? "#f6f4ee" : "#fbfaf4"; fR(g, 0, 0, W, H, base); for (i = 0; i < 160; i++) fP(g, rng() * W, rng() * H, shade(base, -0.03));
    if (T.bg == "receipt") { var rw = 96, rx = (W - rw) / 2; fR(g, 0, 0, W, H, "#4a3a2a"); fR(g, rx, 6, rw, H - 12, "#f6f4ee"); for (i = rx; i < rx + rw; i += 4) { fP(g, i, H - 7, "#4a3a2a"); fP(g, i + 1, H - 6, "#4a3a2a"); } g.fillStyle = "#4a4a52"; T.p[0].forEach(function (t, j) { var yy = 20 + j * 11; if (t == "-") { for (var dx = rx + 4; dx < rx + rw - 4; dx += 3) fP(g, dx, yy - 3, "#8a8a92"); return; } var q = t.split("|"); g.font = (j < 2 ? "bold " : "") + "7px -apple-system,sans-serif"; if (q.length > 1) { g.textAlign = "right"; g.direction = "rtl"; g.fillText(q[0], rx + rw - 5, yy); g.textAlign = "left"; g.direction = "ltr"; g.font = "7px monospace"; g.fillText(q[1], rx + 5, yy); } else { g.textAlign = "center"; g.direction = "rtl"; g.fillText(t, rx + rw / 2, yy); } }); g.save(); g.globalAlpha = 0.25; fR(g, rx, 60, rw, 30, "#e8e0c0"); g.restore(); return; }
    for (var y = 22; y < H - 6; y += 9) fR(g, 6, y, W - 12, 1, "#b8d0e8"); fR(g, W - 18, 0, 1, H, "#e8a0a0");
    g.font = "7px -apple-system,sans-serif"; g.fillStyle = "#8a8ca0"; g.fillText("صفحة " + (p + 1), W - 22, 14);
    if (p < np) { g.font = (T.hand ? "italic " : "") + "7.5px -apple-system,sans-serif"; g.fillStyle = T.ink; var yy = 29; T.p[p].forEach(function (t, j) { if (j == 0 && p == 0) { g.font = "bold 8px -apple-system,sans-serif"; } yy = prWrap(g, t, W - 22, yy, W - 34, 9); g.font = (T.hand ? "italic " : "") + "7.5px -apple-system,sans-serif"; }); }
    return;
  }
  // كتاب أو مجلة أو ألبوم: الصفحة 0 غلاف داخلي
  var mag = T.bg == "mag", alb = T.bg == "album", base2 = alb ? "#2a2420" : (mag ? "#fbfaf8" : "#f6efdc");
  fR(g, 0, 0, W, H, base2); for (i = 0; i < 160; i++) fP(g, rng() * W, rng() * H, shade(base2, alb ? 0.05 : -0.03));
  if (p == 0) { g.textAlign = "center"; g.fillStyle = alb ? "#e8d8b0" : "#3a3024"; g.font = "bold 12px -apple-system,sans-serif"; prWrap2(g, T.t, W / 2, 80, W - 30, 15); if (T.a) { g.font = "8px -apple-system,sans-serif"; g.fillText(T.a, W / 2, 112); } fR(g, 40, 120, 70, 1, alb ? "#c8a050" : "#8a7a5a"); return; }
  var q = T.p[p - 1]; if (!q) return;
  if (alb) { q.forEach(function (ph, j) { var x = 22, y = 16 + j * 98, w = W - 44, h = 66; prAlbumPhoto(g, ph[0], x, y, w, h, rng); g.textAlign = "center"; g.font = "italic 7.5px -apple-system,sans-serif"; g.fillStyle = "#e8e0c8"; g.fillText(ph[1], W / 2, y + h + 13); }); return; }
  if (mag) { fR(g, 0, 0, W, 14, "#c84a7a"); g.textAlign = "center"; g.font = "bold 7px -apple-system,sans-serif"; g.fillStyle = "#fff"; g.fillText(T.t, W / 2, 10); if (p == 1) { g.strokeStyle = "#3a3a48"; g.lineWidth = 1; g.beginPath(); g.moveTo(60, 120); g.lineTo(52, 196); g.lineTo(98, 196); g.lineTo(90, 120); g.lineTo(84, 112); g.lineTo(66, 112); g.closePath(); g.stroke(); g.setLineDash([2, 2]); g.beginPath(); g.moveTo(75, 112); g.lineTo(75, 196); g.stroke(); g.setLineDash([]); } }
  g.textAlign = "right"; g.fillStyle = "#3a3024"; var y2 = mag ? 30 : 24;
  q.forEach(function (t, j) { g.font = j == 0 ? "bold 9px -apple-system,sans-serif" : "8px -apple-system,sans-serif"; y2 = prWrap(g, t, W - 14, y2, W - 28, 11); if (j == 0) y2 += 3; });
  if (T.notes && T.notes[p - 1]) { g.font = "italic 7px -apple-system,sans-serif"; g.fillStyle = "rgba(90,90,96,0.75)"; prWrap(g, T.notes[p - 1], W - 14, Math.max(y2 + 8, H - 26), W - 28, 9); }
  g.textAlign = "center"; g.font = "7px serif"; g.fillStyle = "#8a7a5a"; g.fillText(String(p), W / 2, H - 6);
};
function prWrap2(g, t, xc, y, w, lh) { var words = String(t).split(" "), line = "", L = []; words.forEach(function (wd) { var tt = line ? line + " " + wd : wd; if (g.measureText(tt).width > w && line) { L.push(line); line = wd; } else line = tt; }); if (line) L.push(line); L.forEach(function (l, i) { g.fillText(l, xc, y + i * lh); }); }
// الكتب الجديدة (رف الزاوية الشمالية الغربية)
PR.books = [].concat(
  fuIt("pr_bk_riyad", "book", "كتاب: رياض الصالحين (كريم)", "#2a4a3a", 1, { c2: "#d8b860", info: "مجلد أخضر بحروف ذهبية. كريم يقرا منه باب كل ليلة." }),
  fuIt("pr_bk_hisn", "book", "كتيب: حصن المسلم", "#3a6a8a", 1, { c2: "#f4f2ea", info: "كتيب أذكار صغير، أطرافه منحنية من الاستعمال." }),
  fuIt("pr_bk_cook", "book", "كتاب طبخ: أطباق بيتية شامية (ليلى)", "#c86a3a", 1, { c2: "#f4e8d0", info: "عليه بقع زيت. فيه وصفة الفلافل اللي يمشي عليها كريم." }),
  fuIt("pr_bk_sew", "book", "مجلة خياطة وتفصيل (ليلى)", "#c84a7a", 1, { c2: "#f4f2ea", info: "عدد قديم فيه باترونات وجدول مقاسات. ليلى تعلّم عليه بقلم رصاص." }),
  fuIt("pr_bk_album", "book", "ألبوم صور العيلة", "#6a3a2a", 1, { c2: "#c8a050", info: "ألبوم مخمل بني. صور العيال وهم صغار وعربة الفلافل." }),
  fuIt("pr_bk_bills", "book", "ملف فواتير البيت (ليلى)", "#3a4a6a", 1, { c2: "#e8e8e0", info: "ملف بلاستيك فيه فواتير الكهربا والغاز، مرتبة بالشهر." }));
fuCt("prBook", "رف كتب الوالدين", [["الرف العلوي", null, PR.books.slice(0, 2), 8], ["الرف الأوسط", null, PR.books.slice(2, 5), 8], ["الرف السفلي", null, PR.books.slice(5), 8]]); FUC.prBook.cap = 9;
fuAdd({ id: "prBook", kind: "prshelf", n: "رف كتب صغير (الزاوية الشمالية الغربية)", f: 1, x: 10.6, y: 150.6, w: 12, d: 4.6, H: 13, ct: "prBook" });
// ======================================================================
// ---- غرفة الوالدين (الجولة 3): الترتيب الجديد ----
//   السرير راسه على الجدار الشمالي ورجوله للجنوب والكمودينو على جنبيه (مثل اللوربوك)،
//   كرسي كريم بالزاوية الجنوبية الغربية مايل -45° ووجهه للشمال الشرقي، والخزانة على الجدار الجنوبي (مثل اللوربوك)،
//   ركن الخياطة على الجدار الجنوبي، رف كتب، سلة غسيل، لوحة خط فوق السرير، وصورة العرس بإطار خشب بسيط.
// ======================================================================
FUS.v9 = 1; FUS.hmpO = 0;
// ---------- سلة الغسيل (هدوم وسخة فعلًا: تتغسل بالغسالة تحت) ----------
PR.hamp = [].concat(
  fuIt("pk_wshirt", "shirt", "قميص شغل كريم (ريحة زيت قلي)", "#e8e4d8", 1, { c2: "#a89a7a", info: "قميص كريم اللي يلبسه على العربة. فيه بقع زيت عند البطن." }),
  fuIt("pl_hdress", "dress", "جلابية بيت ليلى", "#5a7a9a", 1, { c2: "#e8d8b0", info: "جلابية قطن تلبسها ليلى بالبيت." }),
  fuIt("pk_sweat", "ftowel", "منشفة عرق كريم", "#f4f2ea", 1, { c2: "#c8443a", info: "منشفة صغيرة يمسح فيها عرقه قدام القلاية." }));
var PR_DIRTY = { "pk_wshirt#1": 0.7, "pl_hdress#1": 0.5, "pk_sweat#1": 0.8 };
function prDirtyInit() { Object.keys(PR_DIRTY).forEach(function (id) { var s = fuSt(id); if (s.dirt == null) s.dirt = PR_DIRTY[id]; }); }
prDirtyInit();
fuCt("prHamp", "سلة الغسيل", [["داخل السلة", null, PR.hamp, 12]]); FUC.prHamp.cap = 14;
fuAdd({ id: "prHamp", kind: "hamper", n: "سلة غسيل خوص بغطا", f: 1, x: 70.6, y: 151, w: 6.4, d: 6, H: 7, ct: "prHamp" });

// ---------- الرسامات ----------
// السرير المنحوت: راسه شمال. القطعة: [الظهر المنحوت | سطح المرتبة | واجهة الرجول]
function prBedN(o, g, rng, mode) {
  var W = o.w * FR, D = o.d * FR, HH = o.H * FR, P = o.pad[2] * FR, c = FUC[o.ct], wd = o.wc || "#5a3420", sheet = o.sheet || "#e8dcc0";
  var pil = c.s[0].slots.filter(function (z) { return z; }), duv = c.s[1].slots[0], foot = c.s[2].slots[0], occ = fuOcc(o), cov = occ.some(function (q) { return q.cov; });
  var DT = P + 26; // حد اللحاف (تحت الكتوف)
  function duvet(withLumps) {
    if (!duv) return; var dc = fuCol(duv), d2 = fuCol2(duv), dk = shade(dc, -0.22), lt = shade(dc, 0.12);
    fR(g, 0, DT, W, P + D - DT, dc); fR(g, 0, DT, W, 5, lt); fR(g, 0, DT + 5, W, 1, dk); // الطية فوق
    for (var x = 6; x < W - 4; x += 10) for (var y = DT + 12; y < P + D - 2; y += 10) { fP(g, x, y, d2); fP(g, x - 2, y + 2, d2); fP(g, x + 2, y + 2, d2); fP(g, x, y + 4, d2); fP(g, x, y + 2, shade(d2, 0.2)); } // تطريز معيّن
    fR(g, 3, DT + 8, W - 6, 1, d2); fR(g, 3, P + D - 4, W - 6, 1, d2); fR(g, 0, DT, 2, P + D - DT, dk); fR(g, W - 2, DT, 2, P + D - DT, dk);
    if (withLumps) occ.forEach(function (q) { if (!q.cov) return; var cx = prSpotX(o, q, occ.length) * FR; fEl(g, cx, DT + 26, 9, 22, shade(dc, 0.07)); fEl(g, cx + 2, DT + 28, 6, 18, dc); });
    fR(g, 0, P + D, W, 7, shade(dc, -0.1)); for (var x2 = 3; x2 < W; x2 += 6) fP(g, x2, P + D + 3, d2); fR(g, 0, P + D + 6, W, 1, dk); // اللحاف نازل من قدام
  }
  if (mode == "over") { duvet(true); return; }
  // الظهر المنحوت (جوز غامق): قوس بالنص، عمودين بكور، وردة محفورة
  for (var x = 0; x < W; x++) {
    var post = x < 4 || x >= W - 4, top = post ? 1 : Math.round(4 + 7 * (1 - Math.sin(Math.PI * x / W)));
    fR(g, x, top, 1, P + 3 - top, post ? shade(wd, -0.1) : wd);
    fP(g, x, top, shade(wd, 0.35));
    if (!post && x > 7 && x < W - 7) { var it = top + 4; fR(g, x, it, 1, P - 3 - it, shade(wd, -0.22)); if ((x + (rng() * 3 | 0)) % 5 == 0) fR(g, x, it + 2, 1, P - 8 - it, shade(wd, -0.3)); }
  }
  fEl(g, 2, 1, 2.4, 2, shade(wd, 0.2)); fEl(g, W - 2, 1, 2.4, 2, shade(wd, 0.2));
  var rx = W / 2, ry = P / 2 + 3; fEl(g, rx, ry, 9, 7, shade(wd, 0.12)); fEl(g, rx, ry, 7, 5, shade(wd, -0.05)); for (var a = 0; a < 6.28; a += 0.785) fEl(g, rx + Math.cos(a) * 5, ry + Math.sin(a) * 3.6, 1.6, 1.3, shade(wd, 0.3)); fEl(g, rx, ry, 1.8, 1.6, shade(wd, 0.45));
  [[16, ry], [W - 16, ry]].forEach(function (p) { fLine(g, p[0] - 5, p[1] + 2, p[0], p[1] - 2, shade(wd, 0.25)); fLine(g, p[0], p[1] - 2, p[0] + 5, p[1] + 2, shade(wd, 0.25)); fP(g, p[0], p[1] + 1, shade(wd, 0.4)); });
  fR(g, 0, P + 1, W, 2, shade(wd, -0.35));
  // إطار السرير والمرتبة والشرشف البيج
  fWood(g, 0, P + 2, 3, D - 2, shade(wd, 0.08), rng); fWood(g, W - 3, P + 2, 3, D - 2, shade(wd, 0.08), rng);
  fR(g, 3, P + 2, W - 6, D - 2, sheet); for (var i = 0; i < 90; i++) fP(g, 3 + rng() * (W - 6), P + 2 + rng() * (D - 2), shade(sheet, -0.04));
  fLine(g, 8, P + 40, 22, P + 52, shade(sheet, -0.07)); fLine(g, W - 10, P + 30, W - 26, P + 46, shade(sheet, -0.07));
  // المخدات
  pil.slice(0, 2).forEach(function (id, j) { var pc = fuCol(id), px = j ? W / 2 + 2 : 5, pw = W / 2 - 7; fR(g, px, P + 4, pw, 13, shade(pc, -0.14)); fR(g, px + 1, P + 3, pw - 2, 12, pc); fR(g, px + 2, P + 4, pw - 4, 2, shade(pc, 0.12)); fR(g, px + 3, P + 13, pw - 6, 1, shade(pc, -0.08)); fR(g, px + pw / 2, P + 5, 1, 8, shade(pc, -0.05)); });
  if (duv && !cov) duvet(false);
  if (foot) { var fc = fuCol(foot); fR(g, 2, P + D - 16, W - 4, 11, fc); fR(g, 2, P + D - 16, W - 4, 2, shade(fc, 0.15)); fR(g, 2, P + D - 6, W - 4, 1, shade(fc, -0.25)); }
  // واجهة الرجول: جنب المرتبة + لوح خشب منحوت واطي + رجول
  if (!(duv && !cov)) { fR(g, 3, P + D, W - 6, 6, shade(sheet, -0.1)); fR(g, 3, P + D, W - 6, 1, shade(sheet, 0.08)); }
  fWood(g, 0, P + D + 6, W, HH - 9, wd, rng); fR(g, 0, P + D + 6, W, 1, shade(wd, 0.3)); fR(g, 6, P + D + 9, W - 12, 1, shade(wd, -0.3)); fR(g, 6, P + D + HH - 6, W - 12, 1, shade(wd, -0.3));
  fEl(g, W / 2, P + D + 6 + (HH - 9) / 2, 5, 2, shade(wd, 0.2)); fR(g, 0, P + D + 6, 4, HH - 6, shade(wd, -0.08)); fR(g, W - 4, P + D + 6, 4, HH - 6, shade(wd, -0.08));
  fR(g, 0, P + D + HH - 3, 4, 3, shade(wd, -0.3)); fR(g, W - 4, P + D + HH - 3, 4, 3, shade(wd, -0.3));
}
function prSpotX(o, q, n) { return n > 1 ? o.w / 2 + (q.spot ? 4.3 : -4.3) : o.w / 2; }
var PR_SLR = {};
function prSlRot(sc) { var k = sc._rk || (sc._rk = "r" + Math.random()); if (PR_SLR[k]) return PR_SLR[k]; var c = mk(sc.height, sc.width), g = c.getContext("2d"); g.imageSmoothingEnabled = false; g.translate(c.width, 0); g.rotate(Math.PI / 2); g.drawImage(sc, 0, 0); return (PR_SLR[k] = c); }
var _fuBedPlaceR3 = fuBedPlace;
fuBedPlace = function (o) {
  if (!o || o.head != "N") return _fuBedPlaceR3(o);
  var occ = fuOcc(o), bx = fuBX(o), by = fuBY(o);
  occ.forEach(function (q) { q.e.x = bx + o.x + prSpotX(o, q, occ.length); q.e.y = by + o.y + 7; q.e.dir = "S"; });
  fuClearCache(o.id);
};
// ---------- كرسي كريم: مخمل عنابي بظهر عالي وأجنحة وأزرار وأيادي ملفوفة ورجول جوز منحوتة ----------
//   كل بكسل يتحسب من اتجاه الكرسي: f للأمام (الشمال الشرقي)، s للجنب (الجنوب الشرقي). القطعة "front" (الظهر واليد الجنوبية) تنرسم بعد اللي جالس.
function prPaintWing(o, g, part) {
  var S = o.w * FR, LIFT = o.H * FR, fab = "#6e2830", fd = shade(fab, -0.24), fl = shade(fab, 0.17), wd = "#4a2a18", br = "#c8a050", Hh = S * 0.36, front = part == "front";
  function at(f, s, dy) {
    if (dy == 0) return !front && Math.abs(f) <= Hh + 1.5 && Math.abs(s) <= Hh + 1.5 ? "rgba(0,0,0,0.24)" : null;
    if (Math.abs(f) > Hh || Math.abs(s) > Hh) return null;
    var isBack = f < -Hh + 4.5, isSE = !isBack && s > Hh - 4.5, isNW = !isBack && s < -(Hh - 4.5), af = Math.abs(f), as = Math.abs(s);
    if (dy <= 5) { if (front) return null; var leg = Math.abs(af - Hh + 1.3) < 1.3 && Math.abs(as - Hh + 1.3) < 1.3; return leg ? (dy == 5 ? shade(wd, 0.25) : (dy == 1 ? shade(wd, -0.25) : (dy == 3 ? shade(wd, 0.14) : wd))) : null; }
    if (dy <= 7) { if (front) return null; return dy == 7 ? fd : shade(fd, -0.15); } // التنورة تحت
    if (!isBack && !isSE && !isNW) { if (front || dy > 10) return null; if (dy < 10) return fab; var edge = f > Hh - 1.2 || as > Hh - 5.5 || f < -Hh + 5.5; return edge ? fd : ((Math.round(f + s * 0.3) % 7 == 0) ? fl : shade(fab, 0.06)); } // المقعد
    if (isSE || isNW) {
      if (front != isSE) return null;
      if (dy <= 14) { if (dy == 14) return as > Hh - 1.3 ? fl : shade(fab, 0.1); if (f > Hh - 1.6) return fd; if (dy == 9 && as > Hh - 0.9 && Math.round(f) % 3 == 0) return br; return as > Hh - 1 ? fd : fab; } // اليد الملفوفة
      if (dy <= 26 && f < -Hh + 4.5 + (26 - dy) * 0.45) return dy == 26 || f > -Hh + 3.5 + (26 - dy) * 0.45 ? fl : (as > Hh - 1 ? fd : fab); // الجناح
      return null;
    }
    // الظهر
    if (!front) return null;
    var topD = 31 - Math.pow(s / Hh, 2) * 5; if (dy > topD) return null;
    if (dy > topD - 1) return fl;
    if (f < -Hh + 1.6) { if (dy == 9 && Math.round(s) % 3 == 0) return br; return Math.round(s + 99) % 6 == 0 ? shade(fd, -0.08) : fd; }
    if (f > -Hh + 3) { if (dy % 5 == 2 && Math.abs(Math.round(s)) % 6 == 3) return shade(fab, -0.42); if ((dy + Math.abs(Math.round(s))) % 6 == 5) return shade(fab, -0.1); return fab; } // أزرار الكابيتونيه
    return shade(fab, -0.05);
  }
  for (var dy = 0; dy <= 32; dy++) for (var py = 0; py < S; py++) for (var px = 0; px < S; px++) {
    var gx = px - S / 2 + 0.5, gy = py - S / 2 + 0.5, f = (gx - gy) * 0.7071, s = (gx + gy) * 0.7071, c = at(f, s, dy); if (c) fP(g, px, py + LIFT - dy, c);
  }
}
// ---------- الخزانة على الجدار الجنوبي: تبان من ورا (لوح خلفي + سطح + ظهر المراية فوقها) ----------
function prPaintWardBack(o, g, rng) {
  var W = o.w * FR, D = o.d * FR, HH = o.H * FR, T = 12, wd = "#5a3420", ply = "#8a6a48";
  fR(g, W / 2 - 22, 0, 44, T + 2, "#3a2a1e"); fR(g, W / 2 - 22, 0, 44, 1, shade(wd, 0.3)); fR(g, W / 2 - 22, 0, 2, T + 2, wd); fR(g, W / 2 + 20, 0, 2, T + 2, wd); fR(g, W / 2 - 8, 4, 16, 1, "#9a9ea6"); // ظهر المراية
  fWood(g, 0, T, W, D, shade(wd, 0.12), rng); fR(g, 0, T, W, 1, shade(wd, 0.35)); fR(g, 0, T + D - 2, W, 2, shade(wd, -0.2));
  fR(g, 0, T + D, W, HH, ply); for (var i = 0; i < 260; i++) fP(g, rng() * W, T + D + rng() * HH, shade(ply, rng() < 0.5 ? -0.06 : 0.05));
  [W / 3, 2 * W / 3].forEach(function (x) { fR(g, x, T + D, 1, HH, shade(ply, -0.25)); });
  for (var y = T + D + 4; y < T + D + HH - 4; y += 8) { fP(g, 2, y, "#4a4a50"); fP(g, W - 3, y, "#4a4a50"); }
  fR(g, 0, T + D, 2, HH, wd); fR(g, W - 2, T + D, 2, HH, wd); fR(g, 0, T + D + HH - 5, W, 5, shade(wd, -0.2)); fR(g, 6, T + D + 10, 26, 8, "#e8e0c8"); fR(g, 8, T + D + 12, 18, 1, "#8a8a8a"); fR(g, 8, T + D + 15, 12, 1, "#8a8a8a"); // ملصق المصنع
}
// ---------- كرسي الخياطة: قدام الطاولة، وجهه للجنوب (للجدار) ----------
function prPaintSChair(o, g, rng) {
  // كرسي خشب بظهر منجّد (مخمل أحمر بأزرار) ومقعد منجّد بحافة خشب. الظهر شمال (ورا ستيفن) لأنه يقعد وجهه للطاولة
  var W = o.w * FR, D = o.d * FR, HH = o.H * FR, fr = o.frame || "#5a3a22", col = o.col || "#a8282a", st = HH - 18, fl = shade(fr, 0.25);
  fR(g, 3, st - 18, 3, 20, fr); fR(g, W - 6, st - 18, 3, 20, fr); fR(g, 3, st - 18, 1, 20, fl); fEl(g, 4.5, st - 19, 2, 1.6, fl); fEl(g, W - 4.5, st - 19, 2, 1.6, fl); // عمودين الظهر بكور
  fR(g, 3, st - 17, W - 6, 3, fr); fR(g, 3, st - 17, W - 6, 1, fl); fR(g, 3, st - 4, W - 6, 2, fr); // الإطار فوق وتحت
  fR(g, 6, st - 14, W - 12, 10, col); fR(g, 6, st - 14, W - 12, 1, shade(col, 0.25)); fR(g, 6, st - 5, W - 12, 1, shade(col, -0.3));
  [[W / 2, st - 11], [W / 2 - 4, st - 8], [W / 2 + 4, st - 8]].forEach(function (p) { fP(g, p[0], p[1], shade(col, -0.45)); fP(g, p[0], p[1] - 1, shade(col, 0.2)); });
  fR(g, 1, st - 1, W - 2, D + 1, fr); fR(g, 1, st - 1, W - 2, 1, fl); // إطار المقعد
  fR(g, 3, st + 1, W - 6, D - 3, col); fR(g, 3, st + 1, W - 6, 2, shade(col, 0.2)); fR(g, 3, st + D - 3, W - 6, 1, shade(col, -0.25)); fEl(g, W / 2, st + D / 2, W / 2 - 5, D / 2 - 4, shade(col, 0.06));
  fR(g, 1, st + D, W - 2, 3, shade(fr, -0.1)); fR(g, 1, st + D, W - 2, 1, fl);
  fR(g, 2, st + D + 3, 3, HH - st - 3, fr); fR(g, W - 5, st + D + 3, 3, HH - st - 3, fr); fR(g, 2, st + D + 3, 1, HH - st - 3, fl); fR(g, 5, st + D + 12, W - 10, 1, shade(fr, -0.2));
}
// ---------- رف الكتب ----------
function prPaintShelf(o, g, rng) {
  var W = o.w * FR, D = o.d * FR, HH = o.H * FR, wd = "#5a3420";
  fWood(g, 0, 0, W, D, shade(wd, 0.14), rng); fR(g, 0, 0, W, 1, shade(wd, 0.35));
  fWood(g, 0, D, W, HH, wd, rng); var rows = 3, ih = (HH - 6) / rows;
  for (var r = 0; r < rows; r++) {
    var y0 = D + 2 + r * ih, base = y0 + ih - 2; fR(g, 3, y0, W - 6, ih - 2, "#24140a");
    var x = 4; FUC.prBook.s[r].slots.forEach(function (id) { if (!id || x > W - 8) return; var j = hs(id), k = fuIK(id), bw = k == "book" || k == "notebook" ? 3 + j % 2 : 5, bh = Math.min(ih - 4, 9 + j % 4), cc = fuCol(id); fR(g, x, base - bh, bw, bh, cc); fR(g, x, base - bh + 2, bw, 1, fuCol2(id)); fR(g, x + bw - 1, base - bh, 1, bh, shade(cc, -0.3)); x += bw + 1; });
    fR(g, 2, base, W - 4, 2, shade(wd, 0.2)); fR(g, 2, base, W - 4, 1, shade(wd, 0.4));
  }
  fR(g, 0, D, 3, HH, shade(wd, -0.1)); fR(g, W - 3, D, 3, HH, shade(wd, -0.2)); fR(g, 0, D + HH - 2, W, 2, shade(wd, -0.35));
}
function prBgShelf(g, S, C, rng) { fWood(g, 0, 0, S.W, S.H, "#5a3420", rng); [10, 74, 138].forEach(function (y) { fR(g, 10, y, S.W - 20, 56, "#24140a"); fR(g, 8, y + 56, S.W - 16, 6, "#7a4a2a"); fR(g, 8, y + 56, S.W - 16, 1, "#a8784a"); }); }
// ---------- سلة الغسيل: خوص مجدول بغطا ----------
function prPaintHamp(o, g, rng) {
  // سلة خوص مستطيلة بزوايا مدورة: سطح (غطا) + واجهة مجدولة + مقبضين
  var W = o.w * FR, D = o.d * FR, HH = o.H * FR, w1 = "#c8a46a", w2 = "#a8844a", w3 = "#8a6a38";
  fR(g, 1, D, W - 2, HH, w2);
  for (var y = D; y < D + HH; y += 3) for (var x = 1; x < W - 1; x += 4) { var off = ((y - D) / 3) % 2 ? 2 : 0; fR(g, x + off, y, 3, 2, w1); fP(g, x + off + 1, y, shade(w1, 0.15)); }
  fR(g, 1, D, W - 2, 2, w3); fR(g, 1, D + HH - 2, W - 2, 2, w3); fR(g, 1, D, 1, HH, shade(w2, -0.25)); fR(g, W - 2, D, 1, HH, shade(w2, -0.3));
  fR(g, 3, D + 4, 4, 2, w3); fR(g, W - 7, D + 4, 4, 2, w3);
  if (FUS.hmpO) {
    fR(g, 1, 2, W - 2, D - 2, w3); fR(g, 3, 3, W - 6, D - 4, "#2a1e10");
    FUC.prHamp.s[0].slots.filter(function (z) { return z; }).slice(0, 4).forEach(function (id, i) { var c = fuCol(id); fEl(g, 7 + (i % 2) * 11, 7 + Math.floor(i / 2) * 7, 6, 3.4, c); fEl(g, 7 + (i % 2) * 11, 6 + Math.floor(i / 2) * 7, 4, 1.6, shade(c, 0.12)); });
    fR(g, 0, -6, W, 5, w1); fR(g, 0, -6, W, 1, shade(w1, 0.25)); fR(g, 0, -2, W, 1, w3); // الغطا مرفوع ومسنود
  } else {
    fR(g, 0, 0, W, D + 1, w1); for (var yy = 2; yy < D; yy += 3) for (var xx = 2; xx < W - 2; xx += 4) fR(g, xx + ((yy / 3) % 2 ? 2 : 0), yy, 2, 1, w2);
    fR(g, 0, 0, W, 1, shade(w1, 0.3)); fR(g, 0, D, W, 1, w3); fR(g, W / 2 - 3, D / 2 - 1, 6, 2, w3);
  }
}
function prBgHamp(g, S, C, rng) { fR(g, 0, 0, S.W, S.H, "#e8dcc0"); fEl(g, S.W / 2, S.H / 2 + 10, S.W / 2 - 10, S.H / 2 - 16, "#a8844a"); fEl(g, S.W / 2, S.H / 2 + 6, S.W / 2 - 16, S.H / 2 - 22, FUS.hmpO ? "#3a2a18" : "#c8a46a"); if (!FUS.hmpO) { fuHit(10, 10, S.W - 20, S.H - 20, { act: "hmpO" }); fuLabel(g, "الغطا (انقر يفتح)", S.W / 2, S.H - 6, "#5a4a3a"); } else { fR(g, S.W - 46, 6, 40, 14, "#c8a46a"); fuHit(S.W - 48, 4, 44, 18, { act: "hmpO" }); fuLabel(g, "سكّر", S.W - 26, 16, "#3a2a18"); } }
// ---------- لوحة الخط: «وجعل بينكم مودة ورحمة» (الروم 21) بخيط ذهبي على مخمل أخضر ----------
function prPaintCalli(o, g) {
  var W = o.w * FR, D = o.d * FR; fR(g, 0, 0, W, D, "#4a2a18"); fR(g, 1, 1, W - 2, D - 2, "#7a4a2a"); fR(g, 3, 3, W - 6, D - 6, "#1e3a2e");
  g.textAlign = "center"; g.direction = "rtl"; g.fillStyle = "#d8b860"; g.font = "bold 7px 'Geeza Pro','Damascus',serif"; g.fillText("وجعل بينكم مودة ورحمة", W / 2, D - 4.5);
  fP(g, 5, D / 2, "#d8b860"); fP(g, W - 6, D / 2, "#d8b860"); fR(g, 3, 3, W - 6, 1, "rgba(255,255,255,0.08)");
}
// ---------- صورة العرس (إطار خشب بسيط مثل اللوربوك): كريم ببدلة وشنب كثيف، وليلى بفستان أبيض مطرز وحجاب أبيض ----------
function prPaintWed(g, W, D, v) {
  fR(g, 0, 0, W, D, "#6a4a2e"); fR(g, 1, 1, W - 2, D - 2, "#8a6440"); fR(g, 3, 3, W - 6, D - 6, "#4a3220"); fR(g, 4, 4, W - 8, D - 8, "#efe8da");
  var x0 = 6, y0 = 6, w = W - 12, h = D - 12; for (var y = 0; y < h; y++) fR(g, x0, y0 + y, w, 1, shade("#8a9aa8", -y / h * 0.35));
  fR(g, x0, y0 + h - 4, w, 4, "#5a5048"); if (v) fEl(g, x0 + w / 2, y0 + 3, w / 2 - 2, 4, "#c8b890"); // قوس قاعة الحفلة (صورة الممر)
  var kx = x0 + w * 0.33, lx = x0 + w * 0.67, fy = y0 + h - 2;
  // كريم
  fR(g, kx - 4, fy - 15, 8, 15, "#1e1e24"); fR(g, kx - 1, fy - 15, 2, 5, "#f4f2ea"); fR(g, kx - 0.5, fy - 14, 1, 4, "#2a2a30"); fR(g, kx - 5, fy - 13, 2, 9, "#1e1e24"); fR(g, kx + 3, fy - 13, 2, 9, "#1e1e24");
  fEl(g, kx, fy - 18, 2.6, 3.2, "#c48c62"); fEl(g, kx, fy - 21, 3, 1.6, "#141214"); fR(g, kx - 2.4, fy - 17.5, 4.8, 1.2, "#141214"); fP(g, kx - 1, fy - 19, "#2a1a10"); fP(g, kx + 1, fy - 19, "#2a1a10");
  // ليلى
  g.fillStyle = "#f8f6f0"; g.beginPath(); g.moveTo(lx - 3, fy - 15); g.lineTo(lx + 3, fy - 15); g.lineTo(lx + 7, fy); g.lineTo(lx - 7, fy); g.closePath(); g.fill();
  for (var i = 0; i < 7; i++) fP(g, lx - 5 + i * 1.7, fy - 2 - (i % 2), "#d8b860"); fP(g, lx, fy - 12, "#d8b860"); fP(g, lx - 1, fy - 9, "#d8b860"); fP(g, lx + 1, fy - 9, "#d8b860");
  fEl(g, lx, fy - 19, 3.6, 4.2, "#fbfaf6"); fEl(g, lx, fy - 18.6, 2, 2.4, "#d8a882"); fP(g, lx - 1, fy - 19, "#2a1a10"); fP(g, lx + 1, fy - 19, "#2a1a10"); fP(g, lx, fy - 17.4, "#c87a7a");
  fEl(g, lx - 2, fy - 9, 2.4, 2, "#c84a5a"); fP(g, lx - 3, fy - 10, "#e88a9a"); fP(g, lx - 1, fy - 8, "#3a7a3a"); // الورد
  fR(g, kx + 4, fy - 11, lx - kx - 6, 1.4, "#1e1e24"); // ماسكين ايدين بعض
  g.save(); g.globalAlpha = 0.1; fR(g, x0, y0, w, h, "#c8a050"); g.restore();
  fLine(g, x0 + 2, y0 + 6, x0 + 7, y0 + 1, "rgba(255,255,255,0.55)"); // لمعة الزجاج
}
lvPaintPhoto = function (o, g) { prPaintWed(g, o.w * FR, o.d * FR, 1); };

// ---------- الرسم بالعالم ----------
var _fuDrawRaw0R3 = fuDrawRaw0;
fuDrawRaw0 = function (o) {
  var bx = fuBX(o), by = fuBY(o), c = null, x = bx + o.x - o.pad[0], y = by + o.y - o.H - o.pad[2], sh = true;
  if (o.kind == "bed" && o.head == "N") {
    var sig = fuBedSig(o), occ = fuOcc(o), anyCov = occ.some(function (q) { return q.cov; }), hU = o.d + o.H + o.pad[2];
    ctx.fillStyle = "rgba(0,0,0,0.16)"; ctx.fillRect(bx + o.x - 1.2, by + o.y + 0.6, o.w, o.d);
    fuBlit(fuSprite(o, "Nb" + sig, function (g, r) { prBedN(o, g, r, "base"); }, o.w, hU), x, y);
    var drawQ = function (q) { var e = q.e; if (!e.pal) e.pal = chPal(e.name); var s0 = fuSleeper(e.pal, q.how, e.asleep, false), sc = prSlRot(s0), uw = s0.uW || 13, uh = s0.uH || 7, sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; ctx.drawImage(sc, bx + o.x + prSpotX(o, q, occ.length) - uh / 2, by + o.y - o.H + 0.7 + (s0.uX || 0), uh, uw); ctx.imageSmoothingEnabled = sm; };
    occ.forEach(function (q) { if (q.cov || !anyCov) drawQ(q); });
    if (anyCov) fuBlit(fuSprite(o, "No" + sig, function (g, r) { prBedN(o, g, r, "over"); }, o.w, hU), x, y);
    occ.forEach(function (q) { if (!q.cov && anyCov) drawQ(q); });
    if (occ.some(function (q) { return q.e.asleep; }) && Math.floor(performance.now() / 900) % 3 == 0) { var zq = occ.filter(function (q) { return q.e.asleep; })[0]; ctx.fillStyle = "rgba(255,255,255,0.8)"; ctx.font = "bold 3px -apple-system"; ctx.fillText("z", zq.e.x + 3, by + o.y - o.H - 1 - (performance.now() / 300 % 3)); }
    return;
  }
  switch (o.kind) {
    case "arm45": c = fuSprite(o, "w3", function (g) { prPaintWing(o, g, "base"); }, o.w, o.w + o.H); y = by + o.y - o.H; sh = false; break;
    case "arm45b": c = fuSprite(o, "w3f", function (g) { prPaintWing(o, g, "front"); }, o.w, o.w + o.H); y = by + o.y - o.H; sh = false; break;
    case "pward": if (o.sw) { c = fuSprite(o, "wb", function (g, r) { prPaintWardBack(o, g, r); }, o.w, o.d + o.H + 3); y = by + o.y - o.H - 3; } break;
    case "schair": c = fuSprite(o, "sc", function (g, r) { g.translate(0, 4); prPaintSChair(o, g, r); }, o.w, o.d + o.H + 1); y = by + o.y - o.H - 1; break;
    case "prshelf": c = fuSprite(o, hmSl("prBook"), function (g, r) { prPaintShelf(o, g, r); }, o.w, o.d + o.H); break;
    case "hamper": c = fuSprite(o, hmSl("prHamp") + FUS.hmpO, function (g, r) { g.translate(0, 8); prPaintHamp(o, g, r); }, o.w, o.d + o.H + 2); y = by + o.y - o.H - 2; break;
    case "calli": c = fuSprite(o, "k", function (g) { prPaintCalli(o, g); }, o.w, o.d); y = by + o.y; sh = false; break;
    case "wedph": c = fuSprite(o, "p", function (g) { prPaintWed(g, o.w * FR, o.d * FR, 0); }, o.w, o.d); y = by + o.y; sh = false; break;
  }
  if (!c) { _fuDrawRaw0R3(o); return; }
  if (sh) { ctx.fillStyle = "rgba(0,0,0,0.16)"; ctx.fillRect(bx + o.x - 1.2, by + o.y + 0.6, o.w, o.d); }
  fuBlit(c, x, y);
};
// ترتيب الرسم: o.dsy يحدد العمق (قطعتين للكرسي: القاعدة قبل اللي جالس، والظهر بعده)
var _FU_DLR3 = FU_DL;
FU_DL = function (dl) { var n0 = dl.length; _FU_DLR3(dl); for (var i = n0; i < dl.length; i++) { var u = dl[i].u; if (u && u.dsy != null) { dl[i].y = fuBY(u) + u.dsy; u.by = dl[i].y; } } };

// ---------- اللمس والنوافذ ----------
var _fuSceneR3b = fuScene;
fuScene = function (C) {
  if (C.id == "prBook") return { W: 220, H: 202, bg: prBgShelf, secs: [{ r: [14, 12, 192, 54], lay: "books" }, { r: [14, 76, 192, 54], lay: "books" }, { r: [14, 140, 192, 54], lay: "books" }] };
  if (C.id == "prHamp") return { W: 220, H: 170, bg: prBgHamp, secs: [{ r: [40, 40, 140, 96], lay: "free", door: "hmpO" }] };
  return _fuSceneR3b(C);
};
var _fuSceneActR3 = fuSceneAct;
fuSceneAct = function (C, a) { if (a == "hmpO") { FUS.hmpO = 1 - FUS.hmpO; fuSnd("cloth"); fuClearCache("prHamp"); log(FUS.hmpO ? "ستيفن رفع غطا سلة الغسيل. ريحة زيت قلي وعرق." : "ستيفن سكّر سلة الغسيل."); buildMenu("fu"); return; } _fuSceneActR3(C, a); };
var _fuTouchR3 = fuTouch;
fuTouch = function (o) {
  if (o.kind == "arm45b") { fuTouch(FUID.prArm); return; }
  if (o.kind == "arm45") { if (player.seat && player.seat.fu === o) { plStandQuiet(); log("ستيفن قام من كرسي أبوه."); return; } var st = fuChairSeat(o), b = BID[o.b]; st.x = b.x + o.x + o.w / 2; st.y = b.y + o.y + o.d / 2; st.face = "N"; plSit(st); log("كرسي أبوه المخمل: النافذة على يساره، ونور شارع الخبز يجي على الطاولة الصغيرة."); return; }
  if (o.kind == "schair") { if (player.seat && player.seat.fu === o) { plStandQuiet(); log("ستيفن قام من كرسي الخياطة."); return; } plSit(fuChairSeat(o)); return; }
  if (o.kind == "wedph") { log("صورة عرس كريم وليلى بإطار خشب بسيط: كريم ببدلة سودا وشنبه أسود كثيف، وليلى بفستان أبيض مطرز بخيط ذهبي وحجاب أبيض، ماسكة ورد."); return; }
  if (o.kind == "calli") { log("لوحة خط عربي بخيط ذهبي على مخمل أخضر: «وجعل بينكم مودة ورحمة». هدية عرس كريم وليلى."); return; }
  if (o.kind == "hamper") fuSnd("cloth");
  _fuTouchR3(o);
};

// ======================================================================
// ---------- الصوت: راديو متواصل (تلاوة / أغاني قديمة) ومنبه بجرسين ----------
//   كان الراديو يجمّد اللعبة: الكود القديم نادى sTone/sNoise بترتيب وسائط غلط فيرمي خطأ كل نبضة.
// ======================================================================
var PR_RAD = null, PR_ALM = { next: 0 };
function prRadPos() {
  var w = hmWhere("pr_radio#1");
  if (w == "hand" || ktHand(function (z) { return z.indexOf("pr_radio") == 0; })) return { x: player.x, y: player.y, f: player.floor };
  var o = w && FUID[w]; if (o) { var b = BID[o.b]; return { x: b.x + o.x + o.w / 2, y: b.y + o.y + o.d / 2, f: o.f }; }
  return { x: player.x, y: player.y, f: player.floor };
}
function prRadStart() {
  var c = SND.ctx; if (!c || PR_RAD) return;
  try {
    var out = c.createGain(); out.gain.value = 0; out.connect(SND.out);
    var hp = c.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 300;
    var lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 3000;
    var pk = c.createBiquadFilter(); pk.type = "peaking"; pk.frequency.value = 1100; pk.Q.value = 0.9; pk.gain.value = 6; // سماعة صغيرة
    var ws = c.createWaveShaper(), cv = new Float32Array(256); for (var i = 0; i < 256; i++) { var xx = i / 128 - 1; cv[i] = Math.tanh(xx * 2.2); } ws.curve = cv;
    var bus = c.createGain(); bus.gain.value = 1; bus.connect(ws); ws.connect(hp); hp.connect(lp); lp.connect(pk); pk.connect(out);
    var hs2 = c.createBufferSource(); hs2.buffer = SND.white; hs2.loop = true; var hf = c.createBiquadFilter(); hf.type = "bandpass"; hf.frequency.value = 2400; hf.Q.value = 0.6;
    var hg = c.createGain(); hg.gain.value = 0.035; hs2.connect(hf); hf.connect(hg); hg.connect(hp); // خشخشة البث
    var osc = c.createOscillator(); osc.type = "sawtooth"; osc.frequency.value = 140;
    var f1 = c.createBiquadFilter(); f1.type = "bandpass"; f1.Q.value = 5; f1.frequency.value = 700;
    var f2 = c.createBiquadFilter(); f2.type = "bandpass"; f2.Q.value = 7; f2.frequency.value = 1200;
    var vg = c.createGain(); vg.gain.value = 0; osc.connect(f1); osc.connect(f2); f1.connect(vg); f2.connect(vg); vg.connect(bus);
    osc.start(); hs2.start();
    PR_RAD = { out: out, bus: bus, vg: vg, osc: osc, f1: f1, f2: f2, hs: hs2, next: c.currentTime + 0.15, ph: 0, deg: 0, beat: 0 };
  } catch (e) { PR_RAD = null; }
}
function prRadStop() {
  if (!PR_RAD) return; var R = PR_RAD; PR_RAD = null;
  try { R.out.gain.setTargetAtTime(0, SND.ctx.currentTime, 0.03); } catch (e) {}
  setTimeout(function () { try { R.osc.stop(); R.hs.stop(); R.out.disconnect(); } catch (e) {} }, 300);
}
var PR_VOW = [[730, 1090], [270, 2290], [300, 870], [530, 1840], [570, 840]]; // a i u e o
var PR_MAQ = [1, 1.0833, 1.1892, 1.3348, 1.4983, 1.5874]; // مقام بياتي تقريبي (ربع تون بالدرجة الثانية)
// تلاوة: جمل طويلة بمدود وصوت رجالي، وفواصل للنفَس
function prSchedQuran(R, t) {
  if (R.ph <= 0) { R.ph = 5 + Math.floor(Math.random() * 7); R.deg = 0; R.vg.gain.setTargetAtTime(0, t, 0.06); return t + 0.9 + Math.random() * 0.8; }
  var dur = Math.random() < 0.25 ? 0.9 + Math.random() * 0.9 : 0.18 + Math.random() * 0.22, v = PR_VOW[Math.floor(Math.random() * 5)];
  R.deg = Math.max(0, Math.min(5, R.deg + (Math.random() < 0.5 ? -1 : 1) * (Math.random() < 0.7 ? 1 : 0))); var f = 132 * PR_MAQ[R.deg];
  R.osc.frequency.setTargetAtTime(f, t, 0.05); if (dur > 0.8) R.osc.frequency.setTargetAtTime(f * (Math.random() < 0.5 ? PR_MAQ[1] : 1 / PR_MAQ[1]), t + dur * 0.6, 0.12);
  R.f1.frequency.setTargetAtTime(v[0], t, 0.03); R.f2.frequency.setTargetAtTime(v[1], t, 0.03);
  R.vg.gain.setTargetAtTime(0.9, t, 0.02); R.vg.gain.setTargetAtTime(0.35, t + dur - 0.06, 0.03);
  R.ph--; return t + dur;
}
// أغاني قديمة: عود (نقرات تخف بسرعة) + طبلة (دُم تك تك) + صوت مغني
function prSchedSong(R, t) {
  var c = SND.ctx, step = 0.19, b = R.beat % 8;
  try {
    var o = c.createOscillator(), g = c.createGain(), lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 1800; o.type = "sawtooth";
    var nf = 196 * PR_MAQ[[0, 2, 3, 2, 4, 3, 2, 1][(R.beat >> 1) % 8]] * (b % 4 == 3 ? 2 : 1); o.frequency.setValueAtTime(nf, t);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.35, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
    o.connect(lp); lp.connect(g); g.connect(R.bus); o.start(t); o.stop(t + 0.4);
    if (b == 0 || b == 3 || b == 4 || b == 6) { var dk = b == 0 || b == 4, nz = c.createBufferSource(), nf2 = c.createBiquadFilter(), ng = c.createGain(); nz.buffer = SND.white; nf2.type = dk ? "lowpass" : "bandpass"; nf2.frequency.value = dk ? 260 : 3200; nf2.Q.value = 1.2; ng.gain.setValueAtTime(0.0001, t); ng.gain.linearRampToValueAtTime(dk ? 0.9 : 0.4, t + 0.003); ng.gain.exponentialRampToValueAtTime(0.0001, t + (dk ? 0.18 : 0.06)); nz.connect(nf2); nf2.connect(ng); ng.connect(R.bus); nz.start(t, Math.random() * 2, 0.25); }
  } catch (e) {}
  var sing = (R.beat >> 4) % 2 == 1; R.vg.gain.setTargetAtTime(sing && b % 2 == 0 ? 0.7 : (sing ? 0.45 : 0), t, 0.03);
  if (sing && b % 2 == 0) { var v = PR_VOW[Math.floor(Math.random() * 5)]; R.osc.frequency.setTargetAtTime(220 * PR_MAQ[[0, 2, 3, 2, 4, 3, 2, 1][(R.beat >> 1) % 8]], t, 0.04); R.f1.frequency.setTargetAtTime(v[0], t, 0.03); R.f2.frequency.setTargetAtTime(v[1], t, 0.03); }
  R.beat++; return t + step;
}
function prRadTick() {
  var on = FUS.prRad && SND.ctx && SND.on && fuPower();
  if (!on) { if (PR_RAD) prRadStop(); return; }
  if (!PR_RAD) prRadStart(); var R = PR_RAD; if (!R) return;
  var c = SND.ctx, now = c.currentTime, p = prRadPos(), d = Math.hypot(player.x - p.x, player.y - p.y);
  var vol = player.floor != p.f ? 0 : Math.max(0, 1 - Math.max(0, d - 5) / 45) * (bAt(player.x, player.y) === BID.s4 ? (prInRoom(player) ? 1 : 0.35) : 0);
  try { R.out.gain.setTargetAtTime(0.26 * vol, now, 0.15); } catch (e) {}
  if (R.ch != FUS.prRadCh) { R.ch = FUS.prRadCh; R.ph = 0; R.beat = 0; R.next = now + 0.25; }
  if (R.next < now) R.next = now + 0.03;
  var guard = 0; while (R.next < now + 0.5 && guard++ < 40) R.next = FUS.prRadCh == 1 ? prSchedQuran(R, R.next) : prSchedSong(R, R.next);
}
// المنبه الميكانيكي: مطرقة بين جرسين ~18 ضربة بالثانية، دفعات ثانية ونص وسكتة
function prAlmTick() {
  if (!FUS.almR || !SND.ctx || !SND.on) return; var c = SND.ctx, now = c.currentTime;
  var o = FUID.prNsL, b = BID[o.b], d = Math.hypot(player.x - (b.x + o.x + 3), player.y - (b.y + o.y + 2)), vol = player.floor != 1 ? 0.02 : Math.max(0.03, 1 - d / 60) * (bAt(player.x, player.y) === BID.s4 ? 1 : 0.25);
  if (PR_ALM.next < now) PR_ALM.next = now + 0.02; var guard = 0;
  while (PR_ALM.next < now + 0.4 && guard++ < 60) {
    var t = PR_ALM.next, k = Math.floor((t * 1000) % 2100); if (k > 1500) { PR_ALM.next += 0.1; continue; }
    var hi = Math.floor(t * 18) % 2; try { sTone(t, 0.09, hi ? 2950 : 2380, hi ? 2930 : 2370, 0.05 * vol, "sine", 0.001); sTone(t, 0.06, hi ? 7200 : 5900, hi ? 7100 : 5850, 0.015 * vol, "sine", 0.001); } catch (e) {}
    PR_ALM.next += 1 / 18;
  }
}
var _fuTickR3 = fuTick;
fuTick = function (dt) {
  _fuTickR3(dt);
  try { prRadTick(); prAlmTick(); } catch (e) {}
  if (fuTickT == 0.5) prMissing();
};

// ---------- الحفظ (v9): أغراض جديدة (كتب، سلة غسيل، أقلام، جزدان) ترجع لمكانها بالحفظ القديم ----------
var _fuLoadR3 = fuLoad;
fuLoad = function (d) {
  _fuLoadR3(d); if (!d) return;
  if (!(d.s && d.s.v9)) { fuReconcile(); prDirtyInit(); }
  FUS.v9 = 1; fuBedPlace(FUID.prBed); FSPR = {}; FUICO2 = {}; PR_SLR = {};
};

// ======================================================================
// ---- الحفظ: بيت نجيم الكامل (v7) ----
// ======================================================================
FU_KITCHEN_ONLY.length = 0; // الكوبين صار لهم مكان حقيقي: رف التنشيف بحوض المطبخ
var _fuSaveV7 = fuSave;
fuSave = function () { var s = _fuSaveV7(); s.undr = FUS.undr || null; return s; };
var _fuLoadV7 = fuLoad;
fuLoad = function (d) {
  _fuLoadV7(d); if (!d) return;
  FUS.undr = Array.isArray(d.undr) ? d.undr.filter(function (z) { return PKDEF[z]; }) : null; if (FUS.undr && !FUS.undr.length) FUS.undr = null;
  if (!(d.s && d.s.v7)) {
    // حفظ قديم: كل شي بالبيت الجديد بمكانه الأصلي، والوقت يبدا من الحين (بدون قفزة تحرق البيض أو تنشف الغسيل)
    FUS.hmT = -1; FUS.ktT = 1e12;
    ["st_milk#1", "am_tea#1"].forEach(function (z) { var w = hmWhere(z); if (!w && !FUGONE[z]) FUC.ktSink.s[0].slots.unshift(z); });
  }
  FUS.v7 = 1; fuBedPlace(FUID.prBed); FSPR = {}; FUICO2 = {};
};

// ---- دقة اللمس بالبيت كله: البكسل الظاهر فعلًا يفوز ----
//   1) بكسل مرسوم بالضبط تحت الإصبع  2) قريب منه  3) داخل المستطيل  4) الهامش
//   وعند التعادل: اللي انرسم آخر (اللي فوق بالشاشة). السجاد والممرات دائمًا تحت كل شي، والثريا ما تنلمس (مفتاحها على الجدار).
var FU_DN = 0, _FU_DRAW_T = FU_DRAW;
FU_DRAW = function (o) { o._dn = ++FU_DN; _FU_DRAW_T(o); };
function fuSpBox(o) { var r = null; (o._sp || []).forEach(function (q) { var c = q[0]; if (!c.width) return; var x0 = q[1] - 1 / FR, y0 = q[2] - 1 / FR, x1 = x0 + c.width / FR, y1 = y0 + c.height / FR; r = r ? [Math.min(r[0], x0), Math.min(r[1], y0), Math.max(r[2], x1), Math.max(r[3], y1)] : [x0, y0, x1, y1]; }); return r; }
fuTapAt = function (x, y) {
  var best = null, bl = -1, bd = -1e9, M = 2.2;
  FU.forEach(function (o) {
    if (!fuShown(o) || o.kind == "ceil" || o.kind == "chand" || o.kind == "rug" || o.deco) return;
    var b = BID[o.b], x0 = b.x + o.x - o.pad[0], y0 = b.y + o.y - o.H - o.pad[2], x1 = b.x + o.x + o.w + o.pad[1], y1 = b.y + o.y + o.d;
    if (o.kind == "window" || o.kind == "ndwin" || o.kind == "prwin") { y0 = b.y + o.y - WALLH * AR; y1 = y0 + o.d; }
    if (o.kind == "shelfA" || o.kind == "switch" || o.kind == "ndnight") { y0 = b.y + o.y; y1 = y0 + 4; }
    if (o.kind == "mat") { if (FUS.mat != 1) { y0 = b.y + o.y - 1.5; y1 = b.y + o.y + 2; } else { var m = fuMatRect(); x0 = b.x + m[0]; y0 = b.y + m[1]; x1 = x0 + m[2]; y1 = y0 + m[3]; } }
    var lv = fuOpaqueAt(o, x, y, 0.01) ? 4 : -1;
    if (lv < 0) { var sb = fuSpBox(o); if (sb && o.kind != "switch" && o.kind != "shelfA" && o.kind != "mat") { x0 = Math.min(x0, sb[0]); y0 = Math.min(y0, sb[1]); x1 = Math.max(x1, sb[2]); y1 = Math.max(y1, sb[3]); }
      if (!(x >= x0 - M && x <= x1 + M && y >= y0 - M && y <= y1 + M)) return;
      lv = fuOpaqueAt(o, x, y, 0.6) ? 3 : (x >= x0 && x <= x1 && y >= y0 && y <= y1 ? 2 : 1); }
    var dn = o.flat ? -1e6 + (o._dn || 0) : (o._dn || 0) + (o.by || 0) * 1e-6;
    if (o.flat && lv > 1) lv = 1.5; // السجادة تنلمس بس لو ما فوقها شي
    if (lv > bl || (lv == bl && dn > bd)) { best = o; bl = lv; bd = dn; }
  });
  if (best) best._in = bl >= 3 ? 2 : (bl >= 2 ? 1 : 0);
  return best;
};

// ======================================================================
// ---------- الجولة 4: أسماء الأغراض، المساحات، السرير، الجزدان، سجادة الصلاة، الرشاش، كريم اليدين، الصندوق، النبتة ----------
// ======================================================================

// ---------- 1) الاسم = الشي نفسه بس. اللون والمادة واللي يملكه يروحون للوصف ----------
var PR_PPL = ["ستيفن", "أمير", "كريم", "ليلى", "نادين"];
var PR_NM = {
  small_rock: "حجر", white_mushrooms: "فطر", brown_mushrooms: "فطر",
  st_shirt_w: "قميص", st_shirt_sky: "قميص", st_cardigan: "سترة", st_hoodie: "هودي", st_leather: "جاكيت", st_scarf: "وشاح",
  st_jeans_blk: "جينز", st_jeans_blue: "جينز", st_pants_beige: "بنطال", st_pants_brown: "بنطال", st_tee_w: "تيشيرت", st_tee_sky: "تيشيرت", st_jumper: "كنزة",
  am_shirt_blue: "قميص", am_uni: "جاكيت", am_blazer: "سترة رسمية", am_tie_navy: "ربطة عنق", am_tie_red: "ربطة عنق", am_jeans: "جينز", am_pants_grey: "بنطال", am_sweater: "سترة",
  st_sneak: "حذاء رياضي", st_shoe: "حذاء", st_sandal: "صندل", am_shoe: "حذاء", am_sneak: "حذاء رياضي",
  win_blanket: "بطانية", st_backpack: "حقيبة ظهر", am_backpack: "حقيبة ظهر", am_prayer: "سجادة صلاة",
  sk_niac: "سيروم", sk_almond: "زيت لوز", sk_coco: "زيت جوز هند", sk_snail: "مرطب", sk_orchid: "لوشن جسم", sk_m_cucum: "ماسك", sk_m_apri: "ماسك", sk_m_peach: "ماسك", sk_m_aloe: "ماسك", sk_clean: "غسول وجه", sk_sun: "واقي شمس",
  st_sock_w: "جورب", st_sock_sky: "جورب", st_sock_br: "جورب", st_vest: "فانيلة", st_pj_sky: "بيجاما", st_pj_w: "بيجاما", st_sleeptee: "تيشيرت",
  st_u_sky: "سروال داخلي", st_u_yel: "سروال داخلي", st_u_grn: "سروال داخلي", st_u_olv: "سروال داخلي", st_u_brn: "سروال داخلي", st_u_pink: "سروال داخلي", st_u_w: "سروال داخلي",
  am_sock_g: "جورب", am_sock_b: "جورب", am_pj: "بيجاما", am_u_red: "سروال داخلي", am_u_blue: "سروال داخلي", am_u_yw: "سروال داخلي", am_u_blk: "سروال داخلي", am_u_grey: "سروال داخلي",
  pp_pens20: "علبة أقلام رصاص", pp_erasers: "علبة مساحات", pp_sharp: "علبة مبريات", pp_stapler: "دباسة",
  pp_pen_blue: "قلم جاف", pp_pen_red: "قلم جاف", pp_pen_sky: "قلم جاف", pp_pen_or: "قلم جاف", pp_pen_yel: "قلم جاف", pp_pen_grn: "قلم جاف",
  st_book_bed: "كتاب", cup_water: "كوب ماء", st_phones: "سماعات رأس", st_nb_code: "دفتر", st_nb_idea: "دفتر", st_nb_hr: "دفتر", st_milk: "كوب", st_rose: "صورة", st_org: "منظم أقلام",
  am_papers: "أوراق", am_calc: "آلة حاسبة", am_ruler: "مسطرة", am_pen: "قلم", am_tea: "كوب شاي", tr_draft: "ورقة مكرمشة", tr_code: "ورقة مكرمشة",
  bk_b1: "كتاب", bk_b2: "كتاب", bk_b3: "كتاب", bk_b4: "كتاب", bk_b5: "كتاب", bk_b6: "كتاب", bk_s1: "كتاب", bk_s2: "كتاب", bk_s3: "كتاب", bk_s4: "كتاب", bk_s5: "كتاب", bk_s6: "كتاب",
  bk_w1: "كتاب", bk_w2: "كتاب", bk_w3: "كتاب", bk_w4: "كتاب", bk_w5: "كتاب", bk_w6: "كتاب", old_book: "كتاب", old_nb: "دفتر",
  am_suitcase: "حقيبة سفر", am_shoebox: "صندوق أحذية", am_book1: "كتاب", am_book2: "كتاب", am_book3: "كتاب", am_book4: "كتاب", st_bag: "حقيبة", am_bag: "حقيبة",
  spray: "رشاش ماء", pillow_w: "وسادة", pillow_b: "وسادة", duvet_w: "لحاف", blanket_br: "بطانية", pillow_aw: "وسادة", blanket_navy: "بطانية", yoga_mat: "سجادة يوغا",
  sheet: "ورقة", sharp: "مبراة", st_coat: "معطف", st_hat: "طاقية", sch_math: "كتاب", sch_sci: "كتاب", sch_nb: "دفتر", am_lect: "دفتر", am_penb: "قلم جاف", sheet_q: "ربع ورقة",
  nd_dress_pink: "فستان", nd_dress_flow: "فستان", nd_dress_yel: "فستان", nd_dress_sky: "فستان", nd_pina: "مريلة", nd_schshirt: "قميص", nd_tee_pink: "تيشيرت", nd_tee_yel: "تيشيرت", nd_tee_mint: "تيشيرت",
  nd_sw_lilac: "كنزة", nd_cardi: "سترة", nd_jeans: "جينز", nd_leg: "بنطال", nd_sock_w: "جورب", nd_sock_pk: "جورب", nd_pj: "بيجاما", nd_pj2: "بيجاما", nd_shoe: "حذاء", nd_sneak: "حذاء رياضي", nd_sandal: "صندل",
  nd_sachet: "كيس لافندر", nd_scarf: "وشاح", nd_blanket: "بطانية", nd_letters: "دفتر", nd_pen_pk: "قلم تلوين", nd_pen_pu: "قلم تلوين", nd_pen_gr: "قلم تلوين", nd_pen_or: "قلم تلوين", nd_pen_bl: "قلم تلوين", nd_pen_ye: "قلم تلوين",
  nd_tin: "علبة معدنية", nd_perfume: "عطر", nd_bk1: "كتاب", nd_bk2: "كتاب", nd_bk3: "كتاب", nd_rib_pk: "شريطة شعر", nd_rib_w: "شريطة شعر", nd_rib_r: "شريطة شعر",
  nd_stk_star: "ورقة ملصقات", nd_stk_heart: "ورقة ملصقات", nd_stk_anim: "ورقة ملصقات", nd_doll1: "دمية", nd_doll2: "دمية", nd_doll3: "دمية", nd_bag: "حقيبة ظهر", nd_teddy: "دبدوب",
  nd_sch_math: "كتاب", nd_sch_sci: "كتاب", nd_sch_en: "كتاب", nd_nb_sch: "دفتر", nd_pcase: "مقلمة", nd_pencil: "قلم رصاص", nd_eraser: "مساحة", nd_pil_bun: "وسادة", nd_pil_cat: "وسادة", nd_pil_bear: "وسادة",
  nd_duvet: "لحاف", nd_drawbox: "صندوق", nd_slip: "شبشب", nd_draw: "رسمة",
  gb_tb_k: "فرشاة أسنان", gb_tb_l: "فرشاة أسنان", gb_tb_s: "فرشاة أسنان", gb_tb_a: "فرشاة أسنان", gb_tb_n: "فرشاة أسنان", gb_paste: "معجون أسنان", gb_lsoap: "صابون سائل", gb_bar: "صابونة", gb_sun: "واقي شمس",
  gb_fwash: "غسول وجه", gb_shamp: "شامبو", gb_bwash: "جل استحمام", gb_loofah: "ليفة", gb_ft_w: "منشفة وجه", gb_ft_n: "منشفة وجه", gb_btowel: "منشفة استحمام", gb_roll: "لفة ورق حمام", gb_bleach: "مطهر",
  ln_pegbag: "كيس ملاقط", ln_det: "مسحوق غسيل", ln_peg_w: "ملقط غسيل", ln_peg_b: "ملقط غسيل", ln_peg_p: "ملقط غسيل", ln_apron: "مريلة", ln_ktowel: "منشفة مطبخ", ln_k_vest: "فانيلة", ln_a_sock: "جورب", gb_fresh: "معطّر جو",
  kt_peas: "كيس بازلاء", kt_fbread: "خبز عربي", kt_falmix: "عجينة فلافل", kt_milk: "حليب", kt_carton: "كرتونة بيض", kt_cheese: "جبنة", kt_olives: "مرطبان زيتون", kt_water: "قنينة ماء",
  kt_whisk: "مخفقة", kt_spat: "مقلّب", kt_dsoap: "سائل جلي", kt_sponge: "إسفنجة", kt_pot: "قدر", kt_ladle: "مغرفة", kt_rice: "كيس رز", kt_sugar: "كيس سكر", kt_flour: "كيس طحين", kt_sunoil: "زيت قلي", kt_lembowl: "صحن ليمون", kt_olive: "زيت زيتون",
  kt_sp_cori: "كزبرة", kt_sp_card: "هيل", kt_sp_garlic: "ثوم بودرة", kt_sp_mint: "نعناع مجفف", kt_sp_nutmeg: "جوزة الطيب",
  lv_teapot: "إبريق شاي", lv_cup: "فنجان", lv_remote: "ريموت", lv_ph_kids: "صورة", lv_ph_sea: "صورة", lv_souv1: "مجسم جمل", lv_souv2: "صحن نحاس", lv_rose: "ماء ورد", lv_cushR: "وسادة", lv_cushG: "وسادة",
  lv_kshoe: "حذاء", lv_lsand: "صندل", lv_nshoe: "حذاء",
  pr_quran: "مصحف", pr_kglass: "نظارة قراءة", pr_wglass: "كاسة ماء", pk_thobe_w: "ثوب", pk_thobe_g: "ثوب", pk_shirt: "قميص", pk_vest: "فانيلة",
  pl_dress_g: "فستان", pl_dress_b: "فستان", pl_abaya: "عباية", pl_hijab1: "حجاب", pl_hijab2: "حجاب", pl_scarf: "وشاح", pr_comb1: "مشط", pr_rwater: "ماء ورد",
  pr_th_gold: "بكرة خيط", pr_th_red: "بكرة خيط", pr_th_blk: "بكرة خيط", pr_th_wht: "بكرة خيط", pr_th_blu: "بكرة خيط", pr_th_grn: "بكرة خيط", pr_th_gry: "بكرة خيط", pr_th_bge: "بكرة خيط",
  pr_fabric: "قطعة قماش", pr_sciss: "مقص", pr_pins: "مخدة دبابيس", pr_tape: "متر قياس", pr_pil: "مخدة", pr_duv: "لحاف",
  pr_idK: "بطاقة هوية", pr_rcpt: "إيصال", pr_wallet: "محفظة", pr_tasbihK: "مسبحة", pr_oud: "دهن عود", pr_antac: "حبوب حموضة", pr_debt: "دفتر", pr_cartkey: "مفاتيح", pr_charger: "شاحن", pr_penK: "قلم جاف", pr_rkey: "مفتاح",
  pr_env: "ظرف", pr_hcream: "كريم يدين", pr_tasbihL: "مسبحة", pr_pain: "مسكّن", pr_exp: "دفتر", pr_cpurse: "جزدان", pr_pencilL: "قلم رصاص", pr_kidsph: "صورة",
  pr_phoneK: "هاتف", pr_clock: "منبه", pr_phoneL: "هاتف", pr_kohl: "قلم كحل", pr_lips: "أحمر شفاه", pr_brow: "قلم حواجب", pr_bsciss: "مقص حواجب", pr_hbrush: "فرشاة شعر", pr_hpins: "دبابيس حجاب", pr_mkrem: "مزيل مكياج",
  pr_radio: "راديو", pr_teag: "كاسة شاي", pr_rugK: "سجادة صلاة", pr_rugL: "سجادة صلاة", pr_wbl1: "بطانية", pr_wbl2: "بطانية", pr_isdal: "إسدال صلاة", pr_eid: "قطعة قماش", pr_lav: "كيس لافندر",
  pr_scrap0: "قصاصة قماش", pr_scrap1: "قصاصة قماش", pr_scrap2: "قصاصة قماش", pr_scrap3: "قصاصة قماش", pr_scrap4: "قصاصة قماش", pr_scrap5: "قصاصة قماش", pr_scrap6: "قصاصة قماش", pr_scrap7: "قصاصة قماش", pr_scrap8: "قصاصة قماش",
  pr_needle: "علبة إبر", pr_bk_riyad: "كتاب", pr_bk_hisn: "كتيّب", pr_bk_cook: "كتاب", pr_bk_sew: "مجلة", pr_bk_album: "ألبوم صور", pr_bk_bills: "ملف",
  pk_wshirt: "قميص", pl_hdress: "جلابية", pk_sweat: "منشفة"
};
// وصف إضافي لما الاسم القديم ما يكفي
var PR_DSC = {
  pr_phoneL: "هاتف آيفون قديم بكفر وردي وشاشته فيها خدش صغير. حق ليلى. مقفول برمز.",
  pr_phoneK: "هاتف أندرويد رخيص بكفر جلد أسود، أطرافه مقشّرة. حق كريم. مقفول برمز.",
  spray: "رشاش ماء صغير باللون الأزرق، يشيل 300 مل. حق ستيفن، يرش فيه أصصه كل صباح. يتعبّى من أي حنفية أو الدش أو النهر أو بقع المطر.",
  pr_hcream: "علبة كريم يدين بريحة الورد (75 غ). حق ليلى، يدينها تنشف من الخياطة والغسيل."
};
var PR_KEEPI = { lv_ph_kids: 1, pr_kidsph: 1, pr_idK: 1, lv_ph_sea: 1 };
function prOwnerOf(n) { var o = null; PR_PPL.forEach(function (p) { if (n.indexOf(p) >= 0 && !o) o = p; }); return o; }
function prDescOf(n) {
  // يشيل اسم الشخص وأقواس الملكية، ويخلي باقي الوصف (اللون، المادة، النوع)
  var own = prOwnerOf(n), d = n, i = d.lastIndexOf(" ("), mid = false;
  if (i > 0 && d.charAt(d.length - 1) == ")") { var inside = d.slice(i + 2, -1); if (PR_PPL.indexOf(inside) >= 0) d = d.slice(0, i); else if (inside.indexOf(" ") < 0 && own && inside.indexOf(own) >= 0) d = d.slice(0, i); }
  if (own) { var w = d.split(" "), j = w.indexOf(own); if (j > 0) { mid = true; w.splice(j, 1); if (j < w.length) for (var q = j; q < w.length; q++) if (w[q].indexOf("ال") == 0 && w[q].length > 3) w[q] = w[q].slice(2); } d = w.join(" "); }
  return { d: d.split("كتاب: ").join("").split("كتاب جامعي: ").join("كتاب جامعي: ").trim(), own: own };
}
function prRenameAll() {
  Object.keys(PR_NM).forEach(function (k) {
    var P = PK[k]; if (!P || P._on) return;
    var old = P.name, nw = PR_NM[k]; P._on = old; P.name = nw;
    if (PR_DSC[k]) { P.info = PR_DSC[k]; return; }
    if (PR_KEEPI[k]) { if (old.indexOf(":") > 0 && (P.info || "").indexOf(old.split(":")[1].trim()) < 0) P.info = old.split(":")[1].trim() + ". " + (P.info || ""); return; }
    var q = prDescOf(old), info = P.info || "", pre = "";
    if (q.d && q.d != nw && info.indexOf(q.d) != 0) pre = q.d + ".";
    if (q.own && info.indexOf("حق " + q.own) < 0) pre += (pre ? " " : "") + "حق " + q.own + ".";
    P.info = (pre + (pre && info ? " " : "") + info).trim();
  });
}
prRenameAll();

// ---------- 2) المساحة: ما تكون أصغر من اللي فيها أصلًا (الرف والطاولة كانوا يرفضون يرجع لهم غرضهم) ----------
FUC.prBook.cap = 30; FUC.prSide.cap = 10;
Object.keys(FUC).forEach(function (k) { var C = FUC[k]; if (C.cap == null) return; var u = fuUsed(C); if (u > C.cap) C.cap = Math.ceil(u * 1.2); });
// قسم «الغطاء» يقبل لحاف وبطانية، و«الوسائد» تقبل أي مخدة (الاسم القديم blanket كان يرفض اللحاف)
var _fuAcceptR4 = fuAccept;
fuAccept = function (sec, id) {
  var k = fuK(id);
  if (sec.a == "blanket") return k == "blanket" || k == "duvet";
  if (sec.a == "pillow") return k == "pillow" || k == "apillow" || k == "cushion";
  return _fuAcceptR4(sec, id);
};

// ---------- 3) سرير الوالدين بالصورة: بالطول (الراس فوق والرجول تحت) ----------
var _fuSceneR4 = fuScene;
fuScene = function (C) {
  if (C.id == "prBed") return { W: 210, H: 300, bg: prBgBedV, secs: [{ r: [44, 40, 122, 40], lay: "vpil" }, { r: [40, 86, 130, 122], lay: "fill" }, { r: [40, 210, 130, 22], lay: "fill", feet: 1 }, { r: [14, 252, 182, 40], lay: "free" }] };
  return _fuSceneR4(C);
};
function prBgBedV(g, S, C, rng) {
  var wd = "#5a3420", W = S.W; fWood(g, 0, 0, W, S.H, "#3a2a1e", rng); g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(0, 0, W, S.H);
  // ظل السرير على الأرض
  g.fillStyle = "rgba(0,0,0,0.35)"; g.fillRect(30, 12, 156, 232);
  // اللوح المنحوت (الراس) فوق
  fWood(g, 26, 4, 158, 30, wd, rng); fR(g, 26, 4, 158, 2, shade(wd, 0.3)); fR(g, 26, 32, 158, 2, shade(wd, -0.35));
  g.strokeStyle = shade(wd, 0.25); g.lineWidth = 1; g.beginPath(); g.moveTo(40, 26); g.quadraticCurveTo(105, 2, 170, 26); g.stroke();
  for (var i = 0; i < 9; i++) { var x = 46 + i * 15; fEl(g, x, 20, 2.4, 2.4, shade(wd, -0.25)); fP(g, x - 1, 19, shade(wd, 0.3)); }
  fEl(g, 105, 15, 6, 5, shade(wd, -0.3)); fEl(g, 105, 15, 3.4, 2.6, "#c8a050");
  fR(g, 22, 2, 8, 34, shade(wd, -0.15)); fR(g, 180, 2, 8, 34, shade(wd, -0.15)); fEl(g, 26, 4, 4, 3, shade(wd, 0.2)); fEl(g, 184, 4, 4, 3, shade(wd, 0.2));
  // الإطار الجانبي والمرتبة بالملاءة البيج
  fR(g, 32, 34, 6, 206, shade(wd, -0.1)); fR(g, 172, 34, 6, 206, shade(wd, -0.1)); fR(g, 32, 34, 1, 206, shade(wd, 0.25)); fR(g, 177, 34, 1, 206, shade(wd, -0.4));
  var sh = "#e8dcc0"; fR(g, 38, 34, 134, 202, sh); fR(g, 38, 34, 134, 2, "#f6eedc");
  for (var y = 40; y < 234; y += 7) fR(g, 38, y, 134, 1, "rgba(200,184,150,0.35)"); // نسيج الملاءة
  fR(g, 38, 34, 2, 202, "#f4ead6"); fR(g, 170, 34, 2, 202, "#cfc0a0");
  // اللوح التحتي (الرجول)
  fWood(g, 26, 236, 158, 10, wd, rng); fR(g, 26, 236, 158, 1, shade(wd, 0.3)); fR(g, 22, 234, 8, 14, shade(wd, -0.15)); fR(g, 180, 234, 8, 14, shade(wd, -0.15));
  // تحت السرير: ظلمة وغبار
  fR(g, 10, 250, W - 20, 46, "#1e1612"); fR(g, 10, 250, W - 20, 2, "#3a2a1e"); for (var d = 0; d < 26; d++) fP(g, 14 + rng() * (W - 28), 256 + rng() * 36, "rgba(160,140,110,0.4)");
  fuLabel(g, "تحت السرير", W / 2, 298, "#8a7a68");
}
function prPillowV(g, x, y, w, h, c) {
  var d = shade(c, -0.16), l = shade(c, 0.1);
  g.fillStyle = "rgba(0,0,0,0.18)"; g.fillRect(x + 2, y + 3, w, h);
  g.fillStyle = c; g.beginPath(); g.moveTo(x + 3, y); g.quadraticCurveTo(x + w / 2, y + 3, x + w - 3, y); g.quadraticCurveTo(x + w + 1, y + h / 2, x + w - 3, y + h); g.quadraticCurveTo(x + w / 2, y + h - 3, x + 3, y + h); g.quadraticCurveTo(x - 1, y + h / 2, x + 3, y); g.fill();
  fEl(g, x + w / 2, y + h / 2, w / 2 - 6, h / 2 - 5, l); fEl(g, x + w / 2 + 2, y + h / 2 + 2, w / 2 - 12, h / 2 - 9, c);
  fR(g, x + 6, y + h - 4, w - 12, 1, d); fP(g, x + 2, y + 1, d); fP(g, x + w - 3, y + 1, d); fP(g, x + 2, y + h - 2, d); fP(g, x + w - 3, y + h - 2, d);
}
var _fuDrawSecR4 = fuDrawSec;
fuDrawSec = function (g, C, sec, si, q) {
  if (C.id != "prBed") { _fuDrawSecR4(g, C, sec, si, q); return; }
  var r = q.r, ct = C.id, L = sec.slots.filter(function (z) { return z; });
  if (q.lay == "vpil") { L.slice(0, 3).forEach(function (id, i) { var n = Math.min(2, L.length), w = n == 1 ? 60 : 58, x = n == 1 ? r[0] + r[2] / 2 - 30 : r[0] + i * (r[2] - w) / Math.max(1, n - 1); if (i > 1) x = r[0] + r[2] / 2 - 29; prPillowV(g, x, r[1] + (i > 1 ? 6 : 0), w, 30, fuCol(id)); fuHit(x, r[1], w, 32, { id: id, ct: ct, si: si }); }); return; }
  if (q.lay == "fill") {
    var id2 = L[0]; if (!id2) return; var c = fuCol(id2), c2 = fuCol2(id2) || shade(c, 0.3), dk = shade(c, -0.22), lt = shade(c, 0.12), k = fuIK(id2);
    if (q.feet) { // بطانية مطوية عرضيًا عند الرجول
      fR(g, r[0] - 2, r[1], r[2] + 4, r[3], c); fR(g, r[0] - 2, r[1], r[2] + 4, 2, lt); fR(g, r[0] - 2, r[1] + r[3] - 2, r[2] + 4, 2, dk);
      fR(g, r[0] - 2, r[1] + 7, r[2] + 4, 1, dk); fR(g, r[0] - 2, r[1] + 14, r[2] + 4, 1, dk); fuHit(r[0], r[1], r[2], r[3], { id: id2, ct: ct, si: si }); return;
    }
    // لحاف يغطي المرتبة وينسدل على الجانبين، وطرفه فوق مطوي يبين الملاءة
    g.fillStyle = "rgba(0,0,0,0.2)"; g.fillRect(r[0] - 6, r[1] + 4, r[2] + 12, r[3]);
    fR(g, r[0] - 6, r[1], r[2] + 12, r[3], c); fR(g, r[0] - 6, r[1], 4, r[3], dk); fR(g, r[0] + r[2] + 2, r[1], 4, r[3], dk);
    fR(g, r[0] - 6, r[1], r[2] + 12, 12, lt); fR(g, r[0] - 6, r[1] + 11, r[2] + 12, 1, dk); fR(g, r[0] - 6, r[1], r[2] + 12, 1, shade(c, 0.25)); // الطية
    if (k == "duvet") { // تطريز وخياطة اللحاف
      for (var qy = r[1] + 24; qy < r[1] + r[3] - 4; qy += 20) for (var qx = r[0] + 12; qx < r[0] + r[2]; qx += 22) { fR(g, qx - 5, qy, 11, 1, shade(c, -0.08)); fR(g, qx, qy - 5, 1, 11, shade(c, -0.08)); fP(g, qx, qy, c2); fP(g, qx - 2, qy - 2, c2); fP(g, qx + 2, qy + 2, c2); fP(g, qx - 2, qy + 2, c2); fP(g, qx + 2, qy - 2, c2); }
      fR(g, r[0] - 6, r[1] + r[3] - 6, r[2] + 12, 2, c2);
    } else for (var sy = r[1] + 18; sy < r[1] + r[3]; sy += 12) fR(g, r[0] - 4, sy, r[2] + 8, 1, c2);
    for (var f = 0; f < 4; f++) fR(g, r[0] + 20 + f * 26, r[1] + 30 + (f % 2) * 30, 1, 26, shade(c, -0.06)); // تجاعيد خفيفة
    fuHit(r[0] - 6, r[1], r[2] + 12, r[3], { id: id2, ct: ct, si: si }); return;
  }
  _fuDrawSecR4(g, C, sec, si, q);
};
FUC.prBed.cap = 40;

// ---------- 4) جزدان ليلى: قفل «طق» ينفتح وينسد. مسكّر = ما تشوف ولا تلمس اللي داخله ----------
var _prDrawPurseOpen = prDrawPurse;
function prPurseOpen(C) { return !!fuSt(C.item).open; }
prDrawPurse = function (g, C, sec, si, q) {
  var cx = 100, c = "#8a3a4a";
  if (prPurseOpen(C)) { _prDrawPurseOpen(g, C, sec, si, q); fuHit(cx - 66, 40, 132, 16, { act: "kiss" }); fuHit(cx - 12, 36, 24, 14, { act: "kiss" }); fuLabel(g, "انقر الإطار يسكّر", cx, 162, "#e8d8c0"); return; }
  // مسكّر: الجسم منفوخ شوي، الإطار المعدني مقفول والكرتين متشابكات فوق
  g.fillStyle = "rgba(0,0,0,0.3)"; g.beginPath(); g.ellipse(cx + 3, 150, 64, 8, 0, 0, 6.3); g.fill();
  g.fillStyle = shade(c, -0.25); g.beginPath(); g.moveTo(40, 78); g.quadraticCurveTo(26, 150, cx, 152); g.quadraticCurveTo(174, 150, 160, 78); g.closePath(); g.fill();
  g.fillStyle = c; g.beginPath(); g.moveTo(43, 80); g.quadraticCurveTo(31, 146, cx, 148); g.quadraticCurveTo(169, 146, 157, 80); g.closePath(); g.fill();
  for (var y = 88; y < 146; y += 4) for (var x = 46; x < 156; x += 4) if ((x + y) % 8 == 0) fP(g, x, y, shade(c, -0.08)); // نسيج القماش
  fEl(g, cx - 18, 112, 26, 26, shade(c, 0.06)); // انتفاخ من الفكة
  [[70, 116], [100, 128], [130, 116]].forEach(function (p, k) { var pc = k % 2 ? "#e8d8c0" : "#d8b860"; for (var a = 0; a < 6.28; a += 1.2566) fEl(g, p[0] + Math.cos(a) * 3, p[1] + Math.sin(a) * 3, 1.6, 1.6, pc); fEl(g, p[0], p[1], 1.2, 1.2, "#c84a3a"); fEl(g, p[0] + 6, p[1] + 2, 2, 1, "#4a8a4a"); fEl(g, p[0] - 6, p[1] + 2, 2, 1, "#4a8a4a"); });
  // الإطار المعدني المقفول (قوس واحد) والقماش مكشكش تحته
  for (var x2 = 44; x2 < 157; x2 += 3) fP(g, x2, 82 + Math.sin(x2 * 0.4), shade(c, 0.2));
  g.strokeStyle = "#8a8e96"; g.lineWidth = 4; g.beginPath(); g.moveTo(40, 82); g.quadraticCurveTo(cx, 66, 160, 82); g.stroke();
  g.strokeStyle = "#d8dce2"; g.lineWidth = 2; g.beginPath(); g.moveTo(41, 81); g.quadraticCurveTo(cx, 65, 159, 81); g.stroke();
  g.strokeStyle = "#f4f6f8"; g.lineWidth = 1; g.beginPath(); g.moveTo(52, 77); g.quadraticCurveTo(cx - 20, 70, cx - 8, 70); g.stroke();
  fEl(g, 40, 83, 3, 3, "#a8acb4"); fEl(g, 160, 83, 3, 3, "#a8acb4"); // المفصلات
  fEl(g, cx - 3.5, 66, 4.2, 4.2, "#9a9ea6"); fEl(g, cx + 3.5, 66, 4.2, 4.2, "#b8bcc4"); fEl(g, cx - 4.4, 65, 1.6, 1.6, "#f4f6f8"); fEl(g, cx + 2.6, 65, 1.6, 1.6, "#ffffff"); // الكرتين متشابكات
  fuHit(cx - 66, 56, 132, 34, { act: "kiss" }); fuLabel(g, "مسكّر · انقر القفل يفتح", cx, 162, "#e8d8c0");
};
var _fuSceneActR4 = fuSceneAct;
fuSceneAct = function (C, a) {
  if (a == "kiss" && C.item) { var st = fuSt(C.item); st.open = st.open ? 0 : 1; fuSnd("click"); FUICO2 = {}; log(st.open ? "ستيفن فتح قفل الجزدان… «طق»." : "ستيفن سكّر الجزدان… «طق»."); buildMenu("fu"); return; }
  _fuSceneActR4(C, a);
};
var _fuSceneTapR4 = fuSceneTap;
fuSceneTap = function (C, x, y) {
  if (C.scene == "purse" && !prPurseOpen(C)) {
    var onAct = FU_HITS.some(function (h) { return h.act && x >= h.x && y >= h.y && x <= h.x + h.w && y <= h.y + h.h; });
    if (!onAct) { log("الجزدان مسكّر. افتح القفل أول."); return; }
  }
  _fuSceneTapR4(C, x, y);
};

// ---------- 5) سجادة الصلاة: تنفرد على الأرض بأي مكان (مثل سجادة اليوغا)، والمحراب لجهة القبلة، والمسها تنطوي وترجع بيدك ----------
//   كل سجادة مفرودة تنحفظ بحاوية خفية (prSp0..2) عشان ما تضيع ولا ترجع لمكانها بالغلط، ومكانها بـ FUS (أرقام بس)
var PR_SPN = 3;
for (var _s = 0; _s < PR_SPN; _s++) {
  fuCt("prSp" + _s, "سجادة صلاة مفروشة", [["على الأرض", "prayer", [], 1]]); FUC["prSp" + _s].cap = 3;
  fuAdd({ id: "prSp" + _s, kind: "psprd", n: "سجادة صلاة مفروشة", f: 1, x: 0, y: 0, w: 7, d: 11, H: 0, flat: 1, hit: false, sp: _s });
  FUS["sp" + _s + "x"] = 0; FUS["sp" + _s + "y"] = 0; FUS["sp" + _s + "f"] = 1; FUS["sp" + _s + "b"] = BID.s4.i;
}
function prIsRug(id) { return id && PKDEF[id] && PK[PKDEF[id].item] && PK[PKDEF[id].item].fu && PK[PKDEF[id].item].fu.k == "prayer"; }
function prSpItem(i) { return FUC["prSp" + i].s[0].slots.filter(function (z) { return z; })[0] || null; }
function prSpSync(i) { var o = FUID["prSp" + i], b = BD[FUS["sp" + i + "b"]] || BID.s4; o.b = b.id; o.f = FUS["sp" + i + "f"]; o.x = FUS["sp" + i + "x"]; o.y = FUS["sp" + i + "y"]; }
function prSpread(h) {
  var it = PS.hands[h], b = bAt(player.x, player.y); if (!it) return;
  if (!b) { log("افرد السجادة داخل البيت، على أرض نظيفة."); return; }
  var i = -1; for (var k = 0; k < PR_SPN; k++) if (!prSpItem(k)) { i = k; break; } if (i < 0) return;
  FUS["sp" + i + "b"] = b.i; FUS["sp" + i + "f"] = Math.min(player.floor, b.fl - 1); FUS["sp" + i + "x"] = Math.round((player.x - b.x - 3.5) * 2) / 2; FUS["sp" + i + "y"] = Math.round((player.y - b.y - 10) * 2) / 2;
  FUC["prSp" + i].s[0].slots = [it.id]; PS.hands[h] = null; prSpSync(i); fuClearCache("prSp" + i);
  plAdvance(1); fuSnd("cloth"); player.dir = "N"; plHudT = 0; plActT = 0;
  log("ستيفن فرد " + fuItName(it.id) + " على الأرض، والمحراب لجهة القبلة.");
}
function prSpFold(o) {
  var i = o.sp, id = prSpItem(i), h = plFreeHand(); if (!id) return;
  if (!h) { log("يدين ستيفن ممتلئة. فضّ يد عشان تطوي السجادة."); return; }
  FUC["prSp" + i].s[0].slots = [null]; PS.hands[h] = { key: PKDEF[id].item, id: id }; fuSnd("cloth"); plAdvance(1); plHudT = 0; plActT = 0;
  log("ستيفن طوى " + fuItName(id) + " بعناية، طيّة على طيّة، وشالها.");
}
function prOnSp() { for (var i = 0; i < PR_SPN; i++) { if (!prSpItem(i)) continue; var o = FUID["prSp" + i], b = BID[o.b]; if (player.floor == o.f && player.x > b.x + o.x - 1 && player.x < b.x + o.x + o.w + 1 && player.y > b.y + o.y - 1 && player.y < b.y + o.y + o.d + 2) return o; } return null; }
var _fuShownR4 = fuShown;
fuShown = function (o) { if (o.kind == "psprd") { if (!prSpItem(o.sp)) return false; prSpSync(o.sp); } return _fuShownR4(o); };
function prPaintPrayerRug(g, W, D, c, c2) {
  var dk = shade(c, -0.3), lt = shade(c, 0.18);
  fR(g, 0, 2, W, D - 4, c); fR(g, 0, 2, W, 1, lt); fR(g, 0, D - 3, W, 1, dk);
  for (var x = 1; x < W; x += 2) { fR(g, x, 0, 1, 2, "#e8dcc0"); fR(g, x, D - 2, 1, 2, "#e8dcc0"); } // الشراشيب
  // الإطار: خطين ذهبي وزخرفة مكررة
  g.strokeStyle = c2; g.lineWidth = 1; g.strokeRect(2.5, 4.5, W - 5, D - 9); g.strokeStyle = shade(c2, -0.25); g.strokeRect(4.5, 6.5, W - 9, D - 13);
  for (var y = 8; y < D - 8; y += 4) { fP(g, 3, y, c2); fP(g, W - 4, y, c2); }
  // المحراب (قوس مدبب) لجهة القبلة + قنديل معلّق
  var mx = W / 2, top = 9; g.fillStyle = dk; g.beginPath(); g.moveTo(7, D - 9); g.lineTo(7, top + 10); g.quadraticCurveTo(7, top + 2, mx, top); g.quadraticCurveTo(W - 7, top + 2, W - 7, top + 10); g.lineTo(W - 7, D - 9); g.closePath(); g.fill();
  g.strokeStyle = c2; g.beginPath(); g.moveTo(7, D - 9); g.lineTo(7, top + 10); g.quadraticCurveTo(7, top + 2, mx, top); g.quadraticCurveTo(W - 7, top + 2, W - 7, top + 10); g.lineTo(W - 7, D - 9); g.stroke();
  fR(g, mx, top + 2, 1, 4, c2); fEl(g, mx + 0.5, top + 8, 1.6, 2, c2); fP(g, mx, top + 7, "#f4e8b0");
  for (var r = 0; r < 4; r++) { var yy = top + 16 + r * 7; fP(g, mx, yy, c2); fP(g, mx - 2, yy + 2, c2); fP(g, mx + 2, yy + 2, c2); fP(g, mx, yy + 4, c2); }
  fR(g, 8, D - 13, W - 16, 1, shade(c, -0.12)); // أثر الطي بالنص
  fR(g, 2, Math.round(D / 2), W - 4, 1, shade(c, -0.08));
}
var _fuDrawRaw0R4 = fuDrawRaw0;
fuDrawRaw0 = function (o) {
  if (o.kind == "psprd") {
    var id = prSpItem(o.sp); if (!id) return; var bx = fuBX(o), by = fuBY(o);
    var c = fuSprite(o, PKDEF[id].item, function (g) { prPaintPrayerRug(g, o.w * FR, o.d * FR, fuCol(id), fuCol2(id) || "#d8b860"); }, o.w, o.d);
    ctx.fillStyle = "rgba(0,0,0,0.12)"; ctx.fillRect(bx + o.x + 0.3, by + o.y + 0.4, o.w, o.d); fuBlit(c, bx + o.x, by + o.y); return;
  }
  _fuDrawRaw0R4(o);
};
var _FU_DLR4 = FU_DL;
FU_DL = function (dl) { var n0 = dl.length; _FU_DLR4(dl); for (var i = n0; i < dl.length; i++) { var u = dl[i].u; if (u && u.kind == "psprd") { dl[i].y = -6e8 + 2; u.by = dl[i].y; } } };
var _fuTouchR4 = fuTouch;
fuTouch = function (o) { if (o.kind == "psprd") { prSpFold(o); return; } _fuTouchR4(o); };

// ---------- 6) مكان أي غرض بالعالم (عشان صوت المنبه والراديو يطلع من مكانهم الحقيقي) ----------
//   يرجع {x, y, f, muf}: muf = قد إيش الصوت مكتوم (داخل درج أو شنطة أو صندوق مسكّر)
function prItemPos(id, depth) {
  depth = depth || 0; var w = hmWhere(id);
  if (w == "hand" || w == "worn") return { x: player.x, y: player.y, f: player.floor, muf: 1 };
  if (w == "ground") { var g = null; OBJS.forEach(function (o) { if (o.it && o.it.id == id) g = o; }); if (g) return { x: g.x, y: g.y, f: g.b ? g.f : 0, muf: 1 }; }
  if (!w) return null;
  var C = FUC[w]; if (C && C.item && depth < 4) { var p = prItemPos(C.item, depth + 1); if (p) p.muf *= 0.45; return p; }
  var o = FUID[w]; if (!o) { var fo = null; FU.forEach(function (q) { if (!fo && q.ct == w) fo = q; }); o = fo; }
  if (!o) return null; var b = BID[o.b], muf = 1;
  var sec = null; C && C.s.forEach(function (s, si) { if (s.slots.indexOf(id) >= 0) sec = si; });
  if (/* أقسام بباب: مسكّرة = صوت مكتوم */ (w == "prNsK" && sec == 1 && !FUS.nsKd) || (w == "prNsL" && sec == 1 && !FUS.nsLd) || (w == "prChest" && !FUS.chO) || (w == "prHamp" && !FUS.hmpO) || w == "prWard" || w == "ward") muf = 0.3;
  return { x: b.x + o.x + o.w / 2, y: b.y + o.y + o.d / 2, f: o.f, b: b, muf: muf };
}
// قوة الصوت عند ستيفن: المسافة، والدور، والجدران (برا البيت يخف كثير)
function prHearVol(p, far) {
  if (!p) return 0; var d = Math.hypot(player.x - p.x, player.y - p.y), bp = bAt(p.x, p.y), bs = bAt(player.x, player.y);
  var v = Math.max(0, 1 - Math.max(0, d - 4) / (far || 50));
  if (bp !== bs) v *= 0.15; else if (bp && player.floor != p.f) v *= 0.25; else if (bp && hmRoomK(player) != hmRoomK({ x: p.x, y: p.y, floor: p.f })) v *= 0.45;
  return v * (p.muf == null ? 1 : p.muf);
}
prRadPos = function () { return prItemPos("pr_radio#1") || { x: player.x, y: player.y, f: player.floor, muf: 1 }; };
prRadTick = (function (prev) { return function () {
  prev(); if (!PR_RAD || !SND.ctx) return;
  try { PR_RAD.out.gain.setTargetAtTime(0.26 * prHearVol(prRadPos(), 48), SND.ctx.currentTime, 0.15); } catch (e) {}
}; })(prRadTick);
prAlmTick = function () {
  if (!FUS.almR || !SND.ctx || !SND.on) return; var c = SND.ctx, now = c.currentTime;
  var vol = Math.max(0.015, prHearVol(prItemPos("pr_clock#1"), 70));
  if (PR_ALM.next < now) PR_ALM.next = now + 0.02; var guard = 0;
  while (PR_ALM.next < now + 0.4 && guard++ < 60) {
    var t = PR_ALM.next, k = Math.floor((t * 1000) % 2100); if (k > 1500) { PR_ALM.next += 0.1; continue; }
    var hi = Math.floor(t * 18) % 2; try { sTone(t, 0.09, hi ? 2950 : 2380, hi ? 2930 : 2370, 0.05 * vol, "sine", 0.001); sTone(t, 0.06, hi ? 7200 : 5900, hi ? 7100 : 5850, 0.015 * vol, "sine", 0.001); } catch (e) {}
    PR_ALM.next += 1 / 18;
  }
};

// ---------- 7) رشاش الماء: 300 مل، كل رشة تنقص، ويتعبّى من الحنفيات والدش والنهر وبقع المطر ----------
HM_AMT.spray = [300, 180, "مل"];
var PR_SPRAY = IT.sill[0];
function prSprayHand() { return ktHand(function (id, k) { return k == "spray"; }); }
var _fuWaterR4 = fuWater;
fuWater = function () {
  var h = prSprayHand(), id = h ? h.id : (fuHas("sill", PR_SPRAY) ? PR_SPRAY : null);
  if (!id) { _fuWaterR4(); return; }
  if (hmAmt(id) < 20) { fuSnd("spray"); log("الرشاش فاضي تقريبًا… يطلع هوا مع قطرات. عبّه من حنفية أو من الدش."); return; }
  hmUse(id, 30); _fuWaterR4(); log("(باقي بالرشاش " + hmAmt(id) + " مل)");
};
function prRefill(id, src) {
  var A = HM_AMT.spray, a = hmAmt(id); if (a >= A[0] - 1) { log("الرشاش مليان أصلًا."); return; }
  fuSt(id).amt = A[0]; if (src == "puddle") fuSt(id).muddy = 1; else if (src != "river") fuSt(id).muddy = 0; else fuSt(id).muddy = 1;
  FUICO2 = {}; fuSnd("pour"); plAdvance(1); plHudT = 0; plActT = 0;
  log({ ksink: "ستيفن فك راس الرشاش وعبّاه من حنفية المطبخ (300 مل).", bsink: "ستيفن عبّى الرشاش من حنفية المغسلة (300 مل).", shower: "ستيفن فتح الدش شوي وعبّى الرشاش… ورجّع سكّره.", river: "ستيفن غطّس الرشاش بنهر الطين… الماء بني وريحته مو حلوة.", puddle: "ستيفن عبّى الرشاش من بقعة مطر. الماء فيه شوية طين." }[src] || "ستيفن عبّى الرشاش.");
}
// لمس الحنفية / المغسلة / الدش والرشاش باليد = يتعبّى
var _fuTouchR4b = fuTouch;
fuTouch = function (o) {
  var h = prSprayHand();
  if (h && (o.id == "ktSinkC" || o.id == "gbSink" || o.id == "gbShower")) { prRefill(h.id, o.id == "ktSinkC" ? "ksink" : (o.id == "gbSink" ? "bsink" : "shower")); return; }
  _fuTouchR4b(o);
};
// لمس النهر أو بقعة ماء بعد المطر والرشاش باليد
var _hitTestR4 = hitTest;
hitTest = function (x, y) {
  var h = prSprayHand();
  if (h && !bAt(x, y)) {
    var dp = Math.hypot(player.x - x, player.y - y);
    if (y > RIVER_S - 4 && player.y > RIVER_S - 40 && dp < 34) { prRefill(h.id, "river"); return null; }
    if (typeof wxPuddleAt == "function" && wxPuddleAt(x, y) && dp < 14) { prRefill(h.id, "puddle"); return null; }
  }
  return _hitTestR4(x, y);
};
// أيقونة الرشاش: بلاستيك أزرق شفاف يبين مستوى الماء
hmK("spray");
var _hmIcoR4 = hmIco;
hmIco = function (g, k, c, c2, rng, st, key) {
  if (k == "spray") {
    var A = HM_AMT.spray, a = st && st.amt != null ? st.amt : A[1], lv = Math.max(0, Math.min(1, a / A[0])), top = 14, bot = 29, wy = Math.round(bot - (bot - top) * lv);
    fR(g, 10, top, 13, bot - top + 1, "rgba(58,138,216,0.55)"); fR(g, 10, top, 1, bot - top, "rgba(200,230,255,0.8)"); fR(g, 22, top, 1, bot - top, shade(c, -0.35));
    if (lv > 0) { fR(g, 11, wy, 11, bot - wy + 1, st && st.muddy ? "rgba(120,96,60,0.75)" : "rgba(120,190,240,0.85)"); fR(g, 11, wy, 11, 1, "rgba(230,245,255,0.9)"); }
    fR(g, 10, bot, 13, 1, shade(c, -0.4)); fR(g, 12, 11, 9, 3, "#e8e8e0"); fR(g, 13, 6, 7, 5, "#f4f4f0"); fR(g, 19, 7, 6, 3, "#f4f4f0"); fP(g, 25, 8, "#8a8a80"); fR(g, 11, 9, 2, 5, "#d8d8d0"); fR(g, 16, 14, 1, 13, "rgba(255,255,255,0.35)");
    return true;
  }
  return _hmIcoR4(g, k, c, c2, rng, st, key);
};

// ---------- 8) نبتة البوتس: أوراق قلبية مبرقشة على عمود طحلب، وعروق متدلية على الأصيص الفخار، وصحن تحته ----------
//   بعد الرش: قطرات تلمع على الورق وتنقط من أطرافه على الصحن (دليل إنها ارتوت)
var PR_DRIP = 0;
FUID.prPlant.x = 138.5; FUID.prPlant.w = 8.5; FUID.prPlant.H = 10;
var PR_LEAVES = (function () { // [x, y, حجم, زاوية الطرف، متدلية؟، عمق]
  var r = mul(4242), L = [], cx = 17, cy = 27;
  for (var i = 0; i < 17; i++) { var a = -Math.PI * (0.05 + 0.9 * r()), rx = 3 + r() * 9, ry = 2 + r() * 10, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry * 0.9 + 6 * r();
    L.push([x, y, 3.6 + r() * 1.1, a + (r() - 0.5) * 0.9, 0, y]); }
  [[9, 41, 3.1, 2.2], [6, 46, 2.9, 2.0], [4, 51, 2.7, 1.9], [3.5, 56, 2.5, 1.7], [25, 41, 3.1, 0.9], [28, 46, 2.9, 1.1], [29.5, 51.5, 2.6, 1.3], [14, 44, 2.9, 1.7], [12.5, 49, 2.6, 1.5]].forEach(function (p) { L.push([p[0], p[1], p[2], p[3], 1, 60]); });
  return L.sort(function (a, b) { return a[5] - b[5]; });
})();
function prLeaf(g, x, y, s, a, c, dk, hl, va, ol) {
  g.save(); g.translate(x, y); g.rotate(a);
  function shape(k) { g.beginPath(); g.moveTo(s * 1.45 * k, 0); g.bezierCurveTo(s * 0.9 * k, -s * 0.95 * k, -s * 0.2, -s * 1.0 * k, -s * 0.35, -s * 0.25); g.lineTo(-s * 0.05, 0); g.lineTo(-s * 0.35, s * 0.25); g.bezierCurveTo(-s * 0.2, s * 1.0 * k, s * 0.9 * k, s * 0.95 * k, s * 1.45 * k, 0); g.fill(); }
  g.fillStyle = ol; shape(1.12); g.fillStyle = c; shape(1);
  g.fillStyle = dk; g.globalAlpha = 0.35; g.beginPath(); g.moveTo(s * 1.4, 0); g.bezierCurveTo(s * 0.9, s * 0.9, -s * 0.2, s * 0.95, -s * 0.3, s * 0.2); g.lineTo(s * 0.2, 0); g.fill(); g.globalAlpha = 1; // نص الورقة بالظل
  g.strokeStyle = dk; g.lineWidth = 0.55; g.beginPath(); g.moveTo(-s * 0.1, 0); g.quadraticCurveTo(s * 0.6, -s * 0.06, s * 1.3, 0); g.stroke();
  if (va) { g.strokeStyle = va; g.lineWidth = 0.6; g.beginPath(); g.moveTo(s * 0.15, -s * 0.2); g.quadraticCurveTo(s * 0.55, -s * 0.55, s * 0.95, -s * 0.3); g.stroke(); g.beginPath(); g.moveTo(s * 0.3, s * 0.15); g.lineTo(s * 0.7, s * 0.35); g.stroke(); }
  g.fillStyle = hl; g.fillRect(s * 0.35, -s * 0.55, 1, 1); g.fillRect(s * 0.75, -s * 0.5, 1, 1);
  g.restore();
}
prPaintPlant = function (o, g, rng) {
  var w = FUS.prPlW, wet = PR_DRIP > performance.now(), dry = w < 0.25, dead = w < 0.08, cx = 17;
  var c = dead ? "#a8904a" : (dry ? "#8a9a3a" : "#3f8f3c"), c0 = dead ? "#8a7a3a" : (dry ? "#6f7f30" : "#2f7430"), dk = dead ? "#6a4a20" : (dry ? "#55621f" : "#1f5a22"), hl = dry ? "#d0c878" : "#9ae07a", va = dead ? null : (dry ? "#d8c860" : "#e6df78"), ol = dead ? "#5a3a1a" : "#163f18";
  // الصحن والأصيص الفخار: حافة مضلعة، لمعة، وأثر الماء
  g.fillStyle = "rgba(0,0,0,0.25)"; g.beginPath(); g.ellipse(cx + 1, 57.5, 12, 2.4, 0, 0, 6.3); g.fill();
  fEl(g, cx, 56, 11, 2.2, "#8a3e22"); fEl(g, cx, 55.4, 10, 1.6, "#c8704a"); if (wet || w > 0.75) fEl(g, cx, 55.6, 7, 0.9, "rgba(120,170,210,0.6)");
  g.fillStyle = "#b85a3a"; g.beginPath(); g.moveTo(cx - 9, 41); g.lineTo(cx + 9, 41); g.lineTo(cx + 6.5, 55); g.lineTo(cx - 6.5, 55); g.closePath(); g.fill();
  fR(g, cx - 10, 38.5, 20, 3.5, "#c86a4a"); fR(g, cx - 10, 38.5, 20, 1, "#e8946a"); fR(g, cx - 10, 41.5, 20, 1, "#7a3018");
  fR(g, cx - 7, 43, 2, 11, "#d88058"); fR(g, cx + 5, 43, 1.5, 11, "#8a3c22"); for (var i = 0; i < 8; i++) fP(g, cx - 5 + rng() * 10, 44 + rng() * 9, "#a85032");
  if (w > 0.5) { g.fillStyle = "rgba(70,30,15,0.28)"; g.fillRect(cx - 7, 50, 14, 5); }
  fR(g, cx - 9, 39.3, 18, 1.4, dead ? "#7a6a4a" : (w > 0.3 ? "#3a2414" : "#6a4a30"));
  // السيقان (تطلع من التربة وتتدلى على الحافة)
  g.strokeStyle = shade(c0, -0.2); g.lineWidth = 0.7; g.beginPath();
  g.moveTo(cx - 6, 40); g.quadraticCurveTo(cx - 12, 44, cx - 13.5, 57); g.moveTo(cx + 6, 40); g.quadraticCurveTo(cx + 13, 44, cx + 12.5, 53); g.moveTo(cx - 2, 40); g.quadraticCurveTo(cx - 4, 45, cx - 4.5, 50);
  for (var s = 0; s < 6; s++) { g.moveTo(cx - 4 + s * 1.6, 40); g.lineTo(cx - 8 + s * 3, 30 - (s % 3) * 3); } g.stroke();
  PR_LEAVES.forEach(function (L, i) {
    var dr = dry ? (L[4] ? 0.25 : 0.55) : 0, a = L[3] + (Math.cos(L[3]) > 0 ? dr : -dr) * (L[4] ? 1 : 1), y = L[1] + (dry && !L[4] ? 2 : 0);
    var back = !L[4] && L[5] < 24, cc = back ? c0 : c; if (dead && i % 3 == 0) cc = "#8a6a3a";
    prLeaf(g, L[0], y, L[2] * (dead ? 0.85 : 1), a, cc, dk, hl, (i % 3 != 1) ? va : null, ol);
    if (wet && i % 2 == 0) { var tx = L[0] + Math.cos(a) * L[2] * 0.7, ty = y + Math.sin(a) * L[2] * 0.7 - 1; fP(g, tx, ty, "#e8f8ff"); fP(g, tx + 1, ty + 1, "rgba(150,205,240,0.9)"); }
  });
  if (dead) { fEl(g, 4, 57, 1.8, 0.9, "#8a6a3a"); fEl(g, 30, 57.5, 1.6, 0.8, "#9a7a4a"); }
};
// قطرات تنقط من أطراف الورق على الصحن وتلمع
var _fuDrawRaw0R4b = fuDrawRaw0;
fuDrawRaw0 = function (o) {
  if (o.kind != "pplant") { _fuDrawRaw0R4b(o); return; }
  var wet0 = PR_DRIP > performance.now(), sp = fuSprite(o, "q" + Math.round(FUS.prPlW * 10) + (wet0 ? "w" : ""), function (g, r) { prPaintPlant(o, g, r); }, o.w, o.d + o.H);
  fuBlit(sp, fuBX(o) + o.x, fuBY(o) + o.y - o.H);
  if (!wet0) return;
  var bx = fuBX(o) + o.x - 0.25, by = fuBY(o) + o.y - o.H - 0.25, t = performance.now(), left = (PR_DRIP - t) / 25000;
  var PX = 1 / FR, sn = function (v) { return Math.round(v * FR) / FR; }; // كل شي على شبكة البكسل
  ctx.fillStyle = "rgba(40,60,80," + (0.14 * Math.min(1, left * 2)).toFixed(3) + ")"; // بقعة الماء بالصحن: صفوف بكسل
  [[-10, 10, 0], [-12, 12, 1], [-9, 9, 2]].forEach(function (r) { ctx.fillRect(sn(bx) + (17 + r[0]) * PX, sn(by) + (57 + r[2]) * PX, (r[1] - r[0]) * PX, PX); });
  PR_LEAVES.forEach(function (L, i) {
    if (i % 3 != 0) return;
    var tx = L[0] + Math.cos(L[3]) * L[2] * 1.3, ty = L[1] + Math.sin(L[3]) * L[2] * 1.3, ph = ((t / (520 + i * 37)) + i * 0.29) % 1, end = Math.max(ty + 3, Math.abs(tx - 17) < 10 ? 55 : 58), yy = ty + (end - ty) * ph * ph;
    var px = sn(bx) + Math.round(tx) * PX;
    if (ph < 0.18) { ctx.fillStyle = "rgba(200,235,255,0.95)"; ctx.fillRect(px, sn(by) + Math.round(ty) * PX, PX, PX * (ph < 0.09 ? 1 : 2)); }
    else { ctx.fillStyle = "rgba(170,215,245,0.85)"; ctx.fillRect(px, sn(by) + Math.round(yy) * PX, PX, PX * 2); }
  });
};
function prMistPlant(id) {
  if (hmAmt(id) < 10) { fuSnd("spray"); log("الرشاش فاضي… عبّه من الحنفية أو المغسلة أو الدش."); return; }
  hmUse(id, 15); FUS.prPlW = Math.min(1, FUS.prPlW + 0.22); PR_DRIP = performance.now() + 25000; FUS.prMistT = absMin();
  fuSnd("spray"); fuClearCache("prPlant"); plAdvance(1); plHudT = 0; plActT = 0;
  log("ستيفن رش نبتة أمه " + (fuSt(id).muddy ? "بماء فيه طين… " : "") + "رشات خفيفة على الورق والتربة. الماء ينقط من أطراف الورق على الصحن. (باقي " + hmAmt(id) + " مل)");
}
var _fuTouchR4c = fuTouch;
fuTouch = function (o) { var h = prSprayHand(); if (o.id == "prPlant" && h) { prMistPlant(h.id); return; } _fuTouchR4c(o); };

// ---------- 9) صندوق البطانيات: نفس خشب الجوز ونفس النحاس برا وبالصورة ----------
//   غطا من ثلاث ألواح، زوايا نحاس، شريطين نحاس بمسامير، قفل بلسان ومفتاح، وبطانة أرز محمّرة من جوا
var PR_CW = "#7a4a2a", PR_BR = "#c8a050", PR_BRL = "#ecd28a", PR_BRD = "#8a6a2a";
function prChestLid(g, x, y, W, D, rng, s) { // s = مقياس البكسل (1 بالعالم، 2.5 بالصورة)
  fWood(g, x, y, W, D, shade(PR_CW, 0.12), rng);
  for (var p = 1; p < 3; p++) fR(g, x, y + Math.round(D * p / 3), W, Math.max(1, s * 0.6), shade(PR_CW, -0.35)); // فواصل الألواح
  fR(g, x, y, W, Math.max(1, s * 0.6), shade(PR_CW, 0.4)); fR(g, x, y + D - Math.max(1, s * 0.6), W, Math.max(1, s * 0.6), shade(PR_CW, -0.4));
  [0.24, 0.76].forEach(function (f) { var sx = x + Math.round(W * f - s * 1.5); fR(g, sx, y, Math.round(s * 3), D, PR_BR); fR(g, sx, y, Math.max(1, s * 0.6), D, PR_BRL); fR(g, sx + Math.round(s * 3) - 1, y, 1, D, PR_BRD); for (var k = 0; k < 4; k++) { var ry = y + Math.round((k + 0.5) * D / 4); fEl(g, sx + s * 1.5, ry, s * 0.7, s * 0.7, PR_BRD); fP(g, sx + s * 1.2, ry - s * 0.3, PR_BRL); } });
  [[x, y, 1, 1], [x + W, y, -1, 1], [x, y + D, 1, -1], [x + W, y + D, -1, -1]].forEach(function (c) { var L = Math.round(s * 5), T = Math.max(1, Math.round(s * 1.4)); fR(g, c[2] > 0 ? c[0] : c[0] - L, c[3] > 0 ? c[1] : c[1] - T, L, T, PR_BR); fR(g, c[2] > 0 ? c[0] : c[0] - T, c[3] > 0 ? c[1] : c[1] - L, T, L, PR_BR); fP(g, c[0] + c[2] * s * 2, c[1] + c[3] * s * 0.7, PR_BRL); });
}
function prChestFront(g, x, y, W, H, rng, s, lockUp) {
  fWood(g, x, y, W, H, PR_CW, rng); fR(g, x, y, W, Math.max(1, s * 0.8), shade(PR_CW, 0.3)); fR(g, x, y + H - Math.max(1, s), W, Math.max(1, s), shade(PR_CW, -0.45));
  fR(g, x, y + Math.round(H * 0.5), W, Math.max(1, s * 0.5), shade(PR_CW, -0.3)); // فاصل لوحين
  [0.24, 0.76].forEach(function (f) { var sx = x + Math.round(W * f - s * 1.5); fR(g, sx, y, Math.round(s * 3), H, PR_BR); fR(g, sx, y, Math.max(1, s * 0.6), H, PR_BRL); fEl(g, sx + s * 1.5, y + H * 0.3, s * 0.7, s * 0.7, PR_BRD); fEl(g, sx + s * 1.5, y + H * 0.75, s * 0.7, s * 0.7, PR_BRD); });
  fR(g, x, y, Math.round(s * 1.4), H, PR_BR); fR(g, x + W - Math.round(s * 1.4), y, Math.round(s * 1.4), H, PR_BR); // زوايا
  var lx = x + W / 2 - s * 2.5; fR(g, lx, y + (lockUp ? s : 0), Math.round(s * 5), Math.round(s * 6), PR_BR); fR(g, lx, y + (lockUp ? s : 0), Math.round(s * 5), Math.max(1, s * 0.6), PR_BRL); fR(g, lx + s * 5 - 1, y, 1, Math.round(s * 6), PR_BRD);
  fEl(g, x + W / 2, y + s * 3, s * 0.7, s * 0.7, "#2a1810"); fR(g, x + W / 2 - s * 0.25, y + s * 3, Math.max(1, s * 0.5), Math.round(s * 1.4), "#2a1810"); // ثقب المفتاح
  fR(g, x + s * 2, y + H - 1, Math.round(s * 3), Math.max(1, s), shade(PR_CW, -0.55)); fR(g, x + W - s * 5, y + H - 1, Math.round(s * 3), Math.max(1, s), shade(PR_CW, -0.55)); // الرجول
}
function prChestInside(g, x, y, W, D, rng, s) {
  var ce = "#a8603a"; fR(g, x, y, W, D, "#3a2214");
  fWood(g, x + s * 2, y + s * 2, W - s * 4, D - s * 3, ce, rng); // بطانة خشب الأرز
  g.fillStyle = "rgba(0,0,0,0.35)"; g.fillRect(x + s * 2, y + s * 2, W - s * 4, s * 3); g.fillRect(x + s * 2, y + s * 2, s * 2, D - s * 3); g.fillStyle = "rgba(0,0,0,0.15)"; g.fillRect(x + W - s * 4, y + s * 2, s * 2, D - s * 3);
  fR(g, x, y, W, Math.max(1, s * 0.8), PR_BR); fR(g, x, y + D - Math.max(1, s * 0.8), W, Math.max(1, s * 0.8), PR_BR); fR(g, x, y, Math.max(1, s * 0.8), D, PR_BR); fR(g, x + W - Math.max(1, s * 0.8), y, Math.max(1, s * 0.8), D, PR_BR);
}
function prChestLidIn(g, x, y, W, H, rng, s) { // الغطا مرفوع لورا: نشوف وجهه الداخلي مضغوط
  fWood(g, x, y, W, H, shade(PR_CW, 0.2), rng); fR(g, x + s * 3, y + s * 2, W - s * 6, Math.max(1, s), shade(PR_CW, -0.2)); fR(g, x + s * 3, y + H - s * 3, W - s * 6, Math.max(1, s), shade(PR_CW, -0.2));
  g.strokeStyle = shade(PR_CW, -0.25); g.lineWidth = Math.max(1, s * 0.8); g.beginPath(); g.moveTo(x + s * 3, y + s * 2); g.lineTo(x + W - s * 3, y + H - s * 3); g.stroke(); // دعامة مايلة
  fR(g, x, y, W, Math.max(1, s * 0.8), PR_BR); fR(g, x, y + H - 1, W, 1, shade(PR_CW, -0.5));
  [0.2, 0.8].forEach(function (f) { fR(g, x + W * f - s * 2, y + H - s * 2, Math.round(s * 4), Math.round(s * 3), PR_BR); fP(g, x + W * f, y + H - s, PR_BRD); }); // المفصلات
}
prPaintChest = function (o, g, rng) {
  var W = o.w * FR, D = o.d * FR, HH = o.H * FR, sl = FUC.prChest.s[0].slots.filter(function (z) { return z; });
  if (FUS.chO) { prChestLidIn(g, 0, -11, W, 11, rng, 1); prChestInside(g, 0, 0, W, D, rng, 1); sl.slice(0, 5).forEach(function (id, i) { var cw = (W - 8) / 5; fR(g, 4 + i * cw, 4, cw - 1, D - 6, fuCol(id)); fR(g, 4 + i * cw, 4, cw - 1, 1, shade(fuCol(id), 0.2)); fR(g, 4 + i * cw, 7, cw - 1, 1, shade(fuCol(id), -0.15)); }); }
  else prChestLid(g, 0, 0, W, D, rng, 1);
  prChestFront(g, 0, D, W, HH, rng, 1, !FUS.chO);
};
prBgChest = function (g, S, C, rng) {
  var W = S.W; fWood(g, 0, 0, W, S.H, "#c8783e", rng); g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(0, 0, W, S.H); // أرضية الغرفة
  g.fillStyle = "rgba(0,0,0,0.3)"; g.fillRect(18, 44, 210, 124);
  if (FUS.chO) {
    prChestLidIn(g, 12, 4, W - 24, 36, rng, 2.5); fuHit(12, 4, W - 24, 36, { act: "chO" });
    prChestInside(g, 12, 40, W - 24, 118, rng, 2.5); prChestFront(g, 12, 158, W - 24, 18, rng, 2.5, false);
    fuLabel(g, "انقر الغطا يتسكّر", W / 2, 180, "#3a2414");
  } else {
    prChestLid(g, 12, 40, W - 24, 118, rng, 2.5); prChestFront(g, 12, 158, W - 24, 18, rng, 2.5, true);
    fuHit(12, 40, W - 24, 136, { act: "chO" }); fuLabel(g, "انقر الغطا يرتفع", W / 2, 32, "#3a2414");
  }
};
// ---------- 10) لوحة الخط انشالت (الجولة 5): مكانها ساعة جدارية بكسل بـ p6 ----------

// ---------- 11) كريم اليدين: صورة ليدين ستيفن (الكف لفوق)، تختار كم غرام، يطلع بوسط الكفين، وتفركه بإصبعك ----------
//   الكريم طبقة سماكة لكل بكسل: الكتلة بيضاء، واللي تفركه ينفرد طبقة بيضاء خفيفة جدًا، ومع الوقت يتشرّب بالجلد
HM_AMT.pr_hcream = [75, 41, "غ"];
var PR_HC = null, PRHW = 200, PRHH = 150;
function prHandGeo() { // [cx, اتجاه الإبهام]
  return [[62, -1], [138, 1]];
}
function prHandPath(g, cx, sd) {
  function cap(x, y, w, len, ang) { g.save(); g.translate(x, y); g.rotate(ang); g.beginPath(); g.moveTo(-w / 2, 0); g.lineTo(-w / 2, -len + w / 2); g.arc(0, -len + w / 2, w / 2, Math.PI, 0); g.lineTo(w / 2, 0); g.closePath(); g.fill(); g.restore(); }
  g.beginPath(); g.moveTo(cx - 20, 66); g.quadraticCurveTo(cx - 22, 96, cx - 15, 110); g.lineTo(cx + 15, 110); g.quadraticCurveTo(cx + 22, 96, cx + 20, 66); g.quadraticCurveTo(cx, 60, cx - 20, 66); g.fill(); // الكف
  g.fillRect(cx - 14, 104, 28, 46); // المعصم
  [[14, 35, 9.4, 0.07], [4.6, 39, 9.8, 0.02], [-4.8, 37, 9.4, -0.03], [-13.6, 29, 8.4, -0.09]].forEach(function (f) { cap(cx + sd * f[0], 70, f[2], f[1], sd * f[3]); }); // السبابة (جنب الإبهام) → الخنصر
  cap(cx + sd * 18, 98, 10, 26, sd * 0.85); // الإبهام
}
function prHandBuild() {
  var cv = mk(PRHW, PRHH), g = cv.getContext("2d"), mask = new Uint8Array(PRHW * PRHH), skin = mk(PRHW, PRHH), s = skin.getContext("2d"), n = 0;
  g.fillStyle = "#fff"; prHandGeo().forEach(function (h) { prHandPath(g, h[0], h[1]); });
  var d = g.getImageData(0, 0, PRHW, PRHH).data; for (var i = 0; i < PRHW * PRHH; i++) if (d[i * 4 + 3] > 128) { mask[i] = 1; n++; }
  // الجلد: لون ستيفن، وسط الكف أفتح، الأطراف أغمق، خطوط الكف وثنيات الأصابع
  var top = fuEqAll().map(function (z) { return z; }).filter(function (z) { var k = fuIK(z); return ["shirt", "tee", "sweater", "hoodie", "jacket", "coat", "pajama", "blazer"].indexOf(k) >= 0; }), slv = top.length ? fuCol(top[top.length - 1]) : null;
  var img = s.createImageData(PRHW, PRHH), D = img.data;
  for (var y = 0; y < PRHH; y++) for (var x = 0; x < PRHW; x++) { var i2 = y * PRHW + x; if (!mask[i2]) continue; var edge = 0; for (var k = 1; k <= 2; k++) if (!mask[i2 - k] || !mask[i2 + k] || !mask[i2 - k * PRHW] || !mask[i2 + k * PRHW]) edge = Math.max(edge, 3 - k);
    var r = 224, gg = 172, b = 132; if (edge == 2) { r = 168; gg = 116; b = 84; } else if (edge == 1) { r = 200; gg = 146; b = 108; }
    prHandGeo().forEach(function (h) { var dx = x - h[0], dy = y - 86; var q = Math.max(0, 1 - (dx * dx / 300 + dy * dy / 420)); r += q * 12; gg += q * 10; b += q * 14; }); // وسط الكف وردي فاتح
    D[i2 * 4] = r; D[i2 * 4 + 1] = gg; D[i2 * 4 + 2] = b; D[i2 * 4 + 3] = 255; }
  s.putImageData(img, 0, 0);
  s.strokeStyle = "rgba(150,96,66,0.75)"; s.lineWidth = 1;
  prHandGeo().forEach(function (h) { var cx = h[0], sd = h[1];
    s.beginPath(); s.moveTo(cx - sd * 19, 78); s.quadraticCurveTo(cx, 74, cx + sd * 12, 70); s.stroke(); // خط القلب
    s.beginPath(); s.moveTo(cx + sd * 17, 86); s.quadraticCurveTo(cx, 84, cx - sd * 14, 88); s.stroke(); // خط العقل
    s.beginPath(); s.moveTo(cx + sd * 14, 82); s.quadraticCurveTo(cx + sd * 4, 98, cx + sd * 8, 110); s.stroke(); // خط الحياة
    s.strokeStyle = "rgba(150,96,66,0.55)"; for (var f = 0; f < 4; f++) { var fx = cx + sd * [14, 4.6, -4.8, -13.6][f], L = [35, 39, 37, 29][f]; [70 - L * 0.35, 70 - L * 0.65].forEach(function (yy) { s.beginPath(); s.moveTo(fx - 3, yy); s.lineTo(fx + 3, yy); s.stroke(); }); }
    s.fillStyle = "rgba(255,230,210,0.5)"; s.fillRect(cx - 3, 112, 6, 1); s.strokeStyle = "rgba(150,96,66,0.75)";
    if (slv) { s.fillStyle = slv; s.fillRect(cx - 16, 128, 32, 22); s.fillStyle = shade(slv, 0.2); s.fillRect(cx - 16, 128, 32, 2); s.fillStyle = shade(slv, -0.25); s.fillRect(cx - 16, 130, 32, 1); } });
  return { mask: mask, skin: skin, n: n };
}
function prOpenCream(id) {
  var B = prHandBuild();
  PR_HC = { id: id, sel: 0.4, used: 0, A: new Float32Array(PRHW * PRHH), cov: new Uint8Array(PRHW * PRHH), mask: B.mask, skin: B.skin, n: B.n, load: 0, last: null, t: performance.now() };
  paused = true; buildMenu("hcream"); ov.className = "show"; fuSnd("click");
}
function prHcCov() { var c = 0, m = PR_HC.mask, v = PR_HC.cov; for (var i = 0; i < m.length; i++) if (m[i] && (v[i] || PR_HC.A[i] > 0.00003)) c++; return c / PR_HC.n; }
function prHcPaint(cv) {
  var H = PR_HC, g = cv.getContext("2d"); g.imageSmoothingEnabled = false;
  fR(g, 0, 0, PRHW, PRHH, "#5a4a3e"); for (var y = 0; y < PRHH; y += 6) fR(g, 0, y, PRHW, 1, "#54453a"); // طاولة
  g.drawImage(H.skin, 0, 0);
  var img = g.getImageData(0, 0, PRHW, PRHH), D = img.data, A = H.A, m = H.mask;
  for (var i = 0; i < A.length; i++) { if (!m[i] || A[i] <= 0) continue; var al = 1 - Math.exp(-A[i] * 1100); if (A[i] > 0.00003) H.cov[i] = 1; al = Math.min(0.94, al);
    var w = al > 0.6 ? 250 : 255; D[i * 4] += (w - D[i * 4]) * al; D[i * 4 + 1] += (w - D[i * 4 + 1]) * al; D[i * 4 + 2] += (w - 4 - D[i * 4 + 2]) * al; }
  g.putImageData(img, 0, 0);
  // لمعة الكريم الكثيف
  for (var j = PRHW; j < A.length - PRHW; j++) if (A[j] > 0.0012 && A[j - PRHW] < 0.0012) { g.fillStyle = "rgba(255,255,255,0.9)"; g.fillRect(j % PRHW, Math.floor(j / PRHW), 1, 1); }
  for (var j2 = PRHW; j2 < A.length - PRHW; j2++) if (A[j2] > 0.0012 && A[j2 + PRHW] < 0.0012) { g.fillStyle = "rgba(190,180,170,0.8)"; g.fillRect(j2 % PRHW, Math.floor(j2 / PRHW), 1, 1); }
}
function prHcDab() {
  var H = PR_HC, have = hmAmt(H.id), q = Math.min(H.sel, have); if (q < 0.05) { log("علبة الكريم خلصت."); return; }
  hmUse(H.id, q); H.used += q; fuSnd("cloth");
  prHandGeo().forEach(function (h) { var mass = q / 2, cx = h[0] + (Math.random() * 4 - 2), cy = 86 + (Math.random() * 4 - 2), R = 2.5 + Math.sqrt(q) * 5, px = [];
    for (var y = Math.floor(cy - R); y <= cy + R; y++) for (var x = Math.floor(cx - R); x <= cx + R; x++) { var dd = (x - cx) * (x - cx) + (y - cy) * (y - cy); if (dd <= R * R) px.push([y * PRHW + x, 1 - dd / (R * R) * 0.6]); }
    var tw = px.reduce(function (s, p) { return s + p[1]; }, 0); px.forEach(function (p) { H.A[p[0]] += mass * p[1] / tw; }); });
}
function prHcRub(x0, y0, x1, y1) {
  var H = PR_HC, A = H.A, m = H.mask, n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0))), rf = 4.5;
  for (var s = 0; s <= n; s++) { var x = x0 + (x1 - x0) * s / n, y = y0 + (y1 - y0) * s / n, list = [];
    for (var yy = Math.floor(y - rf); yy <= y + rf; yy++) for (var xx = Math.floor(x - rf); xx <= x + rf; xx++) { if (xx < 0 || yy < 0 || xx >= PRHW || yy >= PRHH) continue; if ((xx - x) * (xx - x) + (yy - y) * (yy - y) > rf * rf) continue; var i = yy * PRHW + xx; if (m[i]) list.push(i); }
    if (!list.length) continue;
    list.forEach(function (i) { var p = A[i] * 0.3; A[i] -= p; H.load += p; });
    var dep = H.load * 0.12; H.load -= dep; list.forEach(function (i) { A[i] += dep / list.length; });
  }
}
function prHcDone() {
  var H = PR_HC; if (!H) return; var cov = prHcCov(), left = 0; for (var i = 0; i < H.A.length; i++) if (H.A[i] > 0.0012) left += H.A[i];
  if (H.used > 0) { FUS.handCr = absMin(); FUS.handCrQ = Math.round(cov * 100) / 100; }
  var msg = H.used <= 0 ? "ستيفن فتح علبة الكريم وسكّرها بدون ما ياخذ شي." :
    (cov < 0.35 ? "ستيفن حط " + hmFmtG(H.used) + " كريم بس ما فركه زين… أجزاء من يدينه لسا ناشفة." :
    (H.used / Math.max(0.2, cov) > 2.2 ? "ستيفن حط " + hmFmtG(H.used) + " كريم… كثير. يدينه صارت دهنية وتزلق، وكل شي يمسكه بيعلّم عليه." :
    "ستيفن فرك " + hmFmtG(H.used) + " كريم على يدينه (" + Math.round(cov * 100) + "%). صارت ناعمة وريحتها ورد."));
  if (left > 0.15) msg += " وباقي كتلة كريم أبيض ما انفركت.";
  if (FUS.hDirty && H.used > 0) msg += " (يدينه كانت وسخة… الكريم ما يغني عن الغسيل.)";
  if (H.used > 0) plAdvance(Math.max(1, Math.round(cov * 2)));
  log(msg); PR_HC = null; closeMenu();
}
function prCreamUI() {
  var H = PR_HC; if (!H) { closeMenu(); return; }
  fuWideCard(true); items.innerHTML = ""; setTitle(fuItName(H.id).split(" · ")[0]);
  var wrap = document.createElement("div"); wrap.className = "fuw2"; var left = document.createElement("div"); left.className = "fucvw";
  var cv = document.createElement("canvas"); cv.width = PRHW; cv.height = PRHH; cv.className = "fucv"; cv.style.touchAction = "none"; cv.style.setProperty("width", "100%", "important"); cv.style.setProperty("max-width", "440px", "important"); left.appendChild(cv);
  var side = document.createElement("div"); side.className = "fuside"; wrap.appendChild(left); wrap.appendChild(side); items.appendChild(wrap);
  var info = document.createElement("div"); info.className = "funote"; side.appendChild(info);
  function upd() { info.textContent = "الكمية اللي بتاخذها: " + hmFmtG(H.sel) + " · حطيت: " + hmFmtG(H.used) + " · المغطى من يدينك: " + Math.round(prHcCov() * 100) + "% · بالعلبة: " + hmFmtG(hmAmt(H.id)) + ". خذ كريم وبعدين افرك بإصبعك على الكفين والأصابع."; }
  var row = document.createElement("div"); row.style.cssText = "display:flex;gap:6px;flex-wrap:wrap;margin:6px 0";
  [["− 0.5", -0.5], ["− 0.1", -0.1], ["+ 0.1", 0.1], ["+ 0.5", 0.5]].forEach(function (b) { var e = document.createElement("button"); e.className = "it"; e.style.flex = "1"; e.textContent = b[0].split(" ").join(""); e.onclick = function () { H.sel = Math.max(0.1, Math.min(3, Math.round((H.sel + b[1]) * 10) / 10)); fuSnd("key"); upd(); }; row.appendChild(e); });
  side.appendChild(row);
  fuMkBtn(side, "خذ من العلبة وحطه بوسط الكفين", function () { prHcDab(); prHcPaint(cv); upd(); });
  fuMkBtn(side, "خلاص", function () { prHcDone(); });
  fuMkBtn(side, "رجوع", function () { prHcDone(); }, "cancel");
  function pos(ev) { var rc = cv.getBoundingClientRect(); return [(ev.clientX - rc.left) / rc.width * PRHW, (ev.clientY - rc.top) / rc.height * PRHH]; }
  cv.addEventListener("pointerdown", function (ev) { ev.preventDefault(); H.last = pos(ev); try { cv.setPointerCapture(ev.pointerId); } catch (e) {} });
  cv.addEventListener("pointermove", function (ev) { if (!H.last) return; ev.preventDefault(); var q = pos(ev); prHcRub(H.last[0], H.last[1], q[0], q[1]); H.last = q; prHcPaint(cv); });
  function up() { if (!H.last) return; H.last = null; upd(); } cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
  prHcPaint(cv); upd();
  // الكريم الرقيق يتشرّب بالجلد شوي شوي (يبقى لمعة خفيفة)
  (function loop() { if (PR_HC !== H || !cv.isConnected) return; var now = performance.now(), dt = Math.min(0.5, (now - H.t) / 1000); H.t = now; var A = H.A; for (var i = 0; i < A.length; i++) if (A[i] > 0 && A[i] < 0.0006) A[i] = Math.max(0.000035, A[i] - 0.0000025 * dt); prHcPaint(cv); setTimeout(loop, 400); })();
}
var _bmR4 = buildMenu;
buildMenu = function (page) { if (page == "hcream") { prCreamUI(); return; } _bmR4(page); };
// زر واحد بس لكريم اليدين ومزيل المكياج (كان فيه زرين: واحد عام للعلب وواحد خاص)
var _fuUseActsR4 = fuUseActs;
fuUseActs = function (h, id, k, st, o, ok, a) { var n0 = a.length; _fuUseActsR4(h, id, k, st, o, ok, a); if (id.indexOf("pr_hcream") == 0 || id.indexOf("pr_mkrem") == 0) a.splice(n0, a.length - n0); };
// زر الرشاش: يرش اللي قدامه (أصص النافذة، نبتة أمه) وإلا بالهوا، وكل رشة تنقص من الماء
fuUseActs = (function (prev) { return function (h, id, k, st, o, ok, a) {
  var n0 = a.length; prev(h, id, k, st, o, ok, a); if (k != "spray") return;
  for (var i = n0; i < a.length; i++) if (a[i][0] == "رش الأصص") a[i] = ["رش", function () {
    if (fuHere(FUID.win) && fuDist(FUID.win, player.x, player.y) < 8) { fuWater(); return; }
    if (hmNear("prPlant", 8) && player.floor == 1) { prMistPlant(id); return; }
    if (!hmUse(id, 3)) { fuSnd("spray"); log("الرشاش فاضي… يطلع هوا بس."); return; } fuSnd("spray"); log("ستيفن رش ماء بالهوا. (باقي " + hmAmt(id) + " مل)");
  }];
}; })(fuUseActs);
// ================= الجولة 5: ساعة جدارية بكسل، سلة الغسيل، نوافذ ما توقف الوقت، المقبس والشاحن وبطارية الجوال =================
//   قاعدة: كل شي بالعالم بكسل (fuSprite) — ممنوع رسم vector أو نص خط بالعالم.

// ---------- 1) لوحة «وجعل بينكم مودة» انشالت، ومكانها ساعة جدارية خشب ----------
(function () {
  var o = FUID.prCalli; o.kind = "wclock"; o.n = "ساعة جدارية"; o.w = 4.5; o.d = 4.5; o.x = 37.75; o.y = 135.3;
})();
function prClockT() { return Math.floor(clockMin) % 1440; }
function prPaintWClock(o, g) {
  // دائرة بكسل بكسل: إطار خشب جوز، وجه كريمي، 12 علامة، عقربين نحاس غامق. كل شي على شبكة 18×18
  var N = 18, c = 9, t = prClockT();
  for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) {
    var dx = x + 0.5 - c, dy = y + 0.5 - c, r = Math.sqrt(dx * dx + dy * dy), col = null;
    if (r <= 9) col = "#3a2214";
    if (r <= 8.2) col = (dx + dy < -3) ? "#8a5a34" : (dx + dy > 4 ? "#5a361e" : "#6e4428"); // ضوء من فوق يسار
    if (r <= 7) col = (dx + dy > 5) ? "#e6dcc4" : "#f4ecd6";
    if (r <= 7 && r > 6.3) col = "#d8ccb0"; // ظل داخلي على حافة الوجه
    if (col) fP(g, x, y, col);
  }
  for (var k = 0; k < 12; k++) { // العلامات: 12 و3 و6 و9 أوضح
    var a = k / 12 * Math.PI * 2, rr = 5.6, tx = Math.round(c - 0.5 + Math.sin(a) * rr), ty = Math.round(c - 0.5 - Math.cos(a) * rr);
    fP(g, tx, ty, k % 3 == 0 ? "#2a2018" : "#8a7a64");
  }
  function hand(ang, len, col) { // خط بكسل (بريزنهام تقريبي) من المركز
    for (var s = 0; s <= len * 2; s++) { var L = s / 2, px = Math.round(c - 0.5 + Math.sin(ang) * L), py = Math.round(c - 0.5 - Math.cos(ang) * L); fP(g, px, py, col); }
  }
  var hA = ((t / 60) % 12) / 12 * Math.PI * 2, mA = (t % 60) / 60 * Math.PI * 2;
  hand(hA, 3.4, "#2a2018"); hand(mA, 5.2, "#3a2c20");
  fP(g, 8, 8, "#c8a050"); fP(g, 5, 4, "rgba(255,255,255,0.75)"); fP(g, 4, 5, "rgba(255,255,255,0.45)"); // المحور + لمعة الزجاج
}
var _fuDrawRaw0R5 = fuDrawRaw0;
fuDrawRaw0 = function (o) {
  if (o.kind == "wclock") {
    var t = prClockT(); if (o._ck !== t) { fuClearCache(o.id); o._ck = t; }
    fuBlit(fuSprite(o, "c" + t, function (g) { prPaintWClock(o, g); }, o.w, o.d), fuBX(o) + o.x, fuBY(o) + o.y); return;
  }
  if (o.kind == "hamper") { prDrawHamper(o); return; }
  if (o.kind == "socket") { prDrawSocket(o); return; }
  _fuDrawRaw0R5(o);
};
function prClockSay(t) {
  var h = Math.floor(t / 60), m = t % 60, h12 = h % 12 || 12;
  var part = h < 4 ? "بالليل" : h < 6 ? "الفجر" : h < 12 ? "الصبح" : h < 15 ? "الظهر" : h < 18 ? "العصر" : h < 20 ? "المغرب" : "بالليل";
  return h12 + ":" + ("0" + m).slice(-2) + " " + part;
}

// ---------- 2) سلة الغسيل: مربعة بالعالم وبالنافذة، والغطا يتسند على جنبها لما ينفتح ----------
prPaintHamp = function (o, g, rng) {
  var W = o.w * FR, D = o.d * FR, HH = o.H * FR, w1 = "#c8a46a", w2 = "#a8844a", w3 = "#8a6a38";
  fR(g, 1, D, W - 2, HH, w2);
  for (var y = D; y < D + HH; y += 3) for (var x = 1; x < W - 1; x += 4) { var off = ((y - D) / 3) % 2 ? 2 : 0; fR(g, x + off, y, 3, 2, w1); fP(g, x + off + 1, y, shade(w1, 0.15)); }
  fR(g, 1, D, W - 2, 2, w3); fR(g, 1, D + HH - 2, W - 2, 2, w3); fR(g, 1, D, 1, HH, shade(w2, -0.25)); fR(g, W - 2, D, 1, HH, shade(w2, -0.3));
  fR(g, 3, D + 4, 4, 2, w3); fR(g, W - 7, D + 4, 4, 2, w3);
  if (FUS.hmpO) {
    fR(g, 0, 0, W, D + 1, w3); fR(g, 2, 2, W - 4, D - 3, "#2a1e10"); fR(g, 2, 2, W - 4, 3, "#4a3620"); // الحافة + الداخل الغامق + جدار السلة الخلفي
    FUC.prHamp.s[0].slots.filter(function (z) { return z; }).slice(0, 4).forEach(function (id, i) { var c = fuCol(id); fR(g, 4 + (i % 2) * 9, 6 + Math.floor(i / 2) * 6, 8, 4, c); fR(g, 5 + (i % 2) * 9, 6 + Math.floor(i / 2) * 6, 5, 1, shade(c, 0.15)); });
  } else {
    fR(g, 0, 0, W, D + 1, w1); for (var yy = 2; yy < D; yy += 3) for (var xx = 2; xx < W - 2; xx += 4) fR(g, xx + ((yy / 3) % 2 ? 2 : 0), yy, 2, 1, w2);
    fR(g, 0, 0, W, 1, shade(w1, 0.3)); fR(g, 0, D, W, 1, w3); fR(g, W / 2 - 3, D / 2 - 1, 6, 2, w3);
  }
};
// الغطا المسنود على الجنب اليسار (بالعالم): شريحة خوص مايلة من حافة السلة للأرض
function prPaintHampLid(o, g) {
  var D = o.d * FR, HH = o.H * FR, R = 11, L = 1, w1 = "#c8a46a", w2 = "#a8844a", w3 = "#8a6a38";
  for (var y = 0; y < D + HH; y++) {
    var xr = y <= D ? R : R - (y - D) * (R - L) / HH, xl = y >= HH ? L : R - y * (R - L) / HH;
    xl = Math.round(xl); xr = Math.round(xr); if (xr - xl < 1) continue;
    for (var x = xl; x < xr; x++) fP(g, x, y, y % 3 == 2 ? w3 : ((((x + (Math.floor(y / 3) % 2) * 2) >> 1) % 2) ? w1 : w2));
    fP(g, xl, y, w3); fP(g, xr - 1, y, shade(w1, 0.2));
  }
}
function prDrawHamper(o) {
  var bx = fuBX(o), by = fuBY(o);
  if (FUS.hmpO) fuBlit(fuSprite(o, "lid", function (g) { prPaintHampLid(o, g); }, 3, o.d + o.H + 1), bx + o.x - 2.75, by + o.y - o.H);
  var c = fuSprite(o, hmSl("prHamp") + "|" + FUS.hmpO + "r5", function (g, r) { g.translate(0, 8); prPaintHamp(o, g, r); }, o.w, o.d + o.H + 2);
  fuBlit(c, bx + o.x, by + o.y - o.H - 2);
}
// النافذة: نفس السلة المربعة من فوق بزاوية، خوص مجدول حقيقي، والغطا يتسند على جنبها اليمين (انقره يتسكّر)
function prWeave(g, x0, y0, w, h, c1, c2, c3, cell) {
  cell = cell || 6;
  for (var y = y0; y < y0 + h; y += cell / 2) for (var x = x0; x < x0 + w; x += cell) {
    var off = (Math.round((y - y0) / (cell / 2)) % 2) ? cell / 2 : 0, xx = x + off - cell / 2, ww = Math.min(cell - 1, x0 + w - xx);
    if (xx < x0) { ww -= x0 - xx; xx = x0; } if (ww <= 0) continue;
    fR(g, xx, y, ww, cell / 2 - 1, c1); fR(g, xx, y, ww, 1, shade(c1, 0.18)); fR(g, xx + ww - 1, y, 1, cell / 2 - 1, c3);
  }
  for (var yy = y0 + cell / 2 - 1; yy < y0 + h; yy += cell / 2) fR(g, x0, yy, w, 1, c2);
}
function prBgHampR5(g, S, C, rng) {
  // أرضية خشب مثل الغرفة
  fR(g, 0, 0, S.W, S.H, "#a8602f");
  for (var py = 0; py < S.H; py += 14) { fR(g, 0, py, S.W, 1, "#7a4220"); for (var px = (py / 14 % 2) * 40; px < S.W; px += 80) fR(g, px, py, 1, 14, "#7a4220"); fR(g, 0, py + 1, S.W, 1, "#b8703a"); }
  var w1 = "#c8a46a", w2 = "#8a6a38", w3 = "#a8844a", X0 = 34, X1 = 190, Y0 = 18, Y1 = 126, YB = 184;
  fR(g, X0 + 4, YB, X1 - X0, 6, "rgba(0,0,0,0.28)"); fR(g, X1, Y1 + 8, 6, YB - Y1 - 2, "rgba(0,0,0,0.22)"); // ظل السلة على الأرض
  // الواجهة الأمامية: أعواد قائمة وخوص أفقي
  prWeave(g, X0, Y1, X1 - X0, YB - Y1, w1, w2, w3, 8);
  for (var sx = X0 + 6; sx < X1; sx += 16) fR(g, sx, Y1, 2, YB - Y1, "rgba(90,60,30,0.35)");
  fR(g, X0, YB - 5, X1 - X0, 5, w2); fR(g, X0, YB - 5, X1 - X0, 1, shade(w2, 0.2)); fR(g, X0, Y1, 2, YB - Y1, shade(w3, -0.3)); fR(g, X1 - 2, Y1, 2, YB - Y1, shade(w3, -0.35));
  fR(g, X0 + 18, Y1 + 18, 16, 5, w2); fR(g, X1 - 34, Y1 + 18, 16, 5, w2); fR(g, X0 + 20, Y1 + 19, 12, 2, "#2a1e10"); fR(g, X1 - 32, Y1 + 19, 12, 2, "#2a1e10"); // فتحات المقابض
  if (FUS.hmpO) {
    // الحافة العلوية (سميكة) والداخل: جدار خلفي بخوص يغمق لتحت، والجوانب أغمق، والقاع
    fR(g, X0, Y0, X1 - X0, Y1 - Y0, w2);
    fR(g, X0 + 6, Y0 + 6, X1 - X0 - 12, Y1 - Y0 - 10, "#2a1e10");
    prWeave(g, X0 + 6, Y0 + 6, X1 - X0 - 12, 26, "#6a5030", "#3a2a18", "#4a3820", 8);
    fR(g, X0 + 6, Y0 + 6, X1 - X0 - 12, 26, "rgba(20,12,4,0.25)"); fR(g, X0 + 6, Y0 + 22, X1 - X0 - 12, 10, "rgba(20,12,4,0.35)");
    fR(g, X0 + 6, Y0 + 6, 6, Y1 - Y0 - 10, "rgba(20,12,4,0.45)"); fR(g, X1 - 12, Y0 + 6, 6, Y1 - Y0 - 10, "rgba(20,12,4,0.45)");
    prWeave(g, X0, Y0, X1 - X0, 6, w1, w2, w3, 6); prWeave(g, X0, Y1 - 4, X1 - X0, 6, w1, w2, w3, 6);
    fR(g, X0, Y0, 6, Y1 - Y0, w3); fR(g, X1 - 6, Y0, 6, Y1 - Y0, shade(w3, -0.1)); fR(g, X0, Y0, X1 - X0, 1, shade(w1, 0.3));
    // الغطا مسنود على الجنب اليمين: طرفه فوق على الحافة وطرفه تحت على الأرض
    var LX0 = X1 + 1, LX1 = X1 + 34;
    for (var y = Y0; y <= YB + 2; y++) {
      var xl = y <= Y1 ? LX0 : LX0 + (y - Y1) * (LX1 - LX0) / (YB + 2 - Y1), xr = y >= Y0 + 62 ? LX1 : LX0 + (y - Y0) * (LX1 - LX0) / 62;
      xl = Math.round(xl); xr = Math.round(xr); if (xr - xl < 1) continue;
      for (var x = xl; x < xr; x++) { var row = Math.floor((y - Y0) / 4), sx = x - xl + (row % 2) * 4; fP(g, x, y, (y - Y0) % 4 == 3 ? "#7a5a30" : ((sx >> 3) % 2 ? "#b8945a" : "#c8a468")); if ((y - Y0) % 4 == 0 && sx % 8 == 0) fP(g, x, y, "#8a6a3a"); }
      fP(g, xl, y, "#6a4e28"); fP(g, xr - 1, y, "#d0ae74");
    }
    fR(g, X1 + 2, YB + 2, 34, 3, "rgba(0,0,0,0.25)");
    fuHit(X1, Y0, 40, YB - Y0 + 6, { act: "hmpO" });
  } else {
    // الغطا مسكّر: أعرض شوي من السلة، خوص منسوج، ومقبض بالنص
    fR(g, X0 - 2, Y0 - 2, X1 - X0 + 4, Y1 - Y0 + 6, w2);
    prWeave(g, X0, Y0, X1 - X0, Y1 - Y0, w1, w3, w2, 8);
    fR(g, X0 - 2, Y0 - 2, X1 - X0 + 4, 2, shade(w1, 0.3)); fR(g, X0 - 2, Y1 + 2, X1 - X0 + 4, 2, shade(w2, -0.2));
    var cx = (X0 + X1) / 2, cy = (Y0 + Y1) / 2; fR(g, cx - 14, cy - 4, 28, 8, w2); fR(g, cx - 12, cy - 3, 24, 3, shade(w1, 0.1)); fR(g, cx - 12, cy + 1, 24, 2, "#5a4020");
    fuHit(X0 - 2, Y0 - 2, X1 - X0 + 4, Y1 - Y0 + 6, { act: "hmpO" });
  }
}
var _fuSceneR5 = fuScene;
fuScene = function (C) {
  if (C.id == "prHamp") return { W: 240, H: 200, bg: prBgHampR5, secs: [{ r: [46, 40, 132, 76], lay: "free", door: "hmpO" }] };
  return _fuSceneR5(C);
};

// ---------- 3) نوافذ الصور (خزائن، حمام، جوال، ورق...) ما توقف الوقت: الوقت يمشي عادي ----------
var PR_LIVE = { fu: 1, calc: 1, hcream: 1, inv: 1, laundry: 1, paper: 1, phone: 1, screen: 1 };
var _bmR5 = buildMenu;
buildMenu = function (page) { var r = _bmR5.apply(this, arguments); if (PR_LIVE[page]) paused = false; return r; };
var _updR5 = update;
update = function (dt) {
  if (ov.className == "show") { joyV.x = 0; joyV.y = 0; } // النافذة مفتوحة: ستيفن واقف مكانه بس الدنيا تمشي
  _updR5(dt);
  prSockTick();
};

// ---------- 4) المقبس والشاحن وبطارية الجوال ----------
//   مقبس بمفتاح بجنب مفتاح النور. الشاحن ينشبك فيه (الواير نازل لتحت)، والجوال يتسند عرضي على الشاحن والواير يلف من تحته لفوق لمدخل الشحن.
//   البطارية حقيقية: تنزل مع الوقت (أسرع لما الشاشة شغالة)، وتشحن بس لو المقبس شغال والكهرباء موجودة والوصلة تركب.
fuIt("pr_chargerL", "cable", "شاحن", "#f8f8f6", 1, { c2: "#e0e0dc", info: "شاحن آيفون أبيض بوصلة لايتننغ، رأسه مصفّر شوي. حق ليلى." });
FUC.prNsL.s[1].slots.push("pr_chargerL#1"); FUC.prNsL.s[1].def = FUC.prNsL.s[1].slots.slice();
PK.pr_charger.info = "شاحن أبيض بوصلة USB-C وواير طويل ملفوف. حق كريم. كريم يشحن جواله بالليل.";
var PR_PORT = { pr_phoneK: "usbc", pr_phoneL: "light", pr_charger: "usbc", pr_chargerL: "light" };
var PR_PORTN = { usbc: "USB-C", light: "لايتننغ" };
fuCt("prSock", "المقبس", [["الشاحن", "cable", [], 1], ["الجوال", "phone", [], 1]]);
fuAdd({ id: "prSock", kind: "socket", n: "مقبس كهرباء", f: 1, x: 93.6, y: 143.2, w: 4, d: 7.4, H: 0, wall: "N", sy: 150.12, near: [86, 150, 16, 10] });
FUS.sockOn = 0;
function prSockC() { return FUC.prSock.s[0].slots.filter(function (z) { return z; })[0] || null; }
function prSockP() { return FUC.prSock.s[1].slots.filter(function (z) { return z; })[0] || null; }
function prPortOf(id) { return id ? PR_PORT[PKDEF[id] ? PKDEF[id].item : id] : null; }
function prSockLive() { var c = prSockC(), p = prSockP(); return !!(c && p && FUS.sockOn && fuPower() && prPortOf(c) == prPortOf(p)); }
// البطارية: FUS.bat[w] = {b: %, t: الدقيقة}. w = K أو L
function prBatW(id) { return prPhWho(id); }
function prBat(w) {
  FUS.bat = FUS.bat || {}; var now = absMin(), B = FUS.bat[w];
  if (!B) { var t = Math.floor(clockMin) % 1440, since = (t - 6 * 60 + 1440) % 1440; B = FUS.bat[w] = { b: Math.max(6, 100 - since / (w == "K" ? 11 : 15)), t: now }; }
  var dm = now - B.t; if (dm < 0) { B.t = now; return B.b; } if (dm == 0) return B.b; B.t = now; dm = Math.min(dm, 4320);
  var pid = "pr_phone" + w + "#1", chg = prSockLive() && prSockP() == pid, scr = (ov.className == "show" && FU_PH.id == pid && FU_UI_PG == "phone");
  var drain = (w == "K" ? 1 / 11 : 1 / 15) + (scr ? 0.35 : 0);
  if (chg) { var rate = B.b < 80 ? (w == "K" ? 1.1 : 0.8) : (w == "K" ? 0.35 : 0.25); B.b = Math.min(100, B.b + dm * (rate - (scr ? 0.35 : 0))); }
  else B.b = Math.max(0, B.b - dm * drain);
  return B.b;
}
prPhBat = function (w) { return Math.round(prBat(w)); };
var FU_UI_PG = null;
var _bmR5b = buildMenu;
buildMenu = function (page) { FU_UI_PG = page || null; return _bmR5b.apply(this, arguments); };
var PR_SGLOW = 0, PR_SGLOWP = null;
function prChgStart(pid) { // الشاشة تنور ثانيتين وصوت بدء الشحن
  PR_SGLOW = performance.now() + 2600; PR_SGLOWP = pid; fuClearCache("prSock");
  var v = prHearVol(prItemPos(pid) || { x: player.x, y: player.y, f: player.floor }, 30);
  if (SND.ctx && SND.on && v > 0.02) { var t = SND.ctx.currentTime + 0.02; if (prPhWho(pid) == "L") sTone(t, 0.5, 1568, 1568, 0.09 * v, "sine", 0.004); else { sTone(t, 0.09, 988, 988, 0.08 * v, "square", 0.003); sTone(t + 0.11, 0.14, 1319, 1319, 0.08 * v, "square", 0.003); } }
}
function prSockTick() {
  var k = (prSockC() || "") + (prSockP() || "") + FUS.sockOn + (fuPower() ? 1 : 0) + (PR_SGLOW > performance.now() ? "g" : "");
  if (k !== prSockTick.k) { prSockTick.k = k; fuClearCache("prSock"); }
  if (!prSockTick.n || performance.now() - prSockTick.n > 1000) { prSockTick.n = performance.now(); prBat("K"); prBat("L"); }
  var sh = document.getElementById("prSheet"); if (sh && sh._sock && Math.hypot(player.x - (BID.s4.x + 95.6), player.y - (BID.s4.y + 151)) > 12) prSheetClose();
}
// الرسم: بكسل بكسل. أصل السبرايت = (x 93.6، y 143.2) بالغرفة، 16×30 بكسل
function prPaintSocket(o, g) {
  var c = prSockC(), p = prSockP(), on = FUS.sockOn, live = prSockLive(), glow = PR_SGLOW > performance.now() && p == PR_SGLOWP;
  var pl = "#f4f2ea", ps = "#d4d0c4", ch = "#fafaf8", chs = "#d8d6d0", cab = c && prPortOf(c) == "light" ? "#f0f0ee" : "#e4e2dc", cabS = "#a8a69e";
  // لوحة المقبس: فتحتين ومفتاح صغير (أحمر لما يشتغل)
  fR(g, 3, 14, 11, 7, pl); fR(g, 3, 14, 11, 1, "#ffffff"); fR(g, 3, 20, 11, 1, ps); fR(g, 13, 14, 1, 7, ps);
  fR(g, 5, 16, 1, 2, "#3a3630"); fR(g, 8, 16, 1, 2, "#3a3630");
  fR(g, 10, 15, 2, 4, "#e4e0d4"); if (on) { fR(g, 10, 15, 2, 2, "#c8443a"); fR(g, 10, 17, 2, 2, "#cfcabd"); } else { fR(g, 10, 15, 2, 2, "#cfcabd"); fR(g, 10, 17, 2, 2, "#b8b4a8"); }
  if (!c) return;
  // رأس الشاحن مشبوك: مكعب أبيض يغطي الفتحتين
  fR(g, 4, 15, 5, 6, ch); fR(g, 4, 15, 5, 1, "#ffffff"); fR(g, 8, 15, 1, 6, chs); fR(g, 4, 20, 5, 1, chs);
  fR(g, 5, 21, 3, 1, "#c8c6c0"); // مخرج الواير من تحت (الواير نفسه ينرسم برا السبرايت بدون حدود)
  if (!p) return;
  // الجوال: عرضي متسند على الجدار فوق الشاحن، ومدخله يمين
  var K = prPhWho(p) == "K", body = K ? "#1e1e22" : "#d890a8", edge = K ? "#3a3a40" : "#f0b8c8";
  fR(g, 0, 7, 16, 8, body); fR(g, 0, 7, 16, 1, edge); fR(g, 0, 14, 16, 1, shade(body, -0.25));
  fR(g, 1, 8, 13, 6, glow ? "#b8e0ff" : "#121216");
  if (glow) { fR(g, 2, 9, 11, 4, "#9ad0f8"); var bb = prBat(K ? "K" : "L"); fR(g, 5, 10, 4, 2, "#ffffff"); fR(g, 9, 10, 1, 2, "#ffffff"); fR(g, 5, 10, Math.max(1, Math.round(bb / 25)), 2, "#5ac86a"); }
  else { fP(g, 2, 9, "rgba(255,255,255,0.18)"); fP(g, 3, 9, "rgba(255,255,255,0.1)"); }
  if (live && !glow) fP(g, 13, 8, "#ffb040"); // لمبة شحن صغيرة
  fR(g, 15, 10, 1, 2, "#6a6a70"); // مدخل الشحن
  // الواير: من تحت الشاحن لتحت، يلف يمين ويطلع لفوق لمدخل الجوال
  fR(g, 15, 10, 1, 2, "#8a8a86");
}
// مسار الواير بالبكسل (نفس إحداثيات السبرايت)
var PR_CAB0 = [[6, 22], [6, 23], [6, 24], [6, 25], [6, 26], [7, 27], [8, 28], [9, 28], [10, 28], [11, 27], [11, 26], [10, 26], [9, 27]];
var PR_CAB1 = [[6, 22], [6, 23], [6, 24], [7, 25], [8, 26], [9, 26], [10, 26], [11, 26], [12, 26], [13, 25], [14, 24], [15, 23], [16, 22], [16, 21], [17, 20], [17, 19], [17, 18], [17, 17], [17, 16], [17, 15], [17, 14], [17, 13], [17, 12], [16, 11]];
function prDrawSocket(o) {
  var bx = fuBX(o), by = fuBY(o), key = "s" + prSockTick.k;
  var X0 = bx + o.x, Y0 = by + o.y, c = prSockC();
  fuBlit(fuSprite(o, key, function (g) { prPaintSocket(o, g); }, 4.5, 7.6), X0, Y0);
  if (!c) return;
  var P = 1 / FR, light = prPortOf(c) == "light", pts = prSockP() ? PR_CAB1 : PR_CAB0;
  pts.forEach(function (q, i) {
    ctx.fillStyle = "rgba(60,50,40,0.22)"; ctx.fillRect(X0 + (q[0] + 1) * P, Y0 + (q[1] + 1) * P, P, P); // ظل الواير على الجدار
    ctx.fillStyle = light ? "#fbfbf9" : (i % 3 == 0 ? "#e2e0da" : "#f2f1ec"); ctx.fillRect(X0 + q[0] * P, Y0 + q[1] * P, P, P);
  });
  if (!prSockP()) { ctx.fillStyle = "#9a9892"; ctx.fillRect(X0 + 9 * P, Y0 + 27 * P, P, P); } // رأس الوصلة على الأرض
}
// نافذة اختيارات صغيرة تحت بالشاشة (مو UI PIC)
(function () { var st = document.createElement("style"); st.textContent = "#prSheet{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 92px);z-index:30;background:#1c2030;border:2px solid #A9D6B4;border-radius:14px;padding:8px;width:min(92vw,380px);color:#fff;direction:rtl}#prSheet .t{font-size:13px;margin:2px 4px 8px;opacity:.9}#prSheet .r{display:flex;flex-wrap:wrap;gap:6px}#prSheet button{flex:1 1 45%;border:0;border-radius:11px;background:#A9D6B4;color:#111;font-weight:bold;font-size:14px;padding:10px 8px;touch-action:none;display:flex;align-items:center;justify-content:center;gap:6px}#prSheet button img{width:28px;height:28px;image-rendering:pixelated}#prSheet button.x{background:#3a3f55;color:#fff;flex-basis:100%}"; document.head.appendChild(st); })();
function prSheetClose() { var s = document.getElementById("prSheet"); if (s) s.remove(); var a = document.getElementById("acts"); if (a) a.style.visibility = ""; }
function prSheet(title, opts, sock) {
  prSheetClose(); var d = document.createElement("div"); d.id = "prSheet"; d._sock = !!sock;
  d.innerHTML = '<div class="t">' + title + "</div>"; var r = document.createElement("div"); r.className = "r";
  opts.forEach(function (q) {
    var b = document.createElement("button"); if (q[2]) { var im = fuIco(q[2]); if (im) b.innerHTML = '<img src="' + im.toDataURL() + '">'; }
    b.appendChild(document.createTextNode(q[0]));
    var go = function (ev) { ev.preventDefault(); ev.stopPropagation(); prSheetClose(); q[1](); plActKey = null; };
    b.addEventListener("touchstart", go, { passive: false }); b.onclick = go; r.appendChild(b);
  });
  var x = document.createElement("button"); x.className = "x"; x.textContent = "إلغاء";
  var cx = function (ev) { ev.preventDefault(); ev.stopPropagation(); prSheetClose(); }; x.addEventListener("touchstart", cx, { passive: false }); x.onclick = cx; r.appendChild(x);
  d.appendChild(r); document.body.appendChild(d); var a = document.getElementById("acts"); if (a) a.style.visibility = "hidden";
}
function prHandsOf(k) { return ["R", "L"].filter(function (h) { var it = PS.hands[h]; return it && fuIK(it.id) == k; }); }
function prSockPut(si, h) { var id = PS.hands[h].id; PS.hands[h] = null; FUC.prSock.s[si].slots = [id]; fuClearCache("prSock"); plHudT = 0; return id; }
function prSockTake(si) { var id = FUC.prSock.s[si].slots.filter(function (z) { return z; })[0], h = plFreeHand(); if (!id || !h) return false; FUC.prSock.s[si].slots = []; PS.hands[h] = { key: PKDEF[id].item, id: id }; fuClearCache("prSock"); plHudT = 0; return true; }
function prPlugCharger(h) { var id = prSockPut(0, h); fuSnd("click"); plAdvance(0.2); log("ستيفن شبك " + fuItName(id) + " بالمقبس. الواير نازل لتحت."); }
function prPlugPhone(h) {
  var c = prSockC(), pid = PS.hands[h].id;
  if (prPortOf(c) != prPortOf(pid)) { fuSnd("drop"); log("الوصلة ما تدخل: الشاحن " + PR_PORTN[prPortOf(c)] + " والهاتف مدخله " + PR_PORTN[prPortOf(pid)] + "."); return; }
  prSockPut(1, h); fuSnd("click"); plAdvance(0.2);
  if (prSockLive()) { prChgStart(pid); log("ستيفن شبك الهاتف وسنده على الجدار. الشاشة نورت… بدأ يشحن."); }
  else log("ستيفن شبك الهاتف وسنده على الجدار فوق الشاحن." + (FUS.sockOn ? " بس الكهرباء مقطوعة." : " المقبس مطفي."));
}
function prSockToggle() {
  FUS.sockOn = 1 - FUS.sockOn; fuSnd("click"); fuClearCache("prSock");
  if (FUS.sockOn && !fuPower()) { log("ستيفن شغّل المقبس… بس الكهرباء مقطوعة."); return; }
  if (FUS.sockOn && prSockLive()) { prChgStart(prSockP()); log("ستيفن شغّل المقبس. شاشة الهاتف نورت… بدأ يشحن."); return; }
  log(FUS.sockOn ? "ستيفن شغّل المقبس." : "ستيفن طفّى المقبس.");
}
function prSockTouch() {
  var c = prSockC(), p = prSockP(), chs = prHandsOf("cable"), phs = prHandsOf("phone"), O = [];
  var tog = [FUS.sockOn ? "طفّ المقبس" : "شغّل المقبس", prSockToggle];
  if (!c) {
    if (chs.length == 1) { prPlugCharger(chs[0]); return; }
    if (chs.length == 2) { prSheet("أي شاحن تشبك؟", chs.map(function (h) { return [(h == "R" ? "اليمنى: " : "اليسرى: ") + fuItName(PS.hands[h].id) + " " + PR_PORTN[prPortOf(PS.hands[h].id)], function () { prPlugCharger(h); }, PS.hands[h].id]; }), 1); return; }
    if (phs.length) log("الهاتف ما يتشبك بالمقبس على طول. يحتاج شاحن.");
    prSheet("مقبس كهرباء (" + (FUS.sockOn ? "شغال" : "مطفي") + ")، ما عليه شي.", [tog], 1); return;
  }
  if (!p) {
    O.push(["خذ الشاحن", function () { if (!prSockTake(0)) { log("يدين ستيفن ممتلئة."); return; } fuSnd("click"); log("ستيفن فك الشاحن من المقبس."); }, c]);
    O.push(tog);
    if (phs.length == 1) O.push(["اشبك الهاتف بالشاحن", function () { prPlugPhone(phs[0]); }, PS.hands[phs[0]].id]);
    else if (phs.length == 2) phs.forEach(function (h) { O.push(["اشبك " + (h == "R" ? "هاتف اليمنى" : "هاتف اليسرى"), function () { prPlugPhone(h); }, PS.hands[h].id]); });
    prSheet(fuItName(c) + " مشبوك بالمقبس (" + (FUS.sockOn ? "شغال" : "مطفي") + ").", O, 1); return;
  }
  O.push(["خذ الشاحن والهاتف", function () {
    var fr = ["R", "L"].filter(function (h) { return !PS.hands[h]; }).length; if (fr < 2) { log("ستيفن يحتاج يدينه الثنتين فاضية عشان ياخذ الشاحن والهاتف."); return; }
    prSockTake(1); prSockTake(0); fuSnd("click"); log("ستيفن فك الهاتف من الشاحن، وشال الشاحن من المقبس.");
  }, p]);
  O.push(["خذ الهاتف بس", function () { if (!prSockTake(1)) { log("يدين ستيفن ممتلئة."); return; } fuSnd("click"); log("ستيفن فك الهاتف من الشاحن (" + prPhBat(prPhWho(p)) + "%)."); }, p]);
  O.push(tog);
  O.push(["استعمل الهاتف وهو بالشاحن", function () { prOpenPhone(p); }, p]);
  prSheet(prSockLive() ? "الهاتف يشحن (" + prPhBat(prPhWho(p)) + "%)." : "الهاتف مشبوك بس ما يشحن" + (!FUS.sockOn ? " (المقبس مطفي)." : !fuPower() ? " (الكهرباء مقطوعة)." : "."), O, 1);
}
var _fuTouchR5 = fuTouch;
fuTouch = function (o) {
  if (o.kind == "socket") { prSockTouch(); return; }
  if (o.kind == "wclock") { plAdvance(0.05); log("ستيفن طالع الساعة الجدارية: " + prClockSay(prClockT()) + "."); return; }
  _fuTouchR5(o);
};
// الجوال: البطارية بكسل (مو إيموجي)، وصاعقة لو يشحن، والهاتف الطافي شاشته سودا
var _prPhonePaintR5 = prPhonePaint;
prPhonePaint = function (cv) {
  var w = prPhWho(FU_PH.id), b = prBat(w), chg = prSockLive() && prSockP() == FU_PH.id, g = cv.getContext("2d"), W = cv.width, H = cv.height;
  if (b <= 0) {
    g.clearRect(0, 0, W, H); fR(g, 4, 2, W - 8, H - 4, w == "K" ? "#1e1e22" : "#e8b8c8"); fR(g, 8, 8, W - 16, H - 16, "#050506");
    if (chg) { fR(g, W / 2 - 22, H / 2 - 10, 40, 20, "#3a3a3a"); fR(g, W / 2 + 18, H / 2 - 4, 4, 8, "#3a3a3a"); fR(g, W / 2 - 19, H / 2 - 7, 3, 14, "#d84030"); fR(g, W / 2 - 4, H / 2 - 9, 6, 4, "#f0c040"); fR(g, W / 2 - 6, H / 2 - 5, 6, 4, "#f0c040"); fR(g, W / 2 - 8, H / 2 - 1, 6, 4, "#f0c040"); }
    return;
  }
  _prPhonePaintR5(cv);
  // نغطي الإيموجي القديم ونرسم بطارية بكسل
  var bx = W - 46, by = 13;
  var grd = w == "K" ? "#2a4a6a" : "#5a2a4a"; fR(g, bx - 24, by - 4, W - 10 - (bx - 24), 13, grd);
  g.fillStyle = "#ffffff"; g.font = "9px -apple-system,sans-serif"; g.textAlign = "right"; g.fillText(Math.round(b) + "%", bx - 2, by + 6); g.textAlign = "center";
  fR(g, bx, by, 18, 8, "#ffffff"); fR(g, bx + 1, by + 1, 16, 6, grd); fR(g, bx + 18, by + 2, 2, 4, "#ffffff");
  fR(g, bx + 2, by + 2, Math.max(1, Math.round(14 * b / 100)), 4, b < 20 ? "#e84a3a" : (chg ? "#5ac86a" : "#ffffff"));
  if (chg) { fR(g, bx + 8, by - 1, 2, 3, "#ffd040"); fR(g, bx + 7, by + 2, 4, 2, "#ffd040"); fR(g, bx + 8, by + 4, 2, 3, "#ffd040"); fR(g, bx + 7, by - 1, 1, 1, "#000"); }
  if (chg) { g.fillStyle = "rgba(255,255,255,0.8)"; g.font = "8px -apple-system,sans-serif"; g.fillText("يشحن · " + Math.round(b) + "%", W / 2, 66); }
};
// الجوال الطافي ما ينفتح بالأزرار، والوقت على الشاشة يمشي والنافذة مفتوحة
var _prPhKeyR5 = prPhKey;
prPhKey = function (k) { if (prBat(prPhWho(FU_PH.id)) <= 0) { fuSnd("key"); return; } _prPhKeyR5(k); };
var _prPhoneUIR5 = prPhoneUI;
prPhoneUI = function () {
  _prPhoneUIR5(); var cv = items.querySelector("canvas"), id = FU_PH.id;
  if (prBat(prPhWho(id)) <= 0) log(prSockLive() && prSockP() == id ? "الهاتف طافي… بس يشحن. شوي ويشتغل." : "الهاتف طافي. البطارية خالصة.");
  var iv = setInterval(function () { if (ov.className != "show" || FU_UI_PG != "phone" || !cv.isConnected) { clearInterval(iv); return; } prPhonePaint(cv); }, 1000);
};
// الجوال اللي بالمقبس ينفتح لما تنقر المقبس (بدون ما تشيله): prOpenPhone يشتغل على أي id
// الحفظ: المقبس وحالته
FUS.v10 = 1;

fuInitItems();
fuEqDefault(false);
if (player) player.pal = fuEqPal();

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
  if (pl && pl.fu) { fuDynRestore(pl.fu.dyn); (pl.fu.gone || []).forEach(function (z) { FUGONE[z] = 1; }); }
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
  player.pal = fuEqPal();
  if (!saved || typeof saved.cx != "number") { cam.x = player.x; cam.y = player.y; setZoom(ZT[2] + 1); }
  plRunBtn(); plHud();
};
/* ===== أجسام الشخصيات بطبقات: جسد ستيفن (256 للمراية، 72x69 للعالم)، الشعر، الحواجب، السيروم، الماسك، المراية ===== */
/* --- sb_front --- */
// ======================================================================
// ---------- جسد ستيفن (SB): الرسم الأمامي الكبير 256×256 (المراية) ----------
//   نفس الرسمة المعتمدة (v4): حدود بنية غامقة، تظليل 3 درجات، ضوء من فوق يسار.
//   الطبقات: الجسد ← الملابس الداخلية ← الملابس ← الشفايف ← العيون ← الرموش ← الحواجب ← الشعر ← القبعة
//   كل شي بكسل بكسل على مصفوفة، بدون أي رسم vector.
// ======================================================================
function sbHex(c) { c = String(c || "#000000"); if (c.charAt(0) == "#") c = c.slice(1); if (c.length == 3) c = c.charAt(0) + c.charAt(0) + c.charAt(1) + c.charAt(1) + c.charAt(2) + c.charAt(2); return [parseInt(c.substr(0, 2), 16), parseInt(c.substr(2, 2), 16), parseInt(c.substr(4, 2), 16)]; }
function sbSh(rgb, a) { return a >= 0 ? [rgb[0] + (255 - rgb[0]) * a, rgb[1] + (255 - rgb[1]) * a, rgb[2] + (255 - rgb[2]) * a] : [rgb[0] * (1 + a), rgb[1] * (1 + a), rgb[2] * (1 + a)]; }
function sbMix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
// درجات القماش من لون واحد: [حد، ظل2، ظل، أساس، لمعة]
function sbRamp(col) { var b = sbHex(col), l = (b[0] * 0.3 + b[1] * 0.59 + b[2] * 0.11) / 255; return [sbSh(b, l > 0.75 ? -0.55 : -0.6), sbSh(b, l > 0.75 ? -0.2 : -0.32), sbSh(b, l > 0.75 ? -0.1 : -0.16), b, sbSh(b, l > 0.8 ? 0.35 : 0.14)]; }
var SB_SK = { out: [132, 92, 66], sh2: [176, 134, 100], sh: [198, 158, 120], b: [219, 182, 144], hi: [234, 204, 170], gl: [248, 230, 208] };
var SB_HR = { out: [10, 8, 12], b: [26, 22, 30], mid: [44, 40, 52], hi: [86, 88, 110], gl: [140, 146, 170] };
var SB_EYE = { w: [242, 236, 228], s: [214, 204, 196], i: [178, 122, 54], d: [122, 78, 34], l: [214, 160, 80], p: [36, 22, 16] };
var SB_LASH = [16, 12, 14], SB_BROW = [36, 26, 24], SB_BROWL = [62, 46, 40];
var SB_LIP = { b: [186, 116, 104], d: [150, 86, 78], hi: [208, 146, 134] };
// مصفوفة صورة بسيطة
function sbImg(W, H) { return { W: W, H: H, d: new Uint8ClampedArray(W * H * 4) }; }
function sbPut(I, x, y, c, a) {
  x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= I.W || y >= I.H || !c) return; var o = (y * I.W + x) * 4;
  if (a == null || a >= 1) { I.d[o] = c[0]; I.d[o + 1] = c[1]; I.d[o + 2] = c[2]; I.d[o + 3] = 255; return; }
  if (I.d[o + 3] == 0) { I.d[o] = c[0]; I.d[o + 1] = c[1]; I.d[o + 2] = c[2]; I.d[o + 3] = Math.round(255 * a); return; }
  I.d[o] += (c[0] - I.d[o]) * a; I.d[o + 1] += (c[1] - I.d[o + 1]) * a; I.d[o + 2] += (c[2] - I.d[o + 2]) * a;
}
function sbGet(I, x, y) { if (x < 0 || y < 0 || x >= I.W || y >= I.H) return null; var o = (y * I.W + x) * 4; return I.d[o + 3] ? [I.d[o], I.d[o + 1], I.d[o + 2]] : null; }
function sbCanvas(I) { var c = document.createElement("canvas"); c.width = I.W; c.height = I.H; c.getContext("2d").putImageData(new ImageData(I.d, I.W, I.H), 0, 0); return c; }
// جدول قيم لكل صف من مفاتيح [[y, قيمة], ...] (خطي بين المفاتيح)
function sbRows(keys) { var o = {}; for (var k = 0; k < keys.length - 1; k++) { var a = keys[k], b = keys[k + 1]; for (var y = a[0]; y <= b[0]; y++) o[y] = a[1] + (b[1] - a[1]) * (y - a[0]) / Math.max(1, b[0] - a[0]); } return o; }
function sbRnd(seed) { var s = seed >>> 0 || 1; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

// ---------- الشكل الأساسي (جداول الصفوف) حسب الوزن ----------
function sbFrontGeo(kg) {
  var k = Math.max(-0.2, Math.min(0.7, ((kg || 53) - 53) / 53));
  var G = { k: k, CX: 128 };
  G.head = sbRows([[14, 6], [15, 9], [17, 11], [20, 12.4], [31, 12.6], [35, 12], [38, 10.6], [41, 8.6], [44, 6], [46, 3.5]]);
  for (var y in G.head) if (y > 33) G.head[y] *= 1 + k * 0.5 * Math.min(1, (y - 33) / 6);
  G.neck = sbRows([[44, 5], [52, 4.6], [55, 6], [57, 10]]); for (var y1 in G.neck) G.neck[y1] *= 1 + k * 0.8;
  G.torso = sbRows([[55, 7], [56, 9], [57, 12], [58, 15], [59, 17.5], [60, 19.2], [61, 20.4], [63, 21.6], [66, 22], [72, 21], [84, 19], [96, 16.5], [106, 15.5], [114, 17], [118, 18]]);
  for (var y2 in G.torso) { var w = y2 < 66 ? 0.6 : (y2 < 84 ? 1.0 : (y2 < 112 ? 1.9 : 1.4)); G.torso[y2] *= 1 + k * w; }
  G.legC = sbRows([[116, 8.8], [122, 9.7], [130, 10], [150, 10], [180, 9], [215, 8.5], [242, 8]]);
  G.legW = sbRows([[116, 8.8], [122, 9.8], [130, 10.3], [134, 9.8], [160, 8], [178, 6], [184, 6.4], [200, 6.6], [218, 5], [234, 3.4], [242, 3.2]]);
  for (var y3 in G.legW) { var f = y3 < 182 ? 1.25 : 0.7; G.legW[y3] *= 1 + k * f; G.legC[y3] += k * (y3 < 182 ? 2.2 : 1.2); }
  G.armC = sbRows([[62, 21.0], [63, 21.8], [64, 22.5], [66, 23.6], [69, 24.8], [72, 26], [100, 27], [124, 28.5], [148, 29.8]]);
  G.armW = sbRows([[62, 1.5], [63, 2.4], [64, 3.0], [66, 4.0], [69, 4.8], [72, 5.0], [84, 4], [92, 3.6], [100, 3.8], [126, 2.6], [134, 3], [144, 3.0], [148, 2.6]]);
  for (var y4 in G.armW) { G.armW[y4] *= 1 + k * 1.0; G.armC[y4] += k * (y4 < 100 ? 5 : 7.5); }
  return G;
}

// ---------- الجسد الأساسي ----------
//   يرجع { I, mask, part, tone } : part 1 راس 2 رقبة 3 جذع 4 يدين 5 رجلين
function sbFrontBody(G) {
  var W = 256, H = 256, CX = G.CX, I = sbImg(W, H), mask = new Uint8Array(W * H), part = new Uint8Array(W * H), tone = new Int8Array(W * H).fill(-1);
  function span(p, y, l, r) { l = Math.round(l); r = Math.round(r); for (var x = l; x <= r; x++) { if (x < 0 || x >= W) continue; mask[y * W + x] = 1; part[y * W + x] = p; } }
  var y;
  for (y in G.torso) span(3, +y, CX - G.torso[y], CX - 1 + G.torso[y]);
  for (y in G.legC) { var c = G.legC[y], w = G.legW[y]; span(5, +y, CX - 1 - c - w + 1, CX - 1 - c + w); span(5, +y, CX + c - w, CX + c + w - 1); }
  for (y in G.armC) { var c2 = G.armC[y], w2 = G.armW[y]; span(4, +y, CX - 1 - c2 - w2 + 1, CX - 1 - c2 + w2); span(4, +y, CX + c2 - w2, CX + c2 + w2 - 1); }
  for (y in G.neck) span(2, +y, CX - G.neck[y], CX - 1 + G.neck[y]);
  for (y in G.head) span(1, +y, CX - G.head[y], CX - 1 + G.head[y]);
  var EAR = { 28: 1, 29: 2, 30: 3, 31: 3, 32: 2, 33: 2, 34: 2, 35: 1 };
  for (y in EAR) { var hw = Math.round(G.head[y]); for (var i = 1; i <= EAR[y]; i++) { span(1, +y, CX - hw - i, CX - hw - i); span(1, +y, CX - 1 + hw + i, CX - 1 + hw + i); } }
  var FOOT = [".#######.", ".#######.", ".########", ".########", "#########", "#########", ".########"], FC = Math.round(G.legC[242]);
  FOOT.forEach(function (row, i) { for (var j = 0; j < row.length; j++) if (row.charAt(j) == "#") { span(5, 243 + i, CX - 1 - FC - 4 + j, CX - 1 - FC - 4 + j); span(5, 243 + i, CX + FC + 4 - j, CX + FC + 4 - j); } });
  var HAND = [".####.", "######", "######", "######", "######", ".#####", ".####.", ".####.", "..##.."], HC = Math.round(G.armC[148]);
  HAND.forEach(function (row, i) { for (var j = 0; j < row.length; j++) if (row.charAt(j) == "#") { span(4, 148 + i, CX - 1 - HC - 3 + j, CX - 1 - HC - 3 + j); span(4, 148 + i, CX + HC + 3 - j, CX + HC + 3 - j); } });
  G.FC = FC; G.HC = HC;
  var T = [SB_SK.out, SB_SK.sh2, SB_SK.sh, SB_SK.b, SB_SK.hi];
  function tz(x, y, t) { tone[y * W + x] = t; sbPut(I, x, y, T[t]); }
  function shadeT(t, n) { return t > 0.86 ? 1 : (t > 0.7 ? 2 : ((t > 0.12 && t < 0.32 && n > 5) ? 4 : 3)); }
  for (y = 0; y < H; y++) {
    var row = []; for (var x = 0; x < W; x++) if (mask[y * W + x]) row.push(x); if (!row.length) continue;
    if (y >= 116 && y <= 242) row = row.filter(function (x) {
      if (part[y * W + x] != 5) return true; var c = G.legC[y], w = G.legW[y], lc = x < CX ? CX - 1 - c : CX + c;
      var t = x < CX ? (x - (lc - w)) / (2 * w) : (x - (lc - w + 1)) / (2 * w); tz(x, y, shadeT(t, 9)); return false; });
    var runs = [], st = null, pv = null;
    row.forEach(function (x) { if (st == null) { st = x; pv = x; return; } if (x != pv + 1 || part[y * W + x] != part[y * W + pv]) { runs.push([st, pv]); st = x; } pv = x; });
    if (st != null) runs.push([st, pv]);
    runs.forEach(function (r) { var n = r[1] - r[0] + 1; for (var x = r[0]; x <= r[1]; x++) tz(x, y, shadeT((x - r[0]) / Math.max(1, n - 1), n)); });
  }
  // الحدود
  for (y = 0; y < H; y++) for (var x2 = 0; x2 < W; x2++) { if (!mask[y * W + x2]) continue;
    if (x2 == 0 || y == 0 || x2 == W - 1 || y == H - 1 || !mask[y * W + x2 + 1] || !mask[y * W + x2 - 1] || !mask[(y + 1) * W + x2] || !mask[(y - 1) * W + x2]) tz(x2, y, 0); }
  for (y = 64; y < H; y++) for (var x3 = 1; x3 < W - 1; x3++) {
    var p = part[y * W + x3]; if (p != 4) continue;
    if (x3 < CX && part[y * W + x3 + 1] == 3) tz(x3, y, y < 70 ? 2 : 0);
    if (x3 > CX && part[y * W + x3 - 1] == 3) tz(x3, y, y < 70 ? 1 : 0);
  }
  return { I: I, mask: mask, part: part, tone: tone, T: T };
}
// تفاصيل الجسد والوجه (عظم الترقوة، السرة، الركب، الأنف...)
function sbFrontDetails(B, G, L) {
  var I = B.I, CX = G.CX, S = SB_SK;
  function P(x, y, c) { sbPut(I, x, y, c); }
  function M(d, y, c) { P(CX + d, y, c); P(CX - 1 - d, y, c); }
  var y, d;
  for (y = 131; y < 140; y++) if (B.mask[y * 256 + CX]) M(0, y, S.sh);
  for (d = 0; d < 5; d++) M(d, 47, S.sh);
  for (y = 49; y < 55; y++) M(3, y, S.sh);
  [[2, 60], [3, 59], [4, 59], [5, 59], [6, 59], [7, 59], [8, 59], [9, 59], [10, 60], [11, 60], [12, 60], [13, 60], [14, 61], [15, 61], [16, 61]].forEach(function (q) { M(q[0], q[1] - 1, S.hi); M(q[0], q[1], q[0] < 14 ? S.sh2 : S.sh); });
  M(0, 61, S.sh); M(1, 60, S.sh);
  [[20, 60], [21, 61], [22, 61]].forEach(function (q) { P(CX - 1 - q[0], q[1], S.gl); });
  for (d = 3; d < 12; d++) M(d, 76 + (d > 8 ? 1 : 0), S.sh);
  P(CX + 7, 73, [176, 120, 104]); P(CX + 8, 73, [176, 120, 104]); P(CX - 8, 73, [176, 120, 104]); P(CX - 7, 73, [176, 120, 104]);
  for (y = 64; y < 96; y++) P(CX - 1, y, S.hi);
  for (y = 86; y < 118; y++) P(Math.floor(CX - 1 - G.torso[y] + 2), y, S.sh);
  P(CX - 1, 106, S.sh2); P(CX, 106, S.sh2); P(CX - 1, 107, S.sh); P(CX, 107, S.sh);
  if (G.k > 0.12) { for (d = 0; d < Math.round(G.torso[104] - 3); d++) M(d, 104 + Math.round(G.k * 4), S.sh); } // كرشة خفيفة مع الوزن
  for (var i = 0; i < 6; i++) M(10 - i, 112 + i, S.sh);
  [0, 1].forEach(function (side) { var c = Math.round(G.legC[182]), xc = side ? CX + c : CX - 1 - c; for (var dx = -2; dx <= 2; dx++) P(xc + dx, 185, S.sh); P(xc - 1, 182, S.hi); P(xc, 182, S.hi); });
  [96, 140].forEach(function (yy) { var c = Math.round(G.armC[yy]); P(CX - 1 - c, yy, S.sh); P(CX + c, yy, S.sh); });
  [0, 1].forEach(function (side) {
    function hx(j) { return side == 0 ? CX - 1 - G.HC - 3 + j : CX + G.HC + 3 - j; }
    [153, 154, 155].forEach(function (yy) { P(hx(2), yy, S.sh); P(hx(3), yy, S.sh); }); P(hx(4), 151, S.sh); P(hx(4), 152, S.sh); P(hx(1), 149, S.hi);
    function fx(j) { return side == 0 ? CX - 1 - G.FC - 4 + j : CX + G.FC + 4 - j; }
    [3, 5, 7].forEach(function (j) { P(fx(j), 248, S.sh); }); P(fx(6), 247, S.sh); P(fx(7), 243, S.hi); P(fx(1), 244, S.sh); P(fx(4), 245, S.hi); P(fx(5), 245, S.hi);
  });
  // الوجه
  [30, 31, 32].forEach(function (yy) { P(CX - 14, yy, S.sh); P(CX + 13, yy, S.sh2); }); P(CX - 13, 31, S.sh); P(CX + 12, 31, S.sh);
  for (d = 4; d < 10; d++) { M(d, 28, S.sh); M(d, 34, S.sh); }
  for (y = 30; y < 38; y++) { P(CX, y, S.sh); P(CX - 1, y, y < 36 ? S.hi : S.b); }
  P(CX - 1, 33, S.gl); P(CX - 1, 36, S.gl); P(CX + 1, 36, S.sh); P(CX + 1, 37, S.sh);
  P(CX - 3, 38, S.sh2); P(CX + 2, 38, S.sh2); P(CX - 2, 38, S.sh); P(CX + 1, 38, S.sh); P(CX - 1, 38, S.sh); P(CX, 38, S.sh); P(CX - 1, 40, S.sh);
  [[CX - 9, 35], [CX - 8, 35], [CX - 8, 36]].forEach(function (q) { P(q[0], q[1], S.gl); });
  [[CX + 8, 36], [CX + 9, 36], [CX + 8, 37]].forEach(function (q) { P(q[0], q[1], S.sh); });
  [CX - 6, CX - 5, CX - 4].forEach(function (x) { P(x, 22, S.gl); });
  P(CX - 1, 45, S.hi); P(CX, 45, S.sh);
}

// ---------- ملامح الوجه: شفايف، عيون، رموش، حواجب ----------
function sbFrontFace(I, G, L) {
  var CX = G.CX, E = SB_EYE;
  function P(x, y, c, a) { sbPut(I, x, y, c, a); }
  // الشفايف (مرطب الشفاه: لون وردي خفيف ولمعة)
  var lip = L.lip || 0, LB = SB_LIP.b, LD = SB_LIP.d, LH = SB_LIP.hi;
  if (lip > 0) { var pk = [214, 120, 130]; LB = sbMix(LB, pk, 0.22 * lip); LD = sbMix(LD, [176, 92, 100], 0.2 * lip); LH = sbMix(LH, [236, 170, 176], 0.3 * lip); }
  var UP = { 41: [[-4, LD], [-3, LB], [-2, LB], [-1, LD], [0, LD], [1, LB], [2, LB], [3, LD]], 42: [[-4, LD], [-3, LD], [-2, LD], [-1, LD], [0, LD], [1, LD], [2, LD], [3, LD]] };
  var LO = { 43: [[-3, LB], [-2, LH], [-1, LH], [0, LB], [1, LB], [2, LD]], 44: [[-2, LD], [-1, LB], [0, LB], [1, LD]] };
  [UP, LO].forEach(function (R) { for (var y in R) R[y].forEach(function (q) { P(CX + q[0], +y, q[1]); }); });
  if (lip > 0.15) { P(CX - 2, 43, [252, 236, 236]); if (lip > 0.5) { P(CX - 1, 43, [250, 222, 222]); P(CX + 1, 41, [246, 206, 206]); } }
  // العيون
  var EYE = ["ssdplds.", "swippiww", ".slllis."], pal = { w: E.w, s: E.s, i: E.i, d: E.d, l: E.l, p: E.p };
  function map(m, x0, y0, cm, mir) { m.forEach(function (row, j) { for (var i = 0; i < row.length; i++) { var c = cm[row.charAt(i)]; if (c) P(mir ? x0 + row.length - 1 - i : x0 + i, y0 + j, c); } }); }
  map(EYE, CX - 11, 31, pal, false); map(EYE, CX + 3, 31, pal, true);
  var lc = { "#": SB_LASH }; map(["#.......", "########"], CX - 11, 29, lc, false); map(["#.......", "########"], CX + 3, 29, lc, true);
  P(CX - 12, 29, SB_LASH); P(CX + 11, 29, SB_LASH); P(CX - 12, 30, SB_LASH); P(CX + 11, 30, SB_LASH);
  // الحواجب: كثافة لكل جهة (1 طبيعي ← 0 بدون حواجب). الطبيعي: soft arched + up-turned، كثيف ومرتب
  sbBrow(I, CX - 12, 25, L.browR == null ? 1 : L.browR, false, L.browTidy || 0);
  sbBrow(I, CX + 3, 25, L.browL == null ? 1 : L.browL, true, L.browTidy || 0);
}
// حاجب واحد: t = الكثافة. الملقط يشيل الصف التحتاني أول (يرفع الحاجب)، بعدين يخفّف الشعرات
function sbBrow(I, x0, y0, t, mir, tidy) {
  var FULL = ["##.......", ".#######.", "...######"];
  var rows;
  if (t >= 0.86) rows = FULL;
  else if (t >= 0.66) rows = ["##.......", ".#######.", ".....####"];
  else if (t >= 0.46) rows = ["##.......", ".########", "........."];
  else if (t >= 0.28) rows = ["##.......", "..######.", "........."];
  else if (t >= 0.12) rows = [".#.......", "..#.#.##.", "........."];
  else if (t > 0.02) rows = [".........", "...#...#.", "........."];
  else rows = [];
  rows.forEach(function (row, j) { for (var i = 0; i < row.length; i++) if (row.charAt(i) == "#") {
    var c = (t < 0.28 || (j == 0 && t < 0.66)) ? SB_BROWL : SB_BROW; sbPut(I, mir ? x0 + row.length - 1 - i : x0 + i, y0 + j, c); } });
  if (t >= 0.86 && !tidy) sbPut(I, x0 + 4, y0 + 2, SB_BROWL); // شعرة شاردة تحت (المقص يرتبها)
}
/* --- sb_hair --- */
// ---------- الشعر (نوعه ثابت: ناعم مستقيم أسود لامع). التسريحات تتغير بالمشط والشعر مبلول ----------
//   s: 0 فرق جانبي رسمي، 1 مسرّح لورا، 2 غرة جانبية، 3 فرق بالنص
//   len بالسنتي (الطبيعي 5)، messy 0..1 (منكوش)، wet 0..1
var SB_STYLES = ["فرق جانبي رسمي", "مسرّح لورا", "غرة على الجنب", "فرق بالنص"];
function sbFrontHair(I, G, L) {
  var CX = G.CX, W = 256, s = L.style || 0, len = L.hairL == null ? 5 : L.hairL, m = L.messy || 0, wet = L.wet || 0;
  var lf = Math.max(-0.35, Math.min(2.2, (len - 5) / 10)), vol = (1 + lf * 0.35) * (1 - wet * 0.28);
  var hm = new Uint8Array(W * 256), HR = wet > 0.3 ? { out: [6, 6, 10], b: [16, 15, 22], mid: [30, 29, 40], hi: [74, 86, 110], gl: [150, 170, 196] } : SB_HR;
  function on(x, y) { if (x >= 0 && y >= 0 && x < W && y < 256) hm[y * W + x] = 1; }
  function off(x, y) { if (x >= 0 && y >= 0 && x < W && y < 256) hm[y * W + x] = 0; }
  function has(x, y) { return x >= 0 && y >= 0 && x < W && y < 256 && hm[y * W + x]; }
  var PART = s == 0 ? CX - 6 : (s == 3 ? CX : null);
  function topY(x) { var d = x + 0.5 - CX, t = 9.5 + Math.pow(d / 14, 2) * 6;
    if (s == 0) t -= (d > -4 ? 1.6 : 0) * Math.max(0, 1 - Math.abs(d - 4) / 12);
    if (s == 1) t -= 1.8 * Math.max(0, 1 - Math.abs(d) / 10);
    if (s == 3) t -= 0.8 * Math.max(0, 1 - Math.abs(Math.abs(d) - 6) / 8);
    return 18 - (18 - t) * vol; }
  function hairline(x) { var d = x + 0.5 - CX, a = Math.abs(d);
    if (s == 0) return 18.5 + a * 0.05 + (2.2 + lf * 3) * Math.max(0, 1 - Math.abs(d - 7) / 6);
    if (s == 1) return 17.5 + Math.pow(a / 12, 2) * 1.5;
    if (s == 2) { var i = (x - (CX - 13)) / 1; return 23.5 + lf * 6 - i * 0.32 + (i % 3 == 1 ? 2 : (i % 3 == 2 ? 1 : 0)); }
    return 18 + Math.pow(a / 13, 1.6) * (6 + lf * 5); } // فرق بالنص: ستارتين على الجبهة
  for (var x = CX - 17; x < CX + 17; x++) { var d = x + 0.5 - CX; if (Math.abs(d) > 15.5 + lf * 0.8) continue;
    for (var y = Math.round(topY(x)); y < 46 + lf * 14; y++) if (y <= hairline(x)) on(x, y); }
  // الجوانب: تنزل مع الطول (للأذن ← الفك ← الكتف)
  var sideBot = 29 + Math.max(0, lf) * 11 - wet * 1.5;
  for (var y2 = 17; y2 < sideBot + 4; y2++) { var fh = G.head[y2] || (y2 > 46 ? 4 : 12);
    [-1, 1].forEach(function (side) {
      var inner = fh - (y2 < 24 ? 2.4 : 1.2), outer = fh + (y2 < 23 ? 2.6 : 1.6 - (y2 - 23) * 0.15) + Math.max(0, lf) * 1.5;
      if (y2 > 46) { inner = Math.max(4, fh + 1); outer = inner + 3 + lf * 2; }
      for (var dd = Math.floor(inner); dd <= Math.round(outer); dd++) {
        var tip = sideBot + ((dd * 3 + (side > 0 ? 1 : 0)) % 4) * (lf > 0.3 ? 1 : 0.4); if (y2 > tip) continue;
        if (y2 > 27 && lf < 0.25 && dd < fh - 0.5) continue;
        on(side > 0 ? CX + dd : CX - 1 - dd, y2); } }); }
  // من ورا: الشعر يغطي الراس كله لين القفا (الأذنين تبين على الجنب)
  if (L.back) { var nape = 41 + Math.max(0, lf) * 9 - wet * 1.5; for (var yb = 8; yb < nape; yb++) { var hwb = (G.head[yb] || 5) - (yb >= 27 && yb <= 37 ? 2.2 : 0.2) + Math.max(0, lf) * 1.2; for (var xb = Math.floor(CX - hwb); xb < CX + hwb; xb++) if (yb >= topY(xb) && !(yb > nape - 2 && ((xb * 3) % 4 == 0))) on(xb, yb); } }
  // ما يغطي العيون إلا لو الغرة طويلة مرة
  var eyeTop = s == 2 && lf > 0.9 ? 33 : 28;
  if (!L.back) for (var y3 = eyeTop; y3 < 35; y3++) for (var x3 = CX - 11; x3 < CX + 11; x3++) off(x3, y3);
  if (s != 2 && !L.back) for (var y4 = 24; y4 < 28; y4++) for (var x4 = CX - 11; x4 < CX + 11; x4++) if (y4 > hairline(x4)) off(x4, y4);
  // منكوش: شعرات طايرة حول الحدود
  var R = sbRnd(L.seed || 7), fly = [];
  if (m > 0.05) for (var y5 = 4; y5 < 60; y5++) for (var x5 = CX - 22; x5 < CX + 22; x5++) {
    if (!has(x5, y5)) continue; var up = !has(x5, y5 - 1), lt = !has(x5 - 1, y5), rt = !has(x5 + 1, y5);
    if ((up || lt || rt) && R() < m * 0.28) { var dx = lt ? -1 : (rt ? 1 : (R() < 0.5 ? -1 : 1)), dy = up ? -1 : (R() < 0.5 ? 0 : 1), n = 1 + Math.floor(R() * (1 + m * 3));
      for (var q = 1; q <= n; q++) fly.push([x5 + dx * q * (up ? (R() < 0.5 ? 0 : 1) : 1), y5 + dy * q]); } }
  // الألوان: خصل من الفرق، وهالة لمعة صحية
  var out = [];
  for (var y6 = 0; y6 < 80; y6++) for (var x6 = CX - 24; x6 < CX + 24; x6++) { if (!has(x6, y6)) continue;
    var c = HR.b, k;
    if (s == 1) k = x6 * 2 + Math.round((y6 - 9) * 0.3);
    else if (PART != null && x6 >= PART) k = (x6 - PART) + Math.round((y6 - 9) * 1.6);
    else if (PART != null) k = (PART - x6) + Math.round((y6 - 9) * 1.2);
    else k = (x6 - (CX + 12)) + Math.round(y6 * 1.4);
    if (((k % 6) + 6) % 6 < 2 && y6 > 10) c = HR.mid;
    if (m > 0.3 && R() < m * 0.25) c = R() < 0.5 ? HR.mid : HR.b;
    sbPut(I, x6, y6, c); }
  // اللمعة
  var g0 = PART != null ? PART + 1 : CX - 13, g1 = CX + 15;
  for (var x7 = g0; x7 < g1; x7++) { var u = (x7 - g0) / (g1 - g0), yb = Math.round(topY(x7) + 2 + 1.0 * u + 3.5 * u * u * (s == 1 ? 0.3 : 1));
    if (has(x7, yb) && !(m > 0.6 && (x7 % 3 == 0))) { sbPut(I, x7, yb, (u > 0.15 && u < 0.55) ? HR.gl : HR.hi); if (has(x7, yb + 1) && u < 0.75) sbPut(I, x7, yb + 1, HR.hi); } }
  if (PART != null) for (var x8 = CX - 14; x8 < PART - 1; x8++) { var yb2 = 14 + Math.floor((PART - x8) / 4); if (has(x8, yb2)) sbPut(I, x8, yb2, HR.hi); }
  if (s == 0) [[CX + 5, 18], [CX + 6, 18], [CX + 7, 19], [CX + 4, 17]].forEach(function (p) { if (has(p[0], p[1])) sbPut(I, p[0], p[1], HR.hi); });
  // الفرق نفسه (خط واضح)، والمنكوش يخرّبه
  if (PART != null && m < 0.5 && !L.back) for (var y9 = Math.round(topY(PART)) + 1; y9 < 17; y9++) { var xp = PART + (s == 0 && y9 > 13 ? 1 : 0); if (has(xp, y9)) { sbPut(I, xp, y9, HR.out); if (y9 < 14 && s == 0 && has(xp + 1, y9)) sbPut(I, xp + 1, y9, HR.hi); } }
  // الحدود
  for (var y10 = 1; y10 < 80; y10++) for (var x10 = CX - 26; x10 < CX + 26; x10++) if (has(x10, y10) && (!has(x10 + 1, y10) || !has(x10 - 1, y10) || !has(x10, y10 + 1) || !has(x10, y10 - 1))) sbPut(I, x10, y10, HR.out);
  fly.forEach(function (p) { if (!has(p[0], p[1])) sbPut(I, p[0], p[1], R() < 0.6 ? HR.out : HR.mid); });
  // مبلول: لمعة خطوط وقطرات تحت الأطراف
  if (wet > 0.3) {
    for (var x11 = CX - 14; x11 < CX + 14; x11 += 3) { var yy = Math.round(topY(x11)) + 4 + (x11 % 2); if (has(x11, yy)) sbPut(I, x11, yy, HR.gl); if (has(x11, yy + 1)) sbPut(I, x11, yy + 1, HR.hi); }
    var drops = Math.round(wet * 6); for (var q2 = 0; q2 < drops; q2++) { var dx2 = [-15, 14, -13, 12, -9, 9][q2], yy2 = Math.round(sideBot) + 2 + (q2 % 3) * 2; sbPut(I, CX + dx2, yy2, [150, 200, 236]); sbPut(I, CX + dx2, yy2 + 1, [210, 236, 250]); }
  }
}
/* --- sb_clothes --- */
// ---------- الملابس على الجسد (الرسم الأمامي الكبير) ----------
//   كل قطعة = قناع بكسلات (جذع/أكمام/رجلين) + تظليل بنفس منطق الجسد + حدود + تفاصيل (ياقة، أزرار، جيوب، خياطة...)
function sbGarStyle(id) {
  var k = fuIK(id), it = PKDEF[id] ? PKDEF[id].item : id.split("#")[0];
  if (k == "pants") return /jeans/.test(it) ? (it.indexOf("st_") == 0 ? "jeansB" : "jeansS") : (it.indexOf("st_") == 0 ? "wide" : "trouser");
  if (k == "sweater") return /cardigan|am_sweater/.test(it) ? "cardigan" : "jumper";
  if (k == "jacket") return it == "am_uni" ? "varsity" : "leather";
  return k;
}
function sbGarCols(id) { var c = fuCol(id), d = PKDEF[id], p = d ? PK[d.item] : null; return { c: c, c2: (p && p.fu && p.fu.c2) || null, st: (FUST[id] || {}) }; }
// يبني قناع القطعة: rowsFn(y) ترجع [[l, r, part], ...]
function sbGarMask(rowsFn, y0, y1) { var M = new Uint8Array(256 * 256); for (var y = y0; y <= y1; y++) { var rs = rowsFn(y); if (!rs) continue; rs.forEach(function (q) { for (var x = Math.round(q[0]); x <= Math.round(q[1]); x++) if (x >= 0 && x < 256) M[y * 256 + x] = q[2] || 3; }); } return M; }
// يرسم القطعة: تظليل لكل مقطع أفقي (مثل الجسد)، وحد غامق، ونسيج اختياري
function sbGarPaint(I, M, col, opt) {
  opt = opt || {}; var R = sbRamp(col), W = 256, rnd = sbRnd(opt.seed || 11);
  for (var y = 0; y < 256; y++) { var x = 0;
    while (x < W) { if (!M[y * W + x]) { x++; continue; } var l = x, p = M[y * W + x]; while (x < W && M[y * W + x] == p) x++; var r = x - 1, n = r - l + 1;
      for (var xx = l; xx <= r; xx++) { var t = (xx - l) / Math.max(1, n - 1), ti = t > 0.86 ? 1 : (t > 0.68 ? 2 : ((t > 0.1 && t < 0.3 && n > 4) ? 4 : 3));
        if (opt.knit && ti == 3 && ((xx + y * 2) % 4 == 0)) ti = 2; if (opt.knit && ti == 2 && ((xx + y) % 5 == 0)) ti = 3;
        if (opt.denim && ti == 3 && rnd() < 0.18) ti = 4; if (opt.denim && ti == 4 && rnd() < 0.2) ti = 3;
        if (opt.shine && ti == 3 && ((xx - y) % 9 == 0)) ti = 4;
        if (opt.stripe && ((xx - (opt.stripeX || 128)) % 4 + 4) % 4 == 0) { sbPut(I, xx, y, sbSh(sbHex(opt.stripe), ti < 3 ? -0.15 : 0)); continue; }
        sbPut(I, xx, y, R[ti]); } } }
  for (var y2 = 0; y2 < 256; y2++) for (var x2 = 0; x2 < W; x2++) { var i = y2 * W + x2; if (!M[i]) continue;
    if (x2 == 0 || x2 == W - 1 || y2 == 0 || y2 == 255 || !M[i - 1] || !M[i + 1] || !M[i - W] || !M[i + W] || (opt.split && M[i + 1] && M[i + 1] != M[i])) sbPut(I, x2, y2, R[0]); }
  return R;
}
// الأجزاء الأساسية للقطعة العلوية
function sbTopRows(G, o) {
  var CX = G.CX; return function (y) {
    var out = [], tw = G.torso[y];
    if (tw != null && y >= o.top && y <= o.hem) { var e = o.ease + (y > 100 ? (o.flare || 0) * (y - 100) / 20 : 0); out.push([CX - tw - e, CX - 1 + tw + e, 3]); }
    if (y > 118 && y <= o.hem) { var hw = G.torso[118] + o.ease + (o.flare || 0) * (y - 100) / 20 + (y - 118) * (o.skirt || 0); out.push([CX - hw, CX - 1 + hw, 3]); }
    var aw = G.armW[y], ac = G.armC[y];
    if (aw != null && y <= o.sleeve) { var se = o.ease * 0.7 + (y > o.sleeve - 3 && o.cuff ? 0.3 : 0); out.push([CX - 1 - ac - aw + 1 - se, CX - 1 - ac + aw + se, 4]); out.push([CX + ac - aw - se, CX + ac + aw - 1 + se, 4]); }
    return out; };
}
// يشيل فتحة الرقبة من القناع
function sbNeckHole(M, G, kind) {
  var CX = G.CX; for (var y = 40; y < 100; y++) for (var x = CX - 20; x < CX + 20; x++) { var d = x < CX ? CX - 1 - x : x - CX, cut = false;
    if (kind == "crew") cut = y < 58 && d < 7 - (58 - y) * 0;
    if (kind == "crewHi") cut = y < 56;
    if (kind == "scoop") cut = (y < 64 && d < 7 + (64 - y) * 0.2) || (y < 70 && d > 12 && y < 66) || (y < 72 && d > 13 && G.torso[y] && d > G.torso[y] - 4);
    if (kind == "vee") cut = y < 62 && d < (62 - y) * 0.55 + 1;
    if (kind == "deepV") cut = y < 92 && d < Math.max(0, (92 - y) * 0.2) + 2 && y > 50;
    if (kind == "open") cut = y < 120 && d < 3 + (y < 76 ? (76 - y) * 0.3 : 0);
    if (cut) M[y * 256 + x] = 0; }
}
function sbHem(I, M, R, y, G) { for (var x = 0; x < 256; x++) if (M[y * 256 + x] == 3) sbPut(I, x, y, R[1]); }
function sbCuffs(I, M, R, y0, y1) { for (var y = y0; y <= y1; y++) for (var x = 0; x < 256; x++) if (M[y * 256 + x] == 4) sbPut(I, x, y, (y == y0) ? R[0] : R[2]); }
function sbRib(I, M, R, y0, y1, part) { for (var y = y0; y <= y1; y++) for (var x = 0; x < 256; x++) if (M[y * 256 + x] == part && x % 2 == 0) sbPut(I, x, y, R[1]); }
function sbBtns(I, x, ys, col) { ys.forEach(function (y) { sbPut(I, x, y, col); sbPut(I, x + 1, y, col); }); }

function sbDrawTop(I, G, id) {
  var CX = G.CX, sty = sbGarStyle(id), C = sbGarCols(id), R, M, o;
  var it = PKDEF[id] ? PKDEF[id].item : "";
  if (sty == "vest") {
    M = sbGarMask(sbTopRows(G, { top: 56, hem: 116, ease: 0.2, sleeve: 0 }), 56, 116); sbNeckHole(M, G, "scoop");
    for (var y = 56; y < 74; y++) for (var x = CX - 30; x < CX + 30; x++) { var d = x < CX ? CX - 1 - x : x - CX; if (G.torso[y] && d > G.torso[y] - (y < 64 ? 4 : 3) && y < 72) M[y * 256 + x] = 0; }
    R = sbGarPaint(I, M, C.c); sbRib(I, M, R, 112, 115, 3); return;
  }
  if (sty == "tee") {
    M = sbGarMask(sbTopRows(G, { top: 55, hem: 117, ease: 0.6, sleeve: 80, cuff: 1 }), 55, 117); sbNeckHole(M, G, "crew");
    R = sbGarPaint(I, M, C.c); for (var x1 = CX - 8; x1 < CX + 8; x1++) if (M[58 * 256 + x1]) sbPut(I, x1, 58, R[1]);
    sbCuffs(I, M, R, 79, 80); sbHem(I, M, R, 115, G); return;
  }
  if (sty == "shirt" || sty == "pajama") {
    var pj = sty == "pajama", striped = pj && C.c2;
    M = sbGarMask(sbTopRows(G, { top: 54, hem: pj ? 120 : 119, ease: pj ? 1 : 0.8, sleeve: 143, cuff: 1 }), 54, 120); sbNeckHole(M, G, "vee");
    R = sbGarPaint(I, M, C.c, { stripe: striped ? C.c2 : null, stripeX: CX, split: 1 });
    // الياقة: طرفين مدببين على جنبي الرقبة
    var COL = [[2, 53], [3, 53], [4, 53], [5, 54], [6, 54], [7, 55], [8, 56], [3, 54], [4, 55], [5, 56], [6, 57], [7, 58], [4, 56], [5, 57], [6, 58], [5, 58], [6, 59], [4, 57]];
    COL.forEach(function (q) { sbPut(I, CX + q[0], q[1], R[3]); sbPut(I, CX - 1 - q[0], q[1], R[4]); });
    [[2, 52], [3, 52], [4, 52], [8, 55], [9, 56], [7, 59], [6, 60], [5, 59]].forEach(function (q) { sbPut(I, CX + q[0], q[1], R[0]); sbPut(I, CX - 1 - q[0], q[1], R[0]); });
    if (pj) COL.forEach(function (q) { if (q[1] > 56) { sbPut(I, CX + q[0], q[1], sbHex(C.c2 || "#ffffff")); } });
    // اللسان والأزرار
    for (var y2 = 62; y2 < 119; y2++) sbPut(I, CX, y2, R[2]);
    sbBtns(I, CX - 1, [64, 73, 82, 91, 100, 109], pj ? sbHex(C.c2 || "#f4f2ea") : sbSh(R[3], R[3][0] > 200 ? -0.18 : 0.3));
    sbCuffs(I, M, R, 139, 143); [0, 1].forEach(function (s) { var c = Math.round(G.armC[141]); sbPut(I, s ? CX + c : CX - 1 - c, 141, R[1]); });
    if (!pj) { for (var x2 = 0; x2 < 256; x2++) if (M[119 * 256 + x2]) sbPut(I, x2, 119, R[0]); sbPut(I, CX - 9, 70, R[1]); for (var x3 = CX - 14; x3 < CX - 6; x3++) sbPut(I, x3, 68, R[2]); } // جيب الصدر
    if (pj && C.c2) { var pc = sbHex(C.c2); for (var x4 = 0; x4 < 256; x4++) if (M[120 * 256 + x4]) sbPut(I, x4, 120, pc); }
    if (it == "st_shirt_sky") for (var y3 = 66; y3 < 116; y3 += 7) for (var x5 = CX - 18; x5 < CX + 18; x5 += 5) if (M[y3 * 256 + x5] == 3) sbPut(I, x5 + (y3 % 2), y3, R[2]); // نسيج الكتان
    return;
  }
  if (sty == "jumper" || sty == "cardigan" || sty == "hoodie") {
    var cg = sty == "cardigan", hd = sty == "hoodie";
    M = sbGarMask(sbTopRows(G, { top: 54, hem: 120, ease: 1.2, sleeve: 144, cuff: 1 }), 54, 120);
    sbNeckHole(M, G, cg ? "deepV" : (hd ? "crewHi" : "crew"));
    R = sbGarPaint(I, M, C.c, { knit: !hd, split: 1 });
    sbRib(I, M, R, 114, 120, 3); sbRib(I, M, R, 138, 144, 4);
    if (!cg) for (var x6 = CX - 9; x6 < CX + 9; x6++) { if (M[56 * 256 + x6] || M[57 * 256 + x6]) { sbPut(I, x6, 56, R[x6 % 2 ? 2 : 3]); sbPut(I, x6, 57, R[1]); } }
    if (cg) { var bc = sbSh(R[3], -0.45); for (var y4 = 64; y4 < 118; y4 += 9) { var dd = Math.max(0, (92 - y4) * 0.2) + 2; sbPut(I, CX - 1 - Math.round(dd), y4, bc); sbPut(I, CX + Math.round(dd), y4, R[1]); }
      for (var y5 = 52; y5 < 120; y5++) { var d5 = Math.round(Math.max(0, (92 - y5) * 0.2) + 2); if (M[y5 * 256 + CX - 1 - d5]) sbPut(I, CX - 1 - d5, y5, R[0]); if (M[y5 * 256 + CX + d5]) sbPut(I, CX + d5, y5, R[0]); } }
    if (hd) {
      // القبعة متكومة حول الرقبة من ورا، والسحاب، والخيوط، والجيب
      for (var y6 = 48; y6 < 60; y6++) for (var x7 = CX - 16; x7 < CX + 16; x7++) { var d7 = x7 < CX ? CX - 1 - x7 : x7 - CX, nw = (G.neck[y6] || 6) + 1;
        if (d7 >= nw && d7 < nw + 5 - Math.max(0, 54 - y6) * 0.6) sbPut(I, x7, y6, d7 == nw ? R[0] : (y6 < 52 ? R[2] : R[3])); }
      for (var y7 = 58; y7 < 120; y7++) { sbPut(I, CX - 1, y7, R[0]); if (y7 % 2) sbPut(I, CX, y7, sbSh(R[3], -0.3)); }
      sbPut(I, CX - 1, 62, [200, 200, 205]); sbPut(I, CX - 1, 63, [160, 160, 168]);
      [CX - 5, CX + 4].forEach(function (x) { for (var y = 58; y < 74; y++) sbPut(I, x, y, sbSh(R[3], 0.4)); sbPut(I, x, 74, [200, 200, 205]); });
      for (var x8 = CX - 13; x8 < CX + 13; x8++) { sbPut(I, x8, 98, R[1]); } for (var y8 = 98; y8 < 113; y8++) { sbPut(I, CX - 14 + Math.round((y8 - 98) * 0.1), y8, R[1]); sbPut(I, CX + 13 - Math.round((y8 - 98) * 0.1), y8, R[1]); }
    }
    return;
  }
  if (sty == "leather" || sty == "varsity" || sty == "blazer" || sty == "coat") {
    var hemY = sty == "coat" ? 196 : (sty == "blazer" ? 126 : 121), coat = sty == "coat";
    M = sbGarMask(sbTopRows(G, { top: 53, hem: hemY, ease: coat ? 2.2 : 1.6, sleeve: 143, cuff: 1, skirt: coat ? 0.06 : 0.02 }), 53, hemY);
    if (sty != "varsity" && !coat) sbNeckHole(M, G, "open"); else sbNeckHole(M, G, coat ? "vee" : "crewHi");
    R = sbGarPaint(I, M, C.c, { shine: sty == "leather", knit: coat, split: 1 });
    if (sty == "leather" || sty == "blazer" || coat) { // طية الصدر (lapel)
      for (var y9 = 54; y9 < (sty == "blazer" ? 92 : 80); y9++) { var w9 = sty == "blazer" ? Math.max(0, 8 - Math.abs(y9 - 64) * 0.35) : Math.max(0, 6 - Math.abs(y9 - 62) * 0.4), x0 = 3 + (y9 < 76 ? (76 - y9) * 0.3 : 0);
        for (var q = 0; q < w9; q++) { sbPut(I, CX - 1 - Math.round(x0 + q), y9, R[q < 1 ? 1 : 4]); sbPut(I, CX + Math.round(x0 + q), y9, R[q < 1 ? 1 : 2]); } }
    }
    if (sty == "leather") for (var y10 = 76; y10 < 121; y10 += 2) { sbPut(I, CX - 4, y10, [200, 190, 170]); sbPut(I, CX + 3, y10 + 1, [170, 160, 140]); }
    if (sty == "blazer") { sbBtns(I, CX + 3, [98, 108], sbSh(R[3], -0.5)); for (var x11 = CX - 18; x11 < CX - 9; x11++) { sbPut(I, x11, 108, R[1]); sbPut(I, x11 + 27, 108, R[1]); } for (var x12 = CX - 16; x12 < CX - 10; x12++) sbPut(I, x12, 72, R[1]); }
    if (sty == "varsity") { var st = sbHex(C.c2 || "#e8e0c8"); sbRib(I, M, R, 116, 121, 3); sbRib(I, M, R, 139, 143, 4); [118, 140].forEach(function (yy) { for (var x = 0; x < 256; x++) if (M[yy * 256 + x]) sbPut(I, x, yy, st); }); sbBtns(I, CX - 1, [62, 72, 82, 92, 102, 112], st); for (var x13 = CX - 8; x13 < CX + 8; x13++) { sbPut(I, x13, 55, R[1]); sbPut(I, x13, 56, st); } }
    if (coat) { sbBtns(I, CX - 7, [80, 92, 104, 116], sbSh(R[3], -0.5)); sbBtns(I, CX + 6, [80, 92, 104, 116], sbSh(R[3], -0.5)); for (var y11 = 120; y11 < 196; y11++) sbPut(I, CX - 1, y11, R[0]); for (var x14 = CX - 20; x14 < CX + 20; x14++) if (M[122 * 256 + x14]) sbPut(I, x14, 122, R[1]); }
    return;
  }
}
// ربطة العنق والوشاح والطاقية
function sbDrawNeck(I, G, id) {
  var CX = G.CX, k = fuIK(id), C = sbGarCols(id), R = sbRamp(C.c);
  if (k == "tie") {
    for (var y = 56; y < 101; y++) { var w = y < 60 ? 2 : (y < 92 ? 1.4 + (y - 60) * 0.04 : 2.6 - (y - 92) * 0.25); if (w <= 0) continue;
      for (var x = Math.round(CX - 1 - w); x <= Math.round(CX + w - 1); x++) sbPut(I, x, y, (x == Math.round(CX - 1 - w) || x == Math.round(CX + w - 1)) ? R[0] : (((x + y) % 5 == 0) ? R[4] : R[3])); }
    for (var x2 = CX - 3; x2 < CX + 3; x2++) sbPut(I, x2, 60, R[1]); return;
  }
  if (k == "scarf") {
    for (var y2 = 46; y2 < 62; y2++) { var hw = (G.neck[y2] || G.torso[y2] || 8) + 4 - Math.max(0, y2 - 56) * 0.3;
      for (var x3 = Math.round(CX - hw); x3 < Math.round(CX + hw); x3++) sbPut(I, x3, y2, (y2 == 46 || y2 == 61 || x3 == Math.round(CX - hw)) ? R[0] : (y2 % 4 == 0 ? R[2] : (x3 < CX - 4 ? R[4] : R[3]))); }
    for (var y3 = 60; y3 < 98; y3++) for (var x4 = CX - 12; x4 < CX - 5; x4++) sbPut(I, x4, y3, (x4 == CX - 12 || x4 == CX - 6) ? R[0] : (y3 % 4 == 0 ? R[2] : R[3]));
    for (var x5 = CX - 12; x5 < CX - 5; x5 += 2) { sbPut(I, x5, 98, R[2]); sbPut(I, x5, 99, R[1]); }
  }
}
function sbDrawHat(I, G, id) {
  var CX = G.CX, C = sbGarCols(id), R = sbRamp(C.c), c2 = sbHex(C.c2 || "#f2e8e0");
  for (var y = 5; y < 22; y++) { var hw = y < 8 ? 6 + (y - 5) * 3 : Math.min(16.5, 13 + (y - 8) * 0.6);
    for (var x = Math.round(CX - hw); x < Math.round(CX + hw); x++) { var edge = x == Math.round(CX - hw) || x == Math.round(CX + hw) - 1 || y == 5;
      sbPut(I, x, y, edge ? R[0] : (y >= 17 ? (y == 17 ? R[1] : (x % 2 ? R[2] : R[3])) : ((x % 3 == 0) ? R[2] : (x < CX - 6 ? R[4] : R[3])))); } }
  for (var x2 = CX - 16; x2 < CX + 16; x2++) sbPut(I, x2, 21, R[0]);
  for (var dy = -3; dy <= 3; dy++) for (var dx = -3; dx <= 3; dx++) if (dx * dx + dy * dy <= 9) sbPut(I, CX + dx, 3 + dy, dx * dx + dy * dy > 6 ? sbSh(c2, -0.35) : (dx < 0 && dy < 0 ? sbSh(c2, 0.4) : c2));
}
// السراويل
function sbDrawBottom(I, G, B, id) {
  var CX = G.CX, sty = sbGarStyle(id), C = sbGarCols(id), k = fuIK(id), R, M;
  if (k == "under") {
    M = new Uint8Array(65536);
    for (var y = 116; y < 140; y++) for (var x = 0; x < 256; x++) { if (!B.mask[y * 256 + x]) continue; var p = B.part[y * 256 + x]; if (p != 3 && p != 5) continue; var d = x < CX ? CX - 1 - x : x - CX; if (y < 117 || y > 132 - Math.floor(d * 0.45)) continue; M[y * 256 + x] = 3; }
    R = sbRamp(C.c); for (var i = 0; i < 65536; i++) if (M[i]) { var xx = i % 256, yy = Math.floor(i / 256), e = !M[i - 1] || !M[i + 1] || !M[i - 256] || !M[i + 256]; sbPut(I, xx, yy, e ? R[0] : (xx > CX + 8 ? R[2] : R[3])); }
    for (var d2 = 0; d2 < 18; d2++) if (M[118 * 256 + CX + d2]) { sbPut(I, CX + d2, 118, R[2]); sbPut(I, CX - 1 - d2, 118, R[2]); }
    sbPut(I, CX, 126, R[2]); sbPut(I, CX, 127, R[2]); sbPut(I, CX - 1, 128, R[2]); return;
  }
  if (k == "pajama") { sty = "pj"; }
  var flare = sty == "jeansB" ? 2.6 : (sty == "wide" ? 4 : (sty == "pj" ? 2 : 0.4)), base = sty == "wide" ? 1.6 : (sty == "pj" ? 1.6 : 0.9), hemY = sty == "wide" || sty == "pj" ? 245 : 243;
  M = sbGarMask(function (y) {
    var out = [];
    if (y >= 113 && y < 120) { var tw = (G.torso[Math.min(118, y)] || 18) + base * 0.5; out.push([CX - tw, CX - 1 + tw, 3]); }
    var lc = G.legC[Math.min(242, y)], lw = G.legW[Math.min(242, y)]; if (lc == null || y < 116) return out;
    var hw = lw + base;
    if (y > 150) { var w150 = G.legW[150] + base, wH = (sty == "wide" || sty == "pj") ? w150 + flare * 0.6 : (/jeans/.test(sty) ? 3.4 + base + flare : w150 - 1.5), t = (y - 150) / (hemY - 150); hw = Math.max(hw, w150 + (wH - w150) * t); if (sty == "jeansB" && y < 200) hw = Math.max(lw + base, hw - 1.2 * (1 - Math.abs(y - 175) / 25)); }
    var e = hw - lw, ein = y < 134 ? e : Math.min(e, Math.max(0, lc - lw - 0.6));
    out.push([CX - 1 - lc - lw + 1 - e, CX - 1 - lc + lw + ein, 5]); out.push([CX + lc - lw - ein, CX + lc + lw - 1 + e, 6]);
    return out; }, 113, hemY);
  var striped = k == "pajama" && C.c2;
  R = sbGarPaint(I, M, C.c, { denim: /jeans/.test(sty), stripe: striped ? C.c2 : null, stripeX: CX + 2 });
  // حزام البنطلون
  var wb = /jeans/.test(sty) ? 3 : 2; for (var y3 = 114; y3 < 114 + wb; y3++) for (var x3 = CX - 22; x3 < CX + 22; x3++) if (M[y3 * 256 + x3]) sbPut(I, x3, y3, y3 == 114 ? R[4] : R[2]);
  for (var x4 = CX - 22; x4 < CX + 22; x4++) if (M[(114 + wb) * 256 + x4]) sbPut(I, x4, 114 + wb, R[1]);
  if (k == "pajama") { for (var x5 = CX - 4; x5 < CX + 4; x5++) sbPut(I, x5, 115, sbHex(C.c2 || "#ffffff")); return; }
  var stc = /jeans/.test(sty) ? [206, 156, 84] : sbSh(R[3], -0.3);
  sbPut(I, CX - 1, 115, [200, 196, 186]); sbPut(I, CX, 115, [160, 156, 150]); // الزر
  for (var y4 = 118; y4 < 133; y4++) sbPut(I, CX + 2 + (y4 > 129 ? -(y4 - 129) : 0), y4, stc); // سحّاب (خياطة J)
  [CX - 17, CX - 7, CX + 6, CX + 16].forEach(function (x) { if (M[115 * 256 + x]) { sbPut(I, x, 114, R[1]); sbPut(I, x, 115, R[1]); sbPut(I, x, 116, R[1]); } }); // عرى الحزام
  for (var q = 0; q < 8; q++) { sbPut(I, CX - 9 - q, 117 + Math.round(q * 0.7 + q * q * 0.06), R[1]); sbPut(I, CX + 8 + q, 117 + Math.round(q * 0.7 + q * q * 0.06), R[1]); } // الجيوب
  // كسرة البنطلون القماش، وخياطة الجينز على الحافة الخارجية
  for (var y5 = 124; y5 < hemY - 1; y5++) { var lc2 = G.legC[Math.min(242, y5)];
    if (/jeans/.test(sty)) { if (y5 % 2 == 0) for (var x7 = CX - 40; x7 < CX - 1; x7++) if (M[y5 * 256 + x7] && !M[y5 * 256 + x7 - 1]) { sbPut(I, x7 + 1, y5, sbMix(R[2], stc, 0.45)); sbPut(I, 2 * CX - 1 - x7 - 1, y5, sbMix(R[1], stc, 0.35)); break; } }
    else { sbPut(I, Math.round(CX - 1 - lc2), y5, R[4]); sbPut(I, Math.round(CX + lc2), y5, R[3]); } }
  for (var x6 = CX - 40; x6 < CX + 40; x6++) if (M[(hemY) * 256 + x6]) sbPut(I, x6, hemY - 1, R[1]);
}
// الجوارب والأحذية
function sbDrawFeet(I, G, B, socks, shoes) {
  var CX = G.CX;
  if (socks) { var R = sbRamp(fuCol(socks)); for (var y = 230; y < 251; y++) for (var x = 0; x < 256; x++) { var i = y * 256 + x; if (!B.mask[i] || B.part[i] != 5) continue; var e = !B.mask[i - 1] || !B.mask[i + 1] || !B.mask[i + 256]; sbPut(I, x, y, e ? R[0] : (y == 230 ? R[2] : R[B.tone[i] > 0 ? B.tone[i] : 3])); } }
  if (!shoes) return;
  var k = fuIK(shoes), C = sbGarCols(shoes), Rs = sbRamp(C.c), c2 = sbHex(C.c2 || "#8fc8ec");
  [0, 1].forEach(function (side) {
    function fx(j) { return side == 0 ? CX - 1 - G.FC - 4 + j : CX + G.FC + 4 - j; }
    var MAP = k == "sandal" ? ["...........", "...........", ".#########.", "...........", "#.#########", "...........", "SSSSSSSSSSS"] :
      ["..#######..", ".#########.", ".#########.", "###########", "###########", "###########", "SSSSSSSSSSS"];
    MAP.forEach(function (row, r) { for (var j = 0; j < row.length; j++) { var ch = row.charAt(j); if (ch == ".") continue; var x = fx(j - 1), y = 243 + r;
      var col = ch == "S" ? (k == "sneaker" ? sbSh(Rs[3], -0.12) : [40, 30, 26]) : (j == 0 || j == 10 || r == 0 ? Rs[0] : (r == 1 && j > 2 && j < 8 ? Rs[4] : Rs[3]));
      sbPut(I, x, y, col); } });
    if (k == "sneaker") { [2, 4, 6].forEach(function (j) { sbPut(I, fx(j), 244, [150, 150, 158]); }); for (var j2 = 1; j2 < 9; j2++) sbPut(I, fx(j2), 247, c2); sbPut(I, fx(9), 246, c2); }
    if (k == "shoe") { sbPut(I, fx(3), 245, Rs[4]); sbPut(I, fx(4), 245, sbSh(Rs[4], 0.4)); [3, 5].forEach(function (j) { sbPut(I, fx(j), 244, Rs[1]); }); }
    if (k == "sandal") { [1, 3, 5, 7].forEach(function (j) { sbPut(I, fx(j), 248, SB_SK.sh); }); }
  });
}
/* --- sb_compose --- */
// ---------- مناطق الوجه (للسيروم والماسك والنقر بالمراية) ----------
function sbFaceZone(x, y) { // يرجع: "brR" حاجب يمين الشخصية (يسار الشاشة)، "brL"، "lip"، "eye"، "face"، أو null
  var CX = 128;
  if (y >= 24 && y <= 28 && x >= CX - 13 && x <= CX - 3) return "brR";
  if (y >= 24 && y <= 28 && x >= CX + 2 && x <= CX + 12) return "brL";
  if (y >= 40 && y <= 45 && x >= CX - 5 && x <= CX + 4) return "lip";
  if (y >= 29 && y <= 34 && ((x >= CX - 12 && x <= CX - 3) || (x >= CX + 2 && x <= CX + 11))) return "eye";
  var hw = ({ 18: 10, 19: 11, 20: 11.5 })[y] || (y > 20 && y < 47 ? (y < 36 ? 11.8 : 11.8 - (y - 36) * 0.75) : 0);
  if (y >= 18 && y <= 46 && x >= CX - hw && x < CX + hw) return "face";
  return null;
}
// طبقة السيروم/الماسك فوق الوجه: map = مصفوفة 256×64 (قيمة 0..1) لكل بكسل بالوجه
function sbFaceFx(I, L) {
  var mk = L.mask, ser = L.serum || 0, glow = L.glow || 0;
  for (var y = 14; y < 48; y++) for (var x = 100; x < 156; x++) { var z = sbFaceZone(x, y); if (z != "face" && z != "lip") continue;
    var c = sbGet(I, x, y); if (!c) continue;
    if (glow > 0 && z == "face" && ((x * 3 + y * 5) % 11 == 0)) sbPut(I, x, y, SB_SK.gl, 0.5 * glow);
    if (ser > 0 && z == "face" && ((x + y * 3) % 5 == 0) && (y < 24 || (y > 33 && y < 40))) sbPut(I, x, y, [255, 248, 240], Math.min(0.85, ser));
    if (mk && mk.map) { var v = mk.map[y * 256 + x] || 0; if (v > 0.05 && z == "face") { var mc = sbHex(mk.col), m2 = sbHex(mk.c2 || mk.col), tex = ((x * 7 + y * 13) % 9 == 0) ? sbSh(mc, -0.15) : (((x + y) % 7 == 0) ? m2 : mc); sbPut(I, x, y, tex, Math.min(0.95, 0.35 + v * 0.6)); } }
  }
}
// ---------- التجميع: شكل ستيفن الكامل من الأمام (256×256) ----------
//   L = sbLook(): الوزن، الشعر، الحواجب، الملابس، السيروم، الماسك، المرطب
var SBC = {};
function sbFrontKey(L) { return [L.kg, L.hairL, L.style, Math.round((L.messy || 0) * 4), Math.round((L.wet || 0) * 3), Math.round((L.browR == null ? 1 : L.browR) * 50), Math.round((L.browL == null ? 1 : L.browL) * 50), L.browTidy ? 1 : 0, Math.round((L.lip || 0) * 4), Math.round((L.serum || 0) * 4), Math.round((L.glow || 0) * 3), L.mask ? (L.mask.col + (L.mask.v || 0)) : "", sbEqKey(L), L.back ? "B" : ""].join("|"); }
function sbEqKey(L) { var e = L.eq || {}; return L.eqKey || [(e.top || []).join("+"), (e.bot || []).join("+"), e.socks, e.shoes, e.hat, e.neck].join("/"); }
function sbFront(L, noCache) {
  var key = sbFrontKey(L); if (!noCache && SBC[key]) return SBC[key];
  var G = sbFrontGeo(L.kg), B = sbFrontBody(G); sbFrontDetails(B, G, L);
  var I = B.I, eq = L.eq || { top: [], bot: [] };
  var bot = (eq.bot || []).slice().reverse(), top = (eq.top || []).slice().reverse();
  bot.filter(function (id) { return fuIK(id) == "under"; }).forEach(function (id) { sbDrawBottom(I, G, B, id); });
  sbDrawFeet(I, G, B, eq.socks, null);
  var pj = top.filter(function (id) { return fuIK(id) == "pajama"; })[0], pants = bot.filter(function (id) { return fuIK(id) == "pants"; })[0];
  var wide = pants && /wide|jeansB/.test(sbGarStyle(pants));
  if (wide || (pj && !pants)) sbDrawFeet(I, G, B, null, eq.shoes);
  if (pants) sbDrawBottom(I, G, B, pants); else if (pj) sbDrawBottom(I, G, B, pj);
  if (!(wide || (pj && !pants))) sbDrawFeet(I, G, B, null, eq.shoes);
  var tie = eq.neck && fuIK(eq.neck) == "tie" ? eq.neck : null;
  top.forEach(function (id) { sbDrawTop(I, G, id); if (tie && /shirt|pajama/.test(fuIK(id))) { sbDrawNeck(I, G, tie); tie = null; } });
  if (tie) sbDrawNeck(I, G, tie);
  if (eq.neck && fuIK(eq.neck) == "scarf") sbDrawNeck(I, G, eq.neck);
  sbFrontFace(I, G, L); sbFaceFx(I, L);
  sbFrontHair(I, G, L);
  if (eq.hat) sbDrawHat(I, G, eq.hat);
  var c = sbCanvas(I); if (!noCache) { if (Object.keys(SBC).length > 40) SBC = {}; SBC[key] = c; } return c;
}
/* --- sb_world --- */
var SB_NOHEAD = 0;
// ======================================================================
// ---------- ستيفن بالعالم: هيكل (مفاصل) + أطراف كبسولية، بنفس الستايل (حدود غامقة + 3 درجات) ----------
//   اللوحة 72×69 بكسل (6 بكسل لكل وحدة عالم)، القدمين عند (36، 63). المقاسات بالسنتي من اللوربوك (177 سم).
// ======================================================================
var SBW = { W: 72, H: 69, AX: 36, AY: 63, S: 0.3 }; // S = بكسل لكل سنتي
var SBWC = {};
// الملابس بشكل مبسط لكل جزء من الجسم (لون لكل جزء)
function sbWorldCloth(L) {
  var eq = L.eq || { top: [], bot: [] }, top = eq.top || [], bot = eq.bot || [], K = {};
  function first(f) { for (var i = 0; i < top.length; i++) if (f(top[i], fuIK(top[i]))) return top[i]; return null; }
  var t0 = top[0] || null;
  K.torso = t0 ? fuCol(t0) : null;
  var open = t0 && /leather|blazer|cardigan|hoodie/.test(sbGarStyle(t0)) && top[1];
  K.inner = open ? fuCol(top[1]) : null;
  var up = first(function (id, k) { return k != "vest"; }), lo = first(function (id, k) { return k != "vest" && k != "tee"; });
  K.upArm = up ? fuCol(up) : null; K.foreArm = lo ? fuCol(lo) : null;
  var pants = bot.filter(function (id) { return fuIK(id) == "pants"; })[0], pj = top.filter(function (id) { return fuIK(id) == "pajama"; })[0], un = bot.filter(function (id) { return fuIK(id) == "under"; })[0];
  K.legs = pants ? fuCol(pants) : (pj ? fuCol(pj) : null); K.flare = pants ? (/wide|jeansB/.test(sbGarStyle(pants)) ? 1 : 0) : (pj ? 1 : 0);
  K.under = !K.legs && un ? fuCol(un) : null;
  K.coat = top.filter(function (id) { return fuIK(id) == "coat"; })[0] ? fuCol(top.filter(function (id) { return fuIK(id) == "coat"; })[0]) : null;
  K.feet = eq.shoes ? fuCol(eq.shoes) : (eq.socks ? fuCol(eq.socks) : null); K.shoe = eq.shoes ? fuIK(eq.shoes) : "";
  K.hat = eq.hat ? fuCol(eq.hat) : null; K.hat2 = eq.hat ? (sbGarCols(eq.hat).c2 || "#f2e8e0") : null;
  K.neck = eq.neck && fuIK(eq.neck) == "scarf" ? fuCol(eq.neck) : null; K.tie = eq.neck && fuIK(eq.neck) == "tie" ? fuCol(eq.neck) : null;
  K.stripe = (pj && sbGarCols(pj).c2) || null;
  return K;
}
// الهيكل لكل وضعية واتجاه وإطار. يرجع مفاصل بالسنتي (x يمين، y فوق من الأرض)
function sbPose(dir, act, fr) {
  var side = dir == "E", P = { side: side, dir: dir };
  var st = act == "walk" ? [0, 1, 0, -1][fr % 4] : (act == "run" ? [1, 0.4, -1, -0.4][fr % 4] : 0), run = act == "run";
  var bob = (act == "walk" && fr % 2) ? 1.5 : (run ? 3 : 0);
  if (!side) {
    P.hip = 90 - bob; P.sh = 143 - bob; P.headY = 165 - bob;
    var lA = Math.max(0, st) * (run ? 14 : 7), rA = Math.max(0, -st) * (run ? 14 : 7);
    P.legs = [[-8.5, P.hip, -8.2, 50 + lA * 0.6, -7.8, 8 + lA], [8.5, P.hip, 8.2, 50 + rA * 0.6, 7.8, 8 + rA]];
    if (run) P.arms = [[-17, P.sh, -21, 118 - bob, -16 + (st > 0 ? 3 : -2), 120 + (st > 0 ? 14 : 0) - bob], [17, P.sh, 21, 118 - bob, 16 + (st < 0 ? -3 : 2), 120 + (st < 0 ? 14 : 0) - bob]];
    else P.arms = [[-19, P.sh - 2, -22, 113 - bob, -23.5, 88 - bob + st * 3], [19, P.sh - 2, 22, 113 - bob, 23.5, 88 - bob - st * 3]];
  } else {
    var lean = run ? 7 : 0; P.hip = 90 - bob; P.sh = 143 - bob; P.headY = 165 - bob; P.lean = lean;
    var a = st * (run ? 0.52 : 0.27);
    function leg(ang, bend) { var kx = Math.sin(ang) * 40, ky = P.hip - Math.cos(ang) * 40, ax = kx + Math.sin(ang - bend) * 42, ay = ky - Math.cos(ang - bend) * 42; return [0, P.hip, kx, ky, ax, Math.max(7, ay)]; }
    P.legs = [leg(-a, a < 0 ? 0 : (run ? 1.1 : 0.35) * Math.abs(a) * 1.6), leg(a, a > 0 ? 0 : 0)];
    P.legs[1] = leg(a, a < 0 ? (run ? 1.1 : 0.35) * Math.abs(a) * 1.6 : 0);
    function arm(ang) { var ex = lean * 0.5 + Math.sin(ang) * 30, ey = P.sh - Math.cos(ang) * 30, fa = run ? ang + 1.4 : ang * 1.2; return [lean * 0.6, P.sh, ex, ey, ex + Math.sin(fa) * 26, ey - Math.cos(fa) * 26]; }
    P.arms = [arm(a * 0.9), arm(-a * 0.9)]; // [البعيدة، القريبة]
  }
  if (act == "sit") {
    P.hip = 48; P.sh = 101; P.headY = 123;
    if (!side) { P.legs = [[-8.5, 48, -9, 44, -8.5, 6], [8.5, 48, 9, 44, 8.5, 6]]; P.arms = [[-17, 101, -20, 72, -12, 50], [17, 101, 20, 72, 12, 50]]; P.thighFwd = 1; }
    else { P.legs = [[0, 48, 42, 48, 42, 6], [2, 48, 44, 48, 44, 6]]; P.arms = [[0, 101, 3, 72, 22, 54], [0, 101, 4, 72, 24, 54]]; }
  }
  if (act == "sitf") {
    P.hip = 12; P.sh = 65; P.headY = 87;
    if (!side) { P.legs = [[-8.5, 12, -24, 15, 7, 6], [8.5, 12, 24, 15, -7, 6]]; P.arms = [[-17, 65, -20, 38, -21, 18], [17, 65, 20, 38, 21, 18]]; P.cross = 1; }
    else { P.legs = [[0, 12, 26, 18, 10, 5], [2, 12, 28, 16, 12, 6]]; P.arms = [[0, 65, 4, 38, 24, 20], [0, 65, 5, 38, 26, 18]]; }
  }
  if (act == "dance") {
    var f4 = fr % 4, hx = [0, 4, 0, -4][f4], up = f4 % 2 == 0; P.hx = hx;
    P.legs = [[-8.5 + hx, 90, -8 + hx, 50 + (f4 == 1 ? 10 : 0), -7.5 + hx, 8 + (f4 == 1 ? 14 : 0)], [8.5 + hx, 90, 8 + hx, 50 + (f4 == 3 ? 10 : 0), 7.5 + hx, 8 + (f4 == 3 ? 14 : 0)]];
    P.arms = up ? [[-17 + hx, 143, -24 + hx, 168, -22 + hx, 196], [17 + hx, 143, 24 + hx, 168, 22 + hx, 196]] : [[-17 + hx, 143, -40 + hx, 140, -56 + hx, 146], [17 + hx, 143, 40 + hx, 140, 56 + hx, 134]];
    P.headX = hx; P.side = false; P.dir = "S";
  }
  return P;
}
// الرسم
function sbWorldFrame(L, dir, act, fr) {
  var flip = dir == "W", d = flip ? "E" : dir;
  if (act == "lie" || act == "bed") { var key0 = "lie|" + sbWorldKey(L) + "|" + dir; if (SBWC[key0]) return SBWC[key0]; return (SBWC[key0] = sbWorldLie(L, dir)); }
  if (act == "dance") d = "S";
  var key = [sbWorldKey(L), d, act, fr, flip ? 1 : 0, SBW.W, SB_NOHEAD].join("|"); if (SBWC[key]) return SBWC[key];
  var W = SBW.W, H = SBW.H, AX = SBW.AX, AY = SBW.AY, S = SBW.S, k = Math.max(-0.2, Math.min(0.7, ((L.kg || 53) - 53) / 53));
  var P = sbPose(d, act, fr), side = P.side, K = sbWorldCloth(L);
  var mat = new Array(W * H), tone = new Int8Array(W * H).fill(-1), grp = new Int8Array(W * H), z = new Int16Array(W * H).fill(-999);
  function px(x) { return AX + x * S; } function py(y) { return AY - y * S; }
  function plot(x, y, m, t, g, zz) { if (x < 0 || y < 0 || x >= W || y >= H) return; var i = y * W + x; if (zz < z[i]) return; z[i] = zz; mat[i] = m; tone[i] = t; grp[i] = g; }
  function toneOf(nx) { return nx < -0.38 && nx > -0.9 ? 4 : (nx > 0.5 ? 1 : (nx > 0.12 ? 2 : 3)); }
  // كبسولة من (x1,y1) لـ(x2,y2) بأنصاف أقطار r1..r2
  function cap(x1, y1, r1, x2, y2, r2, m, g, zz, mfn) {
    var X1 = px(x1), Y1 = py(y1), X2 = px(x2), Y2 = py(y2), R1 = r1 * S, R2 = r2 * S, dx = X2 - X1, dy = Y2 - Y1, L2 = dx * dx + dy * dy || 0.0001;
    var minx = Math.floor(Math.min(X1 - R1, X2 - R2)) - 1, maxx = Math.ceil(Math.max(X1 + R1, X2 + R2)) + 1, miny = Math.floor(Math.min(Y1 - R1, Y2 - R2)) - 1, maxy = Math.ceil(Math.max(Y1 + R1, Y2 + R2)) + 1;
    for (var yy = miny; yy <= maxy; yy++) for (var xx = minx; xx <= maxx; xx++) {
      var cx = xx + 0.5, cy = yy + 0.5, t = Math.max(0, Math.min(1, ((cx - X1) * dx + (cy - Y1) * dy) / L2)), qx = X1 + dx * t, qy = Y1 + dy * t, r = R1 + (R2 - R1) * t, ddx = cx - qx, ddy = cy - qy, dd = Math.sqrt(ddx * ddx + ddy * ddy);
      if (dd <= Math.max(0.55, r)) plot(xx, yy, mfn ? mfn(t, yy) : m, toneOf(r > 0.6 ? ddx / Math.max(0.6, r) : 0), g, zz); }
  }
  // الجذع: صفوف (نصف العرض لكل ارتفاع) — من قدام أو من الجنب
  function torso(zz) {
    var hipY = P.hip, shY = P.sh, len = shY - hipY, hx = P.hx || 0, lean = P.lean || 0;
    var front = [[0, 17.5], [0.1, 17], [0.35, 12.8 * (1 + k * 1.8)], [0.55, 14.2 * (1 + k * 1.4)], [0.8, 16.5 * (1 + k * 0.8)], [0.93, 19.5], [1, 10], [1.04, 7]];
    var prof = [[0, -13, 10.5], [0.3, -10.5 * (1 + k), 11 * (1 + k * 2)], [0.55, -11.5, 12.5 * (1 + k * 1.6)], [0.8, -12.5, 14 * (1 + k)], [0.95, -9, 9.5], [1.04, -5.5, 5.5]];
    for (var yy = Math.floor(py(shY + 6)); yy <= Math.ceil(py(hipY - (P.cross ? 0 : 4))); yy++) {
      var yc = (AY - (yy + 0.5)) / S, u = (yc - hipY) / len, l, r;
      if (u < -0.08 || u > 1.06) continue;
      function lerpTab(T, u, j) { for (var q = 0; q < T.length - 1; q++) if (u <= T[q + 1][0]) { var a = T[q], b = T[q + 1], f = (u - a[0]) / (b[0] - a[0]); return a[j] + (b[j] - a[j]) * f; } return T[T.length - 1][j]; }
      var uu = Math.max(0, Math.min(1.04, u)), sh = lean * uu;
      if (!side) { var hw = lerpTab(front, uu, 1); l = -hw + hx; r = hw + hx; } else { l = lerpTab(prof, uu, 1) + sh; r = lerpTab(prof, uu, 2) + sh; }
      var X0 = Math.round(px(l)), X1 = Math.round(px(r)) - 1, n = X1 - X0 + 1;
      for (var xx = X0; xx <= X1; xx++) { var t = (xx - X0) / Math.max(1, n - 1), ti = t > 0.86 ? 1 : (t > 0.68 ? 2 : ((t > 0.12 && t < 0.32 && n > 4) ? 4 : 3));
        var m = "skin";
        if (u > 0.06 && u < 0.97 && K.torso) m = K.torso;
        if (u <= 0.12 && K.under) m = K.under;
        if (u <= 0.06 && (K.legs || K.torso)) m = K.legs || K.torso;
        if (K.inner && !side && d == "S" && Math.abs(xx + 0.5 - px(hx)) < 1.6 && u > 0.12 && u < 0.92) m = K.inner;
        if (K.tie && !side && d == "S" && Math.abs(xx + 0.5 - px(hx)) < 0.9 && u > 0.55 && u < 0.92) m = K.tie;
        if (K.stripe && m == K.torso && xx % 2 == 0) m = K.stripe;
        if (K.coat) m = K.coat;
        plot(xx, yy, m, ti, 1, zz); } }
  }
  function limbsArm(a, zz, g) { // [sx, sy, ex, ey, wx, wy]
    var up = K.upArm, fo = K.foreArm;
    cap(a[0], a[1], 5.8 * (1 + k), a[2], a[3], 4.4 * (1 + k), up || "skin", g, zz);
    cap(a[2], a[3], 4.4 * (1 + k), a[4], a[5], 3.5 * (1 + k * 0.7), fo || "skin", g, zz, fo ? function (t) { return t > 0.9 ? "skin" : fo; } : null);
    cap(a[4], a[5] - 3, 4.0, a[4] + (a[4] - a[2]) * 0.08, a[5] - 7, 3.2, "skin", g, zz + 1);
  }
  function limbsLeg(l, zz, g, near) {
    var lm = K.legs, fl = K.flare ? 1.6 : 0.5;
    cap(l[0], l[1], 9.2 * (1 + k * 1.3) + (lm ? 0.6 : 0), l[2], l[3], 6.6 * (1 + k) + (lm ? 0.6 : 0), lm || (K.coat ? K.coat : "skin"), g, zz, (!lm && K.under) ? function (t) { return t < 0.12 ? K.under : (K.coat && t < 0.85 ? K.coat : "skin"); } : (K.coat ? function (t) { return t < 0.9 ? K.coat : (lm || "skin"); } : null));
    cap(l[2], l[3], 6.8 * (1 + k) + (lm ? 0.6 : 0), l[4], l[5], 4.6 + (lm ? fl * 1.3 : 0), lm || "skin", g, zz);
    var fx = l[4], fy = Math.max(3, l[5] - 5);
    if (side) cap(fx - 2, fy, 4.0, fx + 11, fy - 1, 3.2, K.feet || "skin", g, zz + 1);
    else cap(fx + (l[4] < 0 ? -1 : 1), fy + 1, 4.4, fx + (l[4] < 0 ? -1.5 : 1.5), fy - 2, 4.8, K.feet || "skin", g, zz + 1);
  }
  // ترتيب الرسم
  var hx = P.headX || 0;
  if (!side) {
    limbsLeg(P.legs[0], 10, 2); limbsLeg(P.legs[1], 10, 3);
    if (P.cross) { cap(P.legs[0][4], P.legs[0][5], 3.4, P.legs[1][4], P.legs[1][5], 3.4, K.legs || "skin", 2, 12); }
    torso(20);
    if (K.coat && !P.cross && act != "sit") for (var yy = Math.round(py(P.hip)); yy <= Math.round(py(52)); yy++) { var hw = (15.5 + (P.hip - (AY - yy) / S) * 0.12) * S, x0 = Math.round(px(hx) - hw), x1 = Math.round(px(hx) + hw) - 1; for (var xx = x0; xx <= x1; xx++) plot(xx, yy, K.coat, xx - x0 > (x1 - x0) * 0.75 ? 2 : 3, 1, 25); }
    limbsArm(P.arms[0], 30, 4); limbsArm(P.arms[1], 30, 5);
  } else {
    limbsArm(P.arms[0], 5, 4); limbsLeg(P.legs[0], 8, 2);
    torso(20); limbsLeg(P.legs[1], 22, 3);
    if (K.coat && act != "sit" && act != "sitf") for (var yy2 = Math.round(py(P.hip)); yy2 <= Math.round(py(55)); yy2++) for (var xx2 = Math.round(px(-11)); xx2 <= Math.round(px(10)); xx2++) plot(xx2, yy2, K.coat, xx2 > px(5) ? 2 : 3, 1, 23);
    limbsArm(P.arms[1], 30, 5);
  }
  // الرقبة والراس
  var hy = P.headY, lean2 = (P.lean || 0) * 1.05;
  cap(hx + lean2 * 0.8, hy - 14, 5 * (1 + k * 0.8), hx + lean2 * 0.9, hy - 8, 5, K.neck || "skin", 1, 40);
  var hrx = 9.6 * (1 + k * 0.4), hry = 13.4;
  if (!SB_NOHEAD) {
  for (var y3 = Math.floor(py(hy + hry)); y3 <= Math.ceil(py(hy - hry)); y3++) for (var x3 = Math.floor(px(hx + lean2 - hrx)) - 1; x3 <= Math.ceil(px(hx + lean2 + hrx)) + 1; x3++) {
    var cx = (x3 + 0.5 - AX) / S - hx - lean2, cy = (AY - (y3 + 0.5)) / S - hy, jaw = cy < -4 ? 1 - (-4 - cy) * 0.045 : 1, e = (cx * cx) / (hrx * hrx * jaw * jaw) + (cy * cy) / (hry * hry);
    if (side && cx > 0 && cy < 2 && cy > -8) e = (cx * cx) / Math.pow(hrx + 1.2, 2) + (cy * cy) / (hry * hry); // الأنف والفك قدام
    if (e <= 1) plot(x3, y3, "skin", toneOf(cx / hrx), 1, 50);
  }
  // الشعر + الوجه
  sbWorldHead(plot, px, py, L, P, d, hx + lean2, hy, hrx, hry, K, act);
  }
  // الألوان + الحدود
  var I = sbImg(W, H), RC = {};
  function ramp(m) { if (RC[m]) return RC[m]; if (m == "skin") return (RC[m] = [SB_SK.out, SB_SK.sh2, SB_SK.sh, SB_SK.b, SB_SK.hi]); if (m == "hair") return (RC[m] = [SB_HR.out, SB_HR.hi, SB_HR.mid, SB_HR.b, SB_HR.mid]); if (m.charAt(0) == "@") return (RC[m] = [sbHex(m.slice(1)), sbHex(m.slice(1)), sbHex(m.slice(1)), sbHex(m.slice(1)), sbHex(m.slice(1))]); return (RC[m] = sbRamp(m)); }
  for (var i = 0; i < W * H; i++) { if (tone[i] < 0) continue; var x = i % W, y = Math.floor(i / W), R = ramp(mat[i]);
    var out = x == 0 || y == 0 || x == W - 1 || y == H - 1 || tone[i - 1] < 0 || tone[i + 1] < 0 || tone[i - W] < 0 || tone[i + W] < 0;
    var inner = !out && [i - 1, i + 1, i - W, i + W].some(function (j) { return grp[j] != grp[i] && z[j] < z[i] && !((grp[i] == 1 && grp[j] >= 2 && grp[j] <= 3) || (grp[j] == 1 && grp[i] >= 2 && grp[i] <= 3)); });
    if (mat[i].charAt(0) == "@") { sbPut(I, x, y, R[3]); continue; }
    sbPut(I, x, y, out || inner ? (mat[i] == "skin" ? SB_SK.out : R[0]) : R[tone[i]]); }
  var c = sbCanvas(I);
  if (flip) { var c2 = document.createElement("canvas"); c2.width = W; c2.height = H; var g2 = c2.getContext("2d"); g2.translate(W, 0); g2.scale(-1, 1); g2.drawImage(c, 0, 0); c = c2; }
  if (Object.keys(SBWC).length > 300) SBWC = {};
  return (SBWC[key] = c);
}
function sbWorldKey(L) { var e = L.eq || {}; return [L.eqKey || [(e.top || []).join("+"), (e.bot || []).join("+"), e.socks, e.shoes, e.hat, e.neck].join("/"), L.kg, L.hairL, L.style, Math.round((L.messy || 0) * 2), (L.wet || 0) > 0.3 ? 1 : 0, (L.browR || 0) > 0.12 ? 1 : 0, sbWM(L) ? sbWM(L).col : "", L.eqKey || ""].join(","); }
// الشعر والوجه بالعالم (صغير: العيون بكسل، الحواجب خط)
function sbWorldHead(plot, px, py, L, P, d, hx, hy, rx, ry, K, act) {
  var S = SBW.S, s = L.style || 0, len = L.hairL == null ? 5 : L.hairL, lf = Math.max(-0.35, Math.min(2.2, (len - 5) / 10)), wet = (L.wet || 0) > 0.3, HRm = wet ? "#141018" : "hair";
  var vol = (1 + lf * 0.35) * (wet ? 0.75 : 1), top = hy + ry + 2.2 * vol, sideBot = hy - 2 - Math.max(0, lf) * 9;
  function inHead(cx, cy) { return (cx * cx) / ((rx + 2.4) * (rx + 2.4)) + ((cy) * (cy)) / ((ry + 2.4 * vol) * (ry + 2.4 * vol)) <= 1; }
  var y0 = Math.floor(py(top + 1)), y1 = Math.ceil(py(sideBot - 4)), x0 = Math.floor(px(hx - rx - 4)), x1 = Math.ceil(px(hx + rx + 4));
  for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) {
    var cx = (x + 0.5 - SBW.AX) / S - hx, cy = (SBW.AY - (y + 0.5)) / S - hy; if (!inHead(cx, cy)) continue;
    var hair = false;
    if (d == "N") hair = cy > sideBot - hy - 1 || cy > -4;
    else if (d == "E") { var hl = s == 1 ? 7.5 : (s == 2 ? 3 + lf * 3 : 6); hair = (cx < 3 && cy > 4) || (cx < -2 && cy > sideBot - hy) || (cy > hl && cx < rx - 1) || cy > ry - 2 || (cx < -3.2 && cy > -9.5 - Math.max(0, lf) * 8 + (cx + rx) * 0.35) || (cx > -2.4 && cx < 0.6 && cy > -3.5 && cy < 4.5); if (s == 2 && cx > 3 && cy > 2 && cy < hl && cx < 8) hair = true; }
    else { // S
      var hlS = s == 1 ? 7.2 : (s == 2 ? 2.8 - lf * 3 + (cx + rx) * 0.18 : (s == 3 ? 6 - Math.abs(cx) * 0.5 : 6.8 - (cx > 0 ? Math.max(0, 1 - Math.abs(cx - 3) / 4) * 2 : 0)));
      hair = cy > hlS || (Math.abs(cx) > rx - 1.8 && cy > sideBot - hy + 1) || (Math.abs(cx) > rx - 0.2 && cy > sideBot - hy - 1);
    }
    if (!hair) continue;
    var t = 3; if (cy > ry - 1 && cx < 0) t = 4; if ((s == 0 && d == "S" && Math.abs(cx + 3) < 0.9 && cy > ry - 4)) t = 1;
    if (S > 1) { if ((((x * 2 + y) % 7) + 7) % 7 < 2) t = 2; if (cy > ry - 3.4 && cy < ry - 1.2 && cx > -5 && cx < 6 && !wet && ((x + y * 2) % 5 == 0 || (x + y * 2) % 5 == 1)) t = 1; }
    if (L.messy > 0.4 && ((x * 7 + y * 3) % 5 == 0)) t = 4;
    plot(x, y, HRm, t, 1, 60);
  }
  if (L.messy > 0.4) { plot(Math.round(px(hx - 3)), Math.round(py(top + 1)), HRm, 3, 1, 61); plot(Math.round(px(hx + 4)), Math.round(py(top + 0.5)), HRm, 3, 1, 61); }
  // الوجه
  var eyeY = Math.round(py(hy - 0.5)), lc = "@" + (sbWM(L) ? sbWM(L).col : "#1a1418");
  if (d == "S") {
    var ex1 = Math.round(px(hx - 3.6)), ex2 = Math.round(px(hx + 3.2));
    if (sbWM(L)) for (var yy = eyeY - 2; yy <= eyeY + 4; yy++) for (var xx = ex1 - 1; xx <= ex2 + 1; xx++) plot(xx, yy, sbWM(L).col, 3, 1, 55);
    if (act == "lie" && L.shut) { plot(ex1, eyeY, "@#8a5a42", 3, 1, 70); plot(ex2, eyeY, "@#8a5a42", 3, 1, 70); }
    else { plot(ex1, eyeY, "@#2a1a14", 3, 1, 70); plot(ex2, eyeY, "@#2a1a14", 3, 1, 70); }
    if ((L.browR == null ? 1 : L.browR) > 0.12) plot(ex1, eyeY - 1, "@#241a18", 3, 1, 70); if ((L.browL == null ? 1 : L.browL) > 0.12) plot(ex2, eyeY - 1, "@#241a18", 3, 1, 70);
    var my = Math.round(py(hy - 6.8)); plot(Math.round(px(hx)) - 1, my, "@" + ((L.lip || 0) > 0.2 ? "#c87882" : "#b87a6a"), 3, 1, 70); plot(Math.round(px(hx)), my, "@" + ((L.lip || 0) > 0.2 ? "#c87882" : "#a86a5a"), 3, 1, 70);
  } else if (d == "E" && S > 1) { // من الجنب بدقة عالية: عين، رمش، حاجب، أنف، شفايف، أذن
    var q = S / 0.3, exh = Math.round(px(hx + 5.6)), ey = eyeY;
    if (sbWM(L)) for (var ym = ey - 3 * q; ym <= ey + 5 * q; ym++) for (var xm = exh - 2 * q; xm <= Math.round(px(hx + rx + 1)); xm++) plot(Math.round(xm), Math.round(ym), sbWM(L).col, 3, 1, 55);
    if (act == "lie" && L.shut) { for (var i1 = -2; i1 <= 2; i1++) plot(exh + i1, ey, "@#5a3a2a", 3, 1, 70); }
    else {
      [[-1, 0, "#f2ece4"], [0, 0, "#f2ece4"], [1, 0, "#b27a36"], [2, 0, "#7a4e22"], [-1, 1, "#d6ccc4"], [0, 1, "#b27a36"], [1, 1, "#24160f"], [2, 1, "#7a4e22"], [1, -1, "#100c0e"], [0, -1, "#100c0e"], [-1, -1, "#100c0e"], [2, -1, "#100c0e"], [3, -1, "#100c0e"], [3, -2, "#100c0e"]].forEach(function (e) { plot(exh + e[0], ey + e[1], "@" + e[2], 3, 1, 70); });
    }
    var bw = Math.round(6 * (L.browR == null ? 1 : L.browR)); for (var i2 = 0; i2 < bw; i2++) { plot(exh - 2 + i2, ey - 4 - (i2 > 1 && i2 < 5 ? 1 : 0), "@#241a18", 3, 1, 70); if ((L.browR == null ? 1 : L.browR) > 0.6 && i2 < bw - 2) plot(exh - 2 + i2, ey - 3 - (i2 > 1 && i2 < 5 ? 1 : 0), "@#3e2e28", 3, 1, 70); }
    var nx = Math.round(px(hx + rx + 1.1)), ny = Math.round(py(hy - 3.2)); plot(nx - 2, ny, "@#b0805e", 3, 1, 70); plot(nx - 3, ny, "@#c69a74", 3, 1, 70);
    var mx = Math.round(px(hx + rx - 0.2)), my2 = Math.round(py(hy - 7.2)), lp = (L.lip || 0) > 0.2;
    [[-3, 0, lp ? "#c47884" : "#a8665a"], [-2, 0, lp ? "#c47884" : "#ba7466"], [-1, 0, lp ? "#cf8a94" : "#ba7466"], [-2, 1, lp ? "#e0a2aa" : "#cf9282"], [-1, 1, lp ? "#e8b6bc" : "#d09a8a"], [-3, -1, "#9a6a54"]].forEach(function (e) { plot(mx + e[0], my2 + e[1], "@" + e[2], 3, 1, 70); });
    var ax = Math.round(px(hx - 0.8)), ay = Math.round(py(hy - 1.2));
    for (var ey2 = -5; ey2 <= 4; ey2++) for (var ex2 = -3; ex2 <= 2; ex2++) { var ee = (ex2 * ex2) / 7 + (ey2 * ey2) / 22; if (ee > 1) continue; var edge = ee > 0.62; plot(ax + ex2, ay + ey2, edge ? "@#a8724f" : (ex2 > -1 && ey2 > -3 && ey2 < 2 ? "@#c69a74" : "@#e2b892"), 3, 1, 69); }
  }
  // القبعة والوشاح
  if (K.hat) for (var y2 = Math.floor(py(top + 2)); y2 <= Math.round(py(hy + 6.2)); y2++) for (var x2 = x0; x2 <= x1; x2++) { var cx2 = (x2 + 0.5 - SBW.AX) / S - hx, cy2 = (SBW.AY - (y2 + 0.5)) / S - hy; if (cy2 < 6.2 || !inHead(cx2, cy2 - 1)) continue; plot(x2, y2, cy2 < 8.4 ? K.hat2 : K.hat, (x2 % 2) ? 3 : 2, 1, 80); }
}
// متمدد (من فوق، الراس غرب): نفس رسمة الوقوف من قدام، مقلوبة 90°
function sbWorldLie(L, dir) {
  var src = sbWorldFrame(L, "S", "idle", 0), c = document.createElement("canvas"); c.width = SBW.W; c.height = SBW.H; var g = c.getContext("2d");
  var q = SBW.W / 72; g.imageSmoothingEnabled = false; g.save(); g.translate(SBW.W / 2 - 4 * q, SBW.AY - 12 * q); g.rotate(-Math.PI / 2); if (dir == "E") g.scale(1, -1); g.drawImage(src, -SBW.AX, -SBW.AY + 30 * q); g.restore();
  return c;
}
function sbWM(L) { return L.mask && (L.mask.cov == null || L.mask.cov > 0.35) ? L.mask : null; } // الماسك يبين بالعالم لو غطّى أغلب الوجه
/* --- sb_hd --- */
// ======================================================================
// ---------- ستيفن بالعالم بدقة الـ256 المعتمدة ----------
//   اللوحة 324×311 (4.5 أضعاف القديمة، نفس صندوق العالم)، 1.35 بكسل لكل سنتي = نفس مقاس رسمة الـ256.
//   قدام (S) وورا (N): نفس رسمة الـ256 بالضبط، والمشي/الجلوس/الرقص مشتقة منها بكسل بكسل.
//   الجنب (E/W): هيكل ومفاصل بنفس الدقة والستايل (حدود بني غامق + درجات ظل).
// ======================================================================
SBW.W = 162; SBW.H = 155; SBW.AX = 81; SBW.AY = 142; SBW.S = 0.675; // ستيفن بمقاس 128 (نص الـ256): 0.675 بكسل لكل سنتي
var SB_FOOT = 249; // القدمين بصورة الـ256 (124 بالـ128)
var SB_BACK = 0, SB_LOCK = 0, SB_NOFACE = 0;
// ---------- الرسمة من ورا: نفس خط إنتاج الـ256، بدون وجه وتفاصيل الصدر، والشعر يغطي الراس ----------
var _sbPutHD = sbPut; sbPut = function (I, x, y, c) { if (SB_LOCK) return; _sbPutHD(I, x, y, c); };
var _sbGarPaintHD = sbGarPaint; sbGarPaint = function (I, M, c, o) { var R = _sbGarPaintHD(I, M, c, o); if (SB_BACK) SB_LOCK = 1; return R; };
var _sbNeckHoleHD = sbNeckHole; sbNeckHole = function (M, G, kind) { return _sbNeckHoleHD(M, G, SB_BACK ? "crewHi" : kind); };
var _sbDrawTopHD = sbDrawTop; sbDrawTop = function (I, G, id) { try { _sbDrawTopHD(I, G, id); } finally { SB_LOCK = 0; } };
var _sbDrawBottomHD = sbDrawBottom; sbDrawBottom = function (I, G, B, id) { try { _sbDrawBottomHD(I, G, B, id); } finally { SB_LOCK = 0; } };
var _sbDrawNeckHD = sbDrawNeck; sbDrawNeck = function (I, G, id) { if (SB_BACK && fuIK(id) == "tie") return; _sbDrawNeckHD(I, G, id); };
var _sbFrontFaceHD = sbFrontFace; sbFrontFace = function (I, G, L) { if (!SB_BACK && !SB_NOFACE) _sbFrontFaceHD(I, G, L); };
var _sbFaceFxHD = sbFaceFx; sbFaceFx = function (I, L) { if (!SB_BACK) _sbFaceFxHD(I, L); };
var _sbFrontDetailsHD = sbFrontDetails;
sbFrontDetails = function (B, G, L) {
  if (!SB_BACK) return _sbFrontDetailsHD(B, G, L);
  var I = B.I, keep = new Uint8ClampedArray(I.d); _sbFrontDetailsHD(B, G, L);
  for (var y = 40; y < 128; y++) for (var x = 0; x < 256; x++) if (B.part[y * 256 + x] == 3 || B.part[y * 256 + x] == 2) { var i = (y * 256 + x) * 4; I.d[i] = keep[i]; I.d[i + 1] = keep[i + 1]; I.d[i + 2] = keep[i + 2]; I.d[i + 3] = keep[i + 3]; }
  var CX = G.CX, S = SB_SK; // العمود الفقري، لوحي الكتف، الخصر
  for (var y2 = 60; y2 < 112; y2++) if (B.part[y2 * 256 + CX] == 3) _sbPutHD(I, CX - (y2 % 9 == 0 ? 1 : 0), y2, y2 < 70 ? S.sh : S.sh2);
  [[6, 70], [7, 71], [8, 72], [9, 73], [10, 74], [11, 74], [12, 73], [13, 72]].forEach(function (q) { _sbPutHD(I, CX + q[0], q[1] + 4, S.sh); _sbPutHD(I, CX - 1 - q[0], q[1] + 4, S.sh); });
  for (var d = 2; d < 10; d++) { _sbPutHD(I, CX + d, 104 + (d > 6 ? 1 : 0), S.sh); _sbPutHD(I, CX - 1 - d, 104 + (d > 6 ? 1 : 0), S.sh); }
};
function sbBackImg(L) {
  var L2 = {}; for (var k in L) L2[k] = L[k]; L2.back = 1; L2.mask = null;
  var key = "back|" + sbFrontKey(L2); if (SBWC[key]) return SBWC[key];
  SB_BACK = 1; var c; try { c = sbFront(L2, true); } finally { SB_BACK = 0; SB_LOCK = 0; }
  return (SBWC[key] = c);
}
// ---------- أدوات بكسل على ImageData 256×256 ----------
function sbID(c) { var k = "__id"; if (c[k]) return c[k]; var g = c.getContext("2d"); return (c[k] = g.getImageData(0, 0, c.width, c.height)); }
function sbCopyPx(S, si, D, di) { D[di] = S[si]; D[di + 1] = S[si + 1]; D[di + 2] = S[si + 2]; D[di + 3] = S[si + 3]; }
// رجل وحدة ترتفع (تنضغط من الركبة لتحت) — من قدام هذا شكل الخطوة
function sbLift(S, D, G, leftSide, lift, y0) {
  var CX = 128;
  for (var x = 0; x < 256; x++) {
    var dx = x - CX; if (leftSide ? (dx >= 0 || dx < -22) : (dx < 0 || dx >= 22)) continue;
    var yb = 255, span = yb - y0;
    for (var y = y0; y <= yb; y++) { var di = (y * 256 + x) * 4; D[di + 3] = 0; }
    for (var y2 = y0; y2 <= yb - lift; y2++) { var sy = Math.round(y0 + (y2 - y0) * span / (span - lift)); if (sy > 255) continue; sbCopyPx(S, (sy * 256 + x) * 4, D, (y2 * 256 + x) * 4); }
  }
}
// اليد تتأرجح: الذراع تطلع شوي (من قدام تنشاف أقصر)
function sbArmSwing(S, D, G, leftSide, up) {
  if (!up) return; var CX = 128;
  for (var y = 96; y < 162; y++) { var yy = Math.min(148, y), c = G.armC[yy], w = G.armW[yy] + 4;
    for (var x = 0; x < 256; x++) { var dx = leftSide ? CX - 1 - x : x - CX; if (dx < c - w + 2 || dx > c + w) continue;
      var di = (y * 256 + x) * 4, sy = y + up; if (sy < 162) sbCopyPx(S, (sy * 256 + x) * 4, D, di); else D[di + 3] = 0; } }
}
// تحريك جزء (صفوف) يمين/يسار — للرقص
function sbSway(S, D, yTo, dx) { for (var y = 0; y < yTo; y++) for (var x = 0; x < 256; x++) { var di = (y * 256 + x) * 4, sx = x - dx; if (sx < 0 || sx > 255) { D[di + 3] = 0; continue; } sbCopyPx(S, (y * 256 + sx) * 4, D, di); } }
// ---------- إطار قدام/ورا: يتشكل على الـ256 وبعدين يتصغّر لـ128 ويترسم الوجه على 128 ----------
function sbBase256(L, d, noCache) {
  if (d == "N") return sbBackImg(L);
  var key = "nf|" + sbFrontKey(L); if (SBWC[key] && !noCache) return SBWC[key];
  SB_NOFACE = 1; var c; try { c = sbFront(L, true); } finally { SB_NOFACE = 0; }
  if (noCache) return c; return (SBWC[key] = c);
}
function sbHDFront(L, d, act, fr) {
  var key = ["px", sbWorldKey(L), sbFrontKey(L), d, act, fr].join("|"); if (SBWC[key]) return SBWC[key];
  var base = sbBase256(L, d), S = sbID(base).data, G = sbFrontGeo(L.kg);
  var out = new ImageData(256, 256), D = out.data, extra = null, fx = 0, fy = 0;
  D.set(S);
  var f4 = fr % 4, run = act == "run";
  if (act == "walk" || act == "run") {
    if (f4 == 1 || f4 == 3) { var left = (f4 == 1) != (d == "N"); sbLift(S, D, G, left, run ? 16 : 8, run ? 150 : 168); sbArmSwing(S, D, G, !left, run ? 6 : 2); }
  } else if (act == "dance") {
    if (f4 == 0 || f4 == 2) { fx = f4 == 0 ? 4 : -4; sbSway(S, D, 140, fx); }
    else sbLift(S, D, G, f4 == 1, 10, 160);
  } else if (act == "sit") { // على كرسي: الفخذ ينشاف قصير من قدام، الساق من الركبة لتحت
    D.fill(0); var cut0 = 136, cut1 = 182; fy = cut1 - cut0;
    for (var y = 0; y < cut0; y++) for (var x = 0; x < 256; x++) sbCopyPx(S, (y * 256 + x) * 4, D, ((y + fy) * 256 + x) * 4);
    for (var y2 = cut1; y2 < 256; y2++) for (var x2 = 0; x2 < 256; x2++) { var si = (y2 * 256 + x2) * 4, di = (y2 * 256 + x2) * 4; if (D[di + 3] && Math.abs(x2 - 128) > 22) continue; if (S[si + 3]) sbCopyPx(S, si, D, di); }
    for (var x3 = 0; x3 < 256; x3++) { var di3 = (cut1 * 256 + x3) * 4; if (D[di3 + 3] && Math.abs(x3 - 128) < 22) { var dk = (cut1 - 1) * 256 * 4 + x3 * 4; D[dk] = D[di3] * 0.55; D[dk + 1] = D[di3 + 1] * 0.55; D[dk + 2] = D[di3 + 2] * 0.55; D[dk + 3] = 255; } }
  } else if (act == "sitf") { // متربع على الأرض
    D.fill(0); var hip = 128; fy = SB_FOOT - 21 - hip; if (fy % 2) fy++;
    for (var y4 = 0; y4 < hip + 6; y4++) for (var x4 = 0; x4 < 256; x4++) { var yy = y4 + fy; if (yy > 255) continue; sbCopyPx(S, (y4 * 256 + x4) * 4, D, (yy * 256 + x4) * 4); }
    extra = function (I) { sbCrossLegs(I, L, fy); };
  }
  if (extra) extra({ w: 256, h: 256, data: D });
  var t = document.createElement("canvas"); t.width = 256; t.height = 256; t.getContext("2d").putImageData(out, 0, 0);
  var s = sbDown2(t); if (d == "S") sbFace128(s.getContext("2d"), L, Math.round(fx / 2), Math.round(fy / 2));
  var c = document.createElement("canvas"); c.width = SBW.W; c.height = SBW.H; var g = c.getContext("2d");
  g.imageSmoothingEnabled = false; g.drawImage(s, SBW.AX - 64, SBW.AY - Math.round(SB_FOOT / 2));
  if (Object.keys(SBWC).length > 300) SBWC = {};
  return (SBWC[key] = c);
}
// رجلين متربعة (من قدام): ساقين بالعرض فوق بعض بلون البنطلون، بنفس الحدود والظلال
function sbCrossLegs(I, L, sh) {
  var K = sbWorldCloth(L), col = K.legs || null, R = col ? sbRamp(col) : [SB_SK.out, SB_SK.sh2, SB_SK.sh, SB_SK.b, SB_SK.hi], SK = [SB_SK.out, SB_SK.sh2, SB_SK.sh, SB_SK.b, SB_SK.hi], FR = K.feet ? sbRamp(K.feet) : SK;
  var W = 256, z = new Int16Array(W * W).fill(-1), m = [], tn = new Int8Array(W * W), CX = 128, fl = SB_FOOT, hipY = fl - 20;
  function cap(x1, y1, r1, x2, y2, r2, ramp, zz) {
    var dx = x2 - x1, dy = y2 - y1, L2 = dx * dx + dy * dy;
    for (var y = Math.floor(Math.min(y1 - r1, y2 - r2)) - 1; y <= Math.max(y1 + r1, y2 + r2) + 1; y++) for (var x = Math.floor(Math.min(x1 - r1, x2 - r2)) - 1; x <= Math.max(x1 + r1, x2 + r2) + 1; x++) {
      if (x < 0 || y < 0 || x >= W || y >= W) continue; var t = Math.max(0, Math.min(1, ((x + 0.5 - x1) * dx + (y + 0.5 - y1) * dy) / L2)), qx = x1 + dx * t, qy = y1 + dy * t, r = r1 + (r2 - r1) * t, ex = x + 0.5 - qx, ey = y + 0.5 - qy, dd = Math.sqrt(ex * ex + ey * ey);
      if (dd > r) continue; var i = y * W + x; if (zz < z[i]) continue; z[i] = zz; m[i] = ramp;
      var nv = (-ex * dy + ey * dx) / Math.sqrt(L2) / r; tn[i] = nv < -0.45 ? 4 : (nv > 0.55 ? 2 : 3); }
  }
  // الفخذين من الورك للركبة (برا)، والساقين متقاطعة قدام
  cap(CX - 9, hipY, 10, CX - 38, fl - 9, 8, R, 1); cap(CX + 9, hipY, 10, CX + 38, fl - 9, 8, R, 1);
  cap(CX + 38, fl - 9, 7.5, CX - 14, fl - 4, 5.5, col ? R : SK, 3); cap(CX - 38, fl - 10, 7.5, CX + 14, fl - 7, 5.5, col ? R : SK, 2);
  cap(CX - 16, fl - 4, 4.5, CX - 24, fl - 6, 4.5, FR, 4); cap(CX + 16, fl - 7, 4.5, CX + 24, fl - 9, 4.5, FR, 4);
  for (var i = 0; i < W * W; i++) { if (z[i] < 0) continue; var x = i % W, y = Math.floor(i / W), o = x == 0 || x == W - 1 || y == 0 || y == W - 1 || z[i - 1] < 0 || z[i + 1] < 0 || z[i - W] < 0 || z[i + W] < 0 || z[i - 1] < z[i] - 0 && z[i - 1] >= 0 && z[i - 1] != z[i] || z[i + W] >= 0 && z[i + W] < z[i];
    var c = o ? m[i][0] : m[i][tn[i]], p = i * 4; I.data[p] = c[0]; I.data[p + 1] = c[1]; I.data[p + 2] = c[2]; I.data[p + 3] = 255; }
}
// ---------- التوزيع: قدام/ورا من الـ128، الجنب بروفايل 128 ----------
var _sbWorldFrameCap = sbWorldFrame;
sbWorldFrame = function (L, dir, act, fr) {
  if (act == "lie" || act == "bed") return _sbWorldFrameCap(L, dir, act, fr);
  var d = dir == "W" ? "E" : dir;
  if (act == "dance") return sbHDFront(L, "S", act, fr);
  if (d == "S" || d == "N") return sbHDFront(L, d, act, fr);
  var key = ["pf", sbWorldKey(L), dir, act, fr, L.lip > 0.2 ? 1 : 0, Math.round((L.browR == null ? 1 : L.browR) * 4)].join("|"); if (SBWC[key]) return SBWC[key];
  var c = sbProfile(L, act, fr);
  if (dir == "W") { var c2 = document.createElement("canvas"); c2.width = c.width; c2.height = c.height; var g2 = c2.getContext("2d"); g2.translate(c.width, 0); g2.scale(-1, 1); g2.drawImage(c, 0, 0); c = c2; }
  return (SBWC[key] = c);
};
// ---------- تصغير ناعم لما الزوم بعيد (عشان البكسلات ما تتقطع) ----------
function sbMip(c, tgtH) {
  if (!(tgtH > 0) || tgtH >= c.height * 0.72) return c;
  var n = Math.max(12, Math.ceil(tgtH / 6) * 6); if (n >= c.height * 0.72) return c;
  c.__mip = c.__mip || {}; if (c.__mip[n]) return c.__mip[n];
  var src = c, h = c.height;
  while (h / 2 > n) { var t = document.createElement("canvas"); t.width = Math.round(src.width / 2); t.height = Math.round(src.height / 2); var tg = t.getContext("2d"); tg.imageSmoothingEnabled = true; tg.imageSmoothingQuality = "high"; tg.drawImage(src, 0, 0, t.width, t.height); src = t; h = t.height; }
  var m = document.createElement("canvas"); m.width = Math.max(1, Math.round(c.width * n / c.height)); m.height = n; var mg = m.getContext("2d"); mg.imageSmoothingEnabled = true; mg.imageSmoothingQuality = "high"; mg.drawImage(src, 0, 0, m.width, m.height);
  return (c.__mip[n] = m);
}
function sbScrPx(units) { try { return units * scale() * (typeof dpr == "number" ? dpr : 1); } catch (e) { return 0; } }
// زوم أكبر عشان تفاصيل الـ256 تبين على الجوال
Z_MAX = 48;
/* --- sb128 --- */
// ---------- معاينة 128×128: تصغير الـ256 لبكسل آرت + بروفايل جانبي مرسوم ----------
function sbLum(r, g, b) { return 0.3 * r + 0.59 * g + 0.11 * b; }
// تصغير 2× بأسلوب البكسل: لون الأغلبية بكل مربع 2×2 (الغامق يحسب مرتين عشان الخطوط والعيون تبقى)، وبعدين حدود جديدة
function sbDown2(c) {
  var W = c.width, H = c.height, S = c.getContext("2d").getImageData(0, 0, W, H).data, w = W >> 1, h = H >> 1;
  var o = new ImageData(w, h), D = o.data, sol = new Uint8Array(w * h);
  for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
    var cnt = {}, best = null, bn = 0, n = 0;
    for (var j = 0; j < 2; j++) for (var i = 0; i < 2; i++) { var p = ((y * 2 + j) * W + x * 2 + i) * 4; if (S[p + 3] < 128) continue; n++;
      var k = S[p] + "," + S[p + 1] + "," + S[p + 2], wgt = sbLum(S[p], S[p + 1], S[p + 2]) < 70 ? 2.2 : 1; cnt[k] = (cnt[k] || 0) + wgt; if (cnt[k] > bn || (cnt[k] == bn && best && sbLum.apply(null, k.split(",").map(Number)) < sbLum.apply(null, best.split(",").map(Number)))) { bn = cnt[k]; best = k; } }
    if (n < 2) continue; var q = (y * w + x) * 4, cc = best.split(",").map(Number); D[q] = cc[0]; D[q + 1] = cc[1]; D[q + 2] = cc[2]; D[q + 3] = 255; sol[y * w + x] = 1;
  }
  // حدود: أي بكسل على طرف الشكل يصير أغمق (نفس فكرة الحدود البنية الغامقة)
  var E = new Uint8ClampedArray(D);
  for (var y2 = 0; y2 < h; y2++) for (var x2 = 0; x2 < w; x2++) { var ii = y2 * w + x2; if (!sol[ii]) continue;
    var edge = x2 == 0 || y2 == 0 || x2 == w - 1 || y2 == h - 1 || !sol[ii - 1] || !sol[ii + 1] || !sol[ii - w] || !sol[ii + w];
    if (!edge) continue; var q2 = ii * 4, L = sbLum(D[q2], D[q2 + 1], D[q2 + 2]); if (L < 60) continue;
    E[q2] = D[q2] * 0.55; E[q2 + 1] = D[q2 + 1] * 0.45; E[q2 + 2] = D[q2 + 2] * 0.42; }
  var out = document.createElement("canvas"); out.width = w; out.height = h; out.getContext("2d").putImageData(new ImageData(E, w, h), 0, 0); return out;
}
// ---------- البروفايل الجانبي (يطالع يمين) ----------
//   هيكل بنفس المقاس (0.675 بكسل لكل سنتي) + راس مرسوم بكسل بكسل: ورا الراس مدور، جبهة، أنف بارز، شفايف، ذقن، فك، أذن بالنص
function sbProfile(L, act, fr) {
  SB_NOHEAD = 1; var src; try { src = _sbWorldFrameCap(L, "E", act || "idle", fr || 0); } finally { SB_NOHEAD = 0; }
  var c = document.createElement("canvas"); c.width = src.width; c.height = src.height; var g = c.getContext("2d"); g.drawImage(src, 0, 0);
  var P = sbPose("E", act || "idle", fr || 0), hx = SBW.AX + ((P.lean || 0) * 1.05) * SBW.S, hy = SBW.AY - (P.headY - 5) * SBW.S;
  sbProfileHead(g, Math.round(hx), Math.round(hy), L);
  return c;
}
// الراس من الجنب: قالب مرسوم بكسل بكسل (17×20)، يطالع يمين. O/H/M/I شعر، o/s/h/d جلد، e/i/w عين، b حاجب، l/L شفايف، E أذن، n ظل
var SB_PROF = ["....OOOOOO.......", "..OOIHIHIHOO.....", ".OHIHHHHHHIHO....", "OHHHHHMHHHHHHO...", "OHMHHHHHHHHHHO...", "OHHHHHHHHHHHso...", "OMHHHHHHHhhbbbo..", "OHHHHHsHHssssso..", "OHHHHHossssseeo..", "OHHHHoEssshhiwso.", "OHHHsoEssshhhssso", ".OHHssosssssssno.", "..OOsssssssssdo..", "....ossssssssnlo.", ".....oddddsssLo..", ".....oddddsssso..", ".....odddsssoo...", "......oddsso.....", "......oddsso.....", "......oddsso....."];
function sbProfileHead(g, cx, cy, L) {
  var K = { o: [132, 92, 66], d: [198, 158, 120], s: [219, 182, 144], h: [234, 204, 170], O: [10, 8, 12], H: [26, 22, 30], M: [44, 40, 52], I: [86, 88, 110], w: [242, 236, 228], e: [36, 22, 16], i: [150, 100, 46], b: [36, 26, 24], l: [170, 100, 92], L: [200, 134, 122], E: [176, 134, 100], n: [176, 120, 96] };
  if ((L.wet || 0) > 0.3) { K.H = [16, 15, 22]; K.M = [30, 29, 40]; K.I = [130, 150, 180]; }
  var lip = L.lip || 0; if (lip > 0) { K.l = sbMix(K.l, [190, 96, 110], 0.3 * lip); K.L = sbMix(K.L, [236, 160, 170], 0.4 * lip); }
  var br = L.browR == null ? 1 : L.browR, mk = L.mask && (L.mask.cov == null || L.mask.cov > 0.35) ? sbHex(L.mask.col) : null;
  var x0 = cx - 8, y0 = cy - 11;
  SB_PROF.forEach(function (row, y) { for (var x = 0; x < row.length; x++) { var ch = row.charAt(x); if (ch == ".") continue;
    if (ch == "b" && ((x == 11 && br < 0.6) || (x == 12 && br < 0.25) || br < 0.05)) ch = "s";
    var col = K[ch]; if (mk && (ch == "s" || ch == "h" || ch == "d") && x >= 9 && y >= 5 && y <= 15 && !(y >= 13 && x >= 12)) col = mk;
    g.fillStyle = "rgb(" + col.map(Math.round).join(",") + ")"; g.fillRect(x0 + x, y0 + y, 1, 1); } });
}
// ---------- قدام بمقاس 128: الجسد مصغّر، والوجه مرسوم من جديد بكسل بكسل على 128 ----------
function sbFront128(L, noCache) { // صورة قدام 128
  var c = sbDown2(sbBase256(L, "S", noCache)); sbFace128(c.getContext("2d"), L, 0, 0); return c;
}
// للمراية: الـ128 مكبّرة ×2 على لوحة 256 (نفس الإحداثيات القديمة للنقر)
function sbFrontPx(L, noCache) {
  var key = "fpx|" + sbFrontKey(L); if (!noCache && SBWC[key]) return SBWC[key];
  var s = sbFront128(L, noCache), c = document.createElement("canvas"); c.width = 256; c.height = 256; var g = c.getContext("2d"); g.imageSmoothingEnabled = false; g.drawImage(s, 0, 0, 256, 256);
  if (!noCache) SBWC[key] = c; return c;
}
function sbFace128(g, L, ox, oy) {
  var E = SB_EYE;
  function P(x, y, col) { g.fillStyle = "rgb(" + col.map(Math.round).join(",") + ")"; g.fillRect(x + ox, y + oy, 1, 1); }
  function both(x, y, col) { P(x, y, col); P(127 - x, y, col); }
  // الحواجب حسب الكثافة
  [[L.browR == null ? 1 : L.browR, false], [L.browL == null ? 1 : L.browL, true]].forEach(function (b) {
    var t = b[0], X = function (x) { return b[1] ? 127 - x : x; };
    if (t >= 0.86) { [57, 58, 59, 60, 61].forEach(function (x) { P(X(x), 12, SB_BROW); }); P(X(58), 11, SB_BROWL); P(X(59), 11, SB_BROW); P(X(60), 13, SB_BROWL); }
    else if (t >= 0.5) { [58, 59, 60, 61].forEach(function (x) { P(X(x), 12, SB_BROW); }); }
    else if (t >= 0.2) { [59, 60, 61].forEach(function (x) { P(X(x), 12, SB_BROWL); }); }
    else if (t > 0.04) { P(X(60), 12, SB_BROWL); }
  });
  // الرموش والعيون (لون العسلي من اللوربوك)
  [58, 59, 60, 61].forEach(function (x) { both(x, 14, SB_LASH); }); both(57, 14, SB_LASH);
  both(58, 15, E.w); both(59, 15, E.i); both(60, 15, E.p); both(61, 15, E.w);

  // الشفايف (المرطب: وردي ولمعة)
  var lip = L.lip || 0, LB = SB_LIP.b, LD = SB_LIP.d, LH = SB_LIP.hi;
  if (lip > 0) { LB = sbMix(LB, [214, 120, 130], 0.22 * lip); LD = sbMix(LD, [176, 92, 100], 0.2 * lip); LH = sbMix(LH, [236, 170, 176], 0.3 * lip); }
  P(62, 20, LD); P(63, 20, LB); P(64, 20, LB); P(65, 20, LD); P(63, 21, LH); P(64, 21, LB);
  if (lip > 0.15) P(63, 21, [250, 230, 230]);
}
/* --- sb_game --- */
// ======================================================================
// ---------- جسد ستيفن داخل اللعبة: الحالة، الوقت، المراية، الأدوات ----------
// ======================================================================
FUS.sbHairL = 5; FUS.sbStyle = 0; FUS.sbMessy = 0; FUS.sbWet = 0; FUS.sbBrR = 1; FUS.sbBrL = 1; FUS.sbBrTidy = 0; FUS.sbTidyT = 0;
FUS.sbKg = 53; FUS.sbT = -1e9; FUS.sbMon = -1; FUS.sbHMin = 100; FUS.sbSer = 0; FUS.sbSerT = 0; FUS.sbGlowT = -99999; FUS.sbLip = 0; FUS.sbLipT = 0;
FUS.sbMaskK = -1; FUS.sbMaskT = 0; FUS.sbMaskV = 0; FUS.sbMaskOK = 0; FUS.sbMaskC = 0;
var SB_MASKS = [["sk_m_cucum", "#8ac06a", "#d8f0b0"], ["sk_m_apri", "#f0a860", "#ffd8a0"], ["sk_m_peach", "#f09a90", "#ffd0c0"], ["sk_m_aloe", "#9ad89a", "#e0f8e0"]];
var SB_MASK = null; // Float32Array(65536): سماكة الماسك على كل بكسل بالوجه
HM_AMT.sk_niac = [30, 22, "مل"]; HM_AMT.sk_snail = [50, 34, "غ"]; HM_AMT.sk_coco = [100, 62, "غ"];
SB_MASKS.forEach(function (m) { HM_AMT[m[0]] = [75, 52, "غ"]; });
function sbMin() { return absMin(); }
function sbSerAmt() { var dt = sbMin() - FUS.sbSerT; return FUS.sbSer > 0 && dt < 45 ? FUS.sbSer * (1 - dt / 45) : 0; }
function sbGlowAmt() { var dt = sbMin() - FUS.sbGlowT; return dt >= 0 && dt < 480 ? 1 - dt / 480 : 0; }
function sbLipAmt() { var dt = sbMin() - FUS.sbLipT; return FUS.sbLip > 0 && dt < 180 ? FUS.sbLip * (1 - dt / 180) : 0; }
function sbLook() {
  var m = null; if (FUS.sbMaskK >= 0 && SB_MASK) { var it = SB_MASKS[FUS.sbMaskK]; m = { col: it[1], c2: it[2], map: SB_MASK, v: FUS.sbMaskV, cov: FUS.sbMaskC }; }
  return { kg: Math.round(FUS.sbKg * 2) / 2, hairL: Math.round(FUS.sbHairL * 2) / 2, style: FUS.sbStyle, messy: Math.round(FUS.sbMessy * 4) / 4, wet: Math.round(FUS.sbWet * 3) / 3,
    browR: Math.round(FUS.sbBrR * 20) / 20, browL: Math.round(FUS.sbBrL * 20) / 20, browTidy: FUS.sbBrTidy, lip: Math.round(sbLipAmt() * 4) / 4, serum: Math.round(sbSerAmt() * 4) / 4, glow: Math.round(sbGlowAmt() * 3) / 3,
    mask: m, eq: PS.eq, seed: 7, shut: player && player.asleep };
}
// ---------- ستيفن بالعالم بدل الشخص البسيط ----------
var _fuEqPalSB = fuEqPal;
fuEqPal = function () { var p = _fuEqPalSB(); p.sb = 1; return p; };
var _chFrameSB = chFrame;
chFrame = function (pal, dir, act, fr) { if (pal && pal.sb) return sbMip(sbWorldFrame(sbLook(), dir, act, fr), sbScrPx(CHH * PPX)); return _chFrameSB(pal, dir, act, fr); };
var _fuSleeperSB = fuSleeper;
// النوم بالسرير: نفس مقاس الوقوف تقريبًا (الجسم يعبي فرشة السرير من المخدة لآخرها)
//   اللوحة تنرسم بحجم uW×uH وحدة بدل 13×7 الثابتة (fuDrawRaw0 يقرا uW/uH/uX/uY)
var SB_SLP_UNITS = 14; // طول ستيفن متمدد بالوحدات (السرير 17 وحدة)
function sbUnits(c, w, h, x, y) { c.uW = w; c.uH = h; c.uX = x; c.uY = y; return c; }
fuSleeper = function (pal, how, shut, flip) {
  if (!(pal && pal.sb)) { var o = _fuSleeperSB(pal, how, shut, flip); return sbUnits(o, 13 * 1.15, 7 * 1.15, flip ? -13 * 0.15 : -0.3, -7 * 0.075); }
  var L = sbLook(); L.shut = shut; var key = "slp2|" + sbWorldKey(L) + "|" + how + "|" + (shut ? 1 : 0) + "|" + (flip ? 1 : 0), c = SBWC[key];
  var bodyPx = Math.round(SBW.S * 177 * 0.985), Wc = bodyPx + 6, Hc = 60, ppu = bodyPx / SB_SLP_UNITS;
  if (!c) {
    var src = sbWorldFrame(L, how == "back" ? "S" : (how == "belly" || how == "front" ? "N" : "E"), "idle", 0); c = document.createElement("canvas"); c.width = Wc; c.height = Hc; var g = c.getContext("2d");
    g.imageSmoothingEnabled = false; g.save(); g.translate(Wc - 3, Hc / 2); g.rotate(-Math.PI / 2); if (how == "sideN") g.scale(-1, 1); g.drawImage(src, -SBW.AX, -SBW.AY); g.restore();
    if (flip) { var c2 = document.createElement("canvas"); c2.width = c.width; c2.height = c.height; var g2 = c2.getContext("2d"); g2.translate(c.width, 0); g2.scale(-1, 1); g2.drawImage(c, 0, 0); c = c2; }
    SBWC[key] = c;
  }
  var uw = Wc / ppu, uh = Hc / ppu, m = sbMip(c, sbScrPx(uh));
  return sbUnits(m, uw, uh, flip ? -(uw - 13) - 0.4 : 0.4, -(uh - 7) / 2);
};
// الوزن باللوحة
Object.defineProperty(PL_BODY, "kg", { get: function () { return Math.round(FUS.sbKg * 10) / 10; }, set: function () {}, configurable: true });

// ---------- الوقت: الشعر يطول، الحواجب تنمو، الشعر ينشف، المطر يبلل، الوزن ----------
var SB_LASTPOSE = null;
var _fuTickSB = fuTick;
fuTick = function (dt) {
  _fuTickSB(dt); if (fuTickT != 0.5) return;
  var now = sbMin(); if (FUS.sbT < -1e8 || now < FUS.sbT) FUS.sbT = now; var m = Math.min(60 * 24 * 3, now - FUS.sbT); FUS.sbT = now; if (m <= 0) return;
  var oldKey = sbWorldKey(sbLook());
  FUS.sbHairL = Math.min(60, FUS.sbHairL + m * 1.25 / (30 * 1440)); // تقريبًا 1.25 سم بالشهر
  if (FUS.sbBrR < 1) FUS.sbBrR = Math.min(1, FUS.sbBrR + m / (7 * 1440)); if (FUS.sbBrL < 1) FUS.sbBrL = Math.min(1, FUS.sbBrL + m / (7 * 1440));
  if (FUS.sbBrTidy && now - FUS.sbTidyT > 3 * 1440) FUS.sbBrTidy = 0;
  var out = !bAt(player.x, player.y), rain = out ? Math.max(wxIs("drizzle") * 0.6, wxIs("thunder"), wxIs("hail") * 0.5) : 0;
  if (rain > 0.05 && !PS.eq.hat) FUS.sbWet = Math.min(1, FUS.sbWet + m * rain / 6);
  else if (player.pose == "shower" && FUS.shw) FUS.sbWet = 1;
  else if (FUS.sbWet > 0) FUS.sbWet = Math.max(0, FUS.sbWet - m / (out && !rain ? 30 : 50));
  if (out && !PS.eq.hat && (wxIs("gale") > 0.3 || wxIs("dust") > 0.3 || wxIs("blizzard") > 0.3)) FUS.sbMessy = Math.min(1, FUS.sbMessy + m / 40);
  if (FUS.sbMaskK >= 0 && FUS.face > FUS.sbMaskT) { if (FUS.face - FUS.sbMaskT >= 15) FUS.sbGlowT = FUS.face; FUS.sbMaskK = -1; SB_MASK = null; log("الماسك انشال مع غسيل الوجه." + (FUS.face - FUS.sbMaskT >= 15 ? " بشرة ستيفن صارت ناعمة ومنورة." : " (ما خلّاه ربع ساعة)")); }
  if (FUS.sbMaskK >= 0 && now - FUS.sbMaskT > 90 && !FUS.sbMaskOK) { FUS.sbMaskOK = 1; log("الماسك نشف على وجه ستيفن وصار يشد… لازم يغسل وجهه."); }
  // الوزن: كل شهر (30 يوم) لو الجوع ما نزل أبدًا يزيد كيلو لكيلو ونص
  var mon = Math.floor(dayN / 30); if (FUS.sbMon < 0) FUS.sbMon = mon;
  FUS.sbHMin = Math.min(FUS.sbHMin, PS.hunger);
  if (mon > FUS.sbMon) { if (FUS.sbHMin >= 45) { var g = 1 + Math.random() * 0.5; FUS.sbKg = Math.round((FUS.sbKg + g) * 10) / 10; log("مرّ شهر وستيفن ياكل كثير وما جاع أبدًا… زاد " + g.toFixed(1) + " كغ (صار " + FUS.sbKg + " كغ)."); } FUS.sbMon = mon; FUS.sbHMin = PS.hunger; }
  var pz = player.pose || ""; if (SB_LASTPOSE == "bed" && pz != "bed") FUS.sbMessy = Math.max(FUS.sbMessy, 0.6); SB_LASTPOSE = pz;
  if (sbWorldKey(sbLook()) != oldKey) plHudT = 0;
};

// ---------- وين فيه مراية؟ ----------
function sbMirror() {
  if (hmInBath()) return "bath"; if (hmNear("prVan", 9) && player.floor == 1) return "van"; if (hmNear("ward", 9) && player.floor == 1) return "ward"; return null;
}
// ---------- مصدر ماء قريب (لبلّ الشعر) ----------
function sbWaterSrc() {
  if (hmNear("ktSinkC", 8)) return "ksink"; if (hmNear("gbSink", 8)) return "bsink"; if (player.pose == "shower") return "shower";
  if (!bAt(player.x, player.y)) {
    if (typeof RIVER_S != "undefined" && player.y > RIVER_S - 30) return "river";
    if (typeof wxPuddleAt == "function" && wxPuddleAt(player.x, player.y)) return "puddle";
    if (wxIs("drizzle") > 0.05 || wxIs("thunder") > 0.05) return "rain";
  }
  return null;
}
var SB_TOOLS = { comb: ["مشّط شعرك", "comb"], tweezers: ["استعمل ملقط الحواجب", "tweez"], bscis: ["استعمل مقص الحواجب", "bscis"], scissors: ["قص شعرك بالمقص", "sciss"], lipbalm: ["رطّب شفايفك", "balm"] };
var _plActionsSB = plActions;
plActions = function () {
  var a = _plActionsSB(); if (player.pose == "toilet") return a;
  function A(l, f, d, ic) { a.unshift([l, f, !!d, ic || "wash"]); }
  // شيل زر الملقط/المقص القديم (صار نافذة المراية)
  a = a.filter(function (x) { return x[0] != "نتّف شعرات الحواجب الزايدة" && x[0] != "قص أطراف الحواجب" && x[0] != "رطّب شفايفك"; });
  var mir = sbMirror();
  Object.keys(SB_TOOLS).forEach(function (k) { var h = ktHandK(k); if (!h) return; var T = SB_TOOLS[k];
    A(T[0] + (mir ? " قدام المراية" : ""), function () { if (!mir && k != "lipbalm") { log("يبيله مراية: مراية الحمام، أو تسريحة أمه، أو مراية الخزانة."); return; } sbOpenMirror(T[1], h.id); }); });
  var fh = ktHand(function (id, kk) { return kk == "dropper" || (kk == "jar" && /sk_snail|sk_coco/.test(id)); });
  if (fh) A((fuIK(fh.id) == "dropper" ? "حط سيروم" : "حط كريم") + (mir ? " قدام المراية" : ""), function () { if (!mir) { log("يبيله مراية عشان يشوف وجهه."); return; } sbOpenMirror("serum", fh.id); });
  var mk = ktHandK("mask"); if (mk) A(FUS.sbMaskK >= 0 ? "الماسك على وجهك (اغسل وجهك تشيله)" : "حط الماسك" + (mir ? " قدام المراية" : ""), function () { if (FUS.sbMaskK >= 0) { log("فيه ماسك على وجهه أصلًا. يغسل وجهه بالمغسلة يشيله."); return; } if (!mir) { log("يبيله مراية."); return; } sbOpenMirror("mask", mk.id); }, FUS.sbMaskK >= 0);
  if (mir && !a.some(function (x) { return x[0].indexOf("قدام المراية") > 0; })) A("طالع بالمراية", function () { sbOpenMirror("look", null); }, false, "body");
  var ws = sbWaterSrc();
  if (ws && ws != "shower") A("بلّل شعر رأسك", function () { sbWetHair(ws); }, FUS.sbWet > 0.9, "drop");
  return a;
};
function sbWetHair(src) {
  FUS.sbWet = 1; plAdvance(1); fuSnd("tap"); plHudT = 0;
  log({ ksink: "ستيفن فتح حنفية المطبخ وبلّل شعره بكفّه.", bsink: "ستيفن نزّل راسه تحت حنفية المغسلة وبلّل شعره.", river: "ستيفن غرف من نهر الطين وبلّل شعره… الماء عكر شوي.", puddle: "ستيفن بلّل شعره من بقعة المطر… مو أنظف شي.", rain: "ستيفن رفع راسه للمطر وخلّى شعره يتبلل." }[src] + " الحين يقدر يمشّطه ويغيّر التسريحة.");
  if (src == "river" || src == "puddle") FUS.bDirt = Math.min(1, (FUS.bDirt || 0) + 0.05);
}

// ======================================================================
// ---------- نافذة المراية (UI PIC): شكل ستيفن منسوخ، والأداة بيده ----------
// ======================================================================
var SB_MIR = null;
function sbOpenMirror(tool, id) {
  var face = tool != "look" && tool != "sciss" && tool != "comb", wardM = sbMirror() == "ward";
  SB_MIR = { tool: tool, id: id, where: sbMirror(), A: null, sel: 1, used: 0, last: null, taps: 0, crop: tool == "look" ? (wardM ? [0, 0, 256, 256] : [80, 0, 96, 96]) : (face ? [100, 12, 56, 40] : [92, 0, 72, 60]) };
  if (tool == "serum" || tool == "mask") { SB_MIR.A = new Float32Array(65536); if (tool == "mask" && SB_MASK) SB_MIR.A.set(SB_MASK); }
  paused = true; buildMenu("sbmir"); ov.className = "show"; fuSnd("click");
}
function sbMirLook() {
  var L = sbLook(), M = SB_MIR; L.seed = 7;
  if (M && M.tool == "serum" && M.A) L.serum = 0; // نرسم السيروم الحي فوق
  if (M && M.tool == "mask") { var it = SB_MASKS[sbMaskIdx(M.id)]; L.mask = { col: it[1], c2: it[2], map: M.A, v: M.used + ":" + M.taps }; }
  return L;
}
function sbMaskIdx(id) { var k = PKDEF[id] ? PKDEF[id].item : ""; for (var i = 0; i < SB_MASKS.length; i++) if (SB_MASKS[i][0] == k) return i; return 0; }
function sbMirPaint(cv) {
  var M = SB_MIR, g = cv.getContext("2d"), cr = M.crop, sc = cr[2] >= 256 ? 1 : (cr[2] >= 90 ? 3 : 5), fw = 6, W = cr[2] * sc + fw * 2, H = cr[3] * sc + fw * 2;
  if (cv.width != W || cv.height != H) { cv.width = W; cv.height = H; }
  g.imageSmoothingEnabled = false;
  var wood = M.where == "van" ? ["#6a4426", "#a8784a", "#c89a64"] : (M.where == "ward" ? ["#6a5440", "#c8b49a", "#e8dcc8"] : ["#a8b0b8", "#e8eef2", "#ffffff"]);
  g.fillStyle = wood[0]; g.fillRect(0, 0, W, H); g.fillStyle = wood[1]; g.fillRect(2, 2, W - 4, H - 4); g.fillStyle = wood[2]; g.fillRect(2, 2, W - 4, 2); g.fillRect(2, 2, 2, H - 4);
  g.fillStyle = "#b8d0de"; g.fillRect(fw, fw, W - fw * 2, H - fw * 2);
  var L = sbMirLook(), c = sbFrontPx(L, true), cx = document.createElement("canvas"); cx.width = cr[2]; cx.height = cr[3]; var gx = cx.getContext("2d");
  // المراية تعكس: يمين ستيفن يصير يمين الشاشة
  gx.translate(cr[2], 0); gx.scale(-1, 1); gx.drawImage(c, cr[0], cr[1], cr[2], cr[3], 0, 0, cr[2], cr[3]);
  g.drawImage(cx, fw, fw, cr[2] * sc, cr[3] * sc);
  // السيروم/الكريم الحي: لمعة شفافة
  if (M.tool == "serum" && M.A) { for (var y = cr[1]; y < cr[1] + cr[3]; y++) for (var x = cr[0]; x < cr[0] + cr[2]; x++) { var v = M.A[y * 256 + x]; if (v <= 0.002) continue; var mx = cr[2] - 1 - (x - cr[0]); g.fillStyle = "rgba(255,250,244," + Math.min(0.8, 0.15 + v * 1.4) + ")"; g.fillRect(fw + mx * sc, fw + (y - cr[1]) * sc, sc, sc); if (v > 0.25) { g.fillStyle = "rgba(255,255,255,0.9)"; g.fillRect(fw + mx * sc + 1, fw + (y - cr[1]) * sc, Math.max(1, sc - 3), 1); } } }
  // انعكاس زجاج
  g.fillStyle = "rgba(255,255,255,0.18)"; for (var q = 0; q < 3; q++) g.fillRect(fw + 6 + q * 4, fw + 4, 2, Math.round((H - fw * 2) * 0.3));
  M.sc = sc; M.fw = fw;
}
// من نقطة على الصورة ← بكسل الرسم الأصلي (مع عكس المراية)
function sbMirPt(ev, cv) { var M = SB_MIR, rc = cv.getBoundingClientRect(), X = (ev.clientX - rc.left) / rc.width * cv.width, Y = (ev.clientY - rc.top) / rc.height * cv.height; var mx = (X - M.fw) / M.sc, my = (Y - M.fw) / M.sc; return [M.crop[0] + (M.crop[2] - 1 - mx), M.crop[1] + my]; }
function sbHairAt(x, y) { return y < 30 && !sbFaceZone(Math.round(x), Math.round(y)) || (y < 46 && (x < 115 || x > 140) && !sbFaceZone(Math.round(x), Math.round(y))); }
function sbMirTap(p) {
  var M = SB_MIR, z = sbFaceZone(Math.round(p[0]), Math.round(p[1])), x = p[0], y = p[1];
  // البرو حاجب يمين ستيفن = يسار الرسم الأصلي (brR)
  if (M.tool == "tweez" || M.tool == "bscis") {
    var near = z == "brR" || z == "brL" ? z : (y > 21 && y < 31 && x > 112 && x < 144 ? (x < 128 ? "brR" : "brL") : null);
    if (!near) { log(M.tool == "tweez" ? "انقر على الحاجب نفسه تنتف منه." : "انقر على الحاجب تقص أطرافه."); return; }
    var k = near == "brR" ? "sbBrR" : "sbBrL", side = near == "brR" ? "اليمين" : "اليسار";
    if (FUS[k] <= 0.01) { log("ما بقى شعر بالحاجب " + side + "… بينمو خلال أسبوع."); return; }
    if (M.tool == "tweez") { FUS[k] = Math.max(0, FUS[k] - 0.16); M.taps++; fuSnd("click"); if (M.taps % 3 == 1) log("ستيفن نتف شعرات من حاجبه " + side + "… آي!" + (FUS[k] <= 0.01 ? " راح الحاجب كله! (ينمو خلال أسبوع)" : (FUS[k] < 0.3 ? " صار رفيع مرة." : ""))); if (M.taps % 4 == 0) plAdvance(1); }
    else { FUS.sbBrTidy = 1; FUS.sbTidyT = sbMin(); FUS[k] = Math.max(0, FUS[k] - 0.04); fuSnd("click"); log("ستيفن قص الشعرات الطويلة بالحاجب " + side + ". صار مرتب."); }
    return;
  }
  if (M.tool == "comb") {
    if (!sbHairAt(x, y)) { log("مشّط على الشعر نفسه."); return; }
    fuSnd("cloth"); M.taps++;
    if (FUS.sbWet > 0.3) { FUS.sbStyle = (FUS.sbStyle + 1) % SB_STYLES.length; FUS.sbMessy = 0; log("ستيفن مشّط شعره المبلول: " + SB_STYLES[FUS.sbStyle] + "."); }
    else { FUS.sbMessy = Math.min(1, FUS.sbMessy + 0.3); log(FUS.sbMessy >= 1 ? "الشعر ناشف وصار منكوش ومتناثر… صعب يتمشط. بلّله أول." : "الشعر ناشف… المشط يعلق ويتناثر الشعر. بلّله بالماء أول."); }
    if (M.taps % 3 == 0) plAdvance(1); return;
  }
  if (M.tool == "sciss") {
    if (!sbHairAt(x, y)) { log("انقر على الشعر تقص منه."); return; }
    if (FUS.sbHairL <= 1.05) { log("الشعر قصير مرة… ما يقدر يقص أكثر بالمقص."); return; }
    FUS.sbHairL = Math.max(1, Math.round((FUS.sbHairL - 0.5) * 10) / 10); fuSnd("click"); M.taps++; if (M.taps % 2 == 0) plAdvance(1);
    log("ستيفن قص من شعره. الطول الحين " + FUS.sbHairL.toFixed(1) + " سم." + (FUS.sbHairL < 2 ? " قصير مرة!" : "")); return;
  }
  if (M.tool == "balm") {
    if (z != "lip") { log("انقر على الشفايف."); return; }
    if (!hmUse(M.id, 1)) { log("المرطب خلص."); return; }
    FUS.sbLip = Math.min(1, sbLipAmt() + 0.5); FUS.sbLipT = sbMin(); fuSnd("cloth"); log("ستيفن مرر المرطب على شفايفه. صارت لامعة وناعمة ولونها وردي خفيف."); return;
  }
}
// السيروم والماسك: قطرة/كمية بنص الجبهة والخدود، وتفركها بإصبعك
function sbFaceDab() {
  var M = SB_MIR, k = fuIK(M.id), q = M.tool == "mask" ? 3 : (k == "dropper" ? 0.15 : 0.5); if (!hmUse(M.id, q)) { log("خلص."); return; }
  M.used += q; fuSnd(k == "dropper" ? "pour" : "cloth");
  var spots = M.tool == "mask" ? [[128, 22], [119, 37], [137, 37], [128, 46 - 3]] : [[128, 21], [120, 36], [136, 36]];
  var mass = (M.tool == "mask" ? 0.9 : (k == "dropper" ? 0.5 : 0.7)) * (M.sel || 1);
  spots.forEach(function (s, i) { if (M.tool != "mask" && i > 0 && k == "dropper") return; var R = M.tool == "mask" ? 3 : 2;
    for (var y = s[1] - R; y <= s[1] + R; y++) for (var x = s[0] - R; x <= s[0] + R; x++) if ((x - s[0]) * (x - s[0]) + (y - s[1]) * (y - s[1]) <= R * R && sbFaceZone(x, y) == "face") M.A[y * 256 + x] += mass / (R * R * 3); });
}
function sbFaceRub(p0, p1) {
  var M = SB_MIR, A = M.A, n = Math.max(1, Math.ceil(Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) * 2)), rf = 3; M.load = M.load || 0;
  for (var s = 0; s <= n; s++) { var x = p0[0] + (p1[0] - p0[0]) * s / n, y = p0[1] + (p1[1] - p0[1]) * s / n, list = [];
    for (var yy = Math.floor(y - rf); yy <= y + rf; yy++) for (var xx = Math.floor(x - rf); xx <= x + rf; xx++) { if ((xx - x) * (xx - x) + (yy - y) * (yy - y) > rf * rf) continue; if (sbFaceZone(xx, yy) != "face") continue; list.push(yy * 256 + xx); }
    if (!list.length) continue; list.forEach(function (i) { var t = A[i] * 0.35; A[i] -= t; M.load += t; }); var dep = M.load * 0.3; M.load -= dep; list.forEach(function (i) { A[i] += dep / list.length; }); }
}
function sbFaceCov() { var M = SB_MIR, n = 0, c = 0; for (var y = 14; y < 48; y++) for (var x = 100; x < 156; x++) { if (sbFaceZone(x, y) != "face") continue; n++; if (M.A[y * 256 + x] > (M.tool == "mask" ? 0.04 : 0.006)) c++; } return n ? c / n : 0; }
function sbMirDone() {
  var M = SB_MIR; if (!M) return;
  if (M.tool == "serum" && M.used > 0) { var cv2 = sbFaceCov(); FUS.sbSer = Math.min(1, 0.3 + cv2); FUS.sbSerT = sbMin(); FUS.sbGlowT = sbMin(); plAdvance(Math.max(1, Math.round(cv2 * 2)));
    log(cv2 < 0.3 ? "ستيفن حط " + (fuIK(M.id) == "dropper" ? "سيروم" : "كريم") + " بس ما فركه زين… بقع بس." : "ستيفن فرك " + fuItName(M.id).split(" · ")[0] + " على وجهه (" + Math.round(cv2 * 100) + "%). بشرته صارت لامعة ومنتعشة."); }
  if (M.tool == "mask" && M.used > 0) { var cv3 = sbFaceCov(); SB_MASK = M.A; FUS.sbMaskK = sbMaskIdx(M.id); FUS.sbMaskT = sbMin(); FUS.sbMaskV++; FUS.sbMaskOK = 0; FUS.sbMaskC = cv3; plAdvance(3);
    log("ستيفن فرد " + fuItName(M.id).split(" · ")[0] + " على وجهه (" + Math.round(cv3 * 100) + "%). يخليه ربع ساعة، وبعدين يغسل وجهه بالمغسلة."); }
  SB_MIR = null; FSPR = {}; plHudT = 0; closeMenu();
}
function sbMirUI() {
  var M = SB_MIR; if (!M) { closeMenu(); return; }
  fuWideCard(true); items.innerHTML = "";
  var TT = { comb: "المشط", tweez: "ملقط الحواجب", bscis: "مقص الحواجب", sciss: "المقص", serum: "العناية بالوجه", mask: "الماسك", balm: "مرطب الشفاه", look: "المراية" };
  setTitle(TT[M.tool] + " · " + ({ bath: "مراية الحمام", van: "مراية تسريحة ليلى", ward: "مراية الخزانة" }[M.where] || "مراية"));
  var wrap = document.createElement("div"); wrap.className = "fuw2"; var left = document.createElement("div"); left.className = "fucvw";
  var cv = document.createElement("canvas"); cv.className = "fucv"; cv.style.touchAction = "none"; cv.style.imageRendering = "pixelated"; cv.style.setProperty("width", "100%", "important"); cv.style.setProperty("max-width", M.crop[2] >= 256 ? "300px" : "440px", "important"); left.appendChild(cv);
  var side = document.createElement("div"); side.className = "fuside"; wrap.appendChild(left); wrap.appendChild(side); items.appendChild(wrap);
  var info = document.createElement("div"); info.className = "funote"; side.appendChild(info);
  function upd() {
    var t = "";
    if (M.tool == "tweez") t = "انقر على الحاجب تنتف منه (كل نقرة يصير أرفع). لو كثّرت يروح، وينمو خلال أسبوع. يمين: " + Math.round(FUS.sbBrR * 100) + "% · يسار: " + Math.round(FUS.sbBrL * 100) + "%";
    if (M.tool == "bscis") t = "انقر على الحاجب تقص الشعرات الطويلة وترتبه.";
    if (M.tool == "comb") t = (FUS.sbWet > 0.3 ? "الشعر مبلول: كل ما تمشّطه تتغير التسريحة. الحين: " + SB_STYLES[FUS.sbStyle] + "." : "الشعر ناشف: المشط يتعب الشعر ويتناثر. بلّله أول من حنفية أو الدش.") + " النوع: ناعم مستقيم (ما يتغير).";
    if (M.tool == "sciss") t = "انقر على الشعر تقص نص سنتي. الطول: " + FUS.sbHairL.toFixed(1) + " سم.";
    if (M.tool == "balm") t = "انقر على الشفايف تحط المرطب.";
    if (M.tool == "serum") t = "خذ " + (fuIK(M.id) == "dropper" ? "قطرة" : "شوي") + " وبعدين افرك بإصبعك على الوجه. المغطى: " + Math.round(sbFaceCov() * 100) + "% · باقي: " + hmAmtTxt(M.id);
    if (M.tool == "mask") t = "خذ من الماسك وافرده بإصبعك على الوجه (بعيد عن العيون والشفايف). المغطى: " + Math.round(sbFaceCov() * 100) + "% · باقي: " + hmAmtTxt(M.id);
    if (M.tool == "look") t = "الشعر: " + SB_STYLES[FUS.sbStyle] + "، " + FUS.sbHairL.toFixed(1) + " سم" + (FUS.sbWet > 0.3 ? "، مبلول" : "") + (FUS.sbMessy > 0.4 ? "، منكوش" : "") + ". الوزن " + FUS.sbKg + " كغ.";
    info.textContent = t;
  }
  if (M.tool == "serum" || M.tool == "mask") fuMkBtn(side, M.tool == "mask" ? "خذ من الماسك وحطه على الوجه" : (fuIK(M.id) == "dropper" ? "حط قطرة على الجبهة" : "خذ شوي وحطه على الوجه"), function () { sbFaceDab(); sbMirPaint(cv); upd(); });
  fuMkBtn(side, "خلاص", function () { sbMirDone(); });
  function pos(ev) { return sbMirPt(ev, cv); }
  cv.addEventListener("pointerdown", function (ev) { ev.preventDefault(); var p = pos(ev); M.last = p; M.moved = 0; try { cv.setPointerCapture(ev.pointerId); } catch (e) {} });
  cv.addEventListener("pointermove", function (ev) { if (!M.last) return; ev.preventDefault(); var q = pos(ev); if ((M.tool == "serum" || M.tool == "mask") && M.A) { sbFaceRub(M.last, q); M.moved += Math.hypot(q[0] - M.last[0], q[1] - M.last[1]); M.last = q; sbMirPaint(cv); } });
  function up(ev) { if (!M.last) return; var p = M.last; M.last = null; if (!(M.tool == "serum" || M.tool == "mask")) { sbMirTap(p); } sbMirPaint(cv); upd(); }
  cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", function () { M.last = null; });
  sbMirPaint(cv); upd();
}
var _bmSB = buildMenu;
buildMenu = function (page) { if (page == "sbmir") { sbMirUI(); return; } return _bmSB.apply(this, arguments); };
PR_LIVE.sbmir = 1;
// المراية بنوافذ الحمام والتسريحة: نسخة من شكل ستيفن بدل الرسمة البسيطة
var _hmBgSinkSB = hmBgSink;
hmBgSink = function (g, S, C, rng) {
  _hmBgSinkSB(g, S, C, rng);
  var c = sbFrontPx(sbLook()), mx = 70, my = 70, R = 52; g.save(); g.beginPath(); g.ellipse(mx, my, R, R, 0, 0, 6.3); g.clip(); g.fillStyle = "#b4cfe0"; g.fillRect(mx - R, my - R, R * 2, R * 2);
  g.imageSmoothingEnabled = false; g.translate(mx + 52, my - 54); g.scale(-2, 2); g.drawImage(c, 102, 2, 52, 56, 0, 0, 52, 56); g.restore();
  if (FUS.fog > 0.05) { g.globalAlpha = Math.min(0.9, FUS.fog); g.fillStyle = "#eef2f4"; g.beginPath(); g.ellipse(mx, my, R, R, 0, 0, 6.3); g.fill(); g.globalAlpha = 1; fuLabel(g, "المرآة عليها بخار… المسها تمسحها", mx, my + 4, "#8a9aa6"); }
};
var _prBgVanSB = prBgVan;
prBgVan = function (g, S, C, rng) {
  _prBgVanSB(g, S, C, rng);
  var c = sbFrontPx(sbLook()), mx = S.W / 2, my = 50; g.save(); g.beginPath(); g.ellipse(mx, my, 30, 38, 0, 0, 6.3); g.clip(); g.fillStyle = "#b8d0e0"; g.fillRect(mx - 30, my - 38, 60, 76);
  g.imageSmoothingEnabled = false; g.translate(mx + 31, my - 40); g.scale(-2, 2); g.drawImage(c, 97, 6, 62, 46, 0, 0, 62, 46); g.restore();
};
var _fuSceneActSB = fuSceneAct;
fuSceneAct = function (C, a) { if (a == "vmir" || (a == "mirror" && !(FUS.fog > 0.05))) { closeMenu(); setTimeout(function () { sbOpenMirror("look", null); }, 30); return; } _fuSceneActSB(C, a); };
// الحفظ: خريطة الماسك (نص)
var _fuSaveSB = fuSave;
fuSave = function () { var s = _fuSaveSB(); if (SB_MASK && FUS.sbMaskK >= 0) { var t = []; for (var y = 14; y < 48; y++) for (var x = 100; x < 156; x++) t.push(String.fromCharCode(48 + Math.min(9, Math.round(SB_MASK[y * 256 + x] * 30)))); s.sbMask = t.join(""); } return s; };
var _fuLoadSB = fuLoad;
fuLoad = function (d) { _fuLoadSB(d); SB_MASK = null; if (d && d.sbMask && FUS.sbMaskK >= 0) { SB_MASK = new Float32Array(65536); var i = 0; for (var y = 14; y < 48; y++) for (var x = 100; x < 156; x++) SB_MASK[y * 256 + x] = (d.sbMask.charCodeAt(i++) - 48) / 30; } else FUS.sbMaskK = -1; SBC = {}; SBWC = {}; };
// ---------- مقاس الشخصيات مقابل الأثاث ----------
//   الأثاث مرسوم بارتفاع ~10.5 سم لكل وحدة (الثلاجة 180 سم = 17 وحدة)، والشخصيات كانت على 20 سم لكل وحدة
//   فكانت نص حجمها (ستيفن 177 سم بطول سلة المهملات). نكبّر كل الشخصيات ×1.9 عشان تتناسق مع الأبواب والأثاث.
var SB_HK = 1.9;
var _chDrawHK = chDraw;
chDraw = function (e) { var p = PPX; PPX = p * SB_HK; e.hk = SB_HK; try { _chDrawHK(e); } finally { PPX = p; } };
`;

const PAGE_CSS = `#joy{position:fixed;left:18px;bottom:calc(env(safe-area-inset-bottom,0px) + 84px);width:104px;height:104px;border-radius:50%;background:rgba(255,255,255,.12);border:2px solid rgba(255,255,255,.3);z-index:15;touch-action:none}
#knob{position:absolute;left:32px;top:32px;width:40px;height:40px;border-radius:50%;background:rgba(169,214,180,.85);pointer-events:none}
#stbtn{display:none;position:fixed;left:134px;bottom:calc(env(safe-area-inset-bottom,0px) + 146px);z-index:15;border:0;border-radius:14px;background:#e7d9a8;color:#111;font-size:22px;padding:10px 14px}
#runbtn{position:fixed;left:134px;bottom:calc(env(safe-area-inset-bottom,0px) + 92px);z-index:15;border:2px solid rgba(255,255,255,.35);border-radius:14px;background:#343a50;color:#fff;font-size:16px;font-weight:bold;padding:12px 16px;touch-action:none}
#runbtn.on{background:#e8873a;border-color:#ffd2a8;color:#111}
#pst{position:fixed;right:8px;top:calc(env(safe-area-inset-top,0px) + 60px);z-index:11;background:rgba(28,31,43,.82);border-radius:12px;padding:6px 8px;font-size:11px;line-height:1.3;min-width:62px;max-width:196px}
#pst .pr{display:flex;align-items:center;gap:4px;margin:2px 0}
#pst .pi{width:16px;text-align:center}
#pst .pn{width:38px;color:#ddd;white-space:nowrap}
#pst .pb{position:relative;flex:1;min-width:46px;height:7px;border-radius:4px;background:rgba(255,255,255,.15);overflow:hidden;direction:ltr}
#pst .pb i{position:absolute;left:0;top:0;bottom:0;border-radius:4px}
#pst .pb u{position:absolute;top:0;bottom:0;width:2px;background:rgba(255,255,255,.7)}
#pst .pv{width:46px;text-align:left;color:#e7d9a8;font-variant-numeric:tabular-nums;font-size:10px;white-space:nowrap;direction:ltr;unicode-bidi:isolate}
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
.fuw2{display:flex;flex-wrap:wrap;gap:10px;align-items:flex-start;direction:rtl}
.fucvw{flex:1.5 1 300px;min-width:240px}
.fupw{flex:1 1 220px;max-width:300px}
.fucv,.fupc{max-height:calc(100vh - 150px);width:auto!important;max-width:100%;margin:0 auto}
.fucv,.fupc{display:block;position:static;width:100%;height:auto;image-rendering:pixelated;image-rendering:crisp-edges;border-radius:8px;background:#000;touch-action:manipulation}
.fuside{flex:1 1 180px;min-width:170px}
.fuqty{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 12px);z-index:60;display:flex;align-items:center;gap:6px;background:#23263a;border:2px solid #A9D6B4;border-radius:14px;padding:6px 8px;color:#fff;box-shadow:0 6px 20px rgba(0,0,0,.5);max-width:96vw}
.fuqty img{width:34px;height:34px;image-rendering:pixelated}
.fuqt{display:flex;flex-direction:column;font-size:11px;min-width:0}
.fuqt span{font-size:9.5px;color:#bbb;white-space:nowrap}
.fuqty button{border:0;border-radius:9px;background:#343a50;color:#fff;font-size:16px;font-weight:bold;min-width:34px;height:34px;padding:0 8px}
.fuqty button.ok{background:#A9D6B4;color:#111;font-size:13px}
.fuqty button.x{background:#4a3038;font-size:12px}
.fuqty button.sw{display:flex;align-items:center;gap:4px;font-size:11px;font-weight:normal;height:auto;min-height:40px;max-width:36vw;text-align:right;background:#4a3a2a}
.fuqty button.sw img{width:28px;height:28px;image-rendering:pixelated}
.fuqn{font-size:16px;min-width:22px;text-align:center}
.hd .hl{font-size:8px;color:#A9D6B4;margin-inline-start:2px}
.fucap{font-size:12px;color:#ddd;margin:4px 0 8px}
.fucap i{display:block;height:6px;border-radius:3px;background:#1a1d28;margin-top:3px;overflow:hidden}
.fucap u{display:block;height:100%;background:#A9D6B4}
.fuhands{display:flex;flex-direction:column;gap:4px;margin:6px 0}
.fuhands div{display:flex;align-items:center;gap:6px;background:#343a50;border-radius:8px;padding:4px 6px;font-size:11px;color:#eee}
.fuhands img{width:28px;height:28px;image-rendering:pixelated;object-fit:contain}
.fuhands em{width:28px;text-align:center;font-style:normal}
.funote{font-size:11px;color:#b8b8c0;margin:6px 0;line-height:1.5}
.fuch{background:#1c2030;border:2px solid #A9D6B4;border-radius:12px;padding:8px;margin-bottom:8px}
.fuct{font-size:13px;font-weight:bold;text-align:center;margin-bottom:6px}
.fuchr{display:flex;gap:6px}
.fuchr button{flex:1;border:0;border-radius:10px;background:#343a50;color:#fff;padding:6px 4px;display:flex;flex-direction:column;align-items:center;gap:2px;font-size:11px}
.fuchr img{width:40px;height:40px;image-rendering:pixelated}
.fuchr b{font-size:11px}
.fuinvL{flex:1 1 260px}
.fueqg{display:grid;grid-template-columns:repeat(4,1fr);gap:5px}
.fueq{border:2px solid rgba(255,255,255,.3);border-radius:8px;background:#343a50;color:#ddd;padding:3px 2px;display:flex;flex-direction:column;align-items:center;min-height:64px}
.fueq.e{border-style:dashed;border-color:rgba(255,255,255,.15);background:#2a2e40}
.fueq.out{border-color:#A9D6B4}
.fueq small{font-size:8px;color:#A9D6B4}
.fueq img{width:34px;height:34px;image-rendering:pixelated;object-fit:contain}
.fueq i{display:block;height:34px}
.fueq span{font-size:8px;line-height:1.1;max-width:100%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.slot .si{cursor:pointer}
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