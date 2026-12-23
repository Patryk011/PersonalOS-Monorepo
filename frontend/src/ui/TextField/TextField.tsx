'use client'

import { useState } from 'react'

import { toDataAttributes } from '@utils/toDataAttributes/toDataAttributes'

import { Icon } from '@ui/Icon/Icon'
import { Typography } from '@ui/Typography/Typography'

import { textFieldMessages } from './TextField.messages'
import type { ITextFieldProps } from './TextField.types'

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
          {...toDataAttributes({ 'has-action': isPassword })}
          aria-describedby={message ? messageId : undefined}
          aria-invalid={error ? true : undefined}
          className={styles.input}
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
        <Typography
          {...toDataAttributes({ error: Boolean(error) })}
          as="p"
          className={styles.message}
          id={messageId}
          variant="bodySm"
        >
          {error && <Icon name="circle-alert" size="sm" />}
          {message}
        </Typography>
      )}
    </div>
  )
}
