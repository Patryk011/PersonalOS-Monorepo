import { formatAmount } from '@utils/formatAmount/formatAmount'

import { Typography } from '@atoms/Typography/Typography'

import { Section } from '@components/Section/Section'

import { categoryTrendsText } from './CategoryTrends.consts'
import type { ICategoryTrendsProps } from './CategoryTrends.types'
import { toMonthLabels, toTrendRows } from './CategoryTrends.utils'

import styles from './CategoryTrends.module.scss'

export const CategoryTrends = ({ isCurrent, trends }: ICategoryTrendsProps) => {
  const rows = toTrendRows(trends)
  const months = toMonthLabels(trends.months, isCurrent)
  const currency = rows[0]?.monthlyTotals[0]?.currency

  return (
    <Section
      id="category-trends"
      title={currency ? `${categoryTrendsText.title}, ${currency}` : categoryTrendsText.title}
    >
      {rows.length === 0 ? (
        <Typography as="p" tone="secondary" variant="bodyMd">
          {categoryTrendsText.empty}
        </Typography>
      ) : (
        <>
          <Typography aria-hidden="true" as="div" className={styles.head} tone="secondary" variant="labelSm">
            <span>{categoryTrendsText.category}</span>
            {months.map(({ long, month }) => (
              <span className={styles.end} key={month}>
                {long}
              </span>
            ))}
          </Typography>
          <ul>
            {rows.map(({ categoryId, categoryName, monthlyTotals }) => (
              <li className={styles.row} key={categoryId}>
                <Typography as="p" className={styles.name} variant="labelMd">
                  {categoryName}
                </Typography>
                {months.map(({ month, short }, index) => {
                  const { amountMinor = 0, currency: usedCurrency = '' } = monthlyTotals[index] ?? {}

                  return (
                    <Typography
                      as="p"
                      className={styles.end}
                      hasTabularNumbers
                      key={month}
                      variant={index === months.length - 1 ? 'labelMd' : 'bodyMd'}
                    >
                      <span className={styles.label}>{short} </span>
                      {formatAmount(amountMinor, usedCurrency)}
                    </Typography>
                  )
                })}
              </li>
            ))}
          </ul>
        </>
      )}
    </Section>
  )
}
