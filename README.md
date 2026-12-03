# Thornfield City Simulator (Scriptable)

ملفات مدينة ثورنفيلد لتطبيق Scriptable على iOS.

| الملف | الوصف |
|---|---|
| `Thornfield_city_simulator.js` | السكربت الرئيسي (المدينة) |
| `ThornfieldBehavior.js` | تصرفات الشخصيات والحوارات (يُحمّل تلقائيًا بـ `importModule`) |
| `Thornfield_lorebook.js` | اللوربوك |
| `Thornfield/` | الصور (الأشجار، الأرضيات، الديكور، تفاصيل الفصول) |
| `ThornfieldLoader.js` | المشغّل: الصقه وحده في Scriptable، يجلب كل ما سبق من GitHub ويشغّل المدينة مباشرة |

## التشغيل على الآيفون
1. أنشئ سكربت جديد في Scriptable (مثلًا `Thornfield`) والصق فيه محتوى `ThornfieldLoader.js`.
2. شغّله: يقارن نسخته المحفوظة على الجهاز بآخر commit في المستودع، ينزّل الملفات المتغيرة فقط، ثم يفتح المدينة.
3. أي تعديل يُرفع على GitHub يظهر في التشغيل التالي فورًا. وبدون إنترنت يشغّل آخر نسخة محفوظة (الكود والصور).
