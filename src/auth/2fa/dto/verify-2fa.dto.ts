import { IsString, IsNotEmpty, Length } from 'class-validator';

export class Verify2FADto {
  @IsString()
  @IsNotEmpty()
  @Length(6, 6, { message: '驗證碼必須為 6 碼' })
  code: string;
}
