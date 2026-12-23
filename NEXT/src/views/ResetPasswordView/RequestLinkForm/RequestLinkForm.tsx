'use client'

import { useState } from 'react'

import { validateEmail } from '@utils/validateEmail/validateEmail'

import { apiRequest } from '@services/api/apiRequest'

import { TextField } from '@ui/TextField/TextField'
import { TextLink } from '@ui/TextLink/TextLink'

import { AuthForm } from '@components/AuthForm/AuthForm'

import { linkSentText, requestLinkText } from './RequestLinkForm.consts'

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
      footer={<TextLink href="/sign-in">{requestLinkText.backToSignIn}</TextLink>}
      intro={sentTo ? linkSentText.intro(sentTo) : requestLinkText.intro}
      onSubmit={sendLink}
      submitLabel={sentTo ? linkSentText.submit : requestLinkText.submit}
      submitVariant={sentTo ? 'secondary' : 'primary'}
      title={sentTo ? linkSentText.title : requestLinkText.title}
    >
      {(errors) =>
        !sentTo && (
          <TextField
            autoComplete="username"
            error={errors.email}
            id="email"
            label={requestLinkText.email}
            name="email"
            type="email"
          />
        )
      }
    </AuthForm>
  )
}
