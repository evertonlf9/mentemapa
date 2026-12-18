import type { DiagnosticResultDto, QuestionDto } from '@mentemapa/shared';

export type QuestionGroup = QuestionDto['group'];
export type DiagnosticAnswer = {
  questionId: string;
  optionId: string;
  reasoningId: string;
};
export type Question = QuestionDto & {
  correctOptionId: string;
  misconception: string;
};
export type DiagnosticRecord = DiagnosticResultDto;

export type DiagnosticDraft = {
  sessionId: string;
  studentName: string;
  topic: 'fractions';
  questionIds: string[];
  answers: DiagnosticAnswer[];
  updatedAt: string;
};

export const questionGroups: { id: QuestionGroup; title: string }[] = [
  { id: 'fraction-concepts', title: 'Compreensão de frações' },
  { id: 'fraction-operations', title: 'Operações com frações' },
  { id: 'problem-interpretation', title: 'Interpretação de problemas' },
];

export const reasoningOptions = [
  { id: 'reasoning-visual', label: 'Fiz um desenho ou imaginei as partes.' },
  { id: 'reasoning-rule', label: 'Usei uma regra de frações que aprendi.' },
  { id: 'reasoning-context', label: 'Separei as informações do enunciado.' },
  { id: 'reasoning-estimate', label: 'Tentei estimar o resultado.' },
  {
    id: 'reasoning-unsure',
    label: 'Tive dúvida e escolhi a opção mais próxima.',
  },
];

export type ReasoningOption = (typeof reasoningOptions)[number];
