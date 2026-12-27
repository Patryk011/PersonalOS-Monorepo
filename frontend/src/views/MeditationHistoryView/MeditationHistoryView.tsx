'use client'

import { addDays } from '@utils/addDays/addDays'
import { findMonthStart } from '@utils/findMonthStart/findMonthStart'
import { toIsoDay } from '@utils/toIsoDay/toIsoDay'

import { useCalendarView } from '@hooks/useCalendarView/useCalendarView'
import { useSelectedDay } from '@hooks/useSelectedDay/useSelectedDay'
import { useSettings } from '@hooks/useSettings/useSettings'
import { useToday } from '@hooks/useToday/useToday'

import { MeditationLegend } from '@components/MeditationLegend/MeditationLegend'
import { TabLinks } from '@components/TabLinks/TabLinks'

import { listDays, meditationHistoryText } from './MeditationHistoryView.consts'
import { historyHref, toMonthHref } from './MeditationHistoryView.utils'
import { meditationHistoryVariants } from './MeditationHistoryView.variants'
import { HistoryList } from './sections/HistoryList/HistoryList'
import { HistoryMonth } from './sections/HistoryMonth/HistoryMonth'

import styles from './MeditationHistoryView.module.scss'

export const MeditationHistoryView = () => {
  const { day } = useSelectedDay()
  const isMonth = useCalendarView() === 'month'
  const { settings } = useSettings()
  const today = useToday()

  if (!day || !settings || !today) {
    return null
  }

  const month = findMonthStart(day)
  const monthHref = toMonthHref(month)

  return (
    <div className={meditationHistoryVariants({ isMonth })}>
      <div className={styles.bar}>
        <TabLinks
          currentHref={isMonth ? monthHref : historyHref}
          label={meditationHistoryText.view}
          links={[
            { href: historyHref, label: meditationHistoryText.list },
            { href: monthHref, label: meditationHistoryText.month },
          ]}
        />
        <MeditationLegend />
      </div>
      {isMonth ? (
        <HistoryMonth key={monthHref} month={month} today={toIsoDay(today)} weekStartsOn={settings.weekStartsOn} />
      ) : (
        <HistoryList from={toIsoDay(addDays(today, 1 - listDays))} key={toIsoDay(today)} today={toIsoDay(today)} />
      )}
    </div>
  )
}
