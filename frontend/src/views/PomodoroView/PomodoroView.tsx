'use client'

import { useFocusTimer } from '@hooks/useFocusTimer/useFocusTimer'

import { Typography } from '@atoms/Typography/Typography'

import { FocusHistory } from '@components/FocusHistory/FocusHistory'
import { LoadFailure } from '@components/LoadFailure/LoadFailure'
import { UnsavedToast } from '@components/UnsavedToast/UnsavedToast'

import { pomodoroText } from './PomodoroView.consts'
import { BackgroundNoise } from './sections/BackgroundNoise/BackgroundNoise'
import { FocusTask } from './sections/FocusTask/FocusTask'
import { Music } from './sections/Music/Music'
import { SessionTimer } from './sections/SessionTimer/SessionTimer'
import { TodayFocus } from './sections/TodayFocus/TodayFocus'
import { WeekFocus } from './sections/WeekFocus/WeekFocus'
import { YouTube } from './sections/YouTube/YouTube'

import styles from './PomodoroView.module.scss'

export const PomodoroView = () => {
  const { chooseLink, hasFailed, links, progress, retry, task, timer, toggleTask, unsaved, ...actions } =
    useFocusTimer()

  if (hasFailed) {
    return <LoadFailure onRetry={retry} />
  }

  if (!progress || !task || !timer) {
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
      <div className={styles.pomodoro}>
        <div className={styles.column}>
          <SessionTimer actions={actions} timer={timer} />
          <FocusTask links={links} onChoose={chooseLink} onToggle={toggleTask} task={task} />
        </div>
        <div className={styles.column}>
          <BackgroundNoise />
          <YouTube />
          <Music />
        </div>
      </div>
      <div className={styles.progress}>
        <div className={styles.recent}>
          <TodayFocus progress={progress} />
          <WeekFocus progress={progress} />
        </div>
        <FocusHistory progress={progress} />
      </div>
      {unsaved && <UnsavedToast onRetry={unsaved.retry} />}
    </>
  )
}
