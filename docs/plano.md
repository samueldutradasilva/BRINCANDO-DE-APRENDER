# Plano em fatias (V1)

Cada fatia termina testada e commitada.

1. **Esqueleto e narrador.** `index.html`, estilo, módulo narrador (preparação de texto, trechos, escolha de voz, fila) com testes. Aceite: `npm test` passa; a tela abre.
2. **Menu de jogos e registro de jogos.** Aceite: menu lista os jogos registrados.
3. **Trilha PISA portada.** Banco de questões, adaptação de nível com testes, tela do jogo usando o narrador. Aceite: mesmas 18 questões e regras do artefato; voz lê alternativas numeradas.
4. **Configuração de voz.** Seletor de voz, velocidade, teste, dica de instalação. Aceite: escolha persiste ao recarregar.
5. **Modo escolar.** Turma, alunos, PIN, jogos liberados, escolha do aluno, painel e CSV, com testes adversariais. Aceite: critérios 5 e 6 da spec.
6. **Monte a Palavra.** Lógica com testes e tela. Aceite: palavra montada na ordem certa conta acerto; sílaba errada não avança.
7. **Bolhas de Contas.** Geração de contas por nível, bolhas que sobem, vidas, teclado na tela e físico, com testes. Aceite: partida termina com 15 contas ou sem vidas; resultado vai para o painel.
8. **CI e README.** Aceite: workflow roda `npm test`.

## Fatia 2 (PR 2)

9. **Memória.** Três temas (figuras, figura e palavra, conta e resultado) e 4, 6 ou 8 pares, com testes. Aceite: par certo fica marcado, par errado desvira, resultado vai para o painel (pares sobre jogadas).
10. **App instalável e offline.** Manifesto, ícones, service worker com cache e botão de instalar. Aceite: teste garante que todo arquivo do `index.html` está no cache; instalação conferida no site publicado.

Próximas fatias sugeridas: mais questões por área, publicação no GitHub Pages.
