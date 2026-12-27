import { Typography } from '@atoms/Typography/Typography'

import { historySkeletonText } from './HistorySkeleton.consts'

import styles from './HistorySkeleton.module.scss'

export const HistorySkeleton = () => (
  <div aria-busy="true">
    <Typography as="p" tone="secondary" variant="bodyMd">
      {historySkeletonText.loading}
    </Typography>
    <div className={styles.block} />
  </div>
)
