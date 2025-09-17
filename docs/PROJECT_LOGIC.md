# 專案商業邏輯與操作邏輯

## 一、商業邏輯

本專案為一個部落格系統，具備多用戶、分權限、分類、標籤、文章、留言等功能，適合用於內容管理、知識分享、社群互動。

### 1. 使用者註冊/登入
- 使用者可註冊帳號（需填寫 email、name、password）。
- 註冊後預設角色為 USER。
- 登入成功後取得 JWT Token，作為後續 API 驗證依據。

### 2. 權限管理
- 角色分為 USER、ADMIN。
- ADMIN 可進行用戶管理、分類管理、標籤管理等進階操作。
- 一般 USER 僅能發表/編輯/刪除自己的文章與留言。

### 3. 文章與分類
- 文章可指定分類（Category）與多個標籤（Tag）。
- 文章內容支援標題、內文、作者、分類、標籤、留言。
- 文章可被查詢、分頁、依分類/標籤/作者篩選。

### 4. 標籤
- 標籤可由 ADMIN 管理。
- 文章可同時擁有多個標籤。

### 5. 留言
- 登入用戶可針對文章留言。
- 留言內容包含留言者、內容、所屬文章。

## 二、操作邏輯

### 1. 註冊/登入
- 註冊：POST `/auth/register`，填寫 email、name、password。
- 登入：POST `/auth/login`，取得 JWT Token。

### 2. 文章操作
- 發表文章：POST `/posts`，需帶 JWT Token。
- 編輯/刪除文章：僅限作者本人或 ADMIN。
- 查詢文章：GET `/posts`，支援分頁、分類、標籤、作者等查詢參數。

### 3. 分類/標籤管理
- 新增/編輯/刪除分類與標籤：僅 ADMIN 可操作。
- 查詢分類/標籤：所有人皆可查詢。

### 4. 留言操作
- 發表留言：POST `/comments`，需帶 JWT Token。
- 編輯/刪除留言：僅限留言者本人或 ADMIN。

### 5. 用戶管理
- ADMIN 可查詢、編輯、刪除所有用戶。
- USER 僅能查詢/編輯自己的資料。

---

## 三、資料表結構（Prisma Schema）
- User：id, name, email, password, role, posts
- Post：id, title, content, authorId, categoryId, createdAt, updatedAt, tags, comments
- Category：id, name, createdAt, updatedAt, posts
- Tag：id, name, posts
- Comment：id, postId, content, post

---

如需 API 詳細設計與範例，請參考 Swagger 文件或 postman_collection.json。
