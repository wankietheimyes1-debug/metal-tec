/* Metal TEC — Service Worker do Firebase Cloud Messaging
   Mostra a notificação na barra do celular mesmo com o app fechado.
   Contém apenas a configuração pública do Firebase (a mesma do app). */
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyA4iW5OIIR8HtlhsExHedqnqrmu-9A-hgI",
  authDomain: "metal-tec.firebaseapp.com",
  projectId: "metal-tec",
  storageBucket: "metal-tec.firebasestorage.app",
  messagingSenderId: "1035807842833",
  appId: "1:1035807842833:web:ab85bfd89ec238d219c7b0"
});

var messaging = firebase.messaging();

/* Endereço do app: a pasta acima da pasta deste service worker (assets/) */
var appUrl = self.registration.scope.replace(/assets\/?$/, "");

function firstOf(obj, keys) {
  for (var i = 0; i < keys.length; i++) {
    var v = obj[keys[i]];
    if (v != null && String(v).trim() !== "") return String(v);
  }
  return "";
}

messaging.onBackgroundMessage(function (payload) {
  var data = (payload && payload.data) || {};
  var notif = (payload && payload.notification) || {};

  var name = firstOf(data, ["cliente", "clientName", "nome", "name"]);
  var device = firstOf(data, ["aparelho", "device", "modelo", "model"]);

  var title = notif.title || data.title || "Novo cadastro — Metal TEC";
  var body = notif.body || data.body || "";
  if (!body) {
    body = name ? (name + (device ? " — " + device : "")) : "Um cliente novo se cadastrou pelo formulário.";
  }

  return self.registration.showNotification(title, {
    body: body,
    tag: "metaltec-novo-cadastro",
    renotify: true,
    data: { url: appUrl }
  });
});

self.addEventListener("notificationclick", function (event) {
  event.notification.close();
  var target = (event.notification.data && event.notification.data.url) || appUrl;
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (list) {
      for (var i = 0; i < list.length; i++) {
        var c = list[i];
        if (c.url && c.url.indexOf(target) === 0 && "focus" in c) return c.focus();
      }
      if (self.clients.openWindow) return self.clients.openWindow(target);
    })
  );
});
