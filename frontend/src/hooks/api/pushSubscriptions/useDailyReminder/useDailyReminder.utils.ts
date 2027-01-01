import { createPushSubscription, findPushSubscription, hasPush } from '@utils/pushSubscription/pushSubscription'

import { getPushKey, removePushSubscription, savePushSubscription } from '@api/pushSubscriptions/pushSubscriptions.api'

export const loadReminder = async () => {
  const [{ publicKey }, subscription] = await Promise.all([getPushKey(), findPushSubscription()])
  return { isOn: subscription !== null, isSupported: hasPush(), publicKey }
}

export const turnOn = async (publicKey: string) => {
  const permission = await Notification.requestPermission()
  if (permission !== 'granted') {
    return
  }
  const subscription = await createPushSubscription(publicKey)
  const { endpoint, keys } = subscription.toJSON()
  try {
    await savePushSubscription({ auth: keys?.auth ?? '', endpoint: endpoint ?? '', p256dh: keys?.p256dh ?? '' })
  } catch (error) {
    await subscription.unsubscribe()
    throw error
  }
}

export const turnOff = async () => {
  const subscription = await findPushSubscription()
  if (subscription) {
    await removePushSubscription({ endpoint: subscription.endpoint })
    await subscription.unsubscribe()
  }
}
