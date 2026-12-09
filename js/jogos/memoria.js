/* Memória: tela do jogo de pares. */
(function (raiz) {
  "use strict";
  var BA = raiz.BA;
  var esc = BA.esc;

  function iniciar(ctx) {
    var L = BA.memoria;
    var p = null, tamanho = 6, timer = null;

    function render(html, acoes) { ctx.tela.innerHTML = html; BA.ligarAcoes(ctx.tela, acoes); }
    function limpar() { if (timer) clearTimeout(timer); timer = null; }
    function sair() { limpar(); ctx.voltar(); }

    function escolher() {
      limpar();
      var h = '<div class="topo"><button class="btn leve" data-acao="sair">← Jogos</button><div class="estrelas">⭐ ' + ctx.estrelas() + '</div></div>';
      h += '<div class="mascote" aria-hidden="true">🃏</div><h1>Memória</h1><p class="mut">Vire duas cartas por vez e encontre os pares. Quanto menos jogadas, melhor!</p>';
      h += '<div class="linha" role="group" aria-label="Tamanho"><b>Pares:</b>';
      [4, 6, 8].forEach(function (n) { h += '<button class="btn ' + (n === tamanho ? "" : "leve ") + 'peq" style="--accent:#d0418a" data-acao="tam" data-valor="' + n + '" aria-pressed="' + (n === tamanho) + '">' + n + '</button>'; });
      h += '</div><div class="mundos">';
      L.TEMAS.forEach(function (t, i) {
        h += '<button class="mundo" style="--accent:#d0418a" data-acao="tema" data-valor="' + esc(t.id) + '"><span class="ic" aria-hidden="true">' + ["🐾", "🔤", "🔢"][i] + '</span><span><b>' + esc(t.nome) + '</b><small>' + esc(t.desc) + '</small></span></button>';
      });
      h += '</div>';
      render(h, { sair: sair, tam: function (v) { tamanho = parseInt(v, 10); escolher(); }, tema: comecar });
    }

    function comecar(idTema) {
      p = L.novaPartida(idTema, tamanho);
      tela();
    }

    function tela() {
      var tema = L.TEMAS.filter(function (t) { return t.id === p.tema; })[0];
      var h = '<div class="topo"><button class="btn leve" data-acao="voltar">← Temas</button><div class="estrelas">⭐ ' + ctx.estrelas() + '</div></div>';
      h += '<div class="painel" style="--accent:#d0418a"><div class="meta"><span>🃏 ' + esc(tema.nome) + '</span><span>' + p.pares + ' de ' + p.totalPares + ' pares · ' + p.jogadas + ' jogadas</span></div>';
      h += '<div class="cartas' + (p.cartas.length > 12 ? " c4" : "") + '">';
      p.cartas.forEach(function (c) {
        var aberta = c.virada || c.achada;
        var n = String(c.face).length;
        var longa = !aberta ? "" : n > 7 ? " longa" : n > 2 ? " media" : "";
        h += '<button class="carta' + (aberta ? " aberta" : "") + (c.achada ? " achada" : "") + longa + '" data-acao="virar" data-valor="' + c.id + '" aria-label="' + (aberta ? esc(c.fala) : "Carta virada para baixo") + '"' + (c.achada ? " disabled" : "") + '>' + (aberta ? esc(c.face) : "?") + '</button>';
      });
      h += '</div></div>';
      render(h, { voltar: escolher, virar: virar });
    }

    function virar(v) {
      if (timer) { limpar(); L.esconder(p); }
      var id = parseInt(v, 10);
      var res = L.virar(p, id);
      if (res === "invalido") return;
      var carta = p.cartas[id];
      tela();
      if (res === "par") {
        if (L.acabou(p)) { ctx.narrador.falar(carta.fala + ". Achou!"); timer = setTimeout(fim, 900); return; }
        ctx.narrador.falar(carta.fala + ". Achou um par!");
        return;
      }
      ctx.narrador.falar(carta.fala);
      if (res === "errou") timer = setTimeout(function () { timer = null; L.esconder(p); tela(); }, 1400);
    }

    function fim() {
      limpar();
      var perfeito = p.jogadas === p.totalPares;
      var bom = p.jogadas <= p.totalPares * 2;
      if (bom) ctx.ganharEstrela();
      ctx.terminar({ fase: p.tema + "-" + p.totalPares, acertos: p.totalPares, total: p.jogadas });
      var msg = perfeito ? "Memória de elefante: nenhuma jogada perdida!" : bom ? "Muito bem! Ganhou uma estrela." : "Você achou todos os pares! Tente com menos jogadas.";
      var h = '<div class="painel" style="--accent:#d0418a"><div class="grande" aria-hidden="true">' + (bom ? "🏆" : "🌟") + '</div><h2 style="text-align:center">' + p.totalPares + ' pares em ' + p.jogadas + ' jogadas</h2><p style="text-align:center">' + msg + '</p>';
      h += '<div class="linha"><button class="btn" data-acao="denovo">Jogar de novo</button><button class="btn leve" data-acao="temas">Trocar de tema</button><button class="btn leve" data-acao="sair">Outro jogo</button></div></div>';
      var tema = p.tema;
      render(h, { denovo: function () { comecar(tema); }, temas: escolher, sair: sair });
      ctx.narrador.falar(p.totalPares + " pares em " + p.jogadas + " jogadas. " + msg);
    }

    escolher();
  }

  BA.registrarJogo({ id: "memoria", nome: "Memória", icone: "🃏", cor: "#d0418a", desc: "Encontre os pares: figuras, palavras e contas", iniciar: iniciar });
})(this);
