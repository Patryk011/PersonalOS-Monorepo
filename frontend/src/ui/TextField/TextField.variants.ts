import { cva } from 'class-variance-authority'

import styles from './TextField.module.scss'

export const inputVariants = cva(styles.input, {
  variants: { isFile: { true: styles.file }, isPassword: { true: styles.password } },
})

export const messageVariants = cva(styles.message, {
  variants: { hasError: { true: styles.error } },
})
