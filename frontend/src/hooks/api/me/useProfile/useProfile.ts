import { useMutation } from '@tanstack/react-query'

import { validateEmail } from '@utils/validateEmail/validateEmail'
import { validateName } from '@utils/validateName/validateName'

import { updateMe } from '@api/me/me.api'

import { useSession } from '@hooks/useSession/useSession'

export const useProfile = () => {
  const session = useSession()
  const { mutateAsync: save } = useMutation({
    mutationFn: updateMe,
    onSuccess: (profile) => session?.update((current) => ({ ...current, profile })),
  })

  const saveProfile = async (data: FormData) => {
    const name = String(data.get('name')).trim()
    const email = String(data.get('email')).trim()
    const errors = { email: validateEmail(email), name: validateName(name) }
    if (errors.email || errors.name) {
      return errors
    }
    await save({ email, name })
  }

  return { profile: session?.data?.profile, saveProfile }
}
