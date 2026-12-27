import { cx } from 'class-variance-authority'

import { Typography } from '@atoms/Typography/Typography'

import { daySkeletonMessages } from './DaySkeleton.messages'
import type { IDaySkeletonMessages } from './DaySkeleton.types'

import styles from './DaySkeleton.module.scss'

export const DaySkeleton = ({ messages }: IDaySkeletonMessages) => {
  const { loading } = { ...daySkeletonMessages, ...messages }

  return (
    <div aria-busy="true">
      <Typography as="p" tone="secondary" variant="bodyMd">
        {loading}
      </Typography>
      <div className={cx(styles.block, styles.hero)} />
      <div className={styles.columns}>
        <div className={styles.column}>
          <div className={styles.block} />
          <div className={styles.block} />
          <div className={cx(styles.block, styles.tall)} />
          <div className={styles.block} />
          <div className={styles.block} />
        </div>
        <div className={styles.column}>
          <div className={styles.block} />
          <div className={styles.block} />
          <div className={styles.block} />
        </div>
      </div>
    </div>
  )
}
