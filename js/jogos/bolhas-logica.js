/* Bolhas de Contas: contas sobem em bolhas; a criança digita o resultado para estourá-las antes que escapem. */
(function (raiz) {
  "use strict";
  var NIVEIS = [
    { id: 1, nome: "Somar até 10", velocidade: 0.055, intervalo: 4.2 },
    { id: 2, nome: "Somar e subtrair até 20", velocidade: 0.06, intervalo: 4.0 },
    { id: 3, nome: "Tabuada", velocidade: 0.06, intervalo: 4.2 },
    { id: 4, nome: "Divisão exata", velocidade: 0.055, intervalo: 4.5 }
  ];
  var TOTAL = 15;
  var VIDAS = 3;
  var SEGUNDOS_GELO = 5;
  var FAIXAS = [0.16, 0.39, 0.62, 0.85];

  function inteiro(min, max, rnd) { return min + Math.floor((rnd || Math.random)() * (max - min + 1)); }

  /* Gera uma conta do nível. Resultado sempre inteiro e não negativo. */
  function gerarConta(nivel, rnd) {
    var a, b;
    if (nivel === 1) { a = inteiro(0, 9, rnd); b = inteiro(0, 10 - a, rnd); return { texto: a + " + " + b, resposta: a + b }; }
    if (nivel === 2) {
      if ((rnd || Math.random)() < 0.5) { a = inteiro(2, 15, rnd); b = inteiro(1, 20 - a, rnd); return { texto: a + " + " + b, resposta: a + b }; }
      a = inteiro(5, 20, rnd); b = inteiro(1, a, rnd); return { texto: a + " − " + b, resposta: a - b };
    }
    if (nivel === 3) { a = inteiro(2, 9, rnd); b = inteiro(1, 10, rnd); return { texto: a + " × " + b, resposta: a * b }; }
    b = inteiro(2, 9, rnd); var q = inteiro(1, 10, rnd); return { texto: (b * q) + " ÷ " + b, resposta: q };
  }

  function novaPartida(nivel) {
    var cfg = NIVEIS[nivel - 1] || NIVEIS[0];
    return { nivel: cfg.id, cfg: cfg, bolhas: [], vidas: VIDAS, pontos: 0, acertos: 0, escaparam: 0, geradas: 0, total: TOTAL, relogio: cfg.intervalo, proximoId: 1, combo: 0, melhorCombo: 0, gelo: 0, perdidas: [] };
  }

  /* Bolhas especiais em posições fixas da partida: gelo (desacelera) e coração (recupera vida). */
  function tipoDaBolha(ordem) { return ordem === 5 || ordem === 10 ? "gelo" : ordem === 8 || ordem === 13 ? "coracao" : "comum"; }

  /* Sorteia uma faixa diferente das duas últimas, para uma bolha não cobrir a outra. */
  function sortearFaixa(p, rnd) {
    var livres = FAIXAS.filter(function (_, i) { return (p.faixas || []).indexOf(i) < 0; });
    var x = livres[Math.min(livres.length - 1, Math.floor((rnd || Math.random)() * livres.length))];
    p.faixas = (p.faixas || []).concat(FAIXAS.indexOf(x)).slice(-2);
    return x;
  }

  /* Combo: a partir de 3 acertos seguidos vale 2x; a partir de 6, 3x. */
  function multiplicador(combo) { return combo >= 6 ? 3 : combo >= 3 ? 2 : 1; }

  /* Avança o tempo dt (segundos). Retorna os eventos: [{tipo:"nova"|"escapou", bolha}] */
  function passo(p, dt, rnd) {
    var eventos = [];
    if (acabou(p)) return eventos;
    var ritmo = p.gelo > 0 ? 0.3 : 1;
    p.gelo = Math.max(0, p.gelo - dt);
    p.relogio += dt * ritmo;
    // Nunca deixa a tela vazia esperando: se não há bolhas, a próxima vem logo.
    var intervalo = p.bolhas.length === 0 ? Math.min(1, p.cfg.intervalo) : p.cfg.intervalo;
    if (p.geradas < p.total && p.relogio >= intervalo) {
      p.relogio = 0;
      var b = { id: p.proximoId++, conta: gerarConta(p.nivel, rnd), tipo: tipoDaBolha(p.geradas + 1), x: sortearFaixa(p, rnd), y: 0 };
      p.bolhas.push(b); p.geradas++;
      eventos.push({ tipo: "nova", bolha: b });
    }
    var vel = p.cfg.velocidade * (1 + 0.04 * p.acertos) * ritmo;
    p.bolhas.forEach(function (b) { b.y += vel * dt; });
    var ficam = [];
    p.bolhas.forEach(function (b) {
      if (b.y >= 1) { p.vidas--; p.escaparam++; p.combo = 0; p.perdidas.push(b.conta); eventos.push({ tipo: "escapou", bolha: b }); }
      else ficam.push(b);
    });
    p.bolhas = ficam;
    if (p.vidas < 0) p.vidas = 0;
    return eventos;
  }

  /* Estoura a bolha mais alta cuja resposta é o valor dado. Retorna a bolha (com `ganhou`, em pontos) ou null. */
  function responder(p, valor) {
    var n = parseInt(valor, 10);
    if (isNaN(n) || acabou(p)) return null;
    var alvo = null;
    p.bolhas.forEach(function (b) { if (b.conta.resposta === n && (!alvo || b.y > alvo.y)) alvo = b; });
    if (!alvo) { p.combo = 0; return null; }
    p.bolhas = p.bolhas.filter(function (b) { return b !== alvo; });
    p.acertos++;
    p.combo++;
    p.melhorCombo = Math.max(p.melhorCombo, p.combo);
    alvo.ganhou = 10 * p.nivel * multiplicador(p.combo);
    p.pontos += alvo.ganhou;
    if (alvo.tipo === "gelo") p.gelo = SEGUNDOS_GELO;
    if (alvo.tipo === "coracao") p.vidas = Math.min(VIDAS, p.vidas + 1);
    return alvo;
  }

  /* O que foi digitado já basta? Só quando alguma bolha tem essa resposta e nenhuma outra começa com esses dígitos. */
  function prontoParaEstourar(p, digitado) {
    var exata = false, maior = false;
    p.bolhas.forEach(function (b) {
      var r = String(b.conta.resposta);
      if (r === digitado) exata = true;
      else if (r.indexOf(digitado) === 0) maior = true;
    });
    return exata && !maior;
  }

  /* 3 = ouro, 2 = prata, 1 = bronze, 0 = sem medalha. */
  function medalha(p) {
    if (p.acertos === p.total) return 3;
    if (p.vidas > 0) return 2;
    return p.acertos >= 5 ? 1 : 0;
  }

  function acabou(p) { return p.vidas <= 0 || (p.geradas >= p.total && p.bolhas.length === 0); }

  var api = { NIVEIS: NIVEIS, gerarConta: gerarConta, novaPartida: novaPartida, passo: passo, responder: responder, multiplicador: multiplicador, prontoParaEstourar: prontoParaEstourar, medalha: medalha, acabou: acabou };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else { raiz.BA = raiz.BA || {}; raiz.BA.bolhas = api; }
})(this);
