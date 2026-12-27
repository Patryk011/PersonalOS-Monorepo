import { Typography } from '@atoms/Typography/Typography'

import type { IMonthsBarProps } from './MonthsBar.types'
import { toContributionsText, toMonths } from './MonthsBar.utils'

import styles from './MonthsBar.module.scss'

export const MonthsBar = ({ amount, forecast, longest, title }: IMonthsBarProps) => {
  const { count, last } = forecast
  const months = toMonths(forecast, longest)

  return (
    <div className={styles.monthsBar}>
      <div className={styles.header}>
        <Typography variant="labelMd">{title}</Typography>
        <Typography hasTabularNumbers variant="headingMd">
          {last.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}
        </Typography>
      </div>
      <div aria-hidden="true" className={styles.months} style={{ width: `${(count / longest) * 100}%` }}>
        {months.length === 0 && <div className={styles.bar} />}
        {months.map((month) => (
          <div key={month}>
            <div className={styles.bar} />
            <Typography tone="secondary" variant="bodySm">
              {month}
            </Typography>
          </div>
        ))}
      </div>
      <Typography as="p" hasTabularNumbers tone="secondary" variant="bodySm">
        {toContributionsText(count, amount)}
      </Typography>
    </div>
  )
}
