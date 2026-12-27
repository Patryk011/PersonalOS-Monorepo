import { cx } from 'class-variance-authority'

import { Typography } from '@atoms/Typography/Typography'

import { plannerSkeletonText } from './PlannerSkeleton.consts'

import styles from './PlannerSkeleton.module.scss'

export const PlannerSkeleton = () => (
  <div aria-busy="true" className={styles.plannerSkeleton}>
    <div className={styles.column}>
      <Typography as="p" className={styles.loading} tone="secondary" variant="bodyMd">
        {plannerSkeletonText.loading}
      </Typography>
      <div className={styles.block} />
      <div className={cx(styles.block, styles.tall)} />
      <div className={styles.block} />
      <div className={cx(styles.block, styles.tall)} />
      <div className={styles.block} />
    </div>
    <div className={styles.column}>
      <div className={styles.block} />
      <div className={styles.block} />
      <div className={styles.block} />
      <div className={styles.block} />
    </div>
  </div>
)
