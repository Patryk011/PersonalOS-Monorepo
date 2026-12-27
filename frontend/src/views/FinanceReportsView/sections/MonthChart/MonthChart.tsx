import { Typography } from '@atoms/Typography/Typography'

import { Section } from '@components/Section/Section'

import type { IMonthChartProps } from './MonthChart.types'
import { findPhoneMonths, toWholeAmount } from './MonthChart.utils'
import { monthVariants } from './MonthChart.variants'

import styles from './MonthChart.module.scss'

export const MonthChart = ({ id, lastMonth, title, totals }: IMonthChartProps) => {
  const phone = findPhoneMonths(lastMonth)
  const highest = Math.max(...totals.map(({ amount }) => amount.amountMinor), 1)

  return (
    <Section id={id} title={`${title}, ${totals[0]?.amount.currency}`}>
      <ol className={styles.chart}>
        {totals.map(({ amount, month }, index) => (
          <li className={monthVariants({ isOnPhone: index >= phone.first && index <= phone.last })} key={month}>
            <div className={styles.plot}>
              <div className={styles.bar} style={{ height: `${(amount.amountMinor / highest) * 100}%` }} />
            </div>
            <Typography as="p" variant="labelSm">
              {new Date(`${month}-01T00:00`).toLocaleDateString('en-GB', { month: 'short' })}
            </Typography>
            <Typography as="p" hasTabularNumbers tone="secondary" variant="bodySm">
              {toWholeAmount(amount)}
            </Typography>
          </li>
        ))}
      </ol>
    </Section>
  )
}
