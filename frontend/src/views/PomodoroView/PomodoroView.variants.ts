import { cva } from 'class-variance-authority'

import styles from './PomodoroView.module.scss'

export const pomodoroVariants = cva(styles.pomodoro, {
  variants: { hasPlayer: { true: styles.withPlayer } },
})
