import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/api/health (GET)', () => {
    return request(app.getHttpServer())
      .get('/api/health')
      .expect(200)
      .expect({ status: 'ok' });
  });

  it('/api/questions (GET) does not expose answer keys', () => {
    return request(app.getHttpServer())
      .get('/api/questions?topic=fractions')
      .expect(200)
      .expect((response) => {
        expect(response.body.questions).toHaveLength(6);
        for (const question of response.body.questions as Record<
          string,
          unknown
        >[]) {
          expect(question).not.toHaveProperty('correctOptionId');
          expect(question).not.toHaveProperty('misconception');
        }
      });
  });

  afterEach(async () => {
    await app.close();
  });
});
