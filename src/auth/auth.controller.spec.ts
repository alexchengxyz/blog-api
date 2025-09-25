import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { LocalAuthGuard } from './guards/local-auth.guard';
import { Enable2FADto } from './2fa/dto/enable-2fa.dto';
import { TwoFactorLoginDto } from './2fa/dto/two-factor-login.dto';
import { RecoveryCodeLoginDto } from './2fa/dto/recovery-code-login.dto';
import { Reset2FADto } from './2fa/dto/reset-2fa.dto';
import { PrismaService } from '../config/prisma.service';
import { TwoFactorService } from './2fa/two-factor.service';
import { TwoFactorConfigService } from './2fa/two-factor-config.service';

describe('AuthController', () => {
  let controller: AuthController;
  let authService: AuthService;
  let twoFactorService: TwoFactorService;
  let prismaService: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: {
            register: jest.fn(),
            login: jest.fn().mockReturnValue({ accessToken: 'mock-jwt-token' }),
            validateUser: jest.fn(),
          },
        },
        {
          provide: PrismaService,
          useValue: {
            user: {
              findUnique: jest.fn(),
              create: jest.fn(),
              update: jest.fn(),
            },
          },
        },
        {
          provide: TwoFactorService,
          useValue: {
            generateAndEncryptSecret: jest.fn(),
            generateOtpAuthUrl: jest.fn(),
            generateBackupCodes: jest.fn(),
            verifyTOTP: jest.fn(),
            verifyBackupCode: jest.fn(),
          },
        },
        {
          provide: TwoFactorConfigService,
          useValue: {
            get2FAConfig: jest.fn().mockReturnValue({
              encryptionKey: 'test-encryption-key-32-chars!!!',
              appName: 'TestBlogApp',
              tokenWindow: 1,
              backupCodeLength: 8,
              backupCodeCount: 10,
            }),
            getEncryptionKey: jest
              .fn()
              .mockReturnValue('test-encryption-key-32-chars!!!'),
            getAppName: jest.fn().mockReturnValue('TestBlogApp'),
          },
        },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: jest.fn(() => true) })
      .overrideGuard(LocalAuthGuard)
      .useValue({ canActivate: jest.fn(() => true) })
      .compile();

    controller = module.get<AuthController>(AuthController);
    authService = module.get<AuthService>(AuthService);
    twoFactorService = module.get<TwoFactorService>(TwoFactorService);
    prismaService = module.get<PrismaService>(PrismaService);
  });

  it('應該被正確建立', () => {
    expect(controller).toBeDefined();
  });

  describe('register', () => {
    it('應該呼叫 authService.register', async () => {
      const dto = {
        name: 'Test',
        email: 'test@example.com',
        password: '123456',
      };
      (authService.register as jest.Mock).mockResolvedValue(undefined);
      await controller.register(dto);
      expect((authService.register as jest.Mock).mock.calls[0][0]).toEqual(dto);
    });
  });

  describe('login', () => {
    it('2FA 未啟用時應該回傳登入結果', async () => {
      const req = { user: { id: 1, email: 'test@example.com', role: 'user' } };
      const loginResult = { accessToken: 'token', user: req.user };

      // 模擬資料庫查詢回傳未啟用 2FA 的用戶
      jest.spyOn(prismaService.user, 'findUnique').mockResolvedValue({
        id: 1,
        email: 'test@example.com',
        name: 'Test User',
        password: 'hashed',
        role: 'USER',
        twoFactorSecret: null,
        isTwoFactorEnabled: false,
        recoveryCodes: null,
      });

      (authService.login as jest.Mock).mockReturnValue(loginResult);

      const result = await controller.login(req);
      expect(result).toEqual(loginResult);
      expect((authService.login as jest.Mock).mock.calls[0][0]).toEqual({
        ...req.user,
        isTwoFactorEnabled: false,
      });
    });

    it('2FA 已啟用時應該要求 2FA 驗證', async () => {
      const req = { user: { id: 1, email: 'test@example.com', role: 'user' } };

      // 模擬資料庫查詢回傳已啟用 2FA 的用戶
      jest.spyOn(prismaService.user, 'findUnique').mockResolvedValue({
        id: 1,
        email: 'test@example.com',
        name: 'Test User',
        password: 'hashed',
        role: 'USER',
        twoFactorSecret: 'encrypted-secret',
        isTwoFactorEnabled: true,
        recoveryCodes: null,
      });

      const result = await controller.login(req);
      expect(result).toEqual({
        requiresTwoFactor: true,
        message: '請使用 2FA 驗證碼登入',
        user: {
          id: 1,
          email: 'test@example.com',
          isTwoFactorEnabled: true,
        },
      });
    });

    it('用戶不存在時應該拋出錯誤', async () => {
      const req = {
        user: { id: 999, email: 'test@example.com', role: 'user' },
      };

      // 模擬資料庫查詢回傳 null（用戶不存在）
      jest.spyOn(prismaService.user, 'findUnique').mockResolvedValue(null);

      await expect(controller.login(req)).rejects.toThrow('用戶不存在');
    });
  });

  describe('logout', () => {
    it('應該回傳 void', () => {
      expect(controller.logout()).toBeUndefined();
    });
  });

  describe('profile', () => {
    it('應該回傳 request 內的 user', () => {
      const req = {
        user: { id: '1', email: 'test@example.com', role: 'user' },
      };
      expect(controller.profile(req)).toEqual(req.user);
    });
  });

  describe('2FA endpoints', () => {
    it('setup2FA 應該回傳 2FA 設置資料並儲存到資料庫', async () => {
      // 模擬 TwoFactorService 的方法
      const mockSecret = 'JBSWY3DPEHPK3PXP';
      const mockOtpAuthUrl =
        'otpauth://totp/BlogApp:user?secret=JBSWY3DPEHPK3PXP&issuer=BlogApp';
      const mockRecoveryCodes = ['recovery1', 'recovery2'];

      jest.spyOn(twoFactorService, 'generateAndEncryptSecret').mockReturnValue({
        encryptedSecret: 'encrypted-secret',
        rawSecret: mockSecret,
      });
      jest
        .spyOn(twoFactorService, 'generateOtpAuthUrl')
        .mockReturnValue(mockOtpAuthUrl);
      jest
        .spyOn(twoFactorService, 'generateBackupCodes')
        .mockReturnValue(mockRecoveryCodes);

      jest.spyOn(prismaService.user, 'update').mockResolvedValue({
        id: 1,
        email: 'test@example.com',
        name: 'Test User',
        password: 'hashed',
        role: 'USER',
        twoFactorSecret: null,
        isTwoFactorEnabled: false,
        recoveryCodes: null,
      });

      const req = { user: { id: 1, email: 'test@example.com' } };
      const result = await controller.setup2FA(req);

      expect(result.secret).toBe(mockSecret);
      expect(result.otpauthUrl).toBe(mockOtpAuthUrl);
      expect(result.recoveryCodes).toBe(mockRecoveryCodes);
      expect(result).not.toHaveProperty('qrCodeUrl'); // 不再提供 QR Code

      // 驗證資料庫更新
      expect(prismaService.user.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: {
          twoFactorSecret: 'encrypted-secret',
          recoveryCodes: JSON.stringify(mockRecoveryCodes),
        },
      });

      // 驗證服務方法是否被正確調用
      expect(twoFactorService.generateAndEncryptSecret).toHaveBeenCalledWith(
        'test-encryption-key-32-chars!!!',
      );
      expect(twoFactorService.generateOtpAuthUrl).toHaveBeenCalledWith(
        'test@example.com',
        mockSecret,
        'TestBlogApp',
      );
      expect(twoFactorService.generateBackupCodes).toHaveBeenCalled();
    });

    it('verify2FA 應該回傳成功訊息', async () => {
      const req = { user: { userId: '1' } };
      const dto: Enable2FADto = { code: '123456' };

      // Mock user data
      prismaService.user.findUnique = jest.fn().mockResolvedValue({
        id: 1,
        twoFactorSecret: 'encrypted-secret',
        isTwoFactorEnabled: false,
      });

      prismaService.user.update = jest.fn().mockResolvedValue({});
      twoFactorService.verifyTOTP = jest.fn().mockReturnValue(true);

      const result = await controller.verify2FA(req, dto);
      expect(result).toEqual({ message: '2FA 已成功啟用' });
    });

    it('login2FA 應該回傳登入資料', async () => {
      const dto = {
        email: 'test@example.com',
        password: '123456',
        code: '123456',
      } as TwoFactorLoginDto;

      // Mock validateUser
      authService.validateUser = jest.fn().mockResolvedValue({
        id: 1,
        email: 'test@example.com',
        role: 'USER',
      });

      // Mock user with 2FA
      prismaService.user.findUnique = jest.fn().mockResolvedValue({
        id: 1,
        email: 'test@example.com',
        role: 'USER',
        isTwoFactorEnabled: true,
        twoFactorSecret: 'encrypted-secret',
      });

      twoFactorService.verifyTOTP = jest.fn().mockReturnValue(true);

      const result = await controller.login2FA(dto);
      expect(result.accessToken).toBeDefined();
      expect(result.user?.email).toBe(dto.email);
      expect(result.user?.isTwoFactorEnabled).toBe(true);
    });

    it('loginWithRecoveryCode 應該回傳登入資料', async () => {
      const dto = {
        email: 'test@example.com',
        password: '123456',
        recoveryCode: 'ABCD-EFGH-IJKL',
      } as RecoveryCodeLoginDto;

      // Mock validateUser
      authService.validateUser = jest.fn().mockResolvedValue({
        id: 1,
        email: 'test@example.com',
        role: 'USER',
      });

      // Mock user with recovery codes
      prismaService.user.findUnique = jest.fn().mockResolvedValue({
        id: 1,
        email: 'test@example.com',
        role: 'USER',
        isTwoFactorEnabled: true,
        recoveryCodes: JSON.stringify(['ABCD-EFGH-IJKL', 'MNOP-QRST-UVWX']),
      });

      prismaService.user.update = jest.fn().mockResolvedValue({});
      twoFactorService.verifyBackupCode = jest.fn().mockReturnValue({
        isValid: true,
        updatedUsedCodes: ['ABCDEFGHIJKL'],
      });

      const result = await controller.loginWithRecoveryCode(dto);
      expect(result.accessToken).toBeDefined();
      expect(result.user?.email).toBe(dto.email);
      expect(result.user?.isTwoFactorEnabled).toBe(true);
    });

    it('reset2FA 應該回傳重設訊息', async () => {
      const dto: Reset2FADto = { userId: 1 };
      const req = { user: { role: 'ADMIN' } };

      // Mock prisma.user.findUnique
      jest.spyOn(prismaService.user, 'findUnique').mockResolvedValue({
        id: 1,
        email: 'user@example.com',
        name: 'Test User',
        password: 'hashed',
        role: 'USER',
        twoFactorSecret: 'encrypted-secret',
        isTwoFactorEnabled: true,
        recoveryCodes: null,
      });

      // Mock prisma.user.update
      jest.spyOn(prismaService.user, 'update').mockResolvedValue({
        id: 1,
        email: 'user@example.com',
        name: 'Test User',
        password: 'hashed',
        role: 'USER',
        twoFactorSecret: null,
        isTwoFactorEnabled: false,
        recoveryCodes: null,
      });

      const result = await controller.reset2FA(req, dto);
      expect(result.message).toContain('已成功重設用戶');
    });
  });
});
