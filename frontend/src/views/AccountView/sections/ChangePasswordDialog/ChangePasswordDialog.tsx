import { useChangePassword } from '@hooks/api/me/useChangePassword/useChangePassword'

import { Button } from '@atoms/Button/Button'

import { Dialog } from '@molecules/Dialog/Dialog'
import { TextField } from '@molecules/TextField/TextField'

import { Form } from '@organisms/Form/Form'

import { changePasswordText } from './ChangePasswordDialog.consts'
import type { IChangePasswordDialogProps } from './ChangePasswordDialog.types'
import { validatePasswordChange } from './ChangePasswordDialog.utils'

export const ChangePasswordDialog = ({ isOpen, onChanged, onClose }: IChangePasswordDialogProps) => {
  const { mutateAsync: changePassword } = useChangePassword()

  const handleChanged = () => {
    onChanged()
    onClose()
  }

  const handleSubmit = async (data: FormData) => {
    const values = {
      currentPassword: String(data.get('currentPassword')),
      newPassword: String(data.get('newPassword')),
    }
    const errors = validatePasswordChange(values)
    if (errors) {
      return errors
    }
    await changePassword(values, { onSuccess: handleChanged })
  }

  return (
    <Dialog id="change-password" isOpen={isOpen} onClose={onClose} title={changePasswordText.title}>
      <Form
        actionsLayout="dialog"
        onSubmit={handleSubmit}
        secondaryAction={
          <Button onClick={onClose} variant="secondary">
            {changePasswordText.cancel}
          </Button>
        }
        submitLabel={changePasswordText.submit}
      >
        {(errors) => (
          <>
            <TextField
              autoComplete="current-password"
              error={errors.currentPassword}
              id="current-password"
              label={changePasswordText.current}
              name="currentPassword"
              type="password"
            />
            <TextField
              autoComplete="new-password"
              error={errors.newPassword}
              hint={changePasswordText.newHint}
              id="new-password"
              label={changePasswordText.new}
              maxLength={128}
              name="newPassword"
              type="password"
            />
          </>
        )}
      </Form>
    </Dialog>
  )
}
