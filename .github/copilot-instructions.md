# Copilot Instructions for blog (NestJS Backend)

## 架構總覽

- 採用 NestJS 10.x + TypeScript 5.x，嚴格 DDD 分層，模組劃分明確（如 `auth/`, `posts/`, `users/` 等）。
- ORM 採用 Prisma 5.x，資料庫為 MySQL 8（Docker 管理），所有結構變更必須用 migration 管理。
- 認證與授權採用 JWT + Passport，RBAC 權限模型，所有敏感 API 需驗證。
- API 文件自動產生於 `/api/docs`（Swagger/OpenAPI 3.0）。

## 主要開發流程

- **啟動開發環境**：
  1. `nvm use v22.18.0`
  2. `cp .env.example .env`
  3. `docker-compose up -d`
- **資料庫遷移**：
  - `docker-compose exec api npx prisma migrate dev --name <name>`
- **測試**：
  - 單元測試：`docker-compose exec api pnpm test`
  - E2E 測試：`docker-compose exec api pnpm test:e2e`
- **Lint/格式化**：
  - `docker-compose exec api pnpm lint`、`pnpm format`

## 專案慣例與特殊規則

- 使用 `pnpm` 作為套件管理工具
- 嚴格遵循 RESTful API 與 SOLID 原則，所有請求皆用 DTO + class-validator 驗證。
- 重視安全性與效能
- 採用 Repository 模式存取資料，禁止直接操作 ORM 實體。
- 所有敏感設定（DB/JWT/金鑰）皆來自環境變數，嚴禁硬編碼。
- 日誌採 JSON 結構，所有請求皆帶 Request ID。
- 角色權限（Admin/Author/User/Guest）明確，請參考 `README.md` 安全章節。
- 重要指令、開發/部署流程、資料庫管理、API 文件等皆詳列於 `README.md`。

## 程式碼品質與架構

- 採用 DDD (Domain-Driven Design)
- 遵守 SOLID 原則
- 使用 Repository 模式存取資料
- 撰寫單元測試 (Jest) 與 E2E 測試

## 寫作風格

- 使用 TypeScript 嚴格模式
- 遵循 Airbnb Style Guide
- 使用 eslint + prettier 自動格式化，禁止留下警告
- 使用 es6 以上語法
- 優先使用箭頭函式
- const/let 宣告最後需留空格
- 物件屬性與方法之間需空一行

## 資料庫最佳實踐

- 使用 Migrations 管理結構變更
- 使用連線池提升效能
- 使用 TypeORM QueryRunner 處理交易
- 定期優化索引與查詢效能

## API 設計規範

- 遵循 RESTful API 準則
- 支援 API 版本控制 (v1, v2)
- 整合 Swagger/OpenAPI
- 使用 DTO + class-validator 驗證請求

## 安全性

### 認證與授權

- **JWT 認證 (Authentication)**
  - 使用 JSON Web Tokens (JWT) 進行無狀態的身份驗證與授權

### 安全防護

- **Helmet 中介軟體**
  - 設定多種 HTTP Header 以緩解常見的 Web 漏洞（例如：XSS、Clickjacking 等）

- **API 請求限制**
  - 實作 Rate Limiting 機制
  - 限制來自單一 IP 或客戶端的請求頻率
  - 防止暴力破解和服務濫用

### 安全配置

- **環境變數管理**
  - 所有敏感配置（資料庫連線字串、API 金鑰、JWT Secret）都透過環境變數注入
  - 禁止硬編碼敏感資訊

- **CORS 配置**
  - 嚴格配置 CORS 政策
  - 只允許已知且經授權的客戶端網域存取 API
  - 最小化跨域攻擊風險

### 輸入驗證

- **輸入驗證與淨化**
  - 對所有使用者輸入進行嚴格驗證（URL 參數、Header、Body）
  - 實作資料淨化
  - 防範 SQL Injection、XSS 等常見攻擊

### 密碼安全

- **密碼儲存規範**
  - 使用 bcrypt 或 argon2 等強雜湊演算法
  - 實作單向雜湊 (One-way Hashing)
  - 使用足夠複雜的 Salt 值

### 進階防護

- **CSRF 防護**
  - 如使用基於 Cookie 的驗證機制
  - 必須實作 CSRF Token 或 SameSite Cookie 策略
  - 防範跨站請求偽造攻擊

## 容器化與部署

- 使用多階段 Dockerfile
- 實作容器健康檢查
- 設定 CPU/Memory 限制
- 使用 Docker Compose 管理服務

## 日誌與監控

- 使用 JSON 結構化日誌
- 為每個請求加入 Request ID
- 整合 Prometheus + Grafana
- 使用 Sentry 追蹤錯誤

## 效能優化

- 使用 Redis 作快取
- 使用 Bull 處理背景任務
- 優化 SQL 與索引
- 啟用 API Response 壓縮

## 重要檔案/目錄

- `src/`：主程式碼，依功能分模組
- `prisma/`：`schema.prisma` 與 migration 檔案
- `test/`：E2E 測試
- `docs/`：開發/部署/邏輯說明
- `docker-compose.yml`、`Dockerfile`：容器化設定
- `secrets/`：密鑰檔案（勿硬編碼於程式）

## 常見開發指令（範例）

```sh
nvm use v22.18.0
cp .env.example .env
docker-compose up -d
docker-compose exec api npx prisma migrate dev --name init
docker-compose exec api pnpm test
docker-compose exec api pnpm lint
```

## 其他

- 請遵循 Conventional Commits 規範提交訊息。
- 任何跨模組邏輯、特殊設計，請先查閱 `docs/` 內相關說明。
- 若有疑問，優先參考 `README.md` 與 `docs/`，再查閱原始碼。
