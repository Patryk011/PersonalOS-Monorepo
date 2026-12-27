'use client'

import { formatDuration } from '@utils/formatDuration/formatDuration'

import { useMeditation } from '@hooks/useMeditation/useMeditation'
import { useSettings } from '@hooks/useSettings/useSettings'

import { Button } from '@atoms/Button/Button'
import { Typography } from '@atoms/Typography/Typography'

import { FirstStep } from '@components/FirstStep/FirstStep'
import { LoadFailure } from '@components/LoadFailure/LoadFailure'

import { firstMeditationText, meditationDashboardText } from './MeditationDashboardView.consts'
import { isFirstMeditation, toFirstTitle, toTotalText } from './MeditationDashboardView.utils'
import { TodayMeditation } from './sections/TodayMeditation/TodayMeditation'
import { WeekMeditation } from './sections/WeekMeditation/WeekMeditation'

import styles from './MeditationDashboardView.module.scss'

export const MeditationDashboardView = () => {
  const { days, hasFailed, nextTime, overview, retry, timer, today } = useMeditation()
  const { settings } = useSettings()

  if (hasFailed) {
    return <LoadFailure onRetry={retry} />
  }

  if (!days || !overview || !settings) {
    return (
      <div aria-busy="true" className={styles.meditationDashboard}>
        <Typography as="p" tone="secondary" variant="bodyMd">
          {meditationDashboardText.loading}
        </Typography>
        <div className={styles.block} />
      </div>
    )
  }

  if (isFirstMeditation(days, overview.allTimeSessions)) {
    return (
      <div className={styles.meditationDashboard}>
        <FirstStep
          description={firstMeditationText.description}
          title={toFirstTitle(settings.meditationDurationSeconds)}
        >
          <Button href="/meditation/session" icon="play">
            {firstMeditationText.start}
          </Button>
          <Button href="/planner" variant="secondary">
            {firstMeditationText.setTimes}
          </Button>
        </FirstStep>
      </div>
    )
  }

  return (
    <div className={styles.meditationDashboard}>
      <TodayMeditation entries={today} nextTime={nextTime} overview={overview} runningTime={timer?.timeOfDay} />
      <WeekMeditation days={days} overview={overview} />
      <Typography as="p" hasTabularNumbers tone="secondary" variant="bodyMd">
        {toTotalText(formatDuration(overview.allTimeSeconds), overview.allTimeSessions)}
      </Typography>
    </div>
  )
}
