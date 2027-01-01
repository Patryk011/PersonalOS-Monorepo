import type { TSchemas } from '@api/api.types'

export type THabit = TSchemas['HabitResponse']

export type THabitDay = TSchemas['HabitDayResponse']

export type THabitDayStatus = TSchemas['HabitDayStatus']

export type THabitMark = TSchemas['SetHabitDayRequest']['status']

export type THabitSource = TSchemas['HabitSource']

export type THabitValues = TSchemas['SaveHabitRequest']
