import { cx } from 'class-variance-authority'

import { Icon } from '@atoms/Icon/Icon'

import type { ICheckboxProps } from './Checkbox.types'

import styles from './Checkbox.module.scss'

export const Checkbox = ({ className, ...props }: ICheckboxProps) => (
  <span className={cx(styles.control, className)}>
    <input {...props} className={styles.checkbox} type="checkbox" />
    <Icon className={styles.icon} name="check" size="sm" />
  </span>
)
