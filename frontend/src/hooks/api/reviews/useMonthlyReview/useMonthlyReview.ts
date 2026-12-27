import { useQuery } from '@tanstack/react-query'

import { getMonthlyReview } from '@api/reviews/reviews.api'

export const useMonthlyReview = () => {
  const {
    data: review,
    isLoadingError: hasFailed,
    refetch: retry,
  } = useQuery({ queryFn: () => getMonthlyReview(), queryKey: ['monthly-review'] })

  return { hasFailed, retry, review }
}
