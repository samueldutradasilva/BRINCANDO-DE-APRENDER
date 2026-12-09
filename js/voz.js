/* Narrador: prepara texto para fala em pt-BR, escolhe a melhor voz e fala frase a frase. */
(function (raiz) {
  "use strict";

  var DENOMINADORES = {
    2: ["meio", "meios"], 3: ["terço", "terços"], 4: ["quarto", "quartos"],
    5: ["quinto", "quintos"], 6: ["sexto", "sextos"], 7: ["sétimo", "sétimos"],
    8: ["oitavo", "oitavos"], 9: ["nono", "nonos"], 10: ["décimo", "décimos"],
    100: ["centésimo", "centésimos"], 1000: ["milésimo", "milésimos"]
  };

  function fracaoPorExtenso(num, den) {
    var n = parseInt(num, 10), d = parseInt(den, 10);
    var nomes = DENOMINADORES[d];
    var plural = n !== 1;
    var nomeNum = n === 1 ? "um" : n === 2 ? "dois" : String(n);
    if (nomes) return nomeNum + " " + (plural ? nomes[1] : nomes[0]);
    return nomeNum + " " + d + " avos";
  }

  /* Transforma texto escrito em texto que soa natural quando falado. */
  function prepararTexto(texto) {
    var t = String(texto == null ? "" : texto);
    // Emojis e pictogramas não são falados.
    t = t.replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}]/gu, "");
    // Aspas tipográficas e travessões soltos atrapalham alguns motores de voz.
    t = t.replace(/[“”«»"]/g, "");
    // Dinheiro: R$ 1 -> 1 real; R$ 50 -> 50 reais; R$ 2,50 -> 2 reais e 50 centavos.
    t = t.replace(/R\$\s?(\d+)(?:,(\d{2}))?/g, function (_, reais, cent) {
      var r = parseInt(reais, 10);
      var s = r + (r === 1 ? " real" : " reais");
      if (cent && parseInt(cent, 10) > 0) s += " e " + parseInt(cent, 10) + " centavos";
      return s;
    });
    // Horas: 14h20 -> 14 horas e 20 minutos; 17h -> 17 horas.
    t = t.replace(/\b(\d{1,2})h(\d{2})\b/g, function (_, h, m) {
      var hh = parseInt(h, 10), mm = parseInt(m, 10);
      var s = hh + (hh === 1 ? " hora" : " horas");
      if (mm > 0) s += " e " + mm + (mm === 1 ? " minuto" : " minutos");
      return s;
    });
    t = t.replace(/\b(\d{1,2})h\b/g, function (_, h) {
      var hh = parseInt(h, 10);
      return hh + (hh === 1 ? " hora" : " horas");
    });
    // Frações simples: 1/4 -> um quarto.
    t = t.replace(/\b(\d{1,3})\/(\d{1,4})\b/g, function (_, n, d) { return fracaoPorExtenso(n, d); });
    // Porcentagem.
    t = t.replace(/(\d)\s?%/g, "$1 por cento");
    // Sinais matemáticos.
    t = t.replace(/\s*[×✕]\s*/g, " vezes ");
    t = t.replace(/\s*÷\s*/g, " dividido por ");
    t = t.replace(/(\d)\s*[−–-]\s*(\d)/g, "$1 menos $2");
    t = t.replace(/\s[−–]\s/g, " menos ");
    t = t.replace(/(\d)\s*\+\s*(\d)/g, "$1 mais $2");
    t = t.replace(/\s\+\s/g, " mais ");
    t = t.replace(/\b(\d+)\s?min\b/g, function (_, n) { return n + (n === "1" ? " minuto" : " minutos"); });
    t = t.replace(/\s*=\s*/g, " é igual a ");
    // Espaços.
    return t.replace(/\s+/g, " ").trim();
  }

  /* Divide em trechos curtos (por frase) para a fala não ser cortada e soar com pausas. */
  function dividirEmTrechos(texto, limite) {
    limite = limite || 160;
    var t = String(texto || "").trim();
    if (!t) return [];
    var frases = t.match(/[^.!?;:]+[.!?;:]*/g) || [t];
    var trechos = [];
    frases.forEach(function (f) {
      f = f.trim();
      if (!f) return;
      while (f.length > limite) {
        var corte = f.lastIndexOf(",", limite);
        if (corte < limite / 3) corte = f.lastIndexOf(" ", limite);
        if (corte <= 0) corte = limite;
        trechos.push(f.slice(0, corte + 1).trim());
        f = f.slice(corte + 1).trim();
      }
      if (f) trechos.push(f);
    });
    // Junta pedaços muito curtos ("Texto A:") com o seguinte para não picotar.
    var juntos = [];
    trechos.forEach(function (tr) {
      var ult = juntos[juntos.length - 1];
      if (ult && ult.length < 12 && (ult + " " + tr).length <= limite) juntos[juntos.length - 1] = ult + " " + tr;
      else juntos.push(tr);
    });
    return juntos;
  }

  var BOAS = /(natural|neural|online|premium|enhanced|aprimorad|melhorad)/i;
  var CONHECIDAS = /(google português do brasil|google portugu[eê]s|francisca|antonio|thalita|brenda|donato|elza|luciana|felipe|fernanda|let[ií]cia|rhvoice)/i;
  var ROBOTICAS = /(espeak|mbrola|festival|pico)/i;

  /* Nota de 0 a ~200 para uma voz. Negativo = não serve para pt-BR. */
  function pontuarVoz(voz) {
    if (!voz) return -1;
    var lang = String(voz.lang || "").replace("_", "-").toLowerCase();
    var nome = String(voz.name || "") + " " + String(voz.voiceURI || "");
    var p;
    if (lang === "pt-br") p = 100;
    else if (lang.indexOf("pt") === 0) p = 40;
    else return -1;
    if (BOAS.test(nome)) p += 40;
    if (CONHECIDAS.test(nome)) p += 25;
    if (/google/i.test(nome)) p += 10;
    if (ROBOTICAS.test(nome)) p -= 60;
    if (/compact/i.test(nome)) p -= 15;
    return p;
  }

  function vozesPortugues(vozes) {
    return (vozes || []).filter(function (v) { return pontuarVoz(v) >= 0; })
      .sort(function (a, b) { return pontuarVoz(b) - pontuarVoz(a); });
  }

  /* Escolhe a voz preferida pelo nome, se existir; senão a de maior nota. */
  function escolherVoz(vozes, nomePreferido) {
    var pt = vozesPortugues(vozes);
    if (nomePreferido) {
      for (var i = 0; i < pt.length; i++) if (pt[i].name === nomePreferido) return pt[i];
    }
    return pt[0] || null;
  }

  /* Indica se vale sugerir a instalação de uma voz melhor. */
  function vozFraca(voz) {
    return !voz || pontuarVoz(voz) < 100 || ROBOTICAS.test(voz.name || "");
  }

  /* Monta o texto de uma pergunta com alternativas numeradas. */
  function textoDePergunta(contexto, pergunta, alternativas) {
    var partes = [];
    if (contexto) partes.push(contexto);
    partes.push(pergunta);
    (alternativas || []).forEach(function (a, i) {
      var s = String(a).trim();
      if (!/[.!?]$/.test(s)) s += ".";
      partes.push("Opção " + (i + 1) + ": " + s);
    });
    return partes.map(function (p) {
      p = String(p).trim();
      return /[.!?:]$/.test(p) ? p : p + ".";
    }).join(" ");
  }

  /*
   * Narrador com fila. `ambiente` = { synth, Utterance, setTimeout } para poder testar sem navegador.
   * opcoes = { velocidade, tom, nomeVoz }
   */
  function Narrador(ambiente, opcoes) {
    this.amb = ambiente || {};
    this.opcoes = Object.assign({ velocidade: 0.9, tom: 1, nomeVoz: "" }, opcoes || {});
    this.geracao = 0;
  }

  Narrador.prototype.disponivel = function () {
    return !!(this.amb.synth && this.amb.Utterance);
  };

  Narrador.prototype.vozes = function () {
    if (!this.disponivel()) return [];
    try { return this.amb.synth.getVoices() || []; } catch (e) { return []; }
  };

  Narrador.prototype.vozAtual = function () {
    return escolherVoz(this.vozes(), this.opcoes.nomeVoz);
  };

  Narrador.prototype.parar = function () {
    this.geracao++;
    if (this.disponivel()) { try { this.amb.synth.cancel(); } catch (e) {} }
  };

  /* Fala o texto. Retorna a lista de trechos que serão falados. */
  Narrador.prototype.falar = function (texto, eventos) {
    eventos = eventos || {};
    this.parar();
    var trechos = dividirEmTrechos(prepararTexto(texto));
    if (!this.disponivel() || !trechos.length) {
      if (eventos.aoTerminar) eventos.aoTerminar();
      return trechos;
    }
    var eu = this, geracao = this.geracao, voz = this.vozAtual();
    var i = 0;
    function proximo() {
      if (geracao !== eu.geracao) return;
      if (i >= trechos.length) { if (eventos.aoTerminar) eventos.aoTerminar(); return; }
      var indice = i++;
      var u = new eu.amb.Utterance(trechos[indice]);
      u.lang = voz && voz.lang ? voz.lang : "pt-BR";
      if (voz) u.voice = voz;
      u.rate = eu.opcoes.velocidade;
      u.pitch = eu.opcoes.tom;
      u.onstart = function () { if (eventos.aoTrecho) eventos.aoTrecho(indice, trechos[indice]); };
      var seguir = function () {
        var espera = eu.amb.setTimeout || function (f) { f(); };
        espera(proximo, 180);
      };
      u.onend = seguir;
      u.onerror = seguir;
      eu.amb.synth.speak(u);
    }
    proximo();
    return trechos;
  };

  var api = {
    prepararTexto: prepararTexto,
    dividirEmTrechos: dividirEmTrechos,
    pontuarVoz: pontuarVoz,
    vozesPortugues: vozesPortugues,
    escolherVoz: escolherVoz,
    vozFraca: vozFraca,
    textoDePergunta: textoDePergunta,
    Narrador: Narrador
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else { raiz.BA = raiz.BA || {}; raiz.BA.voz = api; }
})(this);
