import { formatDuration } from '@utils/formatDuration/formatDuration'

import { Button } from '@atoms/Button/Button'
import { Typography } from '@atoms/Typography/Typography'

import { Section } from '@components/Section/Section'

import { dayTargetsText, longestTargetSeconds } from './DayTargets.consts'
import type { IDayTargetsProps } from './DayTargets.types'
import { toDayNote } from './DayTargets.utils'

import styles from './DayTargets.module.scss'

export const DayTargets = ({ days, onChange, workSeconds }: IDayTargetsProps) => {
  const total = days.reduce((sum, { seconds }) => sum + seconds, 0)

  return (
    <Section
      aside={
        <Typography as="output" hasTabularNumbers variant="labelMd">
          {`${formatDuration(total)} a week`}
        </Typography>
      }
      id="day-targets"
      title={dayTargetsText.title}
    >
      {total === 0 && (
        <Typography as="p" className={styles.empty} tone="secondary" variant="bodyMd">
          {dayTargetsText.empty}
        </Typography>
      )}
      <ul>
        {days.map(({ key, name, seconds }) => (
          <li className={styles.day} key={key}>
            <div className={styles.name}>
              <Typography as="p" variant="labelMd">
                {name}
              </Typography>
              <Typography as="p" tone="secondary" variant="bodySm">
                {toDayNote(seconds, days, workSeconds)}
              </Typography>
            </div>
            <Button
              disabled={seconds === 0}
              icon="minus"
              isIconOnly
              onClick={() => onChange(key, Math.max(seconds - workSeconds, 0))}
              variant="ghost"
            >
              {`Remove a session on ${name}`}
            </Button>
            <Typography className={styles.target} hasTabularNumbers variant="labelMd">
              {formatDuration(seconds)}
            </Typography>
            <Button
              disabled={seconds + workSeconds > longestTargetSeconds}
              icon="plus"
              isIconOnly
              onClick={() => onChange(key, seconds + workSeconds)}
              variant="ghost"
            >
              {`Add a session on ${name}`}
            </Button>
          </li>
        ))}
      </ul>
    </Section>
  )
}
