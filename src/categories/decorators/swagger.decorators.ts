import { applyDecorators } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import {
  ApiAdminOnly,
  ApiIdParam,
  ApiCrudResponses,
  ApiCreateResponses,
  ApiDeleteResponses,
  ApiCommonResponses,
} from '../../common/decorators/swagger-common.decorators';

/**
 * 分類列表 API 文檔
 */
export function ApiCategoriesList() {
  return applyDecorators(
    ApiOperation({ summary: '取得所有分類' }),
    ApiResponse({
      status: 200,
      description: '成功取得分類列表',
      schema: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            id: { type: 'number', example: 1 },
            name: { type: 'string', example: '技術文章' },
            description: { type: 'string', example: '技術相關的文章' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
      },
    }),
    ApiCommonResponses(),
  );
}

/**
 * 創建分類 API 文檔
 */
export function ApiCategoriesCreate() {
  return applyDecorators(
    ApiAdminOnly(),
    ApiOperation({ summary: '創建新分類' }),
    ApiBody({
      schema: {
        type: 'object',
        properties: {
          name: { type: 'string', example: '新分類' },
          description: { type: 'string', example: '分類描述' },
        },
        required: ['name'],
      },
    }),
    ApiResponse({
      status: 201,
      description: '分類創建成功',
      schema: {
        type: 'object',
        properties: {
          id: { type: 'number', example: 1 },
          name: { type: 'string', example: '新分類' },
          description: { type: 'string', example: '分類描述' },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
    }),
    ApiCreateResponses(),
  );
}

/**
 * 更新分類 API 文檔
 */
export function ApiCategoriesUpdate() {
  return applyDecorators(
    ApiAdminOnly(),
    ApiOperation({ summary: '更新分類' }),
    ApiIdParam('分類 ID'),
    ApiBody({
      schema: {
        type: 'object',
        properties: {
          name: { type: 'string', example: '更新後的分類名稱' },
          description: { type: 'string', example: '更新後的描述' },
        },
      },
    }),
    ApiResponse({
      status: 200,
      description: '分類更新成功',
      schema: {
        type: 'object',
        properties: {
          id: { type: 'number', example: 1 },
          name: { type: 'string', example: '更新後的分類名稱' },
          description: { type: 'string', example: '更新後的描述' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
    }),
    ApiCrudResponses(),
  );
}

/**
 * 刪除分類 API 文檔
 */
export function ApiCategoriesDelete() {
  return applyDecorators(
    ApiAdminOnly(),
    ApiOperation({ summary: '刪除分類' }),
    ApiIdParam('分類 ID'),
    ApiDeleteResponses(),
  );
}
