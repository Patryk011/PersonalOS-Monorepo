import { toMinutes } from '@utils/toMinutes/toMinutes'

import { Typography } from '@ui/Typography/Typography'

import { dayGridText } from './DayGrid.consts'
import type { IDayGridProps } from './DayGrid.types'
import { findHours, placeItems, toBlockStyle, toHourText, toRem } from './DayGrid.utils'
import { PlanBlock } from './PlanBlock/PlanBlock'

import styles from './DayGrid.module.scss'

export const DayGrid = ({ isToday, items, now, onItemAction }: IDayGridProps) => {
  const placedItems = placeItems(items)
  const hours = findHours(placedItems)
  const firstMinute = (hours[0] ?? 0) * 60
  const nowMinute = toMinutes(now) - firstMinute
  const isNowShown = isToday && nowMinute >= 0 && nowMinute < hours.length * 60

  return (
    <section aria-label={dayGridText.title} className={styles.dayGrid}>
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
