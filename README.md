# MenteMapa

MenteMapa é um MVP educacional que ajuda estudantes a refletir sobre como estão aprendendo frações. O resultado apresenta evidências das respostas e atividades curtas para praticar. É uma orientação inicial, não um diagnóstico clínico ou avaliação definitiva.

## O que está implementado

- Página inicial com nome obrigatório antes de iniciar.
- Diagnóstico acessível por teclado, com seis perguntas por sessão. O backend sorteia duas questões de cada habilidade a partir de um catálogo de 30 perguntas.
- Modo opcional **Navegar por textos** para incluir títulos e blocos de conteúdo na sequência de Tab. Nas alternativas de resposta, as setas percorrem as opções e Tab segue para o próximo campo.
- Análise, mapa de aprendizagem, pontos fortes, evidências e recomendações calculados no backend.
- Histórico pesquisável e filtrável pela URL, com paginação, voltar do navegador e cancelamento de consultas antigas.
- Atualização otimista do progresso da recomendação, rollback e aviso em caso de falha.
- Persistência local em arquivos JSON no backend.

## Iniciar

Requisitos: Node.js 20+ e npm.

```bash
npm install
npm run dev
```

O comando inicia o frontend em `http://localhost:5173` e a API em `http://localhost:3000`. O Vite encaminha `/api` ao backend.

## Rotas

| Rota | Função |
|---|---|
| `/` | Informa o nome e inicia o diagnóstico. |
| `/diagnostico` | Responde seis questões, uma por vez. |
| `/resultado/:diagnosticId` | Exibe o mapa retornado pela API. |
| `/diagnosticos` | Pesquisa, filtra e pagina o histórico; os filtros ficam na URL. |

## API

| Método e rota | Uso |
|---|---|
| `GET /api/health` | Verifica se a API está ativa. |
| `GET /api/questions?topic=fractions` | Retorna seis questões aleatórias sem gabarito. |
| `POST /api/diagnostics` | Valida as respostas e cria o mapa. |
| `GET /api/diagnostics` | Lista resultados, filtros e metadados de paginação. |
| `GET /api/diagnostics/:id` | Consulta um mapa salvo. |
| `PATCH /api/diagnostics/:id/recommendations/:recommendationId/progress` | Atualiza o progresso de uma recomendação. |

Para demonstrar rollback em desenvolvimento, marque **Simular falha na próxima gravação** no mapa e conclua uma recomendação. O progresso muda imediatamente e, após a resposta 503, volta ao estado anterior com um aviso acessível. O controle aparece somente no frontend de desenvolvimento; o backend só respeita `X-Demo-Failure: true` fora de produção e não grava a alteração nesse caso. O controle é consumido após uma tentativa.

Também é possível disparar a falha manualmente com `curl.exe` enquanto a API estiver em desenvolvimento. Substitua os IDs pelos valores de um diagnóstico e de uma recomendação existentes:

```bash
curl.exe -X PATCH "http://localhost:3000/api/diagnostics/DIAGNOSTIC_ID/recommendations/RECOMMENDATION_ID/progress" -H "Content-Type: application/json" -H "X-Demo-Failure: true" -d "{\"status\":\"completed\"}"
```

Em produção, o cabeçalho é ignorado e a alteração segue o fluxo normal.

## Organização do código

O frontend separa navegação, páginas por funcionalidade, componentes compartilhados e infraestrutura HTTP. As páginas coordenam os fluxos; componentes como `AppShell`, `StatusMessage`, `ProgressBar`, `QuestionStep`, filtros e cards cuidam da apresentação. O cliente HTTP centraliza URL base e erros. Schemas e DTOs ficam no pacote compartilhado.

```text
front/src/
  app/                         # composição e navegação
  components/                  # layout, estados e progresso reutilizáveis
  features/                    # início, diagnóstico, resultado e histórico
  infrastructure/http/         # integração HTTP
packages/shared/src/schemas/   # contratos e validação usados no cliente e API
back/src/diagnostics/          # domínio, aplicação, adaptadores JSON e controllers NestJS
back/data/questions.json       # catálogo pedagógico de 30 questões
back/data/diagnostics.json     # histórico criado em execução
e2e/                           # cenários Playwright
```

O histórico `back/data/diagnostics.json` é criado e atualizado pela API; reiniciar o servidor não apaga os registros. O arquivo é ignorado pelo Git para não versionar dados dos estudantes. O catálogo de perguntas é versionado em `back/data/questions.json`.

## Verificações

```bash
npm test
npm run typecheck
npm run lint
npm run build
npm run test:e2e
```

O manual para estudantes estÃ¡ em [`MANUAL.md`](MANUAL.md). A revisÃ£o final com resultados e itens ainda nÃ£o verificados estÃ¡ em [`docs/REVISAO-FINAL-RESULTADO.md`](docs/REVISAO-FINAL-RESULTADO.md).

O build compila primeiro os schemas compartilhados, depois frontend e backend. O Playwright inicia frontend e backend em processos próprios e usa uma pasta de dados temporária isolada.

Para gerar/atualizar as capturas do manual no PowerShell:

```powershell
$env:CAPTURE_MANUAL = "true"
npm run test:e2e
Remove-Item Env:CAPTURE_MANUAL
```

| Requisito | Evidência |
|---|---|
| TypeScript estrito | `front/tsconfig.app.json`, `back/tsconfig.json` e `packages/shared/tsconfig.json`. |
| Schema compartilhado | `packages/shared/src/schemas/diagnostic.schema.ts`, `DiagnosticPage` e `ZodValidationPipe`. |
| Sorteio e análise no servidor | `back/data/questions.json` e `back/src/diagnostics/application/diagnostics.service.ts`. |
| Persistência JSON | `back/data/diagnostics.json`, gerado pela API. |
| Filtros na URL e descarte de busca antiga | `front/src/features/history/HistoryPage.tsx`; requisições usam `AbortController`. |
| Fluxo E2E | `e2e/diagnostic.spec.ts`. |

## Uso de IA

Ferramenta: ChatGPT Codex, para auditoria do repositório, implementação incremental, revisão de tipagem e criação dos cenários Playwright. Uma sugestão inicial usava o pacote compartilhado como CommonJS; a saída foi ajustada para ES modules depois que a página ficou em branco no navegador.
