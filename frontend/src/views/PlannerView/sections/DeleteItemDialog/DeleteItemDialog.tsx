import { Button } from '@atoms/Button/Button'
import { Typography } from '@atoms/Typography/Typography'

import { Dialog } from '@molecules/Dialog/Dialog'

import { Form } from '@organisms/Form/Form'

import { deleteItemText } from './DeleteItemDialog.consts'
import type { IDeleteItemDialogProps } from './DeleteItemDialog.types'

export const DeleteItemDialog = ({ item, onClose, onDelete }: IDeleteItemDialogProps) => {
  const handleSubmit = async () => {
    await onDelete({ id: item?.id ?? '' })
    onClose()
  }

  return (
    <Dialog id="delete-item" isOpen={item !== undefined} onClose={onClose} title={deleteItemText.title}>
      <Form
        actionsLayout="dialog"
        onSubmit={handleSubmit}
        secondaryAction={
          <Button onClick={onClose} variant="secondary">
            {deleteItemText.cancel}
          </Button>
        }
        submitLabel={deleteItemText.submit}
        submitVariant="destructive"
      >
        {() => (
          <Typography as="p" tone="secondary" variant="bodyMd">
            “{item?.title}” {deleteItemText.description}
          </Typography>
        )}
      </Form>
    </Dialog>
  )
}
