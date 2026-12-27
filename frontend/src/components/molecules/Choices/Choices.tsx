import { Typography } from '@atoms/Typography/Typography'

import type { IChoicesProps } from './Choices.types'
import { choicesVariants } from './Choices.variants'

import styles from './Choices.module.scss'

export const Choices = <TValue extends string>({
  isSegmented,
  legend,
  name,
  onChange,
  options,
  value,
}: IChoicesProps<TValue>) => (
  <fieldset aria-label={legend} className={choicesVariants({ isSegmented })}>
    {options.map((option) => (
      <label className={styles.choice} key={option.value}>
        <input
          checked={option.value === value}
          className={styles.radio}
          name={name}
          onChange={() => onChange(option.value)}
          type="radio"
          value={option.value}
        />
        <Typography variant="labelMd">{option.label}</Typography>
      </label>
    ))}
  </fieldset>
)
