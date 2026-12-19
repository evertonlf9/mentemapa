import type { DiagnosticDraft, DiagnosticRecord } from '../models.js';

export const DIAGNOSTIC_REPOSITORY = Symbol('DIAGNOSTIC_REPOSITORY');

export interface DiagnosticRepository {
  findAll(): DiagnosticRecord[];
  findById(id: string): DiagnosticRecord | undefined;
  save(diagnostic: DiagnosticRecord): void;
  saveDraft(draft: DiagnosticDraft): void;
  findDraftById(id: string): DiagnosticDraft | undefined;
}
