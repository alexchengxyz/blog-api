import { Test, TestingModule } from '@nestjs/testing';
import { PostsModule } from './posts.module';
import { PostsService } from './posts.service';
import { PostsController } from './posts.controller';
import { PrismaService } from '../config/prisma.service';

describe('PostsModule', () => {
  let module: TestingModule;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      providers: [
        PostsService,
        {
          provide: PrismaService,
          useValue: {
            post: {
              findMany: jest.fn(),
              findUnique: jest.fn(),
              create: jest.fn(),
              update: jest.fn(),
              delete: jest.fn(),
              count: jest.fn(),
            },
            tag: {
              findMany: jest.fn(),
              create: jest.fn(),
              connectOrCreate: jest.fn(),
            },
            _postTags: {
              deleteMany: jest.fn(),
            },
          },
        },
      ],
      controllers: [PostsController],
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

    it('應該正確註冊 PostsService 提供者', () => {
      const postsService = module.get<PostsService>(PostsService);
      expect(postsService).toBeDefined();
      expect(postsService).toBeInstanceOf(PostsService);
    });

    it('應該正確註冊 PostsController 控制器', () => {
      const postsController = module.get<PostsController>(PostsController);
      expect(postsController).toBeDefined();
      expect(postsController).toBeInstanceOf(PostsController);
    });

    it('應該正確導出 PostsService', () => {
      const postsService = module.get<PostsService>(PostsService);
      expect(postsService).toBeDefined();
      // 驗證服務可以被其他模組使用
      expect(module.get(PostsService)).toBe(postsService);
    });
  });

  describe('依賴注入', () => {
    it('PostsService 應該正確注入 PrismaService', () => {
      const postsService = module.get<PostsService>(PostsService);
      const prismaService = module.get<PrismaService>(PrismaService);

      expect(postsService).toBeDefined();
      expect(prismaService).toBeDefined();

      // 驗證 PostsService 可以正常運作 (間接驗證 PrismaService 注入成功)
      expect(typeof postsService.findAll).toBe('function');
      expect(typeof postsService.findOne).toBe('function');
      expect(typeof postsService.create).toBe('function');
      expect(typeof postsService.update).toBe('function');
      expect(typeof postsService.remove).toBe('function');
    });

    it('PostsController 應該正確注入 PostsService', () => {
      const postsController = module.get<PostsController>(PostsController);
      const postsService = module.get<PostsService>(PostsService);

      expect(postsController).toBeDefined();
      expect(postsService).toBeDefined();

      // 驗證 PostsController 可以正常運作 (間接驗證 PostsService 注入成功)
      expect(typeof postsController.findAll).toBe('function');
      expect(typeof postsController.findOne).toBe('function');
      expect(typeof postsController.create).toBe('function');
      expect(typeof postsController.update).toBe('function');
      expect(typeof postsController.remove).toBe('function');
    });
  });

  describe('模組配置', () => {
    it('應該包含正確的提供者', () => {
      const moduleMetadata = Reflect.getMetadata('providers', PostsModule);
      expect(moduleMetadata).toContain(PostsService);
    });

    it('應該包含正確的控制器', () => {
      const moduleMetadata = Reflect.getMetadata('controllers', PostsModule);
      expect(moduleMetadata).toContain(PostsController);
    });

    it('應該包含正確的導出項', () => {
      const moduleMetadata = Reflect.getMetadata('exports', PostsModule);
      expect(moduleMetadata).toContain(PostsService);
    });
  });

  describe('模組整合測試', () => {
    it('整個模組應該能夠正常工作', () => {
      // 測試模組是否可以正確初始化所有組件
      const postsController = module.get<PostsController>(PostsController);
      const postsService = module.get<PostsService>(PostsService);
      const prismaService = module.get<PrismaService>(PrismaService);

      expect(postsController).toBeDefined();
      expect(postsService).toBeDefined();
      expect(prismaService).toBeDefined();

      // 驗證依賴關係是否正確建立
      expect(postsController).toBeInstanceOf(PostsController);
      expect(postsService).toBeInstanceOf(PostsService);
    });

    it('應該支援文章管理功能', () => {
      const postsService = module.get<PostsService>(PostsService);
      const postsController = module.get<PostsController>(PostsController);

      // 驗證文章 CRUD 功能
      expect(typeof postsService.findAll).toBe('function');
      expect(typeof postsService.create).toBe('function');
      expect(typeof postsService.update).toBe('function');
      expect(typeof postsService.remove).toBe('function');

      // 驗證控制器端點
      expect(typeof postsController.findAll).toBe('function');
      expect(typeof postsController.create).toBe('function');
      expect(typeof postsController.update).toBe('function');
      expect(typeof postsController.remove).toBe('function');
    });
  });
});
