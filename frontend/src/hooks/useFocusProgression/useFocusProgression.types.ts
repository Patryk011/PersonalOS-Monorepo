import type { TSchemas } from '@services/api/api.types'

import type { targetDays } from './useFocusProgression.consts'

export type TTargetDayKey = (typeof targetDays)[number]['key']

export type TDayTargets = Record<TTargetDayKey, number>

export type TFocusTargets = Pick<TSchemas['FocusTargetResponse'], 'peakDaySeconds' | TTargetDayKey>

export type TFocusSuggestion = TSchemas['FocusProgressionSuggestionResponse']

export type TDeloadWeek = TSchemas['FocusDeloadWeekResponse']

export type TLastWeek = TSchemas['FocusProgressionLastWeekResponse']

export interface IFocusProgression {
  deloadWeek: null | TDeloadWeek
  lastWeek: TLastWeek
  suggestion: null | TFocusSuggestion
  suggestionBase: TFocusTargets
  targets: TFocusTargets
}

export interface ITargetDay {
  key: TTargetDayKey
  name: string
  seconds: number
}
