import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, IsNotEmpty, MinLength } from 'class-validator';

export class RegisterDto {
  @ApiProperty({ example: 'user1@example.com' })
  @IsEmail({}, { message: '請輸入有效的電子郵件格式' })
  @IsNotEmpty({ message: '電子郵件不能為空' })
  email: string;

  @ApiProperty({ example: '小明' })
  @IsString({ message: '姓名必須是字串' })
  @IsNotEmpty({ message: '姓名不能為空' })
  name: string;

  @ApiProperty({ example: 'user1234' })
  @IsString({ message: '密碼必須是字串' })
  @MinLength(6, { message: '密碼長度至少需要 6 個字元' })
  @IsNotEmpty({ message: '密碼不能為空' })
  password: string;
}
