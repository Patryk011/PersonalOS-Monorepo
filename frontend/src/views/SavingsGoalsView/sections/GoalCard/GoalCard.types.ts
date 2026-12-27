import type { TContribution, TGoal } from '@hooks/useSavings/useSavings.types'

export interface IGoalCardProps {
  goal: TGoal
  onAddContribution: () => void
  onChooseContribution: (contribution: TContribution) => void
  onEdit: () => void
  today: Date
}
