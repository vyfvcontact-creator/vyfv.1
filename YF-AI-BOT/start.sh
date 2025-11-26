#!/bin/bash

# YF AI BOT - Start Script with Keep-Alive (for Replit)

# Function to keep bot alive
keep_alive() {
  while true; do
    echo "🔄 Keeping bot alive..."
    sleep 300  # Every 5 minutes
  done
}

# Function to start the bot
start_bot() {
  echo "🤖 Starting YF AI BOT..."
  node index.js
}

# Function to handle graceful shutdown
trap_exit() {
  echo ""
  echo "⛔ Shutting down gracefully..."
  kill $BOT_PID
  exit 0
}

# Set trap for SIGINT (Ctrl+C)
trap trap_exit SIGINT

# Start the bot
start_bot &
BOT_PID=$!

# Keep the script running
wait $BOT_PID

echo "🔴 Bot stopped"
