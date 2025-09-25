# Google Authenticator 2FA 系統需求規格（NestJS/Prisma 專案）

## 1. 功能總覽

提供 Google Authenticator 兩步驗證 (TOTP)。

**功能包含：**

- 啟用 2FA
- 登入 2FA 驗證
- 提供備份金鑰 (Secret Key)
- 提供 Recovery Codes (一次性登入碼)
- 遺失或更換手機的處置流程

---

## 2. API 規格

## 2. API 規格（RESTful + JWT + DTO 驗證）

### 2.1 註冊

`POST /auth/register`

**Request DTO**

```json
{
  "name": "string",
  "email": "user@example.com",
  "password": "string"
}
```

**Response**

HTTP 201 Created

無內容（Empty Body）

### 2.2 登入

`POST /auth/login`

**Request DTO**

```json
{
  "email": "user@example.com",
  "password": "string"
}
```

**Response**

```json
{
  "accessToken": "jwt.token",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "isTwoFactorEnabled": true
  }
}
```

> **說明：**
>
> - 若用戶已啟用 2FA，則回傳 `requiresTwoFactor: true` 並要求使用 2FA 驗證碼登入
> - 若用戶未啟用 2FA，則正常登入並回傳 JWT token

### 2.3 啟用 2FA（產生 otpauthUrl 與 Recovery Codes）

`POST /auth/2fa/setup`

**Header:** `Authorization: Bearer <JWT>`

**Response**

```json
{
  "secret": "base32string",
  "otpauthUrl": "otpauth://totp/...",
  "recoveryCodes": ["xxxx-xxxx", "xxxx-xxxx", ...]
}
```

> **說明：**
>
> - 後端不再回傳 `qrCodeUrl`，僅回傳 `otpauthUrl` 與 `secret`、`recoveryCodes`。
> - 前端請使用 `otpauthUrl` 透過如 `qrcode.js`、`qrcode.react` 等函式庫自行產生 QRCode。
> - 例如：
>   ```js
>   import QRCode from 'qrcode';
>   const url = 'otpauth://totp/...';
>   QRCode.toDataURL(url).then((dataUrl) => {
>     /* 顯示 QRCode 圖片 */
>   });
>   ```

### 2.4 綁定/驗證 2FA

`POST /auth/2fa/verify`

**Request DTO**

```json
{
  "code": "6位數字"
}
```

**Response**

HTTP 200 OK

### 2.5 2FA 驗證登入

`POST /auth/2fa/login`

**Request DTO**

```json
{
  "email": "user@example.com",
  "password": "string",
  "code": "6位數字"
}
```

**Response**

```json
{ "accessToken": "jwt.token" }
```

### 2.6 使用 Recovery Code 登入

`POST /auth/2fa/recovery`

**Request DTO**

```json
{
  "email": "user@example.com",
  "password": "string",
  "recoveryCode": "xxxx-xxxx"
}
```

**Response**

```json
{ "accessToken": "jwt.token" }
```

### 2.7 重設 2FA（人工重置）

`POST /auth/2fa/reset`

**Request DTO**

```json
{
  "userId": 1
}
```

**Response**

HTTP 200 OK

---

## 3. 資料庫設計（Prisma）

### User Model

```prisma
model User {
  id                 Int      @id @default(autoincrement())
  email              String   @unique
  passwordHash       String
  isTwoFactorEnabled Boolean  @default(false)
  twoFactorSecret    String?  // 加密儲存
  recoveryCodes      String[] // hash 後儲存
  // ...其他欄位
}
```

### Recovery Codes

- 格式：隨機 8~10 碼英數字
- 數量：5–10 組
- 使用一次後從陣列移除或標記
- 僅儲存 hash，不存明碼

---

## 4. 前端頁面規格

### 4.1 登入頁

- 欄位：Email, Password
- 驗證後若 is2FAEnabled = true → 跳轉 OTP 驗證頁

### 4.2 OTP 驗證頁

- 輸入框：6 位數 OTP
- 提交至 /api/auth/2fa/login
- 支援「使用 Recovery Code」按鈕

### 4.3 帳號設定頁

- 顯示「啟用 2FA」按鈕
- 顯示 QR Code
- 輸入 OTP 以完成啟用
- 顯示並下載 Recovery Codes

### 4.4 忘記 2FA 頁

- 顯示「聯絡客服」或「人工重置」說明
- 經人工審核後由管理員重設 2FA

### 4.5 登入流程

- 新增帳號頁面，輸入：電子信箱、密碼（需再次確認）、名稱
- 註冊成功後，2 秒後自動跳轉至 2FA 綁定頁面
- 2FA 綁定頁面提供「立即啟用 2FA」與「稍後再說」選項
- 若用戶選擇啟用 2FA，則顯示 QR Code、Recovery Codes 並進行 OTP 驗證
- 若用戶選擇跳過，則可直接進入 CMS 系統
- 之後用戶可於帳號設定頁隨時啟用 2FA

#### 註冊→2FA 綁定流程（非強制）

1. 使用者填寫註冊表單（含密碼確認）
2. 註冊成功後，前端 2 秒後自動跳轉至 2FA 綁定頁面（或帳號設定頁）
3. 2FA 綁定頁面提供「立即啟用 2FA」與「稍後再說」選項
4. 若用戶選擇啟用 2FA，則顯示 QR Code、Recovery Codes 並進行 OTP 驗證
5. 綁定成功後，2FA 狀態設為啟用，用戶可正常進入 CMS 系統
6. 若用戶選擇跳過，則可直接進入 CMS 系統，日後可於帳號設定頁隨時啟用 2FA

> **說明：**
>
> - 註冊流程不再強制要求 2FA 綁定，也不會產生 temporaryToken 或 requiresSetup2FA 參數。
> - 2FA 綁定流程完全由使用者自主選擇，提升彈性與使用者體驗。

---

## 5. 異常與例外情境

### 情境 1：遺失或更換手機

- 有備份金鑰 → 新手機輸入金鑰 → 恢復
- 有 Recovery Codes → 使用 Recovery Code 登入 → 重新啟用 2FA
- 沒有任何備份 → 使用「忘記 2FA」 → 關閉 2FA → 重設 2FA

### 情境 2：Recovery Code 已用完

- 系統提示「需聯繫客服或重設 2FA」

### 情境 3：OTP 錯誤或過期

- 回傳 401 Unauthorized
- 前端提示「驗證碼錯誤或過期，請重試」

---

## 6. 系統安全要求

- Secret Key 必須加密儲存（建議 AES 加密）
- Recovery Codes 需 hash 儲存（如 bcrypt, sha256）
- 所有 2FA 相關操作皆需記錄日誌（DB 或 Sentry）
  - 啟用/停用 2FA
  - 使用 Recovery Code
  - 管理員解除 2FA
