import { cva } from 'class-variance-authority'

import styles from './Sidebar.module.scss'

export const sidebarVariants = cva(styles.sidebar, {
  variants: { isCollapsed: { auto: styles.auto, false: styles.expanded } },
})

export const sidebarItemVariants = cva(styles.item, {
  variants: {
    isActive: { true: styles.activeModule },
    isFocus: { true: styles.focus },
    kind: { page: styles.subItem, settings: styles.settings },
  },
})
