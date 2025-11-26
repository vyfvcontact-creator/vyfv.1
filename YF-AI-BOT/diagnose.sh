#!/bin/bash

# YF AI BOT - Diagnostic Script

echo "╔═══════════════════════════════════════════════════════╗"
echo "║        🤖 YF AI BOT - System Check 🤖              ║"
echo "╚═══════════════════════════════════════════════════════╝"
echo ""

# Check Node.js
echo "✅ Node.js:"
node --version

# Check npm
echo "✅ npm:"
npm --version

# Check project structure
echo ""
echo "✅ Project Structure:"
echo "   • index.js ...... $([ -f index.js ] && echo 'OK' || echo 'MISSING')"
echo "   • config.js .... $([ -f config.js ] && echo 'OK' || echo 'MISSING')"
echo "   • package.json . $([ -f package.json ] && echo 'OK' || echo 'MISSING')"
echo "   • .env ......... $([ -f .env ] && echo 'OK' || echo 'MISSING')"

echo ""
echo "✅ Directories:"
echo "   • commands/ .... $([ -d commands ] && echo 'OK' || echo 'MISSING')"
echo "   • ai/ ......... $([ -d ai ] && echo 'OK' || echo 'MISSING')"
echo "   • utils/ ...... $([ -d utils ] && echo 'OK' || echo 'MISSING')"

echo ""
echo "✅ Command Files:"
echo "   • basicCommands.js ......... $([ -f commands/basicCommands.js ] && echo 'OK' || echo 'MISSING')"
echo "   • adminCommands.js ......... $([ -f commands/adminCommands.js ] && echo 'OK' || echo 'MISSING')"
echo "   • aiCommands.js ............ $([ -f commands/aiCommands.js ] && echo 'OK' || echo 'MISSING')"
echo "   • fileCommands.js .......... $([ -f commands/fileCommands.js ] && echo 'OK' || echo 'MISSING')"
echo "   • advancedCommands.js ...... $([ -f commands/advancedCommands.js ] && echo 'OK' || echo 'MISSING')"

echo ""
echo "✅ AI Files:"
echo "   • groq.js ................... $([ -f ai/groq.js ] && echo 'OK' || echo 'MISSING')"
echo "   • gemini.js ................. $([ -f ai/gemini.js ] && echo 'OK' || echo 'MISSING')"
echo "   • aiManager.js .............. $([ -f ai/aiManager.js ] && echo 'OK' || echo 'MISSING')"

echo ""
echo "✅ Utils Files:"
echo "   • userManager.js ............ $([ -f utils/userManager.js ] && echo 'OK' || echo 'MISSING')"
echo "   • securityManager.js ........ $([ -f utils/securityManager.js ] && echo 'OK' || echo 'MISSING')"
echo "   • pdfGenerator.js ........... $([ -f utils/pdfGenerator.js ] && echo 'OK' || echo 'MISSING')"
echo "   • imageGenerator.js ......... $([ -f utils/imageGenerator.js ] && echo 'OK' || echo 'MISSING')"

echo ""
echo "✅ Syntax Check:"
node -c index.js 2>&1 | grep -q "SyntaxError" && echo "   ❌ Syntax Error" || echo "   ✅ No Syntax Errors"

echo ""
echo "╔═══════════════════════════════════════════════════════╗"
echo "║          System check complete! ✅                   ║"
echo "╚═══════════════════════════════════════════════════════╝"
echo ""
echo "Next steps:"
echo "1. Install dependencies: npm install"
echo "2. Add API keys to .env"
echo "3. Run the bot: npm start"
echo ""
