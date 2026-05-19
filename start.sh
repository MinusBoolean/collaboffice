#!/bin/bash
echo "🚀 AI Dev Platform"
if [ ! -f .env ]; then cp .env.example .env; echo "请编辑 .env 配置 ANTHROPIC_KEY"; fi
pnpm install
node server.js
