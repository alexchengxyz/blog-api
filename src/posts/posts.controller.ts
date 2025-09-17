import {
  Controller,
  Get,
  Post as HttpPost,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiQuery,
  ApiBody,
  ApiParam,
} from '@nestjs/swagger';
import { PostsService, type PostQuery } from './posts.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';

// DTO for create
export class CreatePostDto {
  title: string;
  content: string;
  category: number;
  tags?: number[];
}

// 型別 for request.user
interface RequestWithUser extends Request {
  user: { userId: number; role: string };
}

@ApiTags('Posts')
@Controller('v1/posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @ApiQuery({ name: 'search', required: false })
  @ApiQuery({ name: 'category', required: false })
  @ApiQuery({ name: 'tags', required: false })
  @ApiQuery({ name: 'author', required: false })
  @ApiQuery({ name: 'sort', required: false })
  @ApiQuery({ name: 'order', required: false })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  @ApiResponse({ status: 200, description: '文章列表' })
  @Get()
  async findAll(
    @Query() query: PostQuery,
  ): Promise<{ posts: unknown[]; total: number }> {
    return this.postsService.findAll(query);
  }

  @ApiOperation({ summary: '取得單一文章' })
  @ApiParam({ name: 'id', description: '文章 ID' })
  @ApiResponse({ status: 200, description: '文章詳情' })
  @Get(':id')
  async findOne(@Param('id') id: string): Promise<unknown> {
    return this.postsService.findOne(Number(id));
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: '新增文章' })
  @ApiBody({
    schema: {
      example: {
        title: '新文章',
        content: '內容...',
        category: { connect: { id: 1 } },
        tags: { connect: [{ id: 1 }] },
      },
    },
  })
  @ApiResponse({ status: 201, description: '新增成功' })
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('AUTHOR', 'ADMIN')
  @HttpPost()
  async create(
    @Body() data: CreatePostDto,
    @Request() req: RequestWithUser,
  ): Promise<void> {
    const { title, content, category, tags } = data;
    await this.postsService.create({
      title,
      content,
      category: { connect: { id: category } },
      ...(tags && tags.length > 0
        ? { tags: { connect: tags.map((id) => ({ id })) } }
        : {}),
      author: { connect: { id: req.user.userId } },
    });
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: '更新文章' })
  @ApiParam({ name: 'id', description: '文章 ID' })
  @ApiBody({ schema: { example: { title: '新標題', content: '新內容' } } })
  @ApiResponse({ status: 200, description: '更新成功' })
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('AUTHOR', 'ADMIN')
  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() data: Partial<CreatePostDto>,
    @Request() req: RequestWithUser,
  ): Promise<void> {
    await this.postsService.update(Number(id), data, req.user);
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: '刪除文章' })
  @ApiParam({ name: 'id', description: '文章 ID' })
  @ApiResponse({ status: 204, description: '刪除成功' })
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('AUTHOR', 'ADMIN')
  @Delete(':id')
  async remove(
    @Param('id') id: string,
    @Request() req: RequestWithUser,
  ): Promise<void> {
    await this.postsService.remove(Number(id), req.user);
  }
}
