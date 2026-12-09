# 0001: Página estática sem build

Data: 2026-12-09 · Decidido por: agente (aguardando revisão do Samuel no PR)

## Contexto
O público principal são laboratórios escolares, muitas vezes com Zorin OS Education, internet instável e nenhum servidor. O jogo precisa abrir com dois cliques.

## Decisão
HTML, CSS e JavaScript puro em scripts clássicos, carregados em ordem pelo `index.html`. Cada arquivo de lógica se registra em `window.BA` no navegador e exporta via `module.exports` no Node, para os testes.

## Alternativas rejeitadas
- **Módulos ES (`type="module"`)**: o Chrome bloqueia módulos abertos por `file://`, então exigiria servidor.
- **Vite/React com build**: mais ferramenta para manter e um passo de build que o professor não vai rodar.
- **App nativo Qt (como o GCompris)**: não roda no navegador nem no celular, e a Trilha PISA já é web.

## Consequências
Sem import entre arquivos: a ordem das tags `<script>` importa. Se o projeto crescer muito, dá para migrar para um bundler gerando um único arquivo.
