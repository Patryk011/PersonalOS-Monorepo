import type { IFocusLink } from '@hooks/useFocusTimer/useFocusTimer.types'

export interface IChooseTaskDialogProps {
  isOpen: boolean
  linkId: string
  links: ReadonlyArray<IFocusLink>
  onChoose: (linkId: string) => void
  onClose: () => void
}
