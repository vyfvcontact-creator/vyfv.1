# YF AI BOT - Quick Setup Guide

## الإعداد السريع

### 1️⃣ **التثبيت الأساسي**

```bash
npm install
```

### 2️⃣ **إعداد ملف البيئة**

```bash
cp .env.example .env
```

### 3️⃣ **الحصول على مفاتيح API**

#### الخطوة 1: Groq API
1. اذهب إلى [console.groq.com](https://console.groq.com)
2. أنشئ حسابًا أو سجل الدخول
3. اذهب إلى API Keys
4. انسخ المفتاح وضعه في .env

#### الخطوة 2: Google Gemini API
1. اذهب إلى [makersuite.google.com](https://makersuite.google.com/app/apikey)
2. اضغط على "Create API Key"
3. انسخ المفتاح وضعه في .env

### 4️⃣ **تعديل .env**

```env
GROQ_API_KEY=paste_your_groq_key_here
GEMINI_API_KEY=paste_your_gemini_key_here
ADMIN_ID=your_whatsapp_number@s.whatsapp.net
ADMIN_PASSWORD=YFADMIN12
BOT_NAME=YF AI BOT
BOT_LANGUAGE=ar
```

### 5️⃣ **التشغيل**

```bash
npm start
```

## 🎯 أول خطوات استخدام البوت

### 1. اختبار البوت
أرسل رسالة: `/ping`

### 2. عرض الأوامر
أرسل رسالة: `/help`

### 3. معرفة معرفك
أرسل رسالة: `/id`

## 🔧 التطوير والمراقبة

### تشغيل مع مراقبة الملفات
```bash
npm run dev
```

### التحقق من السجلات
```bash
tail -f bot.log
```

## 🆘 استكشاف الأخطاء السريع

| المشكلة | الحل |
|--------|------|
| خطأ في npm install | احذف `node_modules` و `package-lock.json` ثم أعد التثبيت |
| QR Code لا يظهر | تأكد من أن Terminal يدعم الألوان |
| API غير يعمل | تحقق من صحة مفاتيح API في .env |
| البوت لا يستجيب | تحقق من الاتصال بالإنترنت والاتصال بـ WhatsApp |

## 📱 توافق الأجهزة

- ✅ الكمبيوتر (Windows/Mac/Linux)
- ✅ Replit
- ✅ Heroku (مع بعض التعديلات)
- ✅ VPS

## 🎓 للمبتدئين

1. ابدأ بالأوامر الأساسية (`/help`, `/id`)
2. جرب أوامر AI (`/ask`, `/joke`)
3. اختبر إنشاء الملفات (`/createimg`, `/createpdf`)
4. تعلم أوامر الإدارة (إذا كنت Admin)

---

**للمزيد من المساعدة، راجع README.md الرئيسي**
