'use client'

import { useState } from 'react'

import { Icon } from '@atoms/Icon/Icon'
import { Typography } from '@atoms/Typography/Typography'

import { textFieldMessages } from './TextField.messages'
import type { ITextFieldProps } from './TextField.types'
import { inputVariants, messageVariants } from './TextField.variants'

import styles from './TextField.module.scss'

export const TextField = ({
  className,
  error,
  hint,
  id,
  label,
  messages,
  type = 'text',
  ...props
}: ITextFieldProps) => {
  const [isRevealed, setIsRevealed] = useState(false)

  const { showPassword } = { ...textFieldMessages, ...messages }
  const isPassword = type === 'password'
  const message = error ?? hint
  const messageId = `${id}-message`

  return (
    <div className={className}>
      <Typography as="label" className={styles.label} htmlFor={id} variant="labelMd">
        {label}
      </Typography>
      <Typography as="div" className={styles.control} variant="bodyMd">
        <input
          {...props}
          aria-describedby={message ? messageId : undefined}
          aria-invalid={error ? true : undefined}
          className={inputVariants({ isFile: type === 'file', isPassword })}
          id={id}
          type={isRevealed ? 'text' : type}
        />
        {isPassword && (
          <button
            aria-label={showPassword}
            aria-pressed={isRevealed}
            className={styles.reveal}
            onClick={() => setIsRevealed(!isRevealed)}
            type="button"
          >
            <Icon name="eye" size="sm" />
          </button>
        )}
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
