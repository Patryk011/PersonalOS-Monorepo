import { addDays } from '@utils/addDays/addDays'
import { findMonthStart } from '@utils/findMonthStart/findMonthStart'
import { findWeekStart } from '@utils/findWeekStart/findWeekStart'
import { toIsoDay } from '@utils/toIsoDay/toIsoDay'

import { useMeditationHistory } from '@hooks/api/meditation/useMeditationHistory/useMeditationHistory'
import { timesOfDay } from '@hooks/useMeditation/useMeditation.consts'
import { findEntry } from '@hooks/useMeditation/useMeditation.utils'

import { PlanMark } from '@atoms/PlanMark/PlanMark'
import { Typography } from '@atoms/Typography/Typography'

import { LoadFailure } from '@molecules/LoadFailure/LoadFailure'
import { PeriodSwitch } from '@molecules/PeriodSwitch/PeriodSwitch'

import { toMonthHref } from '../../MeditationHistoryView.utils'
import { HistorySkeleton } from '../HistorySkeleton/HistorySkeleton'
import { historyMonthText } from './HistoryMonth.consts'
import type { IHistoryMonthProps } from './HistoryMonth.types'
import { toMonthText } from './HistoryMonth.utils'
import { dayVariants } from './HistoryMonth.variants'

import styles from './HistoryMonth.module.scss'

export const HistoryMonth = ({ month, today, weekStartsOn }: IHistoryMonthProps) => {
  const nextMonth = findMonthStart(month, 1)
  const { days, hasFailed, retry } = useMeditationHistory(toIsoDay(month), toIsoDay(addDays(nextMonth, -1)))

  const gridStart = findWeekStart(month, weekStartsOn)
  const firstColumn = ((month.getDay() - gridStart.getDay() + 7) % 7) + 1

  return (
    <div className={styles.historyMonth}>
      <div className={styles.bar}>
        <PeriodSwitch
          nextHref={toMonthHref(nextMonth)}
          nextLabel={historyMonthText.next}
          previousHref={toMonthHref(findMonthStart(month, -1))}
          previousLabel={historyMonthText.previous}
          title={month.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}
        />
        {days && (
          <Typography as="p" hasTabularNumbers tone="secondary" variant="bodyMd">
            {toMonthText(days, today)}
          </Typography>
        )}
      </div>
      {hasFailed && <LoadFailure onRetry={retry} />}
      {!hasFailed && !days && <HistorySkeleton />}
      {days && (
        <div className={styles.month}>
          <div aria-hidden="true" className={styles.columns}>
            {Array.from({ length: 7 }, (_, index) => (
              <Typography className={styles.weekday} key={index} tone="secondary" variant="labelSm">
                {addDays(gridStart, index).toLocaleDateString('en-GB', { weekday: 'short' })}
              </Typography>
            ))}
          </div>
          <ol className={styles.columns}>
            {days.map(({ date, entries }, index) => (
              <li
                aria-current={date === today ? 'date' : undefined}
                className={dayVariants({ isToday: date === today })}
                key={date}
                style={index === 0 ? { gridColumnStart: firstColumn } : undefined}
              >
                <Typography className={styles.number} hasTabularNumbers variant="labelMd">
                  <span className={styles.hidden}>
                    {addDays(month, index).toLocaleDateString('en-GB', { weekday: 'long' })}{' '}
                  </span>
                  {index + 1}
                </Typography>
                <ul className={styles.marks}>
                  {timesOfDay.map((timeOfDay) => {
                    const kind = findEntry(entries, timeOfDay)?.kind

                    return (
                      kind && (
                        <li className={styles.mark} key={timeOfDay}>
                          <PlanMark kind={kind} tone="meditation">
                            {historyMonthText[timeOfDay]}
                            <span className={styles.hidden}>, {historyMonthText[kind]}</span>
                          </PlanMark>
                        </li>
                      )
                    )
                  })}
                </ul>
              </li>
            ))}
          </ol>
          <Typography as="p" className={styles.explanation} tone="secondary" variant="bodySm">
            {historyMonthText.marks}
          </Typography>
        </div>
      )}
    </div>
  )
}
