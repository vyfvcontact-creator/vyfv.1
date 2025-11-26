#!/usr/bin/env bash
# Reset WhatsApp session files for YF-AI-BOT
set -euo pipefail
ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
SESSION_DIR="$ROOT_DIR/session"

echo "Stopping any running bot (you may need to stop it manually)..."

if [ -d "$SESSION_DIR" ]; then
  echo "Removing session directory: $SESSION_DIR"
  rm -rf "$SESSION_DIR"
else
  echo "No session directory found, nothing to remove."
fi

echo "Session reset complete. Start a fresh session with one of the following commands:"
echo "  # Option A: start with FORCE_NEW_SESSION env var"
echo "  FORCE_NEW_SESSION=true npm start"

echo "  # Option B: restart normally (it will create new session files if needed)"
echo "  npm start"

exit 0
