/* Trilha PISA: quiz adaptativo de leitura, matemática e ciências (portado do artefato original). */
(function (raiz) {
  "use strict";
  var BA = raiz.BA;
  var esc = BA.esc;

  function iniciar(ctx) {
    var BANCO = BA.bancoPisa;
    var S = { mundo: null, prog: null, atual: -1, ordem: [], resp: null, acertos: 0, hist: [], falando: false };

    function render(html, acoes) { ctx.tela.innerHTML = html; BA.ligarAcoes(ctx.tela, acoes); }

    function mundos() {
      ctx.narrador.parar();
      var h = '<div class="topo"><button class="btn leve" data-acao="sair">← Jogos</button><div class="estrelas">⭐ ' + ctx.estrelas() + '</div></div>';
      h += '<div class="mascote" aria-hidden="true">🦉</div><h1>Trilha PISA</h1><p class="mut">Oi! Sou a Coruja Sabida. Escolha um mundo. As perguntas ficam mais difíceis quando você acerta e mais fáceis quando precisa de ajuda.</p><div class="mundos">';
      ["read", "math", "sci"].forEach(function (k) {
        var m = BANCO[k];
        h += '<button class="mundo" style="--accent:' + m.cor + '" data-acao="mundo" data-valor="' + k + '"><span class="ic" aria-hidden="true">' + m.icone + '</span><span><b>' + esc(m.nome) + '</b><small>' + esc(m.desc) + '</small></span></button>';
      });
      h += '</div><p class="mut peq" style="margin-top:18px">Baseado nas áreas avaliadas pelo PISA: leitura, matemática e ciências. As questões são exemplos de treino, não itens oficiais.</p>';
      render(h, { sair: ctx.voltar, mundo: comecar });
    }

    function comecar(k) {
      S.mundo = k; S.prog = BA.adaptativo.novoProgresso(); S.acertos = 0; S.hist = [];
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
      var h = '<div class="topo"><button class="btn leve" data-acao="mundos">← Mundos</button><div class="estrelas">⭐ ' + ctx.estrelas() + '</div></div>';
      h += '<div class="painel" style="--accent:' + m.cor + '"><div class="meta"><span>' + m.icone + ' ' + esc(m.nome) + ' · nível ' + S.prog.nivel + '</span><span>' + n + ' de ' + tot + '</span></div><div class="barra"><i style="width:' + ((n - 1) / tot * 100) + '%"></i></div>';
      if (q.t) h += '<div class="texto">' + esc(q.t) + '</div>';
      h += '<div class="pergunta">' + esc(q.q) + '</div>';
      if (ctx.narrador.disponivel()) h += '<div class="linha" style="margin:0 0 10px"><button class="btn leve" data-acao="ouvir" aria-label="Ouvir a pergunta">' + (S.falando ? "⏹ Parar" : "🔊 Ouvir") + '</button></div>';
      h += '<div class="opcoes">';
      S.ordem.forEach(function (i, pos) {
        var cls = "";
        if (S.resp !== null) { if (i === q.c) cls = " ok"; else if (i === S.resp) cls = " ruim"; }
        h += '<button class="opcao' + cls + '" ' + (S.resp !== null ? "disabled" : "") + ' data-acao="responder" data-valor="' + i + '"><span class="num">' + (pos + 1) + '</span><span>' + esc(q.o[i]) + '</span></button>';
      });
      h += '</div>';
      if (S.resp !== null) {
        var ok = S.resp === q.c;
        h += '<div class="retorno"><b>' + (ok ? "🎉 Muito bem! +1 ⭐" : "💡 Quase! Vamos entender:") + '</b><p>' + esc(q.e) + '</p></div><div class="linha"><button class="btn" data-acao="proxima">' + (n >= tot ? "Ver resultado" : "Próxima") + '</button></div>';
      }
      h += '</div>';
      render(h, { mundos: mundos, ouvir: ouvir, responder: responder, proxima: proxima });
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
      tela();
      ctx.narrador.falar((ok ? "Muito bem! " : "Quase! ") + q.e);
    }

    function fim() {
      var m = BANCO[S.mundo], tot = m.qs.length;
      ctx.terminar({ fase: S.mundo, acertos: S.acertos, total: tot });
      var msg = S.acertos >= 5 ? "Você dominou este mundo!" : S.acertos >= 3 ? "Ótimo progresso! Treine mais um pouco." : "Cada erro ensina algo. Tente de novo!";
      var h = '<div class="topo"><div></div><div class="estrelas">⭐ ' + ctx.estrelas() + '</div></div><div class="painel" style="--accent:' + m.cor + '"><div class="grande" aria-hidden="true">' + (S.acertos >= 5 ? "🏆" : S.acertos >= 3 ? "🌟" : "🌱") + '</div><h2 style="text-align:center">' + esc(m.nome) + ': ' + S.acertos + ' de ' + tot + ' acertos</h2><p style="text-align:center">' + msg + '</p>';
      S.hist.forEach(function (x, i) { h += '<div class="res"><span>Pergunta ' + (i + 1) + ' · nível ' + x.n + '</span><span>' + (x.ok ? "✅" : "❌") + '</span></div>'; });
      h += '<div class="linha"><button class="btn" data-acao="denovo">Jogar de novo</button><button class="btn leve" data-acao="mundos">Escolher outro mundo</button></div></div>';
      render(h, { denovo: function () { comecar(S.mundo); }, mundos: mundos });
      ctx.narrador.falar(m.nome + ": " + S.acertos + " de " + tot + " acertos. " + msg);
    }

    mundos();
  }

  BA.registrarJogo({ id: "trilha-pisa", nome: "Trilha PISA", icone: "🦉", cor: "#e8613f", desc: "Leitura, matemática e ciências com perguntas que se adaptam a você", iniciar: iniciar });
})(this);
