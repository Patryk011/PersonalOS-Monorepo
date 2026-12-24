import { planMinutes } from '@utils/planMinutes/planMinutes'
import { toDurationOptions } from '@utils/toDurationOptions/toDurationOptions'

import { Button } from '@ui/Button/Button'
import { TextField } from '@ui/TextField/TextField'

import { Dialog } from '@components/Dialog/Dialog'
import { Form } from '@components/Form/Form'
import { SelectField } from '@components/SelectField/SelectField'

import { addTaskText, longestTitle, noEstimate } from './AddTaskDialog.consts'
import type { IAddTaskDialogProps } from './AddTaskDialog.types'

export const AddTaskDialog = ({ isOpen, onAdd, onClose }: IAddTaskDialogProps) => {
  const handleSubmit = async (data: FormData) => {
    const title = String(data.get('title')).trim()
    if (!title) {
      return { title: addTaskText.titleMissing }
    }
    await onAdd({ estimatedSeconds: Number(data.get('estimatedSeconds')) || null, title })
    onClose()
  }

  return (
    <Dialog id="add-task" isOpen={isOpen} onClose={onClose} title={addTaskText.submit}>
      <Form
        actionsLayout="dialog"
        onSubmit={handleSubmit}
        secondaryAction={
          <Button onClick={onClose} variant="secondary">
            {addTaskText.cancel}
          </Button>
        }
        submitLabel={addTaskText.submit}
      >
        {(errors) => (
          <>
            <TextField
              autoComplete="off"
              error={errors.title}
              id="task-title"
              label={addTaskText.title}
              maxLength={longestTitle}
              name="title"
            />
            <SelectField
              defaultValue={1800}
              id="estimate"
              label={addTaskText.estimate}
              name="estimatedSeconds"
              options={[noEstimate, ...toDurationOptions(planMinutes, 1800)]}
            />
          </>
        )}
      </Form>
    </Dialog>
  )
}
