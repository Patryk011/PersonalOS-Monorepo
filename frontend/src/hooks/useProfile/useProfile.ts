import { validateEmail } from '@utils/validateEmail/validateEmail'
import { validateName } from '@utils/validateName/validateName'

import { apiRequest } from '@services/api/apiRequest'

import { useSession } from '../useSession/useSession'

export const useProfile = () => {
  const session = useSession()

  const saveProfile = async (data: FormData) => {
    const name = String(data.get('name')).trim()
    const email = String(data.get('email')).trim()
    const errors = { email: validateEmail(email), name: validateName(name) }
    if (errors.email || errors.name) {
      return errors
    }
    const profile = await apiRequest('patch', '/api/v1/me', { email, name })
    session?.update((current) => ({ ...current, profile }))
  }

  return { profile: session?.data?.profile, saveProfile }
}
