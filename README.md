# MenteMapa

> **Status do documento:** especificação inicial do MVP. Este README descreve o que será construído e como cada requisito do desafio deverá ser demonstrado. Ele não afirma que funcionalidades, testes ou deploys já foram implementados.

O **MenteMapa** é um protótipo educacional que busca identificar possíveis dificuldades de aprendizagem a partir das respostas e dos padrões de raciocínio apresentados pelo estudante. Em vez de mostrar somente uma nota ou a quantidade de acertos, a aplicação procura relacionar erros recorrentes a habilidades específicas e sugerir atividades para trabalhar essas dificuldades.

## 1. Problema que a ideia pretende resolver

Em atividades escolares, dois estudantes podem errar a mesma questão por motivos diferentes. Um pode não compreender o conceito; outro pode compreender a ideia, mas cometer um erro durante o cálculo; um terceiro pode ter dificuldade para interpretar o enunciado.

Quando o resultado apresentado informa apenas acertos e erros, essas diferenças podem passar despercebidas. Isso dificulta a escolha de uma atividade de reforço adequada.

O MenteMapa propõe um fluxo curto de diagnóstico educacional que considera tanto a resposta quanto a explicação escolhida pelo estudante. A partir dessas evidências, o sistema apresenta hipóteses de dificuldades e recomenda próximos passos de aprendizagem.

**Limite importante:** o MenteMapa não realiza diagnóstico clínico, não rotula estudantes e não determina um estilo fixo de aprendizagem. As conclusões são hipóteses pedagógicas simples, limitadas às respostas coletadas no exercício.

## 2. O que será construído neste MVP

O MVP será uma aplicação web full stack, com frontend em React + TypeScript e backend em Node.js + TypeScript. O escopo será intencionalmente pequeno: um único conteúdo escolar — **Matemática: frações** — e um fluxo de diagnóstico que possa ser concluído e demonstrado de ponta a ponta.

### Funcionalidade principal: diagnóstico de frações

1. O estudante acessa a página inicial e entende, em linguagem simples, o objetivo da atividade.
2. Inicia um diagnóstico com seis questões sobre frações.
3. Responde às questões e, quando solicitado, informa como pensou para chegar à resposta.
4. O frontend envia as respostas à API.
5. O backend aplica regras determinísticas para agrupar evidências por habilidade e produzir um resultado.
6. O estudante visualiza pontos de domínio, possíveis dificuldades e uma atividade recomendada.

O sistema não usará LLM ou serviço externo de IA para gerar o resultado. A análise será feita por regras explícitas e testáveis, adequadas ao tamanho do MVP.

### Páginas e áreas previstas

| Área | Objetivo |
|---|---|
| Início | Explicar a proposta e permitir iniciar o diagnóstico. |
| Diagnóstico | Apresentar as seis questões, alternativas, campo de raciocínio e progresso. |
| Mapa de aprendizagem | Exibir evidências observadas, habilidades e recomendação. |
| Atividades | Listar atividades de aprendizagem, com filtros refletidos na URL. |

A listagem de atividades também permitirá marcar uma atividade como concluída. Essa alteração será otimista: a interface atualizará imediatamente, confirmará com a API e, em caso de falha, restaurará o estado anterior e exibirá uma notificação.

## 3. O que ficará para depois

Para manter o núcleo pequeno e concluível dentro do prazo, não fazem parte deste MVP:

- Cadastro, login, perfis e permissões de estudantes, professores ou responsáveis.
- Painel de professor, turma ou escola.
- Banco de dados persistente e integração com serviços externos.
- Outras disciplinas, assuntos e níveis escolares além do diagnóstico inicial de frações.
- Integração com LLM, chatbot, RAG ou geração automática de conteúdo.
- Histórico longitudinal, comparação entre estudantes e relatórios avançados.
- Aplicativos nativos para Android ou iOS.
- Pagamentos, planos ou funcionalidades comerciais.

O backend utilizará armazenamento em memória para reduzir a complexidade operacional. Portanto, os dados de demonstração poderão ser reinicializados quando o servidor for reiniciado. Essa limitação deverá ser informada ao usuário e no manual.

## 4. Tecnologias e decisões importantes

| Camada | Tecnologia / decisão | Motivo |
|---|---|---|
| Frontend | React + TypeScript + Vite | Interface tipada e desenvolvimento simples. |
| Navegação | React Router | Rotas e filtros integrados ao histórico do navegador. |
| Backend | Node.js + TypeScript + Express | API pequena e explícita. |
| Validação | Zod em pacote compartilhado | O formulário e a API utilizam o mesmo schema e as mesmas mensagens. |
| Testes unitários | Vitest | Testar regras, validação e comportamento assíncrono. |
| Teste ponta a ponta | Playwright | Demonstrar o fluxo completo no navegador. |
| Execução local | npm workspaces + script na raiz | Iniciar frontend e backend com um comando. |
| Persistência do MVP | Memória do processo no servidor | Evitar introduzir banco de dados no escopo reduzido. |

### Organização prevista do repositório

A estrutura abaixo é a organização planejada. Os caminhos definitivos poderão ser ajustados durante a implementação, desde que a tabela de comprovação deste README seja atualizada junto com o código.

```text
mentemapa/
├── apps/
│   ├── web/                    # React + TypeScript
│   │   └── src/
│   │       ├── app/
│   │       ├── components/
│   │       ├── pages/
│   │       ├── features/
│   │       │   ├── diagnostic/
│   │       │   └── activities/
│   │       └── services/
│   └── api/                    # Node.js + TypeScript
│       └── src/
│           ├── routes/
│           ├── services/
│           ├── repositories/
│           └── server.ts
├── packages/
│   └── shared/                 # Schemas Zod, tipos e contratos
│       └── src/
│           ├── schemas/
│           └── types/
├── tests/
│   └── e2e/                    # Cenários Playwright
├── MANUAL.md                  # Manual de uso para não programadores
├── README.md
├── package.json
└── tsconfig.base.json
```

### Decisões de implementação

- **Análise explicável:** cada regra de análise deverá ser compreensível e coberta por teste. O resultado deve apontar as evidências que levaram à recomendação.
- **Contrato compartilhado:** os schemas e mensagens de validação ficarão em `packages/shared`, importados pelo formulário e pela API. Não serão mantidas duas implementações independentes das mesmas regras.
- **Sem `any` explícito e sem `@ts-ignore`:** o TypeScript será configurado em modo estrito para cliente, servidor e pacote compartilhado.
- **Falha controlada somente em desenvolvimento:** a simulação de falha da atualização otimista deverá estar desabilitada em produção.
- **Sem prometer persistência:** como o armazenamento será em memória, o README e o manual explicarão que reiniciar o backend limpa os dados de demonstração.

## 5. Como iniciar o projeto

> Os comandos abaixo descrevem a interface de execução planejada. Eles passarão a funcionar quando a estrutura e os scripts correspondentes forem implementados.

### Pré-requisitos

- Node.js 20 ou superior.
- npm compatível com a versão do Node.js instalada.

### Instalação

Na raiz do repositório:

```bash
npm install
```

### Iniciar frontend e backend juntos

```bash
npm run dev
```

A intenção é que esse único comando inicie os dois serviços em paralelo:

- Frontend: `http://localhost:5173`
- API: `http://localhost:3001`

As portas e os endereços definitivos deverão ser confirmados na implementação. Se forem alterados, este README deverá ser atualizado.

### Comandos de qualidade previstos

```bash
# Verificar tipos do projeto
npm run typecheck

# Executar testes unitários e de integração
npm test

# Executar o teste ponta a ponta
npm run test:e2e

# Executar as verificações previstas para a entrega
npm run check
```

O teste Playwright deverá conseguir iniciar os serviços necessários por meio da configuração `webServer`, para que o cenário E2E não dependa de iniciar manualmente cada aplicação em terminais separados. A primeira instalação dos navegadores do Playwright poderá exigir:

```bash
npx playwright install
```

## 6. Requisitos obrigatórios e onde serão demonstrados

Esta tabela é o mapa de rastreabilidade do desafio. Os caminhos são os locais planejados para implementação e os testes deverão ser adicionados durante o desenvolvimento. **Não representam comprovação de que os itens já estejam prontos.** Após implementar, atualizar os caminhos e registrar os comandos/resultados reais.

| Ponto principal do desafio | Como será atendido | Onde deverá ser demonstrado / comprovado |
|---|---|---|
| 1. TypeScript estrito no cliente e servidor, sem `any` ou `@ts-ignore` | `strict: true` na configuração base e checagem de tipos em todos os workspaces. | `tsconfig.base.json`, `apps/web/tsconfig.json`, `apps/api/tsconfig.json`, `packages/shared/tsconfig.json`; comando `npm run typecheck`. |
| 2. Mesmo schema de validação no formulário e na API | Schemas Zod compartilhados. O cliente apresenta a mensagem do schema; a API rejeita o mesmo dado com a mesma mensagem. | `packages/shared/src/schemas/`; formulário em `apps/web`; rota em `apps/api`; testes de contrato em `packages/shared` e/ou `apps/api`. |
| 3. Atualização otimista, rollback e notificação em falha | Ao marcar uma atividade como concluída, a UI muda antes da resposta. Se a API falhar, o estado anterior é restaurado e uma notificação acessível é exibida. | Feature de atividades no frontend; endpoint de atualização na API; teste de sucesso e teste de rollback. Método de falha documentado na seção 7. |
| 4. Listagem e filtros na URL; link compartilhável e botão voltar | Filtros de habilidade e status serão serializados em query parameters. O estado inicial será lido da URL e cada alteração relevante atualizará o histórico de navegação. | Página `ActivitiesPage`, integração com `useSearchParams` do React Router e teste de navegação/URL. |
| 5. Descartar respostas antigas em busca/filtro | Cada nova consulta invalida a anterior por `AbortController` ou identificador sequencial. Somente a resposta da consulta mais recente poderá atualizar a tela. | Hook/serviço de busca de atividades e teste com respostas intencionalmente fora de ordem. |
| 6. Estados de carregamento, erro e vazio | Toda view que busca dados apresentará estados explícitos de carregamento, falha recuperável e ausência de resultados. | Componentes de estado das páginas de diagnóstico/atividades e testes de cada cenário. |
| 7. Fluxo principal por teclado, foco visível e rótulos | Todos os campos terão labels associados; botões e alternativas serão alcançáveis por teclado; foco terá indicador visual; mensagens serão anunciadas quando apropriado. | Componentes do formulário e da navegação; checklist de acessibilidade e teste manual documentado no `MANUAL.md`. |
| 8. Teste E2E do fluxo principal e execução simples | Playwright percorrerá início → diagnóstico → resultado → atividades → atualização de status. `npm run dev` iniciará os serviços juntos e `npm run test:e2e` iniciará os serviços de teste automaticamente. | `tests/e2e/`, `playwright.config.ts`, scripts do `package.json` e execução `npm run test:e2e`. |

## 7. Como demonstrar a falha e o rollback da atualização otimista

O cenário principal de atualização otimista será marcar uma atividade recomendada como concluída.

**Fluxo esperado em caso de sucesso:**

1. O estudante aciona “Marcar como concluída”.
2. A interface altera o status imediatamente.
3. O frontend envia a atualização para a API.
4. A API confirma e a interface mantém o novo status.

**Fluxo esperado em caso de falha:**

1. O estudante ativa o modo de simulação de falha, disponível somente no ambiente de desenvolvimento.
2. Aciona “Marcar como concluída”.
3. A interface altera o status imediatamente.
4. A API responde com erro simulado.
5. O frontend restaura o status anterior e apresenta uma notificação informando que não foi possível salvar a alteração.

O método concreto de ativação será implementado e documentado junto ao código. Uma opção prevista é um controle de demonstração visível somente em desenvolvimento que faça a próxima atualização falhar. O mecanismo deverá ser coberto por teste e não poderá ser ativado em produção.

## 8. Listagem, filtros e busca com proteção contra respostas fora de ordem

A página de atividades deverá permitir filtrar pelo menos por:

- **Habilidade:** por exemplo, compreensão de frações, comparação de frações ou interpretação de problemas.
- **Status:** pendente ou concluída.

Exemplo ilustrativo de URL compartilhável:

```text
/atividades?habilidade=comparacao-fracoes&status=pendente
```

Ao abrir esse endereço em outra aba ou compartilhá-lo, os mesmos filtros deverão ser aplicados. O botão voltar do navegador deverá restaurar o filtro anterior.

A busca/filtro também terá proteção contra respostas fora de ordem. O teste deverá simular, por exemplo, a consulta A iniciada primeiro e a consulta B iniciada depois, mas respondida antes de A. Mesmo que A termine por último, seus dados não poderão substituir o resultado mais recente de B.

## 9. Estados de interface e acessibilidade

As páginas que dependem de chamadas à API deverão prever:

- **Carregamento:** indicação visual enquanto os dados são solicitados.
- **Erro:** explicação simples, sem expor detalhes internos, e ação para tentar novamente quando aplicável.
- **Vazio:** mensagem informando que não há atividades ou resultados para os filtros escolhidos, com opção para limpar os filtros.
- **Sucesso:** conteúdo solicitado apresentado com hierarquia visual clara.

O fluxo principal deverá ser utilizável sem mouse. A implementação deverá incluir foco visível, ordem de tabulação coerente, rótulos associados aos campos, textos compreensíveis para leitores de tela e mensagens de retorno acessíveis. A validação visual deverá complementar, e não substituir, os testes automatizados.

## 10. Testes previstos

A suíte de testes deverá cobrir, no mínimo:

1. **Regras de análise:** respostas de exemplo produzem as habilidades e recomendações esperadas.
2. **Validação compartilhada:** o mesmo dado inválido gera a mesma mensagem no formulário e na API.
3. **Atualização otimista:** sucesso mantém o novo status; falha reverte o status e exibe notificação.
4. **Filtros e histórico:** filtros atualizam a URL, a URL compartilhada restaura o estado e o botão voltar funciona.
5. **Respostas fora de ordem:** resultado antigo não substitui resultado de consulta mais recente.
6. **Estados de view:** carregamento, erro e vazio são apresentados corretamente.
7. **Fluxo por teclado:** navegação, preenchimento, envio e ações principais podem ser realizados sem mouse.
8. **E2E:** um estudante completa o diagnóstico, visualiza o mapa de aprendizagem, abre as atividades e marca uma recomendação como concluída.

Os testes deverão ser executáveis por comandos documentados. Não serão registrados resultados como aprovados antes de sua execução real.

## 11. Manual do usuário

Será criado um arquivo `MANUAL.md`, destinado a pessoas que não programam. Ele deverá conter somente instruções correspondentes ao comportamento efetivamente implementado.

O manual deverá explicar:

1. O propósito do MenteMapa e o que o resultado representa.
2. Como acessar a aplicação durante a demonstração.
3. Como iniciar e responder ao diagnóstico de frações.
4. Como interpretar o Mapa de Aprendizagem e a recomendação.
5. Como acessar a listagem, aplicar filtros e compartilhar o link.
6. Como marcar uma atividade como concluída.
7. O que fazer quando uma atualização falhar e como reconhecer a notificação.
8. Erros comuns e formas de resolvê-los.

O documento deverá incluir capturas de tela **do aplicativo realmente executando**, feitas depois da implementação. Não serão usadas imagens conceituais ou mockups como se fossem telas funcionais. A seção de simulação de falha deverá explicar o controle real disponível na interface de desenvolvimento, depois que ele existir.

## 12. Uso de IA

Ferramenta utilizada: **ChatGPT (OpenAI)**.

Finalidade de uso durante o planejamento:

- Refinar a proposta do MenteMapa e delimitar o MVP.
- Transformar os requisitos do desafio em etapas de implementação e critérios de aceite.
- Discutir alternativas de arquitetura para React, Node.js, TypeScript e validação compartilhada.
- Elaborar e revisar documentação, casos de teste e roteiro de apresentação.

**Exemplo de sugestão revisada:** uma primeira proposta de escopo considerava um MVP apenas com frontend React e regras locais. Ao confrontar essa proposta com o enunciado do desafio, ela foi corrigida para uma aplicação full stack com API Node.js + TypeScript, schema compartilhado entre cliente e servidor, atualização otimista com rollback, filtros na URL e teste E2E. A versão frontend-only não atende aos requisitos obrigatórios e, por isso, foi descartada.

A IA foi utilizada como apoio de planejamento e revisão. As decisões finais, a implementação, a execução dos testes e a capacidade de explicar o código deverão ser verificadas pelo responsável pelo projeto. Este README deverá ser atualizado para refletir as ferramentas e os usos que realmente ocorrerem durante o desenvolvimento; não se deve declarar teste ou funcionalidade que não tenha sido executado ou implementado.

## 13. Histórico de desenvolvimento e commits

O repositório deverá manter commits pequenos e reais, representando o progresso do trabalho. Não será criado um único commit final para simular histórico.

Sugestão de sequência — os commits só deverão ser feitos depois que cada etapa estiver implementada e verificada:

```text
chore: inicializa monorepo e configuração TypeScript estrita
feat(shared): adiciona schemas e contratos compartilhados
feat(api): implementa endpoints de diagnóstico e atividades
feat(diagnostic): implementa fluxo de questões e resultado
feat(activities): adiciona listagem e filtros pela URL
feat(activities): implementa atualização otimista com rollback
fix(search): descarta respostas antigas de filtros anteriores
test: cobre validação, concorrência e atualização otimista
test(e2e): cobre fluxo principal com Playwright
docs: adiciona manual, capturas reais e documentação final
```

Os títulos acima são exemplos. Cada commit deve corresponder ao conteúdo realmente alterado e testado.

## 14. Preparação para a defesa ao vivo

A demonstração deverá seguir a ordem do `MANUAL.md`, sem vídeo pré-gravado:

1. Explicar o problema e a proposta do MenteMapa.
2. Executar o diagnóstico e explicar como as respostas são interpretadas.
3. Mostrar o resultado e a recomendação.
4. Abrir a listagem de atividades, alterar filtros e demonstrar o link/voltar.
5. Marcar uma atividade como concluída e demonstrar o cenário de falha com rollback.
6. Mostrar os testes e localizar no código a implementação dos requisitos obrigatórios.

Também será necessário praticar uma alteração pequena ao vivo, por exemplo adicionar um filtro ou uma regra de recomendação, explicando quais arquivos serão alterados e como a mudança será testada.

## 15. Checklist de entrega

- [ ] Frontend React + TypeScript implementado.
- [ ] Backend Node.js + TypeScript implementado.
- [ ] TypeScript estrito em todos os pacotes, sem `any` explícito e sem `@ts-ignore`.
- [ ] Schema de validação compartilhado entre formulário e API.
- [ ] Teste que compara a mensagem de validação do cliente e do servidor.
- [ ] Atualização otimista com rollback e notificação.
- [ ] Método de simular falha documentado e restrito ao desenvolvimento.
- [ ] Listagem com filtros persistidos na URL e navegação voltar/avançar funcional.
- [ ] Teste de respostas fora de ordem.
- [ ] Estados de carregamento, erro e vazio nas views que buscam dados.
- [ ] Fluxo principal utilizável somente por teclado, com foco visível e labels.
- [ ] Teste E2E Playwright do fluxo principal.
- [ ] Um comando para iniciar frontend e backend.
- [ ] Histórico real de commits com progresso incremental.
- [ ] README atualizado com comandos e caminhos reais.
- [ ] `MANUAL.md` com capturas de tela reais e instruções fiéis ao aplicativo.
- [ ] Seção “Uso de IA” revisada para refletir o uso efetivo.
- [ ] Demonstração praticada para a defesa ao vivo.

---

**Princípio de entrega:** priorizar um fluxo pequeno, completo, testável e explicável. É melhor entregar o diagnóstico de frações com análise e recomendação coerentes, acompanhado dos requisitos técnicos comprovados, do que iniciar várias funcionalidades e deixar o núcleo incompleto.
