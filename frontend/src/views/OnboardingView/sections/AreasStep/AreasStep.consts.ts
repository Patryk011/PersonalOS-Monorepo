import type { TAppModule } from '@providers/SessionProvider/SessionProvider.types'

import type { TIconName, TModuleTone } from '@atoms/Icon/Icon.types'

export const areasStepText = {
  intro: 'You can turn areas on or off later in Settings.',
  title: 'What do you want to track?',
}

export const areas: ReadonlyArray<{
  description: string
  icon: TIconName
  label: string
  module: TAppModule
  tone: TModuleTone
}> = [
  { description: 'Timed work sessions', icon: 'timer', label: 'Focus', module: 'FOCUS', tone: 'focus' },
  {
    description: 'Morning and evening',
    icon: 'flower-2',
    label: 'Meditation',
    module: 'MEDITATION',
    tone: 'meditation',
  },
  { description: 'Workouts and recovery days', icon: 'dumbbell', label: 'Fitness', module: 'FITNESS', tone: 'fitness' },
  {
    description: 'Budgets, bills and savings, entered by hand',
    icon: 'wallet',
    label: 'Finance',
    module: 'FINANCE',
    tone: 'finance',
  },
]
