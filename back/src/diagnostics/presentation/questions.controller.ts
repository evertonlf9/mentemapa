import { BadRequestException, Controller, Get, Query } from '@nestjs/common';
import { DiagnosticsService } from '../application/diagnostics.service.js';

@Controller('api/questions')
export class QuestionsController {
  constructor(private readonly diagnostics: DiagnosticsService) {}

  @Get()
  getQuestions(@Query('topic') topic?: string) {
    if (topic && topic !== 'fractions')
      throw new BadRequestException({
        message: 'O tema informado não está disponível.',
      });
    return this.diagnostics.getQuestions();
  }
}
