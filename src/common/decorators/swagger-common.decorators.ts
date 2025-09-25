import { applyDecorators } from '@nestjs/common';
import {
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
  ApiParam,
} from '@nestjs/swagger';

/**
 * 共用的 API 響應 decorators
 */

/**
 * 通用認證相關響應
 */
export function ApiAuthResponses() {
  return applyDecorators(
    ApiResponse({ status: 401, description: '未授權：JWT token 無效或已過期' }),
  );
}

/**
 * 通用管理員權限響應
 */
export function ApiAdminResponses() {
  return applyDecorators(
    ApiAuthResponses(),
    ApiResponse({ status: 403, description: '權限不足：需要管理員權限' }),
  );
}

/**
 * 通用錯誤響應
 */
export function ApiCommonResponses() {
  return applyDecorators(
    ApiResponse({ status: 500, description: '伺服器內部錯誤' }),
  );
}

/**
 * 需要管理員權限的 API
 */
export function ApiAdminOnly() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiAdminResponses(),
    ApiCommonResponses(),
  );
}

/**
 * 需要認證的 API
 */
export function ApiAuthenticated() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiAuthResponses(),
    ApiCommonResponses(),
  );
}

/**
 * 通用分頁查詢參數
 */
export function ApiPaginationQueries() {
  return applyDecorators(
    ApiQuery({
      name: 'page',
      required: false,
      description: '頁碼',
      example: 1,
    }),
    ApiQuery({
      name: 'limit',
      required: false,
      description: '每頁筆數',
      example: 10,
    }),
  );
}

/**
 * 通用排序查詢參數
 */
export function ApiSortQueries() {
  return applyDecorators(
    ApiQuery({ name: 'sort', required: false, description: '排序欄位' }),
    ApiQuery({
      name: 'order',
      required: false,
      description: 'asc/desc',
      enum: ['asc', 'desc'],
    }),
  );
}

/**
 * 通用搜尋查詢參數
 */
export function ApiSearchQuery(description = '搜尋關鍵字') {
  return ApiQuery({
    name: 'search',
    required: false,
    description,
  });
}

/**
 * ID 路徑參數
 */
export function ApiIdParam(description = 'ID') {
  return ApiParam({
    name: 'id',
    type: 'number',
    description,
    example: 1,
  });
}

/**
 * CRUD 常用的成功響應
 */
export function ApiCrudResponses() {
  return applyDecorators(
    ApiResponse({ status: 200, description: '操作成功' }),
    ApiResponse({ status: 400, description: '請求參數錯誤' }),
    ApiResponse({ status: 404, description: '資源不存在' }),
  );
}

/**
 * 創建資源的響應
 */
export function ApiCreateResponses() {
  return applyDecorators(
    ApiResponse({ status: 201, description: '創建成功' }),
    ApiResponse({ status: 400, description: '請求參數錯誤' }),
  );
}

/**
 * 刪除資源的響應
 */
export function ApiDeleteResponses() {
  return applyDecorators(
    ApiResponse({ status: 204, description: '刪除成功' }),
    ApiResponse({ status: 404, description: '資源不存在' }),
  );
}
