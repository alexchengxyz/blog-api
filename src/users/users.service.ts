import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../config/prisma.service';
import { User, Prisma } from '@prisma/client';

type UserCreateInput = Omit<
  Prisma.UserCreateInput,
  'id' | 'createdAt' | 'updatedAt'
>;
type UserUpdateInput = Partial<
  Omit<Prisma.UserUpdateInput, 'id' | 'createdAt' | 'updatedAt'>
>;

export interface UserQuery {
  search?: string;
  role?: string;
  sort?: string;
  order?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { email } });
  }

  async create(data: UserCreateInput): Promise<User> {
    try {
      return await this.prisma.user.create({ data });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new BadRequestException('此信箱已被註冊');
        }
      }
      throw error;
    }
  }

  async findAll(query: UserQuery) {
    const {
      search,
      role,
      sort = 'id',
      order = 'desc',
      page = 1,
      limit = 10,
    } = query;
    const where: Prisma.UserWhereInput = {};

    // 定義允許排序的欄位
    const allowedSortFields = ['id', 'name', 'role'];
    const sortField = allowedSortFields.includes(sort) ? sort : 'id';

    if (search) {
      where.OR = [{ name: { contains: search } }];
    }
    if (role) where.role = role;

    const users = await this.prisma.user.findMany({
      where,
      orderBy: { [sortField]: order },
      skip: (page - 1) * limit,
      take: Number(limit),
    });
    const total = await this.prisma.user.count({ where });
    return { users, total };
  }

  async findOne(id: number): Promise<User> {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('找不到此使用者');
    return user;
  }

  async update(id: number, data: UserUpdateInput): Promise<User> {
    try {
      return await this.prisma.user.update({
        where: { id },
        data,
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2025') {
          throw new NotFoundException(`找不到 ID 為 ${id} 的使用者`);
        }
        if (error.code === 'P2002') {
          throw new BadRequestException('此信箱已被註冊');
        }
      }
      throw error;
    }
  }

  async remove(id: number): Promise<User> {
    try {
      return await this.prisma.user.delete({ where: { id } });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2025') {
          throw new NotFoundException(`找不到 ID 為 ${id} 的使用者`);
        }
      }
      throw error;
    }
  }
}
