'use client'

import { useState } from 'react'

import { validateEmail } from '@utils/validators/validators'

import { apiRequest } from '@services/api/apiRequest'

import { TextField } from '@ui/TextField/TextField'
import { TextLink } from '@ui/TextLink/TextLink'

import { AuthForm } from '@components/AuthForm/AuthForm'

export const RequestLinkForm = () => {
  const [sentTo, setSentTo] = useState<string>()

  const sendLink = async (data: FormData) => {
    const email = sentTo ?? String(data.get('email')).trim()
    const error = validateEmail(email)
    if (error) {
      return { email: error }
    }
    await apiRequest('post', '/api/v1/auth/password-reset', { email })
    setSentTo(email)
  }

  return (
    <AuthForm
      footer={<TextLink href="/sign-in">Back to sign in</TextLink>}
      intro={
        sentTo
          ? `If ${sentTo} has an account, a reset link is on its way. It works for 60 minutes.`
          : 'We will email you a link to set a new one.'
      }
      onSubmit={sendLink}
      submitLabel={sentTo ? 'Send it again' : 'Send reset link'}
      submitVariant={sentTo ? 'secondary' : 'primary'}
      title={sentTo ? 'Check your email' : 'Reset your password'}
    >
      {(errors) =>
        !sentTo && (
          <TextField autoComplete="username" error={errors.email} id="email" label="Email" name="email" type="email" />
        )
      }
    </AuthForm>
  )
}
