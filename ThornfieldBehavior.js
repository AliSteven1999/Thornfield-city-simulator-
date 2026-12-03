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
// فيه الآن: عصا تحريك ستيفن، زر الدرج، مسارات المشي بين الغرف والشوارع، وأماكن جاهزة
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
  var p = bhBfs(GW, GH, bhOutOK, c0, r0, gc, gr);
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
    if (!e.path || e.chatting) return;
    var left = SPEED * dt;
    while (left > 0 && e.path && e.path.length) {
      var w = e.path[0], dx = w.x - e.x, dy = w.y - e.y, d = Math.hypot(dx, dy);
      if (d <= left) { e.x = w.x; e.y = w.y; e.floor = w.f; left -= d; e.path.shift(); }
      else { e.x += dx / d * left; e.y += dy / d * left; left = 0; }
    }
    if (e.path && !e.path.length) { e.path = null; e.destName = ""; }
  });
}


// ---------- ربط الصفحة الأصلية ----------
var joyV = { x: 0, y: 0 };
var PUBT = { living: 1, shop: 1, cafe: 1, hall: 1, bar: 1, stationhall: 1, ward: 1, reception: 1, corridor: 1, kitchen: 1 };
var player = null;
var BEH_HOOKS = {
  // هنا لاحقًا: جدول حياة الشخصيات (متى تنام/تدرس/تعمل وأين) حسب اللوربوك
  onTick: function (dt) {},
  // هنا لاحقًا: نظام الحوارات
  onDialogue: function (e) { showInfo(e.name, ["💬 الحوارات لم تُبنَ بعد."], e.x, e.y, 10); }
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
    showInfo(h.ent.name, ["بعيد عنك. اقترب منه (بالعصا 🕹️) حتى تتحدث معه."], h.x, h.y, h.r); return;
  }
  if (h) showInfo(h.t, h.l.filter(function (s) { return s; }), h.x, h.y, h.r);
  else { infoEl.style.display = "none"; sel = null; }
};
var _bm = buildMenu;
buildMenu = function (page) {
  if (page == "walk") {
    items.innerHTML = ""; setTitle("🚶 تحريك ستيفن إلى…");
    BD.forEach(function (b) { addItem(b.n, function () { log(bhStartGo(player, { place: b.id, room: "" }) ? "🚶 ستيفن يتجه إلى " + b.n : "لا يوجد طريق إلى " + b.n); closeMenu(); }); });
    STREETS.forEach(function (s) { addItem("🛣️ " + s.n, function () { log(bhStartGo(player, { place: "street:" + s.id }) ? "🚶 ستيفن يتجه إلى " + s.n : "لا يوجد طريق"); closeMenu(); }); });
    addItem("رجوع", function () { buildMenu(); }, false, "cancel");
    return;
  }
  _bm(page);
  if (!page) {
    var wb = document.createElement("button"); wb.className = "it"; wb.textContent = "🚶 تحريك ستيفن إلى…"; wb.onclick = function () { buildMenu("walk"); };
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
    return (ch == "." || ch == "d" || ch == "D" || ch == "S") ? f : -1;
  }
  return bhOutOK(Math.floor(x / CS), Math.floor(y / CS)) ? 0 : -1;
}
function bhJoyMove(dt) {
  var p = player, sp = SPEED * 1.3 * dt, nx = p.x + joyV.x * sp, ny = p.y + joyV.y * sp, f;
  p.path = null;
  f = bhStepTo(p, nx, p.y); if (f >= 0) { p.x = nx; p.floor = f; }
  f = bhStepTo(p, p.x, ny); if (f >= 0) { p.y = ny; p.floor = f; }
  cam.x = p.x; cam.y = p.y; clampCam();
}
var stb = document.getElementById("stbtn");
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
  joyV = (Math.hypot(dx, dy) / R < 0.2) ? { x: 0, y: 0 } : { x: dx / R, y: dy / R };
}
function joyEnd() { joyId = null; joyV = { x: 0, y: 0 }; knob.style.left = "32px"; knob.style.top = "32px"; }
joy.addEventListener("touchstart", function (ev) { ev.preventDefault(); ev.stopPropagation(); var t = ev.changedTouches[0]; joyId = t.identifier; joySet(t); }, { passive: false });
joy.addEventListener("touchmove", function (ev) { ev.preventDefault(); var i; for (i = 0; i < ev.changedTouches.length; i++) if (ev.changedTouches[i].identifier === joyId) joySet(ev.changedTouches[i]); }, { passive: false });
joy.addEventListener("touchend", function (ev) { ev.preventDefault(); joyEnd(); }, { passive: false });
joy.addEventListener("touchcancel", joyEnd, { passive: false });
`;

const PAGE_CSS = `#joy{position:fixed;left:18px;bottom:calc(env(safe-area-inset-bottom,0px) + 84px);width:104px;height:104px;border-radius:50%;background:rgba(255,255,255,.12);border:2px solid rgba(255,255,255,.3);z-index:15;touch-action:none}
#knob{position:absolute;left:32px;top:32px;width:40px;height:40px;border-radius:50%;background:rgba(169,214,180,.85);pointer-events:none}
#stbtn{display:none;position:fixed;left:134px;bottom:calc(env(safe-area-inset-bottom,0px) + 100px);z-index:15;border:0;border-radius:14px;background:#e7d9a8;color:#111;font-size:22px;padding:10px 14px}`;

const PAGE_HTML = `<div id="joy"><div id="knob"></div></div><button id="stbtn">🪜</button>`;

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