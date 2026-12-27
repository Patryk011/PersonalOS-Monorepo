import { formatDistance } from '@utils/formatDistance/formatDistance'
import { formatExactDuration } from '@utils/formatExactDuration/formatExactDuration'
import { readDistance } from '@utils/readDistance/readDistance'
import { readDuration } from '@utils/readDuration/readDuration'

import type { TWorkout, TWorkoutValues } from '@hooks/api/workouts/useWorkouts/useWorkouts.types'
import type { TFormErrors } from '@hooks/useFormSubmit/useFormSubmit.types'

import { activityTypes, longestMeters, longestSeconds } from './WorkoutForm.consts'
import type { workoutFormMessages } from './WorkoutForm.messages'
import type { IWorkoutDraft } from './WorkoutForm.types'

export const toActivityTypes = (activity?: string) =>
  activity ? [...new Set([activity, ...activityTypes])] : activityTypes

export const toNewDraft = (date: string, activity?: string): IWorkoutDraft => ({
  date,
  distance: '',
  duration: '',
  note: '',
  startTime: '',
  title: toActivityTypes(activity)[0] ?? '',
})

export const toWorkoutDraft = ({ date, distanceMeters, durationSeconds, note, title }: TWorkout): IWorkoutDraft => ({
  date,
  distance: distanceMeters ? formatDistance(distanceMeters) : '',
  duration: formatExactDuration(durationSeconds),
  note: note ?? '',
  startTime: '',
  title,
})

export const validateWorkout = (
  { date, distance, duration, title }: IWorkoutDraft,
  today: string,
  messages: typeof workoutFormMessages,
): TFormErrors | undefined => {
  const seconds = readDuration(duration)
  const isDurationValid = seconds > 0 && seconds <= longestSeconds
  const isDistanceValid = !distance.trim() || readDistance(distance) <= longestMeters
  const errors: TFormErrors = {
    ...(!title.trim() && { title: messages.nameError }),
    ...(date > today && { date: messages.futureError }),
    ...(!date && { date: messages.dateError }),
    ...(!isDurationValid && { duration: messages.durationError }),
    ...(!isDistanceValid && { distance: messages.distanceError }),
  }
  return Object.keys(errors).length > 0 ? errors : undefined
}

export const toWorkoutChange = ({
  date,
  distance,
  duration,
  note,
  startTime,
  title,
}: IWorkoutDraft): TWorkoutValues => ({
  date,
  durationSeconds: readDuration(duration),
  note: note.trim(),
  title: title.trim(),
  ...(startTime && { startTime }),
  ...(distance.trim() ? { distanceMeters: readDistance(distance) } : { clearDistance: true }),
})
