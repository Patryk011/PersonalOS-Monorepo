import type { useFocusTimer } from '@hooks/useFocusTimer/useFocusTimer'
import type { IFocusTimer } from '@hooks/useFocusTimer/useFocusTimer.types'

import type { TButtonVariant } from '@ui/Button/Button.types'
import type { TIconName } from '@ui/Icon/Icon.types'

export type TTimerAction = 'endSession' | 'pause' | 'resume' | 'skipBreak' | 'startBreak' | 'startFocus'

export interface ISessionTimerProps {
  actions: Pick<ReturnType<typeof useFocusTimer>, TTimerAction>
  timer: IFocusTimer
}

export interface ITimerButton {
  action: TTimerAction
  icon: TIconName
  label: string
  variant: TButtonVariant
}
