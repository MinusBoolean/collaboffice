#!/bin/bash

echo "🚀 启动 CollabOffice 开发环境..."

# 检查 Node.js 版本
if ! command -v node &> /dev/null; then
    echo "❌ Node.js 未安装，请先安装 Node.js 20+"
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 20 ]; then
    echo "❌ Node.js 版本过低，请升级到 20+ (当前版本：$(node -v))"
    exit 1
fi

# 检查 pnpm
if ! command -v pnpm &> /dev/null; then
    echo "⚠️  pnpm 未安装，正在安装..."
    npm install -g pnpm
fi

# 安装依赖
echo "📦 安装依赖..."
pnpm install

# 检查 .env 文件
if [ ! -f "packages/backend/.env" ]; then
    echo "📝 创建后端环境变量文件..."
    cp packages/backend/.env.example packages/backend/.env
    echo "✅ 请编辑 packages/backend/.env 文件配置数据库连接"
fi

# 启动数据库迁移
echo "🗄️  执行数据库迁移..."
cd packages/backend
pnpm db:generate
cd ..

echo ""
echo "✅ 开发环境准备完成！"
echo ""
echo "📌 下一步："
echo "1. 确保 PostgreSQL 服务已启动"
echo "2. 如果还没配置数据库，请编辑 packages/backend/.env"
echo "3. 运行以下命令启动开发服务器："
echo ""
echo "   pnpm dev"
echo ""
echo "🌐 访问地址:"
echo "   前端：http://localhost:5173"
echo "   后端：http://localhost:3001"
echo ""
