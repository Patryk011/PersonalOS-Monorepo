import type { Metadata, Viewport } from 'next'

import { theme } from '@theme/theme'

export const appName = 'Personal OS'

export const contentPolicy =
  "base-uri 'none'; frame-src https://www.youtube-nocookie.com; media-src blob: https://*.r2.cloudflarestorage.com; object-src 'none'"

export const savedThemeScript =
  "try{const t=localStorage.getItem('theme');if(t)document.documentElement.dataset.theme=t}catch{}"

export const rootMetadata: Metadata = {
  appleWebApp: { capable: true, title: appName },
  description: 'Plan your day and track deep work, meditation, training and money in one place.',
  robots: { follow: false, index: false },
  title: { default: appName, template: `%s | ${appName}` },
}

export const rootViewport: Viewport = {
  themeColor: [
    { color: theme.colors.background.light, media: '(prefers-color-scheme: light)' },
    { color: theme.colors.background.dark, media: '(prefers-color-scheme: dark)' },
  ],
  viewportFit: 'cover',
}

export const accountMetadata: Metadata = { title: 'Account settings' }

export const appearanceMetadata: Metadata = { title: 'Appearance' }

export const budgetsMetadata: Metadata = { title: 'Budgets' }

export const calendarMetadata: Metadata = { title: 'Calendar' }

export const dashboardMetadata: Metadata = { title: 'Dashboard' }

export const exerciseProgressMetadata: Metadata = { title: 'Progress' }

export const financeDashboardMetadata: Metadata = { title: 'Finance' }

export const financeReportsMetadata: Metadata = { title: 'Reports' }

export const fitnessDashboardMetadata: Metadata = { title: 'Fitness Dashboard' }

export const focusDashboardMetadata: Metadata = { title: 'Focus Dashboard' }

export const focusProgressionMetadata: Metadata = { title: 'Focus Progression' }

export const focusSessionsMetadata: Metadata = { title: 'Focus Sessions' }

export const focusStatisticsMetadata: Metadata = { title: 'Focus Statistics' }

export const habitsMetadata: Metadata = { title: 'Habits' }

export const incomeMetadata: Metadata = { title: 'Income' }

export const meditationDashboardMetadata: Metadata = { title: 'Meditation Dashboard' }

export const meditationHistoryMetadata: Metadata = { title: 'Meditation History' }

export const meditationSessionMetadata: Metadata = { title: 'Meditation Session' }

export const modulesMetadata: Metadata = { title: 'Modules' }

export const monthlyReviewMetadata: Metadata = { title: 'Monthly Review' }

export const moreMetadata: Metadata = { title: 'More' }

export const notFoundMetadata: Metadata = { title: 'Not found' }

export const notificationsMetadata: Metadata = { title: 'Notifications' }

export const onboardingMetadata: Metadata = { title: 'Set up' }

export const plannerMetadata: Metadata = { title: 'Daily Planner' }

export const pomodoroMetadata: Metadata = { title: 'Pomodoro' }

export const preferencesMetadata: Metadata = { title: 'Preferences' }

export const profileMetadata: Metadata = { title: 'Profile settings' }

export const recurringExpensesMetadata: Metadata = { title: 'Recurring Expenses' }

export const registerMetadata: Metadata = { title: 'Create an account' }

export const resetPasswordMetadata: Metadata = { title: 'Reset password' }

export const savingsGoalsMetadata: Metadata = { title: 'Savings Goals' }

export const settingsMetadata: Metadata = { title: 'Settings' }

export const signInMetadata: Metadata = { title: 'Sign in' }

export const trainingCalendarMetadata: Metadata = { title: 'Training Calendar' }

export const transactionsMetadata: Metadata = { title: 'Transactions' }

export const weeklyReviewMetadata: Metadata = { title: 'Weekly Review' }

export const workoutLogMetadata: Metadata = { title: 'Log workout' }

export const workoutsMetadata: Metadata = { title: 'Workouts' }
