/* Trilha PISA: quiz adaptativo de leitura, matemática e ciências (portado do artefato original). */
(function (raiz) {
  "use strict";
  var BA = raiz.BA;
  var esc = BA.esc;

  function iniciar(ctx) {
    var BANCO = BA.bancoPisa;
    var S = { mundo: null, prog: null, atual: -1, ordem: [], resp: null, acertos: 0, hist: [], falando: false, passo: 0 };

    function render(html, acoes) { ctx.tela.innerHTML = html; BA.ligarAcoes(ctx.tela, acoes); }

    function mundos() {
      ctx.narrador.parar();
      var h = BA.topo("sair", "Jogos", BA.contadorEstrelas(ctx.estrelas()));
      h += '<div class="abertura">' + BA.fig("coruja", "mascote") + '<div><h1>Trilha PISA</h1><p>Oi! Sou a Coruja Sabida. Escolha um mundo e me leve até o troféu. As perguntas se ajustam ao que você já sabe.</p></div></div><div class="mundos">';
      ["read", "math", "sci"].forEach(function (k) {
        var m = BANCO[k];
        h += '<button class="mundo" style="--accent:' + m.cor + '" data-acao="mundo" data-valor="' + k + '"><span class="ic">' + BA.fig(m.imagem) + '</span><span><b>' + esc(m.nome) + '</b><small>' + esc(m.desc) + '</small></span>' + BA.selo(ctx.medalha(k)) + '</button>';
      });
      h += '</div><p class="nota peq">Baseado nas áreas avaliadas pelo PISA: leitura, matemática e ciências. As questões são exemplos de treino, não itens oficiais.</p>';
      render(h, { sair: ctx.voltar, mundo: comecar });
    }

    function comecar(k) {
      S.mundo = k; S.prog = BA.adaptativo.novoProgresso(); S.acertos = 0; S.hist = []; S.passo = 0;
      proxima();
    }

    function proxima() {
      var qs = BANCO[S.mundo].qs;
      var i = BA.adaptativo.proximaQuestao(qs, S.prog);
      if (i < 0) return fim();
      S.prog.usadas.push(i); S.atual = i; S.resp = null;
      S.ordem = BA.embaralhar([0, 1, 2]);
      tela();
      if (ctx.lerAuto()) ouvir();
    }

    function textoFalado() {
      var q = BANCO[S.mundo].qs[S.atual];
      return BA.voz.textoDePergunta(q.t, q.q, S.ordem.map(function (i) { return q.o[i]; }));
    }

    function ouvir() {
      if (S.falando) { ctx.narrador.parar(); S.falando = false; return atualizarBotaoVoz(); }
      S.falando = true; atualizarBotaoVoz();
      ctx.narrador.falar(textoFalado(), {
        aoTerminar: function () { S.falando = false; atualizarBotaoVoz(); }
      });
    }

    function atualizarBotaoVoz() {
      var b = ctx.tela.querySelector('[data-acao="ouvir"]');
      if (b) b.textContent = S.falando ? "⏹ Parar" : "🔊 Ouvir";
    }

    function tela() {
      var m = BANCO[S.mundo], q = m.qs[S.atual], n = S.prog.usadas.length, tot = m.qs.length;
      var respondida = S.resp !== null, ok = respondida && S.resp === q.c;
      var h = BA.topo("mundos", "Mundos", BA.contadorEstrelas(ctx.estrelas())) + trilha(tot);
      h += '<div class="painel questao" style="--accent:' + m.cor + '"><div class="meta"><span>' + esc(m.nome) + ' · pergunta ' + n + ' de ' + tot + '</span><span class="nivel">Nível ' + q.n + '</span></div>';
      h += '<div class="enunciado"><div class="palco menor">' + BA.fig(q.img, "figura") + '</div><div>';
      if (q.t) h += '<div class="texto">' + esc(q.t) + '</div>';
      h += '<div class="pergunta">' + esc(q.q) + '</div>';
      if (ctx.narrador.disponivel()) h += '<button class="btn leve" data-acao="ouvir" aria-label="Ouvir a pergunta">' + (S.falando ? "⏹ Parar" : "🔊 Ouvir") + '</button>';
      h += '</div></div><div class="opcoes">';
      S.ordem.forEach(function (i, pos) {
        var cls = "";
        if (respondida) { if (i === q.c) cls = " ok"; else if (i === S.resp) cls = " ruim"; }
        h += '<button class="opcao' + cls + '" ' + (respondida ? "disabled" : "") + ' data-acao="responder" data-valor="' + i + '"><span class="num">' + (pos + 1) + '</span><span>' + esc(q.o[i]) + '</span></button>';
      });
      h += '</div>';
      if (respondida) {
        h += '<div class="retorno fala ' + (ok ? "certo" : "quase") + '">' + BA.fig("coruja") + '<div><b>' + (ok ? "Muito bem! +1 " + BA.fig("estrela", "mini") : "Quase! Vamos entender:") + '</b><p>' + esc(q.e) + '</p></div></div><div class="linha centro"><button class="btn" data-acao="proxima">' + (n >= tot ? "Ver resultado" : "Próxima") + '</button></div>';
      }
      h += '</div>';
      render(h, { mundos: mundos, ouvir: ouvir, responder: responder, proxima: proxima });
      BA.aoTeclar(function (ev) {
        if (S.resp === null && /^[1-3]$/.test(ev.key)) responder(S.ordem[ev.key - 1]);
      });
      if (respondida) {
        var b = ctx.tela.querySelector('[data-acao="proxima"]');
        b.focus({ preventScroll: true });
        b.scrollIntoView({ block: "nearest", behavior: BA.semMovimento() ? "auto" : "smooth" });
      }
      andar(tot);
    }

    /* Caminho com uma parada por pergunta e o troféu no fim. */
    function trilha(tot) {
      var h = '<div class="trilha" aria-hidden="true"><div class="caminho">';
      for (var i = 0; i < tot; i++) {
        var x = S.hist[i];
        h += '<span class="parada' + (x ? (x.ok ? " ok" : " quase") : "") + '" style="left:' + (i / tot * 100) + '%">' + (x && x.ok ? BA.fig("estrela") : i + 1) + '</span>';
      }
      return h + BA.fig("trofeu", "chegada") + '<div class="viajante" style="left:' + (S.passo / tot * 100) + '%">' + BA.fig("coruja") + '</div></div></div>';
    }

    /* Leva a coruja, com animação, até a parada depois da última resposta. */
    function andar(tot) {
      var v = ctx.tela.querySelector(".viajante"), destino = S.hist.length;
      if (destino === S.passo) return;
      S.passo = destino;
      void v.offsetWidth;
      v.style.left = (destino / tot * 100) + "%";
      v.classList.add("andando");
    }

    function responder(v) {
      var i = parseInt(v, 10);
      var q = BANCO[S.mundo].qs[S.atual];
      ctx.narrador.parar(); S.falando = false;
      S.resp = i;
      var ok = i === q.c;
      S.hist.push({ n: q.n, ok: ok });
      if (ok) { S.acertos++; ctx.ganharEstrela(); }
      BA.adaptativo.registrarResposta(S.prog, ok);
      BA.sons.tocar(ok ? "acerto" : "erro");
      tela();
      ctx.narrador.falar((ok ? "Muito bem! " : "Quase! ") + q.e);
    }

    function fim() {
      var m = BANCO[S.mundo], tot = m.qs.length, medalha = BA.adaptativo.medalha(S.acertos, tot);
      var r = ctx.terminar({ fase: S.mundo, acertos: S.acertos, total: tot, medalha: medalha });
      var msg = S.acertos >= 5 ? "Você dominou este mundo!" : S.acertos >= 3 ? "Ótimo progresso! Treine mais um pouco." : "Cada erro ensina algo. Tente de novo!";
      var extra = '<div class="etiquetas">' + S.hist.map(function (x, i) { return '<span class="' + (x.ok ? "ok" : "quase") + '">' + (i + 1) + ' · nível ' + x.n + (x.ok ? " ✓" : " ✗") + '</span>'; }).join("") + '</div>';
      render(BA.telaFim({
        cor: m.cor, titulo: m.nome + ": " + S.acertos + " de " + tot + " acertos", msg: msg, medalha: medalha, recorde: r.recorde, extra: extra,
        botoes: [["denovo", "Jogar de novo"], ["mundos", "Outro mundo"], ["sair", "Outro jogo"]]
      }), { denovo: function () { comecar(S.mundo); }, mundos: mundos, sair: ctx.voltar });
      ctx.narrador.falar(m.nome + ": " + S.acertos + " de " + tot + " acertos. " + msg);
    }

    mundos();
  }

  BA.registrarJogo({ id: "trilha-pisa", nome: "Trilha PISA", icone: "🦉", imagem: "coruja", cor: "#d14a29", cena: "colinas", fases: 3, desc: "Leitura, matemática e ciências com perguntas que se adaptam a você", iniciar: iniciar });
})(this);
