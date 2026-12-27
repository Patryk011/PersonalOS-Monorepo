import { cva } from 'class-variance-authority'

import styles from './TextArea.module.scss'

export const inputVariants = cva(styles.input, { variants: { size: { lg: styles.lg } } })

export const messageVariants = cva(styles.message, {
  variants: { hasError: { true: styles.error } },
})
