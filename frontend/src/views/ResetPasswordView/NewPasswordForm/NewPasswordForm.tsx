'use client'

import { useRouter } from 'next/navigation'

import { validateNewPassword } from '@utils/validateNewPassword/validateNewPassword'

import { apiRequest } from '@services/api/apiRequest'

import { TextField } from '@ui/TextField/TextField'
import { TextLink } from '@ui/TextLink/TextLink'

import { AuthForm } from '@components/AuthForm/AuthForm'

import { newPasswordText } from './NewPasswordForm.consts'
import type { INewPasswordFormProps } from './NewPasswordForm.types'

export const NewPasswordForm = ({ token }: INewPasswordFormProps) => {
  const router = useRouter()

  const savePassword = async (data: FormData) => {
    const password = String(data.get('password'))
    const errors = {
      password: validateNewPassword(password),
      repeated: data.get('repeated') === password ? undefined : newPasswordText.passwordsDiffer,
    }
    if (errors.password || errors.repeated) {
      return errors
    }
    await apiRequest('post', '/api/v1/auth/password-reset/confirm', { password, token })
    router.replace('/sign-in')
  }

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
