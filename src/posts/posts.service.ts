/* eslint-disable @typescript-eslint/no-unsafe-assignment */

import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../config/prisma.service';

export interface PostQuery {
  search?: string;
  category?: string;
  tags?: string;
  author?: string;
  sort?: string;
  order?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

@Injectable()
export class PostsService {
  constructor(private prisma: PrismaService) {}

  async create(data: any) {
    return this.prisma.post.create({ data });
  }

  async findAll(query: PostQuery) {
    const search = query?.search || '';
    const category = query?.category || '';
    const tags = query?.tags || '';
    const author = query?.author || '';
    const sort = query?.sort || 'createdAt';
    const order = query?.order || 'desc';
    const page = Number(query?.page) || 1;
    const limit = Number(query?.limit) || 10;
    const where: Record<string, unknown> = {};
    if (search) {
      where.OR = [
        { title: { contains: search } },
        { content: { contains: search } },
      ];
    }
    if (category) where.categoryId = Number(category);
    if (author) where.authorId = Number(author);
    if (tags) {
      where.tags = {
        some: {
          id: { in: Array.isArray(tags) ? tags.map(Number) : [Number(tags)] },
        },
      };
    }
    const posts = await this.prisma.post.findMany({
      where,
      orderBy: { [sort]: order },
      skip: (page - 1) * limit,
      take: Number(limit),
      include: { author: true, category: true, tags: true, comments: true },
    });
    const total = await this.prisma.post.count({ where });
    return { posts, total };
  }

  async findOne(id: number) {
    const post = await this.prisma.post.findUnique({
      where: { id },
      include: { author: true, category: true, tags: true, comments: true },
    });
    if (!post) throw new NotFoundException('找不到該文章');
    return post;
  }

  async update(id: number, data: any, user: { role: string; userId: number }) {
    const post = await this.prisma.post.findUnique({ where: { id } });
    if (!post) throw new NotFoundException('找不到該文章');
    if (user.role !== 'ADMIN' && post.authorId !== user.userId) {
      throw new ForbiddenException('沒有操作權限');
    }
    return this.prisma.post.update({ where: { id }, data });
  }

  async remove(id: number, user: { role: string; userId: number }) {
    const post = await this.prisma.post.findUnique({ where: { id } });
    if (!post) throw new NotFoundException('找不到該文章');
    if (user.role !== 'ADMIN' && post.authorId !== user.userId) {
      throw new ForbiddenException('沒有操作權限');
    }
    return this.prisma.post.delete({ where: { id } });
  }
}
