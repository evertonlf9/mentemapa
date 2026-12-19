# MenteMapa

O MenteMapa é um MVP educacional para ajudar estudantes a refletir sobre como estão aprendendo frações. Em vez de mostrar apenas uma nota, o sistema relaciona as respostas a habilidades observadas e sugere atividades curtas para praticar. O resultado é uma orientação inicial, não um diagnóstico clínico nem uma avaliação definitiva.

## O que este MVP inclui

- Página inicial para iniciar sem criar uma conta.
- Diagnóstico de seis questões de Matemática — Frações, com resposta e raciocínio.
- Sorteio de duas questões por habilidade a partir de um catálogo de 30 questões.
- Mapa com acertos, habilidades, evidências, pontos fortes e recomendações calculados pelo backend.
- Histórico pesquisável, filtrável e paginado; os filtros ficam na URL e podem ser compartilhados.
- Atualização otimista do progresso da recomendação, com rollback e aviso se a API falhar.
- Navegação por teclado, rótulos acessíveis e modo opcional para percorrer títulos durante a leitura.

## Instalar Node.js e npm

O projeto requer Node.js 22 ou superior. O npm é instalado junto com o Node.js; não é necessário instalá-lo separadamente.

### Windows

1. Abra a página oficial de [downloads do Node.js](https://nodejs.org/en/download/).
2. Baixe a versão **LTS** para Windows usando o instalador `.msi`.
3. Execute o instalador e aceite as opções padrão.
4. Feche e abra novamente o PowerShell ou Terminal.
5. Confira as instalações:

```powershell
node --version
npm --version
```

### macOS e Linux

O `nvm` permite instalar e alternar versões do Node.js por usuário. No Terminal, instale o `nvm` seguindo o [guia oficial do projeto](https://github.com/nvm-sh/nvm#installing-and-updating). Em bash ou zsh, o instalador é:

```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.42.0/install.sh | bash
```

Feche e abra o Terminal e, na pasta do projeto ou em qualquer pasta, instale e selecione o Node.js 22:

```bash
nvm install 22
nvm use 22
node --version
npm --version
```

No Windows, use o instalador `.msi` da página oficial do Node.js. O `nvm-sh` é destinado a macOS/Linux e também funciona no WSL.

## Baixar e instalar o projeto

Instale o [Git](https://git-scm.com/downloads) caso ainda não esteja disponível. Depois, clone o repositório e instale as dependências na pasta criada:

```bash
git clone https://github.com/evertonlf9/mentemapa.git
cd mentemapa
npm install
```

## Iniciar o projeto

Na raiz do projeto, execute:

```bash
npm run dev
```

Esse comando compila os contratos compartilhados e inicia o frontend e a API juntos. Acesse:

- **Aplicação:** http://localhost:5173/
- **API:** http://localhost:3000/api/health

A resposta esperada da API é `{"status":"ok"}`. Para encerrar os dois serviços, pressione `Ctrl+C` no terminal que está executando o comando.

## Executar testes e verificações

Execute os comandos a partir da raiz do projeto:

```bash
npm test
npm run test:e2e
npm run typecheck
npm run lint
npm run build
```

`npm test` roda os testes unitários e de integração do backend e os testes do frontend. `npm run test:e2e` roda os cenários Playwright em Chromium e inicia seus próprios serviços com uma pasta de dados temporária. Se necessário, instale o navegador uma vez com:

```bash
npx playwright install chromium
```

Antes de rodar `npm run test:e2e`, encerre a aplicação iniciada com `npm run dev`; os dois comandos usam as portas 3000 e 5173. O Playwright não reutiliza servidores existentes para manter os dados de teste isolados.

## O que fica para depois

- Contas e perfis de estudantes ou professores.
- Migração da persistência JSON para um banco de dados gerenciado.
- Novos temas e ampliação do currículo de Matemática.
- Painel para acompanhamento de turmas e evolução ao longo do tempo.
- Recomendações adaptativas com mais atividades pedagógicas revisadas.

## Decisões importantes do MVP

- React, TypeScript e NestJS ficam no mesmo repositório, com schemas Zod compartilhados para validar os dados no formulário e na API.
- O backend sorteia questões, valida respostas e calcula o resultado; o navegador não define a análise pedagógica.
- Arquivos JSON em `back/data/` fornecem registros fictícios de demonstração para o histórico e permitem persistência local durante o desenvolvimento. Os testes Playwright usam um diretório temporário isolado.
- Não há login nem dependência de serviço externo de IA para o fluxo principal.
- O cabeçalho `X-Demo-Failure: true` aciona uma falha simulada de atualização somente fora de produção. A tela de resultado também oferece um controle de demonstração visível no ambiente de desenvolvimento.

Para demonstrar rollback, abra um resultado em desenvolvimento, marque **Simular falha na próxima gravação** e altere o estado de uma recomendação. A interface muda imediatamente; quando o servidor responde com falha, o estado anterior é restaurado e uma mensagem é exibida. O controle é consumido após uma tentativa.

## Rotas e API

| Rota | Função |
|---|---|
| `/` | Informa o nome e inicia o diagnóstico. |
| `/diagnostico` | Responde seis questões, uma por vez. |
| `/resultado/:diagnosticId` | Exibe o mapa retornado pela API. |
| `/diagnosticos` | Pesquisa, filtra e pagina o histórico. |

| Método e rota | Uso |
|---|---|
| `GET /api/health` | Verifica se a API está ativa. |
| `GET /api/questions?topic=fractions` | Retorna seis questões sem gabarito. |
| `POST /api/diagnostics` | Valida as respostas e cria o mapa. |
| `GET /api/diagnostics` | Lista resultados, filtros e metadados de paginação. |
| `GET /api/diagnostics/:id` | Consulta um mapa salvo. |
| `PATCH /api/diagnostics/:id/recommendations/:recommendationId/progress` | Atualiza o progresso de uma recomendação. |

## Ponto principal → onde é demonstrado

| Ponto principal | Onde é demonstrado |
|---|---|
| TypeScript estrito, sem `any` explícito ou diretivas de supressão | `front/tsconfig.app.json`, `back/tsconfig.json`, `packages/shared/tsconfig.json`; `npm run typecheck` |
| Validação compartilhada e mensagem igual na API | `packages/shared/src/schemas/diagnostic.schema.ts`; `front/src/features/diagnostic/DiagnosticPage.tsx`; `back/src/diagnostics/presentation/zod-validation.pipe.ts`; `back/test/diagnostics.e2e-spec.ts` |
| Atualização otimista, rollback e falha demonstrável | `front/src/features/results/hooks/useDiagnosticResult.ts`; `e2e/optimistic-update.spec.ts`; controles e instruções nesta página |
| Filtros na URL, compartilhamento e voltar/avançar | `front/src/features/history/HistoryPage.tsx`; `e2e/history-filters.spec.ts` |
| Descarte de resposta antiga e teste fora de ordem | `front/src/features/history/hooks/useDiagnosticHistory.ts`; `e2e/diagnostic.spec.ts` |
| Estados de carregamento, erro e vazio | `front/src/features/diagnostic/DiagnosticPage.tsx`, `front/src/features/history/HistoryPage.tsx`, `front/src/features/results/ResultPage.tsx` e testes das páginas |
| Jornada por teclado, foco visível e nomes acessíveis | `front/src/components/layout/AppShell.tsx`; `e2e/keyboard-navigation.spec.ts` |
| Um comando para iniciar a aplicação e um para E2E | `npm run dev`; `npm run test:e2e`; `scripts/dev.mjs`; `playwright.config.ts` |
| Histórico de desenvolvimento | [Repositório no GitHub](https://github.com/evertonlf9/mentemapa) e `git log --oneline` |

## Estrutura do código

```text
front/src/
  app/                         # composição e navegação
  components/                  # layout, estados e componentes reutilizáveis
  features/                    # início, diagnóstico, resultado e histórico
  infrastructure/http/         # integração HTTP
packages/shared/src/schemas/   # contratos e validação usados no cliente e API
back/src/diagnostics/          # domínio, aplicação, adaptadores JSON e controllers NestJS
back/data/                     # catálogo e dados JSON fictícios de demonstração
scripts/                       # inicialização local e serviços Playwright
e2e/                           # cenários Playwright
```

O manual para estudantes está em [`MANUAL.md`](MANUAL.md). As capturas usadas no manual ficam em `docs/screenshots/`.

## Uso de IA

Ferramenta: ChatGPT Codex, para auditoria do repositório, implementação incremental, revisão de tipagem e criação dos cenários Playwright. Uma sugestão inicial usava o pacote compartilhado como CommonJS; a saída foi ajustada para ES modules depois que a página ficou em branco no navegador.