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
 * 標籤列表 API 文檔
 */
export function ApiTagsList() {
  return applyDecorators(
    ApiOperation({ summary: '取得所有標籤' }),
    ApiResponse({
      status: 200,
      description: '成功取得標籤列表',
      schema: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            id: { type: 'number', example: 1 },
            name: { type: 'string', example: 'JavaScript' },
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
 * 創建標籤 API 文檔
 */
export function ApiTagsCreate() {
  return applyDecorators(
    ApiAdminOnly(),
    ApiOperation({ summary: '創建新標籤' }),
    ApiBody({
      schema: {
        type: 'object',
        properties: {
          name: { type: 'string', example: 'TypeScript' },
        },
        required: ['name'],
      },
    }),
    ApiResponse({
      status: 201,
      description: '標籤創建成功',
      schema: {
        type: 'object',
        properties: {
          id: { type: 'number', example: 1 },
          name: { type: 'string', example: 'TypeScript' },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
    }),
    ApiCreateResponses(),
  );
}

/**
 * 更新標籤 API 文檔
 */
export function ApiTagsUpdate() {
  return applyDecorators(
    ApiAdminOnly(),
    ApiOperation({ summary: '更新標籤' }),
    ApiIdParam('標籤 ID'),
    ApiBody({
      schema: {
        type: 'object',
        properties: {
          name: { type: 'string', example: '更新後的標籤名稱' },
        },
        required: ['name'],
      },
    }),
    ApiResponse({
      status: 200,
      description: '標籤更新成功',
      schema: {
        type: 'object',
        properties: {
          id: { type: 'number', example: 1 },
          name: { type: 'string', example: '更新後的標籤名稱' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
    }),
    ApiCrudResponses(),
  );
}

/**
 * 刪除標籤 API 文檔
 */
export function ApiTagsDelete() {
  return applyDecorators(
    ApiAdminOnly(),
    ApiOperation({ summary: '刪除標籤' }),
    ApiIdParam('標籤 ID'),
    ApiDeleteResponses(),
  );
}
