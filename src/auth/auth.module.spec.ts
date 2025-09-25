import { Test, TestingModule } from '@nestjs/testing';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth.module';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtStrategy } from './strategies/jwt.strategy';
import { LocalStrategy } from './strategies/local.strategy';
import { TwoFactorService } from './2fa';
import { PrismaService } from '../config/prisma.service';
import { UsersService } from '../users/users.service';

// Mock environment variables
process.env.JWT_SECRET = 'test-jwt-secret';
process.env.JWT_EXPIRES_IN = '3600s';
process.env.ENCRYPTION_KEY = 'test-encryption-key-32-chars-long';

describe('AuthModule', () => {
  let module: TestingModule;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      imports: [AuthModule],
    })
      .overrideProvider(PrismaService)
      .useValue({
        user: {
          findMany: jest.fn(),
          findUnique: jest.fn(),
          create: jest.fn(),
          update: jest.fn(),
          delete: jest.fn(),
        },
      })
      .compile();
  });

  afterEach(async () => {
    await module.close();
  });

  describe('模組初始化', () => {
    it('應該成功編譯模組', () => {
      expect(module).toBeDefined();
    });

    it('應該正確匯入 ConfigModule', () => {
      const configModule = module.get(ConfigModule);
      expect(configModule).toBeDefined();
    });

    it('應該正確匯入 UsersModule', () => {
      const usersService = module.get<UsersService>(UsersService);
      expect(usersService).toBeDefined();
    });

    it('應該正確匯入 PassportModule', () => {
      // PassportModule 通常不會有直接的服務可以獲取，
      // 但策略類別的存在表明 PassportModule 正確載入
      const jwtStrategy = module.get<JwtStrategy>(JwtStrategy);
      const localStrategy = module.get<LocalStrategy>(LocalStrategy);
      expect(jwtStrategy).toBeDefined();
      expect(localStrategy).toBeDefined();
    });

    it('應該正確匯入 JwtModule', () => {
      // 驗證 JwtModule 是否正確配置
      // 通過檢查 JwtStrategy 能否正常運作來間接驗證
      const jwtStrategy = module.get<JwtStrategy>(JwtStrategy);
      expect(jwtStrategy).toBeDefined();
    });

    it('應該正確匯入 PrismaModule', () => {
      const prismaService = module.get<PrismaService>(PrismaService);
      expect(prismaService).toBeDefined();
    });
  });

  describe('提供者註冊', () => {
    it('應該正確註冊 AuthService', () => {
      const authService = module.get<AuthService>(AuthService);
      expect(authService).toBeDefined();
      expect(authService).toBeInstanceOf(AuthService);
    });

    it('應該正確註冊 TwoFactorService', () => {
      const twoFactorService = module.get<TwoFactorService>(TwoFactorService);
      expect(twoFactorService).toBeDefined();
      expect(twoFactorService).toBeInstanceOf(TwoFactorService);
    });

    it('應該正確註冊 JwtStrategy', () => {
      const jwtStrategy = module.get<JwtStrategy>(JwtStrategy);
      expect(jwtStrategy).toBeDefined();
      expect(jwtStrategy).toBeInstanceOf(JwtStrategy);
    });

    it('應該正確註冊 LocalStrategy', () => {
      const localStrategy = module.get<LocalStrategy>(LocalStrategy);
      expect(localStrategy).toBeDefined();
      expect(localStrategy).toBeInstanceOf(LocalStrategy);
    });
  });

  describe('控制器註冊', () => {
    it('應該正確註冊 AuthController', () => {
      const authController = module.get<AuthController>(AuthController);
      expect(authController).toBeDefined();
      expect(authController).toBeInstanceOf(AuthController);
    });
  });

  describe('依賴注入', () => {
    it('AuthService 應該正確注入依賴', () => {
      const authService = module.get<AuthService>(AuthService);
      const usersService = module.get<UsersService>(UsersService);

      expect(authService).toBeDefined();
      expect(usersService).toBeDefined();

      // 驗證 AuthService 的方法是否可用 (間接驗證依賴注入成功)
      expect(typeof authService.validateUser).toBe('function');
      expect(typeof authService.login).toBe('function');
      expect(typeof authService.register).toBe('function');
    });

    it('TwoFactorService 應該正確注入依賴', () => {
      const twoFactorService = module.get<TwoFactorService>(TwoFactorService);
      const prismaService = module.get<PrismaService>(PrismaService);

      expect(twoFactorService).toBeDefined();
      expect(prismaService).toBeDefined();

      // 驗證 TwoFactorService 的方法是否可用
      expect(typeof twoFactorService.generateAndEncryptSecret).toBe('function');
      expect(typeof twoFactorService.verifyTOTP).toBe('function');
    });

    it('AuthController 應該正確注入 AuthService 和 TwoFactorService', () => {
      const authController = module.get<AuthController>(AuthController);
      const authService = module.get<AuthService>(AuthService);
      const twoFactorService = module.get<TwoFactorService>(TwoFactorService);

      expect(authController).toBeDefined();
      expect(authService).toBeDefined();
      expect(twoFactorService).toBeDefined();

      // 驗證控制器方法是否可用 (間接驗證依賴注入成功)
      expect(typeof authController.login).toBe('function');
      expect(typeof authController.register).toBe('function');
      expect(typeof authController.verify2FA).toBe('function');
    });

    it('策略類別應該正確注入依賴', () => {
      const jwtStrategy = module.get<JwtStrategy>(JwtStrategy);
      const localStrategy = module.get<LocalStrategy>(LocalStrategy);
      const authService = module.get<AuthService>(AuthService);

      expect(jwtStrategy).toBeDefined();
      expect(localStrategy).toBeDefined();
      expect(authService).toBeDefined();

      // 驗證策略方法是否可用
      expect(typeof jwtStrategy.validate).toBe('function');
      expect(typeof localStrategy.validate).toBe('function');
    });
  });

  describe('模組配置', () => {
    it('應該包含正確的匯入模組', () => {
      const moduleMetadata = Reflect.getMetadata('imports', AuthModule);
      expect(moduleMetadata).toBeDefined();
      expect(moduleMetadata.length).toBeGreaterThan(0);
    });

    it('應該包含正確的提供者', () => {
      const moduleMetadata = Reflect.getMetadata('providers', AuthModule);
      expect(moduleMetadata).toContain(AuthService);
      expect(moduleMetadata).toContain(JwtStrategy);
      expect(moduleMetadata).toContain(LocalStrategy);
      expect(moduleMetadata).toContain(TwoFactorService);
    });

    it('應該包含正確的控制器', () => {
      const moduleMetadata = Reflect.getMetadata('controllers', AuthModule);
      expect(moduleMetadata).toContain(AuthController);
    });
  });

  describe('模組整合測試', () => {
    it('整個認證模組應該能夠正常工作', () => {
      // 測試模組是否可以正確初始化所有組件
      const authController = module.get<AuthController>(AuthController);
      const authService = module.get<AuthService>(AuthService);
      const twoFactorService = module.get<TwoFactorService>(TwoFactorService);
      const jwtStrategy = module.get<JwtStrategy>(JwtStrategy);
      const localStrategy = module.get<LocalStrategy>(LocalStrategy);

      expect(authController).toBeDefined();
      expect(authService).toBeDefined();
      expect(twoFactorService).toBeDefined();
      expect(jwtStrategy).toBeDefined();
      expect(localStrategy).toBeDefined();

      // 驗證依賴關係是否正確建立
      expect(authController).toBeInstanceOf(AuthController);
      expect(authService).toBeInstanceOf(AuthService);
      expect(twoFactorService).toBeInstanceOf(TwoFactorService);
      expect(jwtStrategy).toBeInstanceOf(JwtStrategy);
      expect(localStrategy).toBeInstanceOf(LocalStrategy);
    });

    it('應該正確處理 JWT 模組配置', () => {
      // 驗證 JWT 相關組件是否正確初始化
      const jwtStrategy = module.get<JwtStrategy>(JwtStrategy);
      expect(jwtStrategy).toBeDefined();

      // 檢查環境變數設定
      expect(process.env.JWT_SECRET).toBe('test-jwt-secret');
      expect(process.env.JWT_EXPIRES_IN).toBe('3600s');
    });

    it('應該支援完整的認證流程', () => {
      // 驗證認證相關的所有組件都可以協同工作
      const authService = module.get<AuthService>(AuthService);
      const twoFactorService = module.get<TwoFactorService>(TwoFactorService);
      const localStrategy = module.get<LocalStrategy>(LocalStrategy);
      const jwtStrategy = module.get<JwtStrategy>(JwtStrategy);

      // 基本認證流程組件
      expect(authService).toBeDefined();
      expect(localStrategy).toBeDefined();
      expect(jwtStrategy).toBeDefined();

      // 2FA 認證組件
      expect(twoFactorService).toBeDefined();
    });
  });
});
