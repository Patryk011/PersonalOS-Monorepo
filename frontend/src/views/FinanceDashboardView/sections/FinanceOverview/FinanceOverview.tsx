import { useState } from 'react'

import { toIsoDay } from '@utils/toIsoDay/toIsoDay'

import { useFinanceSummary } from '@hooks/useFinanceSummary/useFinanceSummary'
import type { TPayment } from '@hooks/usePaymentActions/usePaymentActions.types'

import { Button } from '@ui/Button/Button'
import { Typography } from '@ui/Typography/Typography'

import { FirstStep } from '@components/FirstStep/FirstStep'
import { LoadFailure } from '@components/LoadFailure/LoadFailure'
import { PaymentDialog } from '@components/PaymentDialog/PaymentDialog'

import { AwaitingBills } from '../AwaitingBills/AwaitingBills'
import { CategorySpending } from '../CategorySpending/CategorySpending'
import { ExpectedIncome } from '../ExpectedIncome/ExpectedIncome'
import { GoalProgress } from '../GoalProgress/GoalProgress'
import { MonthBalance } from '../MonthBalance/MonthBalance'
import { MonthExpenses } from '../MonthExpenses/MonthExpenses'
import { PreviousMonth } from '../PreviousMonth/PreviousMonth'
import { financeOverviewText } from './FinanceOverview.consts'
import type { IFinanceOverviewProps } from './FinanceOverview.types'
import { isSummaryEmpty } from './FinanceOverview.utils'

import styles from './FinanceOverview.module.scss'

export const FinanceOverview = ({ today }: IFinanceOverviewProps) => {
  const { confirmPayment, hasFailed, received, retry, skipPayment, summary } = useFinanceSummary(today)
  const [isConfirming, setIsConfirming] = useState(false)
  const [chosen, setChosen] = useState<TPayment>()

  const handleConfirm = (payment: TPayment) => {
    setChosen(payment)
    setIsConfirming(true)
  }

  if (hasFailed) {
    return <LoadFailure onRetry={retry} />
  }

  if (!summary || !received) {
    return (
      <div aria-busy="true" className={styles.column}>
        <Typography as="p" tone="secondary" variant="bodyMd">
          {financeOverviewText.loading}
        </Typography>
        <div className={styles.block} />
      </div>
    )
  }

  if (isSummaryEmpty(summary)) {
    return (
      <FirstStep description={financeOverviewText.emptyDescription} title={financeOverviewText.empty}>
        <Button href="/finance/income" icon="plus">
          {financeOverviewText.addIncome}
        </Button>
        <Button href="/finance/recurring" icon="plus" variant="secondary">
          {financeOverviewText.addExpense}
        </Button>
      </FirstStep>
    )
  }

  return (
    <div className={styles.financeOverview}>
      <div className={styles.column}>
        <MonthBalance summary={summary} today={today} />
        <MonthExpenses summary={summary} />
        <CategorySpending summary={summary} />
        <PreviousMonth summary={summary} today={today} />
      </div>
      <div className={styles.column}>
        <AwaitingBills bills={summary.recurringBills} onConfirm={handleConfirm} />
        <ExpectedIncome onConfirm={handleConfirm} payments={summary.plannedIncomeItems} received={received} />
        <GoalProgress goals={summary.savingsGoals} month={summary.month} />
      </div>
      {chosen && (
        <PaymentDialog
          isOpen={isConfirming}
          onClose={() => setIsConfirming(false)}
          onConfirm={confirmPayment}
          onSkip={skipPayment}
          payment={chosen}
          today={toIsoDay(today)}
        />
      )}
    </div>
  )
}
