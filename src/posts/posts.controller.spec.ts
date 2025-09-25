import { Test, TestingModule } from '@nestjs/testing';
import { PostsController } from './posts.controller';
import { PostsService } from './posts.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';

describe('PostsController', () => {
  let controller: PostsController;
  let postsService: PostsService;

  const mockUser = { userId: 1, role: 'AUTHOR' };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PostsController],
      providers: [
        {
          provide: PostsService,
          useValue: {
            findAll: jest.fn(),
            findOne: jest.fn(),
            create: jest.fn(),
            update: jest.fn(),
            remove: jest.fn(),
          },
        },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: jest.fn(() => true) })
      .overrideGuard(RolesGuard)
      .useValue({ canActivate: jest.fn(() => true) })
      .compile();

    controller = module.get<PostsController>(PostsController);
    postsService = module.get<PostsService>(PostsService);
  });

  it('應該被正確建立', () => {
    expect(controller).toBeDefined();
  });

  describe('findAll', () => {
    it('應該呼叫 postsService.findAll 並回傳結果', async () => {
      const query = { page: 1, limit: 10, search: 'test' };
      const result = { posts: [], total: 0 };
      (postsService.findAll as jest.Mock).mockResolvedValue(result);

      expect(await controller.findAll(query)).toEqual(result);
      expect(postsService.findAll).toHaveBeenCalledWith(query);
    });
  });

  describe('findOne', () => {
    it('應該呼叫 postsService.findOne 並回傳結果', async () => {
      const id = '1';
      const result = { id: 1, title: 'Test Post', content: 'Test Content' };
      (postsService.findOne as jest.Mock).mockResolvedValue(result);

      expect(await controller.findOne(id)).toEqual(result);
      expect(postsService.findOne).toHaveBeenCalledWith(1);
    });
  });

  describe('create', () => {
    it('應該呼叫 postsService.create', async () => {
      const data = {
        title: '新文章',
        content: '內容...',
        category: 1,
        tags: [1, 2],
      };
      const req = { user: mockUser } as any;
      (postsService.create as jest.Mock).mockResolvedValue(undefined);

      await controller.create(data, req);
      expect(postsService.create).toHaveBeenCalledWith({
        title: '新文章',
        content: '內容...',
        category: { connect: { id: 1 } },
        tags: { connect: [{ id: 1 }, { id: 2 }] },
        author: { connect: { id: 1 } },
      });
    });

    it('建立文章時若無 tags 應正確處理', async () => {
      const data = {
        title: '新文章',
        content: '內容...',
        category: 1,
      };
      const req = { user: mockUser } as any;
      (postsService.create as jest.Mock).mockResolvedValue(undefined);

      await controller.create(data, req);
      expect(postsService.create).toHaveBeenCalledWith({
        title: '新文章',
        content: '內容...',
        category: { connect: { id: 1 } },
        author: { connect: { id: 1 } },
      });
    });
  });

  describe('update', () => {
    it('應該呼叫 postsService.update', async () => {
      const id = '1';
      const data = { title: '新標題', content: '新內容' };
      const req = { user: mockUser } as any;
      (postsService.update as jest.Mock).mockResolvedValue(undefined);

      await controller.update(id, data, req);
      expect(postsService.update).toHaveBeenCalledWith(1, data, mockUser);
    });
  });

  describe('remove', () => {
    it('應該呼叫 postsService.remove', async () => {
      const id = '1';
      const req = { user: mockUser } as any;
      (postsService.remove as jest.Mock).mockResolvedValue(undefined);

      await controller.remove(id, req);
      expect(postsService.remove).toHaveBeenCalledWith(1, mockUser);
    });
  });
});
