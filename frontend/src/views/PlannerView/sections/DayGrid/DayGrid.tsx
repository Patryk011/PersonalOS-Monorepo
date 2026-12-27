import { type DragEvent, useState } from 'react'

import { findHours } from '@utils/findHours/findHours'
import { placeItems } from '@utils/placeItems/placeItems'
import { toGridLength } from '@utils/toGridLength/toGridLength'
import { toMinutes } from '@utils/toMinutes/toMinutes'
import { toTime } from '@utils/toTime/toTime'

import { Typography } from '@atoms/Typography/Typography'

import { HourScale } from '@components/HourScale/HourScale'

import { dayGridText, shortestBlockMinutes } from './DayGrid.consts'
import type { IDayGridProps } from './DayGrid.types'
import { toDropMinute } from './DayGrid.utils'
import { DropPreview } from './DropPreview/DropPreview'
import { PlannedItem } from './PlannedItem/PlannedItem'

import styles from './DayGrid.module.scss'

export const DayGrid = ({ draggedTask, isToday, items, now, onDropTask, onItemAction }: IDayGridProps) => {
  const [dropMinute, setDropMinute] = useState<number>()

  const placedItems = placeItems(items, shortestBlockMinutes)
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
      <HourScale hours={hours} />
      <ol className={styles.lane}>
        {placedItems.map((placed) => (
          <PlannedItem
            firstMinute={firstMinute}
            isToday={isToday}
            key={placed.item.id}
            onAction={onItemAction}
            placed={placed}
          />
        ))}
      </ol>
      {draggedTask && dropMinute !== undefined && (
        <DropPreview startMinute={dropMinute} task={draggedTask} top={toGridLength(dropMinute - firstMinute)} />
      )}
      {isNowShown && (
        <div className={styles.now} style={{ top: toGridLength(nowMinute) }}>
          <Typography as="time" className={styles.nowText} hasTabularNumbers variant="labelSm">
            <span className={styles.nowLabel}>{dayGridText.now} </span>
            {now}
          </Typography>
        </div>
      )}
    </section>
  )
}
