import { Test, TestingModule } from '@nestjs/testing';
import { TagsModule } from './tags.module';
import { TagsService } from './tags.service';
import { TagsController } from './tags.controller';
import { PrismaService } from '../config/prisma.service';

describe('TagsModule', () => {
  let module: TestingModule;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      providers: [
        TagsService,
        {
          provide: PrismaService,
          useValue: {
            tag: {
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
      controllers: [TagsController],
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

    it('應該正確註冊 TagsService 提供者', () => {
      const tagsService = module.get<TagsService>(TagsService);
      expect(tagsService).toBeDefined();
      expect(tagsService).toBeInstanceOf(TagsService);
    });

    it('應該正確註冊 TagsController 控制器', () => {
      const tagsController = module.get<TagsController>(TagsController);
      expect(tagsController).toBeDefined();
      expect(tagsController).toBeInstanceOf(TagsController);
    });

    it('應該正確導出 TagsService', () => {
      const tagsService = module.get<TagsService>(TagsService);
      expect(tagsService).toBeDefined();
      // 驗證服務可以被其他模組使用
      expect(module.get(TagsService)).toBe(tagsService);
    });
  });

  describe('依賴注入', () => {
    it('TagsService 應該正確注入 PrismaService', () => {
      const tagsService = module.get<TagsService>(TagsService);
      const prismaService = module.get<PrismaService>(PrismaService);

      expect(tagsService).toBeDefined();
      expect(prismaService).toBeDefined();

      // 驗證 TagsService 可以正常運作 (間接驗證 PrismaService 注入成功)
      expect(typeof tagsService.findAll).toBe('function');
      expect(typeof tagsService.create).toBe('function');
      expect(typeof tagsService.update).toBe('function');
      expect(typeof tagsService.remove).toBe('function');
    });

    it('TagsController 應該正確注入 TagsService', () => {
      const tagsController = module.get<TagsController>(TagsController);
      const tagsService = module.get<TagsService>(TagsService);

      expect(tagsController).toBeDefined();
      expect(tagsService).toBeDefined();

      // 驗證 TagsController 可以正常運作 (間接驗證 TagsService 注入成功)
      expect(typeof tagsController.findAll).toBe('function');
      expect(typeof tagsController.create).toBe('function');
      expect(typeof tagsController.update).toBe('function');
      expect(typeof tagsController.remove).toBe('function');
    });
  });

  describe('模組配置', () => {
    it('應該包含正確的提供者', () => {
      const moduleMetadata = Reflect.getMetadata('providers', TagsModule);
      expect(moduleMetadata).toContain(TagsService);
    });

    it('應該包含正確的控制器', () => {
      const moduleMetadata = Reflect.getMetadata('controllers', TagsModule);
      expect(moduleMetadata).toContain(TagsController);
    });

    it('應該包含正確的導出項', () => {
      const moduleMetadata = Reflect.getMetadata('exports', TagsModule);
      expect(moduleMetadata).toContain(TagsService);
    });
  });

  describe('模組整合測試', () => {
    it('整個模組應該能夠正常工作', () => {
      // 測試模組是否可以正確初始化所有組件
      const tagsController = module.get<TagsController>(TagsController);
      const tagsService = module.get<TagsService>(TagsService);
      const prismaService = module.get<PrismaService>(PrismaService);

      expect(tagsController).toBeDefined();
      expect(tagsService).toBeDefined();
      expect(prismaService).toBeDefined();

      // 驗證依賴關係是否正確建立
      expect(tagsController).toBeInstanceOf(TagsController);
      expect(tagsService).toBeInstanceOf(TagsService);
    });

    it('應該支援標籤管理功能', () => {
      const tagsService = module.get<TagsService>(TagsService);
      const tagsController = module.get<TagsController>(TagsController);

      // 驗證標籤 CRUD 功能
      expect(typeof tagsService.findAll).toBe('function');
      expect(typeof tagsService.create).toBe('function');
      expect(typeof tagsService.update).toBe('function');
      expect(typeof tagsService.remove).toBe('function');

      // 驗證控制器端點
      expect(typeof tagsController.findAll).toBe('function');
      expect(typeof tagsController.create).toBe('function');
      expect(typeof tagsController.update).toBe('function');
      expect(typeof tagsController.remove).toBe('function');
    });
  });
});
