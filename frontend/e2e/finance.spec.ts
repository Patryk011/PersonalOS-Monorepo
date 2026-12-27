import { expect, type Page, test } from '@playwright/test'

import { mockSession, openPage, saveVideo } from './helpers'

const toMoney = (amountMinor: number) => ({ amountMinor, currency: 'PLN' })

const groceries = { id: 'groceries', name: 'Groceries' }

const transport = { id: 'transport', name: 'Transport' }

const toExpense = (id: string, title: string, amountMinor: number, category: null | typeof groceries) => ({
  amount: toMoney(amountMinor),
  categoryId: category?.id ?? null,
  categoryName: category?.name ?? null,
  date: '2027-01-12',
  id,
  note: null as null | string,
  recurring: false,
  title,
  type: 'EXPENSE',
})

const fuel = toExpense('fuel', 'Fuel', 4600, transport)

const shopping = { ...toExpense('shopping', 'Weekly shopping', 14260, groceries), date: '2027-01-11' }

const salary = { ...toExpense('salary', 'Salary', 850000, null), date: '2027-01-08', recurring: true, type: 'INCOME' }

const emergencyFund = {
  contributions: [
    { amount: toMoney(100000), confirmed: true, date: '2027-01-08', goalId: 'fund', id: 'c1', note: null },
  ],
  id: 'fund',
  monthlyPlan: toMoney(100000),
  name: 'Emergency fund',
  savedAmount: toMoney(1240000),
  targetAmount: toMoney(2000000),
  targetDate: null as null | string,
}

const usedData = {
  categories: [groceries, transport],
  goals: [emergencyFund],
  transactions: [fuel, shopping, salary],
}

const emptyData: typeof usedData = { categories: [], goals: [], transactions: [] }

const mockFinance = async (page: Page, start = usedData) => {
  const data = structuredClone(start)
  const sent: Array<{ body: unknown; path: string }> = []

  await page.route('**/api/v1/finance/**', async (route) => {
    const request = route.request()
    const { pathname, searchParams } = new URL(request.url())
    const path = pathname.replace('/api/v1/finance/', '')
    const method = request.method()
    const [resource, id] = path.split('/')
    const body = method === 'POST' || method === 'PATCH' ? request.postDataJSON() : undefined
    if (method !== 'GET') {
      sent.push({ body, path: `${method} ${path}` })
    }

    if (resource === 'savings-goals') {
      await route.fulfill({ json: data.goals })
      return
    }
    if (resource === 'categories') {
      const added = { id: 'new-category', name: body?.name }
      data.categories.push(...(body ? [added] : []))
      await route.fulfill({ json: body ? added : data.categories })
      return
    }
    if (method === 'POST') {
      const category = data.categories.find((known) => known.id === body.categoryId) ?? null
      const added = { ...toExpense('added', body.title, body.amountMinor, category), date: body.date }
      data.transactions.unshift(added)
      await route.fulfill({ json: added, status: 201 })
      return
    }
    if (method === 'DELETE') {
      data.transactions = data.transactions.filter((transaction) => transaction.id !== id)
      await route.fulfill({ status: 204 })
      return
    }
    if (method === 'PATCH') {
      data.transactions = data.transactions.map((transaction) =>
        transaction.id === id
          ? { ...transaction, amount: toMoney(body.amountMinor), date: body.date, title: body.title }
          : transaction,
      )
      await route.fulfill({ json: data.transactions.find((transaction) => transaction.id === id) })
      return
    }
    const month = searchParams.get('month') ?? ''
    await route.fulfill({ json: data.transactions.filter(({ date }) => date.startsWith(month)) })
  })

  return sent
}

test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: new Date('2027-01-13T10:18:00Z') })
  await mockSession(page)
})

test.afterEach(saveVideo)

test('adds the first expense with its category and takes it back', async ({ page }) => {
  const sent = await mockFinance(page, emptyData)
  const main = await openPage(page, '/finance/transactions')

  await expect(main.getByRole('heading', { name: 'No transactions yet' })).toBeVisible()
  await main.getByRole('button', { name: 'Add expense' }).click()
  const dialog = page.getByRole('dialog', { name: 'Add expense' })
  await expect(dialog.getByLabel('Amount')).toBeFocused()
  await dialog.getByRole('button', { name: 'Save expense' }).click()
  await expect(dialog.getByText('Enter an amount above 0')).toBeVisible()
  await expect(dialog.getByText('Enter a category, such as Groceries')).toBeVisible()

  await dialog.getByLabel('Amount').fill('38,40')
  await dialog.getByLabel('Category').fill('Groceries')
  await dialog.getByLabel('Note, optional').fill('Bakery and fruit')
  await dialog.getByRole('button', { name: 'Save expense' }).click()

  await expect(dialog).toBeHidden()
  await expect(main.getByText('1 transaction in January')).toBeVisible()
  const row = main.getByRole('listitem').filter({ hasText: 'Bakery and fruit' })
  await expect(row).toContainText('Groceries')
  await expect(row).toContainText('38.40 PLN')
  expect(sent.map(({ path }) => path)).toEqual(['POST categories', 'POST transactions'])
  expect(sent[1]?.body).toMatchObject({
    amountMinor: 3840,
    categoryId: 'new-category',
    date: '2027-01-13',
    title: 'Bakery and fruit',
    type: 'EXPENSE',
  })

  const toast = page.getByRole('alert').filter({ hasText: '38.40 PLN added to Groceries' })
  await toast.getByRole('button', { name: 'Undo' }).click()

  await expect(toast).toBeHidden()
  await expect(row).toBeHidden()
  expect(sent.at(-1)?.path).toBe('DELETE transactions/added')
})

test('finds, changes and deletes a transaction', async ({ page }) => {
  const sent = await mockFinance(page)
  const main = await openPage(page, '/finance/transactions')

  await expect(main.getByText('4 transactions in January')).toBeVisible()
  await expect(main.getByRole('listitem').filter({ hasText: 'Salary' })).toContainText('+8,500.00 PLN')
  await expect(main.getByRole('listitem').filter({ hasText: 'Emergency fund' })).toContainText('Savings')

  await main.getByRole('searchbox', { name: 'Search transactions' }).fill('fuel')
  await expect(main.getByText('1 transaction in January, 46.00 PLN')).toBeVisible()
  await main.getByRole('searchbox', { name: 'Search transactions' }).fill('')

  await main.getByRole('button', { name: 'Filters' }).click()
  const filters = page.getByRole('dialog', { name: 'Filters' })
  await filters.getByLabel('Category').selectOption('Groceries')
  await filters.getByRole('button', { name: 'Show transactions' }).click()
  await expect(main.getByText('1 transaction in Groceries, 142.60 PLN')).toBeVisible()

  await main.getByRole('button', { name: 'Edit Weekly shopping' }).click()
  const dialog = page.getByRole('dialog', { name: 'Edit expense' })
  await expect(dialog.getByLabel('Amount, PLN')).toHaveValue('142.60')
  await dialog.getByLabel('Amount, PLN').fill('150')
  await dialog.getByRole('button', { name: 'Save changes' }).click()
  await expect(main.getByText('1 transaction in Groceries, 150.00 PLN')).toBeVisible()
  expect(sent.at(-1)).toEqual({
    body: { amountMinor: 15000, categoryId: 'groceries', date: '2027-01-11', title: 'Weekly shopping' },
    path: 'PATCH transactions/shopping',
  })

  await main.getByRole('button', { name: 'Edit Weekly shopping' }).click()
  await dialog.getByRole('button', { name: 'Delete' }).click()
  const confirmation = page.getByRole('dialog', { name: 'Delete this transaction?' })
  await confirmation.getByRole('button', { name: 'Delete' }).click()
  await expect(main.getByText('0 transactions in Groceries')).toBeVisible()

  await main.getByRole('button', { name: 'Clear filters' }).click()
  await expect(main.getByText('3 transactions in January')).toBeVisible()
  await main.getByRole('button', { name: 'Filters' }).click()
  await filters.getByLabel('Month').selectOption('December 2026')
  await filters.getByRole('button', { name: 'Show transactions' }).click()
  await expect(main.getByText('0 transactions in December 2026')).toBeVisible()
})
