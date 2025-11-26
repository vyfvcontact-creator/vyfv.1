# دليل الترجمة - Translation Guide

## نظام اللغات

البوت يدعم لغتين حاليًا:
- **العربية (ar)** - اللغة الافتراضية
- **الإنجليزية (en)**

## تغيير اللغة

### من داخل البوت

```
المستخدم: /lang en
البوت: ✅ Language changed to English
```

### من ملف config.js

```javascript
language: 'ar'  // أو 'en'
```

## الرسائل الافتراضية

جميع الرسائل الافتراضية في `config.js`:

```javascript
defaultMessages: {
  ar: {
    greetings: 'وعليكم السلام أنا يوسف الفوال.',
    unauthorized: '❌ أنت غير مرخص لاستخدام هذا الأمر.',
    error: '❌ حدث خطأ أثناء تنفيذ الأمر.',
    notFound: '❌ الأمر غير موجود.',
    adminOnly: '⛔ هذا الأمر متاح للمسؤولين فقط.',
  },
  en: {
    greetings: 'Hello, I am Youssef Al-Foal.',
    unauthorized: '❌ You are not authorized to use this command.',
    error: '❌ An error occurred while executing the command.',
    notFound: '❌ Command not found.',
    adminOnly: '⛔ This command is for administrators only.',
  },
}
```

## إضافة لغة جديدة

### الخطوة 1: إضافة في config.js

```javascript
defaultMessages: {
  ar: { /* ... */ },
  en: { /* ... */ },
  fr: {  // الفرنسية - مثال
    greetings: 'Bonjour, je suis Youssef Al-Foal.',
    unauthorized: '❌ Vous n\'êtes pas autorisé à utiliser cette commande.',
    error: '❌ Une erreur s\'est produite lors de l\'exécution de la commande.',
    notFound: '❌ Commande introuvable.',
    adminOnly: '⛔ Cette commande est réservée aux administrateurs.',
  },
}
```

### الخطوة 2: تحديث الأوامر

تأكد من أن الأوامر تستخدم `config.language` للتحقق من اللغة:

```javascript
const message = config.defaultMessages[config.language].greetings;
```

## قائمة الرسائل المترجمة

### الرسائل الأساسية

| العربية | English | Français |
|---------|---------|----------|
| مرحبا | Hello | Bonjour |
| شكراً | Thank you | Merci |
| نعم | Yes | Oui |
| لا | No | Non |

### رسائل الأوامر

| العربية | English |
|---------|---------|
| ✅ تم بنجاح | ✅ Success |
| ❌ فشل | ❌ Failed |
| ⛔ ممنوع | ⛔ Forbidden |
| ⚠️ تحذير | ⚠️ Warning |

## ملفات اللغات (للمستقبل)

يمكن في المستقبل الانتقال إلى نظام ملفات منفصل:

```
locales/
├── ar.json
├── en.json
└── fr.json
```

مثال `locales/en.json`:

```json
{
  "commands": {
    "help": "Show available commands",
    "id": "Show your unique ID",
    "ping": "Test bot speed"
  },
  "messages": {
    "greeting": "Hello!",
    "error": "An error occurred",
    "success": "Success!"
  }
}
```

---

**النموذج الحالي يدعم لغات متعددة بسهولة! 🌍**
