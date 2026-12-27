'use client'

import { useRouter } from 'next/navigation'

import { hasRegistration } from '@utils/hasRegistration/hasRegistration'

import { useRegister } from '@hooks/api/auth/useRegister/useRegister'

import { TextLink } from '@atoms/TextLink/TextLink'
import { Typography } from '@atoms/Typography/Typography'

import { TextField } from '@molecules/TextField/TextField'

import { AuthForm } from '@organisms/AuthForm/AuthForm'
import { DemoButton } from '@organisms/DemoButton/DemoButton'

import { registerText } from './RegisterView.consts'
import { validateAccount } from './RegisterView.utils'

export const RegisterView = () => {
  const router = useRouter()
  const { mutateAsync: register } = useRegister()

  const handleSubmit = async (data: FormData) => {
    const account = {
      email: String(data.get('email')).trim(),
      name: String(data.get('name')).trim(),
      password: String(data.get('password')),
    }
    const errors = validateAccount(account)
    if (errors) {
      return errors
    }
    await register(account, { onSuccess: () => router.replace('/onboarding') })
  }

  const signInLink = (
    <Typography as="p" tone="secondary" variant="bodyMd">
      {registerText.hasAccount} <TextLink href="/sign-in">{registerText.signIn}</TextLink>
    </Typography>
  )

  if (!hasRegistration) {
    return (
      <>
        <Typography as="h1" variant="headingXl">
          {registerText.closedTitle}
        </Typography>
        <Typography as="p" tone="secondary" variant="bodyMd">
          {registerText.closed}
        </Typography>
        <DemoButton />
        {signInLink}
      </>
    )
  }

  return (
    <AuthForm footer={signInLink} onSubmit={handleSubmit} submitLabel={registerText.submit} title={registerText.title}>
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
