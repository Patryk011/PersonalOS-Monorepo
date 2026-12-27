import { expect, test } from '@playwright/test'

import { emptyDashboard, mockSession, openPage, saveVideo } from './helpers'

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime('2027-01-13T10:18:00Z')
  await mockSession(page)
})

test.afterEach(saveVideo)

test('adds an expense from any page and takes it back', async ({ page }) => {
  const saved: Array<unknown> = []
  await page.route('**/api/v1/finance/**', async (route) => {
    const { pathname } = new URL(route.request().url())
    if (route.request().method() === 'POST') {
      saved.push({
        amount: { amountMinor: 3840, currency: 'PLN' },
        categoryId: 'groceries',
        categoryName: 'Groceries',
        date: '2027-01-13',
        id: 'expense',
        recurring: false,
        title: 'Groceries',
        type: 'EXPENSE',
      })
      await route.fulfill({ json: saved[0] })
      return
    }
    if (route.request().method() === 'DELETE') {
      saved.pop()
      await route.fulfill({ status: 204 })
      return
    }
    await route.fulfill({ json: pathname.endsWith('/categories') ? [{ id: 'groceries', name: 'Groceries' }] : [] })
  })
  await page.route('**/api/v1/dashboard', (route) =>
    route.fulfill({
      json: {
        ...emptyDashboard,
        focus: { ...emptyDashboard.focus, actualSeconds: saved.length * 600, plannedSeconds: 3000 },
      },
    }),
  )
  const main = await openPage(page, '/dashboard')
  await expect(main.getByText('Actual 0 min')).toBeVisible()

  await page.getByRole('button', { name: 'Quick add' }).click()
  await page.getByRole('button', { name: 'Add expense' }).click()
  await page.getByLabel('Amount').fill('38.40')
  await page.getByRole('button', { name: 'Save expense' }).click()

  await expect(page.getByRole('alert').filter({ hasText: '38.40 PLN added to Groceries' })).toBeVisible()
  await expect(main.getByText('Actual 10 min')).toBeVisible()

  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(main.getByText('Actual 0 min')).toBeVisible()
})

test('adds a task and opens a page from the menu', async ({ page }) => {
  await page.route('**/api/v1/tasks', async (route) => {
    expect(route.request().postDataJSON()).toEqual({ estimatedSeconds: 1800, title: 'Reply to the landlord' })
    await route.fulfill({ json: {}, status: 201 })
  })
  await openPage(page, '/settings/appearance')
  const menu = page.getByRole('region', { name: 'Quick add' })

  await page.getByRole('button', { name: 'Quick add' }).click()
  await menu.getByRole('button', { name: 'Add task' }).click()
  await page.getByLabel('Title').fill('Reply to the landlord')
  await page.getByRole('dialog').getByRole('button', { name: 'Add task' }).click()
  await expect(page.getByText('“Reply to the landlord” added to your tasks')).toBeVisible()

  await page.getByRole('button', { name: 'Quick add' }).click()
  await menu.getByRole('link', { name: 'Start meditation' }).click()
  await expect(page).toHaveURL(/\/meditation\/session$/)
  await expect(menu).toBeHidden()
})
