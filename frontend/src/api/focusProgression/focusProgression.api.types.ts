import type { paths } from '@api/schema'

export type TGetFocusProgressionResponse =
  paths['/api/v1/focus/progression']['get']['responses']['200']['content']['application/json']

export type TAcceptFocusSuggestionParams =
  paths['/api/v1/focus/progression/suggestions/{id}/accept']['post']['parameters']['path']

export type TAcceptFocusSuggestionResponse =
  paths['/api/v1/focus/progression/suggestions/{id}/accept']['post']['responses']['200']['content']['application/json']

export type TDismissFocusSuggestionParams =
  paths['/api/v1/focus/progression/suggestions/{id}/dismiss']['post']['parameters']['path']

export type TPlanFocusDeloadWeekParams =
  paths['/api/v1/focus/progression/deload-week']['put']['requestBody']['content']['application/json']

export type TPlanFocusDeloadWeekResponse =
  paths['/api/v1/focus/progression/deload-week']['put']['responses']['200']['content']['application/json']
