import { expect, type Page, test } from '@playwright/test'

import { mockSession, openPage, saveVideo } from './helpers'

const toMoney = (amountMinor: number) => ({ amountMinor, currency: 'PLN' })

const weeklyReview = {
  completedAt: null,
  confirmedExpenses: toMoney(310200),
  confirmedIncome: toMoney(850000),
  confirmedSavings: toMoney(100000),
  difficulties: null,
  focusActualSeconds: 96000,
  focusCompletedSessions: 32,
  focusDailyStats: Array.from({ length: 7 }, (_, index) => ({
    actualSeconds: 13714,
    completedSessions: 4,
    date: `2027-01-${String(index + 4).padStart(2, '0')}`,
    plannedSeconds: 14400,
  })),
  focusPlannedSeconds: 100800,
  id: null,
  incomeItems: [{ amount: toMoney(850000), date: '2027-01-08', title: 'Salary' }],
  largestExpense: { amount: toMoney(240000), title: 'Rent' },
  lessons: null as null | string,
  meditationActualSeconds: 14400,
  meditationCompletedSessions: 12,
  meditationPlannedSlots: 14,
  nextWeekPlannerTasks: [
    {
      createdAt: '2027-01-08T10:00:00Z',
      estimatedSeconds: null,
      id: 'task',
      notes: null,
      priorityDate: '2027-01-11',
      priorityRank: 1,
      status: 'OPEN',
      title: 'Finish client proposal',
    },
  ],
  nextWeekPriorities: [],
  nextWeekStart: '2027-01-11',
  weekEnd: '2027-01-10',
  weekStart: '2027-01-04',
  wins: null,
  workoutsCompleted: 4,
  workoutsPlanned: 4,
}

const mockWeek = async (page: Page) => {
  const saved: Array<unknown> = []
  await page.route('**/api/v1/weekly-reviews?weekStart=2027-01-04', (route) => route.fulfill({ json: weeklyReview }))
  await page.route('**/api/v1/weekly-reviews/2027-01-04', async (route) => {
    saved.push(route.request().postDataJSON())
    await route.fulfill({ json: weeklyReview })
  })
  return saved
}

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime('2027-01-13T10:18:00Z')
  await mockSession(page)
})

test.afterEach(saveVideo)

test('reviews the week and plans the next one', async ({ page }) => {
  const saved = await mockWeek(page)
  const main = await openPage(page, '/weekly-review')

  await expect(main.getByRole('region', { name: 'Focus' })).toContainText('26 h 40 min of 28 h planned')
  const others = main.getByRole('region', { name: 'Everything else' })
  await expect(others).toContainText('Rent is 2,400.00 PLN of this')
  await expect(others).toContainText('8,500.00 PLN on 8 January')
  await main.getByRole('button', { name: 'Continue to reflection' }).click()
  await expect(main.getByRole('heading', { name: 'What was it like?' })).toBeVisible()
  await main.getByLabel('Lessons').fill('Keep calls after 15:00.')

  await main.getByRole('button', { name: 'Back' }).click()
  await main.getByRole('button', { name: 'Continue to reflection' }).click()
  await expect(main.getByLabel('Lessons')).toHaveValue('Keep calls after 15:00.')
  await main.getByRole('button', { name: 'Continue to next week' }).click()

  await expect(main.getByLabel('Priority 1')).toHaveValue('Finish client proposal')
  await main.getByLabel('Priority 2').fill('Review January budget')
  await main.getByRole('button', { name: 'Finish review' }).click()

  await expect(page).toHaveURL(/\/planner\?date=2027-01-11$/)
  expect(saved).toEqual([
    { difficulties: '', lessons: 'Keep calls after 15:00.', wins: '' },
    { markCompleted: true, nextWeekPriorities: ['Finish client proposal', 'Review January budget'] },
  ])
})

test('reads the last month', async ({ page }) => {
  const months = ['2026-09', '2026-10', '2026-11', '2026-12'].map((month, index) => ({
    balance: toMoney(0),
    confirmedExpenses: toMoney(500000 + index * 10000),
    confirmedIncome: toMoney(0),
    confirmedSavings: toMoney(0),
    month,
  }))
  await page.route('**/api/v1/monthly-reviews', (route) =>
    route.fulfill({
      json: {
        confirmedExpenses: toMoney(530000),
        confirmedIncome: toMoney(930000),
        confirmedSavings: toMoney(150000),
        eveningMeditationSessions: 23,
        month: '2026-12',
        morningMeditationSessions: 29,
        recentMonthsFinance: months,
        totalFocusSeconds: 246000,
        totalMeditationSeconds: 62400,
        totalMeditationSessions: 52,
        weeks: [
          {
            focusSeconds: 75000,
            meditationSeconds: 15600,
            weekStart: '2026-12-07',
            workoutsCompleted: 4,
            workoutsPlanned: 4,
          },
        ],
        workoutsCompleted: 14,
        workoutsPlanned: 18,
      },
    }),
  )
  const main = await openPage(page, '/monthly-review')

  await expect(main.getByText('December 2026: 68 h 20 min of focus')).toBeVisible()
  await expect(main.getByRole('region', { name: 'Workouts per week' })).toContainText('14 of 18 workouts planned')
  await expect(main.getByRole('region', { name: 'Expenses per month' })).toContainText('100.00 PLN above November')
})
