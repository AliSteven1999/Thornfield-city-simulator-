// أين تُحفظ كتل كل دالة: [المجلد، اسم الملف، 1 = بلا اسم الفرع]. أول قاعدة تطابق اسم الدالة هي المستعملة
// قطع محل «سلة الجيران»
const PC = { gond: "shelves", fridge: "drinks_fridge", cooler: "dairy_cooler", chest: "chest_freezer", bread: "bread_rack", wine: "wine_shelf", stand: "fruit_vegetable_stand", counter: "counter", baskets: "basket_stack", clk: "wall_clock", vt: "vent", bm: "boiler", can: "trash_can", rack: "stock_rack", met: "electric_meter", pan: "electric_panel", wat: "water_main", mpb: "mop_bucket", bin: "stock_bins", lad: "ladder", trap: "mouse_trap", tea: "tea_table", cld: "cold_room", sfr: "small_fridge", mop: "mop_sink", sack: "sacks", brm: "broom_hooks", back: "back_shelf" };
// اسم مفهوم لملف كل دالة
const NICE = { YD2: "plants", fuBgDrawer: "bedroom_drawer", fuBgSill: "bedroom_window_sill", fuBgBed: "bed_from_above", fuAniPil: "animal_pillow", fuBgNdSill: "nadine_window_sill", fuBgBag: "backpack_open", fuPaperBg: "sheets", fuCreases: "paper_creases", frPaperPrep: "fridge_notes", wtBillRead: "water_bill", fuCalcPaint: "calculator", kphPhoto: "old_photo", kphDraw: "kids_drawings", fuIco: "coins_and_marks", prIdBig: "id_card", prDrawWallet: "wallet", prDrawPurse: "coin_purse", prBgBedV: "parents_bed", lvBgSofa: "sofa", prPaintPrayerRug: "prayer_rug", prHandBuild: "tasbih_hand", prHcPaint: "wall_clock", prCkPaint: "alarm_clock", kaCkP: "kofak_alarm_clock", prPaintSocket: "wall_socket", "HDP.socket": "wall_socket_big", "HDP.hxout": "socket_strip", hxPaintPanel: "breaker_panel", hxPaintExt: "extension_cord", hxPanelPaint: "breaker_panel_small", elMeterPaint: "electric_meter", sbMirPaint: "mirror_frame", sbFace128: "face_close", hm8MouthPx: "mouth", vtPull: "brass_handle", vtLamp: "table_lamp", lvFgVit: "vitrine_glass", lvPaintCab: "tv_cable", hmPaintWasher: "washer_dryer", hmPaintRail: "towel_rail", hm7TopItems: "washer_top_items", hm10BgPeg: "peg_bag_back", hm10FgPeg: "peg_bag_front", hm10BgBasket: "laundry_basket_back", hm10FgBasket: "laundry_basket_front", hm7BgSink: "sink", hm7CabIn: "sink_cabinet_inside", hm7Cab: "sink_cabinet_doors", hmBgShower: "shower", hmBgRail: "towel_rail", KM: "open_drawer", "KM.prVan.stand": "vanity_mirror_top", "HDP.bed": "beds", "HDP.ndhook": "nadine_door_hooks", kmChestPaint: "cedar_chest", kmNdDeskPaint: "nadine_desk", kmFrontDresser: "dresser_front", kmFrontVan: "vanity_front", kmFrontShoes: "shoe_rack_front", ktTablePaintHD: "kitchen_table", ndsShelfHD: "nadine_shelf_top", ndsShelfUI: "nadine_shelf", nsLamp: "nightstand_lamp", wdHook: "hanger_hook", wdHangPaint: "hanging_clothes", wdDoorOpen: "open_door", "WD.ndWard": "nadine_wardrobe", "WD.prWard": "parents_wardrobe", saBg: "shelf_wall", hgItem: "hanging_item", hgMetalFrame: "metal_hanger", _hgFrameCoat: "coat_rack", whPaint: "water_heater", koWhP: "kofak_water_heater", wtBg: "wall", wtTankPaint: "water_tank", wtMeterPaint: "water_meter", wshTapeP: "tape", wrTapPic: "flower_shop_tap", kwMeterPic: "kofak_water_meter", kwValPic: "kofak_valve", hsuBg: "school_wall", hsuMetPic: "school_meter", hsuTapPic: "school_tap", kbMetPaint: "bathroom_meter", sjMetPaint: "market_meter", sjValPic: "market_valve", mzValve: "market_storage_valve", txRaise: "raised_plank", kstFloor0: "stairs_floor", kfOverlay: "wear_marks", sjScrew: "screw", sjWinPaint: "window", FU_DRAW: "market_pieces", mzBox: "cartons", mzPlank: "pallet", mzSkArt: "sack_labels", mzOut: "socket", mzPlgH: "plug", mzAdhP: "sticky_tape", mzPapP: "door_papers", mzAnP: "hands_washing", koWsHD: "pickle_shelf_top", koWsUI: "pickle_shelf", koPhP: "pictures", koIcP: "icon_corner", koIc2P: "icon_small", koDrawSave: "savings_box", koGPic: "luca_guitar", koCdPic: "luca_cd_player", klPaint: "luca_finger", kdPic: "doorbell", kdRcvPic: "door_phone", "KO_P.lvSofaS": "sofa", "KO_P.lvTable": "coffee_table", "KO_P.lvTV": "tv_table", "KO_P.lvPlant": "plant", "KO_H.prBed": "parents_bed", kaHead: "bed_headboard", kaNsLamp: "rose_lamp", "KO_ALT.kmdesk.hd": "desk", kaSwitch: "bakelite_switch", kvTasb: "tasbih", wrBigWin: "arranging_room_window", rzStick: "price_sticker", rzChalk: "chalk", rzHook: "hook", rzSlotDraw: "shelf_slot", rzTillIm: "cash_register", rzBxArt: "seed_box", "RZ_AC.art": "air_conditioner", rzDwIm: "drawers", "RZ_SL.art": "shelf", rzBkG: "flower_bucket", "RZ_CL.art": "flower_cooler", wrPic: "meters", rzBgWk: "basket_back", rzFgWk: "basket_front", "RK_P.lvTable": "log_table", rkSprig: "lavender_sprig", "RK_H.prBed": "iron_bed", rkPipBed: "pip_bed", "RK_ALT.kmdesk": "pip_desk", rkHangIm: "hanging_flowers", hamDot: "music_dots", hamRecPic: "recorder", hlbIc: "library_icons", hlbPaint: "library_screen", hlbWin: "library_windows", hlbScr: "library_monitor", hlbPic: "library_computer", hofSafePic: "office_safe", shBgBsk: "shopping_basket_back", shFgBsk: "shopping_basket_front", shBgBag: "paper_bag_back", shFgBag: "paper_bag_front", nbSbBg: "school_bag_open", tbBg: "trash_bag_back", tbFg: "trash_bag_front", top1422: "bed_items" };
const R = [
  [/^V9DISH$/, "screens/tv/dishes", ""], [/^v9(Kitchen|Counter|Cook\w+)$/, "screens/tv/scenes", m => ({ Kitchen: "kitchen", Counter: "kitchen_counter", CookIntro: "cooking_intro", CookItem: "cooking_item", CookStep: "cooking_steps", CookEnd: "cooking_result" })[m[1]], 1], [/^v9Habitat$/, "screens/tv/animals", "habitat"], [/^v9Animal$/, "screens/tv/animals", "animal"],
  [/^v9WxIco$/, "screens/tv/scenes", "weather_icons", 1], [/^v9WeatherScene$/, "screens/tv/scenes", "weather_studio", 1], [/^v9News(Ico|Scene)$/, "screens/tv/scenes", m => m[1] == "Ico" ? "news_icons" : "news_studio", 1], [/^v9(RaceScene|Car)$/, "screens/tv/scenes", m => m[1] == "Car" ? "race_car" : "car_race", 1],
  [/^v9GardenScene$/, "screens/tv/scenes", "gardening", 1], [/^v9PitchScene$/, "screens/tv/scenes", "football", 1], [/^v9(PaintScene|Art)$/, "screens/tv/scenes", m => m[1] == "Art" ? "paintings" : "painting_studio", 1], [/^v9CineScene$/, "screens/tv/scenes", "old_cinema", 1],
  [/^v9(Cat|Bird|ToonScene)$/, "screens/tv/scenes", m => "cartoon_" + ({ Cat: "cat", Bird: "bird", ToonScene: "world" })[m[1]], 1], [/^v9Static$/, "screens/tv/scenes", "no_signal", 1], [/^v9SewScene$/, "screens/tv/sewing", "sewing_table", 1], [/^v9Vid\w+$|^V9_SHORTS$|^v9Pet$/, "screens/phone/videos", m => m[0] == "V9_SHORTS" ? "ticktop" : m[0] == "v9Pet" ? "cat" : "tube_" + m[0].slice(5).toLowerCase(), 1],
  [/^v9LadderImg$/, "street/roofs", "roof_ladder", 1], [/^v9PcRender$/, "screens/computer", "windows", 1],
  [/^(?:YD2|CRP|LETT|BEET|PTA)$/, "street/yard_plants", null],
  [/^(?:bakeGround|bakeBack)$/, "street/ground", "yard_details"],
  [/^(?:STAIR_PAINT)$/, "buildings/najim_home", "stairs"],
  [/^(?:hmPaintLine|hmHangPx|hmBgLine|fuHangPaint)$/, "furniture/homes/najim_home/balcony", "clothesline"],
  [/^(?:fuBgDrawer|fuBgSill|fuBgBed|fuAniPil|fuBgNdSill)$/, "close_ups/storage", null],
  [/^(?:fuBgBag|shBgBsk|shFgBsk|shBgBag|shFgBag|nbSbBg|tbBg|tbFg)$/, "close_ups/bags", null],
  [/^(?:fuPaperBg|fuCreases|frPaperPrep|wtBillRead)$/, "close_ups/papers", null],
  [/^(?:prQuranPage)$/, "close_ups/papers", "quran_page"],
  [/^(?:fuCalcPaint|kphPhoto|kphDraw)$/, "close_ups/devices", null],
  [/^(?:fuIco|prIdBig|prDrawWallet|prDrawPurse)$/, "close_ups/wallet", null],
  [/^(?:prBgBedV|lvBgSofa)$/, "close_ups/storage", null],
  [/^(?:prPaintPrayerRug|prHandBuild)$/, "close_ups/prayer", null],
  [/^(?:prHcPaint|prCkPaint|kaCkP)$/, "close_ups/clocks", null],
  [/^(?:prPaintSocket|HDP\.socket|HDP\.hxout|hxPaintPanel|hxPaintExt|hxPanelPaint|elMeterPaint)$/, "close_ups/electric", null],
  [/^(?:elPolePaint)$/, "street/poles", "pole_details"],
  [/^(?:sbMirPaint|sbFace128|hm8MouthPx)$/, "close_ups/mirror", null],
  [/^(?:vtPull|vtLamp|lvFgVit|lvPaintCab)$/, "close_ups/living_room", null],
  [/^(?:hmPaintWasher|hmPaintRail|hm7TopItems)$/, "furniture/homes/najim_home/bathroom", null],
  [/^(?:hm10BgPeg|hm10FgPeg|hm10BgBasket|hm10FgBasket|hm7BgSink|hm7CabIn|hm7Cab|hmBgShower|hmBgRail)$/, "close_ups/bathroom", null],
  [/^(?:KM|HDP\.bed|HDP\.ndhook|KM\.prVan\.stand|HDP.*)$/, "furniture/homes/najim_home", null],
  [/^(?:kmChestPaint|kmNdDeskPaint|kmFrontDresser|kmFrontVan|kmFrontShoes|ktTablePaintHD|ndsShelfHD|ndsShelfUI|nsLamp)$/, "close_ups/furniture", null],
  [/^(?:wdHook|wdHangPaint|wdDoorOpen)$/, "close_ups/wardrobe", null],
  [/^(?:saBg|hgItem|hgMetalFrame|_hgFrameCoat)$/, "close_ups/hangers", null],
  [/^(?:whPaint|koWhP)$/, "close_ups/water", null],
  [/^(?:wtBg|wtTankPaint|wtMeterPaint|wshTapeP|wrTapPic|kwMeterPic|kwValPic|hsuBg|hsuMetPic|hsuTapPic|kbMetPaint|sjMetPaint|sjValPic|mzValve)$/, "close_ups/water", null],
  [/^(?:sjPanPaint)$/, "close_ups/electric", "shop_panel"],
  [/^(?:txRaise)$/, "buildings/details", null],
  [/^(?:kstFloor0|kfOverlay|sjScrew)$/, "furniture/homes/kofak_home", null],
  [/^(?:SJ_P[BO]\.(\w+))$/, "furniture/neighbors_basket_market", m => PC[m[1]] || m[1]],
  [/^(?:sjWinPaint|FU_DRAW|mz\w+)$/, "furniture/neighbors_basket_market", null],
  [/^(?:koWsHD|koWsUI|koPhP|koIcP|koIc2P|koDrawSave|koGPic|koCdPic|klPaint)$/, "close_ups/kofak_home", null],
  [/^(?:WD\.ndWard|WD\.prWard)$/, "close_ups/wardrobe", null],
  [/^(?:KO_P\.lv.*|KO_H.*|KO_ALT.*|kaHead|kaNsLamp|kaSwitch)$/, "furniture/homes/kofak_home", null],
  [/^(?:kvTasb)$/, "close_ups/prayer", null],
  [/^(?:kdPic|kdRcvPic)$/, "close_ups/kofak_home", null],
  [/^(?:nbLcOpen)$/, "close_ups/games", "luca_chess_board"],
  [/^(?:UXAP\.lap\.ic)$/, "close_ups/devices", "laptop_open"],
  [/^(?:wrBigWin|RZ_.*|rz(Hook|SlotDraw|TillIm|BxArt|DwIm|BkG|Stick|Chalk))$/, "furniture/flower_shop", null],
  [/^(?:wrPic|rzBgWk|rzFgWk)$/, "close_ups/flower_shop", null],
  [/^(?:RK_.*|rkSprig|rkPipBed|rkHangIm)$/, "furniture/homes/roseline_home", null],
  [/^(?:hamDot|hamRecPic|hlbIc|hlbPaint|hlbWin|hlbScr|hlbPic|hofSafePic)$/, "close_ups/school", null],
  [/^(?:FG_TOP)$/, "furniture/school", "clock_hands"],
];
const snake = s => s.replace(/~\d+$/, "").replace(/([a-z0-9])([A-Z])/g, "$1_$2").replace(/[^A-Za-z0-9]+/g, "_").replace(/^_|_$/g, "").toLowerCase();
module.exports = { int: /./, // دوال تقبل تقريب الموضع إلى بكسل كامل (المواضع في اللعبة أعداد صحيحة، والفحص بعد التحويل يؤكد ذلك)
  min: 2, pure: ["fR", "fP"], // يبدّلهما koTint لتلوين نسخ البيوت، وPXB تطبّق اللون نفسه على الصورة
   skip: /^(fuSleeper|v9Frame|v9Plate|v9Leaf|v9Slice|v9Bowl|v9PcRender)$/, R, where: nm => { for (const r of R) { const m = nm.match(r[0]); if (m) return [r[1], r[2] == null ? NICE[nm] || snake(nm) : typeof r[2] == "function" ? r[2](m) : nm.replace(r[0], r[2]), r[3]]; } return ["misc", NICE[nm] || snake(nm)]; } };
