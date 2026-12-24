/* Bolhas de Contas: tela do jogo (fundo do mar, animação, teclado na tela e teclado físico). */
(function (raiz) {
  "use strict";
  var BA = raiz.BA;
  var esc = BA.esc;
  var COR = "#0b7f97";
  var MORADORES = '<div class="moradores" aria-hidden="true">' + BA.fig("peixe", "nada p1") + BA.fig("baiacu", "nada p2") +
    BA.fig("coral", "fundo f1") + BA.fig("caranguejo", "fundo f2") + BA.fig("concha", "fundo f3") + '</div>';

  function iniciar(ctx) {
    var L = BA.bolhas;
    var p = null, digitado = "", quadro = null, ultimo = 0, ativo = false;
    var pausado = false, contando = false, timerAviso = null, timerContagem = null;
    var els = {}; // id da bolha -> elemento

    function render(html, acoes) { ctx.tela.innerHTML = html; BA.ligarAcoes(ctx.tela, acoes); }
    function $(sel) { return ctx.tela.querySelector(sel); }

    function parar() {
      ativo = false;
      if (quadro) cancelAnimationFrame(quadro);
      clearTimeout(timerAviso); clearTimeout(timerContagem);
      document.removeEventListener("visibilitychange", aoEsconder);
    }
    function sair() { parar(); ctx.voltar(); }
    function aoEsconder() { if (document.hidden && !pausado) alternarPausa(); }

    function escolherNivel() {
      parar();
      var h = BA.topo("sair", "Jogos", BA.contadorEstrelas(ctx.estrelas()));
      h += '<div class="abertura">' + BA.fig("polvo", "mascote") + '<div><h1>Bolhas de Contas</h1><p>Digite o resultado e estoure a bolha antes que ela chegue à superfície. Você tem 3 vidas.</p></div></div>';
      h += '<div class="regras"><span>' + BA.fig("fogo") + 'Acertos seguidos valem até 3x</span><span>' + BA.fig("gelo") + 'Deixa tudo devagar</span><span>' + BA.fig("coracao") + 'Recupera uma vida</span></div><div class="mundos">';
      L.NIVEIS.forEach(function (n) {
        h += '<button class="mundo" style="--accent:' + COR + '" data-acao="nivel" data-valor="' + n.id + '"><span class="sinal" aria-hidden="true">' + ["+", "−", "×", "÷"][n.id - 1] + '</span><span><b>Nível ' + n.id + '</b><small>' + esc(n.nome) + '</small></span>' + BA.selo(ctx.medalha("nivel-" + n.id)) + '</button>';
      });
      render(h + '</div>', { sair: sair, nivel: function (v) { comecar(parseInt(v, 10)); } });
    }

    function comecar(nivel) {
      p = L.novaPartida(nivel); digitado = ""; pausado = false; ativo = true; els = {};
      var h = '<div class="jogo-bolhas"><div class="topo"><button class="btn leve" data-acao="sair" aria-label="Voltar aos jogos">←</button><span id="vidas" class="vidas"></span><div class="dir"><span class="pontos"><b id="pontos">0</b> pts</span><button class="btn leve" data-acao="pausa" id="pausa" aria-label="Pausar">⏸</button></div></div>';
      h += '<div class="campo-bolhas" id="campo" aria-live="off">' + MORADORES + '<div id="bolhas"></div><div class="superficie" aria-hidden="true"></div><div class="combo" id="combo"></div><div class="aviso" id="aviso"></div></div>';
      h += '<div class="comandos"><div class="barra" aria-hidden="true"><i id="avanco" style="width:0"></i></div><div class="visor" id="visor" aria-live="polite"></div><div class="teclado">';
      [1, 2, 3, 4, 5, 6, 7, 8, 9].forEach(function (d) { h += '<button class="tecla" data-acao="d" data-valor="' + d + '">' + d + '</button>'; });
      h += '<button class="tecla" data-acao="apagar" aria-label="Apagar">⌫</button><button class="tecla" data-acao="d" data-valor="0">0</button><button class="tecla ok" data-acao="ok">OK</button></div></div></div>';
      render(h, { sair: sair, pausa: soltarFoco(alternarPausa), d: soltarFoco(digitar), apagar: soltarFoco(apagar), ok: soltarFoco(confirmar) });
      BA.aoTeclar(tecla);
      document.addEventListener("visibilitychange", aoEsconder);
      mostrarVisor(); placar();
      contagem(3);
      ultimo = performance.now();
      quadro = requestAnimationFrame(laco);
    }

    /* Quem clica com mouse ou dedo e depois digita usa Enter para responder, não para apertar de novo o botão clicado. */
    function soltarFoco(f) { return function (v, el, ev) { if (ev.detail) el.blur(); f(v); }; }

    function contagem(n) {
      contando = n > 0;
      aviso(n > 0 ? '<b class="numero">' + n + '</b>' : "");
      if (!contando) return;
      BA.sons.tocar("contagem");
      timerContagem = setTimeout(function () { contagem(n - 1); }, 700);
    }

    function aviso(html) { var a = $("#aviso"); a.innerHTML = html; a.classList.toggle("visivel", !!html); }

    function tecla(ev) {
      if (!ativo) return;
      var noBotao = document.activeElement && document.activeElement.tagName === "BUTTON";
      if (/^[0-9]$/.test(ev.key)) digitar(ev.key);
      else if (ev.key === "Backspace") apagar();
      else if (ev.key === "Enter" && (digitado || !noBotao)) confirmar();
      else if (ev.key === " " && !noBotao) alternarPausa();
      else return;
      ev.preventDefault();
    }

    function digitar(d) {
      if (pausado || contando || digitado.length >= 3) return;
      digitado += d;
      mostrarVisor();
      if (L.prontoParaEstourar(p, digitado)) confirmar();
    }
    function apagar() { digitado = digitado.slice(0, -1); mostrarVisor(); }

    function alternarPausa() {
      if (contando) return;
      pausado = !pausado;
      $("#campo").classList.toggle("pausado", pausado);
      aviso(pausado ? '<b>Pausado</b><button class="btn" data-acao="pausa">▶ Continuar</button>' : "");
      $("#pausa").textContent = pausado ? "▶" : "⏸";
      $("#pausa").setAttribute("aria-label", pausado ? "Continuar" : "Pausar");
      ultimo = performance.now();
    }

    function mostrarVisor(msg, classe) {
      var v = $("#visor");
      clearTimeout(timerAviso);
      v.className = "visor" + (msg ? " " + classe : digitado ? "" : " vazio");
      v.textContent = msg || digitado || "Digite o resultado";
      if (msg) timerAviso = setTimeout(function () { mostrarVisor(); }, 1500);
    }

    function confirmar() {
      if (!digitado || pausado || contando) return;
      var valor = digitado, b = L.responder(p, valor);
      digitado = "";
      if (b) {
        ctx.ganharEstrela();
        mostrarVisor(b.conta.texto + " = " + b.conta.resposta, "certo");
        estourar(b);
        if (b.tipo !== "comum") BA.sons.tocar("especial");
        else BA.sons.tocar(p.combo === 3 || p.combo === 6 ? "combo" : "estouro");
      } else {
        mostrarVisor("Nenhuma bolha dá " + valor, "errado");
        BA.sons.tocar("erro");
      }
      placar();
    }

    function estourar(b) {
      var el = els[b.id];
      if (!el) return;
      delete els[b.id];
      el.insertAdjacentHTML("beforeend", '<i class="gota g1"></i><i class="gota g2"></i><i class="gota g3"></i><i class="gota g4"></i><i class="gota g5"></i><i class="gota g6"></i><b class="ganho">+' + b.ganhou + '</b>');
      el.classList.add("estourou");
      setTimeout(function () { el.remove(); }, 750);
    }

    function laco(agora) {
      if (!ativo) return;
      var dt = Math.min(0.1, (agora - ultimo) / 1000);
      ultimo = agora;
      if (!pausado && !contando) {
        L.passo(p, dt).forEach(function (e) {
          if (e.tipo === "nova") { criar(e.bolha); if (ctx.lerAuto()) ctx.narrador.falar(e.bolha.conta.texto); }
          if (e.tipo === "escapou") escapou(e.bolha);
        });
        mover();
      }
      if (L.acabou(p)) { ativo = false; timerContagem = setTimeout(fim, 800); return; }
      quadro = requestAnimationFrame(laco);
    }

    function criar(b) {
      var el = document.createElement("div");
      el.className = "bolha " + b.tipo;
      el.style.left = (b.x * 100) + "%";
      el.innerHTML = '<div class="esfera">' + (b.tipo === "comum" ? "" : BA.fig(b.tipo)) + '<span>' + esc(b.conta.texto) + '</span></div>';
      $("#bolhas").appendChild(el);
      els[b.id] = el;
    }

    function escapou(b) {
      var el = els[b.id];
      delete els[b.id];
      if (el) { el.classList.add("escapou"); setTimeout(function () { el.remove(); }, 500); }
      mostrarVisor("Escapou! " + b.conta.texto + " = " + b.conta.resposta, "errado");
      BA.animar($("#campo"), "treme");
      BA.sons.tocar("escapou");
      placar();
    }

    function mover() {
      var altura = $("#campo").clientHeight;
      p.bolhas.forEach(function (b) {
        var el = els[b.id];
        el.style.transform = "translate3d(-50%," + (-b.y * altura).toFixed(1) + "px,0)";
        el.classList.toggle("perigo", b.y > 0.75);
      });
      $("#campo").classList.toggle("congelado", p.gelo > 0);
    }

    function placar() {
      var h = "";
      for (var i = 0; i < 3; i++) h += BA.fig("coracao", i < p.vidas ? "" : "perdida");
      $("#vidas").innerHTML = h;
      $("#vidas").setAttribute("aria-label", p.vidas + " vidas");
      $("#pontos").textContent = p.pontos;
      $("#avanco").style.width = ((p.acertos + p.escaparam) / p.total * 100) + "%";
      var mult = L.multiplicador(p.combo), c = $("#combo"), texto = mult > 1 ? BA.fig("fogo") + p.combo + " seguidas · " + mult + "x" : "";
      if (c.innerHTML !== texto) { c.innerHTML = texto; if (texto) BA.animar(c, "pulsa"); }
    }

    function fim() {
      parar();
      var nivel = p.nivel, medalha = L.medalha(p);
      var r = ctx.terminar({ fase: "nivel-" + nivel, acertos: p.acertos, total: p.total, medalha: medalha });
      var msg = medalha === 3 ? "Nenhuma bolha escapou. Incrível!" : medalha === 2 ? "Você chegou ao fim! Treine para não deixar escapar nenhuma." : "As bolhas escaparam desta vez. Vamos tentar de novo?";
      var extra = '<p class="numeros"><span><b>' + p.pontos + '</b> pontos</span><span><b>' + p.melhorCombo + '</b> acertos seguidos</span></p>';
      if (p.perdidas.length) extra += '<p class="mut">Para treinar:</p><div class="etiquetas">' + p.perdidas.map(function (c) { return '<span>' + esc(c.texto) + ' = <b>' + c.resposta + '</b></span>'; }).join("") + '</div>';
      var proximo = medalha >= 2 && nivel < L.NIVEIS.length;
      render(BA.telaFim({
        cor: COR, titulo: p.acertos + " de " + p.total + " bolhas estouradas", msg: msg, medalha: medalha, recorde: r.recorde, extra: extra,
        botoes: (proximo ? [["proximo", "Próximo nível"]] : []).concat([["denovo", "Jogar de novo"], ["niveis", "Níveis"], ["sair", "Outro jogo"]])
      }), { proximo: function () { comecar(nivel + 1); }, denovo: function () { comecar(nivel); }, niveis: escolherNivel, sair: sair });
      ctx.narrador.falar(p.acertos + " de " + p.total + " bolhas estouradas. " + msg);
    }

    escolherNivel();
  }

  BA.registrarJogo({ id: "bolhas-contas", nome: "Bolhas de Contas", icone: "🫧", imagem: "polvo", cor: COR, cena: "mar", fases: 4, desc: "Resolva as contas e estoure as bolhas antes que escapem", iniciar: iniciar });
})(this);
