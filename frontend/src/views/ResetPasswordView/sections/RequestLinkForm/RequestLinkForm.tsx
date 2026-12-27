'use client'

import { useState } from 'react'

import { validateEmail } from '@utils/validateEmail/validateEmail'

import { useRequestResetLink } from '@hooks/api/auth/useRequestResetLink/useRequestResetLink'

import { TextLink } from '@atoms/TextLink/TextLink'

import { TextField } from '@molecules/TextField/TextField'

import { AuthForm } from '@organisms/AuthForm/AuthForm'

import { linkSentText, requestLinkText } from './RequestLinkForm.consts'

export const RequestLinkForm = () => {
  const { mutateAsync: requestLink } = useRequestResetLink()
  const [sentTo, setSentTo] = useState<string>()

  const handleSubmit = async (data: FormData) => {
    const email = sentTo ?? String(data.get('email')).trim()
    const error = validateEmail(email)
    if (error) {
      return { email: error }
    }
    await requestLink({ email }, { onSuccess: () => setSentTo(email) })
  }

  return (
    <AuthForm
      footer={<TextLink href="/sign-in">{requestLinkText.backToSignIn}</TextLink>}
      intro={sentTo ? linkSentText.intro.replace('{email}', () => sentTo) : requestLinkText.intro}
      onSubmit={handleSubmit}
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
