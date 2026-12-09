const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const raiz = path.join(__dirname, "..");
const ler = (f) => fs.readFileSync(path.join(raiz, f), "utf8");

const sw = ler("sw.js");
const listaSW = JSON.parse(sw.match(/var ARQUIVOS = (\[[\s\S]*?\]);/)[1].replace(/,\s*\]/, "]"));

test("todo arquivo usado pelo index.html está no cache offline", () => {
  const html = ler("index.html");
  const usados = [...html.matchAll(/(?:src|href)="([^"#:]+)"/g)].map((m) => "./" + m[1]);
  assert.ok(usados.length > 10);
  for (const u of usados) assert.ok(listaSW.includes(u), `${u} falta em ARQUIVOS do sw.js`);
});

test("todo arquivo do cache offline existe", () => {
  for (const f of listaSW) {
    if (f === "./") continue;
    assert.ok(fs.existsSync(path.join(raiz, f)), `${f} não existe`);
  }
});

test("manifesto tem nome, início, modo app e ícones 192 e 512 existentes", () => {
  const m = JSON.parse(ler("manifest.webmanifest"));
  assert.equal(m.lang, "pt-BR");
  assert.equal(m.display, "standalone");
  assert.ok(m.name && m.short_name && m.start_url);
  const tamanhos = m.icons.map((i) => i.sizes);
  assert.ok(tamanhos.includes("192x192") && tamanhos.includes("512x512"));
  assert.ok(m.icons.some((i) => i.purpose === "maskable"));
  for (const i of m.icons) assert.ok(listaSW.includes("./" + i.src), i.src);
});
