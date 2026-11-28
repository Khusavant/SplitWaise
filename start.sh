#!/usr/bin/env bash
set -e

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$DIR"

PORT="${PORT:-3001}"
echo "=========================================================="
echo "      🚀 Launching SplitWaise Production Server"
echo "=========================================================="
echo "• Database: Supabase PostgreSQL (Cloud) / SQLite (Local)"
echo "• Project: khusavantlesss"
echo "• Port: http://localhost:$PORT"
echo "=========================================================="

# Build production assets if missing
if [ ! -d "dist" ]; then
  echo "📦 Building frontend bundle..."
  npm run build
fi

# Run unified server
export PORT="$PORT"
npx tsx src/server/index.ts
