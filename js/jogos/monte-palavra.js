/* Monte a Palavra: tela do jogo de sílabas. */
(function (raiz) {
  "use strict";
  var BA = raiz.BA;
  var esc = BA.esc;

  function iniciar(ctx) {
    var L = BA.montePalavra;
    var S = { lista: [], pos: 0, rodada: null, acertos: 0, hist: [] };

    function render(html, acoes) { ctx.tela.innerHTML = html; BA.ligarAcoes(ctx.tela, acoes); }
    function falarPalavra() { ctx.narrador.falar(L.palavra(S.rodada.item).toLowerCase() + "."); }
    function falarSilaba(s) { ctx.narrador.falar(s.toLowerCase() + "."); }

    function comecar() {
      S.lista = L.montarPartida(); S.pos = 0; S.acertos = 0; S.hist = [];
      rodada();
    }

    function rodada() {
      S.rodada = L.novaRodada(S.lista[S.pos]);
      tela();
      if (ctx.lerAuto()) ctx.narrador.falar("Monte a palavra: " + L.palavra(S.rodada.item).toLowerCase() + ".");
    }

    function tela(tremer) {
      var r = S.rodada, item = r.item, tot = S.lista.length, completa = L.completa(r);
      var h = '<div class="topo"><button class="btn leve" data-acao="sair">← Jogos</button><div class="estrelas">⭐ ' + ctx.estrelas() + '</div></div>';
      h += '<div class="painel" style="--accent:var(--word)"><div class="meta"><span>🧩 Monte a Palavra</span><span>' + (S.pos + 1) + ' de ' + tot + '</span></div><div class="barra"><i style="width:' + (S.pos / tot * 100) + '%"></i></div>';
      h += '<div class="figura" aria-hidden="true">' + item.figura + '</div>';
      if (ctx.narrador.disponivel()) h += '<div class="linha" style="justify-content:center;margin-top:0"><button class="btn leve" data-acao="ouvir">🔊 Ouvir a palavra</button></div>';
      h += '<div class="montagem" aria-label="Palavra montada">';
      item.silabas.forEach(function (s, i) {
        var cheia = i < r.montadas.length;
        h += '<div class="vaga' + (cheia ? " cheia" : "") + '">' + (cheia ? esc(r.montadas[i]) : "") + '</div>';
      });
      h += '</div><div class="pecas">';
      r.pecas.forEach(function (p) {
        h += '<button class="peca' + (tremer === p.id ? " treme" : "") + '" data-acao="peca" data-valor="' + p.id + '" ' + (p.usada || completa ? "disabled" : "") + '>' + esc(p.silaba) + '</button>';
      });
      h += '</div>';
      if (completa) {
        h += '<div class="retorno" style="text-align:center"><b>🎉 ' + esc(L.palavra(item)) + '!</b>' + (r.erros === 0 ? " Sem nenhum erro! +1 ⭐" : "") + '</div><div class="linha" style="justify-content:center"><button class="btn" data-acao="proxima">' + (S.pos + 1 >= tot ? "Ver resultado" : "Próxima palavra") + '</button></div>';
      } else {
        h += '<p class="mut" style="text-align:center">Toque nas sílabas na ordem certa.</p>';
      }
      h += '</div>';
      render(h, { sair: ctx.voltar, ouvir: falarPalavra, peca: tocar, proxima: proxima });
    }

    function tocar(v) {
      var id = parseInt(v, 10);
      var peca = S.rodada.pecas.filter(function (p) { return p.id === id; })[0];
      var res = L.tocar(S.rodada, id);
      if (res === "invalido") return;
      if (res === "errado") { tela(id); ctx.narrador.falar(peca.silaba.toLowerCase() + ". Ainda não. Tente outra sílaba."); return; }
      if (res === "completo") {
        var semErro = S.rodada.erros === 0;
        if (semErro) { S.acertos++; ctx.ganharEstrela(); }
        S.hist.push({ palavra: L.palavra(S.rodada.item), ok: semErro });
        tela();
        ctx.narrador.falar(L.palavra(S.rodada.item).toLowerCase() + "! Muito bem!");
        return;
      }
      tela();
      falarSilaba(peca.silaba);
    }

    function proxima() {
      S.pos++;
      if (S.pos >= S.lista.length) return fim();
      rodada();
    }

    function fim() {
      var tot = S.lista.length;
      ctx.terminar({ fase: "", acertos: S.acertos, total: tot });
      var msg = S.acertos >= 5 ? "Você é fera nas sílabas!" : S.acertos >= 3 ? "Muito bom! Continue treinando." : "Cada palavra montada é uma vitória. Vamos de novo?";
      var h = '<div class="topo"><div></div><div class="estrelas">⭐ ' + ctx.estrelas() + '</div></div><div class="painel" style="--accent:var(--word)"><div class="grande" aria-hidden="true">' + (S.acertos >= 5 ? "🏆" : "🌟") + '</div><h2 style="text-align:center">' + S.acertos + ' de ' + tot + ' palavras sem erro</h2><p style="text-align:center">' + msg + '</p>';
      S.hist.forEach(function (x) { h += '<div class="res"><span>' + esc(x.palavra) + '</span><span>' + (x.ok ? "✅" : "🔁") + '</span></div>'; });
      h += '<div class="linha"><button class="btn" data-acao="denovo">Jogar de novo</button><button class="btn leve" data-acao="sair">Escolher outro jogo</button></div></div>';
      render(h, { denovo: comecar, sair: ctx.voltar });
      ctx.narrador.falar(S.acertos + " de " + tot + " palavras sem erro. " + msg);
    }

    comecar();
  }

  BA.registrarJogo({ id: "monte-palavra", nome: "Monte a Palavra", icone: "🧩", cor: "#8a4fd8", desc: "Junte as sílabas e forme a palavra da figura", iniciar: iniciar });
})(this);
