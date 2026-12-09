/* Service worker: guarda o jogo no aparelho para funcionar sem internet.
   Estratégia: responde do cache na hora e atualiza o cache em segundo plano.
   Ao adicionar um arquivo ao jogo, inclua-o em ARQUIVOS (o teste tests/pwa.test.js confere). */
var VERSAO = "brincando-v2";
var ARQUIVOS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./css/estilo.css",
  "./js/voz.js",
  "./js/adaptativo.js",
  "./js/escola.js",
  "./js/pwa.js",
  "./js/jogos/registro.js",
  "./js/jogos/trilha-pisa-banco.js",
  "./js/jogos/trilha-pisa.js",
  "./js/jogos/monte-palavra-logica.js",
  "./js/jogos/monte-palavra.js",
  "./js/jogos/bolhas-logica.js",
  "./js/jogos/bolhas.js",
  "./js/jogos/memoria-logica.js",
  "./js/jogos/memoria.js",
  "./js/app.js",
  "./icones/icone-192.png",
  "./icones/icone-512.png",
  "./icones/icone-maskable-512.png",
  "./icones/apple-touch-icon.png",
  "./icones/favicon-32.png"
];

self.addEventListener("install", function (ev) {
  ev.waitUntil(caches.open(VERSAO).then(function (c) { return c.addAll(ARQUIVOS); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (ev) {
  ev.waitUntil(caches.keys().then(function (nomes) {
    return Promise.all(nomes.filter(function (n) { return n !== VERSAO; }).map(function (n) { return caches.delete(n); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener("fetch", function (ev) {
  var req = ev.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  ev.respondWith(caches.open(VERSAO).then(function (cache) {
    return cache.match(req, { ignoreSearch: true }).then(function (guardada) {
      var daRede = fetch(req).then(function (resp) {
        if (resp && resp.ok) cache.put(req, resp.clone());
        return resp;
      }).catch(function () {
        if (guardada) return guardada;
        if (req.mode === "navigate") return cache.match("./index.html");
        return Response.error();
      });
      if (guardada) { ev.waitUntil(daRede.catch(function () {})); return guardada; }
      return daRede;
    });
  }));
});
