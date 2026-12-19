import { randomInt, randomUUID } from 'node:crypto';
import type {
  DiagnosticResultDto,
  DiagnosticsListQuery,
  PaginatedDiagnosticsDto,
  QuestionDto,
  RecommendationDto,
} from '@mentemapa/shared';
import {
  DiagnosticNotFoundError,
  InvalidDiagnosticError,
  RecommendationNotFoundError,
} from '../domain/errors/application-errors.js';
import { analyzeLearning } from '../domain/learning-analysis.js';
import {
  questionGroups,
  reasoningOptions,
  type DiagnosticAnswer,
  type DiagnosticDraft,
  type Question,
} from '../domain/models.js';
import type { DiagnosticRepository } from '../domain/repository/diagnostic-repository.js';
import type { QuestionRepository } from '../domain/repository/question-repository.js';

export class DiagnosticsService {
  constructor(
    private readonly questions: QuestionRepository,
    private readonly diagnostics: DiagnosticRepository,
  ) {}

  getQuestions(): { topic: 'fractions'; questions: QuestionDto[] } {
    const bank = this.questions.findAll();
    const selection = questionGroups.flatMap((group) =>
      this.sample(
        bank.filter((question) => question.group === group.id),
        2,
      ),
    );
    const shuffled = this.sample(selection, selection.length);
    return {
      topic: 'fractions',
      questions: shuffled.map(
        ({
          correctOptionId: _answerKey,
          misconception: _misconception,
          ...question
        }) => question,
      ),
    };
  }

  saveDraft(input: {
    sessionId: string;
    studentName: string;
    answer: DiagnosticAnswer;
    questionIds: string[];
  }): DiagnosticDraft {
    if (
      input.questionIds.length !== 6 ||
      !input.questionIds.includes(input.answer.questionId)
    )
      throw new InvalidDiagnosticError(
        'A questão não pertence a este diagnóstico.',
      );
    this.validateAnswer(input.answer, this.questions.findAll());
    const previous = this.diagnostics.findDraftById(input.sessionId);
    const answers = [
      ...(previous?.answers ?? []).filter(
        (item) => item.questionId !== input.answer.questionId,
      ),
      input.answer,
    ];
    const draft: DiagnosticDraft = {
      sessionId: input.sessionId,
      studentName: input.studentName,
      topic: 'fractions',
      questionIds: input.questionIds,
      answers,
      updatedAt: new Date().toISOString(),
    };
    this.diagnostics.saveDraft(draft);
    return draft;
  }

  getDraft(sessionId: string) {
    const draft = this.diagnostics.findDraftById(sessionId);
    if (!draft) return undefined;
    const bank = this.questions.findAll();
    const questions = draft.questionIds.map((id) => {
      const question = bank.find((item) => item.id === id);
      if (!question)
        throw new InvalidDiagnosticError(
          'As questões deste rascunho não estão mais disponíveis.',
        );
      const {
        correctOptionId: _answerKey,
        misconception: _misconception,
        ...publicQuestion
      } = question;
      return publicQuestion;
    });
    return { ...draft, questions };
  }

  create(submission: {
    topic: 'fractions';
    studentName: string;
    answers: DiagnosticAnswer[];
  }): DiagnosticResultDto {
    const bank = this.questions.findAll();
    const selectedQuestions = submission.answers.map((answer) =>
      this.validateAnswer(answer, bank),
    );
    if (
      questionGroups.some(
        (group) =>
          selectedQuestions.filter((question) => question.group === group.id)
            .length !== 2,
      )
    ) {
      throw new InvalidDiagnosticError(
        'O diagnóstico precisa conter duas questões de cada habilidade.',
      );
    }
    const result = analyzeLearning({
      id: randomUUID(),
      createdAt: new Date().toISOString(),
      studentName: submission.studentName,
      answers: submission.answers,
      questions: selectedQuestions,
    });
    this.diagnostics.save(result);
    return result;
  }

  list(query: DiagnosticsListQuery): PaginatedDiagnosticsDto {
    const available = this.diagnostics.findAll();
    const filtered = available.filter((diagnostic) => {
      const searchable =
        diagnostic.studentName +
        ' Matemática Frações ' +
        diagnostic.skills.map((skill) => skill.title).join(' ') +
        ' ' +
        diagnostic.difficulties
          .map((difficulty) => difficulty.evidence)
          .join(' ') +
        ' ' +
        diagnostic.recommendations
          .map((recommendation) => recommendation.title)
          .join(' ');
      const matchesText =
        !query.q ||
        searchable
          .toLocaleLowerCase('pt-BR')
          .includes(query.q.toLocaleLowerCase('pt-BR'));
      const matchesPerformance =
        query.performance === 'all' ||
        diagnostic.overall.level === query.performance;
      const matchesStatus =
        query.recommendationStatus === 'all' ||
        diagnostic.recommendations.some(
          (recommendation) =>
            recommendation.status === query.recommendationStatus,
        );
      return matchesText && matchesPerformance && matchesStatus;
    });
    const start = (query.page - 1) * query.limit;
    return {
      items: filtered
        .slice(start, start + query.limit)
        .map(({ id, createdAt, studentName, overall, recommendations }) => ({
          id,
          createdAt,
          studentName,
          overall,
          recommendations,
        })),
      meta: {
        page: query.page,
        limit: query.limit,
        total: filtered.length,
        totalPages: Math.ceil(filtered.length / query.limit),
        totalAvailable: available.length,
      },
    };
  }

  get(id: string): DiagnosticResultDto {
    const diagnostic = this.diagnostics.findById(id);
    if (!diagnostic) throw new DiagnosticNotFoundError();
    return diagnostic;
  }

  updateProgress(
    diagnosticId: string,
    recommendationId: string,
    status: 'pending' | 'completed',
  ): RecommendationDto {
    const diagnostic = this.get(diagnosticId);
    const recommendation = diagnostic.recommendations.find(
      (item) => item.id === recommendationId,
    );
    if (!recommendation) throw new RecommendationNotFoundError();
    const updatedRecommendation: RecommendationDto = {
      ...recommendation,
      status,
      updatedAt: new Date().toISOString(),
    };
    this.diagnostics.save({
      ...diagnostic,
      recommendations: diagnostic.recommendations.map((item) =>
        item.id === recommendationId ? updatedRecommendation : item,
      ),
    });
    return updatedRecommendation;
  }

  private validateAnswer(answer: DiagnosticAnswer, bank: Question[]): Question {
    const question = bank.find((item) => item.id === answer.questionId);
    if (
      !question ||
      !question.options.some((option) => option.id === answer.optionId) ||
      !reasoningOptions.some((reason) => reason.id === answer.reasoningId)
    ) {
      throw new InvalidDiagnosticError(
        'Uma ou mais respostas não correspondem às questões disponíveis.',
      );
    }
    return question;
  }

  private sample<T>(items: readonly T[], count: number): T[] {
    const shuffled = [...items];
    for (let index = shuffled.length - 1; index > 0; index -= 1) {
      const target = randomInt(index + 1);
      [shuffled[index], shuffled[target]] = [
        shuffled[target]!,
        shuffled[index]!,
      ];
    }
    return shuffled.slice(0, count);
  }
}
