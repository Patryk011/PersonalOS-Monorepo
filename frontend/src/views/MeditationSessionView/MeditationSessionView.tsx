'use client'

import { useSettings } from '@hooks/api/me/useSettings/useSettings'
import { useMeditation } from '@hooks/useMeditation/useMeditation'

import { Typography } from '@atoms/Typography/Typography'

import { LoadFailure } from '@molecules/LoadFailure/LoadFailure'
import { UnsavedToast } from '@molecules/UnsavedToast/UnsavedToast'

import { meditationSessionText } from './MeditationSessionView.consts'
import { QuietTimer } from './sections/QuietTimer/QuietTimer'
import { ReadyTimer } from './sections/ReadyTimer/ReadyTimer'
import { SavedSession } from './sections/SavedSession/SavedSession'

import styles from './MeditationSessionView.module.scss'

export const MeditationSessionView = () => {
  const meditation = useMeditation()
  const { settings } = useSettings()

  const { days, end, finished, hasFailed, nextTime, pause, resume, retry, saveNote, start, timer, today, unsaved } =
    meditation

  if (hasFailed) {
    return <LoadFailure onRetry={retry} />
  }

  if (!days || !settings) {
    return (
      <div aria-busy="true" className={styles.loading}>
        <Typography as="p" tone="secondary" variant="bodyMd">
          {meditationSessionText.loading}
        </Typography>
        <div className={styles.block} />
      </div>
    )
  }

  return (
    <>
      {timer && <QuietTimer onEnd={end} onPause={pause} onResume={resume} timer={timer} />}
      {!timer && finished && (
        <SavedSession onSave={saveNote} session={finished} timeZone={settings.timezone} today={today} />
      )}
      {!timer && !finished && (
        <ReadyTimer
          entries={today}
          nextTime={nextTime}
          onStart={start}
          toPlannedSeconds={meditation.toPlannedSeconds}
        />
      )}
      {unsaved && <UnsavedToast onRetry={unsaved.retry} />}
    </>
  )
}
