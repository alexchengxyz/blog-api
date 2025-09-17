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
  ParseIntPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';
import { TagsService } from './tags.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import type { TagCreateInput, TagUpdateInput } from './dto/tag-input.dto';

@ApiTags('tags')
@ApiBearerAuth()
@Controller('v1/tags')
export class TagsController {
  constructor(private readonly tagsService: TagsService) {}

  @ApiOperation({ summary: '取得標籤列表' })
  @ApiResponse({ status: 200, description: '標籤列表' })
  @Get()
  async findAll() {
    return this.tagsService.findAll();
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: '新增標籤' })
  @ApiBody({ schema: { example: { name: 'NestJS' } } })
  @ApiResponse({ status: 201, description: '新增成功' })
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @HttpPost()
  async create(@Body() data: TagCreateInput): Promise<void> {
    await this.tagsService.create(data);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @ApiOperation({ summary: '更新標籤' })
  @ApiParam({ name: 'id', description: '標籤 ID' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        name: { type: 'string', nullable: true, description: '標籤名稱' },
      },
    },
  })
  @ApiResponse({ status: 200, description: '更新成功' })
  @ApiResponse({ status: 404, description: '標籤不存在' })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() data: TagUpdateInput,
  ): Promise<void> {
    await this.tagsService.update(id, data);
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: '刪除標籤' })
  @ApiParam({ name: 'id', description: '標籤 ID' })
  @ApiResponse({ status: 204, description: '刪除成功' })
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    await this.tagsService.remove(id);
  }
}
