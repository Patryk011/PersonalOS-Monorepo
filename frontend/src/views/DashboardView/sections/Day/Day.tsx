import { useDashboard } from '@hooks/useDashboard/useDashboard'

import { Button } from '@atoms/Button/Button'

import { DaySkeleton } from '@components/DaySkeleton/DaySkeleton'
import { FirstStep } from '@components/FirstStep/FirstStep'
import { LoadFailure } from '@components/LoadFailure/LoadFailure'
import { UnsavedToast } from '@components/UnsavedToast/UnsavedToast'

import { DaySummary } from '../DaySummary/DaySummary'
import { DayTimeline } from '../DayTimeline/DayTimeline'
import { NowCard } from '../NowCard/NowCard'
import { Priorities } from '../Priorities/Priorities'
import { firstStepText } from './Day.consts'

import styles from './Day.module.scss'

export const Day = () => {
  const { confirmPayment, dashboard, hasFailed, refresh, retry, skipPayment, togglePriority, unsaved } = useDashboard()

  if (hasFailed) {
    return <LoadFailure onRetry={retry} />
  }
  if (!dashboard) {
    return <DaySkeleton />
  }

  return (
    <div className={styles.day}>
      {dashboard.emptyState && (
        <FirstStep description={firstStepText.description} title={firstStepText.title}>
          <Button href="/planner" icon="plus">
            {firstStepText.action}
          </Button>
        </FirstStep>
      )}
      {dashboard.activeSession && (
        <NowCard
          clockOffset={dashboard.clockOffset}
          key={dashboard.activeSession.id}
          onChange={refresh}
          session={dashboard.activeSession}
          timezone={dashboard.timezone}
          upcoming={dashboard.upcoming}
        />
      )}
      <div className={styles.columns}>
        <DayTimeline items={dashboard.timeline} timezone={dashboard.timezone} />
        <div className={styles.side}>
          <Priorities onToggle={togglePriority} priorities={dashboard.priorities} />
          <DaySummary dashboard={dashboard} onConfirm={confirmPayment} onSkip={skipPayment} />
        </div>
      </div>
      {unsaved && <UnsavedToast onRetry={unsaved.retry} />}
    </div>
  )
}
