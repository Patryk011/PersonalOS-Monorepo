import { useState } from 'react'

import { planMinutes } from '@utils/planMinutes/planMinutes'
import { toDurationOptions } from '@utils/toDurationOptions/toDurationOptions'
import { toIsoDay } from '@utils/toIsoDay/toIsoDay'

import { useSettings } from '@hooks/api/me/useSettings/useSettings'
import { useClock } from '@hooks/useClock/useClock'
import { useToday } from '@hooks/useToday/useToday'

import { Button } from '@atoms/Button/Button'
import { Typography } from '@atoms/Typography/Typography'

import { SelectField } from '@molecules/SelectField/SelectField'
import { TextField } from '@molecules/TextField/TextField'

import { Form } from '@organisms/Form/Form'

import { longestNote, noLinkId, sessionFormText } from './SessionForm.consts'
import type { ISessionDraft, ISessionFormProps } from './SessionForm.types'
import {
  toFirstDraft,
  toNewSession,
  toSessionChange,
  toSessionLinks,
  toSessionNote,
  validateSession,
} from './SessionForm.utils'

import styles from './SessionForm.module.scss'

export const SessionForm = ({ from, onAdd, onChange, onClose, onDelete, planItems, row, tasks }: ISessionFormProps) => {
  const { settings } = useSettings()
  const today = useToday()
  const time = useClock(settings?.timezone)
  const [firstDraft] = useState(() =>
    toFirstDraft({ from, row, timeZone: settings?.timezone, today, workSeconds: settings?.focusWorkSeconds ?? 0 }),
  )
  const [draft, setDraft] = useState(firstDraft)

  const links = toSessionLinks({ planItems, tasks }, row)

  const change = (values: Partial<ISessionDraft>) => setDraft({ ...draft, ...values })

  const handleSubmit = async () => {
    const errors = validateSession(draft, `${today && toIsoDay(today)}T${time}`)
    if (errors) {
      return errors
    }
    await (row
      ? onChange({ ...toSessionChange(draft, firstDraft, links), id: row.session.id })
      : onAdd(toNewSession(draft, links)))
    onClose()
  }

  return (
    <Form
      actionsLayout="dialog"
      onSubmit={handleSubmit}
      secondaryAction={
        row ? (
          <Button icon="trash-2" onClick={() => onDelete(row)} variant="destructive">
            {sessionFormText.delete}
          </Button>
        ) : (
          <Button onClick={onClose} variant="secondary">
            {sessionFormText.cancel}
          </Button>
        )
      }
      submitLabel={row ? sessionFormText.save : sessionFormText.add}
    >
      {(errors) => (
        <>
          {row && (
            <Typography as="p" tone="secondary" variant="bodyMd">
              {toSessionNote(row.session)}
            </Typography>
          )}
          <SelectField
            id="session-task"
            label={sessionFormText.task}
            onChange={(event) => change({ linkId: event.target.value })}
            options={[
              { label: sessionFormText.noTask, value: noLinkId },
              ...links.map(({ id, title }) => ({ label: title, value: id })),
            ]}
            value={draft.linkId}
          />
          <div className={styles.when}>
            {!row && (
              <TextField
                error={errors.date}
                id="session-date"
                label={sessionFormText.date}
                name="date"
                onChange={(event) => change({ date: event.target.value })}
                type="date"
                value={draft.date}
              />
            )}
            <TextField
              error={errors.startTime}
              id="session-start"
              label={sessionFormText.start}
              name="startTime"
              onChange={(event) => change({ startTime: event.target.value })}
              type="time"
              value={draft.startTime}
            />
            <SelectField
              id="session-length"
              label={sessionFormText.length}
              onChange={(event) => change({ minutes: Number(event.target.value) / 60 })}
              options={toDurationOptions(planMinutes, firstDraft.minutes * 60)}
              value={draft.minutes * 60}
            />
          </div>
          <TextField
            autoComplete="off"
            error={errors.note}
            id="session-note"
            label={sessionFormText.note}
            maxLength={longestNote}
            name="note"
            onChange={(event) => change({ note: event.target.value })}
            value={draft.note}
          />
        </>
      )}
    </Form>
  )
}
