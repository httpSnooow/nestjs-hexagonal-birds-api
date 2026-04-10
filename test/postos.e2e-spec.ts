import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppModule } from '../src/app.module';
import { DatabaseModule } from '../src/shared/database/database.module';
import { PostoObservacaoOrmEntity } from '../src/posto-observacao/infrastructure/persistence/typeorm/posto-observacao.orm-entity';
import { RegistroMigracaoOrmEntity } from '../src/registro-migracao/infrastructure/persistence/typeorm/registro-migracao.orm-entity';
import { AllExceptionsFilter } from '../src/shared/filters/all-exceptions.filter';
import { App } from 'supertest/types';

describe('PostoObservacaoController (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideModule(DatabaseModule)
      .useModule(
        TypeOrmModule.forRoot({
          type: 'better-sqlite3',
          database: ':memory:',
          synchronize: true,
          entities: [PostoObservacaoOrmEntity, RegistroMigracaoOrmEntity],
        }),
      )
      .compile();

    app = moduleFixture.createNestApplication();

    // Replicating main.ts behavior
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    app.useGlobalFilters(new AllExceptionsFilter());

    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  // Data to use in tests
  let createdPostoId: number;

  it('POST /postos - Should create a PostoObservacao (201)', async () => {
    const payload = {
      coordenadas: '-23.5505,-46.6333',
      dataInstalacao: '2025-01-01',
      ativo: true,
      alturaMt: 1000,
    };

    const response = await request(app.getHttpServer() as any)
      .post('/postos')
      .send(payload)
      .expect(201);

    expect(response.body).toHaveProperty('id');
    expect(response.body.coordenadas).toBe('-23.5505,-46.6333');
    createdPostoId = response.body.id;
  });

  it('POST /postos - Should return 400 Bad Request for negative alturaMt', async () => {
    const payload = {
      coordenadas: '-23.5505,-46.6333',
      dataInstalacao: '2025-01-01',
      ativo: true,
      alturaMt: -10,
    };

    const response = await request(app.getHttpServer() as any)
      .post('/postos')
      .send(payload)
      .expect(400);

    expect(response.body.message).toBeDefined(); // DTO validation error or Domain error
  });

  it('GET /postos - Should list all Postos (200)', async () => {
    const response = await request(app.getHttpServer() as any)
      .get('/postos')
      .expect(200);

    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body.length).toBeGreaterThan(0);
  });

  it('GET /postos/:id - Should fetch a Posto missing or existing (200 / 404)', async () => {
    // 200 OK
    const responseOk = await request(app.getHttpServer() as any)
      .get(`/postos/${createdPostoId}`)
      .expect(200);
    expect(responseOk.body.id).toBe(createdPostoId);

    // 404 Not Found
    const responseNotFound = await request(app.getHttpServer() as any)
      .get('/postos/999')
      .expect(404);

    expect(responseNotFound.body.statusCode).toBe(404);
  });

  it('GET /postos/:id/registros - Should fetch a Posto with its empty registries (200)', async () => {
    const response = await request(app.getHttpServer() as any)
      .get(`/postos/${createdPostoId}/registros`)
      .expect(200);

    expect(response.body.id).toBe(createdPostoId);
    expect(Array.isArray(response.body.registros)).toBe(true);
  });

  it('PATCH /postos/:id - Should update a Posto parameters (200)', async () => {
    const payload = {
      ativo: false,
    };

    const response = await request(app.getHttpServer() as any)
      .patch(`/postos/${createdPostoId}`)
      .send(payload)
      .expect(200);

    expect(response.body.ativo).toBe(false);
  });

  it('DELETE /postos/:id - Should delete the Posto (200) and further fetches return 404', async () => {
    await request(app.getHttpServer() as any)
      .delete(`/postos/${createdPostoId}`)
      .expect(200);

    // Now GET should 404
    await request(app.getHttpServer() as any)
      .get(`/postos/${createdPostoId}`)
      .expect(404);
  });
});
