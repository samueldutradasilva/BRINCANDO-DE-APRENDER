# 0002: Narrador com voz escolhida por pontuação

Data: 2026-12-09 · Decidido por: agente (aguardando revisão do Samuel no PR)

## Contexto
A Trilha PISA chamava `speechSynthesis` com `lang="pt-BR"` e deixava o navegador escolher a voz. Na prática isso cai em vozes ruins: no Linux o Firefox e o Chromium usam o eSpeak, e no Chrome a primeira voz pt-BR nem sempre é a melhor. O texto também era lido cru: "14h20", "R$ 50", "1/4" e "×" saem estranhos. Frases longas numa só fala ainda podem ser cortadas pelo Chrome depois de uns 15 segundos.

## Decisão
Um módulo narrador que:
1. Pontua as vozes disponíveis: pt-BR acima de pt-PT; nomes com "Natural", "Online", "Neural", "Premium", "Enhanced" ou vozes conhecidas de boa qualidade (Google português do Brasil, Francisca, Antonio, Thalita, Luciana, Felipe, Letícia do RHVoice) ganham pontos; eSpeak/MBROLA perdem.
2. Prepara o texto para fala: horas, reais, frações, porcentagem, sinais matemáticos e emojis.
3. Fala frase a frase, numa fila, com pausa curta entre trechos, e lê as alternativas como "Opção 1: ...".
4. Deixa o usuário trocar a voz, a velocidade (padrão 0,9) e testar, guardando a escolha.
5. Mostra uma dica de instalação de voz (RHVoice pt-BR no Linux) quando a melhor voz disponível é robótica.

## Alternativas rejeitadas
- **TTS em nuvem (Google Cloud, Azure, ElevenLabs)**: melhor qualidade, mas exige chave, custo por uso, internet e envio de texto para fora. Fica como opção futura.
- **Áudios gravados**: voz perfeita, mas cada questão nova exige gravação.
- **Piper/TTS em WebAssembly**: voz neural offline, mas modelos de dezenas de MB por voz. Vale revisitar numa V2 se a voz do navegador não bastar.

## Consequências
A qualidade depende das vozes instaladas no computador. O README explica como instalar uma voz melhor.
