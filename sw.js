/* Service worker dashboard Kalpolo: terima Web Push chat CS. */
self.addEventListener("install", function (event) { self.skipWaiting(); });
self.addEventListener("activate", function (event) { event.waitUntil(self.clients.claim()); });

self.addEventListener("push", function (event) {
  var data = {};
  try { data = event.data ? event.data.json() : {}; } catch (e) {
    data = { title: "Chat baru di Kalpolo", body: event.data ? event.data.text() : "" };
  }
  event.waitUntil(self.registration.showNotification(data.title || "Chat baru di Kalpolo", {
    body: data.body || "Ada pesan baru dari pengunjung website.",
    icon: "img/cs-avatar.svg",
    badge: "img/kp.png",
    tag: "kalpolo-chat",
    renotify: true,
    data: { url: data.url || "admin.html#chat" }
  }));
});

self.addEventListener("notificationclick", function (event) {
  event.notification.close();
  var target = (event.notification.data && event.notification.data.url) || "admin.html#chat";
  event.waitUntil(clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) {
      if (list[i].url.indexOf("admin.html") !== -1 && "focus" in list[i]) {
        list[i].navigate(target);
        return list[i].focus();
      }
    }
    return clients.openWindow(target);
  }));
});
