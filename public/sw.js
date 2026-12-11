// Service worker do Solo Estudando: funciona sem internet com o que já foi aberto
// (capítulos, painel, dados) e, se o usuário pedir, com a Bíblia inteira baixada.
const VERSION = "v3";
const PAGES = `pages-${VERSION}`;
const DATA = `data-${VERSION}`;
const STATIC = `static-${VERSION}`;
const OFFLINE = "/offline";

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(PAGES).then((c) => c.addAll(["/", OFFLINE])).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((ks) => Promise.all(ks.filter((k) => !k.endsWith(VERSION)).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

const isRsc = (req) => req.headers.get("RSC") === "1" || new URL(req.url).searchParams.has("_rsc");
// chave de cache sem o parâmetro _rsc (que muda a cada build/navegação)
function key(req) {
  const u = new URL(req.url);
  if (u.searchParams.has("_rsc")) {
    u.searchParams.delete("_rsc");
    u.searchParams.set("__rsc", "1");
  }
  if (!isRsc(req) && req.mode === "navigate") u.search = ""; // ?v=16 é tratado no navegador
  return u.toString();
}

async function networkFirst(req, cacheName, fallback) {
  const c = await caches.open(cacheName);
  try {
    const res = await fetch(req);
    if (res.ok) c.put(key(req), res.clone());
    return res;
  } catch {
    const hit = await c.match(key(req));
    if (hit) return hit;
    if (fallback) return (await caches.match(fallback)) || Response.error();
    return Response.error();
  }
}
async function cacheFirst(req, cacheName) {
  const c = await caches.open(cacheName);
  const hit = await c.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok) c.put(req, res.clone());
  return res;
}
async function staleWhileRevalidate(req, cacheName) {
  const c = await caches.open(cacheName);
  const hit = await c.match(req);
  const net = fetch(req)
    .then((res) => {
      if (res.ok) c.put(req, res.clone());
      return res;
    })
    .catch(() => hit || Response.error());
  return hit || net;
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const u = new URL(req.url);
  if (u.origin !== location.origin) return;
  if (u.pathname.startsWith("/api/")) return;
  if (u.pathname.startsWith("/icons/") || u.pathname.startsWith("/brand/") || ["/favicon.ico", "/icon.svg", "/apple-icon.png", "/opengraph-image.png"].includes(u.pathname)) {
    e.respondWith(networkFirst(req, STATIC));
  } else if (u.pathname.startsWith("/_next/static/") || /\.(woff2?|png|svg|ico)$/.test(u.pathname)) {
    e.respondWith(cacheFirst(req, STATIC));
  } else if (u.pathname.startsWith("/data/")) {
    // os arquivos combinados da busca/biblioteca são grandes: não guardar automaticamente
    if (/\/_all\.json$/.test(u.pathname) && !u.pathname.startsWith("/data/text/")) return;
    e.respondWith(staleWhileRevalidate(req, DATA));
  } else if (req.mode === "navigate") {
    e.respondWith(networkFirst(req, PAGES, OFFLINE));
  } else if (isRsc(req)) {
    e.respondWith(networkFirst(req, PAGES));
  }
});

// "Baixar a Bíblia": guarda todas as páginas de capítulo (e o texto por capítulo) para ler sem internet
// "Nova versão — atualizar": apaga as páginas guardadas para a próxima carga vir da rede
self.addEventListener("message", (e) => {
  if (e.data?.type === "clear-pages") e.waitUntil(caches.delete(PAGES));
});
self.addEventListener("message", (e) => {
  if (e.data?.type !== "download-bible") return;
  const urls = e.data.urls || [];
  const port = e.ports?.[0];
  e.waitUntil(
    (async () => {
      const pages = await caches.open(PAGES);
      const data = await caches.open(DATA);
      let done = 0;
      const queue = [...urls];
      async function worker() {
        while (queue.length) {
          const [page, txt] = queue.shift();
          try {
            if (!(await pages.match(new URL(page, location.origin).toString()))) {
              const r = await fetch(page);
              if (r.ok) await pages.put(new URL(page, location.origin).toString(), r);
            }
            if (txt && !(await data.match(txt))) {
              const r2 = await fetch(txt);
              if (r2.ok) await data.put(txt, r2);
            }
          } catch {}
          done++;
          if (done % 10 === 0 || done === urls.length) port?.postMessage({ done, total: urls.length });
        }
      }
      await Promise.all([worker(), worker(), worker(), worker()]);
    })(),
  );
});
