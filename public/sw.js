// Service worker do LINKFORGE: recebe os avisos de venda (push) e abre o
// painel quando o vendedor toca na notificacao.

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("push", (event) => {
  let dados = {};

  try {
    dados = event.data ? event.data.json() : {};
  } catch {
    dados = { body: event.data ? event.data.text() : "" };
  }

  const opcoes = {
    body: dados.body || "",
    icon: "/icon-192.png",
    badge: "/icon-192.png",
    data: { url: dados.url || "/dashboard/pedidos" },
  };

  if (dados.tag) opcoes.tag = dados.tag;

  event.waitUntil(
    self.registration.showNotification(dados.title || "LINKFORGE", opcoes)
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  const destino = new URL(
    (event.notification.data && event.notification.data.url) ||
      "/dashboard/pedidos",
    self.location.origin
  ).href;

  event.waitUntil(
    self.clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((janelas) => {
        for (const janela of janelas) {
          if (janela.url === destino && "focus" in janela) {
            return janela.focus();
          }
        }

        return self.clients.openWindow(destino);
      })
  );
});
