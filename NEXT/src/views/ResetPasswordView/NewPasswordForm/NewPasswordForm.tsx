'use client'

import { useRouter } from 'next/navigation'

import { validateNewPassword } from '@utils/validators/validators'

import { apiRequest } from '@services/api/apiRequest'

import { TextField } from '@ui/TextField/TextField'
import { TextLink } from '@ui/TextLink/TextLink'

import { AuthForm } from '@components/AuthForm/AuthForm'

import type { INewPasswordFormProps } from './NewPasswordForm.types'

export const NewPasswordForm = ({ token }: INewPasswordFormProps) => {
  const router = useRouter()

  const savePassword = async (data: FormData) => {
    const password = String(data.get('password'))
    const errors = {
      password: validateNewPassword(password),
      repeated:
        data.get('repeated') === password ? undefined : 'The passwords are different. Type the second one again.',
    }
    if (errors.password || errors.repeated) {
      return errors
    }
    await apiRequest('post', '/api/v1/auth/password-reset/confirm', { password, token })
    router.replace('/sign-in')
  }

  return (
    <AuthForm
      footer={<TextLink href="/reset-password">Get a new link</TextLink>}
      onSubmit={savePassword}
      submitLabel="Save password"
      title="Set a new password"
    >
      {(errors) => (
        <>
          <TextField
            autoComplete="new-password"
            error={errors.password}
            hint="At least 10 characters"
            id="password"
            label="New password"
            maxLength={128}
            name="password"
            type="password"
          />
          <TextField
            autoComplete="new-password"
            error={errors.repeated}
            id="repeated"
            label="Repeat new password"
            maxLength={128}
            name="repeated"
            type="password"
          />
        </>
      )}
    </AuthForm>
  )
}
