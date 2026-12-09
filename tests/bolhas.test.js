const test = require("node:test");
const assert = require("node:assert/strict");
const B = require("../js/jogos/bolhas-logica.js");

function avaliar(texto) {
  const [a, op, b] = texto.split(" ");
  const x = Number(a), y = Number(b);
  return { "+": x + y, "−": x - y, "×": x * y, "÷": x / y }[op];
}

test("gerarConta: resposta confere com a conta, é inteira e respeita o nível", () => {
  for (let nivel = 1; nivel <= 4; nivel++) {
    for (let i = 0; i < 500; i++) {
      const c = B.gerarConta(nivel);
      assert.equal(avaliar(c.texto), c.resposta, c.texto);
      assert.ok(Number.isInteger(c.resposta) && c.resposta >= 0, c.texto);
      if (nivel === 1) assert.ok(c.resposta <= 10, c.texto);
      if (nivel === 2) assert.ok(c.resposta <= 20, c.texto);
      if (nivel === 3) assert.match(c.texto, /×/);
      if (nivel === 4) assert.match(c.texto, /÷/);
    }
  }
});

test("bolha nova aparece logo e sobe com o tempo", () => {
  const p = B.novaPartida(1);
  const ev = B.passo(p, 0.1, () => 0.5);
  assert.equal(ev[0].tipo, "nova");
  const y0 = p.bolhas[0].y;
  B.passo(p, 1, () => 0.5);
  assert.ok(p.bolhas[0].y > y0);
});

test("resposta certa estoura a bolha mais alta com aquele resultado; errada não faz nada", () => {
  const p = B.novaPartida(1);
  p.bolhas = [
    { id: 1, conta: { texto: "2 + 2", resposta: 4 }, y: 0.2 },
    { id: 2, conta: { texto: "1 + 3", resposta: 4 }, y: 0.7 },
    { id: 3, conta: { texto: "1 + 1", resposta: 2 }, y: 0.5 },
  ];
  assert.equal(B.responder(p, "9"), null);
  assert.equal(B.responder(p, "abc"), null);
  assert.equal(B.responder(p, "4").id, 2);
  assert.deepEqual(p.bolhas.map((b) => b.id), [1, 3]);
  assert.equal(p.acertos, 1);
  assert.equal(p.pontos, 10);
});

test("bolha que chega ao topo tira uma vida; sem vidas a partida acaba", () => {
  const p = B.novaPartida(2);
  p.geradas = p.total;
  p.bolhas = [{ id: 1, conta: { resposta: 1 }, y: 0.99 }, { id: 2, conta: { resposta: 2 }, y: 0.995 }, { id: 3, conta: { resposta: 3 }, y: 0.999 }];
  const ev = B.passo(p, 1);
  assert.equal(ev.filter((e) => e.tipo === "escapou").length, 3);
  assert.equal(p.vidas, 0);
  assert.ok(B.acabou(p));
  assert.equal(B.responder(p, "1"), null);
});

test("partida acaba depois de gerar todas as bolhas e esvaziar a tela", () => {
  const p = B.novaPartida(3);
  let seguranca = 0;
  while (!B.acabou(p) && seguranca++ < 10000) {
    B.passo(p, 0.25, Math.random);
    for (const b of p.bolhas.slice()) B.responder(p, b.conta.resposta);
  }
  assert.ok(B.acabou(p));
  assert.equal(p.geradas, 15);
  assert.equal(p.acertos, 15);
  assert.equal(p.vidas, 3);
});
