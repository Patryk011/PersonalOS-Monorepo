import type { ISelectOption } from '@ui/Select/Select.types'

export const preferencesText = {
  focusBreakSeconds: 'Break',
  focusWorkSeconds: 'Focus session',
  meditationDescription: 'Morning and evening',
  meditationDurationSeconds: 'Meditation',
  timezone: 'Time zone',
  weekStartsOn: 'Week starts on',
}

export const focusMinutes = [15, 20, 25, 30, 40, 45, 50, 60, 75, 90, 120]

export const breakMinutes = [5, 10, 15, 20, 30]

export const meditationMinutes = [5, 10, 15, 20, 30, 45, 60]

export const weekStartOptions: ReadonlyArray<ISelectOption> = [
  { label: 'Monday', value: 'MONDAY' },
  { label: 'Sunday', value: 'SUNDAY' },
]
