import type {
  ITargetDay,
  TFocusSuggestion,
  TLastWeek,
} from '@hooks/api/focusProgression/useFocusProgression/useFocusProgression.types'

export interface ISuggestionInput {
  days: ReadonlyArray<ITargetDay>
  lastWeek: TLastWeek
  suggestion: TFocusSuggestion
  workSeconds: number
}

export interface ISuggestionProps extends ISuggestionInput {
  onAccept: () => void
  onDismiss: () => void
}
