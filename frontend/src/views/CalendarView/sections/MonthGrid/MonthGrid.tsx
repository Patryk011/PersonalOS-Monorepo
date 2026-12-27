import Link from 'next/link'

import { PlanMark } from '@atoms/PlanMark/PlanMark'
import { Typography } from '@atoms/Typography/Typography'

import type { IMonthGridProps } from './MonthGrid.types'
import { toDayMarks } from './MonthGrid.utils'
import { dayVariants } from './MonthGrid.variants'

import styles from './MonthGrid.module.scss'

export const MonthGrid = ({ days, month }: IMonthGridProps) => (
  <div className={styles.monthGrid}>
    <div aria-hidden="true" className={styles.columns}>
      {days.slice(0, 7).map(({ date, day }) => (
        <Typography className={styles.weekday} key={date} tone="secondary" variant="labelSm">
          {day.toLocaleDateString('en-GB', { weekday: 'short' })}
        </Typography>
      ))}
    </div>
    <ol className={styles.columns}>
      {days.map(({ date, day, isToday, items, payments }) => {
        const { marks, moreCount } = toDayMarks({ items, payments })

        return (
          <li className={dayVariants({ isOutside: day.getMonth() !== month, isToday })} key={date}>
            <Link aria-current={isToday ? 'date' : undefined} className={styles.link} href={`/planner?date=${date}`}>
              <Typography className={styles.number} hasTabularNumbers variant="labelMd">
                <span className={styles.hidden}>{day.toLocaleDateString('en-GB', { weekday: 'long' })} </span>
                {day.getDate()}
                <span className={styles.hidden}> {day.toLocaleDateString('en-GB', { month: 'long' })}</span>
              </Typography>
            </Link>
            {marks.length > 0 && (
              <ul className={styles.marks}>
                {marks.map(({ hiddenLabel, id, kind, text, tone }) => (
                  <li className={styles.mark} key={id}>
                    <PlanMark kind={kind} tone={tone}>
                      <span className={styles.hidden}>{hiddenLabel} </span>
                      {text}
                    </PlanMark>
                  </li>
                ))}
                {moreCount > 0 && (
                  <li>
                    <Typography tone="secondary" variant="labelSm">
                      {`+${moreCount}`}
                      <span className={styles.more}> more</span>
                    </Typography>
                  </li>
                )}
              </ul>
            )}
          </li>
        )
      })}
    </ol>
  </div>
)
