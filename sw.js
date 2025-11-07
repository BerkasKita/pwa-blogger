// Nama cache dan versi
const CACHE_NAME = 'blogger-pwa-cache-v1';
// Daftar file yang akan di-cache saat instalasi
const urlsToCache = [
  '/',
  '/p/halaman-offline.html' // Halaman fallback jika offline dan halaman tidak ada di cache
];

// Event: Install
// Saat service worker diinstal, buka cache dan tambahkan file inti ke dalamnya.
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Cache dibuka');
        return cache.addAll(urlsToCache);
      })
  );
});

// Event: Fetch
// Saat browser meminta resource (halaman, gambar, dll.)
self.addEventListener('fetch', event => {
  event.respondWith(
    // Coba cari resource di cache terlebih dahulu
    caches.match(event.request)
      .then(response => {
        // Jika resource ditemukan di cache, kembalikan dari cache
        if (response) {
          return response;
        }
        
        // Jika tidak ada di cache, coba ambil dari jaringan (internet)
        return fetch(event.request).then(
          response => {
            // Jika respons tidak valid, kembalikan saja
            if (!response || response.status !== 200 || response.type !== 'basic') {
              return response;
            }

            // Penting: Gandakan respons. Satu untuk browser, satu untuk cache.
            var responseToCache = response.clone();

            caches.open(CACHE_NAME)
              .then(cache => {
                // Tambahkan respons dari jaringan ke dalam cache untuk penggunaan berikutnya
                cache.put(event.request, responseToCache);
              });

            return response;
          }
        ).catch(() => {
          // Jika pengambilan dari jaringan gagal (misalnya, offline), tampilkan halaman fallback
          return caches.match('/p/halaman-offline.html');
        });
      })
  );
});

// Event: Activate
// Hapus cache lama jika ada versi baru
self.addEventListener('activate', event => {
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});