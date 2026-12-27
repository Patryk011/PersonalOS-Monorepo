import type { TWeeklyReview } from '@hooks/api/reviews/useWeeklyReview/useWeeklyReview.types'

export interface INextWeekProps {
  onBack: () => void
  onSave: (priorities: Array<string>) => Promise<unknown>
  review: TWeeklyReview
}
