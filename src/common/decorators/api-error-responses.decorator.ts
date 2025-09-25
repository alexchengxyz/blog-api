import { applyDecorators } from '@nestjs/common';
import { ApiResponse } from '@nestjs/swagger';

/**
 * 統一的錯誤回應格式 Schema
 */
const errorResponseSchema = {
  type: 'object',
  properties: {
    messages: {
      type: 'array',
      items: { type: 'string' },
      description: '錯誤訊息陣列',
      example: ['請求格式錯誤', '電子郵件格式不正確'],
    },
  },
  required: ['messages'],
};

/**
 * 標準錯誤回應裝飾器
 */
export function ApiErrorResponses() {
  return applyDecorators(
    ApiResponse({
      status: 400,
      description: '請求格式錯誤',
      schema: errorResponseSchema,
    }),
    ApiResponse({
      status: 401,
      description: '未授權存取',
      schema: errorResponseSchema,
    }),
    ApiResponse({
      status: 403,
      description: '權限不足',
      schema: errorResponseSchema,
    }),
    ApiResponse({
      status: 404,
      description: '資源不存在',
      schema: errorResponseSchema,
    }),
    ApiResponse({
      status: 422,
      description: '驗證失敗',
      schema: errorResponseSchema,
    }),
    ApiResponse({
      status: 500,
      description: '伺服器內部錯誤',
      schema: errorResponseSchema,
    }),
  );
}

/**
 * 自定義錯誤回應裝飾器
 */
export function ApiCustomErrorResponse(status: number, description: string) {
  return ApiResponse({
    status,
    description,
    schema: errorResponseSchema,
  });
}
