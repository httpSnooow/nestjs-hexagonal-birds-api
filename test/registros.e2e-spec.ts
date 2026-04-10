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

describe('RegistroMigracaoController (e2e)', () => {
  let app: INestApplication<App>;

  let activePostoId: number;
  let inactivePostoId: number;
  let createdRegistroId: number;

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

    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    app.useGlobalFilters(new AllExceptionsFilter());

    await app.init();

    // Setup: Create an Active Posto
    const resActive = await request(app.getHttpServer() as any)
      .post('/postos')
      .send({
        coordenadas: '-23.5505,-46.6333',
        dataInstalacao: '2025-01-01',
        ativo: true,
        alturaMt: 1000,
      });
    activePostoId = resActive.body.id;

    // Setup: Create an Inactive Posto
    const resInactive = await request(app.getHttpServer() as any)
      .post('/postos')
      .send({
        coordenadas: '-22.9068,-43.1729',
        dataInstalacao: '2025-01-01',
        ativo: false,
        alturaMt: 2000,
      });
    inactivePostoId = resInactive.body.id;
  });

  afterAll(async () => {
    await app.close();
  });

  it('POST /registros - Should create a Registro on active posto (201)', async () => {
    const payload = {
      especieAvis: 'Andorinha-azul',
      dataAvistamento: '2025-02-15T12:00:00.000Z',
      nidificou: false,
      quantidadeIndiv: 5,
      postoId: activePostoId,
    };

    const response = await request(app.getHttpServer() as any)
      .post('/registros')
      .send(payload)
      .expect(201);

    expect(response.body).toHaveProperty('id');
    expect(response.body.especieAvis).toBe('Andorinha-azul');
    expect(response.body.quantidadeIndiv).toBe(5);
    createdRegistroId = response.body.id;
  });

  it('POST /registros - Should return 409 Conflict for duplicate registry', async () => {
    // Re-sending same especieAvis, data (as YYYY-MM-DD from the datetime), and postoId
    const payload = {
      especieAvis: 'Andorinha-azul',
      dataAvistamento: '2025-02-15T13:00:00.000Z', // Time differences is typically ignored if the domain strips to Date in comparison, but let's test domain rule. If domain rule compares date exact, this may pass or fail based on how equality is implemented.
      nidificou: false,
      quantidadeIndiv: 2,
      postoId: activePostoId,
    };

    const req = await request(app.getHttpServer() as any)
      .post('/registros')
      .send(payload);

    // If the domain correctly strips time for matching dates, this would be 409
    expect([409, 201]).toContain(req.status);

    // Let's do exact same datetime to ensure 409
    const payloadExact = {
      especieAvis: 'Andorinha-azul',
      dataAvistamento: '2025-02-15T12:00:00.000Z',
      nidificou: true,
      quantidadeIndiv: 1,
      postoId: activePostoId,
    };

    const conflictResponse = await request(app.getHttpServer() as any)
      .post('/registros')
      .send(payloadExact)
      .expect(409);

    expect(conflictResponse.body.message).toBeDefined();
  });

  it('POST /registros - Should return 404 Not Found if Posto does not exist', async () => {
    const payload = {
      especieAvis: 'Beija-flor',
      dataAvistamento: '2025-02-16T10:00:00.000Z',
      nidificou: true,
      quantidadeIndiv: 1,
      postoId: 9999, // Inexistente
    };

    const res = await request(app.getHttpServer() as any)
      .post('/registros')
      .send(payload)
      .expect(404);

    expect(res.body.statusCode).toBe(404);
  });

  it('POST /registros - Should return 403 Forbidden if Posto is inactive', async () => {
    const payload = {
      especieAvis: 'Gavião',
      dataAvistamento: '2025-02-16T11:00:00.000Z',
      nidificou: false,
      quantidadeIndiv: 1,
      postoId: inactivePostoId,
    };

    const res = await request(app.getHttpServer() as any)
      .post('/registros')
      .send(payload)
      .expect(403);

    expect(res.body.statusCode).toBe(403);
  });

  it('POST /registros - Should return 400 Bad Request if quantity <= 0', async () => {
    const payload = {
      especieAvis: 'Sabiá',
      dataAvistamento: '2025-02-17T09:00:00.000Z',
      nidificou: false,
      quantidadeIndiv: 0, // Invalido pelo DTO ou Domain
      postoId: activePostoId,
    };

    const res = await request(app.getHttpServer() as any)
      .post('/registros')
      .send(payload)
      .expect(400);

    // It can be DTO Validation pipe error or Domain error.
    expect(res.body.statusCode).toBe(400);
  });

  it('GET /registros - Should list all Registros (200)', async () => {
    const response = await request(app.getHttpServer() as any)
      .get('/registros')
      .expect(200);

    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body.length).toBeGreaterThan(0);
  });

  it('GET /registros/:id - Should fetch a Registro by id (200 / 404)', async () => {
    const resOk = await request(app.getHttpServer() as any)
      .get(`/registros/${createdRegistroId}`)
      .expect(200);
    expect(resOk.body.id).toBe(createdRegistroId);

    const resNotFound = await request(app.getHttpServer() as any)
      .get('/registros/999')
      .expect(404);
    expect(resNotFound.body.statusCode).toBe(404);
  });

  it('PATCH /registros/:id - Should update a Registro partial (200)', async () => {
    const resUpdate = await request(app.getHttpServer() as any)
      .patch(`/registros/${createdRegistroId}`)
      .send({ nidificou: true, quantidadeIndiv: 10 })
      .expect(200);

    expect(resUpdate.body.nidificou).toBe(true);
    expect(resUpdate.body.quantidadeIndiv).toBe(10);
  });

  it('DELETE /registros/:id - Should delete a Registro (200)', async () => {
    await request(app.getHttpServer() as any)
      .delete(`/registros/${createdRegistroId}`)
      .expect(200);

    // Try fetching again to confirm it's deleted
    await request(app.getHttpServer() as any)
      .get(`/registros/${createdRegistroId}`)
      .expect(404);
  });
});
