import { expect, type Page, test } from '@playwright/test'

import { mockSession, openPage, saveVideo } from './helpers'

interface IRecord {
  [field: string]: unknown
  id: string
}

type TResource =
  'categories' | 'income-sources' | 'planned-payments' | 'recurring-expenses' | 'savings-goals' | 'transactions'

type TData = Record<TResource, Array<IRecord>>

const toMoney = (amountMinor: number) => ({ amountMinor, currency: 'PLN' })

const groceries = { id: 'groceries', name: 'Groceries' }

const transport = { id: 'transport', name: 'Transport' }

const toExpense = (id: string, title: string, amountMinor: number, category?: typeof groceries) => ({
  amount: toMoney(amountMinor),
  categoryId: category?.id ?? null,
  categoryName: category?.name ?? null,
  date: '2027-01-12',
  id,
  note: null,
  recurring: false,
  title,
  type: 'EXPENSE',
})

const toPayment = (id: string, title: string, amountMinor: number, day: number) => ({
  confirmedTransactionId: null,
  dueDate: `2027-01-${day}`,
  id: `${id}-01`,
  plannedAmount: toMoney(amountMinor),
  sourceId: id,
  sourceType: 'EXPENSE',
  status: 'PLANNED',
  title,
  yearMonth: '2027-01',
})

const toSource = (id: string, name: string, amountMinor: number, dayOfMonth: number) => ({
  active: true,
  categoryId: null,
  dayOfMonth,
  expectedAmount: toMoney(amountMinor),
  id,
  name,
  note: null,
})

interface IContribution {
  amount: ReturnType<typeof toMoney>
  confirmed: boolean
  date: string
  goalId: string
  id: string
  note: null
}

const emergencyFund = {
  contributions: [
    { amount: toMoney(1240000), confirmed: true, date: '2027-01-08', goalId: 'fund', id: 'saved', note: null },
  ],
  id: 'fund',
  monthlyPlan: toMoney(100000),
  name: 'Emergency fund',
  savedAmount: toMoney(1240000),
  targetAmount: toMoney(2000000),
  targetDate: null,
}

const emptyData: TData = {
  categories: [],
  'income-sources': [],
  'planned-payments': [],
  'recurring-expenses': [],
  'savings-goals': [],
  transactions: [],
}

const usedData: TData = {
  categories: [groceries, transport],
  'income-sources': [toSource('salary', 'Salary', 850000, 10)],
  'planned-payments': [
    toPayment('electricity', 'Electricity', 21000, 15),
    toPayment('phone', 'Phone', 5000, 18),
    { ...toPayment('salary', 'Salary', 850000, 10), sourceType: 'INCOME' },
  ],
  'recurring-expenses': [toSource('electricity', 'Electricity', 21000, 15), toSource('phone', 'Phone', 5000, 18)],
  'savings-goals': [emergencyFund],
  transactions: [
    toExpense('fuel', 'Fuel', 4600, transport),
    { ...toExpense('shopping', 'Weekly shopping', 14260, groceries), date: '2027-01-11' },
    { ...toExpense('bonus', 'Bonus', 850000), date: '2027-01-08', type: 'INCOME' },
  ],
}

const toAdded = (resource: string, body: Record<string, unknown>, data: TData): IRecord => {
  if (resource === 'transactions') {
    const category = data.categories.find(({ id }) => id === body.categoryId)
    return {
      ...toExpense('added', String(body.title), Number(body.amountMinor)),
      ...body,
      categoryName: category?.name,
    }
  }
  if (resource === 'recurring-expenses' || resource === 'income-sources') {
    const added = toSource('added', String(body.name), Number(body.expectedAmountMinor), Number(body.dayOfMonth))
    data['planned-payments'].push({
      ...toPayment('added', added.name, added.expectedAmount.amountMinor, added.dayOfMonth),
      sourceType: resource === 'income-sources' ? 'INCOME' : 'EXPENSE',
    })
    return { ...added, ...body }
  }
  if (resource === 'savings-goals') {
    return toGoal({ contributions: [], id: 'added', savedAmount: toMoney(0) }, body)
  }
  return { id: 'added', ...body }
}

const settlePayment = (data: TData, id: string, action: string, body: null | Record<string, unknown>) => {
  const change = {
    confirmedAmount: body && toMoney(Number(body.actualAmountMinor)),
    confirmedDate: body && body.paidDate,
    confirmedTransactionId: body && 'paid',
    status: { confirm: 'CONFIRMED', reopen: 'PLANNED', skip: 'SKIPPED' }[action],
  }
  data['planned-payments'] = data['planned-payments'].map((payment) =>
    payment.id === id ? { ...payment, ...change } : payment,
  )
  if (body) {
    const payment = data['planned-payments'].find((item) => item.id === id)
    data.transactions.unshift({
      ...toExpense('paid', String(payment?.title), Number(body.actualAmountMinor)),
      date: body.paidDate,
      type: payment?.sourceType,
    })
  }
}

const toBudgets = ({ categories, transactions }: TData) =>
  categories.map(({ id, monthlyLimitMinor, name }) => {
    const limit = Number(monthlyLimitMinor ?? 0)
    const spent = transactions
      .filter(({ categoryId }) => categoryId === id)
      .reduce((sum, { amount }) => sum + (amount as ReturnType<typeof toMoney>).amountMinor, 0)
    return {
      categoryId: id,
      categoryName: name,
      limit: toMoney(limit),
      remaining: toMoney(limit - spent),
      spent: toMoney(spent),
    }
  })

const toGoal = (goal: IRecord, body: Record<string, unknown>): IRecord => ({
  ...goal,
  ...body,
  monthlyPlan: toMoney(Number(body.monthlyPlanMinor)),
  ...(body.targetAmountMinor !== undefined && { targetAmount: toMoney(Number(body.targetAmountMinor)) }),
})

const changeContributions = (
  data: TData,
  goalId: string,
  change: (list: Array<IContribution>) => Array<IContribution>,
) => {
  data['savings-goals'] = data['savings-goals'].map((goal) => {
    const contributions = change(goal.contributions as Array<IContribution>)
    const saved = contributions
      .filter(({ confirmed }) => confirmed)
      .reduce((sum, { amount }) => sum + amount.amountMinor, 0)
    return !goalId || goal.id === goalId ? { ...goal, contributions, savedAmount: toMoney(saved) } : goal
  })
}

const toSummary = (data: TData) => {
  const sumOf = (list: Array<IRecord>, field = 'amount') =>
    toMoney(list.reduce((sum, item) => sum + (item[field] as ReturnType<typeof toMoney>).amountMinor, 0))
  const [income, expenses] = ['INCOME', 'EXPENSE'].map((type) => data.transactions.filter((item) => item.type === type))
  const [plannedIncomeItems, recurringBills] = ['INCOME', 'EXPENSE'].map((type) =>
    data['planned-payments'].filter(({ sourceType }) => sourceType === type),
  )
  const confirmedIncome = sumOf(income ?? [])
  const confirmedExpenses = sumOf(expenses ?? [])
  return {
    awaitingRecurringExpenses: sumOf(
      (recurringBills ?? []).filter(({ status }) => status === 'PLANNED'),
      'plannedAmount',
    ),
    balance: toMoney(confirmedIncome.amountMinor - confirmedExpenses.amountMinor),
    categories: toBudgets(data),
    confirmedExpenses,
    confirmedIncome,
    confirmedRecurringExpenses: toMoney(0),
    confirmedSavings: toMoney(0),
    month: '2027-01',
    plannedExpenses: toMoney(50000),
    plannedIncome: toMoney(850000),
    plannedIncomeItems,
    previousMonth: '2026-12',
    previousMonthExpensesToSameDay: toMoney(20000),
    previousMonthSavingsRatePercent: 0,
    previousMonthTotalExpenses: toMoney(60000),
    recurringBills,
    savingsGoals: data['savings-goals'],
    savingsRatePercent: 0,
  }
}

const trends = {
  categories: [
    { categoryId: 'groceries', categoryName: 'Groceries', monthlyTotals: [100, 200, 300, 14260].map(toMoney) },
  ],
  months: ['2026-10', '2026-11', '2026-12', '2027-01'],
}

const toYearReport = (data: TData, year: string) => {
  const { confirmedExpenses, confirmedIncome } = toSummary(data)
  const months = Array.from({ length: 12 }, (_, index) => {
    const month = `${year}-${String(index + 1).padStart(2, '0')}`
    const isUsed = month === '2027-01'
    return {
      balance: toMoney(isUsed ? confirmedIncome.amountMinor - confirmedExpenses.amountMinor : 0),
      confirmedExpenses: isUsed ? confirmedExpenses : toMoney(0),
      confirmedIncome: isUsed ? confirmedIncome : toMoney(0),
      confirmedSavings: toMoney(0),
      month,
    }
  })
  const isUsed = year === '2027'
  return {
    months,
    savingsRatePercent: 0,
    totalExpenses: isUsed ? confirmedExpenses : toMoney(0),
    totalIncome: isUsed ? confirmedIncome : toMoney(0),
    totalSavings: toMoney(0),
    year: Number(year),
  }
}

const mockFinance = async (page: Page, start = usedData) => {
  const data = structuredClone(start)
  const sent: Array<{ body: unknown; path: string }> = []

  await page.route('**/api/v1/finance/**', async (route) => {
    const request = route.request()
    const { pathname, searchParams } = new URL(request.url())
    const path = pathname.replace('/api/v1/finance/', '')
    const method = request.method()
    const [resource = '', id = '', action, changedId] = path.split('/')
    const key = resource as TResource

    if (resource === 'reports') {
      const year = searchParams.get('year')
      await route.fulfill({ json: id === 'yearly' ? toYearReport(data, String(year)) : trends })
      return
    }
    if (resource === 'summary') {
      const isUsed = searchParams.get('month') === '2027-01'
      await route.fulfill({
        json: { ...toSummary(data), ...(!isUsed && { plannedExpenses: toMoney(0), plannedIncome: toMoney(0) }) },
      })
      return
    }
    if (method === 'GET') {
      const month = searchParams.get('month') ?? ''
      const type = searchParams.get('type')
      const list = data[key].filter(
        (item) => key !== 'transactions' || (String(item.date).startsWith(month) && (!type || item.type === type)),
      )
      await route.fulfill({ json: list })
      return
    }

    const body = request.postDataJSON()
    sent.push({ body, path: `${method} ${path}` })
    if (resource === 'budgets') {
      data.categories = data.categories.map((category) =>
        category.id === body.categoryId ? { ...category, monthlyLimitMinor: body.limitMinor } : category,
      )
      await route.fulfill({ status: 204 })
      return
    }
    if (key === 'categories' && data.categories.some(({ name }) => name === body?.name)) {
      const problem = { code: 'CATEGORY_ALREADY_EXISTS', detail: 'A category with this name already exists' }
      await route.fulfill({ json: problem, status: 409 })
      return
    }
    if (action === 'contributions') {
      const { amountMinor, clientId, confirmed, date } = body
      const added = { amount: toMoney(amountMinor), confirmed, date, goalId: id, id: clientId ?? changedId, note: null }
      changeContributions(data, id, (list) => [added, ...list.filter((item) => item.id !== changedId)])
      await route.fulfill({ json: added, status: 201 })
      return
    }
    if (resource === 'savings-contributions') {
      changeContributions(data, '', (list) => list.filter((item) => item.id !== id))
      await route.fulfill({ status: 204 })
      return
    }
    if (action) {
      settlePayment(data, id, action, body)
      await route.fulfill({ json: {} })
      return
    }
    if (method === 'DELETE') {
      data[key] = data[key].filter((item) => item.id !== id)
      await route.fulfill({ status: 204 })
      return
    }
    if (method === 'PATCH') {
      const { amountMinor, ...change } = body
      data[key] = data[key].map((item) =>
        item.id === id && key === 'savings-goals'
          ? toGoal(item, body)
          : item.id === id
            ? { ...item, ...change, ...(amountMinor && { amount: toMoney(amountMinor) }) }
            : item,
      )
      await route.fulfill({ json: data[key].find((item) => item.id === id) })
      return
    }
    const added = toAdded(key, body, data)
    data[key].unshift(added)
    await route.fulfill({ json: added, status: 201 })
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
    categoryId: 'added',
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
  await expect(main.getByRole('listitem').filter({ hasText: 'Bonus' })).toContainText('+8,500.00 PLN')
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

test('confirms one bill, skips another and plans it again', async ({ page }) => {
  const sent = await mockFinance(page)
  const main = await openPage(page, '/finance/recurring')

  await expect(main.getByRole('heading', { name: '260.00 PLN to confirm' })).toBeVisible()
  await main.getByRole('button', { name: 'Confirm Electricity' }).click()
  const dialog = page.getByRole('dialog', { name: 'Confirm Electricity' })
  await dialog.getByLabel('Actual amount, PLN').fill('196.40')
  await expect(dialog.getByText('13.60 less than planned')).toBeVisible()
  await dialog.getByRole('button', { name: 'Confirm payment' }).click()

  await expect(main.getByRole('heading', { name: '50.00 PLN to confirm' })).toBeVisible()
  const electricity = main.getByRole('listitem').filter({ hasText: 'Electricity' })
  await expect(electricity).toContainText('196.40 PLN')
  await expect(electricity).toContainText('Confirmed')
  expect(sent.at(-1)).toMatchObject({
    body: { actualAmountMinor: 19640, paidDate: '2027-01-13' },
    path: 'POST planned-payments/electricity-01/confirm',
  })

  await main.getByRole('button', { name: 'Confirm Phone' }).click()
  await page.getByRole('dialog', { name: 'Confirm Phone' }).getByRole('button', { name: 'Skip this month' }).click()
  const skip = page.getByRole('dialog', { name: 'Skip Phone in January?' })
  await expect(skip).toContainText('The next one stays planned for February, 50.00 PLN.')
  await skip.getByRole('button', { name: 'Skip January' }).click()
  await expect(main.getByRole('listitem').filter({ hasText: 'Phone' })).toContainText('Skipped')
  await expect(main.getByRole('heading', { name: '0.00 PLN to confirm' })).toBeVisible()

  await main.getByRole('button', { name: 'Confirm Phone' }).click()
  await page.getByRole('dialog', { name: 'Confirm Phone' }).getByRole('button', { name: 'Plan again' }).click()
  const reopen = page.getByRole('dialog', { name: 'Plan Phone in January again?' })
  await reopen.getByRole('button', { name: 'Plan again' }).click()
  await expect(main.getByRole('heading', { name: '50.00 PLN to confirm' })).toBeVisible()
})

test('adds, changes and deletes a recurring expense', async ({ page }) => {
  const sent = await mockFinance(page, emptyData)
  const main = await openPage(page, '/finance/recurring')

  await main.getByRole('button', { name: 'Add recurring expense' }).click()
  const dialog = page.getByRole('dialog', { name: 'Add recurring expense' })
  await dialog.getByLabel('Name').fill('Rent')
  await dialog.getByLabel('Amount, PLN').fill('2400')
  await dialog.getByLabel('Day of the month').fill('40')
  await dialog.getByRole('button', { name: 'Add recurring expense' }).click()
  await expect(dialog.getByText('Enter a day from 1 to 31')).toBeVisible()
  await dialog.getByLabel('Day of the month').fill('15')
  await dialog.getByRole('button', { name: 'Add recurring expense' }).click()

  await expect(main.getByRole('heading', { name: '2,400.00 PLN to confirm' })).toBeVisible()
  await main.getByRole('button', { name: 'Options for Rent' }).click()
  const edit = page.getByRole('dialog', { name: 'Edit recurring expense' })
  await edit.getByLabel('Amount, PLN').fill('2500')
  await edit.getByRole('button', { name: 'Save changes' }).click()
  await expect(edit).toBeHidden()
  expect(sent.at(-1)).toEqual({
    body: { clearCategory: true, dayOfMonth: 15, expectedAmountMinor: 250000, name: 'Rent' },
    path: 'PATCH recurring-expenses/added',
  })

  await main.getByRole('button', { name: 'Options for Rent' }).click()
  await edit.getByRole('button', { name: 'Delete' }).click()
  await page
    .getByRole('dialog', { name: 'Delete this recurring expense?' })
    .getByRole('button', { name: 'Delete' })
    .click()
  await expect(main.getByRole('heading', { name: 'No recurring expenses yet' })).toBeVisible()
})

test('confirms regular income and adds income received once', async ({ page }) => {
  const sent = await mockFinance(page)
  const main = await openPage(page, '/finance/income')

  await expect(main.getByRole('heading', { name: '8,500.00 PLN received' })).toBeVisible()
  await expect(main.getByRole('region', { name: 'Irregular income' })).toContainText('Bonus')
  await main.getByRole('button', { name: 'Confirm Salary' }).click()
  const confirm = page.getByRole('dialog', { name: 'Confirm Salary' })
  await confirm.getByLabel('Received on').fill('2027-01-08')
  await confirm.getByRole('button', { name: 'Confirm income' }).click()
  await expect(main.getByRole('heading', { name: '17,000.00 PLN received' })).toBeVisible()
  await expect(main.getByRole('region', { exact: true, name: 'Regular income' })).toContainText('8 January')

  await main.getByRole('button', { name: 'Add income' }).click()
  const dialog = page.getByRole('dialog', { name: 'Add income' })
  await dialog.getByText('One time').click()
  await dialog.getByLabel('Name').fill('Sold a bike')
  await dialog.getByLabel('Amount, PLN').fill('400')
  await dialog.getByRole('button', { name: 'Save income' }).click()

  await expect(main.getByRole('region', { name: 'Irregular income' })).toContainText('Sold a bike')
  expect(sent.at(-1)).toEqual({
    body: { amountMinor: 40000, date: '2027-01-13', title: 'Sold a bike', type: 'INCOME' },
    path: 'POST transactions',
  })
})

test('adds, changes and deletes regular income', async ({ page }) => {
  const sent = await mockFinance(page, emptyData)
  const main = await openPage(page, '/finance/income')

  await main.getByRole('button', { name: 'Add income' }).click()
  const dialog = page.getByRole('dialog', { name: 'Add income' })
  await dialog.getByLabel('Name').fill('Salary')
  await dialog.getByLabel('Amount, PLN').fill('8 500')
  await dialog.getByLabel('Day of the month').fill('10')
  await dialog.getByLabel('Note, optional').fill('Payday')
  await dialog.getByRole('button', { name: 'Save income' }).click()
  await expect(main.getByText('of 8,500.00 PLN planned in January')).toBeVisible()
  expect(sent.at(-1)).toEqual({
    body: { dayOfMonth: 10, expectedAmountMinor: 850000, name: 'Salary', note: 'Payday' },
    path: 'POST income-sources',
  })

  await main.getByRole('button', { name: 'Options for Salary' }).click()
  const edit = page.getByRole('dialog', { name: 'Edit regular income' })
  await edit.getByLabel('Day of the month').fill('8')
  await edit.getByRole('button', { name: 'Save changes' }).click()
  await expect(edit).toBeHidden()
  expect(sent.at(-1)?.path).toBe('PATCH income-sources/added')

  await main.getByRole('button', { name: 'Options for Salary' }).click()
  await edit.getByRole('button', { name: 'Delete' }).click()
  await page
    .getByRole('dialog', { name: 'Delete this regular income?' })
    .getByRole('button', { name: 'Delete' })
    .click()
  await expect(main.getByRole('heading', { name: 'No income yet' })).toBeVisible()
})

test('adds a category, goes over its limit, raises it and deletes the category', async ({ page }) => {
  const sent = await mockFinance(page)
  const main = await openPage(page, '/finance/budgets')

  await expect(main.getByRole('listitem').filter({ hasText: 'Groceries' })).toContainText('No limit')
  await main.getByRole('button', { name: 'Add category' }).click()
  const dialog = page.getByRole('dialog', { name: 'Add category' })
  await dialog.getByLabel('Name').fill('Groceries')
  await dialog.getByLabel('Monthly limit, PLN').fill('150')
  await dialog.getByRole('button', { name: 'Add category' }).click()
  await expect(dialog.getByText('A category with this name already exists')).toBeVisible()
  await dialog.getByLabel('Name').fill('Gifts')
  await dialog.getByRole('button', { name: 'Add category' }).click()
  await expect(main.getByRole('listitem').filter({ hasText: 'Gifts' })).toContainText('150.00 PLN left')
  expect(sent.at(-1)?.body).toEqual({ monthlyLimitMinor: 15000, name: 'Gifts' })

  await main.getByRole('button', { name: 'Options for Groceries' }).click()
  const edit = page.getByRole('dialog', { name: 'Edit category' })
  await edit.getByLabel('Monthly limit, PLN').fill('100')
  await edit.getByRole('button', { name: 'Save changes' }).click()
  await expect(main.getByRole('listitem').filter({ hasText: 'Groceries' })).toContainText('42.60 PLN over the limit')
  await expect(main.getByText('The mark on the Groceries bar is its 100.00 PLN limit.')).toBeVisible()
  await expect(main.getByRole('heading', { name: '142.60 PLN spent' })).toBeVisible()
  expect(sent.at(-1)).toEqual({ body: { categoryId: 'groceries', limitMinor: 10000 }, path: 'PUT budgets' })

  await main.getByRole('button', { name: 'Options for Gifts' }).click()
  await edit.getByRole('button', { name: 'Delete' }).click()
  await page.getByRole('dialog', { name: 'Delete this category?' }).getByRole('button', { name: 'Delete' }).click()
  await expect(main.getByRole('listitem').filter({ hasText: 'Gifts' })).toBeHidden()
})

test('adds the first savings goal, plans a contribution and confirms it', async ({ page }) => {
  const sent = await mockFinance(page, emptyData)
  const main = await openPage(page, '/finance/savings')

  await main.getByRole('button', { name: 'Add goal' }).click()
  const dialog = page.getByRole('dialog', { name: 'Add goal' })
  await dialog.getByLabel('Name').fill('Trip to Japan')
  await dialog.getByLabel('Amount, PLN').fill('9 000')
  await dialog.getByLabel('Each month, PLN').fill('500')
  await dialog.getByRole('button', { name: 'Add goal' }).click()
  const goal = main.getByRole('region', { name: 'Trip to Japan' })
  await expect(goal).toContainText('At 500.00 PLN a month you reach it in June 2028.')

  await goal.getByRole('button', { name: 'Add contribution' }).click()
  const contribution = page.getByRole('dialog', { name: 'Add contribution' })
  await expect(contribution.getByText('After this: 500.00 PLN, 6%.')).toBeVisible()
  await contribution.getByLabel('Date').fill('2027-01-15')
  await contribution.getByRole('button', { name: 'Save as planned' }).click()
  await expect(goal.getByRole('listitem')).toContainText('Planned')
  await expect(goal).toContainText('of 9,000.00 PLN, 0%.')

  await goal.getByRole('button', { name: 'Confirm the contribution of 15 January 2027' }).click()
  await page
    .getByRole('dialog', { name: 'Confirm contribution' })
    .getByRole('button', { name: 'Confirm contribution' })
    .click()
  await expect(goal.getByRole('listitem')).toContainText('Confirmed')
  await expect(goal).toContainText('of 9,000.00 PLN, 6%.')
  expect(sent.map(({ path }) => path.replace(/contributions\/.+/, 'contributions/planned'))).toEqual([
    'POST savings-goals',
    'POST savings-goals/added/contributions',
    'PATCH savings-goals/added/contributions/planned',
  ])

  await goal.getByRole('button', { name: 'Delete the contribution of 13 January 2027' }).click()
  await page.getByRole('dialog', { name: 'Delete this contribution?' }).getByRole('button', { name: 'Delete' }).click()
  await expect(goal.getByText('Nothing saved here yet.')).toBeVisible()
})

test('tries a higher monthly amount and uses it', async ({ page }) => {
  const sent = await mockFinance(page)
  const main = await openPage(page, '/finance/savings')

  await main.getByRole('link', { name: 'Try a what-if' }).click()
  await expect(main.getByText('You would reach it in July, 2 months sooner.')).toBeVisible()
  await main.getByLabel('Extra a month, PLN').fill('')
  await expect(main.getByRole('button', { name: 'Use this amount' })).toBeDisabled()
  await main.getByLabel('Extra a month, PLN').fill('900')
  await main.getByRole('button', { name: 'Use 1,900.00 PLN a month' }).click()

  await expect(main.getByText('At 1,900.00 PLN a month you reach it in May 2027.')).toBeVisible()
  expect(sent).toEqual([{ body: { monthlyPlanMinor: 190000 }, path: 'PATCH savings-goals/fund' }])
})

test('shows the month and confirms a bill from the dashboard', async ({ page }) => {
  await mockFinance(page)
  const main = await openPage(page, '/finance')

  await expect(main.getByRole('region', { name: 'Balance so far in January' })).toContainText('8,311.40 PLN')
  await expect(main.getByRole('region', { name: 'Compared with December' })).toContainText('11.40 PLN less')
  const awaiting = main.getByRole('region', { name: 'Awaiting confirmation' })
  await expect(awaiting).toContainText('260.00 PLN')

  await awaiting.getByRole('button', { name: 'Confirm Electricity' }).click()
  const dialog = page.getByRole('dialog', { name: 'Confirm Electricity' })
  await dialog.getByRole('button', { name: 'Confirm payment' }).click()

  await expect(awaiting.getByRole('listitem')).toHaveCount(1)
  await expect(main.getByRole('region', { name: 'Balance so far in January' })).toContainText('8,101.40 PLN')
})

test('leads a new person from the dashboard to the first income', async ({ page }) => {
  await mockFinance(page, emptyData)
  const main = await openPage(page, '/finance')

  await expect(main.getByRole('heading', { name: 'Add what you know about this month' })).toBeVisible()
  await main.getByRole('link', { name: 'Add income' }).click()

  await expect(page).toHaveURL('/finance/income')
  await expect(main.getByRole('heading', { name: 'No income yet' })).toBeVisible()
})

test('reads the month report, an earlier month and the year', async ({ page }) => {
  await mockFinance(page)
  const main = await openPage(page, '/finance/reports')

  await expect(main.getByRole('heading', { name: 'January 2027' })).toBeVisible()
  await expect(main.getByRole('region', { name: 'Balance' })).toContainText('8,311.40 PLN')
  await expect(main.getByRole('region', { name: 'Category trends, PLN' })).toContainText('142.60')

  await main.getByRole('link', { name: 'Previous month' }).click()
  await expect(main.getByText('Nothing recorded in December 2026.')).toBeVisible()

  await main.getByRole('link', { name: 'Year' }).click()
  await expect(main.getByText('Nothing recorded in 2026.')).toBeVisible()
  await main.getByRole('link', { name: 'Next year' }).click()
  await expect(main.getByRole('region', { name: 'The whole year' })).toContainText('8,500.00 PLN')
  await expect(main.getByText('January was the highest month, with 188.60 PLN.')).toBeVisible()
})
