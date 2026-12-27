import { Typography } from '@atoms/Typography/Typography'

import { MoneyBar } from '@components/MoneyBar/MoneyBar'
import { Section } from '@components/Section/Section'

import { monthExpensesText } from './MonthExpenses.consts'
import type { IMonthExpensesProps } from './MonthExpenses.types'
import { toExpensesText } from './MonthExpenses.utils'

import styles from './MonthExpenses.module.scss'

export const MonthExpenses = ({ summary }: IMonthExpensesProps) => (
  <Section id="expenses" title={monthExpensesText.title}>
    <MoneyBar actual={summary.confirmedExpenses} planned={summary.plannedExpenses} size="lg" />
    <Typography as="p" className={styles.text} hasTabularNumbers tone="secondary" variant="bodyMd">
      {toExpensesText(summary)}
    </Typography>
  </Section>
)
