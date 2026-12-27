import { useMutation } from '@tanstack/react-query'

import { confirmPasswordReset } from '@api/auth/auth.api'

export const useSaveNewPassword = () => useMutation({ mutationFn: confirmPasswordReset })
