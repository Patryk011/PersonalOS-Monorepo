import { useState } from 'react'

import { planMinutes } from '@utils/planMinutes/planMinutes'
import { toDurationOptions } from '@utils/toDurationOptions/toDurationOptions'

import { Button } from '@atoms/Button/Button'

import { Choices } from '@molecules/Choices/Choices'
import { SelectField } from '@molecules/SelectField/SelectField'
import { TextField } from '@molecules/TextField/TextField'

import { Form } from '@components/Form/Form'

import { itemFormText, longestTitle, typeOptions } from './ItemForm.consts'
import type { IItemFormProps, TItemDraft } from './ItemForm.types'
import { toEndTime, validateItem } from './ItemForm.utils'

import styles from './ItemForm.module.scss'

export const ItemForm = ({ initialDraft, kind, onClose, onSave, submitLabel }: IItemFormProps) => {
  const [draft, setDraft] = useState(initialDraft)

  const isFull = kind === 'add' || kind === 'edit'

  const change = (values: Partial<TItemDraft>) => setDraft({ ...draft, ...values })

  const handleSubmit = async () => {
    const errors = validateItem(draft)
    if (errors) {
      return errors
    }
    await onSave(draft)
    onClose()
  }

  return (
    <Form
      actionsLayout="dialog"
      onSubmit={handleSubmit}
      secondaryAction={
        <Button onClick={onClose} variant="secondary">
          {itemFormText.cancel}
        </Button>
      }
      submitLabel={submitLabel}
    >
      {(errors) => (
        <>
          {isFull && (
            <>
              <Choices
                legend={itemFormText.type}
                name="type"
                onChange={(type) => change({ type })}
                options={typeOptions}
                value={draft.type}
              />
              <TextField
                autoComplete="off"
                error={errors.title}
                id="title"
                label={itemFormText.title}
                maxLength={longestTitle}
                name="title"
                onChange={(event) => change({ title: event.target.value })}
                value={draft.title}
              />
            </>
          )}
          {kind !== 'duration' && (
            <div className={styles.when}>
              <TextField
                error={errors.date}
                id="date"
                label={itemFormText.date}
                name="date"
                onChange={(event) => change({ date: event.target.value })}
                type="date"
                value={draft.date}
              />
              <TextField
                error={errors.startTime}
                id="start-time"
                label={itemFormText.start}
                name="startTime"
                onChange={(event) => change({ startTime: event.target.value })}
                type="time"
                value={draft.startTime}
              />
            </div>
          )}
          {kind !== 'move' && (
            <SelectField
              hint={draft.startTime && `${itemFormText.endsAt} ${toEndTime(draft)}`}
              id="duration"
              label={itemFormText.duration}
              onChange={(event) => change({ durationSeconds: Number(event.target.value) })}
              options={toDurationOptions(planMinutes, draft.durationSeconds)}
              value={draft.durationSeconds}
            />
          )}
        </>
      )}
    </Form>
  )
}
