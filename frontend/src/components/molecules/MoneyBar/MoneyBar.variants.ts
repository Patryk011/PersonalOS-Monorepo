import { cva } from 'class-variance-authority'

import styles from './MoneyBar.module.scss'

export const moneyBarVariants = cva(styles.moneyBar, { variants: { size: { lg: styles.lg } } })
