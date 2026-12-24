# Brincando de Aprender

Coleção de jogos didáticos para o navegador, pensada para laboratórios escolares (inclusive computadores com Zorin OS Education) e para jogar em casa. Não precisa de instalação, cadastro nem internet.

## Jogos

| Jogo | O que treina |
| --- | --- |
| 🦉 **Trilha PISA** | Leitura, matemática e ciências, com perguntas que sobem ou descem de nível conforme a criança acerta ou erra. Cada resposta leva a coruja um passo adiante, até o troféu. |
| 🧩 **Monte a Palavra** | Leitura por sílabas: a criança toca nas sílabas, ou as arrasta, na ordem certa para formar a palavra da figura. Depois de dois erros seguidos, a sílaba certa fica destacada. São 30 palavras. |
| 🫧 **Bolhas de Contas** | Cálculo rápido: as contas sobem em bolhas e a criança digita o resultado antes que escapem. Acertos seguidos multiplicam os pontos, a bolha de gelo deixa tudo devagar e a de coração devolve uma vida. Quatro níveis: somar até 10, somar e subtrair até 20, tabuada e divisão. |
| 🃏 **Memória** | Atenção e associação: achar pares de figuras iguais, figura com palavra escrita ou conta com resultado, com 4, 6 ou 8 pares. |

Cada fase dá uma medalha de bronze, prata ou ouro. As estrelas e medalhas ficam salvas no navegador, separadas por aluno no modo escolar. O botão 🔊 do menu liga e desliga os efeitos sonoros (a voz é configurada à parte).

Os jogos são originais. As mecânicas lembram as de coleções educativas conhecidas, como GCompris e TuxMath, mas não usam nomes, arte nem fases deles.

## Como jogar

Abra o arquivo `index.html` no navegador (dois cliques bastam). Para publicar na rede da escola, sirva a pasta com qualquer servidor estático, por exemplo `npx serve .`.

## Instalar como aplicativo (funciona sem internet)

Quando o jogo é aberto a partir de um endereço `https://` (por exemplo, GitHub Pages ou Netlify), ele pode ser instalado:

- **Chrome, Edge e Chromium (Windows, Linux/Zorin, Chromebook, Android):** toque em **📲 Instalar o jogo neste aparelho** no menu, ou no ícone de instalar na barra de endereço.
- **iPhone e iPad (Safari):** botão Compartilhar > **Adicionar à Tela de Início**.

Depois da primeira visita, o jogo inteiro fica guardado no aparelho e abre mesmo sem internet. Quando há uma versão nova publicada, ela é baixada em segundo plano e aparece na próxima abertura.

Aberto direto pelo arquivo (`file://`), o jogo funciona normalmente, mas o navegador não oferece a instalação.

### Publicar no GitHub Pages

O workflow `.github/workflows/pages.yml` publica o jogo a cada mudança na `main`. Para ligar, uma vez só: no GitHub, **Settings > Pages > Build and deployment > Source: GitHub Actions**. O endereço fica `https://samueldutradasilva.github.io/BRINCANDO-DE-APRENDER/`.

## Modo escolar

Em ⚙️ Configurações, escolha **Escola (turma)** e:

1. dê um nome à turma e cadastre os alunos;
2. escolha quais jogos ficam liberados;
3. defina um PIN de 4 a 8 números para a área do professor;
4. em **Ver resultados da turma**, acompanhe o desempenho de cada aluno e exporte um CSV para planilha.

Antes de jogar, cada aluno toca no próprio nome. Os dados ficam só no navegador daquele computador. O PIN serve para evitar que os alunos mexam nas configurações por acidente; não é uma senha forte.

## Voz

Os jogos leem em voz alta perguntas, alternativas (numeradas como "opção 1, opção 2...") e explicações. O narrador:

- escolhe sozinho a melhor voz em português do Brasil disponível no computador;
- fala por extenso o que soaria estranho, como "R$ 50" (50 reais), "14h20" (14 horas e 20 minutos), "1/4" (um quarto), "20%" e "4 × 6";
- fala frase por frase, com pausas curtas, o que também evita cortes em frases longas;
- permite trocar a voz, ajustar a velocidade, testar e ligar a leitura automática das perguntas.

### A voz está robótica?

A qualidade depende das vozes instaladas no computador.

- **Linux / Zorin OS:** o navegador costuma usar o eSpeak. Instale uma voz melhor e reinicie o navegador:
  ```
  sudo apt install rhvoice rhvoice-brazilian-portuguese speech-dispatcher-rhvoice
  ```
  No Google Chrome, a voz "Google português do Brasil" também funciona, mas precisa de internet.
- **Windows:** o Microsoft Edge traz as vozes naturais "Francisca" e "Antonio".
- **macOS / iPhone / iPad:** em Ajustes > Acessibilidade > Conteúdo Falado, baixe a voz "Luciana" na versão aprimorada.

Vozes "online" (Google, Microsoft Natural) enviam ao provedor o texto que está sendo falado. O jogo só fala o conteúdo das questões, nunca o nome dos alunos.

## Desenvolvimento

O projeto é HTML, CSS e JavaScript puro, sem build, para abrir direto pelo arquivo. A lógica fica em módulos sem DOM, testados no Node:

```
npm test
```

Precisa de Node 20 ou mais novo. Ao criar um arquivo novo usado pelo `index.html` ou uma ilustração em `imagens/`, inclua-o também na lista `ARQUIVOS` do `sw.js` e aumente a `VERSAO`; os testes `tests/pwa.test.js` e `tests/imagens.test.js` avisam se faltar algum. A especificação, o plano em fatias e as decisões estão em [`docs/`](docs/).

## Licença

MIT. Veja [LICENSE](LICENSE). As ilustrações de `imagens/` são do Fluent Emoji 3D (Microsoft, licença MIT) e a fonte é a Fredoka (licença SIL OFL). O ícone do app usa o emoji de mochila da fonte Noto Color Emoji (Google, licença Apache 2.0).
