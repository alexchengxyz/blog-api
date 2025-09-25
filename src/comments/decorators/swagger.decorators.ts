import { applyDecorators } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import {
  ApiAuthenticated,
  ApiIdParam,
  ApiCrudResponses,
  ApiCreateResponses,
  ApiDeleteResponses,
} from '../../common/decorators/swagger-common.decorators';

/**
 * 取得留言列表 API 文檔
 */
export function ApiCommentsList() {
  return applyDecorators(
    ApiOperation({ summary: '取得某文章留言列表' }),
    ApiResponse({
      status: 200,
      description: '成功取得留言列表',
      schema: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            id: { type: 'number', example: 1 },
            content: { type: 'string', example: '留言內容' },
            authorId: { type: 'number', example: 1 },
            postId: { type: 'number', example: 1 },
            author: {
              type: 'object',
              properties: {
                id: { type: 'number', example: 1 },
                name: { type: 'string', example: '留言者' },
                email: { type: 'string', example: 'commenter@example.com' },
              },
            },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
      },
    }),
    ApiResponse({ status: 404, description: '文章不存在' }),
    ApiResponse({ status: 500, description: '伺服器內部錯誤' }),
  );
}

/**
 * 創建留言 API 文檔
 */
export function ApiCommentsCreate() {
  return applyDecorators(
    ApiAuthenticated(),
    ApiOperation({ summary: '新增留言' }),
    ApiIdParam('文章 ID'),
    ApiBody({
      schema: {
        type: 'object',
        properties: {
          content: { type: 'string', example: '這是一則留言...' },
        },
        required: ['content'],
      },
    }),
    ApiResponse({
      status: 201,
      description: '留言創建成功',
      schema: {
        type: 'object',
        properties: {
          id: { type: 'number', example: 1 },
          content: { type: 'string', example: '這是一則留言...' },
          authorId: { type: 'number', example: 1 },
          postId: { type: 'number', example: 1 },
          createdAt: { type: 'string', format: 'date-time' },
          author: {
            type: 'object',
            properties: {
              id: { type: 'number', example: 1 },
              name: { type: 'string', example: '留言者姓名' },
            },
          },
        },
      },
    }),
    ApiCreateResponses(),
  );
}

/**
 * 更新留言 API 文檔
 */
export function ApiCommentsUpdate() {
  return applyDecorators(
    ApiAuthenticated(),
    ApiOperation({ summary: '更新留言' }),
    ApiIdParam('留言 ID'),
    ApiBody({
      schema: {
        type: 'object',
        properties: {
          content: { type: 'string', example: '更新後的留言內容...' },
        },
        required: ['content'],
      },
    }),
    ApiResponse({
      status: 200,
      description: '留言更新成功',
      schema: {
        type: 'object',
        properties: {
          id: { type: 'number', example: 1 },
          content: { type: 'string', example: '更新後的留言內容...' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
    }),
    ApiCrudResponses(),
    ApiResponse({ status: 403, description: '沒有操作權限' }),
  );
}

/**
 * 刪除留言 API 文檔
 */
export function ApiCommentsDelete() {
  return applyDecorators(
    ApiAuthenticated(),
    ApiOperation({ summary: '刪除留言' }),
    ApiIdParam('留言 ID'),
    ApiDeleteResponses(),
    ApiResponse({ status: 403, description: '沒有操作權限' }),
  );
}
