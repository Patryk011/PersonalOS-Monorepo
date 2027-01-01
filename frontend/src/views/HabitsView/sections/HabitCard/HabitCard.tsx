import { toNextMark } from '@hooks/api/habits/useHabits/useHabits.utils'

import { Button } from '@atoms/Button/Button'
import { Icon } from '@atoms/Icon/Icon'
import { Typography } from '@atoms/Typography/Typography'

import { dayStatusIcons, dayStatusText, sourceLooks } from './HabitCard.consts'
import type { IHabitCardProps } from './HabitCard.types'
import { toHabitText, toStreakText } from './HabitCard.utils'
import { dayMarkVariants } from './HabitCard.variants'

import styles from './HabitCard.module.scss'

export const HabitCard = ({ habit, onEdit, onMark, weekStartsOn }: IHabitCardProps) => {
  const { bestStreak, days, id, name, source } = habit
  const look = sourceLooks[source]

  return (
    <section aria-labelledby={`habit-${id}`} className={styles.habitCard}>
      <div className={styles.header}>
        <div>
          <div className={styles.name}>
            {look && <Icon name={look.icon} tone={look.tone} />}
            <Typography as="h2" id={`habit-${id}`} variant="headingSm">
              {name}
            </Typography>
          </div>
          <Typography as="p" tone="secondary" variant="bodySm">
            {toHabitText(habit, weekStartsOn)}
          </Typography>
        </div>
        <Button icon="ellipsis" isIconOnly isSmall onClick={onEdit} variant="ghost">
          {`Options for ${name}`}
        </Button>
      </div>
      <div className={styles.streak}>
        <Typography as="p" hasTabularNumbers variant="headingLg">
          {toStreakText(habit)}
        </Typography>
        {bestStreak > 0 && (
          <Typography as="p" hasTabularNumbers tone="secondary" variant="bodySm">
            {`Best: ${bestStreak}`}
          </Typography>
        )}
      </div>
      <ul className={styles.days}>
        {days.map((day) => {
          const { date, status } = day
          const localDate = new Date(`${date}T00:00`)
          const weekday = localDate.toLocaleDateString('en-GB', { weekday: 'long' })
          const icon = dayStatusIcons[status]
          const nextMark = toNextMark(habit, day)
          const content = (
            <>
              {icon && <Icon name={icon} size="sm" />}
              <span className={styles.hidden}>{`${weekday}, ${dayStatusText[status]}`}</span>
            </>
          )

          return (
            <li className={styles.day} key={date}>
              <Typography aria-hidden="true" tone="secondary" variant="labelSm">
                {localDate.toLocaleDateString('en-GB', { weekday: 'short' })}
              </Typography>
              {nextMark === undefined ? (
                <span className={dayMarkVariants({ status })}>{content}</span>
              ) : (
                <button className={dayMarkVariants({ status })} onClick={() => onMark(day, nextMark)} type="button">
                  {content}
                </button>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
