import { PlanMark } from '@atoms/PlanMark/PlanMark'
import { Typography } from '@atoms/Typography/Typography'

import type { ITrainingRowProps } from './TrainingRow.types'

import styles from './TrainingRow.module.scss'

export const TrainingRow = ({ day, detail, isToday, kind, title }: ITrainingRowProps) => (
  <li aria-current={isToday ? 'date' : undefined} className={styles.trainingRow}>
    <Typography hasTabularNumbers tone={isToday ? undefined : 'secondary'} variant={isToday ? 'labelMd' : 'bodyMd'}>
      {day}
    </Typography>
    {kind && <PlanMark kind={kind} tone="fitness" />}
    <Typography className={styles.title} tone={kind ? undefined : 'secondary'} variant={kind ? 'labelMd' : 'bodyMd'}>
      {title}
    </Typography>
    {detail && (
      <Typography className={styles.detail} hasTabularNumbers tone="secondary" variant="bodySm">
        {detail}
      </Typography>
    )}
  </li>
)
