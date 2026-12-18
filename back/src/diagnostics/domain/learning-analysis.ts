import type { DiagnosticResultDto, RecommendationDto } from '@mentemapa/shared';
import type { DiagnosticAnswer, Question } from './models.js';
import { questionGroups, reasoningOptions } from './models.js';

function levelFor(
  percentage: number,
): 'needs-attention' | 'developing' | 'strong' {
  if (percentage >= 75) return 'strong';
  if (percentage >= 50) return 'developing';
  return 'needs-attention';
}

export function analyzeLearning({
  id,
  createdAt,
  studentName,
  answers,
  questions,
}: {
  id: string;
  createdAt: string;
  studentName: string;
  answers: DiagnosticAnswer[];
  questions: Question[];
}): DiagnosticResultDto {
  const correct = answers.filter((answer) =>
    questions.some(
      (question) =>
        question.id === answer.questionId &&
        question.correctOptionId === answer.optionId,
    ),
  ).length;
  const percentage = Math.round((correct / answers.length) * 100);
  const skills = questionGroups.map((group) => {
    const groupQuestions = questions.filter(
      (question) => question.group === group.id,
    );
    const groupCorrect = answers.filter((answer) =>
      groupQuestions.some(
        (question) =>
          question.id === answer.questionId &&
          question.correctOptionId === answer.optionId,
      ),
    ).length;
    const score = groupQuestions.length
      ? Math.round((groupCorrect / groupQuestions.length) * 100)
      : 0;
    return {
      group: group.id,
      title: group.title,
      correct: groupCorrect,
      total: groupQuestions.length,
      percentage: score,
      level: levelFor(score),
    };
  });
  const difficulties = answers
    .filter(
      (answer) =>
        !questions.some(
          (question) =>
            question.id === answer.questionId &&
            question.correctOptionId === answer.optionId,
        ),
    )
    .map((answer) => {
      const question = questions.find((item) => item.id === answer.questionId)!;
      const reasoning = reasoningOptions.find(
        (item) => item.id === answer.reasoningId,
      )!;
      const selectedOption = question.options.find(
        (option) => option.id === answer.optionId,
      )!;
      const groupTitle = questionGroups.find(
        (group) => group.id === question.group,
      )!.title;
      return {
        title: groupTitle,
        evidence:
          'Indício inicial em “' +
          question.prompt +
          '”: ' +
          question.misconception +
          ' Resposta escolhida: “' +
          selectedOption.label +
          '”; raciocínio: “' +
          reasoning.label +
          '”.',
      };
    });
  const areasToPractice = skills.filter((skill) => skill.level !== 'strong');
  const recommendations: RecommendationDto[] = (
    areasToPractice.length ? areasToPractice : [skills[0]!]
  ).map((skill) => ({
    id: 'rec-' + skill.group,
    title: 'Praticar: ' + skill.title.toLocaleLowerCase('pt-BR'),
    rationale:
      'Uma atividade curta pode ajudar a consolidar esta habilidade. O resultado é um indício inicial baseado nas respostas.',
    steps: [
      'Revise um exemplo resolvido.',
      'Faça uma atividade com apoio visual.',
      'Confira sua resposta explicando como pensou.',
    ],
    estimatedMinutes: 10,
    status: 'pending',
  }));
  return {
    id,
    createdAt,
    studentName,
    topic: 'fractions',
    overall: {
      correct,
      total: answers.length,
      percentage,
      level: levelFor(percentage),
    },
    skills,
    strengths: skills
      .filter((skill) => skill.level === 'strong')
      .map(
        (skill) =>
          skill.title +
          ': ' +
          skill.correct +
          ' de ' +
          skill.total +
          ' questões.',
      ),
    difficulties,
    recommendations,
  };
}
