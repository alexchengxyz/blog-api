import { ApiResponseOptions } from '@nestjs/swagger';

export interface StandardApiResponse {
  status: number;
  message: string;
  data?: unknown;
}

export function createApiResponse(
  status: number,
  description: string,
  dataSchema?: Record<string, unknown>,
): ApiResponseOptions {
  const responseSchema: Record<string, unknown> = {
    type: 'object',
    properties: {
      status: { type: 'number', example: status },
      message: { type: 'string', example: description },
    },
  };

  if (dataSchema) {
    (responseSchema.properties as Record<string, unknown>).data = dataSchema;
  }

  return {
    status,
    description,
    schema: responseSchema,
  };
}

export function createErrorResponse(
  status: number,
  description: string,
): ApiResponseOptions {
  return {
    status,
    description,
    schema: {
      type: 'object',
      properties: {
        status: { type: 'number', example: status },
        message: { type: 'string', example: description },
      },
    },
  };
}

// 常用的成功回應
export const ApiSuccessResponse = {
  OK: (description: string, dataSchema?: Record<string, unknown>) =>
    createApiResponse(200, description, dataSchema),
  CREATED: (description: string, dataSchema?: Record<string, unknown>) =>
    createApiResponse(201, description, dataSchema),
  NO_CONTENT: (description: string) => ({
    status: 204,
    description,
  }),
};

// 常用的錯誤回應
export const ApiErrorResponse = {
  BAD_REQUEST: (description?: string) =>
    createErrorResponse(400, description || '請求格式錯誤'),
  UNAUTHORIZED: (description?: string) =>
    createErrorResponse(401, description || '未授權'),
  FORBIDDEN: (description?: string) =>
    createErrorResponse(403, description || '權限不足'),
  NOT_FOUND: (description?: string) =>
    createErrorResponse(404, description || '資源不存在'),
  INTERNAL_SERVER_ERROR: (description?: string) =>
    createErrorResponse(500, description || '伺服器內部錯誤'),
};
