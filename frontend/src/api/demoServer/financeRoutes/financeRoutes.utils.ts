import type { TSchemas } from '@api/api.types'

import type {
  IDemoContribution,
  IDemoIncomeSource,
  IDemoPayment,
  IDemoRecurringExpense,
  IDemoSavingsGoal,
  IDemoState,
  IDemoTransaction,
} from '../demoServer.types'
import { compareText, isWithin, moveMonth, sumOf, toMonthEnd } from '../demoServer.utils'

export const toMoney = ({ settings }: IDemoState, amountMinor: number): TSchemas['Money'] => ({
  amountMinor,
  currency: settings.currency,
})

export const listMonths = (from: string, to: string): Array<string> =>
  from > to ? [] : [from, ...listMonths(moveMonth(from, 1), to)]

export const toIncomeSource = (
  state: IDemoState,
  { active, dayOfMonth, expectedAmountMinor, id, name, note }: IDemoIncomeSource,
): TSchemas['IncomeSourceResponse'] => ({
  active,
  dayOfMonth,
  expectedAmount: toMoney(state, expectedAmountMinor),
  id,
  name,
  note,
})

export const toRecurringExpense = (
  state: IDemoState,
  { active, categoryId, dayOfMonth, expectedAmountMinor, id, name }: IDemoRecurringExpense,
): TSchemas['RecurringExpenseResponse'] => ({
  active,
  categoryId,
  dayOfMonth,
  expectedAmount: toMoney(state, expectedAmountMinor),
  id,
  name,
})

export const toDueDate = (month: string, dayOfMonth: number) => {
  const lastDay = toMonthEnd(month)
  const day = `${month}-${String(dayOfMonth).padStart(2, '0')}`
  return day < lastDay ? day : lastDay
}

export const toNewPayment = (source: IDemoIncomeSource | IDemoRecurringExpense, yearMonth: string): IDemoPayment => ({
  categoryId: 'categoryId' in source ? source.categoryId : null,
  confirmedTransactionId: null,
  dueDate: toDueDate(yearMonth, source.dayOfMonth),
  id: crypto.randomUUID(),
  plannedAmountMinor: source.expectedAmountMinor,
  sourceId: source.id,
  sourceType: 'categoryId' in source ? 'EXPENSE' : 'INCOME',
  status: 'PLANNED',
  title: source.name,
  yearMonth,
})

const addMissingPayments = ({ incomeSources, payments, recurringExpenses }: IDemoState, month: string) => {
  const known = new Set(payments.filter(({ yearMonth }) => yearMonth === month).map(({ sourceId }) => sourceId))
  const missing = [...incomeSources, ...recurringExpenses].filter(
    ({ active, createdOn, dayOfMonth, id }) => active && !known.has(id) && toDueDate(month, dayOfMonth) >= createdOn,
  )
  payments.push(...missing.map((source) => toNewPayment(source, month)))
}

export const toPayment = (
  state: IDemoState,
  { categoryId: _categoryId, plannedAmountMinor, ...payment }: IDemoPayment,
): TSchemas['PlannedPaymentResponse'] => {
  const confirmed = state.transactions.find(({ id }) => id === payment.confirmedTransactionId)
  return {
    ...payment,
    confirmedAmount: confirmed ? toMoney(state, confirmed.amountMinor) : null,
    confirmedDate: confirmed?.date ?? null,
    plannedAmount: toMoney(state, plannedAmountMinor),
  }
}

export const listPayments = (state: IDemoState, fromMonth: string, toMonth = fromMonth) => {
  listMonths(fromMonth, toMonth).forEach((month) => addMissingPayments(state, month))
  return state.payments
    .filter(({ yearMonth }) => isWithin(yearMonth, fromMonth, toMonth))
    .toSorted((first, second) => compareText(first.dueDate, second.dueDate) || compareText(first.title, second.title))
    .map((payment) => toPayment(state, payment))
}

/** Open payments from this month on follow their source, the paid and skipped ones stay as they were. */
export const updateOpenPayments = (
  { payments }: IDemoState,
  source: IDemoIncomeSource | IDemoRecurringExpense,
  currentMonth: string,
) =>
  payments
    .filter(
      ({ sourceId, status, yearMonth }) => sourceId === source.id && status === 'PLANNED' && yearMonth >= currentMonth,
    )
    .forEach((payment) => {
      const { categoryId, dueDate, plannedAmountMinor, title } = toNewPayment(source, payment.yearMonth)
      Object.assign(payment, { categoryId, dueDate, plannedAmountMinor, title })
    })

export const removeOpenPayments = (state: IDemoState, removedSourceId: string, currentMonth: string) => {
  state.payments = state.payments.filter(
    ({ sourceId, status, yearMonth }) =>
      sourceId !== removedSourceId || status !== 'PLANNED' || yearMonth < currentMonth,
  )
}

export const findNextPayment = (state: IDemoState, day: string) => {
  const month = day.slice(0, 7)
  addMissingPayments(state, month)
  addMissingPayments(state, moveMonth(month, 1))
  const [next] = state.payments
    .filter(({ sourceType, status }) => sourceType === 'EXPENSE' && status === 'PLANNED')
    .toSorted((first, second) => compareText(first.dueDate, second.dueDate))
  return next && toPayment(state, next)
}

export const toTransaction = (
  state: IDemoState,
  { amountMinor, ...transaction }: IDemoTransaction,
): TSchemas['TransactionResponse'] => ({
  ...transaction,
  amount: toMoney(state, amountMinor),
  categoryName: state.categories.find(({ id }) => id === transaction.categoryId)?.name ?? null,
})

export const listTransactions = ({ transactions }: IDemoState, from: string, to: string) =>
  transactions
    .filter(({ date }) => isWithin(date, from, to))
    .toReversed()
    .toSorted((first, second) => compareText(second.date, first.date))

const sumType = (transactions: ReadonlyArray<IDemoTransaction>, type: IDemoTransaction['type']) =>
  sumOf(
    transactions.filter((transaction) => transaction.type === type),
    ({ amountMinor }) => amountMinor,
  )

export const countRange = (state: IDemoState, from: string, to: string) => {
  const transactions = listTransactions(state, from, to)
  const saved = state.contributions.filter(({ confirmed, date }) => confirmed && isWithin(date, from, to))
  return {
    expenses: sumType(transactions, 'EXPENSE'),
    income: sumType(transactions, 'INCOME'),
    savings: sumOf(saved, ({ amountMinor }) => amountMinor),
    transactions,
  }
}

export const toRangeTotals = (state: IDemoState, from: string, to: string) => {
  const { expenses, income, savings } = countRange(state, from, to)
  return {
    confirmedExpenses: toMoney(state, expenses),
    confirmedIncome: toMoney(state, income),
    confirmedSavings: toMoney(state, savings),
  }
}

export const toMonthTotal = (state: IDemoState, month: string): TSchemas['FinanceMonthTotal'] => {
  const { expenses, income, savings } = countRange(state, `${month}-01`, toMonthEnd(month))
  return {
    balance: toMoney(state, income - expenses - savings),
    confirmedExpenses: toMoney(state, expenses),
    confirmedIncome: toMoney(state, income),
    confirmedSavings: toMoney(state, savings),
    month,
  }
}

export const toSavingsRate = (savings: number, income: number) =>
  income > 0 ? Math.round((savings * 1000) / income) / 10 : 0

export const listCategories = ({ categories }: IDemoState) =>
  categories.toSorted((first, second) => compareText(first.name, second.name))

const findLimit = ({ budgets }: IDemoState, categoryId: string, month: string) =>
  budgets
    .filter((budget) => budget.categoryId === categoryId && budget.effectiveFromMonth <= month)
    .toSorted((first, second) => compareText(second.effectiveFromMonth, first.effectiveFromMonth))[0]?.limitMinor ?? 0

export const saveLimit = (state: IDemoState, categoryId: string, effectiveFromMonth: string, limitMinor: number) => {
  state.budgets = [
    ...state.budgets.filter(
      (budget) => budget.categoryId !== categoryId || budget.effectiveFromMonth !== effectiveFromMonth,
    ),
    { categoryId, effectiveFromMonth, limitMinor },
  ]
}

export const toContribution = (
  state: IDemoState,
  { amountMinor, ...contribution }: IDemoContribution,
): TSchemas['SavingsContributionResponse'] => ({ ...contribution, amount: toMoney(state, amountMinor) })

export const toSavingsGoal = (
  state: IDemoState,
  { id, monthlyPlanMinor, name, targetAmountMinor, targetDate }: IDemoSavingsGoal,
): TSchemas['SavingsGoalResponse'] => {
  const contributions = state.contributions
    .filter(({ goalId }) => goalId === id)
    .toReversed()
    .toSorted((first, second) => compareText(second.date, first.date))
  const saved = sumOf(
    contributions.filter(({ confirmed }) => confirmed),
    ({ amountMinor }) => amountMinor,
  )
  return {
    contributions: contributions.map((contribution) => toContribution(state, contribution)),
    id,
    monthlyPlan: toMoney(state, monthlyPlanMinor),
    name,
    savedAmount: toMoney(state, saved),
    targetAmount: toMoney(state, targetAmountMinor),
    targetDate,
  }
}

const isExpected = ({ status }: TSchemas['PlannedPaymentResponse']) => status !== 'SKIPPED'

const isOpen = ({ status }: TSchemas['PlannedPaymentResponse']) => status === 'PLANNED'

const sumPlanned = (payments: ReadonlyArray<TSchemas['PlannedPaymentResponse']>) =>
  sumOf(payments, ({ plannedAmount }) => plannedAmount.amountMinor)

export const toFinanceSummary = (
  state: IDemoState,
  month: string,
  asOfDay: string,
): TSchemas['FinanceMonthlySummaryResponse'] => {
  const payments = listPayments(state, month)
  const recurringBills = payments.filter(({ sourceType }) => sourceType === 'EXPENSE')
  const plannedIncomeItems = payments.filter(({ sourceType }) => sourceType === 'INCOME')
  const { expenses, income, savings, transactions } = countRange(state, `${month}-01`, toMonthEnd(month))
  const spending = transactions.filter(({ type }) => type === 'EXPENSE')
  const irregularIncome = transactions.filter(({ recurring, type }) => type === 'INCOME' && !recurring)
  const categories = listCategories(state).map(({ id, name }) => {
    const limit = findLimit(state, id, month)
    const spent = sumOf(
      spending.filter(({ categoryId, recurring }) => categoryId === id && !recurring),
      ({ amountMinor }) => amountMinor,
    )
    return {
      categoryId: id,
      categoryName: name,
      limit: toMoney(state, limit),
      remaining: toMoney(state, limit - spent),
      spent: toMoney(state, spent),
    }
  })
  const previousMonth = moveMonth(month, -1)
  const previousStart = `${previousMonth}-01`
  const previous = countRange(state, previousStart, toMonthEnd(previousMonth))
  const sameDay = toDueDate(previousMonth, Number(asOfDay.slice(8)))
  return {
    awaitingRecurringExpenses: toMoney(state, sumPlanned(recurringBills.filter(isOpen))),
    balance: toMoney(state, income - expenses - savings),
    categories,
    confirmedExpenses: toMoney(state, expenses),
    confirmedIncome: toMoney(state, income),
    confirmedRecurringExpenses: toMoney(
      state,
      sumType(
        spending.filter(({ recurring }) => recurring),
        'EXPENSE',
      ),
    ),
    confirmedSavings: toMoney(state, savings),
    month,
    plannedExpenses: toMoney(
      state,
      sumPlanned(recurringBills.filter(isExpected)) + sumOf(categories, ({ limit }) => limit.amountMinor),
    ),
    plannedIncome: toMoney(
      state,
      sumPlanned(plannedIncomeItems.filter(isExpected)) + sumType(irregularIncome, 'INCOME'),
    ),
    plannedIncomeItems,
    previousMonth,
    previousMonthExpensesToSameDay: toMoney(state, countRange(state, previousStart, sameDay).expenses),
    previousMonthSavingsRatePercent: toSavingsRate(previous.savings, previous.income),
    previousMonthTotalExpenses: toMoney(state, previous.expenses),
    recurringBills,
    savingsGoals: state.savingsGoals.map((goal) => toSavingsGoal(state, goal)),
    savingsRatePercent: toSavingsRate(savings, income),
  }
}
