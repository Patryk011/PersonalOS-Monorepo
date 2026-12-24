'use client'

import { toIsoDay } from '@utils/toIsoDay/toIsoDay'

import { useSelectedDay } from '@hooks/useSelectedDay/useSelectedDay'

import { DayPlan } from './sections/DayPlan/DayPlan'

export const PlannerView = () => {
  const { day, isToday } = useSelectedDay()

  if (!day) {
    return null
  }

  const date = toIsoDay(day)

  return <DayPlan date={date} day={day} isToday={isToday} key={date} />
}
