import config from '../config.js';
import userManager from '../utils/userManager.js';
import securityManager from '../utils/securityManager.js';

// Storage for scheduled messages and reminders
let schedules = [];
let reminders = [];

export async function handleSchedule(args, msg, from) {
  if (!securityManager.isAdmin(from)) {
    return config.defaultMessages[config.language].adminOnly;
  }

  // Format: /schedule HH:MM "message"
  const time = args[0];
  const message = args.slice(1).join(' ');

  if (!time || !message) {
    return '❌ الاستخدام الصحيح: /schedule HH:MM "الرسالة"';
  }

  const [hours, minutes] = time.split(':').map(Number);

  if (isNaN(hours) || isNaN(minutes)) {
    return '❌ صيغة الوقت غير صحيحة. استخدم HH:MM';
  }

  const now = new Date();
  const scheduledTime = new Date();
  scheduledTime.setHours(hours, minutes, 0, 0);

  if (scheduledTime <= now) {
    scheduledTime.setDate(scheduledTime.getDate() + 1);
  }

  schedules.push({
    id: Date.now(),
    time: scheduledTime,
    message: message,
    active: true,
  });

  return `✅ تم جدولة الرسالة في الساعة ${time}`;
}

export async function handleReminder(args, msg, from) {
  // Format: /reminder 5 "reminder text"
  const minutes = parseInt(args[0]);
  const reminderText = args.slice(1).join(' ');

  if (isNaN(minutes) || !reminderText) {
    return '❌ الاستخدام الصحيح: /reminder 5 "نص التذكير"';
  }

  const user = await userManager.getUser(from);

  reminders.push({
    id: Date.now(),
    userId: from,
    username: user.name,
    reminderText: reminderText,
    time: Date.now() + minutes * 60 * 1000,
    active: true,
  });

  return `✅ سيتم تذكيرك بـ: ${reminderText}\nبعد ${minutes} دقيقة`;
}

export async function handleListSchedules(msg, from) {
  if (!securityManager.isAdmin(from)) {
    return config.defaultMessages[config.language].adminOnly;
  }

  if (schedules.length === 0) {
    return '📅 لا توجد رسائل مجدولة';
  }

  let list = '📅 *الرسائل المجدولة*\n\n';
  schedules.forEach((schedule) => {
    const time = schedule.time.toLocaleTimeString('ar-SA');
    list += `⏰ ${time}\n📝 ${schedule.message}\n\n`;
  });

  return list;
}

export async function handleCancelSchedule(args, msg, from) {
  if (!securityManager.isAdmin(from)) {
    return config.defaultMessages[config.language].adminOnly;
  }

  const scheduleId = parseInt(args[0]);

  if (isNaN(scheduleId)) {
    return '❌ معرف الرسالة غير صحيح';
  }

  const index = schedules.findIndex((s) => s.id === scheduleId);

  if (index === -1) {
    return '❌ لم يتم العثور على الرسالة المجدولة';
  }

  schedules.splice(index, 1);
  return '✅ تم إلغاء الرسالة المجدولة';
}

export async function handleWeather(args, msg, from) {
  const city = args.join(' ');

  if (!city) {
    return '❌ يرجى إدخال اسم المدينة. مثال: /weather القاهرة';
  }

  // This would require an API integration (e.g., OpenWeatherMap)
  return `🌤️ خدمة الطقس تتطلب تكاملاً مع OpenWeatherMap API`;
}

export async function handleNews(args, msg, from) {
  const topic = args.join(' ') || 'عام';

  // This would require an API integration (e.g., NewsAPI)
  return `📰 خدمة الأخبار تتطلب تكاملاً مع NewsAPI`;
}

export async function handleConvert(args, msg, from) {
  // Format: /convert 100 USD to EUR
  const amount = parseFloat(args[0]);
  const from_currency = args[1]?.toUpperCase();
  const to_currency = args[3]?.toUpperCase();

  if (isNaN(amount) || !from_currency || !to_currency) {
    return '❌ الاستخدام الصحيح: /convert 100 USD to EUR';
  }

  // This would require an API integration (e.g., ExchangeRate API)
  return `💱 خدمة التحويل تتطلب تكاملاً مع ExchangeRate API`;
}

export async function handleMath(args, msg, from) {
  const expression = args.join(' ');

  if (!expression) {
    return '❌ يرجى إدخال تعبير رياضي. مثال: /math 2 + 2';
  }

  try {
    // Simple math evaluation (with security considerations)
    const allowedChars = /^[0-9+\-*/.().\s]*$/;

    if (!allowedChars.test(expression)) {
      return '❌ تعبير رياضي غير صالح';
    }

    // Use Function constructor safely
    const result = Function('"use strict"; return (' + expression + ')')();

    if (typeof result === 'number') {
      return `🔢 النتيجة: ${result}`;
    }

    return '❌ النتيجة ليست رقماً';
  } catch (error) {
    return '❌ خطأ في التعبير الرياضي';
  }
}

export async function handleDice(args, msg, from) {
  const sides = parseInt(args[0]) || 6;

  if (sides < 2 || sides > 100) {
    return '❌ عدد الأوجه يجب أن يكون بين 2 و 100';
  }

  const result = Math.floor(Math.random() * sides) + 1;
  return `🎲 لقد رمت نردة برقم ${sides}...\n\n🎯 النتيجة: ${result}`;
}

export async function handleCoin(msg, from) {
  const result = Math.random() < 0.5 ? 'صورة' : 'كتابة';
  return `🪙 رمية النقود...\n\n✨ النتيجة: ${result}`;
}

export async function handleRPS(args, msg, from) {
  // Rock, Paper, Scissors
  const playerChoice = args[0]?.toLowerCase();
  const choices = ['rock', 'paper', 'scissors'];
  const choicesAr = ['حجر', 'ورقة', 'مقص'];

  if (!choices.includes(playerChoice) && !choicesAr.includes(playerChoice)) {
    return `❌ اختر: rock/paper/scissors أو حجر/ورقة/مقص\nمثال: /rps rock`;
  }

  const computerChoice = choices[Math.floor(Math.random() * choices.length)];
  let result = '';

  if (playerChoice === computerChoice || choicesAr.indexOf(playerChoice) === choices.indexOf(computerChoice)) {
    result = 'تعادل! 🤝';
  } else if (
    (playerChoice === 'rock' && computerChoice === 'scissors') ||
    (playerChoice === 'حجر' && computerChoice === 'scissors') ||
    (playerChoice === 'paper' && computerChoice === 'rock') ||
    (playerChoice === 'ورقة' && computerChoice === 'rock') ||
    (playerChoice === 'scissors' && computerChoice === 'paper') ||
    (playerChoice === 'مقص' && computerChoice === 'paper')
  ) {
    result = 'أنت فزت! 🎉';
  } else {
    result = 'الكمبيوتر فاز! 🤖';
  }

  return `🎮 لعبة الحجر والورقة والمقص\n\nاختيارك: ${playerChoice}\nاختيار البوت: ${computerChoice}\n\n${result}`;
}

export async function handleBirthdayReminder(args, msg, from) {
  const name = args[0];
  const date = args[1]; // Format: DD/MM

  if (!name || !date) {
    return '❌ الاستخدام الصحيح: /birthday اسم DD/MM';
  }

  const user = await userManager.getUser(from);

  // Store birthday reminder
  if (!user.birthdays) {
    user.birthdays = [];
  }

  user.birthdays.push({ name, date });
  await userManager.updateUser(from, { birthdays: user.birthdays });

  return `✅ تم حفظ تاريخ ميلاد ${name}`;
}

export async function handleTime(msg, from) {
  const user = await userManager.getUser(from);
  const timezone = user.timezone || 'UTC';

  const now = new Date();
  const time = now.toLocaleTimeString('ar-SA', { timeZone: timezone });
  const date = now.toLocaleDateString('ar-SA', { timeZone: timezone });

  return `🕐 الوقت الحالي\n\n⏰ ${time}\n📅 ${date}\n🌍 المنطقة: ${timezone}`;
}

export async function handleCountdown(args, msg, from) {
  const eventName = args[0];
  const eventDate = args.slice(1).join(' '); // YYYY-MM-DD format

  if (!eventName || !eventDate) {
    return '❌ الاستخدام الصحيح: /countdown اسم_الحدث YYYY-MM-DD';
  }

  const target = new Date(eventDate);
  const now = new Date();
  const diff = target - now;

  if (diff < 0) {
    return '❌ التاريخ يجب أن يكون في المستقبل';
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / 1000 / 60) % 60);

  return `⏳ العد التنازلي\n\n🎯 ${eventName}\n\n📅 ${days} يوم\n⏰ ${hours} ساعة\n⏱️ ${minutes} دقيقة`;
}

export async function handlePoll(args, msg, from) {
  // Format: /poll "question" "option1" "option2" "option3"
  return `🗳️ ميزة الاستطلاعات قيد التطوير`;
}

// Process scheduled messages and reminders
export function processScheduledMessages() {
  const now = Date.now();

  // Process reminders
  reminders = reminders.filter((reminder) => {
    if (reminder.time <= now) {
      console.log(`🔔 Reminder for ${reminder.username}: ${reminder.reminderText}`);
      return false;
    }
    return true;
  });

  // Process schedules
  schedules = schedules.filter((schedule) => {
    if (schedule.time.getTime() <= now) {
      console.log(`📅 Scheduled message: ${schedule.message}`);
      return false;
    }
    return true;
  });
}
