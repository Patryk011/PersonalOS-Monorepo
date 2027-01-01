import { formatDuration } from '@utils/formatDuration/formatDuration'
import { toCountdown } from '@utils/toCountdown/toCountdown'

import { useActiveSession } from '@hooks/useActiveSession/useActiveSession'

import { Button } from '@atoms/Button/Button'
import { Icon } from '@atoms/Icon/Icon'
import { PlanBar } from '@atoms/PlanBar/PlanBar'
import { PlanMark } from '@atoms/PlanMark/PlanMark'
import { Typography } from '@atoms/Typography/Typography'

import { UnsavedToast } from '@molecules/UnsavedToast/UnsavedToast'

import { EndSession } from '@organisms/EndSession/EndSession'

import { nowCardText } from './NowCard.consts'
import type { INowCardProps } from './NowCard.types'
import { toNow, toPlanText, toTimeNote } from './NowCard.utils'

import styles from './NowCard.module.scss'

export const NowCard = ({ clockOffset, session, timezone, upcoming }: INowCardProps) => {
  const { discardSession, elapsedSeconds, endsAt, endSession, pause, remainingSeconds, resume, unsaved } =
    useActiveSession(session, clockOffset)

  const { pausedAt, plannedSeconds } = session
  const { icon, status, title, tone } = toNow(session)

  return (
    <section aria-label={nowCardText.label} className={styles.nowCard}>
      <div className={styles.session}>
        <div>
          <div className={styles.status}>
            <Icon name={icon} size="sm" tone={tone} />
            <Typography hasTabularNumbers tone="secondary" variant="bodyMd">
              {status}
            </Typography>
          </div>
          <Typography as="h2" className={styles.title} variant="headingLg">
            {title}
          </Typography>
        </div>
        <div className={styles.controls}>
          <div className={styles.time}>
            <Typography as="time" hasTabularNumbers variant="timerLg">
              {toCountdown(remainingSeconds)}
            </Typography>
            <Typography hasTabularNumbers tone="secondary" variant="bodyMd">
              {toTimeNote(pausedAt, endsAt, timezone)}
            </Typography>
          </div>
          <div className={styles.actions}>
            {session.kind === 'MEDITATION' ? (
              <Button className={styles.action} href="/meditation/session">
                {nowCardText.open}
              </Button>
            ) : (
              <>
                <Button
                  className={styles.action}
                  icon={pausedAt ? 'play' : 'pause'}
                  onClick={pausedAt ? resume : pause}
                >
                  {pausedAt ? nowCardText.resume : nowCardText.pause}
                </Button>
                {session.kind === 'FOCUS_WORK' ? (
                  <EndSession
                    className={styles.action}
                    elapsedSeconds={elapsedSeconds}
                    onDiscard={discardSession}
                    onSave={endSession}
                    plannedSeconds={plannedSeconds}
                  />
                ) : (
                  <Button className={styles.action} icon="square" onClick={endSession} variant="secondary">
                    {nowCardText.end}
                  </Button>
                )}
              </>
            )}
          </div>
        </div>
        <div>
          <PlanBar actualPercent={(elapsedSeconds / plannedSeconds) * 100} tone={tone} />
          <div className={styles.marks}>
            <PlanMark kind="actual" tone={tone}>
              Actual {formatDuration(elapsedSeconds)}
            </PlanMark>
            <PlanMark kind="planned" tone={tone}>
              Planned {formatDuration(plannedSeconds)}
            </PlanMark>
          </div>
        </div>
      </div>
      {upcoming.length > 0 && (
        <div className={styles.next}>
          <Typography as="h3" variant="headingSm">
            {nowCardText.next}
          </Typography>
          <ul className={styles.items}>
            {upcoming.map((item) => (
              <li className={styles.item} key={item.id}>
                <Typography hasTabularNumbers tone="secondary" variant="bodyMd">
                  {item.startTime}
                </Typography>
                <div>
                  <Typography as="p" variant="labelMd">
                    {item.title}
                  </Typography>
                  <Typography as="p" hasTabularNumbers tone="secondary" variant="bodySm">
                    {toPlanText(item)}
                  </Typography>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
      {unsaved && <UnsavedToast onRetry={unsaved.retry} />}
    </section>
  )
}
