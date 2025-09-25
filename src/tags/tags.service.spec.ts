import { Test, TestingModule } from '@nestjs/testing';
import { TagsService } from './tags.service';
import { PrismaService } from '../config/prisma.service';
import { NotFoundException } from '@nestjs/common';

describe('TagsService', () => {
  let service: TagsService;
  let mockPrismaService: any;

  const mockTag = {
    id: 1,
    name: 'Test Tag',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    mockPrismaService = {
      tag: {
        create: jest.fn(),
        findMany: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TagsService,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    service = module.get<TagsService>(TagsService);

    jest.clearAllMocks();
  });

  describe('create', () => {
    it('應該成功創建標籤', async () => {
      const createData = { name: 'New Tag' };
      mockPrismaService.tag.create.mockResolvedValue(mockTag);

      await service.create(createData);

      expect(mockPrismaService.tag.create).toHaveBeenCalledWith({
        data: createData,
      });
    });
  });

  describe('findAll', () => {
    it('應該回傳所有標籤', async () => {
      const mockTags = [mockTag, { ...mockTag, id: 2, name: 'Tag 2' }];
      mockPrismaService.tag.findMany.mockResolvedValue(mockTags);

      const result = await service.findAll();

      expect(result).toEqual(mockTags);
      expect(mockPrismaService.tag.findMany).toHaveBeenCalled();
    });
  });

  describe('update', () => {
    it('應該成功更新標籤', async () => {
      const updateData = { name: 'Updated Tag' };
      const updatedTag = { ...mockTag, name: 'Updated Tag' };

      mockPrismaService.tag.findUnique.mockResolvedValue(mockTag);
      mockPrismaService.tag.update.mockResolvedValue(updatedTag);

      await service.update(1, updateData);

      expect(mockPrismaService.tag.findUnique).toHaveBeenCalledWith({
        where: { id: 1 },
      });
      expect(mockPrismaService.tag.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: updateData,
      });
    });

    it('當標籤不存在時應該拋出NotFoundException', async () => {
      mockPrismaService.tag.findUnique.mockResolvedValue(null);

      await expect(service.update(999, { name: 'Test' })).rejects.toThrow(
        NotFoundException,
      );
      await expect(service.update(999, { name: 'Test' })).rejects.toThrow(
        '找不到該標籤',
      );
    });
  });

  describe('remove', () => {
    it('應該成功刪除標籤', async () => {
      mockPrismaService.tag.findUnique.mockResolvedValue(mockTag);
      mockPrismaService.tag.delete.mockResolvedValue(mockTag);

      await service.remove(1);

      expect(mockPrismaService.tag.findUnique).toHaveBeenCalledWith({
        where: { id: 1 },
      });
      expect(mockPrismaService.tag.delete).toHaveBeenCalledWith({
        where: { id: 1 },
      });
    });

    it('當標籤不存在時應該拋出NotFoundException', async () => {
      mockPrismaService.tag.findUnique.mockResolvedValue(null);

      await expect(service.remove(999)).rejects.toThrow(NotFoundException);
      await expect(service.remove(999)).rejects.toThrow('找不到該標籤');
    });
  });
});
