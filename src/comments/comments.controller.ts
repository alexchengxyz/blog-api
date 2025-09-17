import {
  Controller,
  Get,
  Post as HttpPost,
  Patch,
  Delete,
  Param,
  Body,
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
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';
import { CommentsService } from './comments.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';

interface RequestWithUser {
  user: {
    userId: number;
    role: string;
  };
}

@ApiTags('Comments')
@Controller('v1/posts/:postId/comments')
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @ApiOperation({ summary: '取得某文章留言列表' })
  @ApiParam({ name: 'postId', description: '文章 ID' })
  @ApiResponse({ status: 200, description: '留言列表' })
  @Get()
  async findByPost(@Param('postId') postId: string) {
    return this.commentsService.findByPost(Number(postId));
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: '新增留言' })
  @ApiParam({ name: 'postId', description: '文章 ID' })
  @ApiBody({ schema: { example: { content: '留言內容' } } })
  @ApiResponse({ status: 201, description: '新增成功' })
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(JwtAuthGuard)
  @HttpPost()
  async create(
    @Param('postId') postId: string,
    @Body('content') content: string,
    @Request() req: RequestWithUser,
  ): Promise<void> {
    await this.commentsService.create(Number(postId), req.user.userId, content);
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: '編輯留言' })
  @ApiParam({ name: 'id', description: '留言 ID' })
  @ApiBody({ schema: { example: { content: '新留言內容' } } })
  @ApiResponse({ status: 200, description: '編輯成功' })
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'USER')
  @Patch('/:id')
  async update(
    @Param('id') id: string,
    @Body('content') content: string,
    @Request() req: RequestWithUser,
  ): Promise<void> {
    await this.commentsService.update(Number(id), content, req.user);
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: '刪除留言' })
  @ApiParam({ name: 'id', description: '留言 ID' })
  @ApiResponse({ status: 204, description: '刪除成功' })
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'USER')
  @Delete('/:id')
  async remove(
    @Param('id') id: string,
    @Request() req: RequestWithUser,
  ): Promise<void> {
    await this.commentsService.remove(Number(id), req.user);
  }
}
