import { Button } from '@atoms/Button/Button'
import { Typography } from '@atoms/Typography/Typography'

import { Dialog } from '@molecules/Dialog/Dialog'

import { Form } from '@organisms/Form/Form'

import { deleteSessionText } from './DeleteSessionDialog.consts'
import type { IDeleteSessionDialogProps } from './DeleteSessionDialog.types'

export const DeleteSessionDialog = ({ onClose, onDelete, row }: IDeleteSessionDialogProps) => {
  const handleSubmit = async () => {
    await onDelete({ id: row?.session.id ?? '' })
    onClose()
  }

  return (
    <Dialog id="delete-session" isOpen={row !== undefined} onClose={onClose} title={deleteSessionText.title}>
      <Form
        actionsLayout="dialog"
        onSubmit={handleSubmit}
        secondaryAction={
          <Button onClick={onClose} variant="secondary">
            {deleteSessionText.cancel}
          </Button>
        }
        submitLabel={deleteSessionText.submit}
        submitVariant="destructive"
      >
        {() => (
          <Typography as="p" tone="secondary" variant="bodyMd">
            {deleteSessionText.description}
          </Typography>
        )}
      </Form>
    </Dialog>
  )
}
