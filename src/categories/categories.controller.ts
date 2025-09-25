import {
  Controller,
  Get,
  Post as HttpPost,
  Patch,
  Delete,
  Param,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { CategoryDto } from './dto/category.dto';
import { ApiTags } from '@nestjs/swagger';
import {
  ApiCategoriesList,
  ApiCategoriesCreate,
  ApiCategoriesUpdate,
  ApiCategoriesDelete,
} from './decorators/swagger.decorators';
import { CategoriesService } from './categories.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';

@ApiTags('Categories')
@Controller('v1/categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @ApiCategoriesList()
  @Get()
  async findAll(): Promise<CategoryDto[]> {
    return this.categoriesService.findAll();
  }

  @ApiCategoriesCreate()
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @HttpPost()
  async create(
    @Body() data: Omit<CategoryDto, 'id' | 'createdAt' | 'updatedAt'>,
  ): Promise<void> {
    await this.categoriesService.create(data);
  }

  @ApiCategoriesUpdate()
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() data: Partial<Omit<CategoryDto, 'id' | 'createdAt' | 'updatedAt'>>,
  ): Promise<void> {
    await this.categoriesService.update(Number(id), data);
  }

  @ApiCategoriesDelete()
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Delete(':id')
  async remove(@Param('id') id: string): Promise<void> {
    await this.categoriesService.remove(Number(id));
  }
}
