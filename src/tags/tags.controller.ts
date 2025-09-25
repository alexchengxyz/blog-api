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
import { ApiTags } from '@nestjs/swagger';
import {
  ApiTagsList,
  ApiTagsCreate,
  ApiTagsUpdate,
  ApiTagsDelete,
} from './decorators/swagger.decorators';
import { TagsService } from './tags.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import type { TagCreateInput, TagUpdateInput } from './dto/tag-input.dto';

@ApiTags('tags')
@Controller('v1/tags')
export class TagsController {
  constructor(private readonly tagsService: TagsService) {}

  @ApiTagsList()
  @Get()
  async findAll() {
    return this.tagsService.findAll();
  }

  @ApiTagsCreate()
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @HttpPost()
  async create(@Body() data: TagCreateInput): Promise<void> {
    await this.tagsService.create(data);
  }

  @ApiTagsUpdate()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Patch(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() data: TagUpdateInput,
  ): Promise<void> {
    await this.tagsService.update(id, data);
  }

  @ApiTagsDelete()
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    await this.tagsService.remove(id);
  }
}
