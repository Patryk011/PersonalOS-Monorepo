'use client'

import { useMonthlyReview } from '@hooks/api/reviews/useMonthlyReview/useMonthlyReview'
import { useModules } from '@hooks/useModules/useModules'

import { Typography } from '@atoms/Typography/Typography'

import { ColumnChart } from '@molecules/ColumnChart/ColumnChart'
import { LoadFailure } from '@molecules/LoadFailure/LoadFailure'
import { Section } from '@molecules/Section/Section'

import { monthlyReviewText } from './MonthlyReviewView.consts'
import { isMonthEmpty, toCharts, toLead } from './MonthlyReviewView.utils'

import styles from './MonthlyReviewView.module.scss'

export const MonthlyReviewView = () => {
  const { isEnabled } = useModules()
  const { hasFailed, retry, review } = useMonthlyReview()

  if (hasFailed) {
    return <LoadFailure onRetry={retry} />
  }

  if (!review) {
    return (
      <div aria-busy="true" className={styles.monthlyReview}>
        <Typography as="p" tone="secondary" variant="bodyMd">
          {monthlyReviewText.loading}
        </Typography>
        <div className={styles.block} />
      </div>
    )
  }

  if (isMonthEmpty(review)) {
    return (
      <Typography as="p" tone="secondary" variant="bodyMd">
        {`Nothing recorded in ${new Date(`${review.month}-01T00:00`).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}. This page shows the last full month.`}
      </Typography>
    )
  }

  return (
    <div className={styles.monthlyReview}>
      <Typography as="p" className={styles.lead} hasTabularNumbers tone="secondary" variant="bodyMd">
        {toLead(review, isEnabled)}
      </Typography>
      <div className={styles.charts}>
        {toCharts(review, isEnabled).map(({ columns, note, title, tone }) => (
          <Section id={`${tone}-chart`} key={tone} title={title}>
            <ColumnChart columns={columns} tone={tone} />
            {note && (
              <Typography as="p" className={styles.note} hasTabularNumbers tone="secondary" variant="bodyMd">
                {note}
              </Typography>
            )}
          </Section>
        ))}
      </div>
    </div>
  )
}
