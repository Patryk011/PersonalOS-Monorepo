'use client'

import { useFocusProgression } from '@hooks/useFocusProgression/useFocusProgression'
import { toTargetDays } from '@hooks/useFocusProgression/useFocusProgression.utils'
import { useSettings } from '@hooks/useSettings/useSettings'

import { Typography } from '@ui/Typography/Typography'

import { LoadFailure } from '@components/LoadFailure/LoadFailure'
import { UnsavedToast } from '@components/UnsavedToast/UnsavedToast'

import { focusProgressionText } from './FocusProgressionView.consts'
import { DayTargets } from './sections/DayTargets/DayTargets'
import { Suggestion } from './sections/Suggestion/Suggestion'

import styles from './FocusProgressionView.module.scss'

export const FocusProgressionView = () => {
  const { acceptSuggestion, changeTargets, dismissSuggestion, hasFailed, progression, retry, unsaved } =
    useFocusProgression()
  const { settings } = useSettings()

  if (hasFailed) {
    return <LoadFailure onRetry={retry} />
  }

  if (!progression || !settings) {
    return (
      <div aria-busy="true">
        <Typography as="p" tone="secondary" variant="bodyMd">
          {focusProgressionText.loading}
        </Typography>
        <div className={styles.block} />
      </div>
    )
  }

  const { lastWeek, suggestion, suggestionBase, targets } = progression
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
      </div>
      {unsaved && <UnsavedToast onRetry={unsaved.retry} />}
    </>
  )
}
