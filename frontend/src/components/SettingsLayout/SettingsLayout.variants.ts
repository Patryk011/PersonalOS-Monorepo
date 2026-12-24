import { cva } from 'class-variance-authority'

import styles from './SettingsLayout.module.scss'

export const settingsNavVariants = cva(undefined, {
  variants: { isPageOpen: { true: styles.fromTablet } },
})
