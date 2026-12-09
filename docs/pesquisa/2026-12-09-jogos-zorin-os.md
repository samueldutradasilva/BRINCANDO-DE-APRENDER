# Pesquisa: jogos educativos do Zorin OS

Data: 2026-12-09

## Pergunta
Que jogos didáticos existem em github.com/zorinos e dá para reaproveitar o código?

## Achados
- A busca `org:zorinos` na API do GitHub retorna 27 repositórios: temas GTK, ícones, fontes (springald, taquoma, smack-dab), zorin-taskbar, Zorin Connect (Android e extensão GNOME) e zorin-exec-guard. Nenhum é jogo.
- Os jogos educativos do Zorin OS Education vêm de projetos de terceiros incluídos na distribuição, como o GCompris (KDE, GPL-3.0, Qt/QML).

## Conclusão
Não há código de jogo do Zorin para reaproveitar. Reusar o GCompris exigiria adotar GPL-3.0 e Qt, o que não roda no navegador. A V1 cria jogos web próprios com mecânicas comuns a esse tipo de coleção (quiz adaptativo, montar palavras por sílabas), sem copiar arte, nomes ou fases.

## Fontes
- https://api.github.com/search/repositories?q=org:zorinos (consultado em 2026-12-09)
- https://zorin.com/os/education/
- https://invent.kde.org/education/gcompris (licença GPL-3.0)
