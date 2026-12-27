import { useMutation } from '@tanstack/react-query'

import { requestPasswordReset } from '@api/auth/auth.api'

export const useRequestResetLink = () => useMutation({ mutationFn: requestPasswordReset })
