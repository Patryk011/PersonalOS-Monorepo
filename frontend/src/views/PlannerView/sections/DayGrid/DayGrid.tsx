import { toMinutes } from '@utils/toMinutes/toMinutes'

import { useClock } from '@hooks/useClock/useClock'
import { useSettings } from '@hooks/useSettings/useSettings'

import { Typography } from '@ui/Typography/Typography'

import { dayGridText } from './DayGrid.consts'
import type { IDayGridProps } from './DayGrid.types'
import { findHours, placeItems, toBlockStyle, toHourText, toRem } from './DayGrid.utils'
import { PlanBlock } from './PlanBlock/PlanBlock'

import styles from './DayGrid.module.scss'

export const DayGrid = ({ isToday, items }: IDayGridProps) => {
  const { settings } = useSettings()
  const now = useClock(settings?.timezone)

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
          <PlanBlock item={placed.item} key={placed.item.id} style={toBlockStyle(placed, firstMinute)} />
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
