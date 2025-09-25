import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import { TwoFactorService } from './2fa/two-factor.service';
import { PrismaService } from '../config/prisma.service';
import { ConfigService } from '@nestjs/config';
import { UnauthorizedException, BadRequestException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import * as bcrypt from 'bcrypt';

// Mock bcrypt
jest.mock('bcrypt', () => ({
  compare: jest.fn(),
  hash: jest.fn(),
}));

describe('AuthService', () => {
  let service: AuthService;
  let mockPrismaService: any;
  let mockUsersService: any;
  let mockJwtService: any;

  const mockUser = {
    id: 1,
    email: 'test@example.com',
    password: 'hashedPassword',
    name: 'Test User',
    role: 'USER' as const,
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
        count: jest.fn(),
      },
    };

    mockUsersService = {
      create: jest.fn(),
    };

    mockJwtService = {
      sign: jest.fn(),
    };

    const mockTwoFactorService = {};

    const mockConfigService = {
      get: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: mockPrismaService },
        { provide: UsersService, useValue: mockUsersService },
        { provide: JwtService, useValue: mockJwtService },
        { provide: TwoFactorService, useValue: mockTwoFactorService },
        { provide: ConfigService, useValue: mockConfigService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);

    jest.clearAllMocks();
  });

  describe('validateUser', () => {
    const mockedBcrypt = bcrypt as jest.Mocked<typeof bcrypt>;

    it('當電子郵件和密碼正確時應該回傳用戶資訊', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(mockUser);
      mockedBcrypt.compare.mockResolvedValue(true as never);

      const result = await service.validateUser('test@example.com', 'password');

      expect(result).toEqual({
        id: mockUser.id,
        email: mockUser.email,
        name: mockUser.name,
        role: mockUser.role,
        isTwoFactorEnabled: mockUser.isTwoFactorEnabled,
        twoFactorSecret: mockUser.twoFactorSecret,
        recoveryCodes: mockUser.recoveryCodes,
        usedRecoveryCodes: mockUser.usedRecoveryCodes,
        createdAt: mockUser.createdAt,
        updatedAt: mockUser.updatedAt,
      });
    });

    it('當用戶不存在時應該拋出未授權錯誤', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(null);

      await expect(
        service.validateUser('test@example.com', 'password'),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('當密碼錯誤時應該拋出未授權錯誤', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(mockUser);
      mockedBcrypt.compare.mockResolvedValue(false as never);

      await expect(
        service.validateUser('test@example.com', 'wrong'),
      ).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('login', () => {
    const mockValidatedUser = {
      id: 1,
      email: 'test@example.com',
      role: 'USER' as const,
      isTwoFactorEnabled: false,
    };

    it('應該回傳JWT token和用戶資訊', () => {
      mockJwtService.sign.mockReturnValue('jwt-token');

      const result = service.login(mockValidatedUser);

      expect(mockJwtService.sign).toHaveBeenCalledWith({
        email: mockValidatedUser.email,
        sub: mockValidatedUser.id.toString(),
        role: mockValidatedUser.role,
      });

      expect(result).toEqual({
        accessToken: 'jwt-token',
        user: {
          id: mockValidatedUser.id,
          email: mockValidatedUser.email,
          isTwoFactorEnabled: false,
        },
      });
    });

    it('當用戶未提供2FA狀態時應該預設為false', () => {
      const userWithout2FA = {
        id: 1,
        email: 'test@example.com',
        role: 'USER' as const,
      };

      mockJwtService.sign.mockReturnValue('jwt-token');

      const result = service.login(userWithout2FA);

      expect(result.user.isTwoFactorEnabled).toBe(false);
    });
  });

  describe('register', () => {
    const mockedBcrypt = bcrypt as jest.Mocked<typeof bcrypt>;

    const registerDto = {
      email: 'new@example.com',
      password: 'password',
      name: 'New User',
    };

    it('當註冊第一個用戶時應該設為ADMIN', async () => {
      mockPrismaService.user.count.mockResolvedValue(0);
      mockedBcrypt.hash.mockResolvedValue('hashedPassword' as never);
      mockUsersService.create.mockResolvedValue({
        ...mockUser,
        role: 'ADMIN',
      });

      const result = await service.register(registerDto);

      expect(mockUsersService.create).toHaveBeenCalledWith({
        ...registerDto,
        password: 'hashedPassword',
        role: 'ADMIN',
      });

      expect(result).toEqual({
        id: mockUser.id,
        name: mockUser.name,
        email: mockUser.email,
        role: 'ADMIN',
      });
    });

    it('當註冊非第一個用戶時應該設為USER', async () => {
      mockPrismaService.user.count.mockResolvedValue(1);
      mockedBcrypt.hash.mockResolvedValue('hashedPassword' as never);
      mockUsersService.create.mockResolvedValue(mockUser);

      const result = await service.register(registerDto);

      expect(mockUsersService.create).toHaveBeenCalledWith({
        ...registerDto,
        password: 'hashedPassword',
        role: 'USER',
      });

      expect(result).toEqual({
        id: mockUser.id,
        name: mockUser.name,
        email: mockUser.email,
        role: mockUser.role,
      });
    });

    it('當電子郵件重複時應該拋出錯誤', async () => {
      mockPrismaService.user.count.mockResolvedValue(1);
      mockedBcrypt.hash.mockResolvedValue('hashedPassword' as never);

      const prismaError = new Prisma.PrismaClientKnownRequestError(
        'Unique constraint failed',
        {
          code: 'P2002',
          clientVersion: '5.0.0',
        },
      );

      mockUsersService.create.mockRejectedValue(prismaError);

      await expect(service.register(registerDto)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('當發生其他錯誤時應該重新拋出', async () => {
      mockPrismaService.user.count.mockResolvedValue(1);
      mockedBcrypt.hash.mockResolvedValue('hashedPassword' as never);

      const otherError = new Error('其他錯誤');
      mockUsersService.create.mockRejectedValue(otherError);

      await expect(service.register(registerDto)).rejects.toThrow(otherError);
    });
  });
});
