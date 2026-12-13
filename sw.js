/* ميعادك — service worker للإشعارات الفورية (Web Push) */
var SW_V = '2026-12-13-1';
var ORIGIN = self.location.origin;
self.addEventListener('install', function (e) { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

function safeUrl(u) {
  var s = (typeof u === 'string' && u) ? u : '';
  return s.indexOf(ORIGIN) === 0 ? s : './';
}

self.addEventListener('push', function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { body: e.data ? e.data.text() : '' }; }
  var url = safeUrl(d.url);
  e.waitUntil(self.registration.showNotification(d.title || 'ميعادك', {
    body: d.body || '',
    icon: './icon-192.png',
    badge: './icon-192.png',
    dir: 'rtl',
    lang: 'ar',
    tag: d.tag || 'miadak',
    data: { url: url }
  }));
});

self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = safeUrl(e.notification.data && e.notification.data.url);
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      if (c.url.indexOf('atebba-misr-eg.github.io') !== -1 && 'focus' in c) {
        if ('navigate' in c) { try { c.navigate(url); } catch (err) {} }
        return c.focus();
      }
    }
    return clients.openWindow(url);
  }));
});
