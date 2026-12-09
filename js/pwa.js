/* Instalação como app e funcionamento offline. Só ativa quando a página vem de http(s). */
(function (raiz) {
  "use strict";
  var BA = raiz.BA = raiz.BA || {};
  var pedido = null;
  var ouvintes = [];

  function avisar() { ouvintes.forEach(function (f) { try { f(); } catch (e) {} }); }

  BA.pwa = {
    podeInstalar: function () { return !!pedido; },
    instalado: function () {
      return (raiz.matchMedia && raiz.matchMedia("(display-mode: standalone)").matches) || raiz.navigator.standalone === true;
    },
    aoMudar: function (f) { ouvintes.push(f); },
    instalar: function () {
      if (!pedido) return;
      var p = pedido;
      pedido = null;
      p.prompt();
      if (p.userChoice) p.userChoice.then(avisar, avisar); else avisar();
    }
  };

  raiz.addEventListener("beforeinstallprompt", function (ev) { ev.preventDefault(); pedido = ev; avisar(); });
  raiz.addEventListener("appinstalled", function () { pedido = null; avisar(); });

  var web = /^https?:$/.test(raiz.location.protocol);
  if (web && "serviceWorker" in raiz.navigator) {
    raiz.addEventListener("load", function () { raiz.navigator.serviceWorker.register("sw.js").catch(function () {}); });
  }
})(this);
