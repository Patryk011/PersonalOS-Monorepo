import Link from 'next/link'

import { findHours } from '@utils/findHours/findHours'
import { placeItems } from '@utils/placeItems/placeItems'
import { toGridLength } from '@utils/toGridLength/toGridLength'
import { toMinutes } from '@utils/toMinutes/toMinutes'

import { useSettings } from '@hooks/api/me/useSettings/useSettings'
import { useClock } from '@hooks/useClock/useClock'

import { PlanMark } from '@atoms/PlanMark/PlanMark'
import { Typography } from '@atoms/Typography/Typography'

import { HourScale } from '@molecules/HourScale/HourScale'
import { PlanBlock } from '@molecules/PlanBlock/PlanBlock'

import { toPaymentKind } from '../../CalendarView.utils'
import { shortestBlockMinutes, weekGridText } from './WeekGrid.consts'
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
      {placedDays.map(({ date, day, isToday, payments, placedItems }) => (
        <section aria-labelledby={`day-${date}`} className={styles.day} key={date}>
          <div className={styles.heading}>
            <Typography as="h3" hasTabularNumbers id={`day-${date}`} variant="labelMd">
              <Link
                aria-current={isToday ? 'date' : undefined}
                className={dayLinkVariants({ isToday })}
                href={`/planner?date=${date}`}
              >
                {day.toLocaleDateString('en-GB', { day: 'numeric', weekday: 'short' })}
              </Link>
            </Typography>
            {payments.length > 0 && (
              <ul aria-label={weekGridText.payments}>
                {payments.map((payment) => (
                  <li className={styles.payment} key={payment.id}>
                    <PlanMark kind={toPaymentKind(payment)} tone="finance">
                      <span className={styles.hidden}>{weekGridText[toPaymentKind(payment)]} </span>
                      {payment.title}
                    </PlanMark>
                  </li>
                ))}
              </ul>
            )}
          </div>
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
