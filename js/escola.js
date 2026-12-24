/* Estado do app: modo casa/escola, turma, alunos, PIN, jogos liberados, resultados e voz. Sem DOM. */
(function (raiz) {
  "use strict";
  var CHAVE = "brincando-de-aprender:v1";
  var LIMITE_RESULTADOS = 5000;

  function estadoPadrao() {
    return {
      versao: 1,
      modo: "casa",
      turma: "",
      alunos: [],
      pinHash: "",
      jogosLiberados: null, // null = todos
      resultados: [],
      voz: { nomeVoz: "", velocidade: 0.9, lerAuto: false },
      som: true,
      progresso: {}, // { "casa" ou id do aluno: { estrelas, medalhas: { "jogo:fase": 1 a 3 } } }
      proximoId: 1
    };
  }

  /* Lê o estado de um Storage. Qualquer dado inválido volta ao padrão sem travar. */
  function carregar(storage) {
    var base = estadoPadrao();
    var bruto = null;
    try { bruto = storage && storage.getItem(CHAVE); } catch (e) { bruto = null; }
    if (!bruto) return base;
    var dados;
    try { dados = JSON.parse(bruto); } catch (e) { return base; }
    if (!dados || typeof dados !== "object" || dados.versao !== 1) return base;
    var e2 = base;
    if (dados.modo === "escola" || dados.modo === "casa") e2.modo = dados.modo;
    if (typeof dados.turma === "string") e2.turma = dados.turma.slice(0, 60);
    if (Array.isArray(dados.alunos)) {
      e2.alunos = dados.alunos.filter(function (a) {
        return a && typeof a.id === "number" && typeof a.nome === "string";
      }).map(function (a) { return { id: a.id, nome: a.nome.slice(0, 40) }; });
    }
    if (typeof dados.pinHash === "string") e2.pinHash = dados.pinHash;
    if (Array.isArray(dados.jogosLiberados)) e2.jogosLiberados = dados.jogosLiberados.filter(function (j) { return typeof j === "string"; });
    if (Array.isArray(dados.resultados)) {
      e2.resultados = dados.resultados.filter(function (r) {
        return r && typeof r.jogo === "string" && typeof r.acertos === "number" && typeof r.total === "number";
      }).slice(-LIMITE_RESULTADOS);
    }
    if (dados.voz && typeof dados.voz === "object") {
      if (typeof dados.voz.nomeVoz === "string") e2.voz.nomeVoz = dados.voz.nomeVoz;
      var v = Number(dados.voz.velocidade);
      if (v >= 0.5 && v <= 1.5) e2.voz.velocidade = v;
      e2.voz.lerAuto = dados.voz.lerAuto === true;
    }
    if (dados.som === false) e2.som = false;
    e2.progresso = lerProgresso(dados.progresso);
    var maiorId = e2.alunos.reduce(function (m, a) { return Math.max(m, a.id); }, 0);
    e2.proximoId = Math.max(Number(dados.proximoId) || 1, maiorId + 1);
    return e2;
  }

  function lerProgresso(dados) {
    var limpo = {};
    if (!dados || typeof dados !== "object") return limpo;
    Object.keys(dados).forEach(function (chave) {
      var d = dados[chave];
      if (!/^(casa|\d+)$/.test(chave) || !d || typeof d !== "object") return;
      var p = limpo[chave] = { estrelas: Math.max(0, Math.floor(Number(d.estrelas)) || 0), medalhas: {} };
      Object.keys(d.medalhas && typeof d.medalhas === "object" ? d.medalhas : {}).forEach(function (fase) {
        var m = d.medalhas[fase];
        if (/^[a-z-]+:[a-z0-9-]*$/.test(fase) && (m === 1 || m === 2 || m === 3)) p.medalhas[fase] = m;
      });
    });
    return limpo;
  }

  /* Estrelas e medalhas de um aluno, ou de quem joga em casa quando alunoId é null. */
  function progressoDe(estado, alunoId) {
    var chave = alunoId == null ? "casa" : String(alunoId);
    if (!estado.progresso[chave]) estado.progresso[chave] = { estrelas: 0, medalhas: {} };
    return estado.progresso[chave];
  }

  /* Guarda a medalha se for melhor que a anterior. Retorna true quando melhorou. */
  function registrarMedalha(estado, alunoId, jogo, fase, medalha) {
    var m = progressoDe(estado, alunoId).medalhas, chave = jogo + ":" + (fase || "");
    if (!medalha || medalha <= (m[chave] || 0)) return false;
    m[chave] = medalha;
    return true;
  }

  function medalhaDe(estado, alunoId, jogo, fase) { return progressoDe(estado, alunoId).medalhas[jogo + ":" + (fase || "")] || 0; }

  function contarMedalhas(estado, alunoId, jogo) {
    return Object.keys(progressoDe(estado, alunoId).medalhas).filter(function (k) { return k.indexOf(jogo + ":") === 0; }).length;
  }

  function salvar(storage, estado) {
    try { storage.setItem(CHAVE, JSON.stringify(estado)); return true; } catch (e) { return false; }
  }

  function limparNome(nome) {
    return String(nome == null ? "" : nome).replace(/[\u0000-\u001f\u007f]/g, "").replace(/\s+/g, " ").trim().slice(0, 40);
  }

  function adicionarAluno(estado, nome) {
    var limpo = limparNome(nome);
    if (!limpo) return null;
    var repetido = estado.alunos.some(function (a) { return a.nome.toLowerCase() === limpo.toLowerCase(); });
    if (repetido) return null;
    var aluno = { id: estado.proximoId++, nome: limpo };
    estado.alunos.push(aluno);
    estado.alunos.sort(function (a, b) { return a.nome.localeCompare(b.nome, "pt-BR"); });
    return aluno;
  }

  function removerAluno(estado, id) {
    var antes = estado.alunos.length;
    estado.alunos = estado.alunos.filter(function (a) { return a.id !== id; });
    delete estado.progresso[id];
    return estado.alunos.length < antes;
  }

  function buscarAluno(estado, id) {
    for (var i = 0; i < estado.alunos.length; i++) if (estado.alunos[i].id === id) return estado.alunos[i];
    return null;
  }

  /* Hash simples (FNV-1a). O PIN só evita que crianças mexam por acidente; não é proteção forte. */
  function hashPin(pin) {
    var h = 0x811c9dc5, s = "ba:" + String(pin);
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return h.toString(16);
  }

  function pinValido(pin) { return /^\d{4,8}$/.test(String(pin)); }

  function definirPin(estado, pin) {
    if (!pinValido(pin)) return false;
    estado.pinHash = hashPin(pin);
    return true;
  }

  function conferirPin(estado, pin) {
    if (!estado.pinHash) return true;
    return hashPin(pin) === estado.pinHash;
  }

  function jogoLiberado(estado, idJogo) {
    if (estado.modo !== "escola" || !estado.jogosLiberados) return true;
    return estado.jogosLiberados.indexOf(idJogo) >= 0;
  }

  /* Apaga os resultados e também as estrelas e medalhas da turma. O progresso do modo casa fica. */
  function apagarResultados(estado) {
    estado.resultados = [];
    estado.progresso = estado.progresso.casa ? { casa: estado.progresso.casa } : {};
  }

  function registrarResultado(estado, r) {
    var reg = {
      alunoId: estado.modo === "escola" && typeof r.alunoId === "number" ? r.alunoId : null,
      jogo: String(r.jogo),
      fase: r.fase ? String(r.fase) : "",
      acertos: Number(r.acertos) || 0,
      total: Number(r.total) || 0,
      data: r.data || new Date().toISOString()
    };
    estado.resultados.push(reg);
    if (estado.resultados.length > LIMITE_RESULTADOS) estado.resultados = estado.resultados.slice(-LIMITE_RESULTADOS);
    return reg;
  }

  /* Resumo por aluno e jogo: { alunoId: { jogo: {partidas, acertos, total} } } */
  function resumo(estado) {
    var r = {};
    estado.resultados.forEach(function (x) {
      if (x.alunoId == null) return;
      r[x.alunoId] = r[x.alunoId] || {};
      var j = r[x.alunoId][x.jogo] = r[x.alunoId][x.jogo] || { partidas: 0, acertos: 0, total: 0 };
      j.partidas++; j.acertos += x.acertos; j.total += x.total;
    });
    return r;
  }

  /* Célula de CSV segura: aspas escapadas e sem injeção de fórmula em planilhas. */
  function celula(v) {
    var s = String(v == null ? "" : v);
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  }

  function exportarCSV(estado, nomesJogos) {
    nomesJogos = nomesJogos || {};
    var linhas = [["Turma", "Aluno", "Jogo", "Fase", "Acertos", "Total", "Data"].map(celula).join(";")];
    estado.resultados.forEach(function (x) {
      if (x.alunoId == null) return;
      var aluno = buscarAluno(estado, x.alunoId);
      linhas.push([estado.turma, aluno ? aluno.nome : "(aluno removido)", nomesJogos[x.jogo] || x.jogo, x.fase, x.acertos, x.total, x.data].map(celula).join(";"));
    });
    return "﻿" + linhas.join("\r\n") + "\r\n";
  }

  var api = {
    CHAVE: CHAVE, estadoPadrao: estadoPadrao, carregar: carregar, salvar: salvar,
    adicionarAluno: adicionarAluno, removerAluno: removerAluno, buscarAluno: buscarAluno,
    pinValido: pinValido, definirPin: definirPin, conferirPin: conferirPin,
    progressoDe: progressoDe, registrarMedalha: registrarMedalha, medalhaDe: medalhaDe, contarMedalhas: contarMedalhas,
    jogoLiberado: jogoLiberado, apagarResultados: apagarResultados, registrarResultado: registrarResultado, resumo: resumo, exportarCSV: exportarCSV
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else { raiz.BA = raiz.BA || {}; raiz.BA.escola = api; }
})(this);
