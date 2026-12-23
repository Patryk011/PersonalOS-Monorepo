'use client'

import { useRouter } from 'next/navigation'

import { validateEmail, validateNewPassword } from '@utils/validators/validators'

import { apiRequest } from '@services/api/apiRequest'

import { TextField } from '@ui/TextField/TextField'
import { TextLink } from '@ui/TextLink/TextLink'
import { Typography } from '@ui/Typography/Typography'

import { AuthForm } from '@components/AuthForm/AuthForm'

export const RegisterView = () => {
  const router = useRouter()

  const register = async (data: FormData) => {
    const name = String(data.get('name')).trim()
    const email = String(data.get('email')).trim()
    const password = String(data.get('password'))
    const errors = {
      email: validateEmail(email),
      name: name ? undefined : 'Enter your name',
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
          Already have an account? <TextLink href="/sign-in">Sign in</TextLink>
        </Typography>
      }
      onSubmit={register}
      submitLabel="Create account"
      title="Create an account"
    >
      {(errors) => (
        <>
          <TextField autoComplete="name" error={errors.name} id="name" label="Name" maxLength={100} name="name" />
          <TextField autoComplete="username" error={errors.email} id="email" label="Email" name="email" type="email" />
          <TextField
            autoComplete="new-password"
            error={errors.password}
            hint="At least 10 characters"
            id="password"
            label="Password"
            maxLength={128}
            name="password"
            type="password"
          />
        </>
      )}
    </AuthForm>
  )
}
