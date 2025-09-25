# 強制 2FA 設定流程說明

## 變更摘要

根據需求，已調整新用戶註冊後的登入流程，所有新用戶在首次登入時必須強制設定 2FA 雙重驗證。

## 新的登入流程

### 1. 用戶註冊 (`POST /v1/auth/register`)

- 創建新用戶，`isTwoFactorEnabled` 預設為 `false`
- **註冊成功後直接回傳臨時 token**
- 前端可直接跳轉到 2FA 設定頁面

**註冊成功回應：**

```json
{
  "message": "註冊成功，請設定 2FA 雙重驗證",
  "requiresSetup2FA": true,
  "temporaryToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "name": "小明",
    "isTwoFactorEnabled": false
  }
}
```

### 2. 登入 (`POST /v1/auth/login`)

**注意：** 如果用戶從註冊頁面直接跳轉到 2FA 設定，可以跳過此步驟，直接使用註冊時獲得的臨時 token。

#### 情況 A：已啟用 2FA 的用戶

```json
{
  "requiresTwoFactor": true,
  "message": "請使用 2FA 驗證碼登入",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "isTwoFactorEnabled": true
  }
}
```

- 前端跳轉到 OTP 驗證頁面
- 使用 `POST /v1/auth/2fa/login` 完成登入

#### 情況 B：未啟用 2FA 的用戶（新用戶強制流程）

```json
{
  "requiresSetup2FA": true,
  "message": "為了您的帳戶安全，請設定 2FA 雙重驗證",
  "temporaryToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "isTwoFactorEnabled": false
  }
}
```

### 3. 強制 2FA 設定流程

#### 步驟 1：取得 2FA 設定資訊

`POST /v1/auth/2fa/setup`

- Header: `Authorization: Bearer <temporaryToken>`
- 回傳 QR Code URL、secret、recovery codes

#### 步驟 2：驗證並完成設定

`POST /v1/auth/2fa/verify-and-login`

- Header: `Authorization: Bearer <temporaryToken>`
- Body: `{ "code": "123456" }`
- 驗證成功後自動啟用 2FA 並登入
- 回傳正式的 JWT token

## API 端點變更

### 新增端點

- `POST /v1/auth/2fa/verify-and-login` - 驗證 2FA 設定並自動登入

### 修改端點

- `POST /v1/auth/login` - 新增 `requiresSetup2FA` 和 `temporaryToken` 回應

## 前端整合指引

### 註冊頁面處理

```javascript
const registerResponse = await api.post('/v1/auth/register', {
  email,
  password,
  name,
});

// 註冊成功後直接跳轉到 2FA 設定
if (registerResponse.requiresSetup2FA) {
  localStorage.setItem('tempToken', registerResponse.temporaryToken);
  router.push('/auth/setup-2fa');
}
```

### 登入頁面處理（適用於已註冊但未完成 2FA 設定的用戶）

```javascript
const loginResponse = await api.post('/v1/auth/login', { email, password });

if (loginResponse.requiresTwoFactor) {
  // 跳轉到 OTP 驗證頁面
  router.push('/auth/2fa-verify');
} else if (loginResponse.requiresSetup2FA) {
  // 儲存臨時 token 並跳轉到 2FA 設定頁面
  localStorage.setItem('tempToken', loginResponse.temporaryToken);
  router.push('/auth/setup-2fa');
} else {
  // 直接登入成功（理論上不會發生）
  setToken(loginResponse.accessToken);
}
```

### 2FA 設定頁面流程

1. 使用臨時 token 呼叫 `/auth/2fa/setup` 取得 QR Code
2. 用戶掃描 QR Code 並設定 Google Authenticator
3. 用戶輸入驗證碼
4. 呼叫 `/auth/2fa/verify-and-login` 完成設定並自動登入
5. 清除臨時 token，儲存正式 token

## 安全考量

### 臨時 Token

- 有效期限：30 分鐘
- 僅能用於 2FA 相關操作
- 包含 `isTemporary: true` 標記
- 完成 2FA 設定後立即失效

### 強制性

- 所有新用戶必須完成 2FA 設定才能正常使用系統
- 無法繞過 2FA 設定流程
- 臨時 token 過期後需重新登入

## 測試建議

### 測試案例

1. 新用戶註冊 → 直接設定 2FA → 自動登入
2. 已設定 2FA 的用戶正常登入流程
3. 臨時 token 過期處理
4. 2FA 驗證碼錯誤處理
5. Recovery codes 功能測試

### 手動測試步驟

1. 註冊新用戶 → 檢查是否收到臨時 token
2. 使用臨時 token 呼叫 `/auth/2fa/setup` → 檢查是否成功獲取 QR Code
3. 掃描 QR Code 設定 Google Authenticator
4. 使用驗證碼呼叫 `/auth/2fa/verify-and-login` → 檢查自動登入
5. 登出後使用 2FA 重新登入

### 自動化測試腳本

專案根目錄提供了 `test-2fa-flow.sh` 腳本，可以自動測試完整流程：

```bash
./test-2fa-flow.sh
```

**注意：** 腳本會執行到需要真實 TOTP 驗證碼的步驟，這部分需要手動輸入。
