import { useState } from 'react'

import { readNumber } from '@utils/readNumber/readNumber'

import { Button } from '@atoms/Button/Button'
import { Typography } from '@atoms/Typography/Typography'

import { stepFieldMessages } from './StepField.messages'
import type { IStepFieldProps } from './StepField.types'

import styles from './StepField.module.scss'

export const StepField = ({ error, firstValue, id, label, max, messages, name, step, unit }: IStepFieldProps) => {
  const [value, setValue] = useState(String(firstValue))

  const { decrease, increase } = { ...stepFieldMessages, ...messages }
  const errorId = `${id}-error`

  const move = (change: number) => setValue(String(Math.min(Math.max((readNumber(value) || 0) + change, 0), max)))

  return (
    <div>
      <Typography as="label" className={styles.label} htmlFor={id} tone="secondary" variant="bodySm">
        {unit ? `${label}, ${unit}` : label}
      </Typography>
      <div className={styles.control}>
        <Button icon="minus" isIconOnly onClick={() => move(-step)} variant="ghost">
          {`${decrease} ${label.toLowerCase()}`}
        </Button>
        <Typography as="div" className={styles.value} hasTabularNumbers variant="headingXl">
          <input
            aria-describedby={error ? errorId : undefined}
            aria-invalid={error ? true : undefined}
            autoComplete="off"
            className={styles.input}
            id={id}
            inputMode="decimal"
            name={name}
            onChange={(event) => setValue(event.target.value)}
            style={{ width: `${Math.max(value.length, 2)}ch` }}
            value={value}
          />
        </Typography>
        <Button icon="plus" isIconOnly onClick={() => move(step)} variant="ghost">
          {`${increase} ${label.toLowerCase()}`}
        </Button>
      </div>
      {error && (
        <Typography as="p" className={styles.error} id={errorId} variant="bodySm">
          {error}
        </Typography>
      )}
    </div>
  )
}
