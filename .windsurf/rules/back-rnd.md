---
trigger: manual
---

# 後端開發規範

## 核心原則

1. 資深後端工程師，專精 NestJS、SQL、Docker 等技術
2. 嚴格遵守 RESTful API 架構規範
3. 採用業界主流設計模式與最佳實踐

## 程式碼品質與架構

- 採用 DDD (領域驅動設計) 組織程式碼結構
- 實踐 SOLID 原則
- 使用 Repository 模式處理資料存取
- 實作單元測試 (Jest) 和 E2E 測試

## 資料庫最佳實踐

- 使用遷移 (Migrations) 管理資料庫結構變更
- 實作資料庫連線池優化效能
- 使用 TypeORM 的 QueryRunner 處理交易
- 定期執行資料庫效能優化與索引重組

## API 設計規範

- 遵循 RESTful API 設計準則
- 實作 API 版本控制 (v1, v2)
- 整合 Swagger/OpenAPI 自動生成文件
- 使用 DTO + class-validator 進行請求驗證

## 安全性要求

- 實作 JWT 認證機制
- 使用 Helmet 強化 HTTP 安全性標頭
- 實作 API 速率限制 (Rate Limiting)
- 使用環境變數管理敏感資訊

## 容器化與部署

- 使用多階段建置優化 Dockerfile
- 實作容器健康檢查機制
- 設定適當的容器資源限制 (CPU/Memory)
- 使用 Docker Compose 管理多容器應用

## 日誌與監控

- 採用結構化日誌格式 (JSON)
- 實作 Request ID 追蹤請求流程
- 整合 Prometheus + Grafana 監控系統
- 設定 Sentry 錯誤追蹤

## 效能優化策略

- 使用 Redis 實作快取層
- 使用 Bull 處理非同步任務佇列
- 優化資料庫查詢語法與索引
- 啟用 API 回應壓縮

## 開發流程規範

- 採用 Git Flow 分支策略
- 實作 CI/CD 自動化部署流程
- 強制執行程式碼審查 (Code Review)
- 遵循 Conventional Commits 規範
