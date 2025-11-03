import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // CORS 활성화
  app.enableCors({
    origin: [
      'http://localhost:3001', // React Web
      'http://localhost:5173', // Vite (Bool_Project)
      'http://localhost:19000', // React Native Expo
      'http://localhost:19006',
      /^http:\/\/192\.168\.\d+\.\d+:\d+$/, // 모든 로컬 네트워크 IP (192.168.x.x:포트)
      /^http:\/\/10\.0\.\d+\.\d+:\d+$/, // 모든 로컬 네트워크 IP (10.0.x.x:포트)
      /^http:\/\/172\.\d+\.\d+\.\d+:\d+$/, // 모든 로컬 네트워크 IP (172.x.x.x:포트)
    ],
    credentials: true,
  });

  // Global Validation Pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Global prefix
  app.setGlobalPrefix('api');

  // Swagger 설정
  const config = new DocumentBuilder()
    .setTitle('BOOL API')
    .setDescription('BOOL 화재 감지 및 신고 시스템 API 문서')
    .setVersion('1.0')
    .addTag('auth', '인증 관련 API')
    .addTag('users', '사용자 관련 API')
    .addTag('reports', '화재 신고 관련 API')
    .addTag('station', '소방서 관련 API')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'JWT',
        description: 'JWT 토큰을 입력하세요',
        in: 'header',
      },
      'access-token',
    )
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api-docs', app, document);

  const port = process.env.PORT || 3000;
  await app.listen(port);

  console.log('============================================');
  console.log(`🔥 BOOL Backend Server is running on port ${port}`);
  console.log(`📡 API: http://localhost:${port}/api`);
  console.log(`📚 Swagger: http://localhost:${port}/api-docs`);
  console.log('============================================');
}
bootstrap();
