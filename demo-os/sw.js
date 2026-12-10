/* Service worker mínimo da demonstração do Sistema de OS.
   Cache apenas os arquivos da própria demonstração (mesma origem e mesmo
   escopo). NÃO intercepta nem cacheia chamadas ao Firestore, ao Mercado
   Pago ou qualquer URL de outra origem: essas passam direto para a rede. */

const CACHE_NAME = "sistema-os-demo-v1";
const SCOPE_URLS = [
  "./",
  "index.html",
  "manifest.json",
  "icon-192.png",
  "icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SCOPE_URLS))
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);

  // Só atende requisições GET dentro do escopo da demonstração.
  // Qualquer outra origem (Firestore, Mercado Pago, CDNs) vai direto à rede.
  const inScope =
    event.request.method === "GET" &&
    url.origin === self.location.origin &&
    url.pathname.startsWith("/metal-tec/demo-os/");

  if (!inScope) {
    return; // não intercepta: deixa o navegador buscar na rede normalmente
  }

  event.respondWith(
    caches.match(event.request).then(
      (cached) =>
        cached ||
        fetch(event.request).then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
    )
  );
});
