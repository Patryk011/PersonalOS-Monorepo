'use client'

import { useSignIn } from '@hooks/useSignIn/useSignIn'

import { TextField } from '@ui/TextField/TextField'
import { TextLink } from '@ui/TextLink/TextLink'
import { Typography } from '@ui/Typography/Typography'

import { AuthForm } from '@components/AuthForm/AuthForm'

import { signInText } from './SignInView.consts'

export const SignInView = () => {
  const signIn = useSignIn()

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
