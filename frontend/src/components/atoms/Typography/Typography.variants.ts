import { cva } from 'class-variance-authority'

import styles from './Typography.module.scss'

export const typographyVariants = cva(undefined, {
  variants: {
    hasTabularNumbers: { true: styles.tabular },
    tone: { secondary: styles.secondary },
    variant: {
      bodyMd: styles.bodyMd,
      bodySm: styles.bodySm,
      headingLg: styles.headingLg,
      headingMd: styles.headingMd,
      headingSm: styles.headingSm,
      headingXl: styles.headingXl,
      labelMd: styles.labelMd,
      labelSm: styles.labelSm,
      timerLg: styles.timerLg,
      timerMd: styles.timerMd,
      timerSm: styles.timerSm,
    },
  },
})
