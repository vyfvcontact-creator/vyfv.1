#!/bin/bash

# YF AI BOT Installation Script
# This script automates the setup of YF AI BOT

echo "╔════════════════════════════════════════════════════╗"
echo "║     🤖 YF AI BOT - Installation Script 🤖        ║"
echo "║                    v1.0.0                        ║"
echo "╚════════════════════════════════════════════════════╝"
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

echo "✅ Node.js is installed: $(node -v)"
echo ""

# Install dependencies
echo "📦 Installing dependencies..."
npm install

if [ $? -eq 0 ]; then
    echo "✅ Dependencies installed successfully"
else
    echo "❌ Error installing dependencies"
    exit 1
fi

echo ""

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo "🔧 Creating .env file from template..."
    cp .env.example .env
    echo "✅ .env file created. Please edit it with your API keys."
else
    echo "⚠️  .env file already exists. Skipping..."
fi

echo ""

# Create session directory
mkdir -p session
echo "✅ Session directory created"

# Create generated_files directory
mkdir -p generated_files
echo "✅ Generated files directory created"

echo ""
echo "╔════════════════════════════════════════════════════╗"
echo "║          ✨ Installation Complete! ✨            ║"
echo "╚════════════════════════════════════════════════════╝"
echo ""
echo "📝 Next steps:"
echo "1. Edit .env file with your API keys"
echo "2. Run: npm start"
echo "3. Scan QR Code with WhatsApp"
echo ""
echo "For more help, see README.md"
echo ""
