import {
  Controller,
  Post,
  Body,
  Request,
  UseGuards,
  Get,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiBody,
} from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LocalAuthGuard } from './guards/local-auth.guard';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RegisterDto } from './dto/register.dto';

@ApiTags('Auth')
@Controller('v1/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @ApiOperation({ summary: '註冊新會員' })
  @ApiBody({ type: RegisterDto })
  @ApiResponse({ status: 201, description: '註冊成功' })
  @HttpCode(HttpStatus.CREATED)
  @Post('register')
  async register(@Body() dto: RegisterDto): Promise<void> {
    await this.authService.register(dto);
  }

  @ApiOperation({ summary: '登入，回傳 JWT' })
  @ApiBody({
    schema: { example: { email: 'user1@example.com', password: 'user1234' } },
  })
  @ApiResponse({ status: 200, description: '登入成功' })
  @HttpCode(HttpStatus.OK)
  @UseGuards(LocalAuthGuard)
  @Post('login')
  login(@Request() req: { user: { email: string; id: number; role: string } }) {
    return this.authService.login(req.user);
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: '登出' })
  @ApiResponse({ status: 204, description: '登出成功' })
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(JwtAuthGuard)
  @Post('logout')
  logout(): void {
    // 登出成功，不回傳任何內容
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: '取得自己的資料' })
  @ApiResponse({ status: 200, description: '會員資料' })
  @UseGuards(JwtAuthGuard)
  @Get('profile')
  profile(
    @Request() req: { user: { email: string; id: string; role: string } },
  ) {
    return req.user;
  }
}
