import type { TReflection, TWeeklyReview } from '@hooks/api/reviews/useWeeklyReview/useWeeklyReview.types'

export interface IReflectionProps {
  onBack: () => void
  onSave: (reflection: TReflection) => Promise<unknown>
  review: TWeeklyReview
}
