import { useMutation } from '@tanstack/react-query'

import { changePassword } from '@api/me/me.api'

export const useChangePassword = () => useMutation({ mutationFn: changePassword })
