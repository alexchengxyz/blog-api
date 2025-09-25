#!/bin/bash

# 2FA 強制設定流程測試腳本
# 使用方法：./test-2fa-flow.sh

BASE_URL="http://localhost:3000/v1"

echo "🧪 開始測試 2FA 強制設定流程..."

# 1. 註冊新用戶
echo ""
echo "📝 步驟 1: 註冊新用戶"
REGISTER_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test2fa@example.com",
    "name": "Test User",
    "password": "testpassword123"
  }')

echo "註冊回應: $REGISTER_RESPONSE"

# 提取臨時 token
TEMP_TOKEN=$(echo $REGISTER_RESPONSE | jq -r '.temporaryToken // empty')
if [ -z "$TEMP_TOKEN" ]; then
  echo "❌ 錯誤: 無法從註冊回應中獲取臨時 token"
  exit 1
fi

echo "✅ 獲取到臨時 token: ${TEMP_TOKEN:0:20}..."

# 2. 使用臨時 token 設定 2FA
echo ""
echo "🔧 步驟 2: 設定 2FA"
SETUP_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/2fa/setup" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TEMP_TOKEN")

echo "2FA 設定回應: $SETUP_RESPONSE"

# 檢查是否成功獲取 QR Code 資訊
SECRET=$(echo $SETUP_RESPONSE | jq -r '.secret // empty')
if [ -z "$SECRET" ]; then
  echo "❌ 錯誤: 無法獲取 2FA secret"
  exit 1
fi

echo "✅ 獲取到 2FA secret: ${SECRET:0:10}..."

# 3. 模擬用戶掃描 QR Code 並輸入驗證碼
echo ""
echo "📱 步驟 3: 模擬驗證 2FA 設定"
echo "注意: 這裡需要真實的 TOTP 驗證碼，請使用 Google Authenticator 生成"
echo "Secret: $SECRET"
echo "請手動輸入 6 位驗證碼進行測試: "
read -p "驗證碼: " TOTP_CODE

if [ ! -z "$TOTP_CODE" ]; then
  VERIFY_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/2fa/verify-and-login" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $TEMP_TOKEN" \
    -d "{\"code\": \"$TOTP_CODE\"}")
  
  echo "驗證回應: $VERIFY_RESPONSE"
  
  # 檢查是否獲取到正式 token
  ACCESS_TOKEN=$(echo $VERIFY_RESPONSE | jq -r '.accessToken // empty')
  if [ ! -z "$ACCESS_TOKEN" ]; then
    echo "✅ 2FA 設定完成並成功登入!"
    echo "正式 token: ${ACCESS_TOKEN:0:20}..."
  else
    echo "❌ 驗證失敗或回應格式錯誤"
  fi
else
  echo "⏭️  跳過驗證步驟（需要真實的 TOTP 驗證碼）"
fi

echo ""
echo "🎉 測試流程完成!"
echo ""
echo "總結:"
echo "1. ✅ 註冊成功並獲取臨時 token"
echo "2. ✅ 使用臨時 token 成功呼叫 2FA 設定 API"
echo "3. 📱 需要真實的 TOTP 驗證碼完成最後驗證"
echo ""
echo "前端整合提示:"
echo "- 註冊後可直接跳轉到 2FA 設定頁面"
echo "- 不需要再次登入即可設定 2FA"
echo "- 使用 temporaryToken 呼叫 /auth/2fa/setup"
echo "- 完成驗證後可獲得正式的 accessToken"