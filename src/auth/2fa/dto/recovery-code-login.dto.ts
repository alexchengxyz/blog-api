import { IsString, IsNotEmpty, IsEmail } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RecoveryCodeLoginDto {
  @ApiProperty({
    description: '使用者電子郵件',
    example: 'user@example.com',
  })
  @IsEmail({}, { message: '請輸入有效的電子郵件格式' })
  @IsNotEmpty({ message: '電子郵件不能為空' })
  email: string;

  @ApiProperty({
    description: '使用者密碼',
    example: 'password123',
  })
  @IsString()
  @IsNotEmpty({ message: '密碼不能為空' })
  password: string;

  @ApiProperty({
    description: 'Recovery Code 恢復碼',
    example: 'ABCD-EFGH-IJKL',
  })
  @IsString()
  @IsNotEmpty({ message: 'Recovery Code 不能為空' })
  recoveryCode: string;
}
