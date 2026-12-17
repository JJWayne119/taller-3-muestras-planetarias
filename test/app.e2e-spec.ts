import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { AllExceptionsFilter } from './../src/common/filters/all-exceptions.filter.js';

describe('Muestras planetarias (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
    );
    app.useGlobalFilters(new AllExceptionsFilter());
    await app.init();
  });

  it('GET /samples devuelve las muestras semilla', () => {
    return request(app.getHttpServer())
      .get('/samples')
      .expect(200)
      .expect((res) => {
        expect(res.body.length).toBeGreaterThan(0);
      });
  });

  it('POST /samples rechaza un sector sin tilde con respuesta uniforme', () => {
    return request(app.getHttpServer())
      .post('/samples')
      .send({
        title: 'X',
        description: 'Y',
        status: 'Scanning',
        properties: ['Organic'],
        collectedAt: '2026-12-14',
        sector: 'Crater Norte',
      })
      .expect(400)
      .expect((res) => {
        expect(res.body.statusCode).toBe(400);
        expect(res.body.path).toBe('/samples');
      });
  });

  it('GET /samples/:id inexistente devuelve 404', () => {
    return request(app.getHttpServer()).get('/samples/NO-EXISTE').expect(404);
  });

  it('GraphQL: consulta samples', () => {
    return request(app.getHttpServer())
      .post('/graphql')
      .send({ query: '{ samples { id sector } }' })
      .expect(200)
      .expect((res) => {
        expect(res.body.data.samples[0].sector).toBe('CRATER_NORTE');
      });
  });

  it('comparte altas, cambios y bajas entre REST y GraphQL', async () => {
    const client = request(app.getHttpServer());
    const created = await client.post('/samples').send({
      title: 'Basalto', description: 'Prueba cruzada', sector: 'Zona Abisal',
      properties: ['Organic', 'Volatile'], status: 'Scanning', collectedAt: '2026-12-14',
    }).expect(201);
    const { id } = created.body;
    const updated = await client.post('/graphql').send({
      query: 'mutation ($id: ID!) { updateSample(id: $id, input: {title: "Basalto editado"}) { id title } }',
      variables: { id },
    }).expect(200);
    expect(updated.body.data.updateSample).toEqual({ id, title: 'Basalto editado' });
    const read = await client.get('/samples/' + id).expect(200);
    expect(read.body.title).toBe('Basalto editado');
    expect(read.body.properties).toEqual(['Organic', 'Volatile']);
    const removed = await client.post('/graphql').send({
      query: 'mutation ($id: ID!) { removeSample(id: $id) { id } }',
      variables: { id },
    }).expect(200);
    expect(removed.body.data.removeSample.id).toBe(id);
    await client.get('/samples/' + id).expect(404);
  });

  afterEach(async () => {
    await app.close();
  });
});
