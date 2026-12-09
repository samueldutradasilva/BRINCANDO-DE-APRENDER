# 0003: App instalável como PWA

Data: 2026-12-09 · Pedido por: Samuel ("colocar ele instalável")

## Contexto
Samuel quer que o jogo seja instalável. Na escola, a internet pode cair, e o jogo precisa abrir mesmo assim.

## Decisão
Progressive Web App: manifesto, ícones e um service worker que guarda todos os arquivos na primeira visita e responde do cache, atualizando em segundo plano (stale-while-revalidate). O botão "Instalar o jogo neste aparelho" aparece no menu quando o navegador oferece a instalação.

## Alternativas rejeitadas
- **Electron ou Tauri**: instalador por sistema, centenas de MB, e cada atualização precisa ser reinstalada.
- **Flatpak para a loja do Zorin**: útil depois, mas pede empacotamento e revisão; a PWA já instala no Zorin pelo Chrome/Chromium.
- **Cache-first puro com versão**: atualizações só chegam se alguém lembrar de mudar a versão. O stale-while-revalidate atualiza sozinho na próxima abertura.

## Consequências
- Instalação e offline só funcionam servindo por `https://` (ou `localhost`). Pelo `file://` o jogo abre, mas sem instalar.
- Todo arquivo novo precisa entrar na lista do `sw.js`. Um teste confere isso.
- O repositório é privado; para publicar no GitHub Pages ele precisa ser público ou a conta precisa de um plano pago. Netlify ou Cloudflare Pages são alternativas.
