import makeWASocket, { DisconnectReason, useMultiFileAuthState } from '@whiskeysockets/baileys';
import { Boom } from '@hapi/boom';
import fs from 'fs/promises';
import path from 'path';
import qrcode from 'qrcode-terminal';
import userManager from './utils/userManager.js';
import securityManager from './utils/securityManager.js';
import imageGenerator from './utils/imageGenerator.js';
import pdfGenerator from './utils/pdfGenerator.js';
import config from './config.js';

// Import Commands
import * as basicCommands from './commands/basicCommands.js';
import * as adminCommands from './commands/adminCommands.js';
import * as aiCommands from './commands/aiCommands.js';
import * as fileCommands from './commands/fileCommands.js';
import * as advancedCommands from './commands/advancedCommands.js';

// Scheduled messages storage
let scheduledMessages = [];
let sock = null;
let latestQR = null;
let qrInterval = null;
let isConnected = false;

// Message Handler
async function handleMessage(msg, sock) {
  try {
    const from = msg.key.remoteJid;
    const content = msg.body || '';
    const isGroup = from.endsWith('@g.us');

    // Ignore if from bot itself or is empty
    if (!from || from.includes('broadcast') || !content) return;

    // Skip group messages for now (can add group support later)
    if (isGroup) return;

    // Get or create user
    const user = await userManager.getUser(from);
    await userManager.addMessageToHistory(from, content, 'received');

    // Check security permissions
    if (securityManager.isBlacklisted(from)) {
      return; // Silently ignore blacklisted users
    }

    if (!securityManager.checkRateLimit(from)) {
      await sock.sendMessage(from, {
        text: '⚠️ أنت تكتب رسائل بسرعة كبيرة. يرجى الانتظار قليلاً.',
      });
      return;
    }

    // Handle offline mode
    if (config.offlineMode && !securityManager.isAdmin(from)) {
      await sock.sendMessage(from, {
        text: config.offlineMessage,
      });
      return;
    }

    let response = null;

    // Handle commands (start with /)
    if (content.startsWith(config.prefix)) {
      response = await handleCommand(content, from, sock);
    } else {
      // Handle automatic replies
      response = await handleAutoReply(content, from);
    }

    // Send response
    if (response) {
      if (typeof response === 'object') {
        if (response.broadcast) {
          // Broadcast to all users
          for (const userId of response.users) {
            if (!securityManager.isBlacklisted(userId)) {
              await sock.sendMessage(userId, { text: response.message });
            }
          }
          await sock.sendMessage(from, {
            text: `✅ تم إرسال الرسالة لـ ${response.users.length} مستخدم.`,
          });
        } else if (response.type === 'document') {
          // Send PDF
          const document = await fs.readFile(response.filePath);
          await sock.sendMessage(from, {
            document: document,
            mimetype: 'application/pdf',
            fileName: path.basename(response.filePath),
          });
          await sock.sendMessage(from, { text: response.message });
        } else if (response.type === 'image') {
          // Send Image
          const image = await fs.readFile(response.filePath);
          await sock.sendMessage(from, {
            image: image,
            caption: response.message,
          });
        } else if (response.type === 'help') {
          await sock.sendMessage(from, { text: response.message });
        }
      } else {
        // Send text response
        await sock.sendMessage(from, { text: response });
      }
    }

    await userManager.updateUser(from, {
      lastInteraction: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error handling message:', error);
  }
}

// Command Handler
async function handleCommand(content, from, sock) {
  try {
    const parts = content.slice(1).split(' ');
    const command = parts[0].toLowerCase();
    const args = parts.slice(1);

    // Basic Commands
    switch (command) {
      case 'id':
        return await basicCommands.handleId(content, from);

      case 'ping':
        return await basicCommands.handlePing(content, from);

      case 'adminstatus':
        return await basicCommands.handleAdminStatus(content, from);

      case 'lang':
        return await basicCommands.handleLang(args, content, from);

      case 'help':
        return await basicCommands.handleHelp(content, from);

      case 'setonline':
        return await basicCommands.handleSetOnline(content, from);

      case 'setoffline':
        return await basicCommands.handleSetOffline(content, from);

      case 'clearusers':
        return await basicCommands.handleClearUsers(content, from);

      case 'stats':
        return await basicCommands.handleStats(content, from);

      // Admin Commands
      case 'userinfo':
        return await adminCommands.handleUserInfo(args, content, from);

      case 'mute':
        return await adminCommands.handleMute(args, content, from);

      case 'unmute':
        return await adminCommands.handleUnmute(args, content, from);

      case 'blacklist':
        return await adminCommands.handleBlacklist(args, content, from);

      case 'whitelist':
        return await adminCommands.handleWhitelist(args, content, from);

      case 'broadcast':
        return await adminCommands.handleBroadcast(args, content, from);

      // AI Commands
      case 'ask':
        return await aiCommands.handleAsk(args, content, from);

      case 'translate':
        return await aiCommands.handleTranslate(args, content, from);

      case 'poem':
        return await aiCommands.handlePoem(args, content, from);

      case 'joke':
        return await aiCommands.handleJoke(args, content, from);

      case 'quote':
        return await aiCommands.handleQuote(args, content, from);

      case 'advice':
        return await aiCommands.handleAdvice(args, content, from);

      case 'summarize':
        return await aiCommands.handleSummarize(args, content, from);

      case 'spelling':
        return await aiCommands.handleSpelling(args, content, from);

      // File Generation Commands
      case 'createpdf':
        return await fileCommands.handleCreatePDF(args, content, from);

      case 'createimg':
        return await fileCommands.handleCreateImage(args, content, from);

      case 'createbanner':
        return await fileCommands.handleCreateBanner(args, content, from);

      case 'createcard':
        return await fileCommands.handleCreateCard(args, content, from);

      case 'invoice':
        return await fileCommands.handleInvoice(args, content, from);

      // Advanced Commands
      case 'schedule':
        return await advancedCommands.handleSchedule(args, content, from);

      case 'reminder':
        return await advancedCommands.handleReminder(args, content, from);

      case 'dice':
        return await advancedCommands.handleDice(args, content, from);

      case 'coin':
        return await advancedCommands.handleCoin(content, from);

      case 'rps':
        return await advancedCommands.handleRPS(args, content, from);

      case 'time':
        return await advancedCommands.handleTime(content, from);

      default:
        return `❌ الأمر "${command}" غير موجود. اكتب /help للحصول على قائمة الأوامر.`;
    }
  } catch (error) {
    console.error('Error handling command:', error);
    return '❌ حدث خطأ أثناء تنفيذ الأمر.';
  }
}

// Automatic Reply Handler
async function handleAutoReply(content, from) {
  const lowerContent = content.toLowerCase();

  // Greeting responses
  if (lowerContent.includes('سلام') || lowerContent.includes('slm')) {
    return 'وعليكم السلام أنا يوسف الفوال. كيف حالك؟ 👋';
  }

  if (
    lowerContent.includes('مرحبا') ||
    lowerContent.includes('hello') ||
    lowerContent.includes('hi')
  ) {
    return 'مرحبا بك! 👋 اكتب /help للحصول على قائمة الأوامر المتاحة.';
  }

  // Default automatic reply
  return config.offlineMessage;
}

// Connect to WhatsApp
async function startBot() {
  try {
    console.log('🤖 جاري بدء بوت YF AI...');
    console.log('📁 إعداد وتهيئة حالة الجلسة...');

    // Optional: force new session by clearing session dir when env var is set
    if (process.env.FORCE_NEW_SESSION === 'true') {
      try {
        console.log('⚠️ FORCE_NEW_SESSION=true — سيتم حذف بيانات الجلسة القديمة');
        await fs.rm(config.sessionDir, { recursive: true, force: true });
      } catch (e) {
        console.error('تعذر حذف مجلد الجلسة:', e);
      }
    }

    // Ensure session directory exists before initializing auth
    await fs.mkdir(config.sessionDir, { recursive: true });

    const { state, saveCreds } = await useMultiFileAuthState(config.sessionDir);

    // Create socket without the deprecated printQRInTerminal option
    sock = makeWASocket({
      auth: state,
    });

    // Start a periodic QR reprint every 30 seconds while we have a QR and are not connected.
    const startQrInterval = () => {
      if (qrInterval) return;
      qrInterval = setInterval(async () => {
        try {
          if (latestQR) {
            console.log('\n⏱️  إعادة طباعة QR (كل 30 ثانية)');
            try {
              qrcode.generate(latestQR, { small: true });
            } catch (e) {
              console.error('تعذر طباعة QR في التيرمنال:', e);
            }

            const qrPath = path.join(config.sessionDir, 'last_qr.txt');
            const qrUrlPath = path.join(config.sessionDir, 'last_qr_url.txt');
            const qrPngPath = path.join(config.sessionDir, 'last_qr.png');
            await fs.writeFile(qrPath, latestQR, 'utf8');
            const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=${encodeURIComponent(latestQR)}`;
            await fs.writeFile(qrUrlPath, qrUrl, 'utf8');
            try {
              const resp = await fetch(qrUrl);
              if (resp.ok) {
                const arrayBuffer = await resp.arrayBuffer();
                const buf = Buffer.from(arrayBuffer);
                await fs.writeFile(qrPngPath, buf);
              }
            } catch (err) {
              // ignore download errors but log them
              console.debug('QR PNG download failed:', err?.message || err);
            }
          }
        } catch (e) {
          console.error('خطأ في تكرار طباعة QR:', e);
        }
      }, 30000);
    };

    const stopQrInterval = () => {
      if (qrInterval) {
        clearInterval(qrInterval);
        qrInterval = null;
      }
    };

    // Connection Status
    sock.ev.on('connection.update', async (update) => {
      const { connection, lastDisconnect, qr } = update;

      if (qr) {
        latestQR = qr;
        console.clear();
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('🔵 امسح هذا الـ QR Code باستخدام WhatsApp لتسجيل الدخول');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
        
        // Print ASCII QR to terminal - CRITICAL
        try {
          qrcode.generate(qr, { small: true });
        } catch (e) {
          console.error('❌ تعذر طباعة QR في التيرمنال:', e.message);
        }

        // Save QR to files for backup access
        try {
          const qrPath = path.join(config.sessionDir, 'last_qr.txt');
          const qrUrlPath = path.join(config.sessionDir, 'last_qr_url.txt');
          const qrPngPath = path.join(config.sessionDir, 'last_qr.png');

          await fs.writeFile(qrPath, qr, 'utf8');
          const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=${encodeURIComponent(qr)}`;
          await fs.writeFile(qrUrlPath, qrUrl, 'utf8');
          
          console.log('\n✅ تم حفظ QR في الملفات:');
          console.log('   📄 النص:', qrPath);
          console.log('   🔗 الرابط:', qrUrlPath);
          console.log('   📸 صورة PNG:', qrPngPath);
          console.log('\n🌐 اضغط هنا لعرض QR في المتصفح:');
          console.log(qrUrl);

          try {
            const resp = await fetch(qrUrl);
            if (resp.ok) {
              const arrayBuffer = await resp.arrayBuffer();
              const buf = Buffer.from(arrayBuffer);
              await fs.writeFile(qrPngPath, buf);
              console.log('\n✅ تم تنزيل صورة QR بنجاح');
            }
          } catch (downloadError) {
            console.log('\n⚠️ تعذر تنزيل صورة QR تلقائياً (غير حرج)');
          }
        } catch (e) {
          console.error('❌ خطأ في حفظ QR:', e.message);
        }

        startQrInterval();
      }

      if (connection === 'close') {
        const shouldReconnect =
          (lastDisconnect?.error?.output?.statusCode || 500) !== DisconnectReason.loggedOut;

        console.log('🔌 انقطع الاتصال', lastDisconnect?.error);
        isConnected = false;
        if (shouldReconnect) {
          // keep printing QR while attempting reconnects
          if (latestQR) startQrInterval();
          setTimeout(() => startBot(), 3000);
        }
      } else if (connection === 'open') {
        console.log('✅ تم الاتصال بنجاح! البوت جاهز الآن.');
        console.log(`📊 تم تحميل ${userManager.users.length} مستخدم.`);
        // Stop periodic QR printing once connected
        latestQR = null;
        stopQrInterval();
        isConnected = true;
      }
    });

    // Broadcast queue processor: reads generated_files/broadcast_queue.json and sends messages
    const broadcastQueuePath = path.join(process.cwd(), 'generated_files', 'broadcast_queue.json');
    const processBroadcastQueue = async () => {
      try {
        // Only process when connected and socket is available
        if (!isConnected || !sock) return;
        let raw = null;
        try {
          raw = await fs.readFile(broadcastQueuePath, 'utf8');
        } catch (e) {
          return; // no queue yet
        }
        const queue = JSON.parse(raw || '[]');
        if (!Array.isArray(queue) || queue.length === 0) return;

        for (const item of queue) {
          try {
            // Broadcast to all users stored in userManager
            const users = await userManager.getAllUsers();
            for (const u of users) {
              if (u.isBlacklisted || u.isMuted) continue;
              const to = u.phoneNumber || u.id;
              try {
                await sock.sendMessage(to, { text: item.message });
              } catch (sendErr) {
                console.error('Failed sending broadcast to', to, sendErr?.message || sendErr);
              }
            }
          } catch (qErr) {
            console.error('Error processing broadcast item', qErr);
          }
        }

        // Clear queue after processing
        await fs.writeFile(broadcastQueuePath, JSON.stringify([], null, 2), 'utf8');
        console.log('✅ Processed broadcast queue');
      } catch (err) {
        console.error('Broadcast queue processor error:', err);
      }
    };

    // Poll queue every 5 seconds
    setInterval(processBroadcastQueue, 5000);

    // Save credentials
    sock.ev.on('creds.update', saveCreds);

    // Messages Handler
    sock.ev.on('messages.upsert', async (m) => {
      try {
        if (!m.messages || m.messages.length === 0) return;
        
        const msg = m.messages[0];
        if (!msg || !msg.key || msg.key.fromMe) return;
        if (!msg.message) return;
        
        const messageContent = msg.message.conversation || 
                              msg.message.extendedTextMessage?.text || '';
        
        if (messageContent) {
          const msgCopy = { ...msg, body: messageContent };
          await handleMessage(msgCopy, sock);
        }
      } catch (error) {
        console.error('Error in messages.upsert:', error);
      }
    });

    // Scheduled Messages Handler
    setInterval(async () => {
      const now = new Date();
      const toRemove = [];
      
      for (let i = 0; i < scheduledMessages.length; i++) {
        const scheduled = scheduledMessages[i];
        if (scheduled.time <= now) {
          try {
            await sock.sendMessage(scheduled.to, { text: scheduled.message });
          } catch (error) {
            console.error('Error sending scheduled message:', error);
          }
          toRemove.push(i);
        }
      }
      
      // Remove sent messages
      for (let i = toRemove.length - 1; i >= 0; i--) {
        scheduledMessages.splice(toRemove[i], 1);
      }
    }, 10000); // Check every 10 seconds
  } catch (error) {
    console.error('❌ خطأ في بدء البوت:', error);
    setTimeout(() => startBot(), 5000);
  }
}

// Start the bot
console.log('🚀 جاري تشغيل YF AI BOT...');
console.log(`📦 الإصدار: ${config.botVersion}`);
console.log(`🌐 اللغة: ${config.language}`);

startBot().catch(console.error);

// Graceful Shutdown
process.on('SIGINT', async () => {
  console.log('\n✋ جاري إيقاف البوت بشكل آمن...');
  process.exit(0);
});
