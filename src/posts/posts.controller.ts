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
import { ApiTags } from '@nestjs/swagger';
import {
  ApiPostsList,
  ApiPostsGetOne,
  ApiPostsCreate,
  ApiPostsUpdate,
  ApiPostsDelete,
} from './decorators/swagger.decorators';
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

  @ApiPostsList()
  @Get()
  async findAll(
    @Query() query: PostQuery,
  ): Promise<{ posts: unknown[]; total: number }> {
    return this.postsService.findAll(query);
  }

  @ApiPostsGetOne()
  @Get(':id')
  async findOne(@Param('id') id: string): Promise<unknown> {
    return this.postsService.findOne(Number(id));
  }

  @ApiPostsCreate()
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

  @ApiPostsUpdate()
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

  @ApiPostsDelete()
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
