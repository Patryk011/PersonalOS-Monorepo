import { Select } from '@atoms/Select/Select'
import { Typography } from '@atoms/Typography/Typography'

import type { ISelectFieldProps } from './SelectField.types'

import styles from './SelectField.module.scss'

export const SelectField = ({ hint, id, label, ...props }: ISelectFieldProps) => {
  const hintId = `${id}-hint`

  return (
    <div className={styles.selectField}>
      <Typography as="label" htmlFor={id} variant="labelMd">
        {label}
      </Typography>
      <Select {...props} aria-describedby={hint ? hintId : undefined} id={id} />
      {hint && (
        <Typography as="p" id={hintId} tone="secondary" variant="bodySm">
          {hint}
        </Typography>
      )}
    </div>
  )
}
