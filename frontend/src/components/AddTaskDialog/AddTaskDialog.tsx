import { planMinutes } from '@utils/planMinutes/planMinutes'
import { toDurationOptions } from '@utils/toDurationOptions/toDurationOptions'

import { Button } from '@atoms/Button/Button'

import { Dialog } from '@molecules/Dialog/Dialog'
import { SelectField } from '@molecules/SelectField/SelectField'
import { TextField } from '@molecules/TextField/TextField'

import { Form } from '@components/Form/Form'

import { defaultEstimate, longestTitle } from './AddTaskDialog.consts'
import { addTaskMessages } from './AddTaskDialog.messages'
import type { IAddTaskDialogProps } from './AddTaskDialog.types'

export const AddTaskDialog = ({ id, isOpen, messages, onAdd, onClose }: IAddTaskDialogProps) => {
  const text = { ...addTaskMessages, ...messages }

  const handleSubmit = async (data: FormData) => {
    const title = String(data.get('title')).trim()
    if (!title) {
      return { title: text.titleMissing }
    }
    await onAdd({ estimatedSeconds: Number(data.get('estimatedSeconds')) || null, title })
    onClose()
  }

  return (
    <Dialog id={id} isOpen={isOpen} onClose={onClose} title={text.submit}>
      <Form
        actionsLayout="dialog"
        onSubmit={handleSubmit}
        secondaryAction={
          <Button onClick={onClose} variant="secondary">
            {text.cancel}
          </Button>
        }
        submitLabel={text.submit}
      >
        {(errors) => (
          <>
            <TextField
              autoComplete="off"
              error={errors.title}
              id="task-title"
              label={text.title}
              maxLength={longestTitle}
              name="title"
            />
            <SelectField
              defaultValue={defaultEstimate}
              id="estimate"
              label={text.estimate}
              name="estimatedSeconds"
              options={[{ label: text.noEstimate, value: '' }, ...toDurationOptions(planMinutes, defaultEstimate)]}
            />
          </>
        )}
      </Form>
    </Dialog>
  )
}
