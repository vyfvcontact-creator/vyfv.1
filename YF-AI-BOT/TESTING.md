# 🧪 Testing & Performance Guide

## اختبار البوت

### 1️⃣ اختبار الوحدات (Unit Tests)

```javascript
// test/userManager.test.js
import userManager from '../utils/userManager.js';

async function testUserManager() {
  console.log('🧪 Testing UserManager...');

  // إضافة مستخدم
  const user = await userManager.addUser('201234567890@s.whatsapp.net', 'Test User');
  console.log('✅ User created:', user.id);

  // الحصول على المستخدم
  const retrieved = await userManager.getUser('201234567890@s.whatsapp.net');
  console.log('✅ User retrieved:', retrieved.name);

  // تحديث المستخدم
  await userManager.updateUser('201234567890@s.whatsapp.net', { language: 'en' });
  console.log('✅ User updated');

  // الإحصائيات
  const stats = userManager.getStats();
  console.log('✅ Stats:', stats);
}

testUserManager();
```

### 2️⃣ اختبار الأوامر

```javascript
// test/commands.test.js
import * as basicCommands from '../commands/basicCommands.js';
import * as aiCommands from '../commands/aiCommands.js';

async function testCommands() {
  console.log('🧪 Testing Commands...');

  // اختبار الأمر id
  const idResult = await basicCommands.handleId('', '201234567890@s.whatsapp.net');
  console.log('✅ /id command:', idResult);

  // اختبار الأمر ask
  const askResult = await aiCommands.handleAsk(['ما', 'هو', 'الذكاء', 'الاصطناعي؟'], '', '201234567890@s.whatsapp.net');
  console.log('✅ /ask command:', askResult);

  // اختبار الأمر lang
  const langResult = await basicCommands.handleLang(['en'], '', '201234567890@s.whatsapp.net');
  console.log('✅ /lang command:', langResult);
}

testCommands();
```

### 3️⃣ اختبار الأمان

```javascript
// test/security.test.js
import securityManager from '../utils/securityManager.js';

function testSecurity() {
  console.log('🧪 Testing Security...');

  // اختبر التحقق من Admin
  const isAdmin = securityManager.isAdmin('201234567890@s.whatsapp.net');
  console.log('✅ Admin check:', isAdmin);

  // اختبر القائمة السوداء
  securityManager.addToBlacklist('201987654321@s.whatsapp.net');
  const isBlacklisted = securityManager.isBlacklisted('201987654321@s.whatsapp.net');
  console.log('✅ Blacklist check:', isBlacklisted);

  // اختبر حد الطلبات
  for (let i = 0; i < 5; i++) {
    const allowed = securityManager.checkRateLimit('201234567890@s.whatsapp.net');
    console.log(`✅ Rate limit check ${i+1}:`, allowed);
  }
}

testSecurity();
```

---

## 📊 قياس الأداء

### 1️⃣ سرعة الاستجابة

```javascript
// قياس الوقت
async function measurePerformance() {
  console.time('total_response_time');

  const user = await userManager.getUser('201234567890@s.whatsapp.net');
  console.timeLog('total_response_time', 'Got user');

  const response = await AIManager.askQuestion('مرحبا');
  console.timeLog('total_response_time', 'Got AI response');

  console.timeEnd('total_response_time');
}
```

### 2️⃣ استخدام الذاكرة

```javascript
// قياس الذاكرة
console.log('Memory usage:');
const used = process.memoryUsage();
for (let key in used) {
  console.log(`${key} ${Math.round(used[key] / 1024 / 1024)} MB`);
}
```

### 3️⃣ استخدام CPU

```bash
# مراقبة استخدام CPU
top -p $(pgrep -f "node index.js")
```

---

## ✅ قائمة اختبار شاملة

### قبل النشر

- [ ] تم تثبيت جميع المكتبات
- [ ] ملف .env يحتوي على جميع المفاتيح
- [ ] تم اختبار الأوامر الأساسية
- [ ] تم اختبار الأوامر الإدارية
- [ ] تم اختبار أوامر AI
- [ ] تم اختبار إنشاء الملفات
- [ ] تم التحقق من الأمان
- [ ] تم مسح الأخطاء

### أثناء التشغيل

- [ ] البوت يتصل بـ WhatsApp
- [ ] QR Code يظهر بشكل صحيح
- [ ] يمكن استقبال الرسائل
- [ ] يمكن إرسال الرسائل
- [ ] الأوامر تعمل بشكل صحيح
- [ ] البيانات تُحفظ بشكل صحيح
- [ ] الأداء مقبول
- [ ] لا توجد رسائل خطأ

---

## 🚀 نصائح التحسين

### 1️⃣ استخدام الكاش بحكمة

```javascript
// كاش البيانات
const cacheManager = {
  cache: new Map(),
  set: (key, value, ttl = 300000) => {
    cacheManager.cache.set(key, value);
    setTimeout(() => cacheManager.cache.delete(key), ttl);
  },
  get: (key) => cacheManager.cache.get(key),
};
```

### 2️⃣ تقليل الاستدعاءات

```javascript
// تجميع الطلبات
const batchRequests = async (requests) => {
  const results = await Promise.all(requests);
  return results;
};
```

### 3️⃣ استخدام الفهرسة

```javascript
// إضافة فهارس للبيانات
const indexedUsers = {};
for (const user of users) {
  indexedUsers[user.phoneNumber] = user;
}
```

### 4️⃣ التوازي

```javascript
// معالجة متوازية
const results = await Promise.all([
  task1(),
  task2(),
  task3()
]);
```

---

## 📈 معايير الأداء

| المقياس | الهدف | الحد الأدنى |
|--------|-------|-----------|
| وقت الاستجابة | < 500ms | < 2s |
| استخدام الذاكرة | < 100MB | < 500MB |
| استخدام CPU | < 10% | < 50% |
| عدد الأخطاء | 0 | < 1% |

---

## 🔍 مراقبة البوت

### استخدام Monitoring

```javascript
// مراقبة الأداء
setInterval(() => {
  const stats = userManager.getStats();
  const memory = process.memoryUsage();
  
  console.log('📊 Bot Stats:', {
    users: stats.totalUsers,
    messages: stats.totalMessages,
    memory: Math.round(memory.heapUsed / 1024 / 1024) + 'MB'
  });
}, 60000); // كل دقيقة
```

### Logging

```javascript
// تسجيل الأحداث
const log = (level, message, data = {}) => {
  console.log(`[${new Date().toISOString()}] ${level}: ${message}`, data);
};

log('INFO', 'Bot started');
log('WARN', 'High memory usage', { memory: '150MB' });
log('ERROR', 'Connection failed', { error: err.message });
```

---

**اختبر جيداً قبل النشر! 🧪**
