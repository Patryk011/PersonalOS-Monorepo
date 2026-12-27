import { useMutation, useQuery } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'

import { getWeeklyReview, saveWeeklyReview } from '@api/reviews/reviews.api'

import type { TReflection } from './useWeeklyReview.types'

export const useWeeklyReview = (weekStart: string) => {
  const router = useRouter()
  const {
    data: review,
    isLoadingError: hasFailed,
    refetch: retry,
  } = useQuery({
    gcTime: 0,
    // The review fills a form, so a refresh in the middle of writing would only get in the way.
    meta: { isKept: true },
    queryFn: () => getWeeklyReview({ weekStart }),
    queryKey: ['weekly-review', weekStart],
  })
  const { mutateAsync: saveReview } = useMutation({ mutationFn: saveWeeklyReview })

  const finishReview = async (nextWeekPriorities: Array<string>) => {
    const { nextWeekStart } = await saveReview({ markCompleted: true, nextWeekPriorities, weekStart })
    router.push(`/planner?date=${nextWeekStart}`)
  }

  const saveReflection = (reflection: TReflection) => saveReview({ ...reflection, weekStart })

  return { finishReview, hasFailed, retry, review, saveReflection }
}
