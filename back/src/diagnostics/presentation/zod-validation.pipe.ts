import {
  BadRequestException,
  Injectable,
  type PipeTransform,
} from '@nestjs/common';
import type { ZodType } from 'zod';

@Injectable()
export class ZodValidationPipe implements PipeTransform<unknown, unknown> {
  constructor(private readonly schema: ZodType) {}

  transform(value: unknown): unknown {
    const parsed = this.schema.safeParse(value);
    if (!parsed.success) {
      const fieldErrors = parsed.error.issues.reduce<Record<string, string[]>>(
        (errors, issue) => {
          const field = issue.path.join('.') || 'form';
          errors[field] = [...(errors[field] ?? []), issue.message];
          return errors;
        },
        {},
      );
      throw new BadRequestException({
        message: parsed.error.issues[0]?.message ?? 'Dados inválidos.',
        fieldErrors,
      });
    }
    return parsed.data;
  }
}
