---
mode: agent
---

# 測試規範與流程

## 目標

1. 確保所有 API、服務、資料庫操作皆有完善的測試覆蓋率。
2. 驗證各模組功能正確性、異常處理、權限驗證與安全性。
3. 測試流程自動化，確保 CI/CD pipeline 穩定運作。

## 測試類型

- **單元測試（Unit Test）**：聚焦單一 function/service，mock 依賴，驗證邏輯正確。
- **整合測試（Integration Test）**：驗證多模組協作、資料庫互動、外部服務串接。
- **E2E 測試（End-to-End Test）**：模擬實際 API 請求，驗證全流程（含驗證、授權、資料流）。

## 覆蓋範圍

- Controller、Service、Repository、Guard、Pipe、Filter、Middleware 均需有測試。
- API 輸入/輸出、異常流程、權限驗證、資料驗證皆需覆蓋。

## 測試流程

1. 撰寫或更新測試案例（test/、src/\*\*/**tests** 目錄）。
2. 本地執行 `pnpm test`、`pnpm test:e2e` 驗證。
3. CI pipeline 自動執行所有測試，產生覆蓋率報告。
4. 覆蓋率未達標（80%），PR 不可合併。

## 撰寫原則

- 測試命名需明確，描述預期行為。
- 每個測試聚焦單一驗證點。
- 使用 mock/stub 隔離外部依賴。
- 測試資料需可重複、獨立執行。
- 驗證正向（成功）與反向（失敗/異常）情境。
- 驗證 API 回應格式、狀態碼、錯誤訊息。

## 驗證重點

- 輸入驗證（DTO + class-validator）
- 權限驗證（RBAC、JWT、Guard）
- 資料庫操作（CRUD、交易、異常）
- 外部服務串接（mock）
- 錯誤處理（Exception Filter）
- 日誌與追蹤（Request ID、結構化日誌）

## 覆蓋率要求

- 單元測試覆蓋率需達 80% 以上（statement/branch/function/line）。
- E2E 測試需涵蓋主要 API 流程。

## 測試資料與隔離

- 單元測試應使用 mock/fake repository。
- 整合/E2E 測試應使用測試資料庫，並於每次測試前清理。
- 禁止測試污染正式資料。

## CI/CD 整合

- PR pipeline 必須自動執行所有測試。
- 覆蓋率未達標自動阻擋合併。
- 測試失敗須明確顯示錯誤訊息與堆疊。

## 常見問題排查

- 測試資料未隔離，導致測試間互相影響。
- mock/stub 未正確設置，導致測試結果不一致。
- 覆蓋率計算未包含所有檔案。
- 測試命名不明確，難以追蹤失敗原因。

## 常用指令

```sh
docker-compose exec api pnpm test
docker-compose exec api pnpm test:e2e
docker-compose exec api pnpm lint
```

#### 🔑 認證流程測試 (必須)

```typescript
// test/auth.e2e-spec.ts
describe('Authentication Flow', () => {
  - 用戶註冊流程
  - 登入取得 JWT token
  - 個人資料查詢
  - Token 過期處理
  - 錯誤登入嘗試
});
```

#### 🛡️ 權限控制整合測試 (必須)

```typescript
// test/authorization.e2e-spec.ts
describe('Role-based Access Control', () => {
  - ADMIN 用戶管理權限
  - ADMIN 分類/標籤管理權限
  - USER 自己文章的 CRUD 權限
  - USER 無法訪問管理功能
  - 未認證訪問控制
});
```

#### 📚 業務流程測試 (建議)

```typescript
// test/posts.e2e-spec.ts
describe('Posts Management', () => {
  - 文章 CRUD 完整流程
  - 分類標籤關聯
  - 作者權限控制
  - 查詢篩選功能
});

// test/comments.e2e-spec.ts
describe('Comments Management', () => {
  - 留言 CRUD 流程
  - 留言權限控制
  - 文章關聯驗證
});
```

## 測試技術規範

### 工具與框架

- **測試框架**: Jest (NestJS 內建)
- **E2E 測試**: Supertest + TestingModule
- **Mock 工具**: jest.mock(), createMock()
- **資料庫**: 測試專用 SQLite 或 Test Container

### Mock 策略

```typescript
// 單元測試 - Mock 外部依賴
- PrismaService mock
- JwtService mock
- ConfigService mock
- 外部 API 呼叫 mock

// E2E 測試 - 使用測試資料庫
- 測試前清空資料
- 每個測試案例隔離
- 測試資料 Factory pattern
```

### 測試資料管理

```typescript
// test/fixtures/ - 測試資料工廠
- userFactory - 建立測試用戶
- postFactory - 建立測試文章
- categoryFactory - 建立測試分類
- 2faFactory - 建立 2FA 測試資料
```

## 程式碼品質標準

### 測試覆蓋率目標

- **Service 層**: 85%+ (業務邏輯核心)
- **Controller 層**: 70%+ (主要透過 E2E)
- **Guard/Pipe**: 90%+ (安全性關鍵)
- **整體專案**: 75%+

### 測試命名規範

```typescript
describe('ClassName', () => {
  describe('methodName', () => {
    it('當輸入有效資料時，應該回傳預期結果', () => {
      // Arrange - Act - Assert 模式
    });

    it('當輸入無效資料時，應該拋出錯誤', () => {
      // 錯誤情境測試
    });

    it('當輸入為空值時，應該回傳預設值', () => {
      // 邊界值測試
    });
  });
});
```

### 繁體中文測試敘述範例

```typescript
describe('TwoFactorService', () => {
  describe('generateSecret', () => {
    it('應該生成32位元的base32密鑰', () => {});
    it('多次呼叫應該產生不同的密鑰', () => {});
    it('當熵值不足時，應該拋出錯誤', () => {});
  });

  describe('verifyTOTP', () => {
    it('當驗證碼正確時，應該回傳true', () => {});
    it('當驗證碼錯誤時，應該回傳false', () => {});
    it('當驗證碼過期時，應該回傳false', () => {});
    it('當密鑰無效時，應該拋出錯誤', () => {});
  });
});

describe('AuthService', () => {
  describe('login', () => {
    it('當帳號密碼正確且未啟用2FA時，應該回傳JWT token', () => {});
    it('當帳號密碼正確且已啟用2FA時，應該要求提供驗證碼', () => {});
    it('當帳號不存在時，應該拋出未授權錯誤', () => {});
    it('當密碼錯誤時，應該拋出未授權錯誤', () => {});
  });
});

describe('Posts E2E 測試', () => {
  describe('POST /api/v1/posts', () => {
    it('當使用者已登入且提供有效資料時，應該成功建立文章', () => {});
    it('當使用者未登入時，應該回傳401未授權錯誤', () => {});
    it('當文章標題為空時，應該回傳400驗證錯誤', () => {});
    it('當分類不存在時，應該回傳404錯誤', () => {});
  });
});
```

### 安全測試重點

- SQL Injection 防護
- JWT Token 安全性
- 2FA 時序攻擊防護
- 密碼強度驗證
- 權限繞過嘗試

## AI 生成指令範例

### 單元測試生成

```prompt
"根據 src/auth/2fa/two-factor.service.ts 生成完整的單元測試，包含：
1. 所有 public 方法的正常情境測試
2. 錯誤情境和邊界值測試
3. Mock PrismaService 和 ConfigService
4. 使用 Arrange-Act-Assert 模式
5. 測試覆蓋率 90%+
6. 測試敘述使用繁體中文（例如：'當輸入有效密鑰時，應該成功生成TOTP驗證碼'）"
```

### E2E 測試生成

```prompt
"為 2FA 功能建立完整的 E2E 測試，涵蓋：
1. 用戶註冊 → 登入 → 2FA 設定 → 驗證完整流程
2. 2FA 登入和 Recovery Code 登入測試
3. 錯誤情境：無效驗證碼、權限不足
4. 使用 TestingModule 和實際資料庫
5. 每個測試案例獨立和資料清理
6. 測試敘述使用繁體中文（例如：'當使用者提供正確的驗證碼時，應該成功啟用2FA功能'）"
```

## 測試執行命令

```bash
# 單元測試
npm run test
npm run test:watch
npm run test:coverage

# E2E 測試
npm run test:e2e
npm run test:e2e:watch

# 所有測試
npm run test:all

# 特定檔案測試
npm run test -- two-factor.service.spec.ts
npm run test:e2e -- 2fa.e2e-spec.ts
```

---

**使用方式**:

1. 選擇要測試的功能模組
2. 複製對應的 AI 指令到 Copilot
3. 依據生成的測試代碼進行調整
4. 確保測試覆蓋率達標
5. 執行測試驗證功能正確性

## 推薦的測試目錄結構

```
├── src/
│   ├── auth/
│   │   ├── 2fa/
│   │   │   ├── two-factor.service.ts
│   │   │   └── two-factor.service.spec.ts      # 單元測試
│   │   ├── auth.service.ts
│   │   ├── auth.service.spec.ts                # 單元測試
│   │   ├── auth.controller.ts
│   │   └── auth.controller.spec.ts             # 單元測試
│   ├── posts/
│   │   ├── posts.service.ts
│   │   ├── posts.service.spec.ts               # 單元測試
│   │   └── posts.controller.spec.ts            # 單元測試
│   └── common/
│       ├── guards/
│       │   ├── roles.guard.ts
│       │   └── roles.guard.spec.ts             # 單元測試
│       └── pipes/
│           ├── validation.pipe.ts
│           └── validation.pipe.spec.ts         # 單元測試
├── test/
│   ├── fixtures/                               # 測試資料工廠
│   │   ├── user.factory.ts
│   │   ├── post.factory.ts
│   │   ├── category.factory.ts
│   │   └── 2fa.factory.ts
│   ├── helpers/                                # 測試輔助工具
│   │   ├── test-db.helper.ts
│   │   ├── auth.helper.ts
│   │   └── mock.helper.ts
│   ├── auth.e2e-spec.ts                        # 認證 E2E
│   ├── 2fa.e2e-spec.ts                         # 2FA E2E
│   ├── authorization.e2e-spec.ts               # 權限 E2E
│   ├── posts.e2e-spec.ts                       # 文章 E2E
│   ├── categories.e2e-spec.ts                  # 分類 E2E
│   ├── tags.e2e-spec.ts                        # 標籤 E2E
│   ├── comments.e2e-spec.ts                    # 留言 E2E
│   └── jest-e2e.json                           # E2E 配置
└── jest.config.js                              # Jest 配置
```

## 核心測試優先順序

### 🔥 第一優先 (立即實作)

1. `src/auth/2fa/two-factor.service.spec.ts` - 2FA 核心邏輯
2. `src/auth/auth.service.spec.ts` - 認證邏輯
3. `test/2fa.e2e-spec.ts` - 2FA 完整流程
4. `test/auth.e2e-spec.ts` - 登入註冊流程

### ⚡ 第二優先 (重要功能)

1. `src/common/guards/roles.guard.spec.ts` - 權限控制
2. `test/authorization.e2e-spec.ts` - 權限整合測試
3. `src/posts/posts.service.spec.ts` - 文章業務邏輯
4. `test/posts.e2e-spec.ts` - 文章 CRUD 流程

### 📋 第三優先 (補充完整性)

1. `src/users/users.service.spec.ts` - 用戶管理
2. `src/categories/categories.service.spec.ts` - 分類管理
3. `src/tags/tags.service.spec.ts` - 標籤管理
4. `test/comments.e2e-spec.ts` - 留言功能

## 測試命名慣例

### 檔案命名

- 單元測試：`*.spec.ts`
- E2E 測試：`*.e2e-spec.ts`
- 測試工具：`*.helper.ts`
- 測試資料：`*.factory.ts`

### 測試案例命名

```typescript
// ✅ 好的繁體中文命名
describe('TwoFactorService', () => {
  describe('generateSecret', () => {
    it('應該生成32位元的base32密鑰', () => {});
    it('多次呼叫應該產生不同的密鑰', () => {});
    it('當熵值不足時，應該拋出錯誤', () => {});
  });

  describe('verifyTOTP', () => {
    it('當驗證碼正確時，應該回傳true', () => {});
    it('當驗證碼錯誤時，應該回傳false', () => {});
    it('當驗證碼過期時，應該回傳false', () => {});
  });
});

// ❌ 不好的命名
describe('test', () => {
  it('works', () => {});
});

// ✅ E2E 測試範例
describe('2FA API 測試', () => {
  describe('POST /api/v1/auth/2fa/setup', () => {
    it('當使用者已登入時，應該成功建立2FA設定', () => {});
    it('當使用者未登入時，應該回傳401未授權錯誤', () => {});
  });
});
```
