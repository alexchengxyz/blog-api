import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../config/prisma.service';
import { Prisma, Tag as PrismaTag } from '@prisma/client';

type Tag = {
  id: number;
  name: string;
  createdAt: Date;
  updatedAt: Date;
};

// 擴展 Prisma 的 Tag 型別，確保包含必要的欄位
interface FullTag extends PrismaTag {
  id: number;
  name: string;
  createdAt: Date;
  updatedAt: Date;
}

@Injectable()
export class TagsService {
  constructor(private prisma: PrismaService) {}

  async create(data: Prisma.TagCreateInput): Promise<void> {
    await this.prisma.tag.create({ data });
  }

  async findAll(): Promise<Tag[]> {
    const tags = (await this.prisma.tag.findMany()) as FullTag[];
    return tags.map((tag) => ({
      id: tag.id,
      name: tag.name,
      createdAt: tag.createdAt,
      updatedAt: tag.updatedAt,
    }));
  }

  async update(id: number, data: Prisma.TagUpdateInput): Promise<void> {
    const tag = await this.prisma.tag.findUnique({ where: { id } });
    if (!tag) throw new NotFoundException('找不到該標籤');
    await this.prisma.tag.update({ where: { id }, data });
  }

  async remove(id: number): Promise<void> {
    const tag = await this.prisma.tag.findUnique({ where: { id } });
    if (!tag) throw new NotFoundException('找不到該標籤');
    await this.prisma.tag.delete({ where: { id } });
  }
}
