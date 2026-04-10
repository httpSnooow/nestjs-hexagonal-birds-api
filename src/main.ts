import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './shared/filters/all-exceptions.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // ── Validação global (class-validator) ──────────────────────────────
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // remove campos não declarados no DTO
      forbidNonWhitelisted: true, // lança erro se enviar campo não esperado
      transform: true, // converte tipos automaticamente (string → number)
    }),
  );

  // ── Filtro global de exceções (OCP) ─────────────────────────────────
  app.useGlobalFilters(new AllExceptionsFilter());

  // ── Swagger ─────────────────────────────────────────────────────────
  const config = new DocumentBuilder()
    .setTitle('Observatório de Aves Migratórias')
    .setDescription(
      'API RESTful para gerenciamento de postos de observação e registros de migração de aves. ' +
        'Arquitetura Hexagonal (Ports & Adapters) + SOLID (SRP, OCP).',
    )
    .setVersion('1.0')
    .addTag('postos-observacao', 'Operações sobre PostoObservacao')
    .addTag('registros-migracao', 'Operações sobre RegistroMigracao')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  await app.listen(process.env.PORT ?? 3000);
  console.log(
    `\n🦅  Observatório de Aves – API rodando em: http://localhost:3000`,
  );
  console.log(`📚  Swagger UI: http://localhost:3000/api\n`);
}

bootstrap();
