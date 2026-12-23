'use client'

import { useRouter } from 'next/navigation'

import { validateEmail } from '@utils/validateEmail/validateEmail'

import { apiRequest } from '@services/api/apiRequest'

import { TextField } from '@ui/TextField/TextField'
import { TextLink } from '@ui/TextLink/TextLink'
import { Typography } from '@ui/Typography/Typography'

import { AuthForm } from '@components/AuthForm/AuthForm'

import { signInText } from './SignInView.consts'

export const SignInView = () => {
  const router = useRouter()

  const signIn = async (data: FormData) => {
    const email = String(data.get('email')).trim()
    const password = String(data.get('password'))
    const errors = { email: validateEmail(email), password: password ? undefined : signInText.passwordMissing }
    if (errors.email || errors.password) {
      return errors
    }
    await apiRequest('post', '/api/v1/auth/login', { email, password })
    router.replace('/dashboard')
  }

  return (
    <AuthForm
      footer={
        <>
          <TextLink href="/reset-password">{signInText.forgotPassword}</TextLink>
          <Typography as="p" tone="secondary" variant="bodyMd">
            {signInText.newHere} <TextLink href="/register">{signInText.createAccount}</TextLink>
          </Typography>
        </>
      }
      onSubmit={signIn}
      submitLabel={signInText.submit}
      title={signInText.title}
    >
      {(errors) => (
        <>
          <TextField
            autoComplete="username"
            error={errors.email}
            id="email"
            label={signInText.email}
            name="email"
            type="email"
          />
          <TextField
            autoComplete="current-password"
            error={errors.password}
            id="password"
            label={signInText.password}
            name="password"
            type="password"
          />
        </>
      )}
    </AuthForm>
  )
}
