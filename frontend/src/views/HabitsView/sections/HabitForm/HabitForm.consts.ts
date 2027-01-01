import type { IHabitSourceOption } from './HabitForm.types'

export const longestHabitName = 120

export const habitFormText = {
  days: 'Days',
  daysError: 'Choose at least one day',
  name: 'Name',
  nameError: 'Enter a name',
  source: 'Marked as done',
}

export const habitSources: ReadonlyArray<IHabitSourceOption> = [
  { label: 'By me', value: 'MANUAL' },
  { label: 'When I reach my focus target', module: 'FOCUS', value: 'FOCUS' },
  { label: 'When I meditate', module: 'MEDITATION', value: 'MEDITATION' },
  { label: 'When I finish a workout', module: 'FITNESS', value: 'WORKOUT' },
]
