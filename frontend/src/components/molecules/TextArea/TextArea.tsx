import { Icon } from '@atoms/Icon/Icon'
import { Typography } from '@atoms/Typography/Typography'

import type { ITextAreaProps } from './TextArea.types'
import { inputVariants, messageVariants } from './TextArea.variants'

import styles from './TextArea.module.scss'

export const TextArea = ({ error, hint, id, label, size, ...props }: ITextAreaProps) => {
  const message = error ?? hint
  const messageId = `${id}-message`

  return (
    <div className={styles.textArea}>
      <Typography as="label" htmlFor={id} variant="labelMd">
        {label}
      </Typography>
      <Typography as="div" variant="bodyMd">
        <textarea
          {...props}
          aria-describedby={message ? messageId : undefined}
          aria-invalid={error ? true : undefined}
          className={inputVariants({ size })}
          id={id}
        />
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
