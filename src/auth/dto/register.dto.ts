import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({ example: 'user1@example.com' })
  email: string;

  @ApiProperty({ example: '小明' })
  name: string;

  @ApiProperty({ example: 'user1234' })
  password: string;
}
