const test = require("node:test");
const assert = require("node:assert/strict");
const mp = require("../js/jogos/monte-palavra-logica.js");

function semAleatorio() { return 0; }

test("rodada tem as sílabas da palavra mais 2 distratoras que não pertencem a ela", () => {
  for (const item of mp.PALAVRAS) {
    const r = mp.novaRodada(item);
    assert.equal(r.pecas.length, item.silabas.length + 2, mp.palavra(item));
    const extras = r.pecas.map((p) => p.silaba);
    for (const s of item.silabas) {
      const i = extras.indexOf(s);
      assert.ok(i >= 0); extras.splice(i, 1);
    }
    extras.forEach((s) => assert.ok(!item.silabas.includes(s)));
  }
});

test("tocar na ordem certa completa a palavra; sílaba errada conta erro e não avança", () => {
  const item = mp.PALAVRAS.find((p) => mp.palavra(p) === "GATO");
  const r = mp.novaRodada(item, semAleatorio);
  const idDe = (s) => r.pecas.find((p) => p.silaba === s && !p.usada).id;
  const errada = r.pecas.find((p) => !item.silabas.includes(p.silaba)).id;
  assert.equal(mp.tocar(r, idDe("TO")), "errado");
  assert.equal(mp.tocar(r, errada), "errado");
  assert.equal(r.erros, 2);
  assert.deepEqual(r.montadas, []);
  assert.equal(mp.tocar(r, idDe("GA")), "certo");
  assert.equal(mp.tocar(r, idDe("TO")), "completo");
  assert.equal(mp.completa(r), true);
  assert.equal(mp.tocar(r, errada), "invalido");
});

test("sílaba repetida (BANANA) funciona com qualquer uma das peças iguais", () => {
  const item = mp.PALAVRAS.find((p) => mp.palavra(p) === "BANANA");
  const r = mp.novaRodada(item);
  const ids = (s) => r.pecas.filter((p) => p.silaba === s).map((p) => p.id);
  const [na1, na2] = ids("NA");
  assert.equal(mp.tocar(r, ids("BA")[0]), "certo");
  assert.equal(mp.tocar(r, na2), "certo");
  assert.equal(mp.tocar(r, na2), "invalido");
  assert.equal(mp.tocar(r, na1), "completo");
});

test("partida tem 6 palavras, 2 de cada nível, em ordem crescente", () => {
  const p = mp.montarPartida();
  assert.deepEqual(p.map((x) => x.n), [1, 1, 2, 2, 3, 3]);
  assert.equal(new Set(p.map(mp.palavra)).size, 6);
});

test("dica aparece depois de 2 erros seguidos, aponta a sílaba certa e some no acerto", () => {
  const r = mp.novaRodada(mp.PALAVRAS.find((p) => mp.palavra(p) === "GATO"));
  const errada = r.pecas.find((p) => !["GA", "TO"].includes(p.silaba)).id;
  mp.tocar(r, errada);
  assert.equal(mp.dica(r), null);
  mp.tocar(r, errada);
  const id = mp.dica(r);
  assert.equal(r.pecas.find((p) => p.id === id).silaba, "GA");
  assert.equal(mp.tocar(r, id), "certo");
  assert.equal(mp.dica(r), null);
});

test("medalha conforme as palavras sem erro", () => {
  assert.deepEqual([6, 5, 3, 2, 0].map((n) => mp.medalha(n, 6)), [3, 2, 2, 1, 1]);
});
