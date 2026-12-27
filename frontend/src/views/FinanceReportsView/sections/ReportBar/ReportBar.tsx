import { findMonthStart } from '@utils/findMonthStart/findMonthStart'

import { PeriodSwitch } from '@components/PeriodSwitch/PeriodSwitch'
import { TabLinks } from '@components/TabLinks/TabLinks'

import { monthsInView, reportBarText } from './ReportBar.consts'
import type { IReportBarProps } from './ReportBar.types'
import { toReportHref } from './ReportBar.utils'

import styles from './ReportBar.module.scss'

export const ReportBar = ({ day, view }: IReportBarProps) => (
  <div className={styles.reportBar}>
    <PeriodSwitch
      nextHref={toReportHref(findMonthStart(day, monthsInView[view]), view)}
      nextLabel={`Next ${view}`}
      previousHref={toReportHref(findMonthStart(day, -monthsInView[view]), view)}
      previousLabel={`Previous ${view}`}
      title={day.toLocaleDateString('en-GB', { month: view === 'month' ? 'long' : undefined, year: 'numeric' })}
    />
    <TabLinks
      currentHref={toReportHref(day, view)}
      label={reportBarText.view}
      links={[
        { href: toReportHref(day, 'month'), label: reportBarText.month },
        { href: toReportHref(day, 'year'), label: reportBarText.year },
      ]}
    />
  </div>
)
