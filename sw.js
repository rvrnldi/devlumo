// Lumo service worker: aplikasi bisa dibuka tanpa internet.
// Naikkan angka VERSI setiap kali kamu mengganti index.html supaya HP memuat versi baru.
const VERSI = 'lumo-v1';
const INTI = ['./', './index.html', './manifest.json', './icons/icon-192.png', './icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSI).then(c => c.addAll(INTI)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSI).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.protocol !== 'http:' && u.protocol !== 'https:') return;

  // Halaman: coba internet dulu, kalau gagal pakai salinan tersimpan.
  if (r.mode === 'navigate') {
    e.respondWith(
      fetch(r).then(res => { const s = res.clone(); caches.open(VERSI).then(c => c.put('./index.html', s)); return res; })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  // Berkas lain (ikon, font, pustaka): pakai salinan tersimpan, perbarui di belakang layar.
  e.respondWith(
    caches.match(r).then(hit => {
      const net = fetch(r).then(res => {
        if (res && (res.ok || res.type === 'opaque')) { const s = res.clone(); caches.open(VERSI).then(c => c.put(r, s)); }
        return res;
      }).catch(() => hit);
      return hit || net;
    })
  );
});
