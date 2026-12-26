import { cva } from 'class-variance-authority'

import styles from './TextArea.module.scss'

export const messageVariants = cva(styles.message, {
  variants: { hasError: { true: styles.error } },
})
