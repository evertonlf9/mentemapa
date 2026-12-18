import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  Patch,
  Post,
  Query,
  ServiceUnavailableException,
} from '@nestjs/common';
import {
  diagnosticDraftAnswerSchema,
  diagnosticSubmissionSchema,
  diagnosticsListQuerySchema,
  updateRecommendationProgressSchema,
  type DiagnosticDraftAnswer,
  type DiagnosticSubmission,
  type DiagnosticsListQuery,
  type RecommendationProgressUpdate,
} from '@mentemapa/shared';
import { DiagnosticsService } from '../application/diagnostics.service.js';
import { ZodValidationPipe } from './zod-validation.pipe.js';

@Controller('api/diagnostics')
export class DiagnosticsController {
  constructor(private readonly diagnostics: DiagnosticsService) {}

  @Post()
  create(
    @Body(new ZodValidationPipe(diagnosticSubmissionSchema))
    submission: DiagnosticSubmission,
  ) {
    return this.diagnostics.create(submission);
  }

  @Post('drafts/answers')
  saveDraft(
    @Body(new ZodValidationPipe(diagnosticDraftAnswerSchema))
    draft: DiagnosticDraftAnswer,
    @Headers('x-demo-failure') failure?: string,
  ) {
    if (failure === 'true' && process.env.NODE_ENV !== 'production')
      throw new ServiceUnavailableException({
        message:
          'Não foi possível salvar esta resposta. Você continua nesta questão; tente novamente.',
      });
    return this.diagnostics.saveDraft(draft);
  }

  @Get('drafts/:sessionId')
  getDraft(@Param('sessionId') sessionId: string) {
    return this.diagnostics.getDraft(sessionId) ?? { sessionId, answers: [] };
  }

  @Get()
  list(
    @Query(new ZodValidationPipe(diagnosticsListQuerySchema))
    query: DiagnosticsListQuery,
  ) {
    return this.diagnostics.list(query);
  }

  @Get(':id')
  get(@Param('id') id: string) {
    return this.diagnostics.get(id);
  }

  @Patch(':diagnosticId/recommendations/:recommendationId/progress')
  updateProgress(
    @Param('diagnosticId') diagnosticId: string,
    @Param('recommendationId') recommendationId: string,
    @Body(new ZodValidationPipe(updateRecommendationProgressSchema))
    update: RecommendationProgressUpdate,
    @Headers('x-demo-failure') failure?: string,
  ) {
    if (failure === 'true' && process.env.NODE_ENV !== 'production')
      throw new ServiceUnavailableException({
        message: 'Não foi possível salvar o progresso. Tente novamente.',
      });
    return this.diagnostics.updateProgress(
      diagnosticId,
      recommendationId,
      update.status,
    );
  }
}
