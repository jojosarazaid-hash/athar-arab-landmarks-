# مسار الآثار — جولة في معالم الوطن العربي

تطبيق تعليمي وتفاعلي باللغة العربية (RTL) لاستكشاف **24 معلماً أثرياً** في **6 دول عربية** (مصر، الأردن، السعودية، سوريا، لبنان، وتونس)، مع بطاقات أثرية ومعمارية، مخططات هندسية مدمجة، اختبارات عبور تفاعلية، سجل تقدم محلي، ومخطط رحلات ومرشد أثري بالذكاء الاصطناعي عبر خادم خلفي آمن.

تم تجهيز المشروع ليعمل بشكل مستقل تماماً (مع تضمين جميع الصور والخطوط والبيانات محلياً داخل المشروع دون الاعتماد على الروابط المنشورة أو شبكات CDN خارجية)، كما أن مشروع **Capacitor Android** مهيأ ومربوط وجاهز للبناء.

---

## المتطلبات الأساسية

- **Node.js** (الإصدار 20 أو أحدث) و **npm**
- لتحويل المشروع وبنائه لتطبيق Android:
  - **Java JDK 21**
  - **Android Studio** (مع Android SDK)

---

## 1. طريقة تثبيت الاعتمادات

بعد فك ضغط المشروع أو استنساخه، نفّذ الأمر التالي داخل مجلد المشروع الرئيسي:

```bash
npm install
```

---

## 2. إعداد متغيرات البيئة (اختياري لميزات الذكاء الاصطناعي)

المشروع **لا يحتوي على أي مفاتيح API داخل ملفات الواجهة الأمامية (`src/`)**.
جميع طلبات الذكاء الاصطناعي تمر عبر الخادم الخلفي (`server.ts`) باستخدام متغير البيئة السري `GEMINI_API_KEY`.

لتشغيل ميزات الذكاء الاصطناعي (مخطط الرحلات والمرشد الأثري) على الخادم، انسخ ملف `.env.example` إلى `.env`:

```bash
cp .env.example .env
```

ثم ضع مفتاحك داخل `.env`:

```env
GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
APP_URL="http://localhost:3000"
VITE_API_BASE_URL=""
```

> **ملاحظة:** يعمل التطبيق (تصفح المعالم الـ 24، الصور، الخطوط، المخططات المعمارية، الاختبارات، الخريطة، وسجل التقدم) **بشكل كامل دون الحاجة إلى مفتاح API أو اتصال بالإنترنت**.

---

## 3. طريقة تشغيل المشروع

### وضع التطوير (Development)
يشغّل خادم Express مع Vite على المنفذ `3000`:

```bash
npm run dev
```

ثم افتح المتصفح على: `http://localhost:3000`

### تشغيل نسخة الإنتاج الكاملة (الخادم + الواجهة)
1. ابنِ ملفات الواجهة الأمامية أولاً:
   ```bash
   npm run build
   ```
2. شغّل الخادم في وضع الإنتاج:
   ```bash
   NODE_ENV=production npm start
   ```

---

## 4. طريقة بناء نسخة الإنتاج ومجلد المخرجات

لبناء حزمة الويب النهائية للإنتاج:

```bash
npm run build
```

### مجلد ملفات الإنتاج
تُحفظ جميع ملفات الإنتاج الجاهزة للنشر أو التضمين داخل مجلد:

```text
dist/
```

ويشمل المجلد تلقائياً:
- `dist/index.html`
- `dist/assets/` (ملفات JavaScript و CSS المضغوطة + خطوط `@fontsource/tajawal` و `@fontsource/amiri` و `@fontsource/ibm-plex-mono` المضمنة محلياً)
- `dist/src/assets/images/` (جميع صور المعالم الأثرية المحلية بصيغة `.jpg`)
- `dist/favicon.ico`

---

## 5. طريقة إضافة Capacitor وبناء تطبيق Android

المشروع يتضمن بالفعل إعدادات Capacitor (`capacitor.config.json`) ومجلد `android/` جاهزاً.

### أ) في حال أردت إعادة إعداد Capacitor من البداية على مشروع ويب جديد:

1. ثبّت حزم Capacitor:
   ```bash
   npm install @capacitor/core @capacitor/cli @capacitor/android
   ```
2. أنشئ ملف التهيئة `capacitor.config.json` (موجود مسبقاً في المشروع):
   ```bash
   npx cap init "مسار الآثار" "org.afaq.arabjourney" --web-dir dist
   ```
3. أضف منصة Android (موجودة مسبقاً في مجلد `android/`):
   ```bash
   npx cap add android
   ```

### ب) تحديث ملفات Android بعد أي تعديل (المشروع جاهز حالياً):

1. ابنِ نسخة الإنتاج وزامنها مع مجلد `android/`:
   ```bash
   npm run build
   npx cap sync android
   ```
   *(أو مباشرة عبر الاختصار: `npm run cap:sync`)*

2. لربط تطبيق Android بخادم خلفي مستضاف (اختياري فقط إذا أردت تفعيل الذكاء الاصطناعي داخل APK):
   أنشئ ملف `.env.production` وضع رابط خادمك الآمن HTTPS قبل تنفيذ `npm run cap:sync`:
   ```env
   VITE_API_BASE_URL="https://your-backend-domain.com"
   ```
   *(ممنوع وضع `GEMINI_API_KEY` في `.env.production` أو في ملفات الواجهة الأمامية؛ يجب أن يبقى المفتاح على الخادم فقط).*

3. افتح المشروع في Android Studio لبناء APK / AAB:
   ```bash
   npx cap open android
   ```
   أو عبر سطر الأوامر من داخل مجلد `android/`:
   ```bash
   cd android
   ./gradlew assembleDebug
   ```
   لإنشاء نسخة إصدار موقّعة (`Release`)، انسخ `keystore.properties.example` إلى `android/keystore.properties` وأضف بيانات التوقيع ثم نفّذ:
   ```bash
   cd android
   ./gradlew assembleRelease
   ```

---

## هيكل المشروع

```text
.
├── android/                  # مشروع Android الأصلي (Capacitor)
├── public/                   # ملفات عامة ثابتة (favicon.ico)
├── src/
│   ├── assets/images/        # صور المعالم الأثرية المضمنة محلياً
│   ├── components/           # مكونات الواجهة العربية التفاعلية
│   ├── data/                 # بيانات الدول الـ 6 والمعالم الـ 24 والأسئلة
│   ├── hooks/                # إدارة التخزين المحلي وحالة الشبكة
│   ├── lib/                  # جسر Capacitor والروابط الآمنة
│   ├── types/                # تعريفات TypeScript
│   ├── App.tsx               # المكون الرئيسي وإدارة التنقل
│   ├── index.css             # تنسيقات Tailwind CSS والخطوط
│   └── main.tsx              # نقطة الدخول واستيراد الخطوط المحلية
├── capacitor.config.json     # إعدادات Capacitor (webDir: "dist")
├── index.html                # ملف HTML الرئيسي (RTL)
├── package.json              # الاعتمادات وأوامر التشغيل والبناء
├── server.ts                 # خادم Express والوسيط الآمن لـ Gemini API
├── tsconfig.json             # إعدادات TypeScript
├── vite.config.ts            # إعدادات Vite ونسخ الأصول المحلية
├── .env.example              # نموذج متغيرات البيئة (بدون أسرار)
└── README.md                 # دليل التثبيت والتشغيل والتصدير
```
