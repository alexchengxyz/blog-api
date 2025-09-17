# 部署指南

## 目錄

- [環境需求](#環境需求)
- [快速開始](#快速開始)
- [生產環境部署](#生產環境部署)
- [開發環境設置](#開發環境設置)
- [數據庫管理](#數據庫管理)
- [監控與日誌](#監控與日誌)
- [備份與恢復](#備份與恢復)
- [安全建議](#安全建議)
- [測試](#測試)
- [故障排除](#故障排除)
- [更新部署](#更新部署)
- [聯繫支持](#聯繫支持)

## 環境變數管理

### 開發環境配置

1. **基本設置**
   - 使用 `.env` 檔案管理開發環境變數
   - 確保 `.env` 已加入 `.gitignore` 中
   - 建立 `.env.example` 作為範本，包含所有必要的環境變數（不含敏感資訊）

2. **多環境配置文件**
   建議為不同環境建立專用的環境變數文件：
   - `.env.development` - 開發環境
   - `.env.test` - 測試環境
   - `.env.production` - 生產環境

### 生產環境配置

1. **安全最佳實踐**
   - 不要將 `.env` 文件提交到版本控制系統
   - 使用 CI/CD 管線注入環境變數
   - 或使用 Docker 的 `--env-file` 參數指定環境變數文件

2. **Docker Compose 多環境配置**

   ```bash
   # 開發環境
   docker-compose -f docker-compose.yml -f docker-compose.dev.yml up

   # 正式環境
   docker-compose -f docker-compose.yml -f docker-compose.prod.yml up
   ```

3. **環境變數載入順序**
   - 系統環境變數
   - `.env` 文件中的變數
   - 命令行參數
   - 容器內設置的變數

### 環境變數命名規範

- 使用大寫字母和底線
- 前綴表示所屬服務（如 `DB_`、`REDIS_`）
- 避免使用特殊字符

## 環境需求

- Docker 20.10.0 或更高版本
- Docker Compose 2.0.0 或更高版本
- Node.js 22.18.0 (必須使用此版本)
- pnpm 8.x 或更高版本
- 至少 2GB 可用記憶體
- 至少 1 個 CPU 核心
- MySQL 8.0 或更高版本

## 快速開始

### 1. 克隆倉庫

```bash
git clone <repository-url>
cd blog
```

### 2. 設置環境變數

複製範例環境變數文件並修改：

```bash
cp .env.example .env
```

編輯 `.env` 文件，根據需要修改以下變數：

```env
# 應用程式設定
NODE_ENV=development
API_PORT=3000

# 資料庫設定
DB_HOST=db
DB_PORT=3306
DB_NAME=blog
DB_USER=bloguser
DB_PASSWORD=blogpass
DB_ROOT_PASSWORD=rootpassword

# JWT 設定
JWT_SECRET=your_jwt_secret_here
JWT_EXPIRES_IN=1d

# 上傳設定
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=10
```

### 3. 生成密鑰（生產環境）

```bash
# 創建 secrets 目錄
mkdir -p secrets
chmod 700 secrets

# 生成數據庫密碼
echo "$(openssl rand -base64 32)" > secrets/db_password.txt

# 生成 JWT 密鑰
echo "$(openssl rand -base64 32)" > secrets/jwt_secret.txt

# 生成 root 密鑰
echo "$(openssl rand -base64 32)" > secrets/db_root_password.txt

# 設置文件權限
chmod 600 secrets/*
```

## 生產環境部署

### 1. 構建鏡像

```bash
docker-compose -f docker-compose.yml build
```

### 2. 執行資料庫遷移

```bash
docker-compose run --rm api npx prisma migrate deploy
```

### 3. 啟動服務

```bash
docker-compose -f docker-compose.yml up -d
```

### 4. 檢查服務狀態

```bash
# 查看容器狀態
docker-compose ps

# 查看日誌
docker-compose logs -f

# 檢查 API 健康狀態
curl http://localhost:3000/health
```

## 開發環境設置

### 1. 安裝依賴

```bash
# 安裝 pnpm (如果尚未安裝)
npm install -g pnpm

# 安裝專案依賴
pnpm install
```

### 2. 啟動開發環境

```bash
# 啟動所有服務
docker-compose up -d

# 或者使用以下命令，它會自動安裝依賴並運行遷移
docker-compose up --build
```

### 3. 初始化資料庫

```bash
# 運行 Prisma 遷移
docker-compose exec api npx prisma migrate dev --name init

# 生成 Prisma 客戶端
docker-compose exec api npx prisma generate
```

### 4. 訪問應用程式

- API 文件: http://localhost:3000/api
- 健康檢查: http://localhost:3000/health
- 資料庫管理: 使用工具連接到 localhost:3306 (使用者: bloguser, 密碼: blogpass)

## 數據庫管理

### 備份數據庫

```bash
# 備份整個資料庫
docker-compose exec db sh -c 'exec mysqldump --single-transaction --routines --triggers --add-drop-database --databases $MYSQL_DATABASE -u$MYSQL_USER -p$MYSQL_PASSWORD' > backup_$(date +%Y%m%d_%H%M%S).sql

# 只備份結構
docker-compose exec db sh -c 'exec mysqldump --no-data --routines --triggers --add-drop-database --databases $MYSQL_DATABASE -u$MYSQL_USER -p$MYSQL_PASSWORD' > structure_$(date +%Y%m%d).sql
```

### 恢復數據庫

```bash
# 恢復完整備份
docker-compose exec -T db mysql -u$MYSQL_USER -p$MYSQL_PASSWORD $MYSQL_DATABASE < backup_file.sql

# 恢復數據（不包含結構）
docker-compose exec -T db mysql -u$MYSQL_USER -p$MYSQL_PASSWORD $MYSQL_DATABASE < data_dump.sql
```

### 訪問 MySQL 命令行

```bash
docker-compose exec db mysql -u$MYSQL_USER -p$MYSQL_PASSWORD $MYSQL_DATABASE
```

## 監控與日誌

### 查看日誌

```bash
# 查看所有服務日誌
docker-compose logs -f

# 查看特定服務日誌
docker-compose logs -f api
docker-compose logs -f db

# 查看最後 100 行日誌
docker-compose logs --tail=100 -f

# 查看特定時間範圍的日誌
docker-compose logs --since 1h
```

### 監控資源使用

```bash
# 即時監控容器資源使用情況
docker stats

# 查看容器資源限制
docker container inspect <container_id> --format '{{.HostConfig.Memory}} {{.HostConfig.CpuQuota}}'

# 查看磁碟使用情況
docker system df
```

### 性能分析

````bash
# 分析 API 性能
ab -n 1000 -c 100 http://localhost:3000/health

# 監控 API 響應時間
watch -n 1 "curl -s -o /dev/null -w 'HTTP %{http_code} - %{time_total}s\n' http://localhost:3000/health"

## 安全建議

1. **定期更新**
   - 定期更新基礎鏡像和依賴包
   - 訂閱安全公告，及時修補漏洞

2. **密鑰管理**
   - 不要將 secrets 提交到版本控制
   - 使用 Docker Secrets 管理敏感信息
   - 定期輪換 JWT 密鑰和數據庫密碼
   - 限制數據庫 root 帳戶的訪問權限

3. **網路安全**
   - 配置防火牆，只開放必要的端口（HTTP/HTTPS）
   - 使用 SSL/TLS 加密傳輸
   - 限制數據庫端口的訪問（僅允許應用伺服器）
   - 啟用 MySQL 的 SSL 加密

4. **應用程式安全**
   - 啟用 CORS 白名單
   - 實現速率限制
   - 驗證和過濾所有用戶輸入
   - 使用 Helmet 保護 HTTP 標頭

5. **備份與恢復**
   - 定期備份數據庫和上傳的文件
   - 測試恢復流程
   - 將備份存儲在安全的位置
   - 實施備份保留策略

6. **日誌與監控**
   - 集中管理日誌
   - 設置日誌輪轉和歸檔
   - 監控異常登錄嘗試
   - 設置警報機制

## 故障排除

### 服務無法啟動
1. 檢查日誌：`docker-compose logs`
2. 檢查端口是否被佔用
3. 檢查磁盤空間

### 數據庫連接問題
1. 檢查數據庫服務是否正常運行
2. 驗證環境變數中的數據庫連接字符串
3. 檢查防火牆設置

## 更新部署

### 1. 拉取代碼更新
```bash
git pull
````

### 2. 重建並重啟服務

```bash
docker-compose -f docker-compose.yml up -d --build
```

### 3. 運行數據庫遷移（如果需要）

```bash
docker-compose exec api npx prisma migrate deploy
```

## 聯繫支持

如有問題，請聯繫系統管理員或提交 issue。
