/* WaveAI Hub service worker — offline shell */
const CACHE = "waveai-hub-v1";
const ASSETS = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png",
  "./assets/sample-1.jpg", "./assets/sample-2.jpg", "./assets/sample-3.jpg",
  "./assets/sample-4.jpg", "./assets/sample-5.jpg", "./assets/sample-6.jpg",
  "./assets/logos/openai.svg", "./assets/logos/googlegemini.svg", "./assets/logos/anthropic.svg",
  "./assets/logos/deepseek.svg", "./assets/logos/elevenlabs.svg", "./assets/logos/qwen.svg",
  "./assets/logos/meta.svg", "./assets/logos/suno.svg", "./assets/logos/huggingface.svg",
  "./assets/logos/perplexity.svg", "./assets/logos/mistralai.svg"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
  ).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request).then(res => {
      const copy = res.clone();
      if (new URL(e.request.url).origin === location.origin)
        caches.open(CACHE).then(c => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true })
      .then(hit => hit || caches.match("./index.html")))
  );
});
