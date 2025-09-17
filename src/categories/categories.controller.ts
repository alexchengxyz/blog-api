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
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';
import { CategoriesService } from './categories.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';

@ApiTags('Categories')
@Controller('v1/categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @ApiOperation({ summary: '取得分類列表' })
  @ApiResponse({ status: 200, description: '分類列表' })
  @Get()
  @ApiResponse({ status: 200, description: '分類列表', type: [CategoryDto] })
  async findAll(): Promise<CategoryDto[]> {
    return this.categoriesService.findAll();
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: '新增分類' })
  @ApiBody({ schema: { example: { name: '技術' } } })
  @ApiResponse({ status: 201, description: '新增成功' })
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @HttpPost()
  async create(
    @Body() data: Omit<CategoryDto, 'id' | 'createdAt' | 'updatedAt'>,
  ): Promise<void> {
    await this.categoriesService.create(data);
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: '更新分類' })
  @ApiParam({ name: 'id', description: '分類 ID' })
  @ApiBody({ schema: { example: { name: '新分類' } } })
  @ApiResponse({ status: 200, description: '更新成功' })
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

  @ApiBearerAuth()
  @ApiOperation({ summary: '刪除分類' })
  @ApiParam({ name: 'id', description: '分類 ID' })
  @ApiResponse({ status: 204, description: '刪除成功' })
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Delete(':id')
  async remove(@Param('id') id: string): Promise<void> {
    await this.categoriesService.remove(Number(id));
  }
}
