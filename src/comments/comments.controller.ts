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
import { ApiTags } from '@nestjs/swagger';
import {
  ApiCommentsList,
  ApiCommentsCreate,
  ApiCommentsUpdate,
  ApiCommentsDelete,
} from './decorators/swagger.decorators';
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

  @ApiCommentsList()
  @Get()
  async findByPost(@Param('postId') postId: string) {
    return this.commentsService.findByPost(Number(postId));
  }

  @ApiCommentsCreate()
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

  @ApiCommentsUpdate()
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

  @ApiCommentsDelete()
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
