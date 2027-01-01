import type { TSchemas } from '@api/api.types'

export type TWeekStart = TSchemas['WeekStartDay']

export type TDemoPlanItem = Omit<TSchemas['PlanItemResponse'], 'endTime'>

export type TDemoFocusSession = Omit<TSchemas['FocusSessionResponse'], 'planItemTitle' | 'serverTime' | 'taskTitle'>

export type TDemoMeditationSession = Omit<TSchemas['MeditationSessionResponse'], 'serverTime'>

export type TDemoWorkoutSet = Omit<TSchemas['WorkoutSetResponse'], 'lastReps' | 'lastWeightKg'>

export interface IDemoWorkout extends Omit<TSchemas['WorkoutResponse'], 'exerciseCount' | 'sets' | 'totalVolumeKg'> {
  sets: Array<TDemoWorkoutSet>
}

export interface IDemoFocusTarget {
  days: Array<number>
  effectiveFrom: string
  id: string
  peakDaySeconds: null | number
}

export interface IDemoWeeklyPlan {
  days: Array<TSchemas['WeeklyPlanDayDto']>
  effectiveFrom: string
}

export interface IDemoScheduleOverride {
  date: string
  plannedTime: null | string
  recoveryDay: boolean
  sourceDayOfWeek: null | number
  workoutTitle: null | string
}

export interface IDemoBudget {
  categoryId: string
  effectiveFromMonth: string
  limitMinor: number
}

export interface IDemoIncomeSource extends Omit<TSchemas['IncomeSourceResponse'], 'expectedAmount'> {
  createdOn: string
  expectedAmountMinor: number
}

export interface IDemoRecurringExpense extends Omit<TSchemas['RecurringExpenseResponse'], 'expectedAmount'> {
  createdOn: string
  expectedAmountMinor: number
}

export interface IDemoPayment extends Omit<
  TSchemas['PlannedPaymentResponse'],
  'confirmedAmount' | 'confirmedDate' | 'plannedAmount'
> {
  categoryId: null | string
  plannedAmountMinor: number
}

export interface IDemoTransaction extends Omit<TSchemas['TransactionResponse'], 'amount' | 'categoryName'> {
  amountMinor: number
}

export interface IDemoHabit extends Pick<TSchemas['HabitResponse'], 'id' | 'name' | 'source' | 'startDate'> {
  marks: Partial<Record<string, TSchemas['SetHabitDayRequest']['status']>>
  schedules: Array<{ days: Array<number>; effectiveFrom: string }>
}

export interface IDemoSavingsGoal {
  id: string
  monthlyPlanMinor: number
  name: string
  targetAmountMinor: number
  targetDate: null | string
}

export interface IDemoContribution extends Omit<TSchemas['SavingsContributionResponse'], 'amount'> {
  amountMinor: number
}

export interface IDemoWeeklyReview {
  completedAt: null | string
  difficulties: null | string
  id: string
  lessons: null | string
  nextWeekPriorities: Array<string>
  weekStart: string
  wins: null | string
}

export interface IDemoState {
  budgets: Array<IDemoBudget>
  categories: Array<TSchemas['FinanceCategoryResponse']>
  contributions: Array<IDemoContribution>
  dayTemplates: Array<TSchemas['DayTemplateResponse']>
  exercises: Array<TSchemas['ExerciseResponse']>
  fitnessDeloadWeeks: Record<string, number>
  focusDecisions: Array<string>
  focusDeloadWeeks: Array<string>
  focusSessions: Array<TDemoFocusSession>
  focusTargets: Array<IDemoFocusTarget>
  habits: Array<IDemoHabit>
  incomeSources: Array<IDemoIncomeSource>
  meditationSessions: Array<TDemoMeditationSession>
  payments: Array<IDemoPayment>
  planItems: Array<TDemoPlanItem>
  profile: TSchemas['UserProfileResponse']
  recurringExpenses: Array<IDemoRecurringExpense>
  savingsGoals: Array<IDemoSavingsGoal>
  scheduleOverrides: Array<IDemoScheduleOverride>
  settings: TSchemas['UserSettingsResponse']
  tasks: Array<TSchemas['TaskResponse']>
  transactions: Array<IDemoTransaction>
  weeklyPlans: Array<IDemoWeeklyPlan>
  weeklyReviews: Array<IDemoWeeklyReview>
  workouts: Array<IDemoWorkout>
}

export interface IDemoRequest {
  ids: ReadonlyArray<string>
  now: Date
  params: Partial<Record<string, string>>
  state: IDemoState
  today: string
}

export type TDemoHandler = (request: IDemoRequest, body: never) => unknown

export type TDemoRoutes = Record<string, TDemoHandler>
