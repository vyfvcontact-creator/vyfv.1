/* 
 * YF AI BOT - Configuration for Replit
 * 
 * This file contains Replit-specific configuration
 * to run the bot successfully on Replit platform
 */

module.exports = {
  // Replit Environment Detection
  isReplit: !!process.env.REPLIT_DB_URL,
  
  // API Configuration for Replit
  replicaConfig: {
    // Keep alive by pinging a simple endpoint
    keepAlive: true,
    
    // Session persistence on Replit
    useReplitDB: !!process.env.REPLIT_DB_URL,
  },

  // WebServer Configuration (for keeping bot alive)
  webServer: {
    enabled: true,
    port: process.env.PORT || 3000,
    host: '0.0.0.0',
  },

  // Suggested environment variables for Replit
  suggestions: {
    GROQ_API_KEY: 'Get from: https://console.groq.com',
    GEMINI_API_KEY: 'Get from: https://makersuite.google.com/app/apikey',
    ADMIN_ID: 'Your WhatsApp number@s.whatsapp.net',
    ADMIN_PASSWORD: 'YFADMIN12',
  },

  // Replit deployment instructions
  deploymentGuide: `
  📋 Deployment Steps for Replit:

  1. Go to https://replit.com
  2. Click "Create Replit"
  3. Choose "Node.js" template
  4. Upload the bot files or clone from GitHub
  5. Configure .env file with your API keys
  6. Click "Run"
  7. Keep the browser tab open or use a service like uptimerobot.com

  For permanent deployment:
  - Use Replit Teams Pro
  - Enable Always On
  - Configure background workers
  `,
};
