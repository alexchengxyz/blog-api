import {
  Injectable,
  BadRequestException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../config/prisma.service';
import { UsersService } from '../users/users.service';
import { TwoFactorService } from './2fa/two-factor.service';
import { Prisma } from '@prisma/client';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private prisma: PrismaService,
    private twoFactorService: TwoFactorService,
    private configService: ConfigService,
  ) {}

  async validateUser(email: string, pass: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (user && (await bcrypt.compare(pass, user.password))) {
      // 不回傳密碼
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { password: _, ...result } = user;
      return result;
    }
    throw new UnauthorizedException('帳號或密碼錯誤');
  }

  login(user: {
    email: string;
    id: number;
    role: string;
    isTwoFactorEnabled?: boolean;
  }) {
    const payload = {
      email: user.email,
      sub: user.id.toString(),
      role: user.role,
    };
    return {
      accessToken: this.jwtService.sign(payload),
      user: {
        id: user.id,
        email: user.email,
        isTwoFactorEnabled: user.isTwoFactorEnabled || false,
      },
    };
  }

  async register(data: {
    email: string;
    name: string;
    password: string;
  }): Promise<{ id: number; name: string; email: string; role: string }> {
    try {
      const userCount = await this.prisma.user.count();
      const role = userCount === 0 ? 'ADMIN' : 'USER';
      const hashed = await bcrypt.hash(data.password, 10);
      const user = await this.usersService.create({
        email: data.email,
        name: data.name,
        password: hashed,
        role,
      });

      return {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      };
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new BadRequestException('此信箱已被註冊');
        }
      }
      throw error;
    }
  }
}
