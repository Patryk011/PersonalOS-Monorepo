'use client'

import { useSaveNewPassword } from '@hooks/api/auth/useSaveNewPassword/useSaveNewPassword'

import { TextLink } from '@atoms/TextLink/TextLink'

import { TextField } from '@molecules/TextField/TextField'

import { AuthForm } from '@organisms/AuthForm/AuthForm'

import { newPasswordText } from './NewPasswordForm.consts'
import type { INewPasswordFormProps } from './NewPasswordForm.types'

export const NewPasswordForm = ({ token }: INewPasswordFormProps) => {
  const savePassword = useSaveNewPassword(token)

  return (
    <AuthForm
      footer={<TextLink href="/reset-password">{newPasswordText.getNewLink}</TextLink>}
      onSubmit={savePassword}
      submitLabel={newPasswordText.submit}
      title={newPasswordText.title}
    >
      {(errors) => (
        <>
          <TextField
            autoComplete="new-password"
            error={errors.password}
            hint={newPasswordText.passwordHint}
            id="password"
            label={newPasswordText.password}
            maxLength={128}
            name="password"
            type="password"
          />
          <TextField
            autoComplete="new-password"
            error={errors.repeated}
            id="repeated"
            label={newPasswordText.repeated}
            maxLength={128}
            name="repeated"
            type="password"
          />
        </>
      )}
    </AuthForm>
  )
}
