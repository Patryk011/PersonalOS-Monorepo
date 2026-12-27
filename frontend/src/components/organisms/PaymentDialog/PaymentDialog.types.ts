import type { IPaymentValues, TPayment } from '@hooks/api/plannedPayments/usePaymentActions/usePaymentActions.types'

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
  onConfirm: (values: IPaymentValues & Pick<TPayment, 'id'>) => Promise<unknown>
  onReopen?: (payment: Pick<TPayment, 'id'>) => Promise<unknown>
  onSkip: (payment: Pick<TPayment, 'id'>) => Promise<unknown>
  payment: TPlannedPayment
  today: string
}

export type TPaymentTexts = Required<NonNullable<IPaymentDialogMessages['messages']>>
