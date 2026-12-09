import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module.js';
import { HttpExceptionFilter } from './filter/http-exception.filter.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const frontendOrigin = process.env.FRONTEND_ORIGIN?.trim().replace(/\/+$/, '');
  app.enableCors({
    origin: [frontendOrigin || 'http://localhost:5173'],
    methods: ['GET', 'POST', 'PATCH', 'DELETE'],
  });

  // 문서의 표지에 해당하는 정보
  const config = new DocumentBuilder()
    .setTitle('영화 평점 서비스 API')
    .setDescription('UMC 11기 백엔드 워크북에서 만든 회원/평점/즐겨찾기 API 문서입니다.')
    .setVersion('v1')
    // 자물쇠 버튼(Authorize)에 쓸 인증 방식을 등록
    // 마지막 인자 'bearerAuth'는 각 API에서 @ApiBearerAuth('bearerAuth')로 연결할 때 쓰는 이름
    .addBearerAuth(
      { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      'bearerAuth',
    )
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('swagger-ui', app, document); // <http://localhost:3000/swagger-ui>

  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
  app.useGlobalFilters(new HttpExceptionFilter());
  await app.listen(3000);
}
bootstrap();
