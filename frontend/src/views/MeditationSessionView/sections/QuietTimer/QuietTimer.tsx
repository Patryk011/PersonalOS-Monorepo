import { toCountdown } from '@utils/toCountdown/toCountdown'

import { Button } from '@atoms/Button/Button'
import { Typography } from '@atoms/Typography/Typography'

import { quietTimerText } from './QuietTimer.consts'
import type { IQuietTimerProps } from './QuietTimer.types'

import styles from './QuietTimer.module.scss'

export const QuietTimer = ({ onEnd, onPause, onResume, timer }: IQuietTimerProps) => {
  const { isPaused, remainingSeconds, timeOfDay } = timer

  return (
    <div className={styles.quietTimer} data-quiet>
      <Typography as="h1" className={styles.title} variant="headingLg">
        {quietTimerText[timeOfDay]}
      </Typography>
      <Typography as="time" hasTabularNumbers variant="timerLg">
        {toCountdown(remainingSeconds)}
      </Typography>
      <Typography as="output" className={styles.note} tone="secondary" variant="bodyMd">
        {isPaused && quietTimerText.paused}
      </Typography>
      <div className={styles.actions}>
        {isPaused ? (
          <Button className={styles.action} icon="play" key="resume" onClick={onResume}>
            {quietTimerText.resume}
          </Button>
        ) : (
          <Button className={styles.action} icon="pause" key="pause" onClick={onPause} variant="secondary">
            {quietTimerText.pause}
          </Button>
        )}
        <Button className={styles.action} icon="square" onClick={onEnd} variant="ghost">
          {quietTimerText.end}
        </Button>
      </div>
    </div>
  )
}
