import { expect, test } from '@playwright/test'

import { mockSession, openPage, saveVideo } from './helpers'

test.beforeEach(({ page }) => mockSession(page))

test.afterEach(saveVideo)

test('Reminders are switched one by one', async ({ page }) => {
  const main = await openPage(page, '/settings/notifications')
  const paymentDue = main.getByRole('switch', { name: 'Payment due' })

  await expect(paymentDue).toBeChecked()
  const saving = page.waitForRequest((request) => request.method() === 'PATCH')
  await paymentDue.click()

  expect((await saving).postDataJSON()).toEqual({
    notifications: {
      breakEnds: true,
      focusSessionEnds: true,
      meditationTime: true,
      paymentDue: false,
      weeklyReviewReady: false,
    },
  })
  await expect(paymentDue).not.toBeChecked()
})

// A browser under test has no push service, so the page gets a stand-in for its subscription.
const standInForPush = () => {
  let subscription: null | object = null
  const endpoint = 'https://push.example/browser'
  const create = () => ({
    endpoint,
    toJSON: () => ({ endpoint, keys: { auth: 'auth-key', p256dh: 'public-key' } }),
    unsubscribe: async () => {
      subscription = null
      return true
    },
  })
  Object.assign(PushManager.prototype, {
    getSubscription: async () => subscription,
    subscribe: async (options: PushSubscriptionOptionsInit) => {
      Object.assign(globalThis, { pushOptions: options })
      subscription = create()
      return subscription
    },
  })
  Object.defineProperty(Notification, 'permission', { value: 'granted' })
  Notification.requestPermission = async () => 'granted'
}

test('The daily reminder is turned on for this browser and off again', async ({ page }) => {
  await page.addInitScript(standInForPush)
  const calls: Array<unknown> = []
  let isDown = true
  await page.route('**/api/v1/push-subscriptions', async (route) => {
    if (route.request().method() === 'GET') {
      await route.fulfill({ json: { publicKey: 'server-key' } })
      return
    }
    calls.push(route.request().postDataJSON())
    await route.fulfill({ status: isDown ? 503 : 204 })
  })
  await page.route('**/api/v1/push-subscriptions/remove', async (route) => {
    calls.push(route.request().postDataJSON())
    await route.fulfill({ status: 204 })
  })
  const main = await openPage(page, '/settings/notifications')
  const reminder = main.getByRole('switch', { name: 'Daily reminder' })

  await reminder.click()
  await expect(main.getByText('The reminder could not be changed. Try again.')).toBeVisible()
  await expect(reminder).not.toBeChecked()

  isDown = false
  await reminder.click()
  await expect(reminder).toBeChecked()
  expect(await page.evaluate(() => Reflect.get(globalThis, 'pushOptions'))).toEqual({
    applicationServerKey: 'server-key',
    userVisibleOnly: true,
  })

  await reminder.click()
  await expect(reminder).not.toBeChecked()
  const saved = { auth: 'auth-key', endpoint: 'https://push.example/browser', p256dh: 'public-key' }
  expect(calls).toEqual([saved, saved, { endpoint: saved.endpoint }])
})

test('The daily reminder is hidden when the server cannot send it', async ({ page }) => {
  const main = await openPage(page, '/settings/notifications')

  await expect(main.getByRole('switch', { name: 'Payment due' })).toBeVisible()
  await expect(main.getByRole('switch', { name: 'Daily reminder' })).toBeHidden()
})

test('Two pushes leave one message on the screen', async ({ baseURL, browserName, playwright }) => {
  test.skip(browserName !== 'chromium', 'Only Chromium can deliver a push in a test')
  // The default headless build refuses every message, the full one does not.
  const browser = await playwright.chromium.launch({ channel: 'chromium' })
  const context = await browser.newContext({ baseURL, permissions: ['notifications'] })
  const page = await context.newPage()
  await openPage(page, '/sign-in')
  const session = await context.newCDPSession(page)
  const registered = new Promise<string>((resolve) => {
    session.on('ServiceWorker.workerRegistrationUpdated', ({ registrations }) => {
      const [registration] = registrations
      if (registration) {
        resolve(registration.registrationId)
      }
    })
  })
  await session.send('ServiceWorker.enable')
  await page.evaluate(async () => {
    await navigator.serviceWorker.register('/sw.js')
    await navigator.serviceWorker.ready
  })

  const data = JSON.stringify({ body: 'Read 20 pages, Meditate', title: '2 habits left today', url: '/habits' })
  const push = { data, origin: new URL(page.url()).origin, registrationId: await registered }
  await session.send('ServiceWorker.deliverPushMessage', push)
  await session.send('ServiceWorker.deliverPushMessage', push)

  const readMessages = () =>
    page.evaluate(async () => {
      const registration = await navigator.serviceWorker.ready
      const messages = await registration.getNotifications()
      return messages.map(({ body, data: url, title }) => ({ body, title, url }))
    })
  await expect.poll(readMessages).toEqual([JSON.parse(data)])
  await browser.close()
})
