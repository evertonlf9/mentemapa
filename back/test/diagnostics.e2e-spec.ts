import { randomUUID } from 'node:crypto';
import { Test, type TestingModule } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { diagnosticSubmissionSchema } from '@mentemapa/shared';
import type {
  DiagnosticDraft,
  DiagnosticRecord,
} from '../src/diagnostics/domain/models.js';
import {
  DIAGNOSTIC_REPOSITORY,
  type DiagnosticRepository,
} from '../src/diagnostics/domain/repository/diagnostic-repository.js';
import { QUESTION_REPOSITORY } from '../src/diagnostics/domain/repository/question-repository.js';
import type { QuestionRepository } from '../src/diagnostics/domain/repository/question-repository.js';
import { AppModule } from '../src/app.module.js';

class MemoryDiagnosticRepository implements DiagnosticRepository {
  readonly records = new Map<string, DiagnosticRecord>();
  readonly drafts = new Map<string, DiagnosticDraft>();
  findAll() {
    return [...this.records.values()];
  }
  findById(id: string) {
    return this.records.get(id);
  }
  save(record: DiagnosticRecord) {
    this.records.set(record.id, record);
  }
  saveDraft(draft: DiagnosticDraft) {
    this.drafts.set(draft.sessionId, draft);
  }
  findDraftById(id: string) {
    return this.drafts.get(id);
  }
}

describe('Diagnostics API (integração)', () => {
  let app: INestApplication<App>;
  let moduleRef: TestingModule;
  let repository: MemoryDiagnosticRepository;
  let bank: QuestionRepository;
  let previousNodeEnv: string | undefined;

  beforeEach(async () => {
    previousNodeEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'test';
    repository = new MemoryDiagnosticRepository();
    moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(DIAGNOSTIC_REPOSITORY)
      .useValue(repository)
      .compile();
    app = moduleRef.createNestApplication();
    bank = app.get<QuestionRepository>(QUESTION_REPOSITORY);
    await app.init();
  });

  afterEach(async () => {
    await app.close();
    if (previousNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = previousNodeEnv;
  });

  function submission(studentName = `Estudante ${randomUUID()}`) {
    const questions = bank.findAll();
    const selected = [
      'fraction-concepts',
      'fraction-operations',
      'problem-interpretation',
    ].flatMap((group) =>
      questions.filter((question) => question.group === group).slice(0, 2),
    );
    return {
      topic: 'fractions',
      studentName,
      answers: selected.map((question) => ({
        questionId: question.id,
        optionId: question.options[0]!.id,
        reasoningId: 'reasoning-visual',
      })),
    };
  }

  async function createDiagnostic(studentName?: string) {
    const body = submission(studentName);
    const response = await request(app.getHttpServer())
      .post('/api/diagnostics')
      .send(body)
      .expect(201);
    return { body, result: response.body as DiagnosticRecord };
  }

  it('GET questions retorna seis DTOs sem gabarito', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/questions?topic=fractions')
      .expect(200);
    expect(response.body.questions).toHaveLength(6);
    for (const question of response.body.questions as Record<
      string,
      unknown
    >[]) {
      expect(question).not.toHaveProperty('correctOptionId');
      expect(question).not.toHaveProperty('misconception');
    }
  });

  it('POST rejeita payload malformado com HTTP 400 e mensagem compartilhada', async () => {
    const invalidSubmission = {
      topic: 'fractions',
      studentName: 'Ana',
      answers: [],
    };
    const clientSchemaMessage =
      diagnosticSubmissionSchema.safeParse(invalidSubmission).error?.issues[0]
        ?.message;
    const response = await request(app.getHttpServer())
      .post('/api/diagnostics')
      .send(invalidSubmission)
      .expect(400);
    expect(response.body.message).toBe(clientSchemaMessage);
    expect(response.body.message).toBe(
      'Responda às seis questões antes de continuar.',
    );
    expect(repository.findAll()).toHaveLength(0);
  });

  it('POST válido calcula a análise no backend e persiste em memória', async () => {
    const body = submission('Ana');
    const expectedCorrect = body.answers.filter((answer) => {
      const question = bank
        .findAll()
        .find((item) => item.id === answer.questionId)!;
      return answer.optionId === question.correctOptionId;
    }).length;
    const response = await request(app.getHttpServer())
      .post('/api/diagnostics')
      .send(body)
      .expect(201);
    expect(response.body.overall).toMatchObject({
      correct: expectedCorrect,
      total: 6,
    });
    expect(repository.findById(response.body.id)).toEqual(response.body);
  });

  it.each([
    [
      'questão',
      (body: ReturnType<typeof submission>) => {
        body.answers[0]!.questionId = 'unknown-question';
      },
    ],
    [
      'opção',
      (body: ReturnType<typeof submission>) => {
        body.answers[0]!.optionId = 'unknown-option';
      },
    ],
    [
      'raciocínio',
      (body: ReturnType<typeof submission>) => {
        body.answers[0]!.reasoningId = 'unknown-reasoning';
      },
    ],
  ])('POST recusa ID de %s desconhecido', async (_label, mutate) => {
    const body = submission('Bia');
    mutate(body);
    const response = await request(app.getHttpServer())
      .post('/api/diagnostics')
      .send(body)
      .expect(400);
    expect(response.body.message).toBe(
      'Uma ou mais respostas não correspondem às questões disponíveis.',
    );
    expect(repository.findAll()).toHaveLength(0);
  });

  it('GET list combina q, desempenho e status e pagina os resultados', async () => {
    const { result } = await createDiagnostic('Filtro Ana');
    await request(app.getHttpServer())
      .get('/api/diagnostics')
      .query({
        q: 'Filtro Ana',
        performance: result.overall.level,
        recommendationStatus: 'pending',
      })
      .expect(200)
      .expect(({ body }) => {
        expect(body.meta.total).toBe(1);
        expect(body.items[0].id).toBe(result.id);
      });
    await request(app.getHttpServer())
      .get('/api/diagnostics')
      .query({ q: 'sem correspondência' })
      .expect(200)
      .expect(({ body }) => expect(body.items).toHaveLength(0));
    for (const recommendation of result.recommendations) {
      await request(app.getHttpServer())
        .patch(
          `/api/diagnostics/${result.id}/recommendations/${recommendation.id}/progress`,
        )
        .send({ status: 'completed' })
        .expect(200);
    }
    await request(app.getHttpServer())
      .get('/api/diagnostics')
      .query({
        q: 'Filtro Ana',
        performance: result.overall.level,
        recommendationStatus: 'pending',
      })
      .expect(200)
      .expect(({ body }) => expect(body.items).toHaveLength(0));

    await createDiagnostic('Paginação Bia');
    await createDiagnostic('Paginação Caio');
    await request(app.getHttpServer())
      .get('/api/diagnostics')
      .query({ q: 'Paginação', page: 1, limit: 1 })
      .expect(200)
      .expect(({ body }) => {
        expect(body.items).toHaveLength(1);
        expect(body.meta).toMatchObject({
          page: 1,
          limit: 1,
          total: 2,
          totalPages: 2,
        });
      });
    await request(app.getHttpServer())
      .get('/api/diagnostics')
      .query({ q: 'Paginação', page: 2, limit: 1 })
      .expect(200)
      .expect(({ body }) => expect(body.meta.page).toBe(2));
  });

  it('GET por ID retorna 200 ou 404', async () => {
    const { result } = await createDiagnostic('Consulta');
    await request(app.getHttpServer())
      .get(`/api/diagnostics/${result.id}`)
      .expect(200)
      .expect(({ body }) => expect(body.id).toBe(result.id));
    await request(app.getHttpServer())
      .get('/api/diagnostics/inexistente')
      .expect(404);
  });

  it('PATCH atualiza status e uma falha demo retorna 503 sem alterar armazenamento', async () => {
    const { result } = await createDiagnostic('Progresso');
    const recommendation = result.recommendations[0]!;
    const path = `/api/diagnostics/${result.id}/recommendations/${recommendation.id}/progress`;
    await request(app.getHttpServer())
      .patch(path)
      .send({ status: 'completed' })
      .expect(200);
    const before = repository.findById(result.id);
    await request(app.getHttpServer())
      .patch(path)
      .set('X-Demo-Failure', 'true')
      .send({ status: 'pending' })
      .expect(503);
    expect(repository.findById(result.id)).toEqual(before);
  });

  it('ignora a falha de demonstração em produção', async () => {
    const { result } = await createDiagnostic('Produção');
    const recommendation = result.recommendations[0]!;
    process.env.NODE_ENV = 'production';
    await request(app.getHttpServer())
      .patch(
        `/api/diagnostics/${result.id}/recommendations/${recommendation.id}/progress`,
      )
      .set('X-Demo-Failure', 'true')
      .send({ status: 'completed' })
      .expect(200);
    expect(repository.findById(result.id)?.recommendations[0]?.status).toBe(
      'completed',
    );
  });
});
