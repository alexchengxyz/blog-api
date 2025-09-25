import { Test, TestingModule } from '@nestjs/testing';
import { CommentsController } from './comments.controller';
import { CommentsService } from './comments.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';

describe('CommentsController', () => {
  let controller: CommentsController;
  let commentsService: CommentsService;

  const mockUser = { userId: 1, role: 'USER' };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CommentsController],
      providers: [
        {
          provide: CommentsService,
          useValue: {
            findByPost: jest.fn(),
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

    controller = module.get<CommentsController>(CommentsController);
    commentsService = module.get<CommentsService>(CommentsService);
  });

  it('應該被正確建立', () => {
    expect(controller).toBeDefined();
  });

  describe('findByPost', () => {
    it('應該呼叫 commentsService.findByPost 並回傳結果', async () => {
      const postId = '1';
      const result = [
        { id: 1, content: '留言1', userId: 1, postId: 1 },
        { id: 2, content: '留言2', userId: 2, postId: 1 },
      ];
      (commentsService.findByPost as jest.Mock).mockResolvedValue(result);

      expect(await controller.findByPost(postId)).toEqual(result);
      expect(commentsService.findByPost).toHaveBeenCalledWith(1);
    });
  });

  describe('create', () => {
    it('應該呼叫 commentsService.create', async () => {
      const postId = '1';
      const content = '新留言';
      const req = { user: mockUser } as any;
      (commentsService.create as jest.Mock).mockResolvedValue(undefined);

      await controller.create(postId, content, req);
      expect(commentsService.create).toHaveBeenCalledWith(1, 1, '新留言');
    });
  });

  describe('update', () => {
    it('應該呼叫 commentsService.update', async () => {
      const id = '1';
      const content = '更新留言';
      const req = { user: mockUser } as any;
      (commentsService.update as jest.Mock).mockResolvedValue(undefined);

      await controller.update(id, content, req);
      expect(commentsService.update).toHaveBeenCalledWith(
        1,
        '更新留言',
        mockUser,
      );
    });
  });

  describe('remove', () => {
    it('應該呼叫 commentsService.remove', async () => {
      const id = '1';
      const req = { user: mockUser } as any;
      (commentsService.remove as jest.Mock).mockResolvedValue(undefined);

      await controller.remove(id, req);
      expect(commentsService.remove).toHaveBeenCalledWith(1, mockUser);
    });
  });
});
