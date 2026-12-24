/* Registro de jogos e utilitários de tela compartilhados. */
(function (raiz) {
  "use strict";
  var BA = raiz.BA = raiz.BA || {};
  var jogos = [];

  /* jogo = { id, nome, icone, imagem, cor, cena, fases, desc, iniciar(ctx) }. fases = quantas medalhas diferentes existem. */
  BA.registrarJogo = function (jogo) { jogos.push(jogo); };
  BA.listarJogos = function () { return jogos.slice(); };
  BA.buscarJogo = function (id) {
    for (var i = 0; i < jogos.length; i++) if (jogos[i].id === id) return jogos[i];
    return null;
  };

  /* Escapa texto para uso em HTML, inclusive dentro de atributos. */
  BA.esc = function (s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  };

  BA.embaralhar = function (lista) {
    var a = lista.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  };

  var aoTeclar = null;
  if (raiz.document) raiz.document.addEventListener("keydown", function (ev) { if (aoTeclar && !ev.ctrlKey && !ev.metaKey && !ev.altKey) aoTeclar(ev); });

  /* Teclado físico da tela atual. Vale até a próxima tela: ligarAcoes sempre o desliga. */
  BA.aoTeclar = function (f) { aoTeclar = f; };

  /* Liga cliques em elementos com data-acao a funções de um mapa. */
  BA.ligarAcoes = function (raizEl, acoes) {
    aoTeclar = null;
    raizEl.onclick = function (ev) {
      var alvo = ev.target.closest ? ev.target.closest("[data-acao]") : null;
      if (!alvo || !raizEl.contains(alvo) || alvo.disabled) return;
      var f = acoes[alvo.getAttribute("data-acao")];
      if (!f) return;
      var confete = document.querySelector(".confete");
      if (confete) confete.remove(); // a comemoração não cobre a próxima tela
      f(alvo.getAttribute("data-valor"), alvo, ev);
    };
  };
})(this);
