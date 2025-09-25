import { Test, TestingModule } from '@nestjs/testing';
import { CommentsService } from './comments.service';
import { PrismaService } from '../config/prisma.service';
import { NotFoundException, ForbiddenException } from '@nestjs/common';

describe('CommentsService', () => {
  let service: CommentsService;
  let mockPrismaService: any;

  const mockComment = {
    id: 1,
    postId: 1,
    authorId: 1,
    content: 'Test comment',
    createdAt: new Date(),
    updatedAt: new Date(),
    author: { id: 1, name: 'Test Author' },
  };

  const mockUser = {
    userId: 1,
    role: 'USER',
  };

  const mockAdmin = {
    userId: 2,
    role: 'ADMIN',
  };

  beforeEach(async () => {
    mockPrismaService = {
      comment: {
        create: jest.fn(),
        findMany: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CommentsService,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    service = module.get<CommentsService>(CommentsService);

    jest.clearAllMocks();
  });

  describe('create', () => {
    it('應該成功創建評論', async () => {
      mockPrismaService.comment.create.mockResolvedValue(mockComment);

      const result = await service.create(1, 1, 'Test comment');

      expect(result).toEqual(mockComment);
      expect(mockPrismaService.comment.create).toHaveBeenCalledWith({
        data: { postId: 1, authorId: 1, content: 'Test comment' },
      });
    });
  });

  describe('findByPost', () => {
    it('應該回傳指定文章的所有評論', async () => {
      const mockComments = [mockComment, { ...mockComment, id: 2 }];
      mockPrismaService.comment.findMany.mockResolvedValue(mockComments);

      const result = await service.findByPost(1);

      expect(result).toEqual(mockComments);
      expect(mockPrismaService.comment.findMany).toHaveBeenCalledWith({
        where: { postId: 1 },
        include: { author: true },
      });
    });
  });

  describe('update', () => {
    it('作者應該能夠更新自己的評論', async () => {
      const updatedComment = { ...mockComment, content: 'Updated comment' };
      mockPrismaService.comment.findUnique.mockResolvedValue(mockComment);
      mockPrismaService.comment.update.mockResolvedValue(updatedComment);

      const result = await service.update(1, 'Updated comment', mockUser);

      expect(result).toEqual(updatedComment);
      expect(mockPrismaService.comment.findUnique).toHaveBeenCalledWith({
        where: { id: 1 },
      });
      expect(mockPrismaService.comment.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { content: 'Updated comment' },
      });
    });

    it('管理員應該能夠更新任何評論', async () => {
      const updatedComment = { ...mockComment, content: 'Updated comment' };
      mockPrismaService.comment.findUnique.mockResolvedValue(mockComment);
      mockPrismaService.comment.update.mockResolvedValue(updatedComment);

      const result = await service.update(1, 'Updated comment', mockAdmin);

      expect(result).toEqual(updatedComment);
    });

    it('當評論不存在時應該拋出NotFoundException', async () => {
      mockPrismaService.comment.findUnique.mockResolvedValue(null);

      await expect(service.update(999, 'Test', mockUser)).rejects.toThrow(
        NotFoundException,
      );
      await expect(service.update(999, 'Test', mockUser)).rejects.toThrow(
        '找不到該留言',
      );
    });

    it('非作者非管理員不能更新評論', async () => {
      const otherUserComment = { ...mockComment, authorId: 999 };
      mockPrismaService.comment.findUnique.mockResolvedValue(otherUserComment);

      await expect(service.update(1, 'Test', mockUser)).rejects.toThrow(
        ForbiddenException,
      );
      await expect(service.update(1, 'Test', mockUser)).rejects.toThrow(
        '沒有操作權限',
      );
    });
  });

  describe('remove', () => {
    it('作者應該能夠刪除自己的評論', async () => {
      mockPrismaService.comment.findUnique.mockResolvedValue(mockComment);
      mockPrismaService.comment.delete.mockResolvedValue(mockComment);

      const result = await service.remove(1, mockUser);

      expect(result).toEqual(mockComment);
      expect(mockPrismaService.comment.findUnique).toHaveBeenCalledWith({
        where: { id: 1 },
      });
      expect(mockPrismaService.comment.delete).toHaveBeenCalledWith({
        where: { id: 1 },
      });
    });

    it('管理員應該能夠刪除任何評論', async () => {
      mockPrismaService.comment.findUnique.mockResolvedValue(mockComment);
      mockPrismaService.comment.delete.mockResolvedValue(mockComment);

      const result = await service.remove(1, mockAdmin);

      expect(result).toEqual(mockComment);
    });

    it('當評論不存在時應該拋出NotFoundException', async () => {
      mockPrismaService.comment.findUnique.mockResolvedValue(null);

      await expect(service.remove(999, mockUser)).rejects.toThrow(
        NotFoundException,
      );
      await expect(service.remove(999, mockUser)).rejects.toThrow(
        '找不到該留言',
      );
    });

    it('非作者非管理員不能刪除評論', async () => {
      const otherUserComment = { ...mockComment, authorId: 999 };
      mockPrismaService.comment.findUnique.mockResolvedValue(otherUserComment);

      await expect(service.remove(1, mockUser)).rejects.toThrow(
        ForbiddenException,
      );
      await expect(service.remove(1, mockUser)).rejects.toThrow('沒有操作權限');
    });
  });
});
