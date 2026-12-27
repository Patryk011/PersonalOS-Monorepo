import type { IPaymentValues, TPayment } from '@hooks/usePaymentActions/usePaymentActions.types'

export interface IPaymentDialogMessages {
  messages?: {
    amount?: string
    amountError?: string
    back?: string
    confirm?: string
    dateError?: string
    futureError?: string
    paidOn?: string
    reopen?: string
    reopenDescription?: string
    skip?: string
    skipDescription?: string
  }
}

export type TPlannedPayment = Partial<Pick<TPayment, 'status'>> &
  Pick<TPayment, 'dueDate' | 'id' | 'plannedAmount' | 'sourceType' | 'title' | 'yearMonth'>

export interface IPaymentDialogProps extends IPaymentDialogMessages {
  isOpen: boolean
  onClose: () => void
  onConfirm: (id: string, values: IPaymentValues) => Promise<void>
  onReopen?: (id: string) => Promise<void>
  onSkip: (id: string) => Promise<void>
  payment: TPlannedPayment
  today: string
}

export type TPaymentTexts = Required<NonNullable<IPaymentDialogMessages['messages']>>
