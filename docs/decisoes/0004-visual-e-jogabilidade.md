# 0004: Ilustrações do Fluent Emoji 3D, medalhas e bolhas especiais

- Status: proposta, aguardando aprovação do Samuel no PR
- Data: 2026-12-24
- Pedido por: Samuel ("melhore graficos e imagens e jogabilidade"). As escolhas abaixo são do agente.

## Contexto
As figuras eram emojis do sistema: mudavam de aparência entre Windows, Linux e celular e não tinham relação com o fundo, que era liso. Os jogos respondiam só com texto, e as estrelas sumiam ao fechar a página.

## Decisão
1. **Ilustrações:** Fluent Emoji 3D, da Microsoft (licença MIT), copiadas para `imagens/`. São 78 arquivos, cerca de 360 KB, e funcionam sem internet. Os cenários (colinas, mar, noite) são SVG desenhado no próprio código.
2. **Fonte:** Fredoka (licença SIL OFL), em `css/fontes/`.
3. **Sons:** gerados com Web Audio, sem arquivos. O botão 🔊 do menu desliga.
4. **Estrelas e medalhas:** ficam salvas por aluno. Bronze, prata e ouro por fase; a medalha só melhora. "Apagar resultados" também apaga as da turma.
5. **Bolhas de Contas:** a bolha estoura sem precisar do OK quando a resposta digitada não deixa dúvida. Três acertos seguidos valem 2x, seis valem 3x. Bolha de gelo desacelera por 5 segundos; a de coração devolve uma vida. A pausa esconde as contas.
6. **Monte a Palavra:** dá para arrastar as sílabas, e depois de dois erros seguidos a sílaba certa fica destacada. O banco foi de 15 para 30 palavras.

## Alternativas rejeitadas
- **Desenhar cada figura do zero em SVG:** seriam dezenas de desenhos, com resultado menos uniforme. Vale para um mascote exclusivo no futuro.
- **Imagens geradas por IA:** arquivos maiores e estilo difícil de manter igual em figuras novas.
- **Arte do GCompris ou do TuxMath:** a especificação proíbe copiar arte de outros jogos.
- **Motor de jogo (Phaser, PixiJS):** adiciona dependência e peso; CSS e DOM bastam para 15 bolhas.

## Consequências
- Figura nova: salvar em `imagens/` e incluir no `sw.js`. Os testes em `tests/imagens.test.js` acusam figura faltando, sobrando ou fora do cache.
- Dados salvos por versões antigas continuam valendo; o progresso começa vazio.
