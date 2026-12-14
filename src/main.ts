import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import appConfig from './app.config';
import * as express from 'express';
import * as path from 'path';
import { useContainer } from 'class-validator';
import { MikroORM } from '@mikro-orm/core';
import { DatabaseSeeder } from './seeders/DatabaseSeeder';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { cors: true });

  const orm = app.get(MikroORM);
  await orm.schema.update();
  await orm.seeder.seed(DatabaseSeeder);

  const basePath = appConfig().basePath;
  const normalizedBasePath = basePath
    ? basePath.endsWith('/')
      ? basePath
      : `${basePath}/`
    : '';

  app.use(
    `/${normalizedBasePath}img`,
    express.static(path.join(__dirname, '..', 'img')),
  );
  app.use(express.json({ limit: '10mb' }));
  useContainer(app.select(AppModule), { fallbackOnErrors: true });

  if (normalizedBasePath) {
    app.setGlobalPrefix(normalizedBasePath.slice(0, -1));
  }

  await app.listen(appConfig().port);
  console.log(`Application is running on: http://localhost:${appConfig().port}/${normalizedBasePath}`);
}
bootstrap();
