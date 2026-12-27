import { useMutation } from '@tanstack/react-query'

import { toIsoDay } from '@utils/toIsoDay/toIsoDay'

import { exportMe } from '@api/me/me.api'

import { saveFile } from './useExport.utils'

export const useExport = () => {
  const { isPending, mutate, status } = useMutation({
    mutationFn: exportMe,
    onSuccess: (file) => saveFile(file, `personal-os-${toIsoDay(new Date())}.zip`),
  })

  return { exportData: () => !isPending && mutate(), status }
}
