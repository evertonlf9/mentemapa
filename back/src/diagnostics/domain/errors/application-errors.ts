export class InvalidDiagnosticError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidDiagnosticError';
  }
}

export class DiagnosticNotFoundError extends Error {
  constructor() {
    super('Diagnóstico não encontrado.');
    this.name = 'DiagnosticNotFoundError';
  }
}

export class RecommendationNotFoundError extends Error {
  constructor() {
    super('Recomendação não encontrada.');
    this.name = 'RecommendationNotFoundError';
  }
}
