/* Bolhas de Contas: tela do jogo (animação, teclado na tela e teclado físico). */
(function (raiz) {
  "use strict";
  var BA = raiz.BA;
  var esc = BA.esc;

  function iniciar(ctx) {
    var L = BA.bolhas;
    var p = null, digitado = "", quadro = null, ultimo = 0, pausado = false, ativo = true;

    function render(html, acoes) { ctx.tela.innerHTML = html; BA.ligarAcoes(ctx.tela, acoes); }

    function parar() { ativo = false; if (quadro) cancelAnimationFrame(quadro); quadro = null; document.removeEventListener("keydown", tecla); }
    function sair() { parar(); ctx.voltar(); }

    function escolherNivel() {
      parar();
      var h = '<div class="topo"><button class="btn leve" data-acao="sair">← Jogos</button><div class="estrelas">⭐ ' + ctx.estrelas() + '</div></div>';
      h += '<div class="mascote" aria-hidden="true">🫧</div><h1>Bolhas de Contas</h1><p class="mut">As contas sobem dentro das bolhas. Digite o resultado e estoure a bolha antes que ela escape! Você tem 3 vidas.</p><div class="mundos">';
      L.NIVEIS.forEach(function (n) {
        h += '<button class="mundo" style="--accent:#0e8fa8" data-acao="nivel" data-valor="' + n.id + '"><span class="ic" aria-hidden="true">' + ["➕", "➖", "✖️", "➗"][n.id - 1] + '</span><span><b>Nível ' + n.id + '</b><small>' + esc(n.nome) + '</small></span></button>';
      });
      h += '</div>';
      render(h, { sair: sair, nivel: function (v) { comecar(parseInt(v, 10)); } });
    }

    function comecar(nivel) {
      p = L.novaPartida(nivel); digitado = ""; pausado = false; ativo = true;
      var h = '<div class="topo"><button class="btn leve" data-acao="sair">← Jogos</button><div class="dir"><span id="vidas"></span><span class="estrelas" id="pontos"></span><button class="btn leve peq" data-acao="pausa" id="pausa">⏸️ Pausar</button></div></div>';
      h += '<div class="campo-bolhas" id="campo" aria-live="off"></div>';
      h += '<div class="visor" id="visor" aria-live="polite"></div><div class="teclado">';
      [1, 2, 3, 4, 5, 6, 7, 8, 9].forEach(function (d) { h += '<button class="tecla" data-acao="d" data-valor="' + d + '">' + d + '</button>'; });
      h += '<button class="tecla" data-acao="apagar" aria-label="Apagar">⌫</button><button class="tecla" data-acao="d" data-valor="0">0</button><button class="tecla ok" data-acao="ok">OK</button></div>';
      render(h, {
        sair: sair,
        pausa: alternarPausa,
        d: function (v) { if (digitado.length < 3) digitado += v; mostrarVisor(); },
        apagar: function () { digitado = digitado.slice(0, -1); mostrarVisor(); },
        ok: confirmar
      });
      document.addEventListener("keydown", tecla);
      mostrarVisor(); desenhar();
      ultimo = performance.now();
      quadro = requestAnimationFrame(laco);
    }

    function tecla(ev) {
      if (!p || L.acabou(p)) return;
      if (/^[0-9]$/.test(ev.key)) { if (digitado.length < 3) digitado += ev.key; mostrarVisor(); ev.preventDefault(); }
      else if (ev.key === "Backspace") { digitado = digitado.slice(0, -1); mostrarVisor(); ev.preventDefault(); }
      else if (ev.key === "Enter") { confirmar(); ev.preventDefault(); }
      else if (ev.key === " ") { alternarPausa(); ev.preventDefault(); }
    }

    function alternarPausa() {
      pausado = !pausado;
      var b = ctx.tela.querySelector("#pausa");
      if (b) b.textContent = pausado ? "▶️ Continuar" : "⏸️ Pausar";
      ultimo = performance.now();
    }

    function mostrarVisor(msg) {
      var v = ctx.tela.querySelector("#visor");
      if (v) v.textContent = msg || (digitado ? digitado : "Digite o resultado");
    }

    function confirmar() {
      if (!digitado) return;
      var b = L.responder(p, digitado);
      if (b) { ctx.ganharEstrela(); mostrarVisor("💥 " + b.conta.texto + " = " + b.conta.resposta); }
      else mostrarVisor("Nenhuma bolha tem " + digitado + ". Tente de novo!");
      digitado = "";
      setTimeout(function () { if (ativo) mostrarVisor(); }, 1200);
      desenhar();
    }

    function laco(agora) {
      if (!ativo) return;
      var dt = Math.min(0.1, (agora - ultimo) / 1000);
      ultimo = agora;
      if (!pausado) {
        var eventos = L.passo(p, dt);
        eventos.forEach(function (e) {
          if (e.tipo === "nova" && ctx.lerAuto()) ctx.narrador.falar(e.bolha.conta.texto);
          if (e.tipo === "escapou") mostrarVisor("Ops! " + e.bolha.conta.texto + " = " + e.bolha.conta.resposta);
        });
        desenhar();
      }
      if (L.acabou(p)) return fim();
      quadro = requestAnimationFrame(laco);
    }

    function desenhar() {
      var campo = ctx.tela.querySelector("#campo");
      if (!campo) return;
      var h = "";
      p.bolhas.forEach(function (b) {
        h += '<div class="bolha" style="left:' + (b.x * 100) + '%;bottom:' + (b.y * 100) + '%">' + esc(b.conta.texto) + '</div>';
      });
      campo.innerHTML = h;
      ctx.tela.querySelector("#vidas").textContent = "❤️".repeat(p.vidas) + "🤍".repeat(Math.max(0, 3 - p.vidas));
      ctx.tela.querySelector("#pontos").textContent = "⭐ " + ctx.estrelas() + " · " + p.pontos + " pts";
    }

    function fim() {
      parar();
      ctx.terminar({ fase: "nivel-" + p.nivel, acertos: p.acertos, total: p.total });
      var venceu = p.vidas > 0;
      var msg = venceu ? (p.acertos === p.total ? "Nenhuma bolha escapou. Incrível!" : "Você chegou ao fim! Treine para não deixar escapar nenhuma.") : "As bolhas escaparam desta vez. Vamos tentar de novo?";
      var h = '<div class="painel" style="--accent:#0e8fa8"><div class="grande" aria-hidden="true">' + (venceu ? "🏆" : "🌱") + '</div><h2 style="text-align:center">' + p.acertos + ' de ' + p.total + ' bolhas estouradas</h2><p style="text-align:center">' + msg + '</p><p style="text-align:center" class="mut">' + p.pontos + ' pontos · nível ' + p.nivel + '</p>';
      h += '<div class="linha"><button class="btn" data-acao="denovo">Jogar de novo</button><button class="btn leve" data-acao="niveis">Trocar de nível</button><button class="btn leve" data-acao="sair">Outro jogo</button></div></div>';
      var nivel = p.nivel;
      render(h, { denovo: function () { comecar(nivel); }, niveis: escolherNivel, sair: sair });
      ctx.narrador.falar(p.acertos + " de " + p.total + " bolhas estouradas. " + msg);
    }

    escolherNivel();
  }

  BA.registrarJogo({ id: "bolhas-contas", nome: "Bolhas de Contas", icone: "🫧", cor: "#0e8fa8", desc: "Resolva as contas e estoure as bolhas antes que escapem", iniciar: iniciar });
})(this);
