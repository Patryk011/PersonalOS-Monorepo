import { findMonthStart } from '@utils/findMonthStart/findMonthStart'
import { toIsoDay } from '@utils/toIsoDay/toIsoDay'

import { useCalendar } from '@hooks/api/calendar/useCalendar/useCalendar'
import { useToday } from '@hooks/useToday/useToday'

import { LoadFailure } from '@molecules/LoadFailure/LoadFailure'

import { toCalendarDays } from '../../CalendarView.utils'
import { CalendarSkeleton } from '../CalendarSkeleton/CalendarSkeleton'
import { MonthGrid } from '../MonthGrid/MonthGrid'
import { PeriodBar } from '../PeriodBar/PeriodBar'
import { monthText } from './Month.consts'
import type { IMonthProps } from './Month.types'
import { findGridEnd } from './Month.utils'

import styles from './Month.module.scss'

export const Month = ({ filters, from, hiddenTypes, selectedDay }: IMonthProps) => {
  const to = findGridEnd(from, selectedDay)
  const { calendar, hasFailed, retry } = useCalendar(toIsoDay(from), toIsoDay(to))
  const today = useToday()

  return (
    <div className={styles.month}>
      <PeriodBar
        next={findMonthStart(selectedDay, 1)}
        nextLabel={monthText.next}
        previous={findMonthStart(selectedDay, -1)}
        previousLabel={monthText.previous}
        selectedDay={selectedDay}
        title={selectedDay.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}
        view="month"
      />
      {filters}
      {hasFailed && <LoadFailure onRetry={retry} />}
      {!hasFailed && !calendar && <CalendarSkeleton />}
      {calendar && (
        <MonthGrid days={toCalendarDays({ calendar, from, hiddenTypes, to, today })} month={selectedDay.getMonth()} />
      )}
    </div>
  )
}
