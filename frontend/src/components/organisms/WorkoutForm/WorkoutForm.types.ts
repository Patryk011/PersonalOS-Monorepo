import type { ReactNode } from 'react'

import type { TWorkout, TWorkoutValues } from '@hooks/api/workouts/useWorkouts/useWorkouts.types'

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
    startTime?: string
    type?: string
  }
}

export interface IWorkoutDraft {
  date: string
  distance: string
  duration: string
  note: string
  startTime: string
  title: string
}

export interface IWorkoutFormProps extends IWorkoutFormMessages {
  activity?: string
  onSave: (change: TWorkoutValues) => Promise<unknown>
  secondaryAction: ReactNode
  today: string
  workout?: TWorkout
}
