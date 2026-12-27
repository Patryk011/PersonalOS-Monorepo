export interface IMonthIncomeProps {
  currency: string
  today: Date
}

export type TIncomeDialog = 'add' | 'confirm' | 'deleteIrregular' | 'deleteSource' | 'editIrregular' | 'editSource'
