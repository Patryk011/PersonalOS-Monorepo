import type { ReactNode } from 'react'

import type { THabit, THabitSource, THabitValues } from '@hooks/api/habits/useHabits/useHabits.types'

import type { TAppModule, TSettings } from '@providers/SessionProvider/SessionProvider.types'

export interface IHabitFormProps {
  habit?: THabit
  onSave: (values: THabitValues) => Promise<void>
  secondaryAction: ReactNode
  submitLabel: string
  weekStartsOn: TSettings['weekStartsOn']
}

export interface IHabitSourceOption {
  label: string
  module?: TAppModule
  value: THabitSource
}
