import { formatDuration } from '@utils/formatDuration/formatDuration'
import { toHour } from '@utils/toHour/toHour'

import { useSettings } from '@hooks/api/me/useSettings/useSettings'

import { PlanBar } from '@atoms/PlanBar/PlanBar'
import { PlanMark } from '@atoms/PlanMark/PlanMark'
import { Typography } from '@atoms/Typography/Typography'

import { Section } from '@molecules/Section/Section'

import { todayFocusText } from './TodayFocus.consts'
import type { ITodayFocusProps } from './TodayFocus.types'

import styles from './TodayFocus.module.scss'

export const TodayFocus = ({ progress }: ITodayFocusProps) => {
  const { settings } = useSettings()

  const { slots, todayActualSeconds, todayPlannedSeconds } = progress

  return (
    <Section
      aside={
        <div className={styles.marks}>
          <PlanMark kind="actual" tone="focus">
            Actual {formatDuration(todayActualSeconds)}
          </PlanMark>
          <PlanMark kind="planned" tone="focus">
            Planned {formatDuration(todayPlannedSeconds)}
          </PlanMark>
        </div>
      }
      id="today-focus"
      title={todayFocusText.title}
    >
      {slots.length === 0 && (
        <Typography as="p" tone="secondary" variant="bodyMd">
          {todayFocusText.empty}
        </Typography>
      )}
      <ol className={styles.slots}>
        {slots.map(({ actualSeconds, endsAt, id, number, plannedSeconds, startsAt }) => (
          <li className={styles.slot} key={id}>
            <PlanBar actualPercent={(actualSeconds / plannedSeconds) * 100} tone="focus" />
            <Typography as="div" className={styles.name} hasTabularNumbers variant="labelMd">
              <span className={styles.detail}>{number ? 'Session' : 'Ended'} </span>
              {number ?? 'early'}
            </Typography>
            {startsAt && endsAt && (
              <Typography as="div" className={styles.detail} hasTabularNumbers tone="secondary" variant="bodySm">
                {toHour(startsAt, settings?.timezone)}–{toHour(endsAt, settings?.timezone)}
              </Typography>
            )}
            <Typography as="div" className={styles.detail} hasTabularNumbers tone="secondary" variant="bodySm">
              {startsAt ? `Actual ${formatDuration(actualSeconds)}` : `Planned ${formatDuration(plannedSeconds)}`}
            </Typography>
          </li>
        ))}
      </ol>
    </Section>
  )
}
