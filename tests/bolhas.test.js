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

const bolha = (id, resposta, y, tipo = "comum") => ({ id, tipo, y, conta: { texto: "c" + id, resposta } });

test("combo: 3 seguidas valem 2x, 6 valem 3x; erro ou bolha perdida zera", () => {
  const p = B.novaPartida(1);
  const ganhos = [];
  for (let i = 1; i <= 7; i++) { p.bolhas = [bolha(i, i, 0.5)]; ganhos.push(B.responder(p, i).ganhou); }
  assert.deepEqual(ganhos, [10, 10, 20, 20, 20, 30, 30]);
  assert.equal(p.pontos, 140);
  p.bolhas = [bolha(20, 5, 0.5)];
  B.responder(p, 99);
  assert.equal(p.combo, 0);
  B.responder(p, 5);
  p.bolhas = [bolha(21, 5, 0.999)];
  B.passo(p, 1);
  assert.equal(p.combo, 0);
  assert.equal(p.melhorCombo, 7);
  assert.deepEqual(p.perdidas.map((c) => c.texto), ["c21"]);
});

test("bolha de gelo desacelera por 5 segundos e a de coração devolve vida sem passar de 3", () => {
  const p = B.novaPartida(1);
  p.geradas = p.total;
  p.bolhas = [bolha(1, 1, 0.1, "gelo"), bolha(2, 2, 0.1, "coracao"), bolha(3, 3, 0.1, "coracao"), bolha(4, 4, 0)];
  p.vidas = 2;
  B.responder(p, 2); assert.equal(p.vidas, 3);
  B.responder(p, 3); assert.equal(p.vidas, 3);
  const alvo = p.bolhas.find((b) => b.id === 4);
  B.passo(p, 1); const normal = alvo.y;
  B.responder(p, 1);
  B.passo(p, 1); assert.ok(alvo.y - normal < normal / 2, "com gelo sobe devagar");
  for (let i = 0; i < 5; i++) B.passo(p, 1);
  const antes = alvo.y;
  B.passo(p, 1); assert.ok(alvo.y - antes > normal * 0.9, "depois do gelo volta ao normal");
});

test("estoura sozinha só quando não há dúvida sobre o que foi digitado", () => {
  const p = B.novaPartida(3);
  p.bolhas = [bolha(1, 1, 0.5), bolha(2, 12, 0.5), bolha(3, 7, 0.5)];
  assert.equal(B.prontoParaEstourar(p, "1"), false, "1 pode ser começo de 12");
  assert.equal(B.prontoParaEstourar(p, "12"), true);
  assert.equal(B.prontoParaEstourar(p, "7"), true);
  assert.equal(B.prontoParaEstourar(p, "8"), false);
});

test("bolhas seguidas nunca nascem na mesma faixa", () => {
  const p = B.novaPartida(1);
  const xs = [];
  while (p.geradas < p.total) {
    for (const e of B.passo(p, 0.5)) if (e.tipo === "nova") xs.push(e.bolha.x);
    p.bolhas = []; p.vidas = 3;
  }
  for (let i = 1; i < xs.length; i++) {
    assert.notEqual(xs[i], xs[i - 1]);
    if (i > 1) assert.notEqual(xs[i], xs[i - 2]);
  }
});

test("medalha: ouro sem perder bolha, prata ao chegar ao fim, bronze com 5 acertos", () => {
  const m = (acertos, vidas) => B.medalha({ acertos, vidas, total: 15 });
  assert.deepEqual([m(15, 3), m(13, 1), m(5, 0), m(4, 0)], [3, 2, 1, 0]);
});
