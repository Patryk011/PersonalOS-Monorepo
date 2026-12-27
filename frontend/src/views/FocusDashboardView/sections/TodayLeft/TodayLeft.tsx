import { formatDuration } from '@utils/formatDuration/formatDuration'

import { PlanBar } from '@atoms/PlanBar/PlanBar'
import { PlanMark } from '@atoms/PlanMark/PlanMark'
import { Typography } from '@atoms/Typography/Typography'

import { todayLeftText } from './TodayLeft.consts'
import type { ITodayLeftProps } from './TodayLeft.types'

import styles from './TodayLeft.module.scss'

export const TodayLeft = ({ progress: { todayActualSeconds, todayPlannedSeconds } }: ITodayLeftProps) => (
  <section aria-labelledby="today-left-title" className={styles.todayLeft}>
    <Typography as="h2" id="today-left-title" tone="secondary" variant="bodyMd">
      {todayPlannedSeconds > 0 ? todayLeftText.left : todayLeftText.unplanned}
    </Typography>
    <Typography as="p" className={styles.time} hasTabularNumbers variant="timerMd">
      {formatDuration(
        todayPlannedSeconds > 0 ? Math.max(todayPlannedSeconds - todayActualSeconds, 0) : todayActualSeconds,
      )}
    </Typography>
    <PlanBar actualPercent={(todayActualSeconds / (todayPlannedSeconds || 1)) * 100} tone="focus" />
    <div className={styles.marks}>
      <PlanMark kind="actual" tone="focus">
        Actual {formatDuration(todayActualSeconds)}
      </PlanMark>
      <PlanMark kind="planned" tone="focus">
        Planned {formatDuration(todayPlannedSeconds)}
      </PlanMark>
    </div>
  </section>
)
