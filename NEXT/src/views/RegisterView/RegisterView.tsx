'use client'

import { useRouter } from 'next/navigation'

import { validateEmail } from '@utils/validateEmail/validateEmail'
import { validateNewPassword } from '@utils/validateNewPassword/validateNewPassword'

import { apiRequest } from '@services/api/apiRequest'

import { TextField } from '@ui/TextField/TextField'
import { TextLink } from '@ui/TextLink/TextLink'
import { Typography } from '@ui/Typography/Typography'

import { AuthForm } from '@components/AuthForm/AuthForm'

import { registerText } from './RegisterView.consts'

export const RegisterView = () => {
  const router = useRouter()

  const register = async (data: FormData) => {
    const name = String(data.get('name')).trim()
    const email = String(data.get('email')).trim()
    const password = String(data.get('password'))
    const errors = {
      email: validateEmail(email),
      name: name ? undefined : registerText.nameMissing,
      password: validateNewPassword(password),
    }
    if (errors.email || errors.name || errors.password) {
      return errors
    }
    await apiRequest('post', '/api/v1/auth/register', { email, name, password })
    router.replace('/dashboard')
  }

  return (
    <AuthForm
      footer={
        <Typography as="p" tone="secondary" variant="bodyMd">
          {registerText.hasAccount} <TextLink href="/sign-in">{registerText.signIn}</TextLink>
        </Typography>
      }
      onSubmit={register}
      submitLabel={registerText.submit}
      title={registerText.title}
    >
      {(errors) => (
        <>
          <TextField
            autoComplete="name"
            error={errors.name}
            id="name"
            label={registerText.name}
            maxLength={100}
            name="name"
          />
          <TextField
            autoComplete="username"
            error={errors.email}
            id="email"
            label={registerText.email}
            name="email"
            type="email"
          />
          <TextField
            autoComplete="new-password"
            error={errors.password}
            hint={registerText.passwordHint}
            id="password"
            label={registerText.password}
            maxLength={128}
            name="password"
            type="password"
          />
        </>
      )}
    </AuthForm>
  )
}
