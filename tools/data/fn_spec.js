// دوال الرسم التي صارت صورًا. f: الدالة، in: T ملف اللعبة الأساسي (وإلا ThornfieldBehavior.js)، dir وname: ملف الصورة، run: كود يناديها بكل مدخلاتها (call أو من يناديها)،
// key: مفتاح الصورة من مدخلات الدالة إن لم يكن لها مخزن بمفتاح، body: جسم الدالة الجديد كاملًا إن احتاج مخزنًا
const SEA = ["spring", "summer", "autumn", "winter"], sea = k => SEA[+k.match(/(\d)\|/)[1]] + "_snow" + Math.round(+k.split("|")[1] * 3);
const RUG = require("./parts_names.json");
const BN = { g1: "neighbors_basket_market", g2: "flower_shop", g3: "hill_home", g4: "dawn_cup_cafe", g5: "helga_home", s1: "mercy_hospital", s2: "warmth_bakery", s3: "dalton_home", s4: "najim_home", s5: "tape_memory_shop", yam: "yamamoto_home", ade: "adebayo_home", hs: "willow_high_school", jul: "julian_hannah_home", nei: "neighbors_hall", ele: "little_bee_school", del: "delaney_home", hut: "scrap_hut", tav: "one_eyed_crow_tavern", sta: "old_station", r1: "priya_home", r2: "oswald_home", r3: "marie_claire_home", r4: "peter_home", r5: "lucas_thomas_home", sut: "sutter_home", dot: "dot_home", hor: "horton_home" };
// واجهة المبنى بكود الرسم القديم وكل ستائرها مفتوحة إلا نافذة واحدة (رقمها i في b.glz)
const EXDEF = 'if(!window.PK_C0){window.PK_I=-1;window.PK_UL=null;window.PK_C0=EX_CURH;window.PK_N=0;EX_CURH=function(b,u){var v=PK_C0(b,u);if(!v)return v;if(PK_UL)PK_UL.push(u.slice());var sh=window.PK_W?PK_W[0]==u[0]&&PK_W[1]==u[1]&&PK_W[2]==u[2]:PK_I>=0&&PK_S&&PK_S[0]==u[0]&&PK_S[1]==u[1]&&PK_S[2]==u[2];return{st:sh?"shut":"open",c:v.c}};window.PK_S=null;window.exAll=function(b,i){PK_I=-1;PK_S=null;b.ext=null;exBake(b);if(i>=0){PK_S=b.glz[i].E.wRun.slice();PK_I=i;exBake(b)}};window.exDiff=function(a,b){var w=a.width,h=a.height,A=a.getContext("2d").getImageData(0,0,w,h),B=b.getContext("2d").getImageData(0,0,w,h),x=new Uint32Array(A.data.buffer),y=new Uint32Array(B.data.buffer);for(var i=0;i<x.length;i++)if(x[i]==y[i])y[i]=0;var c=mk(w,h);c.getContext("2d").putImageData(B,0,0);return c};}';
module.exports = [
  // ---- الشارع ----
  { f: "gtGateImg", dir: "street/gates", name: k => "rust_gate_" + sea(k), run: 'var o=ob("rustgate"),q0=bkSnowQ;SN.forEach(q=>{bkSnowQ=()=>q;S4.forEach(s=>{season=s;call(o)})});bkSnowQ=q0' },
  { f: "gtBridgeImg", dir: "street/gates", name: k => "iron_bridge_" + sea(k), run: 'var o=ob("ironbridge"),q0=bkSnowQ;SN.forEach(q=>{bkSnowQ=()=>q;S4.forEach(s=>{season=s;call(o)})});bkSnowQ=q0' },
  { f: "bs9BackImg", dir: "street/bus_stop", name: k => "back_" + SEA[+k.slice(-1)], run: 'S4.forEach(s=>{season=s;call(ob("bs9back"))})' },
  { f: "bs9FrontImg", dir: "street/bus_stop", name: k => "front_" + sea(k), run: 'var o=ob("bs9front"),q0=bkSnowQ;SN.forEach(q=>{bkSnowQ=()=>q;S4.forEach(s=>{season=s;call(o)})});bkSnowQ=q0' },
  { f: "bs9PoleImg", dir: "street/bus_stop", name: () => "sign_pole", run: 'var o=ob("bs9pole"),q0=bkSnowQ;SN.forEach(q=>{bkSnowQ=()=>q;S4.forEach(s=>{season=s;call(o)})});bkSnowQ=q0' },
  { f: "bkIslandImg", dir: "street/bell", name: k => "island_" + sea(k), run: 'var o=ob("bellisland"),q0=bkSnowQ;SN.forEach(q=>{bkSnowQ=()=>q;S4.forEach(s=>{season=s;call(o)})});bkSnowQ=q0' },
  { f: "slCv", dir: "street/poles", name: () => "street_lamp", run: '[-1,0,1].forEach(a=>[0,1].forEach(b=>call(a,b)))' },
  { f: "elPoleCv", dir: "street/poles", name: k => k[0] == "k" ? "power_tower" : "power_pole", run: 'EL.sp={};EL.P.forEach(p=>[0,1].forEach(f=>call(p,!!f)))' },
  { f: "v9TowerImg", dir: "street/poles", name: () => "cell_tower", run: '[0,1].forEach(b=>call(b))' },
  { f: "v9DishImg", dir: "street/roofs", name: () => "satellite_dish", run: 'S4.forEach(d=>[0,1].forEach(s=>call(d,s)))' },
  { f: "gpxRockPaint", dir: "street/rocks", name: k => k.split("|")[1] == 2 ? "boulders" : "rocks", key: 'seed + "|" + (opt.facets > 5 ? 2 : 1) + "|" + (snow || 0)', run: 'SN.forEach(q=>obs("boulder").concat(obs("rock")).forEach(o=>{GPXC={};var g=groundSnowAt;groundSnowAt=()=>q/1.4+(o.sn||0)+1e-6;try{gpxImg(o)}finally{groundSnowAt=g}}))' },
  { f: "gpxPebblePaint", dir: "street/rocks", name: () => "pebbles", key: 'seed + "|" + palI', run: 'GPXC={};var g=groundSnowAt;groundSnowAt=()=>0;try{obs("stone").concat(obs("pebble")).forEach(o=>gpxImg(o))}finally{groundSnowAt=g}' },
  { f: "gpxPuddlePaint", dir: "street/ground", name: () => "puddles", key: 'seed + "|" + Math.round(lv * 5) + (ice ? "i" : "")', run: 'obs("puddle").forEach(o=>{var s=gpxKey(o);[0,1,2,3,4,5].forEach(l=>[false,true].forEach(i=>call(s,l/5,i)))})' },
  { f: "gpxDogPaint", dir: "street/ground", name: () => "dog_prints", key: 'seed + "|" + Math.round(a * 30)', run: 'obs("dogprints").forEach(o=>{var s=gpxKey(o);[0,1,2,3].forEach(q=>call(s,q/3*0.8+0.2))})' },
  { f: "mbClosedPaint", common: 1, dir: "street/mailboxes", name: () => "closed", key: 'M.bid', run: 'MB.forEach(m=>call(m))' },
  { f: "mbOpenPaint", common: 1, dir: "street/mailboxes", name: () => "open", key: 'M.bid', run: 'MB.forEach(m=>call(m))' },
  { f: "mbWorldPaint", dir: "street/mailboxes", name: () => "in_street", key: 'M.bid + "|" + (open ? 1 : 0) + (full ? 1 : 0) + "|" + (snow || 0)', run: 'MB.forEach(m=>SN.forEach(q=>[[0,0],[1,0],[1,1]].forEach(z=>call(m,z[0],q,z[1]))))' },
  { f: "bakeWalnut", in: "T", dir: "trees/walnut", name: k => SEA[+k], key: '"" + sea', run: 'S4.forEach(s=>call(s))' },
  { f: "doorPaint", in: "T", dir: "buildings/doors", name: k => k.split("|")[0], key: '[sty, W, H, col || "", sty == "bath" && lk ? 1 : 0].join("|")', run: 'DOOR_SPR={};DOORS.forEach(d=>{[0,1].forEach(l=>doorSprite(doorStyle(d),d.n*CS/(d.n>=2?2:1),d.main?d.b.st.dc:null,l))});BD.forEach(b=>{try{getExt(b);drawExtDoor(b)}catch(e){}})' },
  // ---- الأثاث ----
  { f: "rgHD", dir: "furniture/rugs", name: k => (RUG["s:" + k] || k).split("/").slice(1).join("_"), key: 'String(o.gx || o.id)', body: 'var k = String(o.gx || o.id); return RG_C["f" + k] || (RG_C["f" + k] = PXF("rgHD", k));', run: 'FU.forEach(o=>{if(/^(rug|lrug|runner)$/.test(o.kind))cx(o,()=>call(o))})' },
  { f: "ktChairHD", dir: "furniture/chairs", name: () => "kitchen_chairs", key: 'face + fr + seat', run: 'FU.forEach(o=>{if(o.kind=="kchair")cx(o,()=>call(o.face=="S"?"S":o.face=="E"?"E":"W",o.frame,o.col))})' },
  { f: "kstArt", dir: "furniture/stairs", name: k => "corner_shop_" + k, run: 'call("G");call("R")' },
  { f: "rgPathCv", dir: "street/ground", name: () => "rosalind_garden_path", key: '"1"', body: 'return RG_PT || (RG_PT = PXF("rgPathCv", "1"));', run: 'RG_PT=null;call()' },
  { f: "kmLampF", dir: "furniture/lamps", name: () => "nadine_desk_lamp_front", run: 'KM_LAMPF={};call(0);call(1)' },
  { f: "kmLamp2", dir: "furniture/lamps", name: () => "nadine_desk_lamp", run: 'KM_LAMP2={};call(0);call(1)' },
  { f: "koLampCv", dir: "furniture/lamps", name: () => "luca_desk_lamp", run: 'KO_LAMPC={};call(0);call(1)' },
  { f: "rkMush", dir: "furniture/lamps", name: () => "pip_mushroom_lamp", run: 'RK_MSH={};call(0);call(1)' },
  { f: "kmDeskLamp", dir: "furniture/lamps", name: () => "desk_lamps", key: '(black ? 1 : 0) + "" + (on ? 1 : 0)', run: '[0,1].forEach(b=>[0,1].forEach(o=>call(b,o)))' },
  { f: "kmDeskMon", dir: "furniture/computers", name: () => "steven_monitor", key: 'FUS.pc ? "1" : "0"', run: 'var s=FUS.pc;[0,1].forEach(v=>{FUS.pc=v;call()});FUS.pc=s' },
  { f: "kmDeskLap", dir: "furniture/computers", name: () => "amir_laptop", key: 'FUS.lap ? "1" : "0"', run: 'var s=FUS.lap;[0,1].forEach(v=>{FUS.lap=v;call()});FUS.lap=s' },
  // ---- الأغراض: زهور وفطر وثمار برّية ----
  { f: "flIconRaw", dir: "items/flowers/cut", name: k => k.match(/^[a-z]+/)[0], key: 'k + f + "|" + (v || 0) + "|" + (lean || 0)', body: 'var key = k + f + "|" + (v || 0) + "|" + (lean || 0); if (FLRAW[key]) return FLRAW[key];\n  if (++FLRAWN > 600) { FLRAW = {}; FLRAWN = 0; } return (FLRAW[key] = PXF("flIconRaw", key));', run: 'var L=["rose","daisy","anem","cows","marsh","viol"].concat(Object.keys(RZ_SP));L.forEach(k=>{var n=RZ_SP[k]?RZ_SP[k].c.length:4;try{for(var v=0;v<n;v++)S4.forEach(f=>{for(var l=-12;l<=12;l++)call(k,f,v,l)})}catch(e){}})' },
  { f: "msIconRaw", dir: "items/flowers", name: () => "mushrooms", run: '["field","ink","roll","oyster"].forEach(k=>S4.forEach(f=>{MSRAW={};call(k,f)}))' },
  { f: "hipIcon", dir: "items/flowers", name: () => "rose_hips", run: 'S4.slice(0,3).forEach(f=>[0,1].forEach(r=>call(f,r)))' },
  // ---- الأغراض: محل ورد الرصيف ----
  { f: "rzJarIm", dir: "items/flower_shop", name: () => "tea_jars", run: 'Object.keys(RZ_JAR).forEach(k=>{RZ_IC={};for(var a=0;a<=80;a+=10)[0,1].forEach(o=>call(k,a,o))})' },
  { f: "rzSeedIm", dir: "items/flower_shop/seeds", name: k => "packets", run: 'Object.keys(RZ_SD).forEach(k=>{RZ_IC={};[0,1].forEach(op=>[0,1].forEach(fo=>[0,1].forEach(tr=>[0,1,2].forEach(wt=>[0,1].forEach(tp=>call(k,{op:op,fo:fo,tr:tr,wt:wt,tp:tp}))))))})' },
  { f: "rzBulbK", dir: "items/flower_shop/seeds", name: () => "bulbs_and_saplings", run: 'Object.keys(RZ_BL).forEach(k=>{RZ_IC={};for(var i=0;i<=4;i++)call(k,i/4*RZ_BL[k][1]);call(k)})' },
  { f: "rzBunch", dir: "items/flower_shop", name: () => "dried_bunches", run: 'Object.keys(RZ_DRY).forEach(k=>[0,1].forEach(u=>call(k,u)))' },
  { f: "rzRollIm", dir: "items/flower_shop", name: () => "wrap_and_ribbon", run: 'RZ_IC={};[0,1,2].forEach(v=>{for(var a=0;a<=20;a+=2)call("rz_o_rib",v,a)});for(var a=0;a<=40;a+=4)call("rz_o_paper",0,a)' },
  { f: "rzBucket", dir: "items/flower_shop", name: () => "flower_bucket", key: '"1"', body: 'return RZ_IC.bk || (RZ_IC.bk = PXF("rzBucket", "1"));', run: 'RZ_IC={};call()' },
  { f: "rzTapIm", dir: "furniture/flower_shop", name: () => "sink_tap", key: '"1"', body: 'return RZ_TPI || (RZ_TPI = PXF("rzTapIm", "1"));', run: 'RZ_TPI=null;call()' },
  { f: "rkBigIm", dir: "furniture/flower_shop", name: k => "big_plant_" + k.slice(3).replace(/[\d.]+$/, ""), run: 'var w0=pl5W;FU.concat(Object.values(RZ_O)).forEach(o=>{if(!o.pl||!o.rk)return;for(var i=0;i<=8;i++){pl5W=()=>i/6;call(o)}});pl5W=w0' },
  // ---- واجهات المباني (من صفحة v205) ----
  { f: "exExtCv", add: 1, pr: ["b"], dir: "buildings", name: k => BN[k.split("|")[0]] + "/outside" + (/w$/.test(k) ? "_winter" : ""), key: 'b.id + "|" + (season == 3 ? "w" : "")', base: k => /w$/.test(k) ? k.slice(0, -1) : null,
    def: EXDEF + 'window.exExtCv=function(b){exAll(b,-1);return b.ext}', run: 'BD.forEach(b=>[0,3].forEach(s=>{season=s;call(b)}))' },
  { f: "exMeta", add: 1, pr: ["b"], dir: "buildings", name: k => BN[k.split("|")[0]] + "/outside_parts", key: 'b.id + "|" + (season == 3 ? "w" : "")',
    def: EXDEF + 'window.exMeta=function(b){exAll(b,-1);return{can:b.extCan||null,hut:b.hutCv,neon:b.neon,dr:b.extDR.map(q=>q.slice()),glz:b.glz.map(q=>{var o={g:q.g,f:q.f,r:q.r};if(q.sh)o.sh=1;if(q.E.wRun&&PK_C0(b,q.E.wRun))o.u=q.E.wRun.slice();return o})}}', run: 'BD.forEach(b=>[0,3].forEach(s=>{season=s;call(b)}))' },
  { f: "exShut", add: 1, pr: ["b", "i"], dir: "buildings", name: k => BN[k.split("|")[0]] + "/outside_curtains", key: 'b.id + "|" + (season == 3 ? "w" : "") + "|" + i',
    def: EXDEF + 'window.exShut=function(b,i){exAll(b,-1);var a=b.ext;exAll(b,i);return exDiff(a,b.ext)}', run: '["s4","g2"].forEach(d=>[0,3].forEach(s=>{season=s;var b=BID[d];exAll(b,-1);b.glz.map((q,i)=>q.E.wRun&&PK_C0(b,q.E.wRun)?i:-1).filter(i=>i>=0).forEach(i=>call(b,i))}))' },
  { f: "gzMatte", dir: "buildings", name: k => BN[k.split("|")[0]] + "/glass", key: 'q.k + (bare && q.sh ? "b" : "")',
    def: EXDEF, run: 'BD.forEach(b=>[0,3].forEach(s=>{season=s;exAll(b,-1);b.glz.forEach((q,i)=>{q.k=b.id+"|"+(s==3?"w":"")+"|"+i;call(q,false);if(q.sh)call(q,true)});b.glz.map((q,i)=>q.E.wRun&&PK_C0(b,q.E.wRun)?i:-1).filter(i=>i>=0).forEach(i=>{exAll(b,i);PK_I=i;var q=b.glz[i];q.k=b.id+"|"+(s==3?"w":"")+"|"+i+"s";call(q,false);PK_I=-1})}))' },
  { f: "exFaceStrip", in: "T", dir: "buildings", name: k => { const q = k.split("|"); return BN[q[0]] + "/walls_floor" + q[1]; }, key: '[b.id, f, r, season == 3 ? "w" : ""].join("|")', base: k => /w$/.test(k) ? k.slice(0, -1) : null,
    body: 'var k = [b.id, f, r, season == 3 ? "w" : ""].join("|"), c = PXF("exFaceStrip", k); exShutL(b).forEach(function (u) { if (u[0] == f && u[1] == r) c.getContext("2d").drawImage(PXF("exFaceShut", k + "|" + u[2]), 0, 0); }); return c;',
    def: EXDEF, run: 'PK_I=-1;var w=window.__w;BD.forEach(b=>[0,3].forEach(s=>{season=s;for(var f=0;f<b.fl;f++){b.img=[];b.wimg={};try{bakeFloor(b,f)}catch(e){}(b.img[f]||{}).width=0;((b.wimg||{})[f]||{}).width=0;b.img=[];b.wimg={}}}))' },
  { f: "exFaceShut", add: 1, pr: ["b", "f", "r", "u", "fo"], dir: "buildings", name: k => BN[k.split("|")[0]] + "/walls_curtains", key: '[b.id, f, r, season == 3 ? "w" : "", u[2]].join("|")',
    def: EXDEF + 'window.PK_W=null;window.exFaceShut=function(b,f,r,u,fo){PK_W=null;var a=PK_F0(b,f,r,fo);PK_W=u;var c=PK_F0(b,f,r,fo);PK_W=null;return exDiff(a,c)};window.PK_F0=window.PK_F0||exFaceStrip;',
    run: 'var F=[];exFaceStrip=function(b,f,r,fo){if(b.id=="s4"||b.id=="g2")F.push([b,f,r,fo]);return PK_F0(b,f,r,fo)};["s4","g2"].forEach(d=>{var b=BID[d];for(var f=0;f<b.fl;f++){b.img=[];b.wimg={};bakeFloor(b,f)}b.img=[];b.wimg={}});[0,3].forEach(s=>{season=s;F.forEach(q=>{var L=[];PK_UL=L;PK_F0(q[0],q[1],q[2],q[3]);PK_UL=null;L.forEach(u=>call(q[0],q[1],q[2],u,q[3]))})});exFaceStrip=PK_F0' },
];
