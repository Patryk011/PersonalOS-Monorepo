import { cx } from 'class-variance-authority'

import { Icon } from '@atoms/Icon/Icon'
import { Typography } from '@atoms/Typography/Typography'

import type { ISelectProps } from './Select.types'

import styles from './Select.module.scss'

export const Select = ({ className, options, ...props }: ISelectProps) => (
  <Typography as="div" className={cx(styles.control, className)} variant="bodyMd">
    <select {...props} className={styles.select}>
      {options.map(({ label, value }) => (
        <option key={value} value={value}>
          {label}
        </option>
      ))}
    </select>
    <Icon className={styles.icon} name="chevron-down" size="sm" />
  </Typography>
)
