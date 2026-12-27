'use client'

import { useRouter } from 'next/navigation'

import { hasEmail } from '@utils/hasEmail/hasEmail'
import { hasRegistration } from '@utils/hasRegistration/hasRegistration'

import { useSignIn } from '@hooks/api/auth/useSignIn/useSignIn'

import { TextLink } from '@atoms/TextLink/TextLink'
import { Typography } from '@atoms/Typography/Typography'

import { TextField } from '@molecules/TextField/TextField'

import { AuthForm } from '@organisms/AuthForm/AuthForm'
import { DemoButton } from '@organisms/DemoButton/DemoButton'

import { signInText } from './SignInView.consts'
import { validateSignIn } from './SignInView.utils'

export const SignInView = () => {
  const router = useRouter()
  const { mutateAsync: signIn } = useSignIn()

  const handleSubmit = async (data: FormData) => {
    const values = { email: String(data.get('email')).trim(), password: String(data.get('password')) }
    const errors = validateSignIn(values)
    if (errors) {
      return errors
    }
    await signIn(values, { onSuccess: () => router.replace('/dashboard') })
  }

  return (
    <AuthForm
      footer={
        <>
          {hasEmail && <TextLink href="/reset-password">{signInText.forgotPassword}</TextLink>}
          <DemoButton />
          {hasRegistration && (
            <Typography as="p" tone="secondary" variant="bodyMd">
              {signInText.newHere} <TextLink href="/register">{signInText.createAccount}</TextLink>
            </Typography>
          )}
        </>
      }
      onSubmit={handleSubmit}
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
