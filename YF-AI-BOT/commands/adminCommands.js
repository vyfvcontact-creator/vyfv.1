import userManager from '../utils/userManager.js';
import securityManager from '../utils/securityManager.js';
import config from '../config.js';

export async function handleUserInfo(args, msg, from) {
  if (!securityManager.isAdmin(from)) {
    return config.defaultMessages[config.language].adminOnly;
  }

  const targetNumber = args[0];

  if (!targetNumber) {
    return '❌ يرجى تحديد رقم المستخدم. مثال: /userinfo 201234567890';
  }

  const targetPhone = targetNumber.includes('@') ? targetNumber : targetNumber + '@s.whatsapp.net';
  const userInfo = await userManager.getUserInfo(targetPhone);

  if (!userInfo) {
    return '❌ لم يتم العثور على المستخدم.';
  }

  return `
👤 *معلومات المستخدم*

🆔 *المعرف:* ${userInfo.id}
📝 *الاسم:* ${userInfo.name}
📱 *الرقم:* ${userInfo.phone}
📅 *تاريخ الانضمام:* ${userInfo.joinedAt}
⏰ *آخر ظهور:* ${userInfo.lastSeen}
💬 *عدد الرسائل:* ${userInfo.messages}
🌐 *اللغة:* ${userInfo.language === 'ar' ? 'العربية' : 'الإنجليزية'}
🔐 *الحالة:* ${userInfo.status}
  `;
}

export async function handleMute(args, msg, from) {
  if (!securityManager.isAdmin(from)) {
    return config.defaultMessages[config.language].adminOnly;
  }

  const targetNumber = args[0];
  const duration = args[1] ? parseInt(args[1]) * 60000 : null; // Convert to minutes

  if (!targetNumber) {
    return '❌ يرجى تحديد رقم المستخدم. مثال: /mute 201234567890 30';
  }

  const targetPhone = targetNumber.includes('@') ? targetNumber : targetNumber + '@s.whatsapp.net';
  await userManager.muteUser(targetPhone, duration);

  const durationText = duration ? ` لمدة ${args[1]} دقيقة` : ' بشكل دائم';
  return `✅ تم كتم المستخدم ${targetNumber}${durationText}.`;
}

export async function handleUnmute(args, msg, from) {
  if (!securityManager.isAdmin(from)) {
    return config.defaultMessages[config.language].adminOnly;
  }

  const targetNumber = args[0];

  if (!targetNumber) {
    return '❌ يرجى تحديد رقم المستخدم. مثال: /unmute 201234567890';
  }

  const targetPhone = targetNumber.includes('@') ? targetNumber : targetNumber + '@s.whatsapp.net';
  await userManager.unmuteUser(targetPhone);

  return `✅ تم رفع الكتم عن المستخدم ${targetNumber}.`;
}

export async function handleBlacklist(args, msg, from) {
  if (!securityManager.isAdmin(from)) {
    return config.defaultMessages[config.language].adminOnly;
  }

  const targetNumber = args[0];

  if (!targetNumber) {
    return '❌ يرجى تحديد رقم المستخدم. مثال: /blacklist 201234567890';
  }

  const targetPhone = targetNumber.includes('@') ? targetNumber : targetNumber + '@s.whatsapp.net';
  securityManager.addToBlacklist(targetPhone);
  await userManager.blacklistUser(targetPhone);

  return `⛔ تم حظر المستخدم ${targetNumber}.`;
}

export async function handleWhitelist(args, msg, from) {
  if (!securityManager.isAdmin(from)) {
    return config.defaultMessages[config.language].adminOnly;
  }

  const targetNumber = args[0];

  if (!targetNumber) {
    return '❌ يرجى تحديد رقم المستخدم. مثال: /whitelist 201234567890';
  }

  const targetPhone = targetNumber.includes('@') ? targetNumber : targetNumber + '@s.whatsapp.net';
  securityManager.removeFromBlacklist(targetPhone);
  await userManager.whitelistUser(targetPhone);

  return `✅ تم رفع الحظر عن المستخدم ${targetNumber}.`;
}

export async function handleBroadcast(args, msg, from) {
  if (!securityManager.isAdmin(from)) {
    return config.defaultMessages[config.language].adminOnly;
  }

  const message = args.join(' ');

  if (!message) {
    return '❌ يرجى إدخال الرسالة المراد بثها. مثال: /broadcast مرحبا بالجميع';
  }

  const users = await userManager.getAllUsers();

  return {
    broadcast: true,
    message: `
📢 *رسالة من الإدارة*

${message}

---
من: ${config.botName}
    `,
    users: users.map((u) => u.phoneNumber),
  };
}
