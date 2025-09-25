# Docker 開發環境設定指南

## 目錄

- [環境需求](#環境需求)
- [快速開始](#快速開始)
- [環境變數設定](#環境變數設定)
- [常用指令](#常用指令)
- [開發流程](#開發流程)
- [疑難排解](#疑難排解)

## 環境需求

- Docker 20.10+
- Docker Compose 2.0+
- Node.js 22.18.0 (使用 nvm 管理)

## 快速開始

1. 複製環境變數範例檔：

   ```bash
   cp .env.example .env
   ```

2. 啟動開發環境：

   ```bash
   # 切換到正確的 Node.js 版本
   nvm use v22.18.0

   # 啟動服務
   docker-compose up -d
   ```

3. 服務網址：
   - API: http://localhost:3000
   - 資料庫: localhost:3306

## 環境變數設定

編輯 `.env` 檔案設定您的環境變數：

```env
# 應用程式設定
NODE_ENV=development
API_PORT=3000

# JWT 設定
JWT_SECRET=your_jwt_secret_here
JWT_EXPIRES_IN=1d

# 資料庫設定
DB_HOST=db
DB_PORT=3306
DB_NAME=blog
DB_USER=bloguser
DB_PASSWORD=blogpass
DB_ROOT_PASSWORD=rootpassword

# Prisma 資料庫連線 (自動生成)
DATABASE_URL="mysql://${DB_USER}:${DB_PASSWORD}@${DB_HOST}:${DB_PORT}/${DB_NAME}?connection_limit=5"

# 上傳設定
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=10
```

## 常用指令

### 開發環境

```bash
# 啟動開發環境
docker-compose up -d

# 查看日誌
docker-compose logs -f api

# 進入容器
docker-compose exec api sh

# 停止服務
docker-compose down
```

### 生產環境

```bash
# 建置並啟動生產環境
docker-compose -f docker-compose.prod.yml up -d --build

# 查看服務狀態
docker-compose -f docker-compose.prod.yml ps

# 停止服務
docker-compose -f docker-compose.prod.yml down
```

## 開發流程

### 資料庫遷移

```bash
# 注意：開發環境的 docker-compose.yml 已設定自動執行遷移
# 如需手動建立新的遷移檔案
docker-compose exec api npx prisma migrate dev --name <migration_name>

# 重設資料庫
docker-compose down -v
docker-compose up -d
```

### 資料庫管理

```bash
# 開啟 Prisma Studio
docker-compose exec api npx prisma studio

# 執行 SQL 查詢
docker-compose exec db mysql -u root -p${DB_ROOT_PASSWORD}
```

## 疑難排解

### 1. 建置失敗

```bash
# 清除所有 Docker 快取
docker system prune -a

# 重新建置開發環境
docker-compose up -d --build

# 重新建置生產環境
docker-compose -f docker-compose.prod.yml up -d --build
```

### 2. 資料庫連線問題

檢查資料庫服務狀態：

```bash
docker-compose logs -f db
```

### 3. 權限問題

如果遇到檔案權限問題：

```bash
# 在專案根目錄執行
chmod -R 777 ./prisma
```

## 注意事項

1. 開發時請使用 `NODE_ENV=development` 以啟用 hot-reload
2. 所有資料庫變更都應該通過 Prisma 遷移來管理
3. 提交代碼前請確保在本地測試通過

## 進階設定

### 使用不同的環境變數檔案

```bash
docker-compose --env-file .env.production up -d
```

### 查看容器資源使用情況

```bash
docker stats
```

### 清理未使用的資源

```bash
docker system prune
```

---

最後更新：2025-09-24
