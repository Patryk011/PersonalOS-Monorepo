import type { ReactNode } from 'react'

import type { TWorkout, TWorkoutChange } from '@hooks/useWorkouts/useWorkouts.types'

export interface IWorkoutFormMessages {
  messages?: {
    date?: string
    dateError?: string
    distance?: string
    distanceError?: string
    duration?: string
    durationError?: string
    futureError?: string
    name?: string
    nameError?: string
    note?: string
    save?: string
  }
}

export interface IWorkoutDraft {
  date: string
  distance: string
  duration: string
  note: string
  title: string
}

export interface IWorkoutFormProps extends IWorkoutFormMessages {
  onSave: (change: TWorkoutChange) => Promise<void>
  secondaryAction: ReactNode
  today: string
  workout: TWorkout
}
