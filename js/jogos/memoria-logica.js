/* Memória: encontrar pares. Cada par liga duas cartas que podem ter faces diferentes (figura e palavra, conta e resultado). */
(function (raiz) {
  "use strict";
  var TEMAS = [
    { id: "figuras", nome: "Figura com figura", desc: "Ache as duas figuras iguais", pares: [
      ["🐶", "🐶", "cachorro"], ["🐱", "🐱", "gato"], ["🐸", "🐸", "sapo"], ["🦊", "🦊", "raposa"],
      ["🐢", "🐢", "tartaruga"], ["🦉", "🦉", "coruja"], ["🐝", "🐝", "abelha"], ["🐠", "🐠", "peixe"]
    ] },
    { id: "palavras", nome: "Figura com palavra", desc: "Ligue a figura à palavra escrita", pares: [
      ["🍎", "MAÇÃ", "maçã"], ["🍌", "BANANA", "banana"], ["🍇", "UVA", "uva"], ["🥕", "CENOURA", "cenoura"],
      ["🌽", "MILHO", "milho"], ["🍓", "MORANGO", "morango"], ["🍉", "MELANCIA", "melancia"], ["🍐", "PERA", "pera"]
    ] },
    { id: "contas", nome: "Conta com resultado", desc: "Ligue cada conta ao seu resultado", pares: [
      ["3 + 4", "7"], ["9 − 5", "4"], ["2 × 6", "12"], ["10 ÷ 2", "5"],
      ["8 + 8", "16"], ["14 − 6", "8"], ["3 × 3", "9"], ["5 × 4", "20"]
    ] }
  ];

  function embaralhar(lista, rnd) {
    rnd = rnd || Math.random;
    var a = lista.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  function buscarTema(id) {
    for (var i = 0; i < TEMAS.length; i++) if (TEMAS[i].id === id) return TEMAS[i];
    return null;
  }

  /* Monta a partida com `quantos` pares sorteados do tema. */
  function novaPartida(idTema, quantos, rnd) {
    var tema = buscarTema(idTema) || TEMAS[0];
    quantos = Math.max(2, Math.min(quantos || 6, tema.pares.length));
    var escolhidos = embaralhar(tema.pares, rnd).slice(0, quantos);
    var cartas = [];
    escolhidos.forEach(function (p, i) {
      var fala = p[2] || null;
      cartas.push({ par: i, face: p[0], fala: fala || p[0], virada: false, achada: false });
      cartas.push({ par: i, face: p[1], fala: fala || p[1], virada: false, achada: false });
    });
    cartas = embaralhar(cartas, rnd).map(function (c, i) { c.id = i; return c; });
    return { tema: tema.id, cartas: cartas, abertas: [], pares: 0, totalPares: quantos, jogadas: 0 };
  }

  /*
   * Vira a carta. Resultado: "invalido" | "primeira" | "par" | "errou".
   * Depois de "errou", as duas cartas ficam viradas até `esconder` ser chamado.
   */
  function virar(p, id) {
    var c = p.cartas[id];
    if (!c || c.virada || c.achada || p.abertas.length >= 2) return "invalido";
    c.virada = true;
    p.abertas.push(id);
    if (p.abertas.length === 1) return "primeira";
    p.jogadas++;
    var a = p.cartas[p.abertas[0]], b = p.cartas[p.abertas[1]];
    if (a.par === b.par) {
      a.achada = b.achada = true;
      p.abertas = [];
      p.pares++;
      return "par";
    }
    return "errou";
  }

  function esconder(p) {
    p.abertas.forEach(function (id) { p.cartas[id].virada = false; });
    p.abertas = [];
  }

  function acabou(p) { return p.pares === p.totalPares; }

  var api = { TEMAS: TEMAS, novaPartida: novaPartida, virar: virar, esconder: esconder, acabou: acabou };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else { raiz.BA = raiz.BA || {}; raiz.BA.memoria = api; }
})(this);
