import type { Page, TestInfo } from '@playwright/test'
import { basename, join } from 'node:path'

export const profile = {
  createdAt: '2027-01-13T10:18:00Z',
  email: 'alex@example.com',
  id: '3f0c9c1e-6f0e-4b0e-9a55-0d6f3f1f7a10',
  name: 'Alex',
  onboardingCompleted: true,
}

export const settings = {
  currency: 'PLN',
  enabledModules: ['FOCUS', 'MEDITATION', 'FITNESS', 'FINANCE'],
  focusBreakSeconds: 600,
  focusWorkSeconds: 3000,
  meditationDurationSeconds: 1200,
  notifications: {
    breakEnds: true,
    focusSessionEnds: true,
    meditationTime: true,
    paymentDue: true,
    weeklyReviewReady: false,
  },
  theme: 'SYSTEM',
  timezone: 'Europe/Warsaw',
  weekStartsOn: 'MONDAY',
}

export const emptyDashboard = {
  activeSession: null,
  date: '2027-01-13',
  emptyState: true,
  enabledModules: settings.enabledModules,
  fitness: {
    completedWorkoutId: null,
    deloadWeek: false,
    plannedTime: null,
    recoveryDay: false,
    status: null,
    workoutTitle: null,
  },
  focus: { actualSeconds: 0, completedSessions: 0, plannedSeconds: 0, plannedSessions: 0 },
  meditation: {
    actualSeconds: 0,
    evening: { actualSeconds: null, plannedTime: null, status: 'PLANNED' },
    morning: { actualSeconds: null, plannedTime: null, status: 'PLANNED' },
    plannedSeconds: 0,
  },
  nextPayment: null,
  priorities: [],
  serverTime: '2027-01-13T10:18:00Z',
  timeline: [],
  timezone: settings.timezone,
  upcoming: [],
}

export const mockSession = async (page: Page) => {
  await page.route('**/api/v1/auth/csrf', (route) => route.fulfill({ status: 204 }))
  await page.route('**/api/v1/me', (route) => route.fulfill({ json: profile }))
  await page.route('**/api/v1/dashboard', (route) => route.fulfill({ json: emptyDashboard }))
  await page.route('**/api/v1/habits?*', (route) => route.fulfill({ json: [] }))
  await page.route('**/api/v1/push-subscriptions', (route) => route.fulfill({ json: { publicKey: null } }))
  await page.route('**/api/v1/me/settings', async (route) => {
    const change = route.request().method() === 'PATCH' ? route.request().postDataJSON() : {}
    await route.fulfill({ json: { ...settings, ...change } })
  })
}

export const openPage = async (page: Page, path: string) => {
  await page.goto(path)
  await page.evaluate(() => document.fonts.ready)
  return page.getByRole('main')
}

export const saveVideo = async ({ page }: { page: Page }, testInfo: TestInfo) => {
  const video = page.video()
  if (!video) {
    return
  }
  const retry = testInfo.retry > 0 ? `retry${testInfo.retry}` : ''
  const name = [basename(testInfo.file, '.spec.ts'), testInfo.title, retry]
    .join(' ')
    .trim()
    .replace(/[^a-z0-9]+/gi, '-')
  await page.close()
  await video.saveAs(join(testInfo.project.outputDir, `${name}.webm`))
  await video.delete()
}
