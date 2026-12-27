import { formatDuration } from '@utils/formatDuration/formatDuration'

import { timesOfDay } from '@hooks/useMeditation/useMeditation.consts'
import { findEntry } from '@hooks/useMeditation/useMeditation.utils'

import { Button } from '@atoms/Button/Button'
import { PlanBar } from '@atoms/PlanBar/PlanBar'
import { PlanMark } from '@atoms/PlanMark/PlanMark'
import { Typography } from '@atoms/Typography/Typography'

import { todayMeditationText } from './TodayMeditation.consts'
import type { ITodayMeditationProps } from './TodayMeditation.types'
import { toHalfText } from './TodayMeditation.utils'

import styles from './TodayMeditation.module.scss'

export const TodayMeditation = ({ entries, nextTime, overview, runningTime }: ITodayMeditationProps) => {
  const { actualSeconds, plannedSeconds } = overview.today

  return (
    <>
      <div className={styles.halves}>
        {timesOfDay.map((timeOfDay) => {
          const { start, title } = todayMeditationText[timeOfDay]
          const entry = findEntry(entries, timeOfDay)
          const isNext = timeOfDay === (runningTime ?? nextTime) && (!entry || entry.kind === 'planned')

          return (
            <section aria-labelledby={`${timeOfDay}-title`} className={styles.half} key={timeOfDay}>
              <div className={styles.title}>
                {entry && <PlanMark kind={entry.kind} tone="meditation" />}
                <Typography as="h2" id={`${timeOfDay}-title`} variant="headingLg">
                  {title}
                </Typography>
              </div>
              <Typography as="p" hasTabularNumbers tone="secondary" variant="bodyMd">
                {toHalfText(entry)}
              </Typography>
              {isNext && (
                <Button className={styles.action} href="/meditation/session" icon="play">
                  {runningTime ? todayMeditationText.open : start}
                </Button>
              )}
            </section>
          )
        })}
      </div>
      <div className={styles.total}>
        <div className={styles.marks}>
          <PlanMark kind="actual" tone="meditation">
            Actual {formatDuration(actualSeconds)}
          </PlanMark>
          <PlanMark kind="planned" tone="meditation">
            Planned {formatDuration(plannedSeconds)}
          </PlanMark>
        </div>
        <PlanBar actualPercent={(actualSeconds / (plannedSeconds || 1)) * 100} size="lg" tone="meditation" />
      </div>
    </>
  )
}
