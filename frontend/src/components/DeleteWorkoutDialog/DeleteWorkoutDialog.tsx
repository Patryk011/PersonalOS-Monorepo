import { Button } from '@ui/Button/Button'
import { Typography } from '@ui/Typography/Typography'

import { Dialog } from '../Dialog/Dialog'
import { Form } from '../Form/Form'
import { deleteWorkoutDialogMessages } from './DeleteWorkoutDialog.messages'
import type { IDeleteWorkoutDialogProps } from './DeleteWorkoutDialog.types'

export const DeleteWorkoutDialog = ({ isOpen, messages, onClose, onDelete }: IDeleteWorkoutDialogProps) => {
  const { cancel, description, submit, title } = { ...deleteWorkoutDialogMessages, ...messages }

  const handleSubmit = async () => {
    await onDelete()
    onClose()
  }

  return (
    <Dialog id="delete-workout" isOpen={isOpen} onClose={onClose} title={title}>
      <Form
        actionsLayout="dialog"
        onSubmit={handleSubmit}
        secondaryAction={
          <Button onClick={onClose} variant="secondary">
            {cancel}
          </Button>
        }
        submitLabel={submit}
        submitVariant="destructive"
      >
        {() => (
          <Typography as="p" tone="secondary" variant="bodyMd">
            {description}
          </Typography>
        )}
      </Form>
    </Dialog>
  )
}
