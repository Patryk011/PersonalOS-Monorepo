'use client'

import { useResetToken } from '@hooks/useResetToken/useResetToken'

import { NewPasswordForm } from './sections/NewPasswordForm/NewPasswordForm'
import { RequestLinkForm } from './sections/RequestLinkForm/RequestLinkForm'

export const ResetPasswordView = () => {
  const token = useResetToken()

  return token ? <NewPasswordForm token={token} /> : <RequestLinkForm />
}
