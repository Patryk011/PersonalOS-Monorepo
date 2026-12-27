import type { TReflection, TWeeklyReview } from '@hooks/useWeeklyReview/useWeeklyReview.types'

export interface IReflectionProps {
  onBack: () => void
  onSave: (reflection: TReflection) => Promise<void>
  review: TWeeklyReview
}
