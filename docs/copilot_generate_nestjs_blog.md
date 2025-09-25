# 使用 GitHub Copilot 產生完整 NestJS 部落格範例專案

---

# 使用 GitHub Copilot 產生完整 NestJS 部落格範例專案

## 檔名建議

`copilot_generate_nestjs_blog.md`

---

## 架構與技術

```md
- **後端框架**：NestJS + TypeScript (strict mode)
- **ORM**：Prisma
- **DB**：MySQL 8.0 (Docker)
- **API 前綴**：/v1/
- **驗證**：JWT + Passport (Role-based Access Control)
- **API 文件**：`/docs` (Swagger UI)
- **程式風格**：Airbnb + ESLint + Prettier
- **部署**：Docker Compose（API + DB）
```

---

## 專案模組設計

```md
src/
├─ auth/ # 登入、註冊、JWT、角色
├─ users/ # 會員管理
├─ posts/ # 文章 CRUD
├─ categories/ # 分類 CRUD
├─ tags/ # 標籤 CRUD
├─ comments/ # 留言 CRUD
├─ common/ # DTO、Filter、Interceptor、Exception Filter
├─ config/ # 環境變數與設定檔
└─ main.ts
```

---

## API 規格詳細設計

### 1️⃣ Auth 模組

```md
| Method | Endpoint                | 功能                                        | 權限   |
| ------ | ----------------------- | ------------------------------------------- | ------ |
| POST   | `/v1/auth/register`     | 註冊新會員                                  | Public |
| POST   | `/v1/auth/login`        | 登入，回傳 JWT                              | Public |
| POST   | `/v1/auth/logout`       | 登出                                        | Auth   |
| GET    | `/v1/auth/profile`      | 取得自己的資料                              | Auth   |
| POST   | `/v1/auth/2fa/setup`    | 啟用 2FA，產生 otpauthUrl 與 Recovery Codes | Auth   |
| POST   | `/v1/auth/2fa/verify`   | 綁定/驗證 2FA                               | Auth   |
| POST   | `/v1/auth/2fa/login`    | 2FA 驗證登入                                | Public |
| POST   | `/v1/auth/2fa/recovery` | 使用 Recovery Code 登入                     | Public |
| POST   | `/v1/auth/2fa/reset`    | 重設 2FA（管理員）                          | Admin  |
```

**登入請求範例**：

```json
{
  "email": "user@example.com",
  "password": "yourpassword"
}
```

**登入成功回應**：

```json
{
  "messages": ["登入成功"],
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "email": "user@example.com",
      "role": "USER"
    }
  }
}
```

**2FA 啟用（/v1/auth/2fa/setup）回應範例**：

```json
{
  "messages": ["2FA 設定成功"],
  "data": {
    "secret": "base32string",
    "otpauthUrl": "otpauth://totp/...",
    "recoveryCodes": ["xxxx-xxxx", "xxxx-xxxx", ...]
  }
}
```

> **說明：**
>
> - 後端不再回傳 `qrCodeUrl`，僅回傳 `otpauthUrl`、`secret`、`recoveryCodes`。
> - 前端請用 `otpauthUrl` 透過如 `qrcode.js`、`qrcode.react` 等函式庫產生 QRCode。
> - 例如：
>   ```js
>   import QRCode from 'qrcode';
>   const url = 'otpauth://totp/...';
>   QRCode.toDataURL(url).then((dataUrl) => {
>     /* 顯示 QRCode 圖片 */
>   });
>   ```

### 2️⃣ Users 模組

```md
| Method | Endpoint        | 功能                                   | 權限  |
| ------ | --------------- | -------------------------------------- | ----- |
| GET    | `/v1/users`     | 會員列表（支援篩選、搜尋、排序、分頁） | Admin |
| GET    | `/v1/users/:id` | 取得單一會員資料                       | Admin |
| PATCH  | `/v1/users/:id` | 更新會員資料                           | Admin |
| DELETE | `/v1/users/:id` | 刪除會員                               | Admin |
```

**Query 參數**：

- `search`: 搜尋 name 或 email
- `role`: 篩選角色
- `sort`: 排序欄位（ex: createdAt）
- `order`: asc/desc
- `page`: 頁碼
- `limit`: 每頁筆數

**更新會員資料範例請求**：

```json
{
  "name": "新名字",
  "role": "USER"
}
```

**成功回應**：

- 更新成功：HTTP 200 OK
- 刪除成功：HTTP 204 No Content

### 3️⃣ Posts 模組

```md
| Method | Endpoint        | 功能     | 權限               |
| ------ | --------------- | -------- | ------------------ |
| GET    | `/v1/posts`     | 文章列表 | Public             |
| GET    | `/v1/posts/:id` | 單篇文章 | Public             |
| POST   | `/v1/posts`     | 新增文章 | Author/Admin       |
| PATCH  | `/v1/posts/:id` | 更新文章 | Author(本人)/Admin |
| DELETE | `/v1/posts/:id` | 刪除文章 | Author(本人)/Admin |
```

**Query 參數**：

- `search`: 搜尋標題、內容
- `category`: 篩選分類 ID
- `tags`: 篩選標籤 ID（可多值）
- `author`: 篩選作者 ID
- `sort`: 排序欄位（createdAt、views）
- `order`: asc/desc
- `page`: 頁碼
- `limit`: 每頁筆數

**新增文章請求範例**：

```json
{
  "title": "新文章",
  "content": "文章內容...",
  "category": 1,
  "tags": [1, 2, 3]
}
```

**成功回應**：

- 新增成功：HTTP 201 Created
- 更新成功：HTTP 200 OK
- 刪除成功：HTTP 204 No Content

### 4️⃣ Categories 模組

```md
| Method | Endpoint             | 功能     | 權限   |
| ------ | -------------------- | -------- | ------ |
| GET    | `/v1/categories`     | 分類列表 | Public |
| POST   | `/v1/categories`     | 新增分類 | Admin  |
| PATCH  | `/v1/categories/:id` | 更新分類 | Admin  |
| DELETE | `/v1/categories/:id` | 刪除分類 | Admin  |
```

**新增分類請求範例**：

```json
{
  "name": "技術"
}
```

**成功回應**：

- 新增成功：HTTP 201 Created
- 更新成功：HTTP 200 OK
- 刪除成功：HTTP 204 No Content

### 5️⃣ Tags 模組

```md
| Method | Endpoint       | 功能     | 權限   |
| ------ | -------------- | -------- | ------ |
| GET    | `/v1/tags`     | 標籤列表 | Public |
| POST   | `/v1/tags`     | 新增標籤 | Admin  |
| PATCH  | `/v1/tags/:id` | 更新標籤 | Admin  |
| DELETE | `/v1/tags/:id` | 刪除標籤 | Admin  |
```

**新增標籤請求範例**：

```json
{
  "name": "NestJS"
}
```

**更新標籤請求範例**：

```json
{
  "name": "Updated Tag Name"
}
```

**成功回應**：

- 新增成功：HTTP 201 Created
- 更新成功：HTTP 200 OK
- 刪除成功：HTTP 204 No Content

### 6️⃣ Comments 模組

```md
| Method | Endpoint                         | 功能           | 權限       |
| ------ | -------------------------------- | -------------- | ---------- |
| GET    | `/v1/posts/:postId/comments`     | 某文章留言列表 | Public     |
| POST   | `/v1/posts/:postId/comments`     | 新增留言       | Auth       |
| PATCH  | `/v1/posts/:postId/comments/:id` | 編輯留言       | 本人/Admin |
| DELETE | `/v1/posts/:postId/comments/:id` | 刪除留言       | 本人/Admin |
```

**新增留言請求範例**：

```json
{
  "content": "這是一則留言內容"
}
```

**編輯留言請求範例**：

```json
{
  "content": "更新後的留言內容"
}
```

**成功回應**：

- 新增成功：HTTP 201 Created
- 編輯成功：HTTP 200 OK
- 刪除成功：HTTP 204 No Content

### 7️⃣ 統一回應格式

**標準回應格式**：

```json
{
  "messages": ["查詢成功"],
  "data": {...}
}
```

**分頁資料回應格式**：

```json
{
  "messages": ["查詢成功"],
  "data": {
    "items": [...],
    "meta": {
      "total": 100,
      "page": 1,
      "limit": 10,
      "totalPages": 10
    }
  }
}
```

**成功操作無資料回應格式**：

```json
{
  "messages": ["創建成功"]
}
```

**No Content 回應 (HTTP 204)**：

```
（無回應內容）
```

**錯誤回應格式**：

```json
{
  "messages": ["錯誤訊息"]
}
```

**驗證錯誤回應格式**：

```json
{
  "messages": ["驗證失敗", "email 格式不正確", "password 長度至少 8 個字元"]
}
```

### 8️⃣ Docker 規劃

```yaml
version: '3.9'

services:
  api:
    build:
      context: .
      target: production
    image: blog-api:${TAG:-latest}
    ports:
      - '${API_PORT:-3000}:3000'
    env_file:
      - .env
    environment:
      - NODE_ENV=production
      - DATABASE_URL=mysql://${DB_USER}:${DB_PASSWORD}@db:3306/${DB_NAME}
      - DB_PASSWORD_FILE=/run/secrets/db_password
      - JWT_SECRET_FILE=/run/secrets/jwt_secret
    depends_on:
      db:
        condition: service_healthy
    restart: always
    read_only: true
    tmpfs:
      - /tmp
      - /var/tmp
    security_opt:
      - no-new-privileges:true
    networks:
      - app-network
    healthcheck:
      test: ['CMD', 'wget', '--spider', 'http://localhost:3000/health']
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 40s
    secrets:
      - db_password
      - jwt_secret
    deploy:
      resources:
        limits:
          cpus: '0.50'
          memory: 512M
        reservations:
          cpus: '0.25'
          memory: 256M

  db:
    image: mysql:8.0
    environment:
      MYSQL_ROOT_PASSWORD: ${DB_ROOT_PASSWORD}
      MYSQL_DATABASE: ${DB_NAME}
      MYSQL_USER: ${DB_USER}
      MYSQL_PASSWORD_FILE: /run/secrets/db_password
    ports:
      - '${DB_PORT:-3306}:3306'
    volumes:
      - db_data:/var/lib/mysql
    healthcheck:
      test:
        [
          'CMD',
          'mysqladmin',
          'ping',
          '-h',
          'localhost',
          '-u${DB_USER}',
          '-p${DB_PASSWORD}',
        ]
      interval: 10s
      timeout: 5s
      retries: 10
    secrets:
      - db_password
    deploy:
      resources:
        limits:
          cpus: '1.00'
          memory: 1G
        reservations:
          cpus: '0.50'
          memory: 512M

networks:
  app-network:
    driver: bridge

volumes:
  db_data:

secrets:
  db_password:
    file: ${DB_PASSWORD_FILE:-./secrets/db_password.txt}
  jwt_secret:
    file: ${JWT_SECRET_FILE:-./secrets/jwt_secret.txt}
```

**環境變數範例 (.env)**：

```env
# 資料庫設定
DB_HOST=db
DB_PORT=3306
DB_NAME=blog
DB_USER=blog_user
DB_PASSWORD=your_secure_password
DB_ROOT_PASSWORD=your_secure_root_password

# 應用程式設定
API_PORT=3000
NODE_ENV=production
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=1d

# 路徑設定
DB_PASSWORD_FILE=./secrets/db_password.txt
JWT_SECRET_FILE=./secrets/jwt_secret.txt
```

**啟動指令**：

```bash
# 建立密鑰檔案
mkdir -p secrets
echo "your_secure_password" > secrets/db_password.txt
echo "your_jwt_secret_key" > secrets/jwt_secret.txt
chmod 600 secrets/*.txt

# 啟動服務
docker-compose up -d

# 查看日誌
docker-compose logs -f
```

### 9️⃣ 權限角色說明

#### 角色定義

```md
- **ADMIN**：
  - 管理所有會員資料
  - 管理所有文章
  - 管理分類和標籤
  - 刪除任何留言

- **USER**：
  - 新增/編輯/刪除自己的文章
  - 新增/編輯/刪除自己的留言
  - 瀏覽公開內容
```

#### 權限矩陣

| 功能                | ADMIN | USER | Guest |
| ------------------- | ----- | ---- | ----- |
| 註冊/登入           | ✓     | ✓    | ✓     |
| 查看文章列表        | ✓     | ✓    | ✓     |
| 查看單篇文章        | ✓     | ✓    | ✓     |
| 新增文章            | ✓     | ✓    | ✗     |
| 編輯/刪除自己的文章 | ✓     | ✓    | ✗     |
| 編輯/刪除他人文章   | ✓     | ✗    | ✗     |
| 管理分類/標籤       | ✓     | ✗    | ✗     |
| 管理使用者          | ✓     | ✗    | ✗     |
| 新增留言            | ✓     | ✓    | ✗     |
| 編輯/刪除自己的留言 | ✓     | ✓    | ✗     |
| 刪除他人留言        | ✓     | ✗    | ✗     |

> 注意：
>
> - 第一個註冊的使用者會自動成為 ADMIN 角色
> - 後續註冊的使用者預設為 USER 角色

### 🔟 前端串接注意事項

```md
- JWT：Header 帶 Authorization: Bearer <token>
- CORS：啟用 @nestjs/platform-express CORS
- Swagger：提供完整 API 文件 `/docs`
```

## 說明（給 Copilot 的任務摘要）

請依照下列規格自動產生一個 **可直接執行的 NestJS 部落格範例專案**（包含 Docker），專案應符合嚴格 TypeScript 設定（`strict: true`）、採用 RESTful API 並包含完整模組：Auth、Users、Posts、Categories、Tags、Comments。請產出專案檔案樹、每個檔案完整內容、必要的設定檔（`package.json`, `tsconfig.json`, `.eslintrc` 或 ESLint flat config）、Docker 與 `docker-compose.yml`，以及 README 說明如何啟動與測試。

請注意：

- 使用 TypeORM 或 Prisma（請選一並在 README 註明理由）。
- 使用 JWT + Passport 做驗證，包含 Role-based Authorization（Admin、Author、User）。
- 實作 CRUD 與篩選/搜尋/排序/分頁（Query params）。
- 統一回應格式：`{ messages, data? }`。
- 加入 Swagger（`/api/docs`）設定。
- 密碼需使用 bcrypt 加鹽。
- 提供 Postman / Thunder Client 的 collection JSON（或至少提供 example requests 範例）。

---

## 專案需求細節（請完整產出以下內容）

1. **專案根目錄檔案**
   - `package.json`（含 scripts：start, start\:dev, build, lint, format, migration 指令）
   - `tsconfig.json`（啟用 strict）
   - `.env.example`
   - `.dockerignore`、`.gitignore`
   - `README.md`（含啟動步驟、環境變數、如何使用 Swagger 與 Postman 範例）
   - `docker-compose.yml` 與 `Dockerfile`

2. **src 架構與每個模組應包含**
   - `auth/`：controller, service, dto, strategies (local, jwt), guards, auth.module.ts
   - `users/`：controller, service, dto, entity/model, users.module.ts
   - `posts/`：controller, service, dto, entity (含 relations to users, categories, tags), posts.module.ts
   - `categories/`、`tags/`：controller, service, dto, entity
   - `comments/`：controller, service, dto, entity
   - `common/`：filters, interceptors (response wrapper), pipes (validation), decorators (Roles)、guards（RolesGuard）
   - `config/`：TypeORM/Prisma config、jwt config
   - `main.ts`：啟用 global pipes、global filters、CORS、Swagger

3. **API 規格**（請在文件中為每個 endpoint 寫出：Method、Path、Request body 範例、Response 範例、Query 參數、權限）

4. **資料模型**（ER 圖或文字版：users, posts, categories, tags, comments）

5. **示範資料（Seed）**：建立種子腳本，加入一個 admin、一個 author、數篇文章、分類、標籤與留言。

6. **測試與範例**：至少提供一組 cURL 或 Postman 範例，示範註冊、登入、取得 token、呼叫受保護 API（create post）、查詢 posts（搜尋/排序/分頁）。

7. **安全加強建議**：DoS 防護、rate-limit、helmet、secure cookie（如使用）、環境變數管理建議。

---

## 產出形式要求（給 Copilot）

- 每一個檔案請直接輸出完整內容（含 import/exports），不省略。
- 資料庫 migration 或 Prisma schema 請一併產出。
- Dockerfile 與 docker-compose 可讓使用者執行 `docker-compose up --build` 後能啟動 API 與 DB。
- README 至少包含：環境變數範例、啟動指令、Swagger URL、Postman 匯入方法、常見錯誤處理。

---

## 使用說明（給使用者）

1. 將此 markdown 內容貼到 GitHub Copilot Chat、Copilot for VSCode 的聊天或 prompt 中。
2. 指示 Copilot：「請依上面規格建立完整專案檔案結構與檔案內容，並以檔案路徑分段輸出。」
3. 將 Copilot 產出的檔案複製到本地開發目錄，或直接在 VSCode 裡使用 Copilot 自動建立檔案。

---

## 備註

- 若偏好 Prisma 而非 TypeORM，請將 `TypeORM` 改為 `Prisma` 並產出 `schema.prisma` 與 migration 指令。
- 若需要我直接產出所有檔案內容（可直接複製），請回覆我「請直接產出全部檔案內容」。
