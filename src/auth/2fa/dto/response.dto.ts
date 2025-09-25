import { ApiProperty } from '@nestjs/swagger';

export class Setup2FAResponseDto {
  @ApiProperty({
    description: '2FA 秘密金鑰（base32 格式）',
    example: 'JBSWY3DPEHPK3PXP',
  })
  secret: string;

  @ApiProperty({
    description: 'OTP Auth URL',
    example:
      'otpauth://totp/Blog:user@example.com?secret=JBSWY3DPEHPK3PXP&issuer=Blog',
  })
  otpauthUrl: string;

  @ApiProperty({
    description: 'Recovery Codes 恢復碼陣列',
    example: ['ABCD-EFGH-IJKL', 'MNOP-QRST-UVWX'],
    type: [String],
  })
  recoveryCodes: string[];
}

export class LoginResponseDto {
  @ApiProperty({
    description: 'JWT 存取權杖',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  accessToken: string;

  @ApiProperty({
    description: '使用者資訊',
    example: {
      id: 1,
      email: 'user@example.com',
      isTwoFactorEnabled: true,
    },
  })
  user?: {
    id: number;
    email: string;
    isTwoFactorEnabled: boolean;
  };
}
