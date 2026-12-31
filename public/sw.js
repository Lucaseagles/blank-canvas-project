/* eslint-disable no-restricted-globals */
const sw = self;

sw.addEventListener('push', (event) => {
  if (!event.data) return;

  try {
    const data = event.data.json();
    const options = {
      body: data.body,
      icon: data.icon || '/favicon.ico',
      badge: '/favicon.ico',
      data: data.data,
      vibrate: [100, 50, 100],
    };

    event.waitUntil(
      sw.registration.showNotification(data.title, options)
    );
  } catch (err) {
    console.error('Error handling push event:', err);
  }
});

sw.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const scopeUrl = new URL(sw.registration.scope);
  const requestedUrl = new URL(event.notification.data?.url || '/', scopeUrl);
  const urlToOpen = requestedUrl.origin === scopeUrl.origin ? requestedUrl : new URL('/', scopeUrl);

  event.waitUntil(
    sw.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      // Focus an existing tab for the target route even when the payload used a relative URL.
      for (let i = 0; i < windowClients.length; i++) {
        const client = windowClients[i];
        try {
          const clientUrl = new URL(client.url);
          if (clientUrl.origin === urlToOpen.origin && clientUrl.pathname === urlToOpen.pathname && 'focus' in client) {
            return client.focus();
          }
        } catch {
          // Ignore malformed or non-HTTP client URLs and open the target below.
        }
      }
      // If not, open a new one.
      if (sw.clients.openWindow) {
        return sw.clients.openWindow(urlToOpen.href);
      }
    })
  );
});
