import { useYearReport } from '@hooks/api/financeReports/useYearReport/useYearReport'

import { Typography } from '@atoms/Typography/Typography'

import { FactList } from '@molecules/FactList/FactList'
import { LoadFailure } from '@molecules/LoadFailure/LoadFailure'

import { MonthChart } from '../MonthChart/MonthChart'
import { ReportLoading } from '../ReportLoading/ReportLoading'
import { yearReportText } from './YearReport.consts'
import type { IYearReportProps } from './YearReport.types'
import { isYearEmpty, toHighestText, toYearFacts } from './YearReport.utils'

import styles from './YearReport.module.scss'

export const YearReport = ({ today, year }: IYearReportProps) => {
  const { hasFailed, report, retry } = useYearReport(year)

  if (hasFailed) {
    return <LoadFailure onRetry={retry} />
  }

  if (!report) {
    return <ReportLoading />
  }

  if (isYearEmpty(report)) {
    return (
      <Typography as="p" tone="secondary" variant="bodyMd">
        {`Nothing recorded in ${year}.`}
      </Typography>
    )
  }

  const highestText = toHighestText(report)
  const lastMonth = year === today.getFullYear() ? today.getMonth() : undefined

  return (
    <div className={styles.yearReport}>
      <section aria-label={yearReportText.totals} className={styles.totals}>
        <FactList facts={toYearFacts(report)} />
      </section>
      <MonthChart
        id="income-chart"
        lastMonth={lastMonth}
        title={yearReportText.incomeChart}
        totals={report.months.map(({ confirmedIncome, month }) => ({ amount: confirmedIncome, month }))}
      />
      <div>
        <MonthChart
          id="expenses-chart"
          lastMonth={lastMonth}
          title={yearReportText.expensesChart}
          totals={report.months.map(({ confirmedExpenses, month }) => ({ amount: confirmedExpenses, month }))}
        />
        {highestText && (
          <Typography as="p" className={styles.note} hasTabularNumbers tone="secondary" variant="bodyMd">
            {highestText}
          </Typography>
        )}
      </div>
    </div>
  )
}
