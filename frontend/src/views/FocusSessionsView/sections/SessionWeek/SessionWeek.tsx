import { addDays } from '@utils/addDays/addDays'
import { toIsoDay } from '@utils/toIsoDay/toIsoDay'
import { toWeekTitle } from '@utils/toWeekTitle/toWeekTitle'

import { useFocusSessions } from '@hooks/useFocusSessions/useFocusSessions'
import { useToday } from '@hooks/useToday/useToday'

import { Typography } from '@ui/Typography/Typography'

import { LoadFailure } from '@components/LoadFailure/LoadFailure'
import { PeriodSwitch } from '@components/PeriodSwitch/PeriodSwitch'

import { SessionList } from '../SessionList/SessionList'
import { sessionWeekText } from './SessionWeek.consts'
import type { ISessionWeekProps } from './SessionWeek.types'
import { toSessionDays, toSessionsHref, toWeekSummary } from './SessionWeek.utils'

import styles from './SessionWeek.module.scss'

export const SessionWeek = ({ from }: ISessionWeekProps) => {
  const to = addDays(from, 6)
  const { focus, hasFailed, retry } = useFocusSessions(toIsoDay(from), toIsoDay(to))
  const today = useToday()

  return (
    <div className={styles.sessionWeek}>
      <PeriodSwitch
        nextHref={toSessionsHref(addDays(from, 7))}
        nextLabel={sessionWeekText.next}
        previousHref={toSessionsHref(addDays(from, -7))}
        previousLabel={sessionWeekText.previous}
        title={toWeekTitle(from, to)}
      />
      {hasFailed && <LoadFailure onRetry={retry} />}
      {!hasFailed && !focus && (
        <div aria-busy="true">
          <Typography as="p" tone="secondary" variant="bodyMd">
            {sessionWeekText.loading}
          </Typography>
          <div className={styles.block} />
        </div>
      )}
      {focus && (
        <>
          <Typography as="p" tone="secondary" variant="bodyMd">
            {focus.sessions.length > 0 ? toWeekSummary(focus.sessions) : sessionWeekText.empty}
          </Typography>
          {toSessionDays({ ...focus, today }).map((day) => (
            <SessionList day={day} key={day.date} />
          ))}
        </>
      )}
    </div>
  )
}
