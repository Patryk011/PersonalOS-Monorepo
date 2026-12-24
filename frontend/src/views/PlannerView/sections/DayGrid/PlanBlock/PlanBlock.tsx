import { cx } from 'class-variance-authority'

import { toneByType } from '@utils/toneByType/toneByType'

import { Typography } from '@ui/Typography/Typography'

import type { IPlanBlockProps } from './PlanBlock.types'
import { toActualPercent, toProgressText } from './PlanBlock.utils'
import { planBlockVariants } from './PlanBlock.variants'

import styles from './PlanBlock.module.scss'

export const PlanBlock = ({ item, style }: IPlanBlockProps) => (
  <li className={planBlockVariants({ status: item.status, tone: toneByType[item.type] })} style={style}>
    {item.status === 'RUNNING' && (
      <div aria-hidden="true" className={styles.actual} style={{ height: `${toActualPercent(item)}%` }} />
    )}
    <div className={styles.content}>
      <div className={styles.text}>
        <Typography as="p" className={styles.line} variant="labelSm">
          {item.title}
        </Typography>
        <Typography as="p" className={cx(styles.line, styles.progress)} hasTabularNumbers variant="labelSm">
          <span className={styles.time}>
            {item.startTime}–{item.endTime},{' '}
          </span>
          {toProgressText(item)}
        </Typography>
      </div>
    </div>
  </li>
)
