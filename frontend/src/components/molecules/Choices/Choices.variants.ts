import { cva } from 'class-variance-authority'

import styles from './Choices.module.scss'

export const choicesVariants = cva(styles.choices, {
  variants: { isSegmented: { true: styles.segmented } },
})
