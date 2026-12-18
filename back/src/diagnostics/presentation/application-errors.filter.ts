import { ArgumentsHost, Catch, type ExceptionFilter } from '@nestjs/common';
import {
  DiagnosticNotFoundError,
  InvalidDiagnosticError,
  RecommendationNotFoundError,
} from '../domain/errors/application-errors.js';

type HttpResponse = {
  status(code: number): { json(body: { message: string }): void };
};

@Catch(
  InvalidDiagnosticError,
  DiagnosticNotFoundError,
  RecommendationNotFoundError,
)
export class ApplicationErrorsFilter implements ExceptionFilter {
  catch(
    exception:
      | InvalidDiagnosticError
      | DiagnosticNotFoundError
      | RecommendationNotFoundError,
    host: ArgumentsHost,
  ): void {
    const status = exception instanceof InvalidDiagnosticError ? 400 : 404;
    host
      .switchToHttp()
      .getResponse<HttpResponse>()
      .status(status)
      .json({ message: exception.message });
  }
}
