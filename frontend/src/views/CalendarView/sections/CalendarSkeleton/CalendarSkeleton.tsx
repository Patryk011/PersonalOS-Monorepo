import { Typography } from '@atoms/Typography/Typography'

import { calendarSkeletonText } from './CalendarSkeleton.consts'

import styles from './CalendarSkeleton.module.scss'

export const CalendarSkeleton = () => (
  <div aria-busy="true">
    <Typography as="p" tone="secondary" variant="bodyMd">
      {calendarSkeletonText.loading}
    </Typography>
    <div className={styles.block} />
  </div>
)
