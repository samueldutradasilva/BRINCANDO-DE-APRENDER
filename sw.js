/* Service worker: guarda o jogo no aparelho para funcionar sem internet.
   Estratégia: responde do cache na hora e atualiza o cache em segundo plano.
   Ao adicionar um arquivo ao jogo, inclua-o em ARQUIVOS (o teste tests/pwa.test.js confere). */
var VERSAO = "brincando-v3";
var ARQUIVOS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./css/estilo.css",
  "./css/fontes/fredoka.woff2",
  "./js/voz.js",
  "./js/adaptativo.js",
  "./js/escola.js",
  "./js/pwa.js",
  "./js/jogos/registro.js",
  "./js/sons.js",
  "./js/interface.js",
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
  "./icones/favicon-32.png",
  "./imagens/abacaxi.webp",
  "./imagens/abelha.webp",
  "./imagens/arvore.webp",
  "./imagens/baiacu.webp",
  "./imagens/baleia.webp",
  "./imagens/banana.webp",
  "./imagens/barco.webp",
  "./imagens/bicicleta.webp",
  "./imagens/bolhas.webp",
  "./imagens/borboleta.webp",
  "./imagens/bronze.webp",
  "./imagens/broto.webp",
  "./imagens/cachorro.webp",
  "./imagens/camiseta.webp",
  "./imagens/caranguejo.webp",
  "./imagens/carro.webp",
  "./imagens/cartaz.webp",
  "./imagens/casa.webp",
  "./imagens/cavalo.webp",
  "./imagens/cenoura.webp",
  "./imagens/ciencia.webp",
  "./imagens/coelho.webp",
  "./imagens/cogumelo.webp",
  "./imagens/concha.webp",
  "./imagens/coracao.webp",
  "./imagens/coral.webp",
  "./imagens/corrida.webp",
  "./imagens/coruja.webp",
  "./imagens/dado.webp",
  "./imagens/elefante.webp",
  "./imagens/escola.webp",
  "./imagens/estrela.webp",
  "./imagens/figurinhas.webp",
  "./imagens/foca.webp",
  "./imagens/fogo.webp",
  "./imagens/folha.webp",
  "./imagens/galo.webp",
  "./imagens/gato.webp",
  "./imagens/gelo.webp",
  "./imagens/girassol.webp",
  "./imagens/ideia.webp",
  "./imagens/leao.webp",
  "./imagens/letras.webp",
  "./imagens/livro.webp",
  "./imagens/livros.webp",
  "./imagens/maca.webp",
  "./imagens/macaco.webp",
  "./imagens/martelo.webp",
  "./imagens/melancia.webp",
  "./imagens/milho.webp",
  "./imagens/mochila.webp",
  "./imagens/morango.webp",
  "./imagens/numeros.webp",
  "./imagens/onibus.webp",
  "./imagens/ouro.webp",
  "./imagens/ovo.webp",
  "./imagens/pao.webp",
  "./imagens/patas.webp",
  "./imagens/pato.webp",
  "./imagens/peixe.webp",
  "./imagens/pera.webp",
  "./imagens/pinguim.webp",
  "./imagens/pizza.webp",
  "./imagens/polvo.webp",
  "./imagens/praia.webp",
  "./imagens/prata.webp",
  "./imagens/quebracabeca.webp",
  "./imagens/raposa.webp",
  "./imagens/sapato.webp",
  "./imagens/sapo.webp",
  "./imagens/sino.webp",
  "./imagens/tartaruga.webp",
  "./imagens/tomate.webp",
  "./imagens/trofeu.webp",
  "./imagens/urso.webp",
  "./imagens/uva.webp",
  "./imagens/vaca.webp",
  "./imagens/videogame.webp"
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
