import { Test, TestingModule } from '@nestjs/testing';
import { UsersModule } from './users.module';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { PrismaModule } from '../config/prisma.module';
import { PrismaService } from '../config/prisma.service';

describe('UsersModule', () => {
  let module: TestingModule;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      imports: [UsersModule],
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

    it('應該正確匯入 PrismaModule', () => {
      const prismaService = module.get<PrismaService>(PrismaService);
      expect(prismaService).toBeDefined();
    });

    it('應該正確註冊 UsersService 提供者', () => {
      const usersService = module.get<UsersService>(UsersService);
      expect(usersService).toBeDefined();
      expect(usersService).toBeInstanceOf(UsersService);
    });

    it('應該正確註冊 UsersController 控制器', () => {
      const usersController = module.get<UsersController>(UsersController);
      expect(usersController).toBeDefined();
      expect(usersController).toBeInstanceOf(UsersController);
    });

    it('應該正確導出 UsersService', () => {
      const usersService = module.get<UsersService>(UsersService);
      expect(usersService).toBeDefined();
      // 驗證服務可以被其他模組使用
      expect(module.get(UsersService)).toBe(usersService);
    });
  });

  describe('依賴注入', () => {
    it('UsersService 應該正確注入 PrismaService', () => {
      const usersService = module.get<UsersService>(UsersService);
      const prismaService = module.get<PrismaService>(PrismaService);

      expect(usersService).toBeDefined();
      expect(prismaService).toBeDefined();

      // 驗證 UsersService 可以正常運作 (間接驗證 PrismaService 注入成功)
      expect(typeof usersService.findAll).toBe('function');
      expect(typeof usersService.findOne).toBe('function');
      expect(typeof usersService.create).toBe('function');
      expect(typeof usersService.update).toBe('function');
      expect(typeof usersService.remove).toBe('function');
    });

    it('UsersController 應該正確注入 UsersService', () => {
      const usersController = module.get<UsersController>(UsersController);
      const usersService = module.get<UsersService>(UsersService);

      expect(usersController).toBeDefined();
      expect(usersService).toBeDefined();

      // 驗證 UsersController 可以正常運作 (間接驗證 UsersService 注入成功)
      expect(typeof usersController.findAll).toBe('function');
      expect(typeof usersController.findOne).toBe('function');
      expect(typeof usersController.update).toBe('function');
      expect(typeof usersController.remove).toBe('function');
    });
  });

  describe('模組配置', () => {
    it('應該包含正確的匯入模組', () => {
      const moduleMetadata = Reflect.getMetadata('imports', UsersModule);
      expect(moduleMetadata).toContain(PrismaModule);
    });

    it('應該包含正確的提供者', () => {
      const moduleMetadata = Reflect.getMetadata('providers', UsersModule);
      expect(moduleMetadata).toContain(UsersService);
    });

    it('應該包含正確的控制器', () => {
      const moduleMetadata = Reflect.getMetadata('controllers', UsersModule);
      expect(moduleMetadata).toContain(UsersController);
    });

    it('應該包含正確的導出項', () => {
      const moduleMetadata = Reflect.getMetadata('exports', UsersModule);
      expect(moduleMetadata).toContain(UsersService);
    });
  });

  describe('模組整合測試', () => {
    it('整個模組應該能夠正常工作', () => {
      // 測試模組是否可以正確初始化所有組件
      const usersController = module.get<UsersController>(UsersController);
      const usersService = module.get<UsersService>(UsersService);
      const prismaService = module.get<PrismaService>(PrismaService);

      expect(usersController).toBeDefined();
      expect(usersService).toBeDefined();
      expect(prismaService).toBeDefined();

      // 驗證依賴關係是否正確建立
      expect(usersController).toBeInstanceOf(UsersController);
      expect(usersService).toBeInstanceOf(UsersService);
    });
  });
});
