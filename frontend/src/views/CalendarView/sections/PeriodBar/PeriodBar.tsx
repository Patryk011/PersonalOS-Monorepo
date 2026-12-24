import { Button } from '@ui/Button/Button'
import { Typography } from '@ui/Typography/Typography'

import { TabLinks } from '@components/TabLinks/TabLinks'

import { toCalendarHref } from '../../CalendarView.utils'
import { periodBarText } from './PeriodBar.consts'
import type { IPeriodBarProps } from './PeriodBar.types'

import styles from './PeriodBar.module.scss'

export const PeriodBar = ({ next, nextLabel, previous, previousLabel, selectedDay, title, view }: IPeriodBarProps) => (
  <div className={styles.periodBar}>
    <div className={styles.period}>
      <Button href={toCalendarHref(previous, view)} icon="chevron-left" isIconOnly variant="ghost">
        {previousLabel}
      </Button>
      <Typography as="h2" variant="headingMd">
        {title}
      </Typography>
      <Button href={toCalendarHref(next, view)} icon="chevron-right" isIconOnly variant="ghost">
        {nextLabel}
      </Button>
    </div>
    <TabLinks
      currentHref={toCalendarHref(selectedDay, view)}
      label={periodBarText.view}
      links={[
        { href: toCalendarHref(selectedDay, 'week'), label: periodBarText.week },
        { href: toCalendarHref(selectedDay, 'month'), label: periodBarText.month },
      ]}
    />
  </div>
)
