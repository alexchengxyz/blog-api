import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';
import { PrismaService } from '../config/prisma.service';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';

describe('UsersService', () => {
  let service: UsersService;
  let mockPrismaService: any;

  const mockUser = {
    id: 1,
    email: 'test@example.com',
    password: 'hashedPassword',
    name: 'Test User',
    role: 'USER',
    isTwoFactorEnabled: false,
    twoFactorSecret: null,
    recoveryCodes: [],
    usedRecoveryCodes: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    mockPrismaService = {
      user: {
        findUnique: jest.fn(),
        create: jest.fn(),
        findMany: jest.fn(),
        count: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);

    jest.clearAllMocks();
  });

  describe('findByEmail', () => {
    it('應該回傳找到的用戶', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(mockUser);

      const result = await service.findByEmail('test@example.com');

      expect(result).toEqual(mockUser);
      expect(mockPrismaService.user.findUnique).toHaveBeenCalledWith({
        where: { email: 'test@example.com' },
      });
    });

    it('當用戶不存在時應該回傳null', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(null);

      const result = await service.findByEmail('notfound@example.com');

      expect(result).toBeNull();
    });
  });

  describe('create', () => {
    const createData = {
      email: 'new@example.com',
      password: 'hashedPassword',
      name: 'New User',
      role: 'USER' as const,
    };

    it('應該成功創建用戶', async () => {
      mockPrismaService.user.create.mockResolvedValue(mockUser);

      const result = await service.create(createData);

      expect(result).toEqual(mockUser);
      expect(mockPrismaService.user.create).toHaveBeenCalledWith({
        data: createData,
      });
    });

    it('當電子郵件重複時應該拋出BadRequestException', async () => {
      const prismaError = new Prisma.PrismaClientKnownRequestError(
        'Unique constraint failed',
        {
          code: 'P2002',
          clientVersion: '5.0.0',
        },
      );

      mockPrismaService.user.create.mockRejectedValue(prismaError);

      await expect(service.create(createData)).rejects.toThrow(
        BadRequestException,
      );
      await expect(service.create(createData)).rejects.toThrow(
        '此信箱已被註冊',
      );
    });

    it('當發生其他錯誤時應該重新拋出', async () => {
      const otherError = new Error('其他錯誤');
      mockPrismaService.user.create.mockRejectedValue(otherError);

      await expect(service.create(createData)).rejects.toThrow(otherError);
    });
  });

  describe('findAll', () => {
    const mockUsers = [mockUser, { ...mockUser, id: 2, name: 'User 2' }];

    it('應該回傳用戶列表和總數', async () => {
      mockPrismaService.user.findMany.mockResolvedValue(mockUsers);
      mockPrismaService.user.count.mockResolvedValue(2);

      const result = await service.findAll({});

      expect(result).toEqual({ users: mockUsers, total: 2 });
    });

    it('應該根據搜尋條件過濾用戶', async () => {
      mockPrismaService.user.findMany.mockResolvedValue([mockUser]);
      mockPrismaService.user.count.mockResolvedValue(1);

      await service.findAll({
        search: 'test',
        role: 'USER',
        page: 1,
        limit: 10,
      });

      expect(mockPrismaService.user.findMany).toHaveBeenCalledWith({
        where: {
          OR: [{ name: { contains: 'test' } }],
          role: 'USER',
        },
        orderBy: { id: 'desc' },
        skip: 0,
        take: 10,
      });
    });

    it('應該正確處理排序和分頁', async () => {
      mockPrismaService.user.findMany.mockResolvedValue(mockUsers);
      mockPrismaService.user.count.mockResolvedValue(2);

      await service.findAll({
        sort: 'name',
        order: 'asc',
        page: 2,
        limit: 5,
      });

      expect(mockPrismaService.user.findMany).toHaveBeenCalledWith({
        where: {},
        orderBy: { name: 'asc' },
        skip: 5,
        take: 5,
      });
    });

    it('當排序欄位不合法時應該使用預設排序', async () => {
      mockPrismaService.user.findMany.mockResolvedValue(mockUsers);
      mockPrismaService.user.count.mockResolvedValue(2);

      await service.findAll({ sort: 'invalidField' });

      expect(mockPrismaService.user.findMany).toHaveBeenCalledWith({
        where: {},
        orderBy: { id: 'desc' },
        skip: 0,
        take: 10,
      });
    });
  });

  describe('findOne', () => {
    it('應該回傳找到的用戶', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(mockUser);

      const result = await service.findOne(1);

      expect(result).toEqual(mockUser);
      expect(mockPrismaService.user.findUnique).toHaveBeenCalledWith({
        where: { id: 1 },
      });
    });

    it('當用戶不存在時應該拋出NotFoundException', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(null);

      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
      await expect(service.findOne(999)).rejects.toThrow('找不到此使用者');
    });
  });

  describe('update', () => {
    const updateData = { name: 'Updated Name' };

    it('應該成功更新用戶', async () => {
      const updatedUser = { ...mockUser, name: 'Updated Name' };
      mockPrismaService.user.update.mockResolvedValue(updatedUser);

      const result = await service.update(1, updateData);

      expect(result).toEqual(updatedUser);
      expect(mockPrismaService.user.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: updateData,
      });
    });

    it('當用戶不存在時應該拋出NotFoundException', async () => {
      const prismaError = new Prisma.PrismaClientKnownRequestError(
        'Record not found',
        {
          code: 'P2025',
          clientVersion: '5.0.0',
        },
      );

      mockPrismaService.user.update.mockRejectedValue(prismaError);

      await expect(service.update(999, updateData)).rejects.toThrow(
        NotFoundException,
      );
      await expect(service.update(999, updateData)).rejects.toThrow(
        '找不到 ID 為 999 的使用者',
      );
    });

    it('當電子郵件重複時應該拋出BadRequestException', async () => {
      const prismaError = new Prisma.PrismaClientKnownRequestError(
        'Unique constraint failed',
        {
          code: 'P2002',
          clientVersion: '5.0.0',
        },
      );

      mockPrismaService.user.update.mockRejectedValue(prismaError);

      await expect(
        service.update(1, { email: 'duplicate@example.com' }),
      ).rejects.toThrow(BadRequestException);
    });

    it('當發生其他錯誤時應該重新拋出', async () => {
      const otherError = new Error('其他錯誤');
      mockPrismaService.user.update.mockRejectedValue(otherError);

      await expect(service.update(1, updateData)).rejects.toThrow(otherError);
    });
  });

  describe('remove', () => {
    it('應該成功刪除用戶', async () => {
      mockPrismaService.user.delete.mockResolvedValue(mockUser);

      const result = await service.remove(1);

      expect(result).toEqual(mockUser);
      expect(mockPrismaService.user.delete).toHaveBeenCalledWith({
        where: { id: 1 },
      });
    });

    it('當用戶不存在時應該拋出NotFoundException', async () => {
      const prismaError = new Prisma.PrismaClientKnownRequestError(
        'Record not found',
        {
          code: 'P2025',
          clientVersion: '5.0.0',
        },
      );

      mockPrismaService.user.delete.mockRejectedValue(prismaError);

      await expect(service.remove(999)).rejects.toThrow(NotFoundException);
      await expect(service.remove(999)).rejects.toThrow(
        '找不到 ID 為 999 的使用者',
      );
    });

    it('當發生其他錯誤時應該重新拋出', async () => {
      const otherError = new Error('其他錯誤');
      mockPrismaService.user.delete.mockRejectedValue(otherError);

      await expect(service.remove(1)).rejects.toThrow(otherError);
    });
  });
});
