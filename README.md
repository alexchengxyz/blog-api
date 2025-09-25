<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

# NestJS 部落格 API 專案

## 專案說明

這是一個使用 NestJS 框架開發的部落格後端 API 專案，採用現代化的技術棧和最佳實踐。

## 目錄

- [技術棧](#技術棧)
- [環境需求](#環境需求)
- [快速開始](#快速開始)
- [開發工作流程](#開發工作流程)
- [API 文件](#api-文件)
- [資料庫管理](#資料庫管理)
- [測試](#測試)
- [部署](#部署)
- [專案結構](#專案結構)
- [貢獻指南](#貢獻指南)

## 技術棧

- **後端框架**：NestJS 10.x + TypeScript 5.x
- **資料庫**：MySQL 8.0 (Docker)
- **ORM**：Prisma 5.x
- **認證授權**：JWT + Passport.js
- **API 文件**：Swagger/OpenAPI 3.0
- **代碼風格**：ESLint (Airbnb) + Prettier
- **容器化**：Docker + Docker Compose

## 環境需求

- Node.js 22.18.0 (推薦使用 [nvm](https://github.com/nvm-sh/nvm))
- Docker 20.10+ 和 Docker Compose 2.0+
- pnpm 8.x

## 快速開始

### 1. 複製環境變數

```bash
cp .env.example .env
```

### 2. 啟動開發環境

```bash
# 使用 nvm 切換到正確的 Node.js 版本
nvm use v22.18.0

# 啟動服務
docker-compose up -d
```

### 3. 資料庫遷移

```bash
# 📌 docker-compose.yml 已設定自動執行遷移，無需手動執行
# 如需手動執行或建立新遷移，可使用以下指令：
# docker-compose exec api npx prisma migrate dev --name <migration_name>
```

### 4. 查看服務狀態

```bash
docker-compose ps
```

服務啟動後，您可以訪問：

- API 文件：http://localhost:3000/api/docs
- 健康檢查：http://localhost:3000/api/health

## 開發工作流程

### 啟動開發模式

```bash
# 在容器內運行開發伺服器（熱重載）
docker-compose up -d
```

### 執行測試

```bash
# 執行單元測試
docker-compose exec api pnpm test

# 執行 e2e 測試
docker-compose exec api pnpm test:e2e
```

### 代碼風格檢查

```bash
docker-compose exec api pnpm lint
```

## API 文件

本專案使用 Swagger 自動生成 API 文件，啟動後可訪問：

- 開發環境：http://localhost:3000/api/docs
- 生產環境：不開放

## 資料庫管理

### 資料庫客戶端

```bash
# 使用 MySQL 客戶端連接到資料庫
mysql -h 127.0.0.1 -P 3306 -u bloguser -p
```

### Prisma Studio

```bash
docker-compose exec api npx prisma studio
```

### 建立遷移

```bash
docker-compose exec api npx prisma migrate dev --name your_migration_name
```

## 測試

### 單元測試

```bash
docker-compose exec api pnpm test
```

### E2E 測試

```bash
docker-compose exec api pnpm test:e2e
```

## 部署

### 生產環境建置

```bash
# 使用生產環境配置檔案
docker-compose -f docker-compose.prod.yml up -d --build
```

### 環境變數

生產環境需要設置以下環境變數：

```env
NODE_ENV=production
DATABASE_URL=mysql://user:password@db:3306/dbname
JWT_SECRET=your_jwt_secret
```

## 專案結構

```
src/
├── auth/               # 認證相關模組
├── categories/         # 分類管理
├── comments/           # 留言管理
├── common/             # 共用模組和裝飾器
├── config/             # 配置管理
├── posts/              # 文章管理
├── prisma/             # Prisma 設定和遷移
├── tags/               # 標籤管理
├── users/              # 使用者管理
├── app.module.ts       # 根模組
└── main.ts             # 應用程式入口

src/
├── app.module.ts       # 根模組
├── main.ts             # 應用程式入口
├── auth/               # 認證相關模組
├── categories/         # 分類管理
├── comments/           # 留言管理
├── common/             # 共用模組和裝飾器
├── config/             # 配置管理
├── posts/              # 文章管理
├── tags/               # 標籤管理
├── users/              # 使用者管理

prisma/
├── schema.prisma       # Prisma schema 定義
├── migrations/         # 資料庫遷移檔案
├── dev.db              # 開發用 SQLite DB（如有）

test/
├── app.e2e-spec.ts     # E2E 測試
├── jest-e2e.json       # 測試設定

docs/
├── DEPLOYMENT.md       # 部署指南
├── DOCKER_SETUP.md     # Docker 設定
├── PROJECT_LOGIC.md    # 專案邏輯說明
├── copilot_generate_nestjs_blog.md # Copilot 產生紀錄
```

## 安全與權限

### 角色權限

本系統採用基於角色的訪問控制 (RBAC) 機制，主要分為以下角色：

- **管理員 (Admin)**
  - 管理所有使用者帳號
  - 管理文章、分類和標籤
  - 審核使用者內容
  - 系統設定管理

- **作者 (Author)**
  - 建立、編輯、刪除自己的文章
  - 管理自己的個人資料
  - 回覆留言

- **一般使用者 (User)**
  - 瀏覽公開內容
  - 發表留言
  - 編輯個人資料

- **訪客 (Guest)**
  - 瀏覽公開內容
  - 註冊帳號

### 安全建議

#### 1. 生產環境設定

- 務必修改預設的 JWT 密鑰
- 啟用 HTTPS
- 設定適當的 CORS 政策
- 啟用 rate limiting 防止暴力破解

#### 2. 資料保護

- 所有密碼都應使用 bcrypt 加鹽雜湊儲存
- 敏感資料不應記錄在日誌中
- 使用環境變數儲存敏感資訊

#### 3. API 安全

- 所有 API 端點預設需要認證
- 敏感操作需要額外驗證
- 實作請求速率限制

#### 4. 依賴管理

- 定期更新依賴套件
- 使用 `npm audit` 檢查已知漏洞
- 移除未使用的依賴

#### 5. 監控與日誌

- 記錄所有安全相關事件
- 監控異常登入嘗試
- 定期審計日誌

## 貢獻指南

1. Fork 專案
2. 創建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 開啟 Pull Request

- Guest：僅可瀏覽

## 開發者工具

### 代碼風格與品質

- **ESLint**：靜態代碼分析

  ```bash
  pnpm lint
  ```

- **Prettier**：代碼格式化
  ```bash
  pnpm format
  ```

### Git 工作流程

1. 創建新分支

   ```bash
   git checkout -b feature/your-feature-name
   ```

2. 提交變更

   ```bash
   git add .
   git commit -m "feat: 新增功能說明"
   ```

3. 推送到遠端

   ```bash
   git push origin feature/your-feature-name
   ```

4. 建立 Pull Request

### 提交訊息規範

請遵循 [Conventional Commits](https://www.conventionalcommits.org/) 規範：

| 類型       | 說明                     |
| ---------- | ------------------------ |
| `feat`     | 新增功能                 |
| `fix`      | 修復 bug                 |
| `docs`     | 文件更新                 |
| `style`    | 代碼格式調整             |
| `refactor` | 重構代碼                 |
| `perf`     | 效能優化                 |
| `test`     | 測試相關                 |
| `chore`    | 建置流程或輔助工具的變更 |

## Docker 安裝與常用指令教學

### 什麼是 Docker？

Docker 是一套容器化技術，能讓你快速建立、部署、執行應用程式與資料庫，並確保環境一致。

### 安裝 Docker Desktop

1. 前往 [Docker 官方下載頁](https://www.docker.com/products/docker-desktop/)
2. 下載適用於 macOS 的安裝檔並安裝
3. 安裝完成後啟動 Docker Desktop，確認右上角有小鯨魚圖示

### 常用 Docker 指令

| 指令 | 說明 |
| 指令 | 用途說明 |
| -------------------------------------------------- | --------------------------------------------- |
| `docker --version` | 顯示目前安裝的 Docker 版本 |
| `docker ps` | 列出正在執行的容器 |
| `docker ps -a` | 列出所有容器（包含已停止的） |
| `docker images` | 列出本機所有下載過的映像檔 |
| `docker-compose up` | 啟動 docker-compose 設定檔中的所有服務 |
| `docker-compose up --build` | 重新建構映像檔並啟動所有服務 |
| `docker-compose up -d` | 在背景啟動所有服務（不會自動重建映像檔） |
| `docker-compose down && docker-compose up --build` | 先關閉所有服務，再重新建構並啟動 |
| `docker-compose restart` | 重新啟動所有服務（適合程式有修改時） |
| `docker-compose down` | 關閉並移除所有服務 |
| `docker-compose down -v` | 關閉並移除所有服務及相關資料(資料庫內容) |
| `docker logs <container_name>` | 查看指定容器的即時日誌 |
| `docker exec -it <container_name> bash` | 進入指定容器的命令列（互動模式） |

#### 範例：啟動與關閉服務

```sh
docker-compose up --build   # 啟動並建立服務
docker-compose down         # 關閉並移除服務
```

#### 範例：進入 MySQL 容器

```sh
docker exec -it <mysql_container_name> bash
mysql -u root -p
```

> `<mysql_container_name>` 可用 `docker ps` 查詢

## Docker Compose 與 Secrets 實務

### 開發環境

- 使用 `docker-compose.yml` 啟動，所有帳號密碼皆為開發用（見 `.env.example`）。
- 啟動指令：

  ```sh
  cp .env.example .env
  docker-compose up -d
  ```

- 開發用帳密皆寫於 `.env`，請勿將 `.env` 實際內容提交至 git。

### 正式環境

- 使用 `docker-compose.prod.yml`，敏感資訊（DB 密碼、JWT secret、2FA key）皆以 Docker secrets 管理，檔案放於 `secrets/` 目錄。
- 啟動指令：

  ```sh
  docker-compose -f docker-compose.prod.yml up -d --build
  ```

- secrets 範例：

  ```sh
  # 建立 secrets 目錄和內容
  mkdir -p secrets
  echo 'your_prod_db_password' > secrets/db_password.txt
  echo 'your_prod_root_password' > secrets/db_root_password.txt
  echo 'your_prod_jwt_secret' > secrets/jwt_secret.txt
  echo 'your_prod_2fa_key' > secrets/2fa_encryption_key.txt
  ```

- `.env` 僅存放非敏感設定，敏感資訊一律用 secrets 掛載。

### 安全建議

- `.env.example` 僅供開發參考，勿用於正式環境。
- `secrets/` 目錄應加入 `.gitignore`，避免敏感資訊洩漏。
- 正式環境可將 secrets 設為 `external: true`，由雲端平台或 CI/CD 管理。
- 任何敏感資訊請勿寫死於程式碼或 Dockerfile。

---
