export const hasPush = () => 'serviceWorker' in navigator && 'PushManager' in globalThis

export const findPushSubscription = async () => {
  const registration = hasPush() ? await navigator.serviceWorker.getRegistration('/sw.js') : undefined
  return (await registration?.pushManager.getSubscription()) ?? null
}

export const createPushSubscription = async (publicKey: string) => {
  await navigator.serviceWorker.register('/sw.js')
  const { pushManager } = await navigator.serviceWorker.ready
  return pushManager.subscribe({ applicationServerKey: publicKey, userVisibleOnly: true })
}
