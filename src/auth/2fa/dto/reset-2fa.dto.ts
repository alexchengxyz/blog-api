import { IsNumber, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class Reset2FADto {
  @ApiProperty({
    description: '要重設 2FA 的使用者 ID',
    example: 1,
  })
  @IsNumber({}, { message: '使用者 ID 必須為數字' })
  @IsNotEmpty({ message: '使用者 ID 不能為空' })
  userId: number;
}
