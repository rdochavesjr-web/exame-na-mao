"use strict";
/* =====================================================================
   Exame na Mão — Service Worker (PWA, v1)
   Objetivo: o app abre e funciona SEM internet depois da primeira
   visita. Estratégia:
   - Arquivos do próprio app (HTML/CSS/JS/ícones/manifest): cache
     primeiro, rede como reserva (e atualiza o cache quando der).
   - Biblioteca PDF.js: arquivo LOCAL do app (pasta vendor/), guardado
     no mesmo cache — o app não depende de internet nem de CDN para
     nada, nem para ler o PDF.
   NENHUM dado de exame passa por aqui: o service worker só guarda
   arquivos do programa, nunca conteúdo do usuário.
   ===================================================================== */
var CACHE = "exame-na-mao-v10";
var ARQUIVOS_APP = [
  "./",
  "./index.html",
  "./style.css",
  "./app.js",
  "./vacinas.js",
  "./vendor/pdf.min.js",
  "./vendor/pdf.worker.min.js",
  "./manifest.webmanifest"
];
/* Imagens: se alguma faltar, o modo sem internet continua funcionando. */
var ARQUIVOS_OPCIONAIS = [
  "./revisao.html",
  "./revisao.js",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png",
  "./apple-touch-icon.png"
];

self.addEventListener("install", function (ev) {
  ev.waitUntil(
    caches.open(CACHE).then(function (c) {
      return c.addAll(ARQUIVOS_APP).then(function () {
        /* sem "return" de propósito: a instalação não espera as imagens */
        ARQUIVOS_OPCIONAIS.forEach(function (arq) {
          c.add(arq).catch(function () { /* imagem ausente: segue sem ela */ });
        });
      });
    })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (ev) {
  ev.waitUntil(
    caches.keys().then(function (nomes) {
      return Promise.all(nomes.map(function (n) {
        if (n !== CACHE) return caches.delete(n);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (ev) {
  var req = ev.request;
  if (req.method !== "GET") return;
  ev.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (emCache) {
      if (emCache) {
        /* cache primeiro; tenta atualizar em segundo plano quando for
           arquivo do próprio app (para pegar versões novas) */
        if (new URL(req.url).origin === self.location.origin) {
          fetch(req).then(function (resp) {
            if (resp && resp.ok) {
              var copia = resp.clone();
              caches.open(CACHE).then(function (c) { c.put(req, copia); });
            }
          }).catch(function () { /* offline: o cache já respondeu */ });
        }
        return emCache;
      }
      return fetch(req).then(function (resp) {
        if (resp && (resp.ok || resp.type === "opaque")) {
          var copia = resp.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copia); });
        }
        return resp;
      }).catch(function (erro) {
        /* Sem cache e sem rede: para navegação, devolve a página
           inicial guardada; para os demais arquivos (ex.: PDF.js),
           propaga o erro e o app avisa com elegância. */
        if (req.mode === "navigate") {
          return caches.match("./index.html");
        }
        throw erro;
      });
    })
  );
});
