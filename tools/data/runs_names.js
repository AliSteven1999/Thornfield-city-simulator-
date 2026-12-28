// أين تُحفظ كتل كل دالة: [المجلد، اسم الملف، 1 = بلا اسم الفرع]. أول قاعدة تطابق اسم الدالة هي المستعملة
const R = [
  [/^V9DISH$/, "screens/tv/dishes", ""], [/^v9(Kitchen|Counter|Cook\w+)$/, "screens/tv/scenes", m => ({ Kitchen: "kitchen", Counter: "kitchen_counter", CookIntro: "cooking_intro", CookItem: "cooking_item", CookStep: "cooking_steps", CookEnd: "cooking_result" })[m[1]], 1], [/^v9Habitat$/, "screens/tv/animals", "habitat"], [/^v9Animal$/, "screens/tv/animals", "animal"],
  [/^v9WxIco$/, "screens/tv/scenes", "weather_icons", 1], [/^v9WeatherScene$/, "screens/tv/scenes", "weather_studio", 1], [/^v9News(Ico|Scene)$/, "screens/tv/scenes", m => m[1] == "Ico" ? "news_icons" : "news_studio", 1], [/^v9(RaceScene|Car)$/, "screens/tv/scenes", m => m[1] == "Car" ? "race_car" : "car_race", 1],
  [/^v9GardenScene$/, "screens/tv/scenes", "gardening", 1], [/^v9PitchScene$/, "screens/tv/scenes", "football", 1], [/^v9(PaintScene|Art)$/, "screens/tv/scenes", m => m[1] == "Art" ? "paintings" : "painting_studio", 1], [/^v9CineScene$/, "screens/tv/scenes", "old_cinema", 1],
  [/^v9(Cat|Bird|ToonScene)$/, "screens/tv/scenes", m => "cartoon_" + ({ Cat: "cat", Bird: "bird", ToonScene: "world" })[m[1]], 1], [/^v9Static$/, "screens/tv/scenes", "no_signal", 1], [/^v9SewScene$/, "screens/tv/sewing", "sewing_table", 1], [/^v9Vid\w+$|^V9_SHORTS$|^v9Pet$/, "screens/phone/videos", m => m[0] == "V9_SHORTS" ? "ticktop" : m[0] == "v9Pet" ? "cat" : "tube_" + m[0].slice(5).toLowerCase(), 1],
  [/^v9LadderImg$/, "street/roofs", "roof_ladder", 1], [/^v9PcRender$/, "screens/computer", "windows", 1],
];
const snake = s => s.replace(/~\d+$/, "").replace(/([a-z0-9])([A-Z])/g, "$1_$2").replace(/[^A-Za-z0-9]+/g, "_").replace(/^_|_$/g, "").toLowerCase();
module.exports = { int: /^(v9|V9)/, // دوال تقبل تقريب الموضع إلى بكسل كامل (شاشات صغيرة متحركة)
  min: 2, pure: ["fR", "fP"], // يبدّلهما koTint لتلوين نسخ البيوت، وPXD تطبّق اللون نفسه على الصورة
   skip: /^(v9Frame|v9Plate|v9Leaf|v9Slice|v9Bowl|v9PcRender)$/, R, where: nm => { for (const r of R) { const m = nm.match(r[0]); if (m) return [r[1], r[2] == null ? snake(nm) : typeof r[2] == "function" ? r[2](m) : nm.replace(r[0], r[2]), r[3]]; } return ["misc", snake(nm)]; } };
