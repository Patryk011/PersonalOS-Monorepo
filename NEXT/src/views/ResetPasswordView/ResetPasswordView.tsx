'use client'

import { useSearchParams } from 'next/navigation'

import { NewPasswordForm } from './NewPasswordForm/NewPasswordForm'
import { RequestLinkForm } from './RequestLinkForm/RequestLinkForm'

export const ResetPasswordView = () => {
  const token = useSearchParams().get('token')

  return token ? <NewPasswordForm token={token} /> : <RequestLinkForm />
}
