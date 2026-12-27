'use client'

import { toIsoDay } from '@utils/toIsoDay/toIsoDay'

import { useSettings } from '@hooks/api/me/useSettings/useSettings'
import { useToday } from '@hooks/useToday/useToday'
import { findReviewedWeek } from '@hooks/useWeeklyReview/useWeeklyReview.utils'

import { ReviewFlow } from './sections/ReviewFlow/ReviewFlow'

export const WeeklyReviewView = () => {
  const { settings } = useSettings()
  const today = useToday()

  if (!settings || !today) {
    return null
  }

  const weekStart = toIsoDay(findReviewedWeek(today, settings.weekStartsOn))

  return <ReviewFlow key={weekStart} weekStart={weekStart} />
}
