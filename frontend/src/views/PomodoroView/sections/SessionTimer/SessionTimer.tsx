import { formatDuration } from '@utils/formatDuration/formatDuration'
import { toCountdown } from '@utils/toCountdown/toCountdown'

import { useSettings } from '@hooks/api/me/useSettings/useSettings'

import { Button } from '@atoms/Button/Button'
import { PlanBar } from '@atoms/PlanBar/PlanBar'
import { PlanMark } from '@atoms/PlanMark/PlanMark'
import { Typography } from '@atoms/Typography/Typography'

import { EndSession } from '@organisms/EndSession/EndSession'

import { buttonsByStage, sessionTimerText } from './SessionTimer.consts'
import type { ISessionTimerProps } from './SessionTimer.types'
import { toNote, toStatusText, toTicks } from './SessionTimer.utils'

import styles from './SessionTimer.module.scss'

export const SessionTimer = ({ actions, timer }: ISessionTimerProps) => {
  const { settings } = useSettings()

  const { elapsedSeconds, plannedSeconds, remainingSeconds, stage } = timer
  const tone = stage === 'break' ? undefined : 'focus'

  return (
    <section aria-label={sessionTimerText.title} className={styles.sessionTimer}>
      <div className={styles.time}>
        <Typography as="output" tone="secondary" variant="bodyMd">
          {toStatusText(timer)}
        </Typography>
        <Typography as="time" hasTabularNumbers variant="timerLg">
          {toCountdown(stage === 'complete' ? elapsedSeconds : remainingSeconds)}
        </Typography>
        <Typography as="p" hasTabularNumbers tone="secondary" variant="bodyMd">
          {toNote(timer, settings?.timezone)}
        </Typography>
      </div>
      <div className={styles.gauge}>
        <div className={styles.row}>
          <PlanMark kind="actual" tone={tone}>
            Actual {formatDuration(elapsedSeconds)}
          </PlanMark>
          <PlanMark kind="planned" tone={tone}>
            Planned {formatDuration(plannedSeconds)}
          </PlanMark>
        </div>
        <PlanBar actualPercent={(elapsedSeconds / plannedSeconds) * 100} size="lg" tone={tone} />
        <div aria-hidden="true" className={styles.row}>
          {toTicks(plannedSeconds).map((minute) => (
            <Typography hasTabularNumbers key={minute} tone="secondary" variant="bodySm">
              {minute}
            </Typography>
          ))}
        </div>
      </div>
      <div className={styles.actions}>
        {buttonsByStage[stage].map(({ action, icon, label, variant }) => (
          <Button className={styles.action} icon={icon} key={action} onClick={actions[action]} variant={variant}>
            {label}
          </Button>
        ))}
        {(stage === 'paused' || stage === 'running') && (
          <EndSession
            className={styles.action}
            elapsedSeconds={elapsedSeconds}
            onDiscard={actions.discardSession}
            onSave={actions.endSession}
            plannedSeconds={plannedSeconds}
          />
        )}
      </div>
    </section>
  )
}
