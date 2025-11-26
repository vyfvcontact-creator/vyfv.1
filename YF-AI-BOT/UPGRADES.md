# 🚀 YF AI BOT - Latest Upgrades & Improvements

## New Features & Enhancements (Latest Session)

### 1. 🔐 **Enhanced Security**
- **Rate Limiting**: Login attempts limited to 5 per 15 minutes per IP
- **Security Headers**: X-Frame-Options, X-XSS-Protection, X-Content-Type-Options
- **Token Refresh**: `/api/refresh-token` endpoint for JWT rotation
- **Environment Variables**: `ADMIN_CODE` and `ADMIN_SECRET` now in `.env`

### 2. 📊 **Real-Time Statistics & Analytics**
- Live user count, active users, total messages tracking
- Server uptime monitoring
- Bot health check endpoint: `GET /api/health`
- Real-time stats refresh every 5 seconds in dashboard

### 3. 👥 **Advanced User Management**
- `/api/users` - List all users with details
- `/api/users/:phone` - Update user status (mute, blacklist, language)
- User management UI in React dashboard
- Quick mute/unmute toggles for individual users

### 4. 📢 **Broadcast Queue System**
- Broadcasts queued in `generated_files/broadcast_queue.json`
- Bot polls queue every 5 seconds and sends to all non-muted, non-blacklisted users
- Honors user preferences and security settings
- Broadcast history logged to `generated_files/broadcasts.log`

### 5. 🎨 **Enhanced React Dashboard**
- **Multi-tab interface**: Dashboard, QR Generator, Broadcast, User Management
- **Real-time metrics**: Live cards showing user stats
- **User table**: View all users with status indicators
- **Responsive design**: Mobile-friendly layout
- **Better UX**: Loading states, error handling, confirmations

### 6. 📁 **Asset Management API**
- Protected file upload endpoint: `POST /api/upload`
- Files stored in `public/uploads/` with timestamp prefixes
- Returns CDN-ready URLs for uploaded assets

### 7. 🔲 **Improved QR System**
- Generate QR codes locally or via server
- Support for dynamic QR data input
- Download QR reports as PDF
- QR tokens saved to `session/last_qr.*`

---

## Server Endpoints Summary

| Method | Endpoint | Auth | Purpose |
|--------|----------|------|---------|
| POST | `/api/login` | ❌ | Login with admin code, get JWT |
| POST | `/api/refresh-token` | ✅ | Refresh JWT token |
| GET | `/api/health` | ❌ | Server health check |
| GET | `/api/stats` | ❌ | Get bot statistics (real-time) |
| GET | `/api/users` | ✅ | List all users |
| PUT | `/api/users/:phone` | ✅ | Update user status |
| POST | `/api/broadcast` | ✅ | Queue broadcast message |
| POST | `/api/upload` | ✅ | Upload file asset |
| GET | `/api/qr/new` | ❌ | Generate new QR token |

---

## Security Best Practices

### Before Production Deployment:

1. **Change Admin Secret**:
   ```bash
   export ADMIN_SECRET=$(node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")
   ```

2. **Use Strong Admin Code**:
   ```bash
   export ADMIN_CODE=$(openssl rand -base64 16)
   ```

3. **Enable HTTPS**: Use reverse proxy (nginx, Caddy) with SSL/TLS

4. **Rate Limiting**: Already enabled (5 attempts per 15 min per IP)

5. **CORS Configuration**: Configure allowed origins:
   ```javascript
   app.use(cors({ origin: process.env.ALLOWED_ORIGINS?.split(',') || '*' }));
   ```

6. **Add Authentication to `/api/stats`**: Currently public (see comment in code for change)

---

## How to Use

### 1. Start the Bot
```bash
cd /workspaces/codespaces-blank/YF-AI-BOT
node index.js
```

### 2. Start the Server (in another terminal)
```bash
node server/index.js
# Server runs on http://localhost:4000
```

### 3. Access Admin Dashboard
- Open React UI in browser (via Vercel/Netlify or local dev server)
- Click "Login Admin"
- Enter code: `YFADMIN12` (or your custom `ADMIN_CODE`)
- View real-time stats, manage users, send broadcasts

### 4. API Usage Examples

**Login**:
```bash
curl -X POST http://localhost:4000/api/login \
  -H "Content-Type: application/json" \
  -d '{"code":"YFADMIN12"}'
```

**Get Stats**:
```bash
curl http://localhost:4000/api/stats
```

**Send Broadcast** (requires JWT):
```bash
curl -X POST http://localhost:4000/api/broadcast \
  -H "Authorization: Bearer $JWT" \
  -H "Content-Type: application/json" \
  -d '{"message":"Hello everyone!"}'
```

---

## File Structure (Server-Related)

```
YF-AI-BOT/
├── server/
│   └── index.js (Express server with all API endpoints)
├── web/
│   └── YfAiApp.jsx (React admin dashboard)
├── generated_files/
│   ├── broadcasts.log (broadcast history)
│   └── broadcast_queue.json (pending broadcasts)
├── public/
│   └── uploads/ (uploaded assets)
├── session/
│   └── last_qr.* (latest QR files)
└── .env (credentials & config)
```

---

## Improvements Made

✅ Rate-limiting on login attempts  
✅ Security headers on all responses  
✅ JWT token refresh capability  
✅ Real-time statistics from bot data  
✅ User management (mute/unmute/block)  
✅ Broadcast queue with bot integration  
✅ Protected file uploads  
✅ Enhanced React dashboard with tabs  
✅ Responsive design for mobile  
✅ Better error handling  
✅ Loading states and confirmations  
✅ Admin code moved to environment variables  

---

## Next Steps (Optional Enhancements)

- [ ] Add database persistence for audit logs
- [ ] Implement scheduled broadcasts
- [ ] Add webhook signature verification
- [ ] Set up SSL/TLS with reverse proxy
- [ ] Add message templates system
- [ ] Implement bulk user operations
- [ ] Add analytics export (CSV/PDF)
- [ ] Set up automated backups
- [ ] Add two-factor authentication
- [ ] Implement API rate limiting per user

---

## Support

For issues or questions, check:
1. Server logs: `node server/index.js` output
2. Bot logs: `node index.js` output  
3. Network tab in browser DevTools
4. Check `.env` for correct credentials

**Version**: 1.0.0 (Enhanced)  
**Last Updated**: November 26, 2025
