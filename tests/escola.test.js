const test = require("node:test");
const assert = require("node:assert/strict");
const esc = require("../js/escola.js");

function storageFalso(inicial) {
  const dados = Object.assign({}, inicial);
  return { getItem: (k) => (k in dados ? dados[k] : null), setItem: (k, v) => { dados[k] = String(v); }, dados };
}

test("estado salvo e carregado de volta é igual", () => {
  const s = storageFalso();
  const e = esc.estadoPadrao();
  e.modo = "escola"; e.turma = "4º ano B";
  esc.adicionarAluno(e, "Bia"); esc.adicionarAluno(e, "Ana");
  esc.definirPin(e, "1234");
  e.voz = { nomeVoz: "Luciana", velocidade: 0.8, lerAuto: true };
  assert.ok(esc.salvar(s, e));
  assert.deepEqual(esc.carregar(s), e);
});

test("localStorage corrompido ou de outra versão volta ao padrão sem travar", () => {
  for (const bruto of ["{não é json", "null", "[]", '{"versao":2}', '"texto"']) {
    assert.deepEqual(esc.carregar(storageFalso({ [esc.CHAVE]: bruto })), esc.estadoPadrao(), bruto);
  }
  const quebrado = { getItem() { throw new Error("bloqueado"); } };
  assert.deepEqual(esc.carregar(quebrado), esc.estadoPadrao());
  assert.equal(esc.salvar({ setItem() { throw new Error("cheio"); } }, esc.estadoPadrao()), false);
});

test("carregar descarta alunos e resultados malformados e corrige proximoId", () => {
  const bruto = JSON.stringify({
    versao: 1, modo: "hackear", alunos: [{ id: 7, nome: "Rui" }, { id: "x", nome: 1 }, null],
    resultados: [{ jogo: "trilha-pisa", acertos: 3, total: 6 }, { jogo: 5 }], proximoId: 1,
    voz: { velocidade: 99 },
  });
  const e = esc.carregar(storageFalso({ [esc.CHAVE]: bruto }));
  assert.equal(e.modo, "casa");
  assert.deepEqual(e.alunos, [{ id: 7, nome: "Rui" }]);
  assert.equal(e.resultados.length, 1);
  assert.equal(e.proximoId, 8);
  assert.equal(e.voz.velocidade, 0.9);
});

test("adicionarAluno limpa o nome, ordena e recusa vazio ou repetido", () => {
  const e = esc.estadoPadrao();
  assert.equal(esc.adicionarAluno(e, "   "), null);
  assert.equal(esc.adicionarAluno(e, "  Zeca\n  Lima "), e.alunos[0]);
  assert.equal(e.alunos[0].nome, "Zeca Lima");
  esc.adicionarAluno(e, "Álvaro");
  assert.equal(esc.adicionarAluno(e, "zeca lima"), null);
  assert.deepEqual(e.alunos.map((a) => a.nome), ["Álvaro", "Zeca Lima"]);
  assert.equal(esc.adicionarAluno(e, "x".repeat(100)).nome.length, 40);
  assert.ok(esc.removerAluno(e, e.alunos[0].id));
  assert.equal(esc.removerAluno(e, 999), false);
});

test("PIN: aceita só 4 a 8 dígitos, confere corretamente e sem PIN libera", () => {
  const e = esc.estadoPadrao();
  assert.ok(esc.conferirPin(e, "qualquer"));
  assert.equal(esc.definirPin(e, "12a4"), false);
  assert.equal(esc.definirPin(e, "123"), false);
  assert.ok(esc.definirPin(e, "4321"));
  assert.ok(esc.conferirPin(e, "4321"));
  assert.equal(esc.conferirPin(e, "1234"), false);
  assert.equal(esc.conferirPin(e, ""), false);
  assert.ok(!JSON.stringify(e).includes("4321"));
});

test("jogos liberados só restringem no modo escolar", () => {
  const e = esc.estadoPadrao();
  e.jogosLiberados = ["trilha-pisa"];
  assert.ok(esc.jogoLiberado(e, "monte-palavra"));
  e.modo = "escola";
  assert.equal(esc.jogoLiberado(e, "monte-palavra"), false);
  assert.ok(esc.jogoLiberado(e, "trilha-pisa"));
  e.jogosLiberados = null;
  assert.ok(esc.jogoLiberado(e, "monte-palavra"));
});

test("resultado vai para o aluno certo no resumo; no modo casa fica sem aluno", () => {
  const e = esc.estadoPadrao();
  e.modo = "escola";
  const ana = esc.adicionarAluno(e, "Ana");
  const bia = esc.adicionarAluno(e, "Bia");
  esc.registrarResultado(e, { alunoId: ana.id, jogo: "trilha-pisa", fase: "math", acertos: 4, total: 6 });
  esc.registrarResultado(e, { alunoId: ana.id, jogo: "trilha-pisa", fase: "read", acertos: 6, total: 6 });
  esc.registrarResultado(e, { alunoId: bia.id, jogo: "monte-palavra", acertos: 5, total: 6 });
  const r = esc.resumo(e);
  assert.deepEqual(r[ana.id]["trilha-pisa"], { partidas: 2, acertos: 10, total: 12 });
  assert.deepEqual(r[bia.id]["monte-palavra"], { partidas: 1, acertos: 5, total: 6 });
  e.modo = "casa";
  assert.equal(esc.registrarResultado(e, { alunoId: ana.id, jogo: "x", acertos: 1, total: 1 }).alunoId, null);
});

test("CSV: cabeçalho, BOM para o Excel, aspas escapadas e sem injeção de fórmula", () => {
  const e = esc.estadoPadrao();
  e.modo = "escola"; e.turma = '5º "A"';
  const a = esc.adicionarAluno(e, "=HYPERLINK(\"http://x\")");
  const b = esc.adicionarAluno(e, "+Rui");
  const c = esc.adicionarAluno(e, "@Ana");
  esc.registrarResultado(e, { alunoId: a.id, jogo: "trilha-pisa", acertos: 1, total: 6, data: "2026-12-09" });
  esc.registrarResultado(e, { alunoId: b.id, jogo: "trilha-pisa", acertos: 2, total: 6, data: "2026-12-09" });
  esc.registrarResultado(e, { alunoId: c.id, jogo: "trilha-pisa", acertos: 3, total: 6, data: "2026-12-09" });
  esc.removerAluno(e, c.id);
  const csv = esc.exportarCSV(e, { "trilha-pisa": "Trilha PISA" });
  const linhas = csv.replace(/^﻿/, "").trim().split("\r\n");
  assert.ok(csv.startsWith("﻿"));
  assert.equal(linhas[0], '"Turma";"Aluno";"Jogo";"Fase";"Acertos";"Total";"Data"');
  assert.equal(linhas[1], '"5º ""A""";"\'=HYPERLINK(""http://x"")";"Trilha PISA";"";"1";"6";"2026-12-09"');
  assert.ok(linhas[2].includes('"\'+Rui"'));
  assert.ok(linhas[3].includes('"(aluno removido)"'));
});
