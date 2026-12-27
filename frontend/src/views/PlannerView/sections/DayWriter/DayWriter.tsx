import { useState } from 'react'

import { Typography } from '@atoms/Typography/Typography'

import { TextArea } from '@molecules/TextArea/TextArea'

import { Form } from '@organisms/Form/Form'

import { dayWriterText, longestText } from './DayWriter.consts'
import type { IDayWriterProps } from './DayWriter.types'
import { findDayError, readDay, toDayText, toRangeText, toTypeText } from './DayWriter.utils'

import styles from './DayWriter.module.scss'

export const DayWriter = ({ children, defaultStart, onAdd, title }: IDayWriterProps) => {
  const [text, setText] = useState('')

  const items = readDay(text, defaultStart)

  const handleSubmit = async () => {
    const error = findDayError(items)
    if (error) {
      return { day: error }
    }
    await onAdd({ items, onSaved: (left) => setText(toDayText(left)) })
  }

  return (
    <section aria-label={dayWriterText.label} className={styles.dayWriter}>
      {title && (
        <Typography as="h2" variant="headingXl">
          {title}
        </Typography>
      )}
      <Form actionsLayout="start" onSubmit={handleSubmit} submitLabel={dayWriterText.submit}>
        {(errors) => (
          <>
            <TextArea
              autoComplete="off"
              error={errors.day}
              hint={dayWriterText.hint}
              id="day-text"
              label={dayWriterText.label}
              maxLength={longestText}
              name="day"
              onChange={(event) => setText(event.target.value)}
              placeholder={title ? dayWriterText.example : dayWriterText.oneLineExample}
              rows={title ? 3 : 1}
              value={text}
            />
            {items.length > 0 && (
              <ul aria-label={dayWriterText.preview} className={styles.preview}>
                {items.map((item, index) => (
                  <li className={styles.item} key={index}>
                    <Typography hasTabularNumbers tone="secondary" variant="bodyMd">
                      {toRangeText(item)}
                    </Typography>
                    <Typography variant="labelMd">{item.title}</Typography>
                    <Typography tone="secondary" variant="bodySm">
                      {toTypeText(item)}
                    </Typography>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </Form>
      {children && <div className={styles.more}>{children}</div>}
    </section>
  )
}
