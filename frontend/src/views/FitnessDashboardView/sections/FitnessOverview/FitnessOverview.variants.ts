import { cva } from 'class-variance-authority'

import styles from './FitnessOverview.module.scss'

export const fitnessOverviewVariants = cva(styles.fitnessOverview, {
  variants: { isSplit: { true: styles.split } },
})
