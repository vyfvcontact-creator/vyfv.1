import userManager from '../utils/userManager.js';
import securityManager from '../utils/securityManager.js';
import config from '../config.js';

export async function handleAdminStatus(msg, from) {
  try {
    const user = await userManager.getUser(from);

    const statusMessage = `📊 حالة البوت

🤖 اسم البوت: ${config.botName}
📦 الإصدار: ${config.botVersion}
🔧 وضع التشغيل: ${config.offlineMode ? 'Offline 🔴' : 'Online 🟢'}
🌐 لغة البوت: ${config.language === 'ar' ? 'العربية 🇸🇦' : 'الإنجليزية 🇺🇸'}

👤 معلومات المستخدم:
📱 رقمك: ${from}
🆔 معرفك: ${user.id}
📝 اسمك: ${user.name}
💬 عدد الرسائل: ${user.messageCount || 0}
⏰ آخر تفاعل: ${user.lastInteraction}
🔐 الصلاحيات: ${securityManager.isAdmin(from) ? 'Admin ⭐' : 'User 👤'}`;

    return statusMessage;
  } catch (error) {
    console.error('Error in handleAdminStatus:', error);
    return '❌ خطأ في الحصول على معلومات البوت';
  }
}

export async function handlePing(msg, from) {
  const startTime = Date.now();
  const responseTime = Date.now() - startTime;

  return `🏓 البوت يستجيب
⚡ سرعة الاستجابة: ${responseTime}ms
📊 التاريخ: ${new Date().toLocaleString('ar-SA')}`;
}

export async function handleId(msg, from) {
  try {
    const user = await userManager.getUser(from);

    return `🆔 معرفك الفريد

📱 رقم WhatsApp: ${from}
🆔 معرف النظام: ${user.id}
👤 الاسم: ${user.name}
📅 تاريخ الانضمام: ${user.joinedAt}`;
  } catch (error) {
    console.error('Error in handleId:', error);
    return '❌ خطأ في الحصول على معرفك';
  }
}

export async function handleLang(args, msg, from) {
  const newLang = args[0]?.toLowerCase() || 'ar';

  if (!['ar', 'en'].includes(newLang)) {
    return '❌ اللغات المدعومة: ar (عربي)، en (إنجليزي)';
  }

  await userManager.updateUser(from, { language: newLang });

  const messages = {
    ar: '✅ تم تغيير اللغة إلى العربية',
    en: '✅ Language changed to English',
  };

  return messages[newLang];
}

export async function handleHelp(msg, from) {
  const isAdmin = securityManager.isAdmin(from);

  const basicCommands = `
📚 *قائمة الأوامر الأساسية*

/id - عرض معرفك الفريد
/ping - اختبار سرعة البوت
/lang [ar/en] - تغيير اللغة
/adminstatus - حالة البوت ومعلوماتك
/help - عرض هذه القائمة

🤖 *أوامر الذكاء الاصطناعي*

/ask [سؤال] - اسأل الذكاء الاصطناعي
/ask --provider groq/gemini - تحديد مزود الخدمة

🎨 *أوامر الملفات*

/createpdf [نص] - إنشاء ملف PDF
/createimg [نص] - إنشاء صورة احترافية
  `;

  const adminCommands = isAdmin
    ? `

⚙️ *أوامر الإدارة*

/broadcast [رسالة] - إرسال رسالة لجميع المستخدمين
/setoffline - تفعيل وضع Offline
/setonline - تعطيل وضع Offline
/clearusers - مسح قاعدة البيانات
/userinfo [رقم] - معلومات مستخدم
/mute [رقم] - كتم مستخدم
/unmute [رقم] - رفع الكتم
/blacklist [رقم] - حظر مستخدم
/whitelist [رقم] - رفع الحظر
/schedule [وقت] [رسالة] - جدولة رسالة
    `
    : '';

  return basicCommands + adminCommands;
}

export async function handleSetOffline(msg, from) {
  if (!securityManager.isAdmin(from)) {
    return config.defaultMessages[config.language].adminOnly;
  }

  config.offlineMode = true;
  return '✅ تم تفعيل وضع Offline. سيتم الرد على جميع الرسائل برسالة محددة مسبقًا.';
}

export async function handleSetOnline(msg, from) {
  if (!securityManager.isAdmin(from)) {
    return config.defaultMessages[config.language].adminOnly;
  }

  config.offlineMode = false;
  return '✅ تم تعطيل وضع Offline. البوت في وضع Online الآن.';
}

export async function handleClearUsers(msg, from) {
  if (!securityManager.isAdmin(from)) {
    return config.defaultMessages[config.language].adminOnly;
  }

  await userManager.clearAllUsers();
  return '✅ تم مسح قاعدة البيانات بنجاح. جميع بيانات المستخدمين تم حذفها.';
}

export async function handleStats(msg, from) {
  if (!securityManager.isAdmin(from)) {
    return config.defaultMessages[config.language].adminOnly;
  }

  const stats = userManager.getStats();

  return `
📊 *إحصائيات البوت*

👥 *إجمالي المستخدمين:* ${stats.totalUsers}
💬 *إجمالي الرسائل:* ${stats.totalMessages}
🟢 *المستخدمون النشطون:* ${stats.activeUsers}
🔇 *المستخدمون المكتومون:* ${stats.mutedUsers}
⛔ *المستخدمون المحظورون:* ${stats.blacklistedUsers}
  `;
}
