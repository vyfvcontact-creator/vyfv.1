# YF AI BOT - Configuration Guide

## 📋 الإعدادات الأساسية

### البيئة (Environment Variables)

انسخ `.env.example` إلى `.env` وأضف بيانات API الخاصة بك:

```env
# مفاتيح API
GROQ_API_KEY=sk_xxxxxxxxxxxxx
GEMINI_API_KEY=AIzaSyxxxxxxxxxxxxxx

# معلومات Admin
ADMIN_ID=201234567890@s.whatsapp.net
ADMIN_PASSWORD=YFADMIN12

# إعدادات البوت
BOT_NAME=YF AI BOT
BOT_PREFIX=/
BOT_LANGUAGE=ar
BOT_VERSION=1.0.0

# الوضع Offline
OFFLINE_MODE=false
OFFLINE_MESSAGE=⚠️ هذا الشخص غير متاح الآن (نائم أو لا يتوفر على انترنت).

# نوع قاعدة البيانات
DB_TYPE=json
```

---

## 🔐 الحصول على مفاتيح API

### 1️⃣ Groq API Key

**الخطوات:**
1. اذهب إلى https://console.groq.com
2. سجل دخول أو أنشئ حساباً
3. اذهب إلى "API Keys"
4. انقر على "Create API Key"
5. انسخ المفتاح

**المفتاح يبدو هكذا:**
```
gsk_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

### 2️⃣ Google Gemini API Key

**الخطوات:**
1. اذهب إلى https://makersuite.google.com/app/apikey
2. سجل دخول بحسابك Google
3. انقر على "Create API Key"
4. اختر "Create API key in new project"
5. انسخ المفتاح

**المفتاح يبدو هكذا:**
```
AIzaSyxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

---

## 👤 إعداد معرف Admin

### الحصول على معرف WhatsApp

1. قم بتشغيل البوت مرة واحدة
2. أرسل أي رسالة من حسابك
3. سيظهر معرفك في قاعدة البيانات

**صيغة المعرف:**
```
201234567890@s.whatsapp.net
```

حيث:
- `201234567890` = رقمك (بدون الرمز +)
- `@s.whatsapp.net` = خادم WhatsApp

---

## ⚙️ إعدادات البوت المتقدمة

### تغيير بادئة الأوامر

في `config.js`:
```javascript
prefix: '/'  // أو '!', '#', إلخ
```

### تفعيل وضع Offline

```env
OFFLINE_MODE=true
OFFLINE_MESSAGE=رسالة مخصصة هنا
```

### تغيير اللغة الافتراضية

```env
BOT_LANGUAGE=en  # أو 'ar'
```

### تعديل كود Admin

```env
ADMIN_PASSWORD=MY_SECURE_PASSWORD
```

---

## 🗄️ نوع قاعدة البيانات

### الخيار 1: JSON (الافتراضي)

```env
DB_TYPE=json
```

**المميزات:**
- ✅ سهل الاستخدام
- ✅ لا يحتاج تثبيتًا إضافيًا
- ✅ جيد للبوتات الصغيرة والمتوسطة

**التحديات:**
- ❌ بطيء مع عدد كبير من المستخدمين
- ❌ لا يدعم استعلامات معقدة

### الخيار 2: SQLite (مستقبل)

```env
DB_TYPE=sqlite
```

**المميزات:**
- ✅ أسرع من JSON
- ✅ استعلامات متقدمة
- ✅ جيد للبوتات الكبيرة

---

## 🎛️ تخصيص الرسائل

في `config.js`:

```javascript
defaultMessages: {
  ar: {
    greetings: 'وعليكم السلام، مرحباً بك!',
    unauthorized: '❌ أنت غير مرخص',
    error: '❌ حدث خطأ',
    notFound: '❌ الأمر غير موجود',
    adminOnly: '⛔ للمسؤولين فقط',
  },
  en: {
    greetings: 'Hello!',
    unauthorized: '❌ Unauthorized',
    error: '❌ Error',
    notFound: '❌ Command not found',
    adminOnly: '⛔ Admin only',
  },
}
```

---

## 🔄 إعدادات الأداء

في `config.js`:

```javascript
// تفعيل الكاش
cacheEnabled: true
cacheTTL: 300000  // 5 دقائق

// تفعيل Rate Limiting
rateLimitEnabled: true
rateLimitWindow: 60000  // دقيقة واحدة
rateLimitMax: 20  // 20 طلب في الدقيقة
```

---

## 📱 إعدادات Replit

### بدء البوت على Replit

1. انسخ المشروع إلى Replit
2. أضف ملف `.env` مع المفاتيح
3. اضغط "Run"

### إبقاء البوت مشغولاً

استخدم خدمة مثل:
- **UptimeRobot** (مجاني)
- **Replit Teams Pro** (مدفوع)
- **Keep Alive Script** (مجاني)

---

## 🧪 اختبار الإعدادات

### تشغيل بسيط

```bash
npm start
```

### تشغيل مع مراقبة الملفات

```bash
npm run dev
```

---

## ✅ قائمة التحقق

- [ ] ملف `.env` تم إنشاؤه وملؤه
- [ ] Groq API Key صحيح
- [ ] Gemini API Key صحيح
- [ ] معرف Admin صحيح
- [ ] npm install تم بنجاح
- [ ] npm start يعمل بدون أخطاء
- [ ] QR Code يظهر
- [ ] البوت يستقبل الرسائل

---

## 🆘 استكشاف الأخطاء

### خطأ: "API key not valid"

**الحل:**
- تحقق من المفتاح في .env
- تأكد من عدم وجود مسافات إضافية
- استخدم مفتاح جديد

### خطأ: "Cannot find module"

**الحل:**
```bash
npm install
npm install --save-dev
```

### خطأ: "QR Code not showing"

**الحل:**
- تأكد من أن Terminal يدعم الألوان
- استخدم Replit أو VS Code

---

**استمتع بـ YF AI BOT! 🚀**
