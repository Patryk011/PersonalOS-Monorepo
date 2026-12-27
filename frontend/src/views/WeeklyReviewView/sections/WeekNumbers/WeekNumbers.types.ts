import type { TWeeklyReview } from '@hooks/useWeeklyReview/useWeeklyReview.types'

export interface IWeekNumbersProps {
  onContinue: () => void
  review: TWeeklyReview
}

export type TExpenses = Pick<TWeeklyReview, 'confirmedExpenses' | 'largestExpense'>

export type TIncome = Pick<TWeeklyReview, 'confirmedIncome' | 'incomeItems'>

export type TOtherNumbers = Pick<
  TWeeklyReview,
  | 'confirmedSavings'
  | 'meditationActualSeconds'
  | 'meditationCompletedSessions'
  | 'meditationPlannedSlots'
  | 'workoutsCompleted'
  | 'workoutsPlanned'
> &
  TExpenses &
  TIncome
