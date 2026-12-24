/* Peças visuais usadas por todos os jogos: ilustrações, cenários, confete e tela de resultado. */
(function (raiz) {
  "use strict";
  var BA = raiz.BA;
  var esc = BA.esc;
  var NOMES_MEDALHA = ["", "bronze", "prata", "ouro"];

  /* Ilustração de imagens/. Sem `alt`, é decorativa e o leitor de tela ignora. */
  BA.fig = function (nome, classe, alt) {
    return '<img class="fig ' + (classe || "") + '" src="imagens/' + esc(nome) + '.webp" width="256" height="256" draggable="false" alt="' + esc(alt || "") + '">';
  };

  /* Medalha conquistada (1 a 3) ou o lugar vazio dela. */
  BA.selo = function (medalha) {
    return medalha ? BA.fig(NOMES_MEDALHA[medalha], "selo", "Medalha de " + NOMES_MEDALHA[medalha]) : '<span class="selo vazio" aria-hidden="true"></span>';
  };

  BA.contadorEstrelas = function (n) { return '<div class="estrelas" aria-label="' + n + ' estrelas">' + BA.fig("estrela") + '<b>' + n + '</b></div>'; };

  BA.topo = function (acao, texto, direita) {
    return '<div class="topo"><button class="btn leve" data-acao="' + acao + '">← ' + esc(texto) + '</button><div class="dir">' + (direita || "") + '</div></div>';
  };

  BA.semMovimento = function () { return !!(raiz.matchMedia && raiz.matchMedia("(prefers-reduced-motion: reduce)").matches); };

  /* ---------- Cenários ---------- */
  function nuvem(x, y, e, classe) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + e + ')"><g class="nuvem ' + classe + '"><ellipse cx="0" cy="0" rx="70" ry="30"/><circle cx="-26" cy="-18" r="30"/><circle cx="18" cy="-28" r="38"/></g></g>';
  }
  function arvore(x, y, e) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + e + ')"><rect class="tronco" x="-6" y="-24" width="12" height="34" rx="5"/><circle class="copa" cx="0" cy="-52" r="34"/><circle class="copa clara" cx="-9" cy="-61" r="17"/></g>';
  }
  function flor(x, y) { return '<g transform="translate(' + x + ' ' + y + ')"><circle class="petala" r="8"/><circle class="miolo-flor" r="3.4"/></g>'; }
  function estrelinhas(n) {
    var h = "";
    for (var i = 0; i < n; i++) h += '<circle class="astro a' + (i % 3) + '" cx="' + (i * 197 % 1440) + '" cy="' + (i * 131 % 620) + '" r="' + (1.6 + i % 3) + '"/>';
    return h;
  }
  function alga(x, alt, classe) {
    var p = "M" + x + " 900", y = 900, lado = 1;
    while (y > 900 - alt) { p += " q" + (lado * 26) + " -30 0 -60"; y -= 60; lado = -lado; }
    return '<path class="alga ' + classe + '" d="' + p + '"/>';
  }
  function svg(miolo) { return '<svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' + miolo + '</svg>'; }

  var CENAS = {
    colinas: function () {
      return svg('<g class="noturno">' + estrelinhas(40) + '</g><circle class="astro-rei" cx="1100" cy="130" r="60"/>' +
        nuvem(570, 150, 1, "n1") + nuvem(860, 250, 0.7, "n2") + nuvem(180, 210, 1.1, "n2") + nuvem(1220, 170, 1.2, "n1") +
        '<path class="m1" d="M0 640 Q180 500 380 610 T760 590 T1120 600 T1440 560 V900 H0Z"/>' + arvore(610, 598, 0.8) + arvore(1010, 580, 0.9) + arvore(240, 560, 1) +
        '<path class="m2" d="M0 720 Q240 620 500 710 T960 690 T1440 700 V900 H0Z"/>' + arvore(860, 700, 1.3) + arvore(1240, 690, 1.2) + arvore(90, 700, 1.4) +
        '<path class="m3" d="M0 810 Q300 740 640 800 T1200 790 T1440 800 V900 H0Z"/>' +
        [[540, 835], [610, 868], [700, 842], [790, 866], [880, 838], [300, 830], [180, 862], [1090, 846], [1260, 864]].map(function (f) { return flor(f[0], f[1]); }).join(""));
    },
    mar: function () {
      return svg('<g class="raios"><path d="M420 0 L560 0 L380 900 L120 900Z"/><path d="M700 0 L790 0 L800 900 L600 900Z"/><path d="M960 0 L1080 0 L1330 900 L1090 900Z"/></g>' +
        '<path class="rocha" d="M0 760 Q120 640 260 730 T520 760 T800 720 T1100 760 T1440 690 V900 H0Z"/>' +
        alga(120, 240, "v1") + alga(170, 170, "v2") + alga(560, 150, "v2") + alga(905, 180, "v1") + alga(1270, 260, "v1") + alga(1330, 180, "v2") +
        '<path class="areia" d="M0 840 Q220 800 480 838 T960 832 T1440 826 V900 H0Z"/>');
    },
    magia: function () {
      return svg(estrelinhas(70) + '<circle class="luar" cx="1110" cy="150" r="60"/><circle class="luar sombra" cx="1136" cy="134" r="52"/>' +
        '<path class="m1" d="M0 660 Q220 540 460 640 T900 620 T1440 600 V900 H0Z"/><path class="m2" d="M0 760 Q300 660 640 750 T1180 730 T1440 750 V900 H0Z"/>');
    }
  };

  /* Troca o cenário de fundo. `tom` escolhe a paleta no CSS. */
  BA.cena = function (nome, tom) {
    var el = document.getElementById("cena"), chave = nome + "-" + (tom || "dia");
    if (!el || el.getAttribute("data-chave") === chave) return;
    el.setAttribute("data-chave", chave);
    document.body.setAttribute("data-cena", nome);
    document.body.setAttribute("data-tom", tom || "dia");
    el.innerHTML = CENAS[nome]();
  };

  /* ---------- Efeitos ---------- */
  BA.confete = function (quantos) {
    if (BA.semMovimento()) return;
    var cores = ["#ffc93c", "#ff6b57", "#4bb8f0", "#5ecb7a", "#b07cf0", "#ff8fc0"];
    var caixa = document.createElement("div");
    caixa.className = "confete";
    for (var i = 0; i < quantos; i++) {
      var p = document.createElement("i");
      p.style.cssText = "left:" + (Math.random() * 100) + "%;background:" + cores[i % cores.length] +
        ";animation-delay:" + (Math.random() * 0.5) + "s;animation-duration:" + (1.8 + Math.random() * 1.4) + "s;--dx:" + (Math.random() * 160 - 80) + "px;--giro:" + (Math.random() * 900 - 450) + "deg";
      caixa.appendChild(p);
    }
    document.body.appendChild(caixa);
    setTimeout(function () { caixa.remove(); }, 3900);
  };

  /* Reinicia uma animação CSS definida pela classe. */
  BA.animar = function (el, classe) {
    if (!el) return;
    el.classList.remove(classe); void el.offsetWidth; el.classList.add(classe);
  };

  /*
   * Tela de resultado. o = { cor, titulo, msg, medalha, recorde, extra (HTML), botoes: [[ação, texto]] }.
   * O primeiro botão é o principal.
   */
  BA.telaFim = function (o) {
    var h = '<div class="painel fim" style="--accent:' + o.cor + '"><div class="premio">' + (o.medalha ? BA.fig(NOMES_MEDALHA[o.medalha], "", "Medalha de " + NOMES_MEDALHA[o.medalha]) : BA.fig("broto")) + '</div>';
    if (o.recorde && o.medalha) h += '<div class="fita">Medalha nova!</div>';
    h += '<h2>' + esc(o.titulo) + '</h2><p>' + esc(o.msg) + '</p>' + (o.extra || "") + '<div class="linha centro">';
    o.botoes.forEach(function (b, i) { h += '<button class="btn' + (i ? " leve" : "") + '" data-acao="' + b[0] + '">' + esc(b[1]) + '</button>'; });
    BA.sons.tocar(o.medalha ? "vitoria" : "toque");
    if (o.medalha >= 2) BA.confete(o.medalha === 3 ? 90 : 45);
    return h + '</div></div>';
  };
})(this);
