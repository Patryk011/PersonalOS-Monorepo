import type { paths } from '@api/schema'

export type TGetHabitsParams = paths['/api/v1/habits']['get']['parameters']['query']

export type TGetHabitsResponse = paths['/api/v1/habits']['get']['responses']['200']['content']['application/json']

export type TCreateHabitParams = paths['/api/v1/habits']['post']['requestBody']['content']['application/json']

export type TCreateHabitResponse = paths['/api/v1/habits']['post']['responses']['201']['content']['application/json']

export type TUpdateHabitParams = paths['/api/v1/habits/{id}']['put']['parameters']['path'] &
  paths['/api/v1/habits/{id}']['put']['requestBody']['content']['application/json']

export type TUpdateHabitResponse =
  paths['/api/v1/habits/{id}']['put']['responses']['200']['content']['application/json']

export type TDeleteHabitParams = paths['/api/v1/habits/{id}']['delete']['parameters']['path']

export type TSetHabitDayParams = paths['/api/v1/habits/{id}/days/{date}']['put']['parameters']['path'] &
  paths['/api/v1/habits/{id}/days/{date}']['put']['requestBody']['content']['application/json']

export type TSetHabitDayResponse =
  paths['/api/v1/habits/{id}/days/{date}']['put']['responses']['200']['content']['application/json']

export type TClearHabitDayParams = paths['/api/v1/habits/{id}/days/{date}']['delete']['parameters']['path']

export type TClearHabitDayResponse =
  paths['/api/v1/habits/{id}/days/{date}']['delete']['responses']['200']['content']['application/json']
