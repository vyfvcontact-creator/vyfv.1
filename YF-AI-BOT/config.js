import dotenv from 'dotenv';
dotenv.config();

export const config = {
  // Bot Configuration
  botName: process.env.BOT_NAME || 'YF AI BOT',
  botVersion: '1.0.0',
  prefix: process.env.BOT_PREFIX || '/',
  language: process.env.BOT_LANGUAGE || 'ar',

  // Admin Configuration
  adminId: process.env.ADMIN_ID || '201234567890@s.whatsapp.net',
  adminPassword: process.env.ADMIN_PASSWORD || 'YFADMIN12',

  // AI API Keys
  groqApiKey: process.env.GROQ_API_KEY || '',
  geminiApiKey: process.env.GEMINI_API_KEY || '',

  // Offline Mode
  offlineMode: process.env.OFFLINE_MODE === 'true' || false,
  offlineMessage:
    process.env.OFFLINE_MESSAGE ||
    '⚠️ هذا الشخص غير متاح الآن (نائم أو لا يتوفر على انترنت).',

  // Default Messages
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
  },

  // Database Configuration
  dbType: process.env.DB_TYPE || 'json',
  dbPath: './users.json',

  // Cache Configuration
  cacheEnabled: true,
  cacheTTL: 300000, // 5 minutes in milliseconds

  // Bot Signature
  botSignature: '✨ YF AI BOT',

  // Rate Limiting
  rateLimitEnabled: true,
  rateLimitWindow: 60000, // 1 minute
  rateLimitMax: 20, // 20 requests per minute

  // Session Configuration
  sessionDir: './session',
  sessionRetry: 5,
};

export default config;
