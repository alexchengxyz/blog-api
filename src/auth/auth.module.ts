import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { UsersModule } from '../users/users.module';
import { JwtStrategy } from './strategies/jwt.strategy';
import { LocalStrategy } from './strategies/local.strategy';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from '../config/prisma.module';
import { TwoFactorService } from './2fa';
import { TwoFactorConfigService } from './2fa/two-factor-config.service';

const jwtModule = JwtModule.register({
  secret: process.env.JWT_SECRET,
  signOptions: { expiresIn: process.env.JWT_EXPIRES_IN || '3600s' },
});

@Module({
  imports: [ConfigModule, UsersModule, PassportModule, jwtModule, PrismaModule],
  providers: [
    AuthService,
    JwtStrategy,
    LocalStrategy,
    TwoFactorService,
    TwoFactorConfigService,
  ],
  controllers: [AuthController],
})
export class AuthModule {}
