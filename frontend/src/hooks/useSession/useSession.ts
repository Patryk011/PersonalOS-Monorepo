import { use } from 'react'

import { SessionContext } from '@providers/SessionProvider/SessionProvider'

export const useSession = () => use(SessionContext)
