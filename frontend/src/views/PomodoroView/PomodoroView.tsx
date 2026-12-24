'use client'

import { useFocusTimer } from '@hooks/useFocusTimer/useFocusTimer'

import { Typography } from '@ui/Typography/Typography'

import { LoadFailure } from '@components/LoadFailure/LoadFailure'
import { UnsavedToast } from '@components/UnsavedToast/UnsavedToast'

import { pomodoroText } from './PomodoroView.consts'
import { SessionTimer } from './sections/SessionTimer/SessionTimer'

import styles from './PomodoroView.module.scss'

export const PomodoroView = () => {
  const { hasFailed, retry, timer, unsaved, ...actions } = useFocusTimer()

  if (hasFailed) {
    return <LoadFailure onRetry={retry} />
  }

  if (!timer) {
    return (
      <div aria-busy="true" className={styles.loading}>
        <Typography as="p" tone="secondary" variant="bodyMd">
          {pomodoroText.loading}
        </Typography>
        <div className={styles.block} />
      </div>
    )
  }

  return (
    <>
      <SessionTimer actions={actions} timer={timer} />
      {unsaved && <UnsavedToast onRetry={unsaved.retry} />}
    </>
  )
}
