import { formatDuration } from '@utils/formatDuration/formatDuration'
import { toneByType } from '@utils/toneByType/toneByType'

import { Icon } from '@atoms/Icon/Icon'
import { PlanBar } from '@atoms/PlanBar/PlanBar'
import { Typography } from '@atoms/Typography/Typography'

import { shortItemSeconds, timelineItemText } from './TimelineItem.consts'
import type { ITimelineItemProps } from './TimelineItem.types'
import { toActualPercent, toProgressText } from './TimelineItem.utils'
import { timelineItemVariants } from './TimelineItem.variants'

import styles from './TimelineItem.module.scss'

export const TimelineItem = ({ isCollapsed, item, moment, now }: ITimelineItemProps) => {
  const isNow = moment === 'now'
  const isShort = item.plannedSeconds < shortItemSeconds && !item.detail

  const itemSize = isShort ? 'short' : 'regular'

  return (
    <li
      className={timelineItemVariants({
        isCollapsed: isCollapsed && moment === 'earlier',
        size: isNow ? 'now' : itemSize,
      })}
    >
      <Typography as="time" className={styles.time} hasTabularNumbers tone="secondary" variant="labelMd">
        {item.startTime}
      </Typography>
      <PlanBar
        actualPercent={toActualPercent(item)}
        direction="vertical"
        isSkipped={item.status === 'SKIPPED'}
        tone={toneByType[item.type]}
      />
      <div className={styles.text}>
        <Typography
          as="p"
          className={styles.title}
          tone={item.status === 'SKIPPED' ? 'secondary' : undefined}
          variant="labelMd"
        >
          {item.title}
        </Typography>
        {(isNow || !isShort) && (
          <Typography as="p" className={styles.details} tone="secondary" variant="bodySm">
            {item.detail ?? `${timelineItemText.until} ${item.endTime}`}
          </Typography>
        )}
      </div>
      <div className={styles.progress}>
        <Typography as="p" hasTabularNumbers tone="secondary" variant="bodyMd">
          {item.status === 'DONE' && <Icon className={styles.done} name="check" size="sm" />}
          {toProgressText(item)}
        </Typography>
        {isNow && item.actualSeconds !== null && (
          <Typography as="p" className={styles.planned} hasTabularNumbers tone="secondary" variant="bodyMd">
            {timelineItemText.planned} {formatDuration(item.plannedSeconds)}
          </Typography>
        )}
      </div>
      {isNow && (
        <div className={styles.nowLine}>
          <Typography as="time" className={styles.nowTime} hasTabularNumbers variant="labelMd">
            <span className={styles.nowLabel}>{timelineItemText.now} </span>
            {now}
          </Typography>
        </div>
      )}
    </li>
  )
}
