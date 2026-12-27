'use client'

import { findWeekStart } from '@utils/findWeekStart/findWeekStart'

import { useFocusProgression } from '@hooks/api/focusProgression/useFocusProgression/useFocusProgression'
import { toTargetDays } from '@hooks/api/focusProgression/useFocusProgression/useFocusProgression.utils'
import { useSettings } from '@hooks/api/me/useSettings/useSettings'
import { useToday } from '@hooks/useToday/useToday'

import { Typography } from '@atoms/Typography/Typography'

import { LoadFailure } from '@molecules/LoadFailure/LoadFailure'
import { UnsavedToast } from '@molecules/UnsavedToast/UnsavedToast'

import { focusProgressionText } from './FocusProgressionView.consts'
import { DayFit } from './sections/DayFit/DayFit'
import { DayTargets } from './sections/DayTargets/DayTargets'
import { LighterWeek } from './sections/LighterWeek/LighterWeek'
import { Suggestion } from './sections/Suggestion/Suggestion'

import styles from './FocusProgressionView.module.scss'

export const FocusProgressionView = () => {
  const { acceptSuggestion, changeTargets, dismissSuggestion, hasFailed, planDeloadWeek, progression, retry, unsaved } =
    useFocusProgression()
  const { settings } = useSettings()
  const today = useToday()

  if (hasFailed) {
    return <LoadFailure onRetry={retry} />
  }

  if (!progression || !settings || !today) {
    return (
      <div aria-busy="true">
        <Typography as="p" tone="secondary" variant="bodyMd">
          {focusProgressionText.loading}
        </Typography>
        <div className={styles.block} />
      </div>
    )
  }

  const { deloadWeek, lastWeek, suggestion, suggestionBase, targets } = progression
  const days = toTargetDays(targets, settings.weekStartsOn)

  return (
    <>
      <div className={styles.focusProgression}>
        <div className={styles.column}>
          {suggestion && (
            <Suggestion
              days={toTargetDays(suggestionBase, settings.weekStartsOn)}
              lastWeek={lastWeek}
              onAccept={() => acceptSuggestion(suggestion)}
              onDismiss={() => dismissSuggestion(suggestion)}
              suggestion={suggestion}
              workSeconds={settings.focusWorkSeconds}
            />
          )}
          <DayTargets
            days={days}
            onChange={(key, seconds) => changeTargets({ [key]: seconds })}
            workSeconds={settings.focusWorkSeconds}
          />
        </div>
        <div className={styles.column}>
          <DayFit
            days={days}
            onPeakChange={(peakDaySeconds) => changeTargets({ peakDaySeconds })}
            peakDaySeconds={targets.peakDaySeconds}
            settings={settings}
          />
          {deloadWeek && (
            <LighterWeek
              days={days}
              deloadWeek={deloadWeek}
              onPlan={planDeloadWeek}
              thisWeek={findWeekStart(today, settings.weekStartsOn)}
            />
          )}
        </div>
      </div>
      {unsaved && <UnsavedToast onRetry={unsaved.retry} />}
    </>
  )
}
