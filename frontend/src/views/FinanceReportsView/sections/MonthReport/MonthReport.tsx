import { toMonthKey } from '@utils/toMonthKey/toMonthKey'

import { useMonthReport } from '@hooks/api/financeReports/useMonthReport/useMonthReport'

import { PlanMark } from '@atoms/PlanMark/PlanMark'
import { Typography } from '@atoms/Typography/Typography'

import { FactList } from '@molecules/FactList/FactList'
import { LoadFailure } from '@molecules/LoadFailure/LoadFailure'
import { MoneyBar } from '@molecules/MoneyBar/MoneyBar'
import { PlanLegend } from '@molecules/PlanLegend/PlanLegend'
import { Section } from '@molecules/Section/Section'

import { CategoryTrends } from '../CategoryTrends/CategoryTrends'
import { ReportLoading } from '../ReportLoading/ReportLoading'
import { monthReportText } from './MonthReport.consts'
import type { IMonthReportProps } from './MonthReport.types'
import { isMonthEmpty, toBalance, toEndBalance, toFlows, toRateFacts } from './MonthReport.utils'

import styles from './MonthReport.module.scss'

export const MonthReport = ({ day, today }: IMonthReportProps) => {
  const month = toMonthKey(day)
  const isPast = month < toMonthKey(today)
  const { hasFailed, report, retry } = useMonthReport(day, isPast)

  if (hasFailed) {
    return <LoadFailure onRetry={retry} />
  }

  if (!report) {
    return <ReportLoading />
  }

  const { plan, previous, total, trends } = report

  if (!total || isMonthEmpty({ isPast, plan, total })) {
    return (
      <Typography as="p" tone="secondary" variant="bodyMd">
        {`Nothing recorded in ${day.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}.`}
      </Typography>
    )
  }

  const figures = { isPast, plan, previous, total }
  const end = toEndBalance(figures)

  return (
    <div className={styles.monthReport}>
      <Section aside={plan && <PlanLegend />} id="flows" title={monthReportText.actual}>
        <ul>
          {toFlows(figures).map(({ actual, label, planned }) => (
            <li className={styles.flow} key={label}>
              <Typography as="h3" variant="labelMd">
                {label}
              </Typography>
              <MoneyBar actual={actual} planned={planned} />
            </li>
          ))}
        </ul>
      </Section>
      <Section id="balance" title={monthReportText.balance}>
        <FactList
          facts={[
            toBalance(figures),
            ...(end
              ? [
                  {
                    label: end.label,
                    note: monthReportText.endNote,
                    value: (
                      <PlanMark kind="planned" tone="finance">
                        {end.amount}
                      </PlanMark>
                    ),
                  },
                ]
              : []),
            ...toRateFacts(figures),
          ]}
        />
      </Section>
      <div className={styles.trends}>
        <CategoryTrends isCurrent={month === toMonthKey(today)} trends={trends} />
      </div>
    </div>
  )
}
