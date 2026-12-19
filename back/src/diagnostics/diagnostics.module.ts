import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import type { DiagnosticRepository } from './domain/repository/diagnostic-repository.js';
import { DIAGNOSTIC_REPOSITORY } from './domain/repository/diagnostic-repository.js';
import type { QuestionRepository } from './domain/repository/question-repository.js';
import { QUESTION_REPOSITORY } from './domain/repository/question-repository.js';
import { DiagnosticsService } from './application/diagnostics.service.js';
import { JsonDiagnosticRepository } from './infrastructure/json/json-diagnostic.repository.js';
import { JsonQuestionRepository } from './infrastructure/json/json-question.repository.js';
import { ApplicationErrorsFilter } from './presentation/application-errors.filter.js';
import { DiagnosticsController } from './presentation/diagnostics.controller.js';
import { QuestionsController } from './presentation/questions.controller.js';

@Module({
  controllers: [DiagnosticsController, QuestionsController],
  providers: [
    JsonDiagnosticRepository,
    JsonQuestionRepository,
    { provide: DIAGNOSTIC_REPOSITORY, useExisting: JsonDiagnosticRepository },
    { provide: QUESTION_REPOSITORY, useExisting: JsonQuestionRepository },
    {
      provide: DiagnosticsService,
      inject: [QUESTION_REPOSITORY, DIAGNOSTIC_REPOSITORY],
      useFactory: (
        questions: QuestionRepository,
        diagnostics: DiagnosticRepository,
      ) => new DiagnosticsService(questions, diagnostics),
    },
    { provide: APP_FILTER, useClass: ApplicationErrorsFilter },
  ],
})
export class DiagnosticsModule {}
