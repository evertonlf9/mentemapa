# Manual do MenteMapa

O MenteMapa ajuda você a observar como está resolvendo questões de frações e sugere atividades curtas para continuar praticando. O resultado é uma orientação inicial baseada nas respostas, não uma avaliação definitiva.

## Acessar

Peça à equipe responsável para iniciar o aplicativo com `npm run dev` na pasta do projeto. Quando os serviços estiverem ativos, abra <http://localhost:5173/>. É necessário que o frontend e a API estejam em execução.

## Fazer um diagnóstico

1. Na página inicial, informe como gostaria de ser chamado e escolha **Começar diagnóstico**.
2. Responda às seis questões. Para cada uma, selecione uma alternativa e indique como chegou à resposta.
3. Use **Próxima** para avançar. Se precisar corrigir uma resposta, volte à questão anterior; a resposta preenchida é mantida.
4. Na última questão, escolha **Ver meu mapa** para enviar suas respostas.
5. Se aparecer uma mensagem de falha ao salvar, permaneça na tela e tente enviar novamente.

O teclado também pode ser usado: Tab e Shift+Tab percorrem os controles, as setas mudam a alternativa selecionada no grupo de respostas e Enter ou Espaço ativa o controle focado. A opção **Navegar por títulos** pode ser ativada no cabeçalho para incluir títulos e blocos de texto na navegação por Tab; ela começa desligada.

## Entender o mapa

O mapa mostra o percentual e o número de acertos, as habilidades observadas e os pontos fortes ou aspectos que podem merecer prática. Leia esses dados como indícios desta atividade, não como rótulos permanentes sobre quem respondeu.

Em **Sua próxima atividade**, você pode marcar a recomendação como concluída. A tela atualiza o estado enquanto salva. Se o salvamento falhar, o estado anterior é restaurado e uma mensagem explica o problema.

## Consultar o histórico

Escolha **Meu histórico** no cabeçalho ou **Ver meus diagnósticos** na página inicial. Use o campo de busca e os filtros de desempenho e atividade recomendada. A busca aguarda uma pausa na digitação antes de consultar os resultados. Os filtros ficam na URL, podem ser compartilhados e acompanham os botões voltar e avançar do navegador.

Selecione **Ver mapa** em um item para abrir o resultado correspondente. A paginação fica abaixo da lista quando há mais de uma página.

## Problemas comuns

- **A página não abre:** confirme com a equipe que o frontend e o backend foram iniciados com `npm run dev` e que a instalação das dependências foi concluída.
- **O diagnóstico não inicia:** preencha o nome solicitado na página inicial.
- **Não consigo avançar:** escolha uma alternativa e informe o raciocínio solicitado. As mensagens aparecem junto ao campo que precisa de atenção.
- **Não foi possível salvar:** mantenha a página aberta e tente novamente. Se o problema continuar, informe à equipe responsável.
- **O histórico está vazio:** os diagnósticos aparecem depois que são concluídos e salvos pela API.

## Capturas da aplicação

As capturas abaixo foram geradas pelo Playwright usando nomes de demonstração.

### Início

![Página inicial do MenteMapa](docs/screenshots/01-inicio.png)

### Diagnóstico

![Questão do diagnóstico de frações](docs/screenshots/02-diagnostico.png)

### Histórico

![Histórico de diagnósticos](docs/screenshots/04-historico.png)

### Mapa de aprendizagem

![Mapa de aprendizagem](docs/screenshots/03-mapa-aprendizagem.png)

### Falha simulada e recuperação

![Rollback do progresso com mensagem acessível](docs/screenshots/05-rollback-notificacao.png)
