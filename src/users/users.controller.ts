import {
  Controller,
  Get,
  Query,
  Param,
  Patch,
  Delete,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiQuery,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';
import { UsersService, type UserQuery } from './users.service';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import type { UserUpdateInput } from './dto/user-input.dto';

@ApiTags('Users')
@ApiBearerAuth()
@Controller('v1/users')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @ApiOperation({ summary: '會員列表（支援篩選、搜尋、排序、分頁）' })
  @ApiQuery({
    name: 'search',
    required: false,
    description: '搜尋 name 或 email',
  })
  @ApiQuery({ name: 'role', required: false, description: '角色' })
  @ApiQuery({ name: 'sort', required: false, description: '排序欄位' })
  @ApiQuery({ name: 'order', required: false, description: 'asc/desc' })
  @ApiQuery({ name: 'page', required: false, description: '頁碼' })
  @ApiQuery({ name: 'limit', required: false, description: '每頁筆數' })
  @ApiResponse({ status: 200, description: '會員列表' })
  @Get()
  async findAll(@Query() query: UserQuery) {
    return this.usersService.findAll(query);
  }

  @ApiOperation({ summary: '取得單一會員資料' })
  @ApiParam({ name: 'id', description: '會員 ID' })
  @ApiResponse({ status: 200, description: '會員資料' })
  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.usersService.findOne(Number(id));
  }

  @ApiOperation({ summary: '更新會員資料' })
  @ApiParam({ name: 'id', description: '會員 ID' })
  @ApiBody({ schema: { example: { name: '新名字', role: 'USER' } } })
  @ApiResponse({ status: 200, description: '更新成功' })
  @HttpCode(HttpStatus.OK)
  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() data: UserUpdateInput,
  ): Promise<void> {
    await this.usersService.update(Number(id), data);
  }

  @ApiOperation({ summary: '刪除會員' })
  @ApiParam({ name: 'id', description: '會員 ID' })
  @ApiResponse({ status: 204, description: '刪除成功' })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id')
  async remove(@Param('id') id: string): Promise<void> {
    await this.usersService.remove(Number(id));
  }
}
