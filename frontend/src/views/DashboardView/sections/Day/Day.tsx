import { useDashboard } from '@hooks/useDashboard/useDashboard'

import { DaySkeleton } from '@components/DaySkeleton/DaySkeleton'
import { LoadFailure } from '@components/LoadFailure/LoadFailure'
import { UnsavedToast } from '@components/UnsavedToast/UnsavedToast'

import { DaySummary } from '../DaySummary/DaySummary'
import { DayTimeline } from '../DayTimeline/DayTimeline'
import { FirstStep } from '../FirstStep/FirstStep'
import { Priorities } from '../Priorities/Priorities'

import styles from './Day.module.scss'

export const Day = () => {
  const { dashboard, hasFailed, retry, togglePriority, unsaved } = useDashboard()

  if (hasFailed) {
    return <LoadFailure onRetry={retry} />
  }
  if (!dashboard) {
    return <DaySkeleton />
  }

  return (
    <div className={styles.day}>
      {dashboard.emptyState && <FirstStep />}
      <div className={styles.columns}>
        <DayTimeline items={dashboard.timeline} timezone={dashboard.timezone} />
        <div className={styles.side}>
          <Priorities onToggle={togglePriority} priorities={dashboard.priorities} />
          <DaySummary dashboard={dashboard} />
        </div>
      </div>
      {unsaved && <UnsavedToast onRetry={unsaved.retry} />}
    </div>
  )
}
