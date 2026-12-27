'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { toCountdown } from '@utils/toCountdown/toCountdown'

import { useNow } from '@hooks/useNow/useNow'
import { useSessionEnd } from '@hooks/useSessionEnd/useSessionEnd'

import { Icon } from '@atoms/Icon/Icon'
import { Typography } from '@atoms/Typography/Typography'

import { ownTimerPaths } from './RunningTimer.consts'
import { runningTimerMessages } from './RunningTimer.messages'
import type { IRunningTimerProps } from './RunningTimer.types'

import styles from './RunningTimer.module.scss'

export const RunningTimer = ({ messages }: IRunningTimerProps) => {
  const now = useNow()
  const pathname = usePathname()
  const sessionEnd = useSessionEnd()

  const { openTimer } = { ...runningTimerMessages, ...messages }
  const remainingSeconds = sessionEnd ? Math.ceil((sessionEnd.endsAt - now) / 1000) : 0

  if (!sessionEnd || remainingSeconds <= 0 || ownTimerPaths.includes(pathname)) {
    return null
  }

  return (
    <Link className={styles.runningTimer} href="/focus/pomodoro" title={openTimer}>
      <Icon name="timer" size="sm" tone={sessionEnd.kind === 'WORK' ? 'focus' : undefined} />
      <Typography as="time" hasTabularNumbers variant="timerSm">
        {toCountdown(remainingSeconds)}
      </Typography>
    </Link>
  )
}
