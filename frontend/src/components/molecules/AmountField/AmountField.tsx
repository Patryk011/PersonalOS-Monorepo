import { Icon } from '@atoms/Icon/Icon'
import { Typography } from '@atoms/Typography/Typography'

import type { IAmountFieldProps } from './AmountField.types'
import { messageVariants } from './AmountField.variants'

import styles from './AmountField.module.scss'

export const AmountField = ({ currency, error, hint, id, label, ...props }: IAmountFieldProps) => {
  const message = error ?? hint
  const messageId = `${id}-message`

  return (
    <div>
      <Typography as="label" className={styles.label} htmlFor={id} variant="labelMd">
        {label}
      </Typography>
      <Typography as="div" className={styles.control} hasTabularNumbers variant="headingXl">
        <input
          {...props}
          aria-describedby={message ? `${id}-currency ${messageId}` : `${id}-currency`}
          aria-invalid={error ? true : undefined}
          autoComplete="off"
          className={styles.input}
          id={id}
          inputMode="decimal"
          type="text"
        />
        <Typography className={styles.currency} id={`${id}-currency`} tone="secondary" variant="bodyMd">
          {currency}
        </Typography>
      </Typography>
      {message && (
        <Typography as="p" className={messageVariants({ hasError: Boolean(error) })} id={messageId} variant="bodySm">
          {error && <Icon name="circle-alert" size="sm" />}
          {message}
        </Typography>
      )}
    </div>
  )
}
