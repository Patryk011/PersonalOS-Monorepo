import { cva } from 'class-variance-authority'

import styles from './PlanBlock.module.scss'

export const planBlockVariants = cva(styles.planBlock, {
  variants: {
    status: {
      DONE: styles.done,
      PLANNED: styles.planned,
      RUNNING: [styles.planned, styles.running],
      SKIPPED: styles.skipped,
    },
    tone: { fitness: styles.fitness, focus: styles.focus, meditation: styles.meditation },
  },
})
