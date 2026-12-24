/* Monte a Palavra: tela do jogo de sílabas. A criança toca na sílaba ou a arrasta até a palavra. */
(function (raiz) {
  "use strict";
  var BA = raiz.BA;
  var esc = BA.esc;
  var COR = "#8a4fd8";
  var CORES_PECAS = ["#d9480f", "#0b7285", "#a61e4d", "#5f3dc4", "#2b8a3e", "#1864ab"];

  function iniciar(ctx) {
    var L = BA.montePalavra;
    var S = { lista: [], pos: 0, rodada: null, acertos: 0, hist: [] };

    function render(html, acoes) { ctx.tela.innerHTML = html; BA.ligarAcoes(ctx.tela, acoes); }
    function falarPalavra() { ctx.narrador.falar(L.palavra(S.rodada.item).toLowerCase() + "."); }

    function comecar() {
      S.lista = L.montarPartida(); S.pos = 0; S.acertos = 0; S.hist = [];
      rodada();
    }

    function rodada() {
      S.rodada = L.novaRodada(S.lista[S.pos]);
      tela();
      if (ctx.lerAuto()) ctx.narrador.falar("Monte a palavra: " + L.palavra(S.rodada.item).toLowerCase() + ".");
    }

    function tela() {
      var r = S.rodada, item = r.item, tot = S.lista.length;
      var h = BA.topo("sair", "Jogos", BA.contadorEstrelas(ctx.estrelas()));
      h += '<div class="painel palavra" style="--accent:' + COR + '"><div class="meta"><span>Palavra ' + (S.pos + 1) + ' de ' + tot + '</span></div><div class="barra"><i style="width:' + (S.pos / tot * 100) + '%"></i></div>';
      h += '<div class="palco">' + BA.fig(item.figura, "figura") + '</div>';
      if (ctx.narrador.disponivel()) h += '<div class="linha centro"><button class="btn leve" data-acao="ouvir">🔊 Ouvir a palavra</button></div>';
      h += '<div class="montagem" aria-label="Palavra montada" aria-live="polite">';
      item.silabas.forEach(function () { h += '<div class="vaga"></div>'; });
      h += '</div><div class="pecas">';
      r.pecas.forEach(function (p, i) {
        h += '<button class="peca" style="--accent:' + CORES_PECAS[i % CORES_PECAS.length] + ';--i:' + i + '" data-acao="peca" data-valor="' + p.id + '">' + esc(p.silaba) + '</button>';
      });
      h += '</div><div id="retorno"><p class="mut centro-texto">Toque nas sílabas na ordem certa ou arraste até a palavra.</p></div></div>';
      render(h, { sair: ctx.voltar, ouvir: falarPalavra, peca: tocar, proxima: proxima });
      Array.prototype.forEach.call(ctx.tela.querySelectorAll(".peca"), arrastavel);
    }

    /* Arrastar com mouse, dedo ou caneta. Um toque curto continua sendo um clique comum. */
    function arrastavel(el) {
      var ini = null, moveu = false;
      el.addEventListener("pointerdown", function (ev) {
        if (el.disabled || ev.button) return;
        ini = { x: ev.clientX, y: ev.clientY }; moveu = false;
        el.setPointerCapture(ev.pointerId);
      });
      el.addEventListener("pointermove", function (ev) {
        if (!ini) return;
        var dx = ev.clientX - ini.x, dy = ev.clientY - ini.y;
        if (!moveu && Math.abs(dx) + Math.abs(dy) < 10) return;
        moveu = true;
        el.classList.add("arrastando");
        el.style.transform = "translate(" + dx + "px," + dy + "px) scale(1.08)";
      });
      function soltar(ev) {
        if (!ini) return;
        ini = null;
        el.classList.remove("arrastando");
        el.style.transform = "";
        if (!moveu || ev.type === "pointercancel") return;
        var alvo = ctx.tela.querySelector(".montagem").getBoundingClientRect(), folga = 30;
        if (ev.clientX > alvo.left - folga && ev.clientX < alvo.right + folga && ev.clientY > alvo.top - folga && ev.clientY < alvo.bottom + folga) tocar(el.getAttribute("data-valor"));
      }
      el.addEventListener("pointerup", soltar);
      el.addEventListener("pointercancel", soltar);
      // Depois de arrastar, o navegador ainda dispara um clique: ele não conta como toque.
      el.addEventListener("click", function (ev) { if (moveu) { ev.stopPropagation(); moveu = false; } });
    }

    function tocar(v) {
      var id = parseInt(v, 10), r = S.rodada;
      var peca = r.pecas.filter(function (p) { return p.id === id; })[0];
      var el = ctx.tela.querySelector('.peca[data-valor="' + id + '"]');
      var res = L.tocar(r, id);
      if (res === "invalido") return;
      if (res === "errado") {
        BA.animar(el, "treme");
        BA.sons.tocar("erro");
        destacarDica();
        ctx.narrador.falar(peca.silaba.toLowerCase() + ". Ainda não. Tente outra sílaba.");
        return;
      }
      var vaga = ctx.tela.querySelectorAll(".vaga")[r.montadas.length - 1];
      vaga.textContent = peca.silaba;
      vaga.style.setProperty("--accent", el.style.getPropertyValue("--accent"));
      vaga.classList.add("cheia");
      el.disabled = true;
      destacarDica();
      if (res === "completo") return completou();
      BA.sons.tocar("toque");
      ctx.narrador.falar(peca.silaba.toLowerCase() + ".");
    }

    function destacarDica() {
      var id = L.dica(S.rodada);
      Array.prototype.forEach.call(ctx.tela.querySelectorAll(".peca"), function (el) {
        el.classList.toggle("dica-peca", el.getAttribute("data-valor") === String(id));
      });
    }

    function completou() {
      var r = S.rodada, palavra = L.palavra(r.item), semErro = r.erros === 0;
      if (semErro) { S.acertos++; ctx.ganharEstrela(); }
      S.hist.push({ palavra: palavra, figura: r.item.figura, ok: semErro });
      ctx.tela.querySelector(".estrelas b").textContent = ctx.estrelas();
      ctx.tela.querySelector(".montagem").classList.add("pronta");
      ctx.tela.querySelector(".palco").classList.add("festa");
      ctx.tela.querySelector(".pecas").classList.add("guardadas");
      ctx.tela.querySelector("#retorno").innerHTML = '<div class="retorno certo centro-texto"><b>' + esc(palavra) + '!</b> ' + (semErro ? "Sem nenhum erro! +1 " + BA.fig("estrela", "mini") : "Você conseguiu!") + '</div><div class="linha centro"><button class="btn" data-acao="proxima">' + (S.pos + 1 >= S.lista.length ? "Ver resultado" : "Próxima palavra") + '</button></div>';
      ctx.tela.querySelector('[data-acao="proxima"]').focus({ preventScroll: true });
      BA.sons.tocar("acerto");
      if (semErro) BA.confete(18);
      ctx.narrador.falar(palavra.toLowerCase() + "! Muito bem!");
    }

    function proxima() {
      S.pos++;
      if (S.pos >= S.lista.length) return fim();
      rodada();
    }

    function fim() {
      var tot = S.lista.length, medalha = L.medalha(S.acertos, tot);
      var r = ctx.terminar({ fase: "", acertos: S.acertos, total: tot, medalha: medalha });
      var msg = S.acertos >= 5 ? "Você é fera nas sílabas!" : S.acertos >= 3 ? "Muito bom! Continue treinando." : "Cada palavra montada é uma vitória. Vamos de novo?";
      var extra = '<div class="album">' + S.hist.map(function (x) {
        return '<div class="' + (x.ok ? "ok" : "") + '">' + BA.fig(x.figura) + '<span>' + esc(x.palavra) + '</span><small>' + (x.ok ? "sem erro" : "treinar mais") + '</small></div>';
      }).join("") + '</div>';
      render(BA.telaFim({
        cor: COR, titulo: S.acertos + " de " + tot + " palavras sem erro", msg: msg, medalha: medalha, recorde: r.recorde, extra: extra,
        botoes: [["denovo", "Jogar de novo"], ["sair", "Outro jogo"]]
      }), { denovo: comecar, sair: ctx.voltar });
      ctx.narrador.falar(S.acertos + " de " + tot + " palavras sem erro. " + msg);
    }

    comecar();
  }

  BA.registrarJogo({ id: "monte-palavra", nome: "Monte a Palavra", icone: "🧩", imagem: "quebracabeca", cor: COR, cena: "colinas", tom: "lilas", fases: 1, desc: "Junte as sílabas e forme a palavra da figura", iniciar: iniciar });
})(this);
