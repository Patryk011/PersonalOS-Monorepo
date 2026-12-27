import { useMutation, useQuery } from '@tanstack/react-query'

import { getWeeklyReview, saveWeeklyReview } from '@api/reviews/reviews.api'

import type { TReflection } from './useWeeklyReview.types'

export const useWeeklyReview = (weekStart: string) => {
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
  const { mutateAsync: saveReflection } = useMutation({
    mutationFn: (reflection: TReflection) => saveWeeklyReview({ ...reflection, weekStart }),
  })
  const { mutateAsync: finishReview } = useMutation({
    mutationFn: (nextWeekPriorities: Array<string>) =>
      saveWeeklyReview({ markCompleted: true, nextWeekPriorities, weekStart }),
  })

  return { finishReview, hasFailed, retry, review, saveReflection }
}
