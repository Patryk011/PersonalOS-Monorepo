import Link from 'next/link'

import { findHours } from '@utils/findHours/findHours'
import { placeItems } from '@utils/placeItems/placeItems'
import { toGridLength } from '@utils/toGridLength/toGridLength'
import { toMinutes } from '@utils/toMinutes/toMinutes'

import { useClock } from '@hooks/useClock/useClock'
import { useSettings } from '@hooks/useSettings/useSettings'

import { Typography } from '@ui/Typography/Typography'

import { HourScale } from '@components/HourScale/HourScale'
import { PlanBlock } from '@components/PlanBlock/PlanBlock'

import { shortestBlockMinutes } from './WeekGrid.consts'
import type { IWeekGridProps } from './WeekGrid.types'
import { dayLinkVariants } from './WeekGrid.variants'

import styles from './WeekGrid.module.scss'

export const WeekGrid = ({ days }: IWeekGridProps) => {
  const now = useClock(useSettings().settings?.timezone)

  const placedDays = days.map((day) => ({ ...day, placedItems: placeItems(day.items, shortestBlockMinutes) }))
  const hours = findHours(placedDays.flatMap(({ placedItems }) => placedItems))
  const firstMinute = (hours[0] ?? 0) * 60
  const nowMinute = toMinutes(now) - firstMinute
  const isNowShown = nowMinute >= 0 && nowMinute < hours.length * 60

  return (
    <div className={styles.weekGrid}>
      <div className={styles.scale}>
        <HourScale hours={hours} />
      </div>
      {placedDays.map(({ date, day, isToday, placedItems }) => (
        <section aria-labelledby={`day-${date}`} key={date}>
          <Typography as="h3" className={styles.heading} hasTabularNumbers id={`day-${date}`} variant="labelMd">
            <Link
              aria-current={isToday ? 'date' : undefined}
              className={dayLinkVariants({ isToday })}
              href={`/planner?date=${date}`}
            >
              {day.toLocaleDateString('en-GB', { day: 'numeric', weekday: 'short' })}
            </Link>
          </Typography>
          <div className={styles.lane} style={{ height: toGridLength(hours.length * 60) }}>
            <ol>
              {placedItems.map((placed) => (
                <PlanBlock firstMinute={firstMinute} key={placed.item.id} placed={placed} />
              ))}
            </ol>
            {isToday && isNowShown && <div className={styles.now} style={{ top: toGridLength(nowMinute) }} />}
          </div>
        </section>
      ))}
    </div>
  )
}
