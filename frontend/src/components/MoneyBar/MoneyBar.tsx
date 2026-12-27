import { formatMoney } from '@utils/formatMoney/formatMoney'

import { PlanBar } from '@atoms/PlanBar/PlanBar'
import { PlanMark } from '@atoms/PlanMark/PlanMark'

import { moneyBarMessages } from './MoneyBar.messages'
import type { IMoneyBarProps } from './MoneyBar.types'
import { moneyBarVariants } from './MoneyBar.variants'

import styles from './MoneyBar.module.scss'

export const MoneyBar = ({ actual, messages, planned, size }: IMoneyBarProps) => {
  const text = { ...moneyBarMessages, ...messages }
  const whole = planned?.amountMinor || actual.amountMinor || 1

  return (
    <div className={moneyBarVariants({ size })}>
      <PlanBar actualPercent={Math.max(actual.amountMinor / whole, 0) * 100} size={size} tone="finance" />
      <div className={styles.marks}>
        <PlanMark kind="actual" tone="finance">
          {`${text.actual} ${formatMoney(actual.amountMinor, actual.currency)}`}
        </PlanMark>
        {planned && (
          <PlanMark kind="planned" tone="finance">
            {`${text.planned} ${formatMoney(planned.amountMinor, planned.currency)}`}
          </PlanMark>
        )}
      </div>
    </div>
  )
}
