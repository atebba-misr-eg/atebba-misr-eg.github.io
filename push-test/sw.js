/* ميعادك — service worker لصفحة التجربة فقط (نطاق /push-test/)
   ما بيلمسش sw.js الأساسي ولا اشتراكات الموقع الحقيقية. */

self.addEventListener('install', function (e) { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

var SITE = 'https://atebba-misr-eg.github.io/';

self.addEventListener('push', function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { body: e.data ? e.data.text() : '' }; }
  var url = d.url && d.url.indexOf(SITE) === 0 ? d.url : './';
  e.waitUntil(self.registration.showNotification(d.title || 'ميعادك — تجربة', {
    body: d.body || '',
    icon: '../icon-192.png',
    badge: '../icon-192.png',
    dir: 'rtl',
    lang: 'ar',
    tag: d.tag || 'miadak-test',
    data: { url: url }
  }));
});

self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || './';
  if (url.indexOf(SITE) !== 0) url = './';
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
