---
mode: agent
---

# AI 測試生成範例

## 使用方式

將以下提示詞複製到 GitHub Copilot Chat，即可生成對應的測試程式碼。

## 1. 2FA Service 單元測試生成

### 🤖 Copilot 提示詞

```
請為 src/auth/2fa/two-factor.service.ts 生成完整的單元測試檔案 two-factor.service.spec.ts，要求：

1. 測試所有 public 方法：
   - generateSecret(): 生成32位base32密鑰
   - encryptSecret(): AES加密功能
   - decryptSecret(): AES解密功能
   - verifyTOTP(): TOTP驗證碼檢查
   - generateBackupCodes(): 生成8個備份碼
   - validateRecoveryCode(): 驗證備份碼
   - generateQRCode(): QR碼生成

2. 測試情境包含：
   - 正常情境測試
   - 邊界值測試（空值、無效值）
   - 錯誤情境測試
   - 安全性測試（加密強度、時序攻擊）

3. Mock 外部依賴：
   - ConfigService
   - Logger
   - otplib 相關函數

4. 使用 Arrange-Act-Assert 模式
5. 測試覆蓋率目標 90%+
6. 包含完整的 TypeScript 型別
7. 測試敘述使用繁體中文，格式如：
   - "應該生成32位元的base32密鑰"
   - "當輸入有效密鑰時，應該成功加密資料"
   - "當驗證碼正確時，應該回傳true"
   - "當輸入為空值時，應該拋出錯誤"
```

## 2. 2FA E2E 測試生成

### 🤖 Copilot 提示詞

```
請建立 test/2fa.e2e-spec.ts 檔案，測試 2FA 完整功能流程：

1. 測試情境：
   - 完整 2FA 設定流程：註冊 → 登入 → 設定 2FA → 驗證啟用
   - 2FA 登入流程：email + password + TOTP 驗證
   - Recovery Code 登入流程
   - 管理員重設用戶 2FA 功能
   - 錯誤處理：無效驗證碼、過期 token、權限不足

2. 技術要求：
   - 使用 TestingModule 建立測試應用
   - 使用 supertest 進行 HTTP 測試
   - 每個測試案例前清理資料庫
   - 使用測試用戶工廠建立資料
   - 模擬真實的 TOTP 驗證碼生成

3. 測試資料：
   - 建立測試用戶：user@test.com / password123
   - 建立管理員：admin@test.com / admin123
   - 使用固定的 TOTP secret 便於測試

4. 斷言檢查：
   - HTTP 狀態碼
   - 回應資料格式
   - 資料庫狀態變化
   - JWT token 有效性

5. 測試敘述使用繁體中文，格式如：
   - "當使用者提供正確帳號密碼時，應該成功建立2FA設定"
   - "當驗證碼正確時，應該成功啟用2FA功能"
   - "當使用Recovery Code登入時，應該回傳有效的JWT token"
   - "當管理員重設2FA時，應該清除使用者的2FA設定"
```

## 3. 權限控制測試生成

### 🤖 Copilot 提示詞

```
請為權限控制系統建立測試，包含：

1. 單元測試 src/common/guards/roles.guard.spec.ts：
   - canActivate() 方法測試
   - ADMIN 權限檢查
   - USER 權限限制
   - JWT token 解析
   - 無效 token 處理

2. E2E 測試 test/authorization.e2e-spec.ts：
   - ADMIN 訪問用戶管理 API
   - ADMIN 建立分類標籤
   - USER 無法訪問管理功能
   - USER 只能操作自己的文章
   - 未登入用戶訪問限制

3. 測試覆蓋：
   - 所有需要權限的端點
   - 不同角色的訪問結果
   - 錯誤回應格式
   - 安全漏洞測試

4. Mock 策略：
   - 單元測試 mock ExecutionContext
   - E2E 測試使用真實 JWT
   - 測試不同的用戶角色組合

5. 測試敘述使用繁體中文，格式如：
   - "當使用者為ADMIN時，應該允許訪問用戶管理API"
   - "當使用者為USER時，應該拒絕訪問管理功能"
   - "當JWT token無效時，應該回傳401未授權錯誤"
   - "當使用者嘗試編輯他人文章時，應該回傳403禁止存取錯誤"
```

## 4. Posts Service 業務邏輯測試

### 🤖 Copilot 提示詞

```
請為 src/posts/posts.service.ts 建立單元測試：

1. 方法測試：
   - create(): 文章建立邏輯
   - findAll(): 查詢與分頁
   - findOne(): 單一文章查詢
   - update(): 更新邏輯與權限
   - remove(): 刪除邏輯與權限

2. 業務邏輯驗證：
   - 文章分類關聯
   - 標籤多對多關係
   - 作者權限檢查
   - 查詢條件篩選
   - 分頁參數處理

3. Mock 設計：
   - PrismaService 所有相關方法
   - 返回真實的資料結構
   - 模擬資料庫錯誤情境

4. 測試資料：
   - 使用工廠模式建立測試資料
   - 包含關聯資料（作者、分類、標籤）
   - 測試邊界條件

5. 測試敘述使用繁體中文，格式如：
   - "當提供有效資料時，應該成功建立文章"
   - "當分類不存在時，應該拋出NotFound錯誤"
   - "當使用者嘗試更新他人文章時，應該拋出Forbidden錯誤"
   - "當查詢參數包含標籤篩選時，應該回傳相符的文章清單"
```

## 5. 測試輔助工具生成

### 🤖 Copilot 提示詞

```
請建立測試輔助工具：

1. test/fixtures/user.factory.ts - 用戶資料工廠：
   - createUser(): 建立基本用戶
   - createAdmin(): 建立管理員
   - createUserWith2FA(): 建立啟用2FA的用戶
   - 支援客製化參數覆蓋

2. test/helpers/auth.helper.ts - 認證輔助：
   - loginUser(): 模擬用戶登入取得 token
   - loginAdmin(): 管理員登入
   - generate2FAToken(): 生成測試用 2FA token
   - createAuthHeaders(): 建立認證標頭

3. test/helpers/test-db.helper.ts - 資料庫輔助：
   - clearDatabase(): 清空測試資料
   - seedTestData(): 建立基礎測試資料
   - createTestUser(): 快速建立測試用戶
   - resetAutoIncrement(): 重設 ID 序列

4. 使用 TypeScript 嚴格型別
5. 包含完整的錯誤處理
6. 支援非同步操作
7. 測試敘述使用繁體中文，格式如：
   - "應該成功建立測試用戶"
   - "當提供無效參數時，應該使用預設值"
   - "應該清空所有測試資料表"
   - "應該產生有效的JWT認證標頭"
```

## 測試執行順序建議

1. **第一階段**：核心安全功能

   ```bash
   # 生成並執行 2FA 相關測試
   npm run test -- two-factor.service.spec.ts
   npm run test:e2e -- 2fa.e2e-spec.ts
   ```

2. **第二階段**：認證與權限

   ```bash
   # 生成並執行認證權限測試
   npm run test -- auth.service.spec.ts
   npm run test -- roles.guard.spec.ts
   npm run test:e2e -- authorization.e2e-spec.ts
   ```

3. **第三階段**：業務邏輯
   ```bash
   # 生成並執行業務邏輯測試
   npm run test -- posts.service.spec.ts
   npm run test:e2e -- posts.e2e-spec.ts
   ```

## 測試品質檢查

使用以下命令檢查測試品質：

```bash
# 測試覆蓋率
npm run test:cov

# 測試報告
npm run test -- --verbose

# 持續監控
npm run test:watch
```

---

💡 **提示**: 生成測試後，記得根據實際的業務邏輯和 API 結構進行調整，確保測試的準確性和完整性。
