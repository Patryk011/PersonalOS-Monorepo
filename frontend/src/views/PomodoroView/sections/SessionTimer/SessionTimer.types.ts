import type { useFocusTimer } from '@hooks/useFocusTimer/useFocusTimer'
import type { IFocusTimer } from '@hooks/useFocusTimer/useFocusTimer.types'

import type { TButtonVariant } from '@atoms/Button/Button.types'
import type { TIconName } from '@atoms/Icon/Icon.types'

export type TTimerAction = 'pause' | 'resume' | 'skipBreak' | 'startBreak' | 'startFocus'

export interface ISessionTimerProps {
  actions: Pick<ReturnType<typeof useFocusTimer>, 'discardSession' | 'endSession' | TTimerAction>
  timer: IFocusTimer
}

export interface ITimerButton {
  action: TTimerAction
  icon: TIconName
  label: string
  variant: TButtonVariant
}
