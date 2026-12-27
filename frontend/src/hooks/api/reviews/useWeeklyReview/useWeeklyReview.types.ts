import type { TSchemas } from '@api/api.types'

export type TWeeklyReview = TSchemas['WeeklyReviewResponse']

export type TReflection = Record<'difficulties' | 'lessons' | 'wins', string>
