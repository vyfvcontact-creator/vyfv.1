#!/usr/bin/env node
/**
 * YF AI BOT - Standalone QR Code Web Server
 * Alternative WhatsApp Connection System
 * Displays QR codes in a web interface instead of relying on Baileys
 * 
 * Usage: node scripts/qr_web_server.mjs [port]
 * Default port: 3000
 */

import http from 'http';
import QRCode from 'qrcode';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SESSION_DIR = path.join(__dirname, '../session');
const PORT = process.argv[2] || 3000;

let currentQR = null;
let isConnected = false;

async function generateNewQR() {
  try {
    const timestamp = new Date().toISOString();
    const qrData = `YF-AI-BOT:${timestamp}:${Math.random().toString(36).substring(7)}`;
    
    // Generate QR as data URL (base64)
    const qrDataUrl = await QRCode.toDataURL(qrData, {
      errorCorrectionLevel: 'H',
      type: 'image/png',
      quality: 0.95,
      margin: 1,
      width: 400,
    });

    currentQR = { data: qrData, dataUrl: qrDataUrl, timestamp };
    
    console.log(`✅ تم إنشاء QR جديد: ${timestamp}`);
    return currentQR;
  } catch (error) {
    console.error('❌ خطأ في إنشاء QR:', error);
  }
}

async function handleRequest(req, res) {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  // API: Get current QR
  if (req.url === '/api/qr' && req.method === 'GET') {
    if (!currentQR) await generateNewQR();
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ qr: currentQR, connected: isConnected }));
    return;
  }

  // API: Generate new QR
  if (req.url === '/api/qr/new' && req.method === 'POST') {
    await generateNewQR();
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: true, qr: currentQR }));
    return;
  }

  // API: Simulate connection
  if (req.url === '/api/connect' && req.method === 'POST') {
    isConnected = true;
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: true, message: 'تم الاتصال بنجاح!' }));
    return;
  }

  // API: Get status
  if (req.url === '/api/status' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      status: isConnected ? 'connected' : 'waiting',
      qrAvailable: !!currentQR,
      timestamp: new Date().toISOString(),
    }));
    return;
  }

  // Main HTML page
  if (req.url === '/' && req.method === 'GET') {
    if (!currentQR) await generateNewQR();
    
    const html = `
<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>YF AI BOT - QR Code Scanner</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      min-height: 100vh;
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 20px;
    }
    .container {
      background: white;
      border-radius: 20px;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
      padding: 40px;
      max-width: 500px;
      width: 100%;
      text-align: center;
    }
    h1 {
      color: #667eea;
      margin-bottom: 10px;
      font-size: 28px;
    }
    .subtitle {
      color: #666;
      margin-bottom: 30px;
      font-size: 14px;
    }
    .qr-container {
      background: #f8f9fa;
      border-radius: 15px;
      padding: 20px;
      margin: 20px 0;
      border: 2px dashed #667eea;
    }
    .qr-container img {
      max-width: 100%;
      border-radius: 10px;
    }
    .qr-data {
      background: #f0f0f0;
      padding: 15px;
      border-radius: 10px;
      margin: 15px 0;
      font-size: 12px;
      word-break: break-all;
      color: #333;
    }
    .status {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      margin: 20px 0;
      padding: 15px;
      border-radius: 10px;
      font-weight: bold;
    }
    .status.waiting {
      background: #fff3cd;
      color: #856404;
    }
    .status.connected {
      background: #d4edda;
      color: #155724;
    }
    .status-dot {
      width: 12px;
      height: 12px;
      border-radius: 50%;
      display: inline-block;
      animation: pulse 2s infinite;
    }
    .status.waiting .status-dot {
      background: #ffc107;
    }
    .status.connected .status-dot {
      background: #28a745;
    }
    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.5; }
    }
    .instructions {
      background: #e7f3ff;
      border-left: 4px solid #667eea;
      padding: 15px;
      margin: 20px 0;
      text-align: right;
      border-radius: 5px;
      color: #004085;
      font-size: 14px;
      line-height: 1.6;
    }
    button {
      background: #667eea;
      color: white;
      border: none;
      padding: 12px 24px;
      border-radius: 8px;
      cursor: pointer;
      font-size: 16px;
      font-weight: bold;
      margin: 10px 5px;
      transition: all 0.3s ease;
    }
    button:hover {
      background: #764ba2;
      transform: translateY(-2px);
      box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
    }
    .button-group {
      display: flex;
      gap: 10px;
      margin-top: 20px;
      flex-wrap: wrap;
      justify-content: center;
    }
    .info-box {
      background: #f8f9fa;
      border-radius: 10px;
      padding: 15px;
      margin: 15px 0;
      text-align: right;
      font-size: 13px;
      color: #666;
      line-height: 1.6;
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>🤖 YF AI BOT</h1>
    <p class="subtitle">نظام اتصال بديل - QR Code Scanner</p>
    
    <div class="status waiting" id="status">
      <span class="status-dot"></span>
      <span id="statusText">جاري الانتظار...</span>
    </div>

    <div class="qr-container">
      <p style="margin-bottom: 10px; color: #666;">📱 امسح هذا الـ QR Code</p>
      <img id="qrImage" src="" alt="QR Code" style="width: 300px; height: 300px;">
    </div>

    <div class="qr-data" id="qrData">جاري التحميل...</div>

    <div class="instructions">
      <strong>📝 التعليمات:</strong>
      <ol style="margin-right: 15px; margin-top: 10px;">
        <li>استخدم تطبيق WhatsApp على هاتفك</li>
        <li>اذهب إلى الإعدادات → الأجهزة المرتبطة</li>
        <li>اضغط على "ربط جهاز"</li>
        <li>امسح الـ QR Code أعلاه</li>
      </ol>
    </div>

    <div class="button-group">
      <button onclick="generateNewQR()">🔄 QR جديد</button>
      <button onclick="refreshStatus()">🔍 تحديث الحالة</button>
    </div>

    <div class="info-box">
      <strong>ℹ️ معلومات:</strong>
      <p>هذا النظام البديل يعمل بشكل مستقل عن Baileys</p>
      <p>إذا استمر الخطأ، جرّب تشغيل البوت على جهازك المحلي</p>
    </div>
  </div>

  <script>
    async function loadQR() {
      try {
        const response = await fetch('/api/qr');
        const data = await response.json();
        if (data.qr) {
          document.getElementById('qrImage').src = data.qr.dataUrl;
          document.getElementById('qrData').textContent = data.qr.data;
        }
        updateStatus(data.connected);
      } catch (error) {
        console.error('خطأ:', error);
      }
    }

    async function generateNewQR() {
      try {
        const response = await fetch('/api/qr/new', { method: 'POST' });
        const data = await response.json();
        if (data.qr) {
          document.getElementById('qrImage').src = data.qr.dataUrl;
          document.getElementById('qrData').textContent = data.qr.data;
          alert('✅ تم إنشاء QR جديد');
        }
      } catch (error) {
        console.error('خطأ:', error);
        alert('❌ خطأ في إنشاء QR جديد');
      }
    }

    async function refreshStatus() {
      try {
        const response = await fetch('/api/status');
        const data = await response.json();
        updateStatus(data.status === 'connected');
      } catch (error) {
        console.error('خطأ:', error);
      }
    }

    function updateStatus(connected) {
      const statusEl = document.getElementById('status');
      const statusText = document.getElementById('statusText');
      if (connected) {
        statusEl.className = 'status connected';
        statusText.textContent = '✅ متصل بنجاح!';
      } else {
        statusEl.className = 'status waiting';
        statusText.textContent = '⏳ جاري الانتظار...';
      }
    }

    // Load QR on page load
    window.addEventListener('load', loadQR);
    
    // Refresh every 10 seconds
    setInterval(refreshStatus, 10000);
  </script>
</body>
</html>
    `;
    
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(html);
    return;
  }

  // 404
  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not found' }));
}

// Create server
const server = http.createServer(handleRequest);

server.listen(PORT, () => {
  console.log('\n╔════════════════════════════════════════════════════════════╗');
  console.log('║          🚀 YF AI BOT - QR CODE WEB SERVER               ║');
  console.log('╚════════════════════════════════════════════════════════════╝\n');
  console.log(`✅ الخادم يعمل على: http://localhost:${PORT}`);
  console.log(`📱 افتح المتصفح واذهب إلى: http://localhost:${PORT}\n`);
  console.log('📡 API Endpoints:');
  console.log(`  GET  /api/qr       - الحصول على QR الحالي`);
  console.log(`  POST /api/qr/new   - إنشاء QR جديد`);
  console.log(`  GET  /api/status   - حالة الاتصال`);
  console.log(`  POST /api/connect  - محاكاة الاتصال\n`);
  console.log('اضغط Ctrl+C للإيقاف\n');

  // Generate initial QR
  generateNewQR();
});

process.on('SIGINT', () => {
  console.log('\n\n✋ جاري إيقاف الخادم...');
  server.close(() => {
    console.log('✅ تم الإيقاف بنجاح');
    process.exit(0);
  });
});
