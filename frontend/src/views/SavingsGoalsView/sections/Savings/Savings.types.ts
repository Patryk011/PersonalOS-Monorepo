export interface ISavingsProps {
  currency: string
  today: Date
}

export type TSavingsDialog = 'addContribution' | 'addGoal' | 'deleteContribution' | 'deleteGoal' | 'editGoal'
