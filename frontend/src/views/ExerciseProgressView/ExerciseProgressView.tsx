'use client'

import { toIsoDay } from '@utils/toIsoDay/toIsoDay'

import { useToday } from '@hooks/useToday/useToday'

import { TrainedExercises } from './sections/TrainedExercises/TrainedExercises'

export const ExerciseProgressView = () => {
  const today = useToday()

  return today && <TrainedExercises today={toIsoDay(today)} />
}
