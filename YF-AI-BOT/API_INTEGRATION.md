# API Integration Documentation

## الخدمات المدعومة

### 1️⃣ Groq API

**النموذج المستخدم:** `mixtral-8x7b-32768`

```javascript
import Groq from './ai/groq.js';

// السؤال البسيط
const response = await Groq.answerQuestion('ما هو الذكاء الاصطناعي؟');

// إنشاء قصة
const story = await Groq.generateStory('قصة عن الفضاء');

// تلخيص نص
const summary = await Groq.summarizeText('النص الطويل هنا...');

// التحقق من الإملاء
const corrected = await Groq.checkSpelling('النص مع اخطاء');

// الترجمة
const translated = await Groq.translate('Hello', 'en', 'ar');
```

**المميزات:**
- ✅ سريع جداً (استجابة فورية تقريباً)
- ✅ نموذج قوي (Mixtral 8x7B)
- ✅ مجاني مع حد محدود

**الحد المجاني:** 500 استدعاء/يوم

---

### 2️⃣ Google Gemini API

**النموذج المستخدم:** `gemini-pro`

```javascript
import Gemini from './ai/gemini.js';

// السؤال البسيط
const response = await Gemini.answerQuestion('ما هو الذكاء الاصطناعي؟');

// إنشاء قصة
const story = await Gemini.generateStory('قصة عن الحب');

// محتوى إبداعي
const poem = await Gemini.generateCreativeContent('poem', 'الطبيعة');
const joke = await Gemini.generateCreativeContent('joke', 'البرمجة');

// وصف الصورة
const description = await Gemini.describeImage('image_url_or_base64');
```

**المميزات:**
- ✅ موثوق ومشهور
- ✅ دعم الصور (في النسخة المستقبلية)
- ✅ محتوى إبداعي ممتاز

**الحد المجاني:** 60 استدعاء/دقيقة

---

### 3️⃣ Baileys (WhatsApp)

**المكتبة:** `@whiskeysockets/baileys`

```javascript
import makeWASocket, { 
  useMultiFileAuthState 
} from '@whiskeysockets/baileys';

// الاتصال
const sock = makeWASocket({ auth: state });

// الاستقبال
sock.ev.on('messages.upsert', async (m) => {
  const msg = m.messages[0];
  // معالجة الرسالة
});

// الإرسال
await sock.sendMessage(phoneNumber, { text: 'مرحبا' });

// إرسال صورة
await sock.sendMessage(phoneNumber, {
  image: buffer,
  caption: 'نص توضيحي'
});

// إرسال ملف
await sock.sendMessage(phoneNumber, {
  document: buffer,
  fileName: 'file.pdf'
});
```

---

## مدير الذكاء الاصطناعي المركزي

```javascript
import AIManager from './ai/aiManager.js';

// تعيين المزود المفضل
AIManager.setPreferredProvider('groq');  // أو 'gemini'

// الاستخدام
const response = await AIManager.askQuestion('سؤالي');

// التبديل بين المزودين
const response1 = await AIManager.generateResponse('سؤال', '', 'groq');
const response2 = await AIManager.generateResponse('سؤال', '', 'gemini');
```

---

## معالجة الأخطاء

```javascript
try {
  const response = await Groq.answerQuestion('سؤال');
  console.log(response);
} catch (error) {
  console.error('Groq API Error:', error);
  // إرسال رسالة بديلة
  return 'حدث خطأ في الحصول على الرد';
}
```

---

## حدود الخدمات

### Groq

| الحد | القيمة |
|------|--------|
| استدعاءات يومية | 500 |
| استدعاءات دقيقة | 30 |
| حجم الرسالة | 32KB |

### Gemini

| الحد | القيمة |
|------|--------|
| استدعاءات دقيقة | 60 |
| استدعاءات يومية | غير محدود |
| حجم الرسالة | 1MB |

---

## نصائح التحسين

### 1. استخدام الكاش

```javascript
// الكاش مفعل افتراضياً
config.cacheEnabled = true;
config.cacheTTL = 300000; // 5 دقائق
```

### 2. توازن الحمل

```javascript
// توزيع الطلبات بين المزودين
if (questionType === 'creative') {
  return AIManager.generateResponse(q, '', 'gemini');
} else {
  return AIManager.generateResponse(q, '', 'groq');
}
```

### 3. معالجة الأخطاء

```javascript
async function askWithFallback(question) {
  try {
    return await AIManager.generateResponse(question, '', 'groq');
  } catch (error) {
    // الرجوع للمزود البديل
    return await AIManager.generateResponse(question, '', 'gemini');
  }
}
```

---

## أمثلة متقدمة

### مثال 1: نظام الأسئلة الذكي

```javascript
export async function smartAnswer(question, userId) {
  const user = await userManager.getUser(userId);
  
  // إضافة السياق
  const context = `
    المستخدم: ${user.name}
    عدد الرسائل السابقة: ${user.messageCount}
  `;
  
  return await AIManager.generateResponse(question, context);
}
```

### مثال 2: معالجة متعددة اللغات

```javascript
export async function multiLangResponse(question, userId) {
  const user = await userManager.getUser(userId);
  const language = user.language || 'ar';
  
  const prompt = `
    الرجاء الإجابة بـ ${language === 'ar' ? 'العربية' : 'الإنجليزية'}:
    ${question}
  `;
  
  return await AIManager.generateResponse(prompt);
}
```

### مثال 3: معالجة الصور (في المستقبل)

```javascript
export async function analyzeImage(imageBuffer) {
  // هذا يتطلب Gemini Pro Vision
  const description = await Gemini.describeImage(imageBuffer);
  return description;
}
```

---

## الخدمات المستقبلية المخطط لها

- [ ] تكامل OpenWeatherMap للطقس
- [ ] تكامل NewsAPI للأخبار
- [ ] تكامل ExchangeRate API للعملات
- [ ] تكامل Spotify للموسيقى
- [ ] تكامل YouTube للفيديوهات

---

## الترخيص والشروط

### Groq

- ✅ مجاني للاستخدام غير التجاري
- ✅ حد مجاني معقول
- ✅ لا يتطلب بطاقة ائتمان

### Gemini

- ✅ مجاني مع حد معقول
- ✅ يدعم صور مجاناً
- ✅ احم مفتاح API

### Baileys

- ✅ مفتوح المصدر (GPL)
- ✅ لا يتطلب API Key
- ✅ يعتمد على بروتوكول WhatsApp

---

**للمزيد من المعلومات، راجع الدعم الرسمي لكل خدمة! 📚**
