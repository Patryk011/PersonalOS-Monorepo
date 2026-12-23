'use client'

import { useRouter } from 'next/navigation'

import { validateEmail } from '@utils/validators/validators'

import { apiRequest } from '@services/api/apiRequest'

import { TextField } from '@ui/TextField/TextField'
import { TextLink } from '@ui/TextLink/TextLink'
import { Typography } from '@ui/Typography/Typography'

import { AuthForm } from '@components/AuthForm/AuthForm'

export const SignInView = () => {
  const router = useRouter()

  const signIn = async (data: FormData) => {
    const email = String(data.get('email')).trim()
    const password = String(data.get('password'))
    const errors = { email: validateEmail(email), password: password ? undefined : 'Enter your password' }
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
          <TextLink href="/reset-password">Forgot your password?</TextLink>
          <Typography as="p" tone="secondary" variant="bodyMd">
            New here? <TextLink href="/register">Create an account</TextLink>
          </Typography>
        </>
      }
      onSubmit={signIn}
      submitLabel="Sign in"
      title="Sign in"
    >
      {(errors) => (
        <>
          <TextField autoComplete="username" error={errors.email} id="email" label="Email" name="email" type="email" />
          <TextField
            autoComplete="current-password"
            error={errors.password}
            id="password"
            label="Password"
            name="password"
            type="password"
          />
        </>
      )}
    </AuthForm>
  )
}
