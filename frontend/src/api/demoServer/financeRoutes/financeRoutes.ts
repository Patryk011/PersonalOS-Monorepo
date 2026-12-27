import type { TSchemas } from '@api/api.types'

import type { IDemoState, IDemoTransaction, TDemoRoutes } from '../demoServer.types'
import {
  applyChanges,
  findById,
  moveMonth,
  removeById,
  sumOf,
  toMonthEnd,
  toProblem,
  toText,
} from '../demoServer.utils'
import {
  countRange,
  listCategories,
  listMonths,
  listPayments,
  listTransactions,
  removeOpenPayments,
  saveLimit,
  toContribution,
  toFinanceSummary,
  toIncomeSource,
  toMoney,
  toMonthTotal,
  toPayment,
  toRecurringExpense,
  toSavingsGoal,
  toSavingsRate,
  toTransaction,
  updateOpenPayments,
} from './financeRoutes.utils'

const requireFreeName = ({ categories }: IDemoState, name: string, categoryId?: string) => {
  if (categories.some((category) => category.id !== categoryId && category.name.toLowerCase() === name.toLowerCase())) {
    throw toProblem(409, 'CATEGORY_ALREADY_EXISTS', 'A category with this name already exists')
  }
}

const byDay = (first: { dayOfMonth: number; name: string }, second: { dayOfMonth: number; name: string }) =>
  first.dayOfMonth - second.dayOfMonth || first.name.localeCompare(second.name)

const changePaymentStatus = (
  state: IDemoState,
  id: string | undefined,
  from: 'PLANNED' | 'SKIPPED',
  status: 'PLANNED' | 'SKIPPED',
) => {
  const payment = findById(state.payments, id)
  if (payment.status !== from && payment.status !== status) {
    throw toProblem(409, 'PAYMENT_ALREADY_CONFIRMED', 'This payment is already confirmed.')
  }
  return toPayment(state, Object.assign(payment, { status }))
}

export const financeRoutes: TDemoRoutes = {
  'DELETE /finance/categories/:id': ({ ids: [removedId], state }) => {
    removeById(state.categories, removedId)
    state.budgets = state.budgets.filter(({ categoryId }) => categoryId !== removedId)
    const entries = [...state.payments, ...state.recurringExpenses, ...state.transactions]
    entries
      .filter(({ categoryId }) => categoryId === removedId)
      .forEach((entry) => Object.assign(entry, { categoryId: null }))
  },
  'DELETE /finance/income-sources/:id': ({ ids: [id = ''], state, today }) => {
    removeById(state.incomeSources, id)
    removeOpenPayments(state, id, today.slice(0, 7))
  },
  'DELETE /finance/recurring-expenses/:id': ({ ids: [id = ''], state, today }) => {
    removeById(state.recurringExpenses, id)
    removeOpenPayments(state, id, today.slice(0, 7))
  },
  'DELETE /finance/savings-contributions/:id': ({ ids: [id], state }) => removeById(state.contributions, id),
  'DELETE /finance/savings-goals/:id': ({ ids: [id], state }) => {
    removeById(state.savingsGoals, id)
    state.contributions = state.contributions.filter(({ goalId }) => goalId !== id)
  },
  'DELETE /finance/transactions/:id': ({ ids: [id], state }) => {
    removeById(state.transactions, id)
    state.payments
      .filter(({ confirmedTransactionId }) => confirmedTransactionId === id)
      .forEach((payment) => Object.assign(payment, { confirmedTransactionId: null, status: 'PLANNED' }))
  },
  'GET /finance/categories': ({ state }) => listCategories(state),
  'GET /finance/income-sources': ({ state }) =>
    state.incomeSources.toSorted(byDay).map((source) => toIncomeSource(state, source)),
  'GET /finance/planned-payments': ({ params, state, today }) => listPayments(state, params.month ?? today.slice(0, 7)),
  'GET /finance/recurring-expenses': ({ state }) =>
    state.recurringExpenses.toSorted(byDay).map((expense) => toRecurringExpense(state, expense)),
  'GET /finance/reports/category-trends': ({
    params: { month, months: count = '6' },
    state,
    today,
  }): TSchemas['FinanceCategoryTrendsResponse'] => {
    const lastMonth = month ?? today.slice(0, 7)
    const months = listMonths(moveMonth(lastMonth, 1 - Number(count)), lastMonth)
    const spending = months.map((shown) =>
      listTransactions(state, `${shown}-01`, toMonthEnd(shown)).filter(({ type }) => type === 'EXPENSE'),
    )
    return {
      categories: listCategories(state).map(({ id, name }) => ({
        categoryId: id,
        categoryName: name,
        monthlyTotals: spending.map((transactions) =>
          toMoney(
            state,
            sumOf(
              transactions.filter(({ categoryId }) => categoryId === id),
              ({ amountMinor }) => amountMinor,
            ),
          ),
        ),
      })),
      months,
    }
  },
  'GET /finance/reports/yearly': ({ params, state, today }): TSchemas['FinanceYearlyReportResponse'] => {
    const year = params.year ?? today.slice(0, 4)
    const { expenses, income, savings } = countRange(state, `${year}-01-01`, `${year}-12-31`)
    return {
      months: listMonths(`${year}-01`, `${year}-12`).map((month) => toMonthTotal(state, month)),
      savingsRatePercent: toSavingsRate(savings, income),
      totalExpenses: toMoney(state, expenses),
      totalIncome: toMoney(state, income),
      totalSavings: toMoney(state, savings),
      year: Number(year),
    }
  },
  'GET /finance/savings-goals': ({ state }) => state.savingsGoals.map((goal) => toSavingsGoal(state, goal)),
  'GET /finance/summary': ({ params: { asOfDate, month }, state, today }) => {
    const currentMonth = today.slice(0, 7)
    const shown = month ?? currentMonth
    return toFinanceSummary(state, shown, asOfDate ?? (shown === currentMonth ? today : toMonthEnd(shown)))
  },
  'GET /finance/transactions': ({ params: { categoryId, month, q = '', type }, state, today }) => {
    const shown = month ?? today.slice(0, 7)
    const needle = q.trim().toLowerCase()
    return listTransactions(state, `${shown}-01`, toMonthEnd(shown))
      .filter((transaction) => !categoryId || transaction.categoryId === categoryId)
      .filter((transaction) => !type || transaction.type === type)
      .filter(({ note, title }) => `${title}\n${note ?? ''}`.toLowerCase().includes(needle))
      .map((transaction) => toTransaction(state, transaction))
  },
  'PATCH /finance/categories/:id': ({ ids: [id], state }, body: TSchemas['UpdateCategoryRequest']) => {
    const name = body.name.trim()
    requireFreeName(state, name, id)
    return Object.assign(findById(state.categories, id), { name })
  },
  'PATCH /finance/income-sources/:id': (
    { ids: [id], state, today },
    changes: TSchemas['UpdateIncomeSourceRequest'],
  ) => {
    const source = applyChanges(findById(state.incomeSources, id), changes)
    updateOpenPayments(state, source, today.slice(0, 7))
    if (!source.active) {
      removeOpenPayments(state, source.id, today.slice(0, 7))
    }
    return toIncomeSource(state, source)
  },
  'PATCH /finance/recurring-expenses/:id': (
    { ids: [id], state, today },
    { clearCategory, ...changes }: TSchemas['UpdateRecurringExpenseRequest'],
  ) => {
    const expense = applyChanges(findById(state.recurringExpenses, id), changes)
    Object.assign(expense, clearCategory && { categoryId: null })
    updateOpenPayments(state, expense, today.slice(0, 7))
    if (!expense.active) {
      removeOpenPayments(state, expense.id, today.slice(0, 7))
    }
    return toRecurringExpense(state, expense)
  },
  'PATCH /finance/savings-goals/:goalId/contributions/:id': (
    { ids: [, id], state },
    changes: TSchemas['UpdateSavingsContributionRequest'],
  ) => toContribution(state, applyChanges(findById(state.contributions, id), changes)),
  'PATCH /finance/savings-goals/:id': (
    { ids: [id], state },
    { clearTargetDate, ...changes }: TSchemas['UpdateSavingsGoalRequest'],
  ) => {
    const goal = applyChanges(findById(state.savingsGoals, id), changes)
    return toSavingsGoal(state, Object.assign(goal, clearTargetDate && { targetDate: null }))
  },
  'PATCH /finance/transactions/:id': (
    { ids: [id], state },
    { clearCategory, ...changes }: TSchemas['UpdateTransactionRequest'],
  ) => {
    const transaction = applyChanges(findById(state.transactions, id), changes)
    return toTransaction(state, Object.assign(transaction, clearCategory && { categoryId: null }))
  },
  'POST /finance/categories': (
    { state, today },
    { effectiveFromMonth, monthlyLimitMinor, name }: TSchemas['CreateCategoryRequest'],
  ) => {
    const category = { id: crypto.randomUUID(), name: name.trim() }
    requireFreeName(state, category.name)
    state.categories.push(category)
    if (typeof monthlyLimitMinor === 'number') {
      saveLimit(state, category.id, effectiveFromMonth ?? today.slice(0, 7), monthlyLimitMinor)
    }
    return category
  },
  'POST /finance/income-sources': (
    { state, today },
    { dayOfMonth, expectedAmountMinor, name, note }: TSchemas['CreateIncomeSourceRequest'],
  ) => {
    const source = {
      active: true,
      createdOn: today,
      dayOfMonth,
      expectedAmountMinor,
      id: crypto.randomUUID(),
      name: name.trim(),
      note: toText(note),
    }
    state.incomeSources.push(source)
    return toIncomeSource(state, source)
  },
  'POST /finance/planned-payments/:id/confirm': (
    { ids: [id], state, today },
    { actualAmountMinor, paidDate }: TSchemas['ConfirmPlannedPaymentRequest'],
  ) => {
    const payment = findById(state.payments, id)
    const known = state.transactions.find((transaction) => transaction.id === payment.confirmedTransactionId)
    if (known) {
      return toTransaction(state, known)
    }
    const transaction: IDemoTransaction = {
      amountMinor: actualAmountMinor ?? payment.plannedAmountMinor,
      categoryId: payment.categoryId,
      date: paidDate ?? today,
      id: crypto.randomUUID(),
      note: null,
      recurring: true,
      title: payment.title,
      type: payment.sourceType,
    }
    state.transactions.push(transaction)
    Object.assign(payment, { confirmedTransactionId: transaction.id, status: 'CONFIRMED' })
    return toTransaction(state, transaction)
  },
  'POST /finance/planned-payments/:id/reopen': ({ ids: [id], state }) =>
    changePaymentStatus(state, id, 'SKIPPED', 'PLANNED'),
  'POST /finance/planned-payments/:id/skip': ({ ids: [id], state }) =>
    changePaymentStatus(state, id, 'PLANNED', 'SKIPPED'),
  'POST /finance/recurring-expenses': (
    { state, today },
    { categoryId, dayOfMonth, expectedAmountMinor, name }: TSchemas['CreateRecurringExpenseRequest'],
  ) => {
    const expense = {
      active: true,
      categoryId: categoryId ?? null,
      createdOn: today,
      dayOfMonth,
      expectedAmountMinor,
      id: crypto.randomUUID(),
      name: name.trim(),
    }
    state.recurringExpenses.push(expense)
    return toRecurringExpense(state, expense)
  },
  'POST /finance/savings-goals': (
    { state },
    { monthlyPlanMinor, name, targetAmountMinor, targetDate }: TSchemas['CreateSavingsGoalRequest'],
  ) => {
    const goal = {
      id: crypto.randomUUID(),
      monthlyPlanMinor: monthlyPlanMinor ?? 0,
      name: name.trim(),
      targetAmountMinor,
      targetDate: targetDate ?? null,
    }
    state.savingsGoals.push(goal)
    return toSavingsGoal(state, goal)
  },
  'POST /finance/savings-goals/:id/contributions': (
    { ids: [id], state, today },
    { amountMinor, confirmed, date, note }: TSchemas['CreateSavingsContributionRequest'],
  ) => {
    const contribution = {
      amountMinor,
      confirmed: confirmed ?? true,
      date: date ?? today,
      goalId: findById(state.savingsGoals, id).id,
      id: crypto.randomUUID(),
      note: toText(note),
    }
    state.contributions.push(contribution)
    return toContribution(state, contribution)
  },
  'POST /finance/transactions': (
    { state, today },
    { amountMinor, categoryId, date, note, title, type }: TSchemas['CreateTransactionRequest'],
  ) => {
    const transaction: IDemoTransaction = {
      amountMinor,
      categoryId: categoryId ?? null,
      date: date ?? today,
      id: crypto.randomUUID(),
      note: toText(note),
      recurring: false,
      title: title.trim(),
      type,
    }
    state.transactions.push(transaction)
    return toTransaction(state, transaction)
  },
  'PUT /finance/budgets': (
    { state, today },
    { categoryId, effectiveFromMonth, limitMinor }: TSchemas['SaveBudgetRequest'],
  ) => saveLimit(state, findById(state.categories, categoryId).id, effectiveFromMonth ?? today.slice(0, 7), limitMinor),
}
