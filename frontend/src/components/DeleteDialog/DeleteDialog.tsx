import { Button } from '@ui/Button/Button'
import { Typography } from '@ui/Typography/Typography'

import { Dialog } from '../Dialog/Dialog'
import { Form } from '../Form/Form'
import { deleteDialogMessages } from './DeleteDialog.messages'
import type { IDeleteDialogProps } from './DeleteDialog.types'

export const DeleteDialog = ({ description, id, isOpen, messages, onClose, onDelete, title }: IDeleteDialogProps) => {
  const { cancel, submit } = { ...deleteDialogMessages, ...messages }

  const handleSubmit = async () => {
    await onDelete()
    onClose()
  }

  return (
    <Dialog id={id} isOpen={isOpen} onClose={onClose} title={title}>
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
