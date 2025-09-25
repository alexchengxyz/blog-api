# API 錯誤格式統一化與全域錯誤處理

---

## 目錄

- [概述](#概述)
- [全域錯誤過濾器設計與實作](#全域錯誤過濾器設計與實作)
  - [設計理念](#設計理念)
  - [檔案結構](#檔案結構)
  - [全域錯誤過濾器](#1-全域錯誤過濾器)
  - [全域驗證管道](#2-全域驗證管道)
  - [統一錯誤回應裝飾器](#3-統一錯誤回應裝飾器)
- [使用指南](#使用指南)
  - [在 Service 中拋出錯誤](#1-在-service-中拋出錯誤)
  - [在 DTO 中添加驗證](#2-在-dto-中添加驗證)
  - [在 Controller 中使用 Swagger 裝飾器](#3-在-controller-中使用-swagger-裝飾器)
- [錯誤回應範例](#錯誤回應範例)
- [日誌記錄與測試驗證](#日誌記錄與測試驗證)
- [最佳實踐](#最佳實踐)
- [現有模組適用狀態](#現有模組適用狀態)
- [測試建議](#測試建議)
- [優勢與注意事項](#優勢與注意事項)
- [結論](#結論)

---

## 概述

本專案已實作統一的 API 錯誤回傳格式與全域錯誤過濾機制，確保所有錯誤回應皆一致、安全且易於維護。

```json
{
  "messages": ["錯誤訊息1", "錯誤訊息2"]
}
```

---

## 全域錯誤過濾器設計與實作

### 設計理念

- 專門處理 500 內部伺服器錯誤，顯示統一訊息（如：「伺服器內部錯誤：資料庫操作失敗」）
- 其他 HTTP 狀態碼（400/401/403/404 等）保留原始錯誤訊息
- 不暴露敏感錯誤資訊給前端，詳細錯誤記錄於伺服器日誌
- 統一錯誤格式，便於前端處理與 API 文件維護

### 檔案結構

```
src/
├── common/
│   └── filters/
│       ├── internal-server-error.filter.ts      # 全域錯誤過濾器
│       └── internal-server-error.filter.spec.ts # 單元測試
└── main.ts                                      # 註冊全域過濾器
```

### 1. 全域錯誤過濾器

- **檔案位置**: `src/common/filters/internal-server-error.filter.ts`
- **功能**: 捕獲所有例外並格式化為統一的錯誤回應格式
- **已在**: `main.ts` 中註冊為全域過濾器

#### 功能特色

- ✅ 專門處理 500 內部伺服器錯誤，統一訊息
- ✅ 其他 HTTP 狀態碼保留原始訊息
- ✅ 統一錯誤回應格式
- ✅ 詳細錯誤日誌記錄
- ✅ 不暴露敏感資訊

#### 錯誤處理邏輯範例

```typescript
// 400/401/403/404 等錯誤：保持原始錯誤訊息
throw new BadRequestException('2FA 驗證碼無效或已過期');
// → API 回傳：{ messages: ["2FA 驗證碼無效或已過期"] }

// 500 錯誤或未處理的錯誤：統一錯誤訊息
throw new Error('Database connection failed');
// → API 回傳：{ messages: ["伺服器內部錯誤：資料庫操作失敗"] }
```

#### 錯誤回應格式

```json
{
  "messages": ["伺服器內部錯誤：資料庫操作失敗"]
}
```

#### 註冊方式 (`main.ts`)

```typescript
import { InternalServerErrorFilter } from './common/filters/internal-server-error.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalFilters(new InternalServerErrorFilter());
  // ...其他設定
}
```

---

### 1. 全域錯誤過濾器

- **檔案位置**: `src/common/filters/internal-server-error.filter.ts`
- **功能**: 捕獲所有例外並格式化為統一的錯誤回應格式
- **已在**: `main.ts` 中註冊為全域過濾器

### 2. 全域驗證管道

- **檔案位置**: `src/common/pipes/validation.pipe.ts`
- **功能**: 處理 DTO 驗證錯誤並格式化為統一格式
- **已在**: `main.ts` 中註冊為全域管道

### 3. 統一錯誤回應裝飾器

- **檔案位置**: `src/common/decorators/api-error-responses.decorator.ts`
- **提供**:
  - `ApiErrorResponses()`: 標準錯誤回應 (400, 401, 403, 404, 422, 500)
  - `ApiCustomErrorResponse(status, description)`: 自定義錯誤回應

## 使用指南

### 1. 在 Service 中拋出錯誤

```typescript
import { BadRequestException, NotFoundException } from '@nestjs/common';

// ✅ 正確：使用標準 NestJS 例外
if (!user) {
  throw new NotFoundException('找不到該用戶');
}

if (email.includes('invalid')) {
  throw new BadRequestException('電子郵件格式不正確');
}

// ✅ 正確：拋出多個驗證錯誤
const errors = ['電子郵件格式不正確', '密碼長度不足'];
throw new BadRequestException(errors);
```

### 2. 在 DTO 中添加驗證

```typescript
import { IsEmail, IsString, IsNotEmpty, MinLength } from 'class-validator';

export class CreateUserDto {
  @IsEmail({}, { message: '請輸入有效的電子郵件格式' })
  @IsNotEmpty({ message: '電子郵件不能為空' })
  email: string;

  @IsString({ message: '姓名必須是字串' })
  @IsNotEmpty({ message: '姓名不能為空' })
  name: string;

  @MinLength(6, { message: '密碼長度至少需要 6 個字元' })
  password: string;
}
```

### 3. 在 Controller 中使用 Swagger 裝飾器

```typescript
import { ApiCustomErrorResponse } from '../common/decorators/api-error-responses.decorator';

@ApiCustomErrorResponse(400, '請求格式錯誤或驗證失敗')
@ApiCustomErrorResponse(404, '資源不存在')
@ApiCustomErrorResponse(500, '伺服器內部錯誤')
@Post()
async createUser(@Body() createUserDto: CreateUserDto) {
  // 實作邏輯
}
```

## 錯誤回應範例

### 驗證錯誤 (400)

```json
{
  "messages": [
    "請求格式錯誤",
    "請輸入有效的電子郵件格式",
    "密碼長度至少需要 6 個字元"
  ]
}
```

### 未授權錯誤 (401)

```json
{
  "messages": ["未授權存取", "JWT token 無效或已過期"]
}
```

### 資源不存在 (404)

```json
{
  "messages": ["資源不存在", "找不到該用戶"]
}
```

### 伺服器錯誤 (500)

```json
{
  "messages": ["伺服器內部錯誤"]
}
```

---

## 日誌記錄與測試驗證

### 伺服器端日誌範例

```
[ERROR] InternalServerErrorFilter - Unexpected error occurred: Database connection failed
[ERROR] InternalServerErrorFilter - HTTP 500 Error: POST /api/v1/auth/2fa/login
```

- 詳細錯誤記錄到伺服器日誌
- 不暴露敏感錯誤資訊給前端
- 包含請求路徑和方法資訊

### 單元測試覆蓋範圍

- ✅ HttpException 正確處理
- ✅ 500 錯誤統一訊息
- ✅ 非 HttpException 錯誤處理
- ✅ 未知錯誤類型處理

**測試結果範例：**

```bash
✓ should handle HttpException correctly
✓ should handle 500 errors with unified message
✓ should handle non-HttpException with 500 status
✓ should handle unknown exceptions with 500 status
```

---

## 最佳實踐

### ✅ 推薦做法

1. **使用中文錯誤訊息**: 保持一致的語言風格
2. **明確的錯誤描述**: 幫助前端開發者理解問題
3. **使用標準 HTTP 狀態碼**: 遵循 RESTful API 慣例
4. **統一使用裝飾器**: 確保 Swagger 文檔格式一致

### ❌ 避免做法

1. **不要自定義例外類別**: 使用標準 NestJS 例外即可
2. **不要硬編碼錯誤格式**: 讓全域過濾器處理格式化
3. **不要混用語言**: 避免中英文混雜的錯誤訊息
4. **不要忽略 Swagger 文檔**: 確保錯誤回應有對應的文檔

## 現有模組適用狀態

### ✅ 已更新

- **Auth 模組**: Swagger 裝飾器已更新使用統一格式
- **Register DTO**: 已添加完整的 class-validator 驗證

### 🔄 待更新 (建議)

- **Posts 模組**: Swagger 裝飾器可更新使用統一格式
- **Users 模組**: Swagger 裝飾器可更新使用統一格式
- **Categories 模組**: Swagger 裝飾器可更新使用統一格式
- **Comments 模組**: Swagger 裝飾器可更新使用統一格式
- **Tags 模組**: Swagger 裝飾器可更新使用統一格式

## 測試建議

1. **啟動開發伺服器**:

```bash
docker-compose up --build
```

2. **查看 Swagger 文檔**:
   訪問 `http://localhost:3000/api/docs`

3. **測試錯誤回應**:
   - 嘗試提交無效的註冊資料
   - 檢查錯誤回應格式是否為 `{ messages: [...] }`
   - 驗證 Swagger 文檔中的錯誤回應格式

---

## 優勢與注意事項

### 🚀 優勢

1. **統一體驗** - 所有 500 錯誤都顯示一致的錯誤訊息
2. **安全性** - 不暴露內部錯誤詳情給前端用戶
3. **可維護性** - 集中管理錯誤處理邏輯
4. **可觀測性** - 完整的錯誤日誌記錄
5. **符合規範** - 遵循 NestJS 最佳實踐

### 📋 注意事項

- 400/401/403/404 等錯誤維持原有錯誤訊息
- 僅 500 錯誤會被替換為統一訊息
- 所有錯誤都會記錄到日誌中
- 測試環境和生產環境都會套用此過濾器

---

## 結論

本專案現在擁有完整統一的錯誤回應格式與全域錯誤處理機制，確保：

- 前端開發者能夠一致地處理錯誤
- API 文檔清晰明確
- 錯誤訊息語言統一 (中文)
- 符合 RESTful API 最佳實踐
- 伺服器端安全與可觀測性兼顧
