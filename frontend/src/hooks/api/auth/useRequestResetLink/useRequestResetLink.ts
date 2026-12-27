import { useState } from 'react'

import { useMutation } from '@tanstack/react-query'

import { validateEmail } from '@utils/validateEmail/validateEmail'

import { requestPasswordReset } from '@api/auth/auth.api'

export const useRequestResetLink = () => {
  const [sentTo, setSentTo] = useState<string>()
  const { mutateAsync: sendLink } = useMutation({ mutationFn: requestPasswordReset })

  const requestLink = async (data: FormData) => {
    const email = sentTo ?? String(data.get('email')).trim()
    const error = validateEmail(email)
    if (error) {
      return { email: error }
    }
    await sendLink({ email })
    setSentTo(email)
  }

  return { requestLink, sentTo }
}
