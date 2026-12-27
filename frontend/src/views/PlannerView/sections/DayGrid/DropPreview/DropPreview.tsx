import { toGridLength } from '@utils/toGridLength/toGridLength'
import { toTime } from '@utils/toTime/toTime'

import { defaultItemSeconds } from '@hooks/api/planItems/usePlanner/usePlanner.consts'

import { Typography } from '@atoms/Typography/Typography'

import { shortestBlockMinutes } from '../DayGrid.consts'
import type { IDropPreviewProps } from './DropPreview.types'

import styles from './DropPreview.module.scss'

export const DropPreview = ({ startMinute, task, top }: IDropPreviewProps) => {
  const minutes = (task.estimatedSeconds ?? defaultItemSeconds) / 60

  return (
    <div className={styles.dropPreview} style={{ height: toGridLength(Math.max(minutes, shortestBlockMinutes)), top }}>
      <Typography as="p" className={styles.text} variant="labelSm">
        {task.title}
        <span className={styles.time}>
          {toTime(startMinute)}–{toTime(startMinute + minutes)}
        </span>
      </Typography>
    </div>
  )
}
