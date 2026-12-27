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
