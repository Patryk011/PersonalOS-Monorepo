'use client'

import { toMonthKey } from '@utils/toMonthKey/toMonthKey'

import { useReportView } from '@hooks/useReportView/useReportView'
import { useSelectedDay } from '@hooks/useSelectedDay/useSelectedDay'
import { useToday } from '@hooks/useToday/useToday'

import { MonthReport } from './sections/MonthReport/MonthReport'
import { ReportBar } from './sections/ReportBar/ReportBar'
import { YearReport } from './sections/YearReport/YearReport'

import styles from './FinanceReportsView.module.scss'

export const FinanceReportsView = () => {
  const { day } = useSelectedDay()
  const today = useToday()
  const view = useReportView()

  if (!day || !today) {
    return null
  }

  return (
    <div className={styles.financeReportsView}>
      <ReportBar day={day} view={view} />
      {view === 'year' ? (
        <YearReport key={day.getFullYear()} today={today} year={day.getFullYear()} />
      ) : (
        <MonthReport day={day} key={toMonthKey(day)} today={today} />
      )}
    </div>
  )
}
