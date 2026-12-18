import { analyzeLearning } from './learning-analysis.js';
import type { Question } from './models.js';

const groupIds: Question['group'][] = ['fraction-concepts', 'fraction-concepts', 'fraction-operations', 'fraction-operations', 'problem-interpretation', 'problem-interpretation'];
const questions: Question[] = groupIds.map((group, index) => ({
  id: 'q-' + index, prompt: 'Questão ' + index, group, correctOptionId: 'option-a', misconception: 'Revise esta habilidade.',
  options: [{ id: 'option-a', label: 'Resposta correta' }, { id: 'option-b', label: 'Outra resposta' }],
  reasoningOptions: [{ id: 'reasoning-visual', label: 'Fiz um desenho.' }],
}));
const answers = questions.map((question) => ({ questionId: question.id, optionId: 'option-a', reasoningId: 'reasoning-visual' }));

describe('analyzeLearning', () => {
  it('analisa respostas corretas e separa as três habilidades', () => {
    const result = analyzeLearning({ id: 'diagnostic-1', createdAt: '2026-01-01T00:00:00.000Z', studentName: 'Ana', answers, questions });
    expect(result.overall).toMatchObject({ correct: 6, total: 6, percentage: 100, level: 'strong' });
    expect(result.skills).toHaveLength(3);
    expect(result.strengths).toHaveLength(3);
    expect(result.difficulties).toHaveLength(0);
  });

  it('inclui evidência da resposta e do raciocínio quando há erro', () => {
    const incorrectAnswers = answers.map((answer, index) => index === 0 ? { ...answer, optionId: 'option-b' } : answer);
    const result = analyzeLearning({ id: 'diagnostic-2', createdAt: '2026-01-01T00:00:00.000Z', studentName: 'Bia', answers: incorrectAnswers, questions });
    expect(result.overall.correct).toBe(5);
    expect(result.difficulties[0]?.evidence).toContain('Outra resposta');
    expect(result.difficulties[0]?.evidence).toContain(
      'Fiz um desenho ou imaginei as partes.',
    );
  });
});
