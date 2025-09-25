import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Response, Request } from 'express';
import { SuccessResponse } from '../interfaces/api-response.interface';

@Injectable()
export class ResponseInterceptor implements NestInterceptor {
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<SuccessResponse | void> {
    return next.handle().pipe(
      map((data: unknown) => {
        const response = context.switchToHttp().getResponse<Response>();
        const statusCode = response.statusCode;

        // 對於 204 No Content，不返回任何內容
        if (statusCode === 204) {
          return;
        }

        const result: SuccessResponse = {
          messages: [this.getSuccessMessage(statusCode, context)],
        };

        // 只在有數據時才添加 data 屬性
        if (data !== undefined && data !== null) {
          result.data = data;
        }

        return result;
      }),
    );
  }

  private getSuccessMessage(
    statusCode: number,
    context: ExecutionContext,
  ): string {
    const request = context.switchToHttp().getRequest<Request>();
    const method = request.method;

    switch (statusCode) {
      case 200:
        if (method === 'GET') return '查詢成功';
        if (method === 'PATCH' || method === 'PUT') return '更新成功';
        if (method === 'DELETE') return '刪除成功';
        return '操作成功';
      case 201:
        return '創建成功';
      case 202:
        return '請求已接受';
      default:
        return '操作成功';
    }
  }
}
