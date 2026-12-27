export interface IDayValues {
  dayEndTime: string
  dayStartTime: string
  lunchEndTime: string
  lunchStartTime: string
}

export interface IFocusValues {
  focusBreakSeconds: number
  focusWorkSeconds: number
  sessions: number
}

export interface IMonthlyPayment {
  dayOfMonth: number
  expectedAmountMinor: number
}

export interface IMoneyValues {
  income?: IMonthlyPayment
  rent?: IMonthlyPayment
}
