import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import fs from 'fs/promises';
import path from 'path';
import multer from 'multer';
import userManager from '../utils/userManager.js';
import securityManager from '../utils/securityManager.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;
const ADMIN_CODE = process.env.ADMIN_CODE || 'YFADMIN12';
const ADMIN_SECRET = process.env.ADMIN_SECRET || 'dev_admin_secret_change_me';

// Rate limiting: track login attempts per IP
const rateLimitMap = new Map();
const RATE_LIMIT_WINDOW = 15 * 60 * 1000; // 15 min
const RATE_LIMIT_MAX = 5; // max attempts per window

function checkRateLimit(key) {
  const now = Date.now();
  const entry = rateLimitMap.get(key) || { attempts: 0, resetTime: now + RATE_LIMIT_WINDOW };
  if (now > entry.resetTime) {
    rateLimitMap.set(key, { attempts: 1, resetTime: now + RATE_LIMIT_WINDOW });
    return true;
  }
  if (entry.attempts >= RATE_LIMIT_MAX) return false;
  entry.attempts++;
  rateLimitMap.set(key, entry);
  return true;
}

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// Security headers
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  return next();
});

// Storage for uploads
const publicDir = path.join(process.cwd(), 'public');
const uploadsDir = path.join(publicDir, 'uploads');
await fs.mkdir(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});
const upload = multer({ storage });

// Simple JWT auth middleware
function authMiddleware(req, res, next) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Missing token' });
  try {
    const payload = jwt.verify(token, ADMIN_SECRET);
    req.user = payload;
    return next();
  } catch (e) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

// POST /api/login  { code }
app.post('/api/login', (req, res) => {
  const { code } = req.body || {};
  const ip = req.ip || req.connection.remoteAddress || 'unknown';
  if (!checkRateLimit(ip)) {
    return res.status(429).json({ error: 'Too many login attempts. Try again later.' });
  }
  if (!code) return res.status(400).json({ error: 'Missing code' });
  if (code !== ADMIN_CODE) return res.status(401).json({ error: 'Invalid admin code' });
  const token = jwt.sign({ role: 'admin' }, ADMIN_SECRET, { expiresIn: '8h' });
  return res.json({ token, expiresIn: '8h' });
});

// POST /api/refresh-token (refresh JWT)
app.post('/api/refresh-token', authMiddleware, (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
  const newToken = jwt.sign({ role: 'admin' }, ADMIN_SECRET, { expiresIn: '8h' });
  return res.json({ token: newToken, expiresIn: '8h' });
});

// Protected broadcast endpoint (demo)
app.post('/api/broadcast', authMiddleware, async (req, res) => {
  const { message } = req.body || {};
  if (!message) return res.status(400).json({ error: 'Missing message' });
    // For safety: this demo logs the broadcast and also queues it for the bot to process.
    const genDir = path.join(process.cwd(), 'generated_files');
    await fs.mkdir(genDir, { recursive: true });
    const logPath = path.join(genDir, 'broadcasts.log');
    await fs.appendFile(logPath, `${new Date().toISOString()} | ${message}\n`, 'utf8');

    // Append to broadcast queue (JSON array)
    const queuePath = path.join(genDir, 'broadcast_queue.json');
    let queue = [];
    try {
      const raw = await fs.readFile(queuePath, 'utf8');
      queue = JSON.parse(raw || '[]');
    } catch (e) {
      queue = [];
    }
    const entry = { id: Date.now(), message, createdAt: new Date().toISOString() };
    queue.push(entry);
    await fs.writeFile(queuePath, JSON.stringify(queue, null, 2), 'utf8');

    return res.json({ ok: true, message: 'Broadcast queued', queued: entry });
});

// Simple stats endpoint (reads userManager data and returns real stats)
app.get('/api/stats', async (req, res) => {
  try {
    const stats = userManager.getStats();
    const uptime = process.uptime();
    return res.json({ ok: true, stats: { ...stats, uptimeSeconds: Math.floor(uptime), serverTime: new Date().toISOString() } });
  } catch (e) {
    return res.status(500).json({ error: 'Failed to read stats' });
  }
});

// GET /api/users (admin only) - list all users
app.get('/api/users', authMiddleware, async (req, res) => {
  try {
    const users = await userManager.getAllUsers();
    return res.json({ ok: true, users: users.length, data: users.slice(0, 100) }); // return first 100
  } catch (e) {
    return res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// PUT /api/users/:phone (admin only) - update user
app.put('/api/users/:phone', authMiddleware, async (req, res) => {
  try {
    const { isMuted, isBlacklisted, language } = req.body || {};
    const updates = {};
    if (isMuted !== undefined) updates.isMuted = isMuted;
    if (isBlacklisted !== undefined) updates.isBlacklisted = isBlacklisted;
    if (language) updates.language = language;
    
    const user = await userManager.updateUser(decodeURIComponent(req.params.phone), updates);
    return res.json({ ok: true, user });
  } catch (e) {
    return res.status(500).json({ error: 'Failed to update user' });
  }
});

// Upload endpoint for assets
app.post('/api/upload', authMiddleware, upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  const url = `/uploads/${path.basename(req.file.path)}`;
  return res.json({ ok: true, file: { originalName: req.file.originalname, path: req.file.path, url } });
});

// Generate a QR token (demo) and save to session folder; returns token + QR image URL
app.get('/api/qr/new', async (req, res) => {
  try {
    const token = `YF-AI-BOT-QR:${Date.now()}`;
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=${encodeURIComponent(token)}`;
    const sessionDir = path.join(process.cwd(), 'session');
    await fs.mkdir(sessionDir, { recursive: true });
    await fs.writeFile(path.join(sessionDir, 'last_qr.txt'), token, 'utf8');
    await fs.writeFile(path.join(sessionDir, 'last_qr_url.txt'), qrUrl, 'utf8');
    return res.json({ ok: true, token, qrUrl });
  } catch (e) {
    return res.status(500).json({ error: 'Failed to generate QR' });
  }
});

// Serve public static files (uploads)
app.use('/uploads', express.static(uploadsDir));

// GET /api/health - health check
app.get('/api/health', (req, res) => {
  return res.json({ ok: true, status: 'running', uptime: Math.floor(process.uptime()), timestamp: new Date().toISOString() });
});

// Basic root
app.get('/', (req, res) => res.json({ ok: true, message: 'YF-AI-BOT server running' }));

app.listen(PORT, () => console.log(`🔐 Server listening on http://localhost:${PORT}`));
