const test = require("node:test");
const assert = require("node:assert/strict");
const ad = require("../js/adaptativo.js");
const banco = require("../js/jogos/trilha-pisa-banco.js");

test("começa no nível 1 e sobe após 2 acertos seguidos, até o 3", () => {
  const p = ad.novoProgresso();
  ad.registrarResposta(p, true);
  assert.equal(p.nivel, 1);
  ad.registrarResposta(p, true);
  assert.equal(p.nivel, 2);
  ad.registrarResposta(p, true); ad.registrarResposta(p, true);
  assert.equal(p.nivel, 3);
  ad.registrarResposta(p, true); ad.registrarResposta(p, true);
  assert.equal(p.nivel, 3);
});

test("um erro desce um nível e zera a sequência, sem passar do 1", () => {
  const p = { nivel: 2, seq: 1, usadas: [] };
  ad.registrarResposta(p, false);
  assert.deepEqual([p.nivel, p.seq], [1, 0]);
  ad.registrarResposta(p, false);
  assert.equal(p.nivel, 1);
});

test("proximaQuestao prefere o nível atual e depois o vizinho mais próximo", () => {
  const qs = [{ n: 1 }, { n: 2 }, { n: 3 }, { n: 1 }];
  assert.equal(ad.proximaQuestao(qs, { nivel: 1, usadas: [] }), 0);
  assert.equal(ad.proximaQuestao(qs, { nivel: 1, usadas: [0, 3] }), 1);
  assert.equal(ad.proximaQuestao(qs, { nivel: 3, usadas: [2] }), 1);
  assert.equal(ad.proximaQuestao(qs, { nivel: 1, usadas: [0, 1, 2, 3] }), -1);
});

test("uma partida usa todas as questões do mundo sem repetir", () => {
  for (const k of Object.keys(banco)) {
    const qs = banco[k].qs;
    const p = ad.novoProgresso();
    let i, vezes = 0;
    while ((i = ad.proximaQuestao(qs, p)) >= 0) {
      p.usadas.push(i);
      ad.registrarResposta(p, vezes++ % 3 !== 0);
    }
    assert.equal(new Set(p.usadas).size, qs.length, k);
  }
});

test("banco da Trilha PISA: 3 mundos, 6 questões cada, 2 por nível, respostas válidas", () => {
  assert.deepEqual(Object.keys(banco), ["read", "math", "sci"]);
  for (const k of Object.keys(banco)) {
    const qs = banco[k].qs;
    assert.equal(qs.length, 6, k);
    for (const n of [1, 2, 3]) assert.equal(qs.filter((q) => q.n === n).length, 2, `${k} nível ${n}`);
    for (const q of qs) {
      assert.equal(q.o.length, 3, q.q);
      assert.ok(q.c >= 0 && q.c < 3, q.q);
      assert.ok(q.e.length > 5, q.q);
    }
  }
});

test("medalha conforme os acertos na trilha", () => {
  const { medalha } = require("../js/adaptativo.js");
  assert.deepEqual([6, 5, 4, 3, 2, 1, 0].map((n) => medalha(n, 6)), [3, 2, 2, 1, 1, 0, 0]);
});
