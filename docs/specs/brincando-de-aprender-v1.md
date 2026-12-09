# Spec: Brincando de Aprender (V1)

Estado: proposta, aguardando aprovação do Samuel no primeiro PR.

## Problema

Professores e famílias querem jogos curtos de leitura, matemática e ciências que funcionem no navegador de um laboratório escolar (por exemplo, computadores com Zorin OS Education), sem cadastro nem internet obrigatória. A Trilha PISA já existe como artefato, mas é um jogo solto: não guarda o progresso de cada aluno e a voz que lê as perguntas soa robótica e difícil de entender, principalmente no Linux, onde o navegador costuma cair numa voz do eSpeak.

## Solução

Uma coleção de jogos didáticos que abre num único `index.html`. Na tela inicial a criança escolhe um jogo. Há dois modos:

- **Modo casa:** um jogador, sem configuração.
- **Modo escolar:** o professor cadastra a turma e os alunos, escolhe quais jogos ficam liberados e protege essas opções com um PIN. Cada aluno toca no próprio nome antes de jogar, e o painel do professor mostra os resultados por aluno e exporta um CSV.

Todo texto lido em voz alta passa por um narrador novo que escolhe a melhor voz pt-BR disponível, prepara o texto para a fala (horas, dinheiro, frações, porcentagem, sinais) e fala frase a frase, com velocidade ajustável.

A V1 traz três jogos: a Trilha PISA (portada do artefato), um jogo original de sílabas (Monte a Palavra, mecânica parecida com atividades do GCompris) e um jogo de cálculo rápido (Bolhas de Contas, mecânica parecida com o TuxMath), todos com nome e arte próprios.

## Histórias de usuário

1. Como criança, quero escolher um jogo numa tela com ícones grandes, para começar sem ajuda.
2. Como criança, quero ouvir a pergunta e as alternativas numa voz clara, para jogar mesmo lendo devagar.
3. Como criança, quero que a voz diga "14 horas e 20 minutos" em vez de "quatorze agá vinte", para entender o que está escrito.
4. Como criança, quero que a voz leia as alternativas numeradas ("opção 1, opção 2"), para saber qual botão tocar.
5. Como criança, quero perguntas que ficam mais difíceis quando acerto e mais fáceis quando erro, para não desanimar.
6. Como criança, quero ver uma explicação depois de responder, para aprender com o erro.
7. Como criança, quero montar palavras tocando nas sílabas, ouvindo cada sílaba, para treinar a leitura.
7b. Como criança, quero resolver contas antes que as bolhas escapem, usando o teclado ou botões na tela, para treinar cálculo rápido.
8. Como professor, quero ligar o modo escolar e cadastrar minha turma, para acompanhar cada aluno.
9. Como professor, quero proteger as configurações com um PIN, para que os alunos não mudem nada.
10. Como professor, quero escolher quais jogos aparecem para a turma, para alinhar ao conteúdo da aula.
11. Como aluno, quero tocar no meu nome antes de jogar, para que meus resultados fiquem guardados para mim.
12. Como professor, quero ver acertos por aluno e por jogo, e exportar um CSV, para levar para a planilha da escola.
13. Como professor ou família, quero escolher a voz e a velocidade e testar antes, para achar a que a turma entende melhor.
14. Como professor num computador só com voz robótica, quero uma dica de como instalar uma voz melhor, para resolver o problema.
15. Como usuário sem síntese de voz no navegador, quero que o jogo funcione normalmente sem o botão de ouvir quebrar nada.
16. Como professor, quero que um nome de aluno com caracteres estranhos não quebre a tela nem a planilha exportada.

## Decisões de implementação

- **Página estática, sem build.** HTML, CSS e JavaScript puro, em scripts clássicos (não módulos ES), para abrir com dois cliques via `file://` num laboratório sem servidor. Ver decisão 0001.
- **Módulos de lógica puros**, sem DOM, cada um exportável no Node para teste: narrador (preparação de texto, divisão em trechos, escolha de voz, fila de fala), adaptação de nível, estado da escola (turma, alunos, PIN, resultados, CSV) lógica do Monte a Palavra e das Bolhas de Contas.
- **Interface** fina por cima, renderizando com `innerHTML` e escape de todo texto, e com delegação de eventos por `data-acao` (sem `onclick` montado com texto de usuário).
- **Persistência** no `localStorage` do navegador, numa chave versionada. Cada computador guarda seus próprios dados.
- **Jogos plugáveis:** cada jogo se registra com `id`, nome, ícone, descrição e uma função `iniciar(contexto)`. O contexto entrega o narrador, a função de registrar resultado e a função de voltar ao menu.
- **Voz:** Web Speech API, com pontuação de vozes (pt-BR natural/online > pt-BR local de qualidade > pt-BR qualquer > pt-PT; eSpeak penalizado). Ver decisão 0002.

## Stack e comandos

- Navegadores atuais (Chrome, Edge, Firefox, Safari). Sem dependências de produção.
- Node 20+ só para testes: `npm test` (executa `node --test tests/`).
- Rodar: abrir `index.html` no navegador, ou `npx serve .`.

## Testes

- **Unidade (Node, `node:test`)** nos módulos puros: preparação de texto para fala (tabela de casos), divisão em trechos, ranking de vozes com listas de vozes reais de Chrome, Edge, Firefox/Linux e Safari, fila do narrador com um sintetizador falso, adaptação de nível, estado da escola (PIN, alunos, resultados, CSV) lógica do Monte a Palavra e das Bolhas de Contas.
- **Integridade dos bancos de questões:** toda questão tem 3 alternativas, resposta válida e explicação.
- **Ponta a ponta manual guiada** no Chrome headless com captura de tela: menu, Trilha PISA completa, modo escolar com aluno, painel e CSV.
- CI no GitHub Actions roda `npm test`.

## Segurança

- Ativos: nomes dos alunos e resultados, guardados só no navegador local.
- Entradas não confiáveis: nomes de alunos e turma digitados pelo professor e o conteúdo do `localStorage` (pode estar corrompido).
- O PIN não é segurança de verdade: impede que a criança mexa por acidente. Fica guardado como hash simples, e a spec deixa isso claro no README.
- Testes adversariais: nome com `<img onerror>` não vira HTML; nome que começa com `=`, `+`, `-` ou `@` sai escapado no CSV (injeção de fórmula); `localStorage` com JSON inválido volta ao estado padrão sem travar.
- Nenhum dado sai do computador. Vozes "online" do navegador enviam o texto da pergunta ao provedor da voz (Google ou Microsoft); só o texto das questões é falado, nunca o nome do aluno.

## Decisões e pesquisa

- [0001: página estática sem build](../decisoes/0001-pagina-estatica-sem-build.md)
- [0002: narrador com voz escolhida por pontuação](../decisoes/0002-narrador-de-voz.md)
- [Pesquisa: jogos educativos do Zorin OS](../pesquisa/2026-12-09-jogos-zorin-os.md)

## Fronteiras

- Sempre: escapar texto de usuário, manter os testes passando, falar só o texto do jogo.
- Perguntar antes: adicionar dependência, mandar dados para fora do navegador, mudar a licença.
- Nunca: copiar arte, nomes ou fases de jogos de terceiros; falar o nome do aluno com voz online.

## Critérios de sucesso

1. `index.html` abre via `file://` e via servidor, sem erro no console.
2. A Trilha PISA tem as mesmas 18 questões e a mesma regra de nível do artefato.
3. Com uma voz pt-BR natural disponível, ela é escolhida sem o usuário mexer.
4. "R$ 50", "14h20", "1/4", "20%" e "4 × 6 = 24" são falados por extenso.
5. No modo escolar, o resultado de uma partida aparece no painel para o aluno certo e no CSV.
6. Sem PIN correto, não se entra nas configurações do modo escolar.
7. `npm test` passa no CI.

## Fora de escopo

- Sincronizar dados entre computadores ou com servidor: pede backend e trata de dados de menores.
- Contas e login de alunos: o modo escolar local resolve a V1.
- Voz gravada ou TTS em nuvem pago: custo e privacidade; avaliar se a voz do navegador não bastar.
- Mais jogos (memória, ciências, frações): entram fatia por fatia depois do primeiro PR.
- Empacotar para a loja do Zorin/Flatpak: depois que os jogos estabilizarem. (A instalação como PWA entrou na fatia 2, ver decisão 0003.)

## Perguntas em aberto

- Licença do projeto: a V1 usa MIT. Se o Samuel preferir GPL ou outra, troca-se antes de publicar.
- Faixa etária alvo: a V1 mira 8 a 12 anos, como a Trilha PISA.
