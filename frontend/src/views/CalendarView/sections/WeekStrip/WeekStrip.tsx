import Link from 'next/link'

import { PlanMark } from '@atoms/PlanMark/PlanMark'
import { Typography } from '@atoms/Typography/Typography'

import { toCalendarHref } from '../../CalendarView.utils'
import { weekStripText } from './WeekStrip.consts'
import type { IWeekStripProps } from './WeekStrip.types'
import { findDayKind } from './WeekStrip.utils'

import styles from './WeekStrip.module.scss'

export const WeekStrip = ({ days, selectedDay }: IWeekStripProps) => (
  <nav aria-label={weekStripText.title} className={styles.weekStrip}>
    {days.map(({ date, day, items, payments }) => (
      <Link
        aria-current={day.getTime() === selectedDay.getTime() ? 'date' : undefined}
        className={styles.day}
        href={toCalendarHref(day)}
        key={date}
      >
        <Typography variant="bodySm">{day.toLocaleDateString('en-GB', { weekday: 'short' })}</Typography>
        <Typography hasTabularNumbers variant="labelMd">
          {day.getDate()}
        </Typography>
        <span className={styles.mark}>
          {items.length + payments.length > 0 && <PlanMark kind={findDayKind({ items, payments })} />}
        </span>
      </Link>
    ))}
  </nav>
)
