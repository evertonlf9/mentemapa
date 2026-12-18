import { describe, expect, it } from 'vitest';
import {
  diagnosticAnswerSchema,
  diagnosticSubmissionSchema,
  diagnosticsListQuerySchema,
  studentNameSchema,
  updateRecommendationProgressSchema,
} from './diagnostic.schema.js';

const validAnswers = Array.from({ length:  6 }, (_, index) => ({
  questionId: `question-${index + 1}`,
  optionId: `option-${index + 1}`,
  reasoningId: 'reasoning-visual',
}));
const validSubmission = {
  topic: 'fractions' as const,
  studentName: ' Ana ',
  answers: validAnswers,
};

describe('schemas compartilhados do diagnóstico', () => {
  it('aceita envio válido de seis respostas e normaliza nome e filtros', () => {
    expect(diagnosticSubmissionSchema.safeParse(validSubmission).success).toBe(true);
    expect(studentNameSchema.parse(' Ana ')).toBe('Ana');
    expect(diagnosticsListQuerySchema.parse({ performance: 'strong', page: '2' })).toMatchObject({
      performance: 'strong',
      page: 2,
      recommendationStatus: 'all',
    });
    expect(updateRecommendationProgressSchema.parse({ status: 'completed' }).status).toBe('completed');
  });

  it('rejeita resposta malformada com a mensagem esperada', () => {
    expect(diagnosticAnswerSchema.safeParse({ questionId: '', optionId: '', reasoningId: '' }).error?.issues.map((issue) => issue.message)).toEqual([
      'Selecione uma questão.',
      'Selecione uma resposta.',
      'Selecione como você pensou.',
    ]);
    expect(studentNameSchema.safeParse(' ').error?.issues[0]?.message).toBe('Informe seu nome para continuar.');
  });

  it('exige exatamente seis respostas e IDs de questão únicos', () => {
    expect(diagnosticSubmissionSchema.safeParse({ ...validSubmission, answers: validAnswers.slice(0, 5) }).error?.issues[0]?.message).toBe('Responda às seis questões antes de continuar.');
    const duplicate = validAnswers.map((answer) => ({ ...answer }));
    duplicate[5]!.questionId = duplicate[0]!.questionId;
    expect(diagnosticSubmissionSchema.safeParse({ ...validSubmission, answers: duplicate }).error?.issues[0]?.message).toBe('Cada questão deve aparecer uma única vez.');
  });

  it('rejeita enum inválido e informa status inválido', () => {
    expect(diagnosticsListQuerySchema.safeParse({ performance: 'excellent' }).success).toBe(false);
    expect(updateRecommendationProgressSchema.safeParse({ status: 'started' }).error?.issues[0]?.message).toBe('O status deve ser pendente ou concluído.');
  });
});

