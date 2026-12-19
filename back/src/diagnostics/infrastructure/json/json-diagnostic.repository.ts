import {
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
} from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';
import type { DiagnosticDraft, DiagnosticRecord } from '../../domain/models.js';
import type { DiagnosticRepository } from '../../domain/repository/diagnostic-repository.js';

const levelSchema = z.enum(['needs-attention', 'developing', 'strong']);
const recommendationSchema = z.object({
  id: z.string(),
  title: z.string(),
  rationale: z.string(),
  steps: z.array(z.string()),
  estimatedMinutes: z.number(),
  status: z.enum(['pending', 'completed']),
  updatedAt: z.string().optional(),
});
const diagnosticSchema = z.object({
  id: z.string(),
  createdAt: z.string(),
  studentName: z.string(),
  topic: z.literal('fractions'),
  overall: z.object({
    correct: z.number(),
    total: z.number(),
    percentage: z.number(),
    level: levelSchema,
  }),
  skills: z.array(
    z.object({
      group: z.string(),
      title: z.string(),
      correct: z.number(),
      total: z.number(),
      percentage: z.number(),
      level: levelSchema,
    }),
  ),
  strengths: z.array(z.string()),
  difficulties: z.array(z.object({ title: z.string(), evidence: z.string() })),
  recommendations: z.array(recommendationSchema),
});
const defaultDataDirectory = resolve(
  dirname(fileURLToPath(import.meta.url)),
  '../../../../data',
);

const dataDirectory = process.env.MENTEMAPA_DATA_DIR
  ? resolve(process.env.MENTEMAPA_DATA_DIR)
  : defaultDataDirectory;
const historyPath = resolve(dataDirectory, 'diagnostics.json');
const draftsPath = resolve(dataDirectory, 'diagnostic-drafts.json');

function loadRecords(): Map<string, DiagnosticRecord> {
  if (!existsSync(historyPath)) return new Map();
  const contents: unknown = JSON.parse(readFileSync(historyPath, 'utf8'));
  const records = z
    .array(diagnosticSchema)
    .parse(contents) as DiagnosticRecord[];
  if (new Set(records.map((record) => record.id)).size !== records.length)
    throw new Error('O histórico JSON contém IDs repetidos.');
  return new Map(records.map((record) => [record.id, record]));
}

function loadDrafts(): Map<string, DiagnosticDraft> {
  if (!existsSync(draftsPath)) return new Map();
  const schema = z.array(
    z.object({
      sessionId: z.string().uuid(),
      studentName: z.string(),
      topic: z.literal('fractions'),
      questionIds: z.array(z.string()),
      answers: z.array(
        z.object({
          questionId: z.string(),
          optionId: z.string(),
          reasoningId: z.string(),
        }),
      ),
      updatedAt: z.string(),
    }),
  );
  const drafts = schema.parse(
    JSON.parse(readFileSync(draftsPath, 'utf8')),
  ) as DiagnosticDraft[];
  return new Map(drafts.map((draft) => [draft.sessionId, draft]));
}

export class JsonDiagnosticRepository implements DiagnosticRepository {
  private readonly records = loadRecords();
  private readonly drafts = loadDrafts();

  findAll(): DiagnosticRecord[] {
    return [...this.records.values()];
  }
  findById(id: string): DiagnosticRecord | undefined {
    return this.records.get(id);
  }

  save(diagnostic: DiagnosticRecord): void {
    this.records.set(diagnostic.id, diagnostic);
    mkdirSync(dataDirectory, { recursive: true });
    const temporaryPath = historyPath + '.tmp';
    writeFileSync(
      temporaryPath,
      JSON.stringify(this.findAll(), null, 2) + '\n',
      'utf8',
    );
    renameSync(temporaryPath, historyPath);
  }

  findDraftById(id: string): DiagnosticDraft | undefined {
    return this.drafts.get(id);
  }

  saveDraft(draft: DiagnosticDraft): void {
    this.drafts.set(draft.sessionId, draft);
    mkdirSync(dataDirectory, { recursive: true });
    const temporaryPath = draftsPath + '.tmp';
    writeFileSync(
      temporaryPath,
      JSON.stringify([...this.drafts.values()], null, 2) + '\n',
      'utf8',
    );
    renameSync(temporaryPath, draftsPath);
  }
}
