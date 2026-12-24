/* Memória: tela do jogo de pares, com cartas que viram. */
(function (raiz) {
  "use strict";
  var BA = raiz.BA;
  var esc = BA.esc;
  var COR = "#c2337c";
  var CAPAS = ["patas", "letras", "numeros"];

  function iniciar(ctx) {
    var L = BA.memoria;
    var p = null, tamanho = 6, timer = null;

    function render(html, acoes) { ctx.tela.innerHTML = html; BA.ligarAcoes(ctx.tela, acoes); }
    function limpar() { if (timer) clearTimeout(timer); timer = null; }
    function sair() { limpar(); ctx.voltar(); }
    function carta(id) { return ctx.tela.querySelector('.carta[data-valor="' + id + '"]'); }

    function escolher() {
      limpar();
      var h = BA.topo("sair", "Jogos", BA.contadorEstrelas(ctx.estrelas()));
      h += '<div class="abertura">' + BA.fig("raposa", "mascote") + '<div><h1>Memória</h1><p>Vire duas cartas por vez e encontre os pares. Quanto menos jogadas, melhor a medalha.</p></div></div>';
      h += '<div class="seletor" role="group" aria-label="Quantidade de pares">';
      [4, 6, 8].forEach(function (n) { h += '<button data-acao="tam" data-valor="' + n + '" aria-pressed="' + (n === tamanho) + '">' + n + ' pares</button>'; });
      h += '</div><div class="mundos">';
      L.TEMAS.forEach(function (t, i) {
        h += '<button class="mundo" style="--accent:' + COR + '" data-acao="tema" data-valor="' + esc(t.id) + '"><span class="ic">' + BA.fig(CAPAS[i]) + '</span><span><b>' + esc(t.nome) + '</b><small>' + esc(t.desc) + '</small></span>' + BA.selo(ctx.medalha(t.id + "-" + tamanho)) + '</button>';
      });
      render(h + '</div>', { sair: sair, tam: function (v) { tamanho = parseInt(v, 10); escolher(); }, tema: comecar });
    }

    function comecar(idTema) {
      p = L.novaPartida(idTema, tamanho);
      var tema = L.TEMAS.filter(function (t) { return t.id === p.tema; })[0];
      var h = BA.topo("voltar", "Temas", '<span class="pontos" id="placar"></span>');
      h += '<h2 class="titulo-jogo">' + esc(tema.nome) + '</h2><div class="cartas" style="--filas:' + (p.cartas.length / 4) + '">';
      p.cartas.forEach(function (c, i) {
        h += '<button class="carta" style="--i:' + i + '" data-acao="virar" data-valor="' + c.id + '" aria-label="Carta ' + (i + 1) + ', virada para baixo"><span class="giro"><span class="costas">' + BA.fig("estrela") + '</span><span class="frente"></span></span></button>';
      });
      render(h + '</div>', { voltar: escolher, virar: virar });
      placar();
    }

    function placar() { ctx.tela.querySelector("#placar").innerHTML = '<b>' + p.pares + '</b> de ' + p.totalPares + ' pares · <b>' + p.jogadas + '</b> ' + (p.jogadas === 1 ? "jogada" : "jogadas"); }

    /* A face só entra na página quando a carta é aberta, para ninguém espiar. */
    function mostrar(c) {
      var el = carta(c.id), n = String(c.face).length;
      el.querySelector(".frente").innerHTML = c.imagem ? BA.fig(c.face) : '<b class="' + (n > 6 ? "longa" : n > 2 ? "media" : "") + '">' + esc(c.face) + '</b>';
      el.setAttribute("aria-label", c.fala);
      el.classList.add("aberta");
    }

    function esconder() {
      var ids = p.abertas.slice();
      limpar(); L.esconder(p);
      ids.forEach(function (id) {
        var el = carta(id);
        el.classList.remove("aberta", "errou");
        el.setAttribute("aria-label", "Carta " + (id + 1) + ", virada para baixo");
        setTimeout(function () { if (!p.cartas[id].virada) el.querySelector(".frente").innerHTML = ""; }, 300);
      });
    }

    function virar(v) {
      if (timer && p.abertas.length === 2) esconder(); // quem tem pressa toca na próxima carta sem esperar
      var id = parseInt(v, 10), anterior = p.abertas[0];
      var res = L.virar(p, id);
      if (res === "invalido") return;
      var c = p.cartas[id];
      mostrar(c); placar();
      if (res === "primeira") { BA.sons.tocar("virar"); ctx.narrador.falar(c.fala); return; }
      if (res === "par") {
        [anterior, id].forEach(function (x) { carta(x).classList.add("achada"); });
        BA.sons.tocar("acerto");
        ctx.narrador.falar(c.fala + (L.acabou(p) ? ". Achou!" : ". Achou um par!"));
        if (L.acabou(p)) timer = setTimeout(fim, 1300);
        return;
      }
      [anterior, id].forEach(function (x) { carta(x).classList.add("errou"); });
      BA.sons.tocar("virar");
      ctx.narrador.falar(c.fala);
      timer = setTimeout(esconder, 1400);
    }

    function fim() {
      limpar();
      var tema = p.tema, medalha = L.medalha(p);
      if (medalha >= 2) ctx.ganharEstrela();
      var r = ctx.terminar({ fase: tema + "-" + p.totalPares, acertos: p.totalPares, total: p.jogadas, medalha: medalha });
      var msg = p.jogadas === p.totalPares ? "Memória de elefante: nenhuma jogada perdida!" : medalha === 3 ? "Que memória! Você lembrou de quase tudo." : medalha === 2 ? "Muito bem! Ganhou uma estrela." : "Você achou todos os pares! Tente com menos jogadas.";
      render(BA.telaFim({
        cor: COR, titulo: p.totalPares + " pares em " + p.jogadas + " jogadas", msg: msg, medalha: medalha, recorde: r.recorde,
        botoes: [["denovo", "Jogar de novo"], ["temas", "Temas"], ["sair", "Outro jogo"]]
      }), { denovo: function () { comecar(tema); }, temas: escolher, sair: sair });
      ctx.narrador.falar(p.totalPares + " pares em " + p.jogadas + " jogadas. " + msg);
    }

    escolher();
  }

  BA.registrarJogo({ id: "memoria", nome: "Memória", icone: "🃏", imagem: "raposa", cor: COR, cena: "magia", fases: 9, desc: "Encontre os pares: figuras, palavras e contas", iniciar: iniciar });
})(this);
