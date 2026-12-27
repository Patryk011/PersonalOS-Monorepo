import { useMutation } from '@tanstack/react-query'

import { exportMe } from '@api/me/me.api'

export const useExport = () => useMutation({ mutationFn: exportMe })
