# GYM PRO | جيم برو — موقع بيع نظام إدارة الجيمات

موقع تسويقي عربي (RTL) لنظام إدارة الجيمات والأندية الرياضية في مصر — تصميم داكن فاخر، أنيميشن، ولوحة تحكم حية تفاعلية.

Sales website (Arabic, RTL) for a gym management system in Egypt — dark premium theme, animations, and a live interactive dashboard demo.

## المميزات | Features

- **Hero متحرك:** Gradient orbs، بطاقات عائمة، عدّادات متحركة (850+ جيم، 120K+ عضو)
- **لوحة تحكم حية:** تبويبات (الأعضاء / الاشتراكات / الحضور / الإيرادات) + رسم بياني Canvas يتغير مع كل تبويب + بحث فوري عن الأعضاء
- **الأسعار:** تبديل شهري / سنوي (السنوي = شهرين مجانًا، الأسعار تتحدث بأنيميشن)
- **سلايدر آراء عملاء** تلقائي، **FAQ أكورديون**، **Marquee**، Scroll-reveal
- **نموذج تجربة مجانية 14 يوم** مع تحقق محلي (موبايل مصري `01xxxxxxxxx` + إيميل) ورسالة نجاح — بدون Backend
- **متجاوب** للموبايل، يحترم `prefers-reduced-motion`، و GSAP اختياري (الموقع شغال حتى لو CDN فشل)

## الملفات | Files

| File | Description |
|---|---|
| `index.html` | الصفحة كاملة (عربي RTL) |
| `styles.css` | التصميم الداكن + الأنيميشن |
| `app.js` | كل التفاعلات (بدون أخطاء) |
| `vercel.json` | إعداد النشر على Vercel |
| `README.md` | هذا الملف |

## التشغيل محليًا | Run locally

```bash
# أي خادم ستاتيك — مثال:
python3 -m http.server 8000
# ثم افتح: http://localhost:8000
# أو ببساطة افتح index.html في المتصفح مباشرة
```

## النشر على Vercel | Deploy on Vercel

```bash
vercel
# أو: ارفع الريبو على GitHub ثم Import Project في vercel.com
# لا يوجد Build — موقع ستاتيك بالكامل (Static)
```

أو عبر GitHub:

```bash
git init
git add .
git commit -m "GYM PRO website"
git remote add origin https://github.com/<user>/gym-pro-website.git
git push -u origin main
```

## الأسعار | Pricing (EGP)

- البداية: 499 ج/شهر
- الاحترافية: 999 ج/شهر (الأكثر طلبًا)
- المؤسسات: حسب الطلب

© 2026 GYM PRO — جيم برو
