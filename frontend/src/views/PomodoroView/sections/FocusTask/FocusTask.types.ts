import type { IFocusLink, IFocusTask } from '@hooks/useFocusTimer/useFocusTimer.types'

export interface IFocusTaskProps {
  links: ReadonlyArray<IFocusLink>
  onChoose: (linkId: string) => void
  onToggle: () => void
  task: IFocusTask
}
