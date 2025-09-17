import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../config/prisma.service';
import { Category } from '@prisma/client';

@Injectable()
export class CategoriesService {
  constructor(private prisma: PrismaService) {}

  async create(data: { name: string }): Promise<Category> {
    return await this.prisma.category.create({ data });
  }

  async findAll(): Promise<Category[]> {
    return await this.prisma.category.findMany();
  }

  async update(id: number, data: { name?: string }): Promise<Category> {
    const category = await this.prisma.category.findUnique({ where: { id } });
    if (!category) throw new NotFoundException('找不到該分類');
    return await this.prisma.category.update({ where: { id }, data });
  }

  async remove(id: number): Promise<Category> {
    const category = await this.prisma.category.findUnique({ where: { id } });
    if (!category) throw new NotFoundException('找不到該分類');
    return await this.prisma.category.delete({ where: { id } });
  }
}
