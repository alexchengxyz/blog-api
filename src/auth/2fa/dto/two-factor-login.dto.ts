import { IsString, IsNotEmpty, IsEmail, Length } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class TwoFactorLoginDto {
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
    description: '6位數 TOTP 驗證碼',
    example: '123456',
  })
  @IsString()
  @IsNotEmpty({ message: '驗證碼不能為空' })
  @Length(6, 6, { message: '驗證碼必須為 6 位數' })
  code: string;
}
