import { Icon } from '@ui/Icon/Icon'
import { Typography } from '@ui/Typography/Typography'

import type { IToastProps } from './Toast.types'

import styles from './Toast.module.scss'

export const Toast = ({ actionLabel, children, icon, onAction }: IToastProps) => (
  <div className={styles.toast} role="alert">
    <Icon name={icon} size="sm" />
    <Typography hasTabularNumbers variant="bodyMd">
      {children}
    </Typography>
    <button className={styles.action} onClick={onAction} type="button">
      <Typography variant="labelMd">{actionLabel}</Typography>
    </button>
  </div>
)
