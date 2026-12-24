/* Monte a Palavra: a criança toca nas sílabas na ordem certa para formar a palavra da figura. */
(function (raiz) {
  "use strict";
  var PALAVRAS = [
    { n: 1, figura: "gato", silabas: ["GA", "TO"] },
    { n: 1, figura: "pato", silabas: ["PA", "TO"] },
    { n: 1, figura: "dado", silabas: ["DA", "DO"] },
    { n: 1, figura: "uva", silabas: ["U", "VA"] },
    { n: 1, figura: "vaca", silabas: ["VA", "CA"] },
    { n: 1, figura: "sapo", silabas: ["SA", "PO"] },
    { n: 1, figura: "casa", silabas: ["CA", "SA"] },
    { n: 1, figura: "galo", silabas: ["GA", "LO"] },
    { n: 1, figura: "foca", silabas: ["FO", "CA"] },
    { n: 1, figura: "sino", silabas: ["SI", "NO"] },
    { n: 2, figura: "barco", silabas: ["BAR", "CO"] },
    { n: 2, figura: "urso", silabas: ["UR", "SO"] },
    { n: 2, figura: "polvo", silabas: ["POL", "VO"] },
    { n: 2, figura: "arvore", silabas: ["ÁR", "VO", "RE"] },
    { n: 2, figura: "martelo", silabas: ["MAR", "TE", "LO"] },
    { n: 2, figura: "banana", silabas: ["BA", "NA", "NA"] },
    { n: 2, figura: "tomate", silabas: ["TO", "MA", "TE"] },
    { n: 2, figura: "cavalo", silabas: ["CA", "VA", "LO"] },
    { n: 2, figura: "sapato", silabas: ["SA", "PA", "TO"] },
    { n: 2, figura: "macaco", silabas: ["MA", "CA", "CO"] },
    { n: 3, figura: "tartaruga", silabas: ["TAR", "TA", "RU", "GA"] },
    { n: 3, figura: "borboleta", silabas: ["BOR", "BO", "LE", "TA"] },
    { n: 3, figura: "bicicleta", silabas: ["BI", "CI", "CLE", "TA"] },
    { n: 3, figura: "elefante", silabas: ["E", "LE", "FAN", "TE"] },
    { n: 3, figura: "melancia", silabas: ["ME", "LAN", "CI", "A"] },
    { n: 3, figura: "cogumelo", silabas: ["CO", "GU", "ME", "LO"] },
    { n: 3, figura: "abacaxi", silabas: ["A", "BA", "CA", "XI"] },
    { n: 3, figura: "baleia", silabas: ["BA", "LEI", "A"] },
    { n: 3, figura: "coelho", silabas: ["CO", "E", "LHO"] },
    { n: 3, figura: "abelha", silabas: ["A", "BE", "LHA"] }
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
    return { item: item, pecas: embaralhar(pecas, aleatorio), montadas: [], erros: 0, errosSeguidos: 0 };
  }

  /* Tenta usar a peça. Retorna "certo", "errado", "completo" ou "invalido". */
  function tocar(rodada, idPeca) {
    var peca = null;
    for (var i = 0; i < rodada.pecas.length; i++) if (rodada.pecas[i].id === idPeca) peca = rodada.pecas[i];
    if (!peca || peca.usada || completa(rodada)) return "invalido";
    var esperada = rodada.item.silabas[rodada.montadas.length];
    if (peca.silaba !== esperada) { rodada.erros++; rodada.errosSeguidos++; return "errado"; }
    peca.usada = true;
    rodada.errosSeguidos = 0;
    rodada.montadas.push(peca.silaba);
    return completa(rodada) ? "completo" : "certo";
  }

  function completa(rodada) { return rodada.montadas.length === rodada.item.silabas.length; }

  /* Depois de 2 erros seguidos, devolve o id de uma peça certa para destacar na tela; senão, null. */
  function dica(rodada) {
    if (rodada.errosSeguidos < 2 || completa(rodada)) return null;
    var esperada = rodada.item.silabas[rodada.montadas.length];
    return rodada.pecas.filter(function (p) { return !p.usada && p.silaba === esperada; })[0].id;
  }

  /* 3 = ouro, 2 = prata, 1 = bronze, conforme as palavras montadas sem erro. */
  function medalha(semErro, total) { return semErro === total ? 3 : semErro >= total / 2 ? 2 : 1; }

  /* Escolhe as palavras de uma partida: 2 de cada nível, na ordem dos níveis. */
  function montarPartida(aleatorio) {
    var lista = [];
    [1, 2, 3].forEach(function (n) {
      lista = lista.concat(embaralhar(PALAVRAS.filter(function (p) { return p.n === n; }), aleatorio).slice(0, 2));
    });
    return lista;
  }

  var api = { PALAVRAS: PALAVRAS, palavra: palavra, embaralhar: embaralhar, novaRodada: novaRodada, tocar: tocar, completa: completa, dica: dica, medalha: medalha, montarPartida: montarPartida };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else { raiz.BA = raiz.BA || {}; raiz.BA.montePalavra = api; }
})(this);
