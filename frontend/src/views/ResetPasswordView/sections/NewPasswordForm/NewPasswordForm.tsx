'use client'

import { useRouter } from 'next/navigation'

import { useSaveNewPassword } from '@hooks/api/auth/useSaveNewPassword/useSaveNewPassword'

import { TextLink } from '@atoms/TextLink/TextLink'

import { TextField } from '@molecules/TextField/TextField'

import { AuthForm } from '@organisms/AuthForm/AuthForm'

import { newPasswordText } from './NewPasswordForm.consts'
import type { INewPasswordFormProps } from './NewPasswordForm.types'
import { validatePasswords } from './NewPasswordForm.utils'

export const NewPasswordForm = ({ token }: INewPasswordFormProps) => {
  const router = useRouter()
  const { mutateAsync: savePassword } = useSaveNewPassword()

  const handleSubmit = async (data: FormData) => {
    const password = String(data.get('password'))
    const errors = validatePasswords(password, String(data.get('repeated')))
    if (errors) {
      return errors
    }
    await savePassword({ password, token }, { onSuccess: () => router.replace('/sign-in') })
  }

  return (
    <AuthForm
      footer={<TextLink href="/reset-password">{newPasswordText.getNewLink}</TextLink>}
      onSubmit={handleSubmit}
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
