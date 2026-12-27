import { useRouter } from 'next/navigation'

import { apiRequest } from '@services/api/apiRequest'

import { useLoad } from '../useLoad/useLoad'
import type { TReflection } from './useWeeklyReview.types'

export const useWeeklyReview = (weekStart: string) => {
  const { data, hasFailed, retry } = useLoad(() => apiRequest('get', '/api/v1/weekly-reviews', { weekStart }))
  const router = useRouter()

  const finishReview = async (nextWeekPriorities: Array<string>) => {
    const { nextWeekStart } = await apiRequest(
      'put',
      '/api/v1/weekly-reviews/{weekStart}',
      { markCompleted: true, nextWeekPriorities },
      weekStart,
    )
    router.push(`/planner?date=${nextWeekStart}`)
  }

  const saveReflection = async (reflection: TReflection) => {
    await apiRequest('put', '/api/v1/weekly-reviews/{weekStart}', reflection, weekStart)
  }

  return { finishReview, hasFailed, retry, review: data, saveReflection }
}
