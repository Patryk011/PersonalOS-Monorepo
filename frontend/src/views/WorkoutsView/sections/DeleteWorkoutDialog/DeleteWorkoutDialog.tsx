import { Button } from '@ui/Button/Button'
import { Typography } from '@ui/Typography/Typography'

import { Dialog } from '@components/Dialog/Dialog'
import { Form } from '@components/Form/Form'

import { deleteWorkoutText } from './DeleteWorkoutDialog.consts'
import type { IDeleteWorkoutDialogProps } from './DeleteWorkoutDialog.types'

export const DeleteWorkoutDialog = ({ isOpen, onClose, onDelete }: IDeleteWorkoutDialogProps) => {
  const handleSubmit = async () => {
    await onDelete()
    onClose()
  }

  return (
    <Dialog id="delete-workout" isOpen={isOpen} onClose={onClose} title={deleteWorkoutText.title}>
      <Form
        actionsLayout="dialog"
        onSubmit={handleSubmit}
        secondaryAction={
          <Button onClick={onClose} variant="secondary">
            {deleteWorkoutText.cancel}
          </Button>
        }
        submitLabel={deleteWorkoutText.submit}
        submitVariant="destructive"
      >
        {() => (
          <Typography as="p" tone="secondary" variant="bodyMd">
            {deleteWorkoutText.description}
          </Typography>
        )}
      </Form>
    </Dialog>
  )
}
