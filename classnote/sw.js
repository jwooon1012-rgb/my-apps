/* 수업 노트: 인터넷이 끊겨도 앱이 열리게 해 주는 도우미.
   항상 인터넷에서 새 버전을 먼저 받고, 안 될 때만 저장해 둔 화면을 보여 줘요.
   학생 기록은 여기서 다루지 않아요(기록은 휴대폰 안 localStorage에만 있어요). */
var CACHE = "classnote-shell-v1";
var SHELL = ["/classnote/", "/classnote/manifest.webmanifest", "/classnote/icon-192.png", "/classnote/apple-touch-icon.png"];
self.addEventListener("install", function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }).catch(function () {}));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r).then(function (res) {
    if (res && res.ok) { var cp = res.clone(); caches.open(CACHE).then(function (c) { c.put(r, cp); }); }
    return res;
  }).catch(function () {
    return caches.match(r).then(function (m) { return m || caches.match("/classnote/"); });
  }));
});
