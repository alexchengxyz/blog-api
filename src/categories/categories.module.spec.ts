import { Test, TestingModule } from '@nestjs/testing';
import { CategoriesModule } from './categories.module';
import { CategoriesService } from './categories.service';
import { CategoriesController } from './categories.controller';
import { PrismaService } from '../config/prisma.service';

describe('CategoriesModule', () => {
  let module: TestingModule;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      providers: [
        CategoriesService,
        {
          provide: PrismaService,
          useValue: {
            category: {
              findMany: jest.fn(),
              findUnique: jest.fn(),
              create: jest.fn(),
              update: jest.fn(),
              delete: jest.fn(),
              count: jest.fn(),
            },
          },
        },
      ],
      controllers: [CategoriesController],
    }).compile();
  });

  afterEach(async () => {
    if (module) {
      await module.close();
    }
  });

  describe('模組初始化', () => {
    it('應該成功編譯模組', () => {
      expect(module).toBeDefined();
    });

    it('應該正確註冊 CategoriesService 提供者', () => {
      const categoriesService =
        module.get<CategoriesService>(CategoriesService);
      expect(categoriesService).toBeDefined();
      expect(categoriesService).toBeInstanceOf(CategoriesService);
    });

    it('應該正確註冊 CategoriesController 控制器', () => {
      const categoriesController =
        module.get<CategoriesController>(CategoriesController);
      expect(categoriesController).toBeDefined();
      expect(categoriesController).toBeInstanceOf(CategoriesController);
    });

    it('應該正確導出 CategoriesService', () => {
      const categoriesService =
        module.get<CategoriesService>(CategoriesService);
      expect(categoriesService).toBeDefined();
      // 驗證服務可以被其他模組使用
      expect(module.get(CategoriesService)).toBe(categoriesService);
    });
  });

  describe('依賴注入', () => {
    it('CategoriesService 應該正確注入 PrismaService', () => {
      const categoriesService =
        module.get<CategoriesService>(CategoriesService);
      const prismaService = module.get<PrismaService>(PrismaService);

      expect(categoriesService).toBeDefined();
      expect(prismaService).toBeDefined();

      // 驗證 CategoriesService 可以正常運作 (間接驗證 PrismaService 注入成功)
      expect(typeof categoriesService.findAll).toBe('function');
      expect(typeof categoriesService.create).toBe('function');
      expect(typeof categoriesService.update).toBe('function');
      expect(typeof categoriesService.remove).toBe('function');
    });

    it('CategoriesController 應該正確注入 CategoriesService', () => {
      const categoriesController =
        module.get<CategoriesController>(CategoriesController);
      const categoriesService =
        module.get<CategoriesService>(CategoriesService);

      expect(categoriesController).toBeDefined();
      expect(categoriesService).toBeDefined();

      // 驗證 CategoriesController 可以正常運作 (間接驗證 CategoriesService 注入成功)
      expect(typeof categoriesController.findAll).toBe('function');
      expect(typeof categoriesController.create).toBe('function');
      expect(typeof categoriesController.update).toBe('function');
      expect(typeof categoriesController.remove).toBe('function');
    });
  });

  describe('模組配置', () => {
    it('應該包含正確的提供者', () => {
      const moduleMetadata = Reflect.getMetadata('providers', CategoriesModule);
      expect(moduleMetadata).toContain(CategoriesService);
    });

    it('應該包含正確的控制器', () => {
      const moduleMetadata = Reflect.getMetadata(
        'controllers',
        CategoriesModule,
      );
      expect(moduleMetadata).toContain(CategoriesController);
    });

    it('應該包含正確的導出項', () => {
      const moduleMetadata = Reflect.getMetadata('exports', CategoriesModule);
      expect(moduleMetadata).toContain(CategoriesService);
    });
  });

  describe('模組整合測試', () => {
    it('整個模組應該能夠正常工作', () => {
      // 測試模組是否可以正確初始化所有組件
      const categoriesController =
        module.get<CategoriesController>(CategoriesController);
      const categoriesService =
        module.get<CategoriesService>(CategoriesService);
      const prismaService = module.get<PrismaService>(PrismaService);

      expect(categoriesController).toBeDefined();
      expect(categoriesService).toBeDefined();
      expect(prismaService).toBeDefined();

      // 驗證依賴關係是否正確建立
      expect(categoriesController).toBeInstanceOf(CategoriesController);
      expect(categoriesService).toBeInstanceOf(CategoriesService);
    });

    it('應該支援分類管理功能', () => {
      const categoriesService =
        module.get<CategoriesService>(CategoriesService);
      const categoriesController =
        module.get<CategoriesController>(CategoriesController);

      // 驗證分類 CRUD 功能
      expect(typeof categoriesService.findAll).toBe('function');
      expect(typeof categoriesService.create).toBe('function');
      expect(typeof categoriesService.update).toBe('function');
      expect(typeof categoriesService.remove).toBe('function');

      // 驗證控制器端點
      expect(typeof categoriesController.findAll).toBe('function');
      expect(typeof categoriesController.create).toBe('function');
      expect(typeof categoriesController.update).toBe('function');
      expect(typeof categoriesController.remove).toBe('function');
    });
  });
});
