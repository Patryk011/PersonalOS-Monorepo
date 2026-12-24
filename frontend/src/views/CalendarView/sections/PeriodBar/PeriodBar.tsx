import { Button } from '@ui/Button/Button'
import { Typography } from '@ui/Typography/Typography'

import { toCalendarHref } from '../../CalendarView.utils'
import type { IPeriodBarProps } from './PeriodBar.types'

import styles from './PeriodBar.module.scss'

export const PeriodBar = ({ next, nextLabel, previous, previousLabel, title }: IPeriodBarProps) => (
  <div className={styles.periodBar}>
    <Button href={toCalendarHref(previous)} icon="chevron-left" isIconOnly variant="ghost">
      {previousLabel}
    </Button>
    <Typography as="h2" variant="headingMd">
      {title}
    </Typography>
    <Button href={toCalendarHref(next)} icon="chevron-right" isIconOnly variant="ghost">
      {nextLabel}
    </Button>
  </div>
)
