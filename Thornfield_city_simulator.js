// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: cyan; icon-glyph: sf:map;
// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: cyan; icon-glyph: sf:map;
// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: cyan; icon-glyph: sf:map;
// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: cyan; icon-glyph: sf:map;
// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: cyan; icon-glyph: sf:map;
// ======================================================
// THORNFIELD v12 (شوارع + ملعب الحصى عالية الدقة) — مدينة ثورنفيلد (الداخل بنمط 2.5D)
// الترتيب: (1) إعدادات الصور  (2) صفحة المدينة HTML  (3) كود Scriptable في آخر الملف
// الصور ملفات حقيقية داخل مجلد Scriptable/Thornfield/images (لا base64 هنا).
// ======================================================

// ---------- (1) إعدادات الصور ----------
const IMAGE_DIR = "Thornfield/images";   // داخل مجلد Scriptable (محلي أو iCloud)
const ROOT_DIR = "Thornfield";            // المجلد الرئيسي: أي مسار صورة مثل "decorate/..." يُقرأ من هنا

// الصفصاف (v63): أطالس جاهزة في Thornfield/trees/ يولّدها tools/gen_trees.py من صورة الأشكال المرجعية (tools/ref).
//   كل أطلس فيه الأشكال التسعة جنبًا إلى جنب، والبكسل = نصف وحدة عالم (نفس دقة البيوت والعشب)، فلا تكبير ولا تصغير.
//   shapes: x,y,w,h موضع الشكل في الأطلس بالبكسل، ax = عمود قاعدة الجذع. و_w1.._w4 إطارات الرياح العالية (أطراف الخيوط فقط):
//     _w1 ميل كامل لجهة و_w2 للجهة الأخرى، و_w3/_w4 نصف ميل، فتتأرجح الخيوط بنعومة لا قفزًا.
//   s: صندوق الظل في أطالس shadow_leaf/half/bare (ox,oy زاويته نسبة لقاعدة الجذع بالبكسل): ظل التاج المخرّم وظل الساق،
//     مرسوم من الشجرة نفسها والشمس من اليمين مثل ظلال البيوت.
//   tr: مقاطع الساق عند الأرض مع اتساع قاعدته وجذوره، بالبكسل نسبة لقاعدة الجذع (hitbox المشي: الساق فقط لا الخانة كلها).
//   الربيع والخريف والدائمة الخضرة (خريف/شتاء) نفس رسم الصيف بألوان أخرى: تُلوَّن من أطلس الصيف بلوحات ramps عند التحميل.
const TREES = {
  dir: "trees/",
  files: ["autumn_half.png", "autumn_half_w1.png", "autumn_half_w2.png", "autumn_half_w3.png", "autumn_half_w4.png", "bare.png", "bare_snow.png", "kwinter_snow.png", "kwinter_snow_w1.png", "kwinter_snow_w2.png", "kwinter_snow_w3.png", "kwinter_snow_w4.png", "shadow_bare.png", "shadow_half.png", "shadow_leaf.png", "summer.png", "summer_w1.png", "summer_w2.png", "summer_w3.png", "summer_w4.png"],
  shapes: [
    {x: 0, y: 54, w: 114, h: 100, ax: 54, s: {x: 0, w: 126, h: 42, ox: -78, oy: -20}, tr: [[-11, 11]]},
    {x: 116, y: 58, w: 83, h: 96, ax: 12, s: {x: 128, w: 94, h: 30, ox: -35, oy: -14}, tr: [[-8, 12]]},
    {x: 201, y: 60, w: 87, h: 94, ax: 40, s: {x: 224, w: 97, h: 31, ox: -63, oy: -14}, tr: [[-11, 13]]},
    {x: 290, y: 58, w: 96, h: 96, ax: 56, s: {x: 323, w: 113, h: 36, ox: -82, oy: -17}, tr: [[-13, 13]]},
    {x: 388, y: 53, w: 189, h: 101, ax: 80, s: {x: 438, w: 192, h: 72, ox: -97, oy: -40}, tr: [[-51, 52]]},
    {x: 579, y: 37, w: 166, h: 117, ax: 31, s: {x: 632, w: 149, h: 60, ox: -39, oy: -31}, tr: [[-28, 38]]},
    {x: 747, y: 56, w: 160, h: 98, ax: 74, s: {x: 783, w: 165, h: 57, ox: -93, oy: -31}, tr: [[-13, 14]]},
    {x: 909, y: 58, w: 157, h: 96, ax: 72, s: {x: 950, w: 166, h: 58, ox: -95, oy: -31}, tr: [[-39, 40]]},
    {x: 1068, y: 0, w: 140, h: 154, ax: 78, s: {x: 1118, w: 165, h: 51, ox: -120, oy: -24}, tr: [[-24, 18]]}
  ],
  ramps: {
    summer: [[20,34,32],[32,50,36],[52,74,40],[88,112,50],[124,148,66],[160,180,88],[194,206,124]],
    spring: [[24,40,36],[38,60,40],[62,90,44],[104,134,56],[142,170,72],[180,202,96],[212,226,136]],
    autumn: [[48,38,34],[74,56,36],[108,82,40],[152,118,48],[188,150,60],[216,182,84],[238,212,126]],
    kautumn: [[28,38,34],[44,56,38],[68,80,42],[108,116,54],[144,146,70],[176,174,92],[204,200,124]],
    kwinter: [[22,32,36],[34,48,46],[50,66,54],[76,96,68],[104,124,86],[134,152,108],[166,180,136]]
  }
};
const TILES = []; // العشب صار طبقات من صور جاهزة: انظر OUTDOOR.ground

// الصور الموضوعة في المدينة (أثاث، أغراض...). كل عنصر = صورة بمكان محدد، وعند الضغط عليه تظهر معلوماته.
//   file     : اسم الصورة داخل IMAGE_DIR
//   building : معرّف المبنى (مثل "s4") — احذفه لو الصورة في الخارج
//   floor    : رقم الدور (0 = الأرضي) — للمباني فقط
//   c, r     : الخانة (العمود والصف). داخل المبنى: نسبة لزاوية المبنى. في الخارج: خانة العالم
//   w, h     : الحجم بالخانات (الخانة = 10 وحدات)
//   title    : العنوان عند الضغط
//   info     : أسطر المعلومات عند الضغط (لاحقًا نخليها تتغير حسب الشراء وغيره)
// مثال (فعّله بعد وضع الصورة في المجلد):
//   { id: "fridge_s4", file: "fridge.png", building: "s4", floor: 0, c: 3, r: 5, w: 2, h: 2,
//     title: "الثلاجة", info: ["التفاح: 2", "البيض: 6"] },
const PLACED = [
];


// ---------- إعدادات الداخل 2.5D ----------
// كل الصور بمقياس البكسل نفسه: المتر = 5 بكسل (مثلًا بلاطة أرضية 10×10 = مترين × مترين).
// أي صورة غير موجودة في المجلد تُتجاهل بصمت ويُستعمل لون بديل.
//   wallH       : ارتفاع الجدار بالبكسل
//   inner       : لون الوجه الداخلي للجدار لو ما في صورة wallInner
//   floor       : صورة الأرضية — "default" لكل الغرف، ويمكن تخصيص غرفة: bath, kitchen, bed, living, shop, storage...
//   wallInner   : نسيج الوجه الداخلي للجدار (يتكرر)
//   wallOuter   : نسيج الوجه الخارجي (لو ما في صورة يُرسم بلون وشكل واجهة المنزل نفسه)
const INTERIOR = {
  wallH: 14.5, // 29 وحدة عالم (نحو 2.85 م): أعلى من الشخصية (18 وحدة) بفارق واضح
  doorH: 11,   // 22 وحدة (نحو 2.15 م): الباب أقصر من الجدار وفوقه عتبة
  inner: "#efdcb8",
  floor: { "default": "floor_wood.png" },
  wallInner: "wall_inner.png",
  wallOuter: "wall_outer.png",
  // غرف مخصصة: "معرّف المبنى/مفتاح الغرفة" → صورة الأرضية + صورة الجدار الداخلي
  //   tiles = كم خانة (الخانة = مترين) تغطيها الصورة الواحدة قبل ما تتكرر
  res: 4,   // دقة رسم الأدوار اللي فيها غرف مخصصة (أعلى = أوضح وأثقل)
  rooms: {
    "s4/bro": { // غرفة ستيفن وأمير
      floor: "decorate/walls and floors /light_brown_wood_planks_128.png", // 128×128 seamless
      wall: "decorate/walls and floors /beige_wall.png",
      tiles: 6.4, // 128 بكسل = 64 وحدة → بكسلين لكل وحدة (نفس دقة الشوارع)
      res: 4
    },
    "s4/nadine": { // غرفة نادين: جدران وردية فاتحة هادئة + أرضية خشب بني دافئ
      floor: "decorate/walls and floors /warm_brown_wood_planks_128.png",
      wall: "decorate/walls and floors /light_pink_wall.png",
      tiles: 6.4,
      res: 4
    },
    "s4/gbath": { floor: "decorate/walls and floors /bath_floor_dark.png", wall: "decorate/walls and floors /bath_wall_white.png", tiles: 3.2, res: 4, skirt: "#d6dbdf" },       // الحمام الأرضي: سيراميك أبيض ناصع + أرضية رمادية داكنة مانعة للانزلاق
    "s4/kitchen": { floor: "decorate/walls and floors /kitchen_tile_gray.png", wall: "decorate/walls and floors /kitchen_wall_ceramic.png", tiles: 4.8, res: 4 }, // المطبخ: بلاط رمادي فاتح + سيراميك أبيض جزئي وبيج دافئ
    "s4/living": { floor: "decorate/walls and floors /warm_brown_wood_planks_128.png", wall: "decorate/walls and floors /warm_beige_wall.png", tiles: 6.4, res: 4 }, // الصالة: بيج دافئ (السجاد الأحمر فوق الخشب)
    "s4/hall": { floor: "decorate/walls and floors /warm_brown_wood_planks_128.png", wall: "decorate/walls and floors /warm_beige_wall.png", tiles: 6.4, res: 4 },   // ممر الأرضي والدرج
    "s4/corr1": { floor: "decorate/walls and floors /warm_brown_wood_planks_128.png", wall: "decorate/walls and floors /beige_wall.png", tiles: 6.4, res: 4 },       // ممر الطابق الثاني
    "s4/parents": { floor: "decorate/walls and floors /warm_brown_wood_planks_128.png", wall: "decorate/walls and floors /cream_wall.png", tiles: 6.4, res: 4 }      // غرفة الوالدين: كريمي هادئ + خشب بني
  }
};

// ---------- عناصر الخارج: توضع بأماكن عشوائية (ثابتة كل مرة) ----------
//   img    : { other: صورة الربيع/الصيف/الخريف, winter: صورة الشتاء } — لو ما في winter يختفي العنصر في الشتاء
//   shadow : نفس الفكرة للظل (يُرسم تحت العنصر بنفس المكان والحجم)
//   size   : عرض الصورة كاملة بوحدات العالم (الخانة = 10 وحدات = مترين)
//   count  : كم نسخة
//   name   : لو موجود، الضغط على العنصر يُظهر الاسم والوصف (info)
//   at     : أماكن ثابتة بدل العشوائي: [[x, y], ...] بوحدات العالم (x,y = منتصف أسفل الصورة)
const OUTDOOR = {
  // طبقات الأرض: بلاطات 256×256 جاهزة متصلة الحواف بدقة واجهات البيوت (بكسلان لكل وحدة → 128 وحدة)،
  // تُولَّد مرة بـ tools/gen_ground_tiles.js وتُستورد مع بقية الصور عند التشغيل، فلا يُرسم العشب داخل اللعبة.
  ground: { files: {
    snow: "ground/snow.png",
    soil_dry: "ground/soil_dry.png", soil_wet: "ground/soil_wet.png", soil_flood: "ground/soil_flood.png", soil_frozen: "ground/soil_frozen.png", soil_crust: "ground/soil_crust.png", // التربة المحروثة (tools/preview_soil.js)
    grass_spring: "ground/grass_spring.png", cut_spring: "ground/grass_cut_spring.png",
    grass_summer: "ground/grass_summer.png", cut_summer: "ground/grass_cut_summer.png",
    grass_autumn: "ground/grass_autumn.png", cut_autumn: "ground/grass_cut_autumn.png",
    grass_winter: "ground/grass_winter.png", cut_winter: "ground/grass_cut_winter.png"
  } },
  treeShadow: { other: "other_sesons/shadows/tree_shadow.png" },   // ظل الشجرة: كل الفصول عدا الشتاء
  items: [
    // الجرس النحاسي: وسط المدينة عند تقاطع شارع الخبز وشارع الصفصاف
    //   (v80) جزيرة دائرية مسطحة فوق الشارع + جرس نحاسي قائم عليها يتأرجح ويُقرع؛ كلاهما مرسوم بالكود (انظر bkIslandImg / bkBellImg)
    { id: "bell_island", size: 40, at: [[1035, 900]], px: "bellisland", flat: true },
    { id: "bell", size: 24, at: [[1035, 903]], px: "bell" },
    //   (v81) حائط الأمنيات: طوب بدقة البيوت (4 بكسل للوحدة) مرسوم بالكود، وتظهر عليه أوراق الأمنيات الملصوقة بالشريط (انظر wwWallImg)
    { id: "wishwall", size: 13, at: [[1295, 563.25]], px: "wishwall", flat: true },
    //   (v82) قوس بوابة الصدأ والجسر الحديدي: بدقة البيوت (4 بكسل للوحدة) بدل طبقة الأرض القديمة (انظر gtGateImg / gtBridgeImg)
    //   الجسر مسطح على الأرض، والقوس قائم يُرتَّب بعمقه فيعلو الجسر واللاعب، ويشفّ (fade) إذا صار اللاعب خلفه كالأثاث
    { id: "iron_bridge", size: 90, at: [[1035, 82]], px: "ironbridge", flat: true },
    { id: "rust_gate", size: 100, at: [[1035, 100]], px: "rustgate", fade: true },
    //   (v86) موقف الحافلة رقم 9 شرق البوابة: خلفية المظلة، ومقدمتها (تشف إذا صار اللاعب خلف الجدار)، وعمود الرقم
    { id: "bus_back", size: 14, at: [[1112, 93]], px: "bs9back" },
    { id: "bus_front", size: 14, at: [[1112, 102]], px: "bs9front", fade: true, back: 9 },
    { id: "bus_pole", size: 8, at: [[1085, 101]], px: "bs9pole", fade: true },
    // البئر: في ملعب الحصى
    //   (v83) مرسومة بالكود (4 بكسل للوحدة) بحالاتها: ماء، جفاف، جليد وثلج (انظر wlImg)
    { id: "well", size: 30, at: [[1282, 1622]], px: "well" },
    // أغراض غابة الصفصاف (v65): مرسومة بالكود بكسلًا بكسلًا بدقة أغراض المطبخ (4 بكسل لكل وحدة عالم)، لا صور.
    //   px = نوع الرسم (انظر gpx في ThornfieldBehavior.js). size هنا للتوزيع فقط (المسافة عن غيره)، والحجم الحقيقي من الرسم نفسه.
    //   الصخرة الضخمة والصخرة ثابتتان (تصدّان المشي ويغطيهما الثلج)، والحجر والحصاة تُلتقط، والبركة وآثار الكلب على الأرض.
    { id: "huge_rock", count: 12, size: 36, px: "boulder", name: "صخرة ضخمة", info: ["صخرة رمادية بحجم إنسان جالس، عليها طحلب وأشنات في جهة الظل. لا تتحرك."] },
    { id: "big_rock", count: 20, size: 20, px: "rock", name: "صخرة", info: ["صخرة نصف مدفونة في العشب، أثقل من أن تُحمل."] },
    { id: "small_rock_1", item: "small_rock", count: 50, size: 6, px: "stone" },
    { id: "field_pebble_1", item: "pebble", zone: "field", count: 260, size: 3, px: "pebble" },   // ملعب الحصى: حصى كثير متناثر
    { id: "dog_footprints", count: 12, size: 9, flat: true, px: "dogprints", name: "آثار كلب", info: ["آثار مخالب كلب على التراب الرطب."] },
    { id: "water_hole", count: 10, size: 9, flat: true, px: "puddle", name: "بركة ماء صغيرة", info: ["حفرة صغيرة فيها ماء المطر."] }
  ],
  // الأغراض اللي يقدر ستيفن يلتقطها من الأرض ويحملها بيده (يد يمنى + يد يسرى).
  // تنبت بأماكن عشوائية بعيدًا عن البيوت والشوارع والممرات، ولما تنلقط ترجع تنبت بمكان عشوائي ثاني.
  //   name    : الاسم بالانفنتوري
  //   info    : الوصف
  //   respawn : كل كم دقيقة (بوقت اللعبة) ينبت واحد جديد بدل اللي انلقط
  //   winter  : false = ما ينبت ولا يُرى في الشتاء
  pickups: {
    small_rock: { name: "حجر صغير", info: "حجر بحجم الكف، أملس من المطر.", respawn: 45 },
    pebble: { name: "حصاة", info: "حصاة صغيرة ملساء من ملعب الحصى.", respawn: 30 }
    // الفطر صار نظامًا حيًا (يطلع بعد المطر وينمو ثم يتعفن): انظر «فطر غابة الصفصاف» في ThornfieldBehavior.js
  }
};

// ---------- الأصوات ----------
// كل الأصوات تتولد بالكود تلقائيًا. لو تبي صوت حقيقي بداله: حط الملف في مجلد Thornfield/sounds
// واكتب اسمه هنا (mp3 أو m4a أو wav). الفاضي = الصوت المولّد.
//   step_*  : صوت خطوة واحدة (يتكرر مع كل خطوة بنبرة مختلفة شوي)
//   river / wind / night : أصوات مستمرة (تتكرر بلا توقف) — النهر يعلو كل ما قربت، والرياح أقوى بالخريف
const SOUNDS = {
  step_grass: "",    // المشي على العشب      مثال: "sounds/step_grass.mp3"
  step_gravel: "",   // المشي على الحصى (ملعب الحصى وممرات البيوت)
  step_snow: "",     // المشي على الثلج
  step_wood: "",     // الأرضيات الخشبية (مثل غرفة ستيفن وأمير)
  step_stone: "",    // الرصيف والأسفلت والأزقة
  step_tile: "",     // بلاط الحمام والمطبخ
  river: "",         // نهر الطين
  wind: "",          // الرياح
  night: ""          // أجواء الليل (بدل الصراصير المولّدة)
};

const HTML = `<!DOCTYPE html>
<html lang="ar" dir="rtl"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">
<style>
 *{box-sizing:border-box;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
 html,body{margin:0;height:100%;background:#1d2a22;color:#fff;font-family:-apple-system,sans-serif;overflow:hidden;touch-action:none}
 canvas{position:fixed;top:0;left:0;width:100%;height:100%;display:block;touch-action:none}
 #top{position:fixed;top:0;left:0;right:0;padding:calc(env(safe-area-inset-top,0px) + 6px) 12px 8px 100px;background:rgba(28,31,43,.9);font-size:13px;line-height:1.7;z-index:10;min-height:calc(env(safe-area-inset-top,0px) + 50px)}
 #top b{color:#A9D6B4}
 #clk{position:absolute;left:12px;top:calc(env(safe-area-inset-top,0px) + 6px);direction:ltr;font-size:24px;font-weight:bold;font-variant-numeric:tabular-nums;color:#e7d9a8;line-height:1.4}
 #clk.fz{color:#ff9a9a}
 #sv{position:fixed;left:12px;top:calc(env(safe-area-inset-top,0px) + 62px);z-index:11;padding:8px 14px;border:0;border-radius:12px;background:#A9D6B4;color:#111;font-size:13px;font-weight:bold}
 #sv.play{background:#e7d9a8}
 #dgLog{position:fixed;left:12px;width:58%;bottom:calc(env(safe-area-inset-bottom,0px) + 200px);font-size:11px;color:#9fe8ff;line-height:1.45;pointer-events:none;text-shadow:0 1px 2px #000,0 0 3px #000;z-index:9;direction:rtl;text-align:right}
 #dgLog .bad{color:#ff9a8a}
 #log{position:fixed;left:12px;right:12px;top:calc(env(safe-area-inset-top,0px) + 106px);font-size:12px;color:#e7d9a8;line-height:1.5;pointer-events:none;text-shadow:0 1px 3px #000;z-index:9}
 #info{display:none;position:fixed;left:12px;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 78px);background:rgba(28,31,43,.95);border-radius:16px;padding:12px 14px;font-size:13px;line-height:1.7;z-index:12;max-height:40%;overflow:auto}
 #info b{color:#A9D6B4;font-size:15px}
 #bar{position:fixed;left:0;right:0;bottom:0;display:flex;gap:8px;align-items:center;padding:10px 12px calc(env(safe-area-inset-bottom,0px) + 10px);background:rgba(28,31,43,.9);z-index:10}
 button,select{font-family:inherit}
 #open{flex:1;padding:13px;border:0;border-radius:14px;background:#A9D6B4;color:#111;font-size:16px;font-weight:bold}
 .sq{width:48px;padding:11px 0;border:0;border-radius:14px;background:#343a50;color:#fff;font-size:18px}
 #fl{min-width:104px;text-align:center;font-size:12px;line-height:1.4;color:#e7d9a8}
 #ov{display:none;position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,.55);align-items:center;justify-content:center;padding:20px;z-index:20}
 #ov.show{display:flex}
 #card{width:100%;max-width:340px;max-height:88%;overflow:auto;background:#262a3a;border-radius:18px;padding:14px}
 #card h3{margin:2px 0 10px;text-align:center;font-size:17px}
 .it{display:block;width:100%;margin-top:8px;padding:12px;border:0;border-radius:12px;background:#343a50;color:#fff;font-size:15px}
 .it:disabled{opacity:.35}
 .it.cancel{background:#4a2f35}
 .it.cur{background:#A9D6B4;color:#111;font-weight:bold}
 .cg{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;direction:ltr;margin-top:6px}
 .cg .it{margin:0;padding:11px 0;font-size:14px;text-align:center}
 .cg.wk{grid-template-columns:repeat(7,1fr);gap:4px;direction:rtl}
 .cg.wk .it{padding:10px 0}
 .cgh{text-align:center;font-size:9.5px;color:#A9D6B4;font-weight:bold;white-space:nowrap;overflow:hidden}
 .cg.wk .it.we{background:#3a3550}
 .pxi{image-rendering:pixelated;image-rendering:crisp-edges;vertical-align:middle}
 .it.danger{background:#b3261e;font-weight:bold}
 .cfrow{display:flex;gap:8px;margin-top:4px}
 .cfrow .it{flex:1}
 .cfmsg{font-size:13.5px;line-height:1.6;color:#cfd3e0;text-align:center;margin:0 4px 6px}
 #rsOv{display:none;position:fixed;top:0;left:0;right:0;bottom:0;z-index:200}
 #rsOv.on{display:block}
 #rsOv.blk{background:#000}
 #rsOv .rl{position:absolute;left:0;right:0;height:0;background:#000}
 #rsOv .rl.t{top:0}
 #rsOv .rl.b{bottom:0}
 #rsBar{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:none;gap:5px;direction:ltr}
 #rsBar i{display:block;width:13px;height:13px;background:rgba(255,255,255,.14)}
 #rsBar i.f{background:#fff}
 #rsC{position:absolute;top:0;left:0;width:100%;height:100%;image-rendering:pixelated;image-rendering:crisp-edges;display:none}
 .tsel{flex:1;padding:12px;border:0;border-radius:12px;background:#343a50;color:#fff;font-size:20px;text-align:center}
</style></head><body>
<div id="rsOv"><div class="rl t"></div><div class="rl b"></div><div id="rsBar"></div><canvas id="rsC"></canvas></div>
<script>var RESETFX = __RESETFX__; if (RESETFX) document.getElementById("rsOv").className = "on blk";</script>
<canvas id="c"></canvas>
<div id="top"><div id="clk">00:00</div><div id="l1"></div><div id="l2"></div></div>
<button id="sv">Save at this moment</button>
<div id="log">جاري بناء ثورنفيلد...</div>
<div id="info"></div>
<div id="bar"><button id="open">القائمة</button><button class="sq" id="zo">-</button><div id="fl"></div><button class="sq" id="zi">+</button></div>
<div id="ov"><div id="card"><h3 id="ctitle">ثورنفيلد</h3><div id="items"></div></div></div>

<script type="text/plain" id="dtI">__IMAGES__</script>
<script type="text/plain" id="dtX">__IXP__</script>
<script>
// ---- بيانات الصور (v206): كتلتا نص بأسماء الملفات ونصوصها، سطر للاسم وسطر للصورة. خارج الكود تأخذ بايتًا للحرف بدل اثنين ----
function dtMap(id) {
  var e = document.getElementById(id), t = e ? e.textContent : "", o = { _t: t }, p = 0, a, b;
  while ((a = t.indexOf("\\n", p)) >= 0) { b = t.indexOf("\\n", a + 1); if (b < 0) b = t.length; o[t.slice(p, a)] = [a + 1, b]; p = b + 1; }
  if (e) e.remove(); return o;
}
// ---- سجل الفحص (v194): أين تذهب الذاكرة، ومتى تعلق اللعبة، وماذا سبق الشاشة السوداء ----
//   المتصفح لا يكشف الرام الحرة في الجهاز. المحسوب هنا حجم الصور التي تصنعها اللعبة (العرض × الارتفاع × 4) ونسخها في معالج الرسوم.
//   يُحمَّل قبل كل شيء ليعدّ كل لوحة من لحظة إنشائها.
Error.stackTraceLimit = 8; // dgWho يقرأ أول الأسماء وحدها
// قاعدة هذا السجل (v216): لا يُبطئ ما يقيسه. لا قراءة راجعة من الصور ولا من معالج الرسوم أثناء اللعب، واسم الصانع للّوحات الكبيرة وحدها (كان يُسأل لكل صورة صغيرة)
var DG = { L: [], out: [], cv: [], nul: 0, made: 0, big: "", bigN: 0, fr: 0, frMs: 0, frMax: 0, t0: performance.now(), tick: 0, bad: {}, bk: "", blankN: 0, stall: 0, ram: 3072, peak: 0, prev: __DGPREV__ };
function dgOn() { return !(typeof SET != "undefined" && SET && SET.dg === false); } // ظاهر في شاشة اللعبة
function dgOnS() { return !(typeof SET != "undefined" && SET && SET.dgs === false); } // مطبوع في سجل Scriptable
function dgWho() { // اسم الدالة التي طلبت اللوحة: يقرأ صيغة Safari (name@) وصيغة Chrome (at name)
  var a = String(new Error().stack || "").split("\\n");
  for (var i = 0; i < a.length; i++) { var m = a[i].match(/^\\s*at (?:new )?([\\w$.]+) \\(/) || a[i].match(/^([\\w$.]+)@/), n = m && m[1].split(".").pop();
    if (n && !/^(dgWho|createElement|mk|mk2|forEach|map|patch|global code|eval|anonymous)$/.test(n)) return n; }
  return "?";
}
(function () {
  if (typeof WeakRef == "undefined") return;
  var ce = document.createElement;
  document.createElement = function (t) { var e = ce.apply(document, arguments); if (String(t).toLowerCase() == "canvas") { DG.made++; DG.cv.push([new WeakRef(e), ""]); } return e; };
  var gc = HTMLCanvasElement.prototype.getContext;
  // v196: كل لوحة غير الشاشة تُحفظ في الرام العادية لا في معالج الرسوم. كان الآيباد يضع آلاف الصور الصغيرة عنده فيمتلئ ويسقط (أرضيات فارغة ثم سواد)،
  //   والشاشة تُرسم بـ WebGL، فالصورة تُرفع إليه مرة واحدة عند الحاجة، بلا قراءة راجعة منه
  HTMLCanvasElement.prototype.getContext = function (t, o) { var c = t == "2d" && this.id != "c" ? gc.call(this, t, Object.assign({ willReadFrequently: typeof ctx == "undefined" || !ctx || !!ctx.isGL }, o || {})) : gc.apply(this, arguments); if (!c && this.id != "c") { DG.nul++; DG.chk = 1; dgBad("nul", "رفض الجهاز لوحة رسم مقاسها " + this.width + "×" + this.height); } return c; };
})();
// ما يعمل خارج الإطار (v216): مؤقتات اللعبة، واللمس وما يفتحه، وما يطلبه Scriptable. بلا هذا كان نصف التعليق بلا سبب مكتوب
function dgOut(n, t) { t = performance.now() - t; if (t < 8) return; DG.ot = (DG.ot || 0) + t; if (t > (DG.oM || 0)) { DG.oM = t; DG.oN = n; } }
// أطول دالة في حساب الإطار: تُلف الدوال الثقيلة المعروفة، ولا يُحفظ إلا ما زاد على 25ms (v217)
function dgWrap() { ["bhPath", "bhWalkIn", "bhInLeg", "hxSolve", "fuTick", "nvTick", "wtDimTick", "rkDay", "koDay", "onTimeChanged", "sjPrep", "plHud", "frIndex", "hsNear", "updWx", "nvSay", "gwOcc", "dyCalc", "dyComp", "getFloor", "getWalls", "getBack", "getExt", "fuIco", "wtPathTo"].forEach(function (k) { var f = window[k]; if (typeof f != "function") return; window[k] = function () { var t = performance.now(), r = f.apply(this, arguments); t = performance.now() - t; if (t > 25) { DG.hv = DG.hv || {}; DG.hv[k] = (DG.hv[k] || 0) + t; } return r; }; }); }
function dgHv() { var h = DG.hv; if (!h) return ""; return "، أثقل ما فيه: " + Object.keys(h).sort(function (a, b) { return h[b] - h[a]; }).slice(0, 4).map(function (k) { return k + " " + Math.round(h[k]); }).join("، "); }
function dgFn(f) { return f.name || String(f).replace(/\s+/g, " ").slice(0, 60); }
["setTimeout", "setInterval"].forEach(function (k) {
  var o = window[k]; window[k] = function (f) { if (typeof f != "function") return o.apply(window, arguments);
    var a = [].slice.call(arguments); a[0] = function () { var t = performance.now(); try { return f.apply(this, arguments); } finally { if (performance.now() - t >= 8) dgOut("مؤقت " + dgFn(f), t); } }; return o.apply(window, a); };
});
(function () {
  if (typeof MessageChannel == "undefined") return; var c = new MessageChannel(), q = null; DG.evt = c.port1.onmessage = function () { if (q) { dgOut(q[0], q[1]); q = null; } }; // ويُنادى أول الإطار كذلك إن سبق الإطارُ الرسالة
  ["click", "touchstart", "touchend", "input", "change"].forEach(function (k) { window.addEventListener(k, function (e) { if (q) return; var g = e.target || {}; q = ["لمس " + k + " " + String(g.id || g.className || g.tagName || "").slice(0, 24), performance.now()]; c.port2.postMessage(0); }, { capture: true, passive: true }); });
})();
function dgEsc(t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
function dgClk() { var d = new Date(); return [d.getHours(), d.getMinutes(), d.getSeconds()].map(function (n) { return (n < 10 ? "0" : "") + n; }).join(":"); }
// أحداث اللعبة نفسها (ما يفعله ستيفن) تُكتب في سجل Scriptable وحده، ليُعرف ما سبق المشكلة
function dgGame(m) { try { DG.out.push(dgClk() + " [لعبة] " + String(m).replace(/<[^>]*>/g, "").slice(0, 200)); if (DG.out.length > 200) DG.out.shift(); } catch (e) {} }
function dgSay(t, bad) {
  var c = dgClk();
  DG.out.push(c + (bad ? " !! " : " ") + t); if (DG.out.length > 200) DG.out.shift();
  DG.L.push([c + " " + t, bad]); if (DG.L.length > 11) DG.L.shift(); dgShow();
}
function dgShow() { var e = document.getElementById("dgLog"); if (e) e.innerHTML = dgOn() ? DG.L.map(function (l) { return "<div" + (l[1] ? " class=bad" : "") + ">" + dgEsc(l[0]) + "</div>"; }).join("") : ""; }
// المشكلة نفسها لا تتكرر أكثر من مرة كل عشر ثوانٍ، ويُكتب كم مرة وقعت
function dgBad(k, t) { var n = performance.now(), q = DG.bad[k] || (DG.bad[k] = { t: -1e9, n: 0 }); q.n++; if (n - q.t < 10000) return; dgSay(t + (q.n > 1 ? " (المرة " + q.n + ")" : ""), 1); q.t = n; }
// قبل أن تحل صفحة مكان هذه: تتوقف اللعبة وتُعاد ذاكرة الصور ومعالج الرسوم، وإلا اجتمعت الصفحتان في الذاكرة فأغلق الجهاز اللعبة (v214)
function dgFree() {
  window.requestAnimationFrame = function () { return 0; };
  try { frame = function () {}; } catch (e) {}
  try { if (ctx.isGL) { var g = cv.getContext("webgl"), x = g && g.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); } } catch (e) {}
  DG.cv.forEach(function (q) { var c = q[0].deref(); if (c) { c.width = 1; c.height = 1; } }); DG.cv = [];
  try { cv.width = 1; cv.height = 1; IX_CV = {}; IXP = { _t: "" }; IMAGES = {}; } catch (e) {}
  return 1;
}
function dgPull() { var o = DG.out; if (o.length < 1 && !DG.snW) { DG.pul = performance.now(); return ""; } DG.out = []; DG.pul = performance.now(); if (DG.snW) { DG.snW = 0; o.push("@snap"); } return JSON.stringify(o); } // يأخذها Scriptable كل ثلاث ثوانٍ، فيطبعها في سجله (Console) ويكتبها على الجهاز
function dgMem() {
  var B = {}, sum = 0, K = [], g = 0;
  DG.cv.forEach(function (q) { var c = q[0].deref(); if (!c) return; K.push(q); var z = c.width * c.height * 4; sum += z; var k = q[1] || (z > 240000 ? "كبيرة" : "صغيرة"); B[k] = (B[k] || 0) + z; });
  DG.cv = K; try { if (ctx.stats) g = ctx.stats().mb; } catch (e) {}
  return { mb: Math.round(sum / 1e6), n: K.length, gl: g, top: Object.keys(B).sort(function (a, b) { return B[b] - B[a]; }).slice(0, 5).map(function (k) { return k + " " + Math.round(B[k] / 1e6); }) };
}
// هل اللوحة فارغة فعلًا؟ تُصغَّر إلى 32×32 وتُقرأ. بكسل الزاوية علامة أن أداة الفحص نفسها تعمل
var DG_T = null;
function dgBlank(c) {
  if (!c || c.width < 2) return false;
  if (!DG_T) { DG_T = document.createElement("canvas"); DG_T.width = 33; DG_T.height = 32; }
  var g = DG_T.getContext("2d", { willReadFrequently: true }); if (!g) return null;
  g.clearRect(0, 0, 33, 32); g.drawImage(c, 0, 0, 32, 32); g.fillStyle = "#fff"; g.fillRect(32, 0, 1, 1);
  var d = g.getImageData(0, 0, 33, 32).data, i; if (d[32 * 4 + 3] != 255) return null;
  for (i = 0; i < d.length; i += 4) if (d[i + 3] && i != 128) return false; return true;
}
// صورة كبيرة ضاع محتواها تُحذف فتُرسم من جديد بدل أن تبقى سوداء
function dgHeal() {
  if (typeof BD == "undefined") return; var n = 0, B = function (c) { return c && c.width > 1 && dgBlank(c) === true; };
  BD.forEach(function (b) { (b.img || []).forEach(function (F, f) { if (B(F)) { cvFree(F); if (b.wimg) { cvFree(b.wimg[f]); b.wimg[f] = null; } b.img[f] = null; n++; } }); if (B(b.ext)) { b.ext = null; n++; } });
  if (typeof BACK != "undefined" && B(BACK.cv)) { BACK.s = null; n++; }
  if (n) dgSay("أُعيد رسم " + n + " صورة كبيرة ضاع محتواها");
}
function dgScan() { // ما يراه اللاعب الآن: الأرضيات والجدران والواجهات والأرض
  if (typeof BD == "undefined" || typeof player == "undefined" || !player) return;
  function T(c, n) { if (!c) return; var r = dgBlank(c); if (r === null) dgBad("probe", "أداة فحص اللوحات نفسها لا ترسم: ذاكرة الرسم ممتلئة على الأرجح"); else if (r) { DG.blankN++; dgBad("bl" + n, "صورة فارغة: " + n + " (" + c.width + "×" + c.height + ")"); } }
  var bl0 = DG.blankN, m = mode(); BD.forEach(function (b) {
    if (Math.abs(b.x + b.pw / 2 - cam.x) > b.pw / 2 + VW / 2 / zoom || Math.abs(b.y + b.h * CS / 2 - cam.y) > b.h * CS / 2 + VH / 2 / zoom) return;
    if (inView(b)) { var f = shownFloor(b, m); T(b.img && b.img[f], "أرضية " + b.n + " الدور " + f); T(b.wimg && b.wimg[f], "جدران " + b.n + " الدور " + f); } else T(b.ext, "واجهة " + b.n); });
  if (typeof BACK != "undefined" && BACK.cv) T(BACK.cv, "أرض المدينة");
  if (DG.blankN > bl0) dgHeal();
}
function dgProbe() { // هل يعطي الجهاز لوحة كبيرة جديدة (4 ميجابايت) في هذه اللحظة؟ تُحرَّر فورًا
  var c = document.createElement("canvas"), ok = false; DG.cv.pop(); DG.made--;
  try { c.width = c.height = 1024; var g = c.getContext("2d"); g.fillRect(1000, 1000, 4, 4); ok = g.getImageData(1001, 1001, 1, 1).data[3] == 255; } catch (e) {}
  c.width = c.height = 1; return ok;
}
// أين يذهب وقت الإطار (v198): كود اللعبة، ثم إرسال الأوامر، ثم ما يحتاجه معالج الرسوم. آخرها يُقاس مرحلة مرحلة (dgMark) بإطار واحد، حين تبطؤ اللعبة وحدها وبينهما دقيقة على الأقل: القياس نفسه يوقف الإطار
function dgSplit(st) {
  var n = DG.nS || 1, t = st.t || {}, f = t.fr || 1, F = function (v) { return (v / n).toFixed(1); };
  dgSay("وقت الإطار: حساب " + F(DG.uS) + "، رسم " + F(DG.dS) + "، تجهيز " + F(DG.xS) + (t.fr ? "، إرسال " + (t.ms / f).toFixed(1) : "") + (DG.gpu != null ? "، معالج الرسوم " + DG.gpu.toFixed(1) + " (" + DG.gpuL.join("، ") + "، انتظار ما قبله " + DG.gpuA.toFixed(1) + ")" : "") + "ms" + (t.fr ? " · دفعات " + Math.round(t.dr / f) + " · مستطيلات " + Math.round(t.q / f) + " · رفع " + (t.up * 4 / f / 1024).toFixed(0) + "KB" : ""));
  DG.uS = DG.dS = DG.xS = DG.nS = 0; if (t.fr) t.fr = t.dr = t.q = t.up = t.ms = t.cul = 0; 
}
function dgMark(n) { // مراحل رسم الإطار داخل معالج الرسوم. n فارغ: بداية الإطار (انتظار ما قبله)
  if (n == null) { DG.gpuS = 0; if (!DG.gpuW || !ctx.gpuWait || ctx.lost) return; DG.gpuW = 0; DG.gpuS = 1; DG.gpuA = ctx.gpuWait(); DG.gpuL = []; DG.gpu = 0; return; }
  if (!DG.gpuS) return; var v = ctx.gpuWait(); DG.gpu += v; DG.gpuL.push(n + " " + v.toFixed(1));
}
function dgFrame(gap, uMs, dMs, xMs) { // يُستدعى كل إطار
  var now = performance.now(), w = uMs + dMs + xMs;
  if (document.hidden || DG.skip) { DG.skip = 0; DG.fr = 0; DG.frMs = 0; DG.made = 0; DG.ot = DG.oM = 0; DG.hv = null; DG.pw = w; return; }
  DG.fr++; DG.frMs += gap; DG.uS = (DG.uS || 0) + uMs; DG.dS = (DG.dS || 0) + dMs; DG.xS = (DG.xS || 0) + xMs; DG.nS = (DG.nS || 0) + 1; if (gap > DG.frMax) DG.frMax = gap;
  var o0 = DG.ot || 0, m0 = DG.oM || 0, w0 = DG.oN; if (DG.o1) { DG.ot = o0 + DG.o1; if (DG.m1 > m0) { DG.oM = DG.m1; DG.oN = DG.n1; } } DG.o1 = o0; DG.m1 = m0; DG.n1 = w0; // توقيت الإطار قد يسبق الوقفة، فتظهر في الذي بعده
  var ex = gap - (DG.pw || 0); DG.pw = w; // الفاصل بين إطارين فيه عمل الإطار السابق: ما زاد عنه وقع خارج الإطارات
  if (Math.max(ex, w) > 250 && now - DG.t0 > 1500) { DG.stall++;
    if (now - (DG.stT || -1e9) > 1500) { DG.stT = now; dgSay(ex > w ? "تعليق " + Math.round(ex) + "ms خارج الإطار: " + (DG.ot > ex * 0.3 ? DG.oN + " " + Math.round(DG.oM) + "ms، ومجموع ما قيس " + Math.round(DG.ot) : "ليس من كود اللعبة (الجهاز أو Scriptable). ما قيس منه " + Math.round(DG.ot || 0)) :
      "تعليق " + Math.round(w) + "ms (حساب " + Math.round(uMs) + "، رسم " + Math.round(dMs) + "، تجهيز واجهات وتفريغ " + Math.round(xMs) + ")" + (DG.made ? "، وصُنعت " + DG.made + " صورة" : "") + (DG.bk ? "، منها " + DG.bk : "") + (dgHv() || (w > 250 && !DG.bk ? "، ولا دالة ثقيلة فيه (تنظيف الذاكرة في الجهاز على الأرجح)" : "")), 1); } }
  DG.ot = DG.oM = 0; DG.bk = ""; DG.hv = null;
  DG.made = 0;
  if (now - DG.tick < 5000) return; DG.tick = now; DG.n = (DG.n || 0) + 1;
  if (!dgOn() && !dgOnS()) { DG.fr = DG.frMs = DG.frMax = 0; return; } // لا أحد يقرأ: لا قياس دوريًا
  var M = dgMem(), all = M.mb + M.gl, st = ctx.stats ? ctx.stats() : {}; DG.peak = Math.max(DG.peak, all);
  dgSay("صور " + M.mb + "MB (" + M.n + ") + رسوم " + M.gl + "MB = " + all + " من رام " + DG.ram + " · الأعلى " + DG.peak + " · " + Math.round(DG.fr * 1000 / (DG.frMs || 1)) + " إطار/ث · أطول إطار " + Math.round(DG.frMax) + "ms");
  if (DG.fr * 1000 / (DG.frMs || 1) < 30 && now - (DG.gpuT || 0) > 60000) { DG.gpuT = now; DG.gpuW = 1; }
  DG.fr = DG.frMs = DG.frMax = 0;
  if (DG.n % 2 == 0) try { dgSplit(st); } catch (e) {}
  var ge = st.err; if (ge) dgBad("gl", "خطأ في معالج الرسوم رقم " + ge + (ge == 1285 ? ": نفدت ذاكرته" : ""));
  if (DG.n % 6 == 1) dgSay("الأثقل: " + M.top.join("، "));
  if (DG.chk) { DG.chk = 0; if (!dgProbe()) dgBad("probe2", "الجهاز يرفض لوحة جديدة بحجم 4MB: ذاكرة الرسم ممتلئة"); try { dgScan(); } catch (e) { dgBad("scan", "تعذّر الفحص: " + e.message); } } // بعد رفض لوحة أو سحب الرسم وحدهما
  if (DG.n % 10 == 0) dgSay("المجموع: تعليق " + DG.stall + " · صور فارغة " + DG.blankN + " · لوحات مرفوضة " + DG.nul + " · سحب الرسم " + (ctx.losts || 0) + " · الجو " + (WX.ev && wxInt() > 0.05 ? WXDEF[WX.ev.id].n : wxOC() > 0.05 ? "غائم" : "صحو") + " · الموضع " + (viewB() ? viewB().n : "الخارج") + " · التكبير " + zoom.toFixed(1));
}
// لقطة حفظ فورية: عند سحب الرسم (قد تموت الصفحة بعده بثوانٍ)، وعند الانتقال بين الطوابق والمباني
function dgSnap(now) { var t = performance.now(); if (!now && t - (DG.snT || 0) < 45000) return; DG.snT = t;
  if (!now && DG.pul && t - DG.pul < 9000) { DG.snW = 1; return; } // Scriptable يسأل كل ثلاث ثوانٍ (dgPull): يأخذ الطلب معه. فتح الرابط وسط الإطار يوقف اللعبة (v201)
  try { window.location.href = "thornsnap://"; } catch (e) {} }
// ---- دفعات الرسم (v196): أول ظهور لقطعة أثاث يصنع صورها، وهو ثقيل. لكل إطار حصة وقت، وما زاد عنها يظهر ظلًّا بسيطًا مكانه ويكتمل في الإطارات التالية ----
var FB = { zn: 0, gw: 0, ms: 0, max: 18, wait: 0, deep: 0, pl: "" };
function fbInit() {
  if (typeof FU_DRAW != "function") return; var P = FU_DRAW;
  FU_DRAW = function (o) {
    if (!o || o._fbOk || FB.deep || ctx !== FB.ctx) { // جاهزة، أو تُرسم داخل صورة أخرى
      if (!DRW || !o || !o.id || FB.deep || ctx !== FB.ctx || !ctx.gone) return P.apply(this, arguments);
      // القطعة التي كل رسمها خارج الشاشة لا يُنفَّذ كودها ما دامت بعيدة (كانت ثلاثة أرباع زمن أثاث المدرسة)، وتُسأل من جديد كل ربع ثانية تقريبًا (v217)
      var z = o._z, k = scale(), dx, q, g; if (z && DRW < z.t && DRW >= z.t0 && z.k === k && z.o === OUTDN) { dx = Math.max(Math.abs(cam.x - z.x), Math.abs(cam.y - z.y)); if (dx < 5 && dx * k * dpr < z.g - 12) return; }
      q = ctx.quads(); g = ctx.gap(1e9); try { return P.apply(this, arguments); } finally { var G = ctx.gap(g); if (G < g) ctx.gap(G); if (q !== ctx.quads() || G < 14 || G === 1e9) o._z = null; else { z = o._z || (o._z = {}); z.x = cam.x; z.y = cam.y; z.k = k; z.o = OUTDN; z.g = G; z.t0 = DRW; z.t = DRW + 220 + ++FB.zn % 7 * 20; } }
    }
    if (FB.ms > FB.max) { FB.wait++; if (!o._sp) o._sp = []; fbGhost(o); return; }
    var t = performance.now(); FB.deep = 1; try { return P.apply(this, arguments); } finally { FB.deep = 0; o._fbOk = 1; FB.ms += performance.now() - t; }
  };
  FB.ctx = ctx;
}
function fbGhost(o) { try { if (!(o.w > 0 && o.d > 0) || typeof fuBX != "function") return; var h = o.flat ? 0 : o.H || 0; ctx.fillStyle = "rgba(70,58,50,0.55)"; ctx.fillRect(fuBX(o) + o.x, fuBY(o) + o.y - h, o.w, o.d + h); } catch (e) {} }
function fbFrame() { // بداية كل إطار
  if (DG.evt) DG.evt(); FB.ms = FB.gw = 0; FB.wait = 0; var p = typeof player != "undefined" && player, v = p && viewB(), k = p ? (v ? v.id + ":" + p.floor : "out") : "";
  if (k != FB.pl) { if (FB.pl && k) dgSnap(); FB.pl = k; }
}
function dgStart() {
  dgWrap();
  var e = document.createElement("div"); e.id = "dgLog"; document.body.appendChild(e);
  dgSay("بدأ الفحص · الشاشة " + cv.width + "×" + cv.height + " · الرسم " + (ctx.isGL ? "WebGL" : "Canvas 2D" + (USE_GL ? " (لم يسمح الجهاز ببدء WebGL)" : " (WebGL مطفأ من الإعدادات)")) + " · التحميل " + Math.round((performance.now() - DG.t0) / 100) / 10 + "ث");
  if (DG.prev) dgSay((DG.prev.why == "dead" ? "اسودّت الشاشة: أغلق الجهاز الصفحة فأُعيد بناؤها. آخر ما سُجّل قبلها: " : DG.prev.why == "gl" ? "أُعيد بناء الصفحة لأن الجهاز سحب الرسم ولم يُعده. آخر ما سُجّل قبلها: " : "انتهى التشغيل السابق فجأة بلا إغلاق عادي. آخر ما سُجّل فيه: ") + DG.prev.last, 1);
  cv.addEventListener("webglcontextlost", function () { dgSay("سحب الجهاز الرسم: الشاشة سوداء الآن", 1); dgSnap(1); });
  cv.addEventListener("webglcontextrestored", function () { dgSay("عاد الرسم"); DG.chk = 1; setTimeout(function () { try { dgHeal(); } catch (e) {} }, 300); });
  fbInit();
}
window.addEventListener("error", function (e) { dgBad("e" + e.message, "خطأ: " + e.message + " سطر " + e.lineno); });
window.addEventListener("unhandledrejection", function (e) { dgBad("r", "خطأ غير معالج: " + (e.reason && e.reason.message || e.reason)); });
document.addEventListener("visibilitychange", function () { DG.skip = 1; dgSay(document.hidden ? "خرجت من اللعبة" : "عدت إلى اللعبة"); });
</script>
<script>
window.onerror = function (m, s, l) {
  document.getElementById("log").textContent = "خطأ في الصفحة: " + m + " (سطر " + l + ")";
};
var SAVED = __SAVED__;
var PXS = __PXS__; // صور الأثاث من الملفات (v197): files، وmap["المعرّف|الحالة"] = [رقم الملف، إزاحة س، إزاحة ص] من أصل القطعة
var SETSAVED = __SETSAVED__;
var IMAGES = dtMap("dtI"); // الاسم ← [بداية، نهاية] في كتلة النص
var TCFG = __TREES__;
var TILES = __TILES__;
var PLACED = __PLACED__;
var MISSING = __MISSING__;
var INTR = __INTERIOR__;
var OUTD = __OUTDOOR__;
var SOUNDS = __SOUNDS__;
</script>

<script>
// ---------- أيقونات بكسلية (بدل الإيموجي — كل شيء بكسلات) ----------
//   PXI(اسم، مقياس) → <img> بكسلي حاد من Thornfield/ui/icons
var PXCACHE = {};
function pxIconURL(name) {
  if (PXCACHE[name]) return PXCACHE[name]; if (!PCI || !PCI.fn.pxiN || !PCI.fn.pxiN[name]) return "";
  var c = PXF("pxiN", name); return (PXCACHE[name] = { u: c.toDataURL(), w: c.width, h: c.height });
}
function PXI(name, sc) {
  var d = pxIconURL(name); if (!d) return "";
  sc = sc || 2;
  return '<img class="pxi" src="' + d.u + '" width="' + d.w * sc + '" height="' + d.h * sc + '">';
}

// ---------- الصفصاف (v63): أطالس الأشكال التسعة وحالاتها ----------
//   كل شجرة لها شكل (t.sh من 9) ونوع: تُسقط أوراقها (t.keep=false) أو تحتفظ بها (t.keep=true).
//   تُسقط: ربيع، صيف، خريف ذهبي ← تساقط (autumn_half) ← عارية، وشتاءً عارية أو عارية بثلج على الجذع والأغصان.
//   تحتفظ: ربيع، صيف، خريف زيتوني، شتاء أخضر داكن أو مغطى بالثلج. والرياح العالية (عاصفة/زمهرير) تحرك أطراف الخيوط.
var TSH = TCFG.shapes, TPX = 0.5, TBY = 5, TATL = {};   // TPX: وحدة عالم لكل بكسل شجرة، TBY: قاعدة الجذع تحت t.y
var TRECOL = { spring: 1, autumn: 1, kautumn: 1, kwinter: 1 }, TWINDST = { summer: 1, spring: 1, autumn: 1, kautumn: 1, kwinter: 1, autumn_half: 1, kwinter_snow: 1 };
function treeImgOK(im) { return !!(im && (im.tagName == "CANVAS" ? im.width : (im.complete && im.naturalWidth))); }
// أطلس حالة وإطار: الملوّن يُبنى مرة من أطلس الصيف (مطابقة لون بلون، الجذع والأغصان كما هي)
function treeAtlas(st, f) {
  var key = st + (f ? "_w" + f : ""), a = TATL[key];
  if (a) return a;
  if (!TRECOL[st]) return null;
  var src = TATL["summer" + (f ? "_w" + f : "")];
  if (!treeImgOK(src)) return null;
  try {
    var c = mk(src.naturalWidth || src.width, src.naturalHeight || src.height), g = c.getContext("2d"); g.drawImage(src, 0, 0);
    var d = g.getImageData(0, 0, c.width, c.height), px = d.data, R0 = TCFG.ramps.summer, R1 = TCFG.ramps[st], M = {};
    for (var i = 0; i < R0.length; i++) M[(R0[i][0] << 16) | (R0[i][1] << 8) | R0[i][2]] = R1[i];
    for (var j = 0; j < px.length; j += 4) {
      if (!px[j + 3]) continue;
      var q = M[(px[j] << 16) | (px[j + 1] << 8) | px[j + 2]];
      if (q) { px[j] = q[0]; px[j + 1] = q[1]; px[j + 2] = q[2]; }
    }
    g.putImageData(d, 0, 0); TATL[key] = c; return c;
  } catch (e) { return null; }
}
function treeBare(st) { return st == "bare" || st == "bare_snow"; }
// حالة الشجرة الآن: الفصل، ويوم الخريف (التساقط تدريجي ويختلف قليلًا من شجرة لأخرى)، وكمية الثلج
function treeState(t) {
  if (season == 0) return "spring";
  if (season == 1) return "summer";
  if (season == 2) {
    if (t.keep) return "kautumn";
    var f = (dayN % MD + (clockMin % 1440) / 1440) / MD + t.lo;
    return f < 0.42 ? "autumn" : (f < 0.8 ? "autumn_half" : "bare");
  }
  var sn = typeof GL != "undefined" && GL.snow > 0.25;
  return t.keep ? (sn ? "kwinter_snow" : "kwinter") : (sn ? "bare_snow" : "bare");
}
// الرياح العالية فقط (عاصفة الخريف أو زمهرير الشتاء) تحرك الخيوط: تأرجح بطيء ناعم (دورة ~3.6 ثانية)
// بخمس درجات ميل (-1، -½، 0، +½، +1)، وموجة الهبّة تعبر الأشجار من الغرب للشرق فتتحرك الجارات معًا لا كلٌّ وحده.
var TWLV = [2, 4, 0, 3, 1];   // درجة الميل -> الإطار
function treeFrame(t, st) {
  if (!TWINDST[st]) return 0;
  var w = Math.min(1, wxIs("gale") + wxIs("blizzard"));
  if (w < 0.3) return 0;
  var T = Date.now() / 1000, amp = w < 0.75 ? 0.6 : 1.2;
  amp *= 0.8 + 0.2 * Math.sin(T * 0.37 + t.ph);                          // الهبّة تقوى وتهدأ ببطء
  var v = Math.sin(T * 1.75 - t.x * 0.012 - t.y * 0.004 + t.ph * 0.4) * amp;  // -1..1
  return TWLV[Math.max(0, Math.min(4, Math.round(v * 2) + 2))];
}
// ظل الشجرة على الأرض: أطلس الظل حسب الحالة (ورق كامل، تساقط مخرّم، أغصان عارية)
function treeShadowKey(st) { return treeBare(st) ? "shadow_bare" : (st == "autumn_half" ? "shadow_half" : "shadow_leaf"); }
// كثافة ظل الأوراق عند نقطة (0..1): بقعة الظل البيضاوية تحت التاج نفسها، مضروبة في كثافة الحالة.
// full: ظل التاج الكامل بلا موسم (لتوزيع النباتات)
var TSHD = { shadow_leaf: 1, shadow_half: 0.45, shadow_bare: 0.06 };
function treeShadeAt(x, y, full) {
  var lit = 1;
  for (var i = 0; i < TREEL.length; i++) {
    var t = TREEL[i]; if (t.ex == "بيت شجرة" || t.sh == null) continue;
    var s = TSH[t.sh].s, rx = s.w * TPX * 0.46, ry = s.h * TPX * 0.46;
    var dx = x - (t.x + (s.ox + s.w / 2) * TPX); if (dx > rx || dx < -rx) continue;
    var dy = y - (t.y + TBY + (s.oy + s.h / 2) * TPX); if (dy > ry || dy < -ry) continue;
    var q = dx * dx / (rx * rx) + dy * dy / (ry * ry); if (q >= 1) continue;
    var k = full ? 1 : TSHD[treeShadowKey(treeState(t))];
    lit *= 1 - 0.9 * k * Math.min(1, (1 - q) * 2.2);
  }
  return 1 - lit;
}
// الساق عند الأرض: الـhitbox الوحيد للشجرة (المشي تحت التاج وبين الخيوط مسموح).
// الساق أسطوانة: قاعدتها على الأرض بعرض المقطع وبعمق t.fd خلف خط القاعدة، والشخص عرضه نحو 5 وحدات،
// فيُمنع الوقوف في الشريط الذي يلتبس فيه أيهما أمام الآخر: إما أمام الساق كله أو خلفه كله، فلا تبدو الشجرة
// ملصوقة فوقه ولا تغطي جذورُها قدميه.
var TPAD = 2.6;   // نصف عرض الشخص (وحدة)
function treeHit(x, y) {
  for (var i = 0; i < TREEL.length; i++) {
    var t = TREEL[i], by = t.y + TBY, fd = t.fd || 3;
    if (y < by - fd - 0.8 || y > by + 1.8) continue;
    if (t.ex == "بيت شجرة") { if (Math.abs(x - t.x) < 4.5 + TPAD) return t; continue; }
    var tr = TSH[t.sh].tr, dx = (x - t.x) / TPX, pd = TPAD / TPX;
    if (dx < -130 || dx > 130) continue;
    for (var k = 0; k < tr.length; k++) if (dx >= tr[k][0] - pd && dx <= tr[k][1] + pd) return t;
  }
  return null;
}
// عمق ترتيب الرسم: منتصف قاعدة الساق (من وقف أمام الشريط رُسم فوق الشجرة، ومن وقف خلفه رسمت الشجرة فوقه)
function treeDepth(t) { return t.ex == "بيت شجرة" ? t.y + 6 : t.y + TBY - (t.fd || 3) * 0.5; }

// ---------- إعدادات ----------
var CS = 10, AR = 2, AP = CS / AR, GW = 204, GH = 244, WW = GW * CS, WH = GH * CS, N = GW * GH;
var Z_MIN = 1, Z_MAX = 24, FHP = 14.5;
var ZT = [3.6, 5.2, 7.4];

// ---------- الفصول والتقويم: 4 أشهر، كل شهر 30 يومًا، اسم الشهر = اسم الفصل ----------
var SEASONS = ["الربيع", "الصيف", "الخريف", "الشتاء"];
var SEA_ICON = ["flower", "sun", "leaf", "snow"];   // أسماء أيقونات بكسلية (PXI)
var MD = 30, YEAR_DAYS = 120;
// أيام الأسبوع: اليوم الأول في اللعبة أحد. السنة 120 يومًا (لا تقبل القسمة على 7)، فإزاحة الأسبوع تتقدم مع كل سنة وتُحفظ
var DAYNAMES = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"], WKOFF = 0;
function dowOf(d) { return ((d + WKOFF) % 7 + 7) % 7; }
function dayName(d) { return DAYNAMES[dowOf(d == null ? dayN : d)]; }
function dayNext() { dayN++; if (dayN >= YEAR_DAYS) { dayN = 0; WKOFF = (WKOFF + YEAR_DAYS) % 7; } }

// سكان ثورنفيلد الـ52 (من اللوربوك): [الاسم، المبنى، مفتاح الغرفة]
var PEOPLE = [
  ["ستيفن نجيم", "s4", "bro"], ["كريم نجيم", "s4", "parents"], ["ليلى نجيم", "s4", "parents"], ["أمير نجيم", "s4", "bro"], ["نادين نجيم", "s4", "nadine"],
  ["لوكا كوفاك", "g1", "luka"], ["ديميتري كوفاك", "g1", "kparents"], ["إيلينا كوفاك", "g1", "kparents"],
  ["اوليفر هيل", "g3", "parents"], ["فيداليا هيل", "g3", "parents"], ["كيفن هيل", "g3", "kj"], ["جون هيل", "g3", "kj"],
  ["روث دالتون", "s3", "ruth"], ["إلياس دالتون", "s3", "elias"], ["ورين دالتون", "s3", "wren"],
  ["تونده أديبايو", "ade", "parents"], ["فونمي أديبايو", "ade", "parents"], ["كيمي أديبايو", "ade", "kemi"],
  ["ميك ديلاني", "del", "parents"], ["شونا ديلاني", "del", "parents"], ["ميف ديلاني", "del", "maeve"],
  ["راي هورتون", "hor", "ray"], ["بيلي هورتون", "hor", "billie"], ["غابي هورتون", "hor", "gabe"],
  ["ريو ياماموتو", "yam", "ryo"], ["أيكو ياماموتو", "yam", "aiko"],
  ["روزاليند بينهيل", "g2", "rosalind"], ["بيب", "g2", "pip"],
  ["سميرة حداد", "g4", "samira"], ["يوسف حداد", "g4", "yusuf"],
  ["د. إنغريد سولهايم", "s1", "ingrid"], ["باو تران", "s1", "bao"],
  ["هيلغا براندت", "g5", "helga"], ["أنسلم", "g5", "anselm"],
  ['ديزموند "ديز" أوكافور', "s5", "dez"], ["ليا", "s5", "leia"],
  ["جوليان كروس", "jul", "julian"], ["هانا", "jul", "hanna"],
  ["فيك موريتي", "tav", "vic"], ["لولا كوين", "tav", "lola"],
  ['فولفغانغ "الأستاذ"', "sta", "keeper"], ["بيرل أوسي", "nei", "pearl"], ["دوت بروكتر", "dot", "dot"], ["برنارد سوتر", "sut", "sut"],
  ["أوديت برويت", "ele", "odette"], ["كيت", "hut", "kit"],
  ["بريا ناير", "r1", "bed"], ["د. أوسوالد", "r2", "bed"], ["ماري-كلير ديبوا", "r3", "bed"], ["بيتر كوالسكي", "r4", "bed"],
  ["لوكاس فان دير مير", "r5", "bed"], ["توماس دي يونغ", "r5", "bed"]
];

function mul(seed) {
  var f = function () { // حالته في f.a حتى تتقدم بعدد سحباتٍ دفعة واحدة (mulJ)
    var t = f.a = (f.a + 0x6D2B79F5) >>> 0;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  f.a = seed >>> 0; return f;
}
// كتلة رسم صارت صورة كانت تسحب n مرة من العشوائي: يتقدم مثلها فلا يتغير ما بعدها
function mulJ(r, n) { r.a = (r.a + Math.imul(n || 0, 0x6D2B79F5)) >>> 0; }
function hs(s) {
  var h = 2166136261 >>> 0;
  for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function mk(w, h) { var c = document.createElement("canvas"); c.width = Math.ceil(w); c.height = Math.ceil(h); if (c.width * c.height > 60000 && DG.cv.length) DG.cv[DG.cv.length - 1][1] = dgWho(); return c; }
function hexRGB(h) {
  if (h.charAt(0) == "r") return h.slice(h.indexOf("(") + 1).split(",").map(parseFloat).slice(0, 3); // "rgb(…)" ناتج shade سابق
  h = h.replace("#", "");
  if (h.length == 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)];
}
function shade(h, a) {
  var c = hexRGB(h), t = a < 0 ? 0 : 255, p = Math.abs(a);
  return "rgb(" + Math.round((t - c[0]) * p + c[0]) + "," + Math.round((t - c[1]) * p + c[1]) + "," + Math.round((t - c[2]) * p + c[2]) + ")";
}
function rr(g, x, y, w, h, f) { g.fillStyle = f; g.fillRect(x, y, w, h); }
// مضلع بكسلي (بدون تنعيم) مع نسيج اختياري
function fp(g, pts, col, tex) {
  g.fillStyle = col;
  var y0 = 1e9, y1 = -1e9, i, y;
  for (i = 0; i < pts.length; i++) { y0 = Math.min(y0, pts[i][1]); y1 = Math.max(y1, pts[i][1]); }
  for (y = Math.ceil(y0); y < y1; y++) {
    var yy = y + 0.5, xs = [];
    for (i = 0; i < pts.length; i++) {
      var a = pts[i], b = pts[(i + 1) % pts.length];
      if ((a[1] <= yy && b[1] > yy) || (b[1] <= yy && a[1] > yy)) xs.push(a[0] + (yy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
    }
    xs.sort(function (p, q) { return p - q; });
    for (i = 0; i + 1 < xs.length; i += 2) {
      var x0 = Math.round(xs[i]), x1 = Math.round(xs[i + 1]);
      if (x1 > x0) { g.fillStyle = col; g.fillRect(x0, y, x1 - x0, 1); if (tex) tex(x0, x1, y); }
    }
  }
}
function disc(g, cx, cy, r, col) {
  g.fillStyle = col;
  for (var y = -r; y <= r; y++) { var w = Math.round(Math.sqrt(r * r - y * y + 0.5)); g.fillRect(cx - w, cy + y, w * 2 + 1, 1); }
}

// ---------- أنواع الغرف ----------
// لون جدار كل نوع غرفة (لو ما لها صورة جدار) — عشان الجدار الفاصل يبين لونين ملتصقين
var WTINT = { living: "#efdcb8", kitchen: "#e3ebe6", bed: "#ecd6c4", bath: "#d9e9f0", study: "#e2dac2", dining: "#f0dfb8", stairs: "#e0d3b6",
  shop: "#ece2cc", storage: "#cfc5ae", cafe: "#ead0a6", ward: "#eaf3ee", clinic: "#e4f0f3", reception: "#efe9d6", pharmacy: "#e6f0df",
  class: "#ece0bd", office: "#e0d8c4", hall: "#e8d9b8", bar: "#a8876a", lab: "#dce8ea", library: "#d9c9a4", stationhall: "#ddd0b0",
  room: "#efdcb8", roof: "#7a3b30", pool: "#dcecee", changing: "#d5e0d8", corridor: "#e5d8bc", emergency: "#e4f0f2" };
var RM = {
  living: ["غرفة المعيشة", "#e0c9a0", "#d8c096"], kitchen: ["المطبخ", "#dfe6e6", "#d3dcdc"], bed: ["غرفة نوم", "#d9bd98", "#cfb38e"],
  bath: ["حمام", "#cfe2ea", "#c2d8e2"], study: ["غرفة عمل", "#d6ccb4", "#cbc0a6"], dining: ["غرفة الطعام", "#e2d3ae", "#d8c9a4"],
  stairs: ["الدرج", "#cdbf9c", "#c3b592"], shop: ["صالة المحل", "#e0d4bc", "#d6caB2"], storage: ["مخزن", "#bfb49c", "#b5aa92"],
  cafe: ["صالة المقهى", "#d8bf96", "#cdb48a"], ward: ["العنبر", "#e4eee9", "#d8e4de"], clinic: ["غرفة الكشف", "#dfecee", "#d3e2e4"],
  reception: ["الاستقبال", "#e3dfd0", "#d8d4c4"], pharmacy: ["الصيدلية", "#e3ecde", "#d8e3d2"], class: ["فصل دراسي", "#d9d0b2", "#cec5a8"],
  office: ["مكتب", "#d5ceba", "#cac3af"], hall: ["القاعة", "#d9caa8", "#cfc09e"], bar: ["البار", "#6e5a46", "#645140"],
  lab: ["المختبر", "#d2dee0", "#c6d4d6"], library: ["المكتبة", "#cfc0a0", "#c5b696"], stationhall: ["قاعة المحطة", "#cabb9a", "#c0b190"],
  room: ["غرفة", "#d9caa8", "#cfc09e"], corridor: ["الممر", "#cfc1a0", "#c5b796"], terrace: ["السطح الصغير", "#a8a8a0", "#9c9c94"],
  pool: ["المسبح", "#d9d4c4", "#cfc9b8"], changing: ["غرفة تبديل الملابس", "#c9d3c8", "#bfcabe"],
  roof: ["سطح المبنى", "#9a9ea6", "#8e929a"], emergency: ["الطوارئ", "#e2ecee", "#d6e2e4"], garden: ["حديقة الورد", "#86ad62", "#7ea65b"]
};
var KL = {
  bro: "غرفة ستيفن وأمير", parents: "غرفة الوالدين", nadine: "غرفة نادين", kparents: "غرفة ديميتري وإيلينا", luka: "غرفة لوكا",
  kj: "غرفة كيفن وجون", ruth: "غرفة روث", elias: "غرفة إلياس", wren: "غرفة ورين", kemi: "غرفة كيمي", maeve: "غرفة ميف",
  ray: "غرفة راي", billie: "غرفة بيلي", gabe: "غرفة غابي", ryo: "غرفة ريو", aiko: "غرفة أيكو", rosalind: "غرفة روزاليند",
  pip: "غرفة بيب", wr_shop: "محل ورد الرصيف", wr_work: "غرفة التنسيق", wr_hall: "مدخل البيت", wr_seed: "مخزن البذور", wr_kit: "المطبخ", wr_dry: "غرفة تجفيف الأزهار", wr_liv: "غرفة المعيشة", wr_bath: "الحمام", samira: "غرفة سميرة", yusuf: "غرفة يوسف", ingrid: "غرفة د. إنغريد", bao: "غرفة باو", anselm: "غرفة أنسلم",
  helga: "غرفة هيلغا", dez: "غرفة ديز", leia: "غرفة ليا", julian: "غرفة جوليان", hanna: "غرفة هانا", vic: "غرفة فيك",
  lola: "الغرفة الحمراء (لولا)", keeper: "غرفة المراقب", pearl: "غرفة بيرل", odette: "غرفة أوديت", kit: "كوخ كيت",
  principal: "مكتب المدير", nurse: "غرفة الممرضة", gym: "صالة الرياضة", cafeteria: "الكافتيريا", teachers: "غرفة المعلمين",
  g7: "الصف السابع (مغلق)", g8: "الصف الثامن", g9: "الصف التاسع (مغلق)", g10: "الصف العاشر", g11: "الصف الحادي عشر", g12: "الصف الثاني عشر", art: "غرفة الفنون والموسيقى",
  secretary: "غرفة المعلمين", hs_wc: "دورة المياه", hs_doc: "مكتب الطبيبة", hs_ster: "غرفة التعقيم والمستودع", boys: "دورة مياه الأولاد", girls: "دورة مياه البنات", roofstairs: "غرفة درج السطح", dot: "غرفة دوت", sut: "غرفة برنارد", bed: "غرفة نوم", store: "المتجر", pubbath: "الحمام العام", fambath: "حمام العائلة"
};

// ---------- المباني (من اللوربوك) ----------
var BD = [
  { id: "g1", n: "سوبر ماركت «سلة الجيران»", k: "shop", c: 64, r: 12, w: 14, h: 11, fl: 2, tp: null, cm: "g1", dr: 0.3, dw: 2,
    st: { wc: "#a8503a", wp: "b", rc: "#6e4b3a", tc: "#efe6d2", dc: "#2f6b45", aw: ["#3d8a55", "#efe6d2"], sg: ["سلة الجيران", "#2f7d4a", "#f4f1e8"], ch: 1, shop: 1 },
    yd: [["crates", 4, 1], ["crates", 7, 1], ["bench", -4, 1]],
    inf: ["متجر بقالة من طابقين [غ1]", "مفتوح 08:00 – 21:00 يوميًا", "شارع الخبز — الجانب الغربي، أول مبنى من الشمال", "نافذة زجاجية بملصقات عروض، لافتة خضراء حرف السين فيها مكسور، صناديق خضار أمام الباب."] },
  { id: "g2", n: "محل الزهور «ورد الرصيف»", k: "shop", c: 64, r: 27, w: 14, h: 10, fl: 2, tp: null, cm: "g2", dr: 0.3, dw: 2,
    st: { wc: "#7fb8d8", wp: "s", rc: "#8a6a52", tc: "#f4f0e6", dc: "#4f8aa0", sg: ["ورد الرصيف", "#f4f0e6", "#3d7a58"], fl: 1, shop: 1 },
    yd: [["flowers", 4, 1], ["flowers", 7, 1], ["flowers", -4, 1]],
    inf: ["محل زهور [غ2]", "يفتح للزبائن 09:00 ويغلق 18:00", "شارع الخبز — الجانب الغربي", "خشب أزرق سماوي متقشر وسلال زهور معلقة، لافتة «لأن الورد حق للجميع»."] },
  { id: "g3", n: "بيت عائلة هيل", k: "house", c: 64, r: 41, w: 14, h: 10, fl: 2, tp: "house2", dr: 0.45, dw: 1,
    st: { wc: "#a24b38", wp: "b", rc: "#7b7e84", tc: "#f1ead8", dc: "#244a35", ch: 1 },
    yd: [["chairs", 3, 1], ["mint", -3, 1], ["laundry", 5, 2]],
    inf: ["بيت من طابقين [غ3]", "زاوية الصفصاف الشمالية الغربية", "طوب أحمر وسقف قرميد رمادي، باب أخضر داكن، شرفة بكرسيين وحوض نعناع، حبل غسيل في الخلف."] },
  { id: "g4", n: "مقهى «فنجان الفجر»", k: "cafe", c: 64, r: 62, w: 14, h: 11, fl: 2, tp: "cafe2", dr: 0.3, dw: 2,
    st: { wc: "#7a5a42", wp: "s", rc: "#5a4636", tc: "#e8f0e0", dc: "#3d8a55", sh: "#3d8a55", aw: ["#c9473f", "#f4f1e8"], sg: ["فنجان الفجر", "#3d8a55", "#f4f1e8"], shop: 1 },
    yd: [["table", 4, 1], ["table", 7, 2], ["table", -4, 1]],
    inf: ["مقهى من طابقين [غ4]", "يفتح 06:30 ويغلق 22:00", "شارع الخبز — الجانب الغربي، جنوب تقاطع الصفصاف", "ثماني طاولات داخلية، رفوف كتب مستعملة، آلة قهوة اسمها «ماريا»، ثلاث طاولات خارجية تحت مظلة مخططة."] },
  { id: "g5", n: "بيت الخالة هيلغا", k: "house", c: 64, r: 88, w: 14, h: 10, fl: 2, tp: "house2", dr: 0.45, dw: 1,
    st: { wc: "#a9c4e0", wp: "p", rc: "#7d718c", tc: "#f4f0f8", dc: "#8a5aa8", curt: 1 },
    yd: [["birdcage", 3, 1], ["flowers", -3, 1]],
    inf: ["بيت من طابقين [غ5]", "شارع الخبز — زاوية الفحم الشمالية الغربية", "أزرق باهت، ستائر دانتيل، قفص عصافير فارغ، باب بنفسجي. صالة مليئة بالتحف والخزف."] },
  { id: "s1", n: "مستشفى «الرحمة الأهلي الصغير»", k: "hospital", c: 88, r: 12, w: 18, h: 12, fl: 2, tp: "hosp2", dr: 0.4, dw: 2,
    st: { wc: "#ece8cf", wp: "p", rc: "#c9cdb5", rt: "f", tc: "#ffffff", dc: "#4a9a6a", band: "#4a9a6a", cross: 1, shop: 1, hutW: "#ece8cf" },
    yd: [["bench", -4, 1]],
    inf: ["مستشفى صغير [ش1]", "يعمل 24 ساعة بنوبات متبدلة", "شارع الخبز — الجانب الشرقي، أول مبنى", "استقبال، وصيدلية، وغرفة كشف، ومكتب الطبيبة، وعنبر بأربعة أسرّة، وغرفة تعقيم ومستودع. الحالات الخطرة تُنقل فورًا إلى كاليدور."] },
  { id: "s2", n: "مخبز «الدفء»", k: "bakery", c: 88, r: 28, w: 14, h: 9, fl: 1, tp: "bakery1", dr: 0.3, dw: 2,
    st: { wc: "#d9a66b", wp: "b", rc: "#8a4a30", tc: "#f4e9c9", dc: "#7a4a2a", aw: ["#d9a63b", "#f4e9c9"], sg: ["مخبز الدفء", "#8a4a30", "#f4e9c9"], ch: 1, shop: 1 },
    yd: [["crates", 4, 1], ["bench", -4, 1]],
    inf: ["مخبز [ش2]", "يعمل من 03:00 إلى 06:00 فجرًا", "شارع الخبز — الجانب الشرقي", "رائحة الخبز تملأ شارع الخبز عند السادسة. خلفه زقاق الجرس وحائط الأمنيات."] },
  { id: "s3", n: "بيت عائلة دالتون", k: "house", c: 88, r: 41, w: 14, h: 10, fl: 2, tp: "house2", dr: 0.45, dw: 1,
    st: { wc: "#8a8d92", wp: "b", rc: "#5a5f66", tc: "#f4f1ea", dc: "#f4f1ea" },
    yd: [["roses", 3, 1], ["roses", -3, 1], ["chairs", 5, 2]],
    inf: ["بيت من طابقين [ش3]", "زاوية الصفصاف الشمالية الشرقية", "طوب رمادي، حديقة صغيرة نظيفة بوردة، شرفة قش، باب أبيض. مكتبة ضخمة في الصالة."] },
  { id: "s4", n: "بيت عائلة نجيم", k: "house", c: 88, r: 62, w: 16, h: 23, fl: 2, tp: null, cm: "s4", dr: 0.8, dw: 2,
    sh: [[7, 0, 9, 9], [0, 9, 16, 14]], wing: { x: 7, w: 9, h: 9 },
    st: { wc: "#7a5538", wp: "b", rc: "#c86a2f", tc: "#f1ead8", dc: "#2f7a45", sh: "#3d8a55", aw: ["#e8b84a", "#f4f1e8"] },
    yd: [["cart", -6, 0], ["lamp", 3, 0]],
    inf: ["بيت من طابقين [ش4]", "شارع الخبز — الجانب الشرقي، جنوب تقاطع الصفصاف", "طوب بني وسقف قرميد برتقالي ونوافذ خضراء، عربة فلافل صغيرة تحت مظلة أمام الباب، باب أخضر.", "المقابل: مقهى فنجان الفجر.", "الشكل على حرف L: جناح خلفي أضيق في الزاوية اليمنى، والباب الرئيسي في الزاوية اليمنى السفلية."] },
  { id: "s5", n: "محل الأقراص «ذاكرة الأشرطة»", k: "shop", c: 64, r: 76, w: 14, h: 10, fl: 2, tp: "shop2", dr: 0.3, dw: 2,
    st: { wc: "#2c2c33", wp: "b", rc: "#3a3a44", tc: "#d9d2e0", dc: "#6a2f6a", nn: ["ذاكرة الأشرطة", "#ff5fa8"], shop: 1 },
    yd: [["posters", 4, 1], ["bench", -4, 1]],
    inf: ["محل أقراص وأفلام [ش5]", "يفتح 11:00 ويغلق 21:00", "شارع الخبز — الجانب الشرقي", "طوب أسود، نيون وردي حرف الشين فيه مطفأ، ملصقات أفلام. رفوف حتى السقف بتصنيفات: رعب، دراما، أنمي، قديم."] },
  { id: "yam", n: "بيت عائلة ياماموتو", k: "house", c: 48, r: 41, w: 14, h: 10, fl: 2, tp: "house2", dr: 0.45, dw: 1,
    st: { wc: "#9ea3a8", wp: "s", rc: "#6a6e74", tc: "#f1f1ee", dc: "#8a6a4a" },
    yd: [["gravel", 3, 1], ["lamp", -3, 1]],
    inf: ["بيت من طابقين", "شارع الصفصاف — غرب الجرس، الجهة الشمالية", "رمادي مع حديقة يابانية صغيرة."] },
  { id: "ade", n: "بيت عائلة أديبايو", k: "house", c: 48, r: 62, w: 14, h: 10, fl: 2, tp: "house2", dr: 0.45, dw: 1,
    st: { wc: "#f2cd4a", wp: "s", rc: "#b5473a", tc: "#fff6d8", dc: "#b5473a", sh: "#d94a3c", bal: 1, fl: 1 },
    yd: [["laundry", 4, 1], ["flowers", -3, 1]],
    inf: ["بيت من طابقين", "شارع الصفصاف — غرب الجرس، الجهة الجنوبية", "أصفر زاهٍ بنوافذ حمراء، شرفة بنباتات وغسيل ملون."] },
  { id: "hs", n: "ثانوية الصفصاف", k: "school", c: 104, r: 40, w: 17, h: 12, fl: 2, tp: "school2", dr: 0.4, dw: 2,
    st: { wc: "#7a3b30", wp: "b", rc: "#4a4a52", tc: "#d8cfc0", dc: "#3a2f2a", cl: 1, shop: 1 },
    yd: [["fence", -4, 1, 26], ["hoop", 6, 3]],
    inf: ["مدرسة ثانوية (الصف 7 إلى 12)", "الدوام 08:00 – 10:45", "شارع الصفصاف — شرق الجرس، الجهة الشمالية", "طوب أحمر مسود وسور حديدي، ساعة معطلة عند 3:15. الجرس الكهربائي يدق عند بداية كل حصة وفرصة."] },
  { id: "jul", n: "بيت جوليان وهانا", k: "house", c: 106, r: 62, w: 14, h: 10, fl: 2, tp: "house2", dr: 0.45, dw: 1,
    st: { wc: "#d98a6a", wp: "p", rc: "#5a8a8a", tc: "#f4e6c0", dc: "#7a4a9a", mural: 1 },
    yd: [["flowers", 3, 1], ["bike", -3, 1]],
    inf: ["بيت من طابقين", "شارع الصفصاف — شرق الجرس، الجهة الجنوبية", "ألوان غير متناسقة، جدارية قطة سوداء، وبيانو في الداخل."] },
  { id: "nei", n: "دار الجيران", k: "hall", c: 106, r: 77, w: 14, h: 9, fl: 1, tp: "hall1", dr: 0.4, dw: 2,
    st: { wc: "#d9c9a6", wp: "p", rc: "#6a7a8a", tc: "#ffffff", dc: "#6a7a8a", sg: ["دار الجيران", "#6a7a8a", "#ffffff"], shop: 1 },
    yd: [["chairs", 4, 1], ["chairs", 7, 1], ["lamp", -3, 1]],
    inf: ["دار الجيران [م-غ]", "تفتح 10:00 – 16:00، وعشاء الجمعة المجاني 19:00", "شارع المدرسة — الجانب الغربي", "طابق واحد، قاعة كراسي بلاستيكية، مطبخ جماعي، غرفة في الخلف."] },
  { id: "ele", n: "المدرسة الابتدائية «النحلة الصغيرة»", k: "school", c: 130, r: 62, w: 14, h: 9, fl: 1, tp: "elem1", dr: 0.4, dw: 2,
    st: { wc: "#e8c94a", wp: "b", rc: "#c5603a", tc: "#ffffff", dc: "#6a4a2a", sg: ["النحلة الصغيرة", "#e8a63a", "#ffffff"], shop: 1 },
    yd: [["swing", 5, 2], ["fence", -5, 1, 20]],
    inf: ["مدرسة ابتدائية (الصف 1 إلى 6)", "شارع المدرسة — الجانب الشرقي [م-ش1]", "طابق واحد من الطوب الأصفر، فناء بأرجوحة، غرفة ملحقة بالمديرة."] },
  { id: "del", n: "بيت عائلة ديلاني", k: "house", c: 130, r: 77, w: 14, h: 11, fl: 3, tp: "house3", dr: 0.45, dw: 1,
    st: { wc: "#b8432f", wp: "b", rc: "#7a2f25", tc: "#f1ead8", dc: "#3a2a24", flag: 1 },
    yd: [["lamp", -3, 1]],
    inf: ["بيت من ثلاثة طوابق [م-ش2]", "شارع المدرسة — الجانب الشرقي", "أحمر، وعلم أيرلندي صغير في الأمام."] },
  { id: "hut", n: "كوخ الخردة", k: "hut", c: 107, r: 22, w: 8, h: 7, fl: 1, tp: "hut1", dr: 0.4, dw: 1,
    st: { wc: "#7a6a55", wp: "s", rc: "#5a4d3d", tc: "#4a3d30", dc: "#3a2f26" },
    yd: [["crates", 2, 1], ["barrels", -2, 1]],
    inf: ["مخزن خشبي مهجور [ز2]", "آخر زقاق الجرس، قرب حائط الأمنيات", "فراش وأغطية في الداخل."] },
  { id: "tav", n: "حانة «الغراب الأعور»", k: "tavern", c: 96, r: 118, w: 16, h: 11, fl: 2, tp: "tavern2", dr: 0.3, dw: 2,
    st: { wc: "#3d2f2a", wp: "s", rc: "#2f2622", tc: "#b8a58c", dc: "#6a2f2a", nn: ["الغراب الأعور", "#ff3d3d"] },
    yd: [["barrels", 4, 1], ["barrels", 6, 2], ["table", -4, 1]],
    inf: ["حانة [ر1]", "تفتح 17:00 وتغلق 03:00", "آخر زقاق الغراب", "بار طويل من خشب داكن، ثماني كراسي عالية، لافتة نيون غراب أحمر."] },
  { id: "sta", n: "محطة القطار القديمة", k: "station", c: 8, r: 62, w: 14, h: 9, fl: 1, tp: "station1", dr: 0.4, dw: 2,
    st: { wc: "#8a7a60", wp: "s", rc: "#6a4f3a", tc: "#e0d4b8", dc: "#4a3a2c", sg: ["محطة ثورنفيلد", "#5a4a3a", "#e0d4b8"], shop: 1 },
    yd: [["bench", 4, 1], ["bench", 7, 1]],
    inf: ["محطة مهجورة [س]", "شارع السكة — الجانب الغربي بجوار السكة المهجورة", "قاعة مقاعد خشبية، شباك تذاكر مكسور، وغرفة المراقب."] },
  { id: "r1", n: "بيت بريا ناير", k: "house", c: 31, r: 12, w: 14, h: 10, fl: 2, tp: "house2", dr: 0.45, dw: 1,
    st: { wc: "#d9958a", wp: "b", rc: "#8a4a3a", tc: "#f4f0e6", dc: "#25406a" },
    yd: [["basil", 3, 1], ["basil", -3, 1]],
    inf: ["بيت من طابقين [س1]", "شارع السكة — الجانب الشرقي", "طوب أحمر فاتح، باب أزرق داكن، أحواض ريحان وياسمين."] },
  { id: "r2", n: "بيت أوسوالد", k: "house", c: 31, r: 26, w: 14, h: 9, fl: 1, tp: "house1b", dr: 0.45, dw: 1,
    st: { wc: "#8a8f94", wp: "k", rc: "#5f666d", tc: "#e8ece8", dc: "#9ab89a", narrow: 1 },
    yd: [["lamp", 3, 1]],
    inf: ["بيت حجري من طابق واحد [س2]", "شارع السكة — الجانب الشرقي", "حجر رمادي، نوافذ ضيقة، باب أخضر باهت، وغرفة عمل بمجهر قديم."] },
  { id: "r3", n: "بيت ماري-كلير ديبوا", k: "house", c: 31, r: 38, w: 14, h: 10, fl: 2, tp: "house2", dr: 0.45, dw: 1,
    st: { wc: "#7f95aa", wp: "s", rc: "#7a5a4a", tc: "#f1f1ee", dc: "#4a5f7a" },
    yd: [["fence", -5, 2, 22]],
    inf: ["بيت من طابقين [س3]", "شارع السكة — الجانب الشرقي", "أزرق رمادي بسقف قرميدي، شجرتا تفاح وسياج خشبي منخفض."] },
  { id: "r4", n: "بيت بيتر كوالسكي", k: "house", c: 31, r: 64, w: 14, h: 9, fl: 1, tp: "house1", dr: 0.45, dw: 1,
    st: { wc: "#8a6246", wp: "b", rc: "#5a4030", tc: "#f1ead8", dc: "#4a3a2c" },
    yd: [["bench", 3, 1], ["bike", 6, 2]],
    inf: ["بيت من طابق واحد [س4]", "شارع السكة — الجانب الشرقي", "طوب بني، مقعد خشبي ودراجة قديمة."] },
  { id: "r5", n: "بيت لوكاس وتوماس", k: "house", c: 31, r: 78, w: 14, h: 10, fl: 2, tp: "house2", dr: 0.45, dw: 1,
    st: { wc: "#efe6cf", wp: "p", rc: "#7a7f86", tc: "#ffffff", dc: "#5a8a6a", bal: 1, vine: 1 },
    yd: [["flowers", 3, 1]],
    inf: ["بيت من طابقين [س5]", "شارع السكة — الجانب الشرقي", "لون عاجي وسقف رمادي، شرفة صغيرة ونباتات متسلقة عند المدخل."] },
  { id: "sut", n: "بيت برنارد سوتر", k: "house", c: 48, r: 90, w: 14, h: 10, fl: 2, tp: "house2", dr: 0.45, dw: 1,
    st: { wc: "#4a3a35", wp: "b", rc: "#3a2f2c", tc: "#c8b8a0", dc: "#2a2220" },
    yd: [["chairs", 3, 0], ["coal", -3, 0]],
    inf: ["بيت قديم من طابقين", "شارع الفحم — الجهة الشمالية", "طوب داكن، شرفة بكراسي، أكياس فحم."] },
  { id: "dot", n: "بيت دوت", k: "house", c: 106, r: 90, w: 14, h: 10, fl: 1, tp: null, cm: "dot", dr: 0.45, dw: 1,
    st: { wc: "#f0c4d0", wp: "p", rc: "#8a5a68", tc: "#ffffff", dc: "#c46a8a", curt: 1 },
    yd: [["roses", 3, 0], ["roses", -3, 0]],
    inf: ["بيت وردي من طابقين", "شارع الفحم — الجهة الشمالية", "وردي باهت بحديقة ورد شديدة الترتيب وستائر دانتيل."] },
  { id: "hor", n: "بيت عائلة هورتون", k: "house", c: 64, r: 110, w: 14, h: 10, fl: 2, tp: "house2", dr: 0.45, dw: 1,
    st: { wc: "#9a9ea3", wp: "s", rc: "#4a5560", tc: "#f1f1ee", dc: "#3a6aa8" },
    yd: [["lamp", -3, 1]],
    inf: ["بيت من طابقين", "شارع الفحم — الجهة الجنوبية", "رمادي، باب أزرق."] }
];

// ---------- القوالب (الواجهة الأمامية = الأسفل، ثم تُدار حسب اتجاه الباب) ----------
function VV(s, a, b) { return ["v", s, a, b]; }
function HH(s, a, b) { return ["h", s, a, b]; }
function fam2(W, Hh, lw, g, ups) {
  var iw = W - 2, ih = Hh - 2, st = ih - 6, rw = iw - lw - 1, rt = Math.round((ih - 1) * 0.45);
  var f = [VV(lw, HH(st, g[0], "stairs"), g[2] ? HH(rt, g[1], g[2]) : g[1])];
  ups.forEach(function (u) {
    var rooms = u[2] ? VV(Math.floor((rw - 1) / 2), u[1], u[2]) : u[1];
    f.push(VV(lw, HH(st, u[0], "stairs"), HH(3, "corridor", rooms)));
  });
  return { W: W, H: Hh, f: f, dx: lw + 3, dw: 1 };
}
function fam1(W, Hh, t, bt) {
  var iw = W - 2, ih = Hh - 2, th = Math.round(ih * 0.45), a = Math.round(iw * 0.38), b = Math.round(iw * 0.2);
  return { W: W, H: Hh, f: [HH(th, VV(a, t[0], VV(b, t[1], t[2])), VV(Math.round(iw * 0.5), bt[0], bt[1]))], dx: 4, dw: 1 };
}
var TP = {
  g1: { W: 22, H: 20, dx: 13, dw: 2, ext: [[0, 16]], f: [
    VV(6, HH(12, "storage", "stairs"), "shop"),
    VV(6, HH(8, "kitchen", HH(3, "bath", "stairs")), HH(9, VV(6, "bed:kparents", "bed:luka"), HH(2, "corridor", "living"))) ] },
  g4: { W: 22, H: 20, dx: 12, dw: 2, f: [
    VV(6, HH(12, "kitchen", "stairs"), HH(4, "storage", "cafe")),
    VV(6, HH(12, "bath", "stairs"), HH(9, VV(6, "bed:samira", "bed:yusuf"), "living")) ] },
  // مستشفى الرحمة حسب مخطط ستيفن (v252). الباب الرئيسي ثابت مكانه، والممر ستة أمتار منها متر لشريط المقاعد. y = 21 هي واجهة الشارع (الغرب)، وx = 25 هي الواجهة الجنوبية
  //   own: كل الأبواب والنوافذ بالقائمة وحدها. gap: فتحة بلا باب. roofW: السطح بإحداثيات المبنى بعد تدويره، last آخر صف يُمشى عليه، وhut غرفة الدرج [x، y، عرض، عمق، باب x، باب y]
  s1: { W: 26, H: 22, dx: 7, dw: 2, own: 1, gap: [[[10, 14, 4, 1]], []],
    doors: [[[3, 14], [4, 14], [6, 17], [6, 18], [18, 14], [19, 14], [22, 14], [4, 10], [5, 10], [11, 10], [15, 10], [22, 10], [9, 7]], [[4, 10], [13, 10], [21, 10], [5, 14], [6, 14], [16, 14], [17, 14], [22, 14], [12, 17], [12, 18]]],
    wins: [[[2, 0, 2, 1], [6, 0, 2, 1], [11, 0, 1, 1], [16, 0, 2, 1], [22, 0, 2, 1], [2, 21, 2, 1], [11, 21, 3, 1], [18, 21, 2, 1], [0, 3, 1, 2], [0, 17, 1, 2], [25, 6, 1, 2], [25, 18, 1, 2]],
      [[3, 0, 2, 1], [12, 0, 2, 1], [21, 0, 1, 1], [3, 21, 2, 1], [7, 21, 2, 1], [15, 21, 2, 1], [0, 3, 1, 2], [0, 17, 1, 2], [25, 6, 1, 2], [25, 18, 1, 2]]],
    roofW: { last: 19, hut: [1, 16, 6, 3, 7, 18] }, f: [
    HH(9, VV(8, "ward", VV(3, "bath:hs_wc", VV(6, "clinic", "office:hs_doc"))), HH(3, "corridor", VV(5, "pharmacy", VV(9, "reception", VV(4, "storage:hs_ster", "stairs"))))),
    HH(9, VV(8, "bed:ingrid", VV(8, "bed:bao", "bath")), HH(3, "corridor", VV(11, "living", VV(8, "kitchen", "stairs")))) ] },
  s2: { W: 20, H: 16, dx: 8, dw: 2, f: [HH(6, VV(5, "storage", VV(6, "kitchen", "bath")), "shop")] },
  s5: { W: 22, H: 18, dx: 12, dw: 2, f: [
    VV(6, HH(9, "storage", "stairs"), "shop"),
    VV(6, HH(9, "bath", "stairs"), HH(8, VV(6, "bed:dez", "bed:leia"), VV(6, "kitchen", "living"))) ] },
  // ثانوية الصفصاف حسب رسمة ستيفن: العرض 12|5|7|8، والعمق 10|ممر 5|7، والمدخل من تحت
  hs: { W: 34, H: 24, dx: 14, dw: 2, roofAccess: 1, hut: [1, 11, 7, 5, 8, 13], roofRows: 18,
    winN: [null, [6, 7, 14, 15, 22, 23, 30, 31]], open: [[4, 11, 1, 5], [13, 16, 4, 1]], shut: [[1, 10, 11, 1], [12, 1, 1, 9], [19, 10, 6, 1], [26, 10, 7, 1], [25, 16, 8, 1], [18, 16, 6, 1]], moved: [[12, 19]], doors: [[[12, 2], [21, 10], [26, 10], [26, 16], [12, 17]], [[7, 10], [12, 10], [20, 10], [25, 10], [5, 16], [9, 16], [15, 16], [22, 16], [26, 13]]], f: [
HH(9, VV(11, "pool", VV(5, "changing", VV(6, "library", "hall:cafeteria"))), HH(5, VV(3, "stairs", VV(22, "corridor", "clinic:nurse")), VV(5, "bath:boys", VV(5, "bath:girls", VV(4, "corridor", VV(6, "reception:secretary", "office:principal")))))),
    HH(9, VV(7, "class:g11", VV(7, "class:g8", VV(7, "class:g12", "class:g10"))), VV(25, HH(5, VV(3, "stairs", "corridor"), VV(5, "lab", VV(5, "class:art", VV(6, "class:g7", "class:g9")))), "hall:gym")) ] },
  nei: { W: 22, H: 14, dx: 14, dw: 2, f: [HH(4, VV(8, "bed:pearl", VV(5, "bath", "storage")), VV(6, "kitchen", "hall"))] },
  ele: { W: 24, H: 16, dx: 11, dw: 2, f: [HH(6, VV(4, "bath", VV(6, "bed:odette", VV(5, "office", "storage"))), VV(8, "class", VV(5, "hall", "class")))] },
  tav: { W: 24, H: 18, dx: 11, dw: 2, f: [
    VV(7, HH(8, "kitchen", "stairs"), HH(4, "storage", "bar")),
    VV(7, HH(8, "bath", "stairs"), HH(7, VV(6, "bed:vic", "bed:lola"), "corridor")) ] },
  sta: { W: 22, H: 14, dx: 9, dw: 2, f: [HH(5, VV(8, "bed:keeper", "storage"), "stationhall")] },
  hut: { W: 10, H: 8, dx: 4, dw: 1, f: ["bed:kit"] },
  g3: fam2(20, 18, 6, ["bed:kj", "kitchen", "living"], [["bath", "bed:parents", "terrace"]]),
  g5: fam2(18, 16, 5, ["bed:helga", "kitchen", "living"], [["bath", "bed:anselm", "study"]]),
  s3: fam2(20, 18, 6, ["bed:ruth", "kitchen", "living"], [["bath", "bed:elias", "bed:wren"]]),
  yam: fam2(20, 18, 6, ["bed:aiko", "kitchen", "living"], [["bath", "bed:ryo", "room"]]),
  ade: fam2(20, 18, 6, ["bed:parents", "kitchen", "living"], [["bath", "bed:kemi", "terrace"]]),
  jul: fam2(20, 18, 6, ["kitchen", "study", "living"], [["bath", "bed:julian", "bed:hanna"]]),
  del: fam2(20, 18, 6, ["kitchen", "dining", "living"], [["bath", "bed:parents", "bed"], ["bed", "bed:maeve", "bath"]]),
  hor: fam2(20, 18, 6, ["bath", "kitchen", "living"], [["bed:gabe", "bed:ray", "bed:billie"]]),
  sut: fam2(18, 16, 5, ["kitchen", "storage", "living"], [["bath", "bed:sut", "room"]]),
  dot: fam2(18, 16, 5, ["kitchen", "room", "living"], [["bath", "bed:dot", "room"]]),
  r1: fam2(18, 16, 5, ["kitchen", "living", null], [["bath", "bed:bed", "study"]]),
  r3: fam2(18, 16, 5, ["kitchen", "living", null], [["bath", "bed:bed", "study"]]),
  r5: fam2(18, 16, 5, ["kitchen", "living", null], [["bath", "bed:bed", "study"]]),
  r2: fam1(18, 14, ["kitchen", "bath", "bed:bed"], ["living", "study"]),
  r4: fam1(18, 14, ["kitchen", "bath", "bed:bed"], ["living", "room"])
};
// ---------- مخططات البيوت الجديدة (أشكال مو كلها مستطيلة) ----------
//   كل حرف = غرفة. ثابتة: H ممر/مدخل، L صالة، K مطبخ، B حمام، Z درج (S = خانات الدرج).
//   # جدار، w نافذة، d باب داخلي، D الباب الرئيسي، فراغ = خارج البيت. الواجهة الأمامية = الأسفل.
//   كل غرفة تفتح على الممر أو الصالة (ما في أحد يمر من الحمام أو غرفة نوم عشان يوصل لغيرها).
var PLD = {
  D1: [
    [
      "###ww##ww#######ww##",
      "#KKKKKKKKK#HHH#AAAA#",
      "#KKKKKKKKK#HHH#AAAAw",
      "#KKKKKKKKKdHHHdAAAAw",
      "#KKKKKKKKK#HHH#AAAA#",
      "#KKKKKKKKK#HHH#AAAA#",
      "###########HHH######",
      "#LLLLLLLLL#HHHdBBBBw",
      "#LLLLLLLLL#HHH#BBBB#",
      "wLLLLLLLLLdHHH######",
      "wLLLLLLLLL#HHHZZZSS#",
      "#LLLLLLLLL#HHHZZZSS#",
      "#LLLLLLLLL##DD######",
      "wLLLLLLLLL#         ",
      "wLLLLLLLLLw         ",
      "#LLLLLLLLLw         ",
      "#LLLLLLLLL#         ",
      "###ww##ww##         "],
    [
      "###ww##ww#######ww##",
      "#PPPPPPPPP#HHH#AAAA#",
      "#PPPPPPPPP#HHH#AAAAw",
      "#PPPPPPPPPdHHHdAAAAw",
      "#PPPPPPPPP#HHH#AAAA#",
      "#PPPPPPPPP#HHH#AAAA#",
      "###########HHH######",
      "#QQQQQQQQQ#HHHdBBBBw",
      "#QQQQQQQQQ#HHH#BBBB#",
      "wQQQQQQQQQdHHH######",
      "wQQQQQQQQQ#HHHZZZSS#",
      "#QQQQQQQQQ#HHHZZZSS#",
      "#QQQQQQQQQ##w#######",
      "wQQQQQQQQQ#         ",
      "wQQQQQQQQQw         ",
      "#QQQQQQQQQw         ",
      "#QQQQQQQQQ#         ",
      "###ww##ww##         "]
  ],
  D2: [
    [
      "     ###ww#w###     ",
      "     #KKKKKKKK#     ",
      "     wKKKKKKKKw     ",
      "     wKKKKKKKKw     ",
      "     #KKKKKKKK#     ",
      "     #KKKKKKKK#     ",
      "##ww#####d######ww##",
      "#LLLLLL#HHHHZZZZZSS#",
      "#LLLLLL#HHHHZZZZZSS#",
      "wLLLLLL#HHHH########",
      "wLLLLLLLHHHH#BBBBBB#",
      "#LLLLLLLHHHHdBBBBBBw",
      "#LLLLLLLHHHH#BBBBBB#",
      "wLLLLLL#HHHH########",
      "wLLLLLL#HHHH#AAAAAAw",
      "#LLLLLL#HHHHdAAAAAAw",
      "#LLLLLL#HHHH#AAAAAA#",
      "##ww#w###DD###ww#w##"],
    [
      "     ###ww#w###     ",
      "     #PPPPPPPP#     ",
      "     wPPPPPPPPw     ",
      "     wPPPPPPPPw     ",
      "     #PPPPPPPP#     ",
      "     #PPPPPPPP#     ",
      "##ww#####d######ww##",
      "#QQQQQQ#HHHHZZZZZSS#",
      "#QQQQQQ#HHHHZZZZZSS#",
      "wQQQQQQ#HHHH########",
      "wQQQQQQ#HHHH#BBBBBB#",
      "#QQQQQQdHHHHdBBBBBBw",
      "#QQQQQQ#HHHH#BBBBBB#",
      "wQQQQQQ#HHHH########",
      "wQQQQQQ#HHHH#AAAAAAw",
      "#QQQQQQ#HHHHdAAAAAAw",
      "#QQQQQQ#HHHH#AAAAAA#",
      "##ww#w###ww###ww#w##"]
  ],
  D3: [
    [
      "##ww####ww####ww##",
      "#LLLL#KKKKKK#AAAA#",
      "#LLLL#KKKKKK#AAAAw",
      "wLLLL###d####AAAAw",
      "wLLLL#HHHHHH#AAAA#",
      "#LLLL#HHHHHHdAAAA#",
      "#LLLLLHHHHHH#AAAA#",
      "#LLLLLHHHHHH######",
      "#LLLLLHHHHHHZZZSS#",
      "#LLLL#HHHHHHZZZSS#",
      "wLLLL###DD####d###",
      "wLLLL#      #CCCC#",
      "#LLLLw      wCCCCw",
      "#LLLLw      #CCCC#",
      "#LLLL#      #CCCC#",
      "##ww##      ##ww##"],
    [
      "##ww####ww####ww##",
      "#PPPP#TTTTTT#AAAA#",
      "#PPPP#TTTTTT#AAAAw",
      "wPPPP###d####AAAAw",
      "wPPPP#HHHHHH#AAAA#",
      "#PPPPdHHHHHHdAAAA#",
      "#PPPP#HHHHHH#AAAA#",
      "######HHHHHH######",
      "#QQQQ#HHHHHHZZZSS#",
      "#QQQQdHHHHHHZZZSS#",
      "wQQQQ###ww####d###",
      "wQQQQ#      #CCCC#",
      "#QQQQw      wCCCCw",
      "#QQQQw      #CCCC#",
      "#QQQQ#      #CCCC#",
      "##ww##      ##ww##"]
  ],
  D4: [
    [
      "   ##ww####ww##   ",
      "   #KKKKK#BBBB#   ",
      "   wKKKKK#BBBBw   ",
      "   #KKKKK#BBBB#   ",
      "   #KKKKK#BBBB#   ",
      "##w####d##d####ww#",
      "#LLLLL#HHHH#AAAAA#",
      "#LLLLL#HHHHdAAAAAw",
      "wLLLLLLHHHH#AAAAAw",
      "wLLLLLLHHHH#AAAAA#",
      "#LLLLLLHHHH#######",
      "#LLLLL#HHHHdCCCCC#",
      "#LLLLL#HHHH#CCCCCw",
      "##ww####DD####ww##"]
  ],
  D5: [
    [
      "    ###ww#w###    ",
      "    #KKKKKKKK#    ",
      "    wKKKKKKKKw    ",
      "    #KKKKKKKK#    ",
      "    #KKKKKKKK#    ",
      "#ww#####d######ww#",
      "#LLLLL#HHHHZZZZSS#",
      "#LLLLL#HHHHZZZZSS#",
      "wLLLLL#HHHH#######",
      "wLLLLLLHHHH#BBBBB#",
      "#LLLLLLHHHHdBBBBBw",
      "#LLLLLLHHHH#######",
      "wLLLLL#HHHH#AAAAA#",
      "#LLLLL#HHHHdAAAAAw",
      "#LLLLL#HHHH#AAAAA#",
      "##ww####DD###ww###"],
    [
      "    ###ww#w###    ",
      "    #PPPPPPPP#    ",
      "    wPPPPPPPPw    ",
      "    #PPPPPPPP#    ",
      "    #PPPPPPPP#    ",
      "#ww#####d######ww#",
      "#QQQQQ#HHHHZZZZSS#",
      "#QQQQQ#HHHHZZZZSS#",
      "wQQQQQ#HHHH#######",
      "wQQQQQ#HHHH#BBBBB#",
      "#QQQQQdHHHHdBBBBBw",
      "#QQQQQ#HHHH#######",
      "wQQQQQ#HHHH#AAAAA#",
      "#QQQQQ#HHHHdAAAAAw",
      "#QQQQQ#HHHH#AAAAA#",
      "##ww####ww###ww###"]
  ]
};
// لكل بيت: التصميم، مرآة أو لا، ومعنى الحروف الباقية لكل دور
var PLB = {
  g3: { d: "D1", m: 0, R: [{ A: "bed:kj" }, { P: "bed:parents", Q: "terrace", A: "room" }] },
  yam: { d: "D1", m: 1, R: [{ A: "bed:aiko" }, { P: "bed:ryo", Q: "room", A: "study" }] },
  ade: { d: "D2", m: 0, R: [{ A: "bed:parents" }, { P: "bed:kemi", Q: "terrace", A: "room" }] },
  s3: { d: "D2", m: 1, R: [{ A: "bed:ruth" }, { P: "bed:elias", Q: "bed:wren", A: "study" }] },
  jul: { d: "D1", m: 0, R: [{ A: "study" }, { P: "bed:julian", Q: "bed:hanna", A: "room" }] },
  del: { d: "D2", m: 0, f: [0, 1, 1], R: [{ A: "dining" }, { P: "bed:parents", Q: "bed", A: "study" }, { P: "bed:maeve", Q: "room", A: "storage" }] },
  hor: { d: "D1", m: 1, R: [{ A: "room" }, { P: "bed:gabe", Q: "bed:ray", A: "bed:billie" }] },
  g5: { d: "D3", m: 0, R: [{ A: "bed:helga", C: "bath" }, { P: "bed:anselm", Q: "study", T: "bath", A: "room", C: "storage" }] },
  sut: { d: "D5", m: 1, R: [{ A: "storage" }, { P: "bed:sut", Q: "room", A: "study" }] },
  r1: { d: "D5", m: 0, R: [{ A: "study" }, { P: "bed:bed", Q: "room", A: "room" }] },
  r3: { d: "D3", m: 1, R: [{ A: "bed:bed", C: "bath" }, { P: "study", Q: "room", T: "bath", A: "room", C: "storage" }] },
  r5: { d: "D5", m: 1, R: [{ A: "study" }, { P: "bed:bed", Q: "room", A: "room" }] },
  r2: { d: "D4", m: 0, R: [{ A: "bed:bed", C: "study" }] },
  r4: { d: "D4", m: 1, R: [{ A: "bed:bed", C: "room" }] }
};
var PLFIX = { H: "corridor", L: "living", K: "kitchen", B: "bath", Z: "stairs" };
// يحوّل تصميم الحروف إلى دور (m, ri, leaves) مثل carve()
function planFloor(rows, R, mir) {
  if (mir) rows = rows.map(function (r) { return r.split("").reverse().join(""); });
  var Hh = rows.length, W = rows[0].length, m = [], ri = new Int16Array(W * Hh).fill(-1), idx = {}, leaves = [], r, c;
  for (r = 0; r < Hh; r++) {
    m.push([]);
    for (c = 0; c < W; c++) {
      var ch = rows[r].charAt(c), L = ch == "S" ? "Z" : ch;
      if ("# wdD".indexOf(ch) >= 0) { m[r].push(ch); continue; }
      m[r].push(ch == "S" ? "S" : ".");
      if (idx[L] == null) { var k = tok(R[L] || PLFIX[L] || "room"); idx[L] = leaves.length; leaves.push({ x: c, y: r, w: 1, h: 1, x1: c, y1: r, t: k.t, k: k.k }); }
      var lf = leaves[idx[L]]; lf.x = Math.min(lf.x, c); lf.y = Math.min(lf.y, r); lf.x1 = Math.max(lf.x1, c); lf.y1 = Math.max(lf.y1, r);
      ri[r * W + c] = idx[L];
    }
  }
  leaves.forEach(function (l) { l.w = l.x1 - l.x + 1; l.h = l.y1 - l.y + 1; delete l.x1; delete l.y1; });
  return { m: m, ri: ri, leaves: leaves, W: W, H: Hh };
}
// يقسم شكل البيت (الخانات غير الفارغة) إلى مستطيلات: كل صفوف متتالية بنفس المقاطع = مستطيل
function shapeRects(rows) {
  var out = [], open = {}, r, c;
  for (r = 0; r <= rows.length; r++) {
    var runs = [], line = rows[r] || "";
    for (c = 0; c < line.length; c++) if (line.charAt(c) != " ") { var a = c; while (c < line.length && line.charAt(c) != " ") c++; runs.push(a + ":" + (c - a)); c--; }
    var nxt = {};
    runs.forEach(function (k) { nxt[k] = open[k] || { x: +k.split(":")[0], y: r, w: +k.split(":")[1], h: 0 }; nxt[k].h++; });
    Object.keys(open).forEach(function (k) { if (!nxt[k]) out.push(open[k]); });
    open = nxt;
  }
  return out.map(function (q) { return [q.x, q.y, q.w, q.h]; });
}
// بيت نجيم: مخطط مرسوم يدويًا (من رسم ستيفن). w = نافذة، S = درج، D = الباب الرئيسي
var CM = {
  // محل الزهور «ورد الرصيف» (مخطط مرسوم يدويًا): أرضي: المحل وغرفة التنسيق ومدخل البيت بدرجه اللولبي ومخزن البذور. الأول: المطبخ وغرفة التجفيف والمعيشة وغرفتا بيب وروزاليند والحمام. الباب الرئيسي شرقًا كما كان.
  g2: {
    f: [
      ["#wwwww##www##www##", "w.....#..........#", "w.....#..........#", "w.....d..........w", "w.....#..........w", "w.....#..........w", "#######..........w", "#.SS..#..........#", "#SSSS.#..........#", "#SSSS.d..........D", "w.SS..d..........D", "w.....#..........#", "#.....#..........#", "########.........w", "#......#.........w", "w......#.........w", "w......d.........w", "#......#.........#", "#......#.........#", "#####ww#######ww##"],
      ["##www###www##www##", "#.....#..........#", "w.....#..........w", "w.....d..........w", "#.....#..........#", "#.....#..........#", "########..########", "#.SS.............#", "#SSSS............#", "wSSSS............w", "w.SS.............w", "#................w", "#................#", "###d####d####d####", "#.....#....#.....#", "w.....#....#.....w", "w.....#....#.....w", "#.....#....#.....#", "#.....#....#.....#", "##ww##########ww##"]
    ],
    leaves: [
      [{ x: 7, y: 1, w: 10, h: 12, t: "shop", k: "wr_shop" }, { x: 8, y: 13, w: 9, h: 6, t: "shop", k: "wr_shop", nl: 1 }, { x: 1, y: 1, w: 5, h: 5, t: "storage", k: "wr_work" }, { x: 1, y: 7, w: 5, h: 6, t: "corridor", k: "wr_hall" }, { x: 1, y: 14, w: 6, h: 5, t: "storage", k: "wr_seed" }],
      [{ x: 7, y: 1, w: 10, h: 5, t: "kitchen", k: "wr_kit" }, { x: 1, y: 1, w: 5, h: 5, t: "storage", k: "wr_dry" }, { x: 1, y: 7, w: 16, h: 6, t: "living", k: "wr_liv" }, { x: 1, y: 14, w: 5, h: 5, t: "bed", k: "pip" }, { x: 7, y: 14, w: 4, h: 5, t: "bath", k: "wr_bath" }, { x: 12, y: 14, w: 5, h: 5, t: "bed", k: "rosalind" }]
    ],
    main: [[17, 9], [17, 10]]
  },
  s4: {
    f: [
      ["       #########", "       #.......#", "       #.......#", "       #.......#", "       w.......#", "       w.......#", "       w.......#", "       #.......#", "       #.......#",
       "########..######", "#.....#.......S#", "#.....d.......S#", "#.....#.......S#", "#######........#", "#..............#", "#..............#", "w..............#", "w..............#",
       "w..............#", "w..............#", "w..............#", "#..............#", "##wwww##wwwwwDD#"],
      ["       #########", "       #.......#", "       #.......#", "       w.......#", "       w.......#", "       w.......#", "       w.......#", "       #.......#", "       #.......#",
       "########d#######", "w......#..SSSSS#", "w......#......S#", "w......d......S#", "#......#.......#", "########d#######", "#..............#", "#..............#", "#..............#",
       "w......#.......#", "w......#.......#", "w......#.......#", "#......#.......#", "###www####wwww##"]
    ],
    leaves: [
      [{ x: 8, y: 1, w: 7, h: 9, t: "kitchen", k: "kitchen" }, { x: 1, y: 10, w: 5, h: 3, t: "bath", k: "gbath" }, { x: 6, y: 10, w: 9, h: 4, t: "stairs", k: "hall" }, { x: 1, y: 14, w: 14, h: 8, t: "living", k: "living" }],
      [{ x: 8, y: 1, w: 7, h: 9, t: "bed", k: "bro" }, { x: 1, y: 10, w: 6, h: 4, t: "bed", k: "nadine" }, { x: 8, y: 10, w: 7, h: 4, t: "corridor", k: "corr1" }, { x: 1, y: 15, w: 14, h: 7, t: "bed", k: "parents" }]
    ],
    main: [[13, 22], [14, 22]],
    sh: [[7, 0, 9, 9], [0, 9, 16, 14]], wing: { x: 7, w: 9, h: 9 }
  },
// بيت عائلة ديميتري + السوبر ماركت (مخطط مرسوم يدويًا: أرضي + أول) ، الباب الرئيسي شرقًا.
// الأول: مطبخ مفتوح على الصالة بعرض البيت، وممر ضيق جنوبه تفتح عليه الغرفتان والحمام، وبئر الدرج في صالة الدرج وحدها
  g1: {
    f: [
      ["###www######www###", "#................#", "#................#", "#................D", "#................D", "#................#", "#................w", "#................w", "#................w", "#................w", "######...........w", "w....d...........w", "w....#...........w", "#######d#######..#", "#.........#..SS..w", "#.........#......w", "#.........#......w", "###############DD#"],
      ["##################", "#................#", "#................w", "#................w", "w................w", "w................#", "#................#", "########..########", "#......#..#......#", "w......d..#......w", "w......#..#......w", "#......#..d......#", "#......#..#......#", "########..########", "#......#...SSSS..#", "#......d.........#", "#......#.........#", "##################"]
    ],
    leaves: [
      [{"x": 1, "y": 1, "w": 5, "h": 9, "t": "shop", "k": "store", "nl": 1}, {"x": 6, "y": 1, "w": 11, "h": 12, "t": "shop", "k": "store"}, {"x": 1, "y": 11, "w": 4, "h": 2, "t": "bath", "k": "pubbath"}, {"x": 1, "y": 14, "w": 9, "h": 3, "t": "storage", "k": ""}, {"x": 11, "y": 14, "w": 6, "h": 3, "t": "stairs", "k": ""}],
      [{"x": 1, "y": 1, "w": 7, "h": 6, "t": "kitchen", "k": "kkit"}, {"x": 8, "y": 1, "w": 9, "h": 6, "t": "living", "k": "kliv"}, {"x": 8, "y": 7, "w": 2, "h": 7, "t": "corridor", "k": "kcorr"}, {"x": 8, "y": 14, "w": 9, "h": 3, "t": "corridor", "k": "kland"}, {"x": 1, "y": 8, "w": 6, "h": 5, "t": "bed", "k": "kparents"}, {"x": 11, "y": 8, "w": 6, "h": 5, "t": "bed", "k": "luka"}, {"x": 1, "y": 14, "w": 6, "h": 3, "t": "bath", "k": "fambath"}]
    ],
    main: [[17, 3], [17, 4]]
  },
// بيت دوت (دور واحد + حديقة الورد بسور)
  dot: {
    f: [
      ["    ########    ", "    w......#    ", "    w......#    ", "    #......#    ", "#####......#    ", "w...#......#    ", "w...#dd#####ffff", "#...d......#...f", "#####......d...f", "#...#......w...f", "#...d......wff.f", "#...#......#    ", "#www##D#####    "]
    ],
    leaves: [
      [{"x": 5, "y": 1, "w": 6, "h": 5, "t": "kitchen", "k": ""}, {"x": 1, "y": 5, "w": 3, "h": 3, "t": "bath", "k": ""}, {"x": 1, "y": 9, "w": 3, "h": 3, "t": "bed", "k": "dot"}, {"x": 5, "y": 7, "w": 6, "h": 5, "t": "living", "k": ""}, {"x": 12, "y": 7, "w": 3, "h": 4, "t": "garden", "k": ""}]
    ],
    main: [[6, 12]],
    sh: [[4, 0, 8, 7], [0, 4, 12, 9], [11, 6, 5, 5]], wing: {"x": 4, "w": 8, "h": 7}, rw: 12
  }
};

// ---------- أماكن المباني واتجاه أبوابها (حسب اللوربوك) ----------
// face: الجهة التي يطل عليها الباب الرئيسي
var LAY = {
  g1: { c: 76, r: 12, face: "E" }, g2: { c: 78, r: 37, face: "E" }, g3: { c: 78, r: 60, face: "E" }, g4: { c: 76, r: 97, face: "E" }, g5: { c: 80, r: 148, face: "E" },
  s1: { c: 111, r: 12, face: "W" }, s2: { c: 111, r: 41, face: "W" }, s3: { c: 111, r: 64, face: "W" }, s4: { c: 111, r: 97, face: "S" }, s5: { c: 111, r: 123, face: "W" },
  yam: { c: 54, r: 66, face: "S" }, ade: { c: 54, r: 96, face: "N" }, hs: { c: 132, r: 60, face: "S" }, jul: { c: 134, r: 96, face: "N" },
  nei: { c: 154, r: 116, face: "E" }, ele: { c: 180, r: 97, face: "W" }, del: { c: 180, r: 124, face: "W" },
  hut: { c: 132, r: 40, face: "S" }, tav: { c: 109, r: 202, face: "N" }, sta: { c: 9, r: 97, face: "E" },
  r1: { c: 36, r: 12, face: "W" }, r2: { c: 36, r: 33, face: "W" }, r3: { c: 36, r: 54, face: "W" }, r4: { c: 36, r: 97, face: "W" }, r5: { c: 36, r: 118, face: "W" },
  sut: { c: 54, r: 150, face: "S" }, dot: { c: 140, r: 150, face: "S" }, hor: { c: 76, r: 179, face: "N" }
};
var BID = {};
BD.forEach(function (b, bi) {
  BID[b.id] = b; b.i = bi;
  var L = LAY[b.id]; b.c = L.c; b.r = L.r; b.face = L.face;
  b.img = []; b.ext = null;
});
["s1", "hs", "ele", "nei", "sta"].forEach(function (id) { delete BID[id].st.shop; });

var STREETS = [
  { id: "bread", n: "شارع الخبز", c: 99, r: 8, w: 9, h: 214, dash: 1, d: ["الشارع الرئيسي: من بوابة الصدأ شمالًا إلى النهر جنوبًا.", "الأسفلت متشقق والأرصفة مكسورة والأعمدة القديمة ينقطع نورها."] },
  { id: "willow", n: "شارع الصفصاف", c: 26, r: 86, w: 171, h: 8, dash: 1, d: ["شارع أفقي يقطع شارع الخبز عند الجرس.", "فيه ثلاث شجرات صفصاف باقية."] },
  { id: "coal", n: "شارع الفحم", c: 26, r: 168, w: 171, h: 8, dash: 1, d: ["شارع أفقي في الثلث الجنوبي قرب النهر."] },
  { id: "school", n: "شارع المدرسة", c: 170, r: 12, w: 7, h: 164, d: ["شارع طولي في الشرق، موازٍ لشارع الخبز."] },
  { id: "rail", n: "شارع السكة", c: 26, r: 12, w: 7, h: 156, d: ["شارع طولي في الغرب، بيوته على جانبه الشرقي.", "جانبه الغربي هو السكة المهجورة."] },
  { id: "raven", n: "زقاق الغراب", c: 120, r: 176, w: 3, h: 26, alley: 1, d: ["زقاق ضيق مظلم يخرج من شارع الفحم جنوبًا نحو النهر.", "في آخره حانة الغراب الأعور."] },
  { id: "bell", n: "زقاق الجرس", c: 130, r: 48, w: 40, h: 3, alley: 1, d: ["زقاق خلف المخبز بين شارع الخبز وشارع المدرسة.", "عليه حائط الأمنيات."] }
];
var RIVER_S = 2240, GATE_X = 1035;
var FIELD = { x: 1110, y: 1480, w: 200, h: 160 };
var LM = [
  { id: "bell", x: 1035, y: 888, r: 24, t: "الجرس النحاسي", l: ["جرس من النحاس معلّق بين عمودين حديديين، على جزيرة دائرية وسط التقاطع.", "يُقرع كل يوم الساعة 18:00 مساءً: إعلان نهاية يوم العمل في المدينة.", "يمكن قرعه بشدّ حبله، بزر «دقّ الجرس» عند الاقتراب منه.", "تقاطع شارع الخبز وشارع الصفصاف"] },
  { id: "gate", x: GATE_X, y: 95, r: 50, t: "قوس بوابة الصدأ", l: ["قوس حديدي صدئ مكتوب عليه «أهلًا بكم في ثورنفيلد»،", "وقد سقط حرف الألف من أول كلمة فصارت «هلًا».", "آخر محطة للحافلة رقم 9 عند البوابة."] },
  { id: "bridge", x: GATE_X, y: 62, r: 40, t: "جسر الحديد", l: ["جسر حديدي قديم يفصل ثورنفيلد عن العاصمة كاليدور.", "حراس الجسر يفتشون العابرين."] },
  { id: "sky", x: GATE_X, y: 22, r: 600, t: "أبراج كاليدور", l: ["العاصمة الغنية. أبراجها الزجاجية تُرى من كل شارع في ثورنفيلد.", "يسميها سكانها بسخرية: «الظل»."] },
  { id: "wish", x: 1295, y: 500, r: 40, t: "حائط الأمنيات", l: ["جدار طوب خلف المخبز.", "يكتب عليه الأطفال أمنياتهم بالطباشير."] },
  { id: "well", x: 1282, y: 1610, r: 17, t: "بئر ملعب الحصى", l: ["بئر حجرية قديمة بسقف خشبي ودلو."] },
  { id: "field", x: 1210, y: 1560, r: 90, t: "ملعب الحصى [ش6]", l: ["أرض حصى وعشب، مرمى بلا شباك، بئر حجرية،", "شجرة جوز ببيت شجرة، ومقعد خشبي للكبار.", "مباراة ملعب الحصى تقام في الصيف."] },
  { id: "river", x: 1000, y: 2400, r: 900, t: "نهر الطين", l: ["نهر بني اللون، ورائحته سيئة صيفًا.", "فيضانه الربيعي حدث سنوي في المدينة."] },
  { id: "rails", x: 50, y: 1200, r: 40, t: "السكة المهجورة", l: ["سكة حديد قديمة على الجانب الغربي من شارع السكة."] }
];

// ---------- شبكات العالم ----------
var bgrid = new Int8Array(N), roadId = new Int8Array(N), pathG = new Uint8Array(N), blockG = new Uint8Array(N);
var DX = [1, -1, 0, 0], DY = [0, 0, 1, -1], warns = [];
var FV = { S: [0, 1], N: [0, -1], E: [1, 0], W: [-1, 0] };
function ix(c, r) { return r * GW + c; }
function inB(c, r) { return c >= 0 && r >= 0 && c < GW && r < GH; }
function baseWalk(c, r) { return c > 0 && r >= 8 && c < GW - 1 && r < 222; }
STREETS.forEach(function (s, si) {
  for (var r = s.r; r < s.r + s.h; r++) for (var c = s.c; c < s.c + s.w; c++) { var i = ix(c, r); if (!roadId[i]) roadId[i] = si + 1; }
});
(function () { // حائط الأمنيات وأعمدة لا تُعبر
  var wr; for (wr = 44; wr <= 55; wr++) blockG[ix(129, wr)] = 1;
  blockG[ix(103, 88)] = 1; blockG[ix(98, 10)] = 1; blockG[ix(107, 10)] = 1;
})();

// ---------- مولّد المخططات ----------
var PUB = { corridor: 1, stairs: 1, living: 1, shop: 1, hall: 1, cafe: 1, ward: 1, reception: 1, stationhall: 1, bar: 1, kitchen: 1, terrace: 1, roof: 1, dining: 1, emergency: 1 };
var PRIO = { corridor: 3, stairs: 2.6, living: 2, hall: 2, shop: 2, cafe: 2, bar: 2, stationhall: 2, ward: 2, reception: 2, terrace: 1.5, kitchen: 1, dining: 1.2, emergency: 1.8 };
var NOWIN = { corridor: 1, terrace: 1, roof: 1 };
var BIGWIN = { shop: 1, cafe: 1, reception: 1, stationhall: 1, bar: 1, hall: 1 };
function tok(t) { var p = t.split(":"); return { t: p[0], k: p[1] || "" }; }

function carve(tree, W, Hh) {
  var wall = [], leaves = [], r, c;
  for (r = 0; r < Hh; r++) { wall.push([]); for (c = 0; c < W; c++) wall[r].push(r == 0 || c == 0 || r == Hh - 1 || c == W - 1); }
  function sp(node, x, y, w, h) {
    if (typeof node == "string") { var k = tok(node); leaves.push({ x: x, y: y, w: w, h: h, t: k.t, k: k.k }); return; }
    var s = node[1], q;
    if (node[0] == "v") {
      s = Math.max(2, Math.min(w - 3, s));
      for (q = 0; q < h; q++) wall[y + q][x + s] = true;
      sp(node[2], x, y, s, h); sp(node[3], x + s + 1, y, w - s - 1, h);
    } else {
      s = Math.max(2, Math.min(h - 3, s));
      for (q = 0; q < w; q++) wall[y + s][x + q] = true;
      sp(node[2], x, y, w, s); sp(node[3], x, y + s + 1, w, h - s - 1);
    }
  }
  sp(tree, 1, 1, W - 2, Hh - 2);
  var ri = new Int16Array(W * Hh).fill(-1), m = [];
  leaves.forEach(function (l, li) { for (var yy = l.y; yy < l.y + l.h; yy++) for (var xx = l.x; xx < l.x + l.w; xx++) ri[yy * W + xx] = li; });
  for (r = 0; r < Hh; r++) { m.push([]); for (c = 0; c < W; c++) m[r].push(wall[r][c] ? "#" : "."); }
  return { m: m, ri: ri, leaves: leaves };
}
function addDoors(F, W, Hh) {
  var m = F.m, ri = F.ri, lv = F.leaves, cand = {}, r, c;
  function note(a, b2, x, y, d) {
    var lo = Math.min(a, b2), hi = Math.max(a, b2), k = lo + "-" + hi;
    if (!cand[k]) cand[k] = { a: lo, b: hi, cells: [] };
    cand[k].cells.push({ x: x, y: y, d: d });
  }
  for (r = 1; r < Hh - 1; r++) for (c = 1; c < W - 1; c++) {
    if (m[r][c] != "#") continue;
    var L = ri[r * W + c - 1], R = ri[r * W + c + 1], U = ri[(r - 1) * W + c], D = ri[(r + 1) * W + c];
    if (L >= 0 && R >= 0 && L != R && m[r - 1][c] == "#" && m[r + 1][c] == "#") note(L, R, c, r, "v");
    else if (U >= 0 && D >= 0 && U != D && m[r][c - 1] == "#" && m[r][c + 1] == "#") note(U, D, c, r, "h");
  }
  var pairs = [];
  Object.keys(cand).forEach(function (k) {
    var p = cand[k], cs = p.cells, key = cs[0].d == "v" ? "y" : "x", oth = key == "y" ? "x" : "y", best = [], cur = [], i;
    cs.sort(function (u, v2) { return u[oth] - v2[oth] || u[key] - v2[key]; });
    for (i = 0; i < cs.length; i++) {
      if (cur.length && cs[i][oth] == cur[0][oth] && cs[i][key] == cur[cur.length - 1][key] + 1) cur.push(cs[i]);
      else { if (cur.length > best.length) best = cur; cur = [cs[i]]; }
    }
    if (cur.length > best.length) best = cur;
    var mid = best[Math.floor((best.length - 1) / 2)];
    pairs.push({ a: p.a, b: p.b, x: mid.x, y: mid.y, len: best.length, used: false });
  });
  var par = lv.map(function (_, i) { return i; });
  function find(x) { while (par[x] != x) { par[x] = par[par[x]]; x = par[x]; } return x; }
  function addD(p) { m[p.y][p.x] = "d"; par[find(p.a)] = find(p.b); p.used = true; }
  pairs.forEach(function (p) { if (PUB[lv[p.a].t] && PUB[lv[p.b].t]) addD(p); });
  lv.forEach(function (l, i) {
    if (PUB[l.t]) return;
    var best = null, bs = -1;
    pairs.forEach(function (p) {
      if (p.used || (p.a != i && p.b != i)) return;
      var o = p.a == i ? p.b : p.a;
      if (!PUB[lv[o].t]) return;
      var s = (PRIO[lv[o].t] || 1) * 100 + p.len;
      if (s > bs) { bs = s; best = p; }
    });
    if (best) addD(best);
  });
  var ch = true;
  while (ch) {
    ch = false;
    pairs.slice().sort(function (u, v2) { return v2.len - u.len; }).forEach(function (p) { if (!p.used && find(p.a) != find(p.b)) { addD(p); ch = true; } });
  }
}
function addWindows(F, W, Hh) {
  var m = F.m, ri = F.ri, lv = F.leaves;
  function side(len, inCell, wallCell, set) {
    var p = 1, runs = [];
    while (p < len - 1) {
      var li = inCell(p), ok = li >= 0 && wallCell(p) == "#";
      if (!ok) { p++; continue; }
      var a = p; while (p < len - 1 && inCell(p) == li && wallCell(p) == "#") p++;
      runs.push({ li: li, a: a, b: p - 1 });
    }
    runs.forEach(function (rn) {
      var t = lv[rn.li].t; if (NOWIN[t]) return;
      var L = rn.b - rn.a + 1, wl = BIGWIN[t] ? 3 : 2, n = Math.max(1, Math.floor(L / (BIGWIN[t] ? 5 : 6)));
      if (L < wl + 2) { if (L < wl) return; n = 1; }
      n = Math.min(n, 3);
      for (var i = 0; i < n; i++) {
        var ce = rn.a + Math.round((i + 0.5) * L / n), st = ce - Math.floor(wl / 2);
        st = Math.max(rn.a, Math.min(rn.b - wl + 1, st));
        var bad = false, q;
        for (q = st - 1; q <= st + wl; q++) { var wc = wallCell(q); if (wc == "D" || wc == "d") bad = true; }
        if (bad) continue;
        for (q = st; q < st + wl; q++) set(q);
      }
    });
  }
  side(W, function (x) { return ri[1 * W + x]; }, function (x) { return m[0][x]; }, function (x) { m[0][x] = "w"; });
  side(W, function (x) { return ri[(Hh - 2) * W + x]; }, function (x) { return m[Hh - 1][x]; }, function (x) { m[Hh - 1][x] = "w"; });
  side(Hh, function (y) { return ri[y * W + 1]; }, function (y) { return m[y][0]; }, function (y) { m[y][0] = "w"; });
  side(Hh, function (y) { return ri[y * W + W - 2]; }, function (y) { return m[y][W - 1]; }, function (y) { m[y][W - 1] = "w"; });
}
function markStairs(F) {
  var l = null; F.leaves.forEach(function (q) { if (q.t == "stairs") l = q; });
  if (!l) return;
  var h = Math.min(l.h, 4), x0 = l.x + l.w - 2;
  for (var y = l.y; y < l.y + h; y++) for (var x = x0; x < x0 + 2; x++) if (F.m[y][x] == ".") F.m[y][x] = "S";
}
function rotateFloor(F, W, Hh, face) {
  var sw = face == "E" || face == "W", W2 = sw ? Hh : W, H2 = sw ? W : Hh, r, c, g = [];
  function mp(x, y) { if (face == "S") return [x, y]; if (face == "E") return [y, W - 1 - x]; if (face == "W") return [Hh - 1 - y, x]; return [W - 1 - x, Hh - 1 - y]; }
  for (r = 0; r < H2; r++) g.push(new Array(W2).fill(" "));
  var ri2 = new Int16Array(W2 * H2).fill(-1);
  for (r = 0; r < Hh; r++) for (c = 0; c < W; c++) { var q = mp(c, r); g[q[1]][q[0]] = F.m[r][c]; ri2[q[1] * W2 + q[0]] = F.ri[r * W + c]; }
  var lv = F.leaves.map(function (l) {
    var a = mp(l.x, l.y), b = mp(l.x + l.w - 1, l.y + l.h - 1);
    return { x: Math.min(a[0], b[0]), y: Math.min(a[1], b[1]), w: Math.abs(a[0] - b[0]) + 1, h: Math.abs(a[1] - b[1]) + 1, t: l.t, k: l.k };
  });
  return { rows: g.map(function (x) { return x.join(""); }), ri: ri2, lv: lv, W2: W2, H2: H2, mp: mp };
}
function finishBuilding(b, rows, ris, lvs, mainCells) {
  var F = rows.length, f, r, c;
  b.maps = rows; b.ri = ris; b.lv = lvs; b.cells = []; b.wr = []; b.fl = F;
  for (f = 0; f < F; f++) {
    var cells = [], rects = [];
    for (r = 0; r < b.h; r++) {
      var run = -1;
      for (c = 0; c <= b.w; c++) {
        var ch = c < b.w ? rows[f][r].charAt(c) : "x";
        if (ch == ".") cells.push({ x: (b.c + c) * CS + CS / 2, y: (b.r + r) * CS + CS / 2 });
        var wl = ch == "#" || ch == "w" || ch == "f";
        if (wl && run < 0) run = c;
        if (!wl && run >= 0) { rects.push([run * CS, r * CS, (c - run) * CS, CS]); run = -1; }
      }
    }
    b.cells.push(cells); b.wr.push(rects);
  }
  b.main = mainCells;
  b.dcells = [];
  for (r = 0; r < b.h; r++) for (c = 0; c < b.w; c++) if (rows[0][r].charAt(c) == "D") b.dcells.push({ x: c, y: r });
  // نوافذ الواجهة الجنوبية لكل دور
  b.fw = [];
  for (f = 0; f < b.nf; f++) {
    var line = rows[f][b.h - 1], runs = [], x = 0;
    while (x < b.w) { if (line.charAt(x) == "w") { var a = x; while (x < b.w && line.charAt(x) == "w") x++; runs.push([a, x - 1]); } else x++; }
    b.fw.push(runs);
  }
  b.sp = null;
  for (r = 0; r < b.h && !b.sp; r++) for (c = 0; c < b.w; c++) if (rows[0][r].charAt(c) == "S") { b.sp = { x: (b.c + c) * CS + CS / 2, y: (b.r + r) * CS + CS / 2 }; break; }
}
// سطح مبنى مُدار: يُكتب بإحداثيات المبنى النهائية لأن حافته المرسومة في الجنوب دائمًا مهما كان اتجاه الباب
function roofWorld(W, H, Z) {
  var g = [], ri = new Int16Array(W * H).fill(-1), T = Z.hut, r, c, e, q;
  for (r = 0; r < H; r++) { g.push([]); for (c = 0; c < W; c++) {
    e = r == 0 || c == 0 || c == W - 1 || r > Z.last; q = e ? -1 : 0;
    if (r >= T[1] - 1 && r <= T[1] + T[3] && c >= T[0] - 1 && c <= T[0] + T[2]) q = r >= T[1] && r < T[1] + T[3] && c >= T[0] && c < T[0] + T[2] ? 1 : -1;
    g[r].push(r > Z.last + (c < T[0] - 1 || c > T[0] + T[2] ? 1 : 0) ? " " : q < 0 ? "#" : "."); ri[r * W + c] = q;
  } }
  g[T[5]][T[4]] = "d";
  return { rows: g.map(function (x) { return x.join(""); }), ri: ri, lv: [{ x: 1, y: 1, w: W - 2, h: Z.last, t: "roof", k: "" }, { x: T[0], y: T[1], w: T[2], h: T[3], t: "stairs", k: "roofstairs" }] };
}
function genBuilding(b) {
  if (b.cm) {
    var cm = CM[b.cm];
    b.h = cm.f[0].length; b.w = cm.f[0][0].length; b.nf = cm.f.length; b.fl = b.nf;
    if (cm.sh) b.sh = cm.sh; if (cm.wing) b.wing = cm.wing; if (cm.rw) b.rw = cm.rw;
    var ris = [], lvs = [];
    cm.f.forEach(function (rows, f) {
      var ri = new Int16Array(b.w * b.h).fill(-1);
      cm.leaves[f].forEach(function (l, li) { for (var yy = l.y; yy < l.y + l.h; yy++) for (var xx = l.x; xx < l.x + l.w; xx++) ri[yy * b.w + xx] = li; });
      ris.push(ri); lvs.push(cm.leaves[f]);
    });
    finishBuilding(b, cm.f.slice(), ris, lvs, cm.main.map(function (p) { return { x: p[0], y: p[1] }; }));
    return;
  }
  if (PLB[b.id]) {
    var pb = PLB[b.id], des = PLD[pb.d], fl = pb.f || des.map(function (_, i) { return i; }), prs = [], pris = [], plvs = [], prot = null;
    fl.forEach(function (di, f2) {
      var FF = planFloor(des[di], pb.R[f2] || {}, pb.m);
      prot = rotateFloor(FF, FF.W, FF.H, b.face);
      prs.push(prot.rows); pris.push(prot.ri); plvs.push(prot.lv);
    });
    b.w = prot.W2; b.h = prot.H2; b.nf = fl.length;
    b.sh = shapeRects(prs[0]); b.shaped = 1;
    var mc = [];
    for (var yy = 0; yy < b.h; yy++) for (var xx = 0; xx < b.w; xx++) if (prs[0][yy].charAt(xx) == "D") mc.push({ x: xx, y: yy });
    finishBuilding(b, prs, pris, plvs, mc);
    return;
  }
  var tp = TP[b.id], W = tp.W, Hh = tp.H, floors = [], f, rows = [], ris = [], lvs = [], rot, stairsLeaf = null;
  for (f = 0; f < tp.f.length; f++) {
    var F = carve(tp.f[f], W, Hh);
    if (F.leaves.length > 1) addDoors(F, W, Hh);
    // فتحات بلا جدار بين أجزاء الممر، وأبواب محددة باليد (المسبح يندخل من غرفة التبديل فقط)
    if (tp.shut && f == 0) tp.shut.forEach(function (z) { for (var y = z[1]; y < z[1] + z[3]; y++) for (var x = z[0]; x < z[0] + z[2]; x++) F.m[y][x] = "#"; });
    // الطابق الأول: الأبواب كلها محددة باليد حسب رسمة ستيفن
    if (tp.doors && f == 1) for (var yy = 1; yy < Hh - 1; yy++) for (var xx = 1; xx < W - 1; xx++) if (F.m[yy][xx] == "d") F.m[yy][xx] = "#";
    if (tp.own) for (var oy = 1; oy < Hh - 1; oy++) for (var ox = 1; ox < W - 1; ox++) if (F.m[oy][ox] == "d") F.m[oy][ox] = "#";
    if (tp.moved && f == 0) tp.moved.forEach(function (d) { F.m[d[1]][d[0]] = "#"; }); // باب نقله ستيفن من مكانه التلقائي
    if (tp.doors) tp.doors[f].forEach(function (d) { F.m[d[1]][d[0]] = "d"; });
    (tp.open ? (f ? [tp.open[0]] : tp.open) : []).forEach(function (z) {
      var cr = -1; F.leaves.forEach(function (q, li) { if (q.t == "corridor" && cr < 0) cr = li; });
      for (var y = z[1]; y < z[1] + z[3]; y++) for (var x = z[0]; x < z[0] + z[2]; x++) { F.m[y][x] = "."; F.ri[y * W + x] = cr; }
    });
    if (tp.gap) tp.gap[f].forEach(function (z) { var cr = -1; F.leaves.forEach(function (q, li) { if (q.t == "corridor" && cr < 0) cr = li; }); for (var y = z[1]; y < z[1] + z[3]; y++) for (var x = z[0]; x < z[0] + z[2]; x++) { F.m[y][x] = "."; F.ri[y * W + x] = cr; } });
    if (f == 0) {
      for (var i = 0; i < tp.dw; i++) F.m[Hh - 1][tp.dx + i] = "D";
      (tp.ext || []).forEach(function (p) { F.m[p[1]][p[0]] = "D"; });
    }
    if (tp.wins) tp.wins[f].forEach(function (z) { for (var y = z[1]; y < z[1] + z[3]; y++) for (var x = z[0]; x < z[0] + z[2]; x++) F.m[y][x] = "w"; }); else addWindows(F, W, Hh);
    if (tp.winN && tp.winN[f]) F.m[0] = F.m[0].map(function (q, x) { return q == "w" || q == "#" ? tp.winN[f].indexOf(x) >= 0 ? "w" : "#" : q; }); // نوافذ الشمال محددة باليد
    markStairs(F);
    F.leaves.forEach(function (q) { if (q.t == "stairs") stairsLeaf = q; });
    floors.push(F);
  }
  b.nf = tp.f.length;
  if (tp.roofAccess) {
    var m = [], ri = new Int16Array(W * Hh).fill(-1), r, c;
    for (r = 0; r < Hh; r++) { m.push([]); for (c = 0; c < W; c++) { var edge = r == 0 || c == 0 || r == Hh - 1 || c == W - 1; m[r].push(edge ? "#" : "."); if (!edge) ri[r * W + c] = 0; } }
    if (tp.roofRows) for (r = tp.roofRows + 1; r < Hh - 1; r++) for (c = 1; c < W - 1; c++) { m[r][c] = "#"; ri[r * W + c] = -1; } // تحت حافة السطح المرسوم: واجهة المبنى
    var RF = { m: m, ri: ri, leaves: [{ x: 1, y: 1, w: W - 2, h: Hh - 2, t: "roof", k: "" }] };
    // غرفة الدرج على السطح: غرفة حقيقية بجدران وباب فوق الدرج نفسه (tp.hut = [x, y, عرض, عمق, باب x, باب y])
    if (tp.hut) {
      var T = tp.hut;
      for (r = T[1] - 1; r <= T[1] + T[3]; r++) for (c = T[0] - 1; c <= T[0] + T[2]; c++) {
        var inside = r >= T[1] && r < T[1] + T[3] && c >= T[0] && c < T[0] + T[2];
        m[r][c] = inside ? "." : "#"; ri[r * W + c] = inside ? 1 : -1;
      }
      m[T[5]][T[4]] = "d";
      RF.leaves.push({ x: T[0], y: T[1], w: T[2], h: T[3], t: "stairs", k: "roofstairs" });
    }
    if (stairsLeaf) markStairs({ m: m, leaves: [stairsLeaf] });
    floors.push(RF); b.roofAccess = 1;
  }
  for (f = 0; f < floors.length; f++) {
    rot = rotateFloor(floors[f], W, Hh, b.face);
    rows.push(rot.rows); ris.push(rot.ri); lvs.push(rot.lv);
  }
  if (tp.roofW) { var RW = roofWorld(rot.W2, rot.H2, tp.roofW); rows.push(RW.rows); ris.push(RW.ri); lvs.push(RW.lv); b.roofAccess = 1; }
  b.w = rot.W2; b.h = rot.H2;
  var mainCells = [];
  for (var j = 0; j < tp.dw; j++) { var q = rot.mp(tp.dx + j, Hh - 1); mainCells.push({ x: q[0], y: q[1] }); }
  finishBuilding(b, rows, ris, lvs, mainCells);
}
BD.forEach(function (b) { genBuilding(b); b.x = b.c * CS; b.y = b.r * CS; b.pw = b.w * CS; b.ph = b.h * CS; });

function inShape(b, lc, lr) {
  if (!b.sh) return true;
  for (var i = 0; i < b.sh.length; i++) { var s = b.sh[i]; if (lc >= s[0] && lc < s[0] + s[2] && lr >= s[1] && lr < s[1] + s[3]) return true; }
  return false;
}
BD.forEach(function (b, bi) {
  for (var r = b.r; r < b.r + b.h; r++) for (var c = b.c; c < b.c + b.w; c++) if (inShape(b, c - b.c, r - b.r)) bgrid[ix(c, r)] = bi + 1;
});
function bAt(x, y) {
  var c = Math.floor(x / CS), r = Math.floor(y / CS);
  if (!inB(c, r)) return null;
  var v = bgrid[ix(c, r)];
  return v ? BD[v - 1] : null;
}
function flName(b, f) { return (b.roofAccess && f == b.fl - 1) ? "السطح" : ["الأرضي", "الأول", "الثاني"][f]; }

// ======================================================================
// ---- الأبواب: كل مدخل (باب داخلي d أو الباب الرئيسي D) باب حقيقي ينفتح وينسد وينقفل ----
//   o = "h": الباب بجدار أفقي (تعبره شمال/جنوب) · o = "v": بجدار طولي (تعبره شرق/غرب)
//   a = حركة الباب (0 مسكّر ← 1 مفتوح) · key = اسم مفتاحه (المفاتيح تنضاف لاحقًا مع الأغراض)
//   الباب المسكّر ما ينعبر، والمقفول ما ينفتح إلا بمفتاحه (doorHasKey)
// ======================================================================
var DOORS = [], DOORAT = [];
BD.forEach(function (b) {
  DOORAT[b.i] = [];
  for (var f = 0; f < b.fl; f++) {
    var map = {}, rows = b.maps[f], r, c;
    DOORAT[b.i][f] = map;
    var ch = function (c2, r2) { return (c2 < 0 || r2 < 0 || c2 >= b.w || r2 >= b.h) ? " " : rows[r2].charAt(c2); };
    var isW = function (x) { return x == "#" || x == "w"; };
    var lt = function (c2, r2) { if (c2 < 0 || r2 < 0 || c2 >= b.w || r2 >= b.h) return "out"; var li = b.ri[f][r2 * b.w + c2]; return li >= 0 ? b.lv[f][li].t : "out"; };
    for (r = 0; r < b.h; r++) for (c = 0; c < b.w; c++) {
      var k = ch(c, r); if ((k != "d" && k != "D") || map[r * b.w + c]) continue;
      var o = isW(ch(c - 1, r)) || isW(ch(c + 1, r)) ? "h" : "v", n = 1;
      if (o == "h") while (n < 3 && ch(c + n, r) == k) n++; else while (n < 3 && ch(c, r + n) == k) n++;
      var hs0 = h2(b.i * 7 + f, c * 31 + r, 1201), main = k == "D";
      // يفتح لجهة الغرفة (مو للممر)، والرئيسي يفتح لداخل البيت
      // sw = 1: يفتح لجهة A (شمال/غرب) · sw = -1: لجهة B (جنوب/شرق)
      var A = o == "h" ? lt(c, r - 1) : lt(c - 1, r), B2 = o == "h" ? lt(c, r + 1) : lt(c + 1, r), sw;
      if (A == "out" || A == "garden") sw = -1; else if (B2 == "out" || B2 == "garden") sw = 1;
      else if (A == "corridor" && B2 != "corridor") sw = -1; else if (B2 == "corridor" && A != "corridor") sw = 1;
      else sw = hs0 < 0.5 ? -1 : 1;
      if (b.roofAccess && f == b.fl - 1) sw = 1; // باب غرفة الدرج يفتح لداخلها مثل كل الأبواب
      var d = { i: DOORS.length, b: b, f: f, c: c, r: r, n: n, o: o, main: main, sw: sw, hinge: h2(c, r + b.i * 13, 1202) < 0.5 ? 0 : 1,
        open: !main && hs0 < 0.65, locked: false, key: "key:" + b.id + (main ? ":main" : ":" + f + ":" + c + ":" + r) };
      if (b.roofAccess && f == b.fl - 1) { d.hinge = 0; d.open = false; }
      d.a = d.open ? 1 : 0;
      for (var q = 0; q < n; q++) map[o == "h" ? r * b.w + c + q : (r + q) * b.w + c] = d;
      DOORS.push(d);
    }
  }
});
function doorAt(b, f, c, r) { var m = b && DOORAT[b.i] && DOORAT[b.i][Math.min(f, b.fl - 1)]; return m ? m[r * b.w + c] || null : null; }
function doorAtW(x, y, f) { var b = bAt(x, y); return b ? doorAt(b, f || 0, Math.floor((x - b.x) / CS), Math.floor((y - b.y) / CS)) : null; }
function doorCenter(d) { return { x: d.b.x + (d.c + (d.o == "h" ? d.n / 2 : 0.5)) * CS, y: d.b.y + (d.r + (d.o == "v" ? d.n / 2 : 0.5)) * CS }; }
// أحد واقف بفتحة الباب؟ (ما ينسكر عليه)
function doorFree(d) { return !ents.some(function (e) { return doorAtW(e.x, e.y, e.floor) === d && bAt(e.x, e.y) === d.b && (e.floor || 0) == d.f; }); }
// المفاتيح تنضاف لاحقًا: الحين أي أحد يقدر يقفل ويفتح القفل
function doorHasKey(d, who) { return true; }
function doorSet(d, open, who) {
  if (d.open == open) return true;
  if (open && d.locked) return false;
  if (!open && !doorFree(d)) return false;
  d.open = open;
  if (typeof sndDoor == "function") sndDoor(open ? "open" : "close", d);
  return true;
}
// يتحرك الباب بنعومة، والسكان يسكّرون (ويقفلون) الباب وراهم
function doorTick(dt) {
  DOORS.forEach(function (d) {
    var tg = d.open ? 1 : 0;
    if (d.a != tg) d.a = d.a < tg ? Math.min(tg, d.a + dt * 3.2) : Math.max(tg, d.a - dt * 4);
    if (d.npc && !frozen) {
      var e = d.npc.e, p = doorCenter(d);
      if (!e || ents.indexOf(e) < 0) { d.npc = null; return; }
      if (Math.hypot(e.x - p.x, e.y - p.y) > 15 + d.n * 5 && doorFree(d)) {
        var lk = d.npc.lock; d.npc = null;
        if (doorSet(d, false, e) && lk) { d.locked = true; if (typeof sndDoor == "function") sndDoor("lock", d); }
      }
    }
  });
}
// رسم الباب (لوح بسماكة يدور حول المفصلة) داخل البيت المفتوح
// ======================================================================
// ---- رسم الأبواب بدقة عالية: صورة بكسلية لكل نوع باب (8 بكسل لكل وحدة) تنرسم على الضلفة وهي تدور ----
//   الأنواع: room (غرف البيوت) · bath (الحمام) · kitchen (المطبخ) · antique (المخازن) · glass (المحلات، زجاج لامع)
//            hosp (المستشفى: أبيض بزجاج) · school (المدرسة: كلها نفس الشكل) · main (باب البيت الرئيسي بلونه)
//   الحركة: فتح بتأرجح بسيط، سكّة بارتداد، والباب المقفول يرج لما أحد يدفعه أو يطرقه
// ======================================================================
var DOOR_SPX = 8, DOOR_SPR = {};
function doorSide(b, f, c2, r2) { if (c2 < 0 || r2 < 0 || c2 >= b.w || r2 >= b.h) return "out"; var li = b.ri[f][r2 * b.w + c2]; return li >= 0 ? b.lv[f][li].t : "out"; }
function doorStyle(d) {
  if (d.sty) return d.sty;
  var b = d.b, k = b.k || "", A = d.o == "h" ? doorSide(b, d.f, d.c, d.r - 1) : doorSide(b, d.f, d.c - 1, d.r), B = d.o == "h" ? doorSide(b, d.f, d.c, d.r + 1) : doorSide(b, d.f, d.c + 1, d.r);
  function has(t) { return A == t || B == t; }
  var shopK = !d.f && (k == "shop" || k == "cafe" || k == "bakery" || k == "tavern" || k == "station"), s; // ما فوق المحل بيت: أبوابه خشب
  if (k == "school") s = "school";
  else if (k == "hospital") s = "hosp";
  else if (has("storage") || k == "hut") s = "antique";
  else if (has("bath")) s = "bath"; // حمام داخل محل: باب حمام معتم لا باب زجاج المحل
  else if (shopK) s = "glass";
  else if (d.main) s = "main";
  else if (has("bath")) s = "bath";
  else if (has("kitchen")) s = "kitchen";
  else s = "room";
  return (d.sty = s);
}
// ---- رسم الوجه (المفصلة يسار، المقبض يمين) ----
function doorPaint(sty, W, H, col, lk) { return PXF("doorPaint", [sty, W, H, col || "", sty == "bath" && lk ? 1 : 0].join("|")); }
function doorSprite(sty, L, col, lk) {
  var W = Math.max(16, Math.round(L * DOOR_SPX)), H = Math.round(DOORH * AR * DOOR_SPX), key = sty + ":" + W + ":" + (col || "") + ":" + (sty == "bath" ? (lk ? 1 : 0) : "");
  return DOOR_SPR[key] || (DOOR_SPR[key] = doorPaint(sty, W, H, col, lk));
}
function doorEase(d) { // فتح بتأرجح بسيط وسكّة بارتداد
  var a = d.a;
  if (d.open) { var c1 = 1.4, c3 = c1 + 1, p = a - 1; return 1 + c3 * p * p * p + c1 * p * p; }
  var q = 1 - a, n1 = 7.5625, d1 = 2.75, bo;
  if (q < 1 / d1) bo = n1 * q * q; else if (q < 2 / d1) { q -= 1.5 / d1; bo = n1 * q * q + 0.75; } else if (q < 2.5 / d1) { q -= 2.25 / d1; bo = n1 * q * q + 0.9375; } else { q -= 2.625 / d1; bo = n1 * q * q + 0.984375; }
  return 1 - bo;
}
// كل باب ينرسم بقائمة العمق (بعد جدار صفه) عشان ما تغطيه أسطح الجدران اللي حوله
function doorsDL(b, f, dl) {
  var m = DOORAT[b.i] && DOORAT[b.i][f]; if (!m) return; var seen = {};
  for (var k in m) { var d = m[k]; if (seen[d.i]) continue; seen[d.i] = 1; dl.push({ y: b.y + (d.r + (d.o == "v" ? d.n : 1)) * CS - 0.04, dr: d }); }
}
function drawDoor1(d) {
  var b = d.b, TH = DOORH * AR, now = performance.now();
  {
    var sty = doorStyle(d), col = d.main ? b.st.dc : null, P0, P1, U1;
    if (d.o == "h") { var yy = b.y + (d.r + 1) * CS - TH - 2.4, x0 = b.x + d.c * CS, x1 = b.x + (d.c + d.n) * CS; P0 = [x0, yy]; P1 = [x1, yy]; U1 = [0, -d.sw]; }
    else { var xx = b.x + (d.c + 0.5) * CS - 1.5, y0 = b.y + d.r * CS - TH, y1 = b.y + (d.r + d.n) * CS - TH; P0 = [xx, y0]; P1 = [xx, y1]; U1 = [-d.sw, 0]; }
    var th = doorEase(d) * 1.45, rt = now - Math.max(d.rattleT || 0, d.knT || 0);
    if (rt >= 0 && rt < 650) th += Math.sin(rt * 0.09) * 0.07 * (1 - rt / 650); // رجّة الباب المقفول / الطرق
    if (d.n >= 2) {
      var mid = [(P0[0] + P1[0]) / 2, (P0[1] + P1[1]) / 2];
      doorLeaf(P0, mid, U1, th, sty, col, TH, d);
      doorLeaf(P1, mid, U1, th, sty, col, TH, d, 1);
    } else if (d.hinge) doorLeaf(P1, P0, U1, th, sty, col, TH, d, 1);
    else doorLeaf(P0, P1, U1, th, sty, col, TH, d);
  }
}
var DOOR_EDGE = { room: "#5a3418", bath: "#c8c4ba", kitchen: "#8a5a30", antique: "#3a2414", glass: "#8a949e", hosp: "#c8ccc8", school: "#2a5a66" };
// سطح الجدار فوق باب عمودي: قطعة الجدار نفسها، وعليها خط بلون الباب يدل على مكانه (يختفي حين ينفتح، فالضلفة نفسها تظهر بجانبه)
function doorCapV(b, wim, k, q) {
  var x = b.x + q.c0 * CS, y0 = b.y + q.r * CS - WALLH * AR, n = q.r1 - q.r + 1, i, d = q.d, sty = doorStyle(d), S = AP * k;
  for (i = 0; i < n; i++) ctx.drawImage(wim, q.c0 * S, q.src * S, S, S, x, y0 + i * CS, CS, CS);
  if (q.end) { ctx.fillStyle = shade(INTR.cap || shade(b.st.wc, 0.1), -0.2); ctx.fillRect(x, y0 + n * CS, CS, (WALLH - DOORH) * AR); }
  ctx.fillStyle = "rgba(40,24,12,0.35)"; ctx.fillRect(x, y0, CS, 0.5); ctx.fillRect(x, y0 + n * CS - 0.5, CS, 0.5);
  if (d.a < 0.98) { var ga = ctx.globalAlpha, c = sty == "main" ? shade(b.st.dc || "#2f7a45", -0.1) : DOOR_EDGE[sty] || "#5a3418"; ctx.globalAlpha = ga * (1 - d.a); PXW("dcap", c + "|" + n, x, y0); ctx.globalAlpha = ga; }
}
function doorLeaf(H, F, U1, th, sty, col, TH, d, flip) {
  var L = Math.hypot(F[0] - H[0], F[1] - H[1]), u0 = [(F[0] - H[0]) / L, (F[1] - H[1]) / L];
  var u = [u0[0] * Math.cos(th) + U1[0] * Math.sin(th), u0[1] * Math.cos(th) + U1[1] * Math.sin(th)];
  var E = [H[0] + u[0] * L, H[1] + u[1] * L], T = d.o == "v" ? 3 : 2.4, t = [-u[1] * T, u[0] * T];
  if (t[1] < 0 || (t[1] == 0 && t[0] < 0)) { t[0] = -t[0]; t[1] = -t[1]; } // السماكة جهة الكاميرا
  function add(p, q) { return [p[0] + q[0], p[1] + q[1]]; }
  function quad(a, b2, c, d2, fill) { ctx.fillStyle = fill; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b2[0], b2[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(d2[0], d2[1]); ctx.closePath(); ctx.fill(); }
  var spr = doorSprite(sty, L, col, d.locked), dn = [0, TH], Ht = add(H, t), Et = add(E, t);
  var glass = sty == "glass", edge = { room: "#5a3418", main: shade(col || "#2f7a45", -0.3), bath: "#c8c4ba", kitchen: "#8a5a30", antique: "#3a2414", glass: "#8a949e", hosp: "#c8ccc8", school: "#2a5a66" }[sty] || "#5a3418";
  function face(A, B2, dark) { // الصورة على الوجه (تحويل أفيني: عرض الضلفة × الارتفاع)
    var ax = (B2[0] - A[0]) / spr.width, ay = (B2[1] - A[1]) / spr.width;
    if (Math.abs(ax) + Math.abs(ay) < 1e-4) return;
    ctx.save(); ctx.transform(ax, ay, 0, TH / spr.height, A[0], A[1]);
    var sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
    // المفصلة دايمًا عند H (x=0 بالصورة) والمقبض عند الطرف الحر E — ما نقلب الصورة (القلب كان يحط المقبض جهة المفصلة)
    var see = DOOR_SEE && DOOR_SEE(spr, sty, dark); ctx.drawImage(see || spr, 0, 0);
    if (dark && !see) { ctx.fillStyle = "rgba(20,12,6," + dark + ")"; ctx.fillRect(0, 0, spr.width, spr.height); }
    if (glass && !dark) { // لمعة تمشي على الزجاج
      var ph = ((performance.now() / 2600 + d.i * 0.37) % 1.6) - 0.3, gx = ph * spr.width;
      ctx.beginPath(); ctx.rect(4, 4, spr.width - 8, spr.height - 12); ctx.clip();
      ctx.fillStyle = "rgba(255,255,255,0.35)"; ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx + 10, 0); ctx.lineTo(gx - 30, spr.height); ctx.lineTo(gx - 40, spr.height); ctx.closePath(); ctx.fill();
    }
    ctx.imageSmoothingEnabled = sm; ctx.restore();
  }
  ctx.globalAlpha = glass ? 0.85 : 1;
  face(H, E, 0.45);                                                   // الوجه الخلفي (أغمق)
  if (Math.abs(u[1]) > 0.02) { var Ey = u[1] > 0 ? E : H, Ety = u[1] > 0 ? Et : Ht; quad(Ey, Ety, add(Ety, dn), add(Ey, dn), shade(edge, -0.15)); } // حافة جانبية
  face(Ht, Et, 0);                                                    // الوجه الأمامي
  ctx.globalAlpha = 1;
  quad(H, E, Et, Ht, shade(edge, 0.18));                              // حافة الباب من فوق
  ctx.fillStyle = shade(edge, 0.4); ctx.beginPath(); ctx.moveTo(Ht[0], Ht[1]); ctx.lineTo(Et[0], Et[1]); ctx.lineTo(Et[0], Et[1] + 0.35); ctx.lineTo(Ht[0], Ht[1] + 0.35); ctx.closePath(); ctx.fill();
}
// الباب الرئيسي على الواجهة (من برا): لما ينفتح تبان فتحة غامقة والضلفة تدور لداخل
function drawExtLeaf(b, d, x, y, w, h, e, exi) { // ضلفة باب الواجهة أو ضلفتاه، منفتحة بمقدار e
  var sty = d ? doorStyle(d) : "main", n = d ? (d.n >= 2 ? 2 : 1) : (w >= 12 ? 2 : 1), L = (d ? d.n * CS : w) / n;
  var spr = doorSprite(sty, L, d && !d.main ? null : b.st.dc, d && d.locked), lw = w / n * Math.max(0.08, 1 - e);
  ctx.imageSmoothingEnabled = false;
  for (var k = 0; k < n; k++) {
    var flip = n == 2 ? k == 1 : !!(d && d.hinge), hx = flip ? x + w : x;
    ctx.save(); ctx.translate(hx, y); if (flip) ctx.scale(-1, 1);
    if (sty == "glass") ctx.globalAlpha *= 0.85;
    ctx.drawImage(exi && DOOR_SEE && DOOR_SEE(spr, sty, 0) || spr, 0, 0, lw, h);
    if (e > 0.01) { ctx.fillStyle = "rgba(20,12,6," + (0.45 * e).toFixed(3) + ")"; ctx.fillRect(0, 0, lw, h); } // الضلفة تدور لجوا فيبان ظهرها
    ctx.restore();
  }
}
function drawExtDoor(b, g) {
  if (!b.extDR || !b.extDR.length || !b.ext) return;
  var ox = b.x - EXPX * EXK, oy = b.y - EXPT * EXK, sm = ctx.imageSmoothingEnabled;
  b.extDR.forEach(function (q) {
    if (g && (q[4] < g.c0 || q[4] > g.c1)) return;
    if (q.d === undefined) { q.d = null; for (var i = 0; i < DOORS.length; i++) { var d0 = DOORS[i]; if (d0.b === b && d0.f == 0 && d0.o == "h" && d0.r == q[5] && q[4] >= d0.c && q[4] < d0.c + d0.n) { q.d = d0; break; } } }
    var d = q.d, x = ox + q[0] * EXK, y = oy + q[1] * EXK, w = q[2] * EXK, h = q[3] * EXK, a = d ? d.a : 0, e = a * a * (3 - 2 * a);
    var exi = e > 0.01 && EXDOOR_IN && EXDOOR_IN(b, d, x, y, w, h); if (e > 0.01 && !exi) { ctx.fillStyle = "rgba(255,220,150,0.18)"; ctx.fillRect(x, y + h * 0.6, w, h * 0.4); } // ضوء البيت من جوا
    if (exi !== 2) drawExtLeaf(b, d, x, y, w, h, e, exi); // 2: يرسمها الزجاج الشفاف فوق مشهد الداخل (gzDraw)
    ctx.imageSmoothingEnabled = sm;
  });
}

// ---------- البيت من برا على الشاشة (بشفافية واحدة لكل أجزائه) ----------
// مستطيلات البيت المرسومة على الشاشة: كل مجموعة أعمدة مرفوعة بارتفاع up (بلا تداخل بينها)
function bldRects(b, up) {
  return exLayout(b).groups.map(function (g) { return [b.x + g.c0 * CS, b.y + g.top * CS - up, (g.c1 - g.c0 + 1) * CS, (g.bot - g.top + 1) * CS + up]; });
}
// النقطة على سقف بيت مرفوع (خارج خاناته) → البيت
function exCover(x, y) {
  for (var i = 0; i < BD.length; i++) {
    var b = BD[i]; if (inView(b) || x < b.x || x >= b.x + b.pw || y < b.y - EXUW || y >= b.y + b.ph) continue;
    if (bldRects(b, EXUW).some(function (r) { return x >= r[0] && x < r[0] + r[2] && y >= r[1] && y < r[1] + r[3]; })) return b;
  }
  return null;
}
function exPart(b, x, y, w, h) { // جزء من لوح البيت الخارجي (بكسلات البيت المحلية) في مكانه
  if (w <= 0 || h <= 0) return;
  ctx.drawImage(getExt(b), EXPX + x, EXPT + y, w, h, b.x + x * EXK, b.y + y * EXK, w * EXK, h * EXK);
}
function exFenced(b) { if (b.exF == null) b.exF = b.maps[0].some(function (r) { return r.indexOf("f") >= 0; }); return b.exF; }
function exHutDraw(b, al) { // غرفة درج السطح: لوح لوحدها فوق السطح (كي تشف وحدها حين يقف ستيفن خلفها)
  getExt(b); var h = b.hutCv; if (!h) return;
  ctx.globalAlpha = al; ctx.drawImage(h.c, b.x + h.x * EXK, b.y + h.y * EXK, h.w * EXK, h.h * EXK); ctx.globalAlpha = 1;
}
function exGroupDraw(b, g, al) {
  ctx.globalAlpha = al; exPart(b, g.x0, g.y0, g.x1 - g.x0, (g.bot + 1) * EP - g.y0); drawExtDoor(b, g); ctx.globalAlpha = 1;
  if (!onOpenRoof(b)) exHutDraw(b, al);
}
// كل ما هو خارج أجزاء البيت (مظلات، لافتات بارزة، سور). كل قطعة مستطيل صريح: القص في GL2D مستطيل واحد فقط
//   ins: 0 من الخارج · 1 داخل الدور الأرضي (المظلة وحدها) · 4 داخل الدور الأرضي (سور الحديقة) · 2 داخل دور علوي (كل ما ليس خلف البيت)
function exRestDraw(b, al, ins) {
  var G = exLayout(b).groups, W = b.w * EP, H = b.h * EP + EXPB, x = -EXPX, q = null;
  if (exFenced(b)) al = 1; // سور الحديقة لا يشف مع البيت
  if (ins == 4) q = [0, 0, W, b.h * EP];
  if (ins == 1) { getExt(b); if (!(q = b.extCan)) return; }
  function part(x0, y0, x1, y1) { if (q) { x0 = Math.max(x0, q[0]); y0 = Math.max(y0, q[1]); x1 = Math.min(x1, q[0] + q[2]); y1 = Math.min(y1, q[1] + q[3]); } if (x1 > x0) exPart(b, x0, y0, x1 - x0, y1 - y0); }
  G.forEach(function (g) {
    ctx.globalAlpha = al;
    part(x, -EXPT, g.x0, H); if (ins != 2) part(g.x0, -EXPT, g.x1, g.y0);
    ctx.globalAlpha = 1; part(g.x0, (g.bot + 1) * EP, g.x1, H); // ما أمام البيت (سور الحديقة) لا يشف
    x = g.x1;
  });
  ctx.globalAlpha = al; part(x, -EXPT, W + EXPX, H); ctx.globalAlpha = 1;
}
// شريحة دور من الواجهة (نسخة من لوح البيت الخارجي بكسلًا ببكسل): الدور k من الصف r، ترسم وأسفلها عند yb
function exStorey(b, r, c0, c1, k, yb) {
  ctx.drawImage(getExt(b), EXPX + c0 * EP, EXPT + (r + 1) * EP - (k + 1) * EFH, (c1 - c0 + 1) * EP, EFH, b.x + c0 * CS, yb - EXFL, (c1 - c0 + 1) * CS, EXFL);
}
// هل الخانة (c, r) أسفل الواجهة؟
function exFront(b, c, r) { var q = exLayout(b).cols[c]; return !!q && q[0] >= 0 && q[1] == r; }
// ستيفن في دور علوي: دوره يُرسم مكانه، والشارع وما حوله ينزل بارتفاع الأدوار التي تحته، فتظهر واجهاتها تحت دوره كما هي من الخارج
var OUTDN = 0;
function outDown() { var b = viewB(); return b && !onOpenRoof(b) && forcedFl() == null ? Math.min(shownFloor(b, 1), b.nf) * EXFL : 0; }
function outIs(x, y) { var b = viewB(); return !b || bAt(x, y) !== b; }        // النقطة خارج البيت الذي فيه ستيفن؟
function outDY(e) { return OUTDN && outIs(e.x, e.y) ? OUTDN : 0; }              // كم ينزل رسم الشخص على الشاشة
function outCam(fn) { // ينفّذ رسمًا خارجيًا والكاميرا منزاحة
  if (!OUTDN) return fn();
  var d = OUTDN; cam.y -= d; worldT();
  try { return fn(); } finally { cam.y += d; worldT(); }
}
// رسم المعالج يقصّ بالمستطيل وحده؛ فالمطر والضباب يُرسمان شريطًا شريطًا حول البيت الذي نراه من الداخل، فلا تنزل قطرة في مطبخ
function dryClip(vb, x0, y0, x1, y1, fn) {
  var P = [[x0 - 2, y0 - 32, x1 + 2, y1 + 32]], n = 0;
  vb.forEach(function (b) { var hr = inRoofHut(b) && roofHut(b); if (!inView(b) && !hr) return; (hr ? [[b.x + hr[0] * CS, b.y + hr[1] * CS - WALLH * AR, hr[2] * CS, hr[3] * CS + WALLH * AR]] : bldRects(b, EXUW + OUTDN)).forEach(function (r) {
    var a = r[0], c = r[1], d = r[0] + r[2], e = r[1] + r[3], Q = []; n++;
    P.forEach(function (p) {
      if (a >= p[2] || d <= p[0] || c >= p[3] || e <= p[1]) { Q.push(p); return; }
      if (c > p[1]) Q.push([p[0], p[1], p[2], c]); if (e < p[3]) Q.push([p[0], e, p[2], p[3]]);
      var t = Math.max(c, p[1]), u = Math.min(e, p[3]); if (a > p[0]) Q.push([p[0], t, a, u]); if (d < p[2]) Q.push([d, t, p[2], u]);
    }); P = Q;
  }); });
  if (!n) { fn(); return; }
  P.forEach(function (p) { if (p[2] - p[0] < 0.2 || p[3] - p[1] < 0.2) return; ctx.save(); ctx.beginPath(); ctx.rect(p[0], p[1], p[2] - p[0], p[3] - p[1]); ctx.clip(); try { fn(); } finally { ctx.restore(); } });
}
function worldT() { var s = scale(); ctx.setTransform(dpr * s, 0, 0, dpr * s, dpr * (VW / 2 - cam.x * s), dpr * (VH / 2 - cam.y * s)); }

// ---------- ممرات الأبواب إلى الشوارع ----------
BD.forEach(function (b) {
  var fv = FV[b.face], d0 = b.main[0], sc = b.c + d0.x + fv[0], sr = b.r + d0.y + fv[1];
  var q = [[sc, sr]], head = 0, par = {}, seen = {}, end = null;
  seen[ix(sc, sr)] = 1;
  while (head < q.length) {
    var p = q[head++];
    if (roadId[ix(p[0], p[1])]) { end = p; break; }
    for (var k = 0; k < 4; k++) {
      var nx = p[0] + DX[k], ny = p[1] + DY[k];
      if (!inB(nx, ny)) continue;
      var i = ix(nx, ny);
      if (seen[i] || !baseWalk(nx, ny) || bgrid[i] || blockG[i]) continue;
      seen[i] = 1; par[i] = p; q.push([nx, ny]);
    }
  }
  if (!end) { warns.push("no yard path " + b.id); return; }
  var p2 = end;
  while (p2) { var ii = ix(p2[0], p2[1]); if (!roadId[ii]) pathG[ii] = 1; p2 = par[ii]; }
  b.main.forEach(function (m) { var xx = b.c + m.x + fv[0], yy = b.r + m.y + fv[1]; if (inB(xx, yy) && !roadId[ix(xx, yy)] && !bgrid[ix(xx, yy)]) pathG[ix(xx, yy)] = 1; });
});

// ---------- الأشجار: كلها صفصاف (تسعة أشكال من المرجع، تتبدل حسب الفصل) ----------
var SPD = [{ n: "صفصاف", f: null }];
var TREEL = [], trng = mul(777);
var FM = { 1: 8, 2: 4, 3: 5 }; // يحافظ على نفس تسلسل الأرقام العشوائية فتبقى أماكن الأشجار كما في v7
// شكل الشجرة ونوعها من بصمة خانتها (لا من trng، فتبقى الأماكن كما هي): يُختار أول شكل لا يدخل تاجه
// على مبنى أو شارع، وإن لم يسلم شكل فالأقل تداخلًا
function treeHash(c, r, k) { var h = Math.imul(c * 374761393 + r * 668265263 + k * 2246822519, 1274126177); h ^= h >>> 13; h = Math.imul(h, 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function treeFit(t, s) {
  var x0 = t.x - s.ax * TPX, x1 = x0 + s.w * TPX, y1 = t.y + TBY - 6, y0 = t.y + TBY - s.h * TPX, bad = 0, c, r;
  if (y0 < 86) bad += Math.ceil((86 - y0) / CS) * 4;   // التاج لا يمتد فوق النهر الشمالي (الضفة عند ~82)
  for (r = Math.floor(y0 / CS); r <= Math.floor(y1 / CS); r++) for (c = Math.floor(x0 / CS); c <= Math.floor((x1 - 0.01) / CS); c++) {
    if (!inB(c, r)) { bad++; continue; }
    var i = ix(c, r); if (bgrid[i] || roadId[i]) bad++;
  }
  return bad;
}
function addTree(c, r, spi, age, extra) {
  if (FM[spi] && age >= FM[spi]) trng();
  var t = { x: c * CS + 5, y: r * CS + 5, c: c, r: r, sp: SPD[0], age: age, fruit: false, ex: extra || null,
    keep: treeHash(c, r, 1) < 0.35, lo: (treeHash(c, r, 2) - 0.5) * 0.16, ph: Math.floor(treeHash(c, r, 3) * 4) };
  treeShape(t);
  t.ht = extra == "بيت شجرة" ? Math.round(Math.sqrt(age) * 1.8 + 2) : Math.round(t.H * 0.2); // الوحدة ≈ 0.2 م
  TREEL.push(t); blockG[ix(c, r)] = 1; treeG[ix(c, r)] = 1;
}
function treeShape(t) {
  var st = Math.floor(treeHash(t.c, t.r, 4) * TSH.length), best = -1, bb = 1e9;
  for (var k = 0; k < TSH.length; k++) { var si = (st + k) % TSH.length, b = treeFit(t, TSH[si]); if (b < bb) { bb = b; best = si; } if (!b) break; }
  var tw = 0; TSH[best].tr.forEach(function (q) { tw = Math.max(tw, q[1] - q[0]); });
  t.fd = Math.max(2, Math.min(3.5, tw * TPX * 0.35));   // عمق قاعدة الساق على الأرض (وحدة)
  t.sh = best; t.bad = bb; t.W = TSH[best].w * TPX; t.H = TSH[best].h * TPX; t.cx = t.x + (TSH[best].w / 2 - TSH[best].ax) * TPX;
}
var treeG = new Uint8Array(N);   // خانات الأشجار: blockG للمسارات، أما مشي ستيفن فيصدّه الساق فقط (treeHit)
addTree(100, 84, 6, 62, "صفصاف الشارع"); addTree(108, 84, 6, 55, "صفصاف الشارع"); addTree(98, 95, 6, 48, "صفصاف الشارع");
addTree(124, 151, 1, 41, "بيت شجرة"); addTree(40, 52, 2, 14, null); addTree(48, 52, 2, 17, null);
(function () {
  var tries = 0;
  while (TREEL.length < 230 && tries < 20000) {
    tries++;
    var c = 2 + Math.floor(trng() * (GW - 4)), r = 8 + Math.floor(trng() * 212), i = ix(c, r);
    if (!baseWalk(c, r) || bgrid[i] || roadId[i] || pathG[i] || blockG[i]) continue;
    if ((c >= 2 && c <= 8) || c > 193) continue; // بعيد عن السكة وعن طرف الغابة الشرقية
    if (c >= 110 && c <= 132 && r >= 146 && r <= 165) continue;
    var bad = false, dc, dr;
    for (dr = -2; dr <= 2 && !bad; dr++) for (dc = -2; dc <= 2 && !bad; dc++) {
      if (!inB(c + dc, r + dr)) continue;
      var j = ix(c + dc, r + dr);
      if (bgrid[j] || (blockG[j] && Math.abs(dc) < 2 && Math.abs(dr) < 2)) bad = true;
      if (pathG[j] && Math.abs(dc) <= 1 && Math.abs(dr) <= 1) bad = true;
    }
    // بعيدة عن الشارع: تاج الشجرة (فوق الجذع وعلى جانبيه) ما يدخل على الرصيف أو الأسفلت
    for (dr = -5; dr <= 1 && !bad; dr++) for (dc = -4; dc <= 4 && !bad; dc++) if (inB(c + dc, r + dr) && roadId[ix(c + dc, r + dr)]) bad = true;
    if (bad) continue;
    addTree(c, r, Math.floor(trng() * 8), 4 + Math.floor(trng() * 80), null);
  }
  // نقل الأشجار التي يدخل تاجها على شارع أو مبنى أو يمتد فوق النهر الشمالي إلى أقرب خانة يسلم فيها شكل كامل
  // (بعد التوزيع، فتبقى بقية الأشجار في أماكنها)
  TREEL.forEach(function (t) {
    if (!t.bad || t.ex == "بيت شجرة") return;
    var i0 = ix(t.c, t.r); blockG[i0] = 0; treeG[i0] = 0;
    for (var R = 1; R <= 16; R++) {
      var bestC = null, bd = 1e9;
      for (var dr = -R; dr <= R; dr++) for (var dc = -R; dc <= R; dc++) {
        if (Math.max(Math.abs(dc), Math.abs(dr)) != R) continue;
        var c = t.c + dc, r = t.r + dr; if (!inB(c, r) || r < 8 || r > 219) continue;
        var j = ix(c, r); if (!baseWalk(c, r) || bgrid[j] || roadId[j] || pathG[j] || blockG[j]) continue;
        if ((c >= 2 && c <= 8) || c > 193 || (c >= 110 && c <= 132 && r >= 146 && r <= 165)) continue;
        var ok = true;
        for (var er = -2; er <= 2 && ok; er++) for (var ec = -2; ec <= 2 && ok; ec++) {
          if (!inB(c + ec, r + er)) continue;
          var q = ix(c + ec, r + er);
          if (bgrid[q] || (blockG[q] && Math.abs(ec) < 2 && Math.abs(er) < 2) || (pathG[q] && Math.abs(ec) <= 1 && Math.abs(er) <= 1)) ok = false;
        }
        for (var er2 = -2; er2 <= 2 && ok; er2++) for (var ec2 = -4; ec2 <= 4 && ok; ec2++) if (inB(c + ec2, r + er2) && treeG[ix(c + ec2, r + er2)]) ok = false;   // لا تتكدّس المنقولة فوق جاراتها
        if (!ok) continue;
        var u = { x: c * CS + 5, y: r * CS + 5, c: c, r: r }, fit = false;
        for (var k = 0; k < TSH.length && !fit; k++) if (!treeFit(u, TSH[k])) fit = true;
        if (!fit) continue;
        var d = dc * dc + dr * dr; if (d < bd) { bd = d; bestC = [c, r]; }
      }
      if (bestC) { t.c = bestC[0]; t.r = bestC[1]; t.x = t.c * CS + 5; t.y = t.r * CS + 5; break; }
    }
    treeShape(t); t.ht = Math.round(t.H * 0.2); blockG[ix(t.c, t.r)] = 1; treeG[ix(t.c, t.r)] = 1;
  });
})();

// ---------- عناصر الخارج (جرس، آبار، صخور، فطر...) بأماكن عشوائية ثابتة ----------
var OBJS = [];
(function () {
  if (!OUTD || !OUTD.items) return;
  var orng = mul(31337), used = {};
  OUTD.items.forEach(function (it) {
    if (it.sys) return;   // تُنشأ من نظامها الخاص
    var tries = 0, rad = it.size >= 20 ? 3 : (it.size >= 12 ? 2 : 1);
    if (it.at) {
      it.at.forEach(function (a) {
        OBJS.push({ it: it, x: a[0], y: a[1] });
        var c0 = Math.floor(a[0] / CS), r0 = Math.floor(a[1] / CS), dc, dr;
        for (dr = -rad - 1; dr <= rad; dr++) for (dc = -rad; dc <= rad; dc++) if (inB(c0 + dc, r0 + dr)) used[ix(c0 + dc, r0 + dr)] = 1;
      });
      return;
    }
    var need = it.count || 1;
    if (it.zone == "field") {
      while (need > 0 && tries < 6000) {
        tries++;
        var p = fieldSpot(orng, it.px == "pebble");
        if (p) { OBJS.push({ it: it, x: p.x, y: p.y }); need--; }
      }
      return;
    }
    while (need > 0 && tries < 6000) {
      tries++;
      var c = 3 + Math.floor(orng() * (GW - 6)), r = 9 + Math.floor(orng() * 210), bad = false, dc, dr;
      if (!baseWalk(c, r) || (c >= 2 && c <= 8) || c > 195) continue;
      if (c * CS > FIELD.x - 20 && c * CS < FIELD.x + FIELD.w + 20 && r * CS > FIELD.y - 20 && r * CS < FIELD.y + FIELD.h + 20) continue;
      for (dr = -rad; dr <= rad && !bad; dr++) for (dc = -rad; dc <= rad && !bad; dc++) {
        if (!inB(c + dc, r + dr)) { bad = true; break; }
        var j = ix(c + dc, r + dr);
        if (bgrid[j] || roadId[j] || pathG[j] || blockG[j] || used[j]) bad = true;
      }
      if (bad) continue;
      for (dr = -rad; dr <= rad; dr++) for (dc = -rad; dc <= rad; dc++) used[ix(c + dc, r + dr)] = 1;
      OBJS.push({ it: it, x: c * CS + 5 + (orng() - 0.5) * 4, y: r * CS + 8 + (orng() - 0.5) * 4 });
      need--;
    }
  });
})();
// مكان فاضي داخل ملعب الحصى (بعيد عن المرمى والمقعد والبئر والأغراض الثانية)
function fieldSpot(rnd, peb) {   // peb: حصاة صغيرة تقترب من أخواتها
  var x = FIELD.x + 12 + rnd() * (FIELD.w - 24), y = FIELD.y + 14 + rnd() * (FIELD.h - 24);
  if (x > FIELD.x + 22 && x < FIELD.x + 96 && y < FIELD.y + 46) return null;         // المرمى
  if (x > FIELD.x + 64 && x < FIELD.x + 116 && y > FIELD.y + FIELD.h - 30) return null; // المقعد
  for (var k = 0; k < OBJS.length; k++) {
    var o = OBJS[k], R = o.it.size >= 25 ? 24 : (peb && o.it.px == "pebble" ? 2.2 : peb ? 5 : 9);
    if (Math.abs(o.x - x) < R && Math.abs(o.y - y) < R) return null;
  }
  return { x: x, y: y };
}
// هل صورة العنصر موجودة؟ (لو لا، يُرسم الشكل القديم)
function hasObjImg(id) {
  var it = OUTD && OUTD.items && OUTD.items.filter(function (x) { return x.id == id; })[0];
  return !!(it && (it.px || (it.img && IMAGES[it.img.other])));
}
function objRect(o, im) {
  if (im._gx != null) { var s = im._s || 4; return { x: o.x - im._gx / s, y: o.y - im._gy / s, w: im.width / s, h: im.height / s }; }   // رسم بالكود: 4 بكسل لكل وحدة، والمرساة عند القاعدة
  var w = o.it.size, h = w * im.naturalHeight / im.naturalWidth; return { x: o.x - w / 2, y: o.y - h, w: w, h: h };
}
// الظلال الأرضية: ظل الشجرة (تاجها المخرّم وساقها) + ظلال العناصر + العناصر المسطحة
function drawGroundObjs(vt, vx0, vy0, vx1, vy1) {
  var tsf = OUTD && OUTD.treeShadow && OUTD.treeShadow.other, tsh = tsf && imgOK(IIMG[tsf]) ? IIMG[tsf] : null;
  // قوة الظل: أوضح في شمس النهار، وتخف مع الغيم والضباب والليل
  var day = (1 - nightAmt()) * (1 - 0.7 * wxOC()) * (1 - 0.6 * wxIs("fog")), ga = 0.16 + 0.3 * day;
  ctx.globalAlpha = ga;
  vt.forEach(function (t) {
    if (t.ex == "بيت شجرة") {   // شجرة الجوز: الظل القديم
      if (tsh && !treeBare(treeState(t))) { ctx.globalAlpha = 1; var sc = 0.75 * Math.min(t.W, 84) / 52; ctx.drawImage(tsh, t.cx - 68 * sc - 0.09 * t.W, t.y + 2 - 105 * sc, 128 * sc, 128 * sc); ctx.globalAlpha = ga; }
      return;
    }
    var im = TATL[treeShadowKey(treeState(t))], s = TSH[t.sh].s; if (!treeImgOK(im)) return;
    ctx.drawImage(im, s.x, 0, s.w, s.h, t.x + s.ox * TPX, t.y + TBY + s.oy * TPX, s.w * TPX, s.h * TPX);
  });
  ctx.globalAlpha = 1;
  OBJS.forEach(function (o) {
    if (o.x < vx0 - 100 || o.x > vx1 + 100 || o.y < vy0 - 10 || o.y > vy1 + 60) return;
    var im = objSetImg(o, o.it.img); if (!im) return;
    var q = objRect(o, im), sh = o.it.px ? null : objSetImg(o, o.it.shadow);   // المرسوم بالكود ظله في رسمه
    if (sh) ctx.drawImage(sh, q.x, q.y, q.w, q.h);
    if (o.it.flat) ctx.drawImage(im, q.x, q.y, q.w, q.h);
  });
}
function drawObj(o) {
  var im = objSetImg(o, o.it.img); if (!im || o.it.flat) return; var q = objRect(o, im);
  if (o.it.fade) { ctx.globalAlpha = seeA("o:" + o.it.id, seeBehind(q.x, q.y, q.w, q.h, o.y - (o.it.back || 0)), 0.3); ctx.drawImage(im, q.x, q.y, q.w, q.h); ctx.globalAlpha = 1; return; }   // يشفّ إذا صار اللاعب خلفه
  ctx.drawImage(im, q.x, q.y, q.w, q.h);
}
function objHit(wx, wy) {
  for (var i = OBJS.length - 1; i >= 0; i--) {
    var o = OBJS[i]; if (!o.it.name) continue;
    var im = objSetImg(o, o.it.img); if (!im) continue;
    var q = objRect(o, im);
    if (wx >= q.x && wx < q.x + q.w && wy >= q.y && wy < q.y + q.h) return { t: o.it.name, l: o.it.info || [], x: q.x + q.w / 2, y: q.y + q.h / 2, r: q.w / 2 };
  }
  return null;
}

// ======================= الرسم البكسلي =======================
// كل الرسم هنا بوحدات "بكسل فني" (البكسل الفني = AR وحدة عالم)، ثم يُكبَّر بدون تنعيم
var YS = { crates: [22, 10], flowers: [20, 9], bench: [18, 7], chairs: [16, 8], mint: [10, 8], laundry: [29, 10], table: [18, 12], birdcage: [12, 12],
  roses: [12, 12], gravel: [24, 14], cart: [18, 15], posters: [18, 11], hoop: [12, 12], swing: [22, 14],
  barrels: [20, 12], basil: [21, 9], bike: [17, 10], coal: [17, 10], lamp: [8, 11], fence: [20, 7] };

// ---- الصور: أطالس الصفصاف (TATL) والأرضيات والأثاث ----
var GIMG = [], PIMG = {}, IIMG = {};
// ---- صور الأثاث من ملفات Thornfield/furniture (v197) ----
var PXS_IM = [], PXS_ID = null;
// يرسم صورة القطعة في لوحتها. (ox, oy) أصل القطعة بالبكسل. حالة بلا صورة تأخذ أول صورة للقطعة، وصورة ناقصة تظهر ظلًّا
function pxsDraw(g, id, key, ox, oy, w, h) {
  if (!PXS_ID) { PXS_ID = {}; if (PXS) Object.keys(PXS.map).forEach(function (k) { var i = k.slice(0, k.indexOf("|")); if (!PXS_ID[i]) PXS_ID[i] = PXS.map[k]; }); }
  var m = PXS && PXS.map[id + "|" + key]; if (!m) { m = PXS_ID[id]; dgBad("pxs" + id, "لا صورة لحالة " + id + " " + key); }
  var im = m && PXS_IM[m[0]]; if (im && im.naturalWidth) { g.imageSmoothingEnabled = false; g.drawImage(im, Math.round(ox) + m[1], Math.round(oy) + m[2]); return true; }
  dgBad("pxi" + id, "صورة ناقصة: " + (m ? PXS.files[m[0]] : id)); g.fillStyle = "rgba(70,58,50,0.55)"; g.fillRect(w * 0.15, h * 0.3, w * 0.7, h * 0.65); return false;
}
// ---- صور الأغراض من ملفات Thornfield/items (v202): ملف لكل غرض فيه كل حالاته، يُفك عند أول ظهور له ----
var FGI = __FGI__, LYI = __LYI__, PCI = __PCI__, IXI = __IXI__, IXP = dtMap("dtX"), IX_CV = {}, IX_N = 0;
// فك ضغط deflate وملف PNG مباشرة (بلا انتظار تحميل): 8 بت، ألوان مفهرسة أو RGB أو RGBA أو رمادي، بلا تشابك
function ixInflate(b, p, out) {
  var LB = [3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258], LX = [0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0], DB = [1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577], DX_ = [0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13], CO = [16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];
  var bit = 0, n = 0, o = 0, end, type, i;
  function bits(k) { while (n < k) { bit |= b[p++] << n; n += 8; } var v = bit & (1 << k) - 1; bit >>>= k; n -= k; return v; }
  function tree(L) { var c = new Uint16Array(16), of = new Uint16Array(16), s = new Uint16Array(L.length), j; for (j = 0; j < L.length; j++) c[L[j]]++; c[0] = 0; for (j = 1; j < 16; j++) of[j] = of[j - 1] + c[j - 1]; for (j = 0; j < L.length; j++) if (L[j]) s[of[L[j]]++] = j; return [c, s]; }
  function sym(t) { var code = 0, first = 0, ix = 0; for (var l = 1; l < 16; l++) { if (!n) { bit = b[p++]; n = 8; } code |= bit & 1; bit >>>= 1; n--; var c = t[0][l]; if (code - c < first) return t[1][ix + code - first]; ix += c; first = first + c << 1; code <<= 1; } throw new Error("png"); }
  do {
    end = bits(1); type = bits(2);
    if (!type) { bit = 0; n = 0; var len = b[p] | b[p + 1] << 8; p += 4; out.set(b.subarray(p, p + len), o); p += len; o += len; continue; }
    var lt, dt, L = [];
    if (type == 1) { for (i = 0; i < 288; i++) L.push(i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8); lt = tree(L); L = []; for (i = 0; i < 30; i++) L.push(5); dt = tree(L); }
    else { var hl = bits(5) + 257, hd = bits(5) + 1, hc = bits(4) + 4, cl = []; for (i = 0; i < 19; i++) cl.push(0); for (i = 0; i < hc; i++) cl[CO[i]] = bits(3); var ct = tree(cl);
      while (L.length < hl + hd) { var s = sym(ct), r, v = 0; if (s < 16) { L.push(s); continue; } if (s == 16) { v = L[L.length - 1]; r = 3 + bits(2); } else r = s == 17 ? 3 + bits(3) : 11 + bits(7); while (r--) L.push(v); }
      lt = tree(L.slice(0, hl)); dt = tree(L.slice(hl)); }
    for (;;) { var q = sym(lt); if (q < 256) out[o++] = q; else if (q == 256) break; else { q -= 257; var ln = LB[q] + bits(LX[q]), d = sym(dt), ds = DB[d] + bits(DX_[d]); while (ln--) { out[o] = out[o - ds]; o++; } } }
  } while (!end && o < out.length);
}
function ixPng(b64, idx) { // idx: أرقام الألوان وجدولها بدل البكسلات (الصور المفهرسة)
  var t = atob(b64), b = new Uint8Array(t.length), i, p = 8, W, H, dep, ty, pal, tr, parts = [], tot = 0; for (i = 0; i < t.length; i++) b[i] = t.charCodeAt(i);
  function u32(q) { return b[q] * 16777216 + (b[q + 1] << 16 | b[q + 2] << 8 | b[q + 3]); }
  while (p < b.length) { var ln = u32(p), nm = String.fromCharCode(b[p + 4], b[p + 5], b[p + 6], b[p + 7]), q = p + 8; if (nm == "IHDR") { W = u32(q); H = u32(q + 4); dep = b[q + 8]; ty = b[q + 9]; if (dep != 8 || b[q + 12]) return null; } else if (nm == "PLTE") pal = b.subarray(q, q + ln); else if (nm == "tRNS") tr = b.subarray(q, q + ln); else if (nm == "IDAT") { parts.push(b.subarray(q, q + ln)); tot += ln; } else if (nm == "IEND") break; p = q + ln + 4; }
  var z = new Uint8Array(tot), k = 0; parts.forEach(function (a) { z.set(a, k); k += a.length; });
  var ch = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[ty], S = W * ch, raw = new Uint8Array((S + 1) * H), im = idx ? { w: W, h: H, a: new Uint8Array(W * H), pal: pal } : new ImageData(W, H), D = im.data, x, y; if (idx && ty != 3) return null; ixInflate(z, 2, raw);
  for (y = 0; y < H; y++) { var r = y * (S + 1), f = raw[r++], u = r - S - 1;
    if (f) for (x = 0; x < S; x++) { var A = x >= ch ? raw[r + x - ch] : 0, B = y ? raw[u + x] : 0, C = y && x >= ch ? raw[u + x - ch] : 0, pr = A; if (f == 2) pr = B; else if (f == 3) pr = A + B >> 1; else if (f == 4) { var pp = A + B - C, pa = Math.abs(pp - A), pb = Math.abs(pp - B), pc = Math.abs(pp - C); pr = pa <= pb && pa <= pc ? A : pb <= pc ? B : C; } raw[r + x] = raw[r + x] + pr & 255; }
    if (idx) { im.a.set(raw.subarray(r, r + W), y * W); continue; }
    for (x = 0; x < W; x++) { var j = (y * W + x) * 4, v = r + x * ch; if (ty == 3) { var c = raw[v]; D[j] = pal[c * 3]; D[j + 1] = pal[c * 3 + 1]; D[j + 2] = pal[c * 3 + 2]; D[j + 3] = tr && c < tr.length ? tr[c] : 255; } else if (ch > 2) { D[j] = raw[v]; D[j + 1] = raw[v + 1]; D[j + 2] = raw[v + 2]; D[j + 3] = ch == 4 ? raw[v + 3] : 255; } else { D[j] = D[j + 1] = D[j + 2] = raw[v]; D[j + 3] = ch == 2 ? raw[v + 1] : 255; } } }
  return im;
}
function ixImg(f) { // بكسلات الملف كما هي
  var im = null; try { im = IXP && IXP[f] && ixPng(IXP._t.slice(IXP[f][0], IXP[f][1])); } catch (e) { im = null; }
  if (!im) { dgBad("ix" + f, "صورة غرض لا تُقرأ: " + f); im = new ImageData(1, 1); } return im;
}
function ixRaw(f) { // الصورة المفهرسة: { w, h, a أرقام الألوان, pal }
  var im = null; try { im = IXP && IXP[f] && ixPng(IXP._t.slice(IXP[f][0], IXP[f][1]), 1); } catch (e) { im = null; }
  if (!im) { dgBad("ix" + f, "صورة غرض لا تُقرأ: " + f); im = { w: 1, h: 1, a: new Uint8Array(1), pal: new Uint8Array(768) }; } return im;
}
// ملف الغرض مفكوكًا. تبقى آخر 60 صورة فقط، والباقي يُفك من جديد عند الحاجة
function ixSheet(f) {
  var c = IX_CV[f]; if (c) return c; var im = ixImg(f); IX_N += im.width * im.height; if (IX_N > 5e6) { IX_CV = {}; IX_N = im.width * im.height; } // سقف 20MB للأوراق المفكوكة
  c = mk(im.width, im.height); c.getContext("2d").putImageData(im, 0, 0); return (IX_CV[f] = c);
}
// صورة دالة رسم من Thornfield/pics.json (تصدّرها tools/bake_fn.js): لوحة جديدة بخصائصها، أو كائن فيه لوحات. المفتاح الذي لا صورة له يأخذ أقرب مفتاح
function PXF(f, k) {
  var R = PCI && PCI.fn[f] || {}, E = R[k]; if (typeof E == "string") E = R[E];
  if (E == null) { dgBad("px" + f + k, "لا صورة للرسمة " + f + " " + k); var q, n, b = -1; k = String(k); for (q in R) { for (n = 0; n < q.length && q.charAt(n) == k.charAt(n); n++); if (n > b && q.charAt(0) != "~") { b = n; E = R[q]; } } if (typeof E == "string") E = R[E]; if (E == null) return mk(1, 1); }
  return pxfCv(E, R);
}
function pxfCv(E, R) {
  if (!Array.isArray(E)) { if (!E || !E.o) return E ? E.v : null; var r = E.a ? [] : {}, q; for (q in E.o) r[q] = pxfCv(E.o[q], R); return r; }
  var c = E[10] ? pxfCv(R[E[10]], R) : mk(E[7], E[8]), g = c.getContext("2d"), k; if (E[3]) { g.imageSmoothingEnabled = false; var f = PCI.files[E[0]], q = ixSheet(f); g.drawImage(q, E[1], E[2], E[3], E[4], E[5], E[6], E[3], E[4]); g.imageSmoothingEnabled = true; if (E[3] * E[4] > q.width * q.height * 0.8 && IX_CV[f]) { IX_N -= q.width * q.height; delete IX_CV[f]; } } // ملف بصورة واحدة لا تبقى منه نسختان
  if (E[9]) for (k in E[9]) c[k] = E[9][k]; return c;
}
// يضع صورة جاهزة من pics.json على لوحة رسم في موضعها (تصدّرها tools/bake_runs.js)
// itK: صنف الغرض (الصور باسم الصنف). pxH: رمز البيت الذي يُرسم الآن
function itK(id) { var d = PKDEF[id]; return d ? d.item : id; }
function bkS(id) { var i = itK(id), h = i.slice(0, 3); return hs(i + (h == "rk_" ? "#r1" : h == "ko_" ? "#k1" : "#1")); } // بذرة شكل الكتاب: من نوعه، فكل نسخة منه بالمقاس نفسه
function pxH() { return KO_ON ? "k" : RK_ON ? "r" : KB_ON ? "b" : ""; }
// PXA: القيمة نفسها إن كان لها رسم، وإلا "*"
function PXA(v, L) { return L.split("|").indexOf(v) >= 0 ? v : "*"; }
function PXB(g, f, k, x, y) {
  var R = PCI && PCI.fn[f] || {}, E = R[k], n; if (typeof E == "string") E = R[E];
  if (E == null) { dgBad("pd" + f + k, "لا صورة للكتلة " + f + " " + k); E = pxNear(R, k); if (!E) return 0; } n = E[9] && E[9].n || 0; if (!E[3]) return n;
  var s = ixSheet(PCI.files[E[0]]), a = g.imageSmoothingEnabled, sx = E[1], sy = E[2]; if (typeof KO_TR != "undefined" && KO_TR && KO_TM) { s = pxdTint(s, E, KO_TM); sx = sy = 0; }
  g.imageSmoothingEnabled = false; g.drawImage(s, sx, sy, E[3], E[4], E[5] + Math.round(x || 0), E[6] + Math.round(y || 0), E[3], E[4]); g.imageSmoothingEnabled = a; return n;
}
// مفتاح بلا صورة: أقرب مفاتيح الكتلة نفسها إليه
function pxNear(R, k) {
  var q = String(k).split("|"), b = null, m = -1, i, j, t, p, a; for (i in R) { p = i.split("|"); if (p[0] != q[0] || p.length != q.length) continue; for (t = 0, j = 1; j < p.length; j++) if (p[j] === q[j]) t += 1; else { a = Math.abs(p[j] - q[j]); if (a >= 0) t += 0.9 / (1 + a); } if (t > m) { m = t; b = i; } }
  b = b == null ? null : R[b]; return typeof b == "string" ? R[b] : b;
}
// PXT: صورة واحدة لكل الألوان. الرمادي فيها (128) درجات اللون الأول، والأحمر (128،0،0) درجات الثاني، وما عداهما ثابت
var PXT_C = {}, PXT_N = 0;
function pxtMap(c, c2) {
  var A = khRgb(c), B = khRgb(c2 || c);
  return function (h) { var r = parseInt(h.slice(1, 3), 16), q = parseInt(h.slice(3, 5), 16), b = parseInt(h.slice(5, 7), 16), T = r == q && q == b ? A : c2 && q == b && r > q ? B : 0, v; if (!T) return h; v = T == A ? r : q ? 128 + q * 127 / 255 : r;
    return "rgb(" + T.map(function (x) { return Math.round(v > 128 ? x + (255 - x) * (v - 128) / 127 : x * v / 128); }).join(",") + ")"; };
}
function PXT(g, f, k, x, y, c, c2) {
  var R = PCI && PCI.fn[f] || {}, E = R[k], m, s, K, a = g.imageSmoothingEnabled; if (typeof E == "string") E = R[E];
  if (E == null) { dgBad("pd" + f + k, "لا صورة للكتلة " + f + " " + k); E = pxNear(R, k); if (!E) return 0; } if (!E[3]) return E[9] && E[9].n || 0;
  if (typeof KO_TR != "undefined" && KO_TR && KO_TM) { m = pxtMap(c, c2); s = pxdTint(ixSheet(PCI.files[E[0]]), E, function (h) { return KO_TM(m(h)); }); }
  else { K = [f, k, c, c2].join("~"); s = PXT_C[K]; if (!s) { if (++PXT_N > 400) { PXT_C = {}; PXT_N = 1; } s = PXT_C[K] = pxdTint(ixSheet(PCI.files[E[0]]), E, pxtMap(c, c2)); } }
  g.imageSmoothingEnabled = false; g.drawImage(s, E[5] + Math.round(x || 0), E[6] + Math.round(y || 0)); g.imageSmoothingEnabled = a; return E[9] && E[9].n || 0;
}
// PXW: صورة على لوحة العالم في موضعها، 8 بكسلات لكل وحدة
function PXW(f, k, x, y) {
  var R = PCI && PCI.fn[f] || {}, E = R[k], a = ctx.imageSmoothingEnabled; if (typeof E == "string") E = R[E];
  if (E == null) { dgBad("pw" + f + k, "لا صورة للكتلة " + f + " " + k); E = pxNear(R, k); if (!E) return; } if (!E[3]) return;
  ctx.imageSmoothingEnabled = false; ctx.drawImage(ixSheet(PCI.files[E[0]]), E[1], E[2], E[3], E[4], x + E[5] / 8, y + E[6] / 8, E[3] / 8, E[4] / 8); ctx.imageSmoothingEnabled = a;
}
function PXJ(v) { return typeof v == "object" && v ? JSON.stringify(v) : v; } // قائمة صغيرة داخل المفتاح
// نسخة ملوّنة من الصورة: كل لون يمر بالدالة نفسها التي تلوّن قطع البيوت الأخرى
function pxdTint(s, E, m) {
  var c = mk(E[3], E[4]), g = c.getContext("2d"), im, D, i, M = {}, k, v; g.drawImage(s, E[1], E[2], E[3], E[4], 0, 0, E[3], E[4]); im = g.getImageData(0, 0, E[3], E[4]); D = im.data;
  for (i = 0; i < D.length; i += 4) if (D[i + 3]) { k = D[i] << 16 | D[i + 1] << 8 | D[i + 2]; v = M[k]; if (!v) { g.fillStyle = m("#" + (k + 16777216).toString(16).slice(1)); v = g.fillStyle; v = M[k] = [parseInt(v.slice(1, 3), 16), parseInt(v.slice(3, 5), 16), parseInt(v.slice(5, 7), 16)]; } D[i] = v[0]; D[i + 1] = v[1]; D[i + 2] = v[2]; }
  g.putImageData(im, 0, 0); return c;
}
function loadImgs(done) {
  var jobs = [], seen = {}, cnt = 0;
  TCFG.files.forEach(function (fn) { jobs.push([TCFG.dir + fn, function (im) { TATL[fn.replace(".png", "")] = im; }]); });
  TILES.forEach(function (f, i) { jobs.push([f, function (im) { GIMG[i] = im; }]); });
  PLACED.forEach(function (p) { if (p.file && !seen[p.file]) { seen[p.file] = 1; jobs.push([p.file, function (im) { PIMG[p.file] = im; }]); } });
  var iFiles = [];
  if (INTR.floor) for (var ik in INTR.floor) iFiles.push(INTR.floor[ik]);
  ["wallInner", "wallOuter"].forEach(function (k) { if (INTR[k]) iFiles.push(INTR[k]); });
  if (INTR.rooms) for (var rk in INTR.rooms) { if (INTR.rooms[rk].floor) iFiles.push(INTR.rooms[rk].floor); if (INTR.rooms[rk].wall) iFiles.push(INTR.rooms[rk].wall); }
  function addSet(o) { if (o) for (var sk in o) if (o[sk]) iFiles.push(o[sk]); }
  if (OUTD) { addSet(OUTD.treeShadow); if (OUTD.ground) addSet(OUTD.ground.files); (OUTD.items || []).forEach(function (it) { addSet(it.img); addSet(it.shadow); }); }
  iFiles.forEach(function (fn) { if (!seen["i:" + fn]) { seen["i:" + fn] = 1; jobs.push([fn, function (im) { IIMG[fn] = im; }]); } });
  if (PXS) PXS.files.forEach(function (f, i) { jobs.push(["@" + f, function (im) { PXS_IM[i] = im; }]); });
  if (MISSING.length) gameLog("صور ناقصة في مجلد الصور: " + MISSING.join("، "));
  function ok() { cnt++; if (cnt >= jobs.length) { IMAGES._t = ""; done(); } } // فُكّت كلها، فلا حاجة لنصّها
  if (!jobs.length) { done(); return; }
  jobs.forEach(function (j) {
    var im = new Image(), q = IMAGES[j[0]], data = q && IMAGES._t.slice(q[0], q[1]);
    j[1](im);
    im.onload = ok; im.onerror = ok;
    if (data) im.src = data; else ok();
  });
}
// ---------- الصور الموضوعة (أثاث وغيره) ----------
function placedRect(p) {
  var b = p.building ? BID[p.building] : null;
  return { b: b, x: (b ? b.x : 0) + p.c * CS, y: (b ? b.y : 0) + p.r * CS, w: (p.w || 1) * CS, h: (p.h || 1) * CS };
}
function placedVisible(p, m) {
  var q = placedRect(p);
  if (!q.b) return true;
  return inView(q.b) && shownFloor(q.b, m) === (p.floor || 0);
}
function drawPlaced(m) {
  PLACED.forEach(function (p) {
    if (!placedVisible(p, m)) return;
    var im = PIMG[p.file], q = placedRect(p);
    if (imgOK(im)) ctx.drawImage(im, q.x, q.y, q.w, q.h);
  });
}
function placedHit(wx, wy, m) {
  var i, p, q;
  for (i = PLACED.length - 1; i >= 0; i--) {
    p = PLACED[i]; if (!placedVisible(p, m)) continue;
    q = placedRect(p);
    if (wx >= q.x && wx < q.x + q.w && wy >= q.y && wy < q.y + q.h)
      return { t: p.title || p.id || "عنصر", l: p.info || [], x: q.x + q.w / 2, y: q.y + q.h / 2, r: Math.max(q.w, q.h) / 2 };
  }
  return null;
}
function imgOK(im) { return !!(im && im.complete && im.naturalWidth); }
// مركز التاج وحجمه (للنقر)
function treeCrown(t) {
  if (t.ex == "بيت شجرة") return { x: t.x, y: t.y - 55, r: 36 };
  return { x: t.cx, y: t.y + TBY - t.H * 0.58, r: Math.max(t.W * 0.42, t.H * 0.36) };
}

// ---- واجهات المباني بدقة عالية: الأسطح، الجدران، النوافذ، الأبواب، اللافتات ----
// الدقة صارت 4 أضعاف القديمة: 20 بكسل لكل خانة = بكسلين لكل وحدة عالم (نفس دقة الشوارع والغرف المخصصة).
// اللوحة فيها هامش حول المبنى (للمظلات واللافتات البارزة والدرجات). كل بكسل يُحسب بيدنا ثم يُوضع مرة وحدة (putImageData).
// المرجع: وصف كل مبنى باللوربوك (لون الطوب أو الخشب، القرميد، النوافذ، الأبواب، اللافتات).
var EXR = 4, EP = AP * EXR, EFH = FHP * EXR, EXK = CS / EP, EXPX = 24, EXPB = 10;
// EXU: السقف مرفوع على الشاشة بارتفاع جدار الطابق (29 وحدة)، فحافته الخلفية = أعلى الجدار الشمالي من الداخل،
//      ومن يقف خلف البيت يختفي وراءه. EXFL: ارتفاع الدور الواحد على الواجهة بوحدات العالم
var EXU = (INTR.wallH || 7) * EXR, EXDH = (INTR.doorH || 11) * EXR, EXPT = 16 + EXU, EXUW = EXU * EXK, EXFL = EFH * EXK;
// تفاصيل كل مبنى. rm مادة السقف: rt قرميد مقوّس، tl قرميد مسطح، sl أردواز، sg شنكل، wd ألواح خشب، mt صفيح مموّج
//   rt: "f" سطح مستوٍ بحصى ومعدات (المستشفى)، "t" سطح مبلّط يُطلع له (الثانوية). age: القِدم (طحالب، وسخ، تسويد)
//   rs شكل السقف: h هرمي (الافتراضي)، gx جملوني قمته شرق-غرب، gy جملوني قمته شمال-جنوب (مثلث الجدار من قدام)، fl مسطح.
//   fire: فيه مدفأة حطب → مدخنة (ما في بيت محدد له مدفأة لسا)
//   disp: نوع واجهة المحل الزجاجية، icon: صورة اللافتة البارزة عند الباب الجانبي، wf: لون إطار النوافذ
var EXST = {
  g1: { rm: "sg", rs: "gx", age: 0.35, disp: "grocery", icon: "basket", brk: 1, gut: "#5a5e62" },
  g2: { rm: "wd", rs: "gy", age: 0.55, peel: 1, disp: "flowers", icon: "flower", bask: 1 },
  g3: { rm: "tl", age: 0.3, ant: 1 },
  g4: { rm: "sg", rs: "gy", age: 0.3, wf: "#3d8a55", sh: 0, disp: "cafe", icon: "cup" },
  g5: { rm: "sl", age: 0.3, curt: "lace" },
  s1: { rt: "f", age: 0.25, curt: "blinds", icon: "cross", canopy: "slab" },
  s2: { rm: "rt", age: 0.3, disp: "bakery", icon: "bread" },
  s3: { rm: "sl", age: 0.25, ant: 1 },
  s4: { rm: "rt", age: 0.2, wf: "#3d8a55", sh: 0 },
  s5: { rm: "sg", rs: "gx", age: 0.3, disp: "discs", icon: "disc", posters: 1, nnOff: ["ذاكرة الأ", "ش"], neonH: [11, 21] },
  yam: { rs: "fl", rm: "rt", age: 0.15 },
  ade: { rm: "rt", age: 0.2, wf: "#c8382e", sh: 0, laundry: 1 },
  hs: { rt: "t", age: 0.75, curt: "blinds", gpanel: 1 },
  jul: { rm: "sg", age: 0.25, flc: ["#d98a6a", "#8fbf9f"], wfj: ["#f2c94a", "#7a4a9a", "#3d9a9a", "#e8705a"] },
  nei: { rs: "fl", rm: "sg", age: 0.3, icon: "heart", canopy: "slab" },
  ele: { rm: "rt", age: 0.25, icon: "bee", canopy: "slab", draw: 1 },
  del: { rm: "tl", age: 0.3, irish: 1 },
  hut: { rm: "mt", rs: "gx", age: 1, cloth: 1 },
  tav: { rm: "sl", rs: "gx", age: 0.6, icon: "raven", neonH: [17, 3] },
  sta: { rm: "sl", rs: "gx", age: 0.85, broken: 1, canopy: "slab" },
  r1: { rm: "tl", age: 0.2 },
  r2: { rm: "sl", age: 0.5, curt: "dark" },
  r3: { rm: "rt", age: 0.2 },
  r4: { rm: "sg", age: 0.3 },
  r5: { rm: "sl", age: 0.2, ivy: 1 },
  sut: { rm: "sl", age: 0.9, ant: 1 },
  dot: { rm: "tl", age: 0.25, curt: "lace" },
  hor: { rs: "fl", rm: "sg", age: 0.2, ant: 1 }
};
// لوح بكسلات (RGBA) بإزاحة: الإحداثيات بوحدات المبنى، والهامش يدخل بالسالب
function XC(h) { return hexRGB(h); }
function xs(c, a) { var t = a < 0 ? 0 : 255, p = Math.min(1, Math.abs(a)); return [c[0] + (t - c[0]) * p, c[1] + (t - c[1]) * p, c[2] + (t - c[2]) * p]; }
function xm(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }

// ---------- إعدادات المبنى ----------

// ---------- الجدران ----------
// نسيج الجدار: b طوب، s ألواح خشب أفقية، p لياسة، k حجر. الإحداثيات مطلقة عشان صفوف الطوب تتطابق بين الأجزاء
// وسخ قرب الأرض وتسويد المباني القديمة وخيوط مطر طويلة
// حزام بين الأدوار
// القاعدة الحجرية تحت الجدار + تماس الأرض
// العتبة العلوية فوق النافذة/الباب

// ---------- النوافذ ----------
// الزجاج الشفاف (@@GLZ في ThornfieldBehavior.js): EX_IN لون ما خلف الزجاج أثناء استخراج شفافيته، و EX_GLZ تأخذ بكسلات الواجهة، و NIGHT_GLASS النوافذ المضاءة ليلًا
var EX_IN = null, EX_GLZ = null, NIGHT_GLASS = null, DOOR_SEE = null; // DOOR_SEE(صورة الضلفة، نوعها، ظلمة الوجه): الصورة نفسها وزجاجها شفاف
var EX_CURH = null; // (b, [طابق، صف، أول خانة، آخر خانة]) → { st: "open" | "shut", c: [r,g,b] } أو null
// واجهة محل زجاجية: زجاج كبير، تحته لوح خشب، وجوه بضاعة المحل حسب اللوربوك

// ---------- الأبواب ----------
// فتحة الباب الرئيسي على الواجهة: عتبة علوية، حلق بلون الإطار، درجة، وفانوس. الضلفة نفسها ما تنخبز هنا:
// تنرسم وقت الرسم (drawExtDoor) بنفس صورة الباب اللي تشوفها من الداخل (doorSprite)، عشان يكون الباب نفسه من برا وجوا
// ---------- السقف فوق شكل البيت كله ----------
// G: أعمدة السقف (لكل مجموعة أعمدة: x0..x1 و y0..y1 بالبكسل). ارتفاع السقف بأي نقطة = أقرب مسافة (شطرنجية موزونة) لحافة
// السقف، فالسقف يغطي البيت كله بدون جدران وهمية بين أجزائه، وتطلع زواياه وقنواته (الوديان) لحالها عند أشكال L.
// rs: "h" هرمي (أربع جهات)، "gx" جملوني قمته شرق-غرب، "gy" جملوني قمته شمال-جنوب (مثلث الجدار يبان من قدام)، "fl" مسطح
// السطح المسطح للبيوت: دروة بغطاء خرساني، الوجه الداخلي للدروة الخلفية، حصى، ظل الدروة الشرقية
// مثلث الجدار فوق الواجهة (الجملوني اللي قمته شمال-جنوب): طوب/خشب البيت، ألواح حافة، وفتحة تهوية
// مدخنة طوب (ما تنرسم إلا لبيت فيه مدفأة حطب فعلًا: E.x.fire): الوجه الأمامي + الغطاء + فتحات الدخان، وظلها على السقف لليسار

// ---------- الأسطح المستوية ----------
// سطح المستشفى: حصى، وحدات تكييف، خزان ماء، منورات فوق العنبر، فتحة سطح، فتحات تهوية، أنابيب
// سطح الثانوية المبلّط: دروة طوب، غرفة الدرج (على مكان الدرج بالمخطط). خزان الماء حقيقي في @@HSUT
// غرفة الدرج: جدار طوب بارتفاع جدران الغرف نفسه (HUTH) وسقف خرساني، وبابها الجانبي لا يبان من برّا إلا مظلته الصغيرة كأبواب البيوت الجانبية
var HUTH = EXU;

// ---------- لافتات (حروف بكسل بدون تنعيم) ----------
var EXTX = {};
function exText(txt, px) { // يحوّل الكلمة لقناع بكسلات (أبيض/أسود فقط، بدون تنعيم) ونقصّ الفاضي
  var key = px + "|" + txt; if (EXTX[key]) return EXTX[key];
  var cw = Math.ceil(txt.length * px) + 24, ch = px * 2 + 8, c = mk(cw, ch), g = c.getContext("2d");
  g.font = "bold " + px + "px -apple-system, 'SF Arabic', 'Geeza Pro', 'Noto Sans Arabic', sans-serif"; g.textBaseline = "middle"; g.textAlign = "right";
  g.fillStyle = "#000"; g.fillText(txt, cw - 8, ch / 2);
  var d = g.getImageData(0, 0, cw, ch).data, x0 = cw, x1 = -1, y0 = ch, y1 = -1, x, y;
  for (y = 0; y < ch; y++) for (x = 0; x < cw; x++) if (d[(y * cw + x) * 4 + 3] > 110) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  var o = { w: Math.max(0, x1 - x0 + 1), h: Math.max(0, y1 - y0 + 1), font: g.font, rx: cw - 8 - x0 };
  o.m = new Uint8Array(o.w * o.h);
  for (y = 0; y < o.h; y++) for (x = 0; x < o.w; x++) o.m[y * o.w + x] = d[((y + y0) * cw + x + x0) * 4 + 3] > 110 ? 1 : 0;
  EXTX[key] = o; return o;
}
// صور اللافتات البارزة (بكسل آرت صغير)
// لافتة بارزة من الجدار قرب الباب الجانبي (تبان من الجنوب لأنها عمودية على الجدار)

// ---------- المظلات والأبواب الجانبية ----------

// ---------- الواجهة الجنوبية (جدار، أحزمة، نوافذ، أبواب، تفاصيل) ----------
// يلقى مكان فاضي على جدار دور معيّن (للافتة أو الساعة)
// تفاصيل خاصة بكل مبنى (من اللوربوك)
// السقف حسب نوعه + المدخنة والهوائي
// السقف حسب نوعه + الهوائي وفتحة التهوية (والمدخنة بس لبيت فيه مدفأة)
// سور خشبي أبيض (حديقة ورد دوت)
// خانة مبنية فعلًا (جزء من البيت، مو حديقة أو سور أو فراغ داخل المستطيل)
function exBuilt(b, c, r) {
  if (c < 0 || r < 0 || c >= b.w || r >= b.h) return false;
  if (b.sh && !inShape(b, c, r)) return false;
  var ch = b.maps[0][r].charAt(c); if (ch == " " || ch == "f") return false;
  var li = b.ri[0][r * b.w + c]; if (li >= 0 && b.lv[0][li] && b.lv[0][li].t == "garden") return false;
  return true;
}
// شكل البيت من برا: لكل عمود أول وآخر خانة مبنية. segs: أجزاء الواجهة الجنوبية (أعمدة متجاورة لها نفس الصف الأخير)،
// groups: أعمدة السقف (نفس البداية والنهاية) — وكل مجموعة ترسم لحالها بعمق صفها الأخير (عشان ما يختفي البيت)
function exLayout(b) {
  if (b.exL) return b.exL;
  var cols = [], segs = [], groups = [], c, r, nf = b.nf;
  for (c = 0; c < b.w; c++) { var t = -1, bo = -1; for (r = 0; r < b.h; r++) if (exBuilt(b, c, r)) { if (t < 0) t = r; bo = r; } cols.push([t, bo]); }
  for (c = 0; c < b.w; c++) {
    var q = cols[c]; if (q[0] < 0) continue;
    var s = segs[segs.length - 1];
    if (s && s.c1 == c - 1 && s.bot == q[1]) s.c1 = c; else { s = { c0: c, c1: c, bot: q[1], span: 1e9 }; segs.push(s); }
    s.span = Math.min(s.span, q[1] - q[0] + 1);
    var g = groups[groups.length - 1];
    if (g && g.c1 == c - 1 && g.top == q[0] && g.bot == q[1]) g.c1 = c; else groups.push({ c0: c, c1: c, top: q[0], bot: q[1] });
  }
  segs.forEach(function (s2) { s2.wh = Math.min(nf * EFH, s2.span * EP - 30); });
  groups.forEach(function (g2) {
    var s3 = segs.filter(function (q2) { return g2.c0 >= q2.c0 && g2.c1 <= q2.c1; })[0];
    g2.wh = s3.wh; g2.x0 = g2.c0 * EP; g2.x1 = (g2.c1 + 1) * EP; g2.y0 = g2.top * EP - EXU; g2.y1 = (g2.bot + 1) * EP - g2.wh;
  });
  return (b.exL = { cols: cols, segs: segs, groups: groups });
}
// واجهات المباني صور (v206): Thornfield/buildings/<المبنى>/ فيه outside وoutside_winter (ما يختلف شتاءً فقط) وglass وwalls_floor
function exKey(b) { return b.id + "|" + (season == 3 ? "w" : ""); }
function exGlz(b) { var R = PCI && PCI.fn.exMeta, E = R && R[exKey(b)]; if (typeof E == "string") E = R[E]; return !E ? [] : E.o ? E.o.glz.v : E.v.glz; }
// النوافذ التي ستائرها الحقيقية مغلقة الآن: [طابق، صف، أول خانة، آخر خانة، رقمها]
function exShutL(b) { var L = []; exGlz(b).forEach(function (q, i) { var s = q.u && EX_CURH ? EX_CURH(b, q.u) : null; if (s && s.st == "shut") L.push(q.u.concat(i)); }); return L; }
function exBake(b) {
  var k = exKey(b), M = PXF("exMeta", k), S = exShutL(b), c = PXF("exExtCv", k), g = c.getContext("2d");
  S.forEach(function (u) { g.drawImage(PXF("exShut", k + "|" + u[4]), 0, 0); });
  b.ext = c; b.hutCv = M.hut; b.neon = M.neon; b.exSea = season; if (M.can) b.extCan = M.can; b.extDR = M.dr.map(function (q) { return q.slice(); });
  b.glz = M.glz.map(function (q, i) { return { g: q.g, f: q.f, r: q.r, sh: q.sh, k: k + "|" + i + (S.some(function (u) { return u[4] == i; }) ? "s" : "") }; });
}
// الوجه الخارجي لجدار جنوبي داخل عرض الطوابق: نفس رسم الواجهة (الطوب، النوافذ بإطاراتها وستائرها) بارتفاع جدار الطابق
//   fo(c): هل الخانة c بهالصف جدار وجهه للخارج. يرجّع لوح بعرض المبنى (EP بكسل للخانة) وارتفاع WALLH * EXR
function exFaceStrip(b, f, r) { var k = [b.id, f, r, season == 3 ? "w" : ""].join("|"), c = PXF("exFaceStrip", k); exShutL(b).forEach(function (u) { if (u[0] == f && u[1] == r) c.getContext("2d").drawImage(PXF("exFaceShut", k + "|" + u[2]), 0, 0); }); return c; }
// أنابيب النيون في لوح صغير مستقل: يُرسم فوق ظلام الليل وقت الدوام (المبنى نفسه يغمق بالليل)
function exNeonOn(hrs) { var h = (clockMin % 1440) / 60; return hrs[0] < hrs[1] ? (h >= hrs[0] && h < hrs[1]) : (h >= hrs[0] || h < hrs[1]); }
function bakeExt(b) { exBake(b); }

// ---- أرضيات الطوابق (مخططات) ----
var WALLH = INTR.wallH || 7;
// ارتفاع ضلفة الباب بوحدات المخطط (كل وحدة = AR). وارتفاع عتبة النافذة وحافتها العليا وعمود الستارة بوحدات العالم فوق الأرض
var DOORH = INTR.doorH || WALLH, WSILL = 8, WTOP = 23, WROD = 25;
// شريطا الجدار فوق إطار النافذة وتحته ببكسلات وجوه الجدران (16 لكل وحدة مخطط)
var WFT = (WALLH * AR - WTOP - AR) * 16 / AR, WFB = (WSILL - AR) * 16 / AR;
function iOK(fn) { return !!(fn && imgOK(IIMG[fn])); }
function mkPat(g, fn) { return iOK(fn) ? g.createPattern(IIMG[fn], "repeat") : null; }
// 2.5D: الجدار كتلة لها وجه أمامي + سطح علوي. الوجه الخارجي بلون المنزل والداخلي بلون الداخل، والسطح العلوي منقسم لقسمين متصلين.
// جهة الشارع من خانة باب خارجي: الجهة التي أمامها أرض مفتوحة وخلفها غرفة
function sillDir(b, f, c, r) {
  var M = b.maps[f], D = [[0, 1], [0, -1], [1, 0], [-1, 0]], best = null;
  function k(x, y) { if (x < 0 || y < 0 || x >= b.w || y >= b.h) return 0; var q = M[y].charAt(x), l = b.ri[f][y * b.w + x], gd = l >= 0 && b.lv[f][l].t == "garden"; return q == "." || q == "S" || q == "d" ? (gd ? 0 : 1) : q == " " || q == "f" ? 0 : 2; }
  D.forEach(function (d) { if (!best && k(c + d[0], r + d[1]) == 0 && k(c - d[0], r - d[1]) == 1) best = d; });
  if (!best) D.forEach(function (d) { if (!best && k(c - d[0], r - d[1]) == 1 && k(c + d[0], r + d[1]) != 1) best = d; });
  return best;
}
// عتبة الباب الرئيسي فوق أرضية الغرفة الممتدة إلى الباب: أثر أقدام في الوسط، وسكة ألمنيوم تحت الضلفة، وحافة حجر عند الشارع.
//   u على طول الجدار و v من الداخل إلى الشارع. Q بكسلات الخانة: 80 في البيوت المفصّلة و10 في غيرها.
function doorSill(g, IR, X, Y, Q, d, r, sd) {
  var K = Q / 80, k, a, tr = Math.max(1, Math.round(12 * K)), lp = Math.max(1, Math.round(9 * K)), gp = Math.round(9 * K), ey = Q - lp, sy = ey - gp - tr;
  function R(u, v, w, h, col) { // مستطيل بالإحداثيات المحلية، بكسلات كاملة
    u = Math.round(u); v = Math.round(v); w = Math.min(Q - u, Math.max(1, Math.round(w))); h = Math.min(Q - v, Math.max(1, Math.round(h))); if (w <= 0 || h <= 0 || u < 0 || v < 0) return; g.fillStyle = col;
    if (d[1]) g.fillRect(X + u, d[1] > 0 ? Y + v : Y + Q - v - h, w, h); else g.fillRect(d[0] > 0 ? X + v : X + Q - v - h, Y + u, h, w);
  }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  if (Q < 30) { // دقة البيوت العادية: خط السكة وخط الحجر، وظل كتف الجدار
    R(0, 0, Q, 1, "rgba(30,18,8,0.14)"); R(0, sy - 1, Q, 1, "rgba(40,34,26,0.25)"); R(0, sy, Q, tr, "#aeb4b8"); R(0, ey, Q, lp, "#a9a091");
    if (r() < 0.7) R(r() * Q, sy, 2, 1, "#d6dbde"); R(r() * Q, ey, 1, 1, "#7a7266"); g.restore(); return;
  }
  for (k = 0; k < 160; k++) { a = (r() + r() + r()) / 3; R(a * Q, r() * sy, 2 + r() * 4, 1, "rgba(255,250,232,0.13)"); }  // أثر الأقدام
  for (k = 0; k < 80; k++) { a = r() * r() * 22; R(r() * Q, sy - 2 - a, 1 + r() * 2, 1, "rgba(66,50,32,0.26)"); }           // تراب يتجمع عند السكة
  R(0, sy - 1, Q, tr + 2, "rgba(40,34,26,0.4)"); R(0, sy, Q, tr, "#aeb4b8"); R(0, sy, Q, 1, "#e6eaec"); R(0, sy + tr - 1, Q, 1, "#747b80"); R(0, sy + 4, Q, 2, "#6c7378"); R(0, sy + 6, Q, 1, "#d6dbde");
  for (k = 0; k < 30; k++) R(r() * Q, sy + 1 + r() * 9, 1 + r() * 4, 1, r() < 0.5 ? "rgba(255,255,255,0.35)" : "rgba(70,76,80,0.3)");
  [14, 52].forEach(function (u) { u += sd % 2 ? 6 : 0; R(u, sy + 8, 2, 2, "#5a6064"); R(u, sy + 8, 1, 1, "#eef1f2"); });
  R(0, sy + tr, Q, gp, "rgba(50,38,22,0.16)");
  R(0, ey, Q, lp, "#a9a091"); R(0, ey, Q, 1, "#cfc7b8"); R(0, Q - 1, Q, 1, "#6e665a"); for (k = 0; k < 80; k++) R(r() * Q, ey + 1 + r() * (lp - 2), 1, 1, ["#8b8274", "#c6beae", "#958c7e", "#7a7266"][Math.floor(r() * 4)]);
  if (sd % 2) R(0, ey, 1, lp, "#6e665a");
  for (k = 0; k < 10; k++) R(0, k, Q, 1, "rgba(30,18,8," + (0.12 - k * 0.012).toFixed(3) + ")");
  g.restore();
}
function bakeFloor(b, f) {
  var T = WALLH, W = b.w * AP, H = b.h * AP, rows = b.maps[f], st = b.st, r, c;
  // غرف مخصصة (أرضية + جدار بصور) في هذا الدور؟
  var RMC = {}, hasRM = false;
  (b.lv[f] || []).forEach(function (l) { var cfg = INTR.rooms && INTR.rooms[b.id + "/" + l.k]; if (l.k && cfg) { RMC[l.k] = cfg; hasRM = true; } });
  var IR = hasRM ? (INTR.res || 4) : 2, cvs = mk(W * IR, (H + T) * IR), g = cvs.getContext("2d");
  var wcv = mk(W * IR, (H + T) * IR), gW = wcv.getContext("2d"); // الجدران بطبقة منفصلة (تختفي لوحدها لو ستيفن وراها)
  g.scale(IR, IR); gW.scale(IR, IR);
  var rmPat = {};
  function roomPat(k3, which) {
    var key = k3 + ":" + which;
    if (key in rmPat) return rmPat[key];
    var cfg = RMC[k3], fn = cfg && cfg[which], pt = null;
    if (iOK(fn)) {
      var im = IIMG[fn]; pt = g.createPattern(im, "repeat");
      var sc = (cfg.tiles || 2) * AP / (im.naturalWidth || 128);
      try { pt.setTransform(new DOMMatrix([sc, 0, 0, sc, 0, 0])); } catch (e) {}
    }
    rmPat[key] = pt; return pt;
  }
  function leafK(c2, r2) { if (c2 < 0 || r2 < 0 || c2 >= b.w || r2 >= b.h) return ""; var li = b.ri[f][r2 * b.w + c2]; return li >= 0 ? (b.lv[f][li].k || "") : ""; }
  function innerAt(c2, r2) {
    if (!inn(c2, r2)) return innerC;
    var pt = roomPat(leafK(c2, r2), "wall"); if (pt) return pt;
    var li = b.ri[f][r2 * b.w + c2], ty = leafT(c2, r2) || "room", base = ty == "roof" && b.st.hutW || WTINT[ty] || innerC; // كل غرفة بلون جدار خاص فيها
    return shade(base, (((li * 37) % 5) - 2) * 0.035);
  }
  function quadC(dx, dy) { // لون ربع الجدار الفاصل حسب الغرفة اللي جهته
    if (inC(c + dx, r + dy)) return innerAt(c + dx, r + dy);
    if (dx && inC(c + dx, r)) return innerAt(c + dx, r);
    if (dy && inC(c, r + dy)) return innerAt(c, r + dy);
    if (inC(c - dx, r + dy) && dy) return innerAt(c - dx, r + dy);
    if (inC(c + dx, r - dy) && dx) return innerAt(c + dx, r - dy);
    return innerC;
  }
  var innerC = INTR.inner || "#efdcb8";
  var defP = mkPat(g, INTR.floor && INTR.floor["default"]), floorP = {};
  var wiP = mkPat(g, INTR.wallInner), woP = mkPat(g, INTR.wallOuter);
  function ch(c2, r2) { return (c2 < 0 || r2 < 0 || c2 >= b.w || r2 >= b.h) ? " " : rows[r2].charAt(c2); }
  function leafT(c2, r2) { var li = b.ri[f][r2 * b.w + c2]; return li >= 0 ? b.lv[f][li].t : ""; }
  function isW(x) { return x == "#" || x == "w"; }
  function isFl(x) { return x == "." || x == "d" || x == "D" || x == "S"; }
  function out(c2, r2) { var x = ch(c2, r2); return x == " " || x == "f" || (isFl(x) && leafT(c2, r2) == "garden"); }
  function inn(c2, r2) { var x = ch(c2, r2); return isFl(x) && leafT(c2, r2) != "garden"; }
  function inC(c2, r2) { var x = ch(c2, r2); return x != "d" && x != "D" && inn(c2, r2); } // غرفة تعطي سطح الجدار لونها (خانة الباب ليست غرفة: الجدار يكمل فوقها)
  // 1) الأرضيات
  var sills = [];
  for (r = 0; r < b.h; r++) for (c = 0; c < b.w; c++) {
    var k = ch(c, r); if (!isFl(k) || leafT(c, r) == "garden") continue; // أرض الحديقة = أرض المدينة نفسها كما تُرى من برا
    var x = c * AP, y = T + r * AP, ty = leafT(c, r) || "room", pal = RM[ty] || RM.room;
    if (k == "S" && STAIR_OWN && STAIR_OWN(b)) continue; // درج مرسوم بالتفصيل (STAIR_PAINT)
    if (k == "S") { rr(g, x, y, AP, AP, "#b8925a"); for (var q = 0; q < AP; q++) rr(g, x, y + q, AP, 1, q % 2 ? "#8d6d3d" : "#c9a56a"); continue; }
    var fc = c, frw = r;
    if (k == "D") { // عتبة الباب الرئيسي = أرضية الغرفة التي يفتح عليها، ثم السكة والحجر (doorSill)
      var sd = sillDir(b, f, c, r); if (sd) { fc = c - sd[0]; frw = r - sd[1]; ty = leafT(fc, frw) || "room"; pal = RM[ty] || RM.room; sills.push([c, r, sd]); }
    }
    if (k == "d") { // أرضية الباب = أرضية الغرفة اللي جنبه (مو مربعات الممر الافتراضية)
      var hz2 = isW(ch(c - 1, r)) || isW(ch(c + 1, r)), nn = hz2 ? [[0, 1], [0, -1]] : [[1, 0], [-1, 0]], pick = null;
      nn.forEach(function (q) { var c4 = c + q[0], r4 = r + q[1]; if (!inn(c4, r4) || ch(c4, r4) == "d") return; if (!pick || (RMC[leafK(c4, r4)] && !RMC[leafK(pick[0], pick[1])]) || (leafT(pick[0], pick[1]) == "corridor" && leafT(c4, r4) != "corridor" && !RMC[leafK(pick[0], pick[1])])) pick = [c4, r4]; });
      if (pick) { fc = pick[0]; frw = pick[1]; ty = leafT(fc, frw) || "room"; pal = RM[ty] || RM.room; }
    }
    var fn = (INTR.floor && INTR.floor[ty]) || null, fp = roomPat(leafK(fc, frw), "floor");
    if (!fp && fn) { if (!(ty in floorP)) floorP[ty] = mkPat(g, fn); fp = floorP[ty]; }
    fp = fp || defP;
    // المسبح: ماء أزرق بحارات سباحة، وحوله رصيف عرضه خانة
    var wet = ty == "pool" && [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]].every(function (q) { return inn(c + q[0], r + q[1]) && ch(c + q[0], r + q[1]) == "." && leafT(c + q[0], r + q[1]) == "pool"; });
    if (wet) {
      rr(g, x, y, AP, AP, (c + r) % 2 ? "#3fa9d6" : "#45b1de");
      rr(g, x, y + 1, AP, 1, "#7fd0ee");
      if (r % 2 == 0) rr(g, x, y + AP - 2, AP, 1, c % 2 ? "#e84a4a" : "#f4f1e8");
    }
    else if (fp && ty != "garden" && ty != "pool") { g.fillStyle = fp; g.fillRect(x, y, AP, AP); }
    else {
      rr(g, x, y, AP, AP, (c + r) % 2 ? pal[1] : pal[2]);
      rr(g, x, y + AP - 1, AP, 1, shade(pal[1], -0.1));
      rr(g, x + ((r % 2) ? 1 : 3), y + 1, 1, 1, shade(pal[1], 0.12));
    }
  }
  sills.forEach(function (q) { doorSill(g, IR, q[0] * AP * IR, (T + q[1] * AP) * IR, AP * IR, q[2], mul(hs("sill:" + b.id + ":" + q[0] + ":" + q[1])), q[0] + q[1]); });
  // 1ب) تحت الجدار: قاعدة الجدار بلون جدار كل غرفة (تبان لما يختفي الجدار، بدون فراغ)
  var capB = INTR.cap || shade(st.wc, 0.1);
  function baseQ(dx, dy) {
    if (inn(c + dx, r + dy) || (dx && inn(c + dx, r)) || (dy && inn(c, r + dy))) return quadC(dx, dy);
    return capB;
  }
  for (r = 0; r < b.h; r++) for (c = 0; c < b.w; c++) {
    var kw = ch(c, r); if (!isW(kw)) continue;
    var bx0 = c * AP, by0 = T + r * AP, hA0 = AP / 2;
    rr(g, bx0, by0, hA0, hA0, baseQ(-1, -1)); rr(g, bx0 + hA0, by0, hA0, hA0, baseQ(1, -1));
    rr(g, bx0, by0 + hA0, hA0, hA0, baseQ(-1, 1)); rr(g, bx0 + hA0, by0 + hA0, hA0, hA0, baseQ(1, 1));
    var eC = "rgba(60,40,24,0.45)";
    if (inn(c, r - 1)) rr(g, bx0, by0, AP, 0.5, eC); if (inn(c, r + 1)) rr(g, bx0, by0 + AP - 0.5, AP, 0.5, eC);
    if (inn(c - 1, r)) rr(g, bx0, by0, 0.5, AP, eC); if (inn(c + 1, r)) rr(g, bx0 + AP - 0.5, by0, 0.5, AP, eC);
  }
  if (STAIR_PAINT) STAIR_PAINT(b, f, g, T, AP);
  // 2) الجدران والأبواب والأسوار: من الصف العلوي للسفلي (ضوء النوافذ ليس في لوحة الأرضية: يُحسب حيًا في @@DYL)
  // الوجه الخارجي للجدار الجنوبي = نفس رسم الواجهة من برا (exFaceStrip)، لوح لكل صف
  var FSR = {};
  function faceStrip(r3) {
    if (!FSR[r3]) FSR[r3] = exFaceStrip(b, f, r3, function (c3) { var k3 = ch(c3, r3); return (k3 == "#" || k3 == "w") && out(c3, r3 + 1) && !isW(ch(c3, r3 + 1)); });
    return FSR[r3];
  }
  for (r = 0; r < b.h; r++) for (c = 0; c < b.w; c++) {
    var k2 = ch(c, r), x2 = c * AP, y2 = T + r * AP, cy0 = y2 - T, fy = cy0 + AP;
    g = gW;
    if (k2 == "#" || k2 == "w") {
      var sS = ch(c, r + 1), faceOuter = out(c, r + 1) && !isW(sS);
      var anyOut = out(c, r - 1) || out(c, r + 1) || out(c - 1, r) || out(c + 1, r);
      var wBelow = isW(sS), capC = INTR.cap || shade(st.wc, 0.1);
      // الوجه الأمامي: فقط لو تحت الجدار ما في جدار (عشان ما تطلع خطوط على الجدران الطولية)
      if (!wBelow) {
        if (faceOuter) { var fsc = faceStrip(r); g.drawImage(fsc, c * EP, 0, EP, fsc.height, x2, fy, AP, T); }
        else {
          var rwP = inn(c, r + 1) ? roomPat(leafK(c, r + 1), "wall") : null;
          var fcC = innerAt(c, r + 1);
          if (!rwP && !wiP && /[dD]/.test(sS)) { rr(g, x2, fy, AP / 2, T, quadC(-1, 1)); rr(g, x2 + AP / 2, fy, AP / 2, T, quadC(1, 1)); } // قائم باب عمودي: كل نصف بلون غرفته
          else if (rwP || wiP) { g.fillStyle = rwP || wiP; g.fillRect(x2, fy, AP, T); } else { rr(g, x2, fy, AP, T, fcC); rr(g, x2, fy, AP, 1, shade(typeof fcC == "string" ? fcC : innerC, 0.08)); }
          var rcf = inn(c, r + 1) ? RMC[leafK(c, r + 1)] : null; // غرفة لها لون وزرة خاص (الحمام: سيراميك رمادي فاتح بدل البيج)
          rr(g, x2, fy + T - 1, AP, 1, rcf && rcf.skirt ? rcf.skirt : shade(typeof fcC == "string" ? fcC : innerC, -0.2));
        }
      }
      // السطح العلوي بطبقتين: طبقة خارجية بلون المنزل + طبقة داخلية بلون الغرفة (مثل المخطط المرسوم)
      // الجدار الفاصل بين غرفتين: طبقة داخلية فقط مع خط رفيع في الوسط
      var hWin = k2 == "w" && (isW(ch(c - 1, r)) || isW(ch(c + 1, r)));
      
      var outerC = capC, IL = 2; // النافذة العادية فوقها جدار: سطح الجدار يبقى جدار، والزجاج خط رفيع داخل السماكة (تحت)
      if (anyOut) {
        rr(g, x2, cy0, AP, AP, outerC);
        if (out(c, r - 1)) rr(g, x2, cy0, AP, 1, shade(outerC, -0.3));
        if (out(c, r + 1) && !wBelow) rr(g, x2, cy0 + AP - 1, AP, 1, shade(outerC, -0.3));
        if (out(c - 1, r)) rr(g, x2, cy0, 1, AP, shade(outerC, -0.3));
        if (out(c + 1, r)) rr(g, x2 + AP - 1, cy0, 1, AP, shade(outerC, -0.3));
        if (inC(c, r - 1)) rr(g, x2, cy0, AP, IL, innerAt(c, r - 1));
        if (inC(c, r + 1)) rr(g, x2, cy0 + AP - IL, AP, IL, innerAt(c, r + 1));
        if (inC(c - 1, r)) rr(g, x2, cy0, IL, AP, innerAt(c - 1, r));
        if (inC(c + 1, r)) rr(g, x2 + AP - IL, cy0, IL, AP, innerAt(c + 1, r));
      } else {
        // جدار بين غرفتين = جدارين ملتصقين، كل نص بلون غرفته (بدون خط فاصل)
        var hA = AP / 2;
        rr(g, x2, cy0, hA, hA, quadC(-1, -1)); rr(g, x2 + hA, cy0, hA, hA, quadC(1, -1));
        rr(g, x2, cy0 + hA, hA, hA, quadC(-1, 1)); rr(g, x2 + hA, cy0 + hA, hA, hA, quadC(1, 1));
      }
      // النافذة داخل سماكة الجدار وفوقها جدار: من فوق ما نشوف إلا سطح الجدار (ولا خط زجاج)
      if (k2 == "w" && !faceOuter) { // نافذة يبان وجهها من داخل الغرفة: نافذة عادية (جدار فوقها وتحتها)، مو من السقف للأرض
        if (isW(ch(c - 1, r)) || isW(ch(c + 1, r))) {
          var wy0 = fy + T - WTOP / AR, wh9 = (WTOP - WSILL) / AR; // الزجاج بين الحافة العليا والعتبة
          rr(g, x2, wy0, AP, wh9, "#8fc9ea"); rr(g, x2, wy0, AP, 1, "#cfeefb");
          rr(g, x2, wy0 + wh9 / 2 - 0.25, AP, 0.5, st.tc);
          rr(g, x2, wy0 - 1, AP, 1, st.tc); rr(g, x2, wy0 + wh9, AP, 1, "#f2eee4");
          if (ch(c - 1, r) != "w") rr(g, x2, wy0 - 1, 1, wh9 + 2, st.tc);
          if (ch(c + 1, r) != "w") rr(g, x2 + AP - 1, wy0 - 1, 1, wh9 + 2, st.tc);
        }
      }
    }
  }
  b.img[f] = cvs; if (!b.wimg) b.wimg = {}; b.wimg[f] = wcv; (b.capOK || (b.capOK = {}))[f] = 0;
  // سطح الجدار جنوب باب عمودي: نحفظه، لأن وجه الجدار شمال الباب يُعاد رسمه فوقه في الطبقات المفصلة
  var CP = []; for (r = 1; r < b.h; r++) for (c = 0; c < b.w; c++) {
    if (!/[dD]/.test(ch(c, r)) || !isW(ch(c, r - 1))) continue;
    for (var r5 = r + 1; r5 < b.h && r5 <= r + Math.ceil(T / AP) && isW(ch(c, r5)); r5++) { var cc5 = mk(AP * IR, AP * IR); cc5.getContext("2d").drawImage(wcv, c * AP * IR, r5 * AP * IR, AP * IR, AP * IR, 0, 0, AP * IR, AP * IR); CP.push([c, r5, cc5]); }
  }
  (b.capSv || (b.capSv = {}))[f] = CP;
}
function getWalls(b, f) {
  if (!b.img[f]) bakeFloor(b, f);
  if (b.capSv && b.capSv[f] && !b.capOK[f]) { // بعد اكتمال كل الطبقات
    b.capOK[f] = 1; var w = b.wimg[f], g = w.getContext("2d"), S = w.width / b.w; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
    b.capSv[f].forEach(function (q) { g.drawImage(q[2], q[0] * S, q[1] * S, S, S); }); g.restore(); b.capSv[f] = null;
  }
  return b.wimg[f];
}
// قطع الجدران: كل جدار لحاله (الأفقي قطعة، والعمودي عمود كامل) عشان يختفي الجدار المعيّن بس
function wallPieces(b, f) {
  if (!b.wpc) b.wpc = {}; if (b.wpc[f]) return b.wpc[f];
  var rows = b.maps[f], P = [], gid = 0, vg = {};
  function isW2(r, c) { if (r < 0 || r >= b.h || c < 0 || c >= b.w) return false; var x = rows[r].charAt(c); return x == "#" || x == "w"; }
  for (var r = 0; r < b.h; r++) for (var c = 0; c < b.w;) {
    if (!isW2(r, c)) { c++; continue; }
    var vert = isW2(r - 1, c) || isW2(r + 1, c);
    if (vert) { var key = c + ":" + r, g0 = isW2(r - 1, c) && vg[c + ":" + (r - 1)] != null ? vg[c + ":" + (r - 1)] : gid++; vg[key] = g0; P.push({ r: r, c0: c, c1: c, g: g0 }); c++; continue; }
    var c0 = c; while (c < b.w && isW2(r, c) && !(isW2(r - 1, c) || isW2(r + 1, c))) c++;
    P.push({ r: r, c0: c0, c1: c - 1, g: gid++ });
  }
  if (f == 0) for (r = 0; r < b.h; r++) for (c = 0; c < b.w; c++) { // عتبة الباب الرئيسي: تكمل الواجهة فوق الباب وحوله
    if (rows[r].charAt(c) != "D" || !exFront(b, c, r)) continue;
    var d0 = c; while (c + 1 < b.w && rows[r].charAt(c + 1) == "D" && exFront(b, c + 1, r)) c++;
    P.push({ r: r, c0: d0, c1: c, g: gid++, D: 1 });
  }
  // عتبة فوق كل باب داخلي بجدار أفقي (الباب أقصر من الجدار): سطح الجدار وشريط وجهه فوق الضلفة، بشكل الخانة المجاورة
  if (DOORH < WALLH) {
    var gAt = {}; P.forEach(function (q) { for (var c5 = q.c0; c5 <= q.c1; c5++) gAt[c5 + ":" + q.r] = q.g; });
    DOORS.forEach(function (d) {
      if (d.b !== b || d.f != f || (d.o == "h" && d.main && exFront(b, d.c, d.r))) return;
      if (d.o == "v") { // باب في جدار عمودي: الجدار يكمل فوقه أيضًا، فلا يُرى من فوق إلا سطحه
        var sV = capSrcV(b, f, d); if (sV < 0) return;
        P.push({ r: d.r, r1: d.r + d.n - 1, c0: d.c, c1: d.c, g: gid++, D: 1, L: 1, V: 1, d: d, src: sV, end: !isW2(d.r + d.n, d.c), nb: [gAt[d.c + ":" + (d.r - 1)], gAt[d.c + ":" + (d.r + d.n)]] });
        return;
      }
      var sL = lintSrc(b, f, d);
      if (sL < 0) return;
      P.push({ r: d.r, c0: d.c, c1: d.c + d.n - 1, g: gid++, D: 1, L: 1, src: sL, nb: [gAt[(d.c - 1) + ":" + d.r], gAt[(d.c + d.n) + ":" + d.r]] });
    });
  }
  P.ng = gid; b.wpc[f] = P; return P;
}
// ستيفن داخل فتحة باب عمودي (تحت الجدار الذي فوقها)؟
function capUnder(b, q) { return !!player && Math.abs(player.x - b.x - (q.c0 + 0.5) * CS) < CS / 2 + 2 && player.y > b.y + q.r * CS - 1 && player.y < b.y + (q.r1 + 1) * CS + 1; }
// صف الجدار الذي يُنسخ منه السطح فوق باب عمودي: الأقرب في العمود نفسه بلا جدار على جانبيه، والأفضل ما جانباه غرفتا الباب
function capSrcV(b, f, d) {
  var rows = b.maps[f], k, r, i, alt = -1, any = -1;
  function w(c, r2) { var x = r2 < 0 || r2 >= b.h || c < 0 || c >= b.w ? " " : rows[r2].charAt(c); return x == "#" || x == "w"; }
  function rm(c, r2) { return c < 0 || c >= b.w ? -1 : b.ri[f][r2 * b.w + c]; }
  for (k = 1; k < b.h; k++) for (i = 0; i < 2; i++) {
    r = i ? d.r + d.n - 1 + k : d.r - k; if (!w(d.c, r)) continue; if (any < 0) any = r;
    if (w(d.c - 1, r) || w(d.c + 1, r)) continue; if (alt < 0) alt = r;
    if (rm(d.c - 1, r) == rm(d.c - 1, d.r) && rm(d.c + 1, r) == rm(d.c + 1, d.r)) return r;
  }
  return alt >= 0 ? alt : any;
}
// العمود الذي يُنسخ منه سطح الجدار الجنوبي فوق الباب الرئيسي
function capSrcH(b, f, c, r) {
  var row = b.maps[f][r], k, i, x;
  for (k = 0; k < b.w; k++) for (i = 0; i < 2; i++) { x = i ? c + k : c - k; if (x >= 0 && x < b.w && (row.charAt(x) == "#" || row.charAt(x) == "w") && exFront(b, x, r) && (r < 1 || !/[#w]/.test(b.maps[f][r - 1].charAt(x)))) return x; }
  return c;
}
// خانة الجدار التي تُنسخ منها عتبة الباب: أقرب خانة في الصف نفسه يظهر وجهها (لا نافذة، ولا جدار تحتها)
function lintSrc(b, f, d) {
  var rows = b.maps[f], k, c, best = -1;
  function ok(c2) { if (c2 < 0 || c2 >= b.w || rows[d.r].charAt(c2) != "#") return false; var u = d.r + 1 < b.h ? rows[d.r + 1].charAt(c2) : " "; return u != "#" && u != "w" && b.ri[f][(d.r + 1) * b.w + c2] == b.ri[f][(d.r + 1) * b.w + d.c]; }
  for (k = 1; k < b.w; k++) { c = d.c - k; if (ok(c)) return c; c = d.c + d.n - 1 + k; if (ok(c)) return c; }
  return best;
}
function getExt(b) { if (!b.ext || b.exSea !== season) bakeExt(b); return b.ext; }
// نخبز واجهة وحدة بكل فريم لين يخلصون (عشان ما يتأخر الرسم أول ما يبان مبنى أو يتغير الفصل)
var EXQ = 0;
function exIdle() {
  for (var n = 0; n < BD.length; n++) { var b = BD[(EXQ + n) % BD.length]; if (!b.ext || b.exSea !== season) { bakeExt(b); EXQ = (EXQ + n + 1) % BD.length; return; } }
}
var FLOOR_FIN = null; // تكمل أرضية جُهّز بعضها مسبقًا (HSJ)
function getFloor(b, f) { if (!b.img[f]) { var t = performance.now(); bakeFloor(b, f); DG.bk += "أرضية " + b.n + " " + Math.round(performance.now() - t) + "ms "; } else if (FLOOR_FIN) FLOOR_FIN(b, f); return b.img[f]; }

// ---- طبقة المدينة الثابتة (بكسلية، شفافة: بدون عشب — العشب طبقة منفصلة حسب الفصل) ----
function bakeGround() {
  var GAW = WW / AR, GAH = WH / AR, cvs = mk(GAW, GAH), g = cvs.getContext("2d"), rng = mul(4242), i, k, x, y;
  function RW(x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x / AR), Math.round(y / AR), Math.max(1, Math.round(w / AR)), Math.max(1, Math.round(h / AR))); }
  // (كان هنا عشب عشوائي؛ نستهلك نفس الأرقام العشوائية كي تبقى أبراج كاليدور كما هي)
  for (i = 0; i < 30000; i++) { rng(); rng(); rng(); rng(); }
  for (i = 0; i < 1500; i++) { rng(); rng(); }
  // كاليدور (الأفق) والنهر الشمالي
  var skyC = ["#a9bccd", "#b9cad8", "#c9d6e1", "#d6e0e8"];
  for (i = 0; i < 4; i++) RW(0, i * 12, WW, 12, skyC[i]);
  for (x = 0; x < WW; x += 14 + Math.floor(rng() * 24)) {
    var th = 16 + Math.floor(rng() * 56), tw = 14 + Math.floor(rng() * 22), tc = rng() < 0.5 ? "#7f9bb3" : "#97afc3";
    RW(x, 46 - th, tw, th, tc); RW(x, 46 - th, tw, 2, "#b4cbdb"); RW(x + tw - 2, 46 - th, 2, th, "#6a86a0");
    for (var wy = 46 - th + 6; wy < 42; wy += 8) for (var wx = x + 4; wx < x + tw - 4; wx += 6) if (rng() < 0.5) RW(wx, wy, 2, 4, "rgba(255,240,180,0.9)");
    if (rng() < 0.3) RW(x + tw / 2 - 1, 46 - th - 10, 2, 10, "#8aa2b6");
  }
  RW(0, 46, WW, 34, "#58707e");
  for (i = 0; i < 700; i++) RW(rng() * WW, 50 + rng() * 28, 12 + rng() * 10, 2, "#86a0ae");
  // (v82: جسر الحديد صار غرضًا بدقة البيوت مرسومًا بالكود: ironbridge)
  // النهر الجنوبي
  // (نهر الطين صار طبقة متحركة بدقة عالية: drawRiver) — نستهلك نفس الأرقام العشوائية
  for (i = 0; i < 700; i++) { rng(); rng(); rng(); }
  // السكة المهجورة
  // (صارت بدقة عالية مع الشوارع: railPx) — نستهلك نفس الأرقام العشوائية
  for (i = 0; i < 900; i++) { rng(); rng(); }
  // الشوارع صارت طبقة مستقلة بدقة عالية (انظر bakeStreetChunk)
  // ممرات الأبواب
  // (صارت بدقة عالية مع الشوارع: pxPath) — نستهلك نفس الأرقام العشوائية كي يبقى الباقي كما هو
  for (i = 0; i < N; i++) if (pathG[i]) for (k = 0; k < 12; k++) rng();
  // ملعب الحصى
  // ملعب الحصى صار بدقة عالية (pxField / goalPx / benchPx)
  // حائط الأمنيات
  // (v81: صار الحائط غرضًا بدقة عالية مرسومًا بالكود: wishwall) — نستهلك نفس الأرقام العشوائية كي يبقى الباقي كما هو
  for (i = 0; i < 34; i++) { rng(); rng(); rng(); }
  // الجرس
  PXB(g, "bakeGround", "0|" + (!hasObjImg("bell") ? 1 : 0));
  // بوابة الصدأ (v82: صارت غرضًا بدقة البيوت: rustgate) — نستهلك نفس الأرقام العشوائية كي يبقى الباقي كما هو
  for (i = 0; i < 34; i++) { rng(); rng(); }
  // أثاث الساحات صار بدقة أعلى داخل طبقة الشوارع (propCanvas / propPaint)
  return cvs;
}
var OVER = bakeGround();

// ======================================================================
// ---- الشوارع بدقة عالية: طبقة مستقلة بنمط 3/4 (الرصيف أعلى من الأسفلت) ----
//   SR = بكسلين لكل وحدة عالم (4 أضعاف دقة الطبقة القديمة)
//   تُخبز قطعًا (CK×CK وحدة) عند الحاجة فقط، ويُعاد خبزها عند تغيّر الفصل
// ======================================================================
var SR = 2, CK = 128, CKT = CK * SR, STM = 10, FACE = 5;
var SG = new Uint8Array(N), SCN = new Uint8Array(N), SID = new Int16Array(N), XW = new Uint8Array(N), NOP = new Uint8Array(N);
for (var _i = 0; _i < N; _i++) SID[_i] = -1;
var CR = 0, CG = 0, CB = 0; // لون البكسل الحالي (بدل إنشاء مصفوفات)

function h2(x, y, s) {
  var h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul((s | 0) + 1, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
function vn(x, y, s) {
  var xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  var a = h2(xi, yi, s), b = h2(xi + 1, yi, s), c = h2(xi, yi + 1, s), d = h2(xi + 1, yi + 1, s);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}
function md(a, m) { return ((a % m) + m) % m; }

// ---- شبكة الشوارع: 1 رصيف، 2 أسفلت، 3 زقاق حجري ----
STREETS.forEach(function (s, si) {
  var vert = s.h > s.w; s.vert = vert;
  s.A = s.alley ? { x: s.c * CS, y: s.r * CS, w: s.w * CS, h: s.h * CS }
    : (vert ? { x: (s.c + 1) * CS, y: s.r * CS, w: (s.w - 2) * CS, h: s.h * CS } : { x: s.c * CS, y: (s.r + 1) * CS, w: s.w * CS, h: (s.h - 2) * CS });
  if (s.alley) return;
  for (var r = s.r; r < s.r + s.h; r++) for (var c = s.c; c < s.c + s.w; c++) {
    if (!inB(c, r)) continue;
    var i = ix(c, r); SCN[i]++;
    var asph = vert ? (c > s.c && c < s.c + s.w - 1) : (r > s.r && r < s.r + s.h - 1);
    if (asph) { SG[i] = 2; if (SID[i] < 0 || STREETS[SID[i]].alley) SID[i] = si; }
    else { if (SG[i] != 2) SG[i] = 1; if (SID[i] < 0) SID[i] = si; }
  }
});
STREETS.forEach(function (s, si) {
  if (!s.alley) return;
  for (var r = s.r; r < s.r + s.h; r++) for (var c = s.c; c < s.c + s.w; c++) {
    if (!inB(c, r)) continue;
    var i = ix(c, r); if (!SG[i]) { SG[i] = 3; SID[i] = si; }
  }
});
// أسفلت يلمس العشب مباشرة (شارع يبدأ فوق رصيف شارع ثاني، أو زاوية): يصير رصيف عشان يكون له حافة
(function () {
  var fix = [];
  for (var r = 0; r < GH; r++) for (var c = 0; c < GW; c++) {
    if (SG[ix(c, r)] != 2) continue;
    for (var d = 0; d < 4; d++) { var c2 = c + DX[d], r2 = r + DY[d]; if (inB(c2, r2) && !SG[ix(c2, r2)]) { fix.push(ix(c, r)); break; } }
  }
  fix.forEach(function (i) { SG[i] = 1; });
})();
// ممرات المشاة عند التقاطعات
STREETS.forEach(function (v) {
  if (v.alley || !v.vert) return;
  STREETS.forEach(function (h) {
    if (h.alley || h.vert) return;
    if (v.c >= h.c + h.w || v.c + v.w <= h.c || h.r >= v.r + v.h || h.r + h.h <= v.r) return;
    var c, r;
    if (v.r < h.r) for (c = v.c + 1; c < v.c + v.w - 1; c++) XW[ix(c, h.r)] = 1;
    if (v.r + v.h > h.r + h.h) for (c = v.c + 1; c < v.c + v.w - 1; c++) XW[ix(c, h.r + h.h - 1)] = 1;
    if (h.c < v.c) for (r = h.r + 1; r < h.r + h.h - 1; r++) XW[ix(v.c, r)] = 2;
    if (h.c + h.w > v.c + v.w) for (r = h.r + 1; r < h.r + h.h - 1; r++) XW[ix(v.c + v.w - 1, r)] = 2;
  });
});
(function () { // منطقة التقاطع (بلا خط وسط ولا آثار عجلات) + خانة حولها
  for (var r = 0; r < GH; r++) for (var c = 0; c < GW; c++) if (SCN[ix(c, r)] >= 2) {
    for (var dr = -1; dr <= 1; dr++) for (var dc = -1; dc <= 1; dc++) if (inB(c + dc, r + dr)) NOP[ix(c + dc, r + dr)] = 1;
  }
})();
// ممر الباب: نوع 5. الحافة مع العشب غير منتظمة (نتوءات وتراجعات) بدل مربع حاد
function pathOpen(c, r) { if (!inB(c, r)) return true; var i = ix(c, r); return !pathG[i] && !SG[i] && !bgrid[i]; }
function pathCls(c, r, wx, wy) {
  var fx = wx - c * CS, fy = wy - r * CS, m = 0.2 + vn(wx / 2.3, wy / 2.3, 101) * 1.0 + vn(wx / 7, wy / 7, 102) * 0.7;
  if (pathOpen(c - 1, r) && fx < m) return 0;
  if (pathOpen(c + 1, r) && CS - fx < m) return 0;
  if (pathOpen(c, r - 1) && fy < m) return 0;
  if (pathOpen(c, r + 1) && CS - fy < m) return 0;
  return 5;
}
function sgAt(c, r) { return (c < 0 || r < 0 || c >= GW || r >= GH) ? 0 : SG[r * GW + c]; }
// نوع النقطة بدقة البكسل، مع زوايا أرصفة مدوّرة
function clsAt(wx, wy) {
  var c = Math.floor(wx / CS), r = Math.floor(wy / CS), t = sgAt(c, r);
  if (t == 0) {
    if (inB(c, r) && pathG[ix(c, r)]) return pathCls(c, r, wx, wy);
    return inField(wx, wy) ? 4 : 0;
  }
  if (t != 1) return t;
  var fx = wx - c * CS, fy = wy - r * CS, R = 6;
  for (var dx = -1; dx <= 1; dx += 2) for (var dy = -1; dy <= 1; dy += 2) {
    if (sgAt(c + dx, r) == 2 && sgAt(c, r + dy) == 2 && sgAt(c + dx, r + dy) == 2) {
      var ccx = dx > 0 ? CS - R : R, ccy = dy > 0 ? CS - R : R, ex = fx - ccx, ey = fy - ccy;
      if (ex * dx > 0 && ey * dy > 0 && ex * ex + ey * ey > R * R) return 2;
    }
  }
  return 1;
}

// ---- نهايات الشوارع المفتوحة (ما توصل لشارع ثاني): تتلاشى مع العشب ----
var SEND = [], SFADE = 190;
STREETS.forEach(function (st) {
  if (st.alley) return;
  var x0 = st.c * CS, y0 = st.r * CS, x1 = (st.c + st.w) * CS, y1 = (st.r + st.h) * CS, k;
  // طول التلاشي = المسافة الحرة من الطرف لين أقرب شارع ثاني يلمس الشارع (تقاطع/زاوية)؛ لو قريب مرة = مو طرف مفتوح
  var FC = Math.ceil(SFADE / CS);
  function touch(c0, r0, c1, r1) { return STREETS.some(function (o) { return o !== st && !o.alley && c0 <= o.c + o.w && c1 >= o.c - 1 && r0 <= o.r + o.h && r1 >= o.r - 1; }); }
  function free(box) { for (var d = 1; d <= FC; d++) if (touch.apply(null, box(d))) return (d - 2) * CS; return SFADE; }
  function push(e, len) { if (len >= 50) { e.len = Math.min(SFADE, len); SEND.push(e); } }
  function colClear(r) { for (k = st.c; k < st.c + st.w; k++) if (sgAt(k, r)) return false; return true; }
  function rowClear(c) { for (k = st.r; k < st.r + st.h; k++) if (sgAt(c, k)) return false; return true; }
  if (st.h > st.w) {
    if (colClear(st.r - 1) && st.id != "bread") push({ v: 1, a: x0, b: x1, at: y0, dir: 1 }, free(function (d) { return [st.c, st.r, st.c + st.w - 1, st.r + d]; }));
    if (colClear(st.r + st.h)) push({ v: 1, a: x0, b: x1, at: y1, dir: -1 }, free(function (d) { return [st.c, st.r + st.h - 1 - d, st.c + st.w - 1, st.r + st.h - 1]; }));
  } else {
    if (rowClear(st.c - 1)) push({ v: 0, a: y0, b: y1, at: x0, dir: 1 }, free(function (d) { return [st.c, st.r, st.c + d, st.r + st.h - 1]; }));
    if (rowClear(st.c + st.w)) push({ v: 0, a: y0, b: y1, at: x1, dir: -1 }, free(function (d) { return [st.c + st.w - 1 - d, st.r, st.c + st.w - 1, st.r + st.h - 1]; }));
  }
});
// 0 = عادي، 1 = عند الطرف تمامًا
function sEndFade(wx, wy) {
  for (var i = 0; i < SEND.length; i++) {
    var e = SEND[i], along = e.v ? wx : wy, d = ((e.v ? wy : wx) - e.at) * e.dir;
    if (along < e.a - 4 || along > e.b + 4 || d < -4 || d > e.len) continue;
    return 1 - Math.max(0, d) / e.len;
  }
  return 0;
}
// ---- عناصر الشارع (شقوق، رقع، حفر، بالوعات، أغطية، إنارة...) ----
var SFEAT = [], SFIDX = {}, STHAS = {}, LAMPS = []; // LAMPS = أعمدة الإنارة (للإضاءة في الليل)
var LAMP_H = 52, LAMP_ARM = 8; // عمود الإنارة بطول أعمدة الكهرباء العالية تقريبًا (وحدات: 5 = متر)، وذراعه ممدود نحو الشارع
(function () {
  var rng = mul(7171);
  function add(x0, y0, x1, y1, f, z) { if (sEndFade((x0 + x1) / 2, (y0 + y1) / 2) > 0.25) return; SFEAT.push({ x0: x0, y0: y0, x1: x1, y1: y1, f: f, z: z || 0 }); }
  STREETS.forEach(function (s) {
    if (s.alley) return;
    var A = s.A, vert = s.vert, L = vert ? A.h : A.w, Wd = vert ? A.w : A.h, i, k;
    function P(al, ac) { return vert ? [A.x + ac, A.y + al] : [A.x + al, A.y + ac]; }
    function cellNop(p) { return NOP[ix(Math.floor(p[0] / CS), Math.floor(p[1] / CS))]; }
    // رقع أسفلت
    for (i = 0; i < L / 70; i++) {
      var pw = 8 + rng() * 22, ph = 6 + rng() * 14, al = rng() * (L - pw), ac = 2 + rng() * Math.max(1, Wd - ph - 4);
      var p0 = P(al, ac), q = vert ? [ph, pw] : [pw, ph], fac = rng() < 0.55 ? 0.84 : 1.1, sd = (rng() * 1e6) | 0;
      add(p0[0], p0[1], p0[0] + q[0], p0[1] + q[1], (function (x, y, w, h, fac, sd) {
        return function (B) {
          var gx0 = Math.round(x * SR), gy0 = Math.round(y * SR), gx1 = Math.round((x + w) * SR), gy1 = Math.round((y + h) * SR), gx, gy;
          for (gy = gy0; gy < gy1; gy++) for (gx = gx0; gx < gx1; gx++) {
            if (B.cls(gx, gy) != 2) continue;
            var edge = gx == gx0 || gy == gy0 || gx == gx1 - 1 || gy == gy1 - 1;
            if (edge) { if (h2(gx, gy, sd) < 0.8) B.mul(gx, gy, 0.66); }
            else B.mul(gx, gy, fac + (h2(gx, gy, sd + 1) - 0.5) * 0.05);
          }
        };
      })(p0[0], p0[1], q[0], q[1], fac, sd));
    }
    // بقع زيت عند منتصف المسارب
    for (i = 0; i < L / 45; i++) {
      var ol = rng() * L, oac = Wd * (rng() < 0.5 ? 0.25 : 0.75) + (rng() - 0.5) * 4, op = P(ol, oac), orx = 2 + rng() * 4, ory = 1.5 + rng() * 2.5, osd = (rng() * 1e6) | 0;
      if (vert) { var tq = orx; orx = ory; ory = tq; }
      add(op[0] - orx, op[1] - ory, op[0] + orx, op[1] + ory, (function (cx, cy, rx, ry, sd) {
        return function (B) {
          for (var gy = Math.floor((cy - ry) * SR); gy <= (cy + ry) * SR; gy++) for (var gx = Math.floor((cx - rx) * SR); gx <= (cx + rx) * SR; gx++) {
            var dx = (gx / SR - cx) / rx, dy = (gy / SR - cy) / ry, d = dx * dx + dy * dy + (vn(gx / 3, gy / 3, sd) - 0.5) * 0.6;
            if (d < 1 && B.cls(gx, gy) == 2) B.mul(gx, gy, 0.78 + d * 0.18);
          }
        };
      })(op[0], op[1], orx, ory, osd));
    }
    // شقوق
    function crack(px, py, ang, len, depth, pts) {
      for (var t = 0; t < len; t += 0.5) {
        ang += (rng() - 0.5) * 0.55; px += Math.cos(ang) * 0.5; py += Math.sin(ang) * 0.5;
        pts.push([Math.floor(px * SR), Math.floor(py * SR)]);
        if (depth < 2 && rng() < 0.03) crack(px, py, ang + (rng() < 0.5 ? 1 : -1) * (0.7 + rng() * 0.6), len * 0.35, depth + 1, pts);
      }
    }
    for (i = 0; i < L / 28; i++) {
      var cal = rng() * L, cac = 1 + rng() * (Wd - 2), cp = P(cal, cac), along = rng() < 0.6;
      var ang = (vert ? Math.PI / 2 : 0) + (along ? 0 : Math.PI / 2) + (rng() - 0.5) * 0.8, pts = [];
      crack(cp[0], cp[1], ang, 5 + rng() * 16, 0, pts);
      var bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9;
      pts.forEach(function (p) { bx0 = Math.min(bx0, p[0]); by0 = Math.min(by0, p[1]); bx1 = Math.max(bx1, p[0]); by1 = Math.max(by1, p[1]); });
      add(bx0 / SR - 1, by0 / SR - 1, bx1 / SR + 1, by1 / SR + 1, (function (pts) {
        return function (B) {
          pts.forEach(function (p) { var k2 = B.cls(p[0], p[1] + 1); if (k2 == 2) B.mul(p[0], p[1] + 1, 1.16); });
          pts.forEach(function (p) { var k2 = B.cls(p[0], p[1]); if (k2 == 2) B.mul(p[0], p[1], 0.55); else if (k2 == 1) B.mul(p[0], p[1], 0.62); });
        };
      })(pts));
    }
    // حفر
    for (i = 0; i < L / 150; i++) {
      var hp = P(rng() * L, 4 + rng() * (Wd - 8)), hr = 1.6 + rng() * 2.4, hsd = (rng() * 1e6) | 0;
      if (cellNop(hp)) continue;
      add(hp[0] - hr - 2, hp[1] - hr - 2, hp[0] + hr + 2, hp[1] + hr + 2, (function (cx, cy, R, sd) {
        return function (B) {
          for (var gy = Math.floor((cy - R - 1.5) * SR); gy <= (cy + R + 1.5) * SR; gy++) for (var gx = Math.floor((cx - R - 1.5) * SR); gx <= (cx + R + 1.5) * SR; gx++) {
            if (B.cls(gx, gy) != 2) continue;
            var dx = gx / SR - cx, dy = (gy / SR - cy) * 1.3, d = Math.sqrt(dx * dx + dy * dy) + (vn(gx / 2.5, gy / 2.5, sd) - 0.5) * 1.6;
            if (d < R) {
              var top = dy < -R * 0.35;
              if (B.wet && d < R - 0.8 && !top) { B.set(gx, gy, 78, 88, 108); if (h2(gx, gy, sd) < 0.06) B.set(gx, gy, 168, 180, 196); }
              else if (top) B.set(gx, gy, 30, 26, 34);
              else if (dy > R * 0.45) B.set(gx, gy, 92, 86, 94);
              else B.set(gx, gy, 46, 42, 52);
            } else if (d < R + 1.2 && h2(gx, gy, sd + 3) < 0.35) B.set(gx, gy, 106, 100, 108);
          }
        };
      })(hp[0], hp[1], hr, hsd));
    }
    // أغطية الصرف الحديدية
    for (k = 70 + rng() * 60; k < L - 20; k += 130 + rng() * 80) {
      var mp = P(k, Wd * (rng() < 0.5 ? 0.25 : 0.75));
      if (cellNop(mp)) continue;
      add(mp[0] - 5, mp[1] - 5, mp[0] + 5, mp[1] + 5, (function (cx, cy) {
        return function (B) {
          var gcx = Math.round(cx * SR), gcy = Math.round(cy * SR), R = 8;
          for (var gy = gcy - R - 1; gy <= gcy + R + 1; gy++) for (var gx = gcx - R - 1; gx <= gcx + R + 1; gx++) {
            var dx = gx - gcx + 0.5, dy = gy - gcy + 0.5, d = Math.sqrt(dx * dx + dy * dy);
            if (d > R + 0.6) continue;
            if (d > R - 0.4) B.set(gx, gy, 40, 36, 44);
            else if (d > R - 1.6) { var lit = dx + dy < 0; B.set(gx, gy, lit ? 118 : 58, lit ? 110 : 54, lit ? 116 : 64); }
            else {
              var v = ((gx + gy) & 3) == 0 || ((gx - gy) & 3) == 0 ? 58 : 82;
              if (h2(gx, gy, 51) < 0.1) { B.set(gx, gy, 118, 74, 52); continue; }
              B.set(gx, gy, v, v - 4, v + 4);
            }
          }
          B.set(gcx - 1, gcy, 34, 30, 38); B.set(gcx, gcy, 34, 30, 38);
        };
      })(mp[0], mp[1]));
    }
    // بالوعات المطر عند حافة الرصيف
    for (k = 40 + rng() * 30; k < L - 10; k += 75 + rng() * 40) {
      [0, 1].forEach(function (side) {
        if (rng() < 0.3) return;
        var edge = P(k, side ? Wd + 1 : -1);
        if (clsAt(edge[0], edge[1]) != 1 || cellNop(P(k, side ? Wd - 1 : 1))) return;
        var faceSide = !vert && side == 0; // الحافة العلوية: فتحة داخل وجه الرصيف
        var p = P(k, side ? Wd : 0);
        add(p[0] - 5, p[1] - 5, p[0] + 5, p[1] + 5, (function (px, py, side) {
          return function (B) {
            var gx0, gy0, gw, gh, gx, gy;
            if (faceSide) { // فتحة في وجه الرصيف المرئي
              gx0 = Math.round(px * SR) - 6; gy0 = Math.round(py * SR) + 1;
              for (gx = gx0; gx < gx0 + 12; gx++) { B.set(gx, gy0, 136, 128, 132); B.set(gx, gy0 + 1, 22, 18, 26); B.set(gx, gy0 + 2, 30, 26, 34); }
              for (gx = gx0 + 2; gx < gx0 + 10; gx += 3) B.set(gx, gy0 + 1, 70, 66, 74);
              return;
            }
            if (vert) { gw = 4; gh = 10; gx0 = Math.round(px * SR) - (side ? 4 : 0); gy0 = Math.round(py * SR) - 5; }
            else { gw = 10; gh = 4; gx0 = Math.round(px * SR) - 5; gy0 = Math.round(py * SR) - 4; }
            for (gy = gy0; gy < gy0 + gh; gy++) for (gx = gx0; gx < gx0 + gw; gx++) {
              var fr = gx == gx0 || gy == gy0 || gx == gx0 + gw - 1 || gy == gy0 + gh - 1;
              if (fr) B.set(gx, gy, (gx == gx0 || gy == gy0) ? 104 : 54, (gx == gx0 || gy == gy0) ? 98 : 50, (gx == gx0 || gy == gy0) ? 108 : 60);
              else { var slot = vert ? (gy - gy0) % 2 == 1 : (gx - gx0) % 2 == 1; B.set(gx, gy, slot ? 20 : 66, slot ? 16 : 62, slot ? 24 : 72); }
            }
          };
        })(p[0], p[1], side));
      });
    }
    // أعمدة الإنارة القديمة (بعضها مطفأ)
    var lamps = [];
    if (vert) {
      for (k = 50; k < L; k += 110) lamps.push([s.c * CS + 7, A.y + k, 1]); // الذراع نحو الشرق (الشارع)
      for (k = 105; k < L; k += 110) lamps.push([(s.c + s.w - 1) * CS + 3, A.y + k, -1]); // الذراع نحو الغرب
    } else for (k = 50; k < L; k += 110) lamps.push([A.x + k, (s.r + s.h - 1) * CS + 3.5, 0]); // الذراع نحو الشمال
    lamps.forEach(function (lp) {
      if (clsAt(lp[0], lp[1]) != 1 || NOP[ix(Math.floor(lp[0] / CS), Math.floor(lp[1] / CS))]) return;
      var broken = rng() < 0.2, sd = h2(Math.round(lp[0]), Math.round(lp[1]), 301);
      if (sEndFade(lp[0], lp[1]) > 0) return; // ما في أعمدة على طرف الشارع اللي يختفي في العشب
      // عمود الإنارة نفسه يُرسم مع الأجسام (له عمق وظل ويختفي لو ستيفن وراه)، والكابل مدفون من أقرب محوّل.
      // الرأس على ارتفاع LAMP_H فوق الذراع الممدود نحو الشارع، وبقعة الضوء على الأرض تحت الرأس.
      var arm = lp[2], hx = lp[0] + arm * LAMP_ARM, hy = lp[1] - (arm == 0 ? LAMP_ARM : 0);
      LAMPS.push({ x: lp[0], y: lp[1], arm: arm, gx: hx, gy: hy, hx: hx, hh: hy - LAMP_H - 1, broken: broken, seed: sd, buzz: broken && sd < 0.14, old: !broken && sd > 0.94 });
    });
  });
  SFEAT.sort(function (a, b) { return a.z - b.z; });
  function reg(cx, cy, f) { var key = cx + "," + cy; STHAS[key] = 1; if (f) (SFIDX[key] = SFIDX[key] || []).push(f); }
  SFEAT.forEach(function (f) {
    for (var cy = Math.floor(f.y0 / CK); cy <= Math.floor(f.y1 / CK); cy++) for (var cx = Math.floor(f.x0 / CK); cx <= Math.floor(f.x1 / CK); cx++) reg(cx, cy, f);
  });
  for (var r = 0; r < GH; r++) for (var c = 0; c < GW; c++) if (SG[ix(c, r)] || pathG[ix(c, r)]) {
    // الخانة قد تلمس قطعتين بسبب الوجه والظلال
    reg(Math.floor(c * CS / CK), Math.floor(r * CS / CK)); reg(Math.floor((c * CS + CS - 1) / CK), Math.floor((r * CS + CS + 4) / CK));
  }
})();

// عمود إنارة فيكتوري (B = أدوات الرسم، fx,fy = قاعدة العمود بالبكسل العالمي)

// ---- خبز قطعة شارع ----
function bakeStreetChunk(cx, cy) {
  var T = CKT, M = STM, TW = T + 2 * M, ox = cx * CK, oy = cy * CK, gox = ox * SR, goy = oy * SR, x, y;
  var sea = season, win = sea == 3, wet = sea == 0 || sea == 3;
  var C = new Uint8Array(TW * TW);
  for (y = 0; y < TW; y++) for (x = 0; x < TW; x++) C[y * TW + x] = clsAt(ox + (x - M + 0.5) / SR, oy + (y - M + 0.5) / SR);
  function cl(x, y) { return (x < -M || y < -M || x >= T + M || y >= T + M) ? clsAt(ox + (x + 0.5) / SR, oy + (y + 0.5) / SR) : C[(y + M) * TW + x + M]; }
  var cvs = mk(T, T), g = cvs.getContext("2d"), im = g.createImageData(T, T), D = im.data;

  for (y = 0; y < T; y++) for (x = 0; x < T; x++) {
    var k = cl(x, y), p = (y * T + x) * 4;
    if (!k) { D[p + 3] = 0; continue; }
    var wx = ox + (x + 0.5) / SR, wy = oy + (y + 0.5) / SR, gx = gox + x, gy = goy + y;
    if (k == 2) pxAsphalt(x, y, wx, wy, gx, gy, cl, sea);
    else if (k == 1) pxWalk(x, y, wx, wy, gx, gy, cl, sea);
    else if (k == 3) pxCobble(x, y, wx, wy, gx, gy, cl, sea);
    else if (k == 5) pxPath(x, y, wx, wy, gx, gy, cl, sea);
    else pxField(x, y, wx, wy, gx, gy, cl, sea);
    D[p] = CR; D[p + 1] = CG; D[p + 2] = CB; D[p + 3] = 255;
    if (k == 1 || k == 2) { // طرف الشارع المفتوح: يتكسر ويختفي تحت العشب تدريجيًا
      var fe = SEND.length ? sEndFade(wx, wy) : 0;
      if (fe > 0) {
        var nz = vn(wx / 7, wy / 7, 141) * 0.55 + h2(gx, gy, 142) * 0.45; fe = fe * fe * (3 - 2 * fe) * 1.15;
        if (nz < fe * 1.05 - 0.05) D[p + 3] = 0;
        else if (nz < fe * 1.05 + 0.12) { var dt2 = win ? [214, 220, 228] : [116, 98, 70]; D[p] = D[p] * 0.4 + dt2[0] * 0.6; D[p + 1] = D[p + 1] * 0.4 + dt2[1] * 0.6; D[p + 2] = D[p + 2] * 0.4 + dt2[2] * 0.6; }
      }
    }
  }

  // أدوات الرسم للعناصر (إحداثيات بكسل عالمية)
  function at(gx, gy) { var x = gx - gox, y = gy - goy; return (x < 0 || y < 0 || x >= T || y >= T) ? -1 : (y * T + x) * 4; }
  var B = {
    wet: wet, win: win,
    cls: function (gx, gy) { return cl(gx - gox, gy - goy); },
    set: function (gx, gy, r, g2, b) { var p = at(gx, gy); if (p < 0) return; if (!D[p + 3]) { var kk = cl(gx - gox, gy - goy); if (kk == 1 || kk == 2) return; } D[p] = r; D[p + 1] = g2; D[p + 2] = b; D[p + 3] = 255; },
    mul: function (gx, gy, f) { var p = at(gx, gy); if (p < 0 || !D[p + 3]) return; D[p] *= f; D[p + 1] *= f; D[p + 2] *= f * (f < 1 ? 1.04 : 1); },
    shade: function (gx, gy, a) { var p = at(gx, gy); if (p < 0) return; if (!D[p + 3]) { D[p] = 20; D[p + 1] = 16; D[p + 2] = 30; D[p + 3] = Math.round(a * 220); return; } D[p] *= 1 - a; D[p + 1] *= 1 - a; D[p + 2] *= 1 - a * 0.8; },
    glow: function (gx, gy, a) { var p = at(gx, gy); if (p < 0 || !D[p + 3]) return; D[p] += (255 - D[p]) * a; D[p + 1] += (214 - D[p + 1]) * a; D[p + 2] += (150 - D[p + 2]) * a; }
  };
  (SFIDX[cx + "," + cy] || []).forEach(function (f) { if (f.z < 9) f.f(B); });

  // ما يتساقط على الشارع حسب الفصل + نفايات + أعشاب
  var rng = mul(hs("st" + sea + ":" + cx + "," + cy)), i, n;
  function nearKind(x, y, kind, R) { for (var d = 1; d <= R; d++) if (cl(x + d, y) == kind || cl(x - d, y) == kind || cl(x, y + d) == kind || cl(x, y - d) == kind) return d; return 0; }
  if (!win) for (i = 0; i < 260; i++) { // أعشاب في فواصل الرصيف وحافته
    x = Math.floor(rng() * T); y = Math.floor(rng() * T);
    if (cl(x, y) != 1 || (!nearKind(x, y, 2, 1) && !nearKind(x, y, 0, 1) && rng() < 0.85)) continue;
    var gr = sea == 2 ? [[150, 130, 60], [120, 104, 52]] : [[92, 132, 62], [120, 160, 72]];
    B.set(gox + x, goy + y, gr[0][0], gr[0][1], gr[0][2]); B.set(gox + x, goy + y - 1, gr[1][0], gr[1][1], gr[1][2]);
    if (rng() < 0.6) B.set(gox + x - 1, goy + y - 1, gr[0][0], gr[0][1], gr[0][2]);
    if (rng() < 0.6) B.set(gox + x + 1, goy + y - 2, gr[1][0], gr[1][1], gr[1][2]);
  }
  var LEAF = [[[196, 108, 46], [150, 70, 36]], [[218, 156, 58], [170, 110, 40]], [[168, 64, 44], [120, 44, 34]], [[132, 86, 50], [96, 60, 38]]];
  n = sea == 2 ? 0 : (sea == 1 ? 120 : (sea == 0 ? 220 : 0));   // أوراق الخريف صارت أغراضًا حقيقية (v78)، فلا نقاط مرسومة
  for (i = 0; i < n; i++) {
    x = Math.floor(rng() * T); y = Math.floor(rng() * T);
    var kk = cl(x, y); if (!kk) continue;
    var nearC = kk == 2 ? nearKind(x, y, 1, 12) : (kk == 1 ? nearKind(x, y, 0, 6) : 1);
    if (!nearC && rng() < 0.75) continue; // تتجمع الأوراق عند الحواف
    if (kk == 4 && rng() < 0.7) continue;
    if (sea == 0) { var pc = rng() < 0.6 ? [238, 196, 206] : [246, 238, 232]; B.set(gox + x, goy + y, pc[0], pc[1], pc[2]); continue; }
    var lf = LEAF[Math.floor(rng() * LEAF.length)];
    B.set(gox + x, goy + y, lf[0][0], lf[0][1], lf[0][2]); B.set(gox + x + 1, goy + y, lf[0][0], lf[0][1], lf[0][2]);
    B.set(gox + x + (rng() < 0.5 ? 1 : 0), goy + y + 1, lf[1][0], lf[1][1], lf[1][2]);
    if (rng() < 0.4) B.set(gox + x - 1, goy + y, lf[1][0], lf[1][1], lf[1][2]);
  }
  for (i = 0; i < 10; i++) { // أوراق جرائد وأعقاب سجائر
    x = Math.floor(rng() * T); y = Math.floor(rng() * T);
    if (!cl(x, y) || win) continue;
    if (rng() < 0.5) { B.set(gox + x, goy + y, 222, 216, 200); B.set(gox + x + 1, goy + y, 206, 200, 186); B.set(gox + x, goy + y + 1, 190, 184, 172); B.set(gox + x + 1, goy + y + 1, 222, 216, 200); }
    else { B.set(gox + x, goy + y, 230, 226, 214); B.set(gox + x + 1, goy + y, 206, 140, 80); }
  }
  // أعمدة الإنارة فوق كل شيء
  (SFIDX[cx + "," + cy] || []).forEach(function (f) { if (f.z >= 9) f.f(B); });
  g.putImageData(im, 0, 0);
  return cvs;
}

// ---- الأسفلت ----
function pxAsphalt(x, y, wx, wy, gx, gy, cl, sea) {
  var cell = ix(Math.floor(wx / CS), Math.floor(wy / CS)), si = SID[cell], s = si >= 0 ? STREETS[si] : null, d;
  // وجه حافة الرصيف المرئي (الرصيف فوق الشارع) + ظله
  var dU = 0; for (d = 1; d <= FACE + 3; d++) { var ku = cl(x, y - d); if (ku == 1) { dU = d; break; } if (ku != 2) break; }
  if (dU && dU <= FACE) {
    var t = (dU - 1) / (FACE - 1), j = md(Math.floor(wx / 12), 1000);
    CR = 128 - t * 50; CG = 118 - t * 48; CB = 126 - t * 42;
    if (dU == 1) { CR = 178; CG = 170; CB = 172; }
    if (md(wx, 12) < 0.5) { CR = 70; CG = 64; CB = 74; }
    var gn = (h2(gx, gy, 61) - 0.5) * 10 + (h2(j, 0, 62) - 0.5) * 10; CR += gn; CG += gn; CB += gn;
    if (sea == 3 && dU == 1) { CR = 216; CG = 222; CB = 234; }
    return;
  }
  var trk = 0, n = h2(gx, gy, 1);
  var base = 72 + (vn(wx / 7, wy / 7, 3) - 0.5) * 9 + (vn(wx / 36, wy / 36, 4) - 0.5) * 14;
  if (s && !s.alley && !NOP[cell]) {
    var A = s.A, o = s.vert ? wx - A.x : wy - A.y, Wd = s.vert ? A.w : A.h, al = s.vert ? wy : wx;
    var lw = Wd / 2, tr = [lw / 2 - 4, lw / 2 + 4, lw * 1.5 - 4, lw * 1.5 + 4];
    for (var q = 0; q < 4; q++) { var dd = Math.abs(o - tr[q]); if (dd < 1.8) trk = Math.max(trk, 1 - dd / 1.8); }
    base -= trk * 7;
    // خط الوسط المتقطع الباهت
    if (s.dash && Math.abs(o - lw) < 0.75 && md(al, 16) < 8 && n > 0.16 && vn(al / 5, 3, 8) > 0.28) {
      CR = 204; CG = 192; CB = 146; if (sea == 3) { CR = 190; CG = 186; CB = 150; }
      return;
    }
  }
  var amp = 1 - trk * 0.6, v = base;
  if (n < 0.09) v += 15 * amp; else if (n < 0.2) v -= 11 * amp; else if (n > 0.975) v += 28 * amp;
  CR = v + 1; CG = v - 3; CB = v + 9;
  if (sea == 1) { CR += 4; CG += 3; CB -= 1; }
  // ممر المشاة المخطط
  var xw = XW[cell];
  if (xw) {
    var fx = wx - Math.floor(wx / CS) * CS, fy = wy - Math.floor(wy / CS) * CS;
    var on = xw == 1 ? (md(wx, 6) < 3.2 && fy > 1.5 && fy < 8.5) : (md(wy, 6) < 3.2 && fx > 1.5 && fx < 8.5);
    if (on && h2(gx, gy, 9) > 0.06 && vn(wx / 4, wy / 4, 10) > 0.12) { CR = 212; CG = 206; CB = 192; if (n < 0.15) { CR -= 20; CG -= 20; CB -= 20; } }
  }
  // الشتاء: أسفلت مبلل + ثلج متكوّم عند الحواف + طين ثلجي بين آثار العجلات
  if (sea == 3) {
    CR -= 10; CG -= 8; CB -= 2;
    var nr = 0; for (d = 1; d <= 9; d++) if (cl(x, y - d) == 1 || cl(x, y + d) == 1 || cl(x - d, y) == 1 || cl(x + d, y) == 1) { nr = d; break; }
    var sn = vn(wx / 5, wy / 5, 71);
    if (nr && sn > 0.25 + nr * 0.07) { var w2 = 226 - (nr > 5 ? 16 : 0) + (h2(gx, gy, 72) - 0.5) * 8; CR = w2 - 6; CG = w2 - 2; CB = w2 + 8; return; }
    var sl = vn(wx / 2.5, wy / 2.5, 73); if (!trk && sn > 0.7 && sl > 0.45) { CR = CR * 0.6 + 140 * 0.4; CG = CG * 0.6 + 142 * 0.4; CB = CB * 0.6 + 154 * 0.4; }
  }
  // ظلال الحافة: الضوء من أعلى اليسار
  if (dU) { var f1 = [0.5, 0.66, 0.84][dU - FACE - 1]; CR *= f1; CG *= f1; CB *= f1 * 1.05; }
  for (d = 1; d <= 3; d++) { var kl = cl(x - d, y); if (kl == 1) { var f2 = [0.64, 0.76, 0.88][d - 1]; CR *= f2; CG *= f2; CB *= f2 * 1.05; break; } if (kl != 2) break; }
  if (cl(x + 1, y) == 1) { CR *= 0.8; CG *= 0.8; CB *= 0.82; }
  if (cl(x, y + 1) == 1) { CR *= 0.6; CG *= 0.6; CB *= 0.64; }
  else if (cl(x, y + 2) == 1) { CR *= 0.86; CG *= 0.86; CB *= 0.88; }
}

// ---- الرصيف: بلاطات + حجر الحافة ----
function pxWalk(x, y, wx, wy, gx, gy, cl, sea) {
  var dA = 99, dir = -1, d;
  for (d = 1; d <= 3; d++) {
    if (cl(x, y + d) == 2) { dA = d; dir = 0; break; }
    if (cl(x, y - d) == 2) { dA = d; dir = 1; break; }
    if (cl(x + d, y) == 2) { dA = d; dir = 2; break; }
    if (cl(x - d, y) == 2) { dA = d; dir = 3; break; }
  }
  var win = sea == 3, cov = 0;
  if (win) cov = vn(wx / 11, wy / 11, 21) * 0.7 + vn(wx / 3.5, wy / 3.5, 22) * 0.3;
  if (dA <= 3) { // حجر الحافة (جرانيت)
    var along = dir < 2 ? wx : wy, bi = Math.floor(along / 12), gn = (h2(gx, gy, 41) - 0.5) * 10 + (h2(bi, dir, 42) - 0.5) * 14;
    CR = 150 + gn; CG = 146 + gn; CB = 150 + gn;
    if (dA == 1) { var lit = dir == 0 || dir == 2; CR += lit ? 22 : -8; CG += lit ? 22 : -8; CB += lit ? 20 : -6; }
    if (dA == 3) { CR = 104; CG = 96; CB = 100; }
    if (md(along, 12) < 0.5) { CR = 92; CG = 86; CB = 94; }
    if (win && cov > 0.3) { CR = 220; CG = 226; CB = 238; if (dA == 1) { CR = 236; CG = 240; CB = 248; } }
    return;
  }
  // حد الرصيف مع الحدائق والساحات
  var e0 = cl(x - 1, y) == 0 || cl(x + 1, y) == 0 || cl(x, y - 1) == 0 || cl(x, y + 1) == 0;
  if (e0) { CR = 96; CG = 86; CB = 84; if (win) { CR = 196; CG = 204; CB = 222; } return; }
  // البلاطات (5×5 وحدات، صفوف متخالفة)
  var SZ = 5, syI = Math.floor(wy / SZ), off = (md(syI, 2)) * 2.5, sxI = Math.floor((wx + off) / SZ);
  var lx = Math.floor((wx + off - sxI * SZ) * SR), ly = Math.floor((wy - syI * SZ) * SR), L1 = SZ * SR - 1;
  var hsl = h2(sxI, syI, 11), hv = h2(sxI, syI, 13), gn2 = (h2(gx, gy, 14) - 0.5) * 8;
  var tone = (hsl - 0.5) * 20 + (vn(wx / 28, wy / 28, 12) - 0.5) * 16;
  var r0 = 172, g0 = 158, b0 = 150; if (hv < 0.3) { r0 = 162; g0 = 148; b0 = 150; } else if (hv > 0.85) { r0 = 178; g0 = 160; b0 = 146; }
  if (lx == 0 || ly == 0) { // الفواصل
    CR = 112; CG = 100; CB = 104;
    if (sea != 3 && h2(gx, gy, 15) < 0.4 && vn(wx / 6, wy / 6, 16) > 0.62) { CR = 88; CG = 112; CB = 66; }
    if (win) { if (cov > 0.36) { CR = 206; CG = 212; CB = 228; } }
    return;
  }
  CR = r0 + tone + gn2; CG = g0 + tone + gn2; CB = b0 + tone + gn2;
  if (h2(gx, gy, 17) < 0.06) { CR -= 14; CG -= 14; CB -= 12; }
  if (hsl < 0.05) { // بلاطة مكسورة: تراب وحصى
    if (ly <= 2) { CR = 74; CG = 62; CB = 58; } else { CR = 108; CG = 90; CB = 78; if (h2(gx, gy, 18) < 0.18) { CR = 140; CG = 128; CB = 118; } }
    if (win && cov > 0.45) { CR = 214; CG = 220; CB = 234; }
    return;
  }
  var sunk = hsl > 0.94;
  if (lx == 1 || ly == 1) { var hl = sunk ? -16 : 12; CR += hl; CG += hl; CB += hl; }
  else if (lx == L1 || ly == L1) { CR -= 16; CG -= 16; CB -= 12; }
  if (sunk) { CR -= 8; CG -= 8; CB -= 6; }
  if (hsl < 0.17) { // بلاطة مشقوقة
    var oc = h2(sxI, syI, 19) * 6 + 2, crk = hsl < 0.11 ? Math.abs(lx - ly * 0.8 - oc + 3) < 0.6 : Math.abs(lx + ly * 0.7 - oc - 3) < 0.6;
    if (crk) { CR = 96; CG = 84; CB = 90; }
  }
  if (win) {
    if (cov > 0.38) { var sw = 232 + (h2(gx, gy, 23) - 0.5) * 6; if (cov < 0.44) sw -= 22; CR = sw - 6; CG = sw - 2; CB = sw + 8; }
    else { CR *= 0.84; CG *= 0.84; CB *= 0.88; }
  } else if (sea == 0) { CR *= 0.95; CG *= 0.95; CB *= 0.96; }
}

// ---- الأزقة: حجارة رصف مدوّرة ومجرى ماء بالوسط ----
function pxCobble(x, y, wx, wy, gx, gy, cl, sea) {
  var cell = ix(Math.floor(wx / CS), Math.floor(wy / CS)), s = STREETS[SID[cell]] || STREETS[0], vert = s.vert;
  var a = vert ? wy : wx, b = vert ? wx : wy, rowI = Math.floor(a / 3), la = Math.floor((a - rowI * 3) * SR);
  var sb = b + md(rowI, 2) * 2 + h2(rowI, 0, 30) * 1.5, stI = Math.floor(sb / 4), lb = Math.floor((sb - stI * 4) * SR);
  var cen = vert ? s.A.x + s.A.w / 2 : s.A.y + s.A.h / 2, gut = Math.abs(b - cen) < 1.5;
  var edge = cl(x - 1, y) == 0 || cl(x + 1, y) == 0 || cl(x, y - 1) == 0 || cl(x, y + 1) == 0;
  var gap = la == 0 || lb == 0 || ((la == 1 || la == 5) && (lb == 1 || lb == 7));
  var win = sea == 3;
  if (edge) { CR = 52; CG = 44; CB = 46; return; }
  if (gap) {
    CR = 54; CG = 46; CB = 50;
    if (!win && h2(gx, gy, 32) < 0.3 && vn(wx / 5, wy / 5, 33) > 0.55) { CR = 78; CG = 98; CB = 60; }
    if (win) { CR = 206; CG = 212; CB = 228; }
    return;
  }
  var hsv = h2(stI, rowI, 31), t = (hsv - 0.5) * 26 + (h2(gx, gy, 34) - 0.5) * 6;
  var r0 = 126, g0 = 112, b0 = 110; if (hsv < 0.25) { r0 = 110; g0 = 106; b0 = 118; } else if (hsv > 0.8) { r0 = 134; g0 = 108; b0 = 100; }
  CR = r0 + t; CG = g0 + t; CB = b0 + t;
  var hi = vert ? (la == 1 || lb == 1) : (la == 1 || lb == 1), lo = la == 5 || lb == 7;
  if (hi) { CR += 18; CG += 18; CB += 16; } else if (lo) { CR -= 20; CG -= 20; CB -= 16; }
  if (gut) { CR *= 0.74; CG *= 0.76; CB *= 0.82; if (sea != 1 && h2(gx, gy, 35) < 0.05) { CR = 150; CG = 160; CB = 178; } }
  if (sea != 1 && !win && vn(wx / 9, wy / 9, 36) > 0.74) { CR = CR * 0.5 + 70 * 0.5; CG = CG * 0.5 + 80 * 0.5; CB = CB * 0.5 + 100 * 0.5; if (h2(gx, gy, 37) < 0.04) { CR = 170; CG = 180; CB = 196; } }
  if (win) { CR *= 0.82; CG *= 0.82; CB *= 0.86; if (vn(wx / 6, wy / 6, 38) > 0.6) { CR = 214; CG = 220; CB = 232; } }
}

// ---- ممرات الأبواب (من الرصيف إلى باب البيت): حجارة مسطحة غير منتظمة في تراب مدكوك ----
//   فواصل التراب يطلع فيها عشب (عدا الشتاء)، والحافة تذوب في العشب.
//   الربيع: تراب أغمق ورطب وبرك صغيرة · الصيف: أفتح وجاف · الخريف: أوراق (من طبقة الشارع)
//   الشتاء: ثلج يغطيه وأثر أقدام مدكوك في الوسط والحجارة تطل منه
function pathStone(wx, wy) { // أقرب بذرتين (Worley) لشكل الحجارة
  var S = 4.6, ci = Math.floor(wx / S), cj = Math.floor(wy / S), d1 = 99, d2 = 99, id = 0, a, b;
  for (b = -1; b <= 1; b++) for (a = -1; a <= 1; a++) {
    var X = ci + a, Y = cj + b, sx = (X + 0.15 + h2(X, Y, 111) * 0.7) * S, sy = (Y + 0.15 + h2(X, Y, 112) * 0.7) * S;
    var d = Math.sqrt((wx - sx) * (wx - sx) + (wy - sy) * (wy - sy));
    if (d < d1) { d2 = d1; d1 = d; id = X * 7919 + Y; } else if (d < d2) d2 = d;
  }
  return { e: d2 - d1, id: id, d1: d1 };
}
function pxPath(x, y, wx, wy, gx, gy, cl, sea) {
  var n = h2(gx, gy, 113), big = vn(wx / 14, wy / 14, 114), win = sea == 3;
  // قرب حافة العشب
  var ed = 0, d; for (d = 1; d <= 4; d++) if (cl(x - d, y) == 0 || cl(x + d, y) == 0 || cl(x, y - d) == 0 || cl(x, y + d) == 0) { ed = d; break; }
  // التراب المدكوك
  var v = (big - 0.5) * 14 + (n - 0.5) * 10, dr = [138, 116, 88];
  if (sea == 0) dr = [112, 92, 70]; else if (sea == 1) dr = [158, 136, 104]; else if (sea == 2) dr = [128, 104, 78];
  CR = dr[0] + v; CG = dr[1] + v; CB = dr[2] + v;
  if (n < 0.07) { CR += 22; CG += 20; CB += 16; } else if (n > 0.95) { CR -= 24; CG -= 22; CB -= 18; }
  var st = pathStone(wx, wy), hs2 = h2(st.id, 0, 115), stoneOn = st.e > 0.55 && hs2 > 0.12;
  if (stoneOn) {
    var t = (hs2 - 0.5) * 22 + (h2(gx, gy, 116) - 0.5) * 8 + (vn(wx / 3, wy / 3, 117) - 0.5) * 10;
    var r0 = 150, g0 = 144, b0 = 136; if (hs2 < 0.35) { r0 = 136; g0 = 134; b0 = 138; } else if (hs2 > 0.8) { r0 = 164; g0 = 150; b0 = 128; }
    CR = r0 + t; CG = g0 + t; CB = b0 + t;
    // ضوء من أعلى اليسار وظل أسفل اليمين على حافة كل حجر
    var up = pathStone(wx - 0.6, wy - 0.6), dn = pathStone(wx + 0.6, wy + 0.6);
    if (up.id != st.id || up.e < 0.55) { CR += 20; CG += 20; CB += 18; }
    else if (dn.id != st.id || dn.e < 0.55) { CR -= 26; CG -= 26; CB -= 22; }
    if (h2(st.id, 1, 118) < 0.15 && Math.abs(st.d1 - 1.6) < 0.25) { CR -= 30; CG -= 30; CB -= 26; } // شق
    if (sea == 0 && vn(wx / 2, wy / 2, 119) > 0.72) { CR = CR * 0.7 + 70 * 0.3; CG = CG * 0.7 + 110 * 0.3; CB = CB * 0.7 + 60 * 0.3; } // طحلب
  } else if (st.e < 0.55 && !win) {
    // عشب في الفواصل
    if (h2(gx, Math.floor(gy / 2), 120) < (sea == 1 ? 0.35 : 0.55)) {
      var G = [[78, 120, 58], [92, 128, 60], [142, 128, 62]][sea] || [78, 120, 58];
      var gt = h2(gx, gy, 121) < 0.4 ? 18 : 0; CR = G[0] + gt; CG = G[1] + gt; CB = G[2] + gt * 0.5;
    }
  }
  // حافة العشب: خصلات تزحف على الممر
  if (ed && !win && h2(gx, Math.floor(gy / 2), 122) < 0.5 - ed * 0.11) {
    var GE = [[84, 128, 60], [74, 116, 54], [150, 132, 64]][sea]; CR = GE[0]; CG = GE[1]; CB = GE[2];
    if (h2(gx, gy, 123) < 0.3) { CR += 22; CG += 26; CB += 10; }
  }
  // الربيع: بركة صغيرة في المنخفضات
  if (sea == 0 && !stoneOn && vn(wx / 8, wy / 8, 124) > 0.8) { CR = 92; CG = 104; CB = 122; if (n < 0.05) { CR = 184; CG = 194; CB = 210; } }
  if (win) {
    // أثر الأقدام: خط مدكوك وسط الممر (الثلج فيه رمادي ومضغوط)
    var c = Math.floor(wx / CS), r = Math.floor(wy / CS), vert = !pathOpen(c, r - 1) || !pathOpen(c, r + 1);
    var cen = vert ? (wx - c * CS) : (wy - r * CS), trod = Math.abs(cen - 5) < 1.6 + vn(wx / 4, wy / 4, 125) * 1.2;
    var cov = vn(wx / 9, wy / 9, 126) * 0.6 + vn(wx / 2.6, wy / 2.6, 127) * 0.4 + (ed ? 0.25 : 0);
    if (trod) {
      if (cov > 0.62 || !stoneOn) { var tw = 186 + (n - 0.5) * 10; CR = tw - 6; CG = tw - 2; CB = tw + 8; if (h2(Math.floor(gx / 3), Math.floor(gy / 5), 128) < 0.2) { CR -= 18; CG -= 16; CB -= 10; } }
      else { CR *= 0.8; CG *= 0.82; CB *= 0.9; }
    } else if (cov > 0.28 || !stoneOn) {
      var sw = 232 + (h2(gx, gy, 129) - 0.5) * 8; if (cov < 0.34 && stoneOn) sw -= 22; CR = sw - 6; CG = sw - 2; CB = sw + 8;
    } else { CR *= 0.84; CG *= 0.84; CB *= 0.9; }
  }
}

// ======================================================================
// ---- الليل: ظلام، والضوء فقط من أعمدة الإنارة (بعضها مكسور) ----
//   ضوء ناعم متلاشٍ، ويُرسم تحت طبقة البيوت (ما يضيء الأسطح ولا داخل البيت).
//   NIGHT_LIGHTS: مصادر ضوء إضافية لاحقًا (مثل نوافذ البيوت المضاءة):
//     { x, y, r, col: [r,g,b], on: function(t){ return 0..1 } }
// ======================================================================
var NIGHT_LIGHTS = [];
// أثاث الغرف (يعبّيها ThornfieldBehavior): رسم بقائمة العمق + أضواء داخلية (لمبة السقف/المكتب)
var FU_DL = null, FU_DRAW = null, INDOOR_LIGHTS = null;
var IN_LIGHT = null; // ظلام داخل المبنى وضوؤه، ليلًا ونهارًا (ضوء النوافذ والمصابيح): يعطي لوحين جاهزين (يعبّيها ThornfieldBehavior)
var EXDOOR_IN = null; // ما يظهر خلف باب المبنى المفتوح من الشارع (يعبّيها ThornfieldBehavior)
var NAME_DY = null; // كم يرتفع الاسم مع صاحبه على درج مرسوم (يعبّيها ThornfieldBehavior)
var STAIR_PAINT = null, STAIR_OWN = null; // رسم درج مفصّل لمبنى معيّن (يعبّيها ThornfieldBehavior)
var WALL_SEE = 0.35, WALL_SEE_W = 0.05; // الجدار نفسه يختفي 95%؛ لو ستيفن ورا جدار/أثاث/بيت: يصير شفاف 65% (وإلا يغطي اللي وراه بالكامل)
var SEE_F = {}, SEE_T = 0;
// هل جسم ستيفن (مستطيل تقريبي) ورا شي مرسوم بالمستطيل (x, y, w, h) وعمقه dy؟
function seeBehind(x, y, w, h, dy) {
  var p = typeof player != "undefined" && player; if (!p || p.fuBed) return false;
  var py = p.seat ? p.seat.pr.by : p.y;
  return py < dy && p.x + 3 > x && p.x - 3 < x + w && py > y && py - 13 < y + h;
}
// شفافية ناعمة (تتلاشى تدريجيًا بدل ما تختفي فجأة)
function seeA(key, behind, tb) {
  var v = SEE_F[key] == null ? 1 : SEE_F[key], t = behind ? (tb == null ? WALL_SEE : tb) : 1;
  v += (t - v) * Math.min(1, SEE_T * 9); if (Math.abs(v - t) < 0.01) v = t; SEE_F[key] = v; return v;
}
var NIGHT = { cv: null, lc: null, occ: [] };
// @@WLIT_BEGIN ---- الجدار فوق الضوء: ما يُرسم أمام المصباح (وجه الجدار الجنوبي وسطحه وبابه المغلق) لا يصله ضوؤه ----
// مستطيلات ما يحجب الضوء الآن: [x, y, w, h, خط أسفل الجدار، شفافيته]، من قائمة الرسم نفسها فتتبع شفافية الجدار حين يقف ستيفن خلفه
function nightOcc(B) {
  var o = [];
  NIGHT.occ.forEach(function (d) {
    if ((d.wr ? d.wr[0] : d.dr.b) !== B) return;
    var q = d.wr, e = d.dr, H = WALLH * AR, b, L;
    if (q) {
      b = q[0]; L = q[7]; if (q[5] < 0.005) return;
      var x = b.x + q[3] * CS, y = b.y + q[2] * CS - H, w = (q[4] - q[3] + 1) * CS, F = b.y + ((L && L.r1 || q[2]) + 1) * CS;
      if (L && L.V) { o.push([x, y, w, F - (L.end ? DOORH * AR : H) - y, 1e9, q[5]]); return; }
      o.push([x, y, w, CS, 1e9, q[5]]); if (L || /[^#w]/.test((b.maps[q[1]][q[2] + 1] || " ").substr(q[3], q[4] - q[3] + 1) || " ")) o.push([x, y + CS, w, L ? H - DOORH * AR : H, F, q[5]]); // السطح لا يصله ضوء، والوجه يضيئه ما أمامه
    } else if (e.o == "h" && e.a < 0.98) { b = e.b; o.push([b.x + e.c * CS, b.y + (e.r + 1) * CS - DOORH * AR, e.n * CS, DOORH * AR, b.y + (e.r + 1) * CS, 1 - e.a]); }
  });
  return o.sort(function (a, c) { return a[4] - c[4]; });
}
// آخر خط جدار يصله الضوء: مصباح السقف (fy موضعه على الأرض) يضيء الجدران التي شماله، وغيره يضيء أيضًا الجدار المعلّق عليه المصباح إن كانت غرفته جنوبه
function nightReach(L) { if (L.fy != null) return L.fy; var bot = L.clip[1] + L.clip[3]; return Math.max(L.y, Math.min(L.y + WALLH * AR, bot - 5)); }
// @@WLIT_END
// شروق وغروب كل فصل (ساعات): الشتاء نهاره قصير والصيف طويل
var SUN = [[6, 19.5], [5, 20.75], [6.5, 18.5], [7.5, 16.75]];
function nightAmt() {
  var h = (clockMin % 1440) / 60, rise = SUN[season][0], set = SUN[season][1];
  if (h >= rise + 1 && h <= set - 0.5) return 0;
  if (h > set - 0.5 && h < set + 1) return (h - (set - 0.5)) / 1.5;
  if (h > rise - 0.5 && h < rise + 1) return 1 - (h - (rise - 0.5)) / 1.5;
  return 1;
}
// شدة إضاءة العمود الآن: السليم ثابت (والقديم يرتجف أحيانًا)، والمكسور مطفأ أو يومض ويطفى
function lampLevel(L, t) {
  // المكسور اللي "يطنّ": أغلب الوقت مطفأ، وكل 25–55 ثانية يرمش ثانية أو ثانيتين
  var per = 25 + L.seed * 30, ph = (t + L.seed * 97) % per;
  if (L.broken) {
    if (!L.buzz || ph > 1.8) return 0;
    return h2(Math.floor(t * 8), Math.floor(L.seed * 1e4), 303) < 0.55 ? 0.8 : 0;
  }
  // القديم: نادرًا ما يخفت لحظة
  if (L.old && ph < 0.5 && h2(Math.floor(t * 10), Math.floor(L.seed * 1e4), 304) < 0.5) return 0.55;
  return 1;
}
// تلاشي ناعم: قوي في المركز ثم ينزل بمنحنى ناعم حتى يختفي. g قناع الظلام (يُمحى منه)، وgl لون الضوء
var NIGHT_FALL = [[0, 1], [0.1, 0.95], [0.25, 0.8], [0.42, 0.56], [0.6, 0.32], [0.76, 0.14], [0.9, 0.04], [1, 0]];
function nightGlow(g, gl, cx, cy, R, ry, lv, col, kc) {
  var k = ry / R;
  g.save(); g.translate(cx, cy); g.scale(1, k);
  var gr = g.createRadialGradient(0, 0, 0, 0, 0, R);
  NIGHT_FALL.forEach(function (f) { gr.addColorStop(f[0], "rgba(0,0,0," + (f[1] * lv * 0.97).toFixed(3) + ")"); });
  g.fillStyle = gr; g.fillRect(-R, -R, 2 * R, 2 * R); g.restore();
  gl.save(); gl.translate(cx, cy); gl.scale(1, k);
  var g2 = gl.createRadialGradient(0, 0, 0, 0, 0, R * 0.85);
  NIGHT_FALL.forEach(function (f) { g2.addColorStop(f[0], "rgba(" + col + "," + (f[1] * lv * 0.2 * (kc == null ? 1 : kc)).toFixed(3) + ")"); });
  gl.fillStyle = g2; gl.fillRect(-R, -R, 2 * R, 2 * R); gl.restore();
}
// المباني التي نرى داخلها الآن: [المبنى، الدور، مستطيلات الداخل [x, y, w, h]]
function nightIns(vx0, vy0, vx1, vy1) {
  var o = [], H = WALLH * AR;
  if (IN_LIGHT) BD.forEach(function (b) {
    if (b.x > vx1 || b.x + b.pw < vx0 || b.y - H > vy1 || b.y + b.ph < vy0) return;
    var h = inRoofHut(b) && roofHut(b);
    if (h) o.push([b, b.fl - 1, [[b.x + h[0] * CS, b.y + h[1] * CS - H, h[2] * CS, h[3] * CS + H]]]);
    else if (inView(b) && (forcedFl() == null || b === viewB())) o.push([b, shownFloor(b, mode()), bldRects(b, H)]);
  });
  return o;
}
function drawNight(s) {
  var n = nightAmt(), vx0 = cam.x - VW / 2 / s, vy0 = cam.y - VH / 2 / s, IN = nightIns(vx0, vy0 - OUTDN, vx0 + VW / s, vy0 + VH / s + OUTDN); if (n <= 0.01 && !IN.length) return;
  var IL = INDOOR_LIGHTS ? INDOOR_LIGHTS().filter(function (L) { return L.lv == null || L.lv > 0; }) : [], GQ = NIGHT_GLASS && n > 0.01 ? NIGHT_GLASS() : [];
  function inside(b, x, y) { return x >= b.x && x < b.x + b.pw && y >= b.y - WALLH * AR && y < b.y + b.ph; }
  if (n > 0.01) drawNightOut(s, n, vx0, vy0, IN, IL.filter(function (L) { return !IN.some(function (q) { return inside(q[0], L.x, L.y); }); }), GQ.filter(function (q) { return !q[5] || !IN.length; }));
  IN.forEach(function (q) {
    var b = q[0], R = IN_LIGHT(b, q[1], q[2], IL.filter(function (L) { return inside(b, L.x, L.y); }), GQ.filter(function (z) { return z[5] === b; }).map(function (z) { return [z[0], z[1] + OUTDN, z[2], z[3], z[4]]; }), n); if (!R) return;
    var sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true; ctx.drawImage(R.dk, R.x, R.y - OUTDN, R.w, R.h); if (R.gl) { ctx.globalCompositeOperation = "lighter"; ctx.drawImage(R.gl, R.x, R.y - OUTDN, R.w, R.h); } ctx.globalCompositeOperation = "source-over"; ctx.imageSmoothingEnabled = sm;
  });
}
function drawNightOut(s, n, vx0, vy0, IN, IL, GQ) { // الشارع وواجهات البيوت
  // القناع بدقة متوسطة ثم يُكبَّر بتنعيم → ضوء ناعم يتلاشى تدريجيًا (مثل ضوء الشمس الداخل من نافذة)
  var t = performance.now() / 1000, u = Math.max(IN.length ? 1 : 2, 2 / s), ox = Math.floor(vx0 / u) * u - u, oy = Math.floor(vy0 / u) * u - u;
  var W = Math.ceil(VW / s / u) + 3, H = Math.ceil(VH / s / u) + 3;
  // الشاشة كلها داخل المبنى الذي نراه: يُفتح له القناعان كاملين، فلا أثر لهما ولا يُرسمان ولا يُرفعان (v198)
  var hid = !IL.length && !GQ.length && IN.some(function (q) { return q[2].some(function (r) { return r[0] + 5 < vx0 && r[1] - OUTDN + 5 < vy0 && r[0] + r[2] - 5 > vx0 + VW / s && r[1] - OUTDN + r[3] - 5 > vy0 + VH / s; }); });
  if (!NIGHT.cv) { NIGHT.cv = mk(W, H); NIGHT.lc = mk(W, H); }
  var cv2 = NIGHT.cv, lc = NIGHT.lc;
  if (!hid && (cv2.width != W || cv2.height != H)) { cv2.width = W; cv2.height = H; lc.width = W; lc.height = H; }
  var g = cv2.getContext("2d"), gl = lc.getContext("2d"), dk = "rgba(5,8,26," + (0.91 * n).toFixed(3) + ")";
  if (!hid) {
  g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, W, H);
  g.fillStyle = dk; g.fillRect(0, 0, W, H);
  gl.globalCompositeOperation = "source-over"; gl.clearRect(0, 0, W, H); }
  g.globalCompositeOperation = "destination-out";
  function glow(cx, cy, R, ry, lv, col) { if (!hid) nightGlow(g, gl, cx, cy, R, ry, lv, col); }
  var lights = [];
  LAMPS.concat(YLAMPS).forEach(function (L) {
    var R = L.yard ? 48 : 100;
    if (L.x + R < vx0 || L.x - R > vx0 + VW / s || L.y + R < vy0 || L.y - R - 30 > vy0 + VH / s) return;
    var lv = lampLevel(L, t); lights.push([L, lv, R]); if (lv <= 0) return;
    glow(((L.gx != null ? L.gx : L.x + (L.yard ? 0 : 3)) - ox) / u, ((L.gy != null ? L.gy : L.y - (L.yard ? 2 : 4)) - oy) / u, R / u, R * 0.82 / u, lv, "255,170,80");
  });
  NIGHT_LIGHTS.forEach(function (L) {
    var lv = L.on ? L.on(t) : 1; if (lv <= 0) return;
    var c = L.col || [255, 200, 120];
    glow((L.x - ox) / u, (L.y - oy) / u, L.r / u, L.r / u, lv, c[0] + "," + c[1] + "," + c[2]);
  });
  // ضوء الشارع تحت طبقة البيوت: ما ينزل على الأسطح ولا يدخل داخل البيت
  g.globalCompositeOperation = "source-over"; g.fillStyle = dk; gl.globalCompositeOperation = "destination-out"; gl.fillStyle = "#000";
  if (!hid) BD.forEach(function (b) {
    var up = EXUW + (OUTDN && inView(b) ? OUTDN : 0);
    if (b.x > vx0 + VW / s || b.x + b.pw < vx0 || b.y + b.ph < vy0 || b.y - up > vy0 + VH / s) return;
    bldRects(b, up).forEach(function (q) {
      var x0 = (q[0] - ox) / u, yy = (q[1] - oy) / u, w = q[2] / u, h = q[3] / u;
      g.clearRect(x0, yy, w, h); g.fillRect(x0, yy, w, h); gl.fillRect(x0, yy, w, h);
    });
  });
  // داخل المبنى الذي نراه له لوحه (IN_LIGHT): يُفتح له هنا، ويبقى عند الحافة خط بعرض وحدة فلا يظهر بينهما فاصل
  if (!hid) IN.forEach(function (q) { q[2].forEach(function (r) {
    var a = q[2].some(function (z) { return z[0] + z[2] == r[0]; }) ? 0 : 1, c = q[2].some(function (z) { return z[0] == r[0] + r[2]; }) ? 0 : 1, y = r[1] - OUTDN + 1;
    [g, gl].forEach(function (cx) { cx.clearRect((r[0] + a - ox) / u, (y - oy) / u, (r[2] - a - c) / u, (r[3] - 2) / u); });
  }); });
  // مصابيح وشموع يحملها أحد في الخارج
  g.globalCompositeOperation = "destination-out"; gl.globalCompositeOperation = "source-over";
  IL.forEach(function (L) {
    var q = L.clip, c = L.col || [255, 220, 170];
    [g, gl].forEach(function (cx) { cx.save(); cx.beginPath(); cx.rect((q[0] - ox) / u, (q[1] - oy) / u, q[2] / u, q[3] / u); cx.clip(); });
    glow((L.x - ox) / u, (L.y - oy) / u, L.r / u, (L.ry || L.r) / u, L.lv != null ? L.lv : 1, typeof c == "string" ? c : c.join(","));
    g.restore(); gl.restore();
  });
  GQ.forEach(function (q) { // نافذة مضاءة: ينقشع الظلام عن زجاجها وحده
    var x = (q[0] - ox) / u, y = (q[1] - oy) / u, w = q[2] / u, h = q[3] / u;
    g.fillStyle = "rgba(0,0,0," + q[4].toFixed(3) + ")"; g.fillRect(x, y, w, h); gl.fillStyle = "rgba(255,206,130," + (0.12 * q[4] * n).toFixed(3) + ")"; gl.fillRect(x, y, w, h);
  });
  ctx.save();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.imageSmoothingEnabled = true;
  var sx = VW / 2 + (ox - cam.x) * s, sy = VH / 2 + (oy - cam.y) * s, sw = W * u * s, sh = H * u * s;
  if (!hid) ctx.drawImage(cv2, sx, sy, sw, sh);
  ctx.globalCompositeOperation = "lighter";
  if (!hid) ctx.drawImage(lc, sx, sy, sw, sh);
  // زجاج الفانوس يتوهج (هالة ناعمة صغيرة)
  lights.forEach(function (q) {
    var L = q[0], lv = q[1]; if (lv <= 0) return;
    var hx = VW / 2 + ((L.hx != null ? L.hx : L.x) - cam.x) * s, hy = VH / 2 + ((L.yard ? L.hy : (L.hh != null ? L.hh : L.y - 20)) - cam.y) * s, a = 0.6 * lv * n, r = Math.max(3, 6 * s * (L.yard ? 0.6 : 1));
    var gg = ctx.createRadialGradient(hx, hy, 0, hx, hy, r);
    gg.addColorStop(0, "rgba(255,228,170," + a + ")"); gg.addColorStop(0.4, "rgba(255,200,120," + a * 0.45 + ")"); gg.addColorStop(1, "rgba(255,180,90,0)");
    ctx.fillStyle = gg; ctx.fillRect(hx - r, hy - r, r * 2, r * 2);
  });
  // لافتات النيون (الغراب الأعور، ذاكرة الأشرطة) تضوي فوق الظلام وقت الدوام، مع رجفة خفيفة
  BD.forEach(function (b) {
    var N = b.neon; if (!N || !exNeonOn(N.hrs)) return;
    var wx = b.x + N.x * EXK, wy = b.y + N.y * EXK, ww = N.w * EXK, wh = N.h * EXK;
    if (wx > vx0 + VW / s || wx + ww < vx0 || wy > vy0 + VH / s || wy + wh < vy0) return;
    var fl = 0.88 + 0.12 * Math.sin(t * 7 + b.c) * Math.sin(t * 2.3), a = Math.min(1, n * 1.4) * fl;
    var px0 = VW / 2 + (wx - cam.x) * s, py0 = VH / 2 + (wy - cam.y) * s, pw = ww * s, ph = wh * s, cx = px0 + pw / 2, cy = py0 + ph / 2, R = Math.max(pw, ph) * 0.75;
    var gg = ctx.createRadialGradient(cx, cy, 0, cx, cy, R), cc = N.col.join(",");
    gg.addColorStop(0, "rgba(" + cc + "," + (0.42 * a).toFixed(3) + ")"); gg.addColorStop(0.5, "rgba(" + cc + "," + (0.16 * a).toFixed(3) + ")"); gg.addColorStop(1, "rgba(" + cc + ",0)");
    ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = gg; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
    ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = a; ctx.imageSmoothingEnabled = false;
    ctx.drawImage(N.cv, px0, py0, pw, ph); ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = true;
  });
  ctx.restore();
  // الغروب والشروق: مسحة برتقالية خفيفة
  var dusk = n > 0 && n < 1 ? Math.sin(n * Math.PI) * 0.16 : 0;
  if (dusk > 0.01) { ctx.save(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = "rgba(255,120,40," + dusk.toFixed(3) + ")"; ctx.globalCompositeOperation = "soft-light"; ctx.fillRect(0, 0, VW, VH); ctx.restore(); }
}


// ======================================================================
// ---- ملعب الحصى بدقة عالية: أرض حصى وعشب، مرمى بلا شباك، مقعد خشبي ----
// ======================================================================
var GOAL = { x: FIELD.x + 52, y: FIELD.y + 26, hw: 20 }; // منتصف خط المرمى (أعلى الملعب)
function inField(wx, wy) {
  if (wx < FIELD.x || wy < FIELD.y || wx >= FIELD.x + FIELD.w || wy >= FIELD.y + FIELD.h) return false;
  var e = Math.min(wx - FIELD.x, wy - FIELD.y, FIELD.x + FIELD.w - wx, FIELD.y + FIELD.h - wy);
  return e > vn(wx / 3, wy / 3, 90) * 3.5 + vn(wx / 11, wy / 11, 91) * 2.5; // حافة غير منتظمة تذوب في العشب
}
(function () { // نسجّل قطع الملعب + عناصره
  function reg(f) {
    if (f) SFEAT.push(f);
    var x0 = f ? f.x0 : FIELD.x, y0 = f ? f.y0 : FIELD.y, x1 = f ? f.x1 : FIELD.x + FIELD.w, y1 = f ? f.y1 : FIELD.y + FIELD.h;
    for (var cy = Math.floor(y0 / CK); cy <= Math.floor(y1 / CK); cy++) for (var cx = Math.floor(x0 / CK); cx <= Math.floor(x1 / CK); cx++) {
      var key = cx + "," + cy; STHAS[key] = 1; if (f) (SFIDX[key] = SFIDX[key] || []).push(f);
    }
  }
  reg(null);
  reg({ x0: GOAL.x - 40, y0: GOAL.y - 4, x1: GOAL.x + 40, y1: GOAL.y + 40, z: 1, f: fieldLinesPx });
  reg({ x0: GOAL.x - 26, y0: GOAL.y - 20, x1: GOAL.x + 40, y1: GOAL.y + 12, z: 9, f: goalPx });
  reg({ x0: FIELD.x + 70, y0: FIELD.y + FIELD.h - 26, x1: FIELD.x + 110, y1: FIELD.y + FIELD.h, z: 9, f: function (B) { benchPx(B, Math.round((FIELD.x + 90) * SR), Math.round((FIELD.y + FIELD.h - 8) * SR)); } });
  SFEAT.sort(function (a, b) { return a.z - b.z; });
  Object.keys(SFIDX).forEach(function (k) { SFIDX[k].sort(function (a, b) { return a.z - b.z; }); });
})();

// ======================================================================
// ---- السكة الحديدية المهجورة بدقة عالية (نفس دقة الشوارع: SR بكسل لكل وحدة) ----
//   حصى بأحجار مختلفة، فلنكات خشب قديمة (بعضها مشقوق أو ناقص)، قضبان صدئة بلمعة من اليمين،
//   ألواح تثبيت ومسامير، أعشاب نابتة، ومصدّات في الطرفين. الشمس من اليمين فالظل لليسار.
// ======================================================================
var RAIL = { x0: 30, x1: 70, y0: 84, y1: RIVER_S - 34, ra: 40, rb: 58, pitch: 8 };
function railPx(B, wy0, wy1) {
  var R = RAIL, sea = season, win = sea == 3, gx, gy;
  var gx0 = Math.floor((R.x0 - 3) * SR), gx1 = Math.ceil((R.x1 + 3) * SR), gy0 = Math.floor(Math.max(R.y0 - 4, wy0) * SR), gy1 = Math.ceil(Math.min(R.y1 + 4, wy1) * SR);
  var P = R.pitch * SR, SLH = 7, slx0 = 33 * SR, slx1 = 67 * SR;
  var rails = [R.ra * SR, R.rb * SR];
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function put(x, y, c) { B.set(x, y, c[0] | 0, c[1] | 0, c[2] | 0); }
  // حافة الحصى غير منتظمة وتتلاشى بالطرفين
  function inBallast(x, y) {
    var wx = x / SR, wy = y / SR, n = vn(wx / 3, wy / 3, 501) * 2.4 + vn(wx / 9, wy / 9, 502) * 1.6;
    if (wx < R.x0 + n - 1 || wx > R.x1 - n + 1) return false;
    var e = Math.min(wy - R.y0, R.y1 - wy); return e > n * 1.5 - 2;
  }
  function sleeper(y) { // رقم الفلنكة وبدايتها
    var n = Math.floor(y / P), off = Math.round((h2(n, 7, 503) - 0.5) * 2), top = n * P + 4 + off;
    return { n: n, top: top, in: y >= top && y < top + SLH, row: y - top };
  }
  for (gy = gy0; gy < gy1; gy++) for (gx = gx0; gx < gx1; gx++) {
    if (!inBallast(gx, gy)) continue;
    var wx = gx / SR, wy = gy / SR;
    // ---- الحصى: حجارة 2-3 بكسل بألوان رمادي/بني ----
    var cx = Math.floor(gx / 3), cy = Math.floor(gy / 3), hs = h2(cx, cy, 504), lx = gx - cx * 3, ly = gy - cy * 3;
    var stone = [[128, 122, 114], [146, 138, 126], [108, 102, 96], [160, 150, 134], [130, 116, 100]][Math.floor(hs * 5)];
    var c = mix(stone, [70, 64, 58], (lx == 0 || ly == 2) ? 0.55 : 0); // فواصل داكنة بين الحجارة
    if (lx == 2 && ly == 0) c = mix(c, [176, 168, 154], 0.5);           // لمعة من اليمين
    var dirt = vn(wx / 6, wy / 6, 505); if (dirt > 0.62) c = mix(c, [92, 78, 58], (dirt - 0.62) * 1.6);
    // ---- الفلنكات ----
    var s = sleeper(gy), sw = h2(s.n, 1, 506);
    var sx0 = slx0 + Math.round((h2(s.n, 2, 507) - 0.5) * 4), sx1 = slx1 + Math.round((h2(s.n, 3, 508) - 0.5) * 4);
    var missing = sw < 0.06, rot = sw > 0.9;
    if (s.in && gx >= sx0 && gx <= sx1) {
      if (missing) c = mix(c, [64, 54, 44], 0.35); // أثر فلنكة ناقصة
      else {
        var wood = mix([112, 78, 50], [92, 72, 56], h2(s.n, 4, 509)); // خشب قديم رمادي
        var grain = (s.row == 2 || s.row == 4) && h2(gx >> 2, s.n, 510) < 0.7;
        c = wood;
        if (grain) c = mix(c, [70, 52, 38], 0.35);
        if (s.row == 0) c = mix(c, [150, 126, 98], 0.35);          // الحافة العلوية
        if (s.row == SLH - 1) c = mix(c, [52, 40, 30], 0.55);      // الحافة السفلية
        if (gx == sx0) c = mix(c, [44, 34, 26], 0.5);
        if (gx == sx1) c = mix(c, [160, 136, 104], 0.3);
        if (rot && h2(gx >> 1, gy >> 1, 511) < 0.35) c = mix(c, [58, 50, 36], 0.6);      // خشب متآكل
        if (h2(s.n, 5, 512) < 0.3 && s.row == 3 && Math.abs(gx - (sx0 + sx1) / 2 + (h2(s.n, 6, 513) - 0.5) * 30) < 9) c = [46, 36, 28]; // شق
      }
    } else if (s.row == SLH && gx >= sx0 - 1 && gx <= sx1 && !missing) c = mix(c, [40, 36, 40], 0.4); // ظل الفلنكة
    // ---- ألواح التثبيت + المسامير ----
    var onRail = -1, k;
    for (k = 0; k < 2; k++) if (gx >= rails[k] - 1 && gx < rails[k] + 4) onRail = gx - rails[k];
    for (k = 0; k < 2; k++) if (s.in && !missing && gx >= rails[k] - 4 && gx < rails[k] + 7 && s.row >= 1 && s.row <= 5) {
      c = [74, 66, 62]; if (s.row == 1) c = [104, 94, 88];
      if ((gx == rails[k] - 3 || gx == rails[k] + 5) && s.row == 3) c = [40, 36, 36];
      if (h2(gx, gy, 514) < 0.3) c = mix(c, [130, 70, 40], 0.4);
    }
    // ---- القضبان (0..3 بكسل): ظل يسار، جسم صدئ، سطح أفتح من اليمين ----
    if (onRail >= 0) {
      var rust = vn(wx / 4, wy / 2, 515);
      var RC = [[52, 38, 32], [118, 66, 40], [150, 96, 62], [176, 138, 110]][onRail] || [52, 38, 32];
      if (onRail == -1) RC = [52, 38, 32];
      c = mix(RC, [96, 54, 34], rust > 0.6 ? (rust - 0.6) * 1.5 : 0);
    } else for (k = 0; k < 2; k++) if (gx == rails[k] - 2 || gx == rails[k] - 3) c = mix(c, [30, 28, 34], gx == rails[k] - 2 ? 0.45 : 0.25); // ظل القضيب لليسار
    // ---- أعشاب نابتة بين الحجارة ----
    if (!win && onRail < 0) {
      var gd = 0.07 + vn(wx / 14, wy / 14, 516) * 0.22 + (wy / R.y1) * 0.06;
      var tx = Math.floor(gx / 5), ty = Math.floor(gy / 6), th = h2(tx, ty, 517);
      if (th < gd && !(s.in && !missing && gx >= sx0 && gx <= sx1)) {
        var bx = tx * 5 + 2, by = ty * 6 + 5, dx = gx - bx, dy = by - gy;
        if (dy >= 0 && dy < 5 && Math.abs(dx) <= 2 && (dx == 0 || (Math.abs(dx) == 1 && dy < 3) || (Math.abs(dx) == 2 && dy < 2 && h2(tx, ty, 518) < 0.5))) {
          var G = sea == 2 ? [[150, 118, 52], [184, 150, 70]] : [[64, 116, 44], [104, 156, 62]];
          c = dy > 2 ? G[1] : G[0];
          if (sea == 0 && dy == 4 && dx == 0 && h2(tx, ty, 519) < 0.15) c = [236, 226, 120]; // زهرة صغيرة
        }
      }
    }
    // ---- الثلج ----
    if (win) {
      var sn = vn(wx / 5, wy / 5, 522);
      if (onRail >= 0) { if (onRail >= 2) c = mix(c, [236, 240, 246], 0.6); }
      else if (sn > 0.25 || (s.in && !missing)) c = mix([226, 232, 242], [204, 212, 226], h2(gx, gy, 523) * 0.6);
    }
    put(gx, gy, c);
  }
  // ---- مصدّات حديد بالطرفين ----
  [[R.y0 + 6, 1], [R.y1 - 8, -1]].forEach(function (q) {
    var by = Math.round(q[0] * SR); if (by < gy0 - 12 || by > gy1 + 12) return;
    var x, y, xa = rails[0] - 4, xb = rails[1] + 8;
    for (y = by - 5; y <= by + 2; y++) for (x = xa; x <= xb; x++) {
      var c2 = y == by - 5 ? [220, 196, 150] : (y == by + 2 ? [48, 30, 26] : ((Math.floor((x - xa) / 6) % 2) ? [196, 186, 170] : [150, 52, 40]));
      if (h2(x, y, 524) < 0.18) c2 = mix(c2, [110, 64, 42], 0.6); // صدأ
      put(x, y, c2);
    }
    for (y = by + 3; y <= by + 6; y++) for (x = xa + 1; x <= xb + 1; x++) B.shade(x - 3, y, 0.25); // ظل
    [xa + 1, xb - 2].forEach(function (px) { for (y = by + 3; y <= by + 8; y++) { put(px, y, [70, 60, 56]); put(px + 1, y, [110, 100, 94]); } });
  });
}
(function () { // نسجّل السكة قطعًا حسب صفوف قطع الشوارع
  for (var y = Math.floor((RAIL.y0 - 4) / CK) * CK; y < RAIL.y1 + 4; y += CK) {
    var f = { x0: RAIL.x0 - 4, y0: Math.max(RAIL.y0 - 4, y), x1: RAIL.x1 + 4, y1: Math.min(RAIL.y1 + 4, y + CK), z: 0 };
    f.f = (function (a, b) { return function (B) { railPx(B, a, b); }; })(f.y0, f.y1);
    SFEAT.push(f);
    for (var cx = Math.floor(f.x0 / CK); cx <= Math.floor(f.x1 / CK); cx++) {
      var key = cx + "," + Math.floor(y / CK); STHAS[key] = 1; (SFIDX[key] = SFIDX[key] || []).push(f);
      SFIDX[key].sort(function (a, b) { return a.z - b.z; });
    }
  }
})();

// ======================================================================
// ---- أثاث الساحات بدقة بكسل أعلى (البكسل = وحدة عالم، ضعف الدقة القديمة) ----
//   كل عنصر يُرسم مرة لكل فصل في صورة صغيرة، ثم: حدود بكسلية داكنة تلقائية،
//   وثلج على الأسطح العلوية في الشتاء. يُخبز داخل طبقة الشوارع (حادّ بدون تنعيم).
//   YS = الحجم القديم بالبكسل الفني (للتموضع فقط) — الصورة الجديدة ضعفه.
// ======================================================================
function px1(g, x, y, c) { g.fillStyle = c; g.fillRect(x, y, 1, 1); }
function hl(g, x0, x1, y, c) { rr(g, x0, y, x1 - x0 + 1, 1, c); }
function vl(g, x, y0, y1, c) { rr(g, x, y0, 1, y1 - y0 + 1, c); }
// لوح خشب أفقي بعروق
function yardWash(g) { // حبل غسيل: 6 أماكن، الملابس حسب LNDRY (فاضي افتراضيًا)
  PXB(g, "yardLine", "0"); // العمودان والحبل
  (LNDRY || []).forEach(function (it, i) {
    if (!it) return;
    var x = 5 + Math.round(i * 8.4), col = it.col || "#d84a5a", d = shade(col, -0.25), ty = 3;
    PXB(g, "YD2", "4", x, ty); // ملاقط
    ty++;
    if (it.type == "pants") { rr(g, x, ty, 7, 3, col); rr(g, x, ty + 3, 3, 8, col); rr(g, x + 4, ty + 3, 3, 8, col); vl(g, x + 2, ty + 3, ty + 10, d); vl(g, x + 6, ty + 3, ty + 10, d); }
    else if (it.type == "towel") { rr(g, x, ty, 7, 10, col); hl(g, x, x + 6, ty + 8, d); hl(g, x, x + 6, ty + 9, "#ffffff"); vl(g, x + 6, ty, ty + 9, d); }
    else if (it.type == "sock") { rr(g, x + 2, ty, 2, 6, col); rr(g, x + 2, ty + 5, 4, 2, col); px1(g, x + 2, ty, d); }
    else if (it.type == "under") { rr(g, x, ty, 7, 2, col); rr(g, x, ty + 2, 3, 3, col); rr(g, x + 4, ty + 2, 3, 3, col); hl(g, x, x + 6, ty, d); }
    else if (it.type == "scarf") { rr(g, x + 2, ty, 3, 12, col); hl(g, x + 2, x + 4, ty + 3, d); hl(g, x + 2, x + 4, ty + 7, d); px1(g, x + 2, ty + 12, d); px1(g, x + 4, ty + 12, d); }
    else if (it.type == "dress") { rr(g, x + 1, ty, 5, 4, col); rr(g, x, ty + 4, 7, 4, col); rr(g, x - 1, ty + 8, 9, 4, col); vl(g, x + 6, ty + 4, ty + 11, d); }
    else { rr(g, x - 1, ty, 9, 3, col); rr(g, x + 1, ty + 2, 5, 8, col); vl(g, x + 5, ty + 2, ty + 9, d); hl(g, x + 1, x + 5, ty + 9, d); px1(g, x + 3, ty, d); }
  });
}
var PSPR = {}, LNDRY = null; // LNDRY: ملابس حبل الغسيل وقت رسمه
// صورة العنصر لفصل معيّن: رسم + ثلج على الأسطح (الشتاء) + حدود بكسلية داكنة
function propSprite(name, sea, L) {
  var key = name + ":" + sea + ":" + (L || 0);
  if (PSPR[key]) return PSPR[key];
  if (name != "laundry") { var c0 = propCanvas(name, sea, L); return (PSPR[key] = { w: c0.width, h: c0.height, d: c0.getContext("2d").getImageData(0, 0, c0.width, c0.height).data }); }
  var sz = YS[name], w = sz[0] * 2, h = sz[1] * 2, P = 1; // حبل الغسيل: ملابسه تتغير، فيُحدَّد ويُثلَّج هنا
  var cv = mk(w + 2 * P, h + 2 * P), g = cv.getContext("2d");
  g.translate(P, P); yardWash(g); g.setTransform(1, 0, 0, 1, 0, 0);
  var W = cv.width, H = cv.height, im = g.getImageData(0, 0, W, H), D = im.data, x, y, p;
  for (p = 3; p < D.length; p += 4) D[p] = D[p] > 40 ? 255 : 0;  // بدون شفافية جزئية: بكسلات حادة
  function A(x, y) { return x >= 0 && y >= 0 && x < W && y < H && D[(y * W + x) * 4 + 3] > 0; }
  if (sea == 3) { // ثلج على الأسطح العلوية
    var cap = new Uint8Array(W * H);
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) if (A(x, y) && !A(x, y - 1) && A(x, y + 1) && A(x - 1, y) + A(x + 1, y) + A(x - 1, y + 1) + A(x + 1, y + 1) >= 3) { cap[y * W + x] = 2; if (A(x, y + 1) && (x * 7 + y * 3) % 5 != 0) cap[(y + 1) * W + x] = 1; }
    for (p = 0; p < W * H; p++) if (cap[p]) { var q = p * 4, s = cap[p] == 2 ? 238 : 214; D[q] = s - 6; D[q + 1] = s - 2; D[q + 2] = s + 10; }
  }
  var out = new Uint8ClampedArray(D);
  for (y = 0; y < H; y++) for (x = 0; x < W; x++) if (!A(x, y)) {
    var best = null, bl = 999;
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { if (A(x + d[0], y + d[1])) { var q = ((y + d[1]) * W + x + d[0]) * 4, l = D[q] + D[q + 1] + D[q + 2]; if (l < bl) { bl = l; best = q; } } });
    if (best != null) { var o = (y * W + x) * 4; out[o] = D[best] * 0.32 + 10; out[o + 1] = D[best + 1] * 0.3 + 8; out[o + 2] = D[best + 2] * 0.34 + 12; out[o + 3] = 255; }
  }
  return (PSPR[key] = { w: W, h: H, d: out });
}
// ---- أثاث الساحات كأجسام حقيقية ----
//   بكسل العنصر = نصف وحدة عالم (نفس كثافة بكسلات الشارع)، فالحجم بالعالم = YS بالوحدات (الوحدة = 20 سم).
//   لكل عنصر: hitbox (ما ينمشى فيه ولا فوقه) + أماكن جلوس (seats) لو فيه كراسي.
var PPX = 0.5; // وحدة عالم لكل بكسل عنصر
var PNAME = { crates: "صناديق خشب", flowers: "حوض زهور", bench: "مقعد خشبي", chairs: "كرسيان من البلاستيك", mint: "نعناع في أصيص", laundry: "حبل غسيل",
  table: "طاولة وكرسيان", birdcage: "قفص عصافير", roses: "شجيرة ورد", gravel: "حصى", cart: "عربة خضار", posters: "لوحة إعلانات", hoop: "سلة كرة",
  swing: "أرجوحة", barrels: "براميل", basil: "ريحان في أصص", bike: "دراجة قديمة", coal: "أكياس فحم", lamp: "مصباح الساحة", fence: "سياج أبيض" };
// عمق القاعدة (hitbox) بالبكسل من أسفل الصورة، 0 = يمشى فوقه (مسطح)
var PFOOT = { crates: 8, flowers: 6, bench: 7, chairs: 8, mint: 5, laundry: 3, table: 12, birdcage: 4, roses: 9, gravel: 0, cart: 10, posters: 4, hoop: 4,
  swing: 8, barrels: 10, basil: 5, bike: 6, coal: 8, lamp: 4, fence: 3 };
// أماكن الجلوس: [x بكسل، اتجاه النظر]
var PSEAT = { bench: [[9, "S"], [18, "S"], [27, "S"]], chairs: [[7.5, "S"], [24.5, "S"]], table: [[4.5, "E"], [31.5, "W"]], swing: [[13.5, "S"], [32, "S"]] };
var PROPS = [], PCAN = {};
function propCanvas(name, sea, L) {
  var key = name + ":" + sea + ":" + (L || 0), sp, c; if (PCAN[key]) return PCAN[key]; if (!YS[name]) return null; if (name != "laundry") return (PCAN[key] = PXF("propCanvas", key));
  sp = propSprite(name, sea, L); c = mk(sp.w, sp.h); c.getContext("2d").putImageData(new ImageData(sp.d, sp.w, sp.h), 0, 0); return (PCAN[key] = c);
}
// حبل الغسيل يُرسم حسب الملابس المعلّقة عليه (pr.slots)
function laundryCanvas(pr) {
  var sig = (pr.slots || []).map(function (it) { return it ? (it.type || "shirt") + (it.col || "") : "-"; }).join(",");
  LNDRY = (pr.slots || []).map(function (it) { return it && (typeof PK != "undefined" && PK[it.key] && PK[it.key].cloth) ? PK[it.key].cloth : (it ? { type: "shirt" } : null); });
  var c = propCanvas("laundry", season, sig == "-,-,-,-,-,-" ? 0 : "L" + sig);
  LNDRY = null; return c;
}
function drawProp(pr) {
  if (pr.ghost) return;
  var c = pr.name == "laundry" ? laundryCanvas(pr) : propCanvas(pr.name, season, pr.L);
  var sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
  ctx.drawImage(c, pr.x - PPX, pr.y - PPX, c.width * PPX, c.height * PPX);
  ctx.imageSmoothingEnabled = sm;
  if (showReds && pr.hit) { ctx.strokeStyle = "rgba(255,40,40,0.9)"; ctx.lineWidth = 0.4; ctx.strokeRect(pr.hit[0], pr.hit[1], pr.hit[2], pr.hit[3]); }
}
// ظل العنصر على الأرض (يُخبز في طبقة الشارع)، والعنصر نفسه يُرسم مع الأجسام حسب العمق
function propPaint(B, name, wx, wy, L) {
  var sp = propSprite(name, season, L), gx0 = Math.round(wx * SR) - 1, gy0 = Math.round(wy * SR) - 1, x, y, d = sp.d;
  if (!PFOOT[name]) { for (y = 0; y < sp.h; y++) for (x = 0; x < sp.w; x++) { var p = (y * sp.w + x) * 4; if (d[p + 3]) B.set(gx0 + x, gy0 + y, d[p], d[p + 1], d[p + 2]); } return; }
  for (y = 0; y < sp.h; y++) for (x = 0; x < sp.w; x++) if (d[(y * sp.w + x) * 4 + 3] && y > sp.h * 0.4) B.shade(gx0 + x - 3, gy0 + y + 1, 0.3);
}
// مكان العنصر قدام البيت (بالوحدات): t = إزاحة بالخانات على طول الواجهة، n = كم خانة بعيد عن الجدار
function propPosW(b, name, t, n, L) {
  var sz = YS[name], w = name == "fence" ? (L || 20) : sz[0], h = sz[1], m0 = b.main[0], m1 = b.main[b.main.length - 1];
  var cx = (b.c + (m0.x + m1.x) / 2 + 0.5) * CS, cy = (b.r + (m0.y + m1.y) / 2 + 0.5) * CS, g = 3 + Math.min(n, 1) * 6;
  if (b.face == "S") return [Math.round(cx + t * CS - w / 2), b.y + b.ph + g, w, h];
  if (b.face == "N") return [Math.round(cx - t * CS - w / 2), b.y - g - h, w, h];
  if (b.face == "E") return [b.x + b.pw + g, Math.round(cy + t * CS - h / 2), w, h];
  return [b.x - g - w, Math.round(cy + t * CS - h / 2), w, h];
}
function propFree(x, y, w, h) { // ما يغطي ممر الباب ولا الشارع ولا المباني ولا الأشجار
  for (var yy = y - 2; yy <= y + h + 2; yy += 2) for (var xx = x - 2; xx <= x + w + 2; xx += 2) {
    var c = Math.floor(xx / CS), r = Math.floor(yy / CS); if (!inB(c, r)) return false;
    var i = ix(c, r); if (pathG[i] || roadId[i] || bgrid[i] || blockG[i]) return false;
  }
  for (var k = 0; k < PROPS.length; k++) { var q = PROPS[k]; if (x < q.x + q.w + 3 && x + w + 3 > q.x && y < q.y + q.h + 3 && y + h + 3 > q.y) return false; }
  return true;
}
// يدور على مكان حول البيت كله (الجانبين ثم الخلف) لو ما في مكان قدامه
function propAround(b, nm, L, t0) {
  var sz = YS[nm], w = nm == "fence" ? (L || 20) : sz[0], h = sz[1], gs = [3, 8, 14], sides = { S: ["S", "E", "W", "N"], N: ["N", "W", "E", "S"], E: ["E", "S", "N", "W"], W: ["W", "N", "S", "E"] }[b.face];
  var bias = (t0 || 0) >= 0 ? 1 : -1, gi, si, k;
  for (si = 0; si < 4; si++) for (gi = 0; gi < gs.length; gi++) {
    var sd = sides[si], g = gs[gi], horiz = sd == "S" || sd == "N", len = horiz ? b.pw : b.ph, steps = Math.ceil(len / 4) + 4;
    for (k = 0; k <= steps * 2; k++) {
      var off = (k % 2 ? -1 : 1) * Math.ceil(k / 2) * 4 * bias, x, y;
      if (horiz) { x = Math.round(b.x + b.pw / 2 + off - w / 2); y = sd == "S" ? b.y + b.ph + g : b.y - g - h; }
      else { y = Math.round(b.y + b.ph / 2 + off - h / 2); x = sd == "E" ? b.x + b.pw + g : b.x - g - w; }
      if (propFree(x, y, w, h)) return [x, y, w, h];
    }
  }
  return null;
}
var YLAMPS = [], PBLK = new Uint8Array(N); // PBLK: خانات تحت الأثاث (ممنوعة على مسارات السكان فقط)
(function () { // تسجيل أثاث الساحات
  BD.forEach(function (b) {
    (b.yd || []).forEach(function (d) {
      if (!YS[d[0]]) return;
      var nm = d[0], p = null, tries = [0, 1, -1, 2, -2, 3, -3, 4, -4], k, nn;
      for (nn = d[2]; nn <= d[2] + 1 && !p; nn++) for (k = 0; k < tries.length && !p; k++) {
        var q = propPosW(b, nm, d[1] + tries[k] * 0.6, nn, d[3]);
        if (propFree(q[0], q[1], q[2], q[3])) p = q;
      }
      if (!p) p = propAround(b, nm, d[3], d[1]); // الساحة الأمامية ضيقة: جنب البيت أو وراه
      if (!p) { warns.push("no room for prop " + nm + " @" + b.id); return; }
      var wx = p[0], wy = p[1], w = p[2], h = p[3], ft = PFOOT[nm] * PPX;
      var pr = { name: nm, L: d[3], b: b, x: wx, y: wy, w: w, h: h, by: wy + h, x0: wx - 1, y0: wy - 1, x1: wx + w + 1, y1: wy + h + 1, n: PNAME[nm] || nm };
      if (ft) pr.hit = [wx + 0.5, wy + h - ft, w - 1, ft];
      if (PSEAT[nm]) pr.seats = PSEAT[nm].map(function (q2) { return { x: wx + q2[0] * PPX, y: wy + h - 1, face: q2[1], pr: pr, who: null }; });
      if (nm == "laundry") pr.slots = [null, null, null, null, null, null];
      if (nm == "lamp") YLAMPS.push({ x: wx + w / 2, y: wy + h, hy: wy + 2.5, yard: 1 });
      PROPS.push(pr);
      // الخانات اللي تحت القاعدة ممنوعة على مسارات السكان
      if (pr.hit) for (var yy = pr.hit[1]; yy < pr.hit[1] + pr.hit[3]; yy += 2) for (var xx = pr.hit[0]; xx < pr.hit[0] + pr.hit[2]; xx += 2) { var c = Math.floor(xx / CS), r = Math.floor(yy / CS); if (inB(c, r) && Math.abs((c + 0.5) * CS - xx) < 3 && Math.abs((r + 0.5) * CS - yy) < 3) PBLK[ix(c, r)] = 1; }
      var f = { x0: wx - 2, y0: wy - 2, x1: wx + w + 4, y1: wy + h + 4, z: 8, f: (function (nm2, x, y, L) { return function (B) { propPaint(B, nm2, x, y, L); }; })(nm, wx, wy, d[3]) };
      SFEAT.push(f);
      for (var cy = Math.floor(f.y0 / CK); cy <= Math.floor(f.y1 / CK); cy++) for (var cx = Math.floor(f.x0 / CK); cx <= Math.floor(f.x1 / CK); cx++) { var key = cx + "," + cy; STHAS[key] = 1; (SFIDX[key] = SFIDX[key] || []).push(f); }
    });
  });
  Object.keys(SFIDX).forEach(function (k) { SFIDX[k].sort(function (a, b) { return a.z - b.z; }); });
})();
// موقف الحافلة رقم 9: رسمه غرض مستقل (bs9back/bs9front)، وهنا مقعده وحواجزه ومعلومات لوحته فقط (ghost: لا يُرسم)
(function () {
  var bs = { name: "busstop", ghost: 1, x: 1090, y: 74, w: 44, h: 26, by: 99, x0: 1088, y0: 72, x1: 1136, y1: 104, n: "موقف الحافلة رقم 9", sitN: "مقعد موقف الحافلة", hit: [1090, 91, 44, 1.5],
    info: ["آخر محطة للحافلة رقم 9، وسائقها تونده أديبايو.", "تربط المدينة بالعاصمة كاليدور.", "أول حافلة 05:30، وآخر حافلة 23:00.", "18:30 عودة العمال من كاليدور.", "اقترب من المقعد ليظهر زر الجلوس."] };
  bs.seats = [1100, 1106, 1112].map(function (x) { return { x: x, y: 98, face: "S", pr: bs, who: null }; });
  PROPS.push(bs);
  // حدود التصادم: [الاسم، x، y، العرض، العمق، العنوان، المعلومات] بوحدات العالم عند قاعدة كل جسم
  var gi = ["قوس حديدي صدئ على قاعدتين من الطوب.", "آخر محطة للحافلة رقم 9 عند البوابة."];
  [["busside", 1089.5, 92, 1.5, 9.5, bs.n, bs.info],      // الزجاج الجانبي الغربي مع العمود الأمامي
    ["busside", 1133, 92, 1.5, 9.5, bs.n, bs.info],       // الشرقي مع عموده
    ["busbench", 1094.5, 93, 24, 4, bs.n, bs.info],       // المقعد الخشبي
    ["buspole", 1084, 99.5, 2, 1.5, bs.n, bs.info],       // عمود لافتة الرقم 9
    ["gatebase", 991, 93, 8, 5, "قوس بوابة الصدأ", gi],   // قاعدة الطوب الغربية
    ["gatebase", 1071, 93, 8, 5, "قوس بوابة الصدأ", gi]   // قاعدة الطوب الشرقية
  ].forEach(function (q) { PROPS.push({ name: q[0], ghost: 1, x: q[1], y: q[2], w: q[3], h: q[4], by: q[2] + q[4], x0: q[1], y0: q[2], x1: q[1] + q[3], y1: q[2] + q[4], n: q[5], info: q[6], hit: [q[1], q[2], q[3], q[4]] }); });
})();
// هل النقطة داخل hitbox عنصر؟
function propBlock(x, y) {
  for (var i = 0; i < PROPS.length; i++) { var h = PROPS[i].hit; if (h && x > h[0] - 1.5 && x < h[0] + h[2] + 1.5 && y > h[1] - 0.5 && y < h[1] + h[3] + 1) return PROPS[i]; }
  return null;
}
function propAt(x, y) {
  for (var i = PROPS.length - 1; i >= 0; i--) { var p = PROPS[i]; if (x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h) return p; }
  return null;
}

// أرضية الملعب: حصى بأحجام وألوان، بقع عشب، تراب مكشوف أمام المرمى
function pxField(x, y, wx, wy, gx, gy, cl, sea) {
  var bx = Math.floor(gx / 3), by = Math.floor(gy / 3), hp = h2(bx, by, 81), lx = gx - bx * 3, ly = gy - by * 3;
  var big = vn(wx / 30, wy / 30, 82), n = h2(gx, gy, 83);
  var v = (big - 0.5) * 16 + (n - 0.5) * 10;
  CR = 178 + v; CG = 166 + v; CB = 146 + v;
  // تراب مداس أمام المرمى وفي الوسط
  var dgx = (wx - GOAL.x) / 26, dgy = (wy - GOAL.y - 10) / 16, wear = Math.max(0, 1 - Math.sqrt(dgx * dgx + dgy * dgy));
  var dcx = (wx - FIELD.x - FIELD.w * 0.45) / 50, dcy = (wy - FIELD.y - FIELD.h * 0.55) / 30; wear = Math.max(wear, 0.7 * Math.max(0, 1 - Math.sqrt(dcx * dcx + dcy * dcy)));
  if (wear * 1.2 > vn(wx / 6, wy / 6, 84) + 0.15) { CR = 162 + v * 0.6; CG = 144 + v * 0.6; CB = 124 + v * 0.5; }
  // حصى: حجارة صغيرة 2×2 بضوء وظل
  if (hp < 0.2 && lx < 2 && ly < 2) {
    var pc = h2(bx, by, 85), pr = pc < 0.33 ? [204, 196, 182] : (pc < 0.66 ? [150, 140, 132] : [176, 150, 128]);
    CR = pr[0]; CG = pr[1]; CB = pr[2];
    if (lx == 0 && ly == 0) { CR += 22; CG += 22; CB += 20; } else if (lx == 1 && ly == 1) { CR -= 30; CG -= 30; CB -= 26; }
  } else if (hp > 0.97) { CR -= 34; CG -= 34; CB -= 30; }
  // العشب: أكثر عند الأطراف وأقل في المداس
  var e = Math.min(wx - FIELD.x, wy - FIELD.y, FIELD.x + FIELD.w - wx, FIELD.y + FIELD.h - wy);
  var gr = vn(wx / 9, wy / 9, 86) * 0.7 + vn(wx / 2.5, wy / 2.5, 87) * 0.3 + Math.max(0, (14 - e) / 14) * 0.45 - wear * 0.6;
  if (gr > 0.64 && sea != 3) {
    var G = [[[76, 112, 56], [104, 146, 66], [142, 176, 84]], [[62, 98, 48], [88, 128, 58], [124, 160, 74]], [[132, 122, 58], [164, 148, 70], [196, 176, 96]]][sea];
    var gi = h2(gx, Math.floor(gy / 2), 88), tone = gi < 0.3 ? 0 : (gi < 0.8 ? 1 : 2);
    if (gr < 0.7 && n < 0.5) tone = 0;
    CR = G[tone][0]; CG = G[tone][1]; CB = G[tone][2];
  }
  // الربيع: برك صغيرة
  if (sea == 0 && vn(wx / 12, wy / 12, 89) > 0.78 && wear > 0.1) { CR = 96; CG = 108; CB = 126; if (n < 0.05) { CR = 186; CG = 196; CB = 210; } }
  // الشتاء: ثلج يغطي الأغلب والحصى يطل منه
  if (sea == 3) {
    var cov = vn(wx / 10, wy / 10, 92) * 0.65 + vn(wx / 3, wy / 3, 93) * 0.35 - wear * 0.25;
    if (cov > 0.32) { var sw = 230 + (n - 0.5) * 8; if (cov < 0.38) sw -= 24; CR = sw - 6; CG = sw - 2; CB = sw + 8; }
    else { CR *= 0.82; CG *= 0.82; CB *= 0.88; }
  }
}
// خطوط الطباشير الباهتة أمام المرمى
function fieldLinesPx(B) {
  function chalk(gx, gy) { if (B.cls(gx, gy) != 4 || h2(gx, gy, 95) < 0.3 || vn(gx / 7, gy / 7, 96) < 0.3) return; B.set(gx, gy, B.win ? 200 : 228, B.win ? 206 : 224, B.win ? 220 : 210); }
  var x0 = Math.round((GOAL.x - 32) * SR), x1 = Math.round((GOAL.x + 32) * SR), y0 = Math.round(GOAL.y * SR), y1 = Math.round((GOAL.y + 24) * SR), gx, gy;
  for (gx = x0 - 30; gx <= x1 + 30; gx++) { chalk(gx, y0); chalk(gx, y0 + 1); }
  for (gy = y0; gy <= y1; gy++) { chalk(x0, gy); chalk(x0 + 1, gy); chalk(x1, gy); chalk(x1 - 1, gy); }
  for (gx = x0; gx <= x1; gx++) { chalk(gx, y1); chalk(gx, y1 - 1); }
  var cx = GOAL.x * SR, cy = (GOAL.y + 34) * SR; // نقطة الجزاء
  for (gy = -2; gy <= 1; gy++) for (gx = -2; gx <= 1; gx++) if (gx * gx + gy * gy < 4) chalk(cx + gx, cy + gy);
}
// المرمى الحديدي بلا شباك (ارتفاعه 12 وحدة، عمقه للخلف = لأعلى الشاشة)
function goalPx(B) {
  var lx = Math.round((GOAL.x - GOAL.hw) * SR), rx = Math.round((GOAL.x + GOAL.hw) * SR), by = Math.round(GOAL.y * SR), H = 24, i, y, x;
  var W0 = [236, 232, 222], W1 = [196, 190, 180], W2 = [140, 132, 128], RU = [150, 92, 60], RD = [110, 62, 44];
  function px(x, y, c) { B.set(x, y, c[0], c[1], c[2]); }
  function paint(x, y, c) { var r = h2(x, y, 97); px(x, y, r < 0.12 ? RU : (r < 0.17 ? RD : c)); }
  // الظل على الأرض (الضوء من أعلى اليسار)
  for (i = 0; i < 18; i++) { B.shade(lx - 2 - i, by + Math.floor(i * 0.5), 0.28); B.shade(rx - 2 - i, by + Math.floor(i * 0.5), 0.28); }
  for (x = lx - 19; x <= rx - 18; x++) { B.shade(x, by + 9, 0.28); B.shade(x, by + 8, 0.28); }
  // الإطار الخلفي على الأرض (بدون شبكة)
  var bb = by - 12;
  for (x = lx + 1; x <= rx - 1; x++) { px(x, bb, [150, 146, 140]); px(x, bb + 1, [104, 98, 96]); }
  for (y = bb; y <= by; y++) { px(lx + 2, y, [134, 128, 124]); px(rx - 2, y, [134, 128, 124]); }
  // دعامات مائلة من أعلى العمودين إلى الخلف
  for (i = 0; i <= 12; i++) { px(lx + 1 + Math.floor(i / 6), by - H + i + 1, W2); px(rx - 1 - Math.floor(i / 6), by - H + i + 1, W2); }
  // العمودان
  for (y = by - H; y <= by; y++) { paint(lx - 2, y, W0); paint(lx - 1, y, W1); paint(lx, y, W2); paint(rx, y, W0); paint(rx + 1, y, W1); paint(rx + 2, y, W2); }
  px(lx - 1, by + 1, [60, 54, 52]); px(lx, by + 1, [60, 54, 52]); px(rx, by + 1, [60, 54, 52]); px(rx + 1, by + 1, [60, 54, 52]);
  // العارضة
  for (x = lx - 2; x <= rx + 2; x++) { paint(x, by - H - 2, W0); paint(x, by - H - 1, W1); paint(x, by - H, W2); }
  // بقايا خيوط شبكة مقطوعة متدلية
  [[lx + 9, 5], [lx + 10, 3], [rx - 12, 6], [rx - 7, 2], [lx + 27, 4]].forEach(function (q) { for (var k = 1; k <= q[1]; k++) px(q[0] + (k > 3 ? 1 : 0), by - H + k, [210, 204, 190]); });
  if (B.win) for (x = lx - 1; x <= rx + 1; x++) px(x, by - H - 2, [240, 244, 250]);
}
// مقعد خشبي للكبار
function benchPx(B, fx, fy) {
  var x, y, P = [[96, 66, 42], [132, 92, 56], [160, 116, 72], [70, 46, 32]], I = [44, 40, 48];
  for (x = 0; x < 34; x++) for (y = 0; y < 4; y++) B.shade(fx - 14 + x - 5, fy + 1 + y, 0.25);
  for (y = 0; y < 6; y++) { B.set(fx - 15, fy - y, I[0], I[1], I[2]); B.set(fx + 15, fy - y, I[0], I[1], I[2]); B.set(fx - 14, fy - y, 70, 66, 76); B.set(fx + 16, fy - y, 70, 66, 76); }
  // ظهر المقعد (لوحان)
  for (x = -16; x <= 17; x++) for (y = 0; y < 3; y++) { var c = y == 0 ? P[2] : (y == 2 ? P[0] : P[1]); B.set(fx + x, fy - 14 + y, c[0], c[1], c[2]); B.set(fx + x, fy - 10 + y, c[0], c[1], c[2]); }
  for (y = -16; y <= -5; y++) { B.set(fx - 13, y + fy, I[0], I[1], I[2]); B.set(fx + 13, y + fy, I[0], I[1], I[2]); }
  // المقعد (ثلاثة ألواح)
  for (x = -17; x <= 18; x++) for (y = 0; y < 6; y++) {
    var c2 = (y % 2 == 0) ? P[2] : P[1]; if (y == 5) c2 = P[3];
    if (h2(fx + x, fy + y, 98) < 0.07) c2 = P[0];
    B.set(fx + x, fy - 7 + y, c2[0], c2[1], c2[2]);
  }
  if (B.win) for (x = -17; x <= 18; x++) { B.set(fx + x, fy - 8, 236, 240, 248); B.set(fx + x, fy - 15, 236, 240, 248); }
}

// ======================================================================
// ---- شجرة الجوز وبيت الشجرة الخشبي (صورة عالية الدقة لكل فصل) ----
// ======================================================================
var WALN = { s: -1, cv: null, ax: 0, ay: 0 };
function bakeWalnut(sea) { return PXF("bakeWalnut", "" + sea); }
function drawWalnut(t) {
  if (WALN.s !== season) { var w = bakeWalnut(season); WALN.cv = w.cv; WALN.ax = w.ax; WALN.ay = w.ay; WALN.s = season; }
  var sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = (scale() * dpr / SR) < 0.95;
  ctx.drawImage(WALN.cv, t.x - WALN.ax / SR, t.y + 6 - WALN.ay / SR, WALN.cv.width / SR, WALN.cv.height / SR);
  ctx.imageSmoothingEnabled = sm;
}

// ---- رسم القطع الظاهرة (مع ميزانية زمنية وحد للذاكرة) ----
//   عند التصغير الشديد نرسم من "نسخة مصغّرة" للمدينة كلها (OVW) بدل القطع — كانت القطع تنحذف وتنخبز كل إطار فتومض.
var STC = {}, STN = 0, STS = -1, STF = true, STT = 0;
var OVR = 0.5, OVW = null, OVD = {}; // OVR = بكسل لكل وحدة عالم بالنسخة المصغّرة
function drawStreets(vx0, vy0, vx1, vy1, s) {
  if (STS !== season) { STC = {}; STN = 0; STS = season; STF = true; OVD = {}; if (OVW) OVW.getContext("2d").clearRect(0, 0, OVW.width, OVW.height); }
  STT++;
  var c0 = Math.floor(vx0 / CK), c1 = Math.floor(vx1 / CK), r0 = Math.floor(vy0 / CK), r1 = Math.floor(vy1 / CK), t0 = Date.now();
  var sm = ctx.imageSmoothingEnabled, cy, cx, key, e;
  if (s * dpr < OVR * 1.6) { // بعيد: النسخة المصغّرة
    if (!OVW) OVW = mk(Math.ceil(WW * OVR), Math.ceil(WH * OVR));
    var og = OVW.getContext("2d"); og.imageSmoothingEnabled = true;
    for (cy = r0; cy <= r1; cy++) for (cx = c0; cx <= c1; cx++) {
      key = cx + "," + cy; if (!STHAS[key] || OVD[key]) continue;
      if (!STF && Date.now() - t0 > 14) continue;
      e = STC[key]; var cvk = e ? e.cv : bakeStreetChunk(cx, cy);
      og.drawImage(cvk, cx * CK * OVR, cy * CK * OVR, CK * OVR, CK * OVR); OVD[key] = 1;
    }
    STF = false;
    ctx.imageSmoothingEnabled = true;
    var x0 = Math.max(0, Math.floor(vx0)), y0 = Math.max(0, Math.floor(vy0)), x1 = Math.min(WW, Math.ceil(vx1)), y1 = Math.min(WH, Math.ceil(vy1));
    if (x1 > x0 && y1 > y0) ctx.drawImage(OVW, x0 * OVR, y0 * OVR, (x1 - x0) * OVR, (y1 - y0) * OVR, x0, y0, x1 - x0, y1 - y0);
    ctx.imageSmoothingEnabled = sm;
    return;
  }
  ctx.imageSmoothingEnabled = (s * dpr / SR) < 0.95;
  for (cy = r0; cy <= r1; cy++) for (cx = c0; cx <= c1; cx++) {
    key = cx + "," + cy; if (!STHAS[key]) continue;
    e = STC[key];
    if (!e) {
      if (!STF && Date.now() - t0 > 12) continue;
      e = STC[key] = { cv: bakeStreetChunk(cx, cy), t: 0 }; STN++;
    }
    e.t = STT;
    ctx.drawImage(e.cv, cx * CK, cy * CK, CK, CK);
  }
  STF = false;
  ctx.imageSmoothingEnabled = sm;
  if (STN > 110) { // نحذف الأبعد استعمالًا (أبدًا الظاهر الحين)
    var ks = Object.keys(STC).filter(function (k) { return STC[k].t < STT; }).sort(function (a, b) { return STC[a].t - STC[b].t; });
    for (var i = 0; i < ks.length && STN > 80; i++) { delete STC[ks[i]]; STN--; }
  }
}

// ---- الأرضية حسب الفصل + الغابة على أطراف المدينة (تتلاشى في الظلام) ----
// تغطي العالم كله + هوامش: يسار/يمين MX، فوق MYT، تحت MYB (وحدات عالم)
var MX = 900, MYT = 520, MYB = 820;
var BW = (WW + 2 * MX) / AR, BH = (WH + MYT + MYB) / AR;
var FOREST = null, BACK = { s: -1, cv: null };
function genForest() {
  var rng = mul(9001), out = [];
  function band(x0, x1, y0, y1, sx, sy) {
    for (var y = y0; y < y1; y += sy) for (var x = x0; x < x1; x += sx) {
      if (rng() < 0.1) continue;
      out.push({ x: x + (rng() - 0.5) * sx * 1.4, y: y + (rng() - 0.5) * sy * 1.2, k: 0.55 + rng() * 0.3 });
    }
  }
  // الغابة تبدأ تحت النهر الشمالي وتوقف قبل النهر الجنوبي، عشان الأفق والنهرين يكملون يمين ويسار
  // تيجان الأشجار ما تدخل على السكة (x<28) ولا على المدينة (x>1988) ولا على النهرين
  band(-MX - 20, -36, 178, RIVER_S - 30, 30, 20);             // الغرب
  band(2048, WW + MX + 20, 178, RIVER_S - 30, 30, 20);        // الشرق
  band(-MX - 20, WW + MX + 20, WH + 130, WH + MYB + 10, 30, 20); // الجنوب (خلف النهر)
  out.sort(function (a, b) { return a.y - b.y; });
  return out;
}
function bakeBack(s) {
  if (!FOREST) FOREST = genForest();
  var cvs = mk(BW, BH), g = cvs.getContext("2d"), i, x;
  function AX(x) { return (x + MX) / AR; }
  function AY(y) { return (y + MYT) / AR; }
  function RW(x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(AX(x)), Math.round(AY(y)), Math.max(1, Math.round(w / AR)), Math.max(1, Math.round(h / AR))); }
  // الأرضية شفافة هنا: العشب يُرسم تحتها بدقة عالية (drawGrass)
  // السماء فوق كاليدور: من الظلام فوق إلى لون الأفق
  var gt = g.createLinearGradient(0, 0, 0, AY(0));
  gt.addColorStop(0, "#1d2a22"); gt.addColorStop(0.45, "#5f7486"); gt.addColorStop(1, "#a9bccd");
  g.fillStyle = gt; g.fillRect(0, 0, BW, AY(0));
  var skyC = ["#a9bccd", "#b9cad8", "#c9d6e1", "#d6e0e8"];
  for (i = 0; i < 4; i++) RW(-MX, i * 12, WW + 2 * MX, 12, skyC[i]);
  function tower(x, th, tw, tc, rng) {
    RW(x, 46 - th, tw, th, tc); RW(x, 46 - th, tw, 2, "#b4cbdb"); RW(x + tw - 2, 46 - th, 2, th, "#6a86a0");
    for (var wy = 46 - th + 6; wy < 42; wy += 8) for (var wx = x + 4; wx < x + tw - 4; wx += 6) if (rng() < 0.5) RW(wx, wy, 2, 4, "rgba(255,240,180,0.9)");
    if (rng() < 0.3) RW(x + tw / 2 - 1, 46 - th - 10, 2, 10, "#8aa2b6");
  }
  // نفس أبراج طبقة الأرض (نفس الأرقام العشوائية) عشان رؤوسها الطويلة تبان فوق حافة الخريطة
  var r1 = mul(4242);
  for (i = 0; i < 30000; i++) { r1(); r1(); r1(); r1(); }
  for (i = 0; i < 1500; i++) { r1(); r1(); }
  for (x = 0; x < WW; x += 14 + Math.floor(r1() * 24)) {
    var th = 16 + Math.floor(r1() * 56), tw = 14 + Math.floor(r1() * 22), tc = r1() < 0.5 ? "#7f9bb3" : "#97afc3";
    tower(x, th, tw, tc, r1);
  }
  // وأبراج إضافية يمين ويسار المدينة (أقصر وأبهت كل ما بعدت)
  var r2 = mul(5151);
  [[-MX, -8], [WW, WW + MX]].forEach(function (seg) {
    for (x = seg[0]; x < seg[1]; x += 14 + Math.floor(r2() * 24)) {
      mulJ(r2, PXB(g, "bakeBack", "0|" + x + "|" + WW + "|" + (seg?.[0] < 0 ? 1 : 0)));
    }
  });
  // النهر الشمالي والجنوبي يمتدون على عرض الخلفية كلها
  RW(-MX, 46, WW + 2 * MX, 34, "#58707e");
  for (i = 0; i < 900; i++) { x = -MX + r2() * (WW + 2 * MX); if (x > -20 && x < WW) continue; RW(x, 50 + r2() * 28, 12 + r2() * 10, 2, "#86a0ae"); }
  // الغابة
  // أشكال الصفصاف التسعة بحالة الفصل (ثلثها دائم الخضرة)، مصغّرة قليلًا ومنعّمة لأنها بعيدة
  var fs0 = ["spring", "summer", "autumn", "bare"][s], fs1 = ["spring", "summer", "kautumn", "kwinter"][s];
  var fa0 = treeAtlas(fs0, 0), fa1 = treeAtlas(fs1, 0);
  if (treeImgOK(fa0)) {
    g.imageSmoothingEnabled = true;
    try { g.imageSmoothingQuality = "high"; } catch (e2) {}
    for (i = 0; i < FOREST.length; i++) {
      var f = FOREST[i], sh = TSH[i % TSH.length], fa = (i % 3 == 0 && treeImgOK(fa1)) ? fa1 : fa0, sc = f.k * 1.15 * TPX / AR;
      g.drawImage(fa, sh.x, sh.y, sh.w, sh.h, AX(f.x) - sh.ax * sc, AY(f.y) - sh.h * sc, sh.w * sc, sh.h * sc);
    }
  }
  // التلاشي في الظلام: بس على أطراف الخلفية البعيدة (مو عند حافة المدينة)
  function fade(x0, y0, x1, y1, fx, fy, tx, ty) {
    var gr = g.createLinearGradient(fx, fy, tx, ty);
    gr.addColorStop(0, "rgba(29,42,34,0)"); gr.addColorStop(0.35, "rgba(29,42,34,0.25)"); gr.addColorStop(0.7, "rgba(29,42,34,0.75)"); gr.addColorStop(1, "rgba(29,42,34,1)");
    g.fillStyle = gr; g.fillRect(x0, y0, x1 - x0, y1 - y0);
  }
  var FD = 520 / AR;
  fade(0, 0, FD, BH, FD, 0, 0, 0);
  fade(BW - FD, 0, BW, BH, BW - FD, 0, BW, 0);
  fade(0, BH - FD, BW, BH, 0, BH - FD, 0, BH);
  fade(0, 0, BW, AY(-260), 0, AY(-260), 0, 0);
  return cvs;
}
// ======================================================================
// ---- الأرض الخارجية (الصور جاهزة في Thornfield/ground — لا يُرسم العشب داخل اللعبة) ----
//   العشب (grass_<فصل>): عشب صافٍ فقط يغطي الأرض كلها، بلا تراب ولا طين ولا جفاف ولا مساحات جرداء
//             (هذه تُضاف لاحقًا طبقات فوق العشب). ويُرسم العشب المقصوص (grass_cut_<فصل>) حيث سجّل قناع القص
//             مرور مقص أو جزازة، ثم يعود فينمو بالوقت.
//   الثلج (snow) بقناع كمية 0..1: يتراكم مع تساقط الثلج والعاصفة الثلجية، ويذوب بالحرارة والشمس
//             فيذوب أولًا في المواضع المشمسة ويبقى في الظل (شمال البيوت وتحت الأشجار). حيث يخف الثلج
//             يُرسم بشفافية 75% فوق الشفرات فيبدو العشب مخلوطًا بالثلج.
//   الصخور الكبيرة والأشجار (OUTDOOR.items والأشجار) فوق كل هذا.
//   البلاطات 256×256 متصلة الحواف بدقة واجهات البيوت والشخصيات (بكسلان لكل وحدة → 128 وحدة)، وتُرسم نقوشًا
//   متكررة بإحداثيات العالم: العشب مستطيل واحد بحجم الشاشة، والثلج يقرر قناعه أين يظهر (انظر drawGrass).
// ======================================================================
function GRZ_gss(a, b, x) { x = (x - a) / (b - a); return x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x); }
// خصائص الأرض الثابتة (تستعملها الأزهار البرية لرطوبة التربة) — نفس الضجيج القديم كي لا تتغير مواضعها
function GRZ_gFeat(wx, wy, s, o) {
  var mud = vn(wx / 11, wy / 11, 610) * 0.65 + vn(wx / 3.5, wy / 3.5, 611) * 0.35;
  o.mud = GRZ_gss(0.78, 0.83, mud);
  o.clov = GRZ_gss(0.66, 0.74, vn(wx / 8, wy / 8, 620));
  o.moss = GRZ_gss(0.70, 0.78, vn(wx / 13, wy / 13, 630));
  o.lush = vn(wx / 20, wy / 20, 650);
  o.snow = 0; o.n16 = vn(wx / 16, wy / 16, 501);
  return o;
}

// ---- الحالة الحية للأرض (تُحفظ مع اللعبة) ----
//   snow : كمية الثلج 0..1 · mx : تقدّم الذوبان 0..1 (0 = ثلج طازج يغطي بالتساوي، 1 = ذاب عن المشمس وبقي في الظل)
//   mw   : رطوبة رقع الطين 0..1 (تحت ~0.42 تتشقق) · cut : قناع القص (كتل 32 وحدة، خلايا وحدتين، وقت القص)
var GL = { snow: 0, mx: 0, mw: 0.6, last: -1, sea: -1, cut: {}, cutN: 0, ok: false };
var GL_REGROW = [7, 9, 18, 60]; // أيام حتى يعود العشب المقصوص لطوله: الربيع أسرع، والشتاء شبه متوقف
var GL_MW0 = [0.7, 0.25, 0.65, 0.8], GL_MWMIN = [0.5, 0, 0.45, 0.6]; // رطوبة الطين في بداية الفصل، وأدنى ما تجف إليه (الصيف وحده يشقق كل الطين)
function glInit(sv) {
  GL.cut = {}; GL.cutN = 0; GL.last = -1; GL.sea = season;
  if (sv && typeof sv.s == "number") {
    GL.snow = sv.s; GL.mx = sv.mx || 0; GL.mw = typeof sv.mw == "number" ? sv.mw : GL_MW0[season];
    (sv.c || []).forEach(function (e) {
      var B = glCutBlock(e[0], e[1], true);
      for (var i = 2; i + 1 < e.length; i += 2) B.t[e[i]] = e[i + 1];
      B.grow = true; B.rev++;
    });
  } else { GL.snow = season == 3 ? 0.9 : 0; GL.mx = 0.3; GL.mw = GL_MW0[season]; }
  GL.ok = true;
}
function glSave() {
  var c = [], now = absMin();
  for (var k in GL.cut) {
    var B = GL.cut[k], e = [B.i, B.j];
    for (var n = 0; n < 256; n++) if (B.t[n] && glCutH(B.t[n], now) < 1) e.push(n, Math.round(B.t[n]));
    if (e.length > 2) c.push(e);
  }
  return { s: Math.round(GL.snow * 1000) / 1000, mx: Math.round(GL.mx * 1000) / 1000, mw: Math.round(GL.mw * 1000) / 1000, c: c };
}
// الزمن: يتقدم بخطوات من 10 دقائق لعبة (يكفي لتخطي الوقت أيضًا)
function glTick() {
  if (!GL.ok) glInit(null);
  var now = absMin();
  if (GL.sea !== season) {
    if (season == 3 && GL.snow < 0.6) { GL.snow = 0.9; GL.mx = 0; } // أول ثلج الشتاء
    GL.sea = season;
  }
  if (GL.last < 0 || now < GL.last || now - GL.last > 4320) { GL.last = now; return; } // قفزة تاريخ كبيرة (ضبط الوقت من القائمة): لا تُحاكى
  var left = now - GL.last; if (left < 1) return;
  GL.last = now;
  var T = tempOut(), sun = (1 - nightAmt()) * (1 - 0.7 * wxOC()) * (1 - 0.6 * wxIs("fog"));
  var fall = 0.004 * wxIs("snow") + 0.012 * wxIs("blizzard");          // تساقط الثلج لكل دقيقة
  var rain = 0.9 * wxIs("thunder") + 0.45 * wxIs("drizzle") + 0.35 * wxIs("hail");
  var melt = (T > 0 ? T * 0.00025 : 0) + (T > -4 ? sun * 0.0001 : 0) + rain * 0.003; // الحرارة + الشمس + المطر
  while (left > 0) {
    var dm = Math.min(10, left); left -= dm;
    if (fall > 0) { GL.snow = Math.min(1, GL.snow + fall * dm); GL.mx = Math.max(0, GL.mx - fall * dm * 4); }
    if (GL.snow > 0 && melt > 0) {
      var m = Math.min(GL.snow, melt * dm);
      GL.snow -= m; GL.mx = Math.min(1, GL.mx + m * 3);
      GL.mw = Math.min(1, GL.mw + m * 0.8);                                   // ماء الذوبان يرطّب الطين
    }
    if (GL.snow <= 0.001) { GL.snow = 0; GL.mx = 0; }
    GL.mw = Math.min(1, GL.mw + rain * 0.006 * dm);
    if (T > 0 && rain <= 0 && GL.mw > GL_MWMIN[season]) GL.mw = Math.max(GL_MWMIN[season], GL.mw - dm * T * 0.000013 * (0.4 + sun) * (GL.snow > 0.3 ? 0.2 : 1)); // يجف بالحرارة والشمس حتى رطوبة التربة في الفصل
  }
  // العشب المقصوص الذي اكتمل نموه
  for (var k in GL.cut) {
    var B = GL.cut[k]; if (!B.grow) continue;
    var any = false; for (var n = 0; n < 256 && !any; n++) if (B.t[n] && glCutH(B.t[n], now) < 1) any = true;
    if (!any) { B.grow = false; B.rev++; }
  }
}

// ---- التعرض للشمس (ثابت لكل فصل، خلايا 4 وحدات): ظل شمال البيوت وظل تيجان الأشجار ----
var GL_EX = null, GL_EXS = -1, GL_EW = 0, GL_EH = 0;
function glExpoBuild() {
  var W = Math.ceil(WW / 4) + 1, H = Math.ceil(WH / 4) + 1, E = new Float32Array(W * H), i, x, y;
  for (i = 0; i < E.length; i++) E[i] = 1;
  var Ls = [9, 6, 11, 17][season]; // الشمس منخفضة في الشتاء فالظل أطول
  BD.forEach(function (b) {
    var y0 = Math.max(0, Math.floor((b.y - Ls) / 4)), y1 = Math.min(H - 1, Math.floor(b.y / 4)), x0 = Math.max(0, Math.floor(b.x / 4)), x1 = Math.min(W - 1, Math.floor((b.x + b.pw) / 4));
    for (y = y0; y <= y1; y++) { var f = Math.max(0, (b.y - y * 4) / Ls), sh = 0.85 * (1 - f * 0.65); for (x = x0; x <= x1; x++) E[y * W + x] *= 1 - sh; }
  });
  TREEL.forEach(function (t) {
    var wal = t.ex == "بيت شجرة", bare = !wal && treeBare(treeState(t)), R = wal ? 17 : Math.min(t.W, 84) * 0.36 * (bare ? 0.7 : 1), k0 = bare ? 0.35 : 0.75, cx = wal ? t.x - 3 : t.cx - 0.07 * t.W, cy = t.y - 4;
    for (y = Math.max(0, Math.floor((cy - R) / 4)); y <= Math.min(H - 1, Math.ceil((cy + R) / 4)); y++)
      for (x = Math.max(0, Math.floor((cx - R) / 4)); x <= Math.min(W - 1, Math.ceil((cx + R) / 4)); x++) {
        var d = Math.hypot(x * 4 - cx, y * 4 - cy); if (d < R) E[y * W + x] *= 1 - k0 * (1 - d / R);
      }
  });
  var O = new Float32Array(W * H); // تنعيم 3×3
  for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
    var s = 0, n = 0; for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) { var xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < W && yy < H) { s += E[yy * W + xx]; n++; } }
    O[y * W + x] = s / n;
  }
  GL_EX = O; GL_EW = W; GL_EH = H; GL_EXS = season;
}
function glExpo(wx, wy) {
  if (GL_EXS !== season) glExpoBuild();
  var x = wx / 4, y = wy / 4; if (x < 0 || y < 0 || x >= GL_EW - 1 || y >= GL_EH - 1) return 1;
  var i = x | 0, j = y | 0, fx = x - i, fy = y - j, k = j * GL_EW + i, E = GL_EX;
  return E[k] + (E[k + 1] - E[k]) * fx + (E[k + GL_EW] - E[k]) * fy + (E[k] - E[k + 1] - E[k + GL_EW] + E[k + GL_EW + 1]) * fx * fy;
}

// ---- قناع القص ----
function glCutBlock(i, j, make) {
  var k = i + "," + j, B = GL.cut[k];
  if (!B && make) { B = GL.cut[k] = { i: i, j: j, t: new Float64Array(256), rev: 0, grow: false }; GL.cutN++; }
  return B;
}
function glCutH(t, now) { return now < t ? 1 : Math.min(1, (now - t) / (GL_REGROW[season] * 1440)); } // طول العشب 0..1 منذ القص
// يقص العشب حول (x, y) بنصف قطر r وحدة. يرجع عدد الخلايا التي قُصّ فيها عشب فعلًا.
// (الأداة نفسها — مقص أو جزازة — تقرر شروطها: الجزازة لا تقص في الشتاء ولا تمشي على الثلج)

// ---- الأقنعة في نقطة من العالم ----
// ضجيج الأرض المشترك بين الرسم (أقنعة العالم) والأنظمة الأخرى (groundAt)، فما تراه هو ما تجده اللعبة
function glSnowCov(wx, wy, ex) {
  if (GL.snow <= 0.001) return 0;
  var n = vn(wx / 14, wy / 14, 640) * 0.7 + vn(wx / 6, wy / 6, 641) * 0.3;
  var th = 0.08 + 0.12 * (n - 0.5) + GL.mx * (0.78 * ex + 0.35 * (n - 0.5));
  return GRZ_gss(th - 0.06, th + 0.06, GL.snow);
}
// للأنظمة الأخرى: ماذا على الأرض هنا؟
// كمية الثلج الظاهرة فوق نقطة (0 داخل ملعب الحصى: أرضه مكشوفة، وداخل البيوت)
function groundSnowAt(x, y) {
  if (GL.snow <= 0.001) return 0;
  if (x > FIELD.x && x < FIELD.x + FIELD.w && y > FIELD.y && y < FIELD.y + FIELD.h) return 0;
  if (typeof bAt == "function" && bAt(x, y)) return 0;
  return glSnowCov(x, y, glExpo(x, y));
}

// ---- الرسم بالنقوش والأقنعة (بلا خَبز ولا أطلس) ----
//   العشب نقش متكرر من صورته الجاهزة (256×256 = 128 وحدة، بكسلان لكل وحدة)، يرسمه معالج الرسوم مستطيلًا واحدًا
//   بحجم الشاشة. والثلج كذلك، ويقرر قناع العالم (بكسل لكل 4 وحدات، الأحمر = كمية الثلج) بكسلًا بكسلًا أين يظهر،
//   ويُحسب على دفعات حين تتغير كمية الثلج. والقص: قناع صغير 16×16 لكل كتلة 32 وحدة فيها عشب مقصوص.
var GM_U = 4, GM = null;
var GM_FB = { grass: [70, 112, 44], snow: [236, 241, 247] };
function gmBuild() {
  var U = GM_U, W = Math.ceil((WW + 2 * MX) / U), H = Math.ceil((WH + MYT + MYB) / U), n = W * H, x, y;
  var M = { W: W, H: H, x0: -MX, y0: -MYT, sn: new Uint8Array(n), b: mk(W, H), kB: "", jobB: null, ov: null, ovK: "" };
  for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
    var wx = M.x0 + (x + 0.5) * U, wy = M.y0 + (y + 0.5) * U, k = y * W + x;
    M.sn[k] = (vn(wx / 14, wy / 14, 640) * 0.7 + vn(wx / 6, wy / 6, 641) * 0.3) * 255;
  }
  GM = M;
}
// قناع الثلج: يُحسب على دفعات (صفوف كل إطار) ثم يُستبدل مرة واحدة، فلا يتجمد الإطار أثناء تساقط الثلج
function gmKeyB() { return season + "|" + Math.round(GL.snow * 48) + "|" + Math.round(GL.mx * 24); }
function gmB(force) {
  if (!GM) gmBuild();
  var M = GM, key = gmKeyB();
  if (M.kB === key && !M.jobB) return;
  if (!M.jobB || M.jobB.key !== key) M.jobB = { key: key, y: 0, id: M.b.getContext("2d").createImageData(M.W, M.H) };
  var J = M.jobB, W = M.W, H = M.H, D = J.id.data, y1 = force ? H : Math.min(H, J.y + 160), x, y;
  var S = GL.snow, mx = GL.mx, fx0 = FIELD.x, fx1 = FIELD.x + FIELD.w, fy0 = FIELD.y, fy1 = FIELD.y + FIELD.h;
  for (y = J.y; y < y1; y++) {
    var wy = M.y0 + (y + 0.5) * GM_U;
    for (x = 0; x < W; x++) {
      var k = y * W + x, q = k * 4, wx = M.x0 + (x + 0.5) * GM_U, sc = 0;
      if (S > 0.001 && !(wx > fx0 && wx < fx1 && wy > fy0 && wy < fy1)) {
        var nn = M.sn[k] / 255, t0 = 0.08 + 0.12 * (nn - 0.5) + mx * (0.78 * glExpo(wx, wy) + 0.35 * (nn - 0.5));
        sc = GRZ_gss(t0 - 0.06, t0 + 0.06, S);
      }
      D[q] = sc * 255; D[q + 1] = 0; D[q + 2] = 0; D[q + 3] = 255;
    }
  }
  J.y = y1;
  if (J.y >= H) { M.b.getContext("2d").putImageData(J.id, 0, 0); M.kB = key; M.jobB = null; M.ovK = ""; }
}
// أقنعة القص: 16×16 لكل كتلة 32 وحدة (أحمر = مقدار القص الآن)
function gmCut(B) {
  var tb = Math.floor(absMin() / 120), key = B.rev + "|" + (B.grow ? tb : 0);
  if (B.mk && B.mkK === key) return B.mk;
  if (!B.mk) B.mk = mk(16, 16);
  var g = B.mk.getContext("2d"), id = g.createImageData(16, 16), D = id.data, now = absMin(), any = false;
  for (var n = 0; n < 256; n++) { var t = B.t[n], v = t ? 1 - glCutH(t, now) : 0; if (v > 0) any = true; D[n * 4] = v * 255; D[n * 4 + 3] = 255; }
  g.putImageData(id, 0, 0); B.mkK = key; B.any = any;
  return B.mk;
}
function gmImg(k) {
  var F = (OUTD && OUTD.ground && OUTD.ground.files) || {}, fn = F[k], im = fn && IIMG[fn];
  return im && imgOK(im) ? im : null;
}
var GM_PM = [1 / 2, 0, 0, 1 / 2, 0, 0]; // بكسل الصورة = نصف وحدة (مثل واجهات البيوت)
// الرسم على الطريقة البديلة (Canvas 2D): نقش العشب + الثلج خريطة ملوّنة ناعمة
function gmOverlay() {
  var M = GM, key = M.kB;
  if (M.ov && M.ovK === key) return M.ov;
  if (!M.ov) M.ov = mk(M.W, M.H);
  var B = M.b.getContext("2d").getImageData(0, 0, M.W, M.H).data, g = M.ov.getContext("2d"), id = g.createImageData(M.W, M.H), D = id.data, C = GM_FB.snow;
  for (var i = 0; i < D.length; i += 4) { D[i] = C[0]; D[i + 1] = C[1]; D[i + 2] = C[2]; D[i + 3] = B[i]; }
  g.putImageData(id, 0, 0); M.ovK = key;
  return M.ov;
}
function drawGrass(x0, y0, x1, y1, s) {
  var sm = ctx.imageSmoothingEnabled;
  try {
    if (!GL.ok) glInit(null);
    gmB(false);
    var sn = ["spring", "summer", "autumn", "winter"][season], M = GM, mr = [M.x0, M.y0, M.W * GM_U, M.H * GM_U];
    var grass = gmImg("grass_" + sn), cut = gmImg("cut_" + sn), snow = gmImg("snow");
    var w = x1 - x0, h = y1 - y0;
    ctx.imageSmoothingEnabled = false;
    if (!ctx.fillMaskedPattern) { // Canvas 2D
      ctx.imageSmoothingEnabled = s * dpr < 2;
      var p = grass && ctx.createPattern(grass, "repeat");
      if (p) { p.setTransform(new DOMMatrix(GM_PM)); ctx.fillStyle = p; } else ctx.fillStyle = "rgb(" + GM_FB.grass + ")";
      ctx.fillRect(x0, y0, w, h);
      if (typeof tlDraw == "function") tlDraw(x0, y0, x1, y1);
      if (GL.snow > 0.001) { ctx.imageSmoothingEnabled = true; ctx.drawImage(gmOverlay(), M.x0, M.y0, M.W * GM_U, M.H * GM_U); }
      if (typeof tlOver == "function") tlOver(x0, y0, x1, y1);
      ctx.imageSmoothingEnabled = sm; return;
    }
    function lay(im, mask, ch, mm, mw, a, b, c, d) { if (im) ctx.fillMaskedPattern(im, GM_PM, mask, a ? [a, b, c, d] : mr, a ? a : x0, a ? b : y0, a ? c : w, a ? d : h, { ch: ch, mm: mm, mw: mw, mip: true }); }
    if (grass) ctx.fillMaskedPattern(grass, GM_PM, null, null, x0, y0, w, h, { mip: true }); else { ctx.fillStyle = "rgb(" + GM_FB.grass + ")"; ctx.fillRect(x0, y0, w, h); }
    if (GL.cutN && cut) for (var k in GL.cut) {
      var B = GL.cut[k], bx = B.i * 32, by = B.j * 32;
      if (bx > x1 || by > y1 || bx + 32 < x0 || by + 32 < y0) continue;
      var cm = gmCut(B); if (B.any) lay(cut, cm, [1, 0, 0, 0], 1, [0.2, 0.25, 0], bx, by, 32, 32);
    }
    if (typeof tlDraw == "function") { ctx.imageSmoothingEnabled = s * dpr < 2; tlDraw(x0, y0, x1, y1); ctx.imageSmoothingEnabled = false; }   // التربة المحروثة: فوق العشب وتحت الثلج
    if (GL.snow > 0.001 && snow) lay(snow, M.b, [1, 0, 0, 0], 0, null);
    if (typeof tlOver == "function") tlOver(x0, y0, x1, y1);
  } catch (e) {}
  ctx.imageSmoothingEnabled = sm;
}
// عند التحميل: الأقنعة جاهزة قبل أول إطار
function grassWarm() {
  try { if (!GL.ok) glInit(null); gmB(true); } catch (e) {}
}
// صورة عنصر خارجي حسب الثلج فوق موضعه (لا حسب الفصل وحده):
//   له صورة شتوية (صخور، جرس، بئر) → تظهر حين يغطيه الثلج · غرض يُلتقط بلا صورة شتوية (حجر صغير) → يُدفن تحت الثلج
//   فيختفي وزر التقاطه، وتبقى بياناته في مكانه ويعود حين يذوب · الفطر يموت في الشتاء
function objSetImg(o, set) {
  if (o.it && o.it.px) return typeof gpxImg == "function" ? gpxImg(o) : null;   // أغراض غابة الصفصاف المرسومة بالكود
  if (!set) return null;
  var pk = o.it.item && OUTD && OUTD.pickups && OUTD.pickups[o.it.item], fn;
  if (pk && pk.winter === false && season == 3) return null;
  var cov = o.b ? 0 : groundSnowAt(o.x, o.y) - (o.sn || 0);
  if (set.winter && set.winter !== set.other) fn = cov > 0.5 ? set.winter : set.other;
  else if (pk || o.drop) fn = cov > 0.55 ? null : set.other;
  else fn = season == 3 ? set.winter : set.other;
  return fn && imgOK(IIMG[fn]) ? IIMG[fn] : null;
}
function getBack() {
  if (BACK.s !== season) { BACK.cv = null; BACK.cv = bakeBack(season); BACK.s = season; }
  return BACK.cv;
}

// ======================================================================
// ---- نهر الطين: طبقة متحركة بدقة عالية (SR بكسل لكل وحدة) ----
//   يجري من الشرق/الشمال (اليمين) إلى الغرب (اليسار). صور متكررة أفقيًا تُخبز مرة لكل فصل:
//   base = الماء الثابت + الضفتين (طين، حصى، قصب، ثلج)، fa = تيارات بطيئة كبيرة، fb = تموجات سريعة ورغوة.
//   والطبقتين تنزلق لليسار بسرعات مختلفة، ومعهم أغصان وأوراق ورغوة طافية.
// ======================================================================
var RIV = { y0: RIVER_S - 16, y1: WH + 48, TW: 512, sea: -1, base: null, fa: null, fb: null, sa: 7, sb: 15 };
function pvn(x, y, s, P) { // value noise يتكرر أفقيًا كل P خلية
  var xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  var x0 = md(xi, P), x1 = md(xi + 1, P);
  var a = h2(x0, yi, s), b = h2(x1, yi, s), c = h2(x0, yi + 1, s), d = h2(x1, yi + 1, s);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}
// خط الماء وحافة العشب للضفتين عند x (وحدات عالم، يتكرر كل TW)
function rivEdge(x) {
  var P = RIV.TW / 16, u = x / 16;
  var wt = RIVER_S + 2 + pvn(u, 0, 601, P) * 4 + pvn(u * 4, 3, 602, P * 4) * 1.5;
  var gt = wt - 5 - pvn(u * 2, 1, 603, P * 2) * 6;
  var wb = WH + 26 + pvn(u, 5, 604, P) * 5 + pvn(u * 4, 6, 605, P * 4) * 1.5;
  var gb = wb + 5 + pvn(u * 2, 7, 606, P * 2) * 8;
  return [gt, wt, wb, gb];
}
function rivBake(sea) {
  var TW = RIV.TW, H = RIV.y1 - RIV.y0, PW = TW * SR, PH = H * SR, win = sea == 3;
  function mk2() { var c = mk(PW, PH), g = c.getContext("2d"); return { c: c, g: g, im: g.createImageData(PW, PH) }; }
  var A = mk2(), FA = mk2(), FB = mk2(), D = A.im.data, Da = FA.im.data, Db = FB.im.data, x, y, gx, gy;
  function mix(a, b, t) { t = Math.max(0, Math.min(1, t)); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function put(Dd, gx, gy, c, al) { if (gx < 0 || gy < 0 || gx >= PW || gy >= PH) return; var p = (gy * PW + gx) * 4; Dd[p] = c[0]; Dd[p + 1] = c[1]; Dd[p + 2] = c[2]; Dd[p + 3] = al == null ? 255 : al; }
  var WSH = win ? [150, 140, 124] : [146, 118, 76], WDP = win ? [106, 98, 88] : [98, 74, 46], WL = [72, 54, 36];
  var MUD0 = win ? [222, 228, 238] : [140, 116, 80], MUD1 = win ? [176, 168, 160] : [84, 64, 42];
  var E = [];
  for (gx = 0; gx < PW; gx++) E.push(rivEdge(gx / SR));
  for (gy = 0; gy < PH; gy++) for (gx = 0; gx < PW; gx++) {
    var wx = gx / SR, wy = RIV.y0 + gy / SR, e = E[gx], c = null;
    if (wy < e[0] || wy > e[3]) continue;
    if (wy < e[1] || wy > e[2]) { // ---- الضفة: طين جاف فوق، مبلول عند الماء ----
      var t = wy < e[1] ? (wy - e[0]) / (e[1] - e[0]) : (e[3] - wy) / (e[3] - e[2]);
      c = mix(MUD0, MUD1, t * t);
      var hs = h2(gx >> 1, gy >> 1, 607);
      if (hs < 0.06) c = mix(c, [150, 140, 128], 0.7); else if (hs > 0.95) c = mix(c, [60, 46, 32], 0.5); // حصى وكتل طين
      if (t < 0.25 && h2(gx, gy, 608) < 0.5 - t * 2) c = win ? [236, 240, 246] : (sea == 2 ? [150, 134, 64] : [78, 124, 50]); // حافة عشب مسننة
      if (t > 0.9) c = mix(c, [58, 44, 30], 0.4);
    } else { // ---- الماء: ضحل عند الضفاف وأغمق بالنص ----
      var d = Math.min(wy - e[1], e[2] - wy), dn = Math.min(1, d / 40);
      c = mix(WSH, WDP, dn);
      var pl = pvn(wx / 32, wy / 14, 609, TW / 32); c = mix(c, win ? [130, 124, 116] : [124, 100, 62], (pl - 0.5) * 0.8); // بقع طمي
      if (d < 1) c = WL; else if (d < 2.2 && h2(gx >> 1, 0, 610) < 0.7) c = win ? [214, 222, 232] : [176, 156, 118]; // خط الماء + رغوة
      if (win && d < 4 + pvn(wx / 10, wy / 4, 611, TW / 10) * 7) { // جليد عند الضفاف
        c = mix([206, 220, 232], [176, 196, 214], h2(gx >> 1, gy >> 1, 612));
        if (h2(gx, gy >> 2, 613) < 0.04) c = [146, 160, 176];
      }
    }
    put(D, gx, gy, c);
  }
  // ---- صخور في الماء قرب الضفاف مع أثر تيار لليسار (مع اتجاه الجريان) ----
  for (var k = 0; k < 6; k++) {
    var rx = Math.floor(h2(k, 1, 614) * TW), top = h2(k, 2, 615) < 0.5, ee = rivEdge(rx), ry = top ? ee[1] + 3 + h2(k, 3, 616) * 4 : ee[2] - 3 - h2(k, 3, 616) * 4;
    var cgx = rx * SR, cgy = Math.round((ry - RIV.y0) * SR), rr2 = 3 + Math.floor(h2(k, 4, 617) * 3);
    for (y = -rr2; y <= rr2; y++) for (x = -rr2 - 1; x <= rr2 + 1; x++) {
      var q = (x * x) / ((rr2 + 1) * (rr2 + 1)) + (y * y) / (rr2 * rr2); if (q > 1) continue;
      var cc = mix([150, 144, 134], [84, 78, 74], (y + rr2) / (2 * rr2) * 0.8 + (x < 0 ? 0.25 : 0)); if (x > 0 && y < 0) cc = mix(cc, [196, 190, 178], 0.4);
      if (win && y < -rr2 / 2) cc = [234, 238, 246];
      put(D, md(cgx + x, PW), cgy + y, cc);
    }
    for (x = 1; x < 26; x++) { // ذيل رغوة خلف الصخرة
      var sp = Math.floor(x / 5) + 1;
      [-rr2 - sp, rr2 + sp - 1].forEach(function (yy) { if (h2(x, yy, 618 + k) < 0.7 - x / 40) put(D, md(cgx - rr2 - 1 - x, PW), cgy + yy, win ? [220, 228, 236] : [196, 176, 134]); });
    }
  }
  // ---- قصب على الضفتين (عدا الشتاء: سيقان يابسة) ----
  for (var tx = 0; tx < TW; tx += 3) {
    var hh = h2(tx, 9, 619), clump = pvn(tx / 24, 0, 640, TW / 24); if (hh > 0.15 + clump * 0.55) continue;
    var side = h2(tx, 10, 620) < 0.6 ? 0 : 1, e2 = rivEdge(tx), base = side == 0 ? e2[1] - 1 - h2(tx, 11, 621) * 2 : e2[3] - 1;
    var n = 2 + Math.floor(h2(tx, 12, 622) * 4);
    for (var j = 0; j < n; j++) {
      var bx = Math.round((tx + h2(tx, 13 + j, 623) * 3) * SR), by = Math.round((base - RIV.y0) * SR), L = 7 + Math.floor(h2(tx, 20 + j, 624) * 10), lean = h2(tx, 30 + j, 625) < 0.5 ? -1 : 1;
      var G0 = win ? [150, 124, 84] : (sea == 2 ? [168, 140, 66] : [70, 112, 46]), G1 = win ? [120, 96, 64] : (sea == 2 ? [140, 108, 50] : [98, 142, 58]);
      for (y = 0; y < L; y++) put(D, md(bx + (y > L * 0.6 ? lean : 0), PW), by - y, y % 3 == 0 ? G1 : G0);
      if (h2(tx, 40 + j, 626) < 0.45) { var hx = md(bx + lean, PW); for (y = L; y < L + 3; y++) { put(D, hx, by - y, [104, 64, 36]); put(D, md(hx + 1, PW), by - y, [130, 84, 46]); } if (win) put(D, hx, by - L - 3, [240, 244, 250]); }
    }
  }
  // ---- تيارات بطيئة (fa) وتموجات سريعة (fb): بس بالنطاق الداخلي اللي ما يوصل للضفاف ----
  var iy0 = Math.round((RIVER_S + 12 - RIV.y0) * SR), iy1 = Math.round((WH + 20 - RIV.y0) * SR);
  for (gy = iy0; gy < iy1; gy++) for (gx = 0; gx < PW; gx++) {
    var wx2 = gx / SR, wy2 = RIV.y0 + gy / SR, eg = Math.min(gy - iy0, iy1 - gy) / SR, fe = Math.min(1, eg / 8);
    var n1 = pvn(wx2 / 32, wy2 / 2.2, 627, TW / 32);
    if (n1 > 0.76 && h2(gx, gy, 628) < (n1 - 0.76) * 2.2 * fe) put(Da, gx, gy, win ? [160, 154, 146] : [170, 142, 94]);
    else if (n1 < 0.16 && h2(gx, gy, 629) < (0.16 - n1) * 1.8 * fe) put(Da, gx, gy, win ? [92, 86, 80] : [84, 62, 38]);
  }
  for (gy = iy0; gy < iy1; gy += 1) for (gx = 0; gx < PW; gx += 8) {
    var cx = gx >> 3, cy = gy, hv = h2(cx, cy, 630); if (hv > 0.022) continue;
    var len = 3 + Math.floor(h2(cx, cy, 631) * 8), ox = Math.floor(h2(cx, cy, 632) * 8), lc = h2(cx, cy, 633) < 0.3 ? (win ? [226, 232, 240] : [214, 196, 156]) : (win ? [176, 170, 162] : [188, 162, 112]);
    for (x = 0; x < len; x++) put(Db, md(gx + ox + x, PW), gy, lc);
    if (h2(cx, cy, 634) < 0.4) put(Db, md(gx + ox + 1, PW), gy + 1, win ? [90, 84, 78] : [92, 70, 44]); // ظل تحت الموجة
  }
  A.g.putImageData(A.im, 0, 0); FA.g.putImageData(FA.im, 0, 0); FB.g.putImageData(FB.im, 0, 0);
  RIV.base = A.c; RIV.fa = FA.c; RIV.fb = FB.c; RIV.sea = sea;
}
// أشياء طافية (أغصان، أوراق، رغوة) تمشي مع التيار لليسار
var RIVD = (function () {
  var out = [], rng = mul(6262);
  for (var i = 0; i < 70; i++) out.push({ x: rng() * (WW + 2 * MX), y: RIVER_S + 16 + rng() * (WH - RIVER_S - 6), v: 9 + rng() * 9, k: Math.floor(rng() * 4), a: rng() * 6.28, sd: rng() });
  return out;
})();
function drawRiver(vx0, vy0, vx1, vy1, s) {
  if (vy1 < RIV.y0 || vy0 > RIV.y1) return;
  if (RIV.sea !== season) rivBake(season);
  var TW = RIV.TW, t = performance.now() / 1000 * (season == 3 ? 0.45 : 1), sm = ctx.imageSmoothingEnabled;
  var X0 = Math.max(-MX, vx0), X1 = Math.min(WW + MX, vx1), H = RIV.y1 - RIV.y0;
  if (X1 <= X0) return;
  ctx.imageSmoothingEnabled = (s * dpr / SR) < 0.95;
  function tiles(img, off) {
    var k0 = Math.floor((X0 + off) / TW), k1 = Math.floor((X1 + off) / TW);
    for (var k = k0; k <= k1; k++) {
      var tx = k * TW - off, a = Math.max(X0, tx), b = Math.min(X1, tx + TW); if (b <= a) continue;
      ctx.drawImage(img, (a - tx) * SR, 0, (b - a) * SR, H * SR, a, RIV.y0, b - a, H);
    }
  }
  tiles(RIV.base, 0);
  tiles(RIV.fa, (t * RIV.sa) % TW);
  tiles(RIV.fb, (t * RIV.sb) % TW);
  ctx.imageSmoothingEnabled = sm;
  // الأشياء الطافية
  var span = WW + 2 * MX, px = 1 / SR;
  RIVD.forEach(function (d) {
    var x = md(d.x - t * d.v, span) - MX, y = d.y + Math.sin(t * 0.9 + d.a) * 0.8;
    if (x < X0 - 6 || x > X1 + 6 || y < vy0 || y > vy1) return;
    if (d.k == 0) { // غصن
      ctx.fillStyle = "#4a3422"; ctx.fillRect(x, y, 5, px * 2); ctx.fillStyle = "#6e5236"; ctx.fillRect(x, y, 5, px);
      ctx.fillStyle = "#4a3422"; ctx.fillRect(x + 3, y - px * 2, px * 2, px * 2);
      ctx.fillStyle = "rgba(220,200,160,0.7)"; ctx.fillRect(x + 5, y, 2, px);
    } else if (d.k == 1) { // ورقة
      var lc = season == 2 ? (d.sd < 0.5 ? "#c8702c" : "#d8a640") : (season == 3 ? "#8a7a60" : "#5e8a3a");
      ctx.fillStyle = lc; ctx.fillRect(x, y, px * 4, px * 2); ctx.fillRect(x + px, y - px, px * 2, px);
    } else { // رغوة
      ctx.fillStyle = season == 3 ? "#e6ecf2" : "#d6c49c";
      ctx.fillRect(x, y, px * (3 + d.k * 2), px); ctx.fillRect(x + px, y + px, px * (2 + d.k), px);
    }
  });
}

// ======================================================================
// ---- الطقس ودرجة الحرارة ----
//   كل فصل له طقس يجي بأوقات عشوائية (بوقت اللعبة) ويستمر فترة ثم يروح.
//   الهواء دائمًا من اليمين (الشرق) لليسار (الغرب): العواصف دوائر شفافة متلاشية الحواف تعبر المدينة بهالاتجاه.
//   storm = عاصفة دائرية (R = نصف قطرها)، dT = تأثيرها على درجة الحرارة، day = بالنهار فقط
//   الطقس يُرسم فوق كل شيء ما عدا البيوت (لا يغطي الأسطح ولا داخل البيت)
// ======================================================================
var WXDEF = {
  dust:     { n: "عاصفة ترابية", sea: 1, w: 1,   d: [35, 90],  dT: 4,  storm: 1, R: 430, col: [190, 150, 96] },
  sun:      { n: "إشعاع شمسي", sea: 1, w: 1.4, d: [70, 200], dT: 5,  day: 1 },
  haze:     { n: "تموّج حراري وسراب", sea: 1, w: 1.2, d: [100, 230], dT: 3, day: 1, noon: 1 },
  blizzard: { n: "عاصفة ثلجية", sea: 3, w: 1,   d: [35, 90],  dT: -9, storm: 1, R: 460, col: [222, 232, 244] },
  snow:     { n: "ثلج خفيف", sea: 3, w: 1.6, d: [60, 240], dT: -2, oc: 1 },
  frost:    { n: "صقيع الصباح", sea: 3, w: 1.3, d: [90, 200], dT: -3, morn: 1 },
  fog:      { n: "ضباب", sea: [2, 3], w: 1, d: [80, 220], dT: -1, morn: 1 },
  drizzle:  { n: "مطر خفيف", sea: 0, w: 1.3, d: [40, 160], dT: -2, oc: 1 },
  hail:     { n: "برَد", sea: 0, w: 0.6, d: [15, 45], dT: -4, oc: 1 },
  breeze:   { n: "رياح خفيفة", sea: 0, w: 1.2, d: [60, 200], dT: -2 },
  rainbow:  { n: "قوس قزح", sea: [0, 1, 2], w: 0, d: [40, 90], day: 1 },
  gale:     { n: "رياح قوية", sea: 2, w: 1.1, d: [40, 130], dT: -3 },
  thunder:  { n: "مطر قوي ورعد", sea: 2, w: 1,   d: [35, 110], dT: -5, oc: 1 }
};
// oc = يسبقه جو غائم (الغيوم تجي قبله بنص يوم ليومين وتبقى لين يخلص)
// WX.oc = {t0, t1}: فترة الغيوم (t1 = وقت بداية انقشاعها، null = باقية) · WX.pend = طقس منتظر بعد الغيوم
// WX.wet = بلل الأرض (بقع الماء) · WX.dust = تراب باقي بعد العاصفة الترابية
var WX = { ev: null, next: -1, flash: 0, bolt: null, boom: [], oc: null, pend: null, wet: 0, dust: null };
function absMin() { return dayN * 1440 + clockMin; }
function wxSeas(D) { return Array.isArray(D.sea) ? D.sea : [D.sea]; }
function wxHour() { return (clockMin % 1440) / 60; }
function wxPick() {
  var h = wxHour(), oc = wxOC() > 0.2 || WX.pend, tot = 0, r;
  var ids = Object.keys(WXDEF).filter(function (k) {
    var D = WXDEF[k];
    if (!D.w || wxSeas(D).indexOf(season) < 0) return false;
    if (D.morn && (h < 4 || h > 8.5)) return false;
    if (D.noon && (h < 10 || h > 15)) return false;
    if (oc && (D.day || D.oc || D.storm)) return false; // الغيوم تحجب الشمس، والمطر المنتظر يجي بوقته
    if (D.oc && absMin() < (WX.dry || 0)) return false; // بعد المطر يصحى الجو فترة قبل غيوم جديدة
    return true;
  });
  if (!ids.length) return null;
  ids.forEach(function (k) { tot += WXDEF[k].w; }); r = Math.random() * tot;
  for (var i = 0; i < ids.length; i++) { r -= WXDEF[ids[i]].w; if (r <= 0) return ids[i]; }
  return ids[0];
}
function wxStart(id, dur, man) {
  var D = WXDEF[id]; if (!D) return;
  if (D.day && !man && nightAmt() > 0.3) { WX.next = absMin() + 45; return; }
  WX.ev = { id: id, t0: absMin(), dur: dur || D.d[0] + Math.random() * (D.d[1] - D.d[0]), y: 350 + Math.random() * 1700, dy: (Math.random() - 0.5) * 500, man: man ? 1 : 0 };
  gameLog("الطقس: " + D.n + (D.storm ? " قادمة من الشرق." : "."));
}
function wxEnd(quiet, noRb) {
  var now = absMin(), ev = WX.ev;
  if (ev && !quiet) gameLog("انتهى الطقس: " + WXDEF[ev.id].n + ".");
  WX.ev = null; WX.next = now + 90 + Math.random() * 420;
  if (!ev) return;
  if (WXDEF[ev.id].oc) WX.dry = now + 900 + Math.random() * 1800;
  if (WXDEF[ev.id].oc && WX.oc && WX.oc.t1 == null && !(WX.pend && WXDEF[WX.pend.id].oc)) WX.oc.t1 = now; // الغيوم تبدأ تنقشع
  // بعد المطر بالنهار: أحيانًا يطلع قوس قزح
  if (!noRb && (ev.id == "drizzle" || ev.id == "thunder") && season != 3 && nightAmt() < 0.2 && Math.random() < 0.6) WX.pend = { id: "rainbow", at: now + 3 };
}
// الجو الغائم قبل المطر (أو الثلج): الغيوم تتجمع وبعد مدة ينزل
function wxCloud(id) {
  var now = absMin(), lead = 600 + Math.random() * 2280;
  WX.oc = { t0: now, t1: null }; WX.pend = { id: id, at: now + lead };
  gameLog(id == "snow" ? "بدأت الغيوم تتجمع. يبدو أن الثلج قريب." : "بدأت الغيوم تتجمع. يبدو أن المطر قادم خلال يوم أو يومين.");
}
// كمية الغيوم 0..1 (تتجمع بساعة ونص وتنقشع بساعتين)
function wxOC() {
  var o = WX.oc; if (!o) return 0;
  var now = absMin(), a = Math.max(0, Math.min(1, (now - o.t0) / 90)), b = o.t1 == null ? 1 : Math.max(0, Math.min(1, 1 - (now - o.t1) / 120));
  var r = Math.min(a, b); return r * r * (3 - 2 * r);
}
// اختيار الطقس من القائمة
function wxSet(v) {
  var now = absMin();
  WX.pend = null;
  if (WX.ev) wxEnd(true, 1);
  if (v == "clear") {
    if (WX.oc) WX.oc.t1 = Math.min(WX.oc.t1 == null ? now : WX.oc.t1, now - 50);
    WX.next = now + 120 + Math.random() * 300; gameLog("الطقس: صافٍ."); return;
  }
  if (v == "overcast") { WX.oc = { t0: now - 40, t1: now + 1440 }; gameLog("الطقس: غائم."); return; }
  var D = WXDEF[v]; if (!D) return;
  if (D.oc) WX.oc = { t0: WX.oc && WX.oc.t1 == null ? Math.min(WX.oc.t0, now - 50) : now - 50, t1: null };
  else if (D.day && WX.oc) WX.oc.t1 = Math.min(WX.oc.t1 == null ? now : WX.oc.t1, now - 80);
  wxStart(v, null, 1);
}
function wxTick(dt) {
  var now = absMin();
  if (WX.ev) {
    var D0 = WXDEF[WX.ev.id];
    if (now < WX.ev.t0 - 1 || now > WX.ev.t0 + WX.ev.dur || !D0 || (!WX.ev.man && wxSeas(D0).indexOf(season) < 0)) wxEnd(now > WX.ev.t0 + WX.ev.dur + 30);
  }
  if (WX.pend) {
    var P = WXDEF[WX.pend.id];
    if (!P || wxSeas(P).indexOf(season) < 0 || now - WX.pend.at > 2000) WX.pend = null; // تغيّر الفصل أو فات وقته
    else if (!WX.ev && now >= WX.pend.at && !frozen) { var pid = WX.pend.id; WX.pend = null; wxStart(pid); }
  }
  if (WX.oc) {
    if (WX.oc.t1 == null && !WX.pend && !(WX.ev && WXDEF[WX.ev.id].oc)) WX.oc.t1 = now;
    if (WX.oc.t1 != null && now > WX.oc.t1 + 125) WX.oc = null;
    else if (now < WX.oc.t0 - 5) WX.oc = null; // رجع الوقت لورا
  }
  if (!WX.ev) {
    if (WX.next < 0 || WX.next - now > 3000) WX.next = now + 40 + Math.random() * 300;
    if (now >= WX.next && !frozen) {
      var id = wxPick();
      if (!id) WX.next = now + 30;
      else if (WXDEF[id].oc && !WX.oc) wxCloud(id);
      else wxStart(id);
    }
  }
  if (!frozen) {
    // البلل: يزيد مع المطر ويجف ببطء (أسرع بالصيف والشمس)
    var rw = 0.9 * wxIs("thunder") + 0.45 * wxIs("drizzle") + 0.35 * wxIs("hail");
    if (rw > 0) WX.wet = Math.min(1, WX.wet + dt * rw / 40);
    else if (WX.wet > 0) WX.wet = Math.max(0, WX.wet - dt / (season == 1 ? 200 : 460) * (1 + 2 * wxIs("sun") + 2 * wxIs("haze") - 0.6 * wxOC()));
    // التراب: يترسب ورا العاصفة الترابية ويبقى يوم تقريبًا (والمطر يغسله)
    var st = wxStorm();
    if (st && st.id == "dust") {
      if (!WX.dust || WX.dust.t0 != WX.ev.t0) WX.dust = { t0: WX.ev.t0, y: WX.ev.y, dy: WX.ev.dy, R: st.R, a: 0, xm: st.x + st.R };
      WX.dust.xm = Math.min(WX.dust.xm, st.x + st.R * 0.3); WX.dust.a = Math.max(WX.dust.a, Math.min(1, wxInt() * 1.2));
    } else if (WX.dust) {
      WX.dust.a -= dt / 1440 + rw * dt / 25;
      if (WX.dust.a <= 0) WX.dust = null;
    }
  }
  if (WX.flash > 0) WX.flash = Math.max(0, WX.flash - dt * 2.6);
  if (WX.ev && WX.ev.id == "thunder" && !frozen && Math.random() < dt / 11 * wxInt()) {
    WX.flash = 1; WX.bolt = { x: cam.x + (Math.random() - 0.5) * 700, y: cam.y + (Math.random() - 0.3) * 600, sd: Math.random() * 1e5 };
    WX.boom.push({ at: performance.now() / 1000 + 0.4 + Math.random() * 2.2, near: Math.random() });
  }
}
// شدة الطقس الحالي 0..1 (يقوى بالبداية ويخف بالنهاية)
function wxInt() {
  if (!WX.ev) return 0;
  var k = (absMin() - WX.ev.t0) / WX.ev.dur, r = Math.max(0, Math.min(1, k / 0.12, (1 - k) / 0.12));
  r = r * r * (3 - 2 * r);
  if (WXDEF[WX.ev.id].day) r *= 1 - nightAmt();
  return r;
}
function wxIs(id) { return WX.ev && WX.ev.id == id ? wxInt() : 0; }
// مكان العاصفة الدائرية: تدخل من اليمين وتطلع من اليسار
function wxStorm() {
  if (!WX.ev || !WXDEF[WX.ev.id].storm) return null;
  var D = WXDEF[WX.ev.id], k = (absMin() - WX.ev.t0) / WX.ev.dur, x0 = WW + D.R + 250, x1 = -D.R - 250;
  return { x: x0 + (x1 - x0) * k, y: WX.ev.y + WX.ev.dy * k, R: D.R, i: Math.max(0.35, wxInt()), id: WX.ev.id, D: D };
}
// قوة العاصفة عند نقطة (1 بقلبها، تتلاشى للحواف)
function wxStormAt(x, y) {
  var s = wxStorm(); if (!s) return 0;
  var d = Math.hypot(x - s.x, y - s.y), f = Math.max(0, Math.min(1, (s.R - d) / (s.R * 0.6)));
  return f * f * (3 - 2 * f) * s.i;
}
// بطء الحركة بسبب الطقس (للسكان وستيفن، برا البيوت بس)
function wxSlowAt(x, y) {
  if (typeof bAt == "function" && bAt(x, y)) return 1;
  var m = 1, st = wxStorm();
  if (st) m *= 1 - (st.id == "blizzard" ? 0.45 : 0.25) * wxStormAt(x, y);
  m *= 1 - 0.12 * wxIs("thunder") - 0.1 * wxIs("gale") - 0.1 * wxIs("frost") - 0.08 * wxIs("hail"); // الصقيع يزلّق
  return m;
}
// ---- درجة الحرارة (سيلزي) ----
//   برا: حسب الفصل والساعة (أبرد الفجر وأحر الساعة 3 العصر) + عشوائية لكل يوم + الطقس
//   داخل البيت: فرق ثابت طول اليوم (يتغير باليوم اللي بعده): بالشتاء أدفأ من برا بدرجتين لأربع بس،
//   وبالصيف أحر من برا لأن الحرارة محبوسة (وتزيد مع الإشعاع الشمسي والعاصفة الترابية)
var TBASE = [[9, 19], [22, 33], [6, 15], [-8, 2]];
function dayR(k) { return h2(dayN, k, 913); }
function tempOut(x, y) {
  var b = TBASE[season], h = (clockMin % 1440) / 60, day = (Math.cos((h - 15) / 24 * 6.2832) + 1) / 2;
  var T = b[0] + (b[1] - b[0]) * day + (dayR(1) - 0.5) * 6;
  if (WX.ev) {
    var D = WXDEF[WX.ev.id], i = wxInt();
    T += D.storm ? D.dT * Math.max(i * 0.25, x == null ? 0 : wxStormAt(x, y)) : (D.dT || 0) * i;
  }
  T -= 2 * wxOC(); // الغيوم تحجب الشمس
  return T;
}
function tempIn() {
  var T = tempOut(), d;
  if (season == 3) d = 2 + Math.floor(dayR(2) * 3);
  else if (season == 1) d = 1 + Math.floor(dayR(2) * 3) + 2.5 * (wxIs("sun") + wxIs("dust"));
  else d = Math.floor(dayR(2) * 3) - 1;
  return T + d;
}
function tempAt(x, y) { return (typeof bAt == "function" && bAt(x, y)) ? tempIn() : tempOut(x, y); }

// ---- رسم الطقس ----
var WXP = { list: [], sp: [], last: 0 };
function drawWeather(s, vb, vx0, vy0, vx1, vy1) {
  var now = performance.now() / 1000, dt = Math.min(0.1, now - (WXP.last || now)); WXP.last = now;
  if (frozen) dt = 0;
  var ev = WX.ev, I = wxInt(), st = wxStorm();
  if (!ev || I <= 0.01) { WXP.list.length = 0; WXP.sp.length = 0; return; }
  var id = ev.id;
  if (id == "fog" || id == "frost" || id == "rainbow" || id == "haze") { WXP.list.length = 0; return; } // تنرسم بطبقات ثانية
  if (WXP.id != id) { WXP.list.length = 0; WXP.sp.length = 0; WXP.id = id; }
  ctx.save();
  // قص: الطقس ما ينرسم فوق البيوت (أسطحها أو داخلها)
  ctx.beginPath(); ctx.rect(vx0 - 50, vy0 - 50, vx1 - vx0 + 100, vy1 - vy0 + 100);
  vb.forEach(function (b) {
    var rs = bldRects(b, EXUW + (inView(b) ? OUTDN : 0));
    rs.forEach(function (r) { ctx.moveTo(r[0], r[1]); ctx.lineTo(r[0], r[1] + r[3]); ctx.lineTo(r[0] + r[2], r[1] + r[3]); ctx.lineTo(r[0] + r[2], r[1]); ctx.closePath(); });
  });
  ctx.clip();
  // العاصفة: دائرة شفافة متلاشية الحواف + دوامات خفيفة داخلها
  if (st) {
    var C = st.D.col, gr = ctx.createRadialGradient(st.x, st.y, 0, st.x, st.y, st.R);
    gr.addColorStop(0, "rgba(" + C + "," + (0.62 * st.i).toFixed(3) + ")");
    gr.addColorStop(0.45, "rgba(" + C + "," + (0.5 * st.i).toFixed(3) + ")");
    gr.addColorStop(0.8, "rgba(" + C + "," + (0.18 * st.i).toFixed(3) + ")");
    gr.addColorStop(1, "rgba(" + C + ",0)");
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(st.x, st.y, st.R, 0, 6.3); ctx.fill();
    ctx.lineWidth = 6; ctx.lineCap = "round";
    for (var k = 0; k < 7; k++) { // أذرع الدوامة تدور عكس عقارب الساعة
      var a0 = now * 0.25 + k * 0.9, rr = st.R * (0.25 + k * 0.09);
      ctx.strokeStyle = "rgba(" + C + "," + (0.16 * st.i).toFixed(3) + ")";
      ctx.beginPath(); ctx.arc(st.x, st.y, rr, -a0, -a0 + 1.4, false); ctx.stroke();
    }
  }
  // ---- الجزيئات بإحداثيات الشاشة ----
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  var L = WXP.list, want = 0;
  if (id == "drizzle") want = 110; else if (id == "thunder") want = 380; else if (id == "hail") want = 170; else if (id == "snow") want = 140;
  else if (id == "breeze") want = 26; else if (id == "gale") want = 110; else if (id == "blizzard" || id == "dust") want = 420;
  want = Math.round(want * I);
  while (L.length < want) L.push({ x: Math.random() * (VW + 80), y: Math.random() * VH, r: Math.random(), z: 0.6 + Math.random() * 0.6 });
  if (L.length > want) L.length = want;
  function W2(x, y) { return { x: cam.x + (x - VW / 2) / s, y: cam.y + (y - VH / 2) / s }; }
  if (id == "drizzle" || id == "thunder") {
    var heavy = id == "thunder", vx = heavy ? -160 : -60, vy = heavy ? 620 : 380, SP = WXP.sp;
    ctx.strokeStyle = heavy ? "rgba(226,236,250,0.8)" : "rgba(220,232,248,0.7)"; ctx.lineWidth = heavy ? 1.4 : 1; ctx.beginPath();
    L.forEach(function (p) {
      if (p.ly == null) p.ly = p.y + Math.random() * (VH - p.y); // وين بتطيح القطرة
      p.x += vx * p.z * dt; p.y += vy * p.z * dt;
      if (p.y >= p.ly) { // وصلت الأرض: تتناثر
        if (SP.length < 320) SP.push({ x: p.x, y: p.ly, t: 0, k: Math.random(), h: heavy ? 1 : 0.7 });
        p.y = -10 - Math.random() * 40; p.x = Math.random() * (VW + 120); p.ly = Math.random() * VH;
      }
      if (p.x < -20) { p.x = VW + Math.random() * 40; }
      var len = (heavy ? 0.042 : 0.03) * p.z;
      ctx.moveTo(Math.round(p.x), Math.round(p.y)); ctx.lineTo(Math.round(p.x + vx * len), Math.round(p.y + vy * len));
    });
    ctx.stroke();
    // التناثر: تاج صغير يتوسع + قطيرات تطير وترجع تطيح
    ctx.fillStyle = "rgba(226,236,248,0.85)"; ctx.strokeStyle = "rgba(220,232,246,0.55)"; ctx.lineWidth = 1;
    for (var q = SP.length - 1; q >= 0; q--) {
      var sp = SP[q]; sp.t += dt; var u = sp.t / 0.34;
      if (u >= 1) { SP.splice(q, 1); continue; }
      ctx.globalAlpha = 1 - u;
      if (u < 0.45) { var rx = 1 + u * 9 * sp.h; ctx.beginPath(); ctx.ellipse(sp.x, sp.y, rx, rx * 0.35, 0, 0, 6.3); ctx.stroke(); }
      var nd = heavy ? 6 : 4, tt2 = sp.t;
      for (var j = 0; j < nd; j++) {
        var an = Math.PI * (0.12 + 0.76 * j / (nd - 1)) + (h2(j, Math.floor(sp.k * 1e4), 933) - 0.5) * 0.5;
        var v0 = (34 + h2(j, Math.floor(sp.k * 1e4), 934) * 36) * sp.h;
        var dx = Math.cos(an) * v0 * tt2, dy = -Math.sin(an) * v0 * 1.2 * tt2 + 330 * tt2 * tt2;
        if (dy > 1.5) continue; // رجعت للأرض
        ctx.fillRect(Math.round(sp.x + dx), Math.round(sp.y + dy), 1, 1);
      }
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = "rgba(24,30,44," + ((heavy ? 0.36 : 0.15) * I).toFixed(3) + ")"; ctx.fillRect(0, 0, VW, VH);
  } else if (id == "hail") {
    // البرَد: حبات بيضاء تنزل بسرعة وتنط على الأرض مرتين ثم تختفي
    L.forEach(function (p) {
      if (p.ly == null) { p.ly = p.y + Math.random() * (VH - p.y); p.vy = 520 + Math.random() * 200; p.bn = 0; }
      p.x -= 70 * dt; p.vy += (p.bn ? 900 : 0) * dt; p.y += p.vy * dt;
      if (p.y >= p.ly && p.vy > 0) {
        if (p.bn < 2) { p.bn++; p.y = p.ly; p.vy = -(p.bn == 1 ? 90 : 40) * (0.6 + p.r * 0.6); }
        else { p.y = -10 - Math.random() * 60; p.x = Math.random() * (VW + 80); p.ly = Math.random() * VH; p.vy = 520 + Math.random() * 200; p.bn = 0; }
      }
      var X = Math.round(p.x), Y = Math.round(p.y), q2 = p.z > 0.9 ? 2 : 1;
      if (!p.bn) { ctx.fillStyle = "rgba(230,238,248,0.35)"; ctx.fillRect(X + 1, Y - 6, 1, 6); }
      ctx.fillStyle = "rgba(150,165,185,0.8)"; ctx.fillRect(X + 1, Y + 1, q2, q2);
      ctx.fillStyle = "rgba(250,252,255,0.95)"; ctx.fillRect(X, Y, q2, q2);
    });
    ctx.fillStyle = "rgba(30,36,50," + (0.2 * I).toFixed(3) + ")"; ctx.fillRect(0, 0, VW, VH);
  } else if (id == "snow") {
    ctx.fillStyle = "rgba(244,248,255,0.9)";
    L.forEach(function (p) {
      p.x += (-18 + Math.sin(now * 1.3 + p.r * 9) * 12) * p.z * dt; p.y += 34 * p.z * dt;
      if (p.y > VH) { p.y = -4; p.x = Math.random() * (VW + 60); } if (p.x < -6) p.x = VW + 4;
      var q = p.z > 0.95 ? 2 : 1; ctx.fillRect(Math.round(p.x), Math.round(p.y), q, q);
    });
  } else if (id == "breeze" || id == "gale") {
    var strong = id == "gale", sp = strong ? 230 : 70;
    var LC = season == 2 ? ["#c8702c", "#d8a640", "#9a4a24", "#e0c060"] : ["#7ab84a", "#a8d86a", "#f2b8c8", "#ffffff"];
    L.forEach(function (p, i) {
      p.x -= sp * p.z * dt; p.y += (Math.sin(now * 2 + p.r * 20) * (strong ? 40 : 14) + (strong ? 10 : 6)) * dt;
      if (p.x < -10) { p.x = VW + 10 + Math.random() * 60; p.y = Math.random() * VH; }
      if (strong && i % 3 == 0) { ctx.fillStyle = "rgba(220,210,190,0.35)"; ctx.fillRect(Math.round(p.x), Math.round(p.y), 10 + p.r * 16, 1); return; } // خطوط هواء وغبار
      ctx.fillStyle = LC[Math.floor(p.r * 4)];
      var fl = Math.floor(now * 8 + p.r * 10) % 2;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), fl ? 3 : 2, fl ? 2 : 3);
    });
    if (strong) { ctx.fillStyle = "rgba(60,50,40," + (0.08 * I).toFixed(3) + ")"; ctx.fillRect(0, 0, VW, VH); }
  } else if (id == "blizzard" || id == "dust") {
    var bz = id == "blizzard", pc = bz ? "236,242,252" : "206,170,112";
    L.forEach(function (p) {
      p.x -= (bz ? 320 : 280) * p.z * dt; p.y += (bz ? 60 : 10) * p.z * dt + Math.sin(now * 3 + p.r * 30) * 20 * dt;
      if (p.x < -20 || p.y > VH + 5) { p.x = VW + Math.random() * 80; p.y = Math.random() * VH; }
      var w = W2(p.x, p.y), a = wxStormAt(w.x, w.y); if (a < 0.03) return;
      var lw = bz ? (p.z > 1 ? 7 : 4) : 2 + Math.floor(p.r * 6), lh = bz && p.z > 1 ? 2 : 1;
      if (bz) { ctx.fillStyle = "rgba(120,140,170," + (0.5 * a).toFixed(3) + ")"; ctx.fillRect(Math.round(p.x) + 1, Math.round(p.y) + lh, lw, 1); } // ظل خفيف يبيّن الثلج على الأبيض
      ctx.fillStyle = "rgba(" + pc + "," + (0.9 * a).toFixed(3) + ")";
      ctx.fillRect(Math.round(p.x), Math.round(p.y), lw, lh);
    });
    var c0 = W2(VW / 2, VH / 2), a0 = wxStormAt(c0.x, c0.y); // لما تكون بقلب العاصفة: الشاشة كلها تغبر
    if (a0 > 0) { ctx.fillStyle = "rgba(" + st.D.col + "," + (0.35 * a0).toFixed(3) + ")"; ctx.fillRect(0, 0, VW, VH); }
  } else if (id == "sun") {
    // خيوط الشمس تنزل من الشرق (اليمين فوق) مائلة لليسار
    ctx.globalCompositeOperation = "lighter";
    for (var k2 = 0; k2 < 6; k2++) {
      var ph = h2(k2, 0, 940), wdt = 30 + h2(k2, 1, 941) * 70, a1 = (0.17 + 0.08 * Math.sin(now * 0.4 + ph * 6)) * I;
      var x0 = VW * (0.15 + k2 * 0.22) + Math.sin(now * 0.05 + ph * 5) * 30, dx = -VH * 0.6;
      var g2 = ctx.createLinearGradient(x0, 0, x0 + dx, VH);
      g2.addColorStop(0, "rgba(255,236,170," + a1.toFixed(3) + ")"); g2.addColorStop(0.7, "rgba(255,226,150," + (a1 * 0.5).toFixed(3) + ")"); g2.addColorStop(1, "rgba(255,220,140,0)");
      ctx.fillStyle = g2; ctx.beginPath();
      ctx.moveTo(x0, 0); ctx.lineTo(x0 + wdt, 0); ctx.lineTo(x0 + wdt + dx, VH); ctx.lineTo(x0 + dx, VH); ctx.closePath(); ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "rgba(255,196,100," + (0.12 * I).toFixed(3) + ")"; ctx.fillRect(0, 0, VW, VH);
  }
  ctx.restore();
}
// ======================================================================
// ---- طبقات الجو: الأرض المبلولة وبقع الماء، التراب، الصقيع، الضباب، ظل الغيوم، قوس قزح، السراب، الغيوم ----
// ======================================================================
function wxSm(a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
// بقع الماء: أماكن ثابتة عشوائية بالمدينة (برا البيوت والنهر)، تبان أكثر كل ما زاد البلل
var PUD = null, PUDS = null;
function pudBuild() {
  PUD = []; var G = 64, gx, gy;
  for (gy = 40; gy < RIVER_S - 60; gy += G) for (gx = 20; gx < WW - 20; gx += G) {
    var cx = gx / G | 0, cy = gy / G | 0;
    if (h2(cx, cy, 951) > 0.4) continue;
    var x = gx + 8 + h2(cx, cy, 952) * (G - 16), y = gy + 8 + h2(cx, cy, 953) * (G - 16), sz = 0.55 + h2(cx, cy, 956) * 0.75;
    if (bAt(x, y) || bAt(x - 16 * sz, y) || bAt(x + 16 * sz, y) || bAt(x, y - 9) || bAt(x, y + 9)) continue;
    PUD.push({ x: x, y: y, th: h2(cx, cy, 954), v: Math.floor(h2(cx, cy, 955) * 6), sz: sz, fl: h2(cx, cy, 957) < 0.5, ph: h2(cx, cy, 958) * 9 });
  }
  // أشكال البقع بكسلات (بكسل = وحدة): تراب مبلول حولها + حافة غامقة + ماء يعكس السما + لمعات
  PUDS = [];
  for (var k = 0; k < 6; k++) {
    var W = 40, H = 22, c = mk(W, H), g = c.getContext("2d"), im = g.createImageData(W, H), d = im.data;
    var bl = [[20, 11, 14, 6.5]];
    for (var j = 0; j < 3; j++) bl.push([9 + h2(k, j, 961) * 22, 7 + h2(k, j, 962) * 8, 5 + h2(k, j, 963) * 8, 3 + h2(k, j, 964) * 3.5]);
    for (var y2 = 0; y2 < H; y2++) for (var x2 = 0; x2 < W; x2++) {
      var f = -9;
      bl.forEach(function (e) { var ex = (x2 + 0.5 - e[0]) / e[2], ey = (y2 + 0.5 - e[1]) / e[3], q = 1 - ex * ex - ey * ey; if (q > f) f = q; });
      f += (h2(x2, y2 + k * 50, 965) - 0.5) * 0.16;
      var o = (y2 * W + x2) * 4, r, gg, b, a;
      if (f <= 0) { if (f > -0.25) { r = 34; gg = 40; b = 36; a = 60; } else continue; }
      else if (f < 0.13) { r = 62; gg = 76; b = 90; a = 200; }
      else { var sky = Math.max(0, Math.min(1, 1 - (y2 + x2 * 0.25) / (H * 0.95))); r = 92 + sky * 74; gg = 110 + sky * 76; b = 134 + sky * 74; a = 210; }
      if (f > 0.22 && h2(x2, y2, 966 + k) > 0.972) { r = 236; gg = 243; b = 252; a = 235; }
      d[o] = r; d[o + 1] = gg; d[o + 2] = b; d[o + 3] = a;
    }
    g.putImageData(im, 0, 0); PUDS.push(c);
  }
}
function pudVis(P) { return wxSm(P.th * 0.75, P.th * 0.75 + 0.25, WX.wet); }
// هل النقطة داخل بقعة ماء؟ (لصوت الخطوات)
function wxPuddleAt(x, y) {
  if (WX.wet < 0.05) return false;
  if (!PUD) pudBuild();
  for (var i = 0; i < PUD.length; i++) {
    var P = PUD[i]; if (Math.abs(P.x - x) > 30 || Math.abs(P.y - y) > 16) continue;
    var v = pudVis(P); if (v < 0.3) continue;
    var k = P.sz * (0.55 + 0.45 * v), dx = (x - P.x) / (15 * k), dy = (y - P.y) / (7.5 * k);
    if (dx * dx + dy * dy < 1) return true;
  }
  return false;
}
// ---- طبقة الأرض (تحت البيوت والأشجار) ----
function drawWxGround(s, vx0, vy0, vx1, vy1) {
  var t = performance.now() / 1000, I, x, y;
  if (WX.wet > 0.02) {
    ctx.fillStyle = "rgba(18,26,34," + (0.12 * WX.wet).toFixed(3) + ")"; ctx.fillRect(vx0, vy0, vx1 - vx0, vy1 - vy0); // أرض مبلولة أغمق
    if (!PUD) pudBuild();
    var rain = Math.min(1, wxIs("drizzle") + wxIs("thunder") + wxIs("hail"));
    PUD.forEach(function (P) {
      if (P.x < vx0 - 30 || P.x > vx1 + 30 || P.y < vy0 - 20 || P.y > vy1 + 20) return;
      var v = pudVis(P); if (v <= 0.01) return;
      var k = P.sz * (0.55 + 0.45 * v), w = 40 * k, h = 22 * k;
      ctx.globalAlpha = Math.min(1, v * 1.4);
      if (P.fl) { ctx.save(); ctx.translate(P.x, P.y); ctx.scale(-1, 1); ctx.drawImage(PUDS[P.v], -w / 2, -h / 2, w, h); ctx.restore(); }
      else ctx.drawImage(PUDS[P.v], P.x - w / 2, P.y - h / 2, w, h);
      if (rain > 0.05) { // حلقات قطرات المطر على البقعة
        ctx.strokeStyle = "rgba(222,234,248,0.7)"; ctx.lineWidth = 0.5;
        for (var j = 0; j < 3; j++) {
          var ph = t * 1.7 + P.ph + j * 0.33, u = ph % 1, cyc = Math.floor(ph);
          var rx = (h2(cyc, j, P.v * 7 + 970) - 0.5) * 16 * k, ry = (h2(cyc, j, 971) - 0.5) * 5 * k;
          ctx.globalAlpha = (1 - u) * rain * v; ctx.beginPath(); ctx.ellipse(P.x + rx, P.y + ry, 0.6 + u * 4, 0.25 + u * 1.6, 0, 0, 6.3); ctx.stroke();
        }
      }
    });
    ctx.globalAlpha = 1;
  }
  I = wxIs("hail");
  if (I > 0.05) { // حبات البرَد متجمعة على الأرض
    var G = Math.max(5, 3 / s);
    ctx.fillStyle = "rgba(246,250,255,0.92)";
    for (y = Math.floor(vy0 / G) * G; y < vy1; y += G) for (x = Math.floor(vx0 / G) * G; x < vx1; x += G) {
      var cx = Math.round(x / G), cy = Math.round(y / G); if (h2(cx, cy, 975) > I * 0.4) continue;
      ctx.fillRect(x + h2(cx, cy, 976) * G, y + h2(cx, cy, 977) * G, Math.max(0.8, 1 / s), Math.max(0.8, 1 / s));
    }
  }
  I = wxIs("haze");
  if (I > 0.05) { // السراب: لمعة كأنها ماء على الأسفلت تتموج
    var G2 = 110;
    for (y = Math.floor(vy0 / G2) * G2; y < vy1; y += G2) for (x = Math.floor(vx0 / G2) * G2; x < vx1; x += G2) {
      var mx0 = Math.round(x / G2), my0 = Math.round(y / G2); if (h2(mx0, my0, 980) > 0.6) continue;
      var mx = x + h2(mx0, my0, 981) * G2, my = y + h2(mx0, my0, 982) * G2;
      if (clsAt(mx, my) != 2) continue;
      var a = I * (0.34 + 0.16 * Math.sin(t * 2.3 + mx0 * 3 + my0 * 5));
      ctx.save(); ctx.translate(mx, my); ctx.scale(1, 0.3);
      var gr = ctx.createRadialGradient(0, 0, 0, 0, 0, 28);
      gr.addColorStop(0, "rgba(200,218,240," + a.toFixed(3) + ")"); gr.addColorStop(1, "rgba(200,218,240,0)");
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, 28, 0, 6.3); ctx.fill(); ctx.restore();
      ctx.fillStyle = "rgba(238,244,252," + (a * 0.8).toFixed(3) + ")";
      for (var j2 = 0; j2 < 3; j2++) { var wv = Math.sin(t * 5 + j2 * 2 + mx0) * 3; ctx.fillRect(mx - 12 + wv, my - 3 + j2 * 3, 24 - Math.abs(wv) * 2, 0.6); }
    }
  }
}
// ---- طبقة الجو (فوق الأرض والأسطح، بس مو داخل البيت المفتوح) ----
function drawAtmos(s, vb, vx0, vy0, vx1, vy1) {
  var D = WX.dust, fr = wxIs("frost"), fg = wxIs("fog"), oc = wxOC();
  if (!(D && D.a > 0.01) && fr < 0.01 && fg < 0.01 && oc < 0.01) return;
  var t = performance.now() / 1000, iv = vb.filter(inView), x, y;
  ctx.save(); ctx.imageSmoothingEnabled = true;
  if (iv.length) {
    ctx.beginPath(); ctx.rect(vx0 - 50, vy0 - 50, vx1 - vx0 + 100, vy1 - vy0 + 100);
    iv.forEach(function (b) { bldRects(b, EXUW + OUTDN).forEach(function (r) { ctx.moveTo(r[0], r[1]); ctx.lineTo(r[0], r[1] + r[3]); ctx.lineTo(r[0] + r[2], r[1] + r[3]); ctx.lineTo(r[0] + r[2], r[1]); ctx.closePath(); }); });
    ctx.clip();
  }
  if (D && D.a > 0.01) wxDrawDust(D, vx0, vy0, vx1, vy1);
  if (fr > 0.01) { // صقيع: كل شيء مغطى بطبقة بيضاء مزرقة تلمع
    ctx.fillStyle = "rgba(216,232,252," + (0.28 * fr).toFixed(3) + ")"; ctx.fillRect(vx0, vy0, vx1 - vx0, vy1 - vy0);
    var G = Math.max(8, 4 / s), z = Math.max(0.5, 1 / s);
    ctx.fillStyle = "#ffffff";
    for (y = Math.floor(vy0 / G) * G; y < vy1; y += G) for (x = Math.floor(vx0 / G) * G; x < vx1; x += G) {
      var cx = Math.round(x / G), cy = Math.round(y / G), ph = h2(cx, cy, 995), a = Math.sin(t * (0.8 + ph * 2) + ph * 40);
      if (a < 0.75) continue;
      ctx.globalAlpha = fr * (a - 0.75) * 4; var sx = x + h2(cx, cy, 996) * G, sy = y + h2(cx, cy, 997) * G;
      ctx.fillRect(sx - z, sy, z * 3, z); ctx.fillRect(sx, sy - z, z, z * 3);
    }
    ctx.globalAlpha = 1;
  }
  if (oc > 0.01) wxCloudShade(oc, vx0, vy0, vx1, vy1);
  if (fg > 0.01) wxFog(fg, vx0, vy0, vx1, vy1);
  ctx.restore();
}
// التراب بعد العاصفة الترابية: يبقى بالشريط اللي مرت فيه (على الأرض والحشيش والأسطح) ويخف لين يروح
var DUSTP = null;
function wxDrawDust(D, vx0, vy0, vx1, vy1) {
  if (!DUSTP) {
    var N = 96, c = mk(N, N), g = c.getContext("2d"), im = g.createImageData(N, N), d = im.data;
    for (var i = 0; i < N * N; i++) {
      var x = i % N, y = i / N | 0, n = h2(x, y, 990), o = i * 4, a = 46 + h2(x >> 3, y >> 3, 991) * 34;
      if (n > 0.85) { d[o] = 216; d[o + 1] = 186; d[o + 2] = 132; a = 160; }
      else if (n < 0.07) { d[o] = 146; d[o + 1] = 112; d[o + 2] = 70; a = 130; }
      else { d[o] = 198; d[o + 1] = 162; d[o + 2] = 108; }
      d[o + 3] = a;
    }
    g.putImageData(im, 0, 0); DUSTP = ctx.createPattern(c, "repeat");
  }
  var R = D.R, x0 = WW + R + 250, x1 = -R - 250, SW = 40;
  ctx.fillStyle = DUSTP;
  for (var xx = Math.floor(Math.max(vx0, D.xm) / SW) * SW; xx < vx1; xx += SW) {
    var k = (xx + SW / 2 - x0) / (x1 - x0), yc = D.y + D.dy * k, fe = wxSm(D.xm, D.xm + 240, xx) * Math.min(1, D.a);
    for (var q = 0; q < 3; q++) {
      var hh = R * [1, 0.72, 0.45][q]; if (yc + hh < vy0 || yc - hh > vy1) continue;
      ctx.globalAlpha = fe * [0.34, 0.34, 0.36][q]; ctx.fillRect(xx, yc - hh, SW + 0.5, hh * 2);
    }
  }
  ctx.globalAlpha = 1;
}
// الضباب: نسيج ناعم يتكرر ويمشي ببطء لليسار، أكثف قرب النهر
var FOGT = null;
function wxFog(I, vx0, vy0, vx1, vy1) {
  if (!FOGT) {
    var N = 64; FOGT = mk(N, N); var g = FOGT.getContext("2d"), im = g.createImageData(N, N), d = im.data;
    for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) {
      var u = x / N * 6.2832, v = y / N * 6.2832;
      var n = 0.5 + 0.24 * Math.sin(u + 2 * Math.sin(v)) + 0.18 * Math.sin(2 * v + Math.cos(2 * u) * 1.5) + 0.1 * Math.sin(3 * u + 2 * v + 1);
      var o = (y * N + x) * 4; d[o] = 224; d[o + 1] = 229; d[o + 2] = 235; d[o + 3] = Math.max(0, Math.min(255, (n - 0.15) * 290));
    }
    g.putImageData(im, 0, 0);
  }
  var am = absMin();
  if (!FOGT.pat) FOGT.pat = ctx.createPattern(FOGT, "repeat");
  function tile(sz, off, a, ya, yb) { // نمط يتكرر بدون خطوط بين القطع
    var y0 = Math.max(vy0, ya), y1 = Math.min(vy1, yb); if (y1 <= y0) return;
    var k = sz / 64; ctx.save(); ctx.globalAlpha = a; ctx.translate(-off, 0); ctx.scale(k, k);
    ctx.fillStyle = FOGT.pat; ctx.fillRect((vx0 + off) / k, y0 / k, (vx1 - vx0) / k, (y1 - y0) / k); ctx.restore();
  }
  tile(700, (am * 3) % 700, 0.5 * I, -1e5, 1e5);
  tile(1088, (am * 5.5) % 1088, 0.35 * I, -1e5, 1e5);
  var ry = RIVER_S - 520;
  if (vy1 > ry) {
    var g2 = ctx.createLinearGradient(0, ry, 0, RIVER_S + 60);
    g2.addColorStop(0, "rgba(222,228,234,0)"); g2.addColorStop(0.75, "rgba(222,228,234," + (0.5 * I).toFixed(3) + ")"); g2.addColorStop(1, "rgba(222,228,234," + (0.62 * I).toFixed(3) + ")");
    ctx.globalAlpha = 1; ctx.fillStyle = g2; ctx.fillRect(vx0, Math.max(vy0, ry), vx1 - vx0, vy1 - Math.max(vy0, ry));
  }
  ctx.globalAlpha = 1; ctx.fillStyle = "rgba(214,220,228," + (0.22 * I).toFixed(3) + ")"; ctx.fillRect(vx0, vy0, vx1 - vx0, vy1 - vy0);
}
// ---- الغيوم: حقل غيوم ثابت يمشي من اليمين لليسار (مع وقت اللعبة) ----
var CLD = null, CLD_X0 = -MX - 900, CLD_SPAN = WW + 2 * MX + 1800, CLD_Y0 = -MYT - 300, CLD_H = WH + MYT + MYB + 600;
function cldBuild() {
  CLD = { spr: [], sh: [], list: [] };
  for (var k = 0; k < 5; k++) {
    var W = 200, H = 110, c = mk(W, H), g = c.getContext("2d");
    for (var j = 0; j < 26; j++) {
      var e = h2(k, j, 1001), px = 28 + e * (W - 56), py = 34 + h2(k, j, 1002) * (H - 66) + Math.abs(e - 0.5) * 22, r = 12 + h2(k, j, 1003) * 24 * (1 - Math.abs(e - 0.5));
      var gr = g.createRadialGradient(px, py, 0, px, py, r);
      gr.addColorStop(0, "rgba(255,255,255,0.8)"); gr.addColorStop(0.6, "rgba(255,255,255,0.45)"); gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr; g.beginPath(); g.arc(px, py, r, 0, 6.3); g.fill();
    }
    g.globalCompositeOperation = "source-atop"; // أسفل الغيمة أغمق
    var lg = g.createLinearGradient(0, 0, 0, H);
    lg.addColorStop(0, "rgba(255,255,255,0)"); lg.addColorStop(0.55, "rgba(150,160,178,0.28)"); lg.addColorStop(1, "rgba(104,114,134,0.6)");
    g.fillStyle = lg; g.fillRect(0, 0, W, H);
    CLD.spr.push(c);
    var c2 = mk(W, H), g2 = c2.getContext("2d"); g2.drawImage(c, 0, 0); g2.globalCompositeOperation = "source-in"; g2.fillStyle = "#0a1222"; g2.fillRect(0, 0, W, H);
    CLD.sh.push(c2);
  }
  for (var i = 0; i < 40; i++) CLD.list.push({ bx: h2(i, 1, 1010), by: h2(i, 2, 1011), sc: 0.75 + h2(i, 3, 1012) * 0.9, v: i % 5, o: h2(i, 4, 1013) * 0.85 });
}
function cldPos(c, oc) {
  var x = CLD_X0 + (((c.bx * CLD_SPAN - absMin() * 6) % CLD_SPAN) + CLD_SPAN) % CLD_SPAN;
  return { x: x, y: CLD_Y0 + c.by * CLD_H, w: 800 * c.sc, h: 440 * c.sc, a: wxSm(c.o, c.o + 0.15, oc) };
}
// ظل الغيوم: خفيف، لليسار ونازل (الشمس من اليمين)، يمشي معها على الأرض وعلى البيوت من برا
function wxCloudShade(oc, vx0, vy0, vx1, vy1) {
  if (!CLD) cldBuild();
  var day = 1 - nightAmt(); if (day < 0.02) return;
  CLD.list.forEach(function (c) {
    var p = cldPos(c, oc); if (p.a <= 0) return;
    var sx = p.x - 140, sy = p.y + 90;
    if (sx > vx1 || sx + p.w < vx0 || sy > vy1 || sy + p.h < vy0) return;
    ctx.globalAlpha = 0.36 * p.a * day; ctx.drawImage(CLD.sh[c.v], sx, sy, p.w, p.h);
  });
  ctx.globalAlpha = 1;
}
// ---- طبقة السما (فوق كل شيء، قبل الليل) ----
function drawSky(s) {
  var oc = wxOC(), hz = wxIs("haze"), rb = wxIs("rainbow");
  if (hz > 0.02) wxHaze(hz);
  if (oc > 0.01) { // الشمس اختفت: الألوان أبهت والإضاءة أخف
    if (ctx.overcast) ctx.overcast(+(0.38 * oc).toFixed(3), 168, 176, 192, +(0.5 * oc).toFixed(3)); else {
    ctx.save(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = "saturation"; ctx.fillStyle = "rgba(128,128,128," + (0.38 * oc).toFixed(3) + ")"; ctx.fillRect(0, 0, VW, VH);
    ctx.globalCompositeOperation = "multiply"; ctx.fillStyle = "rgba(168,176,192," + (0.5 * oc).toFixed(3) + ")"; ctx.fillRect(0, 0, VW, VH);
    ctx.restore(); }
  }
  if (rb > 0.01) wxRainbow(rb, s);
  if (oc > 0.01 && zoom < 2.15) wxSkyClouds(oc, s);
}
// قوس قزح شفاف يمتد فوق المدينة (بعكس الشمس: جهة الغرب)
function wxRainbow(I, s) {
  var cx = WW * 0.4, cy = WH + 460, R0 = 1560, BW = 22, NS = 56, A0 = Math.PI + 0.1, A1 = 2 * Math.PI - 0.1;
  var COL = ["255,64,64", "255,150,44", "255,234,84", "84,214,96", "72,150,255", "92,84,224", "166,84,222"];
  ctx.save(); ctx.lineWidth = BW + 0.6; ctx.lineCap = "butt";
  for (var ci = 0; ci < 7; ci++) {
    var r = R0 + (6 - ci) * BW;
    for (var k = 0; k < NS; k++) {
      var m = Math.sin((k + 0.5) / NS * Math.PI);
      ctx.strokeStyle = "rgba(" + COL[ci] + "," + (0.2 * I * Math.pow(m, 0.7)).toFixed(3) + ")";
      ctx.beginPath(); ctx.arc(cx, cy, r, A0 + (A1 - A0) * k / NS, A0 + (A1 - A0) * (k + 1) / NS); ctx.stroke();
    }
  }
  ctx.globalCompositeOperation = "screen"; ctx.lineWidth = 140; // السما داخل القوس أفتح شوي
  ctx.strokeStyle = "rgba(255,255,255," + (0.05 * I).toFixed(3) + ")"; ctx.beginPath(); ctx.arc(cx, cy, R0 - 80, A0, A1); ctx.stroke();
  ctx.restore();
}
// التموّج الحراري: شرائح أفقية من الشاشة تتزحزح يمين ويسار (أقوى تحت)
var HZC = null;
function wxHaze(I) {
  var W = cv.width, H = cv.height, st = Math.max(2, Math.round(3 * dpr)), y0 = Math.floor(H * 0.15), t = performance.now() / 1000;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
  var L = []; // [الصف، الإزاحة]
  for (var y = y0; y < H; y += st) {
    var yy = y / dpr, dx = Math.round(Math.sin(yy * 0.09 + t * 7) * (0.6 + 0.4 * Math.sin(yy * 0.013 - t * 1.3)) * 1.6 * dpr * I * (0.3 + 0.7 * (y - y0) / (H - y0)));
    if (dx) L.push(y, dx);
  }
  // نسخة واحدة من الإطار تُؤخذ منها كل الشرائح: رسم الشاشة على نفسها لكل شريحة ينسخها كلها كل مرة
  if (ctx.selfRows) ctx.selfRows(L, st);
  else if (L.length) {
    if (!HZC) HZC = document.createElement("canvas");
    if (HZC.width !== W || HZC.height !== H) { HZC.width = W; HZC.height = H; }
    HZC.getContext("2d").drawImage(cv, 0, 0);
    for (var i = 0; i < L.length; i += 2) { var sh = Math.min(st, H - L[i]); ctx.drawImage(HZC, 0, L[i], W, sh, L[i + 1], L[i], W, sh); }
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = "rgba(255,206,140," + (0.07 * I).toFixed(3) + ")"; ctx.fillRect(0, 0, VW, VH);
  ctx.restore();
}
// الغيوم من فوق: لما تبعد الكاميرا (Zoom out) تدخل بالغيوم تدريجيًا (ضباب أبيض) ثم تطلع فوقها وتشوفها تحتك
function wxSkyClouds(oc, s) {
  if (!CLD) cldBuild();
  var ZC = 2.15, P = ZC / (ZC - zoom), app = wxSm(ZC, 1.8, zoom), inside = oc * Math.exp(-Math.pow((zoom - 1.86) / 0.17, 2));
  ctx.save(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.imageSmoothingEnabled = true;
  var k = s * P;
  CLD.list.forEach(function (c) {
    var p = cldPos(c, oc); if (p.a <= 0) return;
    var sx = VW / 2 + (p.x - cam.x) * k, sy = VH / 2 + (p.y - cam.y) * k, w = p.w * k, h = p.h * k;
    if (sx > VW || sx + w < 0 || sy > VH || sy + h < 0) return;
    ctx.globalAlpha = Math.min(1, 0.9 * p.a * app); ctx.drawImage(CLD.spr[c.v], sx, sy, w, h);
  });
  if (inside > 0.01) { ctx.globalAlpha = 1; ctx.fillStyle = "rgba(228,232,238," + (0.78 * inside).toFixed(3) + ")"; ctx.fillRect(0, 0, VW, VH); }
  ctx.restore();
}
// وميض البرق (فوق كل شيء حتى بالليل)
function drawFlash() {
  if (WX.flash <= 0) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = "rgba(228,236,255," + (WX.flash * 0.5).toFixed(3) + ")"; ctx.fillRect(0, 0, VW, VH);
  if (WX.flash > 0.75 && WX.bolt) { // صاعقة متعرجة
    var s = scale(), bx = VW / 2 + (WX.bolt.x - cam.x) * s, by = VH / 2 + (WX.bolt.y - cam.y) * s, x = bx + 60, y = -10, i = 0;
    ctx.strokeStyle = "rgba(255,255,255,0.95)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y);
    while (y < by && i < 40) { y += 14 + h2(i, 1, WX.bolt.sd) * 16; x += (h2(i, 2, WX.bolt.sd) - 0.65) * 22; ctx.lineTo(x, y); i++; }
    ctx.stroke();
  }
}

// ======================================================================
// ---- GL2D: يُرسم إطار العالم كله بـ WebGL (معالج الرسوم) بواجهة Canvas 2D نفسها ----
//   كل كود الرسم في اللعبة يبقى كما هو (ctx.fillRect، ctx.drawImage، المسارات، التدرجات، النصوص...)،
//   لكن ctx الرئيسي صار كائنًا يجمع هذه الأوامر في دفعات ويرسمها بمعالج الرسوم.
//   الصور واللوحات الجانبية (الرسوم المخبوزة مرة) تُرفع إلى معالج الرسوم مرة واحدة،
//   وتُرفع ثانية فقط إن تغيّرت (كل لوحة 2D تحمل رقم إصدار يزيد مع أي رسم عليها).
//   ذاكرة معالج الرسوم محدودة: الصور التي لم تُستعمل منذ مدة تُحذف منه، وتُرفع ثانية حين تلزم.
//   لو لم يتوفر WebGL (أو أُطفئ من الإعدادات) يُستعمل Canvas 2D العادي.
// ======================================================================
(function () {
  var P = CanvasRenderingContext2D.prototype;
  ["fillRect", "clearRect", "strokeRect", "fill", "stroke", "drawImage", "putImageData", "fillText", "strokeText"].forEach(function (k) {
    var f = P[k]; if (!f) return;
    P[k] = function () { var c = this.canvas; if (c) c.__glv = (c.__glv | 0) + 1; return f.apply(this, arguments); };
  });
  ["width", "height"].forEach(function (k) {
    var d = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, k); if (!d || !d.set) return;
    Object.defineProperty(HTMLCanvasElement.prototype, k, { configurable: true, enumerable: d.enumerable, get: d.get, set: function (v) { this.__glv = (this.__glv | 0) + 1; d.set.call(this, v); } });
  });
})();
function GL2D(canvas) {
  var gl = null;
  try { gl = canvas.getContext("webgl", { alpha: false, antialias: false, stencil: true, depth: false, premultipliedAlpha: true, preserveDrawingBuffer: false, powerPreference: "high-performance" }); } catch (e) { gl = null; }
  if (!gl) { try { gl = canvas.getContext("webgl", { alpha: false, stencil: true, depth: false, antialias: false }); } catch (e) { gl = null; } } // الجهاز المشغول قد يرفض الطلب الأول
  if (!gl) return null;
  var VS = "attribute vec2 p;attribute vec2 t;attribute vec4 c;uniform vec2 R;varying vec2 vt;varying vec4 vc;" +
    "void main(){vt=t;vc=c;gl_Position=vec4(p.x/R.x*2.0-1.0,1.0-p.y/R.y*2.0,0.0,1.0);}";
  var FS = "precision highp float;varying vec2 vt;varying vec4 vc;uniform sampler2D T;uniform sampler2D B;uniform sampler2D M;uniform int md;uniform vec2 R;" +
    "uniform mat3 iv;uniform vec4 g1;uniform vec4 g2;uniform vec4 sc[8];uniform float st[8];uniform int ns;uniform vec4 pt;uniform vec2 ps;uniform int pf;uniform int bl;uniform vec4 mk;uniform vec4 fc;uniform vec4 mch;uniform int mm;uniform vec3 mw;" +
    "vec4 grad(float x){x=clamp(x,0.0,1.0);vec4 r=sc[0];for(int i=1;i<8;i++){if(i>=ns)break;if(x>=st[i-1]){float d=st[i]-st[i-1];float k=d>0.0?clamp((x-st[i-1])/d,0.0,1.0):1.0;r=mix(sc[i-1],sc[i],k);}}return vec4(r.rgb*r.a,r.a);}" +
    "float hs(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}" +
    "float lum(vec3 c){return dot(c,vec3(0.3,0.59,0.11));}" +
    "vec3 clipc(vec3 c){float l=lum(c);float n=min(c.r,min(c.g,c.b));float x=max(c.r,max(c.g,c.b));if(n<0.0)c=l+(c-l)*l/(l-n);if(x>1.0)c=l+(c-l)*(1.0-l)/(x-l);return c;}" +
    "void main(){vec2 dv=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);vec2 u=(iv*vec3(dv,1.0)).xy;vec4 o;" +
    "if(md==0){vec4 s=texture2D(T,vt);o=vt.x<-0.5?vc:s*vc;}" +
    "else if(md==1){vec2 d=g1.zw-g1.xy;float L=dot(d,d);o=grad(L>0.0?dot(u-g1.xy,d)/L:0.0)*vc.a;}" +
    "else if(md==2){float r=length(u-g2.xy);o=grad(g1.w>g1.z?(r-g1.z)/(g1.w-g1.z):0.0)*vc.a;}" +
    "else if(md==3){vec2 q=(u-pt.xy)/pt.zw;if(pf==1)q=fract(q);o=texture2D(T,q)*vc.a;}" +
    "else if(md==4){vec2 q=(u-pt.xy)/pt.zw;vec4 s=texture2D(T,q);float m=dot(texture2D(M,(u-mk.xy)/mk.zw),mch);vec2 tx=floor(q*ps);float d=hs(tx);float d2=hs(tx+vec2(17.0,29.0));float a;" +
    "if(mm==0){if(m>0.82+(d-0.5)*0.16)a=1.0;else if(m>0.22)a=d2<(m-0.22)*1.8?1.0:0.25;else a=d2<m*0.35?1.0:m/0.22*0.25;if(m<0.002)a=0.0;}" +
    "else{vec2 wq=u/1.7;vec2 wi=floor(wq);vec2 wf=fract(wq);wf=wf*wf*(3.0-2.0*wf);float vn=mix(mix(hs(wi),hs(wi+vec2(1.0,0.0)),wf.x),mix(hs(wi+vec2(0.0,1.0)),hs(wi+vec2(1.0,1.0)),wf.x),wf.y);" +
    "float e=m+(vn-0.5)*mw.x+(d-0.5)*mw.y;a=e>0.5-(s.a>0.998?mw.z:0.0)?1.0:0.0;if(m<0.01)a=0.0;}o=s*a*vc.a;}" +
    "else{vec3 d=texture2D(B,gl_FragCoord.xy/R).rgb;vec3 s=fc.rgb;vec3 r;" +
    "if(bl==1){vec3 e=mix(sqrt(d),((16.0*d-12.0)*d+4.0)*d,step(d,vec3(0.25)));r=mix(d-(1.0-2.0*s)*d*(1.0-d),d+(2.0*s-1.0)*(e-d),step(0.5,s));}" +
    "else if(bl==2){float ss=max(s.r,max(s.g,s.b))-min(s.r,min(s.g,s.b));float mn=min(d.r,min(d.g,d.b));float mx=max(d.r,max(d.g,d.b));vec3 c=mx>mn?(d-mn)*ss/(mx-mn):vec3(0.0);r=clipc(c+(lum(d)-lum(c)));}" +
    "else if(bl==3){r=mix(2.0*s*d,1.0-2.0*(1.0-s)*(1.0-d),step(0.5,d));}" +
    "else if(bl==4){r=min(s,d);}else if(bl==5){r=max(s,d);}else if(bl==6){r=clipc(s+(lum(d)-lum(s)));}else r=s;" +
    "o=vec4(mix(d,r,fc.a),1.0);}" +
    "gl_FragColor=o;}";
  // برنامج خفيف للصور والمستطيلات الملونة (أغلب الشاشة)، والبرنامج الكامل للتدرجات والنقوش والمزج وحدها
  var FSQ = "precision highp float;varying vec2 vt;varying vec4 vc;uniform sampler2D T;void main(){gl_FragColor=vt.x<-0.5?vc:texture2D(T,vt)*vc;}";
  // الغيم وحده (v217): تبهيت الألوان ثم تعتيمها في خطوة واحدة. كان يمر بالبرنامج الكامل على الشاشة كلها ثم يُعاد رسمها للتعتيم
  var FSO = "precision highp float;uniform sampler2D B;uniform vec2 R;uniform vec4 k;void main(){vec3 d=texture2D(B,gl_FragCoord.xy/R).rgb;d=mix(d,vec3(dot(d,vec3(0.3,0.59,0.11))),k.a);gl_FragColor=vec4(d*k.rgb,1.0);}";
  // ---- أوامر الإطار (v198): تُجمع كلها ثم تُنفَّذ مرة واحدة في آخره ----
  //   كانت كل دفعة تكتب على مخزن الرؤوس نفسه ومعالج الرسوم لم يفرغ منه بعد (نحو 300 مرة في الإطار)، فينسخ الآيباد المخزن كاملًا كل مرة.
  //   الآن تُرفع رؤوس الإطار كلها برفعة واحدة. كل أمر رسم يمر بـ R، ولا يُنادى gl مباشرة إلا لرفع الصور (قبل التنفيذ).
  var FBON = true, WANT = false, INT = false, GRD = false, SPN = 0, SPP = 0, TG = null, SPR = [], SNP = null, RB = null, onScr = false, dirty = false, CQ = [], SUB = 1, qs = 0, bPr = -1, STT = { dr: 0, q: 0, up: 0, fr: 0, ms: 0, cul: 0 };
  function R(f, a, b, c, d, e, h, i, j) { CQ.push(f, arguments.length - 1, a, b, c, d, e, h, i, j); }
  function submit() {
    flush();
    if (CQ.length) {
      var t0 = performance.now(), i, f, n;
      if (nq) { gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bufferData(gl.ARRAY_BUFFER, VB.subarray(0, nq * 32), gl.DYNAMIC_DRAW); }
      for (i = 0; i < CQ.length; i += 10) { f = CQ[i]; n = CQ[i + 1];
        if (n == 1) gl[f](CQ[i + 2]); else if (n == 2) gl[f](CQ[i + 2], CQ[i + 3]); else if (n == 3) gl[f](CQ[i + 2], CQ[i + 3], CQ[i + 4]); else if (n == 4) gl[f](CQ[i + 2], CQ[i + 3], CQ[i + 4], CQ[i + 5]);
        else if (n == 5) gl[f](CQ[i + 2], CQ[i + 3], CQ[i + 4], CQ[i + 5], CQ[i + 6]); else gl[f](CQ[i + 2], CQ[i + 3], CQ[i + 4], CQ[i + 5], CQ[i + 6], CQ[i + 7], CQ[i + 8], CQ[i + 9]); }
      CQ.length = 0; STT.ms += performance.now() - t0;
    }
    STT.q += nq; nq = qs = nt = 0; bTex = null; SUB++;
  }
  function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }
  // كل ما يعيش داخل معالج الرسوم يُبنى هنا، ويُبنى من جديد في مكانه إن سحب الجهاز سياق الرسم ثم أعاده
  var pr, pq, po, UO = {}, U = {}, UQ, aP = 0, aT = 1, aC = 2, MAXQ = 16384, VB = new Float32Array(MAXQ * 4 * 8), nq = 0, nt = 0, vbo, ibo, IB = new Uint16Array(MAXQ * 6), WHITE, BACK, BW = 0, BH = 0;
  for (var q = 0; q < MAXQ; q++) { IB[q * 6] = q * 4; IB[q * 6 + 1] = q * 4 + 1; IB[q * 6 + 2] = q * 4 + 2; IB[q * 6 + 3] = q * 4; IB[q * 6 + 4] = q * 4 + 2; IB[q * 6 + 5] = q * 4 + 3; }
  function glInit() {
  function mkPr(fs) { var o = gl.createProgram(); gl.attachShader(o, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(o, sh(gl.FRAGMENT_SHADER, fs)); gl.bindAttribLocation(o, 0, "p"); gl.bindAttribLocation(o, 1, "t"); gl.bindAttribLocation(o, 2, "c"); gl.linkProgram(o); if (!gl.getProgramParameter(o, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(o)); return o; }
  try { pr = mkPr(FS); pq = mkPr(FSQ); po = mkPr(FSO); }
  catch (e) { try { console.log("GL2D: " + e.message); } catch (e2) {} return false; }
  gl.useProgram(pq); gl.uniform1i(gl.getUniformLocation(pq, "T"), 0); UQ = gl.getUniformLocation(pq, "R");
  gl.useProgram(po); gl.uniform1i(gl.getUniformLocation(po, "B"), 1); UO.R = gl.getUniformLocation(po, "R"); UO.k = gl.getUniformLocation(po, "k");
  gl.useProgram(pr);
  ["T", "B", "M", "md", "R", "iv", "g1", "g2", "sc", "st", "ns", "pt", "ps", "pf", "bl", "mk", "fc", "mch", "mm", "mw"].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });
  gl.uniform1i(U.T, 0); gl.uniform1i(U.B, 1); gl.uniform1i(U.M, 2);
  vbo = gl.createBuffer(); ibo = gl.createBuffer(); bPr = -1; FBON = true; INT = false; TG = SNP = RB = null; SPR = []; onScr = dirty = false; // موارد سياق ضاع لا تُحذف
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, IB, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bufferData(gl.ARRAY_BUFFER, VB.byteLength, gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(aP); gl.enableVertexAttribArray(aT); gl.enableVertexAttribArray(aC);
  gl.vertexAttribPointer(aP, 2, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(aT, 2, gl.FLOAT, false, 32, 8); gl.vertexAttribPointer(aC, 4, gl.FLOAT, false, 32, 16);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.enable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);
  WHITE = mkTex(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255]));
  BACK = mkTex(); BW = BH = 0; return true;
  }
  var MAXT = gl.getParameter(gl.MAX_TEXTURE_SIZE) || 4096;
  function mkTex() { var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); return t; }
  if (!glInit()) return null;

  // ---- الصور على معالج الرسوم: ذاكرة محدودة، والأقدم استعمالًا يُحذف ----
  var TEXM = new Map(), TBYTES = 0, TBUDGET = 110e6, FRN = 0;
  function isPOT(n) { return (n & (n - 1)) == 0; }
  function texOf(src) {
    var w = src.naturalWidth || src.videoWidth || src.width, h = src.naturalHeight || src.videoHeight || src.height;
    if (!w || !h) return null;
    if (src.tagName == "IMG" && !src.complete) return null;
    var e = TEXM.get(src), v = src.__glv | 0, sk = src.tagName == "IMG" ? src.src : "";
    if (e && e.v === v && e.w === w && e.h === h && e.sk === sk) { e.u = FRN; e.q = SUB; return e; }
    if (e && e.q === SUB) submit(); // تغيّرت صورة رُسمت في هذا الإطار: ينفَّذ ما سبق بشكلها القديم أولًا
    var dr = src._dr; src._dr = null;
    if (dr && e && e.w === w && e.h === h && e.v === dr.v && w <= MAXT && h <= MAXT) { // تغيّر جزء من الصورة وحده (ضوء يومض): يُرفع الجزء (v217)
      var dx = Math.max(0, Math.floor(dr.a) - 1), dy = Math.max(0, Math.floor(dr.b) - 1), dw = Math.min(w, Math.ceil(dr.c) + 1) - dx, dh = Math.min(h, Math.ceil(dr.d) + 1) - dy;
      if (dw > 0 && dh > 0 && dw * dh < w * h * 0.6) try { var dg = src.getContext("2d"), di = dg.getImageData(dx, dy, dw, dh); gl.bindTexture(gl.TEXTURE_2D, e.t); gl.texSubImage2D(gl.TEXTURE_2D, 0, dx, dy, gl.RGBA, gl.UNSIGNED_BYTE, di); STT.up += dw * dh; e.v = src.__glv | 0; e.mip = 0; e.u = FRN; e.q = SUB; bTex = null; return e; } catch (er) {}
    }
    STT.up += w * h;
    if (!e) { e = { t: mkTex(), f: 0, wr: 0, mip: 0 }; TEXM.set(src, e); } else { TBYTES -= e.b; gl.bindTexture(gl.TEXTURE_2D, e.t); }
    var up = src;
    if (w > MAXT || h > MAXT) { var k = MAXT / Math.max(w, h), c = document.createElement("canvas"); c.width = Math.floor(w * k); c.height = Math.floor(h * k); c.getContext("2d").drawImage(src, 0, 0, c.width, c.height); up = c; }
    try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, up); } catch (err) { return null; }
    e.v = v; e.w = w; e.h = h; e.sk = sk; e.u = FRN; e.q = SUB; e.b = w * h * 4; e.pot = isPOT(w) && isPOT(h) && up === src; e.mip = 0; e.f = 0; e.wr = 0;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    TBYTES += e.b;
    return e;
  }
  function texDrop(k) { var e = TEXM.get(k); if (!e) return; if (e.q === SUB) submit(); gl.deleteTexture(e.t); TBYTES -= e.b; TEXM.delete(k); bTex = null; }
  // بالحجم، وبالعمر، وبالعدد: صورة لم تُرسم منذ نحو عشرين ثانية تُحذف ولو كانت صغيرة. (كانت الصغيرة تتراكم بالآلاف حتى يسحب الآيباد سياق الرسم فتسودّ الصفحة)
  function evict() {
    if (FRN % 120 == 0 || TEXM.size > 1600) { var lim = FRN - (TEXM.size > 1600 ? 60 : 1200), D = []; TEXM.forEach(function (e, k) { if (e.u < lim) D.push(k); }); D.forEach(texDrop); }
    if (TBYTES <= TBUDGET) return;
    var L = []; TEXM.forEach(function (e, k) { if (e.u < FRN - 2) L.push([e.u, k]); });
    L.sort(function (a, b) { return a[0] - b[0]; });
    for (var i = 0; i < L.length && TBYTES > TBUDGET * 0.75; i++) texDrop(L[i][1]);
  }
  // فلتر الصورة: حاد (بكسل) أو ناعم، ومع التكرار (نقش) والتصغير الشديد: mipmap
  function filt(e, smooth, wrap, mip) {
    var f = (smooth ? 1 : 0) + (mip && e.pot ? 2 : 0), wr = wrap && e.pot ? 1 : 0;
    if (f & 2 && !e.mip) { R("generateMipmap", gl.TEXTURE_2D); e.mip = 1; }
    if (e.f !== f) { R("texParameteri", gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, f == 3 ? gl.LINEAR_MIPMAP_LINEAR : f == 2 ? gl.NEAREST_MIPMAP_LINEAR : f == 1 ? gl.LINEAR : gl.NEAREST); R("texParameteri", gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f & 1 ? gl.LINEAR : gl.NEAREST); e.f = f; }
    if (e.wr !== wr) { var m = wr ? gl.REPEAT : gl.CLAMP_TO_EDGE; R("texParameteri", gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, m); R("texParameteri", gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, m); e.wr = wr; }
  }

  // ---- الألوان ----
  var CC = new Map(), PC = document.createElement("canvas").getContext("2d");
  function col(s) {
    if (typeof s != "string") return null;
    var c = CC.get(s); if (c) return c;
    var t = s.trim().toLowerCase(), m;
    if (t[0] == "#") {
      if (t.length == 4) c = [parseInt(t[1] + t[1], 16), parseInt(t[2] + t[2], 16), parseInt(t[3] + t[3], 16), 1];
      else if (t.length == 7) c = [parseInt(t.substr(1, 2), 16), parseInt(t.substr(3, 2), 16), parseInt(t.substr(5, 2), 16), 1];
      else if (t.length == 9) c = [parseInt(t.substr(1, 2), 16), parseInt(t.substr(3, 2), 16), parseInt(t.substr(5, 2), 16), parseInt(t.substr(7, 2), 16) / 255];
    } else if ((m = t.match(/^rgba?\\(([^)]+)\\)$/))) {
      var p = m[1].split(/[\\s,\\/]+/).filter(function (x) { return x; });
      c = [parseFloat(p[0]), parseFloat(p[1]), parseFloat(p[2]), p.length > 3 ? (p[3].indexOf("%") > 0 ? parseFloat(p[3]) / 100 : parseFloat(p[3])) : 1];
    }
    if (!c || c.some(function (x) { return isNaN(x); })) { PC.fillStyle = "#000"; PC.fillStyle = s; var n = PC.fillStyle; if (n === s) c = [0, 0, 0, 1]; else { c = col(n); CC.set(s, c); return c; } }
    c = [c[0] / 255, c[1] / 255, c[2] / 255, Math.max(0, Math.min(1, c[3]))];
    if (CC.size > 4000) CC.clear();
    CC.set(s, c); return c;
  }

  // ---- الحالة ----
  function St() { return { m: [1, 0, 0, 1, 0, 0], a: 1, op: "source-over", fs: "#000", ss: "#000", lw: 1, sm: true, cl: null, font: "10px sans-serif", ta: "start", tb: "alphabetic", lc: "butt", lj: "miter" }; }
  var S = St(), STK = [], path = [], cur = null, sched = false;
  var bTex = null, bKey = null, bSc = null, bOp = "", bSm = null;
  var C = {
    canvas: canvas, isGL: true, gl: gl,
    get fillStyle() { return S.fs; }, set fillStyle(v) { S.fs = v; },
    get strokeStyle() { return S.ss; }, set strokeStyle(v) { S.ss = v; },
    get globalAlpha() { return S.a; }, set globalAlpha(v) { v = +v; if (v >= 0 && v <= 1) S.a = v; },
    get globalCompositeOperation() { return S.op; }, set globalCompositeOperation(v) { S.op = v; },
    get imageSmoothingEnabled() { return S.sm; }, set imageSmoothingEnabled(v) { S.sm = !!v; },
    get lineWidth() { return S.lw; }, set lineWidth(v) { v = +v; if (v > 0) S.lw = v; },
    get font() { return S.font; }, set font(v) { S.font = v; },
    get textAlign() { return S.ta; }, set textAlign(v) { S.ta = v; },
    get textBaseline() { return S.tb; }, set textBaseline(v) { S.tb = v; },
    get lineCap() { return S.lc; }, set lineCap(v) { S.lc = v; },
    get lineJoin() { return S.lj; }, set lineJoin(v) { S.lj = v; },
    imageSmoothingQuality: "low", shadowBlur: 0, shadowColor: "rgba(0,0,0,0)", filter: "none", miterLimit: 10
  };
  C.save = function () { var s = St(); for (var k in S) s[k] = S[k]; s.m = S.m.slice(); STK.push(s); };
  C.restore = function () { if (STK.length) S = STK.pop(); };
  C.clean = function () { while (STK.length) S = STK.pop(); S.cl = null; S.a = 1; S.op = "source-over"; };
  C.setTransform = function (a, b, c, d, e, f) { if (typeof a == "object" && a) { S.m = [a.a, a.b, a.c, a.d, a.e, a.f]; return; } S.m = [+a, +b, +c, +d, +e, +f]; };
  C.resetTransform = function () { S.m = [1, 0, 0, 1, 0, 0]; };
  C.transform = function (a, b, c, d, e, f) { var m = S.m; S.m = [m[0] * a + m[2] * b, m[1] * a + m[3] * b, m[0] * c + m[2] * d, m[1] * c + m[3] * d, m[0] * e + m[2] * f + m[4], m[1] * e + m[3] * f + m[5]]; };
  C.translate = function (x, y) { C.transform(1, 0, 0, 1, x, y); };
  C.scale = function (x, y) { C.transform(x, 0, 0, y, 0, 0); };
  C.rotate = function (r) { var c = Math.cos(r), s = Math.sin(r); C.transform(c, s, -s, c, 0, 0); };
  C.getTransform = function () { var m = S.m; return { a: m[0], b: m[1], c: m[2], d: m[3], e: m[4], f: m[5] }; };

  // ---- الدفعات ----
  function blendFor(op) {
    switch (op) {
      case "lighter": R("blendFunc", gl.ONE, gl.ONE); return 1;
      case "screen": R("blendFunc", gl.ONE, gl.ONE_MINUS_SRC_COLOR); return 1;
      case "multiply": R("blendFunc", gl.DST_COLOR, gl.ONE_MINUS_SRC_ALPHA); return 1;
      case "destination-out": R("blendFunc", gl.ZERO, gl.ONE_MINUS_SRC_ALPHA); return 1;
      case "destination-in": R("blendFunc", gl.ZERO, gl.SRC_ALPHA); return 1;
      case "source-atop": R("blendFunc", gl.DST_ALPHA, gl.ONE_MINUS_SRC_ALPHA); return 1;
      case "source-in": R("blendFunc", gl.DST_ALPHA, gl.ZERO); return 1;
      case "destination-over": R("blendFunc", gl.ONE_MINUS_DST_ALPHA, gl.ONE); return 1;
      case "copy": R("blendFunc", gl.ONE, gl.ZERO); return 1;
      case "source-over": R("blendFunc", gl.ONE, gl.ONE_MINUS_SRC_ALPHA); return 1;
      default: return 0;
    }
  }
  var FBM = { "soft-light": 1, "saturation": 2, "overlay": 3, "darken": 4, "lighten": 5, "luminosity": 6, "color": 6 };
  function backTex(w, h) { // لوحة نسخة الشاشة: تُنشأ فورًا (قبل تنفيذ الأوامر) على وحدتها
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, BACK); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, w, h, 0, gl.RGB, gl.UNSIGNED_BYTE, null); gl.activeTexture(gl.TEXTURE0); }
  // برنامج الرسم: 0 خفيف (صور وألوان)، 1 كامل
  var ovR = 0;
  function prog(n) { if (bPr !== n) { R("useProgram", n == 2 ? po : n ? pr : pq); bPr = n; } }
  function sameCl(a, b) { return a === b || !!a && !!b && a[0] === b[0] && a[1] === b[1] && a[2] === b[2] && a[3] === b[3]; }
  function setCl() { if (!sameCl(S.cl, bKey)) { scis(S.cl); bKey = S.cl; } }
  // هل يقع المستطيل (بإحداثيات الرسم) كله خارج الشاشة أو خارج القص؟
  //   وOG أقرب ما استُبعد إلى حافة الشاشة (بالبكسل): به تعرف قطعة الأثاث أنها بعيدة، فلا يُنفَّذ كودها حتى تقترب (v217)
  var OG = 1e9; C.quads = function () { return STT.q + nq; }; C.gap = function (v) { var o = OG; OG = v; return o; }; C.gone = off;
  function off(x, y, w, h) {
    var m = S.m, ax = m[0] * x + m[2] * y + m[4], ay = m[1] * x + m[3] * y + m[5], ux = m[0] * w, uy = m[1] * w, vx = m[2] * h, vy = m[3] * h,
      x0 = ax + Math.min(0, ux) + Math.min(0, vx), x1 = ax + Math.max(0, ux) + Math.max(0, vx), y0 = ay + Math.min(0, uy) + Math.min(0, vy), y1 = ay + Math.max(0, uy) + Math.max(0, vy), c = S.cl;
    if (x1 <= 0 || y1 <= 0 || x0 >= canvas.width || y0 >= canvas.height) { var g = Math.max(-x1, -y1, x0 - canvas.width, y0 - canvas.height); if (g < OG) OG = g; return true; }
    if (c && (x1 <= c[0] || y1 <= c[1] || x0 >= c[2] || y0 >= c[3])) { OG = 0; return true; } return false;
  }
  function scis(cl) {
    if (!cl) { R("disable", gl.SCISSOR_TEST); return; }
    R("enable", gl.SCISSOR_TEST);
    var x0 = Math.max(0, Math.floor(cl[0])), y0 = Math.max(0, Math.floor(cl[1])), x1 = Math.min(canvas.width, Math.ceil(cl[2])), y1 = Math.min(canvas.height, Math.ceil(cl[3]));
    R("scissor", x0, canvas.height - Math.max(y0, y1), Math.max(0, x1 - x0), Math.max(0, y1 - y0));
  }
  // ---- لوحة المشهد (v199): قرب الدرج فقط (C.tgt) يُرسم الإطار في لوحة داخل معالج الرسوم ثم يُعرض ----
  //   صورة التلاشي عند تغيير الطابق هي لوحة آخر إطار نفسها، بلا نقلها إلى الذاكرة العادية.
  //   وبعيدًا عن الدرج يُرسم على الشاشة مباشرة: خطوة العرض الإضافية تكلّف كل إطار بلا فائدة.
  //   إلا إن كان في الإطار السابق مزج يقرأ الشاشة كلها (الغيم، والشروق): يُرسم المشهد في اللوحة، وكل مزج يقرأ من لوحة إلى أخرى،
  //   والأخير (SPP) يكتب على الشاشة نفسها. فلا تُنسخ الشاشة ولا تُعرض اللوحة بخطوة إضافية (GRD، v201).
  var CW = 0, CH = 0;
  function mkTgt() {
    if (SPR.length) return SPR.pop();
    var w = CW, h = CH, t = mkTex(), f = gl.createFramebuffer(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    if (!RB) { RB = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, RB); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_STENCIL, w, h); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_STENCIL_ATTACHMENT, gl.RENDERBUFFER, RB);
    var ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) == gl.FRAMEBUFFER_COMPLETE; gl.bindTexture(gl.TEXTURE_2D, WHITE); gl.bindFramebuffer(gl.FRAMEBUFFER, TG ? TG.f : null);
    if (!ok) { gl.deleteFramebuffer(f); gl.deleteTexture(t); return null; }
    return { t: t, f: f, w: w, h: h };
  }
  function delTgt(q) { if (q) { gl.deleteFramebuffer(q.f); gl.deleteTexture(q.t); } }
  function sizeTgt() { // أول إطار، أو تغيّر مقاس الشاشة
    if (TG && CW == canvas.width && CH == canvas.height) return;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); [TG, SNP].concat(SPR).forEach(delTgt); TG = SNP = null; SPR = []; if (RB) gl.deleteRenderbuffer(RB); RB = null; CW = canvas.width; CH = canvas.height;
    if (!(TG = mkTgt())) { FBON = false; if (RB) gl.deleteRenderbuffer(RB); RB = null; gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
  }
  function present() { // عرض اللوحة على الشاشة
    if (!INT || !TG || !dirty) return; flush(); var w = canvas.width, h = canvas.height;
    R("bindFramebuffer", gl.FRAMEBUFFER, null); R("disable", gl.SCISSOR_TEST); bKey = null; R("disable", gl.BLEND); prog(0); R("activeTexture", gl.TEXTURE0); R("bindTexture", gl.TEXTURE_2D, TG.t);
    if (nq >= MAXQ - 4) submit(); quad(0, 0, w, 0, w, h, 0, h, 0, 1, 1, 0, 1, 1, 1, 1); flush(); R("enable", gl.BLEND); R("bindTexture", gl.TEXTURE_2D, WHITE); bTex = null; onScr = true; submit(); dirty = false;
  }
  function frameStart() {
    dirty = true; if (sched) { if (onScr && INT) { R("bindFramebuffer", gl.FRAMEBUFFER, TG.f); onScr = false; } return; } sched = true;
    INT = onScr = false; gl.bindFramebuffer(gl.FRAMEBUFFER, null); // إطار الشاشة المباشر لا يرث لوحة الدرج: بلا هذا يُرسم فيها ولا يُعرض (v200)
    GRD = !WANT && SPP > 0; SPN = 0;
    if (FBON && (WANT || GRD)) { sizeTgt(); if (FBON) { INT = true; gl.bindFramebuffer(gl.FRAMEBUFFER, TG.f); onScr = false; gl.disable(gl.SCISSOR_TEST); bKey = null; gl.colorMask(true, true, true, true); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.STENCIL_BUFFER_BIT); gl.colorMask(true, true, true, false); } }
    gl.colorMask(true, true, true, !INT);
    FRN++;
    STT.fr++; gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(pr); gl.uniform2f(U.R, canvas.width, canvas.height); gl.useProgram(pq); gl.uniform2f(UQ, canvas.width, canvas.height); bPr = 0; ovR = 0;
    Promise.resolve().then(endFrame);
  }
  function endFrame() { submit(); present(); SPP = SPN; sched = false; evict(); }
  function flush() {
    if (nq == qs) return;
    R("drawElements", gl.TRIANGLES, (nq - qs) * 6, gl.UNSIGNED_SHORT, qs * 12); STT.dr++;
    qs = nq; nt = 0;
  }
  var ID = [1, 0, 0, 1, 0, 0], IDM = new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1]);
  // يجهّز الحالة لدفعة عادية (صورة × لون). يرجع false لو لا يُرسم شيء
  function prep(tex, smooth) {
    frameStart(); if (nq >= MAXQ - 4) submit();
    var cl = sameCl(S.cl, bKey);
    if (tex !== bTex || S.op !== bOp || !cl || smooth !== bSm) {
      if (nt || S.op !== bOp || !cl) flush(); // المعلّق مستطيلات ملونة فقط: لا يهمها أي صورة مربوطة، فتنضم إلى الدفعة التالية
      if (S.op !== bOp) { if (!blendFor(S.op)) blendFor("source-over"); bOp = S.op; }
      if (!cl) setCl();
      R("activeTexture", gl.TEXTURE0); R("bindTexture", gl.TEXTURE_2D, tex.t); if (tex.e) filt(tex.e, smooth, false, false);
      prog(0);
      bTex = tex; bSm = smooth;
    }
    if (tex !== WT) nt = 1;
    return true;
  }
  function quad(x0, y0, x1, y1, x2, y2, x3, y3, u0, v0, u1, v1, r, g, b, a) {
    var o = nq * 32, V = VB;
    V[o] = x0; V[o + 1] = y0; V[o + 2] = u0; V[o + 3] = v0; V[o + 4] = r; V[o + 5] = g; V[o + 6] = b; V[o + 7] = a;
    V[o + 8] = x1; V[o + 9] = y1; V[o + 10] = u1; V[o + 11] = v0; V[o + 12] = r; V[o + 13] = g; V[o + 14] = b; V[o + 15] = a;
    V[o + 16] = x2; V[o + 17] = y2; V[o + 18] = u1; V[o + 19] = v1; V[o + 20] = r; V[o + 21] = g; V[o + 22] = b; V[o + 23] = a;
    V[o + 24] = x3; V[o + 25] = y3; V[o + 26] = u0; V[o + 27] = v1; V[o + 28] = r; V[o + 29] = g; V[o + 30] = b; V[o + 31] = a;
    nq++;
  }
  function rectQ(x, y, w, h, u0, v0, u1, v1, r, g, b, a) {
    var m = S.m, X0 = x, Y0 = y, X1 = x + w, Y1 = y + h;
    quad(m[0] * X0 + m[2] * Y0 + m[4], m[1] * X0 + m[3] * Y0 + m[5], m[0] * X1 + m[2] * Y0 + m[4], m[1] * X1 + m[3] * Y0 + m[5],
      m[0] * X1 + m[2] * Y1 + m[4], m[1] * X1 + m[3] * Y1 + m[5], m[0] * X0 + m[2] * Y1 + m[4], m[1] * X0 + m[3] * Y1 + m[5], u0, v0, u1, v1, r, g, b, a);
  }
  var WT = { t: WHITE, e: null };
  // تعبئة شكل بنمط خاص (تدرج، نقش، مزج يحتاج قراءة الشاشة): ترسم المثلثات/المستطيل المعطى بهذا النمط
  function invM(m) { var d = m[0] * m[3] - m[1] * m[2]; if (!d) return IDM; var a = m[3] / d, b = -m[1] / d, c = -m[2] / d, e = m[0] / d; return new Float32Array([a, b, 0, c, e, 0, -(a * m[4] + c * m[5]), -(b * m[4] + e * m[5]), 1]); }
  function special(style, drawGeom, full) {
    var ov = style && style.__ov; frameStart(); flush(); if (nq >= MAXQ - 4) submit(); prog(ov ? 2 : 1);
    var fb = FBM[S.op];
    if (fb) {
      var w = canvas.width, h = canvas.height;
      if (full) SPN++;
      var last = full && INT && GRD && SPN == SPP, nx = full && INT && !last ? mkTgt() : null, od = TG;
      if (last) { INT = false; R("bindFramebuffer", gl.FRAMEBUFFER, null); R("colorMask", true, true, true, true); R("activeTexture", gl.TEXTURE1); R("bindTexture", gl.TEXTURE_2D, od.t); R("activeTexture", gl.TEXTURE0); } else
      if (nx) { TG = nx; R("bindFramebuffer", gl.FRAMEBUFFER, nx.f); R("activeTexture", gl.TEXTURE1); R("bindTexture", gl.TEXTURE_2D, od.t); R("activeTexture", gl.TEXTURE0); }
      else {
      R("activeTexture", gl.TEXTURE1); R("bindTexture", gl.TEXTURE_2D, BACK);
      if (BW !== w || BH !== h) {  backTex(w, h); BW = w; BH = h; }
      R("copyTexSubImage2D", gl.TEXTURE_2D, 0, 0, 0, 0, 0, w, h);
      R("activeTexture", gl.TEXTURE0); }
      var c = col(typeof style == "string" ? style : "#000") || [0, 0, 0, 1];
      if (ov) { if (!ovR) { R("uniform2f", UO.R, w, h); ovR = 1; } R("uniform4f", UO.k, ov[0], ov[1], ov[2], ov[3]); } else
      { R("uniform1i", U.md, 5); R("uniform1i", U.bl, fb); R("uniform4f", U.fc, c[0], c[1], c[2], c[3] * S.a); }
      R("blendFunc", gl.ONE, gl.ZERO); bOp = "";
    } else {
      if (S.op !== bOp) { if (!blendFor(S.op)) blendFor("source-over"); bOp = S.op; }
      R("uniformMatrix3fv", U.iv, false, invM(S.m));
      if (style && style.__g) {
        var n = Math.min(8, style.s.length), sc = new Float32Array(32), stp = new Float32Array(8);
        var ss = style.s.slice().sort(function (a, b) { return a[0] - b[0]; });
        for (var i = 0; i < n; i++) { var cc = col(ss[i][1]) || [0, 0, 0, 0]; sc.set(cc, i * 4); stp[i] = ss[i][0]; }
        if (!n) { sc.set([0, 0, 0, 0], 0); n = 1; }
        R("uniform4fv", U.sc, sc); R("uniform1fv", U.st, stp); R("uniform1i", U.ns, n);
        if (style.r) { R("uniform1i", U.md, 2); R("uniform4f", U.g1, style.a[0], style.a[1], style.a[2], style.a[5]); R("uniform4f", U.g2, style.a[3], style.a[4], 0, 0); }
        else { R("uniform1i", U.md, 1); R("uniform4f", U.g1, style.a[0], style.a[1], style.a[2], style.a[3]); }
      } else if (style && style.__p) {
        // القناع أولًا: رفعه (إن تغيّر) يربط على الوحدة 0، فلو جاء بعد ربط النقش لحلّ محله (فيظهر القناع أحمر)
        var me = style.mask ? texOf(style.mask) : null; if (style.mask && !me) return;
        var e = texOf(style.img); if (!e) { return; }
        R("activeTexture", gl.TEXTURE0); R("bindTexture", gl.TEXTURE_2D, e.t); filt(e, S.sm, true, S.sm || style.mip);
        var pm = style.m || [1, 0, 0, 1, 0, 0];
        R("uniform1i", U.md, style.mask ? 4 : 3); R("uniform4f", U.pt, pm[4], pm[5], e.w * pm[0], e.h * pm[3]); R("uniform1i", U.pf, e.pot ? 0 : 1); R("uniform2f", U.ps, e.w, e.h);
        if (style.mask) {
          R("activeTexture", gl.TEXTURE2); R("bindTexture", gl.TEXTURE_2D, me.t); filt(me, true, false, false); R("activeTexture", gl.TEXTURE0);
          R("uniform4f", U.mk, style.mr[0], style.mr[1], style.mr[2], style.mr[3]);
          var mo = style.opt || {}, ch = mo.ch || [0, 0, 0, 1], mwv = mo.mw || [0, 0, 0];
          R("uniform4f", U.mch, ch[0], ch[1], ch[2], ch[3]); R("uniform1i", U.mm, mo.mm | 0); R("uniform3f", U.mw, mwv[0], mwv[1], mwv[2]);
        }
      } else return;
    }
    bTex = null;
    setCl();
    drawGeom(S.a);
    flush();
    if (nx || last) { R("activeTexture", gl.TEXTURE1); R("bindTexture", gl.TEXTURE_2D, BACK); R("activeTexture", gl.TEXTURE0); if (nx) SPR.push(od); }
  }
  function fillCol(style) { var c = col(style); return c ? [c[0] * c[3] * S.a, c[1] * c[3] * S.a, c[2] * c[3] * S.a, c[3] * S.a] : null; }
  // نقاط مربعة كثيرة بلون واحد (أسلاك الأعمدة): P = [س، ص، ...] وضلعها w. كأنها fillRect لكل نقطة،
  //   لكن النقطة التي لا تصيب مركز أي بكسل لا أثر لها في الصورة فلا تُرسل (أغلبها حين تصغر الخريطة، v201)
  C.dots = function (P, w) {
    var c = fillCol(S.fs), m = S.m, W = canvas.width, H = canvas.height, k = S.cl, X0 = 0, Y0 = 0, X1 = W, Y1 = H, e = 0.07, sx = m[0], sy = m[3], pw = sx * w, ph = sy * w, i, X, Y; if (!c || c[3] <= 0) return;
    if (m[1] || m[2] || sx <= 0 || sy <= 0) { for (i = 0; i < P.length; i += 2) C.fillRect(P[i], P[i + 1], w, w); return; }
    var bb = P.bb; if (!bb || P.bn !== P.length) { bb = P.bb = [1e9, 1e9, -1e9, -1e9]; P.bn = P.length; for (i = 0; i < P.length; i += 2) { X = P[i]; Y = P[i + 1]; if (X < bb[0]) bb[0] = X; if (X > bb[2]) bb[2] = X; if (Y < bb[1]) bb[1] = Y; if (Y > bb[3]) bb[3] = Y; } }
    if (off(bb[0], bb[1], bb[2] - bb[0] + w, bb[3] - bb[1] + w)) return; OG = 0;
    if (k) { X0 = Math.max(X0, k[0]); Y0 = Math.max(Y0, k[1]); X1 = Math.min(X1, k[2]); Y1 = Math.min(Y1, k[3]); }
    var go = false;
    for (i = 0; i < P.length; i += 2) {
      X = sx * P[i] + m[4]; if (X >= X1 || X + pw <= X0 || Math.ceil(X - 0.5 - e) >= X + pw - 0.5 + e) continue;
      Y = sy * P[i + 1] + m[5]; if (Y >= Y1 || Y + ph <= Y0 || Math.ceil(Y - 0.5 - e) >= Y + ph - 0.5 + e) continue;
      if (!go || nq >= MAXQ - 4) { if (!bTex || nq >= MAXQ - 4 || S.op !== bOp || !sameCl(S.cl, bKey)) prep(WT, false); else frameStart(); go = true; }
      quad(X, Y, X + pw, Y, X + pw, Y + ph, X, Y + ph, -1, -1, -1, -1, c[0], c[1], c[2], c[3]);
    }
  };
  C.fillRect = function (x, y, w, h) {
    if (!(w && h)) return;
    var st = S.fs;
    if (typeof st == "string" && !FBM[S.op]) { var c = fillCol(st); if (!c || (c[3] <= 0 && S.op == "source-over")) { off(x, y, w, h) || (OG = 0); return; } if (off(x, y, w, h)) { STT.cul++; return; } if (!bTex || nq >= MAXQ - 4 || S.op !== bOp || !sameCl(S.cl, bKey)) prep(WT, false); else frameStart(); rectQ(x, y, w, h, -1, -1, -1, -1, c[0], c[1], c[2], c[3]); return; }
    if (off(x, y, w, h)) return;
    var m = S.m, c0 = S.cl, W = canvas.width, H = canvas.height, full = !m[1] && !m[2] && Math.min(m[0] * x + m[4], m[0] * (x + w) + m[4]) <= 0 && Math.max(m[0] * x + m[4], m[0] * (x + w) + m[4]) >= W && Math.min(m[3] * y + m[5], m[3] * (y + h) + m[5]) <= 0 && Math.max(m[3] * y + m[5], m[3] * (y + h) + m[5]) >= H && (!c0 || c0[0] <= 0 && c0[1] <= 0 && c0[2] >= W && c0[3] >= H);
    special(st, function (a) { rectQ(x, y, w, h, 0, 0, 1, 1, a, a, a, a); }, full);
  };
  C.overcast = function (sat, r, g, b, a) { // تبهيت بمقدار sat ثم ضرب باللون (r,g,b من 255) بمقدار a، على الشاشة كلها
    C.save(); S.m = [1, 0, 0, 1, 0, 0]; S.cl = null; S.a = 1; S.op = "saturation"; S.fs = { __ov: [1 - a + a * r / 255, 1 - a + a * g / 255, 1 - a + a * b / 255, sat] }; C.fillRect(0, 0, canvas.width, canvas.height); C.restore();
  };
  C.clearRect = function (x, y, w, h) { var o = S.op, f = S.fs, a = S.a; S.op = "copy"; S.fs = "rgba(0,0,0,0)"; S.a = 1; C.fillRect(x, y, w, h); S.op = o; S.fs = f; S.a = a; };
  C.drawImage = function (img, a1, a2, a3, a4, a5, a6, a7, a8) {
    if (!img) return;
    if (img.__snap) { if (img.__snap !== SNP || S.a <= 0) return; prep({ t: SNP.t, e: null }, false); rectQ(a1, a2, canvas.width, canvas.height, 0, 1, 1, 0, S.a, S.a, S.a, S.a); flush(); R("bindTexture", gl.TEXTURE_2D, WHITE); bTex = null; return; }
    var sx, sy, sw, sh, dx, dy, dw, dh, n = arguments.length, self = img === canvas;
    var iw = self ? canvas.width : (img.naturalWidth || img.width), ih = self ? canvas.height : (img.naturalHeight || img.height);
    if (!iw || !ih) return;
    if (n <= 5) { sx = 0; sy = 0; sw = iw; sh = ih; dx = a1; dy = a2; dw = n == 5 ? a3 : iw; dh = n == 5 ? a4 : ih; }
    else { sx = a1; sy = a2; sw = a3; sh = a4; dx = a5; dy = a6; dw = a7; dh = a8; }
    if (sw < 0) { sx += sw; sw = -sw; } if (sh < 0) { sy += sh; sh = -sh; }
    // قص مستطيل المصدر على حدود الصورة (كما يفعل Canvas 2D)
    if (sx < 0) { dx -= sx * dw / sw; dw += sx * dw / sw; sw += sx; sx = 0; }
    if (sy < 0) { dy -= sy * dh / sh; dh += sy * dh / sh; sh += sy; sy = 0; }
    if (sx + sw > iw) { dw *= (iw - sx) / sw; sw = iw - sx; }
    if (sy + sh > ih) { dh *= (ih - sy) / sh; sh = ih - sy; }
    if (sw <= 0 || sh <= 0 || !dw || !dh) return;
    var a = S.a; if (a <= 0) return;
    if (self) { // رسم الشاشة على نفسها (التموّج الحراري): نسخة من الإطار الحالي
      frameStart(); flush();
      var w = canvas.width, h = canvas.height;
      R("activeTexture", gl.TEXTURE1); R("bindTexture", gl.TEXTURE_2D, BACK);
      if (BW !== w || BH !== h) {  backTex(w, h); BW = w; BH = h; }
      R("copyTexSubImage2D", gl.TEXTURE_2D, 0, 0, 0, 0, 0, w, h); R("activeTexture", gl.TEXTURE0);
      var bt = { t: BACK, e: null }; prep(bt, false);
      rectQ(dx, dy, dw, dh, sx / w, 1 - sy / h, (sx + sw) / w, 1 - (sy + sh) / h, a, a, a, a); flush(); bTex = null; return;
    }
    if (off(dx, dy, dw, dh)) { STT.cul++; return; } // خارج الشاشة: لا تُرفع صورته أصلًا
    var e = texOf(img); if (!e) return;
    var tk = e.tk || (e.tk = { t: e.t, e: e }); tk.t = e.t;
    if (FBM[S.op]) { prep(tk, S.sm); } else prep(tk, S.sm);
    rectQ(dx, dy, dw, dh, sx / iw, sy / ih, (sx + sw) / iw, (sy + sh) / ih, a, a, a, a);
  };
  // شرائح من الشاشة نفسها، كل واحدة مزاحة أفقيًا: L = [صف، إزاحة، ...]
  C.selfRows = function (L, st) {
    if (!L.length) return;
    frameStart(); flush();
    var w = canvas.width, h = canvas.height;
    R("activeTexture", gl.TEXTURE1); R("bindTexture", gl.TEXTURE_2D, BACK);
    if (BW !== w || BH !== h) {  backTex(w, h); BW = w; BH = h; }
    R("copyTexSubImage2D", gl.TEXTURE_2D, 0, 0, 0, 0, 0, w, h); R("activeTexture", gl.TEXTURE0);
    var bt = { t: BACK, e: null }, a = S.a;
    for (var i = 0; i < L.length; i += 2) { var sh = Math.min(st, h - L[i]); prep(bt, false); rectQ(L[i + 1], L[i], w, sh, 0, 1 - L[i] / h, 1, 1 - (L[i] + sh) / h, a, a, a, a); }
    flush(); bTex = null;
  };
  // ---- المسارات ----
  function tp(x, y) { var m = S.m; return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; }
  C.beginPath = function () { path = []; cur = null; };
  C.moveTo = function (x, y) { cur = [tp(x, y)]; cur.ux = x; cur.uy = y; path.push(cur); };
  C.lineTo = function (x, y) { if (!cur) { C.moveTo(x, y); return; } cur.push(tp(x, y)); cur.ux = x; cur.uy = y; };
  C.closePath = function () { if (cur && cur.length) { cur.closed = true; var f = cur[0]; var u = cur.u0 || [cur.ux, cur.uy]; cur = [f]; cur.ux = u[0]; cur.uy = u[1]; path.push(cur); } };
  C.rect = function (x, y, w, h) { C.moveTo(x, y); cur.u0 = [x, y]; C.lineTo(x + w, y); C.lineTo(x + w, y + h); C.lineTo(x, y + h); cur.closed = true; cur.isRect = [x, y, w, h, S.m.slice()]; cur = null; };
  function segs(r) { var m = S.m, k = Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2])) * r; return Math.max(8, Math.min(96, Math.ceil(k / 2))); }
  C.ellipse = function (x, y, rx, ry, rot, a0, a1, ccw) {
    if (rx < 0 || ry < 0) return;
    var da = a1 - a0, T = 6.283185307179586;
    if (!ccw && da < 0) da = da % T + T; if (ccw && da > 0) da = da % T - T;
    if (Math.abs(a1 - a0) >= T) da = ccw ? -T : T;
    var n = Math.max(2, Math.ceil(segs(Math.max(rx, ry)) * Math.abs(da) / T)), cr = Math.cos(rot || 0), sr = Math.sin(rot || 0);
    for (var i = 0; i <= n; i++) {
      var t = a0 + da * i / n, ex = Math.cos(t) * rx, ey = Math.sin(t) * ry, px = x + ex * cr - ey * sr, py = y + ex * sr + ey * cr;
      if (i == 0 && cur) C.lineTo(px, py); else if (i == 0) C.moveTo(px, py); else C.lineTo(px, py);
    }
  };
  C.arc = function (x, y, r, a0, a1, ccw) { C.ellipse(x, y, r, r, 0, a0, a1, ccw); };
  C.quadraticCurveTo = function (cx, cy, x, y) {
    if (!cur) C.moveTo(cx, cy);
    var x0 = cur.ux, y0 = cur.uy, n = 12;
    for (var i = 1; i <= n; i++) { var t = i / n, u = 1 - t; C.lineTo(u * u * x0 + 2 * u * t * cx + t * t * x, u * u * y0 + 2 * u * t * cy + t * t * y); }
  };
  C.bezierCurveTo = function (c1x, c1y, c2x, c2y, x, y) {
    if (!cur) C.moveTo(c1x, c1y);
    var x0 = cur.ux, y0 = cur.uy, n = 16;
    for (var i = 1; i <= n; i++) { var t = i / n, u = 1 - t; C.lineTo(u * u * u * x0 + 3 * u * u * t * c1x + 3 * u * t * t * c2x + t * t * t * x, u * u * u * y0 + 3 * u * u * t * c1y + 3 * u * t * t * c2y + t * t * t * y); }
  };
  C.arcTo = function (x1, y1, x2, y2) { C.lineTo(x1, y1); C.lineTo(x2, y2); };
  // تعبئة دقيقة لأي شكل (مقعر أو متقاطع) بطريقة الـ stencil: مراوح مثلثات تعدّ الالتفاف، ثم مستطيل يلوّن ما غُطّي
  var TB = new Float32Array(8192 * 2);
  function stencilCover(tris, nTri, bb, style, evenodd) {
    frameStart(); flush();
    if (bb[2] <= bb[0] || bb[3] <= bb[1]) return;
    var mo = S.m; S.m = ID; var of = off(bb[0], bb[1], bb[2] - bb[0], bb[3] - bb[1]); S.m = mo; if (of) return;
    nTri = Math.min(nTri, MAXQ - 8); if (nq + nTri + 8 > MAXQ) submit();
    setCl(); prog(0);
    R("enable", gl.STENCIL_TEST); R("colorMask", false, false, false, false);
    R("stencilFunc", gl.ALWAYS, 0, 0xff);
    if (evenodd) R("stencilOp", gl.KEEP, gl.KEEP, gl.INVERT);
    else { R("stencilOpSeparate", gl.FRONT, gl.KEEP, gl.KEEP, gl.INCR_WRAP); R("stencilOpSeparate", gl.BACK, gl.KEEP, gl.KEEP, gl.DECR_WRAP); }
    for (var k = 0, o = 0; k < nTri; k++, o += 6) quad(tris[o], tris[o + 1], tris[o + 2], tris[o + 3], tris[o + 4], tris[o + 5], tris[o + 4], tris[o + 5], -1, -1, -1, -1, 1, 1, 1, 1);
    flush();
    R("colorMask", true, true, true, !INT);
    R("stencilFunc", gl.NOTEQUAL, 0, evenodd ? 1 : 0xff); R("stencilOp", gl.ZERO, gl.ZERO, gl.ZERO);
    var m0 = S.m; S.m = ID;
    if (typeof style == "string" && !FBM[S.op]) { var c = fillCol(style); if (c) { bTex = null; prep(WT, false); rectQ(bb[0], bb[1], bb[2] - bb[0], bb[3] - bb[1], 0, 0, 1, 1, c[0], c[1], c[2], c[3]); flush(); } }
    else { S.m = m0; var mm = m0; special(style, function (a) { S.m = ID; rectQ(bb[0], bb[1], bb[2] - bb[0], bb[3] - bb[1], 0, 0, 1, 1, a, a, a, a); S.m = mm; }); }
    S.m = m0;
    R("disable", gl.STENCIL_TEST); bTex = null;
  }
  function addTri(buf, n, ax, ay, bx, by, cx, cy) { var o = n * 6; buf[o] = ax; buf[o + 1] = ay; buf[o + 2] = bx; buf[o + 3] = by; buf[o + 4] = cx; buf[o + 5] = cy; }
  C.fill = function (a, b) {
    var rule = typeof a == "string" ? a : b, n = 0, bb = [1e9, 1e9, -1e9, -1e9];
    var cnt = 0; path.forEach(function (sp) { if (sp.length >= 3) cnt += sp.length - 2; });
    if (!cnt) return;
    if (TB.length < cnt * 6) TB = new Float32Array(cnt * 6 + 1024);
    path.forEach(function (sp) {
      if (sp.length < 3) return;
      var o = sp[0];
      for (var i = 1; i < sp.length - 1; i++) { addTri(TB, n++, o[0], o[1], sp[i][0], sp[i][1], sp[i + 1][0], sp[i + 1][1]); }
      sp.forEach(function (p) { if (p[0] < bb[0]) bb[0] = p[0]; if (p[1] < bb[1]) bb[1] = p[1]; if (p[0] > bb[2]) bb[2] = p[0]; if (p[1] > bb[3]) bb[3] = p[1]; });
    });
    stencilCover(TB, n, bb, S.fs, rule == "evenodd");
  };
  C.stroke = function () {
    var m = S.m, w = S.lw * Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2])) / 2, n = 0, bb = [1e9, 1e9, -1e9, -1e9], cnt = 0;
    if (w < 0.35) w = 0.35;
    path.forEach(function (sp) { cnt += (sp.length + (sp.closed ? 1 : 0)) * 2 + 4; });
    if (TB.length < cnt * 6) TB = new Float32Array(cnt * 6 + 1024);
    var ext = S.lc == "butt" ? 0 : w;
    path.forEach(function (sp) {
      var L = sp.slice(); if (sp.closed && sp.length > 1) L.push(sp[0]);
      for (var i = 0; i < L.length - 1; i++) {
        var p = L[i], q = L[i + 1], dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy); if (!d) continue;
        var nx = -dy / d * w, ny = dx / d * w, ex = dx / d * (i == 0 && !sp.closed ? ext : 0), ey = dy / d * (i == 0 && !sp.closed ? ext : 0);
        var fx = dx / d * (i == L.length - 2 && !sp.closed ? ext : (sp.closed || i < L.length - 2 ? w * 0.5 : 0)), fy = dy / d * (i == L.length - 2 && !sp.closed ? ext : (sp.closed || i < L.length - 2 ? w * 0.5 : 0));
        var ax = p[0] - ex, ay = p[1] - ey, bx = q[0] + fx, by = q[1] + fy;
        addTri(TB, n++, ax + nx, ay + ny, bx + nx, by + ny, bx - nx, by - ny);
        addTri(TB, n++, ax + nx, ay + ny, bx - nx, by - ny, ax - nx, ay - ny);
        [[ax, ay], [bx, by]].forEach(function (z) { bb[0] = Math.min(bb[0], z[0] - w); bb[1] = Math.min(bb[1], z[1] - w); bb[2] = Math.max(bb[2], z[0] + w); bb[3] = Math.max(bb[3], z[1] + w); });
      }
    });
    if (!n) return;
    // كل مثلث يعدّ مرة بنفس الاتجاه؟ نستعمل INVERT لا يصلح للتداخل، فنرسم بالالتفاف ونغطي ما ≠ 0
    for (var k = 0; k < n; k++) { var o = k * 6, cr = (TB[o + 2] - TB[o]) * (TB[o + 5] - TB[o + 1]) - (TB[o + 3] - TB[o + 1]) * (TB[o + 4] - TB[o]); if (cr < 0) { var tx = TB[o + 2], ty = TB[o + 3]; TB[o + 2] = TB[o + 4]; TB[o + 3] = TB[o + 5]; TB[o + 4] = tx; TB[o + 5] = ty; } }
    stencilCover(TB, n, bb, S.ss, false);
  };
  C.strokeRect = function (x, y, w, h) { var p = path, c = cur; C.beginPath(); C.rect(x, y, w, h); C.stroke(); path = p; cur = c; };
  C.clip = function () {
    var bb = [1e9, 1e9, -1e9, -1e9];
    path.forEach(function (sp) { sp.forEach(function (p) { if (p[0] < bb[0]) bb[0] = p[0]; if (p[1] < bb[1]) bb[1] = p[1]; if (p[0] > bb[2]) bb[2] = p[0]; if (p[1] > bb[3]) bb[3] = p[1]; }); });
    if (bb[2] < bb[0]) bb = [0, 0, 0, 0];
    if (S.cl) bb = [Math.max(bb[0], S.cl[0]), Math.max(bb[1], S.cl[1]), Math.min(bb[2], S.cl[2]), Math.min(bb[3], S.cl[3])];
    S.cl = [Math.round(bb[0]), Math.round(bb[1]), Math.round(Math.max(bb[0], bb[2])), Math.round(Math.max(bb[1], bb[3]))];
  };
  C.isPointInPath = function () { return false; };
  // ---- التدرجات والنقوش ----
  function G(r, a) { return { __g: 1, r: r, a: a, s: [], addColorStop: function (o, c) { this.s.push([+o, c]); } }; }
  C.createLinearGradient = function (x0, y0, x1, y1) { return G(0, [x0, y0, x1, y1]); };
  C.createRadialGradient = function (x0, y0, r0, x1, y1, r1) { return G(1, [x0, y0, r0, x1, y1, r1]); };
  C.createPattern = function (img, rep) { return { __p: 1, img: img, rep: rep, m: null, setTransform: function (m) { this.m = m ? [m.a, m.b, m.c, m.d, m.e, m.f] : null; } }; };
  // امتداد خاص بهذه اللعبة: نقش يُرسم حيث يقول قناع (طبقة الثلج والعشب المقصوص) بحواف بكسلية متقطعة
  C.fillMaskedPattern = function (img, m, mask, mr, x, y, w, h, opt) { special({ __p: 1, img: img, m: m, mask: mask, mr: mr, opt: opt, mip: opt && opt.mip }, function (a) { rectQ(x, y, w, h, 0, 0, 1, 1, a, a, a, a); }); };
  // ---- النصوص: تُرسم مرة في لوحة صغيرة بدقة الشاشة ثم تُستعمل كصورة ----
  var TXC = new Map(), MC = document.createElement("canvas").getContext("2d");
  C.measureText = function (t) { MC.font = S.font; return MC.measureText(t); };
  function text(t, x, y, stroke) {
    t = String(t); if (!t) return;
    var m = S.m, k = Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2])) || 1, sty = stroke ? S.ss : S.fs;
    if (typeof sty != "string") sty = "#000";
    var key = S.font + "|" + k.toFixed(2) + "|" + sty + "|" + (stroke ? S.lw : 0) + "|" + S.ta + "|" + S.tb + "|" + t, e = TXC.get(key);
    if (!e) {
      var f = S.font.replace(/(\\d+(?:\\.\\d+)?)px/, function (q, n) { return (parseFloat(n) * k) + "px"; });
      MC.font = f; var mt = MC.measureText(t), fs = parseFloat((f.match(/(\\d+(?:\\.\\d+)?)px/) || [0, 12])[1]);
      var pad = Math.ceil((stroke ? S.lw * k : 0) + 4), W = Math.ceil(mt.width) + pad * 2, H = Math.ceil(fs * 1.6) + pad * 2;
      var c = document.createElement("canvas"); c.width = Math.max(1, W); c.height = Math.max(1, H);
      var g = c.getContext("2d"); g.font = f; g.textBaseline = S.tb; g.textAlign = "left";
      var by = S.tb == "top" || S.tb == "hanging" ? pad : S.tb == "middle" ? H / 2 : S.tb == "bottom" || S.tb == "ideographic" ? H - pad : pad + fs * 1.15;
      if (stroke) { g.lineWidth = S.lw * k; g.strokeStyle = sty; g.lineJoin = "round"; g.strokeText(t, pad, by); } else { g.fillStyle = sty; g.fillText(t, pad, by); }
      var dir = (canvas.dir || document.dir || "ltr") == "rtl";
      var al = S.ta == "center" ? 0.5 : (S.ta == "right" || S.ta == "end" && !dir || S.ta == "start" && dir) ? 1 : 0;
      e = { c: c, ox: -pad - mt.width * al, oy: -by, k: k };
      if (TXC.size > 400) { TXC.forEach(function (v, kk) { texDrop(v.c); }); TXC.clear(); }
      TXC.set(key, e);
    }
    var m0 = S.m, p = tp(x, y), sm = S.sm; S.m = [1, 0, 0, 1, 0, 0]; S.sm = true;
    C.drawImage(e.c, Math.round(p[0] + e.ox), Math.round(p[1] + e.oy));
    S.m = m0; S.sm = sm;
  }
  C.fillText = function (t, x, y) { text(t, x, y, false); };
  C.strokeText = function (t, x, y) { text(t, x, y, true); };
  C.getImageData = function (x, y, w, h) { return new ImageData(Math.max(1, w | 0), Math.max(1, h | 0)); };
  C.putImageData = function () {};
  C.createImageData = function (w, h) { return new ImageData(w, h); };
  C.setLineDash = function () {}; C.getLineDash = function () { return []; };
  C.flush = function () { submit(); present(); };
  // وقت ما رُسم حتى هنا في معالج الرسوم (للفحص وحده: ينتظر حتى يفرغ)
  C.gpuWait = function () { frameStart(); submit(); var a = performance.now(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); return performance.now() - a; };
  // آخر إطار كامل كصورة تبقى في معالج الرسوم (تلاشي الدرج). null: غير متاح
  // المستطيل الذي سيتغير من لوحة قبل الرسم عليها. ما لم يُعلَن يُرفع كاملًا كالعادة
  C.dirtyRect = function (c, x, y, w, h) { var e = TEXM.get(c), v = c.__glv | 0, q = c._dr; if (q && q.w === c.width && q.h === c.height) { q.a = Math.min(q.a, x); q.b = Math.min(q.b, y); q.c = Math.max(q.c, x + w); q.d = Math.max(q.d, y + h); return; } c._dr = e && e.v === v ? { v: v, a: x, b: y, c: x + w, d: y + h, w: c.width, h: c.height } : null; };
  C.tgt = function (on) { WANT = !!on; };
  C.snap = function () {
    if (!INT || !TG || C.lost || sched || CW != canvas.width || CH != canvas.height) return null; var n = SNP ? SNP : mkTgt(); if (!n) return null;
    SNP = TG; TG = n; return { __snap: SNP, width: CW, height: CH };
  };
  C.stats = function () { return { tex: TEXM.size, mb: Math.round(TBYTES / 1e6), t: STT, get err() { return gl.getError(); } }; };
  C.drop = function (c) { texDrop(c); }; // لوحة كبيرة انتهت الحاجة إليها
  // سحب الجهاز سياق الرسم (ذاكرة ضيقة): تُبنى موارد المعالج في مكانها حين يعود، واللعبة لا تخسر شيئًا.
  // لا يُستعمل location.reload: الصفحة محمّلة من نص، فإعادة تحميلها تعطي صفحة سوداء فارغة
  C.lost = 0; C.losts = 0;
  canvas.addEventListener("webglcontextlost", function (ev) {
    ev.preventDefault(); C.lost = performance.now(); C.losts++; nq = nt = qs = 0; CQ.length = 0; bTex = null;
  }, false);
  canvas.addEventListener("webglcontextrestored", function () {
    TEXM.clear(); TBYTES = 0; nq = nt = qs = 0; CQ.length = 0; SUB++; bTex = null; bKey = null; bSc = null; bOp = ""; bSm = null; sched = false; TBUDGET = Math.max(60e6, TBUDGET * 0.75);
    if (glInit()) { WT.t = WHITE; C.lost = 0; }
  }, false);
  return C;
}

// ---------- عناصر الصفحة والحالة ----------
// الرسم بمعالج الرسوم (WebGL) افتراضيًا؛ يُطفأ من الإعدادات فيعود Canvas 2D عند التشغيل التالي
var cv = document.getElementById("c"), ctx = null, USE_GL = !(SETSAVED && SETSAVED.gl === false);
try { var LSSET = JSON.parse(localStorage.getItem("thornfield_settings") || "{}"); if (!SETSAVED && LSSET && LSSET.gl === false) USE_GL = false; } catch (e) {}
if (USE_GL) { try { ctx = GL2D(cv); } catch (e) { ctx = null; } }
if (!ctx) {
  ctx = cv.getContext("2d");
  if (!ctx) { var cvN = document.createElement("canvas"); cvN.id = "c"; cvN.className = cv.className; cv.parentNode.replaceChild(cvN, cv); cv = cvN; ctx = cv.getContext("2d"); }
}
var l1 = document.getElementById("l1"), l2 = document.getElementById("l2"), logEl = document.getElementById("log");
var flEl = document.getElementById("fl"), ov = document.getElementById("ov"), items = document.getElementById("items"), infoEl = document.getElementById("info");
var clk = document.getElementById("clk"), sv = document.getElementById("sv");
var VW = 360, VH = 640, dpr = window.devicePixelRatio || 1, RX = 0, RY = 0, RSX = 1, RSY = 1;
var ents = [], logs = [], hudT = 0, sel = null, lastZs = "", lastClk = "";
var zoom = 2, cam = { x: 1035, y: 700 };
var showReds = false, showLabels = true, paused = false;
var clockMin = 0, frozen = false, dayN = 0, season = 0;

// الاسم ليس log: يضع Scriptable في الصفحة دالة بهذا الاسم مع أول طلب منه، فكانت رسائل الأحداث تذهب إليه ولا تظهر في اللعبة (v218)
function gameLog(msg) { dgGame(msg); logs.push(msg); if (logs.length > 2) logs.shift(); logEl.innerHTML = logs.join("<br>"); }
// العرض حسب مكان ستيفن (مو حسب التكبير): بالخارج نشوف أسطح كل البيوت، وداخل بيت نشوف دوره الحالي فقط
function viewB() { var p = (typeof player != "undefined" && player) || null; return p ? bAt(p.x, p.y) : null; }
function forcedFl() { return (typeof SET != "undefined" && SET.viewFl != null) ? SET.viewFl : null; }
// هل نشوف داخل هذا البيت؟ (البيت اللي فيه ستيفن، أو كل البيوت لو اخترت "إظهار طابق" من الإعدادات)
// ستيفن على دور السطح: المشهد كله من برّا (داخل غرفة الدرج وخارجها)، وغرفة الدرج وحدها يُرفع سقفها وهو فيها
function onOpenRoof(b) {
  var p = (typeof player != "undefined" && player) || null;
  return !!(p && b && b.roofAccess && forcedFl() == null && p.floor == b.fl - 1 && bAt(p.x, p.y) === b);
}
function roofHut(b) { // غرفة الدرج مع جدرانها بالخانات [عمود، صف، عرض، عمق]
  if (b.hutR === undefined) { b.hutR = null; if (b.roofAccess) b.lv[b.fl - 1].forEach(function (l) { if (l.k == "roofstairs") b.hutR = [l.x - 1, l.y - 1, l.w + 2, l.h + 2]; }); }
  return b.hutR;
}
function inRoofHut(b) {
  var H = b && roofHut(b); if (!H || !onOpenRoof(b)) return false;
  var c = Math.floor((player.x - b.x) / CS), r = Math.floor((player.y - b.y) / CS);
  return c >= H[0] && c < H[0] + H[2] && r >= H[1] && r < H[1] + H[3];
}
function roofY(b, y) { return b.y + b.ph + 0.02 + y * 1e-6; } // عمق ما على السطح: فوق رسم المبنى، ومرتّب فيما بينه
function roofDoors(b) { return DOORS.filter(function (d) { return d.b === b && d.f == b.fl - 1; }); }
function inView(b) { return !!b && (forcedFl() != null || (b === viewB() && !onOpenRoof(b))); }
function mode() { return ((viewB() && !onOpenRoof(viewB())) || forcedFl() != null) ? 1 : 0; }
var MODE_NAMES = ["الخارج", "داخل"];
function shownFloor(b, m) { var ff = forcedFl(), p = (typeof player != "undefined" && player) || null; return Math.max(0, Math.min(ff != null ? ff : (p ? p.floor : 0), b.fl - 1)); }

// ---------- الساعة والتقويم ----------
function pad2(n) { return (n < 10 ? "0" : "") + n; }
function arCount(n, one, two, few) { return n == 1 ? one : n == 2 ? two : n <= 10 ? n + " " + few : n + " " + one; }   // العدد مع المعدود بالفصحى
function fmtTime() { var t = Math.floor(clockMin) % 1440; return pad2(Math.floor(t / 60)) + ":" + pad2(t % 60); }
function updateClock() { var s = fmtTime(); if (s !== lastClk) { lastClk = s; clk.textContent = s; } }
function onTimeChanged() { /* لاحقًا: نقل السكان إلى أماكنهم حسب الوقت */ }
function dateStr() { return dayName() + " " + SEASONS[season] + " " + (dayN % MD + 1) + "/" + MD; }
// عند دخول شهر جديد يتبدل الفصل: شكل الصفصاف + الأرضية
function syncSeason(announce) {
  var m = Math.floor(dayN / MD);
  if (m !== season) { season = m; if (announce) gameLog(PXI(SEA_ICON[m]) + " دخلنا شهر " + SEASONS[m] + " — تغيّرت الأشجار والأرضية."); }
}
function setDate(m, d) {
  dayN = m * MD + d; syncSeason(true); updateClock(); hud();
  gameLog("تم ضبط التاريخ: " + dayName() + "، " + SEASONS[m] + " — يوم " + (d + 1)); closeMenu();
}

// ---------- السكان (52 من اللوربوك) ----------
function leafCells(b, f, li) {
  var out = [], arr = b.cells[f], k;
  for (k = 0; k < arr.length; k++) {
    var c = Math.floor((arr[k].x - b.x) / CS), r = Math.floor((arr[k].y - b.y) / CS);
    if (li < 0 || b.ri[f][r * b.w + c] == li) out.push(arr[k]);
  }
  return out;
}
function spotOK(t) {
  var b = bAt(t.x, t.y);
  if (!b) return true;
  if (t.floor >= b.fl) return false;
  var c = Math.floor((t.x - b.x) / CS), r = Math.floor((t.y - b.y) / CS), row = b.maps[t.floor][r];
  return !!row && row.charAt(c) === ".";
}
function placePeople(saved) {
  ents = [];
  var used = {};
  PEOPLE.forEach(function (pp, i) {
    var b = BID[pp[1]], rng = mul(hs(pp[0]) + i), f = 0, li = -1, ff, j;
    for (ff = 0; ff < b.fl && li < 0; ff++) for (j = 0; j < b.lv[ff].length; j++) if (pp[2] && b.lv[ff][j].k == pp[2]) { f = ff; li = j; break; }
    var arr = leafCells(b, f, li);
    if (!arr.length) { arr = b.cells[f]; }
    var p, key, tries = 0;
    do { p = arr[Math.floor(rng() * arr.length)]; key = b.id + "," + f + "," + p.x + "," + p.y; tries++; } while (used[key] && tries < 60);
    used[key] = 1;
    ents.push({ name: pp[0], home: b, x: p.x, y: p.y, floor: f });
  });
  if (saved && saved.v >= 3 && saved.p && saved.p.length == ents.length) {
    var g1b = BID.g1; // حفظ قبل v104: مخطط بيت كوفاك تغيّر، فيعود أهله إلى غرفهم، ومن كان فيه غيرهم يقف في الممر
    if (!(saved.mp >= 2)) saved.p.forEach(function (s, i) { if (s[0] == 1 && bAt(s[1], s[2]) === g1b) saved.p[i] = ents[i].home === g1b ? [ents[i].floor, ents[i].x, ents[i].y] : [1, g1b.x + 95, g1b.y + 155]; });
    var g2b = BID.g2; // حفظ قبل v127: مخطط محل الزهور تغيّر، فيعود أهله إلى غرفهم، ومن كان فيه غيرهم يقف في المحل
    if (!(saved.mp >= 3)) saved.p.forEach(function (s, i) { if (bAt(s[1], s[2]) === g2b) saved.p[i] = ents[i].home === g2b ? [ents[i].floor, ents[i].x, ents[i].y] : [0, g2b.x + 125, g2b.y + 95]; });
    var s1b = BID.s1; // حفظ قبل v252: مخطط المستشفى تغيّر، فيعود أهله إلى غرفهم، ومن كان فيه غيرهم يقف في الاستقبال
    if (!(saved.mp >= 4)) saved.p.forEach(function (s, i) { if (bAt(s[1], s[2]) === s1b) saved.p[i] = ents[i].home === s1b ? [ents[i].floor, ents[i].x, ents[i].y] : [0, s1b.x + 25 + i % 4 * 10, s1b.y + 105 + (i >> 2) % 5 * 10]; });
    saved.p.forEach(function (s, i) { if (spotOK({ x: s[1], y: s[2], floor: s[0] })) { ents[i].floor = s[0]; ents[i].x = s[1]; ents[i].y = s[2]; } });
  }
}

// ---------- الحفظ ----------
function saveState() {
  var st = { v: 4, mp: 4, t: clockMin, d: dayN, w: WKOFF, z: zoom, cx: cam.x, cy: cam.y, p: ents.map(function (e) { return [e.floor, Math.round(e.x * 10) / 10, Math.round(e.y * 10) / 10]; }) };
  var s = JSON.stringify(st);
  try { localStorage.setItem("thornfield_save", s); } catch (e) {}
  try { window.location.href = "thornsave://" + encodeURIComponent(s); } catch (e2) {}
}
function setBtn() {
  sv.innerHTML = frozen ? PXI("play") + "Play" : PXI("save") + "Save at this moment";
  sv.className = frozen ? "play" : "";
  clk.className = frozen ? "fz" : "";
}
sv.onclick = function () {
  if (!frozen) { frozen = true; saveState(); gameLog("تم الحفظ عند " + fmtTime() + " — " + dateStr() + " — العالم متجمّد. اضغط Play للمتابعة."); }
  else { frozen = false; gameLog("استمر العالم من " + fmtTime()); }
  setBtn();
};
function setZoom(z) { zoom = Math.max(Z_MIN, Math.min(Z_MAX, z)); clampCam(); }
function reset() {
  logs = [];
  var saved = SAVED;
  if (!saved) { try { var ls = localStorage.getItem("thornfield_save"); if (ls) saved = JSON.parse(ls); } catch (e) { saved = null; } }
  placePeople(saved);
  clockMin = 360; frozen = false; dayN = 0; WKOFF = 0;
  if (saved && typeof saved.t == "number") {
    clockMin = saved.t; frozen = true;
    if (typeof saved.d == "number") dayN = Math.max(0, Math.min(YEAR_DAYS - 1, Math.floor(saved.d)));
    if (typeof saved.w == "number") WKOFF = ((Math.floor(saved.w) % 7) + 7) % 7;
    if (saved.z) setZoom(saved.z);
    if (typeof saved.cx == "number") { cam.x = saved.cx; cam.y = saved.cy; }
    gameLog("تم تحميل آخر حفظ عند " + pad2(Math.floor(clockMin / 60)) + ":" + pad2(Math.floor(clockMin % 60)) + " — اضغط Play للمتابعة.");
  } else gameLog("ثورنفيلد: " + BD.length + " مبنى و" + ents.length + " ساكنًا. انقر على أي شيء لمعلوماته.");
  season = Math.floor(dayN / MD);
  setBtn(); updateClock(); hud();
}

// ---------- القوائم ----------
function hud() {
  var pp = (typeof player != "undefined" && player) || cam, T = Math.round(tempAt(pp.x, pp.y));
  l1.innerHTML = "سكان ثورنفيلد: <b>" + ents.length + "</b> · " + PXI("temp") + " <b>" + T + "°C</b>" + (WX.ev && wxInt() > 0.05 ? " · " + WXDEF[WX.ev.id].n : (wxOC() > 0.3 ? " · غائم" : "")) + (frozen ? " &nbsp; " + PXI("pause") + " متجمّد" : "");
  l2.innerHTML = PXI(SEA_ICON[season]) + " <b>" + dateStr() + "</b> · " + TREEL.length + " شجرة · " + BD.length + " مبنى";
}
function setTitle(t) { document.getElementById("ctitle").textContent = t; }
function addItem(label, fn, disabled, cls) {
  var b = document.createElement("button");
  b.className = "it" + (cls ? " " + cls : ""); b.textContent = label; b.disabled = !!disabled; b.onclick = fn;
  items.appendChild(b);
}
function goTo(b) { cam.x = b.x + b.pw / 2; cam.y = b.y + b.ph / 2; setZoom(2.8); closeMenu(); }
function buildTime() {
  items.innerHTML = ""; setTitle("ضبط الوقت");
  var row = document.createElement("div");
  row.style.cssText = "display:flex;gap:8px;direction:ltr;margin-top:6px";
  var selH = document.createElement("select"), selM = document.createElement("select"), i;
  selH.className = "tsel"; selM.className = "tsel";
  for (i = 0; i < 24; i++) { var o = document.createElement("option"); o.value = i; o.textContent = pad2(i); selH.appendChild(o); }
  for (i = 0; i < 60; i++) { var o2 = document.createElement("option"); o2.value = i; o2.textContent = pad2(i); selM.appendChild(o2); }
  var cur = Math.floor(clockMin) % 1440;
  selH.value = Math.floor(cur / 60); selM.value = cur % 60;
  row.appendChild(selH); row.appendChild(selM); items.appendChild(row);
  addItem("تطبيق الوقت", function () {
    var to = parseInt(selH.value, 10) * 60 + parseInt(selM.value, 10), d = to - Math.floor(clockMin);
    // تقديم الساعة يمرّر الوقت فعلًا على العالم كله (الزهور تذبل، الفطر ينمو، الملابس تنشف…)، والإرجاع يعدّل الساعة فقط
    if (d > 0 && typeof plAdvance == "function") plAdvance(to - clockMin); else clockMin = to;
    updateClock(); onTimeChanged(); gameLog("تم ضبط الوقت على " + fmtTime() + (d > 0 ? " (مرّت " + (d >= 60 ? arCount(Math.floor(d / 60), "ساعة", "ساعتان", "ساعات") + (d % 60 ? " و" + arCount(d % 60, "دقيقة", "دقيقتان", "دقائق") : "") : arCount(d, "دقيقة", "دقيقتان", "دقائق")) + ")" : "")); closeMenu();
  });
  addItem("رجوع", function () { buildMenu(); }, false, "cancel");
}
// تغيير الطقس: قائمة اختيار (نفس عجلة الآيفون مثل ضبط الوقت)
function wxCurName() { return WX.ev ? WXDEF[WX.ev.id].n : (wxOC() > 0.3 ? "غائم" : "صافٍ"); }
function buildWeather() {
  items.innerHTML = ""; setTitle("تغيير الطقس");
  var row = document.createElement("div");
  row.style.cssText = "display:flex;gap:8px;margin-top:6px";
  var sel = document.createElement("select"); sel.className = "tsel";
  function opt(par, v, t) { var o = document.createElement("option"); o.value = v; o.textContent = t; par.appendChild(o); }
  opt(sel, "clear", "صافٍ"); opt(sel, "overcast", "غائم");
  var g1 = document.createElement("optgroup"), g2 = document.createElement("optgroup");
  g1.label = "طقس " + SEASONS[season]; g2.label = "طقس الفصول الثانية";
  Object.keys(WXDEF).forEach(function (k) {
    var D = WXDEF[k], ss = wxSeas(D);
    opt(ss.indexOf(season) >= 0 ? g1 : g2, k, D.n + (ss.indexOf(season) >= 0 ? "" : " (" + ss.map(function (i) { return SEASONS[i]; }).join("، ") + ")"));
  });
  sel.appendChild(g1); sel.appendChild(g2);
  sel.value = WX.ev ? WX.ev.id : (wxOC() > 0.3 ? "overcast" : "clear");
  row.appendChild(sel); items.appendChild(row);
  addItem("تطبيق الطقس", function () { wxSet(sel.value); closeMenu(); });
  addItem("رجوع", function () { buildMenu(); }, false, "cancel");
}
// التقويم: 4 أشهر (الربيع، الصيف، الخريف، الشتاء) × 30 يومًا
function buildCal(m) {
  items.innerHTML = "";
  var cm = Math.floor(dayN / MD), cd = dayN % MD, i;
  if (m === undefined) {
    setTitle("التقويم — 4 أشهر");
    SEASONS.forEach(function (nm, mi) {
      addItem(nm + " — 30 يومًا" + (mi == cm ? "  ◂ الحالي" : ""), function () { buildCal(mi); }, false, mi == cm ? "cur" : "");
    });
    addItem("رجوع", function () { buildMenu(); }, false, "cancel");
    return;
  }
  setTitle("شهر " + SEASONS[m]);
  var grid = document.createElement("div"); grid.className = "cg wk";
  DAYNAMES.forEach(function (n) { var h = document.createElement("div"); h.className = "cgh"; h.textContent = n; grid.appendChild(h); });
  for (i = 0; i < dowOf(m * MD); i++) grid.appendChild(document.createElement("div"));   // فراغ قبل أول يوم في الشهر
  for (i = 0; i < MD; i++) (function (d) {
    var b = document.createElement("button"), w = dowOf(m * MD + d);
    b.className = "it" + (m == cm && d == cd ? " cur" : (w == 5 || w == 6 ? " we" : "")); b.textContent = d + 1;
    b.title = DAYNAMES[w];
    b.onclick = function () { setDate(m, d); };
    grid.appendChild(b);
  })(i);
  items.appendChild(grid);
  addItem("رجوع", function () { buildCal(); }, false, "cancel");
}
function buildMenu(page) {
  items.innerHTML = ""; setTitle("ثورنفيلد");
  if (page == "settings") {
    setTitle("الإعدادات");
    addItem(showLabels ? "الأسماء: ظاهرة (اضغط للإخفاء)" : "الأسماء: مخفية (اضغط للإظهار)", function () { showLabels = !showLabels; saveSettings(); buildMenu("settings"); });
    addItem(showReds ? "الحدود والـ hitbox: ظاهرة" : "الحدود والـ hitbox: مخفية", function () { showReds = !showReds; saveSettings(); buildMenu("settings"); });
    var FLN = ["الأرضي", "الأول", "الثاني"], ff = forcedFl();
    addItem("إظهار الطابق (المخططات): " + (ff == null ? "حسب مكان ستيفن" : FLN[ff]), function () {
      SET.viewFl = ff == null ? 0 : (ff >= 2 ? null : ff + 1); saveSettings(); buildMenu("settings");
    });
    addItem("مجال الرؤية (ما خلف الجدران وبعيدًا مظلم): " + (SET.fov === false ? "متوقف" : "يعمل"), function () { SET.fov = SET.fov === false; saveSettings(); buildMenu("settings"); });
    addItem("سجل المشاكل والمعلومات في شاشة اللعبة: " + (dgOn() ? "ظاهر" : "مخفي"), function () { SET.dg = !dgOn(); saveSettings(); dgShow(); buildMenu("settings"); });
    addItem("سجل المشاكل والمعلومات في Scriptable: " + (dgOnS() ? "ظاهر" : "مخفي"), function () { SET.dgs = !dgOnS(); saveSettings(); buildMenu("settings"); });
    addItem("انسخ تقرير الفحص", function () { try { window.location.href = "thorndiag://copy"; } catch (e) {} });
    var glOn = SET.gl !== false;
    addItem("الرسم: " + (glOn ? "معالج الرسوم (WebGL)" : "Canvas 2D") + (glOn !== !!ctx.isGL ? " — يُطبّق عند التشغيل القادم" : ""), function () { SET.gl = !glOn; saveSettings(); buildMenu("settings"); });
    if (typeof SETTINGS_EXTRA == "function") SETTINGS_EXTRA();
    addItem("رجوع", function () { buildMenu(); }, false, "cancel");
    return;
  }
  if (page == "places") {
    BD.forEach(function (b) { addItem(b.n, function () { goTo(b); }); });
    addItem("رجوع", function () { buildMenu(); }, false, "cancel");
    return;
  }
  addItem("Set the time", function () { buildTime(); }, frozen);
  addItem("التقويم (" + dateStr() + ")", function () { buildCal(); });
  addItem("تغيير الطقس (" + wxCurName() + ")", function () { buildWeather(); });
  addItem("اذهب إلى مكان…", function () { buildMenu("places"); });
  addItem("الإعدادات", function () { buildMenu("settings"); });
  addItem("إعادة البدء", function () { buildRestart(); });
  addItem("إغلاق", closeMenu, false, "cancel");
}
// ---------- إعادة البدء: تأكيد، ثم يغمض ستيفن عينيه، ويُمحى كل شيء ويبدأ العالم من أوله ----------
var RS_N = 14, RS_HALF = 6;
function buildRestart() {
  items.innerHTML = ""; setTitle("هل أنت متأكد؟");
  var m = document.createElement("div"); m.className = "cfmsg";
  m.textContent = "سيعود كل شيء كما كان عند أول تشغيل: ترجع الأغراض إلى أماكنها، وتُمحى الذكريات والحفظ، ويبدأ ستيفن جالسًا على سريره الساعة 06:00.";
  items.appendChild(m);
  var row = document.createElement("div"); row.className = "cfrow"; items.appendChild(row);
  [["إلغاء", function () { buildMenu(); }, ""], ["نعم", rsStart, " danger"]].forEach(function (q) {
    var b = document.createElement("button"); b.className = "it" + q[2]; b.textContent = q[0]; b.onclick = q[1]; row.appendChild(b);
  });
}
function rsBarSet(n) {
  var bar = document.getElementById("rsBar");
  if (bar.children.length != RS_N) { bar.innerHTML = ""; for (var i = 0; i < RS_N; i++) bar.appendChild(document.createElement("i")); }
  for (var j = 0; j < RS_N; j++) bar.children[j].className = j < n ? "f" : "";
  bar.style.display = "flex";
}
function rsAnim(ms, fn, done) {
  var t0 = performance.now();
  (function st() { var k = Math.min(1, (performance.now() - t0) / ms); fn(k); if (k < 1) requestAnimationFrame(st); else if (done) done(); })();
}
function rsStart() {
  closeMenu(); paused = true; window.__TF_RESET = 1;
  // لا حفظ بعد الآن في هذه الصفحة: الحفظ القديم سيُحذف
  saveState = function () {}; if (typeof window.nvSave == "function") window.nvSave = function () {};
  var o = document.getElementById("rsOv"), lids = o.querySelectorAll(".rl"); o.className = "on";
  // جفن يثقل: ينزل، يرتفع قليلًا، ثم ينغلق
  var K = [[0, 0], [0.34, 30], [0.55, 19], [1, 50.5]];
  rsAnim(1000, function (k) {
    var h = 0;
    for (var i = 1; i < K.length; i++) if (k <= K[i][0]) { var a = K[i - 1], b = K[i], u = (k - a[0]) / (b[0] - a[0]); u = u * u * (3 - 2 * u); h = a[1] + (b[1] - a[1]) * u; break; }
    lids[0].style.height = h + "%"; lids[1].style.height = h + "%";
  }, function () {
    o.className = "on blk"; lids[0].style.height = lids[1].style.height = "0";
    var n = 0; rsBarSet(0);
    var iv = setInterval(function () {
      n++; rsBarSet(n);
      if (n >= RS_HALF) {
        clearInterval(iv);
        try { localStorage.removeItem("thornfield_save"); localStorage.removeItem("thornfield_npc"); } catch (e) {}
        if (typeof window.__TF_RESET_HOOK == "function") window.__TF_RESET_HOOK();
        else try { window.location.href = "thornreset://"; } catch (e2) {}
        // ينبض آخر مربع حتى تصل الصفحة الجديدة
        var on = 1; setInterval(function () { on = !on; rsBarSet(on ? RS_HALF : RS_HALF - 1); }, 300);
      }
    }, 45);
  });
}
// الصفحة الجديدة بعد إعادة البدء: يكتمل الشريط، ثم أشعة بيضاء من الوسط، ثم يتلاشى الأبيض والأسود
function rsBoot() {
  if (!RESETFX) return;
  paused = true;
  var o = document.getElementById("rsOv"), cv = document.getElementById("rsC"), bar = document.getElementById("rsBar"), n = RS_HALF;
  rsBarSet(n);
  var iv = setInterval(function () {
    n++; rsBarSet(n); if (n < RS_N) return;
    clearInterval(iv);
    setTimeout(function () {
      var S = 6, W = Math.ceil(innerWidth / S), H = Math.ceil(innerHeight / S), g = cv.getContext("2d"), cx = W / 2, cy = H / 2, R = Math.hypot(W, H);
      cv.width = W; cv.height = H; g.imageSmoothingEnabled = false; cv.style.display = "block";
      var RAYS = 16, rot = Math.random() * 6.28;
      rsAnim(1500, function (k) {
        g.clearRect(0, 0, W, H);
        bar.style.opacity = String(Math.max(0, 1 - k * 4));
        var len = R * Math.min(1, k * 1.6), wid = 0.02 + Math.pow(k, 2.2) * 0.5, white = Math.max(0, (k - 0.55) / 0.45);
        g.fillStyle = "#fff";
        for (var i = 0; i < RAYS; i++) {
          var a = rot + k * 0.5 + i * 6.2832 / RAYS, w2 = wid * (i % 2 ? 0.7 : 1);
          g.beginPath(); g.moveTo(cx, cy);
          g.lineTo(cx + Math.cos(a - w2) * len, cy + Math.sin(a - w2) * len);
          g.lineTo(cx + Math.cos(a + w2) * len, cy + Math.sin(a + w2) * len); g.closePath(); g.fill();
        }
        var cr = 1 + k * k * R * 0.5; g.fillRect(Math.round(cx - cr / 2), Math.round(cy - cr / 2), Math.round(cr), Math.round(cr));
        if (white > 0) { g.globalAlpha = white; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
      }, function () {
        bar.style.display = "none"; o.className = "on";
        rsAnim(1100, function (k) { cv.style.opacity = String(1 - k * k); }, function () {
          o.className = ""; cv.style.display = "none"; cv.style.opacity = "1"; bar.style.opacity = "1";
          paused = false; RESETFX = false;
          gameLog("بدأ كل شيء من جديد. الساعة " + fmtTime() + " — " + dateStr() + ".");
        });
      });
    }, 180);
  }, 40);
}
// الإعدادات تنحفظ على الجهاز
var SET = {};
try { SET = JSON.parse(localStorage.getItem("thornfield_settings") || "{}") || {}; } catch (e) { SET = {}; }
// ملف الإعدادات على الجهاز (Scriptable) أهم من localStorage لأن ذاكرة الصفحة تنمسح كل تشغيل
if (SETSAVED && typeof SETSAVED == "object") SET = SETSAVED;
if (typeof SET.labels == "boolean") showLabels = SET.labels;
if (typeof SET.reds == "boolean") showReds = SET.reds;
var SETTINGS_EXTRA = null; // وحدة التصرفات تضيف إعداداتها هنا
function saveSettings() { SET.labels = showLabels; SET.reds = showReds; var js = JSON.stringify(SET); try { localStorage.setItem("thornfield_settings", js); } catch (e) {} try { window.location.href = "thornset://" + encodeURIComponent(js); } catch (e2) {} }
function openMenu() { paused = true; buildMenu(); ov.className = "show"; }
function closeMenu() { paused = false; ov.className = ""; }
document.getElementById("open").onclick = openMenu;
document.getElementById("open").innerHTML = PXI("menu") + " القائمة";
document.getElementById("zo").innerHTML = PXI("minus", 3);
document.getElementById("zi").innerHTML = PXI("plus", 3);

// ---------- النقر للمعلومات ----------
function showInfo(title, lines, x, y, r) {
  infoEl.innerHTML = "<b>" + title + "</b>" + (lines.length ? "<br>" + lines.join("<br>") : "");
  infoEl.style.display = "block";
  sel = x != null ? { x: x, y: y, r: r || 10, t: 2.5 } : null;
}
infoEl.onclick = function () { infoEl.style.display = "none"; sel = null; };
function treeInfo(t) {
  var l = ["النوع: " + t.sp.n + (t.ex == "بيت شجرة" ? "" : (t.keep ? " (تحتفظ بأوراقها في الشتاء)" : " (تُسقط أوراقها آخر الخريف)")), "العمر: " + t.age + " سنة", "الارتفاع التقريبي: " + t.ht + " م", "غير مثمرة"];
  if (t.ex == "بيت شجرة") l.push("عليها بيت شجرة في ملعب الحصى.");
  if (t.ex == "صفصاف الشارع") l.push("من شجرات الصفصاف الثلاث الباقية في شارع الصفصاف.");
  return l;
}
function leafLabel(l) { return (l.k && KL[l.k]) || (RM[l.t] || RM.room)[0]; }
function bHit(b, m, wx, wy) {
  var rf = onOpenRoof(b), rr0 = rf ? Math.floor((wy - b.y) / CS) : 0;
  if (rf && b.maps[b.fl - 1][rr0] && b.maps[b.fl - 1][rr0].charAt(Math.floor((wx - b.x) / CS)).trim().replace("#", "") == "") rf = false;
  if (!inView(b) && !rf) return { t: b.n, l: b.inf, x: b.x + b.pw / 2, y: b.y + b.ph / 2, r: b.pw / 2 };
  var f = shownFloor(b, m), c = Math.floor((wx - b.x) / CS), r = Math.floor((wy - b.y) / CS);
  var ch = (b.maps[f][r] && c >= 0 && c < b.w) ? b.maps[f][r].charAt(c) : "#";
  var li = b.ri[f][r * b.w + c], rn = li >= 0 ? leafLabel(b.lv[f][li]) : "";
  var cx = b.x + c * CS + CS / 2, cy = b.y + r * CS + CS / 2, fn = "الدور " + flName(b, f);
  if (ch == "f") return { t: "سور", l: [b.n + " — " + fn], x: cx, y: cy, r: 7 };
  if (ch == "#") return { t: "جدار", l: [b.n + " — " + fn], x: cx, y: cy, r: 7 };
  if (ch == "w") return { t: "نافذة", l: [b.n + " — " + fn], x: cx, y: cy, r: 7 };
  if (ch == "S") return { t: "درج", l: ["يربط بين طوابق " + b.n + ".", fn], x: cx, y: cy, r: 8 };
  if (ch == "D" || ch == "d") {
    var dd = doorAt(b, f, c, r), ds = !dd ? "" : (dd.locked ? "مقفل" : (dd.open ? "مفتوح" : "مغلق"));
    return ch == "D" ? { t: "الباب الخارجي", l: [b.n, ds], x: cx, y: cy, r: 8 } : { t: "باب داخلي", l: [b.n + " — " + fn, ds], x: cx, y: cy, r: 7 };
  }
  return { t: rn || b.n, l: ["" + b.n, fn], x: cx, y: cy, r: 9 };
}
function visible(e, m) {
  var b = bAt(e.x, e.y);
  if (!b) return true;
  if (onOpenRoof(b)) return e.floor === b.fl - 1;
  if (!inView(b)) return false;
  return e.floor === shownFloor(b, m);
}
function hitTest(wx, wy) {
  var m = mode(), i, best = null, bd = 11;
  ents.forEach(function (e) { if (!visible(e, m)) return; var d = Math.hypot(e.x - wx, e.y - wy); if (d < bd) { bd = d; best = e; } });
  if (best) return { t: best.name, l: [], x: best.x, y: best.y, r: 10 };
  var ph = placedHit(wx, wy, m); if (ph) return ph;
  var oh = objHit(wx, wy); if (oh) return oh;
  var b = bAt(wx, wy) || exCover(wx, wy), pick = null, pd = -1;
  var ins = inView(b);
  if (b) { pick = { k: "b" }; pd = ins ? 1e9 : b.y + b.ph; }
  if (!ins) {
    TREEL.forEach(function (t) {
      var cr = treeCrown(t), dx = wx - cr.x, dy = wy - cr.y;
      if (dx * dx + dy * dy < cr.r * cr.r || (Math.abs(wx - t.x) < 4 && wy > cr.y && wy < t.y + 7)) { var d = t.y + 6; if (d > pd) { pd = d; pick = { k: "t", t: t, cr: cr }; } }
    });
  }
  if (pick && pick.k == "t") return { t: "شجرة " + pick.t.sp.n, l: treeInfo(pick.t), x: pick.cr.x, y: pick.cr.y, r: pick.cr.r };
  if (pick && pick.k == "b") return bHit(b, m, wx, wy);
  var small = LM.filter(function (o) { return o.r <= 60; });
  for (i = 0; i < small.length; i++) if (Math.hypot(small[i].x - wx, small[i].y - wy) < small[i].r) return { t: small[i].t, l: small[i].l, x: small[i].x, y: small[i].y, r: Math.min(30, small[i].r) };
  var c2 = Math.floor(wx / CS), r2 = Math.floor(wy / CS);
  if (inB(c2, r2) && roadId[ix(c2, r2)]) { var s = STREETS[roadId[ix(c2, r2)] - 1]; return { t: s.n, l: s.d, x: wx, y: wy, r: 14 }; }
  var big = LM.filter(function (o) { return o.r > 60; });
  for (i = 0; i < big.length; i++) {
    var o = big[i];
    if (o.id == "sky" && wy < 46) return { t: o.t, l: o.l, x: wx, y: wy, r: 12 };
    if (o.id == "river" && wy > RIVER_S) return { t: o.t, l: o.l, x: wx, y: wy, r: 12 };
    if (o.id == "field" && wx > FIELD.x && wx < FIELD.x + FIELD.w && wy > FIELD.y && wy < FIELD.y + FIELD.h) return { t: o.t, l: o.l, x: wx, y: wy, r: 14 };
  }
  return null;
}
function doTap(sx, sy) {
  var w = toWorld(sx, sy), h = hitTest(w.x, w.y);
  if (h) showInfo(h.t, h.l.filter(function (s) { return s; }), h.x, h.y, h.r);
  else { infoEl.style.display = "none"; sel = null; }
}

// ---------- الكاميرا واللمس ----------
function baseScale() { return Math.min(VW / WW, VH / WH); }
function scale() { return baseScale() * zoom; }
function toWorldRaw(sx, sy) { var s = scale(); return { x: cam.x + (sx - VW / 2) / s, y: cam.y + (sy - VH / 2) / s }; }
// موضع اللمسة: وستيفن في دور علوي، الشارع مرسوم أنزل من مكانه، وواجهة الأدوار التي تحته ليست شيئًا يُلمس
function toWorld(sx, sy) {
  var w = toWorldRaw(sx, sy), d = outDown(), b = d ? viewB() : null; if (!b) return w;
  if (bldRects(b, EXUW).some(function (r) { return w.x >= r[0] && w.x < r[0] + r[2] && w.y >= r[1] && w.y < r[1] + r[3]; })) return w;
  if (bldRects(b, 0).some(function (r) { return w.x >= r[0] && w.x < r[0] + r[2] && w.y >= r[1] && w.y < r[1] + r[3] + d; })) return { x: -1e6, y: b.y };
  w.y -= d; return w;
}
// الكاميرا: ما تطلع الشاشة برا الخلفية (وإلا يبان حد أسود مقطوع)
function clampCam() {
  cam.x = Math.max(0, Math.min(WW, cam.x)); cam.y = Math.max(0, Math.min(WH, cam.y));
  var s = scale(), hw = VW / 2 / s, hh = VH / 2 / s;
  var x0 = -MX + hw, x1 = WW + MX - hw, y0 = -MYT + hh, y1 = WH + MYB - hh;
  cam.x = x0 > x1 ? WW / 2 : Math.max(x0, Math.min(x1, cam.x));
  cam.y = y0 > y1 ? WH / 2 : Math.max(y0, Math.min(y1, cam.y));
}
document.getElementById("zi").onclick = function () { setZoom(zoom * 1.35); };
document.getElementById("zo").onclick = function () { setZoom(zoom / 1.35); };
function updRect() { var r = cv.getBoundingClientRect(); RX = r.left; RY = r.top; RSX = VW / (r.width || VW); RSY = VH / (r.height || VH); }
function P(t) { return { x: (t.clientX - RX) * RSX, y: (t.clientY - RY) * RSY }; }
var gs = { n: 0, x: 0, y: 0, d: 0 }, tap = { t: 0, x: 0, y: 0, ok: false };
function td(t) { var a = P(t[0]), b = P(t[1]); return Math.hypot(a.x - b.x, a.y - b.y); }
cv.addEventListener("touchstart", function (ev) {
  ev.preventDefault(); updRect();
  var t = ev.targetTouches, a;
  if (t.length == 1) { a = P(t[0]); gs.n = 1; gs.x = a.x; gs.y = a.y; tap.t = Date.now(); tap.x = a.x; tap.y = a.y; tap.ok = true; }
  else if (t.length >= 2) { var p0 = P(t[0]), p1 = P(t[1]); gs.n = 2; gs.d = td(t); gs.x = (p0.x + p1.x) / 2; gs.y = (p0.y + p1.y) / 2; tap.ok = false; }
}, { passive: false });
cv.addEventListener("touchmove", function (ev) {
  ev.preventDefault();
  var t = ev.targetTouches, a;
  if (t.length == 1 && gs.n == 1) {
    a = P(t[0]);
    if (Math.hypot(a.x - tap.x, a.y - tap.y) > 8) tap.ok = false;
    cam.x -= (a.x - gs.x) / scale(); cam.y -= (a.y - gs.y) / scale();
    gs.x = a.x; gs.y = a.y; clampCam();
  } else if (t.length >= 2) {
    tap.ok = false;
    var p0 = P(t[0]), p1 = P(t[1]), mx = (p0.x + p1.x) / 2, my = (p0.y + p1.y) / 2, d = td(t);
    if (gs.n != 2) { gs.n = 2; gs.d = d; gs.x = mx; gs.y = my; return; }
    var before = toWorldRaw(mx, my);
    if (gs.d > 0) setZoom(zoom * d / gs.d);
    var after = toWorldRaw(mx, my);
    cam.x += before.x - after.x - (mx - gs.x) / scale(); cam.y += before.y - after.y - (my - gs.y) / scale();
    gs.d = d; gs.x = mx; gs.y = my; clampCam();
  }
}, { passive: false });
function tend(ev) {
  ev.preventDefault();
  var t = ev.targetTouches;
  if (t.length == 0) { if (gs.n == 1 && tap.ok && Date.now() - tap.t < 450) doTap(tap.x, tap.y); gs.n = 0; }
  else if (t.length == 1) { var a = P(t[0]); gs.n = 1; gs.x = a.x; gs.y = a.y; tap.ok = false; }
}
cv.addEventListener("touchend", tend, { passive: false });
cv.addEventListener("touchcancel", function (ev) { tap.ok = false; tend(ev); }, { passive: false });

// ---------- التحديث ----------
var GAME_MPS = 0.2; // دقائق لعبة لكل ثانية حقيقية: كل 5 ثواني = دقيقة وحدة
function update(dt) {
  if (!frozen) {
    clockMin += dt * GAME_MPS;
    if (clockMin >= 1440) { clockMin -= 1440; dayNext(); syncSeason(true); }
  }
  updateClock();
  wxTick(dt); doorTick(dt); glTick();
  if (sel) { sel.t -= dt; if (sel.t <= 0) sel = null; }
  hudT += dt;
  if (hudT > 0.5) { hudT = 0; hud(); }
  ents.forEach(function (e) { chAnim(e, dt); });
}

// ---------- الرسم ----------
// ---------- الشخصيات (v248): الجسد والملابس والوجه والشعر طبقات تُركَّب على المفاصل ----------
//   الصور من Thornfield/characters (tools/characters/make.py). البناء ثلاث مراحل:
//     1) bdSet: ملابس الشخص الآن (woNow) تُلوَّن بألوان أغراضها وتُقطَّع مع جسده عند مفاصله، لكل جهة. الشرق معكوس الغرب.
//     2) bdPose: أين كل مفصل الآن: واقف، أو ماشٍ (rgLegs)، أو في وضعية من BDP، أو يمسك يدًا (e.rg).
//     3) bdBuild: توضع الأجزاء على مفاصلها، ثم يُرسم حول الناتج حد بلون القطعة نفسها، ثم الوجه والشعر وما على الرأس.
//   الرمش والفم (bdFace) يبدّلان بكسلات العينين والفم وحدها في اللوحة المحفوظة.
//   e.x, e.y = مكان القدمين على الأرض، وe.act حالة الحركة، وe.pose الوضعية، وe.pz وضعية للرسم وحده (الصلاة).
var CHI = __CHI__;
var CHW = 24, CHH = 23, CHAX = 12, CHAY = 21; // صندوق الشخص في العالم (× PPX) ونقطة القدمين
var CHP = { W: 288, H: 276, AX: 144, AY: 252, S: CHI.k }; // لوحة الصندوق نفسه بالبكسل. S: بكسل لكل سنتيمتر
function chPal(name) { return { n: name }; }
function bdWork(e) { return null; } // إيماءة عمله الآن، يعرّفها ThornfieldNPC.js
function woNow(n) { return { k: "", L: [] }; } // ما يلبسه الآن. يعيده ThornfieldBehavior من القطع الملبوسة نفسها (WEAR)
function chInfo(name) { return CHI.who[name] || CHI.who["ستيفن نجيم"]; }
function chSide(e) { var d = e.dir; return d == "N" || d == "W" || d == "E" ? d : "S"; }
// ---------- شعر ستيفن: طبقتان فوق الجسد وخلفه، من tools/characters/hair.py. وشعر غيره ورقة واحدة لكل شخص (locks.py) ----------
//   CHI.hair[الاسم]: لكل تسريحة وجهة ورقة فيها كل الأطوال، شهرًا بعد شهر. hrOf يعيد حال شعر الشخص الآن: { L سم, st رقم التسريحة, messy, wet }
var HRC = {}, HR_WET = [[8, 8, 14], [18, 17, 26], [31, 30, 43], [74, 88, 114], [150, 172, 200], [52, 40, 42], [106, 82, 70]];
function hrOf(n) { return null; }
function hrSt(n, o) { // o يبدّل بعض حاله (لمعاينة شعر آخر). القصّة لا تُرسم إلا في الأطوال التي هي فيها، وبعدها الشعر متساوٍ
  var M = CHI.hair && CHI.hair[n], h = M && hrOf(n), i, c, s; if (!h) return null; if (o) h = Object.assign({}, h, o); i = Math.max(0, Math.min(M.n - 1, Math.floor((h.L - M.min) / M.cm + 0.02))); c = h.cut || 0; s = M.span[c]; if (i < s[0] || i >= s[1]) { c = 0; s = M.span[0]; }
  return { M: M, c: c, i: i, j: i - s[0], k: M.cut[c] + "|" + M.st[h.messy ? M.st.length - 1 : h.st], st: h.messy ? "m" : h.st, wet: h.wet ? 1 : 0 };
}
function hrKey(n) { var h = hrSt(n); return h ? "h" + h.c + "_" + h.st + "_" + h.i + (h.wet ? "w" : "") : ""; } // مفتاح الشعر في اللوحات المحفوظة
function hrEach(n, d, fn, o) { // fn(x, y, اللون، فوق الجسد، على الجسد وحده) ببكسلات لوحة الجسد. لون فارغ: ظل الشعر على الجبين
  var h = hrSt(n, o), f = h && h.M.f[h.k + "|" + d], R = h && h.M.r[h.k + "|" + d][h.j], C, im, i, a, P, top = {}; if (!f) return; C = HRC[f];
  if (!C) { if (Object.keys(HRC).length > 7) HRC = {}; im = ixImg(f); a = new Uint8Array(im.width * im.height); for (i = 0; i < a.length; i++) if (im.data[i * 4 + 3]) a[i] = 1 + h.M.pal.findIndex(function (c) { return c[0] == im.data[i * 4]; }); C = HRC[f] = { w: im.width, a: a }; }
  P = h.wet ? HR_WET : h.M.pal; ["b", "f"].forEach(function (l) { var r = R[l], x, y, c; if (r) { for (y = 0; y < r[3]; y++) for (x = 0; x < r[2]; x++) if ((c = C.a[(r[1] + y) * C.w + r[0] + x])) { fn(r[4] + x, r[5] + y, P[c - 1], l == "f"); if (l == "f" && r[5] + y < 45 && !(top[x] >= 0)) top[x] = r[5] + y; }
    if (l == "f") for (x = 0; x < r[2]; x++) { if (top[x] >= 0) for (y = 1; y < 4; y++) fn(r[4] + x, top[x] - y, P[c0(x, top[x])], true, true); for (y = r[3] - 1; y >= 0; y--) if ((c = C.a[(r[1] + y) * C.w + r[0] + x]) && c < 6 && r[5] + y < 47 && (y == r[3] - 1 || !C.a[(r[1] + y + 1) * C.w + r[0] + x])) fn(r[4] + x, r[5] + y + 1, null, true, true); } } function c0(x, t) { return C.a[(r[1] + t - r[5]) * C.w + r[0] + x] > 5 ? 5 : 0; } }); // حدّ الرأس فوق الشعر يأخذ لون حدّه
}
// ---------- 1) الطقم: الجسد والملابس مقطّعة عند المفاصل ----------
//   البكسل لون كامل (ألفا 255)، أو ظلّ على ما تحته (1)، أو لون يوضع حيث يوجد جسد فقط (254). n: لون حدّه في S.ln، و128 لبكسل منفرد في رسمته (نقشة) فلا يُنظَّف
var RG_X = CHP.AX - CHI.ax, RG_Y = CHP.AY - CHI.ay, BD_N = 133 * 237, BD_LY = ["T", "F", "H", "O", "RA", "LA", "RL", "LL", "RS", "LS", "NA", "FA", "NL", "FL", "NS", "FS"], BD_ONE = { thobe: 1, coat: 1, tunic: 1, robe: 1 };
var BD_T = new Uint32Array(BD_N), BD_TN = new Uint8Array(BD_N), BD_FXC = [[236, 228, 210], [70, 60, 62], [226, 184, 84], [150, 108, 44], [206, 212, 220], [120, 128, 142]].map(bdU), BD_RC = {}, BDF = new Map(), BDF_N = 0, BDS = new Map(), BDJ = {};
function bdU(c) { return (255 << 24 | c[2] << 16 | c[1] << 8 | c[0]) >>> 0; }
function bdDk(c) { return ((c & 0xff000000) | (c >>> 16 & 255) * 0.84 << 16 | (c >>> 8 & 255) * 0.78 << 8 | (c & 255) * 0.8) >>> 0; } // ظل قماش على ما تحته
function bdRamp(h) { // ست درجات من لون الغرض: الفاتح يميل إلى الدفء والظل إلى البرودة. مثل ramp في tools/characters/cloth.py
  if (BD_RC[h]) return BD_RC[h];
  var q = [1, 3, 5].map(function (i) { var v = parseInt(h.substr(i, 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }), l = Math.cbrt(0.4122214708 * q[0] + 0.5363325363 * q[1] + 0.0514459929 * q[2]), m = Math.cbrt(0.2119034982 * q[0] + 0.6806995451 * q[1] + 0.1073969566 * q[2]), s = Math.cbrt(0.0883024619 * q[0] + 0.2817188376 * q[1] + 0.6299787005 * q[2]);
  var L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, b = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s, C = Math.hypot(a, b), H = Math.atan2(b, a), up = Math.min(0.1, (1 - L) * 0.55), dn = 0.07 + 0.085 * Math.min(1, L / 0.7), P2 = Math.PI * 2;
  return (BD_RC[h] = [[up * 1.5, 1, 0.85], [up * 0.62, 0.5, 0.95], [0, 0, 1], [-dn * 0.72, -0.5, 1.02], [-dn * 1.42, -1, 1], [-dn * 2.55, -1.4, 0.9]].map(function (z) {
    var y = Math.max(0.13, Math.min(0.985, L + z[0])), t = (z[1] < 0 ? 265 : 85) * Math.PI / 180, g = Math.abs(z[1]), d = (((t - H + Math.PI) % P2) + P2) % P2 - Math.PI, hh = H + Math.max(-0.22, Math.min(0.22, d)) * g * Math.min(1, C / 0.05) * 0.75, A = C * z[2] * Math.cos(hh) + 0.01 * g * Math.cos(t), B = C * z[2] * Math.sin(hh) + 0.01 * g * Math.sin(t);
    var r = Math.pow(y + 0.3963377774 * A + 0.2158037573 * B, 3), e = Math.pow(y - 0.1055613458 * A - 0.0638541728 * B, 3), f = Math.pow(y - 0.0894841775 * A - 1.291485548 * B, 3);
    return bdU([4.0767416621 * r - 3.3077115913 * e + 0.2309699292 * f, -1.2684380046 * r + 2.6097574011 * e - 0.3413193965 * f, -0.0041960863 * r - 0.7034186147 * e + 1.707614701 * f].map(function (v) { v = Math.max(0, Math.min(1, v)); return Math.round((v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055) * 255); }));
  }));
}
function bdSheet(f) { // ورقة بألوان مفهرسة، تبقى مفكوكة ما دامت تُستعمل
  var s = BDF.get(f), k; if (s) { BDF.delete(f); BDF.set(f, s); return s; } s = ixRaw(f); BDF.set(f, s); BDF_N += s.a.length; while (BDF_N > 2.4e6 && BDF.size > 1) { k = BDF.keys().next().value; BDF_N -= BDF.get(k).a.length; BDF.delete(k); } return s;
}
function bdTxt(t, i) { // طبقات جهة من النص: [رقم الطبقة، x، y، العرض، الارتفاع، X، Y] كل عدد حرفان في نظام 36
  var s = (t || "").split("|")[i], L = [], k, j, r; if (s) for (k = 0; k < s.length; k += 14) { r = []; for (j = 0; j < 14; j += 2) r.push(parseInt(s.substr(k + j, 2), 36)); L.push(r); } return L;
}
function bdFit(I, g) { // ملف القطعة على هذا الجسد. قطعة لم تُفصَّل عليه تأخذ أقرب شكل من صنفها
  var W = I.w || {}, k, b = null, bn = -1, q = g.f.split("_"), kin = { shirt: ["blouse", "polo", "tee"], blouse: ["shirt", "tee"], polo: ["tee", "shirt"], tee: ["polo", "shirt"], sweater: ["hoodie", "tee"], hoodie: ["sweater", "tee"], cardigan: ["jacket", "coat"], jacket: ["coat", "cardigan"], blazer: ["jacket", "coat"], skirt: ["trousers"], tights: ["trousers"], pjtop: ["shirt", "tee"], thobe: ["dress", "robe"], dress: ["thobe"], hat: ["beanie"], beanie: ["hat"] }[g.k] || [];
  if (W[g.f]) return g.f; for (k in W) { var p = k.split("_"), n = p[0] == g.k ? 100 : kin.indexOf(p[0]) >= 0 ? 50 - kin.indexOf(p[0]) * 10 : -1; if (n < 0) continue; p.forEach(function (z) { n += q.indexOf(z) > 0 ? 2 : -1; }); if (n > bn) { bn = n; b = k; } } return b;
}
function bdJoints(n, d) { // مفاصل الشخص في لوحة CHP. أسماء الأطراف R وL لصاحب الجسد، وnear أقربها إلى الناظر من الجانب
  var k = n + "|" + d, o = BDJ[k], V, e = d == "E"; if (o) return o; V = chInfo(n).b[e ? "W" : d]; o = BDJ[k] = { near: e ? "R" : d == "W" ? "L" : "" };
  Object.keys(V.j).forEach(function (q) { o[/^[NF]/.test(q) ? (q.charAt(0) == "N" ? o.near : o.near == "R" ? "L" : "R") + q.slice(1) : q] = V.j[q].map(function (z) { return { x: RG_X + (e ? 133 - z[0] : z[0]), y: RG_Y + z[1], r: z[2] }; }); }); return o;
}
function bdSet(n, d) {
  var w = woNow(n), k = n + "|" + d + "|" + w.k + hrKey(n), S = BDS.get(k), q; if (S) { BDS.delete(k); BDS.set(k, S); return S; }
  S = d == "E" ? bdFlip(w.L.some(function (g) { return g.hf; }) ? bdMake(n, "W", Object.assign({}, w, { L: w.L.map(function (g) { return g.hf ? Object.assign({}, g, { hf: g.hf == "R" ? "L" : "R" }) : g; }) })) : bdSet(n, "W"), n) : bdMake(n, d, w); S.k = k; BDS.set(k, S); while (BDS.size > 64) { q = BDS.keys().next().value; BDS.delete(q); } return S;
}
function bdHas(n, d) { return BDS.has(n + "|" + d + "|" + woNow(n).k + hrKey(n)); }
function bdCut(b, solo) { // يقصّ ما رُسم في اللوح المؤقت، ويفرغه
  var x0 = b[0], y0 = b[1], w = b[2] - x0 + 1, h = b[3] - y0 + 1, a, n, x, y, i, j, c, u, v, T = BD_T; if (w <= 0) return null; a = new Uint32Array(w * h); n = new Uint8Array(w * h);
  for (y = 0; y < h; y++) for (x = 0; x < w; x++) { i = (y0 + y) * 133 + x0 + x; c = T[i]; if (!c) continue; j = y * w + x; a[j] = c; n[j] = BD_TN[i]; if (!solo) continue; i = 0; for (v = Math.max(0, y - 1); v <= y + 1 && v < h; v++) for (u = Math.max(0, x - 1); u <= x + 1 && u < w; u++) if (T[(y0 + v) * 133 + x0 + u] == c) i++; if (i < 2) n[j] |= 128; }
  for (y = y0; y <= b[3]; y++) T.fill(0, y * 133 + x0, y * 133 + b[2] + 1); return { x: RG_X + x0, y: RG_Y + y0, w: w, h: h, a: a, n: n };
}
function bdSafe(n, W) { // قطعة لا ملف لها على هذا الجسد (رداء لم يُرسم له) تسقط. وإن لم يبق ما يستر الجذع والوركين عاد القميص الداخلي والسروال القصير، فلا يُرسم أحد بلا ستر
  var I = chInfo(n), L = W.L.filter(function (g) { return bdFit(I, g); }), has = function (T) { return L.some(function (g) { return T[g.k]; }); }, f = (NPC_LOOK[n] || {}).sx == "f", t = has(WR_FULL), a = L.length != W.L.length;
  if (W.nude) return W;   // العري المقصود (الاستحمام): لا فانيلة ولا سروال قصير
  if (!has(WR_TOP) && !t) { L.push(woG("tank", {}, "#ece8de")); a = 1; }
  if (!has({ trousers: 1, skirt: 1, boxers: 1, tights: 1 }) && !t) { L.push(woG("boxers", {}, f ? "#b8a0a0" : "#8a92a4", f ? "#e4d8d4" : "#d4d8e0")); a = 1; }
  if (!a) return W; L.sort(function (x, y) { return x.z - y.z; }); return Object.assign({}, W, { L: L });
}
function bdMake(n, d, W) {
  W = bdSafe(n, W); var I = chInfo(n), V = I.b[d], di = "SWN".indexOf(d), at = I.f.slice(0, I.f.lastIndexOf("/") + 1), im = ixImg(V.f), px = new Uint32Array(im.data.buffer, im.data.byteOffset, im.width * im.height), J = bdJoints(n, d), S = { n: n, d: d, j: J, near: J.near, ln: I.b.c.map(bdU), rp: [0, 0], arm: {}, leg: {}, tr: [] }, B, G = [], T = BD_T, TN = BD_TN, side = d == "W", dy = 234 - I.h - 23;
  function box() { B = [999, 999, -1, -1]; } function grow(x, y) { if (x < B[0]) B[0] = x; if (x > B[2]) B[2] = x; if (y < B[1]) B[1] = y; if (y > B[3]) B[3] = y; } box();
  function skin(q) { var r = V.p[q], x, y, c, i; if (!r) return; for (y = 0; y < r[3]; y++) for (x = 0; x < r[2]; x++) if ((c = px[(r[1] + y) * im.width + r[0] + x])) { i = (r[5] + y) * 133 + r[4] + x; T[i] = c; TN[i] = 0; grow(r[4] + x, r[5] + y); } }
  function each(g, l, fn) { var r = g.L[l], s = g.s, x, y, t; if (r) for (y = 0; y < r[4]; y++) for (x = 0; x < r[3]; x++) if ((t = s.a[(r[2] + y) * s.w + r[1] + x])) fn(r[5] + x, r[6] + y, t - 1); }
  function stamp(g, l, ok) { each(g, l, function (x, y, t) { if (ok && !ok(x, y)) return; var i = y * 133 + x; T[i] = g.c[t]; TN[i] = g.n + (t > 17 ? 0 : (t / 6) | 0); grow(x, y); }); }
  function wide(g, l, q) { var a = 999, b = -1, Y = Math.round(q.y - RG_Y); each(g, l, function (x, y) { if (y == Y) { a = Math.min(a, x); b = Math.max(b, x); } }); return Math.max(q.r, b >= a ? (b - a + 1) / 2 + 0.4 : 0); } // نصف عرض القماش عند المفصل: قرص بحجمه، فلا فراغ عند الثني
  W.L.forEach(function (g) { var f = bdFit(I, g), c, o; if (!f) return; c = [].concat(bdRamp(g.c[0]), bdRamp(g.c[1] || g.c[0]), bdRamp(g.c[2] || "#f2efe8"), BD_FXC); o = { k: g.k, z: g.z, s: bdSheet(at + "clothes/" + f + ".png"), c: c, L: {}, n: S.ln.length }; S.ln.push(c[5], c[11], c[17]); S.rp.push([c[3], c[4]], [c[9], c[10]], [c[15], c[16]]); bdTxt(I.w[f], di).forEach(function (r) { o.L[BD_LY[r[0]]] = r; }); if (g.hf) delete o.L[(side ? g.hf == J.near ? "F" : "N" : g.hf == "R" ? "L" : "R") + "L"]; G.push(o); });
  ["R", "L"].forEach(function (h) {
    var p = side ? (h == J.near ? "N" : "F") : h, a = J[h + "arm"].map(loc), l = J[h + "leg"].map(loc), b = mid(a), k = mid(l), nA = p + "A", nL = p + "L", nS = p + "S"; function loc(z) { return { x: z.x - RG_X, y: z.y - RG_Y, r: z.r }; }
    function mid(j) { var x1 = j[1].x - j[0].x, y1 = j[1].y - j[0].y, x2 = j[2].x - j[1].x, y2 = j[2].y - j[1].y, m = Math.hypot(x1, y1), n = Math.hypot(x2, y2); return { x: x1 / m + x2 / n, y: y1 / m + y2 / n }; }
    function up(j, v) { return function (x, y) { return (x - j[1].x) * v.x + (y - j[1].y) * v.y < 0; }; } function disc(q, r) { return function (x, y) { return (x - q.x) * (x - q.x) + (y - q.y) * (y - q.y) <= r * r; }; }
    var U1 = up(a, b), U2 = up(l, k), P = [], A = [], C = [], D = [];
    // الذراع: عضد، ثم كف، ثم ساعد فوقها فيغطيها الكم
    skin(p + "upper"); G.forEach(function (g) { if (g.L[nA]) { var q = disc(a[1], (g.we = wide(g, nA, J[h + "arm"][1]))); stamp(g, nA, function (x, y) { return U1(x, y) || q(x, y); }); } }); P.push(bdCut(B, 1)); box();
    skin(p + "fore"); G.forEach(function (g) { if (g.L[nA]) { var q = disc(a[1], g.we); stamp(g, nA, function (x, y) { return !U1(x, y) || q(x, y); }); } }); P.push(bdCut(B, 1)); box(); skin(p + "hand"); P.push(bdCut(B, 1)); box(); S.arm[h] = P;
    // الساق: A الجلد والجورب والحذاء، ثم B البنطال فوقها (وما فوقه)، وC ما ينسدل عليها حين يجلس
    ["thigh", "shin", "foot"].forEach(function (z, i) { skin(p + z); G.forEach(function (g) { if (!g.L[nL] || g.z >= 4) return; var q = disc(l[1], g.wk || (g.wk = wide(g, nL, J[h + "leg"][1]))), f = disc(l[2], wide(g, nL, J[h + "leg"][2])); stamp(g, nL, i == 0 ? function (x, y) { return U2(x, y) || q(x, y); } : i == 1 ? function (x, y) { return !U2(x, y) && y < l[2].y || q(x, y) || f(x, y); } : function (x, y) { return y >= l[2].y || f(x, y); }); }); A.push(bdCut(B, 1)); box(); });
    ["thigh", "shin", "foot"].forEach(function (z, i) { G.forEach(function (g) { if (!g.L[nL] || g.z < 4) return; var sh = g.k == "shoe", q = disc(l[1], g.wk || (g.wk = wide(g, nL, J[h + "leg"][1]))), f = disc(l[2], wide(g, nL, J[h + "leg"][2])); if (i == 2 && !sh) return; stamp(g, nL, i == 0 ? function (x, y) { return U2(x, y) || q(x, y); } : i == 1 ? function (x, y) { return !U2(x, y) && (!sh || y < l[2].y) || q(x, y) || sh && f(x, y); } : function (x, y) { return y >= l[2].y || f(x, y); }); }); C.push(bdCut(B, 1)); box(); });
    [0, 1].forEach(function (i) { G.forEach(function (g) { if (!g.L[nS]) return; var q = disc(l[1], g.ws || (g.ws = wide(g, nS, J[h + "leg"][1]))); stamp(g, nS, function (x, y) { return U2(x, y) != !!i || q(x, y); }); }); D.push(bdCut(B, 1)); box(); });
    S.leg[h] = { a: A, b: C, c: D }; if (D[0]) S.lap = 1;
  });
  // الجذع: الجلد ثم كل قطعة بترتيبها. ما ينسدل تحت الخصر (F) جزء مستقل يتبع الساقين
  var seen = 0, tor = {}, t0 = V.p.torso; for (var ty = 0; ty < t0[3]; ty++) for (var tx = 0; tx < t0[2]; tx++) if (px[(t0[1] + ty) * im.width + t0[0] + tx]) tor[(t0[5] + ty) * 133 + t0[4] + tx] = 1; hipR(); skin("torso"); skin("Rshade"); skin("Lshade");
  G.forEach(function (g) {
    var m, F = g.L.F, i, x, y, c, fy = 1e3; if (F) { c = bdCut(B); box(); if (c) S.tr.push({ p: c }); S.tr.push(bdHang(g, F)); S.tr[S.tr.length - 1].hip = hip(g, F); }
    if (!g.L.T) return; if (seen || F) { m = {}; each(g, "T", function (x, y) { m[y * 133 + x] = 1; }); if (F && BD_ONE[g.k]) each(g, "F", function (x, y) { m[y * 133 + x] = 1; if (y < fy) fy = y; }); for (i in m) { i = +i; [133, 266, 134, 267].forEach(function (o) { var j = i + o; if (j >= BD_N || m[j] || j >= fy * 133) return; m[j] = 2; T[j] = T[j] ? bdDk(T[j]) : 0x01000000; grow(j % 133, (j / 133) | 0); }); } }
    stamp(g, "T"); seen = 1;
  });
  c = bdCut(B); box(); if (c) S.tr.push({ p: c });
  function hipR() { // نصفا عرض الورك وعمقه تحت مفصليه، ليُدوَّر أسفل الجذع حين يجلس
    var A = J.Rleg[0], C = J.Lleg[0], x = (A.x + C.x) / 2 - RG_X, y = Math.round((A.y + C.y) / 2 - RG_Y), a = 0, b = 0, d = 0, k, u, v; for (k in tor) { k = +k; u = k % 133 - x; v = (k / 133 | 0) - y; if (v > d) d = v; if (Math.abs(v) < 4) { if (-u > a) a = -u; if (u > b) b = u; } } S.hw = [a, b, d]; S.sw = Math.abs(J.Rarm[0].x - J.Larm[0].x) / 2 + 5;
  }
  function hip(g, r) { // ما فوق الورك من القماش المنسدل: يدور مع الجذع حين ينحني أو يجلس، فيبقى مستورًا
    var m = {}, k, x, y, n; each(g, "F", function (x, y, t) { m[y * 133 + x] = t + 1; }); for (k in tor) { k = +k; y = (k / 133) | 0; x = k % 133; if (y < r[6]) continue; n = m[k]; if (!n && /^(skirt|dress|thobe|tunic|robe)$/.test(g.k)) { for (n = 1; n < 40 && !m[k - n] && !m[k + n]; n++); n = m[k - n] || m[k + n] || 4; if ((n - 1) % 6 > 3 && n < 19) n -= 2; } if (n) { T[k] = g.c[n - 1]; TN[k] = g.n + (n > 18 ? 0 : (n - 1) / 6 | 0); grow(x, y); } }
    var p = bdCut(B); box(); return p;
  }
  function bdHang(g, r) { var q = { x: RG_X + r[5], y: RG_Y + r[6], w: r[3], h: r[4], t: new Uint8Array(r[3] * r[4]), c: g.c, n: g.n, hang: 1, ap: g.k == "apron" }, x, y; for (y = 0; y < r[4]; y++) for (x = 0; x < r[3]; x++) q.t[y * r[3] + x] = g.s.a[(r[2] + y) * g.s.w + r[1] + x]; return q; }
  skin("head"); var c; S.head = bdCut(B); box(); G.forEach(function (g) { stamp(g, "H"); }); S.hat = bdCut(B); box();
  G.forEach(function (g) { if (!g.L.O) return; var m = {}; each(g, "O", function (x, y) { m[y * 133 + x] = 1; }); for (var i in m) { i = +i; [133, 266, 134, 267].forEach(function (o) { var j = i + o; if (j < BD_N && !m[j]) { m[j] = 2; T[j] = 0x01000000; grow(j % 133, (j / 133) | 0); } }); } stamp(g, "O"); }); S.over = bdCut(B); box();
  // الشعر
  if (CHI.hair && CHI.hair[n]) { var HB = [], HF = []; hrEach(n, d, function (x, y, c, f, on) { (f ? HF : HB).push([x, y + 234 - I.h - CHI.hair[n].top, !c ? 0x01000000 : on ? (bdU(c) & 0xffffff | 254 << 24) >>> 0 : bdU(c)]); }); S.hairB = lay(HB); S.hairF = lay(HF); }
  else if (I.h != null && I.hr !== 0 && !W.hij) { var hs = bdSheet(at + "hair.png"); bdTxt(I.hs, di).forEach(function (r) { var L = [], x, y, t; for (y = 0; y < r[4]; y++) for (x = 0; x < r[3]; x++) if ((t = hs.a[(r[2] + y) * hs.w + r[1] + x])) L.push([r[5] + x, r[6] + y + dy, bdU([hs.pal[t * 3], hs.pal[t * 3 + 1], hs.pal[t * 3 + 2]])]); S[r[0] ? "hairF" : "hairB"] = lay(L); }); }
  function lay(L) { L.forEach(function (q) { var i; if (q[0] < 0 || q[0] > 132 || q[1] < 0 || q[1] > 236) return; i = q[1] * 133 + q[0]; if (q[2] >>> 24 == 1 && T[i]) return; T[i] = q[2]; TN[i] = 0; grow(q[0], q[1]); }); var p = bdCut(B); box(); return p; }
  S.neck = RG_Y + 234 - I.h + 33; if (d != "N") { S.face = bdFaceMk(I, at, di, dy); if (side && (I.fc || "").split("|").length > 2) S.faceE = bdFaceMk(I, at, 2, dy); } return S;
}
// الوجه: base ثابت، وفوقه بكسلات تتبدل: العين (مفتوحة، نصف، مغمضة) والفم (ساكن، نصف مفتوح، مفتوح، مبتسم). di: قائمة البكسلات المتبدلة، وs لونها في كل حال (0: ما تحتها)
function bdFaceMk(I, at, i, dy) {
  var L = {}, im = ixImg(at + "face.png"), px = new Uint32Array(im.data.buffer, im.data.byteOffset, im.width * im.height), b = [999, 999, -1, -1], F, n = 0, w, h; bdTxt(I.fc, i).forEach(function (r) { L[r[0]] = r; b[0] = Math.min(b[0], r[5]); b[1] = Math.min(b[1], r[6]); b[2] = Math.max(b[2], r[5] + r[3]); b[3] = Math.max(b[3], r[6] + r[4]); }); w = b[2] - b[0]; h = b[3] - b[1]; if (w <= 0) return null;
  function put(k, fn) { var r = L[k], x, y, c; if (r) for (y = 0; y < r[4]; y++) for (x = 0; x < r[3]; x++) if ((c = px[(r[2] + y) * im.width + r[1] + x])) fn((r[6] + y - b[1]) * w + r[5] + x - b[0], c); }
  F = { x: RG_X + b[0], y: RG_Y + b[1] + dy, w: w, h: h, a: new Uint32Array(w * h), di: new Uint16Array(w * h), s: [] }; put(0, function (j, c) { F.a[j] = c; }); if (I.k) put(8, function (j, c) { F.a[j] = c; }); [1, 2, 3, 4, 5, 6, 7].forEach(function (k) { put(k, function (j) { if (!F.di[j]) F.di[j] = ++n; }); });
  [1, 2, 3, 4, 5, 6, 7].forEach(function (k) { var a = new Uint32Array(n + 1), j; for (j = 0; j < w * h; j++) if (F.di[j]) a[F.di[j]] = F.a[j]; put(k, function (j, c) { a[F.di[j]] = c; }); F.s.push(a); }); F.eye = new Uint8Array(n + 1); [1, 2, 3].forEach(function (k) { put(k, function (j) { F.eye[F.di[j]] = 1; }); }); return F;
}
function bdFlip(S, n) { // الشرق من الغرب
  var X = 2 * RG_X + 133, o = { n: S.n, d: "E", j: bdJoints(n, "E"), near: "R", ln: S.ln, rp: S.rp, hw: [S.hw[1], S.hw[0], S.hw[2]], sw: S.sw, lap: S.lap, neck: S.neck, arm: {}, leg: {}, tr: S.tr.map(function (q) { return q.p ? { p: f(q.p) } : f(q); }) };
  function f(p) { if (!p) return null; var q = {}, k; for (k in p) q[k] = p[k]; q.x = X - p.x - p.w + 1; ["a", "n", "t", "di"].forEach(function (k) { if (!p[k] || !p[k].length) return; var a = p[k], b = new a.constructor(a.length), x, y; for (y = 0; y < p.h; y++) for (x = 0; x < p.w; x++) b[y * p.w + x] = a[y * p.w + p.w - 1 - x]; q[k] = b; }); if (p.hip) q.hip = f(p.hip); return q; }
  o.arm.R = S.arm.L.map(f); o.arm.L = S.arm.R.map(f); ["R", "L"].forEach(function (h) { var q = S.leg[h == "R" ? "L" : "R"]; o.leg[h] = { a: q.a.map(f), b: q.b.map(f), c: q.c.map(f) }; });
  ["head", "hat", "over", "hairB", "hairF"].forEach(function (k) { o[k] = f(S[k]); }); o.face = f(S.faceE || S.face); return o;
}
// ---------- 2) الوضعية: أين كل مفصل ----------
//   e.rg = { d: الجهة، A: { R أو L: { x, y, back } } }: كفّ يحدد مكانها غيره (تشابك الأيدي)، ببكسلات الجسد من القدمين.
function rgArm(n, d, h) { // الكتف والكف في الراحة، ببكسلات الجسد من القدمين، وطولا العضد والساعد مع الكف
  var j = bdJoints(n, d)[h + "arm"];
  return { s: { x: j[0].x + 0.5 - CHP.AX, y: j[0].y + 0.5 - CHP.AY }, p: { x: j[3].x + 0.5 - CHP.AX, y: j[3].y + 0.5 - CHP.AY }, a: Math.hypot(j[1].x - j[0].x, j[1].y - j[0].y), b: Math.hypot(j[3].x - j[1].x, j[3].y - j[1].y) };
}
function rgBend(j, T, d) { // المرفق والرسغ حين تكون الكف عند T. القريبة تقصر قبل أن تنثني: ذراع تتجه نحو الناظر أو بعيدًا عنه
  var S = j[0], La = Math.hypot(j[1].x - S.x, j[1].y - S.y), Lb = Math.hypot(j[3].x - j[1].x, j[3].y - j[1].y), dx = T.x - S.x, dy = T.y - S.y, D = Math.hypot(dx, dy) || 0.01, k = Math.min(1, Math.max(0.6, D / (0.86 * (La + Lb)))), a = La * k, b = Lb * k, ux = dx / D, uy = dy / D, q, h, E, G, f, s;
  D = Math.min((a + b) * 0.9995, Math.max(Math.abs(a - b) + 0.5, D)); q = (a * a - b * b + D * D) / (2 * D); h = Math.sqrt(Math.max(0, a * a - q * q)); s = S.x < CHP.AX ? -1 : 1;
  E = { x: S.x + ux * q - uy * h, y: S.y + uy * q + ux * h }; G = { x: S.x + ux * q + uy * h, y: S.y + uy * q - ux * h };
  f = function (z) { return d == "W" ? z.x : d == "E" ? -z.x : z.x * s + z.y * 0.6; }; if (f(G) > f(E)) E = G; // المرفق إلى الخلف من الجانب، وإلى الخارج من الأمام
  T = { x: S.x + ux * D, y: S.y + uy * D }; q = Math.hypot(j[3].x - j[2].x, j[3].y - j[2].y) * k; h = Math.hypot(T.x - E.x, T.y - E.y) || 1; return { S: S, E: E, W: { x: T.x - (T.x - E.x) / h * q, y: T.y - (T.y - E.y) / h * q }, T: T };
}
// ---- المشي: الساقان تدوران حول الورك والركبة والكاحل، والذراعان تتأرجحان عكسهما. نموذج واحد لكل الجهات يُسقَط على الشاشة ----
//   t طور الدورة (16 خطوة). الورك يهبط حيث تنفرج الساقان فتبقى القدم الأدنى على الأرض. الأمام والخلف يرى الخطوة قصيرة ومرتفعة، والجنب يراها بطولها.
var RG_F = { S: [0, 0.12], N: [0, -0.12], W: [-1, 0], E: [1, 0] };
function rgSm(u) { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }
function rgX(t, sf) { t = (t % 1 + 1) % 1; return t < sf ? 1 - 2 * t / sf : -1 + 2 * rgSm((t - sf) / (1 - sf)); } // موضع القدم أمام الجسد (+1) أو خلفه (-1): تسير على الأرض بسرعة ثابتة طوال الارتكاز
function rgBusy(e, h) { // في يده شيء: تبقى ذراعه حيث يمسكه
  if (e === player) return !!PS.hands[h]; try { var k = typeof nbKo == "function" ? nbKo(e) : ""; if (!k) return false; return !!(hdAdd(nbHands(k), k).length || e.nbBag || hdSh(k) || e.nbShow && e.nbShowT > performance.now()); } catch (er) { return false; }
}
function rgGait(j, t, run) { // زوايا الدورة عند الطور t
  var A = run ? 0.5 : 0.25; return { q: 0, t: t, run: run, A: A, sf: run ? 0.4 : 0.6, Bp: run ? 1.25 : 0.62, Bo: run ? 0.35 : 0.3, Bm: run ? 0.5 : 0 };
}
function rgWalk(e, j) { // طور المشي، أو لا شيء إن لم يكن يمشي
  var run = e.act == "run", l = j.Rleg, Ll, u, w, cyc; if (!run && e.act != "walk" || e.pose) return null; w = rgGait(j, 0, run);
  u = typeof HD_K == "number" ? HD_K / CHP.S : 0.0797; Ll = Math.hypot(l[1].x - l[0].x, l[1].y - l[0].y) + Math.hypot(l[2].x - l[1].x, l[2].y - l[1].y);
  cyc = 2 * Ll * Math.sin(w.A) * u / w.sf; w.q = Math.floor((((e.dist || 0) / cyc) % 1 + 1) % 1 * 16); w.t = w.q / 16; return w; // الارتكاز sf من الدورة، فالجسد يقطع ضعف مدى الخطوة في زمنها
}
function rgLeg(J, d, w, h, tt) { // ساق واحدة في الطور tt: الركبة والكاحل وشعاع القدم وموضع النعل
  var f = RG_F[d], j = J[h + "leg"], tp = (tt + (h == "L" ? 0.5 : 0)) % 1, sf = w.sf, s = tp / sf, u = (tp - sf) / (1 - sf), side = !f[1], al = w.A * rgX(tp, sf) * (side ? 1 : 0.8), be, pi, th, L1, L2, r, K, Aa, fv, f3, d3, dh, z;
  if (tp < sf) { be = 0.08 + 0.16 * Math.max(0, 1 - s * 5) + (w.Bo - 0.08) * Math.max(0, (s - 0.8) * 5) + w.Bm * Math.sin(Math.PI * s); pi = s < 0.25 ? 0.3 * (1 - s / 0.25) : s < 0.6 ? 0 : -0.55 * (s - 0.6) / 0.4; }
  else { be = u < 0.35 ? w.Bo + (w.Bp - w.Bo) * rgSm(u / 0.35) : w.Bp + (0.1 - w.Bp) * rgSm((u - 0.35) / 0.65); pi = -0.55 + 0.85 * Math.min(1, u * 1.3); }
  if (!side) be *= w.run ? 0.7 : 0.85; th = al - be; L1 = Math.hypot(j[1].x - j[0].x, j[1].y - j[0].y); L2 = Math.hypot(j[2].x - j[1].x, j[2].y - j[1].y); r = { x: j[3].x - j[2].x, y: j[3].y - j[2].y };
  K = { x: j[0].x + (j[1].x - j[0].x) + L1 * Math.sin(al) * f[0], y: j[0].y + L1 * Math.cos(al) + L1 * Math.sin(al) * f[1] };
  Aa = { x: K.x + (j[2].x - j[1].x) + L2 * Math.sin(th) * f[0], y: K.y + L2 * Math.cos(th) + L2 * Math.sin(th) * f[1] };
  if (!side) Aa.y = Math.max(Aa.y, K.y + L2 * 0.55); // لا ينطوي الساق على نفسه في العمق
  if (side) { f3 = r.x * f[0]; d3 = r.y; fv = { x: (f3 * Math.cos(pi) + d3 * Math.sin(pi)) * f[0], y: d3 * Math.cos(pi) - f3 * Math.sin(pi) }; dh = d3 * Math.cos(pi) + 5 * Math.sin(pi); z = L1 * Math.sin(al) + L2 * Math.sin(th); return { K: K, A: Aa, F: fv, sole: Aa.y + Math.max(fv.y, dh), v: Aa.y + Math.max(fv.y, dh) - f[1] * z, st: tp < sf }; }
  z = L1 * Math.sin(al) + L2 * Math.sin(th); fv = { x: r.x, y: r.y * Math.cos(pi) }; return { K: K, A: Aa, F: fv, bk: d == "S" && th < -0.45, sole: Aa.y + fv.y, v: Aa.y + fv.y - f[1] * z, st: tp < sf };
}
function rgOy(J, d, w, tt) { // نزول الجسد: القدم المرتكزة على الأرض. وفي الركض يرتفع بين الارتكازين
  var rest = J.Rleg[3].y, a = rgLeg(J, d, w, "R", tt), b = rgLeg(J, d, w, "L", tt), m = -1e9, e, n, k, y0, y1;
  if (a.st) m = Math.max(m, a.v); if (b.st) m = Math.max(m, b.v); if (m > -1e9) return Math.max(-5, Math.min(7, rest - m)); // الأرض مائلة في الشاشة: ما بعُد عن الناظر يعلو، فلا يتبع الجسد ذلك
  e = tt < 0.5 ? w.sf : 0.5 + w.sf; n = tt < 0.5 ? 0.5 : 1; k = (tt - e) / (n - e); y0 = rgOy(J, d, w, e - 0.001); y1 = rgOy(J, d, w, n % 1 + 0.001);
  return y0 + (y1 - y0) * k - Math.sin(Math.PI * k) * (w.run ? 4 : 0);
}
function rgArmF(j, d, th, run) { // ذراع المشي من الأمام والخلف: زاويتا العضد والساعد في العمق تُسقطان على الشاشة، والساعد المتقدّم يميل إلى الداخل
  var f = d == "S" ? 0.3 : -0.3, a = th * (run ? 0.55 : 0.4), b = a + (run ? 0.95 : 0.12 + 0.22 * Math.max(0, th)), s = j[0].x < CHP.AX ? 1 : -1, n = s * (run ? 9 : 4) * Math.max(0, Math.sin(b)), P = [{ x: j[0].x, y: j[0].y }];
  [[a, 0.6, 0], [b, 0.4, 0.7], [b, 0.7, 0.3]].forEach(function (q, i) { var vx = j[i + 1].x - j[i].x, vy = j[i + 1].y - j[i].y; P.push({ x: P[i].x + vx + n * q[2], y: P[i].y + vy * Math.max(q[1], Math.cos(q[0]) + f * Math.sin(q[0])) }); });
  return { S: P[0], E: P[1], W: P[2], T: P[3], b: d == "N" && b > 0.45 ? 2 : 0 }; // من الخلف: الساعد المتقدّم وراء الجسد
}
function bdLow(j, oy) { return j.map(function (z) { return { x: z.x, y: z.y + oy, r: z.r }; }); }
function bdGait(P, J, d, w, busy) { // المشي والركض: P.legs وP.arms وP.oy
  var o = { R: rgLeg(J, d, w, "R", w.t), L: rgLeg(J, d, w, "L", w.t) }, f = RG_F[d][0], oy = P.oy = Math.round(w.run ? 4 * Math.cos(2 * Math.PI * ((w.t * 2) % 1 - 0.4)) : rgOy(J, d, w, w.t)); P.w = w; P.legs = {}; // الركض: أخفض ما يكون في منتصف الارتكاز وأعلاه في الطيران
  ["R", "L"].forEach(function (h) {
    var g = o[h], j = J[h + "arm"], A0, v, n, a, th, fl, jj = bdLow(j, oy); P.legs[h] = { H: { x: J[h + "leg"][0].x, y: J[h + "leg"][0].y + oy }, K: { x: g.K.x, y: g.K.y + oy }, A: { x: g.A.x, y: g.A.y + oy }, F: g.F, bk: g.bk };
    if (busy && busy(h)) return; th = -Math.sin(Math.PI / 2 * rgX(w.t + (h == "L" ? 0.5 : 0), w.sf)); if (!f) { P.arms[h] = rgArmF(jj, d, th, w.run); return; }
    v = { x: (j[3].x - j[0].x) * f, y: j[3].y - j[0].y }; n = Math.hypot(v.x, v.y); a = Math.atan2(v.x, v.y) + th * (w.run ? 0.62 : 0.38); fl = th > 0 ? 1 - (w.run ? 0.2 : 0.08) * th : 1; if (w.run) fl *= 0.88; // تدور الذراع حول الكتف، ويتثنّى المرفق مع الأمام
    P.arms[h] = rgBend(jj, { x: j[0].x + f * n * fl * Math.sin(a), y: j[0].y + n * fl * Math.cos(a) + oy }, d);
  });
}
function bdPose(e, d) { // { key, oy, legs, arms: { R, L: { S, E, W, T, b } }, tr, head, lap }. لا legs: الساقان في الراحة. b: 1 الذراع خلف الجسد، 2 الساعد وحده، 3 أمام الوجه
  var J = bdJoints(e.name, d), P = { key: "", oy: 0, legs: null, arms: {}, w: null }, R = e.rg, k = e.pz || e.pose, D = k && BDP[k], w;
  if (D) return bdPoz(e, d, J, D, k, P);
  w = rgWalk(e, J); if (w) { bdGait(P, J, d, w, function (h) { return rgBusy(e, h); }); P.key = "w" + w.q + (w.run ? "r" : "") + (P.arms.R ? "" : "R") + (P.arms.L ? "" : "L"); }
  if (R && R.d == d) ["R", "L"].forEach(function (h) { var a = R.A[h]; if (!a) return; P.arms[h] = rgBend(bdLow(J[h + "arm"], P.oy), { x: CHP.AX - 0.5 + Math.round(a.x), y: CHP.AY - 0.5 + Math.round(a.y) }, d); P.arms[h].b = a.back ? 1 : 0; P.key += h + Math.round(a.x) + "," + Math.round(a.y) + (a.back ? "b" : ""); });
  if (!R && (w = bdGez(e, BD_REST))) { P.key += "+" + w.k; k = J.neck[0]; P.head = bdHeadV(w.V.hd[0], w.V.hd[1], { x: k.x, y: k.y + P.oy }, d, J.near, 0.3); ["R", "L"].forEach(function (h) { var q = w.V["a" + h], j = J[h + "arm"][0]; if (q) P.arms[h] = bdArmV(J, h, { x: j.x, y: j.y + P.oy }, q, d, J.near, 0.3, k.y + P.oy); }); } // الإيماءة فوق الوقوف والمشي
  return P;
}
// ---- الوضعيات: هيكل واحد بأبعاده الثلاثة يُسقَط على كل جهة ----
//   كل متجه [أمام، خارج، فوق]. h موضع الورك [أمام، فوق] ببكسلات ستيفن من موضع القدمين، وبلا «فوق» تستقر أخفض قدم على الأرض ويصير الثاني ارتفاع قفزة.
//   b الجذع من الورك إلى الرقبة. hd الرأس [انحناؤه إلى الأمام، ميله]. a الذراعان: العضد ثم الساعد. l الساقان: الفخذ ثم الساق ثم ميل القدم (9: تتبع الساق). aR وaL وlR وlL لطرف وحده.
//   T مدة الدورة بالثواني وn لوحاتها، وK لوحاتها المفتاحية [الموضع من الدورة، ما يتغير]. c كم يُرى العمق على الشاشة. eye: متى تُغمض العينان. d: جهة ثابتة.
var BD_REST = { h: [0, 0, 1], b: [0, 0, 1], hd: [0, 0], a: [0, 0.09, -1, 0.02, 0.17, -0.98], l: [0, 0.01, -1, 0, 0.02, -1, 0] }, BD_KS = ["h", "b", "hd", "aR", "aL", "lR", "lL"]; BD_REST.aR = BD_REST.aL = BD_REST.a;
function bdKey(o) { var q = {}; q.h = o.h ? [o.h[0], o.h[1] || 0, o.g ? 1 : 0] : BD_REST.h; if (o.h && o.h.length < 2) q.h = [o.h[0], o.up || 0, 1]; q.b = o.b || BD_REST.b; q.hd = o.hd || BD_REST.hd; q.aR = o.aR || o.a || BD_REST.a; q.aL = o.aL || o.a || BD_REST.a; q.lR = o.lR || o.l || BD_REST.l; q.lL = o.lL || o.l || BD_REST.l; return q; }
var BDP = {
  sit: { abs: 1, lap: 1, c: 0.36, K: [[0, { h: [0, 63], b: [-0.05, 0, 1], a: [0.34, 0.12, -0.93, 0.76, -0.16, -0.58], l: [0.97, 0.13, -0.1, 0.04, 0.03, -1, 0] }]] },
  toilet: { abs: 1, lap: 1, c: 0.36, K: [[0, { h: [0, 60], b: [0.42, 0, 0.9], hd: [0.5, 0], a: [0.45, 0.15, -0.85, 0.62, -0.42, -0.2], l: [0.97, 0.2, -0.06, 0.06, 0, -1, 0] }]] },
  sitf: { lap: 1, K: [[0, { h: [0, 13], b: [0.02, 0, 1], a: [0.3, 0.3, -0.9, 0.55, 0.2, -0.72], l: [0.6, 0.76, 0.14, -0.05, -0.97, -0.24, 0] }]] },
  lie: { flat: 1, d: "S", K: [[0, { a: [0, 0.3, -0.95, 0, 0.32, -0.95], l: [0, 0.1, -1, 0, 0.08, -1, 9] }]] },
  bed: { flat: 1, d: "S", K: [[0, { hd: [0, 0.12], aR: [0, 0.24, -0.95, 0.2, -0.62, -0.5], l: [0, 0.07, -1, 0, 0.05, -1, 9] }]] },
  slS: { flat: 1, K: [[0, { b: [0.06, 0, 1], hd: [0.16, 0], a: [0.62, 0.05, -0.75, 0.62, 0, 0.55], lR: [0.42, 0, -0.9, -0.5, 0, -0.86, 9], lL: [0.3, 0, -0.95, -0.36, 0, -0.93, 9] }]] },
  slB: { flat: 1, K: [[0, { hd: [0, 0.1], aR: [0, 0.62, 0.45, 0, -0.3, 0.95], aL: [0, 0.3, -0.95, 0, 0.1, -1], l: [0, 0.07, -1, 0, 0.05, -1, 9] }]] },
  qiyam: { K: [[0, { hd: [0.28, 0], a: [0.12, 0.2, -0.96, 0.5, -0.86, 0.22], l: BD_REST.l }]] },
  ruku: { c: 0.5, K: [[0, { h: [-14], b: [0.97, 0, 0.12], hd: [1.35, 0], a: [-0.7, 0.1, -0.7, -0.78, 0.04, -0.62], l: [0.05, 0.04, -1, 0.02, 0.02, -1, 0] }]] },
  sujud: { lap: 1, c: 0.55, K: [[0, { h: [22, 30], b: [0.96, 0, -0.24], hd: [1.9, 0], a: [0.3, 0.45, -0.5, 0.86, -0.3, -0.12], l: [0.5, 0.14, -0.72, -0.98, 0, -0.04, 9] }]], Kf: [[0, { h: [10, 20], b: [0.97, 0, -0.16], hd: [1.9, 0], a: [0.5, 0.2, -0.5, 0.9, -0.12, -0.1], l: [0.84, 0.16, -0.5, -0.98, 0, -0.04, 9] }]] },
  julus: { lap: 1, c: 0.34, K: [[0, { h: [14, 25], b: [0.06, 0, 1], hd: [0.3, 0], a: [0.32, 0.14, -0.92, 0.76, -0.12, -0.58], l: [0.97, 0.16, -0.16, -0.98, -0.05, -0.12, 9] }]] },
  salamR: { lap: 1, c: 0.34, K: [[0, { h: [14, 25], b: [0.06, 0, 1], hd: [0.1, 0.16], a: [0.32, 0.14, -0.92, 0.76, -0.12, -0.58], l: [0.97, 0.16, -0.16, -0.98, -0.05, -0.12, 9] }]] },
  salamL: { lap: 1, c: 0.34, K: [[0, { h: [14, 25], b: [0.06, 0, 1], hd: [0.1, -0.16], a: [0.32, 0.14, -0.92, 0.76, -0.12, -0.58], l: [0.97, 0.16, -0.16, -0.98, -0.05, -0.12, 9] }]] },
  shower: { T: 2.4, n: 12, K: [[0, { hd: [0.12, 0], aR: [0.35, 0.72, 0.5, 0.05, -0.72, 0.72], aL: [0.3, 0.66, 0.62, 0.05, -0.8, 0.62] }], [0.25, { hd: [0.12, 0.05], aR: [0.35, 0.66, 0.62, 0.05, -0.8, 0.62], aL: [0.35, 0.72, 0.5, 0.05, -0.72, 0.72] }], [0.5, { hd: [0.2, 0], aR: [0.35, 0.72, 0.5, 0.05, -0.72, 0.72], aL: [0.3, 0.66, 0.62, 0.05, -0.8, 0.62] }], [0.75, { hd: [0.12, -0.05], aR: [0.35, 0.66, 0.62, 0.05, -0.8, 0.62], aL: [0.35, 0.72, 0.5, 0.05, -0.72, 0.72] }]], eye: [[0, 1]] },
  dance: { d: "S", T: 2, n: 24, smile: 1, K: [
    [0, { b: [0, 0.09, 1], hd: [0, 0.1], aR: [0.1, 0.72, 0.62, 0.1, -0.3, 0.95], aL: [0.1, 0.5, -0.85, 0.3, -0.7, 0.4], lR: [0.05, 0.16, -1, 0, 0.1, -1, 0], lL: [0.25, 0.26, -0.93, -0.3, 0.06, -0.95, -0.4] }],
    [0.125, { up: 5, h: [0], b: [0, 0, 1], a: [0.15, 0.5, -0.8, 0.4, -0.35, 0.5], l: [0.2, 0.18, -0.96, -0.2, 0.06, -0.97, -0.3] }],
    [0.25, { b: [0, -0.09, 1], hd: [0, -0.1], aL: [0.1, 0.72, 0.62, 0.1, -0.3, 0.95], aR: [0.1, 0.5, -0.85, 0.3, -0.7, 0.4], lL: [0.05, 0.16, -1, 0, 0.1, -1, 0], lR: [0.25, 0.26, -0.93, -0.3, 0.06, -0.95, -0.4] }],
    [0.375, { up: 5, h: [0], b: [0, 0, 1], a: [0.15, 0.5, -0.8, 0.4, -0.35, 0.5], l: [0.2, 0.18, -0.96, -0.2, 0.06, -0.97, -0.3] }],
    [0.5, { b: [0, 0.07, 1], hd: [0, 0.12], a: [0.05, 0.6, 0.75, 0.05, -0.2, 0.97], lR: [0.05, 0.12, -1, 0, 0.1, -1, 0], lL: [0.62, 0.22, -0.75, -0.6, 0.02, -0.8, -0.5] }],
    [0.625, { up: 5, h: [0], b: [0, 0, 1], a: [0, 0.95, 0.2, 0, 0.5, 0.86], l: [0.2, 0.18, -0.96, -0.2, 0.06, -0.97, -0.3] }],
    [0.75, { b: [0, -0.07, 1], hd: [0, -0.12], a: [0.05, 0.6, 0.75, 0.05, -0.2, 0.97], lL: [0.05, 0.12, -1, 0, 0.1, -1, 0], lR: [0.62, 0.22, -0.75, -0.6, 0.02, -0.8, -0.5] }],
    [0.875, { up: 5, h: [0], b: [0, 0, 1], a: [0, 0.95, 0.2, 0, 0.5, 0.86], l: [0.2, 0.18, -0.96, -0.2, 0.06, -0.97, -0.3] }]] },
  yoga: { d: "S", T: 48, n: 480, eye: [[0.02, 0.2], [0.8, 0.98]], K: [ // الجبل، الشجرة يمينًا ثم يسارًا، المحارب على الجهتين، ثم تحية وتنفّس
    [0, { a: [0.1, 0.42, 0.95, 0, -0.32, 0.95] }], [0.14, { a: [0.1, 0.42, 0.95, 0, -0.32, 0.95] }],
    [0.18, { b: [0, -0.02, 1], a: [0.1, 0.44, 0.92, 0, -0.42, 0.92], lL: [0, 0, -1, 0, 0, -1, 0], lR: [0.4, 0.82, -0.42, -0.12, -0.86, -0.5, 9] }], [0.3, { b: [0, 0.02, 1], a: [0.1, 0.44, 0.92, 0, -0.42, 0.92], lL: [0, 0, -1, 0, 0, -1, 0], lR: [0.4, 0.82, -0.42, -0.12, -0.86, -0.5, 9] }],
    [0.34, { a: [0.3, 0.3, -0.9, 0.5, -0.82, 0.4] }],
    [0.38, { b: [0, 0.02, 1], a: [0.1, 0.44, 0.92, 0, -0.42, 0.92], lR: [0, 0, -1, 0, 0, -1, 0], lL: [0.4, 0.82, -0.42, -0.12, -0.86, -0.5, 9] }], [0.48, { b: [0, -0.02, 1], a: [0.1, 0.44, 0.92, 0, -0.42, 0.92], lR: [0, 0, -1, 0, 0, -1, 0], lL: [0.4, 0.82, -0.42, -0.12, -0.86, -0.5, 9] }],
    [0.53, { a: [0, 0.99, 0.02, 0, 1, 0.04], lR: [0, 0.8, -0.62, 0.02, 0.05, -1, 0], lL: [0, 0.6, -0.8, 0, 0.62, -0.78, 0], b: [0, -0.02, 1] }], [0.63, { a: [0, 0.99, 0.04, 0, 1, 0.02], lR: [0, 0.84, -0.56, 0.02, 0.05, -1, 0], lL: [0, 0.6, -0.8, 0, 0.62, -0.78, 0], b: [0, -0.02, 1] }],
    [0.67, { a: [0, 0.99, 0.02, 0, 1, 0.04], lL: [0, 0.8, -0.62, 0.02, 0.05, -1, 0], lR: [0, 0.6, -0.8, 0, 0.62, -0.78, 0], b: [0, 0.02, 1] }], [0.76, { a: [0, 0.99, 0.04, 0, 1, 0.02], lL: [0, 0.84, -0.56, 0.02, 0.05, -1, 0], lR: [0, 0.6, -0.8, 0, 0.62, -0.78, 0], b: [0, 0.02, 1] }],
    [0.81, { hd: [0.2, 0], a: [0.3, 0.34, -0.88, 0.45, -0.86, 0.36] }], [0.97, { hd: [0.2, 0], a: [0.3, 0.34, -0.88, 0.45, -0.86, 0.36] }]] },
  x_warm: { T: 12, n: 144, K: [ // ميل إلى الجانبين والذراع فوق الرأس، ثم دوران الذراعين، ثم الركبة إلى الصدر
    [0, {}], [0.07, { b: [0, 0.3, 0.95], hd: [0, 0.3], aR: [0, 0.4, 0.92, 0, -0.62, 0.8], aL: [0.1, 0.62, -0.7, 0.1, -0.86, -0.3], l: [0, 0.16, -1, 0, 0.14, -1, 0] }], [0.12, { b: [0, 0.32, 0.95], hd: [0, 0.32], aR: [0, 0.4, 0.92, 0, -0.62, 0.8], aL: [0.1, 0.62, -0.7, 0.1, -0.86, -0.3], l: [0, 0.16, -1, 0, 0.14, -1, 0] }],
    [0.19, { b: [0, -0.3, 0.95], hd: [0, -0.3], aL: [0, 0.4, 0.92, 0, -0.62, 0.8], aR: [0.1, 0.62, -0.7, 0.1, -0.86, -0.3], l: [0, 0.16, -1, 0, 0.14, -1, 0] }], [0.24, { b: [0, -0.32, 0.95], hd: [0, -0.32], aL: [0, 0.4, 0.92, 0, -0.62, 0.8], aR: [0.1, 0.62, -0.7, 0.1, -0.86, -0.3], l: [0, 0.16, -1, 0, 0.14, -1, 0] }],
    [0.3, { a: [0, 0.98, -0.1, 0, 1, 0] }], [0.35, { a: [0.1, 0.3, 0.95, 0, 0.1, 1] }], [0.4, { a: [0, 0.98, 0.1, 0, 1, 0] }], [0.45, { a: [0.1, 0.35, -0.94, 0.3, -0.6, -0.72] }], [0.5, { a: [0, 0.98, -0.1, 0, 1, 0] }], [0.55, { a: [0.1, 0.3, 0.95, 0, 0.1, 1] }], [0.6, { a: [0, 0.9, -0.4, 0, 0.95, -0.3] }],
    [0.67, { b: [-0.03, 0, 1], a: [0.55, 0.1, -0.8, 0.6, -0.4, 0.1], lR: [0.96, 0.05, 0.24, -0.28, 0, -0.96, -0.3] }], [0.72, { b: [-0.03, 0, 1], a: [0.55, 0.1, -0.8, 0.6, -0.4, 0.1], lR: [0.96, 0.05, 0.28, -0.3, 0, -0.95, -0.3] }], [0.78, {}],
    [0.84, { b: [-0.03, 0, 1], a: [0.55, 0.1, -0.8, 0.6, -0.4, 0.1], lL: [0.96, 0.05, 0.24, -0.28, 0, -0.96, -0.3] }], [0.89, { b: [-0.03, 0, 1], a: [0.55, 0.1, -0.8, 0.6, -0.4, 0.1], lL: [0.96, 0.05, 0.28, -0.3, 0, -0.95, -0.3] }], [0.95, {}]] },
  x_push: { d: "side", T: 2, n: 16, K: [[0, { h: [0, 40], b: [0.935, 0, 0.35], hd: [1.05, 0], a: [0.02, 0.05, -1, 0.02, 0, -1], l: [-0.94, 0.02, -0.34, -0.94, 0, -0.34, 9] }], [0.42, { h: [2, 17], b: [0.99, 0, 0.07], hd: [1.35, 0], a: [-0.86, 0.35, 0.34, 0.34, 0, -0.94], l: [-0.99, 0.02, -0.08, -0.99, 0, -0.08, 9] }], [0.52, { h: [2, 17], b: [0.99, 0, 0.07], hd: [1.35, 0], a: [-0.86, 0.35, 0.34, 0.34, 0, -0.94], l: [-0.99, 0.02, -0.08, -0.99, 0, -0.08, 9] }]] },
  x_plank: { d: "side", T: 1.2, n: 4, K: [[0, { h: [0, 27], b: [0.98, 0, 0.19], hd: [1.2, 0], a: [0, 0.05, -1, 1, 0, -0.06], l: [-0.98, 0.02, -0.19, -0.98, 0, -0.19, 9] }], [0.5, { h: [0, 28], b: [0.98, 0, 0.18], hd: [1.2, 0], a: [0, 0.05, -1, 1, 0, -0.06], l: [-0.98, 0.02, -0.2, -0.98, 0, -0.2, 9] }]] },
  x_abs: { d: "side", T: 2.4, n: 16, K: [[0, { h: [0, 12], b: [-1, 0, 0.04], hd: [-1.45, 0], a: [-0.2, 0.5, 0.75, -0.75, -0.3, -0.5], l: [0.6, 0.06, 0.8, 0.42, 0, -0.91, 0] }], [0.45, { h: [0, 12], b: [-0.7, 0, 0.72], hd: [-0.45, 0], a: [0.3, 0.5, 0.6, -0.86, -0.3, 0.3], l: [0.6, 0.06, 0.8, 0.42, 0, -0.91, 0] }], [0.55, { h: [0, 12], b: [-0.7, 0, 0.72], hd: [-0.45, 0], a: [0.3, 0.5, 0.6, -0.86, -0.3, 0.3], l: [0.6, 0.06, 0.8, 0.42, 0, -0.91, 0] }]] },
  x_squat: { T: 2.2, n: 16, K: [[0, { a: [0.25, 0.4, -0.85, 0.4, -0.8, 0.4], l: [0, 0.16, -1, 0, 0.1, -1, 0] }], [0.42, { h: [-20], b: [0.4, 0, 0.92], a: [0.35, 0.45, -0.75, 0.4, -0.8, 0.4], l: [0.8, 0.5, -0.22, -0.42, -0.1, -0.9, 0] }], [0.52, { h: [-20], b: [0.4, 0, 0.92], a: [0.35, 0.45, -0.75, 0.4, -0.8, 0.4], l: [0.8, 0.5, -0.22, -0.42, -0.1, -0.9, 0] }]] },
  crawl: { d: "N", T: 8, n: 16, K: (function () { // السباحة على البطن: ذراع تمتد إلى الأمام والأخرى تشدّ الماء إلى الورك، ثم تعود فوقه بمرفق مثني. وساقان تضربان
    var A = [[0.05, 0.16, 0.97, 0.05, 0.02, 0.99], [0.1, 0.5, 0.8, 0.2, 0.3, 0.9], [0.3, 0.86, 0.1, 0.4, -0.3, -0.6], [0.2, 0.62, -0.7, 0.3, -0.3, -0.85], [0, 0.26, -0.95, 0, 0.1, -0.98], [-0.2, 0.72, -0.5, -0.1, 0.3, -0.7], [-0.4, 0.9, 0.1, 0, 0.35, 0.3], [-0.2, 0.62, 0.7, 0, -0.1, 0.95]], K = [], i, k;
    for (i = 0; i <= 8; i++) { k = i & 1 ? 1 : -1; K.push([i / 8, { h: [0], hd: [0, i == 5 || i == 6 ? 0.14 : i == 1 || i == 2 ? -0.14 : 0], b: [0, 0.05 * Math.cos(i * Math.PI / 4), 1], aR: A[i % 8], aL: A[(i + 4) % 8], lR: [0, 0.03 + 0.05 * k, -1, 0, 0.02, -1, 9], lL: [0, 0.03 - 0.05 * k, -1, 0, 0.02, -1, 9] }]); } return K; })() },
  x_jack: { T: 1, n: 16, K: [[0, { a: [0, 0.14, -1, 0, 0.16, -1], l: [0, 0.02, -1, 0, 0.02, -1, 0] }], [0.25, { h: [0], up: 11, a: [0, 0.98, -0.1, 0, 0.98, 0.15], l: [0, 0.24, -0.97, 0, 0.24, -0.97, -0.3] }], [0.5, { a: [0, 0.6, 0.8, 0, 0.1, 1], l: [0, 0.42, -0.9, 0, 0.42, -0.9, 0] }], [0.75, { h: [0], up: 11, a: [0, 0.98, -0.1, 0, 0.98, 0.15], l: [0, 0.24, -0.97, 0, 0.24, -0.97, -0.3] }]] },
  x_run: { T: 0.72, n: 16, run: 1, K: [[0, {}]] }
};
Object.keys(BDP).forEach(function (k) { ["K", "Kf"].forEach(function (z) { if (BDP[k][z]) BDP[k][z] = BDP[k][z].map(function (q) { return [q[0], bdKey(q[1])]; }); }); }); // Kf: كما تُرى من الأمام والخلف
function bdMix(A, B, s) { var o = {}; BD_KS.forEach(function (k) { o[k] = A[k].map(function (v, i) { return v + (B[k][i] - v) * s; }); }); o.h[2] = A.h[2] && B.h[2] ? 1 : 0; o.f9 = [A.lR[6] == 9 || B.lR[6] == 9, A.lL[6] == 9 || B.lL[6] == 9]; return o; }
function bdKeyAt(D, t, d) { var K = d != "W" && d != "E" && D.Kf || D.K, n = K.length, i, a, b, u; if (n < 2) return K[0][1]; for (i = n - 1; i > 0 && K[i][0] > t; i--); a = K[i]; b = K[(i + 1) % n]; u = (t - a[0]) / ((i + 1 < n ? b[0] : 1) - a[0]); return bdMix(a[1], b[1], rgSm(u)); }
// ---- الإيماءات: الذراعان والرأس وحدهما فوق الوقوف والمشي والجلوس. aR وaL وhd كما في الوضعيات، وone: يد واحدة، وhold: تعمل ولو كان في اليد شيء ----
function bdG4(a, b) { return [[0, a], [0.5, b]]; }
var BDG = {
  talk: { mv: 1, T: 3.2, n: 20, K: [[0, {}], [0.16, { aR: [0.25, 0.16, -0.94, 0.72, -0.1, 0.35] }], [0.3, { aR: [0.25, 0.2, -0.94, 0.7, 0.2, 0.2] }], [0.44, { aR: [0.22, 0.14, -0.95, 0.72, -0.15, 0.4] }], [0.56, { aR: [0.25, 0.16, -0.94, 0.75, 0.1, 0.15], aL: [0.2, 0.14, -0.95, 0.7, 0.1, 0.1] }], [0.72, { aL: [0.25, 0.16, -0.94, 0.72, -0.05, 0.3] }], [0.86, {}]] },
  eat: { mv: 1, T: 4, n: 16, hold: 1, one: 1, K: [[0, { hd: [0.22, 0], aR: [0.4, 0.16, -0.9, 0.8, -0.2, -0.3], aL: 1 }], [0.24, { hd: [0.1, 0], aR: [0.8, 0.26, -0.3, 0.2, -0.82, 0.82], aL: 1 }], [0.36, { hd: [0.1, 0], aR: [0.8, 0.26, -0.3, 0.2, -0.82, 0.82], aL: 1 }], [0.6, { hd: [0.22, 0], aR: [0.4, 0.16, -0.9, 0.8, -0.2, -0.3], aL: 1 }]] },
  drink: { mv: 1, T: 4.6, n: 16, hold: 1, one: 1, K: [[0, { aR: [0.3, 0.14, -0.94, 0.75, -0.2, 0.05], aL: 1 }], [0.26, { hd: [-0.12, 0], aR: [0.8, 0.3, -0.26, 0.18, -0.84, 0.84], aL: 1 }], [0.46, { hd: [-0.2, 0], aR: [0.8, 0.32, -0.18, 0.16, -0.86, 0.84], aL: 1 }], [0.7, { aR: [0.3, 0.14, -0.94, 0.75, -0.2, 0.05], aL: 1 }]] },
  read: { T: 7, n: 14, hold: 1, K: [[0, { hd: [0.4, 0], a: [0.3, 0.1, -0.94, 0.8, -0.34, 0.2] }], [0.78, { hd: [0.4, 0.03], a: [0.3, 0.1, -0.94, 0.8, -0.34, 0.2] }], [0.86, { hd: [0.4, -0.03], aL: [0.3, 0.1, -0.94, 0.8, -0.34, 0.2], aR: [0.35, 0.2, -0.9, 0.75, -0.6, 0.3] }], [0.94, { hd: [0.4, 0], a: [0.3, 0.1, -0.94, 0.8, -0.34, 0.2] }]] },
  write: { T: 1.6, n: 8, hold: 1, K: [[0, { hd: [0.48, 0.03], aR: [0.5, 0.14, -0.84, 0.72, -0.36, -0.36], aL: [0.45, 0.2, -0.86, 0.7, -0.4, -0.42] }], [0.3, { hd: [0.48, 0.03], aR: [0.5, 0.18, -0.84, 0.76, -0.26, -0.34], aL: [0.45, 0.2, -0.86, 0.7, -0.4, -0.42] }], [0.6, { hd: [0.48, 0.03], aR: [0.5, 0.22, -0.84, 0.74, -0.18, -0.38], aL: [0.45, 0.2, -0.86, 0.7, -0.4, -0.42] }]] },
  cook: { T: 1.8, n: 12, hold: 1, K: [[0, { hd: [0.32, 0], aR: [0.46, 0.12, -0.88, 0.86, -0.3, 0.06], aL: [0.3, 0.2, -0.93, 0.84, -0.06, -0.12] }], [0.25, { hd: [0.32, 0], aR: [0.6, 0.16, -0.78, 0.86, -0.14, 0.02], aL: [0.3, 0.2, -0.93, 0.84, -0.06, -0.12] }], [0.5, { hd: [0.32, 0], aR: [0.46, 0.22, -0.88, 0.86, 0.04, 0.06], aL: [0.3, 0.2, -0.93, 0.84, -0.06, -0.12] }], [0.75, { hd: [0.32, 0], aR: [0.3, 0.16, -0.94, 0.84, -0.14, 0.12], aL: [0.3, 0.2, -0.93, 0.84, -0.06, -0.12] }]] },
  wash: { T: 1.2, n: 10, hold: 1, K: bdG4({ hd: [0.4, 0], aR: [0.5, 0.12, -0.84, 0.8, -0.3, -0.24], aL: [0.36, 0.14, -0.9, 0.84, -0.3, -0.24] }, { hd: [0.4, 0], aR: [0.36, 0.14, -0.9, 0.84, -0.3, -0.24], aL: [0.5, 0.12, -0.84, 0.8, -0.3, -0.24] }) },
  fold: { T: 2.8, n: 14, hold: 1, K: [[0, { hd: [0.32, 0], a: [0.35, 0.36, -0.86, 0.84, 0.05, 0] }], [0.35, { hd: [0.32, 0], a: [0.4, 0.12, -0.88, 0.8, -0.44, 0.1] }], [0.5, { hd: [0.36, 0], a: [0.4, 0.12, -0.88, 0.8, -0.44, -0.2] }], [0.75, { hd: [0.32, 0], a: [0.35, 0.3, -0.88, 0.84, 0, -0.1] }]] },
  hang: { T: 3.4, n: 16, hold: 1, K: [[0, { hd: [0.25, 0], a: [0.4, 0.14, -0.88, 0.8, -0.3, 0.1] }], [0.3, { hd: [-0.18, 0], a: [0.5, 0.34, 0.72, 0.22, -0.16, 0.95] }], [0.6, { hd: [-0.18, 0], aR: [0.5, 0.26, 0.74, 0.22, -0.26, 0.95], aL: [0.5, 0.4, 0.7, 0.22, -0.1, 0.95] }], [0.85, { hd: [0.25, 0], a: [0.4, 0.14, -0.88, 0.8, -0.3, 0.1] }]] },
  guitar: { T: 0.9, n: 8, hold: 1, K: bdG4({ hd: [0.28, 0.08], aR: [0.25, 0.42, -0.88, 0.62, -0.62, -0.18], aL: [0.42, 0.4, -0.8, 0.5, 0.16, 0.62] }, { hd: [0.28, 0.08], aR: [0.25, 0.42, -0.88, 0.62, -0.5, -0.42], aL: [0.42, 0.4, -0.8, 0.5, 0.16, 0.62] }) },
  pour: { T: 3, n: 10, hold: 1, one: 1, K: [[0, { hd: [0.32, 0], aR: [0.5, 0.2, -0.84, 0.86, -0.1, 0.12], aL: 1 }], [0.4, { hd: [0.38, 0], aR: [0.62, 0.24, -0.72, 0.9, -0.16, -0.16], aL: 1 }], [0.75, { hd: [0.38, 0], aR: [0.62, 0.18, -0.74, 0.9, -0.24, -0.16], aL: 1 }]] },
  sweep: { T: 1.7, n: 12, hold: 1, K: bdG4({ hd: [0.38, 0], aR: [0.42, 0.3, -0.86, 0.66, -0.2, -0.5], aL: [0.4, -0.05, -0.9, 0.72, -0.5, 0.02] }, { hd: [0.38, 0], aR: [0.42, -0.04, -0.9, 0.66, -0.5, -0.46], aL: [0.4, 0.26, -0.88, 0.72, -0.2, 0.02] }) },
  phone: { mv: 1, T: 5, n: 10, hold: 1, one: 1, K: [[0, { hd: [0, 0.05], aR: [0.42, 0.56, -0.44, 0.06, -0.4, 0.94], aL: 1 }], [0.5, { hd: [0.05, 0.08], aR: [0.44, 0.54, -0.46, 0.06, -0.38, 0.94], aL: 1 }]] },
  carry: { mv: 1, hold: 1, K: [[0, { a: [0.12, 0.14, -0.98, 0.9, -0.4, 0.02] }]] },
  think: { T: 5, n: 10, K: [[0, { hd: [0.12, 0.06], aR: [0.55, 0.12, -0.72, 0.3, -0.42, 0.9], aL: [0.16, 0.08, -0.98, 0.36, -0.92, 0.06] }], [0.5, { hd: [0.16, 0.08], aR: [0.55, 0.12, -0.72, 0.3, -0.42, 0.88], aL: [0.16, 0.08, -0.98, 0.36, -0.92, 0.06] }]] },
  cold: { mv: 1, T: 6, n: 12, K: [[0, { hd: [0.2, 0], a: [0.24, 0.12, -0.96, 0.4, -0.9, 0.24] }], [0.5, { hd: [0.24, 0], a: [0.26, 0.1, -0.96, 0.4, -0.88, 0.3] }], [0.7, { hd: [0.2, 0], a: [0.4, 0.1, -0.9, 0.5, -0.6, 0.55] }], [0.86, { hd: [0.2, 0], a: [0.4, 0.12, -0.9, 0.5, -0.56, 0.55] }]] },
  wave: { mv: 1, T: 1, n: 10, one: 1, smile: 1, K: [[0, { aR: [0.6, 0.66, 0.3, 0.24, 0.28, 0.93], aL: 1 }], [0.5, { aR: [0.6, 0.66, 0.3, 0.12, -0.24, 0.96], aL: 1 }]] },
  brush: { T: 0.7, n: 6, hold: 1, one: 1, K: bdG4({ aR: [0.76, 0.36, -0.3, 0.2, -0.84, 0.78], aL: 1 }, { aR: [0.76, 0.28, -0.34, 0.2, -0.9, 0.74], aL: 1 }) },
  hot: { T: 3, n: 12, one: 1, K: [[0, { aR: [0.66, 0.5, 0.1, 0.12, -0.5, 0.9], hd: [0.05, 0.05], aL: 1 }], [0.4, { aR: [0.66, 0.6, 0.14, 0.12, -0.34, 0.94], hd: [0.05, -0.03], aL: 1 }], [0.7, {}]] }
};
Object.keys(BDG).forEach(function (k) { BDG[k].K = BDG[k].K.map(function (q) { var o = q[1]; return [q[0], { hd: o.hd || BD_REST.hd, aR: o.aR || o.a || null, aL: o.aL == 1 ? null : o.aL || o.a || null }]; }); });
function bdGez(e, B) { // إيماءته الآن ممزوجة بذراعي وضعيته B، تدخل وتخرج في ثلث ثانية. تعيد { k, V }
  var g = e.gz, n = performance.now(), D, t, i, K, a, b, u, w, q, o; if (e.gk != (g && !g.out ? g.k : undefined)) { if (e.gk && BDG[e.gk]) g = e.gz = { k: e.gk, t: n, w: n }; else if (g && !g.out) g.out = n; } if (!g) return null; D = BDG[g.k];
  w = g.out ? 5 - Math.ceil((n - g.out) / 65) : Math.min(5, Math.floor((n - g.w) / 65) + 1); if (w < 1) { if (g.out) e.gz = null; return null; }
  q = D.T ? Math.floor((n - g.t) / 1000 % D.T / D.T * D.n) : 0; t = D.T ? q / D.n : 0; K = D.K; for (i = K.length - 1; i > 0 && K[i][0] > t; i--); a = K[i][1]; b = K[(i + 1) % K.length]; u = K.length > 1 ? rgSm((t - K[i][0]) / ((i + 1 < K.length ? b[0] : 1) - K[i][0])) : 0; b = b[1]; o = { hd: null, aR: null, aL: null };
  function mx(x, y, s) { return x.map(function (v, j) { return v + (y[j] - v) * s; }); }
  o.hd = mx(B.hd, mx(a.hd, b.hd, u), w / 5); ["aR", "aL"].forEach(function (h) { var x = a[h], y = b[h]; if (!x && !y) return; o[e.gm ? h == "aR" ? "aL" : "aR" : h] = mx(B[h], mx(x || B[h], y || B[h], u), w / 5); }); if (e.gm) o.hd[1] = -o.hd[1];
  if (!D.hold) ["R", "L"].forEach(function (h) { if (o["a" + h] && rgBusy(e, h)) o["a" + h] = null; }); return { k: g.k + q + "," + w + (e.gm ? "m" : ""), V: o };
}
function bdPr(v, i, h, d, sd, c) { // متجه [أمام، خارج، فوق] إلى الشاشة. القريب والبعيد من الجانب يفترقان قليلًا
  var f = v[i], o = v[i + 1], u = v[i + 2], n = Math.hypot(f, o, u) || 1, z = h == "R" ? -1 : 1; f /= n; o /= n; u /= n; return sd ? { x: d == "W" ? -f : f, y: -u + (h ? (h == sd ? 1 : -1) : 0) * 0.2 * o, f: f } : { x: (d == "S" ? z : -z) * (h ? o : z * o), y: -u + (d == "S" ? c : -c) * f, f: f };
}
function bdArmV(J, h, H, q, d, sd, c, ny) { // ذراع من متجهيها عند الكتف H، وترتيب رسمها: خلف الجسد أو أمام الوجه
  var j = J[h + "arm"], a = bdPr(q, 0, h, d, sd, c), b = bdPr(q, 3, h, d, sd, c), la = Math.hypot(j[1].x - j[0].x, j[1].y - j[0].y), lf = Math.hypot(j[2].x - j[1].x, j[2].y - j[1].y), lh = Math.hypot(j[3].x - j[2].x, j[3].y - j[2].y), K = { x: H.x + a.x * la, y: H.y + a.y * la }, W = { x: K.x + b.x * lf, y: K.y + b.y * lf }, Z = { x: W.x + b.x * lh, y: W.y + b.y * lh }, f = a.f * la + b.f * lf, hi = Z.y < ny - 8, o = { S: H, E: K, W: W, T: Z, b: 0 };
  if (!sd) o.b = (d == "S" ? 1 : -1) * f < -9 ? 1 : hi ? 3 : 0; else if (hi && h == sd) o.b = 3; return o;
}
function bdHeadV(p, T, N, d, sd, c) { var hv = sd ? { x: (d == "W" ? -1 : 1) * Math.sin(p), y: -Math.cos(p) } : { x: (d == "S" ? 1 : -1) * Math.sin(T), y: -Math.cos(T) }; N = { x: N.x, y: N.y }; if (!sd) N.y += 28 * (1 - Math.cos(p) + (d == "S" ? 1 : -1) * c * Math.sin(p)); return { S: N, E: { x: N.x + hv.x * 20, y: N.y + hv.y * 20 } }; }
function bdPoz(e, d, J, D, k, P) {
  var D1 = D.d == "side" ? d == "E" ? "E" : "W" : D.d || d, t = D.T ? ((e.ft || 0) % D.T) / D.T : 0, q = D.T ? Math.floor(t * D.n) : 0, V, sd, s, c, I = chInfo(e.name); P.k = k; P.t = t; if (D1 != d) { P.d = d = D1; J = bdJoints(e.name, d); } P.lap = D.lap; P.key = k + q; if (D.T) t = q / D.n;
  if (D.run) { bdGait(P, J, d, Object.assign(rgGait(J, t, true), { A: 0.3, Bp: 1.35, q: q }), function (h) { return rgBusy(e, h); }); return P; }
  V = bdKeyAt(D, t, d); if (e._pz && e._pz.k != k && e._pz.V && !D.flat) { e._pz = { k: k, V: null, from: e._pz.V, pk: e._pz.pk, t: performance.now() }; } if (!e._pz || e._pz.k != k) e._pz = { k: k };
  if (e._pz.from) { s = Math.floor((performance.now() - e._pz.t) / 70) + 1; if (s > 5) e._pz.from = null; else { V = bdMix(e._pz.from, V, rgSm(s / 6)); P.key = "t" + e._pz.pk + ">" + k + s; } } if (!e._pz.from) { e._pz.V = V; e._pz.pk = k; } // من وضعية إلى أخرى بلا قفز
  if (!D.flat && (q = bdGez(e, V))) { V = Object.assign({}, V, { hd: q.V.hd }); ["aR", "aL"].forEach(function (h) { if (q.V[h]) V[h] = q.V[h]; }); P.key += "+" + q.k; } sd = J.near; s = D.abs ? 1 : I.h / 211; c = D.c || 0.3; bdRig(P, V, J, d, sd, s, c); return P;
}
function bdRig(P, V, J, d, sd, s, c) { // من المتجهات إلى مواضع على الشاشة
  function pr(v, i, h) { return bdPr(v, i, h, d, sd, c); }
  function len(a, b) { return Math.hypot(b.x - a.x, b.y - a.y); } function to(p, v, l) { return { x: p.x + v.x * l, y: p.y + v.y * l }; }
  var A = { x: (J.Rleg[0].x + J.Lleg[0].x) / 2, y: (J.Rleg[0].y + J.Lleg[0].y) / 2 }, B = J.neck[0], S, E, Lt = len(A, B), v = pr(V.b, 0, ""), g = V.h[2], gy = CHP.AY - 1, L = {}, sole = -1e9, off, sg = d == "S" ? 1 : -1; P.ord = { leg: {} };
  S = { x: A.x + (sd ? (d == "W" ? -1 : 1) * V.h[0] * s : 0), y: g ? A.y : gy - V.h[1] * s + (sd ? 0 : sg * c * V.h[0] * s) };
  ["R", "L"].forEach(function (h, n) {
    var j = J[h + "leg"], q = V["l" + h], H = { x: S.x + j[0].x - A.x, y: S.y + j[0].y - A.y }, a = pr(q, 0, h), b = pr(q, 3, h), K = to(H, a, len(j[0], j[1])), Z = to(K, b, len(j[1], j[2])), r = { x: j[3].x - j[2].x, y: j[3].y - j[2].y }, F, w, f3, m = q[6];
    if (m == 9 || V.f9 && V.f9[n]) { w = Math.atan2(b.y, b.x) - Math.atan2(j[2].y - j[1].y, j[2].x - j[1].x); if (!sd && Math.hypot(b.x, b.y) < 0.35) w = 0; F = { x: r.x * Math.cos(w) - r.y * Math.sin(w), y: r.x * Math.sin(w) + r.y * Math.cos(w) }; if (!sd) F = { x: F.x * 0.7, y: F.y * 0.7 }; }
    else if (sd) { f3 = d == "W" ? -r.x : r.x; F = { x: (f3 * Math.cos(m) + r.y * Math.sin(m)) * (d == "W" ? -1 : 1), y: r.y * Math.cos(m) - f3 * Math.sin(m) }; } else F = { x: r.x, y: r.y * Math.cos(m) };
    L[h] = { H: H, K: K, A: Z, F: F, e0: !sd && sg * a.f < 0, e1: !sd && sg * b.f < 0 }; sole = Math.max(sole, Z.y + Math.max(F.y, sd ? r.y * Math.cos(m == 9 ? 0 : m) : 0)); if (!sd && sg * a.f > 0.66) P.ord.leg[h] = 1;
  });
  if (g) { off = Math.round(J.Rleg[3].y - sole - V.h[1] * s); S.y += off; ["R", "L"].forEach(function (h) { ["H", "K", "A"].forEach(function (k) { L[h][k].y += off; }); }); }
  E = to(S, v, Lt); P.legs = L; P.tr = { A: A, B: B, S: S, E: E }; P.oy = Math.round(S.y - A.y);
  var ax = (B.x - A.x) / Lt, ay = (B.y - A.y) / Lt, lb = len(S, E) || 0.01, bx = (E.x - S.x) / lb, by = (E.y - S.y) / lb, N;
  if (d == "N" && V.hd[0] > 0.8) P.ord.head = 1; P.head = bdHeadV(V.hd[0], V.hd[1], E, d, sd, c); N = P.head.S;
  ["R", "L"].forEach(function (h) {
    var j = J[h + "arm"], x = j[0].x - A.x, y = j[0].y - A.y, u = (x * ax + y * ay) * lb / Lt, w = y * ax - x * ay; P.arms[h] = bdArmV(J, h, { x: S.x + bx * u - by * w, y: S.y + by * u + bx * w }, V["a" + h], d, sd, c, N.y);
  });
}
// ---------- 3) التركيب ----------
var BD_IM = null, BD_U, BD_I = new Uint8Array(CHP.W * CHP.H), BD_L = new Uint8Array(CHP.W * CHP.H), BD_M = new Uint16Array(CHP.W * CHP.H), BD_K = new Uint8Array(CHP.W * CHP.H), BD_X = [0, 0, CHP.W - 1, CHP.H - 1];
function bdAt(p, dx, dy, fn) { var W = CHP.W, H = CHP.H, x, y, X, Y; if (p) for (y = 0; y < p.h; y++) { Y = p.y + y + dy; if (Y < 2 || Y > H - 3) continue; for (x = 0; x < p.w; x++) { X = p.x + x + dx; if (X > 1 && X < W - 2) fn(Y * W + X, y * p.w + x); } } }
function bdTurn(p, A, B, S, E, keep, fn, rd, far) { // جزء عظمه من A إلى B يوضع من S إلى E: يدور حول مفصله ويقصر على طوله. keep: لا يُضغط دونه، بل يُقصّ من أوله (طرف يتجه نحو الناظر)، أو من آخره مع far (طرف يبتعد عنه). rd: [نصف عرضه، استدارة طرفه المقصوص]
  if (!p) return; var la = Math.hypot(B.x - A.x, B.y - A.y) || 1, lb = Math.hypot(E.x - S.x, E.y - S.y) || 0.01, W = CHP.W, H = CHP.H, ax, ay, bx, by, k, x, y, X, Y, u, v, i, j, x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0, s0 = 0;
  if (Math.abs(B.x - A.x - E.x + S.x) < 0.05 && Math.abs(B.y - A.y - E.y + S.y) < 0.05) return bdAt(p, Math.round(S.x - A.x), Math.round(S.y - A.y), fn);
  ax = (B.x - A.x) / la; ay = (B.y - A.y) / la; bx = (E.x - S.x) / lb; by = (E.y - S.y) / lb; k = la / lb; if (keep && 1 / k < keep) { k = 1 / keep; if (!far) s0 = la - lb * k; } else rd = null;
  for (i = 0; i < 4; i++) { X = p.x + (i & 1 ? p.w : 0) - A.x; Y = p.y + (i & 2 ? p.h : 0) - A.y; u = (X * ax + Y * ay - s0) / k; v = Y * ax - X * ay; X = S.x + bx * u - by * v; Y = S.y + by * u + bx * v; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); }
  x0 = Math.max(2, Math.floor(x0) - 1); y0 = Math.max(2, Math.floor(y0) - 1); x1 = Math.min(W - 3, Math.ceil(x1) + 1); y1 = Math.min(H - 3, Math.ceil(y1) + 1);
  for (y = y0; y <= y1; y++) for (x = x0; x <= x1; x++) { u = ((x - S.x) * bx + (y - S.y) * by) * k + s0; if (s0 && u < s0 - 5) continue; v = (y - S.y) * bx - (x - S.x) * by; if (rd && (i = (far ? u / k - lb : (s0 - u) / k) - 4 + rd[1]) > 0 && (i > rd[1] || (j = Math.abs(v) - rd[0] + rd[1]) > 0 && i * i + j * j > rd[1] * rd[1])) continue; i = Math.floor(A.x + ax * u - ay * v + 0.5) - p.x; j = Math.floor(A.y + ay * u + ax * v + 0.5) - p.y; if (i >= 0 && j >= 0 && i < p.w && j < p.h) fn(y * W + x, j * p.w + i); }
}
function bdXat(L, y) { // موضع الساق أفقيًا عند صف
  var i; if (y <= L[0].y) return L[0].x; for (i = 1; i < 3; i++) if (y <= L[i].y) return L[i - 1].x + (L[i].x - L[i - 1].x) * (y - L[i - 1].y) / Math.max(1, L[i].y - L[i - 1].y); return L[2].x;
}
function bdSeat(P) { // حدود الورك المائل: القماش ينسدل منها
  var W = CHP.W, a = W, b = 0, x, y, y0 = Math.round(P.tr.S.y); for (y = y0 - 4; y < y0 + 5; y++) for (x = 2; x < W - 2; x++) if (BD_I[y * W + x] == 1 && Math.abs(x - P.tr.S.x) < 34) { if (x < a) a = x; if (x > b) b = x; } return b ? [a, b, y0] : null;
}
function bdLap(U, I, N, K, rp, X) { // ثوب الجالس بين ساقيه: قماش واحد مشدود بينهما بلون حافته
  var W = CHP.W, x, y, i, a, b, c, d, e, r; for (y = 2; y < CHP.H - 2; y++) { a = c = W; b = d = -1; for (x = 2, i = y * W + 2; x < W - 2; x++, i++) if (K[i] == 4) { if (x < a) a = x; b = x; } else if (K[i] == 5) { if (x < c) c = x; d = x; } if (b < 0 || d < 0) continue; if (a > c) { e = a; a = c; c = e; e = b; b = d; d = e; }
    for (x = b + 1; x < c; x++) { i = y * W + x; if (K[i] || I[i] && I[i] != 4 && I[i] != 5) continue; e = x - b < c - x ? b : c; r = rp[N[y * W + e] & 127]; if (!r) continue; U[i] = r[x - b < 3 || c - x < 3 ? 1 : 0]; I[i] = I[y * W + e]; N[i] = N[y * W + e]; BD_M[i] = 0; } }
  K.fill(0);
}
function bdBum(U, I, N, S, P) { // مقعد الجالس من الجانب: يستدير من ظهره إلى فخذه بقماش الفخذ
  var W = CHP.W, s = S.d == "W" ? 1 : -1, H = P.legs[S.near].H, x0 = Math.round(H.x), y0 = Math.round(H.y), R = S.j[S.near + "leg"][0].r + 2, w = 0, x, y, i, r, a; for (x = 0; x < 34 && U[(y0 - 2) * W + x0 + s * x]; x++) w = x; if (w < 6) return;
  for (y = 0; y <= R; y++) { a = w * Math.sqrt(1 - y * y / (R * R)); for (x = 1; x <= a; x++) { i = (y0 + y) * W + x0 + s * x; if (U[i]) continue; r = S.rp[N[i - s] & 127]; if (!I[i - s]) continue; U[i] = r ? r[y > R - 5 || a - x < 3 ? 1 : 0] : U[i - s]; I[i] = 1; N[i] = N[i - s]; BD_M[i] = 0; } }
}
function bdHem(p, S, P) { // التنورة والعباءة: كل صف يتسع إلى حيث الساقان، والطيات تبقى خطوطًا بعرض بكسل
  var W = CHP.W, K = BD_K, U = BD_U, w = P.w, bt = P.tr && bdSeat(P), side = !!S.near, x, y, a, b, na, nb, X, Y, sx, t, i, q, q0, dl = 0, dr = 0, o, L, y0 = S.j.Rleg[0].y - 8, len = Math.max(20, p.y + p.h - y0), P2 = 2 * Math.PI, out = [], R = [], G, z, st; if (P.legs) o = ["R", "L"].map(function (h) { var g = P.legs[h]; return [g.H, g.K, g.A]; });
  if (o && side && !p.ap) { G = []; [S.j.Rleg, S.j.Lleg].forEach(function (j, n) { for (i = 0; i < 2; i++) for (t = 0; t <= 1; t += 0.05) G.push([o[n][i].x + (o[n][i + 1].x - o[n][i].x) * t, o[n][i].y + (o[n][i + 1].y - o[n][i].y) * t, j[i].r + (j[i + 1].r - j[i].r) * t + 1]); }); } // ما تشغله الساقان بسمكهما: القماش فوقهما لا تحتهما
  for (y = 0; y < p.h; y++) {
    for (a = 0; a < p.w && !p.t[y * p.w + a]; a++); if (a == p.w) continue; for (b = p.w - 1; !p.t[y * p.w + b]; b--); Y = p.y + y + P.oy; if (Y < 2 || Y > CHP.H - 3) continue; na = p.x + a; nb = p.x + b;
    if (o && (side || !w)) { L = [bdXat(S.j.Rleg, Y - P.oy), bdXat(S.j.Lleg, Y - P.oy)]; dl = Math.min(Math.min(bdXat(o[0], Y), bdXat(o[1], Y)) - Math.min(L[0], L[1]), dl * 0.985); dr = Math.max(Math.max(bdXat(o[0], Y), bdXat(o[1], Y)) - Math.max(L[0], L[1]), dr * 0.985); t = Math.max(0, Math.min(1, (p.y + y - y0) / len)); q = w ? (S.d == "W" ? 1 : -1) * (w.run ? 5 : 1.5) * t * t : 0; na = Math.round(na + dl * 0.92 + q); nb = Math.round(nb + dr * 0.92 + q); if (p.ap) { if (S.d == "W") nb = p.x + b + Math.round(dr * 0.2); else na = p.x + a + Math.round(dl * 0.2); } if (bt && Y > bt[2]) { t = 1 - 0.7 * Math.pow((Y - bt[2]) / Math.max(1, p.y + p.h + P.oy - bt[2]), 1.3); if (bt[0] < na) na = Math.round(na + (bt[0] - na) * t); if (bt[1] > nb) nb = Math.round(nb + (bt[1] - nb) * t); }
      if (G && y > 6) for (i = 0; i < G.length; i++) { z = G[i][2] * G[i][2] - (Y - G[i][1]) * (Y - G[i][1]); if (z > 0) { z = Math.sqrt(z); na = Math.min(na, Math.floor(G[i][0] - z)); nb = Math.max(nb, Math.ceil(G[i][0] + z)); } } } // القماش يتأخر عن الجسد قليلًا
    else if (w) { t = Math.max(0, Math.min(1, (p.y + y - y0) / len)); q = Math.round((w.run ? 3.4 : 1.9) * Math.sin(P2 * w.t - t * 1.1) * Math.pow(t, 1.3)); na += q; nb += q; }
    if (bt && side && Math.abs(P.tr.E.x - P.tr.S.x) > 30 && Y < P.tr.S.y) { t = (P.tr.S.y - Y) / (S.hw[0] + S.hw[1]) * 2; if (t >= 1) continue; t = Math.sqrt(1 - t * t); na = Math.max(na, Math.round(P.tr.S.x - (S.hw[0] + 2) * t)); nb = Math.min(nb, Math.round(P.tr.S.x + (S.hw[1] + 2) * t)); } // المنحني: ما فوق وركه من القماش يستدير معه
    R.push([y, a, b, na, nb]);
  }
  if (G) for (i = R.length - 2; i >= 0; i--) { q = 1.1 + 1.6 * i / R.length; R[i][3] = Math.min(R[i][3], Math.round(R[i + 1][3] + q)); R[i][4] = Math.max(R[i][4], Math.round(R[i + 1][4] - q)); } // ينحدر من الورك إلى الساق المرفوعة، ولا ينكسر عندها
  for (z = 0; z < R.length; z++) { // ويُمحى ما برز من حافة ساق لم يغطها القماش
    y = R[z][0]; a = R[z][1]; b = R[z][2]; na = R[z][3]; nb = R[z][4]; Y = p.y + y + P.oy; if (G && y > 6) for (x = -1; x < 2; x += 2) { i = Y * W + (x < 0 ? na : nb) + x; for (t = 0; t < 7 && (BD_I[i + t * x] == 4 || BD_I[i + t * x] == 5); t++); if (t < 7) while (t--) U[i + t * x] = BD_I[i + t * x] = 0; } st = side && nb - na > (b - a) * 1.22; q0 = -1; for (X = na; X <= nb; X++) { if (X < 2 || X > W - 3) continue; sx = nb > na ? Math.round(a + (X - na) * (b - a) / (nb - na)) : a; t = p.t[y * p.w + sx]; if (!t) for (i = 1; i < 4 && !t; i++) t = p.t[y * p.w + sx - i] || p.t[y * p.w + sx + i] || 0; if ((sx == q0 || st) && t && t < 19 && (t - 1) % 6 > 3) { q = p.t[y * p.w + sx + 1]; if (q && (q - 1) % 6 < 4) t = q; else if (sx && (q = p.t[y * p.w + sx - 1]) && (q - 1) % 6 < 4) t = q; else t = ((t - 1) / 6 | 0) * 6 + 3; } q0 = sx; if (t) { i = Y * W + X; K[i] = 1; out.push(i, t - 1); } } // المشدود طيّاته مساحات لا خطوط
  }
  for (y = 0; y < out.length; y += 2) for (x = 0; x < 4; x++) { i = out[y] + (x == 0 ? W : x == 1 ? 2 * W : x == 2 ? W + 1 : 2 * W + 1); if (i < K.length && !K[i] && U[i]) { U[i] = bdDk(U[i]); K[i] = 2; } }
  for (y = 0; y < out.length; y += 2) { i = out[y]; t = out[y + 1]; U[i] = p.c[t]; BD_I[i] = 1; BD_L[i] = p.n + (t > 17 ? 0 : t / 6 | 0); BD_M[i] = 0; } for (y = 0; y < K.length; y++) if (K[y]) K[y] = 0;
}
function bdBuild(S, P) { // اللوحة: S الطقم وP الوضعية. تعيد لوحة مقصوصة على الجسد، موضعها في لوحة CHP في _x و_y
  var W = CHP.W, H = CHP.H, U, I = BD_I, N = BD_L, M = BD_M, J = S.j, d = S.d, oy = P.oy, x, y, i, k, X = BD_X, c, Q, turned = !!(P.legs || P.tr || P.arms.R || P.arms.L), V = P.ord || {};
  if (!BD_IM) { BD_IM = mk(4, 4).getContext("2d").createImageData(W, H); BD_U = new Uint32Array(BD_IM.data.buffer); } U = BD_U; for (y = X[1]; y <= X[3]; y++) { i = y * W; U.fill(0, i + X[0], i + X[2] + 1); I.fill(0, i + X[0], i + X[2] + 1); M.fill(0, i + X[0], i + X[2] + 1); }
  function pen(p, id, low) { // قلم جزء: low يوضع حيث لا شيء
    return function (i, j) { var c = p.a[j], a = c >>> 24; if (!a) return; if (a == 1) { if (U[i] && !low) U[i] = bdDk(U[i]); return; } if (a == 254) { if (!U[i]) return; c = (c | 0xff000000) >>> 0; } if (low) { if (U[i]) return; } U[i] = c; if (id) I[i] = id; else if (!I[i]) I[i] = 9; N[i] = p.n[j]; M[i] = 0; };
  }
  function arm(h, part) { // part: 1 الساعد والكف وحدهما، 2 العضد وحده
    var a = P.arms[h], j = J[h + "arm"], p = S.arm[h], id = h == "R" ? 2 : 3, m = 0.55; if (!a) { [0, 2, 1].forEach(function (k) { if (p[k]) bdAt(p[k], 0, oy, pen(p[k], id)); }); return; }
    if (part != 1 && p[0]) bdTurn(p[0], j[0], j[1], a.S, a.E, m, pen(p[0], id)); if (part == 2) return; if (p[2]) bdTurn(p[2], j[2], j[3], a.W, a.T, m, pen(p[2], id)); if (p[1]) bdTurn(p[1], j[1], j[2], a.E, a.W, m, pen(p[1], id));
  }
  function leg(h) {
    var g = P.legs && P.legs[h], j = J[h + "leg"], q = S.leg[h], id = h == "R" ? 4 : 5, T = [q.a, q.b]; if (P.lap && S.lap) T.push(q.c);
    T.forEach(function (p, t) { (g && g.bk ? [1, 2, 0] : [0, 1, 2]).forEach(function (k) { if (!p[k] || k == 0 && !t && P.lap && q.c[0]) return; var f = pen(p[k], id); if (k == 0 && P.tr && g) f = cap(f, g.H, g.K, j[0].r + 2.5, sd && P.lap ? 16 : 0); if (t == 2) { var f0 = f; f = function (i, j) { if (p[k].a[j]) BD_K[i] = id; f0(i, j); }; } if (!g) bdAt(p[k], 0, oy, f); else if (k == 0) bdTurn(p[k], j[0], j[1], g.H, g.K, 0.6, f, [j[0].r + 3, j[0].r + 2], g.e0); else if (k == 1) bdTurn(p[k], j[1], j[2], g.K, g.A, 0.6, f, [j[1].r + 3, j[1].r + 1], g.e1); else bdTurn(p[k], j[2], j[3], g.A, { x: g.A.x + g.F.x, y: g.A.y + g.F.y }, 0.5, f); }); });
  }
  function head(p, id, low) { if (!p) return; var f = pen(p, id, low); if (P.head) bdTurn(p, J.neck[0], { x: J.neck[0].x, y: J.neck[0].y - 20 }, P.head.S, P.head.E, 0, f); else bdAt(p, 0, oy, f); }
  function cap(f, A, B, r, m) { // يدوّر أول الطرف: ما قبل المفصل يبقى في دائرته. r عدد، أو نصفا العرض والعمق
    var x = B.x - A.x, y = B.y - A.y, n = Math.hypot(x, y) || 1; if (n < 2) { x = 0; y = 1; n = 1; } x /= n; y /= n; return function (i, j) { var u = i % W - A.x, v = (i / W | 0) - A.y, a = u * x + v * y, b; if (a < 0) { b = u * -y + v * x; if (r.length) { b /= b < 0 ? r[0] + 1 : r[1] + 1; a /= r[2] + 2; if (a * a + b * b > 1) return; } else if (a * a + b * b > r * r) return; } else if (m && a < m && Math.abs(u * -y + v * x) > r) return; f(i, j); };
  }
  function trunk() { S.tr.forEach(function (q) { if (q.hang) { if (P.tr && q.hip) bdTurn(q.hip, P.tr.A, P.tr.B, P.tr.S, P.tr.E, 0.62, bum(pen(q.hip, 1)), [S.sw, 9], 1); if (!P.lap) bdHem(q, S, P); return; } if (P.tr) bdTurn(q.p, P.tr.A, P.tr.B, P.tr.S, P.tr.E, 0.62, bum(pen(q.p, 1)), [S.sw, 9], 1); else bdAt(q.p, 0, oy, pen(q.p, 1)); }); }
  function bum(f) { return P.lap || sd && Math.abs(P.tr.E.x - P.tr.S.x) > 30 ? cap(f, P.tr.S, P.tr.E, S.hw) : f; }
  function near(a, i, m) { var q = P.arms[a == 2 ? "R" : "L"], z, r; if (a < 4) { r = J[(a == 2 ? "R" : "L") + "arm"][0].r; z = q ? q.S : null; } else { q = P.legs && P.legs[a == 4 ? "R" : "L"]; r = J[(a == 4 ? "R" : "L") + "leg"][0].r; z = q ? q.H : null; } if (!z) { q = J[(a == 2 || a == 4 ? "R" : "L") + (a < 4 ? "arm" : "leg")][0]; z = { x: q.x, y: q.y + oy }; } return Math.hypot(i % W - z.x, Math.floor(i / W) - z.y) <= r + m; }
  function same(a, b, i) { return a == b || !!b && (a == 1 || b == 1) && a < 6 && b < 6 && near(a == 1 ? b : a, i, 3); } // قطعتان مختلفتان لا يُملأ ما بينهما، إلا عند الكتف والورك حيث هما جسد واحد
  var sd = S.near, far = sd == "R" ? "L" : "R", hs = sd ? [far, sd] : ["R", "L"], late = []; // الترتيب من البعيد إلى القريب
  hs.forEach(function (h) { var a = P.arms[h], b = a && a.b; if (b == 1 || sd && h == far && b != 3) arm(h); else if (b == 2) arm(h, 1); });
  hs.forEach(function (h) { if (!(V.leg && V.leg[h])) leg(h); }); if (V.head) { head(S.head, 7); head(S.hat, 7); hair(S.hairF, 0, 9); head(S.hat, 7); } trunk(); hs.forEach(function (h) { if (V.leg && V.leg[h]) leg(h); }); if (P.lap && S.lap) bdLap(U, I, N, BD_K, S.rp); if (P.lap && sd) bdBum(U, I, N, S, P); if (!V.head) { head(S.head, 1); head(S.hat, 1); }
  hs.forEach(function (h) { var a = P.arms[h], b = a && a.b; if (b == 3) { late.push(h); return; } if (b == 1 || sd && h == far) return; arm(h, b == 2 ? 2 : 0); }); if (S.over) { if (P.tr) bdTurn(S.over, P.tr.A, P.tr.B, P.tr.S, P.tr.E, 0, pen(S.over, 1)); else bdAt(S.over, 0, oy, pen(S.over, 1)); }
  bdBox(U, X); if (turned) bdClean(U, I, N, X, same); if (P.lap) bdSoft(U, I, N, X); bdEdge(U, I, N, S, X, near, 0);
  // فوق الحد: الوجه، ثم الشعر يتمايل طويله مع الخطوة، ثم ما على الرأس
  var F = S.face, w = P.w, s = w ? Math.sin(2 * Math.PI * w.t * (sd ? 2 : 1)) : 0, A = !w ? 0 : !sd ? s * (w.run ? 2.4 : 1.4) : (d == "W" ? 1 : -1) * (w.run ? 5 + s : 1.6 + 0.6 * s), un = null;
  if (F) { un = new Uint32Array(F.s[0].length); head({ x: F.x, y: F.y, w: F.w, h: F.h, a: F.a, n: new Uint8Array(F.a.length) }, 0); var fd = function (i, j) { if (F.di[j]) M[i] = F.di[j]; }; if (P.head) bdTurn(F, J.neck[0], { x: J.neck[0].x, y: J.neck[0].y - 20 }, P.head.S, P.head.E, 0, fd); else bdAt(F, 0, oy, fd); }
  function hair(p, low, id) { if (!p) return; if (P.head || !A) return head(p, id || 0, low); var f = pen(p, 0, low), x, y, g; for (y = 0; y < p.h; y++) { g = p.y + y > S.neck ? Math.round(A * Math.min(1, (p.y + y - S.neck) / 40)) : 0; for (x = 0; x < p.w; x++) { if (!p.a[y * p.w + x]) continue; k = p.x + x + g; i = p.y + y + oy; if (k > 1 && k < W - 2 && i > 1 && i < H - 2) f(i * W + k, y * p.w + x); } } }
  if (!V.head) { hair(S.hairB, 1); hair(S.hairF); head(S.hat, 0); } if (late.length) { late.forEach(function (h) { arm(h); }); bdBox(U, X); bdEdge(U, I, N, S, X, near, 1); }
  // القصّ: لوحة بقدر الجسد، على مضاعفات 8 فتبقى أنصافها على حدود البكسلات
  bdBox(U, X); bdMend(U, X); var x0 = X[0] & ~7, y0 = X[1] & ~7, cw = ((X[2] + 8) & ~7) - x0, ch = ((X[3] + 8) & ~7) - y0; Q = mk(cw, ch); Q._x = x0; Q._y = y0; Q.getContext("2d").putImageData(BD_IM, -x0, -y0, x0, y0, cw, ch);
  if (FOV.on && FOVA) { c = new Uint8Array(cw * ch); for (y = 0; y < ch; y++) for (x = 0; x < cw; x++) if (U[(y0 + y) * W + x0 + x]) c[y * cw + x] = 255; FOVA.set(Q, { w: cw, h: ch, a: c }); }
  if (F) { var L = [], fx = [999, 999, -1, -1]; for (y = X[1]; y <= X[3]; y++) for (x = X[0]; x <= X[2]; x++) if (M[y * W + x]) { L.push(x, y, M[y * W + x], U[y * W + x]); fx[0] = Math.min(fx[0], x); fx[1] = Math.min(fx[1], y); fx[2] = Math.max(fx[2], x); fx[3] = Math.max(fx[3], y); }
    if (L.length) { fx[0] &= ~7; fx[1] &= ~7; k = ((fx[2] + 8) & ~7) - fx[0]; i = ((fx[3] + 8) & ~7) - fx[1]; k = Math.min(k, x0 + cw - fx[0]); i = Math.min(i, y0 + ch - fx[1]); c = new ImageData(k, i); var z = new Uint32Array(c.data.buffer); for (y = 0; y < i; y++) for (x = 0; x < k; x++) z[y * k + x] = U[(fx[1] + y) * W + fx[0] + x]; for (x = 0; x < L.length; x += 4) L[x] = (L[x + 1] - fx[1]) * k + L[x] - fx[0]; Q._f = { x: fx[0] - x0, y: fx[1] - y0, im: c, px: z, L: L, F: F, k: -1 }; } }
  Q._p = P; return Q;
}
function bdMend(U, X) { // آخر لمسة: ثقب ببكسل أو اثنين بين قطعتين يأخذ أغمق جيرانه فيبقى الخط بينهما متصلًا، والبكسل الشارد وحده يُحذف
  var W = CHP.W, O = [-1, 1, -W, W], y, x, i, j, k, n, q, c, b; function dark(i) { var m = 1e9, r = 0; for (k = 0; k < 4; k++) if ((c = U[i + O[k]]) && (b = (c & 255) + (c >> 8 & 255) * 2 + (c >> 16 & 255)) < m) { m = b; r = c; } return r; }
  for (y = X[1]; y <= X[3]; y++) for (x = X[0]; x <= X[2]; x++) {
    i = y * W + x; n = 0; q = 0; for (k = 0; k < 4; k++) if (U[i + O[k]]) n++; else q = i + O[k];
    if (!U[i]) { if (n < 3) continue; if (n == 4) { U[i] = dark(i); continue; } n = 0; for (k = 0; k < 4; k++) if (U[q + O[k]]) n++; if (n == 3) { j = dark(q); U[i] = dark(i); U[q] = j; } }
    else if (n == 0 || n == 1 && !U[q]) { n = 0; for (k = 0; k < 9; k++) if (k != 4 && U[i + (k % 3 - 1) + ((k / 3 | 0) - 1) * W]) n++; if (n < 2) U[i] = 0; }
  }
}
function bdBox(U, X) { // حدود ما رُسم
  var W = CHP.W, H = CHP.H, x, y, i, a = W, b = H, c = -1, d = -1; for (y = 0; y < H; y++) { for (x = 0, i = y * W; x < W && !U[i + x]; x++); if (x == W) continue; if (x < a) a = x; for (x = W - 1; !U[i + x]; x--); if (x > c) c = x; if (y < b) b = y; d = y; } if (c < 0) { a = b = 0; c = d = 1; } X[0] = Math.max(0, a); X[1] = Math.max(0, b); X[2] = c; X[3] = d;
}
function bdClean(U, I, N, X, same) { // بعد الدوران وقبل الحد: لا نتوء ولا ثقب بعرض بكسل أو اثنين، ولا بكسل شارد. نقشة القماش (128) تبقى
  var W = CHP.W, x, y, i, k, n, m, q, a, b, c, C = [], x0 = Math.max(3, X[0] - 1), y0 = Math.max(3, X[1] - 1), x1 = Math.min(W - 4, X[2] + 1), y1 = Math.min(CHP.H - 4, X[3] + 1), D = [-1, 1, -W, W, -W - 1, -W + 1, W - 1, W + 1];
  for (k = 0; k < 2; k++) {
    for (y = y0; y <= y1; y++) for (x = x0; x <= x1; x++) { i = y * W + x; if (I[i]) continue; n = I[i - 1] || I[i - 2]; if (!n) continue; a = I[i + 1] || I[i + 2]; if (!a) continue; b = I[i - W] || I[i - 2 * W]; if (!b) continue; c = I[i + W] || I[i + 2 * W]; if (!c || !same(n, a, i) || !same(n, b, i) || !same(n, c, i)) continue; q = I[i - 1] ? i - 1 : I[i + 1] ? i + 1 : I[i - W] ? i - W : I[i + W] ? i + W : 0; if (q) { U[i] = U[q]; I[i] = I[q]; N[i] = N[q]; } }
    C.length = 0; for (y = y0; y <= y1; y++) for (x = x0; x <= x1; x++) { i = y * W + x; if (I[i] && (I[i - 1] ? 1 : 0) + (I[i + 1] ? 1 : 0) + (I[i - W] ? 1 : 0) + (I[i + W] ? 1 : 0) < 2) C.push(i); } for (i = 0; i < C.length; i++) U[C[i]] = I[C[i]] = 0;
  }
  C.length = 0; for (y = y0; y <= y1; y++) for (x = x0; x <= x1; x++) { i = y * W + x; if (!I[i] || N[i] & 128) continue; c = U[i]; for (k = 0; k < 8 && U[i + D[k]] != c; k++); if (k < 8) continue; m = 0; q = 0; for (k = 0; k < 4; k++) { if (!I[i + D[k]]) continue; n = 0; for (a = 0; a < 4; a++) if (U[i + D[a]] == U[i + D[k]]) n++; if (n > m) { m = n; q = U[i + D[k]]; } } if (q) C.push(i, q); } for (i = 0; i < C.length; i += 2) U[C[i]] = C[i + 1];
}
function bdSoft(U, I, N, X) { // حافة ثوب الجالس تنسدل ملساء: لا زوايا ولا أسنان في القماش
  var W = CHP.W, k, x, y, i, q, n, C, D = [-1, 1, -W, W, -W - 1, -W + 1, W - 1, W + 1]; for (q = 0; q < 3; q++) { C = []; for (y = X[1]; y <= X[3]; y++) for (x = X[0]; x <= X[2]; x++) { i = y * W + x; for (n = k = 0; k < 8; k++) if (U[i + D[k]]) n++; if (U[i]) { if (n < 4 && (N[i] & 127) > 1) C.push(i, 0); } else if (n > 4) { for (k = 0; k < 4; k++) if (U[i + D[k]] && (N[i + D[k]] & 127) > 1) { C.push(i, i + D[k]); break; } } }
    for (k = 0; k < C.length; k += 2) { i = C[k]; if (!C[k + 1]) U[i] = I[i] = 0; else { U[i] = U[C[k + 1]]; I[i] = I[C[k + 1]]; N[i] = N[C[k + 1]]; } } }
}
function bdEdge(U, I, N, S, X, near, late) { // حد كل طرف بلون قطعته، لمس غيره أو ابتعد عنه. وعند الكتف والورك لا خط
  var W = CHP.W, x, y, i, a, l, r, u, b, x0 = Math.max(1, X[0]), y0 = Math.max(1, X[1]), x1 = Math.min(W - 2, X[2]), y1 = Math.min(CHP.H - 2, X[3]), top = S.near ? (S.near == "R" ? 4 : 5) : 5, C = [];
  for (y = y0; y <= y1; y++) for (x = x0; x <= x1; x++) { i = y * W + x; a = I[i]; if (!a || a == 9 || late && a != 2 && a != 3) continue; l = I[i - 1]; r = I[i + 1]; u = I[i - W]; b = I[i + W];
    if (!l || !r || !u || !b) { C.push(i, S.ln[N[i] & 127]); continue; }
    if (a == 1 && (u == 7 || u == 9)) { C.push(i, S.ln[N[i] & 127]); continue; }
    if (a > 1 && a < 4) { if ((l != a || r != a || u != a || b != a) && !near(a, i, 1.2)) C.push(i, !(N[i] & 127) && near(a, i, 20) ? S.ln[1] : S.ln[N[i] & 127]); }
    else if (a > 3 && a == top && !near(a, i, 5) && (l == 9 - a || r == 9 - a || u == 9 - a || b == 9 - a)) C.push(i, S.ln[N[i] & 127]); }
  for (i = 0; i < C.length; i += 2) { U[C[i]] = C[i + 1]; BD_M[C[i]] = 0; }
}
// ---------- اللوحات المحفوظة ----------
var BDQ = new Map(), BDQ_N = 0, BDQ_MAX = 5.5e6, BD_T0 = 0, BD_T1 = 0, BD_MS = 5; // سقفها بالبكسل، والأقدم يُحذف
function bdDrop(c) { var q = c._half; if (ctx && ctx.drop) ctx.drop(c); BDQ_N -= c.width * c.height; c.width = c.height = 0; if (q) { if (ctx && ctx.drop) ctx.drop(q); while (q) { c = q._half; q.width = q.height = 0; q = c; } } }
function bdFrame(e, now) { // لوحة الشخص في وضعه الآن. في الزحام لا يُبنى في الإطار الواحد إلا ما يسعه BD_MS، ومن زاد يبقى على لوحته السابقة لحظة. now: لا ينتظر
  var d = chSide(e), P = bdPose(e, d), D = P.d || d, k, Q, t, q; k = e.name + "|" + D + "|" + woNow(e.name).k + hrKey(e.name) + "|" + P.key; Q = BDQ.get(k); if (Q) { BDQ.delete(k); BDQ.set(k, Q); return (e._bf = Q); }
  t = performance.now(); if (t - BD_T0 > 12) { BD_T0 = t; BD_T1 = 0; } if (!now && BD_T1 > BD_MS && e.name != "ستيفن نجيم" && !e.rg) return e._bf && e._bf.width && e._bf._n == e.name ? e._bf : null;
  Q = bdBuild(bdSet(e.name, D), P); Q._k = k; Q._n = e.name; BDQ.set(k, Q); BDQ_N += Q.width * Q.height; while (BDQ_N > BDQ_MAX && BDQ.size > 8) { q = BDQ.keys().next().value; bdDrop(BDQ.get(q)); BDQ.delete(q); }
  BD_T1 += performance.now() - t; return (e._bf = Q);
}
function bdFace(Q, eye, mo) { // العين 0 مفتوحة، 1 نصف، 2 مغمضة. والفم 0 ساكن، 1 نصف، 2 مفتوح، 3 مبتسم
  var f = Q && Q._f, k = eye * 4 + mo, L, a, b, i, v, g, c, x, y, w, h; if (!f || f.k == k) return Q; f.k = k; L = f.L; a = f.F.s[eye]; b = f.F.s[3 + mo]; for (i = 0; i < L.length; i += 4) { v = (f.F.eye[L[i + 2]] ? a : b)[L[i + 2]]; f.px[L[i]] = v || L[i + 3]; }
  w = f.im.width; h = f.im.height; x = f.x; y = f.y; if (ctx && ctx.dirtyRect) ctx.dirtyRect(Q, x, y, w, h); Q.getContext("2d").putImageData(f.im, x, y);
  for (c = Q; c._half; c = c._half) { if (ctx && ctx.dirtyRect) ctx.dirtyRect(c._half, x / 2, y / 2, w / 2, h / 2); g = c._half.getContext("2d"); g.clearRect(x / 2, y / 2, w / 2, h / 2); g.imageSmoothingEnabled = true; g.drawImage(c, x, y, w, h, x / 2, y / 2, w / 2, h / 2); x /= 2; y /= 2; w /= 2; h /= 2; } return Q;
}
function chMip(c, k) { // نصف الصورة ثم ربعها حين تصغر على الشاشة، فلا تتقطع خطوطها. k: كم بكسل شاشة لكل بكسل منها
  while (k > 0 && k <= 0.5 && c.height > 24) { if (!c._half) { var h = mk(c.width / 2, c.height / 2), g = h.getContext("2d"); g.imageSmoothingEnabled = true; g.drawImage(c, 0, 0, h.width, h.height); c._half = h; } c = c._half; k *= 2; } return c;
}
function chFrame(pal, act, d) { // لوحة CHP كاملة للشخص واقفًا نحو d، لمن يرسمها بنفسه (السباحة، والصورة الشخصية)
  var e = { name: pal.n, dir: d || "S", act: "idle" }, Q = bdFrame(e, 1), k = Q._k, c = CHFC[k], q; bdFace(Q, 0, 0); if (c) return c; q = Object.keys(CHFC); if (q.length > 5) CHFC = {}; c = CHFC[k] = mk(CHP.W, CHP.H); c.getContext("2d").drawImage(Q, Q._x, Q._y); return c;
}
var CHFC = {};
// حالة الحركة لكل شخصية من فرق المكان: تقرؤها الأصوات والطاقة وما يُحمل والرسم
function chAnim(e, dt) {
  var dx = e.x - (e.lx == null ? e.x : e.lx), dy = e.y - (e.ly == null ? e.y : e.ly), d = Math.hypot(dx, dy);
  e.lx = e.x; e.ly = e.y; if (e !== player) e.pant = Math.max(0, Math.min(1, (e.pant || 0) + (e.act == "run" ? dt / 14 : -dt / 11))); if (e.pz && (e.pzL -= dt) < 0) e.pz = null;
  if (e.pose) { e.act = e.pose; e.ft = (e.ft || 0) + dt; return; }
  if (d > 0.01 && dt > 0) {
    if (Math.abs(dx) > Math.abs(dy) * 0.8) e.dir = dx > 0 ? "E" : "W"; else e.dir = dy > 0 ? "S" : "N";
    var sp = d / dt; e.act = sp > 20 ? "run" : "walk";
    e.dist = (e.dist || 0) + d; e.still = 0; e.pz = null;
  } else { e.still = (e.still || 0) + dt; if (e.still > 0.12) e.act = "idle"; }
}
// ---- الحياة في الوجه: رمشة سريعة كل ثلاث ثوانٍ تقريبًا، وفم يتبع حروف ما يُقال ----
function bdSeed(e) { if (e._sd != null) return e._sd; var i, h = 7; for (i = 0; i < e.name.length; i++) h = (h * 31 + e.name.charCodeAt(i)) >>> 0; return (e._sd = h % 9973 / 9973); }
function bdEye(e, P, t) {
  var D = P && P.k && BDP[P.k], s = bdSeed(e), u, i, p; if (e.asleep || e.shut) return 2; if (D && D.eye && D.eye.some(function (z) { return P.t >= z[0] && P.t < z[1]; })) return 2;
  u = t / 3100 + s * 7; i = Math.floor(u); p = (u - i) * 3100 - ((i * 7919 + s * 9973) % 13) * 95; if (p > 0 && p < 150) return p < 40 || p > 110 ? 1 : 2; if ((i + (s * 10 | 0)) % 6 == 0 && p > 300 && p < 450) return p < 340 || p > 410 ? 1 : 2; return e.sleepy && (i * 7 + (s * 100 | 0)) % 5 < 2 && p > 700 && p < 2300 ? p > 1400 && p < 1900 ? 2 : 1 : 0; // النعسان تثقل جفونه
}
function bdSay(e, txt, ms) { e.sy = { t: performance.now(), s: String(txt), d: ms || Math.min(9000, 300 + String(txt).length * 62) }; } // يتكلم الآن: يحرّك فمه حتى ينتهي الكلام
function bdMouth(e, P, t) {
  var y = e.sy, i, c, D = P && P.k && BDP[P.k]; if (y) { if (t - y.t > y.d) { e.sy = null; return bdMouth(e, P, t); } i = Math.floor((t - y.t) / y.d * y.s.length); c = y.s.charAt(i); if (/[\s.،؟!:«»"]/.test(c)) return 0; if (/[بمفوpbmfvw]/i.test(c)) return /[وw]/i.test(c) ? 1 : 0; if (/[اأآىةعحهaeo]/i.test(c)) return 2; if (/[يإسشزixsz]/i.test(c)) return 3; return i % 2 ? 1 : 2; }
  return D && D.smile || e.glad || e.gz && BDG[e.gz.k].smile ? 3 : e.pant > 0.5 && Math.floor(t / 420 + bdSeed(e) * 5) % 2 ? 1 : 0;
}
function bdTalks(e) { return !!e.sy && performance.now() - e.sy.t < e.sy.d; }
function bdDo(e, k, s) { e.gx = k; e.gxT = performance.now() + (s || 3) * 1000; } // إيماءة لمدة بالثواني: يأكل لقمة، يلوّح
function bdNow(e) { // أي إيماءة الآن: ما طُلب له، ثم ما يحمله بذراعيه، ثم كلامه، ثم عمله، ثم الحر والبرد
  var n = performance.now(), k = null, fr = !e.pz || e.pz == "sitf", mv = !e.pose && (e.act == "walk" || e.act == "run"), H = e === player ? PS.hands : null; if (e.gx) { if (n < e.gxT && fr && !(mv && !BDG[e.gx].mv)) k = e.gx; else e.gx = null; }
  if (!e.asleep && !e.shut) { if (n - (e._gwT || 0) > 500) { e._gwT = n; e._gw = mv ? null : bdWork(e); } if (!k && fr) k = n - (e.crT || 0) < 300 ? "carry" : bdTalks(e) && e.sy.s.length > 14 ? "talk" : mv ? null : e._gw; } else k = null;
  e.gk = k || undefined; if (!e.gz || e.gz.out) e.gm = H && H.R && !H.L ? 0 : H && H.L && !H.R || e.hnd == "L" ? 1 : e.hnd == "R" ? 0 : chSide(e) == "W" ? 1 : 0; // اليد التي فيها الشيء، وإلا فالقريبة من الناظر
}
function chDraw(e) {
  if (!e.pal) e.pal = chPal(e.name); bdNow(e);
  var act = e.act || "idle", flat = act == "lie" || act == "bed", c = bdFrame(e), u = PPX * CHW / CHP.W, sm = ctx.imageSmoothingEnabled, t = performance.now(), k = sbScrPx(u), P, q, w, h, x, y, br, z; if (!c) return; P = c._p;
  if (k > 0.45) bdFace(c, bdEye(e, P, t), bdMouth(e, P, t)); q = chMip(c, k); z = c.width / q.width;
  if (!e.nosh) { // في الهواء والماء يرسم الظلَّ من يرسم الجسم
    ctx.fillStyle = "rgba(0,0,0,0.25)"; ctx.beginPath();
    if (flat) ctx.ellipse(e.x, e.y - 1.5, 5.5, 2.2, 0, 0, 6.3); else ctx.ellipse(e.x - 1.3, e.y - 0.1, 3, 1.1, 0, 0, 6.3);
    ctx.fill();
  }
  ctx.imageSmoothingEnabled = k < 1; w = c.width * u; h = c.height * u; x = (c._x - CHP.AX) * u; y = (c._y - CHP.AY) * u; // المصغّرة تُنعّم، والمكبّرة بكسلاتها حادة
  if (flat) { ctx.save(); ctx.translate(e.x, e.y - 1.6); ctx.rotate(e.dir == "E" ? Math.PI / 2 : -Math.PI / 2); ctx.translate(0, 105 * u); ctx.drawImage(q, x, y, w, h); ctx.restore(); ctx.imageSmoothingEnabled = sm; return; }
  br = !P.w && !P.k ? bdBreath(e, t) : 0; // النفَس: يعلو ما فوق الخصر بكسلًا، ولا يتغير ما تحته
  if (br) { z = 1 / z; h = Math.round((CHP.AY - 118 * chInfo(e.name).h / 211 - c._y) / 8) * 8; ctx.drawImage(q, 0, h * z, q.width, q.height - h * z, e.x + x, e.y + y + h * u, w, (c.height - h) * u); ctx.drawImage(q, 0, 0, q.width, h * z, e.x + x, e.y + y - br * u, w, (h + br) * u); }
  else ctx.drawImage(q, e.x + x, e.y + y, w, h);
  ctx.imageSmoothingEnabled = sm;
}
function bdPz(e, k) { if (e.pz != k) { e.pz = k; e.ft = 0; } e.pzL = 1.5; } // وضعية للرسم وحده، تزول إن لم تتجدد
function bdRak(el, tot, p) { return el >= tot ? el < tot + 0.55 ? "julus" : el < tot + 0.72 ? "salamR" : "salamL" : p < 0.45 ? "qiyam" : p < 0.58 ? "ruku" : p < 0.72 ? "sujud" : p < 0.84 ? "julus" : "sujud"; } // أين هو من ركعته: p موضعه فيها، وبعد tot التشهد فالتسليم عن اليمين ثم اليسار
function bdBreath(e, t) { var p = e.pant || 0, T = p > 0.15 ? 1500 - 650 * Math.min(1, p) : 4200, u = (t / T + bdSeed(e)) % 1; return u < 0.42 ? 1 : 0; }
function shadow(x, y, rx, ry) { ctx.fillStyle = "rgba(0,0,0,0.25)"; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); }
function resize() {
  VW = window.innerWidth; VH = window.innerHeight;
  cv.style.width = VW + "px"; cv.style.height = VH + "px";
  cv.width = Math.round(VW * dpr); cv.height = Math.round(VH * dpr);
  updRect();
}
function drawTree(t) {
  if (t.ex == "بيت شجرة") { drawWalnut(t); return; } // شجرة الجوز وبيت الشجرة (ملعب الحصى)
  var st = treeState(t), im = treeAtlas(st, treeFrame(t, st)), s = TSH[t.sh];
  if (!treeImgOK(im)) im = treeAtlas(st, 0);
  if (!treeImgOK(im)) return;
  ctx.drawImage(im, s.x, s.y, s.w, s.h, t.x - s.ax * TPX, t.y + TBY - s.h * TPX, s.w * TPX, s.h * TPX);
}
// ======================================================================
// ---- مجال الرؤية: لا يُرى إلا ما يصل إليه نظر ستيفن، وكل ما سواه أسود تمامًا ----
//   1) أشعة (2048) من عين ستيفن على شبكة الخلايا: الجدار والباب المغلق وكتلة البيت من الخارج تحجب ما خلفها،
//      والنافذة والباب المفتوح لا يحجبان.
//   2) رؤية الأرض بكسلًا بكسلًا (بكسل العالم = 2 وحدة، ويكبر عند التبعيد: 5 ثم 10، فتبقى حوافه على حواف الجدران).
//   3) الأشياء القائمة (جدار، نافذة، باب، واجهة بيت، شجرة، أثاث، شخص) تُرسم مرتفعة فوق أرضها، فتظهر
//      عمودًا عمودًا حيث تُرى قاعدتها فقط: البيت البعيد يظهر منه ما يصله النظر حسب الزاوية، لا كله.
//      والجدار يظهر إذا رُئيت الأرض الملاصقة له (فلا فراغ عند الزوايا).
//   4) المدى: وضوح كامل ثم تلاشٍ بكسلي (نقاط متفرقة بلا تغبيش). يقصر ليلًا خارج البيوت وفي الضباب.
//   ما خارج المدى لا يُرسم أصلًا، والشخص خلف الجدار لا يظهر ولو كان قريبًا.
// ======================================================================
var FOV = { on: false, N: 2048, L: null, L2: null, x: 0, y: 0, r0: 0, r1: 0, T: 2, key: "", t: 0, LUT: {}, tx0: 0, ty0: 0, W: 0, H: 0,
  V: null, R: null, A: null, A2: null, cv: null, OG: null, hitB: {}, dkey: "", B: null, f: 0, vr: null };
var FOV_BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function fovEnabled() { return !(typeof player != "undefined" && player && onOpenRoof(viewB())) && !(typeof SET != "undefined" && SET.fov === false) && forcedFl() == null && !!player; }
function fovOut() {
  if (FOV.OG) return FOV.OG;
  var G = new Int16Array(GW * GH);
  BD.forEach(function (b, bi) {
    for (var r = 0; r < b.h; r++) for (var c = 0; c < b.w; c++) if (exBuilt(b, c, r)) { var gc = b.c + c, gr = b.r + r; if (gc >= 0 && gr >= 0 && gc < GW && gr < GH) G[gr * GW + gc] = bi + 1; }
  });
  return (FOV.OG = G);
}
function fovRange(inside) {
  var na = inside ? 0 : nightAmt(), k = (1 - 0.55 * wxIs("fog")) * (1 - 0.45 * wxIs("blizzard")) * (1 - 0.15 * wxIs("thunder"));
  var r1 = (720 + (320 - 720) * na) * k;
  return [r1 * 0.6, r1]; // وضوح كامل حتى 60% من المدى، ثم تلاشٍ بكسلي
}
// الخلية: 0 شفافة · 1 جدار داخلي حاجب · 2+رقم كتلة بيت من الخارج
function fovBlock(c, r) {
  if (c < 0 || r < 0 || c >= GW || r >= GH) return 0;
  var B = FOV.B;
  if (B && c >= B.c && r >= B.r && c < B.c + B.w && r < B.r + B.h) {
    var ch = B.maps[FOV.f][r - B.r].charAt(c - B.c);
    if (ch == "#" || ch == "f") return 1;
    if (ch == "d" || ch == "D") { var d = doorAt(B, FOV.f, c - B.c, r - B.r); return d && d.a < 0.5 ? 1 : 0; }
    return 0;
  }
  var v = FOV.OG[r * GW + c]; return v ? 1 + v : 0;
}
// خلية قائمة داخل البيت المفتوح (جدار، نافذة، باب): تُرسم مرتفعة
function fovTall(c, r) {
  var B = FOV.B; if (!B || c < B.c || r < B.r || c >= B.c + B.w || r >= B.r + B.h) return false;
  var ch = B.maps[FOV.f][r - B.r].charAt(c - B.c); return ch == "#" || ch == "f" || ch == "w" || ch == "d" || ch == "D";
}
function fovRays() {
  var N = FOV.N, ex = FOV.x, ey = FOV.y, maxD = FOV.r1, L = FOV.L, i;
  for (i = 0; i < N; i++) {
    var a = (i + 0.5) / N * Math.PI * 2, dx = Math.cos(a), dy = Math.sin(a);
    var c = Math.floor(ex / CS), r = Math.floor(ey / CS), sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1;
    var adx = Math.abs(dx) || 1e-9, ady = Math.abs(dy) || 1e-9, tdx = CS / adx, tdy = CS / ady;
    var tx = (dx > 0 ? (c + 1) * CS - ex : ex - c * CS) / adx, ty = (dy > 0 ? (r + 1) * CS - ey : ey - r * CS) / ady, t = 0, len = maxD;
    var b0 = fovBlock(c, r); // واقف في خلية حاجبة (عتبة باب): لا تحجب نفسها
    while (t < maxD) {
      if (tx < ty) { t = tx; tx += tdx; c += sx; } else { t = ty; ty += tdy; r += sy; }
      if (t >= maxD) break;
      var bk = fovBlock(c, r);
      if (bk && bk !== b0) { len = t; break; }
      if (!bk) b0 = 0;
    }
    L[i] = len;
  }
}
// جدول الزاوية لكل بكسل حول العين (يُبنى مرة لكل حجم بكسل)
function fovLUT(Rt) {
  var k = Rt + "|" + FOV.N; if (FOV.LUT.k === k) return FOV.LUT.a;
  var S = 2 * Rt + 1, A = new Uint16Array(S * S), N = FOV.N, P2 = Math.PI * 2;
  for (var j = 0; j < S; j++) for (var i = 0; i < S; i++) { var a = Math.atan2(j - Rt, i - Rt); if (a < 0) a += P2; A[j * S + i] = Math.floor(a / P2 * N) % N; }
  FOV.LUT = { k: k, a: A };
  return A;
}
function fovPick(s) { return 2 * s * dpr >= 2.5 ? 2 : 5 * s * dpr >= 2.5 ? 5 : 10; }
function fovCompute(s) {
  var p = player, B = viewB(), f = B ? shownFloor(B, mode()) : 0, R = fovRange(!!B), T = fovPick(s), vr = FOV.vr;
  var eI = Math.floor(p.x / T), eJ = Math.floor((p.y - 3) / T), dk = "";
  if (B) DOORS.forEach(function (d) { if (d.b === B && d.f == f) dk += d.a > 0.5 ? 1 : 0; });
  var tx0 = Math.floor(vr[0] / T), ty0 = Math.floor(vr[1] / T), W = Math.ceil(vr[2] / T) - tx0, H = Math.ceil(vr[3] / T) - ty0, now = performance.now();
  var key = T + "|" + eI + "," + eJ + "|" + (B ? B.i + ":" + f : "-") + "|" + Math.round(R[1]) + "|" + dk + "|" + tx0 + "," + ty0 + "," + W + "," + H + "|" + season;
  FOV.r0 = R[0]; FOV.r1 = R[1];
  if (key === FOV.key && now - FOV.t < 500) return;
  FOV.key = key; FOV.t = now; FOV.gen = (FOV.gen || 0) + 1; FOV.T = T; FOV.B = B; FOV.f = f; FOV.tx0 = tx0; FOV.ty0 = ty0; FOV.W = W; FOV.H = H;
  FOV.x = (eI + 0.5) * T; FOV.y = (eJ + 0.5) * T; fovOut();
  var N = FOV.N, i, j, k;
  if (!FOV.L) { FOV.L = new Float32Array(N); FOV.L2 = new Float32Array(N); }
  fovRays();
  for (i = 0; i < N; i++) { var lt = FOV.L[i] / T; FOV.L2[i] = lt * lt; }
  var n = W * H;
  if (!FOV.V || FOV.V.length < n) { FOV.V = new Uint8Array(n); FOV.R = new Uint8Array(n); FOV.A = new Uint8Array(n); }
  var V = FOV.V, Rv = FOV.R, L2 = FOV.L2; V.fill(0, 0, n); Rv.fill(0, 0, n);
  // (2) الأرض
  var Rt = Math.ceil(FOV.r1 / T) + 1, LUT = fovLUT(Rt), S = 2 * Rt + 1, Rt2 = Rt * Rt, near2 = (40 / T) * (40 / T), N1 = N - 1;
  var j0 = Math.max(0, eJ - Rt - ty0), j1 = Math.min(H - 1, eJ + Rt - ty0), i0 = Math.max(0, eI - Rt - tx0), i1 = Math.min(W - 1, eI + Rt - tx0);
  for (j = j0; j <= j1; j++) {
    var dj = j + ty0 - eJ, row = j * W, lrow = (dj + Rt) * S + Rt, dj2 = dj * dj;
    for (i = i0; i <= i1; i++) {
      var di = i + tx0 - eI, d2 = di * di + dj2;
      if (d2 > Rt2) continue;
      var ix = LUT[lrow + di];
      if (d2 <= 2) { V[row + i] = 1; continue; }
      if (d2 > L2[ix]) continue;
      // بعيدًا: يلزم ثلاثة أشعة متجاورة، فلا تظهر شقوق رفيعة كالخيط عبر زوايا النوافذ
      if (d2 > near2 && (d2 > L2[ix ? ix - 1 : N1] || d2 > L2[ix < N1 ? ix + 1 : 0])) continue;
      V[row + i] = 1;
    }
  }
  // فتح شكلي 2×2: لا يبقى مرئيًا إلا بكسل ضمن مربع 2×2 مرئي كله، فيزول الخيط بعرض بكسل (نظرة مائلة عبر باب)
  //   والنقاط المنفردة، ولا تتآكل حواف المساحات العريضة
  var DEL = [];
  for (j = Math.max(1, j0); j <= Math.min(H - 2, j1); j++) for (i = Math.max(1, i0), k = j * W + i; i <= Math.min(W - 2, i1); i++, k++) {
    if (!V[k]) continue;
    var va = V[k - 1], vb = V[k + 1], vu = V[k - W], vd = V[k + W];
    if ((vu && ((va && V[k - W - 1]) || (vb && V[k - W + 1]))) || (vd && ((va && V[k + W - 1]) || (vb && V[k + W + 1])))) continue;
    var ddi = i + tx0 - eI, ddj = j + ty0 - eJ; if (ddi * ddi + ddj * ddj > 2) DEL.push(k);
  }
  for (i = 0; i < DEL.length; i++) V[DEL[i]] = 0;
  // (3) الأشياء القائمة
  fovReveals();
  // (4) الصورة النهائية: 0 مرئي، 255 أسود (والتلاشي نقاط متفرقة)
  var Aa = FOV.A, r0 = FOV.r0, r1 = FOV.r1, ex = FOV.x, ey = FOV.y, r02 = r0 * r0, r12 = r1 * r1;
  Aa.fill(255, 0, n);
  for (j = j0; j <= j1; j++) {
    var gy = j + ty0, wy = (gy + 0.5) * T - ey, row2 = j * W, wy2 = wy * wy;
    for (i = i0; i <= i1; i++) {
      k = row2 + i; if (!V[k] && !Rv[k]) continue;
      var gx = i + tx0, wx = (gx + 0.5) * T - ex, dd = wx * wx + wy2;
      if (dd <= r02) { Aa[k] = 0; continue; }
      if (dd >= r12) continue;
      var d = Math.sqrt(dd);
      var q = (d - r0) / (r1 - r0); q = q * q * (3 - 2 * q);
      if (q * 16 < FOV_BAYER[(gx & 3) + ((gy & 3) << 2)] + 0.5) Aa[k] = 0;
    }
  }
  FOV.dkey = "";
}
// كشف عمود عمود: كل عمود من [x0, x1) تُرى قاعدته (صفوف by0..by1) يُكشف من yTop إلى yBot
//   smp: دالة (x, y) تقول هل في هذا البكسل شيء من رسم الشيء نفسه، فلا تنكشف الأرض المظللة حوله
function fovCols(x0, x1, yTop, yBot, by0, by1, all, smp) {
  var T = FOV.T, W = FOV.W, H = FOV.H, V = FOV.V, R = FOV.R, tx0 = FOV.tx0, ty0 = FOV.ty0;
  var c0 = Math.max(0, Math.floor(x0 / T) - FOV.tx0), c1 = Math.min(W - 1, Math.ceil(x1 / T) - 1 - FOV.tx0);
  var b0 = Math.max(0, Math.floor(by0 / T) - FOV.ty0), b1 = Math.min(H - 1, Math.ceil(by1 / T) - 1 - FOV.ty0);
  var t0 = Math.max(0, Math.floor(yTop / T) - FOV.ty0), t1 = Math.min(H - 1, Math.ceil(yBot / T) - 1 - FOV.ty0), i, j, any = false;
  if (c1 < c0 || t1 < t0) return false;
  if (all) { // يظهر كله إن رُئيت أي نقطة من قاعدته (الشجرة)
    var seen = false;
    for (j = b0; j <= b1 && !seen; j++) for (i = c0; i <= c1; i++) if (V[j * W + i]) { seen = true; break; }
    if (!seen) return false;
    for (j = t0; j <= t1; j++) for (i = c0; i <= c1; i++) if (!R[j * W + i] && (!smp || smp((i + tx0 + 0.5) * T, (j + ty0 + 0.5) * T))) R[j * W + i] = 1;
    return true;
  }
  for (i = c0; i <= c1; i++) {
    var vis = false;
    for (j = b0; j <= b1; j++) if (V[j * W + i]) { vis = true; break; }
    if (!vis) continue;
    any = true;
    for (j = t0; j <= t1; j++) if (!R[j * W + i] && (!smp || smp((i + tx0 + 0.5) * T, (j + ty0 + 0.5) * T))) R[j * W + i] = 1;
  }
  return any;
}
// شفافية الصورة (تُقرأ مرة وتُحفظ) لكشف رسم الشيء نفسه بكسلًا بكسلًا
var FOVA = typeof WeakMap != "undefined" ? new WeakMap() : null;
function fovAlpha(img) {
  if (!FOVA || !img || !img.width) return null;
  var e = FOVA.get(img); if (e && e.w == img.width && e.h == img.height && e.v === img._fvv) return e.a ? e : null;
  e = { w: img.width, h: img.height, a: null, v: img._fvv };
  try {
    var c = mk(e.w, e.h), g = c.getContext("2d"); g.drawImage(img, 0, 0);
    var d = g.getImageData(0, 0, e.w, e.h).data, a = new Uint8Array(e.w * e.h);
    for (var i = 0; i < a.length; i++) a[i] = d[i * 4 + 3];
    e.a = a;
  } catch (x) {}
  FOVA.set(img, e); return e.a ? e : null;
}
// دالة كشف لصورة مرسومة في المستطيل (dx,dy,dw,dh) من جزئها (sx,sy,sw,sh): تسع عينات داخل البكسل
function fovImgSmp(img, dx, dy, dw, dh, sx, sy, sw, sh) {
  var e = fovAlpha(img); if (!e) return null;
  if (sw == null) { sx = 0; sy = 0; sw = e.w; sh = e.h; }
  var kx = sw / dw, ky = sh / dh, a = e.a, w = e.w, h = e.h, o = FOV.T * 0.4;
  var OF = [0, 0, -o, -o, o, -o, -o, o, o, o, 0, -o, 0, o, -o, 0, o, 0]; // المركز أولًا (أغلب البكسلات تُحسم به)
  return function (x, y) {
    for (var q = 0; q < 18; q += 2) {
      var px = Math.floor(sx + (x + OF[q] - dx) * kx), py = Math.floor(sy + (y + OF[q + 1] - dy) * ky);
      if (px >= 0 && py >= 0 && px < w && py < h && px < sx + sw && py < sy + sh && a[py * w + px] > 40) return true;
    }
    return false;
  };
}
// هل رُئيت الأرض الملاصقة لخلية (حلقة بكسل حولها)؟
//   inB: داخل البيت المفتوح لا يُحسب إلا ما يُرى من داخله (جدار جناح آخر يُرى من النافذة من الخارج يبقى مظلمًا)
function fovRing(c, r, inB) {
  var T = FOV.T, n = CS / T, W = FOV.W, H = FOV.H, V = FOV.V, x0 = c * n - FOV.tx0 - 1, y0 = r * n - FOV.ty0 - 1, x1 = x0 + n + 1, y1 = y0 + n + 1, i, j;
  function ok(a, b) {
    if (a < 0 || b < 0 || a >= W || b >= H || !V[b * W + a]) return false;
    if (!inB) return true;
    var B = FOV.B, cc = Math.floor((a + FOV.tx0) * T / CS) - B.c, rr = Math.floor((b + FOV.ty0) * T / CS) - B.r;
    return cc >= 0 && rr >= 0 && cc < B.w && rr < B.h && B.maps[FOV.f][rr].charAt(cc) != " ";
  }
  for (i = x0; i <= x1; i++) if (ok(i, y0) || ok(i, y1)) return true;
  for (j = y0 + 1; j < y1; j++) if (ok(x0, j) || ok(x1, j)) return true;
  return false;
}
function fovRevRect(x0, y0, x1, y1, smp) {
  var T = FOV.T, W = FOV.W, H = FOV.H, R = FOV.R;
  var c0 = Math.max(0, Math.floor(x0 / T) - FOV.tx0), c1 = Math.min(W - 1, Math.ceil(x1 / T) - 1 - FOV.tx0), r0 = Math.max(0, Math.floor(y0 / T) - FOV.ty0), r1 = Math.min(H - 1, Math.ceil(y1 / T) - 1 - FOV.ty0);
  for (var j = r0; j <= r1; j++) for (var i = c0; i <= c1; i++) if (!R[j * W + i] && (!smp || smp((i + FOV.tx0 + 0.5) * T, (j + FOV.ty0 + 0.5) * T))) R[j * W + i] = 1;
}
function fovReveals() {
  var T = FOV.T, ex = FOV.x, ey = FOV.y, RR = FOV.r1 + 30, B = FOV.B, WH2 = WALLH * AR, c, r;
  var X0 = Math.max(FOV.tx0 * T, ex - RR), X1 = Math.min((FOV.tx0 + FOV.W) * T, ex + RR), Y0 = Math.max(FOV.ty0 * T, ey - RR), Y1 = Math.min((FOV.ty0 + FOV.H) * T + 40, ey + RR + 40);
  FOV.hitB = {};
  // جدران البيت المفتوح ونوافذه وأبوابه: الخلية تظهر (بوجهها المرتفع) إن رُئيت الأرض حولها
  if (B) {
    for (r = B.r; r < B.r + B.h; r++) for (c = B.c; c < B.c + B.w; c++) {
      if (!fovTall(c, r) || c * CS > X1 || (c + 1) * CS < X0 || r * CS > Y1 + WH2 || (r + 1) * CS < Y0) continue;
      if (fovRing(c, r, true)) fovRevRect(c * CS, r * CS - WH2, (c + 1) * CS, (r + 1) * CS);
    }
  }
  // البيوت من الخارج: عمود العمود الذي يُرى طرفه (حسب الزاوية)
  BD.forEach(function (b, bi) {
    if (b === B || b.x > X1 + 30 || b.x + b.pw < X0 - 30 || b.y > Y1 + 30 || b.y + b.ph < Y0 - 60) return;
    var cols = exLayout(b).cols, cmin = -1, cmax = -1, cc, smp;
    for (cc = 0; cc < b.w; cc++) if (cols[cc][0] >= 0) { if (cmin < 0) cmin = cc; cmax = cc; }
    for (cc = 0; cc < b.w; cc++) {
      var q = cols[cc]; if (q[0] < 0) continue;
      var seen = false;
      for (var rr = q[0]; rr <= q[1] && !seen; rr++) if (exBuilt(b, cc, rr) && fovRing(b.c + cc, b.r + rr)) seen = true;
      if (!seen) continue;
      FOV.hitB[bi] = 1;
      var xa = b.x + cc * CS - (cc == cmin ? EXPX * EXK : 0), xb = b.x + (cc + 1) * CS + (cc == cmax ? EXPX * EXK : 0);
      if (smp === undefined) { var exi = getExt(b); smp = fovImgSmp(exi, b.x - EXPX * EXK, b.y - EXPT * EXK, exi.width * EXK, exi.height * EXK); }
      fovRevRect(xa, b.y + q[0] * CS - EXPT * EXK, xb, b.y + (q[1] + 1) * CS + EXPB * EXK, smp);
    }
  });
  // الأشجار: تظهر كلها إن رُئي جذعها
  TREEL.forEach(function (t) {
    if (t.x < X0 - 100 || t.x > X1 + 100 || t.y < Y0 - 10 || t.y > Y1 + 160) return;
    t._fvc = FOV.gen;
    var sn;
    if (t.ex == "بيت شجرة") sn = fovCols(t.x - 70, t.x + 70, t.y - 150, t.y + 20, t.y - 4, t.y + 8, true);
    else {
      var s = TSH[t.sh], ta = treeAtlas(treeState(t), 0), tx = t.x - s.ax * TPX, ty = t.y + TBY - s.h * TPX;
      sn = fovCols(tx, tx + t.W, ty, t.y + 6, t.y - 2, t.y + 6, true, treeImgOK(ta) ? fovImgSmp(ta, tx, ty, t.W, t.H, s.x, s.y, s.w, s.h) : null);
    }
    if (sn) t._fvg = FOV.gen;
  });
  // الأغراض الخارجية والمجسمات
  OBJS.forEach(function (o) {
    if (o.x < X0 - 40 || o.x > X1 + 40 || o.y < Y0 - 10 || o.y > Y1 + 60) return;
    o._fvc = FOV.gen;
    var im = objSetImg(o, o.it.img); if (!im || o.it.flat) { o._fvg = FOV.gen; return; } // المسطح على الأرض يكفيه القناع
    var q = objRect(o, im); if (fovCols(q.x, q.x + q.w, q.y, q.y + q.h, o.y - 3, o.y + 2, false, fovImgSmp(im, q.x, q.y, q.w, q.h))) o._fvg = FOV.gen;
  });
  if (typeof PROPS != "undefined") PROPS.forEach(function (pr) {
    if (pr.x1 < X0 || pr.x0 > X1 || pr.y1 < Y0 || pr.y0 > Y1 + 20) return;
    pr._fvc = FOV.gen;
    var pc = null; try { pc = pr.name == "laundry" ? laundryCanvas(pr) : propCanvas(pr.name, season, pr.L); } catch (e) {}
    if (fovCols(pr.x0, pr.x1, pr.y0 - 4, pr.by + 2, pr.by - 4, pr.by + 2, false, pc ? fovImgSmp(pc, pr.x - PPX, pr.y - PPX, pc.width * PPX, pc.height * PPX) : null)) pr._fvg = FOV.gen;
  });
  // الأثاث: عمود العمود حسب رؤية أرضه. وما لا تُرى أرضه لا يُرسم أصلًا (فلا يطل التلفاز من فوق جدار الحمام)
  //   وأغراض الجدار تُرى إن رُئيت أرض الغرفة أمامها (لا من الغرفة التي خلف الجدار)
  if (typeof FU != "undefined" && typeof fuShown == "function") FU.forEach(function (o) {
    try {
      if (!fuShown(o)) return;
      if (!o.pad) return;
      var bx = fuBX(o), by = fuBY(o), x = bx + o.x - o.pad[0], y = by + o.y - o.H - o.pad[2], w = o.w + o.pad[0] + o.pad[1], h = o.d + o.H + o.pad[2];
      if (x > X1 || x + w < X0 || y > Y1 || y + h < Y0) return;
      o._fvc = FOV.gen;
      // رسم القطعة نفسها (من آخر رسم لها) بدل مستطيلها، فلا ينكشف ما خلفها
      var fuSmp = o._sp && o._sp.length && typeof fuOpaqueAt == "function" && performance.now() - (o._spT || 0) < 2500 ? function (px, py) { return fuOpaqueAt(o, px, py, T * 0.4); } : null;
      var ax = bx + o.x, ay = by + o.y, sn, wd = { N: [0, 1], S: [0, -1], W: [1, 0], E: [-1, 0] }[o.wall];
      if (wd) sn = fovWallFront(BID[o.b], o.f, ax + o.w / 2, o.wall == "N" ? by + Math.floor(o.sy || 10) - CS / 2 : ay + o.d / 2, wd[0], wd[1], o.wall == "N" || o.wall == "S" ? o.w : o.d);
      else if (o.kind == "ceil" || o.flat || o.H <= 1) sn = fovAnyV(ax - 1, ay - 1, ax + o.w + 1, ay + o.d + 1); // المسطح يكفيه أن تُرى أرضه، ولا يُكشف به شيء
      else sn = fovCols(x, x + w, y, y + h, ay - 1, ay + o.d + 2, false, fuSmp);
      if (!sn) return;
      o._fvg = FOV.gen;
      if (o.wall || o.kind == "ceil") fovRevRect(x, y, x + w, y + h, fuSmp);
    } catch (e) {}
  });
}
// هل النقطة مرئية؟ (أرض مرئية أو شيء قائم ظاهر)
//   nb: نصف قطر البحث بالبكسل · withR: يحسب الأشياء القائمة الظاهرة أيضًا (للأسماء)، لا للشخصيات
function fovSee(x, y, nb, withR) {
  if (!FOV.on || !FOV.V) return true;
  var T = FOV.T, i = Math.floor(x / T) - FOV.tx0, j = Math.floor(y / T) - FOV.ty0, W = FOV.W, H = FOV.H, k = nb || 0, a, b;
  for (b = j - k; b <= j + k; b++) for (a = i - k; a <= i + k; a++) if (a >= 0 && b >= 0 && a < W && b < H && (FOV.V[b * W + a] || (withR && FOV.R[b * W + a]))) return true;
  return false;
}
// هل رُئي أي بكسل أرض داخل المستطيل؟
function fovAnyV(x0, y0, x1, y1, withR) {
  if (!FOV.on || !FOV.V) return true;
  var T = FOV.T, W = FOV.W, H = FOV.H, V = withR ? FOV.A : FOV.V, z = withR ? 0 : 1;
  var c0 = Math.max(0, Math.floor(x0 / T) - FOV.tx0), c1 = Math.min(W - 1, Math.ceil(x1 / T) - 1 - FOV.tx0), r0 = Math.max(0, Math.floor(y0 / T) - FOV.ty0), r1 = Math.min(H - 1, Math.ceil(y1 / T) - 1 - FOV.ty0);
  for (var j = r0; j <= r1; j++) for (var i = c0; i <= c1; i++) if (!V[j * W + i] == !z) return true;
  return false;
}
// غرض على الجدار: يُرى إن رُئيت أرض الغرفة التي يواجهها (أول خلية غير جدار باتجاهه)، لا الغرفة التي خلف الجدار
function fovWallFront(b, f, x, y, dx, dy, len) {
  var M = b.maps[f], c = Math.floor((x - b.x) / CS), r = Math.floor((y - b.y) / CS), n = 0, ch;
  function wallish(cc, rr) { var q = rr >= 0 && rr < b.h ? M[rr].charAt(cc) : " "; return q == "#" || q == "f" || q == "w" || q == "d" || q == "D"; }
  while (n++ < 4 && wallish(c, r)) { c += dx; r += dy; }
  ch = r >= 0 && r < b.h ? M[r].charAt(c) : " ";
  if (ch == " " || ch == "") return false;
  var h = len / 2 + 2, cx = b.x + (c + 0.5) * CS, cy = b.y + (r + 0.5) * CS;
  return dx ? fovAnyV(cx - 5, y - h, cx + 5, y + h) : fovAnyV(x - h, cy - 5, x + h, cy + 5);
}
// هل يُرسم الشيء القائم؟ (رُئيت قاعدته في آخر حساب)
//   (ما لم يُفحص — حافة الدرج، الأسلاك، ما خارج المدى — يُرسم كما هو ويغطيه القناع)
function fovShow(o) { return !FOV.on || o._fvc !== FOV.gen || o._fvg === FOV.gen; }
function fovBldSeen(b) { return !FOV.on || !!FOV.hitB[BD.indexOf(b)]; }
// قبل الرسم: يحسب الرؤية ويقص مستطيل الرسم على المدى
function fovBegin(V, s) {
  FOV.on = fovEnabled();
  if (!FOV.on) return V;
  FOV.vr = V.slice();
  fovCompute(s);
  var R = FOV.r1 + 40;
  return [Math.max(V[0], FOV.x - R), Math.max(V[1], FOV.y - R - 40), Math.min(V[2], FOV.x + R), Math.min(V[3], FOV.y + R + 60)];
}
// بعد رسم العالم: القناع البكسلي فوق كل شيء (الشخصيات المرئية تظهر كاملة فوقه)
function fovDraw(s) {
  if (!FOV.on || !FOV.A) return;
  var W = FOV.W, H = FOV.H, T = FOV.T, n = W * H, i, j;
  // الشخصيات المرئية (تتحرك كل إطار): تُكشف فوق القناع الثابت
  var L = [], dk = "";
  ents.forEach(function (e) {
    if (e !== player && !fovSee(e.x, e.y - 2, 1)) return;
    var u = PPX * (e.hk || 1) * CHW / CHP.W, q = e._bf, fl = e.act == "lie" || e.act == "bed", x0, y0, x1, y1, sm = null;
    if (!q || !q.width || fl) { x0 = e.x - CHAX * PPX; y0 = e.y - CHAY * PPX; x1 = x0 + CHW * PPX; y1 = y0 + CHH * PPX; } else { x0 = e.x + (q._x - CHP.AX) * u; y0 = e.y + (q._y - CHP.AY) * u; x1 = x0 + q.width * u; y1 = y0 + q.height * u; }
    // رسم الشخص نفسه لا مستطيله (فلا تنكشف الأرض المظلمة حوله)
    try { if (!fl && q && q.width) sm = fovImgSmp(q, x0, y0, x1 - x0, y1 - y0); } catch (x) {}
    L.push([x0, y0, x1, y1, sm]); dk += Math.round(x0 / T) + "," + Math.round(y0 / T) + (q && q._k || "") + ";";
  });
  dk += FOV.key + FOV.t;
  if (!FOV.cv) FOV.cv = mk(W, H);
  var cv = FOV.cv;
  if (dk !== FOV.dkey) {
    FOV.dkey = dk;
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    var g = cv.getContext("2d"), id = FOV.img && FOV.img.width == W && FOV.img.height == H ? FOV.img : (FOV.img = g.createImageData(W, H)), D32 = new Uint32Array(id.data.buffer), A = FOV.A;
    for (i = 0; i < n; i++) D32[i] = A[i] ? 0xff000000 : 0;
    var r0 = FOV.r0, r1 = FOV.r1, ex = FOV.x, ey = FOV.y;
    L.forEach(function (q) {
      var c0 = Math.max(0, Math.floor(q[0] / T) - FOV.tx0), c1 = Math.min(W - 1, Math.ceil(q[2] / T) - 1 - FOV.tx0), a0 = Math.max(0, Math.floor(q[1] / T) - FOV.ty0), a1 = Math.min(H - 1, Math.ceil(q[3] / T) - 1 - FOV.ty0);
      for (j = a0; j <= a1; j++) for (i = c0; i <= c1; i++) {
        var gx = i + FOV.tx0, gy = j + FOV.ty0, wx = (gx + 0.5) * T - ex, wy = (gy + 0.5) * T - ey, d = Math.sqrt(wx * wx + wy * wy);
        if (d >= r1 || (q[4] && !q[4]((gx + 0.5) * T, (gy + 0.5) * T))) continue;
        if (d > r0) { var t = (d - r0) / (r1 - r0); t = t * t * (3 - 2 * t); if (t * 16 >= FOV_BAYER[(gx & 3) + ((gy & 3) << 2)] + 0.5) continue; }
        D32[j * W + i] = 0;
      }
    });
    g.putImageData(id, 0, 0);
  }
  ctx.save();
  ctx.setTransform(dpr * s, 0, 0, dpr * s, dpr * (VW / 2 - cam.x * s), dpr * (VH / 2 - cam.y * s));
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; ctx.imageSmoothingEnabled = false;
  if (!OUTDN || !FOV.B) ctx.drawImage(cv, FOV.tx0 * T, FOV.ty0 * T, W * T, H * T);
  else { // دور علوي: قناع البيت مكانه، وقناع الخارج ينزل معه، وواجهة كل دور تحته تظهر حيث يظهر جدار دوره
    var X0 = FOV.tx0 * T, Y0 = FOV.ty0 * T, X1 = X0 + W * T, Y1 = Y0 + H * T, D = OUTDN, xc = X0;
    var part = function (a, b0, c, d, dy) { a = Math.max(a, X0); b0 = Math.max(b0, Y0); c = Math.min(c, X1); d = Math.min(d, Y1); if (c > a && d > b0) ctx.drawImage(cv, (a - X0) / T, (b0 - Y0) / T, (c - a) / T, (d - b0) / T, a, b0 + dy, c - a, d - b0); };
    bldRects(FOV.B, EXUW).forEach(function (r) {
      var xa = r[0], xb = r[0] + r[2], yb = r[1] + r[3];
      part(xc, Y0, xa, Y1, D); part(xa, Y0, xb, r[1] - D, D); part(xa, r[1], xb, yb, 0);
      for (var k = EXFL; k <= D; k += EXFL) part(xa, yb - EXFL, xb, yb, k);
      part(xa, yb, xb, Y1, D); xc = xb;
    });
    part(xc, Y0, X1, Y1, D);
  }
  ctx.restore();
}
// عناصر FU_DL التي مكانها خارج البيت (أعمدة وأسلاك، إنارة، سخان وخزان الفناء، حاوية القمامة، صحون الأسطح، حبل الغسيل)
function outItem(u) { return !!(u.out || u.elP || u.elS || u.elD || u.slamp || u.whT || u.wt || u.v9d || u.sjDmp || (u.wtBag && outIs(u.wtBag.x, u.wtBag.y)) || (u.sjCar && outIs(u.sjCar.x, u.sjCar.y))); }
// هل تغطي أرضية الدور الذي نراه الشاشة كلها؟ (المستطيل المعتم داخل لوح الأرضية يُحسب مرة لكل لوح)
// تُفحص على دفعات صغيرة، وإلى أن ينتهي الفحص تُرسم الأرض تحتها كالمعتاد
function floorSolid(F) {
  var v = F.__glv | 0, J = F.solidJ; if (F.solid && F.solidV === v) return F.solid;
  if (!J || J.v !== v) J = F.solidJ = { v: v, y: 0, bad: [] };
  var W = F.width, H = F.height, k = 64, x, t0 = performance.now(), g = F.getContext("2d");
  while (J.y < H && performance.now() - t0 < 3) { var y = J.y, h = Math.min(k, H - y), d = g.getImageData(0, y, W, h).data; J.y += k; for (x = 0; x < W; x += k) { var ok = 1; for (var j = 0; j < h && ok; j++) for (var i = x, e = Math.min(W, x + k), o = (j * W + x) * 4 + 3; i < e; i++, o += 4) if (d[o] != 255) { ok = 0; break; } if (!ok) J.bad.push([x, y]); } }
  if (J.y < H) return null; F.solidV = v; F.solidJ = null; return (F.solid = J.bad);
}
function inCover(s, m) {
  var b = viewB(), F; if (!b || !inView(b) || showReds || !ctx.isGL) return false; F = getFloor(b, shownFloor(b, m)); if (!F || F.width < 2) return false;
  var x0 = b.x, y0 = b.y - WALLH * AR, w = b.pw, h = b.ph + WALLH * AR, hw = VW / 2 / s + 1, hh = VH / 2 / s + 1, kx = F.width / w, ky = F.height / h, a = (cam.x - hw - x0) * kx, c = (cam.y - hh - y0) * ky, e = (cam.x + hw - x0) * kx, f = (cam.y + hh - y0) * ky;
  if (a < 0 || c < 0 || e > F.width || f > F.height) return false;
  var B = floorSolid(F); return !!B && !B.some(function (q) { return q[0] < e && q[0] + 64 > a && q[1] < f && q[1] + 64 > c; });
}
// شرائح الشاشة (بالبكسل) التي لا تسترها أرضية الدور المكشوف. null: تُرسم الشاشة كلها (v217)
function coverGap(s, m) {
  var b = viewB(), F; if (!b || !inView(b) || showReds || !ctx.isGL) return null; F = getFloor(b, shownFloor(b, m)); if (!F || F.width < 2) return null;
  var W = cv.width, H = cv.height, k = dpr * s, w = b.pw, h = b.ph + WALLH * AR, ox = dpr * (VW / 2 - cam.x * s) + b.x * k, oy = dpr * (VH / 2 - cam.y * s) + (b.y - WALLH * AR) * k, kx = F.width / w / k, ky = F.height / h / k;
  var Q = floorSolid(F); if (!Q) return null; var L = Math.max(0, ox), T = Math.max(0, oy), R = Math.min(W, ox + w * k), D = Math.min(H, oy + h * k), i, n = 0;
  for (i = 0; i < Q.length; i++) { // خانة شفافة: يُقص من المستطيل أصغر جانب يخرجها
    var x0 = Q[i][0] / kx + ox, y0 = Q[i][1] / ky + oy, x1 = (Q[i][0] + 64) / kx + ox, y1 = (Q[i][1] + 64) / ky + oy; if (x0 >= R || x1 <= L || y0 >= D || y1 <= T) continue;
    var a = [(x1 - L) * (D - T), (R - x0) * (D - T), (y1 - T) * (R - L), (D - y0) * (R - L)], j = a.indexOf(Math.min(a[0], a[1], a[2], a[3])); if (j == 0) L = x1; else if (j == 1) R = x0; else if (j == 2) T = y1; else D = y0; if (L >= R || T >= D) return null;
  }
  L = L <= 0 ? 0 : Math.ceil(L) + 1; T = T <= 0 ? 0 : Math.ceil(T) + 1; R = R >= W ? W : Math.floor(R) - 1; D = D >= H ? H : Math.floor(D) - 1; if ((R - L) * (D - T) < W * H * 0.3 || R <= L || D <= T) return null;
  var o = []; if (T > 0) o.push([0, 0, W, T]); if (D < H) o.push([0, D, W, H - D]); if (L > 0) o.push([0, T, L, D - T]); if (R < W) o.push([R, T, W - R, D - T]); return o;
}
function inGap(P, fn) { // الرسم نفسه، مقصوصًا على كل شريحة. القص ببكسلات الشاشة الكاملة فلا يتراكب شريطان
  if (!P) return fn(); P.forEach(function (q) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.beginPath(); ctx.rect(q[0], q[1], q[2], q[3]); ctx.clip(); worldT(); try { fn(); } finally { ctx.restore(); } });
}
function nearStair() { // خانة درج على بعد ثلاث خانات من اللاعب
  var b = player && bAt(player.x, player.y), R = b && b.maps && b.maps[player.floor || 0]; if (!R) return false; var c = Math.floor((player.x - b.x) / CS), r = Math.floor((player.y - b.y) / CS);
  for (var j = r - 3; j <= r + 3; j++) if (R[j] && R[j].slice(Math.max(0, c - 3), Math.max(0, c + 4)).indexOf("S") >= 0) return true; return false;
}
function draw() {
  if (ctx.tgt) ctx.tgt(nearStair()); dgMark(); var m = mode(), s = scale();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = "#1d2a22"; ctx.fillRect(0, 0, VW, VH);
  ctx.setTransform(dpr * s, 0, 0, dpr * s, dpr * (VW / 2 - cam.x * s), dpr * (VH / 2 - cam.y * s));
  ctx.imageSmoothingEnabled = (s * AR) < 1;
  var vx0 = cam.x - VW / 2 / s - 20, vy0 = cam.y - VH / 2 / s - 20, vx1 = cam.x + VW / 2 / s + 20, vy1 = cam.y + VH / 2 / s + 20;
  var OB = viewB(), OD = OUTDN = outDown(); vy0 -= OD; // ما خارج البيت ينزل OD (يُرسم داخل outCam)
  var VV = fovBegin([vx0, vy0, vx1, vy1], s); vx0 = VV[0]; vy0 = VV[1]; vx1 = VV[2]; vy1 = VV[3]; // ما خارج مدى النظر لا يُرسم
  if (vx1 <= vx0 || vy1 <= vy0) { vx1 = vx0 + 1; vy1 = vy0 + 1; }
  // طبقة تغطي مستطيلًا من العالم يبدأ عند (ox, oy) وكل بكسل فيها = AR وحدة
  function layer(img, ox, oy) {
    var x0 = Math.max(ox, Math.floor(vx0 / AR) * AR), y0 = Math.max(oy, Math.floor(vy0 / AR) * AR);
    var x1 = Math.min(ox + img.width * AR, Math.ceil(vx1 / AR) * AR), y1 = Math.min(oy + img.height * AR, Math.ceil(vy1 / AR) * AR);
    if (x1 > x0 && y1 > y0) ctx.drawImage(img, (x0 - ox) / AR, (y0 - oy) / AR, (x1 - x0) / AR, (y1 - y0) / AR, x0, y0, x1 - x0, y1 - y0);
  }
  if (!inCover(s, m)) inGap(coverGap(s, m), function () { outCam(function () { // أرض المدينة كلها تحت أرضية الدور: لا تُرسم إن غطّت الشاشة
    drawGrass(vx0, vy0, vx1, vy1, s);
    layer(getBack(), -MX, -MYT);
    drawRiver(vx0, vy0, vx1, vy1, s);
    drawStreets(vx0, vy0, vx1, vy1, s);
    layer(OVER, 0, 0);
    drawWxGround(s, vx0, vy0, vx1, vy1);
  }); });
  dgMark("الأرض");
  var vb = BD.filter(function (b) { return b.x < vx1 && b.x + b.pw > vx0 && b.y - EXUW < vy1 && b.y + b.ph > vy0; });
  var vt = TREEL.filter(function (t) { return t.x > vx0 - 100 && t.x < vx1 + 100 && t.y > vy0 - 10 && t.y < vy1 + 160; });
  var ve = ents.filter(function (e) { return visible(e, m); });
  outCam(function () { drawGroundObjs(vt, vx0, vy0, vx1, vy1); });
  var vo = OBJS.filter(function (o) { return o.x > vx0 - 100 && o.x < vx1 + 100 && o.y > vy0 - 10 && o.y < vy1 + 60; });
  
  var dl = [], shCol = "rgba(0,0,0," + (0.28 * (1 - 0.75 * wxOC()) * (1 - 0.6 * wxIs("fog"))).toFixed(3) + ")";
  // البيت من برا: كل مجموعة أعمدة (جزء من شكل البيت) لها عمقها الخاص، عشان اللي واقف بزاوية فاضية من مستطيل البيت
  // يبان قدام الجزء اللي وراه بدل ما يختفي البيت كله
  vb.forEach(function (b) {
    var G = exLayout(b).groups;
    if (inView(b) || onOpenRoof(b)) SEE_F["xb" + b.id] = 1; // لا يبقى ما على السطح شفافًا بقيمة وقفت عندها يوم كان ستيفن خلف المبنى
    if (inView(b)) {
      dl.push({ y: -1e9, b: b }); dl.push({ y: b.y + b.ph + 0.01, b: b, rest: OD ? 2 : 1 });
      if (!OD && exFenced(b)) dl.push({ y: -1e9 + 1, b: b, rest: 4 }); // السور نفسه كما هو من برا
      if (OD) exLayout(b).segs.forEach(function (sg) { dl.push({ y: b.y + (sg.bot + 1) * CS, b: b, sg: sg }); }); // واجهات الأدوار التي تحته
      return;
    }
    // ستيفن خلف البيت: البيت كله يشف بنسبة الأثاث نفسها (WALL_SEE)
    var xr = bldRects(b, EXUW), ya = onOpenRoof(b) ? 1 : seeA("xb" + b.id, xr.some(function (q) { return seeBehind(q[0], q[1], q[2], q[3], q[1] + q[3]); }));
    var y0 = 1e9; G.forEach(function (g) { y0 = Math.min(y0, b.y + (g.bot + 1) * CS); dl.push({ y: b.y + (g.bot + 1) * CS, b: b, g: g, a: ya }); });
    dl.push({ y: y0 - 0.02, b: b, shd: 1 }); dl.push({ y: b.y + b.ph + 0.01, b: b, rest: 3, a: ya });
  });
  vt.forEach(function (t) { dl.push({ y: treeDepth(t), t: t }); });
  vo.forEach(function (o) { dl.push({ y: o.b && onOpenRoof(o.b) ? roofY(o.b, o.y) : o.y - (o.dz || 0), o: o }); });
  if (typeof PROPS != "undefined") PROPS.forEach(function (pr) { if (pr.x1 > vx0 && pr.x0 < vx1 && pr.y1 > vy0 && pr.y0 < vy1 + 20) dl.push({ y: pr.by, p: pr }); });
  ve.forEach(function (e) {
    var rb = bAt(e.x, e.y), up = rb && onOpenRoof(rb); // اللي على السطح يُرسم فوق المبنى
    dl.push({ y: up ? roofY(rb, e.y) : (e.seat ? e.seat.pr.by + 0.1 : e.y), e: e });
  });
  if (FU_DL) FU_DL(dl);
  // الجدران داخل البيت المفتوح: تنرسم مرة ثانية فوق اللي وراها بشفافية (تختفي 75%) عشان تبان الشخصيات والأثاث خلفها
  var tNow = performance.now(); SEE_T = Math.min(0.1, (tNow - (draw.lt || tNow)) / 1000); draw.lt = tNow;
  vb.forEach(function (b) {
    if (!inView(b)) return;
    var f = shownFloor(b, m), P = wallPieces(b, f), beh = [], i, pyF = player ? (player.seat ? player.seat.pr.by : player.y) : 0;
    for (i = 0; i < P.length; i++) {
      var q = P[i], wx0 = b.x + q.c0 * CS, wy0 = b.y + q.r * CS - WALLH * AR, dy = b.y + (q.r + 1) * CS - 0.05;
      if (!q.V && pyF < b.y + (q.D ? q.r + 1 : q.r) * CS + 0.5 && seeBehind(wx0 + 1, wy0, (q.c1 - q.c0 + 1) * CS - 2, (AP + WALLH) * AR, dy)) beh[q.g] = 1; // بس لو رجوله ورا الجدار فعلًا
    }
    P.forEach(function (q) { if (q.V && capUnder(b, q) || q.L && q.nb.some(function (g9) { return g9 != null && beh[g9]; })) beh[q.g] = 1; }); // العتبة تختفي مع جدارها
    var al = [];
    for (i = 0; i < P.ng; i++) al[i] = seeA("w" + b.id + ":" + f + ":" + i, !!beh[i], WALL_SEE_W);
    for (i = 0; i < P.length; i++) { var q2 = P[i]; dl.push({ y: b.y + ((q2.r1 || q2.r) + 1) * CS - (q2.D ? 0.03 : 0.05), wr: [b, f, q2.r, q2.c0, q2.c1, al[q2.g], q2.D && !q2.L ? 1 : 0, q2.L ? q2 : null] }); }
   doorsDL(b, f, dl);
  });
  // السطح: باب غرفة الدرج يُرسم حيًا فوق المبنى، وإذا كان ستيفن داخلها تنفتح الغرفة وحدها
  vb.forEach(function (b) {
    if (!onOpenRoof(b)) return;
    var H = roofHut(b), f = b.fl - 1; if (!H) return;
    if (!inRoofHut(b)) { // من برّا: الغرفة كتلة واحدة، وتشف بنسبة البيوت نفسها لو ستيفن خلفها
      var hx = b.x + H[0] * CS, hb = b.y + (H[1] + H[3]) * CS;
      dl.push({ y: roofY(b, hb), hutX: b, a: seeA("hutx" + b.id, seeBehind(hx, b.y + H[1] * CS - WALLH * AR, H[2] * CS, H[3] * CS + WALLH * AR, hb)
        || roofDoors(b).some(function (d) { return seeBehind(hx + H[2] * CS, b.y + d.r * CS - HUTH * EXK, 5, d.n * CS, hb); })) }); // وتحت مظلة الباب أيضًا
      return;
    }
    dl.push({ y: roofY(b, 0), hut: b });
    roofDoors(b).forEach(function (d) { dl.push({ y: roofY(b, b.y + (d.r + d.n) * CS - 0.04), dr: d }); });
    var P = wallPieces(b, f).filter(function (q) { return q.r >= H[1] && q.r < H[1] + H[3] && q.c0 < H[0] + H[2]; }), beh = {};
    P.forEach(function (q) { // الجدار ظاهر دائمًا، ويختفي فقط لو ستيفن خلفه فعلًا (قاعدة باقي الغرف نفسها)
      if (!q.V && player.y < b.y + q.r * CS + 0.5 && seeBehind(b.x + q.c0 * CS + 1, b.y + q.r * CS - WALLH * AR, (q.c1 - q.c0 + 1) * CS - 2, (AP + WALLH) * AR, b.y + (q.r + 1) * CS - 0.05)) beh[q.g] = 1;
    });
    P.forEach(function (q) { if (q.V && capUnder(b, q) || q.L && q.nb.some(function (g9) { return g9 != null && beh[g9]; })) beh[q.g] = 1; });
    var al = {};
    P.forEach(function (q) {
      if (al[q.g] == null) al[q.g] = seeA("hut" + b.id + ":" + q.g, !!beh[q.g], WALL_SEE_W);
      dl.push({ y: roofY(b, b.y + ((q.r1 || q.r) + 1) * CS - (q.L ? 0.03 : 0.05)), wr: [b, f, q.r, q.c0, q.c1, al[q.g], 0, q.L ? q : null], hutS: q.r == H[1] + H[3] - 1 });
    });
  });
  if (OD) dl.forEach(function (d) { // الخارجي ينزل، وما خلف البيت منه يُرسم قبل الدور
    var x = null;
    if (d.t) x = d.t.x; else if (d.o) { if (d.o.b === OB) return; x = d.o.x; } else if (d.p) x = (d.p.x0 + d.p.x1) / 2;
    else if (d.e) { if (!outIs(d.e.x, d.e.y)) return; x = d.e.x; }
    else if (d.b) { if (d.b !== OB) d.out = 1; else if (d.rest) d.out = 1; if (!d.out || d.rest == 2) return; x = d.b.x + d.b.pw / 2; }
    else if (d.u) { if (!outItem(d.u)) return; if (d.u.out) x = BID[d.u.b].x + d.u.x + (d.u.w || 0) / 2; else { var uo = d.u.elP || d.u.slamp || d.u.wtBag || d.u.sjDmp || d.u.sjCar; x = uo ? uo.x : null; } }
    else return;
    d.out = 1;
    var tp = -1; exLayout(OB).groups.forEach(function (g) { if (x == null || (x > OB.x + g.c0 * CS - 3 && x < OB.x + (g.c1 + 1) * CS + 3)) tp = Math.max(tp, OB.y + g.top * CS); });
    if (d.y > -1e8 && d.y <= tp + 0.5) d.y -= 2e9;
  });
  dl.sort(function (a, b2) { return a.y - b2.y; });
  NIGHT.occ = dl.filter(function (d) { return d.wr || d.dr; }); // تُحجب بها أضواء الغرف في drawNight
  dl.forEach(function (d) { if (d.out) outCam(function () { item(d); }); else item(d); });
  function item(d) {
    if (d.u) { if (fovShow(d.u)) FU_DRAW(d.u); return; }
    if (d.wr) {
      var q = d.wr, wb = q[0], wim = getWalls(wb, q[1]), IRr = wim.width / (wb.w * AP);
      if (q[5] < 0.005) return;
      ctx.globalAlpha = q[5];
      if (q[7] && q[7].V) { doorCapV(wb, wim, IRr, q[7]); ctx.globalAlpha = 1; return; }
      if (q[7]) { // عتبة الباب
        var ql = q[7], lh = (AP + WALLH - DOORH) * IRr, lc;
        for (lc = ql.c0; lc <= ql.c1; lc++) ctx.drawImage(wim, ql.src * AP * IRr, ql.r * AP * IRr, AP * IRr, lh, wb.x + lc * CS, wb.y + ql.r * CS - WALLH * AR, CS, (AP + WALLH - DOORH) * AR);
        ctx.fillStyle = "rgba(30,18,8,0.4)"; ctx.fillRect(wb.x + ql.c0 * CS, wb.y + (ql.r + 1) * CS - DOORH * AR - 0.5, (ql.c1 - ql.c0 + 1) * CS, 0.5);
        ctx.globalAlpha = 1; return;
      }
      // الواجهة من الداخل = شريحة هذا الدور من لوح البيت الخارجي نفسه (نوافذ، ستائر، لافتات، مزاريب... كما هي من برا)
      var fr = q[1] < wb.nf, c = q[3], yb = wb.y + (q[2] + 1) * CS;
      while (c <= q[4]) {
        var c9 = c, fc = fr && exFront(wb, c, q[2]);
        while (c < q[4] && (fr && exFront(wb, c + 1, q[2])) == fc) c++;
        if (fc) {
          exStorey(wb, q[2], c9, c, q[1], yb);
          for (var c8 = c9; c8 <= c; c8++) { // سطح الجدار الجنوبي فوق الواجهة: السماكة نفسها التي لبقية الجدران
            var c7 = /[#w]/.test(wb.maps[q[1]][q[2]].charAt(c8)) ? c8 : capSrcH(wb, q[1], c8, q[2]);
            ctx.drawImage(wim, c7 * AP * IRr, q[2] * AP * IRr, AP * IRr, AP * IRr, wb.x + c8 * CS, wb.y + q[2] * CS - WALLH * AR, CS, CS);
          }
        }
        else ctx.drawImage(wim, c9 * AP * IRr, q[2] * AP * IRr, (c - c9 + 1) * AP * IRr, (AP + WALLH) * IRr, wb.x + c9 * CS, wb.y + q[2] * CS - WALLH * AR, (c - c9 + 1) * CS, (AP + WALLH) * AR);
        c++;
      }
      if (d.hutS && getExt(wb) && wb.hutCv) { // وجه غرفة الدرج الجنوبي: طوبها نفسه كما هو من برّا
        var hq = wb.hutCv, sx0 = q[3] * EP, sx1 = (q[4] + 1) * EP;
        ctx.drawImage(hq.c, sx0 - hq.x, hq.h - 3 - HUTH, sx1 - sx0, HUTH, wb.x + sx0 * EXK, yb - HUTH * EXK, (sx1 - sx0) * EXK, HUTH * EXK);
      }
      if (q[6]) drawExtDoor(wb, { c0: q[3], c1: q[4] });
      ctx.globalAlpha = 1; return;
    }
    if (d.hut) { // أرضية غرفة الدرج مكان سقفها
      var hb = d.hut, HR = roofHut(hb), him = getFloor(hb, hb.fl - 1), hk = him.width / (hb.w * AP);
      ctx.drawImage(him, HR[0] * AP * hk, (HR[1] * AP + WALLH) * hk, HR[2] * AP * hk, HR[3] * AP * hk, hb.x + HR[0] * CS, hb.y + HR[1] * CS, HR[2] * CS, HR[3] * CS);
      return;
    }
    if (d.hutX) { exHutDraw(d.hutX, d.a); return; }
    if (d.dr) { drawDoor1(d.dr); return; }
    if (d.e) { if (d.e === player || fovSee(d.e.x, d.e.y - 2, 1)) chDraw(d.e); return; }
    if (d.b) {
      var b = d.b;
      if (d.sg) { // دور علوي: واجهات ما تحته كما هي من برا (الشارع نازل OD)
        var sg = d.sg;
        for (var k = OD / EXFL - 1; k >= 0; k--) exStorey(b, sg.bot, sg.c0, sg.c1, k, b.y + (sg.bot + 1) * CS + OD - k * EXFL);
        outCam(function () { drawExtDoor(b, sg); }); return;
      }
      if (d.rest) { exRestDraw(b, d.a == null ? 1 : d.a, d.rest == 3 ? 0 : d.rest); return; } // كل شي برا أجزاء البيت بعمق آخر البيت
      if (inView(b)) { // البيت اللي فيه ستيفن (أو كل البيوت من الإعدادات): نشوف الدور من الداخل
        var f = shownFloor(b, m);
        ctx.drawImage(getFloor(b, f), b.x, b.y - WALLH * AR, b.pw, b.ph + WALLH * AR);
        if (showReds) { ctx.fillStyle = "rgba(255,30,30,0.6)"; b.wr[f].forEach(function (r) { ctx.fillRect(b.x + r[0], b.y + r[1], r[2], r[3]); }); }
        return;
      }
      // الظل لليسار ونازل شوي (الشمس من اليمين، مثل ظل الجرس النحاسي)؛ الغيوم والضباب يخففونه
      if (d.shd) { ctx.fillStyle = shCol; exLayout(b).groups.forEach(function (g) { ctx.fillRect(b.x + g.c0 * CS - 9, b.y + g.top * CS + 4, (g.c1 - g.c0 + 1) * CS, (g.bot - g.top + 1) * CS); }); return; }
      exGroupDraw(b, d.g, d.a); // جزء واحد من البيت (أعمدة g) بسقفه وواجهته وبابه
    } else if (d.o) { if (fovShow(d.o)) drawObj(d.o); }
    else if (d.p) { if (fovShow(d.p)) drawProp(d.p); }
    else {
      if (!fovShow(d.t)) return;
      var fade = vb.some(function (q) { return inView(q) && d.t.x > q.x - 30 && d.t.x < q.x + q.pw + 30 && d.t.y > q.y - 10 && d.t.y < q.y + q.ph + 80; });
      if (fade) ctx.globalAlpha = 0.3; drawTree(d.t); ctx.globalAlpha = 1;
    }
  }
  drawPlaced(m); dgMark("الأثاث والجدران");
  outCam(function () { dryClip(vb, vx0, vy0, vx1, vy1, function () { drawAtmos(s, vb, vx0, vy0, vx1, vy1); }); });
  if (zoom >= 7 && (typeof SET == "undefined" || SET.names !== false)) ve.forEach(function (e) {
    if (e.fuBed || (e !== player && !fovSee(e.x, e.y - 2, 1))) return; // اللي نايم بالسرير ما نغطيه باسمه، ولا اسم لمن لا يُرى
    var ty = e.y + outDY(e) + (NAME_DY ? NAME_DY(e) : 0) - (e.act == "lie" || e.act == "bed" ? 6 : (e.act == "sitf" ? 9 : 12)) * (e.hk || 1);
    ctx.font = "5px -apple-system"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineWidth = 1.2; ctx.strokeStyle = "#000"; ctx.strokeText(e.name, e.x, ty); ctx.fillStyle = "#fff"; ctx.fillText(e.name, e.x, ty);
  });
  outCam(function () { dryClip(vb, vx0, vy0, vx1, vy1, function () { drawWeather(s, vb, vx0, vy0, vx1, vy1); }); });
  outCam(function () { drawSky(s); });
  dgMark("الطقس"); outCam(function () { drawNight(s); }); dgMark("الليل والشروق");
  outCam(function () { drawFlash(); });
  fovDraw(s); dgMark("مجال الرؤية");
  // نصوص فوق الشاشة (واضحة)
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (showLabels) {
    ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
    if (zoom >= 2.2) {
      ctx.font = "bold 11px -apple-system"; ctx.lineWidth = 3;
      vb.forEach(function (b) {
        if (inView(b) || onOpenRoof(b) || !fovBldSeen(b) || !fovAnyV(b.x + b.pw / 2 - 30, b.y - 6, b.x + b.pw / 2 + 30, b.y + 2 * CS, true)) return; // الاسم فوق جزء ظاهر من البيت فقط
        var px = VW / 2 + (b.x + b.pw / 2 - cam.x) * s, py = VH / 2 + (b.y - EXUW + OD - cam.y) * s - 7;
        ctx.strokeStyle = "rgba(0,0,0,0.75)"; ctx.strokeText(b.n, px, py); ctx.fillStyle = "#fff"; ctx.fillText(b.n, px, py);
      });
    }
    if (vb.some(inView)) {
      ctx.font = "bold 10px -apple-system"; ctx.lineWidth = 3;
      vb.filter(inView).forEach(function (b) {
        var f = shownFloor(b, m);
        b.lv[f].forEach(function (l) {
          if (l.nl || l.w * CS * s < 70 || l.h * CS * s < 26) return;
          if (!fovAnyV(b.x + (l.x + l.w / 2) * CS - 12, b.y + (l.y + 0.6) * CS, b.x + (l.x + l.w / 2) * CS + 12, b.y + (l.y + 1.8) * CS)) return; // اسم الغرفة فوق أرض مرئية منها فقط
          var txt = leafLabel(l), px = VW / 2 + (b.x + (l.x + l.w / 2) * CS - cam.x) * s, py = VH / 2 + (b.y + (l.y + 1.2) * CS - cam.y) * s;
          ctx.strokeStyle = "rgba(0,0,0,0.7)"; ctx.strokeText(txt, px, py); ctx.fillStyle = "#fff"; ctx.fillText(txt, px, py);
        });
      });
    }
  }
  var ffl = forcedFl(), zs = zoom.toFixed(1) + "|" + m + "|" + ffl;
  if (zs !== lastZs) { lastZs = zs; flEl.innerHTML = (ffl != null ? "عرض الدور " + ["الأرضي", "الأول", "الثاني"][ffl] : MODE_NAMES[viewB() ? 1 : 0]) + "<br>x" + zoom.toFixed(1); }
}
var last = 0, GLW = 0, saveStr = null;
// لقطة كل دقيقة يأخذها Scriptable: للاسترجاع إن ماتت الصفحة، وللحفظ التلقائي (v187).
//   الخانة الثالثة: 1 تُكتب على الجهاز، 0 العالم متجمد فلا جديد يُحفظ، 2 ستيفن يغمض عينيه لينام فيُعاد السؤال بعد قليل
function snapOut() { var t = performance.now(), v = snapOut0(); if (t = performance.now() - t, t > 8) dgOut("لقطة الحفظ", performance.now() - t); if (t > 60) dgSay("لقطة الحفظ أخذت " + Math.round(t) + "ms"); return v; }
function snapOut0() {
  var n = ""; try { if (typeof nvSaveObj == "function") n = JSON.stringify(ctx0(nvSaveObj)); } catch (e) { n = ""; }
  try { return JSON.stringify([saveStr(), n, frozen || window.__TF_RESET ? 0 : typeof PL_SEQ != "undefined" && PL_SEQ ? 2 : 1]); } catch (e) { return ""; }
}
// خبر الحفظ التلقائي: كلمة قصيرة على زر الحفظ نفسه، والعالم يكمل بلا تجميد
var AS_TM = 0, AS_BAD = 0;
function asDone(ok) {
  if (!ok) { if (!AS_BAD) gameLog("تعذّر الحفظ التلقائي. اضغط زر الحفظ، وتأكد من المساحة الفارغة في الجهاز."); AS_BAD = 1; return; }
  AS_BAD = 0; if (frozen) return;
  sv.innerHTML = PXI("save") + "Autosaved"; clearTimeout(AS_TM); AS_TM = setTimeout(setBtn, 1800);
}
// خطأ في إطار واحد لا يوقف اللعبة: يُكتب مرة، ويكمل الإطار التالي بحالة رسم نظيفة
var FRERR = {};
function frSafe(fn, dt) { try { fn(dt); } catch (e) { var k = String(e && e.message); if (!FRERR[k]) { FRERR[k] = 1; dgBad("f" + k, "خطأ في الإطار: " + k); try { console.error(e); } catch (e2) {} } else FRERR[k]++; if (ctx.clean) ctx.clean(); } }
function glWait() { // السياق مسحوب: العالم واقف. إن لم يعد خلال ست ثوانٍ تُبنى الصفحة من جديد من Scriptable على اللحظة نفسها
  if (GLW || performance.now() - ctx.lost < 6000) return; GLW = 1;
  try { window.location.href = "thornreload://"; } catch (e) {}
}
// لوحات الطوابق أكبر ما في الذاكرة (حتى 19 ميجابايت للوحة): طابق لا يُرى يُفرَّغ فعلًا، الأقدم أولًا، ما دام مجموع غير المرئي فوق الحد
var MEMS = { t: 0, max: 40e6 };
function cvFree(c) { if (!c || !c.getContext) return; if (ctx.drop) ctx.drop(c); c.width = c.height = 1; }
function memSweep() {
  var now = performance.now(), L = [], sum = 0; if (now - MEMS.t < 2000) return; MEMS.t = now;
  BD.forEach(function (b) { for (var f = 0; f < (b.img || []).length; f++) { var F = b.img[f], W = b.wimg && b.wimg[f], n; if (!F) continue;
    if (inView(b) && shownFloor(b, mode()) == f || onOpenRoof(b) && f == b.fl - 1 || viewB() === b) { F.seenT = now; continue; } // طوابق المبنى الذي نحن فيه تبقى: الصعود والنزول لا يعيد رسمها
    if (!F.seenT) F.seenT = now; n = (F.width * F.height + (W ? W.width * W.height : 0)) * 4; sum += n; if (now - F.seenT > 3000) L.push([F.seenT, b, f, n]); } });
  L.sort(function (a, c) { return a[0] - c[0]; });
  for (var i = 0; i < L.length && sum > MEMS.max; i++) { var b = L[i][1], f = L[i][2]; cvFree(b.img[f]); if (b.wimg) { cvFree(b.wimg[f]); b.wimg[f] = null; } b.img[f] = null; sum -= L[i][3]; }
}
var DRW = 0; // وقت بدء رسم الإطار، أو 0 خارجه
function frame(ts) {
  var dt = Math.min(0.05, (ts - last) / 1000 || 0.016), gap = last ? ts - last : 16, p0 = performance.now(), p1, p2;
  last = ts;
  if (ctx.lost) { glWait(); requestAnimationFrame(frame); return; }
  fbFrame(); if (!paused) frSafe(update, dt);
  p1 = performance.now(); DRW = p1; frSafe(draw); DRW = 0; p2 = performance.now(); var p3 = performance.now(); frSafe(exIdle); frSafe(memSweep);
  try { dgFrame(gap, p1 - p0, p2 - p1, performance.now() - p3); } catch (e) {}
  requestAnimationFrame(frame);
}
window.addEventListener("resize", resize);
resize();
reset();
loadImgs(function () { dgStart(); grassWarm(); requestAnimationFrame(frame); rsBoot(); });
</script>
</body></html>`;

// ---------- (3) كود Scriptable: يقرأ الصور من الملفات ويشغّل الصفحة ----------
const fm = FileManager.local();
const SAVE_PATH = fm.joinPath(fm.documentsDirectory(), "thornfield_save.json");
const SET_PATH = fm.joinPath(fm.documentsDirectory(), "thornfield_settings.json");
// ذاكرة الشخصيات الحية (أمير وغيره) بملف مستقل عن حفظ اللعبة
const NPC_PATH = fm.joinPath(fm.documentsDirectory(), "thornfield_npc.json");

function imageDirs() {
  const dirs = [];
  const lf = FileManager.local();
  dirs.push({ fm: lf, dir: lf.joinPath(lf.documentsDirectory(), IMAGE_DIR) });
  dirs.push({ fm: lf, dir: lf.joinPath(lf.documentsDirectory(), ROOT_DIR) });
  try {
    const ic = FileManager.iCloud();
    dirs.push({ fm: ic, dir: ic.joinPath(ic.documentsDirectory(), IMAGE_DIR) });
    dirs.push({ fm: ic, dir: ic.joinPath(ic.documentsDirectory(), ROOT_DIR) });
  } catch (e) {}
  return dirs;
}
// يلقى الملف حتى لو اسم مجلد فيه مسافة زايدة أو حروف كبيرة/صغيرة مختلفة
function resolvePath(fmx, base, rel) {
  let cur = base;
  for (const part of rel.split("/")) {
    if (!part) continue;
    let p = fmx.joinPath(cur, part);
    if (!fmx.fileExists(p)) {
      let hit = null;
      try { hit = fmx.listContents(cur).find(n => n.trim().toLowerCase() === part.trim().toLowerCase()); } catch (e) {}
      if (!hit) return null;
      p = fmx.joinPath(cur, hit);
    }
    cur = p;
  }
  return cur;
}
// عند التشغيل عبر ThornfieldLoader تُقرأ الصور من نسخة المستودع المحفوظة على الجهاز
async function readRemote(name, mime) {
  if (typeof THORNFIELD_REMOTE === "undefined" || !THORNFIELD_REMOTE || !THORNFIELD_REMOTE.read) return null;
  const R = THORNFIELD_REMOTE, norm = s => s.split("/").map(x => x.trim().toLowerCase()).filter(x => x).join("/");
  for (const c of [R.root + "/" + R.imageSub + "/" + name, R.root + "/" + name]) {
    try { const b64 = await R.read(norm(c)); if (b64) return "data:" + mime + ";base64," + b64; } catch (e) {}
  }
  return null;
}
async function readImage(name) {
  const MIMES = { jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp", mp3: "audio/mpeg", m4a: "audio/mp4", aac: "audio/aac", wav: "audio/wav", caf: "audio/x-caf" };
  const ext = (name.split(".").pop() || "").toLowerCase(), mime = MIMES[ext] || "image/png";
  const rem = await readRemote(name, mime); if (rem) return rem;
  for (const d of imageDirs()) {
    try {
      const p = resolvePath(d.fm, d.dir, name);
      if (!p || !d.fm.fileExists(p) || d.fm.isDirectory(p)) continue;
      try { await d.fm.downloadFileFromiCloud(p); } catch (e) {}
      return "data:" + mime + ";base64," + d.fm.read(p).toBase64String();
    } catch (e) {}
  }
  return null;
}
// كتلة نص للصور: سطر للاسم وسطر للصورة (dtMap في الصفحة يقرؤها)
function dataText(o) { return Object.keys(o).filter(k => !/[\n<]/.test(k)).map(k => k + "\n" + o[k]).join("\n"); }
// يملأ خانات القالب __X__ بمرور واحد، فلا تُنسخ الصفحة كاملة مع كل خانة
function fillT(h, o) { const seen = {}; return h.replace(/__[A-Z]+__/g, m => m in o && !seen[m] ? (seen[m] = 1, o[m]) : m); }
function jsonForHtml(v) {
  return JSON.stringify(v).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
}

// الصور المطلوبة = الأشجار + الأرضيات + الصور الموضوعة
const wanted = [];
TREES.files.forEach(f => wanted.push(TREES.dir + f));
TILES.forEach(f => wanted.push(f));
PLACED.forEach(p => { if (p.file) wanted.push(p.file); });
Object.keys(INTERIOR.rooms || {}).forEach(k => { const r = INTERIOR.rooms[k]; if (r.floor) wanted.push(r.floor); if (r.wall) wanted.push(r.wall); });
const addSet = o => { if (o) Object.keys(o).forEach(k => { if (o[k]) wanted.push(o[k]); }); };
addSet(OUTDOOR.treeShadow);
if (OUTDOOR.ground) addSet(OUTDOOR.ground.files);
OUTDOOR.items.forEach(it => { addSet(it.img); addSet(it.shadow); });
const IMAGES = {}, MISSING = [];
// صور الداخل اختيارية: لو غير موجودة تُتجاهل بدون تحذير
const optionalImgs = [];
Object.keys(INTERIOR.floor || {}).forEach(k => optionalImgs.push(INTERIOR.floor[k]));
["wallInner", "wallOuter"].forEach(k => { if (INTERIOR[k]) optionalImgs.push(INTERIOR[k]); });
// تُحمَّل كل الصور معًا (أسرع بكثير عند التحميل من الإنترنت)
const uniq = a => a.filter((f, i) => f && a.indexOf(f) === i);
await Promise.all(uniq(optionalImgs).map(async f => { const d = await readImage(f); if (d) IMAGES[f] = d; }));
await Promise.all(uniq(wanted).filter(f => !IMAGES[f]).map(async f => { const d = await readImage(f); if (d) IMAGES[f] = d; else MISSING.push(f); }));

// صور الأثاث: الملف المنفرد أولًا (لا يُنزَّل إلا إن عُدّل بعد التجميع)، والباقي من النسخة المجمّعة pack.json
const PXS_DIR = "furniture/school/"; let PXS = null;
{
  const txt = async n => { const u = await readImage(PXS_DIR + n); if (!u) return null; try { return JSON.parse(Data.fromBase64String(u.slice(u.indexOf(",") + 1)).toRawString()); } catch (e) { return null; } };
  PXS = await txt("sprites.json");
  if (PXS) {
    const one = f => readRemote(PXS_DIR + f, "image/png");
    await Promise.all(PXS.files.map(async f => { const d = await one(f); if (d) IMAGES["@" + f] = d; }));
    const lost = PXS.files.filter(f => !IMAGES["@" + f]);
    if (lost.length) { const pk = await txt("pack.json") || {}; let n = 0; await Promise.all(lost.filter(f => !pk[f]).map(async f => { const d = await readImage(PXS_DIR + f); if (d) pk[f] = d.slice(d.indexOf(",") + 1); })); lost.forEach(f => { if (pk[f]) IMAGES["@" + f] = "data:image/png;base64," + pk[f]; else n++; }); if (n) console.log("صور الأثاث: ناقص " + n); }
  } else console.log("ملف صور الأثاث sprites.json غير موجود: شغّل اللعبة مرة أخرى ليكتمل التنزيل");
}

// صور الأغراض (v202) والأثاث (v203): من النسخة المجمّعة pack.json لكل مجلد، والملف المنفرد يغلبها إن عُدّل على GitHub بعد تجميعها (بصمته في سجل المشغّل تختلف)
const IXP = {}, loadPix = async (dir, index) => {
  const txt = async n => { const u = await readImage(dir + n); if (!u) return null; try { return JSON.parse(Data.fromBase64String(u.slice(u.indexOf(",") + 1)).toRawString()); } catch (e) { return null; } };
  const I = await txt(index); let n = 0, own = 0;
  if (I) {
    const pk = {}, sha = {}; for (let i = 1; i <= (I.packs || 1); i++) Object.assign(pk, await txt(I.packs ? "pack_" + i + ".json" : "pack.json") || {}); // النسخة المجمّعة، جزءًا بعد جزء
    try { const l = FileManager.local(), m = JSON.parse(l.readString(l.joinPath(l.joinPath(l.libraryDirectory(), "thornfield_repo"), ".manifest.json"))).files; Object.keys(m).forEach(p => { const i = p.indexOf("/" + dir); if (i > 0) sha[p.slice(i + 1 + dir.length)] = m[p]; }); } catch (e) {}
    await Promise.all(I.files.map(async f => { const q = pk[f]; if (q && (!sha[f] || sha[f] === q[0])) { IXP[f] = q[1]; return; } const d = await readImage(dir + f); if (d) { IXP[f] = d.slice(d.indexOf(",") + 1); own++; } else if (q) IXP[f] = q[1]; else n++; }));
    if (own) console.log("صور " + dir + ": " + own + " من ملفاتها المنفردة"); if (n) console.log("صور " + dir + ": ناقص " + n + ". شغّل اللعبة مرة أخرى ليكتمل التنزيل");
  }
  if (!I || n > 50) throw new Error("لم يكتمل تنزيل الصور من GitHub (" + dir + "). شغّل اللعبة مرة أخرى."); // لا كود رسم يعوّضها
  return I;
};
const IXI = await loadPix("items/", "items.json"), FGI = await loadPix("furniture/homes/", "homes.json"), LYI = await loadPix("parts/", "parts.json"), PCI = await loadPix("", "pics.json"), CHI = await loadPix("characters/", "characters.json");

// ملفات الأصوات (اختيارية)
const SOUND_DATA = {};
await Promise.all(Object.keys(SOUNDS).filter(k => SOUNDS[k]).map(async k => { const d = await readImage(SOUNDS[k]); if (d) SOUND_DATA[k] = d; else MISSING.push(SOUNDS[k]); }));

// ملفا الحفظ: تُكتب النسخة الاحتياطية أولًا ثم الملف. إن أُغلقت اللعبة في منتصف الكتابة بقي أحدهما سليمًا، ويُقرأ السليم
const bakOf = p => p + ".bak";
let putN = {}, putQ = {};
function putSave(p, s, slow) { // slow: الحفظ التلقائي. النسختان على مرتين، فلا يقف الجهاز لكتابتهما معًا. وكتابة أحدث تلغي المؤجلة
  const n = putN[p] = (putN[p] || 0) + 1; delete putQ[p]; fm.writeString(bakOf(p), s);
  if (!slow || typeof Timer === "undefined") { fm.writeString(p, s); return; }
  putQ[p] = s; Timer.schedule(700, false, () => { if (putN[p] === n) putFlush(p); });
}
function putFlush(p) { const s = putQ[p]; delete putQ[p]; if (s && !resetting) try { fm.writeString(p, s); } catch (e) {} }
function getSave(p) {
  if (!fm.fileExists(p)) return null;
  for (const q of [p, bakOf(p)]) { try { if (fm.fileExists(q)) { const s = fm.readString(q), o = JSON.parse(s); if (o && typeof o === "object") return s; } } catch (e) {} }
  return null;
}
const savedJSON = getSave(SAVE_PATH) || "null";
// الإعدادات (إخفاء الأسماء، الصوت...) بملف لحالها عشان تنحفظ حتى لو ما حفظت اللعبة
let setJSON = "null";
try { if (fm.fileExists(SET_PATH)) { const s = fm.readString(SET_PATH); JSON.parse(s); setJSON = s; } } catch (e) { setJSON = "null"; }

// ذاكرة الشخصيات (اختيارية): تُقرأ كما هي، مع تأمين "<" حتى لا يكسر كلامٌ مكتوب الصفحة
let npcJSON = "null";
try { const s = getSave(NPC_PATH); if (s) npcJSON = jsonForHtml(JSON.parse(s)); } catch (e) { npcJSON = "null"; }

// سجل الفحص (v194): يبقى على الجهاز ولو ماتت الصفحة أو أُغلق التطبيق. آخر 400 سطر من هذا التشغيل والذي قبله
const DIAG_PATH = fm.joinPath(fm.documentsDirectory(), "thornfield_diag.json");
let dgOld = null, dgLines = [], dgWT = 0, dgEnd = null; // dgEnd: كيف أُغلقت اللعبة، فلا تغيّره كتابة متأخرة
try { if (fm.fileExists(DIAG_PATH)) dgOld = JSON.parse(fm.readString(DIAG_PATH)); } catch (e) { dgOld = null; }
if (!dgOld || !Array.isArray(dgOld.lines)) dgOld = null;
const dgLast = a => a.filter(l => l.indexOf("MB (") > 0).slice(-1)[0] || a.slice(-1)[0] || "لا شيء";
const dgPrev = (why, a) => jsonForHtml({ why: why, last: dgLast(a) });
function dgWrite(clean) { try { fm.writeString(DIAG_PATH, JSON.stringify({ clean: dgEnd === null ? !!clean : dgEnd, lines: dgLines, old: dgOld ? dgOld.lines : [] })); } catch (e) {} }
// الطباعة في سجل Scriptable: المشكلة بالأحمر (error)، والباقي عادي
//   ويُسكته زر الإعدادات (SET.dgs)، ويبقى السجل محفوظًا على الجهاز لتقرير الفحص (v218)
let dgMute = false; const dgMuteOf = s => { try { const j = JSON.parse(s); dgMute = !!j && j.dgs === false; } catch (e) {} };
function dgPrint(l) { if (dgMute) return; try { if (l.indexOf(" !! ") > 0) console.error(l); else console.log(l); } catch (e) {} }
function dgAdd(v) { if (!v) return; try { const w = JSON.parse(v), a = w.filter(l => l !== "@snap"); if (a.length < w.length) snapNow(); if (!a.length) return; a.forEach(dgPrint); dgLines = dgLines.concat(a).slice(-400); if (Date.now() - dgWT > 12000 || a.some(l => l.indexOf(" !! ") > 0 && l.indexOf("تعليق") < 0)) { dgWT = Date.now(); dgWrite(false); } } catch (e) {} }
function dgHost(t, ok) { const d = new Date(); dgAdd(JSON.stringify([[d.getHours(), d.getMinutes(), d.getSeconds()].map(n => String(n).padStart(2, "0")).join(":") + (ok ? " " : " !! ") + t])); }
function dgReport() { return "تقرير فحص ثورنفيلد\n" + Device.model() + " · " + Device.systemName() + " " + Device.systemVersion() + "\n\n== هذا التشغيل ==\n" + dgLines.join("\n") + "\n\n== التشغيل السابق" + (dgOld && !dgOld.clean ? " (انتهى فجأة)" : "") + " ==\n" + (dgOld ? dgOld.lines.join("\n") : "لا يوجد"); }

let html = HTML;
// وحدة التصرفات والحوارات (اختيارية): إن لم تكن موجودة تعمل المدينة بدونها
try {
  const BEH = importModule("ThornfieldBehavior");
  if (BEH && BEH.patch) html = BEH.patch(html);
} catch (e) { console.log("ThornfieldBehavior غير محمّلة: " + e); }
// وحدة الشخصيات الحية (ThornfieldNPC.js): تُقرأ من نسخة المشغّل على الجهاز، وإلا من سكربتات Scriptable
try {
  let NPCM = null;
  if (typeof THORNFIELD_REMOTE !== "undefined" && THORNFIELD_REMOTE && THORNFIELD_REMOTE.read) {
    const b64 = await THORNFIELD_REMOTE.read("thornfieldnpc.js");
    if (b64) { const m = { exports: {} }; new Function("module", "exports", Data.fromBase64String(b64).toRawString())(m, m.exports); NPCM = m.exports; }
  }
  if (!NPCM) NPCM = importModule("ThornfieldNPC");
  if (NPCM && NPCM.patch) html = NPCM.patch(html);
} catch (e) { console.log("ThornfieldNPC غير محمّلة: " + e); }

const HTML_T = html;
const subs = {
  "__IMAGES__": dataText(IMAGES), "__PXS__": jsonForHtml(PXS), "__FGI__": jsonForHtml(FGI), "__LYI__": jsonForHtml(LYI), "__PCI__": jsonForHtml(PCI), "__IXI__": jsonForHtml(IXI), "__CHI__": jsonForHtml(CHI), "__IXP__": dataText(IXP), "__TREES__": jsonForHtml(TREES), "__TILES__": jsonForHtml(TILES),
  "__PLACED__": jsonForHtml(PLACED), "__INTERIOR__": jsonForHtml(INTERIOR), "__OUTDOOR__": jsonForHtml(OUTDOOR), "__MISSING__": jsonForHtml(MISSING), "__SOUNDS__": jsonForHtml(SOUND_DATA), "__SAVED__": savedJSON, "__SETSAVED__": setJSON, "__NPCSAVED__": npcJSON, "__RESETFX__": "false", "__DGPREV__": dgOld && !dgOld.clean && dgOld.lines.length ? dgPrev("quit", dgOld.lines) : "null"
};
html = fillT(html, subs);
for (const o of [IMAGES, IXP]) for (const k in o) delete o[k]; // نصوصها في subs

const wv = new WebView();
const AUTOSAVE_MS = 59000; // الحارس يسأل كل خمس ثوانٍ، فيقع الحفظ عند تمام الدقيقة
// إعادة البدء: تُحذف ملفات الحفظ وذاكرة الشخصيات (الإعدادات تبقى)، وتُبنى الصفحة من جديد كأول تشغيل
let resetting = false;
function freshHTML() {
  let sj = "null";
  try { if (fm.fileExists(SET_PATH)) { const s = fm.readString(SET_PATH); JSON.parse(s); sj = s; } } catch (e) { sj = "null"; }
  const o = Object.assign({}, subs, { "__SAVED__": "null", "__NPCSAVED__": "null", "__SETSAVED__": sj, "__RESETFX__": "true", "__DGPREV__": "null" });
  return fillT(HTML_T, o);
}
// الصفحة نفسها بآخر لقطة، وإلا فبآخر حفظ على الجهاز
function savedHTML(why) {
  const rd = p => { try { if (fm.fileExists(p)) { const s = fm.readString(p); JSON.parse(s); return s; } } catch (e) {} return null; };
  const s = snap ? snap[0] : getSave(SAVE_PATH), n = snap && snap[1] ? snap[1] : getSave(NPC_PATH), t = rd(SET_PATH), o = Object.assign({}, subs, { "__SAVED__": s ? jsonForHtml(JSON.parse(s)) : "null", "__SETSAVED__": t || "null", "__NPCSAVED__": n ? jsonForHtml(JSON.parse(n)) : "null", "__DGPREV__": dgPrev(why, dgLines) });
  return fillT(HTML_T, o);
}
// تبديل الصفحة (v214): تُفرَّغ القديمة، ثم صفحة سوداء صغيرة (فيها شريط إعادة البدء)، ثم الجديدة. فلا تجتمع صفحتان كبيرتان في ذاكرة الجهاز
const nap = ms => new Promise(r => { if (typeof Timer !== "undefined") Timer.schedule(ms, false, r); else r(); });
function gapHTML(bar) {
  return '<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;height:100%;background:#000}#b{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:flex;gap:5px;direction:ltr}#b i{display:block;width:13px;height:13px;background:rgba(255,255,255,.14)}#b i.f{background:#fff}</style></head><body>' +
    (bar ? '<div id="b">' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map(i => '<i' + (i < 6 ? ' class="f"' : '') + '></i>').join("") + '</div><script>var n=0;setInterval(function(){document.getElementById("b").children[5].className=n++%2?"f":""},300)</' + 'script>' : "") + "</body></html>";
}
async function swapPage(build, bar) {
  try { await Promise.race([wv.evaluateJavaScript("dgFree()"), nap(1500)]); } catch (e) {}
  try { await Promise.race([wv.loadHTML(gapHTML(bar)), nap(4000)]); } catch (e) {}
  await nap(2000); // مهلة ليستعيد الجهاز ذاكرة القديمة
  await wv.loadHTML(build());
}
let reviving = false, revived = 0, alive = false, dead = 0, snap = null, snapT = 0, saveN = 0;
// اللقطة نص صنعته JSON.stringify في الصفحة: يكفي أن تبدأ وتنتهي كاملة، وقراءتها كلها مرة ثانية توقف الجهاز بلا فائدة (v216)
const whole = s => typeof s === "string" && s.length > 2 && s[0] === "{" && s[s.length - 1] === "}";
function takeSnap(v) { try { const a = JSON.parse(v); if (!whole(a[0]) || a[1] && !whole(a[1])) return null; snap = a; return a; } catch (e) { return null; } }
// الحفظ التلقائي (v187): اللقطة نفسها تُكتب على الجهاز كل دقيقة ما دام العالم يمشي. n: رقم آخر حفظ يدوي أو إعادة بدء وقت الطلب، فلا تُكتب لقطة أقدم منه
function autoSave(v, n) {
  if (n !== saveN || resetting || reviving) return;
  const a = takeSnap(v); if (a && a[2] === 0) return;
  if (a && a[2] === 2) { snapT = Date.now() - AUTOSAVE_MS; return; }
  let ok = false;
  if (a) try { putSave(SAVE_PATH, a[0], 1); if (a[1]) putSave(NPC_PATH, a[1], 1); ok = true; } catch (e) {}
  dgHost(ok ? "حفظ تلقائي" : "تعذّر الحفظ التلقائي", ok);
  wv.evaluateJavaScript("asDone(" + (ok ? 1 : 0) + "); 1").catch(() => {});
}
function snapNow() { if (reviving || resetting) return; const n = saveN; snapT = Date.now(); wv.evaluateJavaScript("snapOut()").then(v => autoSave(v, n)).catch(() => {}); }
function revive(live) { // ثلاث مرات على الأكثر في التشغيل الواحد. live: الصفحة ما زالت تجيب، فتؤخذ منها لقطة هذه اللحظة
  if (reviving || resetting || revived >= 3) return; reviving = true; revived++; alive = false; dead = 0;
  const go = () => swapPage(() => savedHTML(live ? "gl" : "dead"), false).then(() => { reviving = false; dgHost("أُعيد بناء الصفحة (المرة " + revived + " من 3)", 1); }).catch(() => { reviving = false; dgHost("تعذّرت إعادة بناء الصفحة"); });
  if (live) wv.evaluateJavaScript("snapOut()").then(v => { takeSnap(v); return go(); }).catch(go); else go();
}
wv.shouldAllowRequest = function (req) {
  const u = req.url || "";
  if (u.startsWith("thornreset://")) {
    if (!resetting) {
      resetting = true; snap = null; saveN++;
      for (const p of [SAVE_PATH, NPC_PATH, bakOf(SAVE_PATH), bakOf(NPC_PATH)]) { try { if (fm.fileExists(p)) fm.remove(p); } catch (e) {} }
      const go = () => swapPage(freshHTML, true).then(() => { resetting = false; }).catch(() => { resetting = false; });
      if (typeof Timer !== "undefined") Timer.schedule(60, false, go); else go();
    }
    return false;
  }
  if (u.startsWith("thornsnap://")) { // لقطة فورية تطلبها الصفحة
    snapNow(); return false;
  }
  if (u.startsWith("thorndiag://")) {
    const cp = v => { if (v) dgAdd(v); let ok = 1; try { Pasteboard.copyString(dgReport()); } catch (e) { ok = 0; } wv.evaluateJavaScript("dgSay(" + (ok ? "'نُسخ التقرير، الصقه في المحادثة'" : "'تعذّر نسخ التقرير', 1") + "); 1").catch(() => {}); };
    wv.evaluateJavaScript("dgPull()").then(cp).catch(() => cp("")); return false;
  }
  if (u.startsWith("thornreload://")) { revive(true); return false; } // تعذّر استرجاع الرسم: الصفحة من جديد من آخر حفظ
  // حفظ متأخر من الصفحة القديمة أثناء إعادة البدء لا يُكتب
  if (resetting && (u.startsWith("thornsave://") || u.startsWith("thornnpc://"))) return false;
  if (u.startsWith("thornsave://")) {
    try { const data = decodeURIComponent(u.slice("thornsave://".length)); JSON.parse(data); saveN++; putSave(SAVE_PATH, data); snap = null; snapT = Date.now(); } catch (e) {}
    return false;
  }
  if (u.startsWith("thornnpc://")) {
    const rest = u.slice("thornnpc://".length);
    if (rest === "pull") {   // ذاكرة كبيرة: تُسحب من الصفحة بدل الرابط
      wv.evaluateJavaScript("window.__NV_OUT || ''").then(s => { try { JSON.parse(s); if (!resetting) putSave(NPC_PATH, s); } catch (e) {} }).catch(() => {});
      return false;
    }
    try { const data = decodeURIComponent(rest); JSON.parse(data); putSave(NPC_PATH, data); } catch (e) {}
    return false;
  }
  if (u.startsWith("thornset://")) {
    try { const data = decodeURIComponent(u.slice("thornset://".length)); JSON.parse(data); dgMuteOf(data); fm.writeString(SET_PATH, data); } catch (e) {}
    return false;
  }
  return true;
};
dgMuteOf(setJSON); dgHost("تشغيل ثورنفيلد · " + Device.model() + " · " + Device.systemName() + " " + Device.systemVersion() + " · حجم الصفحة " + (html.length / 1e6).toFixed(1) + " مليون حرف", 1);
await wv.loadHTML(html); html = null; // نسخة ثانية لا حاجة إليها بعد التحميل
dgHost("حُمّلت الصفحة", 1);
// حارس: إن أغلق الآيباد عملية الصفحة لضيق الذاكرة بقيت سوداء بلا خبر. يُسأل عنها كل خمس ثوانٍ، وإن غابت مرتين متتاليتين بعد أن كانت حية تُبنى من آخر لقطة (كل دقيقة، وهي نفسها الحفظ التلقائي)
let guard = null, asking = false, dgTimer = null;
if (typeof Timer !== "undefined") {
  dgTimer = new Timer(); dgTimer.timeInterval = 3000; dgTimer.repeats = true;
  dgTimer.schedule(() => { if (reviving || resetting) return; try { wv.evaluateJavaScript("dgPull()").then(dgAdd).catch(() => {}); } catch (e) {} });
  guard = new Timer(); guard.timeInterval = 5000; guard.repeats = true;
  guard.schedule(() => {
    if (asking || reviving || resetting) return; asking = true;
    const got = v => { asking = false; if (v === "object") { alive = true; dead = 0; if (Date.now() - snapT >= AUTOSAVE_MS) { const n = saveN; snapT = Date.now(); wv.evaluateJavaScript("snapOut()").then(v => autoSave(v, n)).catch(() => {}); } } else if (alive && ++dead >= 2) { if (dead == 2) dgHost("ماتت الصفحة: الشاشة سوداء" + (revived >= 3 ? " ولن تُبنى من جديد (ثلاث مرات)" : "")); revive(); } };
    try { wv.evaluateJavaScript("typeof player").then(got).catch(() => got("")); } catch (e) { got(""); }
  });
}
await wv.present(true);
for (const p of Object.keys(putQ)) putFlush(p); // حفظ مؤجل لم يحن وقته بعد
if (guard) guard.invalidate();
if (dgTimer) dgTimer.invalidate();
dgHost("أُغلقت اللعبة", 1);
dgEnd = !(alive && dead); dgWrite(); // إغلاق عادي، إلا إن أُغلقت والصفحة لا تجيب
Script.complete();