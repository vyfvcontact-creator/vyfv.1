#!/usr/bin/env node
import qrcode from 'qrcode-terminal';
import fs from 'fs/promises';
import path from 'path';

const sessionDir = path.join(new URL('../session/', import.meta.url).pathname);
await fs.mkdir(sessionDir, { recursive: true });

const token = `YF-AI-BOT-DEBUG:${new Date().toISOString()}`;

console.log('🔄 Generating debug QR...');
try {
  qrcode.generate(token, { small: true });
} catch (e) {
  console.error('Failed to generate terminal QR:', e.message || e);
}

const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=${encodeURIComponent(token)}`;
const txtPath = path.join(sessionDir, 'debug_qr.txt');
const urlPath = path.join(sessionDir, 'debug_qr_url.txt');
const pngPath = path.join(sessionDir, 'debug_qr.png');

await fs.writeFile(txtPath, token, 'utf8');
await fs.writeFile(urlPath, qrUrl, 'utf8');
console.log(`✅ Saved debug token: ${txtPath}`);
console.log(`✅ Saved debug URL: ${urlPath}`);
console.log(`🔗 Open this in a browser to view the PNG: ${qrUrl}`);

// Try download PNG (best-effort)
try {
  const resp = await fetch(qrUrl);
  if (resp.ok) {
    const ab = await resp.arrayBuffer();
    const buf = Buffer.from(ab);
    await fs.writeFile(pngPath, buf);
    console.log(`✅ Saved PNG to: ${pngPath}`);
  } else {
    console.log('⚠️ Could not download PNG (remote service returned non-OK)');
  }
} catch (err) {
  console.log('⚠️ Could not download PNG (network may be restricted):', err.message || err);
}

console.log('\nDone. Scan the ASCII QR above or open the PNG link in your browser.');
