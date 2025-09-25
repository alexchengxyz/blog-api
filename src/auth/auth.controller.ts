import {
  Controller,
  Post,
  Body,
  Request,
  UseGuards,
  Get,
  HttpCode,
  HttpStatus,
  BadRequestException,
  NotFoundException,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import {
  ApiRegister,
  ApiLogin,
  ApiLogout,
  ApiProfile,
  ApiSetup2FA,
  ApiVerify2FA,
  ApiVerifyAndLogin2FA,
  ApiLogin2FA,
  ApiRecoveryLogin,
  ApiReset2FA,
} from './decorators/swagger.decorators';
import { AuthService } from './auth.service';
import { PrismaService } from '../config/prisma.service';
import { TwoFactorService } from './2fa/two-factor.service';
import { TwoFactorConfigService } from './2fa/two-factor-config.service';
import { LocalAuthGuard } from './guards/local-auth.guard';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RegisterDto } from './dto/register.dto';
import { UserWith2FA } from './types/user.types';
import {
  Enable2FADto,
  TwoFactorLoginDto,
  RecoveryCodeLoginDto,
  Reset2FADto,
  LoginResponseDto,
} from './2fa/dto';

@ApiTags('Auth')
@Controller('v1/auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly prisma: PrismaService,
    private readonly twoFactorService: TwoFactorService,
    private readonly twoFactorConfig: TwoFactorConfigService,
  ) {}

  @ApiRegister()
  @HttpCode(HttpStatus.CREATED)
  @Post('register')
  async register(@Body() dto: RegisterDto): Promise<void> {
    await this.authService.register(dto);
    // 註冊成功僅回傳 201 Created，無內容
    return;
  }

  @ApiLogin()
  @HttpCode(HttpStatus.OK)
  @UseGuards(LocalAuthGuard)
  @Post('login')
  async login(
    @Request() req: { user: { email: string; id: number; role: string } },
  ) {
    // 查詢資料庫檢查用戶是否啟用 2FA
    const user = await this.prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        email: true,
        role: true,
        isTwoFactorEnabled: true,
      },
    });

    if (!user) {
      throw new NotFoundException('用戶不存在');
    }

    // 如果用戶啟用了 2FA，要求使用 2FA 驗證碼登入
    if (user.isTwoFactorEnabled) {
      return {
        requiresTwoFactor: true,
        message: '請使用 2FA 驗證碼登入',
        user: {
          id: user.id,
          email: user.email,
          isTwoFactorEnabled: true,
        },
      };
    }

    // 如果未啟用 2FA，正常登入
    const loginResult = this.authService.login({
      id: user.id,
      email: user.email,
      role: user.role,
      isTwoFactorEnabled: false,
    });

    return loginResult;
  }

  @ApiLogout()
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(JwtAuthGuard)
  @Post('logout')
  logout(): void {
    // 登出成功，不回傳任何內容
  }

  @ApiProfile()
  @UseGuards(JwtAuthGuard)
  @Get('profile')
  profile(
    @Request() req: { user: { email: string; userId: string; role: string } },
  ) {
    return req.user;
  }

  // === 2FA 相關 endpoints ===

  @ApiSetup2FA()
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @Post('2fa/setup')
  async setup2FA(
    @Request() req: { user?: { email?: string; userId?: string } },
  ): Promise<{
    secret: string;
    otpauthUrl: string;
    recoveryCodes: string[];
  }> {
    const userEmail = req.user?.email || 'user@example.com';
    const userId = parseInt(req.user?.userId || '1');

    // 從配置獲取加密金鑰
    const config = this.twoFactorConfig.get2FAConfig();
    const { encryptedSecret, rawSecret } =
      this.twoFactorService.generateAndEncryptSecret(config.encryptionKey);

    // 生成 OTP Auth URL
    const otpauthUrl = this.twoFactorService.generateOtpAuthUrl(
      userEmail,
      rawSecret,
      config.appName,
    );

    // 生成備份恢復碼
    const recoveryCodes = this.twoFactorService.generateBackupCodes();

    // 儲存加密的 secret 到資料庫
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        twoFactorSecret: encryptedSecret,
        recoveryCodes: JSON.stringify(recoveryCodes),
      },
    });

    return {
      secret: rawSecret, // 前端可用此生成 QR Code
      otpauthUrl, // 推薦前端直接用這個 URL 生成 QR Code
      recoveryCodes,
    };
  }

  @ApiVerify2FA()
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @Post('2fa/verify')
  async verify2FA(
    @Request() req: { user: { userId: string } },
    @Body() dto: Enable2FADto,
  ): Promise<{ message: string }> {
    const userId = parseInt(req.user?.userId);

    if (!userId) {
      throw new UnauthorizedException('無法獲取用戶 ID，請重新登入');
    }

    // 1. 獲取用戶的 twoFactorSecret
    const user = (await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        twoFactorSecret: true,
        isTwoFactorEnabled: true,
      },
    })) as unknown as UserWith2FA;

    if (!user || !user.twoFactorSecret) {
      throw new BadRequestException('請先設定 2FA');
    }

    if (user.isTwoFactorEnabled) {
      return { message: '2FA 已經啟用' };
    }

    // 2. 驗證 TOTP 代碼
    const config = this.twoFactorConfig.get2FAConfig();
    const isValid = this.twoFactorService.verifyTOTP(
      dto.code,
      user.twoFactorSecret,
      config.encryptionKey,
    );

    if (!isValid) {
      throw new BadRequestException('驗證碼無效或已過期');
    }

    // 3. 更新用戶的 2FA 狀態
    await this.prisma.user.update({
      where: { id: userId },
      data: { isTwoFactorEnabled: true },
    });

    return { message: '2FA 已成功啟用' };
  }

  @ApiVerifyAndLogin2FA()
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @Post('2fa/verify-and-login')
  async verify2FAAndLogin(
    @Request() req: { user: { userId: string; email: string; role: string } },
    @Body() dto: Enable2FADto,
  ): Promise<LoginResponseDto> {
    const userId = parseInt(req.user?.userId);

    if (!userId) {
      throw new UnauthorizedException('無法獲取用戶 ID，請重新登入');
    }

    // 1. 獲取用戶的 twoFactorSecret
    const user = (await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        twoFactorSecret: true,
        isTwoFactorEnabled: true,
      },
    })) as unknown as UserWith2FA;

    if (!user || !user.twoFactorSecret) {
      throw new BadRequestException('請先設定 2FA');
    }

    if (user.isTwoFactorEnabled) {
      throw new BadRequestException('2FA 已經啟用');
    }

    // 2. 驗證 TOTP 代碼
    const config = this.twoFactorConfig.get2FAConfig();
    const isValid = this.twoFactorService.verifyTOTP(
      dto.code,
      user.twoFactorSecret,
      config.encryptionKey,
    );

    if (!isValid) {
      throw new BadRequestException('驗證碼無效或已過期');
    }

    // 3. 更新用戶的 2FA 狀態
    await this.prisma.user.update({
      where: { id: userId },
      data: { isTwoFactorEnabled: true },
    });

    // 4. 生成 JWT token 並自動登入
    const loginResult = this.authService.login({
      id: userId,
      email: req.user.email,
      role: req.user.role,
      isTwoFactorEnabled: true,
    });

    return {
      accessToken: loginResult.accessToken,
      user: {
        id: userId,
        email: req.user.email,
        isTwoFactorEnabled: true,
      },
    };
  }

  @ApiLogin2FA()
  @HttpCode(HttpStatus.OK)
  @Post('2fa/login')
  async login2FA(@Body() dto: TwoFactorLoginDto): Promise<LoginResponseDto> {
    // 1. 驗證用戶基本登入資訊
    const user = await this.authService.validateUser(dto.email, dto.password);
    if (!user) {
      throw new BadRequestException('用戶名或密碼錯誤');
    }

    // 2. 檢查用戶是否啟用了 2FA
    const userWith2FA = (await this.prisma.user.findUnique({
      where: { email: dto.email },
      select: {
        id: true,
        email: true,
        role: true,
        isTwoFactorEnabled: true,
        twoFactorSecret: true,
      },
    })) as unknown as UserWith2FA;

    if (!userWith2FA?.isTwoFactorEnabled || !userWith2FA?.twoFactorSecret) {
      throw new BadRequestException('此用戶未啟用 2FA');
    }

    // 3. 驗證 TOTP 代碼
    const config = this.twoFactorConfig.get2FAConfig();
    const isValidCode = this.twoFactorService.verifyTOTP(
      dto.code,
      userWith2FA.twoFactorSecret,
      config.encryptionKey,
    );

    if (!isValidCode) {
      throw new BadRequestException('2FA 驗證碼無效或已過期');
    }

    // 4. 生成 JWT token
    const loginResult = this.authService.login({
      id: userWith2FA.id,
      email: userWith2FA.email,
      role: userWith2FA.role,
      isTwoFactorEnabled: true,
    });

    return {
      accessToken: loginResult.accessToken,
      user: {
        id: userWith2FA.id,
        email: userWith2FA.email,
        isTwoFactorEnabled: true,
      },
    };
  }

  @ApiRecoveryLogin()
  @HttpCode(HttpStatus.OK)
  @Post('2fa/recovery')
  async loginWithRecoveryCode(
    @Body() dto: RecoveryCodeLoginDto,
  ): Promise<LoginResponseDto> {
    // 1. 驗證用戶基本登入資訊
    const user = await this.authService.validateUser(dto.email, dto.password);
    if (!user) {
      throw new UnauthorizedException('用戶名或密碼錯誤');
    }

    // 2. 獲取用戶的恢復碼
    const userWith2FA = (await this.prisma.user.findUnique({
      where: { email: dto.email },
      select: {
        id: true,
        email: true,
        role: true,
        isTwoFactorEnabled: true,
        recoveryCodes: true,
      },
    })) as unknown as UserWith2FA;

    if (!userWith2FA?.isTwoFactorEnabled || !userWith2FA?.recoveryCodes) {
      throw new ForbiddenException('此用戶未啟用 2FA 或無恢復碼');
    }

    // 3. 解析並驗證恢復碼
    const storedRecoveryCodes = JSON.parse(
      userWith2FA.recoveryCodes,
    ) as string[];

    // 暫時使用空陣列，後續可從 usedRecoveryCodes 欄位獲取已使用的碼
    const usedCodes: string[] = [];

    const verificationResult = this.twoFactorService.verifyBackupCode(
      dto.recoveryCode,
      usedCodes,
      storedRecoveryCodes,
    );

    if (!verificationResult.isValid) {
      throw new BadRequestException('恢復碼無效或已被使用');
    }

    // 4. 更新已使用的恢復碼，從可用恢復碼中移除已使用的碼
    const normalizedRecoveryCode = dto.recoveryCode
      .replace(/[-\s]/g, '')
      .toUpperCase();
    await this.prisma.user.update({
      where: { id: userWith2FA.id },
      data: {
        recoveryCodes: JSON.stringify(
          storedRecoveryCodes.filter(
            (code) =>
              code.replace(/[-\s]/g, '').toUpperCase() !==
              normalizedRecoveryCode,
          ),
        ),
      },
    });

    // 5. 生成 JWT token
    const loginResult = this.authService.login({
      id: userWith2FA.id,
      email: userWith2FA.email,
      role: userWith2FA.role,
      isTwoFactorEnabled: true,
    });

    return {
      accessToken: loginResult.accessToken,
      user: {
        id: userWith2FA.id,
        email: userWith2FA.email,
        isTwoFactorEnabled: true,
      },
    };
  }

  @ApiReset2FA()
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @Post('2fa/reset')
  async reset2FA(
    @Request() req: { user: { role: string } },
    @Body() dto: Reset2FADto,
  ): Promise<{ message: string }> {
    // 檢查當前用戶是否有管理員權限
    if (req.user.role !== 'ADMIN') {
      throw new ForbiddenException('只有管理員可以重設用戶的 2FA');
    }

    // 檢查目標用戶是否存在
    const targetUser = await this.prisma.user.findUnique({
      where: { id: dto.userId },
      select: { id: true, email: true, isTwoFactorEnabled: true },
    });

    if (!targetUser) {
      throw new NotFoundException('目標用戶不存在');
    }

    // 重設指定用戶的 2FA 設定
    await this.prisma.user.update({
      where: { id: dto.userId },
      data: {
        twoFactorSecret: null,
        isTwoFactorEnabled: false,
        recoveryCodes: null,
      },
    });

    return {
      message: `已成功重設用戶 ${targetUser.email} 的 2FA 設定`,
    };
  }
}
