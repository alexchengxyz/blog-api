# 開發階段
FROM node:22.18.0-alpine AS development

WORKDIR /app

# 啟用 pnpm
RUN corepack enable && corepack prepare pnpm@latest --activate

# 複製依賴文件
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

# 安裝所有依賴（包括開發依賴）
RUN pnpm install --frozen-lockfile

# 複製 Prisma schema 並生成 client
COPY prisma ./prisma
RUN npx prisma generate

# 複製原始碼
COPY . .

# 確保 dist 目錄存在且可寫入，然後清空它
RUN rm -rf dist && mkdir -p dist

# 構建應用程式
RUN pnpm run build

# 生產構建階段
FROM node:22.18.0-alpine AS builder

WORKDIR /app

# 啟用 pnpm
RUN corepack enable && corepack prepare pnpm@latest --activate

# 複製依賴文件
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

# 安裝生產依賴
RUN pnpm install --prod --frozen-lockfile

# 複製 Prisma schema 並生成 client
COPY prisma ./prisma
RUN npx prisma generate

# 生產階段
FROM node:22.18.0-alpine AS production

WORKDIR /app

# 安裝運行時依賴
RUN apk --no-cache add tzdata

# 設定時區
ENV TZ=Asia/Taipei

# 確保 dist 目錄存在且可寫入，然後清空它
RUN rm -rf dist && mkdir -p dist

# 從 builder 階段複製必要檔案
COPY --from=builder /app/node_modules ./node_modules
COPY --from=development /app/dist ./dist
COPY --from=development /app/prisma ./prisma

# 設定環境變數
ENV NODE_ENV=production
ENV PORT=3000
ENV NODE_OPTIONS=--max_old_space_size=2048

# 創建非 root 用戶
RUN addgroup -S appgroup && adduser -S appuser -G appgroup
RUN chown -R appuser:appgroup /app
USER appuser

# 健康檢查
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/api/health || exit 1

# 暴露端口
EXPOSE 3000

# 啟動指令
CMD ["node", "dist/main"]
