import { cx } from 'class-variance-authority'

import type { ISwitchProps } from './Switch.types'

import styles from './Switch.module.scss'

export const Switch = ({ checked, className, ...props }: ISwitchProps) => (
  <input
    {...props}
    aria-checked={checked}
    checked={checked}
    className={cx(styles.switch, className)}
    role="switch"
    type="checkbox"
  />
)
