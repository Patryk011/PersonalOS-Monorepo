import { Icon } from '@atoms/Icon/Icon'
import { Typography } from '@atoms/Typography/Typography'

import type { ISearchFieldProps } from './SearchField.types'

import styles from './SearchField.module.scss'

export const SearchField = ({ id, label, onChange, value }: ISearchFieldProps) => (
  <Typography as="div" className={styles.searchField} variant="bodyMd">
    <Icon className={styles.icon} name="search" size="sm" />
    <input
      aria-label={label}
      autoComplete="off"
      className={styles.input}
      id={id}
      name={id}
      onChange={(event) => onChange(event.target.value)}
      placeholder={label}
      type="search"
      value={value}
    />
  </Typography>
)
