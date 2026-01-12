import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { NestiaSwaggerComposer } from '@nestia/sdk';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { cors: true });
  const configService = app.get(ConfigService);
  const port = configService.get<number>('PORT') || 4000;
  const swaggerPort = configService.get<number>('SWAGGER_PORT') || 4000;
  const host = configService.get<number>('HOST') || 'localhost';

  const document = await NestiaSwaggerComposer.document(app, {
    openapi: '3.1',
    info: {
      title: 'ragx swagger',
      description: 'ragx api docs',
      version: '1.0',
    },

    security: {
      bearer: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'Authorization',
      },
    },
    servers: [
      {
        url: `http://${host}:${swaggerPort}`, // ← 반드시 넣어줘야 실행됨
        description: 'Local dev server',
      },
    ],
  });
  SwaggerModule.setup('api', app, document as any);

  await app.listen(port);
}

void bootstrap();
