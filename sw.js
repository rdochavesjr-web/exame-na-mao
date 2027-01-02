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
var CACHE = "exame-na-mao-v19";
/* O leitor de fotos (cerca de 6 MB) fica à parte: não é baixado de novo a cada versão */
var CACHE_LEITOR = "exame-na-mao-leitor-1";
/* "reload" ignora a cópia do navegador: a versão nova nunca se mistura com a antiga */
function novo(arq) { return new Request(arq, { cache: "reload" }); }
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
  "./vendor/fonte.woff2",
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
      return c.addAll(ARQUIVOS_APP.map(novo)).then(function () {
        /* sem "return" de propósito: a instalação não espera as imagens */
        ARQUIVOS_OPCIONAIS.forEach(function (arq) {
          c.add(novo(arq)).catch(function () { /* imagem ausente: segue sem ela */ });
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
        if (n !== CACHE && n !== CACHE_LEITOR) return caches.delete(n);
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
        /* v17: sem atualizar arquivo por arquivo em segundo plano; a troca
           de versão acontece inteira, quando este arquivo (sw.js) muda */
        return emCache;
      }
      return fetch(req).then(function (resp) {
        if (resp && (resp.ok || resp.type === "opaque")) {
          var copia = resp.clone();
          var leitor = /\/vendor\/(ocr-|por\.)/.test(req.url);
          caches.open(leitor ? CACHE_LEITOR : CACHE).then(function (c) { c.put(req, copia); });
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
