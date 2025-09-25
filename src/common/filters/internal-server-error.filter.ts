import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

/**
 * 全域錯誤過濾器 - 處理所有類型的例外
 * 提供統一的錯誤回應格式：messages 陣列
 */
@Catch()
export class InternalServerErrorFilter implements ExceptionFilter {
  private readonly logger = new Logger(InternalServerErrorFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let mainMessage = '伺服器內部錯誤';
    let errorDetails: string[] = [];

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      // 根據 HTTP status code 設定主要訊息
      mainMessage = this.getErrorMessage(status);

      if (typeof exceptionResponse === 'string') {
        errorDetails = [exceptionResponse];
      } else if (
        typeof exceptionResponse === 'object' &&
        exceptionResponse !== null
      ) {
        const responseObj = exceptionResponse as Record<string, unknown>;

        // 處理驗證錯誤
        if (Array.isArray(responseObj.message)) {
          errorDetails = responseObj.message.map((msg: string) => msg);
        } else {
          const errorMessage =
            (responseObj.message as string) ||
            (responseObj.error as string) ||
            exception.message;
          if (errorMessage !== mainMessage) {
            errorDetails = [errorMessage];
          }
        }
      } else {
        if (exception.message !== mainMessage) {
          errorDetails = [exception.message];
        }
      }
    } else {
      // 處理非 HttpException 錯誤
      const errorMessage =
        exception instanceof Error ? exception.message : String(exception);
      errorDetails = [errorMessage];

      // 只在開發環境記錄未預期的錯誤
      if (process.env.NODE_ENV === 'development') {
        this.logger.error(
          `Unexpected error occurred: ${errorMessage}`,
          exception instanceof Error ? exception.stack : undefined,
        );
      }
    }

    // 將主要訊息放在第一個，後面為錯誤細節
    const messages = [mainMessage, ...errorDetails];

    const errorResponse = {
      messages,
    };

    // 記錄錯誤請求資訊（開發環境）
    if (process.env.NODE_ENV === 'development') {
      this.logger.error(
        `HTTP ${status} Error: ${request.method} ${request.url}`,
        JSON.stringify(errorResponse),
      );
    }

    response.status(status).json(errorResponse);
  }

  private getErrorMessage(statusCode: number): string {
    switch (statusCode) {
      case 400:
        return '請求格式錯誤';
      case 401:
        return '未授權存取';
      case 403:
        return '權限不足';
      case 404:
        return '資源不存在';
      case 405:
        return '不允許的請求方法';
      case 409:
        return '資源衝突';
      case 422:
        return '驗證失敗';
      case 429:
        return '請求次數過多';
      case 500:
        return '伺服器內部錯誤';
      case 502:
        return '閘道錯誤';
      case 503:
        return '服務暫時無法使用';
      case 504:
        return '閘道逾時';
      default:
        return '系統錯誤';
    }
  }
}
