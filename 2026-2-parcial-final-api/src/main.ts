import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix("api");
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true
    })
  )

  const config = new DocumentBuilder()
  .setTitle("CompuNet3 Final Exam API")
  .setDescription("Students, users, programs and clubs")
  .setVersion("1.0")
  .addBearerAuth(
    {
      type: "http",
      scheme:"bearer",
      bearerFormat: "JWT",
      name: "JWT",
      description: "Enter the jwt token",
      in: "header"
    },
    "JWT-auth"
  ).build();

  app.enableCors();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup("api", app, document);

  await app.listen(process.env.PORT ?? 9000);
}
bootstrap();
