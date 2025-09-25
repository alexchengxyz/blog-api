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
import { ApiTags } from '@nestjs/swagger';
import {
  ApiUsersList,
  ApiUsersGetOne,
  ApiUsersUpdate,
  ApiUsersDelete,
} from './decorators/swagger.decorators';
import { UsersService, type UserQuery } from './users.service';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import type { UserUpdateInput } from './dto/user-input.dto';

@ApiTags('Users')
@Controller('v1/users')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @ApiUsersList()
  @Get()
  async findAll(@Query() query: UserQuery) {
    return this.usersService.findAll(query);
  }

  @ApiUsersGetOne()
  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.usersService.findOne(Number(id));
  }

  @ApiUsersUpdate()
  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() data: UserUpdateInput,
  ): Promise<void> {
    await this.usersService.update(Number(id), data);
  }

  @ApiUsersDelete()
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id')
  async remove(@Param('id') id: string): Promise<void> {
    await this.usersService.remove(Number(id));
  }
}
