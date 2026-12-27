'use client'

import { useFocusTimer } from '@hooks/useFocusTimer/useFocusTimer'
import { useSettings } from '@hooks/useSettings/useSettings'

import { Button } from '@atoms/Button/Button'
import { Typography } from '@atoms/Typography/Typography'

import { FirstStep } from '@components/FirstStep/FirstStep'
import { FocusHistory } from '@components/FocusHistory/FocusHistory'
import { LoadFailure } from '@components/LoadFailure/LoadFailure'
import { Section } from '@components/Section/Section'

import { firstSessionText, focusDashboardText } from './FocusDashboardView.consts'
import { toFirstSessionHint } from './FocusDashboardView.utils'
import { RecentSessions } from './sections/RecentSessions/RecentSessions'
import { TodayLeft } from './sections/TodayLeft/TodayLeft'
import { WeekChart } from './sections/WeekChart/WeekChart'

import styles from './FocusDashboardView.module.scss'

export const FocusDashboardView = () => {
  const { hasFailed, progress, retry } = useFocusTimer()
  const { settings } = useSettings()

  if (hasFailed) {
    return <LoadFailure onRetry={retry} />
  }

  if (!progress || !settings) {
    return (
      <div aria-busy="true">
        <Typography as="p" tone="secondary" variant="bodyMd">
          {focusDashboardText.loading}
        </Typography>
        <div className={styles.block} />
      </div>
    )
  }

  if (progress.recent.length === 0 && progress.days.every(({ actualSeconds }) => actualSeconds === 0)) {
    return (
      <div className={styles.column}>
        <FirstStep description={toFirstSessionHint(settings)} title={firstSessionText.title}>
          <Button href="/focus/pomodoro" icon="play">
            {firstSessionText.action}
          </Button>
        </FirstStep>
        <Section id="first-week" title={firstSessionText.weekTitle}>
          <Typography as="p" tone="secondary" variant="bodyMd">
            {firstSessionText.week}
          </Typography>
        </Section>
      </div>
    )
  }

  return (
    <div className={styles.focusDashboard}>
      <div className={styles.column}>
        <TodayLeft progress={progress} />
        <WeekChart progress={progress} />
      </div>
      <div className={styles.column}>
        <FocusHistory progress={progress} />
        <RecentSessions progress={progress} />
      </div>
    </div>
  )
}
