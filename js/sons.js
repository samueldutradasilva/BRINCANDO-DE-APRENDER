/* Efeitos sonoros curtos, gerados na hora com Web Audio (sem arquivos de áudio). */
(function (raiz) {
  "use strict";
  var BA = raiz.BA = raiz.BA || {};
  var VOLUME = 0.12;
  var ctxAudio = null;
  var ligado = true;

  /* Cada nota: [frequência inicial, frequência final, começo (s), duração (s), forma de onda] */
  var SONS = {
    toque: [[520, 620, 0, 0.06, "sine"]],
    virar: [[300, 520, 0, 0.09, "triangle"]],
    acerto: [[523, 523, 0, 0.1, "triangle"], [659, 659, 0.08, 0.1, "triangle"], [784, 784, 0.16, 0.18, "triangle"]],
    erro: [[260, 190, 0, 0.2, "sine"]],
    estouro: [[380, 1250, 0, 0.08, "sine"], [900, 300, 0.05, 0.07, "triangle"]],
    combo: [[659, 659, 0, 0.08, "triangle"], [880, 880, 0.07, 0.08, "triangle"], [1175, 1175, 0.14, 0.2, "triangle"]],
    especial: [[784, 1568, 0, 0.28, "sine"], [1175, 2093, 0.1, 0.3, "sine"]],
    escapou: [[420, 150, 0, 0.32, "triangle"]],
    contagem: [[440, 440, 0, 0.1, "sine"]],
    vitoria: [[523, 523, 0, 0.14, "triangle"], [659, 659, 0.13, 0.14, "triangle"], [784, 784, 0.26, 0.14, "triangle"], [1047, 1047, 0.39, 0.4, "triangle"]]
  };

  function audio() {
    if (ctxAudio) return ctxAudio;
    var Audio = raiz.AudioContext || raiz.webkitAudioContext;
    if (!Audio) return null;
    try { ctxAudio = new Audio(); } catch (e) { return null; }
    return ctxAudio;
  }

  function tocar(nome) {
    var notas = SONS[nome];
    var a = ligado && notas ? audio() : null;
    if (!a) return;
    if (a.state === "suspended") a.resume();
    notas.forEach(function (n) {
      var ini = a.currentTime + n[2], osc = a.createOscillator(), ganho = a.createGain();
      osc.type = n[4];
      osc.frequency.setValueAtTime(n[0], ini);
      osc.frequency.exponentialRampToValueAtTime(n[1], ini + n[3]);
      ganho.gain.setValueAtTime(0.0001, ini);
      ganho.gain.exponentialRampToValueAtTime(VOLUME, ini + 0.012);
      ganho.gain.exponentialRampToValueAtTime(0.0001, ini + n[3]);
      osc.connect(ganho); ganho.connect(a.destination);
      osc.start(ini); osc.stop(ini + n[3] + 0.02);
    });
  }

  BA.sons = { tocar: tocar, ligar: function (v) { ligado = !!v; } };
})(this);
