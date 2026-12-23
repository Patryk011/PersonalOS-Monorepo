import { DaySummary } from './sections/DaySummary/DaySummary'
import { DayTimeline } from './sections/DayTimeline/DayTimeline'
import { FirstStep } from './sections/FirstStep/FirstStep'
import { Priorities } from './sections/Priorities/Priorities'

import styles from './DashboardView.module.scss'

export const DashboardView = () => (
  <div className={styles.dashboard}>
    <FirstStep />
    <div className={styles.columns}>
      <DayTimeline />
      <div className={styles.side}>
        <Priorities />
        <DaySummary />
      </div>
    </div>
  </div>
)
