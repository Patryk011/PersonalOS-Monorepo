import { useState } from 'react'

import { toCountdown } from '@utils/toCountdown/toCountdown'
import { toMeditationStatus } from '@utils/toMeditationStatus/toMeditationStatus'

import type { TTimeOfDay } from '@hooks/useMeditation/useMeditation.types'
import { findEntry } from '@hooks/useMeditation/useMeditation.utils'

import { Button } from '@atoms/Button/Button'
import { Typography } from '@atoms/Typography/Typography'

import { Choices } from '@components/Choices/Choices'

import { readyTimerText, timeOptions } from './ReadyTimer.consts'
import type { IReadyTimerProps } from './ReadyTimer.types'

import styles from './ReadyTimer.module.scss'

export const ReadyTimer = ({ entries, nextTime, onStart, toPlannedSeconds }: IReadyTimerProps) => {
  const [chosenTime, setChosenTime] = useState<TTimeOfDay>()

  const timeOfDay = chosenTime ?? nextTime

  return (
    <section aria-label={readyTimerText.title} className={styles.readyTimer}>
      <Choices
        isSegmented
        legend={readyTimerText.timeOfDay}
        name="time-of-day"
        onChange={setChosenTime}
        options={timeOptions}
        value={timeOfDay}
      />
      <Typography as="time" hasTabularNumbers variant="timerLg">
        {toCountdown(toPlannedSeconds(timeOfDay))}
      </Typography>
      <Typography as="output" hasTabularNumbers tone="secondary" variant="bodyMd">
        {toMeditationStatus(findEntry(entries, timeOfDay))}
      </Typography>
      <Button className={styles.start} icon="play" onClick={() => onStart(timeOfDay)}>
        {readyTimerText.start}
      </Button>
    </section>
  )
}
