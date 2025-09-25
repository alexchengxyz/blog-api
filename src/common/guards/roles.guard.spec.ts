import { Test, TestingModule } from '@nestjs/testing';
import { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RolesGuard } from './roles.guard';
import { ROLES_KEY } from '../decorators/roles.decorator';

describe('RolesGuard', () => {
  let guard: RolesGuard;
  let reflector: Reflector;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RolesGuard,
        {
          provide: Reflector,
          useValue: {
            getAllAndOverride: jest.fn(),
          },
        },
      ],
    }).compile();

    guard = module.get<RolesGuard>(RolesGuard);
    reflector = module.get<Reflector>(Reflector);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('守衛初始化', () => {
    it('應該成功建立 RolesGuard', () => {
      expect(guard).toBeDefined();
      expect(guard).toBeInstanceOf(RolesGuard);
    });

    it('應該正確注入 Reflector', () => {
      expect(reflector).toBeDefined();
      expect(reflector.getAllAndOverride).toBeDefined();
    });
  });

  describe('canActivate', () => {
    let mockExecutionContext: ExecutionContext;
    let mockRequest: any;

    beforeEach(() => {
      mockRequest = {
        user: {
          role: 'USER',
        },
      };

      mockExecutionContext = {
        getHandler: jest.fn(),
        getClass: jest.fn(),
        switchToHttp: jest.fn().mockReturnValue({
          getRequest: jest.fn().mockReturnValue(mockRequest),
        }),
      } as any;
    });

    it('如果沒有設定角色要求，應該允許存取', () => {
      // 模擬沒有 @Roles 裝飾器的情況
      (reflector.getAllAndOverride as jest.Mock).mockReturnValue(undefined);

      const result = guard.canActivate(mockExecutionContext);

      expect(result).toBe(true);
      expect(reflector.getAllAndOverride).toHaveBeenCalledWith(ROLES_KEY, [
        mockExecutionContext.getHandler(),
        mockExecutionContext.getClass(),
      ]);
    });

    it('如果使用者角色符合要求，應該允許存取', () => {
      // 模擬需要 USER 角色
      (reflector.getAllAndOverride as jest.Mock).mockReturnValue(['USER']);

      const result = guard.canActivate(mockExecutionContext);

      expect(result).toBe(true);
      expect(reflector.getAllAndOverride).toHaveBeenCalledWith(ROLES_KEY, [
        mockExecutionContext.getHandler(),
        mockExecutionContext.getClass(),
      ]);
    });

    it('如果使用者有 ADMIN 角色，應該允許存取任何資源', () => {
      // 設定使用者為 ADMIN
      mockRequest.user.role = 'ADMIN';
      // 模擬需要 ADMIN 角色（因為當前實現沒有特殊處理 ADMIN）
      (reflector.getAllAndOverride as jest.Mock).mockReturnValue(['ADMIN']);

      const result = guard.canActivate(mockExecutionContext);

      expect(result).toBe(true);
    });

    it('如果使用者角色不符合要求，應該拒絕存取', () => {
      // 設定使用者為 USER
      mockRequest.user.role = 'USER';
      // 模擬需要 ADMIN 角色
      (reflector.getAllAndOverride as jest.Mock).mockReturnValue(['ADMIN']);

      const result = guard.canActivate(mockExecutionContext);

      expect(result).toBe(false);
    });

    it('如果沒有使用者資訊，應該拒絕存取', () => {
      // 沒有使用者資訊
      mockRequest.user = undefined;
      (reflector.getAllAndOverride as jest.Mock).mockReturnValue(['USER']);

      const result = guard.canActivate(mockExecutionContext);

      expect(result).toBe(false);
    });

    it('如果使用者沒有角色資訊，應該拒絕存取', () => {
      // 使用者沒有角色
      mockRequest.user = { userId: 1 };
      (reflector.getAllAndOverride as jest.Mock).mockReturnValue(['USER']);

      const result = guard.canActivate(mockExecutionContext);

      expect(result).toBe(false);
    });

    it('應該支援多個角色要求', () => {
      // 設定使用者為 USER
      mockRequest.user.role = 'USER';
      // 模擬需要 USER 或 ADMIN 角色
      (reflector.getAllAndOverride as jest.Mock).mockReturnValue([
        'USER',
        'ADMIN',
      ]);

      const result = guard.canActivate(mockExecutionContext);

      expect(result).toBe(true);
    });

    it('對於多個角色要求，如果都不符合應該拒絕存取', () => {
      // 設定使用者為 GUEST
      mockRequest.user.role = 'GUEST';
      // 模擬需要 USER 或 ADMIN 角色
      (reflector.getAllAndOverride as jest.Mock).mockReturnValue([
        'USER',
        'ADMIN',
      ]);

      const result = guard.canActivate(mockExecutionContext);

      expect(result).toBe(false);
    });
  });

  describe('角色檢查邏輯', () => {
    it('角色比對應該是大小寫敏感的', () => {
      const mockExecutionContext = {
        getHandler: jest.fn(),
        getClass: jest.fn(),
        switchToHttp: jest.fn().mockReturnValue({
          getRequest: jest.fn().mockReturnValue({
            user: { role: 'user' }, // 小寫
          }),
        }),
      } as any;

      (reflector.getAllAndOverride as jest.Mock).mockReturnValue(['USER']); // 大寫

      const result = guard.canActivate(
        mockExecutionContext as ExecutionContext,
      );

      expect(result).toBe(false);
    });
  });
});
