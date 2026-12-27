import { useState } from 'react'

import { useRouter } from 'next/navigation'

import { useDeleteAccount } from '@hooks/api/me/useDeleteAccount/useDeleteAccount'

import { Button } from '@atoms/Button/Button'
import { Typography } from '@atoms/Typography/Typography'

import { Dialog } from '@molecules/Dialog/Dialog'
import { TextField } from '@molecules/TextField/TextField'

import { Form } from '@organisms/Form/Form'

import { deleteAccountText, deleteConfirmation } from './DeleteAccountDialog.consts'
import type { IDeleteAccountDialogProps } from './DeleteAccountDialog.types'

export const DeleteAccountDialog = ({ isOpen, onClose }: IDeleteAccountDialogProps) => {
  const router = useRouter()
  const { mutateAsync: deleteAccount } = useDeleteAccount()
  const [confirmation, setConfirmation] = useState('')

  const handleSubmit = async () => {
    await deleteAccount({ confirmation }, { onSuccess: () => router.replace('/sign-in') })
  }

  const handleClose = () => {
    setConfirmation('')
    onClose()
  }

  return (
    <Dialog id="delete-account" isOpen={isOpen} onClose={handleClose} title={deleteAccountText.title}>
      <Typography as="p" tone="secondary" variant="bodyMd">
        {deleteAccountText.description}
      </Typography>
      <Form
        actionsLayout="dialog"
        isSubmitDisabled={confirmation !== deleteConfirmation}
        onSubmit={handleSubmit}
        secondaryAction={
          <Button onClick={handleClose} variant="secondary">
            {deleteAccountText.cancel}
          </Button>
        }
        submitLabel={deleteAccountText.submit}
        submitVariant="destructive"
      >
        {(errors) => (
          <TextField
            autoComplete="off"
            error={errors.confirmation}
            id="confirmation"
            label={deleteAccountText.confirmation}
            name="confirmation"
            onChange={(event) => setConfirmation(event.target.value)}
            value={confirmation}
          />
        )}
      </Form>
    </Dialog>
  )
}
