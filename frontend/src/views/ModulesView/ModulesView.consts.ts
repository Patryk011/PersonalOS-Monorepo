import type { IModuleSetting } from './ModulesView.types'

export const modulesText = {
  intro: 'A module you turn off disappears from the menu, Quick add and the dashboard. Its data is kept.',
}

export const moduleSettings: ReadonlyArray<IModuleSetting> = [
  { icon: 'timer', label: 'Focus OS', module: 'FOCUS', tone: 'focus' },
  { icon: 'flower-2', label: 'Meditation OS', module: 'MEDITATION', tone: 'meditation' },
  { icon: 'dumbbell', label: 'Fitness OS', module: 'FITNESS', tone: 'fitness' },
  { icon: 'wallet', label: 'Finance OS', module: 'FINANCE', tone: 'finance' },
]
