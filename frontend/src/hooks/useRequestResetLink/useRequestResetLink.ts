import { useState } from 'react'

import { validateEmail } from '@utils/validateEmail/validateEmail'

import { apiRequest } from '@services/api/apiRequest'

export const useRequestResetLink = () => {
  const [sentTo, setSentTo] = useState<string>()

  const requestLink = async (data: FormData) => {
    const email = sentTo ?? String(data.get('email')).trim()
    const error = validateEmail(email)
    if (error) {
      return { email: error }
    }
    await apiRequest('post', '/api/v1/auth/password-reset', { email })
    setSentTo(email)
  }

  return { requestLink, sentTo }
}
