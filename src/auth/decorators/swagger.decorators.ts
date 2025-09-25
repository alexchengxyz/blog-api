import { applyDecorators } from '@nestjs/common';
import {
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { RegisterDto } from '../dto/register.dto';
import { LoginResponseDto } from '../2fa/dto';
import { ApiCustomErrorResponse } from '../../common/decorators/api-error-responses.decorator';

/**
 * 註冊新會員 API 文檔
 */
export function ApiRegister() {
  return applyDecorators(
    ApiOperation({ summary: '註冊新會員' }),
    ApiBody({ type: RegisterDto }),
    ApiResponse({
      status: 201,
      description: '註冊成功',
      schema: {
        type: 'object',
        properties: {
          user: {
            type: 'object',
            properties: {
              id: {
                type: 'number',
                description: '用戶 ID',
                example: 1,
              },
              name: {
                type: 'string',
                description: '用戶姓名',
                example: '小明',
              },
              email: {
                type: 'string',
                description: '用戶電子郵件',
                example: 'user1@example.com',
              },
              isTwoFactorEnabled: {
                type: 'boolean',
                description: '2FA 啟用狀態',
                example: false,
              },
            },
          },
        },
      },
    }),
    ApiCustomErrorResponse(400, '註冊失敗：此信箱已被註冊或資料格式錯誤'),
    ApiCustomErrorResponse(500, '伺服器內部錯誤'),
  );
}

/**
 * 登入 API 文檔
 */
export function ApiLogin() {
  return applyDecorators(
    ApiOperation({ summary: '登入，回傳 JWT' }),
    ApiBody({
      schema: {
        type: 'object',
        properties: {
          email: { type: 'string', example: 'user1@example.com' },
          password: { type: 'string', example: 'user1234' },
        },
        required: ['email', 'password'],
      },
    }),
    ApiResponse({
      status: 200,
      description: '登入成功',
      schema: {
        oneOf: [
          {
            type: 'object',
            description: '需要 2FA 驗證',
            properties: {
              requiresTwoFactor: { type: 'boolean', example: true },
              message: { type: 'string', example: '請使用 2FA 驗證碼登入' },
              user: {
                type: 'object',
                properties: {
                  id: { type: 'number', example: 1 },
                  email: { type: 'string', example: 'user1@example.com' },
                  isTwoFactorEnabled: { type: 'boolean', example: true },
                },
              },
            },
          },
          {
            type: 'object',
            description: '正常登入成功（未啟用 2FA）',
            properties: {
              accessToken: {
                type: 'string',
                example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
                description: 'JWT 存取權杖',
              },
              user: {
                type: 'object',
                properties: {
                  id: { type: 'number', example: 1 },
                  email: { type: 'string', example: 'user1@example.com' },
                  isTwoFactorEnabled: { type: 'boolean', example: false },
                },
              },
            },
          },
        ],
      },
    }),
    ApiCustomErrorResponse(401, '登入失敗：帳號或密碼錯誤'),
    ApiCustomErrorResponse(404, '用戶不存在'),
    ApiCustomErrorResponse(500, '伺服器內部錯誤'),
  );
}

/**
 * 登出 API 文檔
 */
export function ApiLogout() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: '登出' }),
    ApiResponse({ status: 204, description: '登出成功，無回傳內容' }),
    ApiCustomErrorResponse(401, '未授權：JWT token 無效或已過期'),
    ApiCustomErrorResponse(500, '伺服器內部錯誤'),
  );
}

/**
 * 取得用戶資料 API 文檔
 */
export function ApiProfile() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: '取得自己的資料' }),
    ApiResponse({
      status: 200,
      description: '成功取得會員資料',
      schema: {
        type: 'object',
        properties: {
          userId: { type: 'string', description: '用戶 ID', example: '1' },
          email: {
            type: 'string',
            description: '用戶電子郵件',
            example: 'user@example.com',
          },
          role: { type: 'string', description: '用戶角色', example: 'USER' },
        },
      },
    }),
    ApiCustomErrorResponse(401, '未授權：JWT token 無效或已過期'),
    ApiCustomErrorResponse(500, '伺服器內部錯誤'),
  );
}

/**
 * 設定 2FA API 文檔
 */
export function ApiSetup2FA() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: '設定雙因子驗證' }),
    ApiResponse({
      status: 200,
      description: '成功生成 2FA 設定資料，前端使用 otpauthUrl 生成 QR Code',
      schema: {
        type: 'object',
        properties: {
          secret: {
            type: 'string',
            description: 'TOTP 密鑰（Base32 格式）',
            example: 'JBSWY3DPEHPK3PXP',
          },
          otpauthUrl: {
            type: 'string',
            description: '用於生成 QR Code 的 OTP Auth URL',
            example:
              'otpauth://totp/Blog:user@example.com?secret=JBSWY3DPEHPK3PXP&issuer=Blog',
          },
          recoveryCodes: {
            type: 'array',
            items: { type: 'string' },
            description: '備用恢復代碼陣列（每個代碼格式：XXXX-XXXX-XXXX）',
            example: ['ABCD-EFGH-IJKL', 'MNOP-QRST-UVWX', 'YZAB-CDEF-GHIJ'],
          },
        },
      },
    }),
    ApiResponse({ status: 401, description: '未授權：JWT token 無效或已過期' }),
    ApiResponse({
      status: 500,
      description: '伺服器內部錯誤：無法生成 2FA 設定或資料庫操作失敗',
    }),
  );
}

/**
 * 驗證並啟用 2FA API 文檔
 */
export function ApiVerify2FA() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: '驗證並啟用 2FA' }),
    ApiResponse({
      status: 200,
      description: '2FA 驗證並啟用成功',
      schema: {
        type: 'object',
        properties: {
          message: { type: 'string', example: '2FA 已成功啟用' },
        },
      },
    }),
    ApiResponse({
      status: 400,
      description: '驗證失敗：驗證碼無效、已過期或 2FA 已啟用',
    }),
    ApiResponse({ status: 401, description: '未授權：JWT token 無效或已過期' }),
    ApiResponse({ status: 404, description: '用戶不存在或尚未設定 2FA' }),
    ApiResponse({ status: 500, description: '伺服器內部錯誤：資料庫操作失敗' }),
  );
}

/**
 * 2FA 驗證碼登入 API 文檔
 */
export function ApiLogin2FA() {
  return applyDecorators(
    ApiOperation({ summary: '使用 2FA 驗證碼登入' }),
    ApiResponse({
      status: 200,
      description: '2FA 驗證登入成功',
      type: LoginResponseDto,
    }),
    ApiResponse({
      status: 400,
      description: '登入失敗：2FA 驗證碼無效或已過期',
    }),
    ApiResponse({ status: 401, description: '登入失敗：用戶名或密碼錯誤' }),
    ApiResponse({ status: 403, description: '登入失敗：此用戶未啟用 2FA' }),
    ApiResponse({ status: 500, description: '伺服器內部錯誤：資料庫操作失敗' }),
  );
}

/**
 * Recovery Code 登入 API 文檔
 */
export function ApiRecoveryLogin() {
  return applyDecorators(
    ApiOperation({ summary: '使用 Recovery Code 登入' }),
    ApiResponse({
      status: 200,
      description: '使用恢復碼登入成功',
      type: LoginResponseDto,
    }),
    ApiResponse({ status: 400, description: '登入失敗：恢復碼無效或已被使用' }),
    ApiResponse({ status: 401, description: '登入失敗：用戶名或密碼錯誤' }),
    ApiResponse({
      status: 403,
      description: '登入失敗：此用戶未啟用 2FA 或無恢復碼',
    }),
    ApiResponse({ status: 500, description: '伺服器內部錯誤：資料庫操作失敗' }),
  );
}

/**
 * 重設 2FA API 文檔 (管理員功能)
 */
export function ApiReset2FA() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: '重設使用者的 2FA（管理員功能）' }),
    ApiResponse({
      status: 200,
      description: '成功重設用戶的 2FA 設定',
      schema: {
        type: 'object',
        properties: {
          message: {
            type: 'string',
            example: '已成功重設用戶 user@example.com 的 2FA 設定',
          },
        },
      },
    }),
    ApiResponse({ status: 401, description: '未授權：JWT token 無效或已過期' }),
    ApiResponse({
      status: 403,
      description: '權限不足：只有管理員可以重設用戶的 2FA',
    }),
    ApiResponse({ status: 404, description: '目標用戶不存在' }),
    ApiResponse({ status: 500, description: '伺服器內部錯誤：資料庫操作失敗' }),
  );
}

/**
 * 驗證 2FA 並自動登入 API 文檔
 */
export function ApiVerifyAndLogin2FA() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: '驗證 2FA 設定並自動登入（新用戶流程）' }),
    ApiResponse({
      status: 200,
      description: '2FA 驗證成功並自動登入',
      type: LoginResponseDto,
    }),
    ApiResponse({
      status: 400,
      description: '驗證碼無效或已過期、或 2FA 已啟用',
    }),
    ApiResponse({
      status: 401,
      description: '未授權：JWT token 無效或已過期',
    }),
    ApiResponse({
      status: 500,
      description: '伺服器內部錯誤',
    }),
  );
}
