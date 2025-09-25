import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { InternalServerErrorFilter } from './common/filters/internal-server-error.filter';
import { ValidationPipe } from './common/pipes/validation.pipe';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // 註冊全域錯誤過濾器
  app.useGlobalFilters(new InternalServerErrorFilter());

  // 註冊全域驗證管道
  app.useGlobalPipes(new ValidationPipe());

  // 啟用 CORS
  app.enableCors({
    origin: true, // 允許所有來源（開發環境使用，生產環境應指定特定網域）
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    allowedHeaders: 'Content-Type, Accept, Authorization',
    credentials: true, // 允許傳送 cookies
  });

  // 處理 preflight 請求
  app.use(
    (
      req: { method: string; headers: { origin?: string } },
      res: {
        header: (key: string, value: string) => void;
        sendStatus: (status: number) => { end: () => void };
      },
      next: () => void,
    ) => {
      if (req.headers.origin) {
        res.header('Access-Control-Allow-Origin', req.headers.origin);
      }
      res.header(
        'Access-Control-Allow-Methods',
        'GET, POST, PUT, DELETE, OPTIONS',
      );
      res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
      res.header('Access-Control-Allow-Credentials', 'true');

      if (req.method === 'OPTIONS') {
        return res.sendStatus(200).end();
      }

      next();
    },
  );

  // 設定全域前綴
  app.setGlobalPrefix('api');

  // 僅在非 production 環境啟用 Swagger
  if (process.env.NODE_ENV !== 'production') {
    const config = new DocumentBuilder()
      .setTitle('NestJS Blog API')
      .setDescription('部落格 API 文件')
      .setVersion('1.0')
      .addBearerAuth()
      .build();
    const document = SwaggerModule.createDocument(app, config);
    // 設置 Swagger 文檔路徑為 /api/docs
    // 注意：這裡的路徑不需要包含全域前綴，因為 SwaggerModule.setup 會自動處理
    SwaggerModule.setup('api/docs', app, document, {
      useGlobalPrefix: false, // 禁用自動添加全域前綴
    });
  }

  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
