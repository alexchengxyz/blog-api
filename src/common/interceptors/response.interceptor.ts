import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable()
export class ResponseInterceptor implements NestInterceptor {
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<{
    success: boolean;
    data: unknown;
    message: string;
    errors: unknown[];
  }> {
    return next.handle().pipe(
      map((data: unknown) => ({
        success: true,
        data,
        message: '操作成功',
        errors: [],
      })),
    );
  }
}
