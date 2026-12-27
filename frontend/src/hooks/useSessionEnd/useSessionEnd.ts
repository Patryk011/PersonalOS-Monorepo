import { use } from 'react'

import { AlarmContext } from '@providers/AlarmProvider/AlarmProvider'

export const useSessionEnd = () => use(AlarmContext)?.alarm
