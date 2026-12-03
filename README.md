# Thornfield City Simulator (Scriptable)

ملفات مدينة ثورنفيلد لتطبيق Scriptable على iOS.

| الملف | الوصف |
|---|---|
| `Thornfield_city_simulator.js` | السكربت الرئيسي (المدينة) |
| `ThornfieldBehavior.js` | تصرفات الشخصيات والحوارات (يُحمّل تلقائيًا بـ `importModule`) |
| `Thornfield_lorebook.js` | اللوربوك |
| `Thornfield/` | الصور (الأشجار، الأرضيات، الديكور، تفاصيل الفصول) |
| `ThornfieldUpdater.js` | سكربت التحديث: الصقه في Scriptable وشغّله لينزّل كل الملفات أعلاه |

## التحديث على الآيفون
1. أنشئ سكربت جديد في Scriptable باسم `ThornfieldUpdater` والصق فيه محتوى `ThornfieldUpdater.js`.
2. شغّله؛ ينزّل السكربتات ومجلد `Thornfield/` إلى مجلد Scriptable، ويتخطى الملفات التي لم تتغير.
