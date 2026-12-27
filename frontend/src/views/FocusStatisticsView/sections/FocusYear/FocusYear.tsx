import { useState } from 'react'

import { formatDuration } from '@utils/formatDuration/formatDuration'

import { Button } from '@atoms/Button/Button'
import { PlanMark } from '@atoms/PlanMark/PlanMark'
import { Typography } from '@atoms/Typography/Typography'

import { FocusTracker } from '@molecules/FocusTracker/FocusTracker'

import { focusYearText } from './FocusYear.consts'
import type { TFocusYearProps } from './FocusYear.types'
import { toDayTitle, toYearText } from './FocusYear.utils'

import styles from './FocusYear.module.scss'

export const FocusYear = ({ days, from, today }: TFocusYearProps) => {
  const [index, setIndex] = useState(() => days.findIndex(({ date }) => date === today))

  const day = days[index]

  return (
    <section aria-labelledby="focus-year-title" className={styles.focusYear}>
      <Typography as="h2" id="focus-year-title" variant="headingMd">
        {focusYearText.title}
      </Typography>
      <Typography as="p" hasTabularNumbers tone="secondary" variant="bodyMd">
        {toYearText(days, from)}
      </Typography>
      {day && (
        <div className={styles.year}>
          <FocusTracker days={days} isYear outlinedDate={day.date} today={today} />
          <div className={styles.day}>
            <Button
              disabled={index === 0}
              icon="chevron-left"
              isIconOnly
              onClick={() => setIndex(index - 1)}
              variant="ghost"
            >
              {focusYearText.previous}
            </Button>
            <output className={styles.detail}>
              <Typography variant="labelMd">{toDayTitle(day.date, today)}</Typography>
              <span className={styles.amounts}>
                <PlanMark kind="actual" tone="focus">
                  {`Actual ${formatDuration(day.actualSeconds)}`}
                </PlanMark>
                <PlanMark kind="planned" tone="focus">
                  {`Planned ${formatDuration(day.plannedSeconds)}`}
                </PlanMark>
              </span>
            </output>
            <Button
              disabled={index === days.length - 1}
              icon="chevron-right"
              isIconOnly
              onClick={() => setIndex(index + 1)}
              variant="ghost"
            >
              {focusYearText.next}
            </Button>
          </div>
        </div>
      )}
    </section>
  )
}
