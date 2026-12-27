import { cva } from 'class-variance-authority'

import styles from './MeditationHistoryView.module.scss'

export const meditationHistoryVariants = cva(styles.meditationHistory, {
  variants: { isMonth: { false: styles.list } },
})
