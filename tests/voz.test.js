const test = require("node:test");
const assert = require("node:assert/strict");
const voz = require("../js/voz.js");

test("prepararTexto fala dinheiro, horas, frações, porcentagem e sinais por extenso", () => {
  const casos = [
    ["Uma camiseta custa R$ 50.", "Uma camiseta custa 50 reais."],
    ["Custa R$ 1.", "Custa 1 real."],
    ["Custa R$ 2,50.", "Custa 2 reais e 50 centavos."],
    ["O ônibus sai às 14h20.", "O ônibus sai às 14 horas e 20 minutos."],
    ["Fecha às 17h.", "Fecha às 17 horas."],
    ["Chegou às 1h01", "Chegou às 1 hora e 1 minuto"],
    ["Maria comeu 1/4 da pizza.", "Maria comeu um quarto da pizza."],
    ["Sobrou 3/4.", "Sobrou 3 quartos."],
    ["Metade é 1/2.", "Metade é um meio."],
    ["Cortou em 2/12.", "Cortou em dois 12 avos."],
    ["Desconto de 20%.", "Desconto de 20 por cento."],
    ["4 × 6 = 24.", "4 vezes 6 é igual a 24."],
    ["15 − 7 = 8.", "15 menos 7 é igual a 8."],
    ["8 ÷ 4 = 2.", "8 dividido por 4 é igual a 2."],
    ["2 + 2", "2 mais 2"],
    ["14h20 + 40 min = 15h00", "14 horas e 20 minutos mais 40 minutos é igual a 15 horas"],
    ["Leva 1 min.", "Leva 1 minuto."],
    ["🎉 Muito bem!", "Muito bem!"],
    ["Cartaz: “Beba refrigerante”", "Cartaz: Beba refrigerante"],
  ];
  for (const [entrada, esperado] of casos) {
    assert.equal(voz.prepararTexto(entrada), esperado, entrada);
  }
});

test("prepararTexto aceita vazio e não-texto", () => {
  assert.equal(voz.prepararTexto(null), "");
  assert.equal(voz.prepararTexto(42), "42");
});

test("dividirEmTrechos separa por frase e junta rótulos curtos", () => {
  const t = voz.dividirEmTrechos("Texto A: Videogames prejudicam o sono. Qual texto apresenta evidência? Opção 1: O texto A.");
  assert.deepEqual(t, [
    "Texto A: Videogames prejudicam o sono.",
    "Qual texto apresenta evidência?",
    "Opção 1: O texto A.",
  ]);
});

test("dividirEmTrechos quebra frase longa em vírgula ou espaço, sem perder texto", () => {
  const longa = Array.from({ length: 40 }, (_, i) => "palavra" + i).join(", ") + ".";
  const t = voz.dividirEmTrechos(longa, 80);
  assert.ok(t.length > 1);
  t.forEach((tr) => assert.ok(tr.length <= 81, tr));
  assert.equal(t.join(" ").replace(/\s+/g, " "), longa);
  assert.deepEqual(voz.dividirEmTrechos(""), []);
});

// Listas de vozes como cada navegador costuma expor.
const CHROME = [
  { name: "Google US English", lang: "en-US" },
  { name: "Microsoft Maria - Portuguese (Brazil)", lang: "pt-BR" },
  { name: "Google português do Brasil", lang: "pt-BR" },
];
const EDGE = [
  { name: "Microsoft Maria - Portuguese (Brazil)", lang: "pt-BR" },
  { name: "Microsoft Francisca Online (Natural) - Portuguese (Brazil)", lang: "pt-BR" },
  { name: "Microsoft Duarte Online (Natural) - Portuguese (Portugal)", lang: "pt-PT" },
];
const LINUX = [
  { name: "eSpeak Portuguese (Brazil)", lang: "pt-BR", voiceURI: "urn:moz-tts:speechd:espeak" },
  { name: "Leticia-F123", lang: "pt-BR", voiceURI: "urn:moz-tts:speechd:rhvoice" },
];
const SAFARI = [
  { name: "Luciana", lang: "pt-BR" },
  { name: "Luciana (Enhanced)", lang: "pt-BR" },
  { name: "Joana", lang: "pt-PT" },
];

test("escolherVoz pega a melhor voz pt-BR em cada navegador", () => {
  assert.equal(voz.escolherVoz(CHROME).name, "Google português do Brasil");
  assert.equal(voz.escolherVoz(EDGE).name, "Microsoft Francisca Online (Natural) - Portuguese (Brazil)");
  assert.equal(voz.escolherVoz(LINUX).name, "Leticia-F123");
  assert.equal(voz.escolherVoz(SAFARI).name, "Luciana (Enhanced)");
});

test("escolherVoz respeita a voz preferida e cai para pt-PT se não houver pt-BR", () => {
  assert.equal(voz.escolherVoz(CHROME, "Microsoft Maria - Portuguese (Brazil)").name, "Microsoft Maria - Portuguese (Brazil)");
  assert.equal(voz.escolherVoz(CHROME, "Voz que não existe").name, "Google português do Brasil");
  assert.equal(voz.escolherVoz([{ name: "Joana", lang: "pt-PT" }, { name: "Alex", lang: "en-US" }]).name, "Joana");
  assert.equal(voz.escolherVoz([{ name: "Alex", lang: "en-US" }]), null);
  assert.equal(voz.escolherVoz([{ name: "X", lang: "pt_BR" }]).name, "X");
});

test("vozFraca sinaliza eSpeak e ausência de voz", () => {
  assert.equal(voz.vozFraca(null), true);
  assert.equal(voz.vozFraca(LINUX[0]), true);
  assert.equal(voz.vozFraca(EDGE[1]), false);
});

test("textoDePergunta numera as alternativas", () => {
  assert.equal(
    voz.textoDePergunta("", "Onde Tom dorme?", ["No jardim", "No sofá azul"]),
    "Onde Tom dorme? Opção 1: No jardim. Opção 2: No sofá azul."
  );
});

function ambienteFalso(vozes) {
  const falados = [];
  let canceladas = 0;
  function Utterance(texto) { this.text = texto; }
  const synth = {
    getVoices: () => vozes,
    cancel: () => { canceladas++; },
    speak: (u) => {
      falados.push(u);
      if (u.onstart) u.onstart();
      if (u.onend) u.onend();
    },
  };
  return { amb: { synth, Utterance, setTimeout: (f) => f() }, falados, canceladas: () => canceladas };
}

test("Narrador fala todos os trechos em ordem, com voz, velocidade e idioma", () => {
  const { amb, falados } = ambienteFalso(EDGE);
  const n = new voz.Narrador(amb, { velocidade: 0.8 });
  const vistos = [];
  let terminou = false;
  n.falar("Pizza de 8 fatias. Comeu 1/4?", { aoTrecho: (i) => vistos.push(i), aoTerminar: () => (terminou = true) });
  assert.deepEqual(falados.map((u) => u.text), ["Pizza de 8 fatias.", "Comeu um quarto?"]);
  assert.equal(falados[0].voice.name, "Microsoft Francisca Online (Natural) - Portuguese (Brazil)");
  assert.equal(falados[0].lang, "pt-BR");
  assert.equal(falados[0].rate, 0.8);
  assert.deepEqual(vistos, [0, 1]);
  assert.equal(terminou, true);
});

test("Narrador.parar interrompe a fila em andamento", () => {
  const falados = [];
  let pendente = null;
  function Utterance(t) { this.text = t; }
  const amb = {
    Utterance,
    setTimeout: (f) => f(),
    synth: { getVoices: () => CHROME, cancel() {}, speak(u) { falados.push(u.text); pendente = u; } },
  };
  const n = new voz.Narrador(amb);
  n.falar("Primeira frase aqui. Segunda frase aqui. Terceira frase aqui.");
  n.parar();
  pendente.onend();
  assert.deepEqual(falados, ["Primeira frase aqui."]);
});

test("Narrador sem síntese de voz não quebra e avisa que terminou", () => {
  const n = new voz.Narrador({});
  let terminou = false;
  assert.equal(n.disponivel(), false);
  n.falar("Olá.", { aoTerminar: () => (terminou = true) });
  assert.equal(terminou, true);
  assert.deepEqual(n.vozes(), []);
});
