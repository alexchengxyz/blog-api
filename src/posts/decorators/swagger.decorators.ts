import { applyDecorators } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiQuery, ApiBody } from '@nestjs/swagger';
import {
  ApiAuthenticated,
  ApiSearchQuery,
  ApiSortQueries,
  ApiPaginationQueries,
  ApiIdParam,
  ApiCrudResponses,
  ApiCreateResponses,
  ApiDeleteResponses,
  ApiCommonResponses,
} from '../../common/decorators/swagger-common.decorators';

/**
 * 文章列表 API 文檔
 */
export function ApiPostsList() {
  return applyDecorators(
    ApiOperation({ summary: '取得文章列表（支援搜尋、篩選、排序、分頁）' }),
    ApiSearchQuery('搜尋文章標題或內容'),
    ApiQuery({
      name: 'category',
      required: false,
      description: '分類 ID 篩選',
    }),
    ApiQuery({
      name: 'tags',
      required: false,
      description: '標籤 ID 篩選（逗號分隔）',
    }),
    ApiQuery({ name: 'author', required: false, description: '作者 ID 篩選' }),
    ApiSortQueries(),
    ApiPaginationQueries(),
    ApiResponse({
      status: 200,
      description: '成功取得文章列表',
      schema: {
        type: 'object',
        properties: {
          posts: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'number', example: 1 },
                title: { type: 'string', example: '文章標題' },
                content: { type: 'string', example: '文章內容...' },
                authorId: { type: 'number', example: 1 },
                categoryId: { type: 'number', example: 1 },
                createdAt: { type: 'string', format: 'date-time' },
                updatedAt: { type: 'string', format: 'date-time' },
                author: {
                  type: 'object',
                  properties: {
                    id: { type: 'number', example: 1 },
                    name: { type: 'string', example: '作者姓名' },
                  },
                },
                category: {
                  type: 'object',
                  properties: {
                    id: { type: 'number', example: 1 },
                    name: { type: 'string', example: '分類名稱' },
                  },
                },
              },
            },
          },
          total: { type: 'number', description: '總筆數', example: 50 },
          page: { type: 'number', description: '目前頁碼', example: 1 },
          limit: { type: 'number', description: '每頁筆數', example: 10 },
        },
      },
    }),
    ApiCommonResponses(),
  );
}

/**
 * 取得單一文章 API 文檔
 */
export function ApiPostsGetOne() {
  return applyDecorators(
    ApiOperation({ summary: '取得單一文章詳細資料' }),
    ApiIdParam('文章 ID'),
    ApiResponse({
      status: 200,
      description: '成功取得文章資料',
      schema: {
        type: 'object',
        properties: {
          id: { type: 'number', example: 1 },
          title: { type: 'string', example: '文章標題' },
          content: { type: 'string', example: '文章完整內容...' },
          authorId: { type: 'number', example: 1 },
          categoryId: { type: 'number', example: 1 },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
          author: {
            type: 'object',
            properties: {
              id: { type: 'number', example: 1 },
              name: { type: 'string', example: '作者姓名' },
            },
          },
          category: {
            type: 'object',
            properties: {
              id: { type: 'number', example: 1 },
              name: { type: 'string', example: '分類名稱' },
            },
          },
          tags: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'number', example: 1 },
                name: { type: 'string', example: '標籤名稱' },
              },
            },
          },
        },
      },
    }),
    ApiCrudResponses(),
  );
}

/**
 * 創建文章 API 文檔
 */
export function ApiPostsCreate() {
  return applyDecorators(
    ApiAuthenticated(),
    ApiOperation({ summary: '創建新文章' }),
    ApiBody({
      schema: {
        type: 'object',
        properties: {
          title: { type: 'string', example: '文章標題' },
          content: { type: 'string', example: '文章內容...' },
          categoryId: { type: 'number', example: 1 },
          tagIds: {
            type: 'array',
            items: { type: 'number' },
            example: [1, 2, 3],
          },
        },
        required: ['title', 'content', 'categoryId'],
      },
    }),
    ApiCreateResponses(),
  );
}

/**
 * 更新文章 API 文檔
 */
export function ApiPostsUpdate() {
  return applyDecorators(
    ApiAuthenticated(),
    ApiOperation({ summary: '更新文章' }),
    ApiIdParam('文章 ID'),
    ApiBody({
      schema: {
        type: 'object',
        properties: {
          title: { type: 'string', example: '更新後的標題' },
          content: { type: 'string', example: '更新後的內容...' },
          categoryId: { type: 'number', example: 2 },
          tagIds: {
            type: 'array',
            items: { type: 'number' },
            example: [2, 3, 4],
          },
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
          title: { type: 'string', example: '更新後的標題' },
          content: { type: 'string', example: '更新後的內容...' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
    }),
    ApiCrudResponses(),
    ApiResponse({ status: 403, description: '沒有操作權限' }),
  );
}

/**
 * 刪除文章 API 文檔
 */
export function ApiPostsDelete() {
  return applyDecorators(
    ApiAuthenticated(),
    ApiOperation({ summary: '刪除文章' }),
    ApiIdParam('文章 ID'),
    ApiDeleteResponses(),
    ApiResponse({ status: 403, description: '沒有操作權限' }),
  );
}
