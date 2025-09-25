import {
  ArgumentMetadata,
  Injectable,
  PipeTransform,
  BadRequestException,
} from '@nestjs/common';
import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';

export interface TransformValueMeta {
  value: unknown;
  metatype: ArgumentMetadata['metatype'];
}

@Injectable()
export class ValidationPipe implements PipeTransform<unknown> {
  async transform(value: unknown, { metatype }: ArgumentMetadata) {
    if (!metatype || !this.toValidate(metatype)) {
      return value;
    }
    const object = plainToInstance(metatype as new () => object, value);
    const errors = await validate(object);
    if (errors.length > 0) {
      // 格式化驗證錯誤訊息為統一格式
      const messages = errors.flatMap((error) =>
        error.constraints ? Object.values(error.constraints) : [],
      );
      throw new BadRequestException(messages);
    }
    return value;
  }

  private toValidate(metatype: unknown): boolean {
    const types: (new () => unknown)[] = [
      String,
      Boolean,
      Number,
      Array,
      Object,
    ];
    return !types.includes(metatype as new () => unknown);
  }
}
