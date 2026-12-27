import { useEffect } from 'react'

import { useRouter } from 'next/navigation'

export const useSetupRedirect = (needsSetup: boolean) => {
  const router = useRouter()

  useEffect(() => {
    if (needsSetup) {
      router.replace('/onboarding')
    }
  }, [needsSetup, router])
}
