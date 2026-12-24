import { type DragEvent, useState } from 'react'

import { toMinutes } from '@utils/toMinutes/toMinutes'
import { toTime } from '@utils/toTime/toTime'

import { Typography } from '@ui/Typography/Typography'

import { dayGridText } from './DayGrid.consts'
import type { IDayGridProps } from './DayGrid.types'
import { findHours, placeItems, toBlockStyle, toDropMinute, toHourText, toRem } from './DayGrid.utils'
import { DropPreview } from './DropPreview/DropPreview'
import { PlanBlock } from './PlanBlock/PlanBlock'

import styles from './DayGrid.module.scss'

export const DayGrid = ({ draggedTask, isToday, items, now, onDropTask, onItemAction }: IDayGridProps) => {
  const [dropMinute, setDropMinute] = useState<number>()

  const placedItems = placeItems(items)
  const hours = findHours(placedItems)
  const firstMinute = (hours[0] ?? 0) * 60
  const nowMinute = toMinutes(now) - firstMinute
  const isNowShown = isToday && nowMinute >= 0 && nowMinute < hours.length * 60

  const handleDragOver = (event: DragEvent<HTMLElement>) => {
    if (!draggedTask) {
      return
    }
    event.preventDefault()
    const minute = toDropMinute(event.clientY, event.currentTarget.getBoundingClientRect(), hours.length)
    setDropMinute(firstMinute + minute)
  }

  const handleDragLeave = (event: DragEvent<HTMLElement>) => {
    if (!(event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget))) {
      setDropMinute(undefined)
    }
  }

  const handleDrop = (event: DragEvent<HTMLElement>) => {
    event.preventDefault()
    setDropMinute(undefined)
    if (draggedTask && dropMinute !== undefined) {
      onDropTask(draggedTask, toTime(dropMinute))
    }
  }

  return (
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- dragging is a shortcut for Schedule, which works from the keyboard
    <section
      aria-label={dayGridText.title}
      className={styles.dayGrid}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <div aria-hidden="true">
        {hours.map((hour) => (
          <div className={styles.hour} key={hour}>
            <Typography className={styles.hourText} hasTabularNumbers tone="secondary" variant="labelSm">
              {toHourText(hour)}
            </Typography>
          </div>
        ))}
      </div>
      <ol className={styles.lane}>
        {placedItems.map((placed) => (
          <PlanBlock
            isToday={isToday}
            item={placed.item}
            key={placed.item.id}
            onAction={onItemAction}
            style={toBlockStyle(placed, firstMinute)}
          />
        ))}
      </ol>
      {draggedTask && dropMinute !== undefined && (
        <DropPreview startMinute={dropMinute} task={draggedTask} top={toRem(dropMinute - firstMinute)} />
      )}
      {isNowShown && (
        <div className={styles.now} style={{ top: toRem(nowMinute) }}>
          <Typography as="time" className={styles.nowText} hasTabularNumbers variant="labelSm">
            <span className={styles.nowLabel}>{dayGridText.now} </span>
            {now}
          </Typography>
        </div>
      )}
    </section>
  )
}
