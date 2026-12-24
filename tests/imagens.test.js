const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const raiz = path.join(__dirname, "..");
const pasta = fs.readdirSync(path.join(raiz, "imagens")).filter((f) => f.endsWith(".webp")).map((f) => f.replace(/\.webp$/, ""));
const fontes = ["js/app.js", "js/interface.js", ...fs.readdirSync(path.join(raiz, "js/jogos")).map((f) => "js/jogos/" + f)]
  .map((f) => fs.readFileSync(path.join(raiz, f), "utf8")).join("\n");

test("toda ilustração citada nos jogos existe em imagens/", () => {
  const { PALAVRAS } = require("../js/jogos/monte-palavra-logica.js");
  const { TEMAS } = require("../js/jogos/memoria-logica.js");
  const citadas = [
    ...PALAVRAS.map((p) => p.figura),
    ...TEMAS.flatMap((t) => t.pares.flatMap((p) => [0, 1].filter((i) => t.imagens[i]).map((i) => p[i]))),
    ...[...fontes.matchAll(/BA\.fig\("(\w+)"|(?:img|imagem): "(\w+)"/g)].map((m) => m[1] || m[2]),
  ];
  assert.ok(citadas.length > 80);
  for (const c of citadas) assert.ok(pasta.includes(c), `imagens/${c}.webp não existe`);
});

test("toda questão da Trilha PISA tem ilustração", () => {
  const banco = fs.readFileSync(path.join(raiz, "js/jogos/trilha-pisa-banco.js"), "utf8");
  assert.equal([...banco.matchAll(/\{ n: \d, img: "\w+"/g)].length, 18);
});

test("toda ilustração está no cache offline e a pasta é publicada", () => {
  const sw = fs.readFileSync(path.join(raiz, "sw.js"), "utf8");
  for (const f of pasta) assert.ok(sw.includes(`"./imagens/${f}.webp"`), `${f} falta no sw.js`);
  assert.match(fs.readFileSync(path.join(raiz, ".github/workflows/pages.yml"), "utf8"), /cp -r .*\bimagens\b.* _site/);
});

test("nenhuma ilustração sobra sem uso", () => {
  for (const f of pasta) assert.ok(fontes.includes(`"${f}"`), `imagens/${f}.webp não é usada`);
});
