import { Button } from '@atoms/Button/Button'

import { dayBarText } from './DayBar.consts'
import type { IDayBarProps } from './DayBar.types'
import { toDayHref } from './DayBar.utils'

import styles from './DayBar.module.scss'

export const DayBar = ({ children, day }: IDayBarProps) => (
  <div className={styles.dayBar}>
    <div className={styles.group}>
      <Button href={toDayHref(day, -1)} icon="chevron-left" isIconOnly variant="secondary">
        {dayBarText.previous}
      </Button>
      <Button href="/planner" variant="secondary">
        {dayBarText.today}
      </Button>
      <Button href={toDayHref(day, 1)} icon="chevron-right" isIconOnly variant="secondary">
        {dayBarText.next}
      </Button>
    </div>
    <div className={styles.group}>{children}</div>
  </div>
)
