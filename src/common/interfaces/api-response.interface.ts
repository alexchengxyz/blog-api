export interface ValidationError {
  field: string;
  message: string;
  value?: unknown;
}

export interface SuccessResponse<T = unknown> {
  messages: string[];
  data?: T;
}

export interface ErrorResponse {
  messages: string[];
}

export type ApiResponse<T = unknown> = SuccessResponse<T> | ErrorResponse;

// Type guard functions
export function isSuccessResponse<T>(
  response: ApiResponse<T>,
): response is SuccessResponse<T> {
  return 'data' in response || response.messages.length === 1;
}

export function isErrorResponse(
  response: ApiResponse,
): response is ErrorResponse {
  return !('data' in response);
}
