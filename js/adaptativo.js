/* Regras de dificuldade adaptativa da Trilha PISA: 2 acertos seguidos sobem o nível, 1 erro desce. */
(function (raiz) {
  "use strict";
  var NIVEL_MAX = 3;

  function novoProgresso() { return { nivel: 1, seq: 0, usadas: [] }; }

  /* Índice da próxima questão não usada, buscando o nível atual e depois os vizinhos. -1 se acabou. */
  function proximaQuestao(questoes, prog) {
    for (var delta = 0; delta < NIVEL_MAX; delta++) {
      var alvos = delta === 0 ? [prog.nivel] : [prog.nivel - delta, prog.nivel + delta];
      for (var a = 0; a < alvos.length; a++) {
        for (var i = 0; i < questoes.length; i++) {
          if (questoes[i].n === alvos[a] && prog.usadas.indexOf(i) < 0) return i;
        }
      }
    }
    return -1;
  }

  function registrarResposta(prog, acertou) {
    if (acertou) {
      prog.seq++;
      if (prog.seq >= 2 && prog.nivel < NIVEL_MAX) { prog.nivel++; prog.seq = 0; }
    } else {
      prog.seq = 0;
      if (prog.nivel > 1) prog.nivel--;
    }
    return prog;
  }

  var api = { novoProgresso: novoProgresso, proximaQuestao: proximaQuestao, registrarResposta: registrarResposta, NIVEL_MAX: NIVEL_MAX };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else { raiz.BA = raiz.BA || {}; raiz.BA.adaptativo = api; }
})(this);
