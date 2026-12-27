import type { IWorkoutFormMessages } from './WorkoutForm.types'

export const workoutFormMessages: Required<NonNullable<IWorkoutFormMessages['messages']>> = {
  date: 'Date',
  dateError: 'Choose a date',
  distance: 'Distance, optional',
  distanceError: 'Write a distance up to 1000 km, such as 24 km',
  duration: 'Duration',
  durationError: 'Write a time up to 24 h, such as 1 h 10 min',
  futureError: 'Choose today or an earlier day',
  name: 'Name',
  nameError: 'Enter a name',
  note: 'Note, optional',
  save: 'Save changes',
  startTime: 'Start time, optional',
  type: 'Type',
}
