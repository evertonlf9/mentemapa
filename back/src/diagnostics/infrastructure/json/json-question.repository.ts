import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';
import { reasoningOptions, type Question } from '../../domain/models.js';
import type { QuestionRepository } from '../../domain/repository/question-repository.js';

const groups = [
  'fraction-concepts',
  'fraction-operations',
  'problem-interpretation',
] as const;
const questionSeedSchema = z
  .object({
    id: z.string().min(1),
    prompt: z.string().min(1),
    group: z.enum(groups),
    options: z
      .array(z.object({ id: z.string().min(1), label: z.string().min(1) }))
      .min(2),
    correctOptionId: z.string().min(1),
    misconception: z.string().min(1),
  })
  .refine(
    (question) =>
      question.options.some((option) => option.id === question.correctOptionId),
    'Gabarito ausente do catálogo de questões.',
  );

const questionBankDirectory = resolve(
  dirname(fileURLToPath(import.meta.url)),
  '../../../../data',
);

export class JsonQuestionRepository implements QuestionRepository {
  private readonly questions: Question[];

  constructor() {
    const filePath = resolve(questionBankDirectory, 'questions.json');
    const contents: unknown = JSON.parse(readFileSync(filePath, 'utf8'));
    const seeds = z
      .array(questionSeedSchema)
      .length(30, 'O banco deve conter exatamente 30 questões.')
      .parse(contents);
    if (new Set(seeds.map((question) => question.id)).size !== seeds.length)
      throw new Error('O banco de questões contém IDs repetidos.');
    this.questions = seeds.map((question) => ({
      ...question,
      reasoningOptions: [...reasoningOptions],
    }));
  }

  findAll(): Question[] {
    return this.questions;
  }
}
