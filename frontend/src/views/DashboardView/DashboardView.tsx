'use client'

import { useToday } from '@hooks/useToday/useToday'

import { Day } from './sections/Day/Day'

export const DashboardView = () => {
  const today = useToday()

  return <Day key={today?.toDateString()} />
}
