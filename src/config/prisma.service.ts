import {
  Injectable,
  OnModuleInit,
  OnModuleDestroy,
  INestApplication,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(PrismaService.name);

  constructor(private configService: ConfigService) {
    super({
      datasources: {
        db: {
          url: PrismaService.getDatabaseUrl(configService),
        },
      },
      log: ['query', 'info', 'warn', 'error'],
    });
  }

  private static getDatabaseUrl(configService: ConfigService): string {
    // 檢查是否在 Docker 容器中運行
    const isDocker =
      process.env.DOCKER_ENV === 'true' || fs.existsSync('/.dockerenv');
    const isProduction = process.env.NODE_ENV === 'production';

    const readSecret = (
      envVar: string,
      fileVar: string,
      defaultValue: string,
    ): string => {
      const filePath = process.env[fileVar];
      if (filePath) {
        try {
          return fs.readFileSync(filePath, 'utf8').trim();
        } catch (error: unknown) {
          const errorMessage =
            error instanceof Error ? error.message : String(error);
          Logger.warn(
            `Failed to read secret from ${filePath}: ${errorMessage}`,
            'PrismaService',
          );
        }
      }
      return configService.get<string>(envVar, defaultValue);
    };

    const dbConfig = {
      host: isDocker ? 'db' : 'localhost',
      port: configService.get<string>('DB_PORT', '3306'),
      database: configService.get<string>('DB_NAME', 'blog'),
      username: isProduction
        ? readSecret('DB_USER', 'DB_USER_FILE', 'bloguser')
        : configService.get<string>('DB_USER', 'bloguser'),
      password: isProduction
        ? readSecret('DB_PASSWORD', 'DB_PASSWORD_FILE', 'blogpass')
        : configService.get<string>('DB_PASSWORD', 'blogpass'),
    };

    return `mysql://${dbConfig.username}:${dbConfig.password}@${dbConfig.host}:${dbConfig.port}/${dbConfig.database}`;
  }

  async onModuleInit() {
    try {
      await this.$connect();
      this.logger.log('Successfully connected to the database');
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(
        `Failed to connect to the database: ${errorMessage}`,
        error instanceof Error ? error.stack : undefined,
      );
      throw error;
    }
  }

  async onModuleDestroy() {
    await this.$disconnect();
    this.logger.log('Disconnected from the database');
  }

  enableShutdownHooks(app: INestApplication) {
    // 使用 Prisma 的 $on 方法監聽 beforeExit 事件
    (this as any).$on('beforeExit', async () => {
      try {
        await app.close();
        this.logger.log('Application is shutting down...');
      } catch (error) {
        this.logger.error('Error during application shutdown', error);
        process.exit(1);
      }
    });
  }
}
