import { cva } from 'class-variance-authority'

import styles from './Form.module.scss'

export const actionsVariants = cva(undefined, {
  variants: { layout: { dialog: styles.dialog, start: styles.start, steps: styles.start, stretch: styles.stretch } },
})
