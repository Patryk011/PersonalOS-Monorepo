import { useState } from 'react'

import { useRouter } from 'next/navigation'

import { toIsoDay } from '@utils/toIsoDay/toIsoDay'

import { apiDownload } from '@services/api/apiDownload'
import { isSignedOut } from '@services/api/isSignedOut'

import type { TExportStatus } from './useExport.types'
import { saveFile } from './useExport.utils'

export const useExport = () => {
  const router = useRouter()

  const [status, setStatus] = useState<TExportStatus>()

  const exportData = async () => {
    if (status === 'pending') {
      return
    }
    setStatus('pending')
    try {
      saveFile(await apiDownload('/api/v1/me/export'), `personal-os-${toIsoDay(new Date())}.zip`)
      setStatus('saved')
    } catch (error) {
      if (isSignedOut(error)) {
        router.replace('/sign-in')
        return
      }
      setStatus('failed')
    }
  }

  return { exportData, status }
}
