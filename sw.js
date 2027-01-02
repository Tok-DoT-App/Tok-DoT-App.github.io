// Double Bite!! 本体。構成を変える場合はキャッシュ名も更新する。
const PREFIX = "double-bite-app-v";
const CACHE_NAME = PREFIX + "160";
const root = self.registration.scope;
const url = path => new URL(path, root).href;
const numbered = n => String(n).padStart(2, "0");
const assets = [
  "index.html", "manifest.json", "icon-192.png", "icon-512.png",
  "PartnerMind.js", "SasoiNoMeijin.js", "sasoiTouchMove.js",
  "sasoiScoreManager.js", "backupManager.js",
  "fonts/DSEG7Classic-Regular.woff2", "images/icon-512.png", "images/wakasagi.webp",
  ...Array.from({length:15}, (_, i) => "scores/score" + numbered(i+1) + ".js"),
  ...Array.from({length:34}, (_, i) => i+1)
    .filter(n => n !== 31)
    .map(n => "images/sasoi-score" + numbered(n) + "-bg.webp")
].map(url);
const localFiles = new Set(assets);
const page = url("index.html");

// addAll は全件成功したときだけ一括で書き込む。旧版を先に消さない。
let updating;
function refresh(){
  if(!updating){
    updating = (async () => {
      const cache = await caches.open(CACHE_NAME);
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 90000);
      try {
        await cache.addAll(assets.map(path => new Request(path, {
          cache:"no-cache", redirect:"error", signal:controller.signal
        })));
      } finally {
        clearTimeout(timer);
        controller.abort();
      }
    })().finally(() => { updating = null; });
  }
  return updating;
}

self.addEventListener("install", event => {
  event.waitUntil(refresh().then(() => self.skipWaiting()));
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE_NAME)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("message", event => {
  if(event.data !== "refresh-double-bite") return;
  event.waitUntil(refresh().catch(error => {
    console.warn("更新を保留し、保存済みの版を使います。", error);
  }));
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if(request.method !== "GET") return;
  const target = new URL(request.url);
  if(request.mode === "navigate") target.search = "";
  const key = target.href === root ? page : target.href;
  if(!localFiles.has(key)) return;
  event.respondWith((async () => {
    const cached = await caches.match(key, {cacheName:CACHE_NAME});
    if(cached) return cached;
    return fetch(request);
  })());
});
