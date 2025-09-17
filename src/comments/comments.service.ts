import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../config/prisma.service';

@Injectable()
export class CommentsService {
  constructor(private prisma: PrismaService) {}

  async create(postId: number, authorId: number, content: string) {
    return this.prisma.comment.create({
      data: { postId, authorId, content },
    });
  }

  async findByPost(postId: number) {
    return this.prisma.comment.findMany({
      where: { postId },
      include: { author: true },
    });
  }

  async update(
    id: number,
    content: string,
    user: { role: string; userId: number },
  ) {
    const comment = await this.prisma.comment.findUnique({ where: { id } });
    if (!comment) throw new NotFoundException('找不到該留言');
    if (user.role !== 'ADMIN' && comment.authorId !== user.userId) {
      throw new ForbiddenException('沒有操作權限');
    }
    return this.prisma.comment.update({ where: { id }, data: { content } });
  }

  async remove(id: number, user: { role: string; userId: number }) {
    const comment = await this.prisma.comment.findUnique({ where: { id } });
    if (!comment) throw new NotFoundException('找不到該留言');
    if (user.role !== 'ADMIN' && comment.authorId !== user.userId) {
      throw new ForbiddenException('沒有操作權限');
    }
    return this.prisma.comment.delete({ where: { id } });
  }
}
