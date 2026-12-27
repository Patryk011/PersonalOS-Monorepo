import { addDays } from '@utils/addDays/addDays'
import { toIsoDay } from '@utils/toIsoDay/toIsoDay'
import { toWeekTitle } from '@utils/toWeekTitle/toWeekTitle'

import { useCalendar } from '@hooks/api/calendar/useCalendar/useCalendar'
import { useToday } from '@hooks/useToday/useToday'

import { LoadFailure } from '@molecules/LoadFailure/LoadFailure'

import { toCalendarDays } from '../../CalendarView.utils'
import { Agenda } from '../Agenda/Agenda'
import { CalendarSkeleton } from '../CalendarSkeleton/CalendarSkeleton'
import { PeriodBar } from '../PeriodBar/PeriodBar'
import { WeekGrid } from '../WeekGrid/WeekGrid'
import { WeekStrip } from '../WeekStrip/WeekStrip'
import { weekText } from './Week.consts'
import type { IWeekProps } from './Week.types'

import styles from './Week.module.scss'

export const Week = ({ filters, from, hiddenTypes, selectedDay }: IWeekProps) => {
  const to = addDays(from, 6)
  const { calendar, hasFailed, retry } = useCalendar(toIsoDay(from), toIsoDay(to))
  const today = useToday()

  const days = toCalendarDays({ calendar, from, hiddenTypes, to, today })

  return (
    <div className={styles.week}>
      <PeriodBar
        next={addDays(selectedDay, 7)}
        nextLabel={weekText.next}
        previous={addDays(selectedDay, -7)}
        previousLabel={weekText.previous}
        selectedDay={selectedDay}
        title={toWeekTitle(from, to)}
        view="week"
      />
      <div className={styles.onPhone}>
        <WeekStrip days={days} selectedDay={selectedDay} />
      </div>
      {filters}
      {hasFailed && <LoadFailure onRetry={retry} />}
      {!hasFailed && !calendar && <CalendarSkeleton />}
      {calendar && (
        <>
          <div className={styles.onPhone}>
            <Agenda days={days.filter(({ day }) => day >= selectedDay)} />
          </div>
          <div className={styles.fromTablet}>
            <WeekGrid days={days} />
          </div>
        </>
      )}
    </div>
  )
}
