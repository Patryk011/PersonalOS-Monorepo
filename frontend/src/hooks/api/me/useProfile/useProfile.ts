import { useMutation } from '@tanstack/react-query'

import { updateMe } from '@api/me/me.api'

import { useSession } from '@hooks/useSession/useSession'

export const useProfile = () => {
  const session = useSession()
  const { mutateAsync: saveProfile } = useMutation({
    mutationFn: updateMe,
    onSuccess: (profile) => session?.update((current) => ({ ...current, profile })),
  })

  return { profile: session?.data?.profile, saveProfile }
}
