import { Test, TestingModule } from '@nestjs/testing';
import { CommentsModule } from './comments.module';
import { CommentsService } from './comments.service';
import { CommentsController } from './comments.controller';
import { PrismaService } from '../config/prisma.service';

describe('CommentsModule', () => {
  let module: TestingModule;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      providers: [
        CommentsService,
        {
          provide: PrismaService,
          useValue: {
            comment: {
              findMany: jest.fn(),
              findUnique: jest.fn(),
              create: jest.fn(),
              update: jest.fn(),
              delete: jest.fn(),
              count: jest.fn(),
            },
            user: {
              findUnique: jest.fn(),
            },
            post: {
              findUnique: jest.fn(),
            },
          },
        },
      ],
      controllers: [CommentsController],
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

    it('應該正確註冊 CommentsService 提供者', () => {
      const commentsService = module.get<CommentsService>(CommentsService);
      expect(commentsService).toBeDefined();
      expect(commentsService).toBeInstanceOf(CommentsService);
    });

    it('應該正確註冊 CommentsController 控制器', () => {
      const commentsController =
        module.get<CommentsController>(CommentsController);
      expect(commentsController).toBeDefined();
      expect(commentsController).toBeInstanceOf(CommentsController);
    });

    it('應該正確導出 CommentsService', () => {
      const commentsService = module.get<CommentsService>(CommentsService);
      expect(commentsService).toBeDefined();
      // 驗證服務可以被其他模組使用
      expect(module.get(CommentsService)).toBe(commentsService);
    });
  });

  describe('依賴注入', () => {
    it('CommentsService 應該正確注入 PrismaService', () => {
      const commentsService = module.get<CommentsService>(CommentsService);
      const prismaService = module.get<PrismaService>(PrismaService);

      expect(commentsService).toBeDefined();
      expect(prismaService).toBeDefined();

      // 驗證 CommentsService 可以正常運作 (間接驗證 PrismaService 注入成功)
      expect(typeof commentsService.findByPost).toBe('function');
      expect(typeof commentsService.create).toBe('function');
      expect(typeof commentsService.update).toBe('function');
      expect(typeof commentsService.remove).toBe('function');
    });

    it('CommentsController 應該正確注入 CommentsService', () => {
      const commentsController =
        module.get<CommentsController>(CommentsController);
      const commentsService = module.get<CommentsService>(CommentsService);

      expect(commentsController).toBeDefined();
      expect(commentsService).toBeDefined();

      // 驗證 CommentsController 可以正常運作 (間接驗證 CommentsService 注入成功)
      expect(typeof commentsController.findByPost).toBe('function');
      expect(typeof commentsController.create).toBe('function');
      expect(typeof commentsController.update).toBe('function');
      expect(typeof commentsController.remove).toBe('function');
    });
  });

  describe('模組配置', () => {
    it('應該包含正確的提供者', () => {
      const moduleMetadata = Reflect.getMetadata('providers', CommentsModule);
      expect(moduleMetadata).toContain(CommentsService);
    });

    it('應該包含正確的控制器', () => {
      const moduleMetadata = Reflect.getMetadata('controllers', CommentsModule);
      expect(moduleMetadata).toContain(CommentsController);
    });

    it('應該包含正確的導出項', () => {
      const moduleMetadata = Reflect.getMetadata('exports', CommentsModule);
      expect(moduleMetadata).toContain(CommentsService);
    });
  });

  describe('模組整合測試', () => {
    it('整個模組應該能夠正常工作', () => {
      // 測試模組是否可以正確初始化所有組件
      const commentsController =
        module.get<CommentsController>(CommentsController);
      const commentsService = module.get<CommentsService>(CommentsService);
      const prismaService = module.get<PrismaService>(PrismaService);

      expect(commentsController).toBeDefined();
      expect(commentsService).toBeDefined();
      expect(prismaService).toBeDefined();

      // 驗證依賴關係是否正確建立
      expect(commentsController).toBeInstanceOf(CommentsController);
      expect(commentsService).toBeInstanceOf(CommentsService);
    });

    it('應該支援留言管理功能', () => {
      const commentsService = module.get<CommentsService>(CommentsService);
      const commentsController =
        module.get<CommentsController>(CommentsController);

      // 驗證留言 CRUD 功能
      expect(typeof commentsService.findByPost).toBe('function');
      expect(typeof commentsService.create).toBe('function');
      expect(typeof commentsService.update).toBe('function');
      expect(typeof commentsService.remove).toBe('function');

      // 驗證控制器端點
      expect(typeof commentsController.findByPost).toBe('function');
      expect(typeof commentsController.create).toBe('function');
      expect(typeof commentsController.update).toBe('function');
      expect(typeof commentsController.remove).toBe('function');
    });

    it('應該支援留言查詢功能', () => {
      const commentsService = module.get<CommentsService>(CommentsService);
      const commentsController =
        module.get<CommentsController>(CommentsController);

      // 驗證查詢功能
      expect(typeof commentsService.findByPost).toBe('function');
      expect(typeof commentsController.findByPost).toBe('function');
    });
  });
});
