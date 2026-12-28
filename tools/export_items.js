// ======================================================
// تصدير الأغراض إلى صور (على الحاسوب، لا داخل اللعبة):   node tools/export_items.js <صفحة اللعبة بكود الرسم.html> [عدد الصفحات]
// لكل غرض ملف واحد باسمه في Thornfield/items/<الفرع>/<القسم>/، وفيه صور كل حالاته في صفوف (ممتلئ، مفتوح، مقطوع...). 5 بكسل لكل وحدة عالم.
// items.json: مكان كل حالة داخل ملفها. pack.json: نسخة مجمّعة احتياطية. دوال الرسم حُذفت من اللعبة بعد التصدير (v202)، فلإعادة التصدير تُبنى الصفحة من نسخة v201.
// ======================================================
const fs = require("fs"), path = require("path"), { chromium } = require("playwright"), P = require("./png.js");
const PAGE = path.resolve(process.argv[2]), N = +process.argv[3] || 4, OUT = path.join(__dirname, "..", "Thornfield", "items");
const IGC = ["food/vegetables", "food/fruits", "food/mushrooms_herbs", "food/grains", "food/bread", "food/legumes", "food/meat_fish", "food/dairy_eggs", "food/oils_sauces_cans", "food/spices", "food/sweets_baking", "food/nuts_dried", "drinks/soft", "food/ready_snacks", "food/pork", "drinks/alcohol"];
const DIR = {
  "clothes/tops": "shirt sweater hoodie jacket blazer coat tee vest pajama", "clothes/bottoms": "pants under", "clothes/dresses": "dress pinafore apron abaya thobe", "clothes/accessories": "scarf tie hijab hat ribbon specs", "clothes/shoes": "sneaker shoe sandal ko_horn", "clothes/socks": "socks",
  "bedding": "blanket duvet pillow apillow cushion throw", "home/linens": "tcloth ftowel btowel dtowel rag", "home/decor": "frame photo souv globe hofphoto hofname hoftrophy sachet lavbag ko_daisy yogamat candle", "home/prayer": "prayer tasbih",
  "books/books": "book quran", "books/magazines": "magz newsp xword", "books/notebooks": "notebook notebk", "stationery/writing": "pen pencil eraser sharpener ruler stapler scissors penbox smallbox pcase organizer stickers atape utape hscchk hscdst hlbstp hlbpad", "stationery/paper": "paper sheet crumple drawing envel hoflet hofslip hoffolder receipt hofmoney",
  "toys": "doll teddy", "music": "ko_pick ko_str ko_gtr ham_gtr ham_vln ham_bow ham_tmb ham_rec ham_stk ko_cd", "electronics": "phones ko_hp ko_cdp radio phone remote cable battery sjlamp hoflamp calc",
  "kitchen/cups": "cup teacup glass mug tglass fcup teag mcup teapot sjketl hofketl", "kitchen/utensils": "spoon tspoon fork knife whisk spatula bknife peeler canop lighter ladle colander grater rollpin icetray tupper", "kitchen/supplies": "foil zbag bclip binbag tbag box pkt canister",
  "food/sweets_baking": "baklava sjcandy hofdates", "food/nuts_dried": "nuts", "food/ready_snacks": "fsand falafel", "food/bread": "fbread tslice pita", "food/meat_fish": "chicken", "food/vegetables": "peas", "food/dairy_eggs": "carton egg", "food/oils_sauces_cans": "olive", "drinks/soft": "icecube wbottle", "food/spices": "spice",
  "cleaning": "dsoap sponge cspray detergent peg pegbag sjmop sjbrm sjbkt spray2 lbasket", "hygiene/skin_hair": "dropper oil jar tube mask perfume sunscr fwash shampoo bwash lsoap barsoap loofah comb rose", "hygiene/teeth": "tbrush tpaste miswak", "hygiene/makeup": "kohl lipstick lipbalm browpen tweezers bscis hpins cotton oud pmir", "hygiene/paper": "troll tissuef tissuebox ptis", "medicine": "pills",
  "tools/sewing": "thread fabric pins needle tape", "tools/misc": "matchbox spray", "bags": "backpack suitcase bag sbag wallet cpurse sjbskt sjpbag shoebox tin", "money_ids": "bill coin idcard", "keys": "rkey", "shop": "sjbell sjspike sjcash ko_save", "trash": "wrapper shell shard ustk tissue" };
const ONE = { ham_ros: "music", hof_tea: "drinks/soft", hof_cof: "drinks/soft", kt_saltB: "food/spices", ko_ptin: "music" }, KD = {}; for (const d in DIR) DIR[d].split(" ").forEach(k => { KD[k] = d; });
(async () => {
  const T = Date.now(), b = await chromium.launch(), res = {}, Q = []; let cat = null, tot = 0, st = 60;
  await Promise.all([...Array(N)].map(async (_, w) => {
    const p = await (await b.newContext({ viewport: { width: 600, height: 600 }, deviceScaleFactor: 1 })).newPage(); await p.route("thorn*://**", () => {}); await p.goto("file://" + PAGE); await p.waitForTimeout(3500); await p.addScriptTag({ path: path.join(__dirname, "export_items_page.js") });
    if (!cat) { cat = 1; cat = await p.evaluate(() => { const o = {}; IGL.forEach(D => { o[D.key] = D.cat; }); return [o, Object.keys(PK).filter(k => KA[(PK[k].fu || {}).k]).length]; }); tot = cat[1]; cat = cat[0]; for (let i = 0; i < tot; i += st) Q.push(i); } else while (!tot) await new Promise(r => setTimeout(r, 50));
    while (Q.length) { const i = Q.shift(); res[i] = JSON.parse(await p.evaluate(a => IXP(a[0], a[1]), [i, i + st])); }
  })); await b.close();
  const R = Object.keys(res).map(Number).sort((a, b) => a - b).flatMap(i => res[i]), bad = R.filter(r => r.err || r.unk || r.big); if (bad.length) throw new Error("لم يكتمل: " + bad.map(r => r.key + " " + (r.err || r.unk || r.tot)).join(", "));
  fs.rmSync(OUT, { recursive: true, force: true }); const files = [], it = {}, pack = {}, code = {}, D = {}; let bytes = 0, frames = 0;
  R.forEach(r => { if (!r.fr.length) { code[r.kind] = 1; return; } const d = ONE[r.key] || (cat[r.key] != null ? IGC[cat[r.key]] : KD[r.kind]); if (!d) throw new Error("نوع بلا مجلد: " + r.kind + " " + r.key);
    const s = P.sheet(r.fr.map(f => [f[0], f[1], Buffer.from(f[4], "base64")]), 512), f = d + "/" + r.key + ".png", q = path.join(OUT, f); fs.mkdirSync(path.dirname(q), { recursive: true }); fs.writeFileSync(q, s.png); pack[f] = [P.gitSha(s.png), s.png.toString("base64")]; bytes += s.png.length; frames += r.fr.length; D[d] = (D[d] || 0) + 1;
    const o = { f: files.push(f) - 1, r: [].concat(...r.fr.map((z, i) => [s.pos[i][0], s.pos[i][1], z[0], z[1], z[2], z[3]])) }; if (r.m.length > 1 || r.m[0].length > 1) { o.m = r.m; if (r.m.length > 1) o.v = r.v; } if (r.ax.length) o.a = r.ax.map(a => a[4] ? [a[0], a[1] == "e" ? 1 : 0, a[2], a[4]] : [a[0], a[1] == "e" ? 1 : 0, a[2]]);
    const g = r.gate.filter(z => !/^(swt|tear|patch)$/.test(z)); if (g.length) { o.g = g; code[r.kind] = 1; } if (r.wear) o.w = r.wear; it[r.key] = o; });
  const kinds = {}; R.forEach(r => { kinds[r.kind] = 1; });
  fs.writeFileSync(path.join(OUT, "items.json"), '{"files":' + JSON.stringify(files) + ',\n"it":{\n' + Object.keys(it).map(k => JSON.stringify(k) + ":" + JSON.stringify(it[k])).join(",\n") + "\n}}\n"); fs.writeFileSync(path.join(OUT, "pack.json"), JSON.stringify(pack));
  if (process.argv[4]) fs.writeFileSync(process.argv[4], JSON.stringify({ code: Object.keys(code), gone: Object.keys(kinds).filter(k => !code[k]) }));
  console.log("أغراض " + files.length + " · صور " + frames + " · " + Math.round(bytes / 1024) + "KB · فهرس " + Math.round(fs.statSync(path.join(OUT, "items.json")).size / 1024) + "KB · " + Math.round((Date.now() - T) / 1000) + "ث · يبقى بالكود: " + Object.keys(code).join(" ")); console.log(D);
})().catch(e => { console.error(e); process.exit(1); });
