'use client'

import { useFocusStatistics } from '@hooks/api/focus/useFocusStatistics/useFocusStatistics'

import { Button } from '@atoms/Button/Button'
import { Typography } from '@atoms/Typography/Typography'

import { FirstStep } from '@molecules/FirstStep/FirstStep'
import { LoadFailure } from '@molecules/LoadFailure/LoadFailure'

import { focusStatisticsText, noStatisticsText } from './FocusStatisticsView.consts'
import { BestTime } from './sections/BestTime/BestTime'
import { FocusYear } from './sections/FocusYear/FocusYear'
import { WeeklyTrend } from './sections/WeeklyTrend/WeeklyTrend'

import styles from './FocusStatisticsView.module.scss'

export const FocusStatisticsView = () => {
  const { hasFailed, retry, statistics } = useFocusStatistics()

  if (hasFailed) {
    return <LoadFailure onRetry={retry} />
  }

  if (!statistics) {
    return (
      <div aria-busy="true">
        <Typography as="p" tone="secondary" variant="bodyMd">
          {focusStatisticsText.loading}
        </Typography>
        <div className={styles.block} />
      </div>
    )
  }

  const { days, from, hours, today } = statistics

  if (days.every(({ actualSeconds }) => actualSeconds === 0)) {
    return (
      <FirstStep description={noStatisticsText.description} title={noStatisticsText.title}>
        <Button href="/focus/pomodoro" icon="play">
          {noStatisticsText.action}
        </Button>
      </FirstStep>
    )
  }

  return (
    <div className={styles.focusStatistics}>
      <FocusYear days={days} from={from} today={today} />
      <div className={styles.charts}>
        <WeeklyTrend days={days} />
        <BestTime hours={hours} />
      </div>
    </div>
  )
}
