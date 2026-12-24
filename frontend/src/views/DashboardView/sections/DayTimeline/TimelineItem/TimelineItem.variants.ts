import { cva } from 'class-variance-authority'

import styles from './TimelineItem.module.scss'

export const timelineItemVariants = cva(styles.timelineItem, {
  variants: {
    isCollapsed: { true: styles.collapsed },
    size: { now: styles.now, regular: styles.regular, short: styles.short },
  },
})
