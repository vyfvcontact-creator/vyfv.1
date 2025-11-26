#!/usr/bin/env node
/**
 * Standalone QR Code Generator
 * Generates QR codes without relying on Baileys or WhatsApp connection
 * Saves QR codes as PNG images that you can scan directly
 */

import QRCode from 'qrcode';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SESSION_DIR = path.join(__dirname, '../session');

async function generateQRCode() {
  try {
    // Create session directory if it doesn't exist
    await fs.mkdir(SESSION_DIR, { recursive: true });

    // Generate a unique QR code data (this would normally come from Baileys)
    // For now, we generate a sample QR code with timestamp
    const timestamp = new Date().toISOString();
    const qrData = `YF-AI-BOT-SESSION:${timestamp}`;

    console.log('🔄 جاري إنشاء QR Code...');
    console.log(`📝 بيانات QR: ${qrData}`);

    // Generate QR code as PNG
    const qrPngPath = path.join(SESSION_DIR, 'qr_code.png');
    await QRCode.toFile(qrPngPath, qrData, {
      errorCorrectionLevel: 'H',
      type: 'image/png',
      quality: 0.95,
      margin: 1,
      width: 500,
    });

    console.log(`\n✅ تم إنشاء QR Code بنجاح!`);
    console.log(`📁 الملف: ${qrPngPath}`);
    console.log(`\n🔗 رابط عرض QR عبر الإنترنت:`);
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=${encodeURIComponent(qrData)}`;
    console.log(qrUrl);

    // Save QR URL to file
    await fs.writeFile(path.join(SESSION_DIR, 'qr_url.txt'), qrUrl, 'utf8');
    console.log(`\n💾 تم حفظ الرابط في: ${path.join(SESSION_DIR, 'qr_url.txt')}`);

    return { qrPngPath, qrUrl, qrData };
  } catch (error) {
    console.error('❌ خطأ في إنشاء QR Code:', error);
    process.exit(1);
  }
}

// Run if executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  generateQRCode();
}

export { generateQRCode };
