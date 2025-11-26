# 📝 دليل التطوير - Developer Guide

## إضافة أمر جديد

### خطوات بسيطة:

#### 1. أنشئ الدالة في ملف الأوامر

```javascript
// في commands/basicCommands.js
export async function handleMyNewCommand(args, msg, from) {
  // كود الأمر هنا
  return 'الرد على المستخدم';
}
```

#### 2. أضفها في index.js

```javascript
case 'mynewcommand':
  return await basicCommands.handleMyNewCommand(args, content, from);
```

#### 3. اختبرها

أرسل: `/mynewcommand`

---

## هيكل دالة الأمر

```javascript
export async function handleCommand(args, msg, from) {
  // 1. التحقق من الصلاحيات
  if (!securityManager.isAdmin(from)) {
    return config.defaultMessages[config.language].adminOnly;
  }

  // 2. التحقق من المعاملات
  if (!args[0]) {
    return '❌ يرجى توفير المعاملات المطلوبة';
  }

  // 3. معالجة الطلب
  const result = await processRequest(args);

  // 4. إرجاع النتيجة
  return `✅ تم بنجاح: ${result}`;
}
```

---

## استخدام قواعد البيانات

### الحصول على مستخدم

```javascript
import userManager from './utils/userManager.js';

const user = await userManager.getUser(phoneNumber);
console.log(user);
```

### تحديث بيانات المستخدم

```javascript
await userManager.updateUser(phoneNumber, {
  language: 'en',
  name: 'New Name'
});
```

### إضافة رسالة إلى السجل

```javascript
await userManager.addMessageToHistory(phoneNumber, 'رسالة المستخدم', 'received');
```

---

## استخدام الذكاء الاصطناعي

### استخدام Groq

```javascript
import Groq from './ai/groq.js';

const response = await Groq.answerQuestion('ما هو الذكاء الاصطناعي؟');
```

### استخدام Gemini

```javascript
import Gemini from './ai/gemini.js';

const response = await Gemini.generateStory('قصة عن الفضاء');
```

### استخدام AI Manager

```javascript
import AIManager from './ai/aiManager.js';

// استخدام المزود الافتراضي
const response = await AIManager.askQuestion('سؤالي');

// استخدام مزود محدد
const response = await AIManager.generateResponse(
  'سؤالي',
  'السياق',
  'gemini'
);
```

---

## إنشاء ملفات

### إنشاء صورة

```javascript
import imageGenerator from './utils/imageGenerator.js';

const imagePath = await imageGenerator.generateSimpleImage(
  'النص هنا',
  'minimal'  // أنماط: 'minimal', 'gradient', 'dark'
);
```

### إنشاء PDF

```javascript
import pdfGenerator from './utils/pdfGenerator.js';

const pdfPath = await pdfGenerator.generatePDF(
  'العنوان',
  'محتوى الملف'
);
```

---

## نظام الأمان

### التحقق من الصلاحيات

```javascript
import securityManager from './utils/securityManager.js';

// هل هو Admin؟
if (securityManager.isAdmin(userId)) {
  // القيام بالإجراء
}

// هل محظور؟
if (securityManager.isBlacklisted(userId)) {
  // تجاهل
}

// هل تجاوز الحد؟
if (!securityManager.checkRateLimit(userId)) {
  return 'بطيء جداً!';
}
```

---

## إدارة البيانات

### الحصول على جميع المستخدمين

```javascript
const users = await userManager.getAllUsers();
```

### البحث عن المستخدمين

```javascript
const results = await userManager.searchUsers('يوسف');
```

### الإحصائيات

```javascript
const stats = userManager.getStats();
console.log(stats.totalUsers);
console.log(stats.totalMessages);
```

---

## معالجة الأخطاء

### الطريقة الآمنة

```javascript
export async function handleCommand(args, msg, from) {
  try {
    // الكود هنا
    return 'النتيجة';
  } catch (error) {
    console.error('Error in handleCommand:', error);
    return '❌ حدث خطأ أثناء تنفيذ الأمر';
  }
}
```

---

## الرسائل المجدولة

```javascript
// في index.js في handleMessage
scheduledMessages.push({
  to: from,
  message: 'رسالة مجدولة',
  time: new Date(Date.now() + 5 * 60 * 1000) // بعد 5 دقائق
});
```

---

## المتغيرات البيئية

### إضافة متغير بيئي جديد

1. في `.env`
```env
MY_CUSTOM_VAR=value
```

2. في `config.js`
```javascript
myCustomVar: process.env.MY_CUSTOM_VAR || 'default_value'
```

3. في الكود
```javascript
import config from './config.js';
console.log(config.myCustomVar);
```

---

## الاختبار

### اختبار الأمر يدويًا

```bash
# تشغيل البوت
npm start

# أرسل الأمر من WhatsApp
/mynewcommand arg1 arg2
```

### اختبار الدوال المنفصلة

```javascript
// في ملف اختبار منفصل
import userManager from './utils/userManager.js';

async function test() {
  const user = await userManager.getUser('201234567890@s.whatsapp.net');
  console.log(user);
}

test();
```

---

## الأداء والتحسينات

### استخدام الكاش

```javascript
// الكاش مفعل افتراضيًا
// يخزن البيانات لـ 5 دقائق
import config from './config.js';
console.log(config.cacheEnabled); // true
console.log(config.cacheTTL); // 300000 ms
```

### تنظيف الملفات القديمة

```javascript
import imageGenerator from './utils/imageGenerator.js';
import pdfGenerator from './utils/pdfGenerator.js';

// تنظيف الملفات الأقدم من 24 ساعة
imageGenerator.clearOldFiles(24);
pdfGenerator.clearOldFiles(24);
```

---

## التوثيق

### توثيق دالة جديدة

```javascript
/**
 * معالج أمر جديد
 * @param {Array} args - معاملات الأمر
 * @param {Object} msg - رسالة WhatsApp
 * @param {String} from - رقم المرسل
 * @returns {Promise<String>} - الرد على المستخدم
 */
export async function handleMyCommand(args, msg, from) {
  // الكود
}
```

---

## الدعم والمساعدة

للمزيد من المساعدة:
- راجع `README.md` الرئيسي
- ابحث في ملفات الأوامر الموجودة
- تحقق من السجلات عند حدوث خطأ

---

**Happy Coding! 🚀**
