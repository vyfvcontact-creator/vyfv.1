# 🐛 استكشاف الأخطاء - Troubleshooting Guide

## المشاكل الشائعة والحلول

### ❌ المشكلة: لا يظهر QR Code

**الأعراض:**
- البوت يبدأ لكن لا يظهر QR Code
- الشاشة فارغة أو تعرض "undefined"

**الحلول:**

1. **تأكد من الاتصال بالإنترنت**
   ```bash
   ping google.com
   ```

2. **استخدم Terminal يدعم الألوان**
   - قم بتشغيل البوت في VS Code أو Terminal عادي
   - تجنب الـ IDEs القديمة

3. **تحقق من التثبيت**
   ```bash
   npm install --save qrcode-terminal
   ```

4. **استخدم Replit بدلاً من الآلة المحلية**

---

### ❌ المشكلة: خطأ "Cannot find module"

**الأعراض:**
```
Error: Cannot find module 'xxx'
```

**الحلول:**

1. **أعد تثبيت المكتبات**
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   ```

2. **تأكد من وجود package.json**
   ```bash
   cat package.json
   ```

3. **تثبيت مكتبة مفقودة**
   ```bash
   npm install baileys dotenv pdfkit canvas
   ```

---

### ❌ المشكلة: خطأ "API Key not valid"

**الأعراض:**
```
Error: Invalid API Key
401 Unauthorized
```

**الحلول:**

1. **تحقق من ملف .env**
   ```bash
   cat .env
   ```

2. **تأكد من صحة المفاتيح**
   - لا توجد مسافات إضافية
   - المفتاح كامل بدون حذف أحرف
   - المفتاح لم ينتهِ صلاحيته

3. **أنشئ مفاتيح جديدة**
   - Groq: https://console.groq.com
   - Gemini: https://makersuite.google.com/app/apikey

4. **أعد تشغيل البوت**
   ```bash
   npm start
   ```

---

### ❌ المشكلة: البوت يتصل لكن لا يستقبل الرسائل

**الأعراض:**
- QR Code يظهر بشكل صحيح
- لا توجد رسائل وسيطة (logs)
- البوت لا يرد على الرسائل

**الحلول:**

1. **تحقق من الاتصال بـ WhatsApp**
   ```bash
   /ping
   ```

2. **تأكد من تسجيل الدخول بشكل صحيح**
   - امسح QR Code بهاتف نفس الرقم
   - تأكد من تسجيل الدخول بنجاح

3. **امسح جلسة البوت وأعد المحاولة**
   ```bash
   rm -rf session
   npm start
   ```

4. **تحقق من الأخطاء في السجل**
   - ابحث عن رسائل خطأ في الـ Terminal

---

### ❌ المشكلة: الأوامر لا تعمل

**الأعراض:**
- البوت يرد بـ "الأمر غير موجود"
- الأوامر لا تنفذ

**الحلول:**

1. **تحقق من البادئة**
   ```bash
   /help     # إذا كانت البادئة /
   !help     # أو ! إلخ
   ```

2. **تأكد من كتابة الأمر صحيح**
   ```bash
   /ask ما هو الذكاء الاصطناعي؟  # صحيح
   /ask                          # خطأ - بدون سؤال
   ```

3. **تحقق من الصلاحيات**
   - بعض الأوامر للمسؤولين فقط
   - جرب الأوامر الأساسية أولاً

---

### ❌ المشكلة: خطأ "Connection Timeout"

**الأعراض:**
```
Error: Connection timeout
ECONN REFUSED
```

**الحلول:**

1. **تحقق من الإنترنت**
   ```bash
   ping 8.8.8.8
   ```

2. **تحقق من الملقم**
   - قد تكون خوادم WhatsApp غير مستقرة
   - حاول مرة أخرى بعد دقائق

3. **استخدم VPN**
   - قد تكون منطقتك محظورة
   - استخدم VPN موثوق

4. **أعد تشغيل البوت**
   ```bash
   npm start
   ```

---

### ❌ المشكلة: الرسائل الطويلة لا تُرسل

**الأعراض:**
- رسائل قصيرة تُرسل بشكل طبيعي
- الرسائل الطويلة لا تُرسل

**الحلول:**

1. **اختبر برسالة قصيرة أولاً**

2. **قسّم الرسالة إلى أجزاء**
   ```javascript
   // في الكود
   const maxLength = 1000;
   if (message.length > maxLength) {
     // قسّم الرسالة
   }
   ```

3. **تأكد من الترميز الصحيح**
   - تأكد من دعم اللغة العربية

---

### ❌ المشكلة: ملفات PDF/الصور لا تُرسل

**الأعراض:**
```
Error: Cannot create PDF
Image buffer is empty
```

**الحلول:**

1. **تحقق من وجود مجلد generated_files**
   ```bash
   mkdir -p generated_files
   ```

2. **تأكد من الصلاحيات**
   ```bash
   chmod 755 generated_files
   ```

3. **تحقق من المكتبات**
   ```bash
   npm install canvas pdfkit
   ```

4. **تنظيف الملفات القديمة**
   ```javascript
   // أضف هذا في index.js
   imageGenerator.clearOldFiles(24);
   pdfGenerator.clearOldFiles(24);
   ```

---

### ❌ المشكلة: خطأ في Groq/Gemini API

**الأعراض:**
```
Error: 429 - Too Many Requests
Error: 503 - Service Unavailable
```

**الحلول:**

1. **تحقق من حدود الخدمة**
   - Groq: 500 طلب/يوم
   - Gemini: 60 طلب/دقيقة

2. **انتظر قبل إعادة المحاولة**
   ```javascript
   // أضف تأخير
   setTimeout(() => retry(), 5000);
   ```

3. **استخدم مزود بديل**
   ```javascript
   // بدلاً من Groq، استخدم Gemini
   /ask --provider gemini سؤالي
   ```

---

### ❌ المشكلة: الكاش يسبب مشاكل

**الأعراض:**
- البيانات القديمة تُعيد
- المستخدمون الجدد لا يظهرون

**الحلول:**

1. **امسح الكاش يدويًا**
   ```javascript
   userManager.cache.clear();
   ```

2. **عطّل الكاش مؤقتًا**
   ```env
   # في config.js
   cacheEnabled: false
   ```

3. **قلل مدة الكاش**
   ```javascript
   cacheTTL: 60000  // دقيقة واحدة بدلاً من 5
   ```

---

### ❌ المشكلة: الدقة منخفضة

**الأعراض:**
- البوت بطيء
- الرسائل تأخذ وقت طويل

**الحلول:**

1. **فعّل الكاش**
   ```env
   cacheEnabled: true
   ```

2. **قلل عدد الاستدعاءات**
   - استخدم AI بحكمة
   - قلل حجم البيانات

3. **استخدم مزود أسرع**
   ```bash
   # Groq أسرع من Gemini عادة
   /ask --provider groq سؤالي
   ```

4. **أضف فهرس للبيانات**
   - قد يكون SQLite أسرع من JSON

---

### ❌ المشكلة: البوت يقف بدون سبب

**الأعراض:**
- البوت لا يستجيب
- لا رسائل خطأ

**الحلول:**

1. **تحقق من الذاكرة**
   ```bash
   top  # أو Task Manager
   ```

2. **أعد تشغيل البوت**
   ```bash
   npm start
   ```

3. **استخدم عملية خلفية**
   ```bash
   nohup npm start > bot.log 2>&1 &
   ```

4. **استخدم مراقب العمليات**
   ```bash
   npm install -g pm2
   pm2 start index.js
   ```

---

### ❌ المشكلة: أخطاء الترجمة

**الأعراض:**
- النصوص العربية تظهر بشكل غريب
- الترجمة غير دقيقة

**الحلول:**

1. **تأكد من الترميز**
   ```javascript
   // في package.json
   "type": "module"
   ```

2. **استخدم UTF-8**
   ```bash
   # في Terminal
   export LANG=en_US.UTF-8
   ```

3. **اختبر مع Groq أولاً**
   - Groq أفضل مع العربية

---

## 🧪 اختبارات التحقق

### اختبار الاتصال

```bash
# اختبر الاتصال بالإنترنت
ping google.com

# اختبر الاتصال بـ Groq
curl https://api.groq.com

# اختبر الاتصال بـ Gemini
curl https://generativelanguage.googleapis.com
```

### اختبار المكتبات

```bash
# اختبر التثبيت
node -e "console.log(require.resolve('baileys'))"

# اختبر صيغة JSON
node -e "console.log(JSON.parse(require('fs').readFileSync('users.json')))"
```

### اختبار الأوامر

```bash
# ابدأ البوت
npm start

# أرسل من WhatsApp:
/id
/ping
/help
/ask مرحبا
```

---

## 📋 قائمة تفقد الأخطاء الشاملة

- [ ] اتصال الإنترنت يعمل
- [ ] ملف .env موجود وكامل
- [ ] مفاتيح API صحيحة
- [ ] node_modules موجود
- [ ] package.json سليم
- [ ] مجلد session موجود
- [ ] مجلد generated_files موجود
- [ ] Terminal يدعم الألوان
- [ ] WhatsApp محدث
- [ ] لا توجد رسائل خطأ

---

## 📞 الدعم الإضافي

### المصادر المفيدة

- 📖 [Baileys Documentation](https://github.com/WhiskeySockets/Baileys)
- 🤖 [Groq API Docs](https://console.groq.com/docs)
- 🎨 [Gemini API Docs](https://ai.google.dev/docs)
- 💬 [Stack Overflow](https://stackoverflow.com)

### الأسئلة المتكررة

**س: هل البوت آمن؟**
ج: نعم، مع الالتزام بأفضل الممارسات الأمنية

**س: هل يعمل على جميع الأنظمة؟**
ج: نعم (Windows/Mac/Linux/Replit)

**س: ما السعر؟**
ج: مجاني! (مع حدود معقولة للخدمات)

**س: هل يدعم مجموعات؟**
ج: ليس حالياً، لكن قريباً

---

**تذكر: صبرك معنا يساعد في تحسين البوت! 💪**
