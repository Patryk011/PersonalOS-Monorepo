'use client'

import { useState } from 'react'

import { useFocusTimer } from '@hooks/useFocusTimer/useFocusTimer'

import { Typography } from '@ui/Typography/Typography'

import { LoadFailure } from '@components/LoadFailure/LoadFailure'
import { UnsavedToast } from '@components/UnsavedToast/UnsavedToast'

import { pomodoroText } from './PomodoroView.consts'
import { pomodoroVariants } from './PomodoroView.variants'
import { FocusTask } from './sections/FocusTask/FocusTask'
import { Music } from './sections/Music/Music'
import { SessionTimer } from './sections/SessionTimer/SessionTimer'
import { YouTube } from './sections/YouTube/YouTube'

import styles from './PomodoroView.module.scss'

export const PomodoroView = () => {
  const { chooseLink, hasFailed, links, retry, task, timer, toggleTask, unsaved, ...actions } = useFocusTimer()
  const [playerUrl, setPlayerUrl] = useState<string>()

  if (hasFailed) {
    return <LoadFailure onRetry={retry} />
  }

  if (!task || !timer) {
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
      <div className={pomodoroVariants({ hasPlayer: Boolean(playerUrl) })}>
        <div className={styles.column}>
          <SessionTimer actions={actions} timer={timer} />
          <FocusTask links={links} onChoose={chooseLink} onToggle={toggleTask} task={task} />
        </div>
        <div className={styles.column}>
          <Music />
          <YouTube onChange={setPlayerUrl} playerUrl={playerUrl} />
        </div>
      </div>
      {unsaved && <UnsavedToast onRetry={unsaved.retry} />}
    </>
  )
}
