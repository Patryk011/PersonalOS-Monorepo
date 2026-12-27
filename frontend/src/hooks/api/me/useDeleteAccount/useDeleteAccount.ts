import { useMutation } from '@tanstack/react-query'

import { deleteMe } from '@api/me/me.api'

export const useDeleteAccount = () => useMutation({ mutationFn: deleteMe })
