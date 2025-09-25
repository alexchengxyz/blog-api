import { applyDecorators } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiQuery, ApiBody } from '@nestjs/swagger';
import {
  ApiAdminOnly,
  ApiSearchQuery,
  ApiSortQueries,
  ApiPaginationQueries,
  ApiIdParam,
  ApiCrudResponses,
  ApiDeleteResponses,
} from '../../common/decorators/swagger-common.decorators';

/**
 * 會員列表 API 文檔
 */
export function ApiUsersList() {
  return applyDecorators(
    ApiAdminOnly(),
    ApiOperation({ summary: '會員列表（支援篩選、搜尋、排序、分頁）' }),
    ApiSearchQuery('搜尋 name 或 email'),
    ApiQuery({ name: 'role', required: false, description: '角色' }),
    ApiSortQueries(),
    ApiPaginationQueries(),
    ApiResponse({
      status: 200,
      description: '成功取得會員列表',
      schema: {
        type: 'object',
        properties: {
          users: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'number', example: 1 },
                name: { type: 'string', example: '小明' },
                email: { type: 'string', example: 'user@example.com' },
                role: { type: 'string', example: 'USER' },
                createdAt: { type: 'string', format: 'date-time' },
                updatedAt: { type: 'string', format: 'date-time' },
              },
            },
          },
          total: { type: 'number', description: '總筆數', example: 100 },
          page: { type: 'number', description: '目前頁碼', example: 1 },
          limit: { type: 'number', description: '每頁筆數', example: 10 },
        },
      },
    }),
  );
}

/**
 * 取得單一會員 API 文檔
 */
export function ApiUsersGetOne() {
  return applyDecorators(
    ApiAdminOnly(),
    ApiOperation({ summary: '取得單一會員資料' }),
    ApiIdParam('會員 ID'),
    ApiResponse({
      status: 200,
      description: '成功取得會員資料',
      schema: {
        type: 'object',
        properties: {
          id: { type: 'number', example: 1 },
          name: { type: 'string', example: '小明' },
          email: { type: 'string', example: 'user@example.com' },
          role: { type: 'string', example: 'USER' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
    }),
    ApiCrudResponses(),
  );
}

/**
 * 更新會員 API 文檔
 */
export function ApiUsersUpdate() {
  return applyDecorators(
    ApiAdminOnly(),
    ApiOperation({ summary: '更新會員資料' }),
    ApiIdParam('會員 ID'),
    ApiBody({
      schema: {
        type: 'object',
        properties: {
          name: { type: 'string', example: '新姓名' },
          email: { type: 'string', example: 'newemail@example.com' },
          role: { type: 'string', enum: ['USER', 'ADMIN'], example: 'USER' },
        },
      },
    }),
    ApiResponse({
      status: 200,
      description: '更新成功',
      schema: {
        type: 'object',
        properties: {
          id: { type: 'number', example: 1 },
          name: { type: 'string', example: '新姓名' },
          email: { type: 'string', example: 'newemail@example.com' },
          role: { type: 'string', example: 'USER' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
    }),
    ApiCrudResponses(),
  );
}

/**
 * 刪除會員 API 文檔
 */
export function ApiUsersDelete() {
  return applyDecorators(
    ApiAdminOnly(),
    ApiOperation({ summary: '刪除會員' }),
    ApiIdParam('會員 ID'),
    ApiDeleteResponses(),
  );
}
