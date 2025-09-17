import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // 啟用 CORS
  app.enableCors();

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
