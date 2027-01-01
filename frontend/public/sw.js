self.addEventListener('push', (event) => {
  const { body, title, url } = event.data.json()
  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      data: url,
      icon: '/icons/icon-192.png',
      tag: 'daily-reminder',
    }),
  )
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  event.waitUntil(self.clients.openWindow(event.notification.data))
})
