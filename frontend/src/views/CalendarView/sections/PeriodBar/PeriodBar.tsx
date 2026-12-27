import { PeriodSwitch } from '@components/PeriodSwitch/PeriodSwitch'
import { TabLinks } from '@components/TabLinks/TabLinks'

import { toCalendarHref } from '../../CalendarView.utils'
import { periodBarText } from './PeriodBar.consts'
import type { IPeriodBarProps } from './PeriodBar.types'

import styles from './PeriodBar.module.scss'

export const PeriodBar = ({ next, nextLabel, previous, previousLabel, selectedDay, title, view }: IPeriodBarProps) => (
  <div className={styles.periodBar}>
    <PeriodSwitch
      nextHref={toCalendarHref(next, view)}
      nextLabel={nextLabel}
      previousHref={toCalendarHref(previous, view)}
      previousLabel={previousLabel}
      title={title}
    />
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
