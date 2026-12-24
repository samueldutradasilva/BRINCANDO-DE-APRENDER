/* Telas gerais: escolha de aluno, menu de jogos, configurações (voz e modo escolar) e painel do professor. */
(function (raiz) {
  "use strict";
  var BA = raiz.BA;
  var esc = BA.esc;
  var E = BA.escola;
  var app = document.getElementById("app");
  var armazenamento = null;
  try { armazenamento = raiz.localStorage; } catch (e) { armazenamento = null; }

  var estado = E.carregar(armazenamento);
  var alunoAtual = null;
  var AVATARES = ["raposa", "leao", "coelho", "pinguim", "sapo", "urso", "gato", "polvo", "macaco", "tartaruga", "cachorro", "baleia"];
  var telaAtual = null;
  var confirmandoApagar = false;

  var narrador = new BA.voz.Narrador({
    synth: raiz.speechSynthesis,
    Utterance: raiz.SpeechSynthesisUtterance,
    setTimeout: function (f, ms) { return raiz.setTimeout(f, ms); }
  }, estado.voz);

  // O Chrome carrega a lista de vozes depois; refaz a tela de configurações quando chegar.
  if (raiz.speechSynthesis && raiz.speechSynthesis.addEventListener) {
    raiz.speechSynthesis.addEventListener("voiceschanged", function () { if (telaAtual === "config") configuracoes(); });
  }

  BA.sons.ligar(estado.som);

  function idAluno() { return alunoAtual ? alunoAtual.id : null; }
  function estrelas() { return E.progressoDe(estado, idAluno()).estrelas; }
  function avatar(aluno) { return BA.fig(AVATARES[aluno.id % AVATARES.length], "avatar"); }

  function salvar() { E.salvar(armazenamento, estado); narrador.opcoes = Object.assign(narrador.opcoes, estado.voz); }
  function render(html, acoes) { app.innerHTML = html; BA.ligarAcoes(app, acoes || {}); app.scrollTop = 0; raiz.scrollTo && raiz.scrollTo(0, 0); }
  function nomesJogos() { var m = {}; BA.listarJogos().forEach(function (j) { m[j.id] = j.nome; }); return m; }
  function precisaEscolherAluno() { return estado.modo === "escola" && estado.alunos.length > 0 && !alunoAtual; }

  function inicio() {
    narrador.parar();
    if (precisaEscolherAluno()) return escolherAluno();
    menu();
  }

  function escolherAluno() {
    telaAtual = "alunos";
    BA.cena("colinas");
    var h = '<div class="topo"><h1>Quem vai jogar?</h1><button class="btn leve" data-acao="config">⚙️ Professor</button></div>';
    if (estado.turma) h += '<p>' + esc(estado.turma) + '</p>';
    h += '<div class="alunos">';
    estado.alunos.forEach(function (a) { h += '<button class="aluno" data-acao="aluno" data-valor="' + a.id + '">' + avatar(a) + '<span>' + esc(a.nome) + '</span></button>'; });
    h += '</div>';
    render(h, {
      aluno: function (v) { alunoAtual = E.buscarAluno(estado, parseInt(v, 10)); menu(); },
      config: function () { comPin(configuracoes); }
    });
  }

  function menu() {
    telaAtual = "menu";
    BA.cena("colinas");
    var h = '<div class="topo">' + BA.contadorEstrelas(estrelas()) + '<div class="dir">';
    if (alunoAtual) h += '<span class="quem">' + avatar(alunoAtual) + esc(alunoAtual.nome) + '</span><button class="btn leve" data-acao="trocar">Trocar</button>';
    h += '<button class="btn leve redondo" data-acao="som" aria-pressed="' + estado.som + '" aria-label="Efeitos sonoros">' + (estado.som ? "🔊" : "🔇") + '</button><button class="btn leve redondo" data-acao="config" aria-label="Configurações">⚙️</button></div></div>';
    h += '<header class="capa">' + BA.fig("mochila", "mascote") + '<div><h1>Brincando de Aprender</h1><p>Escolha um jogo para começar.</p></div></header><div class="lista-jogos">';
    var visiveis = BA.listarJogos().filter(function (j) { return E.jogoLiberado(estado, j.id); });
    visiveis.forEach(function (j, i) {
      var feitas = E.contarMedalhas(estado, idAluno(), j.id);
      h += '<button class="cartao-jogo" style="--accent:' + esc(j.cor) + ';--i:' + i + '" data-acao="jogar" data-valor="' + esc(j.id) + '">' + BA.fig(j.imagem, "retrato") + '<b>' + esc(j.nome) + '</b><small>' + esc(j.desc) + '</small><span class="conquistas">' + BA.fig("ouro") + feitas + ' de ' + j.fases + (j.fases === 1 ? " medalha" : " medalhas") + '</span></button>';
    });
    if (!visiveis.length) h += '<p class="painel">Nenhum jogo liberado. Peça ao professor para liberar nas configurações.</p>';
    h += '</div>';
    if (BA.pwa && BA.pwa.podeInstalar()) h += '<div class="linha"><button class="btn leve" data-acao="instalar">📲 Instalar o jogo neste aparelho</button></div>';
    if (!narrador.disponivel()) h += '<p class="dica">Este navegador não tem leitura em voz alta. Os jogos funcionam normalmente, só sem o botão de ouvir.</p>';
    render(h, {
      jogar: abrirJogo,
      instalar: function () { BA.pwa.instalar(); },
      som: function () { estado.som = !estado.som; BA.sons.ligar(estado.som); salvar(); menu(); BA.sons.tocar("acerto"); },
      trocar: function () { alunoAtual = null; inicio(); },
      config: function () { comPin(configuracoes); }
    });
  }

  function abrirJogo(id) {
    var jogo = BA.buscarJogo(id);
    if (!jogo || !E.jogoLiberado(estado, id)) return menu();
    telaAtual = "jogo";
    BA.cena(jogo.cena, jogo.tom);
    var ctx = {
      tela: app,
      narrador: narrador,
      lerAuto: function () { return !!estado.voz.lerAuto; },
      estrelas: estrelas,
      ganharEstrela: function () { E.progressoDe(estado, idAluno()).estrelas++; salvar(); },
      medalha: function (fase) { return E.medalhaDe(estado, idAluno(), id, fase); },
      terminar: function (r) {
        E.registrarResultado(estado, { alunoId: idAluno(), jogo: id, fase: r.fase, acertos: r.acertos, total: r.total });
        var recorde = E.registrarMedalha(estado, idAluno(), id, r.fase, r.medalha);
        salvar();
        return { recorde: recorde };
      },
      voltar: inicio
    };
    jogo.iniciar(ctx);
  }

  /* Pede o PIN antes de abrir área do professor, quando o modo escolar tem PIN. */
  function comPin(destino) {
    if (estado.modo !== "escola" || !estado.pinHash) return destino();
    telaAtual = "pin";
    BA.cena("colinas");
    var h = '<div class="topo"><button class="btn leve" data-acao="voltar">← Voltar</button></div><div class="painel"><h2>Área do professor</h2><label class="campo"><span>Digite o PIN</span><input type="password" inputmode="numeric" autocomplete="off" id="pin" maxlength="8"></label><p id="erro-pin" class="mut" role="alert"></p><div class="linha"><button class="btn" data-acao="entrar">Entrar</button></div></div>';
    render(h, {
      voltar: inicio,
      entrar: function () {
        var v = app.querySelector("#pin").value;
        if (E.conferirPin(estado, v)) destino();
        else { app.querySelector("#erro-pin").textContent = "PIN incorreto."; app.querySelector("#pin").value = ""; }
      }
    });
    var campo = app.querySelector("#pin");
    campo.focus();
    campo.addEventListener("keydown", function (ev) { if (ev.key === "Enter") app.querySelector('[data-acao="entrar"]').click(); });
  }

  function configuracoes() {
    telaAtual = "config";
    BA.cena("colinas");
    var vozes = BA.voz.vozesPortugues(narrador.vozes());
    var atual = narrador.vozAtual();
    var h = '<div class="topo"><button class="btn leve" data-acao="voltar">← Voltar</button><h2 style="margin:0">Configurações</h2></div>';

    h += '<div class="painel"><h3>🔊 Voz</h3>';
    if (!narrador.disponivel()) {
      h += '<p class="dica">Este navegador não oferece leitura em voz alta.</p>';
    } else {
      h += '<label class="campo"><span>Voz</span><select id="voz">';
      if (!vozes.length) h += '<option value="">(nenhuma voz em português encontrada)</option>';
      vozes.forEach(function (v) {
        h += '<option value="' + esc(v.name) + '"' + (atual && v.name === atual.name ? " selected" : "") + '>' + esc(v.name) + ' (' + esc(v.lang) + ')</option>';
      });
      h += '</select></label>';
      h += '<label class="campo"><span>Velocidade: <b id="vel-txt">' + estado.voz.velocidade.toFixed(2).replace(".", ",") + '</b></span><input type="range" id="vel" min="0.6" max="1.2" step="0.05" value="' + estado.voz.velocidade + '"></label>';
      h += '<label class="campo" style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="auto"' + (estado.voz.lerAuto ? " checked" : "") + '> Ler as perguntas automaticamente</label>';
      h += '<div class="linha"><button class="btn" data-acao="testar">▶️ Testar voz</button></div>';
      if (BA.voz.vozFraca(atual)) {
        h += '<div class="dica"><b>A voz está robótica?</b> No Linux (inclusive Zorin OS), instale uma voz melhor: no terminal, <code>sudo apt install rhvoice rhvoice-brazilian-portuguese speech-dispatcher-rhvoice</code> e reinicie o navegador. No Chrome, a voz "Google português do Brasil" funciona com internet. No Windows, o Edge traz as vozes "Francisca" e "Antonio" (Natural).</div>';
      }
    }
    h += '</div>';

    h += '<div class="painel"><h3>🏫 Modo</h3><div class="linha">';
    h += '<label><input type="radio" name="modo" value="casa"' + (estado.modo === "casa" ? " checked" : "") + '> Casa (um jogador)</label>';
    h += '<label><input type="radio" name="modo" value="escola"' + (estado.modo === "escola" ? " checked" : "") + '> Escola (turma)</label></div>';

    if (estado.modo === "escola") {
      h += '<label class="campo"><span>Nome da turma</span><input type="text" id="turma" maxlength="60" value="' + esc(estado.turma) + '" placeholder="Ex.: 4º ano B"></label>';
      h += '<h3>Alunos (' + estado.alunos.length + ')</h3><div class="linha" style="flex-wrap:nowrap"><input type="text" id="novo-aluno" maxlength="40" placeholder="Nome do aluno"><button class="btn" data-acao="add-aluno">Adicionar</button></div><p id="msg-aluno" class="mut peq" role="alert"></p>';
      estado.alunos.forEach(function (a) {
        h += '<div class="item"><span>' + esc(a.nome) + '</span><button class="btn leve peq" data-acao="rem-aluno" data-valor="' + a.id + '" aria-label="Remover ' + esc(a.nome) + '">Remover</button></div>';
      });
      h += '<h3>Jogos liberados</h3>';
      BA.listarJogos().forEach(function (j) {
        h += '<label class="campo" style="display:flex;gap:8px;align-items:center;margin:4px 0"><input type="checkbox" class="liberado" value="' + esc(j.id) + '"' + (E.jogoLiberado(estado, j.id) ? " checked" : "") + '> ' + BA.fig(j.imagem, "mini") + ' ' + esc(j.nome) + '</label>';
      });
      h += '<h3>PIN do professor</h3><p class="mut peq">' + (estado.pinHash ? "PIN definido. Digite outro para trocar." : "Sem PIN: qualquer pessoa pode abrir esta tela.") + ' O PIN evita que os alunos mexam por acidente; não é uma senha forte.</p>';
      h += '<div class="linha" style="flex-wrap:nowrap"><input type="password" inputmode="numeric" id="novo-pin" maxlength="8" placeholder="4 a 8 números" autocomplete="new-password"><button class="btn" data-acao="pin">Salvar PIN</button></div><p id="msg-pin" class="mut peq" role="alert"></p>';
      h += '<div class="linha"><button class="btn" data-acao="painel">📊 Ver resultados da turma</button></div>';
    }
    h += '</div><p class="nota peq">Os dados ficam só neste navegador, neste computador.</p>';

    render(h, {
      voltar: function () { inicio(); },
      testar: function () { narrador.falar("Olá! Uma camiseta custa R$ 50 e tem 20% de desconto. O ônibus chega às 15h05."); },
      "add-aluno": function () {
        var campo = app.querySelector("#novo-aluno");
        var novo = E.adicionarAluno(estado, campo.value);
        if (!novo) { app.querySelector("#msg-aluno").textContent = "Digite um nome que ainda não esteja na lista."; return; }
        salvar(); configuracoes(); app.querySelector("#novo-aluno").focus();
      },
      "rem-aluno": function (v) {
        var id = parseInt(v, 10);
        if (alunoAtual && alunoAtual.id === id) alunoAtual = null;
        E.removerAluno(estado, id); salvar(); configuracoes();
      },
      pin: function () {
        var v = app.querySelector("#novo-pin").value;
        if (!E.definirPin(estado, v)) { app.querySelector("#msg-pin").textContent = "Use de 4 a 8 números."; return; }
        salvar(); configuracoes(); app.querySelector("#msg-pin").textContent = "PIN salvo.";
      },
      painel: painel
    });

    var selVoz = app.querySelector("#voz");
    if (selVoz) selVoz.addEventListener("change", function () { estado.voz.nomeVoz = selVoz.value; salvar(); narrador.falar("Esta é a voz escolhida."); });
    var vel = app.querySelector("#vel");
    if (vel) vel.addEventListener("change", function () {
      estado.voz.velocidade = parseFloat(vel.value); salvar();
      app.querySelector("#vel-txt").textContent = estado.voz.velocidade.toFixed(2).replace(".", ",");
      narrador.falar("Esta é a nova velocidade.");
    });
    var auto = app.querySelector("#auto");
    if (auto) auto.addEventListener("change", function () { estado.voz.lerAuto = auto.checked; salvar(); });
    Array.prototype.forEach.call(app.querySelectorAll('input[name="modo"]'), function (r) {
      r.addEventListener("change", function () { estado.modo = r.value; if (r.value === "casa") alunoAtual = null; salvar(); configuracoes(); });
    });
    var turma = app.querySelector("#turma");
    if (turma) turma.addEventListener("change", function () { estado.turma = turma.value.replace(/\s+/g, " ").trim().slice(0, 60); salvar(); });
    var novoAluno = app.querySelector("#novo-aluno");
    if (novoAluno) novoAluno.addEventListener("keydown", function (ev) { if (ev.key === "Enter") app.querySelector('[data-acao="add-aluno"]').click(); });
    Array.prototype.forEach.call(app.querySelectorAll(".liberado"), function (c) {
      c.addEventListener("change", function () {
        estado.jogosLiberados = Array.prototype.filter.call(app.querySelectorAll(".liberado"), function (x) { return x.checked; }).map(function (x) { return x.value; });
        salvar();
      });
    });
  }

  function painel() {
    telaAtual = "painel";
    var jogos = BA.listarJogos();
    var res = E.resumo(estado);
    var h = '<div class="topo"><button class="btn leve" data-acao="voltar">← Configurações</button><h2 style="margin:0">Resultados</h2></div><div class="painel">';
    if (estado.turma) h += '<p><b>' + esc(estado.turma) + '</b></p>';
    if (!estado.alunos.length) h += '<p class="mut">Cadastre alunos para ver os resultados por aluno.</p>';
    else {
      h += '<table><thead><tr><th>Aluno</th>';
      jogos.forEach(function (j) { h += '<th>' + esc(j.nome) + '</th>'; });
      h += '</tr></thead><tbody>';
      estado.alunos.forEach(function (a) {
        h += '<tr><td>' + esc(a.nome) + '</td>';
        jogos.forEach(function (j) {
          var r = res[a.id] && res[a.id][j.id];
          h += '<td>' + (r ? Math.round(100 * r.acertos / Math.max(1, r.total)) + '% <span class="mut peq">(' + r.partidas + (r.partidas === 1 ? " partida" : " partidas") + ')</span>' : '<span class="mut">–</span>') + '</td>';
        });
        h += '</tr>';
      });
      h += '</tbody></table>';
    }
    h += '<div class="linha"><button class="btn" data-acao="csv">⬇️ Exportar CSV</button>';
    h += confirmandoApagar
      ? '<button class="btn perigo" data-acao="apagar-sim">Confirmar: apagar tudo</button><button class="btn leve" data-acao="apagar-nao">Cancelar</button>'
      : '<button class="btn leve" data-acao="apagar">Apagar resultados e medalhas</button>';
    h += '</div></div>';
    render(h, {
      voltar: function () { confirmandoApagar = false; configuracoes(); },
      csv: baixarCSV,
      apagar: function () { confirmandoApagar = true; painel(); },
      "apagar-nao": function () { confirmandoApagar = false; painel(); },
      "apagar-sim": function () { confirmandoApagar = false; E.apagarResultados(estado); salvar(); painel(); }
    });
  }

  function baixarCSV() {
    var csv = E.exportarCSV(estado, nomesJogos());
    var blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "resultados-" + new Date().toISOString().slice(0, 10) + ".csv";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }

  if (BA.pwa) BA.pwa.aoMudar(function () { if (telaAtual === "menu") menu(); });

  BA.app = { inicio: inicio, estado: function () { return estado; } };
  inicio();
})(this);
