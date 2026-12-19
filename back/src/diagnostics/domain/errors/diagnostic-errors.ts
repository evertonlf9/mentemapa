export class InvalidDiagnosticError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidDiagnosticError';
  }
}

export class DiagnosticNotFoundError extends Error {
  constructor() {
    super('DiagnÃ³stico nÃ£o encontrado.');
    this.name = 'DiagnosticNotFoundError';
  }
}

export class RecommendationNotFoundError extends Error {
  constructor() {
    super('Atividade recomendada nÃ£o encontrada.');
    this.name = 'RecommendationNotFoundError';
  }
}
