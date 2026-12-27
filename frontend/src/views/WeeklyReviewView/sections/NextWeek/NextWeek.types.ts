import type { TWeeklyReview } from '@hooks/useWeeklyReview/useWeeklyReview.types'

export interface INextWeekProps {
  onBack: () => void
  onSave: (priorities: Array<string>) => Promise<void>
  review: TWeeklyReview
}
