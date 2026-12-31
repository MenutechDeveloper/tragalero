// Se ejecuta una sola vez, al instalar el service worker.
self.addEventListener('install', (event) => {
  self.skipWaiting(); // Toma el control sin esperar a que se cierren las pestañas.
});

// Se ejecuta cuando el service worker queda activo.
self.addEventListener('activate', (event) => {
  clients.claim(); // Pasa a controlar las pestañas que ya estaban abiertas.
});

// Intercepta las peticiones de la app.
self.addEventListener('fetch', () => {
  // Sin caché por ahora; aquí se puede agregar la estrategia.
});
