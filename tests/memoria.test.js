const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("../js/jogos/memoria-logica.js");

function avaliar(t) {
  const [a, op, b] = t.split(" ");
  return { "+": +a + +b, "−": a - b, "×": a * b, "÷": a / b }[op];
}

test("temas: faces não se repetem entre pares diferentes e contas batem com o resultado", () => {
  for (const tema of M.TEMAS) {
    const faces = new Map();
    tema.pares.forEach((p, i) => [p[0], p[1]].forEach((f) => {
      if (faces.has(f)) assert.equal(faces.get(f), i, `${tema.id}: "${f}" aparece em dois pares`);
      faces.set(f, i);
    }));
    if (tema.id === "contas") tema.pares.forEach(([c, r]) => assert.equal(avaliar(c), Number(r), c));
  }
});

test("novaPartida cria 2 cartas por par, com ids na ordem", () => {
  const p = M.novaPartida("palavras", 6);
  assert.equal(p.cartas.length, 12);
  p.cartas.forEach((c, i) => assert.equal(c.id, i));
  for (let par = 0; par < 6; par++) assert.equal(p.cartas.filter((c) => c.par === par).length, 2);
  assert.equal(M.novaPartida("figuras", 99).totalPares, 8);
  assert.equal(M.novaPartida("tema-inexistente", 4).tema, "figuras");
});

test("virar: acerta par, erra e esconde, ignora jogadas inválidas", () => {
  const p = M.novaPartida("figuras", 3);
  const doPar = (n) => p.cartas.filter((c) => c.par === n).map((c) => c.id);
  const [a1, a2] = doPar(0);
  const [b1] = doPar(1);
  assert.equal(M.virar(p, a1), "primeira");
  assert.equal(M.virar(p, a1), "invalido");
  assert.equal(M.virar(p, b1), "errou");
  assert.equal(M.virar(p, a2), "invalido", "com duas abertas, espera esconder");
  M.esconder(p);
  assert.ok(!p.cartas[a1].virada && !p.cartas[b1].virada);
  assert.equal(M.virar(p, a1), "primeira");
  assert.equal(M.virar(p, a2), "par");
  assert.equal(M.virar(p, a1), "invalido", "carta achada não vira de novo");
  assert.equal(M.virar(p, 999), "invalido");
  assert.equal(p.pares, 1);
  assert.equal(p.jogadas, 2);
});

test("partida acaba quando todos os pares são achados", () => {
  const p = M.novaPartida("contas", 4);
  for (let par = 0; par < 4; par++) {
    const [x, y] = p.cartas.filter((c) => c.par === par).map((c) => c.id);
    M.virar(p, x); M.virar(p, y);
  }
  assert.ok(M.acabou(p));
  assert.equal(p.jogadas, 4);
});

test("medalha depende das jogadas por par", () => {
  const m = (jogadas) => M.medalha({ jogadas, totalPares: 8 });
  assert.deepEqual([m(8), m(14), m(15), m(20), m(21)], [3, 3, 2, 2, 1]);
});
