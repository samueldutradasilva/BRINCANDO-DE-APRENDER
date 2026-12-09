/* Monte a Palavra: a criança toca nas sílabas na ordem certa para formar a palavra da figura. */
(function (raiz) {
  "use strict";
  var PALAVRAS = [
    { n: 1, figura: "🐱", silabas: ["GA", "TO"] },
    { n: 1, figura: "🦆", silabas: ["PA", "TO"] },
    { n: 1, figura: "🎲", silabas: ["DA", "DO"] },
    { n: 1, figura: "🍇", silabas: ["U", "VA"] },
    { n: 1, figura: "🐮", silabas: ["VA", "CA"] },
    { n: 2, figura: "⛵", silabas: ["BAR", "CO"] },
    { n: 2, figura: "🐸", silabas: ["SA", "PO"] },
    { n: 2, figura: "🧸", silabas: ["UR", "SO"] },
    { n: 2, figura: "🌳", silabas: ["ÁR", "VO", "RE"] },
    { n: 2, figura: "🔨", silabas: ["MAR", "TE", "LO"] },
    { n: 3, figura: "🐢", silabas: ["TAR", "TA", "RU", "GA"] },
    { n: 3, figura: "🦋", silabas: ["BOR", "BO", "LE", "TA"] },
    { n: 3, figura: "🍌", silabas: ["BA", "NA", "NA"] },
    { n: 3, figura: "🚲", silabas: ["BI", "CI", "CLE", "TA"] },
    { n: 3, figura: "🐘", silabas: ["E", "LE", "FAN", "TE"] }
  ];
  var DISTRATORES = ["MA", "LU", "PE", "BO", "TI", "FA", "NE", "RI", "SU", "CO"];

  function palavra(item) { return item.silabas.join(""); }

  function embaralhar(lista, aleatorio) {
    aleatorio = aleatorio || Math.random;
    var a = lista.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(aleatorio() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /* Cria uma rodada: as sílabas da palavra mais 2 distratoras que não estão nela, embaralhadas. */
  function novaRodada(item, aleatorio) {
    var extras = embaralhar(DISTRATORES.filter(function (d) { return item.silabas.indexOf(d) < 0; }), aleatorio).slice(0, 2);
    var pecas = item.silabas.concat(extras).map(function (s, i) { return { id: i, silaba: s, usada: false }; });
    return { item: item, pecas: embaralhar(pecas, aleatorio), montadas: [], erros: 0 };
  }

  /* Tenta usar a peça. Retorna "certo", "errado", "completo" ou "invalido". */
  function tocar(rodada, idPeca) {
    var peca = null;
    for (var i = 0; i < rodada.pecas.length; i++) if (rodada.pecas[i].id === idPeca) peca = rodada.pecas[i];
    if (!peca || peca.usada || completa(rodada)) return "invalido";
    var esperada = rodada.item.silabas[rodada.montadas.length];
    if (peca.silaba !== esperada) { rodada.erros++; return "errado"; }
    peca.usada = true;
    rodada.montadas.push(peca.silaba);
    return completa(rodada) ? "completo" : "certo";
  }

  function completa(rodada) { return rodada.montadas.length === rodada.item.silabas.length; }

  /* Escolhe as palavras de uma partida: 2 de cada nível, na ordem dos níveis. */
  function montarPartida(aleatorio) {
    var lista = [];
    [1, 2, 3].forEach(function (n) {
      lista = lista.concat(embaralhar(PALAVRAS.filter(function (p) { return p.n === n; }), aleatorio).slice(0, 2));
    });
    return lista;
  }

  var api = { PALAVRAS: PALAVRAS, palavra: palavra, embaralhar: embaralhar, novaRodada: novaRodada, tocar: tocar, completa: completa, montarPartida: montarPartida };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else { raiz.BA = raiz.BA || {}; raiz.BA.montePalavra = api; }
})(this);
