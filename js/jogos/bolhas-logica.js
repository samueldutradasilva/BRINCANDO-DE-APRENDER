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
    return { nivel: cfg.id, cfg: cfg, bolhas: [], vidas: VIDAS, pontos: 0, acertos: 0, escaparam: 0, geradas: 0, total: TOTAL, relogio: cfg.intervalo, proximoId: 1 };
  }

  /* Avança o tempo dt (segundos). Retorna os eventos: [{tipo:"nova"|"escapou", bolha}] */
  function passo(p, dt, rnd) {
    var eventos = [];
    if (acabou(p)) return eventos;
    p.relogio += dt;
    // Nunca deixa a tela vazia esperando: se não há bolhas, a próxima vem logo.
    var intervalo = p.bolhas.length === 0 ? Math.min(1, p.cfg.intervalo) : p.cfg.intervalo;
    if (p.geradas < p.total && p.relogio >= intervalo) {
      p.relogio = 0;
      var b = { id: p.proximoId++, conta: gerarConta(p.nivel, rnd), x: 0.15 + 0.7 * (rnd || Math.random)(), y: 0 };
      p.bolhas.push(b); p.geradas++;
      eventos.push({ tipo: "nova", bolha: b });
    }
    var vel = p.cfg.velocidade * (1 + 0.04 * p.acertos);
    p.bolhas.forEach(function (b) { b.y += vel * dt; });
    var ficam = [];
    p.bolhas.forEach(function (b) {
      if (b.y >= 1) { p.vidas--; p.escaparam++; eventos.push({ tipo: "escapou", bolha: b }); }
      else ficam.push(b);
    });
    p.bolhas = ficam;
    if (p.vidas < 0) p.vidas = 0;
    return eventos;
  }

  /* Estoura a bolha mais alta cuja resposta é o valor dado. Retorna a bolha ou null. */
  function responder(p, valor) {
    var n = parseInt(valor, 10);
    if (isNaN(n) || acabou(p)) return null;
    var alvo = null;
    p.bolhas.forEach(function (b) { if (b.conta.resposta === n && (!alvo || b.y > alvo.y)) alvo = b; });
    if (!alvo) return null;
    p.bolhas = p.bolhas.filter(function (b) { return b !== alvo; });
    p.acertos++;
    p.pontos += 10 * p.nivel;
    return alvo;
  }

  function acabou(p) { return p.vidas <= 0 || (p.geradas >= p.total && p.bolhas.length === 0); }

  var api = { NIVEIS: NIVEIS, gerarConta: gerarConta, novaPartida: novaPartida, passo: passo, responder: responder, acabou: acabou };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else { raiz.BA = raiz.BA || {}; raiz.BA.bolhas = api; }
})(this);
