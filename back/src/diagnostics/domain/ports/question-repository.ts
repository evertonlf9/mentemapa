import type { Question } from '../models.js';

export const QUESTION_REPOSITORY = Symbol('QUESTION_REPOSITORY');

export interface QuestionRepository {
  findAll(): Question[];
}
