import { Test, TestingModule } from '@nestjs/testing';
import { PostsService } from './posts.service';
import { PrismaService } from '../config/prisma.service';
import { NotFoundException, ForbiddenException } from '@nestjs/common';

describe('PostsService', () => {
  let service: PostsService;
  let mockPrismaService: any;

  const mockPost = {
    id: 1,
    title: 'Test Post',
    content: 'Test content',
    authorId: 1,
    categoryId: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    author: { id: 1, name: 'Test Author' },
    category: { id: 1, name: 'Test Category' },
    tags: [],
    comments: [],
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
      post: {
        create: jest.fn(),
        findMany: jest.fn(),
        count: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PostsService,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    service = module.get<PostsService>(PostsService);

    jest.clearAllMocks();
  });

  describe('create', () => {
    it('應該成功創建文章', async () => {
      const createData = {
        title: 'New Post',
        content: 'New content',
        authorId: 1,
        categoryId: 1,
      };

      mockPrismaService.post.create.mockResolvedValue(mockPost);

      const result = await service.create(createData);

      expect(result).toEqual(mockPost);
      expect(mockPrismaService.post.create).toHaveBeenCalledWith({
        data: createData,
      });
    });
  });

  describe('findAll', () => {
    const mockPosts = [mockPost];

    it('應該回傳所有文章', async () => {
      mockPrismaService.post.findMany.mockResolvedValue(mockPosts);
      mockPrismaService.post.count.mockResolvedValue(1);

      const result = await service.findAll({});

      expect(result).toEqual({ posts: mockPosts, total: 1 });
    });

    it('應該根據搜尋條件過濾文章', async () => {
      mockPrismaService.post.findMany.mockResolvedValue(mockPosts);
      mockPrismaService.post.count.mockResolvedValue(1);

      await service.findAll({
        search: 'test',
        category: '1',
        tags: '1',
        author: '1',
        sort: 'title',
        order: 'asc',
        page: 1,
        limit: 5,
      });

      expect(mockPrismaService.post.findMany).toHaveBeenCalledWith({
        where: {
          OR: [
            { title: { contains: 'test' } },
            { content: { contains: 'test' } },
          ],
          categoryId: 1,
          authorId: 1,
          tags: {
            some: {
              id: { in: [1] },
            },
          },
        },
        orderBy: { title: 'asc' },
        skip: 0,
        take: 5,
        include: { author: true, category: true, tags: true, comments: true },
      });
    });

    it('應該正確處理標籤陣列', async () => {
      mockPrismaService.post.findMany.mockResolvedValue(mockPosts);
      mockPrismaService.post.count.mockResolvedValue(1);

      await service.findAll({
        tags: [1, 2, 3] as any,
      });

      expect(mockPrismaService.post.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            tags: {
              some: {
                id: { in: [1, 2, 3] },
              },
            },
          }),
        }),
      );
    });

    it('應該使用預設值處理空查詢', async () => {
      mockPrismaService.post.findMany.mockResolvedValue(mockPosts);
      mockPrismaService.post.count.mockResolvedValue(1);

      await service.findAll({});

      expect(mockPrismaService.post.findMany).toHaveBeenCalledWith({
        where: {},
        orderBy: { createdAt: 'desc' },
        skip: 0,
        take: 10,
        include: { author: true, category: true, tags: true, comments: true },
      });
    });
  });

  describe('findOne', () => {
    it('應該回傳找到的文章', async () => {
      mockPrismaService.post.findUnique.mockResolvedValue(mockPost);

      const result = await service.findOne(1);

      expect(result).toEqual(mockPost);
      expect(mockPrismaService.post.findUnique).toHaveBeenCalledWith({
        where: { id: 1 },
        include: { author: true, category: true, tags: true, comments: true },
      });
    });

    it('當文章不存在時應該拋出NotFoundException', async () => {
      mockPrismaService.post.findUnique.mockResolvedValue(null);

      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
      await expect(service.findOne(999)).rejects.toThrow('找不到該文章');
    });
  });

  describe('update', () => {
    const updateData = { title: 'Updated Title' };

    it('作者應該能夠更新自己的文章', async () => {
      mockPrismaService.post.findUnique.mockResolvedValue(mockPost);
      const updatedPost = { ...mockPost, title: 'Updated Title' };
      mockPrismaService.post.update.mockResolvedValue(updatedPost);

      const result = await service.update(1, updateData, mockUser);

      expect(result).toEqual(updatedPost);
      expect(mockPrismaService.post.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: updateData,
      });
    });

    it('管理員應該能夠更新任何文章', async () => {
      mockPrismaService.post.findUnique.mockResolvedValue(mockPost);
      const updatedPost = { ...mockPost, title: 'Updated Title' };
      mockPrismaService.post.update.mockResolvedValue(updatedPost);

      const result = await service.update(1, updateData, mockAdmin);

      expect(result).toEqual(updatedPost);
    });

    it('當文章不存在時應該拋出NotFoundException', async () => {
      mockPrismaService.post.findUnique.mockResolvedValue(null);

      await expect(service.update(999, updateData, mockUser)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('非作者非管理員不能更新文章', async () => {
      const otherUserPost = { ...mockPost, authorId: 999 };
      mockPrismaService.post.findUnique.mockResolvedValue(otherUserPost);

      await expect(service.update(1, updateData, mockUser)).rejects.toThrow(
        ForbiddenException,
      );
      await expect(service.update(1, updateData, mockUser)).rejects.toThrow(
        '沒有操作權限',
      );
    });
  });

  describe('remove', () => {
    it('作者應該能夠刪除自己的文章', async () => {
      mockPrismaService.post.findUnique.mockResolvedValue(mockPost);
      mockPrismaService.post.delete.mockResolvedValue(mockPost);

      const result = await service.remove(1, mockUser);

      expect(result).toEqual(mockPost);
      expect(mockPrismaService.post.delete).toHaveBeenCalledWith({
        where: { id: 1 },
      });
    });

    it('管理員應該能夠刪除任何文章', async () => {
      mockPrismaService.post.findUnique.mockResolvedValue(mockPost);
      mockPrismaService.post.delete.mockResolvedValue(mockPost);

      const result = await service.remove(1, mockAdmin);

      expect(result).toEqual(mockPost);
    });

    it('當文章不存在時應該拋出NotFoundException', async () => {
      mockPrismaService.post.findUnique.mockResolvedValue(null);

      await expect(service.remove(999, mockUser)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('非作者非管理員不能刪除文章', async () => {
      const otherUserPost = { ...mockPost, authorId: 999 };
      mockPrismaService.post.findUnique.mockResolvedValue(otherUserPost);

      await expect(service.remove(1, mockUser)).rejects.toThrow(
        ForbiddenException,
      );
      await expect(service.remove(1, mockUser)).rejects.toThrow('沒有操作權限');
    });
  });
});
