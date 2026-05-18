# 多阶段构建 Dockerfile
FROM node:20-alpine AS base
RUN apk add --no-cache libc6-compat && npm install -g pnpm@8

# 安装依赖
FROM base AS deps
WORKDIR /app
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY packages/backend/package.json ./packages/backend/
COPY packages/frontend/package.json ./packages/frontend/
RUN pnpm install --frozen-lockfile

# 构建后端
FROM deps AS backend-build
WORKDIR /app
COPY packages/backend ./packages/backend
COPY packages/backend/prisma ./packages/backend/prisma
WORKDIR /app/packages/backend
RUN pnpm build

# 构建前端
FROM deps AS frontend-build
WORKDIR /app
COPY packages/frontend ./packages/frontend
WORKDIR /app/packages/frontend
RUN pnpm build

# 生产镜像
FROM base AS production
WORKDIR /app

# 复制后端
COPY --from=backend-build /app/packages/backend/dist ./packages/backend/dist
COPY --from=backend-build /app/packages/backend/node_modules ./packages/backend/node_modules
COPY --from=backend-build /app/packages/backend/package.json ./packages/backend/
COPY --from=backend-build /app/packages/backend/prisma ./packages/backend/prisma

# 复制前端构建产物
COPY --from=frontend-build /app/packages/frontend/dist ./packages/frontend/dist
COPY --from=frontend-build /app/packages/frontend/node_modules ./packages/frontend/node_modules
COPY --from=frontend-build /app/packages/frontend/package.json ./packages/frontend/

# 安装 serve 用于提供静态文件
RUN npm install -g serve prisma

ENV NODE_ENV=production
EXPOSE 3001 5173

# 启动后端和前端静态服务
CMD ["sh", "-c", "prisma migrate deploy --schema=/app/packages/backend/prisma/schema.prisma && node packages/backend/dist/index.js"]
